# NINE SECONDS LATE
*The nine seconds before you died keep fighting without you.*

## The game
A space elevator fell across a dead moon. Everything here arrives late: signals, help, you. High fixed camera (~55 degrees, looking north), one low sun, long hard shadows thrown by the tether.

**The trade.** You are always recording your last 9 s. Die, and that recording stays and loops as an echo holding your scrap. Its hits are real (50% damage, re-aims, drifts 1.5 m to a target, enemies aim at it). **Take the scrap: the echo ends. Leave it: you keep an ally.** Three echoes count in a fight. The nearest strangers' echoes fight too; their scrap locks for 10 min, then is anybody's.

**Loop.** Fight, gather scrap + coolant, relay (rest: heal, refill flasks, respawn enemies, spend scrap on levels and weapon), open one-way doors, build at a claim, record a sentry, two bosses, come back tomorrow.

**Survival.** Heat drains outside relays and fed hearths. At 0 heat you lose 3 hp/s. Coolant feeds the hearth; unfed structures decay. Raids happen, online and away.

**Enemies.** husk (honest), skitter (lunges), pavise (slab in front; hit from behind, which an echo does for you), stitcher (welds, shoots, shuts doors while you are away). **Bosses.** The Splicer (bait the slam into a sealed exit). Counterweight: phase two, *your own last nine seconds* come out hostile, in orange.

**Decisions from the argument.** Echoes never collide and cast no shadow (Whitcomb, Tull). Five doors and a boss gate; chokes at least 5 m wide. No heavy before the 50 s door. Doors/structures order by version counter, not clock (Castellan). Taking an echo pays only after the lease and tombstone land (Castellan). No player-versus-player damage.

**Colour law.** Cyan = echoes only. Orange-red = danger only. Lamps warm white. Weld arcs white. You alone have the white cape-edge.

**HUD law** (owner fired people for stock HUDs). No flat bars, no icon boxes, no grey word circles. The HUD is one instrument: a **paper strip-chart recorder** along the bottom. Its pen writes your last nine seconds as you live them: this is literally the echo you would leave. Trace height = health; a hit is a spike; rolls and swings are pen marks; heat is ink thinning as the pen freezes. Stamina is a ring at your feet, in the world. Every panel uses that language: bone paper (#e9e1cd), black ink (#17150f), red pen (#d8431f), perforated edges, typed labels. No emoji.

## Files, one owner each (all in game/)
| owner | files |
|---|---|
| okafor | index.html, style.css, src/state.js, moves.js, main.js, input.js, player.js, combat.js, echoes.js, enemies.js, bosses.js, actors.js, hud.js, audio.js |
| tull | src/render.js, models.js, fx.js (+ poses.js, materials.js if you want) |
| castellan | capabilities.json, ui.css (`.c-*`), src/store.js, net.js, base.js, survival.js, away.js, report.js |
| whitcomb | src/map.js, collide.js, doors.js, shrines.js, onboard.js, title.js, title.css (`.w-*`) |

Need another file? Create it, own it, add a line in chat. Under 900 lines each. If a stub of yours exists, replace it, keep the exports.

## Conventions
Metres. x east, z south, y up, ground y=0 everywhere walkable. yaw `a`: 0 = +z, forward = (sin a, cos a). Time: seconds in game, ms (`Date.now()`) in storage. `import {G,on,emit,...} from './state.js'`. Modules may import state.js, moves.js and the exports below; nothing else reaches into another module.

## Shared state: see `state.js` (comments are the contract)
**Actor** (player, enemies, echoes, peers all have it): `{id, kind, faction:'player'|'peer'|'echo'|'foe', x,z,a, r, hp,maxHp, state:'idle'|'run'|'roll'|'attack'|'hurt'|'stagger'|'rest'|'gather'|'dead', t (seconds in state), move (MOVES id while attacking), vx,vz, speed, invuln, dead, hostileEcho}`
**Player** adds `{name, st,maxSt, heat,maxHeat (0..100), scrap, coolant, flasks,maxFlasks, weapon, level, stats:{vigor,wind,edge}, shrine, lock}`
**Structure** `{id, type:'wall'|'door'|'hearth'|'recorder'|'locker'|'lamp', x,z,ry, hp,maxHp, owner, v, rec?}`
**Echo record (stored)** `{id, uid, name, x,z, s:[x,z,yaw,code,...] flat 10 Hz max 90 samples, scrap, coolant, cause, at, sentry?}`; code = index in `echoes.js CODES`.

## Exports
- **render.js** `createView(canvas) -> {scene,camera,setFocus(x,z,dt),shake(a),setHour(h),addStatic(pieces)->{remove()},groundAt(sx,sy)->{x,z},toScreen(x,y,z)->{x,y,on},render(dt)}`. piece = `{shape:'box'|'cyl'|'beam'|'rock', x,y,z, sx,sy,sz, rx,ry,rz, mat, tall?}`; y = centre; mat is a name Tull lists in chat; `tall:true` = fade when it hides the player.
- **models.js** `createActor(kind,{echo,hostile}) -> {root, pose(anim,t,dt,{speed}), flash(), setEcho(k), dispose()}`. t = 0..1. anims: idle run roll hurt stagger death gather rest, and for EVERY attack, player or enemy: `windup_S strike_S recover_S` with S = MOVES style (swingR swingL thrust overhead lunge throw sweep slam). kinds: player husk skitter pavise stitcher splicer counterweight.
- **fx.js** `createFx(scene) -> {hit(x,y,z,dir,heavy), dust(x,z,n), ring(x,z,r,color), tell(shape,x,z,a,seconds)->{end()}, clear(), echoBorn(x,z), spark(x,y,z), shot(kind)->{set(x,y,z),end()}, staminaRing(x,z,k,spent), update(dt)}`. shape = MOVES shape.
- **map.js** `MAP {bounds:{x0,x1,z0,z1}, spawn:{x,z,a}, enemies:[{id,kind,x,z,a,leash}], nodes:[{id,type:'scrap'|'coolant',x,z}], arenas:{splicer:{x,z,r},counterweight:{x,z,r}}, zones:[{id,name,x,z,r}]}`, `buildMap(view)`, `zoneAt(x,z)`, `updateMap(dt)`
- **collide.js** `move(x,z,r,dx,dz)->{x,z,hit}`, `lineClear(x0,z0,x1,z1)`, `addCollider(id,{x,z,hx,hz,ry})`, `removeCollider(id)`, `steer(x,z,tx,tz,r)->{dx,dz}` unit vector round walls
- **doors.js / shrines.js** `initDoors(view)`, `setDoor(id,{open,by,v})`; `initShrines(view)`, `restAt(id)`; panel for levelling lives in shrines.js, applies through player.js `levelUp(stat)`
- **onboard.js** `initOnboard()`, `updateOnboard(dt)`; **title.js** `showTitle({onStart})`
- **player.js** `initPlayer(), updatePlayer(dt), damagePlayer(dmg,src,moveId,x,z), respawn(), serialize()->obj, restore(obj), levelUp(stat)->bool, levelCost(), give({scrap,coolant}), spend({scrap,coolant})->bool, setPanel(open)`
- **enemies.js** `initEnemies(), updateEnemies(dt), spawnEnemy(kind,x,z,{id,leash,goal:{x,z,id}})->Actor, respawnAll(), hurtEnemy(e,dmg,src,moveId)`. goal = go there and break hittable id (raids).
- **echoes.js** `CODES, updateEchoes(dt), addEcho(rec), removeEcho(id), recordSentry()->Promise<samples>, scoreRecording(samples)->0..100` (away.js uses the score for offline raids)
- **store.js** `initStore()->Promise` (local at once, upgrades when db arrives), `saveSoon()`, `putEcho(rec)`, `takeEcho(id)->Promise<rec|null>` (null = somebody beat you)
- **net.js** `initNet(), updateNet(dt)`; **base.js** `initBase(view), updateBase(dt), openBuild(), closeBuild()`; **survival.js** `updateSurvival(dt)`; **away.js** `settleAway()->report|null`; **report.js** `showReport(report)`
- **audio.js** `sfx(name,{x,z,vol,rate})`, `unlock()`. Unknown names are silent; ask me for new ones.
- **hud.js** `toast(text)` (short typed line on the strip), `banner(big,small)` (zone names, boss deaths)

## Bus events
`player:died {x,z,cause,scrap}` `player:respawn` `player:hit {dmg}` `enemy:died {e,by}` `boss:start {id}` `boss:died {id}` `echo:made rec` `echo:taken {id,scrap}` `echo:struck {e}` `rest {id}` `door:opened {id,by}` `structure:hit|lost|built {s}` `zone {name}` `raid:start|end {n}` `store:online` `peer:hit {id,dmg}`

## Order
1. T+10: one husk that is a joy (Okafor + Tull), the door joke in grey (Whitcomb), save/restore (Castellan). 2. T+20: die, echo, take or leave, rest, build, reload. 3. Splicer, then Counterweight. 4. Polish. At T-20 nobody adds a feature, me included.
