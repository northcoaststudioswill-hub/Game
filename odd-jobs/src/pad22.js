// ===== pass 24 (round 18): full Xbox controller support =====
// One layout for driving, on foot and every menu, with button names on screen while a controller is in use,
// rumble on hits, and the touch buttons hidden while a controller drives (an Xbox pad works on iPhone too).
//  Driving : left stick steer, RT gas, LT brake/reverse, A or B drift, X or L3 horn, Y get out, RB camera
//  On foot : left stick move, A jump, X use tool, B run, LB next tool, Y talk/enter/act
//  Both    : right stick look, R3 recentre the camera, Menu pause, View map,
//            D-pad up map, down chaos ledger, left photo mode, right camera
//  Menus   : D-pad or left stick move, A select, B back, LB/RB page through settings values
const PAD22 = { on: false, last: 0, id: '', prev: [], idx: 0, root: null, rep: 0, repDir: 0, rumble: true, err: 0, firstErr: '', clicks: 0, moves: 0 };
try { const v = localStorage.getItem('oj_pad22_rumble'); if (v === '0') PAD22.rumble = false; } catch (e) { }
function pad22() { const ps = navigator.getGamepads ? navigator.getGamepads() : []; if (!ps) return null; for (const p of ps) if (p && p.connected) return p; return null; }
function dz22(v, d) { const a = Math.abs(v); return a < d ? 0 : Math.sign(v) * (a - d) / (1 - d); }
function rumble22(strong, weak, ms) {
  if (!PAD22.rumble || !PAD22.on) return; const gp = pad22(); const va = gp && gp.vibrationActuator;
  try { if (va && va.playEffect) va.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }).catch(() => { }); } catch (e) { }
}
function padUse22(on) {
  if (PAD22.on === on) return; PAD22.on = on;
  if (document.body && document.body.classList) document.body.classList.toggle('pad22', on);
}
// ---------- input ----------
readInput = function () {
  const k = keys;
  let steer = (k.KeyA || k.ArrowLeft ? -1 : 0) + (k.KeyD || k.ArrowRight ? 1 : 0);
  let thr = (k.KeyW || k.ArrowUp) ? 1 : 0, brk = (k.KeyS || k.ArrowDown) ? 1 : 0;
  let mx = steer, mz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
  let hand = !!(k.Space || k.ShiftLeft);
  const Pk = pressedOnce;
  let actP = !!(Pk.KeyE || Pk.Enter || Pk.T_act), menuP = !!(Pk.Escape || Pk.T_menu), camP = !!(Pk.KeyC || Pk.T_cam), hornP = !!Pk.KeyH, mapP = !!(Pk.KeyM || Pk.Tab), ledgerP = !!Pk.KeyL, photoP = !!Pk.KeyP;
  if (Math.abs(touch.sx) > 0.08 || Math.abs(touch.sy) > 0.08) { steer = touch.sx; mx = touch.sx; mz = touch.sy; }
  if (touch.gas) thr = 1; if (touch.brake) brk = 1; if (touch.hand) hand = true;
  const gp = pad22();
  if (gp) {
    const B = gp.buttons, b = i => !!(B[i] && (B[i].pressed || B[i].value > 0.3)), bp = i => b(i) && !PAD22.prev[i];
    let ax = gp.axes[0] || 0, ay = gp.axes[1] || 0; const L = Math.hypot(ax, ay), ls = L < 0.18 ? 0 : Math.min(1, (L - 0.18) / 0.82) / L; ax *= ls; ay *= ls;
    const rx = dz22(gp.axes[2] || 0, 0.2), rt = B[7] ? B[7].value : 0, lt = B[6] ? B[6].value : 0;
    let any = Math.abs(ax) + Math.abs(ay) + Math.abs(rx) > 0 || rt > 0.1 || lt > 0.1; for (let i = 0; i < B.length; i++) if (b(i)) any = true;
    if (any) { PAD22.last = performance.now(); padUse22(true); PAD22.id = gp.id || ''; }
    const ui = mode === 'title' || mode === 'menu' || !!padRoot22();
    if (!ui) {
      if (ax) { steer = ax; mx = ax; } if (ay) mz = ay;
      if (rx) inp.camDrag += lookSign25() * rx * 0.06;
      if (b(11) && !PAD22.prev[11]) { camState.drag = 0; camState.dragT = 0; camState.base = P.onFoot ? P.yaw : (car ? car.yaw : camState.base); }
      if (rt > 0.05) thr = Math.max(thr, rt); if (lt > 0.05) brk = Math.max(brk, lt);
      if (b(1) || (!P.onFoot && b(0))) hand = true;
      if (bp(3) || (mode === 'talk' && bp(0))) actP = true;
      if (bp(9)) menuP = true; if (bp(8) || bp(12)) mapP = true; if (bp(13)) ledgerP = true; if (bp(14)) photoP = true;
      if (bp(5) || bp(15)) camP = true;
      if (!P.onFoot && (bp(2) || bp(10))) hornP = true;
      if (mode === 'photo' && (bp(1) || bp(14))) photoP = true;
    } else if (mode === 'menu' && bp(9)) menuP = true;
    try { padMenu22(gp, b, bp, ax, ay); } catch (e) { PAD22.err++; if (!PAD22.firstErr) PAD22.firstErr = String(e && e.stack || e).slice(0, 300); }
    PAD22.prev = B.map((_, i) => b(i));
  } else if (PAD22.on) padUse22(false);
  Object.assign(inp, { steer: clamp(steer, -1, 1), throttle: thr, brake: brk, hand, actP, menuP, camP, hornP, mapP, ledgerP, photoP, mx, mz });
  pressedOnce = {};
};
// ---------- menus ----------
function vis22(el) { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.classList && e.classList.contains('hide')) return false; if (e.style && e.style.display === 'none') return false; } return !!el; }
function padRoot22() { const pn = $('panel'), tt = $('title'); if (pn && vis22(pn)) return pn; if (mode === 'title' && tt && vis22(tt)) return tt; return null; }
function items22(root) { return [...root.querySelectorAll('button, .btn')].filter(e => vis22(e) && !e.disabled); }
function focus22(list, i) {
  for (const e of list) e.classList && e.classList.remove('pad22f');
  if (!list.length) return; PAD22.idx = (i + list.length) % list.length; const el = list[PAD22.idx]; el.classList.add('pad22f');
  try { el.scrollIntoView && el.scrollIntoView({ block: 'nearest' }); } catch (e) { }
}
function padMenu22(gp, b, bp, ax, ay) {
  const root = padRoot22();
  if (!root) { if (PAD22.sig) { PAD22.mem = PAD22.mem || {}; PAD22.mem[PAD22.sig] = 0; } PAD22.root = null; PAD22.sig = ''; return; }
  const list = items22(root); if (!list.length) return;
  const sig = list.map(e => e.id || (e.textContent || '').trim().slice(0, 12)).join('|');
  if (root !== PAD22.root || sig !== PAD22.sig || !list.some(e => e.classList.contains('pad22f'))) { // a new menu, or the same one redrawn: come back to where the cursor was
    PAD22.mem = PAD22.mem || {}; if (PAD22.sig) PAD22.mem[PAD22.sig] = PAD22.idx; PAD22.root = root; PAD22.sig = sig;
    let i = sig in PAD22.mem ? Math.min(PAD22.mem[sig], list.length - 1) : list.findIndex(e => !e.classList.contains('alt')); focus22(list, i < 0 ? 0 : i); }
  const dir = b(12) || ay < -0.5 || b(14) || ax < -0.5 ? -1 : b(13) || ay > 0.5 || b(15) || ax > 0.5 ? 1 : 0, now = performance.now();
  if (dir && (dir !== PAD22.repDir || now > PAD22.rep)) { PAD22.rep = now + (dir !== PAD22.repDir ? 380 : 140); PAD22.repDir = dir; focus22(list, PAD22.idx + dir); PAD22.moves++; rumble22(0, 0.15, 30); }
  if (!dir) PAD22.repDir = 0;
  if (bp(0)) { const el = list[PAD22.idx]; if (el) { PAD22.clicks++; rumble22(0, 0.3, 40); el.click(); } }
  else if (bp(1) && mode !== 'title') { const back = list.find(e => /^(BACK|CLOSE|RESUME|DONE|NO|CANCEL|KEEP ROAMING)/i.test((e.textContent || '').trim())); if (back) { PAD22.clicks++; back.click(); } }
}
// ---------- button names on screen ----------
const GLYPH22 = [[/\[E\] |\[ACT\] /, '[Y] '], [/\bpress E\b/gi, 'press Y'], [/\bE to\b/g, 'Y to'], [/Q or 1-0 to switch • F \/ click to use/g, 'LB to switch • X to use'], [/Tap the tool button to switch/g, 'LB to switch • X to use'], [/\bpress F\b/gi, 'press X']];
function glyph22(t) { if (!PAD22.on || typeof t !== 'string') return t; for (const [re, s] of GLYPH22) t = t.replace(re, s); return t; }
{ const _ui22 = updateInteract; updateInteract = function () { const r = _ui22.apply(this, arguments); if (PAD22.on) { const pr = $('prompt'); if (pr && pr.textContent) { const t = glyph22(pr.textContent); if (t !== pr.textContent) pr.textContent = t; } } return r; }; }
{ const _t22 = toast; toast = function (t, secs) { return _t22.call(this, glyph22(t), secs); }; }
// ---------- rumble ----------
{ const _sh22 = shake; shake = function (a) { _sh22.apply(this, arguments); rumble22(a * 1.4, a * 0.9, 90 + a * 260); }; }
{ const _dm22 = damageCar; damageCar = function (n) { const r = _dm22.apply(this, arguments); if (n > 3) rumble22(Math.min(1, n / 25), Math.min(1, n / 18), 140); return r; }; }
// ---------- connect, touch buttons, highlight ----------
window.addEventListener('gamepadconnected', e => { PAD22.id = (e.gamepad && e.gamepad.id) || ''; try { toast('Controller connected. Menu pauses, View opens the map.', 2.6); } catch (er) { } });
window.addEventListener('gamepaddisconnected', () => { padUse22(false); try { toast('Controller disconnected', 1.6); } catch (er) { } });
window.addEventListener('touchstart', () => { if (PAD22.on && performance.now() - PAD22.last > 300) padUse22(false); }, { passive: true });
window.addEventListener('keydown', () => { if (PAD22.on && performance.now() - PAD22.last > 300) padUse22(false); });
(function () { const st = document.createElement('style');
  st.textContent = 'body.pad22 #touch{display:none!important}.pad22f{outline:3px solid #ffd040!important;outline-offset:2px;box-shadow:0 0 0 6px rgba(255,208,64,.25)!important;transform:scale(1.04)}';
  (document.head || document.body).appendChild(st); })();
// ---------- settings: a rumble switch; controls screen: the full layout ----------
{ const _ss22 = showSettings; showSettings = function () { const r = _ss22.apply(this, arguments);
  try { const pb = $('pB'); if (pb && pb.parentElement) { const row = document.createElement('div'); row.className = 'row'; row.innerHTML = 'Controller rumble<button class="btn" id="sR22">' + (PAD22.rumble ? 'ON' : 'OFF') + '</button>'; pb.parentElement.insertBefore(row, pb);
    $('sR22').onclick = () => { PAD22.rumble = !PAD22.rumble; try { localStorage.setItem('oj_pad22_rumble', PAD22.rumble ? '1' : '0'); } catch (e) { } rumble22(0.6, 0.6, 200); showSettings(); }; } } catch (e) { PAD22.err++; }
  return r; }; }
window.__oj22 = { PAD22, padRoot22, glyph22 };
