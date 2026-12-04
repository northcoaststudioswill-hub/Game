// Walls in every seep on world 1234 and reports whether the chorus digs back to water. node watercut.mjs
import { Sim } from '../../src/sim/sim.js';
import { MAT } from '../../src/config.js';
const sim = new Sim({ seed: 1234, storyteller: 'deep' }); await sim.init();
for (let i = 0; i < 60*30; i++) sim.step();
const hm = sim.heartmound;
for (const p of sim.pools) { for (let a = 0; a < 6.28; a += 0.35) for (const r of [3.2, 4.4]) sim.field.modifySphere(p.edge.x + Math.cos(a) * r, p.edge.y + 0.6, p.edge.z + Math.sin(a) * r, 1.5, 'deposit', Infinity, MAT.STONE);
  sim.field.modifySphere(p.edge.x, p.edge.y + 1, p.edge.z, 1.4, 'carve', Infinity); }
const reach = () => { const t = sim.nav.nearest(hm.x, hm.y + 0.3, hm.z, 3); return sim.pools.map((p) => { const e = sim.nav.nearest(p.edge.x, p.edge.y, p.edge.z, 1); return e >= 0 && t >= 0 && sim.nav.pathBetween(t, e, 12000) ? 1 : 0; }).join(''); };
const oc = sim.chronicle.bind(sim); sim.chronicle = (t, ...r) => { if (/seep|water/.test(t)) console.log('CHR', (sim.time/60).toFixed(1), t); return oc(t, ...r); };
for (let i = 0; i < 2*60*30; i++) sim.step();
console.log('after seal', reach(), 'des', sim.designations.filter(d=>!d.done).length);
for (let m = 0; m < 8; m++) { for (let i = 0; i < 60*30; i++) sim.step(); const st = sim.flags.init||{}; console.log(`${(sim.time/60).toFixed(0)}m reach ${reach()} waterDes ${st.waterDes} open ${sim.designations.some(d=>d.id===st.waterDes&&!d.done)} sat ${(sim.creatures.filter(c=>c.alive).reduce((a,c)=>a+c.needs.saturation,0)/sim.livingCount()).toFixed(2)} alive ${sim.livingCount()}`); }
