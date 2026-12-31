// Xbox controller, standard mapping. main.js calls poll() before updateInput on every frame, menus included. Owner: marchetti (after okafor's).
// L walk, R look, RT punch, RB slam, X or A grab and wear, B lurch, Y mend, LT or R3 lock, d-pad down let go, d-pad up legs, L3 run, Menu pause.
import { G, clamp } from './state.js';
import { input, press } from './input.js';
import { OPT } from './options.js';

export let status = 'none';                                // 'none' | 'ready' | 'blocked'
const N = 17, now = new Array(N).fill(false), was = new Array(N).fill(false);
let pad = null, lx = 0, ly = 0, guarded = false, sprint = false, cur = null, rep = 0, repDir = 0, lastRoot = null, lost = false, swallow = false;
const hit = (b) => now[b] && !was[b], up = (b) => !now[b] && was[b];
export const shape = (x, y, dead, curve) => { const m = Math.hypot(x, y); if (m < dead) return [0, 0]; const k = Math.pow(clamp((m - dead) / (0.96 - dead)), curve) / m; return [x * k, y * k]; };
function read() {
  if (guarded) return null; let list; try { list = navigator.getGamepads ? navigator.getGamepads() : []; } catch { status = 'blocked'; guarded = true; return null; }
  let best = null; for (const g of list || []) if (g && g.connected !== false && g.buttons?.length >= 10 && (!best || (g.mapping === 'standard' && best.mapping !== 'standard'))) best = g; return best;
}
function device(d) { if (input.device === d) return; if (input.device === 'pad') letGo(); input.device = d; if (d === 'pad') { G.touch = false; try { document.exitPointerLock?.(); } catch { /* fine */ } } document.body.classList.toggle('pad', d === 'pad'); }
function letGo() { input.hold.light = false; sprint = false; }
export function init() {
  input.play = (strong, weak, ms) => { try { pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(strong), weakMagnitude: clamp(weak) })?.catch?.(() => {}); } catch { /* no motor */ } };
  const other = (e) => { if (e.pointerType === 'touch') return; if (e.type !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 3) device('keys'); };
  for (const t of ['pointermove', 'pointerdown', 'keydown']) addEventListener(t, other, true);
  addEventListener('gamepaddisconnected', () => { if (input.device === 'pad') { letGo(); lost = true; } });
}
const seen = (e) => e.getClientRects().length > 0;
const root = () => [...document.querySelectorAll('[data-panel]')].filter((e) => !e.hidden && seen(e)).pop() || null;
function focus(e) { cur?.classList.remove('pf'); cur = e; if (e) { e.classList.add('pf'); try { e.focus({ preventScroll: true }); } catch { /* fine */ } e.scrollIntoView?.({ block: 'nearest' }); } }
function menu(r, dt) {
  const L = [...r.querySelectorAll('button:not(:disabled)')].filter(seen); if (r !== lastRoot || !cur?.isConnected || !seen(cur)) { lastRoot = r; focus(r.querySelector('.go') || L[0]); }
  const y = (now[13] ? 1 : 0) - (now[12] ? 1 : 0) || (Math.abs(ly) > 0.5 ? Math.sign(ly) : 0), x = (now[15] ? 1 : 0) - (now[14] ? 1 : 0) || (Math.abs(lx) > 0.6 && !y ? Math.sign(lx) : 0), d = y ? y : x ? x * 2 : 0;
  if (d && (d !== repDir || (rep -= dt) < 0)) { rep = d !== repDir ? 0.34 : 0.1; if (y) focus(L[(L.indexOf(cur) + y + L.length) % L.length]); else cur?.dispatchEvent(new CustomEvent('adjust', { detail: x })); input.rumble(0, 0.2, 20); } repDir = d;
  if (hit(0) || (G.mode === 'title' && hit(9))) cur?.click(); else if (hit(1) || hit(9)) { const c = r.querySelector('.close'); if (c) { c.click(); swallow = true; } }
}
export function poll(dt = 1 / 60) {
  const q = input.pad; q.on = false; q.lx = q.ly = input.rx = input.ry = 0; input.sprintPad = false; pad = read(); for (let i = 0; i < N; i++) was[i] = now[i];
  if (!pad) { now.fill(false); if (status !== 'blocked') status = 'none'; if (lost) { lost = false; if (G.mode === 'play') press('menu'); } return; }
  status = 'ready'; for (let i = 0; i < N; i++) { const b = pad.buttons[i], v = b?.value || (b?.pressed ? 1 : 0); now[i] = v > (i === 6 || i === 7 ? (was[i] ? 0.22 : 0.4) : 0.5); }
  const a = pad.axes; [lx, ly] = shape(a[0] || 0, a[1] || 0, 0.16, 1.15); if (now.some((v, i) => v && !was[i]) || Math.hypot(lx, ly) > 0.25 || Math.hypot(a[2] || 0, a[3] || 0) > 0.25) device('pad'); if (input.device !== 'pad') return;
  const r = root(); if (r) { letGo(); return menu(r, dt); } if (cur) { cur.classList.remove('pf'); cur.blur?.(); cur = null; } lastRoot = null; if (swallow) { swallow = false; return; } if (G.mode !== 'play') return;
  q.on = true; q.lx = lx; q.ly = -ly; q.lt = now[6] ? 1 : 0; q.rt = now[7] ? 1 : 0; input.rx = a[2] || 0; input.ry = a[3] || 0; if (hit(10)) sprint = !sprint; if (Math.hypot(lx, ly) < 0.35) sprint = false; input.sprintPad = sprint;
  if (hit(7)) { press('light'); input.hold.light = true; } if (up(7)) input.hold.light = false;
  for (const [b, act] of [[5, 'heavy'], [0, 'use'], [2, 'use'], [1, 'dodge'], [3, 'heal'], [6, 'lock'], [11, 'lock'], [13, 'drop'], [12, 'legs'], [9, 'menu']]) if (hit(b)) press(act);
}
