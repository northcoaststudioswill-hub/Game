# Total report: what the scans found and how it improves Greybox
Lists only. Nothing imported. Everything here came from file names, headers and commit notes, so each item needs a real read at import time. Mechanics only; lore, names and brands stripped; real-person, band-music and gore sources are reference only.

## Size of it
About 20 list files in this folder. MASTER-IMPORT-LIST.md has 103 ranked items; the round-2 and batch lists add roughly 350 more pointers. Most code is 2D-canvas or custom-renderer, so "ready" means copy-and-adapt, not drop-in.

## Biggest finds
- Only 4 real .glb files exist anywhere. The value is code and JSON: hair, face, cloth, expression, retarget, MakeHuman morph targets (CC0), pose tables.
- Pacing director (horror night director with calm/normal/frenzy tempo), storyteller event director, horde director: one pattern, three versions.
- Roguelite run track (typed chambers, reachability-checked rooms), bargain and boon cards, loot-and-carry-home with heat.
- Contracts and dynamic economy, NPC daily schedules, wildlife schedules, creature needs and breeding.
- Racing: drift karts, track data format, item roulette with catch-up, rubber-banding, split-screen.
- Tilt-the-world platforming and about 26 couch minigames as mechanics.
- Phone fixes: silent-switch audio unlock, quality governor, context-lost handler, touch sticks.
- Shaders: fractal sky, SDF toolkit, bloom chain, map reveal.

## How it improves each Greybox feature
- **Characters and Maker:** hair, face and expression systems, cloth, morph sliders (MakeHuman), retarget code, crowd variation, and pose tables. Fills the Maker's missing hair/face/clothing and the Animation tab idea.
- **Creatures:** needs meters, genome and breeding, task AI, wildlife schedules give creatures lives, not just bodies.
- **Area, level and dungeon generators:** typed run tracks, flood-fill checked rooms, ribbon roads, island tables by biome, cave SDF biomes, strata. Fixes the "arena foes in cover" class of bugs with reachability checks.
- **Enemies and combat:** stealth cones with alert meter, attack tokens, boss pattern tables, telegraph rings, hit-stop, perfect-dodge, drone AI, difficulty scaling.
- **Movement and camera:** coyote/buffer tuning table, lock-on camera, closed-room-safe camera, grind and combo scoring, boats and docking, tilt sim.
- **Economy, quests, inventory:** dynamic prices, contract board, errands, couriers, crafting, cooking, bases, tower defense.
- **Missions and story:** encounter scripting steps, bark system, relationship and hangout scenes, chapter and era objectives, story arrow.
- **Menus, onboarding, accessibility:** playtest guide pager, one-time hint cards, control strip, remapping with tests, pad layouts and menu nav, profiles and save slots, colour-blind work (not found; still to build).
- **Online and couch:** the new NCNet kits already cover codes; add host-ordered sync with resync fingerprints, team minigames, hub shell, hot-plug join.
- **Look and sound:** paper look, SDF shaders, lighting rigs as data; ducking mixer, generative music, formant voices, creature voices, weather beds.
- **Testing:** rule-based play-bot playbook, QA robot with baselines, board balance simulator, replay recorder, playtest sheets.
- **Studio / prompter (pitch to playable):** every item above is a candidate block the generator can pick by game type, so a prompt yields complete games, not just levels.

## Gaps nothing in the repos covers
Colour-blind modes and perf overlay (not found), spectator mode, sound-effect and ambience loop files, puzzle/room-lock module, offline audio mix measurement, LOD code.

## Rights and cleanup
- Music files: real-band, reference only.
- Adult or gore content in two story games and one horror game: keep pacing/structure, strip the rest.
- Possible real-person likeness: one 3D head model, one football data set, one lore game.
- Fonts: check each licence before shipping.

## Suggested import order (when you say go)
1. Checkers, minigame interface, case generator, pacing director (already in the master list)
2. Phone fixes and onboarding (audio unlock, hint cards, guide pager, remap)
3. Run track + boon cards + loot loop (roguelite template)
4. Economy, contracts, schedules
5. Hair/face/cloth into the Maker, plus Animation tab
6. Racing and party kits on NCNet
7. Look and sound upgrades

## Update: more scans (batch A/B, remaining Game branches, archive games)
New lists: NEW-gen-systems-batch-a.md, NEW-gen-systems-batch-b.md, NEW-gen-pocket-lantern-rest.md, NEW-gen-archive-games.md.
New strong finds: procedural character factory with 16 expressions and data-only archetypes (last-broadcast); football GM and civilization sim module sets; event-card + condition/effect interpreter (oz); loans/debts and dice (guttercrown); software 3D renderer for a retro look; 3-slot save manager; objective arrow tracker; in-game feedback form; god-sim citizen AI and touch camera; city-builder saves and online relay.
Still not found: puzzle, rhythm, card deckbuilder UI, word games, level editor, accessibility modes.
