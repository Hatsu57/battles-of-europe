import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Files read at request time by the share-image routes (Tier 3 cards are drawn on demand).
  outputFileTracingIncludes: {
    "/og/**": ["./src/app/og/_fonts/*.woff", "./data/battles/*.json", "./data/imported/battles.json", "./public/geo/locator.svg"],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
