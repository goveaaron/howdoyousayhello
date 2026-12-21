# Say It Back

Built from the owner's own description, after the first ten: full screen, flat, one bright colour per country,
big white bold letters, countries A to Z along the top, phrases down the page, and it only moves on once it has
heard you say each phrase out loud. It also has a top-right language picker, an optional flat 2D world map, and a
two-note finish chime.

## How it works

- **The strip.** All 197 country names sit in one row in alphabetical order. The current one is white at the left
  margin, the others are a darker tone of the background. Scroll it sideways, drag it with a mouse, flick it on a
  phone, click a name, use the two arrow buttons or the left and right arrow keys, click a letter in the A to Z
  row, or just type a few letters ("bra" goes to Brazil). A sideways scroll or swipe anywhere on the page also
  changes country. Flick fast and the colours flip past.
- **The colour.** Every country has its own colour, 197 in all, worked out from both its longitude and latitude as a
  2D gradient across the map: emerald and teal in North America, ocean blue and cobalt in South America and Western
  Europe, violet and magenta through Africa and South Asia, rose and crimson in East Asia, and vibrant oranges,
  tangerines, and sunny marigolds across Japan (`#f35800`), Indonesia, Australia (`#e56900`), and New Zealand
  (`#d07b00`). Muddy olive and mustard hues (`65..148`) are excluded so white type stays crisp. Colours ease gently
  (`260ms` on the strip, `160ms` on the map) with `110ms` repaint damping when flicking rapidly through the strip.
  Every colour passes at least `3.0:1` WCAG AA large-text contrast under white text.
- **The phrases.** Their words on the left, big; ours on the right. Order: hello, goodbye, my name is, how are
  you, nice to meet you, please, thank you, then the rest of the 23.
- **Say it back.** Press Start. The site says the phrase and white sweeps across it. The white drains away and it
  is your turn: as you speak, your voice fills the word back in, and your words appear at the bottom as they are
  heard. When it has heard the phrase it ticks it, scrolls down and says the next one. If it hears something
  else it shows what it heard, says the phrase again more slowly and waits again.
- **The end of a list.** "That's Japan." With the microphone on it now listens in English: say "next", "again",
  or any country, and it carries on by itself.
- **By hand.** Click or tap any phrase to immediately start the lesson from that phrase (or jump to it if already
  running). Arrow down and up move through the list, Enter says it again slowly, Space starts and pauses. Scrolling
  the list by hand moves the lesson to whichever phrase is at the top (programmatic smooth scrolls are guarded so
  they do not hijack the selected row mid-flight). While idle, the Start button pulses softly every few seconds as
  a visual hint.

## Decisions worth knowing about

- **How strict the listening is.** A phrase counts once what the browser heard is at least half the same as the
  phrase (0.5 on a 0 to 1 scale), or 0.8 while you are still talking. After two misses on the same phrase, any
  clear attempt is accepted and it says "Heard you." rather than "Yes.", so nobody gets stuck on a word the
  recogniser cannot hear. Both numbers are at the top of `app.js`.
- **Languages the browser cannot recognise.** Browsers recognise roughly 70 languages. For the others (Nauruan,
  Fon, Tok Pisin and so on) the site can only tell that you spoke, not what you said, so any attempt moves on.
- **"My name is ..."** is matched on the fixed words, whatever name you say.
- **No "I'm good".** The owner's description had "how are you" followed by "I'm good". That phrase is not in the
  data yet, so the list goes from "how are you" to "nice to meet you". Adding it means writing it for 135
  languages.
- **One language per country**, the main one, as asked. Where a country has others (Kenya: Swahili and English)
  they can be switched under the name, mostly because a few main languages have only three to six phrases.
- **It opens on Japan**, or on the country you were last on. One constant, `START`, in `app.js`.
- **Progress is remembered** in the browser: phrases you have said keep their tick.
- **Your language (globe icon, top right).** Pick from 70 languages that have at least 16 phrases in the data.
  Phrases on the right, country names (via `Intl.DisplayNames`), alphabetical strip order (`Intl.Collator`), and
  end-of-list voice commands all switch to that language. 22 major languages have full translated UI labels
  (`i18n.js`); the rest keep English for the few UI labels while still translating phrases and country names.
  Choice is remembered in `localStorage` and `?from=<id>`.
- **World map (map icon, top right).** Zooms out to a full-screen flat 2D Miller Cylindrical map (all 176
  non-Antarctica landmasses plus 29 small-country dots, with zero unclickable grey areas). Six territories not in
  the 197-country list route to their parent country and show both names on hover: Greenland (Denmark), Puerto Rico
  (United States), Falkland Islands (United Kingdom), New Caledonia and French Southern and Antarctic Lands
  (France), and Western Sahara (Morocco). Fitted cleanly between the top bar and the bottom label so no southern
  countries are clipped. Drag to pan, scroll/pinch or `+`/`-` to zoom, hover for an instant preview, and click to
  zoom back into that country (continuing the lesson if it was running).
- **Scroll clicks, phrase pop, confetti, and finish sound.** Eagerly unlocks Web Audio on the first pointer, touch,
  or keyboard gesture, plays a crisp triangle-wave click when stepping or scrolling between countries, gives each
  matched phrase a quick scale pop, and finishes a country with a two-note synthesized bell ("bing bing", E6 then
  A6) plus a flat white geometric confetti burst (skipped under reduced motion). The end card also shows a subtle
  countries-completed count (`X / 197`) and a localized **Surprise me** button (`Shift+R` on desktop).
- **No self-hearing during playback.** `SpeechRecognition` is stopped completely while text-to-speech plays
  (with a `160ms` speaker-tail guard afterward) so the site cannot hear its own voice and auto-advance, including
  on approximate/lenient languages like Dhivehi (Maldives). The white "Your turn" drain starts inside `r.onstart`,
  so the visual cue lines up with when the microphone is actually recording.
- **Smooth per-word liquid fill.** Phrases are split into individual word spans (using `Intl.Segmenter` for
  non-spaced scripts like Japanese, Chinese, and Thai, while keeping cursive words like Arabic and Dhivehi intact
  so intra-word joining is preserved). Instead of jumping word-by-word or filling all lines at once, the active
  word smoothly fills left-to-right (or right-to-left for RTL scripts) via a padded `background-clip: text`
  gradient (`.is-sweep`), line 1 word by word then line 2 word by word. While the site speaks, `shared/hello.js`
  emits `SpeechSynthesis` `boundary` events so the sweep adapts to real voice cadence; for voices without boundary
  events, a punctuation-aware character-weighted timer drives the sweep. Padding and `box-sizing: content-box`
  live permanently on `.t .w` (not just while sweeping), and `fitPhrase()` matches the exact grid column width and
  `900` weight so words never shift, re-wrap, or break mid-word during animation. Verified across all 197 countries
  at `1440x900` and `1024x768` (`0` shifts, `0` mid-word wraps, `0` overflows).
- **Dual scroll ticks.** Scrolling left and right through countries plays a crisp lower tick (`1400 -> 520 Hz`,
  peak `0.152`). Scrolling up and down through phrases (or pressing `ArrowDown`/`ArrowUp`) plays a quieter,
  higher-pitched tick (`2100 -> 1150 Hz`, peak `0.068`).
- **No browser auto-translate jumble.** `translate="no"`, `class="notranslate"`, and
  `<meta name="google" content="notranslate">` protect the A to Z bar, country strip, language picker, and foreign
  phrases from browser auto-translation.
- **Synced sideways scroll ticks.** Horizontal scrolling anywhere on the page (including over the phrase list) drives
  `ticker.scrollLeft` directly 1:1 with `scroll-snap-type` paused until scrolling settles (`95ms`), and `go()` no
  longer fires ticks ahead of smooth scrolling. Ticks now trigger in exact lockstep with each country crossing the
  left margin.
- **Clean pinned overlays.** The language picker pins its heading and search bar below the top bar and scrolls only
  `.picker-list` inside a vertical CSS grid (with a soft top/bottom fade mask) so scrolled language names never pass
  behind `howdoyousayhello.com` or the top-right buttons. Opening the picker or map hides `.az` (`display: none`) so
  the top bar stays one crisp row on tablets and phones, and long language names (`Lëtzebuergesch`) fit cleanly on
  `360px` and `390px` screens with zero horizontal overflow.
- **Responsive layout across all aspect ratios.** Below `1140px`, the A to Z bar wraps cleanly onto its own row so
  it never touches the brand name or top-right pills. Below `860px`, the bottom control bar uses a clean two-row
  layout so captions stay roomy. Small phones (`<= 390px`) tighten buttons and letters, and short landscape phones
  (`height <= 520px`) switch to a compact single-row layout. The phrase list uses a soft bottom fade mask, and
  completed countries glow softly on the world map.
- **Smooth first load.** A staggered entrance animation runs on every page load (and back/forward revisit via
  `pageshow`), bringing in the top bar, country strip, language row, progress line, phrase list, and bottom controls
  in ~650ms once initial layout and fonts settle (`<= 220ms` cap). Background colour transitions are suppressed
  until ready so there is no wrong-colour flash, and the map pre-builds `250ms` after load.
- **Kerning and tall-script spacing.** Display letter-spacing is loosened slightly so condensed `Inter Tight` letters
  do not crush together, non-Latin phrases use `line-height: 1.38` with extra vertical clip padding (`-0.6em`) and
  generous spacing above romanizations (`.r`) so deep diacritics and vowel marks (Dhivehi/Thaana, Thai, Khmer,
  Burmese, Hindi, Arabic, Urdu, Sinhala) do not overlap text below.

## Not verified

Tested in headless Chrome, which has no microphone. The say-it-back loop was exercised by feeding heard text
straight into the listener (`mic.fake()` then `mic.simulate('こんにちは')`), which covers matching, misses, the
third-try rule, the end-of-list commands and the no-microphone path. The country scroll click (`sayItBack.tick()`), phrase scroll tick (`sayItBack.softTick()`), and "bing bing"
finish sound (`sayItBack.bells()`) were checked via `OfflineAudioContext` waveform metrics, not heard on real
speakers. What has not been tried: a real voice into a
real microphone (including confirming muted echo suppression during live TTS playback), hearing the click and
finish chime on speakers, how well browsers recognise a learner's accent in each language, the live voice-level
halo, and touch on a real phone.
