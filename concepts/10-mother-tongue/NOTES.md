# Mother Tongue

A world map woven entirely out of hellos: every country's shape is filled with its own greeting, repeated in its own script. One red accent.

Pitched as `type-mother-tongue` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Text is clipped to each country on a canvas. The grey world is cached and only re-set sharp when the view comes to rest, so zooming stays smooth.
- Choosing a phrase re-weaves the chosen country with that phrase. Countries too small for a shape are their hello set once.
- The whole bottom edge is the microphone: the bar turns red and grows with your voice, with your words set large inside it.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
