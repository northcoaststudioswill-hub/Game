# SKYTIDE: design lock and technical contract

## The game
The ocean fell upward. It hangs overhead as the sky: a rippling jade ceiling with whale shadows and moving caustics over a dry seabed.
**Tolly**, a knee-high kid under a brass bell far too big for them (two boots, two glowing eyes in the dark under the rim, a scarlet rope tail whose end is the bell's **clapper**), sets out to ring the sea back down.

### The verb: THROW, FLY, RING
- **Run / Jump** (variable height, coyote, buffer). Triple-tier feel. A jump works from ground; one **air jump** ("flutter").
- **THROW / STRIKE** (button B): the clapper flies out on its red rope along the stick (neutral = facing), never along the camera, with generous soft-lock on `G.targets` (about 35 degree cone, about 11 m; marker shown on the current `aimTarget`). It never stops your run.
  - **Hits a real target** (enemy, gong, bell, hook): Tolly is yanked straight to it (about 0.12 s) and **RINGS**. One press, no second button.
  - **Hits nothing**: hold the button and you zip to it on arrival; tap and it hangs there humming for up to 1.2 s until a second press zips you to it (the advanced trick). Ringing empty air is a small useful pop: no refund.
  - Ring on something real: full launch up and along the stick (neutral = straight up, held stick keeps going), **air jump and throw refunded**, chain +1, always, even on a closed shell. One air throw until you land or ring something real.
  - Zip keeps speed and cancels into jump.
- **SLAM** (button C, in the air): drop bell-first. Rings the ground: shockwave plus bounce made from fall speed, horizontal speed kept. Hold jump on impact for a higher bounce. On the ground C is a crouch-slide/long-jump setup (hold C + jump while running = long jump).
- **Chain**: each real ring without touching ground is one scale note higher; landing resets. Chains drive score, sound and art.
- **Enemies**: shells are CLOSED by default and OPEN during a wind-up (at least 0.45 s, shown by silhouette and the reserved tell colour). Any hit always gives the full bounce and refund, so chains never coin-flip. Closed hit = one crack and a dull clank (1 to 3 cracks break it), and you are in reach of the counter-attack. Open hit = **PERFECT**: instant break, double launch, short hitstop, enemy flies off as a projectile that breaks others.
- Health: 4 hits. Falling off costs 1 and returns you to the last checkpoint/safe ground.
- **Breach**: once per level a secret route goes up through the sky's surface into a short low-gravity swim in the ocean above. Low-pass filter opens, music blooms. Holds a relic.

### Levels (`LEVELS` in core/game.js)
1. `mesas` **Coral Mesas**: saffron dunes, terracotta and teal corals. Teaches everything wordlessly. Ends ringing the first great bell.
2. `wrecks` **Wreck Graveyard**: hulls, masts, chains, gangways, violet dusk under the water ceiling. Moving platforms, chargers, wind.
3. `cathedral` **Kelp Cathedral**: a giant kelp forest around a sunken cathedral. Vertical. The last third: water rises from below and you climb ahead of it.
4. `hermit` **The Grand Hermit**: boss. A colossal hermit crab wearing the cathedral's great bell as its shell. Ride its stomps up, crack it open, get inside and become its clapper. One ring. All sound drops out. The sea comes home. Ending.
Each level has pearls (about 60 to 100, laid out as lines that teach the route), 3 relics (hidden), checkpoints (small bell posts) and a finish bell.

### Reserved colours (nobody else may use them in the world)
Hero rope scarlet `#ff3b2f` with polished brass. Enemy wind-up tell: hot magenta `#ff2e9a`. Interactive ringables: pale gold glow `#ffe7a0`.

## Tech
Plain ES modules, no build. Three.js r180 (`import * as THREE from 'three'`, addons at `three/addons/...`, `three-mesh-bvh`). Units are metres, Y up. Tolly is about 1.5 m tall (bell included), capsule radius 0.45. Gravity and jumps are Juno's (publish the numbers in `src/player/metrics.js`: jump height, air jump height, long-jump distance, zip range... Moss builds from them).
Serve: `node tools/serve.mjs` then http://localhost:8080/?level=mesas . URL params: `level`, `q=low|medium|high`, `test=1`, `at=x,y,z` (Juno: spawn override).

A **module** default-exports `create(G)` and returns a system: `{ ready?(), levelStart?(level), levelEnd?(), step?(dt) (sim slice, dt ≤ 1/90 s), frame?(dt, dtReal) (once per rendered frame) , ...public API }`. It is stored as `G[key]`. An **entity** is `{ object?, target?, step?, frame?, dispose? }`, made by `G.spawners[type] = (def, G) => entity`. Read `src/main.js` and `src/core/*` (short) for `G`: scene, camera, events, targets, time, hitstop(), addEntity/removeEntity, spawn(def), game, save, quality.

| key | files (owner) | public API others rely on |
|---|---|---|
| input | player/input.js (Juno; touch UI by Echo) | `move{x,y}` (camera-relative stick, y forward), `look{x,y}`, `jump/throw/slam/pause {down,pressed,released}`, `override(obj|null)` for tests, `endFrame()`, `touch` = object Echo writes `{move:{x,y},look:{x,y},jump,throw,slam}` into, `device` 'kb'\|'pad'\|'touch' |
| physics | player/physics.js (Juno) | `setStatic(meshes)`, `addMover(mover)` where mover = `{object, colliders:[mesh], velocity:Vector3 (physics fills), oneWay?}`, `removeMover`, `raycast(origin, dir, max) -> {point, normal, distance, mover, mesh}\|null`, `groundAt(x,y,z,maxDrop=50)`, `capsule(pos, radius, height) -> {push:Vector3, normal, mover}\|null`. mesh.userData.surface: 'sand'\|'stone'\|'wood'\|'metal'\|'coral'; mesh.userData.hazard, .bounce |
| player | player/player.js (Juno) | `pos` (feet), `vel`, `facing` (unit XZ), `yaw`, `grounded`, `groundNormal`, `state` ('idle','run','skid','jump','air','flutter','throw','zip','ring','slam','bounce','slide','longjump','wall','hurt','dead','swim','cine'), `stateTime`, `chain`, `health`, `maxHealth`, `clapper {state:'home'\|'fly'\|'hang'\|'latched'\|'back', pos, target}`, `aimTarget`, `hurt({damage, from, knock})`, `heal(n)`, `launch(vec, {keepH, state})`, `teleport(pos,yaw)`, `revive()`, `setCine(bool)`, `setSwim(bool)`, `metrics` |
| cam | player/camera.js (Juno) | `snap()`, `shake(amount, time)`, `kick(fov)`, `focus({pos, dist, height, time})` cinematic, `release()`, zones from level (`level.cameraZones`) |
| world | world/index.js, world/kit.js, world/levels/*.js, world/props.js (Moss) | `build(id) -> level {id,name,root,spawn{pos,yaw},killY,mood,colliders[],movers[],entities[],cameraZones[],bounds}`; spawners for pickups and devices: pearl, relic, checkpoint, gong, hook, vent, spring, crumble, finish, breach |
| art | art/index.js + art/*.js (Vera) | `material(name)` cached MeshStandard-like (names in art/materials.js; at least sand, rock, coral_a, coral_b, coral_c, wood, wood_dark, metal_rust, brass, stone, stone_trim, kelp, rope, shell, bone), `prop(name, opts) -> Object3D` (coral_fan, coral_tube, kelp, wreck_hull, mast, arch, pillar, anemone, rock_cluster, bones...), `mood(name)` sky/fog/light/grade per level, `dress(level)` scatter, `pulse(pos, radius, power)` ring wave through all world shaders, `render(dt)`, `resize(w,h)` |
| fx | chars/fx.js (Pip) | `burst(name, pos, opts)`: dust, land, jump, ring, ringPerfect, slam, pearl, relic, splash, column, hurt, shell, spark, trail...; `ringWave(pos, radius, color)` |
| chars | chars/index.js, chars/tolly.js, chars/creatures.js, chars/hermit.js (Pip) | draws Tolly from `G.player` every frame; `creature(type) -> {object, set({anim, t, open, crack, dir}), dispose}` used by Knox |
| combat | combat/index.js, combat/enemies.js, combat/boss.js, combat/hazards.js (Knox) | spawners for enemies, hazards, projectiles, boss; listens to `ring` |
| audio | audio/*.js (Echo) | `sfx(name, {pos, gain, rate, note})`, `music(id)`, `setMuffle(0..1)`, `duck()`, `unlock()` |
| ui | ui/*.js, ui.css (Echo) | title, level select, HUD, pause, settings, clear screen, ending, touch controls, `toast(text)`, `prompt(action, text)` |

### Events (`G.events`)
`state {state,from}`, `level:start {id,level}`, `level:unload`, `level:clear {id,stats,next}`, `checkpoint {pos}`, `collect {kind,index,pearls}`, `player:jump {air, long}`, `player:land {speed, surface}`, `player:step {surface}`, `player:throw`, `player:latch {target}`, `player:zip`, `player:slam`, `player:hurt {health}`, `player:death {reason}`, `player:respawn`, `chain:end {count}`,
**`ring {pos, radius, power, chain, kind:'zip'|'slam'|'air', target|null, dir}`** (Juno emits; then calls `target.onRing(info)`. onRing may return `{bounce, perfect}` to change the launch),
`enemy:tell {type,pos}`, `enemy:hit {type,pos,perfect}`, `enemy:die {type,pos,perfect}`, `boss:start`, `boss:phase {phase}`, `boss:die`, `breach {enter}`, `flood {level}`, `ending`.

### Testing
`tools/lib.mjs` opens the game headless (software GL, so slow): sim runs fast without drawing. See `tools/shot.mjs` for the pattern. Screenshots go to `team/shots/<Name>-<what>.png` and get posted to the bus with `--img`. Use 960x540, `q=low` while iterating, one `q=high` picture to judge the look. At most 1 browser each at a time (the lib queues to protect the CPU).
Budget: 60 fps on a normal laptop and on a recent phone at `medium`: under 250 draw calls, under 600k triangles, use InstancedMesh and merged geometry, one shadow light.
