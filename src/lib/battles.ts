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
