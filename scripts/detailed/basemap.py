#!/usr/bin/env python3
"""
Basemap for a detailed battle map: a shaded-relief image and vector water.

    python3 scripts/detailed/basemap.py <battle-id> [...]

Reads the bounding box from data/maps/<id>.json and writes
  public/maps/<id>/relief.webp  shaded relief, sea and lakes (equirectangular)
  public/maps/<id>/base.json    rivers, coastline and lakes as SVG paths

Sources (all free, no keys):
  - Elevation: Mapzen/Tilezen "Terrarium" tiles on AWS Open Data
    (s3.amazonaws.com/elevation-tiles-prod), derived from SRTM, GMTED and others.
  - Land and lakes: Natural Earth 1:10m (public domain), in scripts/geo-src/.
  - Rivers: OpenStreetMap via the Overpass API (ODbL), waterway=river.

The projection is the one the map component uses: x and y are linear in
longitude and latitude, scaled by cos(central latitude), on a canvas 1000
units wide.

Needs: numpy, Pillow, pyshp, shapely (pip install --user pyshp shapely).
"""
import io
import json
import math
import os
import sys
import time
import urllib.parse
import urllib.request

import numpy as np
import shapefile
from PIL import Image, ImageDraw, ImageFilter
from shapely.geometry import LineString, MultiLineString, box, shape
from shapely.ops import linemerge, unary_union

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
GEO = os.path.join(ROOT, "scripts", "geo-src")
CACHE = os.path.join(ROOT, "scripts", ".cache", "detailed")
UA = "BattlesOfEuropeAtlas/0.1 (open-source historical atlas; basemap script)"
W = 1000
PX = 2  # relief pixels per canvas unit

os.makedirs(CACHE, exist_ok=True)


def fetch(url, data=None, tries=5):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=180) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            print(f"  retry {url[:70]}… ({e})")
            time.sleep(4 * (i + 1))


class Proj:
    def __init__(self, bbox):
        self.w, self.s, self.e, self.n = bbox
        k = math.cos(math.radians((self.s + self.n) / 2))
        self.H = round(W * (self.n - self.s) / ((self.e - self.w) * k))

    def xy(self, lng, lat):
        return (lng - self.w) / (self.e - self.w) * W, (self.n - lat) / (self.n - self.s) * self.H


# ---------- elevation ----------

def tile(z, x, y):
    f = os.path.join(CACHE, f"t{z}-{x}-{y}.png")
    if not os.path.exists(f):
        open(f, "wb").write(fetch(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"))
    a = np.asarray(Image.open(f).convert("RGB"), dtype=np.float64)
    return a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768


def merc_xy(lng, lat, z):
    n = 2**z
    x = (lng + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y


def elevation(p):
    out_w, out_h = W * PX, p.H * PX
    ppd = out_w / (p.e - p.w)  # output pixels per degree of longitude
    z = min(12, max(5, math.ceil(math.log2(ppd * 360 / 256))))
    x0, y0 = merc_xy(p.w, p.n, z)
    x1, y1 = merc_xy(p.e, p.s, z)
    tx0, ty0, tx1, ty1 = int(x0), int(y0), int(x1), int(y1)
    print(f"  elevation z{z}: {(tx1 - tx0 + 1) * (ty1 - ty0 + 1)} tiles")
    mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256))
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            mosaic[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = tile(z, tx, ty)
    lngs = p.w + (np.arange(out_w) + 0.5) / out_w * (p.e - p.w)
    lats = p.n - (np.arange(out_h) + 0.5) / out_h * (p.n - p.s)
    n = 2**z
    mx = ((lngs + 180) / 360 * n - tx0) * 256
    lr = np.radians(lats)
    my = ((1 - np.log(np.tan(lr) + 1 / np.cos(lr)) / math.pi) / 2 * n - ty0) * 256
    xi = np.clip(mx.astype(int), 0, mosaic.shape[1] - 1)
    yi = np.clip(my.astype(int), 0, mosaic.shape[0] - 1)
    dem = mosaic[yi[:, None], xi[None, :]]
    metres_per_px = (p.e - p.w) / out_w * 111320 * math.cos(math.radians((p.s + p.n) / 2))
    return dem, metres_per_px


def hillshade(dem, mpp, az=315, alt=42, exaggerate=1.0):
    gy, gx = np.gradient(dem, mpp)
    gx, gy = gx * exaggerate, gy * exaggerate
    slope = np.pi / 2 - np.arctan(np.hypot(gx, gy))
    aspect = np.arctan2(-gx, gy)
    a, el = np.radians(360 - az + 90), np.radians(alt)
    return np.clip(np.sin(el) * np.sin(slope) + np.cos(el) * np.cos(slope) * np.cos(a - aspect), 0, 1)


# ---------- vectors ----------

def read_shp(name, clip):
    r = shapefile.Reader(os.path.join(GEO, name))
    geoms = []
    for sr in r.iterShapeRecords():
        if not sr.shape.points:
            continue
        b = sr.shape.bbox
        if b[2] < clip.bounds[0] or b[0] > clip.bounds[2] or b[3] < clip.bounds[1] or b[1] > clip.bounds[3]:
            continue
        g = shape(sr.shape.__geo_interface__)
        if not g.is_valid:
            g = g.buffer(0)
        g = g.intersection(clip)
        if not g.is_empty:
            geoms.append(g)
    return unary_union(geoms) if geoms else None


def ne_rivers(p):
    """Fallback when Overpass is down: Natural Earth 10 m rivers (global + Europe supplement)."""
    clip = box(p.w, p.s, p.e, p.n)
    els = []
    for f in ("ne_10m_rivers_lake_centerlines", "ne_10m_rivers_europe"):
        r = shapefile.Reader(os.path.join(GEO, f + ".shp"))
        names = [fl[0] for fl in r.fields[1:]]
        for sr in r.iterShapeRecords():
            rec = dict(zip(names, sr.record))
            if rec.get("featurecla", "").startswith("Lake"):
                continue
            g = shape(sr.shape.__geo_interface__).intersection(clip)
            if g.is_empty:
                continue
            for part in getattr(g, "geoms", [g]):
                if part.geom_type == "LineString":
                    els.append({"tags": {"name": rec.get("name_en") or rec.get("name") or ""}, "geometry": [{"lon": x, "lat": y} for x, y in part.coords]})
    return els


def rivers(p, min_len):
    key = os.path.join(CACHE, f"rivers-{p.w}-{p.s}-{p.e}-{p.n}.json")
    if not os.path.exists(key):
        q = f'[out:json][timeout:170];way["waterway"="river"]({p.s},{p.w},{p.n},{p.e});out geom tags;'
        print("  overpass: rivers…")
        body = urllib.parse.urlencode({"data": q}).encode()
        raw = None
        for server in ("https://overpass.private.coffee/api/interpreter", "https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"):
            try:
                raw = fetch(server, data=body, tries=2)
                json.loads(raw)["elements"]
                break
            except Exception as e:  # noqa: BLE001
                print(f"  overpass failed at {server} ({str(e)[:80]})")
                raw = None
        if raw is None:
            print("  using Natural Earth rivers instead (re-run later for OpenStreetMap detail)")
            return river_lines(p, ne_rivers(p), min_len * 0.4), "ne"
        open(key, "wb").write(raw)
    return river_lines(p, json.load(open(key))["elements"], min_len), "osm"


def river_lines(p, els, min_len):
    by_name = {}
    for el in els:
        if "geometry" not in el:
            continue
        name = el.get("tags", {}).get("name:en") or el.get("tags", {}).get("name") or ""
        pts = [p.xy(g["lon"], g["lat"]) for g in el["geometry"]]
        if len(pts) > 1:
            by_name.setdefault(name, []).append(LineString(pts))
    out = []
    for name, lines in by_name.items():
        merged = linemerge(MultiLineString(lines)) if len(lines) > 1 else lines[0]
        parts = list(merged.geoms) if merged.geom_type == "MultiLineString" else [merged]
        total = sum(l.length for l in parts)
        if total < min_len:
            continue
        for l in parts:
            l = l.simplify(0.35)
            if l.length >= 4:
                out.append((name, total, l))
    return out


def path_lines(lines):
    return " ".join("M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in l.coords) for l in lines)


def path_polys(geom):
    if geom is None or geom.is_empty:
        return ""
    polys = list(geom.geoms) if hasattr(geom, "geoms") else [geom]
    d = []
    for g in polys:
        if g.geom_type != "Polygon":
            continue
        g = g.simplify(0.3)
        for ring in [g.exterior, *g.interiors]:
            c = list(ring.coords)
            if len(c) > 3:
                d.append("M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in c) + "Z")
    return " ".join(d)


def to_canvas(geom, p):
    from shapely.ops import transform
    return transform(lambda x, y, z=None: p.xy(x, y), geom)


# ---------- main ----------

def build(battle_id):
    m = json.load(open(os.path.join(ROOT, "data", "maps", f"{battle_id}.json")))
    p = Proj(m["bbox"])
    out = os.path.join(ROOT, "public", "maps", battle_id)
    os.makedirs(out, exist_ok=True)
    print(f"{battle_id}: canvas 1000×{p.H}")
    clip = box(p.w - 0.05, p.s - 0.05, p.e + 0.05, p.n + 0.05)

    land = read_shp("ne_10m_land.shp", clip)
    lakes = unary_union([g for g in [read_shp("ne_10m_lakes.shp", clip), read_shp("ne_10m_lakes_europe.shp", clip)] if g is not None]) if True else None
    land_c = to_canvas(land, p) if land is not None else None
    lakes_c = to_canvas(lakes, p) if lakes is not None and not lakes.is_empty else None

    dem, mpp = elevation(p)
    dem = np.maximum(dem, -10)
    ex = m.get("relief", {}).get("exaggerate", 1.0)
    hs = hillshade(dem, mpp, exaggerate=ex)

    # Water mask from vectors (the DEM is unreliable at the coast and below sea level).
    mask = Image.new("L", (W * PX, p.H * PX), 0)
    dr = ImageDraw.Draw(mask)
    def fill(geom, val):
        for g in (list(geom.geoms) if hasattr(geom, "geoms") else [geom]):
            if g.geom_type != "Polygon":
                continue
            dr.polygon([(x * PX, y * PX) for x, y in g.exterior.coords], fill=val)
            for i in g.interiors:
                dr.polygon([(x * PX, y * PX) for x, y in i.coords], fill=255 - val)
    if land_c is not None:
        fill(land_c, 255)
    # On small maps Natural Earth's coastline can be a kilometre out. Within a few km of it,
    # let the elevation data (which includes bathymetry, so the sea is below 0 m) decide what is land.
    # Further inland Natural Earth still rules, so depressions below sea level are not flooded.
    km_per_unit = (p.e - p.w) * 111.32 * math.cos(math.radians((p.s + p.n) / 2)) / W
    dem_coast = m.get("relief", {}).get("demCoast", (p.e - p.w) < 2.0) and land_c is not None and not land_c.is_empty
    if dem_coast:
        band = Image.new("L", (W * PX, p.H * PX), 0)
        bd = ImageDraw.Draw(band)
        bgeom = land_c.boundary.buffer(4 / km_per_unit)
        for g in (list(bgeom.geoms) if hasattr(bgeom, "geoms") else [bgeom]):
            bd.polygon([(x * PX, y * PX) for x, y in g.exterior.coords], fill=255)
            for i in g.interiors:
                bd.polygon([(x * PX, y * PX) for x, y in i.coords], fill=0)
        inband = np.asarray(band) > 127
        ne = np.asarray(mask) > 127
        # Smooth the DEM shoreline: the tiles are noisy right at the water's edge.
        demland = Image.fromarray(((dem > 0) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(12))
        landarr = np.where(inband, np.asarray(demland) > 127, ne)
        mask = Image.fromarray((landarr * 255).astype(np.uint8))
        dr = ImageDraw.Draw(mask)
    if lakes_c is not None:
        fill(lakes_c, 0)
        if dem_coast:
            # Fit lake shores to the DEM too: the water surface is flat, so take its level from the lake's core.
            lk = Image.new("L", (W * PX, p.H * PX), 0)
            ld = ImageDraw.Draw(lk)
            core = lakes_c.buffer(-1 / km_per_unit)
            for g in (list(core.geoms) if hasattr(core, "geoms") else [core]):
                if g.geom_type == "Polygon" and not g.is_empty:
                    ld.polygon([(x * PX, y * PX) for x, y in g.exterior.coords], fill=255)
            corearr = np.asarray(lk) > 127
            if corearr.sum() > 50:
                level = np.percentile(dem[corearr], 60)
                lb = Image.new("L", (W * PX, p.H * PX), 0)
                lbd = ImageDraw.Draw(lb)
                lband = lakes_c.boundary.buffer(2.5 / km_per_unit)
                for g in (list(lband.geoms) if hasattr(lband, "geoms") else [lband]):
                    lbd.polygon([(x * PX, y * PX) for x, y in g.exterior.coords], fill=255)
                    for i in g.interiors:
                        lbd.polygon([(x * PX, y * PX) for x, y in i.coords], fill=0)
                lbarr = np.asarray(lb) > 127
                water = Image.fromarray(((dem <= level + 1.5) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7))
                cur = np.asarray(mask) > 127
                newland = np.where(lbarr, ~(np.asarray(water) > 127), cur)
                mask = Image.fromarray((newland * 255).astype(np.uint8))
                lakes_c = None  # the raster now carries the lake outline
    landmask = np.asarray(mask.filter(ImageFilter.GaussianBlur(0.8)), dtype=np.float64) / 255

    # Colour: deep navy lowlands rising to slate on high ground, lit by the hillshade.
    lo, hi = np.percentile(dem[landmask > 0.5], [2, 99.5]) if (landmask > 0.5).any() else (0, 1)
    t = np.clip((dem - lo) / max(hi - lo, 30), 0, 1) ** 0.8
    base = np.array([16, 27, 46])[None, None, :] * (1 - t[..., None]) + np.array([38, 50, 70])[None, None, :] * t[..., None]
    shade = (hs - 0.55)[..., None]
    rgb = np.clip(base + shade * np.array([70, 74, 82])[None, None, :], 0, 255)
    sea = np.array([5, 11, 23])[None, None, :]
    rgb = rgb * landmask[..., None] + sea * (1 - landmask[..., None])
    Image.fromarray(rgb.astype(np.uint8)).save(os.path.join(out, "relief.webp"), "WEBP", quality=68, method=6)

    min_len = m.get("relief", {}).get("riverMinLength", 40)
    rv, river_source = rivers(p, min_len)
    if river_source == "ne" and (p.e - p.w) < 1.0 and not m.get("relief", {}).get("keepNeRivers"):
        rv = []  # Natural Earth river lines are too coarse for a battlefield-scale map
    big = sorted({n for n, total, _ in rv if total > 260})
    base_json = {
        "h": p.H,
        "riverSource": river_source,
        "rivers": path_lines([l for n, total, l in rv if total <= 260]),
        "majorRivers": path_lines([l for n, total, l in rv if total > 260]),
        "coast": "" if dem_coast else path_polys(land_c.intersection(box(0, 0, W, p.H))) if land_c is not None else "",
        "lakes": path_polys(lakes_c) if lakes_c is not None else "",  # None when fitted to the DEM
    }
    json.dump(base_json, open(os.path.join(out, "base.json"), "w"), separators=(",", ":"))
    size = os.path.getsize(os.path.join(out, "relief.webp")) // 1024
    print(f"  relief.webp {size} KB, base.json {os.path.getsize(os.path.join(out, 'base.json')) // 1024} KB, major rivers: {', '.join(big[:12])}")


if __name__ == "__main__":
    for bid in sys.argv[1:]:
        build(bid)
