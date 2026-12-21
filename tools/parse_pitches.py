#!/usr/bin/env python3
"""Turn the two pitch documents whose designers ran out of quota before returning structured data
(design/ideas/voice.md and object.md) into the same JSON shape as the other lenses."""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP = {"the idea": "summary", "summary": "summary", "the map": "map_form", "map form": "map_form",
       "what you do": "core_interaction", "core interaction": "core_interaction",
       "first five seconds": "first_five_seconds", "a country": "country_view", "country view": "country_view",
       "going deeper": "go_deeper", "go deeper": "go_deeper", "speaking to it": "voice", "voice": "voice",
       "look": "visual_language", "visual language": "visual_language", "motion and sound": "motion_and_sound",
       "on a phone": "mobile", "mobile": "mobile", "the moment people share": "signature_moment",
       "signature moment": "signature_moment", "build": "tech_approach", "tech approach": "tech_approach",
       "risks": "risks", "tagline": "tagline", "id": "id"}

for lens in ("voice", "object"):
    md = open(os.path.join(ROOT, f"design/ideas/{lens}.md"), encoding="utf-8").read()
    parts = re.split(r"\n## (\d)\. ", md)
    out = []
    for i in range(1, len(parts), 2):
        body = parts[i + 1].split("\n## ")[0]
        c = {"name": body.split("\n")[0].strip(), "lens": lens}
        slug = re.search(r"`([a-z0-9-]+)`", body)
        if slug:
            c["id"] = slug.group(1)
        tag = re.search(r"\n\*([^*\n]+)\*\s*\n", body)
        if tag:
            c["tagline"] = tag.group(1).strip()
        chunks = re.split(r"\n\*\*([^*\n]+?)\*\*", "\n" + body)
        for k in range(1, len(chunks), 2):
            label = chunks[k].strip().rstrip(".:").lower()
            text = chunks[k + 1].strip().lstrip(":. ").strip()
            field = MAP.get(label)
            if not field:
                continue
            text = re.sub(r"\s*\n\s*", " ", text).strip().strip("`")
            if field in ("id", "tagline"):
                text = text.strip("`* ")
            c[field] = (c[field] + " " + text) if field in c and field not in ("id", "tagline") else text
        out.append(c)
    json.dump(out, open(os.path.join(ROOT, f"design/ideas/{lens}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for c in out:
        missing = [f for f in set(MAP.values()) if not c.get(f)]
        print(lens, "|", c.get("id"), "|", c["name"], "|", c.get("tagline"), "| missing:", missing)
