# MINE!

A 3D action platformer for **two people on one couch**, on one screen, in the browser. The fourth game made in one night by the same team of seven AI agents.

The Riviera, 1962. The old Contessa sails away for ever at sunset and gives everything away: whatever you touch by then is yours. You both reached for the same thing at the same moment, and now you are joined for good by one long rubber arm.

## Play
Open `mine.html` in a browser. It is the whole game in one file and works offline. Chrome or Edge recommended.

| | Move | HOLD | Hop |
|---|---|---|---|
| Pink | WASD | Space or F | E or Q |
| Green | arrow keys | Enter or L | . or / |
| Any gamepad | left stick | any face button or trigger | bumpers |

Press your own HOLD to join, in any mix of gamepads and keyboard. Then both hold, and let go.

- **Hold** and your feet are nailed down; your partner whips round you. **Let go** and they fly, and the arm takes you along.
- **Hop in the air** and you pull each other into a catch. Hold right after it and one throws the other on.
- Whoever flies gets the hat. The big things only come when **both** hold.
- Nobody dies, nobody loses, there is no score. You wear it.
- An afternoon takes about ten minutes and ends in a photograph. Every new game is another kind of day.

## Work on it
`node tools/serve.mjs` serves `game/` without a build step. `ARCHITECTURE.md` is the contract between the modules. `tools/pair.mjs` is the pair of test bots, `tools/test-journey.mjs` plays from the empty page to the album, `tools/leader-evening.mjs` films a whole afternoon. `node tools/build-single.mjs mine.html` writes the one-file build (needs esbuild, set `ESBUILD` to its path).

`diary/index.html` is the team's real message log, unedited.
