// Copies MapLibre's self-contained web worker into public/ so it is served
// from our own origin (bundlers cannot resolve its default module-relative URL).
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const pkg = require("maplibre-gl/package.json");
const src = path.join(path.dirname(require.resolve("maplibre-gl/package.json")), "dist", "maplibre-gl-worker.mjs");
mkdirSync("public/vendor", { recursive: true });
copyFileSync(src, "public/vendor/maplibre-gl-worker.mjs");
console.log(`✓ maplibre-gl-worker ${pkg.version} → public/vendor/`);
