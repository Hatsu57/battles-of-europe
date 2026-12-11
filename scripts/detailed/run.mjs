/**
 * Build detailed (version 2) battle maps from their authoring scripts.
 *
 *   NODE_USE_ENV_PROXY=1 node scripts/detailed/run.mjs <battle-id> [...]
 *   python3 scripts/detailed/basemap.py <battle-id> [...]
 *
 * Each scripts/detailed/battles/<id>.mjs exports:
 *   meta  = { id, bbox: [west, south, east, north], places: [[label, query? | [lat, lng], kind?, labelPos?]] }
 *   build(P) → the map (units, events…), where P(label, eastKm, northKm) gives [lat, lng].
 *
 * Places are geocoded once with OpenStreetMap Nominatim (cached in
 * scripts/detailed/geocode.json, which is committed) so towns sit at their real coordinates.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..", "..");
const CACHE = path.join(HERE, "geocode.json");
const UA = "BattlesOfEuropeAtlas/0.1 (open-source historical atlas; geocoding script)";
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function geocode(query, bbox) {
  const [w, s, e, n] = bbox;
  const key = `${query}|${bbox.join(",")}`;
  if (cache[key]) return cache[key];
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=en&bounded=1&viewbox=${w - 0.3},${n + 0.3},${e + 0.3},${s - 0.3}&q=${encodeURIComponent(query)}`;
  let res;
  for (let attempt = 0; ; attempt++) {
    await sleep(1100 + attempt * 5000); // Nominatim usage policy: at most one request a second; back off when throttled
    res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok || attempt >= 5 || ![429, 503, 629].includes(res.status)) break;
  }
  if (!res.ok) throw new Error(`Nominatim ${res.status} for ${query}`);
  const j = await res.json();
  if (!j.length) throw new Error(`Place not found: ${query}`);
  cache[key] = [+(+j[0].lat).toFixed(4), +(+j[0].lon).toFixed(4), j[0].display_name.split(",").slice(0, 3).join(",")];
  writeFileSync(CACHE, JSON.stringify(cache, null, 1) + "\n");
  return cache[key];
}

function offset([lat, lng], eastKm = 0, northKm = 0) {
  return [+(lat + northKm / 110.574).toFixed(4), +(lng + eastKm / (111.32 * Math.cos((lat * Math.PI) / 180))).toFixed(4)];
}

for (const id of process.argv.slice(2)) {
  const mod = await import(pathToFileURL(path.join(HERE, "battles", `${id}.mjs`)).href);
  const { meta } = mod;
  const coords = {};
  const places = [];
  for (const [label, query, kind = "town", pos] of meta.places) {
    // query: a search string, or [lat, lng] for points Nominatim does not know (e.g. a hill or a fort).
    const [lat, lng, found] = Array.isArray(query) ? [...query, "fixed coordinates"] : await geocode(query ?? label, meta.bbox);
    coords[label] = [lat, lng];
    if (kind !== "ref") places.push({ label, lat, lng, kind, ...(pos ? { pos } : {}) });
    if (process.env.VERBOSE) console.log(`  ${label.padEnd(22)} ${lat}, ${lng}  ← ${found}`);
  }
  const P = (label, e = 0, n = 0) => {
    if (Array.isArray(label)) return offset(label, e, n);
    if (!coords[label]) throw new Error(`${id}: unknown place "${label}"`);
    return offset(coords[label], e, n);
  };
  const body = mod.build(P);
  const [w, s, e, n] = meta.bbox;
  for (const ev of body.events)
    for (const [uid, st] of Object.entries(ev.units ?? {})) {
      const [lat, lng] = st.at;
      if (lat < s || lat > n || lng < w || lng > e) console.warn(`  ! ${id} ${ev.t} ${uid} outside the map (${lat}, ${lng})`);
    }
  const out = { id: meta.id, version: 2, bbox: meta.bbox, ...(meta.relief ? { relief: meta.relief } : {}), places, ...body };
  writeFileSync(path.join(ROOT, "data", "maps", `${id}.json`), JSON.stringify(out) + "\n");
  console.log(`wrote ${id}: ${places.length} places, ${body.units.length} units, ${body.events.length} events`);
}
