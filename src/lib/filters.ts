import type { BattlePoint, Tier } from "./types";

/** Map filters. Empty sets mean "no restriction". The time window is handled separately. */
export interface Filters {
  tiers: Record<Tier, boolean>;
  war: { id: string; label: string } | null;
  cas: Set<CasBucket>;
  outcome: Set<OutcomeKey>;
}

export const DEFAULT_FILTERS: Filters = {
  tiers: { 1: true, 2: true, 3: true },
  war: null,
  cas: new Set(),
  outcome: new Set(),
};

export type CasBucket = "unknown" | "lt1k" | "1k" | "10k" | "100k";

export const CAS_BUCKETS: { id: CasBucket; label: string }[] = [
  { id: "lt1k", label: "Under 1,000" },
  { id: "1k", label: "1,000–10,000" },
  { id: "10k", label: "10,000–100,000" },
  { id: "100k", label: "Over 100,000" },
  { id: "unknown", label: "Not recorded" },
];

export function casBucket(cas: number | null): CasBucket {
  if (cas == null || cas <= 0) return "unknown";
  if (cas < 1_000) return "lt1k";
  if (cas < 10_000) return "1k";
  if (cas < 100_000) return "10k";
  return "100k";
}

export type OutcomeKey = "decisive" | "victory" | "pyrrhic" | "inconclusive" | "unknown";

export const OUTCOMES: { id: OutcomeKey; label: string }[] = [
  { id: "decisive", label: "Decisive victory" },
  { id: "victory", label: "Victory" },
  { id: "pyrrhic", label: "Pyrrhic victory" },
  { id: "inconclusive", label: "Inconclusive" },
  { id: "unknown", label: "Not classified" },
];

export const outcomeKey = (p: BattlePoint): OutcomeKey => p.o ?? "unknown";

export function applyFilters(points: BattlePoint[], f: Filters): BattlePoint[] {
  return points.filter(
    (p) =>
      f.tiers[p.t] &&
      (!f.war || p.wi === f.war.id) &&
      (!f.cas.size || f.cas.has(casBucket(p.cas))) &&
      (!f.outcome.size || f.outcome.has(outcomeKey(p))),
  );
}

export function activeFilterCount(f: Filters): number {
  return (
    (f.tiers[1] && f.tiers[2] && f.tiers[3] ? 0 : 1) + (f.war ? 1 : 0) + (f.cas.size ? 1 : 0) + (f.outcome.size ? 1 : 0)
  );
}

export const majorOnly = (f: Filters) => f.tiers[1] && !f.tiers[2] && !f.tiers[3];

/** Lower-case, accent-free text for searching. */
export function fold(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Centuries for the quick-select chips: [label, from, to]. */
export const CENTURIES: [string, number, number][] = Array.from({ length: 19 }, (_, i) => {
  const c = i + 2; // 2nd … 20th
  const suffix = c % 10 === 1 && c !== 11 ? "st" : c % 10 === 2 && c !== 12 ? "nd" : c % 10 === 3 && c !== 13 ? "rd" : "th";
  return [`${c}${suffix}`, (c - 1) * 100, Math.min(c * 100 - 1, 1945)];
});
