# World Band

A shortwave radio. The glowing band is the world; 197 stations sit in a row from west to east. Tune through synthesised static until a hello locks in.

Pitched as `object-world-band-radio` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Drag the dial scale, turn the knob, scroll, or tap the map. Between stations the word blurs and the static rises; on a station it snaps sharp and speaks.
- One meter does two jobs: signal strength while tuning, and your voice while it listens.
- Scan drifts east by itself, stopping at a station every few seconds.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
