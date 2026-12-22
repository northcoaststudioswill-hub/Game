/**
 * Small life above and between: clockwork pigeons that scatter when someone comes near.
 */
import * as THREE from 'three';
import { makeRng } from '../../core/rng.js';

const N = 26;
const v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4();

function birdGeometry() {
  // body along +z: a lathe lying down; wings hinge at x = 0 and are flagged in aWing
  const pos = [], col = [], wing = [], idx = [], add = (p, c, w = 0) => { pos.push(...p); col.push(...c); wing.push(w); return pos.length / 3 - 1; };
  const slate = [0.27, 0.3, 0.36], neck = [0.2, 0.36, 0.34], pale = [0.62, 0.62, 0.64], brass = [0.6, 0.38, 0.12];
  const prof = [[0.004, -0.17, slate], [0.035, -0.13, slate], [0.052, -0.05, slate], [0.056, 0.02, pale], [0.044, 0.075, neck], [0.024, 0.1, neck], [0.03, 0.125, slate], [0.026, 0.15, slate], [0.007, 0.168, brass], [0.001, 0.195, brass]], n = 8; let base = 0;
  prof.forEach(([r, z, c], i) => { const lift = z > 0.05 ? (z - 0.05) * 0.95 : 0; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; add([Math.cos(a) * r, Math.sin(a) * r * 0.95 + 0.075 + lift, z], c); } if (i) for (let k = 0; k < n; k++) { const a = base + k, b = base + (k + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); base += k === n - 1 ? n : 0; } });
  { const a = add([-0.03, 0.082, -0.12], slate), b = add([0.03, 0.082, -0.12], slate), c = add([0.045, 0.075, -0.24], pale), d = add([-0.045, 0.075, -0.24], pale); idx.push(a, b, c, a, c, d, a, c, b, a, d, c); }
  for (const w of [-1, 1]) { const y = 0.105, a = add([w * 0.03, y, 0.06], slate, 0), b = add([w * 0.03, y, -0.09], slate, 0), c = add([w * 0.15, y, -0.08], pale, w * 0.55), d = add([w * 0.15, y, 0.055], slate, w * 0.55), f = add([w * 0.29, y, -0.09], slate, w); idx.push(a, b, c, a, c, d, d, c, f, a, c, b, a, d, c, d, f, c); }
  for (const w of [-1, 1]) { const a = add([w * 0.02, 0.03, 0], brass), b = add([w * 0.028, 0.03, 0], brass), c = add([w * 0.024, 0, 0.02], brass); idx.push(a, b, c, a, c, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aWing', new THREE.Float32BufferAttribute(wing, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** perches: roof points [x, y, z]; grounds: [x, z] where crumbs fall. */
export class Birds {
  constructor(parent, perches, grounds) {
    this.r = makeRng(71); this.perches = perches; this.grounds = grounds;
    const g = birdGeometry(); this.flap = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); this.flap.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aFlap', this.flap);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25 });
    m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWing, aFlap;').replace('#include <begin_vertex>', `#include <begin_vertex>
  { float open = step(0.001, abs(aFlap)), side = sign(aWing), w = abs(aWing); if (w > 0.0) { if (open < 0.5) transformed = vec3(side * (0.045 + 0.012 * w), 0.105 - 0.03 * w, position.z - 0.10 * w); else { transformed.y += aFlap * w * 0.17; transformed.x *= 1.0 - 0.18 * abs(aFlap) * w; } } }`); };
    this.mesh = new THREE.InstancedMesh(g, m, N); this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.name = 'birds'; parent.add(this.mesh);
    this.b = Array.from({ length: N }, (_, i) => { const flock = i % 5, down = flock < 3; const t = down ? this._ground(flock) : this._perch(); return { flock, down, p: t.clone(), to: t, from: t.clone(), t: 1, dur: 1, yaw: this.r.next() * 6, wait: this.r.range(2, 20), ph: this.r.next() * 9, arc: 1 }; });
  }
  _ground(f) { const [x, z] = this.grounds[f % this.grounds.length]; return new THREE.Vector3(x + this.r.gauss() * 0.7, 0, z + this.r.gauss() * 0.7); }
  _perch() { return new THREE.Vector3(...this.r.pick(this.perches)).add(new THREE.Vector3(this.r.range(-0.8, 0.8), 0, 0).applyAxisAngle(v.set(0, 1, 0), this.r.next() * 0)); }
  _fly(b, to, quick) { b.from.copy(b.p); b.to = to; b.t = 0; b.dur = Math.max(1.1, b.from.distanceTo(to) / (quick ? 7.5 : 5)); b.arc = 0.8 + this.r.next() * 2 + (quick ? 1 : 0); b.swing = this.r.range(-2.5, 2.5); }
  /** Somebody is throwing crumbs at [x, z]: those with nothing better to do come down for them, and stay while it lasts. */
  call(x, z) { let n = 0; for (let i = 0; i < this.mesh.count; i++) { const b = this.b[i]; if (b.mine) continue; if (b.t < 1) { if (b.down && Math.hypot(b.to.x - x, b.to.z - z) < 1.3) n++; continue; } if (b.down && Math.hypot(b.p.x - x, b.p.z - z) < 1.5) { n++; b.wait = Math.max(b.wait, 3); b.keen = true; } else if (n < 9 && this.r.next() < 0.06) { n++; b.down = true; this._fly(b, new THREE.Vector3(x + this.r.gauss() * 0.45, 0, z + this.r.gauss() * 0.45)); } } }
  /** movers: things they fear, [x, z] pairs; quiet: 0..1 how empty the sky has become. */
  update(dt, time, near, night, quiet) {
    const r = this.r, count = Math.round(N * (1 - 0.7 * quiet)); this.mesh.count = count;
    for (let i = 0; i < count; i++) {
      const b = this.b[i]; let flap = 0, pitch = 0, bob = 0;
      if (b.t < 1) {
        b.t = Math.min(1, b.t + dt / b.dur); const u = b.t, k = u * u * (3 - 2 * u), h = Math.sin(u * Math.PI);
        v.copy(b.p); b.p.lerpVectors(b.from, b.to, k); b.p.y += h * b.arc; const dx = b.to.x - b.from.x, dz = b.to.z - b.from.z, L = Math.hypot(dx, dz) || 1; b.p.x += -dz / L * h * b.swing; b.p.z += dx / L * h * b.swing;
        v.subVectors(b.p, v); if (v.lengthSq() > 1e-8) { b.yaw = Math.atan2(v.x, v.z); pitch = -Math.atan2(v.y, Math.hypot(v.x, v.z)) * 0.6; }
        flap = u > 0.94 ? 0.5 : Math.sin(time * (u < 0.35 ? 30 : 19) + b.ph) * (b.to.y < b.from.y && u > 0.55 ? 0.25 : 0.9) + 0.12;
        if (b.t >= 1) { b.p.copy(b.to); b.wait = r.range(b.down ? 14 : 8, b.down ? 60 : 30); }
      } else {
        b.wait -= dt;
        if (b.down) {
          let scare = night > 0.6; for (const n of near) if (Math.hypot(n.x - b.p.x, n.z - b.p.z) < n.r) scare = true;
          if (scare) { b.down = false; this._fly(b, this._perch(), true); }
          else { // peck about
            const c = time * (b.keen ? 1.5 : 0.7) + b.ph; if (b.keen && b.wait < 1) b.keen = false; bob = Math.max(0, Math.sin(c * 3.1)) ** 6 * 0.6; if (Math.sin(c) > 0.55) { b.yaw += Math.sin(c * 5) * dt; b.p.x += Math.sin(b.yaw) * dt * 0.16; b.p.z += Math.cos(b.yaw) * dt * 0.16; } if (b.wait < 0) { b.down = false; this._fly(b, this._perch()); }
          }
        } else if (b.wait < 0) { let t = null; if (night < 0.4 && r.next() < 0.6) { t = this._ground(b.flock); for (const n of near) if (Math.hypot(n.x - t.x, n.z - t.z) < n.r + 1.5) { t = null; break; } } b.down = !!t; this._fly(b, t || this._perch()); }
      }
      this.flap.array[i] = flap; e.set(pitch + bob, b.yaw, 0, 'YXZ'); this.mesh.setMatrixAt(i, M.compose(b.p, q.setFromEuler(e), s));
    }
    this.flap.needsUpdate = true; this.mesh.instanceMatrix.needsUpdate = true;
  }
}
