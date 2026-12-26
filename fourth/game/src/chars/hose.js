// Rubber hoses (Pip): every limb and the long arm in one mesh, so there is never a seam. Tubes are laid along curves every frame.
import * as THREE from 'three';
const a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), bi = new THREE.Vector3(), p = new THREE.Vector3();
export class Hoses {
  constructor(mat, list) {   // list: [{seg, sides, color}]
    let v = 0; const ix = []; this.t = list.map(h => { const o = { ...h, off: v }; const S = h.sides, N = h.seg; for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const q = v + i * S + j, r = v + i * S + (j + 1) % S; ix.push(q, r, q + S, r, r + S, q + S); } v += (N + 1) * S; return o; });
    this.P = new Float32Array(v * 3); this.N = new Float32Array(v * 3); this.C = new Float32Array(v * 3); const g = this.g = new THREE.BufferGeometry(), at = (k, A) => { const q = new THREE.BufferAttribute(A, 3); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); }; at('position', this.P); at('normal', this.N); at('color', this.C); g.setIndex(ix); this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    for (const h of this.t) if (h.color) this.paint(h, () => h.color);
  }
  paint(h, f) { const S = h.sides; for (let i = 0; i <= h.seg; i++) { const c = f(i / h.seg); for (let j = 0; j < S; j++) { const k = (h.off + i * S + j) * 3; this.C[k] = c.r; this.C[k + 1] = c.g; this.C[k + 2] = c.b; } } this.g.attributes.color.needsUpdate = true; }
  // at(s, out) gives the centre line, rad(s) the thickness
  lay(k, at, rad) {
    const h = this.t[k], S = h.sides, N = h.seg; n.set(0, 1, 0); at(0, a); for (let i = 0; i <= N; i++) { at(Math.min(1, (i + 1) / N), b); if (i < N) t.subVectors(b, a); if (t.lengthSq() < 1e-10) t.set(0, 1, 0); t.normalize(); n.addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-4) { n.set(1, .1, .1); n.addScaledVector(t, -n.dot(t)); } n.normalize(); bi.crossVectors(t, n); const r = rad(i / N);
      for (let j = 0; j < S; j++) { const w = j / S * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), q = (h.off + i * S + j) * 3; this.N[q] = n.x * c + bi.x * s; this.N[q + 1] = n.y * c + bi.y * s; this.N[q + 2] = n.z * c + bi.z * s; this.P[q] = a.x + this.N[q] * r; this.P[q + 1] = a.y + this.N[q + 1] * r; this.P[q + 2] = a.z + this.N[q + 2] * r; } a.copy(b); }
  }
  // a limb from A to C, bending towards `pole` by as much as it is too long
  limb(k, A, C, len, pole, r0, r1) { const d = A.distanceTo(C), bend = Math.sqrt(Math.max(0, len * len - d * d)) * .5; p.copy(A).add(C).multiplyScalar(.5).addScaledVector(pole, bend * 1.35); const q = p.clone(), th = Math.min(1.15, Math.sqrt(len / Math.max(d, .1))); this.lay(k, (s, o) => { const u = 1 - s; o.set(u * u * A.x + 2 * u * s * q.x + s * s * C.x, u * u * A.y + 2 * u * s * q.y + s * s * C.y, u * u * A.z + 2 * u * s * q.z + s * s * C.z); }, s => (r0 + (r1 - r0) * s) * th * (s < .12 ? Math.sqrt(1 - (1 - s / .12) ** 2) : 1)); }
  done() { this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; }
}
