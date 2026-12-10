/**
 * Builds the self-hosted basemap layers from Natural Earth (public domain).
 *
 *   npm run geo
 *
 * Downloads the 1:50m layers we need (if not cached in scripts/geo-src/),
 * projects them to LAEA Europe (src/lib/projection.ts), clips them, and
 * writes compact GeoJSON to public/geo/. No tile server, no API key.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import bboxClip from "@turf/bbox-clip";
import type { Feature, FeatureCollection, Geometry, Position } from "geojson";
import { project, WORLD_RECT } from "../src/lib/projection";

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "scripts", "geo-src");
const OUT = path.join(ROOT, "public", "geo");
const NE_BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";

// Coarse lon/lat pre-clip [west, south, east, north]; the final clip is the
// projected rectangle WORLD_RECT (see src/lib/projection.ts).
const BBOX: [number, number, number, number] = [-75, 12, 120, 85];

const LAYERS: { name: string; out: string; keep?: string[] }[] = [
  { name: "ne_50m_land", out: "land.json" },
  { name: "ne_50m_lakes", out: "lakes.json", keep: ["name"] },
  { name: "ne_50m_rivers_lake_centerlines", out: "rivers.json", keep: ["name", "scalerank"] },
  { name: "ne_50m_admin_0_boundary_lines_land", out: "borders.json" },
];

/** Project lon/lat → map units (LAEA), rounded to 0.001 units (~70 m). */
function round(g: Geometry): Geometry {
  const r = (p: Position): Position => {
    const [x, y] = project(p[0], p[1]);
    return [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000];
  };
  switch (g.type) {
    case "Point": return { ...g, coordinates: r(g.coordinates) };
    case "LineString": case "MultiPoint": return { ...g, coordinates: g.coordinates.map(r) };
    case "Polygon": case "MultiLineString": return { ...g, coordinates: g.coordinates.map((l) => l.map(r)) };
    case "MultiPolygon": return { ...g, coordinates: g.coordinates.map((p) => p.map((l) => l.map(r))) };
    default: return g;
  }
}

function isEmpty(g: Geometry): boolean {
  if (g.type === "GeometryCollection") return g.geometries.length === 0;
  return (g.coordinates as unknown[]).length === 0;
}

async function load(name: string): Promise<FeatureCollection> {
  const file = path.join(SRC, `${name}.geojson`);
  if (!existsSync(file)) {
    mkdirSync(SRC, { recursive: true });
    console.log(`downloading ${name}…`);
    const res = await fetch(`${NE_BASE}/${name}.geojson`);
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
    writeFileSync(file, await res.text());
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  for (const layer of LAYERS) {
    const fc = await load(layer.name);
    const features: Feature[] = [];
    for (const f of fc.features) {
      if (!f.geometry || f.geometry.type === "GeometryCollection") continue;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pre = bboxClip(f as any, BBOX) as Feature;
      if (!pre.geometry || isEmpty(pre.geometry)) continue;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const clipped = bboxClip({ ...pre, geometry: round(pre.geometry) } as any, WORLD_RECT) as Feature;
      if (!clipped.geometry || isEmpty(clipped.geometry)) continue;
      const props: Record<string, unknown> = {};
      for (const k of layer.keep ?? []) props[k] = f.properties?.[k];
      features.push({ type: "Feature", properties: props, geometry: clipped.geometry });
    }
    const out: FeatureCollection = { type: "FeatureCollection", features };
    const json = JSON.stringify(out);
    writeFileSync(path.join(OUT, layer.out), json);
    console.log(`${layer.out}: ${features.length} features, ${(json.length / 1024).toFixed(0)} KB`);
  }

  // Graticule every 10°, densified so meridians/parallels curve correctly.
  const lines: Feature[] = [];
  for (let lng = -70; lng <= 120; lng += 10) {
    const coords: Position[] = [];
    for (let lat = 15; lat <= 85; lat += 1) coords.push([lng, lat]);
    lines.push({ type: "Feature", properties: { kind: "meridian", v: lng }, geometry: { type: "LineString", coordinates: coords } });
  }
  for (let lat = 20; lat <= 80; lat += 10) {
    const coords: Position[] = [];
    for (let lng = -75; lng <= 120; lng += 1) coords.push([lng, lat]);
    lines.push({ type: "Feature", properties: { kind: "parallel", v: lat }, geometry: { type: "LineString", coordinates: coords } });
  }
  const grat = lines
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((f) => bboxClip({ ...f, geometry: round(f.geometry) } as any, WORLD_RECT) as Feature)
    .filter((f) => f.geometry && !isEmpty(f.geometry));
  writeFileSync(path.join(OUT, "graticule.json"), JSON.stringify({ type: "FeatureCollection", features: grat }));
  console.log(`graticule.json: ${grat.length} lines`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
