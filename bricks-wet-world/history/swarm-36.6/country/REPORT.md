# 36.6 country: the mainland north of the back road, and the creek

`patch.py in.html out.html` makes one insertion (`block.js`, 49,895 bytes, under the 60 KB limit) directly before the build-number line. Nothing else in the page is edited.
It uses its own random numbers, so the seeded town is untouched. All five patches stack in both orders I tried; both merged pages pass a syntax check. I have not run a merged page in a browser.

## What a player will notice
1. Mowing stripes north of the back road are gone. There is open lawn, meadow, shaded wood floor and sand, with worn footpaths from the roads to every landmark.
2. The 142 or so evenly sprinkled woods trees now stand in 16 groves. Added: pinewoods on the far hills, a poplar windbreak behind the maze, birches by the creek, some pink blossom.
3. Long grass and flower drifts in clusters, in the meadows, at tree feet and at the graves.
4. Cemetery: an avenue of cypresses up from the back road, an open gate, five gravestone shapes (all blank) with tilt, moss and flowers, a railing that follows the slope, doors, steps and urns on the mausoleum, crows, an open grave. The old fence was level, so one end floated about 60 cm and its rail crossed the gate.
5. June's farm: a lane under a gate carrying the maze's own sign, fence line, hay bales (one in June's sun hat), "Z + J" on the fence, zucchini rows, a turning windmill, and doors on the barn's blank road side.
6. Billboards have their poster on both sides, plus struts, footings and lamps.
7. Standpipe feed pipe and valve; a giant tap and hose to the Sprinkler Garden; lane ropes to Lost and found and the Floatie Run; blocky trees and loose squares round the glitch hole.
8. Dome: a rim, ribs up the glass, base plates and braces under the scaffold. The TEMPORARY planks lean on a rack, not on air. The ground's cut edge at z=-504 has a rock face.
9. Creek: a culvert under both roads (the open item), muddy banks, reeds, a plank crossing in the fields, a handrail on the footbridge.

**Existing bug fixed, affects the whole town.** Bare trunks: the distance streamer removed whole sets of town tree crowns once Brick was far from the start. They now stay in. This is a few lines in `ctryUpd`.

## Sources
- Mausoleum, flowers at the graves, crows on the fence; creek with reeds and a footbridge: `mb-docs/docs/mistake-bay/SYSTEMS.md:439-440`.
- Fence line, barn, windmill hill, creek on planks, tractor lane, corn maze: `oops-in-advance/README.md:243`. June's hay bale in her sun hat: `:197` and `LORE.md:177`. Z + J carved in the fence: `:305`. Hay bales: `:175`. Zucchini: `:335`. Barn, silo, maze, Back Forty: `LORE.md:29`.
- Dome rim, scaffold, ribs, TEMPORARY: `oops-in-advance/README.md` about line 247.
- June's hat colours: the game itself, line 2295.
- Culvert open item: `VISION.md:1052`, `swarm-36.1/detail-REPORT.md:79`.
- The only new lettering is "Z + J". The maze sign and the billboard posters are the game's own, reused. No names on gravestones.

## Mine (looks and placement, no canon behind them)
Giant tap and hose; Standpipe feed pipe and valve; lane ropes, kickboards, goggles, small rings; blocky trees and squares; culvert look and rails; tree species, groves, meadows, path routes, cypress avenue; windmill look; barn's road side, cupola and vane; billboard backs, struts, lamps; Dome rim, ribs, rock face, plank rack, material pile, cable drum, cones; cemetery gate piers, urns, ivy; coast rocks and driftwood.

## Numbers (960x540, medium preset, whole frame; draw calls / triangles)
| camera | before | after | change |
|---|---|---|---|
| road1 | 143 / 179,791 | 150 / 198,799 | +7 / +19.0k |
| **road2** | 93 / 106,149 | 107 / 130,394 | **+14** / +24.2k |
| road3 | 56 / 76,950 | 63 / 87,904 | +7 / +11.0k |
| cemroad | 248 / 212,561 | 163 / 229,899 | -85 / +17.3k |
| walk | 179 / 201,199 | 163 / 221,968 | -16 / +20.8k |
| cemgate | 260 / 176,655 | 145 / 188,563 | -115 / +11.9k |
| cemin | 146 / 157,159 | 87 / 175,012 | -59 / +17.9k |
| farm | 179 / 133,081 | 136 / 158,126 | -43 / +25.0k |
| **maze** | 94 / 106,779 | 105 / 127,160 | **+11** / +20.4k |
| glitch | 77 / 91,886 | 85 / 114,275 | +8 / +22.4k |
| lost | 45 / 96,410 | 54 / 111,928 | +9 / +15.5k |
| stand | 58 / 104,004 | 66 / 116,671 | +8 / +12.7k |
| **creekN** | 36 / 85,896 | 47 / 109,701 | **+11** / +23.8k |
| creekbay | 68 / 116,040 | 78 / 122,437 | +10 / +6.4k |
| creekS | 75 / 117,998 | 85 / 128,100 | +10 / +10.1k |
| roadcul | 171 / 144,356 | 181 / 155,442 | +10 / +11.1k |
| **woodsW** | 124 / 128,367 | 103 / 160,751 | -21 / **+32.4k** |

**Over budget:** calls at road2 (by 4), maze (by 1) and creekN (by 1); triangles at woodsW (by 7.4k) and farm (by 45). These totals include the restored crowns and the regrouped trees, and drift a little with who is walking about.
Hiding only my own pieces, the most seen on this cell layout was 11 calls (farm, cemin) and 30.1k triangles (farm); measured one small path edit before the frozen build, at 7 cameras.
The ground mask is one 512x300 texture, over the 256 px guideline.

## Checks on the frozen build
- Loads and plays with no page errors at all 25 final cameras.
- Regression against `reg_base`: drive, reach, errp, roadprops, world2, mob3 identical. audit: one coin's ground reads 11.1 instead of 11.2. life2: head counts vary, as expected. lay: only NPCs a few cm along, and the collider count, 1907 to 2194.
- Probe of my area: bills, tokens, crates, flyers, receipts, spawns, marks, houses, roads and ground heights unchanged. No new solid within 5.6 of a road centre line.
- Twelve footpath routes checked against the collider list: clear, except the glitch path passes an existing breakable crate. This was a calculation, not a played walk.
- The flyer at (-156, -305.8) now stands against the culvert's end wall. By distance it can still be collected from the road side.

## Not tested
- LITE (phone) mode ran clean at 4 cameras, but on a slightly earlier build (different mesh grouping, two path edits), not the frozen one. No LITE before/after numbers.
- Frame rate on a real device; high, near and far presets; night; missions; title and cutscene cameras over this area.
- Actually walking, by input, over the planks or through the gate.
- Small things (stones, railings, bales, ropes, culverts) appear at about 64 m without a fade. I did not look for popping in motion.
- The coast rocks and driftwood: built, but not seen in a picture of the final build.

## Left
Fade for the near tier; a last trim at the over-budget cameras; back-road verges south of z=-312 keep their mowing stripes.
