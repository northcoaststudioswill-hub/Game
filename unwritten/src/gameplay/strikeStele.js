// Melee test object: a stele of loose sediment slabs. Blows shove the layers
// they land on; the stack shears, rings and settles. A reinforced arm hits harder.

import * as THREE from 'three';
import { TAU, makeRng } from '../core/math.js';
import { ROW } from '../world/strata.js';
import { prism, circle } from '../world/sedgen.js';

export class StrikeStele {
  constructor(world, x, z, y) {
    this.group = new THREE.Group(); this.group.name = 'strike-stele';
    this.x = x; this.z = z; this.y0 = y; this.slabs = []; this.hits = 0; this.lastPower = 0;
    const r = makeRng(909), N = 9;
    let yy = y;
    for (let i = 0; i < N; i++) {
      const h = i === N - 1 ? 0.24 : 0.14 + r() * 0.08, rad = i === N - 1 ? 0.4 : i === N - 2 ? 0.24 : 0.31 + r() * 0.08 - i * 0.006;
      const geo = prism(world.strata, {
        outline: circle(0, 0, rad, 26), dense: false, y0: 0, y1: h, rowH: 0.05, row: i % 3 === 2 ? ROW.STONE : ROW.ARCH, amp: 0.025, erosion: 0.012, seed: 900 + i,
        coord: (p) => p.y + yy + i * 0.61, capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x, p.z) * 1.6 + i,
      });
      const mesh = new THREE.Mesh(geo, i % 3 === 2 ? world.mats.stone : world.mats.arch);
      mesh.castShadow = mesh.receiveShadow = true; mesh.position.set(x, yy, z);
      this.group.add(mesh);
      this.slabs.push({ mesh, y: yy, h, ox: 0, oz: 0, vx: 0, vz: 0, rot: r() * TAU, vr: 0, tilt: 0, vt: 0, ta: 0 });
      mesh.rotation.y = this.slabs[i].rot;
      yy += h + 0.004;
    }
    this.top = yy;
    world.collision.addCylinder({ x, z, r: 0.56, y1: yy, walkable: false, blocksCamera: false, tag: 'stele' });
  }

  /** point: world hit position, dir: unit xz direction of the blow, power: 1 normal, 2 reinforced. Returns true if it connected. */
  strike(point, dirX, dirZ, power) {
    const d = Math.hypot(point.x - this.x, point.z - this.z);
    if (d > 1.05 || point.y < this.y0 - 0.2 || point.y > this.top + 0.5) return false;
    for (const s of this.slabs) {
      const mid = s.y + s.h / 2, w = Math.exp(-Math.pow((mid - point.y) / (0.3 + 0.12 * power), 2));
      const k = 2.6 * power * w;
      s.vx += dirX * k; s.vz += dirZ * k; s.vr += (Math.random() - 0.5) * 3 * power * w; s.vt += 0.9 * power * w; s.ta = Math.atan2(dirX, dirZ);
    }
    this.hits++; this.lastPower = power;
    return true;
  }

  update(dt) {
    const S = this.slabs, n = S.length;
    dt = Math.min(dt, 1 / 30);
    for (let i = 0; i < n; i++) {
      const s = S[i], below = i > 0 ? S[i - 1] : null;
      // each slab is sprung to the one beneath it (and a little to its own rest place)
      const tx = below ? below.ox * 0.72 : 0, tz = below ? below.oz * 0.72 : 0;
      const k = 70, c = 5.2;
      s.vx += (-(s.ox - tx) * k - s.vx * c) * dt; s.vz += (-(s.oz - tz) * k - s.vz * c) * dt;
      s.ox += s.vx * dt; s.oz += s.vz * dt;
      const m = Math.hypot(s.ox, s.oz), lim = 0.27; if (m > lim) { s.ox *= lim / m; s.oz *= lim / m; s.vx *= 0.3; s.vz *= 0.3; }
      s.vr += (-s.vr * 3.5) * dt; s.rot += s.vr * dt;
      s.vt += (-s.tilt * 120 - s.vt * 7) * dt; s.tilt += s.vt * dt;
      s.mesh.position.set(this.x + s.ox, s.y, this.z + s.oz);
      s.mesh.rotation.set(Math.cos(s.ta) * s.tilt * 0.5, s.rot, -Math.sin(s.ta) * s.tilt * 0.5, 'YXZ');
    }
  }
}
