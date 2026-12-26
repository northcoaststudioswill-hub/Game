# MINE!: design lock and technical contract (two players, one couch, one screen)

## The game
The Riviera, 1962, blazing noon. The old Contessa sails away for ever at sunset and is giving everything away: **whatever you touch by sunset is yours.** The whole town is grabbing. **Two people** reached for the same thing at the same moment and now they are joined for good: one long rubber arm, from her fist to his (or his to his, or hers to hers: a round short one and a long thin one, nobody says who is who). Nobody explains the arm.
Joy, mischief, swagger. Nobody dies, nobody loses, nothing is ever a player's fault. The line they shout: "Throw me! THROW ME! That one's MINE!"

### The verb: ONE BUTTON
- **HOLD = plant.** Your feet are nailed down; nobody and nothing can move you. Your partner, if moving, whips round you on the rubber arm, faster and wider the longer you hold; the arm creaks upward in pitch so you can hear the best moment.
- **LET GO = go.** Your partner flies, still joined, and the arm yanks you after them. Planter's stick turns the swing; flyer's stick bends the flight. Land, hold, and the other one is whipped past. That is how you cross streets and climb the town.
- All four cases are fun: **one holds** = swing. **Both hold** = tug of war, the arm goes thin and red hot, first to let go is fired past the other. **Neither holds, on the ground** = you run, the arm gives generously, the faster one drags the slower along, never a dead stop. **Neither holds, in the air** = arms wide, you sail down slowly together.
- **CATCH:** come near your partner in the air and you simply have each other. Slap, cheer. A bad throw is still a funny throw and always ends somewhere good: awnings bounce, washing lines spring, the harbour spits you out.
- Second button, small: **HOP**. Beginner proof: one player who never touches the pad is still the pole the other flies round, and two buttons mashed at random still travel.

### Loot: YOU WEAR IT
- Loot goes only to **the one who is flying.** The way to be nice is to throw. The way to be cheeky is to plant when the other wanted to.
- **No numbers on screen.** Three hats on one head, a lampshade, the bride's veil, a tuba round the belly. You look across at your partner and that is the score, and the joke. Everything worn is oversized and flaps when you fly.
- **OURS: the big things** (a piano, a marble Venus, a bicycle, a wedding arch, a rowing boat, a stuffed bear, the band's drum) only come when **both hold on** at once. They hang on the arm between you like washing, for everyone to see, and change how the arm swings.

### The town is alive
People in the streets who are grabbing too, laughing, cheering whoever flies over them. A few **stewards in white gloves** object to everything: bowling pins with whistles. If one grabs a player, only the partner can swing them free. Rich rivals carry off things you wanted, and drop them when hit. A swing that hits something is the same swing you travel with; there is no attack button, no health, no death.

### One afternoon, about ten minutes, never the same twice
One open town on a hillside: harbour, market square, stairs, church, grand hotel, roofs, villa on top, yacht in the bay. The sun crosses the sky and is the clock. **Happenings** come in a shuffled order: the wedding, the brass band, the bicycle race, the fashion show, the moving of the hotel's furniture; each brings its own loot and one big OURS. Last minute: everything still left is thrown from the villa's terrace. At sunset, the Contessa takes **THE PHOTOGRAPH**: the two of you, wearing it all, the arm between you sagging with everything that is OURS. OURS comes first and biggest; then who wore what, one funny line each, no winner declared unless you ask. Your two names on it (they can type them). **It goes in the album.** The album is the title screen. "One more?"

### Look (Vera): a 1962 travel poster that moves
Solid sunlit colours, yellow, coral, mint, white walls; every shadow cobalt blue. No outlines, no haze, no black and red, nothing from the first three. **Two colours belong only to the players**, one each, never worn by the town; the arm changes from one to the other in the middle. Found in one second at the farthest camera at LOW, or it is wrong.

### Sound (Echo)
Two instruments, one each: hold and it holds a note, fly and it runs. Together they are the tune, and it only sounds complete while you throw each other. Rubber creak, slap of the catch, crowd that roars, whistles. All made in code.

## Laws
1. Who is planted cannot be moved by anybody. 2. At any moment only one of you has to do something, and doing nothing still helps. 3. Nobody waits: three ways up everything, the lowest is stairs. 4. No number tells anybody they are worse. 5. The first minute has no menu beyond "press a button to join" and no text beyond HOLD and LET GO. 6. Every test runs with a PAIR: a good one, a mixed one (one good, one clumsy, then swapped), and one where a player puts the pad down. A pair bot has two heads: each sees only what is on screen and hears "NOW" 0.4 to 0.8 s late.

## Controls: Xbox controllers first, one player with the mate, phone by touch (team/SPRINT4.md). Keyboard (no Ctrl, Alt, Cmd or Shift anywhere: Ctrl+W closes the tab, five Shifts open sticky keys)
Left of the keyboard: WASD, HOLD = Space or F, HOP = E or Q. Right: arrows, HOLD = Enter or L, HOP = Period or Slash. Any gamepad: stick, HOLD = any face button or trigger, HOP = bumpers. Join by pressing your own HOLD, any mix. Pads can come and go; a sleeping pad never stops the other player. No camera stick at all. Rumble per player. Touch: see team/SPRINT4.md.

## Tech
Plain ES modules, Three.js r180, metres, Y up, no build. Plumbing may come from ../encore or ../third (physics, quality steps, compile, merge, loading page, save), nothing visible or audible. `node tools/serve.mjs`; URL: `level=town|gym`, `at=<place>`, `sun=0..1` (time of day), `seed=n`, `q`, `test=1`. Modules default-export `create(G)` and return `{ ready?, levelStart?(level), levelEnd?, step?(dt), frame?(dt, dtReal), ...api }`, stored as `G[key]`; entities from `G.spawners[type]`.
Paid for already: measure before you freeze a number; film from the game camera first; journey test from the first playable build that checks what is on screen; under 25 programs, 250 calls with shadows counted, 600k triangles; tools/check.sh on a copy before saving (a // in the middle of a line has cost us six bugs).

| key | files (owner) | public API |
|---|---|---|
| input | duo/input.js (Juno; join screen Echo) | `p[0], p[1]`: `{move{x,y}, hold{down,pressed,released}, hop{..}, device, joined}`, `pause`, `override([o0,o1])` for tests with `{move or world:{x,z}, hold, hop}`, `rumble(i, strength, s)` |
| physics | duo/physics.js (Juno) | as before: `setStatic addMover removeMover raycast groundAt capsule`; userData `bounce` for awnings |
| duo | duo/duo.js, duo/arm.js (Juno) | `a, b` = players `{i, pos, vel, facing, yaw, state ('idle run hop planted swung fly sail tug land tumble held cine'), stateTime, grounded, planted, partner}`; `arm {points[], length, tension 0..1, load}`; `mid`, `grab(i, by)`, `free(i)`, `teleport`, `setCine`, `metrics` |
| cam | duo/camera.js (Juno) | one shared camera, never loses either, looks where they are going; `snap shake focus release` |
| loot | loot/index.js, loot/things.js (Knox; bodies Pip) | small things and OURS; `wear[0], wear[1]` lists, `ours` list; `spawn(def)`, `give(i, thing)`, `both(thing)`, `score()` for the photograph |
| folk | folk/index.js (Knox; bodies Pip) | instanced townspeople, stewards, rivals; `crowd near(pos,r) scatter cheer` |
| day | day/index.js (Knox with Moss) | sun as clock, happenings in seeded order, last minute, photograph trigger |
| world | world/index.js, kit.js, town.js (Moss) | `build(id) -> {id, root, spawn, places, colliders, movers, entities, spots:[{pos, kind:'small'\|'ours', height}], paths for people, base, bounds, killY}`; awnings, washing lines, fountains, stairs, moving things |
| art | art/*.js (Vera) | `material prop sun(0..1) render resize compile`, quality steps |
| fx, chars | chars/*.js (Pip) | the two, the arm drawn from `duo.arm.points`, worn things, townspeople, stewards, Contessa; the photograph's poses |
| audio, ui | audio/*, ui/* (Echo) | join, title as album, HOLD / LET GO, photograph and album, pause, settings (assists per player), loading page |

Events: `state level:start join {i} plant {i,pos} swing {i,speed} release {i,speed,by} fly {i} catch {pos} tug snap {i} sail land {i,speed,surface} bounce {pos} hop {i} loot {i,thing,pos} ours {thing,pos} steward:grab {i} steward:freed {i} pin {pos,n} rival:drop happening {name} cheer {pos,n} sun {v} last photograph {step} ending`.
