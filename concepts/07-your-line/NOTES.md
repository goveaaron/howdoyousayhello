# Your Line

A script page. Each country has up to three tiny scenes (meeting someone, at the café, finding your way) built only from phrases its language really has. The site plays the other part.

Pitched as `voice-your-line` (see design/concepts-30.json). Built by the lead agent directly, without a separate spec or review round.

- Play the scene: the other character speaks, then the prompter gives you your line and waits. With the microphone on and a language the browser can recognise, your attempt is scored in red pencil.
- This is the most hands-off one: say a country and the curtain goes up. "Next" is the next scene, "my turn" tries the current line, "stop" stops.
- The full stop after the country name is a globe: open it to pick a country by hand.
- Phrase notes appear as red pencil in the margin.

## Shared with the other nine

Data, speech, listening, the voice intents, the hands-off tour and "my turn" all come from `shared/hello.js` and `shared/guide.js`. This folder holds only the look, the map and the signature interaction.

## Not verified

Tested in headless Chrome, which has no microphone and no speech voices. Voice was exercised by feeding sentences to the same code path a heard sentence takes (`mic.simulate('thank you in Brazil')`). Real listening, real speech and touch on a real phone have not been tried.
