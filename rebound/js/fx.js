// EFFECTS: one instanced pool of billboards with three kinds of particle, debris chunks, shock rings, Kip's
// speed ribbon and camera shake.
//   puff  - painted smoke: a lumpy two-tone cloud that curls apart as it ages (dust, landings, slides)
//   spark - a hot streak stretched along its own motion, bright enough to bloom (grinds)
//   chip  - a tumbling diamond of colour (bursts, pickups, confetti)
import THREE from './three.js';
import { LOOK, attachLook } from './look.js';

const MAX = 600, PUFF = 0, SPARK = 1, CHIP = 2;
function particles() {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const A = { p: at('ip', 4), v: at('iv', 4), c: at('ic', 4) }; // position+size, velocity+kind, colour+age
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { lkNoise: LOOK.lkNoise, lkShadow: LOOK.lkShadow },
    vertexShader: `attribute vec4 ip, iv, ic; varying vec2 vQ; varying vec4 vC; varying float vK, vS;
      void main(){ vQ = position.xy; vC = ic; vK = iv.w; vS = fract(ip.w * 91.7 + dot(iv.xyz, vec3(3.1, 1.7, 5.3)) * 0.0 + float(gl_InstanceID) * 0.618);
        vec4 c = viewMatrix * vec4(ip.xyz, 1.0); vec2 o = position.xy * ip.w; float a = ic.a;
        if (vK > 0.5 && vK < 1.5) { vec3 v = mat3(viewMatrix) * iv.xyz; float L = length(v.xy); vec2 d = L > 0.01 ? v.xy / L : vec2(0.0, 1.0); o = d * position.y * ip.w * (1.0 + L * 0.5) + vec2(d.y, -d.x) * position.x * ip.w * 0.34; }
        else if (vK > 1.5) { float r = a * 9.0 + vS * 6.28, s = sin(r), k = cos(r); o = mat2(k, -s, s, k) * vec2(position.x * abs(cos(a * 13.0 + vS * 6.0)), position.y) * ip.w; }
        else { float r = vS * 6.28, s = sin(r), k = cos(r); o = mat2(k, -s, s, k) * o; }
        c.xy += o; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `uniform sampler2D lkNoise; uniform vec3 lkShadow; varying vec2 vQ; varying vec4 vC; varying float vK, vS;
      void main(){ float r = length(vQ), a; vec3 c = vC.rgb;
        if (vK < 0.5) { float n = texture2D(lkNoise, vQ * 0.16 + vS * 7.0).b * 0.6 + texture2D(lkNoise, vQ * 0.34 + vS * 3.0).b * 0.4; float d = r + (0.5 - n) * 0.55 + vC.a * vC.a * 0.75; a = smoothstep(0.86, 0.78, d) * 0.74 * (1.0 - vC.a * 0.4);
          c = mix(c * 1.06, c * (lkShadow * 0.45 + 0.62), smoothstep(0.30, 0.56, r * 0.7 + (0.5 - n) * 0.5)); }
        else if (vK < 1.5) { a = smoothstep(1.0, 0.2, abs(vQ.x)) * smoothstep(1.0, 0.6, abs(vQ.y)) * (1.0 - vC.a * vC.a); c = mix(c, vec3(1.0, 0.95, 0.8), smoothstep(0.5, 0.0, abs(vQ.x))) * 3.2; }
        else { float d = abs(vQ.x) + abs(vQ.y); a = smoothstep(1.0, 0.92, d) * smoothstep(1.0, 0.7, vC.a); c *= mix(1.25, 0.8, step(0.0, vQ.x + vQ.y * 0.3)); }
        if (a < 0.02) discard; gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.onBeforeCompile = attachLook;
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3; return { mesh, A, g };
}

// THE RIBBON: a tapering streak of light behind Kip's board. Colour and strength come from what he's doing.
const RN = 26;
class Ribbon {
  constructor(scene) {
    this.pt = []; this.k = 0; this.t = 0; const g = new THREE.BufferGeometry(), n = RN * 2; this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); this.uv = new THREE.BufferAttribute(new Float32Array(n * 2), 2);
    const ix = []; for (let i = 0; i < RN; i++) { this.uv.setXY(i * 2, i / (RN - 1), 0); this.uv.setXY(i * 2 + 1, i / (RN - 1), 1); if (i < RN - 1) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute('position', this.pos); g.setAttribute('uv', this.uv); g.setIndex(ix);
    this.u = { col: { value: new THREE.Color(0xffffff) }, k: { value: 0 }, hot: { value: 0 }, t: { value: 0 }, n: { value: 1 } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: this.u,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 col; uniform float k, hot, t, n; varying vec2 vU;
        void main(){ float x = min(1.0, vU.x * n), y = vU.y * 2.0 - 1.0, wide = 1.0 - x * 0.6, l = smoothstep(0.34 * wide, 0.0, abs(y - 0.42)), m = smoothstep(0.22 * wide, 0.0, abs(y + 0.45)) * 0.7, e = max(l, m), a = pow(1.0 - x, 2.0) * smoothstep(0.0, 0.16, x) * e * k; // two strands
          vec3 c = mix(col, 0.55 + 0.45 * cos(6.2831 * (x * 1.2 - t * 1.4 + vec3(0.0, 0.33, 0.67))), hot); c = mix(c, vec3(1.0), smoothstep(0.7, 1.0, e) * 0.35);
          gl_FragColor = vec4(c * a * 0.85, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 2; scene.add(this.mesh); this._c = new THREE.Color();
  }
  // at: the point it streams from; want 0..1; hex colour; hot 0..1: rainbow (HYPE); w: half height in metres
  update(dt, at, want, hex, hot, eye, w = 0.12) {
    this.k += (want - this.k) * Math.min(1, dt * (want > this.k ? 9 : 5)); this.u.t.value += dt;
    if (this.pt.length && this.pt[0].distanceToSquared(at) > 36) this.pt.length = 0; // moved, not ridden: start again
    this.t += dt; if (!this.pt.length || this.t > 0.018) { this.t = 0; this.pt.unshift(at.clone()); if (this.pt.length > RN) this.pt.length = RN; } else this.pt[0].copy(at);
    this.mesh.visible = this.k > 0.02 && this.pt.length > 2; if (!this.mesh.visible) return;
    // turned to face the eye, so it reads from behind as well as from the side
    const n = this.pt.length; this.u.n.value = RN / n;
    const d = this._d ||= new THREE.Vector3(), v = this._v ||= new THREE.Vector3();
    for (let i = 0; i < RN; i++) { const j = Math.min(i, n - 1), p = this.pt[j], a = this.pt[Math.max(0, j - 1)], b = this.pt[Math.min(n - 1, j + 1)], s = w * (1 - i / RN * 0.7);
      d.copy(a).sub(b); v.copy(eye).sub(p); d.cross(v); if (d.lengthSq() < 1e-8) d.set(0, 1, 0); d.normalize().multiplyScalar(s);
      this.pos.setXYZ(i * 2, p.x - d.x, p.y - d.y, p.z - d.z); this.pos.setXYZ(i * 2 + 1, p.x + d.x, p.y + d.y, p.z + d.z); }
    this.pos.needsUpdate = true; this.u.col.value.lerp(this._c.set(hex), Math.min(1, dt * 8)); this.u.k.value = this.k; this.u.hot.value += (hot - this.u.hot.value) * Math.min(1, dt * 6);
  }
}

export class FX {
  constructor(scene, low) {
    this.scene = scene;
    const P = particles(); this.mesh = P.mesh; this.A = P.A; this.geo = P.g; scene.add(this.mesh);
    this.ribbon = new Ribbon(scene);
    // debris: chunky lit boxes
    const dgeo = new THREE.BoxGeometry(0.25, 0.25, 0.25);
    this.dmesh = new THREE.InstancedMesh(dgeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), 120);
    this.dmesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(120 * 3), 3);
    this.dmesh.frustumCulled = false; this.dmesh.castShadow = !low;
    scene.add(this.dmesh);
    this.p = []; this.d = [];
    this.shake = 0; this.low = low;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._s = new THREE.Vector3(); this._c = new THREE.Color(); this._v = new THREE.Vector3();
    this.rings = [];
  }
  spawn(pos, vel, color, life = 0.6, size = 1, grav = -9, drag = 1.5, kind = CHIP) {
    if (this.p.length >= MAX) this.p.shift();
    this.p.push({ x: pos.x, y: pos.y, z: pos.z, vx: vel.x, vy: vel.y, vz: vel.z, c: new THREE.Color(color), life, max: life, size, grav, drag, kind });
  }
  burst(pos, color, n = 16, speed = 4, opts = {}) {
    const k = this.low ? 0.5 : 1;
    for (let i = 0; i < n * k; i++) {
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * (opts.up ?? 0.8), Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random() * 0.8));
      this.spawn(pos, v, Array.isArray(color) ? color[i % color.length] : color, opts.life ?? 0.5 + Math.random() * 0.4, (opts.size ?? 1) * (0.7 + Math.random() * 0.6), opts.grav ?? -10, 1.5, opts.kind ?? CHIP);
    }
  }
  sparks(pos, dir, n = 3) {
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(-dir.x * 3 + (Math.random() - 0.5) * 3, 1 + Math.random() * 2.5, -dir.z * 3 + (Math.random() - 0.5) * 3);
      this.spawn(pos, v, Math.random() < 0.5 ? 0xffd04a : 0xff8a2a, 0.25 + Math.random() * 0.25, 0.55, -18, 0.5, SPARK);
    }
  }
  dust(pos, n = 6, color = 0xe6d6c4) {
    for (let i = 0; i < n * (this.low ? 0.5 : 1); i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1.2 + Math.random() * 1.6; this.spawn(pos, new THREE.Vector3(Math.cos(a) * s, 0.35 + Math.random() * 0.9, Math.sin(a) * s), color, 0.45 + Math.random() * 0.4, 1.9 + Math.random() * 1.7, 0.6, 3.2, PUFF);
    }
  }
  debris(pos, color, n = 8, speed = 6) {
    for (let i = 0; i < n; i++) {
      if (this.d.length >= 120) this.d.shift();
      this.d.push({
        p: pos.clone().add(new THREE.Vector3((Math.random() - 0.5), Math.random(), (Math.random() - 0.5))),
        v: new THREE.Vector3((Math.random() - 0.5) * speed, 3 + Math.random() * speed, (Math.random() - 0.5) * speed),
        r: new THREE.Euler(Math.random() * 3, Math.random() * 3, 0), w: new THREE.Vector3(Math.random() * 10, Math.random() * 10, 0),
        s: 0.6 + Math.random() * 1.4, life: 2.5 + Math.random(), c: new THREE.Color(color).offsetHSL(0, 0, (Math.random() - 0.5) * 0.15),
      });
    }
  }
  ring(pos, color = 0xffffff, maxR = 3) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(color) }, k: { value: 0 }, lkNoise: LOOK.lkNoise }, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 col; uniform float k; uniform sampler2D lkNoise; varying vec2 q; void main(){ float r = length(q), n = texture2D(lkNoise, vec2(atan(q.y, q.x) * 0.95493, k * 0.3)).b, w = mix(0.42, 0.02, k); float a = smoothstep(1.0, 0.97, r) * smoothstep(1.0 - w - 0.10 * n, 1.0 - w * 0.6, r) * (1.0 - k * k); if (a < 0.02) discard; gl_FragColor = vec4(col * 1.7, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
    m.rotation.x = -Math.PI / 2; m.position.copy(pos); m.position.y += 0.05;
    this.scene.add(m); this.rings.push({ m, t: 0, maxR });
  }
  addShake(a) { this.shake = Math.min(1.2, this.shake + a); this.onShake?.(a); }
  update(dt, groundFn) {
    const m = this._m, q = this._q, s = this._s;
    let i = 0;
    for (let k = this.p.length - 1; k >= 0; k--) {
      const p = this.p[k];
      p.life -= dt; if (p.life <= 0) { this.p.splice(k, 1); continue; }
      p.vy += p.grav * dt; const f = Math.exp(-p.drag * dt); p.vx *= f; p.vz *= f; p.vy *= f;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    }
    const A = this.A;
    for (const p of this.p) {
      const age = 1 - p.life / p.max, sc = 0.085 * p.size * (p.kind === PUFF ? 0.55 + 1.1 * Math.sqrt(age) : p.kind === SPARK ? 0.8 : Math.min(1, (1 - age) * 2.5));
      A.p.setXYZW(i, p.x, p.y, p.z, sc); A.v.setXYZW(i, p.vx, p.vy, p.vz, p.kind); A.c.setXYZW(i, p.c.r, p.c.g, p.c.b, age); i++;
    }
    this.geo.instanceCount = i; this.mesh.visible = i > 0; for (const k in A) { A[k].clearUpdateRanges(); A[k].addUpdateRange(0, i * 4); A[k].needsUpdate = true; }
    let j = 0;
    for (let k = this.d.length - 1; k >= 0; k--) {
      const d = this.d[k]; d.life -= dt; if (d.life <= 0) { this.d.splice(k, 1); continue; }
      d.v.y -= 22 * dt; d.p.addScaledVector(d.v, dt);
      const gy = groundFn ? groundFn(d.p) : 0;
      if (d.p.y < gy + 0.12) { d.p.y = gy + 0.12; d.v.y *= -0.35; d.v.x *= 0.7; d.v.z *= 0.7; d.w.multiplyScalar(0.7); }
      d.r.x += d.w.x * dt; d.r.y += d.w.y * dt;
    }
    for (const d of this.d) {
      const sc = d.s * Math.min(1, d.life * 2);
      q.setFromEuler(d.r); s.set(sc, sc * 0.6, sc); m.compose(d.p, q, s);
      this.dmesh.setMatrixAt(j, m); this.dmesh.setColorAt(j, d.c); j++;
    }
    this.dmesh.count = j; this.dmesh.instanceMatrix.needsUpdate = true; if (this.dmesh.instanceColor) this.dmesh.instanceColor.needsUpdate = true;
    for (let k = this.rings.length - 1; k >= 0; k--) {
      const r = this.rings[k]; r.t += dt * 2.5;
      r.m.scale.setScalar(0.5 + Math.sqrt(r.t) * r.maxR); r.m.material.uniforms.k.value = Math.min(1, r.t);
      if (r.t >= 1) { this.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); this.rings.splice(k, 1); }
    }
    this.shake = Math.max(0, this.shake - dt * 2.2);
  }
}
