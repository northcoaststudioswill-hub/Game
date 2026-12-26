// okafor. The player: movement, stamina, buffer, rolls, death with a stated cause, levels.
import { G, emit, clamp, num, dist, angTo, angDiff } from './state.js';
import { MOVES } from './moves.js';
import { MAP } from './map.js';
import { move as slide } from './collide.js';
import { input, take, clearInput } from './input.js';
import { startMove, updateMove, cancelMove, registerDamage, shake, impact } from './combat.js';
import { sfx } from './audio.js';
import { toast } from './hud.js';
import { openBuild } from './base.js';

export const ROLL = { dur: .52, dist: 4.4, i0: .04, i1: .34, cost: 22 };
const REGEN = 42, REGEN_DELAY = .45, SPEED = 5.2;
let pendingHeavy = 0;

export function initPlayer() {
  G.player = {
    id: 'me', kind: 'player', faction: 'player', name: '', x: MAP.spawn.x, z: MAP.spawn.z, a: MAP.spawn.a || 0, r: .42,
    hp: 100, maxHp: 100, st: 100, maxSt: 100, heat: 100, maxHeat: 100, scrap: 0, coolant: 0, flasks: 3, maxFlasks: 3,
    weapon: 1, level: 1, stats: { vigor: 0, wind: 0, edge: 0 }, shrine: null, lock: null,
    state: 'idle', t: 0, move: null, vx: 0, vz: 0, speed: 0, invuln: false, dead: false, lastSpend: -9, rollAt: -9, safe: 0,
  };
  registerDamage({ player: damagePlayer });
}
const apply = p => { p.maxHp = 100 + p.stats.vigor * 14; p.maxSt = 100 + p.stats.wind * 9; };
export const dmgMul = () => (1 + G.player.stats.edge * .09) * (1 + (G.player.weapon - 1) * .22);
export const levelCost = () => Math.round(40 * Math.pow(1.22, G.player.level - 1));
export function levelUp(stat) { const p = G.player; if (!(stat in p.stats) || !spend({ scrap: levelCost() })) return false; p.stats[stat]++; p.level++; apply(p); p.hp = p.maxHp; p.st = p.maxSt; sfx('level'); emit('player:level', { stat }); return true; }
export function give({ scrap = 0, coolant = 0 }) { const p = G.player; p.scrap += scrap; p.coolant += coolant; if (scrap || coolant) { sfx('pickup'); emit('player:give', { scrap, coolant }); } }
export function spend({ scrap = 0, coolant = 0 }) { const p = G.player; if (p.scrap < scrap || p.coolant < coolant) return false; p.scrap -= scrap; p.coolant -= coolant; return true; }
export function setPanel(open) { if (G.mode === 'dead' || G.mode === 'title') return; G.mode = open ? 'panel' : 'play'; clearInput(); }
export function serialize() { const p = G.player; return { name: p.name, x: p.x, z: p.z, a: p.a, hp: p.hp, heat: p.heat, scrap: p.scrap, coolant: p.coolant, flasks: p.flasks, maxFlasks: p.maxFlasks, weapon: p.weapon, level: p.level, stats: { ...p.stats }, shrine: p.shrine, dead: p.dead }; }
export function restore(o) {
  if (!o || typeof o !== 'object') return; const p = G.player, b = MAP.bounds;
  p.name = String(o.name || '').slice(0, 16);
  for (const k of ['vigor', 'wind', 'edge']) p.stats[k] = Math.floor(num(o.stats?.[k], 0, 99, 0));
  p.level = 1 + p.stats.vigor + p.stats.wind + p.stats.edge; apply(p);
  p.scrap = Math.floor(num(o.scrap, 0, 1e6, 0)); p.coolant = Math.floor(num(o.coolant, 0, 1e6, 0));
  p.maxFlasks = Math.floor(num(o.maxFlasks, 3, 8, 3)); p.flasks = Math.floor(num(o.flasks, 0, p.maxFlasks, 3)); p.weapon = Math.floor(num(o.weapon, 1, 6, 1));
  p.shrine = typeof o.shrine === 'string' ? o.shrine : null;
  p.x = num(o.x, b.x0, b.x1, MAP.spawn.x); p.z = num(o.z, b.z0, b.z1, MAP.spawn.z); p.a = num(o.a, -10, 10, 0);
  p.hp = num(o.hp, 1, p.maxHp, p.maxHp); p.heat = num(o.heat, 0, 100, 100); G.cam.x = p.x; G.cam.z = p.z;
  if (o.dead) { toShrine(p); p.hp = p.maxHp; p.heat = 100; p.flasks = p.maxFlasks; }
}
function toShrine(p) { const s = G.shrines.get(p.shrine) || MAP.spawn; p.x = s.x + (s === MAP.spawn ? 0 : 1.6); p.z = s.z + (s === MAP.spawn ? 0 : 1.6); }
export function respawn() {
  const p = G.player; toShrine(p); Object.assign(p, { hp: p.maxHp, st: p.maxSt, heat: 100, flasks: p.maxFlasks, dead: false, state: 'idle', t: 0, move: null, lock: null, safe: 1.5 });
  G.cam.x = p.x; G.cam.z = p.z; G.mode = 'play'; clearInput(); emit('player:respawn');
}
const CAUSE = { huskSwing: 'Husk, swing', huskSlam: 'Husk, overhead', skitLunge: 'Skitter, lunge', pavBash: 'Riot plate, ram', pavSlam: 'Riot plate, slam', stitchShot: 'Stitcher, arc bolt', stitchArc: 'Stitcher, torch', splSweep: 'The Splicer, sweep', splSlam: 'The Splicer, slam', splCharge: 'The Splicer, charge', splSparks: 'The Splicer, sparks', cwStomp: 'Counterweight, stomp', cwCable: 'Counterweight, cable', cwFall: 'Counterweight, fall', cwRush: 'Counterweight, rush', cold: 'Cold' };

// returns false when dodged, so the same swing may still catch you if you come out of the roll inside it
export function damagePlayer(dmg, src, moveId, x, z) {
  const p = G.player; if (p.dead || G.mode === 'title') return false;
  if (p.invuln || p.safe > 0) { if (p.invuln && !p.dodged) { p.dodged = true; sfx('dodge'); emit('player:dodge', { move: moveId }); } return false; }
  dmg = Math.round(dmg); p.hp -= dmg;
  const quiet = moveId === 'cold';
  if (!quiet) {
    const dir = Math.atan2(p.x - x, p.z - z); impact(p.x, 1.1, p.z, dir, dmg > 28); G.hitstop = Math.max(G.hitstop, dmg > 28 ? .12 : .07); shake(dmg / 60);
    p.flash = 1; p.kx = Math.sin(dir) * dmg * .14; p.kz = Math.cos(dir) * dmg * .14; sfx('hurt', { vol: clamp(dmg / 30, .5, 1.2) });
    if (p.state !== 'attack' || dmg > 24 || MOVES[p.move]?.style !== 'overhead') { cancelMove(p); p.state = dmg > 32 ? 'stagger' : 'hurt'; p.t = 0; }
    p.safe = .35;
  }
  emit('player:hit', { dmg, move: moveId });
  if (p.hp <= 0) {
    p.hp = 0; p.dead = true; cancelMove(p); p.state = 'dead'; p.t = 0; G.mode = 'dead';
    let why = ''; const since = G.t - p.rollAt; // rollAt = when the last roll started
    if (!quiet && since > ROLL.i1 && since < .75) why = `Rolled ${Math.round((since - ROLL.i1) * 1000)} ms early.`;
    else if (!quiet && since >= 0 && since < ROLL.i0) why = `Rolled ${Math.round((ROLL.i0 - since) * 1000 + 10)} ms late.`;
    else if (!quiet) why = p.st <= 5 ? 'No charge left to roll.' : 'No roll.'; else why = 'Heat ran out. Stay near relays and reactors.';
    const cause = `${CAUSE[moveId] || 'Unknown'}${quiet ? '' : ', ' + dmg}. ${why}`;
    sfx('die'); emit('player:died', { x: p.x, z: p.z, cause, scrap: p.scrap, coolant: p.coolant, dmg });
  }
  return true;
}
function aimTarget(range, cone = 1.2) {
  const p = G.player; if (p.lock && !p.lock.dead && dist(p, p.lock) < range + 4) return p.lock;
  const want = input.aim ? Math.atan2(input.aim.x - p.x, input.aim.z - p.z) : Math.hypot(input.mx, input.mz) > .2 ? Math.atan2(input.mx, input.mz) : p.a;
  let best = null, bs = 1e9; if (!input.aim && !Math.hypot(input.mx, input.mz)) cone = 3.2; else if (input.aim) cone = .7;
  for (const e of G.enemies) { if (e.dead) continue; const d = dist(p, e) - e.r, off = Math.abs(angDiff(want, angTo(p, e))); if (d > range || off > cone) continue; const s = d + off * 2; if (s < bs) { bs = s; best = e; } }
  return best;
}
function wantAngle(range) { const p = G.player, t = aimTarget(range); if (t) return angTo(p, t); if (input.aim) return Math.atan2(input.aim.x - p.x, input.aim.z - p.z); return Math.hypot(input.mx, input.mz) > .2 ? Math.atan2(input.mx, input.mz) : p.a; }
const use = n => { const p = G.player; p.st -= n; p.lastSpend = G.t; };

export function nearestInteract() {
  const p = G.player; let best = null, bd = 1e9;
  for (const it of G.interact.values()) { const d = dist(p, it) - it.r; if (d < 0 && d < bd && it.label()) { bd = d; best = it; } }
  return best;
}
export function updatePlayer(dt) {
  const p = G.player; p.t += p.state === 'attack' ? 0 : dt; p.safe = Math.max(0, p.safe - dt); p.flash = Math.max(0, (p.flash || 0) - dt * 6);
  if (p.kx || p.kz) { const r = slide(p.x, p.z, p.r, p.kx * dt * 4, p.kz * dt * 4); p.x = r.x; p.z = r.z; const k = Math.exp(-dt * 9); p.kx *= k; p.kz *= k; if (Math.abs(p.kx) + Math.abs(p.kz) < .02) p.kx = p.kz = 0; }
  if (p.dead) { p.speed = 0; return; }
  if (p.st < p.maxSt && G.t - p.lastSpend > REGEN_DELAY && p.state !== 'roll' && p.state !== 'attack') p.st = Math.min(p.maxSt, p.st + (REGEN + p.stats.wind * 2) * (p.heat < 20 ? .6 : 1) * dt);
  p.invuln = p.state === 'roll' && p.t >= ROLL.i0 && p.t < ROLL.i1;
  if (p.lock && (p.lock.dead || dist(p, p.lock) > 18)) p.lock = null;
  const playing = G.mode === 'play', mx = playing ? input.mx : 0, mz = playing ? input.mz : 0, mag = Math.hypot(mx, mz);
  let free = p.state === 'idle' || p.state === 'run' || p.state === 'gather' || p.state === 'rest';

  if (p.state === 'attack') {
    const m = MOVES[p.move], done = updateMove(p, dt, wantAngle(m.shape.reach + 2.2), 16);
    const cancel = p.t > m.wind + m.active + m.rec * .35; // recovery can be rolled out of, or chained
    if (playing && cancel && p.st > 0 && mag >= 0) { const a = take(['roll', 'light', 'heavy']); if (a) { act(a, mx, mz, mag); return finish(p, dt); } }
    if (done) { cancelMove(p); p.state = 'idle'; p.t = 0; p.comboUntil = G.t + .35; free = true; }
  } else if (p.state === 'roll') {
    const k = Math.min(1, p.t / ROLL.dur), v = ROLL.dist / ROLL.dur * (1.55 - 1.1 * k), r = slide(p.x, p.z, p.r, Math.sin(p.a) * v * dt, Math.cos(p.a) * v * dt); p.x = r.x; p.z = r.z;
    if (p.t >= ROLL.dur) { p.state = 'idle'; p.t = 0; free = true; }
  } else if (p.state === 'hurt' || p.state === 'stagger') {
    if (p.t > (p.state === 'hurt' ? .26 : .62)) { p.state = 'idle'; p.t = 0; free = true; }
  } else if (p.state === 'drink') { if (p.t > .75) { p.hp = Math.min(p.maxHp, p.hp + 45 + p.stats.vigor * 3); sfx('heal'); emit('player:heal'); p.state = 'idle'; p.t = 0; free = true; } }

  if (playing && free) {
    const a = take(['roll', 'light', 'heavy', 'use', 'lock', 'flask', 'build']);
    if (a) act(a, mx, mz, mag);
  } else if (playing && take(['lock'], 60)) toggleLock();

  if (p.state === 'idle' || p.state === 'run' || p.state === 'drink') {
    const sp = SPEED * (p.state === 'drink' ? .35 : 1), k = 1 - Math.exp(-dt * 14); p.vx += (mx * sp - p.vx) * k; p.vz += (mz * sp - p.vz) * k;
    const r = slide(p.x, p.z, p.r, p.vx * dt, p.vz * dt); p.speed = Math.hypot(r.x - p.x, r.z - p.z) / Math.max(dt, .001); p.x = r.x; p.z = r.z;
    if (p.state !== 'drink') { const s = p.speed > .5 ? 'run' : 'idle'; if (s !== p.state) { p.state = s; p.t = 0; } }
    const face = p.lock ? angTo(p, p.lock) : mag > .15 ? Math.atan2(mx, mz) : null; if (face != null) { const d = angDiff(p.a, face); p.a += d * (1 - Math.exp(-dt * 16)); }
    if (p.state === 'run') { p.stepD = (p.stepD || 0) + p.speed * dt; if (p.stepD > 1.7) { p.stepD = 0; sfx('step', { vol: .35 }); } }
  } else { p.vx = p.vz = 0; p.speed = 0; }
  finish(p, dt);
}
function finish(p) { // soft body contact with enemies, never echoes
  if (p.state === 'roll') return;
  for (const e of G.enemies) { if (e.dead) continue; const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), m = p.r + e.r; if (d < m && d > .001) { const r = slide(p.x, p.z, p.r, dx / d * (m - d) * .6, dz / d * (m - d) * .6); p.x = r.x; p.z = r.z; } }
}
function toggleLock() {
  const p = G.player; if (p.lock) { p.lock = null; return; }
  let b = null, bs = 1e9; for (const e of G.enemies) { if (e.dead) continue; const d = dist(p, e); if (d > 14) continue; const s = d + (input.aim ? Math.hypot(e.x - input.aim.x, e.z - input.aim.z) : Math.abs(angDiff(p.a, angTo(p, e))) * 3); if (s < bs) { bs = s; b = e; } }
  p.lock = b; if (b) sfx('lock');
}
function act(a, mx, mz, mag) {
  const p = G.player;
  if (a === 'lock') return toggleLock();
  if (a === 'build') return openBuild();
  if (a === 'use') { const it = nearestInteract(); if (it) it.act(); return; }
  if (a === 'flask') { if (p.flasks > 0 && p.hp < p.maxHp) { p.flasks--; p.state = 'drink'; p.t = 0; cancelMove(p); sfx('flask'); } else if (!p.flasks) { toast('No injectors left. Rest at a relay.'); sfx('no'); } return; }
  if (p.st <= 0) { sfx('no'); emit('player:spent'); return; }
  if (a === 'roll') { if (mag > .15) p.a = Math.atan2(mx, mz); else if (p.lock) p.a = angTo(p.lock, p); cancelMove(p); p.state = 'roll'; p.t = 0; p.rollAt = G.t; p.dodged = false; use(ROLL.cost); sfx('roll'); G.fx.dust(p.x, p.z, 4); return; }
  let id = 'heavy'; if (a === 'light') { const chain = { light1: 'light2', light2: 'light3' }, cont = p.state === 'attack' || G.t < (p.comboUntil || 0); id = cont && chain[p.lastMove] || 'light1'; }
  p.lastMove = id; use(MOVES[id].cost); p.vx = p.vz = 0;
  startMove(p, id, dmgMul()); emit('player:swing', { move: id });
}
