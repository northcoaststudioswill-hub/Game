/* INPUT: keyboard + mouse, controllers (up to 4 players) and touch, feeding named actions.
   A module binds its own controls; nothing here knows what a dog or a jump is:

     gb.input.action('jump', { keys: ['Space'], pad: 0, touch: { label: 'JUMP', slot: 'jump' }, hint: 'jump', held: true })
     gb.input.action('transform', { keys: ['KeyN'], padHold: 4, hint: 'transform', when: () => canTransform() })

   keys     keyboard codes             pad      controller button (fires on press; on release if the same button
   priority on a button several actions share, the most important live one wins (padWhen: live on the controller only when)
   padHold  button held ~0.5 s                  also has a padHold action)
   touch    { label, slot }: a round button on the touch pad (slot jump | sprint | crouch | roll | extra | extra2),
            or { label, menu: true, pin } a button in the menu; { toggle: true } latches (sprint)
   when     () => bool: the binding only counts while true (one button can mean different things)
   mouse    a mouse button (0 left, 2 right); with mouseLocked: true only while the pointer is locked (so a drag to look
            is not a click)
   held     also report whether it is held (climbing while jump is down)
   players  'all' (default) or 'one' (only player one: menus, pose mode ...)

   Each frame (phase 'input') every player's state is read: gb.input.player(i) ->
     { mx, my, lookX, lookY, dYaw, dPitch, zoom, pressed(name), held(name), device }
   Player one is the keyboard, mouse, touch and the first free controller; players two to four are controllers. */
GB.module('input', { needs: ['ui', 'render'] }, (gb, me) => {
  const S = me.settings({
    deadzone: { value: 0.16, min: 0.05, max: 0.4, step: 0.01, label: 'Stick dead zone' },
    mouseLook: { value: 0.0045, min: 0.001, max: 0.012, step: 0.0005, label: 'Mouse look speed' },
    touchLook: { value: 0.006, min: 0.002, max: 0.015, step: 0.0005, label: 'Touch look speed' },
    padLook: { value: 2.8, min: 1, max: 5, step: 0.1, label: 'Controller look speed' },
    holdTime: { value: 0.5, min: 0.25, max: 1, step: 0.05, unit: ' s', label: 'Hold time (controller)' }
  });
  const ACTIONS = [];   // in the order they were bound
  const byName = {};
  const newPlayer = (i) => ({ index: i, mx: 0, my: 0, lookX: 0, lookY: 0, dYaw: 0, dPitch: 0, zoom: 0, device: i ? 'pad' : '', padIndex: -1,
    _pressed: new Set(), _held: new Set(), _queue: new Set(), active: i === 0,
    pressed(n) { return this._pressed.has(n); }, held(n) { return this._held.has(n); }, consume(n) { const h = this._pressed.has(n); this._pressed.delete(n); return h; } });
  const players = [0, 1, 2, 3].map(newPlayer);
  const one = players[0];

  function action(name, opts) {
    const a = Object.assign({ name, keys: [], pad: null, padHold: null, mouse: null, mouseLocked: false, touch: null, when: null, padWhen: null, priority: 0, held: false, players: 'all', hint: '', group: '' }, opts);
    if (byName[name]) ACTIONS.splice(ACTIONS.indexOf(byName[name]), 1);
    ACTIONS.push(a); byName[name] = a;
    if (a.touch) makeTouch(a);
    hintsDirty = true;
    return a;
  }
  const live = (a, p) => (a.players === 'all' || p.index === 0) && (!a.when || a.when(p));

  // ---- keyboard
  const keys = new Set();
  const TOGGLES = new Set(), CAPTURE = { fn: null };   // tap-to-hold actions; a waiting re-map (kits/access)
  window.addEventListener('keydown', (e) => {
    if (CAPTURE.fn && !e.repeat) { const f = CAPTURE.fn; CAPTURE.fn = null; e.preventDefault(); e.stopPropagation(); f({ key: e.code }); return; }
    if (e.metaKey || e.altKey) return;
    const tg = e.target; if (tg && (tg.tagName === 'TEXTAREA' || tg.tagName === 'INPUT' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;   // typing in a box is not playing
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    setDevice('kbm');
    for (const a of ACTIONS) if (a.keys.includes(e.code) && live(a, one)) one._queue.add(a.name);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  // ---- mouse and touch on the 3D view
  const canvas = gb.render.canvas;
  let dragging = false, lastX = 0, lastY = 0;
  const touch = { stickId: null, lookId: null, ox: 0, oy: 0, x: 0, y: 0, lx: 0, ly: 0 };
  const STICK_R = 56;
  const stickEl = $('stick'), knobEl = $('knob');
  const pointerLock = { want: true };
  const mouseDown = new Set();
  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus();
    if (e.pointerType === 'mouse') {
      mouseDown.add(e.button);
      for (const a of ACTIONS) if (a.mouse === e.button && (!a.mouseLocked || document.pointerLockElement === canvas) && live(a, one)) one._queue.add(a.name);
      setDevice('kbm');
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      if (pointerLock.want && canvas.requestPointerLock && !document.pointerLockElement) {
        try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) { /* optional */ }
      }
    } else {
      setDevice('touch');
      if (e.clientX < innerWidth * 0.5 && touch.stickId === null) {
        touch.stickId = e.pointerId; touch.ox = e.clientX; touch.oy = e.clientY; touch.x = 0; touch.y = 0;
        stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px';
      } else if (touch.lookId === null) { touch.lookId = e.pointerId; touch.lx = e.clientX; touch.ly = e.clientY; }
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* optional */ }
    gb.emit('pointerdown', e);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      if (document.pointerLockElement === canvas) { one.dYaw -= e.movementX * S.mouseLook; one.dPitch += e.movementY * S.mouseLook; }
      else if (dragging) { one.dYaw -= (e.clientX - lastX) * S.mouseLook; one.dPitch += (e.clientY - lastY) * S.mouseLook; lastX = e.clientX; lastY = e.clientY; }
    } else if (e.pointerId === touch.stickId) {
      let dx = e.clientX - touch.ox, dy = e.clientY - touch.oy;
      const len = Math.hypot(dx, dy);
      if (len > STICK_R) { dx *= STICK_R / len; dy *= STICK_R / len; }
      touch.x = dx / STICK_R; touch.y = dy / STICK_R;
      knobEl.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    } else if (e.pointerId === touch.lookId) {
      one.dYaw -= (e.clientX - touch.lx) * S.touchLook; one.dPitch += (e.clientY - touch.ly) * S.touchLook;
      touch.lx = e.clientX; touch.ly = e.clientY;
    }
  });
  function pointerEnd(e) {
    gb.emit('pointerup', e);
    if (e.pointerType === 'mouse') dragging = false;
    if (e.pointerId === touch.stickId) { touch.stickId = null; touch.x = touch.y = 0; knobEl.style.transform = ''; stickEl.style.left = ''; stickEl.style.top = ''; }
    if (e.pointerId === touch.lookId) touch.lookId = null;
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') mouseDown.delete(e.button); });
  canvas.addEventListener('wheel', (e) => { one.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });

  // ---- touch buttons, made from the actions that ask for one
  const touchHeld = new Set(), touchLatch = new Set();
  function makeTouch(a) {
    const t = a.touch, id = 'b-' + a.name;
    if (t.menu) {
      gb.ui.button(id, t.label, () => { if (live(a, one)) one._queue.add(a.name); }, { pin: t.pin });
      return;
    }
    let b = $(id);
    if (!b) { b = document.createElement('button'); b.id = id; b.type = 'button'; $('pad').appendChild(b); }
    b.textContent = t.label; b.className = 'slot-' + (t.slot || 'extra');
    gb.ui.tap(b, () => {
      if (t.toggle) { if (touchLatch.has(a.name)) touchLatch.delete(a.name); else touchLatch.add(a.name); b.classList.toggle('on', touchLatch.has(a.name)); }
      if (live(a, one)) one._queue.add(a.name);
    });
    b.addEventListener('pointerdown', () => touchHeld.add(a.name));
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => touchHeld.delete(a.name));
  }
  const showTouch = (name, on) => { const b = $('b-' + name); if (b) b.hidden = on === false; };

  // ---- controllers
  function gamepads() { try { return (navigator.getGamepads && navigator.getGamepads()) || []; } catch (err) { return []; } }
  const padState = {};   // per controller index: { prev: [], holdStart: [], holdFired: [] }
  const dz = (v) => { const a = Math.abs(v); return a < S.deadzone ? 0 : Math.sign(v) * (a - S.deadzone) / (1 - S.deadzone); };
  const padNames = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'View', 9: 'Menu', 10: 'L stick click', 11: 'R stick click', 12: 'D-pad up', 13: 'D-pad down', 14: 'D-pad left', 15: 'D-pad right' };
  // Which controller each player has: player one takes the first one not given to another player.
  function assignPads(list) {
    const taken = new Set(players.slice(1).filter((p) => p.active && p.padIndex >= 0).map((p) => p.padIndex));
    if (one.padIndex === -2) return;   // player one gave her controller to another player and stays on the keyboard
    if (one.padIndex < 0 || taken.has(one.padIndex) || !list[one.padIndex] || !list[one.padIndex].connected) {
      one.padIndex = -1;
      for (const g of list) if (g && g.connected && !taken.has(g.index)) { one.padIndex = g.index; if (g.mapping === 'standard') break; }
    }
  }
  function readPad(p, list, now) {
    const out = { mx: 0, my: 0, lx: 0, ly: 0 };
    const gp = p.padIndex >= 0 ? list[p.padIndex] : null;
    if (!gp || !gp.connected) return out;
    const st = padState[gp.index] = padState[gp.index] || { prev: [], holdStart: [], holdFired: [] };
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    out.mx = dz(gp.axes[0] || 0); out.my = -dz(gp.axes[1] || 0);
    out.lx = dz(gp.axes[2] || 0); out.ly = dz(gp.axes[3] || 0);
    for (let i = 0; i < gp.buttons.length; i++) {
      const down = b(i), was = !!st.prev[i];
      st.prev[i] = down;
      const holds = ACTIONS.filter((a) => a.padHold === i && live(a, p));
      let taps = ACTIONS.filter((a) => a.pad === i && live(a, p) && (!a.padWhen || a.padWhen(p)));
      if (taps.length > 1) { const top = Math.max(...taps.map((a) => a.priority || 0)); taps = taps.filter((a) => (a.priority || 0) === top); }   // a shared button: the most important live action wins
      if (down && !was && CAPTURE.fn && p === one) { const f = CAPTURE.fn; CAPTURE.fn = null; f({ pad: i }); continue; }
      if (down && !was) { st.holdStart[i] = now; st.holdFired[i] = false; if (!holds.length) for (const a of taps) p._queue.add(a.name); }
      if (down && holds.length && !st.holdFired[i] && now - st.holdStart[i] > S.holdTime * 1000) { st.holdFired[i] = true; for (const a of holds) p._queue.add(a.name); }
      if (!down && was && holds.length && !st.holdFired[i]) for (const a of taps) p._queue.add(a.name);
      if (down) for (const a of taps) if (a.held) p._held.add(a.name);
    }
    if (p === one && (out.mx || out.my || out.lx || out.ly || gp.buttons.some((x) => x.pressed))) setDevice('pad');
    if (gp.buttons.some((x) => x.pressed)) gb.emit('padpress', p.index);
    return out;
  }

  // ---- each frame
  gb.phase('input', () => {
    const list = gamepads(), now = gb.time.t * 1000;   // game time, so holds work the same when stepped or paused
    assignPads(list);
    for (const p of players) {
      if (!p.active) continue;
      p._held.clear();
      const pad = readPad(p, list, now);
      let mx = pad.mx, my = pad.my;
      if (p === one) {
        const k = (c) => keys.has(c) ? 1 : 0;
        mx += k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft') + touch.x;
        my += k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') - touch.y;
        for (const a of ACTIONS) {
          if (!a.held && !(a.touch && a.touch.toggle)) continue;
          if ((a.keys.some((c) => keys.has(c)) || touchHeld.has(a.name) || touchLatch.has(a.name) || (a.mouse !== null && mouseDown.has(a.mouse))) && live(a, p)) p._held.add(a.name);
        }
      }
      const len = Math.hypot(mx, my);
      if (len > 1) { mx /= len; my /= len; }
      p.mx = mx; p.my = my; p.lookX = pad.lx; p.lookY = pad.ly;
      for (const n of TOGGLES) {   // tap-to-hold (accessibility): a tap latches a held action, the next tap lets go
        const t = p._tog || (p._tog = {});
        if (p._queue.has(n)) t[n] = !t[n];
        if (t[n] && byName[n] && live(byName[n], p)) p._held.add(n);
      }
      p._pressed = p._queue; p._queue = new Set();
    }
    if (hintsDirty) renderHints();
  });

  // ---- device, hints and the Controls sheet
  let device = '', hintsDirty = true;
  function setDevice(d) {
    if (d === device) return;
    device = d; one.device = d;
    $('touch').hidden = d !== 'touch';
    document.body.classList.toggle('touch', d === 'touch');
    hintsDirty = true;
    gb.emit('device', d);
  }
  const keyName = (c) => c.replace(/^Key|^Digit/, '').replace(/^Shift(Left|Right)$/, 'Shift').replace(/^Control(Left|Right)$/, 'Ctrl').replace(/^Arrow/, '');
  // How to do an action on a device, e.g. 'Space', 'A', 'Hold LB', 'JUMP'; '' if it has no binding there.
  function bindingFor(a, dev) {
    if (dev === 'kbm') return [...new Set(a.keys.map(keyName).concat(a.mouse === 0 ? ['click'] : a.mouse === 2 ? ['right mouse'] : []))].slice(0, 2).join(' / ');
    if (dev === 'pad') return a.padHold !== null ? 'Hold ' + padNames[a.padHold] : a.pad !== null ? padNames[a.pad] : '';
    if (dev === 'touch') return a.touch ? a.touch.label : '';
    return '';
  }
  const MOVE = { kbm: ['WASD', 'move'], pad: ['L stick', 'move'], touch: ['Thumbs', 'move and look'] };
  function renderHints() {
    hintsDirty = false;
    const dev = device || 'kbm';
    const list = [MOVE[dev]].concat(ACTIONS.filter((a) => a.hint && (!a.when || a.when(one)) && bindingFor(a, dev)).slice(0, 12).map((a) => [bindingFor(a, dev), a.hint]));
    gb.ui.hints(list.map((h) => '<span class="key">' + h[0] + '</span> ' + h[1]).join(' · '));
  }
  const controls = gb.ui.sheet('controlsSheet', 'Controls', (s) => {
    const rows = ACTIONS.filter((a) => a.hint).map((a) => '<tr><td>' + a.hint + '</td><td>' + (bindingFor(a, 'kbm') || '–') + '</td><td>' + (bindingFor(a, 'pad') || '–') + '</td><td>' + (bindingFor(a, 'touch') || (a.touch ? '' : '–')) + '</td></tr>');
    s.body.innerHTML = '<table><tr><th></th><th>Keyboard</th><th>Controller</th><th>Touch</th></tr><tr><td>move</td><td>WASD</td><td>L stick</td><td>left thumb</td></tr><tr><td>look</td><td>mouse</td><td>R stick</td><td>right thumb</td></tr>' + rows.join('') + '</table>';
  });
  gb.ui.button('bHelp', 'Controls', () => gb.ui.lit('bHelp', controls.toggle()));
  action('controls', { keys: ['KeyH'], pad: 8, players: 'one', hint: '', when: () => true });
  gb.phase('think', () => { if (one.pressed('controls')) gb.ui.lit('bHelp', controls.toggle()); });
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && controls.isOpen) { controls.close(); gb.ui.lit('bHelp', false); } });
  setDevice(window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'kbm');

  return {
    look: S, action, actions: () => ACTIONS.map((a) => a.name), player: (i) => players[i || 0], players, one, gamepads, pointerLock,
    get device() { return device; }, setDevice, showTouch, refreshHints: () => { hintsDirty = true; }, bindingFor: (n, dev) => byName[n] ? bindingFor(byName[n], dev || device) : '',
    // re-mapping and tap-to-hold (kits/access)
    rebind: (n, b) => { const a = byName[n]; if (!a) return false; if (b.keys) a.keys = b.keys.slice(); if (b.pad !== undefined) a.pad = b.pad; if (b.padHold !== undefined) a.padHold = b.padHold; hintsDirty = true; return true; },
    bindings: () => ACTIONS.filter((a) => a.hint || a.touch).map((a) => ({ name: a.name, hint: a.hint, keys: a.keys.slice(), pad: a.pad, padHold: a.padHold, held: a.held })),
    padName: (i) => padNames[i] || 'button ' + i, keyName: (c) => keyName(c),
    tapToHold: (n, on) => { if (on) TOGGLES.add(n); else { TOGGLES.delete(n); for (const p of players) if (p._tog) p._tog[n] = false; } return [...TOGGLES]; },
    captureNext: (fn) => { CAPTURE.fn = fn; },
    actionInfo: (n) => { const a = byName[n]; return a ? { hint: a.hint, live: live(a, one), touch: a.touch } : null; },
    join: (i, padIndex) => { const p = players[i]; p.active = true; if (padIndex !== undefined) p.padIndex = padIndex; return p; },
    leave: (i) => { if (i > 0) { players[i].active = false; players[i].padIndex = -1; } },
    kit: { bind: (name, opts) => action(name, opts), pressed: (name, i) => players[i || 0].pressed(name), actionHeld: (name, i) => players[i || 0].held(name) }
  };
});
