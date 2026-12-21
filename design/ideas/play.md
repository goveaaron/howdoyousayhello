# Play: five toys that teach you hello

Concept pitch for howdoyousayhello.com. Lens: Play.

The brief asks for a site that is "beautifully fun to interact with". I took that literally. Each concept below is a single toy: one object, one physical rule, one thing your hand wants to do again. The language content is identical in all five. What changes is the toy, the shape the world takes, and how your voice gets to play with it.

None of these is a map with a side panel. In each one the map itself is the plaything.

| | Concept | Kind of toy | The world is | Your hand | Your voice |
|---|---|---|---|---|---|
| 1 | Marble | Tilt toy | A plaster tray in relief | Tilts and rolls | Tilts the tray for you |
| 2 | Wordfall | Squishy type | 197 hellos set where the countries are | Pushes, pulls, shakes | Becomes a word that flies into the map |
| 3 | Sheet of 197 | Collecting | A perforated sheet of stamps | Tears | Prints the postmark |
| 4 | Next Door | Journey game | A web of borders | Slings | Crosses the border |
| 5 | Spin, Stop, Hello | Wheel of chance | A globe under a needle | Spins and brakes | Says "stop" |

## What all five share

- No intro, no sign-up, no instructions. The page opens already moving and already showing a hello with its pronunciation.
- Browsers will not play sound before the first touch, so the first hello is always complete on its own as text (native script, romanization, easy pronunciation). The first tap, drag or key press unlocks audio and speaks it.
- The opening country is never the visitor's own (guessed from the browser time zone, no location prompt) and is chosen from countries whose language has a voice on the device, so the first spoken hello always works.
- Where a device has no voice for a language, the pronunciation respelling moves up to hero size and the English narrator reads the respelling. The toy never goes silent.
- Each concept has its own way of switching the microphone on, described below. It is one tap, once. After that the shared voice helper listens continuously, and the design always shows three things: that it is listening, the words it is hearing right now, and what it understood.
- Everything works without the microphone. Every country is also reachable without the toy: type a name anywhere and the toy goes there, and a plain list of all 197 countries is there for keyboards and screen readers. With reduced motion on, physics becomes short fades.
- Anything meant to be read is real text with the right language and direction set, so Arabic joins, Devanagari stacks and right-to-left lines run right to left. Fonts for each script load on demand from the Noto families, matched in weight to the concept's Latin face.
- Where a country has several languages, its headline hello leads and the others are one step away inside "go deeper".

---

## 1. Marble

**Tilt the world. Where the marble settles, you say hello.**

id: `play-marble`

### The pitch

The world is a white plaster tray with one blue glass marble on it. Tilt the tray and the marble rolls across continents, ticking over borders. Wherever it comes to rest, that country says hello. It is the wooden labyrinth game with the walls taken out and the whole planet put in.

### Map form

A flat world map in the Equal Earth projection, pressed into the tray as a shallow relief. Land sits a hair higher than sea. There is no colour on the map at all, only a highlight along one side of every coast and a shadow along the other. Borders are fine grooves. Every country has a small dimple at its dot position, which gives the marble 197 places to settle, Nauru and San Marino included.

### Core interaction

Tilt. On a phone, tilt the phone. On a laptop, press anywhere and drag as if pushing down on that side of the tray, or flick the marble directly. The marble has weight, rolling friction and a soft bounce off the rim. As it slows, the nearest dimple pulls it in and it seats with a clack.

Tap any country and the tray tilts itself to roll the marble there, so nothing depends on dexterity. The camera follows the marble: wide when it is moving fast, easing in to about three times closer as it slows. That is what makes Luxembourg hittable.

### First five seconds

A white tray, softly lit. At 0.3 seconds a blue marble drops in from above, bounces once, rolls a short way and seats in a country. That country lifts by a millimetre and its hello presses itself into the plaster beside it: "Ciao", then "CHOW", then "Italy". By second two you have read a hello. By second four your hand is already tilting.

### Country view

The marble sits in its dimple. In the caption area (lower left on a laptop, lower third on a phone) the hello is debossed large in native script, the romanization under it, the easy pronunciation in small capitals with the stressed syllable heavier, then country, capital and greeting gesture as one small line.

Around the seated marble five shallow pockets open in an arc: thank you, please, goodbye, one coffee please, and more. Nudge the marble into a pocket, or tap the pocket, and that phrase takes over the caption and is spoken. The marble is the cursor for the whole site.

### Going deeper

The "more" pocket flips the tray over. The underside is a marble run: four grooves, one for each group (Greetings, Manners, Ordering, Getting by), with a notch for each of the 23 phrases. Drop the marble into a groove and it rolls to the first notch, stops, says the phrase and waits. Tap, or say "next", to release it to the next notch. Literal meanings ("Peace be upon you") are engraved small beside their notch. The rim of the underside carries the etiquette tip, the local expressions, the language's own name in its own script and its one-line tip.

### Voice

The on switch is a line engraved on the top rim: "or just say a country". Tap it once to allow the microphone. From then on the rim is the transcript. Words are pressed into the plaster as you say them, shallow while the site is still guessing, deeper once they are final. The word it acted on ("Japan") stays and the rest smooths away.

The marble is the listening light. Its inner glow brightens and dims with your voice, and it goes clear and still while the site itself is talking.

Say "Japan" and you watch the tray tilt by itself and the marble roll across Asia to get there (never longer than 1.6 seconds, however far). The narrator says "In Japan, hello is" and a Japanese voice says the word. "Again" makes the marble hop once in its dimple and repeat. "Slower" replays at 60 percent speed while the marble rolls along the romanization one syllable at a time. "Next" tips it into the next pocket. "Surprise me" tosses it into the air and it comes down somewhere new. "Let me try" turns the marble to clear glass: your attempt fills it with blue in proportion to the score, and a good one rings like a struck glass.

**How hands-off feels:** a kinetic desk sculpture you can talk to. Left alone, the tray tilts itself slowly and the marble wanders from neighbour to neighbour, saying hello, thank you and goodbye in each before rolling on. Calm and a little hypnotic. Any word from you interrupts it.

### Visual language

- Plaster `#F2EFE9`, shadow `#D6D0C4`, highlight `#FFFFFF`, marble cobalt `#1F4FFF` with an inner glow of `#9DB8FF`, small text `#1B1B1F`. One material, one colour.
- Hello in Instrument Serif. Other scripts in the Noto Serif families (Noto Serif JP, Noto Naskh Arabic, Noto Serif Devanagari and so on). Everything else in Inter Tight 500, small capitals for pronunciation.
- A 3 percent plaster grain. Light from the top left that shifts as the tray tilts, which sells the tilt better than any amount of 3D.
- Debossed text is what keeps unfamiliar scripts beautiful here: Thai or Georgian pressed into plaster reads as an inscription, not a font sample.
- Right-to-left hellos are right-aligned in a caption block that moves to the lower right, and in "slower" the marble rolls along them from right to left.

### Motion and sound

Marble physics at 60 frames a second. A rolling sound made from filtered noise that gets louder and brighter with speed, and softer over sea than over land. A glass tick at every border groove. A clack on seating. On Android, an 8 millisecond vibration at each border. The tray never tilts more than 8 degrees.

### On a phone

The tray is bigger than the screen, about one continent wide, and the camera follows the marble. A thumbnail of the whole tray is engraved in the top corner so you know where you are. Tilting the phone rolls the marble. iOS asks for motion access on the first touch; if the answer is no, dragging tilts the tray and nothing is lost. The caption sits in the lower third, readable above the thumb.

### Signature moment

You hand your phone to a friend and say nothing. They tilt it, the marble rolls across Europe ticking over borders, drops into Italy with a clack, and the phone says "Ciao".

### Build notes

Canvas 2D. Countries are drawn once with d3-geo into offscreen layers. The relief is two offset copies of the coast and border strokes (one light, one dark) whose offset follows the tilt. A hidden canvas with every country painted a unique colour answers "which country is the marble on" in constant time. A hand-written integrator runs the marble: tilt acceleration, friction, rim bounce, dimple attraction below a speed threshold. DeviceOrientation for tilt, Web Audio for the rolling noise and ticks, GSAP for camera and captions, CSS perspective for the flip to the underside.

### Risks

- Marbles are imprecise. Dimple magnets, speed zoom and tap-to-roll all have to be in from the first hour.
- iOS motion access is a second prompt on top of the microphone. Drag-to-tilt has to feel like a first-class control, not a fallback.
- Skeuomorphism turns kitsch quickly. Hold the line at one material and one colour.
- First thing to cut if time is short: the marble-run underside becomes a plain engraved list.

---

## 2. Wordfall

**A world made of hellos that you can shake apart.**

id: `play-wordfall`

### The pitch

There is no drawn map. The world is set in type: 197 hellos, each in its own script, each sitting where its country is. "Bonjour" is France. "こんにちは" is Japan. Every word is a physical object on a spring, so you can push them, pull them, squeeze them, and shake the whole world into a heap.

### Map form

A typographic map. Each country's own headline hello ("G'day", "Servus", "Kia ora") is placed at the country's position in the Equal Earth projection and sized by the square root of its land area, between 11 and 64 pixels, then relaxed so no two words overlap. Behind the words, a ghost of the continents in a tone barely darker than the paper keeps the geography honest. At world scale the smallest countries shrink to a dot; zoom in and each dot unfolds into its word. Nothing else is drawn.

### Core interaction

Push, pull, squeeze. The pointer is a solid object: sweep it through Europe and the words scatter and wobble back. Pull a word and its spring stretches; let go and it snaps home with a little overshoot and says itself. Tap a word, or pull it far enough, and it comes off its spring and grows to fill the screen. Press and hold any word to squeeze it: it stretches wide, its syllables drift apart, and the voice says it slowly. Squeeze means slower, everywhere on the site.

And shake. Shake the phone, press the space bar or throw the map hard, and gravity switches on. All 197 hellos drop into a heap at the bottom of the screen. Tilt the phone and the heap slides. Two seconds later they fly back into the shape of the world.

### First five seconds

Blank paper. Then 197 hellos fall from the top and bounce into place, west to east, and in under two seconds the pile has become the world. One word is already large and orange with its pronunciation under it: "Olá · oh-LAH · Brazil". Move the mouse and the words get out of its way.

### Country view

The chosen word grows to hero size (up to 22 percent of the viewport width) and shoves the rest of the world outward, so the other hellos crowd the edges of the screen, nearest neighbours closest. Under it: romanization, the easy pronunciation with the stressed syllable in the heavy weight, then country and gesture in one small line. Four more words drop in and stack below: thank you, please, goodbye, one coffee please. Each is a word you can tap to hear, squeeze to hear slowly, or flick away.

### Going deeper

Throw the hello upward, or say "more", and the rest of the language tumbles in: 23 phrases in four loose piles. Drag one phrase against another and they snap together like fridge magnets. Snap "hello", "one coffee please", "thank you" and "goodbye" into a line and the site performs it, in order, as a tiny conversation. Notes and literal meanings hang off their word as a small tag on a string. The language's own name in its own script, its family and its tip sit in one line at the foot.

### Voice

A thin baseline runs along the bottom of the page with three small words resting on it: "say a country". Pluck the line once to allow the microphone. After that the line is a string that vibrates with your voice.

What you say is set in type on that line as you say it, in grey, in the same typeface as everything else. Your words become objects in the world. When the site understands, the word that mattered turns orange, lifts off the line, flies into the map and knocks into its target, which bounces and grows. If it does not understand, your words slide off the end of the line and drop out of the page. No error message needed.

When the site speaks, the string goes still and the hero word pulses once per syllable. "Again": the word bounces and repeats. "Slower": it stretches. "Next": the next phrase shoulders the current one aside. "Surprise me": the world shakes into a heap and one word hops out. "Let me try": the word empties to an outline and fills with ink from the start of its reading direction as far as your score deserves. A full fill makes it bounce.

**How hands-off feels:** a pop-up book reading itself aloud. Words fall, speak and get nudged aside by the next. Brisk and a bit funny. Left alone it teaches six hellos from one region, shakes, and deals six more.

### Visual language

- Paper `#F6F3EC`, ink `#111111`, continent ghost `#EEEAE1`, signal orange `#FF4F1F` for the active word and for your voice, grey `#8A857B` for words still being heard. Black, paper and one orange. That is everything.
- Latin in Bricolage Grotesque, a variable face whose weight and width axes drive the squeeze and the bounce. Pronunciation in DM Mono.
- Other scripts in the Noto Sans families at matching weight (JP, KR, SC, Arabic, Hebrew, Devanagari, Bengali, Thai, Ethiopic, Georgian, Armenian).
- This is the concept where non-Latin scripts are the star. The map is an atlas of the world's writing, and Asia looks nothing like Europe.
- Joined and stacked scripts are always handled as whole words and never split into letters, so Arabic keeps its joins and Thai keeps its marks. Right-to-left phrases stack against the right edge and fill with ink from the right.

### Motion and sound

Rigid-body physics with heavy damping, so everything settles in about 600 milliseconds. Every collision is a soft wooden-block tick pitched by the size of the word. The heap landing is a clatter. Width and weight animate when a word is squeezed or lands.

### On a phone

In portrait the world is shown one region at a time. Swipe sideways and the next region's words slide in, with a row of five dots as the only navigation. Shake for the heap (the iOS motion prompt comes on first touch; a two-finger flick does the same without it). The hero word fits itself to the width. Phrases stack within reach of the thumb.

### Signature moment

Shake your phone and the whole world collapses into a pile of hellos, slides about as you tilt, and then flies back into a map.

### Build notes

Matter.js for the bodies and springs (about 220 rectangles, trivial). Canvas 2D for the map, with each word rasterised once to a bitmap and re-rasterised at zoom thresholds, so the browser does the shaping. Home positions from d3-geo plus a one-off collision pass with d3-force. The hero word and phrase stack are real DOM text, swapped in as the canvas word reaches hero size. FontFace API to load scripts on demand. DeviceMotion for shake.

### Risks

- Europe, West Africa and the Caribbean are crowded. The dot-to-word zoom and the region paging on phones need tuning by eye.
- A dozen scripts is a lot of font. Load by region, show the system fallback first.
- Physics can read as mess. A strict type scale, one colour and strong damping keep it composed.
- First thing to cut: the magnet conversations. Keep the shake.

---

## 3. Sheet of 197

**Tear off a country. Cancel it with your own voice.**

id: `play-sheet-of-197`

### The pitch

The world is one perforated sheet of 197 postage stamps. Every country is the same size and each is printed with its hello. You tear one off, learn it, and then you postmark it by saying hello out loud. The wavy lines of the postmark are the shape of your own voice. The sheet keeps your postmarks, so it slowly becomes a record of every hello you have learned.

### Map form

A tile-grid cartogram: one equal stamp per country, arranged so the world still reads. The Americas run down the left, Europe sits top centre over Africa, Asia spreads to the right, Oceania is bottom right, and the unprinted gutters between them are the oceans. Tuvalu is as big as Russia, which settles the tiny-country problem for good.

Each stamp is a flat block of one ink with the hello knocked out in paper colour, the ISO code where the price would be, and a small line drawing of the country's greeting gesture (bow, wai, handshake, hongi) as its vignette. Ink colour is the region.

### Core interaction

Tear. Press a stamp and drag: the perforations pop one by one along the edge you are pulling from, the stamp pivots on its last attached corner, and it comes away with a curl. Let go and it settles in the middle of the screen at full size. A plain tap makes the stamp tear itself off, so nobody has to learn a gesture.

At world scale the stamps are small, so the cursor carries a collector's loupe: a round lens that enlarges the stamps under it until the hellos are readable.

### First five seconds

The sheet is already on the counter, zoomed to a block of about twenty stamps near your part of the world, every hello readable. One stamp tears itself off with a small rip, lands in the centre and shows "Merhaba · MEHR-hah-bah · Türkiye". The hole it left in the sheet is its exact place in the world.

### Country view

The torn stamp at full size: hello large in native script, romanization and pronunciation along the foot, the country name around the frame the way stamps carry it, the gesture vignette in the corner. It is the first of a strip of five joined by perforations: hello, thank you, please, goodbye, one coffee please. Swipe along the strip or tear your way down it. Each stamp speaks as it reaches the centre.

### Going deeper

Unfold the strip into a booklet pane: all 23 phrases as a block of stamps in four rows, one row per group, each row a tint of the country's ink. The margin of the pane, where real sheets carry their printing notes, holds the etiquette tip, the local expressions, the language's name in its own script and the literal meanings.

The margin of the big sheet sets small collecting quests in tiny type: "Complete the set: the Nordics, 5 stamps". "Every country that bows". "Hellos that mean peace". A finished set gets a single gold line around its block.

### Voice

The bottom margin of the sheet is printed with five fine parallel lines, the kind a cancelling machine leaves, and a line of small type: "say a country aloud, tap once". Tap it to allow the microphone. Those five lines are now live: flat when it is quiet, rippling with your voice when you speak.

Words you say are typed along the margin in monospace as they are heard, as if by a clerk. The part the site understood gets boxed with a small rubber stamp: JAPAN. The sheet slides, the Japan stamp tears itself off, the narrator says "In Japan, hello is" and a Japanese voice says it. "Next" moves along the strip. "Again" and "slower" repeat. "Surprise me" lets a random stamp flutter out of the sheet.

The key move is "let me try", which hands-off mode offers after every hello. You say the hello and a round postmark thumps down on the stamp with the capital city and today's date in its ring. Its wavy cancel lines are drawn from the loudness curve of your attempt, so no two are alike. A good attempt prints dark and crisp. A weak one prints faint, and the narrator offers another go for a darker mark. Without a microphone, press and hold a stamp to cancel it with a standard postmark.

**How hands-off feels:** a quiet post office counter. Tear, read aloud, your turn, thump. A steady rhythm of about twelve seconds a country, and after ten minutes there is a row of stamps with your voice printed on them.

### Visual language

- Counter (the page background) blotter green `#1E3B33`. Sheet paper `#F3ECDA`.
- Five stamp inks, the classic definitive colours: carmine `#B8252F` for the Americas, ultramarine `#2A4B9B` for Europe, emerald `#1F7A54` for Africa, ochre `#C58B1E` for Asia, violet `#5B3A8C` for Oceania.
- Postmark black `#16130F` at 85 percent, multiplied over the ink. Gold line `#C9A227`.
- Hello in Fraunces 600 with its soft optical cut, which looks engraved. Noto Serif families for other scripts. ISO codes, margin notes and the transcript in DM Mono.
- Flat inks, a hard grid, half a pixel of misregistration, a faint guilloche pattern behind each hello, and no fake ageing.
- Hellos scale to fit their frame and may break onto two lines. Right-to-left scripts sit centred in the stamp like any other, and for those languages the strip of five runs right to left, first stamp on the right.

### Motion and sound

Perforation pops whose rate follows the speed of your drag. Paper curl in CSS 3D. The postmark lands with a thump, a random tilt of up to 7 degrees and a moment of ink spread. The sheet pans with weight. Haptic ticks on Android for each perforation.

### On a phone

The sheet pans and pinches and opens four stamps across. Pinch out for the whole mosaic, which reads as a colour map of the world. Tearing is a thumb drag. The torn stamp fills the screen; swipe for the strip. No loupe on touch: pinch instead.

### Signature moment

The postmark. "See that wavy line? That's me saying konnichiwa."

### Build notes

DOM and SVG, no canvas. Stamps are grid items placed from a precomputed world tile grid (start from an open-source one, add the missing countries, tune by hand). Perforations are a CSS mask. GSAP with Draggable and Flip handles tear, settle and unfold. The postmark is an SVG whose cancel lines are a path built from microphone level samples taken during the attempt. localStorage keeps the collection. Web Audio for pops and the thump.

### Risks

- Tile grids always bend geography somewhere (the Caribbean, the Pacific, the Balkans). It needs an afternoon of hand tuning and faint region names in the gutters.
- Stamps can go twee. Flat colour and a hard grid keep it modern.
- The voice-shaped postmark needs the raw microphone level alongside the helper's score. If that is awkward, draw the curve from the score and the syllable count instead.
- First thing to cut: the loupe. Zoom instead.

---

## 4. Next Door

**Every border is one hello away. Sling yourself across.**

id: `play-next-door`

### The pitch

The world as a web of neighbours. Every country is a bead and every land border is an elastic thread between two beads. You are always standing in one country, and the countries next door are right there on the ends of their threads. Pull back, let go, and you are slung across the border into the next hello. Travelling is the game.

### Map form

A constellation. 197 beads at their true positions, joined by a thread wherever two countries share a land border. No coastlines. The continents appear anyway: Africa is a dense net, Europe a tight knot, the Americas a long chain hanging from Canada. Island nations are loose beads tied to their two nearest countries by dotted sea threads, so the whole world is one connected web and every country can be reached by hopping.

A thread glows a little warmer when the countries at both ends share a language, so you can see Spanish run from Mexico to Argentina.

### Core interaction

Sling. Drag your bead away from a neighbour and its thread stretches. Release, and you are catapulted across the border with a plucked note, and the new country says hello. Tapping a neighbour does the same without the wind-up. Pluck any thread and both ends say hello to each other, one after the other: "Hola", "Olá".

The whole web is on springs: drag any bead and the continent wobbles. Zoom out to see everything, tap any bead, and you travel there along the shortest chain of borders, bead by bead.

### First five seconds

Night. One bead in the middle: your own country, with "you are here" beside it for half a second. Then it pulls back by itself and slings you over a border. The camera lands on the neighbour and its hello is large on the screen: "Bonjour · bon-ZHOOR · France". You have learned a hello and seen the entire mechanic without being told anything.

### Country view

Your bead, large, slightly left of centre. The hello beside it in big light type, romanization and pronunciation below, then capital, gesture and etiquette tip in one quiet line. The neighbours sit around it at their real compass bearings, each with its own hello in small type on its thread. North is up, and you can always see what is next door.

Four small moons orbit your bead: thank you, please, goodbye, one coffee please. Flick a moon and it swings to the front and is spoken.

### Going deeper

Pinch into your bead and it opens into its own small constellation: 23 phrase stars in four clusters, joined by threads in a sensible order. You hop from phrase to phrase exactly as you hop from country to country. Same toy, smaller scale. The local expressions are three stars off to one side.

One line at the foot of the screen proposes a journey: "Lisbon to Vladivostok in five borders". "Cape Town to Cairo". "Cross the Pacific by island". Finish one and the threads you travelled turn gold and stay gold. A small counter keeps your borders crossed.

### Voice

A loose thread hangs down from your bead with "say a place" at the end of it, like a light pull. Tug it once to allow the microphone. From then on the ring around your bead breathes with your voice, wider as you get louder. The bead you are standing on is the microphone.

Your words are strung on that hanging thread as you say them, one small bead per word. When the site understands, the word that mattered turns gold and the thread whips off toward the destination. If it does not, the thread goes slack and the word-beads slide off the end.

Say "Thailand" from Portugal and the site travels overland, about four borders a second, each country's hello flickering past like a station name with a plucked note. Then it lands, the narrator says "In Thailand, hello is" and a Thai voice says it. "Next" slings you to the nearest neighbour you have not visited. "Back" returns along the thread. "Again" and "slower" replay while the thread vibrates. "Surprise me" is a long shot across the world.

With the microphone on you can also cross a border the proper way: say the neighbour's hello well enough and the thread pulls you through. Your attempt is the passport check.

**How hands-off feels:** a night train. Say where you want to go, or say nothing, and the site travels border by border with a hello, a thank you and a goodbye at each stop and a few plucked notes between. You always know where you are, where you came from and what is next.

### Visual language

- Night `#0B1020`. Threads cream `#E8E2D0` at 35 percent, one pixel wide. Beads `#F4EFE3`. Your bead coral `#FF6B4A`. Gilded threads `#F5C451`. Quiet text `#8C93A8`.
- Hello in Space Grotesk Light at large size, labels in Space Grotesk Medium, codes and counters in Space Mono. Other scripts in Noto Sans at weight 300, which looks lovely thin on dark.
- No texture, no bloom. Flat vector on flat navy with one soft halo on the bead you are standing on.
- Text hangs off the bead. For left-to-right scripts the hello sits to the right of the bead and reads away from it. For right-to-left scripts it sits to the left, right-aligned, and also reads away from it. The composition mirrors instead of breaking.

### Motion and sound

The mesh is a spring system. A plucked thread shows a standing wave that dies in 600 milliseconds. Every thread has a pitch set by its length (short borders high, long borders low) on a pentatonic scale, played by a plucked-string synth. So every route in the world has its own tune.

### On a phone

This is the concept that suits portrait best: one bead in the middle, neighbours around it, hello in the top third, moons within reach of the thumb. Drag the bead to sling. Pinch out for the whole web. The quest line sits at the bottom.

### Signature moment

Say "Thailand" in Lisbon and watch the site skip across eight borders, hellos flickering past, the route playing its own melody, landing on สวัสดี.

### Build notes

Canvas 2D for the web (197 beads, roughly 320 land threads plus the sea threads). A small verlet spring system anchored to d3-geo positions. Breadth-first search for routes. A Karplus-Strong pluck in Web Audio. GSAP for the camera. A DOM overlay for all readable text. Sea threads are computed once with d3.geoDistance, with a check that the graph is fully connected. Progress in localStorage.

### Risks

- It is the most abstract map of the five. Region names at world zoom and an optional coastline at 6 percent opacity when fully zoomed out keep people oriented.
- Dense knots (Europe, West Africa) need relaxing so beads do not sit on top of each other.
- A dozen speech calls in a row are slow, so on the way the hellos are text and notes, and only the arrival is spoken.
- Island nations must not feel second class. Give them quests of their own.
- First thing to cut: the phrase constellations. Use the four moons plus a plain list.

---

## 5. Spin, Stop, Hello

**Spin the globe, put your finger down, say hello there.**

id: `play-spin-stop`

### The pitch

Everyone has played this one: spin the globe, put your finger down, and that is where you are going. This is that game, built with enough weight and sound that you cannot leave it alone. The globe is a wheel of fortune with 197 prizes.

### Map form

A real globe, drawn as about 9,000 ink dots on land and nothing at all on the sea. It is bigger than the screen and sits low, so you see a dome, as if you were leaning over it. A thin needle hangs from the top of the page to the middle of the dome. That is your finger. Borders only appear near the needle. Countries you have greeted keep their dots white, so the globe slowly turns white as you play.

### Core interaction

Spin and stop. Flick the globe in any direction and it spins with real momentum. Every border that passes under the needle is a ratchet click, and the country name above the needle ticks over on a split-flap readout. Press and hold anywhere to brake, which is putting your finger down. Or let it run: it slows, the clicks spread out, tick, tick, and it settles.

If the needle ends over open sea, the globe keeps drifting to the nearest coast. Every country, however small, has a minimum catch radius, so Malta is as winnable as Russia. Drag slowly and it is a precise, ordinary globe, and it zooms in as it slows.

A second, smaller wheel picks the phrase: a drum at the edge of the screen with the same physics and the same click.

### First five seconds

The page opens mid-spin. The globe is turning fast, the needle is flexing at each border, the readout is flickering through names. Over two and a half seconds it slows and lands. The country fills solid white from the needle outward and the hello flips in: "Kia ora · kee-OR-ah · New Zealand". You did nothing, you learned a hello, and you know exactly what to do next.

### Country view

The hello across the top in very large, wide, heavy type. Romanization and pronunciation under it. The needle points down from the words to the country, filled white on the dome. The etiquette tip and gesture sit in one line under the pronunciation.

The phrase drum sits at the right edge like one reel of a slot machine: hello, thank you, please, goodbye, one coffee please, then on through all 23, with a heavier click at each group boundary. Flick it and it rolls. The phrase under its pointer is shown and spoken.

### Going deeper

Keep rolling the drum past the first five and you are into the full 23, with literal meanings and notes appearing under the phrase.

And one small game, started by saying "play" or double-tapping the needle. The site says a hello out loud without showing it, and you spin to where you think it belongs. Right, and the country fills white and joins your globe. Wrong, and the needle shakes its head and the globe turns to show you the answer.

### Voice

Between landings the split-flap readout rests on the words SAY SPIN. Tap it once to allow the microphone. Now the needle is the microphone: when it is listening it trembles along its length with your voice, like a reed, and it hangs dead still when the site is talking.

What you say flips onto the readout as you say it. The flaps keep turning while the site is unsure, then the word it understood locks in bold and the rest flip away.

"Spin" or "surprise me" spins the globe. Then the best one: "stop". You say "stop" and the globe brakes under the needle, which is the childhood game played with no hands. "Japan" turns the globe the short way round to Japan with a slight overshoot and a click. "How do you say thank you in Brazil?" turns the globe and rolls the drum. "Next", "again" and "slower" do what they say. "Let me try" empties the country back to dots, and your attempt fills it white again as far as the score.

**How hands-off feels:** a game show for one. "Spin." Tick, tick, tick. "In Mongolia, hello is: sain uu." It runs thank you and goodbye, then spins again by itself, dealing countries you have not seen first. All suspense and reward. Leave it running in the kitchen and it will hand you a new country every fifteen seconds until you say "stop".

### Visual language

- Field marigold `#FFC83D`. Ink `#151515` for dots, needle and all text. White `#FFFFFF` for the landed country and greeted dots only, never for text. A deeper marigold `#E5A91F` for dots near the far edge, for depth. Three colours and a shade.
- Hello in Archivo at weight 800, width 125. Readout in Big Shoulders Display 800 uppercase, which is exactly what split-flaps want. Small text in Archivo 500.
- Other scripts in the heaviest Noto Sans cuts (Noto Sans JP 900, Noto Sans Arabic 800, Noto Sans Devanagari 800).
- The readout only ever carries Latin capitals (country names and your own words). Hellos in other scripts are never chopped into flaps: the whole word turns over as one panel.
- For right-to-left scripts the layout mirrors: hello right-aligned from the right edge, drum on the left.

### Motion and sound

Trackball rotation with inertia and friction. One ratchet click per border, pitch rising with speed, and the needle flexes on each one. A soft thunk on landing, then the white fill spreading from the needle point. Flaps flip. Haptic ticks on Android.

### On a phone

In portrait the dome fills the lower 60 percent, the hello sits above it and the needle drops from the text to the globe. The phrase drum turns sideways into a horizontal reel between the two. Flick with a thumb, hold to stop. It is a one-thumb toy.

### Signature moment

Flick hard. The ratchet rattles, the names blur, it slows, tick, tick, and it lands on a country you have never once thought about, and that country says hello to you. Then you pass the phone: your spin.

### Build notes

three.js for the dots (one Points object, rotated on the GPU) with a canvas 2D overlay using d3-geo's orthographic projection at the same rotation for the nearby borders and the white fill. The dots are generated once by sampling a Fibonacci sphere against an equirectangular canvas in which every country is painted a unique colour. The same canvas answers "which country is under the needle" in constant time every frame. Quaternion drag with inertia. CSS 3D for the flaps. Web Audio for clicks.

### Risks

- A globe is the answer everyone expects, so this one lives or dies on feel. Mass, friction, the click and the settle need real tuning time.
- Chance favours big countries. Catch radii, coast drift and unseen-first dealing in hands-off mode correct it.
- Text must stay ink on marigold (about 12 to 1 contrast). White is for shapes only.
- On old phones, halve the dot count.
- First thing to cut: the guessing game.

---

## If I had to pick one

**Next Door** is the idea nobody else will have. It is the only concept where moving through the world is the lesson, it turns the land-neighbour data into the whole experience, and its hands-off mode (a journey with stops) is the most natural answer to "just speak to it".

**Spin, Stop, Hello** is the surest hit. Everyone understands it in one second, saying "stop" out loud is a perfect voice moment, and the opening five seconds need no help at all.

**Wordfall** makes the best screenshot and treats the world's scripts with the most love. **Marble** is the one people will hand to a friend on a phone. **Sheet of 197** is the one people will come back to, because it keeps what you have learned.

My order for a first build: Next Door, then Spin, Stop, Hello.
