# HIGH WATER
**OFF SEASON, but every few minutes the sea comes back as a wall of water: you run for your house, because it floats, and wherever it comes down is your new address.**
You never steer a house. You only pull on things.
More fun because a base used to be a place, and now it's a thing you run for, ride, and haul alongside somebody else's.

## Kept
Gather, craft, build, lock, raid, be raided; weighty melee, guns, key tags, dropped packs; seven named bots who live by your rules; the hotel, its staff and the Night Manager; time away.
## Upside down
- **The ground is a clock.** Low water: a bare seabed full of wrecks and loot. Then the horn, a white line on the horizon, and everybody runs.
- **A base is a raft.** Same pieces, on drums. Every tide it lifts, drifts and comes down somewhere else, beside somebody else.
- **The line gun** is the verb. Hook a house and haul: the two grind together, you jump. Hook a crate: it comes to you. Hook a man: he goes in the sea. A line on YOUR rail means you are being raided: run and cut it.
- **The end.** At the third high water the Grand Hotel comes off its foundations and drifts through everybody. Hook it.

## The look: reference/look-b, Storm Season
Grey sea, rain, wet metal, one low sun behind the cloud. Colour only on what is switched on or hazard-painted. Yellow line, lit windows and headlamps carry the eye. Every house: its own silhouette, lit windows, plot number. No neon sunset, no buildings on legs: both belong to another team.

## First thirty seconds (the whole game, small)
0 s: you wake on wet sand, line gun in hand. A horn. Behind you the horizon stands up. Ahead, 45 m off, a small lit hut on drums: yours, number 14. 3 to 12 s: you run, sand shaking. 14 s: you are aboard, the wave hits, the floor **lifts**. 20 s: you're riding, and Marlo's house slides past, 20 m off. RT: the hook bites. Hold: it comes. 30 s: crunch. Jump.
No text needed for any of it. Miss the hut and you're swimming, and the line pulls you out.

## The clock (`W.tide`, advanced by game dt so tests can run it fast)
low 150 s | horn 25 s | wave crosses the map from south (+z) to north in 14 s | high 95 s | ebb 20 s. First visit starts at the horn.
Water stands about 6 m over the seabed at high; the hotel hill stays dry except on every third tide (9 m), when the hotel goes. The sea leaves new loot and wrecks each time, and takes what lies loose.

## Rules
1. Pieces live in HOUSE space (`P.plot`, local x,y,z,r). A house is one offset: `{x, y, z}`. **It moves and rises, it never turns.** Rocking is drawn, not simulated. `toWorld` and `toLocal` are Castellan's; nobody else does that maths.
2. Riders are carried exactly: the house moves, then everybody standing on it, then they walk.
3. Houses move only by current, bumps and lines. Forces go through `house.push(h, fx, fz)`.
4. Water is one function, `tide.at(x, z)`. Drawing, floating, swimming and bots all read it.
5. Everything the player can do, a bot can do, through the same function. And the other way round: whatever a bot can do, WE press the button and see it work.
6. In the water you swim, slowly, breath draining. Out of breath, you drown: pack floats where you went down.

## Controls
WASD or L walk. Click or RT strike; with the line gun, fire, then **hold to haul**. Right click or LT aim. RB heavy. Space or B **jump** (stand still or walk) and roll (while locked on). E or A use, climb, cut a line. R or X patch, reload, **let go of the line**. Tab or Y bag. B or D-pad down build. Slot 1 is always the line gun.

## State and exports
`W.houses[plot] = {plot, name, x, y, z, vx, vz, state: 'aground'|'afloat', w, d, look}`; runtime extras start with `_`. Actor on a deck: `a.deck = plot` or null. In water: `a.swim = true`.
- **house.js, Castellan**: `list()`, `house(plot)`, `toWorld(h,x,y,z)`, `toLocal(h,x,y,z)`, `houseAt(x,z)`, `deckAt(x,z)` (deck height or -99, for heightAt), `push(h,fx,fz)`, `mass(h)`, `bounds(h)` world box, `starter(plot,x,z)`, `update(dt)`: float, drift, bump (damage by speed), settle, carry riders. Collision against walls of moving houses inside `collide`
- **tide.js, Whitcomb**: `phase()` -> `{name, left, n}`, `at(x,z)`, `depth(x,z)`, `front()` -> z or null, `current(x,z)` -> `{x,z}`, `skip()` for tests
- **line.js, Okafor**: `lines` (array of `{id, by, from:{plot|actor}, to:{plot|box|actor|fixed}, a:{x,y,z}, b:{x,y,z}, len, taut, hp}`), `fire(actor, dx,dy,dz)`, `haul(actor, on)`, `letGo(actor)`, `cut(line, by)`, `linesOn(plot)`
- **sea.js, Tull**: draws the sea from `tide`, the standing wave front, foam round hulls, rain, lines (from `line.lines`), rocking of houses, `splash(x,z,k)`
Events: `horn` `waveNear {left}` `waveHit {plot|actor}` `high` `ebb` `low` `lifted {h}` `landed {h}` `bump {a,b,speed,x,z}` `lineFired {by}` `lineBit {line}` `lineCut {line,by}` `lineTaut {line}` `splash {x,z,k}` `swim {actor}` `drowned {actor}` `boarded {actor,plot}` `hotelLoose`

## One owner per file
| Who | Files |
|--|--|
| **Okafor**, lead | PIVOT.md; `line player camera combat guns audio main state input gamepad padfeel glyphs keys hud bag start options icons sign barks`, index.html, style.css; integration, keyboard and pad runs |
| **Castellan** | `house base boxes save away actions items economy interact survive links`; save key `highwater.save.1` |
| **Whitcomb** | `tide map nav bots people cast staff enemies bosses event`; seabed, wrecks, bots that run, hook, board, cut; the hotel's route and fight |
| **Tull** | `sea sky look post fx landmarks world world-ground nodes* batch models* held atlas pbr cull pieces*`; storm look on a preset that really compiles here; drums under houses, lit windows; the hotel coming loose |

## Order
1. **It floats** (T+10): starter hut, tide, sea plane, you stand on it and it lifts and drifts. Grey is fine. 2. **The wave and the line** (T+18). 3. One house alongside, board, loot, ebb, new address (T+25, first playable). 4. Seven bots living it, build, save, storm look, sound. 5. The hotel. 6. Freeze.
The build boots at every moment. Every sound is checked by listening to the bus, because last time the game was silent and nobody noticed.
