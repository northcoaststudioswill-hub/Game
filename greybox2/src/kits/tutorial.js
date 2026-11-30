/* TUTORIAL: teaches the controls the first time they matter, and can run a guided first level.

   Tips (on by default when the game file has "tutorial"): a card at the top of the screen with the button drawn for the
   device in use ("Space  Jump", "A  Jump", "JUMP  Jump"). Each shows once per device and goes away as soon as the player
   does it (or after a while):
     move (at the start, if they have not moved) · look (if the camera has not been turned) · jump · sprint (after a walk)
     · interact (the first time something can be used) · roll (the first time they are hurt) · journal (the first quest)
     · use item (the first item picked up) · heal (health low, with a potion in the pouch)
   A game adds its own: "tutorial": { "tips": [{ "id": "climb", "text": "Jump at a wall to climb", "button": "jump",
     "when": { "near": [x, y, z, radius] } | { "event": "name" } | { "start": true }, "until": "jump" | { "event": "name" } }] }

   Guided steps ("tutorial": { "steps": [...] }): one lesson at a time, each waiting for what it teaches:
     { "text": "Walk to the flag", "until": { "reach": [x, y, z], "radius": 2 } }   (the HUD arrow points there)
     { "text": "Jump onto the box", "button": "jump", "until": "jump" } · { "until": { "event": "picked" } } · { "until": { "wait": 3 } }
   kit.tip(text, button, seconds), kit.tutorialStep() -> the step showing, kit.resetTips(), kit.tips(false) to stop
   them. Events: 'tipShown' (id), 'tutorialStep' (i), 'tutorialDone'. */
GB.module('tutorial', { needs: ['ui', 'input', 'hero', 'camera'], uses: ['interact', 'health', 'quests', 'items', 'economy', 'hud'] }, (gb) => {
  const I = gb.input, CFG = gb.config.tutorial || null;
  const KEY = 'greybox2-tips:' + (gb.game.title || 'greybox');
  let SEEN = {}; try { SEEN = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (err) { SEEN = {}; }
  const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(SEEN)); } catch (err) { /* storage blocked */ } };
  const T = { on: !!CFG && CFG.tips !== false, cur: null, t: 0, step: -1, stepT: 0, queue: [], moved: 0, looked: false, walked: 0, sinceStart: 0, lastPos: null };
  const css = document.createElement('style');
  css.textContent = `
  #tip { position: fixed; z-index: 9; left: 50%; top: calc(14px + env(safe-area-inset-top, 0px)); transform: translateX(-50%); display: flex; gap: 10px; align-items: center;
    background: rgba(18,21,26,.9); color: #f2f4f6; border: 1px solid rgba(255,176,32,.6); border-radius: 12px; padding: 9px 14px; font: 600 14px system-ui, -apple-system, sans-serif;
    max-width: min(560px, calc(100% - 24px)); box-shadow: 0 6px 22px rgba(0,0,0,.35); pointer-events: none; animation: tipIn .25s ease-out; }
  #tip.step { border-color: #6fe08a; }
  #tip small { display: block; font-weight: 500; opacity: .7; font-size: 11.5px; }
  #tip kbd { min-width: 24px; height: 24px; padding: 0 7px; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; flex: none;
    font: 700 12px system-ui, sans-serif; color: #16191d; background: #eef1f4; border-radius: 6px; box-shadow: 0 2px 0 #9aa3ad; }
  #tip kbd.pad { border-radius: 50%; width: 26px; padding: 0; color: #fff; box-shadow: none; } #tip kbd.pA { background: #3fae4a; } #tip kbd.pB { background: #d8453b; } #tip kbd.pX { background: #3a7bd5; } #tip kbd.pY { background: #e2b62e; color: #16191d; }
  #tip kbd.pill { border-radius: 12px; background: #4a525c; color: #fff; box-shadow: none; } #tip kbd.touch { background: transparent; color: #fff; box-shadow: inset 0 0 0 1.5px #fff; border-radius: 12px; }
  @keyframes tipIn { from { opacity: 0; transform: translate(-50%, -8px); } to { opacity: 1; transform: translate(-50%, 0); } }
  @media (prefers-reduced-motion: reduce) { #tip { animation: none; } }
  body.editing #tip, body.scene #tip, body.menu-up #tip, body.talking #tip, body.maker #tip { display: none; }`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'tip'; el.hidden = true; el.setAttribute('role', 'status'); document.body.appendChild(el);
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const MOVE = { kbm: 'WASD', pad: 'L stick', touch: 'Left thumb' }, LOOK = { kbm: 'Mouse', pad: 'R stick', touch: 'Right thumb' };
  function glyph(button) {
    const dev = I.device || 'kbm';
    if (button === 'move') return '<kbd class="' + (dev === 'touch' ? 'touch' : dev === 'pad' ? 'pill' : '') + '">' + MOVE[dev] + '</kbd>';
    if (button === 'look') return '<kbd class="' + (dev === 'touch' ? 'touch' : dev === 'pad' ? 'pill' : '') + '">' + LOOK[dev] + '</kbd>';
    const b = button ? I.bindingFor(button, dev) : ''; if (!b) return '';
    if (dev === 'pad') { const hold = /^Hold /.test(b), k = b.replace(/^Hold /, ''); return (hold ? '<kbd class="pill">hold</kbd>' : '') + '<kbd class="' + ({ A: 'pad pA', B: 'pad pB', X: 'pad pX', Y: 'pad pY' }[k] || 'pill') + '">' + esc(k.replace('D-pad ', '')) + '</kbd>'; }
    return '<kbd class="' + (dev === 'touch' ? 'touch' : '') + '">' + esc(b.split(' / ')[0]) + '</kbd>';
  }
  function show(tip) {
    T.cur = tip; T.t = 0;
    el.className = tip.step ? 'step' : '';
    el.innerHTML = glyph(tip.button) + '<span>' + esc(tip.text) + (tip.step ? '<small>Step ' + tip.step + ' of ' + CFG.steps.length + '</small>' : '') + '</span>';
    el.hidden = false;
    gb.emit('tipShown', tip.id || 'step');
  }
  function hide() { el.hidden = true; T.cur = null; }
  function offer(id, text, button, until, seconds) {   // a built-in or game tip, once per device
    if (!T.on || SEEN[id]) return;
    if (T.cur && T.cur.id === id) return;
    if (T.queue.some((q) => q.id === id)) return;
    T.queue.push({ id, text, button, until, seconds: seconds || 7 });
  }
  const did = (u) => {   // has the player done what the tip asks?
    if (!u) return false;
    const p = I.one;
    if (u === 'move') return T.moved > 0.5;
    if (u === 'look') return T.looked;
    if (typeof u === 'string') return p.pressed(u) || p.held(u);
    if (u.event) return T.events[u.event] > (T.cur ? T.cur.since || 0 : 0);
    if (u.reach) { const h = gb.hero.hero.state.pos; return Math.hypot(h.x - u.reach[0], h.z - u.reach[2]) < (u.radius || 2); }
    if (u.wait) return T.stepT > u.wait;
    return false;
  };
  T.events = {}; let evCount = 0;
  const watched = new Set();
  const watch = (name) => { if (watched.has(name)) return; watched.add(name); gb.on(name, () => { T.events[name] = ++evCount; }); };
  for (const q of (CFG && CFG.tips) || []) { if (q.when && q.when.event) watch(q.when.event); if (q.until && q.until.event) watch(q.until.event); }
  for (const q of (CFG && CFG.steps) || []) if (q.until && q.until.event) watch(q.until.event);
  // ---- the built-in tips: when they matter
  gb.on('hurt', (c) => { if (c.player === 0) offer('roll', 'Roll to dodge', 'roll', 'roll'); });
  gb.on('questStart', () => offer('journal', 'Your quests are in the journal', 'journal', 'journal', 6));
  gb.on('picked', (c, what) => { if (c.player === 0 && gb.kit.itemTypes && gb.kit.itemTypes().includes(what)) offer('useItem', 'Use what you are holding', 'use', 'use'); });
  gb.phase('input', (dt) => {
    const p = I.one;
    if (Math.hypot(p.mx || 0, p.my || 0) > 0.3) T.moved += dt;
    if (p.dYaw || p.lookX || p.dPitch || p.lookY) T.looked = true;
  });
  gb.phase('ui', (dt) => {
    const h = gb.hero.hero; if (!h || !h.state) return;
    T.sinceStart += dt;
    if (T.lastPos) T.walked += Math.hypot(h.state.pos.x - T.lastPos.x, h.state.pos.z - T.lastPos.z);
    T.lastPos = { x: h.state.pos.x, z: h.state.pos.z };
    if (T.on) {
      if (T.sinceStart > 2 && T.moved < 0.3) offer('move', 'Move around', 'move', 'move');
      if (T.moved > 1.2) offer('jump', 'Jump (again in the air to jump higher)', 'jump', 'jump');
      if (T.walked > 15) offer('sprint', 'Hold to sprint', 'sprint', 'sprint');
      if (T.sinceStart > 12 && !T.looked) offer('look', 'Turn the camera', 'look', 'look');
      if (gb.interact && gb.interact.offer(h)) offer('interact', 'Use what is in front of you', 'interact', 'interact');
      if (gb.kit.health && gb.kit.hasGood) { const H = gb.kit.health(); if (H.hp < H.max * 0.3 && gb.kit.hasGood('potion')) offer('heal', 'Low on health: drink a potion (Menu > Shop or Journal)', null, null, 6); }
      for (const q of (CFG && CFG.tips) || []) {
        if (SEEN[q.id] || !q.when) continue;
        const w = q.when;
        if (w.start || (w.event && T.events[w.event]) || (w.near && Math.hypot(h.state.pos.x - w.near[0], h.state.pos.z - w.near[2]) < (w.near[3] || 3))) offer(q.id, q.text, q.button, q.until, q.seconds);
      }
    }
    // the guided steps
    const steps = CFG && CFG.steps;
    if (steps && T.step < steps.length) {
      if (T.step < 0) { T.step = 0; T.stepT = 0; startStep(); }
      T.stepT += dt;
      const s = steps[T.step];
      if (s && T.stepT > 0.4 && did(s.until || { wait: 4 })) { T.step++; T.stepT = 0; if (T.step < steps.length) startStep(); else { hide(); if (gb.kit.hudObjective) gb.kit.hudObjective(null); gb.emit('tutorialDone'); gb.ui.toast('Tutorial done'); } }
      return;
    }
    // one tip at a time
    if (T.cur && !T.cur.step) {
      T.t += dt;
      if ((T.t > 0.6 && did(T.cur.until)) || T.t > T.cur.seconds) { SEEN[T.cur.id] = true; remember(); hide(); }
    }
    if (!T.cur && T.queue.length) { const q = T.queue.shift(); if (!SEEN[q.id]) show(Object.assign({ since: evCount }, q)); }
  });
  function startStep() {
    const s = CFG.steps[T.step];
    show({ text: s.text, button: s.button || (typeof s.until === 'string' ? s.until : null), step: T.step + 1, since: evCount });
    if (gb.kit.hudObjective) gb.kit.hudObjective(s.until && s.until.reach ? s.until.reach : null, s.text);
    gb.emit('tutorialStep', T.step);
  }
  return { T,
    kit: {
      tip: (text, button, seconds) => { show({ id: 'game', text, button, until: null, seconds: seconds || 5 }); T.cur.seconds = seconds || 5; },
      tutorialStep: () => (CFG && CFG.steps && T.step >= 0 && T.step < CFG.steps.length ? { i: T.step, text: CFG.steps[T.step].text } : null),
      tipShowing: () => (T.cur && !el.hidden ? { id: T.cur.id || 'step', text: T.cur.text } : null),
      resetTips: () => { SEEN = {}; remember(); }, tips: (on) => { if (on !== undefined) { T.on = !!on; if (!on) { T.queue = []; if (T.cur && !T.cur.step) hide(); } } return T.on; }
    } };
});
