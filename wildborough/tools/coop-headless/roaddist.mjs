// How far each prop's edge is from the nearest road's centre line, in metres, against that road's half width.
const W = new URL('../../src', import.meta.url).pathname;
const { ROAD_POINTS } = await import(W + '/world/terrain.js'); const L = await import(W + '/world/layout.js'); const { PROP_COLLIDE } = await import(W + '/world/world.js');
const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; let t = l ? ((x - ax) * dx + (z - az) * dz) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
const SKIP = new Set(['lamppost', 'streetTree', 'bunting', 'mast', 'raceFlag', 'pier', 'fountain', 'fountainWater', 'washline', 'umbrella', 'gate']);
L.PROPS.forEach(([type, x, z], i) => { if (SKIP.has(type)) return; const c = PROP_COLLIDE[type]; const r = !c ? 0.3 : c[0] === 'circle' ? c[1] : Math.min(c[1], c[2]);
  let best = null; for (const [name, p] of Object.entries(ROAD_POINTS)) for (let k = 0; k < p.length - 1; k++) { const d = seg(x, z, p[k][0], p[k][1], p[k + 1][0], p[k + 1][1]); if (!best || d - p.width / 2 < best.e) best = { e: d - p.width / 2, name, d }; }
  if (best.e - r < 0.3) console.log(i, type, x.toFixed(1), z.toFixed(1), best.name, 'edge gap', (best.e - r).toFixed(2)); });
process.exit(0);
