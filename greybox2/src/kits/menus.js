/* MENUS: a title screen, a pause menu, settings, save slots and credits. A game switches them on with
   "modules": { "menus": true } and can say more in the game file:

     "menus": { "title": true, "subtitle": "A short game", "slots": 3, "pause": true, "credits": ["Made by ...", "Music: ..."] }

   Title: Continue (the newest save), New game, Load, Settings, Credits. The world holds still behind it.
   Pause (Escape / P, controller Start, the Pause button): Resume, Save, Load, Journal (with the quest kit), Back to the
   checkpoint, Settings, Quit to title. Settings: sound, volume, look speed, camera distance, picture quality; kept on the
   device. kit.openMenu('title' | 'pause' | 'settings' | 'save' | 'load' | 'credits'), kit.closeMenu(), kit.menu() -> the
   screen showing or null, kit.menuSettings(). Events: 'menu' (screen | null), 'newGame'. */
GB.module('menus', { needs: ['ui', 'input', 'sound', 'camera', 'hero', 'motion'], uses: ['missions', 'quests', 'batch', 'health'], on: false }, (gb) => {
  const I = gb.input, SFX = gb.sound.SFX, game = gb.game;
  const CFG = Object.assign({ title: true, subtitle: '', slots: 3, pause: true, credits: [] }, gb.config.menus || {});
  const KEY = 'greybox2-menus:' + (game.title || 'greybox');
  const SET = { volume: 0.6, look: 1 };
  try { Object.assign(SET, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (err) { /* storage blocked */ }
  const keepSet = () => { try { localStorage.setItem(KEY, JSON.stringify(SET)); } catch (err) { /* storage blocked */ } };
  const LOOKS = ['mouseLook', 'touchLook', 'padLook'];
  function applySettings() {
    SFX.volume = SET.volume; if (SFX.master) SFX.master.gain.value = SET.volume;
    const s = gb.settings.input; if (s) for (const k of LOOKS) s.values[k] = s.schema[k].value * SET.look;
  }
  gb.on('started', applySettings);
  const css = document.createElement('style');
  css.textContent = `#gbmenu { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
    background: radial-gradient(ellipse at center, rgba(16,20,26,.55), rgba(8,10,13,.88)); color: #fff; font: 600 14px system-ui, sans-serif; text-align: center;
    padding: calc(16px + env(safe-area-inset-top, 0px)) 16px calc(16px + env(safe-area-inset-bottom, 0px)); box-sizing: border-box; overflow: auto; }
  #gbmenu h1 { font-size: clamp(30px, 9vw, 64px); margin: 0; letter-spacing: .02em; text-shadow: 0 3px 12px #000; }
  #gbmenu h2 { font-size: 20px; margin: 0 0 6px; } #gbmenu .sub { opacity: .75; margin: 0 0 14px; }
  #gbmenu button { min-width: 220px; min-height: 46px; font: 700 16px system-ui, sans-serif; color: #fff; background: rgba(40,46,54,.9); border: 1px solid rgba(255,255,255,.18);
    border-radius: 10px; padding: 8px 18px; cursor: pointer; } #gbmenu button:focus, #gbmenu button:hover { border-color: var(--accent, #ffb020); outline: none; }
  #gbmenu button.main { background: var(--accent, #ffb020); color: #14181d; } #gbmenu button[disabled] { opacity: .4; }
  #gbmenu .set { display: flex; align-items: center; gap: 8px; } #gbmenu .set button { min-width: 46px; } #gbmenu .set span { min-width: 150px; }
  #gbmenu .credits p { margin: 4px 0; opacity: .85; }
  body.menu-up #touch, body.menu-up #hud, body.menu-up #questtrack, body.menu-up #prompt { display: none !important; }`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'gbmenu'; el.hidden = true; document.body.appendChild(el);
  let screen = null, back = null, sel = 0;
  const esc = (v) => String(v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const slotName = (i) => (i === 'auto' ? 'auto' : 'slot' + i);
  const read = (slot) => (gb.missions ? gb.missions.readSave(slot) : null);
  const when = (s) => (s ? new Date(s.time).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
  function newest() {
    let best = null;
    for (const k of ['auto', ...Array.from({ length: CFG.slots }, (_, i) => slotName(i + 1))]) { const s = read(k); if (s && (!best || s.time > best.s.time)) best = { k, s }; }
    return best;
  }
  const B = (a, label, cls, off) => '<button type="button" data-a="' + a + '" class="' + (cls || '') + '"' + (off ? ' disabled' : '') + '>' + esc(label) + '</button>';
  function render() {
    const h = [];
    if (screen === 'title') {
      h.push('<h1>' + esc(game.title || 'Greybox') + '</h1>' + (CFG.subtitle ? '<p class="sub">' + esc(CFG.subtitle) + '</p>' : '<p class="sub"></p>'));
      const n = newest();
      if (n) h.push(B('continue', 'Continue', 'main'));
      h.push(B('new', 'New game', n ? '' : 'main'));
      if (gb.missions) h.push(B('load', 'Load'));
      h.push(B('settings', 'Settings'));
      if (CFG.credits.length) h.push(B('credits', 'Credits'));
    } else if (screen === 'pause') {
      h.push('<h2>Paused</h2>' + B('resume', 'Resume', 'main'));
      if (gb.missions) h.push(B('save', 'Save') + B('load', 'Load'));
      if (gb.kit.journal) h.push(B('journal', 'Journal'));
      h.push(B('checkpoint', 'Back to the checkpoint'));
      h.push(B('settings', 'Settings'));
      if (CFG.title) h.push(B('quit', 'Quit to title'));
    } else if (screen === 'save' || screen === 'load') {
      h.push('<h2>' + (screen === 'save' ? 'Save to' : 'Load') + '</h2>');
      const slots = (screen === 'load' ? ['auto'] : []).concat(Array.from({ length: CFG.slots }, (_, i) => i + 1));
      for (const i of slots) { const s = read(slotName(i)); h.push(B('slot:' + i, (i === 'auto' ? 'Autosave' : 'Slot ' + i) + ' · ' + (s ? when(s) : 'empty'), '', screen === 'load' && !s)); }
      h.push(B('back', 'Back'));
    } else if (screen === 'settings') {
      const st = gb.settings.camera;
      h.push('<h2>Settings</h2>' + B('sound', 'Sound: ' + (SFX.on ? 'on' : 'off')));
      const row = (k, label, v) => '<div class="set">' + B(k + ':-', '−') + '<span>' + label + ' ' + v + '</span>' + B(k + ':+', '+') + '</div>';
      h.push(row('volume', 'Volume', Math.round(SET.volume * 100) + '%'));
      h.push(row('look', 'Look speed', SET.look.toFixed(1) + '×'));
      if (st) h.push(row('dist', 'Camera', st.values.dist.toFixed(1) + ' m'));
      if (gb.kit.setQuality) h.push(B('quality', 'Picture: ' + gb.kit.quality().want));
      if (gb.kit.accessSheet) h.push(B('access', 'Accessibility'));
      h.push(B('back', 'Back', 'main'));
    } else if (screen === 'credits') {
      h.push('<h2>Credits</h2><div class="credits">' + CFG.credits.map((l) => '<p>' + esc(l) + '</p>').join('') + '<p>Made with Greybox</p></div>' + B('back', 'Back', 'main'));
    }
    el.innerHTML = h.join('');
    const bs = el.querySelectorAll('button:not([disabled])'); sel = Math.min(sel, bs.length - 1);
    if (bs[sel] && !document.body.classList.contains('touch')) bs[sel].focus({ preventScroll: true });
  }
  function open(s, from) {
    if (s !== 'title' && s !== 'pause' && !screen) back = null; else if (from) back = from;
    screen = s; sel = 0; el.hidden = false; document.body.classList.add('menu-up');
    gb.freeze('menu', true); if (document.pointerLockElement) document.exitPointerLock();
    render(); gb.emit('menu', s);
  }
  function close() {
    screen = null; back = null; el.hidden = true; document.body.classList.remove('menu-up');
    gb.freeze('menu', false); gb.emit('menu', null);
  }
  const up = () => (back ? open(back) : close());
  function act(a) {
    const h = gb.hero.hero;
    if (a === 'continue') { const n = newest(); if (n) gb.kit.load(n.k); close(); }
    else if (a === 'new') { close(); gb.emit('newGame'); }
    else if (a === 'resume') close();
    else if (a === 'save' || a === 'load' || a === 'settings' || a === 'credits') open(a, screen);
    else if (a === 'back') up();
    else if (a.startsWith('slot:')) {
      const k = slotName(a.slice(5) === 'auto' ? 'auto' : +a.slice(5));
      if (screen === 'save') { if (gb.kit.save(k)) gb.ui.toast('Saved'); render(); }
      else if (gb.kit.load(k)) { close(); gb.ui.toast('Loaded'); }
    }
    else if (a === 'journal') { close(); gb.kit.journal(true); }
    else if (a === 'checkpoint') { close(); if (gb.health && gb.health.hp(h).dead) gb.health.revive(h); else gb.motion.spawn(h); }
    else if (a === 'quit') { close(); location.reload(); }
    else if (a === 'access') { close(); gb.kit.accessSheet(true); }
    else if (a === 'sound') { gb.sound.toggleSound(); render(); }
    else if (a === 'quality') { const Q = ['auto', 'high', 'medium', 'low']; gb.kit.setQuality(Q[(Q.indexOf(gb.kit.quality().want) + 1) % Q.length]); render(); }
    else if (/^(volume|look|dist):/.test(a)) {
      const [k, d] = a.split(':'), s = d === '+' ? 1 : -1;
      if (k === 'volume') SET.volume = Math.max(0, Math.min(1, Math.round((SET.volume + s * 0.1) * 10) / 10));
      if (k === 'look') SET.look = Math.max(0.4, Math.min(2.5, Math.round((SET.look + s * 0.1) * 10) / 10));
      if (k === 'dist') { const c = gb.settings.camera; c.values.dist = Math.max(c.schema.dist.min, Math.min(c.schema.dist.max, c.values.dist + s * 0.5)); }
      keepSet(); applySettings(); render();
    }
  }
  gb.ui.tap(el, (e) => { const b = e.target.closest('button[data-a]'); if (b && !b.disabled) { gb.sound.audioUnlock(); act(b.dataset.a); } });
  // the controller and keys work the menu too: up and down to choose, A / Enter to press, B / Escape to go back
  const openSheet = () => !!document.querySelector('.sheet:not([hidden])');
  I.action('pause', { keys: ['Escape', 'KeyP'], pad: 9, players: 'one', hint: 'pause', priority: 3, touch: { label: 'Pause', menu: true, pin: true },
    when: () => CFG.pause && !screen && !openSheet() && !document.body.classList.contains('scene') && !document.body.classList.contains('editing') && !(gb.kit.watching && gb.kit.watching() !== null) });
  const pads = { 12: -1, 13: 1, 0: 'ok', 1: 'back', 9: 'back' }, prevPad = {};
  gb.phase('input', () => {
    if (!screen) { if (I.one.pressed('pause')) open('pause'); return; }
    for (const gp of (navigator.getGamepads ? navigator.getGamepads() : [])) {
      if (!gp) continue;
      for (const [i, what] of Object.entries(pads)) {
        const down = gp.buttons[i] && gp.buttons[i].pressed, k = gp.index + ':' + i;
        if (down && !prevPad[k]) nav(what);
        prevPad[k] = down;
      }
    }
  });
  function nav(what) {
    const bs = [...el.querySelectorAll('button:not([disabled])')];
    if (what === 'ok') { if (bs[sel]) act(bs[sel].dataset.a); return; }
    if (what === 'back') { if (screen === 'title') return; if (screen === 'pause') close(); else up(); return; }
    sel = (sel + what + bs.length) % bs.length; if (bs[sel]) bs[sel].focus({ preventScroll: true });
  }
  window.addEventListener('keydown', (e) => {
    if (!screen) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); nav('back'); }
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); nav(1); } else if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); nav(-1); }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); nav('ok'); }
  }, true);
  if (CFG.title && !/[?&](boot|notitle)=/.test(location.search)) open('title');
  return { open, close,
    kit: {
      openMenu: (s) => open(s || 'pause'), closeMenu: () => close(), menu: () => screen,
      menuSettings: () => Object.assign({ sound: SFX.on, quality: gb.kit.quality ? gb.kit.quality().want : null }, SET)
    } };
});
