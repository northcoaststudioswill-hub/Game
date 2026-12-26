// okafor. Four regular enemies: one brain, different bodies. Two may attack at once; the rest circle.
import { G, emit, dist, angTo, angDiff, uid, on } from './state.js';
import { MOVES } from './moves.js';
import { MAP } from './map.js';
import { move as slide, steer, lineClear } from './collide.js';
import { startMove, updateMove, cancelMove, registerDamage, impact, shake } from './combat.js';
import { give } from './player.js';
import { sfx } from './audio.js';
export const KINDS = {
  husk: { hp: 70, r: .48, speed: 2.5, sight: 9, keep: 2.0, poise: 30, scrap: 12, cool: .9, moves: [['huskSwing', 0, 2.8, 3], ['huskSlam', 0, 2.9, 1]] },
  skitter: { hp: 42, r: .42, speed: 4.6, sight: 11, keep: 4.6, poise: 15, dodge: .55, scrap: 10, cool: 1.3, moves: [['skitLunge', 0, 5.2, 1]] },
  pavise: { hp: 130, r: .62, speed: 1.9, sight: 9, keep: 2.2, poise: 85, scrap: 28, cool: 1.1, block: true, moves: [['pavBash', 0, 3.4, 2], ['pavSlam', 0, 3.0, 1]] },
  stitcher: { hp: 60, r: .46, speed: 2.9, sight: 13, keep: 8, poise: 20, flee: true, scrap: 18, coolant: 4, cool: 1.5, moves: [['stitchArc', 0, 2.6, 3], ['stitchShot', 3.2, 12, 2]] },
};
let deadSet = new Map();
export function initEnemies() { registerDamage({ enemy: hurtEnemy }); respawnAll(); on('player:respawn', respawnAll); on('rest', respawnAll); }
export function spawnEnemy(kind, x, z, o = {}) {
  const k = KINDS[kind] || KINDS.husk;
  const e = { id: o.id || uid(), kind, faction: 'foe', x, z, a: o.a || 0, hx: x, hz: z, ha: o.a || 0, r: k.r, hp: k.hp, maxHp: k.hp, state: 'idle', t: Math.random() * 2, move: null, vx: 0, vz: 0, speed: 0, dead: false, leash: o.leash || 16, goal: o.goal || null, cool: .4 + Math.random() * .8, poise: 0, awake: !!o.goal, side: Math.random() < .5 ? 1 : -1, raid: !!o.goal, ...o.extra };
  G.enemies.push(e); return e;
}
export function respawnAll() {
  for (const e of G.enemies) if (!e.boss && !e.hostileEcho) { cancelMove(e); e.gone = true; }
  G.enemies = G.enemies.filter(e => e.boss || e.hostileEcho || e.raid && !e.dead);
  for (const s of MAP.enemies) if (KINDS[s.kind]) spawnEnemy(s.kind, s.x, s.z, s);
}
export function hurtEnemy(e, dmg, src, moveId) {
  if (e.dead || e.immune) return false; const m = MOVES[moveId], k = KINDS[e.kind], dir = angTo(src, e), byYou = src.faction === 'player';
  let blocked = false;
  if (k?.block && e.state !== 'stagger' && Math.abs(angDiff(e.a, angTo(e, src))) < 1.05) { blocked = true; dmg *= .12; }
  dmg = Math.max(1, Math.round(dmg)); e.hp -= dmg; if (e.remote && e.hp <= 0) e.hp = 1; e.awake = true; e.seen = G.t; e.flash = 1; e.lastHitBy = src.faction; e.poise += (m?.poise || 10) * (blocked ? 1.1 : 1);
  const px = e.x - Math.sin(dir) * e.r, pz = e.z - Math.cos(dir) * e.r;
  if (blocked) { G.fx.spark(px, 1.1, pz); sfx('block', { x: e.x, z: e.z }); } else { impact(px, 1.1, pz, dir, m?.stop > .08); sfx(m?.stop > .08 ? 'hitBig' : 'hit', { x: e.x, z: e.z }); }
  if (byYou) { G.hitstop = Math.max(G.hitstop, blocked ? .03 : m?.stop || .05); shake(m?.stop > .08 ? .22 : .08); }
  if (!e.boss) { const kb = blocked ? .8 : (m?.poise || 10) * .09; e.kx = Math.sin(dir) * kb; e.kz = Math.cos(dir) * kb; }
  emit('enemy:hit', { e, dmg, blocked, by: src.faction });
  if (e.hp <= 0) return killEnemy(e, src), true;
  const pm = k?.poise || e.poiseMax || 200;
  if (e.poise >= pm) { e.poise = 0; cancelMove(e); e.state = 'stagger'; e.t = 0; e.stagFor = e.boss ? 2.2 : k?.block ? 1.6 : .75; sfx('stagger', { x: e.x, z: e.z }); }
  else if (e.state !== 'attack' && !e.boss) { e.state = 'hurt'; e.t = 0; }
  return true;
}
function killEnemy(e, src) {
  e.hp = 0; e.dead = true; cancelMove(e); e.state = 'dead'; e.t = 0; sfx('kill', { x: e.x, z: e.z }); G.fx.dust(e.x, e.z, 10);
  const k = KINDS[e.kind]; if (k) give({ scrap: k.scrap, coolant: k.coolant || 0 });
  if (e.hostileEcho) { const b = G.enemies.find(q => q.boss && !q.dead); if (b) { cancelMove(b); b.state = 'stagger'; b.t = 0; b.stagFor = 3; b.castIn = 12; sfx('stagger'); shake(.5); } }
  emit('enemy:died', { e, by: src.faction }); if (e.boss) emit('boss:killed', { e });
}
export function pickTarget(e, sight) { // echoes hold attention: that is their second gift
  let best = null, bs = sight; const p = G.player;
  if (!p.dead && G.mode !== 'title') { const d = dist(e, p); if (d < sight * (e.awake ? 1.6 : 1)) { best = p; bs = d; } }
  for (const c of G.echoes) { if (!c.active) continue; const d = dist(e, c) * (e.lastHitBy === 'echo' ? .5 : .9); if (d < bs) { bs = d; best = c; } }
  return best;
}
export function updateEnemies(dt) {
  let busy = 0; for (const e of G.enemies) if (!e.dead && !e.boss && e.state === 'attack' && e.t < (MOVES[e.move]?.wind || 0) + .2) busy++;
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i]; e.flash = Math.max(0, (e.flash || 0) - dt * 7);
    if (e.kx || e.kz) { const r = slide(e.x, e.z, e.r, e.kx * dt * 5, e.kz * dt * 5); e.x = r.x; e.z = r.z; const q = Math.exp(-dt * 10); e.kx *= q; e.kz *= q; if (Math.abs(e.kx) + Math.abs(e.kz) < .02) e.kx = e.kz = 0; }
    if (e.state !== 'attack') e.t += dt;
    if (e.dead) { if (e.t > (e.boss ? 6 : 2.6)) { e.gone = true; G.enemies.splice(i, 1); } continue; }
    if (e.boss || e.hostileEcho) continue; // bosses.js drives them
    if (Math.abs(e.x - G.player.x) + Math.abs(e.z - G.player.z) > 60 && !e.goal) continue;
    e.poise = Math.max(0, e.poise - dt * 9);
    if (brain(e, dt, busy)) busy++;
  }
}
function walk(e, dx, dz, sp, dt, face, turn = 7) {
  const r = slide(e.x, e.z, e.r, dx * sp * dt, dz * sp * dt); e.speed = Math.hypot(r.x - e.x, r.z - e.z) / Math.max(dt, .001); e.x = r.x; e.z = r.z;
  const w = face ?? Math.atan2(dx, dz), d = angDiff(e.a, w); e.a += Math.sign(d) * Math.min(Math.abs(d), turn * dt);
  const s = e.speed > .4 ? 'run' : 'idle'; if (e.state !== s) { e.state = s; e.t = 0; }
}
function brain(e, dt, busy) {
  const k = KINDS[e.kind]; e.cool -= dt;
  if (e.state === 'stagger') { if (e.t > (e.stagFor || .75)) { e.state = 'idle'; e.t = 0; e.cool = .25; } return; }
  if (e.state === 'hurt') { if (e.t > .24) { e.state = 'idle'; e.t = 0; } return; }
  const tgt = pickTarget(e, k.sight), home = Math.hypot(e.x - e.hx, e.z - e.hz);
  if (e.state === 'attack') { if (updateMove(e, dt, tgt ? angTo(e, tgt) : null, 5)) { cancelMove(e); e.state = 'idle'; e.t = 0; e.cool = k.cool * (.7 + Math.random() * .7); } return; }
  // skitter: springs sideways when you wind up near it, and its landing is your opening
  if (k.dodge && tgt === G.player && tgt.state === 'attack' && !e.sprung && dist(e, tgt) < 3.2 && e.cool > -.5) { e.sprung = true; if (Math.random() < k.dodge) { const a = angTo(tgt, e) + e.side * 1.1; e.kx = Math.sin(a) * 1.7; e.kz = Math.cos(a) * 1.7; e.cool = Math.max(e.cool, .5); G.fx.dust(e.x, e.z, 5); sfx('roll', { x: e.x, z: e.z, rate: 1.7, vol: .6 }); return; } }
  if (tgt?.state !== 'attack') e.sprung = false;
  const see = tgt && (e.awake || Math.abs(angDiff(e.a, angTo(e, tgt))) < 1.5 || dist(e, tgt) < 4) && lineClear(e.x, e.z, tgt.x, tgt.z);
  if (see) { if (!e.awake) { e.awake = true; e.cool = .35; sfx('alert', { x: e.x, z: e.z }); emit('enemy:alert', { e }); } e.seen = G.t; }
  if (!e.goal && e.awake && (G.t - (e.seen || 0) > 5 || home > e.leash)) { e.awake = false; e.back = true; }
  if (e.awake && tgt && !e.back) {
    const d = dist(e, tgt) - tgt.r, a = angTo(e, tgt), clear = lineClear(e.x, e.z, tgt.x, tgt.z);
    if (e.cool <= 0 && busy < 2 && clear) {
      const ok = k.moves.filter(m => d >= m[1] && d <= m[2]); let n = ok.reduce((s, m) => s + m[3], 0) * Math.random();
      for (const m of ok) if ((n -= m[3]) <= 0) { startMove(e, m[0], e.dmg || 1); e.speed = 0; return true; }
    }
    const v = steer(e.x, e.z, tgt.x, tgt.z, e.r); let dx = v.dx, dz = v.dz, sp = k.speed;
    const near = e.cool > 0 || busy >= 2 ? k.keep + 1.2 : k.keep * .8;
    if (clear && d < near) { const back = d < near - 1 && e.kind !== 'pavise' ? (k.flee ? -1.5 : -.7) : 0; dx = v.dx * back - v.dz * e.side * .6; dz = v.dz * back + v.dx * e.side * .6; sp *= .55; if (Math.random() < dt * .4) e.side *= -1; }
    for (const o of G.enemies) if (o !== e && !o.dead) { const q = dist(e, o); if (q < e.r + o.r + .7 && q > .01) { dx += (e.x - o.x) / q * .7; dz += (e.z - o.z) / q * .7; } }
    const l = Math.hypot(dx, dz) || 1; walk(e, dx / Math.max(1, l), dz / Math.max(1, l), sp, dt, a, k.block ? 2.6 : 7); return;
  }
  if (e.goal) {
    const h = G.hittables.get(e.goal.id); if (!h) { e.goal = null; e.hx = e.x; e.hz = e.z; return; }
    const d = dist(e, h) - (h.r || .6); if (d < 1.6) { if (e.cool <= 0) { e.a = angTo(e, h); startMove(e, k.moves[0][0], .8); } return; }
    const v = steer(e.x, e.z, h.x, h.z, e.r); walk(e, v.dx, v.dz, k.speed * .8, dt); return;
  }
  if (home > .6) { const v = steer(e.x, e.z, e.hx, e.hz, e.r); walk(e, v.dx, v.dz, k.speed * .7, dt); if (e.back && home < 2) { e.back = false; e.hp = e.maxHp; } return; }
  e.back = false; walk(e, 0, 0, 0, dt, e.ha + Math.sin(G.t * .5 + e.hx) * .5, 1);
}
