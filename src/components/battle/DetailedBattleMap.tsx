"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import type { DetailedEvent, DetailedMapData, DetailedPlace, DetailedUnit, DetailedUnitState, LatLng, Phase } from "@/lib/types";
import { asset } from "@/lib/basePath";

/**
 * Detailed battle map: real terrain at true scale, units moving smoothly
 * between dated events, fronts and areas morphing, a clock and a timeline.
 *
 * Story time: every event gets the same playback time (SEG_MS), so long quiet
 * spells do not drag; the clock shows the real date and time.
 */
const W = 1000;
const SEG_MS = 7000;

const SIDE = {
  a: { stroke: "#e3b45c", fill: "rgba(227,180,92,0.26)", area: "rgba(227,180,92,0.13)", text: "#f6d999" },
  b: { stroke: "#8fb3d9", fill: "rgba(143,179,217,0.26)", area: "rgba(143,179,217,0.13)", text: "#c4d9ef" },
} as const;

const ECHELON: Record<NonNullable<DetailedUnit["echelon"]>, [string, string]> = {
  "army-group": ["XXXXX", "Army group"],
  army: ["XXXX", "Army"],
  corps: ["XXX", "Corps"],
  div: ["XX", "Division"],
  bde: ["X", "Brigade"],
  regt: ["III", "Regiment"],
  bn: ["II", "Battalion"],
  squadron: ["", "Squadron"],
  fleet: ["", "Fleet"],
};

const KIND: Record<DetailedUnit["kind"], string> = {
  inf: "Infantry",
  armor: "Armour",
  mech: "Mechanised / motorised",
  cav: "Cavalry",
  art: "Artillery",
  para: "Airborne",
  mtn: "Mountain troops",
  ship: "Warship",
  fleet: "Naval force",
  air: "Air force",
  hq: "Headquarters",
};

interface Base {
  h: number;
  riverSource?: "osm" | "ne";
  rivers: string;
  majorRivers: string;
  coast: string;
  lakes: string;
}

interface Props {
  map: DetailedMapData;
  sides: { a: string; b: string };
  phases: Phase[];
}

const smooth = (f: number) => f * f * (3 - 2 * f);
/** Event times are local battle time ("1944-12-16T05:30"); keep them as UTC so every visitor sees the same clock. */
const ts = (t: string) => Date.parse(/Z$|[+-]\d\d:\d\d$/.test(t) ? t : t.length === 10 ? t : `${t}Z`);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

type XY = [number, number];

export default function DetailedBattleMap({ map, sides, phases }: Props) {
  const [w, s, e, n] = map.bbox;
  const H = Math.round((W * (n - s)) / ((e - w) * Math.cos((((s + n) / 2) * Math.PI) / 180)));
  const proj = useCallback((p: LatLng): XY => [((p[1] - w) / (e - w)) * W, ((n - p[0]) / (n - s)) * H], [w, s, e, n, H]);
  const last = map.events.length - 1;

  const [p, setP] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [base, setBase] = useState<Base | null>(null);
  // User camera; null = follow the story's camera (event `view`s).
  const [userVb, setUserVb] = useState<{ x: number; y: number; w: number } | null>(null);
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const [cw, setCw] = useState(0);
  const [ch, setCh] = useState(0);
  // Auto-zoom (the story camera) is opt-in: by default the whole battlefield stays in view.
  const [camOn, setCamOn] = useState(false);
  const [full, setFull] = useState(false);
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.4, once: true });
  const reduced = useReducedMotion();
  const started = useRef(false);

  useEffect(() => {
    let live = true;
    fetch(asset(`/maps/${map.id}/base.json`))
      .then((r) => r.json())
      .then((j) => live && setBase(j))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [map.id]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setCw(el.clientWidth);
      setCh(el.clientHeight);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Full screen: the browser's Fullscreen API where available, otherwise a fixed overlay (e.g. iPhone Safari).
  useEffect(() => {
    const onChange = () => {
      if (!fsElement()) setFull(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);
  useEffect(() => {
    if (!full) return;
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [full]);
  const toggleFull = () => {
    if (full) {
      if (fsElement()) exitFs();
      setFull(false);
      return;
    }
    setFull(true);
    if (root.current) enterFs(root.current);
  };

  useEffect(() => {
    if (inView && !started.current && !reduced) {
      started.current = true;
      const t = setTimeout(() => setPlaying(true), 700);
      return () => clearTimeout(t);
    }
  }, [inView, reduced]);

  // Playback loop.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(100, now - prev);
      prev = now;
      setP((v) => {
        const nv = v + (dt / SEG_MS) * speed;
        if (nv >= last) {
          setPlaying(false);
          return last;
        }
        return nv;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, last]);

  // Pre-computed tracks.
  const tracks = useMemo(() => buildTracks(map), [map]);
  const fronts = useMemo(() => buildShapes(map.events, "fronts", proj), [map.events, proj]);
  const areas = useMemo(() => buildShapes(map.events, "areas", proj), [map.events, proj]);

  // Eased story position: each segment eases in and out.
  const seg = Math.min(Math.floor(p), last - 1 < 0 ? 0 : last - 1);
  const ep = last === 0 ? 0 : seg + smooth(clamp(p - seg, 0, 1));
  const evIdx = Math.min(last, Math.ceil(p - 1e-6));
  const ev = map.events[evIdx];
  const phase = ev.phase != null ? phases[ev.phase] : undefined;
  const clock = useMemo(() => {
    const a = ts(map.events[seg].t);
    const b = ts(map.events[Math.min(last, seg + 1)].t);
    return new Date(lerp(a, b, clamp(ep - seg, 0, 1)));
  }, [map.events, seg, ep, last]);

  // Story camera: interpolate between the events' views (zoom in log space).
  const cams = useMemo(
    () =>
      map.events.map((evt) => {
        if (!evt.view || !camOn) return { cx: W / 2, cy: H / 2, w: W };
        const [cx, cy] = proj(evt.view.center);
        return { cx, cy, w: W / evt.view.zoom };
      }),
    [map.events, proj, H, camOn],
  );
  const autoVb = (() => {
    const a = cams[seg];
    const b = cams[Math.min(last, seg + 1)];
    const f = clamp(ep - seg, 0, 1);
    const cw2 = Math.exp(lerp(Math.log(a.w), Math.log(b.w), f));
    const cx = lerp(a.cx, b.cx, f);
    const cy = lerp(a.cy, b.cy, f);
    const ch2 = cw2 * (H / W);
    return { w: cw2, x: clamp(cx - cw2 / 2, 0, W - cw2), y: clamp(cy - ch2 / 2, 0, H - ch2) };
  })();
  const vb = userVb ?? autoVb;
  const setVb = (v: { x: number; y: number; w: number } | ((v: { x: number; y: number; w: number }) => { x: number; y: number; w: number })) =>
    setUserVb((cur) => (typeof v === "function" ? v(cur ?? autoVb) : v));
  const zoom = W / vb.w;
  const vbH = vb.w * (H / W);
  // The SVG keeps its aspect ratio ("meet"); in full screen it may be letterboxed inside the box.
  const px = cw && ch ? Math.min(cw / vb.w, ch / vbH) : cw / vb.w || 1; // screen px per canvas unit
  const ox = cw ? (cw - vb.w * px) / 2 : 0;
  const oy = ch ? (ch - vbH * px) / 2 : 0;
  const rw = vb.w * px; // on-screen width of the drawn map
  // Counter-scale so symbols and labels keep about the same size on screen whatever the zoom
  // and however large the map is drawn (phone, page, full screen).
  const ui = rw ? clamp(1000 / rw, 0.75, 1.8) : 1;
  const k = ui / zoom;

  const go = (i: number) => {
    setPlaying(false);
    setP(clamp(i, 0, last));
  };

  // Zoom and pan.
  const zoomBy = (f: number, cx = vb.x + vb.w / 2, cy = vb.y + vbH / 2) => {
    const nw = clamp(vb.w / f, W / 8, W);
    const nh = nw * (H / W);
    setVb({ w: nw, x: clamp(cx - ((cx - vb.x) * nw) / vb.w, 0, W - nw), y: clamp(cy - ((cy - vb.y) * nh) / vbH, 0, H - nh) });
  };
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const onPointerDown = (ev: React.PointerEvent) => {
    if (zoom <= 1.001) return;
    drag.current = { x: ev.clientX, y: ev.clientY, vx: vb.x, vy: vb.y };
    (ev.target as Element).setPointerCapture?.(ev.pointerId);
  };
  const onPointerMove = (ev: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !box.current) return;
    const scale = 1 / px;
    setVb((v) => ({ ...v, x: clamp(d.vx - (ev.clientX - d.x) * scale, 0, W - v.w), y: clamp(d.vy - (ev.clientY - d.y) * scale, 0, H - v.w * (H / W)) }));
  };
  const onPointerUp = () => (drag.current = null);
  const onWheel = (ev: React.WheelEvent) => {
    if (!ev.ctrlKey && !ev.metaKey) return; // plain wheel scrolls the page
    ev.preventDefault();
    const r = box.current!.getBoundingClientRect();
    zoomBy(ev.deltaY < 0 ? 1.25 : 0.8, vb.x + (ev.clientX - r.left - ox) / px, vb.y + (ev.clientY - r.top - oy) / px);
  };

  const showHover = (u: DetailedUnit, ev: React.PointerEvent | React.MouseEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setHover({ id: u.id, x: ev.clientX - r.left, y: ev.clientY - r.top });
  };
  const hovered = hover ? map.units.find((u) => u.id === hover.id) : undefined;

  // Scale bar: about 110 canvas units on screen.
  const kmPerUnit = ((e - w) * 111.32 * Math.cos((((s + n) / 2) * Math.PI) / 180)) / W;
  const target = 110 * k * kmPerUnit;
  const nice = [1, 2, 5, 10, 20, 25, 50, 100, 200].reduce((best, v) => (Math.abs(v - target) < Math.abs(best - target) ? v : best), 1);

  const fmtClock = map.clock === "hour" ? fmtHour(clock) : fmtDay(clock);

  return (
    <figure
      ref={root}
      className={full ? "fixed inset-0 z-[100] flex flex-col overflow-hidden bg-night pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)]" : "glass overflow-hidden rounded-sm"}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 px-4 py-2.5">
        <p className="eyebrow">{map.scope === "naval" ? "Naval map" : map.scope === "operational" ? "Campaign map" : "Battle map"} · real terrain, to scale</p>
        <div className="flex flex-wrap items-center gap-4 text-[0.75rem] text-parchment/85">
          <Key side="a" label={sides.a} />
          <Key side="b" label={sides.b} />
        </div>
      </div>

      <div
        ref={box}
        className={`relative select-none bg-[#050b17] ${full ? "min-h-0 flex-1 touch-none" : "touch-pan-y"} ${zoom > 1.001 ? "cursor-grab active:cursor-grabbing" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={(ev) => {
          onPointerUp();
          if (ev.pointerType === "mouse") setHover(null);
        }}
        onClick={() => setHover(null)}
        onWheel={onWheel}
      >
        <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vbH}`} className={full ? "absolute inset-0 block h-full w-full" : "block h-auto w-full"} role="img" aria-label={`Map at ${fmtClock}: ${ev.title}`}>
          <Defs />
          <image href={asset(`/maps/${map.id}/relief.webp`)} x={0} y={0} width={W} height={H} preserveAspectRatio="none" />
          {base && <Water base={base} k={k} />}
          {map.labels?.map((l, i) => {
            const [x, y] = proj(l.at);
            return (
              <text
                key={i}
                x={x}
                y={y}
                transform={l.rotate ? `rotate(${l.rotate} ${x} ${y})` : undefined}
                textAnchor="middle"
                style={{ font: `italic ${(l.kind === "sea" ? 20 : l.kind === "region" ? 15 : 12.5) * k}px var(--font-display)`, letterSpacing: l.kind === "region" ? 2 * k : 0 }}
                className={l.kind === "river" || l.kind === "sea" ? "fill-[#6b8bb8]" : "fill-parchment/45"}
              >
                {l.text}
              </text>
            );
          })}

          {/* Areas */}
          {areas.map((sh) => {
            const st = sh.at(ep);
            if (!st) return null;
            const meta = st.meta as { side: "a" | "b"; label?: string };
            const c = SIDE[meta.side];
            const d = "M" + st.pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L") + "Z";
            const [cx, cy] = centroid(st.pts);
            return (
              <g key={sh.key} opacity={st.opacity}>
                <path d={d} fill={c.area} stroke={c.stroke} strokeWidth={1.4 * k} strokeDasharray={`${6 * k} ${4 * k}`} />
                {meta.label && (
                  <text x={cx} y={cy} textAnchor="middle" style={{ font: `italic 600 ${13 * k}px var(--font-display)`, fill: c.text, paintOrder: "stroke", stroke: "#050b17", strokeWidth: 3 * k }}>
                    {meta.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Fronts */}
          {fronts.map((sh) => {
            const st = sh.at(ep);
            if (!st) return null;
            const d = "M" + st.pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L");
            return (
              <g key={sh.key} opacity={st.opacity}>
                <path d={d} fill="none" stroke="#050b17" strokeOpacity={0.7} strokeWidth={6 * k} strokeLinejoin="round" strokeLinecap="round" />
                <path d={d} fill="none" stroke="#f1e4c6" strokeWidth={2.2 * k} strokeLinejoin="round" strokeLinecap="round" />
                <path d={d} fill="none" stroke="#e05a4a" strokeWidth={0.9 * k} strokeDasharray={`${1 * k} ${5 * k}`} strokeLinecap="round" />
              </g>
            );
          })}

          <Places places={map.places} proj={proj} k={k} />

          {/* Arrows of the current event */}
          <Arrows ev={ev} grow={evIdx === 0 ? 1 : clamp((p - (evIdx - 1)) / 0.55, 0, 1)} proj={proj} k={k} />

          {/* Trails and units */}
          {map.units.map((u) => {
            const st = unitAt(tracks[u.id], ep);
            if (!st) return null;
            const [x, y] = proj(st.at);
            return (
              <g key={u.id}>
                {u.trail && <path d={trailPath(tracks[u.id], ep, proj)} fill="none" stroke={SIDE[u.side].stroke} strokeOpacity={0.45} strokeWidth={1.4 * k} strokeDasharray={`${3 * k} ${3 * k}`} />}
                <g
                  transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k})`}
                  opacity={st.opacity}
                  className="cursor-pointer"
                  onPointerEnter={(ev) => showHover(u, ev)}
                  onPointerMove={(ev) => hover?.id === u.id && showHover(u, ev)}
                  onPointerLeave={(ev) => ev.pointerType === "mouse" && setHover(null)}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    showHover(u, ev);
                  }}
                >
                  <UnitSymbol u={u} status={st.s} />
                </g>
              </g>
            );
          })}
        </svg>

        {/* Clock */}
        <div className="pointer-events-none absolute left-3 top-3 rounded-sm border border-gold/25 bg-night/80 px-2.5 py-1.5 backdrop-blur-sm">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-mist">{phase ? `Phase ${ev.phase! + 1}` : "Opening"}</p>
          <p className="font-mono text-sm tabular-nums text-gold sm:text-base">{fmtClock}</p>
        </div>

        {/* Scale bar */}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-sm bg-night/70 px-2 py-1">
          <div className="h-[5px] border-x border-b border-parchment/70" style={{ width: (nice / kmPerUnit) * px }} />
          <p className="mt-0.5 font-mono text-[0.6rem] text-parchment/80">{nice} km</p>
        </div>

        {/* Zoom */}
        <div className="absolute right-3 top-3 flex flex-col gap-1">
          <ZoomBtn label="Zoom in" onClick={() => zoomBy(1.6)}>
            +
          </ZoomBtn>
          <ZoomBtn label="Zoom out" onClick={() => zoomBy(1 / 1.6)} disabled={zoom <= 1.001}>
            −
          </ZoomBtn>
          {userVb && (
            <ZoomBtn label={camOn ? "Back to the auto-zoom camera" : "Show the whole map"} onClick={() => setUserVb(null)}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                <rect x="1.5" y="1.5" width="9" height="9" rx="1" />
              </svg>
            </ZoomBtn>
          )}
        </div>

        {/* View options */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
          <button
            onClick={() => {
              setCamOn((v) => !v);
              setUserVb(null);
            }}
            aria-pressed={camOn}
            title={camOn ? "The map zooms in on key moments. Click to keep the whole battlefield in view." : "Keep the whole battlefield in view. Click to let the map zoom in on key moments."}
            className={`h-8 rounded-sm border px-2.5 font-mono text-[0.66rem] uppercase tracking-[0.12em] backdrop-blur-sm transition ${camOn ? "border-gold/70 bg-gold/15 text-gold" : "border-gold/30 bg-night/85 text-parchment hover:border-gold hover:text-gold"}`}
          >
            Auto-zoom: {camOn ? "on" : "off"}
          </button>
          <ZoomBtn label={full ? "Exit full screen" : "Full screen"} onClick={toggleFull}>
            <svg width="13" height="13" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
              {full ? <path d="M4 1v3H1M8 1v3h3M11 8H8v3M1 8h3v3" /> : <path d="M1 4V1h3M8 1h3v3M11 8v3H8M4 11H1V8" />}
            </svg>
          </ZoomBtn>
        </div>

        {/* Unit card */}
        {hovered && hover && (
          <div
            className="pointer-events-none absolute z-10 w-60 rounded-sm border border-gold/30 bg-night/95 p-3 text-left shadow-xl backdrop-blur"
            style={{ left: clamp(hover.x + 14, 4, (cw || 400) - 248), top: clamp(hover.y + 14, 4, (ch || 300) - 150) }}
          >
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em]" style={{ color: SIDE[hovered.side].stroke }}>
              {sides[hovered.side]} · {[hovered.echelon && ECHELON[hovered.echelon][1], KIND[hovered.kind]].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-1 font-display text-lg leading-tight text-ivory">{hovered.name}</p>
            {hovered.commander && <p className="mt-1 text-[0.78rem] text-parchment/85">Commander: {hovered.commander}</p>}
            {hovered.info && <p className="mt-1.5 text-[0.78rem] leading-snug text-parchment/75">{hovered.info}</p>}
          </div>
        )}
      </div>

      {/* Caption */}
      <div className="grid gap-4 border-t border-gold/15 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-start sm:px-5">
        <div aria-live="polite" className={full ? "min-h-[4.5rem]" : "min-h-[6.5rem]"}>
          <p className="eyebrow !text-mist">
            {phase ? `Phase ${ev.phase! + 1} · ${phase.title}` : "Opening positions"} · {map.clock === "hour" ? fmtHour(new Date(ts(ev.t))) : fmtDay(new Date(ts(ev.t)))}
          </p>
          <p className="mt-1 font-display text-2xl text-ivory">{ev.title}</p>
          <p className={`mt-1 text-[0.92rem] leading-relaxed text-parchment/85 ${full ? "max-w-4xl line-clamp-3" : "max-w-2xl"}`}>{ev.caption}</p>
        </div>
        <div className="flex items-center gap-2">
          <CtlButton label="Previous event" onClick={() => go(Math.ceil(p - 1e-6) - 1)} disabled={p <= 0}>
            <path d="M9 2 4 7l5 5" />
          </CtlButton>
          <button
            onClick={() => {
              if (playing) return setPlaying(false);
              if (p >= last) setP(0);
              setPlaying(true);
            }}
            aria-label={playing ? "Pause" : "Play"}
            className="grid size-10 place-items-center rounded-full border border-gold/50 text-gold transition hover:border-gold hover:bg-gold/10"
          >
            {playing ? (
              <svg width="11" height="13" viewBox="0 0 12 14" fill="currentColor" aria-hidden>
                <rect x="1" width="3.5" height="14" rx="1" />
                <rect x="7.5" width="3.5" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="11" height="13" viewBox="0 0 12 14" fill="currentColor" aria-hidden>
                <path d="M1.5 1.2v11.6a.8.8 0 0 0 1.2.7l9-5.8a.8.8 0 0 0 0-1.4l-9-5.8a.8.8 0 0 0-1.2.7Z" />
              </svg>
            )}
          </button>
          <CtlButton label="Next event" onClick={() => go(Math.floor(p + 1e-6) + 1)} disabled={p >= last}>
            <path d="m5 2 5 5-5 5" />
          </CtlButton>
          <button
            onClick={() => setSpeed((v) => (v === 1 ? 2 : v === 2 ? 0.5 : 1))}
            aria-label="Playback speed"
            className="ml-1 h-9 min-w-11 rounded-full border border-slate px-2 font-mono text-xs text-parchment transition hover:border-gold/60 hover:text-gold"
          >
            {speed === 0.5 ? "½×" : `${speed}×`}
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="px-4 pb-4 sm:px-5">
        <div className="relative h-6">
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-slate" />
          <div className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-gold shadow-[0_0_8px_rgba(227,180,92,.7)]" style={{ width: `${last ? (p / last) * 100 : 100}%` }} />
          {map.events.map((evt, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Event ${i + 1}: ${evt.title}`}
              aria-current={i === evIdx}
              title={evt.title}
              className="absolute top-1/2 z-[1] grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center"
              style={{ left: `${last ? (i / last) * 100 : 0}%` }}
            >
              <span className={`block size-2.5 rounded-full border transition ${i <= p + 1e-6 ? "border-gold bg-gold" : "border-mist/60 bg-night"} ${i === evIdx ? "scale-125 shadow-[0_0_8px_rgba(227,180,92,.9)]" : ""}`} />
            </button>
          ))}
          <input
            type="range"
            min={0}
            max={last * 1000}
            value={Math.round(p * 1000)}
            onChange={(ev) => {
              setPlaying(false);
              setP(+ev.target.value / 1000);
            }}
            aria-label="Timeline"
            className="absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 cursor-pointer opacity-0"
          />
        </div>
        <div className="mt-1 flex justify-between font-mono text-[0.62rem] text-mist">
          <span>{fmtDay(new Date(ts(map.events[0].t)))}</span>
          <span className="hidden sm:inline">Drag the timeline · hover or tap a unit · zoom with + / − or Ctrl + scroll · full screen ⤢ bottom right</span>
          <span>{fmtDay(new Date(ts(map.events[last].t)))}</span>
        </div>
      </div>

      <figcaption className={`${full ? "hidden" : ""} border-t border-gold/10 px-4 py-2.5 text-[0.72rem] leading-relaxed text-mist sm:px-5`}>
        {map.note} Terrain from SRTM and GMTED elevation data (Mapzen Terrarium tiles); {base?.riverSource === "ne" ? "rivers, coastline and lakes from Natural Earth." : "rivers © OpenStreetMap contributors (ODbL); coastline and lakes from Natural Earth."} Modern river courses and place locations are used.
      </figcaption>
    </figure>
  );
}

/* ---------- full screen (standard API, with the webkit prefix for older Safari and iPad) ---------- */

type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };
function fsElement(): Element | null {
  const d = document as FsDoc;
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null;
}
function enterFs(el: HTMLElement) {
  const e = el as FsEl;
  if (e.requestFullscreen) e.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  else e.webkitRequestFullscreen?.();
}
function exitFs() {
  const d = document as FsDoc;
  if (d.exitFullscreen) d.exitFullscreen().catch(() => {});
  else d.webkitExitFullscreen?.();
}

/* ---------- tracks and shapes ---------- */

type Key = { i: number; st: DetailedUnitState };

function buildTracks(map: DetailedMapData) {
  const out: Record<string, Key[]> = {};
  for (const u of map.units) out[u.id] = [];
  map.events.forEach((ev, i) => {
    for (const [id, st] of Object.entries(ev.units ?? {})) out[id]?.push({ i, st });
  });
  return out;
}

function unitAt(track: Key[] | undefined, ep: number): { at: LatLng; s: DetailedUnitState["s"]; opacity: number } | null {
  if (!track?.length) return null;
  const first = track[0];
  if (ep < first.i - 1) return null;
  if (ep < first.i) return { at: first.st.at, s: first.st.s, opacity: ep - (first.i - 1) };
  let a = first;
  let b: Key | undefined;
  for (const kf of track) {
    if (kf.i <= ep) a = kf;
    else {
      b = kf;
      break;
    }
  }
  if (a.st.s === "gone") return null;
  if (!b) return { at: a.st.at, s: a.st.s, opacity: 1 };
  // Hold until the segment just before the next keyframe, then move: units act when the story says so.
  const f = clamp(ep - (b.i - 1), 0, 1);
  const at: LatLng = [lerp(a.st.at[0], b.st.at[0], f), lerp(a.st.at[1], b.st.at[1], f)];
  const s = f >= 0.5 ? b.st.s : a.st.s;
  const opacity = b.st.s === "gone" ? 1 - f : 1;
  return { at, s: s === "gone" ? a.st.s : s, opacity };
}

function trailPath(track: Key[], ep: number, proj: (p: LatLng) => XY) {
  const pts: XY[] = [];
  for (const kf of track) {
    if (kf.i > ep) break;
    pts.push(proj(kf.st.at));
  }
  const cur = unitAt(track, ep);
  if (cur) pts.push(proj(cur.at));
  return pts.length > 1 ? "M" + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L") : "";
}

interface ShapeTrack {
  key: string;
  at: (ep: number) => { pts: XY[]; opacity: number; meta: unknown } | null;
}

function buildShapes(events: DetailedEvent[], field: "fronts" | "areas", proj: (p: LatLng) => XY): ShapeTrack[] {
  const closed = field === "areas";
  const N = closed ? 96 : 72;
  const keys = new Map<string, { i: number; pts: XY[] | null; meta: unknown }[]>();
  events.forEach((ev, i) => {
    for (const [key, v] of Object.entries(ev[field] ?? {})) {
      if (!keys.has(key)) keys.set(key, []);
      if (v == null) keys.get(key)!.push({ i, pts: null, meta: null });
      else {
        const raw = (Array.isArray(v) ? v : v.poly) as LatLng[];
        keys.get(key)!.push({ i, pts: resample(raw.map(proj), N, closed), meta: Array.isArray(v) ? null : v });
      }
    }
  });
  const out: ShapeTrack[] = [];
  for (const [key, list] of keys) {
    // Align consecutive rings so they morph without twisting.
    if (closed)
      for (let j = 1; j < list.length; j++) {
        const prev = [...list.slice(0, j)].reverse().find((x) => x.pts)?.pts;
        if (prev && list[j].pts) list[j].pts = alignRing(prev, list[j].pts!);
      }
    out.push({
      key,
      at: (ep) => {
        let a: (typeof list)[number] | undefined;
        let b: (typeof list)[number] | undefined;
        for (const kf of list) {
          if (kf.i <= ep) a = kf;
          else {
            b = kf;
            break;
          }
        }
        if (!a) {
          if (b && b.pts && ep > b.i - 1) return { pts: b.pts, opacity: ep - (b.i - 1), meta: b.meta };
          return null;
        }
        if (!a.pts) {
          if (b && b.pts && ep > b.i - 1) return { pts: b.pts, opacity: ep - (b.i - 1), meta: b.meta };
          return null;
        }
        if (!b) return { pts: a.pts, opacity: 1, meta: a.meta };
        const f = clamp(ep - (b.i - 1), 0, 1);
        if (!b.pts) return { pts: a.pts, opacity: 1 - f, meta: a.meta };
        return { pts: a.pts.map((q, idx) => [lerp(q[0], b!.pts![idx][0], f), lerp(q[1], b!.pts![idx][1], f)] as XY), opacity: 1, meta: f < 0.5 ? a.meta : b.meta };
      },
    });
  }
  return out;
}

function resample(pts: XY[], N: number, closed: boolean): XY[] {
  const src = closed ? [...pts, pts[0]] : pts;
  const seg: number[] = [0];
  for (let i = 1; i < src.length; i++) seg.push(seg[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const total = seg[seg.length - 1] || 1;
  const out: XY[] = [];
  const count = closed ? N : N - 1;
  for (let k = 0; k <= count; k++) {
    if (closed && k === N) break;
    const d = (k / count) * total;
    let j = 1;
    while (j < seg.length - 1 && seg[j] < d) j++;
    const f = (d - seg[j - 1]) / (seg[j] - seg[j - 1] || 1);
    out.push([lerp(src[j - 1][0], src[j][0], f), lerp(src[j - 1][1], src[j][1], f)]);
  }
  return out;
}

function signedArea(p: XY[]) {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i];
    const [x2, y2] = p[(i + 1) % p.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

function alignRing(ref: XY[], ring: XY[]): XY[] {
  let r = ring;
  if (Math.sign(signedArea(ref)) !== Math.sign(signedArea(r))) r = [...r].reverse();
  let best = 0;
  let bestD = Infinity;
  for (let off = 0; off < r.length; off++) {
    let d = 0;
    for (let i = 0; i < r.length; i += 4) {
      const q = r[(i + off) % r.length];
      d += (q[0] - ref[i][0]) ** 2 + (q[1] - ref[i][1]) ** 2;
    }
    if (d < bestD) {
      bestD = d;
      best = off;
    }
  }
  return r.map((_, i) => r[(i + best) % r.length]);
}

function centroid(p: XY[]): XY {
  const x = p.reduce((s, q) => s + q[0], 0) / p.length;
  const y = p.reduce((s, q) => s + q[1], 0) / p.length;
  return [x, y];
}

/** Smooth curve through points (Catmull-Rom as cubic Béziers). */
function curve(pts: XY[]) {
  if (pts.length === 2) return `M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]}`;
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: XY = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: XY = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/* ---------- drawing ---------- */

const Water = memo(function Water({ base, k }: { base: Base; k: number }) {
  return (
    <g>
      {base.lakes && <path d={base.lakes} fill="#06101f" stroke="#2a4a78" strokeWidth={0.7 * k} />}
      {base.coast && <path d={base.coast} fill="none" stroke="#35598c" strokeWidth={0.9 * k} strokeOpacity={0.9} />}
      <path d={base.rivers} fill="none" stroke="#2f5788" strokeWidth={1.1 * k} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.85} />
      <path d={base.majorRivers} fill="none" stroke="#3b69a3" strokeWidth={2.3 * k} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
});

const Places = memo(function Places({ places, proj, k }: { places: DetailedPlace[]; proj: (p: LatLng) => XY; k: number }) {
  return (
    <g>
      {places.map((pl) => {
        const [x, y] = proj([pl.lat, pl.lng]);
        const r = (pl.kind === "capital" ? 4.2 : pl.kind === "city" ? 3.4 : pl.kind === "town" ? 2.6 : pl.kind === "village" ? 2 : 1.6) * k;
        const size = (pl.kind === "capital" ? 13 : pl.kind === "city" ? 12 : pl.kind === "town" ? 10.5 : 9.5) * k;
        const pos = pl.pos ?? "right";
        const off = r + 3 * k;
        const tx = pos === "left" ? x - off : pos === "right" ? x + off : x;
        const ty = pos === "above" ? y - off - 1 * k : pos === "below" ? y + off + size * 0.8 : y + size * 0.35;
        return (
          <g key={pl.label}>
            {pl.kind === "point" ? (
              <path d={`M${x} ${y - r * 1.6} L${x + r * 1.3} ${y + r} L${x - r * 1.3} ${y + r} Z`} fill="#e9dfc8" fillOpacity={0.75} />
            ) : (
              <circle cx={x} cy={y} r={r} fill={pl.kind === "capital" ? "#f3d491" : "#e9dfc8"} fillOpacity={0.85} stroke="#050b17" strokeWidth={0.8 * k} />
            )}
            <text
              x={tx}
              y={ty}
              textAnchor={pos === "left" ? "end" : pos === "right" ? "start" : "middle"}
              style={{ font: `${pl.kind === "capital" || pl.kind === "city" ? 600 : 400} ${size}px var(--font-sans)`, fill: "#e9dfc8", fillOpacity: pl.kind === "village" || pl.kind === "point" ? 0.7 : 0.88, paintOrder: "stroke", stroke: "#050b17", strokeWidth: 2.6 * k, strokeOpacity: 0.9 }}
            >
              {pl.label}
            </text>
          </g>
        );
      })}
    </g>
  );
});

function Arrows({ ev, grow, proj, k }: { ev: DetailedEvent; grow: number; proj: (p: LatLng) => XY; k: number }) {
  if (!ev.arrows?.length || grow <= 0) return null;
  return (
    <g>
      {ev.arrows.map((a, i) => {
        const d = curve(a.path.map(proj));
        const width = (a.kind === "attack" ? 3.4 : a.kind === "air" ? 1.4 : 2.2) * k;
        const dash = a.kind === "move" ? `${8 * k} ${5 * k}` : a.kind === "retreat" ? `${2.5 * k} ${4 * k}` : a.kind === "air" ? `${5 * k} ${4 * k}` : undefined;
        return (
          <g key={i} opacity={a.kind === "retreat" ? 0.75 : 0.95}>
            {!dash && <path d={d} pathLength={1} fill="none" stroke="#050b17" strokeOpacity={0.55} strokeWidth={width + 3 * k} strokeLinecap="round" strokeDasharray={`${grow} 1`} />}
            {dash ? (
              <path d={d} fill="none" stroke={SIDE[a.side].stroke} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={grow} markerEnd={`url(#dm-arrow-${a.side})`} />
            ) : (
              <path d={d} pathLength={1} fill="none" stroke={SIDE[a.side].stroke} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${grow} 1`} markerEnd={grow >= 0.98 ? `url(#dm-arrow-${a.side})` : undefined} />
            )}
          </g>
        );
      })}
    </g>
  );
}

function UnitSymbol({ u, status }: { u: DetailedUnit; status: DetailedUnitState["s"] }) {
  const c = SIDE[u.side];
  const faded = status === "routed" || status === "surrendered";
  const label = (u.short ?? u.name) + (status === "surrendered" ? " (surrendered)" : status === "routed" ? " (broken)" : "");
  const text = (
    <text y={u.kind === "ship" || u.kind === "fleet" ? 15 : 19} textAnchor="middle" style={{ font: "500 9.5px var(--font-sans)", fill: c.text, paintOrder: "stroke", stroke: "#050b17", strokeWidth: 2.8 }}>
      {label}
    </text>
  );
  const common = { stroke: c.stroke, strokeWidth: 1.4, strokeDasharray: faded ? "3 2" : undefined };
  if (u.kind === "ship" || u.kind === "fleet") {
    const hull = (cx: number, cy: number, l: number, b: number) => `M${cx - l / 2} ${cy - b / 2} L${cx + l / 3} ${cy - b / 2} L${cx + l / 2} ${cy} L${cx + l / 3} ${cy + b / 2} L${cx - l / 2} ${cy + b / 2} Z`;
    return (
      <g opacity={faded ? 0.6 : 1}>
        {u.kind === "ship" ? (
          <path d={hull(0, 0, 24, 8)} fill={c.fill} {...common} />
        ) : (
          [-1, 0, 1].map((j) => <path key={j} d={hull(j * 7, j * 3.2, 14, 5)} fill={c.fill} {...common} />)
        )}
        {text}
      </g>
    );
  }
  const w = u.echelon === "army" || u.echelon === "army-group" ? 30 : 26;
  const h = 17;
  const x = -w / 2;
  const y = -h / 2;
  const ech = u.echelon ? ECHELON[u.echelon][0] : "";
  return (
    <g opacity={faded ? 0.6 : 1}>
      <rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} rx={2} fill="#050b17" opacity={0.45} />
      <rect x={x} y={y} width={w} height={h} rx={1.2} fill={c.fill} {...common} />
      {(u.kind === "inf" || u.kind === "mech" || u.kind === "para" || u.kind === "mtn") && <path d={`M${x} ${y} L${-x} ${-y} M${x} ${-y} L${-x} ${y}`} stroke={c.stroke} strokeWidth={1} />}
      {(u.kind === "armor" || u.kind === "mech") && <rect x={x + 5} y={y + 4} width={w - 10} height={h - 8} rx={(h - 8) / 2} fill="none" stroke={c.stroke} strokeWidth={1.1} />}
      {u.kind === "cav" && <path d={`M${x} ${-y} L${-x} ${y}`} stroke={c.stroke} strokeWidth={1} />}
      {u.kind === "art" && <circle r={2.8} fill={c.stroke} />}
      {u.kind === "para" && <path d={`M-5 ${y + 4.5} Q0 ${y + 0.5} 5 ${y + 4.5}`} fill="none" stroke={c.stroke} strokeWidth={1.1} />}
      {u.kind === "mtn" && <path d={`M-3.5 ${-y} L0 ${-y - 4} L3.5 ${-y} Z`} fill={c.stroke} />}
      {u.kind === "air" && <path d={`M-7 -3 Q-3.5 -6 0 0 Q3.5 6 7 3 M-7 3 Q-3.5 6 0 0 Q3.5 -6 7 -3`} fill="none" stroke={c.stroke} strokeWidth={1} />}
      {u.kind === "hq" && <path d={`M${x} ${y} L${x} ${y + h + 7}`} stroke={c.stroke} strokeWidth={1.2} />}
      {ech && (
        <text y={y - 2.5} textAnchor="middle" style={{ font: "600 6.5px var(--font-mono)", fill: c.stroke, letterSpacing: 0.3, paintOrder: "stroke", stroke: "#050b17", strokeWidth: 2 }}>
          {ech}
        </text>
      )}
      {text}
    </g>
  );
}

function Defs() {
  return (
    <defs>
      {(["a", "b"] as const).map((sd) => (
        <marker key={sd} id={`dm-arrow-${sd}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={SIDE[sd].stroke} />
        </marker>
      ))}
    </defs>
  );
}

function ZoomBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      disabled={disabled}
      aria-label={label}
      className="grid size-8 place-items-center rounded-sm border border-gold/30 bg-night/85 font-mono text-base text-parchment backdrop-blur-sm transition hover:border-gold hover:text-gold disabled:opacity-35"
    >
      {children}
    </button>
  );
}

function Key({ side, label }: { side: "a" | "b"; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="block h-2.5 w-4 rounded-[1px] border" style={{ borderColor: SIDE[side].stroke, background: SIDE[side].fill }} />
      {label}
    </span>
  );
}

function CtlButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid size-9 place-items-center rounded-full border border-slate text-parchment transition hover:border-gold/60 hover:text-gold disabled:opacity-30 disabled:hover:border-slate disabled:hover:text-parchment"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Times are stored as local battle time written in UTC form; read them back in UTC. */
function fmtDay(d: Date) {
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
function fmtHour(d: Date) {
  return `${fmtDay(d)} · ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}
