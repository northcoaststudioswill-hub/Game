'use strict';
// Starhaven (3D): input. Left thumb anywhere on the left half moves; a drag on the right half turns the camera;
// buttons on the right act. Keyboard (WASD, arrows or mouse drag to look, J strike, K or Space roll, B bow, E talk,
// Tab lock, Q paint) and a gamepad drive the same state. Adapted from Second Chance's input.
(function (S) {
  const I = S.input = { move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, touch: false, held: {}, device: 'keys' };
  // which device she is being played with, last: the prompts, hints and control cards follow it
  I.use = function (d) { if (I.device === d) return; I.device = d; const b = document.body.classList; b.toggle('dev-pad', d === 'pad'); b.toggle('dev-keys', d === 'keys'); b.toggle('dev-touch', d === 'touch'); if (S.hud && S.hud.deviceChanged) S.hud.deviceChanged(); };
  const NAVKEY = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Backspace: 'back', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };
  const press = {}, keys = {}, stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, drag = { id: null, x: 0, y: 0, moved: 0, t: 0, mouse: false };
  let lookX = 0, lookY = 0, padPrev = []; const stickNav = { dir: null, next: 0 };
  const now = () => performance.now() / 1000;
  let hush = 0; I.hush = s => { hush = now() + s; };   // a talk has just ended: the press that was hurrying it along does not start it over
  I.press = n => { if (n === 'interact' && now() < hush) return; press[n] = now(); };
  I.take = n => { if (press[n] !== undefined && now() - press[n] <= 0.25) { delete press[n]; return true; } return false; };
  I.reset = () => { for (const k in press) delete press[k]; lookX = lookY = 0; };
  const KEY = { Digit1: 'paint1', Digit2: 'paint2', Digit3: 'paint3', KeyJ: 'attack', KeyK: 'dodge', Space: 'dodge', KeyB: 'bow', KeyE: 'interact', KeyF: 'interact', Enter: 'interact', Tab: 'lock', KeyR: 'lock', KeyQ: 'paint', Escape: 'pause' };
  const HOLD = { KeyB: 'bow', KeyJ: 'attack' };

  // a short rumble on the controller, if it has one and the setting is on
  I.rumble = function (strong, ms) { if (!S.settings.rumble || I.device !== 'pad' || !I.pad) return; const v = I.pad.vibrationActuator; if (!v || !v.playEffect) return; try { v.playEffect('dual-rumble', { duration: ms || 120, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, strong * 0.7) }); } catch (e) {} };
  // the controller drops out mid-play: pause, and say so
  window.addEventListener('gamepaddisconnected', () => { if (I.device !== 'pad') return; I.pad = null; if (S.ui && document.getElementById('title').hidden && !document.getElementById('menu').classList.contains('show')) { S.ui.menu(true); S.ui.toast('Controller disconnected. The game is paused.'); } });
  window.addEventListener('gamepadconnected', () => { if (S.ui && S.ui.toast && document.getElementById('title').hidden) S.ui.toast('Controller connected'); });
  I.init = function () {
    const stage = document.getElementById('stage'), el = document.getElementById('stick'), nub = el.firstElementChild;
    window.addEventListener('keydown', e => { if (e.isTrusted && S.ui.navActive()) setTimeout(() => { if (!S.ui.navActive()) I.takeBack(); }, 30); }, true);
    window.addEventListener('keydown', e => {
      if (e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;   // typing a note in the feedback box
      if (e.repeat && !(S.ui.navActive && S.ui.navActive() && /^Arrow/.test(e.code))) return; keys[e.code] = true; S.audio.unlock(); I.use('keys');
      if (S.ui.navActive && S.ui.navActive() && NAVKEY[e.code]) { e.preventDefault(); S.ui.key(NAVKEY[e.code]); return; }   // menus, choices and the title: arrows (or WASD) move, Enter picks, Backspace goes back
      if (HOLD[e.code]) I.held[HOLD[e.code]] = true;
      if (/^paint\d$/.test(KEY[e.code] || '')) { const i = +KEY[e.code].slice(5) - 1; if (S.paint && S.paint.list[i]) { S.paint.i = i; S.paint.show(); S.audio.sfx('ui'); } return; }   // 1, 2, 3: choose a paint
      if (e.code === 'Escape' && I.noteEsc) I.noteEsc();
      if (KEY[e.code]) { e.preventDefault(); if (S.ui.key(KEY[e.code])) return; I.press(KEY[e.code]); } else if (!/^(Key[WASD]|Arrow|Shift|Control|Alt|Meta)/.test(e.code)) S.ui.key('any');   /* any key goes on, but not the ones her fingers rest on */
      if (e.code.indexOf('Arrow') === 0) e.preventDefault();
    });
    window.addEventListener('keyup', e => { keys[e.code] = false; if (HOLD[e.code]) I.held[HOLD[e.code]] = false; });
    window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; I.held = {}; });
    document.querySelectorAll('.btn').forEach(b => {
      const act = b.dataset.act;
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); S.audio.unlock(); setTouch(); I.use('touch'); b.classList.add('dn'); I.held[act] = true; if (S.ui.key(act)) return; if (act === 'swap') { if (S.paint) S.paint.cycle(1); return; } I.press(act); });
      const up = () => { b.classList.remove('dn'); I.held[act] = false; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); b.addEventListener('lostpointercapture', up);
    });
    function setTouch() { if (!I.touch) { I.touch = true; document.body.classList.add('touch'); } I.use('touch'); }
    I.setTouch = setTouch;
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) setTouch();
    stage.addEventListener('pointerdown', e => {
      S.audio.unlock(); if (S.ui.blocking() && !(e.pointerType === 'touch' && S.ui.remark())) { if (e.pointerType === 'touch') S.ui.touch(e); else S.ui.tap(); return; }   // (a remark on a phone: the finger is for moving, and she goes on talking)
      if (e.pointerType === 'touch') {
        setTouch();
        if (e.clientX < window.innerWidth * 0.45 && stick.id === null) {
          stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
          el.style.left = e.clientX + 'px'; el.style.top = e.clientY + 'px'; el.style.bottom = 'auto'; el.style.translate = '-50% -50%'; el.classList.add('on');
        } else if (drag.id === null) { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.mouse = false; }
      } else if (lockOn()) { mouseBtn(e.button, true); }   // the mouse is captured: left strikes, right draws the bow
      else if (canLock()) { want = true; try { const r = stage.requestPointerLock(); if (r && r.catch) r.catch(() => { I.noLock = true; }); } catch (er) { I.noLock = true; } }   // desktop: the first click captures the mouse for looking
      else if (drag.id === null) { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.t = now(); drag.mouse = true; try { stage.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } }
      e.preventDefault();
    });
    stage.addEventListener('pointermove', e => {
      if (e.pointerId === stick.id) {
        let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy), R = 56;
        if (d > R) { dx *= R / d; dy *= R / d; }
        stick.x = dx / R; stick.y = -dy / R; nub.style.translate = dx + 'px ' + dy + 'px';
      } else if (e.pointerId === drag.id) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
        const k = 0.0056 * (drag.mouse ? 0.8 : 1) * Math.min(1.6, 700 / Math.max(320, window.innerHeight)); lookX += dx * k; lookY += dy * k * 0.7;
      }
    });
    const end = e => {
      if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; nub.style.translate = '0 0'; el.classList.remove('on'); el.style.left = el.style.top = el.style.bottom = el.style.translate = ''; }
      if (e.pointerId === drag.id) { if (drag.mouse && drag.moved < 7 && now() - drag.t < 0.3 && !S.ui.blocking()) I.press('attack'); drag.id = null; }
    };
    stage.addEventListener('pointerup', e => { if (lockOn() && e.pointerType === 'mouse') { mouseBtn(e.button, false); return; } end(e); }); stage.addEventListener('pointercancel', end);
    // ---- desktop mouse look: the pointer is captured while she plays and freed for menus and choices
    const lockOn = () => document.pointerLockElement === stage;
    const canLock = () => S.settings.mouseLock !== false && !I.noLock && !I.touch && !!stage.requestPointerLock && !S.ui.blocking() && document.getElementById('title').hidden && !(S.test && S.test.fast);
    let want = false, freeing = false, escT = 0, lockedAt = 0;
    // back from a choice or the menu, picked by the mouse or the keys: the mouse is hers again without another click
    const takeBack = () => { if (!I.toldLock || lockOn() || S.paused || I.device !== 'keys' || !canLock()) return; try { const r = stage.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
    document.addEventListener('click', e => { if (e.isTrusted && e.detail && e.target.closest && e.target.closest('#menu, #choices')) setTimeout(takeBack, 30); }, true);
    I.takeBack = takeBack;
    function mouseBtn(b, down) {
      if (b === 0) { I.held.attack = I.mAtk = down; if (down) { I.use('keys'); if (S.ui.blocking() && !S.ui.remark()) S.ui.tap(); else if (!S.ui.key('attack')) I.press('attack'); } }
      else if (b === 2) { I.held.bow = I.mBow = down; if (down && (!S.ui.blocking() || S.ui.remark())) I.press('bow'); }
    }
    document.addEventListener('mousemove', e => { if (!lockOn() || !lockedAt || performance.now() - lockedAt < 80) return;   /* (as it is captured the browser reports one great leap, to where the mouse was: that is not a look) */ const k = 0.0026; lookX += (e.movementX || 0) * k; lookY += (e.movementY || 0) * k * 0.8; });
    document.addEventListener('pointerlockchange', () => {
      if (S.hud && S.hud.deviceChanged) S.hud.deviceChanged();   // the look hint says to click first, until she has
      lockedAt = lockOn() ? performance.now() : 0;
      if (lockOn()) { want = false; document.body.classList.add('mlock'); if (!I.toldLock) { I.toldLock = true; S.ui.toast('The mouse turns the camera. Left click strikes, hold right to aim the bow. Esc frees the mouse.'); } return; }
      document.body.classList.remove('mlock'); I.held.attack = I.held.bow = I.mAtk = I.mBow = false;
      if (freeing) { freeing = false; return; }
      // Esc frees the mouse (the browser takes that key): treat it as Esc, and pause
      const pause = () => { if (!lockOn() && performance.now() - escT > 400 && document.getElementById('title').hidden && !document.getElementById('menu').classList.contains('show')) S.ui.menu(true); };
      setTimeout(pause, 60); setTimeout(pause, 350);   // once more, in case a slow frame swallowed the first
    });
    document.addEventListener('pointerlockerror', () => { if (want) I.noLock = true; want = false; });
    I.freeMouse = () => { if (lockOn()) { freeing = true; document.exitPointerLock(); } };
    I.noteEsc = () => { escT = performance.now(); };
    stage.addEventListener('contextmenu', e => e.preventDefault());
  };

  // one shape for every analogue stick, the pad's and the touch one: a round dead zone (no snapping to the axes), the
  // rest of the range rescaled from nothing to full so a slight push is a slow walk, and full a little before the rim
  const DZ = 0.15, RIM = 0.92;
  I.shape = function (x, y) { const m = Math.hypot(x, y); if (m <= DZ) return { x: 0, y: 0 }; const k = Math.min(1, (m - DZ) / (RIM - DZ)) / m; return { x: x * k, y: y * k }; };
  I.frame = function (rdt) {
    const ts = I.shape(stick.x, stick.y); let mx = ts.x, my = ts.y;
    if (keys.KeyA) mx -= 1; if (keys.KeyD) mx += 1; if (keys.KeyW) my += 1; if (keys.KeyS) my -= 1;
    let lx = lookX * S.settings.sens, ly = lookY * S.settings.sens * (S.settings.invert ? -1 : 1); lookX = lookY = 0;   // camera sensitivity, and invert look
    if (keys.ArrowLeft) lx -= 2.4 * rdt; if (keys.ArrowRight) lx += 2.4 * rdt; if (keys.ArrowUp) ly -= 1.4 * rdt; if (keys.ArrowDown) ly += 1.4 * rdt;
    if (I.freeMouse && S.ui.navActive && S.ui.navActive()) I.freeMouse();
    { const cue = !!I.toldLock && !document.pointerLockElement && I.device === 'keys' && !I.touch && !I.noLock && S.settings.mouseLock !== false
        && document.getElementById('title').hidden && !S.ui.blocking() && !S.paused;   // the mouse was freed (a menu, a choice): say how to take it back
      if (cue !== !!I.cueOn) { I.cueOn = cue; document.body.classList.toggle('mcue', cue); } }   // a menu, a choice or the title: the cursor comes back
    // the controller: an Xbox pad reports the standard layout. Some other device (a headset, a wheel, a virtual pad)
    // can sit first in the list on Windows, so take a standard pad first, and the one pressed most recently
    const all = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected), std = all.filter(g => g.mapping === 'standard');
    const pads = (std.length ? std : all).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    for (const gp of pads) {
      { const ps = I.shape(gp.axes[0] || 0, gp.axes[1] || 0); mx += ps.x; my -= ps.y; } { const ls = I.shape(gp.axes[2] || 0, gp.axes[3] || 0), lm = Math.hypot(ls.x, ls.y), c = lm > 0 ? Math.pow(lm, 1.5) / lm : 0; lx += ls.x * c * 2.9 * rdt; ly += ls.y * c * 1.6 * rdt; }   /* the same round dead zone, and a curve: fine aim near the middle of the stick */
      I.pad = gp; const map = { 0: 'interact', 1: 'dodge', 2: 'attack', 3: 'bow', 5: 'lock', 4: 'paint', 9: 'pause', 8: S.dev && S.dev.on ? 'dev' : 'pause', 7: 'attack', 6: 'bow', 11: 'lock', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };   /* R3 locks on too */
      // in a menu, a choice or the title the pad navigates: A picks, B goes back, LB and RB change tabs
      const nav = S.ui.navActive && S.ui.navActive(), navMap = { 0: 'interact', 1: 'back', 2: 'interact', 4: 'tabL', 5: 'tabR', 9: 'pause', 8: 'pause', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
      const bowHeld = !!((gp.buttons[3] && gp.buttons[3].pressed) || (gp.buttons[6] && gp.buttons[6].value > 0.3));   // Y or the left trigger, either one held
      I.held.bow = !nav && (bowHeld || !!keys.KeyB || !!I.mBow);
      I.held.attack = !nav && (!!(gp.buttons[2] && gp.buttons[2].pressed) || !!(gp.buttons[7] && gp.buttons[7].pressed) || !!keys.KeyJ || !!I.mAtk);   // held: the charged cut
      gp.buttons.forEach((b, i) => { const a = nav ? navMap[i] : map[i]; if (b.pressed && !padPrev[i]) { I.use('pad'); if (a) { S.audio.unlock(); if (!S.ui.key(a) && !nav) { if (!/^(up|down|left|right)$/.test(a)) I.press(a); else if (a === 'up') S.ui.tipAgain(); else if ((a === 'left' || a === 'right') && !(S.paint && S.paint.cycle(a === 'left' ? -1 : 1)) && S.cam.lock) S.cam.switchLock(a === 'left' ? -1 : 1); } } }   /* in play the d-pad: up repeats the last tip, left and right move the lock */ padPrev[i] = b.pressed; });
      { const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; if (Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5 || Math.abs(gp.axes[2] || 0) > 0.5 || Math.abs(gp.axes[3] || 0) > 0.5) I.use('pad');
        if (S.paused && Math.abs(gp.axes[3] || 0) > 0.2) { const cd = document.querySelector('#menu.show .card'); if (cd) cd.scrollTop += gp.axes[3] * 900 * rdt; }   // the right stick scrolls a long page
        if (nav) { const dir = Math.abs(ay) > 0.55 ? (ay < 0 ? 'up' : 'down') : Math.abs(ax) > 0.55 ? (ax < 0 ? 'left' : 'right') : null, t = now();   // the stick as a d-pad, with repeat
          if (dir && (dir !== stickNav.dir || t > stickNav.next)) { S.ui.key(dir); stickNav.next = t + (dir === stickNav.dir ? 0.16 : 0.38); } stickNav.dir = dir; } }
      break;
    }
    { const p0 = pads[0], talk = !!(keys.KeyE || keys.KeyF || keys.Enter || (p0 && p0.buttons[0] && p0.buttons[0].pressed)); I.talkT = talk ? I.talkT || performance.now() : 0; }   // how long the talk button has been held: held down, the lines run past
    if (I.script) { mx = I.script.x; my = I.script.y; }
    const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
    I.move.x = m < 0.02 ? 0 : mx; I.move.y = m < 0.02 ? 0 : my; I.look.x = lx; I.look.y = ly;
  };
})(window.SH);
