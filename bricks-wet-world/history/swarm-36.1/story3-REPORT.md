# Act Three, the ending, and every climb · build 36.0

Lane: the Standpipe, Lost and Found, the Floatie Run, the Sprinkler Garden, the Buoy Line, Act Three and what comes after.
(Acts One and Two and the Pump House pistons belong to another lane and are not touched here.)

How things were measured: a bot that plays Brick through the game's own input path (keyboard events into `readInput`, then
`sim(1/60)`), so every jump below is a real jump with the real physics, collisions and moving platforms. One sim step costs
0.9 ms on this machine, so whole climbs were played, not estimated. Scripts are in this folder (`botlib.js` is the bot).
"Before" is `bots/game25.html`; "after" is `work25.html` with `patch.py` applied.

`patch.py` makes 14 exact, single-match replacements. `python3 patch.py work25.html out.html`.

## Ranked findings

### 1. Bounce pads only worked if you happened to be holding jump (fixed)
- Where: `step()`, the bounce line. It hits the Floatie Run's pad (182,-338), the Lost and Found beach ball (-144.5,-413.5),
  and every other pad in the game (pool umbrellas, yard trampolines, the washing line).
- What was wrong: a bounce set `P.cut=false`, so the variable-jump cut applied on the next frame. Not holding jump at that
  instant halved the launch speed. Measured rise off the Floatie pad: **1.43 m not held, 5.01 m held**. Brick's own jump is
  2.93 m, so an un-held bounce was weaker than not using the pad at all. Nothing in the game says to hold jump, and the pad
  is low enough to walk onto, which is exactly the case that fails.
- Effect: the first float is 4.3 to 4.9 m above the pad (it bobs). Not held: reached in 0 of 8 bob phases, with or without a
  double jump. The flip-flop is 5.3 m above the ball: unreachable un-held. So the Floatie Run and the flip-flop bills looked
  impossible unless the player stumbled on the hold.
- Change: the bounce sets `P.cut=true`. A bounce is always the full bounce. One token.
- After: 5.01 m held or not; pad to float 1 succeeds in 8 of 8 phases un-held; ball to flip-flop succeeds un-held.
- This is a rule change, not a geometry change: **mine**, see the end.

### 2. The Standpipe's last gap had a hidden ceiling (fixed)
- Where: the third missing step, between steps 15 and 16 (tops at y 27.55 and 30.31), under the red cap at (140,-415).
- What was wrong: the cap was 4.7 m in radius and its underside sat 1.2 m above Brick's head on step 15. The straight line
  from step 15 to step 16 passes 4.44 m from the pipe's centre, under the cap. Brick's head hit it 1.22 m into the jump
  (traced: rise stops at exactly cap underside minus his height) and the jump died. Before, on that one hop: running
  take-offs at 0.15 and 0.45 m from the edge ended in a fingertip grab on step 16, 0.9 m from the edge fell off the pipe
  (the ground is 23 m down), and only an early take-off (1.2 m or more back) cleared it. A double jump did not help: the
  ceiling stops it too. The two lower gaps, identical but with open sky above, passed every running take-off.
- Change: the cap overhangs the pipe by 0.7 m instead of 1.5 m (radius 3.9, mesh and collider together). Nothing is above
  the jump now; the pipe itself keeps Brick 3.95 m out, outside the cap.
- After: all running take-offs pass, single and double; a tight line hugging the pipe passes too. The top still has its
  ring of eight bills (radius 2.9) and the scissors.

### 3. A slot between every Standpipe step and the pipe (fixed)
- What was wrong: steps spanned 4.35 to 6.55 m from the centre; the pipe's collider keeps Brick 3.95 m out. Between 3.95
  and 4.23 m there was nothing under him. Walking from the middle of a step toward the pipe (what a nervous player does on
  a high step) dropped him through. Measured from step 3: fell, ended on the ground at the foot of the pipe.
- Change: steps are 3.55 m deep instead of 2.2 and reach the pipe (inner edge 3.0 m, outer edge unchanged at 6.55 m, same
  width, heights and angles). Bills stay at their old coordinates so their save ids do not change.
- After: from all 16 steps, walking at the pipe for two seconds: no falls.

### 4. The grand opening played on the wrong spot (fixed, **mine**)
- What was wrong: collecting the scissors starts the old finale, which stood Brick, Zeke and June on the water-tower lawn at
  (53.5,65), 28 m from the arch. The RED BILLS switch is at (52.5,66), 1.4 m from Brick's mark, and its sign stood across
  Zeke's chest in the final shot (`s3-before-finale-end.jpg`). The arch and stage were at the frame's edge.
- Change: if the opening-day stage is up, the line-up stands on it: Brick behind the podium at the stage's own speech spot
  (44.9,48.2), Zeke and June either side, facing the river. The water tower is still behind them, as the original comment
  asks; the arch post and ribbon are at their left. No stage: the old lawn spot, unchanged.
- After (`v-after-finale-end.jpg`): the three on the stage under the OPENING DAY sign, tower behind, van and Gary in the
  background. When the panel is closed Brick is standing on the speech spot, so the stage's own "The lazy river is OPEN!"
  line and confetti fire at once (checked: speech counter 0 to 1, news item sent), and the fireworks timer reads 58 s.

### 5. Neither map could show the Standpipe, or Brick standing at it (fixed)
- What was wrong: the bay view of the HUD minimap and of the phone map was fixed on (0,-215). The minimap reaches 159 m,
  the phone 150 m: nothing north of z -365/-373 or beyond x ±150/159 was on either. That is the Standpipe (z -415), the
  whole far side, the Pump House (x -230) and the Motel (x 214). Standing at the Standpipe, Brick's own arrow was off both
  maps (`s3-before-maps.jpg`). The story's pink pin was off both too, in town and in the bay, so "points at the Standpipe"
  was true in the data and invisible on screen. The phone map had no name for any of the climbs.
- Change: (a) the bay view slides with Brick once he is more than 105 m from its middle, and is otherwise exactly where it
  was; (b) a pin that is off the map sits on the map's edge in its direction, and on the phone a story pin carries its
  label; (c) the phone map names the places that had no name on it, using the names the game already has for them (the
  Standpipe, Lost and found, the Floatie Run, the Sprinkler Garden, the Pump House, the Buoy Line, Cemetery, the Back
  Forty, Glitch blocks, Dome scaffolding, the Dome gate).
- After: `s3-after-maps.jpg` (in town: pin on the north rim, phone says "the Big Scissors"; at the Standpipe: Brick, pin
  and label on screen), `v-after-maps.jpg` (the Pump House and its name on screen when Brick is there).

### 6. A save loaded on Opening Day pointed nowhere (fixed)
- What was wrong: the pin is set once, when the last section fills. It is not saved. Reloading in Act Three gave the
  scissors and the arch but no pin and no banner; the only pointer left was the text line on the pause screen.
- Change: when the scissors are out and nothing else is pinned, the pin goes on them, once. One boolean test per frame.
- After: an Act Three save loaded into a blank game: pin "the Big Scissors" at (140,-415) (`verify2-after.out`; and by a
  real page reload, `reload-final.out`). New game straight after: no pin. Finished save: no pin. (An Act Two save loaded dry does not re-pin the valve either; that is the other lane's.)

### 7. "Every top in town" survived a new game (fixed)
- What was wrong: reached tops are kept in their own key (`bww_tops`), outside the save. New game cleared the save and not
  the key, so a fresh game started with tops already counted on the board and in the Encore. Before: after New Game the
  key still held THE STANDPIPE. After: cleared, and the in-memory flags too.

### 8. The Encore said "every last thing is done" while the board said otherwise (fixed, wording **mine**)
- City Hall's board counts ten things; the Encore walked seven of them and skipped Rooms visited and Clues found. With the
  first seven done it said "The End · every last thing in town is done" while Brick, reading the board, said things were
  left. The Encore now goes on to "rooms visited (n of 46)" and "clues found (0 of 1)", the board's own words.

## What was checked and is fine

### Brick's real reach (measured, 60 Hz)
| move | number |
|---|---|
| run | 9.4 m/s (ground acceleration 72 m/s², so full speed in 0.13 s; in the air 30 m/s²) |
| jump, held | 2.93 m up; 7.68 m along at the same height; 6.58 m to a ledge 1.38 m up; 4.7 m to one 2.76 m up |
| jump, tapped | 0.89 m up; 4.07 m along |
| double jump at the top | 5.22 m up; 12.69 m along |
| landing margin | he lands on a top if his feet are within 0.6 m below it while falling, so 3.5 m / 5.8 m in practice |
| ledge grab | boxes only, never cylinders: hands 1.1 to 2.25 m below the top, pressing in; then jump climbs up |
| bounce pad | 5.01 m (see finding 1) |
| sprinkler / hydro jet pad | 8.06 m (after a ground pound onto it the launch is 33 m/s, 16 m by the constants; not played) |
| hover (hydro jet, if owned) | 1.7 s of level flight; at least 19 m along. No course needs it |
| out of water | 12.8 m/s, 2.4 m by the constants; played onto the raft, a buoy and the boardwalk |

### Every hop, after the patch
Each hop was tried ten ways: single and double jump, from a standstill at the middle of the platform and running with
take-off 0.15, 0.45, 0.9 and 1.5 m before the edge; moving platforms at eight phases each. Full table: `survey-after.out`
(before, same script: `survey.json`). Ground starts in that table only count from a standstill: the bot's running
take-off rule needs a platform under it.
- **Standpipe** (16 steps, tops 5.47 to 30.31, then the cap at 31.67): step to step is 1.38 m up; the three gaps are 2.76 m
  up and 3.1 m across. Every hop passes every running take-off, single jump included; the one standing single jump that
  comes up short (the last gap) ends in a ledge grab, and jump climbs up. No hop needs timing: the tightest are the gaps on
  a single jump, which pass anywhere from 0.15 to 1.5 m before the edge (at least 0.14 s of slack at a run).
  **Played live end to end, no teleports, from the sign to the cap: 17 hops, 29 s of game time** (`act3c-final.out`); it
  also completes on the untouched build, with one fingertip save at the last gap (`act3c-before.out`).
- **Lost and Found**: ring 7.3 (1.9 to 2.4 m off the grass), kickboards 8.11 and 9.31, noodles 10.51, 11.71, 12.91, 14.11
  (gaps 0.7 to 1.0 m), then 0.9 m down onto the duck's head. All pass, single jump. The flip-flop: head, down to the
  duck's back, 3.4 m across to the beach ball, bounce. All pass.
- **Floatie Run**: pad, six floats 1.0 to 1.4 m apart in height with 1.2 to 1.8 m gaps (the side slider swings 3 m, the
  along slider 1.2 m), then the lounger. 8 of 8 phases on every hop, every take-off. Nothing here is tight.
- **Sprinkler Garden**: the sprinkler throws him 8.06 m; flower 1 is 5.96 m up and 1.1 m off. Flowers are 0.5 to 1.1 m
  apart in height with 0.9 to 1.2 m gaps. Landing on the last flower is landing on the second sprinkler, which throws him
  to the can (6.06 m up, 2 m off). All pass.
- **Buoy Line**: boardwalk to buoy 1 is a 2.5 m gap and 0.9 m down; buoy to buoy 3.2 to 4.2 m; raft 2.9 m; crates 1.7 to
  1.9 m steps; deck; 1.6, 1.5, 1.25, 0.25 m up to the high board at 12.2. 8 of 8 phases on every hop, single jump,
  even from a standstill. Falling in: he swims, and climbs out onto the raft, a buoy or the boardwalk (all three tried).

### Rewards
Every top has a ring of bills, a "Top n of 6" banner, a line from Brick, and counts on City Hall's board and in the
Encore. The Standpipe also holds the scissors in Act Three. No course is a climb to nothing, and no bill on these five
sites is out of reach (the two bills that sit beside sliding floats are passed under twice per cycle; the four round the
high board's end are within 0.2 m of its edge). None of the five has a J token or a postcard on it.

### Act Three, start to finish (after the patch)
1. Eight sections filled through the save (`rs` all 3, valve fixed): act 3, card "ACT THREE · Opening Day", line "Act
   Three · Opening Day: get the Big Scissors from the top of the Standpipe", banner "OPENING DAY · Mayor Glenn wants a
   ribbon cut. The Big Scissors are at the top of the Standpipe.", pin "the Big Scissors" at (140,-415).
2. The scissors hang 3.4 m over the cap's middle and are taken by walking to within about 1 m of the middle (taken at
   0.6 m in the live run) or by jumping anywhere near.
3. 2.6 s later the finale starts; 14 s after that the game is finished, the panel shows, the arch is in its "cut" state.
4. The set: arch posts at (38.47,35.13) and (47.19,43.09), on the two banks at deck height 0.8, 12.1 and 6.1 m from a road
   centre line, nothing overlapping them. Stage 3 by 5 m at (44.69,47.89) on the outer bank: ground 0.80 to 0.85 under
   all twenty points sampled, not in the channel, no collider, bill, token, sign, spawn, crate, postcard or person inside
   it. Its back corner at (47.5,47.3) is 4.4 m from the nearest road centre line: clear of the kerb (3.5) and 0.4 m onto
   the pavement (which runs to 4.75); the rest is 5 m or more out. The 34 flag poles: all on deck-height ground, none
   within 3 m of a road centre line, in the channel or in a collider. Fireworks burst 15 to 24 m up over the river, up to
   17 m either side of the arch. Brick can stand on the speech spot and walk off the stage freely.
5. Save round trips: before the scissors (line, scissors, arch, stage all come back); after the ending (finished, arch cut,
   scissors gone, Encore line); blank game in between reads Act One with nothing showing.
6. After: Encore line; standing on the watering can moves it from "0 of 6" to "1 of 6"; a postcard and a room visit show
   on the board (`v-after-board.jpg`: 8/8, 1/6, 1/46, 1/10).

### Getting to the Standpipe
There is no van stop at it. On foot from the nearest ones, running straight at the sign:
| van stop | distance | time | in the way |
|---|---|---|---|
| The edge of the Dome (0,-462) | 145 m | 13.5 s | nothing |
| Gutter Lanes (152,-252) | 155 m | not timed | the house at (138,-288.5) on the back road sits on the straight line; the bot ran into it and stopped. A person steps round it |
| Mistake Motel (213,-252) | 173 m | 19.6 s | the bot had to jump twice to get past things |
| The Mall (62,-242) | 178 m | 18.9 s | the bot had to jump five times |
From Brickland it is about 480 m in a straight line (not walked). The road signposts at the river crossings only point at
places in town. A van stop at the Standpipe would be a new destination; not added.

## Found, not fixed
- **Duck, ball and ring colliders are simpler than what is drawn.** The duck's back is a flat cylinder (radius 3.1, top
  9.41) under a dome: at the rim Brick stands 0.9 to 1.6 m above the yellow. The head's cylinder (radius 1.45) is wider
  than the sphere at that height, 0.45 m of air at its rim. The beach ball's bounce disc is flat on a curved top (0.4 m).
  None of it blocks or traps; matching them needs stacked colliders and would change the hops, so it is left.
- **The beach ball can only be reached from the duck.** Its top is 5.7 m off the grass, more than a double jump. The way
  is the duck's back (a double jump from the west or south side, 3.9 to 4.3 m, or down from the head). It works; nothing
  on the site says so.
- **Two of the six small flowers in the Sprinkler Garden** (at (66,-402) and (83,-391)) are 3.15 and 3.32 m up, above a
  single jump; they are reached on the landing margin or with a double jump. Fine, but they are the tallest "small" ones.
- **The ribbon is never seen being cut.** The arch switches to its cut state when the panel comes up.
- **Gary is not in the line-up**: he stays in the van at Brickland, as before. In the new final shot the van is in frame.
- **From town, the phone's bayfront view still stops at z -365**; the far side scrolls into view only once Brick is north
  of z -320. From town the edge pin and its label are the pointer.
- **Phone map labels near the edge are clipped** ("The Floatie" at the right edge when standing at the Standpipe).
- **An Act Two save loaded with the river dry does not re-pin the valve** (other lane; same cause as finding 6).
- Not looked at: the older climbs that carry river parts (water tower, steeple, City Hall roof, Mort's Wheel, checkpoint
  tower), the Dome scaffolding and the Glitch blocks. No time left after the five courses and the ending.

## Judgement calls (**mine**)
1. A bounce is always the full bounce (finding 1). The alternative was to leave the rule and lower the first float and the
   flip-flop; that would have redrawn two courses and left every other pad in the game weak.
2. The finale's line-up moves onto the opening-day stage (finding 4). Same cast, same lines, same camera move, the water
   tower still behind them; only the mark changes. Drop the two `startFinale` replacements to keep the lawn.
3. The Standpipe's cap is 1.6 m narrower and its steps 1.35 m deeper (findings 2 and 3). Same count, heights and colours.
4. The phone map gains names for places it did not name, and both maps' bay view now moves (finding 5).
5. The Encore gains two lines in the board's words (finding 8).
Nothing new was added to the world: no characters, places, jokes or signs.

## Where patch.py touches (for merging)
| # | place | anchor it replaces |
|---|---|---|
| 1, 2 | the Standpipe's build block | the cap line `add(CYL(R0+1.5,...` and the step line `const a=i*.62,r=R0+2.25,...` |
| 3 | `step()` | `P.dj=false;P.cut=false;anim.sq=-.3;` |
| 4 | `newGame()` | `try{localStorage.removeItem(SAVE_KEY)}catch(e){}applyProgress(null);P.buffT=0;once.clear();` |
| 5 | `drawMap()` | `MC=bayV?{x:0,z:-215}:{x:0,z:0};`, the `-420*MS` land fill, the pin's draw statement |
| 5, 8 | `phoneMap()` | `S=bay?W/300:W/222,C=bay?...`, the pin's draw statement, and one new line before the event star |
| 6 | new block | inserted before `/* half way: the river drains */` (the comment is kept) |
| 7 | `startFinale()` | the two lines that place Brick and the crew |
| 9 | new block | appended after the postcards Encore wrapper (that line is kept) |
If another lane changed one of those strings, that one replacement will stop with its anchor's first 70 characters.

## Cost
No new meshes, materials, lights or draw calls. The pin check is one boolean per frame. The minimap change removes an
object literal per redraw. The phone map loops 33 names when it redraws, which is only while it is open.

## Files
- `patch.py`, `work.html` (patched), `game.html` (patched plus test exports).
- Bot and scripts: `botlib.js`, `shotlib.js`, `calib.js` (reach), `survey.js` (every hop), `act3a.js` (the set and ground),
  `act3c.js` (walk in, live climb, scissors, finale, round trips, new game), `verify.js`, `verify2.js`, `reload.js`,
  `pics.js`, `lawn.js`.
- Results: `survey.json` / `survey-after.out`, `act3a.json`, `act3b.json` (last-gap traces, before), `act3c-before.out`,
  `act3c-after.out`, `act3c-final.out`, `verify-after.out`, `verify2-after.out`, `reload-final.out`.
- Pictures: `p-standpipe-before-after.jpg`, `p-after-sheet.jpg` (all five courses), `s3-before-finale-end.jpg`,
  `v-after-finale-end.jpg`, `s3-before-maps.jpg`, `s3-after-maps.jpg`, `v-after-maps.jpg`, `v-after-board.jpg`,
  `s3-arch-b.jpg`, `s3-arch-c.jpg`, `s3-arch-d.jpg`, `s3-lawn-top.jpg`.
