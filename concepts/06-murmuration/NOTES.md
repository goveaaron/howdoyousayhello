# Murmuration

A world map of about seven thousand dots. Choose a country and a share of them fly up and write its hello, in any script. Choose a phrase and they re-form.

Pitched as `map-murmuration` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- The word is drawn off screen in the device's own fonts and sampled, so every script works. Dots already in a word are reused first, so one word melts into the next.
- Dots scatter from the pointer. The chosen country stays behind in ember, with a dotted ring so small islands can be found.
- The word itself is also in the page as a hidden heading for screen readers.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
