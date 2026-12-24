# The Hod, and the plumb

`src/low/hod/` and `src/gameplay/plumb.js`. Checks: `node tools/check.mjs hod plumb`.

## Canon

- **The Hod** is a hill that walks. The Makers built it to carry beds of land out and lay them, and it is still carrying the
  last. It goes round the plot pegged out for that bed, east of the Blank. The bed is held on its back by three fired pins, so
  it cannot put it down. It has worn itself a path.
- It does nothing to him. If he stands in front of it, it waits, and looks. Whoever wants it to stop has to climb up there and
  break the pins out, and it plainly feels each one.
- With the last pin out it carries the bed in, lays it where the cords say, and folds up beside it. Things grow on the bed.
- **The plumb** is a mason's bob, hung on three sticks by its round by someone who meant to come back. It goes where he sends
  it and stays until he calls. After the bed is laid it comes back to him heavier.
- **Never said:** who pinned the bed down, or why; whether it is glad; whether, at the end, it is asleep; who hung up the bob.

## How it plays

| | |
|---|---|
| `walk` | One leg off the ground at a time. That leg's joint is open and lit; the other three are shut, and the plumb rings off them. A throw let go while the joint was lit always counts. |
| `kneel` | The plumb in an open joint: that corner comes down to where he can jump and take hold. 24 s, or until he calls it back. |
| grip | About 13 s hanging still; faster climbing, much faster while it shakes; none on the hard bed half way up; back on top or on the ground. |
| `shake` | A second's warning (groan, rumble, caps beating), two of shaking. Hold Interact, or be thrown. After each blow on a pin that leaves it standing, when one breaks, and every so often while he is up there. |
| pins | 3 each: light 1, heavy 2, a full heavy 3. |
| `lay`, `rest` | The end of it; saved as `hodLaid` (1 + the side of the plot it stood on). Two pins at most are kept over a reload (`hodPins`). |

Focus (LT, Z) with no foe to hold keeps the view on it, and on the lit joint (`targeting.js` `watch`).

## How it is made

- `body.js` `Hill`: one function of angle and height is the mesh, what his hands are put on, and what he stands on. Beds come
  out of the master column, each with a sharp ledge; gullies are cut down through them.
- `shape.js`: colliders that ask its matrix where it is. `Shape.hits` is what the camera asks.
- `hod.js` `before(dt)` runs ahead of the controller's step, so the ground has moved before he stands on it. `rider.js` takes his
  place on it before the move and gives it back after.
- Controller state `cling`; animation layer `cling`: hands locked to holds that are let go and moved one at a time.
- About 27,000 triangles close by. Not drawn when it is behind the view.
