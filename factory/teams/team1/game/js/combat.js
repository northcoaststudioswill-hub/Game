// combat.js (voss): every combat number, attack timelines, hit resolution, hit-stop, projectiles. Pure data, no three.js.
//
// POSES (actor.pose, actor.p runs 0..1 inside each). Attacks are "<name>.wind", "<name>.strike", "<name>.recover".
//  everyone       idle walk run hit stagger death rise     (idle/walk/run loop on p)
//  player, husk   roll backstep heal guard + light1 light2 light3 heavy
//  drifter        light1 (slash) light2 (backhand) heavy (long lunge)
//  hauler         guard bash (shield) heavy (overhead slam)
//  spitter        spit (throws brine) backstep light1 (panic swipe)
//  ferryman       sweep drop stomp toss  +  topple (cab on the ground, loops) rise
//  firsthome      light1 light2 light3 heavy ember (throws coals) shout (phase change) roll
// actor.mdir = direction of travel relative to facing, radians (0 forward), for strafing legs.
import { G, emit, clamp, dist, angDiff, yawTo } from './state.js';
import { collide, heightAt } from './world.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

// w wind-up, s strike, r recovery (seconds); reach metres, arc half-angle radians, lunge metres, stop = hit-stop seconds
const M = (w, s, r, cost, dmg, poise, reach, arc, lunge, stop) => ({ w, s, r, cost, dmg, poise, reach, arc, lunge, stop, heavy: stop >= .085 });
export const MOVES = {
  cutter: { light1: M(.15, .10, .27, 16, 21, 12, 2.1, 1.35, 1.0, .055), light2: M(.13, .10, .27, 16, 21, 12, 2.1, 1.35, .9, .055), light3: M(.22, .12, .38, 20, 31, 18, 2.2, .9, 1.3, .075), heavy: M(.42, .12, .44, 32, 52, 34, 2.4, .8, 1.7, .10) },
  maul:   { light1: M(.30, .13, .38, 24, 36, 26, 2.3, 1.4, 1.0, .08), light2: M(.28, .13, .40, 24, 36, 26, 2.3, 1.4, 1.0, .08), light3: M(.38, .14, .48, 28, 50, 36, 2.4, .9, 1.2, .10), heavy: M(.64, .14, .58, 40, 84, 60, 2.6, .9, 1.6, .13) },
  pike:   { light1: M(.22, .10, .30, 18, 25, 12, 3.3, .42, 1.0, .055), light2: M(.18, .10, .30, 18, 25, 12, 3.3, .42, 1.0, .055), light3: M(.28, .12, .40, 22, 35, 18, 3.2, 1.2, .8, .075), heavy: M(.48, .12, .46, 34, 58, 32, 3.7, .38, 2.6, .10) },
};
export const T = {
  roll: { dur: .6, i0: .04, i1: .36, cost: 20, dist: 4.4 }, backstep: { dur: .42, i0: .03, i1: .24, cost: 12, dist: 2.6 },
  heal: { dur: 1.15, at: .55, frac: .5 }, buffer: .25, cancel: .15, chain: .12,
  overdraw: 40, fuelPerPoint: .4, spentStagger: .9, regen: 38, regenDelay: .45, dodgeRefund: 15, sprintCost: 11,
  run: 4.7, sprint: 6.9, healSpeed: 1.5, hurtStop: .075, killStop: .12,
};

export const makeActor = (o) => ({ x: 0, y: 0, z: 0, yaw: 0, pose: 'idle', p: 0, flash: 0, weapon: null, hp: 60, maxHp: 60, dead: false, r: .42, kx: 0, kz: 0, act: null, mdir: 0, stride: Math.random(), ...o });

// ---- actions: one timeline per actor. act = { type:'atk'|'timed', name, t, ... }
export function attack(a, name, mv, o = {}) {
  a.act = { type: 'atk', name, mv, phase: 0, t: 0, w: o.w ?? mv.w, hit: new Set(), tracking: o.track ?? 0, onStrike: o.onStrike, dmg: o.dmg ?? 1 };
  a.pose = name + '.wind'; a.p = 0;
}
export function timed(a, name, dur, o = {}) { a.act = { type: 'timed', name, t: 0, dur, ...o }; a.pose = name; a.p = 0; }

const PH = ['wind', 'strike', 'recover'];
export function stepAct(a, dt) {
  const c = a.act; a.armed = false; if (!c) return;
  c.t += dt;
  if (c.type === 'timed') {
    a.p = clamp(c.t / c.dur);
    if (c.dist) { const v = c.dist / c.dur * 1.6 * Math.max(0, 1 - Math.max(0, c.t / c.dur - .55) / .45) * .8; a.x += Math.sin(c.dir) * v * dt; a.z += Math.cos(c.dir) * v * dt; }
    c.step?.(c, dt);
    if (c.t >= c.dur && a.act === c) { a.act = null; c.end?.(); }
    return;
  }
  const mv = c.mv, dur = [c.w, mv.s, mv.r];
  if (c.phase === 0 && c.tracking && c.t < c.w * .8) { const tg = a.target || G.player; a.yaw += clamp(angDiff(a.yaw, yawTo(a, tg)), -c.tracking * dt, c.tracking * dt); }
  if (c.phase === 0 && a.kind !== 'player' && mv.heavy && !c.cue && c.t > c.w - .26) { c.cue = true; a.flash = Math.max(a.flash, .32); sfx('tick', { x: a.x, z: a.z, pitch: .8, gain: 1.6 }); }   // last call to roll
  let struck = c.phase === 1;
  while (c.phase < 3 && c.t >= dur[c.phase]) {
    c.t -= dur[c.phase]; c.phase++;
    if (c.phase === 1) { struck = true; sfx(mv.sfx || (mv.heavy ? 'swingHeavy' : 'swing'), { x: a.x, z: a.z }); c.onStrike?.(c); if (a.act !== c) return; }
  }
  if (struck) {
    if (mv.lunge) { const room = a.kind === 'player' && a.target ? Math.max(0, dist(a, a.target) - (a.target.r || .4) - a.r - .35) : 9, v = Math.min(mv.lunge / mv.s, room / Math.max(dt, .001)); a.x += Math.sin(a.yaw) * v * dt; a.z += Math.cos(a.yaw) * v * dt; }
    if (mv.reach && (c.phase > 1 || c.t >= mv.s * .5)) sweep(a, c);   // the blow lands where the tool is, not where the swing began
  }
  if (c.phase >= 3) { a.act = null; return; }
  a.armed = c.phase === 1; a.pose = c.name + '.' + PH[c.phase]; a.p = clamp(c.t / dur[c.phase]);
}

// ---- hits
const inArc = (a, x, z, r, reach, arc) => {
  const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz);
  if (d - r > reach) return false;
  return d < r + .5 || Math.abs(angDiff(a.yaw, Math.atan2(dx, dz))) <= arc + Math.atan2(r, d);
};
function sweep(a, c) {
  const mv = c.mv;
  if (a.kind !== 'player') { const p = G.player; if (!p.dead && !c.hit.has(p) && inArc(a, p.x, p.z, p.r, mv.reach, mv.arc)) { c.hit.add(p); strike(a, p, mv, mv.dmg * c.dmg); } return; }
  for (const e of G.enemies) {
    if (e.dead || c.hit.has(e)) continue;
    let part = null;
    if (e.parts) { let best = 99; for (const q of e.parts) { if (q.off) continue; const d = Math.hypot(q.x - a.x, q.z - a.z) - q.r; if (inArc(a, q.x, q.z, q.r, mv.reach, mv.arc) && d < best) { best = d; part = q; } } if (!part) continue; }
    else if (!inArc(a, e.x, e.z, e.r, mv.reach, mv.arc)) continue;
    c.hit.add(e); strike(a, e, mv, mv.dmg * c.dmg * (1 + .08 * (G.level.dmg || 0)), part);
  }
}

export const hooks = { hurtPlayer: null, stop: (s) => { G.hitstop = Math.max(G.hitstop, s); } };

/** One blow. Decides dodge, guard, poise, damage, feedback. Returns true if it landed. */
export function strike(a, b, mv, dmg, part = null) {
  const c = b.act;
  if (c?.i1 && c.t >= c.i0 && c.t < c.i1) {
    if (!c.dodged) { c.dodged = true; if (b.kind === 'player') { b.stam = Math.min(b.maxStam, b.stam + T.dodgeRefund); sfx('dodge', { x: b.x, z: b.z }); emit('dodged', { by: b, from: a }); hooks.stop(.05); } }
    return false;
  }
  if (b.invuln) return false;
  const px = part ? part.x : b.x, pz = part ? part.z : b.z, away = a ? Math.atan2(px - a.x, pz - a.z) : 0;
  const x = px - Math.sin(away) * (part ? part.r : b.r) * .8, z = pz - Math.cos(away) * (part ? part.r : b.r) * .8, y = (b.y || 0) + (part?.y ?? 1.15);
  if (b.kind === 'player') return hooks.hurtPlayer(dmg, a, { heavy: mv.heavy, poise: mv.poise, away, x, y, z });

  b.aggro?.();
  if (b.guarding && !b.act && !mv.heavy && Math.abs(angDiff(b.yaw, away + Math.PI)) < 1.0) {      // shield: lights bounce
    b.hp = Math.max(1, b.hp - dmg * .1); hooks.stop(.06); fx.impact(x, y, z, -Math.sin(away), -Math.cos(away), false, 'none');
    sfx('block', { x, z }); fx.shake(.12); if (a.act) { a.act.phase = 2; a.act.t = 0; } a.kx = -Math.sin(away) * 4; a.kz = -Math.cos(away) * 4;
    emit('hit', { attacker: a, target: b, dmg: 0, heavy: false, blocked: true, x, y, z }); return true;
  }
  dmg = Math.round(dmg * (part ? part.mul : 1) * (b.tough || 1) * (b.act?.name === 'stagger' ? 1.3 : 1));
  b.hp -= dmg; b.flash = b.big ? .25 : mv.heavy ? .75 : .55; b.lastHit = G.t;
  if (part) { part.hp -= dmg / part.mul; b.onPart?.(part, a); }
  const k = (mv.heavy ? 5.5 : 2.6) * (b.mass ? 1 / b.mass : 1); b.kx = Math.sin(away) * k; b.kz = Math.cos(away) * k;
  const dead = b.hp <= 0;
  hooks.stop(dead ? T.killStop : mv.stop);
  fx.impact(x, y, z, Math.sin(away), Math.cos(away), mv.heavy, a?.weapon || 'none');
  fx.shake(mv.heavy ? .32 : .14); sfx(mv.heavy ? 'hitHeavy' : 'hit', { x, z });
  emit('hit', { attacker: a, target: b, dmg, heavy: mv.heavy, x, y, z });
  if (dead) { kill(b, a); return true; }
  b.onHurt?.(dmg, a, mv);
  if (b.poiseMax) {
    b.poise = (b.poise ?? b.poiseMax) - mv.poise;
    if (b.poise <= 0) { b.poise = b.poiseMax; b.guarding = false; timed(b, mv.heavy || b.bigStagger ? 'stagger' : 'hit', mv.heavy || b.bigStagger ? (b.stagTime || 1.0) : .42); }
  }
  return true;
}
export function kill(b, by) {
  if (b.dead) return;
  b.hp = 0; b.dead = true; b.act = null; b.pose = 'death'; b.p = 0; b.deadT = 0; b.guarding = false;
  sfx('die', { x: b.x, z: b.z }); emit('enemyDied', { enemy: b, by }); b.onDeath?.(by);
}

// ---- shocks (delayed ground blows) and projectiles
const shocks = [], shots = [];
export const projectiles = shots;                                   // fx/models may draw {kind,x,y,z}
/** Ground blow: warns for `secs`, then hits everything of the other side within r. */
export function shock(from, x, z, r, secs, dmg, o = {}) { fx.telegraph(x, z, r, secs); shocks.push({ from, x, z, r, t: secs, mv: { dmg, poise: 40, heavy: o.heavy ?? true, stop: .1 }, o }); }
export function shoot(from, kind, x, y, z, vx, vy, vz, o) { const s = { from, kind, x, y, z, vx, vy, vz, g: 0, r: .35, life: 4, ...o }; shots.push(s); return s; }
export function clearHazards() { shocks.length = shots.length = 0; }

export function locomote(a, vx, vz, dt, runAt = 3) {                // walk/run/idle from real velocity, so feet do not slide
  const s = Math.hypot(vx, vz); a.x += vx * dt; a.z += vz * dt;
  if (s < .15) { a.pose = a.guarding ? 'guard' : 'idle'; a.p = (G.t * .3 + (a.seed || 0)) % 1; return; }
  const run = s > runAt; a.stride = (a.stride + s * dt / (run ? 3 : 1.6)) % 1; a.mdir = angDiff(a.yaw, Math.atan2(vx, vz));
  a.pose = a.guarding ? 'guard' : run ? 'run' : 'walk'; a.p = a.stride;
}
export function settle(a, dt) {                                     // knockback, ground, walls, flash
  a.x += a.kx * dt; a.z += a.kz * dt; const k = Math.exp(-9 * dt); a.kx *= k; a.kz *= k;
  a.flash = Math.max(0, a.flash - dt * 7);
  if (!a.noCollide) collide(a, a.r); a.y = heightAt(a.x, a.z);
}

export function init() {}
export function update(dt) {
  const p = G.player;
  for (let i = shocks.length - 1; i >= 0; i--) {
    const s = shocks[i]; if ((s.t -= dt) > 0) continue; shocks.splice(i, 1);
    fx.ring(s.x, s.z, s.r); fx.shake(clamp(.7 - dist(p, s) * .025)); sfx('slam', { x: s.x, z: s.z });
    if (!p.dead && dist(p, s) < s.r + p.r) strike({ x: s.x, z: s.z, kind: s.from?.kind, src: s.from }, p, s.mv, s.mv.dmg);
    s.o.done?.();
  }
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.life -= dt; s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    const near = !p.dead && Math.hypot(s.x - p.x, s.z - p.z) < s.r + p.r && Math.abs(s.y - p.y - 1) < 1.2;
    if (near && !s.passed) { if (strike(s.from ? { ...s.from, x: s.x - s.vx, z: s.z - s.vz, src: s.from } : null, p, s.mv, s.mv.dmg)) s.life = 0; else s.passed = true; }
    if (s.y < heightAt(s.x, s.z)) s.life = 0;
    if (s.life <= 0) { shots.splice(i, 1); }
  }
  // bodies do not overlap: the lighter one gives way
  const all = G.enemies;
  for (let i = 0; i < all.length; i++) {
    const a = all[i]; if (a.dead || a.noCollide) continue;
    if (!p.dead && p.act?.name !== 'roll') part(p, a, a.mass > 2 ? 1 : .5);
    for (let j = i + 1; j < all.length; j++) if (!all[j].dead && !all[j].noCollide) part(a, all[j], .5);
  }
}
function part(a, b, k) {
  const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz) || .01, m = a.r + b.r; if (d >= m) return;
  const q = (m - d) / d; a.x += dx * q * k; a.z += dz * q * k; b.x -= dx * q * (1 - k); b.z -= dz * q * (1 - k);
}
