/* BRIEF: a character written the way a character artist works, in layers, read into a look (kits/looks), and a look
   written back out as a brief. No AI is needed: it reads the terms and numbers artists use.

     proportions  "man, 1.85 m, 7 heads, shoulders 3 head-widths, short legs, long arms"
     silhouette   "square, top-heavy"  (round · square · triangle; top-heavy, pear, lanky, stocky)
     masses       "barrel chest, thick neck, big hands, thin forearms, muscular, a bit of a gut"
     face         "wide jaw, small deep-set eyes, heavy brow, broken nose, thin lips, angry, green eyes"
     hair         "short black hair, full beard"
     clothing     "navy work jacket open over a white undershirt, sleeves rolled, jeans, boots"
     colours      "skin deep brown; rust, navy, off-white"
     motion       "heavy, slow to start"

   Any number can also be given exactly as "<name> x<number>" (shoulders x1.12, jaw x1.3, fat x0.4), which is how a
   look is written back. kit.readBrief(brief) -> look, kit.writeBrief(look) -> brief, kit.briefLayers().
   The library keeps looks on this device and in files: kit.saveLook(look, name), kit.savedLooks(), kit.loadLook(name),
   kit.deleteLook(name), kit.lookFile(look) -> file text, kit.readLookFile(text) -> look, kit.castLook(id, look). */
GB.module('brief', { needs: ['looks', 'ui'] }, (gb) => {
  const LAYERS = [
    ['name', 'Name', 'Dock worker'],
    ['proportions', 'Proportions', 'man, 1.8 m, 7.5 heads, broad shoulders, short legs'],
    ['silhouette', 'Silhouette and shape', 'square, top-heavy'],
    ['masses', 'Masses and forms', 'barrel chest, thick neck, big hands, muscular'],
    ['face', 'Face', 'wide jaw, small deep-set eyes, heavy brow, broken nose, calm'],
    ['hair', 'Hair', 'short dark brown hair, stubble'],
    ['clothing', 'Clothing', 'navy jacket open over a white undershirt, sleeves rolled, jeans, boots'],
    ['colours', 'Colours', 'skin tan'],
    ['motion', 'Pose and motion', 'heavy']
  ];
  const COLORS = { black: '#1d1d1f', white: '#f2f0ea', 'off-white': '#e9e4da', cream: '#efe3c6', ivory: '#f3edda', grey: '#7d838a', gray: '#7d838a', silver: '#b9bec4',
    charcoal: '#36393e', red: '#b33a35', crimson: '#9c1f2e', maroon: '#6b2230', burgundy: '#6e2233', pink: '#e48aa6', rose: '#c9667a', orange: '#d96d2b', rust: '#a4502b',
    copper: '#b3673a', amber: '#d99a2b', yellow: '#e2c440', gold: '#c9a23a', mustard: '#c4a02e', olive: '#6f7436', green: '#3f8a4a', 'forest green': '#2f5a37', lime: '#8fc23e',
    teal: '#2b8a86', turquoise: '#3cb5ad', cyan: '#3fb6cf', blue: '#3d6fb0', 'sky blue': '#76b0e0', navy: '#22304d', denim: '#4a6a93', indigo: '#3a3d82', purple: '#6c4a9c',
    violet: '#7d5ab5', lavender: '#b3a2d6', brown: '#6e4a32', 'dark brown': '#3b2a20', tan: '#c49a6c', khaki: '#b5a77c', beige: '#d8c7a4', camel: '#b98c56', chocolate: '#4a2f22',
    blonde: '#d8b25a', blond: '#d8b25a', ginger: '#b8562c', auburn: '#8a3b26', brunette: '#4a3022', 'jet black': '#0f0f12', 'platinum': '#e6dfc8', hazel: '#7a5a2e' };
  const SKIN = { pale: '#f1d5c0', fair: '#ecc7a8', light: '#e2b893', medium: '#c8956c', olive: '#b5885d', tan: '#b07e55', brown: '#8a5a3c', 'deep brown': '#5e3b28', dark: '#4e3022', deep: '#45291c' };
  const COLOR_RX = new RegExp('(#[0-9a-f]{6}|' + Object.keys(COLORS).sort((a, b) => b.length - a.length).map((q) => q.replace('-', '\\-')).join('|') + ')', 'g');
  const BIG = ['thick', 'big', 'broad', 'wide', 'heavy', 'large', 'strong', 'full', 'muscular', 'bulging', 'long'], HUGE = ['huge', 'massive', 'barrel', 'enormous', 'giant'];
  const SMALL = ['thin', 'small', 'skinny', 'narrow', 'slim', 'tiny', 'slender', 'lean', 'wiry', 'short', 'weak', 'little'];
  const PARTS = { neck: 'neck', chest: 'chest', torso: 'chest', ribcage: 'chest', belly: 'belly', gut: 'belly', stomach: 'belly', paunch: 'belly', waist: 'waist',
    thighs: 'thighs', thigh: 'thighs', calves: 'calves', calf: 'calves', biceps: 'upperArms', 'upper arms': 'upperArms', arms: 'upperArms', forearms: 'forearms', hands: 'hands', feet: 'feet' };
  const NUMERIC = ['height', 'headsTall', 'legs', 'arms', 'shoulders', 'hips', 'build', 'muscle', 'fat'];
  const PARTKEYS = ['neck', 'chest', 'belly', 'waist', 'thighs', 'calves', 'upperArms', 'forearms', 'hands', 'feet'];
  const FACEKEYS = ['jaw', 'chin', 'cheeks', 'brow', 'eyes', 'eyeSpacing', 'nose', 'noseWidth', 'mouth', 'lips', 'ears'];
  const has = (t, words) => words.some((w) => new RegExp('\\b' + w + '\\b').test(t));
  const r2 = (v) => Math.round(v * 100) / 100;
  function exact(t, L) {   // "<name> x1.2" for any number in the look
    const rx = /([a-z]+)\s*[x×]\s*(\d+(?:\.\d+)?)/gi; let m;
    while ((m = rx.exec(t))) {
      const k = m[1].toLowerCase(), v = +m[2], key = NUMERIC.concat(PARTKEYS, FACEKEYS).find((q) => q.toLowerCase() === k);
      if (!key) continue;
      if (PARTKEYS.includes(key)) L.parts[key] = v; else if (FACEKEYS.includes(key)) L.face[key] = v; else L[key] = v;
    }
  }
  const colorsIn = (t) => (t.match(COLOR_RX) || []).map((c) => (c[0] === '#' ? c : COLORS[c]));
  function readBrief(brief) {
    const B = {}; for (const k of Object.keys(brief || {})) B[k] = String(brief[k] || '').toLowerCase();
    const L = gb.looks.full({}), all = Object.values(B).join(' . ');
    if (brief && brief.name) L.name = String(brief.name).trim() || L.name;
    // proportions
    const p = B.proportions || '';
    if (has(all, ['woman', 'female', 'lady', 'girl', 'she', 'her'])) L.body = 'woman';
    if (has(all, ['man', 'male', 'guy', 'he', 'his', 'boy'])) L.body = 'man';
    if (has(p, ['child', 'kid', 'boy', 'girl', 'young child'])) L.body = 'child';
    if (has(p, ['old', 'elder', 'elderly', 'aged'])) L.body = 'elder';
    L.height = { woman: 1.68, man: 1.8, child: 1.2, elder: 1.66 }[L.body];
    L.headsTall = { child: 5 }[L.body] || 7.5;
    let m;
    if ((m = p.match(/(\d+(?:\.\d+)?)\s*heads?/))) L.headsTall = +m[1];
    if ((m = p.match(/(\d(?:\.\d+)?)\s*m\b/))) L.height = +m[1];
    else if ((m = p.match(/(\d{2,3})\s*cm/))) L.height = +m[1] / 100;
    else if ((m = p.match(/(\d)\s*(?:ft|foot|feet|')\s*(\d{1,2})?/))) L.height = r2((+m[1] * 12 + (+m[2] || 0)) * 0.0254);
    else if (has(p, ['very tall', 'giant'])) L.height += 0.2; else if (has(p, ['tall'])) L.height += 0.1; else if (has(p, ['very short', 'tiny'])) L.height -= 0.2; else if (has(p, ['short'])) L.height -= 0.1;
    if ((m = p.match(/shoulders?\s*(\d(?:\.\d+)?)\s*head[- ]?widths?/))) L.shoulders = r2(+m[1] / 2.6);
    else if (has(p + (B.silhouette || ''), ['broad shoulders', 'wide shoulders', 'big shoulders'])) L.shoulders = 1.15; else if (has(p, ['narrow shoulders', 'sloped shoulders'])) L.shoulders = 0.88;
    if (has(p, ['short legs'])) L.legs = 0.86; else if (has(p, ['long legs', 'leggy'])) L.legs = 1.14;
    if (has(p, ['long arms'])) L.arms = 1.1; else if (has(p, ['short arms'])) L.arms = 0.9;
    if (has(p + (B.silhouette || ''), ['wide hips', 'broad hips', 'curvy'])) L.hips = 1.18; else if (has(p, ['narrow hips'])) L.hips = 0.88;
    // silhouette and masses
    const s = (B.silhouette || '') + ' . ' + (B.masses || '');
    if (has(s, ['square', 'boxy', 'blocky', 'rectangular'])) L.shape = 'square';
    if (has(s, ['triangle', 'v-shape', 'v-shaped', 'inverted triangle', 'top-heavy'])) { L.shape = 'triangle'; L.shoulders = Math.max(L.shoulders, 1.12); }
    if (has(s, ['round', 'circle', 'soft', 'pear', 'bottom-heavy', 'curvy'])) L.shape = 'round';
    if (has(s, ['pear', 'bottom-heavy'])) L.hips = Math.max(L.hips, 1.15);
    if (has(s, ['lanky', 'skinny', 'gaunt', 'thin', 'wiry', 'slender'])) { L.build = 0.2; L.fat = 0.05; }
    if (has(s, ['stocky', 'chunky', 'heavyset', 'heavy-set', 'burly', 'big'])) { L.build = 0.8; L.fat = Math.max(L.fat, 0.45); }
    if (has(s, ['fat', 'overweight', 'chubby', 'plump', 'obese', 'round belly', 'gut', 'paunch'])) L.fat = has(s, ['obese', 'very fat']) ? 0.95 : 0.7;
    if (has(s, ['muscular', 'ripped', 'buff', 'brawny', 'strong'])) { L.muscle = has(s, ['ripped', 'huge muscles', 'bodybuilder']) ? 0.95 : 0.8; L.build = Math.max(L.build, 0.65); }
    if (has(s, ['athletic', 'fit', 'toned'])) { L.muscle = Math.max(L.muscle, 0.6); L.fat = Math.min(L.fat, 0.2); }
    if (has(s, ['soft', 'flabby'])) { L.muscle = 0.15; L.fat = Math.max(L.fat, 0.5); }
    for (const [word, part] of Object.entries(PARTS)) {
      const rx = new RegExp('\\b(' + BIG.concat(HUGE, SMALL).join('|') + ')\\s+(?:\\w+\\s+)?' + word + '\\b');
      const q = s.match(rx); if (!q) continue;
      const a = q[1]; L.parts[part] = HUGE.includes(a) ? 1.4 : BIG.includes(a) ? 1.22 : 0.8;
    }
    if (has(s, ['beer belly', 'pot belly', 'potbelly'])) L.parts.belly = 1.4;
    // face
    const f = B.face || '', F = L.face;
    const set = (rx, key, big, small) => { const q = f.match(rx); if (q) F[key] = (HUGE.concat(BIG).includes(q[1]) || ['square', 'strong', 'pointed', 'heavy', 'wide-set', 'flat', 'full', 'thick', 'bushy', 'prominent', 'jutting'].includes(q[1])) ? big : small; };
    set(/\b(wide|square|strong|broad|heavy|big|narrow|soft|weak|small|delicate|slim|jutting)\s+jaw/, 'jaw', 1.3, 0.82);
    set(/\b(pointed|strong|long|big|prominent|jutting|weak|small|receding|short)\s+chin/, 'chin', 1.3, 0.8);
    set(/\b(heavy|thick|bushy|big|strong|prominent|thin|light|fine|small)\s+(?:brows?|eyebrows)/, 'brow', 1.45, 0.75);
    set(/\b(big|large|wide|huge|round|small|narrow|beady|tiny)\s+(?:\w+\s+)?eyes/, 'eyes', 1.25, 0.78);
    set(/\b(big|large|long|huge|prominent|small|button|tiny|short|thin)\s+(?:\w+\s+)?nose/, 'nose', 1.3, 0.78);
    set(/\b(wide|flat|broad|big|thin|narrow|pointed)\s+nose/, 'noseWidth', 1.3, 0.8);
    set(/\b(wide|big|large|small|tiny|narrow)\s+mouth/, 'mouth', 1.25, 0.8);
    set(/\b(full|thick|big|plump|thin|small|narrow)\s+lips/, 'lips', 1.45, 0.7);
    set(/\b(big|large|huge|prominent|small|tiny)\s+ears/, 'ears', 1.35, 0.8);
    set(/\b(round|full|chubby|big|high|sharp|hollow|gaunt|thin)\s+cheeks/, 'cheeks', 1.2, 0.88);
    if (has(f, ['deep-set', 'deep set', 'sunken'])) F.eyes = Math.min(F.eyes, 0.85);
    if (has(f, ['wide-set', 'wide set', 'far apart'])) F.eyeSpacing = 1.15; else if (has(f, ['close-set', 'close set', 'close together'])) F.eyeSpacing = 0.88;
    if (has(f, ['broken nose', 'crooked nose'])) F.noseWidth = Math.max(F.noseWidth, 1.15);
    if ((m = f.match(COLOR_RX)) && /eyes/.test(f)) { const q = f.match(new RegExp(COLOR_RX.source + '\\s+eyes')); if (q) F.eyeColor = q[1][0] === '#' ? q[1] : COLORS[q[1]]; }
    if (has(f, ['blue eyes'])) F.eyeColor = '#4b7bb5'; if (has(f, ['green eyes'])) F.eyeColor = '#4f8a4a'; if (has(f, ['grey eyes', 'gray eyes'])) F.eyeColor = '#7d8a96';
    F.expression = has(f, ['happy', 'smiling', 'smile', 'cheerful', 'friendly']) ? 'happy' : has(f, ['angry', 'scowl', 'scowling', 'grumpy', 'stern', 'fierce', 'mean']) ? 'angry'
      : has(f, ['sad', 'gloomy', 'melancholy']) ? 'sad' : has(f, ['tired', 'sleepy', 'weary', 'bored']) ? 'tired' : has(f, ['worried', 'nervous', 'anxious']) ? 'worried' : 'calm';
    // hair
    const h = B.hair || '', H = L.hair;
    H.style = has(h, ['bald', 'shaved head', 'no hair']) ? 'bald' : has(h, ['buzz', 'buzzed', 'crew cut', 'shaved', 'cropped']) ? 'buzz' : has(h, ['afro']) ? 'afro'
      : has(h, ['mohawk', 'mohican']) ? 'mohawk' : has(h, ['bun', 'topknot']) ? 'bun' : has(h, ['ponytail', 'pony tail']) ? 'ponytail' : has(h, ['curly', 'curls']) ? 'curly'
      : has(h, ['long']) ? 'long' : has(h, ['spiky', 'spikes', 'spiked']) ? 'spiky' : h.trim() ? 'short' : H.style;
    const hc = colorsIn(h.replace(/\b(beard|stubble|goatee|mustache|moustache)\b.*/, ''));
    if (hc.length) H.color = hc[0];
    if (has(h, ['grey', 'gray', 'silver', 'white']) && !hc.length) H.color = '#a9acb0';
    H.beard = has(h, ['full beard', 'big beard', 'long beard', 'bushy beard']) ? 'full' : has(h, ['goatee']) ? 'goatee' : has(h, ['mustache', 'moustache']) ? 'mustache'
      : has(h, ['stubble', 'scruff', 'five o\'clock', 'unshaven']) ? 'stubble' : has(h, ['beard', 'bearded']) ? 'full' : 'none';
    // clothing, and the colours named with each piece
    const c = B.clothing || '', Cl = L.clothes, Cc = L.colors;
    Cl.top = has(c, ['dress', 'gown', 'sundress']) ? 'dress' : has(c, ['coat', 'trench', 'overcoat', 'greatcoat']) ? 'coat' : has(c, ['jacket', 'blazer', 'bomber', 'windbreaker']) ? 'jacket'
      : has(c, ['hoodie', 'hooded']) ? 'hoodie' : has(c, ['button-up', 'button up', 'dress shirt', 'flannel', 'shirt']) && !has(c, ['t-shirt', 'tee', 'tshirt']) ? 'shirt'
      : has(c, ['t-shirt', 'tee', 'tshirt']) ? 'tee' : has(c, ['tank', 'vest', 'sleeveless', 'singlet', 'undershirt']) ? 'tank' : has(c, ['shirtless', 'topless', 'bare chest', 'bare-chested']) ? 'none' : Cl.top;
    Cl.bottom = has(c, ['shorts']) ? 'shorts' : has(c, ['skirt', 'kilt']) ? 'skirt' : has(c, ['pants', 'jeans', 'trousers', 'slacks', 'cargo', 'leggings', 'overalls']) ? 'pants' : Cl.bottom;
    Cl.shoes = has(c, ['barefoot', 'bare feet', 'no shoes']) ? 'none' : has(c, ['boots', 'boot']) ? 'boots' : has(c, ['shoes', 'sneakers', 'trainers', 'sandals', 'loafers', 'heels']) ? 'shoes' : Cl.shoes;
    Cl.sleeves = has(c, ['rolled', 'rolled up', 'sleeves rolled']) ? 'rolled' : has(c, ['long sleeve', 'long-sleeved', 'long sleeves']) ? 'long' : has(c, ['short sleeve', 'short-sleeved', 'short sleeves']) ? 'short'
      : ['shirt', 'jacket', 'coat', 'hoodie'].includes(Cl.top) ? 'long' : 'short';
    const garment = (words) => { const q = c.match(new RegExp(COLOR_RX.source + '\\s+(?:[a-z-]+\\s+){0,2}?(?:' + words.join('|') + ')')); return q ? (q[1][0] === '#' ? q[1] : COLORS[q[1]]) : null; };
    const gTop = garment(['dress', 'coat', 'trench', 'jacket', 'blazer', 'hoodie', 'shirt', 't-shirt', 'tee', 'tank', 'vest', 'top', 'sweater', 'gown']);
    const gUnder = garment(['undershirt', 'tee', 't-shirt', 'tank', 'shirt']), gBot = garment(['pants', 'jeans', 'trousers', 'shorts', 'skirt', 'slacks', 'leggings', 'cargo', 'overalls']), gShoe = garment(['boots', 'shoes', 'sneakers', 'trainers', 'sandals']);
    if (gTop) Cc.top = gTop; if (gBot) Cc.bottom = gBot; if (gShoe) Cc.shoes = gShoe;
    if (gUnder && gUnder !== gTop && /\b(over|under)\b/.test(c)) Cc.under = gUnder;
    if (has(c, ['jeans', 'denim']) && !gBot) Cc.bottom = COLORS.denim;
    // colours: a skin word, then a palette for anything not already named
    const k = B.colours || B.colors || '';
    const sk = k.match(/skin\s+(?:is\s+|tone\s+)?(deep brown|pale|fair|light|medium|olive|tan|brown|dark|deep|#[0-9a-f]{6})/) || k.match(/\b(pale|fair|light|medium|olive|tan|brown|dark|deep)\s+skin/) || all.match(/\b(pale|fair|olive|tan|dark|deep brown)[- ]skinned/);
    if (sk) Cc.skin = sk[1][0] === '#' ? sk[1] : SKIN[sk[1]];
    const pal = colorsIn(k.replace(/skin\s+(?:is\s+|tone\s+)?[a-z# 0-9]+?(;|,|$)/, ''));
    const free = ['top', 'bottom', 'shoes', 'under'].filter((q) => !(q === 'top' && gTop) && !(q === 'bottom' && gBot) && !(q === 'shoes' && gShoe) && !(q === 'under' && gUnder));
    pal.forEach((col, i) => { if (free[i]) Cc[free[i]] = col; });
    // motion
    const mo = B.motion || '';
    L.motion = has(mo, ['heavy', 'slow', 'lumbering', 'plodding', 'trudging']) ? 'heavy' : has(mo, ['light', 'bouncy', 'quick', 'nimble', 'fast', 'agile', 'springy']) ? 'nimble' : 'normal';
    // exact numbers win
    for (const t of Object.values(B)) exact(t, L);
    return L;
  }
  const word = (v, big, small, mid) => (v > 1.08 ? big : v < 0.93 ? small : mid || '');
  const nameOf = (hex) => { const e = Object.entries(COLORS).find((q) => q[1].toLowerCase() === String(hex).toLowerCase()); return e ? e[0] : hex; };
  function writeBrief(look) {
    const L = gb.looks.full(look), P = L.parts, F = L.face, x = (n, v) => (Math.abs(v - 1) > 0.005 ? n + ' x' + r2(v) : '');
    const list = (a) => a.filter(Boolean).join(', ');
    return {
      name: L.name || 'Character',
      proportions: list([L.body, L.height.toFixed(2) + ' m', r2(L.headsTall) + ' heads', x('shoulders', L.shoulders), x('hips', L.hips), x('legs', L.legs), x('arms', L.arms)]),
      silhouette: list([L.shape, 'build x' + r2(L.build)]),
      masses: list(['muscle x' + r2(L.muscle), 'fat x' + r2(L.fat)].concat(PARTKEYS.map((k) => x(k, P[k])))),
      face: list(FACEKEYS.map((k) => x(k, F[k])).concat([nameOf(F.eyeColor) + ' eyes', F.expression])),
      hair: list([L.hair.style === 'bald' ? 'bald' : nameOf(L.hair.color) + ' ' + L.hair.style + ' hair', L.hair.beard === 'none' ? '' : L.hair.beard === 'full' ? 'full beard' : L.hair.beard]),
      clothing: list([L.clothes.top === 'none' ? 'shirtless' : nameOf(L.colors.top) + ' ' + L.clothes.top, ['jacket', 'coat'].includes(L.clothes.top) ? 'open over a ' + nameOf(L.colors.under) + ' undershirt' : '',
        L.clothes.top === 'none' || L.clothes.top === 'tank' ? '' : 'sleeves ' + L.clothes.sleeves, L.clothes.top === 'dress' || L.clothes.bottom === 'none' ? '' : nameOf(L.colors.bottom) + ' ' + L.clothes.bottom,
        L.clothes.shoes === 'none' ? 'barefoot' : nameOf(L.colors.shoes) + ' ' + L.clothes.shoes]),
      colours: 'skin ' + (Object.entries(SKIN).find((q) => q[1] === L.colors.skin) || [L.colors.skin])[0],
      motion: L.motion
    };
  }
  // ---- the library
  const KEY = 'greybox2-looks';
  const lib = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (err) { return {}; } };
  const keep = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (err) { return false; } };
  function lookFile(look) { const L = gb.looks.full(look); return JSON.stringify({ format: 'greybox-look', v: 1, name: L.name, brief: writeBrief(L), look: L }, null, 1); }
  function readLookFile(text) {
    const o = typeof text === 'string' ? JSON.parse(text) : text;
    if (o && o.format === 'greybox-look') return gb.looks.full(o.look);
    if (o && o.look) return gb.looks.full(o.look);   // a cast design or a hero with a look
    if (o && (o.clothes || o.face || o.hair)) return gb.looks.full(o);
    throw new Error('Not a greybox look file');
  }
  return { LAYERS, COLORS, SKIN, readBrief, writeBrief, lookFile, readLookFile,
    kit: {
      readBrief: (b) => readBrief(b), writeBrief: (look) => writeBrief(look), briefLayers: () => LAYERS.map((q) => ({ key: q[0], label: q[1], example: q[2] })),
      saveLook: (look, name) => { const L = gb.looks.full(look); L.name = name || L.name; const o = lib(); o[L.name] = L; return keep(o) ? L.name : null; },
      savedLooks: () => Object.keys(lib()), loadLook: (name) => { const L = lib()[name]; return L ? gb.looks.full(L) : null; },
      deleteLook: (name) => { const o = lib(); delete o[name]; return keep(o); },
      lookFile: (look) => lookFile(look), readLookFile: (text) => readLookFile(text),
      castLook: (id, look) => { const d = gb.kit.lookDesign(look); gb.game.cast = gb.game.cast || {}; gb.game.cast[id] = d; return d; }
    } };
});
