# The Climbing Kiln

`src/low/sites/kiln.js`, `src/low/sites/kiln/`; test: `tools/checks/low-kiln.mjs`.

## Canon

- The Makers built it up the side of the country's one hill: a fire-box, five chambers one above another, a flue and
  a stack. Fire at the foot; the heat drawn up through every chamber.
- It still holds one firing's heat, and lets it go a breath at a time. Nobody lit it lately. Nothing says who did.
- The Stoker is a tool: a pole hung over a post, a charging fork at one end, a clay weight at the other. It minds the
  hearth of the top chamber. When he comes in it minds him.
- Behind the stack, in the last rock of the hill, there is a door facing north, shut, with light in its seam. The game
  says that it is a door, that it is shut and that there is light round it. Nothing says more, here or anywhere.
- The watcher's seat in the yard: somebody sat through the firings and read five small cones. Not who.

## How it plays

- **The yard.** Roads from the west, south and north-west end here. Cordwood, saggars, the seat with its pot of coals
  (the rest). The fire-mouth is the only way up: every scarp is too steep and too tall.
- **The climb**, about 30 m: up the throat into chamber 1, whose south side is down; the south terrace, a pier, 2's
  buttress, over 2's back; the crack across it (fall and you are in 2, which has a door out to the terrace); in at the breach
  in 3; over its coals on stacked saggars (the coals burn, and can be walked out of); north door, pier, a gap in 4's terrace
  (fall and climb out either side); between 4's bag walls; up the throat into 5.
- **The breath.** Every 7.2 s one goes from the fire-mouth to the stack at 13 m/s. Where it passes close (`ZONES`: two
  throats, the crack, the coals, 4's floor) it burns for a second, 12. The slots brighten and it is heard rising below 1.2 s before.
  Behind a bag wall it goes by.
- **The Stoker**, 54 hp, about 80 s. The fork up is the weight down, where it can be hit.
  Slam: step aside; or strike as it falls, and it is thrown back and open. The fork lies stuck after and can be hit.
  Sweep: jump it. Toss: keep moving; coals lie burning. Stoke: the hearth throws a ring of heat; get far off, or
  over it. A damper struck (two, by the flue) cuts the draught: the hearth sinks, the breath stops, and it goes to lift the slab
  with its weight on the floor. Below 45%: quicker, the sweep comes back, three coals, coals along the slam's line.
  He can leave by the throat; after 5 s it goes back to its work, whole.
- **Beaten**, it rakes the coals level and lays the fork down. The kiln goes out over a quarter of a minute, the smoke
  thins off the stack, the slab in the south door goes up, and the glaze pings as it cools.
- **The brow**: the flue (steps either side) leads onto 5's back, the lookout: the line of domes and the whole country west.
- **Down**: over the chambers' backs or terrace by terrace, each a drop he cannot climb again.

## The detail pass

New canon, all of it things left lying:

- What failed in the fire, and the ash, was tipped down the hill at five places. Three bowls that sank into one were carried down
  from the lowest tip and set upright.
- Wood went up the north side on sleepers laid into the hill. One load is still tied on its sled, part way.
- In the yard: clay as it was dug; a ring it was trodden soft in, with the prints dried in it, all going the one way; boxes made of it,
  drying on boards, never fired.
- Every chamber has been mended, in whatever brick there was.
- **After.** When a gust comes over the hill the cold kiln sounds, chamber by chamber from the bottom, at the fire's old pace and in its old
  order, and breathes ash from its stoke-holes. By night the ash-glass on the brick holds a little light.

- `fired.js`: soot, ash-glass, courses of brick and stone, ash and clay on the ground, all in the shading; a vertex's `aSed.z` says which.
  `stain(k)` puts soot where the stoke-holes, doors and the crack would. `spoil.js`: the tips, the way, the wood, the clay.
  `cold.js`: the wind. The tips are in the ground's height (`plan.js` `TIPS`), each where the wall over it is tallest, so none is a way up.
- **The Stoker.** At the camera's true height the raised fork is out of sight over his head. So the floor says it: the pole's shadow
  draws in along the line, coals light the place they are coming down on, and the hearth draws dust in and lights as far as it will
  throw (`stoker.js` `_marks`). The pole bends, and its fork comes after it and goes past. No number in `stokerConfig.js` changed.

## How it is built

- `plan.js` has every number, in the kiln's own frame: s up the hill, p across it (south +). The ground, the colliders, the
  pictures and the tests read it. No THREE in it.
- `shapes.js`: oval walls, floors and backs as collision shapes. A back's low west end is closed to him (`mind`) unless he
  comes from above, so the climb cannot be cut short; its underside is as low as his head cannot reach.
- `collide.js`: laid floors, scarps, steps. The ground patch keeps under all of them.
- `geo.js`: a chamber's shell is a grid with cells left out where the brick is gone (`holeOf` in `build.js`) and rims put
  round what is left. Bricks use only the warm beds of the fired-clay column; its turquoise is the ash glaze on the crowns.
- `heat.js`: one clock, the game's (`shared.uTime`). Embers, flames, sparks, smoke and damage all read `breathAt`.
- `far.js`: two meshes of the same outline. It also lowers the far land sheet's samples under the kiln. The kiln's
  materials take a fifth of the haze's strength, so it can be made out from the Way-House. The smoke shows always.
- `stoker.js`, `stokerConfig.js`, `foe.js`: the fight, its numbers, and the Descent's FoeLink with a parry of its own.

## Costs

Near: about 145,000 triangles, 29 objects of which about 25 are drawn at once (before the detail pass 113,392, 27 and 23). Far: 2,754 triangles, 2 meshes, and the smoke.
Update: 0.005 ms, 0.02 ms in the fight. Building: about 300 ms in 66 pieces on a busy machine, the big merges 12 to 23. Before the detail pass, measured the same way: 128 ms
in 55, the longest 10.

## The test

From the road to the top and down on the controller, with the breaths timed; that the breath burns and a bag wall keeps it
off; coming apart in the top chamber; the fork met; the fight won by blows and dampers; the door; the lookout; the way down; the three finds; the wind in it; a reload.
