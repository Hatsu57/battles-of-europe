"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BattlePoint } from "@/lib/types";

const BattleMap = dynamic(() => import("./map/BattleMap"), { ssr: false });

export default function Atlas() {
  const [points, setPoints] = useState<BattlePoint[] | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/data/battles.json")
      .then((r) => r.json())
      .then(setPoints)
      .catch(() => setPoints([]));
  }, []);

  const counts = useMemo(() => {
    const c = { 1: 0, 2: 0, 3: 0 } as Record<1 | 2 | 3, number>;
    for (const p of points ?? []) c[p.t]++;
    return c;
  }, [points]);

  return (
    <main className="fixed inset-0 overflow-hidden bg-abyss">
      {points && <BattleMap points={points} onReady={() => setReady(true)} />}
      <div className="map-vignette absolute inset-0" />
      <div className="map-grain absolute inset-0" />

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
          Each star is a battle. The brightest changed borders, broke empires or cost the most lives.
        </p>
      </motion.header>

      {/* Legend */}
      <motion.aside
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.4 }}
        className="glass absolute bottom-6 left-4 rounded-sm px-3 py-2.5 sm:left-8 sm:px-4 sm:py-3"
        aria-label="Legend"
      >
        <p className="eyebrow mb-2 hidden sm:block">Legend</p>
        <ul className="space-y-1.5 text-[0.8rem] text-parchment">
          <LegendRow size={14} glow="rgba(245,158,11,.55)" core="#fffaf0" label="Major" count={counts[1]} />
          <LegendRow size={9} glow="rgba(217,164,65,.35)" core="#f8dfa6" label="Notable" count={counts[2]} />
          <LegendRow size={5} glow="transparent" core="#c9a86a" label="Minor" count={counts[3]} />
        </ul>
        <p className="mt-2 hidden max-w-[13rem] text-[0.68rem] leading-snug text-mist sm:block">
          Brightness within each tier follows casualties (log scale). Modern borders shown dashed for reference.
        </p>
      </motion.aside>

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
