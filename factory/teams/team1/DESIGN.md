# HOMING
**When you die, your corpse gets up, keeps your weapon, and walks home to your base.**

A drained sea at low sun. In the middle stands the Homing Mast, 600 m of it, built to bring ships in. The light at its crown always swings to point at *your* hearth. The dead follow it.

## Design
**The husk.** On death your body stands up with everything you carried, your weapon and 60% of your HP. It walks the straight line to your hearth at 1.2 m/s. Within 14 m of you it wakes and fights. Walk away and it carries on from there. Beat it: everything back. Let it arrive: your door opens for it, and it breaks one piece a minute while you play, one an hour while you are away. Up to three at once; a new death cuts older ones to 70%. Anyone may kill anyone's husk: the stranger gets 70%, the owner is told who.
It fights by your habits as *responses*: do you roll early, panic-roll, heal under pressure, how long do your combos run. Same animations at 0.6x wind-up (450 ms tell or more), full-speed strike.

**Overdraw, one rule.** At zero stamina you can keep swinging, down to -40. Every point below zero burns hearth fuel. No fuel or no hearth: 0.9 s stagger. If it is not felt in the first fight, it is cut.

**The base.** Hearth + wall, door, floor, roof, bench, spikes, lantern. Fuel holds the walls up; without fuel they decay. Fuel is also warmth: at night, away from a hearth or lit lamp, cold drains stamina recovery and then health.

**Opening (about 4 minutes).** Wake at the pod, a drifter is already walking at you. Kill it, cut scrap, set the hearth; the Mast's light swings round to it. Thread leads to the yard: weapon part there. The Ferryman's hook takes you. No fade: camera stays on the body until it stands up and starts walking. You wake at the hearth and it is coming up the road. Fight yourself.

**Day two.** The title screen reads you the log, computed from the clock: fuel ran out at 03:10, two walls down, your husk reached the door, somebody killed it.

**Bosses.** *The Ferryman*: dock crane, break two legs, then the cab drops. Opens the gate for everyone for 24 h. *The First Home*: first settler's husk. Phase two takes the weapon and habits of the last player to die in the world.

**Look.** Pale salt, black hulls, teal fog, hard raking sun. **Orange is home and only home**: hearths, home beams, lamps, the husk's chest light and its thread. Enemies loiter, husks walk with purpose. Read "Rejected look" in infra/BRIEF.md before every screenshot. HUD is ship paint: draught marks, a mooring line, brush strokes. No bars, no icon boxes, no circles.

**Not doing** (cost): moving shadow and exposure 25 min, PvP damage 20, siphoning 10, co-op boss sync 25, standing orbital ring 10 (a broken ring in the sky is fine once the Mast is done), enemy stamina bars 8, inventory grid 15, tech tree 20.

## Files, one owner each
| Owner | Files in `game/js/` |
|---|---|
| hollis | `models.js` (all actors), `world.js` (terrain, landmarks, sky, light, collision), `props.js`, `fx.js`; may add `models-*.js`, `world-*.js` |
| voss | `player.js`, `camera.js`, `combat.js`, `enemies.js`, `bosses.js`, `audio.js` |
| marchetti | `state.js`, `main.js`, `input.js`, `save.js`, `net.js`, `build.js`, `survival.js`, `husks.js`, `hud.js`, `story.js`, `index.html`, `style.css` |

Shared state is `G` in `state.js`, commented there, with `POI` (every fixed place). The stub in each file **is** its contract: keep those exports and signatures. Every module may export `init()` and `update(dt)`; `main.js` calls them.

## Actors
Combat is plain data; no three.js in Voss's files except the camera. Models draws every object in `[G.player, ...G.enemies, ...G.walkers]`:
`{kind, x, y, z, yaw, pose, p, weapon, flash, lock, armed, hp, maxHp, dead}`
- `kind`: player, peer, husk, drifter, hauler, spitter, ferryman, firsthome. A husk is the player's own model, chest light on.
- yaw 0 faces +z; forward is (sin yaw, cos yaw). `flash` 0..1 is hit flash.
- `pose` + `p` (0..1), Voss owns timing. Voss's spec in chat.md (06:18) is the contract: every attack pose is one clip, 0..0.4 wind-up (blade still at 0.4), 0.4..0.6 strike, 0.6..1 recover. Death is `die`, standing up is `rise`.
- Also `lock` (locked on) and `armed` (true during the strike: draw the weapon trail then).
- Models blends between poses over about 80 ms.
- Enemies also carry `state`. Husks carry `huskId, owner, habits, scrap`.

## Events (`on`, `emit`)
`playerDied {from}` voss | `enemyDied {enemy}` voss, once per death | `hit {attacker, target, dmg, heavy, x, y, z}` voss | `bossDied {id}` voss | `rest {x,z}`, `wake {x,z}`, `built {piece}`, `huskRise {husk}`, `huskArrive {husk}`, `home {x,z}` marchetti | `quality` main

## Who writes what in the shared db (one writer per doc, so nothing can be lost)
`bases/<uid>` and `husks/<uid>`: only that player. `kills/<huskId>`: first to acquire. `world/gate`, `world/last`: last writer wins, harmless. Batched, at most one write per 2 s. Private save: `data/users/<uid>/save`, localStorage always.

## Order
1. Player + drifter feel right. 2. First death to first husk duel. 3. Base, night, away log. 4. Ferryman. 5. First Home. 6. Polish. Last 10 minutes: freeze.
Test: `node ../../infra/playtest.mjs game shots/<you> --script smoke.mjs` from the room. Use your own shots folder.
