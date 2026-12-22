# 36.6 island: what changed

One block (`block.js`, 43 KB), put in by `patch.py` directly before the `bwwVer` line. It runs after the seed. Nothing inside lines 1237-5942 is touched.
The scenery is built just before the load-time merge (`simplifyWorld`), so nothing the game places later can be moved by it.
Only the nine hill trees are placed earlier (they must join the town's tree list).

## Changes, biggest first
1. **Mort's hill and Lantern Hill** were bare striped mounds. Both now have a kerbed paved walk with log steps from the ring's pavement to the top, a paved round, benches facing the sea, gate posts, trees, flower tufts, and meadow ground in place of mowing stripes.
2. **Mort's Wheel** stood on two bare leaning poles. It has footings, raking struts, ties, axle caps, and the eight-wedge wheel on the hub. A gold-post rope line leads from the ticket stand.
3. **Lantern**: a proper foot, a sea rail, and the data centre's cables running from the hatch up to it.
4. **Courtroom** (was a blank box): pilasters, string course, upper windows, windows on the back, a relief of scales, dentils and raking trim on the front.
5. **City Hall and Church**: same treatment for sides and backs. City Hall has column feet and heads, and its name on the beam (a column cut the old one). Church has coloured lights and a round window.
6. **Climbing blocks** at City Hall, the Church, June's: bare orange boxes, now banded crates. Dog park blocks have frames and paw prints. Same size, same tops, same colliders.
7. **Brickland**: flanges, bolts, collars and a grate on each pipe, cross braces on the water tower, pipework and a spare-pipe rack on the Drain Daddies shop, back doors and lights on the van.
8. **Beach**: the sand starts 1.7 m further in; darker wet edge, a moving foam line, shells; towels, sandcastles, tubes, driftwood, starfish, dune grass.
9. **Three jetties**: bollards, tyres, a ladder, a ring buoy, an end lamp.
10. **Lake**: paler shallows and slow ripples in place of one flat blue.
11. **Dome gate**: the watch tower and hut were blank; panels, slit windows, bands, a counter, a door, a label.
12. **June's garden**: rows were green balls; now leaves, soil, zucchini. Counter planks. **Mort's garden**: the gold flowers have clock faces.

## Sources
- Eight wedges, three MORT: BIBLE.md:228. The other five wedges (a minute, a tax, nothing (yet), a soul contract, two cans): LORE.md section 7, "Mort's Wheel"; which five of its outcomes, and their order, is mine. Data centre under the hill: BIBLE.md:7. "The flowers are clocks": LORE.md:37. DOME GUARD: SCRIPT.md:962. CITY HALL: already in game.

## Mine (for Will to veto)
- All placement and looks above. The scales relief, church glass, paw prints, rope line, sandcastles, towels and tubes are generic props, no canon source.

## Numbers
Main view, world only (no shadow pass), before then after. People, pickups and nearby trees move between runs, so these are not exact.

| Camera | Meshes | Triangles |
|---|---|---|
| Spawn | 427 -> 424 | 360,100 -> 375,700 (+15,600) |
| Pier looking north | 314 -> 284 | 261,700 -> 263,200 (+1,500) |
| City Hall side | 359 -> 404 | 321,000 -> 351,800 (**+30,800: over the +25,000 budget**) |
| Brickland play | 58 -> 67 | 84,000 -> 97,300 (+13,200) |
| Walk in to the pier | 387 -> 396 | 341,700 -> 363,900 (+22,300, read twice) |

- City Hall side is the one camera over budget. Scenery meshes there rose by 4; most of the other 41 are people and loose items that were in view, which I did not separate from my own near detail.
- One earlier walk-in reading was +108,500. Two repeats on both builds did not show it, so I dropped it as a bad sample.
- Small detail is merged per site and only drawn when near (checked: right from the first frame at 7 cameras).
- Page growth 43 KB. No new lights. Building the block takes about 0.1 to 0.3 s at load on this machine.

## Checks
- Full `reg.sh`, on a build just before the last changes (which pieces are drawn when; nothing moved). `reach`, `roadprops`, `world2`, `drive`, `mob3` match the base; `errp` is empty in both. `life2`: head counts differ, as expected.
- `audit`: one bill sits elsewhere at (-209,-280). It moves in the other agents' runs too.
- `lay`: re-run on the final build. 9 new trees, more colliders, walkers a step or two off.
- 28 new fixed colliders: benches, gate posts, wheel footings and struts, trees, the pipe rack. Both hill walks were sampled every step: no collider on them, largest step 0.15 m.
- River: looked at dug, tiled, filled, gate and stake states. They looked right, so I left the river alone.
- Night: Lantern Hill and the south jetty looked at.
- All five patches applied together, mine last: no page errors.

## Not done or not tested
- `audit`, `drive`, `mob3`, `life2`, `world2`, `reach` were not re-run on the final build.
- The drained lake was not seen: my test could not reach the function that drains it.
- Riding the Wheel past the new struts was not played, only worked out from the dimensions.
- LITE (phone) mode was not run.
- No before/after pair for the beach in `shots/`.
- One gate post on Lantern Hill was left out because something already stands there.
- `spawn`, `hall`, `court_back` and `dog` after pictures are from builds slightly before the final one.
