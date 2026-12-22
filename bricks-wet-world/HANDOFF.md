# Brick's Wet World: handoff (build 36.6, Dec 22 2026)

A Three.js collectathon (Banjo-Kazooie, DK64 and Sunshine style) set in North Coast Studios' **Mistake Bay**. Brick and Gary run Drain Daddies, a basement-cleaning crew. The whole game is one HTML file.

- **Live:** https://claude.ai/artifact/6bBUAwyTT1x3ixbfwjtjFg (public, build 36.6 "WHO LIVES HERE", version `1797907460-6a3a`)
- **Play locally:** open `index.html` in Chrome, Edge or Firefox. It needs internet, because Three.js 0.160.0 loads from unpkg.com. For offline play, vendor `three.module.js` plus `examples/jsm/` and change the import map.
- **Saves:** localStorage key `bww-save-1`. Options are in `bww-opt`. The phone's Knockout game saves to `ncko-v1`.

- **Repo:** `northcoaststudioswill-hub/Game`, branch `claude/mistake-bay-game-ideas-lmf0a9`, folder `bricks-wet-world/`. The zip holds the same files.

## What's in this folder
| Folder | What |
|---|---|
| `index.html` | The game: about 14,500 lines and 2.0 MB, with no build step. |
| `shelf/` | Code for the generic cars and buildings removed by the cast-only-town rule, kept for reuse. |
| `docs/VISION.md` | **Start here.** The running design log, build by build: Will's words quoted, every decision, and every invention flagged "mine". |
| `docs/LORE-CAST.md` | The cast as the game uses them. |
| `docs/API-BASEMENTS.md` | The basement-level engine (BLV): how to build a level. |
| `docs/API-JOBS.md` | The return-jobs API (Mario 64-style stars inside each basement). |
| `lore/` | Source canon: `oops-in-advance/` (LORE, SCRIPT, README; episode 3 "Drain Daddies" is the sewer), `mistake-bay/` (BIBLE, SYSTEMS), `mistake-motel/`. |
| `history/swarm-36.x/` | Each build's briefs, agent reports and patch scripts. 36.5 also has `JOBS.md` (the 18 job designs) and the test logs. 36.6 has one folder per area (homes, main, country, island, cellar) with sources and the "mine" lists, and `merge/` with the build order. |
| `history/review-36.3/` | Critic review (magazine style), feedback, play log, and a small site. |
| `art/` | Sky maps of the town (`maps/map_town.jpg`, `map_whole.jpg`, redrawn for 36.6), before/after pairs, and progress sheets (`maps/36.6-sheet.jpg` is the latest). |
| `tools/` | Test harnesses (see Testing). |

## Ground rules (from Will; keep them all)
- **Lore**
  - Lore only. Make nothing up. If you must invent, flag it "mine" in VISION.md.
  - Mistake Bay characters only. North Coast Knockout's roster appears only on the in-game phone.
  - No real people.
  - Banned names: Will, Erin, Marcus, Derek, Louie, Lil Bottie, King Bibi, Mama, Gas Guy. Scapula is not in the game.
- **Rating and tone**
  - TV-MA, not sanitised.
  - Nobody learns anything.
  - No Jewish-stereotype jokes.
  - "Sheckels" is the currency (Will: "it's the currency of Israel"). "See it and send it!" is Will-canon.
- **Characters**
  - Brick is short and solid.
  - Gary drives the van; Brick drives only when selling dabs.
  - Gary says one sentence per episode; everything else he does is a stage direction in brackets.
  - Brick's J greeting is never spelled out.
  - Diane and Denise are never seen.
  - Mort: punctuality, "meat" and rudeness only. He never says "sheckels".
  - Lil Cache is "it".
  - Characters keep their look; the world gets simplified.
- **Town**
  - Cast-only: no car without a cast member, and no house or building without a cast member unless it's a landmark or POI.
  - Shelved code goes in `shelf/`.

## How the code is laid out (search for these)
- **`Math.random` seeding:** `Math.random` is seeded from early in the module until `Math.random=_MR`. Anything that draws random numbers before that changes the whole town layout. Put new top-level code **after** `Math.random=_MR`. Basement levels use their own level-local PRNG and are built lazily.
- **Basements (BLV):**
  - Levels are `BLV.def('<key>',function(L){...})` blocks, placed before `/* ---------- BLV levels end ---------- */`.
  - Keys and jobs: mort→mort, gas→vern, hall→glenn, lanes→lanes, dome→casino, spin→spin.
  - Builders: `L.room`, `L.box`, `L.plat`, `L.zone` (camera zones), `L.end({pay})`. Statics are merged per material in 40 m cells.
- **Return jobs:**
  - Each level registers jobs 2–4 with `L.job(n,{name,brief,pay,spawn,goal,end,setup(L,J)})`.
  - Helpers: `J.timer`, `J.noHit`, `J.collect`, `J.defeat`, `J.reach`, `J.fail`, `J.pay`, `J.rearm`, `J.off`.
  - The level is rebuilt for each job. See `docs/API-JOBS.md`.
- **Camera:** `CAM={...}`, `camFix`, `autoYaw` (a Lakitu-style swing), and the wall-fade shader (`FADE`, `fadeUpd`, `L.fade(obj)`; `userData.noFade=1` opts a mesh out).
- **Money:** a single `money` value. All text goes through `moneyTxt(n)`, which gives "N sheckels". `moneyTxt(n,'n')` gives the bare number and `moneyTxt(n,'h')` gives coin plus number as HTML.
- **Saves:** basement progress lives in `ext.blv` as `{got:[ids],tot,wu,at,jt}`. Ids:
  - `bl:<key>:s<n>`: a sheckel
  - `bl:<key>:j<n>`: a J
  - `bl:<key>:x<n>`: a special
  - `bl:<key>:job<n>`: a return job done
- **Test hooks** (only on test pages built by `tools/tests/mkgame.py`, which expose `window.__bww`):
  - `__bww.BLV.warp(key,'start'|'end'|n)`
  - `BLV.finishNow()`
  - `BLV.job(key,n)` (warp to the level first)
  - `BLV.jobNow()`
  - `BLV.info()`
  - `window.__fast=3` speeds up the simulation.

## New in 36.6: where it lives in the code
- **Houses:** the block `/* 36.6 (homes): ... */`. One entry per cast house in the order of `HI`.
- **Who is inside a house:** `insOwner`, `insOwnerOff`, `insHomeTalk`. `d.folk`, `d.res` and `d.t` on a house door are worked out live from `LIFE.folk`.
- **Main Street and Bayfront:** `dressMain()`. **Island:** the `I6` block. **Country:** `CTRY`. Each is one block just before the `bwwVer` line and runs after the seed.
- **Basement dressing:** `dressRooms(L)` in the BLV engine, plus a few lines in each level.
- **Phones:** `LITE` is on for touch devices, or with `?lite` in the address. On phones `vinyl()` returns a plain material, so never copy it into a `MeshPhysicalMaterial`: use `.clone()`.
- **Memory:** clear build-time lists when a block is done. A small function that outlives the build keeps every list in its scope alive.

## Testing
The scripts use Node and Playwright (Chromium with `--use-gl=swiftshader`). **Paths inside them are hard-coded to the old build machine** (`/tmp/claude-0/.../scratchpad`). Change those paths before running.
- **`tools/tests/mkgame.py N`:** makes a test page that exposes `window.__bww`, plus `mod_check.mjs` for `node --check`.
- **`tools/tests/hdr.js`:** browser launcher. It serves Three.js from local `node_modules/three`.
- **`all6d.js`:** warps into all six basements, finishes each one, and checks pay, done and errors.
- **`jobs18.js`:** enters all 18 return jobs, completes each, and checks pay, return upstairs and errors.
- **`cam.js`:** camera distance at every checkpoint. Env: `TAG`, `N`, `LV`.
- **`lay.js` + `lay30.json`:** layout snapshot of the town (spawns, NPC homes, landmarks).
- **`tools/regression/runreg32.sh`:** town regression: audit, errp, world2, reach, roadprops, drive, life2, tut2, mob3. The baseline is `reg32.log`. life2 head-counts vary from run to run. The world2 City Hall board at 5:30 PM is flaky.
- **`tools/map.js` and `shots.js`:** labelled top-down sky map renderer.

**Faster tools from 36.6 (`tools/tests/36.6/`):** `kit.js` only draws when asked for a picture, so the game runs many times faster. `reg.sh` runs the whole town check in about 3 minutes. `lite.js` checks the phone version, `mem.js` memory, `cost.js` drawing cost, `job1.js` every first job, `homes_sweep.js` who is in bed. `v.js`, `bots.js` and `job.js` are the bot that plays return jobs with real key presses.

**36.6 results:**
- Town check: clean. Every bill, J token, sign, house and crate is where it was in 36.5.
- Job 1 of all six basements and all 18 return jobs: finished and paid with 0 errors.
- Phone version: loads with 0 errors, 13 views looked at.
- Memory: about 27 MB more than 36.5 at the start, flat over repeated jobs.
- Won with real key presses by the bot: Mort 2-4, Lanes 2, Lanes 3 (8 of 10), Dome 3 (9 of 10).

## Open items
- **Not tested:** a real phone or a real frame rate; the lake drained; riding Mort's Wheel past the new struts; walking the new paths by hand.
- **Only finished by the test hook, never by real key presses:** every job 1; City Hall, Gas-N-Go and Spin City 2-4; Lanes 4; Dome 2 and 4.
- **Engine:** `L.trigger` uses a strict `py>y0`, so floor-level triggers never fire (levels work around it). Mort's clock chute has two strips with no floor (now an ordinary fall).
- **For Will to veto:** the "mine" list in `docs/VISION.md`, Build 36.6. The biggest: Baron Hustle's false front, Sir Reginald's riverboat house, Big Merv's thorns, the Liberty Goose's crown and torch.
- **Will's unanswered question:** the 32 "GLENN · TEMPORARILY YOURS" yard signs are all the same. Keep them identical (canon: one per yard), or vary the second line with Glenn's canon lines?
- **Roadmap:**
  - A sewer main-line hub level.
  - Small one-room basements for cast houses, from a shared kit.
  - Two more big levels: the data centre under Lantern Hill, and one landmark with the strongest canon.
