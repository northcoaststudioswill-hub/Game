# Contracts

What each part of the game promises the others. The exact calls of a department are in the comment at the top of
`src/<department>/index.js`; this file holds what crosses between them. **If a promise here has to change, change this
file in the same commit and say so to everybody it touches.** Adding to a promise is free. Taking away is not.

Contents: [1 The step](#1-the-game-and-the-step) · [2 Space](#2-space) · [3 Layers](#3-the-scene-graph-and-its-layers) ·
[4 Colour](#4-materials-and-the-rule-about-colour) · [5 Lamps](#5-lamps-that-can-be-put-out) · [6 Maps](#6-a-map) ·
[7 Talk](#7-a-talk) · [8 Flow](#8-checkpoints-quests-staging-beats) · [9 The minute](#9-that-minute) ·
[10 Small data](#10-flags-cards-people-lines-poses) · [11 Fights](#11-a-fight) · [12 Sound](#12-sound) ·
[13 Conditions, effects](#13-conditions-and-effects) · [14 Figures](#14-figures) · [15 What is solid](#15-what-is-solid-wet-and-lit) ·
[16 Things in reach](#16-things-in-reach) · [17 Camera](#17-the-camera) · [18 Input](#18-input) · [19 Interface](#19-the-interface) ·
[20 Saves](#20-saves) · [21 Events](#21-events) · [22 Test hooks](#22-test-hooks) · [23 No reflection](#23-dez-has-no-reflection) ·
[24 Tiers](#24-tiers-and-budgets)

## 1. The game and the step

`createGame()` makes one `game`. Every department is `game.<name>`: `data render world people player minute talk fight sound ui flow`.
The core is beside them: `bus rng store rules saves settings quality assets layers cam input act mode track`.

- A department exports `install(game)` and returns its API. It may have `fixed(dt, w)`, `frame(alpha, real)`, `reset()`.
- **`fixed` runs exactly sixty times a second.** `dt` is always 1/60. `w` is the world's share of it: `dt * game.worldScale`, which
  goes to 0 as the rain slows and hangs. The player, the camera, the interface and Dez use `dt`. Rain, lamps, other people use `w`.
- `frame` runs once a drawing. It may move pictures. It may never change what is true.
- Order in a step: input, flow, talk, minute, fight, player, people, world, sound, ui, room, act, cam. Order in a frame: tracked bodies, cam,
  world, people, player, fight, minute, talk, sound, ui, render. Neither order changes.
- While `game.paused`, only flow, sound and ui step.
- A thing that moves on the step and is drawn between steps is a `Mover` (`core/game.js`): `game.track(mover, object3d)`. `mover.place(x, y, z, yaw)` jumps.
- Install order is the order above, `data` first. During `install` you may use only departments before yours; after it, all of them.
- `game.mode.now` is what the player's hands are in: `street talk fight minute scene menu`. It is a stack: `mode.push('talk')`, `mode.pop('talk')`.
- Works without a page. `game.headless` is true in Node: no canvas, no DOM, no audio. Everything else must still run, because that is how
  whole nights are tested in half a second. Guard the page part, not the logic.
- Chance: `game.rng('your name').next()`. Time: `game.t` (play) and `game.wt` (the world). Never `Math.random`, `Date`, `performance.now`: a test looks.
- No department imports another. Ask through `game`. A test looks.

**Hot paths make no garbage.** Nothing that runs in `fixed` or `frame` may create an object, an array, a closure or a string when nothing has
changed. Keep scratch objects outside the function; loop with an index; compare before you write to the page. `node tools/garbage.mjs` names the
worst functions, and a test fails above 8,000 bytes a step.

## 2. Space

Metres. x east, z south, y up. Yaw 0 looks south, along +z; forward is `(sin yaw, cos yaw)` in `(x, z)`; right is `(-cos yaw, sin yaw)`.
**Radians in code, degrees in content files.** The road is flat at y 0, always: the mirror depends on it.

## 3. The scene graph and its layers

One `THREE.Scene` (`game.scene`) with five groups, `game.layers.groups`:

| Group | Holds | Lit up in layer |
|---|---|---|
| `street` | walls, road, furniture: the same tonight and in that minute | tonight, minute |
| `tonight` | people, rain, neon, lamps, traffic | tonight |
| `minute` | hanging drops, posed people, witness lights | minute |
| `memory` | eleven years ago | memory |
| `stage` | an empty floor for rooms | stage |

`layers.set('minute')` changes what is shown and emits `layer(now, was)`. Only `flow` and `minute` call it, inside a `flow.dip`. Dez is moved to the
current layer's group by `player`. Put your objects in the right group and you need no other code.

Three bits say who sees an object, set with `layers.bit(root, name)`: `MAIN` (the eye and mirrors), `NO_MIRROR` (only the eye), `MIRROR_ONLY` (only
mirrors: how the clear road can show somebody who is not standing there). For a shadow with nobody in it, use the material kind `shadow`.

## 4. Materials and the rule about colour

Nobody outside `render/` makes a material, a light, a texture or a buffer (a test looks). Ask:

```js
render.mat({ kind: 'cloth', tone: 0.4 })                                 // a grey from 0 to 1
render.mat({ kind: 'cloth', color: '#e8380c', keep: 'scarf' })           // stays red when the world is black and white
render.mat({ kind: 'neon', color: '#ff2410', keep: 'neon', glow: 3, lamp: 'lethe_sign' })   // and goes out with that lamp
```

Kinds: `wall road pave roof iron wood glass cloth skin felt leather paper neon paint plain`, and `shadow` (unseen, throws one) and `flat` (unlit).

**A thing keeps its colour only for a reason, and there are five: `scarf`, `mark` (his hand), `neon`, `blood`, `coat` (one coat).** Without `keep` it
will be grey tonight, however bright its colour. The reason travels in the alpha of the picture before the grade, so a shader that draws solid things
must write it there (1 keep, 0 not), and one that adds light must leave alpha alone. A reflection carries the reason of what it reflects. In the
`memory` layer everything is in colour (`render.look.drain = 0`).

## 5. Lamps that can be put out

Each important lamp is **its own layer of baked light**, so putting it out takes its light, its bounce, its glow and its reflection.

- `world.setLamp(id, 0..1, seconds)` is the only switch gameplay uses. Everything follows: `render.setLamp`, `world.lit()`, the save, the sound.
- In content: `"lamp alley 0"`, `"lamp alley 1 0.4"`, `"toggle alley"`, and the condition `lamp:alley`.
- For the baker: tonight has no colour in it except what is kept, so a baked lamp needs **one channel, not three**. Four lamps to one RGBA picture;
  the lamp's own colour is a uniform. A lamp's `"bake"` in the map is its channel number, counted across pictures. Channel -1, or none: drawn live only.
  Total light on a surface is the sum over lamps of channel times level, plus one channel for sky that is never put out.
- Pictures go in `assets/render/<map>/`, geometry the baker unwrapped in the same place as json.

## 6. A map

`content/maps/<id>.json`. `maps/ferry` is written by the puzzle designer's tool: **do not edit it by hand**, change it there and run
`node tools/import-studio.mjs <folder>`. Unknown keys are kept and ignored, so a tool may add its own.

```json
{ "name": "Ferry Street",
  "floors":  [{ "id": "road", "at": [0, 5.5], "size": [60, 7], "y": 0, "mat": "road" }],
  "solids":  [{ "id": "crates", "at": [8.4, 0, -13], "size": [0.9, 0.9, 1.1], "yaw": 0, "mat": "wood", "tone": 0.16,
                "open": false, "walk": true, "hidden": false, "moves": false }],
  "ladders": [{ "id": "escape", "at": [1.32, 0, 20.2], "top": 3.2, "yaw": -90, "up": false }],
  "ledges":  [{ "id": "street_ledge", "a": [2.9, 6.1, 10.6], "b": [21.8, 6.1, 10.6], "yaw": 180 }],
  "pools":   [{ "at": [0.2, 26.9], "r": [1.2, 1.8] }],
  "lamps":   [{ "id": "alley", "kind": "bulb", "at": [-2.6, 3.4, 25.4], "aim": [1, 0, 27.4], "power": 46, "range": 13, "angle": 64,
                "color": "#ffe9c8", "on": true, "breakable": true, "bake": 0 }],
  "marks":   [{ "id": "step", "at": [-2.25, 0, 16.5], "yaw": 90 }],
  "things":  [], "zones": [] }
```

- `at` of a solid is the middle of its underside. `open`: seen and shot through (railings, glass). `walk: false`: nobody may stand on it. `hidden`:
  solid, not drawn (something finer is drawn there). `moves`: drawn by itself, so `solid <id> 0` can take it away.
- Lamp kinds: `street bulb neon window`. A neon or window may have `face` and `box` (where and how big its glow is). `light: false`: it glows and lights
  nothing. `aim` is the middle of the cone, `angle` is from the middle to the edge, in degrees.
- `pools`: ellipses, at most twelve, on the road. The shader and `world.wet()` read the same numbers.
- **`marks` are the only coordinates anybody else may use.** Talk, fights, cameras and beats name a mark.
- `things` and `zones`: section 16. A ladder with `up: true` is hooked up until `solid <id> 1`.

## 7. A talk

`content/talks/<id>.json`, or `src/data/script/talks/<id>.json`: the loader reads both. See `src/data/content/talks/stub.json` for one of everything. A `press` says what you are pressing him about: give it a `label`.

```json
{ "who": ["dez", "otis"], "start": "door", "enter": [{ "when": "met_otis", "go": "again" }],
  "nodes": { "door": {
    "when": "", "else": "",
    "lines": [
      { "who": "otis", "say": "Kitchen's shut. Soup isn't.", "cam": "otis", "hands": "work", "look": "dez", "pose": "lean", "when": "", "voice": "otis_014" },
      { "do": "silence", "wait": 1.2, "hands": "still", "who": "otis" }
    ],
    "effects": ["set met_otis"],
    "verbs": { "press":  { "go": "where", "when": "", "effects": [] },
               "show":   { "cards": { "slip": "slip" }, "other": "nothing" },
               "joke":   { "go": "joke" },
               "letlie": { "go": "quiet" } },
    "go": "next_node", "end": true } } }
```

- A node says its lines, runs its effects, then offers its verbs; or goes to `go`; or stops at `end`. `"go": "end"` stops too.
- **The verbs are always these four**: `press`, `show`, `joke`, `letlie`. Leave one out and it is not offered. `show` needs `other`: what they say to a card that means nothing.
- `who` speaks; anybody in `who` of the talk must be placed. A line with `wait` and no `say` is a silence and passes by itself. Nothing else does: **talk waits for ever.**
- `cam`: who the camera is on, by id (`otis`: over Dez's shoulder at Otis), or `two`, `hands`, or a mark. Kept until another line changes it.
- `hands`: section 14. `still` is fear; use it for nothing else. `look`: a person's id, or `away`.
- A line is at most 170 letters. `voice` is a number for a recording and does not change when the words do.
- An answer that becomes a light ends with the effect `light <id>`.
- The game must not say that a choice was right: no such effect, no such line tonight.

## 8. Checkpoints, quests, staging, beats

```json
checkpoints/<id>  { "name": "", "map": "ferry", "at": "mark", "layer": "tonight | minute", "quest": "first.door", "effects": [] }
quests/<id>       { "steps": [{ "id": "door", "goal": "what Nell would say if asked", "at": "mark", "done": "condition", "enter": [], "leave": [] }] }
staging/<id>      { "map": "ferry", "people": [{ "cast": "otis", "id": "", "at": "step", "pose": "", "hands": "work", "when": "", "label": "Otis", "talk": "otis_door", "unless": "" }],
                    "things": [], "zones": [] }
beats/<id>        { "steps": [{ "do": ["effects"] }, { "cam": { "at": [], "look": [], "fov": 40, "to": { "at": [], "look": [], "fov": 30 }, "over": 4 }, "blend": 0.8, "wait": 2 },
                              { "who": "tally", "say": "Sign, or ask what it costs.", "for": 4 }, { "until": "condition" }, { "rig": "street", "blend": 1 }, { "do": [], "keep": true }] }
```

- `flow.goto(id)` puts everything back, loads the map and its minute, places Dez, stages the people, sets the quest, runs the effects. A checkpoint must
  work from nothing: **every scene you build gets one**, because that is how it is tested, photographed and measured. `start` is where a new game begins.
- A quest step ends when `done` is true. Its `goal` is never printed by the game; Nell says it when asked (RB).
- A beat holds the player's body and the mode `scene`. `skip()` runs every remaining `do` and stops at a step with `"keep": true`.
- `flow.dip(fn, down, up)`: black, `fn()`, back. The only way to change place or layer.

## 9. That minute

`content/minutes/<id>.json`. `minutes/friday` comes from the puzzle designer's tool, like the map.

```json
{ "map": "ferry", "clock": "11:47", "question": "Where were you at 11:47?", "clerk": "mark", "the_clerk_asks": "", "strike": 1,
  "figures": [{ "id": "man_mouth", "cast": "halt", "at": [0.7, 0, 12.3], "yaw": 180, "pose": "still", "pose_wanted": "hat_over_watch", "hands": "watch", "nameable": true }],
  "props":   [],
  "lights":  [{ "id": "otis", "who": "otis", "say": "his answer, in his words", "eye": [-2.25, 1.6, 16.5], "look": [1.6, 0.9, 7.6],
                "cone": 40, "reach": 21, "power": 60, "color": "#fff4e4", "shows": ["man_mouth"], "hears": [] }],
  "marks":   [{ "id": "awning", "at": [8.2, 0.15, 9.2], "say": "under the awning" }],
  "names":   [{ "id": "halt", "name": "E. HALT" }],
  "poses":   { "hat_over_watch": { "sRX": 0.72 } },
  "rules":   [{ "if": "out:iggy", "then": ["set struck_iggy"], "say": "entered" }],
  "truth":   { } }
```

- A light is an answer: from `eye` toward `look`, `cone` degrees across, `reach` metres. A figure exists only while a light that `shows` it is lit.
- **Anybody may be asked twice.** `"again": { "when": "asked_again", "eye": [], "look": [], "say": "" }` in a light is what changes in it while `when` holds: the
  same person, somewhere else, and the light moves with them. The same light, so putting it out and naming in it are unaffected. Nothing moves after it is entered.
- What the player does is in `minute.model` (`src/minute/model.js`), which has no picture in it: `putOut relight name setDown pickUp ready enter`. `strike` lights must be out before it can be entered.
- `rules`: the first whose `if` holds runs when it is entered. The words are the same whichever it was.
- **`truth` is for tests and later nights.** The build cuts it out of what is shipped, with every `_note`. No code may read it to decide what to show, and `SCN.state()` never holds it.

- `minute.entry()` is what later nights are made from: `{ struck, standing, present: [{ figure, person, where }], exhibit: [{ card, where }], entered }`. One exhibit at a time unless the file says `"exhibits": n`.
  Every light must be won before anything can be entered; nothing can be done in there before the terms are signed or a second light is won. `minute.print(on)` is the photograph.

## 10. Flags, cards, people, lines, poses

```json
flags/<any>.json   { "met_otis": { "type": "true/false | number | text", "default": 0, "note": "what it means", "by": "fight, if code sets it" } }
cards/<id>.json    { "id": "slip", "name": "A delivery slip", "line": "what Dez thinks", "look": "for the artist" }
cast/<id>.json     { "id": "otis", "name": "Otis", "key": true, "spec": { "height": 1.72, "build": "heavy", "coat": "apron", "hat": "none", "tone": 0.34 } }
lines/<any>.json   { "pause": "Paused" }                      every English word the interface needs, and nowhere else
poses/<name>.json  { "sRX": 0.7, "headX": 0.4 }               the channels are listed in src/people/poses.js
```

An undeclared flag is an error, not a `false`. One fact has one home. `key` people must be recognisable as black shapes (section 14).

Any department may keep content beside its code: `src/<department>/content/<kind>/<id>.json`. The build and Node find it by looking. Two files with the
same kind and id stop the build.

## 11. A fight

`content/fights/<id>.json`: `{ "men": [{ "cast": "heavy", "at": "mark", "wait": 0.8 }], "won": [effects], "lost": [effects] }`; the combat designer may add to it.
A man sees you when there is a clear line **and** you are lit (`world.lit` over 0.3) or within 1.6 m. Danger is shown by shape, light, a pale ring and sound, never by colour.

## 12. Sound

`content/cues/<any>.json`: `{ "take": "jab", "gain": 0.7, "pitch": 1, "reach": 2, "room": 0.2, "duck": 0.6, "caption": "" }`; `take` is a name in `assets/sound/bank.json`; what each word means is in
`src/sound/content/cues/core.json`. `files` and `synth` still work. A cue of the sound department's own wins over a stand-in of the same name. `sound.play('blow', { at: mover })` places it: heard from the lens,
muffled by walls. Mostly you do not call it: sound listens to events and decides. `sound.caption(q)` is sent only for what could be heard from where he stands.

## 13. Conditions and effects

A condition is words with spaces between: all must hold. `|` is or, `!` is not. `met_otis !slip_shown lights>=2 has:soup|has:bread`.

| Word | True when |
|---|---|
| `flag`, `flag>=2`, `flag=red` | the flag is set, or compares |
| `has:card` | it is in the coat |
| `light:id` / `out:id` | that answer is won and lit / has been put out |
| `named:figure=person`, `put:mark=card`, `entered:minute` | as the player left it (without `=`, anything at all) |
| `lamp:id` | it is more than half on |
| `mode:talk`, `layer:minute`, `fight:id`, `save:ok` | now |

An effect is a verb and its arguments; one with spaces goes in single quotes.

| Effect | Does |
|---|---|
| `set flag [value]`, `add flag [n]`, `give card`, `take card` | what is known, what is carried |
| `light id` | an answer becomes a light |
| `lamp id 0..1 [seconds]`, `toggle id`, `solid id 0/1` | the street |
| `put person mark`, `away person`, `pose person name`, `hands person name`, `go mark [seconds]` | staging; `go` walks Dez |
| `talk id [person]`, `fight id`, `beat id`, `quest id.step`, `minute in/out`, `goto checkpoint` | what happens next |
| `cue name`, `rig id [seconds]`, `save 'label'`, `emit event` | the rest |

A department adds its own: `rules.fact('has', fn, 'cards')`, `rules.effect('give', ['cards'], fn)`. The second argument names the kind of content each
argument must exist in, and the content test checks it; `'?'` checks nothing.

## 14. Figures

```js
const f = people.make('otis', 'tonight', 'step')      // from the cast, in a layer, at a mark
f.pose('guard', { over: 0.2, hold: 0.4, then: 'idle' }); f.speed = 1.6; f.lookAt(player.figure); f.hands('still'); f.speak(0.7)
f.place(x, y, z, yaw); f.freeze(true); f.silhouette(true); f.hang('handR', object); f.joint('head')
```

- Poses to keep: `idle still walk run climb guard punch windup hurt down lean crouch sit look_down fall`. Hands: `none still work cup pockets open point watch umbrella`.
- The root is on the ground between the feet and faces +z at yaw 0. Whoever owns the body sets `mover` and `speed`; the feet keep step with `speed`.
- **Outlines first.** `people.overlap(a, b)` lays two figures on each other as black shapes at one height. Every two `key` people must share less than 86%. Aim for 70.
- Faces that are not ready are not shown close: play it on hands, backs and shadow.

## 15. What is solid, wet and lit

`world.move(body, dx, dz)` slides `{ x, y, z, r, h }` along walls; `world.ground(x, z, y)` is where feet go (0.38 m of step allowed); `world.floor` is what it is
made of; `world.ray(...)` and `world.sees(a, b)` are lines; `world.wet(x, z)`; `world.lit(x, y, z)`. All answer in Node, all cost nothing in garbage, and all
use the same solids the puzzle designer's proofs use. **The test of an alibi, a guard's eyes, the camera and the player's feet must never disagree.**

## 16. Things in reach

`{ "id", "at": [x, y, z], "r": 1.8, "label": "Otis", "verb": "Talk", "when": "", "layer": "tonight", "mode": "street", "effects": [] }` in a map or in staging, or
`act.add({ ..., run() })` in code. One is best at a time: `act.choose(things)` picks it, and that is `src/player/reach.js` (nearness, facing, looking, no wall between, no flicker). The interface pins one
label to it; `use` runs it. `r: 0` is never offered. `weight` is metres, negative is preferred: a person has -0.5, so he comes before the box beside him. Ladders are things too: `ladder:<id>:low`, `ladder:<id>:top`.
A zone is `{ "id", "at": [x, z], "r": 2 | "size": [w, d], "y": [lo, hi], "when", "once": true, "effects" }`.

## 17. The camera

Lent, never owned. A rig is `{ enter(view), fixed(dt), view(out, alpha) }` and fills `out.x y z` (lens), `out.tx ty tz` (what it looks at), `out.fov`.
`cam.register('ledge', rig)`; `cam.use('ledge', 0.6)` hands over smoothly from wherever the picture was, `0` cuts; `cam.back()` after `use(id, s, true)`.
Rigs so far: `street`, `minute` (player), `talk` (talk), `fixed` through `cam.shot({ at, look, fov, to, over })`, `orbit` (rooms). The horizon never tilts, in any scene:
the mirror depends on it and so do stomachs. `cam.shake(0..1)` obeys the comfort setting. Only `core/cam.js` touches the THREE camera.

`player.view` is where the player is looking (`yaw pitch sinceLook sinceTilt`), `player.focus = mover` squares up to somebody, `player.hide(why)` and `show(why)` take him out of the picture. The map's `camera`
zones (`dist high pitch`) are obeyed by the street rig.

## 18. Input

| Action | Xbox | Keys and mouse | Also called |
|---|---|---|---|
| `move`, `look` | sticks | WASD, mouse | `input.x y`, `input.lookX lookY`, `input.navX navY` in menus |
| `hit` | X | left mouse, J | `press` in talk, `putout` in the minute (hold) |
| `power` | Y | R | `show`, `setdown` |
| `use` | A | E, Enter | `talk climb joke name ok` |
| `step` | B | Space | `letlie` (hold), `leave`, `back` |
| `attend` | LT | right mouse, F | `eyes lean square` (hold) |
| `nell` | RB | Q | |
| `coat` | View | Tab | |
| `pause` | Menu | Esc, P | |

`take(name, within)` is a press, once, for whoever takes it first. `held(name)`. `hold(name, seconds)` is 0 to 1, then `done(name)`. With the setting "tap on, tap
off" these answer the same without a finger staying down, so **use them and never look at a button yourself**. `rebind(action, 'pad' | 'key', code)`;
`catchNext(fn)` for the settings screen; `label(name)` is what to call the button in the player's hand, empty on glass. After any change of mode, presses are
forgotten and nothing but `step` is heard for a fifth of a second.

## 19. The interface

Elements to draw in, from the back: `ui.layer('world' 'hud' 'touch' 'talk' 'minute' 'sheet' 'menu' 'note')`. Size everything in `em`: `--u` is never under 26 px on a
television with a pad, 18 at a desk, 16 on a phone, times the player's setting. The interface reads state and calls `talk.answer`, `talk.next`, menu items and
`input.touch`; it changes nothing else. No marker, no arrow, no objective line, and nothing that says an answer is right. Colour is never the only sign of anything.
It draws the talks, the radio, the street's labels, captions and the last pages for everybody (`ui.draws`). `flow.front`, `ui.move ui.run ui.turn ui.back ui.paper` and `coat.look(card)` are its events.
The page is one `<div id="scn">`; do not style `html` or `body`, because the host puts us inside its own page.

## 20. Saves

`flow.save('label')` or the effect. The game says it kept your place **only after reading it back**. When it could not, `save.failed` carries `why`: `blocked full mismatch`,
and the player is offered `saves.code()`, which `saves.fromCode()` opens on any machine. Six automatic places go round; a damaged one is passed over.
A department with something to remember: `saves.part('fight', { save(), load(o), reset() })`, plain numbers, words and lists only. `reset()` must put it back to a new
game. Nothing is saved during a talk, a fight or a beat: `flow` waits. When the shape changes, raise `SAVE_V` and add the step to `UP` in `core/saves.js`.

## 21. Events

`bus.on(name, fn)`, `bus.emit(name, a, b, c)`. Tell what happened, not what to do about it.

| Event | With |
|---|---|
| `mode`, `layer` | now, was |
| `store.flag`, `store.card` | name, value / id, whether you have it |
| `world.loaded`, `world.lamp` | map / id, level |
| `act.focus`, `act.use` | the thing or null / id |
| `player.climb`, `player.arrived`, `player.land`, `player.step_aside` | ladder / mark / speed, hard, canvas / dx, dz |
| `player.top`, `player.rung`, `player.over`, `player.let_go`, `player.leap`, `player.skid`, `player.sprint`, `player.teeter` | ladder / ladder, sliding / what, height / / / / on / |
| `people.step` | figure, 'walk' or 'run' |
| `talk.begin`, `talk.line`, `talk.choose`, `talk.answer`, `talk.end` | id / line / options / id, verb, card / id |
| `minute.won`, `minute.look`, `minute.in`, `minute.out`, `minute.light`, `minute.named`, `minute.put`, `minute.entered`, `minute.arrive`, `minute.say` | id / 0..1 / / / id, lit / figure, person / card, mark / id / id / who, text, voice |
| `fight.begin`, `fight.sees`, `fight.windup`, `fight.hit`, `fight.struck`, `fight.down`, `fight.end` | id / man, yes / man / man / man / man / id, won |
| `flow.checkpoint`, `flow.step`, `flow.beat`, `flow.beat_end`, `flow.say`, `flow.ask_nell`, `flow.pause` | id / quest, step / id / id / who, text / step / on |
| `sound.cue` | name, options |
| `save.ok`, `save.failed`, `save.loaded` | { slot, label, why } / label |
| `settings.change`, `input.device`, `input.gesture`, `quality.tier`, `quality.scale`, `assets.progress`, `render.lost`, `game.ready`, `game.error` | |

## 22. Test hooks

`window.SCN` in the page, `boot()` from `tests/lib/boot.mjs` in Node: the same object.

| Call | Does |
|---|---|
| `SCN.step(seconds)` | stops the real clock, runs exactly that much, draws once, returns `state()` |
| `SCN.goto('start')`, `SCN.checkpoints()` | any checkpoint, from nothing |
| `SCN.act('use')`, `SCN.act('attend', 2)`, `SCN.act('move', 1.5, 0, 1)` | press, hold, push the stick (right, forward) |
| `SCN.walk('mark', limit, near)` | walks there with the stick, through the real collision. True if he got there |
| `SCN.until('condition', limit)` | runs until it holds |
| `SCN.state()` | everything a player could know, as plain data |
| `SCN.shot({ ui: false, tier: 'high', scale: 1, grain: false, silhouette: true, cam: { at, look, fov } })` | for pictures |
| `SCN.check.reflection()`, `SCN.stats()`, `SCN.errors` | |

Page addresses: `?at=<checkpoint>` `?room=<department>` `?tier=phone|standard|high` `?fresh` (ignore saves) `?manual` (clock stopped) `?seed=7` `?dev` (errors stop the game).

## 23. Dez has no reflection

His root carries `userData.noReflection` and the bit `NO_MIRROR`; `f.hang()` passes both on to whatever he carries. If your code adds to him any other way, call
`layers.bit(root, 'NO_MIRROR')` again. **Every pass that draws a reflection, of any kind, adds itself to `render.reflectors` with `draw(camera, target)`.** The check paints him
magenta, draws every mirror from six sides and counts; then lets him in and counts again, to prove it could have seen him. It runs at every checkpoint. Baked and
screen-space reflections must be made from pictures he is not in. Nobody mentions it, in any line, label or tip.

## 24. Tiers and budgets

`core/quality.js` holds `phone standard high`: what each may draw, and a resolution that goes down when frames are late and up again when they are not. Read
`game.quality.cfg`; listen to `quality.tier`. Budgets are in `tests/budgets.json` and `tests/perf.mjs` measures every checkpoint against them. The page and everything under
`assets/*/boot/` must stay under 3 MB; the whole game under 25. Only html, js, css, json, png, jpg, webp, mp3 and wav are served: the build refuses the rest.
