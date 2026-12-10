"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/** Native share sheet where available (mobile), otherwise copy the link. */
export default function ShareButton({ title, text }: { title: string; text: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <button
      onClick={share}
      className="relative inline-flex items-center gap-2 rounded-full border border-gold/40 px-3.5 py-1.5 text-[0.78rem] text-gold transition hover:border-gold hover:bg-gold/10"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13" />
      </svg>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={copied ? "c" : "s"} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.15 }}>
          {copied ? "Link copied" : "Share"}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
