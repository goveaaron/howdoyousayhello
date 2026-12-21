# The map is the interface

Five concepts for howdoyousayhello.com, all pitched through one lens: cartography leads. In each of these you hold, spin, press, follow or aim the map itself, and the hellos live inside it. No side panel of cards anywhere.

| | Map form | What your hand does | Looks like | Hands-off feels like |
|---|---|---|---|---|
| 1. Globe of Hellos | A globe set entirely in type | Flick it, it lands on a word | Bone paper, black ink, one vermilion | A desk globe turning itself while someone reads to you |
| 2. 197 Keys | Equal-tile cartogram | Press and sweep keys | Five flat colours, chunky keys | A player piano |
| 3. Murmuration | Dot matrix of 6,000 birds | Touch, and the flock re-forms | Dusk sky, black dots | Lying in a field watching starlings |
| 4. One Line | A single unbroken stroke | Scrub along it | Ultramarine, one white line | Watching someone draw and talk |
| 5. From Here | Azimuthal map centred on you | Aim a beam, or turn your body | Night instrument, amber on black | A night watch on the radio |

## Ground rules all five share

- **Sound needs one touch.** Browsers will not play audio before a gesture. So in every concept the first hello is on screen, readable and pronounceable, by about the two second mark, and the first tap, click, key press or drag anywhere says it out loud. There is never an "enable sound" screen.
- **The first hello is not your own.** We guess where you are from the browser time zone and open somewhere far away, in a different script when we can. You should learn something in the first five seconds, not recognise something.
- **One hint, no instructions.** Each concept shows a single short line in its own visual language, and drops it after the first interaction.
- **The microphone is one tap on the thing that listens.** If the visitor says no, or the browser has no speech recognition, that same element becomes a quiet finder: start typing a country on a laptop, or tap it on a phone for a plain list of all 197. Everything voice does, touch and keys do too.
- **Real text behind the pixels.** Wherever a hello is drawn on canvas, the same text is in the DOM with `lang` and `dir` set, for screen readers, copy and paste, and correct shaping of Arabic, Devanagari, Thai and friends.
- **Many languages, one country.** The country's own headline hello leads. Other languages spoken there are one step away, named in their own script.
- **Reduced motion** swaps spins and flights for crossfades.
- **Showing that it hears you.** If the voice helper exposes input level we draw with it. If not, each concept animates on every interim word instead, which still reads as listening.

---

## 1. Globe of Hellos

`map-globe-of-hellos`

*No borders. Just 197 hellos, set where they are spoken.*

**The idea.** A globe with nothing on it but words. Every country is its own hello, in its own script, set where the country is. Flick it, it spins, and wherever it lands it speaks. It is a type specimen of the whole planet and a roulette wheel at the same time.

**The map.** An orthographic globe on canvas. No fills, no country borders. Coastlines are one hairline at 14% ink, the graticule at 6%. The 197 headline hellos sit at each country's centre: こんにちは over Japan, Sawubona over South Africa, G'day on Australia, السلام عليكم across North Africa. Words swell toward the middle of the globe and shrink, squeeze and fade toward the edge, so the type itself makes the sphere. Where words crowd (Europe, the Caribbean, the Pacific), the one nearest the centre always wins and the rest fall back to small dots until you turn toward them or zoom in. Tiny countries get a word like everyone else.

**What you do.** Drag to turn. Flick to spin: real inertia, each country ticking past the centre, then it slows and settles magnetically on the nearest one. That word turns vermilion, grows to headline size and is spoken. Tap any word and the globe turns to it along a great circle.

**First five seconds.** Bone paper. The globe fades in already spinning, words streaking, and settles by two seconds on a country far from yours. The word swells: สวัสดี, and under it "sawasdee · sa-wat-DEE · hello in Thailand". At three and a half seconds one line of italic sets itself around the top edge of the globe: "spin me, or say a country". The first touch says the hello aloud.

**A country.** The globe leans in (scale 1 to 2.2 over 700ms) so the country and its neighbours fill the circle. The neighbours' hellos stay at 30%, which quietly teaches you what they say next door. Centre: the hello in native script, vermilion, about 120px. One line under it: romanization in letterspaced small caps, then the pronunciation in italic. One more line of five English words: thank you, please, goodbye, one coffee please, more. Tap one and the centre word is replaced, ink bleeding out and back in, and spoken. A 12px footnote carries the gesture and the etiquette tip.

**Going deeper.** "More" lays all 23 phrases over the dimmed globe in four quiet centred columns: Greetings, Manners, Ordering, Getting by. Literal meanings sit in italic beside the phrase ("Peace be upon you"). If the country has several languages, their names run in a line above, each in its own script. Pinch out or press Esc and you are back on the globe.

**Speaking to it.** The edge of the globe is the ear. At rest it is a 1px ink hairline. With the mic on it turns vermilion and thickens with your voice, from 1 to 6px. What it hears is typeset live around the top of that edge, like lettering round a coin: "how do you say thank you in brazil". When it understands, the words that mattered ("thank you", "brazil") stay vermilion, the rest fades, and the globe turns to Brazil by the shortest route. The narrator says "In Brazil, thank you is", then a Portuguese voice says "obrigado". If it does not understand, the sentence slides round the rim and drops off, and "say that again?" takes its place. While the site is talking the ring goes back to ink, so you can see it has stopped listening. "Slower" splits the pronunciation into syllables that light one at a time. "Surprise me" is a hard spin.

Hands-off: say "teach me everything" and it walks through hello, thank you, please and goodbye, pausing after each for you to try (the ring fills clockwise as your score, no numbers), then turns to a land neighbour and carries on. It feels like a desk globe turning itself under a lamp while a calm voice reads to you.

**Look.** Paper `#F2EDE3`, ink `#171512`, vermilion `#E5432A` as the only colour, a soft shadow under the globe in `#D9D2C4`. Fraunces (weight 300, optical size 144) for Latin. Noto Serif for every other script (Noto Serif JP, Devanagari, Thai, Georgian, Ethiopic and so on) and Noto Naskh Arabic for Arabic-script languages. Paper grain at 4%. Everything is centred, on purpose: centred type is neutral to writing direction, so Arabic, Hebrew, Persian and Urdu sit on the globe and in the country view as comfortably as Latin does, each drawn with its own direction.

**Motion and sound.** Friction of 0.95 per frame, a spring for the snap. A soft wooden tick as each country crosses the centre, pitched slightly by latitude, and a low papery thud on landing. Great-circle turns take 900 to 1600ms depending on distance.

**On a phone.** The globe is 92% of the screen width, in the upper part of the screen. One finger turns, two fingers zoom. The phrase line scrolls sideways under your thumb. Press and hold the globe to talk on browsers where continuous listening is unreliable.

**The moment people share.** The spin. Flick hard, the words blur into rings, the ticking slows, one word swells and is spoken. Nobody spins it once.

**How we build it.** d3-geo orthographic projection with versor dragging on a 2D canvas. Labels drawn with `fillText` using a script-to-font table. Greedy collision culling ordered by distance from the centre (197 boxes a frame is nothing). Snap by `geoDistance` to centroids. The country view is DOM. Google Fonts `text=` subsetting so the globe's 197 words cost a few kilobytes per script, with full fonts fetched when you land.

**What could go wrong.** Crowding in Europe, the Caribbean and the Pacific, even with culling and zoom. Font loading for rarer scripts can flash (fall back to system fonts, wait on `document.fonts`). The snap can feel like it fights your hand if tuned badly. Canvas labels need the DOM mirror to be accessible.

---

## 2. 197 Keys

`map-197-keys`

*The world as a keyboard. Every country one key. Press to speak.*

**The idea.** Every country is one key, all the same size, arranged so the world keeps its shape. Press one and it says hello. Sweep across them and the world plays like an instrument. Tuvalu is exactly as big as Russia, and that is the point: every hello counts the same.

**The map.** An equal-tile cartogram on a grid roughly 28 keys wide and 22 deep. The 197 country keys are coloured by region. Ocean cells are blank keys in a barely darker paper, so the board reads as one continuous keyboard. Under the map we add one full row of blank keys, the Southern Ocean row: 28 keys that work as a letter display. At rest each country key carries its two-letter ISO code in mono.

**What you do.** Press a key: it drops 3px with a click and says hello. While your finger is down, a bigger copy of the key pops up above it, the way a phone keyboard shows the letter you are pressing, carrying the hello in native script. Drag without lifting and every key you cross plays a soft marimba note (pitch from latitude, pan from longitude) and flashes its hello in the pop-up. Stop, and the key under you speaks. Let go to open it.

**First five seconds.** Paper white and a grid of blank keys. From 0.2s the 197 coloured keys pop up in a wave from the Pacific eastward, 0.8s in all. At 1.2s one key presses itself and blooms: "Sawubona", "sah-woo-BOH-nah", "hello in South Africa (Zulu)". At three seconds the bottom row flips to P R E S S · A N Y · K E Y. You are looking at a hello and 197 things that obviously want pressing.

**A country.** The pressed key grows out of its own cell. It never leaves its place on the map, it just gets bigger, clamped to the screen, in its region colour, with its neighbours still peeking round the edge. Inside: the hello in native script up to 140px, romanization, and the pronunciation with the stressed syllable in bold. Along the bottom edge sit five smaller keys: thank you, please, goodbye, one coffee please, and "+18". Each shows English on top, native script large, pronunciation below. Press to hear. One tiny line gives the gesture and the tip.

**Going deeper.** "+18" splits the big key into a keyboard of its own: four rows for Greetings, Manners, Ordering and Getting by, 23 keys. The world is a keyboard of countries, and a country is a keyboard of phrases. Hold a key to see its note or literal meaning. A country with several languages gets a short row of language keys at the top, each labelled in its own script.

**Speaking to it.** The Southern Ocean row is the ear. Mic on: the 28 blank keys bob with your voice like a level meter, and the words it hears flip into them, one letter per key: J A P A N. Longer sentences run through like a ticker. When it understands, the letters take the colour of the matching region and the country's key presses itself, click included, exactly as if a finger had done it. Narrator first, then the native voice. Not understood: the row shakes once and clears to S A Y · T H A T · A G A I N. While the site talks the row lies flat and dim.

In "my turn", when it listens in the language you are learning, the row merges into one wide key and shows what it heard as properly shaped text in the right direction, because Arabic or Hindi cannot be chopped into tiles.

Hands-off feels like a player piano: keys going down by themselves, one after another, a region at a time, with the voice following. "Next" presses a land neighbour. "Surprise me" sends a ripple across the board that stops on one key.

**Look.** Paper `#FAF8F3`, blank keys `#F0EDE6`, ink `#111111`. Five region colours, all bright enough to carry black text: Africa marigold `#FFB703`, Europe sky `#6FA8FF`, Asia coral `#FF6B5E`, Americas mint `#2CCB8F`, Oceania lilac `#B79CFF`. Keys have an 18% corner radius and a 3px skirt in the same colour mixed with 20% black. Bricolage Grotesque at 700 to 800 for Latin display (its narrow widths handle long hellos). JetBrains Mono 500 for ISO codes and letter tiles. Noto Sans at 700 for other scripts, optically scaled (CJK at 0.92, Arabic at 1.15) with extra line height so Thai and Devanagari stacks are never clipped. Native text is always centred in its key with the English label pinned top-left, so right-to-left phrases never fight the layout. No texture, no gradients.

**Motion and sound.** Keys go down in 90ms and come up in 140ms with a touch of overshoot. Opening is a 320ms grow from the key's own cell. The marimba is pentatonic so any sweep sounds good. One dry mechanical click.

**On a phone.** 28 keys across a phone is about 14px each: fine to look at, too small to press. So on touch the board fisheyes: keys within roughly 90px of your finger swell up to three times their size, like the macOS Dock, and the pop-up key shows the hello above your thumb. Slide to aim, lift to open. Pinch zoom works too. The open country fills the width with phrase keys in two columns. The listening row sticks to the bottom, above the safe area.

**The moment people share.** The sweep. Drag from Lisbon to Tokyo and you get a marimba run with thirty hellos flickering past your thumb. A close second: saying "teach me everything" and watching the board play itself.

**How we build it.** A CSS grid of real `button` elements, so focus, arrow keys and screen readers work for free. One hand-checked JSON of column and row per ISO code. FLIP animation with the Web Animations API or GSAP Flip. WebAudio for notes and clicks. No map geometry at all, which makes this the lightest to load and the safest to build.

**What could go wrong.** Tile cartograms bend geography, and some neighbours end up a key apart (region colour, gaps between continents and ISO codes help, and we should test it on people). The grid positions for all 197 need hand work in the Caribbean and Pacific. Speech synthesis cannot overlap itself, so the sweep is notes, not voices. The fisheye needs careful tuning. Colour must never be the only cue.

---

## 3. Murmuration

`map-murmuration`

*Six thousand starlings draw the world, then spell hello in any script.*

**The idea.** The world map is a flock: about 6,000 dots that behave like starlings at dusk. Touch a country and the whole flock lifts off the map and writes that country's hello across the sky in its own script. Then it finds its way home and becomes the world again.

**The map.** A dot matrix. Land is sampled onto a staggered lattice in an Equal Earth projection, about 6,000 dots at 3px on a 6px pitch on a laptop. Every dot knows which country it belongs to. Tiny countries are guaranteed a little triangle of three dots at their dot position, so all 197 are there and tappable. The dots never sit perfectly still: each one shimmers a pixel or two, so the map breathes.

**What you do.** Move over the map and the dots near you scatter, like birds from a hawk, while the country under you glows ember. Tap, and the flock pours upward from that spot and assembles the word. Swipe sideways (or use the arrow keys) and it re-forms into the next phrase. Tap the sky and it flies home to the map. Going from one country to another always passes through the map for a beat, with the next country glowing, so you never lose where you are.

**First five seconds.** A dusk sky. The birds are already in the air as a loose swirl. By two seconds they have poured into the shape of the world. One country glows, the flock lifts, and at about 2.6s it has written नमस्ते across the sky, with "namaste · nuh-muh-STAY · hello in India" in small type below. At four and a half seconds it drifts home and the caption says "touch anywhere".

**A country.** The word, made of birds, fills the top two thirds of the screen. Below it, in real text: the same phrase in native script (small, selectable), the romanization, the pronunciation, and the English meaning. Five small dots under that show where you are in the essentials: hello, thank you, please, goodbye, one coffee please. For the hello itself, the flock first flashes the greeting gesture for half a second (a bow, a wai, a handshake) before it writes the word.

**Going deeper.** Pull up from the bottom edge, or keep swiping past the fifth phrase, and four group names appear on the wire: Greetings, Manners, Ordering, Getting by. Pick one and swipe through it. Notes and literal meanings appear as a caption line. Other languages of the country are a vertical swipe away.

**Speaking to it.** There is a thin wire across the bottom of the sky. Turn the mic on and thirty or forty birds peel off the flock and land on it. When you speak, the wire vibrates with your voice and the birds bob. What it hears is set word by word just under the wire. When it understands, the birds on the wire take off together and lead the whole flock to the answer, so you can see that it heard you and where it is going. If it does not understand, they shuffle, one hops, and the caption reads "didn't catch that". While the site is speaking, the wire is still and dim.

"Slower" has the flock form the word one syllable at a time. "Surprise me" throws the flock into the air until it settles on somewhere new.

Hands-off feels like lying in a field at dusk watching starlings while someone quietly tells you words. It is slow and ambient. The sky takes the colour of the local time in the country being spoken: Tokyo at four in the afternoon is pale gold, São Paulo at four in the morning is indigo with the birds turned pale. On a long tour the sky moves through a whole day.

**Look.** Skies are two-stop gradients: dusk (the default) `#A9B4DC` over `#FBE3C2` with a rose band of `#F2C4B8`, day `#CFE3F1` over `#F4F1EA`, night `#0D1028` over `#272A52`. Birds are `#17151F` on light skies and `#FFF1D6` at night. The chosen country glows ember `#FF5A36` (or `#FFC46B` at night). Figtree at 300 and 500 for the few words of interface, italic for pronunciations. Soft film grain at 3% to stop the gradient banding. No chrome at all.

This is the concept that treats scripts best. The birds sample whatever the browser's text engine has shaped, so Arabic joins, Devanagari conjuncts, Thai stacks and Chinese characters all come out right for free. For right-to-left languages the flock assembles the word from right to left, so you feel the direction of the writing.

**Motion and sound.** Each bird is a spring toward its target plus a little curl noise and a little separation, with arrival delayed by distance from where you tapped, so it reads as a flock and not a tween. Formations settle in 900 to 1400ms. One sound: a rush of wings (a filtered noise swell) on every re-formation. No music.

**On a phone.** The flock drops to about 3,000 birds. In portrait the map is a band across the middle and the word uses the full height, wrapping to two or three lines. Because fingers are fat and Europe is small, touching and dragging shows the nearest country's name floating above your finger, and lifting selects it. Pinch to zoom the flock for dense regions.

**The moment people share.** The whole world dissolving into a word in a script you cannot read, then finding its way back into continents. People will tap Georgia, Thailand and Ethiopia just to watch the letters form.

**How we build it.** Canvas 2D with typed arrays (WebGL points through three.js if a phone struggles). At load, draw every country to a hidden canvas in a unique colour and sample the lattice: that gives each dot its country and gives us hit testing. For text, draw the phrase to an offscreen canvas, fit and wrap it, sample filled pixels on the same lattice and hand those positions to the birds. Spare birds circle as a loose halo. d3-geo for the projection. The wire uses the helper's input level, or pulses on interim words.

**What could go wrong.** Long phrases get hard to read in dots (the real text is always underneath, and the dots shrink and wrap). Slow phones (halve the flock, drop separation). Small countries are fiddly to hit (nearest-dot picking, the floating label, voice, typing). The map is gone while a word is up (one tap brings it back, and every transition passes through it). Motion sensitivity (crossfade the dots, no flight).

---

## 4. One Line

`map-one-line`

*The whole world in one unbroken line. Follow it and say hello.*

**The idea.** The entire world map is a single stroke that never lifts: it draws one country's outline, travels on, draws the next, through all 197 and back to where it began. You move along it like a finger along a thread, and each country says hello as the pen closes its border. The map draws itself as you learn, and what you end up with is your own one-line drawing of the world.

**The map.** One continuous line on an Equal Earth projection. The route is a closed loop worked out once and baked, favouring land neighbours so the pen mostly walks across borders. The line has pen pressure: full weight (2.25px) on outlines, a hairline (0.75px) when travelling between countries, drawn as soft arcs like flight paths. Small countries are a little curl at their dot position. The part not yet drawn is a ghost at 9% white, so the whole world is legible from the start and any country can be tapped.

**What you do.** Scrub. Scroll, swipe sideways, or press the arrow keys and the pen moves along the line, with the camera following the tip. Each notch is one country: the pen draws the outline in about 700ms and the hello writes itself beside it. Tap a ghost country anywhere and the pen races round the loop the short way to get there, drawing everything it passes. Pinch out to see the whole drawing so far.

**First five seconds.** Solid ultramarine. At 0.3s a white line comes in from the left edge, already moving, and draws Italy in one confident stroke. As the outline closes, "Ciao" writes itself next to it in large italic, with "chow · hello in Italy" beneath. The pen tip waits, a small yellow dot, with the ghost of the line leading off toward Slovenia. At three and a half seconds: "scroll, or say next". (The opening country comes from a short list with outlines everyone recognises, such as Italy, Japan and India, skipping your own.)

**A country.** The freshly drawn outline in white, filling about 40% of the view. Beside it, on whichever side has room: the hello in native script, large, revealed with a wipe in the direction that script is written. Under it the romanization and pronunciation in small sans, then one quiet line with the gesture and the tip.

**Going deeper.** Deeper is literally deeper. Swipe up (or press the down arrow) and the pen drops a plumb line straight down from the country, with a knot for each phrase: thank you, please, goodbye, one coffee please. Stop on a knot to hear it. Keep going and the line keeps going, down through all 23 phrases, with a small label where each group begins. English sits on one side of the plumb line and the native script on the other, starting at the line and flowing away from it. For right-to-left scripts the two sides swap, so the text always begins at the line. Going back up retraces the same stroke, as a pen would. A second language is a second plumb line beside the first.

**Speaking to it.** The pen tip listens. At rest it is a steady yellow dot at the end of the line. With the mic on, the line keeps drawing from the tip as a live trace of your voice, like a seismograph needle, and the words it hears ride along the trace in small italic. When it understands, the squiggle is pulled taut and becomes the travel stroke to the destination: your voice turns into the line that takes you there. Then the outline, then the narrator, then the native voice. If it does not understand, the trace fades like breath on glass and the tip gives a small shake. While the site is speaking the tip pulses and the trace is hidden. Steady means listening, pulsing means talking.

"Next" is the purest command here: the line simply continues. "Surprise me" whips the pen round the loop. In "my turn", the pen draws a circle as you speak, and how far the circle closes is your score.

Hands-off feels like watching an illustrator draw the world in real time while talking you through it. Unhurried, one country after another, and you can walk away and come back to a bigger drawing.

**Look.** Full-bleed ultramarine `#1C2DDB`. The line is white `#FFFFFF`, the ghost is white at 9%, the pen tip is lemon `#FFE45C`, secondary text is periwinkle `#C9CFFF`. Instrument Serif, regular and italic, for hellos and captions. Instrument Sans 500, tracked out, for romanization and labels at 12 to 14px. Noto Serif per script (and Noto Naskh Arabic) for native text, in white. The line has round caps and a 0.6px hand wobble baked in at load, so it looks drawn, not plotted. No other texture.

**Motion and sound.** The camera follows the tip on a critically damped spring, about 120ms behind. Scrubbing snaps softly to each country. The sound is a felt-tip on paper: filtered noise whose volume follows pen speed, panned by where the tip is on screen, with a tiny tick at each knot.

**On a phone.** It is a one-thumb site. Swipe sideways to travel, swipe up to go deeper, pinch out for the overview. In portrait the country fills 70% of the width and the hello sits below it.

**The moment people share.** Pinching out after a few minutes and seeing that every place you visited is one unbroken stroke. Then saving it: "23 hellos, one line" exports as an image of your own route.

**How we build it.** A one-off script picks each country's main outline from the low-res GeoJSON, simplifies it, orders the countries with nearest-neighbour plus 2-opt (with a bonus for land neighbours and a ban on crossing the antimeridian), rotates each ring to start nearest the previous exit, and writes one long polyline with index ranges per country. At runtime it is two SVG paths (outlines and connectors) revealed by one progress value with `stroke-dashoffset`, a camera transform driven by GSAP, and a small canvas overlay for the voice trace. The higher-resolution outline is swapped in for the country you are on.

**What could go wrong.** Long ocean crossings in the Pacific can look messy (hairline pressure and curved connectors make them a feature). Trackpad momentum needs careful snapping. Jumping far draws a lot at once (cap it at 1.2s). Archipelagos reduced to their main island may bother people from archipelagos (add the two or three largest islands as extra loops). The route script is the riskiest piece of engineering in this deck.

---

## 5. From Here

`map-from-here`

*The world drawn around you. Point anywhere and it says hello back.*

**The idea.** A map with you in the middle. Every direction on it is a true compass bearing from where you are sitting, and every distance is true. Aim a beam across it and the countries along that line say hello, nearest first. On a phone you aim by turning your body: face north-east from London and Japan answers from 9,560 km away.

**The map.** An azimuthal equidistant projection centred on the visitor, the kind radio operators pin above their desks. We place you from the browser time zone (no permission prompt), with a small label, "you, near Lisbon", that you can tap to change. Range rings every 2,500 km, compass ticks round the rim. The far side of the planet stretches around the outer edge, which is strange and correct: the rim is your antipode. Beyond 17,000 km countries simplify to dots so the smear stays quiet.

**What you do.** On a laptop, a beam runs from the centre to your pointer. Every country it crosses lights up, and their hellos string along the beam like beads in order of distance. The country under the pointer is selected and speaks. Click to lock on. On a phone the beam points to the top of the screen and the map turns with the compass, so you physically point at countries. Slide your thumb along the beam to choose how far.

**First five seconds.** Black. A white dot in the centre: "you, near Lisbon". A ring expands from it and the coastlines appear as the ring passes them, nearest first, like a sonar ping revealing the world. The beam makes one quick sweep and stops. An amber pulse runs back down it toward you and the readout prints: السلام عليكم, "as-salamu alaykum", "literally: peace be upon you", and "Morocco · SSE 158° · 560 km". By three seconds you have a hello and you understand that the middle is you.

**A country.** The beam locks, the country glows amber, and one line of instrument text gives bearing, distance and local time: "NNE 032° · 9,560 km · 16:18 there now". The readout shows the hello large in native script, then romanization and pronunciation in mono. Phrases work as call and response. Five English prompts sit by the centre: hello, thank you, please, goodbye, one coffee please. Tap one and a white pulse leaves you along the beam. The country answers with an amber pulse coming back, and the phrase prints as it arrives. The reply takes a touch longer from far away (0.15s plus up to 0.9s), so you feel the distance.

**Going deeper.** "More" opens the rest of the 23 in four short lists and each one sends and returns the same way. In "let me try", your attempt goes out as a pulse and the brightness of the echo that comes back is your score. The gesture and etiquette tip print as a last line of the log. Extra languages appear as numbered channels.

**Speaking to it.** Your voice is the transmission. With the mic on, the centre dot sends out rings as you speak, brighter when you are louder, travelling across the map to the rim. What it hears prints beneath the dot in mono capitals, like a radio log: "> HOW DO YOU SAY THANK YOU IN BRAZIL". When it understands, the beam swings to Brazil's bearing the short way round, your next ring locks on, and an amber ring comes back from Brazil to you. Then the narrator, then "obrigado" in a Portuguese voice. If it does not understand, the ring runs out to the rim, nothing returns, and the log says "> no reply, say it again". Rings going out mean it hears you. A pulse coming in means it is talking.

Hands-off feels like a night watch at a radio, or a lighthouse. The beam sweeps slowly clockwise on its own and each country it crosses checks in with its hello, near ones first. Say a region and the sweep narrows to that sector. "Next" steps outward along the beam. "Surprise me" spins the beam like a compass needle until it settles.

**Look.** Background `#0A0D10`, scope face `#0F1418`, rings and coastlines `#2B3A42` at 1px. Amber `#FFB23E` for the beam and for anything coming from them. White `#F4F7F5` for you and anything you send. Text `#EAF0EE` and `#7C8C93`. IBM Plex Mono for readouts, bearings and the log. IBM Plex Sans Light at 72 to 96px for the hello, using the Plex script families where they exist (Arabic, Devanagari, Thai, Hebrew, JP, KR) and Noto Sans for the rest, so the big word glows thin and bright on black. A slight phosphor bloom on lit elements and a fading wedge behind the beam. The readout is a single stacked column: a right-to-left hello is right-aligned in its own block with `dir="rtl"`, while bearings and the log stay left to right. Bead labels along the beam stay horizontal, never rotated, so complex scripts remain readable.

**Motion and sound.** The beam eases to the pointer with a little lag and leaves an afterglow. Rings travel at a constant speed. One sound for sending (a soft rising blip), one for receiving (a warmer falling one), and a faint tick as the beam crosses each border, which becomes a haptic tick on Android.

**On a phone.** This one is phone first. The scope is a full-width circle at the top with the beam pointing up, and the readout sits below. One tap enables the compass (iOS asks permission). Without it, you turn the scope with a finger like a rotary dial, with inertia. Permissions are asked one at a time and only when you reach for them: sound on first touch, compass when you tap the rose, microphone when you tap the centre dot.

**The moment people share.** Standing in the kitchen, turning slowly with the phone held out, and hearing "konnichiwa" from the direction Japan really is. Great-circle directions surprise almost everyone, and people will argue about them.

**How we build it.** d3-geo `geoAzimuthalEquidistant` rotated to the home point, on two canvases: a static map layer (rotated with a CSS transform when the compass moves) and a live layer for beam, rings and pulses. At load we compute each country's bearing, distance and angular extent from home, so "what is along this beam" is a lookup. Home comes from `Intl.DateTimeFormat().resolvedOptions().timeZone` matched against the dataset, with the browser language region as a tie-break. Compass through the DeviceOrientation API.

**What could go wrong.** The projection is unfamiliar (the opening ping, the "you" label, the range rings and the compass letters do the explaining). The antipode smears (fade the rim, use dots). The time zone guess can be wrong (the label is editable and nothing depends on it being right). Phone compasses drift and iOS needs a permission tap. Europe is crowded near the centre for European visitors (scroll or pinch changes the range).

---

## If I had to pick

**Murmuration** is the one I would put the studio's name on. It has the strongest single moment, it is the kindest to non-Latin scripts, and its voice mode is the most natural: birds on a wire that take off when they hear you.

**197 Keys** is the safest to build well in a few hours and the most fun for a five-year-old and a fifty-year-old alike.

**From Here** is the most original on a phone, and the only one that teaches you something about the planet as well as the language.

**Globe of Hellos** is the most beautiful still image. **One Line** is the most poetic and the riskiest to engineer.
