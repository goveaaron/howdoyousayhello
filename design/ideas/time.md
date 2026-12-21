# How Do You Say Hello

## Five concepts through one lens: time, light and atmosphere

A hello is something you say at a time of day. The planet is never all awake at once: right now someone is
saying good morning over a first coffee and someone else is saying goodnight. Every concept below turns the
site into a live picture of that, so it is never quite the same page twice, and each one gives a different
reason to open it again tomorrow.

I wrote this at 07:18 UTC on 19 December. Wherever an example says "right now", it is what the concept would
really show at that minute.

| | Concept | Map form | You do this | Mood | Why you come back |
| --- | --- | --- | --- | --- | --- |
| 1 | First Light | Dotted globe lit by the real sun | Grab the sunrise and pull it round the planet | Early morning, hopeful | The dawn has moved, so the first hello is new every hour |
| 2 | Meridian | The Earth from above the pole, as a 24-hour dial | Sweep one red hand around the clock | Precise, quiet, mechanical | It is a working clock you leave open |
| 3 | Night Walk | A star chart: one star per country, borders as constellations | Walk star to star across borders | Late, intimate, whispered | Your sky fills in as you greet all 197 |
| 4 | Drift | Thousands of seasonal particles settled on the land | Gather the world into a word, scatter it with your voice | Slow, generative, meditative | A shared hello of the day, and the seasons really change |
| 5 | Meanwhile | 197 equal portholes, each a live sky | Open a window, swipe through the hours | Wistful, cinematic | The weather is never the same twice |

### Ground rules all five share

- **Sound needs one touch.** Browsers will not speak before the first tap or key press. So every opening is
  designed to teach silently (word, romanization and pronunciation are on screen within three seconds), and
  the first tap anywhere turns the sound on. The microphone invitation is part of each design, never a wall.
- **Scripts are treated with respect.** Native text is real HTML with `lang` and `dir` set from the data. It
  always sits on a straight baseline: never on a curve, never letter-spaced, never split into glyphs, because
  Arabic, Devanagari and Thai fall apart when you do that. Every layout centres the phrase, so right-to-left
  text needs no mirrored layout. Romanization and pronunciation sit beneath it, left to right. Font stacks
  name the Noto family for each script and end in system fonts; Google Fonts serves them in slices, so only
  the scripts actually on screen are downloaded.
- **The pronunciation line is always visible**, since some devices have no voice for some languages.
- **No voice, no problem.** If the microphone is refused or the browser cannot listen, the listening element
  stays in its quiet state with one short line on how to turn voice on, and touch does everything.
- **The address always says where you are** (`#japan`), so every state can be shared.
- **Reduced motion** swaps every flight and sweep for a crossfade.

---

## 1. First Light

*The site opens wherever the sun is rising.*

A dark globe lit by the real sun. The page opens on whichever country the sunrise is touching this minute,
and you can grab the line of dawn and pull it around the planet, setting off a wave of greetings as it goes.
It is the purest answer to the lens: the first thing anyone says in a day is hello, so the site lives where
the day begins.

**Map form.** An orthographic globe drawn only as fine dots on land, about 5,000 of them: no outlines, no
fills, no ocean. Each dot takes its colour from the real angle of the sun at that spot: indigo at night, a
violet band of twilight, a thin peach seam exactly where the sun is coming up, warm cream in daylight. The 29
countries too small for a shape get one slightly larger dot. The globe sits low and large, cut off by the
bottom of the screen, like a planet seen from a window.

**Core interaction: grab the dawn.** The sunrise line is a soft glowing band about 48px wide, and you can
take hold of it. Pull it west and time runs forward: the band slides over the continents, and each country it
crosses lifts its greeting out of the light for a moment with a soft chime. Stop, and the country under your
finger opens and speaks. Let go for three seconds and the line glides back to the true present. Dragging
anywhere else spins the globe the way you expect. Tapping any country opens it in whatever light it really
has.

**First five seconds.** Indigo screen. At 0.4s the globe fades up, already turned to face the dawn. At 1s
one country on the line glows. At 1.5s the type arrives: a small line, "The sun has just come up over
Tallinn, 09:18", then "Tere" at 140px with "TEH-reh" beneath. At 4s a second line slides in: "and because it
is morning there: Tere hommikust". If the dawn is over open ocean, the site picks the next landfall and says
so: "Sunrise reaches Recife in 22 minutes." First tap anywhere and it speaks.

**Country view.** The globe sinks to a low arc of horizon and the phrase takes the middle of the screen. One
small line in capitals: TALLINN · 09:18 · SUNRISE. The hello in native script at `clamp(64px, 13vw, 168px)`.
Romanization in italic at 28px when the script is not Latin. Pronunciation at 15px with the stressed
syllable in peach. One line for the gesture and etiquette tip. Above it all, a thin arc: the path the sun
takes over that country today, with a small sun sitting at the current local time.

**Go deeper: spend a day there.** Drag the small sun along the arc. The phrases are laid out along it as one
day: morning is Greetings, midday is Manners, evening is Ordering (ending with "cheers" at sunset), night is
Getting by, and goodbye comes last. The sky colour behind the type shifts as you drag. It starts at the real
local time, so at 20:00 in Madrid you are offered "the bill, please" before "good morning": what you would
need right now, over there. Tap a phrase for its note and literal meaning. A quiet "more" line brings in the
local expressions and the language tip.

**Voice: the microphone is a sun.** A small disc sits on the horizon at the bottom centre. A hollow ring
means off ("tap the sun to talk"). After one tap and the permission, it fills with light. Its corona swells
with your voice, so you can see it hears you. The words it is hearing are set along the horizon beside it at
60% opacity; when it understands, the words that mattered ("thank you", "Brazil") turn solid peach and the
rest fade. While the site talks, the sun goes into eclipse, a dark disc with a thin bright ring, which reads
at a glance as "I am talking, not listening". If it did not catch you, the sun dips under the horizon and
rises again with three things to try. Say "Japan" and the globe turns to Japan. Say "how do you say thank
you in Brazil?" and it goes there and says "obrigado". "Again", "slower", "next", "my turn" all work.
**Hands-off mode is called Follow the Sun**: say "teach me everything", or just leave it alone for twenty
seconds, and it starts trailing the dawn westward, one country every twelve seconds. "The sun is coming up
over Stockholm. Hello there is: hej." It feels like the shipping forecast: a calm voice reading its way
around the world at the speed of the morning.

**Visual language.** Night `#0B1026`, deep twilight `#2A2550`, dawn peach `#FFB38A`, sun gold `#FFD9A0`, day
cream `#F6EEDD`, text `#F4EFE6`. Fraunces for phrases (soft axis up, large optical size), Figtree for small
labels, Noto Serif for each script. One centred column and a lot of sky. Film grain at 4% and a soft halo on
the rim of the globe. No panels, no cards, no borders.

**Motion and sound.** The globe has inertia; the dawn band lags your finger slightly, like something with
weight. Type changes with a 500ms crossfade and an 8px rise. Underneath, one warm pad (two detuned sines
through a low-pass filter) that gets brighter as the open country's sun climbs, so night sounds darker. The
wave of greetings plays glass tones on a pentatonic scale, pitched by latitude. All generated in the
browser, all quiet, one mute control.

**Mobile.** The globe is full width and cropped so only its top half shows as a big horizon, with the type
above. The dawn band is easy to grab with a thumb and the sun sits bottom centre in thumb reach. The day arc
becomes a sideways swipe on the phrase. Pinch to zoom for Europe and the Caribbean.

**Signature moment.** Pulling the sunrise across Europe and Africa and watching forty greetings rise out of
the line, in twenty languages and six scripts, in about ten seconds.

**Tech approach.** d3-geo orthographic on a 2D canvas, the 110m shapes, drag with quaternion rotation. Land
dots are made once by sampling an off-screen land mask. The shared kit already gives the point where the sun
is overhead (`Hello.sun()`), so the light on each dot is one dot product. Picking: invert the projection,
test the country shapes, fall back to the nearest small-country dot. Type lives in the DOM. Web Audio for the
pad and chimes.

**Risks.** Speech cannot keep up with a wave of forty countries, so the wave is text and tones and only the
country you stop on is spoken. Drawing 5,000 dots per frame on an old phone (halve the count, redraw only on
change). The solar maths has to be right, because someone will check it against their own window.

---

## 2. Meridian

*The world is a clock face. One red hand says hello.*

Look at the Earth from above the North Pole and it is a 24-hour dial: noon at the top, midnight at the
bottom, turning once a day. This concept is a world-timer wristwatch where the city ring is the actual world.
You sweep a single red hand around it and it ticks through the countries, telling you the time there and how
to say hello. It is the quietest of the five and the one you leave open on a second screen.

**Map form.** A north-polar azimuthal projection, clipped at 58 degrees south, drawn in 0.6px hairlines on
an ivory dial. Around it, a fixed ring of 24 hours with 12 at the top. The map turns under that ring in real
time, so every country is always sitting at its own solar hour: watch a coastline against a tick mark for a
minute and you can see it move. The night half is a true shadow computed from the sun. In December it
swallows the Arctic in the centre of the dial; in June it pulls back and leaves the centre bright, so the
dial itself has seasons. Southern continents are stretched towards the rim, as on the UN emblem. It stays
readable, and it gives southern countries generous tap areas. A small open circle on the hour ring marks
your own time: you are here.

**Core interaction: sweep the hand.** Press anywhere on the dial and the vermilion hand swings to your
finger. Drag around and it ticks from country to country with a tiny mechanical click (and a real haptic
tick on Android), like turning the bezel of a diver's watch. Angle picks the hour, distance from the centre
picks how far north or south. Where countries are small and crowded, the hand snaps to the nearest one and a
short list runs along the hand, north to south. Let go and it speaks.

**First five seconds.** Ivory screen. The dial draws itself in 0.8s, the hand makes one full sweep and
comes to rest at 12, on whichever country is at high noon. Right now that is Pakistan. Beside the dial:
"12:18" in big Bodoni numerals, ISLAMABAD, PAKISTAN in spaced capitals, and "السلام علیکم" large and
right-to-left, with "Assalam-o-alaikum" and "ah-sah-LAAM-oh ah-LAY-kum" beneath, and its literal meaning in
small italics: peace be upon you.

**Country view.** The country's outline fills in (ink on the day side, ivory on the night side) and the hand
rests on it. The text block: local time, live, with seconds. The place in Jost capitals. The hello in native
script at `clamp(56px, 9vw, 128px)`. Romanization in Bodoni italic. Pronunciation in small Jost capitals with
the stress marked. A single hairline rule, then the gesture and the etiquette tip at 15px. Nothing else on
the page.

**Go deeper: pull the crown.** There is a small crown on the edge of the dial at 3 o'clock. Click it (or
pinch, or press Enter) and the hour ring re-inks itself from 24 hours into the phrase marks, in four arcs
labelled GREETINGS, MANNERS, ORDERING, GETTING BY. The same sweeping gesture now ticks through phrases
instead of countries, and the map dims to 20%. Push the crown in and you are back in world time. Long-press
a phrase for its note and literal meaning. Pull the crown one stop further for local expressions and the
language tip.

**Voice: the bezel listens.** The outer edge of the dial carries 120 fine ticks. When the microphone is on,
the tick at 6 o'clock glows vermilion: listening. As you speak, ticks lengthen outward from 6 o'clock and
spread up both sides of the dial in proportion to your voice, a circular level meter around the whole world.
What it hears appears in a small aperture under the dial, like a date window, in Jost capitals. When it
understands, the window flips like a split-flap board to the clean command: BRAZIL · THANK YOU. When it does
not, the window shows the last few words it heard and a question mark. While the site speaks, a single lit
tick runs once around the bezel like a seconds hand and the listening tick goes dark. **Hands-off mode is
the speaking clock.** Say "teach me everything" or "surprise me" and the hand moves by itself, westward with
the sun, one country every twelve seconds with a soft tick between. "It is 12:18 in Islamabad. Hello
is: assalam-o-alaikum." Even, measured, a little dry and very calming, like the old telephone time service. "Slower"
stretches both the gap and the speech. "Stop" parks the hand.

**Visual language.** Enamel ivory `#F4EFE6`, ink `#16130F`, vermilion `#E5482D`, night shadow `#101624` at
90%, hairline grey `#B9B2A6`. Four colours and no more. Bodoni Moda for numerals, Latin phrases and italics;
Jost for labels in capitals with 0.14em tracking; Noto Serif for each script. On a laptop the dial sits left
at 80vh across and the text sits right, aligned to the dial's centre line, with print margins. No texture
except a 1px inner shadow on the rim. After sunset on the visitor's own device the page flips to a black
dial with ivory hairlines: the site keeps the visitor's day too.

**Motion and sound.** Everything moves like a mechanism. The hand overshoots and settles in 450ms. A tick is
a 4ms burst of filtered noise; choosing a country is a deeper click. On the hour, one struck bell tone and a
hello from a country that has just reached nine in the morning. No ambient music at all: here the silence is
part of the design.

**Mobile.** Phrase on top, dial underneath filling the width, right under the thumb. You sweep around it
the way you used an old iPod wheel. The crown becomes a tab on the right edge of the dial. In landscape it
turns into the laptop layout.

**Signature moment.** One slow sweep of the hand around the whole dial, feeling it tick through the world in
order of time. And later, noticing that the map has turned since you made coffee.

**Tech approach.** `d3.geoAzimuthalEquidistant().rotate([0, -90]).clipAngle(148)` into SVG paths. The map
group is rotated with a CSS transform from the sun's longitude and updated every second. The night shape is
a `d3.geoCircle` of radius 90 centred opposite the sun. Pointer to place: undo the rotation, invert the
projection, snap to the nearest country centre within three degrees. Local times from the shared kit. Ticks
with Web Audio and `navigator.vibrate`.

**Risks.** The projection is unfamiliar and some people need a beat to read it, so the opening hello has to
land before they wonder. The south is distorted. Half-hour and political time zones mean clock time and sun
position disagree a little (text shows clock time, the dial shows the sun, which is honest). Europe is
crowded near the centre and needs the snap list and pinch zoom.

---

## 3. Night Walk

*Every country is a star. Every border is a walk.*

A night sky in the shape of the world: one star per country, faint stardust for land, and lines of light
along shared borders. You walk from star to star, and the site can trace the overland route between any two
places, saying hello at every crossing. Countries that are asleep answer in a whisper. It is the intimate
one: a planetarium with a single seat.

**Map form.** Equal Earth projection on true black. Land is about 6,000 specks of dust at 10 to 25% opacity,
just enough to read the continents. Each country is a star at its centre, the same size for all, so Tuvalu
is exactly as bright as Russia. Shared land borders are drawn as fine lines between stars, but only around
the star you are standing on, so the screen never becomes a web. Island countries get dotted ferry lines to
their three nearest stars. Stars where people are awake (07:00 to 23:00 local time) are warm gold and
twinkle. Stars where it is night are cool blue-white and steady.

**Core interaction: walk.** Flick in any direction and you step to the neighbouring country that lies that
way. The view glides, the new country's borders draw themselves outward, and it says hello. Arrow keys do
the same. It is the oldest way to travel: one border at a time. Or name two places ("from Lisbon to Hanoi";
by touch, press one star and drag to another) and the site finds the shortest overland route and walks it
for you, flaring each star in turn.

**First five seconds.** Black. The stars come up over 1.5s, like eyes adjusting to the dark. One star is
already flaring: tonight's first star, a country where dusk is falling this minute. Right now Japan is one
of them. Beside it: "Dusk in Tokyo, 16:18", then "こんにちは" large, then "Konnichiwa · kohn-NEE-chee-wah".
Dotted lines reach across the water to its nearest neighbours, each with its own hello in tiny type.

**Country view.** The sky frames the star and its neighbours. Next to the star: the name in small capitals,
the hello in native script at `clamp(48px, 9vw, 120px)`, romanization in Cormorant italic, pronunciation in
13px mono, and the local time with one word, "awake" or "asleep". Every neighbouring star carries its name
and its own hello, so you see at a glance what the greeting turns into across each border. Gesture and
etiquette tip on one line at the bottom edge.

**Go deeper: a better telescope.** Tap the star again (or say "more") and it resolves into a small cluster:
its phrases as points in four loose groups around it. Tap a point to hear it, flick around the cluster to
step through. Say a language ("Arabic") and every star that speaks it lights up in one tint across the whole
sky with a line threaded through them: the constellation of that language. Local expressions show up as
faint companion stars with their meanings.

**Voice: your words become a shooting star.** When the microphone is on, a low glow sits along the bottom
edge of the sky like the lights of a far-off town, and it brightens when you speak. Your words appear above
it in wide-spaced mono as you say them. When the site understands, they pull together into a point of light
and streak across the sky to the star you asked for, which flares and answers. When it does not, they fade
like breath in cold air and a quiet line suggests "Japan", "next door", "surprise me". While it speaks, the
star pulses with the voice and the glow dims. If it is night there, the site whispers: volume and speed
drop, the type is set smaller, and the narrator says "It is 02:18 in Lima, so quietly: hola."
**Hands-off mode is a night walk.** It wanders border to border by itself, following nightfall westward,
pausing at each star. You steer with "next door", "back", "walk to Cairo". It feels like lying on your back
while someone points out stars. On an OLED phone it is almost entirely black, which makes it the one you use
in bed.

**Visual language.** Black `#05060A`, warm star `#F6D58E`, cool star `#A9BEE0`, border lines `#F6D58E` at
35%, text `#EDE6D6`, catalogue labels `#7C869C`. Cormorant Garamond for phrases (italic 500) and names
(small capitals); IBM Plex Mono for times, pronunciations and counts, in the manner of a star catalogue;
Noto Serif for each script. A very slight bloom on the stars and nothing else. An engraved celestial atlas
with the mythological figures taken out.

**Motion and sound.** A few stars change brightness each frame. The view moves in slow 900ms glides. Border
lines draw outward from the star. Each star is a soft sine ping with a long tail, pitched by latitude, so a
route plays as a slow arpeggio. Under it, a bed of very quiet brown noise: night air.

**Mobile.** Always framed on a small patch of sky, the current star and its neighbours, which suits a tall
screen well. Flick to walk. Pinch out for the whole sky and tap any star to drop in. Stars have 44px touch
areas when you are zoomed in.

**Signature moment.** "From Lisbon to Hanoi", and a line of light crosses two continents in eight hellos:
Olá, Hola, Bonjour, Hallo, Cześć, Привет, 你好, Xin chào. (Poland touches Russia at Kaliningrad, which is the
kind of thing this concept teaches by accident.) The count stays on screen as a sentence you can send: "8
hellos from Lisbon to Hanoi."

**Tech approach.** Canvas 2D with `d3.geoEqualEarth`. Dust sampled from an off-screen land mask. The border
graph comes straight from the data (`Hello.neighbours`); routes are a breadth-first search, with ferry links
added for islands from `Hello.distance` and weighted so land always wins. A small pan-and-zoom camera. DOM
labels only for the focused star and its neighbours. Greeted stars and saved walks in localStorage.

**Risks.** "From X to Y" is not one of the shared voice intents, so this concept looks for two place names
in the heard sentence itself and falls back to "walk to Hanoi" from wherever you are. 197 lone points would
not read as a map without the dust, so its density needs tuning. Whispered speech can vanish on phone
speakers (never below half volume). A flick is ambiguous where a country has many neighbours, so the
neighbour about to be chosen brightens while you drag.

---

## 4. Drift

*A world made of weather that gathers itself into hello.*

The map is not drawn, it has settled: thousands of particles that have drifted down onto the land. What they
are depends on the season where you are looking, so this week it is snow over Seoul and fireflies over
Brazil. Choose a country and the rest of the world lifts off and writes its hello in the air, in its own
script. Your voice is the wind. This is the generative one, and the riskiest, and the one most likely to end
up in someone's screen recording.

**Map form.** An Equal Earth world made of about 8,000 particles resting on land (3,500 on a phone) and
nothing else: no outlines, no ocean. Every particle has a home on the map. The chosen country's particles
glow in the accent colour, so you always know where you are. The season is worked out from latitude and
today's date. Winter is snow, falling straight and slow. Spring is petals, tumbling sideways. Summer is
fireflies, hovering and blinking. Autumn is leaves, spiralling. Within 15 degrees of the equator it is warm
rain, fine and quick.

**Core interaction: gather and release.** Tap a country. Its own particles stay put and glow; everything
else rises, swirls once and settles into the hello, in native script, a third of the screen tall. Tap the
word to hear it. Swipe and it dissolves and re-forms as the next phrase. Tap empty space and it all falls
back into the shape of the world, in that country's weather. Run a finger or the pointer through the
particles and they part around it like a hand through snow.

**First five seconds.** A dark slate screen, snow already falling. Within a second the flakes are settling
into continents, and at the same moment a stream of them gathers above the map into today's hello. Say it
is Korea's day: "안녕하세요" in snow, with real text beneath it: "Annyeonghaseyo · ahn-nyong-hah-SEH-yo ·
Seoul, winter, 16:18". No interface at all apart from one line: "Say a country, or touch the map."

**Country view.** The particle word is the hero. Under it, in ordinary crisp text for clarity, copying and
screen readers: the native script again at 22px, the romanization, the pronunciation with its stress, and
one line with the season, the local time and the gesture. The etiquette tip comes on a second tap. Long
phrases wrap onto two or three lines and the particles get finer to hold them.

**Go deeper.** Swipe sideways for the next phrase in a group, up or down to change group; four small marks
on the left edge show where you are. When a phrase has a literal meaning, the particles loosen and briefly
spell it in English underneath ("Peace be upon you"), then drift back. "My turn" has no score number: say
the phrase well and the word snaps razor sharp and flashes; say it badly and it stays soft and smeared.
Focus is the score. "Teach me everything" breathes through all the phrases one by one.

**Voice: your voice is wind.** When the microphone is on, a small ring of particles orbits slowly at the
bottom of the screen: listening. Speak, and the ring breaks into a gust that moves through the whole field
in proportion to how loud you are, so the entire screen visibly hears you. The words it hears are themselves
made of a few hundred particles, small, at the bottom: loose and wobbling while it is still guessing, crisp
once it is sure. When it understands, those particles fly up and join the big word. When it does not, they
blow away and a line of plain text offers things to try. While the site speaks, the big word pulses gently
outward with the voice and the listening ring holds still. **Hands-off mode is breathing.** Every phrase is
one breath: four seconds gathering in while the narrator says "In Korea, thank you is", a held moment while
it is spoken in Korean, four seconds letting go while you repeat it. It is slow on purpose, and you can talk
over it at any time. It feels like a breathing exercise that happens to teach you Korean.

**Visual language.** Five palettes of two colours each. Winter: slate `#18222E`, snow `#EEF3F8`. Spring:
rice paper `#F3EEE6`, blossom `#E0708A`, ink `#2B2A28` for text. Summer: deep green `#0F2B26`, firefly
`#F5D66B`. Autumn: straw `#EFE3D0`, rust `#B8472A` with one in five in amber `#D98E2B`. Tropics: monsoon
teal `#0C3440`, warm rain `#9FE3D4`. The particle word is drawn from Noto Sans Bold in the right script,
because heavy strokes hold particles and hairline serifs fall apart. Everything else is Manrope. Word in the
upper half, world in the lower, nothing boxed. No texture: the particles are the texture.

**Motion and sound.** Each particle is a small spring with a little curl-noise drift. Gathering takes 1.4s
with one slight swirl; release is gravity plus the season's own motion. Background and palette crossfade
over 1.2s when the season changes. Sound is wind, filtered noise that follows your voice and the speed of
the particles, with very quiet grains as they land: soft for snow, bright for rain, a faint night hum for
fireflies.

**Mobile.** Word on top, world underneath at full width. Countries are small at that size, so choosing is
press-and-slide: a label with the country name rides above your thumb, and you let go to choose. Voice does
the rest. Swipe the word for the next phrase.

**Signature moment.** The whole world lifting off the map as snow and writing 안녕하세요 in the air, then
falling back into continents when you let go. And saying "hello" at it and watching the planet shiver.

**Tech approach.** One 2D canvas, typed arrays for position, velocity, home and target, drawn in batches by
colour. Homes are sampled from an off-screen land mask. Word targets come from drawing the phrase to an
off-screen canvas with the right font and direction and sampling the filled pixels, so the browser does all
the shaping of Arabic, Devanagari and Thai: whole strings are rasterized, never single glyphs. Picking uses
a hidden canvas with one colour per country and a 10px disc for the small ones. An AnalyserNode reads voice
level. Today's hello is a seeded shuffle of the 197 by UTC date, the same for everyone on Earth.

**Risks.** A word made of dots is harder to read than type, so the real text line beneath it is not
optional, and dense scripts need a minimum size. Reading microphone level while speech recognition is also
running is unreliable on some phones: fall back to gusts triggered by the live-word events. Older phones
need a particle cap and 30 frames a second. Seasons in the tropics are simplified, and someone in Darwin
will write in.

---

## 5. Meanwhile

*Meanwhile, on the far side of your day, someone says hello.*

Each country is a window. The site opens on the opposite side of the world from you, full screen, showing
the sky that is really over that country this minute: the right colour for the hour and, where we can get
it, the actual weather. The hello hangs in that sky. Swipe sideways and you travel through the hours. Swipe
up or down and you stay in the same hour but change latitude and, across the equator, season. This is the
one built for a phone in the hand.

**Map form: the sky atlas.** 197 equal round portholes, each placed at its country's real position and then
nudged apart until none overlap, each filled with that country's live sky colour. Together they are
recognisably the world, and also a picture of the day: a region of blue, a seam of orange where the sun is
going down, deep navy beyond. Every country is the same size, so Malta is as easy to tap as Canada.

**Core interaction: open a window.** Tap a porthole and it irises open to fill the screen with a living
sky. Inside the window, swipe left or right for the next country east or west (about an hour later or
earlier, and the sky colour slides with you); swipe up or down for north or south. Pinch in, scroll out or
press Escape and the window shrinks back into its porthole in the atlas.

**First five seconds.** For one second you see the atlas: 197 small skies in the shape of the world. Then
one of them opens to fill the screen: the country nearest the opposite side of the planet from you, guessed
from your time zone with no permission asked. For a visitor in London this morning that is New Zealand,
20:18, a gold summer evening. Top line: "Meanwhile in Wellington · 20:18 · clear". Centre: "Kia ora" at
160px, with "kee-ah OR-ah" beneath.

**Country view.** A full-bleed sky from the real height of the sun, with the weather drawn over it: drifting
cloud, rain streaks, slow snow, fog, stars on clear nights. White type over a soft scrim: one status line at
the top, the hello in native script at `clamp(64px, 14vw, 180px)`, romanization in italic, pronunciation in
small capitals, and at the bottom one line with the gesture and the etiquette tip. When it rains, the rain
runs in front of the type.

**Go deeper: four panes.** Pull down from the top (or say "more") and thin glazing bars divide the window
into four panes: Greetings, Manners, Ordering, Getting by, each listing its phrases in native script with
the romanization beneath. Tap a phrase and it takes the whole window. Push the bars away to return to the
single pane. Local expressions and the language tip rest on the sill, one line at the bottom that opens.

**Voice: you breathe on the glass.** When the microphone is on, the bottom of the window carries a faint
mist. Speak, and the mist blooms upward with your voice, the way a cold window fogs when you talk close to
it. The words it hears appear in the fog as clear glass, as if wiped with a fingertip, with sharp sky
showing through the letters. When it understands, the fog clears in one wipe towards the direction it is
about to travel. When it does not, the fog lingers with your words and a suggestion beneath them. While the
site is speaking the glass is clear, so mist always and only means "I am listening". Say "Japan", "how do
you say thank you in Brazil?", "next", "again", "slower". **Hands-off mode is a window seat.** Say
"surprise me" or leave it alone and it drifts west with the evening, one sky every fifteen seconds, each
with one line from a quiet narrator: "Meanwhile in Lisbon it is 07:18 and still dark. Hello is: olá." Rain
comes and goes underneath. It feels like a window seat on a long flight with someone naming the countries as
they pass below.

**Visual language.** The palette is the sky, from a table keyed to the sun's height. Night `#05070F` to
`#0B1026`. Deep twilight `#1B2444` to `#4A3B6B`. Sunrise and sunset `#2E3A6B` through `#E8846B` to
`#F7C58A`. Golden hour `#6FA3D8` to `#F2D3A0`. Day `#3B82C4` to `#A9D2EE`. Overcast pulls everything 60%
towards `#9AA3AD`. Text `#FFFFFF`, atlas background `#0A0C12`. Instrument Serif for the phrase, Instrument
Sans for everything else, Noto Serif for each script. Fine grain at 5% so the gradients never band. Full
bleed, centred, nothing boxed.

**Motion and sound.** The iris opens in 700ms with a slight overshoot. Skies crossfade as you swipe, so the
hour changes under your finger. Cloud drifts at about 4px a second; rain falls at an angle set by the wind.
The sound is the weather, generated in the browser: filtered noise for rain and wind, close to silence for a
clear night. Voices sit on top of it.

**Mobile.** This is the phone-first concept: a full-screen sky, one word, four directions to swipe, exactly
like the weather app everyone already knows. The atlas on a phone is two screens wide and pans sideways,
with portholes growing under the thumb. One small glyph of dots in the corner is the only permanent control,
and it takes you back to the atlas.

**Signature moment.** Opening the site on a grey morning and getting a golden evening on the other side of
the world. Then swiping to Dublin, seeing rain on the glass, and realising it is the rain actually falling
there.

**Tech approach.** A canvas for the sky (gradient plus weather layers) under DOM type. Sun height from the
shared kit's sun position. Weather from Open-Meteo, which is free for non-commercial use, needs no key and
can be called straight from the browser: current weather code, cloud cover, temperature, wind and
precipitation, asked for only the open country and its four swipe neighbours and cached for 30 minutes.
Atlas positions come from a few hundred steps of collision relaxation at load (`d3.forceSimulation`, same
result every time). The iris is an animated circular clip-path. The fog is a canvas mask with the words
punched out. Swipes go to the nearest porthole in that direction.

**Risks.** It leans on a third-party weather service called from the visitor's browser. If that is slow,
blocked or rate-limited the sky falls back to sun only, which is still true and still beautiful, but before
a commercial launch the owner should check the terms or pre-bake a weather file on a schedule. White type on
bright skies needs the scrim tuned for contrast. Guessing the far side of the world from a time zone is
rough (any distant evening still works). Europe's portholes get pushed around by the relaxation and need
checking by eye.

---

## If I had to choose

- **Build First Light first.** It is the clearest answer to the brief and the lens together, it has the
  strongest first second on a laptop, and "grab the sunrise" explains itself.
- **Meanwhile is the phone hero.** It turns a gesture everyone knows into something a little moving, and the
  real weather is a reason to open it daily.
- **Drift is the gamble.** If the particles feel right it is the most shared of the five. If they feel
  cheap, it is a screensaver.
- **Meridian is for the people who notice kerning.** Least spectacular, most likely to stay open in a tab
  for a month.
- **Night Walk teaches the most.** The overland routes make people say "wait, really?", and that is its own
  kind of fun.
