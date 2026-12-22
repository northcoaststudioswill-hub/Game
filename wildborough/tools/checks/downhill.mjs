const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three'); const W = new URL('../../src', import.meta.url).pathname;
const { createWorld } = await import(W + '/world/world.js'); const w = createWorld(new THREE.Scene());
for (const s of process.argv.slice(2)) { const [x, z] = s.split(',').map(Number); let best = 0, bh = 1e9; for (let a = 0; a < 32; a++) { const r = a / 32 * 6.2832; let h = 0; for (const d of [20, 40, 60]) h += w.height(x + Math.sin(r) * d, z + Math.cos(r) * d); if (h < bh) { bh = h; best = r; } } console.log(s, best.toFixed(2), (bh / 3).toFixed(1)); }
process.exit(0);
