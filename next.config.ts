import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=1 builds a fully static copy into out/ for GitHub Pages,
 * served from a sub-folder (NEXT_PUBLIC_BASE_PATH, e.g. /battles-of-europe).
 * Without it the build is the normal server build used on Vercel.
 */
const pages = process.env.GITHUB_PAGES === "1";
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

const turbopack: NextConfig["turbopack"] = {
  rules: {
    "*.css": {
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    },
  },
};

const nextConfig: NextConfig = pages
  ? {
      output: "export",
      basePath: basePath || undefined,
      trailingSlash: true,
      images: { unoptimized: true },
      turbopack,
    }
  : {
      cacheComponents: true,
      // Files read at request time by the share-image routes (Tier 3 cards are drawn on demand).
      outputFileTracingIncludes: {
        "/og/**": ["./src/app/og/_fonts/*.woff", "./data/battles/*.json", "./data/imported/battles.json", "./public/geo/locator.svg"],
      },
      partialPrefetching: true,
      turbopack,
    };

export default nextConfig;
