# Remaining Game branches: god-sim, software 3D renderer, survivors, creature RPG (list only)
Branches left are one lineage (older snapshots of main); same files repeat. Headers only; sizes in KB. Gaps: nothing for puzzle, rhythm, card/deckbuilder, word/board games, level editor, ghost replay, or accessibility.

1. God-sim engine: fixed-timestep DOM-free sim of citizens (needs, gathering, building, sleeping). godmode/src/sim.js ~1.6k lines 67k (branch gallant-mccarthy). Reference/adapt.
2. Society layer: families, romance, gossip, factions, businesses, money. society.js 50k. Adapt; check fight/war content before reuse.
3. Powers palette: ~55 tools, aim modes (ground/citizen/pair/group/drag), cost budget. powers.js 64k. Adapt; flag violent powers.
4. Generations and memories: ageing, memories, secrets, wants. life.js 25k. Adapt.
5. Voyage and settlements: fog of war, boats, exploration, colonies, trade, raids. voyage.js 40k. Adapt.
6. Touch camera: one-finger orbit, pinch zoom/pan, tap to use. input.js 8.7k. Ready.
7. Objective chain + tests (phone play test, balance). story.js 28k, tests/. Reference.
8. Mobile 3D island renderer, UI, FX, procedural audio. render.js 75k, ui.js 36k. Adapt.
9. Software 3D renderer (N64 look, no WebGL): triangle raster, depth buffer, vertex colour, fog, 15-bit dither, scaled output, scene player. sprouts-tv2/src/sprouts3d.js 155k. Adapt: retro cutscene and low-poly look.
10. Phone vs TV build switch: one source, two layouts (16:9 TV, upright phone with touch buttons). sprouts-tv2 game.js + build.py. Reference.
11. Honest bot, scene, save and project tests. sprouts-tv2/tests/. Adapt.
12. Tower defense (single track): free placement with range circles, forks, hero abilities, fast-forward, first-run guide. clankawatch/tw-module.js 90k. Adapt. (Also in coop-roguelite list.)
13. Swarm survivor: steer, followers auto-fire, pick-one-of-three, whistle area-clear, full-bar super, 5-minute boss, mastery ranks, lab harness. alt/src/lightswarm.js 108k. Adapt.
14. Farm-stand arcade: plant, cook, serve; short timed days; autosave on pause or phone put-down. patchplate.js 96-114k. Adapt.
15. Monster-capture adventure: scrolling tile maps (sw-field 69k), animated turn battle (15k), party (8.5k), 3 save slots with clean-on-load (8k), garden plots (5k), menu (6.5k). alt/src/sproutwild/. Adapt.
16. Bug and treasure collection sandbox: catalogues, cosmetic rarity table, day/dusk cycle. alt/src/console.js 254k. Reference.
17. 2D fighter: pixel font, hit-flash and zoom layers, two-stage supers, survival/training/tower modes, replay timeline. knockout.js 85-189k. Mechanics adapt; real-person-style caricatures, so art and names reference only.
18. Bullet-hell 3D boss shooter: boss bar, orbs, bullets, relics, hub world, controller. grok-fable-astra/index.html 765k. Reference only (parody NPCs, brand jokes).
19. Pixel-font and sprite helpers (mk, flip, snd, noise). Ready.
20. Test bots: roguelite loop, saves onboarding, text audit, menu, playtest. v0.2/tests/. Adapt.
