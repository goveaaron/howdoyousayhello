#!/usr/bin/env python3
"""Turn the compact phrase source in data-src/compact/*.txt into the JSON files build_data.py reads.

The compact files were written by the main agent after the agent quota ran out, so everything
imported here is marked "reviewed": false and "source": "main-agent".

Format, one record per line, fields split by |

  # comment
  =id|name|endonym|endonym_roman|bcp47|script|dir|family|speakers|confidence|note     a language
  ~hr                                   copy every phrase from language hr (then override below)
  code|text|pronunciation|note          a phrase, when the script field starts with "Latin"
  code|text|romanization|pronunciation|note      a phrase in any other script
  -code                                 drop a copied phrase

  @CC|lang,lang|voice|gesture|tz|tip    a country
  !text|roman|pron|note|lang            its own hello
  +text|roman|pron|means|lang           a local expression
"""
import glob, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data-src")
CODES = {"h": "hello", "gm": "good_morning", "hay": "how_are_you", "mn": "my_name_is", "ntm": "nice_to_meet_you",
         "bye": "goodbye", "pls": "please", "ty": "thank_you", "yw": "youre_welcome", "exc": "excuse_me",
         "sry": "sorry", "like": "id_like_this", "cof": "one_coffee", "bill": "the_bill", "much": "how_much",
         "del": "delicious", "chr": "cheers", "yes": "yes", "no": "no", "eng": "speak_english",
         "und": "dont_understand", "wc": "where_toilet", "help": "help"}

langs, countries, problems = {}, {}, []
cur_lang = cur_country = None


def f(parts, i):
    v = parts[i].strip() if i < len(parts) else ""
    return v or None


for path in sorted(glob.glob(os.path.join(SRC, "compact", "*.txt"))):
    for n, raw in enumerate(open(path, encoding="utf-8"), 1):
        line = raw.rstrip("\n")
        where = f"{os.path.basename(path)}:{n}"
        if not line.strip() or line.startswith("#"):
            continue
        if "\u2014" in line:
            problems.append(f"{where}: em dash")
        head, body = line[0], line[1:]
        p = body.split("|")
        if head == "=":
            if len(p) != 11:
                problems.append(f"{where}: language header has {len(p)} fields, wants 11")
                cur_lang = None
                continue
            cur_country = None
            cur_lang = {"id": p[0], "name": p[1], "endonym": p[2], "endonym_roman": f(p, 3), "bcp47": p[4],
                        "script": p[5], "dir": p[6], "family": p[7], "speakers": p[8], "confidence": p[9],
                        "note": p[10], "reviewed": False, "source": "main-agent", "phrases": {}}
            langs[p[0]] = cur_lang
        elif head == "~" and cur_lang:
            src = langs.get(body.strip())
            if not src:
                problems.append(f"{where}: cannot copy from {body}")
            else:
                cur_lang["phrases"] = {k: dict(v) for k, v in src["phrases"].items()}
        elif head == "-" and cur_lang:
            cur_lang["phrases"].pop(CODES.get(body.strip(), body.strip()), None)
        elif head == "@":
            if len(p) != 6:
                problems.append(f"{where}: country header has {len(p)} fields, wants 6")
                cur_country = None
                continue
            cur_lang = None
            cur_country = {"code": p[0], "langs": [x.strip() for x in p[1].split(",") if x.strip()], "voice": f(p, 2),
                           "hello": None, "local": [], "gesture": p[3], "tip": p[4 + 1], "tz": p[4],
                           "reviewed": False, "source": "main-agent"}
            countries[p[0]] = cur_country
        elif head == "!" and cur_country:
            if len(p) != 5:
                problems.append(f"{where}: hello wants 5 fields, has {len(p)}")
                continue
            cur_country["hello"] = {"t": p[0], "r": f(p, 1), "p": f(p, 2), "n": f(p, 3), "lang": p[4]}
        elif head == "+" and cur_country:
            if len(p) != 5:
                problems.append(f"{where}: local wants 5 fields, has {len(p)}")
                continue
            cur_country["local"].append({"t": p[0], "r": f(p, 1), "p": f(p, 2), "means": f(p, 3), "lang": p[4]})
        elif cur_lang is not None:
            p = line.split("|")
            code = CODES.get(p[0].strip())
            latin = cur_lang["script"].startswith("Latin")
            want = (3, 4) if latin else (4, 5)
            if not code or len(p) not in want:
                problems.append(f"{where}: bad phrase line ({len(p)} fields): {line[:60]}")
                continue
            if latin:
                cur_lang["phrases"][code] = {"t": p[1].strip(), "r": None, "p": f(p, 2), "n": f(p, 3)}
            else:
                cur_lang["phrases"][code] = {"t": p[1].strip(), "r": f(p, 2), "p": f(p, 3), "n": f(p, 4)}
        else:
            problems.append(f"{where}: line outside any record: {line[:60]}")

kept = 0
for lid, lang in langs.items():
    out = os.path.join(SRC, "languages", lid + ".json")
    if os.path.exists(out):
        old = json.load(open(out, encoding="utf-8"))
        if old.get("source") != "main-agent":
            kept += 1          # an agent-written file wins over the compact source
            continue
    json.dump(lang, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if countries:
    json.dump(list(countries.values()), open(os.path.join(SRC, "countries", "main-agent.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
print(f"{len(langs)} languages ({kept} skipped: agent file exists), {len(countries)} countries, "
      f"{sum(len(l['phrases']) for l in langs.values())} phrases, {len(problems)} problems")
for pr in problems[:40]:
    print("  " + pr)
sys.exit(1 if problems else 0)
