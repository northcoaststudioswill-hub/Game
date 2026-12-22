// For each listed prop: where it would stand if pushed straight out from the nearest road to just past the road's edge.
const W = new URL('../../src', import.meta.url).pathname;
const { ROAD_POINTS } = await import(W + '/world/terrain.js'); const L = await import(W + '/world/layout.js'); const { PROP_COLLIDE } = await import(W + '/world/world.js');
for (const i of process.argv[2].split(',').map(Number)) { const [type, x, z] = L.PROPS[i]; const c = PROP_COLLIDE[type]; const r = c[0] === 'circle' ? c[1] : Math.max(c[1], c[2]);
  let best = null; for (const [name, p] of Object.entries(ROAD_POINTS)) for (let k = 0; k < p.length - 1; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1]; const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; let t = l ? ((x - ax) * dx + (z - az) * dz) / l : 0; t = Math.max(0, Math.min(1, t)); const qx = ax + dx * t, qz = az + dz * t; const d = Math.hypot(x - qx, z - qz); if (!best || d - p.width / 2 < best.e) best = { e: d - p.width / 2, name, qx, qz, d, w: p.width }; }
  const ux = (x - best.qx) / (best.d || 1), uz = (z - best.qz) / (best.d || 1), D = best.w / 2 + r + 0.5;
  console.log(i, type, x, z, best.name, '->', (Math.round((best.qx + ux * D) * 2) / 2), (Math.round((best.qz + uz * D) * 2) / 2)); }
process.exit(0);
