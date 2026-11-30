# Greybox 2

A skeleton-first 3D game engine, built fresh to [ARCHITECTURE.md](ARCHITECTURE.md), carrying everything from greybox
v22 across ([PORTING.md](PORTING.md) tracks it). Greybox v22 stays in `../greybox/` and works as before.

**Status: movement and characters.** The hero runs, sprints, jumps, climbs, vaults, hangs, wall-runs, swims,
rolls, kicks, emotes, staggers and goes limp, and uses ziplines, poles, bars, ladders and trampolines, all ported from
v22, as a character type any number of bodies share. The character builder shapes the hero and a cast of designs and
saves them in the game file (people with their own moves, or creatures: Shiba, rat, ocelot, spider, eagle, snake).
Up to four players on one screen (a controller joins with Menu). Feet stand on steps, hands reach for things, falls
break with hands or a roll, and walls are climbed round corners and over the top. She (and any character) can use
things in the world: items in hand (bat, bow, shield, rope and hook ...), doors, keys, levers, lifts, breakables,
rivers and boats, and pick up, carry, throw and kick
crates and balls, grip big crates to push and pull them, sit on benches and on the edge of a drop, swing on physics
ropes, ride the seesaw and get hit by the wrecking ball. The other kits and content packs are still to port
(PORTING.md). Open `index.html` from disk.

## The world

| Thing (game file `type`) | What it is |
|---|---|
| box, ramp, pool, mover | level pieces, water, moving platforms |
| zipline, pole, bar, ladder, trampoline | movement pieces |
| rope | a hanging physics rope: catch it with a jump, push to pump the swing, sprint + up / down to climb, crouch to slide, jump to let go |
| seat (bench, chair, stool) | E to sit; move to get up. Any edge with a drop: walk to the lip, E to sit on it |
| prop (crate, bigcrate, beachball, bowlingball) | E picks up small ones, T throws, F kicks; E grips a big crate to push / pull it |
| pins, dominoes | knock them over |
| seesaw, wreckingball | weight physics |
| character | a cast design with a brain (idle, wander, patrol, follow, skittish, soar, coil) |
| item | bat, baton, crowbar, pipe, bow, slingshot, taser, shield, rope, flashlight, phone, chain, nunchucks, whip |
| door, key, switch, lift, breakable, river, boat | the level kit: keys open doors, levers raise gates and lifts |

## Start a new game on it

`python3 new_game.py my-game` makes `../games/my-game/` with its own copy of the engine, a game file with a small
playground (every movement block) and an empty `game.js`. `--from path/to/game.greybox.js` starts it from another
game's file instead (its hero, cast and level). Shape the characters in the builder (B), press Game file, and paste
the file into the new game's `game.greybox.js`.

## Characters

- `kit.makeCharacter({ body, colors, at, brain })`: any body type, the hero's full movement and animation.
- The game file's `cast` holds designs; `{ "type": "character", "design": "guard", "at": [x, y, z], "brain": "patrol", "route": [[x, z], ...] }` places one.
- Brains: idle, wander, patrol, follow, or a game's own: `kit.brain('guard', (opts) => (c, dt) => { ... })`.

## How it is put together

- **One file.** `python3 build.py` joins `src/` into `greybox.js`, which opens from disk on a phone or a desktop.
- **Layers.** `src/core` (render, input, level, camera, ui, tune) < `src/body` (characters) < `src/kits` (game systems)
  < `src/content` (packs: city, dog, mount ...) < the game. A module may only use its own layer or the ones below.
- **Walled modules.** Each file is one `GB.module('name', { needs, uses }, (gb, me) => { ...; return { shared } })`.
  Its names are private; others reach what it returns through `gb.name`. The build stops on a module reaching
  above its layer, a loop of needs, or a private name used from another module (`python3 tests/build_checks.py`).
- **Phases.** Modules join the loop with `gb.phase('move', fn)`: input, think, move, physics, react, pose, camera,
  render, ui, in that order.
- **Hooks, not names.** The camera follows whatever registers a focus; controls are actions a module binds
  (`gb.input.action`), and the hints, the touch buttons and the Controls list are made from them.
- **Settings.** A module describes its settings (`me.settings({ jog: { value: 4, min: 2, max: 6, label } })`); the
  Tune panel and, later, the app are built from them.

## The game file

A game is a data file, `game.greybox.js` (`window.GREYBOX_GAME = { ... }`, plain JSON), loaded before `greybox.js`:

```js
window.GREYBOX_GAME = {
 "format": 1, "title": "My Game",
 "modules": { "items": false },              // kits are on unless switched off; content packs only when switched on
 "settings": { "camera": { "dist": 6 } },     // any module's settings
 "things": [ { "type": "box", "at": [3, 0, -2], "size": [1, 1, 1] },
             { "type": "pool", "area": [22, 14, 38, 38], "depth": 7 },
             { "type": "mover", "size": [3, 0.3, 3], "from": [8, 0, -15], "to": [8, 8, -15], "period": 14, "wait": 2 } ],
 "missions": [], "triggers": []
};
```

- `kit.place(spec)` adds a thing and records it in the game file; `kit.unplace(spec)` removes it.
- `kit.exportGame()` gives the game file as it is now (with changed settings); `kit.gameFile()` gives it as file text.
- Things a game's own `game.js` places with kit calls (`kit.box(...)`) are not recorded: the code places them again
  each time it runs.
- Every file records its `format`. Older files are upgraded when they load (a greybox v22 `GREYBOX_CONFIG` loads as
  format 0 and is upgraded), so opening an old game in a newer engine updates it.
- `index.html?boot=blank` boots with no game file.

## Tests

`node tests/run.js` (Playwright with Chromium) and `python3 tests/build_checks.py`.
