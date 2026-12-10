/* CHANGES: "if this, then that" for a game the prompter made. Plain words ("make it harder and add spiders, at night")
   are matched against a table of rules, each of which changes the plan the game was built from (kits/pitch); the game
   is then built again from the same seed, so only what was asked for changes. No AI: only what Greybox's tools can do.

     harder / easier                    the difficulty            more / fewer foes        how many
     add spiders (goblins, archers, ogres, rats, bandits ...)    remove spiders / no enemies
     bigger / smaller                   the size                  at night / sunset / dawn / day, day and night
     rain / storm / fog / snow / clear  the weather               spookier / cozier / epic / brighter   the mood
     turn it into a castle (maze, island, tower, rooftops, arena, town, dungeon, obstacle course, sky ...)
     add a dungeon (town, arena, course) next to it               add a shop / remove the shop
     add an elder (merchant, guard, friend, stranger)             call it <name>
     another layout / new map           a new seed, same plan
     add textures / make it greybox style   the look: materials everywhere, or the plain grey grid
     stone walls / wooden floor (brick, metal, tiled, ice, grassy, sandy ...)   the materials
     add (or remove) gardens, a farm, a market, a camp, launch pads, portals, signposts, fog of war, cooking, a herb garden,
     errands; fences; houses you can enter; always day

   kit.changePlan(plan, text) -> { plan, did: [what changed], missed: [words it did not understand], reseed },
   kit.changeOptions(text) -> faded options for what is typed so far (nothing for an empty box). */
GB.module('changes', { needs: ['pitch'] }, (gb) => {
  const P0 = (t) => gb.pitch.planFromText(t);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const UP = { easy: 'normal', normal: 'hard', hard: 'hard' }, DOWN = { hard: 'normal', normal: 'easy', easy: 'easy' };
  const BIG = { small: 'medium', medium: 'large', large: 'large' }, SMALL = { large: 'medium', medium: 'small', small: 'small' };
  const musicFor = (P) => ({ dark: P.genre === 'dungeon' ? 'cave' : 'mystery', calm: 'calm', epic: 'battle', bright: P.genre === 'dungeon' ? 'cave' : P.genre === 'course' ? 'lantern' : 'town' })[P.mood];
  const PLACE_WORDS = 'castle|keep|fortress|maze|labyrinth|island|tower|rooftops?|roofs|arena|town|village|city|dungeon|cave|crypt|obstacle course|race|sky|floating stones|climbing course|course|fields|open fields';
  const ROLE_WORDS = 'elder|mayor|merchant|shopkeeper|trader|guard|captain|friend|buddy|companion|stranger|wizard|witch|hermit';
  // each rule: a pattern, what it does to the plan (returns what to say, or false if it did nothing), and the option text
  const RULES = [
    [/\b(another|new|different) (layout|map|version|level)\b|\breroll\b|\bshuffle\b/, () => 'a new layout', 'another layout', true],
    [/\b(add |with |give it |use )?(textures?|textured|materials|brick and grass|real look)\b/, (P, m) => { if (/\bno\b|\bwithout\b|\bremove\b/.test(m.input)) { if (P.look === 'grey') return false; P.look = 'grey'; return 'plain greybox look'; } if (P.look !== 'grey') return false; P.look = 'textured'; return 'textured'; }, 'add textures'],
    [/\b(wooden|wood|stone|brick|cobble|cobblestone|metal|steel|tiled|marble|hedge|concrete|ice|icy|sand|sandy|grass|grassy|carpet|carpeted|dirt|muddy|lava|asphalt)\s+(walls?|floors?|ground|paths?|streets?|castle|tower|maze|buildings?)\b/,
      (P, m) => { const M = { wooden: 'planks', wood: 'planks', stone: 'stone', brick: 'brick', cobble: 'cobble', cobblestone: 'cobble', metal: 'metal', steel: 'metal', tiled: 'tiles', marble: 'tiles', hedge: 'hedge', concrete: 'concrete', ice: 'ice', icy: 'ice', sand: 'sand', sandy: 'sand', grass: 'grass', grassy: 'grass', carpet: 'carpet', carpeted: 'carpet', dirt: 'dirt', muddy: 'dirt', lava: 'lava', asphalt: 'asphalt' }[m[1]];
        P.look = 'textured'; if (/floor|ground|path|street/.test(m[2])) { if (P.floorMat === M) return false; P.floorMat = M; return M + ' floor'; } if (P.wallMat === M) return false; P.wallMat = M; return M + ' walls'; }, 'stone walls'],
    [/\b(grey ?box (style|look)|plain grey|blockout|untextured|whitebox)\b/, (P) => { if (P.look === 'grey') return false; P.look = 'grey'; return 'plain greybox look'; }, 'make it greybox style'],
    [/\b(call|name|title) it\s+["“']?([^"”',.]+)/, (P, m) => { P.title = m[2].trim().replace(/\b[a-z]/g, (c) => c.toUpperCase()).slice(0, 40); return 'called ' + P.title; }, 'call it ...'],
    [/\b(much )?(harder|tougher|more difficult|more challenging)\b/, (P) => { const was = P.difficulty; P.difficulty = UP[P.difficulty]; return was !== P.difficulty && 'harder'; }, 'make it harder'],
    [/\b(easier|simpler|less difficult|gentler)\b/, (P) => { const was = P.difficulty; P.difficulty = DOWN[P.difficulty]; return was !== P.difficulty && 'easier'; }, 'make it easier'],
    [/\b(no|zero|without|remove (all )?(the )?)\s*(enemies|foes|monsters|fighting)\b|\bpeaceful\b/, (P) => { if (!P.foes.length) return false; P.foes = []; return 'no foes'; }, 'no enemies'],
    [/\b(remove|without|no more|get rid of) (the )?(\w+)\b/, (P, m) => { if (/^(shop|store)$/.test(m[3])) return false; const k = P0('a dungeon with ' + m[3]).foes.map((f) => f.kind); const before = P.foes.length; P.foes = P.foes.filter((f) => !k.includes(f.kind)); return P.foes.length < before && 'no ' + m[3]; }, 'remove the spiders'],
    [/\b(more|lots more|extra|double the) (enemies|foes|monsters)\b|\bhordes?\b/, (P) => { P.many = Math.min(2.5, (P.many || 1) * 1.5); return 'more foes'; }, 'more enemies'],
    [/\b(fewer|less|not as many) (enemies|foes|monsters)\b/, (P) => { P.many = Math.max(0.4, (P.many || 1) * 0.6); return 'fewer foes'; }, 'fewer enemies'],
    [/\b(add|with|and|more|plus)\s+(some |a few |lots of |many )?(spiders?|goblins?|archers?|ogres?|rats?|bandits?|orcs?|zombies?|skeletons?|guards?|bugs?|beetles?|bats?|trolls?|knights?|robots?|drones?|slimes?|thugs?|monsters?)\b/,
      (P, m) => { const f = P0('a dungeon with ' + m[3]).foes[0]; if (!f) return false; if (P.foes.some((q) => q.kind === f.kind)) { P.many = Math.min(2.5, (P.many || 1) * 1.3); return 'more ' + m[3]; } P.foes.push(f); return 'added ' + m[3]; }, 'add spiders'],
    [/\b(bigger|larger|huge|longer|more of it)\b(?!\s+(roads?|paths?|streets?|buildings?|houses?|plots?|parks?))/, (P) => { const w = P.size; P.size = BIG[P.size]; return w !== P.size && 'bigger'; }, 'make it bigger'],
    [/\b(smaller|shorter|tiny|quicker)\b(?!\s+(roads?|paths?|streets?|buildings?|houses?|plots?|parks?))/, (P) => { const w = P.size; P.size = SMALL[P.size]; return w !== P.size && 'smaller'; }, 'make it smaller'],
    [/\bday and night|day\/night|time passes|day cycle\b/, (P) => { P.dayCycle = true; P.alwaysDay = false; return 'day and night'; }, 'day and night'],
    [/\b(no|without|remove|turn off) (the )?(filter|screen look|post|grain|effects?)\b|\bclean look\b|\bplain picture\b/, (P) => { if (!P.post) return false; P.post = null; return 'no screen look'; }, 'no filter'],
    [gb.pitch.POST_RE, (P, m) => { const k = gb.pitch && gb.pitch.postWord ? gb.pitch.postWord(m.input) : null; if (!k || k === P.post) return false; P.post = k; return k + ' look'; }, 'make it look like old film / noir / vhs / retro / comic / dreamy'],
    [/\b(auto[- ]?(fire|firing|weapons?|attacks?)|survivors?[- ]?(like|style)|bullet heaven|weapons that fire by themselves)\b/, (P) => { if (P.arsenal) return false; P.arsenal = true; P.many = Math.max(P.many || 1, 1.8); return 'auto weapons'; }, 'add auto weapons'],
    [/\b(no|without|remove) (the )?(auto[- ]?weapons?|auto[- ]?fire|arsenal)\b/, (P) => { if (!P.arsenal) return false; P.arsenal = false; return 'no auto weapons'; }, 'remove the auto weapons'],
    [/\b(no|without|remove) (the )?(booby[- ]?)?traps?\b/, (P) => { if (!P.traps) return false; P.traps = false; return 'no traps'; }, 'remove the traps'],
    [/\b(traps?|booby[- ]?traps?|spike traps?)\b/, (P) => { if (P.traps) return false; P.traps = true; return 'traps along the way'; }, 'add traps'],
    [/\b(always day|no night|never night|stop the clock)\b/, (P) => { if (!P.dayCycle && P.alwaysDay) return false; P.dayCycle = false; P.alwaysDay = true; return 'always day'; }, 'always day'],
    [/\b(at )?(night|midnight|nighttime|dark out)\b/, (P, m) => { if (/day and night/.test(m.input)) return false; P.hour = 22; return 'night'; }, 'at night'],
    [/\b(at )?(sunset|evening|dusk)\b/, (P) => { P.hour = 19; return 'sunset'; }, 'at sunset'],
    [/\b(at )?(dawn|sunrise|morning)\b/, (P) => { P.hour = 7; return 'dawn'; }, 'at dawn'],
    [/\b(in the )?(daytime|day time|noon|midday)\b|\bduring the day\b/, (P) => { P.hour = 12; return 'daytime'; }, 'in the daytime'],
    [/\b(storm|stormy|thunder)\b/, (P) => { P.weather = 'storm'; return 'storm'; }, 'in a storm'],
    [/\b(rain|rainy|raining|wet)\b/, (P) => { P.weather = 'rain'; return 'rain'; }, 'in the rain'],
    [/\b(snow|snowy|winter)\b/, (P) => { P.weather = 'snow'; return 'snow'; }, 'in the snow'],
    [/\b(fog|foggy|mist|misty)\b/, (P) => { P.weather = 'fog'; return 'fog'; }, 'in fog'],
    [/\b(clear|sunny|no rain|no weather|nice weather)\b/, (P) => { P.weather = 'clear'; return 'clear skies'; }, 'clear skies'],
    [/\b(spooky|spookier|scary|scarier|creepy|creepier|dark|darker|haunted)\b/, (P) => { P.mood = 'dark'; P.music = musicFor(P); return 'spooky'; }, 'make it spooky'],
    [/\b(cozy|cosy|cozier|calm|calmer|relaxing|chill)\b/, (P) => { P.mood = 'calm'; P.music = musicFor(P); return 'cozy'; }, 'make it cozy'],
    [/\b(epic|more epic|intense|action)\b/, (P) => { P.mood = 'epic'; P.music = musicFor(P); return 'epic'; }, 'make it epic'],
    [/\b(bright|brighter|cheerful|happy|happier)\b/, (P) => { P.mood = 'bright'; P.music = musicFor(P); return 'bright'; }, 'make it brighter'],
    [new RegExp('\\b(turn it into|make it|change it to|change to|instead|switch to)\\s+(a |an |the )?(' + PLACE_WORDS + ')\\b'),
      (P, m) => { const Q = P0('a ' + m[3]); if (!Q.genre || (Q.genre === P.genre && (Q.layout || null) === (P.layout || null))) return false; P.genre = Q.genre; P.layout = Q.layout || null; P.extra = P.extra.filter((g) => g !== P.genre);
        if (P.genre === 'town') { P.shop = true; if (P.talkers.length < 2) P.talkers = [{ role: 'elder' }, { role: 'merchant' }]; } if ((P.genre === 'dungeon' || P.genre === 'arena') && !P.foes.length) P.foes = [{ kind: 'grunt', name: 'monster' }];
        P.music = musicFor(P); return 'now ' + m[3]; }, 'turn it into a castle'],
    [/\badd (a |an )?(dungeon|town|village|arena|course|climbing course)( next to it| nearby| beside it)?\b/, (P, m) => { const g = P0('a ' + m[2]).genre; if (!g || g === P.genre || P.extra.includes(g)) return false; P.extra = [g]; return 'a ' + m[2] + ' next to it'; }, 'add a dungeon next to it'],
    [/\b(remove|no|without) (the )?(shop|store)\b/, (P) => { if (!P.shop) return false; P.shop = false; return 'no shop'; }, 'remove the shop'],
    [/\b(add|with|put in|give it|open) (a |an )?(shop|store|merchant stall)\b/, (P) => { if (P.shop) return false; P.shop = true; return 'a shop'; }, 'add a shop'],
    [new RegExp('\\badd (an |a |the )?(' + ROLE_WORDS + ')\\b'), (P, m) => { const role = Object.entries({ elder: 'elder|mayor', merchant: 'merchant|shopkeeper|trader', guard: 'guard|captain', friend: 'friend|buddy|companion', stranger: 'stranger|wizard|witch|hermit' }).find((q) => new RegExp('^(' + q[1] + ')$').test(m[2])); if (!role || P.talkers.some((t) => t.role === role[0])) return false; P.talkers.push({ role: role[0] }); return 'someone to talk to (' + m[2] + ')'; }, 'add a merchant'],
    // the area generator's sliders (towns and open places)
    [/\b(more|lots of|lots more|extra) (buildings|houses|shops)\b|\b(denser|busier|more crowded|packed)\b/, (P) => area(P, 'density', 0.25, 'more buildings'), 'more buildings'],
    [/\b(fewer|less) (buildings|houses)\b|\b(emptier|sparser|less crowded|more open)\b/, (P) => area(P, 'density', -0.25, 'fewer buildings'), 'fewer buildings'],
    [/\b(more|lots of|lots more|extra) (trees|forest|greenery|nature)\b|\bgreener\b/, (P) => area(P, 'trees', 0.3, 'more trees'), 'more trees'],
    [/\b(fewer|less|no) trees\b/, (P, m) => area(P, 'trees', m[1] === 'no' ? -1 : -0.3, m[1] === 'no' ? 'no trees' : 'fewer trees'), 'fewer trees'],
    [/\b(more|lots of|extra) (roads|paths|streets)\b/, (P) => area(P, 'paths', 2, 'more roads'), 'more roads'],
    [/\b(fewer|less) (roads|paths|streets)\b|\b(one|a single) (road|path|street)\b/, (P, m) => area(P, 'paths', m[3] ? -8 : -2, m[3] ? 'one road' : 'fewer roads'), 'fewer roads'],
    [/\b(wider|bigger|broader) (roads|paths|streets)\b/, (P) => area(P, 'width', 2, 'wider roads'), 'wider roads'],
    [/\b(narrower|thinner|smaller) (roads|paths|streets)\b/, (P) => area(P, 'width', -1.5, 'narrower roads'), 'narrower roads'],
    [/\b(windier|curvier|twistier|more winding|winding|curvy|twisty)\b/, (P) => area(P, 'wiggle', 0.4, 'winding roads'), 'winding roads'],
    [/\b(straighter|straight) (roads|paths|streets)\b/, (P) => area(P, 'wiggle', -1, 'straight roads'), 'straight roads'],
    [/\b(taller|higher|bigger) (buildings|houses)\b|\bskyscrapers?\b/, (P) => area(P, 'floors', 3, 'taller buildings'), 'taller buildings'],
    [/\b(shorter|lower|smaller) (buildings|houses)\b/, (P) => area(P, 'floors', -2, 'lower buildings'), 'lower buildings'],
    [/\b(more|add|with|add a|add some) (parks?|plazas?|squares?|open areas?|gardens?)\b/, (P) => area(P, 'open', 2, 'more parks'), 'more parks'],
    // the land under it (terrain)
    [/\b(hillier|more hills|bigger hills|taller hills|add hills|mountains|mountainous)\b/, (P) => area(P, 'hills', 0.3, 'more hills'), 'more hills'],
    [/\b(flatter|flat|no hills|smaller hills|less hilly|lower hills)\b/, (P, m) => area(P, 'hills', /flat\b|no hills/.test(m[0]) ? -1 : -0.3, /flat\b|no hills/.test(m[0]) ? 'flat ground' : 'lower hills'), 'flatter'],
    [/\b(more water|bigger lakes?|a lake|add a lake|lakes|a river|add a river|wetter|ponds?)\b/, (P) => area(P, 'water', 0.3, 'more water'), 'add a lake'],
    [/\b(less water|no lakes?|no water|drier|dry land|smaller lakes?)\b/, (P, m) => area(P, 'water', /\bno\b/.test(m[0]) ? -1 : -0.3, /\bno\b/.test(m[0]) ? 'no water' : 'less water'), 'less water'],
    [/\b(more cliffs|add cliffs|cliffs|steeper|craggy|rocky)\b/, (P) => area(P, 'cliffs', 0.4, 'cliffs'), 'add cliffs'],
    [/\b(no cliffs|fewer cliffs|gentler|smoother)\b/, (P, m) => area(P, 'cliffs', /\bno\b/.test(m[0]) ? -1 : -0.4, 'gentler land'), 'no cliffs'],
    // the world's dressing and joins (kits/dressing, links, travel, worldmap, flow): add or take away
    ...[['gardens', /gardens?|flower ?beds?|allotments?/, 'gardens', 'add gardens'], ['farm', /farms?|farmland|orchards?|barns?|crops/, 'a farm', 'add a farm'], ['market', /markets?|marketplace|bazaar|stalls?/, 'a market square', 'add a market'],
      ['camp', /camp|campsite|campfires?|tents?/, 'a camp', 'add a camp'], ['pads', /(launch|jump|bounce)\s*-?pads?|catapults?/, 'launch pads', 'add launch pads'], ['portals', /portals?|teleporters?/, 'portals', 'add portals'],
      ['signs', /signposts?|fast travel|waypoints?/, 'signposts', 'add signposts'], ['map', /fog of war|a map that fills in|explored map|map fog/, 'a map that fills in', 'add fog of war'],
      ['cook', /cook|cooking|kitchen|recipes?|meals?/, 'cooking', 'add cooking'], ['herbs', /herbs?|herb gardens?|herbalist/, 'a herb garden', 'add a herb garden'],
      ['errands', /errands?|favou?rs?|side ?quests?|chores|odd jobs/, 'villagers with errands', 'add errands']]
      .map((q) => [new RegExp('\\b(' + q[1].source + ')\\b'),
        (P, m) => { P.world = Object.assign({}, P.world); const off = /\b(remove|no|without|get rid of|take away|less)\b/.test(m.input); if (!!P.world[q[0]] === !off) return false; P.world[q[0]] = !off; return (off ? 'no ' : '') + q[2]; }, q[3]]),
    [/\b(enter|go into|go inside|walk into|inside)\b.*\b(houses?|homes?|cottages?|buildings?)\b|\bindoors\b/, (P, m) => { if (/\b(no|not|can't|cannot|without)\b/.test(m.input)) { if (!P.area || !P.area.inside) return false; P.area = Object.assign({}, P.area, { inside: false }); return 'houses closed'; } if (P.area && P.area.inside) return false; P.area = Object.assign({}, P.area, { inside: true }); return 'houses to go into'; }, 'houses you can enter'],
    [/\b(fences?|fenced|picket|hedges?)\b/, (P, m) => { const off = /\b(no|remove|without)\b/.test(m.input); P.area = Object.assign({}, P.area); const was = P.area.fences; P.area.fences = off ? 0 : 0.9; return was !== P.area.fences && (off ? 'no fences' : 'fenced gardens'); }, 'add fences']
  ];
  // one slider of the area generator, nudged and kept in its range (only where the place is built by it)
  const RANGE = { density: [0, 1], trees: [0, 1], paths: [1, 8], width: [2, 10], wiggle: [0, 1], floors: [1, 10], open: [0, 5], hills: [0, 1], water: [0, 1], cliffs: [0, 1] };
  const AREA_BASE = { density: 0.6, trees: 0.4, paths: 3, width: 4, wiggle: 0.4, floors: 4, open: 2, hills: 0, water: 0, cliffs: 0 };
  const EXPLORE_BASE = { density: 0.2, trees: 0.7, open: 3, hills: 0.6, water: 0.3 };
  function area(P, k, by, said) {
    if (!['town', 'explore'].includes(P.genre) || (P.layout && P.layout !== 'area')) return false;
    P.area = Object.assign({}, P.area);
    const was = P.area[k] !== undefined ? P.area[k] : (P.genre === 'explore' && EXPLORE_BASE[k] !== undefined ? EXPLORE_BASE[k] : AREA_BASE[k]);
    const v = Math.round(Math.max(RANGE[k][0], Math.min(RANGE[k][1], was + by)) * 100) / 100;
    if (v === was) return false;
    P.area[k] = v; return said;
  }
  function changePlan(plan, text) {
    const P = clone(plan), did = [], missed = [];
    let reseed = false;
    const lower = String(text || '').toLowerCase().trim();
    // split into clauses on "and", commas and full stops, but keep "day and night" together
    const parts = lower.replace(/day and night/g, 'day&night').split(/\s*(?:,|\.|;|\band then\b|\bthen\b|\band\b|\balso\b|\bplus\b)\s*/).map((q) => q.replace('day&night', 'day and night').trim()).filter(Boolean);
    for (const part of parts) {   // every rule that matches the clause has its say ("spooky at night in the rain")
      let hit = false;
      for (const r of RULES) {
        const m = part.match(r[0]); if (!m) continue;
        hit = true;
        const said = r[1](P, m);
        if (said && !did.includes(said)) { did.push(said); if (r[3]) reseed = true; }
      }
      if (!hit) missed.push(part);
    }
    if (P.layout === undefined) P.layout = null;
    return { plan: P, did, missed, reseed };
  }
  // faded options as you type: the rules' own words, finishing what has been typed (nothing for an empty box)
  const OPTIONS = RULES.map((r) => r[2]).concat(['add goblins', 'add archers', 'add ogres', 'turn it into a maze', 'turn it into an island', 'turn it into a tower climb', 'turn it into rooftops', 'turn it into a town', 'turn it into an arena', 'add a town next to it', 'add an elder', 'in thick fog']).filter((q) => q !== 'call it ...').concat(['call it ']);
  function options(text) {
    text = String(text || ''); if (!text.trim()) return [];
    const clause = text.split(/,|\band\b|\./).pop().replace(/^\s+/, '').toLowerCase();
    if (!clause) return OPTIONS.filter((q) => !/^call/.test(q)).slice(0, 5);
    return OPTIONS.filter((q) => q.startsWith(clause) || (clause.length >= 3 && q.split(' ').some((w) => w.startsWith(clause.split(' ').pop())) && q.includes(clause.split(' ')[0]))).slice(0, 5);
  }
  return { changePlan, options, RULES,
    kit: { changePlan: (plan, text) => changePlan(plan, text), changeOptions: (text) => options(text) } };
});
