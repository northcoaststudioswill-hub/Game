// Ordinary enemies and the move runner the bosses share. Owner: Doyle.
import { G, uid, clamp, dist, angTo, angDiff, turn, emit, on } from './state.js';
import { MAP, blocked } from './map.js';
import { strike, reaches, hurt, shake } from './combat.js';
import { isShaded, nextShade, setCaster, removeCaster, setGlare, removeGlare } from './shade.js';
import * as paint from './paint.js';
import * as base from './base.js';
import { sfx } from './sound.js';
import { touchSave } from './save.js';

export const KIND = {
  gleaner: { hp: 128, r: 0.42, h: 1.8, sp: 3.4, poise: 58, glass: 12, sight: 8.5, ring: 2.9 },
  glint: { hp: 54, r: 0.36, h: 1.9, sp: 3.2, poise: 20, glass: 15, sight: 12, ring: 7.5 },
  sexton: { hp: 230, r: 0.75, h: 2.5, sp: 2.0, poise: 130, glass: 34, sight: 8, ring: 2.8, mass: 3 },
  tick: { hp: 42, r: 0.3, h: 0.6, sp: 5.4, poise: 14, glass: 5, sight: 8, ring: 3.4 },
};
// tell never changes, whoever swings it. from/to: distance at which it is chosen. lunge in metres.
export const MOVES = {
  answer: { tell: 0.4, act: 0.16, rec: 0.8, reach: 2.2, arc: 2.6, dmg: 26, poise: 30, lunge: 1.6, heavy: true, next: 'reap2', chance: 0.45 },
  reap: { tell: 0.62, act: 0.16, rec: 0.75, reach: 2.0, arc: 2.5, dmg: 22, poise: 22, lunge: 1.3, from: 0, to: 2.5, next: 'reap2', chance: 0.55 },
  reap2: { tell: 0.42, act: 0.16, rec: 0.95, reach: 2.0, arc: 2.5, dmg: 20, poise: 22, lunge: 1.1 },
  snag: { tell: 0.78, act: 0.24, rec: 1.05, reach: 1.7, arc: 1.1, dmg: 27, poise: 30, lunge: 3.6, from: 2.6, to: 5, heavy: true },
  throw: { tell: 0.85, act: 0.12, rec: 0.7, from: 3.2, to: 12, shot: { n: 1, sp: 9.5, dmg: 15, patch: true } },
  shove: { tell: 0.5, act: 0.14, rec: 0.9, reach: 1.5, arc: 1.8, dmg: 12, poise: 30, push: 13, from: 0, to: 2, lunge: 0.4 },
  shovel: { tell: 0.85, act: 0.2, rec: 1.0, reach: 3.1, arc: 2.9, dmg: 30, poise: 40, lunge: 0.6, from: 0, to: 3.6, heavy: true },
  slab: { tell: 1.1, act: 0.16, rec: 1.5, reach: 2.7, arc: 7, dmg: 36, poise: 60, lunge: 2.2, from: 1.5, to: 4.8, heavy: true, thump: true },
  leap: { tell: 0.45, act: 0.3, rec: 0.6, reach: 0.75, arc: 7, dmg: 16, poise: 12, lunge: 3.8, from: 0, to: 4.2 },
};
// Light folk will not stand and be hit: two quick cuts and they hop out, then come back angry.
function hop(e, side = 0) { pose(e, 'hop'); e.hopA = angTo(G.player, e) + side; e.poise += 14; e.hits = 0; sfx('roll'); paint.burst('dust', e.x, e.y, { ang: e.hopA + Math.PI }); }
const SET = { gleaner: ['reap', 'snag'], glint: ['throw', 'shove'], sexton: ['shovel', 'slab'], tick: ['leap'] };
export const pose = (e, act) => { e.act = act; e.t = 0; e.ph = null; e.p = 0; };

export function makeActor(kind, x, y, k, o = {}) {
  const hp = k.hp * (o.mul || 1);
  return { id: uid('e'), kind, x, y, hx: x, hy: y, vx: 0, vy: 0, kx: 0, ky: 0, face: Math.random() * 6.28, r: k.r, h: k.h, mass: k.mass || 1, hp, max: hp, poise: k.poise, act: 'idle', ph: null, p: 0, t: 0, flash: 0, burn: 0, shade: true, glass: k.glass, seed: Math.random() * 1e6 | 0, cd: 0.2 + Math.random() * 0.4, side: Math.random() < 0.5 ? 1 : -1, run: 0, last: null, ...o };
}
export function spawn(kind, x, y, o = {}) {
  const k = KIND[kind] || KIND.gleaner, e = makeActor(KIND[kind] ? kind : 'gleaner', x, y, k, o);
  e.onDeath = () => {
    if (e.dead) return; e.dead = true; removeCaster('slab' + e.id);
    G.bodies.push({ id: e.id, kind: e.kind, x: e.x, y: e.y, face: e.face, seed: e.seed, name: e.name || '', glass: e.glass, t: 0, state: 'fresh', debt: e.debt }); if (G.bodies.length > 24) G.bodies.shift();
    paint.burst('die', e.x, e.y, { z: 0.8 }); sfx('kill'); if (e.first && G.save.seen) { G.save.seen.first = 1; touchSave(); } if (e.first) emit('say', e.soft && G.player.shade ? { text: 'You cut from the dark. It stood in the sun.', sub: 'That is how you win out here.', ms: 5200 } : { text: 'You won it the hard way.', sub: 'Stand in the dark and let them stand in the sun.', ms: 5200 }); emit('kill', { e, by: e.killer });
  };
  // A light cut that is the third without a pause or a dodge gets caught, unless the machine is reeling, spent or out of its element.
  e.catches = () => { if ((e.kind !== 'gleaner' && e.kind !== 'sexton') || e.act === 'stagger' || G.player.blind < (G.player.shade || e.soft ? 3 : 2) || G.player.atk.riposte || (e.act === 'attack' && e.ph !== 'tell')) return false; G.player.blind = 1; e.hits = 0; startMove(e, 'answer', MOVES.answer); return true; };
  e.onStagger = () => { pose(e, 'stagger'); e.poise = k.poise; e.stagLen = e.kind === 'sexton' ? 1.7 : 0.95; e.hits = 0; e.steady = 2.4; sfx('stagger'); };
  G.enemies.push(e); return e;
}
on('hit', ({ a, b }) => {
  if (a === G.player && b.work > 0 && !b.dead) { b.work = 0; b.sinceHit = 0; b.poise = KIND[b.kind].poise; hop(b); return; } // surprised, and now it knows you
  if (a !== G.player || b.boss || b.dead || (b.kind !== 'gleaner' && b.kind !== 'glint') || b.act === 'stagger' || b.act === 'attack') return; b.hits = (G.t - (b.hitAt || 0) < 1.2 ? b.hits || 0 : 0) + 1; b.hitAt = G.t; if (b.hits >= 2 && b.burn < 1) hop(b, (Math.random() - 0.5) * 1.2);
});
// Over the edge and into the wrong light: reeling. Only a lunge, a shove or a hop does it; walking across just slows them.
function dazzle(e, len = 1.25) { pose(e, 'stagger'); e.dazed = true; e.stagLen = len; e.dazeCd = 3.5; e.hits = 0; e.cd = 0.2; sfx('dazzle'); paint.burst('sunhit', e.x, e.y, { z: e.h * 0.8 }); emit('dazzle', { e }); }
on('swing', () => { // mites in the dark see it coming; you have to get them out of there
  const p = G.player; for (const e of G.enemies) if (e.kind === 'tick' && !e.dead && e.shade && e.act !== 'attack' && e.act !== 'stagger' && e.act !== 'hop' && dist(e, p) < 2.9 && Math.random() < 0.75) hop(e, (Math.random() < 0.5 ? 1 : -1) * 0.9);
});
export function resetEnemies() {
  for (const e of G.enemies) removeCaster('slab' + e.id);
  G.enemies = G.enemies.filter(e => e.debt && !e.dead); G.shots.length = 0;
  // Until your first Picker is down, there is only that one within sight of the wreck.
  const novice = !G.save.stripped && !G.save.buried && !G.save.seen?.first, [mx, my] = MAP.spawn;
  for (const [j, s] of MAP.spawns.entries()) if (!(novice && j && Math.hypot(s.x - mx, s.y - my) < 24)) for (let i = 0, n = s.n || (s.kind === 'tick' ? 3 : 1); i < n; i++) spawn(s.kind, s.x + (i ? Math.cos(i * 2.1) * 1.2 : 0), s.y + (i ? Math.sin(i * 2.1) * 1.2 : 0), s.mul ? { mul: s.mul } : {});
}
on('rest', () => { resetEnemies(); const p = G.player; p.hp = p.max; p.stam = p.maxStam; p.burn = 0; }); on('respawn', resetEnemies);

export function shoot(e, s, ang) {
  for (let i = 0; i < s.n; i++) { const a = ang + (i - (s.n - 1) / 2) * (s.fan || 0.2); G.shots.push({ id: uid('s'), x: e.x + Math.cos(a) * 0.8, y: e.y + Math.sin(a) * 0.8, vx: Math.cos(a) * s.sp, vy: Math.sin(a) * s.sp, r: 0.22, t: 0, dmg: s.dmg, patch: s.patch, from: e }); } sfx('throw');
}
// Starts a move; runMove carries it through tell, active and recover. Bosses use the same two calls.
export function startMove(e, name, m, o = {}) { pose(e, 'attack'); e.move = name; e.m = { ...m, ...o }; e.ph = 'tell'; e.rolledNext = e.goNext = false; e.swing = new Set(); e.fired = false; e.landed = false; sfx('tell', { big: !!(m.heavy || e.boss) }); }
export function runMove(e, tgt, dt) { // returns 'done' on the frame it ends
  const m = e.m, t = e.t, p = G.player; let v = 0;
  if (t < m.tell) { e.ph = 'tell'; e.p = t / m.tell; if (e.p < 0.75) e.face = turn(e.face, angTo(e, tgt), (m.track ?? 4.5) * dt); if (!m.gap && e.p > 0.7) m.gap = clamp(dist(e, tgt) - e.r - (tgt.r || 0.4) - 0.5, m.min ?? (m.lunge || 0) * 0.35, m.lunge || 0); }
  else if (t < m.tell + m.act) {
    if (!e.fired) { e.fired = true; sfx(m.heavy ? 'swingheavy' : 'swing'); if (m.shot) shoot(e, m.shot, angTo(e, { x: tgt.x + (tgt.vx || 0) * (m.lead ?? 0.25), y: tgt.y + (tgt.vy || 0) * (m.lead ?? 0.25) })); if (m.go) m.go(e); }
    e.ph = 'active'; e.p = (t - m.tell) / m.act; v = (m.gap || 0) / m.act;
    if (m.reach) { const n = e.swing.size; strike(e, { reach: m.reach, arc: m.arc, off: m.off, dmg: m.dmg * (e.debt ? 1.15 : e.first ? 0.6 : 1), poise: m.poise, heavy: m.heavy, push: m.push, hit: e.swing }, [p]); if (e.swing.size > n && p.sinceHit === 0) e.landed = true; if (tgt.struct && !e.swing.has('s') && reaches(e, tgt, m.reach + 0.5, 3)) { e.swing.add('s'); base.damageStructure?.(tgt.struct.id, m.dmg, e.name); sfx('wall'); paint.burst('hit', tgt.x, tgt.y, { z: 1, ang: e.face }); shake(3); } }
  } else if (t < m.tell + m.act + m.rec) { if (e.ph !== 'recover' && m.thump) { shake(8); sfx('thump'); paint.burst('bloom', e.x, e.y, {}); } e.ph = 'recover'; e.p = (t - m.tell - m.act) / m.rec; if (m.next && !e.rolledNext) { e.rolledNext = true; e.goNext = Math.random() < m.chance; } if (e.goNext && e.p > 0.22) { e.goNext = false; startMove(e, m.next, MOVES[m.next]); return; } }
  else { e.rolledNext = false; pose(e, 'idle'); return 'done'; }
  e.vx += Math.cos(e.face) * v; e.vy += Math.sin(e.face) * v;
}
export function moveActor(e, dt) { const k = Math.exp(-8 * dt); e.kx *= k; e.ky *= k; const ox = e.x, oy = e.y; [e.x, e.y] = blocked(e.x + (e.vx + e.kx) * dt, e.y + (e.vy + e.ky) * dt, e.r);
  const want = Math.hypot(e.vx, e.vy) * dt, got = ((e.x - ox) * e.vx + (e.y - oy) * e.vy) / (Math.hypot(e.vx, e.vy) || 1); // walked into something: feel along it
  e.detour = Math.max(0, (e.detour || 0) - dt); if (e.act === 'run' && want > 0 && got < want * 0.45) { e.stuck = (e.stuck || 0) + dt; if (e.stuck > 0.25) { e.stuck = 0; if (e.detour > 0) e.way *= -1; else e.way = Math.random() < 0.5 ? 1 : -1; e.detour = 1.1; } } else if (!e.detour) e.stuck = 0; }

function goal(e) { // collectors want your walls; everyone else wants you
  const p = G.player, dp = p.dead ? 99 : dist(e, p); if (!e.debt) return dp < 90 ? p : null;
  let best = null, bd = 60; for (const s of G.structures) { if (s.mine === false || s.hp <= 0) continue; const d = dist(e, s); if (d < bd) { bd = d; best = s; } }
  if (best && !(dp < 3.4 || e.sinceHit < 5)) return { x: best.x, y: best.y, r: 0.7, struct: best }; return p.dead ? null : p;
}
function think(e, k, dt) {
  const p = G.player, tgt = goal(e), d = tgt ? dist(e, tgt) : 99, home = Math.hypot(e.x - e.hx, e.y - e.hy); e.cd -= dt; e.sinceHit = (e.sinceHit ?? 9) + dt;
  const was = e.aggro; e.aggro = !!tgt && (!!e.debt || (e.aggro ? d < 17 && home < 26 : d < k.sight && !p.dead));
  if (e.work > 0) { // the first one is busy with a panel, back to you
    e.work -= dt; if (d < 3 || e.sinceHit < 1 || e.work <= 0) e.work = 0; else { e.aggro = false; if (e.act !== 'idle') pose(e, 'idle'); if (Math.random() < dt * 5) { paint.burst('spark', e.x + Math.cos(e.face) * 0.9, e.y + Math.sin(e.face) * 0.9, { z: 0.9 }); if (d < 9) sfx('grind'); } return; }
  }
  if (e.aggro && !was) { e.alert = 0.35; sfx('alert'); emit('alert', { e }); for (const o of G.enemies) if (o !== e && !o.boss && !e.first && !o.first && dist(o, e) < 5) o.aggro = true; }
  if (e.alert > 0) { e.alert -= dt; e.face = turn(e.face, angTo(e, tgt || p), 9 * dt); return; }
  let gx = null, gy = null, sp = k.sp * (e.soft ? 0.72 : 1.12) * (e.burn >= 1 ? 0.8 : 1), look = null;
  if (!e.aggro) { // idle folk drift with the shade, as anyone would
    e.wander = (e.wander || 0) - dt; if (e.wander <= 0) { e.wander = 2 + Math.random() * 3; const s = e.shade && Math.random() < 0.5 ? null : nextShade(e.x, e.y, 12, 'slab' + e.id); e.go = s ? [s.x + (Math.random() - 0.5), s.y + (Math.random() - 0.5)] : home > 9 ? [e.hx, e.hy] : null; } if (e.go) { [gx, gy] = e.go; sp *= 0.5; }
  } else {
    look = angTo(e, tgt); const hot = !e.debt && e.kind !== 'sexton' && e.kind !== 'glint' && e.burn > (e.kind === 'tick' ? 0.12 : 0.6);
    if (hot && !(d < 2.2 && e.burn < 1)) { if (!(e.cool > 0)) { const s = nextShade(e.x, e.y, 9); e.cool = 0.4; e.coolAt = s && [s.x, s.y]; } e.cool -= dt; if (e.coolAt) { [gx, gy] = e.coolAt; look = null; sp *= 1.15; } }
    // In its own ground and you are not: it waits at the edge a while and lets the sun work on you.
    if (gx === null && !e.debt && !e.soft && e.kind !== 'glint' && !tgt.struct && !p.shade && e.shade && d < 7) { e.wait = (e.wait ?? 2.4) - dt; if (e.wait > 0 && !isShaded(e.x + Math.cos(look) * 1.1, e.y + Math.sin(look) * 1.1)) { gx = e.x + Math.cos(look + 1.57 * e.side) * 0.6; gy = e.y + Math.sin(look + 1.57 * e.side) * 0.6; sp *= 0.35; } } else if (p.shade) e.wait = 2.4;
    if (e.kind === 'tick' && gx === null && !e.shade) { // caught in the open: no fight in it, only running
      if (!(e.cool > 0)) { const s = nextShade(e.x, e.y, 12); e.cool = 0.3; e.coolAt = s && [s.x, s.y]; } e.cool -= dt; if (e.coolAt) [gx, gy] = e.coolAt; else { gx = e.x * 2 - p.x; gy = e.y * 2 - p.y; } look = null; sp *= 1.5; e.cd = Math.max(e.cd, 0.25);
    }
    const busy = G.enemies.filter(o => o !== e && !o.dead && o.act === 'attack' && o.ph === 'tell' && o.p < 0.75 && !o.debt && dist(o, p) < 8).length, tok = tgt.struct || busy < (e.kind === 'tick' ? 3 : 1);
    if (gx === null || (d < 2 && !(e.kind === 'tick' && !e.shade)) || (e.wait > 0 && !p.shade)) {
      const opts = (SET[e.kind]).filter(n => d - e.r <= MOVES[n].to && d - e.r >= MOVES[n].from && !(e.last === n && e.run >= 2 && SET[e.kind].length > 1 && n !== 'throw'));
      if (!opts.length && e.cd <= 0 && tok && d - e.r < 2.5) { e.run = 0; if (e.kind === 'gleaner' && Math.random() < 0.6) { hop(e, (Math.random() - 0.5) * 0.8); return; } } // same swing twice is enough: step out, then lunge
      if (e.cd <= 0 && tok && opts.length && Math.abs(angDiff(e.face, look ?? angTo(e, tgt))) < 0.7) { const n = opts[Math.random() * opts.length | 0]; e.run = e.last === n ? e.run + 1 : 1; e.last = n; startMove(e, n, MOVES[n]); return; }
      if (gx === null) { const want = e.cd <= 0.25 && tok ? 1.2 + e.r + (tgt.struct ? 0.4 : 0) : k.ring; if (d > want + 0.4 || (e.kind !== 'glint' && tok && e.cd <= 0.25 && d > want)) { gx = tgt.x; gy = tgt.y; } else if (d < want - 0.8) { gx = e.x * 2 - tgt.x; gy = e.y * 2 - tgt.y; sp *= 0.75; } else { const a = look + Math.PI / 2 * e.side; gx = e.x + Math.cos(a); gy = e.y + Math.sin(a); sp *= 0.42; if (Math.random() < dt * 0.35) e.side *= -1; } }
    }
  }
  if (e.first && gx !== null && e.soft) { const a = Math.atan2(gy - e.y, gx - e.x); if (isShaded(e.x + Math.cos(a) * 0.7, e.y + Math.sin(a) * 0.7)) gx = null; } // the first one won't follow you into the dark
  if (gx !== null && Math.hypot(gx - e.x, gy - e.y) > 0.25) { const a = Math.atan2(gy - e.y, gx - e.x) + (e.detour > 0 ? e.way * 1.45 : 0); e.vx = Math.cos(a) * sp; e.vy = Math.sin(a) * sp; e.face = turn(e.face, look ?? a, 7 * dt); if (e.act !== 'run') pose(e, 'run'); }
  else { if (look !== null) e.face = turn(e.face, look, 7 * dt); if (e.act !== 'idle') pose(e, 'idle'); }
}
export function updateEnemies(dt) {
  const p = G.player; p.sinceHit = (p.sinceHit ?? 9) + dt;
  for (const e of G.enemies) {
    e.t += dt; e.flash = Math.max(0, e.flash - dt * 7); if (e.dead || e.boss) continue; const k = KIND[e.kind], far = dist(e, p) > 34 && !e.debt; if (far) { e.vx = e.vy = 0; continue; }
    e.vx = e.vy = 0; const down = e.act === 'attack' && e.move === 'slab' && e.ph === 'recover'; e.shade = (e.kind === 'sexton' && !down) || isShaded(e.x, e.y); e.poise = Math.min(k.poise, e.poise + dt * k.poise * 0.12);
    const wasSoft = e.soft, sunny = e.kind === 'glint'; e.lit = e.shade === sunny ? (e.lit || 0) + dt : 0; e.soft = !e.debt && e.lit > 0.08; e.dazeCd = Math.max(0, (e.dazeCd || 0) - dt); e.shoved = Math.max(0, (e.shoved || 0) - dt); if (e.act !== 'stagger') e.dazed = false;
    if (e.soft && !wasSoft && !e.dazeCd && !e.dead && e.act !== 'stagger' && (e.shoved > 0 || e.act === 'hop' || (e.act === 'attack' && e.ph !== 'tell'))) dazzle(e);
    else if (e.soft && !wasSoft && !e.dazeCd && e.aggro && !sunny && p.shade && e.act === 'run' && dist(e, p) < 5) dazzle(e, 0.75); // you hold the dark, so it has to come through the light
    e.burn = e.debt || sunny ? 0 : clamp(e.burn + (e.shade ? -dt / 3 : dt / 10)); if (e.burn >= 1) { e.hp = Math.max(e.max * 0.15, e.hp - 4 * dt); if (Math.random() < dt * 7) paint.burst('smoke', e.x, e.y, { z: e.h * 0.8 }); }
    e.steady = Math.max(0, (e.steady || 0) - dt);
    if (e.act === 'stagger') { if (e.t > e.stagLen) { pose(e, 'idle'); e.cd = 0; if (e.kind === 'gleaner' && Math.random() < 0.6) hop(e); } }
    else if (e.act === 'hop') { const q = e.t / 0.34; e.vx = Math.cos(e.hopA) * 9 * (1 - q * 0.8); e.vy = Math.sin(e.hopA) * 9 * (1 - q * 0.8); if (q >= 1) { pose(e, 'idle'); e.cd = 0; } } else if (e.act === 'attack') { const tgt = goal(e) || p; if (runMove(e, tgt, dt) === 'done') e.cd = 0.3 + Math.random() * 0.7; } else think(e, k, dt);
    for (const o of G.enemies) if (o !== e && !o.dead) push(e, o, 0.5); if (!p.dead && p.act !== 'roll') push(e, p, 1); moveActor(e, dt);
    if (e.kind === 'sexton') setCaster('slab' + e.id, { x: e.x - Math.cos(e.face) * 0.55, y: e.y - Math.sin(e.face) * 0.55, w: 0.4, d: 2, rot: e.face, z0: 0.4, h: 3.2, moving: true });
  }
  G.enemies = G.enemies.filter(e => !e.dead); for (const b of G.bodies) b.t += dt; updateShots(dt);
}
function push(a, b, f) { const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 0.01, m = a.r + b.r; if (d < m) { a.x += dx / d * (m - d) * f; a.y += dy / d * (m - d) * f; } }
const patches = [];
function updateShots(dt) {
  const p = G.player;
  for (const s of G.shots) {
    s.t += dt; const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt, [bx, by] = blocked(nx, ny, 0.1), wall = Math.hypot(bx - nx, by - ny) > 0.01; s.x = nx; s.y = ny;
    if (!p.dead && Math.hypot(p.x - s.x, p.y - s.y) < p.r + s.r + 0.1) { if (hurt(p, s.dmg, { from: s.from, poise: 16, push: 4 })) s.gone = true; else { s.x += s.vx * 0.1; s.y += s.vy * 0.1; } }
    if (wall || s.t > 1.5) s.gone = true; if (s.gone) { paint.burst('shard', s.x, s.y, { z: 0.8 }); if (s.patch) { const poly = []; for (let i = 0; i < 9; i++) poly.push([s.x + Math.cos(i * 0.698) * 1.15, s.y + Math.sin(i * 0.698) * 1.15]); setGlare(s.id, { poly }); patches.push({ id: s.id, t: 2.4 }); } }
  }
  if (G.shots.some(s => s.gone)) G.shots = G.shots.filter(s => !s.gone); for (let i = patches.length; i--;) if ((patches[i].t -= dt) <= 0) { removeGlare(patches[i].id); patches.splice(i, 1); }
}
