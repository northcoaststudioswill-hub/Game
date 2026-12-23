# The Clay Pits: the ground (level part)

What the third level stands on: Ahn-Meru's road east, walked now, out to where it comes out of the sand on the lip of
the pit; a flight down to the pit-head; the pit itself, cut down in benches ring inside ring to a floor with water
standing on it; the stair home up a rib of clay, shut at its foot; the old workings round the rim; the road on round
the north side, seen and not walked. Built to `src/pits/plan.js`; code in `src/pits/level.js` and `src/pits/level/`
(extent, field, ground, scenery, door), and Ahn-Meru's road in `src/meru/level/roadeast.js`.

## The way in: Ahn-Meru's road east

- **Opened.** The road east off the spire floor (`ROAD_EAST`, Ahn-Meru's) is walked now, inside Ahn-Meru's bounds,
  from the spire floor's edge to its end at (364.9, 36.8). Sand has drifted over it: a bank of it rises over the first
  nine metres and thins again toward the end, every step under 0.5. Nothing of this part shuts it: the way stays open
  from Ahn-Meru's side, and anything across it (the Setter's kiln boxes) is the life part's.
- **The seam.** Ahn-Meru's ground eases into this level's over x 358.6 to 361.6, and this level's table takes Ahn-Meru's
  own samples where the two overlap (x 358 to 362.2): the two meshes meet with no seam (the samples agree to 1e-13).
- **The sand road.** From the road's end (`J`, the head of the flight) the road goes on half lost under sand, down a
  flight of eleven broad treads cut in it (`FLIGHT`), to the pit-head. From the top of the flight the whole pit opens
  below: the mass of beds on the left stops short of the road's end so nothing stands between him and it. The first
  time: a toast and the act card (the flag `pitsReached`).

## The pit

- **The pit-head** (`REST`): level ground on the west rim, walked within `REST.r`, standing out into the pit on a
  bulge of the rim (out to 8.7 m from its middle), its own face dropping sheer to bench 1 in front of it.
- **The benches.** Three level rings and the floor, each face between them sheer and worked, about 4 m: rows of
  tool marks, the scars of the cut in level courses, scoops where blocks came out, the clay in its beds, pale, red and
  grey. Each face stands in front of the step in the ground, and its cap runs back over the edge of the bench above, so
  no ground shows in front of a face or in its scars. Along each bench's open edge a spoil bank, knee to waist high,
  keeps him off the drop: the benches are walked round, not dropped down, and no face can be climbed (no ledge
  anywhere in the pit; the test offers 0 of 6000).
- **The ramps** (`ramp1` to `ramp4`): cut down the faces in the direction of the spiral, each a slope he walks (no
  step over 0.25), with a low lip of clay along its open side and a sheer head end. The spiral: off the pit-head's
  flank onto ramp 1, round bench 1, ramp 2, round bench 2, ramp 3, bench 3, ramp 4 to the floor, the one way in to the
  fight.
- **The floor**: level at `FLOOR.y`, wet clay round its edge, out to about 16.5 m from `P` (the face of bench 3 at
  17.7). Water stands over its east half (`POOL`): a shallow sheet, dark and glossy, his feet in it, rings round them
  when he wades.
- **The old workings.** Abandoned dig faces in the rim, spoil heaps along it, the wreck of a trackway fallen down the
  benches on the south side (+z), blocks cut and left where they were cut. *Who cut them, and when they stopped, is not said.*
- **The far side.** The road comes back out on the north side (-z, as the plan has it) and goes on east toward the low country (`WAY_ON`), its
  flags and posts and a few glassy prints in it: seen from the pit, not walked. Beyond the table the low country sinks
  to its own level with no hollow or crack at the edge.

## The stair home (the shortcut)

A straight stair at bearing 2.92 from the floor's west edge up to the pit-head's east side: 35 treads, each a rise of
0.50 and a run of 0.63, cut in a rib of clay left standing through the benches, walled each side, a parapet over the
treads. From the pit-head he can see all the way down it to its foot.

- **Its foot is shut by a sluice board**: a heavy plank dropped into a slot between two posts under a beam, held up in
  it by a peg driven through the posts on the floor's side.
- *Knock out the peg* (from the floor): the peg goes, the board drops into its slot in a burst of mud and stays down
  (the flag `pitsStair`; "The way back" a moment after).
- *Push the board* (from the stair): "Set fast": it does not move. A running jump down the stair does not clear it.
- *Canon:* pegged from the floor's side, by someone who meant the stair to be gone down and not come up. Who, is not
  said.

## Places

The Clay Pits (the Ouren name *Ahn-Rhu, where the long voice comes up*), The Pit-Head, The Cut Stair, The Benches,
The Pit Floor. The sandbox can go to the pit-head, bench 2 and the pit floor.

## How it is built

- `level/extent.js`: the table (on Ahn-Meru's 0.6 m grid, x 358 to 470.2, z -12.4 to 96.8, the same diagonal parity),
  for `distant.js`.
- `level/field.js` (no THREE): the pit's shape: the faces, the steps behind them, the banks, the ramps' and the stair's
  walked surfaces, the pit-head, the sand road, the heaps, the road on.
- `level/ground.js` (no THREE): the height table, `groundAt` (the table), `walkAt` (the table or the ramps' and the
  stair's own surfaces, whichever is higher: they are not in the table, so it never smears them), the walked network
  (`WALK_IN`, `WALK_LOOP`, `WALK_STAIR`), the bounds (a signed-distance grid: the flight, the pit-head, each bench short
  of its bank, the ramps, the floor, the stair's corridor), `inPits`, `clampPits`, `unionBounds`, `floorAt`.
- `level/scenery.js`: the ground (fine within 40 m of the pit and along the road in, coarse elsewhere, a skirt at the
  table's edge), the faces, ramps, rib and treads as worked cuts, the flight, the trackway, the cut blocks, the road on.
  Big shapes twice (near and far); the small things only within 78 m.
- `level/door.js`: the board, its posts, beam, sill and peg, their colliders.
- Collision: the terrain is `walkAt` here (chained after Ahn-Meru's), the treads a stepped box, the rib's sides boxes
  (not walkable, not climbable), the board and frame boxes. The bounds are the Descent's, Ahn-Meru's (with its road
  east) and this level's as one.
- `world/distant.js`: the far low country holes for this table (its edges snapped to the table's and sunk 0.6) and
  carries the far road on east from the road on; `world/layout.js`: `getEastBounds()`, and the fall height east of
  x 356 below the pit.

## Costs (headless, numbers in the part's report)

Near (the pit, from Ahn-Meru's road at x 350 on, within 110 m of `P`): 11 draws, about 150 000 triangles (the ground
50 000, the faces 57 000, the ramps, rib, treads and flight 21 000, the small things 12 000 within 78 m). Far (Ahn-Meru
and the road west of x 350): 2 draws, 31 000. Update: 0.64 µs a frame. The collision ground: 0.35 µs a call; the
bounds 0.18 µs inside, 3 µs sliding along an edge. Building it: about 0.6 s.

## For the merge

- **Hooks** (`pits/level.js`): `groundAt(x, z)` (the table: not the ramps or the stair), `walkAt(x, z)` (what he
  stands on: use this, or `C.terrain`, for anything that walks), `inPits(x, z)` (true from the sand road on),
  `floorAt(x, z)` ({ d, y, kind: 'road' | 'rest' | 'ramp' | 'bench' | 'floor' | 'stair', level }), `levelAt`, `inPool`;
  `level.doorOpen`, `level.openDoor()` (once; false the second time); `DOOR_FLAG` ('pitsStair'), `REACHED_FLAG`
  ('pitsReached'); `WALK_IN`, `WALK_LOOP`, `WALK_STAIR`.
- **The rest part:** the pit-head is level at `REST.y` (within 2 cm) within `REST.r`, but where the stair's head and
  the flight's foot come into it; the bounds hold him inside about 6.35 m of `REST` but for the ways off it, and the
  ground beyond, to the bulge's face at 8.7, is not walked. Keep clear: the flight's foot, arriving at the disc's
  north-west (-x, -z) from the sand road; the way off at its south-east (+x, +z), round the end of the stair's parapet
  on that side to the head of ramp 1 (`RAMP1_TURN`, `RAMP1_HEAD`); the stair's head, cut 3 m into the disc's east
  edge (along the stair from 34.2 to 35.7 m from `P`, 1.9 m either side of its line, its parapets low there).
- **The life part:** the floor is level at `FLOOR.y` (within 2 cm) out to 12 m from `P` and walked out to about 16.5;
  the pool covers its east half. Ramp 4 comes down onto it from bench 3 at bearing -0.95. The stair's foot and its
  board stand at its west edge (bearing 2.92, 13.2 m out): `openDoor()` may be held back while the fight is on. Any
  gate across Ahn-Meru's road east (the kiln boxes) is yours: the road is walked from the spire floor's edge at x 345
  or so to `J`, 2.4 m wide.
- **Plan anchors not met as written:** `sand-road` is at -71.4 (the flight takes the road down to the pit-head's level
  there), not -69.2; `rest-west` is inside the disc at `REST.y`; `rest-east` lies on ramp 1, at about -71.9, not -72.6;
  the ramps' feet (`ramp1-foot` and the rest, at 0.5 m out from the face below) fall on the cap of that face, which
  is not walked: each ramp lands about 2 m further out, on the bench; the ramps are 2.3 m wide, not the plan's widths.
  `road-east-end` is at -65.97 (Ahn-Meru's road's end, sand over it), not -66.4.
- **Touched outside `pits/`:** `meru/level/ground.js` (the road walked, its seam, its bounds), `meru/level/roadeast.js`
  (new), `meru/level/scenery.js` and `meru/level.js` (its ground stops at x 358, its near mesh hands over at 354-357),
  `world/layout.js`, `world/distant.js`, `world/places.js`, `ui/menu.js` and `main.js` (sandbox places).
- **Found, not changed:** a running jump up the stair or the flight dips the player a few centimetres under the treads
  for a frame before he rises onto them (the controller's own: the Makers' stair in the Descent does the same, 0.39).
  Ahn-Meru's own walk with the arena not won fails its three shortcut runs: the Setter stands across the way west
  then, the same on the game before this part.
- WORLD.md does not have the Clay Pits' places yet.

## The detail pass (`detail.js`, `level/scenery.js`)

- **Floors:** each level lies in one clean pale bed (`CLEAN`, `floorCoord`); the pit's floor is darker, wet.
- **The crest** where the way in comes out over the pit is a lip of tipped clay, a finer mesh over the table's cells
  (`crestLip`), lumpy off the walked way and a centimetre or two thick on it. Drawn only; the heights are untouched.
- **Clods** along the spoil banks and crumbled at the faces' feet (`clods`).
- **The pool** holds the faces round it: each ring the reflected line of sight meets, its beds in bands (`buildPool`).
- **The way in's bed.** From x 348 the road, the crest, the rim and the pit-head all lie in the one pale bed (38.4 to 39.05 in
  the master column), Ahn-Meru's side and this one's: between two different pale beds the way crossed a flat yellow one.
  The runners' grooves and clay spilt off the loads lie along it, and a load that never left (`detail.js` `_wayIn`).
- **The skidway:** two grooves down the middle of every bench and ramp, sleepers across the ramps, a snubbing post at each
  ramp's head. On bench 2 a loaded sledge, its rope made off for a short stop (`pits-sledge`, with a collider against
  the face, clear of the way).
- **The lengths:** a scored line every 4.7 m of face and beside it the mark of whoever dug that length: a thumb, two
  strokes, or three dots (`pits-marks`). All three round the rim's face, fewer down each face, one only on the last.
- **The seeps:** wet down the faces of bench 3 and the floor; one drips from a spout into a full bowl (`pits-seep`).
- **The mill's track** is worn in the floor in a spiral. **Crumbs** come off the face when he lands hard under it.
- **After the mill:** the water clears, and at the middle of the floor under it is a peg, driven flush, a cross in its
  head (`pits-peg`). A hand on it swings every bob on every face, and they knock and hang true.
- **Canon added:** three people dug the pit's faces, by their marks; fewer lower down; one at the last. The pit was set
  out from one peg. The sledge's rope is tied as you tie it when you are coming straight back.
