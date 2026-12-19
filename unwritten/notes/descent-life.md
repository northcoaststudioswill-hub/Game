### What lives down the stair (the Descent, life part)

The rule of Kolu's Way holds all the way down: nothing on the stair or out on the low country is an animal
from anywhere else. Each thing that moves is something the Makers left at the foot of their stair, woken, and
it does what it was made for. Down here what they left is the work of building and measuring: the ties that
hold the parapets together, the frames they stepped their ground out with, and the thing they sounded their
jars with.

```
cramps (wall ties)    ──▶ walk the parapet tops corner by corner; drop into empty sockets near him; lie
                          across the broken ends of the wall after dark; creak in the heat; hold when he lands hard
paces (pace-frames)   ──▶ step their survey lines between marker stones, a stride a time; wait for him, go
                          round him, lie down flat if he runs at them; stand in sheaves at their markers at night
the Striker           ──▶ the long-hafted clay striker the jars were sounded with; strikes him, listens,
                          strikes again harder; at dusk sounds the ring of stones round its round
cramps ──hide from── him;  paces ──go round / lie down for── him;  the Striker ──listens to── what it strikes
```

- **Cramps.** Across the joints along the top of the stair's parapets the Makers let in hourglass-shaped ties
  of dark fired clay, a hand long, one half in each block, to hold the two stones together. Most lie in their
  sockets and are part of the wall. A few are loose: they walk the wall top corner by corner, swinging one
  end round and then the other, the way you walk a block too heavy to lift. Near him a loose one hurries to
  the nearest empty socket and drops into it with a grind and a click, flush, and is any other cramp; with no
  socket in reach it presses itself flat and keeps still, and comes up again once he is well away. In the
  heat of the day the stones swell, and the cramps along a stretch of wall ease up a hair one after another
  down the wall, a dry creak running along it. He comes down hard on the stair and the cramps beside him creak
  all together and grit runs out of their joints: they are holding. After dark the loose ones go to the
  broken end of the wall where a stretch has fallen and lie across it side by side, holding on to a joint that
  is not there any more; in the morning they go off along the wall again.
- **Paces.** The Makers measured their ground with pace-frames: two straight legs of fired clay, ticked along
  their length, pinned at the top in a glazed knuckle and opened a stride apart. Out on the low country round
  the loop they still walk the same lines every day between squared marker stones: plant one foot, swing the
  whole frame round on it half a turn, plant the other a stride on. Their feet have worn a row of small round
  dints into the ground, a stride apart and dead straight: somebody's survey, still being kept. At the end of
  its line one stands open over the marker, one foot either side, then turns on the spot and goes back. He
  stands on its line and it comes to a stride off him, closes its legs and waits; if he stays it goes round
  him, out to the side and along and back onto its line, the way you get round a tree when you are measuring.
  Come at one quickly and it folds and lies down flat, a stick on the ground, until he has gone. Where two
  lines cross, two coming to the crossing at once, one stands back folded while the other steps it. At dusk
  they go back to their marker stones and stand folded, leaning together in a sheaf, until it is light
  enough to measure again.
- **The Striker** (the hard fight, in the round below the ruin row). The Makers did not hear their jars by
  guessing: each was struck, once, at dusk, and they listened to what came back (the ledger stone's words:
  settled, still sounding, blank). This is what they struck them with: a long haft stood on its end, its grip
  bound with cord, and a heavy head of fired clay across the top, a band of glaze where the haft goes through
  and its two struck faces worn pale. Woken, it does what it was for. It strikes, and bends to listen. He has
  no chamber, so struck he gives it nothing back, and it strikes again, harder. It gets about by hopping on its
  foot. Its stroke from above leans it back (the head flickers as the stroke is decided) and then it falls
  forward round its foot and the head comes down a haft's length off; met as it falls, by a blow begun after
  the flicker and facing it, the stroke is turned, the head goes past him into the floor and the whole of it
  goes over on its side, open. Close in under it, it leans low and swings its head round its foot at shin
  height, or rises on its foot and drops so the floor jumps round it; both are jumped or dodged. Worn below
  half it strikes twice running. It never leaves the round; if he does, it goes back to its place and mends a
  little. It is set back whole when he rests or comes apart. At dusk, if no one is fighting it, it goes round
  the ring of short stones at the edge of the round and strikes each once and bends to it; none of them gives
  it anything back. Beaten, it rights itself, stands a moment, and comes down on its own head, and the note it
  gives is clear and long; it lies there listening to it and does not get up again. That opens the way home.
  *Why not a Draft:* a Draft cannot hold a shape on written ground and will not cross the last line, and the
  stair and the low country below it are written (laid stone, Ahn-Meru's domes); whatever guards the round has
  to be something the Makers made and left.
- **If he comes apart down here** he wakes at the rest area at the stair's foot, whole, and the Striker is
  set back at its place. Nothing else is lost.
- His notes on all three go in the journal under *Small lives*.

#### For the merge

- `src/descent/life/ground.js` is the one place the life part asks where the ground is. It takes the level
  part's `groundAt(x, z)` (and `parapetTop(x, side)`, `parapetRuns(side)` if offered) from the DescentLevel
  instance or from level.js's exports, and falls back to a stand-in built from plan.js for what is missing.
- `src/descent/life/foe.js` is the one place the Striker meets the game's combat: it puts a stand-in in
  `game.cairns` (which main.js's blows, shockwaves and ray, and targeting.js, already test), uses the Drafts'
  `parried` test, and copies the Drafts' `hurtPlayer` rules. Swap it for the combat part's spawn API.
  `strikerConfig.js` holds every number of the fight.
- `life.setRest(rest)`: `rest.respawn(game)` is where he wakes after coming apart (a stand-in places him on
  the rest floor if it is missing); `rest.onRest` (a list, or a function to chain onto) sets the fight back.
- `life.onArenaWon`: a list of callbacks for the win (the level part's `openDoor()`); called again at
  register with `{ restored: true }` when the Striker settled in an earlier session.
- main.js: one hunk in the player's 'collapse' handler asks `descent.life.collapse(this)` first.
