'use strict';
/* SECOND CHANCE - input: left thumb moves, right thumb turns the camera, buttons on the right act.
   Keyboard, mouse and gamepad drive the same state. */
(function () {
  const I = SC.input = { move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, touch: false, sens: 1, device: 'keys', padKind: 'xbox', padIndex: -1 };

  /* ---------- which device is in the player's hands, and what its buttons are called ---------- */
  const PADNAMES = {
    xbox: { lb: 'LB', rb: 'RB', padX: 'X', padY: 'Y', interact: 'A', dodge: 'B', attack: 'X', power: 'Y', lock: 'RB', pause: 'MENU', board: 'VIEW', map: 'D-PAD UP', move: 'LEFT STICK', look: 'RIGHT STICK', confirm: 'A', back: 'B' },
    ps: { lb: 'L1', rb: 'R1', padX: '\u25a1', padY: '\u25b3', interact: '\u2715', dodge: '\u25cb', attack: '\u25a1', power: '\u25b3', lock: 'R1', pause: 'OPTIONS', board: 'SHARE', map: 'D-PAD UP', move: 'LEFT STICK', look: 'RIGHT STICK', confirm: '\u2715', back: '\u25cb' },
    nin: { lb: 'L', rb: 'R', padX: 'Y', padY: 'X', interact: 'B', dodge: 'A', attack: 'Y', power: 'X', lock: 'R', pause: '+', board: '\u2212', map: 'D-PAD UP', move: 'LEFT STICK', look: 'RIGHT STICK', confirm: 'B', back: 'A' }
  };
  const KEYNAMES = { interact: 'E', dodge: 'SPACE', attack: 'J', power: 'L', lock: 'TAB', pause: 'ESC', board: 'C', map: 'M', move: 'W A S D', look: 'MOUSE', confirm: 'ENTER', back: 'ESC' };
  const TOUCHNAMES = { interact: 'LOOK', dodge: 'DODGE', attack: 'ATTACK', power: 'POWER', lock: 'LOCK', pause: 'II', board: 'CASE', map: 'II', move: 'LEFT THUMB', look: 'DRAG RIGHT SIDE', confirm: 'TAP', back: 'TAP' };
  const SLOT = { interact: 'a', dodge: 'b', attack: 'x', power: 'y', confirm: 'a', back: 'b', padX: 'x', padY: 'y' };
  I.name = act => (I.device === 'pad' ? PADNAMES[I.padKind] : I.device === 'touch' ? TOUCHNAMES : KEYNAMES)[act] || '';
  /* the button as a little picture, for prompts; nothing on a touch screen, where the button itself is on the glass */
  I.glyph = act => I.device === 'touch' ? '' : I.device === 'pad' ? '<kbd class="gp ' + I.padKind + (SLOT[act] ? ' gp-' + SLOT[act] : ' gp-w') + '">' + I.name(act) + '</kbd>' : '<kbd>' + I.name(act) + '</kbd>';
  function setDevice(d) {
    if (I.device === d) return; I.device = d;
    const b = document.body; b.classList.toggle('dev-pad', d === 'pad'); b.classList.toggle('dev-keys', d === 'keys'); b.classList.toggle('dev-touch', d === 'touch');
    b.dataset.pad = d === 'pad' ? I.padKind : ''; SC.emit('device', d);
  }
  I.setDevice = setDevice;
  // by maker's number first, then by name. A PlayStation pad often calls itself just "Wireless Controller"; so does an Xbox one, with "Xbox" in front
  const padKind = id => /045e|xbox|xinput/i.test(id) ? 'xbox' : /054c|sony|dualshock|dualsense|playstation|^wireless controller/i.test(id) ? 'ps' : /057e|nintendo|switch|joy-con|pro controller/i.test(id) ? 'nin' : 'xbox';
  /* rumble strength: OFF, SOFT or FULL (settings.rumble false, 0.5 or true) */
  const rk = () => SC.settings.rumble === false ? 0 : typeof SC.settings.rumble === 'number' ? SC.settings.rumble : 1;
  I.rumble = function (strong, weak, ms) {
    if (I.device !== 'pad' || !rk()) return; strong *= rk(); weak *= rk();
    const t = performance.now(); if (t < (I._rT || 0) && strong < (I._rS || 0)) return; I._rT = t + (ms || 80); I._rS = strong;   // a small buzz never cuts a big one short
    const gp = (navigator.getGamepads ? navigator.getGamepads() : [])[I.padIndex], a = gp && gp.vibrationActuator;
    try { if (a && a.playEffect) { const r = a.playEffect('dual-rumble', { startDelay: 0, duration: ms || 80, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }); if (r && r.catch) r.catch(() => {}); }
      else if (gp && gp.hapticActuators && gp.hapticActuators[0]) gp.hapticActuators[0].pulse(Math.min(1, strong), ms || 80); } catch (e) { /* no motors */ }
    I.lastRumble = [strong, weak, ms];
  };
  /* the Xbox pad's impulse triggers, where the browser can reach them: a kick under the finger */
  I.triggers = function (left, right, ms) {
    if (I.device !== 'pad' || !rk() || I.padKind !== 'xbox') return;
    const gp = (navigator.getGamepads ? navigator.getGamepads() : [])[I.padIndex], a = gp && gp.vibrationActuator;
    try { if (a && a.playEffect && (!a.effects || a.effects.indexOf('trigger-rumble') >= 0)) { const r = a.playEffect('trigger-rumble', { startDelay: 0, duration: ms || 90, strongMagnitude: 0, weakMagnitude: 0, leftTrigger: Math.min(1, left * rk()), rightTrigger: Math.min(1, right * rk()) }); if (r && r.catch) r.catch(() => {}); } } catch (e) { /* no trigger motors */ }
    I.lastTriggers = [left, right, ms];
  };
  /* the world's loud moments, felt as well as heard: the sound decides the rumble */
  const FEEL = { gavel: [0.55, 0.3, 110, 0, 0.5], gunshot: [1, 1, 220, 1, 1], door: [0.18, 0.12, 80], clue: [0.12, 0.3, 90], slam: [0.8, 0.6, 260, 0.6, 0.6], boom: [1, 0.8, 380, 0.7, 0.7],
    finish: [0.9, 0.9, 320, 0, 1], perfect: [0.2, 0.6, 90, 0.6, 0], thunder: [0.35, 0.1, 900], shade: [0.25, 0.4, 140], ember: [0.6, 0.4, 220, 0, 0.6], revive: [0.7, 0.9, 400], splash: [0.4, 0.3, 200], plunge: [0.6, 0.4, 300] };
  I.feel = function (name) { const f = FEEL[name]; if (!f) return; I.rumble(f[0], f[1], f[2]); if (f[3] || f[4]) I.triggers(f[3] || 0, f[4] || 0, Math.min(200, f[2])); };
  const press = {}, keys = {}, stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, drag = { id: null, x: 0, y: 0, moved: 0, t: 0, mouse: false };
  let lookX = 0, lookY = 0, padPrev = {}, navX = 0, navY = 0, navT = 0, flick = 0, navArm = false;
  const now = () => performance.now() / 1000;
  I.press = n => { press[n] = now(); I.last = n; };
  I.buffered = (n, w) => press[n] !== undefined && now() - press[n] <= w;
  I.clear = n => { delete press[n]; };
  I.take = n => { if (I.buffered(n, 0.25)) { delete press[n]; return true; } return false; };
  I.reset = () => { for (const k in press) delete press[k]; lookX = lookY = 0; };
  /* the press after the one that closed a conversation, a page or a menu (a thumb still mashing, a double click) does not
     carry on into the street: no talking to the same man again, no punch at the air, no power spent, for a moment */
  const ACT = { interact: 1, attack: 1, power: 1 }; I.calm = 0;   // a dodge is never held back: straight out of the pause menu, a fight may need one
  const act = n => { if (I.calm > 0 && ACT[n]) return; I.press(n); };

  const KEY = { KeyJ: 'attack', KeyK: 'dodge', Space: 'dodge', KeyL: 'power', KeyQ: 'power', KeyE: 'interact', KeyF: 'interact', Tab: 'lock', KeyR: 'lock', Escape: 'pause', KeyP: 'pause', Enter: 'interact', KeyC: 'board', KeyM: 'map' };
  // with a menu, a conversation or a page up, the same keys steer that instead
  const NAVKEY = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const OKKEY = { Enter: 1, Space: 1, KeyE: 1, KeyF: 1, KeyJ: 1 }, BACKKEY = { Escape: 1, Backspace: 1 };
  I.init = function () {
    const stage = document.getElementById('stage'), el = document.getElementById('stick'), nub = el.firstElementChild;
    const blocked = () => SC.ui.blocking();
    window.addEventListener('keydown', e => {
      SC.audio.unlock(); setDevice('keys');
      if (SC.ui.blocking()) {
        I.calm = 0.45;
        // a key still held from walking (its repeats) does not walk the cursor too: only a fresh press, or one made here, does
        if (NAVKEY[e.code]) { e.preventDefault(); if (!(e.repeat && keys[e.code])) SC.ui.nav(NAVKEY[e.code][0], NAVKEY[e.code][1]); return; }
        if (e.repeat) return;
        if (OKKEY[e.code]) { e.preventDefault(); SC.ui.confirm(); return; }
        if (e.code === 'KeyP') { e.preventDefault(); SC.ui.pauseKey(); return; }
        if (BACKKEY[e.code]) { e.preventDefault(); SC.ui.backOrResume(); return; }
        if (/^Digit/.test(e.code)) return;
        if (KEY[e.code]) e.preventDefault(); if (/^(board|map|lock)$/.test(KEY[e.code])) return;   // the case board, map and lock keys don't turn a page of talk
        SC.ui.key('any'); return;
      }
      if (e.repeat) return; keys[e.code] = true;
      if (KEY[e.code]) { e.preventDefault(); if (SC.ui.key(KEY[e.code])) return; act(KEY[e.code]); } else SC.ui.key('any');
      if (e.code.indexOf('Arrow') === 0) e.preventDefault();
    });
    window.addEventListener('keyup', e => { keys[e.code] = false; });
    window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    document.querySelectorAll('.btn').forEach(b => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); SC.audio.unlock(); if (e.pointerType === 'touch') setTouch(); b.classList.add('dn'); if (!blocked()) act(b.dataset.act); });
      const up = () => b.classList.remove('dn'); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
    });
    function setTouch() { if (!I.touch) { I.touch = true; document.body.classList.add('touch'); } setDevice('touch'); }
    document.body.classList.add('dev-keys');
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) setTouch();
    window.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') setTouch(); else setDevice('keys'); }, true);
    window.addEventListener('gamepadconnected', e => { I.padIndex = e.gamepad.index; I.padKind = padKind(e.gamepad.id); SC.emit('pad', true, e.gamepad); });
    window.addEventListener('gamepaddisconnected', e => { if (e.gamepad.index === I.padIndex) { I.padIndex = -1; SC.emit('pad', false, e.gamepad); if (I.device === 'pad') setDevice(I.touch ? 'touch' : 'keys'); } });
    stage.addEventListener('pointerdown', e => {
      SC.audio.unlock(); if (e.target.closest('.btn,[data-ui],.mbtn,.pcard,#rotate')) return;
      if (blocked()) { I.calm = 0.45; SC.ui.tap(); return; }
      if (e.pointerType === 'touch') {
        setTouch();
        if (e.clientX < window.innerWidth * 0.42 && stick.id === null) {
          stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
          el.style.left = e.clientX + 'px'; el.style.top = e.clientY + 'px'; el.style.bottom = 'auto'; el.style.translate = '-50% -50%'; el.classList.add('on');
        } else if (drag.id === null) { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.mouse = false; }
      } else if (drag.id === null) { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.t = now(); drag.mouse = true; try { stage.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } }
      e.preventDefault();
    });
    stage.addEventListener('pointermove', e => {
      if (e.pointerId === stick.id) {
        let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy), R = 56;
        if (d > R) { dx *= R / d; dy *= R / d; }
        stick.x = dx / R; stick.y = -dy / R; nub.style.translate = dx + 'px ' + dy + 'px';
      } else if (e.pointerId === drag.id) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
        const k = 0.0062 * I.sens * (drag.mouse ? 0.8 : 1) * Math.min(1.6, 700 / Math.max(320, window.innerHeight)); lookX += dx * k; lookY += dy * k * 0.7;
      }
    });
    const end = e => {
      if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; nub.style.translate = '0 0'; el.classList.remove('on'); el.style.left = el.style.top = el.style.bottom = el.style.translate = ''; }
      if (e.pointerId === drag.id) { if (drag.mouse && drag.moved < 7 && now() - drag.t < 0.3 && !blocked()) act('attack'); drag.id = null; }
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('contextmenu', e => e.preventDefault());
  };

  I.frame = function (rdt) {
    if (SC.ui.blocking()) I.calm = 0.45; else if (I.calm > 0) I.calm -= rdt;
    let mx = stick.x, my = stick.y;
    if (keys.KeyA) mx -= 1; if (keys.KeyD) mx += 1; if (keys.KeyW) my += 1; if (keys.KeyS) my -= 1;
    let lx = lookX, ly = lookY; lookX = lookY = 0;
    if (keys.ArrowLeft) lx -= 2.4 * rdt; if (keys.ArrowRight) lx += 2.4 * rdt; if (keys.ArrowUp) ly -= 1.4 * rdt; if (keys.ArrowDown) ly += 1.4 * rdt;
    // --- controller: the one last touched. Sticks have a round dead zone and a curve; buttons fire on the way down ---
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null;
    for (const g of pads) { if (!g || !g.connected) continue; if (!gp || g.index === I.padIndex) gp = g;
      if (g.index !== I.padIndex && (g.buttons.some(b => b.pressed) || Math.hypot(g.axes[0] || 0, g.axes[1] || 0) > 0.6)) { gp = g; I.padIndex = g.index; I.padKind = padKind(g.id); break; } }
    if (gp) {
      if (I.padIndex < 0) { I.padIndex = gp.index; I.padKind = padKind(gp.id); }
      const B = gp.buttons, down = i => !!(B[i] && (B[i].pressed || B[i].value > 0.5)), prev = padPrev[gp.index] || (padPrev[gp.index] = []);
      const stickOf = (x, y) => { const m = Math.hypot(x, y); if (m < 0.2) return [0, 0, 0]; const k = Math.min(1, (m - 0.2) / 0.75) / m; return [x * k, y * k, m]; };
      const L = stickOf(gp.axes[0] || 0, gp.axes[1] || 0), R = stickOf(gp.axes[2] || 0, gp.axes[3] || 0);
      let any = L[2] > 0.5 || R[2] > 0.5; for (let i = 0; i < B.length; i++) if (down(i)) any = true;
      if (any) { if (I.device !== 'pad') { I.padKind = padKind(gp.id); setDevice('pad'); } SC.audio.unlock(); }
      const edge = i => down(i) && !prev[i], blocked = SC.ui.blocking();
      if (I.device === 'pad' || any) {
        if (blocked) {
          // menus, conversations, pages: d-pad or stick moves, the bottom button chooses, the right one goes back
          // a stick still pushed over from walking does nothing here until it has been let go once
          const sxv = gp.axes[0] || 0, syv = gp.axes[1] || 0; if (Math.hypot(sxv, syv) < 0.3) navArm = true;
          const dpx = (down(15) ? 1 : 0) - (down(14) ? 1 : 0), dpy = (down(13) ? 1 : 0) - (down(12) ? 1 : 0), useStick = navArm && !dpx && !dpy;
          const nx = dpx || (useStick && Math.abs(sxv) > 0.6 && Math.abs(sxv) >= Math.abs(syv) ? Math.sign(sxv) : 0), ny = dpy || (useStick && Math.abs(syv) > 0.6 && Math.abs(syv) > Math.abs(sxv) ? Math.sign(syv) : 0);
          if (nx || ny) { if (nx !== navX || ny !== navY) { SC.ui.nav(nx, ny); navT = 0.34; } else if ((navT -= rdt) <= 0) { SC.ui.nav(nx, ny); navT = 0.13; } } navX = nx; navY = ny;
          const F = SC.ui.menuOpen && SC.ui.menuFns, hot = k => F && F[k] ? (SC.audio.sfx('ui'), F[k](), true) : false;
          // a scene with nobody talking: B held for a moment skips it; tapped, nothing, so a thumb mashing through talk can't lose a scene
          const sceneOnly = SC.ui.cineOn && !SC.ui.dlg && !SC.ui.pg && !SC.ui.menuOpen;
          if (sceneOnly && down(1)) { I.skipHold = (I.skipHold || 0) + rdt; SC.ui.skipHold(I.skipHold / 0.7); if (I.skipHold >= 0.7) { I.skipHold = 0; SC.ui.skipHold(0); SC.cine.skip(); } }
          else if (I.skipHold) { I.skipHold = 0; SC.ui.skipHold(0); }
          if (edge(0)) SC.ui.confirm(); else if (edge(1)) { if (!sceneOnly) SC.ui.back(); }
          else if (edge(2)) { if (!hot('padX')) SC.ui.key('any'); } else if (edge(3)) { if (!hot('padY')) SC.ui.key('any'); }
          else if (edge(4)) { if (!hot('padLB')) SC.ui.tab(-1); } else if (edge(5)) { if (!hot('padRB')) SC.ui.tab(1); }
          if (edge(9)) { SC.ui.pauseKey(); }
          if (edge(8) && !sceneOnly) SC.ui.back();   // VIEW is the notebook: over a scene it does nothing, rather than skip it
        } else {
          navX = navY = 0; navArm = false;
          mx += L[0]; my -= L[1];
          const cv = v => v * Math.abs(v), sp = I.sens * (0.75 + 0.25 * R[2]);
          lx += cv(R[0]) * 3.3 * sp * rdt; ly += cv(R[1]) * 1.9 * sp * rdt * (SC.settings.invY ? -1 : 1);
          const map = { 0: 'interact', 1: 'dodge', 2: 'attack', 3: 'power', 4: 'power', 5: 'lock', 6: 'dodge', 7: 'attack', 8: 'board', 9: 'pause', 11: 'lock', 12: 'map' };
          for (const i in map) if (edge(+i)) { if (!SC.ui.key(map[i])) act(map[i]); }
          if (edge(10)) SC.cam.recenter();
          // locked on: a flick of the right stick, or the d-pad, moves the lock to the next one over
          const fx = (down(15) ? 1 : 0) - (down(14) ? 1 : 0) || (SC.cam.lock && Math.abs(gp.axes[2] || 0) > 0.75 ? Math.sign(gp.axes[2]) : 0);
          if (fx && fx !== flick && SC.cam.lock) SC.cam.switchLock(fx); flick = fx;
        }
      }
      for (let i = 0; i < B.length; i++) prev[i] = down(i);
    }
    if (I.script) { mx = I.script.x; my = I.script.y; lx += I.script.lx || 0; ly += I.script.ly || 0; }
    const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
    I.move.x = m < 0.12 ? 0 : mx; I.move.y = m < 0.12 ? 0 : my; I.look.x = lx; I.look.y = ly;
  };
})();
