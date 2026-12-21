#!/usr/bin/env python3
"""Turn the world-atlas TopoJSON files into plain GeoJSON with ISO alpha-2 codes on every country.

Writes shared/geo/countries-110m.geo.json and countries-50m.geo.json.
Each feature has properties {code, name, kind}: code is the ISO alpha-2 code of one of the 197
countries (or null for territories and Antarctica), kind is "country", "territory" or "antarctica".
Ring winding is kept as in world-atlas, which is what d3-geo expects.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, "data-src/base-countries.json"), encoding="utf-8"))
n3 = {c["n3"]: c for c in base if c["n3"]}
BY_NAME = {"Kosovo": "XK", "N. Cyprus": "CY", "Somaliland": "SO"}


def convert(res, digits):
    topo = json.load(open(os.path.join(ROOT, f"shared/geo/countries-{res}.topo.json")))
    (sx, sy), (tx, ty) = topo["transform"]["scale"], topo["transform"]["translate"]
    arcs = []
    for arc in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx; y += dy
            pts.append([x * sx + tx, y * sy + ty])
        arcs.append(pts)

    def ring(idx):
        pts = []
        for i in idx:
            a = arcs[i] if i >= 0 else arcs[~i][::-1]
            pts.extend(a if not pts else a[1:])
        out = []
        for p in pts:
            q = [round(p[0], digits), round(p[1], digits)]
            if not out or out[-1] != q:
                out.append(q)
        if out[0] != out[-1]:
            out.append(out[0])
        return out

    def poly(rings):
        rs = [ring(r) for r in rings]
        rs = [r for r in rs if len(r) >= 4]
        return rs

    feats, seen = [], set()
    for g in topo["objects"]["countries"]["geometries"]:
        name = g["properties"]["name"]
        c = n3.get(g.get("id"))
        code = c["code"] if c else BY_NAME.get(name)
        if g["type"] == "Polygon":
            coords = [poly(g["arcs"])]
        else:
            coords = [poly(p) for p in g["arcs"]]
        coords = [p for p in coords if p]
        if not coords:
            continue
        geom = {"type": "Polygon", "coordinates": coords[0]} if len(coords) == 1 else {"type": "MultiPolygon", "coordinates": coords}
        kind = "country" if code else ("antarctica" if name == "Antarctica" else "territory")
        if code:
            seen.add(code)
        feats.append({"type": "Feature", "id": code,
                      "properties": {"code": code, "name": (c["name"] if c and name not in BY_NAME else name), "kind": kind},
                      "geometry": geom})
    path = os.path.join(ROOT, f"shared/geo/countries-{res}.geo.json")
    json.dump({"type": "FeatureCollection", "features": feats}, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(res, len(feats), "features,", len(seen), "of 197 countries drawn,", os.path.getsize(path) // 1024, "KB")
    return seen


s110 = convert("110m", 2)
s50 = convert("50m", 2)
json.dump({"no_polygon_110m": sorted(c["code"] for c in base if c["code"] not in s110),
           "no_polygon_50m": sorted(c["code"] for c in base if c["code"] not in s50)},
          open(os.path.join(ROOT, "data-src/geo-coverage.json"), "w"), indent=1)
