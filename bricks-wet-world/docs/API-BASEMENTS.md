# BLV: the basement level kit (build 36.4 "We Go Deep")

This is the builders' manual. Apply the engine first (`python3 patch.py work29.html out.html`). Then add your level just
before the marker line:

```js
/* ---------- BLV levels end ---------- */
```

Register it like this:

```js
BLV.def('gas',function(L){ ...build with L... });
```

**Level keys and jobs.** Each level key belongs to one job:

| Level key | Job id | Job |
|---|---|---|
| `mort` | `mort` | Mort's cellar |
| `gas` | `vern` | Gas-N-Go basement |
| `hall` | `glenn` | City Hall basement |
| `lanes` | `lanes` | Gutter Lanes basement |
| `dome` | `casino` | Lucky Dome basement |
| `spin` | `spin` | Spin City basement |

A job with no `def` keeps its old room exactly as it was.

**Replacing the proving ground.** The Gas-N-Go proving ground sits between the line `/* ---------- BLV proving ground` and
`/* ---------- proving ground end ---------- */`. Delete that block when the real Gas-N-Go level goes in; a second `BLV.def('gas',...)`
placed after it would also override it.

## How it works

- **Built lazily.** Your function runs once, the first time Brick goes down that cellar door.
- **Runs after `Math.random=_MR`.** It never shifts the seeded world.
- **Randomness.** Use `L.rng()`, `L.r(a,b)` and `L.pick(arr)`. They are seeded with `hashS('bl:'+key)`. Never call `Math.random` in a builder.
- **Coordinates are level-local.** `x`, `y` and `z` are in metres, `y` is up, and the floor of the entry is usually `y=0`.
  - The engine moves the whole level to its own region: `x = 2000 + 600*i` (i = mort 0, gas 1, hall 2, lanes 3, dome 4, spin 5), `y = -160`.
  - Keep your level within ±250 m of the origin on x and z, and between y -30 and 100.
  - `L.ox`, `L.oy`, `L.oz` are the offsets. `L.W(x,y,z)` returns world coordinates, for `burst()` or any other call that wants world space.
- **Hidden when Brick is elsewhere.** The level is invisible whenever Brick isn't in it.
- **Collisions.** Every solid piece goes into the game's own `COLS` / `supportAt` system, so walking, wall kicks, ledge grabs and the snake all just work.
- **Static merging.** Statics (`box`, `plat`, `cyl`, `pipe`, `room`, `corridor`, `ramp`, `slide`, `ladder`, `deco`, `add`) are merged when your function returns, per material and per 40 m cell. Walls, floors and boxes also become camera occluders.
- **Dynamic objects.** Anything you move later must be added with `L.dyn()`, or be one of the moving pieces (`mover`, `faller`, `gate`, `switch`, `valve`, `drain`, `enemy`, collectibles).
- **Each visit starts over.** Every time Brick enters, enemies, gates, switches, arenas, triggers, timers, fallers and movers reset. Picked-up collectibles stay picked up, because they are saved.

## The calls (all on `L`)

### Look

| Call | What it does |
|---|---|
| `L.theme({floor,wall,ceil,trim,pipe})` | Default colours for rooms, corridors, platforms and pipes. |
| `L.mat(color,{shiny,metalness,roughness,...})` | Cached material: `matte`, or `vinyl` with `shiny:true`. |
| `L.glow(color,k)` | Emissive material. |
| `L.grime(color)` | Tiled grime texture with world-space UVs, so big walls don't stretch. Rooms use it by default. |
| `L.ambient(sky,ground,k)` | Hemisphere light while in the level. The sun is off in levels. |
| `L.fog(color)` | Fog and background colour. |
| `L.light(x,y,z,color,intensity,dist)` | A point light. Only the two nearest point lights in the scene are ever lit, so use emissives for the rest. Set `.flick=true` for flicker. |
| `L.sign(x,y,z,'TEXT',{sub,w,h,ry,bg,fg,edge})` | A canvas sign. One draw each, so keep it to about 6 per level. |

```js
L.theme({floor:'#7a7468',wall:'#4e6a78',ceil:'#2a3440',trim:'#c8b890'});L.ambient('#9ad0ff','#2a2420',.6);L.fog('#0c1a24');
L.light(0,5.5,0,'#ffe8c0',34,24);L.sign(0,4.6,-6.65,'GAS-N-GO · BASEMENT',{sub:'STAFF ONLY',w:5,h:1.4});
```

### Space

| Call | What it does |
|---|---|
| `L.room(x,z,w,d,{y,h,t,doors,floor,ceil,floorMat,wallMat,ceilMat})` | Builds a floor, four walls and a ceiling, and adds a camera zone. |
| `L.corridor(x0,z0,x1,z1,{w,h,y,floor,ceil})` | An axis-aligned corridor with open ends and a camera zone. |
| `L.zone(x0,x1,y0,y1,z0,z1)` | A bare camera zone, for open shafts and the like. |
| `L.box(x,y,z,w,h,d,mat,{ry,r,noCol,occ,col,dyn})` | `y` is the bottom of the box. `col` adds collider flags. Returns `{m,c}`. |
| `L.plat(x,yTop,z,w,d,{t,thru,mat})` | A platform whose top is at `yTop`. `thru:true` makes it one-way (you can jump up through it). |
| `L.cyl(x,y,z,r,h,mat,{r1,noCol})` | A cylinder. |
| `L.pipe(x0,y0,z0,x1,y1,z1,r,mat,{noCol,flanges})` | A pipe. Horizontal pipes can be walked on; vertical pipes are posts. |
| `L.ramp(x,y,z,w,len,rise,ry,mat)` | A slope drawn in one piece, standing on invisible steps under 0.6 m each. It rises along `(sin ry, cos ry)`. |
| `L.deco(obj,occ)` / `L.add(geo,mat,pos,rot,scl,{occ,dyn})` | Static decoration, merged. |
| `L.dyn(obj)` | Anything you animate yourself, in a `L.tick`. |

**Doors.** Each door is `[side, offset, width, height, yBottom]`.
- `side` is `'n'` (−z), `'s'` (+z), `'w'` (−x) or `'e'` (+x).
- `offset` is measured along that wall from its centre.
- Walls sit outside the floor rectangle. Two rooms that touch each get their own wall, and the doorway goes through both, so put the same door on both sides.

```js
L.room(0,0,14,14,{h:7,doors:[['e',0,4,4.5]]});L.corridor(7,0,27,0,{w:4,h:4.5});
L.room(42,0,30,20,{h:9,floor:false,doors:[['w',0,4,4.5],['e',-5,4,4.5]]});   // floor:false, then L.box the floor around the sludge
```

**The camera.** It stays inside the zone that holds Brick (or any zone it is already in). Walls and boxes stop its ray. Open
areas with no zone are not clamped, so give big halls a room or zone.

### Way in, way out, checkpoints

| Call | What it does |
|---|---|
| `L.start(x,y,z,face,{ladder:[x,z,ry],h})` | Where Brick lands. It is also the first checkpoint. The cellar ladder with its light shaft is the one way in and the one way out: "Back upstairs" (E) within 1.9 m of it. |
| `L.checkpoint(x,y,z)` | A yellow wet-floor sign. Touching it makes it the respawn point. |
| `L.killY = -30` | Falling below this local `y` is a fall. The default is −30. |

### Sludge and water

| Call | What it does |
|---|---|
| `L.sludge(x,ySurface,z,w,d,{deep,flow:[vx,vz],color,wade,floor})` | Sludge. |
| `L.river(x0,z0,x1,z1,y,width,{speed,deep,color})` | Axis-aligned sludge whose flow runs from the first point to the second. |
| `L.water(x,ySurface,z,w,d,{depth,color,floor})` | Swimmable water using the game's own swim. Its floor is flagged `pool`. Build the basin walls yourself, and keep the edges about 0.8 m above the surface so he can jump out. |

**Deep sludge** (the default) has no floor. Sinking 0.35 m into it is a fall:
- costs **$20**,
- plays the canon booth pair ("Into the sludge." / "Drain Daddies will bill him for the retrieval. Half up front.", or "That's the bad pipe, Nigel." / "They are all the bad pipe, Hal."),
- puts Brick back at the last checkpoint.

**Shallow sludge** (`deep:false`) is wadeable. It carries Brick along `flow`, and the push carries on for a moment after he steps out ("Sludge now has momentum."). `wade` is how far below the surface he stands, 0.35 by default.
- Over a hole, the default is fine.
- Laid over an existing floor at `y=0`, use a surface of 0.3 and `wade:.28`, so the sludge collider is the one he stands on.

```js
L.sludge(32,.3,-6.5,6,7,{deep:false,wade:.28,flow:[0,3.2],color:'#2f6fdb'});
L.river(41,-10,41,10,-.6,8,{speed:2.6});L.water(114,-.8,0,11.2,15.2,{depth:3});
```

### Moving and bouncy things

| Call | What it does |
|---|---|
| `L.mover(x,yTop,z,w,d,{path:[[x,y,z],...],speed,wait,mode,t0,h,color,on})` | A moving platform. `mode` is `'ping'` (there and back), `'loop'` or `'wrap'` (it jumps back to the start, and riders are not dragged along). Brick rides it. `mv.on=false` pauses it. |
| `L.faller(x,yTop,z,w,d,{delay,back,h,mat})` | A floating crate. It bobs; stand on it and it shakes for `delay`, falls, and comes back after `back` seconds. "Drain crates now float. Then stop floating." |
| `L.valve(x,y,z,{k})` | A steam-valve bounce pad. Brick goes up at `JUMP*k` (1.75 is about 9 m). "Steam valves now bounce. Do not ask how." |
| `L.ladder(x,y0,z,y1,face)` | A climbable ladder at `(x,z)`. Brick climbs facing `face` and steps off the top 1 m forward, so put a ledge there. Forward climbs up, back climbs down, jump lets go. |
| `L.slide(x0,y0,z0,x1,y1,z1,{w,acc,max,mat})` | The storm-drain slide. Brick is held in slide mode and speeds up to `max` (17 m/s). Railings are included. Put a "SLIDE · FIVE BUCKS" sign at the top; Brick charges for slides. |

```js
L.mover(35.5,0,0,3,3,{path:[[35.5,0,0],[46.5,0,0]],speed:2.6,wait:1});L.faller(50.6,0,-5,2.2,2.2);
L.valve(63.5,0,-5,{k:1.75});L.ladder(77.2,7,-5,12,Math.PI/2);L.slide(87.6,12,-5,104,0,-5,{w:3});
```

### Doors, switches, triggers, set pieces

| Call | What it does |
|---|---|
| `L.gate(x,y,z,w,h,{ry,open,color})` | A barred gate that slides up. `g.opn()` opens it and `g.cls()` closes it. |
| `L.switch(x,y,z,{how,on,off,timer})` | A switch. `how` is `'pound'` (ground pound), `'hit'` (plunger), `'jet'` (hydro jet for 0.6 s) or `'step'`. With `timer` it pops back up after that many seconds (ticking) and calls `off`. |
| `L.trigger(x,y,z,w,h,d,fn,{once})` | Fires `fn(L)` when Brick enters the box. The box's bottom is at `y`. |
| `L.after(sec,fn)` / `L.every(sec,fn)` | Timers. They are cleared on each entry. |
| `L.tick(fn)` | `fn(dt,L)` runs every frame while in the level. |
| `L.onEnter(fn)` / `L.onReset(fn)` | Hooks that run on each entry. |
| `L.prompt(x,y,z,'Text',fn,r)` | An E-button prompt. |
| `L.say(t,who)` / `L.banner(h,p)` / `L.booth(k,who,line)` | Lines. `L.booth` plays once per key. |

```js
const gate=L.gate(127.3,0,0,4,4.5,{ry:Math.PI/2});L.switch(114,0,0,{how:'pound',on:()=>gate.opn()});
L.every(5,()=>burst(...L.W(41,8.5,-3),18,'#58a8ff',3,-3,.6,1.1,8));
L.trigger(60,0,0,6,6,20,()=>breaking('Steam valves now bounce. Do not ask how.'));
```

### Enemies

`L.enemy(kind,x,y,z,opts)` adds an enemy. The kinds are `'piccolo'`, `'strider'`, `'spring'`, `'bellows'`, `'kite'` and `'spawn'`.

The options:
- `patrol:[[x,z],...]`: the enemy walks the loop when Brick isn't close. A strider always marches it, to a drum.
- `wave:n`: the enemy sleeps, hidden, until `L.waveStart(n)`, then rises out of the floor.
- `aggro` (10, or 9 for spawns): sight range in metres. `leash` (22): how far a piccolo will chase.
- `hp`, `scale`, `flyH` (kite hover height, 2.6).
- `mult` (spawns; true by default): the spawn copies itself every 7 to 11 s while it can see Brick. The level holds at most `L.spawnCap` (8) spawns.
- `boss:true`: a stomp does only 1 damage and the fork does 2.
- `onDie(e,L)`: called when it dies.
- `awake:true`: with `wave`, the enemy starts awake.

| Kind | Behaviour (all **mine** except the canon looks) | HP |
|---|---|---|
| piccolo | Chases inside `aggro`; otherwise patrols. | 1 |
| strider | Canon plume, sash and snare. Marches its patrol to a drum and charges within 5.5 m. | 2 |
| spring | Hops in arcs toward Brick. Stomping it throws Brick to `JUMP*1.55`. | 1 |
| bellows | Breathes in for 2.2 s, pulling Brick toward it, then gusts him away. Muffles music the most. | 2 |
| kite | Hovers and swoops through Brick. The hydro jet or the plunger knocks it down for 4 s, and then it can be stomped. | 1 |
| spawn | A Lil Cache copy. Scuttles at Brick, glitch-blinks and multiplies ("Spawns now multiply. (Known issue.)"). The jet melts it. | 1 |

Every Reedkin muffles the music near it. What hurts enemies:
- **Stomp** (landing on top): kills.
- **Plunger**: 1 damage, or 2 from the combo finisher.
- **Ground pound**: 2 damage within 3.4 m.
- **Tuning fork** (G): kills every Reedkin within 11 m, for one ring.

When an enemy touches Brick:
- he is knocked back;
- Gary's cans take the hit, if he has any;
- otherwise he loses $10, which pops out as a sheckel he can grab back for 4 s;
- canon booth lines play, at most every 14 s.

The minute does not absorb hits in levels, because its history lies outside.

**Waves and patrols**
```js
L.enemy('strider',95,0,5,{patrol:[[90,6],[103,6],[103,-2],[90,-2]]});
L.enemy('piccolo',140,0,-4,{wave:1});L.enemy('spring',142,0,6,{wave:2});L.enemy('spawn',140,0,0,{wave:3});
L.onWave(1,()=>banner('ONE DOWN',''));   // runs when every enemy of wave 1 (spawned copies included) is dead
L.waveStart(1);                           // or let an arena start them
```

**`L.arena(x,y,z,r,{waves,gates,title,doneTitle,doneText,onStart,onClear,boss})`**

The arena starts when Brick comes within `r`:
1. it closes `gates`;
2. it runs `waves` in order;
3. then, if there is a `boss`, it calls `boss.start(A,L)`, and `boss.upd(dt,A,L)` every frame after that;
4. you call `A.clear()` when the boss is beaten. Clearing opens the gates.

This is the boss arena hook:

```js
L.arena(145,0,0,11,{waves:[1,2,3],gates:[gate,g2],boss:{start(A,L){L.enemy('strider',145,0,6,{scale:1.5,hp:4,boss:true,awake:true,onDie:()=>A.clear()})}}});
```

### Collectibles

| Call | What it does |
|---|---|
| `L.sheckel(x,y,z)`, `L.sheckels(x0,y0,z0,x1,y1,z1,n)` (a line), `L.ring(x,y,z,r,n)` | **Sheckels**: Brick's word for cash, $10 each, added to the same money total. The look is a gold coin with the blue Drain Daddies drop (**mine**). One instanced draw for the whole level. |
| `L.jt(x,y,z)` | A J token, using the game's J texture. It adds to `JT.bank`, or pays down the tab, exactly like a town J. |
| `L.special(x,y,z,{name,make:(g,L)=>{...}})` | The level's special. `name` labels the HUD, the pause board and the payday card. `make` builds the model into group `g`; the default is a glowing octahedron. `L.specialLine` is the banner text when he picks one up. |

**Reach.** A sheckel is taken within 1.1 m sideways and 1.4 m of his middle. A J or special is taken within 1.25 m (special 1.35 m) of his body, from his feet+0.3 to his head (+1.7). So a J at 2.4 m over a floor at 0 can be taken standing; at 3.2 m he must jump.

### The end

| Call | What it does |
|---|---|
| `L.drain(x,y,z,{ready:L=>bool,notYet:'text'})` | The final drain. By default it is ready once every arena is cleared. When ready it glows, and the plunger combo finisher, a ground pound or the snake (G) clears it. |
| `L.end({pay,place,line,scene,seshMax,replay,wu:{subject,line}})` | Sets up the celebration. |

The `L.end` settings:
- `pay`: overrides `J.pay`.
- `place`: the PAYDAY title.
- `line`: the client's line, `J.end` by default.
- `scene`: an index into `SD.sesh` to force one canon three-amigo scene. By default it picks among scenes of at most 5 lines.
- `seshMax`: hard stop for the sesh, 15 s by default.
- `replay`: the pay factor when the job is already done. The default is 0.5 for `BLV.finishNow`; a normal drain on a done job just says it's done, unless `replay` is set.
- `wu.subject` / `wu.line`: June's write-up subject and second line. The second line defaults to the canon "Incident report. All of you. Especially the hat."

**The celebration, in order.** It lasts about 30 to 38 s, and Space, Esc or the pad's A or Start skips it.
1. The drain swirls out.
2. The PAYDAY card: job pay, sheckels found this visit × $10, J and special counts, and the total. The money is paid and `setJobDone` is called.
3. Zeke and June slide down a rope and walk over.
4. Brick: "See it and send it!", then "Bro. It's time. See one, send one."
5. The canon crew sesh.
6. `callJ(zeke)`.
7. June's INCIDENT REPORT card (#9 the first time, then counting up). June: "That's going in the incident report." Brick: "Half up front."
8. A fade, and Brick is back outside the cellar door. This honours `J.ret`, so the motel cellar still works.

## Save ids

Everything lives in the save's `ext.blv`: `{got:[ids], tot:{key:[sheckels,js,specials,specialName]}, wu:n, at:jobId|null}`.
Old saves have no `ext.blv`, which means nothing has been collected yet.

| Id | Meaning |
|---|---|
| `bl:<key>:s<n>` | A sheckel. `n` counts from 1 in the order your code creates them. |
| `bl:<key>:j<n>` | A J token. |
| `bl:<key>:x<n>` | A special. |
| `bl:<key>:<name>` | Your own flags: `L.flag('boss',1)` sets one, `L.flag('boss')` reads it. The engine sets `bl:<key>:pay` at the payday. |

**Keep the creation order stable.** If you reorder the sheckel calls after people have played, saved ids point at different coins.
Don't create collectibles inside `onEnter` or `tick`.

`at` is set while Brick is in a level. On load, or on Quit to title, he is put back outside that job's cellar door.

## Budget

- **At most about 250 draw calls** in any view of a level. The proving ground measures 113 at the entry (the whole first room plus the corridor in view), 38 to 112 elsewhere, and 48 to 93 during the celebration; see REPORT.md.
- **Typical costs:**
  - merged statics: 1 draw per material per 40 m cell;
  - sheckels: 1 draw;
  - J token: 1;
  - sign: 1;
  - sludge or water plane: 1 each;
  - enemy: 1, or 2 with a moving part (spring, bellows, kite), and spawns blink 2 more while glitching;
  - mover or faller: 1;
  - gate: about 6;
  - switch: 2;
  - valve: about 5;
  - point light: 0 draws, but only 2 are ever lit;
  - every dynamic mesh you `L.dyn` yourself: 1.
- Keep enemies awake at once to about 12, and use waves.
- Keep each level to fewer than about 800 colliders. Each `room` is about 12.
- On LITE (phones and the low preset), materials are already Standard rather than Physical. Halve your decoration when `LITE` is true; never cut gameplay pieces.

## Test hooks (`__bww.BLV`)

| Hook | What it does |
|---|---|
| `__bww.BLV.warp('gas','start')` | Builds the level if needed and goes in. |
| `__bww.BLV.warp('gas','end')` | Goes in next to the drain, with every arena already cleared. |
| `__bww.BLV.warp('gas',2)` | Goes to checkpoint number 2, in creation order. |
| `__bww.BLV.warp('gas',[x,y,z,face])` | Goes to a level-local position. |
| `__bww.BLV.finishNow()` | Runs the whole celebration from where Brick is. |
| `__bww.BLV.skip()` | Skips the celebration. |
| `__bww.BLV.info()` | Returns `{calls, tris, merged, cols, enemies, coins:[got,total], js, x, cel:phase, buildMs}`. `calls` is from `renderer.info` for the last frame. |
| `__bww.BLV.cur`, `.LV`, `.ST`, `.cel` | Live state. |
| `e.frz=1` on an entry of `BLV.cur.enemies` | Freezes that enemy in place (for screenshots). Set it back to 0. |
| `window.__free=[cx,cy,cz,tx,ty,tz]` | Free camera (world coordinates) for screenshots; `null` to release. |

`window.__fast=3` speeds up the simulation in the swiftshader bots. Run browser tests under `flock S/bots/browser.lock`.
