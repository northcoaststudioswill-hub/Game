// player.js (voss): your hands. Walk, punch, slam, grab, wear, hurl, lurch, lock on.
import { G, emit, on, angDiff, clamp, dist, yawTo } from './state.js';
import { input, consume, clearInput } from './input.js';
import { cam } from './camera.js';
import { MOVES, T, hostile, houses, attack, timed, stepAct, locomote, settle, breathe, weight, hooks, felled, knees, nearPlayer } from './combat.js';
import { launch } from './hurl.js';
import { act } from './links.js';
import { flick, helps } from './padfeel.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

let buf = null, chain = 0, chainT = 0, lockOff = 0, vx = 0, vz = 0, sinceHit = 9;
/** Marchetti makes the house and calls spawn(); these are the fields the hands need on top. */
export function spawn(x, z, yaw = 0) {
  const p = G.player; Object.assign(p, { x, z, yaw, y: act.groundAt(x, z), act: null, kx: 0, kz: 0, vx: 0, vz: 0, flash: 0, stam: 100, dead: false, down: false, invuln: false, target: null, pose: 'idle', p: 0 }); p.r ||= .9; p.hip ||= 2; buf = null; chain = 0; vx = vz = 0; cam.yaw = yaw; clearInput();
}
export function init() { on('hit', ({ target }) => { if (target === G.player) sinceHit = 0; }); on('mended', ({ house }) => { if (house === G.player && !house.act) timed(house, 'kneel', .8); }); }
export const hurt = (dmg, from = null) => { const p = G.player; if (p.dead) return; const r = act.hitHouse(p, dmg, from, { heavy: dmg > 45, x: p.x, y: p.y + 2.4, z: p.z }); if (p.hp <= 0) felled(p, from); return r; };
const wish = () => Math.hypot(input.mx, input.my) > .12 ? cam.yaw + Math.atan2(-input.mx, input.my) : null;
export function pick(maxD, cone, yaw) { const p = G.player; let b = null, bs = 1e9; for (const e of houses()) { if (!hostile(p, e)) continue; const d = dist(p, e) - e.r, a = Math.abs(angDiff(yaw, yawTo(p, e))); if (d > maxD || a > cone) continue; const s = d + a * 5; if (s < bs) { bs = s; b = e; } } return b; }

function pay(cost) { const p = G.player; if (p.stam <= 0) { timed(p, 'stagger', T.spent, { spent: true }); buf = null; chain = 0; sfx('spent'); emit('spent', {}); return false; } p.stam = Math.max(0, p.stam - cost); return true; }
function start(a) {
  const p = G.player, dir = wish();
  if (a === 'light' && p.held) {                                              // full hands: throw it
    if (!pay(MOVES.hurl.cost)) return; const t = p.target || pick(26, .35, cam.yaw); p.yaw = t ? yawTo(p, t) : cam.yaw; const pitch = clamp(.3 - cam.pitch, -.2, .75);
    attack(p, 'hurl', MOVES.hurl, { soft: t, onStrike: () => { const l = launch(p, t ? { x: t.x + (t.vx || 0) * .4, y: t.y + (t.hip || 2) + .7, z: t.z + (t.vz || 0) * .4 } : null, p.yaw, pitch); if (l) { sfx('hurl', { x: p.x, z: p.z }); hooks.kick?.(.02); } else sfx('deny'); } }); return;
  }
  if (a === 'light' || a === 'heavy') {
    const club = a === 'heavy' && p.held, name = a === 'heavy' ? 'heavy' : chain % 2 ? 'light2' : 'light1', mv = club ? MOVES.swing : MOVES[name]; if (!pay(mv.cost)) return;
    const aim = p.target || pick(mv.reach + 1.6, 1.1, dir ?? cam.yaw); p.yaw = aim ? yawTo(p, aim) : dir !== null && Math.abs(angDiff(dir, cam.yaw)) > 1 ? dir : cam.yaw; attack(p, name, mv, { soft: aim }); if (club) p.act.club = true; chain = a === 'heavy' ? 0 : chain + 1; chainT = .6;
  } else if (a === 'dodge') {
    if (p.stam <= 0) return void sfx('empty'); p.stam = Math.max(0, p.stam - T.dash.cost); chain = 0; const go = dir ?? p.yaw + Math.PI; timed(p, 'dash', T.dash.dur, { ...T.dash, dir: go }); sfx('lurch'); fx.splash?.(p.x, p.z, 1.5, .6);
  } else if (a === 'use') {
    if (p.held) { sfx('lift'); timed(p, 'wear', T.wearTime, { phased: T.wearAt, step: (c) => { if (!c.done && c.t > T.wearTime * T.wearAt) { c.done = true; const had = p.held, r = act.wear(p); if (p.held === had) { sfx('deny'); emit('denied', { why: r }); } else { sfx('worn'); fx.worn?.(p.x, p.y + p.hip + 1.2, p.z); hooks.stop(.09); fx.shake?.(.35); } } } }); return; }
    p.yaw = p.target ? yawTo(p, p.target) : cam.yaw; attack(p, 'grab', MOVES.grab, { soft: p.target, onLand: () => { const r = act.grab(p); if (!r || typeof r === 'string') { sfx('deny'); emit('denied', { why: r || '' }); } else { sfx('grab', { pitch: r.k === 'trunk' ? .8 : 1 }); hooks.stop(.07); fx.shake?.(.25); hooks.kick?.(-.012); } } });
  }
}

export function update(dt) {
  const p = G.player; if (!p) return; lockOff -= dt; sinceHit += dt; const m = G.mode;
  if (p.dead) { p.p = Math.min(1, p.p + dt / 1.8); settle(p, dt); return; }
  if (m !== 'play') { if (!p.scripted) { stepAct(p, dt); if (!p.act) locomote(p, 0, 0, dt); settle(p, dt); } return; }
  for (const a of ['light', 'heavy', 'dodge', 'use']) if (consume(a)) buf = { a, t: G.t };
  lock(dt); if (!buf && input.hold?.light && !p.held && !(p.act && p.act.type !== 'atk') && p.stam > 12) buf = { a: 'light', t: G.t };
  if (buf && (G.t - buf.t > (buf.a === 'use' ? 1 : T.buffer) || p.act?.spent)) buf = null;   // a grab waits for the swing to end: its prompt is already on screen
  if (buf) { const c = p.act, left = c?.type === 'atk' && c.phase === 2 ? c.mv.r - c.t : c ? c.dur - c.t : 0, swing = buf.a === 'light' || buf.a === 'heavy', free = !c || (buf.a === 'dodge' && c.type === 'atk' && left <= T.cancel) || (swing && !p.held && c.type === 'atk' && c.phase === 2 && c.t >= T.chain && c.name !== 'grab'); if (free) { const a = buf.a; buf = null; start(a); } }
  stepAct(p, dt); if (chain && p.act?.type !== 'atk') { chainT -= dt; if (chainT <= 0) chain = 0; }
  // the body has mass: it takes time to get going, longer the more you wear
  const dir = wish(), k = Math.min(1, Math.hypot(input.mx, input.my)), heavy = 1 / (1 + weight(p) * T.mass), legs = 1 + (p.legs || 0) * .09, strides = input.sprint && dir !== null && p.stam > 0;
  const sp = p.act || dir === null ? 0 : (strides ? T.stride : T.run * k) * heavy * legs * (p.held ? .85 : 1), tx = dir === null ? 0 : Math.sin(dir) * sp, tz = dir === null ? 0 : Math.cos(dir) * sp, e = 1 - Math.exp(-(sp ? T.accel : T.brake) * dt); vx += (tx - vx) * e; vz += (tz - vz) * e; if (p.act) { vx *= Math.exp(-7 * dt); vz *= Math.exp(-7 * dt); }
  if (!p.act) { const face = p.target && !strides ? yawTo(p, p.target) : dir; if (face !== null) p.yaw += clamp(angDiff(p.yaw, face) * Math.min(1, dt * 6), -T.turn * dt, T.turn * dt); locomote(p, vx, vz, dt); } else { p.x += vx * dt; p.z += vz * dt; p.vx = vx; p.vz = vz; }
  if (strides && !p.act) { p.stam = Math.max(0, p.stam - (houses().some((h) => hostile(p, h) && h.foe === p && dist(h, p) < 16) ? T.strideCost : 0) * dt); p.rest = 0; }
  // where the fist goes: the middle of the screen decides the storey
  const top = p.y + p.hip + 2.3; p.aimY = p.target ? clamp(p.target.y + (p.target.hip || 2) + .6, p.y + .8, top) : clamp(p.y + p.hip + .75 - (cam.pitch - .16) * 3.4, p.y + .6, top);
  breathe(p, dt); settle(p, dt);
}
function lock(dt) {
  const p = G.player, t = p.target; if (t && (t.dead || dist(p, t) > 30)) p.target = t.dead ? pick(12, 3.2, cam.yaw) : null;
  if (consume('lock')) { if (p.target) { p.target = null; lockOff = 5; } else { p.target = pick(26, .9, cam.yaw) || pick(10, 3.2, cam.yaw); if (p.target) sfx('lock'); else cam.recentre = true; } }
  const others = p.target ? houses().filter((e) => hostile(p, e) && dist(p, e) < 26) : null; if (p.target) { const n = flick(dt, others); if (n) { p.target = n; sfx('lock'); } }
  if (p.target && input.device !== 'pad' && Math.abs(input.lookX) > 70 && !(p.flickT > G.t)) { const side = Math.sign(input.lookX), cur = yawTo(p, p.target); let b = null, bs = 9; for (const e of others) { if (e === p.target) continue; const a = -angDiff(cur, yawTo(p, e)) * side; if (a > 0 && a < bs) { bs = a; b = e; } } if (b) p.target = b; p.flickT = G.t + .4; }
  if (G.touch && !p.target && lockOff <= 0) { const e = pick(6, 1.6, cam.yaw); if (e?.foe === p) p.target = e; }
}
export { helps, knees, nearPlayer };
