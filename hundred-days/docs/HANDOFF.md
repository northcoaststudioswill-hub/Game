# Handoff: The Last Hundred Days

Read this first, then `docs/DEVLOG.md` (the B.3–B.7 passes and the playtest-prep notes).

## Where things stand

- **Branch:** `claude/last-hundred-days-game-c5xd9b`. The latest commit is "Playtest 1 prep: title menu, desktop and Xbox polish, story fixes". Everything is committed and pushed.
- **Build label:** `playtest 1 (B.7)` (`BUILD` in `src/game/game.js`).
- **Published artifact:** https://claude.ai/artifact/NFFX2Tm2huX51NWgmz6Qp9 (slug `ac0d457f-68d5-4a79-b0fe-dc837e1bf502`). Republish from `dist/game.html` (as `index.html`) and `dist/lab.html` (as `lab.html`) after `npm run build` in `hundred-days/`. Pass the live version as `base_version`.
- **Playtest focus:** desktop and Xbox controller come first. Performance is deliberately deferred until after playtesting.

## Build and test

- `npm run build` writes `dist/game.html` (~1037 KiB) and `dist/lab.html`.
- `bash tools/gb.sh` builds the dev bundle.
- `tools/g.sh "<query>" name '<steps json>'` drives `game.html` in headless Chromium. Steps are `eval`, `wait`, `waitFor` and `shot`. Each run starts with fresh localStorage. Use `?new&debug&day=N&h=H` for direct setups. Use `run_in_background` for long runs, because headless runs at about 0.3–0.5× sim speed.
- The simulated Xbox pad lives in the scratchpad `pad.js`. It overrides `navigator.getGamepads` and records rumble in `window.__rumbles`. Copy it into any new test setup.
- Debug hooks are on `window.__api`: `G`, `CHAINS`, `PARTS`, `load(force)`, `lendWind`, `turnWinder`, `giveSpring`.

## Key systems

- **Clock and reserve:** 25 s per game hour. `reserve() = clamp(1 - ((day-1) + h/24 - G.quest.bonus)/100, 0, 1)`. Read it with `G.reserveNow()`.
- **Events** (`src/game/events.js`): rundowns, the 16:00 Mender revive, the 20:00 Watch carts (which can stop people for good), the rain and vigil overrides, and Lantern Night.
- **Errands** (`src/game/errands.js`): messages, fetches, lost items, company, races (these call `G.rumble`), quarrels, and map markers.
- **Projects** (`src/game/projects.js`): the Mender's clock oil, lamp oil (relights lamps), and the music box.
- **Stories** (`src/game/stories.js`): eight personal chains with seven step types. Keepsakes, `endings()`, and save/load/reset.
- **Hand-winder quest** (`src/game/quest.js`): four parts, stages 0–4, and the bonus.
- **Weather** (`src/game/weather.js`): rain (about 18% of days) and Lantern Night (day 50, 20:30–23:30).
- **Input** (`src/game/input.js`): the controller model, with dead zones, a frame-rate-independent camera, nav repeat, and rumble. Settings are stored in `lhd-pad`.
- **Menu and playtest** (`src/game/game.js`): the title sheet, the Playtest row with jump-to-day buttons, Esc and F keys, and the press-twice New game button.

## Known limitations

- **Controller audio:** Chrome may need a click or key press before sound starts.
- **Camera:** it doesn't avoid lamp posts or other geometry.
- **Parcels for stopped citizens:** they can't be delivered.
- **Extra days:** days won by the hand-winder only appear in the ending text.
- **Unverified in headless testing:** the bell meet, the lantern interact after the priority change, and the rain look after the visibility change. The dance was verified to start and pose correctly, but not to finish.
- **Performance:** untuned. Slower machines may struggle on High; Balanced is the fallback.

## Proposed next step (not started)

An action layer was discussed with the user and not yet agreed. The leading option is light action on existing systems:

1. **Rescue sprints:** a timed run to a collapsed citizen, then a hold-A wind-up. Missing it lets the Watch cart take them. Hooks into the rundown and revive code.
2. **Night lamp runs:** dead lamps appear, and you refill them before the curfew.
3. **Timing minigame:** winding the hand-winder or the Mender's back room becomes a rhythm.

Put it behind a flag, playtest it, then decide whether to keep it. Combat was ruled out as clashing with the premise.

## Conventions

- Commit to `claude/last-hundred-days-game-c5xd9b` with `git push -u origin <branch>`. Don't open a PR unless asked.
- Commit trailers: `Co-Authored-By` and `Claude-Session` lines.
- Keep the repo free of model identifiers.
- Don't start local HTTP servers. Use `file://` URLs for local checks.
