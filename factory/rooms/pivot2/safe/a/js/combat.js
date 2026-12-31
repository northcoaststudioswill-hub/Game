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
import { G, on, emit, clamp, dist, angDiff, yawTo, together, aboard } from './state.js';
import { collide, heightAt } from './world.js';
import { act } from './links.js';
import { input } from './input.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

// w wind-up, s strike, r recovery (seconds); reach metres, arc half-angle radians, lunge metres, stop = hit-stop seconds
const M = (w, s, r, cost, dmg, poise, reach, arc, lunge, stop) => ({ w, s, r, cost, dmg, poise, reach, arc, lunge, stop, heavy: stop >= .085 });
export const MOVES = {
  none:    { light1: M(.15, .09, .24, 9, 8, 7, 1.6, .95, .5, .04), light2: M(.14, .09, .24, 9, 8, 7, 1.6, .95, .5, .04), light3: M(.2, .1, .3, 12, 13, 14, 1.7, .9, .7, .06), heavy: M(.4, .11, .4, 22, 22, 26, 1.8, .8, 1.1, .085) },
  rock:    { light1: M(.17, .10, .22, 11, 13, 9, 1.75, .95, .5, .05), light2: M(.15, .10, .22, 11, 13, 9, 1.75, .95, .5, .05), light3: M(.22, .11, .30, 13, 18, 14, 1.8, .9, .7, .065), heavy: M(.46, .12, .40, 26, 34, 28, 1.95, .8, 1.2, .09) },
  hatchet: { light1: M(.18, .10, .24, 13, 21, 11, 2.0, 1.1, .6, .055), light2: M(.16, .10, .24, 13, 21, 11, 2.0, 1.1, .6, .055), light3: M(.24, .12, .34, 16, 30, 17, 2.1, .95, .9, .07), heavy: M(.46, .12, .42, 28, 48, 34, 2.2, .85, 1.4, .10) },
  pick:    { light1: M(.22, .10, .27, 15, 24, 14, 2.0, .9, .6, .06), light2: M(.20, .10, .27, 15, 24, 14, 2.0, .9, .6, .06), light3: M(.28, .12, .36, 18, 34, 20, 2.1, .85, .9, .075), heavy: M(.52, .12, .46, 32, 56, 42, 2.2, .7, 1.4, .10) },
  spear:   { light1: M(.20, .10, .27, 14, 23, 10, 3.1, .42, .8, .05), light2: M(.17, .10, .27, 14, 23, 10, 3.1, .42, .8, .05), light3: M(.26, .12, .36, 18, 32, 16, 3.0, 1.1, .7, .07), heavy: M(.46, .12, .42, 30, 52, 30, 3.5, .38, 2.2, .10) },
  butt:    { light1: M(.16, .10, .34, 14, 16, 26, 1.8, .9, .8, .06), light2: M(.16, .10, .34, 14, 16, 26, 1.8, .9, .8, .06), light3: M(.2, .10, .42, 18, 22, 40, 1.8, .9, 1.0, .09), heavy: M(.2, .10, .42, 18, 22, 40, 1.8, .9, 1.0, .09) },
  cutter: { light1: M(.15, .10, .27, 16, 21, 12, 2.1, 1.35, 1.0, .055), light2: M(.13, .10, .27, 16, 21, 12, 2.1, 1.35, .9, .055), light3: M(.22, .12, .38, 20, 31, 18, 2.2, .9, 1.3, .075), heavy: M(.42, .12, .44, 32, 52, 34, 2.4, .8, 1.7, .10) },
  maul:   { light1: M(.30, .13, .38, 24, 36, 26, 2.3, 1.4, 1.0, .08), light2: M(.28, .13, .40, 24, 36, 26, 2.3, 1.4, 1.0, .08), light3: M(.38, .14, .48, 28, 50, 36, 2.4, .9, 1.2, .10), heavy: M(.64, .14, .58, 40, 84, 60, 2.6, .9, 1.6, .13) },
  pike:   { light1: M(.22, .10, .30, 18, 25, 12, 3.3, .42, 1.0, .055), light2: M(.18, .10, .30, 18, 25, 12, 3.3, .42, 1.0, .055), light3: M(.28, .12, .40, 22, 35, 18, 3.2, 1.2, .8, .075), heavy: M(.48, .12, .46, 34, 58, 32, 3.7, .38, 2.6, .10) },
};
// ammo item, magazine, seconds between shots, reload seconds, damage per pellet, pellets, spread (radians), range, full damage up to, kick
export const GUNS = {
  pipegun: { ammo: 'shell', mag: 1, gap: .35, reload: 1.35, dmg: 9.5, pellets: 8, spread: .1, aim: .06, range: 24, fall: 7, kick: .085, stop: .07, sfx: 'pipegun' },
  rifle:   { ammo: 'slug', mag: 6, gap: .36, reload: 2.0, dmg: 40, pellets: 1, spread: .035, aim: .003, range: 110, fall: 60, kick: .04, stop: .05, sfx: 'rifle' },
};
export const isGun = (w) => !!GUNS[w];
export const moveset = (w) => MOVES[w] || (isGun(w) ? MOVES.butt : MOVES.none);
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
  if (c.phase === 0 && c.tracking && c.t < c.w * .8) { const tg = a.foe || a.target || G.player; a.yaw += clamp(angDiff(a.yaw, yawTo(a, tg)), -c.tracking * dt, c.tracking * dt); }
  if (c.phase === 0 && a.kind !== 'player' && mv.heavy && !c.cue && c.t > c.w - .26) { c.cue = true; a.flash = Math.max(a.flash, .32); sfx('tick', { x: a.x, z: a.z, pitch: .8, gain: 1.6 }); }   // last call to roll
  let struck = c.phase === 1;
  while (c.phase < 3 && c.t >= dur[c.phase]) {
    c.t -= dur[c.phase]; c.phase++;
    if (c.phase === 1) { struck = true; if (nearPlayer(a)) sfx(mv.sfx || (mv.heavy ? 'swingHeavy' : 'swing'), { x: a.x, z: a.z, tool: a.weapon }); c.onStrike?.(c); if (a.act !== c) return; }
  }
  if (struck) {
    if (mv.lunge) { const room = a.target || c.soft || c.near ? Math.max(0, dist(a, a.target || c.soft || c.near) - ((a.target || c.soft || c.near).r || .4) - a.r - .35) : 9, v = Math.min(mv.lunge / mv.s, room / Math.max(dt, .001)); a.x += Math.sin(a.yaw) * v * dt; a.z += Math.cos(a.yaw) * v * dt; }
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
export const everyone = () => [G.player, ...G.enemies];
export const hostile = (a, b) => !!b && a !== b && !b.dead && !b.passive && (a.z === undefined || together(a, b)) && (a.team === undefined || a.team !== b.team);
export const nearPlayer = (a, r = 45) => a === G.player || dist(a, G.player) < r;
const mine = (a, b) => a === G.player || b === G.player;               // only what involves you may stop time or shake the camera

function sweep(a, c) {
  const mv = c.mv; let met = false;
  for (const e of everyone()) {
    if (!hostile(a, e)) continue; if (c.hit.has(e)) { met = true; continue; }
    let part = null;
    if (e.parts) { let best = 99; for (const q of e.parts) { if (q.off) continue; const d = Math.hypot(q.x - a.x, q.z - a.z) - q.r; if (inArc(a, q.x, q.z, q.r, mv.reach, mv.arc) && d < best) { best = d; part = q; } } if (!part) continue; }
    else if (!inArc(a, e.x, e.z, e.r, mv.reach, mv.arc) || Math.abs((e.y || 0) - (a.y || 0)) > 2.2) continue;
    c.hit.add(e); met = true; strike(a, e, mv, mv.dmg * c.dmg, part);
  }
  if (met || c.worked || !a.weapon || a.noWork) return;   // a swing that finds nobody works on the world instead
  const n = c.near || nearestNode(a, mv.reach + .35, mv.arc + .25); if (n && n.hp > 0 && dist(a, n) - n.r < mv.reach + .5) { c.worked = true; return work(a, n, mv); }
  const q = nearestPiece(a); if (q) { c.worked = true; chopPiece(a, q, mv); }
}

// ---- working the world: trunks, ore, barrels, doors
export function nearestNode(a, reach, arc) { let b = null, bs = 9; for (const n of act.nodesNear(a.x, a.z, reach + 2.5)) { if (n.hp <= 0) continue; const d = dist(a, n) - n.r; if (d > reach || !(d < .3 || inArc(a, n.x, n.z, n.r, reach, arc))) continue; const s = d + Math.abs(angDiff(a.yaw, yawTo(a, n))); if (s < bs) { bs = s; b = n; } } return b; }
function nearestPiece(a) { const f = Math.sin(a.yaw), g = Math.cos(a.yaw), y = (a.y || 0) + 1.2, h = act.pieceHit(a.x - f * .2, y, a.z - g * .2, a.x + f * 2.1, y, a.z + g * 2.1); return h ? h.piece || h : null; }

/** The sweet spot: a bright seam on the side of the node that faces you. Put the middle of the screen on it when the blow lands. */
export const focus = { node: null, near: false, streak: 0, on: false };
function seam(n, from, jump = 0) {
  const base = yawTo(n, from), old = n.sweet ? n.sweet.a : base, off = jump ? angDiff(base, old) + (angDiff(base, old) > .4 ? -1 : 1) * (.35 + Math.random() * .3) : Math.random() * .7;
  const tall = n.kind === 'trunk', h = Math.min(n.h || 1.2, 1.7), lo = tall ? .75 : .3 * h, hi = tall ? 1.65 : .8 * h, a = base + clamp(off, -.1, .85), y = jump ? clamp(n.sweet.dy + (Math.random() < .5 ? -1 : 1) * (.18 + Math.random() * .22), lo, hi) : lo + Math.random() * (hi - lo);
  n.sweet = { a, dy: y, x: n.x + Math.sin(a) * n.r, y: (n.y || 0) + y, z: n.z + Math.cos(a) * n.r, born: G.t };
}
const ray = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 1 };
export function aimRay() { const e = G.camera.matrixWorld.elements; ray.x = e[12]; ray.y = e[13]; ray.z = e[14]; ray.dx = -e[8]; ray.dy = -e[9]; ray.dz = -e[10]; return ray; }
function onSeam(n) {
  if (!n.sweet) return false; const r = aimRay(), px = n.sweet.x - r.x, py = n.sweet.y - r.y, pz = n.sweet.z - r.z, k = px * r.dx + py * r.dy + pz * r.dz;
  return k > 0 && Math.hypot(px - r.dx * k, py - r.dy * k, pz - r.dz * k) < (G.touch ? .36 : input.device === 'pad' ? .32 : .25);
}
const shaken = new Set();
const STUFF = { trunk: 'chop', fibre: 'rustle', ore: 'mine', scrapore: 'mine', barrel: 'clank' };
function work(a, n, mv) {
  const me = a === G.player, sweet = me ? onSeam(n) : Math.random() < (a.skill ?? .4), dir = yawTo(a, n), s = sweet && n.sweet; if (me) focus.streak = sweet ? focus.streak + 1 : 0;
  const streak = me ? focus.streak : sweet ? 1 : 0, x = s ? s.x : n.x - Math.sin(dir) * n.r, z = s ? s.z : n.z - Math.cos(dir) * n.r, y = s ? s.y : (n.y || 0) + (n.kind === 'trunk' ? 1.15 : .55);
  const res = act.gather(a, n, { dmg: mv.dmg * (sweet ? 1.6 : 1), tool: a.weapon, sweet, streak }), done = n.hp <= 0;
  shaken.add(n); n.hitT = 1; n.hitX = Math.sin(dir); n.hitZ = Math.cos(dir); n.hitK = sweet ? 1.5 : 1; if (done && n.kind === 'trunk') n.fallYaw = dir;
  if (nearPlayer(a, 40)) {
    fx.chips?.(n.kind, x, y, z, -Math.sin(dir), -Math.cos(dir), sweet, streak); sfx(STUFF[n.kind] || 'chop', { x, z, gain: sweet ? 1.15 : .9 }); if (sweet && me) sfx('sweet', { x, z, pitch: Math.pow(1.0595, [0, 0, 2, 4, 7, 9, 12, 14, 16][Math.min(streak, 8)]) });
    if (done) sfx(n.kind === 'trunk' ? 'timber' : n.kind === 'fibre' ? 'rustle' : n.kind === 'barrel' ? 'break' : 'crumble', { x, z });
  }
  if (me) { hooks.stop(done ? .13 : sweet ? .085 : mv.stop); fx.shake(done ? .5 : sweet ? .26 : .13); hooks.kick?.(sweet ? .014 : .007); emit('worked', { node: n, sweet, streak, done, res }); }
  if (done) { n.sweet = null; if (me) focus.streak = 0; } else if (me && sweet) seam(n, a, 1);
}
function chopPiece(a, q, mv) {
  const x = a.x + Math.sin(a.yaw) * 1.1, z = a.z + Math.cos(a.yaw) * 1.1, y = (a.y || 0) + 1.2; act.damagePiece(a, q, mv.dmg, a.weapon);
  if (nearPlayer(a, 60)) { fx.chips?.('metal', x, y, z, -Math.sin(a.yaw), -Math.cos(a.yaw), false, 0); sfx('bang', { x, z }); }
  if (a === G.player) { hooks.stop(.05); fx.shake(.2); }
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
  if (b.kind === 'player') { const r = hooks.hurtPlayer(dmg, a, { heavy: mv.heavy, poise: mv.poise, away, x, y, z }); if (r !== false) shove(a?.src || a, b, mv, away); return r; }

  b.aggro?.(a?.src || a);
  const near = nearPlayer(b), you = mine(a?.src || a, b);
  if (b.guarding && !b.act && !mv.heavy && Math.abs(angDiff(b.yaw, away + Math.PI)) < 1.0) {      // shield: lights bounce
    b.hp = Math.max(1, b.hp - dmg * .1); if (you) hooks.stop(.06); fx.impact(x, y, z, -Math.sin(away), -Math.cos(away), false, 'none');
    if (near) sfx('block', { x, z }); if (you) fx.shake(.12); if (a.act) { a.act.phase = 2; a.act.t = 0; } a.kx = -Math.sin(away) * 4; a.kz = -Math.cos(away) * 4;
    emit('hit', { attacker: a, target: b, dmg: 0, heavy: false, blocked: true, x, y, z }); return true;
  }
  dmg = Math.round(dmg * (part ? part.mul : 1) * (b.tough || 1) * (b.act?.name === 'stagger' ? 1.3 : 1));
  b.hp -= dmg; b.flash = b.big ? .25 : mv.heavy ? .75 : .55; b.lastHit = G.t; b.lastBy = a?.src || a;
  if (part) { part.hp -= dmg / part.mul; b.onPart?.(part, a); }
  const k = (mv.heavy ? 5.5 : 2.6) * (b.mass ? 1 / b.mass : 1); b.kx = Math.sin(away) * k; b.kz = Math.cos(away) * k;
  const dead = b.hp <= 0; if (!dead) shove(a?.src || a, b, mv, away);
  if (you) hooks.stop(dead ? T.killStop : mv.stop);
  if (near) fx.impact(x, y, z, Math.sin(away), Math.cos(away), mv.heavy, a?.weapon || 'none');
  if (you) fx.shake(mv.heavy ? .32 : .14); if (near) sfx(mv.heavy ? 'hitHeavy' : 'hit', { x, z });
  emit('hit', { attacker: a, target: b, dmg, heavy: mv.heavy, x, y, z });
  if (dead) { kill(b, a); return true; }
  b.onHurt?.(dmg, a, mv);
  if (b.poiseMax) {
    b.poise = (b.poise ?? b.poiseMax) - mv.poise;
    if (b.poise <= 0) { b.poise = b.poiseMax; b.guarding = false; timed(b, mv.heavy || b.bigStagger ? 'stagger' : 'hit', mv.heavy || b.bigStagger ? (b.stagTime || 1.0) : .42); }
  }
  return true;
}
/** A heavy blow beside the rail puts you over it. */
export const RAIL = 2.1;
function shove(a, b, mv, away) {
  if (!mv.heavy || b.big || b.boss || b.dead || !aboard(b) || b.y > 4.6 || b.z < 1 || b.z > 65 || Math.abs(b.x) < 14 - RAIL || Math.sin(away) * Math.sign(b.x) < .35) return false;
  const s = Math.sign(b.x); b.x = s * 16.2; b._cx = b._cz = undefined; b.y = Math.max(b.y, 2) + .9; b.vy = 1.5; b.kx = s * 5; b.act = null; timed(b, 'stagger', .9); emit('shoved', { actor: b, by: a }); return true;
}
export function kill(b, by) {
  if (b.dead) return;
  if (b === G.player) return hooks.hurtPlayer(9999, by, {});
  b.hp = 0; b.dead = true; b.act = null; b.pose = 'death'; b.p = 0; b.deadT = 0; b.guarding = false;
  if (nearPlayer(b)) sfx('die', { x: b.x, z: b.z }); emit('enemyDied', { enemy: b, by }); b.onDeath?.(by);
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
  if (!a.noCollide) collide(a, a.r);
  const g = heightAt(a.x, a.z); if (a.y > g + .35) { a.vy = (a.vy || 0) - 20 * dt; a.y = Math.max(g, a.y + a.vy * dt); if (a.y <= g) { if (a.vy < -11 && !a.dead) hooks.land?.(a, -a.vy); a.vy = 0; } } else { a.vy = 0; a.y += (g - a.y) * Math.min(1, dt * 18); if (Math.abs(g - a.y) < .01 || g - a.y > 1.5) a.y = g; }
}

function stepFocus() {                                                 // which node are you working, and is the dot on its seam?
  const p = G.player; let n = null; focus.on = false;
  if (p && !p.dead && !p.target && !isGun(p.weapon) && !G.building) { const r = aimRay(), y = Math.atan2(r.dx, r.dz); let bs = 9; for (const q of act.nodesNear(p.x, p.z, 4.5)) { if (q.hp <= 0) continue; const d = dist(p, q) - q.r, turn = Math.abs(angDiff(y, yawTo(p, q))), s = d + turn * 1.2; if (turn > (d < .5 ? 1.5 : .9)) continue; if (d < 2.6 && s < bs) { bs = s; n = q; } } }
  if (n !== focus.node) { focus.node = n; focus.streak = 0; }
  if (n) { if (!n.sweet || Math.abs(angDiff(yawTo(n, p), n.sweet.a)) > 1.1) seam(n, p); focus.near = dist(p, n) - n.r < 1.9; focus.on = focus.near && onSeam(n); if (focus.near) fx.seam?.(n, focus.on, true); }   // drawn only where a swing is certain to land (test/holm.test.mjs)
}

export function init() {                                               // a breaching charge hurts whoever stands by it, its owner too
  on('blast', ({ x, y, z, r, dmg, by }) => { fx.blast?.(x, z, r); for (const e of everyone()) { if (!e || e.dead) continue; const d = dist(e, { x, z }); if (d < r + 1) strike({ x, z, kind: 'blast', src: by, weapon: 'none' }, e, { heavy: true, poise: 80, stop: .1 }, dmg * (1 - d / (r + 1.5))); } if (dist(G.player, { x, z }) < 40) fx.shake(1 - dist(G.player, { x, z }) / 45); });
}
export function update(dt) {
  const p = G.player; stepFocus(); for (const n of shaken) if ((n.hitT = Math.max(0, n.hitT - dt * 3.2)) === 0) shaken.delete(n);
  for (let i = shocks.length - 1; i >= 0; i--) {
    const s = shocks[i]; if ((s.t -= dt) > 0) continue; shocks.splice(i, 1);
    fx.ring(s.x, s.z, s.r); fx.shake(clamp(.7 - dist(p, s) * .025)); sfx('slam', { x: s.x, z: s.z });
    for (const e of everyone()) if (hostile(s.from || {}, e) && dist(e, s) < s.r + e.r) strike({ x: s.x, z: s.z, kind: s.from?.kind, src: s.from }, e, s.mv, s.mv.dmg);
    s.o.done?.();
  }
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.life -= dt; s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    if (!s.passed) for (const e of everyone()) { if (!hostile(s.from || {}, e) || Math.hypot(s.x - e.x, s.z - e.z) > s.r + e.r || Math.abs(s.y - (e.y || 0) - 1) > 1.2) continue; if (strike({ ...(s.from || {}), x: s.x - s.vx, z: s.z - s.vz, src: s.from }, e, s.mv, s.mv.dmg)) s.life = 0; else s.passed = true; break; }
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
