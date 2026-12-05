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

/**
 * Contact shadows: soft occlusion where the body meets the ground, under each foot and under the
 * whole figure. They darken as a foot comes down and fade as it lifts, so steps and landings read
 * as weight on the ground. Three small quads, no extra shadow pass.
 */
export class ContactShadows {
  constructor() {
    this.group = new THREE.Group(); this.group.name = 'contact-shadows';
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const make = (strength) => {
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        uniforms: { uAlpha: { value: 0 }, uColor: { value: new THREE.Color('#3a2716') }, uStrength: { value: strength } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float uAlpha; uniform vec3 uColor; uniform float uStrength; varying vec2 vUv;
          void main() { float r = length(vUv); float a = 1.0 - smoothstep(0.10, 1.0, r); a = a * (0.6 + 0.4 * a) * uAlpha * uStrength;
            if (a < 0.003) discard; gl_FragColor = vec4(uColor, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      });
      const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; m.frustumCulled = false; this.group.add(m); return m;
    };
    this.feet = [make(0.70), make(0.70)];
    this.body = make(0.42);
    this._a = new THREE.Vector3(); this._b = new THREE.Vector3();
  }

  /** bones: { footL, toeL, footR, toeR, pelvis } (THREE.Bone); collision: ground queries. */
  update(bones, collision, visible = true) {
    this.group.visible = visible;
    if (!visible) return;
    const A = this._a, B = this._b;
    [['footL', 'toeL'], ['footR', 'toeR']].forEach(([f, t], i) => {
      bones[f].getWorldPosition(A); bones[t].getWorldPosition(B);
      const cx = (A.x + B.x) / 2, cz = (A.z + B.z) / 2, low = Math.min(A.y, B.y);
      const g = collision.groundHeight(cx, cz, low + 0.4, true);
      const lift = Math.max(0, low - g - 0.02);
      const m = this.feet[i];
      m.position.set(cx, g + 0.035, cz);
      m.rotation.y = Math.atan2(B.x - A.x, B.z - A.z);
      const s = 1 + lift * 2.2;
      m.scale.set(0.30 * s, 1, 0.52 * s);
      m.material.uniforms.uAlpha.value = (1 - THREE.MathUtils.smoothstep(lift, 0.0, 0.32)) * (lift > 1.5 ? 0 : 1);
      if (this.prints) {
        const wet = this.isWet && this.isWet(cx, cz), sand = Math.abs(collision.terrain(cx, cz) - g) < 0.05;
        this.prints.foot(i, lift, cx, g, cz, m.rotation.y, i ? -1 : 1, wet && sand ? null : sand ? 'sand' : 'stone');
      }
    });
    bones.pelvis.getWorldPosition(A);
    const g = collision.groundHeight(A.x, A.z, A.y, true), h = A.y - g;
    this.body.position.set(A.x, g + 0.04, A.z);
    const s = 0.7 + Math.max(0, h - 0.9) * 0.5;
    this.body.scale.set(1.7 * s, 1, 1.5 * s);
    this.body.material.uniforms.uAlpha.value = 1 - THREE.MathUtils.smoothstep(h, 1.1, 2.6);
  }
}

/**
 * Footprints: where a foot plants on open ground it leaves a print drawn the way he is drawn, as a few
 * nested contour lines pressed into the sand, which slowly fill in. One instanced mesh, a ring buffer.
 */
export class Footprints {
  constructor(max = 64) {
    this.max = max; this.next = 0; this.time = 0;
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    this.born = new Float32Array(max).fill(-1e3); this.kind = new Float32Array(max);
    geo.setAttribute('aBorn', new THREE.InstancedBufferAttribute(this.born, 1));
    geo.setAttribute('aKind', new THREE.InstancedBufferAttribute(this.kind, 1));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { uTime: { value: 0 }, uLife: { value: 26 }, uColor: { value: new THREE.Color('#5a3d24') }, uLight: { value: new THREE.Color('#fff2d8') } },
      vertexShader: `attribute float aBorn; attribute float aKind; varying vec2 vUv; varying float vAge; varying float vKind;
        uniform float uTime;
        void main() { vUv = uv * 2.0 - 1.0; vAge = uTime - aBorn; vKind = aKind;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uLife; uniform vec3 uColor; uniform vec3 uLight; varying vec2 vUv; varying float vAge; varying float vKind;
        void main() {
          float life = vKind > 0.5 ? 2.6 : uLife;
          if (vAge < 0.0 || vAge > life) discard;
          // a foot: heel and ball as one rounded print, a little narrower at the arch
          vec2 q = vUv; q.x *= 1.0 + 0.22 * smoothstep(0.1, -0.3, q.y) * smoothstep(-0.8, -0.3, q.y);
          float r = length(vec2(q.x * 1.25, q.y));
          float fresh = 1.0 - smoothstep(0.0, life, vAge);
          float inside = 1.0 - smoothstep(0.82, 1.0, r);
          float lines = smoothstep(0.55, 0.9, abs(fract(r * 3.0 - 0.15) * 2.0 - 1.0));   // nested contours
          float a = inside * (0.38 + 0.62 * lines) * fresh * smoothstep(0.0, 0.12, vAge);
          vec3 col = uColor; float k = 0.62;
          // on stone nothing is pressed in: the step leaves a brief luminous contour of the foot instead
          if (vKind > 0.5) { col = mix(vec3(0.95, 0.62, 0.22), uLight, 0.25 * fresh); a = inside * (0.15 + lines) * fresh * smoothstep(0.0, 0.06, vAge); k = 0.85; }
          if (a < 0.004) discard;
          gl_FragColor = vec4(col, a * k);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, max);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.mesh.name = 'footprints';
    const m = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < max; i++) this.mesh.setMatrixAt(i, m);
    this._d = new THREE.Object3D(); this.lift = [0, 0];
  }

  /** Called every frame with each foot's lift above the ground and its placement. */
  foot(i, lift, x, y, z, yaw, side, surface) {
    // armed once the foot has lifted clear; fires when it comes back down
    if (lift > 0.03) { this.lift[i] = 1; return; }
    if (!(this.lift[i] && lift < 0.012)) return;
    this.lift[i] = 0;
    if (this.onStep) this.onStep(x, y, z, surface || 'wet');
    if (!surface) return;
    this.place(x, y, z, yaw, side, surface);
  }

  /** Leave a mark (also used by the wave form, with its own size). */
  place(x, y, z, yaw, side, surface, sx = 0.11, sz = 0.26) {
    const k = this.next; this.next = (this.next + 1) % this.max;
    const d = this._d;
    d.position.set(x + Math.cos(yaw) * 0.012 * side, y + 0.03, z - Math.sin(yaw) * 0.012 * side);
    d.rotation.set(0, yaw, 0); d.scale.set(sx, 1, sz); d.updateMatrix();
    this.mesh.setMatrixAt(k, d.matrix); this.mesh.instanceMatrix.needsUpdate = true;
    this.born[k] = this.time; this.kind[k] = surface === 'stone' ? 1 : 0;
    this.mesh.geometry.attributes.aBorn.needsUpdate = true; this.mesh.geometry.attributes.aKind.needsUpdate = true;
  }

  update(dt) { this.time += dt; this.mat.uniforms.uTime.value = this.time; }
}
