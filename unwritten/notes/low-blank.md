## The Blank (the Low Country, north)

*Code: `src/low/sites/blank.js` and `src/low/sites/blank/` (`plan.js` where things are, `page.js` the sheet,
`drawing.js` line and wash, `drawings.js` the drawings, `written.js` the drawing stone, `keepers.js` the Drafts that
live there, `fight.js` the island, `figure.js` what it leaves, `far.js`), `src/drafts/corrected.js` the new kind.
Check: `tools/checks/low-blank.mjs`.*

### What it is

The Makers wrote the land. North of a line set in stone they had not got to it yet. Past the kerb there is only the
page, ruled and squared up, and what they had begun on it: a colonnade that thins to its construction lines, a stair
whose landing was drawn before its middle was, a house with one side, a hill with only its outline. Some of it was
rubbed out again, right through. The Drafts are at home here. Nobody says what stopped the work.

In the squares at the page's far middle is a figure tried three times in the one place, no try rubbed out for the next.

### How it plays

- **The drawing stone** on the written side is his rest. His light comes back quickly beside it once it is lit, and
  slowly anywhere on the page.
- **The rub** lies across the road, about six metres wide. Written over, or walked round by its east end.
- **The stair** stops short of its landing; a written line reaches it. A kept line lies there, back after a rest.
- **The Drafts** are in two groups, by the house and by the hill. They trace columns (what they trace fills in, and
  slips back in a couple of minutes), copy each other, groom, take the hill's measure, and come to the edge of a gap to
  copy him across it. They turn on him if he walks right up, raises the arm close by, or strikes near them. If he holds
  a pose they come and draw him.
- **The ring** goes all the way round the island. The only way over is a line of his own.
- **Falling** into anything rubbed out sets him back at its near edge. In the fight it costs 8, and never his last.
- Writing is learned on the road before he gets here. If a save has it missing, the page gives it to him.

### The Corrected

Three tries, one of them inked; the others are lines, a beat late.

| it does | he can |
|---|---|
| strikes, then strikes again as one of its other tries, from somewhere else | dodge, or turn the stroke |
| rules a line across the ground and pushes it (two, crosswise, later) | jump it |
| puts the heel of its hand to the page: squares grey for 1.5 s, then go; back after 15 s | get off them |
| rules two walls either side of him and sends its arm down between | step aside, or break a wall (blows, ray) |
| rubs itself out and draws itself again far off, mending | the ray, or any blow |

A written line holds it for three seconds. When its strength goes it gives up a try, twice. Squares are never rubbed
out so that the island comes apart. Staggers can not be chained: just up from one, only a turned stroke moves it.

The last try does not fight. One line through it finishes it, and so do four blows. The ink comes off, and it is drawn
once more at the size the squares were ruled for: eleven and a half metres, in red bedded stone. The ring closes on the
near side for good. A try it has given up it
does not get back when he comes apart or walks off: it gets up again with the ones it has left (kept in
`unwritten.low.blank`), until he rests anywhere but at the drawing stone. A square going, or a fall, puts him down on
whole ground well in from the edge and well off from the Draft, and no blow carries him over an edge.

### How it is built

The land is let down out of the way under the page, and what he stands on is the sheet: one walkable shape
(`page.js` `Sheet`) whose edge is read from the same field that cuts the mesh, so what looks gone is gone.
All the drawings are one wash mesh and one ink mesh. Each wash vertex knows how finished it is, and the shader leaves
off the rest in ragged hatching. `uFill` finishes a part further; tracing and the walls both use it.

The Corrected is an ordinary Draft handed to `drafts.spawn({ make })`. Its other tries only have their lines drawn,
posed from what the inked one did a few redraws ago.

### Costs

Near: 66k triangles in 12 meshes (32k in 11 before the second pass), the figure 4k more once finished; Drafts not counted. Far: 1.5k in 2 meshes.
Update about 0.02 ms, the Corrected about 0.1 ms with its tries (software renderer, headless).

### The second pass

**The paper.** It is a sheet now and has a surface: laid lines and the chain lines across them, tooth, the joins where
one sheet was pasted to the next, the pin-holes at their corners, lines rubbed out that can still be seen, a smear where
the side of a hand went across, a grey patch where someone knelt. `wear.js` bakes these (graphite, rubbed, walked) into
one small texture. Its near rim is lifted off the written ground and torn, with weights set along it to hold it down;
along that margin somebody tried out the washes for the cliffs, a contour at a time.

**Studies** (`studies.js`): an arcade in five stages of finish, the last only its centres and radii; a line of trees,
one inked, one in pencil, the rest scaffold; nine jars from a turned one to a circle; a page of hands; a figure's stance.
They draw themselves on as he comes and slip back, slower, when he goes. Once the figure is finished they stay on.

**To find:** two feet marked on the page beside a staff ticked off in heads: stand in them and keep still
(`lowBlankStood`). The peg everything was measured from (`lowBlankPeg`). On the back of the house's one side, the
whole house, small (`lowBlankHouse`).

**The Corrected** carries weight: it dips before a blow, steps into it, is dragged after its own arm, rocks back; its feet are
heard, and felt close by. Layered over its poses (`weight` in `corrected.js`); no timing of any hit was changed.

Canon added: the sheet was pasted up, pinned and weighted; they knelt on boards; they checked a height by standing a
person at it. Never said: whose hands, and why the peg was left in.

**The two sides of the page** (`blank/flanks.js`). The page gave out to bare ground both ways. *West* (607..647, -115..-137): where its
sheets were made. A stone vat with the last of the pulp dried in it, the mould leaned on it, three racks with the sheets still over their
rails, a pile under a board and two stones, and five that blew off, each under a stone. *East* (777..804, -121..-141): pegs and a cord round
as much ground again, the first sheets down and one not pressed flat, a roll of them, the weights set out ready in a row, the paste hard in
its tub with the brush in it. Told once at each (`lowBlankVat`, `lowBlankNext`). Never said: why they stopped. Two meshes, no new materials.
