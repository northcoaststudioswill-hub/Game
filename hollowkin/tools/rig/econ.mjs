// Economy trace every 2 minutes (needs, stores, Maws, flora, cultivation, task mix). WSEED=<world> node econ.mjs <minutes>
import './seedrand.mjs';
import { Sim } from '../../src/sim/sim.js';
const sim = new Sim({ seed: +(process.env.WSEED||1234), storyteller: 'deep' }); await sim.init();
const hm = sim.heartmound; if (!sim.placeStructure('maw', { x: hm.x + 4, y: hm.y, z: hm.z + 3 }).ok) sim.placeStructure('maw', { x: hm.x - 4, y: hm.y, z: hm.z + 2 });
sim.events.on('death', (c) => console.log(`   death ${(sim.time / 60).toFixed(1)} ${c.name} ${c.causeOfDeath || c.cause} at ${[c.pos.x, c.pos.y, c.pos.z].map((v) => v.toFixed(0))}`));
const mins = +process.argv[2] || 70;
for (let m = 1; m <= mins; m++) {
  for (let i = 0; i < 60 * 30; i++) sim.step();
  const kin = sim.creatures.filter((c) => c.alive);
  if (!kin.length) { console.log(m, 'all dead'); break; }
  const avg = (f) => (kin.reduce((a, c) => a + f(c), 0) / kin.length).toFixed(2);
  const maws = sim.structures.filter((s) => s.type === 'maw').map((s) => `${s.state[0]}${s.store.nectar || 0}/${(s.store.marrow || 0) + (s.store.fungus || 0)}`).join(' ');
  const flora = sim.flora.reduce((a, f) => a + (f.amount >= 1 ? Math.floor(f.amount) : 0), 0);
  const tasks = {}; for (const c of kin) { const k = c.task?.label || '-'; tasks[k] = (tasks[k] || 0) + 1; }
  if (m % 2 === 0 || kin.some((c) => c.needs.charge < 0.15)) console.log(`${m}m n${kin.length} ch ${avg((c) => c.needs.charge)} sat ${avg((c) => c.needs.saturation)} int ${avg((c) => c.needs.integrity)} store ${JSON.stringify(sim.heartmound.store)} maws ${maws} flora ${flora} cult ${sim.stats.cultivated||0} patches ${sim.flora.length} spread ${sim.stats.floraSpread||0} ${JSON.stringify(tasks)}`);
}
