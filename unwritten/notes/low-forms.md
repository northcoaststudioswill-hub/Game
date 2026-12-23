## The land between the places (the Low Country)

*Code: `src/low/forms.js` (what there is, streaming), `src/low/forms/plan.js` (where everything stands, by hand),
`ground.js` (the dry bed and the brow cut into the land), `rock.js` (faces, masses, boulders), `marks.js` (the big
rock), `wash.js` (the bed's walls, the falls, the pan), `rim.js` (the edge), `finds.js` (the ten small things). Check:
`tools/checks/low-forms.mjs`.*

### What it is

The roads cross open country, and the country is rock: the same beds everywhere, so a red one he passes in the wash is
the red one under the arch. Water shaped it, and has mostly gone. The Makers walked over it for a long time, and left
small things off the roads.

The big rock, in the order he is likely to meet it. From each there is another in sight.

- **The arch** (546, 21) stands over the long road, ten metres clear: the first thing he walks to, and through.
- **The fins** (590, -46): six leaves of rock leaning east. The gaps between them are lanes; the last gap is a tent.
- **The pipes** (526, -122), four stacks in the north-west; **the prow** (515, 126), a hull of rock west of the rows.
- **The dry falls** (768, -43): the head of the wash. A pool of sand, a lip five metres up, a hollow under the lip. Two
  blocks on its south-west side make a ledge climb out.
- **The wash** winds from the falls to **the pan** (603, 31): under the kiln road and the town road, round behind the
  Way-House, out onto cracked clay. It is a second way across, lower than the roads. On the outside of each bend it is
  a wall, on the inside a bank he can walk up. At each road it is filled, so the road goes straight over.
- **The slots** (748, 56): a block of rock split into a maze, two and a half metres between the walls, less in three places.
- **The balanced rocks** (853, 102): four on their stems, and a broad one he can climb by two steps.
- **The brow** (606, 192): a cliff over the Sleeping Rows, walked up to from behind.
- **The needle** (886, -118) and **the table** (884, 206) hold the two far corners of the skyline.
- **The rim**: a cliff in buttresses and bays round the edge of the country, its falls heaped at its foot. There is none
  along the north of the Blank (x 560 to 858): that edge is the Blank's own.

### The ten finds

Each is found by a different thing: following, climbing, squeezing, looking, or noticing. A faint glint shows on one
from about forty metres until it is found. The first time each gives 30 integrity and one line; after that it can be
done again. Nothing says who used any of it, or where they went.

| find | where | how he comes to it | what he does |
| --- | --- | --- | --- |
| basin | middle of the slots | a stone channel runs in from the west mouth | a hand in the water |
| load | the wash, second run | walking the bed | picks up a sherd by a cart sunk to its hub |
| sight | top of the brow | eight cairns from the shore road | looks through a bored stone; a light stands over each find not yet found, for about twenty seconds |
| wheel | between the last two fins | round a boulder at either end of the tent | turns a potter's wheel; it runs down |
| post | north-west dunes | a doorway standing alone, seen from far off | a hand on nine marks and a small handprint |
| turn | top of the broad balanced rock | up the two steps | takes one turn of a sowing game; the pebbles go round cup by cup |
| split | east of the Blank's road | a row of wedges on a block | knocks in the last one; the block opens and he can walk through it |
| drop | under the lip of the falls | a drip every seven seconds | a hand under it |
| flue | the east dunes | a line of fence posts, each more buried than the last | drops a pebble down a chimney, and hears a floor |
| trials | foot of the needle | a square of colour on the rock | touches the last of 160 glaze tiles |

Kept in `unwritten.low.finds` (a list of ids). The sherd stays taken and the stone stays open. The
pebbles of the sowing game lie as his last turn left them (`unwritten.low.sown`).

### How it is built

- **The beds are the shapes.** `rock.js` lays the wall out member by member from the master column: each thick bed or
  packet of thin ones is its own strip, standing out or cut back, broken along its joints into blocks. A cliff reads as
  courses from far off and costs a few triangles a metre.
- **Ground.** The bed, the pan and the brow are `Forms.patches()`: finer ground, half a metre and a bit to a cell. Behind
  each wall the ground steps up, is level a little below the land, then comes up gently; the wall's top (three metres
  deep) covers all of it. Without that shelf the steep step beside him stops him walking inland from an edge.
- **Streaming.** Everything is a unit, built by a generator, at most 3 ms a frame between yields, from 100 m off; shown
  within 92 m, hidden past 106 m. Anything nearer than 26 m and not yet built is finished at once (after a jump of
  place). A unit's own small meshes go away past about 58 m.
- **The far mesh.** One mesh, one draw, all the big shapes coarse, built on the first wake; a unit's triangles are left
  out of it while the unit is shown.

### For the other parts

- `low.forms.over(x, z)`: metres outside any rock here, below 0 in it. For scattering plants or walking small lives.
- `low.forms.finds.list` (`id, name, text, found, at`) and `.found` (a Set of ids): for the journal or a map.

### Costs

Measured by the check from fifteen spots, eight ways each, inside the view: at most 59,000 triangles of rock, finds and
traces, 113,000 with the finer ground counted in; at most 20 draws (the finer ground is drawn by `land.js`, beside these). The
far mesh is 6,845 triangles. `update()` with nothing to build is 0.005 ms.

Building: no frame past 3 ms but for a step that runs over. On a drive down three of the roads the median frame was 0,
the 99th in a hundred 5 ms, the worst 12 ms. All of the country's rock is 223,000 triangles and about 1,500 walls, if he
goes everywhere.

One hitch is not ours to mend: `land.js` fills every patch in one go at the end of its table, and these patches add
about 100 ms (in node) to that one frame. `Land._fill` could do a patch's rows a few at a time as it does the table's.

## The ground, near to, and what the land was used for (`src/low/ground/`)

### What was added to canon

- **Field walls** of picked stones, tumbled, with a gate's gap in them; two **lines of post-holes** with their packing
  stones, one stump left in each; a **stone gutter** that took water to the fields in the north-east, with the road laid
  over its head and a trough at its end; four **waste heaps** of what came out of the kiln wrong. So: they grew things
  here, moved water, and fired more than they kept. For whom, and when it stopped, is not said.
- In the trough five cuts mark where the water stood, one under another. The lowest was cut twice. In one heap one cup is
  whole, set down right way up. These are the two things to find; each says one thing, once, and gives nothing.

### How it is built

- **`mat.js detail()`** patches the sediment material for ground, rock and road: grain, ripples, stone lag, cracked pan
  and bedding from three small tiles made at the start (`tex.js`, about 900 ms of work, 2 ms a frame; flat until then).
  It fades out between 13 and 27 m. `src/world/sedimentMaterial.js` is untouched, so nothing above changes.
- **`kind.js`** says what the ground is at a place: `pan` in the hollows, `lag` on the rises. It is baked into the
  land's vertices (`aGrd`) and asked again by the scatter, so the drawn cracks and the lifted plates agree.
- **Blown sand** is `aSed.z >= 2` on any mesh here: 2 the ground's own colour, 3 sand, 4 (roads and traces) gone. A drift needs no seam that way.
- **`scatter.js`**: gravel, blocks with their wind-tails, broken bed edges, clay plates, sherds: five instanced draws,
  12 m cells from a seed. Thick at the foot of rock, along bed edges, in the washes, round the heaps; thin elsewhere.
- **Roads**: one mesh a segment (there were two): flags worn, sunk, split, with the drays' two ruts, sand over them.
- **`traces.js`** builds the walls, holes, gutter and heaps as units of `Forms`; `plan.js` has where they lie. The check
  keeps them clear of roads, places, levels and the drays.
- The last line past which land is bleached lies at the Blank's edge down here, not at the valley's `z = -41.6`: the
  north of the country has its colours.

### Costs

The whole frame, all passes, at thirteen places down here: 9,000 to 127,000 triangles more than before at the worst
heading (16,000 less by the Blank), the most 1.94M, by the kiln. In the same state of loading the draws are 3 or 4 more
(the road's saving pays for most of it); the most seen anywhere is 433 of 440, at the slots. The traces are 2 to 3
thousand triangles each. The tiles are three textures of 256.

A road's or a trace's sand past `aSed.z` 3 thins to nothing at 4 by discarding. Only the road's material does this: the
land's own must not, or a phone loses its early depth test over the whole ground.
