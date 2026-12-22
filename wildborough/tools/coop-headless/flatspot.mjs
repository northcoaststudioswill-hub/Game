// For each listed prop: the nearest spot (up to DMAX m away) where its footprint lies on near-level ground (spread < MAXS),
// off the road and clear of every collider but its own.
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three'); const W = new URL('../../src', import.meta.url).pathname;
const { createWorld, PROP_COLLIDE } = await import(W + '/world/world.js'); const L = await import(W + '/world/layout.js');
const w = createWorld(new THREE.Scene()); const H = w.height; const MAXS = +(process.env.MAXS || 0.15), DMAX = +(process.env.DMAX || 10);
const ids = process.argv[2].split(',').map(Number);
const spread = (type, x, z, rot) => { const c = PROP_COLLIDE[type]; let lo = 1e9, hi = -1e9; const co = Math.cos(rot), si = Math.sin(rot);
  const pts = c[0] === 'circle' ? [...Array(8)].map((_, k) => [Math.sin(k * 0.785) * c[1], Math.cos(k * 0.785) * c[1]]) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * c[1], b * c[2]]);
  for (const [ax, az] of pts) { const h = H(x + ax * co + az * si, z - ax * si + az * co); lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo; };
for (const i of ids) { const [type, x0, z0, rot] = L.PROPS[i]; const c = PROP_COLLIDE[type]; const R = c[0] === 'circle' ? c[1] : Math.hypot(c[1], c[2]);
  let best = null;
  for (let d = 0.5; d <= DMAX && !best; d += 0.5) for (let a = 0; a < 32 && !best; a++) {
    const x = Math.round((x0 + Math.sin(a / 32 * 6.283) * d) * 2) / 2, z = Math.round((z0 + Math.cos(a / 32 * 6.283) * d) * 2) / 2;
    if (H(x, z) < 0.6 || spread(type, x, z, rot) > MAXS) continue;
    let road = false; for (const [dx, dz] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]]) if (w.terrain.isRoad(x + dx, z + dz)) road = true; if (road) continue;
    const near = w.col.near(x, z, R + 0.6, 'world').filter((q) => Math.hypot(q.x - x0, q.z - z0) > 0.05);
    let hit = false; for (const q of near) { const dd = q.type === 'circle' ? Math.hypot(x - q.x, z - q.z) - q.r : Math.max(Math.abs(x - q.x) - (q.hx || 0) * 1.42, Math.abs(z - q.z) - (q.hz || 0) * 1.42); if (dd < R + 0.4) hit = true; }
    if (!hit) best = [x, z, +spread(type, x, z, rot).toFixed(2), d];
  }
  console.log(i, type, x0, z0, '->', JSON.stringify(best)); }
process.exit(0);
