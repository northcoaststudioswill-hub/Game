// Owner: Fitzgerald. In the Glare your three largest debts walk to your walls, by name.
import { G, on, emit, dist, angTo, turn } from './state.js';
import { spawn } from './enemies.js';
import { blocked } from './map.js';
import { sfx } from './sound.js';
import { hasBase, damageStructure, myStatics } from './base.js';
import { weakest } from './settle.js';
import { collectors, owe } from './ledger.js';
import { touchSave } from './save.js';

const REACH_WALL = 1.7, SWING = 1.7, SPEED = { gleaner: 2.4, glint: 2.2, sexton: 1.7, tick: 3.2 };
let raid = null; // {left, target}
export function addDebt(body, amt) { G.save.debts = owe(G.save.debts, body, amt, Date.now()); G.save.stripped++; touchSave(); return G.save.debts.at(-1); }
export function closeDebt(id) { G.save.debts = G.save.debts.filter((d) => d.id !== id); if (G.save.base) G.save.base.debts = G.save.debts; touchSave(); }

on('kill', ({ e }) => { if (e?.debt) { const id = e.debt.id || e.debt; closeDebt(id); emit('say', `${e.name} is settled for good`); } });
on('respawn', () => { for (const e of G.enemies) if (e.debt) e.aggro = false; });

function begin() {
  if (raid || !G.save.debts.length) return;
  const goal = hasBase() ? G.save.base : G.player, list = collectors(G.save.debts, Date.now()).filter((d) => !G.enemies.some((e) => e.debt?.id === d.id));
  if (!list.length) return;
  const from = Math.atan2(G.sun.dy, G.sun.dx); // they walk in out of the light
  raid = { t: 0 };
  list.forEach((d, i) => {
    const a = from + Math.PI + (i - (list.length - 1) / 2) * 0.35, r = 15 + i * 2, [x, y] = blocked(goal.x + Math.cos(a) * r, goal.y + Math.sin(a) * r, 0.6);
    spawn(d.kind, x, y, { debt: d, name: d.name, mul: d.strength });
  });
  sfx('raid'); emit('raid', { names: list.map((d) => d.name), base: hasBase() });
}
function leave(e, why) { // it has what it came for, or the light has dropped
  if (why) { closeDebt(e.debt.id); emit('say', `${e.name} took what it was owed`); }
  G.enemies = G.enemies.filter((q) => q !== e);
}
export function updateDebts(dt) {
  if (G.sun.glare > 0.35 && !raid) begin();
  if (!raid) return;
  raid.t += dt;
  const mine = G.enemies.filter((e) => e.debt && !e.dead && !e.boss);
  if (G.sun.glare < 0.02 && raid.t > 20) { for (const e of mine) if (!e.aggro) leave(e); if (!mine.length) raid = null; }
  if (!hasBase()) { for (const e of mine) if (!e.aggro) walk(e, G.player, dt); return; }
  const s = weakest(G.save.base, myStatics()), wall = s && G.structures.find((q) => q.mine && q.sid === s.id);
  for (const e of mine) {
    if (e.aggro || !wall || (e.act !== 'idle' && e.act !== 'run')) continue;
    if (dist(e, wall) > REACH_WALL + 0.3) { walk(e, wall, dt); continue; }
    e.face = turn(e.face, angTo(e, wall), 8 * dt); e.swingT = (e.swingT || 0) + dt;
    // Same wind-up, strike and recovery it would use on you: you can read it from across the yard.
    const q = e.swingT / SWING; e.raiding = q < 0.45 ? { ph: 'tell', p: q / 0.45 } : q < 0.56 ? { ph: 'active', p: (q - 0.45) / 0.11 } : { ph: 'recover', p: (q - 0.56) / 0.44 };
    if (q > 0.5 && !e.hitWall) { e.hitWall = true; damageStructure(wall.id, 9 * (e.debt.strength || 1), e.name); e.took = (e.took || 0) + 9; }
    if (q >= 1) { e.swingT = 0; e.hitWall = false; e.raiding = null; if (e.took >= 45) leave(e, true); }
  }
}
function walk(e, to, dt) {
  const a = angTo(e, to), v = SPEED[e.kind] || 2.2; e.raiding = null;
  e.face = turn(e.face, a, 6 * dt); e.vx = Math.cos(e.face) * v; e.vy = Math.sin(e.face) * v;
  [e.x, e.y] = blocked(e.x + e.vx * dt, e.y + e.vy * dt, e.r); e.act = 'run'; e.t = e.walkT = (e.walkT || 0) + dt;
}
