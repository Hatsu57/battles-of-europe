"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";

/**
 * Fades a section in as it scrolls into view.
 *
 * Content is fully visible in the server-rendered HTML (no-JS visitors,
 * crawlers, print). Only after hydration are sections that are still below
 * the fold hidden and then animated in, so nothing ever flashes.
 */
export default function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"static" | "intro" | "scroll">("static");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current) return;
    const below = ref.current.getBoundingClientRect().top > window.innerHeight;
    // Subscribing to a one-off measurement; deferring the update keeps hydration stable.
    const id = requestAnimationFrame(() => setMode(below ? "scroll" : "intro"));
    return () => cancelAnimationFrame(id);
  }, []);

  const ease = [0.22, 1, 0.36, 1] as const;
  if (mode === "scroll") {
    return (
      <motion.div
        ref={ref}
        className={className}
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease }}
      >
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={mode === "intro" ? { opacity: [0.001, 1], y: [10, 0] } : undefined}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  );
}
