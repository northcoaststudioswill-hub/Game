# MASTER IMPORT LIST (2026-12-08). Nothing here is built yet. Mechanics only: no names, lore or brands.
Source lists (full detail, files and line ranges): NEW-2026-12-08.md, NEW-deep-scans-2026-12-08.md, NEW-gen-mystery-sports.md, NEW-gen-sim.md, NEW-gen-strategy.md, NEW-gen-tools-story.md, NEW-graphics-styles.md, NEW-paper-game.md, NEW-paper-look-spec.md
R=ready A=adapt F=reference. Rights: realistic people models, the band-brand game and parody finishers are reference only.

## A. Make it verifiable (do first: makes every later import safer)
1. Content integrity checker (every referenced id exists) A
2. Data validator + dialogue-reaches-an-end test R
3. Case/seed validator (rejects unsolvable seeds) R
4. Auto-play balance simulators with target win rates per difficulty A
5. Seeded sim runner with --set path=value A
6. Whole-game QA runner at 5 phone/tablet sizes + text-playbook bots A/R
7. Perf probe (draw calls, triangles, shadow casters per scene) R
8. Audio mix meter (RMS/peak targets, exit 1) R
9. Regression harness (fresh context per check, fail on page error) R
10. Playtest report builders + blind/code review templates F

## B. Make it shippable
11. Single-file ES-module bundler R | 12. Template build with include markers R
13. Save slots with transfer code + namespaced storage R | 14. Versioned save + migrate/mend + old-save fixtures A
15. Handoff / systems / playtest doc templates R | 16. Repo audit template F

## C. Game-structure engines
17. Minigame plug-in interface (id, name, controls, create(seats) -> done/ranks) R TOP
18. Board/turn engine + headless board simulator A
19. Football rule engine + roster/depth chart R | 20. Hockey rules + flick moves A | 21. Basketball rules + crews + sponsors A
22. Clock-driven events and room windows R | 23. Career: stat book, shot chart, traits A
24. Fight board (AP turns, allies, planner) A | 25. Companion opinion + follow AI A/R
26. Run/ledger/memory engine A | 27. Episodic structure (cold open, acts, boss, recap) A
28. Wave/round/twist/season engine + meta shelf A | 29. Quick-job minigames (mash, stop, needle, sequence, resist) R
30. Lane runner / chase mode A | 31. Platformer level builder helper A

## D. Sim, pacing and story
32. Storyteller event director (tension, categories, profiles) A BEST
33. Needs decay + injury | utility AI | designation job queue | structure builder with material delivery A/R
34. Day schedules by archetype R | 35. Calendar day + countdown reserve A
36. Trust/heart meter gating lines and stories A | 37. Story-chain engine (7 step types, journal, keepsake) R
38. Errand generator | contracts | courier satchel A | 39. Scheduled world events + special days + rain days R
40. Treasure: charts, caches, loot tables R | 41. Almanac collection log R | 42. Economy: demand, margin, reputation A
43. Case generator: truth then simulated evening, evidence, lies, accusation session A TOP
44. Choice-consequence threads | once-per-run random cutscene deck | scripted beat player A
45. Journey/hint system + knowledge-gated journal A | 46. NPC daily beats + reactions + social AI A
47. Declarative condition evaluator + effects runner A | 48. Event queue that blocks the turn A | 49. Card deck (hand, era, upgrades, catch-up) A
50. Faction AI: balance-of-power, lifecycle A | 51. God powers with cost, targeting modes, budget R
52. Pause/speed loop 0/1/4/16/max R | 53. Ending/score/awards/chapters R | 54. Host-ordered lockstep multiplayer A

## E. Hazards, combat and movement
55. Hazard spread: gas then ignite, fire, flood+electric, cave-in, window blowout, toppling A
56. Random hazard director (no fixed ramp) A | 57. Clutter becomes shrapnel A | 58. Per-run randomised disaster A
59. Room-clear rule + hazard pools drain + calm timer + two door choices A | 60. Echo copies replay your strikes A
61. Dash tech, deflect, hit stop, shake, chain counter R/A | 62. Hit/hurt resolution, throws, specials, status effects A
63. Per-limb health, limbs off, crawling A | 64. CPU in 5 tiers A | 65. KO replay, training dummy loop, combo trials A
66. Telegraphed duel AI with feint A | 67. Attack tokens/flank roles A
68. Skate model (ollie, grind, manual, bail) + combo scoring R | 69. Gaps as data (takeoff/landing predicates) R TOP
70. Spots from box constants, halfpipe, drained pool R | 71. Fast-travel map + zones R | 72. Photo shoot, tags, DIY spot A
73. Skate camera (momentum follow, FOV kick, wall raycast) R

## F. Look and sound
74. Paper look steps 1-8 (see NEW-paper-look-spec.md) S..XL | 75. Toon ramp + ink outline R | 76. Rim light R
77. Sky gradient dome R | 78. N64 low-res + dither + fog A | 79. 16-bit quantise + Bayer R | 80. Night-city grade A
81. Old-TV / film grade A | 82. Dream filter stack + PS1 wobble A | 83. Raymarched fractal place A | 84. Painted env map A
85. Adaptive resolution loop R | 86. Reactive music mix by mood R | 87. Generative music + procedural audio A
88. Paper creature kit, beast schema, encounter kit, partner record A | 89. Smoke-trick particle presets A

## G. UI and access
90. Key rebinding with swap R | 91. Device glyphs follow last input R | 92. Control hint strip R | 93. Colour-blind HUD A
94. Perf overlay R | 95. Gamepad layer (dead zones, rumble, repeat focus) R | 96. Single-focus menus F | 97. Speech card, name card R
98. Character select grid with portraits shot at boot A | 99. Assist mode | quality cap | 3 slots A

## H. Character Maker additions (the animation question)
100. Animation tab: play every move/pose, feel sliders, moves list, own poses, idle temperament, test strip, Claude fills it in
101. Fight stance + strike-progress poses + spring animation + face rig (from fighter) A
102. Clothing items and hair shapes as presets A | 103. Boss skeleton set A

## I. Not found anywhere (would have to be written new)
Automatic difficulty tuner | seasons calendar | rhythm timing engine | localisation | credits generator | PIN dev menu | halftone/watercolour/posterize looks | procedural place names

## Round 2 detail lists (read these for the full items)
- NEW-gen-coop-roguelite.md: run tracks and room gen, bargain/boon cards, loot-and-carry-home, heat, horde director, tower defense, cooking, creature base building, fighter trials.
- NEW-gen-action-rpg.md: stealth cones, melee/dodge, boss patterns, platformer feel (coyote/buffer), checkpoints, hangouts, home decorating, contract board.
- NEW-gen-renderit-sailing.md: fractal sky and SDF shaders, map reveal, gate unlocks, voxel house, boats and docking, story arrow, play-bot playbook.
- NEW-assets-characters.md: the 4 real .glb files, MakeHuman morphs, hair/face/cloth/expression code, retarget, pose tables, fonts.
- NEW-audio.md: phone silent-switch fix, ducking mixer, generative music, formant voices, creature voices.
- NEW-racing-hubs.md: drift karts, track format, item roulette, rubber-banding, split screen, tilt platforming, party minigames, hub shell, lobbies.
