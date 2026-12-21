"""Workflow: build the phrase data for howdoyousayhello.com.

Two kinds of chains run in waves:
  language batch -> lexicographer writes data-src/languages/<id>.json -> independent reviewer fixes them
  country batch  -> writer makes data-src/countries/<batch>.json      -> independent reviewer fixes it

Each chain is wrapped so one failure never cancels the others. Batches whose
marker file exists are skipped, so the script can be rerun to fill gaps.
"""
import json, os

ROOT = "/Users/gove/.gemini/antigravity/scratch/howdoyousayhello"
SRC = f"{ROOT}/data-src"
master = json.load(open(f"{SRC}/master.json", encoding="utf-8"))
base = json.load(open(f"{SRC}/base-countries.json", encoding="utf-8"))
WAVE = int(args.get("wave", 12)) if isinstance(args, dict) else 12
ONLY = set(args.get("only", [])) if isinstance(args, dict) else set()
FORCE = bool(args.get("force")) if isinstance(args, dict) else False

PHRASES = "\n".join(f'- {p["id"]}: "{p["en"]}"  (group: {p["group"]})' for p in master["phrases"])
ALL_LANGS = ", ".join(f'{l[0]} = {l[1]}' for b in master["language_batches"] for l in b["langs"])
GESTURES = ", ".join(master["gestures"])

RESULT = {
    "type": "object",
    "properties": {
        "files": {"type": "array", "items": {"type": "string"}},
        "notes": {"type": "string"},
    },
    "required": ["files", "notes"],
}

COMMON = f"""
Context: howdoyousayhello.com is a new, beautiful, minimal website that teaches travellers how to say hello
and hold a tiny conversation in every country in the world (197 countries, about 130 languages). The data you
write is shown to real people and read aloud by text to speech, so it has to be right.

Hard rules for every file you write:
- Valid UTF-8 JSON, parseable by python3 json.load. Check it by running python3 before you finish.
- Never use the em dash character (U+2014) anywhere. Use a comma, a colon or a plain hyphen.
- Notes and tips are written in a natural, direct, human voice. No filler, no marketing tone.
- Only create or edit the files named in this task. Do not touch anything else in the project.
"""


def lang_gen_prompt(b):
    langs = "\n".join(f'- id "{l[0]}": {l[1]}  (tier: {l[2]})' for l in b["langs"])
    return f"""Lexicographer: write phrase files for the "{b['batch']}" language batch
{COMMON}
You are a careful linguist and lexicographer. Write one JSON file per language, at
{SRC}/languages/<id>.json, for these languages:
{langs}

The 23 phrases (id: English meaning):
{PHRASES}

File format (example for Japanese, shortened):
{{
  "id": "ja",
  "name": "Japanese",
  "endonym": "日本語",
  "endonym_roman": "Nihongo",
  "bcp47": "ja-JP",
  "script": "Kanji and kana",
  "dir": "ltr",
  "family": "Japonic",
  "speakers": "about 125 million",
  "note": "Politeness is built into the grammar. Add 'sumimasen' before almost any request and you are fine.",
  "confidence": "high",
  "phrases": {{
    "hello": {{"t": "こんにちは", "r": "Konnichiwa", "p": "kohn-NEE-chee-wah", "n": "Daytime hello. In the evening say konbanwa."}},
    "thank_you": {{"t": "ありがとうございます", "r": "Arigatō gozaimasu", "p": "ah-ree-GAH-toh goh-zai-mahss", "n": null}},
    "my_name_is": {{"t": "私の名前は ... です", "r": "Watashi no namae wa ... desu", "p": "wah-TAH-shee noh nah-mah-eh wah ... dess", "n": null}}
  }}
}}

Field rules:
- "t": the phrase exactly as a native speaker writes it in the everyday script of that language, with correct
  diacritics, tone marks and vowel signs. Sentence case. For my_name_is keep " ... " where the name goes.
- "r": a clean standard romanization when the script is not Latin (pinyin with tone marks, Hepburn, Revised
  Romanization, and so on). null when the language is written in Latin script.
- "p": an easy respelling for an English speaker. Hyphens between syllables, the stressed syllable in CAPS
  (for languages without stress, all lowercase). No IPA. Example: "bohn-ZHOOR", "dzyen DOH-brih".
- "n": optional note of at most 90 characters, only when it truly helps: literal meaning ("Peace be upon you"),
  who says which form (men / women), time of day, formality. Otherwise null.
- Pick the most common, natural, polite-neutral form a visitor would say to a stranger such as a waiter or
  shopkeeper. Not slang, not stiff textbook language.
- one_coffee means literally ordering one coffee politely. id_like_this is what you say while pointing at something.
- Language-level fields: "endonym" is the language's own name in its own script; "endonym_roman" is null for Latin
  script; "bcp47" is the best tag for browser speech synthesis (for example "pt-PT", "sw-KE", "ar-SA"); "dir" is
  "ltr" or "rtl"; "speakers" is a rough human figure; "note" (at most 140 characters) is the one thing a visitor
  should know about speaking this language; "confidence" is your honest view of the whole set: "high", "medium" or "low".

Accuracy rules:
- Accuracy beats coverage. If you are not sure a phrase is correct, look it up with web search (use two sources
  when in doubt). If you still cannot confirm it, set that phrase to null. Never invent or guess.
- Tier "full": all 23 phrases are expected, null only where the language truly has no such expression.
- Tier "essential": these are smaller languages. hello, how_are_you, thank_you, goodbye, yes and no must be there
  and verified. Add the rest only where you are confident; null is fine for the others.
- hello, thank_you and goodbye may never be null.

When done, run a python3 check that every file parses and has the fields above, then finish with the list of file
paths you wrote and short notes on anything uncertain.
"""


def lang_review_prompt(b):
    langs = "\n".join(f'- {SRC}/languages/{l[0]}.json  ({l[1]}, tier {l[2]})' for l in b["langs"])
    return f"""Reviewer: check and fix the "{b['batch']}" phrase files
{COMMON}
You are a second, independent linguist. Another writer produced these phrase files and you are the last check
before they are published. Assume there are mistakes and find them.

Files:
{langs}

The 23 phrase ids and their English meanings:
{PHRASES}

For every phrase in every file check:
1. "t" is correct, natural and correctly spelled in the native script (diacritics, tone marks, vowel signs,
   right script, right register for a visitor talking to a stranger). It means what the English says.
2. "r" is a faithful romanization of "t" (or null for Latin-script languages).
3. "p" really sounds like the phrase when read by an English speaker, with hyphens between syllables and the
   stressed syllable in CAPS. No IPA symbols.
4. "n" is true, useful, at most 90 characters, or null.
5. Language-level fields are right (endonym, bcp47, dir, script, family, speakers, note at most 140 characters).

Use web search to verify anything you are not certain about, especially in smaller languages: check at least two
independent sources (phrasebooks, Omniglot, Wiktionary, Peace Corps or university language materials). Fix every
error directly in the file. If a phrase cannot be confirmed, set it to null rather than leave a guess, except
hello, thank_you and goodbye, which must be present and verified. If a tier "full" language is missing phrases
you can confidently supply, add them.

Then set "confidence" honestly ("high", "medium" or "low") and add "reviewed": true at the top level of each file.
Run a python3 check that each file still parses. Finish with the file list and a short note per language on what
you changed and what remains uncertain.
"""


def country_gen_prompt(cb):
    rows = "\n".join(
        f'- {c["code"]}: {c["name"]} (capital {c["capital"]}; languages listed in a reference dataset: '
        f'{", ".join(c["langs_ref"].values()) or "none"})'
        for c in cb["countries"]
    )
    return f"""Country writer: greeting records for batch "{cb['batch']}"
{COMMON}
You are a well-travelled writer who knows how people really greet each other around the world.
Write {SRC}/countries/{cb['batch']}.json: a JSON array with one record for each of these countries:
{rows}

Language ids you may use (the phrase sets for these are being written separately):
{ALL_LANGS}

Record format (example):
{{
  "code": "AT",
  "langs": ["de"],
  "voice": "de-AT",
  "hello": {{"t": "Servus", "r": null, "p": "ZEHR-voos", "n": "Casual hello and goodbye all over Austria.", "lang": "de"}},
  "local": [
    {{"t": "Grüß Gott", "r": null, "p": "groos GOT", "means": "The polite hello in shops and with strangers.", "lang": "de"}}
  ],
  "gesture": "handshake",
  "tip": "Shake hands firmly and look people in the eye. Say Grüß Gott when you walk into a small shop.",
  "tz": "Europe/Vienna"
}}

Field rules:
- "langs": 1 to 3 ids from the list above, in order. The first is the language a visitor should greet people in:
  what people really speak day to day. Add a second or third only when it truly matters on the ground
  (Belgium nl, fr, de; Canada en, fr; Kenya sw, en; Paraguay es, gn; New Zealand en, mi; Nigeria en, ha, yo).
  Where a former colonial language is official but a local language is what people greet in, put the local one
  first if it is widely shared across the country, otherwise put the official one first and the local one second.
- "voice": optional BCP 47 tag for text to speech with the right regional accent (for example "es-MX", "pt-BR",
  "en-AU", "fr-CA"). null if the language's default is fine.
- "hello": null when the first language's standard hello is what you would say there. Give an override object
  only when the country has its own characteristic everyday greeting that people really use ("G'day" in
  Australia, "Kia ora" in New Zealand, "Grüezi" in Switzerland). Same sub-fields as the example: "t" native
  script, "r" romanization or null for Latin script, "p" easy respelling with the stressed syllable in CAPS,
  "n" short note, "lang" the language id.
- "local": 0 to 3 extra expressions that make this country different from others sharing its language: a slang
  hello, the local way to say cheers or thanks, a dialect greeting. Real and current, not invented. "means" says
  what it is and when to use it (at most 90 characters).
- "gesture": the most typical greeting gesture with a stranger, one of: {GESTURES}.
- "tip": one or two short sentences, at most 170 characters, on how greeting actually works there. Concrete and
  specific to the country (how many cheek kisses, which hand, titles, eye contact), not generic travel advice.
- "tz": the IANA time zone of the capital.

Accuracy beats colour. Use web search to check anything you are unsure about. Leave "local" empty rather than
invent. Run a python3 check that the file parses and has one record per country code above, then finish with the
file path and any language you think is missing from the list.
"""


def country_review_prompt(cb):
    codes = ", ".join(c["code"] + " " + c["name"] for c in cb["countries"])
    return f"""Reviewer: check and fix country greeting records "{cb['batch']}"
{COMMON}
You are a second, independent editor with deep knowledge of languages and greeting customs. Review and fix
{SRC}/countries/{cb['batch']}.json, which should hold one record for each of: {codes}.

Language ids that exist: {ALL_LANGS}
Allowed gestures: {GESTURES}

Check each record:
- "langs" (1 to 3 ids from the list) are really the languages a visitor should greet people in, in a sensible order.
- "hello" override (if not null) is a real, current, widely used greeting there, correctly spelled in native
  script, with a faithful romanization "r" (null for Latin script) and a pronunciation "p" that an English speaker
  can read (hyphens, stressed syllable in CAPS). Remove overrides that are just the standard hello.
- "local" expressions are real, current and correctly spelled; "means" is accurate and at most 90 characters.
- "gesture" fits, "tip" is true, specific, at most 170 characters, and not a stereotype.
- "tz" is the correct IANA zone for the capital; "voice" is a sensible BCP 47 tag or null.
Use web search to verify anything doubtful. Fix problems directly in the file, delete anything you cannot confirm.
Add "reviewed": true to each record. Run a python3 check that the file parses and still has every country code.
Finish with the file path and a short summary of what you changed.
"""


def chunk(lst, n):
    k = max(1, -(-len(lst) // n))
    size = -(-len(lst) // k)
    return [lst[i:i + size] for i in range(0, len(lst), size)]


country_batches = []
for region in ["af", "as", "eu", "na", "sa", "oc"]:
    cs = [c for c in base if c["region"] == region]
    for i, part in enumerate(chunk(cs, 14), 1):
        country_batches.append({"batch": f"{region}-{i}", "countries": part})


async def lang_chain(b):
    name = b["batch"]
    marker = f"{SRC}/languages/.done-{name}"
    if os.path.exists(marker) and not FORCE:
        return {"job": name, "ok": True, "skipped": True}
    try:
        g = await agent(lang_gen_prompt(b), RESULT, role=f"Lexicographer: {name}")
        r = await agent(lang_review_prompt(b), RESULT, role=f"Reviewer: {name}")
        open(marker, "w").write("ok")
        log(f"[lang {name}] reviewed. {r['notes'][:400]}")
        return {"job": name, "ok": True, "gen": g["notes"], "review": r["notes"]}
    except Exception as e:
        log(f"[lang {name}] FAILED: {e}")
        return {"job": name, "ok": False, "error": str(e)}


async def country_chain(cb):
    name = cb["batch"]
    marker = f"{SRC}/countries/.done-{name}"
    if os.path.exists(marker) and not FORCE:
        return {"job": name, "ok": True, "skipped": True}
    try:
        g = await agent(country_gen_prompt(cb), RESULT, role=f"Country writer: {name}")
        r = await agent(country_review_prompt(cb), RESULT, role=f"Country reviewer: {name}")
        open(marker, "w").write("ok")
        log(f"[country {name}] reviewed. {r['notes'][:400]}")
        return {"job": name, "ok": True, "gen": g["notes"], "review": r["notes"]}
    except Exception as e:
        log(f"[country {name}] FAILED: {e}")
        return {"job": name, "ok": False, "error": str(e)}


jobs = [("lang", b) for b in master["language_batches"]] + [("country", cb) for cb in country_batches]
if ONLY:
    jobs = [j for j in jobs if j[1]["batch"] in ONLY]
# interleave so every wave mixes language and country work
jobs.sort(key=lambda j: (j[1]["batch"][-1], j[1]["batch"]))


async def run(job):
    kind, payload = job
    return await (lang_chain(payload) if kind == "lang" else country_chain(payload))


phase("Phrase data")
log(f"{len(jobs)} jobs in waves of {WAVE}")
results = []
for i in range(0, len(jobs), WAVE):
    wave = jobs[i:i + WAVE]
    log(f"Wave {i // WAVE + 1}: " + ", ".join(j[1]["batch"] for j in wave))
    results += await parallel(wave, run)

json.dump(results, open(f"{SRC}/workflow-report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
failed = [r["job"] for r in results if not r["ok"]]
print(f"done: {sum(1 for r in results if r['ok'])} ok, {len(failed)} failed: {failed}")
