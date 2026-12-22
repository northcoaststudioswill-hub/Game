# cellar: the six basement levels (36.6)

Files: `patch.py in.html out.html` (needs `detail.py`, `levels.py`, `engine_dress.js` beside it; exact replacements, each found once and inside the BLV block). `mk.sh` builds `work.html` and `game.html`.

## 1. Fixed in the engine
| What 36.5 did | Cause | Fix |
|---|---|---|
| Stepping off a bank in the Lucky Dome shot Brick to about 440 m | `waterAt2` said -99 for "no water here", which is above every level's floor (levels sit at y -160), so any spot with no floor read as deep water | It says -1e9. The root cause; the floor added in 36.5 stays as well |
| Pickups still collected during a job's ending | the pickup loop never looked at the job state | stops once the job is won or lost |
| TOTAL on the pay card ignored fee rows | rows were added after the sum | TOTAL adds them (Mort job 2 now shows 300 + 20 - 10 = 310) |
| The job line stayed up through the ending | only redrawn by the job tick, which stops | hidden when any ending starts |
| A failed job left dropped planks down | only the timer brought the collider back | a new run puts plank and collider back |
| Return jobs reused job 1's June write-up | the job's end inherited it | a job without its own line gets the game's standing June line. Affected: Hall 2-4, Gas 2-4, Spin 2-4, Lanes 2-4, Dome 4 |
| A rematch's boss flag stayed set, so a replay could find the boss already beaten (from reading the code; only the fixed side was played) | flag never cleared | cleared on each fresh run |
| Hazard names lost in the fail banner | first reason won | the hazard's own name is used |
| Glenn's posters ran off their paper | no width limit | words fit |

## 2. Detail
Every room built with `L.room` or `L.corridor` now has posts on the walls with caps, a skirting board where the level wants one, a cornice, and ceiling beams under 16 m. Every sludge pool 2.4 m or wider has a crust round its edge. On top of that, by level (arrival and payday rooms first):
- **City Hall**: folding chairs, filing cabinets with paper on top, ballot table, cardboard boxes, ballots on the floor, Glenn portraits.
- **Mort's**: walnut standing clocks and wall clocks, all at 11:47, jar shelves, papers in piles of three colours, sand.
- **Gas-N-Go**: shelves of cans, drums, tyres, the air line, bottle crates, Vern's receipts on the wall, pipes.
- **Spin City**: washers and dryers, detergent, laundry baskets, socks and shirts on lines, lint.
- **Gutter Lanes**: ball racks, lockers with shoes on top, pins, pin heaps in the pit, pin roundels on the walls.
- **Lucky Dome**: slot machines, chip stacks, velvet drapes, card fans and big cards, rope posts.

How it stays out of the way: a prop goes down only where it stands on real floor, off every collider, door, ladder, lift path, enemy round, pickup, prompt, sludge and sign. It has its own random numbers, so the level's seed and save order do not move. Phones get about 40% fewer.

### Sources (nothing new written: no new words anywhere)
Folding chairs SCRIPT:823. Jars, soul contracts, hourglass, 11:47 MOTEL:52. In triplicate SCRIPT:1146. Vern's receipts and two stars SCRIPT:2272, LORE:85. Spilled premium SCRIPT:382. Washers, dryers MOTEL:49. Lost socks MOTEL:408. Glenn's portrait, the 11:47 dial and the poster are the game's own pictures.

### Mine
All placement and looks; the trim and crust system; every colour; receipts drawn as lines and two yellow marks (no text); filing cabinets, ballot table, lockers, chip stacks, drapes, card fans as set dressing.

## 3. Jobs played with real keys
A scripted player presses the game's own keys and turns the camera, at 30 frames a second, nothing else. "Final" means the 36.6 build with the dressing in place.

| Job | Won | Times | Notes |
|---|---|---|---|
| Lucky Dome 3 | 9 of 10 runs | 33.7-33.8 s of 75 | 75 s is enough: 41 s to spare. No fall. The one miss knocked the die off its row, so the cage lift never opened |
| Gutter Lanes 2 | 7 of 7 | 20.5-26.1 s of 90 | |
| Gutter Lanes 3 (no hit) | 3 wins | 36.2, 36.3, 36.6 s, no limit | One win before the change below, two of six after. The player failed more than 25 other runs while it was being taught: to a kite, on the monitor jumps, or at the ball hood |
| Mort 2 | 4 of 4 | 19.8-48.5 s, no limit | 12 of 12 minutes |
| Mort 3 | 6 of 6 | 11.7-35.7 s of 60 | |
| Mort 4 | 5 of 5 | 26.4-53 s, no limit | the last two took 3 hits |

A few runs died with the browser when the machine ran out of memory; those are not counted.

**Tuned:** Gutter Lanes 3 only. The last monitor jump landed between two spawns, and 4 of the 5 runs that got that far were hit there. Those two sit this job out. Both kites and both catwalk piccolos stay.

**Not won with real keys:** job 1 of all six levels, City Hall 2-4, Gas 2-4, Spin 2-4, Gutter Lanes 4, Lucky Dome 2 and 4. For jobs 2-4 of every level (18) the start, ending and pay were run with the game's test shortcut (`jobNow`): all 18 paid, no errors (over the last three builds).

## 4. Checks
- Moat: 36.5 without its floor, 18 of 18 logged bank jumps launched him to about 440 m. This build: 20 of 20 normal falls from both banks, highest 5.1 m (same with the fix alone and no floor).
- Floor grid every 0.25 m in all six levels, done before the dressing: one place with no floor, two strips beside the slide in Mort's clock chute (x 35-35.75 and 39.75-40.25). Now an ordinary fall.
- Tested on the build: planks reset after a failed run; an item stood on after the win is not collected; the June lines above; TOTAL with fee rows; job line hidden in both kinds of ending.
- Wall fade: props and trim fade with the walls (`shots/a/dome-towers.jpg`, `shots/a/mort-arrive-back.jpg`).
- Town regression against `reg_base`: drive, errp, mob3, reach, roadprops, world2 identical. life2, lay and audit differ only in where walking people, spawns and one lake-hill cash pickup stood; the other agents' runs show the same audit noise. It ran on a build a few dressing edits before the last one.
- `patch.py` applies after main, homes, island and country.

## 5. Numbers
| Level | Colliders | Triangles in the level | Draw calls over the 8-9 cameras: average change, worst |
|---|---|---|---|
| hall | 375 -> 412 | +16.0k | +6.6, +11 |
| mort | 388 -> 410 | +21.2k | +3.9, +28 (that camera ended on a different spot; next worst +10) |
| gas | 171 -> 183 | +23.1k | +4.3, +6 |
| spin | 352 -> 372 | +24.2k | +3.0, +5 |
| lanes | 118 -> 129 | +24.1k | -1.7, +4 |
| dome | 100 -> 117 | +24.1k | +3.4, +10 |

Page +26.5 KB. The mort, gas, spin and lanes camera figures were taken before the last merge change, which only lowers calls. Every camera: `shots/b-*.log` (36.5) and `shots/a-*.log` (36.6); side by side in `shots/pairs/`.

## 6. Left
- The hole beside Mort's slide has no floor of its own.
- Mort's arrival wall by the ladder is still plain: the enemy rounds and the minute stand leave no room.
- Not tested on a phone.
