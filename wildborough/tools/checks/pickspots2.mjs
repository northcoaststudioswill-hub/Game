const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three'); const W = new URL('../../src', import.meta.url).pathname;
const { createWorld } = await import(W + '/world/world.js'); const L = await import(W + '/world/layout.js');
const w = createWorld(new THREE.Scene()); const n = new THREE.Vector3();
// [label, anchorX, anchorZ, [[type, r], ...]]
const plan = JSON.parse(process.argv[2]);
const taken = [];
for (const [label, ax, az, items] of plan) {
  for (const [type, r] of items) {
    let best = null;
    for (let d = 3; d < (+process.env.DMAX || 22) && !best; d += 1.5) for (let a = 0; a < 24 && !best; a++) {
      const x = Math.round((ax + Math.sin(a / 24 * 6.283 + d) * d) * 2) / 2, z = Math.round((az + Math.cos(a / 24 * 6.283 + d) * d) * 2) / 2;
      const h = w.height(x, z); if (h < 0.5 || h > (+process.env.HMAX || 99)) continue;
      if (w.terrain.normal(x, z, n).y < 0.93) continue;
      let bad = false; for (let k = 0; k < 8 && !bad; k++) { const xx = x + Math.sin(k) * (r + 2), zz = z + Math.cos(k) * (r + 2); if (w.terrain.isRoad(xx, zz) || w.height(xx, zz) < (+process.env.HMIN2 || 0.3)) bad = true; }
      if (bad || w.terrain.isRoad(x, z)) continue;
      if (w.col.near(x, z, r + 6, 'world').some((c) => c.type === 'circle' ? Math.hypot(x - c.x, z - c.z) < c.r + r + 1.4 : Math.hypot(x - c.x, z - c.z) < Math.max(c.hx, c.hz) + r + 1.4)) continue;
      if (taken.some(([tx, tz, tr]) => Math.hypot(tx - x, tz - z) < tr + r + 1.2)) continue;
      if (L.DISCOVERIES.some((dd) => Math.hypot((dd.x ?? dd[1]) - x, (dd.z ?? dd[2]) - z) < 4)) continue;
      best = [x, z];
    }
    if (best) { taken.push([...best, r]); console.log(JSON.stringify([label, type, ...best, +w.height(...best).toFixed(2)])); } else console.log('NONE', label, type);
  }
}
process.exit(0);
