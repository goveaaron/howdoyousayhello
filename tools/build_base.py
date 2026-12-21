#!/usr/bin/env python3
"""Build data-src/base-countries.json: the 197 countries with codes, coordinates and neighbours.

Sources: the 197-country list from the hello-world-book project, joined with the
mledoze/countries dataset (data-src/raw/countries-mledoze.json).
"""
import json, re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOK = os.path.join(os.path.dirname(ROOT), "hello-world-book", "data.js")

src = open(BOOK, encoding="utf-8").read()
m = re.search(r"window\.WORLD\s*=\s*\{(.*?)\};", src, re.S)
world = {}
for rm in re.finditer(r"(\w+):\s*\"(.*?)\"", m.group(1), re.S):
    world[rm.group(1)] = [tuple(x.rsplit(":", 1)) for x in rm.group(2).split("|")]

ml = {c["cca2"]: c for c in json.load(open(os.path.join(ROOT, "data-src/raw/countries-mledoze.json"), encoding="utf-8"))}
a3to2 = {c["cca3"]: c["cca2"] for c in ml.values()}

out = []
missing = []
for region, items in world.items():
    for name, code in items:
        c = ml.get(code)
        if not c:
            missing.append((name, code)); continue
        out.append({
            "code": code,
            "a3": c["cca3"],
            "n3": c.get("ccn3") or None,
            "name": name.replace("\u2019", "'"),
            "official": c["name"]["official"],
            "region": region,
            "subregion": c.get("subregion") or "",
            "capital": (c.get("capital") or [""])[0],
            "lat": c["latlng"][0], "lng": c["latlng"][1],
            "area": c.get("area"),
            "borders": [a3to2[b] for b in c.get("borders", []) if b in a3to2],
            "langs_ref": c.get("languages", {}),
            "flag": c.get("flag", ""),
        })
codes = {c["code"] for c in out}
for c in out:
    c["borders"] = [b for b in c["borders"] if b in codes]
out.sort(key=lambda c: c["name"])
json.dump(out, open(os.path.join(ROOT, "data-src/base-countries.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "countries; missing:", missing)
for r in world:
    print(r, sum(1 for c in out if c["region"] == r))

# polygon coverage in the two map resolutions
for res in ("110m", "50m"):
    topo = json.load(open(os.path.join(ROOT, f"shared/geo/countries-{res}.topo.json")))
    geoms = topo["objects"]["countries"]["geometries"]
    ids = {g.get("id") for g in geoms}
    noid = [g["properties"]["name"] for g in geoms if not g.get("id")]
    lack = [c["code"] for c in out if c["n3"] not in ids]
    extra = [g["properties"]["name"] for g in geoms if g.get("id") and g["id"] not in {c["n3"] for c in out}]
    print(res, "features:", len(geoms), "| no id:", noid, "| countries without polygon:", len(lack), lack)
    print("   non-list features:", extra)
