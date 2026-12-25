# Parkour (binding; target: playtest 8, C.3)

The player asked for a more physical game (climbing, jumping, rooftop shortcuts, chases), and now for more parkour. They play **on a phone first**, then with
an Xbox controller. What exists: `move/` (leap, vault, ledge, ladder, pipe, rope line, slide, roll; roof routes; six set pieces). It works one move at a time.
This round makes it flow, and gives it a place no other city has.

## 1. Flow
- **One button and the stick.** No new button. Jump, held a little longer, holds on. The game reads what she's plainly going for; generous windows; the help
  setting (`help`) widens them. With a thumb on glass it must feel as sure as with a controller.
- **New moves**, each with its own readable animation, sound and rumble: wall run (along a wall at a run, 1.2-1.8 s), wall kick (off one wall to the other or
  up to a ledge), hang on a ledge and shimmy along it, swing from a bar (signs, lamp arms, scaffolds, hoists: let go to fly), slide down poles and lamp posts,
  bounce off an awning, run along a beam or a wall top, drop and catch, leap from height with a roll that keeps her speed.
- **`flow`** 0..1: every move that follows cleanly on the last raises it; standing still, a stumble or a fall lets it go. It makes her a little faster and surer,
  opens the camera a touch, puts a second line into the music on the beat, and lifts her scarf. Shown by the scarf and the sound, never by a meter or numbers.
- Moves chain without a dead frame: every landing, catch and swing has a cancel into the next. Falls are forgiving and quick to come back from.
- The camera leads: it looks where she's going, never into a wall, and never makes a phone player fight it.

## 2. Places
- **Lines through the city**: at least eight good lines in the plaza, streets and Low Water that use the new moves, fast for somebody who sees them, always with
  an easy way beside the hard one. Edges, bars and awnings that can be used look it (worn, brass, a scrap of cloth), without glowing paint.
- **The Stillness is a playground nobody else has.** Where it has been, everything that was falling, flying or flapping has stopped in the air and can be
  stood on: birds, a dropped tray, washing, a cart mid-tumble, a burst sack of post, spray from the pump. Her little circle of time wakes a thing as she nears:
  it starts to fall, slowly, so she has a second and a half. Paths of stopped things lead to roofs, to people who were caught, and to things worth having.

## 3. Reasons
- **Outrun it:** once or twice in a life the Stillness surges and she has to run for it over the roofs, with somebody's life or post at stake. Announced fairly;
  losing costs something and never ends a life by itself.
- **Herself:** her own best run of each line, from this life or the last, runs beside her as a pale courier. Beating it is the race; no ranking, no stars.
- **The high post:** some parcels go to a window, a roof or a belfry, and are quicker over the top. Real chases with people from the sides who have her post,
  or want it, across the lines, ending in a talk, a tussle or a clean getaway.
- Tamsin teaches: one short optional run introduces wall run, bar and awning by doing.

## Contracts
- `W.routes` gains `bars: [{ a, b, kind }]` (level, 2.2-4 m over somewhere to land), `poles: [{ x, z, y0, y1, r }]`, `bounces: [{ x, z, hw, hd, yaw, y, up }]`,
  `beams` (as spans, narrow), and `stopped: [{ id, pos, half, taken(), wake() }]`: platforms that exist only where the Stillness is. Walls need nothing.
- `G.player.move`: `flow`, `on('move', fn)` with `{ kind, at, clean }`, `stats`, `lines` (a recorder and player of runs: `rec.start(id)`, `rec.stop()`, `ghost(id)`).
- **feel** owns `move/mover.js`, `move/field.js`, `animation/clips-climb.js`, the camera's roof and parkour behaviour, input reading, sound and `flow`.
  **lines** owns `move/routes.js`, `move/high*.js`, new `move/still-path.js`, `move/runs.js`, world pieces, surges, chases, high post, ghosts, Tamsin's run.
  feel's first commit is working stubs of the contract and one bar, one pole and one awning in the plaza to test with.
- Interface follows `LOOK.md`: few words, no boxes, no meters. Nothing here blocks the story. Plaza draw cost may rise at most 3%.

## As built: how she moves
- **One rule:** hold the button to hold on, let go to go. A tap is as good: she takes hold of what the leap was plainly for, and the next tap sends
  her on. `move/mover.js` walks, leaps, vaults, climbs and lands; `move/tricks.js` has walls, bars, poles, hanging, cloth, coming down on
  somebody, and `flow`. The table `EASE` at its top, and `HELP` in the mover, are all that the Climbing help setting changes: how near is near
  enough. With it off, a catch must be held or pressed for; with "a lot", what a leap was for is caught by itself.
- **A leap is worked out before it is made** (`plan`, `_reachFor`): small turns and changes of pace are tried, and the surest thing to come down on or
  take hold of wins. A press a little early waits for the edge or the bar, a little late still counts (`grace`). Off a wall, a bar or a pole she only bends
  for something worth reaching (`_aim`).
- **Nothing is dead:** a press in the second half of any move is kept for the end of it; a roll can be leapt out of; a press before landing leaps
  on the very next frame. A roll that was meant (held, or pressed as she lands) loses no speed and doesn't hurt from up to about 6.6 m.
- **Leaning and hanging** are `env.tilt` (degrees, animator.js) over the clip's own line; hands and feet go to real edges through `env.reach`.
- **`flow`** is fed by `did(kind, clean)`. It gives a tenth more pace, a little more reach and height, a wider lens, a scarf that lifts, and the courier's
  round in the music (`CUES.run`, `Score._stride`): bass, then tune, then the second line; every move is a note in it, on the half beat.
- **The camera** (`Mover.view`, `FollowCam`): from the open side of a wall, behind a swing, over the edge and down a pole, round to face her when
  she lets herself down. `auto.wide` stands back for things that need seeing whole, further on an upright screen.
- **Down on somebody:** `move.prey = { pos, struck }`, strike in the air; a fight begun in `struck` opens with the blow.
- **Tools:** `tools/flow.cjs` (every move, by pad and by thumb, three skills, three settings; `--shot` for strips; `--monkey` for lost or stuck),
  `tools/gym.js` (things to climb on), `tools/climb.cjs` (one scenario, frame by frame).

## As built: the places and the reasons
**Lines** (`move/lines.js`; what holds them up is drawn there too). Nine: the Builders' Way Up (three irons, a stage, the roof), the Market Roofs, Down the
Mast, the Watch's Pole, the Long Wall (wall, kick, two ties over the west street), the Old Round (plank, belfry, bell rope), the Long Line; and over the
canal, the Fish Quay's three awnings and the Gulls' Wall. A runner's plate on a post says where a good way starts, a scrap of cloth what can be held.
- `move/runs.js`: passing the plate at a run starts the recorder; nothing is said. Whoever has run it before has a pale courier beside her: her best, from
  any life (`lhd-lines-v1`, wiped with a new game). One line of text at the end, and only when there is something to say.

**The Stillness** (`move/flights.js` where, `still-shapes.js` what, `still-path.js` how). Ten flights of eight to eleven things. Each starts within a step of the
ground and climbs away from the plaza, so wherever the edge is, what it has passed is whole. They are asked of the Stillness's own map (`t.m > still.e`), so
they come and go with it, a surge included. A thing is *held* until she is on it, sinks for 1.3 / 1.7 / 2.7 s (help off / some / lots), goes, lies there, and is
*put back* once her time has left it alone. Each one she wakes lends her 1.7 s in the grey: over them she can go a good deal deeper than on foot.
At the end of each is a find, once a life (`still.people.S.finds`). One plain mesh a flight, no cost at all until the edge has passed it.

**Reasons.** All of it stops with the Action switch, none of it blocks the story, and only one thing has a clock at a time (`G.high.run`).
- `surge.js`: on day 34-57 and again on 66-90 (in practice 40 and 70). The morning page says it is restless; then somebody is at the end of a street, and it comes
  along the ground at her own running pace. Every metre up is worth 1.15 m of start. In time: they are home, and say so. Not: they stand there stopped until somebody
  gives them a turn, or the next day. If it has her: two hours, and most of her wind. Never the end of a life. Flags `surge1`, `surge2`: `told` or `left`.
- `chase.js`: once a life a letter goes out of her bag and up a ladder (day 26-61), once somebody comes after her for one (from 40). `WOULD` says who, for each side:
  always from the one that likes her least. A talk, a tussle (`G.fight`), a dive, or let it go. Flags `chase_watch|share|mend`.
- `high-post.js`: from day 6 one letter a day says "top window". The slot will do; the top is worth more, and a step in the round.
- `teach.js`: ask Tamsin how they get about so fast. Three parts, each shown first by a kept run (`teach-runs.js`, made by `tools/lines.cjs --teach`).
- About six minutes of a life if she does all of it.

**Checks:** `node tools/lines.cjs [--only lines|air|names] [--by pad,touch] [--skill ..] [--help ..]`; `--shot name out.jpg` for a strip.

## As built: up the fronts (playtest 12, C.7)
Running at a house and pressing jump used to be a foot on the wall and a bounce off it: from 7 of 111 places did that lead anywhere high. Now 109 of them go to the roof, in about 3.6 s, with
one press and the stick held at the wall (`node tools/fronts.cjs`; the other two have a bench before them).
- **What there is to hold** (`move/fronts.js`): every sill, ledge, hood, beam and cornice on the front of every house, read from the triangles they are drawn with before those are sent off, as
  `field.js` reads the roofs. `W.frontsAt(x)`: the plaza's 40 houses, or the Low Water's. Nothing to write down when a house is changed.
- **Going up** (`move/scale.js`, mode `scale`): towards the wall is up, along is along, away is down, and nothing needs holding but the stick. The button is a longer reach; with the stick away
  from the wall it kicks off. She reads the wall once (`_wayUp`: every hold's distance from the roof), so that at the end of one way she goes along to the next. A press on the way to a
  wall waits till she's there (`frontQ`). There is always a way down: a hold, a short drop, or she lets go. From the edge of a roof, hanging, away goes on down the front.
- **Blown letters** (`move/blown.js`, `G.action.blown`): three on every played day, on ledges she can climb to. The outside is read; it's a breath of wind and a little from whoever it was for;
  every fifth is another turn in her spring. The first is part of the first day.
