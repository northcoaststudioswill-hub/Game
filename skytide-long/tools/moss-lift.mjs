// The galleon's lift: somebody stands, walks or waits on the loading stage. Is he taken along?   NODE=1 node tools/moss-lift.mjs   (Moss)
import { openGame } from './lib.mjs'; const g = await openGame({ level: 'wrecks', q: 'low' }); console.log(await g.eval(() => {
  const P = G.player, V = G.THREE.Vector3, out = [], X = 84.4; let up = 0, bad = 0, n = 0; const toStick = (wx, wz) => { const y = G.cam.yaw, s = Math.sin(y), c = Math.cos(y); return { x: -c * wx + s * wz, y: s * wx + c * wz }; };
  const hx = [], hz = []; for (let x = 74; x < 90; x += .25) if (G.physics.groundAt(x, 45.95, 11, .6)) hx.push(x); for (let z = 0; z < 14; z += .25) if (G.physics.groundAt(81, 45.95, z, .6)) hz.push(z); out.push('stage x ' + hx[0] + ' to ' + hx.at(-1) + ', z ' + hz[0] + ' to ' + hz.at(-1));
  for (const phase of [0, 1.6, 3.2, 4.8]) for (const z of [2.4, 4.4, 5.6, 7.2, 8.8, 10.6]) for (const x of [79.5, 81.5, 83.5]) { n++;
    P.teleport(new V(x, 45.8, z), 0); P.health = 4; G.test.run(phase + .01, {}); let top = -99, low = 99, first = 0, t = 0; for (; t < 13; t += .1) { G.test.run(.1, {}); top = Math.max(top, P.pos.y); low = Math.min(low, P.pos.y); if (!first && P.pos.y > 57) { first = t; break; } }
    if (first) up++; if (low < 45.2) { bad++; out.push(`  FELL phase ${phase} x ${x} z ${z} lowest ${low.toFixed(1)}`); } }
  out.push(`stands still, up within 13 s: ${up} of ${n}, lost: ${bad}`); return out.join('\n'); })); await g.close(); process.exit(0);
