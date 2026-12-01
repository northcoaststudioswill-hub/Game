/* STUDIO: the Greybox main page. Describe a game, tap Create, and two versions are made with the kits (kits/pitch),
   each with a little map of its level; play one right here, remix it, or save it as one HTML file that opens anywhere.

     Simple    a prompt box. Under it, what Greybox understood (place, foes, mood, weather, time, difficulty), and a
               note when the words ask for something it cannot build yet (it makes the nearest thing it can).
     Custom    chips for each of those, written into the prompt as you tap them.
     Ideas     "Inspire me" and the idea chips only put together things Greybox can really build.
     Library   every game made here, newest first: play, remix, save as HTML, delete (kept on this device).

   The game being played is kept in localStorage "greybox2-studio-current" (studio.html loads it at start); the library
   in "greybox2-studio-library". kit.studioHome(open), kit.studioBuild(text, seed) -> { title, log },
   kit.studioCreate(text) -> two versions, kit.studioIdeas(n, seed) -> ideas, kit.studioUnderstand(text),
   kit.studioHtml(game) -> the game as one HTML page. */
GB.module('studio', { needs: ['ui', 'input'], uses: ['pitch', 'checker', 'menus'], on: false }, (gb) => {
  const KEY = 'greybox2-studio-current', LIBKEY = 'greybox2-studio-library';
  const css = document.createElement('style');
  css.textContent = `
  #studio { --bg: #0e0f13; --card: #17181e; --line: #262832; --text: #f1f1f4; --dim: #9a9cab; --hot: #ff5c8a; --warm: #ffb020; --ok: #6fe08a;
    position: fixed; inset: 0; z-index: 40; overflow: auto; background: var(--bg); color: var(--text); font: 15px/1.45 system-ui, -apple-system, sans-serif;
    padding: calc(14px + env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) calc(28px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); box-sizing: border-box; }
  #studio * { box-sizing: border-box; }
  #studio .wrap { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
  #studio .top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  #studio h1 { font: 800 24px system-ui, sans-serif; margin: 0; letter-spacing: -.02em; }
  #studio h1 i { font-style: normal; background: linear-gradient(90deg, var(--warm), var(--hot)); -webkit-background-clip: text; background-clip: text; color: transparent; }
  #studio h2 { font: 700 13px system-ui, sans-serif; text-transform: uppercase; letter-spacing: .08em; color: var(--dim); margin: 8px 0 0; }
  #studio p { margin: 0; color: var(--dim); }
  #studio .tabs { display: inline-flex; background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 3px; }
  #studio .tabs button { border: 0; background: transparent; border-radius: 999px; padding: 7px 14px; min-height: 36px; color: var(--dim); }
  #studio .tabs button.on { background: var(--text); color: var(--bg); }
  #studio .box { background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
  #studio textarea { width: 100%; min-height: 96px; font: 16px/1.45 system-ui, sans-serif; color: var(--text); background: transparent; border: 0; outline: none; resize: vertical; padding: 2px; }
  #studio .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  #studio button { font: 600 14px system-ui, sans-serif; color: var(--text); background: #22242d; border: 1px solid var(--line); border-radius: 12px; padding: 9px 14px; cursor: pointer; min-height: 42px; }
  #studio button:focus-visible { outline: 2px solid var(--warm); outline-offset: 2px; }
  #studio .create { width: 100%; font: 800 17px system-ui, sans-serif; border: 0; color: #17121a; background: linear-gradient(90deg, var(--warm), var(--hot)); min-height: 52px; border-radius: 14px; }
  #studio .chip { font-size: 13px; padding: 6px 11px; min-height: 34px; border-radius: 999px; background: #1d1f27; }
  #studio .chip.on { background: var(--text); color: var(--bg); border-color: var(--text); }
  #studio .idea { text-align: left; font-weight: 500; color: #d6d7de; }
  #studio .got { font-size: 12px; padding: 4px 10px; border-radius: 999px; background: #20232c; color: #cfd2da; border: 1px solid var(--line); }
  #studio .got b { color: var(--warm); font-weight: 700; }
  #studio .nope { font-size: 13px; color: var(--warm); }
  #studio .field { display: flex; flex-direction: column; gap: 6px; }
  #studio .field > span { font-size: 12px; color: var(--dim); text-transform: uppercase; letter-spacing: .06em; }
  #studio .song { display: grid; grid-template-columns: 116px 1fr; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 10px; align-items: start; }
  #studio .song canvas { width: 116px; height: 116px; border-radius: 12px; background: #0b0c10; display: block; }
  #studio .song .meta { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  #studio .song b { font-size: 17px; }
  #studio .song .tags { font-size: 13px; color: var(--dim); }
  #studio .song details { font-size: 13px; color: #c9ccd4; } #studio .song summary { cursor: pointer; color: var(--dim); }
  #studio .song em { color: #8fd3c9; font-style: normal; }
  #studio .play { background: var(--text); color: var(--bg); border: 0; font-weight: 800; }
  #studio .small { font-size: 13px; padding: 6px 11px; min-height: 34px; }
  #studio .empty { color: var(--dim); font-size: 14px; padding: 10px 2px; }
  @media (max-width: 420px) { #studio .song { grid-template-columns: 92px 1fr; } #studio .song canvas { width: 92px; height: 92px; } }`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'studio'; el.hidden = true; document.body.appendChild(el);
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // ---- what Greybox can build: each choice, its words for the prompt, and what it sets in the plan
  const PLACES = [
    ['dungeon', 'Dungeon', 'a dungeon crawl', { genre: 'dungeon', layout: null }],
    ['keep', 'Castle with keys', 'a castle with locked doors, keys and a boss', { genre: 'dungeon', layout: 'keep' }],
    ['maze', 'Maze', 'a twisting labyrinth', { genre: 'dungeon', layout: 'maze' }],
    ['town', 'Town', 'a cozy village with a shop', { genre: 'town', layout: null }],
    ['island', 'Island', 'a hilly island to explore for gems', { genre: 'explore', layout: 'island' }],
    ['fields', 'Open fields', 'open fields to explore for treasure', { genre: 'explore', layout: null }],
    ['arena', 'Arena', 'an arena fight', { genre: 'arena', layout: null }],
    ['course', 'Climbing course', 'a climbing course', { genre: 'course', layout: null }],
    ['tower', 'Tower climb', 'a spiral tower climb', { genre: 'course', layout: 'tower' }],
    ['rooftops', 'Rooftops', 'a parkour run across the rooftops', { genre: 'course', layout: 'rooftops' }],
    ['sky', 'Sky stones', 'a platformer on floating stones in the sky', { genre: 'course', layout: 'skycourse' }],
    ['obstacle', 'Obstacle race', 'an obstacle course race', { genre: 'course', layout: 'obstacle' }]];
  const FOES = [['none', 'No foes', ''], ['grunt', 'Goblins', 'goblins'], ['biter', 'Spiders', 'spiders'], ['archer', 'Archers', 'archers'], ['brute', 'Ogres', 'ogres']];
  const MOODS = [['bright', 'Bright', ''], ['dark', 'Spooky', 'spooky'], ['calm', 'Cozy', 'calm'], ['epic', 'Epic', 'epic']];
  const WEATHER = [['clear', 'Clear', ''], ['rain', 'Rain', 'in the rain'], ['storm', 'Storm', 'in a storm'], ['fog', 'Fog', 'in thick fog'], ['snow', 'Snow', 'in the snow']];
  const TIMES = [[12, 'Day', ''], [7, 'Dawn', 'at dawn'], [19, 'Evening', 'at sunset'], [22, 'Night', 'at night']];
  const LEVELS = [['easy', 'Easy', 'easy'], ['normal', 'Normal', ''], ['hard', 'Hard', 'hard']];
  const SIZES = [['small', 'Small', 'small'], ['medium', 'Medium', ''], ['large', 'Large', 'huge']];
  const NOT_YET = [[['car', 'cars', 'drive', 'driving', 'kart', 'karts', 'racing cars'], 'driving'], [['gun', 'guns', 'rifle', 'pistol', 'shooter', 'fps'], 'guns'],
    [['online', 'mmo', 'server'], 'online play (local players work)'], [['space', 'spaceship', 'planet', 'planets', 'alien', 'aliens', 'galaxy'], 'space'],
    [['card', 'cards', 'deck', 'poker'], 'card games'], [['farm', 'farming', 'crops', 'harvest'], 'farming'], [['boat race', 'sailing', 'ship', 'ships', 'ocean'], 'sailing'],
    [['dragon', 'dragons', 'horse', 'horses', 'unicorn'], 'that creature (it uses the nearest body it has)']];
  const has = (t, w) => new RegExp('\\b' + w + '\\b', 'i').test(t);

  // ---- ideas: only things it can build, put together by a seed
  function ideas(n, seed) {
    let s = (seed >>> 0) || 1;
    const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const pick = (a) => a[Math.floor(r() * a.length)], out = [];
    for (let i = 0; i < n; i++) {
      const P = pick(PLACES), fighty = P[3].genre === 'dungeon' || P[3].genre === 'arena', F = fighty || r() < 0.4 ? pick(FOES.slice(1)) : FOES[0];
      const M = pick(MOODS), W = r() < 0.5 ? pick(WEATHER.slice(1)) : WEATHER[0], T = r() < 0.6 ? pick(TIMES.slice(1)) : TIMES[0], D = r() < 0.3 ? pick([LEVELS[0], LEVELS[2]]) : LEVELS[1];
      const lead = { dark: 'A spooky', calm: 'A cozy', epic: 'An epic', bright: 'A bright' }[M[0]];
      const words = [lead + ' ' + P[2].replace(/^(a|an) /, '').replace(/^cozy /, '')];
      if (F[2]) words.push((P[3].genre === 'arena' ? 'against ' : 'full of ') + F[2]);
      out.push((words.join(' ') + (W[2] ? ', ' + W[2] : '') + (T[2] ? ' ' + T[2] : '') + '.' + (D[2] ? ' ' + D[2][0].toUpperCase() + D[2].slice(1) + '.' : '')).replace(/\s+/g, ' '));
    }
    return out;
  }
  // ---- what it understood from the words (the plan), and what it cannot build yet
  function understand(text) {
    if (!gb.pitch || !String(text || '').trim()) return null;
    const P = gb.pitch.planFromText(text), lower = text.toLowerCase();
    const place = PLACES.find((q) => q[3].genre === P.genre && q[3].layout === (P.layout || null)) || PLACES.find((q) => q[3].genre === P.genre);
    const nope = NOT_YET.filter((q) => q[0].some((w) => has(lower, w))).map((q) => q[1]);
    return { plan: P, chips: [['Place', place ? place[1] : P.genre], ['Foes', P.foes.length ? P.foes.map((f) => f.name + 's').join(', ') : 'none'],
      ['Mood', (MOODS.find((q) => q[0] === P.mood) || [0, P.mood])[1]], ['Weather', P.weather], ['Time', (TIMES.find((q) => q[0] === P.hour) || [0, P.hour + ':00'])[1]],
      ['Level', P.difficulty], ['Size', P.size]], nope, place: place ? place[0] : null };
  }
  // ---- custom: the chips write the prompt, and they win over the words
  const S = { mode: 'simple', text: '', custom: { place: 'keep', foe: 'grunt', mood: 'bright', weather: 'clear', hour: 12, level: 'normal', size: 'medium' }, made: [], ideas: [], ideaSeed: (Date.now() % 9973) + 1 };
  function customText(c) {
    const P = PLACES.find((q) => q[0] === c.place), F = FOES.find((q) => q[0] === c.foe), M = MOODS.find((q) => q[0] === c.mood), W = WEATHER.find((q) => q[0] === c.weather), T = TIMES.find((q) => q[0] === c.hour);
    const lead = { dark: 'A spooky', calm: 'A cozy', epic: 'An epic', bright: 'A' }[M[0]];
    return (lead + ' ' + P[2].replace(/^(a|an) /, '') + (F[2] ? ' full of ' + F[2] : '') + (W[2] ? ', ' + W[2] : '') + (T[2] ? ' ' + T[2] : '') + '.' +
      (c.level !== 'normal' ? ' ' + LEVELS.find((q) => q[0] === c.level)[2][0].toUpperCase() + LEVELS.find((q) => q[0] === c.level)[2].slice(1) + '.' : '') + (c.size !== 'medium' ? ' ' + SIZES.find((q) => q[0] === c.size)[2][0].toUpperCase() + SIZES.find((q) => q[0] === c.size)[2].slice(1) + '.' : '')).replace(/\s+/g, ' ');
  }
  function planFor(text) {
    const P = gb.pitch.planFromText(text);
    if (S.mode === 'custom') {
      const c = S.custom, place = PLACES.find((q) => q[0] === c.place);
      Object.assign(P, place[3]);
      P.foes = c.foe === 'none' ? [] : [{ kind: c.foe, name: FOES.find((q) => q[0] === c.foe)[2].replace(/s$/, '') }];
      P.mood = c.mood; P.weather = c.weather; P.hour = c.hour; P.difficulty = c.level; P.size = c.size;
      P.music = { dark: P.genre === 'dungeon' ? 'cave' : 'mystery', calm: 'calm', epic: 'battle', bright: P.genre === 'dungeon' ? 'cave' : P.genre === 'course' ? 'lantern' : 'town' }[P.mood];
      P.shop = P.genre === 'town' || P.shop;
      if (P.genre === 'town' && P.talkers.length < 2) P.talkers = [{ role: 'elder' }, { role: 'merchant' }];
    }
    return P;
  }
  // ---- making games
  let stamp = 0;
  function make(text, seed) {
    if (!gb.pitch) throw new Error('studio: the pitch kit is off');
    const plan = planFor(text), out = gb.pitch.build(plan, seed || undefined);
    out.game.pitch = text;
    const pl = PLACES.find((q) => q[3].genre === plan.genre && q[3].layout === (plan.layout || null)) || PLACES.find((q) => q[3].genre === plan.genre);
    return { id: Date.now().toString(36) + (stamp++), title: out.game.title, text, seed: out.seed, log: out.log, game: out.game, when: Date.now(),
      tags: [pl && pl[1], plan.foes.length ? plan.foes.map((f) => f.name + 's').join(' & ') : 'no foes', (MOODS.find((q) => q[0] === plan.mood) || [0, ''])[1].toLowerCase(), plan.weather !== 'clear' ? plan.weather : '', (TIMES.find((q) => q[0] === plan.hour) || [0, ''])[1].toLowerCase(), plan.difficulty !== 'normal' ? plan.difficulty : ''].filter(Boolean) };
  }
  function create(text) {   // two versions, like a pair of takes
    const base = gb.pitch.hashOf(text + Date.now());
    const two = [make(text, base), make(text, base + 101)];
    two[0].take = 1; two[1].take = 2;
    S.made = two.concat(S.made).slice(0, 4);
    for (const g of two.slice().reverse()) keepGame(g);
    return two;
  }
  // ---- the library (on this device)
  function savedGames() { try { return JSON.parse(localStorage.getItem(LIBKEY) || '[]'); } catch (err) { return []; } }
  function keepGame(g) {
    const L = savedGames().filter((q) => q.id !== g.id); L.unshift(g);
    for (let n = Math.min(L.length, 16); n > 0; n--) { try { localStorage.setItem(LIBKEY, JSON.stringify(L.slice(0, n))); return true; } catch (err) { /* full: keep fewer */ } }
    gb.ui.toast('This device is out of room for saved games'); return false;
  }
  function forget(id) { const L = savedGames().filter((q) => q.id !== id); try { localStorage.setItem(LIBKEY, JSON.stringify(L)); } catch (err) { /* blocked */ } S.made = S.made.filter((q) => q.id !== id); }
  const findGame = (id) => S.made.find((q) => q.id === id) || savedGames().find((q) => q.id === id);
  function playGame(g) {
    try { localStorage.setItem(KEY, JSON.stringify(g.game)); sessionStorage.setItem('greybox2-studio-play', '1'); } catch (err) { gb.ui.toast('Could not keep the game on this device'); return; }
    location.reload();
  }

  // ---- the little map: the level drawn from above, from its things
  function drawMap(cv, game) {
    const W = cv.width = 232, H = cv.height = 232, g = cv.getContext('2d');
    g.fillStyle = '#0b0c10'; g.fillRect(0, 0, W, H);
    const T = (game.things || []), pts = [];
    const xz = (a) => (a.length === 2 ? [a[0], a[1]] : [a[0], a[2]]);
    for (const s of T) { if (s.area) { pts.push([s.area[0], s.area[1]], [s.area[2], s.area[3]]); } else if (s.at) pts.push(xz(s.at)); else if (s.from) pts.push(xz(s.from)); }
    if (!pts.length) return;
    let x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), z0 = Math.min(...pts.map((p) => p[1])), z1 = Math.max(...pts.map((p) => p[1]));
    const span = Math.max(x1 - x0, z1 - z0, 10), k = (W - 20) / span, ox = 10 + (W - 20 - (x1 - x0) * k) / 2, oz = 10 + (H - 20 - (z1 - z0) * k) / 2;
    const X = (x) => ox + (x - x0) * k, Z = (z) => oz + (z - z0) * k;
    const top = Math.max(1, ...T.filter((s) => s.type === 'box' && s.at && s.size).map((s) => (s.at[1] || 0) + s.size[1]));
    const shade = (y) => { const v = Math.round(70 + 130 * Math.min(1, y / top)); return 'rgb(' + v + ',' + (v + 6) + ',' + (v + 16) + ')'; };
    for (const s of T) {
      if ((s.type === 'pool' || s.type === 'river') && s.area) { g.fillStyle = '#2f6fa8'; g.fillRect(X(s.area[0]), Z(s.area[1]), (s.area[2] - s.area[0]) * k, (s.area[3] - s.area[1]) * k); }
      if (s.type === 'building' && s.area) { g.fillStyle = '#8a8f99'; g.fillRect(X(s.area[0]), Z(s.area[1]), (s.area[2] - s.area[0]) * k, (s.area[3] - s.area[1]) * k); }
    }
    for (const s of T.filter((q) => (q.type === 'box' || q.type === 'ramp' || q.type === 'mover') && (q.at || q.from)).sort((a, b) => ((a.at || a.from)[1] || 0) - ((b.at || b.from)[1] || 0))) {
      const a = s.at || s.from, sz = s.size || [1, 1, 1], w = s.type === 'ramp' && /x/.test(s.dir || '') ? sz[2] : sz[0], d = s.type === 'ramp' && /x/.test(s.dir || '') ? sz[0] : sz[2];
      g.fillStyle = s.color && /^#ffb020/i.test(s.color) ? '#ffb020' : s.type === 'mover' ? '#5ad1ff' : shade((a[1] || 0) + sz[1]);
      g.fillRect(X(a[0] - w / 2), Z(a[2] - d / 2), Math.max(1, w * k), Math.max(1, d * k));
    }
    const dot = (a, c, r) => { const p = xz(a); g.fillStyle = c; g.beginPath(); g.arc(X(p[0]), Z(p[1]), r, 0, 6.3); g.fill(); };
    for (const s of T) {
      if (!s.at) continue;
      if (s.type === 'tree') dot(s.at, '#4f9a4a', 3);
      else if (s.type === 'pickup') dot(s.at, s.what === 'gem' ? '#5ad1ff' : '#ffd166', 2);
      else if (s.type === 'enemy') dot(s.at, '#ff5a52', 3);
      else if (s.type === 'npc' || s.type === 'shop') dot(s.at, '#c58cff', 3.5);
      else if (s.type === 'key') dot(s.at, '#ffffff', 3);
      else if (s.type === 'flag') { dot(s.at, '#6fe08a', 4.5); }
    }
  }

  // ---- the page
  function render() {
    const u = S.mode === 'simple' ? understand(S.text) : null, L = savedGames(), C = S.custom;
    if (!S.ideas.length) S.ideas = ideas(4, S.ideaSeed);
    const chipRow = (key, list) => '<div class="row">' + list.map((q) => '<button type="button" class="chip' + (C[key] === q[0] ? ' on' : '') + '" data-set="' + key + ':' + q[0] + '">' + esc(q[1]) + '</button>').join('') + '</div>';
    const h = ['<div class="wrap"><div class="top"><h1><i>Greybox</i> studio</h1><div class="tabs"><button type="button" data-mode="simple" class="' + (S.mode === 'simple' ? 'on' : '') + '">Simple</button><button type="button" data-mode="custom" class="' + (S.mode === 'custom' ? 'on' : '') + '">Custom</button></div></div>'];
    h.push('<div class="box"><textarea id="stPitch" aria-label="Describe your game" placeholder="Describe your game: a spooky castle with locked doors and a boss, at night...">' + esc(S.text) + '</textarea>');
    if (S.mode === 'simple') {
      if (u) h.push('<div class="row">' + u.chips.map((q) => '<span class="got">' + esc(q[0]) + ' <b>' + esc(q[1]) + '</b></span>').join('') + '</div>' + (u.nope.length ? '<div class="nope">Not built in yet: ' + esc(u.nope.join(', ')) + '. It will make the nearest thing it can.</div>' : ''));
      h.push('<div class="row"><button type="button" class="small" data-a="inspire">Inspire me</button><button type="button" class="small" data-a="moreideas">New ideas</button></div>');
      h.push('<div class="row">' + S.ideas.map((q, i) => '<button type="button" class="chip idea" data-idea="' + i + '">' + esc(q) + '</button>').join('') + '</div>');
    } else {
      h.push('<div class="field"><span>Place</span>' + chipRow('place', PLACES) + '</div><div class="field"><span>Foes</span>' + chipRow('foe', FOES) + '</div>' +
        '<div class="field"><span>Mood</span>' + chipRow('mood', MOODS) + '</div><div class="field"><span>Weather</span>' + chipRow('weather', WEATHER) + '</div>' +
        '<div class="field"><span>Time</span>' + chipRow('hour', TIMES) + '</div><div class="field"><span>Difficulty</span>' + chipRow('level', LEVELS) + '</div><div class="field"><span>Size</span>' + chipRow('size', SIZES) + '</div>');
    }
    h.push('<button type="button" class="create" data-a="create">Create</button></div>');
    const card = (g) => '<div class="song" data-id="' + esc(g.id) + '"><canvas data-map="' + esc(g.id) + '" aria-label="Map of ' + esc(g.title) + '"></canvas><div class="meta"><b>' + esc(g.title) + (g.take ? ' <small style="color:var(--dim);font-weight:600">v' + g.take + '</small>' : '') + '</b><div class="tags">' + esc(g.tags.join(' · ')) + '</div>' +
      '<div class="row"><button type="button" class="play small" data-play="' + esc(g.id) + '">▶ Play</button><button type="button" class="small" data-remix="' + esc(g.id) + '">Remix</button><button type="button" class="small" data-html="' + esc(g.id) + '">Get the HTML</button><button type="button" class="small" data-del="' + esc(g.id) + '" aria-label="Delete">✕</button></div>' +
      '<details><summary>How it was made</summary>' + g.log.map((l) => '<div><em>' + esc(l.tool) + '</em> ' + esc(l.did) + '</div>').join('') + '</details></div></div>';
    if (S.made.length) h.push('<h2>Just made</h2>' + S.made.slice(0, 2).map(card).join(''));
    const rest = L.filter((q) => !S.made.slice(0, 2).some((m) => m.id === q.id));
    h.push('<h2>Your games</h2>' + (rest.length ? rest.map(card).join('') : '<div class="empty">' + (L.length ? 'Nothing older yet.' : 'Games you make show up here, kept on this device.') + '</div>'));
    h.push('</div>');
    el.innerHTML = h.join('');
    for (const cv of el.querySelectorAll('canvas[data-map]')) { const g = findGame(cv.dataset.map); if (g) try { drawMap(cv, g.game); } catch (err) { /* a map that will not draw */ } }
  }
  function showStudio(on) {
    el.hidden = on === false;
    document.body.classList.toggle('menu-up', !el.hidden);
    gb.freeze('studio', !el.hidden);
    if (!el.hidden) render();
  }
  // the game as one HTML page: this page's look and layout, three.js, the engine and the game, all inline
  async function html(game) {
    game = game || (S.made[0] && S.made[0].game) || gb.game;
    const fetchText = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.text(); };
    const [three, gltf, engine] = await Promise.all([fetchText('vendor/three.min.js'), fetchText('vendor/GLTFLoader.js'), fetchText('greybox.js')]);
    const style = [...document.querySelectorAll('style')].find((q) => /#info/.test(q.textContent));
    const g = Object.assign({}, game, { modules: Object.assign({}, game.modules, { studio: false }) });
    const safe = (t) => t.replace(/<\/script/gi, '<\\/script');
    return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">' +
      '<title>' + esc(g.title || 'Greybox game') + '</title><style>' + (style ? style.textContent : '') + '</style></head><body>' +
      '<canvas id="view" tabindex="0" aria-label="Greybox 3D view"></canvas><div id="labels" aria-hidden="true"></div><div id="info"><h1 id="title">Greybox</h1><p id="stats"></p><p id="status"></p><p id="hints"></p></div>' +
      '<div id="tools"><button id="bMenu" class="pin" type="button">Menu</button></div><div id="prompt" hidden></div><div id="toast" hidden></div><div id="touch" hidden><div id="stick"><div id="knob"></div></div><div id="pad"></div></div>' +
      '<script>' + safe(three) + '</script><script>' + safe(gltf) + '</script><script>window.GREYBOX_GAME = ' + JSON.stringify(g).replace(/</g, '\\u003c') + ';</script><script>' + safe(engine) + '</script></body></html>';
  }
  async function saveHtml(game, title) {
    let text;
    try { text = await html(game); } catch (err) { gb.ui.toast('Could not gather the files here (open the studio from its link or a web server)'); return; }
    const name = (title || 'game').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.html';
    const C = window.claude;
    if (C && C.use) { try { const d = await C.use('downloads'); if (d) { await d.save({ filename: name, data: text }); return; } } catch (err) { if (err && err.code === 'cancelled') return; } }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/html' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    catch (err) { gb.ui.toast('Could not save the file here'); }
  }
  let typing = null;
  el.addEventListener('input', (e) => {
    if (e.target.id !== 'stPitch') return;
    S.text = e.target.value;
    clearTimeout(typing);
    if (S.mode === 'simple') typing = setTimeout(() => { const pos = e.target.selectionStart; render(); const t = el.querySelector('#stPitch'); if (t) { t.focus(); t.setSelectionRange(pos, pos); } }, 500);
  });
  gb.ui.tap(el, (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.mode) { S.mode = d.mode; if (S.mode === 'custom') S.text = customText(S.custom); render(); return; }
    if (d.set) { const p = d.set.split(':'); S.custom[p[0]] = p[0] === 'hour' ? +p[1] : p[1]; S.text = customText(S.custom); render(); return; }
    if (d.idea !== undefined) { S.text = S.ideas[+d.idea]; render(); return; }
    if (d.a === 'inspire') { S.text = ideas(1, Date.now() % 99991)[0]; render(); return; }
    if (d.a === 'moreideas') { S.ideaSeed += 17; S.ideas = ideas(4, S.ideaSeed); render(); return; }
    if (d.a === 'create') {
      const t = ((el.querySelector('#stPitch') || {}).value || S.text).trim(); S.text = t;
      if (!t) { gb.ui.toast('Describe your game first, or tap Inspire me'); return; }
      try { create(t); } catch (err) { gb.ui.toast('Could not build that: ' + err.message); }
      render(); const first = el.querySelector('.song'); if (first) first.scrollIntoView({ block: 'start', behavior: 'smooth' }); return;
    }
    if (d.play) { const g = findGame(d.play); if (g) playGame(g); return; }
    if (d.remix) { const g = findGame(d.remix); if (g) { const r = make(g.text, g.seed + 7919); r.take = (g.take || 1) + 2; S.made = [r].concat(S.made).slice(0, 4); keepGame(r); render(); } return; }
    if (d.html) { const g = findGame(d.html); if (g) saveHtml(g.game, g.title); return; }
    if (d.del) { forget(d.del); render(); }
  });
  gb.input.action('studioHome', { keys: [], hint: '', players: 'one', touch: { label: 'Studio', menu: true, pin: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('studioHome')) showStudio(el.hidden); });
  // at start: straight into the game after Play, otherwise the studio
  let playing = false; try { playing = sessionStorage.getItem('greybox2-studio-play') === '1'; sessionStorage.removeItem('greybox2-studio-play'); } catch (err) { /* blocked */ }
  gb.on('started', () => { if (!playing) showStudio(true); });
  return { S, make, create, html, ideas, understand, drawMap, savedGames,
    kit: { studioHome: (on) => showStudio(on !== false), studioBuild: (text, seed) => { const r = make(text, seed); keepGame(r); S.made.unshift(r); return { title: r.title, log: r.log }; },
      studioCreate: (text) => create(text).map((g) => ({ id: g.id, title: g.title, tags: g.tags })), studioIdeas: (n, seed) => ideas(n || 4, seed || 1),
      studioUnderstand: (text) => { const u = understand(text); return u && { chips: u.chips, nope: u.nope, place: u.place }; }, studioHtml: (game) => html(game) } };
});
