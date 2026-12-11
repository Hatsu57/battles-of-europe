import type { MetadataRoute } from "next";
import { asset } from "@/lib/basePath";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Battles of Europe",
    short_name: "Battles",
    description: "An interactive atlas of battles in Europe, North Africa and the Middle East, AD 100–1945.",
    start_url: asset("/"),
    display: "standalone",
    background_color: "#03050a",
    theme_color: "#03050a",
    icons: [
      { src: asset("/icon.svg"), sizes: "any", type: "image/svg+xml" },
      { src: asset("/apple-icon.png"), sizes: "180x180", type: "image/png" },
    ],
  };
}
