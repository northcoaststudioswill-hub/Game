// Walk a test body along steep nav edges and count those the body physics cannot cross.
// usage: node edgeprobe.mjs [worldSeed=1234] [radius from Heartmound=999] [min height change=0.5]
import { Sim } from '../../src/sim/sim.js';
import { stepBody } from '../../src/sim/creature.js';
const seed = +(process.argv[2] || 1234), R = +(process.argv[3] || 999), MINDH = +(process.argv[4] || 0.5);
const sim = new Sim({ seed, storyteller: 'deep' }); await sim.init();
const nav = sim.nav, hm = sim.heartmound;
const c = { pos: { x: 0, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, heading: 0, grounded: true, stats: { distance: 0 }, traits: [] };
let tried = 0, fail = 0; const bad = []; const byKind = {};
for (let id = 0; id < nav.h.length; id++) {
  if (Number.isNaN(nav.h[id])) continue;
  const a = nav.pos(id); if (Math.hypot(a.x - hm.x, a.z - hm.z) > R) continue;
  nav.neighbors(id, (nid) => {
    const b = nav.pos(nid); const dh = b.y - a.y; if (Math.abs(dh) < MINDH) return;
    tried++;
    c.pos.x = a.x; c.pos.y = a.y; c.pos.z = a.z; c.vel.x = c.vel.y = c.vel.z = 0; c.heading = Math.atan2(b.x - a.x, b.z - a.z);
    let okk = false;
    for (let t = 0; t < 3 / sim.dt; t++) {
      const dx = b.x - c.pos.x, dz = b.z - c.pos.z;
      if (Math.hypot(dx, dz) < 0.3 && Math.abs(c.pos.y - b.y) < 0.5) { okk = true; break; }
      stepBody(sim, c, dx, dz, 2.2, sim.dt);
    }
    const diag = Math.abs(b.x - a.x) > 0.5 && Math.abs(b.z - a.z) > 0.5;
    const k = (diag ? 'diag ' : 'axis ') + (dh > 0 ? 'up ' : 'down ') + (Math.abs(dh) > 1.15 ? '>1.15' : Math.abs(dh) > 0.9 ? '0.9-1.15' : '<0.9');
    byKind[k] = byKind[k] || [0, 0]; byKind[k][0]++;
    if (!okk) { fail++; byKind[k][1]++; if (bad.length < 12) bad.push(`${a.x},${a.y.toFixed(2)},${a.z} -> ${b.x},${b.y.toFixed(2)},${b.z} dh ${dh.toFixed(2)}`); }
  });
}
console.log(`seed ${seed}: tried ${tried} edges |dh|>=${MINDH}, failed ${fail}`);
for (const k of Object.keys(byKind).sort()) console.log('  ', k, byKind[k][0], 'fail', byKind[k][1]);
console.log(bad.join('\n'));
