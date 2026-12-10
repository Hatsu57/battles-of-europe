import type { Battle, Figure, HistDate } from "./types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MON = MONTHS.map((m) => m.slice(0, 3));

function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

function one(iso: string, short = false) {
  const { y, m, d } = parts(iso);
  const names = short ? MON : MONTHS;
  if (d) return `${d} ${names[m - 1]} ${y}`;
  if (m) return `${names[m - 1]} ${y}`;
  return `${y}`;
}

/** "18 June 1815" · "23 Aug 1942 – 2 Feb 1943" · "c. 732" */
export function formatDate(date: HistDate): string {
  const prefix = date.precision === "approx" ? "c. " : "";
  if (!date.end) return prefix + one(date.start);
  const a = parts(date.start);
  const b = parts(date.end);
  if (a.y === b.y && a.m === b.m && a.d && b.d) return `${prefix}${a.d}–${b.d} ${MONTHS[a.m - 1]} ${a.y}`;
  if (a.y === b.y) return `${prefix}${one(date.start, true).replace(` ${a.y}`, "")} – ${one(date.end, true)}`;
  return `${prefix}${one(date.start, true)} – ${one(date.end, true)}`;
}

/** Fractional year, e.g. 1815-06-18 → 1815.46 */
export function fractionalYear(iso: string): number {
  const { y, m, d } = parts(iso);
  return y + ((m ? m - 1 : 0) + (d ? (d - 1) / 31 : 0)) / 12;
}

export function figureMid(f?: Figure): number | null {
  if (!f) return null;
  const { low, high } = f;
  if (low != null && high != null) return Math.round(Math.sqrt(Math.max(low, 1) * Math.max(high, 1)));
  return low ?? high ?? null;
}

/** Best single casualty number for scaling stars: explicit total, else a + b. */
export function casualtyScore(b: Battle): number | null {
  const total = figureMid(b.casualties.total);
  if (total != null) return total;
  const a = figureMid(b.casualties.a);
  const bb = figureMid(b.casualties.b);
  if (a == null && bb == null) return null;
  return (a ?? 0) + (bb ?? 0);
}

const nf = new Intl.NumberFormat("en-GB");

export function formatFigure(f?: Figure): string {
  if (!f || (f.low == null && f.high == null)) return "Unknown";
  const est = f.confidence === "disputed" || f.confidence === "low" ? "c. " : "";
  if (f.low != null && f.high != null && f.low !== f.high) return `${est}${nf.format(f.low)}–${nf.format(f.high)}`;
  return `${est}${nf.format((f.low ?? f.high)!)}`;
}

export function compactNumber(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}k`;
  return `${n}`;
}

/**
 * Wikidata descriptions such as "1793 battle" or "siege in 1521" add nothing
 * to the name and date; this returns null for those.
 */
export function informativeDescription(d?: string): string | null {
  if (!d) return null;
  const words = d
    .toLowerCase()
    .replace(/\b\d{1,4}(s|th|st|nd|rd)?\b/g, "")
    .replace(/\b(a|an|the|of|in|at|on|during|battle|siege|naval|military|engagement|conflict|event|armed|century|ad|ce|bc)\b/g, "")
    .replace(/[^a-z]+/g, "");
  return words.length < 3 ? null : d[0].toUpperCase() + d.slice(1);
}
