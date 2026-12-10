import type { MetadataRoute } from "next";
import { getAllBattles, getImportedBattles } from "@/lib/battles";
import { SITE_URL } from "@/lib/site";

/** One sitemap: 5,900 URLs is well under the 50,000-per-file limit. */
export default function sitemap(): MetadataRoute.Sitemap {
  const priority = { 1: 0.8, 2: 0.6, 3: 0.4 } as const;
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    ...[...getAllBattles(), ...getImportedBattles()].map((b) => ({
      url: `${SITE_URL}/battle/${b.id}`,
      changeFrequency: "yearly" as const,
      priority: priority[b.tier],
    })),
  ];
}
