// Riddles: the Makers' round sieves, over the dunes.
//
// What they are (canon): a bent-wood rim a stride across, a web of split withies in it. Clay wants fine sand in it, all
// of a size, or it cracks in the fire; they dug the dunes for it and shook it through these. Woken, they still do.
// A flock of four works a stretch of dune: each dips its rim along a crest, comes up full on the wind, and goes along
// slowly, low, rocking, with the sand falling through it in a thin sheet; empty, it tips and goes down for more. Where
// they have been over, the ground is fine and even, and what seeds were in the sand come through with it: the grass
// stands thickest under them.
//
//  - He keeps still under them and one comes over and shakes its sand on him (and then the whisks want him).
//  - A gust takes them all up and off down-wind, tilting; they work their way back.
//  - When the dust comes over they turn up on their edges in a row, faces to it, and strain it.
//  - At night they lie in a stack on the crest, one in another.
//
// Two instanced draws: the riddles, and the sand falling from them.

import * as THREE from 'three';
import { TAU, clamp, lerp, makeRng, smoothstep } from '../../core/math.js';
import { FLOCKS, WIND, siteOut, levelOut } from './plan.js';
import { roadAt } from '../height.js';
import { riddleGeo } from './shapes.js';
import { movingMat } from './mats.js';
import { stands } from './ground.js';
import { riddleShake, riddleScoop } from './voices.js';

const N = 4, SEE = 150, REACH = 15;

export class Riddles {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.flocks = []; this.list = []; this.time = 0; }
  *build(group) {
    const W = this.low.world, T = (x, z) => this.low.land.groundAt(x, z), r = this.rng = makeRng(8207);
    for (const [fx, fz] of FLOCKS) {
      // up from the plan's point to the crest nearest it; the line of the crest is the way the ground stays high
      let x = fx, z = fz, best = -1e9, bx = x, bz = z; for (let a = 0; a < 9; a++) for (let q = 0; q <= 14; q += 2) { const px = fx + Math.cos(a / 9 * TAU) * q, pz = fz + Math.sin(a / 9 * TAU) * q; if (siteOut(px, pz) < 9 || levelOut(px, pz) < 9 || roadAt(px, pz).d < 5 || this.wild.rock(px, pz) < 3) continue; const h = T(px, pz) - q * 0.02; if (h > best) { best = h; bx = px; bz = pz; } } x = bx; z = bz;
      let ax = 0, ah = -1e9; for (let a = 0; a < 8; a++) { const s = Math.sin(a / 8 * Math.PI), c = Math.cos(a / 8 * Math.PI), h = T(x + c * 6, z + s * 6) + T(x - c * 6, z - s * 6) + T(x + c * 12, z + s * 12) + T(x - c * 12, z - s * 12); if (h > ah) { ah = h; ax = a / 8 * Math.PI; } }
      const F = { x, z, ux: Math.cos(ax), uz: Math.sin(ax), d: 1e9, list: [] }; this.flocks.push(F);
      for (let k = 0; k < N; k++) { const o = { F, k, x: x + F.ux * (k * 4 - 6), z: z + F.uz * (k * 4 - 6), y: T(x, z) + 1.4, vx: 0, vy: 0, vz: 0, tx: 0, tz: 0, h: 1.4, st: 'pick', t: r() * 4, load: r(), nx: 0, ny: 1, nz: 0, yaw: r() * TAU, ph: r() * TAU, fall: 0, shake: 0, size: 0.88 + r() * 0.3 }; F.list.push(o); this.list.push(o); }
      yield;
    }
    const n = this.list.length;
    this.im = new THREE.InstancedMesh(riddleGeo(W.strata), movingMat(W.shared, { glow: 0.3, side: THREE.DoubleSide }), n); this.im.name = 'low-riddles'; this.im.castShadow = true; this.im.receiveShadow = true;
    // the sand under each: two crossed sheets, a thin fall drawn in the shader
    const g = new THREE.BufferGeometry(), P = [], U = [], I = [];
    for (const [cx, cz] of [[1, 0], [0.35, 0.94]]) { const o = P.length / 3; for (let j = 0; j <= 1; j++) for (const s of [-1, 1]) { P.push(cx * s * 0.43, -j, cz * s * 0.43); U.push(s * 0.5 + 0.5, j); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); this.falls = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aFall', this.falls);
    this.uv = { uTime: W.shared.uTime, uNoise: W.shared.uNoise, uCol: { value: new THREE.Color() } };
    this.vm = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.uv,
      vertexShader: `attribute vec2 aFall; varying vec2 vU; varying vec2 vF; varying float vS; uniform float uTime;
        void main() { vU = uv; vF = aFall; vS = float(gl_InstanceID) * 0.37; vec4 w = instanceMatrix * vec4(position, 1.0); float d = uv.y * uv.y; w.x += ${WIND.x.toFixed(3)} * d * aFall.y; w.z += ${WIND.z.toFixed(3)} * d * aFall.y; gl_Position = projectionMatrix * viewMatrix * modelMatrix * w; }`,
      fragmentShader: `uniform sampler2D uNoise; uniform float uTime; uniform vec3 uCol; varying vec2 vU; varying vec2 vF; varying float vS;
        void main() { float n = texture2D(uNoise, vec2(vU.x * 1.7 + vS, vU.y * 0.16 - uTime * 0.42 + vS)).r * 0.65 + texture2D(uNoise, vec2(vU.x * 4.6 - vS, vU.y * 0.3 - uTime * 0.75)).g * 0.35;
          float a = smoothstep(0.36, 0.7, n) * vF.x * smoothstep(0.0, 0.16, vU.x) * smoothstep(1.0, 0.84, vU.x) * (1.0 - 0.72 * vU.y); if (a < 0.01) discard; gl_FragColor = vec4(uCol, a * 0.62);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }), n); this.vm.name = 'low-sift';
    for (const m of [this.im, this.vm]) { m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); }
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._q2 = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); this._n = new THREE.Vector3(); this._up = new THREE.Vector3(0, 1, 0);
  }
  update(dt, ctx, w) {
    const p = ctx.pos, f = this.low.game.scene.fog.color; let n = 0; this.time += dt; this.uv.uCol.value.setRGB(f.r * 1.12, f.g * 0.98, f.b * 0.74);
    for (const F of this.flocks) {
      F.d = Math.hypot(p.x - F.x, p.z - F.z); if (F.d > SEE) continue;
      const night = w.night > 0.6, dust = w.dust > 0.2;
      for (const o of F.list) { this._one(o, F, dt, p, ctx, w, night, dust); this._draw(o, n++, F, w); }
    }
    this.im.count = this.vm.count = n; this.im.visible = this.vm.visible = n > 0; this.im.castShadow = !w.weather.front; if (n) { this.im.instanceMatrix.needsUpdate = this.vm.instanceMatrix.needsUpdate = this.falls.needsUpdate = true; }
  }
  _one(o, F, dt, p, ctx, w, night, dust) {
    const T = this.low.land, r = this.rng, S = ctx.sound, gy = T.groundAt(o.x, o.z), d = Math.hypot(p.x - o.x, p.z - o.z); o.t += dt; let h = o.h, sp = 1.0, sift = 0, ex = 0, ez = 0, on = 0;
    if (d < 20) w.note('riddle-first', o.x, o.z, 20);
    if (dust && o.st !== 'edge') { o.st = 'edge'; o.t = 0; } if (night && !dust && o.st !== 'stack') { o.st = 'stack'; o.t = -o.k * 2.2; }
    switch (o.st) {
      case 'pick': {   // down on the crest somewhere along it, for more
        const a = (r() - 0.5) * 2 * REACH; let x = F.x + F.ux * a, z = F.z + F.uz * a; if (siteOut(x, z) < 5 || this.wild.rock(x, z) < 1.2 || stands(this.low.world.collision, x, z, 1.2)) { x = F.x; z = F.z; } o.tx = x; o.tz = z; o.st = 'down'; o.t = 0; break;
      }
      case 'down': h = 0.75; sp = 1.7; if (Math.hypot(o.tx - o.x, o.tz - o.z) < 0.6 || o.t > 12) { o.st = 'scoop'; o.t = 0; if (d < 40) riddleScoop(S, this._v.set(o.x, o.y, o.z)); } break;
      case 'scoop': {   // the rim along the sand, its edge in it
        h = lerp(0.75, 0.2, smoothstep(0, 0.5, o.t)) + smoothstep(1.1, 1.7, o.t) * 0.9; sp = 1.1; o.tx = F.x + F.ux * 30 * (o.k & 1 ? 1 : -1); o.tz = F.z + F.uz * 30 * (o.k & 1 ? 1 : -1); ex = F.ux * (o.k & 1 ? 1 : -1) * 0.62; ez = F.uz * (o.k & 1 ? 1 : -1) * 0.62;
        if (o.t > 0.4 && o.t < 1.2 && d < 45 && Math.random() < dt * 22) w.puffs.spawn(o.x, gy + 0.08, o.z, 2, 0.6, -ex, -ez, 0.9);
        o.load = Math.min(1, o.load + dt * 0.75); if (o.t > 1.7) { o.st = 'sift'; o.t = 0; o.h = 1.35 + r() * 1.1; const b = r() * TAU, q = 5 + r() * 9; o.tx = F.x + Math.cos(b) * q + WIND.x * 5; o.tz = F.z + Math.sin(b) * q; if (siteOut(o.tx, o.tz) < 4 || this.wild.rock(o.tx, o.tz) < 1.2) { o.tx = F.x; o.tz = F.z; } } break;
      }
      case 'sift': {   // along, slowly, rocking, the sand falling through it
        sp = 0.62; sift = 1; on = 1; o.load -= dt * 0.085;
        // someone keeping still below: over him, if he is on their ground
        if (w.still > 3.4 && d < 13 && !w.drays.riding && w.sanded <= 0 && !F.list.some((q) => q !== o && q.over)) { o.over = true; } if (o.over) { if (w.still < 0.4) o.over = false; else { o.tx = p.x; o.tz = p.z; o.h = 2.75; sp = 1.1; o.load = Math.max(o.load, 0.2); if (d < 0.7) { o.oT = (o.oT || 0) + dt; if (Math.random() < dt * 16) w.puffs.spawn(p.x, p.y + 1.7, p.z, 2, 0.35, 0, 0, 1); if (o.oT > 3) { w.sanded = 40; w.note('riddle-him', o.x, o.z, 4); o.over = false; o.oT = 0; o.load = 0; } } } }
        if (d < 9 && w.growth.near > 0.35) w.note('riddle-seed', o.x, o.z, 9);
        if ((o.shake -= dt) <= 0) { o.shake = 2.4 + r() * 1.5; if (d < 34) riddleShake(S, this._v.set(o.x, o.y, o.z)); }
        if (o.load <= 0 || (o.t > 5 && Math.hypot(o.tx - o.x, o.tz - o.z) < 0.5)) { if (o.load <= 0) { o.st = 'pick'; o.over = false; } else { const b = r() * TAU, q = 4 + r() * 10; o.tx = F.x + Math.cos(b) * q; o.tz = F.z + Math.sin(b) * q; if (siteOut(o.tx, o.tz) < 4 || this.wild.rock(o.tx, o.tz) < 1.2) { o.tx = F.x; o.tz = F.z; } o.t = 0; } } break;
      }
      case 'edge': {   // the dust over them: up on their edges, in a row across it
        const a = (o.k - 1.5) * 1.25; o.tx = F.x - WIND.z * a; o.tz = F.z + WIND.x * a; h = 0.95; sp = 2.6; ex = -WIND.x * 1.32; ez = -WIND.z * 1.32; sift = w.dust * 0.8; if (o.t > 4 && d < 14) w.note('riddle-edge', o.x, o.z, 14); if (!dust) { o.st = 'sift'; o.t = 0; o.load = 1; } break;
      }
      case 'stack': { if (o.t < 0) break; o.tx = F.x; o.tz = F.z; const there = Math.hypot(o.tx - o.x, o.tz - o.z); h = there < 0.5 ? 0.09 + o.k * 0.105 : 1.2; sp = there < 0.5 ? 0.5 : 1.3; if (there < 0.06) { o.x = F.x; o.z = F.z; o.vx = o.vz = 0; o.sat = true; if (d < 8) w.note('riddle-night', o.x, o.z, 8); } if (!night) { o.sat = false; o.st = 'sift'; o.t = -o.k * 1.5; o.load = 0.3; } break; }
    }
    // pushed about by gusts, all together
    const g = o.st === 'edge' || o.sat ? 0 : smoothstep(0.55, 1, w.gust); if (g > 0.5 && d < 16) w.note('riddle-gust', o.x, o.z, 16);
    const dx = o.tx - o.x, dz = o.tz - o.z, l = Math.hypot(dx, dz) || 1, wx = dx / l * Math.min(sp, l * 1.2) + WIND.x * g * 2.2, wz = dz / l * Math.min(sp, l * 1.2) + WIND.z * g * 2.2, k = Math.min(1, dt * (o.st === 'scoop' ? 3 : 1.6));
    const ax = (wx - o.vx), az = (wz - o.vz); o.vx += ax * k; o.vz += az * k; o.x += o.vx * dt; o.z += o.vz * dt;
    // (its rim clears the ground under both edges, and him)
    let floor = gy; if (o.st !== 'scoop' && !o.sat && o.st !== 'edge') { floor = Math.max(gy, T.groundAt(o.x + 0.8, o.z) - 0.1, T.groundAt(o.x - 0.8, o.z) - 0.1, T.groundAt(o.x, o.z + 0.8) - 0.1, T.groundAt(o.x, o.z - 0.8) - 0.1); if (d < 1.1) h = Math.max(h, 2.5); }
    const bob = o.sat ? 0 : 0.07 * Math.sin(this.time * 1.3 + o.ph) + g * 0.9, wy = floor + h + bob; o.vy += ((wy - o.y) * 9 - o.vy * 4.6) * dt; o.y += o.vy * dt; if (o.y < gy + 0.06 && !o.sat) { o.y = gy + 0.06; o.vy = Math.max(0, o.vy); }
    if (o.sat) o.y += (F0(T, F) + h - o.y) * Math.min(1, dt * 6);
    // laid over by how it is going, rocked as it sifts, up on its edge for the scoop and the dust
    const rk = on ? 0.2 * Math.sin(this.time * 7.5 + o.ph) * (0.55 + 0.45 * Math.sin(this.time * 0.8 + o.ph)) : 0, s = Math.sin(o.yaw), c = Math.cos(o.yaw), q = o.sat ? 0 : 1, mx = clamp(o.vx * 0.13 + ax * 0.16, -0.7, 0.7) * q + ex + rk * c, mz = clamp(o.vz * 0.13 + az * 0.16, -0.7, 0.7) * q + ez + rk * s, e = Math.min(1, dt * (on ? 9 : 4)); o.nx += (mx - o.nx) * e; o.nz += (mz - o.nz) * e; o.yaw += dt * (on ? 0.12 : 0.05) * q;
    o.fall += (sift * (o.st === 'sift' ? smoothstep(0, 0.12, o.load) : 1) - o.fall) * Math.min(1, dt * 2.2);
  }
  _draw(o, i, F, w) {
    const l = Math.hypot(o.nx, o.nz), th = Math.min(1.5, l), T = this.low.land, k = (1 - smoothstep(SEE - 25, SEE, F.d)) * o.size; this._n.set(l > 1e-4 ? o.nx / l * Math.sin(th) : 0, Math.cos(th), l > 1e-4 ? o.nz / l * Math.sin(th) : 0); this._q.setFromUnitVectors(this._up, this._n); this._q2.setFromAxisAngle(this._up, o.yaw); this._q.multiply(this._q2);
    this.im.setMatrixAt(i, this._m.compose(this._v.set(o.x, o.y, o.z), this._q, this._s.set(k, k, k)));
    const drop = Math.max(0.05, o.y - T.groundAt(o.x, o.z)), on = o.fall * (1 - smoothstep(60, 95, F.d)); this._q2.setFromAxisAngle(this._up, o.yaw); this.vm.setMatrixAt(i, this._m.compose(this._v.set(o.x, o.y - 0.02, o.z), this._q2, this._s.set(k, on > 0.01 ? drop : 0, k))); this.falls.setXY(i, on, 0.1 + 0.9 * w.blow);
  }
  probe() { return this.list.map((o) => ({ st: o.st, x: o.x, y: o.y, z: o.z, load: o.load, ground: this.low.land.groundAt(o.x, o.z) })); }
}
const F0 = (T, F) => T.groundAt(F.x, F.z);
