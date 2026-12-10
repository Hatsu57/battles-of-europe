/**
 * Map projection: Lambert Azimuthal Equal-Area centred on 52°N 10°E — the
 * projection of the EU's ETRS89-LAEA grid (EPSG:3035), which shows all of
 * Europe from Iceland to the Urals with true relative areas.
 *
 * MapLibre renders Web Mercator by default; instead we pre-project every
 * geometry with `project()` and display it with MapLibre's planar
 * "identity" projection. Map units are degrees-like numbers in −90..90,
 * where UNIT metres = 1.
 */

const R = 6371008.8;
const D2R = Math.PI / 180;
const LAT0 = 52 * D2R;
const LON0 = 10 * D2R;
const SIN0 = Math.sin(LAT0);
const COS0 = Math.cos(LAT0);

/** Metres per map unit: 6,000 km ↦ 90 units. */
const UNIT = 6_000_000 / 90;

export function project(lng: number, lat: number): [number, number] {
  const l = lng * D2R - LON0;
  const p = lat * D2R;
  const sinP = Math.sin(p);
  const cosP = Math.cos(p);
  const cosL = Math.cos(l);
  const k = Math.sqrt(2 / (1 + SIN0 * sinP + COS0 * cosP * cosL));
  const x = R * k * cosP * Math.sin(l);
  const y = R * k * (COS0 * sinP - SIN0 * cosP * cosL);
  return [Math.round((x / UNIT) * 10000) / 10000, Math.round((y / UNIT) * 10000) / 10000];
}

export function unproject(x: number, y: number): [number, number] {
  const X = x * UNIT;
  const Y = y * UNIT;
  const rho = Math.hypot(X, Y);
  if (rho === 0) return [LON0 / D2R, LAT0 / D2R];
  const c = 2 * Math.asin(rho / (2 * R));
  const sinC = Math.sin(c);
  const cosC = Math.cos(c);
  const lat = Math.asin(cosC * SIN0 + (Y * sinC * COS0) / rho);
  const lng = LON0 + Math.atan2(X * sinC, rho * COS0 * cosC - Y * SIN0 * sinC);
  return [lng / D2R, lat / D2R];
}

/** Rectangle (map units) the basemap is clipped to: [minX, minY, maxX, maxY]. */
export const WORLD_RECT: [number, number, number, number] = [-70, -52, 82, 60];

/** Default view: Iceland → Urals, North Cape → Cyprus (map units). */
export const EUROPE_VIEW: [[number, number], [number, number]] = [
  [-27, -29],
  [52, 38],
];

/** Extent of the locator map on battle pages (map units): [minX, minY, maxX, maxY]. */
export const LOCATOR_RECT: [number, number, number, number] = [-30, -31, 56, 41];

/** Position of a lng/lat on the locator map, as percentages from the top-left. */
export function locatorPosition(lng: number, lat: number): { left: number; top: number } {
  const [x, y] = project(lng, lat);
  const [x0, y0, x1, y1] = LOCATOR_RECT;
  return { left: ((x - x0) / (x1 - x0)) * 100, top: ((y1 - y) / (y1 - y0)) * 100 };
}
