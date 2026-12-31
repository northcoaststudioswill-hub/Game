// A FIGURE IN ONE PIECE (Hana). Finch is fourteen loose pieces on joints, and each of them is drawn once for the eye and once for the shadow. onePiece(group) lays all pieces that share a character material together into one skinned mesh; the pieces themselves stay where they are, are moved as before by whoever built them, and serve as its bones. They are only no longer drawn. Eyes, halo and lamp light draw themselves.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const GONE = new THREE.Object3D(); GONE.matrixWorld.makeScale(0, 0, 0);
export function onePiece(group, r = 2.4) {
  const by = new Map(); group.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.material.userData?.char && !o.material.transparent) (by.get(o.material) || by.set(o.material, []).get(o.material)).push(o); });
  for (const [mat, l] of by) { if (l.length < 2) continue;
    const g = mergeGeometries(l.map((o, i) => { const c = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = c.attributes.position.count, a = new Uint16Array(n * 4), w = new Float32Array(n * 4); for (let k = 0; k < n; k++) { a[k * 4] = i; w[k * 4] = 1; } c.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); c.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); return c; })); if (!g) continue;
    const s = new THREE.SkinnedMesh(g, mat), sk = new THREE.Skeleton(l, l.map(() => new THREE.Matrix4())); s.name = group.name + '-one'; s.bindMode = 'detached'; s.bind(sk, new THREE.Matrix4()); s.castShadow = l.some(o => o.castShadow); s.receiveShadow = l.some(o => o.receiveShadow); s.userData.crowd = s.userData.thrift = false; s.userData.camIgnore = true;
    s.matrixAutoUpdate = s.matrixWorldAutoUpdate = false; s.boundingSphere = new THREE.Sphere(new THREE.Vector3(), r); const up = s.updateMatrixWorld; s.updateMatrixWorld = function (f) { up.call(s, f); for (const [i, o] of l.entries()) { let p = o; while (p && p !== group && p.visible) p = p.parent; sk.bones[i] = p === group ? o : GONE; }   /* whoever hides a piece (Finch's lamp at the table) still hides it */ s.boundingSphere.center.setFromMatrixPosition(group.matrixWorld).y += 1.2; };   // its corners are laid out in the world by the bones, so it stands at zero itself
    g.addEventListener('dispose', () => sk.dispose()); for (const o of l) { o.layers.mask = 0; o.userData.crowd = o.userData.thrift = false; } group.add(s); }
  return group;
}
