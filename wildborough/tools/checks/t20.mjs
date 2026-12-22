// round 20: far copies of trees, haze limit on vegetation, indexed merges
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const THREE = await import('three');
const W = new URL('../../src', import.meta.url).pathname;
const { createWorld } = await import(W + '/world/world.js');
const { mergeGeometries, lowPoly, sphere, roundedBox } = await import(W + '/gen/geo.js');
const { createTree } = await import(W + '/gen/nature.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
// merges keep every triangle and stay indexed
const a = sphere(1, 12, 8).clone(), b = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); b.deleteAttribute('uv'); b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(b.attributes.position.count * 2), 2));
const m = mergeGeometries([a, b]);
ok(tri(m) === tri(a) + tri(b) && m.index, 'merged sphere and box keep all triangles, indexed');
ok(m.index.array[m.index.count - 1] === a.attributes.position.count + b.attributes.position.count - 1, 'non-indexed piece is numbered after the indexed one');
// lowPoly makes coarser, separately cached geometry and restores detail afterwards
const full = sphere(1.5, 20, 14), low = lowPoly(() => sphere(1.5, 20, 14));
ok(tri(low) < tri(full) / 2 && sphere(1.5, 20, 14) === full, 'far sphere is lighter and the full one is untouched');
ok(tri(lowPoly(() => roundedBox(1.2, 1.3, 0.1, 0.1), 0.8)) < tri(roundedBox(1.2, 1.3, 0.1, 0.1)), 'street detail trims window frame corners');
const tt = (r) => { let t = 0; r.traverse((o) => { if (o.isMesh) t += tri(o.geometry); }); return t; };
ok(tt(lowPoly(() => createTree({ kind: 'round', seed: 47 }))) < tt(createTree({ kind: 'round', seed: 47 })) * 0.4, 'far round tree under 40% of the near one');
// the world: near + far together draw the same trees as before, far ones cast no shadow
const scene = new THREE.Scene(); const w = createWorld(scene); const c = w.vegCull;
c.update([{ x: 6, z: 10 }], true);
let near = 0, farN = 0, drawnT = 0, okSh = true;
for (const s of c.sets) {
  const R2 = s.R2; let want = 0; for (let i = 0; i < s.n; i++) { const d = (s.xz[2 * i] - 6) ** 2 + (s.xz[2 * i + 1] - 10) ** 2; if (d < R2) want++; }
  const got = s.ims[0].count + (s.far ? s.far[0].count : 0); if (got !== want) { okSh = false; console.log('  set mismatch', got, want); }
  near += s.ims[0].count; if (s.far) { farN += s.far[0].count; for (const im of s.far) if (im.castShadow || im.userData.shadowCount) okSh = false; }
  for (const im of [...s.ims, ...(s.far || [])]) drawnT += tri(im.geometry) * im.count;
}
ok(okSh, 'every in-range tree is drawn exactly once, far copies cast no shadow');
ok(farN > near, 'from the square most trees are far copies (' + near + ' near, ' + farN + ' far)');
ok(drawnT < 300000, 'trees and bushes from the square under 300k triangles (' + Math.round(drawnT / 1000) + 'k)');
const clear = c.drawn(); c.update([{ x: 6, z: 10 }], false, 95); const rain = c.drawn();
ok(rain < clear * 0.6, 'rain haze cuts the trees drawn (' + clear + ' to ' + rain + ')');
ok(!c.update([{ x: 6, z: 10 }], false, 97), 'a small haze change does not recount');
c.update([{ x: 6, z: 10 }], false, 420); ok(c.drawn() === clear, 'clear weather brings them all back');
let draws = 0; w.root.traverse((o) => { if (o.isInstancedMesh && o.visible) draws++; });
ok(draws < 140, 'vegetation draw calls from the square under 140 (' + draws + ')');
console.log(pass, 'pass', fail, 'fail');
