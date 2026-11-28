# SECOND CHANCE

**Issue #1: Dead on Arrival.** A third-person supernatural action-adventure in one HTML file, built phone-first
(landscape), in a cel-shaded comic-book style: thick ink outlines, flat colour, halftone shadow, lettered impacts.

You are Dez Calloway, a courier shot dead in Halloran Alley at 11:47 PM. At 11:48 a man with a ledger offers you
your life back until dawn, on terms: find out who is stealing souls in this city.

**Play:** open [`index.html`](index.html) in a browser, on a phone or a desktop. It is self-contained (Three.js r160
is inlined), downloads nothing, and works offline. Progress saves to the browser on that device.

This is its own game. Nothing outside the `second-chance/` folder is touched by it.

| Title | The opening page | Taking the mark |
|---|---|---|
| ![Title](playtest/01-title.jpg) | ![Intro](playtest/02-intro-page.jpg) | ![Mark](playtest/03-taking-the-mark.jpg) |

| Ember: Pyre | Shade: Shadowstep | Tether: Grave Chain |
|---|---|---|
| ![Ember](playtest/05-ember-pyre.jpg) | ![Shade](playtest/06-shade-shadowstep.jpg) | ![Tether](playtest/07-tether-grave-chain.jpg) |

| Ferry Street | Warehouse 9 | The rooftops |
|---|---|---|
| ![Street](playtest/04-ferry-street.jpg) | ![Warehouse](playtest/09-warehouse.jpg) | ![Roof](playtest/10-rooftops.jpg) |

| Finisher camera | Deacon Voss | On a phone |
|---|---|---|
| ![Finisher](playtest/08-finisher-camera.jpg) | ![Voss](playtest/11-voss.jpg) | ![Phone](playtest/13-phone-landscape.jpg) |

New in v0.2:

| Echo: the alley remembers | Echo: the office | Ruth on the tenement roof |
|---|---|---|
| ![Echo alley](playtest/15-echo-alley.jpg) | ![Echo office](playtest/16-echo-office.jpg) | ![Ruth](playtest/18-ruth.jpg) |

| Tally's ledger | Counter after a late dodge | Lamp-oil drum |
|---|---|---|
| ![Ledger](playtest/19-ledger.jpg) | ![Counter](playtest/20-counter.jpg) | ![Drum](playtest/21-drum.jpg) |

| A Caller's bottle | Up the containers | The roofs and the plank |
|---|---|---|
| ![Caller](playtest/22-caller.jpg) | ![Climb](playtest/23-climb.jpg) | ![Rooftops](playtest/17-rooftops-laundry.jpg) |

New in v0.3, the mystery:

| Otis at the Lethe | Nell on the radio | The case board |
|---|---|---|
| ![Otis](playtest/24-otis.jpg) | ![Nell](playtest/25-nell-radio.jpg) | ![Case board](playtest/27-case-board.jpg) |

| A chapter card | The last page |
|---|---|
| ![Chapter](playtest/26-chapter.jpg) | ![Cliffhanger](playtest/28-cliffhanger.jpg) |

New in v0.4:

| The chase | What Nell did |
|---|---|
| ![Chase](playtest/29-chase.jpg) | ![Nell](playtest/30-nell-confront.jpg) |

New in v0.5:

| Grab and throw | A woman in red | Asking Mr. Tally | Voss talks back |
|---|---|---|---|
| ![Throw](playtest/31-throw.jpg) | ![Red](playtest/32-woman-in-red.jpg) | ![Tally](playtest/33-tally.jpg) | ![Voss](playtest/34-voss-lines.jpg) |

New in v0.6, more of the block:

| Inside the Lethe | Mags's booth and the jukebox | Ferry Street shopfronts |
|---|---|---|
| ![Lethe](playtest/35-lethe-bar.jpg) | ![Booths](playtest/36-lethe-booths.jpg) | ![Shops](playtest/37-shopfronts.jpg) |

| Ferry Landing | The map |
|---|---|
| ![Landing](playtest/38-ferry-landing.jpg) | ![Map](playtest/39-map.jpg) |

New in v0.7, for new players and up on the Meridian's top floor:

| How to play | Before a new game | First steps, coached |
|---|---|---|
| ![How to play](playtest/40-how-to-play.jpg) | ![New game](playtest/41-new-game.jpg) | ![Coach](playtest/42-coach-first-steps.jpg) |

| The coached dodge | Josie's room | 11:47 PM, eleven blocks away |
|---|---|---|
| ![Dodge](playtest/43-coach-dodge.jpg) | ![Room](playtest/44-josie-room.jpg) | ![Echo](playtest/45-josie-echo.jpg) |

New in v0.8, a new skeleton for the whole cast (the pictures above were taken before it and show the older models):

| The cast, front and back | Sixteen of Dez's poses | Left alone, he looks at the mark |
|---|---|---|
| ![Cast](playtest/46-cast-new-skeleton.jpg) | ![Poses](playtest/47-pose-sheet.jpg) | ![Fidget](playtest/48-fidget-marked-arm.jpg) |

| Strafing on a lock | The wet alley | Lightning |
|---|---|---|
| ![Strafe](playtest/49-strafe-on-lock.jpg) | ![Wet](playtest/50-wet-alley.jpg) | ![Lightning](playtest/51-lightning.jpg) |

## The camera rule

**Third person, always.** There is no first-person mode in the game, for aiming, powers or anything else.

- The camera rides behind and a little above Dez and keeps the whole body in frame.
- Drag to turn it; the drag is eased so a thumb never jerks the view. Leave it alone while running and it drifts
  back behind you, the way PS2-era action games did.
- Near a wall it shortens. If there is no room behind at all it **climbs** and looks down rather than closing in.
- In a fight it pulls back for a wider view, and further still while locked on to someone far away.
- It only leaves Dez's back for staged shots: the opening, taking the mark, the shutter rising, Voss's entrance,
  finishers and the ending.

The automated playthrough (below) checks this on every frame of a whole run.

## Controls

| | Phone | Keyboard and mouse | Gamepad |
|---|---|---|---|
| Move | Left thumb, anywhere on the left side | `W A S D` | Left stick |
| Camera | Drag on the right side | Drag the mouse, or arrow keys | Right stick |
| Attack | ATTACK | `J`, or click | X |
| Dodge | DODGE | `Space` or `K` | B |
| Power | The path button | `L` or `Q` | Y |
| Interact | LOOK (its label changes) | `E` or `F` | A |
| Lock-on | LOCK | `Tab` or `R` | RB |
| Pause | II | `Esc` or `P` | Start |

- **Attack** three times for a combo: a straight, a hook with the marked hand, a spinning kick. Buy PAST DUE from
  Tally and a fourth hit leaps and slams the combo home.
- **Dodge** is a roll with a moment of safety. Dodge just as a blow lands and time slows ("TOO SLOW!"). Hit
  **Attack** inside that slowdown to **counter**: Dez crosses the gap and lands a heavy blow.
- **Power** costs a third of the bar. Hits, kills and late dodges refill it.
- **Interact** looks at clues, opens things, climbs ladders, talks, and finishes a staggered enemy.
- **Second chance:** the first time you go down you get back up. A crossing gives it back.

## The three paths

You choose at the first crossing (the glowing mark in the alley) and can change at any crossing. The path colours
Dez's scarf, eye and marked arm.

| Path | Power | What Dez does | Passive |
|---|---|---|---|
| **Ember**, the Furnace | Pyre | Leaps and slams a burning fist into the ground: a ring of fire around him | The third combo hit bursts into flame |
| **Shade**, the Long Dark | Shadowstep | Drops into his shadow and comes up behind the target with a rising slash | Dodge goes further and forgives more |
| **Tether**, the Drowned Chain | Grave Chain | Throws spectral chains, drags up to three enemies in and holds them still | Every Hollow put down heals a little |

Finding three of the five clues deepens the mark: Pyre II (wider, harder), Shadowstep II (chains to a second
enemy), Grave Chain II (five targets).

## What is in the slice

One connected block of the city (my estimate is ten to fifteen minutes for a person; nobody has timed it):

1. **Halloran Alley.** Wake up, look at where you died, choose a path, first Hollows.
2. **Ferry Street.** Two waves; the one with the knife has the yard key.
3. **Pier 9 yard.** A Bruiser who needs finishing. Throw the breaker to raise the shutter.
4. **Warehouse 9.** Two waves under the skylights, the office ledger, the back stairs.
5. **The rooftops.** A plank to the next roof, an ambush, a scaffold bridge to the Meridian.
6. **Deacon Voss.** Two phases, then a finisher and the end of the issue.

Three crossings save, heal and restore the second chance. Breakable crates hold health and power. Falling off a
roof is allowed; the stairs and ladders take you back up.

Enemies: **Hollows** (swing), **Knifers** (lunge from range), **Callers** (keep their distance and lob burning
lamp oil; a red ring shows where it lands), **Bruisers** (armoured, ground slam, must be finished), **Deacon
Voss** (combo, leap, and in phase two a blink behind you).

### The mystery (v0.3)

A crime story in the mould of modern mystery thrillers: a hero who jokes when things are worst, a friend on the
other end of the line, a case that turns out to be about his own family.

- **Nell Szabo**, night dispatcher at the courier firm, calls Dez on the radio at each turn of the case. Her calls
  play while you keep moving; nothing to tap.
- **Otis Greer**, bartender at the Lethe, stands in his side door once the alley is clear. Get the story out of him
  with a joke, by leaning on him, or with 10 scrip. Each way gets a different answer and a different bonus.
- **Josie.** Dez's sister walked out eleven years ago and never came back. A photograph of her, dated last
  Thursday, is in the satchel Voss stole.
- **The case board** (CASE, top right, or the pause menu): pin two clues together. Four deductions make the shape
  of the case and a fifth is extra; each pays 10 scrip. Wrong pairs get a remark from Dez.
- **Chapters**: four chapter cards mark the turns of the night. Dez has a line for finishers, close calls and
  climbing.
- **The last page**: find Josie's photo and the issue ends on one more page, somewhere you have already been.

### A body that moves (v0.8)

Every character stands on one skeleton of 38 joints: a trunk in four, collar bones, fingers and thumbs, toes, coat
tails and hair in two links. Limbs and trunk are single skins that bend at the joints.

- **Layers over every pose:** looking (head, then neck, then chest), a lean into turns, cloth and hair on springs,
  knees that give on a landing, blinking. No pose has to ask for any of it.
- **Any direction:** on a lock, Dez faces the target and strafes or backpedals round it. The Hollows sidestep and
  back away with their faces to you. Flinches follow the blow.
- **Small things:** Dez looks at his marked arm when left alone, turns his collar up, wipes off the rain, shrugs at
  his own jokes. Voss touches his hat. Otis breathes steam; Dez does not.
- **The night:** rim light on the cast, puddles, a ring where each drop lands, lightning.
- **One script:** game lines match the prose chapter word for word (contractions for everyone but Mr. Tally).

### For a new player (v0.7)

- **How to play**, from the title screen and the pause menu: eight panels covering movement, fighting, dodging, the
  power, interacting, the top of the screen, finding your way and the case.
- **Before a new game**, a card to choose Story, Normal or Hard in plain words, and to turn tips and coaching on or
  off (also in the pause menu).
- **Coached first steps.** On waking: move, turn the camera, look at the **?**, step into the mark. In the first
  fight the Hollows hold back while you land a combo; then one winds up slowly, flashing, with time slowed, so you
  can practise the dodge (it lets you try twice); then the power. On a phone the button to press pulses; on a
  keyboard the key is named. Every step gives up and moves on by itself if you take too long.
- **Pointers.** The first time the power bar, the second chance, scrip, the case board, the objective and the pause
  button matter, a caption points at each.
- **Short coaching** the first time a finisher, a throw or a counter is possible.
- **Nudges.** Stuck on the same objective for over a minute, and Dez thinks aloud or Nell radios a hint for it,
  once per objective.

### Up on the Meridian (v0.7)

- **Josie's room.** Once the Pier 9 yard is clear, a ladder on the Meridian's south wall climbs to a window on its
  top floor. Inside: the arched window from her photograph, looking out over the river (the teal block next door is
  lower now, so the river is in view); a chair facing it; a mattress; a shortwave radio tuned to Dez's dispatch
  channel; and her own case board, forty names, most crossed out. A new clue, a new IOU, and an extra deduction.
- **A third echo.** Sit in her chair and the room shows you 11:47 PM last night: Josie at the window when the three
  shots came.
- **The Cut**, behind the warehouse: a fire barrel, a chained service door into the Meridian, a stencil on the wall,
  a shopping cart, a mattress.

### More of the block (v0.6)

- **The Lethe.** Walk in through the side door Otis keeps propped open. A bar room with a back bar of bottles, stools,
  a pool table, red booths under the front windows, a jukebox that knows one song, and a wall of thirty years of
  photographs. Through a doorway at the back: Otis's storeroom and his safe. Indoors the music changes.
- **Mags**, a regular in the corner booth since before Dez could walk. Ask her about the street, the Meridian,
  Mother Mercy's soup kitchen on Canal Street, and Josie as a kid.
- **The photo wall.** Dez and Josie on her sixteenth birthday, their father on his Friday stool, and the Meridian
  the year it opened. A clue if you have found Josie's photo.
- **Ferry Landing.** The barricade at the east end of Ferry Street is gone. A boardwalk on the river with a ticket
  booth, a bait shack, a crane and benches; a moored tug, the Perseverance; and a pier out over the water.
- **The smugglers' drop.** Hollows are guarding a strongbox at the end of the pier. Optional: take the pier and the
  strongbox holds 40 scrip and a shipping manifest.
- **Ferry Street shopfronts.** A diner, a pawn shop, a pharmacy, the Lethe's front windows, and Ruth's sewing shop,
  boarded up from the inside.
- **The map.** In the pause menu: the block in ink, places named once you have been there, IOU counts for each
  place, red pins for the IOUs you have. Walking somewhere new puts its name across the top of the screen.
- Ten IOUs now (one in the Lethe's back room, one at the end of the pier) and thirteen clues.

### Who keeps the books (v0.5)

- **Grab and throw.** A Hollow on the ground can be picked up with **Interact**. Turn to aim, **Attack** to throw:
  into another Hollow (it bowls them over), into a wall (it splats), or into a lamp-oil drum (it goes up).
- **Asking Mr. Tally.** Once you have read Voss's ledger, ASK TALLY appears at the crossings. Who he works for,
  what he knows about Josie, why he brought Dez back, and, if Josie's warning reached you, whether to trust him.
  What he says about Josie changes how the issue ends.
- **A woman in red.** When the yard goes quiet, Dez feels watched: a figure in a red coat on the warehouse roof,
  there and then gone. A new clue.
- **Voss talks back.** He and Dez trade lines as the fight opens, at the half-way mark and near the end.
- Two more case board cards and two more extra deductions. Eleven clues in all.

### Closer to home (v0.4)

- **The chase.** When the street fight ends, a Hollow takes the yard key and breaks from the far end of Ferry
  Street for the alley. Cut him off: anything that touches him drops him, powers included. Catch him and he talks
  about a woman in a red coat. Lose him and he is up the fire escape, over both roofs and gone, and Nell finds you
  another way in.
- **The docket.** Stapled behind Voss's ledger: the courier docket for Dez's last job. Nell put him on that run.
- **Having it out with Nell.** On the warehouse roof she calls. Three answers: angry (power bar full), forgiving
  (health full) or "what else did she say?" (a new clue, and a doubt about someone you trusted). Her later calls
  and the last lines of the issue change with it.
- **Three more deductions** for the case board, all extra.

### Off the main road (v0.2)

- **Echoes.** Two clues replay what happened there as see-through ink figures, with the lights down: Dez's own
  murder in the alley, and who Voss answers to, in the warehouse office.
- **Ladders and roofs.** Fire-escape ladders climb both tenements over Halloran Alley; a plank joins the two roofs.
  A ladder in the Pier 9 yard climbs the container stack.
- **Ruth Okafor.** A ghost who still hangs out her washing on the west roof. Her locket is somewhere in the yard.
- **Tally's IOUs.** Eight notes hidden around the block, 15 scrip each.
- **Scrip and the ledger.** Hollows and crates drop scrip. At any crossing after the first, Mr. Tally sells five
  upgrades: Hard to Kill (health), Heavy Hands (damage), Deep Well (cheaper power), Last Word (finishers heal),
  Past Due (a fourth combo hit).
- **The street fights back.** Hit a red lamp-oil drum and get clear: it takes anything close with it, Dez
  included. Callers' bottles light them too. Knock a Hollow hard into a wall and it splats.
- **Challenge**, in the pause menu: Story, Normal or Hard. Kept on the device with the other settings.

## How it is built

- Build: `python3 second-chance/build.py` writes `second-chance/index.html` from `src/`.
- `src/core.js` tunables and the path table. `gfx.js` renderer, toon material with halftone, drawn textures, static
  batching, effects. `rig.js` the 38-joint skeleton, skinned people, drawn faces, poses and the movement layers. `world.js` the level and collision.
  `camera.js` the third-person camera. `actors.js` player, powers, enemies. `echo.js` the ghost replays. `ui.js` (HUD,
  dialogue with choices, the radio, the case board),
  `story.js`, `audio.js`, `input.js`, `main.js`.
- Everything visible is made in code: no image, model or sound files.
- With six enemies on screen the frame is about 110 draw calls and 36,000 triangles (a character is about 1,700
  triangles plus its ink shell; it was about 600 before v0.8).

### The skeleton, and adding an animation

Every character is built by `SC.makeHumanoid(kind)` in `rig.js` on the same 38 joints:

| Part | Joints |
|---|---|
| Trunk and head | `hips`, `spine`, `spine2`, `chest`, `neck`, `head`, `hair`, `lock` (forelock) |
| Each arm (`L`, `R`) | `cl` collar bone, `sh` shoulder, `el` elbow, `ha` wrist, `fi` fingers, `thu` thumb |
| Each leg (`L`, `R`) | `th` hip, `shn` knee, `ft` ankle, `to` toes |
| Cloth | `tailL`, `tailL2`, `tailR`, `tailR2`, `tailB`, `tailB2` (coat and robe), `sc1`, `sc2`, `sc3` (scarf) |

A pose is a plain object: joint name to `[x, y, z]` in radians, plus `y` (how far the hips drop) and `gripL` /
`gripR` (0 an open hand, 1 a fist). Leave out any joint you do not care about.

- `x` swings forward and back (negative lifts an arm or a thigh forward, bends an elbow; positive bends a knee),
  `y` twists, `z` goes out to the side (positive for the left side, negative for the right).
- Collar bones, fingers, thumbs, toes, `spine2` and the second tail links are worked out when a pose leaves them
  out, so a pose can be as short as `{ shL: [-1.5, 0, 0.2], elL: [-0.4, 0, 0] }`.
- `SC.mixPose(a, b, k)` blends two poses. `SC.clip([[time, pose], ...], t)` plays keyframes.
- `SC.pose.move(phase, speed, forward, left, guard)` is the any-direction run; `SC.pose.hurtDir(forward, left)` the
  directional flinch.
- On top of whatever pose is playing, `model.anim.lookAt(x, y, z, weight)` turns the head and chest for one frame,
  and `model.anim.land(strength)` dips the knees. The lean, the cloth and the blinking look after themselves.
- To see a pose: add it to `SC.pose` and run
  `POSES=myPose node tests/shot.js out 1500 900 tests/steps_poses.js`.

## Tests

From the `second-chance/` folder, after building (needs Node and Playwright):

| Command | What it does |
|---|---|
| `node tests/playthrough.js ember` (or `shade`, `tether`) | A bot plays the whole slice on a fixed clock and fails if anything blocks it, if there is a console error, if the camera ever comes within 1.2 m of Dez, or if Dez is out of frame for more than 1% of play |
| `SKILL=0 node tests/playthrough.js ember` | The same bot, never dodging |
| `DIFF=hard node tests/playthrough.js shade` | The same bot on Hard (or `story`) |
| `PIER=30 node tests/playthrough.js shade` (or `WH=25`) | Repeats just the pier fight, or the warehouse fight and the walk out of it, and reports any stall |
| `node tests/shot.js <dir> 1280 640 tests/steps_v3.js` | Screenshots of Otis's choices, the radio, a chapter card, a one-liner, the case board and the last page |
| `node tests/shot.js <dir> 1280 640 tests/steps_v2.js` | Checks the counter, a drum, a Caller's bottle, a wall splat, the fourth hit, the ledger and a climb, and prints what happened. Out of date since v0.5: its ledger step fails |
| `node tests/shot.js <dir> 1280 640 tests/steps_rig.js` | Puts every pose on every character and reports bad numbers or skin weights; then a turnaround of Dez |
| `KIND=bruiser SHEET=c node tests/shot.js <dir> 1500 900 tests/steps_poses.js` | A sheet of 16 poses on one character on a plain backdrop (`SHEET=a`, `b` or `c`, or `POSES=idle,guard`) |
| `node tests/shot.js <dir> 1500 1724 tests/steps_cast.js` | The whole cast, front and back |
| `node tests/shot.js <dir> 1280 640 tests/steps_v8.js` | Fidgets, the lean, strafing on a lock, the Hollows circling |
| `node tests/shot.js <dir> 1280 640 tests/steps_wet.js` | Puddles, Otis's breath, and the lightning flash by number |
| `node tests/shot.js <dir> 1280 640 tests/steps_fx.js` | Screenshots of the powers, finisher, dodge, lock-on, second chance, pause |

## What was and was not tested (Nov 28 2026, v0.8)

Tested, by script, in headless Chromium:

- Eight full playthroughs pass on the final build: Ember twice, Shade twice and Tether on Normal, Shade on Hard,
  Ember never dodging, Tether on Story never dodging. Thirteen deductions each, no console errors, camera rules
  held. Lowest health over a whole run: 68 to 84 on Normal, 58 on Hard, 68 never dodging, 100 on Story.
- Every pose on every character (714 combinations): no bad numbers, skin weights sum to one.
- By eye, from studio sheets and in-game stills: the whole cast front and back, 48 poses on Dez and a Bruiser, the
  dialogue portraits, the opening with Mr. Tally, fidgets, strafing, the lean into a turn, puddles, the lightning
  flash (also checked by number).
- **Those runs found a real bug, older than this version, now fixed.** About one Shade run in five stalled at the
  pier: Shadowstep could put Dez on the far side of a railing, and a Shade dodge could pass through one on a slow
  frame. After the fix the pier fight was repeated 70 times across the three paths and the warehouse fight 40
  times, with no stall.
- Earlier runs in this round also failed twice for a different reason: the test bot walked into a storage rack
  after the warehouse fight. That was the bot's route, not the game; the bot now leaves by the gap between racks.

Not tested:

- **No person has played it**, and it has not run on a real phone. Thumb feel, camera speed, difficulty and frame
  rate on a device are unknown. The bot aims perfectly, so its results flatter the difficulty.
- **Nobody has watched the new movement in motion.** It was checked from still frames. Strafing on a lock changes
  how a fight feels in the hand and the bot never locks on, so that is untested in play.
- The old `steps_v2.js` and `steps_phone.js` scripts no longer run (they failed the same way before this version).
- Sound has not been heard by anyone; it is all synthesised and may need balancing.
- Gamepad support is written but untested.
- iOS Safari is untested.
- Two IOUs (the back alley behind the warehouse, and the Meridian roof) are not on the bot's route, so only their
  placement has been checked, not a walk to them.
- Balance of scrip and upgrade prices is a first guess. A thorough player can afford almost everything by the boss.
