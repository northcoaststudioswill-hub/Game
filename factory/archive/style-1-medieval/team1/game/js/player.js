// player.js (voss): the player's hands. Stamina, buffer, overdraw, roll, heal, lock-on, and the habits your husk will inherit.
import { G, POI, emit, angDiff, clamp, dist, yawTo } from './state.js';
import { input, consume, clearInput } from './input.js';
import { cam } from './camera.js';
import { MOVES, T, makeActor, attack, timed, stepAct, locomote, settle, hooks } from './combat.js';
import { burnFuel } from './build.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

let buf = null, chain = 0, chainT = 0, sinceAct = 9, hurtAt = -9, lockOff = 0, vx = 0, vz = 0;
export const newHabits = () => ({ early: .3, panic: .3, greedyHeal: .3, combo: 1.6, heavy: .25, n: 0 });

export function init() {
  G.player = makeActor({ kind: 'player', x: POI.pod.x, z: POI.pod.z, yaw: Math.PI, weapon: 'cutter', hp: 100, maxHp: 100, stam: 100, maxStam: 100, flasks: 3, maxFlasks: 3, target: null, habits: newHabits() });
  hooks.hurtPlayer = (dmg, from, o) => hurt(dmg, from, o);
}
export function spawn(x, z, yaw = Math.PI) {
  const p = G.player;
  Object.assign(p, { x, z, yaw, hp: p.maxHp, stam: p.maxStam, flasks: p.maxFlasks, pose: 'idle', p: 0, dead: false, target: null, act: null, kx: 0, kz: 0, flash: 0, invuln: false });
  buf = null; chain = 0; vx = vz = 0; cam.yaw = yaw; clearInput();
}
const learn = (k, v, w = .2) => { const h = G.player.habits; h[k] += (v - h[k]) * w; h.n = Math.min(999, h.n + 1); };

/** Any damage to the player. o: {heavy, away, x,y,z, quiet}. Cold and scripts may call hurt(dmg, null). */
export function hurt(dmg, from, o = {}) {
  const p = G.player; if (p.dead || p.invuln) return false;
  const src = from?.src || from; p.hp -= dmg; hurtAt = G.t;
  if (!o.quiet) {
    p.flash = 1; hooks.stop(T.hurtStop); fx.shake(o.heavy ? .6 : .35); sfx(o.heavy ? 'hurtHeavy' : 'hurt');
    fx.burst(o.x ?? p.x, o.y ?? p.y + 1.1, o.z ?? p.z, { n: 16, color: 0xb8402a, speed: 5, size: .06, life: .4 });
    emit('hit', { attacker: src, target: p, dmg, heavy: !!o.heavy, x: o.x ?? p.x, y: o.y ?? p.y + 1.1, z: o.z ?? p.z });
    if (from) { const a = o.away ?? 0, k = o.heavy ? 9 : 4; p.kx = Math.sin(a) * k; p.kz = Math.cos(a) * k; timed(p, o.heavy ? 'stagger' : 'hit', o.heavy ? .75 : .34); buf = null; }
  }
  if (p.hp <= 0) { p.hp = 0; p.dead = true; p.act = null; p.pose = 'death'; p.p = 0; p.target = null; sfx('playerDie'); emit('playerDied', { from: src }); }
  return true;
}

/** Overdraw: a swing may take stamina to -40; what lies below zero burns hearth fuel. Returns false if there is nothing left to burn. */
function pay(cost) {
  const p = G.player, before = p.stam, after = Math.max(-T.overdraw, before - cost), debt = Math.max(0, -after) - Math.max(0, -before);
  if (before <= 0 && (!G.hearth || before <= -T.overdraw)) return false;
  if (debt > 0 && G.hearth) {
    const got = burnFuel(debt); if (got <= 0 && before <= 0) return false;
    if (got > 0) { sfx('overdraw', { gain: clamp(got / 20, .4, 1) }); fx.burst(p.x, p.y + 1.2, p.z, { n: 10, color: 0xff8a2a, speed: 2.5, size: .06, life: .6 }); emit('overdraw', { n: got, stam: after }); }
  }
  p.stam = G.hearth ? after : Math.max(0, after); return true;
}
function spent() { chain = 0; timed(G.player, 'stagger', T.spentStagger, { spent: true }); buf = null; sfx('spent'); emit('spent', {}); }

function foeNear(r) { let b = null, bd = r; for (const e of G.enemies) if (!e.dead && !e.passive) { const d = dist(G.player, e) - e.r; if (d < bd) { bd = d; b = e; } } return b; }
function pick(maxD, cone, yaw) {
  let best = null, bs = 1e9;
  for (const e of G.enemies) { if (e.dead) continue; const d = dist(G.player, e) - e.r, a = Math.abs(angDiff(yaw, yawTo(G.player, e))); if (d > maxD || a > cone) continue; const s = d + a * 6; if (s < bs) { bs = s; best = e; } }
  return best;
}
const wish = () => Math.hypot(input.mx, input.my) > .12 ? cam.yaw + Math.atan2(-input.mx, input.my) : null;

function start(a) {
  const p = G.player, dir = wish();
  if (a === 'light' || a === 'heavy') {
    if (!pay(MOVES[p.weapon][a === 'heavy' ? 'heavy' : 'light' + (chain % 3 + 1)].cost)) return spent();
    const aim = p.target || pick(4.6, 1.3, dir ?? p.yaw);           // no lock: the swing still finds who you meant
    if (aim) p.yaw = yawTo(p, aim); else if (dir !== null) p.yaw = dir;
    if (a === 'heavy') { attack(p, 'heavy', MOVES[p.weapon].heavy); chain = 0; learn('heavy', 1, .12); }
    else { const n = 'light' + (chain % 3 + 1); attack(p, n, MOVES[p.weapon][n]); chain++; learn('heavy', 0, .06); }
    chainT = .5; p.act.soft = aim;
  } else if (a === 'dodge') {
    if (p.stam <= 0) { sfx('empty'); return; }
    endChain();
    const q = dir === null ? T.backstep : T.roll; p.stam = Math.max(0, p.stam - q.cost);
    const go = dir ?? p.yaw + Math.PI; if (dir !== null) p.yaw = dir;
    timed(p, dir === null ? 'backstep' : 'roll', q.dur, { i0: q.i0, i1: q.i1, dist: q.dist, dir: go }); sfx('roll');
    fx.burst(p.x, p.y + .1, p.z, { n: 8, color: 0xd8cfbd, speed: 2.5, size: .09, life: .5 });
    const e = foeNear(6), w = e?.act; if (w?.type === 'atk' && w.phase === 0) learn('early', w.t / w.w < .55 ? 1 : 0); else if (e) learn('early', .75, .08);
    if (G.t - hurtAt < .8) learn('panic', 1, .3);
  } else if (a === 'heal') {
    if (p.flasks <= 0) { sfx('empty'); return; }
    if (p.hp >= p.maxHp) return;
    if (G.enemies.some((e) => !e.dead && e.state === 'fight')) learn('greedyHeal', foeNear(7) ? 1 : 0, .3);
    p.flasks--; sfx('heal'); timed(p, 'heal', T.heal.dur, { step: (c) => { if (!c.done && c.t >= T.heal.at) { c.done = true; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * T.heal.frac); emit('healed', {}); } } });
  }
}
function endChain() { if (chain) learn('combo', chain, .25); chain = 0; }

export function update(dt) {
  const p = G.player; lockOff -= dt;
  if (p.dead) { p.p = Math.min(1, p.p + dt / 1.5); settle(p, dt); return; }
  if (G.mode !== 'play') { if (!p.scripted) { stepAct(p, dt); if (!p.act) locomote(p, 0, 0, dt); settle(p, dt); } return; }
  if (!G.building) for (const a of ['light', 'heavy', 'dodge', 'heal']) if (consume(a)) buf = { a, t: G.t };
  if (consume('swap') && !p.act && G.owned.length > 1) { G.weapon = G.owned[(G.owned.indexOf(G.weapon) + 1) % G.owned.length]; sfx('swap'); }
  if (!p.act) p.weapon = G.weapon;
  lock();

  // buffered presses: the last one wins, and only if it is fresh
  if (buf && (G.t - buf.t > T.buffer || p.act?.spent)) buf = null;
  if (buf) {
    const c = p.act, left = c?.type === 'atk' && c.phase === 2 ? c.mv.r - c.t : c?.type === 'timed' ? c.dur - c.t : 9;
    const swing = buf.a === 'light' || buf.a === 'heavy', since = c?.phase === 2 ? c.t : 0;
    const free = !c || (buf.a === 'dodge' && c.type === 'atk' && left <= T.cancel) || (swing && c.type === 'atk' && c.phase === 2 && since >= T.chain) || (swing && c.name === 'roll' && left <= .08);
    if (free) { const a = buf.a; buf = null; start(a); }
  }
  const held = p.act; stepAct(p, dt);
  if (held?.type === 'atk' && held.phase === 0 && held.soft && !held.soft.dead) p.yaw += angDiff(p.yaw, yawTo(p, held.soft)) * Math.min(1, dt * 10);
  if (chain && !(p.act?.type === 'atk')) { chainT -= dt; if (chainT <= 0) endChain(); }

  // movement
  const dir = wish(), m = Math.min(1, Math.hypot(input.mx, input.my)), fighting = !!foeNear(18);
  const canSprint = input.sprint && dir !== null && (!fighting || p.stam > 0); let sp = 0;
  if (!p.act || p.act.name === 'heal') sp = dir === null ? 0 : p.act ? T.healSpeed : canSprint ? T.sprint : T.run * m;
  const tx = dir === null ? 0 : Math.sin(dir) * sp, tz = dir === null ? 0 : Math.cos(dir) * sp, k = 1 - Math.exp(-(sp ? 13 : 18) * dt);
  vx += (tx - vx) * k; vz += (tz - vz) * k; if (p.act && p.act.name !== 'heal') vx = vz = 0;
  if (!p.act) {
    const face = p.target && !canSprint ? yawTo(p, p.target) : dir;
    if (face !== null) p.yaw += angDiff(p.yaw, face) * Math.min(1, dt * 13);
    const s0 = p.stride; locomote(p, vx, vz, dt, 2.6);
    if (p.pose === 'run' && Math.floor(s0 * 2) !== Math.floor(p.stride * 2)) sfx('step', { gain: canSprint ? 1 : .7 });
  } else if (p.act.name === 'heal') { p.x += vx * dt; p.z += vz * dt; }

  // stamina
  const busy = p.act && p.act.name !== 'heal' && !p.act.spent;   // you get your breath back while winded
  sinceAct = busy ? 0 : sinceAct + dt;
  if (canSprint && fighting && !p.act) { p.stam = Math.max(0, p.stam - T.sprintCost * dt); sinceAct = 0; }
  else if (sinceAct > T.regenDelay) p.stam = Math.min(p.maxStam, p.stam + (T.regen + 4 * (G.level.stam || 0)) * (p.regenMul ?? 1) * dt);
  settle(p, dt);
}

function lock() {
  const p = G.player;
  if (p.target && (p.target.dead || dist(p, p.target) > 26 || !G.enemies.includes(p.target))) { const gone = p.target.dead; p.target = gone ? pick(11, 3.2, cam.yaw) : null; }
  if (consume('lock')) { if (p.target) { p.target = null; lockOff = 5; } else { p.target = pick(22, .9, cam.yaw) || pick(10, 3.2, cam.yaw); if (p.target) sfx('lock'); else cam.recentre = true; } }
  if (p.target && Math.abs(input.lookX) > 70 && !(p.flickT > G.t)) { const side = Math.sign(input.lookX), cur = yawTo(p, p.target); let b = null, bs = 9; for (const e of G.enemies) { if (e.dead || e === p.target || dist(p, e) > 20) continue; const a = -angDiff(cur, yawTo(p, e)) * side; if (a > 0 && a < bs) { bs = a; b = e; } } if (b) p.target = b; p.flickT = G.t + .4; }
  if (G.touch && !p.target && lockOff <= 0) { const e = foeNear(8); if (e?.state === 'fight') p.target = e; }   // thumbs cannot aim: lock for them
}
