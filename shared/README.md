# The shared kit

Everything the ten concept sites have in common lives here: the phrase data, the map shapes, speaking,
listening, and a few helpers. A concept loads two scripts and gets `window.Hello`.

```html
<!-- from concepts/NN-name/index.html -->
<script src="../../shared/data/hello-data.js"></script>
<script src="../../shared/hello.js"></script>
```

Both are plain scripts, so `Hello` is ready before any `<script type="module">` runs. Nothing here may be
edited by a concept: if something is missing or wrong, say so in your notes.

Also here: `vendor/d3.v7.min.js`, `vendor/topojson-client.min.js`, and the map files in `geo/`.

## The data

`Hello.countries` is an array of 197 countries, sorted by name:

```js
{
  code: "AT", a3: "AUT", name: "Austria", official: "Republic of Austria",
  region: "eu",                       // af, as, eu, na, sa, oc  (names in Hello.regions)
  subregion: "Central Europe", capital: "Vienna",
  lat: 47.33, lng: 13.33,             // centre of the country, for labels and dots
  area: 83871, borders: ["CZ", "DE", ...], flag: "🇦🇹",
  micro: false,                       // true = too small to have a shape on the 110m map: draw a dot at lat/lng
  langs: ["de"],                      // language ids, the main one first
  voice: "de-AT",                     // accent for text to speech, or null
  hello: { t: "Servus", p: "ZEHR-voos", n: "Casual hello and goodbye all over Austria.", lang: "de" },
  helloIsLocal: true,                 // the hello is this country's own, not just the language's standard one
  local: [{ t: "Grüß Gott", p: "groos GOT", means: "The polite hello in shops and with strangers.", lang: "de" }],
  gesture: "handshake",               // handshake, bow, wai, namaste, cheek_kiss, hand_on_heart, hongi, nod, wave, hug, salaam
  tip: "Shake hands firmly and look people in the eye. Say Grüß Gott when you walk into a small shop.",
  tz: "Europe/Vienna"
}
```

`Hello.languages` is an object keyed by language id (about 130 of them):

```js
{
  id: "ja", name: "Japanese", endonym: "日本語", endonymRoman: "Nihongo",
  bcp47: "ja-JP", script: "Kanji and kana", dir: "ltr", latin: false,
  family: "Japonic", speakers: "about 125 million",
  note: "Politeness is built into the grammar...",
  confidence: "high",                 // high, medium, low: how sure we are of the phrase set
  tier: "full",                       // full = all 23 phrases expected, essential = a small language, 6 to 12 phrases
  phrases: { hello: { t: "こんにちは", r: "Konnichiwa", p: "kohn-NEE-chee-wah", n: "Daytime hello..." }, ... }
}
```

Every phrase has `t` (native script, always there). `r` (romanization) exists only for non-Latin scripts,
`p` (easy pronunciation, stressed syllable in capitals) is nearly always there, `n` (a short note) only
sometimes. A language may not have all 23 phrases, so never assume one exists.

`Hello.phraseList` is the 23 phrases in teaching order (`{id, en, group}`) and `Hello.groups` the four
groups: `greet` Greetings, `polite` Manners, `order` Ordering, `getby` Getting by.

Phrase ids: hello, good_morning, how_are_you, my_name_is, nice_to_meet_you, goodbye, please, thank_you,
youre_welcome, excuse_me, sorry, id_like_this, one_coffee, the_bill, how_much, delicious, cheers, yes, no,
speak_english, dont_understand, where_toilet, help.

## Getting phrases (use these, not the raw objects)

```js
Hello.country('JP')            // also 'japan', 'south-korea', 'Japan'. null if unknown
Hello.hello('AT')              // the headline hello, ready to show and speak
Hello.phrase('JP', 'thank_you')        // one phrase, or null
Hello.phrases('JP')            // all available phrases in order
Hello.phrases('CA', 'fr')      // the same in another of the country's languages
Hello.byGroup('JP')            // [{id, name, phrases: [...]}]
Hello.local('AT')              // the country's local expressions as phrase objects (en = what it means)
Hello.greetingNow('JP')        // "good morning" if it is morning there, otherwise the hello
```

These return phrase objects that carry everything needed to show and speak them:

```js
{ id: "thank_you", en: "Thank you", group: "polite",
  t: "ありがとうございます", r: "Arigatō gozaimasu", p: "ah-ree-GAH-toh goh-zai-mahss", n: null,
  lang: "ja", langName: "Japanese", dir: "ltr", tag: "ja-JP", country: "JP" }
```

When you put native text on the page, set `lang` and `dir` on the element so it shapes correctly:
`<span lang="ar" dir="rtl">مرحبا</span>`. The data covers about 40 scripts (Arabic, Hebrew and Thaana run right
to left; Thai, Khmer, Burmese, Ge'ez, Georgian, Armenian, Devanagari, Tibetan and more). Use a font stack that
ends in system fonts so they all render, and check a few of them in your screenshots.

## Finding things

```js
Hello.search('uni')            // [{country, why: 'name' | 'capital' | 'language' | 'hello'}], best first
Hello.random()                 // a random country.  Hello.random(c => c.region === 'af', current)
Hello.neighbours('FR')         // countries sharing a land border
Hello.speaking('es')           // every country where Spanish is one of the languages
Hello.inRegion('oc')
Hello.homeOf('sw')             // the country where a language is most at home
Hello.nearest(lat, lng)        // the country whose centre is closest (for exact hits use the map shapes)
Hello.distance('JP', 'BR')     // km
Hello.localTime('JP')          // {hours, minutes, text: "16:05", part: "afternoon", isDay: true}
Hello.sun()                    // {lat, lng} where the sun is overhead now, for day and night
Hello.fromHash()               // the country in the address bar: #JP, #japan
Hello.setHash('JP')            // write it back (does not add history entries)
Hello.slug('KR')               // "south-korea"
Hello.gestures.bow             // {label: "Bow", emoji: "🙇"}
```

Every concept must open the right country from the address (`index.html#japan`) and keep the address up to
date. That makes each state shareable, and it is how screenshots of deep states are taken.

## The map

```js
const world = await Hello.geo('110m');   // GeoJSON, 177 shapes, 173 KB. Light: good for globes and small maps
const fine  = await Hello.geo('50m');    // GeoJSON, 241 shapes, 1.4 MB. Detailed: for big flat maps
// feature.properties = {code: "JP" | null, name, kind: "country" | "territory" | "antarctica"}
```

`code` is null for territories (Greenland, Puerto Rico, Western Sahara...) and Antarctica: draw them as quiet
land that cannot be selected, or leave Antarctica out. On the 110m map 29 small countries have no shape
(`country.micro === true`): give each a dot or marker at `lat`, `lng` so all 197 can be reached. Ring winding
follows d3-geo, so `d3.geoPath()` works directly. `Hello.topo(res)` returns the original TopoJSON if you want
shared borders through topojson-client.

```html
<script src="../../shared/vendor/d3.v7.min.js"></script>
<script>
  const world = await Hello.geo('110m');
  const projection = d3.geoNaturalEarth1().fitSize([w, h], { type: 'Sphere' });
  const path = d3.geoPath(projection);
  svg.selectAll('path').data(world.features.filter(f => f.properties.kind !== 'antarctica'))
     .join('path').attr('d', path).attr('data-code', f => f.properties.code);
</script>
```

Any other library goes in your own concept folder (download it there, do not hotlink a CDN at runtime
unless it is a font).

## Speaking (the site talks)

```js
await Hello.speak(phrase)                       // says a phrase in the voice of its language
await Hello.speak(phrase, { rate: 0.6 })        // slower
await Hello.narrate(['In Japan, hello is', phrase, { pause: 600 }, phrase])   // English narrator + native voice
await Hello.sayIt('JP', 'thank_you')            // the ready-made answer: "In Japan, thank you is ... arigatō gozaimasu"
Hello.stop()                                    // silence
Hello.canSpeak(phrase)                          // does this device have a real voice for it?
Hello.voiceFor(phrase)                          // {exact, approx, name}
```

All of them resolve `{ok, approx}`. `approx` is true when the device had no voice for that language and an
English voice read the pronunciation spelling instead (pass `{approx: false}` to stay silent in that case).
Voices load a moment after the page: listen for `Hello.on('voices', fn)` or await `Hello.voicesReady` before
deciding to hide a speaker button. Browsers only allow sound after the visitor has clicked or tapped once.
Headless Chrome has no voices at all, so in screenshots `canSpeak` is false: the design must still look right
and the pronunciation text must always be visible.

Events for animation: `Hello.on('speakstart', fn)`, `Hello.on('saying', ({part, approx}) => ...)` as each part
starts, `Hello.on('speakend', fn)`.

## Listening (the visitor talks): a key element of every concept

After one tap to allow the microphone, the visitor can run the whole site by voice.

```js
const mic = Hello.voice.create({
  onState(state) { document.documentElement.dataset.mic = state; },
  //   'idle' | 'listening' | 'hearing' (words arriving) | 'speaking' (site is talking, mic paused)
  //   | 'denied' | 'unsupported' | 'error'
  onInterim(text, isFinal) { caption.textContent = text; },   // live words: always show what was heard
  onIntent(intent) { act(intent); },
  onUnknown(text) { nudge('Try: "Japan", or "thank you in Brazil"'); },
});
micButton.addEventListener('click', () => mic.toggle());
```

`intent.type` is one of:

| type | fields | said like |
| --- | --- | --- |
| `country` | `country`, `phraseId` or null, `lang` or null | "Japan", "Tokyo", "how do you say thank you in Brazil" |
| `language` | `lang`, `country` (its home), `phraseId` or null | "in Swahili", "how do you say cheers in Spanish" |
| `region` | `region`, `country` (a random one there) | "somewhere in Africa", "Europe" |
| `phrase` | `phraseId` | "thank you", "how do I order a coffee", "goodbye" |
| `group` | `group` | "ordering", "manners" |
| `next`, `back`, `random`, `neighbour`, `home` | | "next", "go back", "surprise me", "next door", "show the map" |
| `repeat`, `slower`, `stop` | | "again", "slower", "stop" |
| `tour`, `more` | | "teach me everything", "more" |
| `practice` | | "my turn", "let me try" |
| `help` | | "what can I say" |

A typical `act`:

```js
function act(i) {
  if (i.type === 'country' || i.type === 'language' || i.type === 'region') {
    show(i.country, i.lang);                                   // move the map, open the country
    last = Hello.phrase(i.country, i.phraseId || 'hello', i.lang) || Hello.hello(i.country);
    Hello.sayIt(i.country, i.phraseId || 'hello', { lang: i.lang });
  } else if (i.type === 'phrase') {
    last = Hello.phrase(current, i.phraseId) || last;
    highlight(i.phraseId); Hello.sayIt(current, i.phraseId);
  } else if (i.type === 'repeat') Hello.speak(last);
  else if (i.type === 'slower') Hello.speak(last, { rate: 0.6 });
  else if (i.type === 'stop') Hello.stop();
  // next, back, random, neighbour, home, tour, more, practice, help: whatever fits the concept
}
```

Rules of thumb for a good hands-off mode:

- The microphone pauses by itself while the site is speaking and resumes after, so it never hears itself.
  You do not need to manage that. `onState('speaking')` tells you when.
- Always show the state (idle, listening, hearing, speaking) and the words heard. People need to see that it
  heard them, and what it thought they said.
- Answer every intent out loud as well as on screen, and keep answers short.
- `tour` should teach without any further input: say each phrase, leave a gap for the visitor to repeat it,
  move on. "stop" must stop it.
- If the phrase asked for does not exist in that language, say so plainly and offer the hello instead.
- `denied` and `unsupported` are normal. The site must be fully usable by touch and mouse, and should explain
  in one short line how to turn voice on.
- `Hello.voice.supported` is false in browsers without speech recognition (Firefox).
- `Hello.voice.examples` is a list of things to say, for a hint or help panel.

"My turn": let the visitor try the phrase and score it.

```js
if (Hello.voice.canHear(phrase)) {
  const r = await Hello.voice.hear(phrase, { onInterim: t => caption.textContent = t });
  // r = {heard: "こんにちは", score: 0.92, ok: true}   or   {heard: "", score: 0, ok: false, error: "no-speech"}
}
```

`canHear` is true for about 70 languages the browser can recognise. For the rest, offer listen and repeat
without scoring.

Testing without a microphone: `mic.simulate('thank you in Brazil')` runs the same code path as a heard
sentence, and `Hello.voice.parse(text)` returns the intent. Keep your controller reachable for tests, for
example `window.mic = mic`.

## Checking your work

A preview server is already running at http://127.0.0.1:8420/ and serves the project root, so your concept is
at `http://127.0.0.1:8420/concepts/NN-name/`.

`tools/browser.py` drives headless Chrome: it takes screenshots, clicks, drags, types, runs JavaScript, and
always lists JavaScript errors and failed requests at the end.

```sh
python3 tools/browser.py http://127.0.0.1:8420/concepts/NN-name/ --wait 2500 --shot shots/NN-home.png
python3 tools/browser.py "http://127.0.0.1:8420/concepts/NN-name/#japan" --wait 2500 --shot shots/NN-japan.png
python3 tools/browser.py http://127.0.0.1:8420/concepts/NN-name/ --mobile --wait 2500 --shot shots/NN-mobile.png
python3 tools/browser.py http://127.0.0.1:8420/concepts/NN-name/ --wait 2000 \
    --eval "mic.simulate('how do you say thank you in Brazil')" --wait 1500 --shot shots/NN-voice.png
python3 tools/browser.py URL --wait 2000 --click-at 700,400 --wait 800 --shot a.png --drag 500,400,800,420 --wait 500 --shot b.png
```

Run `python3 tools/browser.py` with no arguments for the full list of steps. Look at every screenshot you
take (read the PNG file) and fix what you see.
