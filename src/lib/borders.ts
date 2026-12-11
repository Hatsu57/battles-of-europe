import SNAPSHOTS from "../../public/geo/hist/index.json";

/**
 * Historical borders: snapshots from the historical-basemaps project
 * (github.com/aourednik/historical-basemaps, GPL-3.0), prepared by
 * scripts/prepare-borders.py. They are drawn at world scale and are approximate.
 */
export const BORDER_YEARS: number[] = SNAPSHOTS;

export const BORDERS_CREDIT = "Historical borders: historical-basemaps (A. Ourednik and contributors), approximate";

/**
 * When a snapshot starts to apply, as a fractional year. Most snapshots apply
 * from 1 January of their year; the 1945 one shows the post-war occupation
 * zones, so it starts after Germany's surrender (May 1945).
 */
const EFFECTIVE: Record<number, number> = { 1945: 1945.45 };

/** The latest snapshot in force at a (fractional) year; before AD 100, the AD 100 one. */
export function borderYear(year: number): number {
  let best = BORDER_YEARS[0];
  for (const s of BORDER_YEARS) if ((EFFECTIVE[s] ?? s) <= year) best = s;
  return best;
}

/** Colours of the states, by the `c` index in the snapshot files. */
export const BORDER_TINTS = ["#d9a441", "#7aa2d9", "#c46b5a", "#7fb38a", "#b28fd6", "#d8c37a", "#5fb3b3", "#d98fb0"];
