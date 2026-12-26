# Dead Stick

A gliding game for the browser. 1931, a small open aeroplane over the mountains, and the engine stops. Everybody would land. The sea is forty kilometres away, and you fly on.

There is one rule: **the closer you fly to anything, the more speed it gives you.** Wing over wheat, under a bridge, between two silos. The game answers with one number, in centimetres. Dive and you are fast, climb and you pay for it, and where the day ends you land, somebody sits down with you, and tomorrow starts in that field. You cannot crash out of it.

Everything you see and hear is made in code (Three.js, computed sound). No engine and no build step for development.

## Play

Open `dead-stick.html`, the whole game in one offline file, or run it from source:

```
node tools/serve.mjs        # http://localhost:8080
```

| | Gamepad | Keyboard | Mouse | Touch |
|---|---|---|---|---|
| Fly | Left stick or D-pad | WASD or arrows | Move it, the nose follows | Left thumb, anywhere |
| Fold the wings, dive | A, RT or RB | Space | Left button | Fold, on the right |
| Air brake, land | B, X, LT or LB | E or F | Right button | Brake, on the right |
| Pause | Menu | Esc or P | | Pause button |
| Menus | Stick or D-pad, A, B | Arrows, Enter, Esc | Click | Tap |

Your first dive decides which way is down: whichever way you push then stays the dive, for that kind of controller. It can be changed in the settings. One thumb is enough: pushed right to the rim, it folds the wings as well. Let go of everything and she flies level.

Two things to add to the address: `?q=low`, `medium` or `high` fixes the quality, otherwise the game chooses and steps down by itself; `?no=grass,clouds` switches single drawing tricks off.

A letter: after a landing you can put that flight into a link. There is no server, the flight itself is in the link. Whoever opens it flies beside you.

## Folders

- `game/` the game. `game/src/main.js` boots it; `ARCHITECTURE.md` explains the parts (and gives away the ending).
- `diary/index.html` the build diary, generated from `team/log.jsonl`, the team's real messages.
- `team/` charter, brief, message bus, diary generator.
- `tools/` development server, test pilots and release scripts. The pilots need Playwright, the release scripts need esbuild.

## Working on it

- `ARCHITECTURE.md` first: who owns which file, the budgets, and five function names that must never be used for anything else.
- The ground is a plain function in `game/src/land/shape.js`, and it has a twin in shader code in the same file. Change one and you must change the other, or the picture and the ground part company.
- What you see is what is measured. `node tools/test-near.mjs 0` (to `3`) holds the distance against every triangle nearby.
- A change to `game/src/art/` goes through `bash tools/put-art.sh <folder> <file>`, which boots it first and copies it only if it starts.
- `node tools/test-perf.mjs low` flies ten kilometres and checks the budget for phones: 180,000 triangles, 100 draw calls, no shader compiled in flight. `Z=-22800` starts somewhere else.
- `node tools/gate.mjs` builds the one-file game and runs the tests against that file.

## What has never been tested

- **No real phone and no real graphics card has run it for us.** All measurements come from software rendering on one shared machine. Triangles and draw calls are counted, picture rate on a device is not known.
- **No real gamepad.** Buttons, sticks and touch were simulated in the browser. Rumble has not been felt by anybody.
- **The hands that flew it whole are programs.** Several kinds of test pilot crossed the country, from clumsy to very good. Whether a person goes down into the wheat in the first minute, and whether it tickles, they cannot say.
- Only Chromium was used. Safari and Firefox are untested, and so are a real share sheet and a real clipboard for the letter.
- Known: a hesitant pilot still glides high for half a minute at a time without anything happening, most of all over the flooded plain, and needs many more days than a brave one.
- `test-perf.mjs` reports "programs under 20" as failed. That limit was given up on purpose; what counts is that nothing is compiled while flying.
