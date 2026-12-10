import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-abyss px-6 text-center">
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-gold">Lost in the fog of war</p>
      <h1 className="mt-4 font-display text-5xl text-ivory">Page not found</h1>
      <p className="mt-4 max-w-md text-parchment/80">There is no battle at this address. It may have been renamed, or the link may be mistyped.</p>
      <Link href="/" className="mt-8 rounded-sm border border-gold/40 px-5 py-2 font-mono text-xs uppercase tracking-[0.2em] text-gold hover:bg-gold/10">
        Back to the map
      </Link>
    </main>
  );
}
