# THE SEEP: handoff for the next agent

Read `../CLAUDE.md` first (standing rules), then this, then `README.md` (what each source file does) and `PLAYTEST.md`
(what Will is being asked to play and judge).

## What it is

A party RPG with turn-based fights. It is one self-contained HTML page (`seep/index.html`, about 760 KB) built from
`seep/src/*.js` and `seep/src/shell.html` and drawn with raw WebGL. It has no dependencies and no bundler. It runs
on keyboard, controllers (up to four players on one couch with split screen) and phones.

- **Build:** `cd seep && python3 build.py`. This joins `src/*.js` in filename order into `index.html`. Always rebuild
  before testing, and commit `index.html` along with the sources.
- **Load order matters.** Later files change earlier functions by wrapping them:
  `const _f=fn;fn=function(){...; return _f.apply(this,arguments)}`. To change a behaviour, grep every wrapper of that
  function, not only where it is defined. `99_last.js` runs last on purpose.
- **Published copy:** the artifact "The Seep" (slug `793ab24f-5cd5-4ace-bb65-454095475d86`). It is public, so
  republishing needs `shared_live:"public"` and `artifact_title:"The Seep"`. Get the live version with `get_artifact`
  before publishing.

## Checks (all headless Chromium through Playwright, with swiftshader)

| Command (from `seep/`) | Must show | Time |
|---|---|---|
| `node tests/validate.js` | `ALL OK` | seconds |
| `node tests/integrity.js` | `ALL INTEGRITY CHECKS PASS` | seconds |
| `node tests/talks.js` | `97 talks; bad: []` (the count grows with new talks) | about 1 min |
| `node tests/coop_parity.js` | `ALL CO-OP CHECKS PASS` (31 checks) | about 2 min |
| `node tests/campaign_sweep.js will` (and `erin`) | last line `END ... "m":"ending"`, no errors | 10 to 20 min each |
| `node tests/balance_sim.js will 4 [smart\|plain] [0\|1\|2]` | a table of win rate, rounds, wilts, HP left, damage and healing per hero | 10+ min |

Run the first four before every commit. Run the sweeps after anything that touches the story, talks, areas or saves.
Run the simulator after anything that touches fights. The sweeps and the simulator are slow, so run them in the background.
In the simulator, the `DIFFK` environment variable overrides the difficulty multipliers.

## Architecture notes for the newer systems

- **Co-op** (`31_coop.js`, `72_couch.js`, `76_panes.js`, `79_couchqol.js`): `SEATS[s].dev` is a player's device and
  `IN[dev]` its input. Player bodies come from `seatBody(s)`, the count from `coopN()`, and nearby things from `NEARS[s]`. Things,
  NPCs, doors and triggers go through `coopTake(s)`. While drawing for one player, set `LASTDEV` to that player's
  device so the right buttons show.
- **Apart** (`80_solo.js`): `SOLO[s]` holds a player's own area, talk, mode, camera and effects. `within(s,fn)` swaps
  them in, `make(s)` starts one, `fold(s,'pos'|'near')` ends one, and `goAlone`/`travel` move one. `INSOLO` is the seat
  currently swapped in, or -1. The fight HUD inset captures `CB` before `within`, because `CB` is null inside.
  A save while apart writes `G.apart`, and loading it puts players back apart (`putBack`, run from `soloPre`).
- **Auto and the fight brain** (`81_auto.js`): `OPT.auto` is 0 OFF, 1 MY TEAMMATES or 2 EVERYONE, and `isAutoHero(u)`
  tells whether the game plays a member. `value(u,m,out,tg)` scores a move through the real `calcDmg`. `cands`/`from`
  find open spots to act from. `OPT.smart` (SMART SLOP) runs the same brain for non-boss foes. Debug it through `window.AUTO`.
- **Difficulty:** `DIFFK` in `35_combat.js` holds the hp and dmg multipliers for SPROUT, KEEPER and SLOPCORE
  (`[.8,1,2.0]` and `[.75,1,2.2]`).
- **Move defaults** (`99_last.js`): every move gets `id`, `who` and `l`. Without `who:'enemy'` an attack never lands;
  that bug silently broke 39 moves. `tests/integrity.js` now catches it.

## Open items, most useful first

1. **Will's call: should KEEPER (the default) be harder?** The simulator says every fight is won 100% of the time, mostly in 2 or 3
   rounds, with over 80% HP left. Do not change KEEPER until Will answers. If he says yes, raising `DIFFK[1]` is the
   one-line lever. Re-run the simulator afterwards and aim for real risk at bosses.
2. **The simulator cannot find some fights:** pipes, horse, van, ko1 to ko3, hand, beds, basilisk and dl_moths are
   only reached by the story path, or not at all, in `simExtras`. Edit `tests/balance_sim.js` directly: search for
   `simExtras`. It carries its own copy of the sweep's story steps (`const steps=`), so if you change the steps in
   `campaign_sweep.js`, copy them over.
3. **The door-ownership flake:** while setting up check 9 in `coop_parity.js`, about one run in four ends with P1
   apart instead of P2. The check accepts either seat. The cause (which seat owns the door prompt when both stand at
   a door) has not been investigated.
4. **Never tested with real hardware:** real controllers, two players on phones, and a full human playthrough (solo or
   co-op). Everything has been checked by script only.
5. **Content Will flagged to judge** is listed in `PLAYTEST.md` ("New since the last sheet", "Known rough edges",
   "Yours to keep or strike"). His answers decide what to cut or tune.

## How to report

Play it (by script) before claiming it works. Tell Will in plain words what changed and what to try, and call it
"rig-verified, awaiting Will's verdict". New lore goes in `PLAYTEST.md` under "Yours to keep or strike" for him to keep or cut.
