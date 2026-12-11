"""
Historical borders for the atlas, from the historical-basemaps project
(https://github.com/aourednik/historical-basemaps, GPL-3.0, by André Ourednik and contributors).

    git clone --depth 1 https://github.com/aourednik/historical-basemaps scripts/geo-src/historical-basemaps
    python3 scripts/prepare-borders.py

For every snapshot from AD 100 to 1945 it projects the polygons to the atlas's
LAEA projection (src/lib/projection.ts), clips and simplifies them, and writes:

  public/geo/hist/<year>.json      polygons (n = name, s = ruling power, c = colour index,
                                   p = border precision 1–3) plus one label point per state
  public/geo/hist/locator-<year>.svg  the same borders drawn for the battle-page locator
  public/geo/hist/index.json       the list of snapshot years

The borders are approximate, at world scale; the project itself says to check them against other sources.
"""
import json
import math
import os
import sys
import zlib

import numpy as np
import shapely

from shapely.geometry import box, mapping, shape, MultiPolygon, Polygon
from shapely.ops import polylabel
from shapely.validation import make_valid

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.environ.get("HB_DIR", os.path.join(ROOT, "scripts", "geo-src", "historical-basemaps", "geojson"))
OUT = os.path.join(ROOT, "public", "geo", "hist")

# Same projection as src/lib/projection.ts
R = 6371008.8
D2R = math.pi / 180
LAT0, LON0 = 52 * D2R, 10 * D2R
SIN0, COS0 = math.sin(LAT0), math.cos(LAT0)
UNIT = 6_000_000 / 90


def project(lng, lat, z=None):
    l = lng * D2R - LON0
    p = lat * D2R
    k = math.sqrt(2 / (1 + SIN0 * math.sin(p) + COS0 * math.cos(p) * math.cos(l)))
    x = R * k * math.cos(p) * math.sin(l)
    y = R * k * (COS0 * math.sin(p) - SIN0 * math.cos(p) * math.cos(l))
    return x / UNIT, y / UNIT


def projv(a):
    l = a[:, 0] * D2R - LON0
    p = a[:, 1] * D2R
    k = np.sqrt(2 / (1 + SIN0 * np.sin(p) + COS0 * np.cos(p) * np.cos(l)))
    x = R * k * np.cos(p) * np.sin(l)
    y = R * k * (COS0 * np.sin(p) - SIN0 * np.cos(p) * np.cos(l))
    return np.column_stack([x / UNIT, y / UNIT])


WORLD_RECT = (-70, -64, 82, 60)
LOCATOR_RECT = (-46, -56, 60, 41)
LONLAT_BOX = box(-75, 0, 120, 85)
SIMPLIFY = 0.025  # map units (~1.7 km)
MIN_AREA = 0.004  # drop specks smaller than ~18 km²
LABEL_MIN_AREA = 0.6  # label states larger than ~2,700 km²


def polys(g):
    if g.is_empty:
        return []
    if isinstance(g, Polygon):
        return [g]
    if isinstance(g, MultiPolygon):
        return list(g.geoms)
    if hasattr(g, "geoms"):
        return [p for sub in g.geoms for p in polys(sub)]
    return []


def rnd(g, nd=3):
    return shapely.transform(g, lambda a: np.round(a, nd))


def colour(key):
    return zlib.crc32(key.encode("utf-8")) % 8


def svg_path(ps, rect):
    x0, y0, x1, y1 = rect
    d = []
    for p in ps:
        for ring in [p.exterior, *p.interiors]:
            cs = list(ring.coords)
            if len(cs) < 4:
                continue
            d.append("M" + "L".join(f"{x:.2f} {-y:.2f}" for x, y in cs) + "Z")
    return "".join(d)


def apply_fixes(features, fixes):
    """Move the polygon part containing each fix's point to the named state (see scripts/borders-fixes.json)."""
    from shapely.geometry import Point

    for fx in fixes:
        pt = Point(*fx["at"])
        moved = None
        for f in features:
            if not f.get("geometry"):
                continue
            g = make_valid(shape(f["geometry"]))
            parts = polys(g)
            hit = [p for p in parts if p.contains(pt)]
            if not hit:
                continue
            rest = [p for p in parts if not p.contains(pt)]
            f["geometry"] = mapping(MultiPolygon(rest)) if rest else None
            moved = hit[0]
            break
        if moved is None:
            print(f"  ! fix not applied, no polygon at {fx['at']} in {fx['year']}")
            continue
        target = next((f for f in features if (f.get("properties") or {}).get("NAME") == fx["name"] and f.get("geometry")), None)
        if target:
            target["geometry"] = mapping(make_valid(shape(target["geometry"]).union(moved)))
        else:
            features.append({"type": "Feature", "properties": {"NAME": fx["name"], "SUBJECTO": fx.get("ruler", fx["name"]), "BORDERPRECISION": 2}, "geometry": mapping(moved)})
    return features


def years():
    ys = []
    for f in os.listdir(SRC):
        if f.startswith("world_") and f.endswith(".geojson") and not f.startswith("world_bc"):
            y = int(f[6:-8])
            if 100 <= y <= 1945:
                ys.append(y)
    return sorted(ys)


def main():
    if not os.path.isdir(SRC):
        sys.exit(f"historical-basemaps not found at {SRC}; see the header of this script")
    os.makedirs(OUT, exist_ok=True)
    world = box(*WORLD_RECT)
    loc_box = box(LOCATOR_RECT[0] - 2, LOCATOR_RECT[1] - 2, LOCATOR_RECT[2] + 2, LOCATOR_RECT[3] + 2)
    fx_file = json.load(open(os.path.join(ROOT, "scripts", "borders-fixes.json"), encoding="utf-8"))
    fixes, renames = fx_file["fixes"], fx_file.get("renames", {})
    done = []
    for year in years():
        src = json.load(open(os.path.join(SRC, f"world_{year}.geojson"), encoding="utf-8"))
        for f in src["features"]:
            pr = f.get("properties") or {}
            for k in ("NAME", "SUBJECTO"):
                v = (pr.get(k) or "").strip()
                if v in renames:
                    pr[k] = renames[v]
        src["features"] = apply_fixes(src["features"], [x for x in fixes if x["year"] == year])
        feats, labels, loc_by_c = [], {}, {}
        for f in src["features"]:
            props = f.get("properties") or {}
            name = (props.get("NAME") or "").strip()
            if not name or not f.get("geometry"):
                continue
            g = make_valid(shape(f["geometry"]))
            g = g.intersection(LONLAT_BOX)
            if g.is_empty:
                continue
            g = make_valid(shapely.transform(g, projv)).intersection(world)
            g = g.simplify(SIMPLIFY, preserve_topology=True)
            ps = [p for p in polys(make_valid(g)) if p.area >= MIN_AREA]
            if not ps:
                continue
            ruler = (props.get("SUBJECTO") or name).strip()
            c = colour(ruler)
            mp = rnd(MultiPolygon(ps) if len(ps) > 1 else ps[0])
            feats.append({"type": "Feature", "properties": {"n": name, "s": ruler, "c": c, "p": props.get("BORDERPRECISION") or 1}, "geometry": mapping(mp)})
            big = max(ps, key=lambda p: p.area)
            area = sum(p.area for p in ps)
            if area >= LABEL_MIN_AREA and (name not in labels or labels[name][1] < area):
                pt = polylabel(big, tolerance=0.05)
                labels[name] = ((round(pt.x, 3), round(pt.y, 3)), area)
            lp = [p for p in (q.intersection(loc_box) for q in ps) if not p.is_empty]
            if lp:
                loc_by_c.setdefault(c, []).extend(q for p in lp for q in polys(p))
        for name, (xy, area) in labels.items():
            # Only label names the self-hosted glyph ranges can draw (Latin-1, Latin Extended-A, punctuation).
            if any(not (ord(ch) < 512 or 8192 <= ord(ch) < 8448) for ch in name):
                continue
            feats.append({"type": "Feature", "properties": {"n": name, "a": round(area, 1)}, "geometry": {"type": "Point", "coordinates": list(xy)}})
        txt = json.dumps({"type": "FeatureCollection", "features": feats}, ensure_ascii=False, separators=(",", ":"))
        open(os.path.join(OUT, f"{year}.json"), "w", encoding="utf-8").write(txt)

        # Locator overlay: tinted states with thin borders, same viewBox as public/geo/locator.svg.
        x0, y0, x1, y1 = LOCATOR_RECT
        tints = ["#d9a441", "#7aa2d9", "#c46b5a", "#7fb38a", "#b28fd6", "#d8c37a", "#5fb3b3", "#d98fb0"]
        paths = "".join(
            f'<path d="{svg_path([rnd(p, 2) for p in ps], LOCATOR_RECT)}" fill="{tints[c]}" fill-opacity="0.13" stroke="#e3b45c" stroke-opacity="0.45" stroke-width="0.14" stroke-linejoin="round"/>'
            for c, ps in sorted(loc_by_c.items())
        )
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {-y1} {x1 - x0} {y1 - y0}" preserveAspectRatio="xMidYMid slice">{paths}</svg>'
        open(os.path.join(OUT, f"locator-{year}.svg"), "w", encoding="utf-8").write(svg)
        done.append(year)
        print(f"{year}: {sum(1 for f in feats if f['geometry']['type'] != 'Point')} areas, {len(labels)} labels, {len(txt) // 1024} KB, locator {len(svg) // 1024} KB")
    json.dump(done, open(os.path.join(OUT, "index.json"), "w"))


if __name__ == "__main__":
    main()
