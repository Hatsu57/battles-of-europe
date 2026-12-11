/**
 * The site's public origin, used for canonical URLs, the sitemap and Open
 * Graph tags. Set NEXT_PUBLIC_SITE_URL for a custom domain. On Vercel the
 * production domain is filled in automatically.
 */
function origin(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const SITE_URL = origin();
export const SITE_NAME = "Battles of Europe";
export const SITE_TAGLINE = "An interactive atlas of battles in Europe, North Africa and the Middle East, AD 100–1945";
