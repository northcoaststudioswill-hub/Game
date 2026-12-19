// Small breaths of dust and grit (a frame lying down, a cramp seating, the Striker's head hitting the floor):
// one shared Points draw for all of the Descent's life, updated only while a puff is alive.

import * as THREE from 'three';

function dot(n = 16) {
  const d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) / (n / 2), a = Math.max(0, 1 - r * r);
    d.set([255, 255, 255, Math.round(255 * a)], (j * n + i) * 4);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.needsUpdate = true; return t;
}

export class Puffs {
  constructor(group, N = 96, color = '#cdb894') {
    this.N = N; this.next = 0; this.live = 0;
    this.p = new Float32Array(N * 3); this.v = new Float32Array(N * 3); this.age = new Float32Array(N).fill(9); this.life = new Float32Array(N).fill(1);
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(N * 3).fill(-1e5);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: 0.09, map: dot(), transparent: true, opacity: 0.55, depthWrite: false, sizeAttenuation: true }));
    this.pts.frustumCulled = false; this.pts.visible = false; this.pts.name = 'descent-puffs';
    group.add(this.pts);
  }
  /** n grains from (x, y, z), thrown out round (dx, dz) at `speed`, falling back over about `life` seconds. */
  spawn(x, y, z, n = 6, speed = 0.5, dx = 0, dz = 0, life = 1.1) {
    for (let k = 0; k < n; k++) {
      const i = this.next; this.next = (this.next + 1) % this.N;
      const a = Math.random() * Math.PI * 2, s = speed * (0.4 + Math.random() * 0.6);
      this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z;
      this.v[i * 3] = Math.cos(a) * s + dx; this.v[i * 3 + 1] = speed * (0.5 + Math.random()); this.v[i * 3 + 2] = Math.sin(a) * s + dz;
      this.age[i] = 0; this.life[i] = life * (0.6 + Math.random() * 0.6);
    }
    this.live = this.N;
  }
  update(dt) {
    if (!this.live) return;
    let any = 0; const P = this.p, V = this.v, O = this.pos;
    for (let i = 0; i < this.N; i++) {
      if (this.age[i] >= this.life[i]) { if (O[i * 3 + 1] > -1e4) O[i * 3 + 1] = -1e5; continue; }
      any++; this.age[i] += dt;
      const k = Math.exp(-dt * 2.5);
      V[i * 3] *= k; V[i * 3 + 2] *= k; V[i * 3 + 1] = V[i * 3 + 1] * k - dt * 0.8;
      P[i * 3] += V[i * 3] * dt; P[i * 3 + 1] += V[i * 3 + 1] * dt; P[i * 3 + 2] += V[i * 3 + 2] * dt;
      O[i * 3] = P[i * 3]; O[i * 3 + 1] = P[i * 3 + 1]; O[i * 3 + 2] = P[i * 3 + 2];
    }
    this.pts.geometry.attributes.position.needsUpdate = true;
    this.pts.visible = any > 0; if (!any) this.live = 0;
  }
}
