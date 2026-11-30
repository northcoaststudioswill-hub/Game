/* ACCESS: accessibility options, for every greybox game, kept on the device for all of them.

     Text size        everything on screen (HUD, side panel, talk box, tips, menus) from 80% to 180%
     Colours          colour-blind assistance (red-green weak or blind, blue-yellow) by shifting colours so they stay
                      apart, or high contrast (solid dark panels, white text, a crisper picture)
     Captions         sounds written on screen with where they come from: "[thud] ←", "[thunder]"
     Easy mode        half the harm, longer safe moments after a hit
     Tap to hold      sprint, crouch and aim stay on with one tap and off with the next; a longer hold time on
                      buttons that are held
     Less motion      no camera shake, no flashes, calmer menus and notes
     Buttons          change any key or controller button: tap Change, then press the new one

   Menu > Accessibility (and Settings in the pause menu). A game can set its own starting values:
     "access": { "textScale": 1.2, "captions": true }. kit.access() -> the options, kit.setAccess(name, value). */
GB.module('access', { needs: ['ui', 'input', 'camera', 'hero'], uses: ['health', 'weather', 'menus'] }, (gb) => {
  const I = gb.input, KEY = 'greybox2-access';
  const DEF = { textScale: 1, colors: 'none', captions: false, easy: false, tapToHold: false, holdTime: 0.5, lessMotion: false, remap: {} };
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (err) { saved = {}; }
  const A = Object.assign({}, DEF, gb.config.access || {}, saved);
  const keep = () => { const o = {}; for (const k of Object.keys(DEF)) if (JSON.stringify(A[k]) !== JSON.stringify(DEF[k])) o[k] = A[k]; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (err) { /* storage blocked */ } };
  // ---- colour assistance: daltonize matrices (simulated colour-blind view, then the lost difference moved to colours that stay apart)
  const SIM = { protan: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]], deutan: [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]], tritan: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]] };
  const SHIFT = [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]];
  function daltonize(S) {   // C = I + SHIFT * (I - S)
    const D = [0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === c ? 1 : 0) - S[r][c]));
    const M = [0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === c ? 1 : 0) + [0, 1, 2].reduce((s, k) => s + SHIFT[r][k] * D[k][c], 0)));
    return M.map((row) => row.map((v) => v.toFixed(3)).join(' ') + ' 0 0').join(' ') + ' 0 0 0 1 0';
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
  svg.innerHTML = Object.keys(SIM).map((k) => '<filter id="gbcb-' + k + '" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="' + daltonize(SIM[k]) + '"/></filter>').join('');
  document.body.appendChild(svg);
  const css = document.createElement('style');
  css.textContent = `
  body.cb-protan #view, body.cb-protan #hud, body.cb-protan #side { filter: url(#gbcb-protan); }
  body.cb-deutan #view, body.cb-deutan #hud, body.cb-deutan #side { filter: url(#gbcb-deutan); }
  body.cb-tritan #view, body.cb-tritan #hud, body.cb-tritan #side { filter: url(#gbcb-tritan); }
  body.hicontrast #view { filter: contrast(1.18) saturate(1.15); }
  body.hicontrast #side .sq, body.hicontrast #side .n, body.hicontrast #info, body.hicontrast #hud .counter, body.hicontrast #talk, body.hicontrast #tip, body.hicontrast #prompt { background: #000 !important; color: #fff !important; border-color: #fff !important; }
  body.lessmotion *, body.lessmotion *::before, body.lessmotion *::after { animation-duration: .001s !important; transition-duration: .001s !important; }
  #captions { position: fixed; z-index: 11; left: 50%; transform: translateX(-50%); bottom: calc(86px + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; align-items: center; gap: 4px; pointer-events: none; }
  #captions div { background: rgba(0,0,0,.78); color: #fff; font: 700 15px system-ui, sans-serif; padding: 4px 12px; border-radius: 6px; transition: opacity .4s; }
  body.touch #captions { bottom: calc(190px + env(safe-area-inset-bottom, 0px)); }
  #accessSheet .tslider select, #accessSheet .tslider input[type=checkbox] { justify-self: start; }
  #accessSheet .map { display: grid; grid-template-columns: 1fr auto auto; gap: 6px 8px; align-items: center; font-size: 12.5px; }
  #accessSheet .map button { min-width: 74px; }`;
  document.head.appendChild(css);
  const ZOOM = ['#hud', '#side', '#talk', '#tip', '#info', '#toast', '#prompt', '#captions', '#gbmenu', '.sheet .card', '#questtrack', '#maker'];
  const zoomCss = document.createElement('style'); document.head.appendChild(zoomCss);
  function apply() {
    const b = document.body.classList;
    for (const k of Object.keys(SIM)) b.toggle('cb-' + k, A.colors === k);
    b.toggle('hicontrast', A.colors === 'contrast'); b.toggle('lessmotion', !!A.lessMotion);
    zoomCss.textContent = A.textScale !== 1 ? ZOOM.join(', ') + ' { zoom: ' + A.textScale + '; }' : '';
    if (gb.health) { gb.health.MOD.taken = A.easy ? 0.5 : 1; }
    for (const n of ['sprint', 'crouch', 'aim', 'guard']) if (I.actionInfo(n)) I.tapToHold(n, !!A.tapToHold);
    if (gb.settings.input) gb.settings.input.values.holdTime = A.holdTime;
    for (const [n, b2] of Object.entries(A.remap || {})) I.rebind(n, b2);
    capEl.hidden = !A.captions;
  }
  // ---- captions
  const capEl = document.createElement('div'); capEl.id = 'captions'; document.body.appendChild(capEl);
  const WORD = { bonk: 'thud', thunk: 'thump', ring: 'chime', hiss: 'hiss', screech: 'screech', kick: 'kick', clack: 'clack', flag: 'fanfare', all: 'cheering', splash: 'splash', thud: 'thud', whoosh: 'whoosh', crash: 'crash', snap: 'snap', boom: 'boom', zap: 'zap', bark: 'barking', growl: 'growl' };
  const CAPS = [];
  gb.on('sound', (name, k, pos) => {
    if (!A.captions) return;
    const w = WORD[name] || (/step|click|tick/.test(name) ? null : name.replace(/[:_-]/g, ' '));
    if (!w) return;
    let dir = '';
    const h = gb.hero.hero;
    if (pos && h && h.state) {
      const dx = pos.x - h.state.pos.x, dz = pos.z - h.state.pos.z, d = Math.hypot(dx, dz);
      if (d > 30) return;
      if (d > 2) {
        const yaw = gb.camera.cam.yaw + Math.PI, a = Math.atan2(dx, dz) - yaw, r = Math.atan2(Math.sin(a), Math.cos(a));
        dir = Math.abs(r) < 0.6 ? ' ↑' : Math.abs(r) > 2.5 ? ' ↓' : r > 0 ? ' ←' : ' →';
      }
    }
    const text = '[' + w + ']' + dir, now = performance.now(), same = CAPS.find((c) => c.base === text && now - c.t < 1500);
    if (same) { same.n++; same.t = now; same.el.textContent = text.replace(']', ' ×' + same.n + ']'); return; }
    const el = document.createElement('div'); el.textContent = text; capEl.appendChild(el);
    CAPS.push({ base: text, el, t: now, n: 1 });
    while (CAPS.length > 3) CAPS.shift().el.remove();
  });
  gb.on('weather', (k) => { if (A.captions && k === 'storm') { const el = document.createElement('div'); el.textContent = '[storm coming]'; capEl.appendChild(el); CAPS.push({ base: '', el, t: performance.now(), n: 1 }); } });
  gb.phase('ui', () => {
    const now = performance.now();
    for (let i = CAPS.length - 1; i >= 0; i--) { const c = CAPS[i]; if (now - c.t > 2600) { c.el.remove(); CAPS.splice(i, 1); } else if (now - c.t > 2100) c.el.style.opacity = '0'; }
    if (A.lessMotion) { gb.camera.cam.shake = 0; if (gb.weather) gb.weather.W.flash = 0; }
  });
  // ---- the sheet
  const sheet = gb.ui.sheet('accessSheet', 'Accessibility', () => render(), { side: true });
  let waiting = null;
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function render() {
    const row = (label, input) => '<div class="tslider"><span>' + label + '</span>' + input + '<output></output></div>';
    const check = (k) => '<input type="checkbox" data-k="' + k + '"' + (A[k] ? ' checked' : '') + '>';
    const h = ['<h2>Seeing</h2>',
      row('Text size', '<input type="range" data-k="textScale" min="0.8" max="1.8" step="0.1" value="' + A.textScale + '">').replace('<output></output>', '<output>' + Math.round(A.textScale * 100) + '%</output>'),
      row('Colours', '<select data-k="colors">' + [['none', 'As made'], ['deutan', 'Green-weak / blind'], ['protan', 'Red-weak / blind'], ['tritan', 'Blue-yellow'], ['contrast', 'High contrast']].map((q) => '<option value="' + q[0] + '"' + (A.colors === q[0] ? ' selected' : '') + '>' + q[1] + '</option>').join('') + '</select>'),
      row('Less motion', check('lessMotion')),
      '<h2>Hearing</h2>', row('Captions for sounds', check('captions')),
      '<h2>Playing</h2>', row('Easy mode (half harm)', check('easy')), row('Tap to hold (sprint, crouch, aim)', check('tapToHold')),
      row('Hold time', '<input type="range" data-k="holdTime" min="0.25" max="1.5" step="0.05" value="' + A.holdTime + '">').replace('<output></output>', '<output>' + A.holdTime.toFixed(2) + ' s</output>'),
      '<h2>Buttons</h2>', waiting ? '<p class="note"><b>Press the new ' + (waiting.kind === 'key' ? 'key' : 'controller button') + ' for "' + esc(waiting.hint) + '"…</b></p>' : '<p class="note">Tap Change, then press the new key or controller button.</p>',
      '<div class="map">' + I.bindings().filter((b) => b.hint).map((b) => '<span>' + esc(b.hint) + '</span><button type="button" data-a="key" data-n="' + b.name + '">' + esc(b.keys.length ? I.keyName(b.keys[0]) : '–') + '</button><button type="button" data-a="pad" data-n="' + b.name + '">' + esc(b.pad !== null ? I.padName(b.pad) : b.padHold !== null ? 'Hold ' + I.padName(b.padHold) : '–') + '</button>').join('') + '</div>',
      '<div class="row"><button type="button" data-a="reset">Reset everything</button></div>'];
    sheet.body.innerHTML = h.join('');
  }
  sheet.body.addEventListener('input', (e) => {
    const k = e.target.dataset.k; if (!k) return;
    A[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value;
    apply(); keep();
    const o = e.target.parentNode.querySelector('output'); if (o && k === 'textScale') o.textContent = Math.round(A.textScale * 100) + '%'; if (o && k === 'holdTime') o.textContent = A.holdTime.toFixed(2) + ' s';
  });
  sheet.body.addEventListener('change', (e) => { const k = e.target.dataset.k; if (k && e.target.type !== 'range') { A[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; apply(); keep(); } });
  gb.ui.tap(sheet.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    if (el.dataset.a === 'reset') { const was = A.remap; Object.assign(A, DEF, { remap: {} }); try { localStorage.removeItem(KEY); } catch (err) { /* blocked */ } apply(); if (Object.keys(was || {}).length) gb.ui.toast('Buttons go back to normal when the game is opened again'); render(); return; }
    const n = el.dataset.n, b = I.bindings().find((q) => q.name === n); if (!b) return;
    waiting = { kind: el.dataset.a, name: n, hint: b.hint }; render();
    I.captureNext((got) => {
      const r = Object.assign({}, A.remap[n] || {});
      if (got.key && waiting.kind === 'key') r.keys = [got.key];
      else if (got.pad !== undefined && waiting.kind === 'pad') { if (b.padHold !== null && b.pad === null) r.padHold = got.pad; else r.pad = got.pad; }
      else { const msg = waiting.kind === 'key' ? 'That was not a key' : 'Press a button on the controller'; waiting = null; render(); gb.ui.toast(msg); return; }
      A.remap = Object.assign({}, A.remap, { [n]: r }); waiting = null; apply(); keep(); render();
    });
  });
  I.action('accessibility', { keys: [], hint: '', players: 'one', touch: { label: 'Accessibility', menu: true } });
  gb.phase('input', () => { if (I.one.pressed('accessibility')) sheet.toggle(); });
  gb.on('started', apply);
  apply();
  return { A, apply,
    kit: {
      access: () => JSON.parse(JSON.stringify(A)), setAccess: (k, v) => { if (!(k in DEF)) return false; A[k] = v; apply(); keep(); return true; },
      accessSheet: (open) => (open === false ? sheet.close() : sheet.open()), resetAccess: () => { Object.assign(A, DEF, { remap: {} }); try { localStorage.removeItem(KEY); } catch (err) { /* blocked */ } apply(); }
    } };
});
