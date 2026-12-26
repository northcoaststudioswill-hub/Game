// The player. Owner: Doyle.
import { G, C, clamp, dist, turn, angTo, angDiff, emit, on } from './state.js';
import { take, held } from './input.js';
import { blocked, MAP } from './map.js';
import { strike, slowmo } from './combat.js';
import { isShaded } from './shade.js';
import * as paint from './paint.js';
import { sfx } from './sound.js';
import { touchSave } from './save.js';

// tell, active, recover, damage, reach, arc, poise damage
export const HEADS = {
  sickle: { light: [0.15, 0.12, 0.22, 18, 2.0, 2.3, 16], heavy: [0.40, 0.14, 0.40, 42, 2.3, 2.7, 36] },
  hook: { light: [0.10, 0.10, 0.16, 13, 2.5, 1.5, 11], heavy: [0.32, 0.14, 0.34, 33, 3.3, 1.1, 26] },
  maul: { light: [0.27, 0.13, 0.32, 29, 2.0, 2.2, 32], heavy: [0.60, 0.15, 0.52, 72, 2.5, 2.7, 70] },
};
const COST = { light: 15, heavy: 28, dodge: 20 };
const set = (p, act) => { p.act = act; p.t = 0; p.ph = null; p.p = 0; };

export function stats() {
  const p = G.player, l = G.save.lvl || {}, m = 100 + (l.vigor || 0) * 12, s = 100 + (l.wind || 0) * 8;
  if (m > p.max) p.hp += m - p.max; p.max = m; p.maxStam = s; p.edge = 1 + (l.edge || 0) * 0.08; p.head = G.save.head;
}
// What were you doing when it killed you? The Parasol studies this.
export function habitOf(p, by) {
  if (p.act === 'flask' || p.lastFlask < 1.2) return 'heal';
  if (p.lastRoll < 1.3 && by) return angDiff(angTo(by, p), p.rollDir) * -1 > 0 ? 'left' : 'right';
  if (p.act === 'attack' || p.lastSwing < 0.7) return 'greedy';
  return 'still';
}
export function makePlayer() {
  const [x, y] = MAP.spawn;
  const p = G.player = { id: 'me', kind: 'player', x, y, vx: 0, vy: 0, kx: 0, ky: 0, face: 0, r: 0.38, h: 1.8, hp: 100, max: 100, stam: 100, maxStam: 100, edge: 1, head: 'sickle', act: 'idle', ph: null, p: 0, t: 0, combo: 0, flash: 0, burn: 0, shade: true, poise: 20, iframe: 0, seed: 1, rest: 0, lastRoll: 9, lastSwing: 9, lastFlask: 9, rollDir: 0, riposte: 0, lock: null };
  p.onDeath = o => {
    const by = o.from || null, habit = habitOf(p, by); set(p, 'dead'); p.dead = true; p.deadT = 0; p.lock = null; G.mode = 'dead'; slowmo(0.7);
    paint.burst('die', p.x, p.y, { mine: true }); sfx('death'); emit('death', { by, habit, name: by ? by.name || by.kind : 'the sun' });
  };
  p.onStagger = o => { p.poise = 20; if (p.act !== 'roll') { set(p, 'hurt'); p.hurtLen = o.heavy ? 0.6 : 0.36; } };
  stats(); return p;
}
export function respawn() {
  const p = G.player, w = MAP.wells.find(w => w.id === G.save.well) || MAP.wells[0];
  [p.x, p.y] = blocked(w.x, w.y + 1.1, p.r); stats();
  Object.assign(p, { hp: p.max, stam: p.maxStam, burn: 0, dead: false, kx: 0, ky: 0, iframe: 1 }); set(p, 'idle');
  G.cam.x = p.x; G.cam.y = p.y; G.mode = 'play'; emit('respawn');
}
on('dodged', ({ a, b }) => { // slipping through a blow at the last moment pays
  if (b !== G.player || b.dodgePaid) return; b.dodgePaid = true; b.stam = Math.min(b.maxStam, b.stam + 20); b.riposte = 1.5; slowmo(0.34); sfx('slip'); paint.burst('slash', b.x, b.y, { ang: b.face, mine: true });
});

function target(p) {
  if (p.lock && (p.lock.dead || dist(p.lock, p) > 14)) p.lock = null; if (p.lock) return p.lock;
  let best = null, bs = 1e9; const I = G.input, aim = Math.hypot(I.mx, I.my) > 0.2 ? Math.atan2(I.my, I.mx) : p.face;
  for (const e of G.enemies) { const d = dist(e, p) - e.r; if (e.dead || d > 4.2) continue; const s = d + Math.abs(angDiff(aim, angTo(p, e))) * 1.3; if (s < bs) { bs = s; best = e; } } return best;
}
function startAttack(p, k) {
  if (p.stam < 4) { sfx('empty'); emit('winded'); return false; }
  const again = p.sinceCombo < 0.55 && k === 'light'; p.combo = again ? (p.combo + 1) % 3 : 0; p.stam -= COST[k]; p.rest = p.shade ? 0.55 : 0.95; p.lastSwing = 0;
  set(p, 'attack'); p.move = k; p.ph = 'tell'; p.swing = new Set(); p.charge = 0; p.struck = false;
  let [a, b, c, dmg, reach, arc, poise] = HEADS[G.save.head]?.[k] || HEADS.sickle[k];
  if (k === 'light' && p.combo === 2) { a *= 1.35; c *= 1.4; dmg *= 1.45; poise *= 1.6; arc *= 0.7; reach += 0.3; }
  const rip = p.riposte > 0; p.riposte = 0; p.blind = G.t - (p.swingAt ?? -9) < 1.15 ? (p.blind || 0) + 1 : 1; p.swingAt = G.t; emit('swing'); p.atk = { a, b, c, dmg: dmg * p.edge, reach, arc, poise, heavy: k === 'heavy' || p.combo === 2 || rip, riposte: rip };
  const t = target(p), I = G.input; if (t) { p.face = angTo(p, t); p.gap = clamp(dist(p, t) - t.r - p.r - 0.7, 0, 1.9); }
  else { p.gap = 0.7; if (Math.hypot(I.mx, I.my) > 0.2) p.face = Math.atan2(I.my, I.mx); else if (!I.touch && I.mouseMoved) p.face = Math.atan2(I.ay - p.y, I.ax - p.x); }
  return true;
}
function startRoll(p) {
  if (p.stam < 4) { sfx('empty'); emit('winded'); return false; }
  const I = G.input; p.stam -= COST.dodge; p.rest = 0.5; set(p, 'roll'); p.dodgePaid = false; p.lastRoll = 0; p.blind = 0; if (Math.hypot(I.mx, I.my) > 0.2) p.face = Math.atan2(I.my, I.mx); p.rollDir = p.face;
  sfx('roll'); paint.burst('dust', p.x, p.y, { ang: p.face + Math.PI }); emit('roll'); return true;
}

export function updatePlayer(dt) {
  const p = G.player, I = G.input; p.t += dt; p.shade = isShaded(p.x, p.y);
  p.flash = Math.max(0, p.flash - dt * 7); p.lastRoll += dt; p.lastSwing += dt; p.lastFlask += dt; p.riposte = Math.max(0, p.riposte - dt); p.sinceCombo = (p.sinceCombo ?? 9) + dt;
  if (p.dead) { p.deadT += dt; if (p.deadT > 2.4) respawn(); return; } if (p.max !== 100 + (G.save.lvl.vigor || 0) * 12 || p.head !== G.save.head || p.lvlN !== G.save.lvl.edge + G.save.lvl.wind) { stats(); p.lvlN = G.save.lvl.edge + G.save.lvl.wind; }
  p.iframe = p.act === 'roll' ? (p.t > C.IFRAME[0] && p.t < C.IFRAME[1] ? 1 : 0) : Math.max(0, p.iframe - dt); p.poise = Math.min(20, p.poise + dt * 12);
  let vx = 0, vy = 0; const free = p.act === 'idle' || p.act === 'run', want = Math.hypot(I.mx, I.my), panel = !!G.ui.panel;
  if (take('lock')) { if (p.lock) p.lock = null; else { p.lock = G.enemies.filter(e => !e.dead && dist(e, p) < 12).sort((a, b) => dist(a, p) - dist(b, p))[0] || null; } }
  if ((p.rest -= dt) <= 0) p.stam = Math.min(p.maxStam, p.stam + C.STAM_REGEN * (p.shade ? 1 : C.SUN_REGEN) * dt);
  const cancel = p.act === 'attack' && p.ph === 'recover' && p.p > 0.3;
  if (!panel && (free || cancel) && take('dodge')) startRoll(p);
  else if (!panel && !G.ui.buildType && (free || (p.act === 'attack' && p.ph === 'recover' && p.p > 0.55))) { if (take('light')) startAttack(p, 'light'); else if (take('heavy')) startAttack(p, 'heavy'); }
  if (free && !panel && take('flask')) {
    if (G.save.flasks <= 0) { emit('say', { text: 'Your flask is dry. Rest at a well.' }); sfx('empty'); }
    else if (!p.shade) { emit('say', { text: 'It boils away in the sun. Drink in shade.' }); sfx('empty'); }
    else { set(p, 'flask'); p.drank = false; sfx('drink'); }
  }
  if (p.act === 'idle' || p.act === 'run') {
    const run = I.sprint && p.stam > 2 && want > 0.5, sp = panel ? 0 : (run ? C.SPRINT : C.WALK) * (p.burn >= 1 ? 0.88 : 1); vx = I.mx * sp; vy = I.my * sp; const mv = Math.hypot(vx, vy) > 0.3; p.sprint = run;
    if (run && mv && G.enemies.some(e => e.aggro)) { p.stam -= 14 * dt; p.rest = 0.3; }
    if (p.lock && !run) p.face = turn(p.face, angTo(p, p.lock), 14 * dt); else if (mv) p.face = turn(p.face, Math.atan2(vy, vx), 15 * dt);
    if (mv !== (p.act === 'run')) set(p, mv ? 'run' : 'idle'); if (mv) { p.step = (p.step || 0) + Math.hypot(vx, vy) * dt; if (p.step > 1.5) { p.step = 0; sfx('step', { shade: p.shade }); if (!p.shade || run) paint.burst('dust', p.x, p.y, { small: true }); } }
  } else if (p.act === 'roll') {
    const q = p.t / C.ROLL_TIME, v = C.ROLL_DIST / C.ROLL_TIME * 1.55 * (1 - q * 0.71); vx = Math.cos(p.rollDir) * v; vy = Math.sin(p.rollDir) * v; if (q >= 1) set(p, 'idle');
  } else if (p.act === 'attack') attack(p, dt, v => { vx += Math.cos(p.face) * v; vy += Math.sin(p.face) * v; });
  else if (p.act === 'flask') {
    vx = I.mx * 1.5; vy = I.my * 1.5; p.lastFlask = 0; if (!p.drank && p.t > 0.6) { p.drank = true; G.save.flasks--; touchSave(); p.hp = Math.min(p.max, p.hp + p.max * 0.45); paint.burst('heal', p.x, p.y, { z: 1 }); sfx('heal'); emit('drank'); } if (p.t > 0.9) set(p, 'idle');
  } else if (p.act === 'hurt' && p.t > (p.hurtLen || 0.36)) set(p, 'idle');
  else if ((p.act === 'rest' || p.act === 'gather') && (p.t > 0.8 || want > 0.3)) set(p, 'idle');
  p.vx = vx; p.vy = vy; const k = Math.exp(-9 * dt); p.kx *= k; p.ky *= k; [p.x, p.y] = blocked(p.x + (vx + p.kx) * dt, p.y + (vy + p.ky) * dt, p.r);
}
function attack(p, dt, push) {
  const k = p.atk; if (p.move === 'heavy' && p.ph === 'tell' && p.t >= k.a && held('heavy') && p.charge < 0.65) { p.t = k.a; p.charge += dt; p.p = 1; if (p.charge >= 0.65) { sfx('ready'); p.flash = 0.5; } return; }
  const t = p.t; if (t < k.a) { p.ph = 'tell'; p.p = t / k.a; const L = target(p); if (L && dist(L, p) < 5) p.face = turn(p.face, angTo(p, L), 6 * dt); }
  else if (t < k.a + k.b) {
    if (!p.struck) { p.struck = true; sfx(k.heavy ? 'swingheavy' : 'swing'); } p.ph = 'active'; p.p = (t - k.a) / k.b; push(p.gap / k.b + 0.6); const c = 1 + (p.charge >= 0.65 ? 0.6 : p.charge * 0.5);
    const n = p.swing.size; strike(p, { reach: k.reach, arc: k.arc, dmg: k.dmg * c, poise: k.poise * c, heavy: k.heavy, riposte: k.riposte, heavy0: p.move === 'heavy', hit: p.swing }, G.enemies); if (p.swing.size > n) p.gap = 0;
  } else if (t < k.a + k.b + k.c) { p.ph = 'recover'; p.p = (t - k.a - k.b) / k.c; p.sinceCombo = 0; } else { set(p, 'idle'); p.sinceCombo = 0; }
}
