// Note-cords: each note the Hollow sings onto someone's spire name, Brann fires as a bead the size of
// a seed, glazed, and threads onto a cord worn from the back of the head. So the cords are a name you
// can see: Oru's, sixty-one notes long, hang halfway down their back in five strands; Brann's are
// short and few, and Brann keeps them that way.
//
// Each cord is a chain of points (Verlet) in world space, hung from the head bone, falling under its
// own weight, kept off the head and the body by two spheres, so they swing when the head turns, bounce
// on the walk, and settle. Beads and the cord between them are two instanced meshes per person.

import * as THREE from 'three';

const V = THREE.Vector3;
const _a = new V(), _b = new V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new V(), _up = new V(0, 1, 0);
const _c0 = new V(), _c1 = new V();

/**
 * rig: a built Hollowfolk (build.js); notes: how many notes in their spire name (one bead each).
 * o.cords: how many strands; o.bead: bead radius; o.gap: bead spacing along the cord.
 */
export class NoteCords {
  constructor(rig, notes, o = {}) {
    this.rig = rig;
    const H = rig.def.head, T = rig.def.torso, P = rig.def.palette;
    const n = o.cords ?? Math.max(1, Math.min(6, Math.round(notes / 12)));
    this.gap = o.gap ?? 0.019; this.bead = o.bead ?? 0.0085;
    this.head = rig.bones.head; this.torso = rig.bones.torso;
    this.headC = new V(0, H.h * 0.42, 0.004); this.headR = Math.max(H.w, H.d) * 0.5 + this.bead;
    this.bodyC = new V(0, T.h * 0.62, -T.d * 0.05); this.bodyR = Math.max(T.w, T.d) * 0.5 + this.bead;
    // anchors across the back of the head, a little below the crown, in head-bone space
    this.cords = [];
    let left = notes;
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 0 : i / (n - 1) - 0.5;
      const beads = Math.max(2, Math.round(left / (n - i))); left -= beads;
      const anchor = new V(k * H.w * 0.62, H.h * (0.5 - Math.abs(k) * 0.22), -H.d * 0.43 + Math.abs(k) * H.d * 0.06);
      this.cords.push({ anchor, root: new V(), pos: Array.from({ length: beads }, () => new V()), prev: Array.from({ length: beads }, () => new V()) });
    }
    const beads = this.cords.reduce((s, c) => s + c.pos.length, 0);
    // bead glazes: their own pigment, the seam colour, the iris colour, in a repeating order
    const cols = [P.seam, P.iris, P.second, P.face].map((c) => new THREE.Color(c));
    const bg = new THREE.IcosahedronGeometry(1, 1);
    this.beads = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.0 }), beads);
    this.beads.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    let j = 0;
    for (const c of this.cords) for (let i = 0; i < c.pos.length; i++) this.beads.setColorAt(j++, cols[(i + (j % 3)) % cols.length]);
    const cg = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true); cg.translate(0, 0.5, 0);
    this.strings = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: new THREE.Color(P.inner).lerp(new THREE.Color('#2a2017'), 0.4), roughness: 0.9 }), beads);
    this.strings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (const m of [this.beads, this.strings]) { m.frustumCulled = false; m.castShadow = true; }
    this.group = new THREE.Group(); this.group.name = 'note-cords'; this.group.add(this.beads, this.strings);
    this.fresh = true;
  }

  /** Hang every cord straight down from where the head is now (on appearing, or after a jump in place). */
  reset() {
    this.rig.group.updateMatrixWorld(true);
    for (const c of this.cords) {
      c.root.copy(c.anchor).applyMatrix4(this.head.matrixWorld);
      c.pos.forEach((p, i) => { p.copy(c.root); p.y -= this.gap * (i + 1); c.prev[i].copy(p); });
    }
    this.fresh = false;
  }

  /** dt: seconds; wind: a small world-space push (optional). Call after the animator has posed the rig. */
  update(dt, wind = null) {
    this.group.visible = this.rig.group.visible;
    if (!this.group.visible) { this.fresh = true; return; }
    this.rig.group.updateMatrixWorld(true);
    if (this.fresh) this.reset();
    _c0.copy(this.headC).applyMatrix4(this.head.matrixWorld);
    _c1.copy(this.bodyC).applyMatrix4(this.torso.matrixWorld);
    const steps = dt > 1 / 45 ? 2 : 1, h = Math.min(dt, 1 / 20) / steps, g = -9.8 * h * h;
    for (let s = 0; s < steps; s++) {
      for (const c of this.cords) {
        c.root.copy(c.anchor).applyMatrix4(this.head.matrixWorld);
        for (let i = 0; i < c.pos.length; i++) {
          const p = c.pos[i], o = c.prev[i];
          _a.subVectors(p, o).multiplyScalar(0.975);
          o.copy(p); p.add(_a); p.y += g;
          if (wind) p.addScaledVector(wind, h * h);
        }
        for (let it = 0; it < 4; it++) {
          for (let i = 0; i < c.pos.length; i++) {
            const a = i === 0 ? c.root : c.pos[i - 1], b = c.pos[i];
            _a.subVectors(b, a); const d = _a.length() || 1e-6, e = (d - this.gap) / d;
            if (i === 0) b.addScaledVector(_a, -e);
            else { a.addScaledVector(_a, e * 0.5); b.addScaledVector(_a, -e * 0.5); }
          }
          for (const p of c.pos) {
            for (const [C, R] of [[_c0, this.headR], [_c1, this.bodyR]]) {
              _a.subVectors(p, C); const d = _a.length();
              if (d < R && d > 1e-6) p.addScaledVector(_a, (R - d) / d);
            }
          }
        }
      }
    }
    // draw: a bead at each point, a length of cord from the point before
    let j = 0;
    for (const c of this.cords) {
      for (let i = 0; i < c.pos.length; i++, j++) {
        const p = c.pos[i], a = i === 0 ? c.root : c.pos[i - 1];
        _s.setScalar(this.bead * (i === c.pos.length - 1 ? 1.25 : 1));
        _m.compose(p, _q.identity(), _s); this.beads.setMatrixAt(j, _m);
        _b.subVectors(p, a); const len = _b.length();
        _q.setFromUnitVectors(_up, len > 1e-6 ? _b.divideScalar(len) : _up);
        _m.compose(a, _q, _s.set(0.0022, len, 0.0022)); this.strings.setMatrixAt(j, _m);
      }
    }
    this.beads.instanceMatrix.needsUpdate = true; this.strings.instanceMatrix.needsUpdate = true;
  }

  dispose() { for (const m of [this.beads, this.strings]) { m.geometry.dispose(); m.material.dispose(); } }
}
