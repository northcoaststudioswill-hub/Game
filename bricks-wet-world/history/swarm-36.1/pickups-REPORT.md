# Pickups, points of interest and empty space · build 36.0 · REPORT

Lane: what is on the map and where. Everything below was measured on the live build (`bots/game25.html`, then my patched copy)
with Playwright; nothing is from reading code alone unless it says so.
`python3 patch.py work25.html out.html` applies 15 exact-match replacements. `work.html` in this folder is the result.

## What patch.py changes (short)

| # | change | where |
|---|---|---|
| 1 | THE SHOPS J token off the empty Gas-N-Go lot, onto the roof of High Tide | (27.4, 8.6, 11.6) → (24, 8.6, 23) |
| 2 | "Greetings from Gas-N-Go" postcard follows the shop to the bayfront | (28.3, 17.5) → (-26, -233.6) |
| 3 | Kerbed road stub left poking into the old Gas-N-Go lawn removed | ring road at about (33, 11) |
| 4 | The 24 lazy-river bills raised from 0.9 m to 0.6 m under the surface (a swimmer's reach goes from 0.2 m to 0.8 m) | r = 58, all 8 sections |
| 5-9 | 15 bills taken out of four tight clumps and laid as two trails: to Pump House No. 2 (5) and to the Standpipe (10) | see finding 1 |
| 10 | Big Merv moved off the Brickland hydro jet | (70, 40) → (74.5, 36.5) |
| 11 | Vern's "air" receipt moved 4 m so it no longer overlaps the "slushie" receipt | (-27.5, -223.5) → (-31.4, -224.5) |
| 12 | City Hall's board: tallies no longer run off the bottom; four missing collections listed | inside City Hall |
| 13 | The 28 crates handed out one per place first (they were all in town and by the Lucky Dome) | 12 of 28 move |

Totals after the patch, read from the game: **492 bills** (same), 24 J, 8 parts, 26 spawns, 32 signs, 20 flyers, 28 crates,
12 receipts, 8 reports, 10 postcards, 9 history markers. No two bills share an id any more. Page loads with no errors;
14 places soaked for 240 steps each with no errors.

## Inventory (from the live game)

| thing | count | notes |
|---|---|---|
| $10 bills (`CASH`) | 492 | 460 out on the map, 6 inside the two motel rooms, 26 held back at y = -500 until their spawn is filed |
| J tokens | 24 | 8 sets of 3 |
| Lazy river parts | 8 | |
| Spawns | 26 | 14 in town, 12 across the bay (plus up to 5 uncounted copies near Lil Cache) |
| Glenn yard signs | 32 | 10 in June's tomatoes, 6 at the polling place, 16 in house yards |
| Hold That Note! flyers | 20 | |
| Crates | 28 | |
| Vern's receipts / June's incident reports | 12 / 8 | |
| Postcards / clue (the sock) | 10 / 1 | new in 35.x-36.0 |
| History markers | 9 | |
| Stickers / Patch 0.48 pickups | 3 / 3 | consumables, far side only |
| Manholes / hydro jets / ground-pound water spots | 17 / 5 / 7 | |
| Red-coin round | 8 + switch | water tower |
| Climb tops | 6 | Standpipe, Lost and Found, Floatie Run, Sprinkler Garden, Pump House, Buoy Line |
| Rooms (doors) / basements / supply runs | 46 / 6 / 5 | |
| Lot puddles / litter + bins / bayfront post and binoculars | 21 / 14 + 8 / 3 | |
| Bell, weather vane, ducks | 1 each | |
| Place cards (`MARKS`) | 33 | each shows "$N LEFT" for bills within 45 m |

**City Hall's board against reality.** Every number the board shows is right: river 8, rooftops 6 (= the six climb tops),
signs 32, spawns 26, J 24, basements 6, rooms 46 (= doors), errands 14, postcards 10, high places 2 (bell, vane), plus
"Clues found" after the Big Drain and "Mystery solved" after the sock. It calls itself "every collection in town" but
left out four sets that the game counts and pays for: flyers (20), Vern's receipts (12), June's reports (8), history markers (9).
See finding 3.

**Brick's reach (from the code, jump confirmed in the sim).** Gravity 34. Jump 14.2 m/s = 2.97 m. Double jump adds 2.33 m
(5.3 m at best; 4.89 m measured with a 16-frame hold). Backflip 6.5 m, pound jump 6.0 m, side flip 5.5 m, each plus the double
jump. Bounce pads 5.0 m, hydro jets 8.1 m (16 m after a ground pound). Ledge grab on box edges (not on posts). A bill is taken
within 1.35 m of his chest (feet + 1.2 m); a J within 1.5 m.

## Findings, ranked

### 1. The two story climbs had no trail leading to them (fixed)
- **What:** Act Two sends Brick to Pump House No. 2 at (-230,-282) and Act Three to the Standpipe at (140,-415). The bayfront
  lane (the boardwalk, 28 bills, one every 16 m) stops at x = -224 in the west and never turns inland in the east. From the
  corner of the boulevard and the west street to the first piston: 55 m with 2 bills (both on the piston). From the back
  road's T-junction to the foot of the Standpipe: 106 m of trees with nothing until the first step.
- **Measured:** `an5.js` walks each route and counts pickups within 8 m (table "Routes" below).
- **Changed:** two trails of existing $10 bills, laid like the existing "breadcrumb" trails by the Edge:
  (-186.6,-240.5) → (-200.9,-274.5), 5 bills 9 m apart, ending 7 m from the first piston;
  (122.2,-309.6) → (137.9,-400), 10 bills 10 m apart, ending 10 m from the Standpipe's first step.
  The 15 bills come out of clumps where one pass collected them all anyway: the four billboard catwalks on the Edge road
  (5 bills in 6.4 m → 3, ×4 = 8), the court's centre line (7 → 4), the field's bleachers (7 → 4), and the doubled bill on top of
  the Dome scaffolding (finding 7). Each thinned line keeps its full length and both end bills.
- **Proof after:** corner → first piston 3.6 → 12.6 pickups per 100 m; T-junction → Standpipe 3.8 → 13.2. Brick, walked with the
  W key from the corner to the pistons in the sim, collected 5 of 5. `proof_trails_after.jpg`. The far-side dead zone at
  (115,-366) (416 m²) is gone because the Standpipe trail crosses it.

### 2. Three things were left behind when the Gas-N-Go moved (fixed)
- **J token j2_0 (THE SHOPS set)** was hard-coded at (27.4, 11.6), the old shop. It was built while the "ghost" colliders of
  the old shop were still in place, so it sat at roof height: 8.61, which is now **7.4 m above an empty lawn**. Reach test in the
  sim from directly underneath: jump + double jump with a 12-frame hold peaks at 4.50 m and misses; a 16-frame hold peaks at
  4.89 m and just takes it. So it was obtainable only with a near-perfect double jump, floating over nothing.
  Now on the roof of High Tide (24, 8.61, 23), the shop on the same block; Brick walks into it on the roof (tested).
  The old audit (`reg5/audit.js`) lists it as floating before and not after.
- **Postcard "Greetings from Gas-N-Go"** was still at (28.3, 17.5) on the old lot, 250 m from the shop it greets you from.
  Now behind the shop by the staff door and the dumpster at (-26, -233.6); picked up in the sim.
- **A kerbed bulge of pavement to nowhere** at about (33, 11): the painted end of the Brickland road pokes 4.5 m through the
  inside of the ring road. The Gas-N-Go forecourt used to cover it. The painted segment now starts on the ring road's centre
  line, so its round end stays inside the ring road. `proof_old_gas_site_before_after.jpg`.
- Otherwise the old site is clean lawn: no collider within 9 m, no lamp, sign, path or prop (top-down and oblique renders).
  Nothing collectable sits inside the new building or its canopy posts.

### 3. City Hall's board lost its last lines, and left four collections out (fixed)
- **What:** the tallies are drawn two per row from y = 418, 36 px apart, on a 576 px board. The eleventh and twelfth lines
  land at y = 598, below the edge. After the Big Drain ("Clues found" appears) "High places" was never visible; after the
  sock, "Mystery solved" was not either. `board_before.png` shows it: the list ends at "Clues found".
- **Changed:** with more than 10 lines the list is drawn in three columns, 30 px apart (unchanged for 10 or fewer). And the four
  missing sets are added at the end: "Hold That Note! flyers 0 / 20", "Vern's receipts 0 / 12", "June's incident reports 0 / 8",
  "History markers read 0 / 9" (counts read from the game's own lists).
- **Proof after:** `board_after.png`, drawn by the game's own `actsBoardDraw()` in the worst case (16 lines): all visible.

### 4. The 24 bills in the lazy river could barely be collected by a swimmer (fixed)
- **What:** they sit at y = -0.9. Brick swims with his feet at -0.78, so his chest is 1.32 m above a bill and the pickup
  radius is 1.35 m: by the arithmetic he has to pass within 0.28 m of it. Test (`river_body.js`): a running section, Brick put
  in the water beside bill 82_82_-1 at (41, 41), 8 tries at each sideways offset. Taken 15 of 16 times within 0.2 m and
  **0 of 64 times from 0.3 m to 1.0 m**. The channel is 9 m wide. That is 5% of all bills that look collectable and are
  not, unless Brick owns the magnet or walks the bed before the section is filled.
- **Changed:** y = -0.6. `Math.round(-0.6)` is still -1, so all 24 ids are unchanged and saves are untouched.
- **Proof after:** same test: 44 of 48 between 0.3 and 0.8 m, 1 of 16 beyond. (The few misses inside the window are noise in
  my test, which also shows one miss at 0.2 m on 36.0; I did not chase them.) Still under the garden before the section is dug
  (ground 0.8, top of the bill -0.23), and still taken by walking the dry tiled bed (tested).

### 5. Big Merv stood on the Brickland hydro jet (fixed)
- **What:** his spot and the first jet the player meets were both hard-coded at (70, 40). A 1.75-scale giant (collider radius
  0.79) in the middle of a pad of radius 1.45, straight under the jet's bill and the BRICKLAND J. Brick could only stand on
  the outer 23 cm of the pad; dropped on the centre he was pushed out to 1.34 m.
- **Changed:** moved to (74.5, 36.5) with the game's own `relocate()`: 5.7 m from the jet, and his wander radius is 3 m.
- **Proof after:** dropped on the centre of the pad Brick stays at (70, 40), launches to 9.55 m and takes the bill and the J.
  Merv reads (74.5, 1.4, 36.5), standing on grass by the pond.

### 6. All 28 crates were in town and round the Lucky Dome (fixed)
- **What:** crates are handed to the places in list order until 28 are out, and a place could take up to four. 20 went to
  the town, 8 to the Gas-N-Go/Lucky Dome corner, none to the bayfront's east half, the creek or anywhere past the back road.
- **Changed:** one crate per place before any place gets a second (same candidates, same 16 m spacing, same 28), and never
  past the Dome limit (the first try put one at (16,-503), 6.5 m beyond where Brick can go).
- **Result:** town 15, bayfront 9 (Gas-N-Go 2, Lucky Dome, Gutter Lanes, creek, motel, polling place, court, field),
  far side 4 (Edge, cemetery, glitch blocks, Back Forty). 16 crates stay where they were.
- **Side effect:** City Hall's water-barrel spot is found by a free-spot search and now lands 5 m away, at (-9.9,-17.9) instead
  of (-14,-15), because a crate left that spot. Its save id is a name, not a position.

### 7. Two small ones (fixed)
- **Two bills with the same id.** Bills are saved as `round(2x)_round(2z)_round(y)`. On top of the Dome scaffolding two bills
  sat at (28, 23.74, -495.26) and (28, 23.94, -495.26): both "56_-991_24", 0.2 m apart, drawn as one. The upper one is
  one of the 15 moved bills.
- **Two of Vern's receipts overlapped** at the new Gas-N-Go: "slushie machine" at (-27, -223.8) and "the air" at
  (-27.5, -223.5), 0.5 m apart, always collected in the same step with two banners on top of each other. "The air" now lies
  on the other side of the air pump at (-31.4, -224.5).

### No counted item is unobtainable
`flood_body.js` flood-fills every surface Brick can reach from his start (0.75 m grid, all collider tops, jumps up to 5.1 m
and 6.5 m across, jets, bounce pads, swimming, the Dome limit) and tests 772 items against it (bills, Js, parts, spawns, signs,
flyers, crates, stickers, receipts, reports, postcards, markers, manholes, doors, tops, people). 739 pass with nothing more than
a double jump. The 33 others, checked one by one:
- 24 are the river bills, under the gardens until their section is dug (by design).
- 4 on the field's goalposts at (-101.7/-96.3, 9.8, -269/-231): from the crossbar (4.0) with a double jump.
- Bill on the bowling pin, (149, 15.6, -264.9), and J j6_0 on the Gutter Lanes roof: the roof is 6.6 m up, a double jump and a
  ledge grab; the pin top is another 6.4 m.
- Bill on the motel's water tower, (233.5, 17.4, -286): 6.8 m above the roof. Needs a backflip plus double jump (8.8 m).
  By the numbers this is the hardest bill in the game; I did not play it.
- Floatie Run bill and the part on Mort's Wheel: on moving platforms.
Two bills under the creek's boardwalk and bridge at (-152.4, 0, -205) and (-138, 0, -245) are fine: those decks are
floor-only colliders, Brick swims under them.

## District table

Counts are from the live game. "Land" is ground above water inside the Dome limit, from a 2 m grid. "pickups" = bills, Js,
parts, spawns, signs, flyers, crates, receipts, reports, postcards, markers, stickers, Patch 0.48.
The "people" column changes with the time of day of the dump (people walk their schedules); it is not an effect of the patch.

**Build 36.0**

| district | land m² | cash | J | part | spawn | sign | flyer | crate | receipt | report | postcard | history | sticker | p48 | manhole | jet | pound | door | top | people | mark | pickups/1000m² | cash/1000m² |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 town centre (r<40) | 4088 | 61 | 7 | 3 | 3 | 0 | 1 | 4 | 0 | 4 | 4 | 3 | 0 | 0 | 0 | 0 | 4 | 8 | 0 | 14 | 8 | 22.0 | 14.9 |
| 2 river band (r40-72) | 11216 | 53 | 0 | 0 | 8 | 0 | 3 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | 1 | 0 | 0 | 0 | 2 | 0 | 6.4 | 4.7 |
| 3 outer band (r72-104) | 15340 | 42 | 8 | 4 | 3 | 15 | 1 | 8 | 2 | 3 | 3 | 3 | 0 | 0 | 0 | 2 | 0 | 12 | 0 | 13 | 5 | 6.0 | 2.7 |
| 4 causeway | 740 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6.8 | 6.8 |
| 5 bay water/beach (Buoy Line) | 260 | 12 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 50.0 | 46.2 |
| 6 bayfront west | 13680 | 37 | 1 | 0 | 2 | 1 | 4 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 2 | 1 | 1 | 3 | 3.4 | 2.7 |
| 7 bayfront centre | 22848 | 60 | 2 | 1 | 3 | 10 | 4 | 8 | 6 | 0 | 1 | 1 | 0 | 0 | 4 | 0 | 1 | 11 | 0 | 12 | 5 | 4.2 | 2.6 |
| 8 bayfront east | 12452 | 21 | 3 | 0 | 1 | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 2 | 0 | 2 | 2 | 0 | 7 | 2 | 2.2 | 1.7 |
| 9 far side west | 23960 | 25 | 1 | 0 | 3 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 1 | 1 | 1 | 1.4 | 1.0 |
| A far side centre | 31480 | 105 | 1 | 0 | 1 | 3 | 2 | 0 | 4 | 1 | 1 | 1 | 3 | 3 | 0 | 2 | 0 | 5 | 1 | 1 | 6 | 4.0 | 3.3 |
| B far side east | 20460 | 39 | 0 | 0 | 2 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 0 | 2 | 2.1 | 1.9 |
| rooms(interior) | - | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | - | - |
| TOTAL | 156524 | 466 | 24 | 8 | 26 | 32 | 20 | 28 | 12 | 8 | 10 | 9 | 3 | 3 | 17 | 5 | 7 | 46 | 6 | 51 | 33 | | |

**After patch.py**

| district | land m² | cash | J | part | spawn | sign | flyer | crate | receipt | report | postcard | history | sticker | p48 | manhole | jet | pound | door | top | people | mark | pickups/1000m² | cash/1000m² |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 town centre (r<40) | 4088 | 61 | 7 | 3 | 3 | 0 | 1 | 4 | 0 | 4 | 3 | 3 | 0 | 0 | 0 | 0 | 4 | 8 | 0 | 11 | 8 | 21.8 | 14.9 |
| 2 river band (r40-72) | 11216 | 53 | 0 | 0 | 8 | 0 | 3 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 10 | 1 | 0 | 0 | 0 | 1 | 0 | 6.3 | 4.7 |
| 3 outer band (r72-104) | 15340 | 42 | 8 | 4 | 3 | 15 | 1 | 4 | 2 | 3 | 3 | 3 | 0 | 0 | 0 | 2 | 0 | 12 | 0 | 17 | 5 | 5.7 | 2.7 |
| 4 causeway | 740 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6.8 | 6.8 |
| 5 bay water/beach (Buoy Line) | 264 | 12 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 49.2 | 45.5 |
| 6 bayfront west | 13676 | 42 | 1 | 0 | 2 | 1 | 4 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 2 | 1 | 1 | 3 | 3.9 | 3.1 |
| 7 bayfront centre | 22848 | 54 | 2 | 1 | 3 | 10 | 4 | 5 | 6 | 0 | 2 | 1 | 0 | 0 | 4 | 0 | 1 | 11 | 0 | 11 | 5 | 3.9 | 2.4 |
| 8 bayfront east | 12452 | 21 | 3 | 0 | 1 | 0 | 2 | 2 | 0 | 0 | 1 | 0 | 0 | 0 | 2 | 0 | 2 | 2 | 0 | 7 | 2 | 2.4 | 1.7 |
| 9 far side west | 23960 | 25 | 1 | 0 | 3 | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 1 | 1 | 1 | 1.4 | 1.0 |
| A far side centre | 31480 | 96 | 1 | 0 | 1 | 3 | 2 | 4 | 4 | 1 | 1 | 1 | 3 | 3 | 0 | 2 | 0 | 5 | 1 | 2 | 6 | 3.8 | 3.0 |
| B far side east | 20460 | 49 | 0 | 0 | 2 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 2 | 0 | 2 | 2.6 | 2.4 |
| rooms(interior) | - | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | - | - |
| TOTAL | 156524 | 466 | 24 | 8 | 26 | 32 | 20 | 28 | 12 | 8 | 10 | 9 | 3 | 3 | 17 | 5 | 7 | 46 | 6 | 51 | 33 | | |

Read across: the town centre has 15 bills per 1000 m², every other district 1 to 5. The bayfront's 2.4 to 3.1 is mostly the
boardwalk line and house roofs. The far side's west third is the emptiest district on the map (1.0 bills and 1.4 pickups
per 1000 m², no crates, one person).

## Routes

Pickups (bills, Js, crates, flyers, receipts, reports, postcards) within 8 m of the line.

| route | length | pickups within 8 m, 36.0 | after patch | per 100 m, 36.0 → after |
|---|---|---|---|---|
| A1 Brickland start (64,48) -> arch (42.8,39.1) -> ring (31,25) | 41 m | 10 | 10 | 24.1 → 24.1 |
| A2 ring (31,25) -> ring south (0,40) -> spoke -> pier (0,18) | 58 m | 25 | 25 | 43.3 → 43.3 |
| A3 pier along (0,15)->(0,4) | 14 m | 6 | 6 | 42.9 → 42.9 |
| B1 town centre -> Dome gate: (0,-40)->(0,-96) | 56 m | 9 | 9 | 16.1 → 16.1 |
| B2 causeway (0,-96)->(0,-180) | 84 m | 9 | 9 | 10.7 → 10.7 |
| B3 causeway end -> boulevard junction (0,-180)->(0,-200) | 20 m | 3 | 3 | 15.0 → 15.0 |
| C boardwalk shore z~-186 x -200..200 | 405 m | 29 | 29 | 7.2 → 7.2 |
| D1 Act2: junction (0,-200) -> west boulevard -> (-180,-229) -> (-240,-252) | 247 m | 4 | 5 | 1.6 → 2.0 |
| D2 Act2: boulevard end (-215,-243) -> Pump House door side (-230,-275) | 35 m | 4 | 4 | 11.3 → 11.3 |
| D3 Act2 alt: (-180,-229)->(-180,-300) -> Pump House (-224,-284) | 97 m | 11 | 12 | 11.4 → 12.4 |
| D4 Act2 from creek dest (-141.6,-262) -> Pump House (-224,-282) | 85 m | 10 | 12 | 11.8 → 14.2 |
| D5 Act2: corner of the boulevard and the west street (-183,-232) -> first piston (-204.5,-283) | 55 m | 2 | 7 | 3.6 → 12.6 |
| E1 Act3: junction (0,-200) -> east boulevard -> (120,-213) | 121 m | 1 | 1 | 0.8 → 0.8 |
| E2 Act3: (120,-213)->(120,-300) | 87 m | 1 | 1 | 1.2 → 1.2 |
| E3 Act3: back road (120,-300) -> Standpipe base (140,-408) | 106 m | 4 | 14 | 3.8 → 13.2 |
| E4 Act3 alt: Gutter Lanes dest (152,-252) -> (180,-300)?->Floatie (172,-351)->Standpipe | 154 m | 5 | 8 | 3.3 → 5.2 |
| E5 Act3 alt: edge road (0,-415) -> Standpipe (132,-415) | 132 m | 7 | 6 | 5.3 → 4.5 |
| F edge road (0,-300)->(0,-462) | 162 m | 7 | 8 | 4.3 → 4.9 |

The Act One lane (Brickland → ring → pier) and the causeway are well trailed. Still bare: the east boulevard and the street
at x = 120 on the way to the Standpipe's T-junction (see "found, not fixed").

## Dead zones (land more than 35 m from anything to find, do, read, enter or talk to)

| area | centre | emptiest point |
|---|---|---|
| 3376 m² | far side, east corner (219,-381) | 68 m from anything |
| 2900 m² | far side, west corner (-212,-382) | 63 m |
| 2176 m² | far side, north-east (85,-455) | 64 m |
| 908 m² | between the cemetery and Lost and Found (-98,-375) | 45 m |
| 520 m² | east of the Edge road (36,-366) | 42 m |
| 496 m² | north of Lost and Found (-116,-454) | 49 m |
| 416 m² | below the Standpipe (115,-366) | **gone after the patch** (the trail crosses it) |
| 48 m² | town, north-east outer band (45,-87) | 38 m |

6.9% of the land. All but one are woods on the far side. The town has no real dead zone.
`density_before_whole.png` / `density_after_whole.png` and the `_town` pair are the top-down pictures.

## The empty lots (question 4)

- **13 shelved house lots:** rendered each from above (`shots/lots_sheet.jpg`). All thirteen are plain lawn with trees.
  No path, mailbox, fence, shed, trampoline, sign or bill is left on any of them, and no collider but tree trunks.
  The pale strip across lot 9 (-54,-311.5) is the cemetery's own path.
- **Casino, Mall, Lanes lots:** dressed in 35.7 with 21 puddles Brick can squeegee, lamps, planters, drains, a valet stand.
  No bills, which is fine. The Mall's west lot and both Lanes lots have saw-toothed asphalt edges where each row of bays stops
  short of the rotated building (`shots/lots2.jpg`). Cosmetic, not mine to fix (lot geometry).
- **Old Gas-N-Go site:** finding 2.

## Saves

- Bills are saved by id = rounded position, and money is saved separately. 14 ids no longer exist (the thinned bills) and 15 are
  new (the trails). Loaded a 36.0 save with all 492 bills collected and $4,920: money stays $4,920, the 15 trail bills are there
  to collect, nothing errors. A save that had not collected the thinned bills loses nothing either: the total is still 492.
- River bills, the J token, the postcard and the receipt keep their ids (index or unchanged rounding).
- Crates are saved by rounded position: the 12 that moved come back unbroken in an old save; the 16 that stayed are unaffected.
- Glenn signs are saved by rounded position too: all 32 ids are identical to 36.0 (checked against a pristine load).

## One thing the other lanes need to know: the seeded layout

`Math.random` is seeded from line 1234 until `Math.random=_MR` (line 5835 of 36.0). Every `new THREE.Object3D/Group/Mesh` in that
stretch draws four numbers for its uuid, and every `cash()` one more. **Adding or removing any object, bill or `rnd()` call
before line 5835 shifts everything placed at random after it.** My first version of this patch removed 14 bills there and the ten
Glenn signs in June's tomatoes all moved (new save ids), which for a while looked like a bug in the game. It was mine.
The final patch makes and pops the dropped bills and moves Merv after the seeded stretch, so the stream is untouched.
A merged build can be checked in 40 seconds: `seedcheck_body.js` prints how many of the 32 sign ids match 36.0 (must be 32).

## Found, not fixed

- **East boulevard (121 m) and the street at x = 120 (87 m) are still bare** on the way to the Standpipe trail's start: one
  flyer each. The boardwalk line runs 15 m south of the boulevard. I had no more bills to move without thinning a real lane.
- **Far-side corners are empty** (dead zones above). Crates cannot reach them: the far-side climbs' place cards are created
  after the crates are handed out, and moving that block would re-seat every crate.
- **Receipt "I reported pump four"** sits on top of the pump canopy at (-21, 7.7, -221), not by the pumps, because its
  placement takes the highest surface. Reachable from the shop roof or the slushie machine. It was the same before the move.
  The "slushie machine" receipt lies 10 m from the slushie machine. Left as authored.
- **Buried river bills count in "$N LEFT"** on nearby place cards before their section is dug, so the ring's places cannot
  read CLEANED OUT early. By design or not, I left it.
- **Saw-toothed lot edges** at the Mall and Lanes (above).
- **The board's story line is cut at 62 characters** ("…shut the valve on top of Pump …"). Not a collection issue.
- **Nova stands on the roof of Spin City.** Deliberate (the code exempts her by name).

## Mine (judgement calls)

- **mine:** the J goes to High Tide's roof rather than following the Gas-N-Go across the bay. Reason: the set is "THE SHOPS",
  the other two are Tony's and Spin City, and the other sets are each one neighbourhood.
- **mine:** the postcard's nook (by the staff door), Merv's new spot, the receipt's side of the air pump.
- **mine:** which clumps gave up bills (billboards, court, bleachers, the doubled bill) and the two trail lines.
- **mine:** the four board labels and the three-column layout. Wording is taken from the game's own banners and chip.
- **mine:** one crate per place first.
- Nothing new was invented: no new kind of collectable, object, place, name or line.

## Not done / limits

- The motel water-tower bill, the bowling-pin bill and the goalpost bills are judged obtainable from jump heights; I did not
  play those jumps.
- The flood fill treats moving platforms as fixed where they stood at that moment.
- I did not test on a phone or judge frame rate. The patch adds no meshes, lights or per-frame work (15 bills moved, not added;
  the board change runs only when the board is read).
- Other lanes' patches were not applied together with mine.

## Files here

`patch.py`, `work.html` (patched), `REPORT.md`. Evidence: `board_before.png`, `board_after.png`, `proof_*.jpg`,
`density_*.png`, `district_before.md`, `district_after.md`, `routes_before.txt`, `routes_after.txt`, `dead_*.txt`,
`verify_final.txt`, `inv.json` (36.0 dump), `inv2.json` (patched dump), `shots/`, `shots2/`.
Scripts: `mk.py` (adds test exports), `mkrun.sh` (wraps a body in the harness), `dump_body.js` (inventory + colliders + grid),
`flood_body.js` (reach), `verify_body.js`, `river_body.js`, `signs_body.js`, `seedcheck_body.js`, `rend_body.js` (renders),
`an*.js`, `dead.js`, `draw.py` (offline analysis).
