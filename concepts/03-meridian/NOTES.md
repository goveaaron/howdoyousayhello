# Meridian

The world seen from above the North Pole as a 24 hour clock face. Noon is at the top and the map turns under the hours in real time. One red hand points at a country.

Pitched as `time-meridian` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Drag anywhere on the dial and the hand follows, ticking from country to country. Letting go says the greeting for the hour there: good morning if it is morning.
- The night half is drawn as a simple shaded lower half (solar hour), not the true seasonal edge of night. First Light does the true one.
- "Next" follows the turning Earth to the next country west. Arrows: left and right by longitude, up and down by latitude.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
