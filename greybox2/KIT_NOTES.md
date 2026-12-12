# Kit notes

Facts about one kit (or a few) that are easy to get wrong: read on demand with `node tools/find.js --api <kit>`, which prints
the notes under every heading naming that kit. The build puts them in catalogue/api.json. A heading lists module names.

## materials

- Textures: `"look": "textured"` in the game file dresses every level mesh by its colour and shape (city and interiors
  too); `"material": "brick"` on any box or ramp; `{ type: 'floor', area, material }` for ground; `"floor": "grass"` for
  the whole room (core/materials; `kit.materials()`, `kit.setLook()`, `kit.gameLook()`). Without a look a game is the plain
  grey grid: hand-made levels need the look or materials, only the generator picks materials by itself.

## catalogue, extras

- Characters from the owner's games: 429 in the catalogue (`cat: 'characters'`, from `catalogue/data/cast.json`, briefs
  and extras). Extra bones on any design: `"extras": { wings, tail, ears, hair, cape, horns, antennae }` (kits/extras).
  Left out on the owner's word: anything Flow Pros/Flow Bros or Zaclon (CAC), and brands.

## areagen

- Quick levels from sliders: the Area sheet (Menu > Area, = key; kits/areagen) builds paths, building plots, trees and
  plazas live as sliders move; Keep writes them into the game file. In a game file: `"generate": { "kind": "area", ... }`.

## terrain

- Hills, lakes and cliffs: `"terrain": { "seed", "hills", "rough", "water", "cliffs", "flats", "paths" }` in the game file
  (kits/terrain), or the Area sheet's Hills/Water/Cliffs sliders, or words in a prompt ("hilly", "mountains", "a lake",
  "cliffs"; explore prompts get gentle hills and a lake). Ground height is `gb.level.heightAt(x, z)` (0 without terrain);
  the open ground under a point is `gb.level.base(x, z)` (use it instead of 0). Things placed at y 0 (or by [x, z]) are
  lifted onto the land; blocks onto the lowest ground under them. Slopes steeper than `terrain.maxSlope` are walls.
  Lakes are terrain below `WATER_Y`: `inWater` returns `{ bed, terrain: true }`. `gb.placeHooks.pre/post` let a module
  change a spec before it is built (the game file keeps what was written).

## dog

- A pet or companion: `{ "type": "dog", "species": "shiba" | "rat" | "snake" | "spider" | "eagle", "name", "size" }` with
  `"modules": { "dog": true }`. The prompter adds one for "pet", "companion", "my dog", "loyal wolf" and so on.
- The dog bites foes chasing its owner (`help: false` stops it), growls at foes that have not seen her, and stays or
  comes (`kit.dogCommand('stay' | 'come' | 'help' | 'calm')`, Menu > Dog: stay / come).

## nav

- Path-finding: kits/nav keeps a half-metre walk grid (blocks taller than a step, cliffs and pits blocked; water costs
  more) and rebuilds it when the level changes. `gb.nav.steer(c, x, z, speed)` walks a brain round walls; enemies, the
  dog and cast brains use it. `kit.navPath(x0, z0, x1, z1)`, `kit.navWalkable(x, z)`.

## enemies

- Enemies notice gradually: a meter over the head fills (faster close, slower when she crouches or keeps still; kind
  field `notice`, 0 = at once). Half full: mode 'suspect' ("?", stares), then searches if she hides. Full: alert.

## hiding, crew

- Hiding: `{ "type": "tallgrass", "area": [x0, z0, x1, z1], "height" }` (kits/hiding). Crouched in it she is nearly
  invisible beyond 2 m; night (away from glows), fog and storms hide too. `gb.hiding.hidden(c)` 0..1 shortens enemy and
  guard sight; a "Hidden" eye shows on screen. Sneaking prompts put tall grass between the start and the foes.
  Enemies waiting their turn spread round her; guards (kits/crew) path round walls too.

## terrain, motion

- Cliffs (terrain steeper than `terrain.maxSlope`) can be climbed: walk into one for a moment or jump at it; up/down
  follow the rock, sideways goes along it, at the top she pulls over onto flat ground; jump kicks off, crouch lets go.
  A body with `moves.can.climb === false` cannot (the cliff stays a wall). Enemies do not climb; nav paths go round.

## motion, terrain

- Hillsides steeper than `motion.slipSlope` (0.8) slide her down; a slide (crouch while running) on a downhill keeps
  going and speeds up while the hill lasts.

## skills

- Moves for any body: `"skills": ["swing", "wallcrawl", "glide", "doublejump", "superjump", "dash"]` on a design
  (kits/skills; works the same on people and creatures). `kit.giveSkill(c, name)`, `kit.swing(c)`. Use these before
  writing movement code for one character.

## online

- Online with friends by room code: `"modules": { "online": true }` (kits/online; Menu > Online, [ key). Friends'
  heroes, the host's enemies and game-file pickups are shared with nothing else to write. Game rules on top use
  `greybox.kit.online()` (the net object; see NETPLAY.md). The engine-free part is `net/ncnet.js` (window.NCNet), built
  into greybox.js and usable in any web game. Ship online games with capabilities `{"downloads": true, "room": {}}`.
  Ready-made kits on top (net/ncnet-kits.js, also built in): `NCNet.ball` (sports), `NCNet.party` (lobby, votes,
  roles, scores), `NCNet.race` (laps, places, smooth karts, bumps), `NCNet.coop` (stash, revive, host-run things, waves).

## nature, houses, areagen

- Nature (kits/nature): `{ "type": "plant", "kind": "oak", "at": [x, z] }` (22 kinds, seeded shapes, one draw call per shape)
  and `{ "type": "scatter", "biome": "forest", "area": [...] }` (10 biomes; keeps off water, paths, buildings and `keep`
  boxes; rocks on slopes). `{ "type": "outcrops" }` grows rock out of steep hills. Plants between the camera and her
  shrink away. Houses (kits/houses): `{ "type": "house", "area", "style" }` (8 styles, walkable gable roofs made of two
  ramps, the door toward the nearest path). The area generator takes `"biome"` and `"style": "village"`; the prompter
  picks both from words (snowy, desert, island, village, cottages ...). Prefer these to the old grey `tree` and `building`.

## flow, travel, links, worldmap

- Joining a game together: kits/flow (opt-in) gives win/lose cards, lives, a timer, portals and levels; kits/travel
  gives signposts, Menu > Travel (fast travel to found places) and a compass bar; kits/links gives roads (`from`/`to`
  finds its way round walls; bridges appear over water), bridges and fences with gates (wood, picket, stone, hedge).
  Also: launch pads (`{ type: 'launchpad', at, to }`), the world map (Menu > Map; `"map": { "explore": true }` for fog;
  `kit.mapImage()`; the photo booth saves `booth_map.png`), houses she can walk into (`"inside": true`; the area
  generator makes about a third of village houses enterable), and Check game says what cannot be walked to from the
  start. The prompter turns flow on when a game has quests or a clock ("3 lives", "survive 2 minutes", "timed"), joins
  a second area with a road and signposts, and puts signposts round explore games.

## dressing, villagers, evenings

- Dressing (kits/dressing): `{ type: 'decor', kind }` (27 props: well, barrels, stall, campfire, tent, fountain ...),
  `{ type: 'garden', area, kind: flowers|vegetables|orchard|herbs, fence }`, `{ type: 'square', area }` (market
  square), houses with `"yard": true`. Village areas turn plazas into squares and parks into gardens. All of these and
  the plants, houses, fences, signposts, portals and launch pads are in the catalogue with tags (`kit.catalogueDress`).
  Prompt words the prompter reads for them: gardens, farm/orchard, market, camp, fenced, houses you can enter,
  signposts/fast travel, launch pads, portals, uncharted/fog of war, lives, timed, survive N minutes, cook/meals,
  herbs, errands/favours/help the villagers, always day (villages otherwise get a running day and night clock). Change it
  understands "add a farm", "remove the market", "let me go inside the houses" and so on.
  Decor does things (campfire rest/checkpoint, tent sleep, well drink, harvest, honey, apples, stall shop, anvil
  workbench). Villages get walkers on their paths (`people` 0..1; "bustling" more, "abandoned" none).
  Those walkers talk (kits/villagers, `opts.talk`): a trade each, they stop for her, say what is nearby, and give
  errands (bring goods that grow nearby, carry a letter to another villager) that go in the journal and pay coins.
  At night (kits/evenings, with the weather clock) windows light, lamps glow, villagers go home, stalls close.
  Cooking: the campfire cooks what grows (soup, stew, jam, apple pie; economy recipes with `"at": "fire"`), herb
  gardens give herbs, villagers ask for cooked food, a food stall sells it.

## post

- Screen looks (kits/post): `"post": { "look": "film" }` (film, noir, sepia, retro, vhs, dream, trippy, comic, sunset,
  night) or raw values (grain, vignette, bloom, chroma, lines, dither, edge, poster, tint ...). Off and free unless a game
  asks. The render module hands drawing over with `gb.render.setDraw(fn)`. Values ease in the ui phase, so tests see
  them without drawing. Prompt words (cinematic, noir, vhs, ps1, dreamy, comic, neon ...) and Change it pick one.

## particles

- Particles (kits/particles): `kit.emit(kind, x, y, z, n)` and `{ type: 'emitter', kind, at, rate }`. Campfires,
  chimneys and fountains puff by themselves, and so do hits, falls, deaths, pickups and healing. A place post-hook gets
  `(spec, handle, built)`: use `built`, because pre-hooks may have moved it.

## juice

- Hit feel (kits/juice): hit-stop, weapon smear trails, a variety combo counter, and slow motion on the last foe. Time
  scaling goes through `gb.time.scale`; `gb.time.raw` is the real frame step. Hazards and falls never stop time.

## arsenal

- Auto weapons (kits/arsenal): `"arsenal": { "weapons": ["orbit"], "xp": true }`, with 16 kinds and level-up cards
  (`kit.pickCard(i)`). Prompt words: survivors-like, auto weapons, bullet heaven. Enemies placed within about 2 m of
  the start are not placed at all, so test rings sit 3 m or more out.

## seethru

- See-through (kits/seethru): a dithered window cut in the material shaders around her, on by default
  (`"seeThrough": false`). It reads `gb.post.size()` when the post kit draws into its own target.

## oddfoes, decals

- Odd foes (kits/oddfoes): enemy kinds `statue` (still while on screen, fast when not) and `phantom` (blinks to behind
  her). Decals (kits/decals): footprints on snow/sand/mud floors, snowy or desert biomes and in snow; scorches on `blast`.
  The sound kit emits `footfall` (pos, weight, paw) on every step.

## cloth, injuries

- Cloth (kits/cloth): `"extras": { "cape": {...}, "skirt": { "length", "flare", "color" } }` are verlet cloth in world
  space, kept off the body by capsules; extras skips its flat cape when cloth is on. Injuries (kits/injuries, with
  health): heavy blows and falls leave knee/rib/arm injuries (speed hook, max health, `c.dealMul` on her hits) that mend
  on `rested` (campfire, tent), a big heal or `kit.treat()`; under a third of health people guard their ribs. Fidgets
  `fold`, `hips`, `settle` joined the idle emotes. Shoulder signs: L is +1; `shoulder.rotation.y = -s * 1.1` turns the
  forearm across the body, `+s` out.

## wheel, barks, winter

- Wheel (kits/wheel, Quote key / hold X / Wheel button; `kit.wheelAdd` for game entries), barks (kits/barks: pools
  of lines on events, no repeats; juice emits `lastFoe`), winter (kits/winter: aurora on cold nights, breath; `"cold": true`).

## traps

- Traps (kits/traps): `{ type: 'trap', kind, area, every, tell, on, step, after, disarm, comic }` run idle -> tell ->
  strike -> rest; `{ type: 'traplines', n }` waits two frames, then lays traps on the nav route from the start
  checkpoint to the farthest flag/key/door/pickup. Prompt words: traps, booby traps, gauntlet, temple run.

## missions, portraits

- Saves keep `<key>~prev` and `<key>~day` fallbacks (kits/missions readSave checks the position is sane). The talk box
  draws a seeded pixel portrait per speaker (kits/portraits; speakers may pass `seed`). Post has `tear` and a `glitch` look.

## gaps, items

- Gaps (kits/gaps): named take-off/landing boxes and auto jump tricks, scored through the juice combo. Items aim
  assist: the snap-to-target cone widens on touch and controller (`device` from gb.input.player(i)).

## boons

- Boons (kits/boons): `{ type: 'shrine', at, pact }` opens three cards (two blessings, one pact: a curse until
  `boons.pactKills` foes fall, then two blessings). Weapon blessings use `gb.arsenal.mods(c)`. Post has a `sketch` look.

## ringout

- Ring-outs (kits/ringout): a drop of more than `ringout.drop` (6 m) from where she last stood is a moment: puff at
  the edge, hit-stop, a shout, the camera holds at the lip looking down; the landing picks water/fire/ground/void effects.
  Foes knocked off near her score "Ring out". `greybox.test.step(n)` counts frames, not seconds (`seconds(s)` for time).

## splitview

- Split screen (kits/splitview): with exactly two players, past `split.at` (16 m) the screen slides into two views
  (stacked on tall screens) and joins under `split.join`; player two then moves by their own view (`c.camYaw`, read by
  character wish). Skipped while post draws (`gb.render.getDraw()`). players.TETHER holds the pull-back distance.

## debris

- Debris (kits/debris): one instanced mesh of tumbling cubes (`kit.debrisBurst(x, y, z, n, { colors, wet })`) and
  ring-buffer splats for wet ones (`{ type: 'splatter' }`). Blasts and breakables throw chunks; `"debris": { "foes": true }`
  pops beaten foes into cubes of their colours (hidden in the pose phase while dead).

## lunge

- Lunge (kits/lunge): items emit `swing` (c, 'light' | 'heavy' | 'bash') and the kick emits `swing` (c, 'kick'); each
  steps toward the foe in front (stopping ~1 m short, walls stop it). Heavy swings throw a shock cone that knocks back.

## lanes

- Lanes (kits/lanes): map kind `lanes` builds a raised three-lane track from text set pieces (7 themes; cells for
  holes, planks, boosts, crates, barriers, hurdles, beams, vents, foes, coins) plus a `runtrack` thing; `runner: true`
  makes her run by herself (left/right change lanes; off the track = back to the checkpoint). Prompt words: runner, endless.

## ladder

- Ladder (kits/ladder): `{ type: 'turfs', at, rungs, radius }` or `turfs: [...]`: crews hold turfs taken in order (only
  the next crew is placed, with `record: false`); each boss uses his move once a fight; beating him gives her the move
  (quick wheel, . key, Move button; 6 s recharge). Then a final with every boss. Saved in SAVE.data.ladder.

## faces

- Faces (kits/faces): eyes, brows, mouth and marks (sweat, dizzy, vein, bang) on block skulls, picked each frame from
  health, hurt, stumble, talk (`c.sayT`), swings, emotes, enemy mode and temperament. `kit.setFace(c, name, s)`,
  `kit.faceNames()`, `kit.setTemper(c, t)`. `"faces": false` turns them off.

## edges

- Edges (kits/edges): block tops more than `edges.drop` (2.5 m) above what lies beyond get glowing strips on the open
  sides (one instanced mesh, rebuilt when the level changes, brighter near her). Auto on for skycourse, obstacle,
  rooftops, tower and lanes; `"edges": true|false` decides. `kit.edgeGlow(on)`, `kit.edgeRuns()`.

## psx

- PS1 wobble (kits/psx): `"psx": { "res": 240 }` snaps every vertex to a grid (chained onto onBeforeCompile like
  seethru); the prompter sets it with the retro look for ps1/psx/n64 words. `kit.psx(on, res)`, `kit.psxState()`.

## glaze

- Glaze (kits/glaze): `"look": "glazed"` (+ `"glaze": { "palette" }`) swaps level meshes for cached glaze materials with a
  fresnel rim, picked by colour and shape; painted blocks map by texture name. Houses and props keep their own materials.
  `kit.glazeMat(kind, colour)` for game code. Prompt words: toy, figurine, porcelain, diorama, dollhouse.

## haze

- Haze (kits/haze): `"haze": { "density", "height", "base", "color" }` adds height mist after each material's fog
  (summed along the camera ray by height, lit toward the sun, dimmed with it). Prompt words: misty, marsh, swamp, valley.

## springs

- Springs (kits/springs): sprung upper bodies for bosses (brutes, 80+ health, `"boss": true` on the enemy, `"springy"` on a
  design) in a motion afterPose, legs left exact. Each joint keeps the last target the pose wrote (poses do not rewrite
  every joint every frame). Flinch on `hurt` (hit-stop makes dt tiny for a moment), squash on `landed`, wrist glow during
  enemy wind-up, chains on spine3. `kit.springify(c)`, `kit.springTell(c, k)`, `kit.springState(c)`.

## creatures

- Beetle (body/creatures: rig `beetle`, pose `beetlePose`): six legs (coxa, femur, tibia, tip laid out along +-x) solved
  by two-bone IK in the thorax frame onto `level.groundAt`; feet step when left behind (tripods, landing ahead by the
  velocity), body lift/pitch/roll from the feet, front legs strike on `rear` or an enemy bite, curl when dead. Enemy kind
  `beetle`; prompter words ant, beetle, mantis, roach.

## persona

- Persona (kits/persona): a motion afterPose layer + a `speed` hook from a design's `persona`/`gait` (preset or numbers)
  or its face temper; values are relative to plain, so plain changes nothing. Joint signs: spine x+ leans forward,
  shoulder x- lifts the arm forward, elbow x- bends, clavicle z is up on L and down on R. `kit.gesture(c, name)`.

## toon

- Toon (kits/toon): `"toon": true` cuts lit materials' light into bands before tone mapping (after seethru, haze, psx,
  glaze), adds post edge ink unless the game has its own post look, and fires `postImpact` (an inverted two-tone frame) on
  hits of 20+, boss hits, boss deaths, `lastFoe` and hard landings (0.5 s apart). Prompt words: anime, cartoon, cel, manga.

## strata, post

- Strata (kits/strata): `{ type: 'butte' | 'mesa' | 'hoodoo', at, radius, height, palette }`, `{ type: 'rockwall', from, to }`
  and `{ type: 'canyon', area, n, keep }` build layered sandstone from a seeded bed column (hard beds jut, soft ones cut
  back), with hidden climbable boxes. Post `shafts` streaks sky light toward the sun's place on screen. Prompt words:
  canyon, mesa, butte, red rock (canyon round the play area, desert ground); sunbeams, god rays, jungle (shafts).

## devotion

- Devotion (kits/devotion): `"god": true | { temper: hearth|war|wild|coin }` and `{ type: 'altar', at }`. Deeds come from
  events (died/hurt by her, questDone, errandDone, rested, petted, crafted, bought/sold, placeFound, break, picked) and
  are weighed by the hidden temper into kindness/wrath that fade (x0.995 a second). Titles: unknown, favoured, scorned,
  watched, unnoticed (6 s to change; event `godTitle`). Scorned punishes every 70-120 s (bolt, storm, director wave);
  favoured drops gifts. Prayer at an altar names what stirred it. Prompt words: god, gods, pray, altar, offering, divine.

## tactics

- Tactics (kits/tactics): `"tactics": true | { radius, start: 'alert'|'near', move, party, row }` turns fights near
  her into turns (on enemyAlert): foe and party brains are swapped for a turn brain (restored after), the rest wait;
  her kick/roll/jump are held and she is kept inside a ring of `move` m. A token row replaces dice (front token = move
  type or lucky: bloom x1.5 and its `bl` extras; flop: half, extras dropped, token used up). Damage goes through
  health.damage (inv cleared first). Bar `#gb-tactics`. Events tacticsStart/Turn/Move/Done. Prompt words: turn-based, tactics, jrpg.

## pitch, perf, checker

- Connected by the prompter: boss words (boss, final boss, warlord ...) or a dungeon with 4+ foes add one sprung brute
  boss at the far end; talkers get a persona by role (elder, brisk merchant, proud guard, swagger friend) and gesture
  on each talk line from its words (welcome -> beckon, ? -> think, ! -> fist, no -> no). The quality tiers also set
  the sharpness (pixel ratio 2 / 1.6 / 1.25; event `quality`). Check game opens locked doors whose key it can reach
  (`gb.nav.ignore(solids)` leaves solids out of the walk grid for a while).

## director

- Pacing: `"modules": { "director": true }` (kits/director; the prompter turns it on for explore, town and dungeon games
  with foes). After `quiet` s with nothing chasing her, a small group comes from out of sight (18-28 m, reachable) and
  searches; after a hard stretch it rests and drops a heart if she is low; small rewards turn up ahead while she explores.
  `kit.director()`, `kit.directorNow()`. Play data (`kit.playNow()`) records picked, alert and wave events for the critic.
