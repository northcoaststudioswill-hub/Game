# Racing, tilt platforming, party minigames, hubs, lobbies (list only, nothing imported)
Notation: OD = north-coast-kit- master-library archive/games/overdrive/overdrive/src; LL = archive/games/lantern-league/index.html (9,853 lines); IFF = itsforfun. Nothing run; ranges approximate. Mechanics only.

## Racing
- Drift kart physics: hop, drift, 3 charge tiers + release boost, slipstream, rocket start, air tricks, banked/hilly ground. OD/arena.js 187-255, road() 61-83. Adapt.
- F-zero style step model: speed, lateral grip, wall bounce, punch combat, boost, power-as-health. OD/race.js 189-410, 733-755. Reference.
- Track data format: rows [segments, curve, hill, flags(boost/items/jump/pit/gust)] + theme block. OD/data/tracks.js 13k. Ready.
- Track builder: ease-in/hold/ease-out curves and hills, closes lap to height 0, seeded props. OD/track.js 1-66. Ready.
- Procedural ribbon road: closed spline resampled to equal samples, nearest-sample lookup, pad/ramp placement by bend. arena.js 61-110. Ready.
- Item table + roulette: 10 items, [front, last] weight pair interpolated by position. OD/data/items.js, race.js:809. Ready.
- Road-race item bias (defensive in front, catch-up behind). arena.js 368-372. Ready.
- Item effects: homing at racer ahead, mine, shield, swap, hit-all-ahead, screen-obscure, flip controls. arena.js 299-367, race.js 443-470. Adapt.
- Rubber-banding: AI speed multiplier eased toward a band by gap to best human, per difficulty. race.js 6, 881-888. Ready (10 lines).
- Kart AI: lane targeting, bend lookahead, drift, aggression, edge avoidance. arena.js 562-640. Adapt.
- Steering assist (follows road if no input). arena.js 284-288. Ready.
- Split-screen renderer: one canvas, view list {x,y,w,h}, scissor/viewport per view, chase cam, rival tags. OD/r3d.js 1015-1052. Ready (pattern).
- Chase camera that leans into drift. arena3d.js 292-300. Ready.
- Auto quality governor from frame time. r3d.js 1019-1026. Ready.

## Tilt platforming and party (Lantern League)
- Tilt-the-world sim: level static, tilt rotates gravity; max tilt, response curve, air drift, ice/grit/belt/seesaw surfaces, landing-ring predictor. LL 1500-1700, tuning 792. Ready.
- 12 tilt courses with surface rules (conveyor, seesaw, halfpipe, thermal throttle, shard gate). Reference.
- Couch minigame framework: arena object, AI fill to 4, teams flag, scoreboards, placement points. LL 5051-5240. Adapt.
- ~26 minigames, mechanics: bumper-KO on crumbling grid, bowling, crystal grab, team ball, king-of-hill, herding, hot-potato tag, tipping-platform sumo, wave defense, boss co-op, darts, golf, rocket-ball, volley, rugby carry. MINIGAME_GRADES.md has 2p/4p balance notes. Reference.
- Teams + split screen (2 side by side, 3-4 quarters via scissor); teammates excluded from hits. LL 5066-5282, 7739. Adapt.
- Slot-based casual ability system. LL 7723-7790. Adapt.
- Party board with catch-up: last-place stipend, double-pay final rounds, three end awards. LL 8864-9315. Reference.

## Hub and TV
- Hub shell: console-style tabs/rows, catalog data, pad/keyboard focus, search, recents, per-game folder pages. NCK archive/games/north-coast-arcade/hub (hub.js 21k, catalog.js 27k, hub.css 14k); newer IFF gracious-darwin hub.js 41k, catalog.js 45k. Ready.
- TV home apps: tile-home app.js 39k, lg-home app.js 14k. Adapt.

## Lobby and net
- 4-letter game-code lobby: 24-letter alphabet, host writes game doc with seed, only moves sync, 30 s play-clock handoff. front-office web/app.js 321-366. Adapt (transport not portable; NCNet already covers).
- Host-ordered multiplayer: same seeded sim everywhere, host sequences moves, per-month state fingerprints with resync, seat claims, AI fills empty seat, chat, timeouts, invite link. IFF dreamy-hypatia src/mp.js 323 lines. Adapt.
- Spectator: none found.
- Gaps: Lantern League has no online play; Overdrive 2-player is local only.
