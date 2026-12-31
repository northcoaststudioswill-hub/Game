# LAST CALL
**Rust, but all eight of you live on the same ferry, it leaves without you, and whoever holds the wheelhouse blows the horn.**

**Kept:** gather, craft, build, lock, raid, key tags, weighty souls fights, the seven and their grudges, one function per action.
**Turned over:** your base is a cabin in a painted bay on one shared car deck. Your worst enemy sleeps nine metres away. The world comes to you, for two minutes at a time.
**Look:** Abara decides (boss, 04:03: not the flooded sunset, not the storm). Doyle votes for night, with the ferry as the only light for miles. Hard sci-fi, no serif, no medieval, readable at night.

## The first thirty seconds
Horn blowing. You're on the beach, 45 m from the ferry. The ramp is going up. Everybody else is running. One line on screen: **Run.** You make it (it waits for you the first time, just). Ramp shuts, the beach slides away, somebody on deck says something about you by name. Your bay is number 14, empty, with a rock in it.

## The loop
1. **Docked**, 130 s. Ramp down. Run ashore, chop, break barrels, loot the place, fight. Four places in turn: `fair`, `caravans`, `yard`, `hotel`.
2. **Horn.** 20 s to be aboard. By the clock while the Captain lives. When he's beaten, whoever stands at the cord in the wheelhouse may pull it any time after 45 s, and everybody hates whoever pulled it.
3. **Sea**, 70 s. Craft, build in your bay, rob a cabin, shove somebody over the rail.
4. **Missed it?** You watch it go. Dusk on the beach, things come out of the sand, and they're in your drawers. The boat comes back for the same beach after 70 s. Bots who miss it are gone one round; their cabin stands open to anyone.
5. **Eighth stop is the last.** Whoever is aboard gets ashore; richest cabin wins. Then a new season. (Build this after the rest works.)

## Space (metres, x east, z towards the stern, y up). Numbers are law
- Sea level y 0. **Ferry never moves in logic coordinates.** Hull x -15..15, z 0..66. Car deck y 2.0, clear area x -13.5..13.5, z 1..65. Rails on both sides, 1 m high, with gaps at z 27 and z 51.
- **Eight bays**, 9 x 9 m, three by three cells of the 3 m grid, centres x -9 or 9, z 9, 21, 33, 45. Numbers: (9,9)=14 you, (-9,9)=7, (-9,21)=9, (9,21)=3, (-9,33)=21, (9,33)=11, (-9,45)=16, (9,45)=28. Aisle x -4.5..4.5.
- **Wheelhouse**: floor y 5.2, x -6..6, z 54..63. Stairs from the deck: x -3..3, climbing from z 48 (y 2) to z 54 (y 5.2). The cord hangs at (0, 60). Doorway in its front wall, 3 m, at z 54.
- **Ramp**: x -4.5..4.5, z 0 (y 2) down to z -10 (y 0.5). Raised when `ramp`=0.
- **Shore**: z -10 and beyond, x -70..70, back to z -135. Land rises from 0.4 at z -10 to about 1.6 at z -30, then stays low; wet flats in between. Place centre is (0, -75). Beach clear for x -12..12, z -10..-30.
- When they part, **nothing changes in logic**. Two groups are drawn apart: `G.boat` and `G.shore` (THREE.Group). `voyage.js` slides whichever one the player is NOT on. Add your meshes to the right group, never to the scene.

## `voyage.js` (Doyle)
`G.trip = {phase:'docked'|'horn'|'leaving'|'sea'|'arriving', stop:0..7, place:'fair'|'caravans'|'yard'|'hotel', left: seconds in this phase, gap: metres of water between, ramp:0..1, night:0..1, by: actor who pulled, captain: alive?}`
`aboard(actor)` -> bool | `apart()` -> true when nobody can step across | `pullHorn(actor)` -> true or why | `CORD {x,y,z}` | events: `docked {place, stop}`, `horn {by}`, `left {missed:[actors]}`, `sea`, `arriving {place}`, `overboard {actor}`, `season {rank}`
Combat already refuses to reach across the gap; nobody else needs to check.

## Files, one owner each (`game/js/`)
| Doyle | `main state voyage map nav world-ground combat player camera enemies staff bosses guns audio batch nodes links` |
|---|---|
| **Abara** | `sky post look sea.js (mirror water) hull.js (the ferry, G.boat) stops.js (four places, G.shore: show(place)) world landmarks pieces* boxes models-hd nodes-hd props atlas pbr` |
| **Fitzgerald** | `bots people cast barks economy items actions base survive hud start bag interact keys icons options save away` + `index.html style.css` |

- **stops.js** exports `init()`, `show(place)`, `SOLIDS[place]` = [{x,z,hx,hz,yaw?,r?,y1}], `LOOT[place]` = [{x,z,table}]. Doyle feeds the solids to nav and the nodes to nodes.js.
- **hull.js** exports `init()`, `setRamp(0..1)`, `setHorn(on)`. Solids for the hull are in map.js.
- **base.js**: you may build only in bays (`PLOTS`), on the deck, no foundation needed. Raiding other bays is the game. Wheelhouse doorway takes a door too.
- **bots.js**: they know the horn is coming, leave late by temperament, sometimes miss it, rob the cabin of whoever is ashore, shove, throw a rope to a friend, go for the wheelhouse, and pull the horn on somebody they hate.
- Save key `lastcall.v1`. `window.__off` stays for tests.

## Order
1. 04:12: boots with a docked ferry, ramp, one beach, horn, leaving, missing it. 2. 04:25: first playable: thirty seconds as written, build in your bay, bots run and miss. 3. 04:50: Captain, wheelhouse, four places, night ashore, last stop.
**Everybody plays it from the player's side with real keys and the pad script.** Table to prove: who gets left behind and why, over 20 simulated seasons.
