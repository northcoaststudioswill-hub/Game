/* STUDIO: the Greybox main page. One box: describe a game and tap Create. Two versions are made with the kits
   (kits/pitch), each with a little map of its level; play one right here, or save it as one HTML file that opens
   anywhere. While you type, faded options finish the sentence with things Greybox can really build (a place, then
   foes, weather, time, difficulty); tap one, or press Tab or the right arrow, to take it. Enter creates. Games made
   here are kept on this device, newest first.

   The game being played is kept in localStorage "greybox2-studio-current" (studio.html loads it at start); the games
   in "greybox2-studio-library". kit.studioHome(open), kit.studioBuild(text, seed) -> { title, log },
   kit.studioCreate(text) -> two versions, kit.studioSuggest(text) -> the options for what is typed so far,
   kit.studioAccept(text, option) -> the text with it put in, kit.studioHtml(game) -> the game as one HTML page. */
GB.module('studio', { needs: ['ui', 'input'], uses: ['pitch', 'checker', 'menus'], on: false }, (gb) => {
  const KEY = 'greybox2-studio-current', LIBKEY = 'greybox2-studio-library';
  const css = document.createElement('style');
  css.textContent = [
    '#studio { --sky: #aab1b8; --ink: #14181d; --block: #c4c9cf; --block-top: #d9dde1; --edge: #7b8189; --dim: #4f5660; --spine: #ffb020; --left: #3d95ff; --right: #ff5a52;',
    '  --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace; --ui: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;',
    '  position: fixed; inset: 0; z-index: 40; overflow: auto; -webkit-overflow-scrolling: touch; color: var(--ink); font: 16px/1.45 var(--ui);',
    '  background-color: var(--sky); background-image: linear-gradient(rgba(20,24,29,.09) 1px, transparent 1px), linear-gradient(90deg, rgba(20,24,29,.09) 1px, transparent 1px); background-size: 28px 28px;',
    '  padding: calc(18px + env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) calc(28px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); box-sizing: border-box; }',
    '#studio * { box-sizing: border-box; }',
    '#studio .wrap { max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }',
    '#studio .brand { display: flex; align-items: center; gap: 10px; padding: 4px 2px 2px; }',
    '#studio .brand svg { width: 38px; height: 38px; flex: none; }',
    '#studio .brand b { font: 900 25px/1 var(--ui); letter-spacing: .06em; }',
    '#studio .brand span { display: block; font: 600 11px/1.2 var(--mono); color: var(--dim); letter-spacing: .08em; text-transform: uppercase; margin-top: 4px; }',
    '#studio .brand .dots { display: inline-flex; gap: 4px; margin: 0 0 0 8px; vertical-align: middle; } #studio .brand .dots i { width: 7px; height: 7px; border-radius: 50%; display: block; }',
    '#studio .block { background: var(--block); border-radius: 4px; box-shadow: 0 5px 0 var(--edge), inset 0 1px 0 rgba(255,255,255,.45); }',
    '#studio .box { padding: 12px; display: flex; flex-direction: column; gap: 10px; }',
    '#studio .field { position: relative; background: #eef0f2; border-radius: 3px; box-shadow: inset 0 2px 0 rgba(20,24,29,.12); }',
    '#studio .field textarea, #studio .field .ghost { width: 100%; min-height: 96px; font: 17px/1.45 var(--ui); padding: 10px 12px; margin: 0; border: 0; white-space: pre-wrap; overflow-wrap: break-word; letter-spacing: normal; }',
    '#studio .field textarea { position: relative; background: transparent; color: var(--ink); outline: none; resize: none; display: block; -webkit-user-select: text; user-select: text; -webkit-appearance: none; border-radius: 3px; }',
    '#studio .field textarea:focus { box-shadow: 0 0 0 2px var(--spine); }',
    '#studio .field textarea::placeholder { color: var(--ink); opacity: .35; }',
    '#studio .field .ghost { position: absolute; inset: 0; color: transparent; pointer-events: none; overflow: hidden; }',
    '#studio .field .ghost i { font-style: normal; color: var(--ink); opacity: .3; }',
    '#studio .opts { display: flex; flex-direction: column; }',
    '#studio .opts button { text-align: left; background: transparent; border: 0; color: var(--ink); opacity: .45; font: 16px var(--ui); padding: 9px 4px 9px 22px; min-height: 42px; cursor: pointer; position: relative; }',
    '#studio .opts button::before { content: "+"; position: absolute; left: 4px; font-family: var(--mono); }',
    '#studio .opts button:hover, #studio .opts button:focus-visible { opacity: .85; outline: none; }',
    '#studio .create { font: 900 16px var(--ui); letter-spacing: .12em; text-transform: uppercase; color: var(--ink); background: var(--spine); border: 0; border-radius: 4px; min-height: 52px; cursor: pointer; box-shadow: 0 5px 0 #b97a06; margin-bottom: 5px; }',
    '#studio .create:active { transform: translateY(3px); box-shadow: 0 2px 0 #b97a06; }',
    '#studio .create:focus-visible, #studio .game button:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }',
    '#studio h2 { font: 700 11px var(--mono); text-transform: uppercase; letter-spacing: .12em; color: var(--dim); margin: 8px 0 -4px; }',
    '#studio .game { display: grid; grid-template-columns: 92px 1fr; gap: 12px; padding: 10px; align-items: center; }',
    '#studio .game canvas { width: 92px; height: 92px; border-radius: 3px; background: #14181d; display: block; }',
    '#studio .game .meta { display: flex; flex-direction: column; gap: 8px; min-width: 0; }',
    '#studio .game b { font: 800 17px var(--ui); } #studio .game small { font: 600 12px var(--mono); color: var(--dim); }',
    '#studio .row { display: flex; gap: 8px; flex-wrap: wrap; }',
    '#studio .game button { font: 700 13px var(--ui); color: var(--ink); background: var(--block-top); border: 0; border-radius: 3px; padding: 7px 12px; min-height: 38px; cursor: pointer; box-shadow: 0 3px 0 var(--edge); }',
    '#studio .game button.play { background: var(--ink); color: #eef1f4; box-shadow: 0 3px 0 #000; }',
    '#studio .game button:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--edge); }'].join('\n');
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'studio'; el.hidden = true; document.body.appendChild(el);
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // ---- what Greybox can build, as words that finish a sentence (the prompter reads each place back as that place)
  const PLACES = [
    ['a dungeon crawl', ['dungeon', 'crawl', 'cave', 'crypt']],
    ['a castle with locked doors, keys and a boss', ['castle', 'keep', 'fortress', 'keys', 'boss']],
    ['a twisting labyrinth', ['maze', 'labyrinth']],
    ['a cozy village with a shop', ['village', 'town', 'city', 'shop']],
    ['a hilly island to explore for gems', ['island', 'hills']],
    ['open fields to explore for treasure', ['fields', 'explore', 'treasure']],
    ['an arena fight', ['arena', 'fight', 'waves', 'horde']],
    ['a climbing course', ['climbing', 'course', 'platformer', 'parkour']],
    ['a spiral tower climb', ['tower', 'spiral']],
    ['a parkour run across the rooftops', ['rooftops', 'rooftop', 'roofs']],
    ['a platformer on floating stones in the sky', ['sky', 'floating', 'clouds']],
    ['an obstacle course race', ['obstacle', 'obstacles', 'race']]];
  const STARTS = ['A spooky', 'A cozy', 'An epic'];
  const LEADS = ['a', 'an', 'the', 'spooky', 'cozy', 'epic', 'bright', 'dark', 'creepy', 'calm'];
  const STEPS = [   // after the place, in this order: [words that mean the step is done, options]
    [['goblin', 'goblins', 'spider', 'spiders', 'archer', 'archers', 'ogre', 'ogres', 'enemies', 'monsters', 'peaceful', 'orcs', 'rats', 'bandits', 'zombies', 'skeletons', 'guards'],
      ['full of goblins', 'full of spiders', 'with archers', 'with ogres', 'with no enemies']],
    [['rain', 'storm', 'fog', 'snow', 'clear', 'sunny'], ['in the rain', 'in a storm', 'in thick fog', 'in the snow']],
    [['night', 'sunset', 'dawn', 'evening', 'morning', 'day'], ['at night', 'at sunset', 'at dawn']],
    [['easy', 'hard', 'normal'], ['Easy.', 'Hard.']]];
  const word = (t, w) => new RegExp('\\b' + w + '\\b', 'i').test(t);
  // the options for what is typed so far: { partial word, its length as typed, options }
  function suggest(text) {
    text = String(text || '');
    if (!text.trim()) return { partial: '', cut: 0, options: [] };   // nothing typed: nothing offered
    const tail = /\s$/.test(text) || !text ? '' : text.match(/(\S*)$/)[1], partial = tail.toLowerCase().replace(/[^a-z]/g, '');
    const before = text.slice(0, text.length - tail.length).toLowerCase(), blank = !before.trim();
    let pool;
    if (!PLACES.some((q) => q[1].some((w) => word(before, w)))) {
      const last = (before.trim().split(/\s+/).pop() || '').replace(/[^a-z]/g, '');
      if (blank) pool = PLACES.map((q) => q[0][0].toUpperCase() + q[0].slice(1)).concat(STARTS);
      else if (LEADS.includes(last)) pool = (last === 'a' || last === 'an' ? ['spooky', 'cozy', 'epic'] : []).concat(PLACES.map((q) => q[0].replace(/^(a|an) /, '')));
      else pool = PLACES.map((q) => q[0]);
    } else {
      const step = STEPS.find((q) => !q[0].some((w) => word(before + ' ' + (partial.length > 3 ? partial : ''), w)));
      pool = step ? step[1] : [];
    }
    const fits = (c) => { const lc = c.toLowerCase(); return !partial || lc.startsWith(partial) || (partial.length >= 2 && lc.split(/[\s,]+/).some((w) => w.startsWith(partial))); };
    const opts = [];
    for (const c of pool) if (fits(c) && !opts.includes(c)) opts.push(c);
    if (partial && blank) opts.sort((a, b) => (b.toLowerCase().startsWith(partial) ? 1 : 0) - (a.toLowerCase().startsWith(partial) ? 1 : 0));
    return { partial, cut: tail.length, options: opts.slice(0, 5) };
  }
  // the text with an option put in: it replaces the word being typed, or follows what is there
  function accept(text, option) {
    text = String(text || '');
    const s = suggest(text);
    let base = s.partial ? text.slice(0, text.length - s.cut) : text;
    base = base.replace(/\s+$/, '');
    let join = base ? ' ' : '';
    if (base && /^(in|at) /.test(option) && /[a-z]$/i.test(base) && !/\b(in|at) [^,.]*$/i.test(base.split(/[.,]/).pop() || '')) join = ', ';
    if (base && /^[A-Z].*\.$/.test(option)) join = /[.!?]$/.test(base) ? ' ' : '. ';
    if (/^(in|at) /.test(option) && /\b(in the|in a|in thick)\b[^,.]*$/i.test(base)) join = ' ';
    return base + join + option + ' ';
  }
  const S = { text: '', made: [] };
  // ---- making games
  let stamp = 0;
  function make(text, seed) {
    if (!gb.pitch) throw new Error('studio: the pitch kit is off');
    const plan = gb.pitch.planFromText(text), out = gb.pitch.build(plan, seed || undefined);
    out.game.pitch = text;
    return { id: Date.now().toString(36) + (stamp++), title: out.game.title, text, seed: out.seed, log: out.log, game: out.game, when: Date.now(),
      tags: [plan.foes.length ? plan.foes.map((f) => f.name + 's').join(' & ') : 'no foes', plan.weather !== 'clear' ? plan.weather : '', plan.difficulty !== 'normal' ? plan.difficulty : ''].filter(Boolean) };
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
  const LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 36 11.5 20 20 4 11.5Z" fill="#d9dde1"/><path d="M4 11.5 20 20v17L4 28.5Z" fill="#9aa0a7"/><path d="M36 11.5 20 20v17l16-8.5Z" fill="#7b8189"/><g stroke-linecap="round" stroke-width="1.6"><path d="M20 8.6v5.2" stroke="#ffb020"/><path d="M20 10.4l-3 1.8" stroke="#3d95ff"/><path d="M20 10.4l3 1.8" stroke="#ff5a52"/><path d="M20 13.8l-2 3" stroke="#3d95ff"/><path d="M20 13.8l2 3" stroke="#ff5a52"/></g><circle cx="20" cy="7.2" r="1.5" fill="#f2f3f5"/></svg>';
  const ghostOf = (s) => { const f = s.options[0]; if (!f) return ''; return s.partial && f.toLowerCase().startsWith(s.partial) ? f.slice(s.cut) : (S.text && !/\s$/.test(S.text) ? ' ' : '') + f; };
  const optsHtml = (s) => s.options.map((o, i) => '<button type="button" role="option" data-opt="' + i + '">' + esc(o) + '</button>').join('');
  function render() {
    const L = savedGames(), s = suggest(S.text);
    const h = ['<div class="wrap"><div class="brand">' + LOGO + '<div><b>GREYBOX</b><span class="dots" aria-hidden="true"><i style="background:var(--spine)"></i><i style="background:var(--left)"></i><i style="background:var(--right)"></i></span><span>Describe it. Play it.</span></div></div><div class="box block"><div class="field"><div class="ghost" aria-hidden="true">' + esc(S.text) + '<i>' + esc(ghostOf(s)) + '</i></div>' +
      '<textarea id="stPitch" aria-label="Describe your game" autocomplete="off" placeholder="Describe your game">' + esc(S.text) + '</textarea></div>' +
      '<div class="opts" role="listbox" aria-label="Ways to finish">' + optsHtml(s) + '</div>' +
      '<button type="button" class="create" data-a="create">Create</button></div>'];
    const card = (g) => '<div class="game block"><canvas data-map="' + esc(g.id) + '" aria-label="Map of ' + esc(g.title) + '"></canvas><div class="meta"><b>' + esc(g.title) + (g.take ? ' <small>v' + g.take + '</small>' : '') + '</b>' +
      '<div class="row"><button type="button" class="play" data-play="' + esc(g.id) + '">Play</button><button type="button" data-html="' + esc(g.id) + '">Get the HTML</button><button type="button" data-del="' + esc(g.id) + '" aria-label="Delete ' + esc(g.title) + '">✕</button></div></div></div>';
    if (L.length) h.push('<h2>Your games</h2>' + L.map(card).join(''));
    h.push('</div>');
    el.innerHTML = h.join('');
    for (const cv of el.querySelectorAll('canvas[data-map]')) { const g = findGame(cv.dataset.map); if (g) try { drawMap(cv, g.game); } catch (err) { /* a map that will not draw */ } }
  }
  function refreshOpts() {   // while typing only the ghost and the options change, so the box keeps its focus
    const s = suggest(S.text), g = el.querySelector('.ghost'), o = el.querySelector('.opts'); if (!g || !o) return;
    g.innerHTML = esc(S.text) + '<i>' + esc(ghostOf(s)) + '</i>';
    o.innerHTML = optsHtml(s);
  }
  function takeOpt(i) {
    const o = suggest(S.text).options[i]; if (!o) return;
    S.text = accept(S.text, o);
    const t = el.querySelector('#stPitch'); if (t) { t.value = S.text; t.focus(); t.setSelectionRange(S.text.length, S.text.length); }
    refreshOpts();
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
  el.addEventListener('input', (e) => { if (e.target.id === 'stPitch') { S.text = e.target.value; refreshOpts(); } });
  el.addEventListener('scroll', () => { const t = el.querySelector('#stPitch'), g = el.querySelector('.ghost'); if (t && g) g.scrollTop = t.scrollTop; }, true);
  el.addEventListener('keydown', (e) => {
    if (e.target.id !== 'stPitch') return;
    const t = e.target, atEnd = t.selectionStart === t.value.length;
    if ((e.key === 'Tab' || (e.key === 'ArrowRight' && atEnd)) && suggest(S.text).options.length) { e.preventDefault(); takeOpt(0); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); el.querySelector('[data-a=create]').click(); }
  });
  el.addEventListener('click', (e) => {   // plain clicks: a tap handler here would stop the box taking focus (and the page scrolling) on a phone
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.opt !== undefined) { takeOpt(+d.opt); return; }
    if (d.a === 'create') {
      const t = ((el.querySelector('#stPitch') || {}).value || S.text).trim();
      if (!t) { const f = el.querySelector('#stPitch'); if (f) f.focus(); return; }
      try { create(t); S.text = ''; } catch (err) { S.text = t; gb.ui.toast('Could not build that: ' + err.message); }
      render(); const g = el.querySelector('.game'); if (g) g.scrollIntoView({ block: 'start', behavior: 'smooth' }); return;
    }
    if (d.play) { const g = findGame(d.play); if (g) playGame(g); return; }
    if (d.html) { const g = findGame(d.html); if (g) saveHtml(g.game, g.title); return; }
    if (d.del) { forget(d.del); render(); }
  });
  gb.input.action('studioHome', { keys: [], hint: '', players: 'one', touch: { label: 'Studio', menu: true, pin: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('studioHome')) showStudio(el.hidden); });
  // at start: straight into the game after Play, otherwise the studio
  let playing = false; try { playing = sessionStorage.getItem('greybox2-studio-play') === '1'; sessionStorage.removeItem('greybox2-studio-play'); } catch (err) { /* blocked */ }
  gb.on('started', () => { if (!playing) showStudio(true); });
  return { S, make, create, html, suggest, accept, drawMap, savedGames,
    kit: { studioHome: (on) => showStudio(on !== false), studioBuild: (text, seed) => { const r = make(text, seed); keepGame(r); S.made.unshift(r); return { title: r.title, log: r.log }; },
      studioCreate: (text) => create(text).map((g) => ({ id: g.id, title: g.title, tags: g.tags })), studioSuggest: (text) => suggest(text).options,
      studioAccept: (text, option) => accept(text, option), studioHtml: (game) => html(game) } };
});
