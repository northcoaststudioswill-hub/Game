// Physical effects: sparks off steel, water thrown up in the ford, dust and grit from the bank,
// steam from the ram's vent, and the blade's trail. Pooled, cheap, additive where it should glow.
import * as THREE from 'three';

function dotTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t;
}

export class FX {
  constructor(scene, opts = {}) {
    this.scene = scene;
    const N = opts.max ?? 900;
    this.N = N;
    this.p = new Float32Array(N * 3); this.v = new Float32Array(N * 3); this.life = new Float32Array(N); this.max = new Float32Array(N);
    this.col = new Float32Array(N * 3); this.size = new Float32Array(N); this.kind = new Uint8Array(N); this.alpha = new Float32Array(N);
    const tex = dotTex();
    const mk = (blending) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(N), 1));
      g.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(N), 1));
      const m = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending, uniforms: { uTex: { value: tex }, uScale: { value: 600 } },
        vertexShader: `attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA;
          uniform float uScale; void main(){ vC = color; vA = alpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = size * uScale / -mv.z; }`,
        fragmentShader: `uniform sampler2D uTex; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC, t.a * vA); if (gl_FragColor.a < 0.01) discard; }`,
      });
      const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts); return pts;
    };
    this.glow = mk(THREE.AdditiveBlending);   // sparks, embers
    this.soft = mk(THREE.NormalBlending);     // water, dust, steam
    this.i = 0;
    this.trails = [];
    this.ground = () => 0;
  }
  emit(kind, pos, n, o = {}) {
    for (let k = 0; k < n; k++) {
      const i = this.i = (this.i + 1) % this.N;
      const dir = o.dir || [0, 1, 0], spread = o.spread ?? 1, sp = (o.speed ?? 3) * (0.4 + Math.random() * 0.8);
      const rx = (Math.random() - 0.5) * 2 * spread, ry = (Math.random() - 0.5) * 2 * spread, rz = (Math.random() - 0.5) * 2 * spread;
      let vx = dir[0] + rx, vy = dir[1] + ry, vz = dir[2] + rz; const l = Math.hypot(vx, vy, vz) || 1;
      this.p.set([pos.x + (Math.random() - 0.5) * (o.jitter ?? 0.05), pos.y + (Math.random() - 0.5) * (o.jitter ?? 0.05), pos.z + (Math.random() - 0.5) * (o.jitter ?? 0.05)], i * 3);
      this.v.set([vx / l * sp, vy / l * sp, vz / l * sp], i * 3);
      this.max[i] = this.life[i] = (o.life ?? 0.5) * (0.6 + Math.random() * 0.8);
      const c = o.color || [1, 0.8, 0.4]; this.col.set(c, i * 3);
      this.size[i] = (o.size ?? 0.05) * (0.6 + Math.random() * 0.8); this.kind[i] = o.glow ? 1 : 0;
      this.alpha[i] = o.alpha ?? 1;
      this.p[i * 3 + 1] += 0; this.grav = this.grav || new Float32Array(this.N); this.grav[i] = o.gravity ?? 9.8;
      this.drag = this.drag || new Float32Array(this.N); this.drag[i] = o.drag ?? 0.5;
      this.grow = this.grow || new Float32Array(this.N); this.grow[i] = o.grow ?? 0;
    }
  }
  sparks(pos, dir, n = 18) { this.emit('spark', pos, n, { dir, spread: 0.7, speed: 6, life: 0.35, color: [1, 0.78, 0.4], size: 0.035, glow: true, gravity: 12, drag: 0.8 }); this.emit('flash', pos, 1, { speed: 0, life: 0.08, color: [1, 0.95, 0.8], size: 0.5, glow: true, gravity: 0 }); }
  splash(pos, n = 30, s = 1) { this.emit('water', pos, n, { dir: [0, 1, 0], spread: 0.55, speed: 3.2 * s, life: 0.7, color: [0.82, 0.9, 0.92], size: 0.07 * s, alpha: 0.75, gravity: 9.8, drag: 0.2, jitter: 0.25 }); }
  dust(pos, n = 10, col = [0.55, 0.48, 0.38]) { this.emit('dust', pos, n, { dir: [0, 0.4, 0], spread: 1, speed: 0.9, life: 0.9, color: col, size: 0.16, alpha: 0.35, gravity: -0.3, drag: 2.2, grow: 0.5, jitter: 0.2 }); }
  steam(pos, dir, n = 12) { this.emit('steam', pos, n, { dir, spread: 0.35, speed: 2.4, life: 0.8, color: [0.92, 0.92, 0.9], size: 0.12, alpha: 0.5, gravity: -1.2, drag: 2.5, grow: 0.9 }); }
  sweat(pos, dir, n = 6) { this.emit('water', pos, n, { dir, spread: 0.7, speed: 2.6, life: 0.4, color: [0.92, 0.94, 0.95], size: 0.035, alpha: 0.8, gravity: 9.8, drag: 0.4 }); }
  blood(pos, dir, n = 8) { this.emit('blood', pos, n, { dir, spread: 0.6, speed: 2.5, life: 0.5, color: [0.35, 0.03, 0.03], size: 0.03, alpha: 0.95, gravity: 11, drag: 0.3 }); }

  // blade trail: a ribbon from recent base/tip samples
  trail(blade, color = [1, 0.95, 0.85]) {
    const n = 22;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
    g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n * 2), 1));
    const I = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(I);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(...color) }, uOn: { value: 0 } },
      vertexShader: 'attribute float a; varying float vA; void main(){ vA = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uC; uniform float uOn; varying float vA; void main(){ gl_FragColor = vec4(uC, vA * (0.1 + 0.48 * vA) * uOn); }' });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.scene.add(mesh);
    // add(): a swing the body skipped between two held poses, laid in as one smear
    const T = { blade, mesh, hist: [], on: 0, n, acc: 0, add(samples) { for (const s of samples) this.hist.unshift(s); if (this.hist.length > n) this.hist.length = n; this.acc = 0; } };
    this.trails.push(T); return T;
  }

  update(dt) {
    const p = this.p, v = this.v;
    for (let i = 0; i < this.N; i++) {
      if (this.life[i] <= 0) continue;
      const k = i * 3;
      this.life[i] -= dt;
      const dr = Math.exp(-(this.drag?.[i] ?? 0.5) * dt);
      v[k] *= dr; v[k + 1] = v[k + 1] * dr - (this.grav?.[i] ?? 9.8) * dt; v[k + 2] *= dr;
      p[k] += v[k] * dt; p[k + 1] += v[k + 1] * dt; p[k + 2] += v[k + 2] * dt;
      const gy = this.ground(p[k], p[k + 2]);
      if (p[k + 1] < gy) { p[k + 1] = gy; v[k + 1] *= -0.25; v[k] *= 0.5; v[k + 2] *= 0.5; if (this.kind[i] === 1) this.life[i] = Math.min(this.life[i], 0.08); }
      this.size[i] += (this.grow?.[i] ?? 0) * dt;
    }
    for (const [pts, glow] of [[this.glow, 1], [this.soft, 0]]) {
      const P = pts.geometry.attributes.position.array, C = pts.geometry.attributes.color.array, S = pts.geometry.attributes.size.array, A = pts.geometry.attributes.alpha.array;
      for (let i = 0; i < this.N; i++) {
        if (this.kind[i] !== glow || this.life[i] <= 0) { A[i] = 0; S[i] = 0; continue; }
        const k = i * 3, u = this.life[i] / this.max[i];
        P[k] = p[k]; P[k + 1] = p[k + 1]; P[k + 2] = p[k + 2];
        C[k] = this.col[k]; C[k + 1] = this.col[k + 1]; C[k + 2] = this.col[k + 2];
        S[i] = this.size[i]; A[i] = this.alpha[i] * Math.min(1, u * 2.5);
      }
      for (const a of ['position', 'color', 'size', 'alpha']) pts.geometry.attributes[a].needsUpdate = true;
    }
    // trails
    const tb = new THREE.Vector3(), tt = new THREE.Vector3();
    for (const T of this.trails) {
      T.blade.base.getWorldPosition(tb); T.blade.tip.getWorldPosition(tt);
      // the ribbon ages in fight time, so a smear hangs in the air through a hit-stop
      if (T.hist.length && T.hist[0][1].distanceToSquared(tt) > 2.6) T.hist.length = 0;   // the body was moved: no ribbon across the gap
      T.acc += dt;
      if (T.acc >= 1 / 110 || !T.hist.length) { T.acc = 0; T.hist.unshift([tb.clone(), tt.clone()]); if (T.hist.length > T.n) T.hist.pop(); }
      else { T.hist[0][0].copy(tb); T.hist[0][1].copy(tt); }
      const U0 = T.mesh.material.uniforms.uOn; if (!T.on && U0.value < 0.004) { U0.value = 0; T.mesh.visible = false; continue; } T.mesh.visible = true;
      const P = T.mesh.geometry.attributes.position.array, A = T.mesh.geometry.attributes.a.array;
      for (let i = 0; i < T.n; i++) {
        const h = T.hist[Math.min(i, T.hist.length - 1)];
        tb.copy(h[0]).lerp(h[1], 0.4);
        P.set(tb.toArray(), i * 6); P.set(h[1].toArray(), i * 6 + 3);
        const a = 1 - i / (T.n - 1); A[i * 2] = a * 0.2; A[i * 2 + 1] = a;
      }
      T.mesh.geometry.attributes.position.needsUpdate = true; T.mesh.geometry.attributes.a.needsUpdate = true;
      const U = T.mesh.material.uniforms.uOn;
      U.value += ((T.on ? 1 : 0) - U.value) * Math.min(1, dt * (T.on ? 60 : 9));
      T.mesh.layers.mask = U.value > 0.35 ? 3 : 1;   // a live smear is drawn in an impact frame too
    }
  }
}
