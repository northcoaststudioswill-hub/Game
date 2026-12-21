/**
 * Secondary motion for skirts and coat tails.
 *
 * Eight two-segment verlet chains hang from the waist (one per skirt bone
 * column). Each frame they inherit the body's motion, swing with inertia,
 * spring back toward hanging rest, keep their neighbours at a plausible
 * distance, and are pushed out of the leg capsules so the cloth surface
 * attached to them never passes through a thigh or shin. The resulting
 * chain directions are written back as skirt bone rotations.
 */
import * as THREE from 'three';
import { segSeg } from './capsules.js';

const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
const qh = new THREE.Quaternion(), qa = new THREE.Quaternion(), qinv = new THREE.Quaternion();
const c1 = new THREE.Vector3(), c2 = new THREE.Vector3(), seg = new THREE.Vector3(), radial = new THREE.Vector3(), sa = new THREE.Vector3(), sb = new THREE.Vector3(), dir = new THREE.Vector3();

const rest = new THREE.Vector3(), goal1 = new THREE.Vector3(), goal2 = new THREE.Vector3(), surf = new THREE.Vector3(), away = new THREE.Vector3();

export class SkirtSim {
  constructor(char) {
    this.char = char;
    this.cols = char.skirt ? char.skirt.cols.map(() => ({ p1: new THREE.Vector3(), o1: new THREE.Vector3(), p2: new THREE.Vector3(), o2: new THREE.Vector3(), p0: new THREE.Vector3(), radialOut: new THREE.Vector3() })) : [];
    this.ready = false;
  }

  reset() { this.ready = false; }

  update(dt) {
    const ch = this.char;
    if (!ch.skirt) return;
    const S = ch.skirt, B = ch.rig.bones;
    const hips = B.hips;
    hips.getWorldQuaternion(qh);
    // legs push the skirt; hands and forearms brush it aside too (a hand never sinks into a coat tail)
    if (this.proxies !== ch.proxies) { this.proxies = ch.proxies; this.legs = this.legsOnly = null; } // rebuilt character
    const legs = (this.legs ||= ch.proxies.filter((p) => p.group === 'legL' || p.group === 'legR' || /^(hand|foreArm)_/.test(p.name)));
    const legsOnly = (this.legsOnly ||= legs.filter((p) => p.group.startsWith('leg')));
    const restDir = rest.copy(down).applyQuaternion(qh); // hanging straight down in the body's frame
    const g = 9.8 * dt * dt;
    const damp = Math.pow(0.12, dt); // velocity retained per frame
    const stiff = 1 - Math.pow(0.02, dt);
    const N = S.cols.length;
    for (let i = 0; i < N; i++) {
      const col = S.cols[i], st = this.cols[i];
      const root = B[`sk${i}a`];
      const p0 = root.getWorldPosition(st.p0);
      const t1 = goal1.copy(p0).addScaledVector(restDir, S.La);
      const t2 = goal2.copy(t1).addScaledVector(restDir, col.Lb);
      if (!this.ready) { st.p1.copy(t1); st.o1.copy(t1); st.p2.copy(t2); st.o2.copy(t2); }
      // verlet
      for (let k = 0; k < 2; k++) {
        const p = k ? st.p2 : st.p1, o = k ? st.o2 : st.o1, t = k ? t2 : t1;
        tmp2.subVectors(p, o).multiplyScalar(damp);
        o.copy(p);
        p.add(tmp2);
        p.y -= g;
        p.lerp(t, stiff);
      }
      st.radialOut.set(Math.sin(col.a), 0, Math.cos(col.a)).applyQuaternion(qh);
    }
    // constraints
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < N; i++) {
        const col = S.cols[i], st = this.cols[i];
        // segment lengths
        seg.subVectors(st.p1, st.p0).setLength(S.La); st.p1.copy(st.p0).add(seg);
        seg.subVectors(st.p2, st.p1).setLength(col.Lb); st.p2.copy(st.p1).add(seg);
        // never swing up past ~95 degrees from hanging (a seated lap needs nearly horizontal cloth)
        seg.subVectors(st.p1, st.p0).normalize();
        if (seg.dot(restDir) < -0.08) { seg.lerp(restDir, 0.3).normalize(); st.p1.copy(st.p0).addScaledVector(seg, S.La); }
        // Whole-segment test: if the cloth line from the waist (or from the knee point) passes
        // through a leg, swing it outward about its pivot until it clears. This drapes the
        // skirt OVER a raised thigh instead of letting the endpoint slip underneath it.
        this._swingClear(st.p0, st.p1, S.La, Math.max(0, col.r1 - col.rb) * 0.5, st.radialOut, legsOnly, S, restDir);
        this._swingClear(st.p1, st.p2, col.Lb, Math.max(0, col.r2 - col.rb) * 0.75, st.radialOut, legsOnly, S, restDir);
        // leg collision: test the cloth surface point (bone point + radial offset), move the bone point
        for (let k = 0; k < 2; k++) {
          const p = k ? st.p2 : st.p1, r = k ? col.r2 : col.r1;
          radial.copy(st.radialOut).multiplyScalar(Math.max(0, r - col.rb));
          const cp = surf.copy(p).add(radial);
          for (const L of legs) {
            closestOnSeg(L.wa, L.wb, cp, c1);
            const rr = L.r + L.cloth + S.clearance * 0.5 + 0.016;
            const d = cp.distanceTo(c1);
            if (d < rr) {
              if (d > 1e-6) away.subVectors(cp, c1).divideScalar(d); else away.copy(st.radialOut);
              p.addScaledVector(away, rr - d);
            }
          }
        }
      }
      // neighbours keep the hem from tearing apart or bunching
      for (let i = 0; i < N; i++) {
        const a = this.cols[i], b = this.cols[(i + 1) % N];
        for (const [k, lim] of [['p1', 1.12], ['p2', 1.22]]) {
          const restD = this._restNeighbor(i, k);
          seg.subVectors(b[k], a[k]);
          const d = seg.length();
          if (d > restD * lim) { const corr = (d - restD * lim) * 0.5; seg.normalize(); a[k].addScaledVector(seg, corr); b[k].addScaledVector(seg, -corr); }
        }
      }
    }
    this.ready = true;
    // write bone rotations
    for (let i = 0; i < N; i++) {
      const st = this.cols[i];
      const ba = B[`sk${i}a`], bb = B[`sk${i}b`];
      ba.parent.getWorldQuaternion(qa); qinv.copy(qa).invert();
      seg.subVectors(st.p1, st.p0).normalize().applyQuaternion(qinv);
      ba.quaternion.setFromUnitVectors(down, seg);
      ba.updateMatrixWorld(true);
      ba.getWorldQuaternion(qa); qinv.copy(qa).invert();
      seg.subVectors(st.p2, st.p1).normalize().applyQuaternion(qinv);
      bb.quaternion.setFromUnitVectors(down, seg);
      bb.updateMatrixWorld(true);
    }
  }

  _swingClear(a, b, len, off, out, legs, S, restDir) {
    dir.subVectors(b, a).normalize();
    for (let k = 0; k < 10; k++) {
      let hit = false;
      radial.copy(out).multiplyScalar(off);
      sa.copy(a).add(radial); sb.copy(a).addScaledVector(dir, len).add(radial);
      for (const L of legs) {
        const rr = L.r + L.cloth + S.clearance * 0.5 + 0.01; // + chord sag between the 8 columns
        if (segSeg(sa, sb, L.wa, L.wb, c1, c2) < rr * rr) { hit = true; break; }
      }
      if (!hit) break;
      // swing outward (and slightly up) about the pivot
      dir.addScaledVector(out, 0.22).addScaledVector(restDir, -0.05).normalize();
    }
    b.copy(a).addScaledVector(dir, len);
  }

  _restNeighbor(i, k = 'p2') {
    const S = this.char.skirt;
    const a = S.cols[i], b = S.cols[(i + 1) % S.cols.length];
    const ra = k === 'p1' ? a.r1 : a.r2, rb = k === 'p1' ? b.r1 : b.r2;
    return Math.sqrt(ra * ra + rb * rb - 2 * ra * rb * Math.cos(Math.PI / 4));
  }
}

export function closestOnSeg(a, b, p, out) {
  seg.subVectors(b, a);
  const t = Math.max(0, Math.min(1, tmp2.subVectors(p, a).dot(seg) / Math.max(1e-9, seg.lengthSq())));
  return out.copy(a).addScaledVector(seg, t);
}
