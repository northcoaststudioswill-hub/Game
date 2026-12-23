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

const moved = new THREE.Vector3(), rest = new THREE.Vector3(), goal1 = new THREE.Vector3(), goal2 = new THREE.Vector3(), surf = new THREE.Vector3(), away = new THREE.Vector3();

export class SkirtSim {
  constructor(char) {
    this.char = char;
    this.cols = char.skirt ? char.skirt.cols.map(() => ({ p1: new THREE.Vector3(), o1: new THREE.Vector3(), p2: new THREE.Vector3(), o2: new THREE.Vector3(), p0: new THREE.Vector3(), radialOut: new THREE.Vector3() })) : [];
    this.ready = false;
  }

  reset() { this.ready = false; }

  /** dt: simulated step (capped); real: time since the last call, so a slow frame doesn't act like a gale. */
  update(dt, real = dt) {
    const ch = this.char;
    if (!ch.skirt) return;
    const S = ch.skirt, B = ch.rig.bones;
    const hips = B.hips;
    hips.getWorldQuaternion(qh);
    // legs push the skirt; where a hand rests against it the garment pushout dents the cloth instead
    if (this.proxies !== ch.proxies) { this.proxies = ch.proxies; this.legs = this.legsOnly = this.press = null; } // rebuilt character
    const legs = (this.legs ||= ch.proxies.filter((p) => p.group === 'legL' || p.group === 'legR'));
    const legsOnly = (this.legsOnly ||= legs);
    // crouching or seated, the cloth lies over the lap where the forearms rest: then they hold it down too
    const lap = legs.some((p) => /^thigh/.test(p.name) && p.wa.y - p.wb.y < 0.6 * p.wa.distanceTo(p.wb));
    const press = lap ? (this.press ||= [...legs, ...ch.proxies.filter((p) => /^(hand|foreArm)_/.test(p.name))]) : legs;
    const restDir = rest.copy(down).applyQuaternion(qh); // hanging straight down in the body's frame
    const g = 9.8 * dt * dt;
    const damp = Math.pow(0.12, dt); // velocity retained per frame
    const stiff = 1 - Math.pow(0.02, dt);
    const N = S.cols.length;
    // the cloth is mostly carried along with the body: only part of its travel is felt as wind
    const at = hips.getWorldPosition(moved), last = (this.last ||= at.clone());
    if (this.ready) {
      moved.sub(last); last.add(moved);
      if (moved.lengthSq() > 1) this.ready = false;
      else { moved.multiplyScalar(1 - 0.3 * Math.min(1, dt / Math.max(dt, real))); for (const st of this.cols) { st.p1.add(moved); st.o1.add(moved); st.p2.add(moved); st.o2.add(moved); } }
    } else last.copy(at);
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
          for (const L of press) {
            closestOnSeg(L.wa, L.wb, cp, c1);
            const rr = L.r + L.cloth + S.clearance * 0.5 + 0.016;
            const d = cp.distanceTo(c1);
            if (d < rr) {
              if (d > 1e-6) away.subVectors(cp, c1).divideScalar(d); else away.copy(st.radialOut);
              // cloth that has slipped to the inner side of a leg comes back round the outside of it
              const side = away.dot(st.radialOut); if (side < 0) away.addScaledVector(st.radialOut, -2 * side);
              p.addScaledVector(away, rr - d);
            }
          }
        }
      }
      // kneeling: a shin along the ground lifts the cloth behind it, which lies over the calf instead of hanging through the boot
      for (const L of legs) {
        if (!/^shin/.test(L.name)) continue;
        dir.subVectors(L.wb, L.wa).normalize(); if (Math.abs(dir.y) > 0.62) continue;
        const flat = 1 - Math.max(0, (Math.abs(dir.y) - 0.4) / 0.22);
        for (let i = 0; i < N; i++) {
          const st = this.cols[i], along = dir.dot(st.radialOut), w = Math.min(1, Math.max(0, (along - 0.45) / 0.25)) * flat; if (w <= 0) continue;
          surf.copy(L.wb).addScaledVector(st.radialOut, -Math.max(0, S.cols[i].r2 - S.cols[i].rb)); surf.y += L.r + L.cloth - 0.01; // where the bone goes so that the cloth, which stands out from it, touches the calf
          seg.subVectors(surf, st.p1).setLength(S.cols[i].Lb); seg.add(st.p1); if (seg.y > st.p2.y) st.p2.lerp(seg, w);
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
    // cloth has some body: below a hip or a thigh it goes on outwards a little way instead of dropping straight from it
    for (const st of this.cols) {
      dir.subVectors(st.p1, st.p0).normalize(); seg.subVectors(st.p2, st.p1); const Lb = seg.length(); seg.divideScalar(Lb || 1);
      const a = dir.dot(st.radialOut), b = seg.dot(st.radialOut); if (a > b && a < 0.6) st.p2.copy(st.p1).addScaledVector(seg.addScaledVector(st.radialOut, (a - b) * 0.6).normalize(), Lb);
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

const qb = new THREE.Quaternion(), fwd = new THREE.Vector3(), vel = new THREE.Vector3(), cp = new THREE.Vector3(), side = new THREE.Vector3(), bend = new THREE.Vector3();
/**
 * Loose things: scarf tails (three-segment chains that trail in the wind of walking and lie on the
 * chest or back) and a bag swinging at the hip.
 */
export class Hangings {
  constructor(char) {
    this.char = char; this.t = char.dna.seed % 7;
    const B = char.rig.bones;
    this.chains = char.scarf ? [0, 1].map((n) => ({ n, face: n ? -1 : 1, bones: ['a', 'b', 'c'].map((k) => B[`sc${n}${k}`]), L: char.scarf.L[n], p: [0, 1, 2, 3].map(() => new THREE.Vector3()), o: [0, 1, 2, 3].map(() => new THREE.Vector3()) })) : [];
    this.bag = char.hasBag ? { bone: B.bag, p: new THREE.Vector3(), o: new THREE.Vector3() } : null;
    this.hair = /^(bob|long|curls|ponytail|braid)$/.test(char.dna.hair.style) && B.hair ? { bone: B.hair, p: new THREE.Vector3(), o: new THREE.Vector3(), r: new THREE.Vector3() } : null;
    this.ready = false;
  }
  /** breeze: a wind in m/s², or nothing: what the air does to the tails when she is standing in it (ui/title.js). */
  reset() { this.ready = false; }
  update(dt, real = dt) {
    if (this.hair) this._hair(this.hair, dt, real);
    if (!this.chains.length && !this.bag) { this.ready = true; return; }
    const ch = this.char, B = ch.rig.bones, H = ch.M.H, g = 9.8 * dt * dt, damp = Math.pow(0.2, dt);
    this.t += dt;
    const torso = (this.proxiesOf === ch.proxies ? this.torso : ((this.proxiesOf = ch.proxies), (this.torso = ch.proxies.filter((p) => p.group === 'torso' || /^thigh/.test(p.name)))));
    if (this.chains.length) {
      B.chest.getWorldQuaternion(qh); fwd.set(0, 0, 1).applyQuaternion(qh); side.set(1, 0, 0).applyQuaternion(qh);
    }
    for (const c of this.chains) {
      const root = c.bones[0].getWorldPosition(c.p[0]);
      if (this.ready && root.distanceToSquared(c.o[0]) > 0.6) this.ready = false; // teleported
      if (this.ready && real > dt) { moved.subVectors(root, c.o[0]).multiplyScalar(1 - dt / real); for (let i = 1; i < 4; i++) { c.p[i].add(moved); c.o[i].add(moved); } }
      c.o[0].copy(root);
      if (!this.ready) for (let i = 1; i < 4; i++) { c.p[i].copy(root).addScaledVector(down, c.L * i); c.o[i].copy(c.p[i]); }
      // how far the cloth itself sits from the bone, on the outside
      const off = ch.M.chestD * 0.3 + 0.012 * H;
      for (let i = 1; i < 4; i++) {
        const p = c.p[i], o = c.o[i];
        vel.subVectors(p, o); o.copy(p);
        const sp = vel.length() / dt, wind = Math.min(0.5, 0.62 * sp * dt);
        const flut = Math.min(1, sp / 3) * 5 * dt * dt * Math.sin(this.t * 13 + i * 1.7 + c.n * 2);
        p.addScaledVector(vel, damp * (1 - wind)); p.y -= g * (1 - 0.35 * Math.min(1, sp / 4));
        if (this.breeze) p.addScaledVector(this.breeze, dt * dt * (0.75 + 0.45 * Math.sin(this.t * 5.3 + i * 0.9 + c.n)));
        seg.set(1, 0, 0).applyQuaternion(qh); p.addScaledVector(seg, flut); p.y += Math.min(1, sp / 3) * 3 * dt * dt * Math.sin(this.t * 17 + i * 2.1);
      }
      for (let it = 0; it < 4; it++) for (let i = 1; i < 4; i++) {
        seg.subVectors(c.p[i], c.p[i - 1]).normalize();
        // wool has a body of its own: it swings and streams, but never folds up on itself, stands on end or wraps round the neck
        const across = seg.dot(side), most = 0.2 + 0.09 * i + (this.breeze ? 0.14 * i : 0); if (Math.abs(across) > most) seg.addScaledVector(side, (most - Math.abs(across)) * Math.sign(across));
        const into = seg.dot(fwd) * c.face; if (into < -0.1) seg.addScaledVector(fwd, (-0.1 - into) * c.face);
        if (seg.y > -0.3) seg.y = -0.3; if (i > 1) { bend.subVectors(c.p[i - 1], c.p[i - 2]).normalize(); if (seg.dot(bend) < 0.86) seg.lerp(bend, 0.45); }
        seg.setLength(c.L); c.p[i].copy(c.p[i - 1]).add(seg);
        cp.copy(c.p[i]).addScaledVector(fwd, c.face * off);
        for (const L of torso) {
          closestOnSeg(L.wa, L.wb, cp, c1); const rr = L.r + Math.min(L.cloth, 0.02) + 0.006 * H, d = cp.distanceTo(c1);
          if (d < rr) { away.subVectors(cp, c1); const out = away.dot(fwd) * c.face; if (out < 0) away.addScaledVector(fwd, -2 * out * c.face); away.normalize(); c.p[i].addScaledVector(away, (rr - d) * 0.8); cp.copy(c.p[i]).addScaledVector(fwd, c.face * off); }
        }
      }
      for (let i = 0; i < 3; i++) {
        const b = c.bones[i]; b.parent.getWorldQuaternion(qa); qinv.copy(qa).invert();
        seg.subVectors(c.p[i + 1], c.p[i]).normalize().applyQuaternion(qinv);
        b.quaternion.setFromUnitVectors(down, seg); b.updateMatrixWorld(true);
      }
    }
    if (this.bag) {
      const b = this.bag, R = 0.12 * H, root = b.bone.getWorldPosition(cp);
      if (!this.ready || root.distanceToSquared(b.p) > 0.5) { b.p.copy(root).addScaledVector(down, R); b.o.copy(b.p); }
      if (this.ready && b.r) { moved.subVectors(root, b.r).multiplyScalar(1 - 0.25 * Math.min(1, dt / Math.max(dt, real))); b.p.add(moved); b.o.add(moved); }
      (b.r ||= new THREE.Vector3()).copy(root);
      vel.subVectors(b.p, b.o); b.o.copy(b.p); b.p.addScaledVector(vel, Math.pow(0.06, dt)); b.p.y -= g;
      seg.subVectors(b.p, root).normalize();
      // never far from hanging straight, and never into the hip
      const k = Math.sqrt(seg.x * seg.x + seg.z * seg.z), lim = 0.2; if (k > lim || seg.y > 0) { seg.x *= lim / k; seg.z *= lim / k; seg.y = -Math.sqrt(1 - lim * lim); }
      b.p.copy(root).addScaledVector(seg, R);
      b.bone.parent.getWorldQuaternion(qa); qb.copy(qa);
      seg.applyQuaternion(qinv.copy(qa).invert());
      b.bone.quaternion.setFromUnitVectors(down, seg); b.bone.updateMatrixWorld(true);
    }
    this.ready = true;
  }
  /** Hair below the ears: a short stiff pendulum that lags behind the head and comes back with a little overshoot. */
  _hair(h, dt, real) {
    const R = 0.11 * this.char.M.H, root = h.bone.getWorldPosition(cp); h.bone.parent.getWorldQuaternion(qa); bend.copy(down).applyQuaternion(qa).lerp(down, 0.3).normalize();
    if (!this.ready || root.distanceToSquared(h.r) > 0.4) { h.p.copy(root).addScaledVector(bend, R); h.o.copy(h.p); h.r.copy(root); }
    moved.subVectors(root, h.r).multiplyScalar(1 - 0.4 * Math.min(1, dt / Math.max(dt, real))); h.p.add(moved); h.o.add(moved); h.r.copy(root);
    vel.subVectors(h.p, h.o); h.o.copy(h.p); h.p.addScaledVector(vel, Math.pow(0.02, dt));
    seg.copy(root).addScaledVector(bend, R); h.p.lerp(seg, 1 - Math.exp(-dt * dt * 260)); // (a spring: about two and a half swings a second)
    seg.subVectors(h.p, root).normalize(); const d = seg.dot(bend), lim = 0.975; if (d < lim) { away.copy(seg).addScaledVector(bend, -d).normalize(); seg.copy(bend).multiplyScalar(lim).addScaledVector(away, Math.sqrt(1 - lim * lim)); }
    h.p.copy(root).addScaledVector(seg, R); h.bone.quaternion.setFromUnitVectors(down, seg.applyQuaternion(qinv.copy(qa).invert())); h.bone.updateMatrixWorld(true);
  }
}

export function closestOnSeg(a, b, p, out) {
  seg.subVectors(b, a);
  const t = Math.max(0, Math.min(1, tmp2.subVectors(p, a).dot(seg) / Math.max(1e-9, seg.lengthSq())));
  return out.copy(a).addScaledVector(seg, t);
}
