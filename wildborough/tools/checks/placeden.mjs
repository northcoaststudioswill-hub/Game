const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three'); const W = new URL('../../src', import.meta.url).pathname;
const { createWorld } = await import(W + '/world/world.js'); const L = await import(W + '/world/layout.js');
const w = createWorld(new THREE.Scene());
for (const [k, [x, z]] of Object.entries(L.PLACES)) {
  const props = L.PROPS.filter((p) => Math.hypot(p[1] - x, p[2] - z) < 18).map((p) => p[0]);
  const cols = w.col.near(x, z, 18, 'world').length;
  console.log(k.padEnd(12), `(${x},${z})`, 'h', w.height(x, z).toFixed(1), 'road', w.terrain.isRoad(x, z), 'props', props.length, props.slice(0, 8).join(','), 'cols', cols);
}
process.exit(0);
