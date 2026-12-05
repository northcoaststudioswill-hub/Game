# OOPS IN ADVANCE

A Zeke and Beef platformer set in Mistake Bay. No Pocket Lantern, only the show's own world.

Patch 0.47 and Lil Cache's one button met in the middle, and now the farm is full of little hat-wearing spawns. Zeke is going to fix it himself. Beef is going to do most of it.

## Play

Open `index.html` in a browser. It works on a phone, in portrait or sideways (sideways is bigger).

| | Keyboard | Phone |
|---|---|---|
| Move | Arrows or A/D | The pad, bottom left |
| Jump (hold to go higher) | Z, Space or Up | JUMP |
| Throw a zucchini | X | THROW |
| Press the big red button | C | PRESS |
| Pause | Enter | II |
| Sound | M | ♪ |

A gamepad works too.

## What's in Episode 1: June's Farm Stand

- **Cold open:** Zeke ships at 3 a.m., Lil Cache presses a button, and the Mayor says it's temporary.
- **Pate cans:** 100 of them are an extra life.
- **The three J tokens:** grab all three for Brick's game show *Who's That J?*
- **Three hidden patch notes,** one behind a fake pillar.
- **Power-ups:**
  - Zucchini to throw.
  - Vern's cooler, a three-can shield.
  - Mort's minute, which rewinds one hit.
  - The big red button, which clears the screen.
  - The sock: Beef takes over for 14 seconds. Hold jump to float on gas.
- **Spawns:** walkers, hoppers, and the ones that go *bzzt* before they go boom.
- **Deaths:** each one gets a time card, Hal and Nigel's booth commentary, and a coin in the swear jar.
- **Boss:** the Sun Hat Swarm. Then June wants her hat back.
- **Ending:** "Nobody learned anything." Episode 2 (the Gas-N-Go) isn't built yet.

## Building

The game is split into readable files in `src/`. `python3 build.py` stitches them into the single `index.html`:

| File | What it holds |
|---|---|
| `engine.js` | Screen, input, synthesized sound and music, paper-drawing helpers |
| `art.js` | The cast, the props and the farm |
| `level1.js` | The map, plus every line of the episode's writing |
| `game.js` | Physics, enemies, the boss, the game show, the screens' logic |
| `draw.js` | Drawing every screen |

Edit the files in `src/`, then rebuild.
