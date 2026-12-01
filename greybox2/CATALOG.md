# Greybox catalogue

Made by `node tools/catalogue.js`. Do not edit by hand.

Everything the generator can plug in, sorted and labelled. No names and no stories: each piece says what it is.
In a game or a script: `greybox.kit.catalogue({ cat, tags, text })` lists pieces, `kit.catalogueSpec(id, x, z)` gives the
things to put in a game file, `kit.cataloguePlace(id, x, z)` places them, `kit.catalogueDress({ area, tags, n, seed, avoid })`
fills an area with matching pieces at free spots, and `kit.catalogueGame(id)` gives a game-file part (maps, weather, music).
The prompter (kits/pitch) dresses towns, arenas and open areas this way.

**154 pieces ready**, in 20 groups. Then **To bring in**: what other games in this repository have that Greybox does not yet.

## Contents

- [Bodies](#bodies) (6)
- [Creatures](#creatures) (6)
- [Enemies](#enemies) (5)
- [People](#people) (6)
- [Rides and companions](#rides-and-companions) (3)
- [Ground pieces](#ground-pieces) (8)
- [Things to play on](#things-to-play-on) (11)
- [Locks, goals and hazards](#locks-goals-and-hazards) (10)
- [Props](#props) (13)
- [Buildings](#buildings) (18)
- [Set pieces](#set-pieces) (15)
- [Nature](#nature) (3)
- [Water](#water) (2)
- [Lights and healing](#lights-and-healing) (3)
- [Items (in the hand)](#items-in-the-hand) (14)
- [Goods (in the pouch)](#goods-in-the-pouch) (5)
- [Whole maps](#whole-maps) (5)
- [Weather and time](#weather-and-time) (8)
- [Music](#music) (7)
- [Ambience](#ambience) (6)
- [To bring in](#to-bring-in)

## Bodies

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Slim adult body** | A 1.68 m adult skeleton, narrow shoulders and wider hips. | adult, slim, hero, townsfolk | 1 x 1 m | `body-woman` |
| **Broad adult body** | A 1.8 m adult skeleton, broad shoulders, heavier joints. | adult, broad, hero, guard, townsfolk | 1 x 1 m | `body-man` |
| **Child body** | A 1.2 m skeleton with a big head and short limbs. | small, young, townsfolk, cute | 1 x 1 m | `body-child` |
| **Older body** | A 1.65 m skeleton with a stoop and a slower walk. | old, townsfolk, wise | 1 x 1 m | `body-elder` |
| **Giant body** | The broad body at 2.4 m with a heavy build: a big, slow mover. | big, heavy, boss, monster | 1.5 x 1.5 m | `body-giant` |
| **Small adult body** | The slim body at 1.4 m with a light build: quick and nimble. | small, nimble, sneaky | 1 x 1 m | `body-small` |

## Creatures

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Four-legged small dog** | A small quadruped that trots, runs and swims. | animal, pet, friendly, four-legged | 1.2 x 1.2 m | `creature-shiba` |
| **Eight-legged climber** | A big spider body that walks on walls and ceilings. | animal, creepy, climber, cave, dungeon | 1.2 x 1.2 m | `creature-spider` |
| **Tiny scurrier** | A tiny quadruped that darts along the ground. | animal, pest, small, sewer, dungeon | 1.2 x 1.2 m | `creature-rat` |
| **Legless slitherer** | A long body that slithers and coils. | animal, creepy, swamp, jungle | 1.2 x 1.2 m | `creature-snake` |
| **Big bird** | A flier with wings that soars, dives and grabs. | animal, flier, sky, mountain | 1.2 x 1.2 m | `creature-eagle` |
| **Giant flying cat** | A huge cat body that runs, leaps and flies: a ride or a boss. | animal, big, flier, ride, boss | 3 x 3 m | `creature-ocelot` |

## Enemies

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Melee fighter** | Walks up and hits. Sees 18 m, 40 health. | fighter, melee, common, dungeon, arena, bandit | 1.2 x 1.2 m | `enemy-grunt` |
| **Ranged shooter** | Keeps away and shoots from 14 m. Backs off when hurt. | ranged, shooter, dungeon, arena | 1.2 x 1.2 m | `enemy-archer` |
| **Big charger** | A 2.1 m heavy that charges for big hits. 90 health. | big, heavy, charger, boss, arena | 1.2 x 1.2 m | `enemy-brute` |
| **Biting critter** | A spider body that rushes in and bites, then backs off. | animal, creepy, cave, dungeon, pest | 1.2 x 1.2 m | `enemy-biter` |
| **Pest swarm** | Five biting critters together (any species can be an enemy body). | pest, swarm, sewer, dungeon | 4 x 4 m | `enemy-rat-swarm` |

## People

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Talker** | Someone to talk to, with dialogue and choices. | town, friendly, quest-giver, story | 1 x 1 m | `talker` |
| **Crowd on a route** | A few people walking a loop: life for streets and squares. | town, city, crowd, busy | 8 x 8 m | `walkers` |
| **Wanderer** | A person who strolls round their spot. | town, friendly, busy | 6 x 6 m | `wanderer` |
| **Patrolling guard** | A guard who walks a square route on a loop. | guard, security, stealth, city | 8 x 8 m | `guard-patrol` |
| **Security guard** | A crew guard who watches, chases and calls for help. | guard, security, stealth, heist | 1 x 1 m | `crew-guard` |
| **Follower** | Someone who keeps near the hero. | friendly, companion, escort | 1 x 1 m | `follower` |

## Rides and companions

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Rideable beast** | A big creature the hero climbs on and rides. | ride, travel, animal, open | 3 x 3 m | `ride-mount` |
| **Dog companion** | A dog that follows, fetches and can be played as. | pet, companion, friendly, animal | 1 x 1 m | `ride-dog` |
| **Raft** | A raft that floats and drifts with the current. | water, river, travel | 3 x 2 m | `boat` |

## Ground pieces

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Block** | A solid box to stand on, climb or hide behind. | wall, cover, platform, basic | 2 x 2 m | `block` |
| **Wall piece** | A 4 m long, 3 m high wall. | wall, dungeon, arena, cover | 4 x 0.4 m | `wall` |
| **Pillar** | A thick column: cover in a fight. | cover, arena, dungeon, ruin | 1 x 1 m | `pillar` |
| **Low cover** | A waist-high wall to crouch behind. | cover, arena, stealth | 3 x 0.6 m | `low-cover` |
| **Ramp** | A slope up onto something. | platform, climb, basic | 2 x 4 m | `ramp` |
| **Steps** | Four steps up to a 2 m ledge. | platform, climb, town | 2 x 4 m | `stairs` |
| **Moving platform** | A platform that goes and comes back. | platform, course, challenge | 2 x 6 m | `mover` |
| **Stepping tower** | Three blocks rising in a spiral: something to climb. | platform, climb, course | 4 x 4 m | `tower` |

## Things to play on

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Zipline** | Jump up, grab it, and slide down. | traversal, course, fun | 1 x 12 m | `zipline` |
| **Climbing pole** | Climb it and spin round it. | traversal, climb, course | 1 x 1 m | `pole` |
| **Swing bar** | Swing on it and let go to fly. | traversal, course, gym | 4 x 1 m | `swing-bar` |
| **Ladder** | Climb straight up. | climb, traversal, town | 1 x 0.3 m | `ladder` |
| **Trampoline** | Land on it and it throws you up. | bounce, course, fun | 2 x 2 m | `trampoline` |
| **Hanging rope** | A rope to grab and swing on. | traversal, swing, jungle, cave | 1 x 1 m | `rope` |
| **Seesaw** | A plank that tips under weight. | physics, fun, park | 5 x 1 m | `seesaw` |
| **Wrecking ball** | A heavy ball swinging on a chain: knocks people off. | hazard, physics, course, challenge | 8 x 2 m | `wrecking-ball` |
| **Fly-through ring** | A ring to jump or fly through. | goal, collect, sky, course | 3 x 1 m | `ring` |
| **Bowling pins** | Ten pins in a triangle. | physics, fun, minigame | 2 x 2 m | `bowling` |
| **Domino run** | A curving line of dominoes to knock over. | physics, fun, minigame | 6 x 6 m | `dominoes` |

## Locks, goals and hazards

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Locked door and key** | A gate that opens with the key placed 5 m away. | lock, key, dungeon, puzzle | 3 x 6 m | `door-key` |
| **Lever and door** | A sliding door that opens while its lever is pulled. | switch, puzzle, base, dungeon | 4 x 4 m | `door-switch` |
| **Lift** | A platform that rises by itself to 4 m and comes back down. | platform, base, tower | 2 x 2 m | `lift` |
| **Breakable wall** | A wooden wall that breaks when hit hard. | breakable, secret, dungeon | 3 x 0.4 m | `breakable-wood` |
| **Glass pane** | A pane of glass that shatters. | breakable, city, heist | 3 x 0.2 m | `breakable-glass` |
| **Checkpoint** | Where players come back to. Saves the game. | save, course, basic | 1 x 1 m | `checkpoint` |
| **Goal flag** | Reach it to finish. | goal, finish, course, basic | 1 x 1 m | `goal-flag` |
| **Fire** | Burns whoever stands in it. | hazard, danger, dungeon, camp | 1.5 x 1.5 m | `fire` |
| **Spikes** | A floor of spikes. | hazard, danger, dungeon, trap | 2 x 2 m | `spikes` |
| **Acid pool** | A green pool that hurts. | hazard, danger, sewer, lab | 2 x 2 m | `acid` |

## Props

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Crate** | A box to pick up, throw and stand on. | clutter, carry, warehouse, dungeon, town | 1 x 1 m | `crate` |
| **Big crate** | A heavy box to push. | clutter, push, warehouse, cover | 1.6 x 1.6 m | `big-crate` |
| **Crate stack** | Big crates with small ones on top. | clutter, warehouse, dock, cover | 3.4 x 1.6 m | `crate-stack` |
| **Beach ball** | A light ball to kick about. | fun, beach, park, physics | 1 x 1 m | `beach-ball` |
| **Heavy ball** | A heavy ball to roll. | physics, minigame | 0.5 x 0.5 m | `bowling-ball` |
| **Bench** | A bench to sit on. | seat, town, park, city | 2 x 0.6 m | `bench` |
| **Chair** | A chair to sit on. | seat, indoor, town | 0.6 x 0.6 m | `chair` |
| **Stool** | A stool to sit on. | seat, indoor, bar | 0.5 x 0.5 m | `stool` |
| **Parked car** | A car at the kerb: cover and something to climb. | city, street, cover | 2 x 4.4 m | `car` |
| **Parked truck** | A box truck at the kerb. | city, street, cover, dock | 2.4 x 6.5 m | `truck` |
| **Traffic light** | A pole with lights over the road. | city, street | 1 x 1 m | `traffic-light` |
| **Shop stall** | A stall that sells goods and items. | town, shop, economy, market | 3 x 2 m | `shop` |
| **Workbench** | A bench for crafting. | craft, economy, camp, base | 2 x 1 m | `workbench` |

## Buildings

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Building block** | A solid building of any size and height, with windows. | city, town, building | 8 x 8 m | `building` |
| **Fire escape** | Stairs and landings up the side of a building. | city, climb, building | 2 x 4 m | `fire-escape` |
| **Flat with rooms** | A building you can walk into: rooms, doors and furniture. | indoor, city, home, heist | 12 x 10 m | `interior-apartment` |
| **Stairwell building** | Several floors joined by stairs. | indoor, city, climb, tower | 10 x 10 m | `interior-walkup` |
| **Shop inside** | A shop floor with a counter and shelves. | indoor, town, shop, heist | 10 x 8 m | `interior-shop` |
| **Underground platform** | A tunnel platform with tracks. | indoor, city, underground, transit | 30 x 10 m | `interior-subway` |
| **Office tower** | 12 x 12 m, 30 m tall, a climbing pipe, roof ac, antenna, access, helipad. | city, tall, downtown, rooftop, helipad, building | 14 x 14 m | `type-office-tower` |
| **Apartment block** | 10 x 12 m, 18 m tall, a climbing pipe, balconies, roof tank, vent, a fire escape. | city, home, climb, balconies, tall, building | 12 x 14 m | `type-apartment-block` |
| **Small cafe** | 7.5 x 8 m, 6 m tall, a climbing pipe, roof ac. | city, town, shop, low, building | 9.5 x 10 m | `type-small-cafe` |
| **Shop building** | 9 x 8 m, 9 m tall, roof vent, ac. | city, town, shop, building | 11 x 10 m | `type-shop-building` |
| **Corner shop** | 7 x 8 m, 7.5 m tall, roof ac. | city, town, shop, low, building | 9 x 10 m | `type-corner-shop` |
| **Low shop** | 6 x 8 m, 4.5 m tall. | city, town, shop, low, building | 8 x 10 m | `type-low-shop` |
| **Warehouse** | 10 x 16 m, 8 m tall, a climbing pipe, roof vent, ac. | industrial, warehouse, dock, climb, building | 12 x 18 m | `type-warehouse` |
| **Walk-up flats** | 14 x 16 m, 12 m tall, a climbing pipe, roof access, tank, a fire escape. | city, home, climb, rooftop, building | 16 x 18 m | `type-walkup-flats` |
| **Glass tower** | 9 x 11 m, 36 m tall, roof antenna. | city, tall, skyline, building | 11 x 13 m | `type-glass-tower` |
| **Hotel** | 9 x 12 m, 26 m tall, a climbing pipe, balconies, roof tank, ac. | city, tall, climb, balconies, building | 11 x 14 m | `type-hotel` |
| **Tallest tower** | 9 x 12 m, 40 m tall, roof helipad, ac. | city, tall, skyline, helipad, heist, building | 11 x 14 m | `type-tallest-tower` |
| **Parking garage** | 9 x 13 m, 12 m tall, a climbing pipe, roof access. | city, climb, rooftop, building | 11 x 15 m | `type-parking-garage` |

## Set pieces

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Bus shelter** | Posts, a jumpable roof and a seat. | city, street, seat, climb | 4.4 x 1.8 m | `set-bus-shelter` |
| **Row of shop awnings** | Four awning slabs at 3 m: a jumping route along a shop row. | city, shop, traversal, parkour | 28.5 x 1.5 m | `set-shop-awnings` |
| **Plaza with a statue** | A statue on a plinth between two planters. | city, town, square, landmark | 20.4 x 3 m | `set-plaza-statue` |
| **Station entrance** | Low walls and a canopy over stairs going down. | city, underground, transit | 4 x 3.8 m | `set-station-entrance` |
| **Loading dock** | A raised dock along a warehouse wall. | industrial, warehouse, dock | 10 x 1.6 m | `set-loading-dock` |
| **Back alley clutter** | Dumpsters, bins, wall units to climb on and a chain-link fence. | city, alley, parkour, clutter | 5 x 17.17 m | `set-alley-clutter` |
| **Fountain** | A low basin with a centre piece to climb. | park, town, square, water, landmark | 7 x 6.4 m | `set-fountain` |
| **Skate plaza** | Steps, a rail, a quarter pipe, a fun box and a ledge. | park, parkour, ramps, fun | 16.75 x 9.8 m | `set-skate-plaza` |
| **Playground** | A climbing frame, a slide and a hanging bar. | park, climb, fun, kids | 6.6 x 6.57 m | `set-playground` |
| **Bandstand** | A raised platform with posts and a roof to climb onto. | park, town, square, landmark | 8.6 x 8.6 m | `set-bandstand` |
| **Chain-link fence run** | Climbable fence lines with a gap for a gate. | construction, fence, climb, boundary | 32 x 32.14 m | `set-site-fence` |
| **Unfinished building** | Columns, three open floors with ladder holes and climbable scaffolding. | construction, vertical, climb, parkour | 16.5 x 13.9 m | `set-unfinished-building` |
| **Tower crane** | A climbable mast, a jib 24 m up to walk along and a hook block to jump to. | construction, vertical, climb, landmark | 26 x 4.2 m | `set-tower-crane` |
| **Shipping containers** | Three containers, one stacked on the others. | industrial, dock, cover, climb | 5.4 x 6.5 m | `set-containers` |
| **Girders, sand heap and site toilet** | Building-site clutter: a girder pile, a sand heap with ramps and a portable toilet. | construction, clutter, cover | 22.1 x 4.1 m | `set-site-materials` |

## Nature

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Tree** | A leafy tree. | nature, park, town, forest, shade | 2 x 2 m | `tree` |
| **Small grove** | Four trees in a loose cluster. | nature, forest, park | 7 x 7 m | `grove` |
| **Boulder** | A grey rock to climb or hide behind. | nature, cover, mountain, cave | 1.6 x 1.6 m | `rock` |

## Water

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Pond** | Water to swim in, with rims and a bed. | water, swim, park, nature | 8 x 6 m | `pool` |
| **River** | Flowing water whose current pushes swimmers and boats. | water, river, nature, travel | 6 x 30 m | `river` |

## Lights and healing

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Street lamp** | A lamp post that lights up at night. | light, city, town, night | 1 x 1 m | `street-lamp` |
| **Glow** | A warm light that glows at night (a window, a torch, a fire). | light, night, cosy, dungeon | 1 x 1 m | `night-light` |
| **Health heart** | A heart that heals 25 when touched. | heal, pickup, arena, dungeon | 1 x 1 m | `heart` |

## Items (in the hand)

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Baton** | Lies on the ground; pick it up to hold, swing or use it. | melee, security, item | 1 x 1 m | `item-baton` |
| **Crowbar** | Lies on the ground; pick it up to hold, swing or use it. | melee, tool, heist, item | 1 x 1 m | `item-crowbar` |
| **Bat** | Lies on the ground; pick it up to hold, swing or use it. | melee, street, item | 1 x 1 m | `item-bat` |
| **Pipe** | Lies on the ground; pick it up to hold, swing or use it. | melee, heavy, item | 1 x 1 m | `item-pipe` |
| **Bow** | Lies on the ground; pick it up to hold, swing or use it. | ranged, hunt, item | 1 x 1 m | `item-bow` |
| **Slingshot** | Lies on the ground; pick it up to hold, swing or use it. | ranged, small, item | 1 x 1 m | `item-slingshot` |
| **Stun gun** | Lies on the ground; pick it up to hold, swing or use it. | ranged, security, item | 1 x 1 m | `item-taser` |
| **Riot shield** | Lies on the ground; pick it up to hold, swing or use it. | block, security, item | 1 x 1 m | `item-shield` |
| **Rope and hook** | Lies on the ground; pick it up to hold, swing or use it. | tool, climb, traversal, item | 1 x 1 m | `item-rope` |
| **Flashlight** | Lies on the ground; pick it up to hold, swing or use it. | tool, light, dark, item | 1 x 1 m | `item-flashlight` |
| **Phone** | Lies on the ground; pick it up to hold, swing or use it. | tool, city, item | 1 x 1 m | `item-phone` |
| **Chain** | Lies on the ground; pick it up to hold, swing or use it. | melee, swing, item | 1 x 1 m | `item-chain` |
| **Nunchucks** | Lies on the ground; pick it up to hold, swing or use it. | melee, fast, item | 1 x 1 m | `item-nunchucks` |
| **Cable whip** | Lies on the ground; pick it up to hold, swing or use it. | melee, reach, item | 1 x 1 m | `item-whip` |

## Goods (in the pouch)

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Coins** | A pickup: walk over it to put it in the pouch. | money, collect, pickup | 1 x 1 m | `good-coin` |
| **Gem** | A pickup: walk over it to put it in the pouch. | treasure, collect, cave, pickup | 1 x 1 m | `good-gem` |
| **Potion** | A pickup: walk over it to put it in the pouch. | heal, shop, pickup | 1 x 1 m | `good-potion` |
| **Herb** | A pickup: walk over it to put it in the pouch. | craft, nature, gather, pickup | 1 x 1 m | `good-herb` |
| **Scrap** | A pickup: walk over it to put it in the pouch. | craft, junk, city, pickup | 1 x 1 m | `good-scrap` |

## Whole maps

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Dungeon** | Rooms joined by corridors; enemies and loot; the last room locked with its key; a flag at the end. | dungeon, indoor, fight, explore | 48 x 48 m | `map-dungeon` |
| **Town** | Blocks of buildings on a street grid; trees, lamps and a shop on the square. | town, city, open, shop | 48 x 48 m | `map-town` |
| **Climbing course** | Platforms climbing into the air: gaps, ramps, moving platforms, coins and checkpoints. | course, platformer, sky, challenge | 48 x 48 m | `map-course` |
| **Arena** | A ring of walls with cover and pillars, hearts, and enemies round the edge. | arena, fight, waves, combat | 48 x 48 m | `map-arena` |
| **Map from a character grid** | Draw a map with letters (# wall, B building, ~ water, T tree, . floor ...) and it is built in 3D. | import, tilemap, 2d, any | 40 x 40 m | `map-ascii` |

## Weather and time

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Clear** | Sky, light and falling weather. | clear, mood, cheerful | whole game | `weather-clear` |
| **Cloudy** | Sky, light and falling weather. | cloudy, mood, gloomy | whole game | `weather-cloudy` |
| **Rain** | Sky, light and falling weather. | rain, mood, gloomy | whole game | `weather-rain` |
| **Storm** | Sky, light and falling weather. | storm, mood, gloomy | whole game | `weather-storm` |
| **Fog** | Sky, light and falling weather. | fog, mood, gloomy | whole game | `weather-fog` |
| **Snow** | Sky, light and falling weather. | snow, mood, gloomy | whole game | `weather-snow` |
| **Night** | Dark sky; lamps and glows light up. | night, dark, spooky, stealth | whole game | `night` |
| **Day and night cycle** | Time passes: morning, noon, dusk, night. | time, open, life | whole game | `day-cycle` |

## Music

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Bright adventure tune** | Music written as notes and played live (no audio files). | cheerful, start, adventure | whole game | `music-lantern` |
| **Mystery tune** | Music written as notes and played live (no audio files). | spooky, mystery, night | whole game | `music-mystery` |
| **Town tune** | Music written as notes and played live (no audio files). | town, cosy, cheerful | whole game | `music-town` |
| **Calm tune** | Music written as notes and played live (no audio files). | calm, nature, cosy | whole game | `music-calm` |
| **Cave drone** | Music written as notes and played live (no audio files). | cave, dungeon, dark | whole game | `music-cave` |
| **Battle tune** | Music written as notes and played live (no audio files). | fight, arena, tense | whole game | `music-battle` |
| **Victory fanfare** | Music written as notes and played live (no audio files). | win, finish | whole game | `music-victory` |

## Ambience

| Piece | What it is | Tags | Ground | id |
|---|---|---|---|---|
| **Wind sound** | A background sound for an area. | wind, ambience | whole game | `ambience-wind` |
| **Water sound** | A background sound for an area. | water, ambience | whole game | `ambience-water` |
| **City sound** | A background sound for an area. | city, ambience | whole game | `ambience-city` |
| **Cave sound** | A background sound for an area. | cave, ambience | whole game | `ambience-cave` |
| **Birds sound** | A background sound for an area. | birds, ambience | whole game | `ambience-birds` |
| **Fire sound** | A background sound for an area. | fire, ambience | whole game | `ambience-fire` |

## To bring in

**101 things** found across the repositories that Greybox does not have yet (things it already has are left out).

Found by scanning the repository. `../muse/` was not opened. Characters are described by shape only.

### From Pocket Lantern (the 2D console games in ../src)

**Ready: data that converts almost directly** (27)

| Group | Piece | What it is | How it would plug in | Where |
|---|---|---|---|---|
| character | **Eight fighter builds and colour sets** | Colours for skin, top, arms, trousers, shins and shoes, plus build numbers (thigh, shin, leg scale, torso length and width, arm width, reach) and speed, power and cooldown; includes a short-legged dog build and a chrome robot with a visor and clamp hands. | proportion and colour table -> body variants (height, build, limb lengths) | `src/knockout.js:48-77` |
| combat | **Fighter pose library** | About 45 poses: two stands, walk, crouch, jump rise and top, punch wind-ups, kick, sweep, uppercut, air attacks, hit high and low, block, knockdown, lying, dizzy, victory, cast, throw, super, run, beam, dash, bite. | numeric keyframes -> retarget to the 3D skeleton's joints | `src/knockout.js:80-104` |
| combat | **Attacks with frame data** | 8 moves with start-up, active and recovery times, damage, hitbox, stun, knockback, launch, high/mid/low/overhead, crouch and air versions, and a 3-hit chain. | frame data -> 3D melee attack definitions | `src/knockout.js:106-134` |
| creature | **Six follower types and their jobs** | Fighter (double damage, burns brambles), heavy (carries double, not scared, smashes crystal), swimmer, fast carrier, gardener (triple tending), lucky (extra drops), each with colours and a speed. | stat table -> creature archetypes | `src/sprouts.js:6-12,240,636,679,703,709,716` |
| creature | **Catchable critters that flee** | A table of 10 small species with flee speed, wander range and fly, water and dusk flags; they wander near home, run from chasers, fliers bob above the ground. | species table and flee rule -> wildlife to catch in levels | `src/sprouts.js:13-17,647-654` |
| input | **Key map with press detection** | Arrows/WASD, Z/J/Space = A, X/K = B, C/L = X, V/I = Y, Q/E/Shift = Select, Enter/P = Start; sound unlocks on first input. | binding table -> input defaults | `src/sprouts.js:75-78,137-139,1107` |
| input | **Written control scheme** | D-pad move, A act/throw (hold to aim), B recall, Select swap type, Start pause; fighter: A light, B heavy, X/Y specials, Select super. | binding spec -> input defaults | `v0.1/share/pocket-lantern/HOW-TO-PLAY.md:12-26` |
| item | **Four crop tiers** | Four crops worth 3, 5, 8 and 12, growing in 15, 22, 32 and 45 s, unlocked at 0, 10, 30 and 60 harvests, each with head colours and shapes. | crop table -> plants to harvest and sell | `src/sprouts.js:250,762-767` |
| item | **Carried pickups with weights** | Small berry (weight 1, 1 seed), big berry (3, 3 seeds), enemy husk (2, 2 seeds), key shard (4-8, no seeds). | item table -> pickups with weight and yield | `src/sprouts.js:234,779-788,954` |
| item | **Outfit pieces with rarity** | Six slots (cap 10, coat 10, flower 10, pet bandana 8, trail 6, hat 6), each with colours and a rarity of common, rare or epic. | colour list -> look and accessory variants | `src/sprouts.js:22-32,739-744` |
| level | **One-room home layout** | An 11x7 tile wooden room with a back wall, windows that darken at dusk, desk, jar shelves, planter, rug, bed, dog bed and four job corners. | furniture positions -> a room preset for interiors | `src/sprouts.js:396,835-854` |
| map-tech | **Tile types and walkability** | Byte tiles for grass, dirt, soil, water, tree wall, gate, house and interior; a free() test for walkable tiles, water only for swimmers, outside the map is wall. | tile enum -> 3D tile palette (floor, wall, water, door) with a swim flag | `src/sprouts.js:4,219-223` |
| maps | **Valley overworld carve layout** | 70x40 tile overworld built from about 30 rectangle carves (fields, meadow, pond with island, hollow, orchard, beach), plus dirt-road rows and columns and soil, house and interior blocks. | rectangle list -> grid of floor, water and wall boxes; trees become wall blocks | `src/sprouts.js:291-301` |
| maps | **Region rectangles with travel posts** | 8 regions as rectangles in tile units, each with a signpost spot, used for entry banners, map labels and fast travel. | region rectangles -> generator room or biome areas with a waypoint prop | `src/sprouts.js:422-423` |
| maps | **Spawn lists for pickups, enemies and critters** | Tile-coordinate spawn lists for small and large berries, wandering enemies and 10 critter species, with stable ids (kind+species@x,y) and daily respawn. | spawn list -> placements on the 3D grid; the id scheme keeps saves stable | `src/sprouts.js:309-317,329` |
| maps | **Starter creature clusters per area** | Groups of each follower type placed in their areas (rows on the meadow, round the pond, in the orchard, a 2x2 block in a field) plus 3 heavy key items of different weights. | cluster positions -> spawn groups per area for the generator | `src/sprouts.js:318-324` |
| prop | **Cottage with chimney and window boxes** | A small cottage: stepped striped red roof, cream walls, brown door, two window boxes with pink and yellow flowers, grey chimney. | size and colours -> a low-poly house piece | `src/sprouts.js:822-828` |
| prop | **Lantern on a stone base that shows progress** | Stone base with 4 progress pips, wooden post, flickering lantern; its light grows with each key piece collected. | a hub beacon whose light shows progress | `src/sprouts.js:857-863` |
| prop | **Signpost, seed sign, basket, soil bed** | A two-board trail signpost, a sign showing the chosen seed, a basket that fills with petals, tilled soil beds. | small props for dressing and using | `src/sprouts.js:768,777-778,829` |
| props | **Tile colour recipes** | Grass in three variants (#58b858 base, #3c9848 tufts, #84d870 highlights), dirt #d8b878, soil #8a5a3a with furrows, water #3888e0, tree greens, wood floor #c89860, and bramble, crystal and fence barrier tiles. | palette -> colours for floor, water, wall and barrier blocks | `src/sprouts.js:184-198` |
| sound | **One-shot tone and noise sounds** | snd(freq, dur, endFreq, wave, vol) with pitch and volume ramps, and a filtered noise burst; a volume curve. | synth recipe -> sound kit entries | `src/sprouts.js:81-85` |
| sound | **Small-creature game sound recipes** | Pluck 600->1200, throw 500->900, bark, catch, deliver, a 4-note collect arpeggio, gate break, enemy defeat, achievement, cartridge snap. | parameter sets -> named sounds | `src/sprouts.js:85,392,597,600,645-646,681,713,717,722,367` |
| sound | **Embedded track list format** | A list of {title, artist, use tags, cover image, base64 MP3}; three tracks. The songs are by other artists: check their licences before reuse. | format -> a music list with mood tags | `src/tracks.js:1-3` |
| sound | **Tiny chiptune sequencer and two songs** | 16th-step scheduler: triangle bass, square lead, kick, snare and hat from noise; a 148 bpm A-minor fight song and a 104 bpm menu song as note lists. | song data -> two more music themes | `src/knockout.js:469-488` |
| sound | **Fighting sound kit** | Hit (filtered noise, square drop, sub), heavy hit, block tick, whoosh, thud, menu tick/ok/no, super and finisher stings. | named synth recipes -> combat sounds | `src/knockout.js:138-143,276,525` |
| system | **Crew size and house upgrade numbers** | Crew cap = 20 + 5 x home level + 2 x (rank - 1); home level = residents / 5 up to 10; houses hold 10, 20, 35, 50 with upgrades costing 150, 400, 900. | tuning numbers -> base upgrade balance | `src/sprouts.js:205-207` |
| system | **Rank XP curve** | A rank needs 30 XP plus 15 per rank; money earned equals XP; each rank gives a ticket. | curve numbers -> progression tuning | `src/sprouts.js:61-62` |

**Adapt: a system worth rebuilding in 3D** (41)

| Group | Piece | What it is | How it would plug in | Where |
|---|---|---|---|---|
| camera | **Look-ahead follow camera** | Eases towards the player plus a lead in the facing direction, kept inside the map; snaps inside buildings; a smooth pan to show a new area. | 2D lead camera -> lead for a 3D follow or top-down camera | `src/sprouts.js:473-474,575-576` |
| camera | **Two-target zoom camera** | Centres between two fighters and zooms by their distance (1 to 1.5x), eased; shake per hit; keeps them within a maximum distance. | framing camera for 3D fights and two players | `src/knockout.js:17-23,495-499,570` |
| character | **Tiny round plant creature** | A small blob with an outline, a highlight and two dot eyes, a stem topped with a leaf, bud or flower; variants square (heavy), teardrop (water), winged (fast), leaf-armed, spotted; a 2-frame hop. | blob and stem -> a cheap low-poly minion coloured by type | `src/sprouts.js:739-758` |
| character | **Stick fighter built from a 13-number pose** | A body from hip, lean, feet, hands and head numbers, with two-bone IK arms and legs, shaded limb segments, torso, shoes, hands and a head; body scale 1.25. | pose numbers and IK -> poses for the 3D rig | `src/knockout.js:145-199` |
| combat | **Pose picking and easing by state** | Picks and blends poses by state and timers (breathing idle, walk cycle, wind-up, hit, recover), easing towards them; turns the body for knockdowns. | state blending -> a procedural 3D animation controller | `src/knockout.js:502-523` |
| combat | **Hits, blocks and combo scaling** | Hitbox against hurtbox, high/low blocking with chip damage, combo damage x0.86 per hit (min 0.35), 3-hit juggle limit, hit-stop, shake, zoom punch, sparks. | fight core -> 3D melee damage and feedback | `src/knockout.js:206-227` |
| combat | **Fighter control states** | Idle, walk, crouch, jump, attack, dash, hit, block, knocked, down, get-up, cast, super, throw, thrown, dizzy, win, KO; double-tap dash, 0.2 s input buffer, hold back to block, close throw. | controller states for 3D brawls | `src/knockout.js:201-205,280-323` |
| combat | **Special move templates** | Straight shot, lob, drop from the sky, slow drifting cloud, close strike, rushing dash, extending whip pull, multi-hit beam, coin-flip rush; a cooldown each. | ability templates -> powers for players and enemies | `src/knockout.js:229-264` |
| combat | **Meter super attacks** | Full meter: freeze, banner, invulnerable; vehicles crossing the screen, waves of small runners, a strike from above, a line of bombs, a wind cone, a line of geysers, a crawling ground hazard. | area attack patterns -> boss and hazard attacks | `src/knockout.js:265-277` |
| combat | **Projectiles and effects** | Moving things with gravity, size, hits, re-hit time, pass-through, delay and life; particles, pop-up words, stars and hearts. | general projectile and hazard thing for 3D | `src/knockout.js:208-210,230,347-359` |
| creature | **Throwable follower swarm** | Followers trail the player in a 3-wide line, go idle when far, get thrown in an arc at a target, then carry, fight, work or tend; a whistle calls them back. | state machine -> squad or minion brains for 3D creatures | `src/sprouts.js:541,561,582,594-598,605-631` |
| creature | **Dog companion that levels up** | Keeps beside the player, fetches strays along a path, digs up berries, barks at enemies; 6 levels unlock group fetch, water fetch, scaring enemies and finding tickets. | follow, fetch, bring, dig, sit -> more jobs for the 3D dog | `src/sprouts.js:208-210,655-675` |
| creature | **Buried creature that matures** | Half buried with its stem showing: leaf under 12 s, bud under 30 s, then bloom, which makes it faster and stronger when pulled up. | pluckable spawn point -> ground spawners that ripen | `src/sprouts.js:237,239,759-761,599-603` |
| enemy | **Leashed wanderer that scares followers** | Wanders near its home, chases what comes close but not too far from home, winds up for 0.8 s, scares a follower off, shakes off climbers, knocks the player back; a bigger, slower 150-health boss version. | wander, leash, wind-up, shake-off -> a 3D creature enemy | `src/sprouts.js:235,676-697` |
| enemy | **Fighter AI with difficulty** | Blocks 22/50/82% of the time and guesses high or low, chains combos, hits jumpers, uses its super, picks moves by distance; thinks every 0.34/0.21/0.12 s. | melee enemy brain with a difficulty setting | `src/knockout.js:324-345` |
| input | **Aim cursor that snaps to targets** | An aim point ahead of the player that snaps to the nearest thing to use close to it. | soft lock-on -> aim assist for throwing and using | `src/sprouts.js:543-549` |
| input | **Touch 8-way d-pad** | A d-pad that turns the touch angle into 8 directions with a dead zone and tilts as you press; touch buttons. | an alternative touch control for Greybox | `src/sprouts.js:123-142; src/shell.html:56-81` |
| item | **A hidden dig spot each day** | Each morning one unfound collectible is hidden on a random grass tile in a visited area away from home; the dog sniffs near it. | random daily hiding place -> the generator hides a sparkle per run | `src/sprouts.js:18,403-405,537-538,830-834` |
| map-tech | **Barriers only one kind of unit can break** | Multi-tile gates (brambles need fire, crystal needs a heavy, a fence needs a key item) lose health per attacker per second; when broken the tiles turn back to road or grass and paths are worked out again. | lock-and-key progression -> breakable walls that need a certain kind of unit | `src/sprouts.js:230-233,720-722,387-388` |
| map-tech | **Distance field to home** | Two breadth-first distance fields from the home tile (land only, land and water) that steer carried things downhill towards home. | grid flow field -> 'bring it back to base' carriers on generated levels | `src/sprouts.js:224-225,229,698-707` |
| map-tech | **Grid path between two points** | pathTo() gives tile-centre waypoints between two positions, optionally through water, or null when there is no way. | grid path -> companion and NPC walking on a tile grid | `src/sprouts.js:226-228` |
| map-tech | **Slide-along-walls box collision** | Tests the four corners of a box one axis at a time so things slide along walls. | slide along walls -> simple box against tile collision | `src/sprouts.js:222-223` |
| map-tech | **Push out of round obstacles** | The player is pushed out of circles round the hearth, characters and a sleeping boss; followers keep off characters. | cylinder colliders for props and characters | `src/sprouts.js:539-540,604` |
| map-tech | **Sprites from character grids** | mk(rows, palette) turns letter grids into pictures; flip mirrors; tile(fn) draws procedural 16 px tiles. | letter grid -> voxel or box models and textures | `src/sprouts.js:157-159,185` |
| sound | **Music by mood tag with crossfade** | Tracks tagged by use; the game state picks the tag; fades over 0.9 s, picks without repeats, gaps between songs, quieter when paused. | tagged music director -> music by area or level | `src/sprouts.js:86-121` |
| system | **Day timer with dusk tint** | A 240 s day: after 60% an orange then deep-blue tint, dusk-only critters, a warning at 82%, then a day report and a morning reset with respawns. | day cycle -> 3D light curve plus spawns by time of day | `src/sprouts.js:5,524-526,723-733,889` |
| system | **Pick the right unit for the target** | For each kind of target a preference order of follower types picks who is thrown; shows 'needs X' when none can; a manual choice wears off after 4 s. | preference tables -> smart pick of ability or unit for what is aimed at | `src/sprouts.js:552-558` |
| system | **Carry together: weight against strength** | Things have a weight; carriers ring round it (heavies count 2); it moves when strong enough, faster with more help; delivered at home it gives new followers. | team carrying -> transport puzzles with weights | `src/sprouts.js:234,240,698-719` |
| system | **Garden plots that grow** | Empty, three growing stages (water each stage), bloom, harvest; helpers speed it up; more beds unlock with harvests; growth carries on while away (up to 8 h). | plot states -> garden props in generated home areas | `src/sprouts.js:246-253,632-644,362-363` |
| system | **Jobs for residents at home** | Followers moved in become pickers (a new seed each morning), florists (+2 money each morning) or trainers (+2 pet XP), wandering in their job's corner. | idle jobs -> base-building residents | `src/sprouts.js:395-402,505-514,578-580,729-730` |
| system | **Footstep trails** | While moving a trail drops leaves, bubbles, sparkles, hearts or stars every 0.11 s; puff and heart helpers with gravity. | emitter presets -> 3D particle effects | `src/sprouts.js:378-379,534,572-573,883-885` |
| system | **Prize draw without repeats** | Draws from what is not owned yet: a rarity is picked 60/30/10 among those left, then one at random; costs a ticket or 25 money; shake then reveal. | weighted roll -> reward chests | `src/sprouts.js:71-73,488-495,1037-1045` |
| system | **Mission chains given by characters** | Each character has missions in order with text, a progress getter, a goal, a reward and side effects (wake enemies, open an area). | data quest chains -> objectives attached to generated levels | `src/sprouts.js:255-290,407-421,432-440` |
| system | **Snapshot save with cloud sync** | Lifetime and run snapshots, autosave every 6 s and when hidden, optional cloud sync (newest wins), defaults merged in, old keys read. | save pattern -> seed plus changed state | `src/sprouts.js:46-60,335-340,364,524,143` |
| system | **Save upgrade by stable ids** | Turns position-based lists into id-keyed maps; rebuilds the world then puts the state back, with fallbacks. | id-keyed state over a level rebuilt from its seed | `src/sprouts.js:332-360` |
| system | **First visit shows the area** | Entering an area shows its name; the first time, a letterboxed camera pan to its centre with a caption, and it opens for fast travel. | discovery areas on generated levels | `src/sprouts.js:426-428,1017-1018` |
| system | **Rounds and match flow** | Intro, go, slow-motion KO, time-up decision, best of 3, a finisher phase, an arcade ladder ending with a fixed boss, a continue timer. | arena wave and round flow | `src/knockout.js:490-571` |
| system | **Cartridge plug-in interface** | A second game is a function given shared helpers (screen, text, synth, keys, sprites, audio, settings, eject) that returns start, update, draw and music. | a minigame plug-in pattern | `src/sprouts.js:213-217,468-469; src/knockout.js:6-7,715-722` |
| ui | **Objective banner with off-screen arrow** | A top banner with the current objective; an arrow at the screen edge points to it when off screen, a bouncing arrow when on screen. | HUD waypoint -> 3D objective marker | `src/sprouts.js:904-909` |
| ui | **Tile minimap with fast travel** | A map screen colouring each tile with gates, posts, characters and home; travel animates a dotted hop. | tile grid -> automatic minimap of a generated level | `src/sprouts.js:1068-1079` |
| ui | **Paged dialogue and typewriter scenes** | Dialogue in 3-line pages with a portrait; scenes as [text, picture, speaker] lists with typewriter text and skip. | scene script format -> in-engine cutscene data | `src/sprouts.js:439-440,926-953,955-985,1021-1024` |

**Reference: ideas, colours and layouts only** (25)

| Group | Piece | What it is | How it would plug in | Where |
|---|---|---|---|---|
| character | **Small kid with a big cap** | A tiny humanoid with a big rounded cap, dot eyes, a coat with trim and boots; front, back and side frames with a 2-frame walk; cap and coat colours swap. | 2D art; the big-head, stubby proportions guide a chunky 3D look | `src/sprouts.js:156-166,819-821` |
| character | **Four villager looks** | The same small base: long hair with an apron dress, a brimmed cap with a jaw beard, a wide hat with a band, a hood with goggles; each with a 2-frame idle bob. | 2D art; colour sets for townsfolk looks | `src/sprouts.js:170-175,817-818` |
| character | **Orange dog with a cream belly** | Side-view dog: orange back, cream belly and face, curled tail; 2-frame walk, sit with ears up, optional bandana. | 2D art; colours and shape for the 3D dog | `src/sprouts.js:176-181,807-816` |
| character | **Purple spotted grub** | A segmented purple grub with yellow spots, one eye and little legs; the boss is the same at double size in red. | recolour and scale up for a boss works in 3D too | `src/sprouts.js:167-169,789-793,856` |
| character | **Ten tiny critters** | Ladybird, snail, butterfly, dragonfly, glowing firefly, scarab, bee, crab, moth and frog, each a few shapes with a 2-frame flap or hop. | colour keys for small 3D wildlife | `src/sprouts.js:794-806` |
| character | **Pixel heads** | Eight small head pictures with hair, glasses, beard, cap, visor, muzzle and ponytail colour keys. | 2D portraits | `src/knockout.js:37-46,76-77` |
| character | **Costume details** | Logo, stripes, chest light, cape, ponytail, antenna cables, apron strap, badge, drawn behind or in front of the torso. | accessory ideas for looks | `src/knockout.js:160-180` |
| map-tech | **Tile variants, animated water and shore edges** | Hashed grass variants by position, 2-frame water, a shadow strip under walls and a sandy edge where water meets land. | idea: hashed variants and automatic shore trims on generated ground | `src/sprouts.js:864-871` |
| maps | **Eight fight stage themes** | Living room (TV, tree, dresser), back garden (fence, shed, trees), front lawn (houses, hedges, pavement), woodland trail (birches, stream, mud), overpass at dusk (traffic, rail), petrol station (air pump, brick wall), clothes shop changing rooms (racks), rooftop at sunset (vents, skyline). | set dressing and colour lists for 3D arena themes | `src/knockout.js:386-467` |
| prop | **Projectile and hazard looks** | Smoke cloud, water geyser, bullet, laser beam, lobbed bottle, falling giant thumb, bicycle, small runners, explosion, jet, wind streaks, and props held in the hand (phone, cup, wrench, plunger, bag, pen, bottle). | shape and colour ideas | `src/knockout.js:190-198,360-384` |
| prop | **Banded sky and blob trees** | A banded sky gradient with dithering between bands; trees from a trunk and two discs. | sky colour ideas | `src/knockout.js:28-29,387-388` |
| system | **Daily gift streak and three daily tasks** | A daily gift that grows with the streak, 3 tasks shuffled from a pool, +8 each, all 3 give a ticket. | meta loop idea, not level content | `src/sprouts.js:44,63-68` |
| system | **Achievement table and checker** | 33 achievements as title, description and reward, checked twice a second against counters. | the same counter pattern as Greybox achievements | `src/sprouts.js:33-43,366-374` |
| system | **Progress while away** | Hours away (up to 8) times workers adds to a capped basket. | idle catch-up idea | `src/sprouts.js:361-363` |
| system | **Small record save** | Difficulty, clears per fighter, wins and losses. | small stats save | `src/knockout.js:32-35` |
| system | **White flash on hit** | The fighter flashes white for 0.1 s when hit. | an emissive flash on 3D bodies | `src/knockout.js:10,576-599` |
| system | **One-file build by include markers** | The page pulls the scripts in through include comments to make one offline file. | Greybox already builds to one file | `src/shell.html:119-127` |
| ui | **Farming game HUD** | Day counter with a sun bar, key-piece counter, squad chips by type, crew and cap, area-name banner, toasts and a message box. | layout reference | `src/sprouts.js:892-913` |
| ui | **Menu screens and list widget** | Screens for rewards, prizes, style, collection, settings, pause, map, house, travel and day end; a scrolling list; 10-step volume bars; outfit try-on. | menu flow reference | `src/sprouts.js:459-521,918-924,1019-1096` |
| ui | **Circle wipe and bouncing title** | A closing and opening circle wipe; title letters drop and bounce; a boot logo with a chime. | screen transition ideas | `src/sprouts.js:465,1098,986-1006,1010-1011` |
| ui | **Outlined pixel text** | Five sizes, outline and drop shadow, alignment, squash to fit, word wrap. | text style reference | `src/sprouts.js:145-152` |
| ui | **Now-playing card** | A slide-in card with cover art, title and artist, and a scrolling strip. | music UI reference | `src/sprouts.js:114-116,914-916; src/shell.html:50-55` |
| ui | **Fighter HUD** | Mirrored health bars with a trailing damage ghost and low-health flash, portraits, round pips, 60 s timer, super meter, cooldown pips, combo counter. | boss and fight HUD reference | `src/knockout.js:602-613` |
| ui | **Fighter menus** | Title, 4x2 select grid, stage select, versus splash, move list, how-to, pause, results, ending. | menu flow reference | `src/knockout.js:638-709` |
| ui | **Handheld console frame** | A yellow handheld with a dark bezel, pixel screen, cartridge shelf, power light, d-pad and buttons. | wrapper only | `src/shell.html:9-118; src/sprouts.js:444-457` |

### From Greybox v22 (../greybox; ../greybox-classic is the same apart from docs)

**Ready: data that converts almost directly** (5)

| Group | Piece | What it is | How it would plug in | Where |
|---|---|---|---|---|
| maps | **Wild creature spots and bird perches in the yard** | Spawn points and home areas for the spider, snake and bird, and four bird perches on the yard towers. | spot list -> character things with wander, coil and soar brains | `../greybox/src/19-creatures.js:167,222-245` |
| maps | **Rack of 14 items by the start** | Every weapon and tool laid out in two rows near the start as a showcase. | item things in two rows | `../greybox/greybox.config.js:29-34` |
| maps | **Wrecking ball by the bowling lane** | A wrecking ball hung at (0, 9.6, -18.5) with an 8.4 m chain. | one wreckingball thing in the yard | `../greybox/src/22-weight.js:103` |
| props | **Fire hydrant** | A small block on the pavement. | one box: a tiny catalogue piece | `../greybox/src/04-city.js:190` |
| system | **Four-step demo mission** | A briefing, a timed run to a plaza, picking up an item, a wait, and a checkpoint at the plaza. | missions data for the v22 world example | `../greybox/src/33-save-missions.js:227-237` |

**Adapt: a system worth rebuilding in 3D** (3)

| Group | Piece | What it is | How it would plug in | Where |
|---|---|---|---|---|
| map-tech | **Road paint in one draw call** | Centre dashes, crosswalks and parking bays as many flat marks drawn together. | a placeable road-marking thing for generated towns | `../greybox/src/04-city.js:33-42,159-170` |
| maps | **Mixed-kit sample playground** | Ramp, platform, climbing wall, crate, a street corner with building, fire escape, car and trees, zipline, mover, walkers, spider, shop interior, goal ring, checkpoint and a two-step mission. | a starter game file for the new-game template | `../greybox/templates/new-game/game.js:1-48` |
| ui | **Area names as you walk in** | Names the district you walk into from area rectangles. | a general area-name thing any game or generated level can use | `../greybox/src/04-city.js:300-320` |
