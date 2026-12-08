# Whole-game components: life / colony / open-world sims (scan 2026-12-08). Mechanics only. R=ready A=adapt F=reference
Gaps found nowhere: an automatic difficulty tuner; a calendar with seasons (nearest: storyteller tension, rain-day roll).
Loop and pacing
- Storyteller event director: weighted random events by category, a tension value raises/lowers hardship odds, no repeats, 5 pacing profiles, forceEvent for tests. A, BEST pacing piece. hollowkin sim/storyteller.js
- Clock + countdown reserve (25 s/hour, fixed day count, bonus actions extend reserve). A. hundred-days game.js
- Errand generator: message, fetch, lost item, company, race, quarrel + map markers. A. errands.js 22KB
- Contracts: delivery jobs to named spots. A. wildborough contracts.js
- Courier satchel (carry 3 + delivery asks). A.
- Scheduled world events + special nights; weather with ~18% rain days. R. hundred-days events.js, weather.js
World sim
- Needs decay (charge, saturation, integrity), starvation injury, rates by workload/biome/youth. A. hollowkin sim.js 219-260
- Utility AI: score every option; tasks as generators (goTo, dig, haul, escape). F. ai.js
- Designation job queue with priority + reservations. R. jobs.js 5KB
- Structure state machine with material delivery. R. structures.js
- Threats/raiders with a "spent" state. A. | shared knowledge and bonds. A.
- Day schedules: hourly timetable per archetype, activityAt(schedule, hour). R. hundred-days schedule.js
- Wildlife day/night activity windows. A. | garden (crops, soil). A. | weather moods. R.
Progression and story
- Trust/heart meter 0-4 gates greetings and stories. A. citizens.js
- Story-chain engine: owner + unlock day + trust gate, 7 step types (talk, collect, meet at time, carry...), journal per step, keepsake reward, endings(). R after data swap. stories.js
- Multi-part quest tracker. A. | multi-stage ending trigger (insight, gather, answer-or-silence timers). A.
- Treasure: charts deciphered over time, helpers speed it up, dig reveals caches with a loot table. R. wildborough treasure.js
- Economy: demand, margin, reputation price multipliers; shared inventory, buildings. A.
- Progression data tables (BUILD, BUSINESSES, RESEARCH, BLUEPRINTS, SHOP) + recipes. R. | Almanac collection log by chapter. R.
Tools and balance
- Headless balance rig: 8 worlds in parallel, survive/econ traces, death-cause tracer, sabotage probe, seeded random. Rule: compare batches, never single runs. R. hollowkin tools/rig
- Acceptance sim tests; HANDOFF template (file map, commands, workflow, known gaps). R/A.
- Pose/collision validator with pass/warn/fail. R. | URL-param debug setups (?new&debug&day=N&h=H). R.
- Playwright playtest with real keys, screenshots at key moments, error report, in-game coach notes; mobile check script. A. wildborough tools/playtest.mjs
- Save: versioned key, base64 export/import, save-to-file. R. wildborough core/state.js, files.js
- Low-tier render quality switch. R.
