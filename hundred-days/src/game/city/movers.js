/**
 * Everything that turns, swings or slides, in one draw: each part has a matrix in uMove that its
 * vertices follow (their fade slot holds the part's number). Gears are driven through their mesh, so
 * the teeth stay in step at any speed.
 */
import * as THREE from 'three';
import { Kit, F, SHADOW_LAYER } from './kit.js';
import { shared, MAX_MOVERS } from './surfaces.js';

const R = new THREE.Matrix4(), S = new THREE.Matrix4();

export class Movers {
  constructor() { this.k = new Kit(); this.k.chunk = 'moving'; this.list = []; }
  /** Part at a local position of builder k; draw(q) writes it around its own origin. */
  add(k, [x, y, z], kind, draw, extra = {}) {
    const id = this.list.length; if (id >= MAX_MOVERS) throw new Error('too many moving parts');
    const m = { id, kind, base: k.m.clone().multiply(R.makeTranslation(x, y, z)), out: shared.uMove.value[id], angle: 0, ...extra };
    this.list.push(m); m.out.copy(m.base);
    this.k.with({ prop: id, glow: k.glow, sway: 0, life: 0, cast: true }, () => draw(this.k));
    return m;
  }
  /**
   * Gear in the local xy plane. at: position, or the gear that drives it (then dir says where round it,
   * in radians). spin: turns, radians a second at full strength. group: 'heart' gears slow with the reserve.
   */
  gear(k, at, r, teeth, d, fin, { spin = 0, dir = 0, dz = 0, group = 'town', spokes = 5, extra = null, ...o } = {}) {
    let pos = at, drive = null;
    if (!Array.isArray(at)) { drive = at; const [x, y, z] = at.pos, D = at.r + r; pos = [x + Math.cos(dir) * D, y + Math.sin(dir) * D, z + dz]; }
    return this.add(k, pos, 'gear', (q) => { q.use(fin); q.gear(r, teeth, d, { spokes, ...o }); extra?.(q); }, { pos, r, teeth, spin, drive, dir, group });
  }
  hand(k, pos, which) {
    const L = which === 'hour' ? 0.62 : 0.95;
    return this.add(k, pos, which, (q) => { q.use(F.black); q.extrude([[-0.05, -0.16], [0.05, -0.16], [0.035, L * 0.62], [0.085, L * 0.72], [0, L], [-0.085, L * 0.72], [-0.035, L * 0.62]], -0.01, 0.01); q.use(F.brass); q.at(0, 0, 0, 0, () => q.lathe([[0.08, -0.02], [0.08, 0.03], [0, 0.035]], 12), Math.PI / 2); });
  }
  /** dt seconds, speed 0..1.. of the Heartwell, hour of the day. */
  update(dt, { strength, town, hour, time }) {
    for (const m of this.list) {
      if (m.kind === 'gear') {
        if (m.drive) { const p = m.drive; m.angle = m.dir + Math.PI - Math.PI / m.teeth + (m.dir - p.angle) * p.teeth / m.teeth; }
        else m.angle = (m.angle + dt * m.spin * (m.group === 'heart' ? strength : town)) % (Math.PI * 2);
        m.out.multiplyMatrices(m.base, R.makeRotationZ(m.angle));
      } else if (m.kind === 'hour') m.out.multiplyMatrices(m.base, R.makeRotationZ(-(hour % 12) / 12 * Math.PI * 2));
      else if (m.kind === 'minute') m.out.multiplyMatrices(m.base, R.makeRotationZ(-(hour % 1) * Math.PI * 2));
      else if (m.kind === 'vane') m.out.multiplyMatrices(m.base, R.makeRotationY(0.6 + 0.5 * Math.sin(time * 0.21 + m.id) + 0.2 * Math.sin(time * 0.83 + m.id * 2)));
      else if (m.kind === 'swing') m.out.multiplyMatrices(m.base, R.makeRotationZ(0.05 * Math.sin(time * 1.3 + m.id * 1.7)));
      else if (m.kind === 'ring') { m.angle = (m.angle + dt * m.spin * strength) % (Math.PI * 2); if (m.axis === 'x') R.makeRotationX(m.angle); else if (m.axis === 'y') R.makeRotationY(m.angle); else R.makeRotationZ(m.angle); if (m.parent) m.out.multiplyMatrices(m.parent.out, R); else m.out.multiplyMatrices(m.base, R); }
      // 'free' parts (doors, the needle, the level) are set by their owner
    }
  }
  static turn(m, rotZ, scaleY = 1) { m.out.multiplyMatrices(m.base, R.makeRotationZ(rotZ)); if (scaleY !== 1) m.out.multiply(S.makeScale(1, scaleY, 1)); }
  flush(parent, mats) {
    const b = [...this.k.bins.values()].reduce((x, y) => x || y, null); // all in the one chunk, unless prop 0 split off
    for (const bin of this.k.bins.values()) {
      const g = this.k.geometry(bin), m = new THREE.Mesh(g, mats.move); m.name = 'moving'; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; parent.add(m);
      const sg = new THREE.BufferGeometry(); for (const a of ['position', 'aFx', 'aMat']) sg.setAttribute(a, g.attributes[a]); sg.setIndex(new THREE.BufferAttribute(bin.sh.slice(0, bin.ns), 1));
      const s = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); s.name = 'shadow'; s.castShadow = true; s.customDepthMaterial = mats.moveDepth; s.layers.set(SHADOW_LAYER); s.frustumCulled = false; s.matrixAutoUpdate = false; parent.add(s);
    }
    this.k.bins.clear(); return b;
  }
}
