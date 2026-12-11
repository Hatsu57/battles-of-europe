/**
 * Prefix for files in /public when the site is served from a sub-folder,
 * as on GitHub Pages (https://<user>.github.io/battles-of-europe/).
 * Empty on Vercel and in development. next/link and the router add the
 * prefix themselves; plain fetch(), <img> and MapLibre URLs need this.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export const asset = (path: string) => `${BASE_PATH}${path}`;
