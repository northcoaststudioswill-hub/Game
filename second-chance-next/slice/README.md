# THE FIRST HOUR

The first playable piece of the new Second Chance: Ferry Street, Halloran Alley, a fire escape and one low roof. About fifteen minutes when it is done.

**Today** it is the skeleton: the real street in grey boxes, people made of capsules, and every part of the game working in its crudest form from end to end.
You can walk the street, climb to the ledge, talk to Otis with the four verbs, turn an answer into a light, look into standing water and be standing in the stopped
minute, put a light out, sign, and come back.

```
npm ci                          once
node serve.mjs                  http://127.0.0.1:8111   builds by itself whenever a file has changed
node tests/run.mjs --logic      half a second. Run it all the time
node tests/run.mjs              everything, about half a minute
```

| | Xbox | Keyboard and mouse | Touch |
|---|---|---|---|
| Move, look | sticks | WASD, mouse | left thumb, right thumb |
| Hit · press · put out (hold) | X | left mouse | Hit |
| Power · show · set down | Y | R | Show |
| Use, climb, talk · joke · name | A | E | Use |
| Step aside · let it lie (hold) · leave | B | Space | Aside |
| Attention (hold): look into the road, through his eyes | LT | right mouse | Look |
| Ask Nell · the coat · pause | RB · View · Menu | Q · Tab · Esc | · · II |

## Working here, all at once

**You own a folder.** `src/<your department>/`, `assets/<your department>/`. Write nowhere else; if you need something from a neighbour, ask them, or the lead for `core/`.

1. Read [`CONTRACTS.md`](CONTRACTS.md), then the comment at the top of your own `src/<department>/index.js`. That comment is what the others are building on. Keep the promise, replace everything under it.
2. Open your room: `http://127.0.0.1:8111/?room=<department>`. Add more as `src/<department>/rooms/<name>.js`. `?room=x` lists them all.
3. **If a neighbour's half-finished file breaks the build, do not wait and do not fix it.** Add `--mine=<department>` to any command and you get your working folder with
   everybody else's *last commit*: `node serve.mjs --mine=people --port=8120`, `node tests/run.mjs --mine=people`, `node build.mjs --mine=people`.
4. Commit small and often, only your own folder: `node tools/commit.mjs people "Otis stands like himself now."` It runs the quick tests first, waits its turn, and never pushes.
   Write for a player: plain, no spoilers.

**Nothing is a list.** Adding a file adds the thing: content in `src/<department>/content/<kind>/<id>.json`, assets in `assets/<department>/`, rooms, and tests
(`src/<department>/tests/*.test.mjs` for Node, `*.smoke.mjs` for the browser). If you find yourself editing a list somebody else also edits, something is wrong: tell the lead.

**One browser at a time.** The machine has four cores and no graphics card. The test tools queue for the browser by themselves; use them instead of starting your own. Never quote a
frame rate from here.

| Folder | Holds | Who |
|---|---|---|
| `src/core` | the clock, events, chance, rules, saves, input, camera, layers, quality, test hooks | lead engineer |
| `src/data` | words, flags, cards, cast, talks, quests, staging, checkpoints; and the content checker | writer |
| `src/world` | the street: collision, lamps, water, maps | level and environment |
| `src/render` | materials, light, mirror, rain, grade | rendering |
| `src/people` | figures, poses, hands, outlines | characters |
| `src/player` | Dez's body, climbing, the street camera | movement |
| `src/minute` | that minute | puzzle designer |
| `src/talk` `src/fight` `src/sound` `src/ui` `src/flow` | what they say | |
| `tests` `tools` | | lead engineer |

## Tools

| Command | For |
|---|---|
| `node build.mjs [--dev] [--mine=x]` | `dist/`: `index.html`, one hashed script, `assets/`. A fifth of a second |
| `node tests/run.mjs [--logic] [--smoke] [name...]` | tests; a name runs only those |
| `node tests/perf.mjs [tier...]` | draw calls, triangles, passes and memory at every checkpoint on every tier, against `tests/budgets.json` |
| `node tools/shoot.mjs "at=step&tier=high" out.jpg --do="SCN.act('use')"` | a picture of anything |
| `node tools/garbage.mjs [checkpoint]` | who makes garbage sixty times a second |
| `node tools/import-studio.mjs <folder>` | bring in the puzzle designer's `map.json` and `minute.json` again |

`http://127.0.0.1:8111/host` shows the page the way the host will: inside another page's skeleton, in a sandboxed frame where saving is refused.

## The ground: two maps

`ferry` is the real one and `start` begins on it. `stub` is a small test street that never changes, so the engine's own tests do not break when the real street moves; its checkpoints begin `stub`.

## What is still a stand-in

Everything a player would see. Bodies are capsules with no faces; walls are grey boxes; lights are the library's own; there is no baked light, no texture, no music, no voice, no title, no opening
and no ending; every sound is a made-up noise; Otis has a few lines written only to exercise the format; the fight is one man who cannot hurt you; NAME puts down one name, SET DOWN the first card, and
there is no list to choose from; there is no screen for changing buttons, though the engine can; the picture shown while loading is a studio test frame.

## Known

- Seen only on a machine without a graphics card, with a made-up controller and a made-up thumb. Never on a real phone, pad or television.
- The stand-in renderer gives each of up to ten lamps a live light of its own, which a phone will not like, and only the first lamp on the map throws a shadow. Baked light replaces both.
- In the tram shelter the camera sits too close to his back.
- The fonts of the interface design are not here: font files are not among the types we may serve, so they must go inside the script (`import url from './x.woff2'` does that).
