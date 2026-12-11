/* eslint-disable @typescript-eslint/no-explicit-any -- untyped Wikimedia API responses */
/**
 * Imports every battle and siege in Europe, North Africa and the northern
 * Middle East (Anatolia, the Levant, Egypt, Mesopotamia), AD 100–1945, from Wikidata and
 * cross-checks it against English Wikipedia. Writes data/imported/battles.json.
 *
 *   npm run import            (uses cached responses in scripts/.cache/)
 *   npm run import -- --fresh (re-downloads everything)
 *
 * Pipeline
 *  1. Wikidata SPARQL: instances of battle (Q178561) or siege (Q188055), or of
 *     any of their subclasses, with coordinates and a date. Legendary battles
 *     and dogfights are excluded.
 *  2. Details for those items, fetched in batches: label, description, enwiki
 *     title, sitelink count, date with precision and calendar, end date,
 *     "part of" (war), participants, winner, place, deaths and casualties.
 *  3. Wikipedia cross-check: every article linked from the century lists of
 *     battles (and the war lists below) is resolved to its Wikidata item.
 *     Battles missing from step 1 are added when Wikidata or Wikipedia gives
 *     both a date and coordinates.
 *  4. Keep only points in the atlas region, using Natural Earth country
 *     polygons: Europe (Russia west of the Urals), the Caucasus, Cyprus,
 *     Turkey, the Levant (Syria, Lebanon, Israel, Palestine, Jordan), Iraq and
 *     Kuwait, Egypt and the Maghreb (Libya, Tunisia, Algeria, Morocco,
 *     Western Sahara). Points at sea go to the nearest country.
 *  5. Dates: the query service returns proleptic Gregorian. Items recorded in
 *     the Julian calendar before 15 Oct 1582 are converted back to Julian, to
 *     match the site's convention.
 *  6. The opening paragraphs of each Wikipedia article (read as raw
 *     wikitext and reduced to plain text) become the summary, with
 *     attribution (CC BY-SA 4.0). Wikipedia's coordinates are compared with Wikidata's.
 *  7. Deduplication against the hand-written battles in data/battles/ and
 *     within the import.
 *  8. Tiers: see TIER RULE below.
 *
 * Nothing is invented: a field is filled only when Wikidata or Wikipedia
 * gives it, and every record lists both as sources.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Battle, BattleType, Figure, HistDate, ImportedBattle, Outcome } from "../src/lib/types";

const ROOT = path.resolve(__dirname, "..");
const CACHE = path.join(ROOT, "scripts", ".cache", "import");
const OUT = path.join(ROOT, "data", "imported", "battles.json");
const FRESH = process.argv.includes("--fresh");
mkdirSync(CACHE, { recursive: true });

// Generic client name, as Wikimedia's API etiquette asks. No personal details.
const UA = "BattlesOfEuropeAtlas/0.1 (open-source historical atlas; data import script)";
const SPARQL = "https://query.wikidata.org/sparql";

/* ------------------------------------------------------------------ fetch */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url: string, init: RequestInit = {}): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, { ...init, headers: { "User-Agent": UA, "Api-User-Agent": UA, ...(init.headers ?? {}) } });
    } catch (e) {
      console.warn(`  network error (${(e as Error).message}), retrying`);
      await sleep(2000 * (attempt + 1));
      continue;
    }
    if (res.ok) return res.text();
    if (res.status === 429 || res.status >= 500) {
      const wait = (Number(res.headers.get("retry-after")) || 5) * 1000 * (attempt + 1);
      console.warn(`  HTTP ${res.status}, waiting ${wait / 1000}s`);
      await sleep(wait);
      continue;
    }
    throw new Error(`HTTP ${res.status} for ${url.slice(0, 120)}: ${(await res.text()).slice(0, 300)}`);
  }
  throw new Error(`Gave up on ${url.slice(0, 120)}`);
}

async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const file = path.join(CACHE, createHash("sha1").update(key).digest("hex").slice(0, 16) + ".json");
  if (!FRESH && existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const v = await fn();
  writeFileSync(file, JSON.stringify(v));
  return v;
}

type Row = Record<string, { value: string } | undefined>;

async function sparql(query: string): Promise<Row[]> {
  return cached(query, async () => {
    const text = await fetchText(SPARQL, {
      method: "POST",
      headers: { Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ query }).toString(),
    });
    return JSON.parse(text).results.bindings as Row[];
  });
}

const v = (r: Row, k: string) => r[k]?.value;
const qid = (uri?: string) => uri?.replace("http://www.wikidata.org/entity/", "");
const chunk = <T>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

/* ------------------------------------------------------------ 1. item ids */

const BOX = "FILTER(?lat > 33 && ?lat < 72 && ?lon > -32 && ?lon < 67)";
/** North Africa and southern Mesopotamia, south of the first box. Queried separately so the cached first query stays valid. */
const BOX_SOUTH = "FILTER(?lat > 15 && ?lat <= 33 && ?lon > -20 && ?lon < 50)";
const EXCLUDED_CLASSES = new Set(["Q26913948" /* legendary battle */, "Q830494" /* dogfight */]);

async function itemIds(root: string, box = BOX): Promise<string[]> {
  const rows = await sparql(`SELECT DISTINCT ?item WHERE {
  ?item wdt:P31/wdt:P279* wd:${root} .
  ?item wdt:P625 ?coord .
  { ?item wdt:P585 ?d } UNION { ?item wdt:P580 ?d }
  FILTER(YEAR(?d) >= 99 && YEAR(?d) <= 1946)
  ?item p:P625/psv:P625 [ wikibase:geoLatitude ?lat ; wikibase:geoLongitude ?lon ] .
  ${box}
}`);
  return rows.map((r) => qid(v(r, "item"))!);
}

/** Class ids (battle/siege and their subclasses), for typing and for checking Wikipedia candidates. */
async function subclasses(root: string): Promise<Set<string>> {
  const rows = await sparql(`SELECT ?c WHERE { ?c wdt:P279* wd:${root} }`);
  return new Set(rows.map((r) => qid(v(r, "c"))!));
}

/* -------------------------------------------------------------- 2. details */

interface Raw {
  qid: string;
  label?: string;
  description?: string;
  sitelinks: number;
  enwiki?: string;
  coords: { lat: number; lng: number }[];
  dates: { pid: string; t: string; prec: number; cal: string; preferred: boolean }[];
  ends: { t: string; prec: number; cal: string }[];
  classes: Set<string>;
  partOf: Map<string, string>;
  participants: Map<string, string>;
  winners: Map<string, string>;
  places: Map<string, string>;
  deaths: { amount: number; lo?: number; hi?: number }[];
  casualties: { amount: number; lo?: number; hi?: number }[];
  from: "wikidata" | "wikipedia-list";
  listYear?: number;
  listTitle?: string;
  wpCoords?: { lat: number; lng: number };
}

const LANGS = "en,mul,de,fr,ru,it,es,pl,uk,cs,sv,nl,hu,ro,bg,el,sr,hr,pt,tr";

async function details(ids: string[], from: Raw["from"]): Promise<Map<string, Raw>> {
  const out = new Map<string, Raw>();
  const get = (id: string) => {
    let r = out.get(id);
    if (!r) {
      r = { qid: id, sitelinks: 0, coords: [], dates: [], ends: [], classes: new Set(), partOf: new Map(), participants: new Map(), winners: new Map(), places: new Map(), deaths: [], casualties: [], from };
      out.set(id, r);
    }
    return r;
  };
  const batches = chunk(ids, 200);
  for (const [i, batch] of batches.entries()) {
    process.stdout.write(`\r  details ${i + 1}/${batches.length}`);
    const values = batch.map((q) => `wd:${q}`).join(" ");

    for (const r of await sparql(`SELECT ?item ?itemLabel ?itemDescription ?sl ?article WHERE {
  VALUES ?item { ${values} }
  ?item wikibase:sitelinks ?sl .
  OPTIONAL { ?article schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "${LANGS}". }
}`)) {
      const b = get(qid(v(r, "item"))!);
      const label = v(r, "itemLabel");
      if (label && !/^Q\d+$/.test(label)) b.label = label;
      b.description = v(r, "itemDescription");
      b.sitelinks = Number(v(r, "sl") ?? 0);
      const art = v(r, "article");
      if (art) b.enwiki = decodeURIComponent(art.replace("https://en.wikipedia.org/wiki/", "")).replace(/_/g, " ");
    }

    for (const r of await sparql(`SELECT ?item ?lat ?lon WHERE {
  VALUES ?item { ${values} }
  ?item p:P625 ?st . ?st wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank)
  ?st psv:P625 [ wikibase:geoLatitude ?lat ; wikibase:geoLongitude ?lon ; wikibase:geoGlobe wd:Q2 ] .
}`)) get(qid(v(r, "item"))!).coords.push({ lat: Number(v(r, "lat")), lng: Number(v(r, "lon")) });

    for (const r of await sparql(`SELECT ?item ?pid ?t ?prec ?cal ?rank WHERE {
  VALUES ?item { ${values} }
  VALUES (?pid ?p ?pv) { ("P585" p:P585 psv:P585) ("P580" p:P580 psv:P580) ("P582" p:P582 psv:P582) }
  ?item ?p ?st . ?st ?pv ?tv ; wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank)
  ?tv wikibase:timeValue ?t ; wikibase:timePrecision ?prec ; wikibase:timeCalendarModel ?cal .
}`)) {
      const b = get(qid(v(r, "item"))!);
      const d = { t: v(r, "t")!, prec: Number(v(r, "prec")), cal: qid(v(r, "cal"))! };
      if (v(r, "pid") === "P582") b.ends.push(d);
      else b.dates.push({ ...d, pid: v(r, "pid")!, preferred: v(r, "rank")!.endsWith("PreferredRank") });
    }

    for (const r of await sparql(`SELECT ?item ?pid ?val ?valLabel WHERE {
  VALUES ?item { ${values} }
  VALUES (?pid ?p ?ps) { ("P31" p:P31 ps:P31) ("P361" p:P361 ps:P361) ("P710" p:P710 ps:P710) ("P1346" p:P1346 ps:P1346) ("P276" p:P276 ps:P276) }
  ?item ?p ?st . ?st ?ps ?val ; wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank) FILTER(isIRI(?val))
  SERVICE wikibase:label { bd:serviceParam wikibase:language "${LANGS}". }
}`)) {
      const b = get(qid(v(r, "item"))!);
      const id = qid(v(r, "val"))!;
      const label = v(r, "valLabel") ?? id;
      const named = /^Q\d+$/.test(label) ? null : label;
      switch (v(r, "pid")) {
        case "P31": b.classes.add(id); break;
        case "P361": if (named) b.partOf.set(id, named); break;
        case "P710": if (named) b.participants.set(id, named); break;
        case "P1346": if (named) b.winners.set(id, named); break;
        case "P276": if (named) b.places.set(id, named); break;
      }
    }

    for (const r of await sparql(`SELECT ?item ?pid ?amt ?lo ?hi WHERE {
  VALUES ?item { ${values} }
  VALUES (?pid ?p ?pv) { ("P1120" p:P1120 psv:P1120) ("P1590" p:P1590 psv:P1590) }
  ?item ?p ?st . ?st ?pv ?q ; wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank)
  ?q wikibase:quantityAmount ?amt .
  OPTIONAL { ?q wikibase:quantityLowerBound ?lo } OPTIONAL { ?q wikibase:quantityUpperBound ?hi }
  # only counts that apply to the whole battle, not to one side
  FILTER NOT EXISTS { ?st pq:P642 ?x } FILTER NOT EXISTS { ?st pq:P1001 ?y } FILTER NOT EXISTS { ?st pq:P710 ?z } FILTER NOT EXISTS { ?st pq:P3831 ?w }
}`)) {
      const b = get(qid(v(r, "item"))!);
      const q = { amount: Number(v(r, "amt")), lo: v(r, "lo") ? Number(v(r, "lo")) : undefined, hi: v(r, "hi") ? Number(v(r, "hi")) : undefined };
      (v(r, "pid") === "P1120" ? b.deaths : b.casualties).push(q);
    }
  }
  process.stdout.write("\n");
  return out;
}

/* --------------------------------------------- 3. Wikipedia list cross-check */

const CENTURY_LISTS = [
  "List of battles before 301",
  "List of battles 301–1300",
  "List of battles 1301–1600",
  "List of battles 1601–1800",
  "List of battles 1801–1900",
  "List of battles 1901–2000",
];

/** Per-war and per-country lists covering Europe (titles as on English Wikipedia; a missing page is skipped). */
const WAR_LISTS = [
  "List of battles of the Great Northern War",
  "List of battles of the Thirty Years' War",
  "List of battles of the Eighty Years' War",
  "List of battles of the Italian Wars",
  "List of battles of the War of the First Coalition",
  "List of battles of the War of the Second Coalition",
  "List of battles of the War of the Third Coalition",
  "List of battles of the War of the Fourth Coalition",
  "List of battles of the War of the Fifth Coalition",
  "List of battles of the War of the Sixth Coalition",
  "List of battles of the French invasion of Russia",
  "List of battles of the Mongol invasion of Kievan Rus'",
  "List of battles of the Khmelnytsky Uprising",
  "List of battles of the Polish–Russian War (1654–1667)",
  "List of battles between England and Scotland",
  "List of battles in the Spanish Civil War",
  "List of battles and sieges involving Norway",
  "List of battles involving the Old Swiss Confederacy",
  "List of battles involving the Republic of Venice",
  "List of battles involving the Kingdom of Scotland",
  "List of battles involving the Ottoman Empire",
  "List of battles involving Russia",
  "List of battles involving the Kingdom of France",
  "List of battles involving the Franks and Francia",
  "List of battles involving Castile",
  "List of battles involving Georgia (country)",
  "List of battles involving Armenia",
  "List of battles involving the Zaporozhian Cossacks",
  "List of battles involving Frisia",
];

/**
 * Raw wikitext. The Action API is heavily rate-limited for shared IPs, so pages
 * are read through index.php?action=raw, which is served from cache. One
 * redirect hop is followed.
 */
async function rawWikitext(title: string): Promise<{ title: string; text: string } | null> {
  for (let hop = 0; hop < 2; hop++) {
    const url = `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(title.replace(/ /g, "_"))}&action=raw`;
    let text: string;
    try {
      text = await fetchText(url);
    } catch (e) {
      if (/HTTP 404/.test((e as Error).message)) return null;
      throw e;
    }
    if (/^\s*<!DOCTYPE html/i.test(text)) return null; // error page
    const redirect = text.match(/^#REDIRECT\s*\[\[([^\]|#]+)/i);
    if (!redirect) return { title, text };
    title = redirect[1].trim();
  }
  return null;
}

interface ListLink { title: string; year?: number; list: string }

/** Links in a list page, each with the year that leads its line or the nearest heading. */
async function listLinks(list: string): Promise<ListLink[]> {
  const page = await cached(`list:${list}`, () => rawWikitext(list));
  if (!page) {
    console.warn(`   (list not found: ${list})`);
    return [];
  }
  const links: ListLink[] = [];
  let headingYear: number | undefined;
  for (const line of page.text.split("\n")) {
    const h = line.match(/^=+\s*(.*?)\s*=+\s*$/);
    if (h) {
      const y = h[1].match(/^(\d{3,4})(s?)\b/);
      headingYear = y && !y[2] ? Number(y[1]) : undefined;
      continue;
    }
    const lead = line.replace(/^[*#:|!\s]+/, "").match(/^(?:\[\[)?(\d{3,4})(?:\]\])?\s*(?:[–—-]|\||:|\s)/);
    const year = lead ? Number(lead[1]) : headingYear;
    for (const m of line.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)) {
      const t = m[1].trim().replace(/_/g, " ");
      if (/^(Category|File|Image|Wikipedia|Template|Help|Portal|List of|:)/i.test(t)) continue;
      if (!/\b(Battle|Siege|Sack|Raid|Action|Combat|Skirmish|Engagement|Storming|Capture|Relief|Assault|Fall|Defence|Defense|Landing|Operation|Clash|Fight)\b/i.test(t)) continue;
      links.push({ title: t[0].toUpperCase() + t.slice(1), year, list });
    }
  }
  return links;
}

/** English Wikipedia title → Wikidata item, through the query service (redirect titles do not match and are skipped). */
async function resolveTitles(titles: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const batch of chunk(titles, 300)) {
    const values = batch.map((t) => JSON.stringify(t) + "@en").join(" ");
    for (const r of await sparql(`SELECT ?item ?t WHERE {
  VALUES ?t { ${values} }
  ?article schema:name ?t ; schema:isPartOf <https://en.wikipedia.org/> ; schema:about ?item .
}`)) out.set(v(r, "t")!, qid(v(r, "item"))!);
  }
  return out;
}

/* ------------------------------------------- Wikipedia article: lead + coord */

interface ArticleInfo { lead?: string; result?: string; lat?: number; lng?: number }

let articleFailures = 0;

/** Lead and coordinates of an article. A fetch that keeps failing is skipped (and not cached, so the next run retries it). */
async function articleInfo(title: string): Promise<ArticleInfo> {
  try {
    return await cached(`article2:${title}`, async () => {
      const page = await rawWikitext(title);
      if (!page) return {};
      return { lead: leadText(page.text), result: infoboxResult(page.text), ...parseCoord(page.text) };
    });
  } catch (e) {
    articleFailures++;
    console.warn(`  skipped “${title}”: ${(e as Error).message.slice(0, 80)}`);
    return {};
  }
}

/** First {{coord}} template, in decimal or degrees/minutes/seconds form. */
export function parseCoord(text: string): { lat?: number; lng?: number } {
  const m = text.match(/\{\{\s*coord\s*\|([^{}]*)\}\}/i);
  if (!m) return {};
  const parts = m[1].split("|").map((x) => x.trim()).filter((x) => x && !x.includes("="));
  const hemi = parts.findIndex((x) => /^[NS]$/i.test(x));
  let lat: number, lng: number;
  if (hemi < 0) {
    [lat, lng] = [Number(parts[0]), Number(parts[1])];
  } else {
    const dms = (xs: string[]) => xs.reduce((acc, x, i) => acc + Number(x) / 60 ** i, 0);
    const ew = parts.findIndex((x, i) => i > hemi && /^[EW]$/i.test(x));
    if (ew < 0) return {};
    lat = dms(parts.slice(0, hemi)) * (/S/i.test(parts[hemi]) ? -1 : 1);
    lng = dms(parts.slice(hemi + 1, ew)) * (/W/i.test(parts[ew]) ? -1 : 1);
  }
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : {};
}

/** Shared handling of inline templates: keep the text a reader would see, drop the rest. */
function inlineTemplate(body: string): string {
  const [name, ...args] = body.split("|").map((x) => x.trim());
  const pos = args.filter((a) => !/^[a-z_ ]+=/i.test(a));
  const n = name.toLowerCase();
  if (n === "convert" || n === "cvt") return pos.length >= 2 ? (/^(-|to|–|and)$/.test(pos[1]) ? `${pos[0]} to ${pos[2]} ${pos[3] ?? ""}` : `${pos[0]} ${pos[1]}`) : "";
  if (n === "lang" || n === "transl") return pos[pos.length - 1] ?? "";
  if (/^(nowrap|nobr|small|nobold|noitalic|smallcaps|abbr|ill|interlanguage link|sic|flag|flagcountry|flagu|flagdeco country|plainlist|flatlist|plain list|flat list)$/.test(n)) return pos[0] ?? "";
  if (/^(ubl|unbulleted list|ublist|hlist|bulleted list|ordered list)$/.test(n)) return pos.join("; ");
  if (n.startsWith("oldstyledate") || n === "osdate") return pos.slice(0, 2).join(" ");
  if (n === "circa" || n === "c." || n === "c") return `c. ${pos[0] ?? ""}`;
  if (/^(snd|spaced ndash|spaced en dash)$/.test(n)) return " – ";
  if (/^(ndash|endash|en dash|dash)$/.test(n)) return "–";
  if (/^(mdash|em dash|emdash)$/.test(n)) return "—";
  if (/^(nbsp|thinsp|zwsp)$/.test(n)) return " ";
  if (n === "'") return "'";
  return "";
}

/** Wikitext → plain text for short fields. Returns undefined if markup survives. */
function plain(t: string, sep = " "): string | undefined {
  t = t.replace(/<!--[\s\S]*?-->/g, "").replace(/<ref[^>/]*\/>/gi, "").replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, "");
  for (let i = 0; i < 12 && /\{\{/.test(t); i++) t = t.replace(/\{\{([^{}]*)\}\}/g, (_, body: string) => inlineTemplate(body));
  if (/\{\{|\}\}/.test(t)) return undefined;
  for (let i = 0; i < 4; i++) {
    t = t
      .replace(/\[\[(?!(?:File|Image|Category|Media):)([^[\]|]+)\|([^[\]]+)\]\]/gi, "$2")
      .replace(/\[\[(?!(?:File|Image|Category|Media):)([^[\]|]+)\]\]/gi, "$1")
      .replace(/\[\[(?:File|Image|Category|Media):[^[\]]*\]\]/gi, "");
  }
  return t
    .replace(/\[https?:\/\/\S+\s([^\]]+)\]/g, "$1")
    .replace(/\[https?:\/\/[^\]]+\]/g, "")
    .replace(/'{2,}/g, "")
    .replace(/<br\s*\/?>/gi, sep)
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&ndash;/g, "–").replace(/&mdash;/g, "—").replace(/&amp;/g, "&");
}

/** The "result" line of the article's infobox, e.g. "Decisive Ottoman victory". */
export function infoboxResult(wikitext: string): string | undefined {
  const m = wikitext.match(/\n\s*\|\s*result\s*=([\s\S]*?)(?=\n\s*\|\s*[A-Za-z_][\w ]*?\s*=|\n\s*\}\})/i);
  if (!m) return undefined;
  let t = plain(m[1].replace(/^\s*[*#]\s*/, "").replace(/\n\s*[*#]\s*/g, "; "), "; ");
  if (!t) return undefined;
  t = t.replace(/\s+/g, " ").replace(/(;\s*)+/g, "; ").replace(/^[;\s]+|[;\s]+$/g, "").replace(/\s+([,.;:])/g, "$1").trim();
  if (!t || /[[\]{}|<>=]/.test(t) || /^see\b/i.test(t)) return undefined;
  if (t.length > 140) t = t.split("; ")[0];
  if (t.length > 140) t = t.slice(0, 139).replace(/\s+\S*$/, "") + "…";
  return t[0].toUpperCase() + t.slice(1);
}

/** Outcome category, read from the words of the infobox result. */
export function outcomeOf(result?: string): Outcome | undefined {
  if (!result) return undefined;
  const first = result.split(/[;.]/)[0];
  if (/pyrrhic/i.test(first)) return "pyrrhic";
  if (/\b(inconclusive|indecisive|stalemate|draw|undecided)\b/i.test(first)) return "inconclusive";
  if (/\bdecisive\b/i.test(first) && /\b(victory|win|triumph)\b/i.test(first)) return "decisive";
  if (/\b(victory|victorious|win|won|triumph|captured|conquest|surrender(ed)?)\b/i.test(first)) return "victory";
  return undefined;
}

/** Plain text of the article's opening paragraphs, or undefined when it cannot be cleaned reliably. */
export function leadText(wikitext: string): string | undefined {
  let t = wikitext.split(/\n==[^=]/)[0];
  const cleaned = plain(t);
  if (cleaned == null) return undefined;
  t = cleaned;
  for (let i = 0; i < 3; i++) t = t.replace(/\{\|[\s\S]*?\|\}/g, "");
  const paras = t
    .split(/\n\s*\n/)
    .map((p) => p.split("\n").filter((l) => l.trim() && !/^[*#:;|!{}_]/.test(l.trim())).join(" ").trim())
    .filter((p) => p.length > 40);
  let out = paras.join(" ");
  for (let i = 0; i < 2; i++) {
    out = out
      .replace(/\(\s*[,;:–]?\s*\)/g, "")
      .replace(/\(\s*[,;]\s*/g, "(")
      .replace(/\s*[,;]\s*\)/g, ")")
      .replace(/\s+([,.;:])/g, "$1")
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  if (!out || /[[\]{}|<>=]|\bthumb\b/.test(out) || out.length < 60) return undefined;
  return trimExtract(out);
}

/** Run `fn` over `items` with a few requests in flight at once. */
async function pool<T, R>(items: T[], n: number, fn: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

/* ------------------------------------------------------------ 4. Region */

type Ring = [number, number][];
interface Country { name: string; code: string; polys: Ring[][]; bbox: [number, number, number, number] }

const REGION = new Set([
  "ALB", "AND", "AUT", "BLR", "BEL", "BIH", "BGR", "HRV", "CZE", "DNK", "EST", "FRO", "FIN", "FRA", "DEU", "GRC", "HUN", "ISL", "IRL",
  "IMN", "ITA", "KOS", "LVA", "LIE", "LTU", "LUX", "MLT", "MDA", "MCO", "MNE", "NLD", "MKD", "NOR", "POL", "PRT", "ROU", "SMR", "SRB",
  "SVK", "SVN", "ESP", "SWE", "CHE", "UKR", "GBR", "VAT", "ALD", "GGY", "JEY", "GIB",
  "CYP", "CYN", "GEO", "ARM", "AZE", // Cyprus and the Caucasus
  "RUS", "KAZ", // only in part: see inRegion()
  "TUR", "SYR", "LBN", "ISR", "PSX", "JOR", "IRQ", "KWT", // Anatolia, the Levant, Mesopotamia
  "EGY", "LBY", "TUN", "DZA", "MAR", "SAH", // North Africa
]);

function loadCountries(): Country[] {
  const g = JSON.parse(readFileSync(path.join(ROOT, "scripts", "geo-src", "ne_50m_admin_0_countries.geojson"), "utf8"));
  return g.features.map((f: any) => {
    const polys: Ring[][] = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    let [x0, y0, x1, y1] = [180, 90, -180, -90];
    for (const p of polys) for (const [x, y] of p[0]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return { name: f.properties.NAME_EN ?? f.properties.ADMIN, code: f.properties.ADM0_A3, polys, bbox: [x0, y0, x1, y1] };
  });
}

function inRing(x: number, y: number, ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function containing(countries: Country[], lng: number, lat: number): Country | undefined {
  return countries.find((c) => lng >= c.bbox[0] && lng <= c.bbox[2] && lat >= c.bbox[1] && lat <= c.bbox[3] && c.polys.some((p) => inRing(lng, lat, p[0]) && !p.slice(1).some((h) => inRing(lng, lat, h))));
}

function km(a: [number, number], b: [number, number]) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad, dLng = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function nearest(countries: Country[], lng: number, lat: number): { c: Country; d: number } {
  let best = { c: countries[0], d: Infinity };
  for (const c of countries) {
    // cheap bbox distance bound first
    const bx = Math.max(c.bbox[0] - lng, 0, lng - c.bbox[2]), by = Math.max(c.bbox[1] - lat, 0, lat - c.bbox[3]);
    if (Math.hypot(bx * Math.cos((lat * Math.PI) / 180), by) * 111 > best.d) continue;
    for (const p of c.polys) for (const ring of p) for (let i = 0; i < ring.length; i += 2) {
      const d = km([lng, lat], ring[i]);
      if (d < best.d) best = { c, d };
    }
  }
  return best;
}

function inRegion(c: Country, lng: number): boolean {
  if (!REGION.has(c.code)) return false;
  if (c.code === "RUS") return lng <= 60; // west of the Urals
  if (c.code === "KAZ") return lng < 51.5; // west of the Ural river
  return true;
}

/* ------------------------------------------------------------- 5. dates */

const JULIAN = "Q1985786";

function gregorianToJdn(y: number, m: number, d: number) {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
function jdnToJulian(j: number): [number, number, number] {
  const c = j + 32082, d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor((1461 * d) / 4), m = Math.floor((5 * e + 2) / 153);
  return [d - 4800 + Math.floor(m / 10), m + 3 - 12 * Math.floor(m / 10), e - Math.floor((153 * m + 2) / 5) + 1];
}
const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/** WDQS value → site convention (Julian before 15 Oct 1582). Returns null below year precision. */
function toIso(t: string, prec: number, cal: string): { iso: string; precision: HistDate["precision"]; os?: string } | null {
  if (prec < 9) return null;
  const m = t.match(/^\+?(-?\d+)-(\d\d)-(\d\d)/);
  if (!m) return null;
  let [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 1) return null; // BC: outside the atlas
  let os: string | undefined;
  if (cal === JULIAN && prec >= 10 && mo > 0 && (d > 0 || prec === 10)) {
    const [jy, jm, jd] = jdnToJulian(gregorianToJdn(y, mo, d || 1));
    if (y * 10000 + mo * 100 + (d || 1) < 15821015) [y, mo, d] = [jy, jm, prec === 11 ? jd : 0];
    else if (prec === 11) os = `${jd} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][jm - 1]} ${jy} (Old Style)`;
  }
  if (prec === 9 || !mo) return { iso: pad(y, 4), precision: "year" };
  if (prec === 10 || !d) return { iso: `${pad(y, 4)}-${pad(mo)}`, precision: "month" };
  return { iso: `${pad(y, 4)}-${pad(mo)}-${pad(d)}`, precision: "day", os };
}

/** Imported items that describe a hand-written battle under another name (checked by hand). */
const KNOWN_DUPLICATES: Record<string, string> = {
  "Normandy landings": "normandy-1944",
  "Capture of Granada": "granada-1491",
};

/* ----------------------------------------------------------- helpers */

export function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss").replace(/[łŁ]/g, "l").replace(/[øØ]/g, "o").replace(/[æÆ]/g, "ae").replace(/[đĐ]/g, "d").replace(/ı/g, "i")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normName(s: string) {
  return slugify(s.replace(/\(.*?\)/g, ""))
    .replace(/^(battle|siege|naval-battle|action|combat|sack|storming|capture)-(of|at|on|for|near)-/, "")
    .replace(/-\d{3,4}$/, "");
}

function trimExtract(text: string, maxChars = 700): string {
  const clean = text.replace(/\s+/g, " ").replace(/\s*\(\s*\)/g, "").replace(/\(\s*;\s*/g, "(").trim();
  if (clean.length <= maxChars) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+(?=\s+[A-Z“"(]|$)/g) ?? [clean];
  let out = "";
  for (const s of sentences) {
    if ((out + s).length > maxChars && out) break;
    out += s;
  }
  return out.trim() || clean.slice(0, maxChars).replace(/\s\S*$/, "") + "…";
}

function figure(qs: { amount: number; lo?: number; hi?: number }[], kind: Figure["kind"]): Figure | undefined {
  const ok = qs.filter((q) => Number.isFinite(q.amount) && q.amount > 0);
  if (!ok.length) return undefined;
  const lows = ok.map((q) => q.lo ?? q.amount), highs = ok.map((q) => q.hi ?? q.amount);
  const low = Math.round(Math.min(...lows)), high = Math.round(Math.max(...highs));
  const ranged = low !== high;
  return {
    ...(ranged ? { low, high } : { low }),
    kind,
    confidence: ranged ? "disputed" : "low",
    note: ranged ? "Range across the values recorded in Wikidata; an estimate." : "As recorded in Wikidata; an estimate, not checked by hand.",
  };
}

/* ------------------------------------------------------------- main */

async function main() {
  console.log("1. Wikidata item ids");
  const battleClasses = await subclasses("Q178561");
  const siegeClasses = await subclasses("Q188055");
  const navalClasses = await subclasses("Q1261499");
  // Northern box first, then the southern one: batches of the first stay identical (and cached).
  const ids = new Set([
    ...(await itemIds("Q178561")),
    ...(await itemIds("Q188055")),
    ...(await itemIds("Q178561", BOX_SOUTH)),
    ...(await itemIds("Q188055", BOX_SOUTH)),
  ]);
  console.log(`   ${ids.size} items`);

  console.log("2. Details");
  const raw = await details([...ids], "wikidata");

  console.log("3. Wikipedia lists");
  const lists = [...CENTURY_LISTS, ...WAR_LISTS];
  const linkByTitle = new Map<string, ListLink>();
  for (const l of lists) for (const link of await listLinks(l)) if (!linkByTitle.has(link.title) || (link.year && !linkByTitle.get(link.title)!.year)) linkByTitle.set(link.title, link);
  const resolved = await resolveTitles([...linkByTitle.keys()]);
  console.log(`   ${lists.length} lists, ${linkByTitle.size} linked articles, ${resolved.size} matched to Wikidata (the rest are redirects or have no item)`);
  const extraQids = new Map<string, ListLink>();
  for (const [t, q] of resolved) if (!ids.has(q)) extraQids.set(q, linkByTitle.get(t)!);
  const extra = await details([...extraQids.keys()], "wikipedia-list");
  let added = 0;
  for (const [q, r] of extra) {
    const isBattle = [...r.classes].some((c) => battleClasses.has(c) || siegeClasses.has(c));
    if (!isBattle || [...r.classes].some((c) => EXCLUDED_CLASSES.has(c))) continue;
    const link = extraQids.get(q)!;
    if (!r.dates.length) {
      if (!link.year) continue;
      r.listYear = link.year;
      r.listTitle = link.list;
    }
    if (!r.coords.length) {
      if (!r.enwiki) continue;
      const c = await articleInfo(r.enwiki);
      if (c.lat == null) continue;
      r.wpCoords = { lat: c.lat, lng: c.lng! };
    }
    const c0 = r.coords[0] ?? r.wpCoords!;
    if (c0.lat < 15 || c0.lat > 72 || c0.lng < -32 || c0.lng > 67) continue;
    raw.set(q, r);
    added++;
  }
  console.log(`   +${added} battles found only through Wikipedia lists`);

  console.log("4. Region filter and records");
  const countries = loadCountries();
  const curated: Battle[] = readdirSync(path.join(ROOT, "data", "battles"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(path.join(ROOT, "data", "battles", f), "utf8")));
  const curatedByTitle = new Map(curated.filter((b) => b.wikipedia).map((b) => [b.wikipedia!, b]));
  const curatedByQid = new Map(curated.filter((b) => b.wikidata).map((b) => [b.wikidata!, b]));

  const drop = { noDate: 0, outOfRange: 0, notInRegion: 0, excluded: 0, noLabel: 0, curated: 0, duplicate: 0 };
  const recs: (ImportedBattle & { _norm: string })[] = [];
  const curatedQids: Record<string, string> = {};

  for (const r of raw.values()) {
    if ([...r.classes].some((c) => EXCLUDED_CLASSES.has(c))) { drop.excluded++; continue; }
    const name = r.enwiki ?? r.label;
    if (!name) { drop.noLabel++; continue; }

    // date: preferred rank, then point in time over start time, then finest precision, then earliest
    const ds = [...r.dates].sort((a, b) => Number(b.preferred) - Number(a.preferred) || (a.pid === "P585" ? -1 : 1) - (b.pid === "P585" ? -1 : 1) || b.prec - a.prec || a.t.localeCompare(b.t));
    let start = ds.length ? toIso(ds[0].t, ds[0].prec, ds[0].cal) : null;
    let dateNote: string | undefined;
    if (!start && r.listYear) {
      start = { iso: pad(r.listYear, 4), precision: "year" };
      dateNote = `Year from Wikipedia's “${r.listTitle}”.`;
    }
    if (!start) { drop.noDate++; continue; }
    const year = Number(start.iso.slice(0, 4));
    if (year < 100 || year > 1945) { drop.outOfRange++; continue; }
    const endRaw = [...r.ends].sort((a, b) => b.prec - a.prec)[0];
    const end = endRaw ? toIso(endRaw.t, endRaw.prec, endRaw.cal) : null;
    if (start.os) dateNote = `Wikidata records the date in the Julian calendar: ${start.os}.`;

    const c0 = r.coords[0] ?? r.wpCoords;
    if (!c0) { drop.noDate++; continue; }
    let country = containing(countries, c0.lng, c0.lat);
    let atSea = false;
    if (!country) {
      const n = nearest(countries, c0.lng, c0.lat);
      if (n.d > 900) { drop.notInRegion++; continue; }
      country = n.c;
      atSea = true;
    }
    if (!inRegion(country, c0.lng)) { drop.notInRegion++; continue; }

    // Curated record for the same battle wins.
    const cur = (r.enwiki && curatedByTitle.get(r.enwiki)) || curatedByQid.get(r.qid) || curated.find((b) => b.id === KNOWN_DUPLICATES[name]);
    if (cur) { drop.curated++; curatedQids[cur.id] = r.qid; continue; }

    const isSiege = [...r.classes].some((c) => siegeClasses.has(c));
    const isNaval = [...r.classes].some((c) => navalClasses.has(c));
    const type: BattleType = isNaval ? "naval" : isSiege ? "siege" : "land";

    let locConf: Battle["location"]["confidence"] = r.coords.length ? "medium" : "low";
    let locNote: string | undefined = r.coords.length ? undefined : "Coordinates from the Wikipedia article.";
    if (r.coords.length > 1) {
      const spread = Math.max(...r.coords.map((c) => km([c.lng, c.lat], [c0.lng, c0.lat])));
      if (spread > 30) { locConf = "low"; locNote = `Wikidata gives ${r.coords.length} locations up to ${Math.round(spread)} km apart; the first is shown.`; }
    }
    if (atSea && !locNote) locNote = "At sea; position as recorded in Wikidata.";

    const war = [...r.partOf.values()][0];
    const deaths = figure(r.deaths, "killed");
    const cas = deaths ? undefined : figure(r.casualties, "total");

    const sources: ImportedBattle["sources"] = [
      { title: `Wikidata: ${r.label ?? name} (${r.qid})`, url: `https://www.wikidata.org/wiki/${r.qid}`, type: "database" },
    ];
    if (r.enwiki) sources.push({ title: `Wikipedia: ${r.enwiki}`, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(r.enwiki.replace(/ /g, "_"))}`, type: "reference" });
    if (r.listTitle) sources.push({ title: `Wikipedia: ${r.listTitle}`, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(r.listTitle.replace(/ /g, "_"))}`, type: "reference" });

    recs.push({
      id: "",
      name,
      date: {
        start: start.iso,
        ...(end && end.iso > start.iso ? { end: end.iso } : {}),
        precision: start.precision,
        ...(dateNote ? { note: dateNote } : {}),
      },
      location: {
        lat: Math.round(c0.lat * 1e4) / 1e4,
        lng: Math.round(c0.lng * 1e4) / 1e4,
        place: [...r.places.values()][0] ?? "",
        modernCountry: country.name,
        confidence: locConf,
        ...(locNote ? { note: locNote } : {}),
      },
      ...(war ? { war, warId: slugify(war) } : {}),
      type,
      tier: 3,
      participants: [...r.participants.values()],
      winners: [...r.winners.values()],
      ...(deaths || cas ? { casualties: (deaths ?? cas)! } : {}),
      description: r.description,
      wikidata: r.qid,
      ...(r.enwiki ? { wikipedia: r.enwiki } : {}),
      sitelinks: r.sitelinks,
      origin: r.from,
      sources,
      _norm: normName(name),
    });
  }

  // Name + year + distance match against curated battles (catches items without a shared title).
  const curatedNorm = curated.map((b) => ({ b, n: normName(b.name), y: Number(b.date.start.slice(0, 4)) }));
  for (let i = recs.length - 1; i >= 0; i--) {
    const r = recs[i];
    const y = Number(r.date.start.slice(0, 4));
    const hit = curatedNorm.find((c) => c.n === r._norm && Math.abs(c.y - y) <= 1 && km([c.b.location.lng, c.b.location.lat], [r.location.lng, r.location.lat]) < 60);
    if (hit) { curatedQids[hit.b.id] ??= r.wikidata; recs.splice(i, 1); drop.curated++; }
  }

  // Duplicates inside the import: same article, or same name, year and place.
  recs.sort((a, b) => b.sitelinks - a.sitelinks);
  const seen: typeof recs = [];
  const byArticle = new Set<string>();
  for (const r of recs) {
    if (r.wikipedia && byArticle.has(r.wikipedia)) { drop.duplicate++; continue; }
    const y = Number(r.date.start.slice(0, 4));
    if (seen.some((s) => s._norm === r._norm && Math.abs(Number(s.date.start.slice(0, 4)) - y) <= 1 && km([s.location.lng, s.location.lat], [r.location.lng, r.location.lat]) < 40)) { drop.duplicate++; continue; }
    if (r.wikipedia) byArticle.add(r.wikipedia);
    seen.push(r);
  }

  console.log("5. Wikipedia leads and coordinate check");
  const withArticle = seen.filter((r) => r.wikipedia);
  const info = new Map<string, ArticleInfo>();
  let done = 0;
  await pool(withArticle, 3, async (r) => {
    info.set(r.wikipedia!, await articleInfo(r.wikipedia!));
    if (++done % 100 === 0) process.stdout.write(`\r   ${done}/${withArticle.length}`);
  });
  process.stdout.write("\n");
  let agree = 0, disagree = 0;
  for (const r of seen) {
    const i = r.wikipedia ? info.get(r.wikipedia) : undefined;
    if (i?.lead) r.summary = i.lead;
    if (i?.result) {
      r.result = i.result.replace(/^[*#;\s]+/, "");
      r.result = r.result[0].toUpperCase() + r.result.slice(1);
      const o = outcomeOf(i.result);
      if (o) r.outcome = o;
    }
    if (i?.lat != null && r.location.confidence === "medium") {
      const d = km([i.lng!, i.lat], [r.location.lng, r.location.lat]);
      if (d < 25) { r.location.confidence = "high"; agree++; }
      else if (d > 100) { r.location.confidence = "low"; r.location.note = `Wikidata and Wikipedia place this battle ${Math.round(d)} km apart; Wikidata's position is shown.`; disagree++; }
    }
  }
  console.log(`   coordinates: ${agree} agree with Wikipedia, ${disagree} differ by >100 km`);

  /*
   * TIER RULE (documented on the About text and in the README)
   *  Tier 2 "notable": an article in at least 12 Wikipedia language editions,
   *          or at least 10,000 deaths/casualties recorded in Wikidata.
   *  Tier 3 "minor": everything else.
   *  Tier 1 is only ever assigned by hand (data/battles/).
   */
  for (const r of seen) {
    const c = r.casualties ? Math.max(r.casualties.low ?? 0, r.casualties.high ?? 0) : 0;
    r.tier = r.sitelinks >= 12 || c >= 10000 ? 2 : 3;
  }

  // Ids: "hastings-1066" style, unique across curated + imported. A battle that
  // was already imported keeps its id, so links to it never break.
  const taken = new Set(curated.map((b) => b.id));
  const previous = new Map<string, string>();
  if (existsSync(OUT)) for (const b of JSON.parse(readFileSync(OUT, "utf8")).battles as ImportedBattle[]) previous.set(b.wikidata, b.id);
  seen.sort((a, b) => a.date.start.localeCompare(b.date.start) || a.name.localeCompare(b.name));
  for (const r of seen) {
    const old = previous.get(r.wikidata);
    if (old && !taken.has(old)) { taken.add(old); r.id = old; }
  }
  for (const r of seen) {
    if (r.id) continue;
    const year = r.date.start.slice(0, 4).replace(/^0+/, "");
    const base = slugify(r.name.replace(/\s*\(.*?\)\s*/g, " ").replace(/^Battle of (the )?/i, "").replace(new RegExp(`\\b${year}\\b`, "g"), "")).slice(0, 60).replace(/-$/, "") || r.wikidata.toLowerCase();
    let id = `${base}-${year}`;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}-${year}`;
    taken.add(id);
    r.id = id;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const final: ImportedBattle[] = seen.map(({ _norm, ...r }) => r);
  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString().slice(0, 10), license: "Wikidata: CC0. Summaries: English Wikipedia, CC BY-SA 4.0.", curatedQids, battles: final }, null, 0).replace(/\},\{"id"/g, '},\n{"id"'));

  const t2 = final.filter((b) => b.tier === 2).length;
  console.log(`✓ ${final.length} imported battles (tier 2: ${t2}, tier 3: ${final.length - t2}) → data/imported/battles.json`);
  console.log("  dropped:", drop);
  if (articleFailures) console.log(`  ${articleFailures} Wikipedia articles could not be fetched (rate limits); run again to fill them in.`);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

export { articleInfo };
