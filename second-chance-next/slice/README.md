# THE FIRST HOUR

The first playable piece of the new Second Chance: Ferry Street, Halloran Alley, a fire escape and one low roof. About fifteen minutes when it is done.

**Today** the whole hour plays from Start to the last press, with a controller, with a mouse and keyboard, and with fingers, and it keeps your place after every scene: the run, the coat, the
shot, Mr. Tally's terms, the two men and your satchel, Otis, the water, the roof, the ledge, the doorway, the minute with three lights in it, the book, and the envelope.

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

**Nothing is a list.** Adding a file adds the thing: content in `src/<department>/content/<kind>/<id>.json` (or `script/`), assets in `assets/<department>/`, rooms, and tests
(`src/<department>/tests/*.test.mjs` for Node, `*.smoke.mjs` for the browser). If you find yourself editing a list somebody else also edits, something is wrong: tell the lead.

**One browser at a time.** The machine has four cores and no graphics card. The test tools queue for the browser by themselves; use them instead of starting your own. Never quote a
frame rate from here.

| Folder | Holds | Who |
|---|---|---|
| `src/core` | the clock, events, chance, rules, saves, input, camera, layers, quality, test hooks | lead engineer |
| `src/data` | words, flags, cards, cast, quests; what people say is in `src/data/script`; and the content checker | writer |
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

## What is not finished

- **Nobody has played it on a real machine.** It has been seen only on a computer without a graphics card, with a made-up controller and a made-up thumb. How fast it is, how it feels in the hand and how it
  sounds in a room are not known. "Automatic" begins with a small picture and grows while frames really arrive on time; Display, Graphics quality, Low is the plain way out if it does not.
- **No voices are recorded.** Everybody murmurs in the rhythm of the words. Every line has its number, so a recording dropped into `assets/sound/voice` is used.
- **Faces and close hands are being made again** (branch `studio/heads`). Until then talk is filmed over a shoulder.
- The rain, water, doors, glass and the shot are made in code, not recorded.
- "Eleven years ago" has a look and no place to be seen in yet. There is no table, no hour back: they come with the rest of Friday.

## Playing it without hands

```
node tests/hour/play.mjs keys|pad|touch --out=folder    Start to the last press through the page's own events, a picture of every scene, the page loaded again at every kept place
node tests/hour/look.mjs folder list.json               many pictures of one page
node tests/talk/try.mjs 20                              twenty nights in Node, and what was never tried
```
