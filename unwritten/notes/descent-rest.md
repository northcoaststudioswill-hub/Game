## Kolu's fire (the rest at the foot of the stair)

*The Descent, the rest-area part. Code: `src/descent/rest.js` (what it does), `src/descent/rest/build.js` (what
stands there), `src/descent/rest/fx.js` (what moves and sounds). Anchored at plan.js `REST` (x 204, z 6, floor
y -54.0, r 7.5).*

### What it is

At the foot of Meru-Tann, where the stair's last tread meets the low country, the Makers built a resting place
for whoever came down: a lean-to of dressed courses on the south side, roofed with long stone slabs from a stone
beam on three posts back onto the wall, a bench along its back, a niche in the wall, a low ring wall round the
rest, and a long dressed resting stone on two short ones, the same make as the one at the stair's head, set
facing east toward the road on. Their courses stand a little over a metre; above that the wall fell, and someone
who was no mason laid it back up rough, high enough under the roof to carry it, ragged and low past its ends.
One roof slab is gone: it lies broken on the floor under the gap.

That someone was Kolu. Every spring, going down to trade songs with Ahn-Meru, Kolu stopped here. What is
Kolu's:

- **The hearth.** A ring of kiln brick, three courses on the windward (west) side and two elsewhere, fired black
  on the inside and run with a little glaze on the top course's inner faces. One brick is gone from the middle
  course: it lies by the resting stone, and another is half sunk in the sand east of the fire. Inside, a low
  mound of kiln ash, pale at the rim, darker where it was last warm, with curled cinders lying in it. Ash spilt
  out of the ring on the lee side runs off east in a pale tail.
- **The song-stone.** Squat, wider at the foot, a groove round its shoulder: the same make as the three on the
  road. It stands at the hearth's north-west, where whoever rested could reach it. It is not one of the road's
  three (those were one for each stretch of the road, and the count stays three); this one is the rest's own.
  Touched, it sings Kolu's name, a note that goes out and one that comes back.
- **His marks,** cut in the beam's face over the fire: three marks, a space, and one, with a groove under them,
  as on the Low Gate's lintel. Once the fire is warm they take a little of its light, more after dark.
- **The bead cord,** tied under the beam over the fire: a cord with fired beads on it, eight on the upper length
  and fifteen on the lower, knotted at the end. A bead for every spring someone came down this way (the Ouren
  wear their notes as beads on cords; this one counts springs). It swings east on the wind, twists, and in a
  hard gust it swings over far enough for its beads to click together.
- **An older tie** round the west post at shoulder height, gone grey, its loose end lifting in the wind.
- **The niche,** with what was left in it: a small cup, celadon outside and cream in, cracked down one side; a
  little stack of pebbles, as at the song-stones up the road, with one fallen off it; two loose fired beads; a
  coil of old cord; and a pebble with a hole worn through it, the kind Hiv's stones are pierced like.
- **Wear.** Dark polish where feet and knees and seats came down a thousand times: on the seat's top, the
  boulder's, where whoever rested knelt at the stone, and a trodden line from the stair's foot to the fire,
  paved with a line of flags. Round the hearth, a gappy apron of flags pushed up and sunk a little out of true.
- **Sand.** Drifted against the back wall's foot, deepest in the corners and under the roof's west end, along
  the ring walls, spilling through the gap where the north-west run fell in (its stones tumbled inward), in tails
  in the lee of everything standing, and blown in off the stair over the first flags. Chips and pebbles about the
  floor, fewer where feet went. A cairn of five stones by the road east: whoever walked the road set a stone on
  the last pile they passed.

The ring wall is open to the west, where the stair comes in, to the east, where the road goes on, and at the
north (plan.js `DOOR`), where the shortcut from the arena comes back in.

### What it does

**Resting.** At the song-stone: *Touch the song-stone* the first time, *Rest at the fire* after. He reaches and
touches it; it sings Kolu's two notes and rings go out from it; he kneels by the fire a while (the animator's
`kneel`), and gets up as soon as he moves. He is made whole. Standing near the warm fire he also mends slowly,
the way he does on written ground.

**The fire.** The first time, the song's warmth goes into the old ash and stays: kiln ash holds heat (the
cinders that come out of the escarpment are the same ash). Over a few seconds the inside of the ring and the
cinders in the ash come up to a glow, and from then on it stays warm, saved (`unwritten.descent.rest`). Warm, it
throws a soft light on the floor and the stones round it (a point light, always in the scene so turning it up
never recompiles a material), flickering, fanned up by the gusts; sparks go up off it and are carried off east
down the wind; the air over it wavers; the brick ticks as it takes the heat, quick while it is waking and rare
once it holds; now and then it crackles; under it all a low breath and the hiss of the ash. All of it stronger
after dark. Before the first rest the song-stone holds a little light when he is near, as the road's unsung
stones do. From the stair head it can be seen far below: a warm point at the foot.

**Coming apart.** Once he has rested here, if he comes apart anywhere down the stair or below it he is drawn
again here, on the flags east of the fire, facing it. Before he has rested here, he is drawn again at the head
of the stair. Either way he is whole, and nothing is lost: the quiet game's way of a souls-like rest.

**Others listen.** Each rest, and each waking here, calls `rest.onRest` (`{ reason: 'rest' | 'collapse',
first }`): the life part resets what it put down here. `rest.respawn` is where he wakes; `rest.canRest` lets
the life part refuse a rest while something is awake and close ("Not now").

**Text.** First rest: *Kolu's fire.* "A ring of kiln brick at the foot of the stair, and beside it a song-stone
like the ones up the road. It sang Kolu's two notes, and the old ash took the warmth and kept it. *His marks are
cut in the beam: he rested here every spring, going down. Come apart anywhere below, and you will be drawn again
here, by the fire.*" After: *Rested.* "The note goes out, and comes back." The way (journal, act IV) gains a step
after the head of the stair: *Rest at the fire at the foot of the stair* (flag `koluFire`).

### Why it fits the canon

- Nothing here is alive: no creatures at the rest (the life part does what lives in the level). The warmth is the
  kiln ash doing what kiln ash does out here (holding heat; cinders warm on sung stones), woken by a song.
- Kolu's trip each spring is canon (WORLD.md: the hollows; Kolu, *Who Went Down to Trade Songs*). The rest shows
  his habit (a bead each spring, his marks, his song) without saying how the last trip ended.
- Nothing forbidden is said: not the quieting's cause, not the walkers, not whether any Maker lives, not the
  unwoken rows.
- Coming apart and being drawn again follows *If he comes apart*: he is drawn again where he last rested, as he
  is rebuilt on written ground up in the valley. Being drawn again here costs nothing.
