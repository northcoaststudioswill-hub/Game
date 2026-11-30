# Where development paused (30 November 2026)

Read CLAUDE.md first (the engine map), then this. Everything below is pushed on the branch
`claude/character-skeleton-joints-wxvufu`.

## The round in progress: "tools for making a game with Claude"

The owner picked 13 additions from choice cards. Done and pushed, each with tests:

- Engine map: CLAUDE.md, and KITS.md, which build.py rewrites. Both are copied into new games.
- Game checker: `kits/checker.js` (Menu > Check game, F10) and `tests/check_game.js`.
- Goal-playing bot: `tests/play_game.js`. Example game: `examples/pest-patrol.greybox.js`.
- Photo booth: `tests/photo_booth.js`.
- Report a problem: `kits/reporter.js` and `tools/open_report.py`.
- Heatmaps and economy balance: `kits/playdata.js`.
- Dialogue and talkers: `kits/dialogue.js`, with a phone editor.
- Music and ambience: `kits/music.js`, ported from the North Coast Kit's music.js.
- Tutorial and tips: `kits/tutorial.js`.
- Weather and day/night: `kits/weather.js`. Shops have `hours`; enemies have `time: "night"`.
- Accessibility: `kits/access.js`. It added engine hooks:
  - `input`: rebind, tapToHold, captureNext, bindings
  - `sound`: emits `sound`
  - `health`: `MOD.taken`

The last full suite run was 229 passed, 0 failed, before access and perf. The access spec (55) passes on its own.

### Unfinished: the phone performance check (`kits/perf.js`, `tests/perf_check.js`)

- Written and building, but **no spec yet** and not in the README.
- `boot.js` gained per-phase timing (`gb.time.prof`), which perf.js uses.
- I had just changed the estimate's shadow cost: it is now based on draw calls and picture quality, not on the count
  of meshes that cast shadows. The next step was to run
  `node tests/perf_check.js examples/pest-patrol.greybox.js` and
  `node tests/perf_check.js examples/v22-world.greybox.js --fix` to see whether the numbers are sensible. A rough
  target is about 45 to 60 fps for v22-world on a phone.
- Then:
  1. Write `tests/specs/56-perf.js`. It should cover: the check returns an estimate and findings; lights over 4 offer
     "Only the 4 nearest lights glow"; the fix turns far lights off; the "outlines near" fix hides far outlines.
  2. Add a README row.
  3. Run the full suite and commit.

### Not started: pitch to playable (the last of the 13)

A one-paragraph pitch becomes a first playable game file built from the kits: level (levelgen), hero and cast
(looks via the brief reader), enemies, quests, shop, dialogue, music, weather, menus, tutorial and side panel.

The plan:
- A rules-based version that runs on the device.
- A Claude-written version in a page like the Character Maker (the `sample` capability, with the token estimate
  first).
- Its output checked with the checker and the goal bot before it is handed over.

### Known rough edges

- The perf estimate is a model, not a measurement on a phone. Calibrate it on the owner's iPhone if possible.
- The sidepanel quest card and the objective arrow: the arrow now keeps clear of the panel.
- Looks: shirt edges and hairlines are slightly jagged, and short hair is rough.
- The Character Maker artifact (claude.ai/artifact/SrP1bquJ9bC4tFWhVaDpYX) has not had its real Claude call or file
  save tried yet.
- In the test runner, CSS `zoom` shows no effect (it works in a normal browser), so spec 55 checks the style rule
  instead.

## How the owner works

- iPhone first.
- Choice cards for decisions.
- Short, plain replies.
- GitHub only: no artifacts unless asked.
- Commit and push after each feature.
- Never touch `../muse/`.
