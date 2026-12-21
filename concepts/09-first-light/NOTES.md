# First Light

The world right now, split by the true edge of night. It opens on the country where the sun has just come up and leads with good morning.

Pitched as `voice-first-light` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Night is drawn in four steps of twilight from the real position of the sun, so polar night and midnight sun show up correctly. The map is centred on wherever it is noon.
- Drag sideways to move time by up to twelve hours; a chime marks each country the dawn reaches. "Waking up next" lists the next sunrises, and "next" follows them.
- The card takes the colour of the hour in the country it shows: peach in the morning, indigo at night.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
