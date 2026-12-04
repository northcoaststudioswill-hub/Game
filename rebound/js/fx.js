// Particles (one instanced pool), debris chunks, sparks and camera shake.
import * as THREE from 'three';

const MAX = 600;
export class FX {
  constructor(scene, low) {
    this.scene = scene;
    const geo = new THREE.IcosahedronGeometry(0.09, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false });
    this.mesh = new THREE.InstancedMesh(geo, mat, MAX);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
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
  spawn(pos, vel, color, life = 0.6, size = 1, grav = -9, drag = 1.5) {
    if (this.p.length >= MAX) this.p.shift();
    this.p.push({ x: pos.x, y: pos.y, z: pos.z, vx: vel.x, vy: vel.y, vz: vel.z, c: new THREE.Color(color), life, max: life, size, grav, drag });
  }
  burst(pos, color, n = 16, speed = 4, opts = {}) {
    const k = this.low ? 0.5 : 1;
    for (let i = 0; i < n * k; i++) {
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * (opts.up ?? 0.8), Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random() * 0.8));
      this.spawn(pos, v, Array.isArray(color) ? color[i % color.length] : color, opts.life ?? 0.5 + Math.random() * 0.4, opts.size ?? 1, opts.grav ?? -10);
    }
  }
  sparks(pos, dir, n = 3) {
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(-dir.x * 3 + (Math.random() - 0.5) * 3, 1 + Math.random() * 2.5, -dir.z * 3 + (Math.random() - 0.5) * 3);
      this.spawn(pos, v, Math.random() < 0.5 ? 0xffd04a : 0xff8a2a, 0.25 + Math.random() * 0.2, 0.45, -18, 0.5);
    }
  }
  dust(pos, n = 6, color = 0xcbbfa8) {
    for (let i = 0; i < n * (this.low ? 0.5 : 1); i++) {
      const a = Math.random() * Math.PI * 2;
      this.spawn(pos, new THREE.Vector3(Math.cos(a) * 2.5, 0.3 + Math.random(), Math.sin(a) * 2.5), color, 0.5, 1.6, 0.5, 3);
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
    const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 32), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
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
    for (const p of this.p) {
      const t = p.life / p.max; const sc = p.size * Math.min(1, t * 2.5);
      s.set(sc, sc, sc); q.identity(); m.compose(this._v.set(p.x, p.y, p.z), q, s);
      this.mesh.setMatrixAt(i, m); this.mesh.setColorAt(i, p.c); i++;
    }
    this.mesh.count = i; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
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
      r.m.scale.setScalar(0.5 + r.t * r.maxR); r.m.material.opacity = Math.max(0, 1 - r.t);
      if (r.t >= 1) { this.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); this.rings.splice(k, 1); }
    }
    this.shake = Math.max(0, this.shake - dt * 2.2);
  }
}
