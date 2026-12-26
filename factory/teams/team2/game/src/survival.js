// Owner: Fitzgerald. Sun on skin, things in the ground, bodies, wells, and what you spend glass on.
import { G, on, emit, dist, clamp } from './state.js';
import { MAP } from './map.js';
import { take } from './input.js';
import { sfx } from './sound.js';
import * as paint from './paint.js';
import * as base from './base.js';
import { boneIn, LOCKER_CAP } from './settle.js';
import * as net from './net.js';
import { addDebt, closeDebt } from './debts.js';
import { STRIP, BURY, BURY_SECONDS, price, nameFor, shortName } from './ledger.js';
import { touchSave } from './save.js';

const FILL = 14, EMPTY = 3, BURN_DPS = 4, COOL = 60, REGROW = 12 * 60000;
export const YIELD = { bone: 2, glass: 2 }, PARTS = 3; // composite you get out of a stripped suit
export const HEAD = {
  sickle: { name: 'Arc cutter', glass: 0, bone: 0, note: 'Even. Forgives a late dodge' },
  hook: { name: 'Mag-hook', glass: 90, bone: 8, note: 'Fast and long, but light' },
  maul: { name: 'Breaching hammer', glass: 160, bone: 14, note: 'Slow. Breaks anything standing' },
};
export const LEVELS = {
  vigor: { name: 'Coolant loop', note: 'You last longer' }, wind: { name: 'Air scrubber', note: 'More breath to swing and roll' }, edge: { name: 'Tool charge', note: 'Every hit goes deeper' },
};
const total = () => { const l = G.save.lvl; return l.vigor + l.wind + l.edge; };
export const levelCost = () => Math.round(24 * Math.pow(1.27, total()));
export function applyStats() {
  const p = G.player, l = G.save.lvl, was = p.max;
  p.max = 100 + 12 * l.vigor; p.maxStam = 100 + 8 * l.wind; // player.js reads the same levels
  if (p.max > was) p.hp += p.max - was; p.hp = Math.min(p.hp, p.max);
}
export function levelUp(k) { const c = levelCost(); if (G.save.glass < c) return false; G.save.glass -= c; G.save.lvl[k]++; applyStats(); sfx('level'); touchSave(); return true; }
export function takeHead(k) {
  const h = HEAD[k], s = G.save;
  if (!s.heads.includes(k)) { if (s.glass < h.glass || s.bone < h.bone) return false; s.glass -= h.glass; s.bone -= h.bone; s.heads.push(k); }
  s.head = k; sfx('build'); touchSave(); return true;
}
export function payDebt(d) { const c = price(d, Date.now()); if (G.save.glass < c) return false; G.save.glass -= c; closeDebt(d.id); sfx('bury'); return true; }
export function stash(way) { const s = G.save; if (way > 0) { s.lockGlass += s.glass; s.glass = 0; } else { s.glass += s.lockGlass; s.lockGlass = 0; } sfx('glass'); touchSave(); }

let started = false;
function start() {
  if (started) return; started = true; applyStats(); G.player.hp = G.player.max;
  const d = G.save.drop; if (d) G.drops.push({ ...d, mine: true });
}
on('play', start); on('newsave', () => { applyStats(); G.drops = G.drops.filter((d) => !d.mine); if (G.save.drop) G.drops.push({ ...G.save.drop, mine: true }); });
on('death', ({ by, habit }) => {
  const s = G.save, p = G.player, who = by?.name || by?.kind || 'sun';
  s.lastDeath = { by: who, habit, at: Date.now() };
  if (s.glass || s.bone) { // what you dropped last time is gone; this is the only shadow you have
    s.drop = { id: 'mine', x: p.x, y: p.y, glass: s.glass, bone: s.bone, by: who }; G.drops = G.drops.filter((d) => !d.mine); G.drops.push({ ...s.drop, mine: true, owner: s.name });
    s.glass = 0; s.bone = 0; net.setStain(s.drop);
  }
  G.ui.buildType = null; pending = null; touchSave();
});
on('respawn', () => { applyStats(); G.player.hp = G.player.max; G.save.flasks = G.save.maxFlasks; G.bodies.length = 0; });
on('bossdown', ({ kind, glass, x, y }) => { net.bossFell(kind); if (glass) gain('glass', glass, x ?? G.player.x, y ?? G.player.y); G.bodies = G.bodies.filter((b) => !b.boss); });

// ------------------------------------------------------------------ the sun
function burn(dt) {
  const p = G.player;
  if (!p.dead) {
    p.cool = Math.max(0, (p.cool || 0) - dt);
    if (p.shade) p.burn = Math.max(0, p.burn - dt / EMPTY); else if (!p.cool) p.burn = Math.min(1, p.burn + dt / FILL);
    if (p.burn >= 1 && !p.shade && !p.cool) {
      p.hp -= BURN_DPS * dt; p.smoke = (p.smoke || 0) + dt; if (p.smoke > 0.25) { p.smoke = 0; paint.burst('burn', p.x, p.y, { z: 1 }); }
      if (p.hp <= 0) { p.hp = 0; p.onDeath({ sun: true }); }
    }
  }
  const shift = Math.floor(Date.now() / 7200000); // every suit is still signed to someone; crews rotate every two hours
  for (const e of G.enemies) if (!e.name && !e.boss && e.kind !== 'tick') e.name = nameFor(e.kind + Math.round(e.hx ?? e.x) + ',' + Math.round(e.hy ?? e.y) + shift);
}

// ------------------------------------------------------------------ what your hand would find
function nearest() {
  const p = G.player; let best = null;
  const see = (x, y, r, o) => { const d = Math.hypot(x - p.x, y - p.y) - (o.w || 0); if (d < r && (!best || d < best.d)) best = { ...o, x, y, d }; };
  for (const b of G.bodies) if (b.state === 'fresh') see(b.x, b.y, 1.7, { do: 'body', b, w: 0.4, z: 0.5 });
  if (best) return best;
  if (G.enemies.some((e) => e.aggro && dist(e, p) < 6)) return null; // hands are busy
  for (const w of MAP.wells) see(w.x, w.y, 2.3, { do: 'well', w0: w, z: 0.8 });
  for (const n of MAP.nodes) if (n.left > 0) see(n.x, n.y, 1.5, { do: 'node', n, z: 0.9 });
  for (const s of G.structures) {
    if (s.type === 'locker') see(s.x, s.y, 1.7, { do: s.mine ? 'locker' : s.home ? 'note' : 'gift', s, z: 1.3, w: 0.2 });
    else if (s.hp < s.max * 0.75) see(s.x, s.y, 1.6, { do: 'mend', s, z: 1.6 });
  }
  return best;
}
const LABEL = {
  body: (t) => t.b.kind === 'tick' ? { tap: `Strip the Mite: ${Math.round(t.b.glass * STRIP)} glass` } : t.b.debt ? { tap: `Take back ${Math.round(t.b.glass * STRIP)} glass` } : { tap: `Strip: ${Math.round(t.b.glass * STRIP)} glass, ${PARTS} composite. ${shortName(t.b.name)} will come for it`, hold: `Sign off: ${Math.max(1, Math.round(t.b.glass * BURY))} glass, nothing owed` },
  well: (t) => ({ tap: `Rest at ${t.w0.name}` }), node: (t) => ({ tap: `Cut ${t.n.kind === 'bone' ? 'composite' : 'glass'}` }), locker: () => ({ tap: 'Open your locker' }),
  note: (t) => ({ tap: `Read what ${t.s.byName.split(' ')[0]} left` }), gift: (t) => ({ tap: `Put 3 composite in ${t.s.byName}'s locker` }), mend: (t) => ({ tap: `Mend ${t.s.mine ? '' : t.s.byName.split(' ')[0] + "'s "}${t.s.type}: 1 composite` }),
};
let pending = null, cutT = 0;
const key = (t) => t && t.do + (t.b?.id || t.n?.id || t.s?.id || t.w0?.id);
function hands(dt) {
  const p = G.player, I = G.input, busy = p.dead || p.act === 'attack' || p.act === 'roll' || p.act === 'hurt';
  if (G.ui.buildType) { pending = null; G.ui.prompt = null; if ((take('use') || take('light')) && !busy) base.tryPlace(); return; }
  const t = busy ? null : nearest();
  G.ui.prompt = t ? { ...LABEL[t.do](t), x: t.x, y: t.y, z: t.z, progress: 0, kind: t.do } : null;
  cutT -= dt;
  if (!t) { pending = null; take('use'); return; }
  if (t.do === 'node' && I.useHeld > 0 && cutT <= 0) { cutT = 0.42; take('use'); cut(t.n); return; }
  if (take('use')) pending = { k: key(t), t: 0 };
  if (!pending) return;
  if (pending.k !== key(t)) { pending = null; return; }
  if (t.do !== 'body' || t.b.debt || t.b.kind === 'tick') { pending = null; act(t); return; }
  pending.t += dt;
  if (I.useHeld > 0) { G.ui.prompt.progress = clamp((pending.t - 0.18) / (BURY_SECONDS - 0.18)); if (pending.t >= BURY_SECONDS) { pending = null; bury(t.b); } }
  else { const quick = pending.t < 0.35; pending = null; if (quick) strip(t.b); }
}
function gain(kind, n, x, y) { G.save[kind] += n; paint.burst(kind, x, y, { n, z: 0.8 }); sfx(kind); emit('gain', { kind, n }); touchSave(); }
function cut(n) {
  n.left--; gain(n.kind, YIELD[n.kind], n.x, n.y); G.player.face = Math.atan2(n.y - G.player.y, n.x - G.player.x); emit('gather', { n });
  if (n.left <= 0) G.save.nodes[n.id] = Date.now();
}
function strip(b) {
  const g = Math.round(b.glass * STRIP); b.state = 'stripped'; gain('glass', g, b.x, b.y);
  const owed = !b.debt && b.kind !== 'tick'; // a Mite is not a suit: nobody is signed to it
  if (owed) gain('bone', PARTS, b.x, b.y);
  const debt = !owed ? null : addDebt(b, g); sfx('strip'); emit('strip', { b, debt });
}
function bury(b) {
  b.state = 'buried'; gain('glass', Math.max(1, Math.round(b.glass * BURY)), b.x, b.y); G.save.buried++; G.player.cool = COOL; G.player.burn = 0;
  net.addCairn({ x: +b.x.toFixed(2), y: +b.y.toFixed(2), name: b.name }); paint.burst('bury', b.x, b.y, { z: 0 }); sfx('bury'); emit('bury', { b });
  G.bodies = G.bodies.filter((q) => q !== b);
}
function act(t) {
  if (t.do === 'body') return strip(t.b);
  if (t.do === 'well') return restAt(t.w0);
  if (t.do === 'locker') return openPanel('locker');
  if (t.do === 'note') { const k = 'home:' + t.s.home, first = !G.save.seen[k]; G.save.seen[k] = 1;
    if (first) { gain('bone', 4, t.s.x, t.s.y); gain('glass', 6, t.s.x, t.s.y); }
    return openPanel('note', { id: t.s.home, first });  }
  if (t.do === 'mend') { if (!base.mendWall(t.s)) emit('say', 'You have no composite'); return; }
  if (t.do === 'gift') { if (G.save.bone < 3) return emit('say', 'You have no composite to spare'); G.save.bone -= 3; net.act(t.s.plot, 'feed', { bone: 3 }); sfx('build'); emit('say', `${t.s.byName} will see your name on it`); touchSave(); }
}
function restAt(w) {
  const p = G.player, s = G.save; s.well = w.id; if (!s.wells.includes(w.id)) s.wells.push(w.id);
  p.hp = p.max; p.stam = p.maxStam; p.burn = 0; s.flasks = s.maxFlasks; G.bodies.length = 0;
  paint.burst('heal', p.x, p.y, { z: 0.6 }); sfx('rest'); emit('rest', { well: w }); touchSave(); openPanel('well', w.id);
}
export function openPanel(name, arg) { G.ui.panel = name; G.ui.arg = arg; G.mode = 'panel'; G.ui.prompt = null; emit('panel', name); }
export function closePanel() { G.ui.panel = null; if (G.mode === 'panel') G.mode = 'play'; emit('panel', null); }
export { boneIn, LOCKER_CAP };

/** Your cutter works on other people's walls too. It costs them at most a third of a base a day, and it costs you a name on your account. */
let swung = null;
function vandal() {
  const p = G.player; if (p.act !== 'attack') { swung = null; return; } if (p.ph !== 'active' || swung === p.t || swung) return;
  const s = G.structures.find((q) => q.plot && !q.mine && Math.hypot(q.x - p.x, q.y - p.y) < 2.2 && Math.cos(Math.atan2(q.y - p.y, q.x - p.x) - p.face) > 0.4); if (!s) return;
  swung = true; const dmg = p.move === 'heavy' ? 16 : 8, whole = s.hp; sfx('hit'); base.damageStructure(s.id, dmg, G.save.name);
  if (!G.save.debts.some((d) => d.from === s.plot)) { const d = addDebt({ name: `${s.byName} by proxy`, kind: 'gleaner' }, 18); d.from = s.plot; emit('say', { text: `You owe ${s.byName}`, sub: 'Break a wall and a suit comes to collect for its owner', ms: 5000 }); }
  if (whole <= dmg) gain('bone', 2, s.x, s.y);
}
let slow = 0;
export function updateSurvival(dt) {
  start(); burn(dt); hands(dt); vandal();
  const p = G.player;
  if (!p.dead) for (const d of G.drops) if (d.mine && dist(d, p) < 1.3) {
    G.save.glass += d.glass; G.save.bone += d.bone; G.save.drop = null; G.drops = G.drops.filter((q) => q !== d); net.setStain(null);
    paint.burst('shadow', d.x, d.y, { z: 0.8 }); sfx('recover'); emit('recover', d); touchSave(); break;
  }
  if ((slow += dt) > 1) {
    slow = 0; const now = Date.now();
    for (const n of MAP.nodes) { const at = G.save.nodes[n.id]; if (at === undefined) continue; if (now - at > REGROW) { delete G.save.nodes[n.id]; n.left = 3; } else n.left = 0; }
    for (const b of G.bodies) b.t = (b.t || 0) + 1; if (G.bodies.some((b) => b.t > 150)) G.bodies = G.bodies.filter((b) => b.t <= 150);
    if (take('panel')) openPanel('ledger');
  }
}
