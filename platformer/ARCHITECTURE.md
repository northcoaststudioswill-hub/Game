# SKYTIDE: how it is built

For whoever wants to read or change the game. It describes version 1.0 as it is; numbers that belong to places can be read out of the game itself at any time with `node tools/facts.mjs`. Spoilers inside.

## 1. The game in one page

The ocean fell upward. It hangs overhead as the sky, over a dry seabed. **Tolly**, a small kid under a brass bell far too big for them, sets out to ring the sea back down. The end of the scarlet rope on that bell is its **clapper**, and the clapper is the whole game.

### The verb: throw, fly, ring

- **Run and jump.** Holding the button jumps higher. One more jump in the air. Forgiving at edges (0.1 s) and for early presses (0.13 s).
- **Throw.** The clapper flies along the stick, or straight ahead without one, and helps itself to the best target within 11 m and about 35 degrees. A marker shows what it would take.
  - **It hits something that rings** (a gong, a bell, a hook, a sea creature): Tolly is pulled there and **rings**. One press does all of it. He is launched up and along the stick, and has his jump and his throw back.
  - **It hits nothing:** hold the button and he flies to it; tap, and the clapper hangs in the air for up to 1.2 s and a second press flies to it. That is a small hop, and nothing is given back.
- **Drop.** In the air he falls bell first, rings the ground and bounces; holding jump makes the bounce higher. On the ground the same button slides, and jumping out of the slide is a long jump.
- **Chain.** Every ring without touching the ground is one step higher on the scale of the place, counts one more, and brings light, sound and fish with it. Landing ends it.
- **Creatures** are closed shells that open while they wind up. That is always announced: a changed silhouette and a colour nothing else in the world may use. A hit on a closed shell cracks it, one to three cracks break it. A hit on an open one is **perfect**: it breaks at once, launches higher, and what is left of it flies into the others. Any hit always gives the full launch.
- **Four hits.** Falling off costs one and puts him back on the last safe ground. With none left he starts again at the last bell post, with all four.

### Colours that mean something

Rope scarlet `#ff3b2f`: only Tolly. Hot magenta `#ff2e9a`: only "this is about to hit you, and it is open". Pale gold `#ffe7a0`: only "this rings".

### The places

| id | name | what it is |
|---|---|---|
| `mesas` | Coral Mesas | dunes and corals; teaches everything without a word |
| `wrecks` | Wreck Graveyard | hulls, masts, chains and wind; moving platforms |
| `deep` | Lantern Deep | dark: what you ring gives the light you see by |
| `cathedral` | Kelp Cathedral | a drowned church, straight up; at the end the water comes after you |
| `hermit` | The Grand Hermit | the great crab who wears the last bell |
| `peal` | The Peal | an endless climb, different every time; opens after the credits |

The first four end with a great bell. When it has rung, the sea falls and carries Tolly all the way back down (**the ride**). After that the same place can be played again with the sea in it (**High Tide**).

## 2. How it runs

Plain ES modules, no build step for development. Three.js r180 and three-mesh-bvh lie in `game/vendor/`. Metres, Y up. The canvas draws the world; everything with words is DOM.

```
node tools/serve.mjs        # http://localhost:8080
```

| address | what it does |
|---|---|
| `?level=<id>` | starts in that place, without the title |
| `?q=low`, `medium`, `high` | the picture setting; without it the game chooses, and steps down by itself when the machine is slow |
| `?all` | everything open: places, bells, High Tide |
| `?seed=<number>` | the same Peal again |
| `?shade=0` | without the soft shade where things meet |
| `?level=gym`, `?level=arena` | two test rooms: exact shapes for the movement, a floor for fights (`&foe=snapper`) |
| `?test=1` | the game's own clock stands still; `G.test.run(seconds, input)` and `G.test.draw()` move it |

`game/src/main.js` starts everything. It makes one object, `G`, and hands it to every module; there is no other shared state. A module's default export is `create(G)` and returns a **system**, stored as `G[key]`:

`ready()` once, after all are loaded · `levelStart(level)` and `levelEnd()` · `step(dt)` the simulation, in slices of at most 1/90 s · `frame(dt, dtReal)` once per picture. All of them are optional.

Load order is step order: `art, input, physics, world, fx, ride, tide, chars, player, combat, cam, audio, ui`. Then `G.game`.

Also on `G`: `events` (`on`, `emit`), `targets` (everything the clapper can take; `aim`, `near`, `list`), `spawners` and `spawn(def)`, `addEntity`, `removeEntity`, `save`, `quality`, `time` (`t`, `real`, `scale`, `freeze`), `hitstop(seconds)`.

An **entity** is what a spawner returns: `{ object?, target?, step?, frame?, dispose? }`, all optional. A place is mostly a list of definitions, `{ type, pos, ... }`; `G.spawners[type]` turns each into an entity.

**States** (`G.game.state`): `boot`, `title`, `playing`, `ride`, `cutscene`, `paused`, `dead`, `clear`, `ending`. Everything stops only while `paused`, so the title and the scenes are the living world and not a picture of it.

## 3. The folders

Everything below lies in `game/src/`. Beside the folders: `main.js`, which starts it all, and `version.js`, the one place where the version number stands.

### `core/`
`game.js` states, loading a place, checkpoints, counting, finishing. `events.js`, `targets.js`. `save.js` three saves for three people, in the browser's own storage; every one has its own bells, pearls and assists.

### `player/`
- `metrics.js` **the numbers everything else is built from.** `TUNE` is the hand (speeds, gravity, windows); `METRICS` is what follows from it (how high, how far), calculated from `TUNE` and never typed in. Places are built from `METRICS`. Change `TUNE` and you change the whole game.
- `player.js` the controller: running, jumping, throw, fly, ring, drop, slide, walls, damage. `G.player`: `pos` (his feet), `vel`, `yaw`, `state`, `chain`, `health`, `clapper`, `aimTarget`, `launch`, `hurt`, `heal`, `teleport`, `revive`, `setCine`, `setSwim`.
- `physics.js` one tree for all that stands still and one for each thing that moves. `raycast`, `groundAt`, `capsule`, `addMover`. What you see is what you touch: the visible meshes are the collision.
- `input.js` keys, mouse, pads, thumbs and test input become one state. Each action can be moved to another key or button.
- `camera.js` the camera while you play. `cinema.js` decides when a scene has it. `helper.js` the bubble that carries you back after a deep fall. `ghost.js` your best run beside you. `haptics.js` rumble.

### `world/`
- `kit.js` the tools a place is built with: ground, rock, corals, trails of pearls, moving things, and `K.on(event, fn)` for what a place listens to while it runs.
- `levels/<id>.js` the places themselves; `peal.js` with `peal-gen.js`, which draws the climb from `METRICS` and a seed.
- `props.js` what stands in several places: pearl, relic, checkpoint, gong, hook, vent, spring, crumbling plate, gate, great bell, and the way up through the sky. `devices.js` light and wind: lamps, plates that are solid only while they are lit, lamp doors, the angler.
- `goal.js` the light of the great bell and the sparks from post to post. `thread.js` the thread of light in the Kelp Cathedral that shows where the next leap goes. `carillon.js` where the rows of gongs hang in the Coral Mesas and the Wreck Graveyard.
- `rides.js` the way of the water home, made by `tools/ride-path.mjs` from the real rock. `seam.js` the dark sheet of water between two scenes.
- `index.js` builds a place, and **`prepare(id)`** builds the next one early, in small bites, while the result card is still up. Nothing of it touches the running game: what a place hears through `K.on` is only connected when it starts. The Peal is never built early, because it writes into the running game. `node tools/prepare-check.mjs` compares early and fresh in all twenty orders.

### `art/`
`index.js` the renderer, light, `pulse` (the ring that runs through every surface), `light`, `mood`, quality, and the part that lowers the resolution when the machine is slow. `materials.js` one painted material in many colours, `shared.js` what all of them have in common (haze, the light of the water, the ring, the see-through hole round Tolly). `moods.js` light and colour of each place. `sky.js` the ocean overhead. `post.js` glow, shafts of sun, soft shade, colour. `props.js` corals, hulls, masts, pillars. `dress.js` what is scattered over a place, ships and whales in the sky. `cathedral.js` stained glass.

### `chars/`
`tolly.js` Tolly, all of him moved by code. `build.js` the kit for characters. `creatures.js` the five sea creatures, `shatter.js` how they break. `hermit.js` the Grand Hermit. `angler.js`, `gong.js`, `devices.js` bells, posts, springs, relics. `fx.js` dust, sparks, splashes, rings. `ghost.js`. `home.js` the beach of the title, which fills up as you play. `story.js` the opening, the bridge into High Tide and the last scene.

`life.js` fish, crabs and one large animal for each place, three draw calls. They keep up with Tolly, swim beside him while a chain grows, and stay out of the line between the camera, Tolly and the next gongs.

### `cine/`
The scenes, each a set of functions of time: they move the camera and how Tolly stands, never the game. `arrive.js` the arrival at a place, `bells.js` the three strokes of a great bell, `house.js` and `people.js` two Hermit and town scenes, `acting.js` everything Tolly can feel, `nip.js` the small crab who copies him. Every scene can be skipped: Esc or Menu at once, any other button by holding it or by pressing it three times. An arrival ends with any button.

### `ride/`
`ride.js`, the ride home on the falling sea, and the first minute of the game. Nobody can lose there.

### `tide/`
High Tide. **One rule: every ring lifts the sea; when you stop, it falls.**
- `tide.js` the rule, the boat, the gongs on the water, the breath of the sea, winning and running dry. `G.tide`: `on`, `st`, `start(id)`, `stop()`, `has(id)`, `height(x, z)`.
- `waves.js` the height of the water at a point. Boat, gongs and picture all ask this one function, so what you see is what carries you.
- `sea.js` the water you see. `places.js` start, lowest and highest sea, and every floating gong. `play.js` arches that ring and vents that throw you up. `mesas.js`, `wrecks.js`, `deep.js`, `cathedral.js` what else each place does when there is water in it.

While a place is built for High Tide, `G.tideMode` is set, and posts, creatures, pearls and doors stay away.

### `combat/`
`index.js` the rules: at most two creatures wind up at the same time. `enemies.js` five creatures, one brain, five different questions. `hazards.js`, `flood.js` the water that climbs after you. `boss.js` the Hermit in three phases, `hat.js` what he does when he wins, `finale.js` the last blow, from inside his bell.

### `audio/`
`index.js` the engine: buses, the bells on the scale of each place, everything that happens and its sound. `score.js` the music as notes, `instruments.js` the instruments, both made in code. `stems.js` the list of music loops; `tools/render-music.mjs` renders them from the score into `game/assets/audio/`. The music of the Coral Mesas and the recorded effects come from ElevenLabs, see `game/assets/audio/CREDITS.md`. `tools/render-music.mjs` is only needed if the score changes.

### `ui/`
`index.js` title, menus, what is on the screen while you play, result card, credits. `beach.js` the menu is a beach: every page is a place where the camera stands. `slots.js` who is playing. `touch.js` thumbs. `icons.js`, `ui.css`, `beach-css.js`, `hud-css.js`.

### `dev/`
`jump.js` the list of starting points. Only in the test version, never in the game.

## 4. What the systems offer each other

Only what others really use; the first lines of every file say more.

| on `G` | what it gives |
|---|---|
| `input` | `move`, `look`; `jump`, `throw`, `slam`, `pause`, each with `down`, `pressed`, `released` and `buffer` (a press that waits for the simulation; `take('jump')` uses it up); `device` (`kb`, `pad`, `touch`); `override({...})` for tests, with `world: {x, z}` to steer in the directions of the place |
| `physics` | `raycast(from, dir, max)` and `groundAt(x, y, z, maxDrop)` give `{ point, normal, distance, mover, mesh }` or null; `capsule(pos, radius, height)` gives `{ push, normal, mover }` or null; `addMover({ object, colliders, oneWay })`. On a mesh, `userData.surface` is what it sounds like (`sand`, `stone`, `wood`, `metal`, `coral`), `userData.hazard` hurts |
| `player` | see `player.js` above. States: `idle run skid jump air flutter throw zip ring slam bounce slide longjump wall hurt dead swim cine boat` |
| `cam` | `snap()`, `shake(amount, time)`, `kick(fov)`, `focus({ pos, dist, height, time })` and `release()`, `recenter()`, `yaw`, `pitch` |
| `world` | `build(id)`, `prepare(id)`, `pearls`, `thread` |
| `art` | `material(name)`, `prop(name, options)`, `mood(name)`, `pulse(pos, radius, power)`, `light(pos, radius, seconds, color)`, `flash(amount)`, `water(y)`, `setQuality(name)`, `render(dt)`, `resize(w, h)` |
| `fx` | `burst(name, pos, options)`: `dust jump land ring ringPerfect slam pearl relic splash column bubbles hurt shell spark poof` and more; `ringWave(pos, radius, color)` |
| `chars` | `creature(type)` gives `{ object, set, dispose }`; `finishes`, `setFinish(id)`; `prologue()`, `epilogue()`, `bridge()` |
| `ride` | `has(id)`, `start(pos)`, `open()` (the first minute), `on` |
| `tide` | `has(id)`, `start(id)`, `stop()`, `on`, `inBoat`, `height(x, z)` |
| `audio` | `sfx(name, { pos, gain, rate, note })`, `music(id)`, `setMuffle(0..1)`, `duck(depth, seconds)`, `silence(seconds)`, `unlock()` |
| `ui` | `toast(text)`, `prompt(action, text)`, `open(screen)` |
| `seam` | `close(ms)`, `cover(ms)`, `clear()` |

## 5. Events

`G.events.emit(name, data)`, and whoever wants to hears it. Most sounds, sparks and reactions hang on these, so a new system rarely has to touch an old one. The important ones:

- **`ring`** `{ pos, radius, power, chain, kind, target, dir }`, kind `zip`, `slam`, `air` or `bump` (the boat). The heart of the game. The player also calls `target.onRing(info)`, which may answer `{ bounce, perfect, launch }`.
- **Flow:** `state`, `level:start`, `level:unload`, `level:clear`, `checkpoint`, `collect`, `ending`
- **Tolly:** `player:jump`, `player:land`, `player:step`, `player:throw`, `player:latch`, `player:zip`, `player:slam`, `player:hurt`, `player:heal`, `player:death`, `player:respawn`, `chain:end`, `help`
- **Creatures:** `enemy:tell`, `enemy:hit`, `enemy:die`, `encounter:start`, `encounter:wave`, `encounter:clear`
- **The Hermit:** `boss:start`, `boss:phase`, `boss:hit`, `boss:hat`, `boss:die`, `boss:finale`
- **The world:** `bell:great`, `flood`, `lamp`, `breach`
- **Scenes, ride and tide:** `story`, `cine`, `cine:beat`, `ride`, `tide`, `tide:lift`, `tide:over`

## 6. Recipes

- **A new device:** `G.spawners.mine = (def, G) => ({ object, target, step })`, then put `{ type: 'mine', pos: [x, y, z] }` into a place.
- **Something that rings:** `G.targets.add({ pos, radius, kind: 'gong', onRing(info) {} })`. Everything else (marker, flight, launch, sound) follows.
- **A place that listens:** `K.on('ring', ...)` in the level file, not `G.events.on`; otherwise it hears the place before it.
- **After any change to a place:** `NODE=1 node tools/bot.mjs <id>` runs a route from start to bell.

## 7. Checking it

Most tools run the whole game without a browser: `NODE=1` in front of the command. Only pictures and the finished file need one (Playwright).

| command | what it says |
|---|---|
| `node tools/gate.mjs node` | everything that can be counted without a browser |
| `node tools/gate.mjs` | the same, then the finished file in a browser |
| `node tools/facts.mjs` | the numbers of the game |
| `node tools/parse.mjs` | every file is a valid module |
| `node tools/tess-eyes.mjs <id> 300 out.png` | how far a stranger gets who only does what the picture tells him |
| `NODE=1 node tools/gate-same.mjs` | whether running, jumping, throwing and dropping are still the same, step by step, as in two earlier versions kept in `tools/ref/` |
| `node tools/build-single.mjs` | the game as one file; with `--jump` the test version. Needs esbuild |

`ONE=skytide.html` in front of a browser tool runs it against the finished file. A plain `node --check file.js` can miss errors in modules; use `parse.mjs`.

## 8. Limits it was built for

Low, medium and high are the same places with the same rules. High has everything; the shafts of sun over the whole picture are only there. Medium leaves those out. Low also leaves out glow and the soft shade, draws fewer sparks and has a smaller shadow. On a phone the soft shade stays off in medium too. Three things keep it light: geometry merged by material, instancing for whatever is scattered, and a simulation that never waits for the picture. It needs WebGL 2. The game asks no server for anything and stores its saves only in the browser it runs in.
