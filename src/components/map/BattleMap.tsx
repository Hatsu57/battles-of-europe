"use client";

import { useEffect, useRef } from "react";
import type { GeoJSONSource, Map as MlMap, MapGeoJSONFeature } from "maplibre-gl";
import type { FeatureCollection, Point } from "geojson";
import type { BattlePoint } from "@/lib/types";
import { EUROPE_VIEW, WORLD_RECT } from "@/lib/projection";
import { baseStyle, brightness, HIT_LAYER, starLayers, t1GlowOpacity, t1HaloOpacity } from "./mapStyle";

const SOURCE = "battles";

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
}

export default function BattleMap(props: Props) {
  const { points, from, to, fade, highlightId, focus } = props;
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
      ml.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");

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
        attributionControl: { compact: true, customAttribution: "Natural Earth" },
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

      map.on("mousemove", HIT_LAYER, (e) => {
        if (isTouch()) return;
        map!.getCanvas().style.cursor = "pointer";
        latest.current.onHover(anchor(best(e.features ?? [])));
      });
      map.on("mouseleave", HIT_LAYER, () => {
        map!.getCanvas().style.cursor = "";
        if (!isTouch()) latest.current.onHover(null);
      });
      map.on("click", (e) => {
        const id = best(map!.queryRenderedFeatures(e.point, { layers: [HIT_LAYER] }));
        const a = anchor(id);
        if (a) latest.current.onSelect(a, isTouch() ? "touch" : "mouse");
        else latest.current.onBackground();
      });
      map.on("move", () => latest.current.onMove(anchor(latest.current.highlightId)));

      map.on("load", () => {
        if (!map) return;
        map.fitBounds(EUROPE_VIEW, { padding: { top: 40, bottom: 130, left: 20, right: 20 }, animate: false });
        map.addSource(SOURCE, { type: "geojson", data: toFeatures(latest.current.points) });
        for (const layer of starLayers(SOURCE)) map.addLayer(layer);
        loaded.current = true;
        syncState(map, latest.current);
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

  // Data
  useEffect(() => {
    byId.current = new Map(points.map((p) => [p.id, p]));
    const src = mapRef.current?.getSource(SOURCE) as GeoJSONSource | undefined;
    src?.setData(toFeatures(points));
  }, [points]);

  // Timeline window, play-mode freshness and highlight → style global state (no data upload).
  useEffect(() => {
    if (mapRef.current && loaded.current) syncState(mapRef.current, { from, to, fade, highlightId });
  }, [from, to, fade, highlightId]);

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
        zoom: 5,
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
      <div ref={container} style={{ width: "100%", height: "100%" }} aria-label="Map of battles in Europe" role="application" />
    </div>
  );
}

function syncState(map: MlMap, s: { from: number; to: number; fade: number; highlightId: string | null }) {
  map.setGlobalStateProperty("from", s.from);
  map.setGlobalStateProperty("to", s.to);
  map.setGlobalStateProperty("fade", s.fade);
  map.setGlobalStateProperty("hover", s.highlightId ?? "");
}
