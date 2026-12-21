# Next Door

No coastlines: 197 beads joined wherever two countries share a border. Drag your yellow bead towards a neighbour and let go to cross, or use the arrow keys.

Pitched as `play-next-door` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Island countries hang on dotted sea threads to their two nearest countries, and separate landmasses are tied by their closest pair, so the whole world can be walked.
- Each crossing plucks a note: short borders ring higher. The corner keeps count of borders crossed and countries met (saved in the browser).
- Say "next door" to hop to a neighbour, "show the map" for the whole constellation.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
