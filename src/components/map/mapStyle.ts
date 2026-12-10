import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";

/**
 * The basemap: self-hosted Natural Earth layers, pre-projected to LAEA Europe
 * (see lib/projection.ts) and drawn with MapLibre's planar "identity" projection.
 */
export const COLORS = {
  sea: "#03060d",
  land: "#101b31",
  coast: "#3a4a68",
  coastGlow: "rgba(227, 180, 92, 0.13)",
  river: "#1d3157",
  border: "#283a5c",
  graticule: "rgba(227, 180, 92, 0.07)",
  // stars
  t1Core: "#fffaf0",
  t1Glow: "#ffd27a",
  t1Halo: "#f59e0b",
  t2Core: "#f8dfa6",
  t2Halo: "#d9a441",
  t3Core: "#c9a86a",
};

export function baseStyle(): StyleSpecification {
  return {
    version: 8,
    projection: { type: "identity" },
    sources: {
      land: { type: "geojson", data: "/geo/land.json", tolerance: 0.25 },
      lakes: { type: "geojson", data: "/geo/lakes.json", tolerance: 0.25 },
      rivers: { type: "geojson", data: "/geo/rivers.json", tolerance: 0.25 },
      borders: { type: "geojson", data: "/geo/borders.json", tolerance: 0.25 },
      graticule: { type: "geojson", data: "/geo/graticule.json" },
    },
    layers: [
      { id: "sea", type: "background", paint: { "background-color": COLORS.sea } },
      { id: "graticule", type: "line", source: "graticule", paint: { "line-color": COLORS.graticule, "line-width": 0.6 } },
      {
        id: "coast-glow",
        type: "line",
        source: "land",
        paint: {
          "line-color": COLORS.coastGlow,
          "line-width": ["interpolate", ["linear"], ["zoom"], 2, 5, 8, 14],
          "line-blur": ["interpolate", ["linear"], ["zoom"], 2, 4, 8, 10],
        },
      },
      { id: "land", type: "fill", source: "land", paint: { "fill-color": COLORS.land, "fill-antialias": true } },
      { id: "lakes", type: "fill", source: "lakes", paint: { "fill-color": COLORS.sea } },
      {
        id: "rivers",
        type: "line",
        source: "rivers",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": COLORS.river, "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.5, 8, 1.6] },
      },
      {
        id: "borders",
        type: "line",
        source: "borders",
        paint: {
          "line-color": COLORS.border,
          "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.5, 8, 1.2],
          "line-dasharray": [2, 2],
          "line-opacity": 0.8,
        },
      },
      {
        id: "coast",
        type: "line",
        source: "land",
        paint: { "line-color": COLORS.coast, "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.6, 8, 1.4] },
      },
    ],
  };
}

/**
 * Radius that grows with zoom and with the star's brightness `br` (0–1).
 * Zoom must be the input of the outermost interpolate, so brightness is
 * folded into each stop.
 */
function radius(atZ2: number, atZ8: number, brWeight = 0.6): ExpressionSpecification {
  const scale: ExpressionSpecification = ["+", 1 - brWeight / 2, ["*", brWeight, ["get", "br"]]];
  return ["interpolate", ["exponential", 1.5], ["zoom"], 2, ["*", atZ2, scale], 8, ["*", atZ8, scale]];
}

const byTier = (t: number) => ["==", ["get", "t"], t] as ExpressionSpecification;

/** Star layers, drawn back-to-front: dim tier 3 first, bright tier 1 last. */
export function starLayers(source: string): LayerSpecification[] {
  return [
    // Tier 3 — small, dim points
    {
      id: "t3-core",
      type: "circle",
      source,
      filter: byTier(3),
      paint: {
        "circle-radius": radius(1.1, 3.2),
        "circle-color": COLORS.t3Core,
        "circle-opacity": ["+", 0.35, ["*", 0.4, ["get", "br"]]],
        "circle-blur": 0.3,
      },
    },
    // Tier 2 — medium stars with a soft halo
    {
      id: "t2-halo",
      type: "circle",
      source,
      filter: byTier(2),
      paint: {
        "circle-radius": radius(7, 18),
        "circle-color": COLORS.t2Halo,
        "circle-opacity": ["+", 0.06, ["*", 0.16, ["get", "br"]]],
        "circle-blur": 1,
      },
    },
    {
      id: "t2-core",
      type: "circle",
      source,
      filter: byTier(2),
      paint: {
        "circle-radius": radius(2.2, 5),
        "circle-color": COLORS.t2Core,
        "circle-opacity": ["+", 0.6, ["*", 0.4, ["get", "br"]]],
        "circle-blur": 0.25,
      },
    },
    // Tier 1 — large, bright, pulsing (halo opacity/radius animated in BattleMap)
    {
      id: "t1-halo",
      type: "circle",
      source,
      filter: byTier(1),
      paint: {
        "circle-radius": radius(22, 52, 0.8),
        "circle-color": COLORS.t1Halo,
        "circle-opacity": ["+", 0.1, ["*", 0.22, ["get", "br"]]],
        "circle-blur": 1,
      },
    },
    {
      id: "t1-glow",
      type: "circle",
      source,
      filter: byTier(1),
      paint: {
        "circle-radius": radius(8, 18, 0.6),
        "circle-color": COLORS.t1Glow,
        "circle-opacity": ["+", 0.35, ["*", 0.35, ["get", "br"]]],
        "circle-blur": 0.8,
      },
    },
    {
      id: "t1-core",
      type: "circle",
      source,
      filter: byTier(1),
      paint: {
        "circle-radius": radius(3.2, 6.5, 0.5),
        "circle-color": COLORS.t1Core,
        "circle-opacity": 1,
        "circle-blur": 0.2,
      },
    },
  ];
}

/** Brightness 0–1 from casualties on a log scale (1k → 0, ~1.5M → 1). Unknown → 0.4. */
export function brightness(cas: number | null): number {
  if (cas == null || cas <= 0) return 0.4;
  const v = (Math.log10(cas) - 3) / (6.2 - 3);
  return Math.max(0.05, Math.min(1, v));
}
