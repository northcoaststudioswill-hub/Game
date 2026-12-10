/* PITCH: a game from a few sentences. A pitch is read into a plan, and the plan is built with the kits, so every game
   it makes is ordinary greybox data that the editors can change afterwards.

     plan    { title, subtitle, genre: dungeon | town | course | arena | explore, extra: [a second area], hero (words about
             the hero), foes: [{ kind: grunt | archer | brute | biter, name }], many: 0.5-2, difficulty: easy | normal | hard,
             currency, shop, talkers: [{ name, role: elder | merchant | guard | friend | stranger, lines: [...] }],
             quests: { main, second } (names), music, mood, weather, hour, dayCycle, size: small | medium | large }
     build   the level generator lays out the area(s), the enemy kit fills them, the economy adds a shop and loot,
             quests are made to fit the place (defeat, collect, buy, reach), talkers get dialogue that starts or helps
             with them, the hero gets a look from the words about them, music, ambience, weather and the hour come
             from the mood, and the menus, side panel and tips are switched on. The same pitch makes the same game
             (a seed from the words); another seed makes another take on it.

   kit.pitchPlan(text) -> plan (read on the device, no AI), kit.pitchBuild(plan, seed) -> { game, log, warnings },
   kit.pitchToGame(text, seed) -> both steps. The main page (kits/studio) can also ask Claude for the plan; the
   building is the same. */
GB.module('pitch', { needs: ['level'], uses: ['catalogue', 'levelgen', 'brief', 'looks', 'economy'] }, (gb) => {
  // a screen look (kits/post) from words: film, noir, sepia, retro, vhs, dream, trippy, comic, sunset, night
  const POST_WORDS = [['vhs', /\b(vhs|found footage|camcorder|analog horror|old tv|crt|tape)\b/], ['retro', /\b(ps1|psx|ps one|n64|32-bit|retro|lo-?fi|pixelated|old console)\b/],
    ['noir', /\b(noir|black and white|black-and-white|monochrome|b&w)\b/], ['sepia', /\b(sepia|old photo|vintage)\b/], ['trippy', /\b(trippy|psychedelic|kaleidoscope|acid)\b/],
    ['dream', /\b(dreamy|dreamlike|dream ?world|dreamscape|hazy|ethereal|surreal)\b/], ['comic', /\b(comic|comic book|cel[- ]?shaded|toon|cartoon look|ink(ed)?|graphic novel)\b/],
    ['sketch', /\b(sketch(ed|y|book)?|pencil|hand[- ]?drawn|doodle|notebook|paper world)\b/], ['glitch', /\b(glitch(y|ed|core)?|corrupted|datamosh|broken signal|simulation|hacked)\b/], ['film', /\b(cinematic|film grain|filmic|movie look|old film)\b/], ['sunset', /\bgolden hour\b/], ['night', /\b(neon|synthwave|cyberpunk|vaporwave)\b/]];
  const POST_RE = new RegExp(POST_WORDS.map((q) => q[1].source).join('|'));
  const postWord = (lower) => { for (const [k, re] of POST_WORDS) if (re.test(lower)) return k; return null; };
  const has = (t, words) => words.some((w) => new RegExp('\\b' + w + '\\b', 'i').test(t));
  const count = (t, words) => words.reduce((n, w) => n + ((t.match(new RegExp('\\b' + w + '\\b', 'gi')) || []).length), 0);
  const hashOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 99991 + 1; };
  const cap = (s) => String(s || '').replace(/\b[a-z]/g, (c) => c.toUpperCase());
  const GENRES = {
    dungeon: ['dungeon', 'dungeons', 'crawl', 'crawler', 'cave', 'caves', 'crypt', 'catacombs', 'tomb', 'roguelike', 'roguelite', 'underground', 'maze', 'labyrinth', 'mine', 'mines', 'sewer', 'sewers', 'ruins', 'deep', 'castle', 'fortress', 'keep', 'temple', 'locked', 'keys'],
    town: ['town', 'village', 'city', 'shop', 'shops', 'merchant', 'villagers', 'townsfolk', 'market', 'rpg', 'cozy', 'farm', 'neighbours', 'neighbors', 'quest giver', 'quests'],
    course: ['platformer', 'platforming', 'parkour', 'obstacle', 'obstacles', 'climb', 'climbing', 'jump', 'jumping', 'course', 'tower', 'speedrun', 'climber', 'runner', 'lanes', 'subway', 'endless'],
    arena: ['arena', 'waves', 'wave', 'survive', 'survival', 'brawler', 'brawl', 'horde', 'colosseum', 'last stand', 'gauntlet'],
    explore: ['explore', 'exploring', 'exploration', 'collect', 'collecting', 'treasure', 'hunt', 'scavenger', 'wander', 'open world', 'island']
  };
  const FOES = [
    ['beetle', ['beetle', 'beetles', 'ant', 'ants', 'mantis', 'mantises', 'roach', 'roaches', 'cockroach', 'cockroaches', 'termite', 'termites', 'hive', 'insectoid', 'insectoids']],
    ['biter', ['spider', 'spiders', 'bug', 'bugs', 'insect', 'insects', 'rat', 'rats', 'critter', 'critters', 'pest', 'pests', 'grub', 'grubs', 'bat', 'bats', 'slime', 'slimes']],
    ['archer', ['archer', 'archers', 'bandit', 'bandits', 'sniper', 'snipers', 'hunter', 'hunters', 'shooter', 'shooters', 'ranger', 'rangers']],
    ['brute', ['brute', 'brutes', 'ogre', 'ogres', 'troll', 'trolls', 'giants', 'golem', 'golems', 'knight', 'knights', 'bear', 'bears']],
    ['statue', ['statue', 'statues', 'weeping', 'mannequin', 'mannequins', 'gargoyle', 'gargoyles']],   // kits/oddfoes: frozen while watched
    ['phantom', ['phantom', 'phantoms', 'ghosts', 'spirit', 'spirits', 'wraith', 'wraiths', 'specter', 'specters', 'spectre', 'spectres', 'poltergeist', 'poltergeists']],   // blink behind her
    ['grunt', ['goblin', 'goblins', 'zombie', 'zombies', 'skeleton', 'skeletons', 'robot', 'robots', 'guard', 'guards', 'soldier', 'soldiers', 'thug', 'thugs', 'monster', 'monsters', 'enemies', 'enemy', 'orc', 'orcs', 'ghoul', 'ghouls', 'drone', 'drones']]
  ];
  const ROLES = { elder: ['elder', 'mayor', 'chief', 'king', 'queen', 'grandma', 'grandpa'], merchant: ['merchant', 'shopkeeper', 'trader', 'baker', 'smith', 'blacksmith', 'vendor'],
    guard: ['guard', 'captain', 'sheriff', 'knight'], friend: ['friend', 'buddy', 'sidekick'], stranger: ['stranger', 'wizard', 'witch', 'hermit', 'ghost', 'spirit', 'oracle'] };
  const NAMES = { elder: ['Old Marta', 'Elder Bram', 'Granny Oak', 'Mayor Pell'], merchant: ['Tilly', 'Hob the Trader', 'Mags', 'Corin'], guard: ['Captain Vey', 'Sergeant Ruck', 'Ada'],
    friend: ['Pip', 'Juno', 'Moss'], stranger: ['The Hermit', 'A Pale Stranger', 'Wren'] };
  function planFromText(text) {
    const t = String(text || '').trim(), lower = t.toLowerCase();
    const P = { text: t, title: null, subtitle: '', genre: 'explore', extra: [], hero: '', foes: [], many: 1, difficulty: 'normal', currency: 'Coins', shop: false,
      talkers: [], quests: {}, music: null, mood: 'bright', weather: 'clear', hour: 12, dayCycle: false, size: 'medium' };
    // the title: "called X", "titled X", or something in quotes
    let m = t.match(/\b(?:called|titled|named)\s+["“']?([^"”'.,!?;]{2,40})/i) || t.match(/["“]([^"”]{2,40})["”]/);
    if (m) P.title = cap(m[1].trim().split(/\s+(?:where|who|with|in|that|and|on|at|for|about|full|which)\s+/i)[0].split(/\s+/).slice(0, 4).join(' '));
    // what kind of place: the best scoring genre; a second one becomes a second area
    const scores = Object.entries(GENRES).map((q) => [q[0], count(lower, q[1])]).sort((a, b) => b[1] - a[1]);
    if (scores[0][1] > 0) P.genre = scores[0][0];
    if (scores[1][1] > 0 && ['dungeon', 'town', 'arena', 'course'].includes(scores[1][0]) && scores[1][0] !== P.genre) P.extra = [scores[1][0]];
    if (/\brooftops?\b|\btower\b|\bsky\b/.test(lower) && P.genre === 'town' && count(lower, GENRES.course) > 0) P.genre = 'course';
    const lay = (LAYOUTS[P.genre] || []).map((q) => [q[0], count(lower, q[1])]).filter((q) => q[1] > 0).sort((a, b) => b[1] - a[1])[0];
    P.layout = lay ? lay[0] : null;
    // the hero: "you play (as) a ...", "play as ...", "you are ..."
    m = t.match(/\b(?:you play(?: as)?|play as|playing as|you are|you're|as a|as an)\s+((?:a|an|the)\s+)?([^.;!?]{3,80})/i);
    if (m) P.hero = m[2].split(/,|\s+(?:who|that|and you|in a|in the|through|to|fighting|exploring|collecting|searching|looking|trying|on a|on the)\s+/i)[0].trim();
    const scan = P.hero ? lower.replace(P.hero.toLowerCase(), ' ') : lower;   // the hero's own words are not foes, people or weather
    // foes
    for (const q of FOES) for (const w of q[1]) if (has(scan, [w])) { if (!P.foes.some((f) => f.kind === q[0])) P.foes.push({ kind: q[0], name: w.replace(/s$/, '') }); break; }
    if (!P.foes.length && ['dungeon', 'arena'].includes(P.genre)) P.foes.push({ kind: 'grunt', name: 'monster' });
    if (has(lower, ['peaceful', 'no enemies', 'no combat', 'no fighting', 'relaxing', 'cozy', 'calm'])) P.foes = P.foes.filter(() => has(lower, ['enemies', 'monsters', 'fight']));
    if (has(lower, ['many', 'lots', 'hordes', 'horde', 'swarm', 'swarms', 'endless'])) P.many = 1.6;
    if (has(lower, ['few', 'a couple', 'one or two'])) P.many = 0.6;
    // weapons that fire by themselves (kits/arsenal): the survivors-style loop
    P.arsenal = /\b(survivors?[- ]?(like|style|game)?|bullet heaven|auto[- ]?(fire|firing|weapons?|attacks?|shooter)|horde survival|vampire survivors)\b/.test(lower);
    if (P.arsenal) P.many = Math.max(P.many || 1, 1.8);
    P.turf = /\b(turf( war)?s?|gangs?|crews|take over the (city|town|streets)|run the (city|town|streets)|street bosses|ladder of bosses)\b/.test(lower);
    P.boss = /\b(boss|bosses|final boss|big bad|warlord|overlord|tyrant|champion|ogre king)\b/.test(lower);   // kits/springs gives the boss weight
    P.traps = /\b(traps?|trapped|booby[- ]?traps?|spike (pits?|traps?)|deathtraps?|gauntlet|tomb|temple run)\b/.test(lower);
    P.difficulty = has(lower, ['easy', 'kids', 'gentle', 'relaxed', 'chill']) ? 'easy' : has(lower, ['hard', 'brutal', 'difficult', 'challenging', 'punishing']) ? 'hard' : 'normal';
    // how it ends: lives, a time limit, surviving
    m = lower.match(/\b(\d|one|two|three|four|five)\s+(lives|life|tries|chances)\b/);
    if (m) P.lives = { one: 1, two: 2, three: 3, four: 4, five: 5 }[m[1]] || +m[1];
    else if (/\blives\b|\bone[- ]hit\b|\bpermadeath\b/.test(lower)) P.lives = /\bone[- ]hit\b|\bpermadeath\b/.test(lower) ? 1 : 3;
    m = lower.match(/\b(\d+)\s*(minutes?|mins?|seconds?|secs?)\b/);
    if (m && /\b(timed|timer|clock|time limit|before time|in under|within|survive|countdown|race against|minutes? to|seconds? to)\b/.test(lower)) P.timer = +m[1] * (/^s/.test(m[2]) ? 1 : 60);
    else if (/\b(timed|against the clock|time limit|countdown|race against time)\b/.test(lower)) P.timer = 180;
    if (/\bsurviv(e|al)\b/.test(lower) && P.timer) P.survive = true;
    // the world's dressing and joins (kits/dressing, links, travel, worldmap, flow)
    const ww = (re) => re.test(lower);
    P.world = { gardens: ww(/\b(gardens?|flower ?beds?|allotments?|greenhouse)\b/), farm: ww(/\b(farms?|farmland|farmer|ranch|crops|harvest|orchards?|barns?|fields of)\b/),
      market: ww(/\b(markets?|marketplace|bazaar|stalls?|trading post|fair)\b/), camp: ww(/\b(camp|campsite|camping|campfires?|tents?|bonfire)\b/),
      map: ww(/\b(fog of war|uncharted|unexplored|unknown lands?|chart(ing)? the|map it|discover the map)\b/), pads: ww(/\b(launch|jump|bounce|boost)\s*-?pads?\b|\bcatapults?\b|\bgeysers?\b|\blaunchers?\b/),
      portals: ww(/\b(portals?|teleporters?|warp ?gates?|gateways?)\b/), signs: ww(/\b(signposts?|fast travel|waypoints?|landmarks?)\b/),
      cook: ww(/\b(cook|cooks|cooking|recipes?|kitchen|meals?|bake|baking|stew|soup|pies?)\b/), herbs: ww(/\b(herbs?|herbal|herbalist|herb garden|apothecary)\b/),
      errands: ww(/\b(errands?|favou?rs?|odd jobs|chores|side ?quests?|help(ing)? (the |out the )?(villagers|townsfolk|locals|people|neighbou?rs|folk))\b/) };
    // money and a shop
    const cur = lower.match(/\b(gold|gems|crystals|credits|coins|bottlecaps|caps|shells|scrap|bucks|petals)\b/);
    if (cur) P.currency = cap(cur[1]);
    P.shop = P.genre === 'town' || has(lower, ['shop', 'buy', 'merchant', 'store', 'upgrade', 'upgrades', 'trade', 'trader']);
    // a creature that follows the hero (content/dog: follows, swims, fetches, tricks, can be petted)
    const pet = lower.match(/\b(dog|puppy|pup|doggo|hound|wolf|fox|cat|kitten|rat|mouse|snake|spider|bird|eagle|hawk|owl|falcon|pet|companion|critter|creature (?:friend|buddy|companion|pal)|animal (?:friend|companion))\b/);
    if (pet && (/\b(pet|companion|sidekick|buddy|friend|pal|follows?|following|tags? along|loyal|my|your|with a|has a|have a)\b/.test(lower) || /\b(pet|companion)\b/.test(pet[1]))) {
      const w = pet[1], SP = { dog: 'shiba', puppy: 'shiba', pup: 'shiba', doggo: 'shiba', hound: 'shiba', wolf: 'shiba', fox: 'shiba', cat: 'shiba', kitten: 'shiba', rat: 'rat', mouse: 'rat', snake: 'snake', spider: 'spider', bird: 'eagle', eagle: 'eagle', hawk: 'eagle', owl: 'eagle', falcon: 'eagle' };
      const kind = SP[w] || 'shiba', size = { wolf: 1.4, fox: 0.9, cat: 0.7, kitten: 0.55, puppy: 0.7, pup: 0.7, mouse: 0.7, owl: 0.7, spider: 0.6 }[w] || 1;
      P.companion = { species: kind, size, word: /\b(pet|companion|critter|creature|animal)\b/.test(w) ? 'companion' : w };
    }
    // people to talk to
    for (const [role, words] of Object.entries(ROLES)) if (has(scan, words)) P.talkers.push({ role });
    if (P.companion) P.talkers = P.talkers.filter((q) => q.role !== 'friend' || /\b(friend|sidekick)\b/.test(lower.replace(/\b(creature|animal) (friend|companion|buddy|pal)\b/g, '')));
    if (P.genre === 'town' && !P.talkers.length) P.talkers.push({ role: 'elder' }, { role: 'merchant' });
    if (P.genre === 'town' && P.talkers.length === 1) P.talkers.push({ role: P.talkers[0].role === 'merchant' ? 'elder' : 'merchant' });
    // the mood: music, weather, the hour
    P.mood = has(lower, ['spooky', 'creepy', 'haunted', 'dark', 'horror', 'eerie', 'grim', 'mysterious', 'mystery']) ? 'dark'
      : has(lower, ['cozy', 'calm', 'peaceful', 'relaxing', 'gentle', 'chill', 'quiet']) ? 'calm'
      : has(lower, ['epic', 'intense', 'action', 'fast', 'frantic', 'heroic']) ? 'epic' : 'bright';
    P.music = { dark: P.genre === 'dungeon' ? 'cave' : 'mystery', calm: 'calm', epic: 'battle', bright: P.genre === 'dungeon' ? 'cave' : P.genre === 'course' ? 'lantern' : 'town' }[P.mood];
    P.weather = has(scan, ['storm', 'stormy', 'thunder', 'lightning']) ? 'storm' : has(lower, ['rain', 'rainy', 'raining', 'wet']) ? 'rain' : has(lower, ['snow', 'snowy', 'winter', 'frozen', 'icy']) ? 'snow'
      : has(lower, ['fog', 'foggy', 'mist', 'misty']) ? 'fog' : has(lower, ['cloudy', 'overcast']) ? 'cloudy' : 'clear';
    P.hour = has(lower, ['midnight', 'night', 'nighttime', 'moonlit', 'moon']) ? 22 : has(lower, ['evening', 'sunset', 'dusk', 'twilight']) ? 19 : has(lower, ['dawn', 'sunrise', 'morning']) ? 7 : 12;
    P.dayCycle = /day\s*(and|\/|-|&)\s*night|time of day|day cycle/.test(lower);
    if (P.mood === 'dark' && P.hour === 12 && !P.dayCycle) P.hour = 20;   // a dark pitch with no time words: dusk light, not noon
    const MAT = { wooden: 'planks', wood: 'planks', plank: 'planks', planks: 'planks', stone: 'stone', brick: 'brick', cobble: 'cobble', cobblestone: 'cobble', grass: 'grass', grassy: 'grass', sand: 'sand', sandy: 'sand',
      snowy: 'snow', ice: 'ice', icy: 'ice', metal: 'metal', steel: 'metal', tiled: 'tiles', tile: 'tiles', carpet: 'carpet', carpeted: 'carpet', hedge: 'hedge', dirt: 'dirt', muddy: 'dirt', concrete: 'concrete', asphalt: 'asphalt', lava: 'lava', marble: 'tiles' };
    const firstMat = (re) => { for (const m of lower.matchAll(re)) if (MAT[m[1]]) return MAT[m[1]]; return null; };
    P.wallMat = firstMat(/\b([a-z]+)\s+(?:walls?|castle|tower|maze|buildings?|blocks?)\b/g); P.floorMat = firstMat(/\b([a-z]+)\s+(?:floors?|ground|paths?|streets?)\b/g);
    P.look = /\b(grey ?box style|greybox look|plain grey|untextured|no textures|blockout|whitebox)\b/.test(lower) ? 'grey' : 'textured';
    if (P.look !== 'grey' && /\b(toys?|toybox|figurines?|porcelain|ceramic|glazed|enamel|diorama|tabletop|ornaments?|dollhouse)\b/.test(lower)) {   // kits/glaze
      P.look = 'glazed'; P.glaze = /\b(beach|coast|seaside|island|harbou?r)\b/.test(lower) ? 'coast' : /\b(forest|woods|jungle)\b/.test(lower) ? 'forest' : /\b(ruins?|ancient|temple)\b/.test(lower) ? 'ruins' : /\b(home|house|dollhouse|cozy|cosy)\b/.test(lower) ? 'home' : 'town';
    }
    P.area = areaWords(lower, P.genre);
    if (P.world.errands && P.area) P.area.people = Math.max(P.area.people === undefined ? 0.5 : P.area.people, 0.8);   // more villagers to help
    // villages keep time: a day and night clock unless the words say otherwise
    P.alwaysDay = /\b(always day|no night|endless (day|summer)|never night)\b/.test(lower);
    P.post = postWord(lower);
    P.haze = /\b(mist|misty|haze|hazy|marsh(es|land)?|swamps?|bogs?|moors?|valley|misty valley|morning fog|fen)\b/.test(lower);   // kits/haze
    if (!P.haze && /\b(clouds?|cloudy heights|above the clouds|sky ?high)\b/.test(lower) && P.genre === 'course') P.haze = { color: '#f2f5fa', density: 14, height: 1.6, base: 0 };   // a sea of cloud under the course
    P.canyon = /\b(canyons?|mesas?|buttes?|badlands|red rocks?|desert rocks?|rock towers|hoodoos?|gorge|ravine|monument valley)\b/.test(lower) ? (/\bred\b/.test(lower) ? 'red' : /\b(dusk|sunset|evening)\b/.test(lower) ? 'dusk' : /\b(pale|white|chalk)\b/.test(lower) ? 'pale' : 'desert') : false;   // kits/strata
    P.shafts = /\b(god ?rays|sun ?beams?|sun ?shafts|light shafts|shafts of light|rays of light|crepuscular|cathedral|jungle|rainforest|temple ruins|sunlit forest|dappled)\b/.test(lower);   // kits/post shafts
    P.god = /\b(gods?|goddess|deity|deities|divine|pray(ers?|ing)?|altars?|faith|old ones?|offerings?|heaven sent|smite|wrath of)\b/.test(lower) ? (/\b(war|battle|warrior|blood)\b/.test(lower) ? 'war' : /\b(nature|forest|wild|beasts?|animals?)\b/.test(lower) ? 'wild' : /\b(gold|coin|merchant|wealth|greed)\b/.test(lower) ? 'coin' : 'random') : false;   // kits/devotion
    P.tactics = /\b(turn[- ]based|tactics|tactical|turns?[- ]based combat|party battles?|party fights?|jrpg|strategy rpg|grid battles?|take turns)\b/.test(lower);   // kits/tactics
    P.toon = /\b(anime|cartoon(y|ish)?|cel[- ]?shaded|toon|toony|manga|comic[- ]book|saturday morning)\b/.test(lower);   // kits/toon
    P.psx = /\b(ps1|psx|ps one|n64|32-bit|old console)\b/.test(lower);   // kits/psx: the vertex wobble too
    if (P.alwaysDay) P.dayCycle = false;
    else if (!P.dayCycle && P.area && P.area.style === 'village' && P.area.people !== 0) P.dayCycle = true;
    P.size = has(lower, ['tiny', 'small', 'short', 'little', 'quick']) ? 'small' : has(lower, ['big', 'huge', 'large', 'long', 'vast', 'sprawling']) ? 'large' : 'medium';
    if (!P.title) P.title = autoTitle(P, lower);
    P.subtitle = ((t.match(/^[^.!?]*[.!?]?/) || [''])[0] || '').trim().slice(0, 90);   // the first sentence
    return P;
  }
  // the area generator's sliders from the words (towns and open places are built by kits/areagen)
  function areaWords(lower, genre) {
    const A = genre === 'explore' ? { density: 0.2, trees: 0.7, pathMat: 'dirt', open: 3, hills: 0.6, water: 0.3 } : {};
    const w = (re) => re.test(lower);
    if (w(/\b(city|downtown|urban|metropolis|cityscape)\b/)) Object.assign(A, { floors: 8, density: 0.85, pathMat: 'asphalt', width: 7, trees: 0.15 });
    if (w(/\b(suburbs?|suburban|neighbou?rhood|cul-de-sac)\b/)) Object.assign(A, { floors: 2, density: 0.7, pathMat: 'asphalt', trees: 0.45 });
    if (w(/\b(village|hamlet|countryside|rural|farm|farms|farmland)\b/)) Object.assign(A, { floors: 2, density: 0.5, pathMat: w(/\bvillage|hamlet\b/) ? 'cobble' : 'dirt', trees: 0.6 });
    if (w(/\b(forest|woods|woodland|jungle|grove)\b/)) Object.assign(A, { trees: 1, density: 0.15, pathMat: 'dirt', open: 2 });
    if (w(/\b(beach|desert|dunes|seaside)\b/)) Object.assign(A, { pathMat: 'sand', trees: 0.1 });
    if (w(/\b(canyons?|mesas?|buttes?|red rocks?|hoodoos?)\b/)) Object.assign(A, { pathMat: 'sand', trees: 0.05 });
    // what grows there (kits/nature) and what the houses are like (kits/houses)
    const B = [[/\b(snow|snowy|winter|frozen|icy|arctic|tundra|christmas)\b/, 'snow'], [/\b(pines?|pine forest|taiga|conifers?|evergreens?)\b/, 'pine'], [/\b(desert|dunes|cactus|cacti|wasteland|arid|canyons?|mesas?|buttes?|red rocks?|hoodoos?|monument valley)\b/, 'desert'],
      [/\b(beach|seaside|tropical|palms?|island|coast|coastal|shore)\b/, 'beach'], [/\b(swamps?|marsh|marshes|bog|bayou|wetlands?)\b/, 'swamp'], [/\b(meadows?|fields?|flowers?|prairie)\b/, 'meadow'],
      [/\b(rocky|quarry|badlands|crags?|mountains?|mountainous|alpine)\b/, 'rocky'], [/\b(forest|woods|woodland|jungle|grove|trees)\b/, 'forest']];
    for (const q of B) if (w(q[0])) { A.biome = q[1]; break; }
    if (!A.biome && genre === 'explore') A.biome = 'forest';
    if (genre === 'explore') A.style = 'village';   // cabins and cottages out in the country, not grey blocks
    if (w(/\b(village|hamlet|countryside|rural|farm|farms|farmland|cottages?|houses|homes|town|cozy|cosy|suburbs?|suburban|neighbou?rhood)\b/) && !w(/\b(city|downtown|urban|metropolis|skyscrapers?|high-?rises?)\b/)) A.style = 'village';
    if (w(/\b(dense|crowded|busy|packed|bustling)\b/)) A.density = 0.95;
    if (w(/\b(sparse|empty|abandoned|deserted|spread out)\b/)) A.density = 0.3;
    if (w(/\b(bustling|busy|lively|crowded|townsfolk|villagers|people|locals)\b/)) A.people = 1;
    if (w(/\b(empty|abandoned|deserted|ghost town|lonely|quiet)\b/)) A.people = 0;
    if (w(/\b(winding|twisty|twisting|curvy|curving|meandering)\b/)) A.wiggle = 0.9;
    if (w(/\b(straight|grid)\s+(roads?|streets?|paths?)\b|\bgrid\b/)) A.wiggle = 0.05;
    if (w(/\b(many|lots of|maze of|network of)\s+(roads|streets|paths|alleys)\b/)) A.paths = 6;
    if (w(/\b(one|a single|single)\s+(road|street|path)\b/)) A.paths = 1;
    if (w(/\b(wide|broad)\s+(roads|streets|paths)\b|\bavenues?\b|\bboulevards?\b/)) A.width = 8;
    if (w(/\b(narrow)\s+(roads|streets|paths)\b|\balleys?\b|\blanes?\b/)) A.width = 2.5;
    if (w(/\b(skyscrapers?|high-?rises?|tall buildings|tower blocks)\b/)) A.floors = 10;
    if (w(/\b(parks?|plazas?|squares?|gardens?|courtyards?)\b/)) A.open = 4;
    if (w(/\b(enter|go into|go inside|walk into|step into|visit|explore)\s+(the\s+)?(houses?|homes?|cottages?|buildings?|cabins?)\b|\b(houses?|homes?|cottages?|buildings?)\s+(you|she|he|they)\s+can\s+(enter|go (in|into|inside)|walk into)\b|\bindoors\b|\binteriors?\b/)) A.inside = true;
    if (w(/\b(fenced|fences?|picket|hedges?|hedgerows?|walled gardens?)\b/)) A.fences = 0.9;
    // the land under it (kits/terrain)
    if (w(/\b(hills?|hilly|rolling|valleys?|highlands?|slopes?)\b/)) A.hills = Math.max(A.hills || 0, 0.7);
    if (w(/\b(mountains?|mountainous|peaks?|alpine)\b/)) Object.assign(A, { hills: 1, cliffs: Math.max(A.cliffs || 0, 0.3) });
    if (w(/\b(cliffs?|canyons?|mesas?|gorges?|ravines?|ledges)\b/)) Object.assign(A, { hills: Math.max(A.hills || 0, 0.65), cliffs: 0.7 });
    if (w(/\b(lakes?|ponds?|rivers?|streams?|coast|coastal|shore|lagoon|swim|swimming|islands?)\b/)) Object.assign(A, { water: 0.5, hills: Math.max(A.hills || 0, 0.4) });
    if (w(/\b(flat|plains?|prairie|steppe)\b/) && !w(/\b(hills?|hilly|mountains?)\b/)) Object.assign(A, { hills: 0, cliffs: 0 });
    const pm = lower.match(/\b(cobble|cobbled|cobblestone|dirt|muddy|asphalt|tarmac|wooden|plank|sand|sandy|stone)\s+(roads?|streets?|paths?|lanes?|trails?)\b/);
    if (pm) A.pathMat = { cobbled: 'cobble', cobblestone: 'cobble', muddy: 'dirt', tarmac: 'asphalt', wooden: 'planks', plank: 'planks', sandy: 'sand' }[pm[1]] || pm[1];
    return A;
  }
  function autoTitle(P, lower) {
    const place = { dungeon: ['Depths', 'Deep', 'Catacombs', 'Hollow', 'Burrows'], town: ['Hollow', 'Crossing', 'Market', 'Vale', 'Harbour'], course: ['Climb', 'Ascent', 'Spire', 'Leap'],
      arena: ['Pit', 'Arena', 'Ring', 'Gauntlet'], explore: ['Wilds', 'Isle', 'Reach', 'Fields'] }[P.genre];
    const adj = { dark: ['Gloom', 'Ashen', 'Hollow', 'Whispering'], calm: ['Mossy', 'Quiet', 'Sunny', 'Honey'], epic: ['Iron', 'Thunder', 'Blazing', 'Crimson'], bright: ['Bright', 'Copper', 'Lantern', 'Clover'] }[P.mood];
    const h = hashOf(lower || 'x');
    const foe = P.foes[0] && P.foes[0].name && P.foes[0].name !== 'monster' ? cap(P.foes[0].name) + ' ' : '';
    return (h % 3 === 0 && foe ? foe : adj[h % adj.length] + ' ') + place[(h >> 3) % place.length];
  }
  // ---- building: the plan into a game file, with the tools
  const KIND = { dungeon: 'dungeon', town: 'area', course: 'course', arena: 'arena', explore: 'area' };
  const SIZE = { small: 0.7, medium: 1, large: 1.4 };
  const BASE = { dungeon: 48, town: 72, course: 40, arena: 30, maze: 50, keep: 90, island: 56, tower: 30, skycourse: 40, rooftops: 60, obstacle: 60, area: 80, lanes: 60 };
  // a layout within the genre, from the words (the map kinds in kits/mapkinds)
  const LAYOUTS = { dungeon: [['maze', ['maze', 'labyrinth']], ['keep', ['keys', 'key', 'locked', 'boss', 'castle', 'keep', 'fortress', 'temple', 'zelda']]],
    course: [['lanes', ['runner', 'lanes', 'lane', 'subway', 'dash', 'chase', 'endless']], ['tower', ['tower', 'spiral', 'beanstalk']], ['rooftops', ['rooftop', 'rooftops', 'roofs', 'roof']], ['skycourse', ['sky', 'clouds', 'floating', 'heaven']], ['obstacle', ['obstacle', 'obstacles', 'race', 'racing', 'gauntlet', 'ninja']]],
    explore: [['island', ['island', 'hills', 'hill', 'mountain', 'mountains', 'shore', 'beach']]] };
  const LANE_THEMES = [['farm', /farm|barn|field|corn|country/], ['station', /gas|station|road|highway|city|street|car/], ['sewer', /sewer|tunnel|drain|underground/],
    ['hall', /hall|parade|palace|party|festival/], ['dome', /dome|scaffold|construction|stadium/], ['pipes', /pipe|organ|music|concert/], ['data', /data|cyber|computer|neon|digital|server/]];
  const laneTheme = (text) => { const q = LANE_THEMES.find((x) => x[1].test(text.toLowerCase())); return q ? q[0] : undefined; };
  function build(plan, seed) {
    const P = Object.assign(planFromText(''), plan || {});
    seed = seed || hashOf(JSON.stringify([P.text || '', P.title, P.genre]));
    const LG = gb.levelgen, log = [], warnings = [];
    const add = (tool, did) => log.push({ tool, did });
    if (!LG) throw new Error('pitch: the level generator is off');
    let rnd = seed; const rand = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
    const pick = (a) => a[Math.floor(rand() * a.length)];
    const things = [];
    // a free spot on open ground: not inside a building, a block or a wall the generator made
    const blocked = (x, z) => things.some((q) => {
      if ((q.type === 'house' || q.type === 'fence' || q.type === 'garden' || q.type === 'square' || q.type === 'pool') && q.area) return x > q.area[0] - 1 && x < q.area[2] + 1 && z > q.area[1] - 1 && z < q.area[3] + 1;   // yards, gardens and houses: nothing inside a fence
      if (q.type === 'building' && q.area) return x > q.area[0] - 1.2 && x < q.area[2] + 1.2 && z > q.area[1] - 1.2 && z < q.area[3] + 1.2;
      if ((q.type === 'box' || q.type === 'shop' || q.type === 'workbench') && q.at) { const sz = q.size || [2.5, 1, 2.5]; return Math.abs(x - q.at[0]) < sz[0] / 2 + 1 && Math.abs(z - q.at[2]) < sz[2] / 2 + 1 && (q.at[1] || 0) < 1.5; }
      return false;
    });
    const spotNear = (cx, cz, r) => { for (let i = 0; i < 60; i++) { const x = Math.round(cx + (rand() - 0.5) * 2 * r), z = Math.round(cz + (rand() - 0.5) * 2 * r); if (!blocked(x, z)) return [x, 0, z]; } return [Math.round(cx), 0, Math.round(cz)]; };
    // the place: the main area, and a second one beside it
    const areas = [];
    const mk = (genre, at) => {
      const kind = (genre === P.genre && P.layout && gb.kit.levelKinds && gb.kit.levelKinds().includes(P.layout)) ? P.layout : KIND[genre], size = Math.round(BASE[kind] * SIZE[P.size] * (genre === 'explore' && kind === 'town' ? 0.8 : 1));
      const out = LG.levelSpecs(kind, Object.assign(kind === 'area' ? Object.assign({}, genre === 'explore' && genre !== P.genre ? areaWords('', 'explore') : P.area || {}) : {}, { seed, at, size }, kind === 'lanes' ? { runner: true, theme: laneTheme(P.text || '') } : {}));
      areas.push({ genre, out });
      things.push(...out.specs.map((s) => { const c = Object.assign({}, s); delete c.gen; return c; }));
      const NICE = { keep: 'A lock-and-key dungeon', maze: 'A maze', island: 'A hilly island', tower: 'A spiral tower climb', skycourse: 'Stepping stones in the sky', rooftops: 'A rooftop run', lanes: 'A three-lane run (she runs by herself; left and right change lanes)', obstacle: 'An obstacle course' + (out.label ? ' (' + out.label.toLowerCase() + ')' : '') };
      if (kind === 'area' && out.stats) { const st = out.stats; add('Area generator', (genre === 'explore' ? 'Open country' : 'A town') + ' of ' + st.paths + ' paths, ' + st.buildings + ' buildings, ' + st.open + ' open areas, ' + st.trees + ' trees (seed ' + seed + ')'); return out; }
      add('Level generator', (NICE[kind] || (genre === 'explore' ? 'An open area' : (kind === 'arena' ? 'An ' : 'A ') + kind)) + ' (seed ' + seed + ')' + (out.rooms ? ', ' + out.rooms + ' rooms' : out.blocks ? ', ' + out.blocks + ' blocks' : ''));
      return out;
    };
    const main = mk(P.genre, [0, 0]);
    if (P.extra[0]) { const x = (main.extent[2] - main.extent[0]) / 2 + BASE[KIND[P.extra[0]]] * SIZE[P.size] / 2 + 16; mk(P.extra[0], [x, 0]); }
    // an island grows its biome too (the area generator does its own)
    if (gb.kit.biomes && P.layout === 'island' && main.extent) { const e = main.extent, bi = (P.area && P.area.biome && P.area.biome !== 'forest') ? P.area.biome : 'beach'; things.push({ type: 'scatter', biome: bi, area: [e[0], e[1], e[2], e[3]], seed, density: 0.8 }); for (const q of things) if (q.type === 'tree') { q.type = 'plant'; q.kind = { beach: 'palm', snow: 'snowpine', desert: 'cactus', pine: 'pine', swamp: 'dead' }[bi] || 'oak'; } add('Nature', 'A ' + bi + ' biome: trees, rocks and plants'); }
    else if (P.area && P.area.biome && P.area.biome !== 'none' && things.some((q) => q.type === 'scatter')) add('Nature', 'A ' + P.area.biome + ' biome: trees, rocks and plants' + (P.area.style === 'village' ? ', village houses' : ''));
    // explore: treasure to find
    if (P.genre === 'explore' && P.layout !== 'island') {
      for (let i = 0; i < 12; i++) { const a = rand() * 6.283, r = 6 + rand() * 22; things.push({ type: 'pickup', what: 'gem', at: spotNear(Math.cos(a) * r, Math.sin(a) * r, 2) }); }
      add('Pickups', '12 gems hidden around');
    }
    // the foes: the right kinds, as many as the pitch asks
    let foes = things.filter((s) => s.type === 'enemy');
    const kinds = P.foes.length ? P.foes : [];
    if (!kinds.length) { for (const f of foes) things.splice(things.indexOf(f), 1); foes = []; }
    else {
      foes.forEach((f, i) => { f.kind = kinds[i % kinds.length].kind; });
      const want = Math.round(foes.length * P.many * { easy: 0.7, normal: 1, hard: 1.3 }[P.difficulty]);
      while (foes.length > Math.max(1, want)) things.splice(things.indexOf(foes.pop()), 1);
      for (let i = 0; foes.length < want && i < 30; i++) { const f = foes[i % foes.length], c = Object.assign({}, f, { at: [f.at[0] + 1.4, f.at[1], f.at[2] + 1.1] }); things.push(c); foes.push(c); }
      if (!foes.length && P.genre !== 'course') {   // a town or course with foes asked for: a few at the edges
        const ex = main.extent;
        for (let i = 0; i < Math.round(4 * P.many); i++) { const s = { type: 'enemy', kind: kinds[i % kinds.length].kind, at: [Math.round(ex[0] + 4 + rand() * (ex[2] - ex[0] - 8)), 0, Math.round(ex[3] - 6)] }; things.push(s); foes.push(s); }
      }
      add('Enemies', foes.length + ' (' + kinds.map((k) => k.name + 's as ' + k.kind + 's').join(', ') + ')');
      if (!P.turf && (P.boss || (P.genre === 'dungeon' && foes.length >= 4))) {   // one big one at the far end, sprung (kits/springs)
        const fl = things.find((q) => q.type === 'flag'), st = main.start, far = foes.reduce((b, f) => (Math.hypot(f.at[0] - st[0], f.at[2] - st[2]) > Math.hypot(b.at[0] - st[0], b.at[2] - st[2]) ? f : b), foes[0]);
        const at = fl ? [fl.at[0] + 2.5, fl.at[1] || 0, (fl.at.length === 2 ? fl.at[1] : fl.at[2]) + 1.5] : far ? [far.at[0], far.at[1], far.at[2]] : [st[0], 0, st[2] + 14];
        if (fl && fl.at.length === 2) at[1] = 0;
        const b = { type: 'enemy', kind: 'brute', boss: true, name: 'Boss', at, override: { health: { easy: 120, normal: 160, hard: 220 }[P.difficulty], height: 2.5, build: 1.7, damage: 28, speed: 0.75 } };
        for (let k = Math.round(foes.length * 0.3); k > 0 && foes.length > 6; k--) things.splice(things.indexOf(foes.pop()), 1);   // the boss is the big fight: fewer of the rest
        things.push(b); foes.push(b);
        add('Boss', 'a big one guards the end: heavy, swaying, glowing fists before it strikes');
      }
    }
    // money, a shop, loot
    const economy = { currency: P.currency, start: { easy: 20, normal: 0, hard: 0 }[P.difficulty] };
    let shop = things.find((s) => s.type === 'shop');
    if (P.shop && !shop) { const st = main.start; shop = { type: 'shop', at: [st[0] + 6, st[1], st[2] + 2], yaw: -1.5708, name: 'Trader', sells: ['potion', 'bat'] }; things.push(shop); }
    if (shop) {   // nothing to pick up under the counter: move pickups and hearts out from the booth (it is put down after them)
      const sx = shop.at[0], sz = shop.at[shop.at.length === 2 ? 1 : 2];
      for (const q of things) if ((q.type === 'pickup' || q.type === 'heart') && q.at) { const zi = q.at.length === 2 ? 1 : 2, dx = q.at[0] - sx, dz = q.at[zi] - sz, d = Math.hypot(dx, dz);
        if (d < 1.8) { const ux = d > 0.05 ? dx / d : 1, uz = d > 0.05 ? dz / d : 0; q.at[0] = Math.round((sx + ux * 2.4) * 10) / 10; q.at[zi] = Math.round((sz + uz * 2.4) * 10) / 10; } }
    }
    if (shop) { shop.sells = shop.sells || ['potion', 'bat', 'gem']; add('Economy', 'a shop (' + shop.sells.join(', ') + '), ' + P.currency.toLowerCase() + ' as money'); }
    // dressing from the catalogue: pieces that suit the place, at free spots, kept off the start
    const DRESS = { town: ['park', 'square', 'seat', 'street'], explore: ['nature', 'forest'], arena: ['cover'] }[P.genre];
    if (DRESS && gb.catalogue && !P.layout) {
      const ex = main.extent, st = main.start, inset = P.genre === 'arena' ? 6 : 3;
      const dressed = gb.catalogue.dress({ area: [ex[0] + inset, ex[1] + inset, ex[2] - inset, ex[3] - inset], tags: DRESS, n: P.genre === 'town' ? 8 : 6, seed,
        avoid: things.concat([{ area: [st[0] - 5, st[2] - 5, st[0] + 5, st[2] + 5] }]) });
      if (dressed.length) {
        things.push(...dressed);
        const names = [...new Set(dressed.map((s) => s.from_catalogue))].map((id) => gb.catalogue.byId(id).label.toLowerCase());
        add('Catalogue', dressed.length + ' pieces: ' + names.slice(0, 5).join(', ') + (names.length > 5 ? ' ...' : ''));
      }
    }
    const coinsHere = () => things.filter((s) => s.type === 'pickup' && (s.what || 'coin') === 'coin').reduce((n, s) => n + (s.n || 1), 0);
    // quests that fit the place
    const quests = [], qn = P.quests || {};
    const flag = things.find((s) => s.type === 'flag');
    const mainId = 'main', second = areas[1];
    if (P.genre === 'dungeon') {
      const goals = [];
      if (foes.length) goals.push({ defeat: 'any', n: Math.max(1, Math.min(foes.length, Math.round(foes.length * 0.6))) });
      if (flag) goals.push({ reach: flag.at, radius: 2.5, text: 'Find the way out' });
      quests.push({ id: mainId, title: qn.main || 'Into the deep', goals, reward: { money: 25 } });
    } else if (P.genre === 'town' || P.genre === 'explore') {
      if (P.genre === 'explore') quests.push({ id: mainId, title: qn.main || 'Treasure hunt', goals: [{ collect: 'gem', n: 8 }], reward: { money: 30 } });
      else {
        for (let i = 0; i < 6; i++) things.push({ type: 'pickup', what: 'coin', at: spotNear(main.start[0], main.start[2], 20), n: 3 });
        quests.push({ id: mainId, title: qn.main || 'Settling in', goals: [{ collect: 'coin', n: 12 }].concat(shop ? [{ buy: 'potion' }] : []), reward: { money: 15 } });
      }
      if (foes.length) quests.push({ id: 'pests', title: qn.second || (P.genre === 'explore' ? 'Trouble in the wilds' : 'Trouble at the edge of town'), after: mainId, goals: [{ defeat: 'any', n: Math.min(foes.length, 4) }], reward: { money: 30 } });
    } else if (P.genre === 'course') {
      quests.push({ id: mainId, title: qn.main || (P.layout === 'lanes' ? 'Reach the finish' : 'Reach the top'), goals: [{ reach: flag ? flag.at : main.start, radius: 2.5 }], reward: { money: 20 } });
      const c = coinsHere(); if (c >= 5) quests.push({ id: 'coins', title: 'Shiny things', goals: [{ collect: 'coin', n: Math.min(c, 10) }] });
    } else if (P.genre === 'arena') {
      quests.push({ id: mainId, title: qn.main || 'Last one standing', goals: [{ defeat: 'any', n: foes.length || 1 }], reward: { money: 40 } });
    }
    if (P.turf && quests.length) {   // a turf war is about the turfs (kits/ladder): its quest comes straight after the first
      const rungs = P.difficulty === 'hard' ? 6 : 4;
      quests.splice(1, 0, { id: 'turfs', title: qn.second || 'Take the city', after: mainId, goals: [{ event: 'turfTaken', n: rungs, text: 'Take the turfs' }, { event: 'ladderDone', text: 'Beat every boss at once' }], reward: { money: 60 } });
    }
    if (second) {
      const tgt = second.out.start;
      quests.push({ id: 'beyond', title: qn.second && !quests.some((q) => q.title === qn.second) ? qn.second : 'What lies beyond', after: mainId, goals: [{ reach: [tgt[0], tgt[1], tgt[2]], radius: 4, text: 'Go to the ' + (second.genre === 'dungeon' ? 'dungeon' : second.genre) }] });
    }
    // a side quest from the merchant: herbs to find
    const talkers = (P.talkers || []).slice(0, 4);
    if (talkers.some((q) => q.role === 'merchant')) {
      for (let i = 0; i < 3; i++) things.push({ type: 'pickup', what: 'herb', at: spotNear(main.start[0], main.start[2], 18) });
      quests.push({ id: 'herbs', title: 'Herbs for the merchant', auto: false, goals: [{ collect: 'herb', n: 3 }], reward: { money: 20, goods: { potion: 1 } } });
    }
    add('Quests', quests.map((q) => q.title).join(' · '));
    // how it ends (kits/flow): the main line of quests done wins; lives and a clock when the words ask
    const flow = {};
    if (quests.length) { let end = mainId; for (let k = 0; k < 6; k++) { const nx = quests.find((q) => q.after === end && q.auto !== false); if (!nx) break; end = nx.id; } flow.win = 'quest:' + end; }
    if (P.lives) flow.lives = P.lives;
    if (P.timer) { flow.timer = P.timer; if (P.survive) { flow.survive = true; flow.win = 'none'; } }
    const useFlow = quests.length > 0 || P.timer;
    if (useFlow) add('How it ends', [flow.win && flow.win !== 'none' ? 'a win card when "' + (quests.find((q) => 'quest:' + q.id === flow.win) || quests[0]).title + '" is done' : null, P.lives ? P.lives + (P.lives === 1 ? ' life' : ' lives') : null, P.timer ? (P.survive ? 'survive ' : 'a time limit of ') + (P.timer >= 60 ? Math.round(P.timer / 60) + ' min' : P.timer + ' s') : null].filter(Boolean).join(', '));
    // joining the places together (kits/links, kits/travel): a road to the second area, signposts at the places
    const AREA_NAMES = { town: 'Village', explore: 'Wilds', dungeon: 'Dungeon', arena: 'Arena', course: 'Course' };
    const signs = [];
    const freeSign = (x, z) => { for (let k = 0; k < 20; k++) { const q = spotNear(x, z, 2 + k * 0.3); if (!things.some((o) => o.type === 'house' && o.area && q[0] > o.area[0] - 1.5 && q[0] < o.area[2] + 1.5 && q[2] > o.area[1] - 1.5 && q[2] < o.area[3] + 1.5)) return q; } return spotNear(x, z, 3); };
    if (second && gb.kit.road) {
      const a = main.start, b = second.out.start;
      signs.push({ type: 'signpost', at: freeSign(a[0] + 3, a[2] + 2), name: AREA_NAMES[P.genre] || 'Start' }, { type: 'signpost', at: freeSign(b[0] - 3, b[2] + 2), name: AREA_NAMES[second.genre] || 'Beyond' });
      things.push({ type: 'road', from: [a[0], a[2]], to: [b[0], b[2]], material: second.genre === 'dungeon' ? 'dirt' : 'cobble', width: 3 });
      add('Links', 'a road from the ' + (AREA_NAMES[P.genre] || 'start').toLowerCase() + ' to the ' + (AREA_NAMES[second.genre] || 'next place').toLowerCase() + ', signposts at both');
    }
    if (P.genre === 'explore' && gb.kit.places && main.extent) {
      const e = main.extent, LAND = ['Old Mill', 'Lookout', 'Stone Circle', 'Crossroads', 'Hollow', 'Far Meadow', 'Ruins', 'Spring'];
      const used = new Set(), corners = [[e[0] + 8, e[1] + 8], [e[2] - 8, e[1] + 8], [e[2] - 8, e[3] - 8], [e[0] + 8, e[3] - 8]];
      if (!signs.length) signs.push({ type: 'signpost', at: freeSign(main.start[0] + 3, main.start[2] + 2), name: 'Camp' });
      for (const c of corners.slice(0, 3)) { let nm; do nm = pick(LAND); while (used.has(nm)); used.add(nm); signs.push({ type: 'signpost', at: freeSign(c[0], c[1]), name: nm }); }
      add('Travel', signs.length + ' signposts (' + signs.map((q) => q.name).join(', ') + '); found places can be travelled to from the map');
    }
    things.push(...signs);
    // the world's dressing from the words: gardens, a farm, a market square, a camp, launch pads, portals, the map
    const W2 = P.world || {}, made = [];
    const areaOf = (q) => (q.area && ['house', 'garden', 'square', 'building', 'pool', 'interior', 'fence'].includes(q.type) ? q.area : null);
    const freeRect = (cx, cz, w, d, r) => {
      for (let k = 0; k < 80; k++) {
        const x = Math.round(cx + (rand() - 0.5) * 2 * r), z = Math.round(cz + (rand() - 0.5) * 2 * r), b = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
        if (Math.hypot(x - main.start[0], z - main.start[2]) < Math.max(w, d) / 2 + 3) continue;
        if (things.some((q) => { const a = areaOf(q); if (a) return b[0] < a[2] + 1 && b[2] > a[0] - 1 && b[1] < a[3] + 1 && b[3] > a[1] - 1; const at = q.at; if (!at || q.type === 'floor' || q.type === 'scatter') return false; const qx = at[0], qz = at[at.length - 1]; return qx > b[0] - 1 && qx < b[2] + 1 && qz > b[1] - 1 && qz < b[3] + 1; })) continue;
        if (main.extent && (b[0] < main.extent[0] + 1 || b[2] > main.extent[2] - 1 || b[1] < main.extent[1] + 1 || b[3] > main.extent[3] - 1)) continue;
        return b;
      }
      // no room inside: just outside the place, on a ring round it
      const e = main.extent || [-20, -20, 20, 20], mx = (e[0] + e[2]) / 2, mz = (e[1] + e[3]) / 2, rr = Math.max(e[2] - e[0], e[3] - e[1]) / 2 + Math.max(w, d) / 2 + 3;
      for (let k = 0; k < 24; k++) {
        const ang = rand() * 6.283, x = Math.round(mx + Math.cos(ang) * rr), z = Math.round(mz + Math.sin(ang) * rr), b = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
        if (areas.some((q) => q !== areas[0] && q.out.extent && b[0] < q.out.extent[2] + 2 && b[2] > q.out.extent[0] - 2 && b[1] < q.out.extent[3] + 2 && b[3] > q.out.extent[1] - 2)) continue;
        if (things.some((q) => { const a = areaOf(q); return a && b[0] < a[2] + 1 && b[2] > a[0] - 1 && b[1] < a[3] + 1 && b[3] > a[1] - 1; })) continue;
        return b;
      }
      return null;
    };
    const st0 = main.start;
    if (gb.kit.garden && W2.gardens) for (let i = 0; i < 2; i++) { const b = freeRect(st0[0], st0[2], 10, 7, 22); if (b) { things.push({ type: 'garden', area: b, kind: i ? 'vegetables' : 'flowers', fence: true, seed: seed + i }); made.push(i ? 'a vegetable garden' : 'a flower garden'); } }
    if (gb.kit.garden && W2.farm) {
      const b = freeRect(st0[0], st0[2], 26, 14, 26);
      if (b) {
        things.push({ type: 'house', style: 'barn', area: [b[0], b[1], b[0] + 10, b[1] + 8], yard: true, seed });
        things.push({ type: 'garden', kind: 'vegetables', area: [b[0] + 12, b[1], b[2], b[1] + 7], fence: true, seed: seed + 3 }, { type: 'garden', kind: 'orchard', area: [b[0] + 12, b[1] + 8, b[2], b[3]], seed: seed + 4 });
        for (let i = 0; i < 3; i++) things.push({ type: 'decor', kind: i ? 'haybale' : 'cart', at: [b[0] + 1 + i * 2.6, b[3] - 1.5], yaw: rand() * 6, seed: seed + i });
        made.push('a farm (barn, vegetables, orchard, hay)');
      }
    }
    if (gb.kit.square && W2.market && !things.some((q) => q.type === 'square')) { const b = freeRect(st0[0], st0[2], 16, 13, 18); if (b) { things.push({ type: 'square', area: b, middle: 'fountain', stalls: 4, seed }); made.push('a market square'); } }
    if (gb.kit.decor && W2.camp) { const b = freeRect(st0[0], st0[2], 9, 9, 20); if (b) { const cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2; things.push({ type: 'decor', kind: 'campfire', at: [cx, cz] }, { type: 'decor', kind: 'tent', at: [cx - 3, cz + 1], yaw: 0.6, seed }, { type: 'decor', kind: 'tent', at: [cx + 3, cz + 1.5], yaw: -0.5, seed: seed + 1 }, { type: 'decor', kind: 'woodpile', at: [cx, cz - 3], seed }); made.push('a camp (fire, tents)'); } }
    // cooking: a fire and the gardens it needs; herbs: a herb garden; errands: talkers when the place has none
    if (gb.kit.decor && W2.cook && !W2.camp && !things.some((q) => q.type === 'decor' && q.kind === 'campfire')) { const b = freeRect(st0[0], st0[2], 7, 7, 18); if (b) { const cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2; things.push({ type: 'decor', kind: 'campfire', at: [cx, cz] }, { type: 'decor', kind: 'woodpile', at: [cx, cz - 2.5], seed }, { type: 'decor', kind: 'picnic', at: [cx + 2.6, cz + 0.5], seed }); made.push('a cooking fire'); } }
    if (gb.kit.garden && W2.cook && !W2.gardens && !W2.farm) { const b = freeRect(st0[0], st0[2], 10, 7, 22); if (b) { things.push({ type: 'garden', area: b, kind: 'vegetables', fence: true, seed: seed + 7 }); made.push('a vegetable garden'); } }
    if (gb.kit.garden && (W2.herbs || W2.cook)) { const b = freeRect(st0[0], st0[2], 8, 6, 22); if (b) { things.push({ type: 'garden', area: b, kind: 'herbs', seed: seed + 8 }); made.push('a herb garden'); } }
    if (W2.errands && gb.things('walkers') && !things.some((q) => q.type === 'walkers' && q.opts && q.opts.talk)) {
      const s0 = st0, rt = [[s0[0] - 7, s0[2] + 4], [s0[0] + 7, s0[2] + 4], [s0[0] + 7, s0[2] + 12], [s0[0] - 7, s0[2] + 12]].map((q) => q.map((v) => Math.round(v * 10) / 10));
      things.push({ type: 'walkers', route: rt, count: 4, opts: { talk: true } }); made.push('villagers with errands');
    }
    if (gb.kit.launchpad && W2.pads) {
      const tall = things.filter((q) => q.type === 'box' && q.size && q.size[1] >= 2.5 && q.size[0] >= 2 && q.size[2] >= 2).slice(0, 3);
      for (const q of tall) { const dx = q.at[0] - st0[0], dz = q.at[2] - st0[2], l = Math.hypot(dx, dz) || 1, off = Math.max(q.size[0], q.size[2]) / 2 + 5; things.push({ type: 'launchpad', at: [Math.round((q.at[0] - dx / l * off) * 10) / 10, Math.round((q.at[2] - dz / l * off) * 10) / 10], to: [q.at[0], (q.at[1] || 0) + q.size[1], q.at[2]] }); }
      if (!tall.length) { const b = freeRect(st0[0], st0[2], 4, 16, 16); if (b) { const cx = (b[0] + b[2]) / 2; things.push({ type: 'box', at: [cx, 0, b[3] - 2], size: [4, 4, 4], material: 'stone' }, { type: 'launchpad', at: [cx, b[1] + 2], to: [cx, 4, b[3] - 2] }, { type: 'pickup', what: 'gem', at: [cx, 4.2, b[3] - 2] }); } }
      made.push('launch pads up onto high places');
    }
    if (W2.portals && second) {
      const ri = things.findIndex((q) => q.type === 'road'); if (ri >= 0) things.splice(ri, 1);
      const a = main.start, b = second.out.start;
      things.push({ type: 'portal', at: [a[0] + 4, a[1], a[2] + 4], to: [b[0], b[1] + 0.2, b[2] + 2], label: 'To the ' + (AREA_NAMES[second.genre] || 'beyond').toLowerCase() }, { type: 'portal', at: [b[0] - 4, b[1], b[2] + 4], to: [a[0], a[1] + 0.2, a[2] + 2], label: 'Back' });
      made.push('portals between the two places');
    }
    if (W2.signs && !signs.length && gb.kit.places) { const spots = things.filter((q) => q.type === 'square' || q.type === 'garden').slice(0, 3); things.push({ type: 'signpost', at: spotNear(st0[0] + 3, st0[2] + 2, 2), name: 'Start' }); spots.forEach((q, i) => things.push({ type: 'signpost', at: [q.area[0] - 1, q.area[1] - 1], name: q.type === 'square' ? 'Market' : ['Gardens', 'Allotments', 'Orchard'][i % 3] })); made.push('signposts to travel between'); }
    const mapOpts = W2.map ? { explore: true } : undefined;
    if (mapOpts) made.push('a map that fills in as she explores');
    if (made.length) add('World', made.join(', '));

    // talkers: dialogue that fits their role and the quests
    const dialogues = {}, cast = {};
    const mainQ = quests[0];
    talkers.forEach((tk, i) => {
      const role = tk.role || 'stranger', id = role + (i + 1), name = tk.name || pick(NAMES[role] || NAMES.stranger);
      const lines = (tk.lines && tk.lines.length ? tk.lines : null);
      const nodes = {};
      if (role === 'elder' || role === 'guard') {
        nodes.hello = { text: lines ? lines[0] : (role === 'elder' ? 'Ah, a new face. ' + (P.subtitle || 'We could use the help.') : 'Keep your eyes open out there.'),
          choices: [{ text: 'What needs doing?', goto: 'task' }, { text: 'Any advice?', goto: 'tip' }, { text: 'Goodbye.' }] };
        nodes.task = { text: lines && lines[1] ? lines[1] : mainQ ? 'Start with this: ' + mainQ.title.toLowerCase() + '. Your journal keeps track.' : 'Look around. You will find your way.' };
        nodes.tip = { text: lines && lines[2] ? lines[2] : foes.length ? 'Roll out of the way when they wind up. And find a checkpoint before you go far.' : 'Talk to everyone. People here know things.' };
      } else if (role === 'merchant') {
        nodes.hello = { text: lines ? lines[0] : 'Welcome, welcome! Looking for something?', choices: [
          shop ? { text: 'Show me what you sell.', do: [{ openShop: shop.name }] } : { text: 'What do you sell?', goto: 'none' },
          { text: 'Need any help?', goto: 'herbs', if: { quest: 'herbs', state: 'hidden' } },
          { text: 'I found your herbs.', goto: 'thanks', if: { quest: 'herbs', state: 'done' } }, { text: 'Bye.' }] };
        nodes.herbs = { text: lines && lines[1] ? lines[1] : 'Bring me three herbs and I will make it worth your while.', do: [{ startQuest: 'herbs' }] };
        nodes.thanks = { text: 'Wonderful. Come back any time.' };
        nodes.none = { text: 'A bit of everything, when the carts come in.' };
      } else {
        nodes.hello = { text: lines ? lines[0] : role === 'friend' ? 'There you are! I will tag along, if that is all right.' : 'You are not from here. Nobody comes this way by accident.', choices: [{ text: 'Who are you?', goto: 'who' }, { text: 'See you.' }] };
        nodes.who = { text: lines && lines[1] ? lines[1] : 'Someone who has been here a long time. Ask me again when you have seen more.' };
      }
      dialogues[id] = { start: 'hello', nodes };
      const look = { body: rand() < 0.5 ? 'man' : 'woman', build: 0.3 + rand() * 0.5, headsTall: 6.5 + rand(), hair: { style: pick(['short', 'bun', 'long', 'buzz', 'curly', 'bald']), color: pick(['#3b2a20', '#1d1d1f', '#a9acb0', '#b8562c', '#d8b25a']), beard: rand() < 0.3 ? 'full' : 'none' },
        clothes: { top: pick(['shirt', 'tee', 'jacket', 'coat', 'dress']), bottom: 'pants', shoes: 'boots' },
        colors: { skin: pick(['#f1d5c0', '#e2b893', '#c8956c', '#8a5a3c', '#5e3b28']), top: pick(['#3d6fb0', '#b33a35', '#3f8a4a', '#6c4a9c', '#d96d2b', '#22304d']), bottom: '#2f3540' } };
      cast[id] = gb.kit.lookDesign ? Object.assign(gb.kit.lookDesign(look), { name }) : { name, body: look.body };
      cast[id].persona = { elder: 'elder', merchant: 'brisk', guard: 'proud', friend: 'swagger', stranger: pick(['sneaky', 'weary', 'timid']) }[role] || 'plain';   // kits/persona
      const st = main.start, a = (i / Math.max(1, talkers.length)) * 3.14 + 0.6;
      things.push({ type: 'npc', name, design: id, dialogue: id, at: [Math.round((st[0] + Math.cos(a) * 4) * 10) / 10, st[1], Math.round((st[2] + Math.sin(a) * 4) * 10) / 10], color: cast[id].look ? cast[id].look.colors.top : '#5d6b7a' });
    });
    if (talkers.length) add('Dialogue', talkers.length + ' to talk to (' + Object.values(cast).map((c) => c.name + ', ' + c.persona).join('; ') + '): each walks and gestures in their own way');
    if (P.companion) {   // the creature friend starts beside the hero
      const st = main.start, cn = pick(['Biscuit', 'Pebble', 'Clover', 'Sprout', 'Mochi', 'Pip', 'Nutmeg', 'Fern']);
      things.push({ type: 'dog', name: cn, species: P.companion.species, size: P.companion.size, at: [Math.round((st[0] + 1.5) * 10) / 10, st[1], Math.round((st[2] + 1) * 10) / 10] });
      add('Companion', cn + ', a ' + P.companion.word + ' that follows you (pet it, throw it a ball, ask for tricks)');
    }
    // tall grass to hide in: a stealth prompt puts it between her and the foes; open country gets some anyway
    const sneaky = /\b(sneak|sneaky|sneaking|stealth|stealthy|hide|hiding|hidden|unseen|quietly|undetected|tall grass)\b/.test(String(P.text || '').toLowerCase()) || !!P.stealth;
    if (sneaky || P.genre === 'explore') {
      const st = main.start, foesAt = things.filter((q) => q.type === 'enemy').slice(0, 6), patches = [];
      const patch = (x, z, w, d) => { patches.push({ type: 'tallgrass', area: [Math.round((x - w / 2) * 2) / 2, Math.round((z - d / 2) * 2) / 2, Math.round((x + w / 2) * 2) / 2, Math.round((z + d / 2) * 2) / 2] }); };
      if (sneaky) for (const f of foesAt) { const t = 0.55 + rand() * 0.2; patch(lerp(st[0], f.at[0], t) + (rand() - 0.5) * 4, lerp(st[2], f.at[2], t) + (rand() - 0.5) * 4, 4 + rand() * 3, 4 + rand() * 3); }
      if (P.genre === 'explore') for (let i = 0; i < 4; i++) { const a = rand() * 6.283, r = 8 + rand() * 16; patch(st[0] + Math.cos(a) * r, st[2] + Math.sin(a) * r, 3 + rand() * 4, 3 + rand() * 4); }
      things.push(...patches);
      if (patches.length) add('Hiding', patches.length + ' patches of tall grass' + (sneaky ? ' to sneak through (crouch in it and enemies struggle to see you)' : ''));
    }
    // the hero
    let hero = { body: 'woman' };
    if (P.hero && gb.kit.readBrief && gb.kit.lookDesign) {
      const h = P.hero, look = gb.kit.readBrief({ name: cap(h.split(/\s+/).slice(-1)[0]), proportions: h, silhouette: h, masses: h, face: h, hair: /hair|bald|beard|mohawk|afro|ponytail|bun/i.test(h) ? h : '', clothing: h, colours: h, motion: h });
      hero = gb.kit.lookDesign(look);
      add('Character', 'the hero from "' + h + '"');
    } else if (P.heroLook && gb.kit.lookDesign) { hero = gb.kit.lookDesign(P.heroLook); add('Character', 'the hero from the plan'); }
    // the mood
    const music = { play: P.music || 'town' };
    if (foes.length && P.music !== 'battle') music.fight = 'battle';
    const amb = [];
    if (P.genre === 'dungeon' || areas.some((q) => q.genre === 'dungeon')) amb.push({ kind: 'cave', area: areas.find((q) => q.genre === 'dungeon').out.extent });
    if (P.weather === 'rain' || P.weather === 'storm' || P.weather === 'snow') amb.push({ kind: 'wind', volume: 0.7 });
    else if (P.genre === 'town' || P.genre === 'explore') amb.push({ kind: 'birds' }, { kind: 'wind', volume: 0.4 });
    if (amb.length) music.ambience = amb;
    add('Music', music.play + (music.fight ? ', battle in fights' : '') + (amb.length ? ', ambience: ' + amb.map((q) => q.kind).join(' and ') : ''));
    const weather = { now: P.weather }, daynight = { hour: P.hour, run: !!P.dayCycle, dayMinutes: 16 };
    if (P.weather !== 'clear' || P.hour !== 12 || P.dayCycle) add('Weather', P.weather + (P.hour !== 12 ? ', at ' + P.hour + ':00' : '') + (P.dayCycle ? ', with a day and night cycle' : ''));
    if (P.arsenal) add('Weapons', 'orbiting stones that fire by themselves; foes drop sparks, level ups offer new weapons (16 kinds)');
    if (P.post) add('Look', 'a ' + P.post + ' screen look over the picture' + (P.psx ? ', with wobbling polygons' : ''));
    if (P.canyon && gb.kit.strataPieces && main.extent) { const e = main.extent, m = 22; things.push({ type: 'canyon', area: [e[0] - m, e[1] - m, e[2] + m, e[3] + m], n: 10, seed, palette: P.canyon, keep: [[e[0] - 2, e[1] - 2, e[2] + 2, e[3] + 2]], walls: /\b(canyons?|gorge|ravine)\b/.test(String(P.text || '').toLowerCase()) }); add('Rocks', 'layered ' + P.canyon + ' rock round the edge: buttes, mesas and hoodoos you can climb'); }
    if (P.god && main.start) { const st = main.start; things.push({ type: 'altar', at: spotNear(st[0] + 5, st[2] - 4, 4).filter((v, i) => i !== 1) }); add('A hidden god', 'something old weighs what she does by a temper she must learn: helping, fighting, harvesting, trading or hurting the harmless; it names her favoured, scorned or watched, sends gifts or lightning, and answers prayers at the altar'); }
    if (P.tactics) add('Fights', 'turn-based: when a foe spots her everyone takes turns; she walks in a ring, then picks a move; a row of tokens instead of dice shows what each move will do (bloom, flop or clean)');
    if (P.shafts) add('Light', 'sun shafts: rays of light through gaps when she looks toward the sun');
    if (P.toon) add('Look', 'cel-shaded cartoon: flat light bands, ink lines, impact frames on big hits');
    if (P.haze) add('Air', P.haze === true ? 'low mist that pools in the hollows and over water' : 'a sea of cloud below');
    if (P.look === 'glazed') add('Look', 'glazed toy materials (' + P.glaze + ' colours)');
    // the game file
    const room = { x0: -40, z0: -40, x1: 40, z1: 40 };
    for (const q of things) { const a = q.type === 'scatter' || q.type === 'floor' ? null : q.area; if (a) { room.x0 = Math.min(room.x0, Math.floor(a[0] - 4)); room.z0 = Math.min(room.z0, Math.floor(a[1] - 4)); room.x1 = Math.max(room.x1, Math.ceil(a[2] + 4)); room.z1 = Math.max(room.z1, Math.ceil(a[3] + 4)); } }
    for (const a of areas) { const e = a.out.extent; room.x0 = Math.min(room.x0, Math.floor(e[0] - 6)); room.z0 = Math.min(room.z0, Math.floor(e[1] - 6)); room.x1 = Math.max(room.x1, Math.ceil(e[2] + 6)); room.z1 = Math.max(room.z1, Math.ceil(e[3] + 6)); }
    if (!things.some((s) => s.type === 'checkpoint')) things.push({ type: 'checkpoint', at: main.start, id: 'start' });
    if (P.turf) { const e = main.extent || [-20, -20, 20, 20], R = Math.max(10, Math.min(28, Math.min(e[2] - e[0], e[3] - e[1]) / 2 - 4)); things.push({ type: 'turfs', at: [Math.round((e[0] + e[2]) / 2), Math.round((e[1] + e[3]) / 2)], rungs: P.difficulty === 'hard' ? 6 : 4, radius: Math.round(R), seed }); add('Turf ladder', 'crews hold turfs and she takes them in order; every boss has a move, and beating him makes it hers'); }
    if (P.traps) { things.push({ type: 'traplines', n: P.difficulty === 'hard' ? 6 : P.difficulty === 'easy' ? 3 : 4, seed }); add('Traps', 'spikes, flame vents, blades, crushers, darts and shock floors along the way: each warns before it strikes; one can be disarmed'); }
    const modules = { menus: true, sidepanel: true, health: foes.length > 0 || P.arsenal || things.some((s) => s.type === 'hazard' || s.type === 'traplines' || s.type === 'turfs') };
    if (P.companion) modules.dog = true;   // the companion's content pack
    if (useFlow || things.some((q) => q.type === 'portal')) modules.flow = true;
    if (foes.length && ['explore', 'town', 'dungeon'].includes(P.genre) && !/\b(peaceful|cozy|relaxing)\b/.test(String(P.text || '').toLowerCase())) { modules.director = true; add('Pacing', 'The director keeps the pace: quiet spells bring a few foes from out of sight, hard fights are followed by a rest, and small rewards turn up ahead'); }
    // the materials the words asked for: walls and floors (on top of what the level generator chose)
    if (P.look !== 'grey') {
      if (P.wallMat) for (const q of things) if ((q.type === 'box' || q.type === 'ramp') && q.material) q.material = P.wallMat;
      if (P.floorMat) { const fl = things.filter((q) => q.type === 'floor' && (!areas.some((a) => a.out.kind === 'area') || q.layer === 1)); if (fl.length) fl.forEach((q) => { q.material = P.floorMat; }); else { const e = main.extent; things.unshift({ type: 'floor', area: [e[0], e[1], e[2], e[3]], material: P.floorMat }); } }
      if (P.wallMat || P.floorMat) add('Materials', [P.wallMat && P.wallMat + ' walls', P.floorMat && P.floorMat + ' floor'].filter(Boolean).join(', '));
    }
    const game = {
      format: 1, title: P.title, pitch: P.text || undefined, look: P.look === 'grey' ? undefined : P.look === 'glazed' ? 'glazed' : 'textured', glaze: P.glaze ? { palette: P.glaze } : undefined, spawn: main.start, room, hero, cast, modules,
      menus: { subtitle: P.subtitle || '', credits: ['Made with Greybox'] }, health: { players: { easy: 140, normal: 100, hard: 70 }[P.difficulty], respawn: 2 },
      economy, music, weather, daynight, post: P.post || P.shafts ? Object.assign(P.post ? { look: P.post } : {}, P.shafts ? { shafts: 0.8 } : {}) : undefined, psx: P.psx || undefined, toon: P.toon || undefined, floor: P.canyon ? 'sand' : undefined, tactics: P.tactics || undefined, god: P.god ? (P.god === 'random' ? true : { temper: P.god }) : undefined, haze: P.haze ? (P.haze === true ? true : P.haze) : undefined, arsenal: P.arsenal ? { weapons: ['orbit'], xp: true } : undefined, tutorial: {}, quests, dialogues, things, flow: useFlow ? flow : undefined, map: mapOpts,
      achievements: [{ id: 'first', title: 'First steps', when: { stat: 'collected', n: 1 } }].concat(foes.length ? [{ id: 'fighter', title: 'Handy in a scrap', when: { stat: 'defeated', n: 5 } }] : []),
      missions: [], triggers: []
    };
    add('Menus and HUD', 'title screen, side panel with the quest and buttons, control tips');
    return { game, log, warnings, seed, plan: P };
  }
  return { planFromText, build, hashOf, postWord, POST_RE,
    kit: {
      pitchPlan: (text) => planFromText(text), pitchBuild: (plan, seed) => build(plan, seed),
      pitchToGame: (text, seed) => build(planFromText(text), seed)
    } };
});
