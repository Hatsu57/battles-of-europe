// After `next build` with GITHUB_PAGES=1: give the share images a .png
// extension (GitHub Pages picks the content type from the file name) and
// turn off Jekyll so folders starting with "_" (like _next) are served.
import { existsSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = "out";
if (!existsSync(out)) throw new Error("out/ not found: run the Pages build first");

const toPng = (f) => {
  if (existsSync(f) && statSync(f).isFile() && !f.endsWith(".png")) renameSync(f, `${f}.png`);
};
toPng(join(out, "og", "home"));
const dir = join(out, "og", "battle");
let n = 0;
for (const f of existsSync(dir) ? readdirSync(dir) : []) {
  toPng(join(dir, f));
  n++;
}
writeFileSync(join(out, ".nojekyll"), "");
console.log(`pages-postbuild: ${n + 1} share images renamed to .png`);
