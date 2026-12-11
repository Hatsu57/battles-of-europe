/**
 * Battle data model. The canonical machine-readable version is
 * data/battle.schema.json (validated by `npm run data`); keep both in sync.
 *
 * Conventions
 * - Side "a" is the winner when there is one (result.winner === "a").
 * - Dates are ISO strings (YYYY-MM-DD). Before 15 Oct 1582 they are Julian,
 *   as in the sources; after that Gregorian (Russian O.S. dates go in `note`).
 * - Numbers are never invented. Unknown → omit the field and explain in `note`.
 *   Disputed → give a low/high range and set confidence to "disputed".
 */

export type Confidence = "high" | "medium" | "low" | "disputed" | "unknown";

export type Tier = 1 | 2 | 3;

export type BattleType = "land" | "siege" | "naval" | "amphibious" | "air";

export type Outcome = "decisive" | "victory" | "pyrrhic" | "inconclusive";

export interface HistDate {
  start: string; // YYYY-MM-DD, YYYY-MM or YYYY (4-digit year, zero-padded)
  end?: string;
  precision: "day" | "month" | "year" | "approx";
  note?: string;
}

export interface Location {
  lat: number;
  lng: number;
  place: string; // historical / descriptive place name
  modernCountry: string;
  confidence: Confidence; // how certain the battlefield location is
  note?: string;
}

export interface Side {
  name: string; // short label used in tooltips, e.g. "Seventh Coalition"
  parties: string[]; // states / peoples fighting on this side
}

export interface Commander {
  name: string;
  fate?: "killed" | "mortally wounded" | "wounded" | "captured" | "executed" | "suicide";
}

/** A count that may be uncertain. Omit low/high when unknown. */
export interface Figure {
  low?: number;
  high?: number;
  /** What the count measures. Default for casualties: killed + wounded + captured/missing. */
  kind?: "total" | "killed" | "killed-wounded" | "troops" | "ships";
  note?: string;
  confidence: Confidence;
}

export interface Phase {
  title: string;
  time?: string;
  description: string;
}

export interface Source {
  title: string;
  author?: string;
  year?: number;
  url?: string;
  type: "primary" | "secondary" | "reference" | "database";
}

export interface Battle {
  id: string; // URL slug: "waterloo-1815"
  name: string;
  altNames?: string[];
  date: HistDate;
  location: Location;
  war: string;
  warId: string;
  type: BattleType;
  tier: Tier;
  /** One-line justification of the tier (required for tier 1). */
  tierReason?: string;
  belligerents: { a: Side; b: Side };
  commanders: { a: Commander[]; b: Commander[] };
  strength: { a?: Figure; b?: Figure };
  casualties: { a?: Figure; b?: Figure; total?: Figure };
  result: {
    winner: "a" | "b" | "none";
    outcome: Outcome;
    label: string; // e.g. "Decisive Coalition victory"
  };
  /** One line: why the battle happened (shown on hover). */
  cause: string;
  summary: string;
  backstory?: string;
  phases?: Phase[];
  territorialChanges?: string;
  significance?: string;
  related?: string[]; // ids of related battles
  sources: Source[]; // at least one
  /** Overall confidence flag for the figures on this page. */
  confidence: { figures: Confidence; note?: string };
  wikidata?: string; // Q-id
  wikipedia?: string; // English article title
}

/**
 * Compact record shipped to the map (public/data/battles.json). Fields that
 * imported battles (tiers 2–3) do not have are omitted rather than guessed.
 */
export interface BattlePoint {
  id: string;
  n: string; // name
  y: number; // start year (fractional)
  y2: number; // end year (fractional)
  d: string; // human-readable date
  lat: number;
  lng: number;
  x: number; // projected map units (see lib/projection.ts)
  py: number;
  t: Tier;
  w?: string; // war
  wi?: string; // war id
  a?: string; // side a
  b?: string; // side b
  win?: "a" | "b" | "none";
  o?: Outcome;
  r?: string; // result label
  c?: string; // cause (one line), or Wikidata's description for imported battles
  pt?: string; // imported battles: participants, as Wikidata lists them (not split into sides)
  k: BattleType;
  cas: number | null; // casualties, geometric mean of low/high total
}

/**
 * A battle imported from Wikidata / Wikipedia by scripts/import-wikidata.ts
 * (data/imported/battles.json). Only what those sources state is kept:
 * participants are not split into sides, and the winner is shown only when
 * Wikidata records one.
 */
export interface ImportedBattle {
  id: string;
  name: string;
  date: HistDate;
  location: Location;
  war?: string;
  warId?: string;
  type: BattleType;
  tier: 2 | 3;
  participants: string[];
  winners: string[];
  /** The "result" line of the Wikipedia infobox, as written there. */
  result?: string;
  /** Outcome category read from the words of `result` (absent when they do not say). */
  outcome?: Outcome;
  casualties?: Figure;
  /** Wikidata's one-line description. */
  description?: string;
  /** Opening of the English Wikipedia article (CC BY-SA 4.0). */
  summary?: string;
  wikidata: string;
  wikipedia?: string;
  /** Number of Wikimedia sitelinks: a rough measure of how widely the battle is written about. */
  sitelinks: number;
  origin: "wikidata" | "wikipedia-list";
  sources: Source[];
}

/* ── Animated battle maps (data/maps/<battle id>.json) ── */

/**
 * A schematic battle map: a fixed 1000 × 620 canvas, north up, not to scale.
 * Only movements described consistently in the battle's cited sources are
 * drawn; anything uncertain stays out.
 */
export interface BattleMapData {
  id: string; // battle id
  /** Shown under the map: what the drawing is based on and how far to trust it. */
  note: string;
  /** Optional level of the map, e.g. "Operational map" for campaigns. */
  scope?: "tactical" | "operational";
  terrain: TerrainFeature[];
  units: MapUnit[];
  steps: MapStep[];
}

export interface TerrainFeature {
  kind: "river" | "stream" | "road" | "ridge" | "hill" | "wood" | "marsh" | "sea" | "lake" | "town" | "village" | "label" | "wall";
  /** SVG path (rivers, roads, areas, walls). */
  d?: string;
  /** Point features and label anchors. */
  x?: number;
  y?: number;
  label?: string;
  /** Label offset from the anchor, in canvas units. */
  lx?: number;
  ly?: number;
}

export interface MapUnit {
  id: string;
  side: "a" | "b";
  label: string;
  kind: "inf" | "cav" | "art" | "mixed" | "ship" | "fleet" | "army";
  /** Size in canvas units (default depends on kind). */
  w?: number;
  h?: number;
}

export interface UnitState {
  x: number;
  y: number;
  /** Rotation in degrees (0 = long side horizontal). */
  r?: number;
  /** routed: faded and hatched; gone: removed; captured/surrendered: marked. */
  s?: "ok" | "routed" | "gone" | "surrendered" | "hidden";
}

export interface MapArrow {
  side: "a" | "b";
  d: string;
  kind?: "move" | "attack" | "retreat" | "fire";
}

export interface MapStep {
  /** Index into the battle's phases; omitted for the opening deployment. */
  phase?: number;
  title: string;
  caption: string;
  /** Unit positions; units not listed keep their previous state. */
  units: Record<string, UnitState>;
  arrows?: MapArrow[];
  /** Highlighted areas, e.g. an encirclement. */
  zones?: { d: string; side: "a" | "b"; label?: string; lx?: number; ly?: number }[];
}

/* ---------- Detailed maps (version 2) ----------
 * Drawn on real terrain at true scale: positions are [lat, lng]. Units move
 * smoothly between events; fronts and areas morph between the events that
 * define them. Canvas: 1000 units wide, height from the bounding box.
 */
export type LatLng = [number, number];

export interface DetailedMapData {
  id: string;
  version: 2;
  /** What the map is based on and how far to trust it. */
  note: string;
  scope: "tactical" | "operational" | "naval";
  /** [west, south, east, north] in degrees. */
  bbox: [number, number, number, number];
  /** Clock style in the caption: hours (a battle of a day or two) or days. */
  clock: "hour" | "day";
  places: DetailedPlace[];
  /** Free labels: rivers, seas, regions, ridges. */
  labels?: { text: string; at: LatLng; kind: "river" | "sea" | "region" | "ridge"; rotate?: number }[];
  units: DetailedUnit[];
  events: DetailedEvent[];
}

export interface DetailedPlace {
  label: string;
  lat: number;
  lng: number;
  kind: "capital" | "city" | "town" | "village" | "point";
  /** Label position relative to the dot (default right). */
  pos?: "left" | "right" | "above" | "below";
}

export interface DetailedUnit {
  id: string;
  side: "a" | "b";
  name: string;
  /** Short label on the map (defaults to name). */
  short?: string;
  kind: "inf" | "armor" | "mech" | "cav" | "art" | "para" | "mtn" | "ship" | "fleet" | "air" | "hq";
  echelon?: "army-group" | "army" | "corps" | "div" | "bde" | "regt" | "bn" | "squadron" | "fleet";
  commander?: string;
  /** One or two sentences for the hover card. Only facts the sources agree on. */
  info?: string;
  /** Draw the path it has travelled (used for fleets). */
  trail?: boolean;
}

export interface DetailedUnitState {
  at: LatLng;
  s?: "ok" | "routed" | "surrendered" | "gone";
}

export interface DetailedEvent {
  /** ISO date-time (local time of the battle). */
  t: string;
  phase?: number;
  title: string;
  caption: string;
  units?: Record<string, DetailedUnitState>;
  /** Front lines; null removes one. */
  fronts?: Record<string, LatLng[] | null>;
  /** Shaded areas (pockets, bridgeheads, salients); null removes one. */
  areas?: Record<string, { side: "a" | "b"; poly: LatLng[]; label?: string } | null>;
  arrows?: { side: "a" | "b"; kind: "attack" | "move" | "retreat" | "air"; path: LatLng[] }[];
  /** Camera for this event: centre and zoom (1 = whole map). Omitted = whole map. */
  view?: { center: LatLng; zoom: number };
}

export type AnyBattleMap = BattleMapData | DetailedMapData;
