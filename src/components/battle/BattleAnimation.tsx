"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import type { BattleMapData, MapUnit, Phase, TerrainFeature, UnitState } from "@/lib/types";

const W = 1000;
const H = 620;
const STEP_MS = 6000;

const SIDE = {
  a: { stroke: "#e3b45c", fill: "rgba(227,180,92,0.22)", text: "#f3d491" },
  b: { stroke: "#8fb3d9", fill: "rgba(143,179,217,0.20)", text: "#b9d1ea" },
} as const;

const DEFAULT_SIZE: Record<MapUnit["kind"], [number, number]> = {
  inf: [54, 20],
  cav: [46, 18],
  art: [30, 16],
  mixed: [58, 22],
  ship: [30, 10],
  fleet: [70, 26],
  army: [86, 32],
};

interface Props {
  map: BattleMapData;
  sides: { a: string; b: string };
  phases: Phase[];
}

/** Animated schematic battle map, stepping through the battle's phases. */
export default function BattleAnimation({ map, sides, phases }: Props) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.5, once: true });
  const reduced = useReducedMotion();
  const started = useRef(false);

  // Unit states are cumulative: a step only lists the units that change.
  const states = useMemo(() => {
    const out: Record<string, UnitState>[] = [];
    let cur: Record<string, UnitState> = {};
    for (const s of map.steps) {
      cur = { ...cur, ...s.units };
      out.push(cur);
    }
    return out;
  }, [map]);

  // Start playing the first time the map scrolls into view (not with reduced motion).
  useEffect(() => {
    if (inView && !started.current && !reduced) {
      started.current = true;
      const t = setTimeout(() => setPlaying(true), 600);
      return () => clearTimeout(t);
    }
  }, [inView, reduced]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (step >= map.steps.length - 1) setPlaying(false);
      else setStep((s) => s + 1);
    }, step === 0 ? STEP_MS * 0.7 : STEP_MS);
    return () => clearTimeout(t);
  }, [playing, step, map.steps.length]);

  const go = (i: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(map.steps.length - 1, i)));
  };

  const cur = map.steps[step];
  const state = states[step];
  const phase = cur.phase != null ? phases[cur.phase] : undefined;
  const dur = reduced ? 0 : 1.4;

  return (
    <figure ref={root} className="glass overflow-hidden rounded-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 px-4 py-2.5">
        <p className="eyebrow">{map.scope === "operational" ? "Campaign map" : "Battle map"} · schematic</p>
        <div className="flex flex-wrap items-center gap-4 text-[0.75rem] text-parchment/85">
          <Key side="a" label={sides.a} />
          <Key side="b" label={sides.b} />
        </div>
      </div>

      <div className="relative bg-[#0a1322]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Schematic map: ${cur.title}`}>
          <Defs />
          <rect width={W} height={H} fill="url(#bm-land)" />
          {map.terrain.map((t, i) => (
            <Terrain key={i} t={t} />
          ))}
          <Compass />

          <AnimatePresence>
            {(cur.zones ?? []).map((z, i) => (
              <motion.g key={`${step}-z${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: dur }}>
                <path d={z.d} fill={SIDE[z.side].fill} stroke={SIDE[z.side].stroke} strokeWidth={1.5} strokeDasharray="6 5" opacity={0.75} />
                {z.label && (
                  <text x={z.lx} y={z.ly} textAnchor="middle" className="fill-ivory" style={{ font: "italic 600 15px var(--font-display)" }}>
                    {z.label}
                  </text>
                )}
              </motion.g>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {(cur.arrows ?? []).map((a, i) => (
              <motion.path
                key={`${step}-a${i}`}
                d={a.d}
                fill="none"
                stroke={SIDE[a.side].stroke}
                strokeWidth={a.kind === "attack" ? 3.2 : a.kind === "fire" ? 1.4 : 2.2}
                strokeDasharray={a.kind === "move" ? "9 6" : a.kind === "retreat" ? "3 5" : a.kind === "fire" ? "2 4" : undefined}
                strokeLinecap="round"
                markerEnd={a.kind === "fire" ? undefined : `url(#bm-arrow-${a.side})`}
                opacity={a.kind === "retreat" ? 0.7 : 0.95}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: a.kind === "retreat" ? 0.7 : 0.95 }}
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
                transition={{ pathLength: { duration: reduced ? 0 : 1.6, delay: reduced ? 0 : 0.5 + i * 0.15, ease: "easeInOut" }, opacity: { duration: 0.3, delay: reduced ? 0 : 0.5 + i * 0.15 } }}
              />
            ))}
          </AnimatePresence>

          {map.units.map((u) => (
            <Unit key={u.id} u={u} st={state[u.id]} dur={dur} />
          ))}
        </svg>
      </div>

      {/* Caption and controls */}
      <div className="grid gap-4 border-t border-gold/15 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-start sm:px-5">
        <div aria-live="polite" className="min-h-[5.5rem]">
          <p className="eyebrow !text-mist">
            {cur.phase != null ? `Phase ${cur.phase + 1}` : "Deployment"}
            {phase?.time && <> · {phase.time}</>}
          </p>
          <p className="mt-1 font-display text-2xl text-ivory">{cur.title}</p>
          <p className="mt-1 max-w-2xl text-[0.92rem] leading-relaxed text-parchment/85">{cur.caption}</p>
        </div>
        <div className="flex items-center gap-2">
          <CtlButton label="Previous step" onClick={() => go(step - 1)} disabled={step === 0}>
            <path d="M9 2 4 7l5 5" />
          </CtlButton>
          <button
            onClick={() => {
              if (playing) return setPlaying(false);
              if (step >= map.steps.length - 1) setStep(0);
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
          <CtlButton label="Next step" onClick={() => go(step + 1)} disabled={step === map.steps.length - 1}>
            <path d="m5 2 5 5-5 5" />
          </CtlButton>
        </div>
      </div>
      <div className="flex gap-1 px-4 pb-4 sm:px-5" role="group" aria-label="Steps">
        {map.steps.map((s, i) => (
          <button key={i} onClick={() => go(i)} aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === step} className="group flex-1 py-1.5">
            <span className={`block h-[3px] rounded-full transition-colors ${i === step ? "bg-gold shadow-[0_0_8px_rgba(227,180,92,.8)]" : i < step ? "bg-gold/45" : "bg-slate group-hover:bg-gold/30"}`} />
          </button>
        ))}
      </div>
      <figcaption className="border-t border-gold/10 px-4 py-2.5 text-[0.72rem] leading-relaxed text-mist sm:px-5">{map.note}</figcaption>
    </figure>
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

function Unit({ u, st, dur }: { u: MapUnit; st?: UnitState; dur: number }) {
  const [w, h] = [u.w ?? DEFAULT_SIZE[u.kind][0], u.h ?? DEFAULT_SIZE[u.kind][1]];
  const c = SIDE[u.side];
  const s = st?.s ?? "ok";
  const visible = st && s !== "gone" && s !== "hidden";
  const faded = s === "routed" || s === "surrendered";
  return (
    <motion.g
      initial={false}
      animate={{ x: st?.x ?? 0, y: st?.y ?? 0, opacity: visible ? (faded ? 0.5 : 1) : 0 }}
      transition={{ duration: dur, ease: [0.4, 0, 0.2, 1] }}
    >
      <motion.g initial={false} animate={{ rotate: st?.r ?? 0 }} transition={{ duration: dur }}>
        <Symbol kind={u.kind} w={w} h={h} stroke={c.stroke} fill={c.fill} dashed={faded} />
      </motion.g>
      <text y={h / 2 + 15} textAnchor="middle" style={{ font: "500 12.5px var(--font-sans)", fill: c.text, paintOrder: "stroke", stroke: "#0a1322", strokeWidth: 3 }}>
        {u.label}
        {s === "surrendered" ? " (surrendered)" : s === "routed" ? " (routed)" : ""}
      </text>
    </motion.g>
  );
}

function Symbol({ kind, w, h, stroke, fill, dashed }: { kind: MapUnit["kind"]; w: number; h: number; stroke: string; fill: string; dashed: boolean }) {
  const x = -w / 2;
  const y = -h / 2;
  const common = { stroke, strokeWidth: 1.6, strokeDasharray: dashed ? "4 3" : undefined };
  if (kind === "ship" || kind === "fleet") {
    const hull = (cx: number, cy: number, l: number, b: number) => `M${cx - l / 2} ${cy - b / 2} L${cx + l / 3} ${cy - b / 2} L${cx + l / 2} ${cy} L${cx + l / 3} ${cy + b / 2} L${cx - l / 2} ${cy + b / 2} Z`;
    if (kind === "ship") return <path d={hull(0, 0, w, h)} fill={fill} {...common} />;
    return (
      <g>
        {[-1, 0, 1].map((k) => (
          <path key={k} d={hull(k * (w / 3.2), k * (h / 3), w / 3, h / 3)} fill={fill} {...common} />
        ))}
      </g>
    );
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill={fill} {...common} />
      {kind === "army" && <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={1} fill="none" stroke={stroke} strokeWidth={0.8} opacity={0.7} />}
      {(kind === "inf" || kind === "mixed") && (
        <path d={`M${x} ${y} L${-x} ${-y} M${x} ${-y} L${-x} ${y}`} stroke={stroke} strokeWidth={1.1} opacity={0.85} />
      )}
      {(kind === "cav" || kind === "mixed") && <path d={`M${x} ${-y} L${-x} ${y}`} stroke={stroke} strokeWidth={1.1} opacity={0.85} />}
      {kind === "art" && <circle r={Math.min(w, h) / 5} fill={stroke} />}
    </g>
  );
}

function Terrain({ t }: { t: TerrainFeature }) {
  const label = (x: number, y: number, cls: string, size = 13, italic = true) =>
    t.label ? (
      <text x={x + (t.lx ?? 0)} y={y + (t.ly ?? 0)} textAnchor="middle" style={{ font: `${italic ? "italic " : ""}${size}px var(--font-display)` }} className={cls}>
        {t.label}
      </text>
    ) : null;
  switch (t.kind) {
    case "sea":
    case "lake":
      return (
        <g>
          <path d={t.d} fill="#050a15" stroke="#22395e" strokeWidth={1.2} />
          {t.x != null && label(t.x, t.y!, "fill-[#5d7aa3]", t.kind === "sea" ? 18 : 13)}
        </g>
      );
    case "river":
    case "stream":
      return (
        <g>
          <path d={t.d} fill="none" stroke="#244572" strokeWidth={t.kind === "river" ? 8 : 3.2} strokeLinecap="round" strokeLinejoin="round" />
          {t.x != null && label(t.x, t.y!, "fill-[#5d7aa3]", 13)}
        </g>
      );
    case "road":
      return (
        <g>
          <path d={t.d} fill="none" stroke="#8d97ab" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="7 5" />
          {t.x != null && label(t.x, t.y!, "fill-mist/70", 11.5)}
        </g>
      );
    case "ridge":
    case "hill":
      return (
        <g>
          <path d={t.d} fill="url(#bm-hill)" stroke="#e9dfc8" strokeOpacity={0.22} strokeWidth={1.2} strokeDasharray="2 4" />
          {t.x != null && label(t.x, t.y!, "fill-parchment/60", 13.5)}
        </g>
      );
    case "wood":
      return (
        <g>
          <path d={t.d} fill="url(#bm-wood)" stroke="#2f5a46" strokeOpacity={0.6} strokeWidth={1} />
          {t.x != null && label(t.x, t.y!, "fill-[#7fa58f]", 12.5)}
        </g>
      );
    case "marsh":
      return (
        <g>
          <path d={t.d} fill="url(#bm-marsh)" stroke="#2d4a66" strokeOpacity={0.5} strokeWidth={1} />
          {t.x != null && label(t.x, t.y!, "fill-[#6f8fb0]", 12)}
        </g>
      );
    case "wall":
      return <path d={t.d} fill="none" stroke="#e9dfc8" strokeOpacity={0.45} strokeWidth={2.2} />;
    case "town":
    case "village": {
      const s = t.kind === "town" ? 11 : 7;
      return (
        <g>
          <rect x={t.x! - s / 2} y={t.y! - s / 2} width={s} height={s} fill="#e9dfc8" fillOpacity={0.75} />
          {t.label && (
            <text x={t.x! + (t.lx ?? 0)} y={t.y! + (t.ly ?? -10)} textAnchor="middle" style={{ font: `${t.kind === "town" ? 600 : 400} 12.5px var(--font-sans)`, fill: "#e9dfc8", fillOpacity: 0.8, paintOrder: "stroke", stroke: "#0a1322", strokeWidth: 3 }}>
              {t.label}
            </text>
          )}
        </g>
      );
    }
    case "label":
      return label(t.x!, t.y!, "fill-parchment/45", 14);
  }
}

function Compass() {
  return (
    <g transform={`translate(${W - 34} 40)`} opacity={0.6}>
      <path d="M0 -16 L5 4 L0 0 L-5 4 Z" fill="#e3b45c" />
      <text y={18} textAnchor="middle" style={{ font: "600 11px var(--font-mono)" }} className="fill-gold">
        N
      </text>
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <radialGradient id="bm-land" cx="50%" cy="45%" r="75%">
        <stop offset="0%" stopColor="#111d33" />
        <stop offset="100%" stopColor="#0a1322" />
      </radialGradient>
      <radialGradient id="bm-hill" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#e9dfc8" stopOpacity={0.14} />
        <stop offset="100%" stopColor="#e9dfc8" stopOpacity={0.03} />
      </radialGradient>
      <pattern id="bm-wood" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#10241d" />
        <circle cx="4" cy="4" r="2.4" fill="#244a39" />
        <circle cx="11" cy="10" r="2.4" fill="#244a39" />
      </pattern>
      <pattern id="bm-marsh" width="18" height="10" patternUnits="userSpaceOnUse">
        <rect width="18" height="10" fill="#0c1a2b" />
        <path d="M2 6h6M11 3h5" stroke="#35587d" strokeWidth="1.2" />
      </pattern>
      {(["a", "b"] as const).map((s) => (
        <marker key={s} id={`bm-arrow-${s}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={SIDE[s].stroke} />
        </marker>
      ))}
    </defs>
  );
}
