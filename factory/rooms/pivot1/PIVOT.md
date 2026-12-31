# NO FIXED ADDRESS
**It's Rust, but you ARE the house: a hut on four legs with two arms, wading a flooded resort at sunset, tearing lit rooms off hotels and off each other and wearing them.**

**Why more fun than OFF SEASON:** there you gather, then build, then fight, in three different modes. Here one pair of hands does all of it, and everything you own is on your body where everybody can see it.

**Kept:** gather, build, upkeep, raid, be raided, seven bot rivals with names, tempers and plot numbers, weighty melee, the resort, controller and options.
**Upside down:** base is body; scale; a raid is a fight; nobody has an address except the number on their door.

**First thirty seconds.** Your hut sits dark in the water. Press anything: four legs push, the water pours off, the horizon drops. A holiday block stands in front of you, windows lit. Punch it: a room breaks loose. Grab it. It slams onto your roof and its lights come on. Now you are bigger. On the horizon another house turns round.

**Loop.** Break, grab, wear, get tall. Rubble gives timber and steel (mending, better legs). Oil from boilers keeps your lights on; dark rooms protect nothing. The tide climbs every night: longer legs or wet rooms. Rivals do the same and want yours. Tear enough off the Grand Hotel and it stands up.

**Health is lit windows.** A hit lands on the room facing it. The room goes dark, then falls off and can be grabbed by anybody. When the bare hut is hit, you're nearly gone. Down: your legs fold, everything you wore lies in the water, you get up as a bare hut at your last mooring.

**Look:** A, MIRROR SEASON. Dark houses, warm windows, everything twice in the water. Neutral materials, colour comes from lamps. Rivals are told apart by silhouette and sign colour. No bars, no icon boxes: the few words there are, are enamel door plates.

## Scale
1 unit = 7 m. House: hips at 2, hut 1 wide, radius 0.9. Room cube 0.8. Trunks 1.1 tall. Block of flats 3 to 5 cubes high. Grand Hotel 9 x 7 x 3 cubes. Map is x,z in [-90, 90].

## Owners (js/)
| Who | Files |
|---|---|
| marchetti | `main state town actions tide save hud start options input` + index.html, style.css: data, rules, first minute, integration |
| hollis | `house` (rig, legs, arms, wearing rooms), `rooms` (cube models, instanced buildings, loose cubes, trunks), `sea` (ground, water, sky, light, post, all from look A) |
| voss | `combat player camera rivals hotel guns→hurl fx audio gamepad padfeel` : hands, hit feel, bots, the hotel boss, sound |

## Shapes
**House** (player and bots, the same): `{id, bot, name, no, team, x, y, z, yaw, r, pose, p, armed, act, hp, maxHp, stam, rooms: {socket: Room}, held: null | Thing, legs: 0..2, oil: 0..100, timber, steel, flash, dead, down, hip}`. `hip` = body height above the seabed, from legs tier.
**Sockets:** `roof crown back shoulderL shoulderR chest hipL hipR armL armR`
**Room / Thing:** `{id, k: 'room'|'trunk'|'junk', type, hp, maxHp, lit, from}`. Types: `bed` (plain, 60 hp), `boiler` (faster breath, carries oil), `kitchen` (mends you slowly), `tank` (heavy, 110 hp, harder to tip), `sign` (on an arm: harder, longer blow, electric), `vault` (120 hp, steel). Boss drops `ballroom`.
**Building:** `{id, kind, x, z, yaw, w, h, d, cells: {'i,j,k': Room}, name}`; cell centre = local ((i-(w-1)/2)*0.8, (j+0.5)*0.8, (k-(d-1)/2)*0.8), rotated by yaw, on `groundAt`. Kinds: `flats villa casino hotel wheel`. **Loose:** `{id, x, y, z, vx, vy, vz, rx, ry, thing, t}`.
`W = {v, born, t, seq, buildings:{}, loose:{}, trunks:{}, tide, night, log:[]}` plain JSON. Drawn handles never in W.

## One function per action (actions.js), bots use the same
- `hitHouse(target, dmg, by, {heavy, x, y, z})` -> `{socket, room, broke, core}`; `hitBuilding(b, key, dmg, by, {heavy, dx, dz})` -> `{room, broke}`: broken cells come loose, unsupported cells above fall too
- `cellHit(x, z, yaw, reach, arc, y)` -> `{b, key, x, y, z} | null`: what a blow would meet. `looseNear(x,z,r)` `trunksNear` `buildingsNear(x,z,r)`
- `grab(house)`: loose thing, else trunk, else a weakened cell, else a room off a house that is `down` or staggered -> Thing | why
- `wear(house, socket?)` puts `held` on the best free socket | `hurl(house, yaw)` -> Thing thrown (Voss flies it, calls hit*) | `drop(house, socket)`
- `mend(house)` | `raiseLegs(house)` | `moor(house)` sit down, save, rest | `fall(house, by)` once at 0 hp
## Events
`hit hitRoom {house, socket, room, by}` `roomOff {house, socket, loose, by}` `cellOff {b, key, loose, by}` `grabbed {house, thing}` `worn {house, socket, room}` `hurled` `tornOff {from, by, room}` `felled {house, by}` `risen {house}` `tide {level}` `lightsOut {house}` `hotelWakes`
## Poses Voss sends, Hollis draws
idle walk run hit stagger death rise(up from kneeling) kneel, light1 light2 heavy(two-hand slam) stomp grab(reach and pull) wear(lift to socket) hurl, each attack as .wind .strike .recover; `held` things sit between the hands. Feet are IK and step by themselves. Splash and thud come from house.js as event `footfall {house, x, z, f}`.
Low must run here. Milestone 1 is one house, one block, one punch that feels like a wrecking ball.
