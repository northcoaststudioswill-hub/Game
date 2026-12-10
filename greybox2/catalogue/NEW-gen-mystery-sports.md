# Whole-game components: mystery / horror / fight board / sports / party (scan 2026-12-08). Mechanics only. R=ready A=adapt F=reference
## Mystery and case generation (itsforfun night-shift/src/mystery)
- Case generator: truth first (culprit, method, motive, red herring, decoys), then simulate the evening over 8 time slots on a move graph. A. simulate.js 20K
- Evidence derived from simulated events (footprints, records, tool marks, stashed loot, junk). A. evidence.js
- Statements and lies: statements follow who was where; culprit gives false alibi then fallback. A. dialogue.js
- Constraint logic (at/notAt/some, findConflict) scoring accusations. R. logic.js 2.4K
- Case validator: plays the case through the public API, rejects unsolvable seeds, retries seed+attempt. R. validate.js
- Investigation session: interview, present evidence, compare two notebook items, sealed accusation. A. session.js
- Seeded RNG. R. rng.js | career: stars and nights unlock cosmetics. A.
## Horror / hazards / NPC social (itsforfun house-rules)
- NPC social AI: talk, follow, warn, mourn, search, rescue; asked-by, wronged, witness, trapped, bash door. A. ai.js 36K
- Affinity bus with line of sight and death reactions. A. night.js
- Per-run deal of traits and secrets. F.
- Gas room that fills then ignites; flood + electricity; fire spread + floor mess. A. hazards.js, fire.js
- Destruction: toppling furniture, ceiling cave-in, window blowout, lockdown. A. chaos.js
- Random hazard director with no fixed ramp. A. director.js
- Lived-in clutter that turns to shrapnel. A. clutter.js, shrapnel.js
- Key hunt + override panel objectives. A. events.js | searchable containers F | doors beaten/pried/braced F | carry, revive, shove F | touch controls R
- Deck flood sim: grid fill with spread rates, sealed rooms/doors, BFS escape flow, jammed stairs. A. new-horizon flood-test
- Per-run randomised disaster (which events fire, no repeat of last run's). A. rollRun
## Fight board and companions (last-broadcast)
- Turn-based fight board: AP turns, allies, depth-3 planner. A. battle.js 22K | rules R | anatomy, attacks, damage tables A
- Companion opinion with refusals and amends. A. opinion.js | party follow AI with flank spots. R. companion.js
- Flag-driven objective tracker. R. objectives.js | repair/salvage loop A | save + play log R
## Minigame and party framework (drawer)
- Minigame plug-in: MINIS.id = {name, kind, how, controls, create(seats)} returning {us, done, ranks, banner}; shared runner/shove/knockout/placing helpers; bag-shuffle picker. R/A, TOP. minis.js
- Shared pickup/gag drop system. R. pickups.js | combat core (wind-up, hit-stop, dodge, grab/throw) A
- Board/turn engine: shortcuts, gates, hazards, rent/ownership, catch-up tax, trick + event cards, CPU space valuation. A. board.js + headless board simulator R
- Shop/profiles/traits; Fight School tutorial with dummy brain; show layer (entrances, photo finish, replay ring). A
## Sports rule engines
- Hockey: clock, score, possession, checking, goalie; flick-gesture moves; replay; skill badges; draft + pay estimate; daily jobs; drills + tutorial with ghost diagrams. A. fivehole
- Basketball: fouls, scoring, tip-ins, play calls, screens, defense stance, pick-and-roll, trash talk buffs, AI levels. A (extract from big file). gotnext
- Career: save slots + code, stat book, shot chart, equippable personality traits, crews with chemistry tiers, sponsors with weekly goals, real-clock events + room windows by clock. R/A
- Football: rule engine (downs, fouls, overtime, playoffs, matchup play model, FG prob) with no DOM R, 61K | roster, depth chart, archetypes, schemes R | play-book builder A | road-to-the-top campaign A | saves with second-tab lock R
- Balance scripts per difficulty with target win rates. R/A
- Platformer parts: stock shop selling run boosts, quick-time events with device glyphs, level builder helper, boss fights, colour-blind/speed settings. A
## Best picks: minigame interface, board engine + simulator, football rules + roster, hockey rules, basketball rules + crews, clock-driven events, case generator + validator, hazard propagation (gas, fire, flood), fight board.
