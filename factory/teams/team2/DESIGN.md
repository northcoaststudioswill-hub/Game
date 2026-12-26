# LONG NOON: the design (frozen by Doyle)
**Shade is ground.** The sun circles, never sets, and kills. Every shadow turns. You live, fight and build inside them. What you strip comes back for you when the shade leaves your walls.

## Rules of the world
- **Units are metres** on a ground plane: +x right, +y towards the camera, z up. Three-quarter view. `face=0` is +x. Only `paint.project/unproject` turn metres into pixels.
- **Sun**: one circle per 12 min from the clock, same for everyone. 3 m tall throws 5 m. In **the Glare** (about 2 min per circle, always from the same bearing) shade shrinks to half.
- **One truth**: `shade.js`. `isShaded(x,y,ignoreId)` and the painter read the same polygons. Small actors get a contact smudge. Big carriers (Sexton's slab, Parasol, cairns) are real casters via `setCaster`. `setPool` = wells, `setGlare` = the Lamplighter's beam.
- **Sun on you**: stamina returns at 35%, flasks don't work, Burn fills in 14 s, then 4 HP/s. **Shade**: full stamina, Burn empties in 3 s. Enemies obey it too: burnt ones smoke, slow 30% and take double poise damage. Debt collectors are exempt (tagged).
- **Two materials**: `glass` (from bodies and shards; spent at wells to level; dropped with carried bone at death) and `bone` (gathered; builds). A locker keeps both safe.
- **Strip or bury** (E): tap = strip, 3x glass, one named debt. Hold 1.5 s = bury, 1x glass, no debt, and a cairn stays in the shared world that casts real shade: generosity is shelter. The Hook and Maul heads cost more glass than burying gives quickly.
- **Glare raid**: at each Glare your 3 largest debts walk to your base (or to you if you have none, after your first debt) and break it. Killing a collector closes it for good.
- **Death**: glass+bone stay in a standing shadow with no body. Touch it to take it back. Wake at the last well. Save `lastDeath {by, habit}`.
- **Rehearsal** (the Parasol only): before its opener it mimes your last habit. Break the habit and it falls: 3 s, double damage.

## Cast
Enemies: `gleaner` (hooked blade, the basic dance), `glint` (throws hard light; weak close), `sexton` (slab on its back throws shade you can steal; slow, huge), `tick` (packs of 3, only brave in shade).
Bosses: `parasol` (its canopy is the arena's only shade; phase 2 folds it), `lamplighter` (mirror = second sun beam; break the mirror for phase 2). Drover: unkillable walking country on the clock, last if time.
Weapon heads: `sickle` (start), `hook` (fast, pulls), `maul` (slow, breaks poise). Buildables: `screen` 4 bone 2 glass, `awning` 6 bone 3 glass, `locker` 5 bone (claims base; holds upkeep).

## Colour law (Abara's)
Sunlit ground bleached bone-paper, almost no detail. All colour lives in shade: violet, ink blue, wet green. Enemy wind-up = magenta-red #ff2e5a rim. Vermilion = the player's scarf and your things. Debt tags red paper. No night, fog or grey.

## Files, one owner each (all under game/, code in game/src/)
| File | Owner | Exports |
|---|---|---|
| index.html, src/main.js | Doyle | loop, order of calls |
| src/state.js | Doyle | `G`, `C` constants, `emit/on` bus, maths, `rng` |
| src/input.js | Doyle | `initInput()`, `G.input`, `take(name)`, touch controls |
| src/player.js | Doyle | `makePlayer()`, `updatePlayer(dt)`, `respawn()` |
| src/combat.js | Doyle | `strike(attacker,opts)`, `hurt(target,dmg,opts)`, `hitstop(s)`, `shake(n)` |
| src/enemies.js, src/bosses.js | Doyle | `spawn(kind,x,y,opts)`, `updateEnemies(dt)`, `resetEnemies()`, `updateBosses(dt)` |
| src/sound.js, src/title.js | Doyle | `sfx(name,opts)`, `initTitle()` |
| src/shade.js | Abara | as built: `update setCaster removeCaster setPool setGlare removeGlare isShaded isShadedAt coverage nextShade secondsToChange exposure sunDir glare reach msToGlare shadowPoly` |
| src/map.js | Abara | `MAP {bounds, spawn, wells[], arenas{}, props[], nodes[], spawns[]}`, `initMap()`, `blocked(x,y,r)`, `solids[]` (Fitz pushes walls). A stand-in is there: compose the real country |
| src/paint.js (+rigs, props, any others) | Abara | `init(canvas)`, `frame(view)`, `project`, `unproject`, `burst(kind,x,y,o)`. See `frame()` in main.js for the exact view |
| src/net.js | Fitzgerald | `initNet()`, `updateNet(dt)`, `G.net` |
| src/save.js, persist.js | Fitzgerald | `loadSave()`, `touchSave()`, away maths |
| src/base.js | Fitzgerald | `initBase()`, `updateBase(dt)`, `tryPlace()`, `damageStructure(id,dmg,by)` |
| src/survival.js | Fitzgerald | `updateSurvival(dt)`: burn, gather, strip/bury, wells, levels, crafting |
| src/debts.js | Fitzgerald | `addDebt(e)`, `updateDebts(dt)`: raids through `spawn(...,{debt})` |
| src/hud.js, style.css, capabilities.json | Fitzgerald | `initHud()`, `updateHud(dt)`, panels, prompts, day-two report, onboarding |

## Shapes
```
G = {t, dt, now, mode:'title'|'play'|'dead'|'panel', sun:{dx,dy,reach,glare 0..1,msToGlare}, cam:{x,y,zoom,shake},
     player, enemies:[], bodies:[], drops:[], shots:[], structures:[], peers:[], input, save, net:{online,id,name},
     ui:{panel,buildType,prompt,ghost}}
actor     = {id, kind, x,y,vx,vy, face, r, h, hp,max, act, ph:null|'tell'|'active'|'recover', p:0..1 in ph, t:secs in act,
             move:'name of attack', combo, flash:0..1, burn:0..1, shade:bool, poise, stag, seed, name?, debt?, dead?}
   painter gets main.look(a): state 'idle|run|windup|strike|recover|dodge|stagger|dead|heal|mime', t 0..1, clock secs, atk, mine
   act: idle run roll attack flask hurt stagger dead rest gather
body      = {id,kind,x,y,face,name,glass,t, state:'fresh'|'stripped'|'buried', debt?}
drop      = {id,x,y,glass,bone,owner,mine}     node = {id,kind:'bone'|'glass',x,y,left}
structure = {id,type,x,y,rot,hp,max,by,byName,at}
save      = {v,name,glass,bone,lockGlass,lockBone,upkeep,head,heads[],flasks,maxFlasks,lvl:{vigor,wind,edge},well,wells[],
             debts:[{id,name,kind,amt,at}],buried,lastDeath:{by,habit,at},seen:{},drop,lastSeen,bosses:{parasol,lamplighter}}
```
Bus events (`on(name,fn)`): `play`, `hit {a,b,dmg,heavy}`, `kill {e,by}`, `death {by,habit}`, `respawn`, `rest {well}`, `strip {b}`, `bury {b}`, `place {s}`, `broke {s,by}`, `bossdown {kind}`, `glare {on}`.

## Order
1. Gleaner fight on true shade is a joy (Doyle, Abara). Fitz: gather, build, save, strip/bury, offline first.
2. Loop closed: well, death shadow, Glare raid, upkeep, ledger. 3. Bosses; frozen at one third of my time. 4. Ordinary enemies fun, then net, then polish.
