// Owner: Fitzgerald. In the Glare the three suits you owe most walk to your walls, by name.
import { G, on, emit, dist } from './state.js';
import { spawn } from './enemies.js';
import { blocked } from './map.js';
import { sfx } from './sound.js';
import { hasBase } from './base.js';
import { collectors, owe } from './ledger.js';
import { touchSave } from './save.js';

let raid = null, eager = 0;
export function addDebt(body, amt) { G.save.debts = owe(G.save.debts, body, amt, Date.now()); G.save.stripped++; touchSave(); return G.save.debts.at(-1); }
export function closeDebt(id) { G.save.debts = G.save.debts.filter((d) => d.id !== id); if (G.save.base) G.save.base.debts = G.save.debts; touchSave(); }

on('kill', ({ e }) => { if (e?.debt) { const id = e.debt.id || e.debt; closeDebt(id); emit('say', `${e.name} is off your account for good`); } });

function begin(early) {
  if (raid || !G.save.debts.length) return;
  const goal = hasBase() ? G.save.base : G.player, list = (early ? G.save.debts.slice(0, 1).map((d) => ({ ...d, strength: 0.8 })) : collectors(G.save.debts, Date.now())).filter((d) => !G.enemies.some((e) => e.debt?.id === d.id));
  if (!list.length) return;
  const from = Math.atan2(G.sun.dy, G.sun.dx); // they walk in out of the light
  raid = { t: 0 };
  list.forEach((d, i) => {
    const a = from + Math.PI + (i - (list.length - 1) / 2) * 0.35, r = 15 + i * 2, [x, y] = blocked(goal.x + Math.cos(a) * r, goal.y + Math.sin(a) * r, 0.6);
    spawn(d.kind, x, y, { debt: d, name: d.name, mul: d.strength });
  });
  sfx('raid'); G.save.seen.raid = 1; touchSave(); emit('raid', { names: list.map((d) => d.name), base: hasBase(), early });
}
function leave(e, why) { // it has what it came for, or the light has dropped
  if (why) { closeDebt(e.debt.id); emit('say', `${e.name} took what it was owed`); }
  G.enemies = G.enemies.filter((q) => q !== e);
}
export function updateDebts(dt) {
  if (G.sun.glare > 0.35 && !raid) begin();
  // The very first collector does not wait: a minute after your first screen stands, you learn what screens are for.
  if (!raid && !G.save.seen.raid && G.save.debts.length && G.save.base?.structs.some((s) => s.kind === 'screen')) { if (!G.enemies.some((e) => e.aggro)) eager += dt; if (eager > 40) begin(true); }
  if (!raid) return;
  raid.t += dt;
  if (G.sun.glare > 0.02 || raid.t < 20) return;
  for (const e of G.enemies.filter((q) => q.debt && !q.dead)) if (dist(e, G.player) > 9) leave(e); // shade is back; they can wait
  if (!G.enemies.some((e) => e.debt && !e.dead)) raid = null;
}
// enemies.js walks them in and swings. When a collector has broken what it is owed, it goes.
on('wallhit', ({ s, dmg, by }) => {
  if (!s.mine) return;
  const e = G.enemies.find((q) => q.debt && !q.dead && q.name === by); if (!e) return;
  e.took = (e.took || 0) + dmg; if (e.took >= 60 * (e.debt.strength || 1)) leave(e, true);
});
