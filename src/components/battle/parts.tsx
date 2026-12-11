import Laurel from "@/components/Laurel";
import Reveal from "@/components/battle/Reveal";
import { formatFigure } from "@/lib/format";
import { CONFIDENCE_BADGE } from "@/lib/labels";
import type { Commander, Figure, Side, Source } from "@/lib/types";
import { asset } from "@/lib/basePath";

/** Shared building blocks of the battle pages. */

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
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

export function Prose({ text }: { text: string }) {
  return (
    <div className="max-w-3xl space-y-4 text-[1.05rem] leading-[1.75] text-parchment/90">
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

export function SideHead({ side, won, right }: { side: Side; won: boolean; right?: boolean }) {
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

export function Row({ label, children }: { label: string; children: [React.ReactNode, React.ReactNode] }) {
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

export function Commanders({ list }: { list: Commander[] }) {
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

export function Badge({ f }: { f: Figure }) {
  const label = CONFIDENCE_BADGE[f.confidence];
  if (!label || (f.low == null && f.high == null)) return null;
  return <span className="ml-2 rounded-full border border-gold/40 px-1.5 py-px align-middle font-mono text-[0.58rem] uppercase tracking-[0.12em] text-gold">{label}</span>;
}

const KIND_SUFFIX: Record<string, string> = { killed: " killed", "killed-wounded": " killed & wounded", ships: " ships" };

export function FigureInline({ f }: { f: Figure }) {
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

export function FigureCell({ f }: { f?: Figure }) {
  if (!f) return <p className="font-display text-xl text-mist">Unknown</p>;
  return (
    <div>
      <FigureInline f={f} />
    </div>
  );
}

export function Locator({ left, top, lat, lng, approx, bordersYear }: { left: number; top: number; lat: number; lng: number; approx: boolean; bordersYear?: number }) {
  const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;
  return (
    <figure className="glass relative overflow-hidden rounded-sm">
      <div className="relative aspect-[106/97] w-full bg-[#03060d]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/geo/locator.svg")} alt="" className="absolute inset-0 h-full w-full" />
        {bordersYear != null && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset(`/geo/hist/locator-${bordersYear}.svg`)} alt="" className="absolute inset-0 h-full w-full" />
        )}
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
      {bordersYear != null && (
        <p className="border-t border-gold/15 px-3 py-2 text-[0.62rem] leading-snug text-mist">
          <span className="font-mono uppercase tracking-[0.15em] text-gold">Borders c. {bordersYear}</span> · the nearest earlier snapshot. Approximate, from the
          historical-basemaps project.
        </p>
      )}
    </figure>
  );
}

export function SourcesSection({ sources, children }: { sources: Source[]; children?: React.ReactNode }) {
  return (
    <Section title="Sources">
      <ol className="max-w-3xl list-decimal space-y-2 pl-5 text-sm text-parchment/85 marker:font-mono marker:text-[0.7rem] marker:text-gold">
        {sources.map((s, i) => (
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
      {children}
    </Section>
  );
}
