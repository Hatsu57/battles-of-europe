// Authoring scripts for the schematic battle maps in data/maps/*.json.
// Run with `node scripts/maps/<file>.mjs`; the JSON output is what the site reads.
import { writeFileSync } from "node:fs";
export const OUT = new URL("../../data/maps/", import.meta.url).pathname;
export function save(m) {
  writeFileSync(OUT + m.id + ".json", JSON.stringify(m, null, 1) + "\n");
  console.log("wrote", m.id, m.steps.length, "steps");
}
// unit shorthand: u("id","a","label","inf",w,h)
export const u = (id, side, label, kind = "inf", w, h) => ({ id, side, label, kind, ...(w ? { w } : {}), ...(h ? { h } : {}) });
// position shorthand
export const p = (x, y, r, s) => ({ x, y, ...(r ? { r } : {}), ...(s ? { s } : {}) });
export const A = (side, d, kind = "attack") => ({ side, d, kind });
export const T = (kind, o) => ({ kind, ...o });
