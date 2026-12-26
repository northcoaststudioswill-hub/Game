// bosses.js (voss): the Ferryman (a dock crane still unloading a ship that is gone) and the First Home (the first settler's suit).
import { G, POI, emit, on, now, angDiff, clamp, dist, yawTo } from './state.js';
import { MOVES, makeActor, timed, stepAct, attack, locomote, settle, shock, shoot, strike, clearHazards } from './combat.js';
import { huskInit, huskReact, huskAttack } from './enemies.js';
import { heightAt } from './world.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

const DAY = 24 * 3600e3, rnd = (a, b) => a + Math.random() * (b - a);
export const FERRY = {                        // every number of the crane
  hp: 760, turn: .75, walk: 2.3, legs: 84, legMul: 1, bodyShare: .35, cabMul: 1.7, down: 5.6, cool: [.7, 1.4],
  sweep: { w: 1.15, s: .5, r: 1.0, dmg: 28, r0: 7.6, r1: 15.2, poise: 40, stop: .1, heavy: true },
  drop:  { w: 1.0, s: .22, r: 1.25, dmg: 38, at: 11.6, rad: 3.4, stop: .1, heavy: true },
  stomp: { w: .95, s: .22, r: .9, dmg: 24, rad: 3.6, stop: .1, heavy: true },
  toss:  { w: 1.1, s: .2, r: 1.5, dmg: 34, rad: 3.6, fly: 1.15, stop: .1, heavy: true },
};
const LEG = [32, 90, 148, 212, 270, 328].map((d) => d * Math.PI / 180), FOOT = 6.6;
const HOME = { hp: 780, walk: 1.5, run: 3.9, turn: 3.6, cool: [.7, 1.5],
  light1: { w: .6, s: .16, r: .22, dmg: 21, poise: 30, reach: 3.2, arc: 1.4, lunge: 1.8, stop: .08, heavy: false },
  light2: { w: .5, s: .16, r: .7, dmg: 21, poise: 30, reach: 3.2, arc: 1.4, lunge: 1.6, stop: .08, heavy: false },
  heavy:  { w: 1.05, s: .18, r: 1.15, dmg: 38, poise: 40, reach: 3.0, arc: .7, lunge: 3.2, stop: .12, heavy: true },
  ember:  { w: .85, s: .15, r: .9, dmg: 24, poise: 30, reach: 0, arc: 0, lunge: 0, stop: .08, heavy: false, sfx: 'spit' } };

let ferry = null, home = null, killing = null;
const dead = (id) => now() - (G.flags[id + 'At'] || 0) < DAY;                // each boss is back a day after you beat it

function makeFerry() {
  const y = POI.yard;
  ferry = makeActor({ id: 'ferryman', kind: 'ferryman', name: 'The Ferryman', boss: true, big: true, x: y.x, z: y.z, hx: y.x, hz: y.z, yaw: yawTo(y, { x: 40, z: 104 }), hp: FERRY.hp, maxHp: FERRY.hp, r: .1, mass: 50, noCollide: true, state: 'loiter',
    legs: LEG.map(() => FERRY.legs), phase: 1, cool: 1, blood: 0x9fc4c8, scrap: 90, last: '' });
  ferry.parts = [...LEG.map((g, i) => ({ leg: i, g, hp: FERRY.legs, r: .95, mul: FERRY.bodyShare, x: 0, z: 0, y: 1.2 })), { cab: true, off: true, hp: 1e9, r: 2.7, mul: FERRY.cabMul, x: 0, z: 0, y: 1.6 }];
  ferry.aggro = () => { if (ferry.state === 'loiter') engage(ferry); };
  ferry.onPart = (q) => {
    if (q.leg === undefined || ferry.dead) return;
    ferry.legs[q.leg] = Math.max(0, q.hp);
    if (q.hp <= 0 && !q.off) {
      q.off = true; sfx('legBreak', { x: q.x, z: q.z }); fx.burst(q.x, 2, q.z, { n: 50, color: 0xffd9a0, speed: 9, size: .09, life: .8 }); fx.shake(.6);
      if (ferry.parts.filter((v) => v.leg !== undefined && v.off).length >= 2) topple();
    }
  };
  ferry.onDeath = () => fell(ferry, 'ferryman'); place(); G.enemies.push(ferry);
}
function place() { const s = Math.sin(ferry.yaw), c = Math.cos(ferry.yaw); for (const q of ferry.parts) { if (q.cab) { q.x = ferry.x + s * 1.6; q.z = ferry.z + c * 1.6; } else { const a = ferry.yaw + q.g; q.x = ferry.x + Math.sin(a) * FOOT; q.z = ferry.z + Math.cos(a) * FOOT; } } }
function topple() {
  ferry.boxGone = false; const cab = ferry.parts[6]; ferry.act = null; sfx('topple', { x: ferry.x, z: ferry.z });
  timed(ferry, 'topple', FERRY.down, { step: (c) => { if (!c.hit && c.t > .45) { c.hit = true; cab.off = false; fx.ring(ferry.x, ferry.z, 8); fx.shake(.9); sfx('slam', { x: ferry.x, z: ferry.z }); emit('bossOpen', { boss: ferry }); } },
    end: () => { cab.off = true; sfx('servo', { x: ferry.x, z: ferry.z }); for (const q of ferry.parts) if (q.leg !== undefined) { if (q.off) q.hp = FERRY.legs * .8; q.off = false; ferry.legs[q.leg] = q.hp; }
      timed(ferry, 'rise', 1.6, { end: () => { shock(ferry, ferry.x, ferry.z, 5.5, .7, 24); ferry.cool = 1.4; } }); } });
}
function engage(b) { if (b.state === 'fight') return; b.state = 'fight'; b.cool = 1.4; G.boss = b; sfx(b === ferry ? 'horn' : 'huskWake', { gain: 1.2 }); emit('bossStart', { boss: b }); }
function fell(b, id) { G.flags[id + 'At'] = now(); G.boss = null; clearHazards(); sfx('bossDown'); fx.shake(1); G.hitstop = .35; emit('bossDied', { id }); }
export function resetBosses() {                                             // on every player wake
  clearHazards(); killing = null; G.boss = null;
  for (const b of [ferry, home]) { const i = G.enemies.indexOf(b); if (i >= 0) G.enemies.splice(i, 1); }
  ferry = home = null; if (!dead('ferryman')) makeFerry(); if (!dead('firsthome')) makeHome();
}
export function init() { on('wake', resetBosses); }

/** Onboarding: the horn sounds, the crane throws a container, and it lands on you wherever you run. Returns seconds until impact. */
export function executePlayer() {
  if (!ferry) makeFerry();
  const IMPACT = 2.7; ferry.state = 'cine'; ferry.act = null; sfx('horn', { gain: 1.4 });
  killing = { t: IMPACT, from: 1.45, thrown: false };
  attack(ferry, 'toss', { ...FERRY.toss, w: IMPACT - killing.from, r: 2.2, reach: 0, lunge: 0 }, { track: 3 }); return IMPACT;
}
function runKill(dt) {
  const k = killing, p = G.player; k.t -= dt;
  if (!k.thrown && k.t <= k.from) { k.thrown = true; ferry.boxGone = true; sfx('launch', { x: ferry.x, z: ferry.z }); fx.telegraph(p.x, p.z, 3.4, k.from); k.box = throwBox(p.x, p.z, k.from); }
  if (k.box) { const l = Math.max(.02, k.t); k.box.vx = (p.x - k.box.x) / l; k.box.vz = (p.z - k.box.z) / l; }
  if (k.t <= 0) { killing = null; G.flags.craneMet = true; p.invuln = false; p.act = null; fx.ring(p.x, p.z, 5); fx.shake(1); sfx('slam', { gain: 1.4 }); if (k.box) k.box.life = 0; strike({ ...ferry, src: ferry }, p, { heavy: true, poise: 99, stop: .2 }, 9999); ferry.state = 'loiter'; ferry.boxGone = false; }
}
function throwBox(tx, tz, t) {
  const x = ferry.x + Math.sin(ferry.yaw) * 9, z = ferry.z + Math.cos(ferry.yaw) * 9, y = ferry.y + 7, g = 14;
  const s = shoot(ferry, 'container', x, y, z, (tx - x) / t, (heightAt(tx, tz) + 1.2 - y) / t + g * t / 2, (tz - z) / t, { g, life: t, passed: true, color: 0xb98a5a }); return s;
}

function craneAttack(e, d, p) {
  const far = angDiff(e.yaw, yawTo(e, p)), list = [];
  if (d < 8.5) list.push(['stomp', 4]); else if (d < 15) list.push(['sweep', 3], ['drop', Math.abs(far) < .35 ? 3 : 0]); if (d > 12) list.push(['toss', 3]);
  for (const it of list) if (it[0] === e.last) it[1] *= .4;
  let r = Math.random() * list.reduce((s, i) => s + i[1], 0), n = list[0][0]; for (const it of list) if ((r -= it[1]) <= 0) { n = it[0]; break; }
  e.last = n; crane(e, n, e.phase === 2 ? .82 : 1);
}
export function crane(e, n, speed, again = true) {
  const mv = FERRY[n], p = G.player, w = mv.w * speed; sfx('servo', { x: e.x, z: e.z, pitch: n === 'stomp' ? .7 : 1 });
  const fwd = (r) => [e.x + Math.sin(e.yaw) * r, e.z + Math.cos(e.yaw) * r];
  if (n === 'stomp') { const under = dist(e, p) < 4.2; if (under) shock(e, e.x, e.z, 4.6, w + .2, mv.dmg); else for (const i of [0, 5]) shock(e, e.parts[i].x, e.parts[i].z, mv.rad, w + .2, mv.dmg); }
  attack(e, n, { ...mv, reach: 0, lunge: 0 }, { w, track: n === 'stomp' ? 0 : n === 'sweep' ? .5 : .9, onStrike: () => {
    if (n === 'drop') { const [x, z] = fwd(mv.at); shock(e, x, z, mv.rad, .16, mv.dmg); if (e.phase === 2) shock(e, x, z, mv.rad * 2, .75, 22, { heavy: false }); }
    if (n === 'toss') {
      sfx('launch', { x: e.x, z: e.z }); e.boxGone = true; const t = mv.fly, lead = .45, tx = p.x + (p.vx || 0) * lead, tz = p.z + (p.vz || 0) * lead;
      throwBox(tx, tz, t); shock(e, tx, tz, mv.rad, t, mv.dmg); e.boxBack = 2.2;
    }
  } });
  if (n === 'drop') { const [x, z] = fwd(mv.at); e.act.warn = [x, z]; }
  if (e.phase === 2 && again && (n === 'sweep' || n === 'drop') && Math.random() < .55) { e.act.mv = { ...e.act.mv, r: .25 }; e.act.then = n === 'sweep' ? 'drop' : 'sweep'; }
}
function updateFerry(e, dt) {
  const p = G.player, d = dist(e, p); if (e.boxBack > 0 && (e.boxBack -= dt) <= 0) e.boxGone = false;
  if (e.dead) { e.deadT += dt; e.p = clamp(e.deadT / 2); e.flash = Math.max(0, e.flash - dt * 7); if (e.deadT > 45) drop(e); return; }
  if (killing) runKill(dt);
  const absent = p.dead || G.mode !== 'play';
  if (e.state === 'fight' && (absent || dist(p, POI.yard) > 46)) { e.state = 'loiter'; G.boss = null; if (!absent) { e.hp = e.maxHp; e.phase = 1; emit('bossLeft', { boss: e }); } }
  if (e.state === 'loiter' && !absent && dist(p, POI.yard) < 25.5 && G.flags.craneMet) engage(e);
  if (e.phase === 1 && e.hp < e.maxHp * .5 && !e.act) { e.phase = 2; sfx('horn', { pitch: .75 }); emit('bossPhase', { boss: e, phase: 2 }); shock(e, e.x, e.z, 6.5, 1.0, 26); timed(e, 'stomp', 1.3); }
  const c = e.act;
  if (c) {
    stepAct(e, dt);
    if (c.name === 'sweep' && c.phase === 1 && !p.dead) {                    // the container travels an arc; only where it is does it hurt
      const k = clamp(c.t / c.mv.s), ang = e.yaw + (-72 + 150 * k * k) * Math.PI / 180, a = yawTo(e, p);
      if (d > FERRY.sweep.r0 && d < FERRY.sweep.r1 && Math.abs(angDiff(ang, a)) < .34 && !c.hit.has(p)) { c.hit.add(p); if (!strike(e, p, c.mv, c.mv.dmg)) c.hit.add(p); }
      if (Math.random() < dt * 40) fx.burst(e.x + Math.sin(ang) * 12, e.y + .3, e.z + Math.cos(ang) * 12, { n: 4, color: 0xd8cfbd, speed: 4, size: .14, life: .6 });
    }
    if (!e.act && c.type === 'atk') { if (c.then && !absent) crane(e, c.then, .7, false); else e.cool = rnd(...FERRY.cool) * (e.phase === 2 ? .6 : 1); }
  } else if (e.state === 'fight') {
    const a = yawTo(e, p), off = angDiff(e.yaw, a); e.yaw += clamp(off, -FERRY.turn * dt, FERRY.turn * dt); e.cool -= dt;
    const f = d > 13 ? FERRY.walk : d < 6 ? -FERRY.walk * .6 : 0; locomote(e, Math.sin(a) * f, Math.cos(a) * f, dt, 99);
    if (Math.floor(e.stride * 2) !== e.foot) { e.foot = Math.floor(e.stride * 2); if (f) { sfx('craneStep', { x: e.x, z: e.z }); fx.shake(clamp(.3 - d * .01)); } }
    if (e.cool <= 0 && Math.abs(off) < 1.1) craneAttack(e, d, p);
  } else locomote(e, 0, 0, dt);
  const y = POI.yard, q = dist(e, y); if (q > y.r - 9) { e.x += (y.x - e.x) * (1 - (y.r - 9) / q); e.z += (y.z - e.z) * (1 - (y.r - 9) / q); }
  e.flash = Math.max(0, e.flash - dt * 7); e.y = heightAt(e.x, e.z); place();
  if (!p.dead) for (const s of e.parts) { if (s.off) continue; const dx = p.x - s.x, dz = p.z - s.z, l = Math.hypot(dx, dz) || .01, m = (s.cab ? 2.3 : .75) + p.r; if (l < m) { p.x = s.x + dx / l * m; p.z = s.z + dz / l * m; } }
  if (e.act?.name === 'topple' && p.target === e) { e.lockY = 1.6; } else e.lockY = 4;
}
function drop(e) { const i = G.enemies.indexOf(e); if (i >= 0) G.enemies.splice(i, 1); if (e === ferry) ferry = null; if (e === home) home = null; }

// ---- the First Home
function makeHome() {
  const a = POI.arena;
  home = makeActor({ id: 'firsthome', kind: 'firsthome', name: 'The First Home', boss: true, x: a.x, z: a.z, hx: a.x, hz: a.z, yaw: yawTo(a, POI.gate), hp: HOME.hp, maxHp: HOME.hp, r: .7, mass: 5, weapon: 'maul', poiseMax: 110, stagTime: 2.0, bigStagger: true, state: 'loiter', phase: 1, cool: 1, dir: 1, scrap: 150, seed: 0,
    K: { turn: HOME.turn, cool: HOME.cool } });
  home.aggro = () => { if (home.state === 'loiter') engage(home); };
  home.onDeath = () => fell(home, 'firsthome'); G.enemies.push(home);
}
function homeSwing(e, n, then) {
  const mv = HOME[n]; sfx('tell', { x: e.x, z: e.z, pitch: .6 });
  attack(e, n, mv, { track: HOME.turn * (n === 'heavy' ? .7 : 1), onStrike: () => {
    if (n === 'heavy') shock(e, e.x + Math.sin(e.yaw) * 4.2, e.z + Math.cos(e.yaw) * 4.2, 2.8, .2, 20);
    if (n === 'ember') { const p = G.player, a = yawTo(e, p); for (const q of [-.28, 0, .28]) { const d = dist(e, p), v = 13, t = Math.max(.4, d / v); shoot(e, 'ember', e.x + Math.sin(e.yaw), e.y + 2.1, e.z + Math.cos(e.yaw), Math.sin(a + q) * v, (p.y + .8 - e.y - 2.1) / t + 4 * t, Math.cos(a + q) * v, { g: 8, mv, color: 0xff8a2a, r: .5 }); } }
  } }); e.act.then = then;
}
function secondPhase(e) {
  const l = G.lastDead || { weapon: G.player.weapon, habits: G.player.habits, name: null };
  e.phase = 2; e.invuln = true; clearHazards(); sfx('huskWake', { gain: 1.3, pitch: .7 }); shock(e, e.x, e.z, 6, 1.1, 22);
  timed(e, 'shout', 2.3, { end: () => { e.invuln = false; e.cool = .4; e.weapon = MOVES[l.weapon] ? l.weapon : 'cutter'; e.habits = l.habits; const pm = e.poiseMax; huskInit(e); e.poiseMax = pm; e.flasks = 0; emit('bossPhase', { boss: e, phase: 2, name: l.name || null, weapon: e.weapon }); } });
}
function updateHome(e, dt) {
  const p = G.player, d = dist(e, p), absent = p.dead || G.mode !== 'play';
  if (e.dead) { e.deadT += dt; e.p = clamp(e.deadT / 1.6); settle(e, dt); if (e.deadT > 30) drop(e); return; }
  if (e.state === 'loiter') { locomote(e, 0, 0, dt); settle(e, dt); if (!absent && dist(p, POI.arena) < 17) engage(e); return; }
  if (absent || dist(p, POI.arena) > 40) { e.state = 'loiter'; e.act = null; G.boss = null; if (!absent) { e.hp = e.maxHp; e.phase = 1; e.weapon = 'maul'; e.onHurt = null; e.x = e.hx; e.z = e.hz; emit('bossLeft', { boss: e }); } return; }
  if (e.act) {
    const c = e.act; stepAct(e, dt);
    if (!e.act && c.type === 'atk') { if (typeof c.then === 'function') c.then(); else if (c.then && d < 6) homeSwing(e, c.then, c.then === 'light2' && Math.random() < .4 ? 'heavy' : null); else e.cool = rnd(...HOME.cool); }
  } else if (e.phase === 1 && e.hp < e.maxHp * .5) secondPhase(e);
  else {
    const a = yawTo(e, p); e.yaw += clamp(angDiff(e.yaw, a), -HOME.turn * 1.3 * dt, HOME.turn * 1.3 * dt); e.cool -= dt;
    if (!(e.phase === 2 && huskReact(e, dt, d, p))) {
      if (e.cool <= 0) {
        if (d > 6.5 && Math.random() < .5) homeSwing(e, 'ember'); else if (e.phase === 2) { if (d < 3.8) huskAttack(e, 1.35); }
        else if (d < 3.7) homeSwing(e, Math.random() < .62 ? 'light1' : 'heavy', null), e.act.name === 'light1' && (e.act.then = Math.random() < .7 ? 'light2' : null); else if (d < 5.5 && Math.random() < dt * 2) homeSwing(e, 'heavy');
      }
      if (!e.act) { const want = e.cool <= .3 ? 2.2 : 4.4, f = d > want + .4 ? (d > want + 2 ? HOME.run : HOME.walk * 1.4) : d < want - .8 ? -HOME.walk : 0, s = e.cool > .3 && d < 7 ? HOME.walk * e.dir : 0; locomote(e, Math.sin(a) * f + Math.cos(a) * s, Math.cos(a) * f - Math.sin(a) * s, dt); }
    }
  }
  settle(e, dt);
}
export function update(dt) {
  if (G.mode === 'menu') return;
  if (!ferry && !home && !G.bossesReady) { G.bossesReady = true; resetBosses(); }
  if (ferry) updateFerry(ferry, dt); if (home) updateHome(home, dt);
}
