import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllBattles, getBattle, getRelated } from "@/lib/battles";
import { formatDate, formatFigure } from "@/lib/format";
import { CONFIDENCE_BADGE, TIER_LABEL, TYPE_LABEL } from "@/lib/labels";
import { locatorPosition } from "@/lib/projection";
import type { Battle, Commander, Figure, Side } from "@/lib/types";
import Laurel from "@/components/Laurel";
import Reveal from "@/components/battle/Reveal";
import ShareButton from "@/components/battle/ShareButton";

export function generateStaticParams() {
  return getAllBattles().map((b) => ({ id: b.id }));
}

function description(b: Battle): string {
  const text = `${formatDate(b.date)}, ${b.location.place}. ${b.result.label}. ${b.summary}`;
  if (text.length <= 158) return text;
  return text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
}

export async function generateMetadata({ params }: PageProps<"/battle/[id]">): Promise<Metadata> {
  const { id } = await params;
  const b = getBattle(id);
  if (!b) return {};
  const year = b.date.start.slice(0, 4).replace(/^0+/, "");
  return {
    title: `${b.name}, ${year}`,
    description: description(b),
  };
}

export default async function BattlePage({ params }: PageProps<"/battle/[id]">) {
  const { id } = await params;
  const b = getBattle(id);
  if (!b) notFound();

  const related = getRelated(b);
  const rich = b.tier <= 2; // Tier 1 and 2 pages get the full treatment
  const pos = locatorPosition(b.location.lng, b.location.lat);
  const { a, b: sideB } = b.belligerents;
  const year = b.date.start.slice(0, 4).replace(/^0+/, "");

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-abyss">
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
            <Locator left={pos.left} top={pos.top} lat={b.location.lat} lng={b.location.lng} approx={b.location.confidence === "low"} />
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

        {/* ── Sources ── */}
        <Section title="Sources">
          <ol className="max-w-3xl list-decimal space-y-2 pl-5 text-sm text-parchment/85 marker:font-mono marker:text-[0.7rem] marker:text-gold">
            {b.sources.map((s, i) => (
              <li key={i} className="pl-1">
                {s.author && <span>{s.author}, </span>}
                {s.url ? (
                  <a href={s.url} className="italic underline decoration-gold/40 underline-offset-2 hover:text-gold" target="_blank" rel="noopener noreferrer">
                    {s.title}
                  </a>
                ) : (
                  <span className="italic">{s.title}</span>
                )}
                {s.year && <span> ({s.year})</span>}
                <span className="ml-2 font-mono text-[0.62rem] uppercase tracking-[0.15em] text-mist">{s.type}</span>
              </li>
            ))}
          </ol>
        </Section>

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

/* ───────────────────────── pieces ───────────────────────── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Reveal className="mt-16 sm:mt-20">
      <h2 className="mb-6 flex items-center gap-4 font-display text-3xl text-ivory sm:text-4xl">
        {title}
        <span className="gold-rule hidden flex-1 opacity-50 sm:block" />
      </h2>
      {children}
    </Reveal>
  );
}

function Prose({ text }: { text: string }) {
  return (
    <div className="max-w-3xl space-y-4 text-[1.05rem] leading-[1.75] text-parchment/90">
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

function SideHead({ side, won, right }: { side: Side; won: boolean; right?: boolean }) {
  return (
    <div className={`px-5 py-5 ${right ? "border-l border-gold/15" : ""}`}>
      <p className={`flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.2em] ${won ? "text-gold" : "text-mist"}`}>
        {won ? (
          <>
            <Laurel /> Victor
          </>
        ) : (
          " "
        )}
      </p>
      <p className={`mt-1 font-display text-2xl leading-tight sm:text-3xl ${won ? "text-ivory" : "text-parchment/80"}`}>{side.name}</p>
      {side.parties.length > 1 || side.parties[0] !== side.name ? (
        <p className="mt-1.5 text-[0.8rem] leading-snug text-mist">{side.parties.join(" · ")}</p>
      ) : null}
    </div>
  );
}

function Row({ label, children }: { label: string; children: [React.ReactNode, React.ReactNode] }) {
  return (
    <div className="border-t border-gold/10">
      <p className="eyebrow px-5 pt-4 !text-mist">{label}</p>
      <div className="grid grid-cols-2">
        <div className="px-5 pb-4 pt-2">{children[0]}</div>
        <div className="border-l border-gold/15 px-5 pb-4 pt-2">{children[1]}</div>
      </div>
    </div>
  );
}

function Commanders({ list }: { list: Commander[] }) {
  if (!list.length) return <p className="text-sm text-mist">Unknown</p>;
  return (
    <ul className="space-y-1 text-[0.92rem] text-parchment">
      {list.map((c) => (
        <li key={c.name}>
          {c.name}
          {c.fate && <span className="ml-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-blood brightness-150">{c.fate}</span>}
        </li>
      ))}
    </ul>
  );
}

function Badge({ f }: { f: Figure }) {
  const label = CONFIDENCE_BADGE[f.confidence];
  if (!label || (f.low == null && f.high == null)) return null;
  return <span className="ml-2 rounded-full border border-gold/40 px-1.5 py-px align-middle font-mono text-[0.58rem] uppercase tracking-[0.12em] text-gold">{label}</span>;
}

const KIND_SUFFIX: Record<string, string> = { killed: " killed", "killed-wounded": " killed & wounded", ships: " ships" };

function FigureInline({ f }: { f: Figure }) {
  // No number but a sourced description ("several thousand…"): show the words, not "Unknown".
  if (f.low == null && f.high == null && f.note) {
    return <span className="block text-[0.95rem] leading-snug text-parchment">{f.note}</span>;
  }
  return (
    <>
      <span className="font-display text-xl text-ivory tabular-nums">{formatFigure(f)}</span>
      {f.kind && KIND_SUFFIX[f.kind] && f.low != null && <span className="text-sm text-mist">{KIND_SUFFIX[f.kind]}</span>}
      <Badge f={f} />
      {f.note && <span className="mt-1 block text-[0.78rem] leading-snug text-mist">{f.note}</span>}
    </>
  );
}

function FigureCell({ f }: { f?: Figure }) {
  if (!f) return <p className="font-display text-xl text-mist">Unknown</p>;
  return (
    <div>
      <FigureInline f={f} />
    </div>
  );
}

function Locator({ left, top, lat, lng, approx }: { left: number; top: number; lat: number; lng: number; approx: boolean }) {
  const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;
  return (
    <figure className="glass relative overflow-hidden rounded-sm">
      <div className="relative aspect-[86/72] w-full bg-[#03060d]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/geo/locator.svg" alt="" className="absolute inset-0 h-full w-full" />
        <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${left}%`, top: `${top}%` }}>
          <span className="absolute left-1/2 top-1/2 block size-14 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-amber/25 blur-md" />
          <span className="relative block size-2.5 rounded-full bg-ivory shadow-[0_0_12px_4px_rgba(255,210,122,.8)]" />
        </span>
      </div>
      <figcaption className="flex items-center justify-between border-t border-gold/15 px-3 py-2 font-mono text-[0.65rem] text-mist">
        <span>
          {fmt(lat, "N", "S")}, {fmt(lng, "E", "W")}
        </span>
        {approx && <span className="text-gold">approx. site</span>}
      </figcaption>
    </figure>
  );
}
