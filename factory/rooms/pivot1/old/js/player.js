// player.js (voss): the player's hands. Stamina, buffer, overdraw, roll, heal, lock-on, and the habits your husk will inherit.
import { G, emit, angDiff, clamp, dist, yawTo } from './state.js';
import { input, consume, clearInput } from './input.js';
import { cam } from './camera.js';
import { MOVES, GUNS, T, makeActor, moveset, isGun, attack, timed, stepAct, locomote, settle, hooks, nearestNode, focus, aimRay, hostile } from './combat.js';
import { fire, gunState, reload, muzzleOf } from './guns.js';
import { act } from './links.js';
import { flick, helps } from './padfeel.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

let buf = null, chain = 0, chainT = 0, sinceAct = 9, hurtAt = -9, lockOff = 0, vx = 0, vz = 0;
export const newHabits = () => ({ early: .3, panic: .3, greedyHeal: .3, combo: 1.6, heavy: .25, n: 0 });

export function init() {
  G.player = makeActor({ kind: 'player', id: 'you', team: 'you', name: 'You', x: 0, z: 160, yaw: Math.PI, weapon: 'rock', inv: { rock: 1 }, hot: ['rock', null, null, null, null, null], mag: {}, hp: 100, maxHp: 100, stam: 100, maxStam: 100, target: null, habits: newHabits() });
  hooks.hurtPlayer = (dmg, from, o) => hurt(dmg, from, o);
}
export function spawn(x, z, yaw = Math.PI) {
  const p = G.player;
  Object.assign(p, { x, z, yaw, hp: p.maxHp, stam: p.maxStam, pose: 'idle', p: 0, dead: false, target: null, act: null, kx: 0, kz: 0, flash: 0, invuln: false });
  buf = null; chain = 0; vx = vz = 0; cam.yaw = yaw; clearInput();
}
const learn = (k, v, w = .2) => { const h = G.player.habits; h[k] += (v - h[k]) * w; h.n = Math.min(999, h.n + 1); };

/** Any damage to the player. o: {heavy, away, x,y,z, quiet}. Cold and scripts may call hurt(dmg, null). */
export function hurt(dmg, from, o = {}) {
  const p = G.player; if (p.dead || p.invuln) return false;
  const src = from?.src || from; p.hp -= dmg; hurtAt = G.t;
  if (!o.quiet) {
    p.flash = .4; hooks.stop(T.hurtStop); fx.shake(o.heavy ? .6 : .35); sfx(o.heavy ? 'hurtHeavy' : 'hurt');
    fx.breach(o.x ?? p.x, o.y ?? p.y + 1.1, o.z ?? p.z, Math.sin(o.away ?? 0), Math.cos(o.away ?? 0), o.heavy);
    emit('hit', { attacker: src, target: p, dmg, heavy: !!o.heavy, x: o.x ?? p.x, y: o.y ?? p.y + 1.1, z: o.z ?? p.z });
    if (from) { const a = o.away ?? 0, k = o.heavy ? 9 : 4; p.kx = Math.sin(a) * k; p.kz = Math.cos(a) * k; timed(p, o.heavy ? 'stagger' : 'hit', o.heavy ? .75 : .34); buf = null; }
  }
  if (p.hp <= 0) { p.hp = 0; p.dead = true; p.act = null; p.pose = 'death'; p.p = 0; p.target = null; sfx('playerDie'); act.die(p, src); emit('playerDied', { from: src }); }
  return true;
}

/** A swing needs stamina above zero and may empty it; working a trunk costs a fifth, so honest labour never leaves you winded. */
function pay(cost) { const p = G.player; if (p.stam <= 0) return false; p.stam = Math.max(0, p.stam - cost); return true; }
function spent() { chain = 0; timed(G.player, 'stagger', T.spentStagger, { spent: true }); buf = null; sfx('spent'); emit('spent', {}); }

function foeNear(r) { let b = null, bd = r; for (const e of G.enemies) if (hostile(G.player, e) && (e.foe === G.player || e.kind !== 'bot' || G.t - (e.lastHit ?? -99) < 12)) { const d = dist(G.player, e) - e.r; if (d < bd) { bd = d; b = e; } } return b; }
function pick(maxD, cone, yaw) {
  let best = null, bs = 1e9;
  for (const e of G.enemies) { if (e.dead) continue; const d = dist(G.player, e) - e.r, a = Math.abs(angDiff(yaw, yawTo(G.player, e))); if (d > maxD || a > cone) continue; const s = d + a * 6; if (s < bs) { bs = s; best = e; } }
  return best;
}
const wish = () => Math.hypot(input.mx, input.my) > .12 ? cam.yaw + Math.atan2(-input.mx, input.my) : null;

function start(a) {
  const p = G.player, dir = wish();
  if (a === 'light' || a === 'heavy') {
    const set = moveset(p.weapon), n = a === 'heavy' ? 'heavy' : 'light' + (chain % 3 + 1), aim = p.target || pick(set[n].reach + 1.6, 1.2, dir ?? cam.yaw);
    const node = aim ? null : focus.node && focus.near && focus.node.hp > 0 ? focus.node : nearestNode({ x: p.x, z: p.z, yaw: cam.yaw }, 2.7, .9) || nearestNode(p, 2.2, .8);
    if (!pay(set[n].cost * (node ? .2 : 1))) return spent();
    if (aim) p.yaw = yawTo(p, aim); else if (node) p.yaw = yawTo(p, node); else p.yaw = isGun(p.weapon) || dir === null ? cam.yaw : dir;
    attack(p, node && n === 'light3' ? 'light1' : n, node && n === 'light3' ? set.light1 : set[n]); chainT = .5; p.act.soft = aim; p.act.near = node; if (!aim && !node) p.act.mv = { ...p.act.mv, lunge: dir === null ? 0 : p.act.mv.lunge * .5 };   // a miss never carries you past the thing you meant
    if (a === 'heavy') { chain = 0; learn('heavy', 1, .12); } else { chain++; learn('heavy', 0, .06); }
  } else if (a === 'dodge') {
    if (p.stam <= 0) { sfx('empty'); return; }
    endChain();
    const q = dir === null ? T.backstep : T.roll; p.stam = Math.max(0, p.stam - q.cost);
    const go = dir ?? p.yaw + Math.PI; if (dir !== null) p.yaw = dir;
    timed(p, dir === null ? 'backstep' : 'roll', q.dur, { i0: q.i0, i1: q.i1, dist: q.dist, dir: go }); sfx('roll');
    const e = foeNear(6), w = e?.act; if (w?.type === 'atk' && w.phase === 0) learn('early', w.t / w.w < .55 ? 1 : 0); else if (e) learn('early', .75, .08);
    if (G.t - hurtAt < .8) learn('panic', 1, .3);
  } else if (a === 'heal') {
    if (p.hp >= p.maxHp || !(p.inv.bandage > 0)) { sfx('empty'); emit('noBandage', {}); return; }
    sfx('heal'); timed(p, 'heal', T.heal.dur, { loose: true, step: (c) => { if (!c.done && c.t >= T.heal.at) { c.done = true; act.use(p, 'bandage'); emit('healed', {}); } } });
  }
}
function endChain() { if (chain) learn('combo', chain, .25); chain = 0; }

export function update(dt) {
  const p = G.player; lockOff -= dt;
  if (p.dead) { p.p = Math.min(1, p.p + dt / 1.5); settle(p, dt); return; }
  if (G.mode !== 'play') { if (!p.scripted) { stepAct(p, dt); if (!p.act) locomote(p, 0, 0, dt); settle(p, dt); } return; }
  if (!G.building) for (const a of isGun(p.weapon) ? ['heavy', 'dodge', 'heal'] : ['light', 'heavy', 'dodge', 'heal']) if (consume(a)) buf = { a, t: G.t };
  const gun = isGun(p.weapon) && !G.building; if (gun) shootStep(p, dt); else aimT = 0;
  p.aiming = gun && (input.aim || aimT > 0);
  if (!gun && !buf && input.hold?.light && !G.building && !(p.act && p.act.type !== 'atk')) buf = { a: 'light', t: G.t };      // hold to keep swinging
  lock(dt);

  // buffered presses: the last one wins, and only if it is fresh
  if (buf && (G.t - buf.t > T.buffer || p.act?.spent)) buf = null;
  if (buf) {
    const c = p.act, left = c?.type === 'atk' && c.phase === 2 ? c.mv.r - c.t : c?.type === 'timed' ? c.dur - c.t : 9;
    const swing = buf.a === 'light' || buf.a === 'heavy', since = c?.phase === 2 ? c.t : 0;
    const free = !c || (c.loose && c.name !== 'heal') || (buf.a === 'dodge' && c.type === 'atk' && left <= T.cancel) || (swing && c.type === 'atk' && c.phase === 2 && since >= T.chain) || (swing && c.name === 'roll' && left <= .08);
    if (free) { const a = buf.a; buf = null; start(a); }
  }
  const held = p.act; stepAct(p, dt);
  if (held?.type === 'atk' && held.phase === 0 && held.soft && !held.soft.dead) p.yaw += angDiff(p.yaw, yawTo(p, held.soft)) * Math.min(1, dt * 10);
  if (chain && !(p.act?.type === 'atk')) { chainT -= dt; if (chainT <= 0) endChain(); }

  // movement
  const dir = wish(), m = Math.min(1, Math.hypot(input.mx, input.my)), fighting = !!foeNear(18);
  const canSprint = input.sprint && !p.aiming && dir !== null && (!fighting || p.stam > 0); let sp = 0;
  const loose = !p.act || p.act.loose; if (loose) sp = dir === null ? 0 : p.act?.name === 'heal' ? T.healSpeed : p.aiming ? 2.3 * m : canSprint ? T.sprint : T.run * m;
  const tx = dir === null ? 0 : Math.sin(dir) * sp, tz = dir === null ? 0 : Math.cos(dir) * sp, k = 1 - Math.exp(-(sp ? 13 : 18) * dt);
  vx += (tx - vx) * k; vz += (tz - vz) * k; if (!loose) vx = vz = 0;
  if (!p.act) {
    const face = p.aiming ? (p.target ? yawTo(p, p.target) : cam.yaw) : p.target && !canSprint ? yawTo(p, p.target) : dir;
    if (face !== null) p.yaw += angDiff(p.yaw, face) * Math.min(1, dt * (p.aiming ? 24 : 13));
    const s0 = p.stride; locomote(p, vx, vz, dt, 2.6); if (p.aiming) { p.pose = 'aim'; p.p = 0; }
    if (p.pose === 'run' && Math.floor(s0 * 2) !== Math.floor(p.stride * 2)) sfx('step', { gain: canSprint ? 1 : .7 });
  } else if (p.act.loose) { if (p.aiming) p.yaw = p.target ? yawTo(p, p.target) : cam.yaw; p.x += vx * dt; p.z += vz * dt; }

  // stamina
  const busy = p.act && !p.act.loose && !p.act.spent;   // you get your breath back while winded
  sinceAct = busy ? 0 : sinceAct + dt;
  if (canSprint && fighting && !p.act) { p.stam = Math.max(0, p.stam - T.sprintCost * dt); sinceAct = 0; }
  else if (sinceAct > T.regenDelay) p.stam = Math.min(p.maxStam, p.stam + (T.regen + 4 * (G.level.stam || 0)) * (p.regenMul ?? 1) * dt);
  p.vx = vx; p.vz = vz; settle(p, dt);
}

let aimT = 0;
function shootStep(p, dt) {
  const w = p.weapon, g = GUNS[w]; aimT -= dt;
  if (consume('light') || (input.hold?.light && gunState(p) === 'ready' && w === 'rifle')) {
    const st = gunState(p); aimT = 1.1;
    if (st === 'ready') {
      const r = aimRay(), k = Math.max(0, (p.x - r.x) * r.dx + (p.y + 1.4 - r.y) * r.dy + (p.z - r.z) * r.dz); let x = r.x + r.dx * k, y = r.y + r.dy * k, z = r.z + r.dz * k, d = [r.dx, r.dy, r.dz];
      const t = p.target || (G.touch || (input.device === 'pad' && helps()) ? assist(r, G.touch ? .1 : .03) : null); if (t) { x = p.x; y = p.y + 1.45; z = p.z; const L = Math.hypot(t.x - x, (t.y || 0) + 1.25 - y, t.z - z) || 1; d = [(t.x - x) / L, ((t.y || 0) + 1.25 - y) / L, (t.z - z) / L]; }
      p.yaw = Math.atan2(d[0], d[2]); p.mag[w]--; fire(p, w, x, y, z, ...d, input.aim ? g.aim : (g.aim + g.spread) / 2, muzzleOf(p, p.yaw, Math.asin(d[1])));
      cam.kick(g.kick, w === 'pipegun' ? .5 : .3); hooks.stop(w === 'pipegun' ? .035 : .02); fx.shake(w === 'pipegun' ? .45 : .28); timed(p, 'fire', .2, { loose: true });
    } else if (st === 'empty') reload(p); else if (st === 'dry') { sfx('empty'); emit('dry', { ammo: g.ammo }); }
  } else if (gunState(p) === 'empty' && G.t - (p.shotT ?? -9) > .5) reload(p);
}
function assist(r, cone) { let b = null, bs = cone; for (const e of G.enemies) { if (!hostile(G.player, e) || e.parts) continue; const x = e.x - r.x, y = (e.y || 0) + 1.2 - r.y, z = e.z - r.z, L = Math.hypot(x, y, z), a = Math.acos(clamp((x * r.dx + y * r.dy + z * r.dz) / L, -1, 1)); if (L < 60 && a < bs) { bs = a; b = e; } } return b; }

let lockDt = 0;
function lock(dt) {
  lockDt = dt;
  const p = G.player;
  if (p.target && (p.target.dead || dist(p, p.target) > 26 || !G.enemies.includes(p.target))) { const gone = p.target.dead; p.target = gone ? pick(11, 3.2, cam.yaw) : null; }
  if (consume('lock')) { if (p.target) { p.target = null; lockOff = 5; } else { p.target = pick(22, .9, cam.yaw) || pick(10, 3.2, cam.yaw); if (p.target) sfx('lock'); else cam.recentre = true; } }
  if (p.target && input.device !== 'pad' && Math.abs(input.lookX) > 70 && !(p.flickT > G.t)) { const side = Math.sign(input.lookX), cur = yawTo(p, p.target); let b = null, bs = 9; for (const e of G.enemies) { if (e.dead || e === p.target || dist(p, e) > 20) continue; const a = -angDiff(cur, yawTo(p, e)) * side; if (a > 0 && a < bs) { bs = a; b = e; } } if (b) p.target = b; p.flickT = G.t + .4; }
  if (p.target) { const n = flick(lockDt, G.enemies.filter((e) => hostile(p, e) && !e.hidden && dist(p, e) < 22)); if (n) { p.target = n; sfx('lock'); } }
  if (G.touch && !p.target && lockOff <= 0 && !p.aiming) { const e = foeNear(8); if (e && e.foe === p && e.state === 'fight') p.target = e; }   // thumbs cannot aim: lock for them
}
