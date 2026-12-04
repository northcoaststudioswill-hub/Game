# HOLLOWKIN

A third-person alien civilization simulator, built in Three.js with no game engine. You live as one
member of a hive-minded underground species. You can step into any other kin at any moment, and the
one you leave carries on with its own life.

**Play:** open `index.html`. It is one self-contained file that works offline and runs on desktop
and phones (iPhone: open it in Safari, or add it to the Home Screen).

## Build

```
cd hollowkin
npm install          # three, esbuild
npm run build        # → index.html (single file, ~910 KB, minified)
npm run dev          # rebuild on change
npm test             # headless simulation acceptance tests (no browser)
```

Source lives in `src/`. `index.html` is generated, so don't edit it by hand.

## Controls

| | Keyboard / mouse | Xbox controller | Touch |
|---|---|---|---|
| Move / look | WASD · mouse (click to capture) | sticks | left thumb · drag right side |
| Dig (hold) | left mouse | RT | DIG |
| Secrete resin (hold) | right mouse / R | LT | SECRETE |
| Interact (hold) | E | A | ACT |
| Inhabit another kin | Q | Y | SWAP |
| Mark rock / tunnel | F / Shift+F | RB | MARK |
| Seed a structure | B (then 1–5) | LB (cycles) | GROW |
| Call the chorus | C | X | |
| Colony view | Tab / M | View | Colony button |
| Chronicle | J | D-pad ← | Chronicle button |
| Pause menu | Esc | Menu | Menu button |
| Pause time · speed | P · . | | |
| Perf overlay | F3 | | Settings |

Field of view (60–140°, default 100°) and camera distance (2.4–12 m, default 6.2 m) are in
Settings → Camera. The field of view is the side-to-side angle on a 16:9 screen, so a wide phone sees
more to the sides. Held upright, a phone keeps at least two thirds of that angle side to side and
gets a taller view instead, and the HUD rearranges itself around the touch controls.

In the colony view, left-click uses the selected tool. Orbit with right-drag or middle-drag, zoom
with the wheel (pinch on touch), pan with WASD (two-finger drag on touch), and resize marks with `[` `]`.

With a controller, every menu works from the pad: D-pad or left stick to move, A to select, B to go back,
LB/RB to switch tabs. In the colony view the ring at the screen centre is the cursor: left stick pans,
right stick orbits, D-pad ↑↓ zooms, A uses the tool, LB/RB change tool, X turns the panel's pages,
Y inhabits the selected kin, B steps back. The Menu button always pauses. Controllers rumble on
digging and bites (Settings → Camera → Controller vibration).

Playtesting? See [`docs/PLAYTEST.md`](docs/PLAYTEST.md).

Design and architecture are in [`docs/DESIGN.md`](docs/DESIGN.md).

**Picking this project up (another developer or agent)?** Start with
[`docs/HANDOFF.md`](docs/HANDOFF.md). The original brief is kept verbatim in
[`docs/BRIEF.md`](docs/BRIEF.md), and every later instruction from the project owner, in order, is in
[`docs/PROMPTS.md`](docs/PROMPTS.md).
