"use client";

import { useEffect, useRef } from "react";
import type { GeoJSONSource, Map as MlMap } from "maplibre-gl";
import type { FeatureCollection, Point } from "geojson";
import type { BattlePoint } from "@/lib/types";
import { EUROPE_VIEW, WORLD_RECT } from "@/lib/projection";
import { baseStyle, brightness, starLayers } from "./mapStyle";

const SOURCE = "battles";

export function toFeatures(points: BattlePoint[]): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: points.map((p, i) => ({
      type: "Feature",
      id: i,
      geometry: { type: "Point", coordinates: [p.x, p.py] },
      properties: { id: p.id, n: p.n, t: p.t, y: p.y, br: brightness(p.cas) },
    })),
  };
}

interface Props {
  points: BattlePoint[];
  onReady?: () => void;
}

export default function BattleMap({ points, onReady }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const pointsRef = useRef(points);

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
        attributionControl: { compact: true, customAttribution: "Basemap: Natural Earth (public domain)" },
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      mapRef.current = map;

      map.on("load", () => {
        if (!map) return;
        map.fitBounds(EUROPE_VIEW, { padding: { top: 40, bottom: 40, left: 20, right: 20 }, animate: false });
        map.addSource(SOURCE, { type: "geojson", data: toFeatures(pointsRef.current) });
        for (const layer of starLayers(SOURCE)) map.addLayer(layer);
        onReady?.();

        // Slow "breathing" glow on Tier 1 stars.
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) return;
        let last = 0;
        const tick = (now: number) => {
          raf = requestAnimationFrame(tick);
          if (now - last < 50) return; // ~20 fps is plenty for a slow pulse
          last = now;
          const s = 0.5 + 0.5 * Math.sin((now / 1000) * ((2 * Math.PI) / 3.2)); // 3.2 s period
          map!.setPaintProperty("t1-halo", "circle-opacity", [
            "*",
            0.55 + 0.45 * s,
            ["+", 0.12, ["*", 0.26, ["get", "br"]]],
          ]);
          map!.setPaintProperty("t1-glow", "circle-opacity", [
            "*",
            0.8 + 0.2 * s,
            ["+", 0.4, ["*", 0.35, ["get", "br"]]],
          ]);
        };
        raf = requestAnimationFrame(tick);
      });
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      map?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push data updates (filters/timeline in later phases) into the source.
  useEffect(() => {
    pointsRef.current = points;
    const src = mapRef.current?.getSource(SOURCE) as GeoJSONSource | undefined;
    src?.setData(toFeatures(points));
  }, [points]);

  // MapLibre's (unlayered) CSS sets position:relative on the container, which
  // beats Tailwind's layered utilities — so size it with a wrapper + inline style.
  return (
    <div className="absolute inset-0">
      <div ref={container} style={{ width: "100%", height: "100%" }} aria-label="Map of battles in Europe" role="application" />
    </div>
  );
}
