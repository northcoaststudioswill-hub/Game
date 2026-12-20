## Brann's dome (the rest in Ahn-Meru)

*Ahn-Meru, the rest-area part. Code: `src/meru/rest.js` (what it does), `src/meru/rest/build.js` (what stands
there), `src/meru/rest/fx.js` (what moves and sounds). Anchored at plan.js `REST` (x 270, z 37.5, floor y -62.6,
r 6.5): ring dome 4, caved in. The level part builds the shell round it, with its ways in and out, and the door.*

### What it is

Brann lived here, in one of the Makers' domes, before Brann was called Brann. When Brann walked up the valley
carrying the hollow's last note, everything was left where it stood, and it is still there. The shell has fallen
in on one side, over the drying rack; sand has come in with it and blown in through the ways in, and the light
comes down through the gap. Everything of Brann's is of the Ouren's make: sculpted with their tools and in their
material (`hollowfolk/sdf.js`, `mesher.js`, `material.js`), like the Hollow and the Clay Shelf, at their scale.

- **The kiln,** at the back, across from the door. A squat dome on a fire-platform, the same make as Hann's on the
  Clay Shelf, its mouth toward the middle of the dome and a smoke hole in its crown. Round its shoulder a pressed
  band glazed in Brann's own red, run thin, with runs where the glaze went down; the soot on its crown long gone
  grey; the mouth scorched; a crack down its back from the shoulder to the platform. Sand in its mouth, dust on
  its platform. The mouth-stone that stopped it during a firing leans against the platform beside the mouth.
  Inside, the fire-bed: kiln ash.
- **The bench,** between the way in and the way out: a top on two legs (the same as Brann's bench in the Hollow),
  its front edge worn dark where his hands went. On it the chamber he was cutting, half freed from its block,
  unfired and gone pale, a crack through it. His tools laid out to the right: the chamber-cutter (a hooked blade
  of fired stone on a short haft), a rib, a stylus, a cutting wire between two toggles; a cup of slip dried in the
  bottom. To the left a little dish of fired beads, each the size of a seed (Brann fires one for every note sung
  onto a spire name), and a cord laid in an easy curve with the first six strung on it and the rest of its length
  bare. Two blocks of his clay stock at the end, dried out. Curls and offcuts of dried clay under it.
- **The wedging slab,** a low block on short feet, its top worn hollow by wedging; on it the last lump he worked,
  dried hard and checked, with the heels of his hands still pressed into it.
- **The clay bin,** a wide low trough, the slaked clay in it dried into a honeycomb of plates curled up at their
  rims.
- **The cord frame,** of the same make as Umu's chime frame: two leaning posts and a bowed lintel, and five cords
  hanging from it, each a spire name's notes in fired beads (23, 9, 31, 5 and 17). They stir in the wind and
  click together in a gust.
- **The drying rack,** under the gap: two shelves on four legs, the work still on them, set out to dry and never
  fired. Jars and bowls gone pale and cracked, one slumped; two chambers he had cut, rounded and pierced; bowls
  stacked below and a jar on its side. One fell long ago and lies in pale pieces in front of it.
- **The household,** by the way in: their hearth (a low ring of stones round a crystal, as on the Clay Shelf; the
  crystal is dark now, a dull grey-green), two seats on its far side, bowls by it, one with sand blown into it, a
  cup, a jar; the mats he slept on behind it, woven ochre and umber, one half rolled, sand over an edge. By the
  wall across the dome three tall storage jars, glazed, and a fourth gone over with the sand run into it.
- **The sherd bed,** on the far side from the kiln: a shallow round of fine sifted sand, kerbed with small stones,
  and on it three sherds laid glaze up, teal, cream and pale green. Somewhere soft. (Brann, up in the Hollow: "Put
  them somewhere soft, walker. Not near my kiln.") Nothing else of the quiet is here.
- **Kolu's song-stone,** a little in front of the kiln, where whoever rested by it could reach it: squat, wider at
  the foot, a groove round its shoulder, the same make as the three on Kolu's Way and the one at Kolu's fire, and a
  little stack of pebbles at its foot, one fallen off. Kolu set it here, the end of the road down.
- **Sand and stone.** Three pieces of the shell that fell in lie by the wall under the gap, outer face up, their
  edges broken; sand heaped under the gap, along the foot of the shell all round (less where things stand), over
  the threshold of the way in, in tails in the lee of what stands, in the hearth ring. Chips and pebbles about the
  floor, fewer in the middle where feet went.
- **Wear.** Dark polish where he stood at the bench and the slab, where he knelt to tend the kiln's mouth, before
  the rack, and where whoever rested knelt at the stone; a trodden way from the bench to the kiln, and from the way
  in to the hearth.

### What it does

**Resting.** At the song-stone: *Touch the song-stone* the first time, *Rest by the kiln* after. He reaches and
touches it; it sings one note, the first of Kolu's two, the one that goes out, and a ring goes out from it. The
note that comes back does not come. He kneels by it a while (the animator's `kneel`) and gets up as soon as he
moves. He is made whole. Standing near the warm kiln he also mends slowly, the way he does on written ground.

**The kiln.** The first time, the note goes into the kiln and the kiln takes the warmth and keeps it, saved
(`unwritten.meru.rest`). It is not a fire in the open, as Kolu's is: the warmth is shut in, and shows only where the
kiln is open. Over a few seconds the inside comes up to a glow, seen through the mouth and down through the smoke
hole, and a thread of it along the crack; the glow rises and falls slowly, like a breath (about five and a half
seconds), and a gust drawing through the mouth fans it. It throws a warm light out of its mouth across the floor (a
point light, always in the scene so turning it up never recompiles a material) and a warm pool in front of it;
sparks go up out of the smoke hole, a few, and are carried off east on the wind, and a hard gust spits a few out of
the mouth; the air over the smoke hole wavers. The dome ticks as it takes the heat (lower than Kolu's bricks: it is
a bigger body), quick while it is waking and rare once it holds; now and then a crackle in it; under it a low
breath and a faint hiss at its mouth. The first time, as the warmth reaches them, the dried pots on the rack tick,
one by one. All of it stronger after dark. Before the first rest the song-stone holds a little light when he is
near, as the road's unsung stones do.

**The light through the gap.** By day a slanting column of light comes down through the gap onto the floor in
front of the rack, brightest where it lands, a slow drift of the air in it and dust turning in it, catching the
light. It is gone at night.

**Coming apart.** Once he has rested here, if he comes apart anywhere in Ahn-Meru (the level's ground, and the
cleft from `cleft` on) he is drawn again before the kiln's mouth, facing it, whole. Before he has rested here, or
anywhere outside Ahn-Meru, this rest does not take him, and Kolu's fire does (or the head of the stair, if that is
cold too).

**Others listen.** Each rest, and each waking here, calls `rest.onRest` (`{ reason: 'rest' | 'collapse', first }`);
`rest.respawn` is where he wakes; `rest.canRest` refuses a rest while the fight is up ("Not now").

**Text.** First rest: *Brann's kiln.* "A household in a fallen dome: a bench with a chamber half cut on it, the way
Brann cuts them, a rack with the work still drying on it, and a small kiln, cold a long time. By the kiln stands a
song-stone of Kolu's make. It sang one note, the one that goes out, and the kiln took the warmth and kept it.
*You wait for the note that comes back. Come apart anywhere in Ahn-Meru, and you will be drawn again here, by the
kiln.*" After: *Rested.* "The note goes out." Coming apart: *By the kiln.* The place (`places.js` `brann`): *The
Potter's Dome*, "a household in a fallen dome, left as it was": the place does not say whose it is; his things do,
and the first rest. The journal (Memories, Recovered) gains *Kolu's stone in Brann's dome* once he has rested here
(flag `brannKiln`).

### Why it is its own, and why it fits the canon

- Everything here is something the Ouren or the Makers left. The dome, the shell and the song-stone's make are the
  Makers' and Kolu's; the kiln and the household are Brann's. Nothing is alive; nothing moves of itself but what
  the wind moves.
- The warmth is a kiln doing what a kiln does: holding heat (Oru, the first time Oru touches his hand: "Warm. It is warm, Brann. Like a kiln-stone after the
  firing"; kiln ash keeps the cinders warm at the stair head). A kiln is a chamber, and a chamber is what a note
  sounds in: the stone's note goes in and stays, as the song went into the ash at Kolu's fire. So the rest keeps the
  contract of Kolu's fire (touch, kneel, made whole, saved, drawn again) but is shut where that was open, breathes
  where that flickered, and answers once where that answered twice.
- Kolu's song-stone sings only the first of Kolu's two notes (Oru: "A note out, and a note back. ...The last spring,
  only out."). It is shown, not said: nothing here tells what became of Kolu.
- Tender with what was broken: the quiet are three sherds on a bed of sand, laid where they would be soft, away
  from the kiln. No remains, nothing gruesome. The work left drying, the half-strung cord, the hands pressed in the
  last lump, say who lived here and that they left in the middle of things, and nothing more.
- Nothing forbidden is said: not what quieted the hollow, not the walkers, not whether any Maker lives, not the
  unwoken rows, not Kolu's fate.

### Costs

Built in two parts. At load (about 11 ms): the laid stone, the sand, chips and wear, the kiln's heat, the light and
the effects, and Kolu's stone. The Ouren pieces are sculpted in slices, as the Hollow is: 3 ms a frame once he is
within 220 m of the dome (about 140 frames, some 0.5 s of work in all), at once if he is within 60 m before it is
done (`rest.sculpt(ms)`, `rest.finish()`).

Near: 18 drawn objects (two Ouren batches, the laid stone, the kiln's heat, drifts, chips, wear, three glow
sprites, two floor pools, the shimmer, sparks, the light column, its dust, beads and strands), about 57k triangles
(the Ouren batches 37k and 9.7k; the sculpted kiln alone is 9.9k). Beyond 34 m the small batch, chips, wear and
cords are not drawn; beyond 120 m nothing here is. One point light, always in the scene. Update: about 7 µs a
frame beside the kiln by day (sparks, dust, cords), 3 µs at night, under 1 µs from across the hollow, 0.1 µs away.

### For the merge

- Hooks: `rest.onRest`, `rest.respawn`, `rest.canRest`, `rest.lit`, `rest.takeCollapse(game)` (true only when lit
  and he came apart in Ahn-Meru), and `rest.inAhnMeru(x, z)` (the level's `inMeru` once it exports one, plan.js
  `ownsGround` until then, and the cleft from `cleft` on either way). `rest.finish()` sculpts the rest at once.
- **The life part** must ask `rest.takeCollapse(game)` from its `collapse` (as descent/life.js does with Kolu's fire)
  and return false when it says false, so the Descent's life part and Kolu's fire take him; and push its reset onto
  `rest.onRest`.
- **The level part:** keep the floor flat at `REST.y` inside `REST.r`. The ways out of the dome are at the bearings
  `build.js OPEN` gives (the way in toward `rest-west`, the loop out toward `rest-north`, the door): the rest keeps
  a clear mouth at each. Nothing stands within 2.2 m of `DOOR`, so the brick door can fall in. Please put the
  shell's biggest fall over `build.js GAP` (bearing 2.05 from the dome's centre, over the drying rack): the light
  column comes down through it, and the three fallen shell pieces and the deepest sand lie under it. The fallen
  pieces are laid stone in the Makers' dressed material (`world.mats.arch`); if the shell is drawn in another
  material, give them that one (one line in build.js). Ahn-Meru's `inMeru(x, z)` should take in the cleft.
- Plan.js's `rest-north` and the loop's "north" lie toward +z, which is south in layout.js's axes. The rest is built
  to the coordinates, not the names, and its text names no compass point.
- Outside `src/meru/`: one place in `world/places.js` (`brann`, after `stairfoot`) and one journal note in
  `ui/journal.js` (`_memories`, flag `brannKiln`). If an act for Ahn-Meru is added to `gameplay/journey.js`, its
  rest step can test `flag(g, 'brannKiln')`.
