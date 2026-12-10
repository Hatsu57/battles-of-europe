/**
 * Build-time access to the full battle records (server components only).
 * Reads data/battles/*.json — the single source of truth.
 */
import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Battle, BattleMapData, ImportedBattle } from "./types";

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

/* ── Imported battles (tiers 2–3, from Wikidata / Wikipedia) ── */

const IMPORTED = path.join(process.cwd(), "data", "imported", "battles.json");

let importedCache: ImportedBattle[] | null = null;
let importedById: Map<string, ImportedBattle> | null = null;

export function getImportedBattles(): ImportedBattle[] {
  if (importedCache) return importedCache;
  importedCache = existsSync(IMPORTED) ? (JSON.parse(readFileSync(IMPORTED, "utf8")).battles as ImportedBattle[]) : [];
  importedById = new Map(importedCache.map((b) => [b.id, b]));
  return importedCache;
}

export function getImportedBattle(id: string): ImportedBattle | undefined {
  getImportedBattles();
  return importedById!.get(id);
}

/** A short card for "more from this war" lists, from either kind of record. */
export interface RelatedCard {
  id: string;
  name: string;
  date: Battle["date"];
  war?: string;
  warId?: string;
  label: string;
  tier: 1 | 2 | 3;
}

/** Other battles of the same war (hand-written ones first, then the most written-about), nearest in time. */
export function getRelatedForImported(b: ImportedBattle, max = 8): RelatedCard[] {
  if (!b.warId) return [];
  const t = Date.parse(b.date.start.padEnd(10, "-01").slice(0, 10));
  const dist = (s: string) => Math.abs(Date.parse(s.padEnd(10, "-01").slice(0, 10)) - t);
  const curated: RelatedCard[] = getAllBattles()
    .filter((o) => o.warId === b.warId)
    .map((o) => ({ id: o.id, name: o.name, date: o.date, war: o.war, warId: o.warId, label: o.result.label, tier: o.tier }));
  const imported: RelatedCard[] = getImportedBattles()
    .filter((o) => o.id !== b.id && o.warId === b.warId)
    .map((o) => ({ id: o.id, name: o.name, date: o.date, war: o.war, warId: o.warId, label: o.result ?? (o.winners.length ? `Winner: ${o.winners.join(", ")}` : ""), tier: o.tier }));
  const pool = [...curated, ...imported].sort((x, y) => x.tier - y.tier || dist(x.date.start) - dist(y.date.start)).slice(0, max);
  return pool.sort((x, y) => x.date.start.localeCompare(y.date.start));
}

/* ── Animated battle maps ── */

const MAPS = path.join(process.cwd(), "data", "maps");

export function getBattleMap(id: string): BattleMapData | undefined {
  const file = path.join(MAPS, `${id}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as BattleMapData) : undefined;
}
