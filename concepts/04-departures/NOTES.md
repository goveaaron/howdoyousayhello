# Departures

A split-flap departure board. Destination and hello flip into place letter by letter with a synthesised clatter; the phrasebook and the next departures sit below.

Pitched as `object-departures-board` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Built as a board of rows with a small lamp map, not as a grid of country tiles, so it does not repeat 197 Keys. That was a deliberate change from the pitch.
- Non-Latin hellos appear on one wide flap, with the romanization spelled on the letter flaps beneath.
- "Next" boards the nearest country you have not visited, which is the first row of Next departures. Sound starts after the first click or key press.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
