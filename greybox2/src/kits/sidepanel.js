/* SIDE PANEL: the left side of the screen as a game's information column, the way many games lay it out:

     quest      the quest being followed (kits/quests) or the mission step (kits/missions): goals ticked off, counts
                with a bar; tap it to open the journal
     feed       notifications that slide in and fade: pickups (coins add up: "+12 Coins"), new quests, goals done,
                achievements, checkpoints, saves; and every toast, so messages stop covering the middle of the screen
     buttons    what can be pressed right now, with the button drawn for the device in use: a key cap on a keyboard,
                A / B / X / Y in their colours on a controller, the touch button's label on a phone. What you can
                interact with comes first ("E  Open shop"); then the game's list

   A game switches it on with "modules": { "sidepanel": true } (new games start with it on) and can say more:
     "sidepanel": { "quest": true, "feed": true, "buttons": ["jump", "sprint", "crouch", "roll"], "toasts": true, "labels": { "roll": "dodge" } }
   kit.notify(text, { icon, kind: 'good' | 'warn' | 'gold' | 'info', time }), kit.sideButtons([actions]), kit.sideLabel(action, label),
   kit.sidePanel(false | true).
   Its look: Menu > Panel style (or kit.sideStyleSheet()) has sliders and pickers for text size, opacity, shadow and font,
   panel opacity, width, roundness, spacing, stripe and size on phones, the colours (accent, text, panel, good, warning,
   info) and how long notifications stay and how many show. Kept on the device; "Copy for the game file" makes it the
   game's own: "sidepanel": { "style": { "size": 14, "accent": "#5ad1ff", "opacity": 0.5, ... } }. kit.sideStyle({ ... }). */
GB.module('sidepanel', { needs: ['ui', 'input', 'character', 'hero'], uses: ['quests', 'missions', 'interact', 'hud'], on: false }, (gb) => {
  const I = gb.input;
  const CFG = Object.assign({ quest: true, feed: true, buttons: ['jump', 'sprint', 'crouch', 'roll'], toasts: true, labels: {} }, gb.config.sidepanel || {});
  // ---- the look, all in CSS variables so every slider shows at once
  const STYLE0 = { size: 12.5, width: 232, opacity: 0.75, textOpacity: 1, radius: 8, gap: 10, stripe: 3, shadow: 0.6, font: 'system', bold: true,
    accent: '#ffb020', text: '#f2f4f6', panel: '#101317', good: '#6fe08a', warn: '#ff6a5a', info: '#7fb8ff', feedTime: 4, feedMax: 5, phoneScale: 0.88 };
  const FONTS = { system: 'system-ui, -apple-system, "Segoe UI", sans-serif', rounded: 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif',
    serif: 'ui-serif, Georgia, "Times New Roman", serif', mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', condensed: '"Arial Narrow", "Roboto Condensed", system-ui, sans-serif' };
  const SKEY = 'greybox2-sidestyle:' + (gb.game.title || 'greybox');
  let stored = {}; try { stored = JSON.parse(localStorage.getItem(SKEY) || '{}'); } catch (err) { /* storage blocked */ }
  const ST = Object.assign({}, STYLE0, CFG.style || {}, stored);
  const css = document.createElement('style');
  css.textContent = `
  #side { --sp-k: 1; position: fixed; z-index: 6; left: max(12px, env(safe-area-inset-left, 0px)); top: 30vh; width: calc(var(--sp-width) * var(--sp-k) * 1px);
    display: flex; flex-direction: column; gap: calc(var(--sp-gap) * var(--sp-k) * 1px); overflow: hidden;
    font: var(--sp-weight) calc(var(--sp-size) * var(--sp-k) * 1px)/1.35 var(--sp-font); color: rgb(var(--sp-text-rgb) / var(--sp-text-alpha)); pointer-events: none; text-shadow: 0 1px 2px rgb(0 0 0 / var(--sp-shadow)); }
  #side .sq { background: linear-gradient(90deg, rgb(var(--sp-panel) / var(--sp-alpha)), rgb(var(--sp-panel) / calc(var(--sp-alpha) * .45))); border-left: calc(var(--sp-stripe) * 1px) solid var(--sp-accent);
    border-radius: 0 calc(var(--sp-radius) * 1px) calc(var(--sp-radius) * 1px) 0; padding: .55em .8em; pointer-events: auto; cursor: pointer; }
  #side .sq b { display: block; color: var(--sp-accent); font-size: 1.05em; margin-bottom: 3px; }
  #side .sq .g { display: grid; grid-template-columns: 1.1em 1fr auto; gap: 5px; align-items: center; margin: 2px 0; font-weight: 500; }
  #side .sq .g.done { opacity: .55; } #side .sq .g.done span { text-decoration: line-through; }
  #side .sq .g i { width: .8em; height: .8em; border: 1.5px solid var(--sp-text); border-radius: 3px; display: inline-block; }
  #side .sq .g.done i { background: var(--sp-good); border-color: var(--sp-good); }
  #side .sq .g em { font-style: normal; font-variant-numeric: tabular-nums; opacity: .85; }
  #side .sq .bar { grid-column: 2 / 4; height: 3px; background: rgb(255 255 255 / .18); border-radius: 2px; overflow: hidden; }
  #side .sq .bar u { display: block; height: 100%; background: var(--sp-accent); }
  #side .sn { display: flex; flex-direction: column; gap: 4px; }
  #side .n { display: flex; gap: .6em; align-items: center; background: rgb(var(--sp-panel) / var(--sp-alpha)); border-left: calc(var(--sp-stripe) * 1px) solid var(--sp-info);
    border-radius: 0 calc(var(--sp-radius) * .9px) calc(var(--sp-radius) * .9px) 0; padding: .4em .7em; animation: sideIn .22s ease-out; transition: opacity .4s, transform .4s; }
  #side .n.out { opacity: 0; transform: translateX(-16px); }
  #side .n s { text-decoration: none; width: 1.2em; text-align: center; flex: none; }
  #side .n.good { border-color: var(--sp-good); } #side .n.warn { border-color: var(--sp-warn); } #side .n.gold { border-color: var(--sp-accent); } #side .n.gold s { color: var(--sp-accent); }
  #side .sb { display: flex; flex-direction: column; gap: 4px; }
  #side .b { display: flex; gap: .6em; align-items: center; font-weight: 500; }
  #side .b.use { font-weight: 700; }
  #side kbd { min-width: 1.75em; height: 1.75em; box-sizing: border-box; padding: 0 .45em; display: inline-flex; align-items: center; justify-content: center; flex: none;
    font: 700 .88em system-ui, sans-serif; color: #16191d; background: #eef1f4; border-radius: calc(var(--sp-radius) * .6px); box-shadow: 0 2px 0 #9aa3ad; text-shadow: none; }
  #side kbd.pad { border-radius: 50%; width: 1.75em; padding: 0; color: #fff; box-shadow: none; }
  #side kbd.pA { background: #3fae4a; } #side kbd.pB { background: #d8453b; } #side kbd.pX { background: #3a7bd5; } #side kbd.pY { background: #e2b62e; color: #16191d; }
  #side kbd.pill { border-radius: 1em; width: auto; padding: 0 .55em; background: #4a525c; color: #fff; }
  #side kbd.touch { background: rgb(255 255 255 / .16); color: #fff; box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / .7); border-radius: 1em; }
  @keyframes sideIn { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { #side .n { animation: none; transition: none; } }
  body.sidepanel.sidequest #questtrack { display: none !important; }
  body.sidepanel.sidetoast #toast { display: none !important; }
  body.sidepanel.sideprompt #prompt { display: none !important; }
  body.editing #side, body.scene #side, body.menu-up #side, body.maker #side { display: none; }
  body.sidepanel.sideprompt #hints { display: none; }
  @media (max-height: 500px), (max-width: 700px) { body.sidepanel.touch #info { display: none !important; } #side { --sp-k: var(--sp-phone); } }
  #sideStyle .tslider input[type=color] { width: 100%; height: 28px; border: 1px solid var(--panel-line); border-radius: 6px; background: #11151a; padding: 1px; }
  #sideStyle .tslider select { width: 100%; }`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'side';
  root.innerHTML = '<div class="sq" hidden></div><div class="sb"></div><div class="sn"></div>';
  document.body.appendChild(root);
  const hexRgb = (h) => { const n = parseInt(String(h).replace('#', ''), 16) || 0; return ((n >> 16) & 255) + ' ' + ((n >> 8) & 255) + ' ' + (n & 255); };
  function applyStyle() {
    const r = root.style, v = (k, x) => r.setProperty('--sp-' + k, String(x));
    v('size', ST.size); v('width', ST.width); v('alpha', ST.opacity); v('text-alpha', ST.textOpacity); v('radius', ST.radius); v('gap', ST.gap); v('stripe', ST.stripe);
    v('shadow', ST.shadow); v('font', FONTS[ST.font] || FONTS.system); v('weight', ST.bold ? 600 : 400); v('phone', ST.phoneScale);
    v('accent', ST.accent); v('text', ST.text); v('text-rgb', hexRgb(ST.text)); v('panel', hexRgb(ST.panel)); v('good', ST.good); v('warn', ST.warn); v('info', ST.info);
  }
  applyStyle();
  const qEl = root.querySelector('.sq'), nEl = root.querySelector('.sn'), bEl = root.querySelector('.sb');
  const S = { on: true, buttons: CFG.buttons.slice(), labels: Object.assign({}, CFG.labels), feed: [], lastQ: '', lastB: '' };
  const classes = () => {
    document.body.classList.toggle('sidepanel', S.on); document.body.classList.toggle('sidequest', S.on && CFG.quest);
    document.body.classList.toggle('sidetoast', S.on && CFG.feed && CFG.toasts); document.body.classList.toggle('sideprompt', S.on && !!CFG.buttons);
    root.hidden = !S.on;
  };
  classes();
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ---- the quest card
  function questHtml() {
    const qs = gb.kit.quests ? gb.kit.quests() : [], id = gb.kit.trackedQuest ? gb.kit.trackedQuest() : null, q = qs.find((x) => x.id === id && x.state === 'active');
    if (q) return '<b>' + esc(q.title) + '</b>' + (S.compact ? [q.goals.find((g) => !g.done) || q.goals[0]] : q.goals).map((g) => '<div class="g' + (g.done ? ' done' : '') + '"><i></i><span>' + esc(g.text) + '</span>' + (g.n > 1 ? '<em>' + g.have + '/' + g.n + '</em><div class="bar"><u style="width:' + Math.round(100 * g.have / g.n) + '%"></u></div>' : '<em></em>') + '</div>').join('');
    const M = gb.missions && gb.missions.MISSIONS.active;
    if (M) { const st = M.steps[M.step]; return '<b>' + esc(M.title) + '</b><div class="g"><i></i><span>' + esc(st ? st.text || 'Keep going' : 'Keep going') + '</span><em>' + (M.step + 1) + '/' + M.steps.length + '</em></div>'; }
    return '';
  }
  gb.ui.tap(qEl, () => { if (gb.kit.journal) gb.kit.journal(true); });

  // ---- the feed
  const ICON = { good: '✓', warn: '!', gold: '★', info: '•', pick: '+', quest: '!' };
  function notify(text, opts) {
    if (!S.on || !CFG.feed || !text) return null;
    opts = opts || {};
    text = String(text);
    const now = performance.now();
    const same = S.feed.find((f) => f.text === text && now - f.born < 1200);
    if (same) { same.until = now + (opts.time || ST.feedTime) * 1000; return same; }
    let kind = opts.kind;
    if (!kind) kind = /^★/.test(text) ? 'gold' : /^(✓|Quest done|.*complete!)/.test(text) ? 'good' : /^New quest|^\+/.test(text) ? 'gold' : /failed|Down!|Not enough|Could not/.test(text) ? 'warn' : 'info';
    const el = document.createElement('div'); el.className = 'n ' + kind;
    const icon = opts.icon || (/^[★✓+]/.test(text) ? '' : ICON[kind]);
    el.innerHTML = (icon ? '<s>' + esc(icon) + '</s>' : '') + '<span>' + esc(text) + '</span>';
    nEl.prepend(el);
    const f = { el, text, born: now, until: now + (opts.time || ST.feedTime) * 1000, key: opts.key || null, count: opts.count || 0 };
    S.feed.unshift(f);
    while (S.feed.length > ST.feedMax) drop(S.feed[S.feed.length - 1]);
    return f;
  }
  function drop(f) { const i = S.feed.indexOf(f); if (i >= 0) S.feed.splice(i, 1); f.el.classList.add('out'); setTimeout(() => f.el.remove(), 420); }
  if (CFG.toasts) gb.on('toast', (text) => notify(text));
  gb.on('picked', (c, what, n) => {   // coins add up into one line; goods and items say themselves in a toast already
    if (c.player !== 0 || what !== 'coin') return;
    const now = performance.now(), f = S.feed.find((q) => q.key === 'coin' && now - q.born < 2500);
    const label = (gb.config.economy && gb.config.economy.currency) || 'Coins';
    if (f) { f.count += n; f.born = now; f.until = now + 3500; f.text = '+' + f.count + ' ' + label; f.el.querySelector('span').textContent = f.text; return; }
    notify('+' + n + ' ' + label, { key: 'coin', count: n, time: 3.5, kind: 'gold' });
  });
  gb.on('questProgress', (id, gi) => {
    const q = gb.kit.quests && gb.kit.quests().find((x) => x.id === id), g = q && q.goals[gi];
    if (g && g.n > 1 && !g.done) notify(g.text + '  ' + g.have + '/' + g.n, { icon: '›', kind: 'info', time: 2.5 });
  });
  gb.on('save', (slot) => { if (slot !== 'auto') notify('Saved', { kind: 'good', icon: '✓', time: 2 }); });

  // ---- the buttons
  const PAD_CLASS = { A: 'pad pA', B: 'pad pB', X: 'pad pX', Y: 'pad pY' };
  function glyph(binding, dev) {
    if (!binding) return '';
    if (dev === 'pad') {
      const hold = /^Hold /.test(binding), b = binding.replace(/^Hold /, '');
      const cls = PAD_CLASS[b] || 'pill';
      const short = { 'D-pad up': '↑', 'D-pad down': '↓', 'D-pad left': '←', 'D-pad right': '→', 'L stick click': 'L3', 'R stick click': 'R3' }[b] || b;
      return (hold ? '<kbd class="pill">hold</kbd>' : '') + '<kbd class="' + cls + '">' + esc(short) + '</kbd>';
    }
    if (dev === 'touch') return '<kbd class="touch">' + esc(binding) + '</kbd>';
    return binding.split(' / ').slice(0, 1).map((k) => '<kbd>' + esc(k.length > 6 ? k.slice(0, 6) : k) + '</kbd>').join('');
  }
  const labelOf = (name, info) => S.labels[name] || (info.hint || name).split(/ \/|,| \(/)[0];
  function buttonsHtml() {
    const dev = I.device || 'kbm', h = [], hero = gb.hero.hero;
    const it = gb.interact && hero ? gb.interact.offer(hero) : null;
    if (it) {
      let text = ''; try { text = typeof it.prompt === 'function' ? it.prompt(hero) : it.prompt; } catch (err) { text = ''; }
      if (text) h.push('<div class="b use">' + glyph(I.bindingFor('interact', dev), dev) + '<span>' + esc(text) + '</span></div>');
    }
    if (dev === 'touch') return h.join('');   // the touch buttons are on screen already: only what can be used here
    for (const name of S.buttons) {
      const info = I.actionInfo(name); if (!info || !info.live) continue;
      const b = I.bindingFor(name, dev); if (!b) continue;
      h.push('<div class="b">' + glyph(b, dev) + '<span>' + esc(labelOf(name, info)) + '</span></div>');
    }
    return h.join('');
  }
  function place() {   // under whatever is in the top-left corner, above the touch stick
    let top = 12;
    for (const id of ['info', 'hud']) { const el = document.getElementById(id); if (el && getComputedStyle(el).display !== 'none') { const r = el.getBoundingClientRect(); if (r.height && r.left < 300) top = Math.max(top, r.bottom + 8); } }
    let bottom = innerHeight - 12;
    const stick = document.getElementById('stick');
    if (stick && !document.getElementById('touch').hidden) { const r = stick.getBoundingClientRect(); if (r.height) bottom = Math.min(bottom, r.top - 8); }
    top = Math.min(top, Math.max(12, bottom - 120));
    root.style.top = top + 'px'; root.style.maxHeight = Math.max(80, bottom - top) + 'px';
    if (gb.hud) { const r = root.getBoundingClientRect(); Object.assign(gb.hud.KEEPOUT, S.on ? { right: r.right, top: r.top - 20, bottom: r.bottom + 20 } : { right: 0 }); }
    const small = bottom - top < 260;
    if (small !== S.compact) { S.compact = small; S.lastQ = ''; }
    const used = (qEl.hidden ? 0 : qEl.offsetHeight + 8) + (bEl.offsetHeight ? bEl.offsetHeight + 8 : 0);
    let room = bottom - top - used;   // only whole notifications: as many as fit
    S.feed.forEach((f) => { f.el.style.display = ''; const h = (f.el.offsetHeight || 26) + 4; f.el.style.display = room >= h ? '' : 'none'; room -= h; });
  }
  let placeT = 0;
  gb.phase('ui', (dt) => {
    if (!S.on) return;
    if ((placeT -= dt) <= 0) { placeT = 0.25; place(); }
    const now = performance.now();
    for (const f of S.feed.slice()) if (now > f.until) drop(f);
    if (CFG.quest) { const q = questHtml(); if (q !== S.lastQ) { S.lastQ = q; qEl.innerHTML = q; qEl.hidden = !q; } }
    if (CFG.buttons) { const b = buttonsHtml(); if (b !== S.lastB) { S.lastB = b; bEl.innerHTML = b; } }
  });
  // ---- the style sheet: sliders, colours and choices, live; kept on this device, copied into the game file
  const ROWS = [['Text', [['size', 'Text size', 9, 20, 0.5, 'px'], ['textOpacity', 'Text opacity', 0.3, 1, 0.05], ['shadow', 'Text shadow', 0, 1, 0.05], ['font', 'Font', Object.keys(FONTS)], ['bold', 'Bold', ['on', 'off']]]],
    ['Panels', [['opacity', 'Panel opacity', 0, 1, 0.05], ['width', 'Width', 150, 360, 2, 'px'], ['radius', 'Corner roundness', 0, 18, 1, 'px'], ['gap', 'Spacing', 2, 24, 1, 'px'], ['stripe', 'Side stripe', 0, 8, 1, 'px'], ['phoneScale', 'Size on phones', 0.6, 1.2, 0.02, 'x']]],
    ['Colours', [['accent', 'Accent'], ['text', 'Text'], ['panel', 'Panel'], ['good', 'Done / good'], ['warn', 'Warning'], ['info', 'Info']]],
    ['Notifications', [['feedTime', 'Stay on screen', 1, 12, 0.5, ' s'], ['feedMax', 'Most at once', 1, 8, 1, '']]]];
  const sheet = gb.ui.sheet('sideStyle', 'Side panel style', () => renderStyle(), { side: true });
  const fmt = (v, step, unit) => (+v).toFixed(step < 1 ? (step < 0.1 ? 2 : 1) : 0) + (unit || '');
  function renderStyle() {
    const h = [];
    for (const [title, rows] of ROWS) {
      h.push('<h2>' + title + '</h2>');
      for (const r of rows) {
        const [k, label] = r, val = ST[k];
        let input;
        if (Array.isArray(r[2])) input = '<select data-k="' + k + '">' + r[2].map((o) => '<option' + ((k === 'bold' ? (val ? 'on' : 'off') : val) === o ? ' selected' : '') + '>' + o + '</option>').join('') + '</select>';
        else if (r.length === 2) input = '<input type="color" data-k="' + k + '" value="' + esc(val) + '">';
        else input = '<input type="range" data-k="' + k + '" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '" value="' + val + '">';
        h.push('<div class="tslider"><span>' + label + '</span>' + input + '<output>' + (r.length > 3 ? fmt(val, r[4], r[5]) : '') + '</output></div>');
      }
    }
    h.push('<div class="row"><button type="button" data-a="preview">Show a preview</button><button type="button" data-a="reset">Reset</button><button type="button" data-a="copy">Copy for the game file</button></div>');
    h.push('<p class="note">Changes show at once and are kept on this device. Copy puts them in the game file as "sidepanel": { "style": ... }, so every player sees them.</p>');
    sheet.body.innerHTML = h.join('');
  }
  function setStyle(k, v) {
    const row = ROWS.flatMap((q) => q[1]).find((r) => r[0] === k); if (!row) return;
    if (Array.isArray(row[2])) { if (k === 'bold') v = v === true || v === 'on'; else if (!row[2].includes(v)) return; }
    else if (row.length === 2) { if (!/^#[0-9a-f]{6}$/i.test(v)) return; }
    else v = Math.max(row[2], Math.min(row[3], +v));
    ST[k] = v; applyStyle();
    const diff = {}; for (const key of Object.keys(STYLE0)) if (ST[key] !== Object.assign({}, STYLE0, CFG.style || {})[key]) diff[key] = ST[key];
    try { localStorage.setItem(SKEY, JSON.stringify(diff)); } catch (err) { /* storage blocked */ }
  }
  sheet.body.addEventListener('input', (e) => {
    const el = e.target, k = el.dataset.k; if (!k) return;
    setStyle(k, el.type === 'range' ? +el.value : el.value);
    const row = ROWS.flatMap((q) => q[1]).find((r) => r[0] === k), o = el.parentNode.querySelector('output');
    if (o && row.length > 3) o.textContent = fmt(ST[k], row[4], row[5]);
  });
  sheet.body.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') setStyle(e.target.dataset.k, e.target.value); });
  const preview = () => { notify('★ Achievement: Looking good'); notify('+12 ' + ((gb.config.economy && gb.config.economy.currency) || 'Coins'), { kind: 'gold' }); notify('Checkpoint'); notify('Watch out!', { kind: 'warn' }); };
  gb.ui.tap(sheet.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    if (el.dataset.a === 'preview') preview();
    if (el.dataset.a === 'reset') { Object.assign(ST, STYLE0, CFG.style || {}); try { localStorage.removeItem(SKEY); } catch (err) { /* storage blocked */ } applyStyle(); renderStyle(); }
    if (el.dataset.a === 'copy') {
      const style = {}; for (const key of Object.keys(STYLE0)) if (ST[key] !== STYLE0[key]) style[key] = ST[key];
      gb.config.sidepanel = Object.assign({}, gb.config.sidepanel || {}, { style });
      const text = JSON.stringify({ sidepanel: gb.config.sidepanel });
      try { navigator.clipboard.writeText(text).then(() => gb.ui.toast('Copied (and set in this game file)'), () => gb.ui.toast('Set in this game file')); } catch (err) { gb.ui.toast('Set in this game file'); }
    }
  });
  I.action('sideStyle', { keys: [], hint: '', players: 'one', touch: { label: 'Panel style', menu: true } });
  gb.phase('input', () => { if (I.one.pressed('sideStyle')) sheet.toggle(); });

  return { S, notify, glyph,
    kit: {
      notify: (text, opts) => !!notify(text, opts), sideButtons: (list) => { if (list) S.buttons = list.slice(); return S.buttons.slice(); },
      sideLabel: (name, label) => { if (label === null) delete S.labels[name]; else S.labels[name] = label; },
      sidePanel: (on) => { if (on !== undefined) { S.on = !!on; classes(); } return S.on; },
      sideStyle: (obj) => { if (obj) for (const [k, v] of Object.entries(obj)) setStyle(k, v); return Object.assign({}, ST); }, sideStyleSheet: (open) => (open === false ? sheet.close() : sheet.open()),
      sideFeed: () => S.feed.map((f) => f.text)
    } };
});
