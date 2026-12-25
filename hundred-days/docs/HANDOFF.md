# Handoff: The Last Hundred Days

Read this first, then `docs/DEVLOG.md` (the B.3–B.11 passes and the playtest-prep notes).

## Where things stand

- **Branch:** `claude/last-hundred-days-game-c5xd9b`. Everything is committed and pushed.
- **Build label:** `playtest 14 (C.9)` (`BUILD` in `src/game/game.js`).
- **Published artifact:** https://claude.ai/artifact/NFFX2Tm2huX51NWgmz6Qp9 (slug `ac0d457f-68d5-4a79-b0fe-dc837e1bf502`). Republish from `dist/game.html` (as `index.html`) and `dist/lab.html` (as `lab.html`) after `npm run build` in `hundred-days/`. Pass the live version as `base_version`.
- **Playtest focus:** the player is on a phone first, then the Xbox controller, then desktop.

## Build and test

- `npm run build` writes `dist/game.html` (~2.5 MB) and `dist/lab.html`.
- `bash tools/gb.sh` builds the dev bundle.
- `tools/g.sh "<query>" name '<steps json>'` drives `game.html` in headless Chromium. Steps are `eval`, `wait`, `waitFor` and `shot`. Each run starts with fresh localStorage. Use `?new&debug&day=N&h=H` for direct setups. Use `run_in_background` for long runs, because headless runs at about 0.3–0.5× sim speed.
- The simulated Xbox pad is `tools/pad.js`. Eval its contents in a page first. It overrides `navigator.getGamepads` and records rumble in `window.__rumbles`.
- Debug hooks are on `window.__api`: `G`, `CHAINS`, `PARTS`, `load(force)`, `lendWind`, `turnWinder`, `giveSpring`.

- `node tools/bot.cjs helpful|mixed|neglectful` plays the campaign to an ending (PAGE=dist/game.html for the release build).
- `node tools/player.cjs helpful|average|careless` plays with the pad only and prints a table per day; `node tools/perf.cjs`
  prints draws, triangles and texture reads for fixed views; `tools/sound.sh` renders music and sounds to WAV.
- `tools/look.sh name [day] [hour]` makes the standard contact sheet; `tools/ui.sh` drives the interface with the pad only; `node tools/screens.cjs` pictures and measures every screen, `node tools/satchel.cjs` walks the satchel (docs/UI.md);
  `node tools/hours.cjs out.jpg plaza,quay 7,12.5,22,12r 5,95` shows places at any hour, day and weather;
  `tools/faces.sh` and `tools/sheet.sh` render heads and line-ups; `tools/val.sh` checks clothes for clipping.

## Key systems

- **Art direction:** `docs/ART.md`.
- **Campaign** (`src/game/campaign.js`, `script.js`, `cast.js`): chapters, goals (`G.objective`), day skipping, endings, lines.
- **Look** (`src/game/look.js`, `sky.js`, `post.js`, `ambience.js`): all light tuning is in the table in `look.js`.
- **City** (`src/game/city/`), **people** (`src/character/`), **interface** (`src/game/ui/`, as built at the end of `docs/UI.md`).

- **The Stillness** (`src/game/still/`, checks in `node tools/loop.cjs still`, pictures with `tools/still.cjs`): `field.js` is one map
  (how far in the edge must have come for each spot) and one curve (reserve to metres); the shaders read the same map (`glsl.js`, hooked
  into `look.js`, `sky.js`, the city's vertex code, leaves and smoke). `people.js`: who moves house, who is caught, fetching them.
- **Lives** (`src/game/loop/`, checks in `node tools/loop.cjs saves|uses|page`): `facts.js` what is learned and the turning points,
  `uses.js` what it is good for, `page.js` the threads in the journal, `words.js` waking, early endings, flickers. Kept in
  `lhd-lives-v1` (spare `…v1b`), apart from the life's save `lhd-district-v1`, which carries `lifeNo`.
- **Whose side** (`src/game/sides/`, map in `docs/SIDES.md`): the three sides, nobody's, the way out; what scenes can ask for besides talk (`play.js`); standing, warnings, losses; fourteen endings and their last evenings (`evenings.js`). `tools/roads.js` has a road to each: `node tools/roads.cjs` plays them in node in a second (and lives at random with `--any`), `tools/endings.cjs` the last evenings on the page, `tools/bot.cjs <road>` the whole life.
- **Low Water** (`src/game/quarter/`, checks in `tools/quarter.cjs`): the second district, open from day 24. `plan.js` holds its heights.
- **The post** (`src/game/trade/`, `courier.js`): sorting table, parcels, dead letters, mending.
- **City life** (`src/game/life/`, `tools/life.cjs`): activities, overheard talk, small events, animals.
- **Days of their own** (`src/game/strands/`, contract and notes in `docs/STRANDS.md`, `node tools/strands.cjs`): twelve small stories that go on with or without the courier. `index.js` state, hints, endings, what is left standing; `stage.js` plays one moment; `page.js` the People and Today pages.
- **Whose city** (`src/game/rule/`, docs/CITY.md, `node tools/rule.cjs`): what is built, hung and heard under each power, and who does what there (`folk/`).
- **The Great Regulator** (`src/game/tower/`; `node tools/tower.cjs [--fight real] [--end kept] [--help off] [--sloppy 0.2]`): a room (`rooms/`) that can be climbed. A new floor is a `Hall` with `build`, `tick`, `wind` and `way`.
- **The lens** (`src/game/city/lens.js`; `node tools/seen.cjs`): what is fixed to a house and comes between the camera and her dissolves there, point by point.
- **Climbing** (`src/game/move/`, docs/PARKOUR.md; `tools/fronts.cjs`, `tools/flow.cjs`, `tools/lines.cjs`, `tools/climb.cjs`): the mover and its tricks, `flow`, roof routes, lines, set pieces and the Climbing help setting.

- **Fighting** (`src/game/fight/`, clips in `src/animation/clips-fight.js`, checks in `tools/fight.cjs` and `tools/strip.cjs`): the contract and how to
  call it are at the end of `docs/OVERHAUL.md`. Who fights how is all in `roster.js` and `grey.js`; Ilse's timings are the table at the top of `ilse.js`.
- **Strays** (`src/game/strays.js`, `node tools/strays.cjs`): what gets into the streets, on which day (`TABLE`), and what seeing it off is worth.
- **Clock and reserve:** 10 s per game hour, 6 after ten at night, and 14 on the evenings of days 50 and 100 (`hourSecs` in `game.js`); a finished scene also takes an hour of the day, and the first talk with somebody each day about twenty minutes (`campaign.js` `_spend`). `reserve() = clamp(1 - ((day-1) + h/24 - G.quest.bonus)/100, 0, 1)`. Read it with `G.reserveNow()`.
- **Events** (`src/game/events.js`): rundowns, the 16:00 Mender revive, the 20:00 Watch carts (which can stop people for good), the rain and vigil overrides, and Lantern Night.
- **Errands** (`src/game/errands.js`): messages, fetches, lost items, company, races (these call `G.rumble`), quarrels, and map markers.
- **Projects** (`src/game/projects.js`): the Mender's clock oil, lamp oil (relights lamps), and the music box.
- **Stories** (`src/game/stories.js`): eight personal chains with seven step types. Keepsakes, `endings()`, and save/load/reset.
- **Hand-winder quest** (`src/game/quest.js`): four parts, stages 0–4, and the bonus.
- **Action moments** (`src/game/action.js`): the contract, menu switch and shared bar for `rescue.js`, `lamprun.js` and `rhythm.js`.
- **Crowd and draw calls** (`src/game/crowdlod.js`, `world.js`): static geometry is merged and the scene's matrices are updated by hand (`updateScene`). `l.bulb` is a position marker, not a mesh.
- **Weather** (`src/game/weather.js`): rain (about 18% of days) and Lantern Night (day 50, 20:30–23:30).
- **Input** (`src/game/input.js`): the controller model, with dead zones, a frame-rate-independent camera, nav repeat, and rumble. Settings are stored in `lhd-pad`.
- **Menus** (`src/game/ui/`, see “As built: the menus” in `docs/LOOK.md`): `stage.js` takes and holds the pictures, `shots.js` says from where, one file a page; `menu.js` and `title.js` are the main menu. While a day runs every menu is the satchel's.

## Known limitations

See the "Not verified" and "Known" lines of passes B.8 to B.11 in the devlog. Chrome also needs one click or key press before
sound starts; the game now shows a hint.

## Next

A person has to play it: frame rate on High, controller feel, pacing of the first five days, how fast trust grows, and the
time limits in `rescue.js`, `lamprun.js` and `rhythm.js`.

## Conventions

- Commit to `claude/last-hundred-days-game-c5xd9b` with `git push -u origin <branch>`. Don't open a PR unless asked.
- Commit trailers: `Co-Authored-By` and `Claude-Session` lines.
- Keep the repo free of model identifiers.
- Don't start local HTTP servers. Use `file://` URLs for local checks.
