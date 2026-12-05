// Sediment cairns: small stacks of banded slabs left about the land. A blow knocks one apart and
// the slabs tumble and settle where they fall; after a while they drift back and lay themselves down
// again, bottom first, the way time lays down strata. A toy for the melee and for the camera.

import * as THREE from 'three';
import { TAU, makeRng, clamp01 } from '../core/math.js';
import { ROW } from '../world/strata.js';
import { prism } from '../world/sedgen.js';

const G = 9.8;
const REFORM_AFTER = 14, REFORM_TIME = 3.2;

function slabOutline(r, rng, n = 18) {
  const ph = rng() * TAU, k = 0.08 + rng() * 0.08, sx = 1 + rng() * 0.3;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, rr = r * (1 + k * Math.sin(a * 2 + ph) + 0.05 * Math.sin(a * 5 + ph * 2));
    pts.push([Math.cos(a) * rr * sx, Math.sin(a) * rr]);
  }
  return pts;
}

export class Cairn {
  constructor(world, x, z, seed = 1, scale = 1) {
    const rng = makeRng(seed * 131 + 7), C = world.collision;
    this.world = world; this.x = x; this.z = z;
    this.y0 = C.groundHeight(x, z) - 0.02;
    this.group = new THREE.Group(); this.group.name = 'cairn';
    this.slabs = []; this.state = 'standing'; this.t = 0;
    const n = 4 + Math.floor(rng() * 3);
    let y = this.y0;
    for (let i = 0; i < n; i++) {
      const top = i === n - 1;
      const r = (0.30 - i * 0.03 + rng() * 0.05) * scale, h = (0.08 + rng() * 0.07 + (top ? 0.03 : 0)) * scale;
      const stone = rng() < 0.4;
      const geo = prism(world.strata, {
        outline: slabOutline(r, rng), dense: false, y0: -h / 2, y1: h / 2, rowH: 0.035, row: stone ? ROW.STONE : ROW.ARCH,
        amp: 0.012, erosion: 0.01, seed: seed * 17 + i, coord: (p) => p.y + seed * 0.71 + i * 0.37,
        capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x, p.z) * 1.8 + i + seed,
      });
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, stone ? world.mats.stone : world.mats.arch);
      mesh.castShadow = true; mesh.receiveShadow = true;
      const rest = { p: new THREE.Vector3(x + (rng() - 0.5) * 0.03, y + h / 2, z + (rng() - 0.5) * 0.03), e: new THREE.Euler((rng() - 0.5) * 0.06, rng() * TAU, (rng() - 0.5) * 0.06) };
      mesh.position.copy(rest.p); mesh.rotation.copy(rest.e);
      this.group.add(mesh);
      this.slabs.push({ mesh, r, h, rest, v: new THREE.Vector3(), w: new THREE.Vector3(), from: { p: new THREE.Vector3(), q: new THREE.Quaternion() }, still: 0 });
      y += h + 0.002;
    }
    this.top = y;
    this.shape = C.addCylinder({ x, z, r: 0.34 * scale, y0: this.y0 - 0.3, y1: y, walkable: false, blocksCamera: false, tag: 'cairn' });
    this._q = new THREE.Quaternion(); this._qr = new THREE.Quaternion(); this._e = new THREE.Euler(); this._ax = new THREE.Vector3();
  }

  /** Same contract as the stele: returns true when the blow connected. */
  strike(point, dirX, dirZ, power) {
    if (this.state !== 'standing') return false;
    const d = Math.hypot(point.x - this.x, point.z - this.z);
    if (d > 0.85 || point.y < this.y0 - 0.3 || point.y > this.top + 0.9) return false;
    this.state = 'scattered'; this.t = 0;
    this.shape.x = 1e6;                                     // no longer an obstacle
    const hitY = Math.min(point.y, this.top);
    this.slabs.forEach((s, i) => {
      const above = clamp01((s.rest.p.y - this.y0) / Math.max(0.05, this.top - this.y0));
      const k = (1.3 + 2.2 * above) * (0.75 + 0.25 * power) * (0.7 + 0.6 * Math.random());
      const side = (Math.random() - 0.5) * 1.2;
      s.v.set(dirX * k - dirZ * side, 1.0 + 1.8 * above * Math.random() + 0.4 * power, dirZ * k + dirX * side);
      if (hitY < s.rest.p.y - 0.2) s.v.multiplyScalar(0.6);
      s.w.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 14).multiplyScalar(0.5 + 0.5 * above);
      s.still = 0;
    });
    return true;
  }

  update(dt) {
    if (this.state === 'standing') return;
    dt = Math.min(dt, 1 / 30);
    this.t += dt;
    const C = this.world.collision;
    if (this.state === 'scattered') {
      for (const s of this.slabs) {
        const m = s.mesh;
        s.v.y -= G * dt;
        m.position.addScaledVector(s.v, dt);
        const g = C.groundHeight(m.position.x, m.position.z, m.position.y + 0.25) + s.h * 0.5;
        if (m.position.y < g) {
          m.position.y = g;
          if (s.v.y < -1.2 && this.sound) this.sound.clack(m.position, -s.v.y + Math.hypot(s.v.x, s.v.z) * 0.3);
          if (s.v.y < 0) s.v.y *= -0.22;
          const f = Math.max(0, 1 - 7 * dt); s.v.x *= f; s.v.z *= f;
          s.w.multiplyScalar(Math.max(0, 1 - 6 * dt));
          // a slab on the ground lies down flat on one face
          this._e.setFromQuaternion(m.quaternion, 'YXZ');
          const flip = Math.abs(this._e.x) > Math.PI / 2 ? Math.PI : 0;
          this._e.x += ((flip ? Math.sign(this._e.x) * Math.PI : 0) - this._e.x) * Math.min(1, 9 * dt);
          this._e.z += (0 - this._e.z) * Math.min(1, 9 * dt);
          m.quaternion.setFromEuler(this._e);
        } else {
          s.w.multiplyScalar(Math.max(0, 1 - 0.4 * dt));
        }
        const wl = s.w.length();
        if (wl > 1e-4) { this._q.setFromAxisAngle(this._ax.copy(s.w).multiplyScalar(1 / wl), wl * dt); m.quaternion.premultiply(this._q); }
        s.still = s.v.lengthSq() < 0.01 ? s.still + dt : 0;
      }
      if (this.t > REFORM_AFTER) {
        this.state = 'reforming'; this.t = 0;
        for (const s of this.slabs) { s.settled = false; s.from.p.copy(s.mesh.position); s.from.q.copy(s.mesh.quaternion); }
      }
    } else if (this.state === 'reforming') {
      const n = this.slabs.length;
      this.slabs.forEach((s, i) => {
        // bottom slab first; each rises, turns over and settles onto the one beneath it
        const t0 = (i / n) * 0.55, u = clamp01((this.t / REFORM_TIME - t0) / 0.45);
        const e = u * u * (3 - 2 * u);
        const m = s.mesh;
        if (u >= 1 && !s.settled) { s.settled = true; if (this.sound) this.sound.settle(s.rest.p, i); if (this.onSettle) this.onSettle(s, i); }
        m.position.lerpVectors(s.from.p, s.rest.p, e);
        m.position.y += Math.sin(Math.PI * e) * 0.35;
        this._qr.setFromEuler(s.rest.e);
        m.quaternion.slerpQuaternions(s.from.q, this._qr, e);
      });
      if (this.t > REFORM_TIME) {
        this.state = 'standing';
        for (const s of this.slabs) { s.mesh.position.copy(s.rest.p); s.mesh.rotation.copy(s.rest.e); s.v.set(0, 0, 0); s.w.set(0, 0, 0); }
        this.shape.x = this.x;
      }
    }
  }

  /** Glow of the reforming layers, 0..1 (for effects). */
  get reforming() { return this.state === 'reforming' ? Math.sin(Math.PI * clamp01(this.t / REFORM_TIME)) : 0; }
}

export const CAIRN_SITES = [
  [-10.5, -4.5, 3], [-16.5, -6.0, 5], [2.5, 2.5, 7], [-5.5, -19.5, 11], [19.5, -19.5, 13], [31.0, -28.5, 17], [9.0, -27.5, 19],
];
