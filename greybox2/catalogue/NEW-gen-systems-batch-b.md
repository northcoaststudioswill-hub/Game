# Game systems batch B: onboarding, pacing director, dev boards, timing, drills, board games (list only)
From headers and docs only; lines approximate. R = ready, A = adapt, Ref = reference. Strip lore, names, gore.

## Onboarding and playtest (twenty-one-pilots-lore branch unquiet/severed/game.js; others)
- Playtest guide pager: paged how-to, known-issues page, flip keys, focus on Start. GUIDE/openGuide ~1373-1408. A.
- First-time hint cards: each fires once, stored in save, corner tag in play, full card at camp, off switch. HINTS ~1413-1516. A.
- Tutorial prompts with keyboard + touch text. TUT ~2487. A.
- Version + bug-report block on title. playtestBlock ~2058. R.
- Control strip: context-sensitive button hints for touch/pad. oops-in-advance ctl.js 10k. R.
- Playtest sheet templates with controller table and flag-a-moment: hold-that-note PLAYTEST.md, last-broadcast PLAYTEST.md, drawer PLAYTEST-CHECKLIST.md, quirky-lamport docs/playtest-*. R as templates.
- Rebinding UI ~1172-1302 in severed game.js. A.

## Pacing and hazards
- Horror pacing director: moods, tempo calm/normal/frenzy, novelty-biased event roll, blackout timer, 720 s night. itsforfun saw-survival house-rules/src/director.js 17k. R/A, top priority. Strip gore and kill mechanics.
- Telegraphed hazards, disarming, fires. hazards.js 72k, fire.js 7k. A.
- Night setup/deal, chaos events. night.js, chaos.js. A.
- Hazard ring with one gap to dash through; dark pools. severed addGapRing ~2790. A.
- Dash with i-frames, two charges, last-instant dodge reward. severed ~1832. A.
- Ground telegraph and hit-stop helper; reload sweet-spot band. hold-that-note index.html (634k). A.
- Boss patterns with minion cap. oops-in-advance boss.js 30k. A.
- Act modifiers (sale, dark, fast) for run variety. couch.js 22k. A.
- Rule-modifier picker (toggles that add payout). severed README. Ref.

## Timing, drills, progression
- Timing moments (hit, hold, sequence mini-jobs). oops-in-advance moments.js 18k. A.
- Drills with bronze/silver/gold medals. fivehole drills.js 19k. A.
- Coach-led lessons with ghost-input prompts. school.js 12k. A.
- Skill badges: 4 categories, tiers, XP. smarts.js 7k. A.
- Move table with evade/poke modifiers. moves.js 17k. A.
- Shop with pay-half-now-half-later. season.js 29k. A.
- Dev menu: act/checkpoint warp, god mode, unlock all. dev.js 8k. R.

## Board/party, fighters
- Board loop with gates, shortcuts, hazards. drawer board.js 81k. A. Headless balance simulator docs/review/board-sim.js 36k. R.
- Party brawler clobber and haymaker charge. clobber.js 12k. A. Pickups 13k, shop 6k, ragdoll 17k. R.
- Minigame sets minis*.js (~190k). Ref.
- Fighter frame data, combo, launcher, sweep, throw, pixel-IK rig. knockout.js (85k; same file on several branches). A.
- new-horizon greybox-moves 28k, anim 19k, avatar 23k, pad 13k. A.

## Look, lighting, combat, QA
- Lighting rigs as data (RIGS, buildRig, applyRig). last-broadcast engine/lighting.js 4k. R.
- Combat director, battle, shot judge, cameras, damage tables, region damage. combat/*.js. A. Strip dismember-style damage.
- Character kit: factory, archetypes, animator, clips, ik, talk. A.
- Game layer: dialogue, companion, opinion, save, playlog. A. Lab with inspector, combat lab, QC. A. SYSTEMS.md (34k) is the best doc.
- QA engine with robot player, speed test, baseline compare. beautiful-heisenberg-5c5l2k gore/ (name refers to a QA tool). A.
- Split-screen pad sign-in. house-rules input.js 9k. A. AI people ai.js 36k, people.js 38k. A.

## Strategy, sports, era progression
- Turn engine (1 turn = 1 month), chapter objectives (3-5 yr eras), card deck, reputation decisions, crises. oz stoic-keller src/sim chapters.js, deck.js 19k, decisions.js, crises.js 5k. A. Verify no real-person/brand source content. Docs ENGINE.md 53k, BALANCE.md. Ref.
- Football engine: playbook, team, archetypes, game 61k; career/money/gear/offseason. quirky-lamport. A. Data may hold real-person likeness: reference only.

Flags: unquiet README suggests a real-person likeness is possible: reference only. kira main has nothing. Not found: seep, a dedicated puzzle/room-lock module.
