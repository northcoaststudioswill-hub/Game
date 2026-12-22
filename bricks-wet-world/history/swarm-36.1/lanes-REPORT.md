# Lane: LAYOUT AND TRAVEL LANES (build 36.0)

All numbers are from `page.evaluate` on the test build, baseline (`game0.html` = pristine work25 + exports) against patched
(`game.html` = `work.html` + exports). `patch.py` applies 11 exact-string replacements to a pristine work25.html, each asserted to
match once; `work.html` in this folder is its output. The page loads with no errors and the largest module passes `node --check`.

## Fixed (ranked)

### 1. The van never reached the Gas-N-Go at its new site (36.0 regression)
- **Wrong:** the van's road graph (`NODES`) is built at line ~4300; the two 36.0 drives are pushed to `ROADS` at line 8354, so the
  graph had no node on them. "Gas-N-Go" in the van menu parked the van at **(0.3,-229.3)**, on the centre line of the x=0 road
  behind the shop, 24.3 m from it (`drive0.out`). Brick got out on the wrong side of the building.
- **Changed:** the 36.0 block now adds two nodes per drive, linked to the nearest boulevard node (401 → 405 nodes, graph still one
  piece). The Gas-N-Go van stop is the pumps (-24,-218) instead of the middle of the shop.
- **After:** the van parks at **(-24.4,-210.2)** on the pump drive, short of the canopy; Brick steps out at (-27.1,-211.7) on the
  sidewalk, 7 m from the pumps. Tested by driving to all 24 destinations in sequence (`drive2.out`), by 7 arrive/leave pairs
  (no collider touched at the site), and by one real ride through the game loop (board, ride, auto get-out: Brick ends on a free
  spot, mode walk). Cast members who work at the Gas-N-Go use the same graph, so their cars now drop them at the drive too.
  Picture: `img3/f_gasvan.jpg`, `img3/f_newgas_top.jpg`.

### 2. Four things stood on the new drives (all placed before the drives existed)
| what | where | measured | now |
|---|---|---|---|
| smashable crate `c-25_-213` | (-25.3,-213.5) | 1.3 m from the pump drive's centre line, on the asphalt, in the van's path | (-33.3,-213.5), lawn; id unchanged so saves hold |
| power pole | (-27.7,-208.1) | in the pump drive's sidewalk; the van's corner passed through it for 0.1-0.2 s every time it turned round | (-33.0,-208.4), lawn; its wires follow |
| Kevin's historical marker | (-13.5,-218.8) | on the car wash drive's kerb (3.5 m from centre) | (-16.1,-217.7), grass between the drives |
| the bayfront MAIN VALVE (leak job) | (-6.7,-213.7) | on the car wash drive's kerb (3.3 m); it is placed by seeded random within 6 m of (-2,-212) | (-4.9,-215.5); any future landing on a sidewalk is moved the same way |
- `roadprops` baseline: 5 hits, all at the new site. After: 4, all meant (the canopy roof, the two pumps at the lane edges with a
  3.4 m gap, the car wash roof). The old baseline hit at (19.2,7.6) by the old site is gone. Asphalt cells with a wall on them: 2 → 0.
- The keep-clear distances come from measuring the van's turn on the dead-end drive: its corners sweep x -31.0 to -16.5, z down to -214.3.

### 3. The van parked on the side of Lantern Hill with its back wheels in the air (older than 36.0)
- **Wrong:** the van may leave the road toward a destination; nothing checked the ground. At Lantern Hill it drove up the bank and
  the kerb-roll pushed it further: parked at (59.8,-46.3), ground under the four wheels 3.87 / 3.14 / 6.88 / 4.26. Picture `img1/lantern.jpg`.
- **Changed:** `clearLine` refuses an off-road leg whose ground steps more than 0.6 m per metre; `vanPark` does not roll onto ground
  0.5 m above or below where the van stands.
- **After:** parks on the outer road at (57,-46.3), no collider. Picture `img2/d_lantern.jpg`. The road itself climbs there (wheels 2.0 to 4.2).
- **Side effect, wanted:** the Church stop changes too. Before, the van drove onto the church lawn, put its nose in the wall (0.2 s) and
  two wheels 1.7 m up, then cut through the wall for 2.2 s on leaving. Now it parks level at the ring road kerb, (-25.4,-35.4),
  13.5 m from the church instead of 6.5. No other stop moved (`drive0.out` vs `drive2.out`).

### 4. An orphan road stub at the old Gas-N-Go site
- **Wrong:** the Brickland road started at (36,12), radius 37.95, 2.05 m inside the ring road (r=40). Its round end painted a bulge of
  asphalt, kerb and sidewalk into the lawn. In 35.9 it sat against the car wash (`img1/old24.jpg`); with the shop gone it is a stub to nowhere.
- **Changed:** the road starts on the ring's centre line, (37.53,13.84), in `roadD` and in the shader's list together.
- **After:** `roadD` 2 m inside the ring at (33.8,11.3): 2.31 → 4.36. Before/after picture `img3/cmp_stub.jpg`.
- Nothing else is left at the old site: within 14 m only High Tide and its milk crates; the lamp at (44.2,5.8) is one of the ring's
  own 15-degree series; `FORE.gas` and `BACK.gas` were built at the new site.

### 5. The Gas-N-Go's staff lot ran 20 m into the lawn behind the shop
- **Wrong:** `backLot` paves "from the back wall out to the ring road". At the bayfront there is no road behind, so the scan ran to its
  20 m limit: a 15 x 20 m slab (z -232.5 to -252.9), partly under the lawn (ground 0.93 to 1.19 against a slab top of 1.08, so its
  edge showed as a diagonal), a lamp alone in the grass at (-16.9,-251.7), five bays no car can reach. Picture `img1/newgas_back.jpg`.
- **Changed:** no road behind a shop → no back lot (one line). The back door, AC, dumpster and gutter pipe stay. **Judgement call: mine.**
  If Will wants a staff lot there it needs a drive from the x=0 road, 16.5 m east.
- **After:** `BACK.gas` null, lamps 16 → 15. Picture `img2/p_newgas_back.jpg`.
- **Knock-on:** fewer objects are made during the seeded build, which shifts `Math.random` for what comes after: the main valve, June's
  ten signs (a few metres each) and Beef's start moved. Everything else I snapshot is identical (below).

### 6. Brick stood up to 0.23 m off the ground he could see
- **Wrong:** roads level the ground. The bayfront mesh was shaped before the 36.0 drives were added and before 35.9 trimmed the lot
  drives, so physics and picture disagreed at 131 vertices (max 0.23 m at (-58,-244), the Lucky Dome's front; 0.17 at the pumps and car wash).
- **Changed:** after both blocks, the mesh vertices between z -252 and -190 are put back on `terrainH`.
- **After:** 0 vertices off by more than 3 cm (max 0.01).

### 7. Drives bulged through the boulevard's far kerb
- **Wrong:** drives started at `zbv(x)`, the shore curve; the boulevard is straight pieces between x multiples of 60. A drive's round
  end stuck out of the opposite kerb: 0.78 m at x=-24, 0.45 at x=-10 (both new), 0.79 at Gutter Lanes (x=152), 0.10 at the Mall.
- **Changed:** those four starts sit on the boulevard's centre line. **After:** 0 bulges; `img3/cmp_j152.jpg`, `img3/f_newgas_top.jpg`.

### 8. Van stops for three of the new climbs (**mine**, existing place names)
`['The Pump House',(-203,-282.5)]`, `['The Buoy Line',(-116,-203)]`, `['The Floatie Run',(170,-306)]`.
| climb | nearest road → its start | nearest van stop before | now |
|---|---|---|---|
| Pump House (Act Two's goal) | 23 m | 79 m (The creek; 98 m staying dry) | van parks by the sign at (-195.2,-283.6), ~9 m from the first piston |
| Buoy Line | 7 m to the sign, 20 m to the first buoy | 66 m (The creek) | (-114.2,-210.4), 8 m from the sign |
| Floatie Run | 36 m | 106 m (Gutter Lanes) | on the back road at (171.2,-299.7), ~40 m from the bounce pad |
| Standpipe (Act Three's goal) | 103 m | 153 m (The edge of the Dome) | not added; the Floatie Run stop is ~112 m away |
| Sprinkler Garden | 65 m | 93 m (The edge of the Dome) | not added |
| Lost and Found | 93 m | 135 m (The creek) | not added; the Pump House stop is ~123 m away |
The last three have no road within 60 m; a stop for them would park the van on the back road with the climb out of sight, so they need a
road first, which is Will's call. The Floatie Run stop is deliberately one node short of the corner (see "x=180 road" below).
The phone map labels DESTS, so the Buoy Line also gets a label there (the other two are off the bay map's ±150 m width).

## Checked, nothing wrong
- **Paint against physics:** the shader's list is `ROADS` + 3 fixed pieces, rebuilt after the last road edit; all 31 roads are in it.
- **Road ends:** every end joins a road or ends on purpose (three spokes at the beach, three at the lake plaza, the boulevard's two
  ends, the lot drives, the two Gas-N-Go drives, the Dome edge). No road point lies below water or in the channel off a deck.
- **Walking:** 1 m flood from all asphalt with Brick's own limits (0.6 m step, then 2.9 m jump). Every MARKS place and all six climbs are
  reached on foot without a jump; only the Buoy Line lookout needs the water, as designed. No walled-in pocket anywhere (3 single cells).
- **Signposts:** all 5 posts point at town places only, so the Gas-N-Go's move dropped it from the boards. Each board's distance
  matches the real one to its rounding (e.g. east bridge: High Tide 30 m, real 33.4). Arrow directions are computed from the same positions.

## Found, not fixed
1. **A J token floats over the old Gas-N-Go site** (pickups lane): `j2_0`, THE SHOPS set, at (27.4, 8.6, 11.6), 7.4 m above the lawn.
   `patch_j_optional.py` moves it to the real roof at (-26, 8.43, -229) and changes nothing else (tested); it skips itself if the line was already changed.
2. **The van swings through walls when it turns round in town** (older): leaving Tony's 3.2 s inside Tony's, leaving The Gutter 3.2 s,
   leaving City Hall 0.9-2.4 s, leaving Brickland 1.4 s in Drain Daddies. Cause: it turns on the spot (needs ~2.8 m clear) and these
   buildings back onto the ring road. Needs a change to how the van turns, not a local fix.
3. **City Hall and Tony's stand on the ring road's inner sidewalk** (older): back corners at r=36.94 and 36.03; the sidewalk is r 35.25-36.5.
4. **The x=180 road leans against the motel's lot** (older): from z=-252 to -300 its west edge, centre and east edge are at 1.25 / 1.73 / 2.52.
5. **The van never rolls to the kerb on the Bayfront** (older): `vanPark` stops where `waterAt` is not -99, and that is everywhere past
   r=90. Left alone: through traffic is shelved, and the dead-end drives look right with the van on the asphalt.
6. **A power pole in the sidewalk of the x=-120 road** at (-124.2,-221.1), 4.24 m from the centre line (older). Not in a lane.
7. **The outer road climbs steeply past Lantern Hill**, so the van sits nose-up there (its pitch is capped at 0.12 rad).
8. The empty lawn where the Gas-N-Go stood (x 18-38, z 3-25) is now the barest part of the inner ring. Detail lane's call.

## Not done
- Dome scaffolding and the Mall / Lucky Dome / Gutter Lanes map marks read "not reached" in my flood because the mark is inside the
  building or past my simplified Dome limit; their doors and van stops are reached. I did not test interiors.
- I did not scan uncollidable meshes (bushes, flowers) vertex by vertex; I checked the item lists and looked at top-down pictures of the new drives.
- The van was driven with the sim stepped directly (traffic is shelved; cast cars were not moving).

## Layout snapshot (baseline vs patched)
COLS 1713 → 1712 (the lot lamp removed; crate, pole, marker, valve moved), CASH 492, JT 24, TREES 126, HOUSES 32, SPAWNS 26, crates 28,
PARTS 8, MANH 17, HIST 9, puddles 21: identical. `reg5/audit.js` output is identical on both builds.

## Files here
`patch.py`, `patch_j_optional.py`, `work.html`; checks: `verify.js` (+`flood.inc.js`), `drive2.js`, `snap.js`/`snapdiff.py`, `ride.js`,
`mk.py` (adds the test exports); outputs: `verify0.out`/`verify1.out`, `drive0.out`/`drive2.out`, `snap0.json`/`snap2.json`; pictures in `img1`-`img3`.
