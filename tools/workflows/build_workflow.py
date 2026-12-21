"""Workflow: turn the ten chosen concepts into ten working sites.

For each concept, one chain:
  art director writes a build-ready spec  ->  developer builds the site  ->
  independent critic reviews it with real screenshots  ->  developer fixes  ->  (second round)

Every stage leaves a file behind, so the script can be stopped and rerun and it picks up where it left off.
One chain failing never stops the others.

Args: {"only": ["01", "04"], "rounds": 2}
"""
import json, os

ROOT = "/Users/gove/.gemini/antigravity/scratch/howdoyousayhello"
A = args if isinstance(args, dict) else {}
ONLY = set(A.get("only", []))
ROUNDS = int(A.get("rounds", 2))
BRIEF = open(f"{ROOT}/design/BRIEF.md", encoding="utf-8").read()
short = json.load(open(f"{ROOT}/design/shortlist.json", encoding="utf-8"))
concepts = {c["id"]: c for c in json.load(open(f"{ROOT}/design/concepts-30.json", encoding="utf-8"))}
for d in ("design/specs", "design/reviews", "concepts", "shots"):
    os.makedirs(f"{ROOT}/{d}", exist_ok=True)

RULES = """House rules (they apply to everything you write: code, comments, copy, documents):
- Never use the em dash character (U+2014). Use commas, colons, parentheses, full stops or a plain hyphen.
- Write copy in a natural, direct, human voice. Short. No marketing fluff, no robotic phrasing.
- Work only inside the folders named in this task. The shared kit in shared/ is read-only.
- Do not start servers or open visible browser windows. The preview server is already running at
  http://127.0.0.1:8420/ (it serves the project root). Use tools/browser.py for headless screenshots and tests.
- Do not ask the user anything: nobody is there to answer. Decide and keep going.
"""


def others(me):
    rows = []
    for s in short:
        if s["n"] == me["n"]:
            continue
        rows.append(f'- {s["n"]} {s["name"]}: {s["look"]}')
    return "\n".join(rows)


def spec_prompt(s):
    c = concepts[s["concept"]]
    return f"""Art director: build-ready design spec for concept {s['n']}, "{s['name']}"

You are the art director of an award-winning digital studio. Thirty concepts were pitched for a new website and
ten were chosen. Each of the ten is now being built as a working demo, and the owner will compare all ten side by
side. Your job is to turn one chosen concept into a spec so precise and so well judged that a developer can build
something beautiful from it without asking a single question.

{BRIEF}
{RULES}
YOUR CONCEPT, as pitched:
{json.dumps(c, ensure_ascii=False, indent=1)}

CREATIVE DIRECTOR'S NOTES for this concept (these override the pitch where they differ):
{s['direction']}

THE OTHER NINE being built. Yours must not look or behave like any of them: different map form, different
palette and typefaces, different signature interaction.
{others(s)}

Read first: {ROOT}/shared/README.md. It documents the data every site gets and exactly how speaking and
listening work (the Hello kit). Design with what is really there.

Write the spec to {ROOT}/design/specs/{s['n']}-{s['slug']}.md with these sections:
1. The idea in one paragraph, and three experience principles.
2. The first five seconds: exactly what is on screen at load with no interaction at all, and what it teaches.
   There is no splash screen, no intro, no modal. A real hello from a real country is already there.
3. Layout at desktop 1440 x 900, laptop 1280 x 720 and phone 390 x 844: regions and sizes, with ASCII sketches.
4. Design tokens: palette (hex values with roles), typography (families from Google Fonts or system fonts,
   weights, sizes, line heights, letter spacing, and the fallback stack that lets about 40 scripts render),
   spacing scale, radii, borders, shadows, motion (durations and easings).
5. The map: its form, projection or construction, rendering technique (SVG, Canvas or WebGL), its states (rest,
   hover, focus, selected, visited), how the 29 tiny countries without a shape are reached, how you move through it.
6. The country view: the content hierarchy, with worked examples for Japan, Egypt, Brazil and Kenya: hello in
   native script, romanization, pronunciation, language, greeting gesture and etiquette tip, phrase groups, local
   expressions, second languages, where to go next.
7. Going deeper: how the 23 phrases are browsed, heard and practised.
8. Voice, a key element: where the microphone lives; exactly how each state looks (idle, listening, hearing with
   live words, speaking, denied, unsupported); what the site says out loud and does for every intent type in the
   README table; the hands-off tour ("teach me everything"); "my turn" practice and how the score is shown; the
   hint that teaches people what they can say. Voice must feel native to this concept, not bolted on.
9. Interaction details: every pointer, touch and keyboard interaction, transitions, micro-interactions, and any
   sound design (synthesised with Web Audio, no audio files).
10. Edge cases: very long phrases, right-to-left scripts, phrases a language lacks, devices with no voice for a
    language, reduced motion, slow devices.
11. What to cut first if time runs short, and the three details that must never be cut because they make it special.
12. An acceptance checklist of 15 to 25 testable lines.

Stay true to the pitched concept and make it better where the pitch was vague or would not work. Keep it
minimal: every element earns its place. Be decisive: give one answer for each decision, not options.
Finish with the path of the spec and a three-sentence summary of the design.
"""


def build_prompt(s):
    folder = f"{ROOT}/concepts/{s['n']}-{s['slug']}"
    url = f"http://127.0.0.1:8420/concepts/{s['n']}-{s['slug']}/"
    return f"""Developer: build concept {s['n']}, "{s['name']}"

You are a senior creative developer, the kind whose work wins site-of-the-day awards: fluent in typography,
motion, Canvas, SVG and WebGL, and allergic to anything that looks unfinished. Build this concept as a real,
polished, working website in {folder}/ (index.html plus the CSS and JS files you need).

{BRIEF}
{RULES}
Read these fully before writing any code:
1. {ROOT}/design/specs/{s['n']}-{s['slug']}.md  The design spec. Follow it closely. Where reality proves the
   spec wrong, do the better thing and write down why.
2. {ROOT}/shared/README.md  The shared kit: data, map shapes, speaking and listening. Read
   {ROOT}/shared/hello.js too if you want the details.

What must be true when you finish:
- It opens at {url} and is teaching a real hello within a second of loading, with no click needed.
- All 197 countries can be reached (map, plus search or list, plus voice), including the 29 tiny ones.
- Every country shows its hello (native script, romanization, pronunciation), language, greeting gesture and
  tip, the available phrases in their groups, local expressions, and a way to switch language where a country
  has more than one.
- Tapping a phrase says it (Hello.speak). The design still looks right when a device has no voice.
- Voice works as the spec describes, using Hello.voice.create: a visible, beautiful listening state, live
  words as they are heard, every intent type handled and answered out loud, a hands-off tour, "my turn"
  practice where Hello.voice.canHear allows, and a hint of what to say. Expose the controller as window.mic so
  it can be tested with mic.simulate('thank you in Brazil').
- The address always reflects the country (index.html#japan) and loading such an address opens that country.
- It works and looks finished at 1440 x 900, 1280 x 720 and on a phone at 390 x 844, with no sideways scroll.
- Keyboard use works (Tab, Enter, Escape, arrows where they make sense), focus is visible, and
  prefers-reduced-motion is respected.
- Native script text carries the right lang and dir attributes and renders properly: check Arabic, Thai,
  Amharic, Georgian, Hindi, Chinese and Korean in screenshots.
- It is fast and smooth. Animate with transforms and opacity or on a canvas; nothing janky.
- There is a proper title, meta description, an inline SVG favicon, and a small "howdoyousayhello.com" mark.
- No JavaScript errors or failed requests (tools/browser.py reports them). No em dashes anywhere.
- Any library you use is downloaded into your own folder (curl from cdn.jsdelivr.net works). Fonts may come
  from Google Fonts. Plain HTML, CSS and JavaScript: there is no Node and no build step on this machine.

How to work:
- Build in stages, and after each stage run it and look at it. Take screenshots with
  python3 {ROOT}/tools/browser.py into {ROOT}/shots/{s['n']}-{s['slug']}/ and read the PNG files. Judge them
  as a designer would: spacing, alignment, hierarchy, contrast, overflow, awkward wrapping. Fix what you see.
- Test real interactions with the browser tool (--click, --click-at, --drag, --key, --eval), not only the
  first screen. Test voice with mic.simulate for at least: a country, a phrase in a country, a language name,
  next, again, slower, surprise me, teach me everything, stop, and something that makes no sense.
- The phrase data is still being finished while you work: by now most languages are there, the rest arrive
  over the next hour. Code against the API in the README, never against one country's particular data, and
  handle a language having only a few phrases.
- When it works, keep going until it is beautiful. Polish the details people feel: easing, timing, hover and
  press states, the moment a country changes, empty and loading states.
- Before you finish, take this final set and look at every one: home at 1440 x 900 (home.png), three different
  countries including one right-to-left script and one with a long hello, phone home and phone country
  (--mobile), and a voice state after mic.simulate.
- Write {folder}/NOTES.md: what you built, how voice works, where you departed from the spec and why, and
  anything left undone.

Finish with a short summary, the list of files, and honest known issues.
"""


def critic_prompt(s, rnd):
    folder = f"{ROOT}/concepts/{s['n']}-{s['slug']}"
    url = f"http://127.0.0.1:8420/concepts/{s['n']}-{s['slug']}/"
    again = "" if rnd == 1 else (
        f"\nThis is round {rnd}. The round {rnd - 1} review is at {ROOT}/design/reviews/{s['n']}-{s['slug']}-r{rnd - 1}.md: "
        "check that what it asked for was really fixed, then look for what still separates this from a site that "
        "would win an award: polish, timing, typography, the small things.\n")
    return f"""Design critic and tester: review concept {s['n']}, "{s['name']}" (round {rnd})

You are a demanding design director and a thorough tester in one. A developer has built a demo site and says it
is done. The owner wants "a top-tier beautiful website" that is "beautifully fun to interact with", minimal, where
"you can just speak to it". Your job is to find everything that falls short and say exactly how to fix it.
{again}
{BRIEF}
{RULES}
The site: {url}  (files in {folder}/)
The spec it was built from: {ROOT}/design/specs/{s['n']}-{s['slug']}.md
The developer's notes: {folder}/NOTES.md
The shared kit it uses: {ROOT}/shared/README.md

Do not edit the site. Test it and look at it:
1. Run python3 {ROOT}/tools/browser.py (no arguments) to see how the tool works. Save your screenshots in
   {ROOT}/shots/{s['n']}-{s['slug']}/review-r{rnd}/ and read every PNG you take.
2. First load at 1440 x 900 and 1280 x 720: is a real hello being taught within a second, with no click? Is it
   beautiful? Would you screenshot it for a portfolio?
3. At least six countries by address (for example #japan, #egypt, #brazil, #kenya, #thailand, #georgia,
   #ethiopia, #india, #tuvalu, #vatican-city): native script rendering, right-to-left, long phrases, countries
   with few phrases, tiny countries, countries with several languages.
4. Real interaction through the tool: click and drag the map, open and close things, keyboard (Tab, Enter,
   Escape, arrows), the search or list. Does every country stay reachable? Does anything break or overlap?
5. Voice, a key element. Use --eval "mic.simulate('...')" then screenshot, for: "Japan", "how do you say thank
   you in Brazil", "in Swahili", "goodbye", "next", "again", "slower", "surprise me", "somewhere in Africa",
   "teach me everything", "stop", "my turn", "what can I say", and nonsense. Does the site do the right thing
   each time, show what it heard, and show clear listening states? Read the code to check the listening,
   speaking, denied and unsupported states are all designed, since headless Chrome has no microphone or voices.
6. Phone: --mobile for home, a country, and a voice state. Is everything reachable with a thumb? Any sideways
   scroll, tiny text, or clipped content?
7. Errors: the tool lists JavaScript errors and failed requests. Search the folder for the em dash character.
8. Craft: typography, spacing, alignment, colour, contrast, motion (read the CSS and JS for durations and
   easing), empty and loading states, focus styles, reduced motion. Compare against the spec.
9. Fun: is the signature interaction really there and does it feel good? What one change would make someone
   show this to a friend?

Write the review to {ROOT}/design/reviews/{s['n']}-{s['slug']}-r{rnd}.md: a short verdict, scores, then the
punch list in priority order. Each item: severity (blocker, major, minor or polish), what is wrong, where
(file, selector, screen size, country), and exactly how to fix it. Be specific enough that the developer can
act without guessing: name the values. At most 25 items, the most valuable first. Include the two or three
things that are already excellent and must not be broken.

Return the scores (1 to 10, be tough: 8 means genuinely excellent), a one-paragraph verdict and the issues.
"""


def fix_prompt(s, rnd, review, fresh):
    folder = f"{ROOT}/concepts/{s['n']}-{s['slug']}"
    url = f"http://127.0.0.1:8420/concepts/{s['n']}-{s['slug']}/"
    intro = (f"""Developer: improve concept {s['n']}, "{s['name']}" after review (round {rnd})

You are a senior creative developer taking over a site another developer built. Before changing anything, read
the spec at {ROOT}/design/specs/{s['n']}-{s['slug']}.md, the kit guide at {ROOT}/shared/README.md, the notes at
{folder}/NOTES.md and all the code in {folder}/. The site runs at {url}.

{RULES}""" if fresh else f"""Round {rnd} review of your build of "{s['name']}" is in.""")
    return f"""{intro}

A design director tested the site and wrote a review: {ROOT}/design/reviews/{s['n']}-{s['slug']}-r{rnd}.md
Verdict: {review.get('verdict', '')}
Scores: {json.dumps(review.get('scores', {}))}

The punch list:
{json.dumps(review.get('issues', []), ensure_ascii=False, indent=1)}

Fix every blocker and major item, then as many minor and polish items as you can do well. If you disagree with
an item, do what is best for the site and say why. Do not break what the review says is already excellent.
Then go beyond the list: look at the site again with fresh eyes and raise the craft wherever you can see how.
After your changes, retest with python3 {ROOT}/tools/browser.py: no JavaScript errors, the final screenshot set
(home.png at 1440 x 900, three countries, phone home and country, a voice state) saved in
{ROOT}/shots/{s['n']}-{s['slug']}/ and looked at, voice intents through mic.simulate. Update {folder}/NOTES.md.
Finish with what you changed, what you left and why.
"""


DONE = {"type": "object",
        "properties": {"summary": {"type": "string"}, "files": {"type": "array", "items": {"type": "string"}},
                       "known_issues": {"type": "string"}},
        "required": ["summary", "files", "known_issues"]}
REVIEW = {"type": "object",
          "properties": {
              "scores": {"type": "object",
                         "properties": {k: {"type": "integer"} for k in ("beauty", "fun", "immediacy", "voice", "polish")},
                         "required": ["beauty", "fun", "immediacy", "voice", "polish"]},
              "verdict": {"type": "string"},
              "issues": {"type": "array", "items": {
                  "type": "object",
                  "properties": {"severity": {"type": "string"}, "problem": {"type": "string"},
                                 "where": {"type": "string"}, "fix": {"type": "string"}},
                  "required": ["severity", "problem", "where", "fix"]}}},
          "required": ["scores", "verdict", "issues"]}


async def chain(s):
    tag = f"{s['n']} {s['name']}"
    folder = f"{ROOT}/concepts/{s['n']}-{s['slug']}"
    spec = f"{ROOT}/design/specs/{s['n']}-{s['slug']}.md"
    state = {"n": s["n"], "name": s["name"], "stages": []}
    dev = None
    try:
        if not os.path.exists(spec):
            await agent(spec_prompt(s), DONE, role=f"Art director: {tag}")
            log(f"[{tag}] spec written")
        state["stages"].append("spec")

        if not os.path.exists(f"{folder}/.built"):
            dev = agent("You are a senior creative developer building one website from a design spec.", role=f"Developer: {tag}")
            res = await dev(build_prompt(s), DONE)
            os.makedirs(folder, exist_ok=True)
            open(f"{folder}/.built", "w").write(res["summary"])
            log(f"[{tag}] built. {res['summary'][:300]}")
        state["stages"].append("build")

        for rnd in range(1, ROUNDS + 1):
            rpath = f"{ROOT}/design/reviews/{s['n']}-{s['slug']}-r{rnd}.json"
            if os.path.exists(rpath):
                review = json.load(open(rpath, encoding="utf-8"))
            else:
                review = await agent(critic_prompt(s, rnd), REVIEW, role=f"Critic r{rnd}: {tag}")
                json.dump(review, open(rpath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
                log(f"[{tag}] review {rnd}: {json.dumps(review['scores'])} {len(review['issues'])} issues")
            state[f"scores_r{rnd}"] = review["scores"]
            state["stages"].append(f"review{rnd}")

            fixed = f"{folder}/.fixed-r{rnd}"
            if not os.path.exists(fixed):
                res = None
                if dev is not None:
                    try:
                        res = await dev(fix_prompt(s, rnd, review, False), DONE)
                    except Exception as e:
                        log(f"[{tag}] developer could not continue ({e}); handing over to a fresh one")
                        dev = None
                if res is None:
                    dev = agent("You are a senior creative developer improving one website after a design review.", role=f"Developer (round {rnd}): {tag}")
                    res = await dev(fix_prompt(s, rnd, review, True), DONE)
                open(fixed, "w").write(res["summary"])
                log(f"[{tag}] fixes {rnd} done. {res['summary'][:300]}")
            state["stages"].append(f"fix{rnd}")
        state["ok"] = True
    except Exception as e:
        state["ok"] = False
        state["error"] = str(e)
        log(f"[{tag}] FAILED after {state['stages']}: {e}")
    return state


todo = [s for s in short if not ONLY or s["n"] in ONLY]
phase(f"Build {len(todo)} concepts: spec, build, review, fix")
results = await parallel(todo, chain)
json.dump(results, open(f"{ROOT}/design/build-report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for r in results:
    print(r["n"], r["name"], "OK" if r.get("ok") else "FAILED: " + r.get("error", ""), r.get("stages"),
          r.get(f"scores_r{ROUNDS}", ""))
