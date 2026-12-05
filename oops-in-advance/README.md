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

## Season 1: seven episodes, twenty-eight acts

Each episode opens with a cold open and ends with "Nobody learned anything." Each one has four acts. The first three end at a door marked NEXT ACT; the fourth ends at the boss. Every act has its own three J tokens (and its own *Who's That J?* round), three patch notes, checkpoints, and something to find behind a fake wall.

A play-through is meant to take two hours or more. That's an estimate from a test bot, not from timing real players: see [How long is it?](#how-long-is-it).

| # | Episode | Where | Something new | Boss |
|---|---|---|---|---|
| 1 | June's Farm Stand | The farm | Fake walls, hay bales, Vern's wagon | The Sun Hat Swarm |
| 2 | The Gas-N-Go | Vern's station at night | Oil slicks, springs, a ride in Trish's Yukon | Pump Four. Jump on it when it overheats, not before. |
| 3 | Drain Daddies | Under the town | Swimming, sludge, the first Reedkin, the tuning fork | The Calliope |
| 4 | Election Day | Town Hall, mid-tear | Glitch blocks that take turns, Glenn's float, the void | The Grand Organ (use the springs) |
| 5 | The Dome | The top of the Dome at dawn | TEMPORARY planks that drop when you land, Officer Todd the Dome Guard | The Press Conference. Mayor Glenn always comes back. |
| 6 | Down the Pipes | Under Drain Daddies, all the way down to the *Hold That Note!* stage | Steam vents on a timer, red valves that shut them off, the Keynote | The Metronome. Stomp it when it runs down. |
| 7 | 3 A.M. | The Data Center under the hill | Floor fans that blow you up, live wires, and every hazard from the season | Patch 0.47 itself. Stomp it while it installs. |

| Episode | Act 1 | Act 2 | Act 3 | Act 4 (boss) |
|---|---|---|---|---|
| 1 | The Front Yard | The Barn and the Silo | The Corn Maze | The Back Forty |
| 2 | Pumps One Through Three | The Car Wash | The Mini-Mart | The Canopy |
| 3 | The Manhole | The Overflow | The Old Cistern | The Main Line |
| 4 | The Polling Place | The Campaign Trail | The Recount | The Tear |
| 5 | The Scaffolding | The Glass | The Maintenance Ladder | The Very Top |
| 6 | The Valve Room | Under Under | The Orchestra Pit | The Stage Door |
| 7 | The Server Floor | The Cooling Tower | The Backups | The Button Room |

The silo, the campaign trail, the glass, the maintenance ladder and the cooling tower are tall acts: they climb well above the screen.

The story: patch 0.47 and Lil Cache's button met in the middle at 3:04 A.M. Episodes 5 to 7 follow the crack in the Dome down the pipes to the Keynote, then to the Data Center, where Zeke has to reach his laptop before 0.49 pushes itself at exactly the moment Lil Cache presses the button again.

### Post-credits

`POSTCREDITS` in `src/story.js` is an empty list kept for a post-credits scene. Add cards in the same shape as a cold open (`{ who, text, night }`) and they play after the credits roll.

### The Reedkin crossover

The pipe creatures from *Hold That Note!* turn up in Episodes 3, 4, 6 and 7: piccolos, striders, springs, bellows and kites. Episode 6 ends on the game show's own stage, at the Keynote. Near them the music goes muffled. The tuning fork holds three rings that silence nearby Reedkin, and it is what really hurts the Reedkin bosses (the Calliope, the Grand Organ and the Metronome).

### Things to find

- **Pate cans:** 100 of them are an extra life.
- **Three J tokens in every act:** grab all three for Brick's game show *Who's That J?* Get all three answers right for an extra life.
- **Three hidden patch notes in every act.**
- **Sav's room, once an episode (in Act 1):** find it behind a fake wall. Sav gives you a life and a line about how it's going.
- **Secret rooms in Acts 2 to 4:** a fake wall with a roof over it, a few pate and a patch note inside.
- **Power-ups:**
  - Zucchini to throw.
  - Vern's cooler, a three-can shield.
  - Mort's minute, which rewinds one hit.
  - The big red button, which clears the screen.
  - The sock: Beef takes over and floats the long gaps.

Power-ups you're holding carry over from one act to the next. Game over restarts the act you're on, not the episode.

Deaths get a time card, Hal and Nigel's booth commentary, and a coin in the swear jar.

### Saving and 100%

Progress saves in the browser, including the furthest act you've reached: pick an unfinished episode from the menu and it picks up at that act. An episode you've beaten starts again from Act 1. The episode menu shows a completion % for each episode:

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
| `levels.js` | The Act 1 map of each episode, and the map-making helpers |
| `acts.js` | Acts 2 to 4 of every episode, built from a kit of set pieces (hills, plank pits, pools, rides, the sock, crate stacks, steam runs, fan pits, secret rooms) |
| `story.js` | Every line of writing: episodes, booth lines, Sav, the game show, credits |
| `game.js` | Physics, enemies, saving, menus, the game show, the screens' logic |
| `boss.js` | The seven bosses |
| `draw.js` | Drawing every screen |

Edit the files in `src/`, then rebuild.

To add or change an act, edit its function in `acts.js`: each line is one set piece, left to right. The `ACTS` list at the bottom says which acts make up each episode, and each episode's `acts` list in `story.js` gives the titles and Zeke's opening line.

## How long is it?

An estimate, built from these measurements:

| Part | Measured | Estimate for a first play-through |
|---|---|---|
| Platforming, 28 acts | A bot that can't be hurt by enemies runs all 28 in 20 minutes | 3 to 5 times that for a person: 60 to 100 minutes |
| Seven bosses | A fighting bot takes 20 seconds to 3 minutes each | 15 to 25 minutes, with retries |
| Cold opens, endings, credits | 119 cards, about 8,300 characters | About 10 minutes |
| *Who's That J?* | Up to 28 rounds | 10 to 20 minutes |

That comes to about 1 hour 40 minutes to 2 hours 40 minutes for a first play-through. Going for 100% takes longer. Nobody has timed a real player yet, so treat this as a guess with numbers behind it.
