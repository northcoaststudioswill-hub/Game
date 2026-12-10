> **Frozen copy of greybox v22** (made before the architecture rework; see `../greybox/ARCHITECTURE.md`). The live kit is in `../greybox/`. This copy is kept as it was and is not changed.

# Greybox kit

Greybox is a kit for starting new games: skeleton rigs and procedural animation, movement and physics, input on
keyboard, Xbox controller and touch, shapeshifting and powers, greybox level and city builders, and NPCs. Everything
is grey blocks and joint-and-bone skeletons, so a game can be built and played before any art exists. The folder
itself is a showcase with every module switched on: open `index.html` in a browser.

## Start a new game

    python3 new_game.py my-game          # makes ../games/my-game/ (or --dest somewhere/else)

The new game gets its own copy of the built kit plus three files of its own:

- `greybox.config.js`: which modules it uses (all off to start, leaving the rig, movement, camera and input in an
  empty greybox room), its title, which beast forms the hero can take, and starting values for any tuning number.
- `game.js`: the game's own level pieces and logic, written against `window.greybox.kit`.
- `README.md`: notes for that game.

Because each game keeps its own copy of the kit, later kit work never changes a game; copy the kit files across
again when a game wants an update.

### Modules (switched in `greybox.config.js`)

| Module | What it adds |
| --- | --- |
| yard | The training yard: steps, jump course, crouch gate, lake and swim channel, climbing gym, ziplines, moving platforms, dominoes and bowling pins |
| city | The greybox city east of the yard (doubles the world) |
| cityLife | Traffic lights, cars, the bus and pedestrians (needs city) |
| security | The security Techs with drones, jammers and nets (needs cityLife) |
| mount | The giant flying ocelot to ride |
| dog | The Shiba companion and its ball |
| critters | The spider, eagle and snake living in the level |
| props | Crates, beach balls and the bowling ball |
| physicsToys | The seesaw and the wrecking ball |
| goals | Rings and flags to collect |
| shapeshift | Turning into beasts; `forms` picks which (shiba, spider, rat, snake, eagle, ocelot) |
| shifts | Partial shifts: cat legs, glide wings, gecko grip, balance tail |
| powers | Command powers: snare, vine, root launch, root wall, and each beast form's own |
| shibaTail | The Shiba form's stretchy tail |
| stretch | Stretchy arms and legs: swing, grab and yank, slingshot, spring jump (a power: `power:stretch`) |
| items | Weapons and tools: melee, bow, slingshot, taser, riot shield, rope and hook, flashlight, phone, chain, nunchucks, cable whip |

Always there: the hero rig (530 joints) with all its movement, reactions, ragdoll and emotes, the camera, input on
all three devices, sound, pose mode, the motion trail, the Tune panel and the controls panel. Buttons and hints for
switched-off modules are hidden.

### The hero (`hero` in `greybox.config.js`)

| Setting | Values |
| --- | --- |
| `body` | `'woman'` (1.68 m, the default), `'man'` (1.80 m, broader shoulders, narrower pelvis, heavier joints), `'child'` (1.20 m, bigger head for the body, shorter arms, nimble), `'elder'` (1.65 m, a rounded upper back, slower) |
| `height` | Any height in metres; reach, ledge grabs, step height, the zipline hang and the camera follow it |
| `build` | 0 (slim) to 1 (heavy): joint and bone thickness, shoulder and hip width |
| `movement` | `'nimble'`, `'normal'` or `'heavy'`: speeds and jump (each body has its own default) |
| `colors` | `{ spine, left, right, bone, skull }` |
| `abilities` | `{ shifts: [...], forms: [...], powers: [...] }`: what she starts with. Shifts: legs, wings, grip, tail. Forms: shiba, spider, rat, snake, eagle, ocelot. Powers: snare, vine, launch, wall, beast (the beast forms' Commands). Leave a list out to start with all of it |

All four bodies share one leg chain, so every animation, emote, ragdoll and transformation works for each. From
`game.js`, `kit.unlock('form', 'eagle')` and `kit.lock('power', 'vine')` change what she can do during play (the
buttons follow), and `kit.abilities()` lists what she has.

### The kit API (`window.greybox.kit`, for a game's `game.js`)

| Call | Does |
| --- | --- |
| `box(x, y, z, w, h, d, color, climbable)` | A solid block; x, z are its centre and y its underside, in metres |
| `ramp(x, y, z, w, h, run, dir, color)` | A wedge rising toward `'+x'`, `'-x'`, `'+z'` or `'-z'` |
| `climbBox(x, y, z, w, h, d)` | A green block she can climb |
| `addProp(kind, x, y, z)` | `'crate'`, `'bigcrate'`, `'beachball'` or `'bowlingball'` |
| `building(x0, z0, x1, z1, h, opts)` | A building on a 0.15 m kerb; `opts`: `color`, `parapet`, `pipes: [[face, offset]]` (climbable), `balconies: [faces]`, `roof: [[x, z, 'ac' \| 'vent' \| 'tank' \| 'antenna' \| 'access' \| 'helipad']]`, `door: [face, offset]`, `name` |
| `fireEscape(x, z, face, floors)` | Switchback stairs up a wall from corner x, z on face `'n'`, `'s'`, `'e'` or `'w'` |
| `zipline([x, y, z], [x, y, z])` | A cable to grab and ride from the first point to the second |
| `twoPlayer(on)`, `player2` | A second player: see Two players below |
| `worldFromGrid(world)`, `worldFromImage(src)`, `clearImport()` | Other games' worlds as 3D levels: see Importing below |
| `crew(role, x, z, opts)`, `crewList()` | Scouts and Techs that fight back: see Crew below |
| `door`, `key`, `switch`, `lift`, `breakable`, `water`, `boat` | See Level kit below |
| `pole(x, z, height, y0)`, `bar(x, y, z, length, alongX, posts)`, `ladder(x, z, height, alongX, y0)` | A pole to climb and spin round, a bar to swing on, a ladder |
| `mover(w, h, d, color, (t) => [x, y, z])` | A moving platform following a path in time |
| `car(x, z, alongX, color, truck)`, `tree(x, z)`, `lamp(x, z)`, `bench(x, z, alongX)` | Street pieces (cars are parked and solid) |
| `pedestrians([[x, z], ...], count)` | People walking a looped route of corners; they react to her like the city crowd |
| `securityTech([[x, z], ...])` | A security Tech patrolling a route (sight, drone, jammer, net) |
| `spawnCritter(kind, x, y, z, opts)` | `'spider'` or `'snake'` wandering `opts.home: [x0, x1, z0, z1]`, or `'eagle'` circling `opts.circle: { x, z, r, y }` and landing on `opts.perches` |
| `trigger({ x0, x1, z0, z1, y0, y1 }, onEnter, onLeave, show)` | Call code when the hero enters or leaves an area; `show` outlines it |
| `interior(spec)` | An enterable building: outside walls with doors (they swing open as she comes near) and windows (with ledges outside), storeys with switchback stairs up to the roof, partition walls with doorways, furniture. See the spec list below |
| `apartment(x, z)`, `walkUp(x, z, floors)`, `shop(x, z)`, `subway(x, z, length)` | Ready-made interiors: a lobby and a flat with a fire escape; a walk-up with a stairwell, corridor and rooms on each storey and roof access; a shop with aisles and a back room; street stairs down to a platform with a track trench (it cuts a hole in the floor) |
| `furniture(type, x, y, z, rot)` | table, bed, sofa, counter, shelf, desk, chair, fridge, tub, toilet, crates, bench, pillar (rot 0 or 90); returns its meshes |
| `sound(name, src, opts)`, `sfx(name, k, pos)`, `footstep(pos, weight, pace, paw)`, `impact(pos, speed, mass, material)`, `surface(boxOrArea, kind)`, `surfaceAt(x, y, z)`, `volume(v)` | Positional sound, surfaces and your own audio files: see Sound below |
| `stretch(limb, k)` | Stretch a limb by hand: see Stretch below |
| `quality(tier)`, `renderStats()` | Shadow quality (auto, high, medium, low) and draw-call numbers: see Performance below |
| `save`, `load`, `checkpoint`, `mission`, `startMission`, `dialogue`, `on`, `data` ... | Saves, checkpoints, missions and events: see Save, checkpoints and missions below |
| `item(type, x, y, z, yaw)`, `give(type, draw)`, `take(type)`, `draw(type)`, `held()`, `inventory()`, `itemTypes()`, `defineItem(name, def)`, `onItemUse(fn)` | Weapons and tools: see Items below |
| `attachModel(target, url, opts)`, `swapPiece(target, url, opts)`, `loadModel(url)`, `modelView(v)`, `detachModel(r)`, `onModelDrop(fn)`, `boneMaps` | Real art over the greybox: see Assets below |
| `onUpdate((dt, t) => ...)` | Run code every frame |
| `unlock(kind, name)`, `lock(kind, name)`, `abilities()`, `hero` | Change what she can do (`'shift'`, `'form'`, `'power'`); the hero settings in use |
| `heroPosition()`, `teleport(x, y, z)` | Where the hero is (in any form); move her |
| `toast(text)`, `say(text)` | A message, a speech bubble |
| `THREE`, `scene`, `camera`, `player`, `tune`, `modules`, `config`, `solids`, `nodes` | Everything else |

### Parkour

Movement every game gets (no module to switch on):
- **Ledge hang**: a jump at a ledge above her shoulders catches it by the fingertips (lower ledges she still pulls
  straight up onto). Stick sideways shimmies hand over hand; up or jump pulls up; crouch lets go; back + jump kicks
  away from the wall.
- **Drop-hang**: crouch-walk off an edge with a real drop below and she turns and lowers into a hang on it.
- **Wall-run**: jump at speed alongside a wall taller than her and she runs along it in a long arc for about a second;
  jump kicks off up and away (and keeps the speed); crouch drops off.
- **Kong vault**: sprinting at low cover up to 3.2 m deep she dives over it on both hands (shallower cover is still the
  speed vault). Vaults now work everywhere, not only in the yard.
- **Slide to stand**: hold forward through the end of a slide and she pops up already running, speed kept.
- **Momentum**: at speed she carves turns (a limited turn rate, the speed carries) instead of snapping round; a hard
  reverse still skids. Downhill is faster and uphill slower, and a steep slope pulls her down it. A roll out of a sprint
  keeps the sprint. In the air the stick steers without braking her below the speed she has, so long jumps, launches
  and wall kicks carry.
- **Landings**: a big drop standing still ends in a hero landing, one knee and a fist down; moving, she rolls out of it.
- **Rope hook**: thrown at a wall, it catches the top edge if that is within 4 m, and the pull ends in a ledge hang.
- **Underwater**: diving, she swims where the camera looks, down and up as well. A dive lasts `TUNE.breath` seconds (20)
  before she runs out of air and has to kick for the surface. Q / RB / ROLL underwater is a strong stroke.
- **Poles** (`kit.pole(x, z, height, y0)`): jump at one (or walk into it) to grab on; the stick climbs and spins her round
  it, crouch slides down, jump leaps off away from it.
- **Bars** (`kit.bar(x, y, z, length, alongX, posts)`): jump up to one to catch it; she swings like a pendulum, the stick
  pumps the swing and shuffles along it, jump lets go and flies off with the swing's speed (crouch just drops).
- **Ladders** (`kit.ladder(x, z, height, alongX, y0)`): climbable rails and rungs; walk into one to climb, up and over
  at the top. The showcase yard has a pole and two bars in its south-west corner.

### Level kit: doors, switches, breakables, water

| Call | Does |
| --- | --- |
| `door(x, z, { w, h, y0, alongX, style: 'slide' \| 'gate', lock, auto, id })` | A door (slides aside) or gate (bars rise) that opens as she comes near. `lock: 'red'` needs the red key; `lock: 'switch:gate1'` follows that switch instead. A lamp on it shows red (locked) or green |
| `key(name, x, y, z)` | A key to pick up (a small skeleton item, in her pocket). Carrying it unlocks doors locked with its name for good |
| `switch(x, y, z, { id, on, toggle, yaw, onChange })` | A lever: E pulls it, and so does a hit, a kick, a thrown item or a stretch punch. `toggle: false` springs back after a second. `setSwitch(id, on)` from code; `kit.on('switch', (id, on) => ...)` |
| `lift(x, z, w, d, y0, y1, { switch, speed })` | A platform that rises while its switch is on (with no switch it goes up and down on its own) |
| `breakable(x, y, z, w, h, d, { material: 'wood' \| 'glass' \| 'concrete', strength })` | Breaks into flying chunks from enough force: item swings, kicks, thrown items, arrows, stretch punches, a hard landing on top (she goes through), sprinting into glass, a heavy beast charging it. Concrete takes a lot; glass almost nothing. `kit.on('break', ...)` |
| `water(x0, z0, x1, z1, depth, { current: [vx, vz] })` | A pool or river cut into the floor; a current pushes swimmers and floating props |
| `boat(x, z, w, d, { loop })` | A raft on that water, drifting with its current (a river sends it back to the start at the far end); she can stand on it and ride |

Saves keep levers, unlocked doors and broken walls. New events: `switch`, `unlock`, `break`.

### Two players

A second hero on a second controller, one shared camera. Menu > 2 Players, `kit.twoPlayer(true)` or `players: 2` in
the config. With two controllers the second plays; with one, player one uses keyboard and mouse and the controller is
player two. Player two has her body and moves (run, jump, climb, vault, hang, wall-run, poles, bars, swimming, rolls,
kicks, emotes) in other colours with a "P2" over the head; powers, beast forms and items stay with player one, and a
fall that would ragdoll her knocks player two flat instead. The camera aims between them and pulls back as they
spread out; past 28 m, player two is brought back beside her. `kit.player2` is player two's state.

### Importing other games' worlds

Bring a world built in another HTML/JS game (like the Pocket Lantern cartridges) into greybox as a 3D level.

    node import_game.js path/to/game.html --keys "ArrowRight,z,wait:1500,z*4" --name my-world

It opens the game in a headless browser, presses the keys you give it to get to the world (`key*N` repeats,
`wait:ms` pauses), then takes the world in one of two ways and makes a new greybox game with it baked in (`world.js`,
a grid you can edit by hand), which opens straight from disk:
- **Exact**: if the game defines `window.greyboxWorld()`, it returns the tiles itself:

      window.greyboxWorld = () => ({ grid: ['#####', '#..~#', '#.T.#'], legend: { '#': 'wall', '.': 'grass', '~': 'water', T: 'tree' },
                                    colors: { '#': '#7b8189' }, cell: 2, spawn: [1, 1] });

- **From the picture**: otherwise it reads the largest canvas the game has made (off-screen ones too, like a baked
  map) by colour: blue is water, greens are grass and (dark) trees, browns are paths and sand, greys are walls, very
  dark is nothing. It reads top-down views best; `--canvas screen`, `--crop x,y,w,h` and `--cells N` aim it. Side-on
  screens (title cards, stories) come out as odd fields.

**Booting an import as its own game**: dropping a PNG or JPG onto the page, `kit.bootImport(world)` or
`kit.bootImportImage(picture)` boots the imported world as a separate new game in a cartridge window over the current one
(the same engine opened as `index.html?boot=import`: every module off, nothing from the running game, the world sent
over by message, which works from disk too). The running game and the engine are left exactly as they were; it waits
underneath and carries on when you Close the cartridge (or press Escape). A game's own `game.js` stays out of a booted
import (`if (window.greybox.booted) return;` at its top, as in the template).

Inside a game's own code: `kit.worldFromGrid(world)` builds a grid like the one above (kinds: floor, grass, path, sand, wall,
building, water, tree, bush, rock, object, void; `heights`, `climbable`, `waterDepth` options), `kit.worldFromImage(src)`
reads a picture (a URL, a File or a canvas). Each
call replaces the last; the ground keeps the game's own colours. Event: `import`.

### Save, checkpoints and missions

- **Save** (`kit.save(slot)`, `kit.load(slot)`, `kit.hasSave(slot)`, `kit.clearSave(slot)`; Menu > Save / Load use the
  `manual` slot): where she is and which way she faces, her form, what she carries and holds, what she has unlocked,
  rings and flags found, the last checkpoint, mission progress, and your game's own `kit.data` (any JSON). Kept on the
  device under the game's title.
- **Checkpoints** (`kit.checkpoint(x, y, z, { name, yaw, radius })`): a post with a joint on top that lights amber when
  she touches it. It becomes where she comes back to (R, or falling out of the world) and saves to the `auto` slot
  (`save: { auto: false }` in the config turns that off). `kit.respawn()` sends her back.
- **Missions** (`kit.mission(spec)`, `kit.startMission(id)`, `kit.failMission(reason)`, `kit.missionState(id)`,
  `kit.activeMission()`): steps one after another. An objective panel shows the step (with a count or the time left)
  and a marker points the way to a place.

      kit.mission({ id: 'heist', title: 'The heist', giver: [x, y, z],      // optional: a post that starts it
        onComplete: (kit) => kit.unlock('power', 'stretch'),
        steps: [
          { text: 'Hear the plan', lines: [{ who: 'Radio', text: 'Ready?' }, { who: 'me', text: 'Ready.' }] },
          { text: 'Get to the roof', goal: { reach: [x, y, z], radius: 3 }, time: 60 },   // fails if the time runs out
          { text: 'Take the case', items: [['crowbar', x, y, z]], goal: { pickup: 'crowbar' } },
          { text: 'Deal with security', goal: { knock: 2, tech: true } },               // knock down 2 (Techs only)
          { text: 'Wait for the ride', goal: { wait: 5 } },
          { text: 'Your own rule', goal: { check: (kit, m) => kit.heroPosition().y > 20 } }
        ] });

  Each step may also have `onStart` and `onDone`; the mission `onStart`, `onComplete` and `onFail`.
  `kit.dialogue(lines)` plays lines on their own; `{ who: 'me' }` lines also show as her speech bubble.
- **Events** (`kit.on(name, fn)`): `knock` (a person knocked down), `pickup`, `transform`, `goal`, `checkpoint`, `save`,
  `load`, `missionStart`, `missionStep`, `missionDone`, `missionFail`.
- The showcase has a demo mission: walk up to the blue post at the yard's west side.

### Crew: the people who fight back

The security firm's field crew, built on the pedestrian rig. `kit.crew(role, x, z, { route, item, keys, hp })` adds one
(`route`: corners to patrol; `item`: what they hold, e.g. `'baton'`, needs the items module). `kit.crewList()` reports
them. The showcase has two Scouts with the Techs downtown and in the back alley.

| Role | What they do |
| --- | --- |
| Scout | Fast and light: runs her down, comes in from the side, strikes with a wind-up she can see, throws stones from 6-14 m, hops over low cover when stuck. 3 hits |
| Tech | Watches from a distance with a drone, jammer and net (see Security); once she fights back, a telegraphed taser shot that dazes her. 2 hits |

- **Readable fights**: one of them attacks at a time. Every strike and shot is telegraphed (an arm drawn back, a taser
  raised): dodge it (lock on and Q), block it with a raised shield or guard, or take the knock. A Scout can knock a
  melee item out of her guard.
- **Hits on them**: each hit staggers them until the last, which puts them down for good; a heavy hit counts twice. Hit
  hard, they drop what they hold; her aimed stretch yank takes it straight into her hand.
- **Alert and search**: something no person should do (a beast form, a power, a partial shift), or her hitting one of
  them, puts them on alert ("!" over the head) and they radio everyone within 35 m. Out of sight for 4 s, they search
  where she was last seen ("?"), then calm down and go back to their rounds.
- **The level**: they open unlocked doors (and locked ones they hold the key to, `keys: ['red']`), pull the lever of a
  gate between them and her, head for a doorway when a wall is in the way, and hop over low cover.
- Event: `crewDown` (role).

### Fighting moves

- **Lock-on** (middle mouse or Caps Lock, d-pad up with someone near, LOCK): she squares up to the nearest person,
  creature or drone ahead (security staff first), strafes round them with the stick, hips turning to the step while
  the chest stays on them, and the camera eases round to keep both in view. Again: the next one, or let go.
- **Dodge** (locked, Q / RB / ROLL + a direction): a quick sidestep; knocks miss her for a third of a second.
- **Lunge** (locked, F / X / USE from 2 to 5 m): she closes in fast and strikes, a kick or a swing of what she holds.
- **Breakfall** (knocked back, Q or jump): the stagger turns into a roll and she is straight back up.

### Stretch (module `stretch`, ability `power:stretch`)

Her arms and legs stretch like a rubber superhero's. The skeleton itself stretches: each joint's offset and its bone
grow, and a long reach threads extra joints along the limb, so it stays a skeleton. Swings, grabs and the slingshot work
with empty hands (an item in hand keeps its own controls).

| Move | Keyboard | Controller | Touch |
| --- | --- | --- | --- |
| Swing: an arm shoots to a high point ahead; F again lets go, jump lets go with a boost | F / left click in the air | X in the air | USE |
| Stretch punch: the nearest person or thing 2.5-16 m ahead is knocked away (an item is yanked into her hand instead; close up it stays a kick) | F | X | USE |
| Wrap and bind: keep F held as the punch lands; the arm coils round them and holds them 4 s (F again reels them in) | hold F | hold X | hold USE |
| Aimed: grab and yank what the crosshair is on, or swing from the wall it is on; still aiming when it arrives: fling it | hold right mouse + F | hold LT + X | hold AIM + USE |
| Slingshot: both hands plant ahead, she pulls back, then launches (F again fires early) | C + F | B + X | CROUCH + USE |
| Spring legs: a much higher crouch jump | C, then Space | B, then A | CROUCH, then JUMP |
| Wall-crawl: jump at any wall; stretching hands reach up it for holds (faster than climbing) | Space into a wall | A into a wall | JUMP into a wall |
| Stilts: legs three times as long, a longer stride, stepping up onto cars and walls up to about 1.9 m | ` (toggle) | right stick click | Stilts (menu) |
| Stretchy catch: falling hard, her legs reach down for the ground and soak up the landing | (automatic) | | |

Launches and swing releases keep their speed: steering in the air is gentle for a moment afterwards. In a new game:
`modules: { stretch: true }`, then `kit.unlock('power', 'stretch')` when she earns it (or list it in `hero.abilities`).
`kit.stretch('armL' | 'armR' | 'legL' | 'legR', k)` stretches a limb by hand (`1` is rest), for cutscenes or your own moves.

### Items: weapons and tools (module `items`)

Items are skeletons too: a few joints and bones each, with **grips** her hands lock onto, **sockets** where hits land and
shots leave (tip, muzzle, nock), and **moving joints** where they bend. Her arms reach for the grips (a small
reach solver on shoulder and elbow, the wrist turning the item to point where the pose or the aim wants), so every
item is held, swung and aimed by her own rig. Art goes on later by joint names, like characters.

| Item | Kind | What it does |
| --- | --- | --- |
| `baton` | melee | Telescopes open when drawn, closes in the holster |
| `bat`, `crowbar`, `pipe` | melee | Two-handed holds; heavier swings slower and hits harder (crowbar 1.6 kg, pipe 2.2 kg) |
| `bow` (compound), `slingshot` | bow | Held in the left hand; aiming draws the string to her right hand and flexes the limbs; draw sets the speed |
| `taser` | gun | Prongs on wires: drops a person, stuns a creature, blinds a Tech for a few seconds; 2 s to reload |
| `shield` (riot) | shield | Guard blocks knocks from the front and the security net; use is a shield bash |
| `rope` (and hook) | rope | Throw the hook: it catches a wall or ledge and pulls her up, or snags something and yanks it to her |
| `flashlight` | light | A real beam; in a Tech's face it blinds them for a moment |
| `phone` | phone | Raise to frame, use to take a photo (`onItemUse` gets what was in frame) |
| `chain`, `nunchucks`, `whip` (cable) | chain | Links on physics that swing and whip; guarding whirls them overhead; the whip aimed yanks its target |

- **Use** (F, left click, X, USE): melee swings run a three-hit combo (forehand, backhand, overhead); from guard it is a
  heavy overhead strike. A swing that meets a wall stops dead with a clang. Hits knock people down, push props by their
  weight, topple pins, break drones and send creatures flying.
- **Aim / guard** (hold right mouse, LT, AIM): the camera comes over her right shoulder with a crosshair and she turns
  to the aim. Guarding slows her steps.
- **Throw** (T, RB while aiming, the Throw button): the item flies at the aim and hits what it meets, then lies where it
  lands to be picked up again.
- **Holsters**: one item in hand; long items cross on her back (two), short ones hang at her hips (two), the phone goes
  in a pocket. Tab / d-pad right / ITEM cycles through them and empty hands. Climbing, swimming, riding or carrying
  puts the held item away until her hands are free. Thrown hard enough, she loses her grip.
- **Changing shape** drops everything in a pile; coming back as herself near it, she gathers it up.
- **Config**: `items: { start: ['baton', 'phone'], world: [['bat', 2, 0, 4], ...] }` in `greybox.config.js`. In code:
  `kit.item('bow', x, y, z)` places one, `kit.give('taser')` hands it to her, `kit.onItemUse((e) => ...)` hears every
  use (`{ item, action, hits }`; actions: light, heavy, bash, fire, throw, yank, photo, on, off, pickup).
- **New items**: `kit.defineItem('umbrella', { kind: 'melee', mass: 0.8, joints: [['grip', null, [0, 0, 0], 0.014], ['tip', 'grip', [0, 0, 0.8], 0.02]], tip: 'tip' })`.
  Joints are `[name, parent, [x, y, z], radius]` in the hand's frame with the grip at the origin: +z runs out of the
  thumb side of her fist, +y back toward her elbow. `aim` and `up` name the axes that point at the target and stay
  upright; `grip2` is a joint for the other hand; `holster` is back, hip or pocket.

### Sound

Synthesised in the browser, so the kit ships no audio files; any sound can be swapped for a game's own recordings.
- **Positional**: sounds come from where they happen. Louder near, panned left and right from the camera, and muffled
  when a wall is between them and the camera or when one side is indoors and the other out. Far-off sounds (over
  90 m) are skipped.
- **Surfaces**: footsteps, landings and skids change with what is underfoot: concrete, wood, metal, grass, gravel,
  water. City pieces get theirs when built (fire escapes, cars and containers are metal; benches, planks, crates and
  furniture are wood; the park is grass; the building site is gravel). Set others with `kit.surface(kit.box(...), 'metal')`
  or a floor area with `kit.surface({ x0, z0, x1, z1 }, 'grass')`.
- **Weight**: everything heavier sounds lower and louder. A Shiba patters, the ocelot shakes the ground, a hard fall
  lands with a thump, the bowling ball booms where a beach ball pings. She hits the floor audibly when ragdolled.
- **Your own files**: `sounds: { 'step:grass': ['sounds/grass1.ogg', 'sounds/grass2.ogg'], bonk: 'sounds/bonk.wav' }`
  in `greybox.config.js`, or `kit.sound(name, urlOrArrayBuffer, { volume, vary })`. Several files for one name play at
  random, with a small pitch variation (`vary`, default 0.06). Names: any sound name (`bonk`, `honk`, `bark`, `whoosh`,
  `clang` ...), and for the body `step`, `paw`, `land`, `impact`, `scrape`, each also by surface or material
  (`step:metal`, `paw:grass`, `land:wood`, `impact:metal`, `scrape:gravel`). The most specific one loaded wins, otherwise the
  synth plays. Files only load when the folder is served (`python3 -m http.server`).
- **In code**: `kit.sfx(name, loudness, pos)`, `kit.footstep(pos, weight, pace, paw)`, `kit.impact(pos, speed, mass, material)`,
  `kit.surfaceAt(x, y, z)`, `kit.volume(0..1)`. Weight is in hero units (an adult is 1).

### Performance and quality

The kit draws the scene in a few hundred draw calls instead of thousands, without changing the picture:
- **Instancing**: meshes sharing a geometry and material (every joint ball and bone of every skeleton, lamp posts,
  wheels) are drawn as one instanced batch per pair.
- **Static merging**: meshes near the top of the scene that stay still for a second (blocks, buildings, street pieces)
  are merged into one mesh per material per 48 m cell. If one later moves, changes material or hides, it leaves its
  cell for good and the cell is rebuilt.
- The originals stay in the scene on a layer the camera doesn't draw, so game code keeps moving, hiding, swapping and
  raycasting them as usual. Transparent, skinned and multi-material meshes are drawn normally. Mark a mesh
  `userData.noBatch = true` to keep it out, or `userData.dynamic = true` (on it or its parent) to instance it but
  never merge it.
- Hidden top-level objects (parked creatures, unused forms) skip matrix updates; asking for a world position still
  gives a fresh one.

**Quality** (Menu > Quality, `quality` in `greybox.config.js`, or `kit.quality('medium')`): `auto`, `high`, `medium`,
`low`. Only shadows change: map size (2048 / 1024 / 512), softness and reach. `auto` picks from the device (phones get
medium or low) and steps down a tier if the frame rate stays under 50 for four seconds. The choice is saved on the
device. `kit.renderStats()` reports draw calls, triangles, batches and merged meshes. `batching: false` in the config
turns batching off, for comparing.

### Assets: real art over the greybox

The skeletons stay in charge; a model only rides on them, so every move, emote, reaction, ragdoll and transformation
keeps working with art on. Collision stays the grey boxes'. Models are glTF binary files (`.glb`), the format Blender,
Mixamo and most stores export.

- **Characters** (`kit.attachModel(target, url, { boneMap, scale, rotate, offset })`): a rigged model driven by a greybox
  skeleton. `target` is `'hero'`, `'form:shiba'` (any beast form: shiba, spider, rat, snake, eagle, ocelot),
  `'critter:<id>'`, `'dog'` or `'mount'`. `boneMap` pairs the model's bone names with greybox joint names
  (`{ Hips: 'pelvis', LeftArm: 'shoulderL', ... }`; turn on Joint names, J, to see them), or names a ready-made map:
  `'mixamo'` covers Mixamo models (also `mixamorig:` names) down to the fingers. Bones left out keep their bind pose.
  The model is sized to the skeleton's height (`scale` overrides it); `rotate` (degrees) turns a model that faces
  the wrong way, and `offset: [x, y, z]` shifts it. A T-posed model is fine: each bone is lined up with its joint at rest.
- **Props, furniture, buildings and pieces** (`kit.swapPiece(target, url, { fit, stretch, rotate, scale })`): a model in
  place of grey meshes, fitted into their box and standing on its base. `target` is a prop from `addProp`, a `box`, the
  meshes `furniture` returns, an interior (the model is the outside; walking in shows the grey rooms), or a city piece by
  name (`'building:Office tower'`; `greybox.city.pieces` lists them). `stretch: true` fills the box on every axis;
  `fit: false` keeps the model's own size.
- **View** (0, or the View button once a model is on): model / skeleton / both, to check a match.
- **From the config**: `assets: { hero, forms: { shiba: ... }, dog, mount, pieces: [{ target, url }] }` in
  `greybox.config.js` loads them at start (the same options as above, plus `url`).
- **Drop a `.glb` onto the page** to try it on the hero (with the config's hero options, or the Mixamo map), or handle
  drops yourself with `kit.onModelDrop((file) => kit.attachModel('form:eagle', file, {...}))`.

Browsers won't fetch files for a page opened straight from disk. Serve the game's folder (`python3 -m http.server`
in it, then open http://localhost:8000) or drop the files onto the page. `examples/` has a test character with Mixamo
names and a crate to try: `kit.attachModel('hero', 'examples/test-person.glb', { boneMap: 'mixamo' })`.

### Interiors (`kit.interior(spec)`)

Positions are world metres; faces are `'n'` (+z), `'s'` (-z), `'e'` (+x), `'w'` (-x); `at` is measured along a face
from its west or south end.

| Field | Meaning |
| --- | --- |
| `x0, z0, x1, z1` | Footprint |
| `y`, `floors`, `floorH` | Base height (default 0), storeys (default 1), storey height (default 3.2 m) |
| `doors: [[face, at, width]]` | Ground-floor doorways to the outside |
| `windows: [[face, at, floor, width]]` | Window openings (sill 0.9 m, 1.2 m tall); leave `floor` out for every storey. `ledges: true` adds a ledge outside under each |
| `openings: [[face, at, width, sill, height, floor]]` | Any other hole in an outside wall |
| `stairs: [x0, z0, x1, z1]` | A stairwell (at least 2.4 x 5 m): switchback stairs up every storey and onto the roof. Landings are 1.2 m at each end and flights arrive at alternate ends, so put doorways at the landings |
| `walls: [[ax, az, bx, bz, floor, [doorAt...]]]` | Partition walls with 1 m doorways |
| `furniture: [[type, x, z, floor, rot]]` | Furniture, as `kit.furniture` |
| `roof`, `parapet`, `swingDoors`, `color` | No roof slab with `false`; roof wall height; open doorways with `false`; wall colour |

Inside, the camera comes in to at most 4.2 m and cuts away: walls between it and her fade, and everything on the
storeys above her is hidden.

### Working on the kit itself

The code lives in `src/`, one file per system, joined in the order listed in `src/ORDER`. After editing, run
`python3 build.py` to rebuild `greybox.js` (games and the showcase load the built file). Every module shares one
closure, so files later in the order can use anything defined earlier, and functions can be used from anywhere.

| File | System |
| --- | --- |
| `01-tuning.js` | Kit config (`MOD`, `CFG`), the hero bodies (`BODIES`, `HERO`, abilities) and `TUNE` |
| `03-level.js`, `05-level-collision.js` | Level building blocks, the yard, collision helpers |
| `04-city.js` | The city builder and layout |
| `06-skeleton.js` | The hero rig (`J(...)` joint list) |
| `07-input.js`, `08-sound.js` | Input on all devices, hints, the Tune panel; synthesised sound |
| `09-player.js`, `10-reactions.js` | Movement, collision, climbing, jumps; flinches, stumbles, wall catches, get-ups |
| `11-pose.js`, `12-ragdoll.js` | Procedural animation and emotes; the ragdoll and shoulder rhythm |
| `13-motion-trail.js`, `14-partial-shifts.js`, `15-joint-labels.js` | Motion trail, partial shifts, joint labels |
| `16-mount.js`, `17-dog.js`, `18-props.js`, `19-creatures.js` | The ocelot, the Shiba, props and topplers, the critter system |
| `20-shapeshifting.js`, `21-shiba-tail.js`, `26-transform.js` | Beast forms, the stretchy tail, the transformation |
| `22-weight.js`, `23-city-life.js`, `24-powers.js`, `25-security.js` | Body weight, seesaw, wrecking ball; traffic and pedestrians; powers; security |
| `27`-`32` | Pose mode, goals, camera, play-as, moving platforms, the controls panel |
| `33-interiors.js` | Interiors: walls with openings, stairs, slabs, doors, furniture, the cutaway, floor pits and the presets |
| `33-kit-blocks.js`, `34-loop.js` | The kit's placeable building blocks; the main loop and the kit API |

### Tests

`tests/` runs the kit in a headless browser: 95 checks of movement, parkour, momentum, fighting moves, swimming and climbing, saves and missions, the level kit, the crew, importing, two players, forms, powers, security, the template game and its
four bodies, interiors, model swapping, items, batching, sound and stretch. The game is stepped at a fixed 60 fps without drawing
(`greybox.test.step`), so the results don't depend on the machine.

    cd tests && npm install && npx playwright install chromium   # once
    node tests/run.js                                             # everything (about 2 minutes)
    node tests/run.js items sound                                 # only specs whose file name contains a word

**The play bot**: `node tests/bot.js [minutes] [seed]` plays the showcase on a virtual Xbox controller (a fake
gamepad in the page), touring the yard, the lake, the item rack, the city crew, beast forms, partial shifts, stretch
moves, the parkour pieces, the demo mission and saves, then playing freely. It reports page errors, positions that go
wrong (not a number, far out of the world, absurd speeds), clipping into solids, sinking below the floor, and being stuck
in one state too long, with screenshots every two minutes and `tests/shots/bot_report.json`. Fifteen minutes of game time
takes about four minutes.

Add a spec as `tests/specs/NN-name.js` exporting `{ tests: [{ name, game, config, run: async (t) => ... }] }`:
`game: true` runs it in a fresh template game, `config` is merged into `greybox.config.js`, and `t` has `ev`, `step(seconds)`,
`frames(n)`, `key(code)`, `hold(codes, seconds)`, `ok(cond, msg)`, `near(a, b, tol, msg)` and `shot(name)`. In a page,
`greybox.test.hold()` stops the real-time loop and `greybox.test.step(n, { dt, render })` advances it.
## The showcase

Press **H** (keyboard), **View** (Xbox) or the **Controls** button for the full list in the game.

| On foot | Keyboard + mouse | Xbox controller | Touch |
| --- | --- | --- | --- |
| Move | WASD / arrows | Left stick | Left thumb (stick appears where you touch) |
| Look | Drag, wheel to zoom | Right stick | Right thumb drag |
| Jump / wall jump | Space | A | JUMP |
| Walk / jog | Z toggles | Tilt the stick a little | Push the stick a little |
| Sprint (builds speed for a couple of seconds) | Shift | RT | SPRINT (toggle) |
| Double jump | Space again in the air | A again | JUMP again |
| High jump | Crouch, then jump | B, then A | CROUCH, then JUMP |
| Kick | F, or Q standing still | RB standing still | ROLL standing still |
| Go limp (ragdoll); jump to get up sooner | X | Click the left stick | Flop |
| Transform into the next beast | N | Hold LB | Transform |
| Back to human | U | Keep transforming | Keep transforming |
| Crouch, or slide while sprinting | C | B | CROUCH |
| Roll (front flip in the air) | Q | RB | ROLL |
| Emotes | 1-9 | D-pad, right stick click for more | Emote |
| Ride the ocelot / pet the dog / get off | E | X | RIDE / PET |
| Throw the ball (again: back to your hand) | T | LT | Throw ball |
| Pose mode | P | Hold View | Pose mode |
| Command (roots / call the ocelot) | G | Tap LB | Call ocelot |
| Dog trick (next one each press) | V | Y | Dog trick |
| Sound on / off | M | - | Sound |
| Joint names | J | - | Joint names |
| Controls | H | Tap View | Controls |
| Play as the next character | K | Tap Menu | Play as |
| Reset | R | Hold Menu | Reset |

**Moving like a person:**

- **Gaits:** walking has short steps and loose arms; jogging; running; a full sprint leans in with high knees and
  pumping arms, and keeps getting faster for a couple of seconds. You lean into turns, forward as you speed up and
  back as you slow down. Reverse at full speed and you skid to a stop before turning round.
- **Jumps:** a standing jump, a running jump with a stride in the air, a sprinting long jump (legs keep running in the
  air, then reach forward for the landing), a higher jump from a crouch, and a double jump with a tuck. Fall for a long
  time and you flail. Land hard while moving and you roll out of it; land very hard standing still and you go down.
- **Vaulting:** run at anything 0.35 to 1.25 m high and up to 1.6 m thick and you vault over it, hand on top, legs
  swung to the side. There is a vault lane of three low walls just east of the start.
- **Walls:** walk into a wall and you put your hands on it (the same when pushing a crate). Jog into one and you
  stagger back, hands to your face. Sprint into one and you go down as a ragdoll (below). A fast crate or ball, or a
  galloping ocelot, does the same.
- **Ragdoll:** being knocked flat, a big fall, or Flop (X) turns the skeleton into a ragdoll: twenty point masses at
  the main joints, held together at bone length and braced across the chest and hips, tumbling under gravity and
  bouncing off the floor, walls, ramps and crates. All 77 joints follow. When it comes to rest you get up the way
  you landed: on your back you sit up and stand; face down you push up onto your knees, step a foot forward and stand.
  Land limp in the lake and you just start swimming.
- **Looking around:** the head turns to whatever is nearby and worth a look (the dog, the ocelot, a creature,
  something rolling past), otherwise toward where the camera looks.
- **Ledges:** stand still at the edge of a drop and you wobble, arms windmilling.
- **After a long sprint:** stop and you catch your breath, hands on knees.

**More moves:** roll, sprint-slide (fits under the crouch gate), wall jump off any wall you touch in the air,
a front flip, a squash on hard landings that briefly slows you, arms out for balance on narrow beams and posts,
and the head turning toward where the camera looks.

**Emotes:** 1 wave, 2 cheer, 3 sit cross-legged, 4 dance, 5 point, 6 bow, 7 lie down, 8 T-pose (every joint at zero,
for checking the rig), 9 my pose (whatever you saved in pose mode). Moving ends one. Stand still for 8 seconds and the skeleton fidgets: stretches, looks at its
hand or shrugs.

## Shapeshifting

The hero can turn into each of the beasts and back: **N** (hold **LB** on Xbox, **Transform** on touch) steps
through Shiba, giant spider, rat, snake, eagle, giant flying ocelot and back to human; **U** goes straight back.

| Form | Joints | Moves like | Q / RB / ROLL |
| --- | --- | --- | --- |
| Shiba | 72 | Trots and gallops, jumps, swims; sits when you stop; stretchy tail (below) | Bark (big tail: whip) |
| Giant spider | 65 | Walks up any wall it meets | Rear up |
| Rat | 81 | Small and quick, swims; sits when you stop | Squeak |
| Snake | 34 | Slithers and swims | Strike (C coils up) |
| Eagle | 76 | Hops, jump again to fly, hold jump to climb, C to dive | Screech |
| Giant flying ocelot | 121 | Gallops, flies and swims, like the mount | Roar |

**The change itself** takes 0.6 s and is meant to look physical, not magical: the skeleton reshapes in place. The
bones stay connected the whole time and stretch, shrink and bend into the new shape, with joints cracking as they lock
in and a slight tremor while they move. New joints grow out of the nearest old one; old ones with no match are absorbed.
Joints are matched by body part: heads to heads, arms to front legs or wings, legs to legs, spines and tails to spines
and tails, left to left and right to right, then to the nearest joint in the same place on the body. Changing never stops you: during the change you keep your speed and can steer, jump and land, with the old
body's abilities blending into the new one's (speed, jump height, size, and how much the wings already catch the air;
hold jump to slow a fall when changing into or out of a flier). The form you change into keeps your speed and what you were doing: change into the eagle in mid-air
and you are flying; change back to human high up and you fall.

## Tune panel and phone layout

- **Tune** (Menu, then Tune on a phone): live sliders, saved on this device.
  - **Movement:** jog and sprint speeds, jump strength, cat legs' extra jump, glide sink and forward speed, tail-hang
    pump, how often she trips sprinting down steps, and how fast a walker must be going to shove her.
  - **City:** driver reaction time, car speed, the number of cars (0-10) and pedestrians (0-40), and how fast she must
    be going to knock someone over.
  - **Copy values** puts them on the clipboard as JSON to send back for the defaults. **Reset all** restores them.
- **Phone:** the tool buttons fold into a **Menu**, with Transform, Shift and Throw / Tail kept on screen; the thumb
  pad dims while the menu is open. A **COMMAND** button sits beside ROLL for every power (snare, vine, launch, wall,
  and each beast's Command).

## Movement studies

Moves taken from reference: a cartoon walk-and-jump sheet, a puppy run cycle, a long-exposure photo of a fan dancer,
Marey's chronophotographs of a jump, and two druid illustrations.

- **Motion trail** (B, or the Trail button): a multiple exposure like Marey's photographs. Fading copies of whoever you
  are playing (her, a beast form, the Shiba, a creature, the ocelot) every 0.09 s, so a jump, a gallop or a dance reads
  as one picture. Good for checking animation.
- **Arm-swing jump:** crouch and stand still and her arms swing back, loaded. A crouch jump drives the arms up through
  take-off, holds them overhead at the top with the legs tucked, then swings them forward and reaches the feet out
  to land. Standing jumps swing the arms up too, and she makes fists in the air.
- **Spine-driven gallop:** the Shiba, the rat and the ocelot forms bunch up with all four feet under them, then stretch
  fully out, with the neck countering and the tail and ears lagging behind. Legs reach further at a gallop.
- **New emotes** (Emote button / right stick click cycles through them): **Fan dance** (wide open, one arm overhead,
  a hand behind the head, turning), **Lounge** (leaning back on one elbow, a hand behind the head, one knee up),
  **Command** (one arm thrust out, palm open, fingers clawed and spread, the body twisting into it). Calling the
  ocelot plays the Command gesture.

## Security (the first threat)

The world is modern, with roles inspired by tabletop RPG classes. A private security firm quietly hunts
shapeshifters, and its first crew role is the **Tech** (the "wizard"). Two of them patrol Downtown and the park, in
teal with a tablet.

- **Spotting her:** within about 28 m and in clear view, a Tech notices anything a person shouldn't be able to do:
  a beast form, a transformation, a partial shift, a glide or tail hang, or a power. They then work from 11-19 m away,
  keeping her in sight, and the info panel shows *Security: on you*.
- **Drone:** a small four-rotor frame that hovers over her as a second pair of eyes. If it tracks her for 4 s while
  she is on the ground in human form with nobody else close, it drops a **capture net**. Mash jump, roll, kick or
  crouch to rip free, or use Command to tear it with roots (unless jammed).
- **Jammer:** a puck thrown at her that blocks powers, partial shifts and transformations inside a 6 m ring for 5 s.
  They never jam or net with three or more bystanders nearby.
- **Losing them:** stay out of sight of the Tech and the drone for 6 s and they go and search where she was last seen,
  then give up. Change form while unseen and they don't recognise her until she does something strange again. The
  park trees, buildings and root walls all block sight.
- **Fighting back:** every hold and knock works on a Tech, and her kick (F) knocks people down. The drone breaks if
  it is snared, vine-yanked, webbed, grabbed by the eagle and dropped, kicked when low, or hit by a thrown crate or
  ball or the wrecking ball. A new one launches 12 s later.

## Druid powers

**Command** (G, tap LB, or the Command button) is context-sensitive, and she makes her calling gesture each time. Roots
are drawn like everything else, as chains of joints and bones, with no glow.

| What you are doing | What happens | Recharge |
| --- | --- | --- |
| Facing something within 14 m | **Root snare:** roots burst from the ground and wrap it. A creature, a pedestrian, a car or a crate is held where it is for 4 s. Cars honk, and people struggle and then run | 3 s |
| In the air | **Vine:** a vine shoots from her right hand. Something to grab in front (a person, a creature, a crate or ball) is yanked to her; otherwise it hooks the nearest wall or ledge ahead and pulls her to it like a grapple, popping her up at the end to grab the edge | 1.5 s |
| Sprinting | **Root wall:** a thicket of roots erupts across her path about 3 m ahead (4.6 m wide, 2.5 m tall) for 7 s. It blocks people, beasts and cars (traffic stops for it), and you can climb it | 6 s |
| Crouching | **Root launch:** a thick root punches up under her and throws her about 5 m up, onto awnings and low roofs | 4 s |
| Nothing in front of you | Calls the ocelot, as before | - |

The info panel shows when each is ready.

**In beast form, Command uses the beast's own body.** The recharge shows in the info panel.

| Form | Command |
| --- | --- |
| Shiba | The stretchy tail, the same as T |
| Giant spider | **Web:** wraps whatever it faces in a silk cocoon for 5 s (people, creatures, crates, even cars). With nothing in front, a silk line zips it to the wall or ledge ahead |
| Eagle | **Dive and grab:** swoops on a person, a small creature or a crate or ball below and ahead, and carries it in its talons. Command again drops it |
| Giant flying ocelot | **Pounce:** a huge leap onto whatever it faces (or 9 m ahead) that bowls over everything where it lands and stops cars |
| Rat | **Squeeze:** for 3 s it flattens, runs half as fast again and slips through fences, rails, posts and other thin gaps |
| Snake | **Constrict:** lunges at something within 6 m, coils round it and holds it for 4 s |

## Reactions and hits

- **Flinch:** when something is about to hit her, she throws her forearms up in front of her face, turns her head and
  shoulders away and dips. That covers a car in her lane, the wrecking ball, a thrown crate or ball, the galloping
  ocelot and the spider at a run. It layers over whatever she is doing, so it never stops her.
- **Stumbles:**
  - **Shoves:** someone walking into her (harder if they are running from a beast) or the dog barging past.
  - **Trips:** about one time in three when she sprints down steps.
  - **Edges:** landing right on the lip of a drop, she windmills her arms. The balance tail stops this.
- **Wall catch:** when a hit would throw her into a wall within about 1.5 m, she gets her hands up and braces on it,
  elbows giving, face turned aside, then pushes off, instead of going limp. Cars, the wrecking ball and heavy knocks
  all use it.
- **Get-ups** vary with how she landed and how hard:
  - the push-up from her front and the sit-up from her back, as before
  - rolling up to her knees and stepping up
  - a kip-up off her back after a fast fall
  - after a big hit, a dazed moment with a hand to her head before she can move

## Partial shifts

Part of her changes without a full transformation. It is meant to look physical, for a modern setting: bones
lengthen and grow out and joints crack into place, with no glow. Shifts combine, and they stay on until you switch
them off (R resets them).

| Shift | Keyboard | Xbox | Touch | What it does |
| --- | --- | --- | --- | --- |
| Cat legs | L | Hold Y to step through | Shift | Longer feet, standing on her toes: jumps about twice as high, sprints 22% faster, lands big drops softly |
| Glide wings | O | Hold Y | Shift | Four long finger bones grow from each hand. Hold jump while falling to glide: about 1 m down for every 4 m forward, steer with the stick |
| Gecko grip | I | Hold Y | Shift | Fingertips and toes swell into pads: walk into any wall (not only green ones) to climb it |
| Balance tail | Y | Hold Y | Shift | Nine vertebrae grow from the base of her spine. She runs rails and ledges without falling off (it keeps her on the centre line unless she steers off), pivots at a sprint instead of skidding, never teeters at an edge, and in the air **C** hooks it over a bar or the edge of anything overhead to hang upside down: push the stick along the swing to pump, jump to flip off, C to drop |

Holding Y on a controller, or tapping Shift on touch, steps through: cat legs, wings, grip, tail, all four, none.
The park playground has a bar frame for tail hanging; awnings, the bus stop, balconies and tree canopies work too.
Tapping Y is still the dog trick. Try gliding from the office tower roof across Middle Street into the park.

## The Shiba's stretchy tail

In Shiba form the hero's tail stretches like rubber, out to about 11 m (16 m when big).

| Action | Keyboard | Xbox | Touch |
| --- | --- | --- | --- |
| Shoot the tail: grab what you face | T | LT | Tail |
| Jump, then shoot: hook a wall, tower or beam and swing | Space, then T | A, then LT | JUMP, then Tail |
| Throw what you hold / let go of the hook | T again | LT again | Tail again |
| Squeeze what you hold | C | B | SQUEEZE |
| Reel yourself up while hooked | Hold Space | Hold A | Hold JUMP |
| Pump the swing | WASD | Left stick | Left thumb |
| Big tail on / off | E | X | BIG TAIL |
| Big tail: whip round in a full circle | Q | RB | ROLL |
| Big tail: slam the ground (shockwave) | C | B | SQUEEZE |

- **Grab:** crates, beach balls, the bowling ball and creatures get reeled in and held over your back. Throws go
  where the camera faces; heavy things fly less far, and slow you down while you carry them.
- **Weight:** the normal tail lifts up to 1.5 (a crate, a ball, the snake, the eagle). Anything heavier gets yanked
  toward you while you get yanked toward it ("Too heavy!"). The big tail lifts anything: big crates, the spider.
- **Squeeze:** crates crunch and beach balls pop into pieces, and come back after six seconds. The bowling ball is
  too hard. Creatures squirm and complain, and wriggle free on the third squeeze.
- **Hook and swing:** in the air the tail looks for something solid up ahead and hooks it, pulling a little tighter
  as it bites. You then swing on it like a pendulum; the wrecking ball's beam is a good one.
- **Big tail:** a huge curl over the side of your back (the camera steps back to see past it). Q whips it round in
  a full circle and sends everything in reach flying; C slams it down in front and the shockwave throws things up
  and knocks over pins and dominoes. A moving tail knocks pins and dominoes over too.

## Weight and bumping

- **Bodies bump by mass:** the skeleton, the Shiba, the ocelot, the creatures and the hero's beast forms all push each
  other apart, and the lighter one gets shoved more. Run hard into something heavy (the spider, the ocelot) and you
  stagger; get hit hard by it and you go down. Small creatures hit by big ones get bowled into the air.
- **Seesaw** (north-east of the start, x 13-19, z 19): a plank on a pivot that tips by the weight on each end. Stand on
  the low end and land something heavy on the high end (drop a big crate, or land on it as the ocelot) to get
  catapulted off.
- **Wrecking ball** (south of the start): a 1.6 m iron ball on an 8.4 m chain between two posts, swinging forever.
  It knocks the skeleton into a ragdoll and sends everything else flying; heavier things fly less far.

## Things to push, kick and throw

- **Crates:** walk into one to push it, jump to climb onto it. Crates stack, block each other, float, and shove the
  next crate along. There is a pyramid north of the start and loose crates beside the spawn. The two big crates in the
  south-west are five times heavier: hard to push on foot, easy for the ocelot.
- **Carry:** press ride / pet (E / X / PICK UP) next to a small crate or a ball to pick it up; press it again to put it
  down, or press throw (T / LT / Throw ball) to throw it.
- **Beach balls:** run into one to kick it. They bounce and float.
- **Bowling lane** (south-east, past the elevator): pick up the heavy ball and throw it down the lane. Pins knock each
  other over; after a few seconds you get the count (or "Strike!") and the lane resets.
- **Domino run** (south-west): knock the first one and the run follows its curve. It resets once it has all fallen.
- **Trampoline** (north-west): anything that lands on it goes up about 5 m. The platform beside it has a flag.

## Creatures

| Creature | Joints | Where | What it does |
| --- | --- | --- | --- |
| Giant spider | 65 | South-west | Wanders, walks up any wall it meets, rears up and then runs if you get close |
| Eagle | 76 | Overhead | Circles 26 m up, then lands on a tower, the sky ledge or the top of the giant steps, preens and screeches; flies off if you come near |
| Snake | 34 | By the swim channel | Slithers, swims, coils up to rest; rears and hisses if you get close |

**Play as** (K / tap Menu / Play as) steps through the skeleton, the Shiba, the spider, the eagle and the snake.
The camera follows whoever you are, and any of them can collect rings and flags.

| As a creature | Keyboard | Xbox controller | Touch |
| --- | --- | --- | --- |
| Move | WASD (Shift: faster) | Left stick (RT: faster) | Left thumb (SPRINT) |
| Jump; the eagle jumps again to fly | Space | A | JUMP |
| Eagle: climb / dive | Hold Space / hold C | Hold A / hold B | Hold JUMP / CROUCH |
| Spider: climb a wall | Walk into it | Walk into it | Walk into it |
| Snake: coil up | C | B | CROUCH |
| Bark, rear up, screech, strike | Q | RB | ROLL |

## The Shiba

The Shiba Inu from the rig sheets is your companion. It heels behind you (and runs underneath when you ride the
ocelot), trots or gallops to keep up, hops small obstacles, swims, and catches up if it gets left far behind.
When you stop it sits, then lies down; it barks now and then, wags harder when it is happy, plays when you
dance or cheer, and shakes off after a swim. Stand next to it and press ride (E / X / PET) to pet it.

**Fetch:** throw the ball (T / LT / Throw ball) and the dog runs for it and brings it back. The ball bounces off walls,
rolls and floats. Walk over it to pick it up, or press throw again to bring it straight back to your hand.

**Tricks on command** (V / Y / Dog trick, the next one each press): sit, down, paw, beg, roll over, play dead
and spin. If the dog is a few metres away it comes to you first. Sit and down hold until you walk away.
**Riding along:** get on the ocelot with the Shiba nearby and it hops on and sits behind you, ears back in flight.
It hops off when you do, or when you throw the ball.

## Sound

Footsteps (yours, the ocelot's heavy ones, the dog's light ones), jumps, landings, splashes, barks, the roar,
wingbeats, ring and flag chimes, throws, bounces, the call whistle and the zipline. Everything is synthesised with
Web Audio, so there are no sound files. It starts after your first key, click or tap; M or the Sound button mutes it,
and the choice is remembered.

## Pose mode

Press P (hold View on a controller, or the Pose mode button) and everything freezes. Pick any joint on the skeleton,
the ocelot or the Shiba by clicking or tapping it (or with [ and ], or the d-pad), then rotate it:

| | Keyboard | Xbox controller | Touch |
| --- | --- | --- | --- |
| Rotate X / Y / Z | W S / A D / Q E (hold Shift for fine) | Left stick / LB RB | The − and + buttons |
| Next character | Tab | D-pad up and down | The name button |
| Reset the joint | Backspace or Space | A | Reset joint |
| Leave | P or Esc | B | Done |

The panel also has **Reset all**, **Mirror L→R** (copies every left joint onto the right, mirrored),
**Save as my pose** (the skeleton's becomes emote 9 and the ocelot's becomes its emote 7; saved in this browser)
and **Copy JSON** (the rotations of every posed joint, in radians, keyed by joint name).

## Climbing, swimming and diving on foot

- **Green walls are climbable.** Walk or jump into one to grab it; the stick climbs up, down and along it.
  Push up at the top to pull yourself over. Jump kicks you off backwards; crouch lets go.
- **Ledges:** walk into anything up to 1.3 m tall to vault onto it; jump at anything up to 2.25 m above your feet
  to grab the edge and pull up. Swim into a pool edge to climb out.
- **Diving:** while swimming, hold crouch (C / B / CROUCH) to dive and jump to swim back up.

## The city

East of the training yard (x 40 to 140) is a greybox modern city: the same grey blocks and 1 m grid, green still
means climbable. A label pops up as you enter each district.

| District | Where | What's there |
| --- | --- | --- |
| The streets | between the blocks | An avenue beside the yard, Middle Street, East Street and Cross Street, with lane paint, crosswalks, traffic lights, street lamps, parked cars, a bus and a bus stop you can stand on |
| Downtown | north-west | A 30 m office tower (drainpipe to the roof, helipad, antenna), 18 m apartments with a six-flight fire escape and balconies, four shops whose roofs step up and down, awnings at 3 m, a plaza with a statue, planters and a subway entrance stub |
| Back alley | south-west | A warehouse with a loading dock and a 5 m alley beside it: dumpsters, bins, a climbable fence, wall AC units, a fire escape and a plank from the warehouse roof to it. Parking lot with cars and a box truck out front |
| City park | north-east | Trees you can stand on, a fountain, a skate plaza (steps, rail, quarter pipe, fun box, ledge), a playground with a climbing frame and slide, a bandstand, benches |
| Construction site | south-east | A climbable fence with a gate, an unfinished three-storey frame (climb the scaffolding, drop through the floor holes), a 25 m tower crane (climb the mast, walk the jib, jump to the hook block), shipping containers, girders and a sand heap |
| Skyline row | east edge | A glass tower (36 m), a hotel with a drainpipe and balconies (26 m), a bank (40 m) and a parking garage (12 m) |

**City life.**
- **Traffic lights:** a 22 s cycle. The north-south streets go green first (9 s, then 2 s amber), then Cross Street.
  Each light has a lamp that shows its colour.
- **Traffic:** ten cars and a bus drive their lanes, keeping right. They queue and stop at red lights, and the bus runs
  east along Cross Street. Drivers brake and honk for anyone in the road, but they react a third of a second late. Step
  out close in front of a fast car and it hits you: the skeleton goes flying, and beasts, the Shiba and creatures get
  thrown. Stand in a lane in plain view and the cars stop for you. Cars are solid, so you can jump on a stopped one.
- **Pedestrians:** twenty people on a light 21-joint skeleton (no fingers or toes), drawn in two draw calls so phones
  stay smooth. They walk round Downtown, the Back alley block and the park, and wait for the walk signal before
  crossing at the crosswalks.
- **How people react:**
  - They run from the spider, the snake, the ocelot and from her in any beast form.
  - They stop, face her and point when she transforms, glides, hangs by her tail or uses the Shiba's tail.
  - They get knocked flat by cars, by her at a sprint, by thrown crates and balls, and by the wrecking ball, then get up again.

**Built to be replaced.** Every city piece is made inside `piece(kind, name, ...)`, which puts its meshes in one
group named `kind:name` (for example `building:Office tower`, `fire escape:Apartments fire escape`, `car:parked 3`,
`tree:tree 93,6`) and lists it in `CITY.pieces` (`greybox.city.pieces` in the console). To dress the city, hide or
replace a group's meshes with real art; the collision boxes in `solids` stay where they are, so movement, climbing
and the creatures keep working. `CITY.districts` holds the district names and areas.

## Where to go

| Area | Where | What's there |
| --- | --- | --- |
| Climbing gym | south-west | green towers 4, 7 and 11 m tall, a 12 m wall to climb along, ledges from 1.2 to 2.4 m |
| Jump course | south | posts with 1.5 to 3.5 m gaps, stepping stones in the air, a green tower at the end |
| Mount course | east | five 2 m steps up to 10 m, and a gallop run of 3 m platforms with 5, 8 and 11 m gaps |
| Lake | north-east | beach ramp, an arch to dive under, a green diving tower with a board |
| Swim channel | north-west | 4 m deep, with a wall across it you have to dive under |
| Sky | everywhere | 10 rings in a loop, two towers (the shorter one is green) and a ledge 22 m up |
| Elevator | south-east of the gate | a 3 m platform that rides 8 m up to a deck, waits 2 s, and comes back down |
| Ziplines | elevator deck, green tower | jump up and grab the cable: one runs to the end of the gallop run, one drops you in the lake |
| Raft | lake | drifts back and forth; climb on from the water |

15 rings (10 in the sky, 5 in the water) and 11 flags on high tops count toward the tally in the top-left panel.
Either skeleton can collect them. What you collect is remembered in this browser; the controls panel has a
button to clear it.

## The mount

The giant flying ocelot from the rig sheets waits near the lake. Walk up to it and press ride.

| On the mount | Keyboard | Xbox controller | Touch |
| --- | --- | --- | --- |
| Steer | WASD | Left stick | Left thumb |
| Walk / gallop | Shift to gallop | RT | SPRINT |
| Jump, then jump again in the air to take off | Space | A | UP |
| Climb (flying) or swim up (underwater) | Hold Space | Hold A | Hold UP |
| Dive (flying or swimming) | Hold C | Hold B | Hold DOWN |
| Leap out of the water | Space at the surface | A | UP |
| Dash: pounce on land, barrel roll in the air, burst in water | Q | RB | ROLL |
| Ocelot emotes | 1-6 | D-pad, right stick click for more | Emote |

**Ocelot emotes:** 1 roar (the rider punches the air), 2 rear up, 3 sit, 4 lie down (sphinx), 5 play-bow stretch with a
yawn, 6 wet-dog shake. It shakes by itself after a swim. Left alone it sits after 5 seconds, grooms a paw, then lies
down. **Call** it and it walks, gallops or flies to you, across water too, and lands beside you.

It lands by itself when you fly low without climbing. In the lake it swims at the surface and dives on command,
and a jump at the surface launches it out (press jump again to fly off). The camera swings behind it in the air and
in the water unless you move the camera yourself. On foot you can swim in the lake too: jump to climb out over the rim,
or walk out up the beach.

## Joints

The hero is a young adult woman, about 1.68 m tall: narrower shoulders and a wider pelvis than a generic rig, slimmer
joints, thighs angled in toward the knees and a forward curve in the lower back. The offsets in the `J(...)` list are
drawn at `RIG_SCALE` (0.91), so poses keep working if you change her height there.

Head, neck, four back joints (`spine1`-`spine4`) and the pelvis down the middle. Each side then has:

- collar bone, shoulder blade, shoulder, elbow, forearm twist, wrist, hand, and three joints in each of five fingers

The shoulder is built like a real one. The collar bone hinges at the breastbone, its outer end meets the shoulder
blade (two bones fan back from it to draw the blade), and the blade carries the shoulder socket. As an arm rises,
part of the lift comes from the blade rotating upward and the collar bone lifting, about 1 degree of blade for every 2
at the socket, and a forward reach slides the blade round the ribs (`shoulderRhythm()`). The forearm joint is where
the radius rolls over the ulna, so twisting the hand turns the forearm too. Emote 10, **Shoulder roll** (Emote
button / right stick click / an idle fidget), rolls both shoulders up, back, down and forward.
- pelvis side, hip, knee, ankle, ball of the foot, and two joints in each of five toes

Left joints are blue, right are red, the spine is amber.

## Versions

Other projects that reuse greybox should pin a snapshot rather than follow this branch, so later work can't change
them.

| Version | Commit | What it is |
| --- | --- | --- |
| greybox-v1 | `d6cb374` | Hero rig, beast forms, partial shifts, druid powers, city with traffic and pedestrians, security Techs |
| greybox-v2 | `38124a4` | The kit: source modules, `greybox.config.js` module switches, `new_game.py` template, kit API |
| greybox-v3 | `859f299` | Kit building blocks: buildings, fire escapes, ziplines, movers, street pieces, pedestrians, Techs, creatures, triggers |
| greybox-v4 | `53c775f` | Character kit: four hero bodies, height, build, colours, movement presets, abilities with unlock / lock |
| greybox-v5 | `0cc2f13` | Interiors: kit.interior, apartment, walk-up, shop, subway, furniture, indoor camera cutaway |
| greybox-v6 | `9b48204` | Asset swap path: glTF models on any skeleton by bone-name map, models in place of props, pieces and interiors, model / skeleton view |
| greybox-v7 | `b853745` | Items: weapons and tools as skeletons with grips, sockets and moving joints; swing, aim, fire, throw, block; holsters |
| greybox-v8 | `3c52780` | Performance: instanced skeletons, merged static level, cheaper camera check, shadow quality tiers with auto step-down |
| greybox-v9 | `79d2d26` | Sound: positional with wall and indoor muffling, footsteps and landings by surface and weight, impacts by material, swappable audio files |
| greybox-v10 | `ced5a6d` | Test suite in the repo (stepped, 40 checks); stretch power: stretching arm and leg skeletons, swing, grab and yank, slingshot, spring jump |
| greybox-v11 | `5226807` | More stretch: punch at range, wrap and bind, wall-crawl on any wall, stilts, stretchy catch on hard falls |
| greybox-v12 | `018cb91` | Parkour: ledge hang and shimmy, drop-hang, wall-run, kong vault, slide to stand; vaults in the city; steadier test keys |
| greybox-v13 | `1c13524` | Momentum: carving turns, slopes, rolls and air that keep speed, hero landing; the rope hook catches ledges |
| greybox-v14 | `2e1dfec` | Fighting moves: lock-on with strafing, dodge with a moment of immunity, lunge strike, breakfall |
| greybox-v15 | `278c732` | Swimming and climbing: 3D underwater swimming, breath, a dash stroke; poles, bars and ladders as kit blocks |
| greybox-v16 | `6a3e24e` | Save and load, checkpoints and respawn, missions with steps, timers, dialogue, waypoints, and kit events |
| greybox-v17 | `d7a1dd0` | Level kit: doors, gates, keys, lever switches, lifts, breakable wood / glass / concrete with debris, placeable water with currents, boats |
| greybox-v18 | `7bab9ac` | Crew kit: Scouts and an upgraded Tech that fight readably, radio, search, use doors and levers, and can be disarmed |
| greybox-v19 | `aa4965d` | Bot playtest on a virtual Xbox controller; fixes: a freeze on controller-only play, ragdoll speed after load or teleport; the loop survives errors |
| greybox-v20 | `2d7d570c` | Importing other games' worlds: grid or picture to a 3D level, the import_game.js tool, window.greyboxWorld() for exact tiles |
| greybox-v21 | `5c1451d5` | Two players: a second hero on a second controller with her moves, a shared camera framing both |
| greybox-v22 | `37adde3e` | Imports boot as their own new game in a cartridge window; the running game and engine stay untouched |

To use a snapshot, check out its commit (`git checkout d6cb374 -- greybox/`) or copy the `greybox/` folder from it.

## Editing

Everything is in `greybox.js`, in labelled sections:

- `TUNE` – speeds, jump, gravity, step height, camera
- `buildLevel()` – the level, made of `box(x, y, z, w, h, d)`, `climbBox(...)` (green, climbable), `ramp(...)` and
  `pool(...)` calls; one grid tile is 1 m. `placeGoals()` holds the ring and flag positions
- the `J(...)` list – the skeleton: joint name, parent, offset from the parent in metres
- `SHAPESHIFTING` section – `FORMS` (each form's speeds and abilities), `regionOf()` and `bestMatch()` (how joints
  are paired), `MORPH_STYLES` and `updateMorph()` (the flight paths); `quadPose()` animates the four-legged forms
- `RAGDOLL` section – `RD_NODES`, `RD_BONES`, `RD_BRACES` (the particles and constraints) and `RD_AIM` (which bone
  follows which particle)
- `TUNE` also holds `walk`, `sprintMax`, `bonk` and `knockdown` (the speeds that stagger you and knock you over)
- `pose()` – the procedural idle / walk / sprint / crouch / jump animation, one rotation per joint; `airLegs()` and
  `airArm()` give each kind of jump its shape; `poseKnockdown()`, `poseStagger()`, `poseVault()`, `poseKick()`, `poseSkid()`;
  `poseSwim()`, `poseRider()`, `poseClimb()`, `poseRoll()`, `poseSlide()` and `poseEmote()` (every emote and fidget)
- `mountEmotePose()` – the ocelot's emotes and idle behaviours; `CONTROLS` – the in-game controls panel
- `DG`, `updateDog()`, `poseDog()` – the Shiba's speeds, behaviour and animation; `updateBall()` – the ball
- `PM`, `poseTick()` – pose mode
- `mover(...)` and `zipline(...)` (just after `buildLevel()`) – moving platforms and ziplines; `sfx()` – the sounds
- `PROP_KIND`, `addProp(...)`, `addToppler(...)` – props, pins and dominoes (placed at the end of the CREATURES section)
- `makeCritter(...)` with `spiderAI`, `eagleAI`, `snakeAI` and `spiderPose`, `eaglePose`, `snakePose` – the creatures
- `MOTION TRAIL` section – `TRAIL`, `trailSubject()` (who is drawn), `updateTrail()`; `gallopFlex()` (spine in the
  gallop); `airArm()` / `airLegs()` (jump shapes); emote poses are in `poseEmote()`
- `SECURITY` section – `techSense()` (sight and recognition), `updateTech()` (working distance, drone, jammer),
  `updateDrones()`, `throwJammer()` / `isJammed()`, `dropNet()` / `netStruggle()`, `suspicious()` (what gives her away)
- `DRUID POWERS` section – `druidCommand()` (what Command does), `snareAim()`, `rootSnare()`, `rootLaunch()`,
  `vineCast()` / `updateVine()` / `vineHookPoint()`, `rootWall()` / `wallChains()`, `formCommand()` / `formCmdBefore()` /
  `formCmdAfter()` (beast-form Commands), `holdFor()` (what any hold does),
  `rootPoints()` (the shape of each root) and the `SNARE_CD` / `LAUNCH_CD` / `SNARE_TIME` timings
- `REACTIONS` section – `incomingThreat()` (what makes her flinch), `poseFlinch()`, `stumble()`, `tryWallCatch()` /
  `hitRagdoll()` (hits that can be caught on a wall), and the get-ups `poseGetupKneel()`, `poseKipup()`, `poseDazed()`
- `PARTIAL SHIFTS` section – `SHIFT` (what is on), `WING_RAYS` (the wing bones), `updateShift()` (bone growth),
  `shiftGlide()` and `poseShift()`; jumps, sprint, landings and `tryGrab()` read `shiftK()` / `gripOn()`
- `CITY LIFE` section – `LIGHTS` (the cycle), `LANES` and `updateTraffic()` (cars, braking, hits), `PEDS`,
  `LOOPS` and `CROSSINGS` (where people walk), `updatePeds()` (their behaviour) and `posePed()` (their skeleton)
- `CITY` section – `piece()`, `building()`, `fireEscape()`, `car()`, `bus()`, `lamp()`, `tree()` and `buildCity()` (the
  city layout); `WORLD` is the playable area
- `MT` – the mount's speeds, jump, flight and swim numbers; `updateMount()` its movement; `poseMount()` its animation
- `STRETCHY TAIL` section – `TAIL` (state), `tailInput()`, `updateTail()` (shoot, reel, hold, hook, whip, slam),
  `tailLift()` (what it can lift), `renderTail()` (draws it as joints and bones), `popProp()` and `updateDebris()`
- `WEIGHT` section – `collideBodies()` (bumping by mass), `SEESAW` and `updateSeesaw()`, `WRECK` and `updateWreck()`

`vendor/three.min.js` is three.js r160 (MIT).

## Creature rig sheets

`sheet.html` draws every skeleton in `creatures.js` with each joint named: the Shiba (72 joints), the giant flying
ocelot (121), the giant spider (65), the eagle (76), the snake (34) and the rat (81). They all use the same `J(...)` joint format.
