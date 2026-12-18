// ---------------------------------------------------------------- input
const keys = {}; const pressed = new Set();
addEventListener('keydown', e => {
  if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'KeyE') G.useHeld = true;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.sprintHeld = true;
  if (e.code === 'KeyJ' || e.code === 'KeyF') G.atkHeld = true;
  if (e.code === 'KeyM') setMuted(!MUTED);
  const map = { KeyJ: 'atk', KeyF: 'atk', KeyK: 'shove', KeyQ: 'shove', Space: 'dodge', KeyE: 'use', Enter: 'skip' };
  if (map[e.code]) { pressed.add(map[e.code]); e.preventDefault(); }
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyE') G.useHeld = false; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.sprintHeld = false; if (e.code === 'KeyJ' || e.code === 'KeyF') G.atkHeld = false; });
canvas.addEventListener('mousedown', e => { if (e.button === 0 && !COARSE && document.pointerLockElement !== canvas) { } });
const stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 }; const look = { id: null, lx: 0, ly: 0 };
let camYaw = 0, camPitch = .28, lastLook = -99;
const stickEl = $('stick'), knob = $('knob');
stickEl.addEventListener('pointerdown', e => { audio(); stick.id = e.pointerId; const r = stickEl.getBoundingClientRect(); stick.cx = r.left + r.width / 2; stick.cy = r.top + r.height / 2; moveStick(e); stickEl.setPointerCapture(e.pointerId); });
function moveStick(e) { const dx = e.clientX - stick.cx, dy = e.clientY - stick.cy, m = Math.hypot(dx, dy), r = 50, s = m > r ? r / m : 1; stick.x = dx * s / r; stick.y = -dy * s / r; knob.style.transform = `translate(${dx * s}px,${dy * s}px)`; }
stickEl.addEventListener('pointermove', e => { if (e.pointerId === stick.id) moveStick(e); });
const endStick = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; } };
stickEl.addEventListener('pointerup', endStick); stickEl.addEventListener('pointercancel', endStick);
$('bR').addEventListener('pointerdown', e => { audio(); G.sprintHeld = !G.sprintHeld; $('bR').classList.toggle('live', G.sprintHeld); e.preventDefault(); });
for (const [id, act] of [['bA', 'atk'], ['bS', 'shove'], ['bD', 'dodge'], ['bU', 'use']]) {
  const el = $(id);
  el.addEventListener('pointerdown', e => { audio(); try { el.setPointerCapture(e.pointerId); } catch (_) { } /* a thumb that drifts off the button mid-hold keeps holding it */ pressed.add(act); if (act === 'use') G.useHeld = true; if (act === 'atk') G.atkHeld = true; el.classList.add('down'); e.preventDefault(); });
  const up = () => { el.classList.remove('down'); if (act === 'use') G.useHeld = false; if (act === 'atk') G.atkHeld = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
}
canvas.addEventListener('pointerdown', e => { audio(); if (look.id === null) { look.id = e.pointerId; look.lx = e.clientX; look.ly = e.clientY; canvas.setPointerCapture(e.pointerId); } if (!COARSE && e.button === 0 && G.phase === 'play' && !G.cut) { } });
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== look.id) return; const dx = e.clientX - look.lx, dy = e.clientY - look.ly; look.lx = e.clientX; look.ly = e.clientY;
  camYaw -= dx * .006 * SET.sens; camPitch = clamp(camPitch + (SET.invertY ? -dy : dy) * .004 * SET.sens, MF || LM ? -.75 : SP ? -.6 : OR ? -.9 : .02, OR ? 1.1 : .9); if (Math.abs(dx) + Math.abs(dy) > 1) lastLook = G.t;
});
const endLook = e => { if (e.pointerId === look.id) look.id = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);

