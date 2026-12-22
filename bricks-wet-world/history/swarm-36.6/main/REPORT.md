# main: the mainland's businesses and waterfront

One block, `/* 36.6 (main) */`, put in by `patch.py` straight before the `bwwVer` line. It defines `dressMain()` and runs it from
`simplifyWorld()`, i.e. after every collider, puddle, bench and tree of the town exists. Nothing seeded, searched for or placed by
`spotFree` moves. Each place is up to three merged meshes (walls, small things, pictures); Main Street and the Gas-N-Go share one set. One 512 px picture atlas is shared by all of them (the brief says 256 px: this is one sheet in place of about 40 small ones).

## Wrong things fixed
| what | was | now |
|---|---|---|
| Mall front | two rows of windows printed through each other, crosses and sills poking out of the dark panels | every bay holds one thing |
| The three big lots | flat tiles stepping over the slope, bay lines cut or buried, no edge | one asphalt skin that follows the ground, whole lines lying on it, a kerb round the outside, aisle arrows |
| Wheel stops | stood across the middle of each bay | at the head of each bay, seated on the ground |
| Lucky Dome bulbs | ran across the LUCKY DOME CASINO lettering | on the canopy's front edge |
| The field's score board | half behind the press-box glass | on the press-box roof, on posts |
| Pump House sign | hung half behind a window | smaller, in the gap under it |
| Pump House pistons | rods shorter than their travel, so they hung in the air | rods reach their bases |
| Court hoops | board and pole not joined, no net | arm, net, target square, pad |

## New to look at
- Tony's: still shut and boarded (canon). Awnings with strips missing, papers on the step, two dead tubs.
- Spin City: awnings, bubbles, dryer vents, a basket of odd socks. H.O.A.: ruler-straight hedges, the COMPLAINTS box, RULE 41 over a sample of approved lawn.
- The Gutter: neon, kegs, a TRIVIA NIGHT board. High Tide: awnings, lamps, two beanbags out front. Polling place: bunting, VOTE GLENN (AGAIN).
- Gas-N-Go: canopy trim and lamps, raised pump islands with posts, pumps numbered, OUT OF ORDER on pump two, a price board. Car wash: waves, bubbles, striped posts.
- Lucky Dome: slot machines in the windows, gold trim and capitals, rope line.
- Mall: east half open (PRETZELS, SHOES, THE FOUNTAIN, each with its display and roundel), west half shut (boards, grey mannequins, blank roundels).
- Gutter Lanes: four lanes of pins in the window with lane four taped off, balls and shoes in the other.
- Field: MINNOWS end zones, sidelines, hashes, timber seats, rails, a bench, cooler and tackling dummy. Court: painted keys, centre circle, three-point lines.
- Motel (street side): curtains, a window, lamp and flower box by each room door, air conditioners, a walk with a red kerb line, bay numbers.
- Pump House No. 2: brickwork, corner stones, window surrounds, a door, the water main with a gauge.
- Boardwalk and pier: planks; on the pier kerb timbers, mooring posts, a life ring, a rod, a bucket and a cooler.
- Most of these buildings' own windows now show something by day: blinds, shelves, curtains, a desk.

## Words and where they come from
| words | source |
|---|---|
| PRETZELS, SHOES, THE FOUNTAIN | the mall's own map in the game ("Open: pretzels, shoes, the fountain. Closed: everything grey.") |
| LANE FOUR: OUT OF ORDER, OUT OF ORDER | "Lane four is out of order" (cast doc, game); sign wording already in the game |
| COMPLAINTS; RULE 41: LAWNS MAY NOT LOOK HAPPY. | inside the H.O.A. in the game |
| ROLLER DOGS; TRIVIA NIGHT; VOTE GLENN (AGAIN) | SYSTEMS.md decor |
| AIR IS FREE; SLUSHIE MACHINE: WOULD NOT RECOMMEND | Vern, LORE.md / README |
| BIG WINNERS; THE HOUSE ALWAYS WINS. | already in and on the casino |
| OUT OF ORDER on pump two | Vern, mistake-motel cast doc: "Pump two's broken. Pump one's worse. Two stars." |
| the VIBES gauge on the Pump House main | SYSTEMS.md: "a pressure gauge reading VIBES" |
| SHOES ARE MANDATORY. SOCKS ARE A MYSTERY.; GAS-N-GO; 4.99 | already in the game |
| MINNOWS | Coach: "I coached the Mistake Bay Minnows. 0 and 11." |

## Mine (not canon)
Where everything stands, all shapes and colours, the shoe, pretzel and drop roundels, the bunting, the kegs, the rope line, the tackling
dummy, the life ring, which pump carries which number, the arrows and kerbs in the lots, asphalt running up to the road edge of the lots.

## Numbers
- Page: +43,664 bytes (budget 60 KB).
- Cost of the new meshes, measured by hiding them at the same camera, shadows included (budget 10 calls, 25,000 triangles):

| camera | calls | triangles |
|---|---|---|
| Gas-N-Go | +11 | +22,924 |
| Gutter Lanes | +8 | +14,486 |
| Lucky Dome | +13 | +24,304 |
| Mall | +11 | +28,254 |
| The field (sees seven places at once) | +19 | +32,490 |

  So Gas, Lucky Dome, Mall and the field are over the call budget, and Mall and the field over the triangle budget. The old lot tiles and lines I removed are not credited here.
  First things to cut if it matters: the 62 m distance for small things (`_cut2` in `flush`), then shadows.
- 11 new colliders: slot windows 2, mall windows 4, Gutter Lanes windows 2, score board, price board, water main. No NPC spot, yard sign, J token, bill, crate or job marker is inside or against one, and none is on a road (`chk.js`).

## Checks
- `reg.sh`: `reg2/` against `reg_base/`. No page errors; drive, reach, roadprops, world2, mob3, errp identical; layout differs only by the 11 colliders and people a step off;
  audit differs by one bill over a moving piston (the list depends on the second it is taken); life2 head counts vary as the brief says.
- After that run one thing changed: the court's three-point line was turned the right way round. The page was loaded again without errors, not regressed again.
- `patch.py` applies before and after the other four agents' patches as they stood when I tried it (`stack.py`).
- Looked at by day at every camera in `shots/`, and at 22:30 at The Gutter, the casino and the mall.

## Not done, not tested
- Bayfront boulevard's walks and the Buoy Line got nothing new. The backs of the buildings got only trim, vents and window insides.
- Not looked at on a phone-sized or low-detail page; no frame rate measured on a real graphics card.
- `?nobake` (a debug switch) skips the dressing.
- After a long jump small things can take a moment to appear, as the game's own do; walking there they are already in.
