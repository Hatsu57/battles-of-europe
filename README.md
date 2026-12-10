# Battles of Europe

An interactive atlas of battles fought in Europe from AD 100 to 1945.
Each battle is a glowing star. Tier 1 (major) stars pulse; brightness within a tier
follows casualties on a log scale.

## Stack

- **Next.js 16 (App Router) + TypeScript + Tailwind v4**, statically generated
- **MapLibre GL 6** (WebGL) with **self-hosted Natural Earth** layers. No tile server and no API keys.
- **Projection:** Lambert Azimuthal Equal-Area centred on 52°N 10°E (as in EPSG:3035).
  Geometry is pre-projected (`src/lib/projection.ts`) and drawn with MapLibre's planar
  `identity` projection, so Europe keeps its true proportions from Iceland to the Urals.
- **Framer Motion** for UI animation

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (runs `vendor` + `data` first) |
| `npm run build` | Static production build (runs `vendor` + `data` first) |
| `npm run data` | Validates `data/battles/*.json` against the schema and writes `public/data/battles.json` |
| `npm run geo` | Re-downloads Natural Earth, projects and clips it to `public/geo/` |
| `npm run vendor` | Copies MapLibre's web worker to `public/vendor/` |

## Data

One JSON file per battle in `data/battles/<id>.json`, validated against
[`data/battle.schema.json`](data/battle.schema.json) (TypeScript mirror: `src/lib/types.ts`).

Key rules:
- `id` is the URL slug and ends in the start year: `waterloo-1815` → `/battle/waterloo-1815`.
- Side **a** is the winner when there is one.
- **Never invent numbers.** Unknown figures are omitted, with a `note` explaining why.
  Disputed figures are given as `low`/`high` with `confidence: "disputed"`.
- Every battle cites at least one source. Tier 1 battles must also have `tierReason` and `significance`.
- Dates are Julian before 1582 (as in the sources) and Gregorian afterwards; Old Style dates go in `date.note`.
