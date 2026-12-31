// bosses.js (doyle): the Captain. He has had his hand on the horn since the resort closed. Eight rounds and good timing, or a hammer and better timing.
// Front plate shrugs shots off. The heat vents on his back open when he overreaches, and when he runs into something that doesn't move.
import { G, emit, on, angDiff, clamp, dist, yawTo, aboard } from './state.js';
import { makeActor, timed, stepAct, attack, locomote, settle, shock, shoot, strike, clearHazards, nearPlayer, kill } from './combat.js';
import { collide, heightAt } from './world.js';
import { roll as loot } from './economy.js';
import { act } from './links.js';
import * as staff from './staff.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

const rnd = (a, b) => a + Math.random() * (b - a);
export const BOSS = { hp: 950, walk: 1.5, run: 3.7, turn: 3.2, plate: .42, back: 1.05, open: 1.8, cool: [.75, 1.4],
  light1: { w: .68, s: .16, r: .24, dmg: 22, poise: 30, reach: 3.3, arc: 1.35, lunge: 1.8, stop: .08, heavy: false },
  light2: { w: .52, s: .16, r: .95, dmg: 22, poise: 30, reach: 3.3, arc: 1.35, lunge: 1.5, stop: .08, heavy: false },
  heavy: { w: 1.1, s: .18, r: 1.75, dmg: 40, poise: 40, reach: 3.1, arc: .7, lunge: 2.4, stop: .12, heavy: true },
  toss: { w: .95, s: .14, r: .8, dmg: 22, poise: 30, reach: 0, arc: 0, lunge: 0, stop: .08, heavy: false },
  bash: { w: 1.0, s: .04, r: .02, dmg: 0, poise: 0, reach: 0, arc: 0, lunge: 0, stop: 0, heavy: true },
  rush: { speed: 11.5, len: 15, dmg: 36, crash: 2.9, skid: 1.25 } };
let b = null, away = 0;
const AREA = () => (act.BOSS || {}).area || { x0: 36, x1: 74, z0: -148, z1: -135.6 };
const inside = (p, m = 0) => { const a = AREA(); return aboard(p) && p.x > a.x0 - m && p.x < a.x1 + m && p.z > a.z0 - m && p.z < a.z1 + m && (!b || Math.abs((p.y || 0) - b.y) < 4); };
const down = () => !G.trip.captain;   // beaten once, gone for the season

function make() {
  const s = act.BOSS; if (!s) return; b = makeActor({ id: 'captain', kind: 'firsthome', name: 'The Captain', boss: true, team: 'staff', noWork: true, x: s.x, z: s.z, hx: s.x, hz: s.z, yaw: s.yaw || 0, hp: BOSS.hp, maxHp: BOSS.hp, r: .7, mass: 5, weapon: 'maul', poiseMax: 150, stagTime: 2.2, bigStagger: true, state: 'loiter', phase: 1, cool: 1, dir: 1, seed: 0, inv: {}, size: 1.75, K: { turn: BOSS.turn, cool: BOSS.cool } });
  b.y = heightAt(b.x, b.z); b.aggro = (by) => { if (b.state === 'loiter') engage(by); else if (by && by !== b.foe && !by.dead && Math.random() < .3) b.foe = by; }; b.onDeath = fell; G.enemies.push(b);
}
function engage(by) { if (!b || b.state === 'fight') return; b.state = 'fight'; b.passive = false; b.foe = by && !by.dead ? by : G.player; b.cool = 1.2; G.boss = b; sfx('huskWake', { x: b.x, z: b.z, gain: 1.2, pitch: .7 }); emit('bossStart', { boss: b }); }
function reset() { b.state = 'loiter'; b.act = null; b.foe = null; b.hp = b.maxHp; b.phase = 1; b.exposed = 0; b.x = b.hx; b.z = b.hz; G.boss = null; clearHazards(); emit('bossLeft', { boss: b }); }
function fell(by) { G.boss = null; clearHazards(); sfx('bossDown', { x: b.x, z: b.z }); fx.shake(1); G.hitstop = .35; emit('bossDied', { id: 'captain', by }); act.drop(b.swam ? b.swam * 12.4 : b.x, b.z, loot('boss'), { name: 'The Captain', k: 'pack' }); }

function open(secs, why) { b.exposed = secs; b.act = null; timed(b, 'stagger', secs, { end: () => { b.exposed = 0; b.cool = .5; } }); sfx('legBreak', { x: b.x, z: b.z, pitch: .7 }); emit('bossOpen', { boss: b, why }); }
function swing(n, then, w = 1) {
  const mv = BOSS[n]; sfx('tell', { x: b.x, z: b.z, pitch: n === 'heavy' ? .5 : .7 });
  attack(b, n, mv, { w: mv.w * w, track: BOSS.turn * (n === 'heavy' ? .7 : 1), onStrike: () => {
    if (n === 'heavy') { const x = b.x + Math.sin(b.yaw) * 2.6, z = b.z + Math.cos(b.yaw) * 2.6; fx.ring(x, z, 2.6); fx.shake(.5); sfx('slam', { x, z }); if (b.phase === 2) for (const r of [1, 2]) shock(b, x + Math.sin(b.yaw) * r * 3.4, z + Math.cos(b.yaw) * r * 3.4, 2.2, .3 + r * .28, 22); }
    if (n === 'toss') cases();
  } }); b.act.then = then;
}
function cases() { // left luggage, three at a time, aimed where you are, not where you're going
  const p = b.foe, a = yawTo(b, p), d = Math.max(4, dist(b, p)); sfx('launch', { x: b.x, z: b.z });
  for (const q of b.phase === 2 ? [-.34, -.12, .12, .34] : [-.2, 0, .2]) { const v = 14, t = d / v; shoot(b, 'ember', b.x + Math.sin(a) * 1.1, b.y + 2.4, b.z + Math.cos(a) * 1.1, Math.sin(a + q) * v, ((p.y || 0) + 1 - b.y - 2.4) / t + 3.5 * t, Math.cos(a + q) * v, { g: 7, mv: BOSS.toss, color: 0xffb46a, r: .5 }); }
}
function rush(left) { // a straight line, shown before he runs it. Pillars don't move.
  sfx('servo', { x: b.x, z: b.z, pitch: .6 }); emit('bossRush', { boss: b });
  attack(b, 'bash', { ...BOSS.bash, w: left ? .7 : BOSS.bash.w }, { track: BOSS.turn });
  b.act.then = () => {
    const dir = b.yaw, R = BOSS.rush, hit = new Set(); let gone = 0; sfx('craneStep', { x: b.x, z: b.z });
    timed(b, 'run', R.len / R.speed + .1, { step: (c, dt) => {
      const s = R.speed * dt; b.x += Math.sin(dir) * s; b.z += Math.cos(dir) * s; gone += s; b.yaw = dir; b.stride = (b.stride + s / 4) % 1; b.p = b.stride; b.armed = true; if (Math.random() < dt * 30) fx.saltKick?.(b.x, b.z, -Math.sin(dir), -Math.cos(dir), 2);
      const q = { x: b.x + Math.sin(dir) * .45, y: b.y, z: b.z + Math.cos(dir) * .45 }, x = q.x, z = q.z; collide(q, .75); const wall = (x - q.x) * Math.sin(dir) + (z - q.z) * Math.cos(dir) > .04, a = AREA(), edge = b.x < a.x0 + .8 || b.x > a.x1 - .8 || b.z < a.z0 + .8 || b.z > a.z1 - .8;
      for (const e of [G.player, ...G.enemies]) if (e !== b && !e.dead && e.team !== 'staff' && !hit.has(e) && dist(b, e) < b.r + e.r + .55 && Math.abs((e.y || 0) - b.y) < 2) { hit.add(e); strike(b, e, { heavy: true, poise: 60, stop: .11 }, R.dmg); }
      if (Math.abs(b.x) > 12.2 && Math.abs(b.z - 51) < 1.9 && Math.abs(Math.sin(dir)) > .5) return overboard(Math.sign(b.x));   // there is a gap in the rail there. He of all people should know
      if (wall || edge) { b.x -= Math.sin(dir) * .5; b.z -= Math.cos(dir) * .5; fx.shake(.9); fx.ring(b.x + Math.sin(dir), b.z + Math.cos(dir), 2.6); sfx('topple', { x: b.x, z: b.z }); b.crashes = (b.crashes || 0) + 1; open(R.crash, 'crash'); }
    }, end: () => { if (left > 0 && b.foe && !b.foe.dead) return rush(left - 1); b.exposed = R.skid; timed(b, 'hit', R.skid, { end: () => { b.exposed = 0; b.cool = .4; } }); } });
  };
}
function overboard(s) { // the short way to beat him: stand in front of the gap and step aside
  b.act = null; b.x = s * 16.8; b.y = 2.6; b.vy = 2; b._cx = b._cz = undefined; fx.shake(1); sfx('splash', { x: b.x, z: b.z, gain: 1.6 }); emit('captainOverboard', { by: b.foe }); b.swam = s; kill(b, b.foe);
}
function second() { b.phase = 2; b.invuln = true; clearHazards(); sfx('horn', { x: b.x, z: b.z, pitch: .6 }); shock(b, b.x, b.z, 5.5, 1.0, 20); timed(b, 'shout', 1.7, { end: () => { b.invuln = false; b.cool = .1; rush(1); } }); emit('bossPhase', { boss: b, phase: 2 }); }

function think(dt) {
  const p = b.foe, d = dist(b, p), a = yawTo(b, p); b.yaw += clamp(angDiff(b.yaw, a), -BOSS.turn * 1.3 * dt, BOSS.turn * 1.3 * dt); b.cool -= dt;
  if (b.cool <= 0 && Math.abs(angDiff(b.yaw, a)) < .5) {
    const o = []; if (d < 4) o.push(['light1', 4], ['heavy', 3]); else o.push(['toss', d > 6 ? 3 : 1]); if (d > 3.2) o.push(['rush', d > 6 ? 4 : 2]); for (const q of o) if (q[0] === b.last) q[1] *= .35;
    let r = Math.random() * o.reduce((s, q) => s + q[1], 0), n = o[0][0]; for (const q of o) if ((r -= q[1]) <= 0) { n = q[0]; break; } b.last = n;
    if (n === 'rush') return rush(b.phase === 2 && Math.random() < .6 ? 1 : 0); if (n === 'light1') return swing(n, Math.random() < .75 ? 'light2' : null); return swing(n);
  }
  const want = b.cool <= .3 ? 2.6 : 5, k = b.phase === 2 ? 1.2 : 1, f = d > want + .5 ? (d > want + 2.5 ? BOSS.run : BOSS.walk * 1.4) * k : d < want - 1.2 ? -BOSS.walk : 0, s = b.cool > .3 && d < 8 ? BOSS.walk * b.dir : 0;
  locomote(b, Math.sin(a) * f + Math.cos(a) * s, Math.cos(a) * f - Math.sin(a) * s, dt);
}
export function init() { staff.init(); on('wake', () => { if (b && !b.dead && b.state === 'fight') reset(); }); }
export function update(dt) {
  staff.update(dt); if (G.mode === 'title') return;
  if (!b) { if (act.BOSS && !down()) make(); return; }
  if (b.dead) { b.deadT += dt; b.p = clamp(b.deadT / 1.6); settle(b, dt); if (b.deadT > 60 && dist(b, G.player) > 30) { const i = G.enemies.indexOf(b); if (i >= 0) G.enemies.splice(i, 1); b = null; } return; }
  const pl = G.player;
  if (b.state !== 'fight') { if (dist(b, pl) > 80) return; locomote(b, 0, 0, dt); settle(b, dt); b.passive = dist(b, pl) > 7 || !aboard(pl); /* the others know better than to start with him */ for (const e of [pl]) if (e && !e.dead && !e.hidden && G.mode === 'play' && inside(e, 10) && aboard(e) && (dist(b, e) < 3.4 || (Math.abs(e.x) < 5 && e.z > 45.5))) { engage(e); break; } return; }
  let p = b.foe; if (!p || p.dead || !inside(p, 3)) { const o = [pl].filter((e) => e && !e.dead && inside(e, 1)).sort((x, y) => dist(b, x) - dist(b, y))[0]; if (o) { b.foe = p = o; away = 0; } else if (!b.act && ((away += dt) > 5 || p?.dead)) { away = 0; return reset(); } } else away = 0;
  if (!p) return; const behind = Math.abs(angDiff(b.yaw, yawTo(b, p))) > 1.75; b.exposed = Math.max(0, (b.exposed || 0) - dt); const c = b.act, over = c?.type === 'atk' && c.phase === 2 && c.name === 'heavy';
  b.vent = b.exposed > 0 || over || c?.name === 'stagger'; b.tough = b.vent ? BOSS.open / (c?.name === 'stagger' ? 1.3 : 1) : inside(p, 3) ? (behind ? BOSS.back : BOSS.plate) : .2;
  if (b.vent && nearPlayer(b, 40)) { b.puff = (b.puff || 0) - dt; if (b.puff <= 0) { b.puff = .07; const s = Math.sin(b.yaw), k = Math.cos(b.yaw); fx.burst(b.x - s * .55, b.y + 2.5, b.z - k * .55, { n: 3, color: 0xff7a2a, speed: 3.2, size: .12, life: .5 }); } }
  if (c) { stepAct(b, dt); if (!b.act && c.type === 'atk') { if (typeof c.then === 'function') c.then(); else if (c.then && dist(b, p) < 6) swing(c.then, null); else b.cool = rnd(...BOSS.cool) * (b.phase === 2 ? .7 : 1); } }
  else if (b.phase === 1 && b.hp < b.maxHp * .5) second(); else think(dt);
  const q = AREA(); b.x = clamp(b.x, q.x0 + .7, q.x1 - .7); b.z = clamp(b.z, q.z0 + .7, q.z1 - .7); settle(b, dt);
}
export const manager = () => b;
export const forget = () => { b = null; away = 0; };
export const resetBosses = () => { if (b && !b.dead) reset(); };
