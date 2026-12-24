/** Somebody goes into the canal: a crown of drops and two rings going out over the water. Built the first time it is needed. */
import * as THREE from 'three';

const N = 34;
export class Splash {
  constructor(scene) {
    const g = new THREE.BufferGeometry(), dir = (this.dir = []); this.at = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(this.at, 3));
    for (let i = 0; i < N; i++) { const a = i * 2.399, k = 0.35 + ((i * 7) % N) / N; dir.push([Math.sin(a) * k * 1.7, 2.1 + ((i * 11) % N) / N * 2.4, Math.cos(a) * k * 1.7]); }
    const round = new THREE.PointsMaterial({ color: '#cfe3e4', size: 0.05, transparent: true, depthWrite: false }); round.onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5));'); };
    this.drops = new THREE.Points(g, round); this.drops.frustumCulled = false;
    const ring = new THREE.RingGeometry(0.84, 1, 56, 2).rotateX(-Math.PI / 2), n = ring.attributes.position.count, c = new Float32Array(n * 4).fill(1); for (let i = 0; i < n; i++) c[i * 4 + 3] = i >= n / 3 && i < (n * 2) / 3 ? 1 : 0; ring.setAttribute('color', new THREE.BufferAttribute(c, 4)); // soft on both sides
    this.rings = [0, 1].map(() => new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: '#a9cccd', vertexColors: true, transparent: true, depthWrite: false })));
    this.group = new THREE.Group(); this.group.add(this.drops, ...this.rings); this.group.visible = false; scene.add(this.group); this.t = 9;
  }
  go(x, y, z) { this.group.position.set(x, y + 0.03, z); this.group.visible = true; this.t = 0; this.group.updateMatrixWorld(true); }
  update(dt) {
    if (this.t > 1.8) { if (this.group.visible) this.group.visible = false; return; }
    const t = (this.t += dt); this.dir.forEach(([x, y, z], i) => { this.at[i * 3] = x * t; this.at[i * 3 + 1] = Math.max(-0.2, y * t - 5.6 * t * t); this.at[i * 3 + 2] = z * t; }); this.drops.geometry.attributes.position.needsUpdate = true; this.drops.material.opacity = Math.max(0, 0.95 - t * 0.9);
    this.rings.forEach((r, i) => { const u = Math.max(0, t - i * 0.22), s = 0.3 + 1.9 * (1 - Math.exp(-u * 1.7)); r.scale.set(s, 1, s); r.material.opacity = u ? Math.max(0, 0.5 - u * 0.36) : 0; }); this.group.updateMatrixWorld(true);
  }
}
