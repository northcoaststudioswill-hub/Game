# Playtest sheet

Pocket Lantern vs Mistake Bay, first hand-off build. Everything below was checked by scripts in a headless browser. Nobody has played it with a controller yet. That is what this sheet is for.

## Setting up

- Open `index.html` in Chrome or Edge on a desktop, or open the artifact link. Full screen (F11) is best.
- Plug in one or two Xbox pads before or after loading; press A on the title to sit down as player 1.
- No pad: keyboard 1 is W A S D to move, J / I / L to attack, K or Space to guard, U / N specials, O throw, M super, Enter to pause. Keyboard 2 is the arrows and the numpad.
- Sound starts after the first button press (browsers require it).

## Twenty minutes, in this order

1. **Title, WHO IS PLAYING, main menu.** Does the pad sit down as player 1? Is anything cut off or unreadable on your screen?
2. **How to Play**, then **Training** with anyone. Try X X X, Y Y, B B, a direction plus a button, guard, a throw (RB), both specials (LB, LT). Pause and open the move list.
3. **VS CPU on FAIR, three rounds.** Is the CPU fair? Do hits feel like hits? Watch the faces: do you notice winces, the grin after a hit, the sweat at low health?
4. **Fill the meter and press RT** with a few of these, which have their own scenes: Bobby Screwdriver (the podcast), Will (HASBARA), Gas Guy, Nexx, The Oracle, Vern, Bobby Ratchet, Saphhy, Brick, Volt, Zeke, Desmond, The Feed, Mort, The Elder, The Algorithm.
5. **Versus with a second person**, if there is one. Ring someone out. Guard + Y to taunt.
6. **One game of Party** (first to 3) and **one Arcade run** to an ending.
7. If there is time: Team Battle, Tournament, Guttercrown, combo trials.

## What I most want to hear

- **Feel.** Speed, weight, whether blocking and stepping work the way you expect.
- **Who is wrong.** Each fighter has a temperament that sets how they stand, their face, and how they win and lose. They are my read, not yours. The table is `PERS` at the top of `src/faces.js`; tell me who to move.
- **Finishers.** Too long, too short, text too small, anything that covers the fight.
- **Readability at couch distance.** Faces, the HUD, the pop-up words.
- **Frame rate** on your machine, especially on the busy stages.
- **Anything that clips, floats, or looks broken.** Say who, what move, which stage.

## What was checked before hand-off

- All 18 test suites pass on this build: boot, every menu flow, the UI at six window sizes, Party (all 14 games), Guttercrown, Tournament, Team Battle, hazards on all 31 stages, Training, all 150 combo trials, all 42 supers open and guarded, 15 restaged finishers, Bobby's podcast against all 44 opponents, profiles, the roster, faces and poses.
- All 44 fighters were rendered standing from the front, side and back, and mid-swing in five attacks. The standing sheets were all looked at; three of the eight mid-swing groups were looked at. Hair and headband clipping found on four fighters was fixed. Legs coming out of robes on low kicks is left as it is.
- Desktop: every screen was captured at 1920x1080, 1366x768 (small laptop) and 2560x1080 (ultrawide), as well as the three smaller sizes. Sixteen screens were looked at at 1080p and six each at the other two: title, WHO IS PLAYING, menu, How to Play, Options, character select, stage select, VS, the fight HUD, pause, move list, results and an ending. Nothing was cut off or overlapping except the OPTIONS title touching the first row, which is fixed. Resizing the window mid-fight keeps working, and the keyboard was used to get from the title into a fight and to attack.

## Known and not fixed

- **Never played by a person.** Balance comes from CPU-against-CPU matches. Combo trials were completed by a script that presses on exact frames; some may be tight by hand.
- **Frame rate is unmeasured.** The test browser draws in software. Each fighter now has a few more small parts to draw (the face).
- **Sound was never heard.** The test browser has no speakers. The music is confirmed running, not confirmed pleasant.
- **Pads were simulated.** Two real pads at once, a pad dropping out mid-match, and rumble are untested.
- **Clipping** was checked in the poses above, not in every frame of every move, and not during supers.
- **Phones** get touch buttons so the build opens, but this is a pad game and the phone layout is not tuned.
- **Saves** are per browser, per device.

## Reporting

Fighter, stage, mode, what you pressed, what happened. A phone photo of the screen is plenty.
