# Whole-game components: strategy / god / sim (scan 2026-12-08). Mechanics only. R=ready A=adapt F=reference
Priority: situation tests, lockstep multiplayer, condition evaluator, card deck, god powers with budget, speed loop, ending/score.
- Declarative condition evaluator (all/any/not, flags, stat compare, date gates) + effects runner. A, high value. oz src/sim/events.js ~69-290
- Event queue that blocks the turn until the player answers; auto-resolves for bots. A. oz events.js + turn.js
- Card deck: hand size, era gating, upgrade after N uses, catch-up bonus, shuffle. A. oz src/sim/deck.js 268L
- Power table + tiers; balance-of-power AI (rivals ally against a leader). A. oz blocs.js 30-127
- Bot players + scripted AI; ending/score/awards/chapters/crises. R small. oz sim/ai.js, bots.js, score.js, awards.js, chapters.js
- Situation tests: load sim into vm, scripted AI per seat for N years and seeds, grade healthy/concern/broken. R pattern, HIGHEST value. itsforfun tests/situations.js 196L, balance.js
- Host-ordered lockstep multiplayer: command numbering, per-seat whitelist, state-hash desync check, late-join resend, timeouts, lobby with AI fill. A. itsforfun src/mp.js 323L
- Hidden-hand god seat: action table with cost/cooldown, influence regen, agenda objectives. R pattern. src/god.js 175L
- Event chains, arcs, queued cards with cooldown. A. src/cards.js 353L
- Scripted scenarios with briefing + step coach + completion flag. A. src/scenarios.js
- Monthly meter engines (opinion, government sliders+budget, peace accords). A.
- Pause/speed loop: 0/1/4/16/max, accumulator, frame-skip, draw throttle. R. teleoplex js/ui/app.js 24-120
- Tick/month/year cascade; versioned save with migrate/mend and old-save fixtures. A. teleoplex sim.js
- Faction lifecycle (found, join, leave, dissolve, schism, succession). A. factions.js 365L
- God tool table: cost per tool, targeting modes (ground, citizen, pair, group, world, drag), families, power by revelation level. R/A. godmode src/powers.js 1153L
- Citizen need/think state machine, goal/ending flag, sandbox toggle. A. godmode src/sim.js
