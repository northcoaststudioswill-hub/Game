// node --import ./reg.mjs spot.mjs x,z x,z ...  — walks all eight ways from each spot (world), reports how far each went
import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out; g.state.hour = 10; S.step(5);
for (const a of process.argv.slice(2)) { const [x, z] = a.split(',').map(Number); const p = S.P(0); const res = [];
  for (let k = 0; k < 8; k++) { S.place(0, x, z, 0); S.step(5); const x0 = p.pos.x, z0 = p.pos.z; S.stick(0, Math.sin(k * Math.PI / 4), -Math.cos(k * Math.PI / 4)); S.step(60); S.stick(0, 0, 0); S.step(5); res.push(Math.hypot(p.pos.x - x0, p.pos.z - z0).toFixed(1)); }
  const near = g.npcs.list.filter((n) => n.loc === 'world' && Math.hypot(n.pos.x - x, n.pos.z - z) < 2).map((n) => n.id);
  out(`${a}: ${res.join(' ')} npcs near: ${near.join(',')}`); }
process.exit(0);
