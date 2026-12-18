# LBA: Lantern Bunting Association — handoff

Pocket Lantern vs Mistake Bay, playing bunt-only baseball in small places. A 3D game in one HTML page (three.js r149). It plays on a phone (touch), a PC (keyboard and mouse) and a TV or PC with an Xbox controller. It has no server, no downloads and no accounts.

This file is the short version. `README.md` is the long one: a section for every pass (forty-four of them) and the full "Not done yet" list at the end.

## Where it lives

- **Code:** GitHub `northcoaststudioswill-hub/Game`, branch `claude/lba-game-design-rwrbq7`, folder `lba/`. Nothing has been merged to the default branch and no pull request is open.
- **Playable link:** https://claude.ai/artifact/T6nWDBQjfLBYHnkQimUnei (public, the latest build: the forty-fourth pass).
- **To play from this zip:** open `lba/index.html` in a browser. It needs `three.min.js` next to it, and it's there.

## The house rules (Will's)

- 4 bases.
- Bunt only, in three kinds: SOFT (dies near the plate), DRAG (on the run, quick out of the box; its internal key is `aim`) and POWER (can reach the wall, pops up when mistimed).
- 3 balls is a walk. 2 strikes is out, and a super bunt gives a third strike. A foul is always a strike.
- A side is a pitcher and 4 hitters, and the pitcher bats fifth.
- A home run goes off the far wall, the fence or the walls.
- 7 innings (3 and 5 can be picked).
- In the field: JUST THE PITCHER (the default) or FULL FIELD.
- Three rooms: the Basement, the Side Lot and the Living Room.
- 42 characters, all from Will's fighter game.

## Modes

- **Exhibition:** one player against the CPU, or two players with a controller each.
- **Franchise:** six teams, a draft, a season, playoffs and the offseason. You can be fired and hired. There are owners, trades, free agents, a league office, the book on you (the CPU learns your habits) and two-owner play.
- **The League:** all 42 faces, with a 3D stage and each one's write-up.
- **Record** (wins and losses), **Controls** and **House Rules** pages.

## Controls

| | Controller (Xbox) | Keyboard |
|---|---|---|
| Aim the pitch | left stick | arrows |
| Three pitches | A, X, B (press to start the windup, again in the green to let go) | 1, 2, 3, then Space |
| Signature pitch | Y or RT when the hype is there | 4 |
| Soft / drag / power bunt | A / X / B | A or Z / S or X / D or C |
| Aim the bunt | LB, RB or the stick | left and right |
| Super bunt | Y when the hype is full | Q |
| Throw to 1st / 2nd / 3rd / home | B / Y / X / A | right / up / left / down |
| Tag | RT | T |
| Runners one more base | A | Space |
| Time out | START | Esc or P |
| See the last play | X while the ball is dead | R |
| Menus | stick or d-pad moves, A presses, B goes back, right stick scrolls | mouse |

On a phone everything is on-screen buttons.

## How it is built

`build.py` joins `src/shell.html` and every `/*@include file*/` line into `index.html`, then runs `node --check` on each script. **Run `python3 build.py` after any change** and edit `src/`, never `index.html` directly.

The order the scripts load in (it matters):

| File | What it is |
|---|---|
| `roster.js` | The 42, **generated** (see below). Never hand-edit it. |
| `lines2.js`, `lore.js` | Extra lines and lore written for this game (ours). |
| `core.js` | Rules, ball, fielders, runners, CPU, `TUNE` numbers. It does no drawing, so it runs headless. |
| `franchise.js` | Franchise rules and the simulation (`FRX`). |
| `models.js` | Bodies, faces, bats and poses. |
| `ch_look.js`, `ch_pitch.js`, `ch_move.js`, `ch_bat.js`, `ch_soul.js` | Character lanes: looks, pitching motion, moving, at the plate, personality. |
| `arenas.js` | The three rooms. |
| `view.js` | Cameras, the ball and portraits. |
| `gx_light.js`, `gx_skin.js`, `gx_room.js`, `gx_fx.js`, `gx_cam.js`, `gx_hud.js` | The graphics lanes (40th pass): light and grade, materials, room textures, particles, camera, HUD style. Add `?gxs=0` to the URL to turn the skin lane off. |
| `audio.js` | All sound, synthesized (no files). |
| `ui.js` | Menus, scorebug, the booth, game flow. `window.LBA` is this object. |
| `frui.js` | Franchise screens. |
| `pad.js` | Controllers (standard Xbox mapping) and two players. |
| `fit.js` | Shrinks menus to fit on a PC screen so the roster never scrolls (44th pass). Phones are left alone. |

Other files:
- `three.min.js`: three.js r149.
- `d1`–`d10` PNGs: desktop screenshots kept in the README.
- `test/`: page tests and headless tests, below.
- `tools/extract-roster.js`: builds `roster.js`.

## The roster comes from the fighter game

`src/roster.js` is made only from Will's fighter-game sources. They are in this zip under `canon-sources/`, along with the lore bibles (universe, roster bible, stage atlas, side cast, canon ledger). From the zip's top folder:

```
cd canon-sources && node ../lba/tools/extract-roster.js data.js lines.js fight.js moves.js endings.js pod.js > ../lba/src/roster.js && cd ../lba && python3 build.py
```

## Lore rules (Will's, keep them)

- Canon names and lines are never renamed or sanitized. King Bibi, Ben Gvir, HASBARA and the rest stay as written.
- "Aaron" is Erin.
- Anything invented for this game is marked as ours, in a code comment and in the README. Nothing invented goes into the generated `roster.js`.
- King Bibi and Ben Gvir get no new words in their voice, only canon words.
- No gendered pronouns in generic on-screen text.
- No flashing lights.
- Nothing is "fixed" until it works on Will's phone. Headless checks are reported as headless checks.

## Tests

You need Node and Playwright with Chromium. Page tests use software GL: `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, already in each script. Run page tests **at most two at a time**. Give each a scratch output folder, because they write screenshots: test PNGs are not meant to be committed.

```
node test/soak.js 60            # CPU v CPU games headless, prints rates (SOLO=1 for just-the-pitcher)
node test/fuzz.js 20            # random games looking for stuck states; "nothing found" is good
node test/audit.js              # limbs through bodies; "total over threshold: 0" is good
node test/full.js OUT 390 844   # whole games in the real page, one per room (phone size)
node test/play.js OUT           # title, setup, draft, first pitches
node test/desktop.js            # desktop and keyboard checks
node test/pad.js OUT            # pretend controller(s), two players
node test/replay.js OUT         # replays and cameras
node test/franchise-page.js OUT # a franchise season and into season two, in the page
node test/franchise.js / owners.js / owners-page.js / foul.js / jumps.js / monkey.js / human.js / lines.js
```

Last run (44th pass, all headless): full at 390x844 and 1280x720, play, desktop, pad, replay and franchise-page all passed with no page errors. Fuzz over 20 games found nothing, and the audit was 0. A one-controller drive also passed: menus, a whole inning to the final, pause, replay, franchise draft and a trade, all with the pad alone.

## State, and what is not known

- **Has not been checked on real hardware by me:** a real iPhone, a real Xbox controller and a TV. Sound has never been heard by anyone checking it. All of it was tested headless.
- On a PC (1000px wide or more, landscape), setup, lineup, The League and the franchise screens fit with no scrolling at 1920x1080, 1366x768 and 1280x720. Five long report screens still scroll: scouting, stats, box score, contract offer and playoffs.
- On a tall phone the hitter's head still covers part of the pitcher for some pairs.
- `GXL.auto` (it steps the picture down when frames run long) has never been seen on a device.
- The with-fielders mode is harder for hitters and was not tuned.
- Balance and franchise numbers come from simulation, not play. The knobs are `TUNE` in `src/core.js`.
- The full list, pass by pass, is "Not done yet" at the end of `README.md`.

## Ideas that were raised and not done

- MVP 2005-style mini-games.
- A quality switch in the menu (it is automatic only).
- Lore animations in play beyond the walk-ups.
- Moving the phone plate camera so the pitcher is clear.
