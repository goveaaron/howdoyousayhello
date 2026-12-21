"""Workflow: design phase for howdoyousayhello.com.

Six designers, each working through a different lens, pitch five concepts apiece (30 in total).
Three jurors with different priorities then score all 30. Everything is written to design/.
"""
import json, os

ROOT = "/Users/gove/.gemini/antigravity/scratch/howdoyousayhello"
OUT = f"{ROOT}/design"

BRIEF = """THE BRIEF, in the owner's words:
"I've just bought the domain howdoyousayhello.com. I'd like an amazing, beautiful, minimal site which just shows
you how to say hello in every country. It's got a map and you can do basic conversation in any country: how to
say hello, how to order something, how to say thank you, how to say goodbye. Just the few standard sayings, and
maybe you can get a little bit deeper. What I really want is a top-tier beautiful website that is beautifully
fun to interact with. You click onto the website and just immediately start learning how to say hello in these
different countries."
And a follow-up from the owner: "Make sure that you can speak to the website too, that's a pretty key element.
It can be fairly hands-off and you can just speak to it."

What every concept must deliver:
- Zero friction. Within five seconds of landing, with no sign-up, no intro screen and no instructions, the
  visitor is already learning a hello.
- A map of the world in some form is part of the experience. It can be literal or radically abstracted, but
  geography must stay legible and all 197 countries must be reachable.
- For any country: hello first, then a small set of everyday phrases (thank you, please, goodbye, ordering,
  getting by) with native script, romanization and an easy pronunciation, and the option to go a little deeper.
- You can speak to it, and this is a key element, not an extra. After one tap to allow the microphone, the
  whole site can be used hands-off just by talking: "Japan", "how do you say thank you in Brazil?", "next",
  "again", "slower", "surprise me". The site answers out loud in the right language and moves on its own.
  Listening must be visible and beautiful (the visitor always knows whether it hears them and what it heard),
  and every concept must say how its hands-off mode feels. Touch and mouse still do everything, for people who
  say no to the microphone or use a browser without speech recognition.
- Minimal, beautiful, and fun to touch. One signature interaction that people want to show a friend.
- Works on a laptop and on a phone.

Data every concept can rely on (it is being produced now):
- 197 countries: name, ISO code, region, subregion, capital, latitude and longitude, land neighbours, time zone,
  flag emoji, typical greeting gesture (handshake, bow, wai, namaste, cheek kiss, hand on heart, hongi, nod,
  wave, hug, salaam), a one-line etiquette tip, the country's own headline hello ("G'day", "Servus", "Kia ora"),
  and up to three local expressions.
- About 130 languages, each with 23 phrases in four groups: Greetings (hello, good morning, how are you, my name
  is, nice to meet you, goodbye), Manners (please, thank you, you're welcome, excuse me, sorry), Ordering (I'd
  like this, one coffee please, the bill please, how much is it, delicious, cheers), Getting by (yes, no, do you
  speak English, I don't understand, where is the toilet, help). Each phrase has native script text, a
  romanization, an easy pronunciation respelling, and sometimes a note or literal meaning ("Peace be upon you").
  Languages also carry their own name in their own script, script name, text direction, family and a one-line tip.
- Audio out through the browser's speech synthesis wherever the device has a voice for the language, plus an
  English narrator voice for hands-off mode ("In Japan, hello is ... konnichiwa").
- Audio in through the browser's speech recognition, wrapped by a shared helper that is already being built: it
  listens continuously, shows live words as they are heard, and turns speech into intents (go to a country by
  name or capital, say a given phrase, a language by name, a region, next, back, again, slower, stop, surprise
  me, teach me everything, let me try). It pauses itself while the site is talking so it never hears itself. It
  can also listen in the target language and score the visitor's own attempt at a phrase ("my turn").
- World map geometry as GeoJSON and TopoJSON at two resolutions, plus a dot position for tiny countries.

Technical frame: a static site with no build step and no backend. HTML, CSS and vanilla JavaScript (ES modules
are fine). Libraries may be loaded from a CDN or vendored (d3-geo, three.js, GSAP and similar). Canvas, SVG and
WebGL are all fine. One developer agent builds each concept in a few hours, so it must be feasible, and it
should still be ambitious.
"""

LENSES = [
    ("map", "The map is the interface",
     "Cartography leads. Every concept reinvents what the world map is and how you move through it: the form of "
     "the map itself (globe, unusual projection, tile grid, dot matrix, cartogram, a single drawn line, and so "
     "on) must be different in each of your five concepts, and the map must be the thing you play with."),
    ("type", "Type is the interface",
     "Typography leads. The world's scripts and the words themselves are the visual material: Swiss and editorial "
     "minimalism, huge letterforms, grids, typographic maps, kinetic type. Each of your five concepts uses type "
     "and the map in a different way."),
    ("play", "Play",
     "Toys and games lead. Physics, collecting, tiny quests, surprise, things that bounce, snap, spin or stick. "
     "Delight in every tap, while staying minimal and beautiful rather than childish. Each concept is a "
     "different kind of toy or game."),
    ("voice", "Voice and conversation",
     "Speaking and listening lead. These are the concepts you could use with your hands in your pockets: you "
     "talk, the site talks back. Call and response, tiny role-play scenes (ordering a coffee, meeting someone), "
     "repeat-after-me with the site judging your attempt, rhythm, hearing the world say hello. Each concept "
     "makes conversation feel different, and each still has a map."),
    ("time", "Time, light and atmosphere",
     "Real time and ambience lead. Day and night, the sunrise line sweeping around the planet, who is awake "
     "right now, seasons, weather, generative art, calm and slow beauty. Each concept builds a different mood "
     "and a different reason to come back."),
    ("object", "Objects and rituals of travel",
     "Metaphor leads. The physical culture of travel becomes the interface: departure boards, passports and "
     "stamps, postcards, pocket phrasebooks, tickets, luggage tags, train windows, radios, paper maps. Each "
     "concept commits fully to one object and makes it feel real, tactile and minimal."),
]

CONCEPT = {
    "type": "object",
    "properties": {
        "id": {"type": "string", "description": "short kebab-case slug, unique to this concept"},
        "name": {"type": "string"},
        "tagline": {"type": "string", "description": "at most 12 words"},
        "summary": {"type": "string", "description": "two or three sentences: what it is and why it is special"},
        "map_form": {"type": "string", "description": "exactly what form the world map takes"},
        "core_interaction": {"type": "string", "description": "the main thing you do with your hand"},
        "first_five_seconds": {"type": "string", "description": "what a first-time visitor sees and learns immediately"},
        "country_view": {"type": "string", "description": "how hello and the other phrases appear for a chosen country"},
        "go_deeper": {"type": "string", "description": "how the visitor gets beyond hello"},
        "visual_language": {"type": "string", "description": "palette with hex values, typefaces, texture, layout"},
        "voice": {"type": "string", "description": "how speaking to it works here: what you say, how the site shows it is listening and what it heard, how it answers, and what the hands-off mode feels like"},
        "motion_and_sound": {"type": "string"},
        "mobile": {"type": "string"},
        "signature_moment": {"type": "string", "description": "the one thing people will show a friend"},
        "tech_approach": {"type": "string"},
        "risks": {"type": "string"},
    },
    "required": ["id", "name", "tagline", "summary", "map_form", "core_interaction", "first_five_seconds",
                 "country_view", "go_deeper", "voice", "visual_language", "motion_and_sound", "mobile",
                 "signature_moment", "tech_approach", "risks"],
}
CONCEPTS = {"type": "array", "items": CONCEPT, "minItems": 5, "maxItems": 5}


def designer_prompt(key, title, lens):
    return f"""Concept designer: lens "{title}"

You are the creative director of an award-winning digital studio, pitching concepts for a new website. Your work
is known for restraint, craft and one unforgettable interaction per project.

{BRIEF}
YOUR LENS: {title}. {lens}

Produce exactly five concepts through this lens. They must be genuinely different from one another: a different
map form, a different core interaction and a different visual language each time, not five skins of one idea.
Avoid the obvious default (a flat coloured map with a side panel of cards) unless you turn it into something
exceptional. Be specific and opinionated like a real pitch: exact colours as hex values, exact typefaces (Google
Fonts or system fonts), what moves and how, what the first five seconds look like, what a tap does, how it works
on a phone, what the visitor says out loud and how the design shows it is listening. Voice should feel native to
each concept, not a microphone button stuck in a corner. Think about how non-Latin scripts and right-to-left text will look in your design. Minimal does not
mean empty: it means every element earns its place.

Write the five concepts as a readable pitch document to {OUT}/ideas/{key}.md (one section per concept), and
return the same five concepts as structured data. Prefix each id with "{key}-". Never use the em dash character
(U+2014) in anything you write; use commas, colons or plain hyphens. Write in a natural, direct, human voice.
"""


SCORES = {
    "type": "object",
    "properties": {
        "scores": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "beauty": {"type": "integer"},
                    "fun": {"type": "integer"},
                    "immediacy": {"type": "integer"},
                    "feasibility": {"type": "integer"},
                    "originality": {"type": "integer"},
                    "voice": {"type": "integer"},
                    "comment": {"type": "string"},
                },
                "required": ["id", "beauty", "fun", "immediacy", "feasibility", "originality", "voice", "comment"],
            },
        },
        "top10": {"type": "array", "items": {"type": "string"}, "description": "your ten picks, best first, chosen to be distinct from each other"},
        "overlaps": {"type": "array", "items": {"type": "string"}, "description": "groups of concept ids that are too similar to both be built, each as one comma separated string"},
        "advice": {"type": "string", "description": "what would make the final ten stronger"},
    },
    "required": ["scores", "top10", "overlaps", "advice"],
}

JURORS = [
    ("craft", "Design juror (beauty and craft)",
     "You have judged the Awwwards, FWA and D&AD digital categories. You care about visual beauty, typographic "
     "craft, restraint and whether the idea would still look fresh in five years."),
    ("product", "Product juror (immediacy and learning)",
     "You lead product at a language-learning company. You care about whether a first-time visitor is learning a "
     "real hello within five seconds, whether the phrases are easy to read, hear and remember, whether all 197 "
     "countries are easy to reach, and whether it works on a phone."),
    ("tech", "Creative technologist juror (fun and feasibility)",
     "You build interactive installations and award-winning web experiences. You care about how good the "
     "signature interaction will feel in the hand, performance at 60 frames per second, and whether one strong "
     "developer can really build it in a few hours as a static site without it feeling half finished."),
]


def juror_prompt(key, title, persona, concepts):
    return f"""{title}

{persona}

{BRIEF}
Thirty concepts have been pitched for this site by six designers. Ten will be built as working demos, and the
owner will compare them side by side, so the ten must each be excellent AND clearly different from each other
(different map form, different interaction, different look and mood).

Score every concept from 1 to 10 on beauty, fun, immediacy (learning within five seconds), feasibility,
originality and voice (how good it would be to use hands-off, just by speaking to it), with one honest sentence of comment each. Then give your top ten in order, chosen so that no two
feel alike, list groups of concepts that overlap too much to both be built, and give your advice for making the
final ten stronger. Be a tough juror: spread your scores, do not give everything 7 or 8.

Also write your scoring as a readable document to {OUT}/jury-{key}.md. Never use the em dash character (U+2014).

THE THIRTY CONCEPTS (JSON):
{json.dumps(concepts, ensure_ascii=False, indent=1)}
"""


async def design(lens):
    key, title, text = lens
    cache = f"{OUT}/ideas/{key}.json"
    if os.path.exists(cache):
        return json.load(open(cache, encoding="utf-8"))
    for attempt in (1, 2):
        try:
            res = await agent(designer_prompt(key, title, text), CONCEPTS, role=f"Designer: {title}")
            for c in res:
                c["lens"] = key
            json.dump(res, open(cache, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            log(f"[{key}] " + " | ".join(c["name"] for c in res))
            return res
        except Exception as e:
            log(f"[{key}] attempt {attempt} failed: {e}")
    return []


async def judge(juror, concepts):
    key, title, persona = juror
    cache = f"{OUT}/jury-{key}.json"
    if os.path.exists(cache):
        return json.load(open(cache, encoding="utf-8"))
    for attempt in (1, 2):
        try:
            res = await agent(juror_prompt(key, title, persona, concepts), SCORES, role=title)
            json.dump(res, open(cache, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            log(f"[jury {key}] top10: {', '.join(res['top10'])}")
            return res
        except Exception as e:
            log(f"[jury {key}] attempt {attempt} failed: {e}")
    return None


phase("Ideation: 6 designers, 30 concepts")
batches = await parallel(LENSES, design)
concepts = [c for b in batches for c in b]
json.dump(concepts, open(f"{OUT}/concepts-30.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
log(f"{len(concepts)} concepts collected")

phase("Jury: 3 jurors score all concepts")
verdicts = await parallel(JURORS, lambda j: judge(j, concepts))

table = {}
for c in concepts:
    table[c["id"]] = {"id": c["id"], "name": c["name"], "lens": c["lens"], "total": 0, "picks": 0, "by": {}}
for (key, _, _), v in zip(JURORS, verdicts):
    if not v:
        continue
    for s in v["scores"]:
        row = table.get(s["id"])
        if not row:
            continue
        t = s["beauty"] + s["fun"] + s["immediacy"] + s["feasibility"] + s["originality"] + s.get("voice", 0)
        row["by"][key] = t
        row["total"] += t
    for cid in v["top10"]:
        if cid in table:
            table[cid]["picks"] += 1
ranked = sorted(table.values(), key=lambda r: (-r["picks"], -r["total"]))
json.dump(ranked, open(f"{OUT}/ranking.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for r in ranked:
    print(f'{r["picks"]} picks  {r["total"]:>3}  {r["id"]:<34} {r["name"]}')
