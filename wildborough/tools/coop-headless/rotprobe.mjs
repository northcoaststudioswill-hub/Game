// For each listed prop: the footprint spread at its current turn, and the turn (nearest to its current one, or facing
// downhill) that gives the least spread. Spread = highest minus lowest ground under its footprint.
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three'); const W = new URL('../../src', import.meta.url).pathname;
const { createWorld, PROP_COLLIDE } = await import(W + '/world/world.js'); const L = await import(W + '/world/layout.js');
const w = createWorld(new THREE.Scene()); const H = w.height;
const ids = process.argv[2].split(',').map(Number);
const spread = (type, x, z, rot) => { const c = PROP_COLLIDE[type]; let lo = 1e9, hi = -1e9; const co = Math.cos(rot), si = Math.sin(rot);
  const pts = c[0] === 'circle' ? [...Array(8)].map((_, k) => [Math.sin(k * 0.785) * c[1], Math.cos(k * 0.785) * c[1]]) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * c[1], b * c[2]]);
  for (const [ax, az] of pts) { const h = H(x + ax * co + az * si, z - ax * si + az * co); lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo; };
for (const i of ids) { const [type, x, z, rot] = L.PROPS[i];
  const gx = H(x + 1, z) - H(x - 1, z), gz = H(x, z + 1) - H(x, z - 1); const down = Math.atan2(-gx, -gz); // facing downhill: (sin r, cos r) = -grad
  let best = rot, bs = 1e9; for (let r = 0; r < 6.283; r += 0.05) { const s = spread(type, x, z, r); const dr = Math.abs(Math.atan2(Math.sin(r - rot), Math.cos(r - rot))); if (s + dr * 0.05 < bs) { bs = s + dr * 0.05; best = r; } }
  console.log(i, type, x, z, 'rot', rot.toFixed(2), 'spread', spread(type, x, z, rot).toFixed(2), '| best', best.toFixed(2), spread(type, x, z, best).toFixed(2), '| downhill', down.toFixed(2), spread(type, x, z, down).toFixed(2), 'slope', Math.hypot(gx, gz).toFixed(2)); }
process.exit(0);
