// ---------------------------------------------------------------- input
const keys = {}; const pressed = new Set();
addEventListener('keydown', e => {
  if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'KeyE') G.useHeld = true;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.sprintHeld = true;
  if (e.code === 'KeyJ' || e.code === 'KeyF') G.atkHeld = true;
  if (e.code === 'KeyR' && !ZG.on || e.code === 'KeyL') LAMP.held = true;
  if (e.code === 'KeyM') setMuted(!MUTED);
  const map = { KeyJ: 'atk', KeyF: 'atk', KeyK: 'shove', KeyQ: 'shove', Space: 'dodge', KeyE: 'use', KeyR: 'lamp', Enter: 'skip' };
  if (e.code === 'KeyL' && LAMP.have()) pressed.add('lamp'); /* by J and K; with no floor R means up (37c) */
  if (map[e.code]) { if (e.code !== 'KeyR' || !ZG.on) pressed.add(map[e.code]); e.preventDefault(); }
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyE') G.useHeld = false; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.sprintHeld = false; if (e.code === 'KeyJ' || e.code === 'KeyF') G.atkHeld = false; if (e.code === 'KeyR' || e.code === 'KeyL') LAMP.held = false; });
// the other mouse button is the lamp's too
canvas.addEventListener('contextmenu', e => { if (LAMP.have()) e.preventDefault(); });
canvas.addEventListener('mousedown', e => { if (e.button === 2 && !COARSE && LAMP.have()) { pressed.add('lamp'); LAMP.held = true; } }); addEventListener('mouseup', e => { if (e.button === 2) LAMP.held = false; });
canvas.addEventListener('mousedown', e => { if (e.button === 0 && !COARSE && LAMP.on()) { pressed.add('atk'); G.atkHeld = true; LAMP.click = true; } }); addEventListener('mouseup', e => { if (e.button === 0 && LAMP.click) { LAMP.click = false; G.atkHeld = false; } }); // with the laser up, the left button's the trigger
const stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 }; const look = { id: null, lx: 0, ly: 0 };
let camYaw = 0, camPitch = .28, lastLook = -99;
const stickEl = $('stick'), knob = $('knob');
stickEl.addEventListener('pointerdown', e => { audio(); stick.id = e.pointerId; const r = stickEl.getBoundingClientRect(); stick.cx = r.left + r.width / 2; stick.cy = r.top + r.height / 2; moveStick(e); stickEl.setPointerCapture(e.pointerId); });
function moveStick(e) { const dx = e.clientX - stick.cx, dy = e.clientY - stick.cy, m = Math.hypot(dx, dy), r = 50, s = m > r ? r / m : 1; stick.x = dx * s / r; stick.y = -dy * s / r; knob.style.transform = `translate(${dx * s}px,${dy * s}px)`; }
stickEl.addEventListener('pointermove', e => { if (e.pointerId === stick.id) moveStick(e); });
const endStick = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; } };
stickEl.addEventListener('pointerup', endStick); stickEl.addEventListener('pointercancel', endStick);
$('bR').addEventListener('pointerdown', e => { audio(); G.sprintHeld = !G.sprintHeld; $('bR').classList.toggle('live', G.sprintHeld); e.preventDefault(); });
// The four thumb buttons. Each belongs to the finger that pressed it until that finger lifts, wherever it drifts. A thumb that
// lands just outside, or in the gap between two, gets the nearest one (TOUCH.slop px); before, it turned the camera instead.
// Dragging the thumb that holds STRIKE turns the camera once it has clearly moved (TOUCH.strikeLook px; 0 turns that off),
// so moving, looking and charging a blow can all happen with two thumbs.
const TOUCH = { slop: 14, strikeLook: 18, btns: [] };
function lookBy(dx, dy) { if (SIDE.on) { SIDE.lookBy(dx, dy); return; } if (ZG.on) { ZG.lookBy(dx, dy); return; } const q = SET.sens * (1 - .5 * LAMP.k); camYaw -= dx * .006 * q; camPitch = clamp(camPitch + (SET.invertY ? -dy : dy) * (LAMP.k > .5 ? .006 : .004) * q, LAMP.on() ? -.5 : MF || LM ? -.75 : SP ? -.6 : OR ? -.9 : .02, OR ? 1.1 : .9); if (Math.abs(dx) + Math.abs(dy) > 1) lastLook = G.t; }
for (const [id, act] of [['bA', 'atk'], ['bS', 'shove'], ['bD', 'dodge'], ['bU', 'use'], ['bL', 'lamp']]) {
  const el = $(id), b = { el, id: null, x: 0, y: 0, drag: false }; TOUCH.btns.push(b);
  b.down = e => { audio(); if (b.id !== null) return; b.id = e.pointerId; b.x = e.clientX; b.y = e.clientY; b.drag = false; try { el.setPointerCapture(e.pointerId); } catch (_) { } pressed.add(act); if (act === 'use') G.useHeld = true; if (act === 'atk') G.atkHeld = true; if (act === 'lamp') LAMP.held = true; el.classList.add('down'); e.preventDefault(); };
  b.up = e => { if (e && e.pointerId !== b.id) return; b.id = null; el.classList.remove('down'); if (act === 'use') G.useHeld = false; if (act === 'atk') G.atkHeld = false; if (act === 'lamp') LAMP.held = false; };
  el.addEventListener('pointerdown', b.down); el.addEventListener('pointerup', b.up); el.addEventListener('pointercancel', b.up); el.addEventListener('lostpointercapture', b.up);
  if (act === 'dodge') el.addEventListener('pointermove', e => { if (e.pointerId !== b.id || !ZG.on) return; const dx = e.clientX - b.x; ZG.touchRoll = Math.abs(dx) < 14 ? 0 : clamp(dx / 55, -1, 1); }); // up on the Spine, DODGE slid sideways rolls her
  if (act === 'atk' || act === 'lamp') el.addEventListener('pointermove', e => { if (e.pointerId !== b.id || !TOUCH.strikeLook) return; const dx = e.clientX - b.x, dy = e.clientY - b.y;
    if (!b.drag && Math.hypot(dx, dy) < TOUCH.strikeLook) return; if (b.drag) lookBy(dx, dy); b.drag = true; b.x = e.clientX; b.y = e.clientY; });
}
function nearButton(x, y) { let best = null, bd = TOUCH.slop; for (const b of TOUCH.btns) { if (b.id !== null) continue; const r = b.el.getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - r.width / 2; if (d < bd) { bd = d; best = b; } } return best; }
canvas.addEventListener('pointerdown', e => { if (!COARSE || G.paused || e.pointerType === 'mouse') return; const b = nearButton(e.clientX, e.clientY); if (b) { e.stopImmediatePropagation(); b.down(e); } }, { capture: true });
// everything let go of at once: the phone was locked, a call came in, the app was left or the screen turned. The browser
// doesn't always say the fingers are gone, and she'd come back running, or stuck winding up a blow.
function releaseTouch() {
  for (const b of TOUCH.btns) b.up(b.id === null ? null : { pointerId: b.id }); stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; stickEl.style.left = stickEl.style.top = stickEl.style.bottom = stickEl.style.right = ''; look.id = null;
  for (const k in keys) keys[k] = false; if (!COARSE) G.sprintHeld = false; G.useHeld = G.atkHeld = LAMP.held = false; pressed.clear();
}
// the page itself never scrolls, zooms, selects or offers a menu under a thumb; menus keep their own scrolling
if (COARSE) {
  for (const el of [canvas, $('touch')]) for (const ev of ['touchstart', 'touchmove']) el.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  for (const ev of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(ev, e => { if (!(e.target.closest && e.target.closest('#qbErr,input,textarea'))) e.preventDefault(); }, { passive: false });
}
canvas.addEventListener('pointerdown', e => { audio(); if (look.id === null) { look.id = e.pointerId; look.lx = e.clientX; look.ly = e.clientY; canvas.setPointerCapture(e.pointerId); } if (!COARSE && e.button === 0 && G.phase === 'play' && !G.cut) { } });
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== look.id) return; const dx = e.clientX - look.lx, dy = e.clientY - look.ly; look.lx = e.clientX; look.ly = e.clientY; lookBy(dx, dy);
});
const endLook = e => { if (e.pointerId === look.id) look.id = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);

