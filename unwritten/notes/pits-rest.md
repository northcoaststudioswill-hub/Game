## The pit-head (the rest in the Clay Pits)

*The Clay Pits, the rest-area part. Code: `src/pits/rest.js` (what it does), `src/pits/rest/build.js` (what stands
there), `src/pits/rest/fx.js` (what moves and sounds). Anchored at plan.js `REST` (x 372, z 48, pad y -71.4, r 6.5),
on the pit's west rim. The level part builds the pad, the sand road coming onto it from the north-west (`WAY_IN`
`sand-road` to `rest-west`), the head of the first ramp off its south-east (`LOOP` `rest-east`), and the top of the
stair home cut up into its east edge (`STAIR` at bearing 2.92, its top about (377.4, 47.8)). The pad stands out a
little past the rim on its east side, over the pit.*

### What it is

Where the clay came up. The Makers dug the clay for their jars out of this pit, and at its head, on the rim, they
slaked it and settled it: the works are still here, in their dressed stone. Long after them the Ouren of Ahn-Meru
came up the sand road for clay (they are potters, and the clay their chambers were cut from came from here), and
they used the Makers' works, and laid their own things over them. Everything here is one or the other.

The Makers':

- **The settling tank,** long, east to west, along the pad's north side: a raised tank of dressed slabs, knee-high
  to him, chest-high to them. At its east end the **slaking pan,** where the dug clay was tipped in and broken down
  in water; a low wall between, its lip worn down in the middle where the slip ran over; then the long tank where it
  settled. The pan is dry now, its clay dried into curled pale plates with sand among them. The tank still holds
  water, a hand deep, grey with slip, over a bed of clay: deep under the water at the east end, shelving up out of it
  at the west end, damp at the waterline, drying paler up the shelf and cracked there into plates.
- **The sheer-legs,** at the pad's north-east edge where it stands out over the drop: two dressed posts set in
  sockets cut in the rim's rock, leaning out over the pit, and a capstone across their heads with a groove worn deep
  in its top by a rope that went over it. The rope is long gone.
- **The bench,** on the south side: a long dressed block on two short ones, the same make as the resting stones at
  the stair's head and at Kolu's fire, facing out over the whole pit. Its seat is worn smooth.

The Ouren's:

- **The windbreak,** a curve of blocks of their clay, dried in the sun and stacked, four courses in the middle and
  fewer toward the ends, round the west side of their hearth, the wind's side. Some have fallen, one into the lee,
  two out into the sand. Sand is piled deep against its back and runs off east from its ends. Most of the blocks
  have an open hand pressed into the face toward the hearth, the way each one was made: small hands, three fingers
  and a thumb, or four and a thumb.
- **The tally,** a block set on edge at the windbreak's south end, its face toward the hearth pressed with fingertip
  dots in columns: a column for each time they came up, the dots in fives laid out as five is on a die. Seven
  columns are long. The last has three dots.
- **Their hearth,** in the windbreak's lee: a ring of stones round a crystal, as at every hearth of theirs (they have
  no fire to warm them, but they like the light). The crystal is dark, a dull grey-green. Two seats on its lee side,
  and their water jar in the windbreak's shade, tall, cream glazed teal, a cord round its neck to carry it by.
- **What they carried.** A basket by the hearth, half full of dug clay dried hard, its carrying band laid over it
  (it goes round the forehead, the basket on the back); another on its side at the tank's west end, sand blown into
  its mouth and a digging stick by it; and one by the sheer-legs, filled to the top, its cords laid out ready to the
  leg they are tied round, and a coil of spare cord beside it, never carried down. Two clay spades (a broad blade of
  fired clay on a haft) lean on the windbreak. A cup on the tank's rim where they knelt. Crumbs of clay where the
  loads were set down: by the baskets, at the slaking pan, and along the way up from the ramp's head.
- **The cords on the sheer-legs.** A cord tied round the nearer leg at their shoulder height runs up over the
  capstone's groove and hangs down over the drop, a clay toggle at its end. The tie's loose end hangs by the leg with
  five fired beads on it.
- **The prints in the clay.** Along the tank's south and north edges by the west end, where the bed comes up out of
  the water, the clay is pressed with the prints of their open hands, fingers pointing in toward the water, many of
  them; some lower down, under the water, pressed when it was lower. While the water is cloudy those cannot be seen.
- **Sand and wear.** Sand along the pad's west edge either side of the road, blown in along the road and spread
  where it ends, in tails in the lee of everything that stands. Chips and pebbles, fewer where feet went. Dark polish
  where they knelt at the tank, where the loads were tipped into the slaking pan, before the hearth, on the bench's
  seat; a trodden way up from the ramp's head to the slaking pan, and from the road's end to the hearth.

### What it does

**Resting.** At the tank's south side, by its west end: *Lay a hand in the clay* the first time, *Rest by the water*
after. He kneels and reaches, and lays his open hand in the clay at the water's edge, among theirs. The tank rings
under his hand, low and long (a struck stone basin, D below middle C), the water plashes, rings go out across it from
his hand, and two drops fall off his fingers as he lifts it out, each with its own small ring. He kneels there a while
(the animator's `kneel`) and gets up as soon as he moves. He is made whole. Standing near the lit water (within about
3 m of the tank) he also mends slowly, the way he does on written ground.

**The clay keeps the note.** The first time, the slip his hand stirred clouds the whole tank, and then, slowly (some
six seconds), it settles: the water clears, and the clay at the bottom keeps the tank's note as a light, pale as slip,
coming up through the water. It stays, saved (`unwritten.pits.rest`). From then on the water is clear, the prints under
it show, and the light moves with the water: it breathes a little with the ripples, more in a gust; it is thrown up
out of the tank onto the pad round it in slow bright lines, as light off water is; a point light over the tank (always
in the scene, so turning it up never recompiles a material) lights the pad, the windbreak, his face. All of it much
stronger after dark, with a soft glow over the water. Very close to the tank, once it is lit, the note itself can be
heard, faintly, louder at night; the slip going down the first time is a long soft hiss.

**His print.** His own hand stays in the clay where he laid it, at the waterline, among theirs: larger, four fingers
and a thumb. It comes up as the slip clears off it, and is there for good.

**Before.** Before the first rest the water is cloudy and dull, and when he is near, a little light shows at the
water's edge where the prints are, as the road's unsung stones hold a little light.

**Wind.** The wind ruffles the water in small running waves, more in a gust, and laps it against the tank's walls (a
low sound, close by); the cord over the drop swings with its toggle, the tie's beads swing and click on the leg in a
hard gust; in a gust sand is lifted off the windbreak's top and the drifts on its back and carried off east, with a
hiss.

**Coming apart.** Once he has rested here, if he comes apart anywhere in the Clay Pits (the level's ground, and the
sand road from `sand-road` on) he is drawn again before the tank, facing it, whole. Before he has rested here, or
anywhere outside the Clay Pits, this rest does not take him (see the merge notes for who does).

**Others listen.** Each rest, and each waking here, calls `rest.onRest` (`{ reason: 'rest' | 'collapse', first }`);
`rest.respawn` is where he wakes; `rest.canRest` refuses a rest while the fight is up ("Not now: Something down in the
pit is still awake, and close.").

**Text.** First rest: *Hands in the clay.* "At the head of the Makers' pit, a stone tank where the clay was settled, and
round it what the Ouren left when they came up to dig: a windbreak, a hearth, baskets. The clay at the tank's edge is
full of the prints of small open hands. You laid yours among them, and the water rang, and the clay settled and kept the
note as a light. *Come apart anywhere in the Clay Pits, and you will be drawn again here, by the water.*" After:
*Rested.* "The water rings, and settles." Coming apart: *By the water.* The place (`places.js` `pithead`): *The
Pit-Head*, "where the clay came up". The journal (Memories, Recovered) gains *Your hand in the clay* once he has rested
here (flag `pitsHand`): "At the head of the Makers' clay pit, in the soft clay at the edge of their settling tank, the
prints of small open hands: three fingers and a thumb, four and a thumb, many of them, some under the water. Yours is
there now too, larger, among them."

### Why it is its own, and why it fits the canon

- Kolu's fire is woken by a song-stone's two notes, and the ash takes the warmth; Brann's kiln by the first note only,
  shut in. Here nothing is sung: he touches, as a potter does. The way of resting is the Ouren's own habit here, the
  open hand pressed into the clay (the stone-greeting, *I hold nothing*, the way they greet what is larger than them;
  and they are made of this clay: it is a greeting home). The note is the Makers' tank's own, struck by a hand, and
  what it wakes is what a settling tank is for: the clay settles. So it keeps the contract of the two before (touch,
  kneel, made whole, saved, drawn again, a light that is always in the scene) but is water and clay and light where
  they were ash and kiln and heat, and cool and pale where they were orange.
- The clay keeping a note as light is the valley's own way: the song-stones hold a little light; "every crystal here
  was a word once"; the clay listens (Umu: "I keep the time for Hann's digging. The clay listens. It comes up
  easier."). Nothing here is alive; nothing moves of itself but what the wind moves and the water does.
- Everything is something the Makers or the Ouren left: the tank, the sheer-legs and the bench are the Makers'; the
  windbreak, hearth, baskets, cords, tools, jar, cup, tally and prints are the Ouren's.
- A quiet trace, never said: the tally's last column has three dots, and a filled basket waits by the sheer-legs with
  its cords laid ready, never carried down. Nothing says why they stopped coming.
- Tender with what was broken: no sherds, no remains, nothing gruesome; only things left, and hands.
- Nothing forbidden is said: not what quieted Ahn-Meru, not the walkers, not whether any Maker lives, not the unwoken
  rows, not Kolu's fate. The text names no one but the Ouren and the Makers.

### Costs

All built at load, no slicing: about 30 to 50 ms warm (about 120 ms the first time in a cold node process, most of it
the JIT shared with the rest of the build; the prints' textures are made once). 17 colliders.

Near: 13 drawn objects by day (laid stone 3.6k triangles; the Ouren's big batch 9.8k and small 5.4k; drifts 3.2k,
chips 2.5k; water, caustics, prints, his print, wear, two cord meshes, the blown sand), 14 at night (the glow), about
24.8k triangles in all, under Kolu's fire's 28k and well under Brann's dome's 57k. Beyond 34 m the small batch, chips,
wear, prints and cords are not drawn (5 objects, 16.5k triangles); beyond 130 m nothing here is. One point light,
always in the scene. Update: about 3 µs a frame beside the tank, day or night (cords, sand, the water's uniforms,
sound), 0.3 µs from across the pit, 0.1 µs away.

### For the merge

- Hooks: `rest.onRest`, `rest.respawn`, `rest.canRest`, `rest.lit`, `rest.hearth` (`{x, z}`: the lit water, the
  warmth here, for small lives), `rest.takeCollapse(game)` (true only when lit and he came apart in the Clay Pits), and
  `rest.inClayPits(x, z)` (the level's `inPits` when level.js exports one, plan.js `ownsGround` otherwise, and the sand
  road from `sand-road` on either way). `build.js` exports the anchors the tests use: `LINES`, `RESPAWN`, `KNEEL`,
  `FOCUS`, `TANK`, `SHEERS`, `HEARTH`, `WINDBREAK`, `ROAD_IN`, `ROAD_END`, `STAIR_TOP`, `LOOP_HEAD`, `inStairWay(x, z)`.
- **The life part** must ask `rest.takeCollapse(game)` first from its `collapse` and return true when it does; and
  push its reset onto `rest.onRest`. When the pit-head is still cold, Ahn-Meru's `rest.takeCollapse` will not take him
  either (it takes only collapses in Ahn-Meru), so if the brief's "back to Brann's dome" is wanted, the life part
  draws him there itself (`prev.meru.rest.lit`, `prev.meru.rest.respawn`, and the same teleport, heal and toast); if it
  returns false, main.js's chain ends at the Descent (Kolu's fire, or the stair head).
- **The level part:** keep the pad flat at `REST.y` inside `REST.r`, except the stair's cut into its east edge
  (nothing of mine stands within `inStairWay`: the stair's 2.2 m and 0.45 m each side, from 2.6 m down it to 3.2 m back
  off its top). The pad's north-east edge, past the rim, should drop away: the sheer-legs stand 0.6 m in from it and
  lean out over it, and the cord hangs down over it. Please make the level's `inPits` leave out Ahn-Meru's road east
  before `sand-road` (plan.js `ownsGround` starts at x 358 while Ahn-Meru's ground runs to x 362, and main.js asks the
  pits first). The Makers' stone here is drawn in `world.mats.arch`; if the level draws the rim's dressed work in
  another material, change that one line in build.js.
- Outside `src/pits/`: one place in `world/places.js` (`pithead`, after `brann`) and one journal note in
  `ui/journal.js` (`_memories`, flag `pitsHand`). If an act for the Clay Pits is added to `gameplay/journey.js`, its
  rest step can test `flag(g, 'pitsHand')`.
- Plan.js's `rest-west` and `rest-east` are where the road ends on the pad and where the first ramp leaves it; the rest
  is built to the coordinates, and its text names no compass point.
