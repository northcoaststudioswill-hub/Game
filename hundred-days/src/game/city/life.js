/**
 * Small life above and between: clockwork pigeons that scatter, and chimney smoke.
 */
import * as THREE from 'three';
import { makeRng } from '../../core/rng.js';
import { shared } from './surfaces.js';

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
    this.mesh = new THREE.InstancedMesh(g, m, N); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.name = 'birds'; parent.add(this.mesh);
    this.b = Array.from({ length: N }, (_, i) => { const flock = i % 5, down = flock < 3; const t = down ? this._ground(flock) : this._perch(); return { flock, down, p: t.clone(), to: t, from: t.clone(), t: 1, dur: 1, yaw: this.r.next() * 6, wait: this.r.range(2, 20), ph: this.r.next() * 9, arc: 1 }; });
  }
  _ground(f) { const [x, z] = this.grounds[f % this.grounds.length]; return new THREE.Vector3(x + this.r.gauss() * 0.7, 0, z + this.r.gauss() * 0.7); }
  _perch() { return new THREE.Vector3(...this.r.pick(this.perches)).add(new THREE.Vector3(this.r.range(-0.8, 0.8), 0, 0).applyAxisAngle(v.set(0, 1, 0), this.r.next() * 0)); }
  _fly(b, to, quick) { b.from.copy(b.p); b.to = to; b.t = 0; b.dur = Math.max(1.1, b.from.distanceTo(to) / (quick ? 7.5 : 5)); b.arc = 0.8 + this.r.next() * 2 + (quick ? 1 : 0); b.swing = this.r.range(-2.5, 2.5); }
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
            const c = time * 0.7 + b.ph; bob = Math.max(0, Math.sin(c * 3.1)) ** 6 * 0.6; if (Math.sin(c) > 0.55) { b.yaw += Math.sin(c * 5) * dt; b.p.x += Math.sin(b.yaw) * dt * 0.16; b.p.z += Math.cos(b.yaw) * dt * 0.16; } if (b.wait < 0) { b.down = false; this._fly(b, this._perch()); }
          }
        } else if (b.wait < 0) { let t = null; if (night < 0.4 && r.next() < 0.6) { t = this._ground(b.flock); for (const n of near) if (Math.hypot(n.x - t.x, n.z - t.z) < n.r + 1.5) { t = null; break; } } b.down = !!t; this._fly(b, t || this._perch()); }
      }
      this.flap.array[i] = flap; e.set(pitch + bob, b.yaw, 0, 'YXZ'); this.mesh.setMatrixAt(i, M.compose(b.p, q.setFromEuler(e), s));
    }
    this.flap.needsUpdate = true; this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** Smoke, moved entirely in the vertex shader. Chimneys go cold one after another. */
export function smoke(parent, sources) {
  const PUFFS = 11, r = makeRng(13), pos = [], a = [], b = [];
  for (const c of sources) { const cold = c.big ? 0.75 + r.next() * 0.2 : 0.2 + r.next() * 0.7, speed = r.range(0.06, 0.09); for (let i = 0; i < PUFFS; i++) { pos.push(c.x, c.y, c.z); a.push(i / PUFFS, speed / Math.sqrt(c.big || 1), r.next(), cold); b.push(c.big || 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aPuff', new THREE.Float32BufferAttribute(a, 4)); g.setAttribute('aBig', new THREE.Float32BufferAttribute(b, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTime: shared.uTime, uDecline: shared.uDecline, uCol: { value: new THREE.Color('#cfc6ba') }, uScale: { value: 800 } },
    vertexShader: `attribute vec4 aPuff; attribute float aBig; uniform float uTime, uDecline, uScale; varying float vA; varying float vSeed;
#include <fog_pars_vertex>
void main() { float t = fract(aPuff.x + uTime * aPuff.y); vec3 p = position; float h = t * (3.4 + aPuff.z) * aBig; p.y += h; p.x += (t * t * 2.6 + sin(uTime * 0.4 + aPuff.z * 9.0 + t * 4.0) * 0.3 * t) * aBig; p.z += t * t * 1.1 * aBig + cos(uTime * 0.3 + aPuff.z * 7.0 + t * 3.0) * 0.25 * t * aBig;
  vA = smoothstep(0.0, 0.1, t) * pow(1.0 - t, 1.4) * step(uDecline, aPuff.w) * 0.42; vSeed = aPuff.z; vec4 mvPosition = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition; gl_PointSize = min(220.0, (0.35 + t * 1.7) * aBig * uScale / -mvPosition.z);
#include <fog_vertex>
}`,
    fragmentShader: `uniform vec3 uCol; varying float vA; varying float vSeed;
#include <fog_pars_fragment>
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float d = length(q + 0.16 * sin(q.yx * 5.0 + vSeed * 20.0)); float a = smoothstep(1.0, 0.15, d) * vA; if (a < 0.004) discard; gl_FragColor = vec4(uCol * (0.86 - 0.22 * q.y), a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#ifdef USE_FOG
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 0.5 * smoothstep(fogNear, fogFar, vFogDepth));
#endif
}` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 3; p.name = 'smoke'; parent.add(p); return p;
}
