// Anything solid standing on a road? Walks a van-width circle along every road and lists what it touches.
import { start } from './common.mjs';
const { ROAD_POINTS } = await import('../../src/world/terrain.js'); const S = await start({}), g = S.g; let n = 0; const seen = new Set();
const R = 2.7, hit = (c, x, z) => { if (c.type === 'circle') return Math.hypot(c.x - x, c.z - z) < c.r + R; const dx = x - c.x, dz = z - c.z, k = Math.cos(c.rot || 0), s = Math.sin(c.rot || 0), lx = Math.abs(dx * k - dz * s) - c.hx, lz = Math.abs(dx * s + dz * k) - c.hz; return Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) < R; };
const cols = g.world.col.list || g.world.col.items || Object.values(g.world.col).find(Array.isArray), veh = new Set(g.vehicles.list.map((v) => v.col));
for (const [name, pts] of Object.entries(ROAD_POINTS)) { if (pts.lane) continue; for (const [x, z, y] of pts) for (const c of cols) { if (c.ghost || veh.has(c) || (c.loc && c.loc !== 'world') || seen.has(c) || c.y1 < y + 0.4 || c.y0 > y + 2.5 || !hit(c, x, z)) continue; seen.add(c); n++; console.log(`${name} (${x.toFixed(0)},${z.toFixed(0)}): ${c.type} at ${c.x.toFixed(1)},${c.z.toFixed(1)} r ${(c.r || Math.max(c.hx, c.hz)).toFixed(2)} h ${(c.y1 - y).toFixed(1)} ${c.id || c.name || c.tag || ''}`); } }
console.log(`${n} solid things on the roads`); process.exit();
