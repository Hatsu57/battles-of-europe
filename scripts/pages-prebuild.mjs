// Before `next build` with GITHUB_PAGES=1 (run by the Pages workflow on its
// own throwaway checkout). A static export needs the generated routes marked
// `dynamic = "force-static"`, but the Vercel build uses Cache Components,
// which rejects that line, so it is added here only for the Pages build.
import { readFileSync, writeFileSync } from "node:fs";

const files = [
  "src/app/manifest.ts",
  "src/app/sitemap.ts",
  "src/app/robots.ts",
  "src/app/og/home/route.tsx",
  "src/app/og/battle/[id]/route.tsx",
];
const line = 'export const dynamic = "force-static";';
for (const f of files) {
  const s = readFileSync(f, "utf8");
  if (!s.includes(line)) writeFileSync(f, `${s.trimEnd()}\n\n${line}\n`);
}
console.log(`pages-prebuild: marked ${files.length} routes static`);
