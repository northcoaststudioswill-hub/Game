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
   kit.sidePanel(false | true). */
GB.module('sidepanel', { needs: ['ui', 'input', 'character', 'hero'], uses: ['quests', 'missions', 'interact'], on: false }, (gb) => {
  const I = gb.input;
  const CFG = Object.assign({ quest: true, feed: true, buttons: ['jump', 'sprint', 'crouch', 'roll'], toasts: true, labels: {} }, gb.config.sidepanel || {});
  const css = document.createElement('style');
  css.textContent = `
  #side { position: fixed; z-index: 6; left: max(12px, env(safe-area-inset-left, 0px)); top: 30vh; width: 232px; display: flex; flex-direction: column; gap: 10px;
    font: 600 12.5px/1.35 system-ui, -apple-system, sans-serif; color: #f2f4f6; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.6); }
  #side .sq { background: linear-gradient(90deg, rgba(16,19,23,.78), rgba(16,19,23,.35)); border-left: 3px solid #ffb020; border-radius: 0 8px 8px 0; padding: 7px 10px; pointer-events: auto; cursor: pointer; }
  #side .sq b { display: block; color: #ffb020; font-size: 13px; margin-bottom: 3px; }
  #side .sq .g { display: grid; grid-template-columns: 14px 1fr auto; gap: 5px; align-items: center; margin: 2px 0; font-weight: 500; }
  #side .sq .g.done { opacity: .55; } #side .sq .g.done span { text-decoration: line-through; }
  #side .sq .g i { width: 10px; height: 10px; border: 1.5px solid #f2f4f6; border-radius: 3px; display: inline-block; }
  #side .sq .g.done i { background: #6fe08a; border-color: #6fe08a; }
  #side .sq .g em { font-style: normal; font-variant-numeric: tabular-nums; color: #cfd5db; }
  #side .sq .bar { grid-column: 2 / 4; height: 3px; background: rgba(255,255,255,.18); border-radius: 2px; overflow: hidden; }
  #side .sq .bar u { display: block; height: 100%; background: #ffb020; }
  #side .sn { display: flex; flex-direction: column; gap: 4px; }
  #side .n { display: flex; gap: 8px; align-items: center; background: rgba(16,19,23,.72); border-left: 3px solid #7fb8ff; border-radius: 0 7px 7px 0; padding: 5px 9px;
    animation: sideIn .22s ease-out; transition: opacity .4s, transform .4s; }
  #side .n.out { opacity: 0; transform: translateX(-16px); }
  #side .n s { text-decoration: none; width: 16px; text-align: center; flex: none; }
  #side .n.good { border-color: #6fe08a; } #side .n.warn { border-color: #ff6a5a; } #side .n.gold { border-color: #ffb020; } #side .n.gold s { color: #ffb020; }
  #side .sb { display: flex; flex-direction: column; gap: 4px; }
  #side .b { display: flex; gap: 8px; align-items: center; font-weight: 500; }
  #side .b.use { font-weight: 700; color: #fff; }
  #side kbd { min-width: 22px; height: 22px; box-sizing: border-box; padding: 0 6px; display: inline-flex; align-items: center; justify-content: center; flex: none;
    font: 700 11px system-ui, sans-serif; color: #16191d; background: #eef1f4; border-radius: 5px; box-shadow: 0 2px 0 #9aa3ad; text-shadow: none; }
  #side kbd.pad { border-radius: 50%; width: 22px; padding: 0; color: #fff; box-shadow: none; }
  #side kbd.pA { background: #3fae4a; } #side kbd.pB { background: #d8453b; } #side kbd.pX { background: #3a7bd5; } #side kbd.pY { background: #e2b62e; color: #16191d; }
  #side kbd.pill { border-radius: 11px; width: auto; padding: 0 7px; background: #4a525c; color: #fff; }
  #side kbd.touch { background: rgba(255,255,255,.16); color: #fff; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.7); border-radius: 11px; }
  @keyframes sideIn { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { #side .n { animation: none; transition: none; } }
  body.sidepanel.sidequest #questtrack { display: none !important; }
  body.sidepanel.sidetoast #toast { display: none !important; }
  body.sidepanel.sideprompt #prompt { display: none !important; }
  body.editing #side, body.scene #side, body.menu-up #side, body.maker #side { display: none; }
  body.sidepanel.sideprompt #hints { display: none; }
  @media (max-height: 500px), (max-width: 700px) { body.sidepanel.touch #info { display: none !important; } }
  #side { overflow: hidden; }
  @media (max-width: 700px), (max-height: 500px) { #side { width: 176px; font-size: 11px; gap: 6px; } #side .sq { padding: 5px 8px; } #side .n { padding: 3px 7px; }
    #side kbd { min-width: 19px; height: 19px; font-size: 10px; } #side kbd.pad { width: 19px; } }`;
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'side';
  root.innerHTML = '<div class="sq" hidden></div><div class="sb"></div><div class="sn"></div>';
  document.body.appendChild(root);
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
    if (same) { same.until = now + (opts.time || 4) * 1000; return same; }
    let kind = opts.kind;
    if (!kind) kind = /^★/.test(text) ? 'gold' : /^(✓|Quest done|.*complete!)/.test(text) ? 'good' : /^New quest|^\+/.test(text) ? 'gold' : /failed|Down!|Not enough|Could not/.test(text) ? 'warn' : 'info';
    const el = document.createElement('div'); el.className = 'n ' + kind;
    const icon = opts.icon || (/^[★✓+]/.test(text) ? '' : ICON[kind]);
    el.innerHTML = (icon ? '<s>' + esc(icon) + '</s>' : '') + '<span>' + esc(text) + '</span>';
    nEl.prepend(el);
    const f = { el, text, born: now, until: now + (opts.time || 4) * 1000, key: opts.key || null, count: opts.count || 0 };
    S.feed.unshift(f);
    while (S.feed.length > 5) drop(S.feed[S.feed.length - 1]);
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
  return { S, notify, glyph,
    kit: {
      notify: (text, opts) => !!notify(text, opts), sideButtons: (list) => { if (list) S.buttons = list.slice(); return S.buttons.slice(); },
      sideLabel: (name, label) => { if (label === null) delete S.labels[name]; else S.labels[name] = label; },
      sidePanel: (on) => { if (on !== undefined) { S.on = !!on; classes(); } return S.on; },
      sideFeed: () => S.feed.map((f) => f.text)
    } };
});
