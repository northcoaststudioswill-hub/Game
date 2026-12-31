// combat.js (voss): houses with fists. Every combat number, attack timelines, hit resolution, hit-stop, knees. Pure data, no three.js.
// POSES (house.pose, house.p 0..1): idle walk run hit stagger death rise kneel dash | light1 light2 heavy stomp grab wear hurl with .wind .strike .recover
// 1 unit = 7 m. A house is a body: it leans into a blow, lands it in the middle of the strike, and pays for missing.
import { G, emit, clamp, dist, angDiff, yawTo } from './state.js';
import { act } from './links.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

// w wind-up, s strike, r recovery (seconds); reach units, arc half-angle, lunge units, stop = hit-stop seconds
const M = (w, s, r, cost, dmg, poise, reach, arc, lunge, stop, o = {}) => ({ w, s, r, cost, dmg, poise, reach, arc, lunge, stop, heavy: dmg > 45, ...o });
export const MOVES = {
  light1: M(.27, .13, .33, 13, 27, 16, 2.35, .8, .55, .075), light2: M(.23, .13, .36, 13, 27, 16, 2.35, .8, .55, .075),
  heavy:  M(.68, .17, .62, 30, 64, 48, 2.6, .75, 1.0, .15), stomp: M(.55, .15, .6, 24, 80, 30, 1.9, 1.2, .3, .16),
  swing:  M(.46, .17, .52, 24, 58, 40, 2.9, 1.1, .7, .13),                    // whatever is in your hands, used as a club
  grab:   M(.2, .12, .24, 6, 0, 0, 2.4, 1.0, .4, 0), hurl: M(.36, .12, .4, 16, 0, 0, 0, 0, .2, 0),
};
export const T = {
  run: 2.7, stride: 4.1, back: .6, accel: 3.6, brake: 5.2, turn: 3.0, mass: .022, strideCost: 9,
  dash: { dur: .54, i0: .03, i1: .42, dist: 2.7, cost: 22 }, wearTime: .8, wearAt: .48,
  buffer: .28, cancel: .16, chain: .16, regen: 32, regenDelay: .5, refund: 16, down: 2.4, stagger: .55, spent: 1.0, killStop: .2, hurtStop: .09,
};
export const rnd = (a, b) => a + Math.random() * (b - a);
export const houses = () => { const l = [G.player, ...(G.bots || [])]; if (G.boss && !l.includes(G.boss)) l.push(G.boss); return l; };
export const hostile = (a, b) => !!b && a !== b && !b.dead && !b.passive && (a.team === undefined || a.team !== b.team);
export const nearPlayer = (a, r = 45) => a === G.player || (G.player && dist(a, G.player) < r);
const mine = (a, b) => a === G.player || b === G.player;
export const rooms = (h) => Object.values(h.rooms || {}).filter(Boolean);
/** Rooms make you heavier: slower, harder to stagger. */
export const weight = (h) => rooms(h).reduce((s, r) => s + (r.type === 'tank' ? 2.4 : r.type === 'vault' ? 1.8 : 1), 0) + (h.boss ? 14 : 0);
export const poiseMax = (h) => (h.boss ? 240 : 38 + weight(h) * 9);
export const armSign = (h) => h.rooms?.armR?.type === 'sign' && h.rooms.armR.hp > 0 ? 'armR' : h.rooms?.armL?.type === 'sign' && h.rooms.armL.hp > 0 ? 'armL' : null;

// ---- timelines
export function attack(a, name, mv, o = {}) { a.act = { type: 'atk', name, mv, phase: 0, t: 0, w: o.w ?? mv.w, hit: new Set(), track: 0, dmg: 1, ...o }; a.pose = name + '.wind'; a.p = 0; }
export function timed(a, name, dur, o = {}) { a.act = { type: 'timed', name, t: 0, dur, ...o }; a.pose = name; a.p = 0; }
const PH = ['wind', 'strike', 'recover'];
export function stepAct(a, dt) {
  const c = a.act; a.armed = false; if (!c) return; c.t += dt;
  if (c.type === 'timed') {
    a.p = clamp(c.t / c.dur); if (c.phased) { a.pose = c.name + '.' + (a.p < c.phased ? 'wind' : a.p < c.phased + .15 ? 'strike' : 'recover'); a.p = a.p < c.phased ? a.p / c.phased : a.p < c.phased + .15 ? (a.p - c.phased) / .15 : (a.p - c.phased - .15) / (.85 - c.phased); }
    if (c.dist) { const u = c.t / c.dur, v = c.dist / c.dur * 1.55 * Math.max(0, 1 - Math.max(0, u - .4) / .6); a.x += Math.sin(c.dir) * v * dt; a.z += Math.cos(c.dir) * v * dt; }
    c.step?.(c, dt); if (c.t >= c.dur && a.act === c) { a.act = null; c.end?.(); } return;
  }
  const mv = c.mv, dur = [c.w, mv.s, mv.r], foe = a.foe || a.target;
  if (c.phase === 0 && c.track && foe && c.t < c.w * .8) a.yaw += clamp(angDiff(a.yaw, yawTo(a, foe)), -c.track * dt, c.track * dt);
  let struck = c.phase === 1;
  while (c.phase < 3 && c.t >= dur[c.phase]) { c.t -= dur[c.phase]; c.phase++; if (c.phase === 1) { struck = true; if (mv.reach && nearPlayer(a)) sfx(mv.heavy ? 'whoomHeavy' : 'whoom', { x: a.x, z: a.z, pitch: a.boss ? .7 : 1 }); c.onStrike?.(c); if (a.act !== c) return; } }
  if (struck) {
    const aim = c.soft || a.target, room = aim ? Math.max(0, dist(a, aim) - (aim.r || .5) - a.r - .3) : 9, v = Math.min(mv.lunge / mv.s, room / Math.max(dt, .001)); a.x += Math.sin(a.yaw) * v * dt; a.z += Math.cos(a.yaw) * v * dt;
    if (!c.landed && (c.phase > 1 || c.t >= mv.s * .5)) { c.landed = true; if (mv.reach && mv.dmg) blow(a, c); c.onLand?.(c); }
  }
  if (c.phase >= 3) { a.act = null; return; }
  a.armed = c.phase === 1; a.pose = c.name + '.' + PH[c.phase]; a.p = clamp(c.t / dur[c.phase]);
}

// ---- where a blow goes
const inArc = (a, b, reach, arc) => { const d = dist(a, b); if (d - b.r > reach) return false; return d < b.r + a.r * .7 || Math.abs(angDiff(a.yaw, yawTo(a, b))) <= arc + Math.atan2(b.r, d); };
export const fistY = (a) => a.aimY ?? a.y + (a.hip || 2) + .55;
function blow(a, c) {
  const mv = c.mv, sign = armSign(a), reach = mv.reach + (sign ? .45 : 0) + (a.boss ? 1.6 : 0), dmg = mv.dmg * c.dmg * (sign ? 1.25 : 1), zap = !!sign && mv.heavy; let met = false;
  for (const e of houses()) { if (e?.boss || !hostile(a, e) || c.hit.has(e) || !inArc(a, e, reach, mv.arc)) continue; c.hit.add(e); met = true; strike(a, e, mv, dmg, { zap }); }
  if (met) return true; const y = fistY(a), list = mv.heavy ? [[0, .8], [0, 0], [-.26, 0], [.26, 0], [0, -.8]] : [[0, 0]], done = new Set(); let n = 0, best = null;
  for (const [turn, up] of list) { const h = act.cellHit(a.x, a.z, a.yaw + turn, reach + .25, Math.min(mv.arc, .6), y + up); if (!h || done.has(h.b.id + h.key)) continue; done.add(h.b.id + h.key); const k = up || turn ? .55 : 1, r = act.hitBuilding(h.b, h.key, dmg * k, a, { heavy: mv.heavy, dx: Math.sin(a.yaw + turn), dz: Math.cos(a.yaw + turn) }) || {}; hooks.building?.(h.b, h.key, dmg * k, a); if (!best || (r.broke && !best.broke)) best = { ...h, broke: r.broke, room: r.room }; if (r.broke) n++; }
  if (best) { thud(a, best, mv, n, zap); return true; }
  const ahead = (q) => dist(a, q) < reach && Math.abs(angDiff(a.yaw, yawTo(a, q))) < mv.arc + .25; for (const t of act.trunksNear(a.x, a.z, reach)) if (ahead(t)) { chopTrunk(a, t, 99); return true; }
  const l = act.looseNear(a.x, a.z, reach).filter((q) => !q.fly && ahead(q)).sort((p, q) => dist(a, p) - dist(a, q))[0];
  if (l) { if (mv.heavy && act.smash) act.smash(l, a); else { l.still = false; l.vx = Math.sin(a.yaw) * 4; l.vz = Math.cos(a.yaw) * 4; l.vy = 2.6; } if (nearPlayer(a)) sfx(mv.heavy ? 'breakHeavy' : 'crunch', l); if (a === G.player) { hooks.stop(mv.stop); fx.shake?.(.3); } return true; }
  if (a === G.player) emit('missed', { mv }); return false;
}
export function chopTrunk(a, t, dmg) { const r = act.hitTrunk?.(t, dmg, a); if (nearPlayer(a)) sfx(r?.broke ? 'timber' : 'chop', { x: t.x, z: t.z }); if (a === G.player) { hooks.stop(.03); fx.shake?.(.12); } }
function thud(a, h, mv, broke, zap) {                                        // a fist meets a building
  const me = a === G.player, dx = Math.sin(a.yaw), dz = Math.cos(a.yaw), x = h.x - dx * .42, z = h.z - dz * .42;
  if (nearPlayer(a, 50)) { fx.smash?.(x, h.y, z, dx, dz, mv.heavy, broke > 0, h.room?.lit !== false); if (zap) { fx.zap?.(x, h.y, z); sfx('zap', { x, z }); } sfx(broke ? (mv.heavy ? 'breakHeavy' : 'break') : mv.heavy ? 'crunchHeavy' : 'crunch', { x, z }); if (h.room?.lit !== false) sfx('glass', { x, z, gain: broke ? 1 : .5 }); }
  if (me) { hooks.stop(broke ? Math.max(.12, mv.stop) : mv.stop); fx.shake?.(broke ? (mv.heavy ? .75 : .5) : mv.heavy ? .5 : .28); hooks.kick?.(mv.heavy ? .03 : .014); emit('punched', { heavy: mv.heavy, broke, building: h.b, key: h.key }); }
}
export const hooks = { stop: (s) => { G.hitstop = Math.max(G.hitstop, s); }, kick: null, playerHurt: null };

/** One blow on a house: dodge, the room that faces it, knees, feedback. Returns true if it landed. o: {zap, x, y, z, thrown} */
export function strike(a, b, mv, dmg, o = {}) {
  const c = b.act; if (c?.i1 && c.t >= c.i0 && c.t < c.i1) { if (!c.dodged) { c.dodged = true; b.stam = Math.min(100, b.stam + T.refund); if (nearPlayer(b)) sfx('dodge', { x: b.x, z: b.z }); if (b === G.player) { hooks.stop(.06); emit('dodged', { by: b, from: a }); } } return false; }
  if (b.invuln || b.dead) return false;
  const away = Math.atan2(b.x - a.x, b.z - a.z), dx = Math.sin(away), dz = Math.cos(away), x = o.x ?? b.x - dx * b.r * .8, z = o.z ?? b.z - dz * b.r * .8, y = o.y ?? clamp(fistY(a), b.y + 1.2, b.y + (b.hip || 2) + 2), by = a.src || a, you = mine(by, b), near = nearPlayer(b, 50);
  b.stirred?.(by); const r = act.hitHouse(b, dmg * (b.down ? 1.35 : 1), by, { heavy: mv.heavy, x, y, z }) || {}; b.lastHit = G.t; b.lastBy = by; b.flash = b.boss ? .2 : mv.heavy ? .5 : .32;
  const w = 1 + weight(b) * .08, k = (mv.heavy ? 4.6 : 2.0) / w; b.kx = (b.kx || 0) + dx * k; b.kz = (b.kz || 0) + dz * k; const dead = b.hp <= 0;
  if (you) { hooks.stop(dead ? T.killStop : b === G.player ? T.hurtStop : r.broke ? mv.stop + .05 : mv.stop); fx.shake?.(b === G.player ? (mv.heavy ? .8 : .5) : mv.heavy ? .5 : .28); if (by === G.player) hooks.kick?.(mv.heavy ? .028 : .013); }
  if (near) { fx.smash?.(x, y, z, dx, dz, mv.heavy, !!r.broke, !!r.room && r.room.lit !== false); if (o.zap) { fx.zap?.(x, y, z); sfx('zap', { x, z }); } sfx(r.core ? 'core' : r.broke ? 'tear' : mv.heavy ? 'crunchHeavy' : 'crunch', { x, z }); if (r.room) sfx('glass', { x, z, gain: r.broke ? .9 : .4 }); }
  emit('hit', { attacker: by, target: b, dmg, heavy: mv.heavy, x, y, z, core: r.core, broke: r.broke, socket: r.socket });
  if (dead) { felled(b, by); return true; }
  b.poise = (b.poise ?? poiseMax(b)) - mv.poise * (b.dir0 || 1); if (b.poise <= 0 && !b.down) knees(b, by); else if (!b.down && !b.boss && b.act?.type !== 'atk' && (mv.heavy || b === G.player)) timed(b, 'hit', mv.heavy ? .5 : .3);
  if (o.zap && !b.down && !b.boss) b.stam = Math.max(0, b.stam - 35); return true;
}
/** Knees give way: helpless for a moment, and anybody can tear a room off. */
export function knees(b, by) {
  b.poise = poiseMax(b); b.down = true; if (nearPlayer(b, 60)) { sfx('knees', { x: b.x, z: b.z, pitch: b.boss ? .6 : 1 }); fx.splash?.(b.x, b.z, 2.2, 1); if (mine(b, by)) fx.shake?.(.6); }
  emit('knees', { house: b, by }); timed(b, 'stagger', b.boss ? 4.2 : b === G.player ? 1.5 : T.down, { end: () => { b.down = false; } });
}
export function felled(b, by) {
  if (b.pose === 'death') return; const first = !b.dead; b.down = false; b.act = null; b.hp = 0; b.pose = 'death'; b.p = 0; b.deadT = 0; b.target = null;
  if (nearPlayer(b, 80)) { sfx(b.boss ? 'bossDown' : 'fall', { x: b.x, z: b.z }); fx.splash?.(b.x, b.z, b.boss ? 6 : 3.4, 1.5); fx.shake?.(mine(b, by) ? 1 : .3); } if (first) act.fall(b, by); b.dead = true;
}

// ---- walking and standing in the sea
export function locomote(a, vx, vz, dt, runAt = 1.5) {
  const s = Math.hypot(vx, vz); a.x += vx * dt; a.z += vz * dt; a.vx = vx; a.vz = vz; a.mdir = s > .1 ? angDiff(a.yaw, Math.atan2(vx, vz)) : 0;
  if (s < .12) { a.pose = 'idle'; a.p = (G.t * .16 + (a.seed || 0)) % 1; return; } a.stride = ((a.stride || 0) + s * dt / (s > runAt ? 3.4 : 2.2)) % 1; a.pose = s > runAt ? 'run' : 'walk'; a.p = a.stride;
}
export function settle(a, dt) {
  a.x += (a.kx || 0) * dt; a.z += (a.kz || 0) * dt; const k = Math.exp(-5.5 * dt); a.kx = (a.kx || 0) * k; a.kz = (a.kz || 0) * k; a.flash = Math.max(0, (a.flash || 0) - dt * 4);
  if (!a.act) a.poise = Math.min(poiseMax(a), (a.poise ?? 0) + dt * 14); (act.collide || act.solid)?.(a, a.r); if (Math.hypot(a.vx || 0, a.vz || 0) > 1 && !a.dead) for (const t of act.trunksNear(a.x, a.z, a.r + .15)) { chopTrunk(a, t, 99); a.vx *= .8; a.vz *= .8; }   // wading through a grove brings it down
  a.x = clamp(a.x, -88, 88); a.z = clamp(a.z, -88, 88); const g = act.groundAt(a.x, a.z); a.y = Number.isFinite(a.y) ? a.y + (g - a.y) * Math.min(1, dt * 5) : g;
}
export function breathe(a, dt) { const c = a.act, busy = c && c.type === 'atk' || c?.name === 'dash'; if (busy) a.rest = 0; else a.rest = (a.rest || 0) + dt; if (a.rest > T.regenDelay) a.stam = Math.min(100, (a.stam ?? 100) + (T.regen + (rooms(a).some((r) => r.type === 'boiler' && r.lit !== false) ? 12 : 0)) * (a.breath || 1) * dt); }
export function init() {}
export function update() {                                                   // two houses never stand in the same place; the lighter one gives way
  const l = houses().filter((h) => h && !h.boss); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (!a || !b || a.dead || b.dead) continue; const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz) || .01, m = (a.r + b.r) * .95; if (d >= m) continue; const wa = 4 + weight(a), wb = 4 + weight(b), k = (m - d) / d; a.x += dx * k * wb / (wa + wb); a.z += dz * k * wb / (wa + wb); b.x -= dx * k * wa / (wa + wb); b.z -= dz * k * wa / (wa + wb); }
}
