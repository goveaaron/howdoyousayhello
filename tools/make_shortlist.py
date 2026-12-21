#!/usr/bin/env python3
"""Assemble design/concepts-30.json, design/scores.json and design/shortlist.json.

Five lenses came from designer agents (map, play, time, voice, object). The sixth designer (type) and the
three-juror panel never ran because the agent quota was exhausted, so the five type concepts, the scores
and the final choice below were made by the main agent acting as creative director."""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "design")

TYPE = [
 {"id": "type-mother-tongue", "name": "Mother Tongue", "tagline": "A world map woven entirely out of hellos.",
  "summary": "There are no borders and no colours, only text. Every country's shape is filled with its own hello, repeated in its own script, so Japan is a small cloud of こんにちは and the Arab world is one long band of calligraphy. From a distance it is a grey typographic map. Move closer and it becomes readable.",
  "map_form": "A flat Equal Earth map on white where each country is a clipping mask filled with rows of its hello in its own script, set small and tight like woven cloth. Oceans are blank paper. Tiny countries are a single word set at their position.",
  "core_interaction": "Move over the map and the country under the pointer turns red and its texture swells into one large readable word. Click and the map zooms until that country's weave fills the left of the screen and the phrases set themselves in a column beside it. Scroll or pinch to zoom, drag to pan.",
  "first_five_seconds": "The whole world in grey text. One country is already red and enlarged in a lens, with its hello, romanization and pronunciation in a caption line, like the key of a printed map. Every four seconds the lens moves to another country.",
  "country_view": "A Swiss-style column: country name small in caps, the hello huge, romanization and pronunciation in a two-column grid, then the phrase groups as a ruled table. The country's own shape, woven from its word, stays beside it.",
  "go_deeper": "The ruled table lists all phrases by group. Tapping a row says it and sets that phrase as the new weave of the country, so the map itself changes to thank you or goodbye.",
  "voice": "A red bar along the bottom edge is the microphone. While it listens the bar breathes with your voice and your words are typeset live in it. Say a country and the map travels there; say a phrase and the country is rewoven with it. Hands-off, the lens walks the map by itself and reads each hello aloud.",
  "visual_language": "White #FFFFFF, ink #111111, one red #E10600, grey text #9A9A9A. Archivo for Latin at heavy weights, system fonts for every other script. Hairline rules, a 12-column grid, generous white space.",
  "motion_and_sound": "Zooms ease with a long cubic curve. The red country cross-fades its weave. No sound except speech.",
  "mobile": "The map fills the top half and pans with one finger; the column sits beneath as a sheet that slides up.",
  "signature_moment": "Zooming from a grey smudge into a country and realising the smudge was its hello, written a thousand times.",
  "tech_approach": "Canvas 2D with d3-geo. Each country is drawn by clipping to its path and filling rows of text; the world layer is cached to an offscreen canvas and redrawn at rest after a zoom.",
  "risks": "Clipped text for 197 countries is heavy to draw, so it must be cached. Very small countries need the single-word fallback."},
 {"id": "type-specimen", "name": "Specimen", "tagline": "One word, set as large as your screen allows.",
  "summary": "The site is a type specimen sheet for the word hello. One greeting fills the window edge to edge, fitted like a poster, and everything else is the small print of a foundry catalogue.",
  "map_form": "A locator stamp in the corner: a 72 by 36 dot-matrix world with one lit dot, like the map on the back of a luggage label. Tapping it opens the full dot world to pick from.",
  "core_interaction": "Scroll, swipe or press an arrow and the word is reset in the next country's hello, refitted to the window. Moving the pointer changes weight and width through a variable font.",
  "first_five_seconds": "A single enormous word, already there, with three lines of specimen small print: country, pronunciation, language.",
  "country_view": "The specimen sheet continues downward as waterfall sizes: thank you at 96 point, goodbye at 72, and so on down to the tip in 12 point.",
  "go_deeper": "Each waterfall line is tappable and can be promoted to the giant slot.",
  "voice": "The baseline under the giant word is the microphone: it wobbles like a plucked string with your voice, and your words appear as small print along it.",
  "visual_language": "Off-white #F4F1EA, black #0B0B0B, signal orange #FF4F00. A variable grotesque for Latin, system fonts elsewhere.",
  "motion_and_sound": "Letters refit with a quick squash, like metal type being locked up.",
  "mobile": "Portrait fitting stacks long hellos on two lines.",
  "signature_moment": "Seeing an unfamiliar script at 400 point and wanting to trace it with a finger.",
  "tech_approach": "DOM text with a binary-search fit function and a variable font.",
  "risks": "Variable axes exist for Latin only, so other scripts get a simpler treatment. The map is small."},
 {"id": "type-stanza", "name": "Stanza", "tagline": "Read the world like a poem, line by line of latitude.",
  "summary": "The world map is typeset as eighteen lines of verse. Each line is a band of latitude and holds the hellos of the countries in it, west to east, so reading left to right crosses the planet and reading down goes from the Arctic to the Cape.",
  "map_form": "Eighteen centred lines of running text. Word spacing follows longitude, so gaps appear where the oceans are and the continents show up as clusters of words.",
  "core_interaction": "Run the pointer along a line and each hello lights up and whispers. Click one and the line opens like a footnote to show that country's phrases.",
  "first_five_seconds": "A page of verse that is somehow also a map, with one word lit and annotated in the margin.",
  "country_view": "A marginal note in the manner of an annotated edition: the hello, how to say it, the tip, then the other phrases as numbered footnotes.",
  "go_deeper": "Footnotes expand in place. A second reading mode sets the whole page in thank you or goodbye.",
  "voice": "A margin mark shows listening. What you say is typeset in italics at the foot of the page, and the matching word is underlined in red pencil.",
  "visual_language": "Book paper #FBF8F1, ink #1B1B1B, red pencil #C8102E. Newsreader for Latin text, system serif fallbacks.",
  "motion_and_sound": "Quiet. Underlines draw themselves, footnotes unfold.",
  "mobile": "Lines wrap, so the map reading weakens. It becomes a scrolling poem with a mini-map.",
  "signature_moment": "Noticing the gap in line seven is the Atlantic.",
  "tech_approach": "DOM spans positioned by longitude within flex rows.",
  "risks": "Crowded bands (Europe, West Africa) need careful collision handling. Weak on phones."},
 {"id": "type-gazetteer", "name": "Gazetteer", "tagline": "The index at the back of the atlas, come alive.",
  "summary": "An atlas index in huge condensed type: 197 rows, country on the left, hello on the right, grid reference in between. The map sits behind the list as a watermark, and a crosshair finds each row's place on it.",
  "map_form": "A faint lettered and numbered atlas grid behind the list. Each row carries a grid reference such as H4, and hovering a row slides a crosshair to that square.",
  "core_interaction": "Scroll the index. Rows skew with scroll speed and the one at the reading line expands and speaks. Type a letter to jump.",
  "first_five_seconds": "A wall of country names and hellos already scrolling slowly, one row open.",
  "country_view": "The open row grows into a full entry, dictionary style: headword, pronunciation, senses.",
  "go_deeper": "Entries have sub-entries for each phrase group.",
  "voice": "The reading line is the microphone. It thickens with your voice, and saying a country scrolls the index to it at speed.",
  "visual_language": "Atlas cream #F3EEDC, navy #14213D, index red #B5121B. Barlow Condensed and a book serif.",
  "motion_and_sound": "Fast scroll with inertia and a soft tick per row, like riffling pages.",
  "mobile": "Works naturally as a list.",
  "signature_moment": "Saying a country and watching 197 rows fly past to land on it.",
  "tech_approach": "Virtualised DOM list and an SVG watermark map.",
  "risks": "It is a list first and a map second."},
 {"id": "type-syllables", "name": "Syllables", "tagline": "Hello, one syllable at a time, in time with the voice.",
  "summary": "Every hello is broken into the syllables of its pronunciation and set as large blocks that light up in rhythm as it is spoken, karaoke for a single word. Your own attempt lights them again.",
  "map_form": "A globe built from two-letter country codes set in monospace at their positions, turning slowly behind the syllables.",
  "core_interaction": "Tap a syllable to hear it alone. Drag across them to scrub the word at your own speed. Spin the code globe to change country.",
  "first_five_seconds": "kohn NEE chee wah in four blocks, the second one taller, pulsing in order.",
  "country_view": "Phrases stack as rows of syllable blocks, stressed syllables taller.",
  "go_deeper": "A slower mode stretches the blocks, and a rhythm mode loops the phrase to a soft click.",
  "voice": "Your voice fills the blocks from left to right like a level meter as you repeat the word, and a match percentage sets in the last block.",
  "visual_language": "Black #000000, white, acid yellow #E6FF00. Space Grotesk and Space Mono.",
  "motion_and_sound": "Blocks pop on the beat. A click track is optional.",
  "mobile": "Blocks wrap to two rows and thumb scrubbing works well.",
  "signature_moment": "Scrubbing a word slowly with your finger and hearing it stretch.",
  "tech_approach": "Syllables from the pronunciation field split on hyphens and spaces. Speech synthesis boundary events where available, timed estimates otherwise.",
  "risks": "Per-syllable audio is not really possible with browser speech, so scrubbing would have to be faked."},
]
for c in TYPE:
    c["lens"] = "type"
json.dump(TYPE, open(os.path.join(D, "ideas/type.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

concepts = []
for lens in ("map", "type", "play", "voice", "time", "object"):
    for c in json.load(open(os.path.join(D, f"ideas/{lens}.json"), encoding="utf-8")):
        c["lens"] = lens
        c["by"] = "main agent" if lens == "type" else "designer agent"
        concepts.append(c)
json.dump(concepts, open(os.path.join(D, "concepts-30.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
ids = {c["id"] for c in concepts}

# beauty, fun, immediacy, feasibility, originality, voice (each out of 10), and one line of reasoning
S = {
 "play-spin-stop": (8, 10, 9, 8, 6, 8, "The globe everyone hopes for, turned into a game of chance. Spinning is irresistible."),
 "map-197-keys": (8, 9, 10, 9, 8, 7, "Every country one equal key: Tuvalu as easy as Russia. The most direct of all."),
 "time-meridian": (10, 7, 8, 8, 9, 7, "The most beautiful object in the set. A reason to come back at a different hour."),
 "object-departures-board": (9, 9, 8, 7, 7, 8, "Sound and motion do the teaching. Built as a board of rows so it does not repeat the key grid."),
 "play-next-door": (8, 9, 8, 8, 9, 8, "Borders as a game. Teaches geography and neighbours by accident."),
 "map-murmuration": (9, 9, 8, 7, 8, 7, "The map turning into the word is the single best transition pitched."),
 "voice-your-line": (8, 8, 8, 8, 9, 10, "The only one that is a real conversation. Best answer to 'just speak to it'."),
 "object-world-band-radio": (9, 9, 8, 7, 9, 9, "Tuning through static to a voice is exactly how a foreign hello feels."),
 "voice-first-light": (9, 7, 9, 8, 8, 9, "Good morning, live, wherever it is morning. Calm and hands-off by nature."),
 "type-mother-tongue": (10, 7, 8, 7, 9, 7, "A map made of the words themselves. Poster-quality stills from every zoom level."),
 "map-globe-of-hellos": (9, 8, 9, 8, 6, 7, "Lovely, but two globes is one too many and Spin, Stop, Hello is more fun."),
 "time-first-light": (9, 7, 8, 7, 7, 7, "Overlaps the voice lens First Light, which is the stronger hands-off version."),
 "play-wordfall": (8, 9, 8, 6, 7, 6, "Great toy. Its typographic map overlaps Mother Tongue and the physics is costly."),
 "time-drift": (9, 8, 7, 6, 7, 6, "Beautiful, but the same particles-into-word idea as Murmuration."),
 "play-marble": (8, 9, 7, 6, 9, 5, "Unique in the hand. Tilt permission on phones and weak voice fit keep it out."),
 "voice-breath": (9, 8, 7, 5, 10, 9, "The most poetic idea. Depends on recognising foreign words through an English recogniser."),
 "object-stamped-passport": (8, 8, 7, 7, 6, 8, "Collecting is a strong hook; could be added to any winner as a layer."),
 "play-sheet-of-197": (8, 8, 8, 7, 7, 7, "Charming, but another tile grid, and 197 Keys is more immediate."),
 "time-night-walk": (8, 7, 7, 8, 6, 7, "Close to Next Door, which has the better interaction."),
 "time-meanwhile": (8, 7, 7, 6, 8, 6, "Pretty skies, but the hello is a step removed."),
 "map-one-line": (8, 7, 7, 6, 8, 6, "Elegant drawing. Linear order makes 197 countries slow to reach."),
 "map-from-here": (8, 8, 7, 7, 8, 6, "Strong idea. Its radial form overlaps Meridian."),
 "voice-shape-of-hello": (8, 7, 6, 5, 8, 8, "Pitch contour tracing needs audio analysis that browsers do not give reliably."),
 "voice-nice-to-meet-you": (7, 8, 6, 7, 8, 8, "Fun pairing game, but it needs two choices before the first hello."),
 "object-window-seat": (8, 7, 6, 6, 7, 7, "Atmospheric, slow to reach a given country."),
 "object-that-way-compass": (7, 8, 6, 5, 8, 6, "Depends on compass sensors that desktops lack."),
 "type-specimen": (9, 6, 9, 9, 6, 6, "Striking, but the map is reduced to a stamp."),
 "type-stanza": (8, 6, 7, 6, 9, 5, "A lovely idea that falls apart on a phone."),
 "type-gazetteer": (7, 7, 8, 9, 6, 7, "Useful, but a list first and a map second."),
 "type-syllables": (7, 8, 8, 5, 8, 8, "Per-syllable audio cannot be done honestly with browser speech."),
}
assert set(S) == ids, (set(S) ^ ids)
scores = []
for cid, (b, f, i, fe, o, v, why) in S.items():
    scores.append({"id": cid, "beauty": b, "fun": f, "immediacy": i, "feasibility": fe, "originality": o, "voice": v,
                   "total": b + f + i + fe + o + v, "comment": why})
scores.sort(key=lambda s: -s["total"])
json.dump(scores, open(os.path.join(D, "scores.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

SHORT = [
 ("01", "spin-stop-hello", "play-spin-stop", "Spin, Stop, Hello", "Spin the globe. Wherever it stops, say hello.",
  ["globe", "momentum", "chance"], "A big globe on cobalt blue with a coral needle; flick to spin, it ticks and settles on a country.",
  "Draw the globe with solid cream land on cobalt rather than thousands of dots, so it spins at 60 frames a second. Keep the needle, the ratchet tick and the settle."),
 ("02", "197-keys", "map-197-keys", "197 Keys", "The world as a keyboard. Every country is one key.",
  ["tile map", "keyboard", "equal size"], "A putty-coloured keyboard of 197 keycaps arranged as the world, in mono type with soft region colours.",
  "Compute the key layout from real positions so the world stays legible. Keys must press, click and pop up a preview like a phone keyboard. Typing two letters presses that country's key."),
 ("03", "meridian", "time-meridian", "Meridian", "The world is a clock face. One red hand says hello.",
  ["polar map", "real time", "clock"], "An ivory dial with hairline continents seen from above the pole, a 24-hour ring and one vermilion hand.",
  "The map turns with the real hour. Sweep the hand to pick a country. Morning countries get good morning. Serif numerals, extreme restraint."),
 ("04", "departures", "object-departures-board", "Departures", "A split-flap board of hellos that clatters and answers back.",
  ["split-flap", "sound", "airport"], "A black departure board with off-white flaps and amber lights; rows flip to spell each hello.",
  "Build it as a board of rows (destination, hello, how to say it) with a small route map of arcs, not as a grid of country tiles, so it does not repeat 197 Keys. The flap clatter is synthesised."),
 ("05", "next-door", "play-next-door", "Next Door", "Every border is one hello away. Hop across.",
  ["borders", "constellation", "walk"], "A deep green night with 197 beads joined by threads wherever two countries touch; your bead glows yellow.",
  "No coastlines: the continents appear from the borders alone. Drag your bead towards a neighbour and let go to sling across, or tap. Islands hang on dotted sea threads to their nearest country."),
 ("06", "murmuration", "map-murmuration", "Murmuration", "Thousands of dots draw the world, then fly into a word.",
  ["particles", "dot matrix", "morph"], "Pale paper with a world of ink dots that scatter from the pointer and reform as the hello in any script.",
  "Dots must really travel from the map to the letterforms and back. Sample the word from an offscreen canvas so every script works. The chosen country's dots glow ember."),
 ("07", "your-line", "voice-your-line", "Your Line", "A short play in every country. The next line is yours.",
  ["conversation", "role-play", "voice first"], "A cream script page in typewriter type with stage directions; a tiny globe sits where the full stop would be.",
  "Three scenes per country (Meeting, At the cafe, Leaving) built only from phrases the language really has. The site reads the other part; your line waits for you to say it or tap it."),
 ("08", "world-band", "object-world-band-radio", "World Band", "Turn the dial until a hello surfaces from the static.",
  ["radio", "tuning", "static"], "A dark shortwave radio with a glowing amber tuning band that runs west to east across the world.",
  "The band is the map: a strip of the world by longitude with stations at each country. Dragging the dial tunes through synthesised static, and a hello locks in when you land on a station."),
 ("09", "first-light", "voice-first-light", "First Light", "The sun is always rising somewhere. Hear who it is waking.",
  ["day and night", "live", "calm"], "A flat world split by the real edge of night: warm paper in daylight, deep indigo in the dark, a peach line of dawn.",
  "Open on the country where the sun is rising right now and say good morning there. Dragging the dawn line moves time. Left alone it follows the sunrise west, country by country."),
 ("10", "mother-tongue", "type-mother-tongue", "Mother Tongue", "A world map woven entirely out of hellos.",
  ["typography", "scripts", "zoom"], "Black text on white: every country's shape filled with its own hello in its own script, one red accent.",
  "Swiss restraint. The weave must be real text clipped to each country, cached for speed. Choosing a phrase re-weaves the country with that phrase."),
]
short = []
for n, slug, cid, name, tagline, tags, look, direction in SHORT:
    assert cid in ids, cid
    short.append({"n": n, "slug": slug, "concept": cid, "name": name, "tagline": tagline, "tags": tags, "look": look, "direction": direction})
# Number 11 did not come out of the thirty: it was built from the owner's own description after seeing the ten.
short.append({"n": "11", "slug": "say-it-back", "concept": "owner-say-it-back", "name": "Say It Back",
              "tagline": "One country, one colour. It says it, you say it back, and only then it moves on.",
              "tags": ["your brief", "call and response", "70 languages"], "featured": True,
              "look": "One flat colour per country, huge white letters A to Z along the top, top-right globe picker for 70 visitor languages, and an optional flat 2D world map.",
              "direction": "Built from the owner's description: full screen, flat, bold white type on a single colour that changes with every country. Countries scroll sideways in alphabetical order; phrases run down the page and move on once it hears you say each one. Updated with a 70-language 'I speak' picker, a full-screen flat 2D world map overlay, and a two-note finish chime."})
json.dump(short, open(os.path.join(D, "shortlist.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(concepts), "concepts,", len(scores), "scored,", len(short), "shortlisted")
for s in scores[:12]:
    print(s["total"], s["id"])
