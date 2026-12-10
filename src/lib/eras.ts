export const YEAR_MIN = 100;
export const YEAR_MAX = 1945;

export interface Era {
  id: string;
  label: string;
  from: number;
  to: number;
}

/** Timeline presets. Ranges follow common periodisations; overlaps are intentional. */
export const ERAS: Era[] = [
  { id: "late-roman", label: "Late Roman", from: 100, to: 476 },
  { id: "migration", label: "Migration Period", from: 375, to: 568 },
  { id: "viking", label: "Viking Age", from: 793, to: 1066 },
  { id: "crusades", label: "Crusades", from: 1095, to: 1291 },
  { id: "hundred-years", label: "Hundred Years' War", from: 1337, to: 1453 },
  { id: "ottoman", label: "Ottoman Wars", from: 1354, to: 1718 },
  { id: "thirty-years", label: "Thirty Years' War", from: 1618, to: 1648 },
  { id: "napoleonic", label: "Napoleonic", from: 1792, to: 1815 },
  { id: "ww1", label: "WWI", from: 1914, to: 1918 },
  { id: "ww2", label: "WWII", from: 1939, to: 1945 },
];

export function formatYear(y: number): string {
  return `${Math.floor(y)}`;
}

/**
 * Timeline handles hold whole years and the end year is inclusive
 * (to = 1815 includes Waterloo, 18 June 1815). During playback `to` is
 * fractional and used as-is.
 */
export function windowEnd(to: number): number {
  return Number.isInteger(to) ? to + 0.999 : to;
}
