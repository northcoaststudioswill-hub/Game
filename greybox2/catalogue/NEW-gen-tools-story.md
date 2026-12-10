# Whole-game components: tools, QA, story, RPG (scan 2026-12-08). Mechanics only. R=ready A=adapt F=reference
## Make it verifiable (highest value for "a prompt makes a tested game")
- Content integrity checker: collects every referenced id by regex, checks each exists. A, most reusable. sprouts-rpg tests/integrity.js 5KB
- Data validator (talk labels, fight->enemy->move, area->NPC talk). R pattern. validate.js 1.6KB
- Dialogue termination test: every talk reaches an end within 80 steps. R pattern. talks.js
- Whole-campaign random sweep (random player, auto-advance dialogue). A. campaign_sweep.js
- Fight balance auto-play sim (every fight N times at a difficulty; win rates). A. balance_sim.js 14.5KB
- Full-match balance sim with win-rate targets per difficulty (~75/50/30%). A. quirky-lamport tests/balance.cjs
- Seeded sim runner with benchmark targets and --set path=value to try a rule change. A. oz tools/sim.js + docs/BALANCE.md report template
- Headless battle balance band test. A. last-broadcast tests/balance.test.mjs
- Whole-game QA runner (build, ~60 bots, camera + floating-geometry checks, pad/touch at 5 sizes, file:// run). A. rebound qa/run-all.sh
- Text-playbook play bot via fake gamepad/touch, one-file scripts. R. rebound qa/sim.js, bots/*.txt
- Regression harness: fresh context per check, fails on any page error. R pattern. unwritten tools/regress.mjs; oops-in-advance tests/regress.sh (GAME_FILE env var)
- Perf probe (draw calls, triangles, shadow casters, programs, CPU ms per scene per quality). R. last-broadcast tests/perf-probe.mjs
- Audio mix meter: headless RMS/peak per bus; targets -30..-16 dBFS, peaks <-1, score 4 dB under rest; exit 1 on miss. R. unwritten tools/mix.mjs
- Gate script (build then ~35 test files, exit 1). A. | headless smoke test with stubbed renderer. F.
- Script dump to a readable SCRIPT.md for story review. R pattern. oops-in-advance tools/
- Playtest/QA report builders to one HTML page; blind-player and code-reader review templates. F.
## Make it shippable
- Single-file ES-module bundler (refuses default exports, cycles, dynamic imports). R. rebound build.py 8.5KB
- Template build with include markers (/*@three*/, /*@font*/ base64). R. quirky-lamport build.py
- Save slots with transfer code + namespaced Storage wrapper. R. unwritten core/saves.js
- Handoff + systems + playtest doc templates (file map, commands, workflow, gaps). R. quirky-lamport docs/HANDOFF.md, SYSTEMS.md; oops-in-advance HANDOFF.md; last-broadcast PLAYTEST.md
- Repo audit template (what exists / reusable). F.
## Story and RPG parts
- Run/ledger/memory engine: seeded run of days ending in a fixed fight, persistent ledger, memory unlock order, closeRun scoring. A. assay/gar run.js
- Scripted beat player (cards, lines, narration, choices, shots, walks, poses from a beat list) + pad-navigable choices. A. recall.js
- Choice-consequence threads (flags set now, read later). A. sprouts threads.js, fates.js
- Once-per-run random cutscene deck (weighted, ~every 4 min outdoors). A. 67_chance.js
- Journey/hint system: 3 acts of steps read from world state, objective line, delayed hints, things-to-try. A. unwritten journey.js
- Knowledge-gated journal (only what has happened). A. | dialogue choices as gestures. A.
- NPC daily story beats; NPC reactions (startle, greet, follow). A.
- Telegraphed duel AI with feint; fist-fight resolution. A. assay/gar ai.js, combat.js
- Auto-play fight brain / auto teammates option. A. 81_auto.js
- Split-screen "go separate ways" then merge. F. 80_solo.js
- Episodic structure (cold open, acts, boss, recap, ledger). A. oops-in-advance show.js, season.js
- Quick-job mini-games: mash, stop-at-target, swinging needle, sequence, resist. R/A. moments.js
- Lane runner / chase mode. A. run.js | wave/round/twist/season engine with per-season difficulty table, side bets, door pick, meta shelf. A. hold-that-note
- Control hint strip following last device; dev menu. R. oops-in-advance ctl.js, dev.js
Not found anywhere: a rhythm timing engine; a PIN dev menu; localisation; a credits generator; adaptive-resolution loop (only the paper game has it).
