// Small presentation effects that belong to the contour language: an attack
// trail drawn by the striking hand and an impact ring. No particles, no bloom.

import * as THREE from 'three';
import { damp, clamp01 } from '../core/math.js';

/**
 * The mark a blow leaves in the air: a crescent swept by the forearm and a little beyond the fingers, solid at its
 * leading edge and torn into the lines he is drawn with behind it. A smooth curve runs through the hand's path, so it
 * stays round however few frames there were.
 */
export class HandTrail {
  constructor(n = 14, sub = 4) {
    this.n = n; this.sub = sub; this.pts = []; this.life = 0.19; this.free = Array.from({ length: n + 1 }, () => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), age: 0 }));
    const m = this.m = (n - 1) * sub + 1, geo = new THREE.BufferGeometry(); this.pos = new Float32Array(m * 6); this.al = new Float32Array(m * 4);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); geo.setAttribute('aA', new THREE.BufferAttribute(this.al, 2));   // age 0..1, across 0..1
    const idx = []; for (let i = 0; i < m - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uColor: { value: new THREE.Color('#fff0cb') }, uPower: { value: 1 }, uHeat: { value: 0 } },
      vertexShader: 'attribute vec2 aA; varying vec2 v; void main() { v = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uColor; uniform float uPower; uniform float uHeat; varying vec2 v;
        void main() {
          float age = v.x, e = v.y; if (age >= 1.0) discard;
          float keep = 1.0 - age, lead = smoothstep(0.30, 0.0, age);
          float edge = smoothstep(0.70, 0.93, e) * smoothstep(1.0, 0.97, e);
          float lines = smoothstep(0.35, 0.75, abs(fract(e * 5.0) * 2.0 - 1.0)), torn = mix(1.0, lines, smoothstep(0.08, 0.5, age));
          float body = smoothstep(0.0, 0.95, e) * (0.08 + 0.10 * min(uPower, 3.0) * lead) * torn;
          float a = (body + edge * (0.55 + 0.45 * lead)) * keep * keep * min(1.0, 0.8 + 0.12 * uPower);
          vec3 c = mix(uColor, vec3(1.0, 0.58, 0.22), clamp(uHeat + 0.35 * age, 0.0, 1.0)) * (1.0 + 0.35 * lead + 0.12 * uPower);
          if (a < 0.01) discard; gl_FragColor = vec4(c, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 29; this.mesh.name = 'hand-trail'; this._a = new THREE.Vector3();
  }

  /** hand and root (the shoulder) in world space; `emit` while the blow is live. */
  update(dt, hand, root, emit, power = 1) {
    const P = this.pts; for (const p of P) p.age += dt; while (P.length && (P[0].age > this.life || P.length > this.n - 1)) this.free.push(P.shift());
    if (emit) { const d = this._a.subVectors(hand, root).normalize(), p = this.free.pop(); p.age = 0; p.a.copy(hand).addScaledVector(d, -0.26); p.b.copy(hand).addScaledVector(d, 0.30 + 0.08 * Math.min(power, 3)); P.push(p); }
    const k = P.length; this.mesh.visible = k > 1; if (k < 2) return;
    let o = 0; const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < this.m; i++) {
      const f = Math.min(i / this.sub, k - 1.0001), j = Math.floor(f), t = f - j, p0 = P[Math.max(0, j - 1)], p1 = P[j], p2 = P[j + 1], p3 = P[Math.min(k - 1, j + 2)], age = clamp01((p1.age + (p2.age - p1.age) * t) / this.life), thin = 1 - 0.55 * age;
      const bx = cr(p0.b.x, p1.b.x, p2.b.x, p3.b.x, t), by = cr(p0.b.y, p1.b.y, p2.b.y, p3.b.y, t), bz = cr(p0.b.z, p1.b.z, p2.b.z, p3.b.z, t);
      this.pos[o] = bx + (cr(p0.a.x, p1.a.x, p2.a.x, p3.a.x, t) - bx) * thin; this.pos[o + 1] = by + (cr(p0.a.y, p1.a.y, p2.a.y, p3.a.y, t) - by) * thin; this.pos[o + 2] = bz + (cr(p0.a.z, p1.a.z, p2.a.z, p3.a.z, t) - bz) * thin; this.pos[o + 3] = bx; this.pos[o + 4] = by; this.pos[o + 5] = bz;
      const q = i * 4; this.al[q] = this.al[q + 2] = age; this.al[q + 1] = 0; this.al[q + 3] = 1; o += 6;
    }
    this.mat.uniforms.uPower.value = power; this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.aA.needsUpdate = true;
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
 * A blow's burst: flakes of paper and chips of graphite thrown from where it landed, along the
 * blow and up, spinning and fluttering down; a few long hatch-strokes snap off with them.
 * One instanced mesh of small quads, recycled.
 */
export class HitBurst {
  constructor(max = 180) {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false });
    this.mesh = new THREE.InstancedMesh(geo, mat, max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 28; this.mesh.count = 0;
    this.p = []; this.next = 0; this.max = max;
    for (let i = 0; i < max; i++) this.p.push({ t: 1, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, sx: 0.03, sy: 0.03, k: 0 });
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._s = new THREE.Vector3(); this._v = new THREE.Vector3();
    this._paper = new THREE.Color('#f1e6cf'); this._lead = new THREE.Color('#2b2726'); this._hot = new THREE.Color('#ffe2a8'); this._c = new THREE.Color();
    for (let i = 0; i < max; i++) this.mesh.setColorAt(i, this._paper);
  }
  /** point: where; dx, dz: the blow's direction; power ~1..3; hot: the ray's (warm flecks). */
  spawn(point, dx, dz, power = 1, hot = false) {
    const n = Math.round(12 + 10 * power);
    for (let j = 0; j < n; j++) {
      const P = this.p[this.next], i = this.next; this.next = (this.next + 1) % this.max;
      const kind = j % 7 === 0 ? 2 : j % 3 === 0 ? 1 : 0;      // 0 paper flake, 1 graphite chip, 2 a long stroke
      const sp = (1.6 + Math.random() * 3.2) * (0.7 + 0.3 * power), side = (Math.random() - 0.5) * 2.2;
      P.x = point.x; P.y = point.y; P.z = point.z;
      P.vx = dx * sp - dz * side + (Math.random() - 0.5); P.vz = dz * sp + dx * side + (Math.random() - 0.5); P.vy = 0.8 + Math.random() * 2.8;
      P.rx = Math.random() * 6; P.ry = Math.random() * 6; P.rz = Math.random() * 6;
      P.wx = (Math.random() - 0.5) * 22; P.wy = (Math.random() - 0.5) * 22; P.wz = (Math.random() - 0.5) * 22;
      P.k = kind; P.t = 0; P.life = kind === 0 ? 0.9 + Math.random() * 0.6 : 0.45 + Math.random() * 0.35;
      const s = (kind === 0 ? 0.075 : 0.045) * (0.7 + Math.random() * 0.8);
      P.sx = kind === 2 ? 0.018 : s; P.sy = kind === 2 ? 0.22 + Math.random() * 0.18 : s * (0.6 + Math.random() * 0.6);
      this.mesh.setColorAt(i, hot && Math.random() < 0.5 ? this._hot : kind === 0 ? this._paper : this._lead);
    }
    this.mesh.instanceColor.needsUpdate = true;
    this.live = true;
  }
  update(dt) {
    if (!this.live) return;
    let any = false; const M = this._m, Q = this._q, E = this._e, S = this._s, V = this._v;
    for (let i = 0; i < this.max; i++) {
      const P = this.p[i];
      if (P.t >= 1) { M.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, M); continue; }
      any = true; P.t = Math.min(1, P.t + dt / P.life);
      const drag = P.k === 0 ? 3.2 : 1.2;                       // paper floats, graphite drops
      P.vx -= P.vx * drag * dt; P.vz -= P.vz * drag * dt; P.vy -= (P.k === 0 ? 3.5 : 9) * dt; if (P.k === 0) P.vy = Math.max(P.vy, -0.9);
      P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt;
      P.rx += P.wx * dt; P.ry += P.wy * dt; P.rz += P.wz * dt;
      const f = P.t < 0.75 ? 1 : 1 - (P.t - 0.75) / 0.25;
      Q.setFromEuler(E.set(P.rx, P.ry, P.rz)); S.set(P.sx * f, P.sy * f, 1); V.set(P.x, P.y, P.z);
      M.compose(V, Q, S); this.mesh.setMatrixAt(i, M);
    }
    this.mesh.count = this.max; this.mesh.instanceMatrix.needsUpdate = true;
    if (!any) { this.live = false; this.mesh.count = 0; }
  }
}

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
