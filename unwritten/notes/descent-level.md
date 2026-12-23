# The Descent: the ground (level part)

What the first level stands on: the Makers' stair from the head of Kolu's Way to its foot, and the ground of the
Second Stratum's first stretch below it. Built to `src/descent/plan.js`; code in `src/descent/level.js`,
`src/descent/level/` (ground, scenery, extent), the stair in `src/world/firstStratum.js`.

## The stair (Meru-Tann)

- **All of it is walkable now.** Ninety-six treads, one stone each, from the landing at the lip to the low country.
  The First Stratum still ends at the top step; the stair is the way into the Second.
- **The fallen stretch.** Half way down (tread 48) six treads have gone, the whole width of the causeway, and its
  top is broken off ragged several courses down; both parapets went with them. The way goes round on the north
  flank: a landing built out at tread 48's height, a tower of laid stone standing on the low country under it,
  then a rougher flight of six (shorter treads, less dressed, a kerb along its open side) down to tread 55, which
  is widened north to take it back in. The landing is the one place on the way down to stop: a low wall round its
  open sides, part fallen; the stair head far up behind, the stair's foot and its rest below ahead.
  *Who laid the way round is not said.* (The Ouren went down this stair every spring to trade songs; the rougher
  work fits them, but nothing says so.)
- **Parapets.** Low, worn down further the lower they go, gaps where stretches fell (blocks tumbled on the
  treads, which he walks round). He cannot leave the causeway: the parapets are walls, and the bounds hold
  where they have fallen.

## The foot, and the loop

The ground at the stair's foot is a mass of eroded beds sloping down off the escarpment's foot; the walked ways
are floors cut into it, the banks between them steeper than he can climb and stepped in ledges.

- **The foot of the stair** (`REST`): a level floor at the last tread, banked in on all sides but the stair (west),
  the way out east and the slab's gap (north). The rest area is built on it by the rest part.
- **The way out east** follows the Makers' old road a little way: a few of its laid flags still lie on the floor,
  then nothing; the wash has cut it. (From the lip the road used to show going all the way; it now shows only
  where it comes out from under this ground, by Ahn-Meru.)
- **The dry wash**: the floor dips between banks, sand drifted against their toes.
- **The rise and the fallen domes**: a row of five low domes on the rise's north side, three of them fallen in to
  a ragged ring with the shell in heaps; two still whole. Like Ahn-Meru's ring, smaller, and nothing says whose.
- **The bend** at the rise's foot, under the ridge that hides most of Ahn-Meru (its broken spire stands over it).
- **The narrows**: tall banks either side, one way in.
- **The round** (`ARENA`): a level floor walled in by the tallest banks, one way in (the narrows) and one way on
  (the low cut west). The hard fight is the life part's.
- **The cut home**: low, between banks, up to the slab.

## The slab (the shortcut)

A slab of dressed stone stands in a short passage through a steep shoulder of the bank, in the rest area's north
side, between two posts and under a lintel flared like the Low Gate's. From the cut side it stands held up on two
masons' wedges driven in under its outer foot. *Knock out the wedges*: two hard knocks as they come out and
tumble, a grind in the slot, then it drops all at once into its slot, level with the floor, with a heavy thud and
dust blown out both sides. It stays down for good (the progress flag `descentDoor`).
From the rest area: *Push the slab*: it does not move ("Something holds it on the far side").
*Canon:* the Makers shut ways with dressed stone and wedges (the same wedges the shims are made from, woken up
the Way); these ones never woke. Not said aloud.

## The escarpment

The face the First Stratum stands on, behind the stair's foot: from the bottom of the valley's own ground down
to the low country, flaring into talus at its foot, and beyond the ends of the Way's ground all the way up to the
plateau, north round toward the edge of the lowlands and away south. Big blocks fallen from it lie out on the
low country either side of the causeway.

## Ahn-Meru

Still where it stands (x 300, z 36), seen and never reached: the level's ground stops short of it (`extent.js`
AHN), its ring of domes is drawn in a little tighter than before (radius 26 to 34 in place of 34 to 46) so its west
domes stand clear of the level, and a ridge between the bend and the ring hides all but the spire from inside.

*Since Ahn-Meru's level (notes/meru-level.md):* a cleft goes through that ridge off the bend, the way in to it. Its
first stretch (bend, mouth, `cleft`) is this level's ground: `ground.js` cuts it with Ahn-Meru's own function
(`meru/level/cleft.js`, its walls kept clear of this level's floors) and its bounds take it in (`CLEFT_SEGS`, apart
from `SEGS`, so nothing else here moves). Within AHN.cut of the spire the ground is Ahn-Meru's now: the skirt of
this level's mesh is left off the edges in there (`scenery.js`), and Ahn-Meru draws its ring and spire itself.

## Places

The Fallen Stretch (the mid landing), The Foot of the Stair ("where the Second Stratum begins"), The Fallen Domes,
The Round. The sandbox can go to the Fallen Stretch, the Foot of the Stair and the Round.

## The detail pass (`detail.js`, `detail/kit.js`, `level/scenery.js`)

- **Floors.** Every walked floor's layer coordinate is slid into the pale beds (`floorCoord`), and the beds of the banks
  beside it slide with it, so the beds stay level and no dark thin one comes up through a floor as a blot. The same in
  Ahn-Meru and the Clay Pits, each with its own beds. The column repeats every 96 m, and `calm` slides to
  the nearest repeat. The heights are untouched.
- **The dome row** is built as shells of laid courses: a low arched door each, a footing, a ring left open at the top,
  upright joints between the blocks. The fallen ones stand to a ragged course and lie in curved plates. Same places,
  same colliders.
- **Fallen blocks** are one pale bed each, corners gone, set into the ground with sand gone in against them.
- **Sand runs** down the banks of the narrows (`sandRuns`), more in a gust, a sheet of it when he lands hard or runs by.
- **Three small things:** a line of pebbles on the mid landing's wall (`descent-pebbles`); jar seats inside the second
  dome, seen through its door (`descent-seats`); a counted stone at the mouth of the round (`descent-count`).
- **After the Striker:** its last note shakes the sand of the round's floor into figures, out from the middle. They stay,
  and tremble when he lands or strikes there, and the floor gives the note back very low.
- **Shared shapes** for the three older levels are in `detail/kit.js`: soft drifts, mounds, shells, plates, blocks, marks,
  small things merged into one mesh, falling sand.
- **Canon added:** the pebbles are river pebbles, twenty-three, the count of the beads over the fire, and the dust is
  thinner on each than on the one before. Someone counted the Striker's blows on a stone. Neither says who.
