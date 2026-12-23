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
near side for good. If he leaves or comes apart before the last try, it all starts over; the last try waits for him.

### How it is built

The land is let down out of the way under the page, and what he stands on is the sheet: one walkable shape
(`page.js` `Sheet`) whose edge is read from the same field that cuts the mesh, so what looks gone is gone.
All the drawings are one wash mesh and one ink mesh. Each wash vertex knows how finished it is, and the shader leaves
off the rest in ragged hatching. `uFill` finishes a part further; tracing and the walls both use it.

The Corrected is an ordinary Draft handed to `drafts.spawn({ make })`. Its other tries only have their lines drawn,
posed from what the inked one did a few redraws ago.

### Costs

Near: 32k triangles in 11 meshes, the figure 4k more once finished; Drafts not counted. Far: 1.5k in 2 meshes.
Update about 0.02 ms, the Corrected about 0.1 ms with its tries (software renderer, headless).
