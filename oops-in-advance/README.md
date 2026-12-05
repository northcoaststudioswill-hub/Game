# OOPS IN ADVANCE

A Zeke and Beef platformer set in Mistake Bay. No Pocket Lantern, only the show's own world, plus the Reedkin from *Hold That Note!*, who've come up out of the town's pipes.

Patch 0.47 and Lil Cache's one button met in the middle, and now Mistake Bay is full of little hat-wearing spawns. Zeke is going to fix it himself. Beef is going to do most of it.

## Play

Open `index.html` in a browser. It works on a phone; turn it sideways.

| | Keyboard | Phone |
|---|---|---|
| Move | Arrows or A/D | The pad, bottom left |
| Jump (hold to go higher) | Z, Space or Up | JUMP |
| Throw a zucchini, or ring the tuning fork | X | THROW |
| Press the big red button | C | PRESS |
| Pause | Enter | II |
| Sound | M | ♪ |

A gamepad works too.

## Season 1: seven episodes

Each one opens with a cold open and ends with "Nobody learned anything."

| # | Episode | Where | Something new | Boss |
|---|---|---|---|---|
| 1 | June's Farm Stand | The farm | Fake walls, hay bales, Vern's wagon | The Sun Hat Swarm |
| 2 | The Gas-N-Go | Vern's station at night | Oil slicks, springs, a ride in Trish's Yukon | Pump Four. Jump on it when it overheats, not before. |
| 3 | Drain Daddies | Under the town | Swimming, sludge, the first Reedkin, the tuning fork | The Calliope |
| 4 | Election Day | Town Hall, mid-tear | Glitch blocks that take turns, Glenn's float, the void | The Grand Organ (use the springs) |
| 5 | The Dome | The top of the Dome at dawn | TEMPORARY planks that drop when you land, Officer Todd the Dome Guard | The Press Conference. Mayor Glenn always comes back. |
| 6 | Down the Pipes | Under Drain Daddies, all the way down to the *Hold That Note!* stage | Steam vents on a timer, red valves that shut them off, the Keynote | The Metronome. Stomp it when it runs down. |
| 7 | 3 A.M. | The Data Center under the hill | Floor fans that blow you up, live wires, and every hazard from the season | Patch 0.47 itself. Stomp it while it installs. |

The story: patch 0.47 and Lil Cache's button met in the middle at 3:04 A.M. Episodes 5 to 7 follow the crack in the Dome down the pipes to the Keynote, then to the Data Center, where Zeke has to reach his laptop before 0.49 pushes itself at exactly the moment Lil Cache presses the button again.

### Post-credits

`POSTCREDITS` in `src/story.js` is an empty list kept for a post-credits scene. Add cards in the same shape as a cold open (`{ who, text, night }`) and they play after the credits roll.

### The Reedkin crossover

The pipe creatures from *Hold That Note!* turn up in Episodes 3, 4, 6 and 7: piccolos, striders, springs, bellows and kites. Episode 6 ends on the game show's own stage, at the Keynote. Near them the music goes muffled. The tuning fork holds three rings that silence nearby Reedkin, and it is what really hurts the Reedkin bosses (the Calliope, the Grand Organ and the Metronome).

### Things to find in every episode

- **Pate cans:** 100 of them are an extra life.
- **Three J tokens:** grab all three for Brick's game show *Who's That J?* Get all three answers right for an extra life.
- **Three hidden patch notes.**
- **Sav's room:** find it behind a fake wall. Sav gives you a life and a line about how it's going.
- **Power-ups:**
  - Zucchini to throw.
  - Vern's cooler, a three-can shield.
  - Mort's minute, which rewinds one hit.
  - The big red button, which clears the screen.
  - The sock: Beef takes over and floats the long gaps.

Deaths get a time card, Hal and Nigel's booth commentary, and a coin in the swear jar.

### Saving and 100%

Progress saves in the browser. The episode menu shows a completion % for each episode:

| Part | Worth |
|---|---|
| Clearing it | 30% |
| J tokens | 15% |
| Patch notes | 15% |
| Sav | 10% |
| Pate | 30% |

Beat Episode 7 for the credits. Hit 100% on everything to unlock Mort's cards from the other timeline.

## Building

The game is split into readable files in `src/`. `python3 build.py` stitches them into the single `index.html`:

| File | What it holds |
|---|---|
| `engine.js` | Screen, input, synthesized sound and music, paper-drawing helpers |
| `art.js` | The cast, the props, the farm, glitch-block timing |
| `art2.js` | The Reedkin, the gas station, the sewer, Town Hall, the Dome, the pipes, the Data Center, vehicles, fans, vents, valves, more portraits |
| `levels.js` | All seven maps |
| `story.js` | Every line of writing: episodes, booth lines, Sav, the game show, credits |
| `game.js` | Physics, enemies, saving, menus, the game show, the screens' logic |
| `boss.js` | The seven bosses |
| `draw.js` | Drawing every screen |

Edit the files in `src/`, then rebuild.
