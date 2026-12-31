// FEWER DRAWS FOR A WHOLE TOWN (Rae). A phone pays for every single thing it is asked to draw, and once more for its shadow. Nobody builds differently because of it: when a place with a plan has been built, this takes what stands still and
// (1) draws all of one material in one go, or in a few pieces along the street where it is much; (2) lets it cast its shadow as a few plain pieces that are there for the shadow picture only; (3) draws the gongs far away together.
// What one bumps into stays exactly what K.bake made: K.colliders is not touched. 1.0's places never come here.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { part, merge, cyl, sph, lathe, charMaterial } from '../chars/build.js';
const MUCH = 5000, LONG = 75, CELL = 45, tris = g => g.index.count / 3;

export function thin(K, G) {
  const all = K.root.children.filter(m => m.isMesh && m.userData.mat && !m.matrixAutoUpdate && m.geometry.index), by = new Map(), cast = new Map(), put = (M, k, v) => { (M.get(k) || M.set(k, []).get(k)).push(v); }; if (!all.length) return;
  for (const m of all) { m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); put(by, m.material, m); if (m.castShadow) { const c = m.geometry.boundingSphere.center; put(cast, m.material.side + '|' + Math.floor(c.x / CELL) + '|' + Math.floor(c.z / CELL), m); } }
  for (const [mat, l] of by) { const n = l.reduce((a, m) => a + tris(m.geometry), 0), cells = new Map(); for (const m of l) put(cells, n > MUCH ? Math.round(m.geometry.boundingSphere.center.z / LONG) : 0, m.geometry);
    for (const gs of cells.values()) { const o = new THREE.Mesh(mergeGeometries(gs), mat); o.name = 'town-' + (mat.name || l[0].userData.mat); o.receiveShadow = true; o.matrixAutoUpdate = false; K.root.add(o); } }
  const shade = new THREE.Group(); shade.name = 'town-shadow'; shade.visible = false; K.root.add(shade);
  for (const [k, l] of cast) { const o = new THREE.Mesh(mergeGeometries(l.map(m => { const g = new THREE.BufferGeometry(); g.setAttribute('position', m.geometry.attributes.position); g.setIndex(m.geometry.index); return g; })), new THREE.MeshBasicMaterial({ side: +k.split('|')[0] })); o.name = 'town-shadow'; o.castShadow = true; o.matrixAutoUpdate = false; shade.add(o); }
  for (const m of all) { m.updateMatrixWorld(true); K.root.remove(m); }
  const S = G.renderer?.shadowMap; if (S && !S.shades) { const f = S.render, L = S.shades = { now: null }; S.render = function (...a) { const s = L.now; if (s) s.visible = true; f.apply(this, a); if (s) s.visible = false; }; } if (S) S.shades.now = shade;
  return shade;
}

// Gongs from 30 m on: a plainer disc and a plainer strap, all in two draws. Place, swing and glow are copied from the real one in every picture, so it does not jump where one changes into the other. put(g, d) says whether it is drawn here
export function farGongs(G, from = 30, straps = 48) {
  const MAX = 64, disc = part(lathe([[.001, .2], [.2, .15], [.3, .055], [.76, .06], [.9, .13], [1, 0], [.9, -.13], [.76, -.06], [.3, -.055], [.2, -.15], [.001, -.2]].reverse(), 16), 0xffffff, { r: [Math.PI / 2, 0, 0] }), p = disc.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * .5 + .5; uv[i * 2 + 1] = p.getY(i) * .5 + .5; } disc.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const strap = merge([...[-1, 1].flatMap(q => [part(cyl(.05, .05, .78, 4), 0xb98d5a, { p: [q * .56, 1.14, 0] }), part(sph(.09, 5, 3), 0x2f8f86, { p: [q * .56, .96, 0] })]), part(cyl(.05, .13, .34, 5), 0x7a4fc0, { p: [0, -1.46, 0] })]), glow = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1).setUsage(THREE.DynamicDrawUsage); disc.setAttribute('aG', glow);
  let D = null, S = null, fresh = true, n = 0, s = 0; const root = new THREE.Group(); root.name = 'far-gongs';
  const make = g => { const o = g.disc.material, m = charMaterial(G, { rough: .3, metal: .72, env: 1, rim: .5, rimColor: 0xffe2a8 }), old = m.onBeforeCompile; m.map = o.map; m.bumpMap = o.bumpMap; m.bumpScale = o.bumpScale; m.emissiveMap = o.emissiveMap; m.emissive.copy(o.emissive); m.emissiveIntensity = 1;
    m.onBeforeCompile = (q, r) => { old(q, r); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float aG; varying float vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aG;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vG;'); }; m.customProgramCacheKey = () => 'skychargongs';
    D = new THREE.InstancedMesh(disc, m, MAX); S = new THREE.InstancedMesh(strap, charMaterial(G, { rough: .8, env: .3 }), MAX); for (const q of [D, S]) { q.frustumCulled = false; q.castShadow = false; q.receiveShadow = true; q.count = 0; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(q); } G.scene.add(root); };
  return { put(g, d) { if (d < from || d > 150) return false; if (!D) make(g); if (fresh) { fresh = false; n = s = 0; } if (n >= MAX) return false; g.object.updateWorldMatrix(true, true); D.setMatrixAt(n, g.disc.matrixWorld); glow.array[n] = g.disc.material.emissiveIntensity; D.count = ++n; if (d < straps) { S.setMatrixAt(s++, g.object.matrixWorld); } S.count = s; D.instanceMatrix.needsUpdate = S.instanceMatrix.needsUpdate = glow.needsUpdate = true; return true; },
    frame() { if (fresh && D) D.count = S.count = 0; fresh = true; },   // once a picture: whoever comes after this begins a new list
    stop() { G.scene.remove(root); for (const q of [D, S]) if (q) { q.material.dispose(); q.dispose(); } disc.dispose(); strap.dispose(); D = S = null; } };
}
