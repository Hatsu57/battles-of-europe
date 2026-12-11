"use client";

import { useEffect, useRef } from "react";
import type { GeoJSONSource, Map as MlMap, MapGeoJSONFeature } from "maplibre-gl";
import type { FeatureCollection, Point } from "geojson";
import type { BattlePoint } from "@/lib/types";
import { EUROPE_VIEW, WORLD_RECT } from "@/lib/projection";
import { baseStyle, brightness, CLUSTER_LAYER, HIT_LAYER, HIT_LAYER_MINOR, starLayers, t1GlowOpacity, t1HaloOpacity } from "./mapStyle";
import { asset } from "@/lib/basePath";

/** Tier 1: unclustered, time window applied by style expressions. */
const MAJOR = "major";
/** Tiers 2–3: clustered when zoomed out; the time window is applied here in JS (clusters are built from the data). */
const MINOR = "minor";
const HIT_LAYERS = [HIT_LAYER, HIT_LAYER_MINOR];
/** How often the clustered source may be rebuilt while the timeline moves (ms). */
const MINOR_THROTTLE = 140;

const minorInWindow = (points: BattlePoint[], from: number, to: number) => points.filter((p) => p.t !== 1 && p.y2 >= from && p.y <= to);

export function toFeatures(points: BattlePoint[]): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: points.map((p, i) => ({
      type: "Feature",
      id: i,
      geometry: { type: "Point", coordinates: [p.x, p.py] },
      properties: { id: p.id, t: p.t, y: p.y, y2: p.y2, br: brightness(p.cas) },
    })),
  };
}

export interface StarAnchor {
  point: BattlePoint;
  /** Screen position of the star, relative to the map container. */
  x: number;
  y: number;
}

interface Props {
  /** Battles that pass the filters (all tiers; the time window is applied here). */
  points: BattlePoint[];
  from: number;
  to: number;
  /** Play mode freshness window in years (0 = off). */
  fade: number;
  /** Highlighted battle (gold ring). */
  highlightId: string | null;
  /** Fly to this battle whenever the nonce changes. */
  focus: { id: string; nonce: number } | null;
  onHover: (a: StarAnchor | null) => void;
  /** Click (mouse) or tap (touch) on a star. */
  onSelect: (a: StarAnchor, input: "mouse" | "touch") => void;
  /** Click/tap on empty map. */
  onBackground: () => void;
  /** The map moved; new screen position of the highlighted star (null if none). */
  onMove: (a: StarAnchor | null) => void;
  onReady?: () => void;
  /** Snapshot year of the historical borders to draw, or null for modern borders. */
  bordersYear: number | null;
}

const HIST_LAYERS = ["hist-fill", "hist-line", "hist-label"];
const histCache = new Map<number, Promise<FeatureCollection>>();
const loadHist = (year: number) => {
  let p = histCache.get(year);
  if (!p) {
    p = fetch(asset(`/geo/hist/${year}.json`)).then((r) => (r.ok ? (r.json() as Promise<FeatureCollection>) : Promise.reject(new Error(`borders ${year}`))));
    p.catch(() => histCache.delete(year));
    histCache.set(year, p);
  }
  return p;
};

function showBorders(map: MlMap, year: number | null, current: () => number | null) {
  for (const id of HIST_LAYERS) map.setLayoutProperty(id, "visibility", year == null ? "none" : "visible");
  map.setLayoutProperty("borders", "visibility", year == null ? "visible" : "none");
  if (year == null) return;
  loadHist(year)
    .then((fc) => {
      // A newer request may have superseded this one while it loaded.
      if (current() === year) (map.getSource("hist") as GeoJSONSource | undefined)?.setData(fc);
    })
    .catch(() => {});
}

export default function BattleMap(props: Props) {
  const { points, from, to, fade, highlightId, focus, bordersYear } = props;
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const loaded = useRef(false);
  // Latest props for map event handlers that are registered once.
  const latest = useRef(props);
  const byId = useRef(new Map<string, BattlePoint>());

  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    let raf = 0;
    let cancelled = false;
    let map: MlMap | null = null;

    (async () => {
      const ml = await import("maplibre-gl");
      if (cancelled || !container.current) return;
      ml.setWorkerUrl(asset("/vendor/maplibre-gl-worker.mjs"));

      const [x0, y0, x1, y1] = WORLD_RECT;
      map = new ml.Map({
        container: container.current,
        style: baseStyle(),
        center: [(EUROPE_VIEW[0][0] + EUROPE_VIEW[1][0]) / 2, (EUROPE_VIEW[0][1] + EUROPE_VIEW[1][1]) / 2],
        zoom: 2,
        maxBounds: [
          [x0, y0],
          [x1, y1],
        ],
        minZoom: 1.6,
        maxZoom: 10,
        renderWorldCopies: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: { compact: true, customAttribution: "Natural Earth · historical-basemaps" },
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      mapRef.current = map;

      const anchor = (id: string | undefined | null): StarAnchor | null => {
        const p = id ? byId.current.get(id) : undefined;
        if (!p || !map) return null;
        const s = map.project([p.x, p.py]);
        return { point: p, x: s.x, y: s.y };
      };
      // Prefer the most important (lowest tier) star under the pointer.
      const best = (feats: MapGeoJSONFeature[]) =>
        [...feats].sort((a, b) => (a.properties.t as number) - (b.properties.t as number))[0]?.properties.id as string | undefined;

      // Touch devices also emit emulated mouse events; ignore those for hover.
      let lastTouch = 0;
      map.on("touchstart", () => (lastTouch = Date.now()));
      const isTouch = () => Date.now() - lastTouch < 800;

      map.on("mousemove", (e) => {
        if (isTouch()) return;
        const stars = map!.queryRenderedFeatures(e.point, { layers: HIT_LAYERS });
        const onCluster = !stars.length && map!.queryRenderedFeatures(e.point, { layers: [CLUSTER_LAYER] }).length > 0;
        map!.getCanvas().style.cursor = stars.length || onCluster ? "pointer" : "";
        latest.current.onHover(anchor(best(stars)));
      });
      map.on("mouseout", () => !isTouch() && latest.current.onHover(null));
      map.on("click", async (e) => {
        const a = anchor(best(map!.queryRenderedFeatures(e.point, { layers: HIT_LAYERS })));
        if (a) return latest.current.onSelect(a, isTouch() ? "touch" : "mouse");
        const cluster = map!.queryRenderedFeatures(e.point, { layers: [CLUSTER_LAYER] })[0];
        if (cluster) {
          // Zoom in until the cluster breaks apart.
          const src = map!.getSource(MINOR) as GeoJSONSource;
          const zoom = await src.getClusterExpansionZoom(cluster.properties.cluster_id as number);
          map!.easeTo({ center: (cluster.geometry as Point).coordinates as [number, number], zoom: Math.min(zoom + 0.2, 9), duration: 700 });
          return;
        }
        latest.current.onBackground();
      });
      map.on("move", () => latest.current.onMove(anchor(latest.current.highlightId)));

      map.on("load", () => {
        if (!map) return;
        map.fitBounds(EUROPE_VIEW, { padding: { top: 40, bottom: 130, left: 20, right: 20 }, animate: false });
        const { points: pts, from: f, to: t } = latest.current;
        map.addSource(MAJOR, { type: "geojson", data: toFeatures(pts.filter((p) => p.t === 1)) });
        map.addSource(MINOR, {
          type: "geojson",
          data: toFeatures(minorInWindow(pts, f, t)),
          cluster: true,
          clusterMaxZoom: 5,
          clusterRadius: 34,
          clusterMinPoints: 3,
          clusterProperties: { br: ["max", ["get", "br"]] },
        });
        for (const layer of starLayers(MAJOR, MINOR)) map.addLayer(layer);
        loaded.current = true;
        syncState(map, latest.current);
        showBorders(map, latest.current.bordersYear, () => latest.current.bordersYear);
        latest.current.onReady?.();

        // Slow "breathing" glow on Tier 1 stars.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let last = 0;
        const tick = (now: number) => {
          raf = requestAnimationFrame(tick);
          if (now - last < 50) return; // ~20 fps is plenty for a slow pulse
          last = now;
          const s = 0.5 + 0.5 * Math.sin((now / 1000) * ((2 * Math.PI) / 3.2)); // 3.2 s period
          map!.setPaintProperty("t1-halo", "circle-opacity", t1HaloOpacity(s));
          map!.setPaintProperty("t1-glow", "circle-opacity", t1GlowOpacity(s));
        };
        raf = requestAnimationFrame(tick);
      });
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      map?.remove();
      mapRef.current = null;
      loaded.current = false;
    };
  }, []);

  // Data: Tier 1 source changes only with the filters.
  useEffect(() => {
    byId.current = new Map(points.map((p) => [p.id, p]));
    const src = mapRef.current?.getSource(MAJOR) as GeoJSONSource | undefined;
    src?.setData(toFeatures(points.filter((p) => p.t === 1)));
  }, [points]);

  // Tiers 2–3: rebuild the clustered source for the filters and time window, throttled during playback.
  const minorTimer = useRef<{ last: number; timer: ReturnType<typeof setTimeout> | null }>({ last: 0, timer: null });
  useEffect(() => {
    const st = minorTimer.current;
    const run = () => {
      st.timer = null;
      st.last = performance.now();
      const { points: pts, from: f, to: t } = latest.current;
      const src = mapRef.current?.getSource(MINOR) as GeoJSONSource | undefined;
      src?.setData(toFeatures(minorInWindow(pts, f, t)));
    };
    if (st.timer) return;
    const wait = MINOR_THROTTLE - (performance.now() - st.last);
    if (wait <= 0) run();
    else st.timer = setTimeout(run, wait);
  }, [points, from, to]);
  useEffect(() => () => void (minorTimer.current.timer && clearTimeout(minorTimer.current.timer)), []);

  // Timeline window, play-mode freshness and highlight → style global state (no data upload).
  useEffect(() => {
    if (mapRef.current && loaded.current) syncState(mapRef.current, { from, to, fade, highlightId });
  }, [from, to, fade, highlightId]);

  // Historical borders for the selected year (or modern borders).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded.current) return;
    showBorders(map, bordersYear, () => latest.current.bordersYear);
  }, [bordersYear]);

  // Fly to a battle (e.g. arriving from a detail page via /?focus=id).
  useEffect(() => {
    if (!focus) return;
    const go = () => {
      const p = byId.current.get(focus.id);
      if (!p || !mapRef.current) return;
      // On phones the card is a bottom sheet: keep the star in the upper part of the screen.
      const phone = window.innerWidth < 640;
      mapRef.current.flyTo({
        center: [p.x, p.py],
        zoom: p.t === 1 ? 5 : 6.5, // past the cluster zoom, so a minor battle shows as its own star
        duration: 1800,
        essential: true,
        offset: phone ? [0, -window.innerHeight * 0.28] : [0, 0],
      });
    };
    if (loaded.current) return go();
    const timer = setInterval(() => {
      if (!loaded.current) return;
      clearInterval(timer);
      go();
    }, 100);
    return () => clearInterval(timer);
  }, [focus]);

  // MapLibre's (unlayered) CSS sets position:relative on the container, which
  // beats Tailwind's layered utilities — so size it with a wrapper + inline style.
  return (
    <div className="absolute inset-0">
      <div ref={container} style={{ width: "100%", height: "100%" }} aria-label="Map of battles in Europe, North Africa and the Middle East" role="application" />
    </div>
  );
}

function syncState(map: MlMap, s: { from: number; to: number; fade: number; highlightId: string | null }) {
  map.setGlobalStateProperty("from", s.from);
  map.setGlobalStateProperty("to", s.to);
  map.setGlobalStateProperty("fade", s.fade);
  map.setGlobalStateProperty("hover", s.highlightId ?? "");
}
