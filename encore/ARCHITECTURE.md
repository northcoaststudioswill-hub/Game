# CHINA SHOP: design lock and technical contract

## The game
An old woman on a farm has one good thing, a small chipped teacup, and every morning she shares her tea with her bull. The bailiffs take the cup and it ends up in the grandest department store in the city, on the top floor, under glass. The bull goes to town.

**Up:** you are the bull. Charge through five floors around one great atrium, smashing everything, fighting the porcelain that climbs down from the shelves. **Down:** you have the cup. It hangs by its handle from your left horn. Now walk out through the ruin you made without breaking it. The first half builds the second half's level.
Tone: funny and violent, then suddenly careful. No spoken words; a prim store tannoy speaks in captions ("Customers are reminded that all breakages must be paid for.").

### The verb: CHARGE
- **Run** (stick): trot 9 m/s. **CHARGE** (hold B): head down, builds to 18 m/s. Speed is damage. **Every smash adds speed and Rampage**; cruising without smashing slowly loses it. Turning circle about 7 m at full charge.
- **Tap B: BUTT**, a short head-thrust. Breaks light stock, shoves loose furniture ahead of you as a missile. Weak on purpose: mashing it is slow.
- **LEAP** (A): a tap is always a standing leap that reaches the next step (2.2 m up). Speed adds length, never needed for height. Second press in the air: none. Ledge help is generous.
- **PLANT / DRIFT** (C, on the ground): hooves down, slide sideways on the polished floor; the longer you slide the harder the horns fire you out when you let go. **STOMP** (C in the air): four hooves down, a shock that rattles shelves empty and cracks what is below.
- **The no:** things have weight. Light stock (cups, plates, vases) breaks at any speed. Medium (cabinets, dressers) needs 11. Heavy (statues, display plinths) needs 16. Too slow = CLONK: stop, bounce back, dizzy 0.4 s.
- **Porcelain guards:** brittle from side and back; a planted shield or lowered spear stops a head-on charge dead. Read which way they face and come through in a drift, stomp near them, or send a table at them. Mash test from day one: holding CHARGE and steering at the nearest foe must lose.
- Health 4 (shown as hide patches/bandages). Falling costs 1 and returns you to the last safe floor.
- **The cup (down):** a RATTLE meter rises with speed, hard landings, bumps, hits and running over shards. Full = one crack (three chips and it breaks: back to the last carpet with the cup glued, a crack that stays visible and counts on the receipt). Trotting on carpet is safe. Drift and soft leaps are your friends. Rear KICK (tap B) is your only safe attack. The stillness is the difficulty.
- Structure never breaks and looks like it: dark wood, brass, red carpet, marble. Only stock breaks, and it stays broken, on the way down too.

### The building, "Pym & Daughters" (72 x 54 m, atrium 24 x 16 m in the middle, floors 11 m apart, all visible across the atrium)
0 **Tableware**: teaches everything. Centrepiece: a pyramid of a thousand teacups.
1 **Toys and dolls**: tin train on a loop, building blocks, clockwork; centrepiece: the great carousel.
2 **Garden**: conservatory, terracotta, glass panes, gnomes, fountains; centrepiece: the glasshouse.
3 **Lamps and clocks**: chandeliers that drop, grandfather clocks that fall like dominoes; centrepiece: the great clock.
4 **The Gallery**: white, silent, priceless. The cup under glass. And the **porcelain dragon**, blue on white, which coils up the whole atrium from floor 0 as decoration, until you lift the cup.
Each floor: 3 to 4 minutes up for a first-timer. Breaking the centrepiece opens the way up. The way down differs: holes, toppled clocks, broken banisters. The dragon hunts you down the atrium in the second half; you cannot fight it with a cup on your horn, so you use the shop: the chandelier, the train, the pyramid's plinth.
End: out of the front doors into the morning, and home. The last thing you see is tea being poured.

### Look
A screen print you can walk into. Low gold morning sun through tall shop windows, hard-edged shadows, ink outlines, flat inks with a little paper grain. Outside of things: cobalt on white glaze, dark polished wood, red carpet, brass. **Inside of broken things: violent colour** (tomato, mustard, emerald, hot pink), so the shop turns from blue-and-white into a riot as you wreck it. Damage is the paint. No haze, no bloom, no pastel, nothing that looks like Skytide.
Reserved: the bull is ink black with a wet nose and brass ring, nothing else in the shop is black. Danger tell: solid tomato red `#e8321f` flash on a guard's weapon plus a pose. The teacup is the only thing with a soft light on it.

### Money
Every breakage rings up on a till (HUD: a price tag). At the end you get the receipt: a long paper strip listing everything you broke, by name and count, with the total.

## Tech
As before: plain ES modules, Three.js r180, metres, Y up, no build. `node tools/serve.mjs`, `?level=store&floor=0..4&phase=up|down`, `?level=gym`, `?level=arena`, `q=low|medium|high`, `test=1`. A module default-exports `create(G)` and returns `{ ready?, levelStart?(level), levelEnd?, step?(dt), frame?(dt, dtReal), ...api }`, stored as `G[key]`. Entities `{object?, step?, frame?, dispose?}` from `G.spawners[type] = (def, G) => entity`. Read `game/src/main.js` and `core/game.js`. Take plumbing from ../platformer/game/src where it saves time, but nothing visible.
Lessons paid for once already: few shader programs from the start (kinds as numbers, not defines; under 25 programs), `G.art.compile()` with compileAsync from day one, `node --check` before saving shared files, budgets under 250 draw calls and 600k triangles (cull floors you cannot see), pause nothing on wall-clock in tests, freeze your posted pictures (the bus now does).

| key | files (owner) | public API |
|---|---|---|
| input | player/input.js (Juno; touch by Echo) | `move{x,y}`, `look{x,y}`, `jump / charge / plant / pause {down,pressed,released}`, `override(obj)` incl. `{world:{x,z}}`, `touch` object, `device` |
| physics | player/physics.js (Juno) | `setStatic(meshes)`, `addMover`, `removeMover`, `raycast`, `groundAt`, `capsule` (as in Skytide). `mesh.userData.surface`: 'wood' 'marble' 'carpet' 'glass' 'metal' 'grass' |
| player | player/player.js, player/cup.js (Juno) | `pos vel facing yaw grounded state stateTime speed charge(0..1) rampage(0..1) drift(-1..1) health maxHealth` states: 'idle trot charge skid drift leap fall stomp land butt kick clonk hurt dead cine'; `hurt({damage, from, knock})`, `launch(vec)`, `teleport`, `revive`, `setCine(bool)`, `metrics`; `G.player.cup = {held, rattle 0..1, cracks, bump(amount, why)}` |
| cam | player/camera.js (Juno) | `snap shake kick focus({pos,dist,height,time}) release`; low and close when charging, never inside shelves |
| world | world/index.js, kit.js, store.js, floors/*.js (Moss) | `build(id) -> {id,root,spawn,floors:[{name,y,spawn{pos,yaw},bounds,centre}],colliders,movers,entities,stock:[defs],windows:[{pos,w,h,yaw}],killY,cameraZones}`; devices (doors, gates, carpets as checkpoints, train, escalators) |
| stock | stock/index.js, stock/types.js (Knox) | every breakable thing, instanced. def `{type, pos, yaw, scale?, on?: shelfId, id?, tag?}`; `add(defs)`, `collide({pos, radius, height, vel, state}) -> {push:Vector3, broke, value, blocked, clonk}` (Juno calls it every step), `blast({pos, radius, power, dir, source})`, `loose` furniture, `topple`, chains and dominoes, `state()/restore()`, shard litter on the floor `litterAt(x,z,y)`; calls `G.game.ring(type, value)` |
| foes | foes/index.js, foes/*.js, foes/dragon.js (Knox) | guards, tigers, dancers, teapots, gnomes; encounters with waves; centrepieces; the dragon |
| art | art/*.js (Vera) | `material(name, opts)`, `prop(name, opts)`, `paint(pos, radius, colour)` (splashes of inside-colour that stay on floors and walls), `render`, `resize`, `compile`, `mood(name)` |
| fx | chars/fx.js (Pip) | `burst(name, pos, opts)`, `shards(pos, {colour, n, dir, speed})`, dust, skid marks, stars |
| chars | chars/*.js (Pip) | draws the bull from `G.player`; `creature(type) -> {object, set({anim,k,t,dir,broken:[parts]}), dispose}`; stock models: `stockGeometry(type) -> {geometry, value?...}` agreed with Knox; the old woman, Mr. Pym the manager, the dragon rig; story scenes in chars/story.js |
| audio | audio/*.js (Echo) | everything made in code: shards as grouped bursts, a string band playing a polite waltz that gets wilder with Rampage, near silence with the cup; `sfx`, `music`, `setMuffle` |
| ui | ui/*.js, ui.css (Echo) | title, HUD (till, hide, rampage, rattle), tannoy captions, pause, settings, assists, receipt, touch |

Events: `state`, `level:start`, `floor {floor,phase,first}`, `phase {phase}`, `checkpoint {pos}`, `player:leap|land {speed,surface}|step {surface}|butt|kick|clonk|drift {on}|stomp|hurt {health}|death|respawn`, `charge {on}`, `rampage {level 0..3}`, `smash {type, pos, value, dir, speed, weight}`, `chain {count, value}`, `foe:tell|hit|break {type,pos,part}`, `encounter:start|wave|clear {id}`, `centre:break {floor}`, `gate:open {id}`, `cup:take|rattle {level}|crack {cracks}|break`, `dragon {step}`, `tannoy {text}`, `story {step}`, `ending {stats}`.

### Added in the campaign (Knox, Cleo, Dov)
- `stock/fracture.js`: every model is cut into its own pieces while loading, one BatchedMesh. `stock/wayhome.js`: after the tea everything flies home, then `chars/story.js` `chip()`, the last piece.
- Stock types: `skit` (soldiers, blocks, gnomes: batted away whole, knock over the next), `fast` (plates of the rally, floor 4). Stock defs: `pull: [ids], gap` (what hangs on the same rope comes down in turn). Too heavy: first knock rocks it (`rock`), the second fells it.
- The bill: centrepieces pay at most half of `world.quota`.
- `devices.js` `entrance`: a new day starts at full gallop through the doors. `?level=store` starts standing, add `&entrance=1` to see it.
- Events: `fling`, `rock`, `piece`, `breath {on}`, `entrance`, `home:start|mend|count|end|last`.
