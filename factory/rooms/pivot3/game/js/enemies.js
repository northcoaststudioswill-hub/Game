// enemies.js (voss): the fighting brain that guards, creatures and rival survivors share, and the hotel's staff.
import { G, on, angDiff, clamp, dist, yawTo } from './state.js';
import { MOVES, GUNS, isGun, moveset, makeActor, attack, timed, stepAct, locomote, settle, shoot, clearHazards, everyone, hostile, nearPlayer } from './combat.js';
import { shootAt, gunState, reload, sees } from './guns.js';
import { act } from './links.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

// w wind-up, s strike, r recovery, reach, arc, lunge; near..far = distance at which the move is chosen, k = weight
const m = (w, s, r, dmg, reach, arc, lunge, near, far, k, o = {}) => ({ w, s, r, cost: 0, dmg, poise: 20, reach, arc, lunge, near, far, k, stop: o.heavy ? .1 : .06, heavy: false, ...o });
export const KINDS = {
  drifter: { hp: 74, walk: 1.1, run: 3.5, sight: 15, r: .4, poise: 30, turn: 4.2, ring: 2.9, cool: [.55, 1.35],
    moves: { light1: m(.55, .14, .5, 14, 2.1, 1.0, 1.0, 0, 2.5, 3, { next: 'light2', chance: .45 }), light2: m(.42, .14, .75, 14, 2.1, 1.0, .9, 9, 9, 0), heavy: m(.8, .22, .95, 24, 1.9, .5, 3.6, 2.6, 5.0, 2, { heavy: true }) } },
  hauler: { hp: 170, walk: .9, run: 2.4, sight: 14, r: .6, poise: 70, turn: 2.6, ring: 2.8, cool: [.8, 1.7], mass: 2.2, guards: true, stag: 1.5,
    moves: { bash: m(.55, .14, .7, 16, 2.2, .8, 1.6, 0, 3.2, 3, { heavy: true }), heavy: m(1.0, .16, 1.25, 34, 2.7, .7, 1.2, 0, 3.0, 2, { heavy: true, slam: true }) } },
  spitter: { hp: 42, walk: 1.2, run: 3.4, sight: 19, r: .4, poise: 10, turn: 3.6, ring: 10, cool: [1.4, 2.4], keeps: 6,
    moves: { spit: m(.75, .12, .7, 16, 0, 0, 0, 4, 18, 3, { shot: true, sfx: 'spit' }), light1: m(.5, .14, .9, 10, 1.9, 1.2, .5, 0, 2.2, 2) } },
  gunner: { hp: 80, walk: 1.1, run: 3.2, sight: 30, r: .42, poise: 26, turn: 4, ring: 13, cool: [.8, 1.5], gun: true, moves: {} },
};
const rnd = (a, b) => a + Math.random() * (b - a);
const turn = (e, a, rate, dt) => { e.yaw += clamp(angDiff(e.yaw, a), -rate * dt, rate * dt); };
let lastStart = -9;

/** kind: drifter | hauler | spitter | gunner. o.team keeps staff from fighting each other. */
export function spawnEnemy(kind, x, z, o = {}) {
  const K = KINDS[kind] || KINDS.drifter, hp = o.hp ?? K.hp;
  const e = makeActor({ id: kind + Math.random().toString(36).slice(2, 8), kind, team: 'staff', noWork: true, x, z, hx: x, hz: z, yaw: rnd(-3, 3), r: K.r, mass: K.mass || 1, poiseMax: K.poise, stagTime: K.stag || 1.0, state: 'loiter', st: 0, cool: rnd(.3, 1), dir: Math.random() < .5 ? -1 : 1, seed: Math.random(), stam: 100, maxStam: 100, inv: {}, mag: {}, ...o, hp, maxHp: o.maxHp ?? hp });
  if (K.gun) { e.weapon ||= 'pipegun'; e.inv = { [GUNS[e.weapon].ammo]: 30, ...o.inv }; e.mag = { [e.weapon]: GUNS[e.weapon].mag }; e.look ??= 'guard'; }
  e.K = K; e.aggro = (by) => { e.struckT = G.t; if (by && hostile(e, by)) e.foe = by; if (e.state !== 'fight') wakeUp(e, 0); };
  G.enemies.push(e); return e;
}
export function despawn(e) { const i = G.enemies.indexOf(e); if (i >= 0) G.enemies.splice(i, 1); if (G.player.target === e) G.player.target = null; }
export function init() {}

export function wakeUp(e, delay = .4) {
  e.state = 'alert'; e.st = delay; if (nearPlayer(e, 40)) sfx('alert', { x: e.x, z: e.z, pitch: e.kind === 'hauler' ? .6 : 1 });
  for (const f of G.enemies) if (f !== e && f.team === e.team && f.state === 'loiter' && dist(e, f) < 7) { f.state = 'alert'; f.st = delay + .25; f.foe = e.foe; }
}
// Hotel staff come at you two at a time, and the next one leaves you a breath. Whoever you strike yourself fights back at once.
const CREW = { max: 2, gap: 4.5 }; let nextAt = -9; on('enemyDied', ({ enemy: e }) => { if (e?.team === 'staff') nextAt = G.t + CREW.gap; });
export const crewOn = (foe) => G.enemies.filter((e) => !e.dead && !e.boss && e.team === 'staff' && e.foe === foe && e.state === 'fight').length;
const mayFight = (e) => e.team !== 'staff' || e.foe !== G.player || G.t - (e.struckT ?? -9) < 3 || (crewOn(G.player) < CREW.max && G.t >= nextAt);
const busyFoes = (foe) => { let n = 0; for (const e of G.enemies) if (!e.dead && e.foe === foe && e.act?.type === 'atk' && e.act.phase < 2) n++; return n; };
/** Nearest actor this one would fight. filter decides who counts. */
export function lookFor(e, r, filter = () => true) { let b = null, bd = r; for (const o of everyone()) { if (!hostile(e, o) || !filter(o)) continue; const d = dist(e, o); if (d < bd && Math.abs((o.y || 0) - (e.y || 0)) < 3.5 && (d < 5 || Math.abs(angDiff(e.yaw, yawTo(e, o))) < 1.25) && sees(e, o, r)) { bd = d; b = o; } } return b; }

export function begin(e, name, mv, o = {}) {
  lastStart = G.t; e.guarding = false; e.yaw += angDiff(e.yaw, yawTo(e, e.foe)) * .5; if (nearPlayer(e, 30)) sfx('tell', { x: e.x, z: e.z, pitch: mv.heavy ? .7 : 1.1 });
  attack(e, name, mv, { track: e.K.turn * (mv.heavy ? .8 : 1), ...o, onStrike: () => {
    if (mv.shot) spit(e, mv);
    if (mv.slam && nearPlayer(e)) { const x = e.x + Math.sin(e.yaw) * 2, z = e.z + Math.cos(e.yaw) * 2; fx.ring(x, z, 1.8); if (nearPlayer(e, 14)) fx.shake(.3); sfx('slam', { x, z }); }
  } });
}
function spit(e, mv) { const p = e.foe, d = dist(e, p), v = 15, t = d / v, a = yawTo(e, p); shoot(e, 'brine', e.x + Math.sin(e.yaw) * .6, e.y + 1.5, e.z + Math.cos(e.yaw) * .6, Math.sin(a) * v, ((p.y || 0) + 1 - e.y - 1.5) / t + 3 * t, Math.cos(a) * v, { g: 6, mv, color: 0x8fd6c4 }); }
function choose(e, d) { let sum = 0; const list = []; for (const n in e.K.moves) { const q = e.K.moves[n]; if (q.k && d >= q.near && d <= q.far + .3) { sum += q.k; list.push([n, q]); } } let r = Math.random() * sum; for (const it of list) if ((r -= it[1].k) <= 0) return it; return null; }

export function update(dt) {
  if (G.mode === 'menu' && !G.liveMenu) return;
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i]; if (e.boss || e.kind === 'bot') continue;
    if (e.dead) { e.deadT += dt; e.p = Math.min(1, e.deadT / .9); settle(e, dt); if (e.deadT > 20) despawn(e); continue; }
    if (e.state === 'loiter' && dist(e, G.player) > 70) continue;                       // far away: asleep
    think(e, dt); settle(e, dt);
  }
}
function think(e, dt) {
  const K = e.K; e.st -= dt; regen(e, dt);
  if (e.state === 'loiter') {
    if (e.act) return void stepAct(e, dt); e.scan = (e.scan || 0) - dt;
    if (e.scan <= 0) { e.scan = .3; const f = G.mode === 'play' || G.mode === 'menu' ? lookFor(e, K.sight * (G.night > .5 ? .8 : 1), (o) => o !== G.player || G.mode === 'play') : null; if (f) { e.foe = f; return wakeUp(e); } }
    if (e.post) return locomote(e, 0, 0, dt); if (e.st <= 0) { e.st = rnd(2, 5); e.go = Math.random() < .55 ? Math.atan2(e.hx + rnd(-4, 4) - e.x, e.hz + rnd(-4, 4) - e.z) : null; }
    if (e.go != null) { e.yaw += angDiff(e.yaw, e.go) * Math.min(1, dt * 2); locomote(e, Math.sin(e.yaw) * K.walk, Math.cos(e.yaw) * K.walk, dt); } else locomote(e, 0, 0, dt); return;
  }
  const p = e.foe, gone = !p || p.dead || (p === G.player && G.mode !== 'play'); if (gone && e.state !== 'return' && !e.act) { e.foe = null; e.state = 'return'; }
  if (e.state === 'alert') { if (e.act) return void stepAct(e, dt); turn(e, yawTo(e, p), 6, dt); locomote(e, 0, 0, dt); if (e.st <= 0) { if (!mayFight(e)) { e.state = 'loiter'; e.scan = rnd(.8, 1.6); e.foe = null; return; } e.state = 'fight'; e.cool = rnd(.1, .5); } return; }
  if (e.state === 'return') {
    if (e.act) return void stepAct(e, dt); const v = act.steer ? act.steer(e, e.hx, e.hz) : null, a = v ? Math.atan2(v.x, v.z) : Math.atan2(e.hx - e.x, e.hz - e.z); turn(e, a, 5, dt); locomote(e, Math.sin(e.yaw) * K.walk * 1.8, Math.cos(e.yaw) * K.walk * 1.8, dt);
    if (Math.hypot(e.hx - e.x, e.hz - e.z) < 2) { e.state = 'loiter'; e.hp = e.maxHp; } else { const f = lookFor(e, 8); if (f) { e.foe = f; wakeUp(e, .1); } } return;
  }
  const d = dist(e, p); if (!e.act && (Math.hypot(e.x - e.hx, e.z - e.hz) > 34 || d > 36)) { e.foe = null; e.state = 'return'; return; }
  fightStep(e, p, dt, d);
}
export function regen(e, dt) { if (e.act?.type === 'atk') e.rest = 0; else if ((e.rest = (e.rest || 0) + dt) > .45) e.stam = Math.min(100, (e.stam ?? 100) + 34 * dt); }

/** One tick of fighting p. Moves the actor itself. Shared by guards and bots; bots add swing(), react() and fleeing on top. */
export function fightStep(e, p, dt, d) {
  const K = e.K;
  if (e.act && !e.act.loose) {
    const c = e.act, rec = c.type === 'atk' && c.phase === 2; stepAct(e, dt);
    if (!e.act && rec) { if (c.then && !p.dead) { e.cool = .4; return c.then(); } const nx = c.mv.next; if (nx && !p.dead && d < 3.2 && Math.random() < c.mv.chance) begin(e, nx, K.moves[nx]); else { e.cool = rnd(...K.cool); e.dir = Math.random() < .5 ? -1 : 1; } }
    return;
  }
  if (e.act) stepAct(e, dt);
  const to = yawTo(e, p); turn(e, to, K.turn * 1.4, dt); e.cool -= dt; e.guarding = false;
  if (isGun(e.weapon)) { if (gunStep(e, p, dt, d, to)) return; }
  else if (!e.act) {
    if (e.react0?.(dt, d, p)) return;
    if (e.cool <= 0 && G.t - lastStart > .35 && busyFoes(p) < 2) { if (e.swing) { if (d < (moveset(e.weapon).light1.reach + 1) && (e.stam ?? 100) > 14 && Math.abs((p.y || 0) - e.y) < 1.8) return e.swing(d); } else { const c = choose(e, d); if (c) return begin(e, c[0], c[1]); } }
  }
  const ready = e.cool <= .25 && (e.stam ?? 100) > 20, reach = e.swing ? moveset(e.weapon).light1.reach : 1.9, ring = K.keeps ? K.ring : ready ? reach - .3 : K.ring; let f = 0, s = 0;
  if (d > ring + .5) f = d > ring + 2.2 ? K.run : K.run * .6; else if (d < ring - .7) f = K.keeps && d < K.keeps ? -K.run * .75 : -K.walk;
  if (!ready && d < K.ring + 3) s = K.walk * .95 * e.dir;
  if (K.keeps && d < 2.6 && !e.act && Math.random() < dt * 1.2) { timed(e, 'backstep', .45, { dist: 3.4, dir: to + Math.PI }); return; }
  e.guarding = !!K.guards && d < 7; if (e.guarding) f *= .75;
  chase(e, p, to, f, s, dt, d);
}
function chase(e, p, to, f, s, dt, d) {
  let a = to; if (f > 0 && d > 4 && act.steer) { const v = act.steer(e, p.x, p.z); if (v && (v.x || v.z)) a = Math.atan2(v.x, v.z); if (v?.door) e.onDoor?.(v.door); }
  const keep = e.act, x = Math.sin(a) * f + Math.cos(a) * s, z = Math.cos(a) * f - Math.sin(a) * s; if (keep) { e.x += x * .5 * dt; e.z += z * .5 * dt; } else locomote(e, x, z, dt);
}
/** Gun behaviour: hold a distance, show the aim long enough to be read, shoot, reload behind something if possible. */
function gunStep(e, p, dt, d, to) {
  const st = gunState(e), g = GUNS[e.weapon], want = e.weapon === 'rifle' ? 17 : 7.5; e.aiming = false;
  if (st === 'dry') { e.onDry?.(); if (!e.onDry) e.weapon = 'none'; return false; }
  if (st === 'empty') { reload(e); e.dir = -e.dir; }
  const clear = (e.eye = (e.eye || 0) - dt) > 0 ? e.clear : (e.eye = .2, e.clear = d < g.range && sees(e, p, g.range));
  let f = 0, s = 0; if (!clear) f = e.post ? 0 : e.K.run; else if (d > want + 4) f = e.K.run * .8; else if (d < want - 3.5) f = -e.K.run * .7; if (e.post) f = 0;
  if (st === 'ready' && clear && d < g.fall * 1.8 + 4) {
    e.aimT = (e.aimT || 0) + dt; e.aiming = true; f *= .25; if (e.aimT < dt * 1.5 && nearPlayer(e, 40)) sfx('aim', { x: e.x, z: e.z });
    const need = e.weapon === 'rifle' ? 1.15 : .95; if (e.aimT > need - .22 && !e.glint) { e.glint = true; fx.muzzle?.(e.x + Math.sin(to) * .9, e.y + 1.5, e.z + Math.cos(to) * .9, Math.sin(to), 0, Math.cos(to), 'glint'); }
    if (e.aimT > need && Math.abs(angDiff(e.yaw, to)) < .2) { const v = Math.hypot(p.vx || 0, p.vz || 0); shootAt(e, p, (e.weapon === 'rifle' ? .018 : .05) + (1 - (e.skill ?? .5)) * .03 + v * .006 + (p.act?.name === 'roll' ? .12 : 0)); e.aimT = 0; e.glint = false; e.cool = rnd(...e.K.cool); e.dir = -e.dir; }
  } else { e.aimT = 0; e.glint = false; s = clear && !e.post ? e.K.walk * 1.3 * e.dir : 0; }
  chase(e, p, to, f, s, dt, d); if (e.aiming && !e.act) { e.pose = 'aim'; e.p = 0; } return true;
}

// ---- survivors fight with your moves, your tools and your stamina. Wind-ups are slowed so they can be read.
export function survivorSwing(e) {
  const set = moveset(e.weapon); if (Math.random() < .1 + (e.bold ?? .3) * .4 && e.stam > 40) return combo(e, 'heavy', set.heavy, 0);
  combo(e, 'light1', set.light1, Math.min(2, Math.floor(rnd(0, 1.4 + (e.bold ?? .3) * 1.8))));
}
function combo(e, name, mv, left) {
  const w = Math.max(name === 'light1' || name === 'heavy' ? .5 : .42, mv.w / .6), q = { ...mv, dmg: mv.dmg * .8, r: left ? .12 : mv.r + .3 }; e.stam = Math.max(0, e.stam - mv.cost); begin(e, name, q, { w });
  if (left > 0) e.act.then = () => { if (e.foe && dist(e, e.foe) < mv.reach + 1 && e.stam > 10) { const n = name === 'light1' ? 'light2' : 'light3'; combo(e, n, moveset(e.weapon)[n], left - 1); } };
}
export function survivorReact(e, dt, d, p) {
  e.react = (e.react || 0) - dt; const w = p.act;
  if (w?.type === 'atk' && w.phase === 0 && d < 4 && e.react <= 0 && e.stam > 20) { if (w !== e.saw) { e.saw = w; e.will = Math.random() < (e.skill ?? .4); } if (e.will && w.t >= w.w * .55) return roll(e, yawTo(e, p) + (Math.random() < .5 ? 1.5 : -1.5) + rnd(-.3, .3)); }
  if ((e.inv?.bandage || 0) > 0 && e.hp < e.maxHp * .45 && d > 4.5 && Math.random() < dt * 1.5) { bandage(e); return true; }
  return false;
}
export function bandage(e) { if (e.act) return; if (nearPlayer(e, 20)) sfx('heal', { x: e.x, z: e.z }); timed(e, 'heal', 1.3, { loose: true, step: (c) => { if (!c.done && c.t > .8) { c.done = true; act.use(e, 'bandage'); } } }); }
export function roll(e, dir) { e.yaw = dir; e.stam = Math.max(0, e.stam - 20); timed(e, 'roll', .6, { i0: .04, i1: .36, dist: 4.2, dir, end: () => { if (e.foe) e.yaw = yawTo(e, e.foe); e.cool = Math.min(e.cool, .35); } }); if (nearPlayer(e, 20)) sfx('roll', { x: e.x, z: e.z }); e.react = rnd(.9, 1.8); return true; }
export { clearHazards };
