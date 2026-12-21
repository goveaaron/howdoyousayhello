THE BRIEF, in the owner's words:
"I've just bought the domain howdoyousayhello.com. I'd like an amazing, beautiful, minimal site which just shows
you how to say hello in every country. It's got a map and you can do basic conversation in any country: how to
say hello, how to order something, how to say thank you, how to say goodbye. Just the few standard sayings, and
maybe you can get a little bit deeper. What I really want is a top-tier beautiful website that is beautifully
fun to interact with. You click onto the website and just immediately start learning how to say hello in these
different countries."
And a follow-up from the owner: "Make sure that you can speak to the website too, that's a pretty key element.
It can be fairly hands-off and you can just speak to it."

What every concept must deliver:
- Zero friction. Within five seconds of landing, with no sign-up, no intro screen and no instructions, the
  visitor is already learning a hello.
- A map of the world in some form is part of the experience. It can be literal or radically abstracted, but
  geography must stay legible and all 197 countries must be reachable.
- For any country: hello first, then a small set of everyday phrases (thank you, please, goodbye, ordering,
  getting by) with native script, romanization and an easy pronunciation, and the option to go a little deeper.
- You can speak to it, and this is a key element, not an extra. After one tap to allow the microphone, the
  whole site can be used hands-off just by talking: "Japan", "how do you say thank you in Brazil?", "next",
  "again", "slower", "surprise me". The site answers out loud in the right language and moves on its own.
  Listening must be visible and beautiful (the visitor always knows whether it hears them and what it heard),
  and every concept must say how its hands-off mode feels. Touch and mouse still do everything, for people who
  say no to the microphone or use a browser without speech recognition.
- Minimal, beautiful, and fun to touch. One signature interaction that people want to show a friend.
- Works on a laptop and on a phone.

Data every concept can rely on (see shared/README.md for the exact shapes):
- 197 countries: name, ISO code, region, subregion, capital, latitude and longitude, land neighbours, time zone,
  flag emoji, typical greeting gesture (handshake, bow, wai, namaste, cheek kiss, hand on heart, hongi, nod,
  wave, hug, salaam), a one-line etiquette tip, the country's own headline hello ("G'day", "Servus", "Kia ora"),
  and up to three local expressions.
- About 130 languages, each with 23 phrases in four groups: Greetings (hello, good morning, how are you, my name
  is, nice to meet you, goodbye), Manners (please, thank you, you're welcome, excuse me, sorry), Ordering (I'd
  like this, one coffee please, the bill please, how much is it, delicious, cheers), Getting by (yes, no, do you
  speak English, I don't understand, where is the toilet, help). Each phrase has native script text, a
  romanization, an easy pronunciation respelling, and sometimes a note or literal meaning ("Peace be upon you").
  Languages also carry their own name in their own script, script name, text direction, family and a one-line tip.
- Audio out through the browser's speech synthesis wherever the device has a voice for the language, plus an
  English narrator voice for hands-off mode ("In Japan, hello is ... konnichiwa").
- Audio in through the browser's speech recognition, wrapped by the shared helper: it
  listens continuously, shows live words as they are heard, and turns speech into intents (go to a country by
  name or capital, say a given phrase, a language by name, a region, next, back, again, slower, stop, surprise
  me, teach me everything, let me try). It pauses itself while the site is talking so it never hears itself. It
  can also listen in the target language and score the visitor's own attempt at a phrase ("my turn").
- World map geometry as GeoJSON and TopoJSON at two resolutions, plus a dot position for tiny countries.

Technical frame: a static site with no build step and no backend. HTML, CSS and vanilla JavaScript (ES modules
are fine). Libraries may be loaded from a CDN or vendored (d3-geo, three.js, GSAP and similar). Canvas, SVG and
WebGL are all fine. One developer agent builds each concept in a few hours, so it must be feasible, and it
should still be ambitious.
