# Progress log (kept so the work can be picked up after an interruption)

## What happened
- 07:05 to 07:42: three multi-agent workflows ran (design, phrase data x2).
- All of them stopped on HTTP 429 "Individual quota reached, resets in about 19 h". No more agents tonight.
- From here on the main agent does the work itself. Model was NOT switched to get around the quota.

## What the agents delivered before the quota ran out
- design/ideas: map, play, time (JSON + md, 5 concepts each), voice.md and object.md (pitch documents only,
  the designers failed before returning structured data). The "type" lens never ran. The jury never ran.
- data-src/countries: 154 of 197 country records, 140 of them independently reviewed (af-1, af-2 not reviewed).
- data-src/languages: 15 language files (ar cs da et fa fi he hu is lt lv no pl sk sv), none reviewed.

## Plan from here (main agent alone)
1. Data: write the remaining languages and 43 country records (compact source in data-src/compact, converted
   by tools/import_compact.py). Mark them unreviewed, honest confidence.
2. Concepts: parse voice.md and object.md, write the 5 "type" concepts, score all 30, pick 10.
3. Shared guide helper (voice intents -> actions) so each site stays small.
4. Build the 10 sites one at a time in concepts/NN-slug/, test each with tools/browser.py.
5. Gallery (index.html), design room (design/index.html), final summary.

## Status (updated as work proceeds)
- Data: done. 135 languages, 197 countries, 2117 phrases. tools/import_compact.py + tools/build_data.py.
- Concepts: 30 in design/concepts-30.json, scores in design/scores.json, ten chosen in design/shortlist.json.
- Shared: hello.js (data, speech, listening), guide.js (guide brain, sheet, dock, finder, blip).
- Sites: 01 spin-stop-hello DONE. 02 197-keys DONE. 03 meridian DONE. 04 departures DONE. 05 next-door DONE. 06 murmuration DONE. 07 your-line DONE. 08 world-band DONE. 09 first-light DONE. 10 mother-tongue DONE. Next: regression run, gallery shots, notes, summary.

## Finished (20 Dec, about 13:45 UTC)
- All ten demos built and passing tools/check_all.sh (no JavaScript errors, voice intents by simulation,
  hands-off lesson, phone layout without sideways scroll) and a 1280 x 720 pass.
- Gallery (index.html) with screenshots in shots/gallery, design room (design/), README.md, NOTES.md per demo.
- Not done: independent review of builds and phrases, real microphone and speech testing.
- To spend agent quota later: tools/workflows/build_workflow.py runs critic and fix rounds per demo
  (it expects design/specs, which were skipped, so start it from the review stage or write specs first).

## 21 Dec: concept 11, Say It Back (from the owner's description)
- concepts/11-say-it-back: flat colour per country, A to Z strip of names, phrases down the page, and the page only
  moves on once it hears the phrase said back. Uses shared/hello.js only (not guide.js).
- Added to design/shortlist.json through tools/make_shortlist.py (featured, shown first in the gallery).
- Tested with mic.fake() and mic.simulate() in headless Chrome. Not tried with a real microphone.
- Open question for the owner: "I'm good" is not in the phrase data.

## 21 Dec (v2): concept 11 updates
- Added top-right language picker (globe icon): 70 languages with >= 16 phrases, 22 with full translated UI labels in `concepts/11-say-it-back/i18n.js`, plus `Intl.DisplayNames` country names, `Intl.Collator` sorting, and `?from=<id>` / `localStorage` persistence.
- Added top-right flat 2D world map overlay (map icon): Equal Earth SVG (176 country shapes + 29 micro-country dots) with pan, zoom, hover preview, and click-to-zoom-in country picking (preserves running lesson state).
- Added synthesized two-note "bing bing" finish chime (E6 then A6 via Web Audio) when completing the last phrase of a country. Verified via `OfflineAudioContext` metrics (`sayItBack.bells()`), simulated speech, headless desktop/mobile checks, and map-pick while running.

## 21 Dec (v3): concept 11 polish and latency fixes
- Prevented Chrome auto-translate from jumbling single A to Z letters with `translate="no"`, `class="notranslate"`, and `<meta name="google" content="notranslate">`.
- Switched the world map to Miller Cylindrical projection, fitted it cleanly inside top/bottom safe padding (no clipped southern countries at 1440x900 or 1280x720, including Chukotka), removed the opaque background box behind `.map-label`, cached SVG elements by code, and removed the 60ms hover debounce and map background colour transition for instant hover response.
- Fixed Web Audio unlock on first gesture and replaced the quiet scroll tick with a crisp triangle-wave click (`sayItBack.tick()` peak 0.152).
- Kept `SpeechRecognition` warm and muted across phrases in the same language (suppressing speaker-echo result indices while muted) and shortened post-TTS/match/miss delays so immediate spoken replies are picked up cleanly.
- Fixed scroll-snap race in `park()` during font swap so `#japan` always opens on Japan instead of snapping to Jordan.

## 21 Dec (v4): regional RGB palette and per-index echo shield
- Replaced the golden-ratio colour jumps with a smooth geographic west-to-east spectrum (Americas teal/blue, Europe/Africa cobalt/violet, South Asia plum/magenta, East Asia/Oceania crimson/orange with Japan pinned to `#f35800`). Minimum WCAG contrast across all 197 countries is `3.21:1`.
- Added gentle CSS background-colour transitions (`260ms` on the strip, `160ms` on the map while keeping white hover highlights instant) and `110ms` repaint damping during fast strip scrolling to avoid harsh strobing.
- Replaced binary `tainted` result-index blocking with a per-index echo baseline (`stripBaseline` + `echoUntil` guard): pure/delayed TTS echo is ignored while immediate user replies (even appended onto the same utterance index) are stripped of the echo prefix and matched right away with zero post-TTS artificial wait.

## 21 Dec (v5): 2D gradient with oranges/marigolds and celebratory polish
- Expanded the geographic colour palette into a full 2D horizontal + vertical gradient adding vibrant oranges, tangerines, and marigolds (`AU #e56900`, `NZ #d07b00`, `FJ #d07b00`, `JP #f35800`), keeping muddy olive/mustard (`65..148`) out while maintaining `>= 3.0:1` WCAG AA large-text contrast under white type.
- Added a crisp flat white geometric confetti burst on country completion (respects `prefers-reduced-motion` and cleans up on country switch), a quick `.is-pop` scale micro-pop on matched phrases, a localized **Surprise me** button (`i18n.js`, 22 languages, plus `Shift+R`), and a subtle `X / 197` completed-countries counter on the end card.
- Added a `document.fonts` `loadingdone` re-park listener so late web-font swaps never snap the strip to an adjacent country.

## 21 Dec (v6): clickable territories and smooth first load
- Made all 6 previously inert map territories hoverable and clickable (zero `.is-inert` paths left): Greenland -> Denmark, Puerto Rico -> United States, Falkland Is. -> United Kingdom, New Caledonia and Fr. S. Antarctic Lands -> France, W. Sahara -> Morocco. Hover shows `Territory · Country` and highlights both; clicking opens the parent country. Slightly enlarged micro-country dots for easier hovering/tapping.
- Smoothed initial load with a flash-free fade/lift entrance (`.is-ready` after initial layout and `<= 220ms` font wait), suppressed initial background-colour transition before ready, added a subtle scale entrance on the language picker, tactile hover lift on desktop buttons, and moved map pre-building from `1200ms` to `250ms`.

## 21 Dec (v7): audio unlock, click-to-start phrases, and Start button glow
- Removed the artificial `touched` gate in `audio()` and guarded `tick()`/`blip()` on `ac.state === 'running'` so browsers that allow audio play ticks right away and suspended ticks never queue up and burst loudly on the next click.
- Clicking any phrase row now immediately starts the say-it-back lesson from that phrase (`start(k)`), and added a `550ms` programmatic scroll guard (`listLockUntil`) in `setCur()` so smooth scrolling to a lower phrase cannot get hijacked by an intermediate row.
- Added a gentle periodic glow pulse (`invite` keyframes) on the Start button while idle (stops once listening and respects `prefers-reduced-motion`).

## 21 Dec (v8): kerning, diacritic spacing, and staggered entrance animation
- Loosened tight negative letter-spacing across `Inter Tight` display headings, phrases, and buttons (`-.05em -> -.025em`, `-.04em -> -.02em`), increased non-Latin phrase `line-height` (`1.08 -> 1.38`), widened `.t-fill` vertical clip padding (`-.35em -> -.6em`), increased `.r` top margin (`.72em`, `.95em` on RTL/Thaana) and `.lang` line-height (`1.35`), and refined `.name:focus-visible` padding/outline so focus rings do not clip letters.
- Replaced the single-container fade with a crisp staggered entrance across `.bar`, `.ticker`, `.lang`, `.prog`, `.list`, and `.ctl` via `playEntrance()`, replaying on every load and bfcache `pageshow` revisit (respects `prefers-reduced-motion`).
- Verified zero bounding-box overlaps across 12 tall/complex script countries (`MV`, `TH`, `KH`, `MM`, `IN`, `PK`, `EG`, `LK`, `VN`, `JP`, `AG`, `VC`) and 7 visitor UI languages (`ar`, `ja`, `hi`, `th`, `de`, `ru`, `zh`).

## 21 Dec (v9): zero self-hearing and cursive clip-path fix
- Stopped `SpeechRecognition` completely during TTS playback with a `160ms` speaker-tail guard so approximate/lenient languages like Maldives (Dhivehi) can never hear their own TTS audio and auto-advance. Synced the white "Your turn" drain directly to `r.onstart` (`onLive`) so the visual cue matches when the mic is genuinely listening.
- Fixed the dark maroon edge sliver on overhanging cursive/RTL strokes (visible in Dhivehi/Thaana): `fill()` clears `clipPath = 'none'` when fully filled, sets `opacity: 0` when empty, and pads the fixed horizontal clip edge by `-0.35em` while sweeping. Added `overflow-wrap: break-word` to `.r` and `.p`.

## 21 Dec (v10): word-by-word spoken highlighting and soft phrase-scroll tick
- Added `boundary` event emission inside `utter()` in `shared/hello.js` (non-breaking).
- Replaced the single rectangular `clip-path` fill overlay in concept 11 with per-word `<span class="w">` highlighting (preserving Arabic/Dhivehi intra-word cursive joining and using `Intl.Segmenter` for CJK/Thai). Words now light up sequentially in reading order (line 1 before line 2) synced to live `boundary` events with a punctuation-aware character-weighted fallback timer for voices without boundary events.
- Added a softer, higher-pitched tick sound (`softClickSound`, `2100 -> 1150 Hz`, peak `0.068`) when scrolling through the phrase list or stepping with `ArrowUp`/`ArrowDown`, distinct from the country strip's tick (`1400 -> 520 Hz`, peak `0.152`).

## 21 Dec (v11): smooth per-word liquid sweep across all 197 countries
- Upgraded word-by-word highlighting to a smooth liquid per-word fill (`.is-sweep` with `background-clip: text`, `90deg` LTR / `270deg` RTL, padded `-.55em -.18em` so tall marks and cursive overhangs never clip), adapting dynamically to `SpeechSynthesis` `boundary` cadence with a punctuation-aware fallback timer.
- Caught and fixed a CSS specificity tie where `.row.is-cur .t .w` overrode `.t .w.is-sweep` `color: transparent` (added `.row.is-cur .t .w.is-sweep` + `-webkit-text-fill-color: transparent`).
- Verified across all 197 countries (4,531 rows, 12,411 word spans, 394 sweep checks, 0 errors) and visually inspected mid-word fills on Yemen (Arabic RTL), Maldives (Dhivehi RTL), Thailand (Thai), and Japan (Japanese).

## 21 Dec (v12): responsive cleanup, polish, and 9-viewport collision audit
- Fixed the top-bar collision where `.az` overlapped `howdoyousayhello.com` and the right-side pills on medium/tablet widths: wrapped `.az` onto its own full-width row below `1140px`, switched `.az` to `safe center` with hidden horizontal scroll safety, moved the 2-row `.ctl` bar breakpoint to `860px`, added small-phone (`<= 390px`) and short-landscape (`height <= 520px`) rules, and updated `mapPads()` for landscape phones.
- Added instant phrase-row highlighting with a `150ms` fade-to-white on scroll, ocean-proximity island hit detection (`7px`/`14px` 8-way ring + micro-dot halo), bigger world-map country names (`clamp(54px, 9.5vw, 148px)`), sleeker main-screen country names (`162px` at `1440x900`), a soft bottom fade on `.list`, strip hover brightening, and glowing completed countries on the map.

## 21 Dec (v13): zero-reflow word sweep and orphan-wrap fix
- Root cause of mid-sweep `"Entschëlleg / t"` re-wrapping: `.t .w.is-sweep` added horizontal padding only while sweeping under global `box-sizing: border-box`, shrinking the word's content box by `.36em` mid-animation. Moved `padding: .55em .18em; margin: -.55em -.18em;` permanently onto `.t .w` with `box-sizing: content-box` so zero box-model properties change across unlit/sweeping/lit states.
- Updated `colW` in `layout()` to match the exact CSS grid column (`(avail - W * 0.05) * (1.72 / 2.72)`), measured at weight `900` (matching `.is-latin .t`), and increased `fitPhrase()` longest-word margin to `1.1` with floor `32px` desktop / `24px` mobile.
- Audited all 197 countries at `1440x900` and `1024x768`: `shifts: 0`, `wraps: 0`, `ovs: 0`. Confirmed `"Entschëllegt"` stays on 1 unbroken line on `1024x768` (`80px`) and `390x844` mobile (`51px`).

## 21 Dec (v14): synced sideways scroll ticks and pinned language picker
- Fixed horizontal wheel audio/visual desync: replaced queued `go(aim ± 1)` calls in the `window` `wheel` handler with direct 1:1 `ticker.scrollLeft` motion (snap paused while wheeling, `95ms` snap-settle timer, clamped to `offsets[N - 1] - margin`), and removed the premature `tick()` before `ticker.scrollTo()` inside `go()`. Ticks now fire strictly inside the `scroll` frame when each country crosses the margin. Also skipped redundant `softTick()` at the boundaries of `ArrowUp`/`ArrowDown`.
- Fixed overlapping text in the language picker (reported screenshot): converted `.picker` to a flex column with `overflow: hidden` so the heading/search stays pinned below `.bar`, moved vertical scrolling to `.picker-list` using a responsive CSS grid (preventing multi-column horizontal overflow) with a soft top/bottom fade mask, reset `pickList.scrollTop = 0` in `openPicker()`, and set `display: none` on `.az` while `[data-view="map"]` or `[data-view="picker"]` is active so `.bar` stays a single row on tablets/phones.
- Caught and fixed a `4px` horizontal overflow on `Lëtzebuergesch` inside the `390px` 2-column picker grid and tight `0-2px` clearance on `844x390` landscape for `.picker` and `.map-hint`.
