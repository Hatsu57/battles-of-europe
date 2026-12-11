import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";
import { BORDER_TINTS } from "@/lib/borders";
import { asset } from "@/lib/basePath";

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
    // Self-hosted glyphs (digits for cluster counts); see public/glyphs/README.md
    glyphs: `${typeof window === "undefined" ? "" : window.location.origin}${asset("/glyphs/")}{fontstack}/{range}.pbf`,
    state: Object.fromEntries(Object.entries(STATE_DEFAULTS).map(([k, v]) => [k, { default: v }])),
    sources: {
      land: { type: "geojson", data: asset("/geo/land.json"), tolerance: 0.25 },
      lakes: { type: "geojson", data: asset("/geo/lakes.json"), tolerance: 0.25 },
      rivers: { type: "geojson", data: asset("/geo/rivers.json"), tolerance: 0.25 },
      borders: { type: "geojson", data: asset("/geo/borders.json"), tolerance: 0.25 },
      graticule: { type: "geojson", data: asset("/geo/graticule.json") },
      // Historical borders for the selected year; filled in by BattleMap.
      hist: { type: "geojson", data: { type: "FeatureCollection", features: [] }, tolerance: 0.2 },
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
        id: "hist-fill",
        type: "fill",
        source: "hist",
        filter: ["!=", ["geometry-type"], "Point"],
        paint: { "fill-color": ["match", ["get", "c"], ...BORDER_TINTS.flatMap((t, i) => [i, t]), BORDER_TINTS[0]] as unknown as ExpressionSpecification, "fill-opacity": 0.075 },
      },
      {
        id: "hist-line",
        type: "line",
        source: "hist",
        filter: ["!=", ["geometry-type"], "Point"],
        layout: { "line-join": "round" },
        paint: {
          "line-color": "#c9a86a",
          "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.6, 8, 1.5],
          "line-opacity": ["case", ["==", ["get", "p"], 1], 0.28, 0.45],
        },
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
      {
        id: "hist-label",
        type: "symbol",
        source: "hist",
        filter: ["==", ["geometry-type"], "Point"],
        layout: {
          "text-field": ["get", "n"],
          "text-font": ["sans"],
          "text-transform": "uppercase",
          "text-letter-spacing": 0.12,
          "text-max-width": 7,
          "text-size": ["interpolate", ["linear"], ["zoom"], 2, ["interpolate", ["linear"], ["get", "a"], 1, 7, 400, 11], 6, ["interpolate", ["linear"], ["get", "a"], 1, 10, 400, 15]],
          "symbol-sort-key": ["-", 0, ["get", "a"]],
          "text-padding": 4,
        },
        paint: {
          "text-color": "#d8c7a0",
          // Small states only appear as you zoom in.
          "text-opacity": ["step", ["zoom"], ["case", [">=", ["get", "a"], 60], 0.5, 0], 3, ["case", [">=", ["get", "a"], 8], 0.5, 0], 4.5, ["case", [">=", ["get", "a"], 1.5], 0.5, 0], 6, 0.5],
          "text-halo-color": "rgba(3, 6, 13, 0.85)",
          "text-halo-width": 1.2,
        },
      },
    ],
  };
}

/** Default values for the global-state expressions driven by React. */
export const STATE_DEFAULTS = {
  from: 100, // timeline window start (fractional year)
  to: 1945.999, // timeline window end (inclusive, see lib/eras windowEnd)
  fade: 0, // play mode: years over which a newly appeared star stays "fresh" (0 = off)
  hover: "", // id of the hovered / selected battle
};

const g = (k: keyof typeof STATE_DEFAULTS) => ["global-state", k] as ExpressionSpecification;

/** Battle overlaps the timeline window [from, to]. */
const inWindow: ExpressionSpecification = ["all", [">=", ["get", "y2"], g("from")], ["<=", ["get", "y"], g("to")]];

/** 1 for a star that has just appeared during playback, fading to 0 over `fade` years. */
export const FRESH: ExpressionSpecification = [
  "case",
  [">", g("fade"), 0],
  ["max", 0, ["-", 1, ["/", ["max", 0, ["-", g("to"), ["get", "y"]]], g("fade")]]],
  0,
];

/** During playback older stars dim so the newest ones stand out. */
const DIM: ExpressionSpecification = ["case", [">", g("fade"), 0], ["+", 0.6, ["*", 0.4, FRESH]], 1];

/**
 * Radius that grows with zoom and with the star's brightness `br` (0–1).
 * Zoom must be the input of the outermost interpolate, so brightness is
 * folded into each stop.
 */
function radius(atZ2: number, atZ8: number, brWeight = 0.6): ExpressionSpecification {
  const scale: ExpressionSpecification = ["+", 1 - brWeight / 2, ["*", brWeight, ["get", "br"]]];
  return ["interpolate", ["exponential", 1.5], ["zoom"], 2, ["*", atZ2, scale], 8, ["*", atZ8, scale]];
}

const opacity = (base: number, brW: number, pulse = 1): ExpressionSpecification => [
  "*",
  pulse,
  DIM,
  ["+", base, ["*", brW, ["get", "br"]]],
];

/** Tier 1 halo/glow opacities; `pulse` (0–1) is animated by BattleMap. */
export const t1HaloOpacity = (pulse: number) => opacity(0.12, 0.26, 0.55 + 0.45 * pulse);
export const t1GlowOpacity = (pulse: number) => opacity(0.4, 0.35, 0.8 + 0.2 * pulse);

/** Per-tier size used for the hover ring and the invisible hit area (px at z2 / z8). */
const tierSize = (
  z2: [number, number, number],
  z8: [number, number, number],
  factor: ExpressionSpecification | number = 1,
): ExpressionSpecification => [
  "interpolate",
  ["linear"],
  ["zoom"],
  2,
  ["*", factor, ["match", ["get", "t"], 1, z2[0], 2, z2[1], z2[2]]],
  8,
  ["*", factor, ["match", ["get", "t"], 1, z8[0], 2, z8[1], z8[2]]],
];

export const HIT_LAYER = "hit";
export const HIT_LAYER_MINOR = "hit-minor";
export const CLUSTER_LAYER = "cluster-ring";

const notCluster: ExpressionSpecification = ["!", ["has", "point_count"]];
const isCluster: ExpressionSpecification = ["has", "point_count"];
const minorTier = (t: number) => ["all", notCluster, ["==", ["get", "t"], t], inWindow] as ExpressionSpecification;

/** Play mode: a burst of light where a battle has just happened. */
const freshLayer = (id: string, source: string, extra: ExpressionSpecification[] = []): LayerSpecification => ({
  id,
  type: "circle",
  source,
  filter: ["all", ...extra, inWindow, [">", FRESH, 0]],
  paint: {
    "circle-radius": tierSize([18, 12, 8], [40, 28, 18], ["+", 0.6, ["*", 1.6, FRESH]]),
    "circle-color": COLORS.t1Halo,
    "circle-opacity": ["*", 0.45, FRESH],
    "circle-blur": 1,
  },
});

const hoverRing = (id: string, source: string, extra: ExpressionSpecification[] = []): LayerSpecification => ({
  id,
  type: "circle",
  source,
  filter: ["all", ...extra, inWindow, ["==", ["get", "id"], g("hover")]],
  paint: {
    "circle-radius": tierSize([11, 8, 6], [20, 14, 10]),
    "circle-color": "rgba(0,0,0,0)",
    "circle-stroke-color": COLORS.t1Glow,
    "circle-stroke-width": 1.2,
    "circle-stroke-opacity": 0.9,
  },
});

/** Invisible, generous hit area so small stars are easy to hover/tap. */
const hitLayer = (id: string, source: string, extra: ExpressionSpecification[] = []): LayerSpecification => ({
  id,
  type: "circle",
  source,
  filter: ["all", ...extra, inWindow],
  paint: {
    "circle-radius": tierSize([12, 9, 7], [20, 14, 10]),
    "circle-color": "#000",
    "circle-opacity": 0.001,
  },
});

/** Cluster size from the number of battles it holds. */
const clusterRadius = (k: number): ExpressionSpecification => [
  "*",
  k,
  ["interpolate", ["linear"], ["sqrt", ["get", "point_count"]], 1.4, 8, 6, 14, 20, 26, 40, 36],
];

/**
 * Star layers, drawn back-to-front. Tiers 2–3 come from a clustered source
 * (`minor`); Tier 1 has its own unclustered source (`major`) on top, so the
 * major battles are always visible.
 */
export function starLayers(major: string, minor: string): LayerSpecification[] {
  return [
    freshLayer("fresh-minor", minor, [notCluster]),
    // Clusters of tier 2–3 battles: a faint glow, a thin gold ring and a count
    {
      id: "cluster-glow",
      type: "circle",
      source: minor,
      filter: isCluster,
      paint: {
        "circle-radius": clusterRadius(1.9),
        "circle-color": COLORS.t2Halo,
        "circle-opacity": ["+", 0.05, ["*", 0.1, ["get", "br"]]],
        "circle-blur": 1,
      },
    },
    {
      id: CLUSTER_LAYER,
      type: "circle",
      source: minor,
      filter: isCluster,
      paint: {
        "circle-radius": clusterRadius(1),
        "circle-color": "rgba(7, 11, 20, 0.55)",
        "circle-stroke-color": COLORS.t2Halo,
        "circle-stroke-width": 1,
        "circle-stroke-opacity": ["+", 0.35, ["*", 0.4, ["get", "br"]]],
      },
    },
    {
      id: "cluster-count",
      type: "symbol",
      source: minor,
      filter: isCluster,
      layout: {
        "text-field": ["get", "point_count_abbreviated"],
        "text-font": ["sans"],
        "text-size": ["interpolate", ["linear"], ["sqrt", ["get", "point_count"]], 1.4, 9.5, 20, 12],
        "text-allow-overlap": true,
        "text-ignore-placement": true,
      },
      paint: { "text-color": COLORS.t2Core, "text-opacity": 0.85 },
    },
    // Tier 3 — small, dim points
    {
      id: "t3-core",
      type: "circle",
      source: minor,
      filter: minorTier(3),
      paint: {
        "circle-radius": radius(1.1, 3.2),
        "circle-color": COLORS.t3Core,
        "circle-opacity": opacity(0.35, 0.4),
        "circle-blur": 0.3,
      },
    },
    // Tier 2 — medium stars with a soft halo
    {
      id: "t2-halo",
      type: "circle",
      source: minor,
      filter: minorTier(2),
      paint: {
        "circle-radius": radius(7, 18),
        "circle-color": COLORS.t2Halo,
        "circle-opacity": opacity(0.06, 0.16),
        "circle-blur": 1,
      },
    },
    {
      id: "t2-core",
      type: "circle",
      source: minor,
      filter: minorTier(2),
      paint: {
        "circle-radius": radius(2.2, 5),
        "circle-color": COLORS.t2Core,
        "circle-opacity": opacity(0.6, 0.4),
        "circle-blur": 0.25,
      },
    },
    freshLayer("fresh", major),
    // Tier 1 — large, bright, pulsing (halo/glow opacity animated in BattleMap)
    {
      id: "t1-halo",
      type: "circle",
      source: major,
      filter: inWindow,
      paint: {
        "circle-radius": radius(22, 52, 0.8),
        "circle-color": COLORS.t1Halo,
        "circle-opacity": t1HaloOpacity(0.5),
        "circle-blur": 1,
      },
    },
    {
      id: "t1-glow",
      type: "circle",
      source: major,
      filter: inWindow,
      paint: {
        "circle-radius": radius(8, 18, 0.6),
        "circle-color": COLORS.t1Glow,
        "circle-opacity": t1GlowOpacity(0.5),
        "circle-blur": 0.8,
      },
    },
    {
      id: "t1-core",
      type: "circle",
      source: major,
      filter: inWindow,
      paint: {
        "circle-radius": radius(3.2, 6.5, 0.5),
        "circle-color": COLORS.t1Core,
        "circle-opacity": ["+", 0.5, ["*", 0.5, DIM]],
        "circle-blur": 0.2,
      },
    },
    hoverRing("hover-ring-minor", minor, [notCluster]),
    hoverRing("hover-ring", major),
    hitLayer(HIT_LAYER_MINOR, minor, [notCluster]),
    hitLayer(HIT_LAYER, major),
  ];
}

/** Brightness 0–1 from casualties on a log scale (1k → 0, ~1.5M → 1). Unknown → 0.4. */
export function brightness(cas: number | null): number {
  if (cas == null || cas <= 0) return 0.4;
  const v = (Math.log10(cas) - 3) / (6.2 - 3);
  return Math.max(0.05, Math.min(1, v));
}
