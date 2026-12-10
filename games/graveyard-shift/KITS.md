# Greybox 2 kit reference

Made by `tools/kit_reference.py` from the modules themselves (each file's top comment, its needs and its kit calls). Do not edit by hand: change the module's comment and run `python3 build.py`.

Every module: name, layer, on by default or switched on with `"modules": { "<name>": true }`, what it needs, and the `kit` calls it adds (`window.greybox.kit.<call>`). Game-file sections and things are in the description.

## runtime (always there)

*the boot: things, events, settings, the game file*

kit: `config`, `exportGame`, `gameFile`, `modules`, `off`, `on`, `onUpdate`, `place`, `placed`, `replace`, `set`, `settings`, `thingDef`, `thingTypes`, `unplace`

## batch

*core · on · needs render, ui*

```
BATCH: the same picture in far fewer draw calls, and the quality setting (from greybox v22's 33-batch.js).
Just before each draw:
- meshes that share a geometry and a material (every joint ball and bone of every skeleton, lamp posts, car
wheels) are drawn as one instanced batch per pair;
- meshes that have not moved for a second, near the top of the scene (level blocks, buildings, street pieces) are
merged into one mesh per material per 48 m cell. One that later moves, changes material or hides leaves its
cell for good and the cell is rebuilt.
The original meshes stay where they were, on a layer the camera does not draw, so game code, raycasts, picking,
swapping and hiding all keep working on them. Transparent, skinned and multi-material meshes are drawn as usual.
A mesh can opt out with userData.noBatch, or count as moving with userData.dynamic. "batching": false in the game
file turns it off. Quality (the Quality button, or "quality" in the game file): auto, high, medium, low. Only
shadows change: their map size, softness and reach. Auto picks from the device and steps down if the frame rate
stays under 50.
```

kit: `batching`, `batchStats`, `quality`, `setQuality`

## camera

*core · on · needs render, level, input*

```
CAMERA: a third-person orbit camera. It follows a focus and pulls in when level pieces are in the way.
What it looks at comes from focus providers, so the camera never names a character, a mount or a pose:
gb.camera.focus('hero', () => ({ x, y, z, dist?, follow?, behind? }), priority)
The provider with the highest priority that returns something wins this frame. `behind` (a yaw) swings the
camera round behind something flying when the player is not steering the camera. Player one's look input steers it.
```

kit: `camera`, `cameraFocus`

## input

*core · on · needs ui, render*

```
INPUT: keyboard + mouse, controllers (up to 4 players) and touch, feeding named actions.
A module binds its own controls; nothing here knows what a dog or a jump is:
gb.input.action('jump', { keys: ['Space'], pad: 0, touch: { label: 'JUMP', slot: 'jump' }, hint: 'jump', held: true })
gb.input.action('transform', { keys: ['KeyN'], padHold: 4, hint: 'transform', when: () => canTransform() })
keys     keyboard codes             pad      controller button (fires on press; on release if the same button
priority on a button several actions share, the most important live one wins (padWhen: live on the controller only when)
padHold  button held ~0.5 s                  also has a padHold action)
touch    { label, slot }: a round button on the touch pad (slot jump | sprint | crouch | roll | extra | extra2),
or { label, menu: true, pin } a button in the menu; { toggle: true } latches (sprint)
when     () => bool: the binding only counts while true (one button can mean different things)
mouse    a mouse button (0 left, 2 right); with mouseLocked: true only while the pointer is locked (so a drag to look
is not a click)
held     also report whether it is held (climbing while jump is down)
players  'all' (default) or 'one' (only player one: menus, pose mode ...)
Each frame (phase 'input') every player's state is read: gb.input.player(i) ->
{ mx, my, lookX, lookY, dYaw, dPitch, zoom, pressed(name), held(name), device }
Player one is the keyboard, mouse, touch and the first free controller; players two to four are controllers.
```

kit: `actionHeld`, `bind`, `pressed`

## level

*core · on · needs render*

```
LEVEL: the world everything stands on. Everything is a box or a ramp; one grid tile is 1 metre. Under them, the
ground: flat at 0, or a height map (terrain, filled by kits/terrain: gb.level.setTerrain, heightAt, gradAt, base).
Each piece registers a collider in `solids`. Water and pits cut holes in the floor. No gameplay.
Things it can place (game file or kit.place):
{ type: 'box',   at: [x, y, z], size: [w, h, d], color, climb, surface }   x, z = centre, y = underside
{ type: 'ramp',  at: [x, y, z], size: [w, h, run], dir: '+x' | '-x' | '+z' | '-z', color }
{ type: 'pool',  area: [x0, z0, x1, z1], depth }                             water with rims and a bed
{ type: 'mover', size: [w, h, d], from: [x, y, z], to: [x, y, z], period, wait, color }   a platform that goes and comes back
```

kit: `box`, `climbBox`, `heightAt`, `mover`, `pool`, `ramp`, `room`, `slopeAt`, `solids`

## materials

*core · on · needs render, level · uses sound*

```
MATERIALS: floors and textures drawn in code (no picture files, so they work everywhere, artifacts too). Each is a
16 x 16 pixel tile shown at 1 m, crisp like the owner's pixel games. Grass (three ways and with a flower), dirt,
tilled soil, water and wood are the Sprouts tiles; the rest are drawn the same way: stone, cobble, brick, planks,
tiles, carpet, asphalt, concrete, sand, snow, metal, hedge, ice.
A material also gives the sound underfoot (grass, gravel, wood, metal, water, concrete).
{ "type": "box", "at": [...], "size": [...], "material": "brick" }     any block or ramp
{ "type": "floor", "area": [x0, z0, x1, z1], "material": "grass" }     the ground in an area (a flat skin on the floor)
"floor": "grass"                                                         in the game file: the whole floor
"look": "textured"   in the game file: everything gets a material from its colour and shape (walls brick,
pavements concrete, wood colour planks, green climbable hedge, dark metal ...), city
buildings, interiors and set pieces too; bright marks (start, finish, movers, coins) keep
their colours; the floor is grass unless "floor" says otherwise. "grey" (or no look) keeps the
plain greybox grid. kit.setLook('textured' | 'grey') changes it while playing.
kit.materials() lists them, kit.paint(handleOrSpec, name) changes a placed block's material.
```

kit: `gameLook`, `materials`, `paint`, `setLook`

## render

*core · on*

```
RENDER: the WebGL renderer, the scene, the camera object, the sky, the sun and the hemisphere light.
No gameplay. Other modules add to gb.render.scene and draw in the 'render' phase through this module.
```

kit: `camera3d`, `renderStats`, `scene`, `THREE`

## sound

*core · on · needs render, level, ui, input*

```
SOUND: synthesised with Web Audio, so the engine ships no files; a game can swap any sound for its own recordings
(kit.sound, or `sounds` in the game file). Sounds with a position come from where they happen: louder near, panned,
muffled behind walls and between indoors and out (gb.sound.SFX.inside is the room the camera is in, set by the
interiors kit). Footsteps, landings and impacts change with the surface and with the weight of whatever makes them.
It starts after the first key, click, tap or controller button. M mutes.
```

kit: `footstep`, `impact`, `sfx`, `sound`, `surface`, `surfaceAt`, `volume`

## tune

*core · on · needs ui, input*

```
TUNE: the live settings panel, built from what every running module describes (me.settings). Changes are kept on
this device for this game, and go into the game file when it is saved (kit.exportGame). The frame-rate line too.
```

## ui

*core · on*

```
UI: the corner panel (title, stats, status, hints), toasts, the prompt line, menu buttons, touch pad buttons and
sheets (full-screen cards such as Controls and Tune). Modules add their own buttons; nothing here names them.
```

kit: `button`, `toast`

## character

*body · on · needs rig, render, input, camera, ui*

```
CHARACTER: the one character type. The hero, players two to four, and (as they are ported) the crew, the walkers
and the creatures are all characters:
Character = skeleton (gb.rig) + state (what the body is doing, gb.motion) + animation (gb.motion)
+ brain (who drives it: a player's controls, an AI, a replay)
gb.character.make({ name, body, colors, brain, at: [x, y, z], yaw }) builds one; every running body module gives it
its parts (gb.on('character', c => ...)). A brain is a function (c, dt) that fills c.intent each frame:
{ mx, my (stick, camera-relative) | wx, wz (a world direction), sprint, up, down, jump, crouch, roll, kick, flop,
walk, emote (0-8 or false), emoteNext, reset, pressed(action) }
Traits kits change: c.k (legs, tail, wings, grip: 0..1 partial shifts), c.stride (stilts), c.weight (1 = an adult).
```

kit: `characters`, `makeCharacter`

## creatures

*body · on · needs character, motion, rig, level, sound, render, camera, ui*

```
CREATURES: four-legged, bird and snake bodies as characters (from greybox v22's creatures.js and creatures module):
the Shiba, the rat, the giant flying ocelot, the giant spider, the eagle and the snake. Each is a character like the
hero (a brain drives it, players can be one, the builder makes them) with its own skeleton, its own movement
(walking, galloping, jumping, swimming, flying, walking up walls) and its own animation.
gb.character.make({ body: { species: 'shiba', size: 1, colors } })    or a cast design with species
Rigs: standing on all fours, facing +Z, Y up, +X the creature's left; J = a joint, E = an end point; offsets written
at house-pet size and multiplied by the rig's scale.
```

kit: `species`

## hero

*body · on · needs character, motion, input, camera, ui*

```
HERO: player one's character, made from the game file's `hero` ({ body, height, build, colors, movement }), with
the controls every humanoid player has and the camera following her. Players two to four are the same kind of
character on other controllers (kits/players).
```

kit: `hero`, `heroPosition`, `nodes`, `respawn`, `say`, `teleport`

## motion

*body · on · needs character, rig, render, level, sound, camera, ui*

```
MOTION: how every humanoid character moves and is posed: running, jumping, climbing, vaulting, hanging, wall-runs,
swimming, rolls, kicks, emotes, knock-backs, stumbles and the ragdoll. One module in parts (move, pose, ragdoll,
reactions), because they share each character's state on every line.
Each frame every character runs through the same code: the module binds the character it is working on
(P = its state, anim, nodes, rig, input = its intent, TUNE = its own numbers) for the call, then lets go.
Kits and content join in through hooks, so this module never names them:
gb.motion.attach({ name, try(c, ctx) -> bool, update(c, dt) -> bool, pose(c, dt, t) -> bool })
something that takes over a character's movement while it holds on (ziplines, poles, bars, a tail hang, riding)
gb.motion.hook(name, fn)   'speed' (c, top) -> top · 'jump' (c, v) -> v · 'landSoft' (c) -> extra softness ·
'grabAny' (c) -> bool (any wall climbs: gecko grip) · 'crawl' (c) -> bool (stretch: jump at a wall to crawl it) ·
'knockGuard' (c, dx, dz, heavy) -> true to stop a knock · 'land' (c, speed) -> true to fall through (breakables) ·
'kick' (c, x, z, fx, fz) -> true if it hit something · 'hazard' (c) -> { vx, vz, heavy } something about to hit it ·
'glide' (c, wx, wz, mag, dt) · 'narrow' (c) -> extra beam width · 'handsBusy' (c) -> drop what it carries ·
'act' (c, act, dt) an act's own per-frame code (netted ...) · 'reset' (c)
gb.motion.poseAct(type, fn(c, dt, t))   the pose for an act type ('netted' ...)
gb.motion.lookAt(fn(c, consider))       things worth looking at (consider(x, y, z, range))
gb.motion.afterPose(fn(c, dt, t))       layers over the finished pose (items in hand ...)
```

## rig

*body · on · needs render*

```
RIG: skeletons. A humanoid rig for any body type (woman, man, child, elder, or your own numbers), built as joints
and bones any number of times: each character gets its own. Rest pose: standing, arms at the sides, facing +Z;
+X is the character's left. J = a joint you can rotate, E = an end point (bone tip). Offsets in metres from the parent.
gb.rig.humanoid(body)          -> { defs, scale, K, W, R, body }   the joint list for a body (see BODIES)
gb.rig.build(spec, colors)     -> { rig, nodes, jointList, solePoints }   a skeleton in the scene
```

## abilities

*kits · on · needs character, ui*

```
ABILITIES: what a player can do, locked and unlocked as the game goes (from greybox v22's kit.unlock / kit.lock):
rewards, story beats, a training level that teaches one thing at a time.
kit.unlock('shift', 'wings') · kit.lock('power', 'vine') · kit.abilities() -> ['shift:legs', 'form:shiba', ...]
Kinds and names: shift (legs, wings, grip, tail), form (shiba, spider, rat, snake, eagle, ocelot) and power (snare,
launch, wall, vine, form: a beast form's own command). The game file says what players start with; anything it
leaves out starts locked, and a kind it does not mention is all unlocked:
"abilities": { "shifts": ["legs"], "forms": ["shiba", "eagle"], "powers": ["snare"] }
A locked shift, form or power says "not unlocked yet" when tried. kit.unlock(kind, name, c) and kit.lock(...) take a
character (default: every player).
```

kit: `abilities`, `lock`, `unlock`

## access

*kits · on · needs ui, input, camera, hero · uses health, weather, menus*

```
ACCESS: accessibility options, for every greybox game, kept on the device for all of them.
Text size        everything on screen (HUD, side panel, talk box, tips, menus) from 80% to 180%
Colours          colour-blind assistance (red-green weak or blind, blue-yellow) by shifting colours so they stay
apart, or high contrast (solid dark panels, white text, a crisper picture)
Captions         sounds written on screen with where they come from: "[thud] ←", "[thunder]"
Easy mode        half the harm, longer safe moments after a hit
Tap to hold      sprint, crouch and aim stay on with one tap and off with the next; a longer hold time on
buttons that are held
Less motion      no camera shake, no flashes, calmer menus and notes
Buttons          change any key or controller button: tap Change, then press the new one
Menu > Accessibility (and Settings in the pause menu). A game can set its own starting values:
"access": { "textScale": 1.2, "captions": true }. kit.access() -> the options, kit.setAccess(name, value).
```

kit: `access`, `accessSheet`, `resetAccess`, `setAccess`

## areagen

*kits · on · needs levelgen, level, ui, input, hero, camera, motion, render · uses editor, terrain*

```
AREAGEN: quick levels from sliders, watched as they change. Paths wind out from a start, open areas (plazas and
parks) sit along them, building plots fill the ground beside the paths, trees and lamps fill the rest. The same seed
and sliders always give the same area.
sliders   seed (and a dice), size (m), paths, path width, wiggle, building density, plot size, floors (tallest
building), trees, open areas, path material
The Area sheet (Menu > Area, = key) rebuilds the grey box live as a slider moves, seen from above or round the hero.
Keep puts the pieces into the game file like anything placed by hand (change them in the editor after). Close
without Keep and the preview goes away.
Game file: "generate": { "kind": "area", "seed": 4, "paths": 3, "density": 0.7, ... } (any slider by its name).
kit.areaSpecs(opts) -> the things, kit.areaPreview(opts), kit.areaKeep() -> count, kit.areaOptions() -> the sliders.
Hills, Water and Cliffs put terrain under it all (kits/terrain): plots, open areas and the start are levelled, paths
follow the land, trees and lamps stay out of the water and off steep ground.
Biome (forest, pine, snow, beach, desert, meadow, swamp, park, rocky) swaps the trees for that biome's plants and
lays its ground cover over the open ground (kits/nature); Buildings: village puts houses on the plots (kits/houses).
```

kit: `areaClear`, `areaKeep`, `areaOpen`, `areaOptions`, `areaPreview`, `areaSpecs`

## arsenal

*kits · on · needs render, character, ui, hero · uses health, enemies, motion, particles, sound, level, camera, input*

```
ARSENAL: weapons that fire by themselves and grow (the survivors-style loop). Each weapon has a kind and a level;
every level hits harder, every third level adds one more. Kinds: orbit (stones circle her), wall (shields that
shove), aura (a warm ring that hurts what stands in it), nova (a ring bursts out, stuns), homing (seeking sparks),
boomer (out and back), bounce (jumps foe to foe), chain (lightning hops), spiral (shots wheel out), rain (stars fall
on foes), lob (bombs arc over), mines (left behind, go off when stepped near), beam (a sweeping ray), cone (a blast
in front), trail (burning footsteps), vortex (pulls foes in, then bursts).
Game file: "arsenal": { "weapons": ["orbit", { "kind": "nova", "level": 2 }], "xp": true, "offer": 3 }.
With xp, foes drop sparks; enough of them levels her up and three cards offer a new weapon or a stronger one.
Things: { type: 'weaponcrate', kind, at } gives or levels a weapon. Prompt words: auto weapons, survivors, bullet heaven.
Kit: addWeapon(kind, level, c), weapons(c), weaponKinds(), levelUp(c), arsenalXP(). Events: weapon (c, kind, level), levelUp (level).
```

kit: `addWeapon`, `arsenalXP`, `levelUp`, `pickCard`, `weaponKinds`, `weapons`

## assets

*kits · on · needs render, character, hero, ui, input · uses cast*

```
ASSETS: the path from greybox to real art (from greybox v22's 33-assets.js), for any character. Needs
vendor/GLTFLoader.js (the page loads it).
kit.attachModel(target, src, { boneMap, scale, rotate, offset, form }): a rigged glTF / GLB model driven by a
greybox skeleton, so every move, emote, ragdoll and transformation still works. target: 'hero', a character,
a character's name, 'design:<cast id>' (every character of that design), 'dog' or 'mount' (the first of
each). form: the body the model is for (default: the body it has now); a character that changes form shows
the model made for the form it is in. boneMap: { modelBoneName: 'greyboxJoint', ... } or 'mixamo';
unmapped model bones keep their bind pose.
kit.swapPiece(target, src, { fit, stretch, rotate, scale }): a model in place of a grey piece, keeping its
collision. target: a city piece name like 'building:Office tower', a placed thing's spec, a prop, an
interior, a box (what kit.box returns), a mesh or a list of meshes.
kit.loadModel(src): the raw glTF (src: a URL, a File / Blob or an ArrayBuffer).
0 or the View button: model / skeleton / both, to check a match.
The game file's "assets" load at start: { "hero": { "url", "boneMap" }, "forms": { "shiba": { "url" } },
"designs": { "guard": { "url", "boneMap" } }, "dog": {...}, "mount": {...}, "pieces": [{ "target", "url" }] }.
A .glb dropped onto the page goes on player one (Mixamo names unless the game file says otherwise), or to
kit.onModelDrop if the game set one. A page opened from disk cannot load files by URL: serve the folder or drop it in.
```

kit: `attachModel`, `boneMaps`, `detachModel`, `loadModel`, `models`, `modelView`, `onModelDrop`, `swapPiece`

## barks

*kits · on · needs character, hero · uses health*

```
BARKS: short things she (and foes) say about what just happened, as a bubble over the head: hurt, low health, back on
her feet, a big fall, a combo, the last foe down, a level up, a new place, a long wait, foes spotting her or losing
her. Only one line at a time, a gap between lines, a chance per moment, and no line repeats until its pool runs out.
Game file: "barks": { "hurt": ["Ow!", ...], "low": [...], "foeSpots": [...], "gap": 4, "chance": 0.6 } (any pool
replaces the default one; [] silences it) or "barks": false. Pools: hurt, low, healed, fall, combo, lastFoe, levelUp,
place, idle, kill, foeSpots, foeLost, foeHurt. Kit: bark(pool, c), barkPools(), barkSaid(). Event: bark (c, line, pool).
```

kit: `bark`, `barkPools`, `barkSaid`

## blocks

*kits · on · needs level, motion, character, sound, render*

```
BLOCKS: movement pieces for any level. The moves themselves live in body/motion (every character can use them);
this kit builds the pieces and tells the motion code where they are.
Things (game file or kit.place):
{ type: 'zipline',    from: [x, y, z], to: [x, y, z] }              jump up and grab it; it carries you down
{ type: 'pole',       at: [x, y0, z], height }                       climb it and spin round it
{ type: 'bar',        at: [x, y, z], length, alongX, posts }         swing on it, let go to fly
{ type: 'ladder',     at: [x, y0, z], height, alongX }               climb it
{ type: 'trampoline', at: [x, y, z], size: [w, h, d], bounce }       land on it and it throws you up
```

kit: `bar`, `ladder`, `pole`, `trampoline`, `zipline`

## boons

*kits · on · needs character, hero, ui, render, motion · uses health, arsenal, particles, sound, enemies, level*

```
BOONS: shrines that change the rest of the run. Touch one and three cards come up: two blessings, and a pact (a
curse now that turns into a double blessing once enough foes fall, or after a while). Blessings: Swift (faster),
Spring (higher jumps), Hardy (more health), Thick skin (take less harm); with auto weapons (kits/arsenal) also
Sharper, Quicker, One more and Magnet. Curses: Heavy feet, Glass, Frail, Hungry foes (new foes are tougher).
{ "type": "shrine", "at": [x, z], "pact": true }   a shrine is used once; "pact": false offers blessings only
Game file: "boons": { "pactKills": 8, "pactSecs": 75 }. Kit: boons() -> what she has, bless(name), curse(name),
shrineCard(i) picks a card. Events: blessed (name), cursed (name), pactKept (curse, blessings).
```

kit: `bless`, `blessings`, `boons`, `curse`, `curses`, `shrineCard`

## brains

*kits · on · needs render, editor, cast, level*

```
BRAINS: give characters their behaviour in the level editor (the "Brain and path editor" card). Pick a character
(or a crew member, a dog) in Edit and the panel shows:
Brain: idle, wander, patrol, follow, skittish, soar, coil, or a game's own (kit.brain) - tap to change it
Route: Add point puts the next patrol point at the cursor; Clear route starts again (patrol brains and crew walk it)
Area: Area here makes its wander area round the cursor (8 x 8 m; Bigger / Smaller)
Speed: Slower / Faster; Pause: how long it waits at each route point
In Edit, every character's route is drawn on the ground (orange line, a ball at each point) and wander areas as
boxes, so you can see who goes where. Play to watch them do it.
```

kit: `brainNames`, `routeLines`

## brief

*kits · on · needs looks, ui*

```
BRIEF: a character written the way a character artist works, in layers, read into a look (kits/looks), and a look
written back out as a brief. No AI is needed: it reads the terms and numbers artists use.
proportions  "man, 1.85 m, 7 heads, shoulders 3 head-widths, short legs, long arms"
silhouette   "square, top-heavy"  (round · square · triangle; top-heavy, pear, lanky, stocky)
masses       "barrel chest, thick neck, big hands, thin forearms, muscular, a bit of a gut"
face         "wide jaw, small deep-set eyes, heavy brow, broken nose, thin lips, angry, green eyes"
hair         "short black hair, full beard"
clothing     "navy work jacket open over a white undershirt, sleeves rolled, jeans, boots"
colours      "skin deep brown; rust, navy, off-white"
motion       "heavy, slow to start"
Any number can also be given exactly as "<name> x<number>" (shoulders x1.12, jaw x1.3, fat x0.4), which is how a
look is written back. kit.readBrief(brief) -> look, kit.writeBrief(look) -> brief, kit.briefLayers().
The library keeps looks on this device and in files: kit.saveLook(look, name), kit.savedLooks(), kit.loadLook(name),
kit.deleteLook(name), kit.lookFile(look) -> file text, kit.readLookFile(text) -> look, kit.castLook(id, look).
```

kit: `briefLayers`, `castLook`, `deleteLook`, `loadLook`, `lookFile`, `readBrief`, `readLookFile`, `savedLooks`, `saveLook`, `writeBrief`

## builder

*kits · on · needs cast, character, hero, camera, ui, input, rig, motion, creatures*

```
BUILDER: the character builder. Menu > Character opens a panel down the side: pick the hero or a cast design,
shape the body (preset, height, build, shoulders, hips, head, arms, spine, posture, joints), its colours and how it
moves, and watch it change live. Save writes it into the game file (`hero`, or `cast`); Place one puts a character
of that design in the world (recorded in the game file); Game file shows the whole file to copy into a new game.
B opens it on the keyboard.
```

kit: `builder`

## cast

*kits · on · needs character, motion, hero, sound · uses nav*

```
CAST: a game's characters as data. Designs live in the game file's `cast` (made with the character builder or by
hand), and characters are things placed from them, each with a simple brain:
"cast": { "guard": { "name": "Guard", "body": "man", "height": 1.9, "build": 0.8, "colors": { ... }, "movement": "heavy" } }
{ "type": "character", "design": "guard", "at": [x, y, z], "yaw": 0, "brain": "patrol", "route": [[x, z], ...] }
Brains: 'idle' (stands, fidgets), 'skittish' / 'soar' / 'coil' (the spider, eagle and snake behaviours), 'wander' (strolls round its spot, or `area` [x0, z0, x1, z1]), 'patrol' (walks
`route` on a loop), 'follow' (keeps near the hero; `run` to keep up). A game adds its own with
kit.brain(name, (opts) => (c, dt) => { c.intent.world = true; c.intent.wx = ...; c.intent.wz = ...; }), where opts is the
placed thing (so a brain can read its own fields).
```

kit: `brain`, `design`, `designs`, `spawnCharacter`

## catalogue

*kits · on · needs level · uses materials, setpieces, library, pieces, creatures, enemies, props, items, economy, interiors, levelgen, weather, music*

```
CATALOGUE: every piece the generator can plug in, labelled and sorted. Each entry says what it is, what it is for
(tags), how much ground it takes, which kits it needs, and how to place it: spec(x, z, opts) gives the things.
categories   bodies, creatures, enemies, people, rides, ground, play, puzzles, props, buildings, setpieces, nature, water,
lights, items, goods, maps, weather, music, ambience
an entry     { id, cat, label, what, tags, size: [w, d], needs: [kits], spec(x, z, opts) -> [things] }
"game" entries (maps, weather, music, ambience) give a part of the game file instead of things.
No names and no stories: a piece is described by what it is ("broad adult body", "eight-legged climber").
What other games in the repository have that is not in Greybox yet is in CATALOG.md (made by tools/catalogue.js),
under "To bring in", with where it lives.
kit.catalogue(filter) -> entries ({ cat, tag, text, ready }), kit.catalogueSpec(id, x, z, opts) -> things,
kit.cataloguePlace(id, x, z, opts), kit.catalogueDress({ area, tags, n, seed, avoid }) -> things placed at free spots
(avoid: things already there), kit.catalogueGame(id) -> the game-file part.
```

kit: `catalogue`, `catalogueCats`, `catalogueDress`, `catalogueGame`, `cataloguePlace`, `catalogueSpec`

## changes

*kits · on · needs pitch*

```
CHANGES: "if this, then that" for a game the prompter made. Plain words ("make it harder and add spiders, at night")
are matched against a table of rules, each of which changes the plan the game was built from (kits/pitch); the game
is then built again from the same seed, so only what was asked for changes. No AI: only what Greybox's tools can do.
harder / easier                    the difficulty            more / fewer foes        how many
add spiders (goblins, archers, ogres, rats, bandits ...)    remove spiders / no enemies
bigger / smaller                   the size                  at night / sunset / dawn / day, day and night
rain / storm / fog / snow / clear  the weather               spookier / cozier / epic / brighter   the mood
turn it into a castle (maze, island, tower, rooftops, arena, town, dungeon, obstacle course, sky ...)
add a dungeon (town, arena, course) next to it               add a shop / remove the shop
add an elder (merchant, guard, friend, stranger)             call it <name>
another layout / new map           a new seed, same plan
add textures / make it greybox style   the look: materials everywhere, or the plain grey grid
stone walls / wooden floor (brick, metal, tiled, ice, grassy, sandy ...)   the materials
add (or remove) gardens, a farm, a market, a camp, launch pads, portals, signposts, fog of war, cooking, a herb garden,
errands; fences; houses you can enter; always day
kit.changePlan(plan, text) -> { plan, did: [what changed], missed: [words it did not understand], reseed },
kit.changeOptions(text) -> faded options for what is typed so far (nothing for an empty box).
```

kit: `changeOptions`, `changePlan`

## checker

*kits · on · needs level, ui, input, hero, motion · uses economy, enemies, quests, missions, levelkit, items, cast, editor, health, nav, links*

```
CHECKER: reads a game and says, in plain words, what will go wrong before anyone plays it.
errors     things that break the game: a thing type nothing makes, a locked door with no key anywhere, a quest that
cannot be finished (not enough enemies of that kind, not enough coins in the world, a recipe or a shop
good that does not exist, a goal outside the level), a mission or quest that names one that is not there,
a character design that is missing
warnings   things that will probably go wrong: something placed inside a wall or below the floor, the hero starting
inside something, defeat goals or enemies without the health kit (nothing can die), a shop selling what
is not for sale anywhere
reach      places that matter (pickups, shops, signposts, portals, quest places) she cannot walk to from the start
(path-finding; launch pads count; places up high are only tips, a jump or a climb may get there)
tips       things worth a look: no checkpoint in a game that has health, a key with no door, flags only code can set,
a very large number of pieces
Menu > Check game (F10) lists them; tap one to go there (in the editor, it is picked). kit.checkGame() -> { errors,
warnings, tips, items: [{ level, text, at, spec }] }. tests/check_game.js runs it on a game file from the command
line and prints the report.
```

kit: `checkGame`

## cloth

*kits · on · needs character, render · uses weather, hero*

```
CLOTH: capes and skirts that really hang, swing and drape (verlet cloth in world space, kept off the body by
capsules that follow the skeleton: torso, thighs, shins). A design's extras take them:
"extras": { "cape": { "length": 1, "width": 0.6, "color": "#7a2a2a" },
"skirt": { "length": 0.5, "flare": 1.3, "color": "#335" } }   (a long skirt is a robe or a dress)
The cape pins behind the shoulders; the skirt rings the hips. Wind from the weather kit stirs both. Each piece is
one mesh with a few hundred points; characters far from the camera (over 40 m) rest instead of simulating.
Kit: cloth(c) lists a character's cloth pieces; clothWind(x, z) sets a breeze.
```

kit: `cloth`, `clothWind`

## combat

*kits · on · needs character, motion, input, camera, render, sound, rig, hero, ui · uses items*

```
COMBAT: lock-on fighting movement (from greybox v22's 24-combat.js), for every player.
Lock on (Caps Lock, D-pad up, LOCK): face the nearest person or creature ahead, strafe round them with the stick,
and the camera keeps you both in view. Press again (or let them get away) to let go; press with another in view
to switch.
While locked:  roll (Q, RB, ROLL) dodges: a quick sidestep in the stick's direction, untouchable for a moment;
kick (F) from 2 to 5 m lunges in and strikes (a kick, or a swing of what she holds).
Knocked back:  roll or jump during the stagger breakfalls into a roll and she is straight back up.
Targets are every other character and whatever kits register with gb.items.target (the city's people ...). A brain
can fight too: c.intent.lock = true locks on, like a player pressing LOCK.
```

kit: `lockOn`, `lockTarget`

## crew

*kits · on · needs character, motion, level, sound, render, ui, camera, rig, hero · uses items, cast, levelkit, nav, hiding*

```
CREW: a security firm's field crew that hunts shapeshifters (from greybox v22's 25-crew.js and 25-security.js).
Crew members are full characters (they run, climb, get knocked down and go limp like anyone), placed as things:
{ "type": "crew", "role": "scout" | "tech", "at": [x, y, z], "route": [[x, z], ...], "item": "baton", "hp": 3, "keys": ["red"] }
Seeing her: a crew member who sees something no person should do (a beast form, a transformation, a partial shift,
a glide, a tail hang, a power used) within 25 m with a clear line of sight, or who is hit by her, goes on alert
("!") and radios everyone within 35 m.
Scout: runs her down, flanks, strikes with a readable wind-up (dodge it, block it, or take the knock), throws stones
from range, knocks a melee item out of a guard, hops over low cover, goes through doors (locked ones with a key
in its keys) and pulls the lever of a gate in its way. One crew member attacks at a time.
Tech: keeps 11-19 m away with a tablet and sends a camera drone. If the drone tracks her for 4 s on the ground in
human form, away from bystanders, it drops a capture net (mash jump, roll or kick to rip free, or tear it with a
power). A Tech throws a jammer that blocks powers, shifts and transformations within 6 m for 5 s, and once she
fights back, fires a telegraphed taser.
Hits on them: a Scout takes 3, a Tech 2 (a heavy hit counts twice); before that, a hit staggers them. Down for good,
they stay down. Losing them: out of sight for 4 s (6 for a Tech), they search where she was last seen ("?"),
then calm down and go back to their route.
```

kit: `crewMembers`, `drones`, `jammed`, `securityTech`, `suspicious`

## debris

*kits · on · needs render, level · uses health, enemies, levelkit*

```
DEBRIS: thousands of tumbling chunks for one draw call, and stains where wet ones land. Chunks fall, bounce, slide
to a stop on the ground and on block tops, then fade. Blasts throw dirt; breakables throw their own chunks; with
"debris": { "foes": true } a beaten foe pops into cubes of its colours (a toy-like finish, not gore). Wet bursts
(paint, mud, slime, juice) leave flat splats in a ring buffer.
Game file: "debris": { "max": 3000, "stains": 1500, "foes": false, "life": 6 }.
Kit: debrisBurst(x, y, z, n, { color | colors, size, speed, up, wet, from: {x, z} }), debrisCount(), stainCount().
Things: { "type": "splatter", "at": [x, z], "color": "#c03", "n": 30 } (a burst when placed, e.g. a painted wall).
```

kit: `debrisBurst`, `debrisClear`, `debrisCount`, `stainCount`

## decals

*kits · on · needs render, level, character · uses weather*

```
DECALS: flat marks on the ground in one ring buffer (one draw call, the oldest fade and give way): footprints in
snow, sand and mud (anyone walking leaves them: on snow floors, sand, mud and dirt, and everywhere while it snows),
scorch marks where bombs and blasts land, splats. Game file: "decals": { "prints": "auto" | "always" | "never", "max": 600 }.
Kit: decal(x, z, opts) with opts { size, color, yaw, life, shape: 'print' | 'round' }, decalCount().
```

kit: `decal`, `decalCount`

## devotion

*kits · on · needs ui, character, render, level · uses health, economy, particles, post, director, weather, boons, missions, interact, sound, hero*

```
DEVOTION: the favour of a hidden god. Something old watches what she does, and she does not know what it likes.
Each god has a hidden temper (hearth, war, wild or coin): the same deed pleases one and angers another. Her deeds
(helping, resting, petting, harvesting, cooking, trading, finding places, fighting, bosses, hurting the harmless,
breaking things) add to its kindness or its wrath; both fade, so old deeds are forgiven. From the balance it names her:
unknown (it has not made up its mind), favoured (kindness at least twice wrath), scorned (wrath at least twice
kindness), watched (both: kind one day, cruel the next), unnoticed (she has done little it cares about).
A new name comes with an omen (a flash, a sound, a line from someone nearby). Scorned brings punishments now and then
(lightning beside her, a storm, foes from out of sight); favoured makes small gifts turn up. At an altar she can pray:
it says what stirred it lately (so she can learn its temper), favoured prayers heal and bless, scorned ones can be
bought off with an offering, watched ones are a coin toss.
Game file:
"god": true | { "temper": "hearth" | "war" | "wild" | "coin" | "random", "name": "the Hidden One", "punish": true }
{ "type": "altar", "at": [x, z] }    a stone altar to pray at (placing one also wakes the god)
Kit: god() -> { temper (hidden: tests only), title, kind, wrath, act, log }, godDeed(kind, k), godPray(), godTitle(t).
Events: godTitle (title, was), godDeed (kind, k), godAnswer (what), godPunish (what).
```

kit: `god`, `godBolt`, `godDeed`, `godPray`, `godTemper`, `godTitle`

## dialogue

*kits · on · needs ui, input, character, hero, motion, interact, sound, camera · uses missions, quests, economy, items, cast, looks, health, portraits*

```
DIALOGUE: characters to talk to, with branching choices, conditions and memory.
Game file:
"dialogues": { "smith": { "start": "hello", "nodes": {
"hello": { "who": "Smith", "text": "Need a blade?", "choices": [
{ "text": "Show me your wares.", "do": [{ "openShop": "Forge" }] },
{ "text": "Any work going?", "goto": "work", "if": { "quest": "rats", "state": "hidden" } },
{ "text": "How are the rats?", "goto": "rats", "if": { "quest": "rats", "state": "active" } },
{ "text": "Bye." } ] },
"work": { "text": "Rats in my cellar. Clear them and the next blade is free.", "do": [{ "startQuest": "rats" }] },
"rats": { "text": "Still squeaking down there." } } } }
{ "type": "npc", "at": [x, y, z], "yaw": 0, "name": "Smith", "design": "smith" (a cast design) or "look": {...}, "dialogue": "smith",
"brain": "idle" | "wander", "color": "#c97b3a" }
A node has who (default the speaker's name), text, then choices (each with text, goto, if, do), or next (a node to go
on to), or nothing (the talk ends). `if` (on a node's choices, or a node's "if" to skip it): { "quest", "state" },
{ "flag" }, { "notFlag" }, { "money" } (at least), { "good": "herb", "n": 2 }, { "item" }, { "seen": "nodeId" },
{ "notSeen" }. `do` takes any trigger action (toast, give, startMission, setSwitch ...) and also startQuest,
completeQuest, questFlag, setFlag, clearFlag, giveGood ([name, n]), money (n; negative takes), openShop, heal, talk.
Talking (E / X / USE near the speaker): the world holds still, the box shows the speaker's portrait, name and the line
typing out; tap or press to go on; choices by tap, number keys or up/down and A. What was said and the flags are kept
in the save. Menu > Dialogue (F11 on keyboards) edits dialogues on the phone and tests them.
kit.talk(id, speaker), kit.dialogueFlag(name, on), kit.dialogueSeen(id, node), kit.npc(spec). Events: 'talkStart' (id),
'talkLine' (id, node), 'talkEnd' (id).
```

kit: `dialogueFlag`, `dialogueSeen`, `endTalk`, `npc`, `npcs`, `talk`, `talkChoose`, `talking`, `talkNext`

## director

*kits · off (switch on) · needs character, hero, level · uses enemies, health, economy, nav, hiding*

```
DIRECTOR: keeps the pace of play. It watches how intense things are for player one (hurt, foes chasing, low health)
and runs a gentle cycle: build up, a peak, then a rest.
"director": { "quiet": 40, "rest": 20, "max": 4, "enemies": ["grunt", "archer"], "rewards": ["gem", "coin"],
"hearts": true, "treats": true }
- Too quiet for `quiet` seconds (nothing chasing her, nothing hurt her): a small group of foes comes from out of
sight (18-28 m off, on ground she can walk to) and searches for her. Groups grow a little each time (up to `max`).
- After a hard stretch (intensity high) it holds off for `rest` seconds; if she is low on health a heart turns up
near her (with kits/health).
- While she explores, now and then a reward (`rewards`) is put somewhere ahead of her worth walking to.
Off unless the game file has "modules": { "director": true } (the section is optional). Without "enemies" it uses
the kinds already in the level. kit.director() -> { intensity, phase, quiet, waves, spawned }, kit.directorNow()
starts a wave at once. Events: 'directorWave' (group), 'directorRest', 'directorReward' (spec).
```

kit: `director`, `directorNow`

## dressing

*kits · on · needs render, level · uses materials, nature, links, seats, streets, interact, economy, health, weather, missions, hero, sound, ui*

```
DRESSING: the small things that make a place lived in: props, gardens, village squares and house yards.
{ "type": "decor", "kind": "well", "at": [x, z], "yaw": 0, "seed": 3 }
{ "type": "garden", "area": [x0, z0, x1, z1], "kind": "flowers" | "vegetables" | "orchard" | "herbs", "fence": true }
{ "type": "square", "area": [x0, z0, x1, z1], "middle": "fountain" | "well" | "statue", "stalls": 3 }
houses take "yard": true (barrels, a woodpile, planters, hay ... by the house's style, beside the walls, off the door)
Decor kinds (kit.decorKinds()): well, barrel, barrels, crates, haybale, hay, woodpile, cart, stall, planter,
flowerbed, vegpatch, scarecrow, campfire, tent, picnic, fountain, statue, trough, beehive, mailbox, birdbath, pond,
sack, anvil, lantern, bush-pot. Each is one small mesh in its own colours (seeded), solid where it stands up
(she can climb onto barrels, crates and carts); beds, patches and ponds are walkable. A garden lays out beds and
rows with a path through the middle (and a fence with a gate, kits/links); an orchard plants fruit trees
(kits/nature). A square paves the ground and puts a fountain, well or statue in the middle, market stalls, benches
and lamps round it.
Using them (E / USE): rest by a campfire (full health, she comes back there), sleep in a tent (till morning, full
health, saved), drink at a well or fountain (+20), harvest a vegetable patch, pick apples in an orchard, collect
honey, pick herbs in a herb garden (goods: vegetable, apple, honey, herb; they grow back), cook at a campfire (soup:
2 vegetables; stew: 2 vegetables + herb; jam: 3 apples; apple pie: 2 apples + honey; better food heals more and
sells for more), buy at a market stall (a shop with
its own wares, open 7:00 to 21:00 unless "hours" says; "shop": false for a plain stall), craft at an anvil, read the mail (a few coins). "use": false on a
piece turns this off; "dressing": { "growSpeed": 2 } in the game file makes crops grow back faster.
kit.decor(kind, x, z, opts), kit.garden(area, kind), kit.square(area, opts), kit.decorKinds(), kit.dressYard(house).
```

kit: `decor`, `decorKinds`, `dressYard`, `garden`, `square`

## economy

*kits · on · needs character, level, render, sound, ui, hero, interact · uses missions, items, health, hud*

```
ECONOMY: money, a pouch of goods, pickups, shops, crafting and loot. On by default; a game tunes it in the game file:
"economy": {
"currency": "Coins", "start": 0, "magnet": 2.5,
"goods":   { "potion": { "label": "Potion", "price": 10, "heal": 40, "color": "#ff5a7a" }, "herb": { "price": 2 } },
"recipes": [ { "make": "potion", "from": { "herb": 2 }, "n": 1 } ],   ("at": "fire" for food cooked at a campfire)
"loot":    { "grunt": [ { "what": "coin", "n": [2, 5] }, { "what": "potion", "chance": 0.2 } ] }
}
Goods are stackable things in the pouch (materials, potions, gems); items (bat, bow...) are the items kit's weapons
and tools, and a shop or a pickup can hand those out too. A good with "heal" can be used (kit.useGood) to heal.
Things:
{ "type": "pickup", "what": "coin" | a good | an item, "at": [x, y, z], "n": 1, "respawn": 0 }   walk over it
{ "type": "shop", "at": [x, y, z], "yaw": 0, "name": "Market", "sells": ["potion", "bat"], "buys": true, "bare": false }
(bare: no booth is drawn: the shop is another thing's counter, such as a market stall)
{ "type": "workbench", "at": [x, y, z], "yaw": 0 }                                                crafting
Enemies drop their kind's loot when they die (loot[kind], or the enemy kind's own "loot").
kit.money(c), kit.earn(n, c), kit.spend(n, c) -> bool, kit.giveGood(name, n, c), kit.goods(c), kit.hasGood(name, n, c),
kit.takeGood(name, n, c), kit.useGood(name, c), kit.buy(name, c), kit.sell(name, c), kit.craft(name, c),
kit.canCraft(name, c), kit.recipes(), kit.defineGood(name, def), kit.dropLoot(table | [entries], pos), kit.pickup(what, x, y, z, n),
kit.openShop(name), kit.openCrafting(). Events: 'money' (c, total, change), 'goods' (c, name, count), 'bought' (c, name),
'sold' (c, name), 'crafted' (c, name), 'picked' (c, what, n). Money and goods of the players go into the save.
```

kit: `addRecipe`, `buy`, `canCraft`, `closeShop`, `craft`, `defineGood`, `dropLoot`, `earn`, `giveGood`, `goods`, `hasGood`, `lootTable`, `money`, `openCrafting`, `openShop`, `pickup`, `pickups`, `recipes`, `sell`, `spend`, `takeGood`, `useGood`

## edges

*kits · on · needs render, level · uses hero, levelgen*

```
EDGES: glowing stage edges, so on a phone she always knows where the drop is. Every block top that stands well above
what lies beyond it gets a thin glowing strip along the sides that drop away (the side against a wall or a neighbouring
block of the same height stays dark). Strips glow brighter as she nears them and pulse a little. Rebuilt when the level
changes. Found by stepping along each top's edges and asking the level for the ground just outside.
Game file: "edges": true | false | { "drop": 2.5, "color": "#ffcf3a", "min": 1.2 }. Without it, edges glow on the map
kinds made of drops (skycourse, obstacle, rooftops, tower, lanes). Kit: edgeGlow(on), edgeRuns() -> number of strips.
```

kit: `edgeGlow`, `edgeRuns`

## editor

*kits · on · needs render, ui, input, camera, level, character, hero*

```
EDITOR: build and change the level in the running game, made for a phone first (from the "Level editor on phone"
card). Edit (the menu button, or F2) freezes the world and puts a cursor on the ground:
move the cursor (or what is picked) with the stick / WASD; drag the right side (or the mouse) to look round;
tap a thing to pick it (it gets a box round it); the panel then moves it up and down, turns it, sizes it,
changes its kind (a crate to a ball, a bench to a chair), copies or deletes it;
Add places any thing type at the cursor; Undo steps back; Play goes back to the game with the changes in it.
Everything edited is the game file's `things`, so Save file downloads the new game.greybox.js (or Copy puts it on
the clipboard), and Keep stores it on this device: index.html?boot=draft opens the kept one. Things a content pack
or the game's code places are not in the game file; Copy pack into file (on the panel) adds the pack's things to it
so they can be edited too.
```

kit: `edit`, `editAdd`, `editCursor`, `editDelete`, `editDuplicate`, `editing`, `editKeep`, `editMove`, `editPick`, `editPickAt`, `editSelected`, `editSize`, `editTurn`, `editUndo`

## enemies

*kits · on · needs character, motion, level, sound, render, ui, hero · uses health, items, cast, nav, hiding*

```
ENEMIES: a general enemy kit for any game. Kinds are data in the game file; enemies are things:
"enemies": { "grunt": { "body": "man", "colors": { "spine": "#c0503a" }, "sight": 18, "fov": 120, "hearing": 12,
"attack": "melee" | "ranged" | "charge" | "bite", "damage": 12, "reach": 1.6, "windup": 0.45,
"speed": 1, "health": 40, "flee": 0.25, "group": "camp", "item": "baton" } }
{ "type": "enemy", "kind": "grunt", "at": [x, y, z], "route": [[x, z], ...], "area": [x0, z0, x1, z1], "post": true }
route: patrols it · area: wanders in it · post: stands guard where it is (and turns to look round)
A kind can be a creature: "species": "spider" (its bite lunges and knocks). Built in: grunt, archer, brute, biter (spider), beetle.
"boss": true on an enemy marks it a boss (kits/springs gives bosses weight).
Senses: sight (range, a cone, a clear line), hearing (noise: running, hard landings, fights, kit.noise(at, loud)), and
being hit. Seen, it is not sure at once: a meter over its head fills (fast close up, slower far off, twice as slow
when you crouch, slower still when you keep still; `notice` seconds in a kind, 0 = at once). Part full it stops and
stares ("?", mode 'suspect'), and if you slip out of sight it goes to look. Full: it goes on alert (a "!") and raises
the alarm in its group within 30 m. Lost: it searches where
you were last seen ("?"), then goes back. Fighting: at most two attack at once (per group); the rest circle at a
distance and wait their turn. melee: a telegraphed swing (wind-up, then the hit) · ranged: lobs a stone from range
and keeps its distance · charge: a running ram that flings · bite: a lunge. Hurt below its flee share of health
(with kits/health), it runs, then comes back. It walks round walls and cliffs (kits/nav).
Events: 'enemyAlert' (c), 'enemySuspect' (c), 'enemyAttack' (c, kind), 'enemyLost' (c).
```

kit: `enemies`, `enemy`, `enemyKind`, `noise`

## evenings

*kits · on · needs render, level, weather, walkers · uses houses, villagers, hero*

```
EVENINGS: the village at night. From dusk some house windows light up, street lamps glow and the campfire throws
light; villagers (kits/villagers) walk home to the nearest house door and go in, and come back out in the morning
(the lamplighter stays out all night); market stalls close (kits/dressing gives them hours). It follows the clock of
kits/weather ("daynight" in the game file, kit.setHour). A few real lights (3 by default) move to the lamps and fires
nearest her, so the cost stays the same however many lamps a village has; they are only made when the game's clock
can reach night.
"evenings": { "home": true, "lights": 3 }    home: false keeps villagers out; lights: 0 for glowing bulbs only
kit.evening() -> { lit, home: n gone in, lamps, lights }.
```

kit: `evening`

## extras

*kits · on · needs character, render · uses hero, cloth*

```
EXTRAS: the bones a character design has beyond Greybox's own skeletons (from the owner's other games): wings, a
tail, ears, long hair, a cape, horns, antennae. Each is built onto the nearest joint and moves on its own:
wings fold at rest, spread and beat when the character is in the air; tails, hair and capes swing behind and trail
with speed; ears and antennae bob.
a design (cast, character, hero) may say:
"extras": { "wings": { "kind": "feather" | "membrane" | "insect" | "fairy", "span": 1.6, "color": "#fff" },
"tail": { "kind": "fluffy" | "thin" | "reptile" | "curled", "length": 0.8, "color": "#c84" },
"ears": { "kind": "pointed" | "animal" | "long" | "round", "length": 0.12, "color": "#..." },
"hair": { "kind": "ponytail" | "braids" | "long" | "dreads", "length": 0.5, "count": 1, "color": "#..." },
"cape": { "length": 1, "width": 0.6, "color": "#..." },
"horns": { "length": 0.2, "color": "#..." }, "antennae": { "length": 0.25, "color": "#..." } }
Sizes are metres. People and creatures both take them. kit.extras(c) lists a character's, kit.setExtras(c, extras).
```

kit: `extras`, `setExtras`

## faces

*kits · on · needs character, render · uses health, enemies, hero*

```
FACES: everyone with the block skull gets a live face: eyes that blink, brows, a mouth, and cartoon marks (sweat,
dizzy stars, a cross vein, a !). Twenty named faces are set by brow tilt and lift, how open the eyes are, the eye
shape and the mouth. Which face shows comes from what is happening (hurt, knocked about, swinging, chasing, low on
health, talking, cheering, down) and from a temperament that colours the quiet moments (cheery, calm, hype, stoic,
regal, tired, cocky, grump, nervous, kid, eerie). Faces ease between each other rather than snap.
Game file: "faces": false turns them off; a design may say "temper": "grump". Kit: setFace(c, name, secs),
faceOf(c) -> name, faceNames(), temperOf(c). (Smooth-skin looks keep the face their look was made with.)
```

kit: `faceNames`, `faceOf`, `setFace`, `setTemper`, `temperOf`

## find

*kits · on · uses catalogue, materials, levelgen*

```
FIND: search Greybox in everyday words, offline. "wooden floor", "chair", "slippery", "enemy that shoots",
"moving platform", "save the game", "publish as an artifact" -> the pieces, materials, things, map kinds, game-file
sections and kit calls that do it, each with how to use it. Words are widened with a table of everyday synonyms
(WORDS below), so it understands what people mean while they are making a game, not only the engine's own names.
kit.find(text, n) -> [{ name, kind, what, use, score }]. tools/catalogue.js writes the same index to
catalogue/index.json, and `node tools/find.js "wooden floor"` searches it from the command line with no browser.
```

kit: `find`, `findIndex`, `findWords`

## flow

*kits · off (switch on) · needs ui, hero, character, level, render, motion, camera · uses quests, missions, health, economy, hud, sound*

```
FLOW: how a game ends and moves on: winning, losing, lives, a time limit, portals and levels.
"flow": { "win": "quests", "lives": 3, "timer": 180, "survive": false, "winText": "...", "loseText": "..." }
"levels": [{ "id": "cave", "title": "The cave", "spawn": [x, y, z], "things": [...] }, ...]
{ "type": "portal", "at": [x, y, z], "to": "cave" | "world" | [x, y, z] | "next" | "end", "label": "Into the cave" }
win: "quests" (every quest done; the default when there are quests), "quest:id", "missions", "event:name" (a game's
own gb.emit), "none". A portal with "to": "end" wins too. Winning shows a card with the time, coins, deaths and
quests done, and Keep exploring, Next level (when there is one) and Play again.
lives: how many times she can fall before the game is over (0 = no limit); shown in the corner. A timer counts down
in the corner: at zero the game is lost, or won with "survive": true. Game over: Try again (back at the checkpoint
with full lives) or Start over.
Portals: a glowing arch. Walking in fades the screen and takes her to a place ([x, y, z]), to another level of the
game file, back to the world ("world"), or to the next level in the list ("next"). A level replaces the world's things
with its own while she is there (the game file is not changed); the way back puts the world back and her beside the
portal she took. The level she is in is kept in saves.
Off unless "modules": { "flow": true }. kit.flow() -> { level, lives, timeLeft, won, lost, stats },
kit.gotoLevel(id), kit.win(why), kit.lose(why). Events: 'gameWon', 'gameLost', 'levelEnter' (id).
```

kit: `flow`, `gotoLevel`, `levels`, `lose`, `win`

## forms

*kits · on · needs character, creatures, motion, sound, render, ui, input, camera · uses props*

```
FORMS: shapeshifting (from greybox v22). A person turns into a creature (the Shiba, spider, rat, snake, eagle or
giant flying ocelot) and back. The skeleton reshapes in place: every joint of the old skeleton slides to a matching
joint of the new one (heads to heads, arms to front legs or wings, legs to legs, spines and tails to spines and tails,
left to left), the new bones stretching as they go, while she keeps moving. What she carries drops in a pile; back
as herself nearby, she picks it up again.
N / hold LB / Transform: the next form · U: back to herself
A design's moves.forms lists the forms it may take (all of them if it doesn't say); the game file's forms limits
the whole game.
```

kit: `form`, `transform`

## gaps

*kits · on · needs character, hero, ui · uses juice, sound, particles*

```
GAPS: jumps worth a name. A gap is a take-off box and a landing box; leave one and land in the other in one jump and
it scores with its name ("Fountain Gap!"). Big jumps score anyway: Big air (long hang time), Long jump (far), Step up
(landing well above the take-off), Drop in (a long fall landed on her feet), Wall kick (off a wall jump).
Scores feed the combo counter when kits/juice is on; a gap scores full the first time, half after that.
{ "type": "gap", "name": "Fountain Gap", "from": [x0, z0, x1, z1], "to": [x0, z0, x1, z1], "points": 300 }
Game file: "gaps": { "auto": true } ("auto": false keeps only named gaps). Kit: gaps() -> found list, gapScore().
Event: gap (name, points).
```

kit: `gaps`, `gapScore`

## glaze

*kits · on · needs render, level · uses materials*

```
GLAZE: a glazed-toy look. Every level piece becomes porcelain, glazed ceramic, enamel, brass, wood or leafy glaze in a
warm named palette, each with a soft rim of light round its silhouette (a fresnel rim added to the standard
material), so the world reads like painted figurines on a shelf. Picked from each piece's colour and shape: grey
walls take the palette's wall colours (varied by place), floors and flat tops the pale glazes, browns turn to wood,
greens to leaf glaze, steel greys to brass, bright marks (start, finish, keys, movers) keep their colour as enamel.
Game file: "look": "glazed", or "glaze": { "palette": "town" | "coast" | "forest" | "ruins" | "home", "rim": 1 }.
Kit: glazeMat(kind, colour) -> a shared material (porcelain, ceramic, enamel, brass, metal, wood, leaf, stone, glow);
glazeLook(on, palette); glazeState(). Colours may be palette names (terracotta, teal, mustard ...) or CSS colours.
```

kit: `glazeLook`, `glazeMat`, `glazeState`

## goals

*kits · on · needs render, character, sound, ui*

```
GOALS: rings to pass through (in the sky for a flyer or a mount, in the water for a swimmer) and flags on high
tops (from greybox v22's 28-goals.js). Anyone a player controls collects them, riding or in any form.
{ "type": "ring", "at": [x, y, z], "r": 3, "toward": [x, y, z] }   the hole faces `toward` (the next ring)
{ "type": "flag", "at": [x, y, z] }                                  y = the top it stands on
Found ones are remembered in this browser (per game title) and count in kit.goals(); missions can wait for them
(gb.on('goal', (kind, n, total) => ...)). The Tune panel's "Clear rings and flags" starts again.
```

kit: `clearGoals`, `flag`, `goals`, `ring`

## haze

*kits · on · needs render · uses level*

```
HAZE: low mist that pools in the low ground and thins with height, lit warm where you look toward the sun. Valleys,
lakes and pits fill with it, hilltops stand clear, and the far side of a basin goes soft. Done inside the materials'
shaders (the mist is summed along the line from the camera to each pixel, by height), so it costs no extra pass and
works on phones, with any look, see-through and the post kit. It dims at night with the sun.
Game file: "haze": true | { "density": 1.5, "height": 4, "base": 0, "color": "#e8d6b4" } (height = metres for the mist
to thin to a third; base = the height it pools from; terrain lakes and pits sit lower and get thicker mist).
Kit: haze(values | false), hazeState().
```

kit: `haze`, `hazeState`

## health

*kits · off (switch on) · needs character, motion, level, render, sound, ui, camera, hero*

```
HEALTH: hit points, damage, death and coming back, for every character. A game switches it on with
"modules": { "health": true } and can tune it in the game file:
"health": { "players": 100, "others": 50, "falls": true, "respawn": 2.5, "invincible": 1, "drop": "heart" }
What hurts: anything that knocks, staggers or flings a character (a hit, a kick, a thrown crate, a car, the wrecking
ball, a crew strike: lighter knocks hurt less), hard landings (a roll out of it halves it), hazard areas, and falling
out of the world. After a hit there is a moment of invincibility (the body flickers). At 0 a character dies: it goes
limp; a player comes back at the last checkpoint after a moment with full health (and a game can say otherwise); others
stay down (and may drop a heart, with the inventory kit). A design can set its own "health" (cast or builder).
{ "type": "hazard", "area": [x0, z0, x1, z1], "y": 0, "dps": 25, "kind": "fire" | "spikes" | "acid" }   hurts while inside
{ "type": "heart", "at": [x, y, z], "amount": 25 }                                                    walk over it to heal
kit.damage(c, amount, from), kit.heal(c, amount), kit.health(c) -> { hp, max, dead }, kit.setMaxHealth(c, max),
kit.kill(c), kit.revive(c). Events: 'hurt' (c, amount, from), 'healed' (c, amount), 'died' (c, from), 'revived' (c).
```

kit: `damage`, `heal`, `health`, `kill`, `revive`, `setMaxHealth`

## hiding

*kits · on · needs level, render, character, ui · uses hero*

```
HIDING: places to hide from enemies. Tall grass is a thing:
{ "type": "tallgrass", "area": [x0, z0, x1, z1], "height": 1.1, "color": "#79a848" }
Crouched in tall grass you are hard to see (an enemy has to be within about 2 m); standing still in it helps a
little, walking through it less. At night (kits/weather) everyone is harder to see, unless they stand near a lit
glow. Enemies (kits/enemies) and guards read gb.hiding.hidden(c): 0 = in plain sight, 0.9 = nearly invisible; it
shortens how far they see you and slows their noticing meter. A small "Hidden" eye shows on screen while you are
well hidden and there are enemies about. The grass sways and parts round anyone walking through it.
Kit: kit.tallGrass(x0, z0, x1, z1, height), kit.hidden(c) -> 0..1, kit.inGrass(x, z).
```

kit: `hidden`, `inGrass`, `tallGrass`

## houses

*kits · on · needs render, level · uses materials, hero, dressing*

```
HOUSES: village and town buildings with walkable roofs, seeded so a street of them is a street of different houses.
{ "type": "house", "area": [x0, z0, x1, z1] | "at": [x, z], "style": "cottage", "face": "s", "seed": 4,
"floors": 2, "wall": "#e8d8b0", "roof": "#b85a3a", "inside": true }
"yard": true puts things round it that suit its style (kits/dressing): planters, barrels, a woodpile, hay ...
"inside": true makes it a house she can walk into: the door stands open, the walls are hollow, there is a wooden
floor, a bed, a shelf, a table and stools, and while she is inside the roof and the walls in the camera's way are
hidden. (Not for the barn.)
Styles: cottage (one floor, shutters, flower boxes, chimney), house (two floors), shop (awning, big window, sign),
cabin (logs, porch), barn (red, big doors), townhouse (narrow, three floors, flat roof), tower (stone, pointed roof),
hut (small, straw roof). Without a style the size picks one. `face` is the door's side (s, n, e, w: towards -z,
+z, +x, -x); without it the door faces the nearest path, else south. Walls are solid; gable roofs are two ramps
she can walk up; the chimney, porch and awning are solid too. On hills a stone footing fills the gap under the
house. Plastered walls and roof shingles take the house's own colours with the textured look.
At night some windows light up (kits/evenings: kit.houseLights(on)); kit.houseDoors() -> where each door is.
kit.house(x0, z0, x1, z1, opts), kit.houseStyles().
```

kit: `house`, `houseDoors`, `houseLights`, `houseStyles`

## hud

*kits · on · needs ui, render, character, level, camera, hero · uses health, missions*

```
HUD: what a game shows on screen, styled once and reused. Each part appears only when the game uses it:
health bars        each player's, under the corner panel (with kits/health on); a small bar over anyone hurt lately
damage numbers     float up from whoever was hurt ("-8"), and heals in green
minimap            a radar of the level round player one, turning with the camera: walls, players, others, the
objective ("hud": { "minimap": true } in the game file, or kit.hudMinimap(true))
objective arrow    points at a place on the screen edge when it is off screen, with the distance (kit.hudObjective)
counters           a labelled number in the corner panel: coins, keys, score (kit.hudCounter('coins', 'Coins', 12))
"hud": { "health": true, "minimap": false, "damageNumbers": true, "enemyBars": true, "accent": "#ffb020" } turns parts
off or on and sets the accent colour. Missions' waypoints are drawn by kits/missions; the minimap shows them too.
```

kit: `hudCounter`, `hudMinimap`, `hudNumber`, `hudObjective`

## importer

*kits · on · needs level, ui, hero, motion*

```
IMPORTER: bring a world made in another game into greybox, as a thing in the game file.
{ "type": "world", "grid": ["....##..", ...], "legend": { "#": "wall", "~": "water" }, "colors": { "#": "#7b8189" },
"cell": 1, "spawn": [col, row], "climbable": false }
Tile kinds: floor, grass, path, sand, wall, building, water, tree, bush, rock, object, void (a space is void).
A world is a thing like any other: the game file places it, and removing it takes every piece away again.
kit.worldFromGrid(world)       place a tile world (recorded in the game file; it replaces the last one)
kit.worldFromImage(src, opts)  read a picture of a world (URL, File, Blob or canvas) by colour into tiles, then place it:
blue water, greens grass and trees, browns paths, greys walls
kit.gridFromImage(src, opts)   just the tiles, to look at or edit first
kit.bootImport(world)          open it as a NEW game in a window over this one (this one pauses; Close comes back)
kit.bootImportImage(src)       the same from a picture. Dropping a picture on the page does this, and so does
the Import button (a file picker, so it works on a phone)
node import_game.js other-game.html plays another HTML game, takes its world and writes a greybox game with it.
```

kit: `bootImport`, `bootImportImage`, `classifyColor`, `closeImport`, `gridFromImage`, `gridFromPixels`, `importedWorld`, `worldFromGrid`, `worldFromImage`

## injuries

*kits · on · needs character, motion, ui, hero · uses health, sound, particles*

```
INJURIES: a bad fight or a hard fall leaves a mark that lasts a while, instead of only costing a life. Where the
worst harm came from picks it: a fall hurts a knee (slower, and she limps), blows to the body crack a rib (less
most health), a beaten guard hurts an arm (her hits land softer). It heals by itself after a few minutes, at once
with a full rest (campfire, tent, bed) or a big heal, or with kit.treat() (a healer, a potion).
Also the body language of being hurt (for every person): under a third of their health they guard their ribs
with an arm and carry one shoulder low; an injured knee limps.
Game file: "injuries": { "on": true, "lasts": 180, "falls": 25, "hit": 0.35 } (needs "modules": { "health": true }).
Kit: injuries(c), injure(c, kind), treat(c, kind). Events: injured (c, kind), treated (c, kind).
```

kit: `injure`, `injuries`, `treat`

## interact

*kits · on · needs character, input, ui, motion*

```
INTERACT: anything in the world can offer an action to whoever is near it. The nearest one in front of a player's
character shows a prompt ("E  Pick up crate") and the interact button (E, controller X, the USE button) does it.
gb.interact.add({ name, pos: () => ({ x, y, z }), radius, prompt: (c) => 'Sit', use: (c) => ..., when: (c) => bool, priority })
`when` decides if it is on offer to that character right now; `priority` breaks ties (higher wins, e.g. dropping
what you carry beats picking up something else). Every character can interact: AI brains press 'interact' too.
```

kit: `interactable`, `removeInteractable`

## interiors

*kits · on · needs level, render, character, streets*

```
INTERIORS: enterable buildings (from greybox v22's 33-interiors.js; the body is ported by tools/port_interiors.py).
An interior is a hollow building on a footprint, one or more storeys high: walls with door and window openings
(doors swing open as she comes near), a ledge under each window outside, floor slabs with a stairwell and
switchback stairs between storeys (and up onto the roof), partition walls with doorways, and greybox furniture.
Inside, walls between the camera and her fade and the storeys above her are hidden, so she is always in view.
{ "type": "interior", "x0": 0, "z0": 0, "x1": 12, "z1": 9, "floors": 2, "doors": [["s", 1.6]], ... }   (fields below)
{ "type": "interior", "preset": "apartment" | "walkup" | "shop" | "subway", "at": [x, z], "floors": 4, "length": 30 }
kit.interior(spec) builds one from code; kit.furniture(type, x, y, z, rot) places a piece on its own.
```

kit: `furniture`, `furnitureTypes`, `inside`, `interior`, `interiorPreset`

## items

*kits · on · needs level, motion, character, sound, render, ui, input, interact, camera, rig, hero*

```
ITEMS: weapons and tools as small skeletons, drawn like everything else: joints and bones (from greybox v22). Each
item has grips (where hands lock on), sockets (tip, muzzle, nock) and, where it bends, moving joints: the baton
telescopes, the bow's limbs flex as the string draws, chains and nunchucks swing on physics. Any character can carry
them: one in hand, the rest in holsters on the back and hips or in a pocket.
Pick up: interact (E / X / USE).  Use: F / click (pointer locked) / X with nothing to pick up / ITEM USE.
Aim or guard (hold): right mouse / LT / AIM.  Throw it: T / RB while aiming.  Next item: Tab / d-pad right / ITEM.
Things: { type: 'item', item: 'bat', at: [x, y, z], yaw }.  The game file's items.start (and a design's items) are
carried from the start. Other kits add targets with gb.items.target((c) => [{ kind, o, pos, r, h, hit(dir, force, opts, by) }]).
```

kit: `defineItem`, `draw`, `give`, `held`, `inventory`, `item`, `itemTypes`, `onItemUse`, `take`, `useItem`, `worldItems`

## juice

*kits · on · needs render, character, ui · uses access, enemies, hero, camera*

```
JUICE: how hits feel. Hit-stop (the world catches for a few hundredths of a second when a blow lands), a glowing smear
behind a swung weapon, a combo counter that rewards variety (the same move again counts less; a new one grows the
multiplier; the chain banks after a quiet moment), and slow motion when the last foe in sight goes down.
Game file: "juice": { "hitstop": true, "trails": true, "combo": true, "slowmo": true, "trail": "#ffe2a0" } (all on).
Less motion (kits/access) turns off hit-stop and slow motion.
Kit: hitStop(secs, scale), slowMo(secs, scale), combo() -> { on, score, mult, names, best, total }, comboAdd(name, pts).
Events: combo (score, names, mult) when a chain banks.
```

kit: `combo`, `comboAdd`, `hitStop`, `slowMo`

## ladder

*kits · on · needs character, motion, render, hero, ui, input, level · uses enemies, health, missions, wheel, particles, sound, camera, economy, post*

```
LADDER: crews hold turfs, and she takes them in order. Each turf has a banner in its crew's colour, a boss and a
few of the crew; only the next turf's crew is out. Every boss has one signature move he uses once a fight when she
gets close (stiff arm, spin, sand toss, ground slam, bull charge). Beat the boss and the turf is hers: her colour
on the banner, a reward, and his move is hers too (the quick wheel, the . key or the Move button; it recharges).
Take every turf and the bosses come back together for one last fight at the first turf.
{ "type": "turfs", "at": [x, z], "rungs": 5, "radius": 22, "seed": 1 }   turfs round a point, or
{ "type": "turfs", "turfs": [{ "at": [x, z], "crew": "Rust Hounds", "move": "slam", "color": "#c05030", "foes": 3 }] }
Saved with the game. Kit: turfs() -> { next, taken, moves, final }, ladderTake(i) (tests), useMove(name), ladderMoves().
Events: turfTaken (i, crew), moveTaken (name), ladderDone.
```

kit: `bossMove`, `ladderMoves`, `ladderTake`, `turfs`, `useMove`

## lanes

*kits · on · needs levelgen, hero, motion, input, camera, level · uses missions, sound, particles, ui*

```
LANES: three-lane run tracks made of themed set pieces, and a runner mode. A track is rows of three cells, raised
over a drop; each piece is a few rows written as text, so new pieces are one line of data.
' ' floor   '_' hole   '=' plank   '>' boost strip   'S' launch pad (over the next gap)   'H' crate   'h' two crates
'B' bounce pad   'X' shock trap   'V' flame vent (on a timer)   'W' barrier (go round)   'L' hurdle (jump it)
'D' beam overhead (slide under)   'e' a foe   'o' coin on the floor   '*' coin in the air   'M' a block sliding across
Tags after '|': xN repeat the row, ^N / vN climb or drop (a step per row), void (nothing at the sides), a:arch,
d:posts both sides, l: / r: one side. Themes: farm, station, sewer, hall, dome, pipes, data.
"generate": { "kind": "lanes", "theme": "farm", "pieces": 6, "seed": 1, "runner": true }
With runner on (also "runner": true in the game file) she runs by herself; left/right change lane, jump jumps,
crouch slides, boost strips speed her up, and falling off the track puts her back at the last checkpoint.
Kit: lanesNow() -> { lane, row, rows, runner }, lanePieces(theme) -> names, runnerOn(on). Events: lane (n), boost.
```

kit: `lanePieces`, `lanesNow`, `laneThemes`, `runnerOn`

## levelgen

*kits · on · needs level, ui, input, hero, motion · uses editor*

```
LEVELGEN: levels from a seed, made of ordinary things, so the editor can move, change or delete any piece after.
The same seed always gives the same level.
dungeon   rooms joined by corridors; a start, enemies and loot in the rooms, the last room locked with its key
somewhere before it, a flag to reach at the end
town      blocks of buildings on a street grid, trees and lamps on the pavements, a shop on the square
course    a run of platforms climbing into the air: gaps, ramps, moving platforms, coins, checkpoints, a flag on top
arena     a ring of walls with cover, pillars, hearts, and enemies round the edge
Game file (built at start, again each run: not written into the things list):
"generate": { "kind": "dungeon", "seed": 7, "at": [0, 0], "size": 48 }   (or a list of them)
The Generate sheet (F9, Menu > Generate) builds one where you stand, or at the editor's cursor, and those pieces go into
the game file like anything placed by hand. kit.generate(kind, { seed, at, size, record, start }) -> { id, count, start },
kit.levelSpecs(kind, opts) -> the things without placing them, kit.clearGenerated(id) (no id: all). Pieces of a level
carry "gen": "<kind>:<seed>". Pieces whose kit is off are left out (no enemy kit: no enemies).
```

kit: `clearGenerated`, `generate`, `generated`, `levelKinds`, `levelSpecs`

## levelkit

*kits · on · needs level, motion, character, sound, render, ui, interact, camera · uses props, items*

```
LEVEL KIT: doors, keys, switches, lifts, breakables, rivers and boats (from greybox v22), for every character.
Things (game file or kit.place):
{ type: 'door', at: [x, z], y0, w, h, alongX, style: 'slide' | 'gate', lock: 'red' | 'switch:<id>', auto, id }
opens when someone comes near, unless locked: a key's name (anyone carrying that key unlocks it), or a switch
{ type: 'key', name: 'red', at: [x, y, z] }                    walk over it to pick it up
{ type: 'switch', at: [x, y, z], yaw, id, toggle, on }         a lever: E (interact) or a kick pulls it
{ type: 'lift', at: [x, z], size: [w, d], from: y0, to: y1, switch: '<id>', speed }   rises while its switch is on (or by itself)
{ type: 'breakable', at: [x, y, z], size: [w, h, d], material: 'wood' | 'glass' | 'concrete', strength, id }
breaks from kicks, hard landings, sprinting into glass, thrown props
{ type: 'river', area: [x0, z0, x1, z1], depth, current: [vx, vz] }   water whose current pushes swimmers and boats
{ type: 'boat', at: [x, z], size: [w, d] }                     a raft that floats and drifts with the current
Events (kit.on): 'unlock' (doorId, character), 'switch' (id, on, character), 'break' (id, material), 'key' (name, character)
```

kit: `boat`, `breakable`, `door`, `giveKey`, `key`, `lift`, `river`, `setSwitch`, `switch`

## library

*kits · on*

```
LIBRARY: made by tools/import_library.js from catalogue/data/*.json; do not edit by hand.
Data brought in from the owner's other games, described without names or stories: courses, dungeon, props, characters, cast.
Other kits read it: gb.library.courses, .dungeon, .props, .characters.
```

kit: `library`

## links

*kits · on · needs render, level · uses nav, materials, sound, hero, character*

```
LINKS: what joins places together: roads that follow the land, bridges over water, fences with gates.
{ "type": "road", "from": [x, z], "to": [x, z], "width": 3, "material": "cobble" }
{ "type": "road", "pts": [[x, z], [x, z], ...], "material": "dirt", "straight": true }
{ "type": "bridge", "from": [x, z], "to": [x, z], "width": 3 }
{ "type": "fence", "area": [x0, z0, x1, z1] | "pts": [[x, z], ...], "gate": [x, z] | true, "style": "wood" }
{ "type": "launchpad", "at": [x, z], "to": [x, y, z] | [x, z], "height": 4 }
A road with from/to finds its way round walls, cliffs and steep hills (kits/nav); with pts (or straight) it goes
where it is told. It is a strip of its material laid over the ground, eased round corners, with its sound
underfoot. Where it crosses water it becomes a bridge by itself (a plank deck with rails, a small arch, solid to
walk on). Trees and rocks (kits/nature) keep off roads. Fences: wood (posts and two rails), picket (white),
stone (a low wall) or hedge. An area fence goes all the way round; a gate (a point, or true for the side
nearest a road) leaves a gap with a gate that swings open when someone comes near. She can vault a low
fence; foes, pets and path-finding go round by the gate.
A launch pad throws whoever steps on it (players) in an arc to `to` (over a gap, up a cliff, onto a roof);
event 'launched' (c, to). kit.launchpad(at, to, opts), kit.road(from, to, opts), kit.fence(area | pts, opts), kit.bridge(from, to, opts), kit.onRoad(x, z).
```

kit: `bridge`, `fence`, `fenceStyles`, `flying`, `launchpad`, `onRoad`, `road`

## looks

*kits · on · needs render, character, rig, hero, ui, input · uses cast*

```
LOOKS: a smooth body made from a few numbers, worn over a greybox skeleton. Every joint still drives it, so all the
moves, emotes, ragdolls and stretches work as before. A look is plain data, so it lives in the game file and travels
between games:
"hero": { "body": "man", ..., "look": { ... } }   ·   "cast": { "docker": { ..., "look": { ... } } }
A look has layers, as a character artist works: the skeleton's proportions (body, height, headsTall, legs, arms,
shoulders, hips), the masses (build, muscle, fat, shape: round | square | triangle, and parts: neck, chest, belly,
waist, thighs, calves, upperArms, forearms, hands, feet), the face (jaw, chin, cheeks, brow, eyes, eyeSpacing, nose,
noseWidth, mouth, lips, ears, eyeColor, expression), hair (style, color, beard), clothes (top, bottom, shoes, sleeves),
colours (skin, top, under, bottom, shoes) and style (shading: toon | smooth, outline). Missing values take defaults.
kit.applyLook(c, look) puts one on (and reshapes the skeleton to match), kit.look(c), kit.defaultLook(),
kit.lookDesign(look) -> a cast design, kit.skinView('skin' | 'skeleton' | 'both') (also the minus key). The brief reader and the
library are below the body.
```

kit: `applyLook`, `defaultLook`, `look`, `lookDesign`, `removeLook`, `skinStats`, `skinView`

## lunge

*kits · on · needs character, motion, render, level · uses particles, camera, sound, health*

```
LUNGE: melee that reads from across the room. Every swing or kick steps toward the foe in front (up to `reach` m
ahead in a cone); the step shrinks when they are already close, so nobody slides through a foe. A heavy swing lunges
further and throws an inked shock cone along the aim that pushes everyone in it back. Walls stop the step.
Game file: "lunge": { "step": 0.9, "heavy": 1.6, "reach": 3.5, "cone": true }. Kit: lungeNow() -> the step in
progress. Events: lunge (c, foe | null), shock (c, hits).
```

kit: `lungeCones`, `lungeNow`

## maker

*kits · off (switch on) · needs looks, brief, render, character, hero, camera, ui, input*

```
MAKER: the Character Maker. A page for making a character by brief, by sliders, or by asking Claude, then keeping it
for any greybox game. A game (or maker.html) switches it on with "modules": { "maker": true }.
Brief     the layers a character artist works in (kits/brief); Build reads them, no AI needed
Adjust    every number, choice and colour of the look as sliders, live
Claude    describe it in your own words, add a reference picture, and Claude writes the brief and the settings;
"Check against my picture" sends turnaround shots and the picture and applies Claude's corrections.
Before anything is sent, an estimate shows the tokens, the model and roughly what it would cost at API
prices (on a Claude plan it counts toward plan usage instead); a repeat within 5 minutes is free.
Claude is only there when the page is opened from its Claude link (a published artifact).
Library   save on this device, save or open a look file, copy it as a cast design for a game file
The stage: the world is hidden, the character stands on a turntable; turn it, walk it, run it, wave, jump.
kit.makerLook() -> the look on the stage, kit.makerSet(look), kit.makerTab(name), kit.makerEstimate(kind) -> the
estimate for 'brief' or 'check' as it stands.
```

kit: `makerEstimate`, `makerLook`, `makerPose`, `makerSet`, `makerTab`

## mapkinds

*kits · on · needs levelgen · uses library*

```
MAPKINDS: more kinds of level for the generator (kits/levelgen), from the owner's other games, rebuilt from ordinary
pieces so the editor can change any of them.
maze       a walled maze carved from the middle, an entrance in the south, the goal flag in the middle, coins in
the dead ends (from the open-world platformer's maze)
island     a hilly island: a flat green in the middle, slopes down to a wobbly shore, one mountain, trees and
rocks scattered where it is walkable, gems to find (from the god game's seeded island)
tower      a spiral climb round a tall core: platforms rising round it, some moving, some narrow, checkpoints,
a flag on top (from the open-world platformer's spiral mountain)
skycourse  stepping stones in the sky that wander off and turn back: moving and bouncing stones, false forks,
a checkpoint every seventh stone (from the open-world platformer's sky course)
rooftops   a run across roofs of different heights: gaps to jump, planks over the wide ones, chimneys, tanks,
ladders back up, a bell tower at the end (from the fantasy action game's rooftops)
keep       a lock-and-key dungeon: a path of rooms from the entrance to the boss, two doors locked with keys found in
side rooms, the boss door opened by the key the miniboss guards, treasure rooms off the path; every
layout is proved finishable before it is used. Rooms come from 18 hand-made templates (pillars, statues,
braziers, pits with bridges, barriers to break) (from the sailing adventure's dungeons)
obstacle   one of 45 obstacle courses written as a list of moves (run, bridge, turn, rest, jump, seesaw, sweeper,
spur, end ...), from the tilt-platformer's course kit at half scale for a runner. "course": "<id>" picks
one (kit.obstacleCourses() lists them with their theme and difficulty), else the seed picks one.
"generate": { "kind": "maze", "seed": 3, "size": 50 }, or the Generate sheet, or kit.generate('island', ...).
```

kit: `obstacleCourses`

## menus

*kits · off (switch on) · needs ui, input, sound, camera, hero, motion · uses missions, quests, batch, health*

```
MENUS: a title screen, a pause menu, settings, save slots and credits. A game switches them on with
"modules": { "menus": true } and can say more in the game file:
"menus": { "title": true, "subtitle": "A short game", "slots": 3, "pause": true, "credits": ["Made by ...", "Music: ..."] }
Title: Continue (the newest save), New game, Load, Settings, Credits. The world holds still behind it.
Pause (Escape / P, controller Start, the Pause button): Resume, Save, Load, Journal (with the quest kit), Back to the
checkpoint, Settings, Quit to title. Settings: sound, volume, look speed, camera distance, picture quality; kept on the
device. kit.openMenu('title' | 'pause' | 'settings' | 'save' | 'load' | 'credits'), kit.closeMenu(), kit.menu() -> the
screen showing or null, kit.menuSettings(). Events: 'menu' (screen | null), 'newGame'.
```

kit: `closeMenu`, `menu`, `menuSettings`, `openMenu`

## missions

*kits · on · needs character, motion, hero, ui, sound, render, camera, input · uses items, levelkit, cast*

```
MISSIONS: saving, checkpoints, missions, dialogue and triggers (from greybox v22's save and missions, plus triggers
as data so a game file can say what happens without code).
Save (kit.save / kit.load / Menu > Save, Load): where the hero is, her body and what she carries, her keys, the
level kit's state, the last checkpoint, mission progress and the game's own kit.data. Kept on the device by slot.
Things:     { type: 'checkpoint', at: [x, y, z], name, id, yaw }    touch it: it's where players come back to; autosaves
Game file:  "missions": [{ id, title, giver: [x, y, z], steps: [{ text, goal, time, lines, items }] }]
goals: { reach: [x, y, z], radius } · { pickup: 'bat' } · { key: 'red' } · { switch: 'id' } (on) ·
{ break: 'id' } · { knock: 3 } (people knocked down) · { wait: 5 } · { talk: true } (its lines end)
lines: [{ who: 'Radio', text: '...' }] (who 'me' speaks over the hero's head) · items: [['bat', x, y, z]]
"triggers": [{ when: { ... }, do: [ ... ], once: true }]
when: { switch: 'id', on: true } · { enter: [x0, z0, x1, z1] } · { missionDone: 'id' } · { missionStart: 'id' } ·
{ break: 'id' } · { key: 'red' } · { checkpoint: 'id' } · { start: true }
do:   { toast } · { say } · { dialogue: [...] } · { startMission } · { setSwitch: ['id', true] } · { give: 'bat' } ·
{ teleport: [x, y, z] } · { place: { type, ... } } · { sound: 'ring' } · { unlock: 'doorId' } · { emit: 'name' }
Events (kit.on): saving (before the save is written: put things in SAVE.data), save, load, checkpoint, missionStart, missionStep, missionDone, missionFail, trigger
```

kit: `activeMission`, `checkpoint`, `clearSave`, `dialogue`, `failMission`, `hasSave`, `load`, `mission`, `missionState`, `reloadStory`, `save`, `saveBackups`, `startMission`

## music

*kits · on · needs sound, hero · uses enemies, missions*

```
MUSIC: background music written as text and played by oscillators (no audio files), area ambience, and music that
changes in a fight. The music engine comes from the North Coast Kit's music.js (the Sprouts TV 2 cutscene composer).
A theme: { bpm, sw (swing, in 16ths), ch: [[rootMidi, minor?], ...] one per bar, lead: ['e5:4 g5:4 c6:6 -:2', ...] one
per bar ("note:length in 16ths", "-" rests), lv: lead wave (triangle | square | sine | sawtooth), and parts to switch
on: arp, pad, drone, bell, skank, reggae, bounce, march, tuba, stomp, drop, beat, stac }. One bar is 16 steps.
Built in: lantern, mystery, town, calm, cave, battle, victory.
Game file:
"music": { "play": "town", "fight": "battle", "volume": 0.5, "themes": { "mine": { ... } },
"areas": [ { "area": [x0, z0, x1, z1], "theme": "cave" } ],
"ambience": [ { "kind": "wind" | "city" | "cave" | "water" | "birds" | "fire", "area": [x0, z0, x1, z1], "volume": 1 } ] }
With no "music" section nothing plays. Areas change the theme when player one walks in; "fight" takes over while an
enemy is chasing or attacking and fades back after. Quiet with the sound off. A trigger can do { "music": "victory" }.
kit.playMusic(name | theme), kit.stopMusic(), kit.musicTheme(name, theme), kit.musicState().
```

kit: `musicState`, `musicTheme`, `musicThemes`, `playMusic`, `stopMusic`

## nature

*kits · on · needs render, level · uses terrain, hero, links*

```
NATURE: trees, rocks and plants, low-poly and seeded so no two match, drawn in batches (one draw call per shape
variant however many there are), and scattered by biome.
{ "type": "plant", "kind": "oak", "at": [x, z] | [x, y, z], "seed": 3, "size": 1.2, "yaw": 0 }
{ "type": "scatter", "biome": "forest", "area": [x0, z0, x1, z1], "density": 1, "seed": 1,
"keep": [[x0, z0, x1, z1], ...] }                                   whole patches of a biome
Kinds: oak, round, birch, pine, snowpine, palm, dead, bush, berrybush, rock, boulder, outcrop, pebbles, cactus,
mushroom, bigmushroom, reeds, flowers, fern, stump, log, crystal. Trunks, rocks and cacti are solid (she bumps into
them and can stand on boulders); leaves, bushes and flowers are not. Each kind comes in a few shapes; the seed picks
the shape, the turn and a little size, so a row of oaks is a row of different oaks.
Biomes: forest, pine, snow, beach, desert, meadow, swamp, cave, park, rocky. A scatter keeps off water, cliffs, paths
(floor areas that are not grass), buildings and the `keep` boxes, keeps a little space between plants, puts rocks on
slopes and trees on flatter ground. On hills, rock outcrops grow out of steep ground. Everything sits on the land.
kit.plant(kind, x, z, opts), kit.scatter(biome, area, opts) -> how many, kit.biomes(), kit.plantKinds(),
kit.natureStats() -> { plants, batches }.
```

kit: `biomes`, `natureStats`, `plant`, `plantKinds`, `scatter`

## nav

*kits · on · needs level, character*

```
NAV: path-finding for anything with a brain. A grid over the room (half-metre cells) marks where a body can walk:
not inside a block taller than a step, not off a cliff (terrain steeper than maxSlope), not into a pit; water can be
crossed but costs more (swimming is slow). A* finds the way round, then the path is pulled straight where the line is
clear. The grid rebuilds by itself when blocks, terrain or the room change.
gb.nav.steer(c, x, z, speed)   walks c towards (x, z) by its intent, round walls and cliffs; returns the distance
left in a straight line (enemies, the dog and cast brains use it)
gb.nav.path([x, z], [x, z])     the way as [[x, z], ...] (null when there is none)
gb.nav.clear(x0, z0, x1, z1)    is the straight line walkable?
Characters near each other step apart a little (no walking through each other).
Kit: kit.navPath(x0, z0, x1, z1), kit.navWalkable(x, z), kit.navInfo(). Event: 'navBuilt'.
```

kit: `navInfo`, `navPath`, `navWalkable`

## oddfoes

*kits · on · needs enemies, render, hero · uses nav, particles, sound*

```
ODDFOES: foes that break the rules of sight. Any enemy kind can take these fields:
watched: 'freeze'   it cannot move while it is on screen (look away and it comes closer)
blink: 5            every few seconds it vanishes and turns up behind her, out of view
Two kinds come ready: statue (freezes when watched, fast otherwise, heavy) and phantom (blinks behind her).
Prompt words: weeping statues, don't look away, statues that move, phantoms, blinks, teleporting ghosts.
Kit: watched(c) says whether a character is on screen now.
```

kit: `watched`

## online

*kits · off (switch on) · needs character, ui, input, hero, motion, render, camera · uses health, enemies, economy*

```
ONLINE: play with friends on their own phones and computers, with a room code. A game switches it on with
"modules": { "online": true }. The Online button (key [) opens a sheet: Host shows a code, friends type it in Join.
What is shared, with nothing else to write:
- everyone's hero: each player moves their own and sends where it is; friends appear as characters in their own
colours with their name over their head
- enemies (the enemies kit): the host's game runs them and sends them out; a friend's hit is sent to the host,
and an enemy hitting a friend on the host's screen hurts that friend
- pickups placed in the game file: one taken is gone for everyone (dropped loot is each player's own)
Game code can add its own rules (roles, rounds, scores) with the net object, which works the same in any web game
(see net/ncnet.js and NETPLAY.md):
const net = greybox.kit.online();      // null when not in a game
greybox.gb.on('online', (net) => { net.on('vote', (d, from) => ...); if (net.isHost) net.send('round', {...}); });
kit.onlineHost(name), kit.onlineJoin(code, name), kit.onlineLeave(), kit.onlinePlayers(), kit.onlineOpen().
Events: 'online' (net), 'offline' (why), 'netJoined' (character, peer), 'netLeft' (peer).
```

kit: `online`, `onlineHost`, `onlineJoin`, `onlineLeave`, `onlineOpen`, `onlinePlayers`, `onlineTransport`

## particles

*kits · on · needs render · uses level*

```
PARTICLES: soft round points for fire, smoke, steam, sparks, dust, embers, magic, leaves, snow and splashes.
Two batches (glowing ones add light, the rest blend), each particle with its own size, colour, fade, drag and
gravity; two draw calls in all. Things: { type: 'emitter', kind: 'smoke', at: [x, y, z], rate: 6, area: [w, d] }
keeps puffing. It joins itself up: campfires burn and smoke, chimneys smoke, hits throw sparks, falls kick up dust,
foes go out in a puff, pickups sparkle, healing glows green ("particles": { "auto": false } turns that off).
Kit: emit(kind, x, y, z, n, opts), burst(kind, at, n), emitter(spec), particleKinds(), particleCount().
opts: spread, vy [a, b], vx, vz, life [a, b], scale, c0, c1 ([r, g, b] 0..1), alpha, jitter, jitterY.
```

kit: `addParticleKind`, `burst`, `emit`, `emitter`, `particleCount`, `particleKinds`

## perf

*kits · on · needs render, character, ui, input, level, camera, hero · uses batch, looks, weather, enemies*

```
PERF: the phone performance check. It measures the game as it is and estimates how it runs on a phone, then points
at what is slow, each with a fix you can apply with one tap.
measured   time spent in each part of a frame (thinking, moving, physics, posing, drawing ...), draw calls,
triangles, lights, shadow casters, characters, smooth-skinned characters, pieces, particles
estimate   a rough phone frame rate: the work measured here, scaled for a phone's slower processor and graphics
findings   too many draw calls (fix: batch the level), heavy shadows (fix: lower picture quality), many night
lights (fix: only the 4 nearest light up), many skinned characters (fix: outlines only near the
camera), a sharp screen on a phone (fix: render at 1.5x), many thinking characters far away
(fix: far characters think less often)
Menu > Performance shows it with a live frame rate; tests/perf_check.js <game> runs it on a phone-sized screen and
prints the report. kit.perfCheck() -> { phoneFps, frameMs, parts, counts, findings }, kit.perfFix(id).
On medium and low quality (auto picks them on phones) the light cap and slower far brains are on by themselves.
```

kit: `perfCheck`, `perfFix`, `perfFixes`

## persona

*kits · on · needs character, motion · uses faces, hero, dialogue*

```
PERSONA: everyone walks like themself. A persona (confidence, vigour, anxiety, discipline, grace, age, tiredness, each
0..1) shapes a layer over the walk and the stand: how far she leans, where the head hangs, shoulders shrugged or
proud, how big the arm swing is, the hip sway and twist, the pace, a tremble when worn out. While someone talks,
their hands beat with the words and the head nods (big and open when confident, small and close when anxious).
Acted gestures for talk and cutscenes: shrug, nod, no (head shake), think (hand to chin), sigh, scoff, beckon, fist.
Persona comes from a design's "persona" (a preset name or numbers) or "gait"; else from its face temperament
(kits/faces), else it is plain. Presets: proud, timid, weary, swagger, brisk, graceful, elder, sneaky, hulking, plain.
Game file: "persona": false turns it off. Kit: setPersona(c, preset | {numbers}), personaOf(c), gesture(c, name, secs),
gestures(), personas(). Event: gesture (c, name).
```

kit: `gesture`, `gestures`, `personaOf`, `personas`, `setPersona`

## physics

*kits · on · needs level, motion, character, sound, render, camera · uses props*

```
PHYSICS: bodies bump into each other by weight (from greybox v22): characters shove each other aside, someone much
heavier knocks you down, and other kits register their bodies (the mount, the dog, creatures) to join in. A seesaw
tips by the weight on each end and flings whoever is on the high end; a wrecking ball swings forever.
Things: { type: 'seesaw', at: [x, y, z], length, width }        y = the pivot's height
{ type: 'wreckingball', at: [x, y, z], length, swing }  x, y, z = where the chain hangs from; it swings along x
```

kit: `seesaw`, `wreckingBall`

## pieces

*kits · on · needs level, render, character · uses library, hero*

```
PIECES: the props, furniture and poses brought in from the owner's other games (kits/library), made usable.
{ "type": "piece", "prop": "<id>", "at": [x, y, z], "turn": 0-3 }   a prop built from boxes and cylinders, turned in
quarter turns; its solid parts are colliders, rugs and glows are walk-through. 212 props: furniture,
kitchen, tech, gym, displays, lights, yard, street, signs, vehicles, architecture, nature, decor, clutter.
{ "type": "pieceset", "set": "<id>", "at": [x, y, z], "turn": 0-3 }   a themed group of props (cafe terrace,
living room, home gym, back alley, town park ...) laid out round a spot.
Poses: 86 poses for people (sneaks, casts, bow shots, melee wind-ups and strikes, throws, catches, jump shots) and
12 for the small dog. kit.strikePose(id, c) holds one on a character (the hero if c is left out) until it moves;
kit.libraryPoses('humanoid' | 'shiba') lists them. kit.libraryProps(cat) lists the props, kit.propSets() the sets.
```

kit: `libraryPoses`, `libraryProps`, `propSets`, `strikePose`

## pitch

*kits · on · needs level · uses catalogue, levelgen, brief, looks, economy*

```
PITCH: a game from a few sentences. A pitch is read into a plan, and the plan is built with the kits, so every game
it makes is ordinary greybox data that the editors can change afterwards.
plan    { title, subtitle, genre: dungeon | town | course | arena | explore, extra: [a second area], hero (words about
the hero), foes: [{ kind: grunt | archer | brute | biter, name }], many: 0.5-2, difficulty: easy | normal | hard,
currency, shop, talkers: [{ name, role: elder | merchant | guard | friend | stranger, lines: [...] }],
quests: { main, second } (names), music, mood, weather, hour, dayCycle, size: small | medium | large }
build   the level generator lays out the area(s), the enemy kit fills them, the economy adds a shop and loot,
quests are made to fit the place (defeat, collect, buy, reach), talkers get dialogue that starts or helps
with them, the hero gets a look from the words about them, music, ambience, weather and the hour come
from the mood, and the menus, side panel and tips are switched on. The same pitch makes the same game
(a seed from the words); another seed makes another take on it.
kit.pitchPlan(text) -> plan (read on the device, no AI), kit.pitchBuild(plan, seed) -> { game, log, warnings },
kit.pitchToGame(text, seed) -> both steps. The main page (kits/studio) can also ask Claude for the plan; the
building is the same.
```

kit: `pitchBuild`, `pitchPlan`, `pitchToGame`

## playas

*kits · on · needs character, input, ui, camera, hero, sound*

```
PLAY AS: player one takes over any character in the world (from greybox v22's 30-play-as.js, now any character
through the character type): ] (or Play as) switches to the nearest one she is not playing, in turn; the one she
left goes back to its own brain (the hero stands and waits). A creature plays with its own body: the spider walks
up walls, the eagle flies. kit.playAs(c) takes over a given one; kit.playAs() goes back to the hero.
```

kit: `playAs`, `playing`, `playNext`

## playdata

*kits · on · needs character, hero, ui, input, level · uses economy, quests, health*

```
PLAYDATA: what happens when people play, kept on the device, for heatmaps and balance.
Recorded for player one, quietly: where they went (a trail), where they were hurt and by what, where they died,
where they got stuck (pushing to move but going nowhere for 3 s), how long each quest took, money earned and spent,
what they bought. Each play is a session; the last 20 are kept on the device for this game.
Menu > Play data shows the level from above with the trail (blue), hurt (orange), deaths (red crosses) and stuck
spots (purple), and the numbers: sessions, play time, deaths and what caused them, quest times, money in and out,
and the economy check (coins in the level and its loot against the shop's prices).
kit.playData() -> { sessions, summary, balance }, kit.heatmap() -> a picture (data URL), kit.clearPlayData(),
kit.playNow() -> this play's raw trail and events (picked, hurt, died, defeated, alert, wave, quests, stuck),
kit.playEvent(kind, data) records a game's own event at player one's position. Off with "playdata": { "record": false }.
```

kit: `clearPlayData`, `heatmap`, `playData`, `playEvent`, `playNow`, `savePlayData`

## players

*kits · on · needs character, input, camera, ui, hero, motion, render · uses cast*

```
PLAYERS: up to four on one screen. Player one is the keyboard, mouse, touch and the first controller. Any other
controller joins by pressing Menu (or the Players button adds one); each new player is a full character with the
hero's moves, made from the game file's cast (or the hero's body in their own colours). On their controller: View
changes their character, holding Menu leaves. The camera frames everyone and pulls back as they spread out;
someone too far away is brought back beside player one.
```

kit: `addPlayer`, `playerChar`, `players`, `removePlayer`

## playmode

*kits · off (switch on) · needs ui, input*

```
PLAYMODE: the game as players get it, not as it is built. Opt-in: "modules": { "playmode": true }.
Hides the engine's building tools (Edit, Story, Scenes, Replay, Generate, Area, Character, Tune, Check game, Play
data, Studio, Dialogue editor, Pose mode, Play as ...) from the menu, the keyboard and the controller, hides the frame
counter, and shows a round touch button only while its action can be used right now (Transform only when there is a
shape to take, Tail only with a tail); pinned top buttons likewise (Shift once a shift is earned). A game can hide more of its own and keep any tool it wants:
"playmode": { "hide": ["power", "lock"], "keep": ["reset"], "stats": false }
Names are action names (kit.bindings() lists them) or menu button ids (bTune, bBuilder ...).
kit.playmode() -> { hidden: [names], pad: [round buttons showing now] }, kit.playmode(false) brings the tools back
(until the page is opened again).
```

kit: `playmode`

## portraits

*kits · on*

```
PORTRAITS: a made-up pixel face for anyone, from a name or id (the same name always gives the same face). Skin tone,
head shape, ten hair styles, beards, brows, eyes, a mouth with a mood, freckles or face paint, a headband, greying hair,
and a shirt in the person's colour, shaded, 32 x 32. The talk box shows them beside each line (kits/dialogue), so
villagers, shopkeepers and the cast each have a face.
Kit: portrait(seed, opts) -> a data: URL (opts { skin, hair, shirt, mood: 'smile' | 'flat' | 'frown', size }),
portraitCanvas(seed, opts).
```

kit: `portrait`, `portraitCanvas`

## posemode

*kits · on · needs character, input, ui, camera, render*

```
POSE MODE (from greybox v22): P (or hold View) freezes the world. Pick any joint of any character, people and
creatures alike (tap or click it, or step through), and turn it on X, Y and Z. Save keeps it: a person's pose plays
as emote 9 ("My pose") and goes into the game file's poses; Copy gives the JSON. J shows the hero's joint names.
Keys: [ ] joint · Tab next character · WASD turn X / Y · Q E turn Z (Shift: fine) · Backspace reset joint · P / Esc done
Controller: d-pad left / right joint · d-pad up next character · stick turns X / Y · LB RB turn Z · A reset · B done
```

kit: `poseMode`, `posing`

## post

*kits · on · needs render*

```
POST: screen looks drawn over the whole picture with one shader (no cost until a game asks for one).
Game file: "post": { "look": "film" } or any values: { "grain": 0.06, "vignette": 0.5, "chroma": 0.002, "bloom": 0.3,
"poster": 0, "dither": 0, "scan": 0, "edge": 0, "hue": 0, "sat": 1, "contrast": 1, "bright": 1, "tint": "#ffd8a0",
"tintK": 0, "shafts": 0, "warp": 0, "swirl": 0, "kaleido": 0, "mirror": 0, "feedback": 0, "ghost": 0, "invert": 0, "lines": 0, "tear": 0 }. "tear" tears the picture into sliding bands (a broken signal).
"lines" draws the scene that many pixels tall with hard pixels (240 = old console, 0 = full sharpness).
Looks: film, noir, retro (low-res, 15-bit dither), vhs, dream, trippy, comic (ink edges, flat colour), sunset, cold,
night (city grade), sepia, glitch (torn bands, split colour, dropped blocks), sketch (pencil hatching on paper), clean (off). Values ease toward their targets, so changes are smooth.
Kit: post(values, secs) eases to values; postLook(name, secs); postNow(values); postFlash(colour, secs);
postTransition('flash' | 'fade' | 'static' | 'melt' | 'swirl' | 'glitch', secs, then) plays a short wipe and calls then in the middle;
postGlitch(secs, strength) a short burst of broken signal; postImpact(secs) an inverted two-tone ink frame for a big hit; postOff(); postState(). Events: postLook (name).
```

kit: `post`, `postFlash`, `postGlitch`, `postImpact`, `postLook`, `postLooks`, `postNow`, `postOff`, `postState`, `postTransition`

## powers

*kits · on · needs character, motion, input, camera, render, sound, level, ui, rig, hero · uses items, creatures, props*

```
POWERS: the druid's powers and each beast form's command (from greybox v22's 24-powers.js), for every player.
Command (G, D-pad down, POWER) does what fits the moment, with her calling gesture:
in the air                  -> Vine: something to grab ahead is yanked to her; otherwise it hooks the wall or
ledge ahead and reels her to it
sprinting                   -> Root wall: a climbable thicket across her path for 7 s (cars stop for it)
crouching                   -> Root launch: a thick root punches up under her and throws her about 5 m up
aiming at something (14 m)  -> Root snare: roots wrap it and hold it where it is for 4 s
In a beast's form, Command uses its body:
spider: web (wrap what is in front for 5 s, or zip to the wall ahead)   snake: constrict (hold what is in reach)
ocelot: pounce (a huge leap that bowls over everything where it lands)   rat: squeeze (flat and fast for 3 s)
eagle: dive and grab (carry a crate, ball, small creature or person; Command again drops it)
Roots and silk are drawn like everything else: chains of joints and bones. A design turns powers off with
moves.powers = false (the builder's "druid powers" switch). Targets come from gb.items.target, so content (the city's
people and cars) can be snared: a target may give snare(seconds) to be held its own way.
```

kit: `power`, `powerState`, `rootWalls`, `snared`

## props

*kits · on · needs level, motion, character, hero, sound, render, ui, interact, input, rig · uses items*

```
PROPS: things to push, kick, stack, carry and throw (from greybox v22). Crates are boxes everyone collides with and
can stand on; balls roll and bounce; pins and dominoes stand until something knocks them, then tip into the next.
Any character can pick up a small crate or a ball (interact), carry it, throw it (T, controller LT, THROW) and
kick things. Big crates are pushed by walking into them, or gripped (interact) to push and pull.
Things: { type: 'prop', kind: 'crate' | 'bigcrate' | 'beachball' | 'bowlingball', at: [x, y, z] }
{ type: 'pins', at: [x, z] }   ten-pin triangle, pointing +x        { type: 'dominoes', from: [x, z], count, curve }
```

kit: `addProp`, `drop`, `pickUp`, `props`

## psx

*kits · on · needs render*

```
PSX: the wobble of an old 32-bit console. Every vertex is snapped to a coarse screen grid, so polygons jitter and swim
a little as things move, and far textures lose perspective a touch. Works with any look; pair it with the post
kit's "retro" look (low resolution and a 15-bit dither) for the whole effect. Off unless a game asks.
Game file: "psx": true | { "res": 240, "jitter": 1 } (res = grid rows; smaller is wobblier). Kit: psx(on, res), psxState().
```

kit: `psx`, `psxState`

## quests

*kits · on · needs character, ui, hero, input, sound · uses missions, economy, hud, abilities, items*

```
QUESTS: a quest log, on-screen objectives, achievements and progress that lasts across saves.
Game file:
"quests": [ { "id": "pests", "title": "Pest control", "text": "Clear the yard.", "after": "otherQuest" (starts when it ends;
with no "after" it starts at once unless "auto": false), "goals": [ ... ], "reward": { ... } } ]
goals:  { "defeat": "grunt" | "any", "n": 3 } · { "collect": "coin" | a good | an item, "n": 10 } · { "reach": [x, y, z], "radius": 3 }
{ "craft": "potion" } · { "buy": "bat" } · { "mission": "id" } (that mission done) · { "event": "name", "n": 1 }
{ "flag": "name" } (kit.questFlag) — each can carry its own "text"
reward: { "money": 20, "goods": { "potion": 1 }, "items": ["bat"], "unlock": ["shift:wings"], "toast": "..." }
"achievements": [ { "id": "first", "title": "First blood", "text": "...", "when": { "stat": "defeated", "n": 1 } | { "quest": "id" } |
{ "event": "name" }, "unlock": ["form:eagle"] } ]
Quests, their counts and quest rewards' unlocks belong to the save. Achievements, lifetime stats (defeated, collected,
crafted, bought, deaths, quests) and forever-unlocks are kept on the device apart from any save, so they last.
One quest is tracked: its goals sit on screen under the corner panel and a place to reach gets the HUD's arrow.
The journal (J, Menu > Journal) lists quests, missions, achievements and stats; tap a quest to track it.
kit.quest(spec), kit.startQuest(id), kit.quests() -> [{ id, title, state, goals: [{ text, have, n, done }] }],
kit.trackQuest(id), kit.questFlag(name), kit.completeQuest(id), kit.achieve(id), kit.achievements(), kit.stat(name),
kit.addStat(name, n), kit.unlockForever(kind, name), kit.resetProgress(), kit.journal(open).
Events: 'questStart' (id), 'questProgress' (id, goal), 'questDone' (id), 'achievement' (id).
```

kit: `achieve`, `achievements`, `addAchievement`, `addStat`, `completeQuest`, `forever`, `journal`, `quest`, `questFlag`, `quests`, `resetProgress`, `startQuest`, `stat`, `trackedQuest`, `trackQuest`, `unlockForever`

## replay

*kits · on · needs render, ui, input, camera, character, hero*

```
REPLAY: record a run and play it back as a ghost (the "Replay and playtest" card).
Record (the menu, or F6) starts and stops recording player one: where the body is and how every joint is turned,
30 times a second (up to 3 minutes). A recording stops by itself if her body changes (a transformation).
Ghost (F7) plays the last recording as a see-through copy running beside you: race yourself, or compare two
ways up a wall. It loops until you press Ghost again.
Watch (F8) is for playtesting: the world holds still and the camera follows the recording from the start, so you
can see what a player did; the stick scrubs back and forth; Watch again (or Escape) stops.
Recordings are kept on this device by name (kit.saveRecording / kit.loadRecording); a game can ship one in its game
file's "ghosts" (kit.recordingData() gives it as data) and play it with kit.ghost(name).
```

kit: `ghost`, `ghostAt`, `ghostOn`, `loadRecording`, `record`, `recorded`, `recording`, `recordingData`, `saveRecording`, `watch`, `watching`

## reporter

*kits · on · needs ui, input, hero, render, character · uses quests, missions, health, economy*

```
REPORTER: the report-a-problem button. When something is wrong while playing, Menu > Report a problem (or hold the
controller's View button) freezes the moment and saves a report file to hand to Claude:
a picture of the screen, a note in your own words, where the hero is and what it is doing, the last 20 seconds of
where it went and what happened (events, toasts, errors on the page), quest, mission, health and money, the device,
the frame rate and the game's title
The file is <game>-report-<time>.json. tools/open_report.py turns it back into a picture and a summary. The last
reports are also kept on the device (without pictures). kit.report(note) -> the report; kit.reports().
```

kit: `openReport`, `report`, `reports`, `saveReport`

## ringout

*kits · on · needs character, level, render, hero, camera · uses particles, juice, sound, health, enemies, ui, barks*

```
RINGOUT: going over an edge is a moment, not a quiet respawn. When someone drops off a ledge into a pit or the void
(more than `drop` m with no ground under them), the edge puffs, the hit stops for a beat, they shout and tumble, and
for her the camera stays at the edge looking down to watch her fall. The landing picks the effect: water (a spray
column), fire or lava hazards (sparks and steam) or far ground (a ring of dust). A foe knocked off near her scores
"Ring out" on the combo and is out of the fight.
Game file: "ringout": { "drop": 6, "camera": true, "shout": true }. Kit: ringouts() -> count, ringoutNow() -> who is
falling. Events: ringout (c), ringoutLand (c, kind: 'water' | 'fire' | 'ground' | 'void').
```

kit: `ringoutNow`, `ringouts`

## ropes

*kits · on · needs level, motion, character, sound, render, rig, camera*

```
ROPES: hanging ropes with real physics (a chain of points that sways and settles). Jump at one to catch it, and the
rope becomes a pendulum with her as the weight: push the stick to pump the swing in any direction, hold sprint and
push up or down to climb, hold crouch to slide down, jump to let go and fly off with the swing's speed. The part of
the rope below her hands hangs free and trails behind. Any character can swing.
Things: { type: 'rope', at: [x, y, z], length }   at = where it hangs from
```

kit: `rope`

## scenes

*kits · on · needs render, ui, input, camera, character, hero · uses missions, editor*

```
SCENES: camera shots and character moves played as short cutscenes, for intros and story beats (the "Camera and
cutscenes" card). A scene is data in the game file:
"scenes": { "intro": { "shots": [
{ "cam": [x, y, z], "look": [x, y, z], "time": 3, "lines": [{ "who": "Radio", "text": "..." }],
"moves": [{ "who": "Guard", "to": [x, z], "run": false }], "emote": { "who": "me", "name": "wave" } } ] } }
Each shot holds its camera for `time` seconds, easing from the last one; its lines play as dialogue, its moves send
characters (by name, or "me") walking, and its emote plays. While a scene plays, players' controls wait and black
bars frame the picture; Skip (or Escape) ends it. kit.playScene('intro'); a trigger can do { "scene": "intro" } and
wait for { "sceneDone": "intro" }.
Making one: Scenes (the menu button, or F4) opens the scene sheet: New scene, then for each shot stand the camera
where you want it (in Edit it orbits the cursor) and press Add shot here; add lines, and Move: pick who and
it walks to the cursor. Play tries it from the start.
```

kit: `playScene`, `scenePlaying`, `scenes`, `sceneShot`, `stopScene`

## seats

*kits · on · needs level, motion, character, interact, rig, sound, render*

```
SEATS: sit on things. Benches, chairs and stools to sit on (interact: Sit), and any edge with a drop in front of it:
walk to the lip until she wobbles and interact sits her on it with her legs over the side, swinging. Move, jump or
interact again to get up. Any character can sit; an AI brain presses 'interact' like a player.
Things: { type: 'seat', kind: 'bench' | 'chair' | 'stool', at: [x, y, z], yaw, width }
```

kit: `seat`, `sit`

## seethru

*kits · on · needs render, hero · uses post, character*

```
SEETHRU: whatever stands between the camera and her gets a soft, dithered window cut through it around her, so walls,
roofs, trees and pillars never hide her (the trick from cosy third-person games). Done in the shaders of the world's
solid materials, so it works on merged (batched) and instanced meshes too. Floors at her feet, characters, see-through
and glowing things are never cut, and anything right against the lens dithers away too.
Game file: "seeThrough": false turns it off. Kit: seeThrough(on), seeThroughState().
```

kit: `seeThrough`, `seeThroughState`

## setpieces

*kits · on*

```
SETPIECES: made by tools/city_pieces.js from the city (src/content/city/10-build.js); do not edit by hand.
The city's set pieces (playground, crane, skate plaza ...) as boxes and ramps about their own centre, and its building
types (size, height, climbing pipes, balconies, roof props, fire escape). The catalogue makes them placeable.
```

## shifts

*kits · on · needs character, motion, rig, level, sound, camera, ui, input · uses hero*

```
SHIFTS: partial shifts (from greybox v22). Part of a body changes without a full transformation, and it looks
physical: bones lengthen and grow out. They combine, and every person can have them.
Cat legs (L):     the feet lengthen and she runs on her toes. Higher jumps, faster sprint, soft landings.
Glide wings (O):  long finger bones grow from her hands, bat-style. Hold jump while falling to glide.
Gecko grip (I):   fingertip and toe pads. Any wall can be climbed.
Balance tail (Y): nine vertebrae from the base of her spine. Rails and ledges without falling off, a pivot at a
sprint instead of a skid, and in the air crouch hooks it over a bar or an edge to hang upside down
and swing (stick pumps, jump lets go with a flip, crouch drops).
Controller: hold Y to step through them. Touch: the Shift button. A design's moves.shifts lists which it may use
(all, if it doesn't say).
```

kit: `shift`, `shifts`

## sidepanel

*kits · off (switch on) · needs ui, input, character, hero · uses quests, missions, interact, hud*

```
SIDE PANEL: the left side of the screen as a game's information column, the way many games lay it out:
quest      the quest being followed (kits/quests) or the mission step (kits/missions): goals ticked off, counts
with a bar; tap it to open the journal
feed       notifications that slide in and fade: pickups (coins add up: "+12 Coins"), new quests, goals done,
achievements, checkpoints, saves; and every toast, so messages stop covering the middle of the screen
buttons    what can be pressed right now, with the button drawn for the device in use: a key cap on a keyboard,
A / B / X / Y in their colours on a controller, the touch button's label on a phone. What you can
interact with comes first ("E  Open shop"); then the game's list
A game switches it on with "modules": { "sidepanel": true } (new games start with it on) and can say more:
"sidepanel": { "quest": true, "feed": true, "buttons": ["jump", "sprint", "crouch", "roll"], "toasts": true, "labels": { "roll": "dodge" } }
kit.notify(text, { icon, kind: 'good' | 'warn' | 'gold' | 'info', time }), kit.sideButtons([actions]), kit.sideLabel(action, label),
kit.sidePanel(false | true).
Its look: Menu > Panel style (or kit.sideStyleSheet()) has sliders and pickers for text size, opacity, shadow and font,
panel opacity, width, roundness, spacing, stripe and size on phones, the colours (accent, text, panel, good, warning,
info) and how long notifications stay and how many show. Kept on the device; "Copy for the game file" makes it the
game's own: "sidepanel": { "style": { "size": 14, "accent": "#5ad1ff", "opacity": 0.5, ... } }. kit.sideStyle({ ... }).
```

kit: `notify`, `sideButtons`, `sideFeed`, `sideLabel`, `sidePanel`, `sideStyle`, `sideStyleSheet`

## skills

*kits · on · needs character, input, render, level, sound, camera, ui · uses hero, shifts, creatures*

```
SKILLS: moves any character can be given, whatever its body: a person, the dog, a spider, a bird, a giant cat, an
imported character. They mix freely, so one design can swing from buildings on a line, crawl up walls and glide.
swing       shoot a line up and ahead to the nearest wall, roof edge or beam and swing from it like a pendulum:
the stick pumps, hold jump to climb the line, press Swing again (or jump) to let go and fly on with
the speed. Shot from the ground it pulls you up into the air first. Range 26 m.
wallcrawl   walk up and along any wall (creatures crawl like the spider; people get grip on every surface)
glide       hold jump while falling to glide down slowly and travel forward (wings, if it has them, spread)
doublejump  one more jump in the air (people already have one: they get two)
superjump   jumps nearly twice as high
dash        a burst of speed along the ground or through the air (Swing button while it has no swing skill)
A design says "skills": ["swing", "wallcrawl", "glide"]. kit.giveSkill(c, name), kit.takeSkill(c, name),
kit.skills(c), kit.swing(c) (shoot or let go, for brains and tests). Button: Swing (; on a keyboard). Events:
'swingStart' (c, anchor), 'swingEnd' (c).
```

kit: `giveSkill`, `skillList`, `skills`, `swing`, `swinging`, `takeSkill`

## splitview

*kits · on · needs players, camera, render, hero, input, level*

```
SPLITVIEW: two players on one screen share a camera until they drift apart; past `at` m the picture slides into two
views (side by side on a wide screen, stacked on a tall one) and slides back together when they meet again (`join`
m, lower, so it does not flicker). While split, each player moves relative to their own view and turns it with
their right stick, and nobody is pulled back to player one. With three or four players, or while a screen look
(kits/post) draws the picture, the shared camera stays. Game file: "split": { "at": 16, "join": 10, "on": true }.
Kit: splitView() -> { split, k }, splitNow(true | false) forces it (tests, menus). Events: split (on).
```

kit: `splitNow`, `splitView`

## springs

*kits · on · needs character, motion, render · uses enemies, health, hero*

```
SPRINGS: weight for the big ones. On a sprung character every upper-body joint (spine, neck, head, collarbones,
shoulders, elbows, wrists) chases the pose the animation wants on a spring of its own, so a fast swing overshoots and
settles and a heavy body lags and sways; the legs stay exact, so the feet stay planted. On top: a flinch the way a
blow came from (springing back), squash before a jump and on landing, stretch on the way up, a glow on the hands
that flares through an attack's wind-up (you see it coming), and chains or cloth strips hanging off the back that
swing with how the body moves.
Game file: "springs": { "who": "bosses" | "foes" | "all" | "none", "chains": 3, "glow": "#ff7a3a" }. "bosses" (the
default) means brutes, foes with 80+ health and anything placed with "boss": true. A design can say "springy": true.
Kit: springify(c, { stiff, chains, glow }), unspring(c), springTell(c, k 0..1), springState(c).
```

kit: `springify`, `springState`, `springTell`, `unspring`

## story

*kits · on · needs ui, input, hero, missions · uses editor*

```
STORY: make missions, dialogue and triggers from menus in the game (the "Mission and trigger editor" card), instead
of typing them into the game file. Story (the menu button, or F3) opens it:
Missions: a title, where its giver stands (Here = where you are), and steps: what the step says, its goal (reach a
place, pick up an item, get a key, pull a switch, break something, knock people down, wait, or talk), a time
limit, and lines of dialogue ("Radio: Get to the roof", one a line; "me:" is said over your head). Test starts it.
Triggers: when something happens (you enter an area, a switch is pulled, a mission starts or ends, something
breaks, a key is picked up, a checkpoint is reached, or the game starts), do things: a message, a line over your
head, dialogue, start a mission, set a switch, give an item, teleport, a sound, unlock a door.
Everything is the game file's `missions` and `triggers`, so the editor's Save file (or Copy) keeps it.
```

kit: `story`, `storyHere`

## strata

*kits · on · needs level, render*

```
STRATA: layered canyon rock. One rock column per seed (thick hard sandstone beds, packets of thin soft shale, green
and turquoise mineral seams, dark mudstone) drives both the shape and the colour: hard beds stand out as ledges,
soft beds weather back, and the colour bands sit exactly on the ledges. Rock is drawn as one mesh per piece with
vertex colours (no textures), dusty on top; the collision is a few hidden climbable boxes, so she can climb the
sides and stand on top.
{ "type": "butte",  "at": [x, z], "radius": 6, "height": 12, "seed": 1, "palette": "desert" }   a flat-topped rock
{ "type": "mesa",   "at": [x, z], "radius": 14, "height": 9 }                                    a wide one
{ "type": "hoodoo", "at": [x, z], "radius": 1.4, "height": 7 }                                   a thin pillar with a cap rock
{ "type": "rockwall", "from": [x, z], "to": [x, z], "height": 8, "thick": 3 }                    a canyon wall
{ "type": "canyon", "area": [x0, z0, x1, z1], "n": 8, "seed": 1 }                                buttes, hoodoos and walls round an area
Palettes: desert, dusk (verdigris), ember (salt and ember), red, pale. The prompter adds a canyon for canyon, mesa,
butte, badlands, desert rock and red rock words. Kit: rockColumn(seed, palette) -> beds, strataPieces().
```

kit: `rockColumn`, `strataPieces`

## streets

*kits · on · needs level, render · uses seats*

```
STREETS: city pieces for any level (from greybox v22's city and its kit.building, kit.car ...). Grey blocks, one
grid tile = 1 m, green = climbable. Each piece is a group named "kind:name" (kit.cityPieces() lists them), so it can
be swapped for real art (kit.swapPiece) without touching its collision. The city content pack is built from these.
{ "type": "building", "area": [x0, z0, x1, z1], "height": 12, "pipes": [["s", 2]], "balconies": ["w"],
"door": ["s", 3], "roof": [[3, 4, "ac"], [5, 6, "tank"]], "parapet": 0.5, "color": "#bcc1c7" }
pipes: a face ('n', 's', 'e', 'w') and where along it: a climbing drainpipe to the roof · balconies: a slab every
floor on those faces · roof: [x, z, kind] from the corner (ac, vent, access, antenna, tank, helipad)
{ "type": "fireescape", "at": [x, z], "face": "s", "floors": 4 }   switchback stairs up a wall
{ "type": "car", "at": [x, z], "alongX": false, "color": "#8a96a3", "truck": false }   parked; rats and snakes fit under
{ "type": "tree", "at": [x, z] } · { "type": "lamp", "at": [x, z] } · { "type": "trafficlight", "at": [x, z], "arm": [1, 0] }
kit.building(x0, z0, x1, z1, height, opts), kit.fireEscape(x, z, face, floors), kit.car(x, z, alongX, color, truck),
kit.tree(x, z, y), kit.lamp(x, z), kit.bench(x, z, alongX) (a seat you can sit on) do the same from code.
```

kit: `bench`, `building`, `car`, `cityPieces`, `fireEscape`, `lamp`, `tree`

## stretch

*kits · on · needs character, motion, items, rig, sound, camera, ui, input, render · uses interact*

```
STRETCH: stretchy limbs (from greybox v22). Arms and legs stretch like a rubber hero's: each joint's offset and
bone grow, and a long reach threads extra joints along the limb. A design has it with moves.stretch: true (the
builder's "stretchy limbs"). With empty hands:
F / click / X with nothing to use / USE in the air   shoot an arm to a high point and swing; F again or jump lets go
aim (right mouse / LT / AIM) + F    grab what the crosshair is on and yank it in (still aiming when it arrives:
fling it where she aims); aimed at a wall: swing from it
F on the ground                     a stretch punch at whoever or whatever is 2.5-16 m ahead (an item: snatched)
keep F held as a punch lands        wrap and bind: the arm coils round them and holds them (F again yanks them in)
crouch + F                          slingshot: both hands plant ahead, she pulls back, then launches
crouch, then jump                   spring legs: a much higher jump
jump at any wall                    wall-crawl: stretching hands reach for holds
` / right stick click / Stilts      stilts: long legs, a long stride, stepping up onto cars and walls
falling hard                        her legs reach for the ground and soak up the landing
kit.stretch('armL' | 'armR' | 'legL' | 'legR', k) sets a stretch by hand.
```

kit: `stilts`, `stretch`

## studio

*kits · off (switch on) · needs ui, input · uses pitch, changes, checker, menus*

```
STUDIO: the Greybox main page. One box: describe a game and tap Create. Two versions are made with the kits
(kits/pitch), each with a little map of its level; play one right here, or save it as one HTML file that opens
anywhere. While you type, faded options finish the sentence with things Greybox can really build (a place, then
foes, weather, time, difficulty); tap one, or press Tab or the right arrow, to take it. Enter creates. Games made
here are kept on this device, newest first. "Change it" on a game takes plain words ("make it harder and add
spiders, at night"): the rules in kits/changes change its plan and it is built again from the same seed, as a new
version that says what changed (and what it did not understand).
The game being played is kept in localStorage "greybox2-studio-current" (studio.html loads it at start); the games
in "greybox2-studio-library". Your own edits made while playing (the editor, the Area sheet, the character) are kept
with the game as a layer and put back each time Change it builds it again (kit.studioEdits(id)). kit.studioHome(open), kit.studioBuild(text, seed) -> { title, log },
kit.studioCreate(text) -> two versions, kit.studioSuggest(text) -> the options for what is typed so far,
kit.studioAccept(text, option) -> the text with it put in, kit.studioHtml(game) -> the game as one HTML page.
```

kit: `studioAccept`, `studioBuild`, `studioChange`, `studioCreate`, `studioEdits`, `studioHome`, `studioHtml`, `studioSaveEdits`, `studioSuggest`

## tactics

*kits · on · needs ui, character, render, level, health, enemies · uses nav, persona, particles, hero, sound, camera*

```
TACTICS: turn-based party fights in the 3D world. When a foe spots her (or she walks close), everyone near stops and
takes turns, fastest first. On her turn she walks inside a ring (her move), then uses one action and one bonus from
the bar at the bottom. Nothing is rolled: each hero has a ROW of tokens (blade, spark, root, LUCKY, FLOP). A move whose
type matches the front token BLOOMS (x1.5, its bloom extra, +1 glow); LUCKY always blooms; FLOP halves it and drops its
extras (and is used up). The token then goes to the back. The bar shows what will happen before she chooses.
Three glow unlock Nova. Statuses: burn (4 a turn), stun (skips a turn), guard (half harm), mark (+25%). Shoves push
foes; into a wall or another body hurts both. Melee from behind +25%. Spark blooms leave fire on the ground.
Foes (and allies in "party") move and act by themselves: walk in range of the best target, then use their best move.
Brutes slap a FLOP into her row. Bosses shrug off stun.
Game file:
"tactics": true | { "radius": 14, "start": "alert" | "near", "move": 6, "party": ["Name"], "row": ["blade", ...] }
Kit: tactics() -> { on, round, turn, phase, units: [{ name, hp, team, st }], row, glow, act, bon, mvLeft },
tacticsStart(), tacticsUse(i), tacticsTarget(), tacticsEnd(), tacticsPreview(i) -> { outcome, dmg, ok }.
Events: tacticsStart, tacticsTurn (c), tacticsMove (c, move, outcome), tacticsDone ('won' | 'lost').
```

kit: `tactics`, `tacticsEnd`, `tacticsMoves`, `tacticsPreview`, `tacticsStart`, `tacticsTarget`, `tacticsUse`

## tail

*kits · on · needs character, creatures, motion, input, camera, render, sound, level, ui, hero · uses props*

```
TAIL: the Shiba's stretchy tail (from greybox v22's 21-shiba-tail.js), for any player who is a Shiba (in form or
by design). T (LT) shoots it at what you face: a crate, a ball or a small creature is grabbed and reeled in over
your back (T again throws it); in the air, or with nothing to grab, a wall, tower or beam is hooked and you swing
(hold jump to reel yourself up, T to let go and fly). Crouch squeezes what you hold: crates and beach balls pop
(they come back after a while), creatures squirm and wriggle free. K grows it huge: a huge tail lifts anything,
whips round in a full circle (roll) or slams the ground (crouch), sending everything near flying. Heavy things slow
you down while you hold them. Drawn as skeleton: joints and bones from the base of the tail to its tip.
```

kit: `bigTail`, `tail`, `tailState`

## terrain

*kits · on · needs level*

```
TERRAIN: hills, valleys, lakes and cliffs under the level, from a few numbers (the same numbers always give the
same land). Flat spots for towns and smooth paths that follow the land are cut in; things placed at ground level
(y 0, or [x, z]) are lifted onto the hills, blocks and buildings onto the lowest ground under them.
Game file: "terrain": { "seed": 3, "area": [x0, z0, x1, z1], "hills": 0.6, "rough": 0.5, "water": 0.3, "cliffs": 0.2,
"flats": [[x0, z0, x1, z1], ...], "paths": [{ "pts": [[x, z], ...], "width": 4 }] }   (or a { type: 'terrain', ... } thing)
hills   0..1  how high the land goes (up to 16 m)      rough  0..1  big rolling shapes .. many small bumps
water   0..1  how much of the low land is lake         cliffs 0..1  the land in steps with steep sides (walls)
Walking: slopes steeper than about 48 degrees are walls (gb.level.terrain.maxSlope).
kit.terrain(opts) sets it (null takes it away), kit.terrainOptions(), kit.heightAt(x, z), kit.slopeAt(x, z).
Event: terrain (the height map, or null).
```

kit: `terrain`, `terrainNow`, `terrainOptions`

## toon

*kits · on · needs render · uses post, hero*

```
TOON: a cel-shaded cartoon look. Every lit material's light is cut into a few flat bands (with a bright rim on the
lit edge), the screen gets ink lines on the edges (the post kit), and big hits flash an impact frame: a couple of
frames of inverted two-tone ink (post kit postImpact). Works with the textured and glazed looks and the other kits that
patch materials (seethru, haze, psx, glaze): the bands go in just before tone mapping, after everyone else.
Game file: "toon": true | { "bands": 3, "ink": 0.32, "rim": 0.35, "impact": true, "sat": 1.15 }. Off unless a game asks
(the prompter turns it on for anime, cartoon, cel-shaded, manga, comic book).
Impact frames come on a hit of `impact.hit` (20) or more, a boss hit, a boss down, the last foe and her own heavy falls.
Kit: toon(on | values), toonState(), impactFrame(secs). Event: impactFrame.
```

kit: `impactFrame`, `toon`, `toonState`

## trail

*kits · on · needs render, character, input, ui*

```
TRAIL: a motion trail, a multiple exposure like the chronophotographs of Marey (from greybox v22's 13-motion-trail.js).
Backslash, or the Trail button, leaves fading copies of whoever player one plays every 0.09 s (her, a creature,
the mount she rides), so a jump, a run cycle or a dance reads as one picture. Skeleton only.
```

kit: `trail`, `trailCopies`, `trailOn`

## traps

*kits · on · needs render, character, level · uses nav, ui, health, sound, particles, interact, motion, enemies, camera*

```
TRAPS: hazards that warn before they strike, so they can be read, timed, dodged and disarmed. Every trap runs the
same cycle: idle -> tell (it glows, shakes and clicks for `tell` s) -> strike (harms anyone in its zone for `on` s)
-> rest. It starts by a timer (`every` s, `offset`), when someone steps into its zone (`step`: true), or when another
trap strikes (`after`: that trap's id), so traps chain. During the tell she can disarm one she stands by (E / USE)
if it says `disarm`: true. Foes are hurt too, and the ones that see a tell step out of its zone.
{ "type": "trap", "kind": "spikes" | "flame" | "blade" | "crusher" | "darts" | "shock", "area": [x0, z0, x1, z1],
"every": 3, "offset": 0, "tell": 0.8, "on": 0.6, "damage": 20, "step": false, "after": "id", "id": "t1",
"disarm": false, "dir": "+x" (darts fly this way), "comic": false (harmless knock and a boing instead) }
A line of traps along the way: { "type": "traplines", "n": 4, "from": [x, z], "to": [x, z], "seed": 1 } waits for
the level, finds the walking route (kits/nav) from the start to `to` (or the farthest flag, key, door or pickup)
and lays mixed traps across it, staggered so there is always a gap to time; one of them can be disarmed.
Kit: traps() -> states, trapFire(id), trapDisarm(id). Events: trapTell (id), trapStrike (id), trapDisarmed (id).
```

kit: `trapDisarm`, `trapFire`, `traps`

## travel

*kits · on · needs ui, input, hero, render, level, motion, camera · uses missions, hud, flow, quests*

```
TRAVEL: finding the way. Signposts name places and point at the others, places she has found can be travelled to
from the menu, and a compass along the top shows which way things are.
{ "type": "signpost", "at": [x, z], "name": "Old mill" }
"travel": { "fast": true, "compass": true }
A signpost is a post with its name on a board and an arm pointing at each of the two nearest other places, named.
Walking up to one finds it ("Found: Old mill"); found places are kept in saves. Menu > Travel lists
the found places: tap one to go there (fast travel; off with "fast": false). The compass bar turns with the camera:
N, E, S, W, found places, portals, and the tracked goal (gold) with its distance. It shows when there are
signposts, or with "compass": true; kit.compass(false) hides it.
kit.places() -> [{ name, found, at }], kit.travelTo(name), kit.findPlace(name), kit.compass(on). Event: 'placeFound' (name).
```

kit: `compass`, `findPlace`, `places`, `travelTo`

## tutorial

*kits · on · needs ui, input, hero, camera · uses interact, health, quests, items, economy, hud*

```
TUTORIAL: teaches the controls the first time they matter, and can run a guided first level.
Tips (on by default when the game file has "tutorial"): a card at the top of the screen with the button drawn for the
device in use ("Space  Jump", "A  Jump", "JUMP  Jump"). Each shows once per device and goes away as soon as the player
does it (or after a while):
move (at the start, if they have not moved) · look (if the camera has not been turned) · jump · sprint (after a walk)
· interact (the first time something can be used) · roll (the first time they are hurt) · journal (the first quest)
· use item (the first item picked up) · heal (health low, with a potion in the pouch)
A game adds its own: "tutorial": { "tips": [{ "id": "climb", "text": "Jump at a wall to climb", "button": "jump",
"when": { "near": [x, y, z, radius] } | { "event": "name" } | { "start": true }, "until": "jump" | { "event": "name" } }] }
Guided steps ("tutorial": { "steps": [...] }): one lesson at a time, each waiting for what it teaches:
{ "text": "Walk to the flag", "until": { "reach": [x, y, z], "radius": 2 } }   (the HUD arrow points there)
{ "text": "Jump onto the box", "button": "jump", "until": "jump" } · { "until": { "event": "picked" } } · { "until": { "wait": 3 } }
kit.tip(text, button, seconds), kit.tutorialStep() -> the step showing, kit.resetTips(), kit.tips(false) to stop
them. Events: 'tipShown' (id), 'tutorialStep' (i), 'tutorialDone'.
```

kit: `resetTips`, `tip`, `tips`, `tipShowing`, `tutorialStep`

## villagers

*kits · on · needs walkers, interact, dialogue, hero · uses economy, quests, travel, dressing, weather, missions*

```
VILLAGERS: walkers you can talk to. Each gets a trade (baker, farmer, weaver ...), stops and turns to her when she
comes close, chats, tells her what is nearby (the stall, the well, the campfire, the vegetable patch, signposts, where
the goal lies) and hands out small errands: bring goods that grow nearby (vegetables, apples, honey) or carry a letter
to another villager. Errands are quests in the journal (when the quests kit runs) and pay coins.
{ "type": "walkers", "route": [...], "count": 4, "opts": { "talk": true } }   walkers who talk (village areas do this)
"villagers": { "errands": true, "pay": 1 }   errands off, or pay times this
kit.villagers() -> [{ id, role, errand: { kind, state } }], kit.villagerTalk(i) talks to one (tests, scenes).
Errands are kept in the save (SAVE.data.villagers). Events: 'errandStart' (id), 'errandDone' (id).
```

kit: `villagers`, `villagerTalk`

## walkers

*kits · on · needs level, render, character, motion, sound · uses items, props, physics*

```
WALKERS: people on a light 21-joint skeleton, all drawn in two draw calls, walking routes on any level (from greybox
v22's pedestrians; the city's crowd is these). They walk round their route, cross to another route where a crossing
joins them (waiting for the walk signal if the level has one), run from beasts, stop and point at a spectacle (a
morph, a glide, a tail hang), and get knocked flat by cars, by anyone at a sprint, by thrown things and by the
wrecking ball, then get up. Items, lock-on and powers can hit and snare them.
{ "type": "walkers", "route": [[x, z], ...], "count": 6 }      people walking a route (a loop) on any level
kit.pedestrians(route, count) adds them from code; kit.pedestrians() lists who is out walking;
kit.addPedestrian(x, z) one on the nearest route; kit.knockPedestrian(p, vx, vy, vz). A walker with state 'goto' and
gotoAt [x, z] walks there and goes away (p.away: not drawn, not out) until something clears p.away.
Content packs add routes, crossings and a walk signal (gb.walkers.addLoop, crossing, setSignal). Tune: how many of
the crowd are out (people a game adds are always out) and how fast a body has to be going to knock one over.
```

kit: `addPedestrian`, `knockPedestrian`, `pedestrians`

## weather

*kits · on · needs render, camera, sound · uses missions, enemies, hiding*

```
WEATHER: a sky that moves through the day, and rain, storms, fog and snow.
Game file (either part on its own):
"daynight": { "hour": 9, "dayMinutes": 12, "run": true }   the clock starts at 9:00 and a whole day takes 12 minutes
"weather":  { "now": "clear", "change": true, "kinds": ["clear", "cloudy", "rain", "fog"], "every": [120, 300] }
Day and night: the sky's colour, the sun's height, colour and strength, the soft light and the fog follow the hour;
at night glows switch on ({ "type": "glow", "at": [x, y, z], "color": "#ffcf8a", "radius": 10 }, lamps, windows).
Shops with "hours": [8, 20] close outside them; enemies with "time": "night" (or "day") only come out then.
Weather: clear, cloudy (dimmer, greyer), rain (falling drops around the camera and its sound), storm (rain, dark,
lightning and thunder), fog (the far fades out), snow (slow flakes). With "change" it moves between the kinds every
few minutes, easing from one to the next. A trigger can do { "weather": "storm" } or { "hour": 21 }.
kit.hour(), kit.setHour(h), kit.isNight(), kit.timeSpeed(k), kit.setWeather(kind), kit.weather(). Events: 'night', 'day', 'weather' (kind).
```

kit: `hour`, `isNight`, `setHour`, `setWeather`, `timeSpeed`, `weather`

## wheel

*kits · on · needs ui, input, hero · uses items, character*

```
WHEEL: a radial wheel for quick choices. Open it and time slows right down; pick a slice and it closes.
It holds what she carries (draw it, or empty hands), a row of emotes, and anything another kit or the game adds
with kit.wheelAdd(label, fn, { icon, group, when }). Open: ' (quote key), hold X on a controller, or the Wheel
button on a phone. Pick: tap or click a slice, a number key, or aim the left stick and press A; tap the middle to
close. Game file: "wheel": { "emotes": ["wave", "cheer", "dance", "point", "bow", "sit"], "slow": 0.15 } or false.
Kit: wheel(open), wheelAdd(label, fn, opts), wheelItems(), wheelPick(i). Events: wheel (open|closed), wheelPick (label).
```

kit: `wheel`, `wheelAdd`, `wheelItems`, `wheelPick`

## winter

*kits · on · needs render, character · uses weather, particles, hero*

```
WINTER: cold-weather touches. Northern lights ripple across the night sky in cold places, and breath shows as a
little cloud in front of every face when it is cold (snow falling, a snowy or tundra biome, or "cold": true).
Game file: "winter": { "aurora": "auto" | true | false, "breath": "auto" | true | false, "colors": ["#3dffa8", "#7a5cff"] }.
The aurora is one sky ribbon drawn with a shader (no textures); breath goes through kits/particles.
Kit: aurora(on), cold() -> bool.
```

kit: `aurora`, `cold`

## worldmap

*kits · on · needs ui, input, hero, level, render · uses travel, flow, links, missions, materials*

```
WORLDMAP: the whole level seen from above, on a card: ground and its floors, hills shaded, water, roads, buildings,
trees, fences, found places, portals, where to go next and where she is (an arrow the way she faces).
Menu > Map (the comma key). Tap a found place on the map to travel there (kits/travel).
"map": { "explore": true }   only what she has been near is drawn (the rest stays as fog); saved with the game
"map": { "off": true }       no map
kit.mapOpen(), kit.mapImage() (a data: URL of the map, for tests and pictures), kit.mapExplored() (0..1).
```

kit: `mapExplored`, `mapHits`, `mapImage`, `mapOpen`

## city

*content · off (content pack: switch on) · needs level, render, character, motion, sound, ui, camera, walkers, streets · uses props, physics, items, powers*

```
CITY: the greybox modern city from greybox v22, east of the training yard (x 40 to 140), as a content pack. A game
turns it on with "modules": { "city": true }; the room grows east to fit it. Grey blocks, one grid tile = 1 m,
green = climbable. With the yard on too, it is v22's whole world.
Streets: an avenue at x 40-49, Middle Street at x 81-89, East Street at x 121-129, Cross Street at z -6 to 2.
Blocks: Downtown (north-west), Back alley and parking (south-west), Park (north-east),
Construction site (south-east), Skyline row (the east edge).
Life: traffic lights on a 22 s cycle, cars and a bus that queue, stop at red and brake (late) for people in the
road, and pedestrians who walk the blocks, cross on the walk signal, run from beasts, stop and point at a
spectacle, and get knocked flat (then get up). Tune sets how many cars and people.
Every piece is a group named "kind:name" in kit.cityPieces(), so a block can be swapped for real art later without
touching its collision. kit.district() names where player one is.
```

kit: `cars`, `district`, `trafficLights`

## dog

*content · off (content pack: switch on) · needs level, character, creatures, motion, interact, input, sound, ui · uses props, mount, nav, enemies*

```
DOG: a companion (from greybox v22: the Shiba Inu). It follows its owner (and runs beside the mount when she
rides), swims, sits when she stops, barks now and then, fetches a ball she throws, does tricks on command
(V, or Dog trick: sit, down, paw, beg, roll over, play dead, spin, speak) and can be petted (interact next to it).
{ "type": "dog", "at": [x, y, z], "name": "Shiba", "species": "shiba", "size": 1, "owner": 0 }
owner is the player it belongs to (0 = player one). Any species works: a rat that follows you, an eagle (it flies).
With kits/enemies: a foe chasing its owner gets bitten and knocked about until it gives up ("help": false to stop
it); a foe close by that has not noticed her yet makes it stop, point its nose and growl ("!"). It walks round walls
and cliffs (kits/nav). Menu > Dog: stay / come; kit.dogCommand('stay' | 'come' | 'help' | 'calm').
Events: 'dogHelp' (dog, foe), 'dogWarn' (dog, foe), 'fetched', 'petted'.
```

kit: `dogCommand`, `dogMode`, `dogs`, `dogTrick`

## mount

*content · off (content pack: switch on) · needs character, creatures, motion, interact, camera, sound, rig, hero, ui, input · uses cast*

```
MOUNT: ride a creature (from greybox v22: the giant flying ocelot). Walk up to it and press interact (E, X, USE).
It then takes the rider's controls: walk, gallop, jump, jump again in the air to fly, hold jump to climb, hold
crouch to dive; in water it swims. Interact again to get off. Any player can ride; a game places mounts:
{ "type": "mount", "species": "ocelot", "at": [x, y, z], "yaw": 0, "name": "Ocelot", "size": 1, "brain": "idle" }
Any species can be a mount (a shiba at size 4 makes a pony). The rider sits on its back and moves with it.
```

kit: `callMount`, `dismount`, `mounts`, `ride`, `riding`

## yard

*content · off (content pack: switch on) · needs level · uses blocks, props, physics*

```
YARD: the training yard from greybox v22, as a content pack. A game turns it on with "modules": { "yard": true }
(best with an empty "things" list: the yard fills the whole 80 m room). Everything in it is an ordinary thing, so
kit.yardThings() gives the list, and an app can copy it into a game file to edit piece by piece.
What is where (x east, z north, metres; she starts at 0, 0 facing north):
scale cubes and a vault lane beside the start; stairs up to two decks, and the long way round (north-east)
jump course of rising blocks (north-west); crouch gate (south); balance beam, curbs, a wall, a row of pillars
a hill (west); the lake with a beach, an underwater arch, a diving tower and a raft (north-east)
the swim channel with a wall to dive under (west); towers and a ledge in the sky to fly to
the climbing gym, a pole and swing bars (south-west); the post course and stepping stones (south)
the mount course of giant steps and a gallop run (east); a trampoline and the platform only it reaches
the bowling lane, a domino run, crates, beach balls and a seesaw; an elevator up to a deck and two ziplines
```

kit: `yardThings`
