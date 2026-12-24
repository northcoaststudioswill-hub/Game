// Whoever is put down stays where they fell (OURS). There are only so many bodies for a House, and a new file coming on
// has to be given the ones that have lain longest. So before one is taken up again, what is lying there is copied: the same
// surface gathered to a few thousand triangles (ranks.js, sift), in the pose and the gear and the colours it has, and left.
// The gathering is done once for each piece of a body and kept; the copy itself is made while nothing is waiting on it.
import * as THREE from 'three';
import { lieOf } from '../game/lying.js';
import { sift, figure, toneOf, edgeMat } from './ranks.js';

// the state he is in: dirt, mud up to where it came and blood where he was hit, by the rules the live bodies are drawn with (render/materials.js)
const ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, DIRT = [0.24, 0.19, 0.14], MUD = [0.2, 0.15, 0.1], GORE = [0.28, 0.035, 0.03];
function painter(c, o, mat, k) {
  const w = c.wear, on = w && o.isSkinnedMesh, skin = mat.userData.kind === 'skin' ? 1 : 0, hair = hairy(c, o), D = w && !hair ? w.uDirt.value * (skin ? 0.6 : 1) : 0, M = w && !hair ? w.uMud.value * (skin ? 0.4 : 1) : 0, L = w ? w.uMudLine.value : 0, B = on ? w.uBloodPts.value.filter(b => b.w > 1e-4) : [], drawn = o.name === 'head' || /^eye/.test(o.name);
  return (q) => {
    const [x, y, z] = q.p, h = on ? y : 0.8, n = 0.5 + 0.25 * Math.sin(x * 23 + y * 11 + 1.7) + 0.25 * Math.sin(z * 27 - y * 17 + x * 9), out = q.c.map((v, i) => v * k[i]);
    const d = D * ss(0.3, 0.75, n * 0.8 + 0.1 + (1 - ss(0, 1, h)) * 0.3) * 0.55, m = Math.max(M * (1 - ss(L - 0.06, L + 0.06, h + (n - 0.5) * 0.16)), h < L + 0.5 ? M * 0.6 * ss(0.7, 0.95, n) * (1 - ss(0, L + 0.5, h)) : 0) * 0.85 * (drawn ? 0.5 : 1);
    let b = 0; for (const p of B) b = Math.max(b, (1 - ss(0.3, 1, Math.hypot(x - p.x, y - p.y, z - p.z) / p.w)) * w.uBlood.value * 0.85);
    for (let i = 0; i < 3; i++) { let v = out[i]; v += (v * 0.45 + DIRT[i] * 0.4 - v) * d; v += (MUD[i] - v) * m; v += (GORE[i] - v) * b; out[i] = v; } return out;
  };
}
const SKY = new THREE.Color('#9fb6c8');   /* a lacquered plate has some of the sky in it */
const KEPT = [new WeakMap(), new WeakMap()], hidden = (o, root) => { for (let q = o; q; q = q.parent) { if (!q.visible) return true; if (q === root) return false; } return false; };
const hairy = (c, o) => /^hair|scalp/.test(o.name) || [].concat(o.material).some(m => m && ['hair', 'hairS', 'hairM', 'hairCap'].some(n => c.mat[n] === m));
function partsOf(c, root, cell, far = 0) {   /* far: 1 for the figure that is drawn from further off */
  const kept = KEPT[far];
  const out = [], steel = new Set(); c.sockets?.blade?.group.traverse(o => steel.add(o)); root.traverse(o => {
    if (!o.isMesh || hidden(o, root) || o.name === 'shade') return; const moving = !o.isSkinnedMesh && /cape|cloak/.test(o.name + o.parent?.name); let L = moving ? null : kept.get(o.geometry);
    if (!L) { L = sift({ root, mat: c.mat, def: c.def }, { cell: steel.has(o) ? cell * (far ? 0.2 : 0.09) : hairy(c, o) ? cell * 0.5 : o.isSkinnedMesh ? cell : cell * 0.6, only: o, fine: !far, shut: true, flat: steel.has(o) }); if (!moving) kept.set(o.geometry, L); }
    for (const p of L) {
      const q = { ...p, o, plain: steel.has(o) || hairy(c, o) }; if (c.mat.hairCap && [].concat(o.material)[p.mi] === c.mat.hairCap) q.push = -0.016;   /* the scalp keeps under what grows on it */ if (p.t) { const mt = [].concat(o.material)[p.mi] || [].concat(o.material)[0], t = Object.keys(c.mat).some(k => k.startsWith('accent') && c.mat[k] === mt) ? mt.color.clone().lerp(SKY, 0.16) : toneOf(o, mt), s = !o.isSkinnedMesh && !steel.has(o) && mt.metalness > 0.4 ? 1.7 : 1;   /* bare steel is mostly what it reflects */
         q.paint = painter(c, o, mt, [t.r, t.g, t.b].map((v, i) => v * s / Math.max(0.004, p.t[i]))); } out.push(q); }
  }); return out;
}
export function makeFallen(scene, { max = 18, cell = 0.03, wide = 0.042, shadows = true } = {}) {
  const mat = edgeMat('0.31, 0.24, 0.15', 1.5), none = new THREE.BufferGeometry(), all = Array.from({ length: max + 8 }, () => { const m = new THREE.Mesh(none, mat); m.name = 'fallen'; m.visible = false; m.matrixAutoUpdate = false; m.castShadow = shadows; m.receiveShadow = true; scene.add(m); return { m, f: null, on: false, g: null }; });
  const drop = (q) => { for (const g of q.g || []) g.dispose(); q.g = null; q.m.geometry = none; q.m.visible = false; q.on = false; q.f = null; };
  const cast = (c, more, far) => { const k = far ? wide : cell; return figure(c, [...partsOf(c, c.root, k, far), ...more.flatMap(o => partsOf(c, o, k, far))]); };
  const F = {
    // the plain one is made after the close one, not in the same breath
    owed: (f) => all.find(q => q.f === f && !q.on && q.g && !q.g[1]), rest(q, more = []) { const c = q.f.c; for (const o of more) o.updateMatrixWorld(true); c.root.updateMatrixWorld(true); q.g[1] = cast(c, more, 1); },
    get list() { return all.filter(q => q.on); },
    // the pieces of a body gathered beforehand, behind the dark
    ready(c) { partsOf(c, c.root, cell); partsOf(c, c.root, wide, 1); },
    // from close by the close one, and from further off the plain one
    see(at) { for (const q of all) if (q.on) { const d = (q.x - at.x) ** 2 + (q.z - at.z) ** 2 + (q.y - at.y) ** 2, g = q.g[d < (q.m.geometry === q.g[0] ? 49 : 36) ? 0 : 1]; if (q.m.geometry !== g) q.m.geometry = g; } },
    has: (f) => all.some(q => q.f === f && !q.on),
    // a copy of him as he lies, with what he let go of (`more`), not shown yet
    copy(f, more = []) {
      let q = all.find(a => a.f === f && !a.on) || all.find(a => !a.f && !a.on); if (!q) return null; drop(q);
      const c = f.c; for (const o of more) o.updateMatrixWorld(true); c.root.updateMatrixWorld(true);
      q.g = [cast(c, more, 0)]; q.m.geometry = q.g[0]; q.m.matrix.copy(c.root.matrixWorld); q.m.matrixWorldNeedsUpdate = true; q.f = f; q.lie = lieOf(f); q.lie.w = 1; q.x = f.pos.x; q.y = f.pos.y; q.z = f.pos.z; q.yaw = f.facing; return q;
    },
    // his body is wanted: the copy is what is there now. Of too many, the one furthest from `eye` goes
    leave(f, more, eye = f.pos) {
      let q = all.find(a => a.f === f && !a.on); if (!q || Math.hypot(q.x - f.pos.x, q.z - f.pos.z) > 0.04) q = F.copy(f, more); if (!q) return null;
      if (!q.g[1]) F.rest(q, more); q.on = true; q.f = null; q.m.visible = true; const L = F.list; if (L.length > max) { const d = (a) => (a.x - eye.x) ** 2 + (a.z - eye.z) ** 2; drop(L.filter(a => a !== q).sort((a, b) => d(b) - d(a))[0]); }; return q;
    },
    forget(f) { for (const q of all) if (q.f === f && !q.on) drop(q); },
    clear() { for (const q of all) if (q.on || q.f) drop(q); },
  };
  return F;
}
