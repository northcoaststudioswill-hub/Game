# story12 · the story's path through the map, Act One and Act Two (build 36.0)

Files: `patch.py` (7 exact replacements, each `count==1`), `work.html` (pristine + patch), `test.html` (same patch on
`bots/game25.html`, for the exports). Tests: `hdr.js` + `pNbody.js` (concatenate to run), `bot.js` (a small in-page bot that holds
real keys and steps `__bww.sim`), logs `p2..p6.log/json`. Baseline runs were on `bots/game25.html`, verification on `test.html`.
Both verification runs ended with an empty `errs`.

The critical path works end to end. Nothing on it was physically blocked. What was wrong was **where the game points**.

## Fixed (ranked)

### 1. The first shift sent a new player to the gardens while the idea was waiting for the chain
- **Where:** first-shift mission "Start the lazy river" (`MISS` id `dig`). Its pin was the stake of section 0 at (31.1, 41) and its
  text "Back at Brickland: look at the gardens, then pay Gary to dig a section ($60)".
- **Measured (p3 `missions`):** with the lake still full the pin sat on the stake, the prompt there was "Look at these gardens",
  and that prompt only says one of three lines (one of them mentions the chain). Standing still for 180 s with any mission
  tracked, the chain nudge never fired, because it waits for an empty pin and the mission tracker re-pins every 3 s.
  The mission cannot complete until the chain is pulled, so the first shift stalled on a pin that led nowhere.
- **Change (mine, a direction correction):** until the chain is pulled the mission pins the float at the pier (-2.1, 4.3) and reads
  "First the lake: go to the end of the pier and pull the chain. Then look at the gardens and pay Gary to dig a section ($60)."
  After the Big Glug it is the old text and the old pin. An old save that already has the idea keeps the old behaviour.
- **Proof (p5 `V1a`, p6 `V1b`):** text and pin on the chain; bot walked Brickland to the pier following it, "Pull the chain" fired,
  lake drained, then text and pin went back to (31.1, 41).

### 2. A game loaded during the Big Drain had no pointer, and the chain's pointer was a one-off
- **Measured:** p3 `E_dry`: save in the drained state, load: river dry, sign up, pause line right, but `PHN.ping` null and still
  null after 30 s. p3 `A1b`: nudge fired, Brick reached the pier (pin clears inside 4 m), left without pulling: no pin for the
  next 150 s, and none ever again that sitting. Also: "New game" in the same sitting never nudged again (`LAKEEV.nudged` and
  `STORY.hooked` were only reset by a page load).
- **Change (mine):** `storyKeep`: if nothing has been pinned for 45 s, the valve (river dry, Brick more than 30 m from it) or the
  chain (already nudged, not pulled, Brick more than 24 m from the lake) gets its pin back. No line is repeated. Off during the
  basics, in the van, indoors, in the opening. `storyApply` now clears the two once-only flags.
- **Proof:** p5 `V2a`: pin wiped, back after 45 s; real save and load while dry, back after 43 s. p6 `V1b`: chain pin back once
  Brick is away from the lake, not while he stands by it. p6 `V1d`: new game in the same sitting nudges again at 44.7 s.
  After the valve is shut nothing re-pins (60 s, p5 `V2c`).

### 3. No van stop anywhere near Pump House No. 2
- **Measured (p2/p3 `D2`, real `planDrive`):** nearest stop "The creek" lets Brick out at (-135.1, -261.5): 73 m from the first
  piston, 99.5 m from the valve, creek bed in between (walkable, 7 s, no swim). Lucky Dome is 154 m, Gas-N-Go 195 m. Nothing in
  the story names a stop. The drive from Brickland is the longest in the game (558 m).
- **Change (mine):** while the river is dry the van menu leads with "The Big Drain: Pump House No. 2". Not a permanent stop.
  It uses the existing planner: the van leaves the west road and parks by the pump house's own sign.
- **Proof (p5 `menu`, `V2b`, `V2c`, `after_vanmenu.png`):** entry is first in the menu; clicked it; 45.3 s ride; van at
  (-195.1, -286.6); Brick out 9.3 m from the first piston; climbed; shut the valve. Entry is gone after the fix.

### 4. Supply runs after the Gas-N-Go move
- **Measured (p3 `pre`, road lengths from Brickland):** permit 144 m ($80), zucchini 170 m ($60), snack 185 m ($60), towels
  188 m ($50), **slushie 323 m ($60)**. The Gas-N-Go was the nearest shop and is first in `RUNS`, so the menu led with what is now
  the longest haul, for the same pay as the short ones. Both ends are valid: the crate waits at (-20.6, -222.5) in front of the
  new shop, Vern is in range for his line, and nothing in `RUNS` uses old coordinates.
- **Change:** the van menu lists runs nearest first (sort in `runEntries`, data order untouched). Slushie pays $90. **The $90 is mine.**
- **Proof (p5 `V3_plain`, p6 `V3_floor`):** whole run with the game's own functions: 26.7 s out, pick up, carry 21 m, load, back
  in 26.9 s against a par of 34 (21.7 s floored), delivered, +$90 +$45.
- Not changed: the van sometimes stops on the causeway 21 m from the crate (the off-road leg depends on what is parked in the way).

### 5. Act One hook picks the garden by Brickland when it is about as near
- **Measured (p2 `A2`):** after the Big Glug the hook pinned section 1's stake (-7, 51): nearest to the pier by 1.6 m, but 71 m
  from Brickland. The prompt there offers the first dig, so the first section tended to be the south one, while every set piece
  of the story stands on section 0: supply-run pieces, the CLOSED sawhorses, the arch, the stage.
- **Change (pointer priority only):** distance from Brick plus half the distance from Brickland. From the pier it is now section 0
  (31.1, 41); from the west, north or south of town it is still the garden near Brick (p5 `V1c`: 3, 5, 1).
- **Proof (p5 `V1b`):** hook pin at (31.1, 41); bot walked there from the pier in 5.4 s, idea fired on the way, prompt "Pay Gary to
  dig this section · $60".

### 6. Old Gas-N-Go position: the postcard
- **Found:** `DET_PC` "Gas-N-Go" postcard still at (28.3, 17.5), beside the empty old lot. Everything else follows `GAS.g.position`
  (van stop, map mark, run, Vern's basement door at (-17.4, -230.5), signposts, town life). No story text, mission, tutorial step,
  work order, mini job or service call holds an old coordinate (grep for literal pairs near (29.4, 11.6): only the ghost-collider line).
- **Change:** postcard to (-26.2, -234), behind the shop between the back wall and the bins. Same index, so saves keep it.
  **This line may collide with the pickups lane.**
- **Proof (p6 `V5`):** free ground, bot walked in along the back wall and collected it.

### 7. A direction
- "(Gary looks at the empty river. Gary looks west, at the pump house.)" The pump house is at bearing 320 from the Brickland
  bank: north-west. West of town is open bay. Now "north-west". One word.

## Checked and sound (no change)

**The hook.** Tutorial skipped: nudge at 44 s, pin on the float (-2.1, 4.3). Bot walked from (64, 48) to the pier. "Pull the
chain" shows on the pier from z 4.2 to 7. The lake takes 15.4 s. The pause screen's line is right in every state.

**All 8 sections** (p2 `B`, `gardenCols`). Stakes sit on the inner deck at r 51.5. Walked to each from outside the ring and
from inside: 16 of 16 arrived, none stuck, prompt fired. Hedges, beds, survey stakes and sluice gates have no colliders; the
only colliders in the strip are the bridge rails. A dug section is a 2.8 m pit; the bot crossed it and climbed out.

| section | stake | from Brickland | nearest place |
|---|---|---|---|
| 0 | (31.1, 41) | 34 m | High Tide |
| 7 | (51, 7) | 43 m | High Tide |
| 1 | (-7, 51) | 71 m | H.O.A. |
| 6 | (41, -31.1) | 82 m | Dog park |
| 2 | (-41, 31.1) | 106 m | Tony's |
| 5 | (7, -51) | 114 m | City Hall |
| 3 | (-51, -7) | 128 m | Spin City |
| 4 | (-31.1, -41) | 130 m | Church |

Dig price goes by count ($60 to $200), not by place, so price does not make a lane; distance does. `FILL_ORDER` (0,1,7,2,6,3,5,4)
already runs outward from Brickland both ways.

**All 8 parts.** Jump numbers from the code: jump 2.97 m, double jump 5.30 m, ledge grab adds up to 2.25 m, hydro jet 8.1 m.
"Hardest step" is the biggest single rise on the easiest route (search over collider tops, p2 `partsBFS`).

| part | at | from Brickland | hardest step | route |
|---|---|---|---|---|
| water tower | (58, 59) | 12 m | 1.6 m | stone spiral |
| the lake | (0, -0.5) | 80 m | none | one jump off the pier end; from the dry bed a double jump |
| City Hall | (0, -31) | 102 m | 1.6 m | crates and ledges |
| church steeple | (-17.9, -24.6) | 109 m | 1.7 m | crates, roof, steeple steps |
| June's zucchini | (-73.4, 50.9) | 137 m | 1.4 m | |
| Dome checkpoint | (6, -91) | 151 m | 2.0 m | |
| Mort's Wheel | (-58, -62) | 164 m | 1.2 m | ride a gondola over the top |
| **Kevin, car wash** | (-10, -224) | 282 m | **3.9 m then 4.2 m** | two double jumps |

Kevin (p6 `V4`, real sim): ground to wash roof 3.9 m (double jump, or a single jump and a ledge grab), then a double jump
beside Kevin; the part is taken from 4.2 m up and Kevin's head is 4.85 m up, of 5.30 available. The route is intact at the
new site. It is the farthest part and the hardest jump, which is the right order.

**The lane.** Seven parts and all four nearest sections are in town. Four sections running starts the Big Drain, which sends
Brick to the Bayfront; Kevin's part is at the causeway's end on the way; the Standpipe is on the far side. Town, bayfront,
far side.

**Act Two** (p3 `C`, `D1`, `D3`, `E_*`, real handlers). Dug, tiled and filled sections 0, 7, 1, 6 with the real prompts.
The river drained 17.5 s after the fourth filled. Dry state: all water gone in 6 s, sawhorses and CLOSED sign up at
(42.8, 39.1), 23 m from Brickland, pin on the valve (-232, -284), pause line right. The dig prompt still shows at an undug stake while dry (prompt read, dig not run).
Pistons: six hops, each a single jump with at most 1.3 m to gain, all landed first try in three separate runs.
Valve prompt fired, water returned in 8 s, sign down, pin cleared.
Save and load: before the drain (2 and 4 running), drained, fixed: all came back in the right state.

## Found, not fixed

- **The CLOSED sawhorses stand only on section 0.** If the four running sections do not include it, they stand on a garden.
  Fix 5 makes that unlikely. Moving the sign with the player's sections means moving its colliders too; left alone.
- **A patio umbrella stands 2.4 m from the stakes of sections 0, 2, 4 and 6** (canopies at (32.6, 39.1), (-39.1, 32.6),
  (-32.6, -39.1), (39.1, -32.6), 3.4 m up). It does not hide the sign or block the prompt. Cosmetic; detail lane.
- **Nothing points at the second dig onward.** Stakes and their signs are the only cue. Fine as a free choice.
- **The scissors pin (Act Three) has the same reload gap** as the valve had. `storyKeep` is one line away from covering it; left
  to the Act Three lane.
- Code comment at the top of the map section still says "the Gas-N-Go east". Not player-facing.

## Not done

- Did not play the opening and the ten basics by hand; the first shift was entered by setting the stage, the way `tut2.js` does.
- Did not test on a phone layout or with a controller.
- Parts other than Kevin and the lake were checked by route search over colliders, not climbed by the bot.
- The bot's walk from Brickland to the pier took 38.8 s with 15 sidesteps round buildings; it is a crude bot, not a measure of the route.
