// Where do the town's own cars actually go? Wheels off the road, wheels on the plaza, time stuck. node --import ./reg.mjs trafficaudit.mjs [seconds]
import { start } from './common.mjs';
const { ROADS, ROAD_WIDTH } = await import('../../src/world/layout.js'); const { ROAD_POINTS } = await import('../../src/world/terrain.js');
const S = await start({}), g = S.g, p = S.P(0); g.state.hour = 10; p.teleport(20, g.groundAt(20, 60, 50, 'world'), 60, 'world'); S.step(10);
const all = Object.values(ROAD_POINTS).flat(), dist = (x, z) => { let m = 1e9; for (const q of all) m = Math.min(m, Math.hypot(q[0] - x, q[1] - z)); return m; };
const N = +(process.argv[2] || 240) * 6, R = {};
for (let i = 0; i < N; i++) { S.step(10); g.state.hour = 10; for (const t of g.traffic.list) { const v = t.v, r = R[v.type] = R[v.type] || { n: 0, off: 0, plaza: 0, stuck: 0, worst: 0, at: '', ends: 0, d: 0 }, c = Math.cos(v.yaw), s = Math.sin(v.yaw); let o = 0, pl = false;
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = v.x + c * a * v.spec.hw + s * b * v.spec.hl * 0.7, z = v.z - s * a * v.spec.hw + c * b * v.spec.hl * 0.7; o = Math.max(o, dist(x, z) - ROAD_WIDTH / 2); if (Math.hypot(x, z - 10) < 15) pl = true; }
  r.n++; if (o > 0.3) r.off++; if (o > r.worst) { r.worst = o; r.at = `${v.x.toFixed(0)},${v.z.toFixed(0)}`; } if (pl) { r.plaza++; } if (Math.abs(v.speed) < 0.3) r.stuck++; if (r.dir !== undefined && r.dir !== t.dir) r.ends++; r.dir = t.dir; } }
for (const [k, r] of Object.entries(R)) console.log(`${k}: off the road ${(r.off / r.n * 100).toFixed(1)}%  worst ${r.worst.toFixed(2)} m at ${r.at}  near plaza ${(r.plaza / r.n * 100).toFixed(1)}%  standing ${(r.stuck / r.n * 100).toFixed(1)}%  turned round ${r.ends}`); process.exit();
