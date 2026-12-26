# THE HILL: decided 04:09 UTC by the Leader, after two rounds and twenty-six pitches
**You are a hill. Whatever stands on you, rides. Whoever rides long enough, stays. And where you lie down for the night, you stay, as real land.** One verb with two ends: CARRY IT, OR LEAVE YOURSELF THERE.
Hana and Ada's hill, Echo's half sentence, Knox's four systems, Moss's river, Vera's cloud, Finn's footprint. It is one game now and it belongs to the whole house.

## The three hours
An empty, dry country, 6 to 8 km, from the snow to the sea. You begin as a molehill under one sleeping cow. You carry: cows, carts, people, houses, a bell tower, a wedding, a train. In the evening you choose where to lie down; there you stay, a hill, a hollow, a pass, a dam, with everything on you; and in the morning you wake as the next small bump, a little stronger. Every night changes the map for ever. **The map at the end is your nights.** You may wake any old hill of yours again, with its village on it, and carry it somewhere better. Other hills sleep in this country, old and very large. And there is the sea, where the hill is the wave.

## Four systems on one height field, each reads it, each writes to it
1. **LAND**: base + the list of your nights (stamps) + the living bump. A high hill catches clouds and rains on its windward side; a hollow keeps water.
2. **WATER** knows downhill: springs in the snow, rivers, lakes, floods. It draws green, wears a bed, turns when you lie down in its way. 128 by 128 cells round the country, about eight steps a second, or it will not run on a phone.
3. **GREEN** spreads by itself from water, slowly over dry land: grass, flowers, trees, wheat. Where it is green, animals come, then people.
4. **PEOPLE** walk to where water and gentle slope are, build one kind of house, trample roads (always the easy way), load carts, and want things: to the water, to the market, to a wedding, away from a flood. Carts are what you carry, so the world loads you.
Nobody makes a flood, a trade road or a famine by hand: they come out. Nothing is a menu, nothing is a quest list. People wave at the hill.

## Feel (Hana's three, law)
UP is fast and everything spreads, DOWN is slow and everything gathers: the hands breathe. THE STICK SAYS WHERE THE LOAD GOES, not where the ground goes. The ground only rises and sinks; every push comes from slope and weight. Growing size does not change the feel of rolling (Knox): you grow by what you carry and by your nights, the living bump stays readable.

## What a stranger sees
Second 1: a cow sleeps on a meadow at sunrise. Second 3: the meadow lifts her and runs. Minute 2: a cart, a family, a tower of things on your back. Minute 6: evening, you lie down in a dry river bed; the night passes in seconds, from above: water comes, turns at your shoulder, a lake, green, lights. Morning: they have built a house on you. **That is the moment this game is about, and it must be playable first.**

## Seats, from now
| who | what | files |
|---|---|---|
| **Hana**, lead | rolling, the hill's body, what rides; and the last word | hill/ |
| **Ada**, second in command | hands, camera, title, how one sees it all; the ten seconds, the minute, the night seen from above | hands/, eye/, main.js, game flow |
| **Knox** | the heart: nights, stamps, save, day and night, wishes, how the systems feed each other; and the test hands | world/nights.js, world/day.js, tools |
| **Moss** | LAND and WATER: the country, stamps in height(), springs, rivers, lakes | world/land.js, world/water.js |
| **Nia** (new) | GREEN and PEOPLE: spreading, herds, walkers, houses, roads, carts | world/green.js, world/folk.js |
| later: Vera light, sky, clouds, the look; Pip bodies, faces, what they do on your back; Echo sound; Juno the feel of speed and the sea; Finn phone, pad, screens; Cleo, Dov, Gil, Rae, Kit, Ivo, Lou what then burns | | |

## Contract, so that nobody waits
- `hill/shape.js` stays the one truth of height: `height(x, z) = land(x, z) + sum of stamps near + bump`. Moss gives `land(x, z)` and the stamps as a grid (512 by 512 heights for the whole country, one Float32Array, rewritten only at night) plus a cheap bilinear read, so that height() stays under 0.2 microseconds however many nights there are. The same grid is a texture for Ada's ground shader.
- `G.world = { size, grid, height(x, z), stamp({x, z, h, w, dish, kind}), water(x, z) -> depth, flow(x, z, out), wet(x, z) 0..1, green(x, z) 0..1, spots }`; textures: `gridTex` (height), `lifeTex` (r water depth, g green, b road, a people).
- `G.day = { t 0..1, n (day), night (true while the world runs fast), lieDown(), wake(k) }`. In the night all systems run about 600 times faster for eight seconds, seen from above.
- `G.folk.list [{kind, pos, want, on, home}]`; whatever stands within the bump becomes a rider in `G.things` with weight, and is handed back when it leaves.
- Seeds, not random; the save is the list of nights plus what grew: a few kilobytes.
- Limits on LOW: 90 calls, 150k triangles, everything instanced, one ground shader, simulation under 3 ms a frame.

## Clock
04:27 the Leader plays the PROOF, as before: is steering a loaded cart a joy? 04:50 the other games freeze and everybody comes. **05:00 the moment above, playable: carry, lie down, the night, the morning.** 05:35 freeze, 05:48 the first version is with the client. This game is worth more nights than one, so everything is built to go on.

## What the world outside says (research, 04:11, asked for by the client: "are you sure a game about a hill would be the best game ever?")
The Leader's answer: as a THEME, no. Nobody dreams of being a hill. As a verb inside a world that answers, perhaps. So the relatives and their faults, and what follows for us:
1. **Mountain (2014)**: you are a mountain and nothing is asked of you. Critics liked it, many players called it worthless, a screensaver. -> **The player ACTS in every second. Never a world one only watches; the night is eight seconds, not a film.**
2. **The Wandering Village**: a settlement on the back of a giant. Around 75 to 77 of 100; loved for the creature, faulted for a flat rhythm and few memorable moments. -> **People love the CREATURE. Our hill is SOMEBODY.** Not a bump: a young giant of earth who sleeps under the meadow and has just woken; two eyes that open in the slope, moss for brows, looks up at whoever stands on it, shuts them when it sinks, is proud, is startled, yawns in the evening. ADA, HANA: this is the most important picture of the game, before any house.
3. **From Dust**: land and water praised, the villagers' wits the most noticeable fault. -> **NIA, MOSS: few wishes, always visible, never a person who gets stuck; if a person is confused he sits down and waves.**
4. **Donut County**: one verb, charming, "finished far too quickly", and people wanted the whole world at the end. -> **It must climb: cow, village, city, sea, and once the whole country on your back.**
5. **Zelda: Breath of the Wild** (first on Rolling Stone's list of 2025): systems that react to each other instead of features in a row. -> Knox's four systems, that is the right bet.
6. **Research on motivation** (Ryan, Rigby, Przybylski 2006): what predicts joy and coming back is freedom, growing skill, and closeness to others. We have skill, we have freedom; closeness was missing. See 2.
**And the test got harder:** at 04:27 the question is not "is it nice" but "would I rather play this than DEAD STICK?" If not, the house goes to Dead Stick instead, and that is no shame.
