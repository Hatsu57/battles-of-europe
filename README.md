# Battles of Europe

An interactive atlas of battles fought in Europe, North Africa and the Middle East (Anatolia, the Levant, Egypt and Mesopotamia) from AD 100 to 1945.
Each battle is a glowing star. Tier 1 (major) stars pulse; brightness within a tier
follows casualties on a log scale.

## Stack

- **Next.js 16 (App Router) + TypeScript + Tailwind v4**, statically generated
- **MapLibre GL 6** (WebGL) with **self-hosted Natural Earth** layers. No tile server and no API keys.
- **Projection:** Lambert Azimuthal Equal-Area centred on 52°N 10°E (as in EPSG:3035).
  Geometry is pre-projected (`src/lib/projection.ts`) and drawn with MapLibre's planar
  `identity` projection, so the map keeps true relative areas from Iceland to the Urals and from Morocco to Mesopotamia.
- **Framer Motion** for UI animation

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (runs `vendor` + `data` first) |
| `npm run build` | Static production build (runs `vendor` + `data` first) |
| `npm run data` | Validates `data/battles/*.json` and `data/imported/battles.json`, writes `public/data/battles.json` |
| `npm run import` | Re-imports tier 2–3 battles from Wikidata and Wikipedia into `data/imported/battles.json` (cached in `scripts/.cache/`; `-- --fresh` re-downloads) |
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

## Imported battles (tiers 2 and 3)

`scripts/import-wikidata.ts` builds `data/imported/battles.json`. The file is committed, so a site build needs no network.

1. **Wikidata** (SPARQL): every item that is an instance of *battle* (Q178561) or *siege* (Q188055), or of a subclass of either, and has coordinates and a date between 100 and 1945. *Legendary battles* and *dogfights* are excluded.
2. **Wikipedia cross-check**: the century lists (*List of battles before 301* … *1901–2000*) and about 30 per-war and per-country lists are read. Linked battles that Wikidata knows but step 1 missed are added: a missing date is taken from the list's year (and marked so), and missing coordinates from the article's `{{coord}}`.
3. **The atlas region only**, using Natural Earth country polygons. This takes in all of Europe (European Russia west of 60°E, Kazakhstan west of the Ural river), the Caucasus, Cyprus, Turkey, the Levant (Syria, Lebanon, Israel, Palestine, Jordan), Iraq and Kuwait, Egypt and the Maghreb (Libya, Tunisia, Algeria, Morocco, Western Sahara). Iran and the Arabian peninsula are left out. Points at sea are assigned to the nearest country. A battle that was imported before keeps its id when the import is run again, so links do not break.
4. **Dates**: the query service returns proleptic Gregorian dates. Items recorded in the Julian calendar before 15 Oct 1582 are converted back to Julian, to match the hand-written records.
5. **Summary**: the opening paragraphs of the English Wikipedia article, reduced to plain text and attributed (CC BY-SA 4.0). When Wikidata and Wikipedia coordinates differ by more than 100 km, the location is flagged as uncertain.
6. **Deduplication**: a battle that has a hand-written record (same article, same Wikidata item, or same name within a year and 60 km) is dropped. So are duplicates within the import.
7. **Tiers**:
   - **Tier 2 (Notable)**: an article in at least 12 Wikipedia language editions, or at least 10,000 casualties recorded in Wikidata.
   - **Tier 3 (Minor)**: everything else.
   - **Tier 1** is assigned only by hand.

Imported records keep only what the sources state. Participants are not split into sides, a winner appears only if Wikidata gives one (`P1346`), and casualty counts (`P1120`/`P1590`) are shown as estimates. Each record cites its Wikidata item and Wikipedia article. None of it has been reviewed by hand.

## Animated battle maps

Fourteen Tier 1 battles have an animated schematic map on their page: Hastings, Crécy, Agincourt, Lepanto, Naseby, Blenheim, Culloden, Rossbach, Leuthen, Austerlitz, Trafalgar, Waterloo, plus operational sketches of Tannenberg and Stalingrad. These are battles whose deployments and movements are well documented in standard histories. Each map cites its sources in a note under the figure, and says that positions are approximate and not to scale. Every other Tier 1 battle keeps the phase timeline.

The maps live in `data/maps/<battle-id>.json` (types in `src/lib/types.ts`, validated by `npm run data`). They are written with the small helpers in `scripts/maps/`; run `node scripts/maps/<file>.mjs` to regenerate them.

## Historical borders

The home map and the locator on each battle page show the borders of the battle's time, not today's.

- **Home map:** the borders follow the end of the timeline window (pick "Napoleonic" and you see 1815). When a battle card is pinned, they follow that battle's date instead. A switch under the search box goes back to modern borders.
- **Battle pages:** the locator shows the borders of the nearest earlier snapshot, labelled with its year.

The borders are snapshots from the [historical-basemaps](https://github.com/aourednik/historical-basemaps) project (GPL-3.0): AD 100, 200 … 1000, 1100, 1200, 1279, 1300, 1400, 1492, 1500, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815, 1871–1880, 1900, 1914, 1920, 1930, 1938 and 1945. The site always uses the latest snapshot before the date, so a battle of 1187 is shown on the borders of 1100. The 1945 snapshot shows the post-war occupation zones, so it only applies after May 1945.

The data is drawn at world scale and has errors. Spot checks found some: in the 1300 and 1400 snapshots, Crécy and Agincourt fall inside the Holy Roman Empire, and the 1200 snapshot still shows a Fatimid Caliphate in the Levant. For that reason the site draws the borders but does not name the state a battle was fought in.

To rebuild them:

```bash
git clone --depth 1 https://github.com/aourednik/historical-basemaps scripts/geo-src/historical-basemaps
```

```bash
python3 scripts/prepare-borders.py
```

The script writes `public/geo/hist/`. Corrections, each with a reason, and spelling fixes for the labels go in `scripts/borders-fixes.json`. The first two correct the 1815 snapshot, which missed the new United Kingdom of the Netherlands.

## Detailed battle maps

22 battles have a detailed map instead.

- **Europe, 1914–1945:** the Marne, Verdun, Jutland, Caporetto, Sedan 1940, Kursk, Normandy, Market Garden, the Bulge and Berlin.
- **North Africa and the Middle East:** Yarmuk, Hattin, Arsuf, Ain Jalut, Ankara, Alcácer Quibir, the Pyramids, the Nile, Kut, Megiddo, Tobruk and Second El Alamein.

For the medieval and early-modern battles, the exact ground is often unknown, so those maps are reconstructions and say so in their note.

Each map shows:

- real terrain at true scale;
- towns at their real coordinates;
- units with NATO-style symbols, moving smoothly between dated events, with hover cards for commander and role;
- front lines and pockets that change shape over time;
- a running clock, a draggable timeline and a camera that zooms in for close-up moments.

Each map's note cites its sources and says that positions are approximate.

- **Data:** `data/maps/<id>.json` (`version: 2`, type `DetailedMapData`), checked by `npm run data`.
- **Authoring:** `scripts/detailed/battles/<id>.mjs`. Units are placed relative to real towns. Build the map with:

  ```bash
  NODE_USE_ENV_PROXY=1 node scripts/detailed/run.mjs <id>
  ```

  This geocodes places once with OpenStreetMap Nominatim; the results are cached in `scripts/detailed/geocode.json`.
- **Terrain:** generated with `python3 scripts/detailed/basemap.py <id>`, which needs numpy, Pillow, pyshp and shapely, plus the Natural Earth shapefiles in `scripts/geo-src/`. It writes `public/maps/<id>/relief.webp` and `base.json`.
  - Elevation comes from the free AWS Terrarium tiles.
  - Rivers come from OpenStreetMap through Overpass. If Overpass is unavailable, the script falls back to Natural Earth rivers, and the map credits that source instead.
  - Re-run the script later to get the more detailed OpenStreetMap rivers.
  - On maps narrower than 1°, Natural Earth rivers are too coarse and are left out. Set `relief.keepNeRivers: true` in the script's `meta` to keep them, as the Pyramids map does for the Nile.
  - On maps narrower than 2°, the elevation data decides the coastline and the lake shores near the Natural Earth outline, because Natural Earth can be a kilometre or more out at that scale. Set `relief.demCoast` to `true` or `false` to override this.

## SEO and sharing

- Every page has a canonical URL, a description, Open Graph and Twitter/X card tags, and a 1200×630 share image (`/og/home`, `/og/battle/<id>`). Share images for Tier 1 and 2 are drawn at build time. Tier 3 images are drawn on first request and then cached.
- Battle pages carry schema.org JSON-LD: the battle as an `Event` with date and coordinates, the page as an `Article` about it, and a breadcrumb.
- `/sitemap.xml` lists the home page and all 6,545 battle pages; `/robots.txt` points to it. There is also a web app manifest and icons.
- The public origin comes from `NEXT_PUBLIC_SITE_URL`. If that is not set, Vercel's production domain is used, and if neither is set, `http://localhost:3000`.

## Deploying to Vercel (free Hobby plan)

No paid services or API keys are needed.

1. Push this repository to GitHub, GitLab or Bitbucket.
2. On vercel.com choose **Add New → Project**, import the repository and keep the detected defaults (framework Next.js, `npm run build`). The `prebuild` script copies the MapLibre worker and regenerates `public/data/battles.json`.
3. Optional: once you have a custom domain, set the environment variable `NEXT_PUBLIC_SITE_URL=https://your-domain` and redeploy. Canonical URLs, the sitemap and share cards bake in the origin at build time.

The build pre-renders about 7,000 files (6,545 battle pages plus share images for Tier 1 and 2) in a few minutes. That is well within Hobby's 45-minute build limit, and Vercel sets no cap on build output size. Alternatively, `npx vercel` deploys from the command line. It uploads only the source, about 10 MB, and builds on Vercel.

## Hosting on GitHub Pages (free)

The same code also builds as a fully static site for GitHub Pages, at `https://<user>.github.io/<repo>/`. `.github/workflows/pages.yml` runs on every push to `main`:

1. `scripts/pages-prebuild.mjs` marks the sitemap, robots, manifest and share-image routes as static. Only the static export needs this, and the Vercel build rejects it, so the change exists only in the workflow's own checkout.
2. `npm run build` runs with `GITHUB_PAGES=1`. `next.config.ts` then switches to `output: "export"`, adds the base path `/<repo>` and turns off Cache Components and Partial Prefetching. Static export does not support those two.
3. `scripts/pages-postbuild.mjs` gives the share images a `.png` extension, so GitHub serves them as images.
4. The `out/` folder is uploaded and deployed to Pages.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Differences from the Vercel build:
- Share images exist only for Tier 1 and 2 battles. Tier 3 pages use the atlas card, because GitHub Pages cannot draw images on request.
- Files in `public/` are fetched through `asset()` from `src/lib/basePath.ts`, which adds the sub-folder prefix. Use it for any new `fetch`, `<img>` or MapLibre URL that points to `public/`.

The output is about 740 MB, under GitHub Pages' 1 GB limit. To try it locally:

```bash
node scripts/pages-prebuild.mjs   # edits 5 route files; revert them afterwards
GITHUB_PAGES=1 NEXT_PUBLIC_BASE_PATH=/battles-of-europe npm run build && node scripts/pages-postbuild.mjs
```

Then serve `out/` so that it appears at `/battles-of-europe/`.
