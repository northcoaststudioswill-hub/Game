// Traces kin that die of hunger or thirst, with their last tasks and blacklists. WSEED=<world> node thirst.mjs
import { Sim } from '../../src/sim/sim.js';
for (let run = 0; run < 6; run++) {
  const sim = new Sim({ seed: +(process.env.WSEED||1234), storyteller: 'deep' }); await sim.init();
  const hm = sim.heartmound; if (!sim.placeStructure('maw', { x: hm.x + 4, y: hm.y, z: hm.z + 3 }).ok) sim.placeStructure('maw', { x: hm.x - 4, y: hm.y, z: hm.z + 2 });
  const hist = new Map(); let n = 0;
  sim.events.on('death', (c) => {
    const cause = c.causeOfDeath || c.cause;
    if (cause === 'desiccation' || cause === 'starvation') { n++; console.log(`run${run} t${(sim.time / 60).toFixed(1)} ${c.name} ${cause} pos ${[c.pos.x, c.pos.y, c.pos.z].map((v) => v.toFixed(0))} pools ${sim.pools.length} food ${sim.foodStock()} last: ${(hist.get(c.id) || []).slice(-10).join(' | ')}`); }
  });
  for (let i = 0; i < 120 * 60 * 30 && n < 3; i++) {
    sim.step();
    if (i % 150 === 0) for (const c of sim.creatures) if (c.alive) { const h = hist.get(c.id) || []; h.push(`${c.task?.label || c.task?.key || '-'}${c.needs.saturation < 0.25 ? '(T' + c.needs.saturation.toFixed(2) + ')' : ''}${c.needs.charge < 0.25 ? '(H' + c.needs.charge.toFixed(2) + ')' : ''}${Object.keys(c.blacklist).filter((k) => c.blacklist[k] > sim.time && /eat|drink|pool|nect/.test(k)).join('/')}`); if (h.length > 30) h.shift(); hist.set(c.id, h); }
  }
  if (n >= 3) break;
}
