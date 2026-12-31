// Xbox controller (standard mapping). main.js calls poll() before updateInput, every frame, title and menus included. Owner: okafor.
// The right stick goes out raw as input.rx, input.ry: weight, aim help, target flick and rumble live in Voss's padfeel.js.
// Play: L move, R look, RT strike or fire, RB heavy, LT aim or hold a lock, LB wheel, B roll, A use, X patch up or reload, Y bag,
// D-pad left and right change hands, up patches, down builds, L3 sprint, R3 lock on, View help, Menu pause.
import { G, clamp } from './state.js';
import { input, press } from './input.js';
import { OPT } from './options.js';
import { rumble } from './padfeel.js';
import { pick, step, toast, closeMenu } from './hud.js';
import { openBag, closeBag, isOpen, padX } from './bag.js';
import { icon } from './icons.js';
import { isGun } from './items.js';

// what padfeel.js reads, kept in options.js like every other option
G.opts = { get rumble() { return OPT.rumble; }, get aimAssist() { return OPT.assist !== false; }, get invertY() { return OPT.invert; }, get padSens() { return (G.player?.aiming ? OPT.padAim : 0) || OPT.padSens; } };
export let status = 'none';                                // 'none' | 'ready' | 'blocked': what options tells you
const N = 17, now = new Array(N).fill(false), was = new Array(N).fill(false), BOX = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
let pad = null, lx = 0, ly = 0, rx = 0, ry = 0, sprint = false, wheel = null, wheelAt = -1, rep = 0, repDir = '', guarded = false, heldLock = false, swallow = false, lastRoot = null, lost = false, bAt = 0;
const hit = b => now[b] && !was[b], up = b => !now[b] && was[b];

/** Radial deadzone, then a curve: small pushes stay small, full tilt is full. */
export function shape(x, y, dead, curve) { const m = Math.hypot(x, y); if (m < dead) return [0, 0]; const k = Math.pow(clamp((m - dead) / (.96 - dead)), curve) / m; return [x * k, y * k]; }
function read() {
  let list; try { list = navigator.getGamepads ? navigator.getGamepads() : []; } catch { status = 'blocked'; guarded = true; return null; }
  let best = null; for (const g of list || []) if (g && g.connected !== false && g.buttons?.length >= 10 && (!best || (g.mapping === 'standard' && best.mapping !== 'standard') || (g.mapping === best.mapping && (g.timestamp || 0) > (best.timestamp || 0)))) best = g; return best;
}
// A quick tap can start and end between two slow frames, so presses are latched by a timer that runs between them.
const latch = new Array(17).fill(false);
function peek() { if (guarded) return; const g = read(); if (!g) return; for (let i = 0; i < 17; i++) { const b = g.buttons[i]; if ((typeof b === 'number' ? b : b?.value || (b?.pressed ? 1 : 0)) > .5) latch[i] = true; } }
function sample() {
  if (guarded) return false; pad = read(); for (let i = 0; i < N; i++) was[i] = now[i]; if (!pad) { now.fill(false); lx = ly = rx = ry = 0; if (status !== 'blocked') status = 'none'; return false; } status = 'ready'; input.pad.vibrationActuator = pad.vibrationActuator; input.pad.hapticActuators = pad.hapticActuators;
  for (let i = 0; i < N; i++) { const b = pad.buttons[i], v = typeof b === 'number' ? b : b?.value || (b?.pressed ? 1 : 0); now[i] = (i === 6 || i === 7 ? v > (was[i] ? .22 : .4) : v > .5) || (latch[i] && !was[i]); latch[i] = false; }   // triggers: squeeze to fire, ease to stop
  const a = pad.axes; [lx, ly] = shape(a[0] || 0, a[1] || 0, .16, 1.15); [rx, ry] = shape(a[2] || 0, a[3] || 0, .13, 1.7); return true;
}
function setDevice(d) { if (input.device === d) return; if (d !== 'pad' && input.device === 'pad') letGo(); input.device = d; if (d === 'pad') { G.touch = false; try { document.exitPointerLock?.(); } catch { /* fine */ } } }
function letGo() { input.hold.place = false; bAt = 0; input.hold.light = false; input.aim = false; sprint = false; heldLock = false; closeWheel(false); }

export function init() {
  if (wheel) return; setInterval(peek, 6); wheel = document.createElement('div'); wheel.id = 'wheel'; wheel.hidden = true; document.body.append(wheel);
  const mouse = e => { if (e.pointerType === 'touch') { G.touch = true; return setDevice('touch'); } if (e.type === 'pointerdown' || Math.abs(e.movementX) + Math.abs(e.movementY) > 3) setDevice('keys'); };
  addEventListener('pointermove', mouse, true); addEventListener('pointerdown', mouse, true); addEventListener('keydown', e => { if (e.isTrusted || !e.fromPad) setDevice('keys'); }, true);
  addEventListener('gamepaddisconnected', () => { if (input.device === 'pad') { letGo(); lost = true; } }); addEventListener('blur', letGo);
}
// ---- menus: one focus, moved by D-pad or left stick, pressed with A, left with B
const seen = e => e.offsetParent !== null || e.getClientRects().length > 0;
function rootNow() {
  if (G.mode === 'title') return document.getElementById('title'); const l = document.getElementById('lifeguard'); if (l) return l; if (isOpen()) return document.getElementById('bag');
  for (const id of ['options', 'report', 'panel']) { const e = document.getElementById(id); if (e && !e.hidden) return e; } return null;
}
let cur = null, curKey = '', curRect = null;
const list = r => [...r.querySelectorAll('button:not(:disabled):not(.info)')].filter(seen);
function focus(e) { if (cur && cur !== e) cur.classList.remove('pf'); cur = e; if (!e) return; e.classList.add('pf'); try { e.focus({ preventScroll: true }); } catch { /* fine */ } e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); curKey = e.dataset.k || ''; curRect = e.getBoundingClientRect(); }
function refocus(root) {                                    // the bag redraws itself after every tap: find the same thing again, or what now lies closest
  if (root === lastRoot && cur && cur.isConnected && seen(cur)) return; const L = list(root); if (!L.length) return focus(null);
  let e = null; if (root === lastRoot) { e = curKey && L.find(q => q.dataset.k === curKey); if (!e && curRect) e = L.map(q => [q, q.getBoundingClientRect()]).sort((a, b) => away(a[1]) - away(b[1]))[0][0]; }
  e ||= L.find(q => q.classList.contains('go') || q.dataset.first) || L[0]; lastRoot = root; focus(e);
}
const away = r => Math.hypot(r.left - curRect.left, r.top - curRect.top);
export function move(dir) {
  const root = rootNow(); if (!root || !cur) return; const a = cur.getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2, h = dir === 'left' || dir === 'right', s = dir === 'left' || dir === 'up' ? -1 : 1;
  if (h && cur.dataset.opt) { cur.dispatchEvent(new CustomEvent('adjust', { detail: s })); rumble('tick'); return; } let best = null, bs = 1e9;
  for (const e of list(root)) { if (e === cur) continue; const r = e.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, along = (h ? dx : dy) * s; if (along < 6) continue; const gap = h ? Math.max(0, Math.max(r.top, a.top) - Math.min(r.bottom, a.bottom)) : Math.max(0, Math.max(r.left, a.left) - Math.min(r.right, a.right)), side = Math.abs(h ? dy : dx), sc = along + gap * 3 + side * .35; if (sc < bs) { bs = sc; best = e; } }
  if (best) { focus(best); rumble('tick'); }
}
function menuPad(root, dt) {
  refocus(root); const x = (now[BOX.RIGHT] ? 1 : 0) - (now[BOX.LEFT] ? 1 : 0) || (Math.abs(lx) > .5 && Math.abs(lx) > Math.abs(ly) ? Math.sign(lx) : 0), y = (now[BOX.DOWN] ? 1 : 0) - (now[BOX.UP] ? 1 : 0) || (Math.abs(ly) > .5 && Math.abs(ly) >= Math.abs(lx) ? Math.sign(ly) : 0), d = y ? (y > 0 ? 'down' : 'up') : x ? (x > 0 ? 'right' : 'left') : '';
  if (d && d !== repDir) { move(d); rep = .34; } else if (d && (rep -= dt) < 0) { move(d); rep = .085; } repDir = d;
  if (Math.abs(ry) > .05) { const sc = cur?.closest('.col') || root; sc.scrollTop += ry * 900 * dt; }
  if (hit(BOX.A) && cur) { cur.classList.add('push'); const e = cur; setTimeout(() => e.classList.remove('push'), 90); e.click(); refocusSoon(); return; }
  if (G.mode === 'title') { if (hit(BOX.MENU)) document.getElementById('start')?.click(); return; }
  if (root.id === 'bag') {
    if (hit(BOX.B) || hit(BOX.Y) || hit(BOX.MENU)) { closeBag(); swallow = true; return; } if (hit(BOX.X)) { padX(cur?.dataset.k || ''); refocusSoon(); return; }
    if (hit(BOX.LB) || hit(BOX.RB)) { const col = root.querySelector(hit(BOX.LB) ? '.have' : '.make'), e = col && list(col)[0]; if (e) focus(e); }
  } else if (root.id === 'panel' || root.id === 'options') { if (hit(BOX.B) || hit(BOX.MENU) || hit(BOX.VIEW)) { (root.querySelector('.close') || { click: closeMenu }).click(); swallow = true; } } else if (root.id === 'report' && hit(BOX.B)) { root.querySelector('.close')?.click(); swallow = true; }
}
const refocusSoon = () => { const r = rootNow(); if (r) refocus(r); };
// ---- the hot bar wheel: hold LB, lean the right stick, let go
function openWheel() { wheel.hidden = false; wheelAt = -1; wheel.replaceChildren(); for (let i = 0; i < 6; i++) { const id = G.player.hot?.[i], e = document.createElement('div'), a = i / 6 * Math.PI * 2 - Math.PI / 2; e.className = 'slot'; e.style.left = Math.cos(a) * 128 + 'px'; e.style.top = Math.sin(a) * 128 + 'px'; const n = id ? G.player.inv[id] || 0 : 0; e.innerHTML = id ? icon(id) + (n > 1 ? `<b>${n}</b>` : '') : ''; wheel.append(e); } }
function closeWheel(take) { if (!wheel || wheel.hidden) return; wheel.hidden = true; if (take && wheelAt >= 0 && G.player.hot[wheelAt] !== G.player.weapon) pick(wheelAt); }
export function poll(dt = 1 / 60) {
  const q = input.pad; q.on = false; q.lx = q.ly = input.rx = input.ry = 0; input.sprintPad = false; if (!wheel) return;
  const b = document.body.classList; b.toggle('pad', input.device === 'pad'); b.toggle('touch', input.device === 'touch'); if (!sample()) { if (lost) { lost = false; if (G.mode === 'play') { press('menu'); toast('Controller lost. Turn it on and press any button', 6); } } return; }
  const active = now.some((v, i) => v && !was[i]) || Math.hypot(lx, ly) > .25 || Math.hypot(rx, ry) > .25; if (active) setDevice('pad'); if (input.device !== 'pad') return; q.on = true;   // on = this device is in your hands; the sticks below stay 0 in menus
 
  b.add('pad'); b.remove('touch'); const root = rootNow(); if (root) { if (input.hold.light || input.aim) letGo(); closeWheel(false); sprint = false; return menuPad(root, dt); } if (cur) { cur.classList.remove('pf'); cur.blur?.(); cur = null; } lastRoot = null;
  if (swallow) { swallow = false; return; } if (G.mode !== 'play') return; const p = G.player, build = !!G.building, gun = isGun(p.weapon) || p.weapon === 'line';
  // walk
  q.lx = lx; q.ly = -ly; q.lt = now[BOX.LT] ? 1 : 0; q.rt = now[BOX.RT] ? 1 : 0; const m = Math.hypot(lx, ly); if (hit(BOX.L3)) sprint = !sprint; if (m < .35) sprint = false; input.sprintPad = sprint;
  // wheel, or look
  if (!build && hit(BOX.LB)) openWheel(); if (up(BOX.LB)) closeWheel(true);
  if (!wheel.hidden) { if (Math.hypot(rx, ry) > .3) { const i = Math.round((Math.atan2(ry, rx) + Math.PI / 2) / (Math.PI / 3)); wheelAt = ((i % 6) + 6) % 6; } [...wheel.children].forEach((e, i) => e.classList.toggle('on', i === wheelAt)); }
  else { input.rx = pad.axes[2] || 0; input.ry = pad.axes[3] || 0; }
  if (build) {
    input.hold.place = now[BOX.RT]; if (hit(BOX.A) || hit(BOX.RT)) press('place'); if (hit(BOX.X)) press('turn'); if (hit(BOX.RB) || hit(BOX.RIGHT)) press('next'); if (hit(BOX.LB) || hit(BOX.LEFT)) press('prev');
    if (hit(BOX.R3)) press('upgrade'); if (hit(BOX.UP)) press('repair'); if (hit(BOX.B)) bAt = G.t; if (now[BOX.B] && bAt && G.t - bAt > .5) { bAt = 0; press('takeDown'); } if (up(BOX.B) && bAt) { bAt = 0; press('build'); }   // tap B leaves, hold B takes the piece down
    if (hit(BOX.DOWN) || hit(BOX.MENU)) press('build'); if (hit(BOX.Y)) { press('build'); openBag(); } input.hold.light = input.aim = false; return;
  }
  // hands
  input.hold.place = false; bAt = 0;
  if (hit(BOX.RT)) { press('light'); input.hold.light = true; } if (up(BOX.RT)) input.hold.light = false;
  if (hit(BOX.RB)) press('heavy'); input.aim = gun && now[BOX.LT]; if (!gun && hit(BOX.LT) && !p.target) { press('lock'); heldLock = true; } if (up(BOX.LT) && heldLock) { heldLock = false; if (p.target) press('lock'); }
  if (hit(BOX.B)) press('dodge'); if (hit(BOX.A)) press('use'); if (hit(BOX.X)) press('heal'); if (hit(BOX.R3)) press('lock'); if (hit(BOX.DOWN)) press('build'); if (hit(BOX.LEFT)) step(-1); if (hit(BOX.RIGHT)) step(1); if (hit(BOX.UP)) { const i = p.hot?.indexOf('bandage'); if (i >= 0) pick(i); else toast('No sealant patches'); }
  if (hit(BOX.Y)) openBag(); if (hit(BOX.MENU)) press('menu'); if (hit(BOX.VIEW)) press('help');
}
