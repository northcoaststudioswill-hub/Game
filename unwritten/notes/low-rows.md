# The Low Country: the Sleeping Rows

`src/low/sites/rows.js` and `src/low/sites/rows/`. To be folded into WORLD.md at the merge.

### What it is

Everywhere else the jars are broken or their voices are gone. Here 484 of them stand whole, as they were set
down: thirteen long rows on a slow rise south-west of the road from the Way-House, every jar looking at the one
spot where the road comes in. They hum, very low. He does not notice until it stops.

Never said: why these were left, what quieted the others, what waking one would mean. At the end of it none of
them wakes, and the text says so and nothing more. No foe, no Ouren, no Maker, nobody named.

### How it plays

- **The hum.** Each row has a low note of its own, and ten of the thirteen are sounding when he comes. A sprint, a
  blow, a dodge, the ray or a hard landing near them and they stop, all at once. Some three seconds of quiet and
  they come back, the far rows first. Running at the ordinary pace only sounds louder than they do. The first
  time he hushes them after hearing them a while, one line says so.
- **The note.** Lay a hand on the first jar of any row and its note goes along the row, jar to jar, as light in the
  mouths and a soft ring. It runs a few jars ahead and waits for him. A noise puts it down into the jar it was in
  and it comes up out of the same one. Leave it far behind and it goes out: sound the row again.
- **The three that do not hum** (the 3rd, 6th and 9th). The note stops at the jar before what is wrong, and stays
  there until that is put right, then goes on from there.
  1. The next jar is full of sand. Two scoops.
  2. The next jar has been turned on its foot, and gives not quite the same note: the two throb together. Turned
     (left and right), the throb slows as it comes round and is still when the stamp faces the way the others do.
     A second one, further on, is out the other way. The throb is in the light as well as the sound.
  3. There is no next jar, only the ring worn in its block. He stands in the ring, keeps still, and the note goes
     through him and on, warmer.
- In any order, no way to fail, everything kept. The sloped stone where he rests shows all of it: a dot to a
  jar, the silent rows dark, the note where it is, a hollow dot where there is no jar.
- **The end.** All of it stops. Then every row takes the note up, out to the last and back, along the rows, and
  three slow breaths together; and the dust goes up off their shoulders. Sets `FLAGS.rows`.
- **After.** The glazes stay clean, all thirteen rows hum, the light in the mouths is stronger and warmer, the
  worn ring keeps a light, and one light goes over the field each dusk he is there. Rows can still be sounded.
- **Behind the last row** there is another, nine pots a hand high, one put back upside down.

### The row-keepers

- **Dividers** (4). Two clay legs on a pin, walking a row the way dividers do, four steps to a jar, touching the block
  at each. At the empty place it touches, touches again, goes back a jar and tries once more. It touches his foot
  if he stands in its way.
- **Whisks** (9). A bound bundle of dry stalks sweeping round the jars' feet. One clears the sand he scooped out. If he
  keeps still by a row it sweeps round him.

Both stop in a hush (the whisks fall over) and stand all night. Ten journal notes (`rows/notes.js`).

### How it is built

- `field.js` everything set out in polar round one point, F; the land's patch from the same numbers. No THREE.
- `jars.js` one turned profile; height, girth, shoulder and belly per jar in the vertex shader with true normals, the
  glaze in the fragment shader. Three instanced meshes (close, near, far), sorted again when he has gone 1.2 m.
  `dyn` holds each jar's glow, dust and warmth. Seen from outside: two triangles a jar, cut to its outline.
- `stone.js` sills, walk, posts, the plan, the cut stone. `song.js` the note, the faults, the end. `voices.js` all of
  the sound. `keepers.js`, `dust.js`, `notes.js`.
- `low/sites/rows.js` the hum and the hush, light, saving (`unwritten.low.rows`), the rest (`RESTS.rows`).

### What it costs

About 96k triangles by the rest, 111k in the thick of it (of them 60k the far jars), 13 draws; 5 of those cast shadows,
16k to 39k triangles more. The far view: 968 triangles, one draw. `update` 0.04 to 0.08 ms, 0.12 ms with sound running. Built in
33 pieces, the longest 5 to 7 ms (software GL machine). No lights.

### The second pass

**Every jar a made thing.** Four hands threw them, and each had its own band, stamp and way with a rim. In the
glaze shader and from the jar's own number: a lean, an oval mouth, throwing rings, glaze run into beads above the foot,
the marks of the fingers that held it to dip it, a bare scar where it touched its neighbour in the kiln, and on some a crack filled
with pale clay, thumbed smooth. One (the 5th row, the 10th jar) was in the middle of being mended: its cords are still
round it and the stool and the bowl are there (`left.js`).

**The ground** (`ground.js`) is swept in arcs, a broom's reach at a time, over the way along each row, trodden down
the middle, and it takes his footprints.

**Hours** (`hours.js`). First light: breath stands over the mouths, and each row as the light gets to it gives its note once
(`dawn`). Last light: every stamp in the field catches the sun at once, but only from the place where the road comes in (`dusk`).
Night: the nearest come up and go down to his breath, if he keeps still (`breath`). After the end: a jar he brushes by answers.

Canon added: four makers' hands, unnamed; the stamps were set to be seen from the one place; they were swept and mended
where they stood. Never said: by whom last.

The second pass costs 28k near triangles and two draws (`rows-swept`, `rows-left`), and more in the jars nearest him.

Checked by `tools/checks/low-rows.mjs`.
