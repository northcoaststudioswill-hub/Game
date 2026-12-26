// The Parasol and the Lamplighter. Owner: Doyle.
import { G, clamp, dist, angTo, angDiff, turn, emit, on } from './state.js';
import { MAP, blocked } from './map.js';
import { slowmo, shake, hurt } from './combat.js';
import { setCaster, removeCaster, setGlare, removeGlare, isShaded, inConvex } from './shade.js';
import { makeActor, startMove, runMove, moveActor, pose, spawn } from './enemies.js';
import * as paint from './paint.js';
import { sfx, bossMusic } from './sound.js';

import * as net from './net.js';

const DAY = 20 * 3600e3; // a fallen boss gets up after 20 hours
export const BOSS = {
  parasol: { name: 'The Parasol', hp: 720, r: 0.75, h: 3.1, sp: 2.5, poise: 130, glass: 220, mass: 5 },
  lamplighter: { name: 'The Heliostat', hp: 780, r: 0.7, h: 2.9, sp: 2.4, poise: 140, glass: 300, mass: 5 },
};
const M = {
  sweep: { tell: 0.75, act: 0.2, rec: 0.95, reach: 3.5, arc: 3.0, dmg: 24, poise: 30, lunge: 1.4, from: 0, to: 4.2 },
  stab: { tell: 0.65, act: 0.2, rec: 1.0, reach: 2.6, arc: 0.8, dmg: 28, poise: 30, lunge: 4.6, from: 2.2, to: 8, heavy: true },
  twirl: { tell: 0.95, act: 0.3, rec: 1.25, reach: 3.7, arc: 7, dmg: 26, poise: 30, lunge: 0.5, from: 0, to: 3, heavy: true },
  lance: { tell: 0.85, act: 0.32, rec: 0.95, reach: 2.4, arc: 0.7, dmg: 32, poise: 34, lunge: 8, from: 3, to: 14, heavy: true },
  jab: { tell: 0.42, act: 0.14, rec: 0.5, reach: 3.1, arc: 0.8, dmg: 16, poise: 18, lunge: 1.6, from: 0, to: 4 },
  bloom: { tell: 1.15, act: 0.2, rec: 2.4, reach: 4.4, arc: 7, dmg: 34, poise: 50, lunge: 0, from: 0, to: 5, heavy: true, thump: true },
  pole: { tell: 0.7, act: 0.2, rec: 0.95, reach: 3.3, arc: 2.6, dmg: 24, poise: 30, lunge: 1.8, from: 0, to: 4.4 },
  volley: { tell: 0.9, act: 0.12, rec: 0.9, from: 3.5, to: 16, shot: { n: 3, sp: 9.5, dmg: 15, fan: 0.3, patch: true } },
  sear: { tell: 1.2, act: 0.8, rec: 1.1, from: 2, to: 16, track: 1.2 },
  shards: { tell: 0.8, act: 0.12, rec: 0.85, from: 2.5, to: 16, shot: { n: 5, sp: 10.5, dmg: 15, fan: 0.3 } },
  dash: { tell: 0.55, act: 0.24, rec: 0.8, reach: 2.2, arc: 1.5, dmg: 24, poise: 28, lunge: 6.5, from: 2.5, to: 9 },
  slam: { tell: 1.05, act: 0.16, rec: 1.4, reach: 3.2, arc: 7, dmg: 34, poise: 50, lunge: 3, from: 0, to: 5, heavy: true, thump: true },
};
const SETS = { parasol: [['sweep', 'stab', 'twirl'], ['sweep', 'lance', 'jab', 'bloom', 'stab']], lamplighter: [['pole', 'volley', 'sear'], ['pole', 'dash', 'shards', 'slam', 'jab']] };
// The mime: what it says it saw, and what beats it.
const MIME = {
  left: ['It mimes your last death: you rolled left.', 'Not left this time.'], right: ['It mimes your last death: you rolled right.', 'Not right this time.'],
  greedy: ['It mimes your last death: one swing too many.', 'Hands down. Let it miss.'], heal: ['It mimes your last death: you stopped to drink.', 'Get close instead.'], still: ['It mimes your last death: you stood there.', 'Move.'],
};
let boss = null, away = 0;
const downUntil = kind => (G.save.bosses?.[kind]?.at ?? +G.save.bosses?.[kind] ?? 0) + DAY;
export const isDown = kind => { const t = downUntil(kind); return t > DAY && t > G.now; };

export function summon(kind) {
  const k = BOSS[kind], a = MAP.arenas[kind], p = G.player, dx = a.x - p.x, dy = a.y - p.y, l = Math.hypot(dx, dy) || 1, d = Math.min(6, a.r * 0.5);
  boss = makeActor(kind, a.x + dx / l * d, a.y + dy / l * d, k, { boss: true, name: k.name, phase: 1, open: true, mirror: kind === 'lamplighter', aggro: true, seed: 7, vuln: 1, tally: { left: 0, right: 0 } });
  boss.face = angTo(boss, p); boss.tally = { left: 0, right: 0, greedy: 0, heal: 0, still: 0 }; boss.intro = 1.6; away = 0; pose(boss, 'idle');
  boss.onStagger = () => { boss.poise = k.poise; trip(boss, 1.8, 1.4); }; boss.onDeath = () => fall(kind);
  G.enemies.push(boss); G.ui.boss = boss; bossMusic(1); sfx('boss'); emit('boss', { kind, name: k.name }); return boss;
}
function clear() { G.holo = null; if (!boss) return; removeCaster('parasol'); removeGlare('lamp'); G.enemies = G.enemies.filter(e => e !== boss); boss = null; G.ui.boss = null; bossMusic(0); }
function fall(kind) {
  const b = boss; if (!b || b.dead) return; b.dead = true; slowmo(1.6); shake(14); sfx('bossdown'); for (let i = 0; i < 6; i++) paint.burst('die', b.x + Math.cos(i) * 0.8, b.y + Math.sin(i) * 0.8, { z: i * 0.4, big: true });
  G.bodies.push({ id: b.id, kind, x: b.x, y: b.y, face: b.face, seed: 7, name: b.name, glass: BOSS[kind].glass, t: 0, state: 'fresh', boss: true }); clear(); emit('bossdown', { kind, glass: BOSS[kind].glass, x: b.x, y: b.y });
}
on('respawn', clear); on('rest', clear);
function trip(b, secs, vuln) { pose(b, 'stagger'); b.tripped = true; b.stagLen = secs; b.vuln = vuln; b.study = null; removeGlare('lamp'); paint.burst('trip', b.x, b.y, {}); sfx('trip'); shake(7); }

on('roll', () => { if (boss) { const p = G.player, s = angDiff(angTo(boss, p), p.rollDir); boss.tally[s < 0 ? 'left' : 'right']++; if (boss.study) boss.study.rolled = s < 0 ? 'left' : 'right'; } });
on('hit', ({ a, b }) => { if (!boss) return; if (b === boss && boss.study) boss.study.swung = true; if (b === G.player && a === boss) { boss.study && (boss.study.hit = true); } });

// ---- The Rehearsal (Parasol only) ----
function rehearse(b) {
  let h = b.phase === 1 ? G.save.lastDeath?.habit : Object.entries(b.tally).sort((x, y) => y[1] - x[1])[0]; if (Array.isArray(h)) h = h[1] > 1 ? h[0] : null; if (!MIME[h]) return false;
  pose(b, 'mime'); b.mime = h; b.study = { h, rolled: null, swung: false, hit: false, drank: false }; emit('say', { text: b.phase === 1 ? MIME[h][0] : `It has been watching you roll ${h}.`, sub: MIME[h][1], ms: 2600 }); sfx('mime'); return true;
}
// It projects you: a hologram making your old mistake, on the side you made it.
function project(b) {
  const p = G.player, h = b.mime, k = (b.t % 1.0) / 1.0, a = angTo(b, p), side = h === 'left' ? -1 : 1, q = clamp((k - 0.15) / 0.5), roll = h === 'left' || h === 'right', c = Math.cos(a), s = Math.sin(a), f = 3.2, o = roll ? side * (q * 2.6 - 0.4) : 0;
  const act = roll ? (q > 0 && q < 1 ? 'roll' : 'idle') : h === 'greedy' ? 'attack' : h === 'heal' ? 'flask' : 'idle';
  G.holo = { ...p, id: 'holo', ghost: true, scale: 1.35, x: b.x + c * f - s * o, y: b.y + s * f + c * o, face: roll && act === 'roll' ? a + side * Math.PI / 2 : a + Math.PI, act, move: 'light', combo: k > 0.5 ? 1 : 0, ph: act === 'attack' ? (k % 0.5 < 0.2 ? 'tell' : k % 0.5 < 0.32 ? 'active' : 'recover') : null, p: act === 'attack' ? (k % 0.5 < 0.2 ? k % 0.5 / 0.2 : k % 0.5 < 0.32 ? (k % 0.5 - 0.2) / 0.12 : (k % 0.5 - 0.32) / 0.18) : 0, t: act === 'roll' ? q * 0.52 : act === 'flask' ? k * 0.9 : b.t, flash: 0, burn: 0, hp: 100, shade: true, dead: false };
}
function opener(b) { // the answer to your habit: one swing, thrown to the side you used to go
  const h = b.study.h, side = h === 'left' ? -1 : 1; b.studied = true;
  if (h === 'left' || h === 'right') startMove(b, 'sweep', M.sweep, { tell: 0.9, act: 0.34, reach: 5.2, arc: 2.5, off: side * 1.15, rec: 0.7, lunge: 1.6, dmg: 28 });
  else if (h === 'greedy') startMove(b, 'twirl', M.twirl, { tell: 1.5, reach: 4, rec: 0.7 });
  else if (h === 'heal') startMove(b, 'stab', M.stab, { tell: 1.5, lunge: 9, reach: 2.4, rec: 0.7, min: 6 });
  else startMove(b, 'stab', M.stab, { tell: 0.9, lunge: 7, rec: 0.7, track: 9 });
}
function judge(b) { // did you break the habit?
  const s = b.study, p = G.player; b.studied = false; b.study = null; if (!s || s.hit || p.dead) return;
  const broke = s.h === 'left' || s.h === 'right' ? s.rolled !== s.h : s.h === 'greedy' ? !s.swung : s.h === 'heal' ? !s.drank : !!s.rolled || dist(b, p) > 4;
  if (broke) { trip(b, 3, 2); slowmo(0.5); emit('say', { text: 'It learned the wrong thing.', sub: 'Now.', ms: 2200 }); emit('brokehabit', { habit: s.h }); }
}
on('drank', () => { if (boss?.study) boss.study.drank = true; });

function phase2(b) {
  b.phase = 2; b.burn = 0; pose(b, 'mimeless'); b.act = 'idle'; b.cd = 1.2; b.poise = 200; paint.burst('bloom', b.x, b.y, { big: true }); shake(10); slowmo(0.5); sfx('phase'); bossMusic(2);
  if (b.kind === 'parasol') { b.open = false; b.needMime = true; emit('say', { text: 'It folds the canopy.', sub: 'The shade is a thin line now.', ms: 2600 }); }
  else { b.mirror = false; removeGlare('lamp'); for (let i = 0; i < 4; i++) paint.burst('shard', b.x, b.y, { z: 2, ang: i * 1.6 }); emit('say', { text: 'The mirror breaks.', sub: 'One sun again. It is not pleased.', ms: 2600 }); }
}
function pick(b, d) {
  const all = SETS[b.kind][b.phase - 1].filter(n => d >= M[n].from && d <= M[n].to), ok = all.filter(n => n !== b.last); const from = ok.length ? ok : all; if (!from.length) return null; b.uses ||= {};
  from.sort((x, y) => (b.uses[x] || 0) + Math.random() * 1.6 - (b.uses[y] || 0) - Math.random() * 1.6); const n = from[0]; b.uses[n] = (b.uses[n] || 0) + 1; b.last = n; return n;
}
// Pylons stop it: hide behind one and the light ends there.
function beamLen(b, c, s) { for (let l = 1.6; l < 17; l += 0.5) { const x = b.x + c * l, y = b.y + s * l, q = blocked(x, y, 0.05); if (Math.abs(q[0] - x) + Math.abs(q[1] - y) > 0.001) return l + 0.2; } return 17; }
function beam(b, dt) { // the second sun: a slow finger of light from the mirror
  const sear = b.act === 'attack' && b.move === 'sear', p = G.player, on = b.mirror && b.act !== 'stagger' && !b.soft; if (!on) { removeGlare('lamp'); return; }
  b.aim ??= b.face; const rate = sear ? (b.ph === 'active' ? 1.35 : 0.5) : 0.55; b.aim = turn(b.aim, angTo(b, p), rate * dt);
  const c = Math.cos(b.aim), s = Math.sin(b.aim), w0 = 0.4, w1 = sear && b.ph === 'active' ? 1.3 : 2.1, L = b.reach = beamLen(b, c, s), at = (f, r) => [b.x + c * f - s * r, b.y + s * f + c * r], poly = [at(0.9, -w0), at(L, -w1), at(L, w1), at(0.9, w0)]; setGlare('lamp', { poly }); b.beam = { aim: b.aim, hot: sear && b.ph === 'active' };
  if (!p.dead && b.beam.hot && inConvex(poly, p.x, p.y)) { b.tick = (b.tick || 0) - dt; if (b.tick <= 0) { b.tick = 0.3; hurt(p, 8, { from: b, poise: 3, push: 1 }); p.burn = clamp(p.burn + 0.12); } }
}
export function updateBosses(dt) {
  const p = G.player; if (G.holo && boss?.act !== 'mime') G.holo = null;
  if (!boss) { if (!p.dead && G.mode === 'play') for (const kind in BOSS) { const a = MAP.arenas[kind]; if (a && !isDown(kind) && Math.hypot(p.x - a.x, p.y - a.y) < a.r * 0.8) { summon(kind); break; } } return; }
  const b = boss, k = BOSS[b.kind], a = MAP.arenas[b.kind], d = dist(b, p); b.vx = b.vy = 0; b.sinceHit = (b.sinceHit ?? 9) + dt; b.cd -= dt; b.shade = isShaded(b.x, b.y); b.soft = b.kind === 'lamplighter' && b.shade && isShaded(b.x, b.y - 0.6); b.poise = Math.min(b.phase === 2 ? k.poise : k.poise, b.poise + dt * 9);
  if (Math.hypot(p.x - a.x, p.y - a.y) > a.r + 7) { away += dt; if (away > 2.5) { clear(); return; } } else away = 0;
  if (b.act !== 'stagger') { b.vuln = 1; b.tripped = false; } if (b.phase === 1 && b.hp <= b.max * 0.52 && b.act !== 'stagger') phase2(b);
  if (b.intro > 0) { b.intro -= dt; b.face = turn(b.face, angTo(b, p), 3 * dt); if (b.intro <= 0 && b.kind === 'parasol') b.needMime = true; }
  else if (p.dead) { if (b.act !== 'idle') pose(b, 'idle'); }
  else if (b.act === 'stagger') { if (b.t > b.stagLen) { pose(b, 'idle'); b.cd = 0.4; b.vuln = 1; b.tripped = false; } }
  else if (b.act === 'mime') { b.face = turn(b.face, angTo(b, p), 3 * dt); project(b); if (b.t > 1.9) { G.holo = null; if (d > 5.5) { b.vx = Math.cos(b.face) * 4.5; b.vy = Math.sin(b.face) * 4.5; if (b.t > 3.4) opener(b); } else opener(b); } }
  else if (b.act === 'attack') { const st = b.studied, bl = b.move === 'bloom'; if (bl) b.open = b.ph !== 'tell'; const r = runMove(b, p, dt); if (st && b.ph === 'recover' && b.studied) judge(b); if (r === 'done') { if (b.phase === 2) b.open = b.kind === 'parasol' ? false : b.open; b.cd = (b.phase === 2 ? 0.45 : 0.75) + Math.random() * 0.5; b.chain = b.phase === 2 && b.move !== 'bloom' && Math.random() < 0.3; if (b.chain) b.cd = 0.1; } }
  else {
    b.face = turn(b.face, angTo(b, p), 4 * dt); if (b.needMime && b.cd <= 0) { b.needMime = false; if (rehearse(b)) return; }
    if (b.cd <= 0) { const n = pick(b, Math.max(0, d - b.r)); if (n) { startMove(b, n, M[n]); return; } }
    const want = b.cd > 0 ? 3.4 : 1.5, sp = k.sp * (b.phase === 2 ? 1.3 : 1) * (d > 7 ? 1.4 : 1); let g = b.face; if (d < want - 0.5) g += Math.PI; else if (d < want + 0.6) g += Math.PI / 2 * b.side; const mul = d >= want + 0.6 ? 1 : 0.5; b.vx = Math.cos(g) * sp * mul; b.vy = Math.sin(g) * sp * mul; if (Math.random() < dt * 0.4) b.side *= -1; if (b.act !== 'run') pose(b, 'run');
  }
  moveActor(b, dt); const q = Math.hypot(b.x - a.x, b.y - a.y); if (q > a.r) { b.x = a.x + (b.x - a.x) * a.r / q; b.y = a.y + (b.y - a.y) * a.r / q; }
  if (!p.dead && p.act !== 'roll' && b.act !== 'stagger') { const m = b.r + p.r; if (d < m) { p.x = b.x + (p.x - b.x) / (d || 1) * m; p.y = b.y + (p.y - b.y) / (d || 1) * m; } }
  if (b.kind === 'parasol') {
    const f = b.tripped; if (b.open && !f) setCaster('parasol', { x: b.x, y: b.y, r: 3.2, z0: 2.8, h: 3.1, moving: true }); else setCaster('parasol', { x: b.x, y: b.y, r: 0.55, z0: 0, h: 4.2, moving: true });
  } else beam(b, dt);
}

// ---- Everyone in the arena is hurting the same machine ----
on('hit', ({ a, b, dmg }) => { if (a === G.player && b === boss && G.peers.length) net.bossHit?.(b.kind, dmg); });
on('peerhit', ({ kind, dmg }) => { if (!boss || boss.kind !== kind || boss.dead) return; boss.hp -= clamp(dmg, 0, 400); boss.flash = 0.6; paint.burst('hit', boss.x, boss.y, { z: 1.6 }); if (boss.hp <= 0) { boss.hp = 0; fall(kind); } });
on('bossnews', ({ kind }) => { if (boss?.kind === kind && !boss.dead) fall(kind); });
