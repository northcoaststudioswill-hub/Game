// okafor. The Splicer (bait the charge into the wall) and Counterweight (phase two: your own last nine seconds, hostile).
import { G, on, emit, dist, angTo, angDiff, lerp } from './state.js';
import { MOVES } from './moves.js';
import { MAP } from './map.js';
import { move as slide, steer, lineClear, addCollider, removeCollider } from './collide.js';
import { startMove, updateMove, cancelMove, shake } from './combat.js';
import { spawnEnemy, pickTarget, hurtEnemy } from './enemies.js';
import { recent, flat, CODES } from './echoes.js';
import { give } from './player.js';
import { sfx } from './audio.js';
import { banner, toast } from './hud.js';
const REBUILD = 8 * 3600e3; // a killed boss is rebuilt after eight hours away
const DEF = {
  splicer: { name: 'The Splicer', hp: 960, r: 1.25, speed: 3.1, scrap: 220, coolant: 30, poise: 260, half: .5,
    moves: [['splSweep', 0, 6, 3], ['splSlam', 1.5, 6.5, 3], ['splCharge', 5, 14, 3], ['splSparks', 5, 13, 0]] },
  counterweight: { name: 'Counterweight', hp: 1700, r: 1.6, speed: 2.7, scrap: 500, coolant: 60, poise: 340, half: .6,
    moves: [['cwStomp', 0, 4.6, 3], ['cwCable', 3, 9, 3], ['cwFall', 2, 7.5, 3], ['cwRush', 6, 15, 2]] },
};
const arena = id => Array.isArray(MAP.arenas) ? MAP.arenas.find(a => a.id === id) : MAP.arenas[id];
let fight = null;
export function initBosses() {
  on('player:respawn', reset); on('boss:killed', ({ e }) => finish(e));
}
function reset() { for (const e of G.enemies) if (e.boss || e.hostileEcho) { cancelMove(e); e.gone = true; } G.enemies = G.enemies.filter(e => !e.boss && !e.hostileEcho && !e.summoned); if (fight) { removeCollider('fog'); fight = null; } }
export function spawnBoss(id) {
  const d = DEF[id], a = arena(id); if (!d || !a) return null; const at = a.bossAt || a;
  const e = { id, boss: true, kind: id, name: d.name, faction: 'foe', x: at.x, z: at.z, hx: at.x, hz: at.z, a: a.enter ? angTo(at, a.enter) : 0, r: d.r, hp: d.hp, maxHp: d.hp, poiseMax: d.poise, poise: 0, state: 'rest', t: 0, move: null, speed: 0, vx: 0, vz: 0, cool: 1.4, dead: false, awake: false, lastMoves: [], phase2: false, windMul: 1 };
  G.enemies.push(e); return e;
}
function finish(e) {
  removeCollider('fog'); fight = null; for (const h of G.enemies) if (h.hostileEcho || h.summoned) { h.hp = 0; h.dead = true; cancelMove(h); h.state = 'dead'; h.t = 0; }
  const d = DEF[e.id]; give({ scrap: d.scrap, coolant: d.coolant }); G.bossesDead[e.id] = Date.now(); G.hitstop = .3; shake(1); sfx('roar', { rate: .7 }); setTimeout(() => sfx('win'), 900);
  setTimeout(() => banner(e.name + (e.id === 'splicer' ? ' is off shift' : ' has come to rest'), `${d.scrap} scrap, ${d.coolant} coolant`), 1100); emit('boss:died', { id: e.id });
}
const cleared = id => G.bossesDead[id] && Date.now() - G.bossesDead[id] < REBUILD;
export function updateBosses(dt) {
  if (G.mode === 'title') return; const p = G.player;
  for (const id in DEF) {
    const a = arena(id); if (!a) continue; const d = Math.hypot(p.x - a.x, p.z - a.z); let e = G.enemies.find(q => q.id === id);
    if (!e && d < 46 && !cleared(id) && !p.dead) e = spawnBoss(id);
    if (e && !e.awake && !e.dead && !p.dead && d < a.r - 1.2) { e.awake = true; e.state = 'idle'; e.t = 0; fight = id; if (a.mouth) addCollider('fog', a.mouth); sfx('roar'); shake(.6); banner(e.name, id === 'splicer' ? 'It charges hard. Walls are harder.' : 'It has been falling for a long time.'); emit('boss:start', { id }); }
  }
  for (const e of [...G.enemies]) { if (e.dead) continue; if (e.boss && e.remote) { e.remote(e, dt); continue; } if (e.hostileEcho) ghost(e, dt); else if (e.boss && e.awake) drive(e, dt); }
}
function drive(e, dt) {
  const D = DEF[e.id], a = arena(e.id); e.cool -= dt; e.poise = Math.max(0, e.poise - dt * 7);
  const tgt = pickTarget(e, 40) || (e.state === 'attack' ? null : G.player);
  if (!e.phase2 && e.hp < e.maxHp * D.half && e.state !== 'attack' && e.state !== 'stagger') { e.phase2 = true; e.state = 'roar'; e.t = 0; e.immune = true; e.windMul = .86; sfx('roar'); shake(.8); G.fx.ring(e.x, e.z, 7, 0xff5a26); emit('boss:phase', { id: e.id }); return; }
  if (e.state === 'roar') { if (e.t > .5 && !e.told) { e.told = true; e.id === 'splicer' ? callHelp(e, a) : broadcast(e); } if (e.t > 1.5) { e.immune = false; e.state = 'idle'; e.t = 0; e.cool = .3; } return; }
  if (e.state === 'stagger') { if (e.t > (e.stagFor || 2.2)) { e.state = 'idle'; e.t = 0; e.cool = .3; } return; }
  if (e.state === 'attack') {
    const id = e.move; e.hitWall = false; const done = updateMove(e, dt, tgt ? angTo(e, tgt) : null, 3.6);
    const edge = Math.hypot(e.x - a.x, e.z - a.z) > a.r - e.r - .3;
    if ((id === 'splCharge' || id === 'cwRush') && e.struck && (e.hitWall || edge && Math.cos(angDiff(e.a, Math.atan2(e.x - a.x, e.z - a.z))) > .3) && e.t < MOVES[id].wind * e.windMul + MOVES[id].active) {
      cancelMove(e); e.state = 'stagger'; e.t = 0; e.stagFor = id === 'splCharge' ? 2.6 : 1.8; sfx('slam'); sfx('stagger', { x: e.x, z: e.z }); shake(.7); G.fx.dust(e.x + Math.sin(e.a) * 1.5, e.z + Math.cos(e.a) * 1.5, 18); if (!e.taught) { e.taught = true; toast('It hit the wall. Now.'); } return;
    }
    if (done) { cancelMove(e); const next = e.phase2 && Math.random() < .45 && { splSweep: 'splSlam', splSlam: 'splSweep', cwStomp: 'cwCable', cwCable: 'cwStomp' }[id]; if (next && e.last !== 'combo') { e.last = 'combo'; startMove(e, next); return; } e.last = id; e.state = 'idle'; e.t = 0; e.cool = (e.phase2 ? .45 : .8) + Math.random() * .5; }
    return;
  }
  if (e.phase2 && e.id === 'counterweight') { const h = G.enemies.some(q => q.hostileEcho && !q.dead); if (h) e.castIn = 11; else if ((e.castIn = (e.castIn ?? 11) - dt) <= 0) { e.castIn = 11; e.state = 'roar'; e.t = 0; e.told = false; e.immune = false; return; } }
  const d = dist(e, tgt) - tgt.r, ang = angTo(e, tgt);
  if (e.cool <= 0) {
    const ok = D.moves.filter(m => d >= m[1] && d <= m[2] && m[0] !== e.last).map(m => m[0] === 'splSparks' && e.phase2 ? [m[0], m[1], m[2], 3] : m); let n = ok.reduce((s, m) => s + m[3], 0) * Math.random();
    for (const m of ok) if (m[3] && (n -= m[3]) <= 0) { startMove(e, m[0]); e.speed = 0; if (m[0] === 'splSparks') sfx('weld', { x: e.x, z: e.z }); return; }
  }
  const v = steer(e.x, e.z, tgt.x, tgt.z, Math.min(e.r, 1.1)), near = d < e.r + 1.2, sp = D.speed * (e.phase2 ? 1.2 : 1) * (near ? 0 : e.cool > 0 ? .6 : 1);
  const r = slide(e.x, e.z, e.r, v.dx * sp * dt, v.dz * sp * dt); e.speed = Math.hypot(r.x - e.x, r.z - e.z) / Math.max(dt, .001); e.x = r.x; e.z = r.z; const q = angDiff(e.a, ang); e.a += Math.sign(q) * Math.min(Math.abs(q), 2.8 * dt);
  const s = e.speed > .3 ? 'run' : 'idle'; if (s !== e.state) { e.state = s; e.t = 0; } e.stepD = (e.stepD || 0) + e.speed * dt; if (e.stepD > 2.2) { e.stepD = 0; sfx('slam', { x: e.x, z: e.z, vol: .3 }); shake(.06); }
}
export const phaseTwo = e => e.id === 'splicer' ? callHelp(e, arena(e.id)) : broadcast(e); // coop.js: a follower gets his own rig, or his own nine seconds
function callHelp(e, a) { sfx('weld'); toast('The Splicer wakes a rig.'); const h = spawnEnemy('stitcher', a.x * 2 - e.x, a.z * 2 - e.z, { leash: 99, extra: { summoned: true, awake: true } }); G.fx.echoBorn(h.x, h.z); }

// Counterweight plays your last nine seconds back at you. Fight cleanly and you are harder to beat; stand still and you gave it nothing.
function broadcast(e) {
  const s = recent().map(q => q.slice()); if (s.length < 20) return; const p = G.player, a0 = Math.atan2(e.x - p.x, e.z - p.z), x = e.x - Math.cos(a0) * 2.6, z = e.z + Math.sin(a0) * 2.6;
  const swings = s.filter((q, i) => q[3] >= 9 && (!i || s[i - 1][3] !== q[3])).length; sfx('broadcast'); banner('Your last nine seconds', swings > 6 ? 'You fought well. That is a problem.' : swings > 2 ? 'It has your swings.' : 'You gave it very little.');
  G.fx.echoBorn(x, z);
  G.enemies.push({ id: 'ghost' + Date.now(), kind: 'player', faction: 'foe', echo: true, hostileEcho: true, awake: true, x, z, a: a0, r: .45, hp: 110, maxHp: 110, poiseMax: 60, poise: 0, state: 'idle', t: 0, move: null, speed: 0, s, f: 0, i: 0, fade: 1, windMul: 3, weapon: p.weapon, dead: false, cool: 0 });
}
function ghost(e, dt) {
  if (e.state === 'stagger') { if (e.t > .8) { e.state = 'idle'; e.t = 0; } return; }
  if (e.state === 'hurt') { if (e.t > .2) { e.state = 'idle'; e.t = 0; } return; }
  const p = pickTarget(e, 40) || G.player, ang = angTo(e, p), d = dist(e, p);
  if (e.state === 'attack') { if (updateMove(e, dt, ang, 5)) { cancelMove(e); e.state = 'idle'; e.t = 0; } return; } // the tape waits while a swing lands, so every swing gets its full tell
  const prev = e.i; e.f += dt * 10; e.i = Math.floor(e.f); if (e.i >= e.s.length - 1) { e.f = 0; e.i = 0; return; }
  const a = e.s[e.i], b = e.s[e.i + 1], c = a[3];
  if (e.i !== prev) { const was = e.i ? e.s[e.i - 1][3] : -1; if (c !== was && c >= 9) { if (d < 4.2) { startMove(e, CODES[c] === 'heavyB' ? 'heavy' : CODES[c], .7); return; } } else if (c !== was && c === 2) { e.state = 'roll'; e.t = 0; } }
  // your steps, turned so that where you faced your enemy it now faces you
  const turn = ang - a[2], dx = (b[0] - a[0]) * 10 * dt, dz = (b[1] - a[1]) * 10 * dt, cs = Math.cos(turn), sn = Math.sin(turn); let mx = dx * cs + dz * sn, mz = -dx * sn + dz * cs; if (d > 2.4 && e.state !== 'roll') { mx += Math.sin(ang) * 2.2 * dt; mz += Math.cos(ang) * 2.2 * dt; }
  const r = slide(e.x, e.z, e.r, mx, mz); e.speed = Math.hypot(r.x - e.x, r.z - e.z) / Math.max(dt, .001); e.x = r.x; e.z = r.z; e.a = e.a + angDiff(e.a, e.state === 'roll' ? Math.atan2(mx, mz) : ang) * Math.min(1, dt * 12);
  if (e.state === 'roll' && e.t < .52) { e.immune = e.t < .34; return; } e.immune = false; const s = e.speed > .6 ? 'run' : 'idle'; if (s !== e.state) { e.state = s; e.t = 0; }
}
export { flat, lineClear, lerp };
