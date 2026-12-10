/* CATALOGUE: every piece the generator can plug in, labelled and sorted. Each entry says what it is, what it is for
   (tags), how much ground it takes, which kits it needs, and how to place it: spec(x, z, opts) gives the things.

     categories   bodies, creatures, enemies, people, rides, ground, play, puzzles, props, buildings, setpieces, nature, water,
                  lights, items, goods, maps, weather, music, ambience
     an entry     { id, cat, label, what, tags, size: [w, d], needs: [kits], spec(x, z, opts) -> [things] }
                  "game" entries (maps, weather, music, ambience) give a part of the game file instead of things.

   No names and no stories: a piece is described by what it is ("broad adult body", "eight-legged climber").
   What other games in the repository have that is not in Greybox yet is in CATALOG.md (made by tools/catalogue.js),
   under "To bring in", with where it lives.

   kit.catalogue(filter) -> entries ({ cat, tag, text, ready }), kit.catalogueSpec(id, x, z, opts) -> things,
   kit.cataloguePlace(id, x, z, opts), kit.catalogueDress({ area, tags, n, seed, avoid }) -> things placed at free spots
   (avoid: things already there), kit.catalogueGame(id) -> the game-file part. */
GB.module('catalogue', { needs: ['level'], uses: ['materials', 'setpieces', 'library', 'pieces', 'creatures', 'enemies', 'props', 'items', 'economy', 'interiors', 'levelgen', 'weather', 'music'] }, (gb) => {
  const xyz = (x, z, y) => [x, y || 0, z];
  const one = (o) => (x, z, opt) => [Object.assign({}, o, { at: xyz(x, z, (opt && opt.y) || 0) }, (opt && opt.extra) || {})];
  const E = [];
  const add = (cat, id, label, what, tags, size, needs, spec) => { const e = { id, cat, label, what, tags, size, needs: needs || [], spec }; E.push(e); return e; };

  // ---- bodies: the humanoid skeletons (any look goes over them: kit.readBrief, the Character Maker)
  const BODY = {
    woman: ['Slim adult body', 'A 1.68 m adult skeleton, narrow shoulders and wider hips.', ['adult', 'slim', 'hero', 'townsfolk']],
    man: ['Broad adult body', 'A 1.8 m adult skeleton, broad shoulders, heavier joints.', ['adult', 'broad', 'hero', 'guard', 'townsfolk']],
    child: ['Child body', 'A 1.2 m skeleton with a big head and short limbs.', ['small', 'young', 'townsfolk', 'cute']],
    elder: ['Older body', 'A 1.65 m skeleton with a stoop and a slower walk.', ['old', 'townsfolk', 'wise']]
  };
  for (const b of Object.keys(BODY)) add('bodies', 'body-' + b, BODY[b][0], BODY[b][1], BODY[b][2], [1, 1], ['cast'], one({ type: 'character', design: { body: b }, brain: 'idle' }));
  add('bodies', 'body-giant', 'Giant body', 'The broad body at 2.4 m with a heavy build: a big, slow mover.', ['big', 'heavy', 'boss', 'monster'], [1.5, 1.5], ['cast'], one({ type: 'character', design: { body: 'man', height: 2.4, build: 1.5, movement: 'heavy' }, brain: 'idle' }));
  add('bodies', 'body-small', 'Small adult body', 'The slim body at 1.4 m with a light build: quick and nimble.', ['small', 'nimble', 'sneaky'], [1, 1], ['cast'], one({ type: 'character', design: { body: 'woman', height: 1.4, build: 0.3 }, brain: 'idle' }));

  // ---- creatures: animal skeletons with their own way of moving
  const SP = {
    shiba: ['Four-legged small dog', 'A small quadruped that trots, runs and swims.', ['animal', 'pet', 'friendly', 'four-legged']],
    spider: ['Eight-legged climber', 'A big spider body that walks on walls and ceilings.', ['animal', 'creepy', 'climber', 'cave', 'dungeon']],
    rat: ['Tiny scurrier', 'A tiny quadruped that darts along the ground.', ['animal', 'pest', 'small', 'sewer', 'dungeon']],
    snake: ['Legless slitherer', 'A long body that slithers and coils.', ['animal', 'creepy', 'swamp', 'jungle']],
    eagle: ['Big bird', 'A flier with wings that soars, dives and grabs.', ['animal', 'flier', 'sky', 'mountain']],
    ocelot: ['Giant flying cat', 'A huge cat body that runs, leaps and flies: a ride or a boss.', ['animal', 'big', 'flier', 'ride', 'boss']]
  };
  for (const s of Object.keys(SP)) add('creatures', 'creature-' + s, SP[s][0], SP[s][1], SP[s][2], s === 'ocelot' ? [3, 3] : [1.2, 1.2], ['cast', 'creatures'],
    one({ type: 'character', design: { species: s }, brain: s === 'spider' ? 'skittish' : s === 'eagle' ? 'soar' : s === 'snake' ? 'coil' : 'wander' }));

  // ---- enemies: bodies with senses and an attack
  const EN = {
    grunt: ['Melee fighter', 'Walks up and hits. Sees 18 m, 40 health.', ['fighter', 'melee', 'common', 'dungeon', 'arena', 'bandit']],
    archer: ['Ranged shooter', 'Keeps away and shoots from 14 m. Backs off when hurt.', ['ranged', 'shooter', 'dungeon', 'arena']],
    brute: ['Big charger', 'A 2.1 m heavy that charges for big hits. 90 health.', ['big', 'heavy', 'charger', 'boss', 'arena']],
    biter: ['Biting critter', 'A spider body that rushes in and bites, then backs off.', ['animal', 'creepy', 'cave', 'dungeon', 'pest']]
  };
  for (const k of Object.keys(EN)) add('enemies', 'enemy-' + k, EN[k][0], EN[k][1], EN[k][2], [1.2, 1.2], ['enemies'], one({ type: 'enemy', kind: k }));
  add('enemies', 'enemy-rat-swarm', 'Pest swarm', 'Five biting critters together (any species can be an enemy body).', ['pest', 'swarm', 'sewer', 'dungeon'], [4, 4], ['enemies'],
    (x, z) => [0, 1, 2, 3, 4].map((i) => ({ type: 'enemy', kind: 'biter', at: [x + Math.cos(i * 1.26) * 1.5, 0, z + Math.sin(i * 1.26) * 1.5] })));

  // ---- people: characters with a job
  add('people', 'talker', 'Talker', 'Someone to talk to, with dialogue and choices.', ['town', 'friendly', 'quest-giver', 'story'], [1, 1], ['dialogue'], one({ type: 'npc', name: 'Someone', lines: ['Hello there.'] }));
  add('people', 'walkers', 'Crowd on a route', 'A few people walking a loop: life for streets and squares.', ['town', 'city', 'crowd', 'busy'], [8, 8], ['walkers'],
    (x, z) => [{ type: 'walkers', route: [[x - 4, z - 4], [x + 4, z - 4], [x + 4, z + 4], [x - 4, z + 4]], count: 4 }]);
  add('people', 'wanderer', 'Wanderer', 'A person who strolls round their spot.', ['town', 'friendly', 'busy'], [6, 6], ['cast'], one({ type: 'character', design: { body: 'woman' }, brain: 'wander' }));
  add('people', 'guard-patrol', 'Patrolling guard', 'A guard who walks a square route on a loop.', ['guard', 'security', 'stealth', 'city'], [8, 8], ['cast'],
    (x, z) => [{ type: 'character', design: { body: 'man', height: 1.9, build: 0.8 }, at: [x - 4, 0, z - 4], brain: 'patrol', route: [[x - 4, z - 4], [x + 4, z - 4], [x + 4, z + 4], [x - 4, z + 4]] }]);
  add('people', 'crew-guard', 'Security guard', 'A crew guard who watches, chases and calls for help.', ['guard', 'security', 'stealth', 'heist'], [1, 1], ['crew'], one({ type: 'crew', role: 'guard' }));
  add('people', 'follower', 'Follower', 'Someone who keeps near the hero.', ['friendly', 'companion', 'escort'], [1, 1], ['cast'], one({ type: 'character', design: { body: 'child' }, brain: 'follow' }));

  // ---- rides
  add('rides', 'ride-mount', 'Rideable beast', 'A big creature the hero climbs on and rides.', ['ride', 'travel', 'animal', 'open'], [3, 3], ['mount'], one({ type: 'mount' }));
  add('rides', 'ride-dog', 'Dog companion', 'A dog that follows, fetches and can be played as.', ['pet', 'companion', 'friendly', 'animal'], [1, 1], ['dog'], one({ type: 'dog' }));
  add('rides', 'boat', 'Raft', 'A raft that floats and drifts with the current.', ['water', 'river', 'travel'], [3, 2], ['levelkit'], (x, z) => [{ type: 'boat', at: [x, z], size: [3, 2] }]);

  // ---- ground: what levels are built from
  add('ground', 'block', 'Block', 'A solid box to stand on, climb or hide behind.', ['wall', 'cover', 'platform', 'basic'], [2, 2], [], (x, z, o) => [{ type: 'box', at: [x, 0, z], size: (o && o.size) || [2, 1, 2] }]);
  add('ground', 'wall', 'Wall piece', 'A 4 m long, 3 m high wall.', ['wall', 'dungeon', 'arena', 'cover'], [4, 0.4], [], (x, z) => [{ type: 'box', at: [x, 0, z], size: [4, 3, 0.4], color: '#8d949c' }]);
  add('ground', 'pillar', 'Pillar', 'A thick column: cover in a fight.', ['cover', 'arena', 'dungeon', 'ruin'], [1, 1], [], (x, z) => [{ type: 'box', at: [x, 0, z], size: [1, 4, 1], color: '#9a8f84' }]);
  add('ground', 'low-cover', 'Low cover', 'A waist-high wall to crouch behind.', ['cover', 'arena', 'stealth'], [3, 0.6], [], (x, z) => [{ type: 'box', at: [x, 0, z], size: [3, 1, 0.6] }]);
  add('ground', 'ramp', 'Ramp', 'A slope up onto something.', ['platform', 'climb', 'basic'], [2, 4], [], (x, z) => [{ type: 'ramp', at: [x, 0, z], size: [2, 1.5, 4], dir: '+z' }]);
  add('ground', 'stairs', 'Steps', 'Four steps up to a 2 m ledge.', ['platform', 'climb', 'town'], [2, 4], [], (x, z) => [0, 1, 2, 3].map((i) => ({ type: 'box', at: [x, 0, z + i], size: [2, 0.5 * (i + 1), 1] })));
  add('ground', 'mover', 'Moving platform', 'A platform that goes and comes back.', ['platform', 'course', 'challenge'], [2, 6], [], (x, z) => [{ type: 'mover', size: [2, 0.3, 2], from: [x, 1, z - 3], to: [x, 1, z + 3], period: 4 }]);
  add('ground', 'tower', 'Stepping tower', 'Three blocks rising in a spiral: something to climb.', ['platform', 'climb', 'course'], [4, 4], [],
    (x, z) => [{ type: 'box', at: [x - 1.5, 0, z], size: [1.5, 1.2, 1.5] }, { type: 'box', at: [x, 0, z + 1.5], size: [1.5, 2.4, 1.5] }, { type: 'box', at: [x + 1.5, 0, z], size: [1.5, 3.6, 1.5] }]);

  // ---- play: things to move with
  add('play', 'zipline', 'Zipline', 'Jump up, grab it, and slide down.', ['traversal', 'course', 'fun'], [1, 12], ['blocks'], (x, z) => [{ type: 'zipline', from: [x, 5, z - 6], to: [x, 1.5, z + 6] }]);
  add('play', 'pole', 'Climbing pole', 'Climb it and spin round it.', ['traversal', 'climb', 'course'], [1, 1], ['blocks'], (x, z) => [{ type: 'pole', at: [x, 0, z], height: 5 }]);
  add('play', 'swing-bar', 'Swing bar', 'Swing on it and let go to fly.', ['traversal', 'course', 'gym'], [4, 1], ['blocks'], (x, z) => [{ type: 'bar', at: [x, 2.4, z], length: 3, alongX: true, posts: true }]);
  add('play', 'ladder', 'Ladder', 'Climb straight up.', ['climb', 'traversal', 'town'], [1, 0.3], ['blocks'], (x, z) => [{ type: 'ladder', at: [x, 0, z], height: 4 }]);
  add('play', 'trampoline', 'Trampoline', 'Land on it and it throws you up.', ['bounce', 'course', 'fun'], [2, 2], ['blocks'], (x, z) => [{ type: 'trampoline', at: [x, 0, z], size: [2, 0.4, 2] }]);
  add('play', 'rope', 'Hanging rope', 'A rope to grab and swing on.', ['traversal', 'swing', 'jungle', 'cave'], [1, 1], ['ropes'], (x, z) => [{ type: 'rope', at: [x, 6, z], length: 4 }]);
  add('play', 'seesaw', 'Seesaw', 'A plank that tips under weight.', ['physics', 'fun', 'park'], [5, 1], ['physics'], (x, z) => [{ type: 'seesaw', at: [x, 0.6, z], length: 5, width: 1 }]);
  add('play', 'wrecking-ball', 'Wrecking ball', 'A heavy ball swinging on a chain: knocks people off.', ['hazard', 'physics', 'course', 'challenge'], [8, 2], ['physics'], (x, z) => [{ type: 'wreckingball', at: [x, 7, z], length: 5, swing: 1 }]);
  add('play', 'ring', 'Fly-through ring', 'A ring to jump or fly through.', ['goal', 'collect', 'sky', 'course'], [3, 1], ['goals'], (x, z) => [{ type: 'ring', at: [x, 3, z], r: 2 }]);
  add('play', 'bowling', 'Bowling pins', 'Ten pins in a triangle.', ['physics', 'fun', 'minigame'], [2, 2], ['props'], (x, z) => [{ type: 'pins', at: [x, z] }]);
  add('play', 'dominoes', 'Domino run', 'A curving line of dominoes to knock over.', ['physics', 'fun', 'minigame'], [6, 6], ['props'], (x, z) => [{ type: 'dominoes', from: [x, z], count: 20, curve: 0.5 }]);

  // ---- puzzles: locks, switches and goals
  add('puzzles', 'door-key', 'Locked door and key', 'A gate that opens with the key placed 5 m away.', ['lock', 'key', 'dungeon', 'puzzle'], [3, 6], ['levelkit'],
    (x, z) => [{ type: 'door', at: [x, z], w: 2, h: 2.6, alongX: true, style: 'gate', lock: 'red' }, { type: 'key', name: 'red', at: [x, 0.6, z - 5] }]);
  add('puzzles', 'door-switch', 'Lever and door', 'A sliding door that opens while its lever is pulled.', ['switch', 'puzzle', 'base', 'dungeon'], [4, 4], ['levelkit'],
    (x, z) => [{ type: 'door', at: [x, z], w: 2, h: 2.6, alongX: true, style: 'slide', lock: 'switch:lever-' + Math.round(x) + '-' + Math.round(z) }, { type: 'switch', at: [x + 3, 0, z - 1], id: 'lever-' + Math.round(x) + '-' + Math.round(z), toggle: true }]);
  add('puzzles', 'lift', 'Lift', 'A platform that rises by itself to 4 m and comes back down.', ['platform', 'base', 'tower'], [2, 2], ['levelkit'], (x, z) => [{ type: 'lift', at: [x, z], size: [2, 2], from: 0, to: 4 }]);
  add('puzzles', 'breakable-wood', 'Breakable wall', 'A wooden wall that breaks when hit hard.', ['breakable', 'secret', 'dungeon'], [3, 0.4], ['levelkit'], (x, z) => [{ type: 'breakable', at: [x, 0, z], size: [3, 2.5, 0.4], material: 'wood' }]);
  add('puzzles', 'breakable-glass', 'Glass pane', 'A pane of glass that shatters.', ['breakable', 'city', 'heist'], [3, 0.2], ['levelkit'], (x, z) => [{ type: 'breakable', at: [x, 0, z], size: [3, 2.5, 0.1], material: 'glass' }]);
  add('puzzles', 'checkpoint', 'Checkpoint', 'Where players come back to. Saves the game.', ['save', 'course', 'basic'], [1, 1], ['missions'], (x, z) => [{ type: 'checkpoint', at: [x, 0, z], id: 'cp-' + Math.round(x) + '-' + Math.round(z) }]);
  add('puzzles', 'goal-flag', 'Goal flag', 'Reach it to finish.', ['goal', 'finish', 'course', 'basic'], [1, 1], ['goals'], one({ type: 'flag' }));
  add('puzzles', 'fire', 'Fire', 'Burns whoever stands in it.', ['hazard', 'danger', 'dungeon', 'camp'], [1.5, 1.5], ['health'], one({ type: 'hazard', kind: 'fire' }));
  add('puzzles', 'spikes', 'Spikes', 'A floor of spikes.', ['hazard', 'danger', 'dungeon', 'trap'], [2, 2], ['health'], one({ type: 'hazard', kind: 'spikes' }));
  add('puzzles', 'acid', 'Acid pool', 'A green pool that hurts.', ['hazard', 'danger', 'sewer', 'lab'], [2, 2], ['health'], one({ type: 'hazard', kind: 'acid' }));

  // ---- props
  add('props', 'crate', 'Crate', 'A box to pick up, throw and stand on.', ['clutter', 'carry', 'warehouse', 'dungeon', 'town'], [1, 1], ['props'], one({ type: 'prop', kind: 'crate' }));
  add('props', 'big-crate', 'Big crate', 'A heavy box to push.', ['clutter', 'push', 'warehouse', 'cover'], [1.6, 1.6], ['props'], one({ type: 'prop', kind: 'bigcrate' }));
  add('props', 'crate-stack', 'Crate stack', 'Big crates with small ones on top.', ['clutter', 'warehouse', 'dock', 'cover'], [3.4, 1.6], ['props'],
    (x, z) => [{ type: 'prop', kind: 'bigcrate', at: [x - 0.85, 0, z] }, { type: 'prop', kind: 'bigcrate', at: [x + 0.85, 0, z] }, { type: 'prop', kind: 'crate', at: [x, 1.6, z] }]);
  add('props', 'beach-ball', 'Beach ball', 'A light ball to kick about.', ['fun', 'beach', 'park', 'physics'], [1, 1], ['props'], one({ type: 'prop', kind: 'beachball', y: 0.5 }));
  add('props', 'bowling-ball', 'Heavy ball', 'A heavy ball to roll.', ['physics', 'minigame'], [0.5, 0.5], ['props'], one({ type: 'prop', kind: 'bowlingball', y: 0.2 }));
  add('props', 'bench', 'Bench', 'A bench to sit on.', ['seat', 'town', 'park', 'city'], [2, 0.6], ['seats'], one({ type: 'seat', kind: 'bench' }));
  add('props', 'chair', 'Chair', 'A chair to sit on.', ['seat', 'indoor', 'town'], [0.6, 0.6], ['seats'], one({ type: 'seat', kind: 'chair' }));
  add('props', 'stool', 'Stool', 'A stool to sit on.', ['seat', 'indoor', 'bar'], [0.5, 0.5], ['seats'], one({ type: 'seat', kind: 'stool' }));
  add('props', 'car', 'Parked car', 'A car at the kerb: cover and something to climb.', ['city', 'street', 'cover'], [2, 4.4], ['streets'], (x, z) => [{ type: 'car', at: [x, z] }]);
  add('props', 'truck', 'Parked truck', 'A box truck at the kerb.', ['city', 'street', 'cover', 'dock'], [2.4, 6.5], ['streets'], (x, z) => [{ type: 'car', at: [x, z], truck: true }]);
  add('props', 'traffic-light', 'Traffic light', 'A pole with lights over the road.', ['city', 'street'], [1, 1], ['streets'], (x, z) => [{ type: 'trafficlight', at: [x, z] }]);
  add('props', 'shop', 'Shop stall', 'A stall that sells goods and items.', ['town', 'shop', 'economy', 'market'], [3, 2], ['economy'], one({ type: 'shop', name: 'Market', sells: ['potion', 'bat'] }));
  add('props', 'workbench', 'Workbench', 'A bench for crafting.', ['craft', 'economy', 'camp', 'base'], [2, 1], ['economy'], one({ type: 'workbench' }));

  // ---- buildings
  // ---- the village and country kits: decor (kits/dressing), houses, plants, links, travel, flow
  const DECOR = {
    well: ['Well', 'A stone well with a little roof and a bucket.', ['village', 'town', 'farm', 'square', 'old'], [1.8, 1.8]],
    barrel: ['Barrel', 'A wooden barrel to climb onto.', ['clutter', 'village', 'town', 'dock', 'tavern', 'shop'], [0.8, 0.8]],
    barrels: ['Barrels', 'Three barrels together.', ['clutter', 'village', 'dock', 'shop', 'market', 'cover'], [1.5, 1.3]],
    crates: ['Crates', 'A stack of three wooden crates.', ['clutter', 'dock', 'shop', 'market', 'warehouse', 'cover'], [1.7, 0.9]],
    haybale: ['Hay bale', 'A square bale of hay.', ['farm', 'barn', 'village', 'cover'], [1.2, 0.8]],
    hay: ['Hay roll', 'A round roll of hay on its side.', ['farm', 'barn', 'field'], [1.2, 1.2]],
    woodpile: ['Woodpile', 'Logs stacked for the fire.', ['cabin', 'camp', 'village', 'forest'], [1.2, 1.4]],
    cart: ['Cart', 'A wooden hand cart, sometimes with hay.', ['farm', 'market', 'village', 'town'], [1.5, 2.2]],
    stall: ['Market stall', 'A counter with fruit under a striped awning.', ['market', 'town', 'square', 'shop'], [2.2, 0.8]],
    planter: ['Planter', 'A wooden box of flowers.', ['garden', 'cottage', 'town', 'cozy'], [1, 0.5]],
    flowerbed: ['Flower bed', 'A low bed of mixed flowers.', ['garden', 'park', 'cozy', 'cottage'], [2, 1]],
    vegpatch: ['Vegetable patch', 'Rows of cabbages, carrots or leeks. Harvest them; they grow back.', ['garden', 'farm', 'cozy', 'field', 'harvest'], [2.4, 1.4]],
    scarecrow: ['Scarecrow', 'A straw figure on a post.', ['farm', 'field', 'spooky'], [0.5, 0.5]],
    campfire: ['Campfire', 'A ring of stones round a fire. Rest here (checkpoint) and cook food from what grows.', ['camp', 'forest', 'night', 'cozy', 'cooking', 'checkpoint'], [1.2, 1.2]],
    tent: ['Tent', 'A cloth tent.', ['camp', 'forest', 'festival'], [1.9, 2.4]],
    picnic: ['Picnic table', 'A table with benches on both sides.', ['park', 'camp', 'garden'], [1.8, 1.6]],
    fountain: ['Fountain', 'A stone basin with water and a spout.', ['square', 'town', 'park', 'plaza'], [3.4, 3.4]],
    statue: ['Statue', 'A figure on a stone plinth.', ['square', 'town', 'park', 'plaza', 'old'], [1.1, 1.1]],
    trough: ['Trough', 'A long wooden trough of water.', ['farm', 'barn', 'stable'], [1.8, 0.6]],
    beehive: ['Beehive', 'A stacked wooden hive. Collect honey.', ['farm', 'garden', 'orchard', 'harvest'], [0.6, 0.6]],
    mailbox: ['Mailbox', 'A box on a post by the door.', ['home', 'town', 'village'], [0.4, 0.5]],
    birdbath: ['Birdbath', 'A stone bowl of water on a stem.', ['garden', 'park', 'cozy'], [0.6, 0.6]],
    pond: ['Garden pond', 'A small pond ringed with stones, a lily pad on it.', ['garden', 'park', 'cozy'], [3, 2.4]],
    sack: ['Sack', 'A sack of grain.', ['clutter', 'farm', 'market', 'shop'], [0.6, 0.5]],
    anvil: ['Anvil', 'An anvil on a stump.', ['smithy', 'craft', 'village'], [0.8, 0.4]],
    lantern: ['Lantern post', 'A short post with a lit lantern.', ['village', 'night', 'path'], [0.3, 0.3]],
    'bush-pot': ['Potted bush', 'A round bush in a clay pot.', ['garden', 'town', 'cozy', 'shop'], [0.7, 0.7]]
  };
  for (const k of Object.keys(DECOR)) add('props', 'decor-' + k, DECOR[k][0], DECOR[k][1], DECOR[k][2].concat(['decor']), DECOR[k][3], ['dressing'], (x, z, o) => [{ type: 'decor', kind: k, at: [x, z], yaw: (o && o.yaw) || 0 }]);
  for (const g of [['flowers', 'Flower garden', 'Flower beds either side of a path, a birdbath or pond in the middle.', ['garden', 'cozy', 'cottage', 'park']], ['vegetables', 'Vegetable garden', 'Rows of vegetables, a scarecrow and a trough, fenced.', ['garden', 'farm', 'cozy', 'field']], ['orchard', 'Orchard', 'Fruit trees in rows and a beehive.', ['farm', 'garden', 'nature']], ['herbs', 'Herb garden', 'Planters and beds of herbs.', ['garden', 'cottage', 'cozy']]])
    add('nature', 'garden-' + g[0], g[1], g[2], g[3], [10, 8], ['dressing'], (x, z) => [{ type: 'garden', kind: g[0], area: [x - 5, z - 4, x + 5, z + 4], fence: g[0] !== 'orchard' }]);
  add('buildings', 'village-square', 'Village square', 'Cobbles with a fountain, well or statue, market stalls, benches and lamps.', ['town', 'village', 'square', 'market', 'plaza'], [16, 14], ['dressing'], (x, z) => [{ type: 'square', area: [x - 8, z - 7, x + 8, z + 7] }]);
  for (const st of [['cottage', [6, 5]], ['house', [7, 6]], ['shop', [7, 6]], ['cabin', [6, 5]], ['barn', [10, 8]], ['townhouse', [5, 8]], ['tower', [5, 5]], ['hut', [4, 4]]])
    add('buildings', 'house-' + st[0], st[0][0].toUpperCase() + st[0].slice(1), 'A seeded ' + st[0] + ' with a walkable roof, things round it by its style.', ['village', 'town', 'home', 'building', st[0] === 'barn' ? 'farm' : st[0] === 'shop' ? 'shop' : st[0] === 'cabin' ? 'forest' : 'cozy'], st[1], ['houses'], (x, z) => [{ type: 'house', style: st[0], area: [x - st[1][0] / 2, z - st[1][1] / 2, x + st[1][0] / 2, z + st[1][1] / 2], yard: true }]);
  add('buildings', 'house-inside', 'House to walk into', 'A cottage with its door open: a bed, a shelf, a table inside; the roof hides while she is in.', ['village', 'town', 'home', 'indoor', 'cozy'], [7, 6], ['houses'], (x, z) => [{ type: 'house', style: 'cottage', area: [x - 3.5, z - 3, x + 3.5, z + 3], inside: true, yard: true }]);
  for (const pk of [['oak', 'Oak tree', ['forest', 'park', 'shade']], ['round', 'Round tree', ['park', 'town', 'garden']], ['birch', 'Birch', ['forest', 'park']], ['pine', 'Pine', ['forest', 'mountain', 'cold']], ['snowpine', 'Snowy pine', ['snow', 'cold', 'winter']], ['palm', 'Palm', ['beach', 'island', 'tropical']], ['cactus', 'Cactus', ['desert']], ['dead', 'Dead tree', ['swamp', 'spooky']], ['bush', 'Bush', ['garden', 'park', 'forest', 'cover']], ['flowers', 'Wild flowers', ['meadow', 'garden', 'cozy']], ['fern', 'Fern', ['forest', 'swamp']], ['boulder', 'Mossy boulder', ['mountain', 'forest', 'cover']], ['log', 'Fallen log', ['forest']], ['stump', 'Stump', ['forest']], ['mushroom', 'Mushrooms', ['forest', 'cave', 'spooky']], ['crystal', 'Crystal', ['cave', 'magic']], ['reeds', 'Reeds', ['swamp', 'water', 'lake']]])
    add('nature', 'plant-' + pk[0], pk[1], 'A seeded ' + pk[1].toLowerCase() + ' (kits/nature).', ['nature', 'plant'].concat(pk[2]), [2, 2], ['nature'], (x, z) => [{ type: 'plant', kind: pk[0], at: [x, z] }]);
  for (const f of [['wood', 'Wooden fence'], ['picket', 'Picket fence'], ['stone', 'Stone wall'], ['hedge', 'Hedge']])
    add('ground', 'fence-' + f[0], f[1], f[1] + ' round a 6 by 6 m yard, a gate on one side.', ['fence', 'yard', 'farm', 'garden', 'village'], [6.5, 6.5], ['links'], (x, z) => [{ type: 'fence', style: f[0], area: [x - 3, z - 3, x + 3, z + 3], gate: [x, z - 3] }]);
  add('play', 'launchpad', 'Launch pad', 'Step on it and fly 10 m ahead in an arc.', ['course', 'fun', 'bounce', 'shortcut'], [2, 12], ['links'], (x, z) => [{ type: 'launchpad', at: [x, z - 5], to: [x, z + 5] }]);
  add('play', 'signpost', 'Signpost', 'A named signpost: found by walking up, a place to travel to, arms pointing at other places.', ['travel', 'village', 'path', 'explore'], [1, 1], ['travel'], (x, z, o) => [{ type: 'signpost', at: [x, z], name: (o && o.name) || 'Crossroads' }]);
  add('play', 'portal', 'Portal', 'A glowing arch that takes her to another place or level.', ['travel', 'magic', 'level'], [3, 1], ['flow'], (x, z, o) => [{ type: 'portal', at: [x, 0, z], to: (o && o.to) || 'next' }]);
  add('water', 'bridge', 'Footbridge', 'A plank bridge with rails and a little arch.', ['water', 'river', 'village', 'path'], [3, 10], ['links'], (x, z) => [{ type: 'bridge', from: [x, z - 5], to: [x, z + 5] }]);
  add('buildings', 'building', 'Building block', 'A solid building of any size and height, with windows.', ['city', 'town', 'building'], [8, 8], ['streets'], (x, z, o) => [{ type: 'building', area: [x - 4, z - 4, x + 4, z + 4], height: (o && o.height) || 8 }]);
  add('buildings', 'fire-escape', 'Fire escape', 'Stairs and landings up the side of a building.', ['city', 'climb', 'building'], [2, 4], ['streets'], (x, z) => [{ type: 'fireescape', at: [x, z], face: '+z', floors: 3 }]);
  add('buildings', 'interior-apartment', 'Flat with rooms', 'A building you can walk into: rooms, doors and furniture.', ['indoor', 'city', 'home', 'heist'], [12, 10], ['interiors'], (x, z) => [{ type: 'interior', preset: 'apartment', at: [x, z] }]);
  add('buildings', 'interior-walkup', 'Stairwell building', 'Several floors joined by stairs.', ['indoor', 'city', 'climb', 'tower'], [10, 10], ['interiors'], (x, z) => [{ type: 'interior', preset: 'walkup', at: [x, z], floors: 3 }]);
  add('buildings', 'interior-shop', 'Shop inside', 'A shop floor with a counter and shelves.', ['indoor', 'town', 'shop', 'heist'], [10, 8], ['interiors'], (x, z) => [{ type: 'interior', preset: 'shop', at: [x, z] }]);
  add('buildings', 'interior-subway', 'Underground platform', 'A tunnel platform with tracks.', ['indoor', 'city', 'underground', 'transit'], [30, 10], ['interiors'], (x, z) => [{ type: 'interior', preset: 'subway', at: [x, z], length: 30 }]);

  // ---- building types and set pieces from the city (tools/city_pieces.js): placed anywhere, about their centre
  if (gb.setpieces) {
    for (const B of gb.setpieces.TYPES) add('buildings', 'type-' + B.id, B.label, B.what, B.tags.concat(['building']), [B.size[0] + 2, B.size[1] + 2], ['streets'], (x, z) => {
      const x0 = Math.round((x - B.size[0] / 2) * 10) / 10, z0 = Math.round((z - B.size[1] / 2) * 10) / 10;
      return [Object.assign({ type: 'building', area: [x0, z0, x0 + B.size[0], z0 + B.size[1]], height: B.height }, JSON.parse(JSON.stringify(B.opts)))]
        .concat(B.escapes.map((e) => ({ type: 'fireescape', at: [x0 + e.at[0], z0 + e.at[1]], face: e.face, floors: e.floors })));
    });
    for (const P of gb.setpieces.SETS) add('setpieces', 'set-' + P.id, P.label, P.what, P.tags, P.size, [], (x, z) => P.parts.map((q) => Object.assign({}, q, { at: q.at.length === 2 ? [q.at[0] + x, q.at[1] + z] : [q.at[0] + x, q.at[1], q.at[2] + z] })));
  }
  // ---- nature, water, lights
  add('nature', 'tree', 'Tree', 'A leafy tree.', ['nature', 'park', 'town', 'forest', 'shade'], [2, 2], ['streets'], (x, z) => [{ type: 'tree', at: [x, z] }]);
  add('nature', 'grove', 'Small grove', 'Four trees in a loose cluster.', ['nature', 'forest', 'park'], [7, 7], ['streets'], (x, z) => [[-2, -1.5], [2, -2], [-1.5, 2], [2.5, 2]].map((q) => ({ type: 'tree', at: [x + q[0], z + q[1]] })));
  add('nature', 'rock', 'Boulder', 'A grey rock to climb or hide behind.', ['nature', 'cover', 'mountain', 'cave'], [1.6, 1.6], [], (x, z) => [{ type: 'box', at: [x, 0, z], size: [1.6, 1, 1.4], color: '#8a8f96' }]);
  add('water', 'pool', 'Pond', 'Water to swim in, with rims and a bed.', ['water', 'swim', 'park', 'nature'], [8, 6], [], (x, z) => [{ type: 'pool', area: [x - 4, z - 3, x + 4, z + 3], depth: 1.5 }]);
  add('water', 'river', 'River', 'Flowing water whose current pushes swimmers and boats.', ['water', 'river', 'nature', 'travel'], [6, 30], ['levelkit'], (x, z) => [{ type: 'river', area: [x - 3, z - 15, x + 3, z + 15], depth: 1.6, current: [0, 1.2] }]);
  add('lights', 'street-lamp', 'Street lamp', 'A lamp post that lights up at night.', ['light', 'city', 'town', 'night'], [1, 1], ['streets'], (x, z) => [{ type: 'lamp', at: [x, z] }]);
  add('lights', 'night-light', 'Glow', 'A warm light that glows at night (a window, a torch, a fire).', ['light', 'night', 'cosy', 'dungeon'], [1, 1], ['weather'], one({ type: 'glow', y: 2 }));
  add('lights', 'heart', 'Health heart', 'A heart that heals 25 when touched.', ['heal', 'pickup', 'arena', 'dungeon'], [1, 1], ['health'], one({ type: 'heart', extra: { amount: 25 } }));

  // ---- items (in the hand) and goods (in the pouch)
  const ITEM = { baton: ['Baton', ['melee', 'security']], crowbar: ['Crowbar', ['melee', 'tool', 'heist']], bat: ['Bat', ['melee', 'street']], pipe: ['Pipe', ['melee', 'heavy']],
    bow: ['Bow', ['ranged', 'hunt']], slingshot: ['Slingshot', ['ranged', 'small']], taser: ['Stun gun', ['ranged', 'security']], shield: ['Riot shield', ['block', 'security']],
    rope: ['Rope and hook', ['tool', 'climb', 'traversal']], flashlight: ['Flashlight', ['tool', 'light', 'dark']], phone: ['Phone', ['tool', 'city']], chain: ['Chain', ['melee', 'swing']],
    nunchucks: ['Nunchucks', ['melee', 'fast']], whip: ['Cable whip', ['melee', 'reach']] };
  for (const k of Object.keys(ITEM)) add('items', 'item-' + k, ITEM[k][0], 'Lies on the ground; pick it up to hold, swing or use it.', ITEM[k][1].concat(['item']), [1, 1], ['items'], one({ type: 'item', item: k, y: 0.3 }));
  const GOOD = { coin: ['Coins', ['money', 'collect']], gem: ['Gem', ['treasure', 'collect', 'cave']], potion: ['Potion', ['heal', 'shop']], herb: ['Herb', ['craft', 'nature', 'gather']], scrap: ['Scrap', ['craft', 'junk', 'city']] };
  for (const k of Object.keys(GOOD)) add('goods', 'good-' + k, GOOD[k][0], 'A pickup: walk over it to put it in the pouch.', GOOD[k][1].concat(['pickup']), [1, 1], ['economy'], one({ type: 'pickup', what: k, y: 0.4, extra: { n: k === 'coin' ? 3 : 1 } }));

  // ---- maps: whole layouts from the level generator (a game-file "generate" part)
  const MAP = { dungeon: ['Dungeon', 'Rooms joined by corridors; enemies and loot; the last room locked with its key; a flag at the end.', ['dungeon', 'indoor', 'fight', 'explore']],
    town: ['Town', 'Blocks of buildings on a street grid; trees, lamps and a shop on the square.', ['town', 'city', 'open', 'shop']],
    course: ['Climbing course', 'Platforms climbing into the air: gaps, ramps, moving platforms, coins and checkpoints.', ['course', 'platformer', 'sky', 'challenge']],
    arena: ['Arena', 'A ring of walls with cover and pillars, hearts, and enemies round the edge.', ['arena', 'fight', 'waves', 'combat']],
    keep: ['Castle with keys and a boss', 'A lock-and-key dungeon: rooms from 18 templates, two doors locked with keys from side rooms, a miniboss guarding the boss key, every layout proved finishable.', ['castle', 'keep', 'dungeon', 'keys', 'boss', 'locked', 'fortress']],
    maze: ['Maze', 'A walled maze carved from the middle: entrance in the south, goal in the middle, coins in the dead ends.', ['maze', 'puzzle', 'explore', 'walls']],
    island: ['Hilly island', 'A flat green, slopes to a wobbly shore, one mountain, trees and rocks, gems to find.', ['island', 'nature', 'explore', 'open', 'hills']],
    tower: ['Spiral tower climb', 'Platforms spiralling up round a tall core: some moving, some narrow, checkpoints, a flag on top.', ['tower', 'climb', 'platformer', 'vertical']],
    skycourse: ['Sky stepping stones', 'Stones in the sky that wander and turn back: moving and bouncing stones, false forks.', ['sky', 'platformer', 'course', 'challenge']],
    rooftops: ['Rooftop run', 'Roofs of different heights to cross: gaps, planks, chimneys, tanks, ladders, a bell tower at the end.', ['rooftops', 'city', 'parkour', 'night']],
    obstacle: ['Obstacle course (45 to pick from)', 'A course written as moves: runs, bridges, turns, jumps off kickers, seesaws, sweepers, side spurs, a finish.', ['course', 'platformer', 'obstacle', 'race']] };
  for (const k of Object.keys(MAP)) add('maps', 'map-' + k, MAP[k][0], MAP[k][1], MAP[k][2], [48, 48], ['levelgen'], null).game = (o) => ({ generate: Object.assign({ kind: k, seed: 1, at: [0, 0], size: 48 }, o || {}) });
  add('maps', 'map-ascii', 'Map from a character grid', 'Draw a map with letters (# wall, B building, ~ water, T tree, . floor ...) and it is built in 3D.', ['import', 'tilemap', '2d', 'any'], [40, 40], ['importer'], null).game = () => ({ note: 'kit.importMap(text) / the Import sheet' });

  // ---- weather, music, ambience (game-file parts)
  for (const w of ['clear', 'cloudy', 'rain', 'storm', 'fog', 'snow']) add('weather', 'weather-' + w, w[0].toUpperCase() + w.slice(1), 'Sky, light and falling weather.', [w, 'mood', w === 'clear' ? 'cheerful' : 'gloomy'], [0, 0], ['weather'], null).game = () => ({ weather: { kind: w } });
  add('weather', 'night', 'Night', 'Dark sky; lamps and glows light up.', ['night', 'dark', 'spooky', 'stealth'], [0, 0], ['weather'], null).game = () => ({ weather: { hour: 22 } });
  add('weather', 'day-cycle', 'Day and night cycle', 'Time passes: morning, noon, dusk, night.', ['time', 'open', 'life'], [0, 0], ['weather'], null).game = () => ({ weather: { hour: 8, dayLength: 600 } });
  const SONG = { lantern: ['Bright adventure tune', ['cheerful', 'start', 'adventure']], mystery: ['Mystery tune', ['spooky', 'mystery', 'night']], town: ['Town tune', ['town', 'cosy', 'cheerful']],
    calm: ['Calm tune', ['calm', 'nature', 'cosy']], cave: ['Cave drone', ['cave', 'dungeon', 'dark']], battle: ['Battle tune', ['fight', 'arena', 'tense']], victory: ['Victory fanfare', ['win', 'finish']] };
  for (const k of Object.keys(SONG)) add('music', 'music-' + k, SONG[k][0], 'Music written as notes and played live (no audio files).', SONG[k][1], [0, 0], ['music'], null).game = () => ({ music: { play: k } });
  for (const a of ['wind', 'water', 'city', 'cave', 'birds', 'fire']) add('ambience', 'ambience-' + a, a[0].toUpperCase() + a.slice(1) + ' sound', 'A background sound for an area.', [a, 'ambience'], [0, 0], ['music'], null).game = (o) => ({ music: { ambience: [Object.assign({ kind: a, area: [-40, -40, 40, 40] }, o || {})] } });

  // ---- brought in from the owner's other games (kits/library): props, furniture, sets, bodies, creatures
  if (gb.library && gb.library.props && gb.pieces) {
    const GROUP = { furniture: 'furniture', kitchen: 'furniture', tech: 'furniture', gym: 'furniture', display: 'furniture', decor: 'furniture',
      street: 'street', sign: 'street', vehicle: 'street', architecture: 'street', lights: 'lights', nature: 'nature', yard: 'nature', clutter: 'props' };
    for (const P of gb.library.props.list) add(GROUP[P.cat] || 'props', 'prop-' + P.id, P.label, P.cat[0].toUpperCase() + P.cat.slice(1) + ', ' + P.size[0] + ' x ' + P.size[2] + ' m, ' + P.size[1] + ' m tall.',
      P.tags.concat([P.cat]), [P.size[0], P.size[2]], ['pieces'], (x, z, o) => [{ type: 'piece', prop: P.id, at: [x, (o && o.y) || 0, z], turn: (o && o.turn) || 0 }]);
    for (const S of gb.library.props.sets) { const lay = gb.pieces.setLayout(S.id); add('rooms', 'set-' + S.id, S.label, 'A group of ' + S.items.length + ' props that go together' + (S.where ? ' (' + S.where + ')' : '') + '.', [S.where || 'home', 'set', 'dressing'], [lay.size[0] + 1, lay.size[1] + 1], ['pieces'], (x, z) => [{ type: 'pieceset', set: S.id, at: [x, 0, z] }]); }
  }
  if (gb.library && gb.library.characters) {
    const CH = gb.library.characters;
    for (const B of CH.bodies) add('bodies', 'body-' + B.id, B.label, 'A ' + B.params.height + ' m body (' + (B.movement || 'normal') + ' mover), from the library.', (B.tags || []).concat(['library']), [1, 1], ['cast'],
      one({ type: 'character', design: Object.assign({ body: B.base }, B.params, B.movement ? { movement: B.movement } : {}, B.colors ? { colors: B.colors } : {}), brain: 'idle' }));
    for (const K of CH.creatures) {
      const design = { species: K.species, size: K.size || 1 }; if (K.colors) design.colors = K.colors;
      add('creatures', 'creature-' + K.id, K.label, 'Built on the ' + K.species + ' body' + (K.fidelity === 'rough' ? ' (a rough stand-in)' : '') + '.', (K.tags || []).concat(['library']), [1.5 * (K.size || 1), 1.5 * (K.size || 1)], ['cast', 'creatures'],
        one({ type: 'character', design, brain: K.brain || 'wander' }));
      if (K.enemy) add('enemies', 'enemy-' + K.id, K.label + ' (enemy)', 'A ' + K.label.toLowerCase() + ' that ' + ({ bite: 'bites', charge: 'charges', ranged: 'shoots', melee: 'strikes' }[K.enemy.attack] || 'attacks') + '. ' + (K.enemy.health || '?') + ' health.', (K.tags || []).concat(['library', 'enemy']), [1.5, 1.5], ['enemies'],
        one({ type: 'enemy', kind: 'biter', override: Object.assign({ species: K.species, size: K.size || 1 }, K.enemy) }));
    }
  }
  // ---- floors and materials (core/materials): a patch of ground, or any block in a material
  if (gb.materials) for (const m of gb.materials.names()) {
    add('floors', 'floor-' + m, m[0].toUpperCase() + m.slice(1) + ' floor', 'A 6 x 6 m patch of ' + m + ' on the ground (any block or ramp can be ' + m + ' too: "material": "' + m + '").', [m, 'floor', 'ground', gb.materials.SURFACE[m] || 'hard'], [6, 6], ['materials'],
      (x, z, o) => [{ type: 'floor', area: [x - ((o && o.w) || 6) / 2, z - ((o && o.d) || 6) / 2, x + ((o && o.w) || 6) / 2, z + ((o && o.d) || 6) / 2], material: m }]);
  }
  // ---- characters from the owner's games (kits/library cast): their looks, extra bones and poses, without their details
  if (gb.library && gb.library.cast) {
    const designOf = (C) => {
      let d;
      if (C.kind === 'creature' || !C.brief) { d = { species: C.species || 'shiba', size: C.size || 1 }; if (C.colors) d.colors = C.colors; }
      else d = gb.kit.lookDesign && gb.kit.readBrief ? gb.kit.lookDesign(gb.kit.readBrief(Object.assign({ name: C.label }, C.brief))) : { body: 'woman' };
      if (C.extras) d.extras = C.extras;
      if (C.poses && C.poses.length) d.poses = C.poses.slice();
      return d;
    };
    for (const C of gb.library.cast.list) add('characters', 'char-' + C.id.replace(/^cast-/, ''), C.label, (C.kind === 'creature' ? 'A creature' : 'A character') + ' from your games' + (C.group ? ' (' + C.group + ')' : '') + (C.extras ? ', with ' + Object.keys(C.extras).join(', ') : '') + (C.poses && C.poses.length ? ', ' + C.poses.length + ' poses' : '') + '.',
      [C.group || 'cast', C.kind, 'library'].concat(C.extras ? Object.keys(C.extras) : []), [1.2, 1.2], ['cast'], (x, z, o) => [{ type: 'character', design: designOf(C), at: [x, (o && o.y) || 0, z], brain: (o && o.brain) || 'idle' }]);
  }
  // ---- lookups and placing
  const CATS = ['characters', 'bodies', 'creatures', 'enemies', 'people', 'rides', 'floors', 'ground', 'play', 'puzzles', 'props', 'furniture', 'rooms', 'street', 'buildings', 'setpieces', 'nature', 'water', 'lights', 'items', 'goods', 'maps', 'weather', 'music', 'ambience'];
  const ready = (e) => {   // every thing it places has its kit on (a game-file part: its kit is on)
    if (e.spec) { try { return e.spec(0, 0, {}).every((t) => !!gb.kit.thingDef(t.type)); } catch (err) { return false; } }
    return e.needs.every((m) => !!gb[m]);
  };
  const byId = (id) => E.find((e) => e.id === id) || null;
  function info(e) { return { id: e.id, cat: e.cat, label: e.label, what: e.what, tags: e.tags.slice(), size: e.size.slice(), needs: e.needs.slice(), places: !!e.spec, game: !!e.game, ready: ready(e) }; }
  function list(f) {
    f = f || {};
    const text = f.text ? String(f.text).toLowerCase() : null, tags = f.tags || (f.tag ? [f.tag] : null);
    return E.filter((e) => (!f.cat || e.cat === f.cat) && (!tags || tags.some((t) => e.tags.includes(t))) && (!text || (e.label + ' ' + e.what + ' ' + e.tags.join(' ')).toLowerCase().includes(text)) && (!f.ready || ready(e)))
      .sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat)).map(info);
  }
  function spec(id, x, z, o) {
    const e = byId(id);
    if (!e) throw new Error('catalogue: no piece "' + id + '"');
    if (!e.spec) throw new Error('catalogue: "' + id + '" is a game-file part (kit.catalogueGame)');
    return JSON.parse(JSON.stringify(e.spec(x || 0, z || 0, o || {})));
  }
  // dress an area: n pieces matching the tags, at free spots (not on anything in `avoid` or each other)
  function dress(o) {
    const a = o.area || [-20, -20, 20, 20], n = o.n || 8, avoid = (o.avoid || []).slice();
    let s = (o.seed >>> 0) || 1;
    const rand = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const pool = E.filter((e) => e.spec && ready(e) && (!o.cats || o.cats.includes(e.cat)) && (!o.tags || o.tags.some((t) => e.tags.includes(t))) && (o.living ? ['bodies', 'enemies', 'people', 'rides', 'creatures'].includes(e.cat) : !['bodies', 'enemies', 'people', 'rides', 'creatures', 'items', 'goods'].includes(e.cat)));
    if (!pool.length) return [];
    const boxOf = (t) => {   // a thing's ground footprint, roughly
      if (t.area && (!t.type || ['building', 'pool', 'river', 'interior'].includes(t.type))) return [t.area[0], t.area[1], t.area[2], t.area[3]];
      const p = t.at || t.from; if (!p) return null;
      const x = p[0], z = p.length === 2 ? p[1] : p[2], sz = t.size || [1.5, 1, 1.5], w = (sz[0] || 1.5) / 2 + 0.6, d = ((sz.length === 2 ? sz[1] : sz[2]) || 1.5) / 2 + 0.6;
      return [x - w, z - d, x + w, z + d];
    };
    const hits = (b) => avoid.some((t) => { const q = boxOf(t); return q && b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; });
    const out = [];
    for (let k = 0; k < n * 12 && out.length < n; k++) {
      const e = pool[Math.floor(rand() * pool.length)], w = e.size[0] / 2 + 0.5, d = e.size[1] / 2 + 0.5;
      const x = Math.round((a[0] + w + rand() * Math.max(0, a[2] - a[0] - 2 * w)) * 10) / 10, z = Math.round((a[1] + d + rand() * Math.max(0, a[3] - a[1] - 2 * d)) * 10) / 10;
      const b = [x - w, z - d, x + w, z + d];
      if (hits(b)) continue;
      const things = spec(e.id, x, z);
      things.forEach((t) => { t.from_catalogue = e.id; });
      avoid.push({ area: b }); out.push(...things);
    }
    return out;
  }
  return { E, CATS, list, spec, dress, byId,
    kit: {
      catalogue: (f) => list(f),
      catalogueSpec: (id, x, z, o) => spec(id, x, z, o),
      cataloguePlace: (id, x, z, o) => spec(id, x, z, o).map((t) => gb.kit.place(t, { record: true })),
      catalogueDress: (o) => dress(o || {}),
      catalogueGame: (id, o) => { const e = byId(id); return e && e.game ? e.game(o) : null; },
      catalogueCats: () => CATS.slice()
    } };
});
