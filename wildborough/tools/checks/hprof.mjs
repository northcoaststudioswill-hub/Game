const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three'); const W = new URL('../../src', import.meta.url).pathname;
const { createWorld } = await import(W + '/world/world.js'); const w = createWorld(new THREE.Scene()); const n = new THREE.Vector3();
const [x0, z0] = process.argv.slice(2).map(Number);
for (let z = z0 - 24; z <= z0 + 24; z += 4) { let row = ''; for (let x = x0 - 40; x <= x0 + 40; x += 4) { const h = w.height(x, z); row += h < 0 ? ' ~' : h < 2.5 ? (w.terrain.normal(x, z, n).y > 0.93 ? ' s' : ' /') : (w.terrain.isRoad(x, z) ? ' =' : ' .'); } console.log(String(z).padStart(4), row); }
process.exit(0);
