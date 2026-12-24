// ---------------------------------------------------------------- controllers
// Any standard-mapped gamepad (Xbox, PlayStation, Switch Pro in the browser's standard layout). It plays the game and
// drives every menu, so someone with only a controller can do everything: the title and chapter map, pause and the
// settings in it, the tug's panels, choices, the Record, the death and end screens.
//   Play:  left stick move · right stick camera · X strike (hold: heavy) · Y shove · B dodge · A use (hold to keep using)
//          LT aims the laser, RT fires it (RT on its own: tap a pulse, hold to draw it in) · LB or L3 sprint · RB skip a caption · LT brake (orbit) · Start pause · View the Record
//   Menus: d-pad or left stick moves between buttons · A selects · B goes back · left/right changes a slider or option · right stick scrolls
const GP = { on: false, idx: -1, prev: [], focus: null, rep: 0, dir: '', ownStick: false, l3: false, name: '' };
const PAD_KEY = { atk: 'X', lamp: 'RT', sh: 'Y', dg: 'B', use: 'A', move: 'The left stick moves', look: 'the right stick looks', sprint: 'LB', pause: 'Start', pick: 'The d-pad and A pick an answer', lookUp: 'Push the right stick down to look up' }, KB_KEY = { ...KEY };
function padLabels(on) {
  const pp = $('padPrompt'); if (pp) pp.hidden = on;
  PAD_ON = on; Object.assign(KEY, on ? PAD_KEY : KB_KEY); if (window.onboardRender && $('onboard')) window.onboardRender(); document.documentElement.classList.toggle('pad', on);
  const c = $('ctl'); if (c) { if (c.dataset.orig === undefined) c.dataset.orig = c.textContent;
    c.textContent = ZG.on ? ZG.help[on ? 1 : 0] : on ? 'Controller: left stick moves · right stick looks · X strike, hold for heavy · Y shove · B dodge · A use · LB sprint · RB skips a line · Start pause · View the Record' : c.dataset.orig; }
}
addEventListener('gamepadconnected', e => { GP.fresh = true; GP.on = true; GP.idx = e.gamepad.index; GP.name = (e.gamepad.id || 'Controller').replace(/\s*\(.*$/, '').slice(0, 40); padLabels(true); hint(`Controller connected · ${GP.name}`, 3); audio(); });
addEventListener('gamepaddisconnected', e => { if (e.gamepad.index !== GP.idx) return; GP.on = false; GP.idx = -1; padLabels(false); if (GP.ownStick) { stick.x = stick.y = 0; GP.ownStick = false; } setFocus(null); hint('Controller disconnected', 3); if (G.phase === 'play' && !G.paused) setPaused(true); });
// one layout for every browser. Chrome, Edge and Safari report an Xbox pad in the "standard" layout; Firefox on Linux (and
// some other setups) reports it raw: triggers and the right stick on other axes, the d-pad as an axis pair, Back and Start
// shifted. This turns the raw one into the standard one, so everything below reads the same buttons.
function readPad(gp) {
  if (gp.mapping === 'standard' || gp.axes.length < 6) return { b: i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5)), axes: gp.axes, n: gp.buttons.length };
  const raw = i => !!(gp.buttons[i] && gp.buttons[i].pressed), A = gp.axes, dx = A[6] || 0, dy = A[7] || 0;
  const map = [raw(0), raw(1), raw(2), raw(3), raw(4), raw(5), (A[2] || -1) > 0, (A[5] || -1) > 0, raw(6), raw(7), raw(9), raw(10), dy < -.5, dy > .5, dx < -.5, dx > .5, raw(8)];
  return { b: i => !!map[i], axes: [A[0] || 0, A[1] || 0, A[3] || 0, A[4] || 0], n: 17 };
}
function padRumble(ms, strong = .6) { const gp = GP.on && navigator.getGamepads ? navigator.getGamepads()[GP.idx] : null; const a = gp && gp.vibrationActuator; if (a && a.playEffect) a.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * .6 }).catch(() => { }); }

// ---- which layer of the interface is in front, and what in it can be chosen
const vis = el => !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]'); // (overlays are position:fixed, so no offsetParent)
function activeLayer() {
  if (vis($('onboard'))) return $('onboard');
  if (vis($('choice'))) return $('choice');
  for (const id of ['panel', 'pause', 'dead', 'end']) if (vis($(id))) return $(id);
  if (vis($('title'))) return $('title');
  return null;
}
function focusables(layer) {
  return [...layer.querySelectorAll('button, a[href], input, select, summary, .opt, [tabindex]:not([tabindex="-1"])')].filter(el => vis(el) && !el.disabled && !(el.closest('details:not([open])') && el.tagName !== 'SUMMARY'));
}
function setFocus(el) { if (GP.focus) GP.focus.classList.remove('gpfocus'); GP.focus = el; if (el) { el.classList.add('gpfocus'); try { el.focus({ preventScroll: true }); } catch (e) { } el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
function defaultFocus(list, layer) { return list.find(el => el.id === 'start' || el.id === 'pzResume') || list.find(el => el.classList.contains('go') && !el.classList.contains('ghost')) || list.find(el => el.classList.contains('opt')) || list[0]; }
// move to the nearest item in a direction, by where things are on screen
function moveFocus(dir, list) {
  const cur = GP.focus && list.includes(GP.focus) ? GP.focus : null; if (!cur) { setFocus(list[0]); return; }
  const r0 = cur.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2; let best = null, bs = 1e9;
  for (const el of list) { if (el === cur) continue; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dx = x - cx, dy = y - cy;
    const along = dir === 'right' ? dx : dir === 'left' ? -dx : dir === 'down' ? dy : -dy, across = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
    if (along <= 4) continue; const s = along + across * 2.2; if (s < bs) { bs = s; best = el; } }
  if (best) { setFocus(best); SFX.ui(); }
}
function adjust(el, d) {
  if (el.tagName === 'INPUT' && el.type === 'range') { const st = parseFloat(el.step) || .1; el.value = Math.min(parseFloat(el.max), Math.max(parseFloat(el.min), parseFloat(el.value) + d * st)); el.dispatchEvent(new Event('input', { bubbles: true })); SFX.ui(); return true; }
  if (el.tagName === 'SELECT') { el.selectedIndex = (el.selectedIndex + d + el.options.length) % el.options.length; el.dispatchEvent(new Event('change', { bubbles: true })); SFX.ui(); return true; }
  return false;
}
function activate(el) {
  if (!el) return; if (el.tagName === 'INPUT' && el.type === 'checkbox') { el.click(); return; }
  if (el.tagName === 'SELECT') { adjust(el, 1); return; } if (el.tagName === 'INPUT' && el.type === 'range') return;
  el.click();
}
function back(layer) {
  if (layer === $('panel')) { closePanel(); return; }
  if (layer === $('pause')) { setPaused(false); return; }
  if (layer === $('title')) { if ($('title').classList.contains('chapters-open')) $('tchapBack').click(); else if ($('title').classList.contains('confirming')) $('tnewNo').click(); return; }
  // choices, the death and end screens: B does nothing there (there's no "back" from a choice that has to be made)
}

// ---- every frame
function padTick(now) {
  requestAnimationFrame(padTick);
  if (!GP.on || !navigator.getGamepads) return;
  const gp = navigator.getGamepads()[GP.idx]; if (!gp) return; const R = readPad(gp);
  const b = R.b, down = i => b(i) && !GP.prev[i];
  const dz = v => Math.abs(v) < .2 ? 0 : (v - Math.sign(v) * .2) / .8, ax = i => dz(R.axes[i] || 0);
  // the press that woke the controller up (browsers only report one after a button) isn't also a press of whatever's focused
  if (GP.fresh) { GP.fresh = false; GP.prev = Array.from({ length: 17 }, (_, i) => b(i)); return; }
  // the opening flight over Meridian: any button skips it, and that press is spent (it doesn't also press the title)
  if (window.QB_CINE && QB_CINE.on) { if (Array.from({ length: 17 }, (_, i) => down(i)).some(Boolean)) QB_CINE.skip(); GP.prev = Array.from({ length: 17 }, (_, i) => b(i)); return; }
  const dt = Math.min(.05, (now - (GP.t || now)) / 1000); GP.t = now;
  const layer = activeLayer();
  if (layer) {
    // menus: let go of the game, then navigate
    if (GP.ownStick) { stick.x = stick.y = 0; GP.ownStick = false; } G.atkHeld = G.useHeld = false;
    const list = focusables(layer); if (!GP.focus || !list.includes(GP.focus)) setFocus(defaultFocus(list, layer));
    const lx = ax(0), ly = ax(1), dir = b(12) || ly < -.6 ? 'up' : b(13) || ly > .6 ? 'down' : b(14) || lx < -.6 ? 'left' : b(15) || lx > .6 ? 'right' : '';
    if (dir) { const first = dir !== GP.dir; GP.rep -= dt; if (first || GP.rep <= 0) { GP.rep = first ? .38 : .12;
        if ((dir === 'left' || dir === 'right') && GP.focus && adjust(GP.focus, dir === 'right' ? 1 : -1)) { } else moveFocus(dir, list); } }
    GP.dir = dir;
    // the right stick scrolls long menus (the Record, the pause screen on a small display)
    const sy = ax(3); if (sy) { let sc = (GP.focus && GP.focus.closest('#pbody, .pcard, .ov')) || layer; while (sc && sc !== document.body && sc.scrollHeight <= sc.clientHeight + 2) sc = sc.parentElement; if (sc) sc.scrollTop += sy * dt * 900; }
    if (down(0)) activate(GP.focus);
    if (down(1)) back(layer);
    if (down(9) && (layer === $('pause') || layer === $('panel'))) back(layer);
    else if (down(9) && layer === $('title')) activate($('start'));
  } else {
    if (GP.focus) setFocus(null);
    if (G.phase === 'play' && !G.paused) {
      // the left stick is the touch stick (when no thumb is on the screen)
      const lx = ax(0), ly = ax(1);
      if (stick.id === null) { if (lx || ly) { stick.x = lx; stick.y = -ly; GP.ownStick = true; } else if (GP.ownStick) { stick.x = stick.y = 0; GP.ownStick = false; } }
      // the right stick is the camera
      const rx = ax(2), ry = ax(3); if (ZG.on) { const m = b(7) && !LAMP.have(), P = ZG.pad; /* no floor (37c): the right stick turns her; with RT held it rolls her and lifts her */ if ((rx || ry) && !m) ZG.turnBy(-rx * dt * 2.7 * SET.sens, -(SET.invertY ? -ry : ry) * dt * 2.1 * SET.sens); P.roll = (b(15) ? 1 : 0) - (b(14) ? 1 : 0) + (m ? rx : 0); P.up = (b(12) ? 1 : 0) - (b(13) ? 1 : 0) - (m ? ry : 0); P.brake = b(6); P.dodge = b(1); P.shove = b(3); } else if (SIDE.on) { SIDE.I.dx += rx * dt * 1.6; SIDE.I.dy += ry * dt * 1.6; } else if (rx || ry) { const q = SET.sens * (1 - .55 * LAMP.k); camYaw -= rx * dt * 2.8 * q; camPitch = clamp(camPitch + (SET.invertY ? -ry : ry) * dt * 1.9 * q, LAMP.on() ? -.5 : MF || LM ? -.75 : SP ? -.6 : OR ? -.9 : .02, OR ? 1.1 : .9); lastLook = G.t; }
      const las = HB || PR || KL, trig = las && LAMP.on() && GP.lt; if (down(2) || trig && down(7)) pressed.add('atk'); G.atkHeld = b(2) || trig && b(7);
      if (down(3)) pressed.add('shove');
      if (down(1)) pressed.add('dodge');
      if (las) { if (down(6) && !ZG.on) { pressed.add('lamp'); GP.lt = LAMP.held = true; } if (GP.lt) { if (!b(6)) GP.lt = LAMP.held = false; } else { if (down(7)) pressed.add('lamp'); if (down(7) || GP.prev[7]) LAMP.held = b(7); } }
      if (down(0)) pressed.add('use'); G.useHeld = b(0);
      if (down(10)) GP.l3 = !GP.l3; G.sprintHeld = b(4) || GP.l3; if (!(lx || ly)) GP.l3 = false;
      keys.Space = b(6); // brake, for orbit flight and EVA
      if (down(5) && capCur) capT = Math.min(capT, .05); // skip the current caption
      if (down(8) && !G.cut && !G.choosing) recordPanel();
      if (down(9)) { if (!$('panel').hidden) closePanel(); else setPaused(true); }
    }
  }
  GP.prev = Array.from({ length: 17 }, (_, i) => b(i));
}
requestAnimationFrame(padTick);
// a controller that was already connected before the page loaded (Chrome only reports it after a button press)
for (const gp of (navigator.getGamepads ? navigator.getGamepads() : [])) if (gp) { GP.on = true; GP.idx = gp.index; padLabels(true); break; }
window.QB_GP = { GP, setFocus, moveFocus, focusables, activeLayer, defaultFocus, stick }; // for scripted checks
