# Generators & content

Everything visible in Wildborough is produced by reusable generators that take compact configs.
Content lives in `src/data` and `src/world/layout.js`; adding a resident, building, creature or quest
rarely needs new code. Preview any generator in `?mode=gallery`; inspect animation in `?mode=anim`.

## Materials – `src/render/materials.js`

`M(kind, color, key?)` returns a shared, cached material. Kinds: `porcelain` (matte), `ceramic` (glazed),
`enamel` (glossy clearcoat), `brass`, `darkMetal`, `frosted`, `glass`, `vegetation`, `stone`, `wood`,
`emissive`, `glowGlass`, `ink`, `unlit`. Colours are palette names (`ivory`, `terracotta`, `mustard`, `teal`,
`moss`, `midnight`, `cream`, `coral`, `lilac`, …) or CSS colours. A soft fresnel rim gives the porcelain edge glow.
`glowM(color, key)` is an emissive material that brightens at night (windows, lamps, ancient tech).

## Characters – `createCharacter(cfg)` (`src/gen/character.js`)

```js
createCharacter({ bodyType: 'slender'|'sturdy'|'round'|'tall'|'small'|…, faceType: 'oval'|'round'|'heart'|'square'|'long',
  skinTone, hairStyle: 'crop'|'swept'|'bob'|'bun'|'ponytail'|'curly'|'spiky'|'long'|'bald'|'tuft', hairColor,
  outfit: 'explorer'|'worker'|'merchant'|'formal'|'mechanic'|…, primaryColor, secondaryColor, accentColor,
  jointMaterial: 'brass', accessory: ['backpack','scarf','glasses','toolbelt',…], animationPersonality, seed,
  hat: null|'explorer'|'cap'|'beret'|'beanie'|'bucket'|'sunhat'|'tophat', hatColor, hatBand,
  beard: null|'short'|'full'|'goatee', mustache: null|'walrus'|'curled'|'thin', beardColor,
  eyeSize, eyeSpacing, lashes, freckles, nose: 'button'|'round'|'point', height,
  // per-piece colours: topColor, legColor, bootColor, gloveColor, trimColor, packColor, scarfColor,
  // sashColor, apronColor, bagColor, vestColor, bandColor, flowerColor, bandanaColor })
```
Accessories: backpack, satchel, messenger, mapcase, toolbelt, scarf, sash, apron, vest, bandana, bowtie, pendant,
earrings, flower, headband, glasses, monocle, goggles, binoculars.

The figure is built like a glazed figurine: a lathed torso with a pinched waist and shoulder line, a belt band with a
brass buckle, an integrated jacket hem, placket buttons and a folded collar; tapered lathed limbs with brass elbow
and knee rings, flared cuffs, mitten hands with a thumb, and boots with a rounded toe cap, sole and laces. The head is
a porcelain skull with a soft jaw volume, ears, big glossy eyes with two catch-lights, and hair sculpted as a
thick cap with a rolled lip at the hairline plus the style's own volumes (fringe, bun, ponytail, a cloud of curls).
Meshes are merged per joint, so a resident costs about one draw call per material per bone.
Returns `{ root, rig, J (joints), face, dims, personality }`. Joints are a real hierarchy (hips → spine → chest → neck → head,
shoulders/elbows/wrists, hips/knees/ankles) with `gripL/gripR` sockets for held props (`holdProp`).
Limb segments are sized from the body type so nothing interpenetrates at rest; the animator clamps joint ranges
and computes a minimum arm abduction from chest width to prevent arm/torso clipping.

## Pets – `createPet(cfg)` (`src/gen/pet.js`, breeds in `src/data/pets.js`)

```js
petLook(kind, seed, breed?) // picks a breed by weight, then coat glazes, markings, ears, tail and size from it
createPet({ kind: 'cat'|'dog', breed, coat, belly, accent, collar, acc, pattern, ears, tail, size, seed }) // proportions come from the breed
```
Patterns: solid, socks, patch, saddle, calico, tabby, mask/points, tux, corgi, urajiro. Ears: pointy, tufted, lynx,
floppy, long, perky, shiba, corgi, fold. Tails: long, plume, wag, curl, curlOver, flag, feather, fluff, stub.
Accessories: bell, bandana, bow, flower, hat, scarf. Returns `{ root, update(dt, ctx), parts, cfg, mouth, height }`;
ctx `{ speed, state, look, tilt }`; `mouth` holds a carried ball or find. States: idle, walk, sit, lie, sleep, happy,
beg, groom, dig, bark, eat, paw, spin, speak, roll, dead, loaf, boop, dance, stalk, pounce, hiss, sniff, shake,
stretch, zoom. `BREEDS`, `TRAITS`, `BOND`, `TRICKS` and `PET_ACC` in `src/data/pets.js` drive the pet AI in
`src/sim/pets.js`.

## Furniture – `createProp(type, { color })` (`src/gen/furniture.js`)

Floor: armchair, bookcase, clock, gramophone, sideTable, pottedTree, roundRug, stripeRug, dresser, piano, fishTank,
petBed, petBowl, floorCushions, globeStand, radio, catTree, toyBox, coatRack, writingDesk, pouf, plantStand (plus sofa,
table, chair, lamp, plant, rug from props.js). Wall (built with the back at z = 0, facing +z): artSea, artHills,
artSpires, mirror, wallShelf, wallClock, pennant, wallPlanter. Tabletop (standing on y = 0): vase, tableLamp, candles,
bookStack, teaSet, cactus, photoFrame, fruitBowl. The catalogue – tab, price, colliders, glazes, `mount` ('wall' /
'top'), wall height, and the `top` surface heights of tables, desks and dressers – lives in `FURNITURE` in
`src/sim/homedecor.js`.

## Animation – `src/anim/animator.js`

`new Animator(character).update(dt, ctx)` – ctx `{ state, speed, grounded, vy, turn, crouch, carry, groundL, groundR, lookAt, talking, steer, seatY }`.
States: loco (idle/walk/run/sprint by speed), jump/fall/land, drive, ride, passenger, bench/sit, groundsit, swim, climb, glide, ko.
Actions (`play(name, dur)`): interact, wave, celebrate, tool, attack, carry, lens, pulse, gesture, fish, dance, highfive (dance and celebrate drive the whole body).
Idle quirks (`QUIRKS`): think, watch (check a pocket watch), wipe, scan (hand-shaded look around), stretch, shrug, tinker, nod, hips.
Each resident lists three in `quirks` (data/npcs.js, data/characters.js) and falls into them when standing about.
Feet are planted with 2-bone IK and follow terrain offsets. Personalities (`energetic`, `calm`, `shy`, `bold`, `elderly`, `sly`, `bouncy`)
scale tempo, bounce, sway, arm swing, posture, stride and fidgets.

## Wildlife – `createCreature({ plan, size, body, belly, accent, glow, seed })`

Plans: `shellback` (Mossback), `floater` (Driftwing), `burrower` (Burrowling), `deer` (Glasshorn), `lantern`, `strider` (Tidewalker, has a saddle),
`insect` (Rustmite). Ecology is data in `src/data/species.js` (habitat zone, group size, active hours, likes, ability, observable behaviours).

## Buildings – `createBuilding(cfg)`

`{ w, d, floors, roof: 'gable'|'dome'|'barrel'|'cone'|'flat', wall, trim, roofColor, door, window: 'arch'|'round'|'rect', awning, sign, emblem,
chimney, porch, planters, lamps, tower, counter, condition: 0..1, seed }` → `{ root, door, work, size, height }`.
`condition` < 1 adds missing tiles, boarded windows and grime – Brightwater starts dilapidated and is restored by renovation.

## Vehicles – `createVehicle({ type: 'car'|'van'|'scooter', paint, trim, accent })`

Returns seats (with exit points and poses), wheels, cargo bay and lights. Handling specs are in `VEHICLE_TYPES`.

## Nature & props

`createTree({ kind: round|cone|palm|mushroom|blossom|willow })`, `createShrub`, `createFlowers`, `createRock`, `createCrystal`.
`createProp(type, cfg)` covers furniture, street furniture, ancient machinery/ruins and equipment – see `PROP_TYPES`.
Named sub-objects marked `userData.keep` (gate door, pylon head, plate top, sentinel core, chest lid) stay animatable after static baking.

## Weather – `src/sim/weather.js`

`WEATHER` lists the kinds (cloud / rain / fog amounts); `Weather.plan(day)` rolls a deterministic plan per day
(`{ kind, from, to }`, ramped in and out over an hour). `WEATHER_MOODS` says which species love or shelter from rain and fog,
and `WEATHER_NOTES` adds weather-only field notes. Rain is drawn by `src/render/rain.js` (one GPU line-segment draw);
lighting takes `setWeather({ cloud, rain, fog })`. For testing, set `WB.weather.force = { kind: 'rain', from: 0, to: 24 }`.

## Adding content

* **Resident:** add an entry to `src/data/npcs.js` (look, schedule `[hour, place, activity]`, likes, lines, optional `hire`).
* **Building:** add to `BUILDINGS` in `src/world/layout.js`; give it an `interior` id and an entry in `src/world/interiors.js` to make it enterable.
* **Discovery:** add to `DISCOVERIES` (kinds: mineral, artifact, part, landmark, decor, secret).
* **Research / construction / business:** `src/data/progression.js`.
* **Request (side quest):** add an entry to `src/data/quests.js` – giver, hearts needed, intro/outro lines and steps
  (`bring`, `give`, `fish`, `observe`, `visit` with optional hours/weather/find, `talk`), each with a waypoint.
* **Fish:** `src/data/fish.js` (weight, zone, hours, weather, bite window) + an item in `src/data/items.js`.
* **Species:** `src/data/species.js` + a creature `look`.
* **Recipe:** `src/data/recipes.js` (`needs`, `heal`, optional `buff: { id, hours }` from `BUFFS`, `maxHeart`); the meal item
  is registered automatically. Buff effects are read with `game.kitchen.has(p, id)`.
* **Waypost:** add `{ name, x, z }` to `WAYPOSTS` in `src/sim/wayposts.js` (pick dry ground; the post builds itself).
* **Garden crop:** `CROPS` in `src/sim/garden.js` (`item`, `days`, `yield`, planting `cost`, `look`: berry/moss/clover/bloom).
* **Chapter 2 layout:** `SPIRES`, `AERIE`, `CRYSTALS`, `BRAZIERS` in `src/sim/chapter2.js`; `makeDraft(x, z, y0, top, r)` adds an updraft column.
* **Almanac chapter:** add `[id, name, icon, (game) => [have, total], hint]` to `CHAPTERS` in `src/sim/almanac.js`.
* **Wardrobe choices:** the `ROWS` lists in `src/sim/wardrobe.js` (outfits come from `OUTFITS` in `gen/character.js`).

## Dev tools

* `node tools/shot.mjs "<query>" out.png [waitMs] [w] [h] [evalScript]` – headless screenshot + console errors.
* `node tools/playtest.mjs <outDir>` – scripted run through the whole loop (both players, building, research,
  wildlife, gate, dungeon, contracts, save/continue) with screenshots and an error report.
  (Run with `NODE_PATH=$(npm root -g)` so Playwright resolves.)
