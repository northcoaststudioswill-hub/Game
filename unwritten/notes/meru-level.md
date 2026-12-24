# Ahn-Meru: the ground (level part)

What the second level stands on: the cleft in from the Descent's bend, the hollow's floor, the ring of chamber-domes,
the broken spire and its fallen top, the spire floor, and Brann's door. Built to `src/meru/plan.js`; code in
`src/meru/level.js` and `src/meru/level/` (cleft, ground, scenery, door, extent).

## The way in: the cleft

- **From the bend.** At the Descent's bend, where the loop turns south for the narrows, a dark gap opens in the
  ridge that hid Ahn-Meru: a cleft, its walls ten metres and more of bedded rock, sheer, a block fallen from the ridge
  wedged between them far over his head. From the bend a sliver of the broken spire shows through it.
- **Rough steps.** It goes down in twelve steps between the mouth and the foot, each under half a metre (0.45), the
  treads uneven, a worn stone set at the nose of most of them. Cut, not laid: nothing like the Makers' stair.
- **Where the road comes out.** At its foot the cleft opens out and the Makers' old road comes out from under the
  ground: a few of its flags still laid, then nothing. On round the outside of the caved dome to its west side.
- *Whose steps they are is not said.* (Kolu came down this way every spring; the rougher work fits the Ouren, as the
  way round the stair's fallen stretch does. Nothing says so.)
- The first stretch (bend, mouth, `cleft`) is the Descent's ground; from `cleft` on it is Ahn-Meru's. Both cut it with
  one function (`level/cleft.js`), and where the two tables meet they hold the same samples (the Descent's), so
  there is no seam: the two meshes share their edge and the collision ground steps by under 1.5 cm across it.

## The hollow

A mass of eroded beds round a ring of nine chamber-domes, the walked ways floors cut into it (banks steeper than he
can walk, stepped in ledges, sand at their toes), as in the Descent. The domes stand on pads at the hollow's own floor,
so the whole of each shows; the gaps between them are banked up with beds and fallen shell, so the ring is closed.
The outer banks, beyond the loop, are the tallest. Toward the edge of its ground the mass sinks to the low country.

- **Brann's dome** (ring dome 4, `REST`): caved in. Its shell has fallen round it in heaps; what stands is a ragged
  ring of wall two to four metres high, open to the west (the way in) and toward the loop, and in its east side a
  round-headed doorway shut with brick (Brann's door). Its floor is level and bare within `REST.r`: the rest part
  builds everything in it.
- **The loop** goes out of the dome and round outside the ring (round the outer side of domes 3 and 2), then in
  through caved dome 1: in at one side, over its shell heaped across the floor, out at the other. Along the fallen
  top's side to its tip, where the shell of dome 1 lies heaped against it: up the heap onto the top.
- **The fallen spire** (`FALLEN`): the spire's top, lying out from the ring between domes 0 and 1, sunk a third of its
  depth into the ground. Its crest is walked (`TOP_WALK`): a narrow ridge, broken stuff lying along its edges, rising
  from the tip toward the broken end, which stands over the spire floor, nearly six metres up.
- **The drop.** Off the broken end onto the spire floor. There is no way back up: a jump reaches 1.25 m, the
  waveform 2.24, nothing there is a ledge to pull up by, and the top's body is a wall to anything below its crest.
  A few pieces of the broken end lie on the spire floor where they came down.
- **The spire** (`SPIRE`): standing, flared at its foot, broken off at 58 m (the beds of its foot flare out into the
  floor), the collar part way up that the far view always showed.
- **The spire floor** (`ARENA`): a level ring round the spire's foot, level a little past `rOut`, closed in by the
  domes and the banked shell between them. One way in (the drop), one way out (west, up a short cut to the door).
- **The way on.** Between domes 8 and 0 the Makers' road goes out east toward the rows still asleep down the valley,
  drifted full of sand: a flag or two showing, three marker posts leaning, half buried. Seen, not walked. Beyond the
  level's ground the far view carries the road on (`distant.js`).
- *Canon:* the domes are the Ouren's fired chambers; the caved ones are broken shell, sherds, never anything else.
  What caved them is not said. The road east goes on, drifted with sand, to the Clay Pits.

## Brann's door (the shortcut)

The dome's east doorway: dressed jambs, an arch ring, the shell's wall over it, a worn sill. It is shut with a wall
of kiln brick laid dry, course on course to the arch, and mudded smooth on the spire floor's side, all but one brick
that stands proud of the mud.

- *Pull the key brick* (from the spire floor's side): it drags out of its bed and comes free; the wall above it
  slumps and falls in on the dome's floor, course on course, in a heap he walks over (two low ramps of brick across
  the threshold, under half a metre). Dust out of the doorway. It stays open (the progress flag `meruDoor`).
- *Push the bricks* (from inside the dome): it does not give ("Something bears against it from the far side").
- *Canon:* dry-laid, mudded on the outside: shut from outside, by someone who meant to come back the other way. Who,
  is not said.

## Places

Ahn-Meru ("the lower hollow, where nothing makes a sound"), The Cleft, The Potter's Dome, The Fallen Spire, The Spire Floor. The
first time he comes out of the cleft into the hollow: a toast and a card (the flag `meruReached`). The sandbox can go
to the Cleft, Brann's Dome and the Spire Floor.

## How it is built

- `level/ground.js` (no THREE): the walked network (plan anchors, two bends added round domes 3 and 2, a node where the
  cut leaves the spire floor), the height field and its 0.6 m table on the Descent's grid, `groundAt`, the fallen top's
  surface `topAt`, `walkAt` (the higher of the two), the bounds (`clampMeru`, `inMeru`, `unionBounds`).
- `level/cleft.js` (no THREE): the cleft, shared with the Descent's ground.
- `level/scenery.js`: the ground mesh (fine near, every fourth sample far), the spire, the domes, the caved walls, the
  fallen top, sherds, the cleft's stones, the road's flags. Big shapes twice: near (from the bend on, within 80 m of
  the spire) and far (fewer rows and sides); the small things only within 70 m.
- `level/door.js`: Brann's door, its frame, 354 bricks in one instanced mesh, the mud.
- `level/extent.js`: the two levels' tables, for `distant.js`, which no longer draws the spire, its top or the ring,
  keeps the far road outside both levels' ground and carries it on east, and sinks the low country under Ahn-Meru's
  ground, the deeper the further in, so its far mesh never shows through and no hollow opens at the edge.
- Collision: the terrain is `walkAt` where Ahn-Meru answers (`groundHere`: where it owns the ground, and its table's
  corner north-west of the ring no Descent ground covers), else the ground before it. Colliders: the spire, the whole
  domes, the caved walls, the fallen top's body (below its crest, not walkable, not climbable), the door, the cleft's
  step stones (walkable, not climbable), the end pieces on the spire floor. The bounds are the Descent's walked
  network and Ahn-Meru's as one.

## Costs (headless, numbers in the part's report)

Near (within 80 m of the spire, from the Descent's bend on): 8 draws, about 123 000 triangles (the ground 59 000, the
spire, domes, walls and fallen top 35 500, the small things 20 000 of them within 70 m, the door 4 000 and 354 bricks in
one instanced draw). Far: 2 draws, 11 000. Update: under a tenth of a microsecond a frame (about 140 µs while the door
is falling, for a second and a half). The collision ground: 0.05 µs a call here, 0.1 on the fallen top. Building it:
about a third of a second (the table 0.2 s).

## For the merge

- **Hooks** (`meru/level.js`): `groundAt(x, z)`, `walkAt(x, z)`, `topAt(x, z)`, `inMeru(x, z)`, `floorAt(x, z)`;
  `level.doorOpen`, `level.openDoor()` (once; false the second time); `DOOR_FLAG` ('meruDoor'), `REACHED_FLAG`
  ('meruReached'). `index.js` hands life `C.terrain` as its ground, which is `walkAt` here.
- **The rest part:** the floor is level at `REST.y` within `REST.r`; the dome's wall stands from `REST.r + 0.35` out,
  open west, toward the loop (+z) and at the east door. When the door falls its bricks lie inside the dome, in front
  of the east doorway: about 2 m in from it and 1.3 m either side of its middle (the heap's ramps, `door.js`
  heapRamps). Keep that strip clear.
- **The life part:** the spire floor is level at `ARENA.y` from the spire's foot (collider radius 9.0) to `rOut + 0.8`;
  the bounds hold him between 9.68 and 19.97 from the spire. `arena-west` lies on the floor itself, so it is at
  `ARENA.y` (not plan.js's -63.6): the cut up to the door starts at the floor's edge (`NODES.awEdge`). He lands from the
  drop round (308.5, 42.5); three low pieces of the broken end lie near there (walkable, 0.22 high). Holding the way
  west shut until the fight is won is yours (a collider across the cut, say, between `awEdge` and `doorOut`).
- **The plan's "north"** in this level (rest-north, "in at its north side"): those points lie toward +z, which by the
  world's axes is south. Built to the coordinates; nothing shown to the player says north or south.
- **The Descent:** its ground cuts the cleft's first stretch and its bounds take it in (`CLEFT_SEGS`); its mesh's skirt
  is left off its edges within AHN.cut. Its table, blocks and walks are otherwise unchanged (checked sample by sample).
  Found, not changed: the round's ring posts (descent/life, 'striker-ring') are climbable and stand at the bounds'
  edge, so a climb onto one ends a moment outside the bounds before they pull him back, and a step onto one is 0.54.
- WORLD.md does not have Ahn-Meru's places yet.

## The detail pass (`detail.js`, `level/scenery.js`)

- **Whole domes** are shells laid in courses on a footing, with a ring at the top and two low arched doors (out, and in
  toward the spire), each filled with sand most of the way up. Colliders as they were: no door can be gone into.
- **Caved walls** stand block by block to a ragged top; the wall beside Brann's door is left exactly as high as it was.
- **Sherds** are curved plates of shell, their courses showing in the break. Sand lies against the domes and the spire.
- **Floors:** as in the Descent (`floorCoord`; notes/descent-level.md).
- **The cleft:** a line worn by hands at hip height down both walls, less deep on the side for coming back (`meru-hand`).
- **Dome 1:** eleven pieces of its shell laid out in the curve they stood in, numbered in strokes, room for the twelfth
  (`meru-laid`). He walks in and stops, and the dome gives him back his last steps from its far wall, late.
- **The outer loop:** a yoke set down over two baskets of red clay gone hard (`meru-yoke`).
- **The spire floor** carries the prints of the Setter's three feet, round and round. **The fallen top's** bands sound
  under him, rising toward the tip; the turquoise ones ring longer.
- **After the Setter:** at night the rows it set hold a low heat that comes and goes along them, and the cones go to it.
- **Canon added:** someone was mending dome 1, with red clay carried from the Clay Pits (the sledge there, notes/pits-
  level.md). Not said who, nor why they stopped. The hand line: not said whose hands.
