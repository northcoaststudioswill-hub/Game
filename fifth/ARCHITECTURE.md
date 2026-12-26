# DEAD STICK: design lock and technical contract (one player, Xbox pad first, phone from the first flight)

## The game
1931. Morning, a small open aeroplane over the mountains, and the engine stops. Everybody would land. The sea is far away in the evening sun, and **you fly on.** No engine, ever. A flying game about nerve.

### One rule: NEARNESS PAYS
Height is your only fuel. Dive and you are fast. **The closer you fly to anything, the more speed it gives you:** wing over wheat, along a wall of rock, under a bridge, past a church tower, through a gate of poplars. 90 cm is polite. 7 cm is silence. The closer, the more the world goes quiet, and when you leave it the roar comes back. The answer is always a number in centimetres, and it is yours.
A decision every five seconds: which slope pays me, how low dare I go, when do I spend it.

### The air is seen, and you HIT it
No circling, ever. Rising air is a thing you hit once: cross its heart fast, pull up inside, and it throws you as high as you were fast. Everything has a face: dust off a field, leaves off a ridge, storks, smoke that bends, the flat dark belly of a cloud, spray off a crest. **Nothing invisible.** Your **shadow** is the altimeter: small and far, then it comes running, and at one metre you touch it.

### Every dusk you land, anywhere
Light is the clock: one flight is one day, three to four minutes. Never a crash, never a game over: touch the ground badly and you bounce, lose speed, and somewhere you come down. Then you are THERE: a pasture, a frozen lake, a football match, a wedding, a vineyard, a moving train. Somebody is standing there. One warm small scene, a cup of something, you sleep under the wing, and tomorrow starts in that field. A landing is the finale of every flight: one breath long, one button, marked for how softly.

### Four countries, four kinds of air (about 10 km each, 40 km to the sea)
1. **The wheat** (gentle hills, hedges, poplars, villages, a river): slopes and dust devils. Teaches everything without a word.
2. **The wall** (gorges, glacier, viaducts, a castle on a needle): wind that climbs rock faces; cold air that pulls you down over ice. Bridges.
3. **The front** (plain, power lines, a railway, a burning summer storm that travels with you): ride the edge of a thunderstorm. Night comes early: the **moving train** with its lit windows. And the one great surprise: a wave of air behind the storm that throws you so high that the sky is **black at noon, with stars**, and up there other gliders circle quietly who have not landed in years.
4. **The coast** (dunes, salt lagoons, islands, lighthouses): no lift but the water: a hand above the waves is the only air that carries. Then the sea, and where you land there is the end.

### Why again tomorrow
Your line on the map stays, every landing a small picture on it. **How many days to the sea?** First time ten or twelve. A master: one. The closest pass of your life, in centimetres. **Yesterday's you** flies beside you as a second glider and does what you always do. A new wind every real day, the same for everybody that day (seed = date).

## Laws
1. The first dive roars within ten seconds; nobody reads 'I am losing'. 2. Something pays every five seconds, everywhere. 3. Let go of the stick and it flies level and safe. One thumb is enough. 4. Never a crash screen, never 'try again'. 5. The number is honest: what you see is what is measured. 6. Every important sound has a visible twin. 7. A tested phone, pad and mouse in the first hour. 8. Every drawing trick has a switch (`?no=grass,clouds,...`).

## Controls
**Xbox:** left stick flies (up = nose down or nose up: the first dive asks, setting kept). A or RT = FOLD (wings back, dive, fast). B or LT = BRAKE (air brakes, landing). Menu = pause. **Phone:** left thumb anywhere = stick, right side = FOLD, small BRAKE above. **Mouse:** moves the nose, left = fold, right = brake. **Keys:** WASD or arrows, Space, Shift is forbidden, so E or F = brake. All menus by all of them.

## Look (Vera): the first of our games with REAL LIGHT
Low raking sun, living wheat that bends under your wing, cloud shadows as big as villages racing over hills, rivers that flash when they pass under the sun, cold clear air, dark sharp ridges. Morning to dusk in every flight. No haze, no flat poster. Beautiful with NO grass at all; grass only close under the wing.
## Sound (Echo): wind is the instrument, near = silence, then the roar; the variometer sings when you rise; a small tune at the fire, made in code.

## Tech
Plain ES modules, Three.js r180, metres, Y up, **the sea is towards -z**, x = 0 is the middle of a valley strip 3 km wide, countries at z 0..-10000, -10000..-20000, -20000..-30000, -30000..-40000. No build. `node tools/serve.mjs`. URL: `z=<start>` `at=<place>` `day=n` `sun=0..1` `seed=n` `q=low|medium|high` `no=a,b` `test=1`. Modules default-export `create(G)` with `{ready?, levelStart?, levelEnd?, step?(dt<=1/90), frame?(dt, real), ...api}` stored as `G[key]`. Those five names are never used for anything else. Budgets: 180 calls, 450k triangles, 20 programs at medium; phone (low): 100 calls, 180k.
Order of truth: **flight numbers first (Juno), land from them (Moss), looks from the land (Vera).**

| key | files (owner) | public API |
|---|---|---|
| input | fly/input.js (Juno) | `stick {x, y}` (y > 0 = nose down after settings), `fold`, `brake`, `pause` buttons `{down, pressed, released}`, `menu {x,y,yes,no}`, `kind 'pad'\|'kb'\|'mouse'\|'touch'`, `touch` for Echo's layer, `override(o)`, `rumble(strength, s)` |
| land | land/index.js, land/shape.js, land/places.js (Moss) | `height(x,z)`, `normal(x,z,out)`, `kind(x,z)` ('wheat grass rock ice water road sand ...'), `solids` list `{type 'box'\|'capsule'\|'cone', ...}`, `near(pos, r) -> {d, point, what}` true distance to the nearest surface of anything, `places [{name, pos, r, type, country}]`, `mesh chunks` round the glider, `country(z)`; the height function is plain JS and has a GLSL twin only if Vera needs it |
| flight | fly/flight.js (Juno) | `pos vel quat speed height agl bank pitch folded braking stateName ('fly','skim','fold','flare','roll','rest','carried')`, `wings [tipL, tipR]` world, `gain` (what nearness pays now), `closest`, `teleport`, `push(v)`, `metrics` |
| cam | fly/camera.js (Juno) | chase, near = lower and wider, `snap shake focus release`, landing camera |
| air | air/index.js (Knox) | things that lift: `list [{pos, r, top, kind, power}]`, `at(pos, out)` wind vector, the storm, the wave; each drawn by Vera or Pip from the list |
| run | run/index.js, run/ghost.js, run/bot.js (Knox) | days, distance, dusk, skim scoring (`skim {cm, what, s}`), best lists, daily wind, yesterday's you, save; **the clumsy bot** (0.25 s late, shaking thumb) everybody uses |
| art | art/*.js (Vera) | `material prop sun(0..1) render resize compile`, terrain, water, sky, clouds and their shadows, grass, the glider's shadow |
| craft, folk, fx | craft/*.js (Pip) | the glider (bends, shakes, folds), the pilot, landing scenes and people, animals that look up, trails |
| audio, ui | audio/*, ui/* (Echo) | wind, silence, song; title, HUD (one number), touch layer, map with your line, pause, settings |

Events: `state level:start fold unfold skim:start {what} skim {cm, what} skim:end {cm, s, paid} lift {kind, height} bounce {speed} touch {soft 0..1, place} rest {place, day} dusk country {n} near:miss ghost:pass best {what, value} black train sea ending`.
Flow (core/game.js): `boot title fly landed map paused ending`.
