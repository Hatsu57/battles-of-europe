import { getBattle, getImportedBattle } from "@/lib/battles";

/**
 * Paths of the share images. The static GitHub Pages copy stores them as
 * .png files and only has cards for Tier 1 and 2 battles (Tier 3 cards are
 * drawn on demand on Vercel), so Tier 3 pages there use the atlas card.
 */
const PAGES = process.env.GITHUB_PAGES === "1";

export const OG_HOME = PAGES ? "/og/home.png" : "/og/home";

export function ogBattle(id: string): string {
  if (!PAGES) return `/og/battle/${id}`;
  const prebuilt = getBattle(id) || getImportedBattle(id)?.tier === 2;
  return prebuilt ? `/og/battle/${id}.png` : OG_HOME;
}
