# Co-op, roguelite, extraction, horde, tower defense, cooking, creatures (list only, nothing imported)
Mechanics only. "ready" = copy-adapt module; most is 2D-canvas or custom-renderer code with shared globals, so check line ends at import time. Line ranges approximate.
Short names: RD64 = rootdeep64 branch, LS64 = lightswarm64 branch, OC = outdoorcat branch, ALT = Game main alt/.

## Run structure and rooms
- Run track generator: 3 acts, 12 typed chambers (fight, pit, swarm, trap, cache, rest, elite, boss), biome variants, rest guarantee. RD64 rootdeep64/src/dungeon.js:26-60, 25.6k. Adapt.
- Room layout generator: obstacle patterns (scatter, pillars, walls, ring, chasm, vents) with flood-fill reachability check, retry 12x. dungeon.js:62-97. Adapt.
- Stage director: per-stage rules (pit falls, hold-out swarm timer, trap vents, cache room, elite flag). dungeon.js:97-160. Adapt.
- Boon / shop screens. RD64 game.js:84-123. Reference.
- Bargain cards: curse for N chambers paired with permanent blessing, two offers per run. bargain.js:19-43, 3.7k. Ready.
- Weapon mod and aspect offers: two picks per run from per-weapon pool. whittle.js:4-60, 12k. Ready.

## Co-op and input
- Hot-plug couch join/drop up to 4 (keys, second keyboard, pads, touch) plus menu nav. input.js:20-120, 11k. Ready.
- Profiles: 4+ save slots, name entry, per-profile saves. profiles.js:6-52. Ready.
- Per-character kit hooks (onHit, onHurt, onKill, per-chamber). kits.js, 5.6k. Adapt.
- Host-authoritative snapshot sync + lobby advertising. net.js:64-145, 29k. Reference (we already have NCNet).
- Dodge / attack / damage feel: game.js damagePlayer, moves.js, motion.js. Reference.

## Loot and extraction (OC)
- Carry-home run: trips counter, stash, sell to market; market wants 3 items at 2.5x, rotates every 3 trips. loot.js:79-115 + market.js:35-55. Adapt.
- Heat and pursuit: witnessed crimes raise heat 0-6, hunters spawn at 2-5. heat.js:18-60. Adapt.
- Timed heist event with dropped loot reward. heists.js:23-90. Reference.
- Escape / moving-day events (find lost pet, loot the truck). escape.js:29-90. Reference.
- Construction site gaining a stage every 2 trips. construction.js:45-100. Reference.
- Den upgrades: 18 room levels, trophy shelf, souvenirs. homeup.js:19-70. Adapt.
- Crafting workshop: recipe checks stash, make now or pack for next trip. craft.js:28-60. Ready.
- Dig-spot finding by sneak and sniff, treasure bank. loot.js:56-110. Adapt.
- couch.js 13k, coop2.js 6k. Reference.

## Horde and waves (ALT, LS64)
- Horde director: timed events (45s, 60s, 120s... boss at 300s), time-scaled enemies. ALT lightswarm.js:249-290. Adapt.
- Level-up card deal: new weapons, upgrades (cap 5), relics, reroll. lightswarm.js:310-327. Adapt.
- Meta upgrades and goals list with unlock checks. lightswarm.js:83-150, LS64 sim.js:25-135. Ready.
- Chaos layer: damage numbers, kill-streak words, gibs, beams. LS64 chaos.js, 17k. Ready.
- Signature weapon patterns (orbit, nova, homing, chain, spiral, rain). LS64 sig.js:11-103. Adapt.

## World map, places, collection (LS64)
- World map with edges/regions, place unlocks. map.js, places.js, worlds.js. Adapt.
- Profile avatar chips + menu/tabs kit. menus.js:24-44. Adapt.
- Records and collection stats. sim.js, roster.js. Reference.

## Tower defense, cooking, creatures (ALT)
- Tower defense: 6 towers x 2 forks + grand upgrade, hero costs, powers, 3-map night frontier, stars, perks, endless, 3 slots. clankawatch/tw-module.js:61-210 (90k) + tw-creeps.js + tw-controls.js. Adapt.
- Cooking / farm stand: grid map, seed crates, plots, stations, recipe order, days with stars, customers and tips, crew helpers, upgrades. patchplate.js:34-340, 114k. Adapt. Tests alt/tests/pp_test.js.
- Creature base building: workers with skills on building jobs, bench crafting queue, recipes, construction. sproutwild/sw-base.js:16-146. Adapt.
- Creature party follows and gathers (trees, rocks, ore, fiber). sw-party.js:13-44. Ready.
- Creature battle screen. sw-battle.js. Reference.
- 2D fighter: tower, survival, trials; rule modifiers (turbo, moon gravity, big heads), stances, supers, procedural limb rig. knockout.js:194-237, 283-500 (189k). Adapt. Tests alt/tests/ko_lab.js.
