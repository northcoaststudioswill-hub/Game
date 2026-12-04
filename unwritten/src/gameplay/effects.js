// Small presentation effects that belong to the contour language: an attack
// trail drawn by the striking hand and an impact ring. No particles, no bloom.

import * as THREE from 'three';
import { damp } from '../core/math.js';

export class HandTrail {
  constructor(n = 18) {
    this.n = n; this.pts = []; this.life = 0.26;
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 2 * 3); this.al = new Float32Array(n * 2);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.al, 1));
    const idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geo.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color('#ffe9bd') }, uPower: { value: 1 } },
      vertexShader: 'attribute float aAlpha; varying float vA; varying float vS; void main() { vA = aAlpha; vS = mod(float(gl_VertexID), 2.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uColor; uniform float uPower; varying float vA; varying float vS;
        void main() { float e = vS; float body = smoothstep(0.0, 0.5, e) * 0.22 + smoothstep(0.82, 0.97, e) * 0.75 + smoothstep(0.42, 0.5, e) * (1.0 - smoothstep(0.5, 0.58, e)) * 0.3;
          gl_FragColor = vec4(uColor * (1.0 + 0.3 * uPower), body * vA * vA);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 29; this.mesh.name = 'hand-trail';
    this._a = new THREE.Vector3();
  }

  /** hand and root (elbow-ish) in world space; `emit` while the blow is live. */
  update(dt, hand, root, emit, power = 1) {
    for (const p of this.pts) p.age += dt;
    while (this.pts.length && this.pts[0].age > this.life) this.pts.shift();
    if (emit) {
      const dir = this._a.subVectors(hand, root).normalize();
      this.pts.push({ a: hand.clone().addScaledVector(dir, -0.10), b: hand.clone().addScaledVector(dir, 0.16 + 0.05 * power), age: 0 });
      if (this.pts.length > this.n) this.pts.shift();
    }
    const m = this.pts.length;
    for (let i = 0; i < this.n; i++) {
      const p = this.pts[Math.min(i, m - 1)];
      if (!p) { this.al[i * 2] = this.al[i * 2 + 1] = 0; continue; }
      this.pos.set([p.a.x, p.a.y, p.a.z, p.b.x, p.b.y, p.b.z], i * 6);
      const a = i < m ? 1 - p.age / this.life : 0;
      this.al[i * 2] = this.al[i * 2 + 1] = a;
    }
    this.mat.uniforms.uPower.value = power;
    this.mesh.visible = m > 1;
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.aAlpha.needsUpdate = true;
  }
}

export class ImpactRings {
  constructor(count = 4) {
    this.group = new THREE.Group(); this.items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 4, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0cc'), transparent: true, opacity: 0, depthWrite: false }));
      m.visible = false; m.renderOrder = 29; this.group.add(m); this.items.push({ m, t: 1, size: 1 });
    }
    this.next = 0;
  }
  spawn(point, normal, size = 0.6) {
    const it = this.items[this.next]; this.next = (this.next + 1) % this.items.length;
    it.t = 0; it.size = size; it.m.position.copy(point); it.m.lookAt(point.x + normal.x, point.y + normal.y, point.z + normal.z); it.m.visible = true;
  }
  update(dt) {
    for (const it of this.items) {
      if (it.t >= 1) { it.m.visible = false; continue; }
      it.t = Math.min(1, it.t + dt / 0.38);
      const e = 1 - Math.pow(1 - it.t, 3);
      it.m.scale.setScalar(0.08 + e * it.size); it.m.material.opacity = (1 - it.t) * 0.85;
    }
  }
}
export { damp };
