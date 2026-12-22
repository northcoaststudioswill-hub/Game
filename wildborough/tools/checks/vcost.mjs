const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const { createWorld } = await import(new URL('../../src/world/world.js', import.meta.url).href);
const scene = new THREE.Scene(); const w = createWorld(scene);
const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
const ims = []; w.root.traverse((o) => { if (o.isInstancedMesh) ims.push(o); });
for (const [name, x, z] of [['plaza', 6, 10], ['east', 110, -20], ['ruins', -132, -170]]) {
  w.vegCull.update([{ x, z }], true);
  let main = 0, sh = 0, n = 0; const by = {};
  for (const im of ims) { if (!im.visible) continue; const t = tri(im.geometry); main += t * im.count; sh += t * (im.userData.shadowCount || 0); n += im.count; }
  console.log(name, 'veg main', Math.round(main / 1000) + 'k', 'shadow', Math.round(sh / 1000) + 'k', 'meshes', ims.filter((i) => i.visible).length);
}
w.vegCull.update([{ x: 6, z: 10 }], true);
const rows = [];
for (const s of w.vegCull.sets) { const t = s.ims.reduce((a, im) => a + tri(im.geometry), 0); const c = s.ims[0].count; const R = Math.sqrt(s.R2); rows.push([t, c, R, s.ims.length, Math.round(t * c / 1000)]); }
rows.sort((a, b) => b[4] - a[4]); console.log(rows.slice(0, 14).map((r) => `tri${r[0]} x${r[1]} R${r[2]} m${r[3]} =${r[4]}k`).join('\n'));
let near = 0, all = 0; for (const s of w.vegCull.sets) { const t = s.ims.reduce((a, im) => a + tri(im.geometry), 0); for (let i = 0; i < s.n; i++) { const d = Math.hypot(s.xz[2 * i] - 6, s.xz[2 * i + 1] - 10); if (d * d < s.R2) { all += t; if (d < 80) near += t; } } } console.log('within 80m', Math.round(near / 1000) + 'k of', Math.round(all / 1000) + 'k');
