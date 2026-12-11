"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BattlePoint } from "@/lib/types";
import { ERAS, YEAR_MAX, YEAR_MIN, formatYear, windowEnd } from "@/lib/eras";
import { borderYear } from "@/lib/borders";
import type { StarAnchor } from "./map/BattleMap";
import { activeFilterCount, applyFilters, DEFAULT_FILTERS, majorOnly, type Filters } from "@/lib/filters";
import FilterPanel from "./FilterPanel";
import MapTooltip from "./MapTooltip";
import SearchBox from "./SearchBox";
import Timeline from "./Timeline";
import { asset } from "@/lib/basePath";

const BattleMap = dynamic(() => import("./map/BattleMap"), { ssr: false });

type Tip = StarAnchor & { pinned: boolean };

export default function Atlas() {
  const router = useRouter();
  const [points, setPoints] = useState<BattlePoint[] | null>(null);
  const [ready, setReady] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const [focus, setFocus] = useState<{ id: string; nonce: number } | null>(null);
  const [viewport, setViewport] = useState({ w: 1200, h: 800 });
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [panel, setPanel] = useState(false);
  const [histBorders, setHistBorders] = useState(true);

  // Timeline
  const [from, setFrom] = useState(YEAR_MIN);
  const [to, setTo] = useState(YEAR_MAX);
  const [eraId, setEraId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fade, setFade] = useState(0);
  const play = useRef<{ start: number; end: number; pos: number } | null>(null);

  useEffect(() => {
    fetch(asset("/data/battles.json"))
      .then((r) => r.json() as Promise<BattlePoint[]>)
      .then((pts) => {
        setPoints(pts);
        // Arriving from a detail page: /?focus=waterloo-1815 → fly there and pin its card
        // (the card is positioned by onMove during the flight).
        const id = new URLSearchParams(window.location.search).get("focus");
        const p = id ? pts.find((q) => q.id === id) : undefined;
        if (p) {
          setFocus({ id: p.id, nonce: Date.now() });
          setTip({ point: p, x: -1, y: -1, pinned: true });
        }
      })
      .catch(() => setPoints([]));
    const size = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTip(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => {
    const c = { 1: 0, 2: 0, 3: 0 } as Record<1 | 2 | 3, number>;
    for (const p of points ?? []) c[p.t]++;
    return c;
  }, [points]);

  const filtered = useMemo(() => (points ? applyFilters(points, filters) : null), [points, filters]);
  const end = windowEnd(to);
  const visibleCount = useMemo(() => (filtered ?? []).filter((p) => p.y2 >= from && p.y <= end).length, [filtered, from, end]);

  // ── Playback: sweep the window end from `from` to the selected end year ──
  const setRange = useCallback((f: number, t: number, era: string | null) => {
    setPlaying(false);
    play.current = null;
    setFade(0);
    setFrom(f);
    setTo(t);
    setEraId(era);
  }, []);

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    // Resume a paused sweep, or start a new one over the selected window.
    if (!play.current || to >= play.current.end) {
      const eraEnd = eraId ? ERAS.find((e) => e.id === eraId)!.to : to;
      play.current = { start: from, end: eraEnd, pos: from };
      setTo(from);
    }
    const span = play.current.end - play.current.start;
    setFade(Math.max(0.6, span / 14));
    setTip((t) => (t?.pinned ? t : null));
    setPlaying(true);
  };

  useEffect(() => {
    if (!playing || !play.current) return;
    const { start, end: stop } = play.current;
    const span = stop - start;
    const duration = 8 + 22 * (span / (YEAR_MAX - YEAR_MIN)); // seconds: 8 s for a short war, 30 s for everything
    const rate = (span + 1) / duration; // years per second
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const sweep = play.current;
      if (!sweep) return;
      sweep.pos += rate * dt;
      if (sweep.pos >= stop + 0.999) {
        setTo(stop); // integer → inclusive end year
        setPlaying(false);
        play.current = null;
        return;
      }
      setTo(sweep.pos);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // When a sweep finishes, let the "fresh" glow settle after a moment.
  useEffect(() => {
    if (playing || !fade || play.current) return;
    const t = setTimeout(() => setFade(0), 2500);
    return () => clearTimeout(t);
  }, [playing, fade]);

  // ── Map interaction ──
  const onHover = useCallback((a: StarAnchor | null) => {
    setTip((t) => (t?.pinned ? t : a ? { ...a, pinned: false } : null));
  }, []);

  const onSelect = useCallback(
    (a: StarAnchor, input: "mouse" | "touch") => {
      if (input === "mouse") return router.push(`/battle/${a.point.id}`);
      // Touch: first tap pins the card, second tap on the same star opens the page.
      setTip((t) => {
        if (t?.pinned && t.point.id === a.point.id) {
          router.push(`/battle/${a.point.id}`);
          return t;
        }
        return { ...a, pinned: true };
      });
    },
    [router],
  );

  const onMove = useCallback((a: StarAnchor | null) => {
    setTip((t) => (t?.pinned && a ? { ...a, pinned: true } : t?.pinned ? t : null));
  }, []);

  // Search result: fly there and pin its card, clearing filters that would hide it.
  const pick = (p: BattlePoint) => {
    const shown = filtered?.includes(p) && p.y2 >= from && p.y <= end;
    if (!shown) {
      setFilters(DEFAULT_FILTERS);
      setRange(YEAR_MIN, YEAR_MAX, null);
    }
    setFocus({ id: p.id, nonce: Date.now() });
    setTip({ point: p, x: -1, y: -1, pinned: true });
  };

  const showYear = playing || fade > 0;
  // Borders follow the selected battle, otherwise the end of the timeline window.
  const bordersFor = tip?.pinned ? tip.point.y : end;
  const bordersYear = histBorders ? borderYear(bordersFor) : null;
  const nFilters = activeFilterCount(filters);

  return (
    <main className="fixed inset-0 overflow-hidden bg-abyss">
      {filtered && (
        <BattleMap
          points={filtered}
          from={from}
          to={end}
          fade={fade}
          highlightId={tip?.point.id ?? null}
          focus={focus}
          onHover={onHover}
          onSelect={onSelect}
          onBackground={() => setTip(null)}
          onMove={onMove}
          onReady={() => setReady(true)}
          bordersYear={bordersYear}
        />
      )}
      <div className="map-vignette absolute inset-0" />
      <div className="map-grain absolute inset-0" />

      {/* Large year projected on the map during playback */}
      <AnimatePresence>
        {showYear && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none absolute bottom-36 right-6 font-display text-[5.5rem] font-light leading-none text-ivory/15 tabular-nums lining-nums sm:bottom-40 sm:right-10 sm:text-[9rem]"
            aria-hidden
          >
            {formatYear(to)}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Title placard */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute left-5 top-5 max-w-[22rem] sm:left-8 sm:top-7"
      >
        <p className="eyebrow">An atlas of war · AD 100 – 1945</p>
        <h1 className="mt-2 font-display text-[2.6rem] font-medium leading-[0.95] tracking-tight text-ivory sm:text-[3.3rem]">
          Battles <span className="italic text-gold">of</span> Europe
        </h1>
        <div className="gold-rule mt-4 w-48" />
        <p className="mt-3 hidden text-sm leading-relaxed text-mist sm:block">
          Europe, North Africa and the Middle East. Each star is a battle; the brightest changed borders, broke empires or cost the most lives.
        </p>
      </motion.header>

      {/* Search, filters and legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.4 }}
        className="absolute inset-x-3 top-[7.4rem] z-20 space-y-2 max-md:[&_.glass]:!bg-night/90 sm:inset-x-6 md:inset-x-auto md:right-6 md:top-6 md:w-[19rem]"
      >
        {points && <SearchBox points={points} onPick={pick} />}
        <div className="flex gap-2">
          <button
            onClick={() => setFilters((f) => ({ ...f, tiers: majorOnly(f) ? { 1: true, 2: true, 3: true } : { 1: true, 2: false, 3: false } }))}
            aria-pressed={majorOnly(filters)}
            className={`glass flex flex-1 items-center justify-center gap-2 rounded-sm px-3 py-1.5 text-[0.75rem] transition ${majorOnly(filters) ? "!border-gold text-ivory" : "text-parchment/80 hover:text-ivory"}`}
          >
            <span className={`relative h-3.5 w-6 rounded-full border transition ${majorOnly(filters) ? "border-gold bg-gold/30" : "border-slate"}`}>
              <span className={`absolute top-1/2 size-2 -translate-y-1/2 rounded-full transition-all ${majorOnly(filters) ? "left-3 bg-ivory shadow-[0_0_6px_rgba(245,158,11,.9)]" : "left-0.5 bg-mist"}`} />
            </span>
            Major battles only
          </button>
          <button
            onClick={() => setPanel((o) => !o)}
            aria-expanded={panel}
            className={`glass flex items-center gap-2 rounded-sm px-3 py-1.5 text-[0.75rem] transition ${panel ? "!border-gold text-ivory" : "text-parchment/80 hover:text-ivory"}`}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
              <path d="M1 2.5h10M3 6h6M5 9.5h2" strokeLinecap="round" />
            </svg>
            Filters
            {nFilters > 0 && <span className="grid size-4 place-items-center rounded-full bg-gold font-mono text-[0.6rem] text-night">{nFilters}</span>}
          </button>
        </div>

        <button
          onClick={() => setHistBorders((h) => !h)}
          aria-pressed={histBorders}
          title="Switch between the borders of the selected year and today's borders"
          className={`glass flex w-full items-center gap-2 rounded-sm px-3 py-1.5 text-left text-[0.75rem] transition ${histBorders ? "!border-gold/60 text-ivory" : "text-parchment/80 hover:text-ivory"}`}
        >
          <span className={`relative h-3.5 w-6 shrink-0 rounded-full border transition ${histBorders ? "border-gold bg-gold/30" : "border-slate"}`}>
            <span className={`absolute top-1/2 size-2 -translate-y-1/2 rounded-full transition-all ${histBorders ? "left-3 bg-ivory shadow-[0_0_6px_rgba(245,158,11,.9)]" : "left-0.5 bg-mist"}`} />
          </span>
          <span className="flex-1">
            {histBorders ? (
              <>
                Borders of <span className="font-mono text-gold">{bordersYear}</span>
                <span className="text-mist">{tip?.pinned ? " · selected battle" : " · end of timeline"}</span>
              </>
            ) : (
              "Historical borders (showing today's)"
            )}
          </span>
        </button>

        <AnimatePresence mode="wait">
          {panel && points ? (
            <motion.div key="panel" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }} transition={{ duration: 0.2 }}>
              <FilterPanel
                points={points}
                filters={filters}
                onChange={setFilters}
                from={from}
                to={to}
                onRange={(f, t) => setRange(f, t, null)}
                onClose={() => setPanel(false)}
              />
            </motion.div>
          ) : (
            <motion.aside key="legend" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass hidden rounded-sm px-4 py-3 md:block" aria-label="Legend">
              <p className="eyebrow mb-2">Legend</p>
              <ul className="space-y-1.5 text-[0.8rem] text-parchment">
                <LegendRow size={14} glow="rgba(245,158,11,.55)" core="#fffaf0" label="Major" count={counts[1]} />
                <LegendRow size={9} glow="rgba(217,164,65,.35)" core="#f8dfa6" label="Notable" count={counts[2]} />
                <LegendRow size={5} glow="transparent" core="#c9a86a" label="Minor" count={counts[3]} />
                <li className="flex items-center gap-3">
                  <span className="grid w-5 place-items-center">
                    <span className="grid size-4 place-items-center rounded-full border border-[#d9a441]/70 font-mono text-[0.45rem] text-[#f8dfa6]">12</span>
                  </span>
                  <span className="flex-1">Cluster of notable and minor battles; click to zoom in</span>
                </li>
              </ul>
              <p className="mt-2 max-w-[16rem] text-[0.68rem] leading-snug text-mist">
                Brightness within each tier follows casualties (log scale). {histBorders
                  ? "Borders are approximate snapshots from the historical-basemaps project, the latest one before the selected year."
                  : "Modern borders shown dashed for reference."}
              </p>
            </motion.aside>
          )}
        </AnimatePresence>
      </motion.div>

      {filtered && (
        <Timeline
          points={filtered}
          from={from}
          to={to}
          eraId={eraId}
          playing={playing}
          visibleCount={visibleCount}
          onRange={setRange}
          onTogglePlay={togglePlay}
        />
      )}

      <AnimatePresence>
        {tip && tip.x >= 0 && (
          <MapTooltip
            key={tip.point.id}
            point={tip.point}
            x={tip.x}
            y={tip.y}
            pinned={tip.pinned}
            viewport={viewport}
            onClose={() => setTip(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!ready && (
          <motion.div
            key="loading"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="pointer-events-none absolute inset-0 grid place-items-center"
          >
            <p className="eyebrow animate-pulse">Charting the field…</p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function LegendRow({ size, glow, core, label, count }: { size: number; glow: string; core: string; label: string; count: number }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid w-5 place-items-center">
        <span
          className="block rounded-full"
          style={{ width: size / 2.2, height: size / 2.2, background: core, boxShadow: `0 0 ${size}px ${size / 3}px ${glow}` }}
        />
      </span>
      <span className="flex-1">{label}</span>
      <span className="font-mono text-[0.7rem] text-mist">{count.toLocaleString("en-GB")}</span>
    </li>
  );
}
