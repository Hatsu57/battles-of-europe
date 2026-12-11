import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllBattles, getBattle, getBattleMap, getImportedBattle, getImportedBattles, getRelated, getRelatedForImported } from "@/lib/battles";
import { formatDate, fractionalYear } from "@/lib/format";
import { borderYear } from "@/lib/borders";
import { TIER_LABEL, TYPE_LABEL } from "@/lib/labels";
import { locatorPosition } from "@/lib/projection";
import type { Battle, BattleMapData } from "@/lib/types";
import { ogBattle } from "@/lib/og";
import { SITE_NAME } from "@/lib/site";
import Reveal from "@/components/battle/Reveal";
import ShareButton from "@/components/battle/ShareButton";
import ImportedView from "@/components/battle/ImportedView";
import BattleAnimation from "@/components/battle/BattleAnimation";
import DetailedBattleMap from "@/components/battle/DetailedBattleMap";
import BattleJsonLd from "@/components/battle/JsonLd";
import { Commanders, FigureCell, FigureInline, Locator, Prose, Row, Section, SideHead, SourcesSection } from "@/components/battle/parts";

export function generateStaticParams() {
  return [...getAllBattles(), ...getImportedBattles()].map((b) => ({ id: b.id }));
}

function description(b: Battle): string {
  const text = `${formatDate(b.date)}, ${b.location.place}. ${b.result.label}. ${b.summary}`;
  if (text.length <= 158) return text;
  return text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
}

function shareMeta(id: string, title: string, desc: string, alt: string): Metadata {
  const url = `/battle/${id}`;
  return {
    title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      locale: "en_GB",
      url,
      title,
      description: desc,
      images: [{ url: ogBattle(id), width: 1200, height: 630, alt }],
    },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

const clip = (t: string) => (t.length <= 158 ? t : t.slice(0, 157).replace(/\s+\S*$/, "") + "…");

export async function generateMetadata({ params }: PageProps<"/battle/[id]">): Promise<Metadata> {
  const { id } = await params;
  const b = getBattle(id);
  if (!b) {
    const imp = getImportedBattle(id);
    if (!imp) return {};
    const text = [formatDate(imp.date), imp.location.place || imp.location.modernCountry, imp.summary ?? imp.description].filter(Boolean).join(". ");
    const title = `${imp.name}, ${imp.date.start.slice(0, 4).replace(/^0+/, "")}`;
    return shareMeta(id, title, clip(text), `${imp.name}: date, place and a map marking the site`);
  }
  const year = b.date.start.slice(0, 4).replace(/^0+/, "");
  return shareMeta(id, `${b.name}, ${year}`, description(b), `${b.name}: date, place, result and a map marking the site`);
}

export default async function BattlePage({ params }: PageProps<"/battle/[id]">) {
  const { id } = await params;
  const b = getBattle(id);
  if (!b) {
    const imp = getImportedBattle(id);
    if (!imp) notFound();
    return (
      <>
        <BattleJsonLd
          id={imp.id}
          name={imp.name}
          description={imp.summary ?? imp.description ?? imp.name}
          date={imp.date}
          location={imp.location}
          wikipedia={imp.wikipedia}
          wikidata={imp.wikidata}
        />
        <ImportedView b={imp} related={getRelatedForImported(imp)} />
      </>
    );
  }

  const related = getRelated(b);
  const map = b.tier === 1 ? getBattleMap(b.id) : undefined;
  const rich = b.tier <= 2; // Tier 1 and 2 pages get the full treatment
  const pos = locatorPosition(b.location.lng, b.location.lat);
  const { a, b: sideB } = b.belligerents;
  const year = b.date.start.slice(0, 4).replace(/^0+/, "");

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-abyss">
      <BattleJsonLd id={b.id} name={b.name} description={b.summary} date={b.date} location={b.location} wikipedia={b.wikipedia} />
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[38rem] bg-[radial-gradient(ellipse_60%_70%_at_30%_0%,rgba(227,180,92,0.10),transparent_70%)]" />
      <div className="map-grain pointer-events-none fixed inset-0" />

      {/* Top bar */}
      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="font-display text-xl text-ivory transition hover:text-gold">
          Battles <span className="italic text-gold">of</span> Europe
        </Link>
        <div className="flex items-center gap-3">
          <Link href={`/?focus=${b.id}`} className="hidden text-[0.78rem] text-mist transition hover:text-gold sm:inline">
            ← Show on the map
          </Link>
          <ShareButton title={`${b.name} (${year})`} text={b.result.label} />
        </div>
      </nav>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        {/* ── Hero ── */}
        <header className="grid gap-10 pb-12 pt-6 md:grid-cols-[1fr_20rem] md:pt-14">
          <Reveal>
            <p className="eyebrow">
              {b.war} <span className="text-mist">·</span> {TIER_LABEL[b.tier]}
            </p>
            <h1 className="mt-4 font-display text-5xl font-medium leading-[0.95] tracking-tight text-ivory sm:text-7xl">{b.name}</h1>
            {b.altNames?.length ? <p className="mt-3 font-display text-lg italic text-mist">Also known as {b.altNames.join(", ")}</p> : null}
            <div className="gold-rule mt-7 w-64" />
            <dl className="mt-6 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="eyebrow !text-mist">Date</dt>
              <dd className="text-parchment">
                {formatDate(b.date)}
                {b.date.note && <span className="block text-[0.78rem] text-mist">{b.date.note}</span>}
              </dd>
              <dt className="eyebrow !text-mist">Place</dt>
              <dd className="text-parchment">
                {b.location.place}, {b.location.modernCountry}
                {b.location.note && <span className="block text-[0.78rem] text-mist">{b.location.note}</span>}
              </dd>
              <dt className="eyebrow !text-mist">Type</dt>
              <dd className="text-parchment">{TYPE_LABEL[b.type]}</dd>
            </dl>
            <p className="mt-8 font-display text-3xl italic text-gold">{b.result.label}</p>
          </Reveal>

          <Reveal delay={0.15}>
            <Locator left={pos.left} top={pos.top} lat={b.location.lat} lng={b.location.lng} approx={b.location.confidence === "low"} bordersYear={borderYear(fractionalYear(b.date.start))} />
            <Link
              href={`/?focus=${b.id}`}
              className="mt-3 flex items-center justify-between text-[0.78rem] text-mist transition hover:text-gold"
            >
              Show on the atlas <span aria-hidden>→</span>
            </Link>
          </Reveal>
        </header>

        {/* ── Lead ── */}
        <Reveal>
          <p className="max-w-3xl font-display text-[1.6rem] leading-[1.45] text-parchment first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-[4.2rem] first-letter:leading-[0.85] first-letter:text-gold sm:text-[1.8rem]">
            {b.summary}
          </p>
        </Reveal>

        {/* ── The opposing sides ── */}
        <Section title="The opposing sides">
          <div className="glass overflow-hidden rounded-sm">
            <div className="grid grid-cols-2 border-b border-gold/15">
              <SideHead side={a} won={b.result.winner === "a"} />
              <SideHead side={sideB} won={b.result.winner === "b"} right />
            </div>
            <Row label="Commanders">
              <Commanders list={b.commanders.a} />
              <Commanders list={b.commanders.b} />
            </Row>
            {rich && (
              <Row label="Strength">
                <FigureCell f={b.strength.a} />
                <FigureCell f={b.strength.b} />
              </Row>
            )}
            <Row label="Casualties">
              <FigureCell f={b.casualties.a} />
              <FigureCell f={b.casualties.b} />
            </Row>
            {b.casualties.total && (
              <div className="border-t border-gold/10 px-5 py-4 text-sm">
                <span className="eyebrow mr-3 !text-mist">Total</span>
                <FigureInline f={b.casualties.total} />
              </div>
            )}
          </div>
          <p className="mt-3 text-[0.75rem] leading-relaxed text-mist">
            Casualties are killed, wounded and captured or missing unless stated otherwise. Ranges reflect disagreement between sources.
            {b.confidence.note && <> {b.confidence.note}</>}
          </p>
        </Section>

        {/* ── Why ── */}
        <Section title={rich ? "Background and causes" : "Why it was fought"}>
          <Prose text={rich && b.backstory ? b.backstory : b.cause} />
        </Section>

        {/* ── How it unfolded ── */}
        {rich && b.phases?.length ? (
          <Section title="How the battle unfolded">
            {map && (
              <div className="mb-12">
                {"version" in map && map.version === 2 ? (
                  <DetailedBattleMap map={map} sides={{ a: a.name, b: sideB.name }} phases={b.phases} />
                ) : (
                  <BattleAnimation map={map as BattleMapData} sides={{ a: a.name, b: sideB.name }} phases={b.phases} />
                )}
              </div>
            )}
            <ol className="relative ml-2 border-l border-gold/25">
              {b.phases.map((ph, i) => (
                <li key={i} className="relative pb-8 pl-8 last:pb-0">
                  <span className="absolute -left-[5px] top-2 size-[9px] rounded-full bg-gold shadow-[0_0_10px_rgba(227,180,92,.8)]" />
                  <p className="eyebrow">
                    Phase {i + 1}
                    {ph.time && <span className="text-mist"> · {ph.time}</span>}
                  </p>
                  <h3 className="mt-1 font-display text-2xl text-ivory">{ph.title}</h3>
                  <p className="mt-2 max-w-3xl leading-relaxed text-parchment/85">{ph.description}</p>
                </li>
              ))}
            </ol>
          </Section>
        ) : null}

        {/* ── Outcome ── */}
        {(b.significance || b.territorialChanges) && (
          <Section title="Outcome and significance">
            {b.significance && <Prose text={b.significance} />}
            {b.territorialChanges && (
              <div className="mt-6 max-w-3xl border-l-2 border-gold/50 pl-5">
                <p className="eyebrow">Territorial changes</p>
                <p className="mt-2 leading-relaxed text-parchment/85">{b.territorialChanges}</p>
              </div>
            )}
            {b.tier === 1 && b.tierReason && (
              <p className="mt-6 max-w-3xl text-sm text-mist">
                <span className="eyebrow mr-2">Why it is a major battle</span>
                {b.tierReason}
              </p>
            )}
          </Section>
        )}

        {/* ── Related ── */}
        {rich && related.length > 0 && (
          <Section title={related.every((r) => r.warId === b.warId) ? `More from ${/^World War/.test(b.war) ? "" : "the "}${b.war}` : "Related battles"}>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={`/battle/${r.id}`} className="glass group block h-full rounded-sm p-4 transition hover:border-gold/50">
                    <p className="eyebrow !text-mist">
                      {formatDate(r.date)}
                      {r.warId !== b.warId && <span className="!text-gold/70"> · {r.war}</span>}
                    </p>
                    <p className="mt-1 font-display text-xl text-ivory transition group-hover:text-gold">{r.name}</p>
                    <p className="mt-1 text-[0.78rem] text-mist">{r.result.label}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <SourcesSection sources={b.sources} />

        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-slate pt-6 text-[0.78rem] text-mist">
          <Link href={`/?focus=${b.id}`} className="transition hover:text-gold">
            ← Back to the atlas
          </Link>
          <span>Figures follow the cited sources. Where they disagree, ranges are shown and marked.</span>
        </footer>
      </main>
    </div>
  );
}
