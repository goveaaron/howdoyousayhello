# howdoyousayhello.com: eleven concepts

Eleven working demos of one idea: land on the page and you are already learning how to say hello somewhere,
on a map you can play with and talk to.

## Look at it

    python3 tools/serve.py        # http://127.0.0.1:8420/

- `index.html`: the gallery of all eleven.
- `design/`: all thirty concepts with scores and the reasons for the final ten.
- `concepts/NN-name/`: one folder per demo (`index.html`, `style.css`, `app.js`, `NOTES.md`).

Open a demo in Chrome, Edge or Safari, tap its microphone and say a country. Things to try: "Japan",
"how do you say thank you in Brazil?", "next", "again", "slower", "surprise me", "teach me everything",
"my turn", "stop". Every demo also works entirely by click and tap, and each one opens a country straight
from the address, for example `concepts/03-meridian/#japan`.

## The ten

| | Name | The map is | You |
| --- | --- | --- | --- |
| 01 | Spin, Stop, Hello | a globe with momentum | flick it and see where the needle lands |
| 02 | 197 Keys | a keyboard, one equal key per country | press a country, then a phrase |
| 03 | Meridian | a 24 hour clock face seen from the pole | sweep one red hand |
| 04 | Departures | a split-flap board with a lamp map | watch hellos flip into place |
| 05 | Next Door | beads joined by borders, no coastlines | sling yourself across a border |
| 06 | Murmuration | seven thousand dots | watch them fly together into the word |
| 07 | Your Line | a globe the size of a full stop | play a scene: the next line is yours |
| 08 | World Band | a radio tuning band, west to east | tune through static to a station |
| 09 | First Light | the real edge of night, live | follow the sunrise |
| 10 | Mother Tongue | text: each country written in its hello | zoom until you can read it |
| 11 | Say It Back | optional flat 2D world map (zoom out from one flat colour per country, names A to Z) | hear a phrase, say it back, and only then it moves on |

Number 11 was built from the owner's own description after seeing the first ten. It is the only one where the
page waits for your voice before moving on, and it supports 70 visitor languages from the top-right globe
picker (22 with full translated UI labels): see `concepts/11-say-it-back/NOTES.md` for how strict the listening
is, the map overlay, the finish chime, and what it does for languages a browser cannot recognise.

## What they share

- `shared/data/hello-data.js`: 197 countries, 135 languages, about 2,100 phrases.
- `shared/hello.js`: lookups, search, local time and sun position, text to speech, speech recognition and
  the parser that turns "how do you say cheers in Italy" into an action.
- `shared/guide.js`: the brain every demo uses (current country, next and back, the hands-off lesson,
  "my turn" scoring), plus unstyled building blocks for the country sheet, the voice dock and the finder.
- `shared/README.md`: the full guide to both.

Because the behaviour lives in one place, a fix to voice or data lands in all ten at once, and whichever
concept wins can drop the rest without losing anything.

## How it was made, honestly

The plan was a multi-agent pipeline: six designers, a three-person jury, then a spec writer, a developer
and two rounds of review for each of the ten. About thirty-five minutes in, the account's agent quota ran
out (HTTP 429, "resets in about 19 hours") and every agent stopped. No other model was substituted.

What agents delivered before that:

- five of the six design lenses (map, play, time, voice, objects of travel): 25 concepts;
- 154 of the 197 country records. 126 were checked by a second, independent agent that finished its review;
  another 14 carry a reviewer's mark from an agent that was cut off before it reported back;
- 15 language files, not reviewed.

Everything else was done by the lead agent working alone: the five typography concepts, all scoring and the
choice of ten, the other 120 language files and 43 country records, the shared kit, and all ten builds.
There was no jury, no separate spec stage and no independent design review of the builds. The workflow
scripts for those stages are in `tools/workflows/` and can be run when quota allows.

## The phrases need checking before launch

`data-src/build-report.txt` has the numbers. In short:

- No language file has had an independent review. 49 are marked high confidence, 78 medium, 8 low.
- The major languages should be solid. The smaller ones (roughly 35 "essential" languages such as Fon,
  Moore, Nauruan, Comorian, Fula) carry only a handful of phrases, and those are the likeliest to contain
  mistakes in spelling, tone marks or register. The sites say so on the page where confidence is low.
- 57 country records were not independently checked at all (the 43 written by the lead agent and one
  batch of 14 African countries whose reviewer never ran), and 14 more had a review that was interrupted.
- Pronunciation spellings are approximations for English speakers, not IPA.

A native speaker or a professional phrasebook check per language is the right next step. The data is easy
to correct: edit `data-src/languages/<id>.json` or the compact files in `data-src/compact/`, then run
`python3 tools/import_compact.py && python3 tools/build_data.py`.

## What has and has not been tested

Tested, in headless Chrome at 1440 x 900, 1280 x 720 and a 390 x 844 phone viewport: every demo loads
with no JavaScript errors, opens countries from the address, responds to a script of simulated voice
sentences, runs the hands-off lesson, and has no sideways scroll on the phone layout
(`tools/check_all.sh`). The voice parser passes 63 of 63 test sentences (`tools/tests/kit.html`).

Not tested, because headless Chrome has no microphone and no speech voices: real listening, real spoken
output, the live voice-level meter, "my turn" scoring against a real voice, sound effects, and touch on a
real phone. Firefox has no speech recognition, so there the demos are tap only. Speech quality depends on
the voices installed on the device; where a language has no voice, an English voice reads the
pronunciation spelling instead and the page still shows everything.

## Layout of the project

    index.html              gallery
    design/                 the brief, 30 concepts, scores, shortlist, the design room page
    concepts/               the ten demos
    shared/                 data, kit, map shapes, d3
    data-src/               phrase sources and the build report
    tools/                  serve.py, browser.py (headless Chrome driver), build scripts, tests, workflows
    shots/                  screenshots taken while building
    PROGRESS.md             the working log
