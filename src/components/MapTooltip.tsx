"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { BattlePoint } from "@/lib/types";
import { TIER_LABEL } from "@/lib/labels";
import Laurel from "./Laurel";

const W = 320;

interface Props {
  point: BattlePoint;
  x: number;
  y: number;
  /** Pinned (tapped on touch, or focused from a detail page): shows an explicit open button. */
  pinned: boolean;
  viewport: { w: number; h: number };
  onClose: () => void;
}


export default function MapTooltip({ point: p, x, y, pinned, viewport, onClose }: Props) {
  // Place to the upper right of the star; flip when it would leave the screen.
  const margin = 12;
  const width = Math.min(W, viewport.w - 2 * margin);
  let left = x + 18;
  if (left + width > viewport.w - margin) left = x - 18 - width;
  left = Math.max(margin, Math.min(left, viewport.w - width - margin));
  const below = y < 260;
  // Phones: a bottom sheet just above the timeline, so the star stays visible.
  const sheet = viewport.w < 640;
  const style = sheet
    ? { left: margin, right: margin, bottom: 148 }
    : below
      ? { left, top: y + 18 }
      : { left, bottom: viewport.h - y + 18 };

  return (
    <motion.div
      key={p.id}
      initial={{ opacity: 0, y: below && !sheet ? -6 : 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`glass absolute z-20 rounded-sm shadow-2xl shadow-black/60 ${sheet ? "!bg-night/95" : ""} ${pinned ? "" : "pointer-events-none"}`}
      style={sheet ? style : { ...style, width }}
      role="tooltip"
    >
      <div className="px-4 pb-3 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <p className="eyebrow leading-relaxed">
            {p.d} <span className="text-mist">·</span> {TIER_LABEL[p.t]}
          </p>
          {pinned && (
            <button onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 px-1 text-lg leading-none text-mist hover:text-ivory">
              ×
            </button>
          )}
        </div>
        <h3 className="mt-1 font-display text-[1.6rem] font-medium leading-tight text-ivory">{p.n}</h3>
        {p.w && <p className="mt-0.5 text-[0.72rem] text-mist">{p.w}</p>}

        <div className="gold-rule my-3" />

        {p.a && p.b ? (
          <>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[0.82rem] leading-snug">
              <Side name={p.a} won={p.win === "a"} align="left" />
              <span className="font-display text-sm italic text-mist">vs</span>
              <Side name={p.b} won={p.win === "b"} align="right" />
            </div>
            {p.r && <p className="mt-2.5 text-center font-display text-[1.02rem] italic text-gold">{p.r}</p>}
          </>
        ) : (
          <>
            {p.pt && <p className="text-[0.8rem] leading-snug text-parchment/85">{p.pt}</p>}
            {p.r && <p className="mt-2 font-display text-[1rem] italic text-gold">{p.r}</p>}
          </>
        )}

        {p.c && (
          <p className="mt-3 text-[0.8rem] leading-relaxed text-parchment/85">
            {p.t === 1 && <span className="eyebrow mr-1.5 !text-[0.6rem] !tracking-[0.16em] text-mist">Why</span>}
            {p.c}
          </p>
        )}
      </div>
      {pinned ? (
        <Link
          href={`/battle/${p.id}`}
          className="flex items-center justify-between border-t border-gold/20 px-4 py-2.5 text-[0.8rem] text-gold transition-colors hover:bg-gold/10"
        >
          Read the full account <span aria-hidden>→</span>
        </Link>
      ) : (
        <p className="border-t border-gold/10 px-4 py-2 text-[0.7rem] text-mist">Click the star for the full account</p>
      )}
    </motion.div>
  );
}

function Side({ name, won, align }: { name: string; won: boolean; align: "left" | "right" }) {
  return (
    <div className={align === "right" ? "text-right" : ""}>
      <span className={won ? "font-medium text-ivory" : "text-parchment/70"}>{name}</span>
      {won && (
        <span className={`mt-0.5 flex items-center gap-1 text-[0.62rem] uppercase tracking-[0.18em] text-gold ${align === "right" ? "justify-end" : ""}`}>
          <Laurel /> Victor
        </span>
      )}
    </div>
  );
}
