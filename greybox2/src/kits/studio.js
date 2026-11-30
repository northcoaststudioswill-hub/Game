/* STUDIO: the Greybox main page, first version. A prompt box: describe a game, Build makes it with the kits
   (kits/pitch), Preview plays it right here, and "Get the HTML" saves it as one file that opens anywhere (the engine,
   three.js and the game inside). The Home button (Menu) comes back here. studio.html switches it on.

   The game being made is kept on this device (localStorage "greybox2-studio-current"); studio.html loads it at start.
   kit.studioHome(open), kit.studioBuild(text, seed) -> { title, log }, kit.studioHtml() -> the game as one HTML page. */
GB.module('studio', { needs: ['ui', 'input'], uses: ['pitch', 'checker', 'menus'], on: false }, (gb) => {
  const KEY = 'greybox2-studio-current';
  const css = document.createElement('style');
  css.textContent = `
  #studio { position: fixed; inset: 0; z-index: 40; overflow: auto; background: #15191e; color: #e6e9ec; font: 15px/1.5 system-ui, -apple-system, sans-serif;
    padding: calc(18px + env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) calc(24px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); box-sizing: border-box; }
  #studio .wrap { max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
  #studio h1 { font: 800 28px system-ui, sans-serif; margin: 0; letter-spacing: -.01em; } #studio h1 span { color: #ffb020; }
  #studio p { margin: 0; color: #a9b2bc; }
  #studio textarea { width: 100%; box-sizing: border-box; min-height: 110px; font: 16px/1.45 system-ui, sans-serif; color: #e6e9ec; background: #0f1317; border: 1px solid #343b44; border-radius: 10px; padding: 12px; resize: vertical; }
  #studio .row { display: flex; gap: 8px; flex-wrap: wrap; }
  #studio button { font: 700 15px system-ui, sans-serif; color: #e6e9ec; background: #262c34; border: 1px solid #3a424c; border-radius: 10px; padding: 11px 16px; cursor: pointer; min-height: 44px; }
  #studio button.main { background: #ffb020; color: #16191d; border-color: #ffb020; }
  #studio button.chip { font-weight: 600; font-size: 13px; padding: 7px 11px; min-height: 0; }
  #studio .card { background: #1d2228; border: 1px solid #2c333b; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 8px; }
  #studio .card b { color: #ffb020; font-size: 18px; } #studio .log div { color: #c9ced4; font-size: 14px; } #studio .log em { color: #8fd3c9; font-style: normal; }
  #studio .warn { color: #ffb020; } #studio .ok { color: #6fe08a; }`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'studio'; el.hidden = true; document.body.appendChild(el);
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const EXAMPLES = ['A spooky dungeon crawler where you play as an old knight with a grey beard, fighting goblins and spiders to find the way out.',
    'A cozy village called Mossbrook where you help the elder and the merchant, collect coins and buy a potion. Rainy evening.',
    'An epic arena with hordes of orcs and a few ogres. Hard.', 'A town with a shop and a dungeon nearby full of rats and bandits, at night.'];
  const S = { text: '', last: null, seed: 0 };
  try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c) S.text = c.pitch || ''; } catch (err) { /* storage blocked */ }
  function render() {
    const cur = gb.game;
    const h = ['<div class="wrap"><h1><span>Greybox</span> studio</h1><p>Describe a game. Greybox builds it with its tools, on this device. Then preview it here, or save it as one HTML file.</p>',
      '<textarea id="stPitch" placeholder="A cozy village where you help the elder, collect coins and fight a few rats at night.">' + esc(S.text) + '</textarea>',
      '<div class="row">' + EXAMPLES.map((q, i) => '<button type="button" class="chip" data-ex="' + i + '">' + esc(q.split(/[,.]/)[0]) + '</button>').join('') + '</div>',
      '<div class="row"><button type="button" class="main" data-a="build">Build it</button>' + (S.last ? '<button type="button" data-a="again">Try another version</button>' : '') + '</div>'];
    if (S.last) {
      h.push('<div class="card"><b>' + esc(S.last.title) + '</b><div class="log">' + S.last.log.map((l) => '<div><em>' + esc(l.tool) + '</em> ' + esc(l.did) + '</div>').join('') + '</div>' +
        (S.last.check ? '<div class="' + (S.last.check.errors ? 'warn' : 'ok') + '">' + (S.last.check.errors ? S.last.check.errors + ' problem(s) found by the checker' : 'The checker found no problems.') + '</div>' : '') +
        '<div class="row"><button type="button" class="main" data-a="preview">Preview the game</button><button type="button" data-a="html">Get the HTML</button></div></div>');
    } else if (cur && cur.pitch) {
      h.push('<div class="card"><b>' + esc(cur.title) + '</b><p>The game you made last.</p><div class="row"><button type="button" class="main" data-a="play">Play it</button><button type="button" data-a="html">Get the HTML</button></div></div>');
    }
    h.push('</div>');
    el.innerHTML = h.join('');
  }
  function build(text, seed) {
    if (!gb.pitch) throw new Error('studio: the pitch kit is off');
    const out = gb.pitch.build(gb.pitch.planFromText(text), seed || undefined);
    out.game.pitch = text;
    try { localStorage.setItem(KEY, JSON.stringify(out.game)); } catch (err) { gb.ui.toast('Could not keep the game on this device'); }
    S.last = { title: out.game.title, log: out.log, seed: out.seed, game: out.game, check: null };
    return S.last;
  }
  function showStudio(on) {
    el.hidden = on === false;
    document.body.classList.toggle('menu-up', !el.hidden);
    gb.freeze('studio', !el.hidden);
    if (!el.hidden) render();
  }
  // the game as one HTML page: this page's look and layout, three.js, the engine and the game, all inline
  async function html(game) {
    game = game || (S.last && S.last.game) || gb.game;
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
  async function saveHtml() {
    let text;
    try { text = await html(); } catch (err) { gb.ui.toast('Could not gather the files here (open the studio from its link or a web server)'); return; }
    const name = ((S.last && S.last.title) || gb.game.title || 'game').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.html';
    const C = window.claude;
    if (C && C.use) { try { const d = await C.use('downloads'); if (d) { await d.save({ filename: name, data: text }); return; } } catch (err) { if (err && err.code === 'cancelled') return; } }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/html' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    catch (err) { gb.ui.toast('Could not save the file here'); }
  }
  el.addEventListener('input', (e) => { if (e.target.id === 'stPitch') S.text = e.target.value; });
  gb.ui.tap(el, (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ex !== undefined) { S.text = EXAMPLES[+b.dataset.ex]; render(); return; }
    const a = b.dataset.a;
    if (a === 'build' || a === 'again') {
      const t = (el.querySelector('#stPitch') || {}).value || S.text; S.text = t;
      if (!t.trim()) { gb.ui.toast('Describe your game first'); return; }
      try { build(t, a === 'again' ? (S.last ? S.last.seed + 101 : 0) : 0); } catch (err) { gb.ui.toast('Could not build that: ' + err.message); }
      render();
    }
    if (a === 'preview' || a === 'play') { try { sessionStorage.setItem('greybox2-studio-play', '1'); } catch (err) { /* blocked */ } location.reload(); }
    if (a === 'html') saveHtml();
  });
  gb.input.action('studioHome', { keys: [], hint: '', players: 'one', touch: { label: 'Studio', menu: true, pin: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('studioHome')) showStudio(el.hidden); });
  // at start: straight into the game after Preview, otherwise the studio
  let play = false; try { play = sessionStorage.getItem('greybox2-studio-play') === '1'; sessionStorage.removeItem('greybox2-studio-play'); } catch (err) { /* blocked */ }
  gb.on('started', () => { if (!play) showStudio(true); });
  return { S, build, html,
    kit: { studioHome: (on) => showStudio(on !== false), studioBuild: (text, seed) => { const r = build(text, seed); return { title: r.title, log: r.log }; }, studioHtml: (game) => html(game) } };
});
