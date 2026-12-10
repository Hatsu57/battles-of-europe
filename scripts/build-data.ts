/**
 * Validates every record in data/battles/ against data/battle.schema.json,
 * checks cross-references, and writes the compact map index
 * public/data/battles.json.
 *
 *   npm run data
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import type { Battle, BattlePoint } from "../src/lib/types";
import { casualtyScore, formatDate, fractionalYear } from "../src/lib/format";
import { project } from "../src/lib/projection";

const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "data", "battles");
const schema = JSON.parse(readFileSync(path.join(ROOT, "data", "battle.schema.json"), "utf8"));

const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);

const errors: string[] = [];
const battles: Battle[] = [];

for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json")).sort()) {
  let data: Battle;
  try {
    data = JSON.parse(readFileSync(path.join(DIR, file), "utf8"));
  } catch (e) {
    errors.push(`${file}: invalid JSON (${(e as Error).message})`);
    continue;
  }
  if (!validate(data)) {
    for (const err of validate.errors ?? []) errors.push(`${file}: ${err.instancePath || "/"} ${err.message}`);
    continue;
  }
  if (`${data.id}.json` !== file) errors.push(`${file}: id "${data.id}" does not match file name`);
  const year = Number(data.date.start.slice(0, 4));
  if (year < 100 || year > 1945) errors.push(`${file}: year ${year} outside 100–1945`);
  if (!data.id.endsWith(`-${year}`)) errors.push(`${file}: id should end with start year ${year}`);
  for (const k of ["a", "b"] as const) {
    for (const key of ["strength", "casualties"] as const) {
      const f = data[key][k];
      if (f?.low != null && f.high != null && f.low > f.high) errors.push(`${file}: ${key}.${k} low > high`);
    }
  }
  battles.push(data);
}

const ids = new Set(battles.map((b) => b.id));
for (const b of battles) {
  for (const r of b.related ?? []) if (!ids.has(r)) errors.push(`${b.id}: related id "${r}" not found`);
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n  ` + errors.join("\n  "));
  process.exit(1);
}

battles.sort((a, b) => a.date.start.localeCompare(b.date.start));

const points: BattlePoint[] = battles.map((b) => {
  const [x, py] = project(b.location.lng, b.location.lat);
  return {
  id: b.id,
  n: b.name,
  y: Math.round(fractionalYear(b.date.start) * 100) / 100,
  y2: Math.round(fractionalYear(b.date.end ?? b.date.start) * 100) / 100,
  d: formatDate(b.date),
  lat: b.location.lat,
  lng: b.location.lng,
  x,
  py,
  t: b.tier,
  w: b.war,
  wi: b.warId,
  a: b.belligerents.a.name,
  b: b.belligerents.b.name,
  win: b.result.winner,
  o: b.result.outcome,
  r: b.result.label,
  c: b.cause,
  k: b.type,
  cas: casualtyScore(b),
  };
});

mkdirSync(path.join(ROOT, "public", "data"), { recursive: true });
writeFileSync(path.join(ROOT, "public", "data", "battles.json"), JSON.stringify(points));

const byTier = [1, 2, 3].map((t) => battles.filter((b) => b.tier === t).length);
console.log(`✓ ${battles.length} battles valid (tier 1: ${byTier[0]}, tier 2: ${byTier[1]}, tier 3: ${byTier[2]}) → public/data/battles.json`);
