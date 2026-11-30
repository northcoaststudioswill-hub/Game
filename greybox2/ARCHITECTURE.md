# Greybox 2 architecture

The plan greybox 2 is built to. It was written as a plan for reworking greybox v22 in place; the decision was then
to build greybox 2 fresh to this plan in its own folder, carrying everything from v22 across (see PORTING.md).
So the "stages" below are now the order the parts are built in, and `greybox/` (v22) stays as it is.

## Safety copy first

`greybox-classic/` (next to this folder) is a frozen copy of greybox v22: the source, the build, the tests, the
templates and the tools, exactly as they were. It opens from disk and runs as it does today. The rework happens in
`greybox/`. If a step goes wrong, the classic copy and the git history (`greybox-v1` … `greybox-v22` in the README)
are both there to go back to.

## Rules for the rework

1. **One file, opens from disk.** The output stays a single `greybox.js` that runs from `file://` on an iPhone, with
   no server, no npm and no bundler needed to play or to make a game.
2. **`greybox.kit` does not break.** Every call a game makes today keeps working. New ways can be added; old ways stay.
3. **Green at every step.** All 95 tests pass, plus a 15-minute bot run on the controller, before each push.
   Each stage is its own version (v23, v24, …).
4. **Small steps.** No big rewrite. Each stage moves one kind of thing and can be stopped after.
5. `muse/` is not touched (Rootdeep is closed, Sprouts stays as it is).

## Where it stands (v22)

| | |
|---|---|
| Size | 47 module files, about 11,500 lines, joined into one `greybox.js` |
| Scope | All modules share one closure: **919 top-level names** in one space |
| Loop | `34-loop.js` calls into 43 of the 46 other modules by name |
| Hero | One global hero (`P`, `anim`, `rig`); player two works by swapping those in and out every frame (`asP2`) |
| Content | The city, dog, mount, creatures, city life, security drones and props are in the engine; every game ships them |

What already works well and is kept: the kit API, the config switches (`modules`), the event bus (`kit.on`), the
test runner and bot, the one-file build, and `new_game.py` / `import_game.js`.

### The problems, with evidence

- **Name clashes.** With 919 names in one space, a new module can silently shadow an old one. It has already caused
  bugs: `letGo`, `updateDebris` and `vB` had to be renamed.
- **The engine core depends on the demo.** The core (player, pose, input, reactions, ragdoll, camera, sound, loop)
  calls the content by name:

  | Core file | Reaches into |
  |---|---|
  | `09-player` | security (`DRONES`, `netStruggle`), city life (`PEDS`, `knockPed`), props (`PROPS`, `dropProp`), dog (`DOG`, `probe`, `say`, `bark`), mount (`M`) |
  | `11-pose` | mount (`M`, `MN`), creatures (`CRITTERS`, `eagle`), dog (`DOG`, `ball`), props, security (`poseNetted`) |
  | `10-reactions` | creatures, city life (`CARS`), props, mount, dog, city (`car`) |
  | `07-input` | dog (`bark`, `throwBall`, `dogTrick`), creatures (`spider`, `eagle`, `snake`) |
  | `06-skeleton`, `12-ragdoll`, `29-camera`, `08-sound` | dog (`ball`), props (`dropProp`), mount (`M`), security (`lineClear`) |
  | `34-loop` | all of the above, and their update and pose calls |

  So a game cannot leave the dog or the city out of the file, and the core cannot be tested without them.
- **Engine tools sit in content files.** `probe` (ground and wall probing), `say` (speech bubbles) and
  `buildCreature` (four-legged rigs) are in the dog's file. `lineClear` (line of sight, used by sound occlusion) is in
  the security file.
- **One hero.** Player two, the crew, the walkers and the creatures each have their own movement and pose code, so a
  new move has to be written several times, or does not reach them at all. The `asP2` swap does not scale to 3–4 players.
- **The loop is a hand-written list.** Adding a kit means editing `34-loop.js`, and the update order is only what is
  written there.

## The target

Five layers. Each layer may use the ones below it, never the ones above.

```
  games/            your games, the showcase, imports        (game.js + greybox.config.js)
  ───────────────────────────────────────────────────────────────────────────────────────
  content packs     city, city life, dog, mount, creatures,  (optional, switched on in the config)
                    security drones, props, interiors
  ───────────────────────────────────────────────────────────────────────────────────────
  kits              items, stretch, powers, combat, crew,    (each one self-contained)
                    level kit, save/missions, import,
                    two players, assets, batching
  ───────────────────────────────────────────────────────────────────────────────────────
  body              skeleton, character type, movement,      (what makes a skeleton move)
                    pose, reactions, ragdoll, weight, forms
  ───────────────────────────────────────────────────────────────────────────────────────
  core              renderer, loop, input, sound, level,     (no gameplay at all)
                    collision, camera, events, tools
                    (probe, say, line of sight)
```

### 1. Each module gets its own walls

Each source file becomes a module with its own private names. It states what it needs and what it shares:

```js
GB.module('dog', { needs: ['body', 'sound'] }, (gb) => {
  const DOG = { ... };                 // private to the dog
  function bark() { ... }
  gb.on('update', (dt) => { ... });    // joins the loop in its phase
  return { DOG, bark };                // the only names other modules can see, as gb.dog.bark
});
```

- `build.py` still joins everything into one `greybox.js`, in dependency order, and checks it: a missing `needs`, a
  loop between modules, or a module using a name it was not given is an error at build time, not a bug at play time.
- The loop runs in fixed phases (`input → think → move → physics → pose → camera → render`). A module joins a phase
  with `gb.on(...)` instead of being written into `34-loop.js`.
- A module switched off in the config is never started, so it costs nothing.

### 2. Core and body never name the content

Where the core calls the content today, it gets a hook instead:

| Today | After |
|---|---|
| The player checks `DOG`, `M`, `PROPS` to see what is near | Things register as **interactables** (`gb.interact.add({ pos, prompt, use })`); the player asks the list |
| Pose code asks whether she is on the mount or holding the ball | **Holders and seats**: the mount registers a seat, the ball registers as a holdable; pose reads the seat or hold |
| Reactions name cars, critters and props | **Hazards and pushers** register themselves; reactions read the list |
| Input binds keys to bark, throw, spider, eagle | Modules **add their own controls** (`gb.input.bind('bark', ...)`), and the controls panel lists them |
| The loop calls each content update | Content joins the loop phases itself |

### 3. One character type

Every body is the same kind of thing:

```
Character = Skeleton  (rig: biped, quadruped, bird, snake …)
          + Mover     (her movement state: run, jump, climb, vault, hang, wall-run, swim, roll …)
          + Animator  (pose and reactions)
          + Brain     (who drives it: keyboard, controller 1–4, AI, a replay, later the network)
```

- The hero, player two to four, the crew, the walkers, the dog and the mount become characters with different
  skeletons and brains.
- A new move is written once and every character with that skeleton can use it.
- `asP2` goes away. Players 3 and 4 cost the same as player two.
- `kit.player` keeps pointing at her, so games written today keep working.

### 4. Content moves out of the engine

The city, city life, dog, mount, creatures, drones and props become **content packs** that a game switches on in its
config. The showcase you play today becomes a game in its own right, built from those packs. Where the showcase
lives is the one decision still open (see the end).

## Growing into an app that makes and updates games

The goal after the rework: an app (on the iPhone and the desktop) where you make a new game, or open one you
already made, change it and play it straight away, without writing code for the common things.

### What the plan already gives an app

| An app needs | The plan gives it |
|---|---|
| A list of everything it can add to a game | The **module registry**: every kit and content pack is one `GB.module(...)` with a name and its needs |
| To add and remove parts without breaking the rest | **Walls and hooks**: a pack that is left out costs nothing and nothing else names it |
| Characters it can place and drive the same way | The **character type**: a skeleton, moves and a brain, the same for every body |
| To play the game being edited without harming the editor | The **separate instance** from v22: imports already boot as their own game in a window; the app does the same with the game being made |
| To bring in worlds made elsewhere | The importer (pictures, canvases, `greyboxWorld()`) |

### What the plan was missing (added as stages below)

1. **A game file: games as data, not code.** Today a game is `greybox.config.js` plus `game.js` (code) plus
   sometimes `world.js`. An app can't safely rewrite code. So a game becomes one data file, `game.greybox.json`,
   holding everything an app edits:
   - the settings (title, hero body and colours, modules and packs switched on, quality, sounds, assets)
   - the world: tiles or pieces, doors, keys, switches, water, breakables, checkpoints
   - what is placed in it: items, crew (Scouts and Techs with their patrols), creatures, props, spawn points
   - missions and their steps, and simple triggers ("when the switch is pulled, open door 2")

   `game.js` stays for the parts that really need code, and runs after the game file is loaded. Games made today
   keep working: their config is read as a game file.
2. **Settings each module describes itself.** Each module lists its settings with a type, a range and a short label
   (`{ jumpHeight: { type: 'number', min: 0.5, max: 3, label: 'Jump height' } }`). The app builds its panels from
   those, so a new kit shows up in the app with no app changes. The Tune panel becomes the first user of it.
3. **A version in every game file, with upgrades.** Each game file records the engine version it was made with. When
   the engine changes, the loader upgrades older files step by step (v1 → v2 → …), so opening an old game in a newer
   app updates it instead of breaking it. The frozen `greybox-classic` and the version table stay as the fallback.
4. **Edits as steps.** Every change the app makes (place, move, delete, change a setting) is one recorded step on the
   game file, which gives undo and redo, and later lets two people edit the same game.

### The app itself

- **An installable web app (PWA)**: added to the iPhone home screen, works offline, no App Store needed. It is built
  on the same one-file engine, so it keeps opening from disk on the desktop too.
- **Three views:** *Build* (place pieces, items, crew and checkpoints on the grid, with a top-down and a 3D view),
  *Tune* (the self-describing settings), and *Play* (boots the game as its own instance; Close returns to Build where
  you left off).
- **Games are saved on the device** (browser storage), and are exported as a folder or a single `.html` file to share,
  upload or open on another device. Opening a game file or a folder brings it back into the app to update it.
- **New game** starts from the template or from an import (a picture or an HTML/JS game).

## The stages

Each stage is one version, pushed with all tests green and a bot run. Nothing changes for players until stage 6.

| Stage | Version | What moves | Risk |
|---|---|---|---|
| 0 | done | Frozen copy in `greybox-classic/` | none |
| 1 | v23 | **Tools to the core.** `probe`, `say`, `buildCreature` and `lineClear` move out of the dog and security files. Add a build check that lists every name used across files (the clash report). | low |
| 2 | v24 | **Hooks.** Interactables, seats and holds, hazards, and per-module controls replace the core's direct calls to the content (the table in section 2). | medium: pose and reactions are touchy, so the tests get more checks first |
| 3 | v25 | **Loop phases.** Modules join the loop themselves; `34-loop.js` shrinks to running the phases. | medium |
| 4 | v26–v27 | **Walls.** Files become `GB.module(...)`, one layer at a time: core, body, kits, content. The build check becomes strict. | medium: big but mechanical; the clash report from stage 1 shows every link to cut |
| 5 | v28–v29 | **Character type.** Her state moves into a character; player two becomes a second character; then crew and walkers. Up to 4 players. | high: the heart of the engine, done behind the existing movement tests and bot runs |
| 6 | v30 | **Content packs and the showcase game.** The engine file ships without the demo; the showcase loads the packs. | low once 1–5 are done |
| 7 | v31 | **The game file.** `game.greybox.json` with a version and upgrades; today's configs load as game files; `new_game.py` and `import_game.js` write it. | medium |
| 8 | v32 | **Self-describing settings and edit steps.** Modules list their settings; the Tune panel is built from them; undo and redo on the game file. | low |
| 9 | v33+ | **The maker app.** Build, Tune and Play views, saving on the device, export and open; installable on the iPhone. | medium: a lot of new screens, little engine risk |

After stage 6, a new kit or content pack is one file with one `GB.module(...)` and needs no edits anywhere else.
That is what lets the suite keep growing: other people's kits, more players, network play, and an editor.

## What it costs

- **Time:** about seven to nine working sessions for stages 1–6. The game file and settings (7–8) about two more. The app
  itself grows in versions after that, starting small (Play and Tune first, then Build).
- **Speed:** no change in frame rate expected; module walls are plain functions. The test suite's frame timings and
  `renderStats` are checked at each stage.
- **Size:** `greybox.js` gets a little bigger in stages 1–5, then much smaller for games that leave the content out.
- **Features:** new features pause while stages 4 and 5 run, so the two don't fight over the same files.

## Decisions

- **Showcase:** its own game folder, built from the content packs (decided).
- **Players:** the character type plans for up to 4 players on one screen (decided).
- **Still open:** when to start stage 1; whether the game file (stage 7) should come earlier, before the walls.
