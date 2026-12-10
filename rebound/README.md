# REBOUND: Concrete Kingdom — playable slice

A third-person action-platformer about **Kip**, a gangly alley imp, and **Moxie**, a living sphere that
morphs into whatever Kip needs: a skateboard, a rubber bounce-ball or an iron wrecking ball.
Skate lines, platforming and physical object play share one movement system and one world.

**To play or share it: open `rebound.html`.** It's one self-contained file (about 1.1 MB) with the game,
three.js and the styles inlined, so it opens straight from disk, from a phone's Files app, inside another page
or from any host. It needs no server and no CDN. Only the two web fonts are fetched when online; offline the
page falls back to system fonts.

**To work on it:** edit `js/`, `css/` or `index.html`, then rebuild the single file and commit it next to the source:

```
cd rebound && python3 build.py               # writes rebound.html
python3 -m http.server 8000                   # the source version: http://localhost:8000 (ES modules need http)
```

`build.py` has no dependencies. It wraps each module in its own scope and emits them in import order. It
only understands the plain module style the game already uses (`import { a } from './x.js'`,
`export const|function|class`), and it stops with the reason if it meets anything else (default exports,
export lists, `export let`, dynamic `import()`, cycles). Three.js r170 is vendored in `vendor/` (MIT, see
`vendor/THREE_LICENSE`). All art, textures, animation and audio are generated procedurally at runtime, so
there are no asset files.

## Status (Dec 4 2026)

- **Playable slice.** The whole story runs from intro to Cal's Canal Session, plus seven rival sessions,
  58 gaps, five districts, the Deep End pool, Skate School, the Playground and replay/photo mode.
- **Checked by script only.** Every check is a bot in headless Chromium with a simulated Xbox pad or emulated
  touch devices. Nothing has been confirmed on a real phone, TV or controller.
- **Open: "it doesn't start on my phone."** Reported by Will; the device, browser and what the screen shows
  are still unknown, and it hasn't been reproduced on any emulated phone or tablet. Two likely causes are
  covered now: the shared copy no longer depends on a CDN or a server (`rebound.html`), and New Game starts in
  place if a viewer or in-app browser ignores the page reload it uses. If it still fails, the loading screen
  now shows the reason and the browser's name; that text is what's needed to fix it.
- **Untuned for real players:** Dot's Letter Hunt (75 s), Penny's 6,000-point combo, Bea's 34 s Bomb Run, Skate School step 6
  (manual balance). They were set by bots; a person needs to try them.

## Playtest guide (desktop + Xbox controller first)

**Setup**
- A desktop or laptop with **Chrome or Edge** (Windows or macOS). Safari on macOS also reads Xbox
  controllers correctly. Some Firefox setups report a non-standard layout; the game warns if it sees one.
- An **Xbox controller** over USB or Bluetooth. Plug it in, open the game, and press any button: the
  "Grab a controller" screen clears and the title menu takes over. That first press only wakes the
  controller; it doesn't select anything.
- **Click once** in the window to turn the sound on: browsers block audio until a click or tap, and a
  controller press doesn't count. That one click is accepted silently; the game doesn't nag about mouse use.
- Press **Menu → Settings → Toggle fullscreen**, or use the browser's fullscreen (F11). On a 1080p+ fullscreen display
  the HUD switches to the larger TV layout automatically. Settings → Display can force TV or Desktop.
- After **New Game** or **Save & quit** the page reloads, and browsers hide the controller until a
  button is pressed again. The game says "Press any button" and waits, with the world frozen.

**A first session (about 20–30 minutes)**
1. Intro, then talk to Moe (Y) and clear the Doorbell Heist fight: Rubber unlocks.
2. Board around the plaza and the canal: ollies, flips (X + stick), grabs (Y + stick), grinds (B near
   a rail), manuals (LT), quarter-pipe air in the canal, reverts (B on landing).
3. Fill the HYPE meter and try a special (X + Y in the air).
4. Construction Tower (Heavy unlocks), the Galleria puzzle, the Half-Pipe recovery, then Cal's Canal Session.
   Then the three rivals: Dot's Letter Hunt in the skatepark, Vex's Gap Run on the rooftops, Penny's clinic in the Galleria.
5. Pause → **Replay & photo** after a good line.

**What we most want to hear**
- Does skating feel good on the sticks: steering, ollie timing, grind lock-on, manual balance?
- Can you read the trick and combo HUD from the couch or desk distance?
- Were you ever lost (objective arrow, map) or stuck on a platforming beat?
- Any moment the controller did something you didn't expect, or a button hint showed the wrong button.
- Frame rate: Settings → Graphics → Medium or Low if it stutters.

## Controls

REBOUND is played with a **controller or a touch screen. Keyboard and mouse are not supported**, by
design. Skating, balance and camera are tuned for analog sticks and thumbs.

| Action | Xbox controller | Touch |
| --- | --- | --- |
| Move / steer | Left stick | Floating stick (left side of the screen) |
| Camera | Right stick, R3 recentre | Drag on the right side |
| Jump / ollie (hold = higher) | A | JUMP |
| Flip trick · spin attack · switch grind | X | TRICK |
| Grab trick · pick up / throw Moxie · talk (hold = recall Moxie) | Y | GRAB |
| Grind · wallride · slide · ground pound · rubber dive · revert (right after a quarter-pipe landing) | B | GRIND |
| Manual (stick forward = nose manual; press again to step off) | LT | MANUAL |
| Powerslide (hold while rolling; let go with the stick held to cut a sharp turn) | hold B | hold GRIND |
| Wall Plant (hit a wall head-on in the air, then press) | A | JUMP |
| Sprint · push | RT | PUSH |
| Special trick (board in the air, HYPE meter full) | X + Y together | SPECIAL (appears when full) |
| Board / Rubber / Heavy form | D-pad ↑ → ← | 1 2 3 |
| Hop off (on foot) · cycle forms | D-pad ↓ · LB/RB | F |
| Build mode (in the Playground lot) | View | BUILD |
| Pause | Menu | II (top right) |
| Replay & photo mode (from Pause) | A play/pause · X camera · Y hide UI · B back · RS orbit · LS zoom · LT/RT lens | on-screen buttons · drag to orbit · pinch to zoom |

Flip and grab tricks change with the stick direction. Holding left or right in the air spins the board.

**HYPE and specials:** every combo point fills Moxie's HYPE meter (under the score). When it's full Moxie
glows, and a special trick is available in the air: **Moxie Orbit** (stick neutral or forward: Moxie flies
two laps around Kip), **Comet Flip** (left/right: Kip backflips over a triple kickflip) or **Hype Varial**
(back: Kip and the board spin opposite ways). A special is worth 1,500 and a big multiplier, takes 0.7 s to
finish (land early and you bail), and leaves the meter about a third full. A full meter stays full until
you use it. A bail knocks most of it out.

### Device detection and the no-KBM rule

- **Auto-detect.** Phones and tablets (coarse pointer with no fine pointer) start in touch mode. Everything
  else starts in controller mode. The first touch switches to touch, and the first pad button switches to
  controller, live, mid-game. Every glyph, hint, the controls table and the build bar follow the switch.
- **Controller gate.** On a desktop with no controller (and not a touch screen), a "Grab a controller"
  screen covers the game until a pad button is pressed. Unplugging the pad mid-game pauses and brings the
  gate back.
- **Keyboard and mouse do nothing.** Key presses and mouse clicks are swallowed everywhere, menus
  included. A red banner says so ("Keyboard & mouse don't work here"), and the title screen and gate repeat
  it. Browser keys still work: F5, F11, F12 and Ctrl/Cmd/Alt shortcuts.
- **Phones, upright or sideways.** Nothing forces landscape. Held upright, the game uses its own
  portrait layout rather than a squeezed landscape one:
  - The 3D view fills the top. A controls deck sits underneath in thumb reach: stick lower left, face
    buttons lower right, form buttons across the top of the deck.
  - Touching the deck's lower left moves Kip; dragging anywhere above it turns the camera.
  - The picture is re-centred above the deck, with a wider field of view for the narrow screen.
  - The HUD stacks down the top edge (stats row, full-width objective, toasts). Combo and prompts sit
    just above the deck.
  - Menus become one column of large buttons, and panels and dialogue go full width.

  Turned sideways, phones get two-column title and pause menus, compact panels you scroll with a finger,
  and a side-by-side map. Dialogue hides the touch pad while it's open in both orientations. The first
  tap goes fullscreen where the browser allows it. Tablets get larger touch buttons either way.
- **Sound.** Browsers keep audio muted until a tap or click, and a controller press may not count. A small
  hint at the top asks for one tap or click. That click is only used to unlock audio and does nothing
  in-game.

## Playing on a TV with an Xbox controller

The game is built controller-first for couch play:

- **Whole game on the pad.** Title, pause, settings, controls and style screens are all navigated with the
  D-pad or left stick (with key-repeat), **A** to select and **B** to go back. A large focus ring shows where
  you are, and no mouse is ever needed. The menu button pauses.
- **Live button glyphs.** Every hint shows the device you last touched: coloured Xbox A/B/X/Y, LB/RB/LT/RT,
  the D-pad and the sticks, or touch-button labels. This covers the HUD forms bar, interaction prompts,
  dialogue, toasts, build mode, the help card and the controls table. Switching device swaps them instantly.
- **TV display mode.** In Settings → Display, the default **Auto** switches to TV layout as soon as a
  controller is used. TV layout keeps the HUD inside a 5% overscan-safe frame and scales it for viewing
  distance. You can also force TV or Desktop, and adjust the HUD size.
- **Render-resolution cap.** On 1080p and 4K screens, the renderer caps the pixels it draws (High ≈ 1440p,
  Medium ≈ 1080p, Low ≈ 720p) so frame rate holds on big screens.
- **Rumble.** Dual-motor rumble on landings (scaled by impact), ollies, grind buzz (stronger when off
  balance), wallrides, boings, bails, hits, smashes and big combo banks. Every screen shake also rumbles.
  There's a Vibration slider in Settings.
- **Controller layouts.** Settings → Controller layout offers Standard, Classic skate (B grab · Y grind)
  and Southpaw (sticks swapped). Every on-screen glyph follows the layout you pick.
- **City Map.** Pause → City Map shows a top-down plan drawn from the level geometry, with Kip's heading,
  Moxie, the current objective, people, checkpoints, the toolbox and every grindable rail. Pan with the
  stick and zoom with LB/RB.
- **Stick feel.** Radial deadzones (adjustable), a response curve on the camera stick for fine aim, and
  optional acceleration when it's held at full tilt. Analog triggers are used for LT manual and RT push.
- **Couch safety.** The game pauses automatically when the controller disconnects. Connecting a controller
  shows a toast and switches every glyph to Xbox. Buttons used to close a menu don't leak into gameplay,
  so pressing A to resume never makes Kip jump.
- **Xbox console browser.** The page sets `navigator.gamepadInputEmulation = "gamepad"`, so Edge on Xbox
  passes the controller to the game instead of driving a mouse cursor. The cursor is also hidden while the
  pad is in use.

## What's in the slice

**Scrap City districts:** a plaza with a dry fountain, a terraced stair set and a row of shop buildings
with alleys and rooftop rails. There is also a drained canal with quarter banks and a bridge, a
mini skatepark, the Construction Tower climb, an abandoned galleria (mall) with a basement, a junkyard,
and a fenced Playground lot.

**Moving and skating**
- On foot: run, sprint, variable jump, double jump, ledge grab and climb, wall jump, wall slide, slide,
  spin attack, ground pound. Coyote time and input buffering apply to every jump.
- Board: pushing, carving, powerslide, ollie, flip tricks and grabs chosen by stick direction, air spins,
  and landing quality (sideways landings and unfinished flips bail; fakie landings count).
- Grinds: 50-50, 5-0, Smith, boardslide, crooked and nosegrind, with a balance meter (push left/right
  against the lean) and grind assist. Manuals use a vertical meter (up/down). Wallrides,
  manuals with balance, vert air on quarter pipes, and transitions that keep speed through bends.

**Moxie's forms**, each with its own physics:
- Board: speed and tricks.
- Rubber: bouncy landings, hold jump on landing for a Super Boing, wall ricochets, dive.
- Heavy: rolls downhill hard, pushes the junk crate, meteor slam breaks weak floors, holds pressure plates
  down.
- On foot, Moxie follows Kip as a ball. Kip can carry, throw, bowl and kick it, and Moxie reacts with
  facial moods.

**Combos:** every move scores into one chain. Repeating a trick decays its value (−28% per repeat,
floor 15%), and the multiplier grows with variety: a trick's first use adds its full multiplier, its
second use adds half, and further repeats add none. One mid-air shapeshift per jump scores. A timer drains
between moves; manuals and grinds keep it alive. Landing banks the chain and bailing loses it.

**Missions and encounters**
1. Intro, then **Moe's "Doorbell Heist"** (NPC mission): fight through the Scrapper gang and beat the
   **Bulwark** (stun it into walls, then grind its spine). Returning the Golden Doorbell unlocks the
   Rubber form.
2. **Construction Tower** (platforming challenge): a rubber-only first ledge, moving platforms,
   girders and a pillar climb lead to the Heavy Core, which unlocks the Heavy form. Ride the Girder
   Slide back down.
3. **Galleria puzzle** (physics puzzle): push the junk crate onto the pressure plate in Heavy form to
   hold the shutter open, then meteor-slam the cracked floor to drop into the basement.
4. **Recover the Gutterglow Half-Pipe** from the basement (the recoverable playground structure).
5. **Cal's Canal Session** (trick challenge): score 15,000 in 60 seconds to win the Mega Rail and Spring
   pieces.

Six hidden tapes unlock hoodie colours, under Pause → Style & Records. Bolts are the collectible
currency. Checkpoints and health hearts are part of the slice too.

**City Goals** (Pause → City Goals): 12 skate and platform goals:
- combo targets of 2.5k, 10k and 25k
- grind the Fountain Rim for 4 s
- 4 different grinds in one combo
- 3 wallrides in one combo
- a 540 spin
- 2 s of board airtime
- a 5 s manual
- 3 Super Boings in one combo
- smash 8 crates
- find 60 bolts

Each pays out bolts, and finishing all of them unlocks a gold hoodie.

**The Rustway:** an abandoned elevated freight line, and the first route built as one long skate
line across districts. It starts with a ramp up beside the skatepark's south end and runs east along
the construction fence, with freight tracks to grind and a side rail. It turns south past the junkyard,
where a collapsed span makes the Rustway Gap. A wide corner pad leads to a 14 m downhill that runs straight
through the Deep End's gate. A small kicker in half of the gate launches you over the pool deck into the
bowl (Express Drop); the other half rolls in. You can ride underneath the whole line too.

**The Deep End:** a drained swimming pool in the east lot (past the skatepark, beyond the junkyard's
east side). It's 3.2 m deep with true quarter-circle walls all round, so you can carve, air out of any wall
and land back in. The coping grinds, and a low spine crosses the middle. A diving board over the deep end
launches you into the bowl. Three new gaps live here: Spine Transfer, Diving Board, and Coping to Spine.
An ollie off the spine face can even land you on the diving board. The map labels it DEEP END.

**The Substation (secret):** a walled-off power substation on the east edge (north of the construction
site), which locals turned into a DIY spot. The only way in is the cracked section of its west wall,
stencilled KNOCK HARD. Hit the kicker on the street side, then wall plant (A on impact) into the cracks
to knock them through (Wall Breaker, +25 bolts). Hitting it in Heavy form at speed also works (Heavy Breach).
Inside there's a 1.8 m mini ramp with decks and a roll-in, two transformer ledges, a kinked Bus Bar rail, and a
bank-to-wall along the east wall. It has two gaps, Transformer Hop and Ledge to Bus Bar, plus three bolt lines.
The map shows `???` there until you break in, and the break is saved. This is the first THUG2-style
"break a wall to open a secret area" spot.

**The Spillway:** a 120 m sunken storm ditch along the south edge, below the junkyard. Steep, smooth concrete
banks run both sides, with a 6 m flat floor and rounded ends. You can drop in off any lip, carve bank to bank,
and take a rounded end back the other way (at full speed it launches you out onto the street). There's a
hump mid-floor, a low flat bar (Ditch Rail), a culvert mouth, and a footbridge across at x 40 with rails and
ramps at both ends. Two gaps live here, Hump Hop and Footbridge Drop (ollie the bridge rail into the ditch),
plus three bolt lines. The map labels it SPILLWAY.

**Gutter Garage:** a three-level parking structure in the north-east lot, between the Rustway and the
east edge. The ground floor is open on every side, with columns, parked cars to ollie, a curb with
rails, and strip lights. A ramp at the east end climbs to level 2, which has guard rails to grind,
more cars, and an open west edge you can drop off (Level Drop). A ramp at the west end climbs to the roof.
On the roof there's a quarter pipe against the east parapet, a curb, ledges along the parapets, and a kicker
in the west parapet. That kicker gaps onto a loading platform on the Rustway (Garage to Rustway, 900),
which ties the garage, the Rustway and the Deep End into one line. The map labels it GARAGE.

**The Starlite Drive-In:** a dead drive-in cinema in the west strip, beside the Galleria. Six rows of car
humps cross the lot (pump them, or ollie crest to crest for the Hump Skipper gap), with speaker posts at
the ends. At the north end a 9 m screen sits behind a bank, so you can bank-to-wallride it (its own City
Goal). A snack bar has a ramp up its south side, ledge rails along the roof, and an open front to drop off
(Snack Bar Drop). From a pole on its roof, the Projector Wire rail runs 26 m down over three rows of humps.
The map labels it DRIVE-IN.

**Freeway to Nowhere:** an unfinished elevated highway stub in the south-west corner, below the Playground.
A 34 m on-ramp climbs west to a 5 m deck that just stops, with a 3.2 m vert quarter where the road should
continue. One Guard Rail runs each side from the bottom of the ramp to the road's end (grind it 3 s for a
City Goal), with jersey barriers along the deck. A highway sign hangs over the deck: ROAD ENDS · NO EXIT.
Ollie a barrier for the Freeway Drop. Underneath, a DIY spot sits between the pillars: a concrete hump
across the lane and a manual pad with ledges.

**The Box Yard:** stacked shipping containers on the east strip, between the construction site and the
Gutter Garage. A ramp leads onto a two-deep, one-high row, and a plank ramp up its back leads to a two-wide,
two-high stack 30 m long. From the stack top, a crane cable rail runs 17 m down to the street. Riding off
the stack is the Stack Drop. Loose containers sit around to hop.

**Districts: Scrap City is the first, then Saltwater Pier, Coyote Dam and Mission Hill.** The Underground games used 8–10 themed
levels, and American Wasteland joined its districts with skateable tunnels and no loading screens.
Following them, REBOUND grows by districts rather than by stretching one square. A Z-shaped tunnel leaves the city's
south-east corner (follow the arrows east past the Spillway). Its middle leg is a portal: both ends are
built identically, and crossing the painted band moves Kip, Moxie and the camera to the other copy.
The turns mean you never see the far end, so nothing pops and your combo carries straight through
(`js/districts.js`). The pause map switches to whichever district you're in, and the first visit is a City Goal.

**Saltwater Pier** (`js/pier.js`) is a seafront district (x 958..1102, z 58..202), with open ocean to the east
and a skyline only on the landward side. It has:
- a promenade with the 3.6 m **Sea Bowl**, which has a hip block in the middle;
- a raised **boardwalk** with rails and benches;
- the **Clam Shack**, with a bank up onto its roof (Clam Shack Drop);
- the **sea wall**, a 3 m curling quarter with a beach access cut through it. Its top ledge grinds, and the
  Sea Wall Drop goes onto the sand;
- the beach, with a lifeguard tower, a boat on a trailer (Gunwale rails) and palms;
- the **pier**: a 58 m deck out over the water with rails, lamps and a kicker before the broken span
  (Broken Pier gap). A T-head at the end carries a lighthouse.

Fall in the sea and you're fished out back on the beach (the combo is lost). Two locals skate here (Marlo in
the bowl, Wren on the promenade), and three pigeon flocks sit on the boardwalk, the beach and the pier.

**Coyote Dam** (`js/canyon.js`) is the third district: desert, out through a second tunnel at the city's
north-east corner. The last warehouse on the canal's north side stops short to leave a lane; follow the arrows
up it. The tunnel is the same Z-shape mirrored north (`sz: -1` in `js/districts.js`). The district sits at
x 1758..1902, z -202..-58, walled by red cliffs with mesas on the skyline. It has:
- the **reservoir**: an 80 × 42 m drained basin with mellow 4 m banks on three sides and the **dam**, a 7 m bank
  up to a walkway 3 m above the desert. The walkway has a Dam Rail and a grindable Dam Lip, plus ramps up at both
  ends. Gaps: Dam Drop (into the basin) and Off the Dam (onto the desert);
- the **Pipeline**: a 93 m rusty pipe straight across the basin at rail height on stilts. Grinding it for 3
  seconds is a City Goal;
- a metal **catwalk** off the west rim out to the **valve tower**, whose rim grinds (Catwalk to Tower);
- the **Last Chance** gas station: a bank onto the shop roof, then the Canopy Gap onto the canopy (ledges
  both sides), plus pump islands to manual and a tall roadside price sign;
- the **Mesa Spine**, two sandstone banks meeting at a ridge (Mesa Spine Transfer), and a Boulder Ledge;
- the **Sundown Motel**: two floors with a balcony walkway and railing, reached by a stair ramp. Below it is a
  drained pool with true quarter walls and coping. Diving off the balcony into the pool is the Balcony Dive
  gap and a City Goal;
- a water tower, saguaros, and two locals (Dusty on the reservoir floor, Teddy on the gas-station forecourt).

**Mission Hill** (`js/hill.js`) is the fourth district, through a tunnel at the city's north-west corner (the
first warehouse on the canal's north side now stops short to leave the lane; arrows lead up it past the
drive-in). It follows American Wasteland's idea that the corridor between places is itself a skate line. The
tunnel comes out at the top of a hill and the whole district is a descent, 14 m down, at x -1102..-958,
z -202..-58:
- **Bomb Hill**: an 88 m street at 6° (steep enough for gravity to pull; Kip passes 20 m/s), with a guard
  railing on the courtyard side and a grindable curb on the ravine side;
- **the hairpin**: a flat turn with a bank on the outside wall to carve it;
- **the Switchback**: back east and down to the plaza, with a long descending hubba ledge on its plaza side.
  The ravine between the two streets is the **Switchback Gap** (a City Goal). Curb to Hubba is the rail
  transfer;
- **the run-out**: a flat 8 m strip at hairpin level along the east side of the steps, so the hill rides as one
  line: bomb the hill, carve the hairpin, roll south on the run-out, then turn east down the Switchback. Its
  edges are the Run-out Ledge;
- **Mission Steps**: a 4.5 m stair set from the hairpin to the plaza, two handrails down it and a side ledge;
- **Mission Plaza**: a bell tower on a grindable plinth, four ledges, a Planter Gap, and a colonnade to weave
  through;
- **the aqueduct**: a deck at hairpin height running north on arches over the courtyard. Ride it, grind its
  rail for 3 seconds (a City Goal), or drop off it (Aqueduct Drop);
- **the courtyard**: a wallride bank along the north wall, an old well with a grindable rim, olive trees, and
  the **mule track**, a long dirt ramp back up to the top;
- two locals (Bodhi bombing the hill, Ines in the plaza) and three pigeon flocks.

**The Cistern** (secret) follows the Underground games' habit of hiding rooms you open by doing something. The
courtyard's west wall is cracked and stencilled KNOCK HARD, with a kicker in front of it. Wall plant it (or hit
it in heavy form) to break through: 600 points, 25 bolts and a City Goal. Behind it a drop-in ramp falls 4 m
into a dry underground cistern with banked walls all round, a forest of pillars with lamps, a sump bowl (true
quarters and coping) under a hole in the roof with a shaft of light, and a rusty pipe across the north side.
Gaps: Pipe to Sump and Under the Oculus. The map shows it as ??? until it's open. The crack-wall code is now a
list (`entities.crackWalls`), so more secret walls are one entry each.

**Junction Yard** (`js/yard.js`) is the fifth district, through a tunnel at the city's south-west corner. That
tunnel's city mouth sits right under the Freeway to Nowhere's dead end (the road was meant to go somewhere after
all); a sign hangs off the deck's south face and arrows run along the freeway's south side. The yard is laid
out for lines, in bands from the road north:
- **Platform 1** along the yard road: a long Platform Edge ledge, benches, ramps at both ends, and a split
  canopy whose roofs are skateable (Canopy Edge ledges on the track side).
- **the open track** between the platforms (its rails grind end to end), then **Platform 2**, an island with
  edges on both sides and a shelter. Ollie across: **Platform to Platform**.
- **the tanker and flatcar**: ride the ballast pile onto the tanker, grind its top walk, drop onto the steel
  beam load on the flatcar: **Tanker to Flatcar**.
- **the boxcars**: a loading ramp up onto the east car, then hop the train west: **Boxcar Hop** (a City Goal).
- **the hump**: the north track climbs a 2 m hump, as in a real hump yard. Air off the crest is **Over the
  Hump**; grinding the Hump Rail up and over the crest is a City Goal.
- **the footbridge**: 7.5 m stairs up from Platform 1 (stair rails to grind), a 33 m deck over all four tracks
  with Footbridge Rails, signal heads hung under it, stairs down to the turntable. **Footbridge Drop** to
  Platform 2 and **Bridge to Canopy**.
- **the turntable**: a 1 m pit with banks all round and the bridge across it flush with the yard; transfer over
  the bridge for **Turntable Transfer**. The roundhouse fans round it, and a coaling tower stands as the landmark.
- South of the road, **the station** (a bank along its brick front for wallrides, ledges by the doors, a clock)
  and **the loading dock** (Dock Edge, kickers in front).
Two locals skate it (Cass on the yard road, Brakes on Platform 2), three pigeon flocks, and eight bolt lines.

**The Engine Shed** (secret) is the yard's hidden room. The roundhouse's middle stall has a cracked door
stencilled KNOCK HARD, with a kicker in front of it. Cross the turntable bridge, hit the kicker and wall plant
the door (or hit it in heavy form) to break through: 600 points, 25 bolts and a City Goal. A short corridor through
the stall opens into a long brick shed out past the yard's west wall, lit through two skylight strips:
- **the locomotive** sits on the corridor's line. A plank runs up its nose: ride it and catch the **Boiler**
  rail along the top, pop before the cab and land on the **Tender Rail** behind it for **Boiler to Tender**.
- **the inspection trench** along the south side is a narrow mini halfpipe, 1.5 m deep with quarter banks all
  round and Trench Lips to grind. Ollie clean across it for **Trench Hop**.
- a **Workbench** ledge along the north wall, three bolt lines, and an ENGINE SHED sign on the end wall.
The map shows it as ??? until the door is open.

All four tunnels are now skate lines too: a bank on the outside of each bend and a rusty wall pipe to grind in
each straight. The tunnel builder mirrors in x and z, so one Z-shape serves all four corners.

Each district has its own music: surf rock at the pier, a half-time desert twang at the dam, breakbeat on the
hill and a swung freight shuffle in the yard (`js/audio.js`). Once the story, rivals and Deep End are done, the
objective tracker points at each tunnel in turn until every district has been visited.

**City life:** six locals skate the spots on their own loops: Moss in the Spillway, Pip carving the Deep End,
Rook circling the plaza fountain, Juniper popping the drive-in humps (with kickflips), Sable on the Gutter
Garage roof, and Clove at the skatepark. They follow the real ground (into bowls, over humps), pop ollies at set
points, and hop out of your way. Riding past one fast mid-combo scores a Close Call (+75). Seven pigeon flocks
peck around the plaza, the shop row, the drive-in, the Spillway, the Substation, the Playground and the
Rustway platform. They burst into the air when you roll through, then glide home; scattering one
mid-combo scores a Scatter (+50). It's all cosmetic: no collision, nothing saved, and the pigeons are three
instanced draw calls. This is the THUG idea of a city that skates back at you.

**Spot goals:** five new City Goals point players at the new spots. They are: find the secret spot behind a
cracked wall, the Garage to Rustway gap, a 2-second Ditch Rail grind, wallride the drive-in screen, a 3-second Freeway Guard Rail grind, skate the tunnel through to Saltwater Pier, find the north tunnel to Coyote Dam, a 3-second Pipeline grind, the Balcony Dive, find the north-west tunnel to Mission Hill, the Switchback Gap, a 3-second Aqueduct Rail grind, break into the secret under Mission Hill, take the tunnel under the Freeway's dead end to Junction Yard, grind the Hump Rail over the crest, the Boxcar Hop, break into the old engine shed at Junction Yard, and find 10 different gaps (30 goals in all).

**Gaps:** 58 named jumps and transfers are hidden around the city, for example the Terrace Stair Set, Bridge Drop,
Canal Plunge, Funbox to Deck, the three rooftop alley gaps, the Mezzanine Drop, Fence Hop and Pipe to Roof.
Landing one on the board adds it to the combo (rubber counts for Over the Robot). The first time pays
bolts. Pause → City Goals lists them, with the area of each one you haven't found yet.

**Skate School:** after the intro, a small card walks a new player through seven steps, one at a
time: push, ollie, flip, grab, grind, manual, then linking a 1,000-point combo. Each step completes
from what you actually do on the board, and the button glyphs follow your device. The card hides
during dialogue, timed runs and build mode, says "hop on Moxie" when you're on foot, and pays 40 bolts
at the end. Settings → "Skate School tips" turns it off. Saves from before it existed skip it.

**Rival sessions:** seven skaters run timed challenges, three in the city and one in each district. Talk to one (Y) to start a run; the canal
timer box shows the clock and progress, and the first win pays bolts plus a Playground piece.
- **Dot** (skatepark, by the funbox) · **Letter Hunt**, 75 s: grab the floating S-C-R-A-P letters on the
  flat bar, over the funbox, above the east quarter-pipe, on the west deck and over the kinked bar.
  Reward: Wallride Wall.
- **Vex** (shop rooftops, middle roof) · **Gap Run**, 120 s: land three different named gaps anywhere.
  Reward: Spring Pad.
- **Penny** (Galleria floor) · **One-Combo Clinic**, 60 s: bank a single 6,000-point combo. A combo still
  rolling at the buzzer is allowed to finish. Reward: Quarter Pipe.
- **Gus** (Saltwater Pier, by the tunnel mouth), a gull in a bucket hat · **Tide Line**, 75 s: bank one
  9,000-point combo. Reward: Funbox.
- **Shelly** (Coyote Dam, by the gas station), a tortoise with a stopwatch · **Dam Gaps**, 150 s: land three
  different Coyote Dam gaps (gaps elsewhere don't count). Reward: Moxie Monument.
- **Bea** (top of Mission Hill), a goat in a stickered helmet · **Bomb Run**, 34 s: the letters D-O-W-N, two on
  Bomb Hill, one on the Switchback and one in the plaza at its foot. One clean line down the hill makes it
  (the bot does it with about 14 s to spare). Reward: Spring Pad.
- **Rivet** (Junction Yard, on Platform 1), a raccoon conductor with a cap and a swinging lantern · **Rail
  Tour**, 90 s: grind four different Junction Yard rails (any of the yard's named rails, ledges and edges).
  Reward: Flat Rail.

Once the story and Cal's session are done, the objective tracker points at the next unbeaten rival,
then at The Deep End until its three gaps are found.
District rivals join the tracker only once their district has been visited. From the city it
points at the right tunnel, and from inside another district it points back out through that district's tunnel.
Pause → City Goals lists all seven with best results, and Records counts rivals beaten.

**Playground:** in build mode, place, rotate (45° steps) and remove kickers, rails, quarter pipes,
funboxes, wallride walls, the Moxie Monument, the recovered half-pipe, the mega rail and springs on a
grid in the lot. Pieces are fully physical and skateable. The lot cleans up and lights up as it grows.

**Scrap Swap (what bolts are for):** in build mode, cycling to a piece you've run out of shows its
price. Placing it buys one with bolts. Kicker 25, Flat Rail 30, Spring Pad 50 (after Cal's
challenge), Funbox 60, Wallride Wall 70, Quarter Pipe 80, Moxie Monument 150. The wall has run-up
kickers on both faces and a grindable top. The Monument is a plinth with four grindable ledges under
a beaming stone Moxie. Recovered one-offs (half-pipe, mega rail) can't be bought. There are no
microtransactions: bolts are earned only by playing.

**Replay & photo mode:** the game keeps a rolling 12-second recording of Kip and Moxie (every joint, face
morph and Moxie's glow). Pause → **Replay & photo** plays back your last combo in the frozen city through
four cinematic cameras (side track, tripod, chase, low hero). Pausing the replay turns it into a photo
camera you can orbit and zoom around the frozen moment, and the UI can be hidden for a clean shot.

**Saving:** progress, unlocks, the playground layout, records and settings save to `localStorage`
automatically at checkpoints, milestones and quit. The menu's **Continue** resumes, and **New Game**
wipes the save.

**Presentation:** toon shading with rim light and outlines, canvas-generated textures, particles, camera
shake and FOV kick, an adaptive synthesized soundtrack (city, park, challenge and menu tracks whose
intensity follows the combo), synthesized SFX and creature babble for dialogue.

## Code map (`js/`)

| File | Role |
| --- | --- |
| `build.py` (next to `js/`) | Builds `rebound.html`, the single-file copy (see the top of this README) |
| `main.js` | Game bootstrap, renderer and quality, atmosphere, menus, save/load, main loop, service hooks |
| `player.js` | Unified movement state machine: foot, board, rubber, heavy, grinds, wallride, hang, combos and animation |
| `character.js` | Kip: procedural skinned mesh, bone rig, procedural clip library with crossfades, springs and squash |
| `sphere.js` | Moxie: morph-target forms, independent physics, face and moods |
| `collision.js` | Analytic collision world: boxes, cylinders, ramps, pits, ground queries, rails, camera raycasts |
| `world.js` · `builder.js` | Scrap City layout; geometry builder that merges meshes per material |
| `districts.js` · `pier.js` · `canyon.js` · `hill.js` · `yard.js` | Tunnel portals between districts; the Saltwater Pier, Coyote Dam, Mission Hill and Junction Yard districts |
| `entities.js` | Collectibles, crates, springs, moving platforms, the puzzle, enemies, the boss, NPCs, checkpoints |
| `missions.js` | Mission flow, dialogue scripts, objectives and the compass target |
| `school.js` | Skate School first-time guide (steps, detection, card) |
| `sessions.js` · `gaps.js` | Rival skaters and their timed runs (letters, gap run, one-combo clinic); named gap detection |
| `playground.js` | Piece catalogue, build mode and serialization |
| `input.js` | Xbox pad (deadzones, curves, triggers, rumble, hot-plug) and touch input, device detection, KBM rejection, UI navigation events |
| `goals.js` · `map.js` | City Goals tracking and rewards; pause-menu city map |
| `qa/` | Automated QA bots (controller and touch only, see below) |
| `uinav.js` · `glyphs.js` | Controller menu navigation and focus; device-aware button glyphs and `{action}` text tokens |
| `combo.js` · `camera.js` · `audio.js` · `fx.js` · `hud.js` | Supporting systems |

## QA performed

The test bots follow the same rule as players: **no keyboard or mouse**. The physics bot drives a
simulated Xbox controller (an overridden `navigator.getGamepads`) and steps `game.step()` frame by frame.
UI flows press simulated pad buttons. Mobile flows send real touch events (Playwright touchscreen plus CDP
`Input.dispatchTouchEvent`) on emulated phones and tablets. Verified:
- Walk and jump heights, wall blocking, and the double jump.
- Ledge grab and climb (L1 of the tower).
- Board push, ollie and flips; combo banking; quarter-pipe vert air.
- Flat-bar and handrail grinds, wallrides in the alleys, and the canal roll-in.
- Rubber Boing and Super Boing (about 5.5 m); Heavy pound breaking the galleria slab; Scrapper stomp
  kills; Moxie carry and throw.
- Build-mode placement and the save round-trip.
- A randomized input fuzz run across 8 locations, with no exceptions, NaNs or fall-throughs.
- Pad-driven UI flow (title → New Game → dialogue → play → pause → City Map → back) at 1366×768,
  1920×1080, 2560×1440 and 3440×1440, with rumble calls recorded and screenshots of each screen.
- Touch-driven flow on iPhone 13, iPhone SE and iPad Pro 11, held upright and sideways: menu, settings,
  dialogue, thumb stick movement, jump, pause, map, goals, resume. No controller glyphs appear on touch.
- Keyboard events don't move Kip and raise the banner. Mouse clicks on menus do nothing and raise the
  banner. Desktop with no pad shows the controller gate.

### Skating look and feel (latest round)

- **Ollie:** the tail snaps down and the nose lifts on the pop, Kip's back leg straightens and the front
  knee tucks, then the front foot levels the board. Landings sink into the knees in proportion to the
  drop. Manuals pivot on the tail or nose instead of sinking through the ground.
- **Stance:** Kip's arms hang loose and sway while cruising, come up as he crouches, and swing into
  carves while his upper body leans into the turn.
- **Board:** the deck is longer with a stronger kick, and the wheels are bigger and spin with speed.
- **Camera:** on the board it sits closer and lower so the rider and deck read on screen, and speed
  comes from the FOV kick.
- **New moves:** revert (B right after a quarter-pipe landing), stepping off a manual (press manual
  again), and three HYPE specials.
- **Replay & photo mode** for watching the line back.

### Polish from the QA bots (earlier round)

- **Animation:** Kip no longer holds the T-pose until he first moves. Crossfades advance linearly and blend
  with an ease, so no single frame snaps. A wall stop no longer snaps the run stride because the
  animation speed is smoothed. The board push-kick blends in by weight instead of switching on, and bails
  blend in and recover more softly. Finger outlines turn off beyond close-up range, and the eased grind
  snap hides the lock-on jump.
- **Collision:** falling with Kip's centre already over a solid's top, just under its lip, now settles
  him on top instead of shoving him a metre sideways.
- **Grinds:** with several rails in reach, the one Kip is heading or steering toward wins, and rails
  running along the line of travel beat ones crossing it.
- **Balance:** the combo multiplier now rewards variety, as intended, instead of repeats, and mid-air
  shapeshifting scores once per jump.
- **Tower:** the balance beam past the wrecking ball is wider (1.4 m), so on touch it's a timing
  challenge rather than a precision walk.
- **Performance:** static parts of the character rig, enemies, NPCs, the robot mascot and junk piles are
  merged per material, and outline materials are shared so outlines merge too.

### QA suite (`qa/`)

`qa/run-all.sh` serves the game and runs every bot. It needs Node and Playwright with Chromium.
The bots never use keyboard or mouse. Results from this build:

| Bot | Checks | Result |
| --- | --- | --- |
| `env-floating.js` | Every built part touches something (no mid-air geometry) | 0 floating (found and fixed cornice strips 0.35 m off the facades and galleria railing posts over the atrium) |
| `env-solids.js` | Invisible colliders, z-fighting tops, collectibles inside solids or out of reach | 0 issues (fixed a canal bolt buried in the bridge abutment and a tower bolt hanging under a platform lip; the check now counts a platform beside a bolt as reachable) |
| `camera.js` | Camera at 8 headings on a 8 m grid over the whole map: camera inside a solid | 1 / 8,712 (was 21: tight to walls the camera now rises over the shoulder and looks past Kip) |
| `bots/story.txt` | The whole slice, intro to finale, with the pad: talk to Moe, scrap the Clank gang (spin the Scrappers, double-jump stomp the Bulwark), return the Golden Doorbell, climb the tower (Super Boings up the girders, the lift, the beam past the wrecking ball, pillar jumps), the crate-and-plate puzzle in Heavy, the slab slam, the basement recovery, building the Half-Pipe, then Cal's Canal Session. Travel between beats is a short teleport; every beat is played with stick and buttons. | Every beat passes, usually with the tower climbed on the first attempt. Found and fixed a combo exploit: shapeshifting through every form in one jump stacked the multiplier, so one 5-second line banked about 35,000 against Cal's 15,000 goal. A perfect bot line now banks about 7,000–10,000. |
| `desktop-gate.js` | Desktop + Xbox start-up: the gate without a controller, the first press only waking the pad, New Game's reload asking for "any button" with the world frozen, and the waking press not leaking into the game. Also New Game when the page reload is ignored (some embedded viewers and in-app browsers): the game starts in place after 4 s instead of sitting on the title. | All 7 checks pass. Found that after New Game a player holding a controller was told to "Grab a controller" while the intro ran behind the gate, and that the waking press also made Kip jump. Both are fixed. |
| `bots/gaps.txt` | Rides real pad approaches for ten jump gaps (stairs, bridge, plunge, drain kicker, funbox, funbox to deck, deck drop, two rooftop alleys, mezzanine) and checks the rail-transfer pairing: matching rails count, the same rail or name matches far apart don't. | All pass. Tuning from the bot: landing on the canal's bank slope now counts as a Canal Plunge (it's the skilful landing), and a held ollie off the funbox kicker reaches the park deck, so that became its own gap, Funbox to Deck. |
| `bots/substation.txt` | Breaks into the Substation with the pad only. A plain ride-in doesn't break the wall; the kicker plus a wall plant does, and the break is saved. The bot rides through the breach, goes up and back down the mini ramp, grinds the Bus Bar, lands the Transformer Hop, rides the bank, and checks the map reveal. | All pass. Fixes from the bot: the first kicker was too far from the wall (riders landed short), so it moved in; the transformer fins moved off the ledge tops. |
| `bots/spillway.txt` | The Spillway by real rides: drop in off the lip, carve up the far bank and back, roll into the rounded end and get turned back, the Hump Hop, a Ditch Rail grind, up the footbridge from the street, and the Footbridge Drop. | All pass. Fixes from the bot: the hump and the footbridge ramps faced the wrong way (they were walls), and the footbridge was too narrow to stay on (now 3.6 m). |
| `bots/garage.txt` | Gutter Garage by real rides: up the east ramp to level 2, up the west ramp to the roof, the roof gap onto the Rustway at 11 and 14 m/s (plus its City Goal), the Level Drop, the roof quarter, and an ollie under the low ceiling that must not clip through. | All pass. Fixes from the bot: the roof gap's landing was 4.4 m wide and too fussy, so a loading platform widens it to 8.8 m and the kicker was lowered. |
| `bots/drivein.txt` | The Starlite Drive-In by real rides: over all six hump rows, the Hump Skipper, bank-to-wallride the screen (plus its City Goal), up onto the snack bar, the full Projector Wire, and the Snack Bar Drop. | All pass. Fixes from the bot: the wire's pole and the projector blocked the roof, the front parapet trapped riders on the roof, and the dark lot hid the humps (now concrete with painted crests). |
| `bots/life.txt` | City life: every local is moving, Moss reaches the Spillway floor, Pip the pool bowl, Sable the garage roof, and Juniper pops the humps. A flock bursts up when you ride through it, scores Scatter mid-combo, and lands back home. Passing a local fast mid-combo scores a Close Call. | All pass. |
| `bots/freeway.txt` | Freeway to Nowhere and the Box Yard by real rides: up the on-ramp, the road's-end quarter, a full Guard Rail grind (plus its City Goal), the Freeway Drop, the DIY under the deck, onto the container row, up the plank to the stack, the Crane Cable, and the Stack Drop. | All pass. Fixes from the bot: the guard rail was split at the deck edge (now one rail), the DIY hump ran along the lane like a wall, and the container row was too narrow to land on from its ramp (now two deep). |
| `bots/pier.txt` | The district tunnel and Saltwater Pier by real rides, steering through the Z-tunnel both ways. Checks the swap, the camera following, that an airborne combo survives the swap, and the first-visit City Goal. Then the promenade through the sea-wall cut to the pier, the Broken Pier gap, falling in the sea (back to the beach), dropping into the Sea Bowl, the boardwalk, the Clam Shack bank and drop, riding home, and the map following the district. | All pass. Fixes from the bot: the pier kicker was too flat to clear the span, the promenade paving covered the Sea Bowl (now carved round it), and the sand read as dirt. |
| `bots/canyon.txt` | Coyote Dam by real rides. Steers through the mirrored north tunnel both ways, checks an airborne combo carrying through the swap, the camera following and the first-visit goal. Then the dam ramp, the Dam Drop, carving the dam bank, a 3-second Pipeline grind (goal), the catwalk, the gas-station bank and Canopy Gap, the motel stair ramp, the Balcony Dive (gap and goal), dropping into the pool, the Mesa Spine Transfer, the map following, and that the south tunnel still leads to the pier. | All pass. Fixes from the bot: the dam walkway first ran over its own end ramps (riders hit a wall), and the spine's landing zone now includes the run-out. |
| `bots/hill.txt` | Mission Hill by real rides: the mirrored north-west tunnel both ways with a live combo, bombing Bomb Hill (checks it passes 12 m/s), carving the hairpin bank, the Switchback Gap (gap and goal), Mission Steps, riding the aqueduct, a 3-second Aqueduct Rail grind (goal), the Aqueduct Drop, climbing the mule track, rolling down the Switchback, the Planter Gap, the hubba ledge, the map and music following, and that the other tunnels still lead to the pier and the dam. | All pass. Fixes from the bot: the hill was first 3°, under the game's slope deadzone (gentler than about 5.7° has no pull), so coasting slowed down; the district went 14 m deep to make Bomb Hill 6°. A goal-timer typo reset the aqueduct grind every frame. The planter gap was too short for a full ollie. |
| `bots/cistern.txt` | The Cistern by real rides: the cracked wall holds against a plain ride-in, a wall plant off the kicker breaks it (combo, save, City Goal), riding through the hole and down the drop-in, dropping into the sump, carving the north bank, grinding the pipe, the map revealing the room, and riding back out. | All pass. Fixes from the bot: the kicker sat too far from the wall to reach it, then its tall back blocked the way out (it's now a two-sided hump), and the sump read as the room's floor because the first matching pit wins (the sump's pit now goes first). |
| `bots/rustway.txt` | The Rustway by real rides: up the ramp and along the deck, underneath it, the Rustway Gap, falling through the hole to the street, carving the corner pad and bombing the hill through the gate, the Express Drop into the pool, and a freight-track grind. | All pass. Fixes from the bot: the corner was too tight to turn at speed (it became a wide pad and the hill widened to match), and the hill alone couldn't clear the pool deck, so a kicker sits in half of the gate. |
| `bots/moves.txt` | Powerslide and Wall Plant: holding B slides the board sideways, scores, keeps the combo and sheds speed; letting go with the stick cuts a sharp turn; A ollies out of a slide; no slide when slow; B near a rail still grinds; A on a head-on wall hit kicks off it, and no A means no plant. | All pass. Fix from the bot: the board's own grip ran before the slide each frame and dragged the speed away; the slide now owns the velocity. |
| `bots/pool.txt` | The Deep End: drop in from the deck without bailing, vert air off a wall and back into the bowl, the Spine Transfer and Diving Board gaps by real rides, a coping grind, all four corners carved without sticking, and climbing out on foot. | All pass. Fixes from the bot: the walls became true quarter circles (vertical at the coping) so they launch like the canal; the diving board's concrete base was a wall at the foot of its run-up, so it became one smooth ramp onto the plank. |
| `bots/school.txt` | Skate School from a fresh start with the pad only: the on-foot hint, D-pad up to board, then push, ollie, flip, grab, grind on the flat bar, a balanced manual and a banked 1,000+ link line, in order; the payout; the card hiding in dialogue, timed runs and when switched off; old saves skipping it. | All pass. Layout fix from screenshots: the card moved below the score and toast area so toasts never cover its title, and into the safe area on TV. |
| `bots/yard.txt` | Junction Yard by real rides: the south-west tunnel there (under the freeway's end) and back, a combo carried through the swap, the Platform Edge grind, Platform to Platform, up the loading ramp and the Boxcar Hop (gap and goal), the footbridge stairs, a long Footbridge Rail grind, the Footbridge Drop and Bridge to Canopy, Over the Hump and the Hump Rail over the crest (goal), the Turntable Transfer and carving its bank, the ballast pile onto the tanker's top walk, Tanker to Flatcar, the Dock Edge, the map and music following, and the north-west tunnel still going to Mission Hill. | All pass. Fixes from the bot: the footbridge was 1.3 m over the boxcar roofs, so hopping cars under it hit the deck; it went up to 7.5 m and the train moved west. The ollie between platforms was 11 m (a flat ollie at 12 m/s carries about 9), so the tracks were reordered to leave one between them. A luggage-cart kicker on the platform turned out to cost speed rather than add it and was taken out. The turntable bridge stood 1.4 m above the pit floor, too tall to ollie, so the pit went to 1 m. |
| `bots/shed.txt` | The Engine Shed by real rides: the cracked roundhouse door holds against a plain ride-in, the kicker off the turntable bridge and a wall plant break it (combo, save, City Goal), the corridor in, dropping into the trench and carving out, Trench Hop, the Trench Lip and Workbench grinds, the plank up onto the Boiler, Boiler to Tender over the cab, the map naming it, and back out over the kicker's back slope. | All pass. Fixes from the bot: the plank sat off the corridor's line (the locomotive now sits on it); the kicker's back face stopped you on the way out (it has a back slope now); the cab was too tall and long to hop from the Boiler (lower, 4 m, and the Boiler rail ends 2.5 m short of it); the glazing bars floated over the skylights. |
| `bots/rivals.txt` | District rivals: the tracker holds them back until the districts are visited, Gus, Shelly and Bea stand on open ground, Y then A starts each run, a timeout ends it, Bea's D-O-W-N is won by one real ride down Bomb Hill, the hairpin, the run-out and the Switchback, Shelly ignores city gaps and counts dam gaps once, Gus's combo wins, Rivet's Rail Tour counts four different yard rails (the same rail twice counts once), the tracker points through the right tunnel from the city, the district and another district, and City Goals lists all seven. | All pass. Fix from the bot: the hairpin only met the Switchback at one corner, so riding the hill as one line was impossible. Mission Steps gave up 8 m to a flat run-out. |
| `bots/sessions.txt` | Rival sessions: the rivals stand on the ground, Y then A starts each run with the right HUD label, a timeout ends it cleanly, every S-C-R-A-P letter is grabbed by a real ride (grinds, ollies, quarter-pipe air, deck), rolling underneath does not grab the bar letters, the gap run counts distinct gaps only, small banks don't clear the clinic but a combo alive at the buzzer can, and City Goals lists the three city rivals done. | All pass. Tuning from the bot: the funbox letter sat low enough to grab by just rolling over the box, so it moved up to need an ollie. |
| `bots/replay.txt` | Records a special-trick combo, opens Replay from the pause menu, checks Kip moves in playback, cycles the four camera shots, pauses into photo mode and orbits the frozen frame, hides the UI, exits with B, and checks the live pose and play state come back. The pad and touch UI flows also open Replay from the pause menu and screenshot it. | All 8 checks pass. Found that the A press which opened the replay also paused it; the replay now clears input on entry. |
| `bots/specials.txt` | Skate feel: the deck's nose lifts on the ollie pop and levels out, B after a vert landing scores a Revert, a 3-jump line partly fills HYPE, and each of the three specials fires from vert air with X+Y and lands clean. A special fired late in a flat ollie bails, and without a full meter X+Y is just a flip. | All 9 checks pass. The touch flow also checks that the SPECIAL button appears in every layout and fires a special that lands. |
| `bots/combo-goals.txt` | Board lines down the dry canal: 3, 5 and 7 jumps, each with a different flip (stick direction), a mid-air shapeshift and a manual or nose manual linking to the next, then a press of LT to step off and bank. | 3 jumps bank about 16k, 5 jumps about 33k, 7 jumps about 44k, so the 2.5k / 10k / 25k City Goals are all reachable with taught moves and there's no runaway. Found a trap: the only ways out of a manual were jumping, stopping or bailing, so a long combo couldn't be banked on purpose. Pressing manual again now steps off cleanly. |
| `bots/grind-entry.txt` | Board approach at 26° from both sides of every rail, ollie + hold grind (pipes spanning an alley are approached along their line) | 74 / 74 (was 53, then 66). Rail choice now weighs heading and stick, not just distance. Seven catches are of a different rail lying across the approach line first (fence before the canal lip, funbox rail before its ledge), which the bot accepts as fair. |
| `bots/roof-pipes.txt` | Roof-to-roof steam pipe lines | 4 / 4 |
| `bots/vert-air.txt` | Canal quarter at 10, 16 and 24 m/s | Vert air lands back in the canal (it used to drift out onto the street) |
| `bots/morph-momentum.txt` | Board → rubber → heavy → board in one jump | Speed kept through every swap; one continuous combo |
| `bots/clip-fuzz.txt` | 80 random runs × 150 frames of random buttons at 8–26 m/s per seed | 0 clips, NaNs or fall-throughs over 36,000 frames (fixed fast entries tunnelling through quarter pipes) |
| `bots/playground-shop.txt` | Buying, being short of bolts, wallriding the wall, grinding the Monument, save | Pass |
| `bots/anim-pops.txt` | 18 scripted transitions (run/stop, jumps, spin, slide, board push, flips, grabs, morphs, grind on/off, bail): largest bone change per frame, snaps (a frame > 3× its neighbours) and visual root jumps | 1 minor snap left (30° arm swing on the double-jump flip, intended). Max root jump 0.19 m (grind snap, eased). Was 4 snaps, 51° bail and a 0.9 m teleport. |
| `bots/perf-budget.txt` | Draw calls, triangles, sim and render time at 15 spots: 8 in the city, 7 across the districts and the Cistern. Each render now waits for the GPU (`gl.finish`) and the page yields between spots; before that, hundreds of back-to-back renders queued up in headless Chromium and the later spots read 50–200 ms whichever they were. | Draw calls cut about a third by baking static meshes (plaza 479 → 319, junkyard 448 → 296, playground 204 → 138). Static meshes are now merged per district as well as per material: one merged mesh had spanned all four districts (1.5 km across) and was drawn and shadow-cast from everywhere. Triangles per frame fell 15–45% (Cistern 136k → 82k, pier 164k → 88k, plaza 212k → 171k). Locals and idle pigeon flocks in other districts are no longer posed or drawn. Sim step ≈ 0.6 ms. In the software renderer the shadow pass is about half of a frame's GPU time and outlines most of the rest. |
| `pad-ui.js` · `touch-ui.js` | Menu → play → pause → map/goals with a fake Xbox pad (1366×768, 1080p TV) and real touch events (phone and tablet sideways; iPhone 13, iPhone SE and iPad upright), ending with a SPECIAL tap in vert air that must land clean and bank | Pass. The SPECIAL check had failed on both tablet layouts, and on phones it had been quietly bailing: the test waited by the wall clock, and on big viewports the software renderer runs at about 4 frames a second, so the tap arrived after Kip landed. It now waits on game time and holds the loop while the real tap is sent. The game was fine. |
| `build.py` + single file | `rebound.html` rebuilt, then opened from disk (`file://`, no server): the specials bot and the iPhone 13 touch flow | Pass. Also checked inside the claude.ai artifact viewer: the code loads and reaches 3D start-up there. That check browser has no WebGL, so the 3D itself wasn't seen. |

## Known limitations

- Controller support is tested with a simulated pad. Real-hardware feel, especially rumble strength, may
  need tuning. Browsers block audio until a tap or click, and some don't count a controller press as one,
  so a hint asks for one tap or click.
- Touch is tested with emulated devices, not real phones yet. A real phone failed to start the game once
  (details unknown, see Status).
- The rival and Skate School numbers above are first guesses tuned by bots.
- Keyboard and mouse are deliberately unsupported. A desktop without a controller cannot play.
- Collision is analytic: yawed boxes, cylinders and ramps. Curved or arbitrary meshes are approximated
  with those primitives.
- Shadows follow the player within a limited range. On "Low" quality, shadows and antialiasing are off.
- Enemy AI is simple: chase, windup, lunge, and a charge pattern for the boss.
- Audio is fully synthesized, with no recorded voice or samples.
- There is a single save slot, and saves live in the browser's localStorage only.

## Future opportunities

- The Crystal (light refraction, fragile glide) and Sticky (wall and ceiling crawling) forms are stubbed
  in the design.
- More districts and a second boss. (Photo/replay mode for combos is done.)
- Sharing playground layouts (serialize to a code or URL), plus carnival-ride and moving-obstacle
  pieces for the Scrap Swap.
- Authored GLTF character art and animation retargeted onto the existing rig and clip blend system.
- Remappable controller buttons, accessibility options (hold-to-toggle, colour-blind HUD) and PlayStation glyph sets.
