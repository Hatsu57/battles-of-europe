"use client";

import { useMemo, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "framer-motion";
import type { BattlePoint } from "@/lib/types";
import { ERAS, YEAR_MAX, YEAR_MIN, formatYear } from "@/lib/eras";

interface Props {
  points: BattlePoint[];
  from: number;
  to: number;
  eraId: string | null;
  playing: boolean;
  visibleCount: number;
  onRange: (from: number, to: number, eraId: string | null) => void;
  onTogglePlay: () => void;
}

const SPAN = YEAR_MAX - YEAR_MIN;
const pct = (y: number) => ((y - YEAR_MIN) / SPAN) * 100;
const BIN = 10; // years per histogram bar
const MIN_GAP = 1; // minimum window, years

export default function Timeline({ points, from, to, eraId, playing, visibleCount, onRange, onTogglePlay }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ mode: "from" | "to" | "range"; startYear: number; from0: number; to0: number } | null>(null);

  // Battle density per decade; tier 1 counts more so major periods read clearly.
  const bins = useMemo(() => {
    const n = Math.ceil(SPAN / BIN);
    const counts = new Array(n).fill(0);
    for (const p of points) {
      const i = Math.min(n - 1, Math.max(0, Math.floor((p.y - YEAR_MIN) / BIN)));
      counts[i] += p.t === 1 ? 3 : p.t === 2 ? 1.5 : 1;
    }
    const max = Math.max(1, ...counts);
    return counts.map((c) => (c ? 0.15 + 0.85 * Math.sqrt(c / max) : 0));
  }, [points]);

  const yearAt = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    return YEAR_MIN + Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * SPAN;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const y = yearAt(e.clientX);
    const r = track.current!.getBoundingClientRect();
    const px = (yr: number) => r.left + (pct(yr) / 100) * r.width;
    const dFrom = Math.abs(e.clientX - px(from));
    const dTo = Math.abs(e.clientX - px(to));
    let mode: "from" | "to" | "range";
    if (Math.min(dFrom, dTo) < 14) mode = dFrom < dTo ? "from" : "to";
    else if (y > from && y < to) mode = "range";
    else mode = y < from ? "from" : "to";
    drag.current = { mode, startYear: y, from0: from, to0: to };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (mode !== "range") move(e.clientX);
  };

  const move = (clientX: number) => {
    const d = drag.current;
    if (!d) return;
    const y = yearAt(clientX);
    if (d.mode === "from") onRange(Math.min(Math.round(y), to - MIN_GAP), to, null);
    else if (d.mode === "to") onRange(from, Math.max(roundTo(y), from + MIN_GAP), null);
    else {
      const w = d.to0 - d.from0;
      const f = Math.max(YEAR_MIN, Math.min(YEAR_MAX - w, Math.round(d.from0 + (y - d.startYear))));
      onRange(f, f + w, null);
    }
  };

  const key = (which: "from" | "to") => (e: KeyboardEvent) => {
    const step = e.shiftKey ? 25 : 1;
    const delta = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : 0;
    if (!delta) return;
    e.preventDefault();
    if (which === "from") onRange(clamp(Math.round(from + delta), YEAR_MIN, to - MIN_GAP), to, null);
    else onRange(from, clamp(roundTo(to + delta), from + MIN_GAP, YEAR_MAX), null);
  };

  const full = from <= YEAR_MIN && to >= YEAR_MAX;
  const ticks = [100, 300, 500, 700, 900, 1100, 1300, 1500, 1700, 1900];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="glass absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-10 mx-auto max-w-[66rem] rounded-sm px-3 pb-3 pt-2.5 sm:inset-x-6 sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-5"
    >
      {/* Era presets */}
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-2.5 [scrollbar-width:none]" role="group" aria-label="Era presets">
        <Chip active={full && !eraId} onClick={() => onRange(YEAR_MIN, YEAR_MAX, null)}>
          All eras
        </Chip>
        {ERAS.map((era) => (
          <Chip key={era.id} active={eraId === era.id} onClick={() => onRange(era.from, era.to, era.id)}>
            {era.label}
          </Chip>
        ))}
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onTogglePlay}
          aria-label={playing ? "Pause" : "Play through time"}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/50 text-gold transition hover:border-gold hover:bg-gold/10 hover:shadow-[0_0_18px_rgba(227,180,92,.35)]"
        >
          {playing ? (
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden>
              <rect x="1" width="3.5" height="14" rx="1" />
              <rect x="7.5" width="3.5" height="14" rx="1" />
            </svg>
          ) : (
            <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden>
              <path d="M1.5 1.2v11.6a.8.8 0 0 0 1.2.7l9-5.8a.8.8 0 0 0 0-1.4l-9-5.8a.8.8 0 0 0-1.2.7Z" />
            </svg>
          )}
        </button>

        <div className="min-w-0 flex-1">
          {/* Track */}
          <div
            ref={track}
            className="relative h-9 cursor-pointer touch-none select-none"
            onPointerDown={onPointerDown}
            onPointerMove={(e) => drag.current && move(e.clientX)}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            {/* Histogram */}
            <div className="absolute inset-x-0 bottom-2 top-0 flex items-end gap-px">
              {bins.map((h, i) => {
                const y0 = YEAR_MIN + i * BIN;
                const inside = y0 + BIN > from && y0 < to;
                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-t-[1px] transition-colors duration-300 ${inside ? "bg-gold/70" : "bg-slate"}`}
                    style={{ height: `${h * 100}%`, opacity: h ? 1 : 0 }}
                  />
                );
              })}
            </div>
            {/* Baseline + selection */}
            <div className="absolute inset-x-0 bottom-2 h-px bg-slate" />
            <div className="absolute bottom-2 h-px bg-gold shadow-[0_0_8px_rgba(227,180,92,.8)]" style={{ left: `${pct(from)}%`, width: `${pct(to) - pct(from)}%` }} />
            <Thumb at={pct(from)} label="Start year" value={from} min={YEAR_MIN} max={to} onKeyDown={key("from")} />
            <Thumb at={pct(to)} label="End year" value={to} min={from} max={YEAR_MAX} onKeyDown={key("to")} />
          </div>
          {/* Century ticks */}
          <div className="relative mt-0.5 h-3.5 font-mono text-[0.6rem] text-mist">
            {ticks.map((t, i) => (
              <span key={t} className={`absolute -translate-x-1/2 ${i % 2 ? "hidden sm:inline" : ""}`} style={{ left: `${pct(t)}%` }}>
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Readout */}
        <div className="hidden w-36 shrink-0 text-right sm:block" aria-live="polite">
          <p className="font-display text-xl leading-none text-ivory tabular-nums lining-nums">
            {formatYear(from)}–{formatYear(to)}
          </p>
          <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-mist">
            {visibleCount.toLocaleString("en-GB")} {visibleCount === 1 ? "battle" : "battles"}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function Thumb({ at, label, value, min, max, onKeyDown }: { at: number; label: string; value: number; min: number; max: number; onKeyDown: (e: KeyboardEvent) => void }) {
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={Math.floor(min)}
      aria-valuemax={Math.floor(max)}
      aria-valuenow={Math.floor(value)}
      aria-valuetext={`AD ${formatYear(value)}`}
      onKeyDown={onKeyDown}
      className="absolute bottom-2 z-10 h-5 w-3 -translate-x-1/2 translate-y-1/2 rounded-[2px] border border-gold bg-night shadow-[0_0_10px_rgba(227,180,92,.6)] outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
      style={{ left: `${at}%` }}
    />
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.72rem] transition ${
        active ? "border-gold bg-gold/15 text-ivory" : "border-slate text-mist hover:border-gold/50 hover:text-parchment"
      }`}
    >
      {children}
    </button>
  );
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const roundTo = Math.round;
