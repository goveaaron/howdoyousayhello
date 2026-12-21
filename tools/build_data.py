#!/usr/bin/env python3
"""Merge everything in data-src/ into the data file the sites load.

Reads   data-src/master.json            phrase list, groups, gestures
        data-src/base-countries.json    the 197 countries (tools/build_base.py)
        data-src/languages/<id>.json    one phrase file per language
        data-src/countries/<batch>.json greeting records per country
        data-src/geo-coverage.json      which countries have no shape on the small map
Writes  shared/data/hello-data.js       window.HELLO_DATA = {...}
        shared/data/hello-data.json     the same thing as plain JSON
        data-src/build-report.txt       what is missing or suspicious

Safe to run at any time: countries or languages that are not written yet are reported, and the
country falls back to a placeholder so the sites keep working.
"""
import glob, json, os, re, sys, unicodedata
from datetime import date
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data-src")
master = json.load(open(os.path.join(SRC, "master.json"), encoding="utf-8"))
base = json.load(open(os.path.join(SRC, "base-countries.json"), encoding="utf-8"))
cover = json.load(open(os.path.join(SRC, "geo-coverage.json"), encoding="utf-8"))
PHRASE_IDS = [p["id"] for p in master["phrases"]]
GESTURES = set(master["gestures"])
REGIONS = {"af": "Africa", "as": "Asia", "eu": "Europe", "na": "North America", "sa": "South America", "oc": "Oceania"}
IPA = re.compile(r"[ˈˌəɛɔʃʒŋθðɪʊæɑɒʌɯɨɲʎɾʁχɣβɸːʔ]")
report, warn_count = [], 0


def warn(msg):
    global warn_count
    warn_count += 1
    report.append("WARN  " + msg)


def clean(s):
    """Tidy a string: trim, drop em dashes, normalise to NFC."""
    if s is None:
        return None
    if not isinstance(s, str):
        s = str(s)
    s = unicodedata.normalize("NFC", s).strip()
    s = s.replace(" \u2014 ", ", ").replace("\u2014", ", ")
    return s or None


def phrase(obj, where, latin):
    if not isinstance(obj, dict):
        return None
    t = clean(obj.get("t"))
    if not t:
        return None
    r, p, n = clean(obj.get("r")), clean(obj.get("p")), clean(obj.get("n"))
    if r and (latin or r == t):
        r = None
    if p and IPA.search(p):
        warn(f"{where}: pronunciation looks like IPA: {p}")
    if n and len(n) > 110:
        warn(f"{where}: note is {len(n)} characters")
    out = {"t": t}
    if r:
        out["r"] = r
    if p:
        out["p"] = p
    if n:
        out["n"] = n
    return out


def is_latin(text):
    letters = [ch for ch in text if ch.isalpha()]
    if not letters:
        return True
    lat = sum(1 for ch in letters if "LATIN" in unicodedata.name(ch, ""))
    return lat / len(letters) > 0.6


# ---------------------------------------------------------------- languages
languages = {}
expected = {l[0]: (l[1], l[2]) for b in master["language_batches"] for l in b["langs"]}
for path in sorted(glob.glob(os.path.join(SRC, "languages", "*.json"))):
    lid = os.path.basename(path)[:-5]
    try:
        raw = json.load(open(path, encoding="utf-8"))
    except Exception as e:
        warn(f"language {lid}: cannot parse ({e})")
        continue
    src_phr = raw.get("phrases") or {}
    hello_t = clean((src_phr.get("hello") or {}).get("t")) or ""
    latin = is_latin(hello_t)
    phr = {}
    for pid in PHRASE_IDS:
        ph = phrase(src_phr.get(pid), f"{lid}.{pid}", latin)
        if ph:
            phr[pid] = ph
    for must in ("hello", "thank_you", "goodbye"):
        if must not in phr:
            warn(f"language {lid}: missing {must}")
    extra = [k for k in src_phr if k not in PHRASE_IDS]
    if extra:
        warn(f"language {lid}: unknown phrase ids {extra}")
    d = (raw.get("dir") or "ltr").lower()
    lang = {
        "id": lid,
        "name": clean(raw.get("name")) or expected.get(lid, (lid,))[0],
        "endonym": clean(raw.get("endonym")) or clean(raw.get("name")),
        "endonymRoman": None if latin else clean(raw.get("endonym_roman")),
        "bcp47": clean(raw.get("bcp47")) or lid,
        "script": clean(raw.get("script")) or ("Latin" if latin else ""),
        "dir": "rtl" if d == "rtl" else "ltr",
        "latin": latin,
        "family": clean(raw.get("family")) or "",
        "speakers": clean(raw.get("speakers")) or "",
        "note": clean(raw.get("note")) or "",
        "confidence": raw.get("confidence") if raw.get("confidence") in ("high", "medium", "low") else "medium",
        "reviewed": bool(raw.get("reviewed")),
        "tier": expected.get(lid, ("", "full"))[1],
        "phrases": phr,
    }
    if lang["name"].endswith(")") and " (" in lang["name"] and lid in expected:
        pass
    languages[lid] = lang
for lid in expected:
    if lid not in languages:
        warn(f"language {lid} ({expected[lid][0]}) has no file yet")

# ---------------------------------------------------------------- country records
records = {}
for path in sorted(glob.glob(os.path.join(SRC, "countries", "*.json"))):
    try:
        arr = json.load(open(path, encoding="utf-8"))
    except Exception as e:
        warn(f"{os.path.basename(path)}: cannot parse ({e})")
        continue
    if isinstance(arr, dict):
        arr = arr.get("countries") or list(arr.values())
    for rec in arr:
        if isinstance(rec, dict) and rec.get("code"):
            records[rec["code"].upper()] = rec

REF = {"english": "en", "french": "fr", "spanish": "es", "portuguese": "pt", "arabic": "ar", "german": "de",
       "russian": "ru", "dutch": "nl", "italian": "it", "swahili": "sw", "chinese": "zh", "malay": "ms"}


def guess_langs(c):
    out = []
    for name in c["langs_ref"].values():
        lid = REF.get(name.lower())
        if lid and lid in languages and lid not in out:
            out.append(lid)
    return out[:2]


def sub_phrase(obj, where, with_means=False):
    if not isinstance(obj, dict):
        return None
    t = clean(obj.get("t"))
    if not t:
        return None
    ph = phrase(obj, where, is_latin(t)) or {"t": t}
    lid = obj.get("lang")
    if lid in languages:
        ph["lang"] = lid
    if with_means:
        m = clean(obj.get("means")) or clean(obj.get("n"))
        if m:
            ph["means"] = m
        ph.pop("n", None)
    return ph


# Countries whose variety of a language has its own phrase file.
REMAP = {"BR": {"pt": "ptb"}}

countries = []
used = set()
for c in base:
    code = c["code"]
    rec = records.get(code)
    draft = rec is None
    rec = rec or {}
    want = [REMAP.get(code, {}).get(l, l) for l in (rec.get("langs") or [])]
    if isinstance(rec.get("hello"), dict) and rec["hello"].get("lang") in REMAP.get(code, {}):
        rec["hello"]["lang"] = REMAP[code][rec["hello"]["lang"]]
    for item in rec.get("local") or []:
        if isinstance(item, dict) and item.get("lang") in REMAP.get(code, {}):
            item["lang"] = REMAP[code][item["lang"]]
    langs = [l for l in want if l in languages]
    unknown = [l for l in want if l not in languages]
    if unknown:
        warn(f"country {code} {c['name']}: language ids without a file: {unknown}")
    if not langs:
        langs = guess_langs(c) or (["en"] if "en" in languages else [])
        if not draft:
            warn(f"country {code} {c['name']}: no usable langs, guessed {langs}")
        draft = True
    if draft:
        warn(f"country {code} {c['name']}: no greeting record yet (placeholder)")
    used.update(langs)

    hello = sub_phrase(rec.get("hello"), f"{code}.hello")
    local_hello = bool(hello)
    if hello and "lang" not in hello:
        hello["lang"] = langs[0] if langs else None
    if not hello and langs:
        std = languages[langs[0]]["phrases"].get("hello")
        if std:
            hello = dict(std)
            hello["lang"] = langs[0]
    if hello and langs and hello.get("lang") == langs[0]:
        std = languages[langs[0]]["phrases"].get("hello")
        if std and std["t"].strip(" !¡.").lower() == hello["t"].strip(" !¡.").lower():
            local_hello = False
    if not hello:
        warn(f"country {code} {c['name']}: no hello at all")
        hello = {"t": "Hello", "p": "heh-LOH", "lang": "en"}

    local = []
    for i, item in enumerate(rec.get("local") or []):
        ph = sub_phrase(item, f"{code}.local[{i}]", with_means=True)
        if ph:
            local.append(ph)

    gesture = rec.get("gesture") if rec.get("gesture") in GESTURES else None
    if rec and not gesture:
        warn(f"country {code}: gesture {rec.get('gesture')!r} is not in the list")
    tip = clean(rec.get("tip")) or ""
    if len(tip) > 200:
        warn(f"country {code}: tip is {len(tip)} characters")
    tz = clean(rec.get("tz"))
    if tz:
        try:
            ZoneInfo(tz)
        except Exception:
            warn(f"country {code}: unknown time zone {tz}")
            tz = None
    countries.append({
        "code": code, "a3": c["a3"], "name": c["name"], "official": c["official"],
        "region": c["region"], "subregion": c["subregion"], "capital": c["capital"],
        "lat": round(c["lat"], 2), "lng": round(c["lng"], 2), "area": c["area"],
        "borders": c["borders"], "flag": c["flag"],
        "micro": code in cover["no_polygon_110m"],
        "langs": langs, "voice": clean(rec.get("voice")),
        "hello": hello, "helloIsLocal": local_hello, "local": local[:3],
        "gesture": gesture or "handshake", "tip": tip, "tz": tz,
        **({"draft": True} if draft else {}),
    })

for lid in sorted(set(languages) - used):
    report.append(f"NOTE  language {lid} ({languages[lid]['name']}) is not used by any country")

data = {
    "meta": {"built": date.today().isoformat(), "countries": len(countries), "languages": len(languages),
             "phrases": sum(len(l["phrases"]) for l in languages.values())},
    "regions": REGIONS,
    "groups": master["groups"],
    "phrases": master["phrases"],
    "gestures": master["gestures"],
    "languages": languages,
    "countries": countries,
}
blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
assert "\u2014" not in blob
os.makedirs(os.path.join(ROOT, "shared/data"), exist_ok=True)
open(os.path.join(ROOT, "shared/data/hello-data.json"), "w", encoding="utf-8").write(blob)
open(os.path.join(ROOT, "shared/data/hello-data.js"), "w", encoding="utf-8").write(
    "/* howdoyousayhello.com data. Built by tools/build_data.py, do not edit by hand. */\nwindow.HELLO_DATA = " + blob + ";\n")

drafts = [c["code"] for c in countries if c.get("draft")]
lines = [
    f"countries: {len(countries)} ({len(countries) - len(drafts)} complete, {len(drafts)} placeholder)",
    f"languages: {len(languages)} of {len(expected)} expected, {data['meta']['phrases']} phrases",
    "confidence: " + ", ".join(f"{k} {sum(1 for l in languages.values() if l['confidence'] == k)}" for k in ("high", "medium", "low")),
    f"reviewed languages: {sum(1 for l in languages.values() if l['reviewed'])}",
    f"reviewed country records: {sum(1 for r in records.values() if r.get('reviewed'))} of {len(records)}",
    f"countries with their own local hello: {sum(1 for c in countries if c['helloIsLocal'])}",
    f"countries with local expressions: {sum(1 for c in countries if c['local'])}",
    f"warnings: {warn_count}",
    f"size: {len(blob.encode()) // 1024} KB",
]
open(os.path.join(SRC, "build-report.txt"), "w", encoding="utf-8").write("\n".join(lines + [""] + report) + "\n")
print("\n".join(lines))
if "-v" in sys.argv:
    print("\n".join(report))
