"use client";

import { useMemo, useState } from "react";
import type { BattlePoint, Tier } from "@/lib/types";
import { CAS_BUCKETS, CENTURIES, DEFAULT_FILTERS, OUTCOMES, fold, type CasBucket, type Filters, type OutcomeKey } from "@/lib/filters";

interface Props {
  points: BattlePoint[];
  filters: Filters;
  onChange: (f: Filters) => void;
  /** Current timeline window, to highlight the matching century chip. */
  from: number;
  to: number;
  onRange: (from: number, to: number) => void;
  onClose: () => void;
}

const TIERS: { t: Tier; label: string; size: number; glow: string; core: string }[] = [
  { t: 1, label: "Major", size: 14, glow: "rgba(245,158,11,.55)", core: "#fffaf0" },
  { t: 2, label: "Notable", size: 9, glow: "rgba(217,164,65,.35)", core: "#f8dfa6" },
  { t: 3, label: "Minor", size: 5, glow: "transparent", core: "#c9a86a" },
];

export default function FilterPanel({ points, filters, onChange, from, to, onRange, onClose }: Props) {
  const counts = useMemo(() => {
    const c = { 1: 0, 2: 0, 3: 0 } as Record<Tier, number>;
    for (const p of points) c[p.t]++;
    return c;
  }, [points]);

  const toggle = <T,>(set: Set<T>, v: T) => {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    return next;
  };

  return (
    <div className="glass flex max-h-[calc(100dvh-17.5rem)] md:max-h-[calc(100dvh-16.5rem)] flex-col overflow-hidden rounded-sm !bg-night/90 shadow-2xl shadow-black/50">
      <div className="flex items-center justify-between border-b border-gold/15 px-4 py-2.5">
        <p className="eyebrow">Filters</p>
        <div className="flex items-center gap-3">
          <button onClick={() => onChange(DEFAULT_FILTERS)} className="text-[0.72rem] text-mist transition hover:text-gold">
            Reset
          </button>
          <button onClick={onClose} aria-label="Close filters" className="px-1 text-lg leading-none text-mist hover:text-ivory">
            ×
          </button>
        </div>
      </div>

      <div className="space-y-5 overflow-y-auto px-4 py-4 [scrollbar-width:thin]">
        <Group title="Tier">
          <ul className="space-y-1">
            {TIERS.map(({ t, label, size, glow, core }) => (
              <li key={t}>
                <label className="flex cursor-pointer items-center gap-3 rounded-sm px-1 py-1 text-[0.82rem] text-parchment hover:bg-gold/5">
                  <input
                    type="checkbox"
                    checked={filters.tiers[t]}
                    onChange={() => onChange({ ...filters, tiers: { ...filters.tiers, [t]: !filters.tiers[t] } })}
                    className="size-3.5 accent-[#e3b45c]"
                  />
                  <span className="grid w-4 place-items-center">
                    <span className="block rounded-full" style={{ width: size / 2.2, height: size / 2.2, background: core, boxShadow: `0 0 ${size}px ${size / 3}px ${glow}` }} />
                  </span>
                  <span className="flex-1">{label}</span>
                  <span className="font-mono text-[0.68rem] text-mist">{counts[t].toLocaleString("en-GB")}</span>
                </label>
              </li>
            ))}
          </ul>
        </Group>

        <Group title="War or conflict">
          <WarPicker points={points} value={filters.war} onChange={(war) => onChange({ ...filters, war })} />
        </Group>

        <Group title="Century">
          <div className="grid grid-cols-5 gap-1">
            {CENTURIES.map(([label, f, t]) => {
              const active = Math.floor(from) === f && Math.floor(to) === t;
              return (
                <button
                  key={label}
                  onClick={() => onRange(f, t)}
                  aria-pressed={active}
                  title={`${f}–${t}`}
                  className={`rounded-sm border py-1 font-mono text-[0.65rem] transition ${active ? "border-gold bg-gold/15 text-ivory" : "border-slate text-mist hover:border-gold/50 hover:text-parchment"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[0.65rem] text-mist">Sets the timeline. 2nd century = 100–199.</p>
        </Group>

        <Group title="Casualties">
          <Chips<CasBucket> options={CAS_BUCKETS} value={filters.cas} onToggle={(v) => onChange({ ...filters, cas: toggle(filters.cas, v) })} />
        </Group>

        <Group title="Outcome">
          <Chips<OutcomeKey> options={OUTCOMES} value={filters.outcome} onToggle={(v) => onChange({ ...filters, outcome: toggle(filters.outcome, v) })} />
          <p className="mt-1.5 text-[0.65rem] leading-snug text-mist">For imported battles the outcome is read from the result line of the Wikipedia article; where it gives none, “Not classified”.</p>
        </Group>

        <p className="border-t border-gold/10 pt-3 text-[0.65rem] leading-relaxed text-mist">
          <span className="text-parchment/80">Tiers.</span> Major battles are chosen by hand. Imported battles are Notable when Wikipedia covers them in at least
          12 languages or Wikidata records at least 10,000 casualties; otherwise Minor.
        </p>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="eyebrow mb-2 !text-[0.6rem] !text-mist">{title}</p>
      {children}
    </section>
  );
}

function Chips<T extends string>({ options, value, onToggle }: { options: { id: T; label: string }[]; value: Set<T>; onToggle: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((o) => {
        const active = value.has(o.id);
        return (
          <button
            key={o.id}
            onClick={() => onToggle(o.id)}
            aria-pressed={active}
            className={`rounded-full border px-2.5 py-1 text-[0.7rem] transition ${active ? "border-gold bg-gold/15 text-ivory" : "border-slate text-mist hover:border-gold/50 hover:text-parchment"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function WarPicker({ points, value, onChange }: { points: BattlePoint[]; value: Filters["war"]; onChange: (w: Filters["war"]) => void }) {
  const [q, setQ] = useState("");
  const wars = useMemo(() => {
    const m = new Map<string, { id: string; label: string; n: number; f: string }>();
    for (const p of points) {
      if (!p.wi || !p.w) continue;
      const e = m.get(p.wi) ?? { id: p.wi, label: p.w, n: 0, f: fold(p.w) };
      e.n++;
      m.set(p.wi, e);
    }
    return [...m.values()].sort((a, b) => b.n - a.n || a.label.localeCompare(b.label));
  }, [points]);

  const list = useMemo(() => {
    const t = fold(q).trim();
    return (t ? wars.filter((w) => w.f.includes(t)) : wars).slice(0, 40);
  }, [q, wars]);

  if (value) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-sm border border-gold/60 bg-gold/10 px-3 py-1.5 text-[0.8rem] text-ivory">
        <span className="truncate">{value.label}</span>
        <button onClick={() => onChange(null)} aria-label="Clear war filter" className="shrink-0 text-mist hover:text-ivory">
          ×
        </button>
      </div>
    );
  }
  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={`Find among ${wars.length.toLocaleString("en-GB")} wars…`}
        aria-label="Find a war"
        className="h-8 w-full rounded-sm border border-slate bg-transparent px-2.5 text-[0.8rem] text-ivory placeholder:text-mist/70 focus:border-gold/60 focus:outline-none"
      />
      <ul className="mt-1 max-h-40 overflow-y-auto [scrollbar-width:thin]">
        {list.map((w) => (
          <li key={w.id}>
            <button onClick={() => onChange({ id: w.id, label: w.label })} className="flex w-full items-baseline gap-2 rounded-sm px-1.5 py-1 text-left text-[0.78rem] text-parchment/90 hover:bg-gold/10">
              <span className="min-w-0 flex-1 truncate">{w.label}</span>
              <span className="font-mono text-[0.62rem] text-mist">{w.n}</span>
            </button>
          </li>
        ))}
        {!list.length && <li className="px-1.5 py-1 text-[0.75rem] text-mist">No match.</li>}
      </ul>
    </div>
  );
}
