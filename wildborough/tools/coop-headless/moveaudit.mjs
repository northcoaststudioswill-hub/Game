// Moving day, every route: one of you walks straight to the door, the other just holds on. node --import ./reg.mjs moveaudit.mjs shard of
import { start } from './common.mjs';
const S = await start({}), g = S.g, P = [S.P(0), S.P(1)], sh = +process.argv[2] || 0, of = +process.argv[3] || 1; g.state.hour = 10; S.step(10);
const jobs = new Map(); for (let i = 0; i < 500; i++) { g.state.moving = null; g.moving.roll(); const J = g.state.moving; if (J && !J.none) jobs.set(`${g.npcs.byId[J.npc].def.home}>${g.npcs.byId[J.to].def.home}`, { ...J }); }
const keys = [...jobs.keys()].sort(); let ok = 0, wall = 0; const bad = [];
for (let i = sh; i < keys.length; i += of) { g.moving.clear(); const J = g.state.moving = { ...jobs.get(keys[i]) }; g.moving.show(); g.state.hour = 10;
  S.place(0, J.x + 1.2, J.z, -Math.PI / 2); S.place(1, J.x - 1.2, J.z, Math.PI / 2); S.step(5); S.press(0, 'x'); S.step(20); S.press(1, 'x'); S.step(20);
  if (g.moving.held.length !== 2) { bad.push(keys[i] + ' (never lifted)'); continue; }
  let q = ''; for (let k = 0; k < 150 && !g.state.moving.done && g.moving.held.length === 2; k++) { S.walk({ 0: { x: J.tx, z: J.tz } }, { maxS: 0.6, stop: 1 }); q = `lead ${P[0].pos.x.toFixed(1)},${P[0].pos.z.toFixed(1)} partner ${P[1].pos.x.toFixed(1)},${P[1].pos.z.toFixed(1)} held ${g.moving.held.length} after ${k}`; } S.step(20);
  g.state.moving.done ? ok++ : g.moving.held.length === 2 ? wall++ : bad.push(`${keys[i]} ended: ${q}`); for (const p of P) g.moving.release(p); }
console.log(`${ok} delivered, ${wall} led into a wall but still held, ${bad.length} dropped: ${bad.join('; ')}`); process.exit();
