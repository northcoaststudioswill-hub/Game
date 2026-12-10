# Action-RPG slices: stealth, melee, bosses, platformer feel, hub and hangouts (list only, nothing imported)
Line ranges approximate. Mechanics only. Two sources contain adult-themed content (sootborn, hearthside): strip it when importing mechanics. No stealth in second-chance/quiet-between/starhaven; starhaven and sprouts-tv2 are handheld mini-game collections.

## Stealth and missions (sootborn)
1. Vision-cone guard: distance + facing cone, wall-blocked rays, alert fill/decay, caught timer, respawn. systems.js ~342-390. Adapt.
2. Distraction bolt pulls a patrolling guard to a spot. systems.js ~349-358. Adapt.
3. Mission runner with reset/respawn. assay.js 205-260. Reference.
4. Checkpoint save table. checkpoints.js 3k. Reference.

## Melee, camera, cinematics (second-chance)
5. Player combat: combo, dodge with perfect-dodge window, counter, vault/climb/slide, grab, finisher, hit-stop slow-mo. actors.js 1-690. Adapt.
6. Enemy kinds table + attack tokens (hp, range, windup, cooldown, armor, flank, max attackers). actors.js 690-720. Ready.
7. Obstacle-avoiding steering. actors.js 722-760. Ready.
8. Power set (e.g. tether). actors.js 349-470. Adapt.
9. Orbit camera with lock-on, whole-body framing. camera.js 15k. Ready.
10. Letterbox cutscene runner, shot lists, skippable lines. cine.js 10k. Ready.
11. Event bus scoped per story. core.js 82-85. Ready.
12. Case and leads tracker with rumour board. leads.js 21k, cases.js 98k. Adapt.
13. Humanoid rig 125k. Adapt.
14. Ambient city life. life.js 12k. Adapt.
15. Idle self-talk hints. thoughts.js 9k. Ready.

## Bosses and skills
16. Boss pattern table (feint, pincer, stance, grab, recut, turn-taking). sootborn brawl.js 10-50. Adapt.
17. Difficulty scaling. brawl.js:24. Ready.
18. Pseudo-3D brawler: dodge-through opening, fury meter, finishers. brawl.js 257-577. Reference.
19. Boss with a charge lane. quiet-between prototype levels/22-*.js 4k. Adapt.
20. Enemy families (shield wardens, machines) with own movement/hit rules. systems/52b-enemy-families.js 4k. Adapt.
21. Story-unlocked skills, no points. systems/39b-skills.js 3k. Ready.
22. Roguelite boon offers, runs, chambers. starhaven alt/src/rootdeep.js 347-440, 1109-1340. Adapt.
23. Survivor-style enemy director + pick-one-of-three level-ups. alt/src/lightswarm.js ~270-330. Adapt.
24. Fighter AI with supers. alt/src/knockout.js. Reference.

## Platformer feel (kira ghost-signal, 3D third-person)
25. Movement tuning table: coyote 0.12, buffer 0.13, jump cut, dash, slide, over-speed decay. js/config.js 8-20. Ready.
26. Player controller (grounded, dash, slide, tether states). js/kira.js 21-285. Adapt.
27. Ability set (pulse, jam, tether, grip) with cooldowns and energy. systems.js 227-575. Adapt.
28. Drone AI: LOS detect, telegraph, shot, jam. systems.js 579-780. Ready.
29. Throwable physics props. systems.js 781-920. Ready.
30. Lock-on target picker. systems.js 198-226. Ready.
31. Checkpoints that unlock abilities; respawn resets living enemies. game.js 123-141, 415-436. Ready.
32. Fall recovery. game.js 429-436. Ready.
33. Puzzle builders: pressure plate, lever, jam node, anchor. level.js 280-320. Adapt.
34. Voxel AABB collision with ray and clear-line. core.js 30-112. Ready.

## Hub, home, hangouts (hearthside)
35. Decorate mode: grid move/turn, paint, flooring, yard. home2.js 31k. Adapt.
36. Neighbour story arcs: 4 chapters each, ready by day and closeness. arcs.js 87-112. Adapt.
37. Heart curve (fast then slow). pace.js 13-14. Ready.
38. Street fund: pooled spending on shared goods. pace.js 19-40. Ready.
39. Hangout scene generator: spots, per-person grammar, seats. sesh.js 17k. Adapt.
40. Paired-viewpoint scenes. pov.js 16k. Reference.
41. Meet-the-crew and wants lists. meet.js 13k. Adapt.
42. Schedule routing (NPCs walk to places). feel.js 13k. Adapt.
43. Calendar tab of events. calendar.js 5k. Ready.
44. Split-screen with per-device input. coop.js 10k. Ready.
45. Date outings and road trips. town2.js 16k, trip.js 12k. Reference.

## Crew, hub, chapters (quiet-between)
46. Contract board: moving market, tiers, expiry. systems/31-*.js 5k. Ready.
47. Crew levels, between-drops scenes, ship look customisation. systems/24-*.js 7k. Adapt.
48. Crew arcs and companion AI. systems/33-*.js 6k. Adapt.
49. Weather fronts, boss spawns, one-more-room option. systems/32-*.js 8k. Adapt.
50. Per-chapter level files. game/levels/*.js. Reference.
51. Figure rig and ragdolls. engine/09d-figure.js, 09e-figure-rig.js, 10-ragdolls. Adapt.
52. Camera that stays out of closed rooms. engine/40-camera.js 19-60. Ready.
53. Encounter restart. engine/36-flow.js:28. Ready.
