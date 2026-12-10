/* FIND: search Greybox in everyday words, offline. "wooden floor", "chair", "slippery", "enemy that shoots",
   "moving platform", "save the game", "publish as an artifact" -> the pieces, materials, things, map kinds, game-file
   sections and kit calls that do it, each with how to use it. Words are widened with a table of everyday synonyms
   (WORDS below), so it understands what people mean while they are making a game, not only the engine's own names.

   kit.find(text, n) -> [{ name, kind, what, use, score }]. tools/catalogue.js writes the same index to
   catalogue/index.json, and `node tools/find.js "wooden floor"` searches it from the command line with no browser. */
GB.module('find', { needs: [], uses: ['catalogue', 'materials', 'levelgen'] }, (gb) => {
  // everyday word -> the words Greybox uses for it
  const WORDS = {
    wooden: 'wood planks', wood: 'planks wood', timber: 'planks wood', plank: 'planks', boards: 'planks', floorboards: 'planks floor',
    stone: 'stone cobble rock', rocky: 'stone rock boulder', rock: 'boulder stone', brick: 'brick', bricks: 'brick', concrete: 'concrete', pavement: 'concrete street',
    grass: 'grass meadow', grassy: 'grass meadow', lawn: 'grass park', field: 'grass fields', sand: 'sand beach', sandy: 'sand', beach: 'sand water island',
    snow: 'snow weather', snowy: 'snow', ice: 'ice slippery', icy: 'ice', slippery: 'ice', metal: 'metal', steel: 'metal', road: 'asphalt street', street: 'asphalt street car',
    carpet: 'carpet', rug: 'carpet rug', tiles: 'tiles', tiled: 'tiles', hedge: 'hedge maze', bush: 'hedge nature', lava: 'lava hazard fire', mud: 'dirt soil', dirt: 'dirt', soil: 'soil farm',
    texture: 'material look floor', textures: 'material look floor', textured: 'look material', material: 'material', look: 'look material', ground: 'floor', floor: 'floor ground',
    wall: 'wall block box', walls: 'wall block', block: 'block box', platform: 'platform block mover', ledge: 'platform block', step: 'stairs steps', stairs: 'stairs steps', slope: 'ramp',
    chair: 'chair seat', seat: 'seat bench chair', sit: 'seat bench', sofa: 'sofa seat furniture', couch: 'sofa seat', table: 'table furniture', bed: 'bed furniture', desk: 'desk furniture',
    furniture: 'furniture prop', decoration: 'decor prop', decor: 'decor prop', clutter: 'clutter prop', box: 'crate box', crate: 'crate prop', barrel: 'barrel prop',
    shoot: 'ranged archer', shoots: 'ranged archer', shooter: 'ranged archer', gun: 'ranged archer', archer: 'archer ranged', bow: 'bow ranged item',
    enemy: 'enemy foe', enemies: 'enemy foe', monster: 'enemy creature', boss: 'brute boss keep miniboss', big: 'brute giant', melee: 'melee grunt', bite: 'biter spider',
    spider: 'spider biter creature', dog: 'dog pet shiba', pet: 'dog pet companion', horse: 'mount ride', ride: 'mount ride', bird: 'eagle bird', snake: 'snake', rat: 'rat pest', wolf: 'wolf creature',
    person: 'character body people', people: 'people character walkers', npc: 'talker people dialogue', talk: 'talker dialogue', villager: 'talker people town', crowd: 'walkers crowd', guard: 'guard patrol crew',
    jump: 'jump trampoline platform course', bounce: 'trampoline bounce', trampoline: 'trampoline', climb: 'climb ladder pole tower', ladder: 'ladder climb', rope: 'rope swing', swing: 'swing bar rope', zipline: 'zipline',
    moving: 'mover moving', elevator: 'lift', lift: 'lift', door: 'door', locked: 'door key lock', key: 'key door lock', lever: 'switch lever', button: 'switch lever', puzzle: 'puzzle switch door key',
    trap: 'hazard spikes trap', spikes: 'spikes hazard', fire: 'fire hazard', acid: 'acid hazard', danger: 'hazard', water: 'water pool river', lake: 'pool water terrain', pond: 'pool water', river: 'river water', swim: 'pool water swim', boat: 'boat raft',
    coin: 'coin pickup money', coins: 'coin pickup money', money: 'money coin economy', gold: 'coin money gem', gem: 'gem pickup treasure', treasure: 'gem treasure chest', shop: 'shop economy', store: 'shop', buy: 'shop economy', craft: 'workbench craft',
    heal: 'heart potion health', health: 'health heart', life: 'health heart', potion: 'potion heal', weapon: 'item melee', sword: 'item melee', item: 'item',
    save: 'checkpoint save', checkpoint: 'checkpoint', goal: 'flag goal', finish: 'flag goal finish', win: 'flag goal quest', collect: 'pickup collect ring',
    hill: 'terrain hills', hills: 'terrain hills', hilly: 'terrain hills', mountain: 'terrain hills cliffs', mountains: 'terrain hills cliffs', valley: 'terrain hills', terrain: 'terrain hills',
    pacing: 'director', pace: 'director', 'too easy': 'director difficulty', boring: 'director', waves: 'director enemy', ambush: 'director enemy', 'more action': 'director', reinforcements: 'director enemy', critic: 'critique', critique: 'critique', feedback: 'critique', improve: 'critique', better: 'critique', stealth: 'enemy notice meter suspect crouch tallgrass hiding', grass: 'grass tallgrass', 'tall grass': 'tallgrass hiding', bushes: 'tallgrass hiding', reeds: 'tallgrass', darkness: 'night hiding weather', surround: 'enemy group', sneak: 'enemy notice crouch', sneaking: 'enemy notice crouch', hide: 'tallgrass hiding enemy notice crouch', spotted: 'enemy notice alert',
    pathfinding: 'nav path', 'path finding': 'nav path', navigation: 'nav path', navmesh: 'nav path', smart: 'nav path enemy', defend: 'dog companion help', protect: 'dog companion help',
    sled: 'slide hill slip', sledding: 'slide hill slip', slip: 'slip hill slide',
    cliff: 'terrain cliffs', cliffs: 'terrain cliffs', slopes: 'terrain hills ramp', land: 'terrain', landscape: 'terrain area',
        level: 'map generate level', map: 'map generate', generate: 'generate map', random: 'generate seed', dungeon: 'dungeon', castle: 'keep castle brick', maze: 'maze', island: 'island', tower: 'tower climb', rooftop: 'rooftops', rooftops: 'rooftops', town: 'town city', city: 'town city building', arena: 'arena', course: 'course obstacle', race: 'obstacle course',
    house: 'building interior home', building: 'building interior', inside: 'interior', room: 'interior room set', home: 'home furniture interior', shop_inside: 'interior shop',
    tree: 'tree nature', trees: 'tree grove', forest: 'grove tree forest', nature: 'nature', light: 'lamp glow light', lamp: 'lamp light', torch: 'glow light', night: 'night weather time', day: 'weather time',
    rain: 'rain weather', storm: 'storm weather', fog: 'fog weather', weather: 'weather', music: 'music', song: 'music', sound: 'ambience music sound', ambience: 'ambience',
    quest: 'quests', mission: 'missions', menu: 'menus title', title: 'menus title', hud: 'hud', score: 'hud quests',
    phone: 'touch input', touch: 'touch input', controller: 'gamepad input', keyboard: 'input',
    publish: 'ship artifact', artifact: 'ship artifact', share: 'ship artifact', export: 'ship html', html: 'ship html', test: 'check bot', bug: 'check report', check: 'check',
    wings: 'wings extras fly', wing: 'wings extras', tail: 'tail extras', cape: 'cape extras', horns: 'horns extras', ears: 'ears extras', antennae: 'antennae extras', ponytail: 'hair extras', dreads: 'hair extras', braids: 'hair extras', fairy: 'fairy wings characters',
    sliders: 'area generator', slider: 'area generator', 'quick level': 'area generator', paths: 'area generator paths', roads: 'area generator paths', plots: 'area generator buildings', density: 'area generator', 'area generator': 'area generator', neighbourhood: 'area generator town', suburb: 'area generator town',
    swing: 'swing skills', web: 'swing skills', grapple: 'swing skills', grappling: 'swing skills', rope: 'swing skills rope', spider: 'swing wallcrawl skills spider', spiderman: 'swing wallcrawl skills', crawl: 'wallcrawl skills', 'wall crawl': 'wallcrawl skills', glide: 'glide skills', gliding: 'glide skills', 'double jump': 'doublejump skills', 'super jump': 'superjump skills', dash: 'dash skills', moves: 'skills', abilities: 'skills powers', skill: 'skills',
    online: 'online multiplayer', multiplayer: 'online multiplayer', friends: 'online multiplayer', 'room code': 'online multiplayer code', code: 'online code', netcode: 'online multiplayer', host: 'online host', lobby: 'online lobby', coop: 'online multiplayer players', 'co-op': 'online multiplayer players',
    imported: 'characters library', my_characters: 'characters library', roster: 'characters library',
    pose: 'pose emote', dance: 'emote pose', emote: 'emote pose', animation: 'pose emote', look_of: 'looks brief', clothes: 'looks brief', character: 'character body looks'
  };
  // game-file sections and engine tools that are not pieces
  const EXTRA = [
    ['Area generator (sliders)', 'tool', 'Quick levels from sliders you watch change: seed and dice, size, paths, path width and wiggle, building density, plot size, floors, trees, open areas (plazas, parks), path material. Keep puts the pieces in the game file.', 'Menu > Area (= key); "generate": { "kind": "area", "seed": 4, "paths": 3, "density": 0.7 }; kit.areaSpecs(opts), kit.areaPreview(opts), kit.areaKeep()', 'area generator sliders paths roads plots buildings density trees parks plaza seed quick level layout map'],
    ['Online with friends (room codes)', 'module', 'Friends join from their own phones or computers with a 4-letter code. Heroes, enemies and pickups are shared already; game rules on top use the net object.', '"modules": { "online": true }; Menu > Online ([ key); kit.online(), kit.onlineHost(name), kit.onlineJoin(code, name); see NETPLAY.md', 'online multiplayer friends code host join lobby coop'],
    ['Skills: moves for any character', 'design', 'Give any body (person, dog, spider, bird, any creature) moves: swing on a line from buildings, crawl up walls, glide, double jump, super jump, dash. They mix freely. Button: Swing (; on a keyboard).', '"skills": ["swing", "wallcrawl", "glide"] on a design; kit.giveSkill(c, "swing"), kit.takeSkill(c, name), kit.swing(c)', 'skills swing web grapple rope wallcrawl crawl glide doublejump superjump dash moves abilities spider'],
    ['Look of the whole game', 'setting', 'Every block in a material from its colour and shape (walls brick, wood planks, green hedge), or the plain grey grid.', '"look": "textured" (or "grey") in the game file; kit.setLook()', 'look textures material textured grey style'],
    ['Floor of the whole room', 'setting', 'The ground under everything in one material.', '"floor": "grass" in the game file', 'floor ground grass material'],
    ['Floor patch', 'thing', 'A patch of ground in a material.', '{ "type": "floor", "area": [x0, z0, x1, z1], "material": "sand" }', 'floor ground patch material'],
    ['Material on a block', 'setting', 'Any block or ramp in a material: grass, stone, brick, planks, tiles, asphalt, ice, metal, hedge ...', '"material": "brick" on a box or ramp; kit.paint(spec, name)', 'material texture wall floor block'],
    ['Level generator', 'map', 'A whole level from a seed: dungeon, keep (castle with keys), maze, town, island, arena, course, tower, rooftops, skycourse, obstacle.', '"generate": { "kind": "keep", "seed": 3 } or kit.generate(kind, opts)', 'level map generate random seed'],
    ['Change a made game in words', 'tool', 'Plain words ("harder, add spiders, at night") change a game the prompter made.', 'kit.changePlan(plan, text); Studio > Change it', 'change edit iterate harder easier'],
    ['Make a game from a sentence', 'tool', 'The prompter turns a sentence into a whole game file.', 'kit.pitchToGame(text) or the Studio', 'prompt prompter pitch sentence studio make'],
    ['Publish as an artifact', 'tool', 'One file ready to publish, and a check of the game code for what artifacts block.', 'python3 ship.py . (then publish artifact.html with downloads)', 'publish artifact ship share html export'],
    ['Check a game', 'tool', 'Problems in plain words: unfinishable quests, keys with no door, things inside walls.', 'node tests/check_game.js <game>; in game Menu > Check game', 'check bug test problems'],
    ['Play-test bot', 'tool', 'Plays the game by its quests and reports what it could not finish.', 'node tests/play_game.js <game>', 'test bot play finish'],
    ['Trees, rocks and plants', 'thing', 'Low-poly, seeded so no two match, drawn in batches: oak, birch, pine, snowy pine, palm, dead tree, bush, rock, boulder, cactus, mushroom, reeds, flowers, fern, stump, log, crystal.', '{ "type": "plant", "kind": "oak", "at": [x, z] } or kit.plant(kind, x, z)', 'tree trees rock rocks boulder bush plant palm pine cactus mushroom flowers nature'],
    ['A biome (nature patch)', 'thing', 'Fills an area with a biome\'s trees, rocks and plants, off paths, water and buildings: forest, pine, snow, beach, desert, meadow, swamp, cave, park, rocky.', '{ "type": "scatter", "biome": "forest", "area": [x0, z0, x1, z1] }; in the area generator "biome": "snow"', 'biome forest woods jungle snow winter desert beach tropical swamp meadow scatter'],
    ['Win and lose', 'thing', 'Win and game-over cards, lives, a timer, portals between places and levels (kits/flow).', '"modules": { "flow": true }, "flow": { "lives": 3, "timer": 120 }; { "type": "portal", "at": [x, z], "to": "next" }', 'win lose game over victory lives timer countdown survive portal level next level teleporter door to another level stages'],
    ['Signposts and fast travel', 'thing', 'Signposts found by walking up, pointing at other places; Menu > Travel to found places; a compass bar with the goal (kits/travel).', '{ "type": "signpost", "at": [x, z], "name": "Mill" }; "travel": { "compass": true }', 'signpost sign waypoint fast travel teleport compass map marker discover places landmark direction'],
    ['Roads, bridges, fences', 'thing', 'Roads that follow the ground and find their way, bridges over water, fences with swinging gates (kits/links).', '{ "type": "road", "from": [x, z], "to": [x, z], "material": "cobble" }; { "type": "bridge", "from", "to" }; { "type": "fence", "area": [...], "gate": true, "style": "picket" }', 'road street path track lane bridge river crossing fence wall hedge gate picket yard garden enclosure pen'],
    ['World map', 'thing', 'The whole level from above on a card: roads, houses, water, found places, portals, the goal and her; tap a place to travel (kits/worldmap). Fog until explored with "map": { "explore": true }.', 'Menu > Map (comma key); "map": { "explore": true }; kit.mapImage()', 'map world map overview minimap fog of war explored atlas where am i layout'],
    ['Launch pad', 'thing', 'Step on it and fly in an arc to a set spot: over gaps, up cliffs, onto roofs (kits/links).', '{ "type": "launchpad", "at": [x, z], "to": [x, y, z] }', 'launch pad jump pad bounce pad catapult cannon boost fling geyser spring launcher'],
    ['Houses you can enter', 'thing', 'A house with an open door, hollow walls, a wooden floor, a bed, a shelf, a table and stools; the roof hides while she is inside (kits/houses).', '{ "type": "house", "area": [...], "inside": true }', 'enter house go inside indoors interior walk into house room home furniture bed table cottage inside'],
    ['Can she get there (reach check)', 'tool', 'Check game (F10) says which pickups, shops, signposts, portals and quest places cannot be walked to from the start.', 'Menu > Check game; node tests/check_game.js <game>', 'reachable unreachable cannot reach stuck walled off blocked path check level connected'],
    ['Decor props', 'thing', 'Small things that make a place lived in: well, barrels, crates, hay, woodpile, cart, market stall, planter, flower bed, vegetable patch, scarecrow, campfire, tent, picnic table, fountain, statue, trough, beehive, mailbox, birdbath, pond, sack, anvil, lantern, potted bush (kits/dressing).', '{ "type": "decor", "kind": "well", "at": [x, z] }; kit.decorKinds()', 'decor props clutter barrel barrels crate crates hay haybale woodpile cart stall market stall planter flower bed vegetable patch scarecrow campfire fire tent picnic table fountain statue trough beehive mailbox birdbath pond sack anvil lantern pot'],
    ['Gardens and farms', 'thing', 'A garden laid out with beds and a path: flowers, vegetables (with a scarecrow), an orchard of fruit trees, herbs; fenced if asked (kits/dressing).', '{ "type": "garden", "area": [...], "kind": "vegetables", "fence": true }; prompt words: gardens, farm, orchard', 'garden gardens farm farmland orchard allotment vegetables crops flower garden herb garden field'],
    ['Village square and market', 'thing', 'Paving with a fountain, well or statue in the middle, market stalls, benches and lamps (kits/dressing).', '{ "type": "square", "area": [...], "middle": "fountain", "stalls": 4 }; prompt word: market', 'square plaza market marketplace bazaar town square village green fountain stalls'],
    ['House yards', 'thing', 'Things round a house that suit its style (planters, woodpile, hay, crates ...), off the door side.', '{ "type": "house", ..., "yard": true }', 'yard house props around house dress houses lived in'],
    ['Houses', 'thing', 'Village and town houses with walkable roofs, doors toward the path, windows and shutters: cottage, house, shop, cabin, barn, townhouse, tower, hut.', '{ "type": "house", "area": [x0, z0, x1, z1], "style": "cottage" }; area generator "style": "village"', 'house houses home cottage cabin shop barn tower hut village building'],
    ['Critique a game', 'tool', 'Plays the game and writes CRITIQUE.md: quiet stretches, too hard or easy, rare rewards, unvisited parts, plain look, no music, each with the lines to add.', 'node tools/critique.js <game> [minutes]', 'critique feedback better improve boring pacing review'],
    ['Pacing director', 'setting', 'Keeps the pace: after a quiet spell a few foes come from out of sight, a rest (and a heart) after a hard fight, small rewards ahead.', '"modules": { "director": true }, "director": { "quiet": 40, "rest": 20, "max": 4 }', 'pacing director waves ambush boring action rest'],
    ['Pictures of a game', 'tool', 'From above, the hero, the places that matter, phone screens.', 'node tests/photo_booth.js <game>', 'screenshot picture photo look'],
    ['Save a file', 'code', 'Offers a file to save, in an artifact or a browser.', 'gb.ui.saveFile(name, text, type)', 'save file download export'],
    ['Toast message', 'code', 'A short message on screen (also the side panel feed).', 'gb.ui.toast(text)', 'message popup notify alert toast'],
    ['Quests', 'setting', 'Goals with progress: collect, defeat, reach, buy, craft, talk.', '"quests": [{ "id", "title", "goals": [{ "collect": "coin", "n": 10 }] }]', 'quest goal mission objective'],
    ['Shop and money', 'setting', 'Coins, goods, shops, crafting.', '"economy": { ... }; { "type": "shop", "sells": [...] }', 'shop money coin buy economy'],
    ['Health and damage', 'setting', 'Hit points, hearts, hazards, dying and coming back.', '"modules": { "health": true }', 'health heal damage life die'],
    ['Title and pause menus', 'setting', 'A title screen, pause menu, settings and credits.', '"modules": { "menus": true }', 'menu title pause settings'],
    ['Side panel', 'setting', 'Quests, notifications and buttons down the left side.', '"modules": { "sidepanel": true }', 'side panel hud notifications buttons'],
    ['Dialogue', 'setting', 'People to talk to, with choices.', '{ "type": "npc", "dialogue": ... }', 'talk dialogue npc conversation'],
    ['Weather and time of day', 'setting', 'Rain, storm, fog, snow; any hour; day and night.', '"weather": { "kind": "rain", "hour": 22 }', 'weather rain night day time'],
    ['Music and ambience', 'setting', 'Music written as notes, area themes, fight music, wind and water sounds.', '"music": { "play": "town", "fight": "battle" }', 'music song sound ambience'],
    ['Extra bones: wings, tails, ears, hair, capes, horns, antennae', 'setting', 'Bones Greybox skeletons do not have, from the owner\'s other games: wings beat in the air and fold at rest, tails and hair swing, capes trail.', '"extras": { "wings": { "kind": "feather", "span": 1.8 }, "tail": { "kind": "fluffy", "length": 0.7 } } in a design; kit.setExtras(c, extras)', 'wings tail cape horns ears hair antennae extras bones'],
    ['Characters from your games', 'setting', 'Every character from the owner\'s library by look (no names or details): bodies, outfits, colours, extra bones and poses.', "kit.catalogue({ cat: 'characters' }), kit.catalogueSpec('char-...', x, z)", 'characters library imported roster cast'],
    ['Poses', 'code', '86 poses for people and 12 for the dog, held until moving.', 'kit.strikePose(id, character); kit.libraryPoses()', 'pose emote animation stance'],
    ['Character look from words', 'code', 'A body and outfit from a written brief.', 'kit.readBrief(text); the Character Maker', 'character look clothes brief outfit'],
    ['Catalogue', 'code', 'Every placeable piece, searchable; dress an area with matching pieces.', 'kit.catalogue({ text }), kit.catalogueSpec(id, x, z), kit.catalogueDress({ area, tags })', 'catalogue piece place dress']
  ];
  const tokens = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
  const STOP = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'and', 'or', 'with', 'for', 'that', 'it', 'is', 'my', 'me', 'i', 'can', 'how', 'do', 'make', 'add', 'put', 'want', 'some', 'like', 'thing', 'things', 'need', 'should', 'game']);
  const widen = (words) => { const out = new Map(); for (const w of words) { out.set(w, 3); const base = w.replace(/s$/, ''); if (base !== w) out.set(base, 3); for (const x of tokens(WORDS[w] || WORDS[base] || '')) if (!out.has(x)) out.set(x, 2); } return out; };
  let INDEX = null;
  function build() {
    const idx = [];
    if (gb.catalogue) for (const e of gb.catalogue.list()) idx.push({ name: e.label, kind: e.cat, what: e.what, use: e.places ? "kit.catalogueSpec('" + e.id + "', x, z)" : "kit.catalogueGame('" + e.id + "')", words: tokens(e.label + ' ' + e.tags.join(' ') + ' ' + e.id.replace(/-/g, ' ')), more: tokens(e.what) });
    if (gb.materials) for (const m of gb.materials.names()) idx.push({ name: m + ' material', kind: 'material', what: 'A texture for any block, ramp or floor (sounds like ' + (gb.materials.SURFACE[m] || 'concrete') + ' underfoot).', use: '"material": "' + m + '"', words: tokens(m + ' material texture ' + (gb.materials.SURFACE[m] || '')), more: [] });
    for (const t of (gb.kit.thingTypes ? gb.kit.thingTypes() : [])) { const d = gb.kit.thingDef(t); idx.push({ name: (d && d.label) || t, kind: 'thing', what: 'A thing to place in the game file.', use: '{ "type": "' + t + '" ... } (KITS.md says its fields)', words: tokens(t + ' ' + ((d && d.label) || '')), more: [] }); }
    for (const k of (gb.kit.levelKinds ? gb.kit.levelKinds() : [])) idx.push({ name: k + ' level', kind: 'map', what: 'A whole level made by the level generator.', use: '"generate": { "kind": "' + k + '", "seed": 1 }', words: tokens(k + ' level map generate'), more: [] });
    for (const e of EXTRA) idx.push({ name: e[0], kind: e[1], what: e[2], use: e[3], words: tokens(e[0] + ' ' + e[4]), more: tokens(e[2]) });
    for (const k of Object.keys(gb.kit)) idx.push({ name: 'kit.' + k, kind: 'kit call', what: 'A kit call (KITS.md has its arguments).', use: 'greybox.kit.' + k + '(...)', words: tokens(k.replace(/([A-Z])/g, ' $1')), more: [] });
    return idx;
  }
  function search(text, n) {
    if (!INDEX) INDEX = build();
    const want = widen(tokens(text)); if (!want.size) return [];
    const out = [];
    for (const e of INDEX) {
      let score = 0;
      for (const [w, weight] of want) { if (e.words.includes(w)) score += weight * 2; else if (e.words.some((x) => x.startsWith(w) && w.length >= 3)) score += weight; else if (e.more.includes(w)) score += weight * 0.5; }
      if (score > 0) out.push({ name: e.name, kind: e.kind, what: e.what, use: e.use, score: Math.round(score * 10) / 10 });
    }
    return out.sort((a, b) => b.score - a.score || (a.kind === 'kit call') - (b.kind === 'kit call')).slice(0, n || 8);
  }
  return { search, WORDS, index: () => (INDEX || (INDEX = build())),
    kit: { find: (text, n) => search(text, n), findIndex: () => (INDEX || (INDEX = build())).map((e) => ({ name: e.name, kind: e.kind, what: e.what, use: e.use, words: e.words, more: e.more })), findWords: () => Object.assign({}, WORDS) } };
});
