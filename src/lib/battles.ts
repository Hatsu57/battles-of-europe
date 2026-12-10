/**
 * Build-time access to the full battle records (server components only).
 * Reads data/battles/*.json — the single source of truth.
 */
import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Battle } from "./types";

const DIR = path.join(process.cwd(), "data", "battles");

let cache: Battle[] | null = null;

export function getAllBattles(): Battle[] {
  if (cache) return cache;
  cache = readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(path.join(DIR, f), "utf8")) as Battle)
    .sort((a, b) => a.date.start.localeCompare(b.date.start));
  return cache;
}

export function getBattle(id: string): Battle | undefined {
  return getAllBattles().find((b) => b.id === id);
}

/** Battles in the same war plus explicitly related ones, in date order. */
const RELATED_MAX = 8;

/**
 * Explicitly linked battles first, then others from the same war nearest in
 * time, capped so long wars (WWI, WWII) don't produce a wall of cards.
 * Returned in chronological order.
 */
export function getRelated(b: Battle): Battle[] {
  const ids = new Set(b.related ?? []);
  const t = Date.parse(b.date.start.padEnd(10, "-01").slice(0, 10));
  const dist = (o: Battle) => Math.abs(Date.parse(o.date.start.padEnd(10, "-01").slice(0, 10)) - t);
  const linked = getAllBattles().filter((o) => o.id !== b.id && ids.has(o.id));
  const sameWar = getAllBattles()
    .filter((o) => o.id !== b.id && !ids.has(o.id) && o.warId === b.warId)
    .sort((x, y) => dist(x) - dist(y));
  const picked = new Set([...linked, ...sameWar].slice(0, Math.max(RELATED_MAX, linked.length)));
  return getAllBattles().filter((o) => picked.has(o));
}
