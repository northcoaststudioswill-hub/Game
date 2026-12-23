# The Low Country: what grows, lives and blows over it

`src/low/wild.js` and `src/low/wild/`. Check: `node tools/check.mjs low-wild`.

## Canon

Everything here that moves is a thing the Makers left, woken, doing what it was for. Nothing says who loaded the drays
last, why nothing loads them now, or whether any Maker is left. What he sees is the work going on without the reason
for it. The one strand that runs through all of it is the empty place: a ring of straw worn to the shape of a jar, a
board made level for beds nobody is laying, a road swept for nobody.

- **Drays.** A bed of planks between two standing loops of wood. No wheels: it goes on rollers, and each roller left
  behind climbs over the loop and is let down again in front. The Makers walked them round by hand; it does that for
  itself now. In the middle of the bed, a ring of packed straw with nothing in it.
- **Whisks.** Dry grass bound in a clay cap. They keep the roads clear of sand.
- **Riddles.** Round sieves. Clay cracks in the fire unless the sand in it is all of a size.
- **Screeds.** The long board that made each bed level, drawn over the wet by one at each end. A screed keeps a round
  of ground level. He stands up out of it. It is not angry with him.
- **Cup-reeds.** The plant that grows only here: a bent stalk with one dry cup at the end, mouth to the wind.

- **Lines** (`ground/pegs.js`): eight fired pegs and a cord, set out for a wall that was not begun. Two of them. A line
  keeps itself straight, and out of the way: he comes at it and the pegs hop aside one after another and knock themselves
  in; when he has gone they go back. He stands still at its end, looking along it, and it draws tight and gives one low
  note. In the dust and at night they are down to their caps.
- **The whirl** (`ground/whirl.js`) is wind, not a tool. It comes to him or he goes to it; it winds round him once and
  leaves its sand on him, and the whisks want him for it as they do after a riddle.
- **Dried clay** breaks under his feet and stays broken while the cell is kept.

## How they are tied together

| what happens | who answers |
|---|---|
| a gust | the grass goes over in waves; riddles are carried off down-wind; whisks lean; discs on the drays knock; the reeds sound; he braces |
| he keeps still by a road | the nearest whisk sweeps his feet and stands by him |
| he keeps still under riddles | one comes over him and shakes its sand down on him |
| he has sand on him | whisks come from twice as far |
| a dray goes by | whisks follow it, sweeping up behind |
| a whisk wears short | it goes into the grass and comes back full |
| he stands in front of a dray | it stops, and those behind it, and they wait |
| the dust comes | drays sit down on their rollers; whisks get in behind them or lie flat; riddles stand on edge and strain it; screeds lie down; prints go |
| the dust has gone | whisks work twice as fast; still air, and the far mesas clear |
| night | drays slow, their glaze lit; whisks lean together at the road's edge; riddles lie in a stack; screeds lie flat and are slower to know him |

## The dray's round

Two herds of three, half a round apart, on one closed line past every place (`plan.js ROUTE`). They stand 24 s near each
place. The bed is one step up, so he walks onto it; he is carried, and turned as it turns, for as long as he likes. They
steer round anything solid that has been put on the line, up to 8 m either way.

## The screed

Four of them, on four levels away from the roads (`plan.js HAUNTS`), at least 25 m outside every place. Only the one he
is on is ever up. Off its level it gives up, knocks once, goes back to its lines and mends.

| attack | tell | answer | hurts |
|---|---|---|---|
| the run | turns its length to him, leans back, the ground hums and rises in pitch | jump it (rock stops it dead) | 14 |
| the swing | one end bites into the ground, the other draws back | strike it as it comes, facing it; or go in to the planted end | 13 |
| the fall | goes up on its end and turns to him, then stops turning | step to the side | 18 |

After a run or a fall its edge is in the ground, and it is open; struck out of a swing it is open longest. Twenty-one in all
to break it (a light blow is 1). Broken, it lies in two until he rests.

## The dust

A front comes out of the west every five and a half to nine and a half minutes (the first after about four). It starts
some 340 m off and takes 40 s to reach him, 40 s to go over, and leaves a minute and a half of still, clear air. No harm.
If something in one of the places is awake it blows itself out in 4 s.

`low.wild.dust` and `low.wild.gust` (0..1) are there for anyone to read. `low.wild.weather.start(metres)` sends one.

## How it is built

- `mats.js` turns the sediment material twice: *moving* (beds stay with the thing, not the world) and *growing* (each
  plant rises out of the ground at its own distance, gusts cross in waves). Both read any row of the atlas in one mesh,
  so a dray is one draw of wood, clay and straw.
- Growth is planted in 12 m cells from a seed, a cell a frame, and refilled when he crosses into another. A cell is
  planted again only if what stands in it or by it has changed (`ground.js standing`), so nothing stands in a rock. It
  used to be every cell each time any collider came or went, which on a walk was a cell nearly every frame.
- The dust thickens the scene's fog only while the scene is drawn (`scene.onBeforeRender`), and puts it back; the post
  pass's haze is turned down for that frame.
- Down here `way.gust` and `shared.uGust` are eased over to `wild.gust`, so his bracing and every plant follow one wind.
  It blows toward +x. (The older parts' `GUST_DIR` in the Clay Pits and Ahn-Meru points the other way.)
- His notes add themselves to the journal (`notes.js registerNotes`), as the Clay Pits' do.

## Costs

Measured at six places with the real rock standing (road, hollow, drays, screed, wash, kiln), everything of `low-wild`:

| | triangles | into the shadow map | draws, shadows counted | update |
|---|---|---|---|---|
| most, clear air | 60k | 12k | 16 | 0.1 to 0.3 ms, once 0.65 |
| most, in the dust | 65k | 11k | 18 | the same |

Growth is about 31k of it (780 tussocks, 200 seed-heads, 46 reeds, 22 bushes at most), a herd with its rollers 10k. Only
the drays within 48 m and the nearest nine bushes throw shadows. The dust adds four draws of its own (the wall, its
depth, the dome, the grains) for as long as it is there.

The loose stones, the lines and the whirl are in a group of their own, `low-floor`, with their own budget (12 draws,
110k triangles; the most seen 48k and 9). On a run through five places `update()` was, in ms: growth 0.21 (it was
1.60), loose stones 0.08, lines, whirl and cup 0.10; the whole Low Country 1.2 (it was 2.7).

The check times arriving and staying apart. Everything within sight laid afresh, as for someone walking in, is about 200 updates of
1.2 ms in the middle, 5 to 8 at the worst, 225 to 330 in all, growth and loose stones together; settled it is 0.6 ms
with the machine busy, and must be under 1.5.

## What to keep in mind

- `plan.js` has the drays' round and the screeds' levels as plain numbers. Rock on the round is steered round if there
  is room within 8 m; rock on a level is not looked for.
- A full lap was run with him beside the lead dray and the arch, the fins and the dry bed standing: it touched nothing.
