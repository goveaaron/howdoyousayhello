# Spin, Stop, Hello

A big globe on cobalt blue. Drag or flick it and it spins with momentum, ticking as each country passes under the coral needle, then settles on one and says hello.

Pitched as `play-spin-stop` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Flick the globe, press Spin, scroll, or tap a country. Arrow up or down, Space or Enter also spin.
- The globe is drawn with solid shapes on a canvas (d3 orthographic) rather than the thousands of dots in the pitch, so it holds 60 frames a second.
- Voice: the round button bottom left. Rings pulse and swell with your voice while it listens. "Surprise me" gives the globe a full extra turn.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
