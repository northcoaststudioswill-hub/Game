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
ropes, ride the seesaw and get hit by the wrecking ball. Bodies change too: partial shifts (cat legs, glide wings,
gecko grip, a tail), stretchy limbs for designs that have them, and shapeshifting into any creature and back. Games
have save slots, checkpoints, missions, dialogue and triggers in the game file, and pose mode freezes the world to
pose anyone. Worlds from other games come in through the importer. Content packs bring v22's training yard, its city
(traffic, lights, pedestrians), the Shiba as a companion and the flying ocelot to ride. What is left to port is in
PORTING.md. Open `index.html` from disk.

Fighting and powers: lock on (Caps Lock) to dodge and lunge; Command (G) snares, launches, grows a root wall or casts
a vine, and in a beast's form uses its body (the Shiba's stretchy tail: T). A security crew of Scouts and Techs (with
drones, nets and jammers) hunts shapeshifters. Buildings can be walked into, and rings and flags collected. Play as
anyone (]) and leave a motion trail (Backslash). Real art goes on the skeletons (`kit.attachModel`, or drop a .glb on
the page; View with 0), and grey pieces can be swapped for models (`kit.swapPiece`). Abilities can be locked and unlocked
as rewards (`kit.unlock`, the game file's `abilities`).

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
| checkpoint | a place to come back to (and save at) |
| world | an imported tile world: `grid`, `legend`, `colors`, `cell`, `spawn` (kits/importer) |
| dog | a companion (content pack `dog`): follows, fetches what you throw, V for tricks, E to pet |
| mount | a creature to ride (content pack `mount`): E to get on and off; it takes your controls, and the ocelot flies |
| crew | a security Scout or Tech (`role`), walking its `route` |
| interior | an enterable building: a footprint with doors, windows, storeys, stairs and furniture, or a `preset` (apartment, walkup, shop, subway) |
| ring, flag | goals to collect: rings to pass through, flags on high tops |
| building, fireescape, car, tree, lamp, trafficlight | city pieces for any level (kits/streets) |
| walkers | people walking a `route` on any level |

Content packs, on when the game file asks (`"modules": { "yard": true }`): **yard** (v22's training yard),
**city** (v22's city east of it, with traffic and pedestrians; the room grows to x 140), **dog**, **mount**.
`examples/training-yard.greybox.js` and `examples/v22-world.greybox.js` (yard, city, Shiba and ocelot) are game
files ready to start from.

## Kits for a new game

Ready-made game systems; each is described at the top of its file in `src/kits/` and set up from the game file.

| Kit | Switch | What a game gets |
|---|---|---|
| Health (`health.js`) | `"modules": { "health": true }` | Hit points for everyone: knocks, falls, hazard areas (fire, spikes, acid) and falling out of the world hurt; invincible moments; death (limp) and coming back at the checkpoint; hearts heal |
| HUD (`hud.js`) | on | Health bars, damage numbers, bars over hurt foes, counters (`kit.hudCounter`), an objective arrow, a minimap (`"hud": { "minimap": true }`) |
| Enemies (`enemies.js`) | on | `{ "type": "enemy", "kind": "grunt" \| "archer" \| "brute" \| "biter" }`: patrol, guard or wander; see and hear; alert their group; take turns attacking with a wind-up; search, flee; `"enemies"` adds kinds |
| Economy (`economy.js`) | on | Money and a pouch of goods; pickups; shops and workbenches (crafting recipes); enemies drop loot; useable goods (potions heal); kept in the save |
| Quests (`quests.js`) | on | A quest log (J): goals that count (defeat, collect, reach, craft, buy, missions, events, flags), rewards, chains; the tracked quest on screen with the arrow; achievements, all-time stats and forever-unlocks that outlast saves |
| Menus (`menus.js`) | `"modules": { "menus": true }` | A title screen (Continue, New game, Load, Settings, Credits), pause (Escape / Start), save slots, settings that stick |
| Looks (`looks.js`, `brief.js`) | on | A smooth, outlined body worn over any humanoid skeleton, made from numbers in layers (proportions, masses, face, hair, clothes, colours); every move still drives it. A brief written in a character artist's terms reads into a look and back. `"look"` on the hero or a cast design; `kit.applyLook`, `kit.readBrief`; a library on the device and in `.greybox-look.json` files |
| Character Maker (`maker.js`, `maker.html`) | `"modules": { "maker": true }` | A page for making characters: brief, sliders, a turntable stage (walk, run, wave), the library, and, when opened as a Claude artifact, Claude writing the look from your words or a picture and checking it against the picture, with a token and cost estimate before anything is sent |
| Side panel (`sidepanel.js`) | `"modules": { "sidepanel": true }` (on in new games) | The left side of the screen as the game's information column: the quest being followed (goals ticked, counts with bars; tap for the journal), a feed of notifications that slide in and fade (coins add up, new quests, goals, achievements, checkpoints, every toast), and the buttons to press right now drawn for the device in use (key caps, coloured A/B/X/Y, touch labels), with what you can use first. `kit.notify`, `kit.sideButtons`, `kit.sideLabel`. Its look (Menu > Panel style): sliders for text size, opacity, shadow, panel opacity, width, roundness, spacing, stripe and size on phones; colour pickers for accent, text, panel, good, warning and info; font; how long notifications stay and how many show. Kept on the device, and "Copy for the game file" makes it the game's own (`"sidepanel": { "style": { ... } }`) |
| Checker (`checker.js`) | on | Finds what will go wrong before anyone plays: unfinishable quests, keys with no door, unknown things, things inside walls, missing designs. Menu > Check game (F10); `node tests/check_game.js <game>` |
| Play data (`playdata.js`) | on | Records play on the device (trail, hurt, deaths, stuck spots, quest times, money) and shows a heatmap from above and the numbers, with an economy check (coins in the level against shop prices). Menu > Play data |
| Report a problem (`reporter.js`) | on | Freezes the moment and saves a file with a picture, your note, where the hero is and the last 20 seconds of play, to hand to Claude (`tools/open_report.py`). Menu > Report a problem, or hold View |
| Dialogue (`dialogue.js`) | on | Characters to talk to (`{ "type": "npc", "dialogue": "smith" }`) with branching choices, conditions (quests, flags, money, goods, what was said), actions (start quests, give, take money, open a shop, every trigger action) and memory kept in the save. A talk box with portrait and typing text; the camera frames both; tap, number keys or the controller. Menu > Dialogue edits them on the phone |
| Music (`music.js`) | `"music"` in the game file | Background music written as text and played by oscillators (from the North Coast Kit), seven themes built in (town, calm, cave, battle, victory, lantern, mystery) or your own, a theme per area, fight music that takes over and fades back, ambience beds (wind, water, city, cave, fire, birds) per area |
| Tutorial (`tutorial.js`) | `"tutorial"` in the game file | Control tips the first time they matter (move, look, jump, sprint, use, roll when hurt, the journal), drawn for the device in use, gone when done, once per device; the game's own tips (at the start, near a place, on an event); guided steps for a first level with the arrow |
| Weather (`weather.js`) | `"daynight"` / `"weather"` in the game file | A clock that moves the sky, sun and light through the day; night lights (`glow` things); shops with `hours`; enemies with `time: "night"`; clear, cloudy, rain (drops and sound), storm (lightning and thunder), fog and snow, changing by themselves if asked |
| Accessibility (`access.js`) | on | Text size (80 to 180%), colour-blind assistance (red-green, blue-yellow) or high contrast, captions for sounds with their direction, easy mode (half harm), tap to hold (sprint, crouch, aim), hold time, less motion, and re-mapping any key or controller button. Kept on the device for every game. Menu > Accessibility |
| Level generator (`levelgen.js`) | on | Dungeons, towns, obstacle courses and arenas from a seed, made of ordinary things the editor can change (F9, `kit.generate`, `"generate"` in the game file) |

## Building in the game

Made for a phone first; everything they change is the game file, so it saves and shares like the rest.

| Tool | Key | What it does |
|---|---|---|
| Edit | F2 | Freezes the world: tap a thing to pick it; the stick moves it (grid steps); raise, turn, size, change its kind, copy, delete, undo; Add any thing at the cursor; Save file, Copy, Keep on device (`?boot=draft` opens what you kept) |
| Brains | (in Edit) | A picked character's brain, its patrol route (Add point) and wander area, drawn on the ground |
| Story | F3 | Missions (steps, goals, time limits, dialogue, a giver) and triggers (when ... do ...) from menus; Test starts a mission |
| Scenes | F4 | Cutscenes: Add shot here keeps the camera; lines; Move sends a character to the cursor; triggers do `{ "scene": "name" }` |
| Replay | F6 / F7 / F8 | Record a run, race its ghost, watch it back with the world held (the stick scrubs) |
| Maker | `maker.html` | The Character Maker (`python3 tools/make_maker.py` makes it from index.html; `--artifact OUT` writes the page for publishing as a Claude artifact) |
| Generate | F9 | Build a dungeon, town, course or arena from a seed where you stand (or at the editor's cursor); its pieces go into the game file to edit |

`python3 share_to_arcade.py ../games/my-game --arcade path/to/arcade` packages a game the way the North Coast Arcade
keeps games (its files, a cover, its catalog entry and shelves); `--out folder` writes the files to add by hand. It
does not publish.

## Importing another game's world

- A picture of a world (a map or screenshot): the Import button (a file picker, so a phone can use Photos), or drop
  it on the page. It is read by colour into tiles (blue water, greens grass and trees, browns paths, greys walls)
  and boots as a new game in a window over this one; Close (or Escape) comes back.
- In code: `kit.worldFromGrid({ grid, legend, colors, cell, spawn })`, `kit.worldFromImage(src)`, `kit.bootImport(world)`.
- Another HTML game: `node import_game.js other-game.html --keys "Enter,wait:1000"` plays it to its world, reads its
  largest canvas (or asks its `window.greyboxWorld()` for exact tiles) and writes a new greybox 2 game with that
  world as a `world` thing in its game file.


## Start a new game on it

`python3 new_game.py my-game` makes `../games/my-game/` with its own copy of the engine, a game file with a small
playground (every movement block) and an empty `game.js`. `--from path/to/game.greybox.js` starts it from another
game's file instead (its hero, cast and level), for example `--from examples/v22-world.greybox.js`. Shape the characters in the builder (B), press Game file, and paste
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

For a game: `node tests/check_game.js <game>` (problems before play), `node tests/play_game.js <game> [minutes]` (a bot that plays by the quests and reports what it could not finish, with a heatmap), `node tests/photo_booth.js <game>` (pictures of the level, the hero, the places that matter and the screen on desktop and phones, on one contact sheet).


`node tests/run.js` (Playwright with Chromium) and `python3 tests/build_checks.py`.

`node tests/bot.js [minutes] [seed]` plays v22's whole world on a virtual Xbox controller (parkour, swimming, items,
every form and shift, powers, a crew fight, riding the ocelot, the dog, the tail, a mission, save and load, playing as
others, free play) and reports page errors, impossible positions, falling out of the world, getting stuck and slow
frames, with screenshots and `tests/shots/bot_report.json`.

`sheet.html` draws every skeleton (the human and the six creatures) with its joints by body part: the names to use
when mapping a model's bones. `examples/test-person.glb` and `test-crate.glb` are sample models to try:
`kit.attachModel('hero', 'examples/test-person.glb', { boneMap: 'mixamo' })`.

On a controller, buttons that do two things pick by the moment, as in v22: d-pad up locks on when someone is in
reach (else an emote), d-pad right is the next item when she carries any (else an emote), LB tapped is the power and
held transforms.
