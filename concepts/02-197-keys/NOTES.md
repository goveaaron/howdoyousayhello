# 197 Keys

The world as a keyboard: one equal key per country, laid out as a map and coloured by continent. Press a key to hear hello, then press a phrase key.

Pitched as `map-197-keys` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Key positions are computed in the browser from each country's real position, continent by continent, then tidied by swapping keys until none can get closer to home.
- Hold and slide across keys for a preview of each hello. Type a two-letter code (JP, BR) to press that key. Arrows move between keys, Space says it again.
- On a phone the keyboard is full size and pans. On short laptop screens the voice bar moves to the top so the keys can be bigger.
- Voice: the red Talk key. While listening it turns dark and its glow follows your voice.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
