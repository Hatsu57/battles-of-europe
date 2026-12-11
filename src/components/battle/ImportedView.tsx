import Link from "next/link";
import type { RelatedCard } from "@/lib/battles";
import { formatDate, fractionalYear, informativeDescription } from "@/lib/format";
import { borderYear } from "@/lib/borders";
import { TIER_LABEL, TYPE_LABEL } from "@/lib/labels";
import { locatorPosition } from "@/lib/projection";
import type { ImportedBattle } from "@/lib/types";
import Laurel from "@/components/Laurel";
import Reveal from "./Reveal";
import ShareButton from "./ShareButton";
import { FigureInline, Locator, Section, SourcesSection } from "./parts";

/**
 * Page for a battle imported from Wikidata / Wikipedia. It shows only what
 * those sources state: no sides, commanders or strengths unless sourced.
 */
export default function ImportedView({ b, related }: { b: ImportedBattle; related: RelatedCard[] }) {
  const pos = locatorPosition(b.location.lng, b.location.lat);
  const year = b.date.start.slice(0, 4).replace(/^0+/, "");
  const winner = b.winners.length ? b.winners.join(", ") : null;
  const place = [b.location.place, b.location.modernCountry].filter(Boolean).join(", ");
  const wpUrl = b.wikipedia ? `https://en.wikipedia.org/wiki/${encodeURIComponent(b.wikipedia.replace(/ /g, "_"))}` : null;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-abyss">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(ellipse_60%_70%_at_30%_0%,rgba(227,180,92,0.07),transparent_70%)]" />
      <div className="map-grain pointer-events-none fixed inset-0" />

      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="font-display text-xl text-ivory transition hover:text-gold">
          Battles <span className="italic text-gold">of</span> Europe
        </Link>
        <div className="flex items-center gap-3">
          <Link href={`/?focus=${b.id}`} className="hidden text-[0.78rem] text-mist transition hover:text-gold sm:inline">
            ← Show on the map
          </Link>
          <ShareButton title={`${b.name} (${year})`} text={b.result ?? formatDate(b.date)} />
        </div>
      </nav>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <header className="grid gap-10 pb-10 pt-6 md:grid-cols-[1fr_20rem] md:pt-14">
          <Reveal>
            <p className="eyebrow">
              {b.war ? (
                <>
                  {b.war} <span className="text-mist">·</span>{" "}
                </>
              ) : null}
              {TIER_LABEL[b.tier]}
            </p>
            <h1 className="mt-4 font-display text-5xl font-medium leading-[0.95] tracking-tight text-ivory sm:text-6xl">{b.name}</h1>
            {informativeDescription(b.description) && <p className="mt-3 font-display text-lg italic text-mist">{informativeDescription(b.description)}</p>}
            <div className="gold-rule mt-7 w-64" />
            <dl className="mt-6 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="eyebrow !text-mist">Date</dt>
              <dd className="text-parchment">
                {formatDate(b.date)}
                {b.date.note && <span className="block text-[0.78rem] text-mist">{b.date.note}</span>}
              </dd>
              <dt className="eyebrow !text-mist">Place</dt>
              <dd className="text-parchment">
                {place}
                {b.location.note && <span className="block text-[0.78rem] text-mist">{b.location.note}</span>}
              </dd>
              <dt className="eyebrow !text-mist">Type</dt>
              <dd className="text-parchment">{TYPE_LABEL[b.type]}</dd>
            </dl>
            {b.result ? (
              <p className="mt-8 font-display text-2xl italic text-gold sm:text-3xl">
                {b.result}
                <span className="ml-3 align-middle font-sans text-[0.62rem] not-italic uppercase tracking-[0.18em] text-mist">Result, per Wikipedia</span>
              </p>
            ) : winner ? (
              <p className="mt-8 flex items-center gap-2 font-display text-2xl italic text-gold sm:text-3xl">
                <Laurel /> {winner}
                <span className="font-sans text-[0.65rem] not-italic uppercase tracking-[0.18em] text-mist">victor, per Wikidata</span>
              </p>
            ) : null}
          </Reveal>

          <Reveal delay={0.15}>
            <Locator left={pos.left} top={pos.top} lat={b.location.lat} lng={b.location.lng} approx={b.location.confidence === "low"} bordersYear={borderYear(fractionalYear(b.date.start))} />
            <Link href={`/?focus=${b.id}`} className="mt-3 flex items-center justify-between text-[0.78rem] text-mist transition hover:text-gold">
              Show on the atlas <span aria-hidden>→</span>
            </Link>
          </Reveal>
        </header>

        {b.summary ? (
          <Reveal>
            <blockquote className="max-w-3xl">
              <p className="font-display text-[1.45rem] leading-[1.5] text-parchment sm:text-[1.6rem]">{b.summary}</p>
              <footer className="mt-3 text-[0.75rem] text-mist">
                From the opening of the English Wikipedia article{" "}
                <a href={wpUrl!} className="italic underline decoration-gold/40 underline-offset-2 hover:text-gold" target="_blank" rel="noopener noreferrer">
                  {b.wikipedia}
                </a>
                , licensed{" "}
                <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline decoration-gold/40 underline-offset-2 hover:text-gold" target="_blank" rel="noopener noreferrer">
                  CC BY-SA 4.0
                </a>
                .
              </footer>
            </blockquote>
          </Reveal>
        ) : (
          <Reveal>
            <p className="max-w-3xl text-[1.05rem] leading-relaxed text-mist">No summary has been written for this battle yet.</p>
          </Reveal>
        )}

        {(b.participants.length > 0 || b.casualties) && (
          <Section title="Who fought">
            {b.participants.length > 0 && (
              <>
                <ul className="flex max-w-3xl flex-wrap gap-2">
                  {b.participants.map((p) => (
                    <li key={p} className={`glass rounded-sm px-3 py-1.5 text-[0.92rem] ${b.winners.includes(p) ? "text-ivory" : "text-parchment/85"}`}>
                      {b.winners.includes(p) && <Laurel />} {p}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[0.75rem] text-mist">Participants as listed in Wikidata, which does not divide them into sides.</p>
              </>
            )}
            {b.casualties && (
              <div className="mt-6 max-w-3xl border-l-2 border-gold/50 pl-5 text-sm">
                <p className="eyebrow mb-1">{b.casualties.kind === "killed" ? "Deaths" : "Casualties"}</p>
                <FigureInline f={b.casualties} />
              </div>
            )}
          </Section>
        )}

        {related.length > 0 && (
          <Section title={`More from ${/^World War/.test(b.war ?? "") ? "" : "the "}${b.war}`}>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={`/battle/${r.id}`} className="glass group block h-full rounded-sm p-4 transition hover:border-gold/50">
                    <p className="eyebrow !text-mist">
                      {formatDate(r.date)} · {TIER_LABEL[r.tier]}
                    </p>
                    <p className="mt-1 font-display text-xl text-ivory transition group-hover:text-gold">{r.name}</p>
                    {r.label && <p className="mt-1 text-[0.78rem] text-mist">{r.label}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <SourcesSection sources={b.sources}>
          <p className="mt-6 max-w-3xl text-[0.78rem] leading-relaxed text-mist">
            This entry was imported automatically from Wikidata ({b.wikidata}) and cross-checked against English Wikipedia. It has not yet been
            reviewed by hand. Figures, if any, are shown as recorded and marked as estimates.
          </p>
        </SourcesSection>

        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-slate pt-6 text-[0.78rem] text-mist">
          <Link href={`/?focus=${b.id}`} className="transition hover:text-gold">
            ← Back to the atlas
          </Link>
          <span>Wikidata content is CC0. Wikipedia text is CC BY-SA 4.0.</span>
        </footer>
      </main>
    </div>
  );
}
