# A Greybox 2 game: map for Claude

This folder is one game built on Greybox 2, with its own copy of the engine (`greybox.js`, `vendor/`). The engine's
source, tests and tools live in the Greybox 2 folder (`Game/greybox2/` in the owner's repo); its CLAUDE.md explains
how the engine is built. The owner plays on an iPhone: everything must work by touch, controller and keyboard.

## Find before you build

Greybox already has most things. Look before writing code:
- `node find.js "what you want"`: an offline search in everyday words ("wooden floor", "chair", "slippery",
  "enemy that shoots", "moving platform", "save the game", "publish as an artifact"). It prints the piece, material,
  thing, map kind, game-file section or kit call that does it, and how to use it. In the game: `greybox.kit.find(text)`.
- **CATALOG.md**: every piece there is to place (about 480: bodies, creatures, enemies, people, floors, ground,
  things to play on, locks and hazards, props, furniture, rooms, street details, buildings, set pieces, nature,
  water, lights, items, goods, whole maps, weather, music, ambience), each with its id.
  `greybox.kit.catalogueSpec(id, x, z)` gives the things for the game file; `kit.catalogueDress({ area, tags, n })`
  fills an area with matching pieces at free spots.
- **KITS.md**: every engine module, what it reads from the game file, the things it adds and its kit calls. Read it
  instead of `greybox.js`.

## The game

- **game.greybox.js** is the game: title, look, floor, hero, cast, modules, settings, things, generate, missions,
  triggers, quests, achievements, economy, health, enemies, hud, menus, side panel, weather, music, looks.
  Change this first. **game.js** is code for what data can't say (it runs with `window.greybox.kit`).
- **Look:** `"look": "textured"` gives every block a material from its colour and shape (walls brick or stone, wood
  colour planks, green climbable hedge, pavements concrete, lawns grass), city buildings and interiors too; bright
  marks (start, finish, movers, keys, coins) keep their colours. `"look": "grey"` is the plain greybox grid.
  `"floor": "grass"` (sand, stone, cobble, planks, tiles, carpet, asphalt, snow, ice, dirt ...) is the ground.
  Any block or ramp can say `"material": "brick"`; `{ "type": "floor", "area": [x0, z0, x1, z1], "material": "sand" }`
  is a patch of ground. Materials also set the footstep sound. `kit.materials()` lists all 19.
- **Whole levels:** `"generate": { "kind": "keep", "seed": 3 }`. Kinds: dungeon, keep (castle: keys, miniboss, boss,
  always finishable), maze, town, island, arena, course, tower, rooftops, skycourse, obstacle (45 ready courses:
  `kit.obstacleCourses()`). Each comes in its own materials.
- **Quick levels from sliders:** Menu > Area (= key): seed, size, paths, width, wiggle, buildings, plot size, floors,
  trees, open areas. It rebuilds as you drag; Keep puts it in the game file. Or `"generate": { "kind": "area", "seed": 4 }`.
- **Characters from the owner's games:** 429 (290 people, 139 creatures) by their looks, without names or details:
  CATALOG.md "Characters from your games", `kit.catalogue({ cat: 'characters' })`. People are built from a written brief
  onto Greybox's skeleton; creatures stand in on the nearest of the six animal skeletons.
- **Extra bones:** `"extras": { "wings": {...}, "tail": {...}, "ears", "hair", "cape", "horns", "antennae" }` on any
  design. Wings fold at rest and beat in the air; tails, hair and capes swing. `kit.setExtras(c, extras)`.
- **Moves for any character:** `"skills": ["swing", "wallcrawl", "glide", "doublejump", "superjump", "dash"]` on any
  design, a person or a creature (a dog that swings from buildings on a line and runs up their walls is two words).
  Button Swing (; key). `kit.giveSkill(c, name)`, `kit.takeSkill(c, name)`.
- **Online with friends:** `"modules": { "online": true }`. Menu > Online: Host shows a 4-letter code, friends type it
  in Join. Heroes, enemies and pickups are shared already; extra rules use `greybox.kit.online()` (see NETPLAY.md in
  the engine). Ship with capabilities `{"downloads": true, "room": {}}`.
- **Brought in from the owner's other games** (described without names or stories): 212 props and 20 furnished
  groups (`{ "type": "piece", "prop": id }`, `{ "type": "pieceset", "set": id }`), 34 body types and 22 creatures
  (catalogue), 98 poses (`kit.strikePose(id, character)`), city building types and set pieces.
- **From a sentence:** `kit.pitchToGame(text)` makes a whole game file; `kit.changePlan(plan, text)` changes it in
  plain words ("harder, add spiders, at night, stone walls"). The Studio page (studio.html) does both for the owner.

## Check it, then ship it

- `node ../../greybox2/tests/check_game.js .` lists problems in plain words; in the game, Menu > Check game.
- `node ../../greybox2/tests/play_game.js .` plays it by its quests; `tests/photo_booth.js .` takes pictures. Look at
  them (at iPhone size too) before saying something looks right.
- **Publishing as a Claude artifact:** do not hand-edit the page. `python3 ship.py .` writes `artifact.html`: one
  file with the engine, three.js, the game file, game.js and small sound/model files inline, in the shape an artifact
  publishes as it is. It also checks game.js and the game file for what an artifact does not allow (alert, confirm,
  prompt, window.open, download links, scripts or files from other sites, unguarded localStorage ...) and says what
  to write instead; fix those in game.js. Publish `artifact.html` with `capabilities: {"downloads": true}`.
- Saving a file from game code: `greybox.gb.ui.saveFile(name, text, type)` (works in an artifact and outside one).

## Keeping up with the engine

Engine changes belong in Greybox 2, so every game gets them. To bring this game up to the newest engine without
touching the game: `python3 ../../greybox2/tools/update_game.py .` (it copies greybox.js, vendor, KITS.md,
CATALOG.md, ship.py, find.js and the search index, and says what new things the game could switch on).
