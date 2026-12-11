"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BattlePoint } from "@/lib/types";
import { fold } from "@/lib/filters";
import { TIER_LABEL } from "@/lib/labels";

interface Props {
  points: BattlePoint[];
  onPick: (p: BattlePoint) => void;
}

const MAX = 8;

/** Battle-name search with type-ahead. "/" focuses it from anywhere on the map. */
export default function SearchBox({ points, onPick }: Props) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const index = useMemo(() => points.map((p) => ({ p, n: fold(p.n), w: fold(p.w ?? "") })), [points]);

  const results = useMemo(() => {
    const words = fold(q).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const year = words.find((w) => /^\d{3,4}$/.test(w));
    const text = words.filter((w) => w !== year);
    const scored: { p: BattlePoint; s: number }[] = [];
    for (const { p, n, w } of index) {
      if (year && !String(Math.floor(p.y)).startsWith(year)) continue;
      if (!text.every((t) => n.includes(t) || w.includes(t))) continue;
      // Rank: name match over war match, word-start matches, then importance.
      let s = 0;
      for (const t of text) {
        const i = n.indexOf(t);
        if (i < 0) s += 30;
        else if (i === 0 || n[i - 1] === " ") s += i <= 10 ? 0 : 4;
        else s += 12;
      }
      s += (p.t - 1) * 6;
      scored.push({ p, s });
    }
    return scored.sort((a, b) => a.s - b.s || a.p.y - b.p.y).slice(0, MAX).map((x) => x.p);
  }, [q, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pick = (p: BattlePoint) => {
    onPick(p);
    setQ("");
    setOpen(false);
    input.current?.blur();
  };

  return (
    <div className="relative w-full">
      <div className="glass flex items-center gap-2 rounded-sm px-3">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="shrink-0 text-gold" aria-hidden>
          <circle cx="7" cy="7" r="5" />
          <path d="m11 11 3.5 3.5" strokeLinecap="round" />
        </svg>
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSel((s) => Math.min(s + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setSel((s) => Math.max(s - 1, 0));
            } else if (e.key === "Enter" && results[sel]) pick(results[sel]);
            else if (e.key === "Escape") {
              setQ("");
              input.current?.blur();
            }
          }}
          placeholder="Search battles…"
          aria-label="Search battles by name"
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls="search-results"
          aria-autocomplete="list"
          className="h-9 w-full min-w-0 bg-transparent text-base text-ivory sm:text-[0.85rem] placeholder:text-mist/80 focus:outline-none"
        />
        <kbd className="hidden rounded-[3px] border border-slate px-1.5 font-mono text-[0.6rem] text-mist lg:inline">/</kbd>
      </div>

      <AnimatePresence>
        {open && q.trim() && (
          <motion.ul
            id="search-results"
            role="listbox"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.16 }}
            className="glass absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-sm !bg-night/95 shadow-2xl shadow-black/60"
          >
            {results.length === 0 && <li className="px-3 py-3 text-[0.8rem] text-mist">No battle by that name.</li>}
            {results.map((p, i) => (
              <li key={p.id} role="option" aria-selected={i === sel}>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(p)}
                  onMouseEnter={() => setSel(i)}
                  className={`flex w-full items-baseline gap-3 px-3 py-2 text-left transition ${i === sel ? "bg-gold/10" : ""}`}
                >
                  <span className={`mt-1 size-1.5 shrink-0 self-start rounded-full ${p.t === 1 ? "bg-ivory shadow-[0_0_6px_2px_rgba(245,158,11,.6)]" : p.t === 2 ? "bg-[#f8dfa6]" : "bg-[#c9a86a]/70"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-[1.05rem] leading-tight text-ivory">{p.n}</span>
                    <span className="block truncate text-[0.68rem] text-mist">
                      {p.d}
                      {p.w ? ` · ${p.w}` : ""}
                    </span>
                  </span>
                  <span className="hidden shrink-0 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-mist sm:inline">{TIER_LABEL[p.t].split(" ")[0]}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
