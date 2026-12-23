# The Low Country: the Drowned Town

`src/low/sites/town.js` and `src/low/sites/town/`. To be folded into WORLD.md at the merge.

### What it is

A town of the Makers', stepped down a bowl in four terraces to a round court, under a lake. Full, it is a still
lake with roofs, a bell tower and the head of the sluice works standing out of it. A spring above the rim feeds a
gutter that ran round the town to the works; its boards are set to spill, so nothing reaches the works, the gate
stays down and the lake stays up.

What is left in it says how they lived (hearths, wash-places, shelves, jars to be filled, a child's row of tiny
pots) and nothing else. Never said: why it was left, when, or whether the lake was meant. Nobody named, no Ouren.

### How it plays

- **In by the road** from the north-west to the rim. A street goes down into the water. He can wade to about his
  waist (`WADE` 1.02 m) and no further; there is no swimming. Put down in the deep, he is taken to the spring.
- **The gutter.** Three boards round the rim, each moved across by hand. The water runs on to the next, and at last
  along the causeway to the trough at the works. The peg will not draw until the trough is full: its weight lifts the
  gate.
- **The lake goes**, over 33 s, from -76.2 to -86.4. Water runs off the walls, the streets come up dark and dry
  slowly. Sets `FLAGS.sluice`. If he leaves while it is falling, it is down when he comes back.
- **The town.** Two streets, a lower ring and the court, joined by stairs on both sides. The tower can be climbed
  outside, and its bell struck.
- **The rest** is a cup at the spring (`RESTS.town`).

### The keeper of the gates

The Makers' lifting frame: two posts and a beam with a slab between them, wound up on a toothed bar. They walked it
from gate to gate. It is still keeping the water in. Its front is thick; its back is open.

| It does | He sees | He can |
| --- | --- | --- |
| Drop | the slab ticks up, stops, the pawl cracks | step aside, or run under it to its back; on a block it wedges longer |
| Swing | it leans on one foot, the other lifts | dodge, stand in close, or strike the post as it comes: it reels |
| Surge | from far off, the slab goes into the water | jump the bank of water, or be on or behind a block |
| Shuts the gate | at half, it walks to the works | he wades; knock out the stop by the mouth, and the water drags it down the court, open |

The stairs are never shut. Up on the street he is left alone and it mends a little. Resting or coming apart sets it back
whole. Beaten, it walks into the works' mouth, sets its feet in the two holes there and lets its own slab down. It
stays. Sets `FLAGS.town`. The fight can be started only once the lake is down.

### The detail pass

New canon, all of it things and what they do:

- **The weights.** Clay rings from casting nets, sixteen to a net. There is no net, and they still throw themselves: out in
  a circle, down together, drawn in. One set works the upper street and comes to where he wades; one is out over the middle.
  When the lake goes one lies in the wash-place and one on the court's floor. After the keeper is at rest it throws
  again, each night, over what water is left. They are tools. They do nothing to him.
- **The halved house** (second terrace): a wall built down the middle, a hearth each side; later the middle of the wall
  taken out, and the gap's edges worn round. It does not say who fell out, or that anybody did.
- **The little town** (the far rim, past the works): a model of the place cut from one stone, worn with handling.
- **The stone before the oven**: stand still in its hollow. "Your feet fit it."
- Five roofs have lost their top courses. Cords hang between houses. Silt lies in the dead corners.

Before the lake goes, weed stands in it and moves. As the level passes, it comes down: off the copings it hangs, on the
ground it lies combed toward the works, then dries to straw. After the keeper is at rest cup-reeds come up out of the silt over
four minutes (up already when he comes back), and from evening the bell sounds in the strongest gusts.

- `silt.js` banks and fallen stones, merged into the ground. `weed.js` one mesh, all of it moved on the graphics card from the
  lake's level. `net.js` the weights, one instanced mesh.
- **The eye.** House walls no longer stop the camera; terrace walls do. What stands between the eye and him is thinned a dot
  at a time (`mats.js` CUT), only on the quarter of the town he is in (`town.js` `_way`). The keeper is thinned right before the eye.
- **The keeper's strokes** show in the water first, where they will land, at the true size (`lake.js` `mark`, `keeper.js`
  `_marks`). Its lean, its slab and the weed and rope ends on it go past and settle. No number in `keeperConfig.js` changed.

### How it is built

- `shape.js` where everything stands, and the ground's height: pure, no THREE; the land patch reads it.
- `mason.js` courses, walls, blocks. `build.js` the fabric. `things.js` what was left. `far.js` it all from far off.
- `mats.js` stone that knows the water's level: green under it, dark and wet above it, drying after.
- `lake.js` the surface, the sheets off the walls, and how far in he may go. `works.js` boards, trough, peg, gate.
- `keeper.js`, `keeperConfig.js` (its numbers), `foe.js` (how it meets the game's combat).
- While built, it wraps `collision.bounds` (the lake's limit), `collision.limitSlope` (steps in the ground are
  hidden in walls that have their own colliders) and `contact.isWet`. Each passes everything else through.
- Kept: `unwritten.low.town` (the boards), `unwritten.low.town.seen`, and the two flags.

### What it costs

Measured in headless Chromium on this machine, after the merge with the Rows, the rock, the Blank and the Way-House.

- Near: about 142,000 triangles over 30 meshes, 24 shown at once (before the detail pass 110,308 and 28).
- Far: 3 meshes, 1,986 triangles. One point light, at the spring. 401 colliders.
- `update()` 0.01 to 0.03 ms. `build()` about 315 ms in 133 pieces on a busy machine; the longest, the big merges, 10 to 22 ms.
  Before the detail pass, measured the same way: 208 ms in 114 pieces, one of 22 and the rest under 9.
- The land fills every patch in one go the first time (`land.js`); this patch is about 30,000 samples of that.

`tools/checks/low-town.mjs` walks it all and fights the fight.
