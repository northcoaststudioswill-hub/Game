// enemies.js (voss): drifter, hauler, spitter, and the husk that fights the way you do.
import { G, POI, emit, on, angDiff, clamp, dist, yawTo } from './state.js';
import { MOVES, makeActor, attack, timed, stepAct, locomote, settle, shoot, clearHazards } from './combat.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

// w wind-up, s strike, r recovery, reach, arc, lunge; near..far = distance at which the move is chosen, k = weight
const m = (w, s, r, dmg, reach, arc, lunge, near, far, k, o = {}) => ({ w, s, r, dmg, poise: 20, reach, arc, lunge, near, far, k, stop: o.heavy ? .1 : .06, heavy: false, ...o });
export const KINDS = {
  drifter: { hp: 58, walk: 1.1, run: 3.5, sight: 15, r: .4, poise: 20, turn: 4.2, ring: 2.9, cool: [.9, 1.9], scrap: 8,
    moves: { light1: m(.55, .14, .5, 14, 2.1, 1.0, 1.0, 0, 2.5, 3, { next: 'light2', chance: .45 }), light2: m(.42, .14, .75, 14, 2.1, 1.0, .9, 9, 9, 0), heavy: m(.8, .22, .95, 24, 1.9, .5, 3.6, 2.6, 5.0, 2, { heavy: true }) } },
  hauler: { hp: 135, walk: .9, run: 2.4, sight: 14, r: .6, poise: 58, turn: 2.6, ring: 2.8, cool: [1.2, 2.3], scrap: 20, mass: 2.2, guards: true, stag: 1.5,
    moves: { bash: m(.55, .14, .7, 16, 2.2, .8, 1.6, 0, 3.2, 3, { heavy: true }), heavy: m(1.0, .16, 1.25, 34, 2.7, .7, 1.2, 0, 3.0, 2, { heavy: true, slam: true }) } },
  spitter: { hp: 42, walk: 1.2, run: 3.4, sight: 21, r: .4, poise: 10, turn: 3.6, ring: 10, cool: [1.4, 2.4], scrap: 12, keeps: 6,
    moves: { spit: m(.75, .12, .7, 16, 0, 0, 0, 4, 18, 3, { shot: true, sfx: 'spit' }), light1: m(.5, .14, .9, 10, 1.9, 1.2, .5, 0, 2.2, 2) } },
  husk: { hp: 60, walk: 1.2, run: 4.1, sight: 14, r: .42, poise: 30, turn: 5.5, ring: 3.1, cool: [.5, 1.3], scrap: 0, moves: {} },
};
const SPAWNS = [   // hand placed: [kind, x, z]. The first drifter is walking at you before you are standing.
  ['drifter', 3, 148], ['drifter', 30, 118], ['drifter', 52, 98], ['drifter', 46, 92], ['spitter', 22, 84], ['hauler', -18, 98], ['drifter', -22, 102],
  ['drifter', -58, 122], ['spitter', -66, 114], ['drifter', -72, 60], ['hauler', -64, 48], ['drifter', -34, 44], ['drifter', 26, 40], ['drifter', 32, 34], ['spitter', 38, 22],
  ['hauler', 66, 8], ['drifter', 72, 14], ['drifter', 92, -30], ['spitter', 100, -38], ['hauler', -30, -36], ['drifter', -24, -42], ['spitter', -52, -52], ['drifter', -58, -64], ['hauler', -42, -74],
  ['drifter', 40, -72], ['drifter', 48, -80], ['spitter', 60, -92], ['hauler', 20, -110], ['drifter', 128, 96], ['spitter', 136, 88], ['drifter', -128, 10], ['hauler', -136, -4],
];
const rnd = (a, b) => a + Math.random() * (b - a);
let lastStart = -9;

export function spawnEnemy(kind, x, z, o = {}) {
  const K = KINDS[kind], hp = o.hp ?? K.hp;
  const e = makeActor({ id: kind + Math.random().toString(36).slice(2, 8), kind, x, z, hx: x, hz: z, yaw: rnd(-3, 3), hp, maxHp: o.maxHp ?? hp, r: K.r, mass: K.mass || 1, poiseMax: K.poise, stagTime: K.stag || 1.0,
    state: 'loiter', st: 0, cool: rnd(.3, 1), dir: Math.random() < .5 ? -1 : 1, seed: Math.random(), scrap: K.scrap, ...o });
  e.K = K; e.aggro = () => { if (e.state !== 'fight') wakeUp(e, 0); };
  if (kind === 'husk') huskInit(e);
  G.enemies.push(e); return e;
}
export function despawn(e) { const i = G.enemies.indexOf(e); if (i >= 0) G.enemies.splice(i, 1); if (G.player.target === e) G.player.target = null; }
export function respawnAll() {                                       // on rest and on player wake. Not bosses, not husks.
  for (const e of [...G.enemies]) if (e.placed) despawn(e);
  clearHazards();
  for (const [k, x, z] of SPAWNS) if (!(G.hearth && Math.hypot(x - G.hearth.x, z - G.hearth.z) < 13)) spawnEnemy(k, x, z, { placed: true });
}
export function init() { respawnAll(); on('wake', respawnAll); on('rest', respawnAll); }

function wakeUp(e, delay = .4) {
  e.state = 'alert'; e.st = delay; sfx('alert', { x: e.x, z: e.z, pitch: e.kind === 'hauler' ? .6 : e.kind === 'husk' ? .8 : 1 });
  for (const f of G.enemies) if (f !== e && f.state === 'loiter' && f.placed && dist(e, f) < 7) { f.state = 'alert'; f.st = delay + .25; }
}
const busyFoes = () => { let n = 0; for (const e of G.enemies) if (!e.dead && e.act?.type === 'atk' && e.act.phase < 2) n++; return n; };

function begin(e, name, mv, o = {}) {
  lastStart = G.t; e.guarding = false; e.yaw += angDiff(e.yaw, yawTo(e, G.player)) * .5;
  sfx('tell', { x: e.x, z: e.z, pitch: mv.heavy ? .7 : 1.1 });
  attack(e, name, mv, { track: e.K.turn * (mv.heavy ? .8 : 1), ...o, onStrike: () => {
    if (mv.shot) spit(e, mv);
    if (mv.slam) { fx.burst(e.x + Math.sin(e.yaw) * 2, e.y + .1, e.z + Math.cos(e.yaw) * 2, { n: 22, color: 0xd8cfbd, speed: 5, size: .12, life: .7 }); fx.ring(e.x + Math.sin(e.yaw) * 2, e.z + Math.cos(e.yaw) * 2, 1.8); fx.shake(.3); sfx('slam', { x: e.x, z: e.z }); }
    o.onStrike?.();
  } });
}
function spit(e, mv) {
  const p = G.player, d = dist(e, p), v = 15, t = d / v, a = yawTo(e, p);
  shoot(e, 'brine', e.x + Math.sin(e.yaw) * .6, e.y + 1.5, e.z + Math.cos(e.yaw) * .6, Math.sin(a) * v, (p.y + 1 - e.y - 1.5) / t + 3 * t, Math.cos(a) * v, { g: 6, mv, color: 0x8fd6c4 });
}

function choose(e, d) {
  let sum = 0; const list = [];
  for (const n in e.K.moves) { const q = e.K.moves[n]; if (q.k && d >= q.near && d <= q.far + .3) { sum += q.k; list.push([n, q]); } }
  let r = Math.random() * sum; for (const it of list) if ((r -= it[1].k) <= 0) return it; return null;
}

export function update(dt) {
  if (G.mode === 'menu') return;
  const p = G.mode === 'play' ? G.player : { ...G.player, dead: true };              // nobody fights an absent player
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i]; if (e.boss) continue;
    if (e.dead) { e.deadT += dt; e.p = Math.min(1, e.deadT / .9); settle(e, dt); if (e.deadT > 6 && e.kind !== 'husk') despawn(e); continue; }
    const d = dist(e, p); if (d > 75 && e.state === 'loiter') continue;             // far away: asleep
    think(e, dt, d, p); settle(e, dt);
  }
}

function think(e, dt, d, p) {
  const K = e.K; e.st -= dt;
  if (e.act) {
    const c = e.act, wasRec = c.type === 'atk' && c.phase === 2; stepAct(e, dt);
    if (!e.act && wasRec) { if (c.then && !p.dead) { e.cool = .4; return c.then(); } const nx = c.mv.next; if (nx && !p.dead && d < 3.2 && Math.random() < c.mv.chance) begin(e, nx, K.moves[nx]); else { e.cool = rnd(...K.cool); e.dir = Math.random() < .5 ? -1 : 1; } }
    return;
  }
  if (e.state === 'loiter') {
    const facing = Math.abs(angDiff(e.yaw, yawTo(e, p))) < 1.15;
    if (!p.dead && (G.mode === 'play') && d < K.sight * (G.night > .5 ? .8 : 1) && (facing || d < 5)) return wakeUp(e);
    if (e.st <= 0) { e.st = rnd(2, 5); e.go = Math.random() < .55 ? Math.atan2(e.hx + rnd(-5, 5) - e.x, e.hz + rnd(-5, 5) - e.z) : null; }
    if (e.go !== null && e.go !== undefined) { e.yaw += angDiff(e.yaw, e.go) * Math.min(1, dt * 2); locomote(e, Math.sin(e.yaw) * K.walk, Math.cos(e.yaw) * K.walk, dt); } else locomote(e, 0, 0, dt);
    return;
  }
  if (e.state === 'alert') { turn(e, yawTo(e, p), 6, dt); locomote(e, 0, 0, dt); if (e.st <= 0) { e.state = 'fight'; e.cool = rnd(.1, .5); } return; }
  if (e.state === 'return') {
    const a = Math.atan2(e.hx - e.x, e.hz - e.z); turn(e, a, 5, dt); locomote(e, Math.sin(e.yaw) * K.walk * 1.8, Math.cos(e.yaw) * K.walk * 1.8, dt);
    if (Math.hypot(e.hx - e.x, e.hz - e.z) < 2) { e.state = 'loiter'; e.hp = e.maxHp; } else if (d < 7 && !p.dead) wakeUp(e, .1); return;
  }
  // fight
  e.guarding = false; const away = e.kind === 'husk' ? d > 24 : Math.hypot(e.x - e.hx, e.z - e.hz) > 38 || d > 30;
  if (p.dead || away) { e.state = e.kind === 'husk' ? 'calm' : 'return'; if (e.kind !== 'husk') return; }
  if (e.state === 'calm') { locomote(e, 0, 0, dt); if (!p.dead && d < K.sight) wakeUp(e); return; }   // husks.js takes it back onto the road
  const to = yawTo(e, p); turn(e, to, K.turn * 1.4, dt); e.cool -= dt;
  if (e.kind === 'husk' && huskReact(e, dt, d, p)) return;
  if (e.cool <= 0 && G.t - lastStart > .5 && busyFoes() < 2) {
    if (e.kind === 'husk') { if (d < huskReach(e)) return huskAttack(e); }
    else { const c = choose(e, d); if (c) return begin(e, c[0], c[1]); }
  }
  // spacing: close in when ready to swing, otherwise prowl a ring around you
  const ready = e.cool <= .25, ring = K.keeps ? K.ring : ready ? 1.7 : K.ring; let f = 0, s = 0;
  if (d > ring + .5) f = d > ring + 2.2 ? K.run : K.run * .6; else if (d < ring - .7) f = K.keeps && d < K.keeps ? -K.run * .75 : -K.walk;
  if (!ready && d < K.ring + 3) s = K.walk * .95 * e.dir;
  if (K.keeps && d < 2.6 && Math.random() < dt * 1.2) { timed(e, 'backstep', .45, { dist: 3.4, dir: to + Math.PI }); return; }
  e.guarding = !!K.guards && d < 7; if (e.guarding) f *= .75;
  locomote(e, Math.sin(to) * f + Math.cos(to) * s, Math.cos(to) * f - Math.sin(to) * s, dt);
}
const turn = (e, a, rate, dt) => { e.yaw += clamp(angDiff(e.yaw, a), -rate * dt, rate * dt); };

// ---- the husk: your moves, your weapon, your habits as responses. Wind-ups at 0.6x speed and never under 0.45 s.
const LINES = {
  early: 'It rolls before you swing. So do you.', panic: 'Hit it and it rolls. You always do.',
  greedyHeal: 'It drinks when you are close. So did you.', combo: 'It never stops at two. Neither do you.', heavy: 'It winds up the big one. Your favourite.',
};
function huskInit(e) {
  e.weapon = MOVES[e.weapon] ? e.weapon : 'cutter'; e.flasks = 1; e.shown = {}; e.poiseMax = 30; e.left = 0; e.react = 0;
  const h = e.habits || {}, v = (k, d) => (Number.isFinite(h[k]) ? h[k] : d);
  e.h = { early: clamp(v('early', .3)), panic: clamp(v('panic', .3)), greedyHeal: clamp(v('greedyHeal', .3)), combo: clamp(v('combo', 1.6), 1, 4), heavy: clamp(v('heavy', .25)) };
  e.onHurt = () => { if (e.act?.type !== 'atk' && Math.random() < .15 + e.h.panic * .7) { e.flee = .22; show(e, 'panic', .45); } };
}
function show(e, k, min) { if (e.shown[k] || e.h[k] < min) return; e.shown[k] = true; emit('habit', { kind: k, text: LINES[k], enemy: e }); }
const huskReach = (e) => (e.weapon === 'pike' ? 4.0 : 3.0);
function huskRoll(e, p) {
  const side = yawTo(e, p) + (Math.random() < .5 ? 1.5 : -1.5) + rnd(-.3, .3), back = yawTo(e, p) + Math.PI, dir = Math.random() < .6 ? side : back;
  e.yaw = dir; timed(e, 'roll', .6, { i0: .04, i1: .36, dist: 4.0, dir, end: () => { e.yaw = yawTo(e, p); e.cool = Math.min(e.cool, .35); } }); sfx('roll', { x: e.x, z: e.z }); e.react = rnd(.9, 1.7);
}
function huskReact(e, dt, d, p) {
  e.react -= dt;
  if (e.flee !== undefined) { e.flee -= dt; if (e.flee <= 0) { e.flee = undefined; huskRoll(e, p); return true; } }
  const w = p.act;
  if (w?.type === 'atk' && w.phase === 0 && d < 4.2 && e.react <= 0) {
    if (w !== e.saw) { e.saw = w; e.will = Math.random() < .55; }                            // one decision per swing
    const early = e.h.early > .5, at = early ? 0 : w.w * .7;                                 // early rollers can be baited with a heavy
    if (e.will && w.t >= at) { huskRoll(e, p); if (early) show(e, 'early', .5); return true; }
  }
  if (e.flasks > 0 && e.hp < e.maxHp * .4 && (e.h.greedyHeal > .5 ? d < 9 : d > 5) && Math.random() < dt * 1.5) {
    e.flasks--; show(e, 'greedyHeal', .5); sfx('heal', { x: e.x, z: e.z });
    timed(e, 'heal', 1.3, { step: (c) => { if (!c.done && c.t > .8) { c.done = true; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * .3); } } }); return true;
  }
  return false;
}
function huskAttack(e) {
  const set = MOVES[e.weapon], heavy = Math.random() < .1 + e.h.heavy * .7;
  if (heavy) { show(e, 'heavy', .45); return huskSwing(e, 'heavy', set.heavy, 0); }
  const n = Math.max(1, Math.round(e.h.combo + rnd(-.4, .4))); huskSwing(e, 'light1', set.light1, n - 1); if (n > 2) show(e, 'combo', 2.4);
}
function huskSwing(e, name, mv, left) {
  const w = Math.max(name === 'light1' || name === 'heavy' ? .5 : .45, mv.w / .6), q = { ...mv, dmg: Math.round(mv.dmg * .8), r: mv.r + (left ? 0 : .35) };
  begin(e, name, q, { w });
  if (left > 0) { q.r = .12; e.act.then = () => { if (dist(e, G.player) < huskReach(e) + 1) { const n = name === 'light1' ? 'light2' : name === 'light2' ? 'light3' : 'light1'; huskSwing(e, n, MOVES[e.weapon][n], left - 1); } }; }
}
