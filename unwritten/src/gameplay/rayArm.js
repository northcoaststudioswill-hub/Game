// The ray arm: his right forearm becomes a light projector, and we watch it being designed.
//
// He points, as you would point at something. The forearm is the machine and the index finger is
// its last element: the beam leaves from the fingertip. The machine assembles in the order an
// engineer would draw it: wires run from the shoulder, a drive gear and its pinion lock onto the
// elbow, charge cells click on, capacitor tubes slide along the sides, a conduit wraps the forearm,
// the coil spirals in, heat-sink fins and barrel bands slide in from an exploded view, rails and
// rivets lock them, pistons extend from the upper arm, a sight mounts on top, a focusing cage
// twists closed over the wrist, guide rings settle on the finger and the emitter lens closes. A
// blueprint (dimension lines, leaders, ticks) is drawn while it builds and fades once it is done.
//
// Firing is a sequence you can follow: light gathers in his heart (contour shader, chargeRay), runs
// through the chest to the shoulder and down the inner lines of the arm; at the shoulder it enters
// the wires, fills the capacitors and the gauge, spins the gears and the coil, runs the finger rings
// and leaves the fingertip as a beam.
//
// Everything is drawn with light lines (see lightLines.js) in a frame that follows the arm bones.

import * as THREE from 'three';
import { clamp01 } from '../core/math.js';
import { Lines, lineMaterial, glowSprite } from './lightLines.js';

const T_BUILD = 2.1;           // seconds to assemble
const RP = 22;                 // points per ring
const BANDS = 6, CELLS = 4, WIRES = 3, FINS = 6, CAGE = 6, RIVETS = 12, GAUGE = 10;
export const GATHER = 0.28;    // light gathering in the heart (the body's part of the charge)
const T_SHOULDER = GATHER + 0.06;   // the body surge reaches the shoulder
const T_WIRES = 0.10;          // shoulder to coil along the wires
const T_BEAM = 0.58;           // after the trigger, the beam leaves the fingertip
const BEAM_LIFE = 0.34, BEAM_RANGE = 34;
const BEAM_RINGS = 9, BEAM_N = 40, SPOKES = 11;
const HALO = 3 + BEAM_RINGS;       // its line in the beam's set; the spokes come after it
const TEETH = 18;

const ease = (x) => x * x * (3 - 2 * x);
const gs = (x) => Math.exp(-x * x);
const win = (t, a, d) => clamp01((t - a) / d);

export class RayArm {
  constructor() {
    // ---- the arm's polylines
    const counts = [], parts = {};
    const add = (name, n, k = 1) => { parts[name] = counts.length; for (let i = 0; i < k; i++) counts.push(n); };
    add('wire', 30, WIRES);
    add('gear', TEETH * 4 + 1);
    add('pinion', 9 * 4 + 1);
    add('hub', 13, 2);
    add('cell', 17, CELLS);
    add('capL', 14, 6); add('capR', 14, 6);     // two tubes: 2 long edges + 4 rings each
    add('cable', 90);
    add('coil', 130);
    add('fin', RP + 1, FINS);
    add('spoke', 2, FINS * 4);
    add('band', RP + 1, BANDS * 2);
    add('rail', 10, 4);
    add('rivet', 7, RIVETS);
    add('piston', 2, 4);
    add('scope', 12, 2); add('scopeRing', 13, 3);
    add('cage', 16, CAGE);
    add('gauge', 2, GAUGE);
    add('finger', 13, 3);
    add('lens', 17, 3);
    add('cross', 2, 2);
    add('dim', 12, 2);
    add('tick', 2, 4);
    add('lead', 2, 4);
    this.P = parts;
    this.lines = new Lines(counts);
    this.mesh = new THREE.Mesh(this.lines.geo, lineMaterial());
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 30; this.mesh.visible = false; this.mesh.name = 'ray-arm';
    this.muzzleGlow = glowSprite('#fff6dc', '#f4b450'); this.muzzleGlow.visible = false;

    // ---- the beam
    this.beamLines = new Lines([BEAM_N, BEAM_N, BEAM_N, ...new Array(BEAM_RINGS).fill(17), BEAM_N, ...new Array(SPOKES).fill(4)]);
    this.beamMesh = new THREE.Mesh(this.beamLines.geo, lineMaterial());
    this.beamMesh.frustumCulled = false; this.beamMesh.renderOrder = 30; this.beamMesh.visible = false;
    this.hitGlow = glowSprite('#fff6dc', '#f08a2a'); this.hitGlow.visible = false;

    this.group = new THREE.Group(); this.group.name = 'ray-arm';
    this.group.add(this.mesh, this.muzzleGlow, this.beamMesh, this.hitGlow);

    this.build = 0; this.armed = false; this.time = 0; this.doneT = 0;
    this.fireT = -1; this.beamT = -1; this.idleT = 0; this.gearA = 0; this.coilA = 0; this.cageA = 0;
    this.beamFrom = new THREE.Vector3(); this.beamTo = new THREE.Vector3(); this.beamDir = new THREE.Vector3();
    this.sh = new THREE.Vector3(); this.el = new THREE.Vector3(); this.wr = new THREE.Vector3();
    this.ax = new THREE.Vector3(); this.up = new THREE.Vector3(); this.lat = new THREE.Vector3();
    this.f1 = new THREE.Vector3(); this.f2 = new THREE.Vector3(); this.f3 = new THREE.Vector3(); this.tip = new THREE.Vector3();
    this.muzzle = new THREE.Vector3();
    this._p = new THREE.Vector3(); this._d = new THREE.Vector3(); this._u = new THREE.Vector3(); this._l = new THREE.Vector3(); this._q = new THREE.Vector3();
    this._lP = 0; this._flashL = 0; this._hotTip = 0;
    this.ticked = 0;
  }

  get ready() { return this.build >= T_BUILD - 1e-3; }
  /** So many times quicker than it was the first time (aim.js sets slow: the whole of it, to be watched). */
  get pace() { return this.slow ? 1 : 5.6; }
  /** Seconds from the trigger to the beam (the caller times the sounds and the body charge by it). */
  get leadTime() { return T_BEAM / this.pace; }

  /** Begin a shot: charge first, the beam leaves T_BEAM later. */
  fire() { if (!this.ready || (this.fireT >= 0 && !this._shotOut)) return false; this.fireT = 0; this._shotOut = false; return true; }

  // ------------------------------------------------------------------ frame from the bones
  _frame(bones, fwdHint) {
    bones.upperArmR.getWorldPosition(this.sh);
    bones.forearmR.getWorldPosition(this.el);
    bones.handR.getWorldPosition(this.wr);
    const a = this.ax.subVectors(this.wr, this.el); this.fore = a.length() || 0.25; a.multiplyScalar(1 / this.fore);
    const up = this.up.set(0, 1, 0);
    if (Math.abs(a.y) > 0.92) up.copy(fwdHint);
    up.addScaledVector(a, -up.dot(a)).normalize();
    this.lat.crossVectors(a, up);
    this.len = this.fore + 0.07;                           // the barrel ends over the knuckles; the finger goes on
    // the pointing finger: its joints and tip
    if (bones.index1R) {
      bones.index1R.getWorldPosition(this.f1); bones.index2R.getWorldPosition(this.f2); bones.index3R.getWorldPosition(this.f3);
      this.tip.subVectors(this.f3, this.f2).multiplyScalar(0.9).add(this.f3);
    } else { this._at(this.len + 0.08, 0, 0, this.tip); this.f1.copy(this.tip); this.f2.copy(this.tip); this.f3.copy(this.tip); }
  }
  /** Local (s along the forearm from the elbow, r, angle) to world. Angle 0 = up, +pi/2 = lateral. */
  _at(s, r, th, out) {
    const c = Math.cos(th), sn = Math.sin(th);
    return out.copy(this.el).addScaledVector(this.ax, s).addScaledVector(this.up, c * r).addScaledVector(this.lat, sn * r);
  }
  _radius(s) {
    const f = this.fore;
    return s < f ? 0.074 + 0.020 * (s / f) : 0.094 - 0.026 * clamp01((s - f) / 0.07);
  }

  // ------------------------------------------------------------------ drawing helpers
  /** A ring around the axis at s. */
  _ring(k, s, r, alpha, warm, w = 0.010, n = RP) {
    const L = this.lines, p = this._p, d = this._d;
    for (let j = 0; j <= n; j++) {
      const th = (j / n) * Math.PI * 2;
      this._at(s, r, th, p);
      d.copy(this.up).multiplyScalar(-Math.sin(th)).addScaledVector(this.lat, Math.cos(th));
      L.set(k, j, p.x, p.y, p.z, d.x, d.y, d.z, w, alpha, warm);
    }
  }
  /** A ring around an arbitrary axis (centre c, unit axis a, radius r). */
  _ringAt(k, c, a, r, n, alpha, warm, w = 0.006, spin = 0) {
    const L = this.lines, p = this._p, d = this._d, u = this._u.clone(), l = this._l;
    const ref = Math.abs(a.dot(this.up)) < 0.9 ? this.up : this.lat;
    u.copy(ref).addScaledVector(a, -ref.dot(a)).normalize();
    l.crossVectors(a, u);
    for (let j = 0; j <= n; j++) {
      const th = (j / n) * Math.PI * 2 + spin, cs = Math.cos(th), sn = Math.sin(th);
      p.copy(c).addScaledVector(u, cs * r).addScaledVector(l, sn * r);
      d.copy(u).multiplyScalar(-sn).addScaledVector(l, cs);
      L.set(k, j, p.x, p.y, p.z, d.x, d.y, d.z, w, alpha, warm);
    }
  }
  _seg(k, a, b, w, alpha, warm) {
    const d = this._d.subVectors(b, a);
    this.lines.set(k, 0, a.x, a.y, a.z, d.x, d.y, d.z, w, alpha, warm);
    this.lines.set(k, 1, b.x, b.y, b.z, d.x, d.y, d.z, w, alpha, warm);
  }

  update(dt, bones, armedTarget, fwdHint, sound) {
    this.time += dt;
    this.armed = armedTarget;
    const prev = this.build;
    this.build = armedTarget ? Math.min(T_BUILD, this.build + dt * this.pace) : Math.max(0, this.build - dt * (this.slow ? 2.4 : 7));
    if (this.build >= T_BUILD && prev < T_BUILD) this.doneT = 0; else this.doneT += dt;
    if (!armedTarget) this.fireT = -1;
    if (this.build <= 0 && this.beamT < 0) { this.mesh.visible = this.muzzleGlow.visible = false; this.ticked = 0; return null; }

    this._frame(bones, fwdHint);
    const t = this.build, L = this.lines, P = this.P, p = this._p, d = this._d, u = this._u, q2 = this._q;
    const f = this.fore, len = this.len, sC = f * 0.62;
    // ---- the firing sequence
    let q = -1, coilHot = 0, fill = 0, ring = -1;
    let shot = null;
    if (this.fireT >= 0) {
      this.fireT += dt * (this._shotOut ? 1 : this.pace);
      const ft = this.fireT;
      fill = clamp01(ft / (T_SHOULDER + T_WIRES));                    // capacitors and gauge fill while the light comes
      q = (ft - T_SHOULDER) / T_WIRES;                               // along the wires, shoulder (0) to coil (1)
      coilHot = clamp01(1 - Math.abs(ft - (T_SHOULDER + T_WIRES + 0.05)) / 0.12);
      ring = (ft - (T_SHOULDER + T_WIRES + 0.06)) / (T_BEAM - T_SHOULDER - T_WIRES - 0.06);   // finger rings, 0..1
      if (ft >= T_BEAM && !this._shotOut) { this._shotOut = true; shot = true; }
      if (ft > T_BEAM + 0.3) { this.fireT = -1; this._shotOut = false; }
    }
    const hold = this.hold || 0, warm = this.heat || 0;                 // held, it fills and spins up; fired fast, it glows
    fill = Math.max(fill, hold); coilHot = Math.max(coilHot, hold * (0.75 + 0.25 * Math.sin(this.time * 40)));
    const charging = Math.max(hold, this.fireT >= 0 ? clamp01(1 - Math.max(0, this.fireT - T_BEAM) / 0.3) : 0);
    this.gearA += dt * (0.6 + 14 * charging);
    this.coilA += dt * (2 + 30 * coilHot + 8 * charging);
    this.cageA += dt * (0.4 + 9 * charging);
    // the idle current: a slow pulse every couple of seconds shows which way the light flows
    this.idleT = (this.idleT + dt / 2.2) % 1;
    const idleQ = this.idleT * 1.6 - 0.2;
    const pulseAt = (x) => Math.max(q >= -0.2 && q < 2 ? gs((x - q) / 0.07) * 1.6 : 0, gs((x - idleQ) / 0.06) * 0.55 * clamp01(this.doneT));
    // the blueprint is drawn while it builds and fades once it is done
    const bp = Math.min(win(t, 0.15, 0.3), 1 - clamp01((this.doneT - 0.9) / 0.8) * (t >= T_BUILD ? 1 : 0)) * 0.5;
    const R = (s) => this._radius(s);

    // ---- wires: shoulder -> elbow -> along the underside of the forearm into the coil
    const wP = win(t, 0.0, 0.5);
    for (let k = 0; k < WIRES; k++) {
      const n = 30, th = Math.PI + (k - 1) * 0.38;
      for (let j = 0; j < n; j++) {
        const uu = j / (n - 1);
        if (uu < 0.4) {
          const v = uu / 0.4;
          p.lerpVectors(this.sh, this.el, v).addScaledVector(this.up, -0.055 * (0.4 + 0.6 * v)).addScaledVector(this.lat, (k - 1) * 0.014);
          d.subVectors(this.el, this.sh);
        } else {
          const s = ((uu - 0.4) / 0.6) * sC;
          this._at(s, R(s) - 0.006, th, p); d.copy(this.ax);
        }
        const vis = clamp01((wP * 1.05 - uu) / 0.05), hot = pulseAt(uu) + (wP < 1 ? gs((uu - wP) / 0.04) : 0);
        L.set(P.wire + k, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.010 + 0.012 * hot, (0.55 + 0.45 * Math.min(1, hot)) * vis, Math.max(0, 0.7 - hot));
      }
    }
    // ---- drive gear round the elbow, and a pinion meshing with it on the outer side
    {
      const g = ease(win(t, 0.22, 0.3)), r0 = R(0.02) + 0.012, sg = 0.02, hot = Math.min(1, charging * 1.4 + pulseAt(0.42) * 0.5);
      const N = TEETH * 4;
      for (let j = 0; j <= N; j++) {
        const ph = j % 4, rr = r0 + (ph === 1 || ph === 2 ? 0.012 : 0) * g;
        const th = (j / N) * Math.PI * 2 + this.gearA;
        this._at(sg, rr * (0.6 + 0.4 * g), th, p);
        d.copy(this.up).multiplyScalar(-Math.sin(th)).addScaledVector(this.lat, Math.cos(th));
        L.set(P.gear, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.007 + 0.005 * hot, g * (0.65 + 0.35 * hot), 0.45 - 0.35 * hot);
      }
      // pinion: a small gear beside the big one, turning the other way
      const pr = 0.026, pc = this._at(sg + 0.004, r0 + 0.012 + pr, Math.PI / 2, new THREE.Vector3());
      const pg = ease(win(t, 0.3, 0.25)), Np = 9 * 4;
      for (let j = 0; j <= Np; j++) {
        const ph = j % 4, rr = (pr + (ph === 1 || ph === 2 ? 0.009 : 0)) * pg;
        const th = (j / Np) * Math.PI * 2 - this.gearA * (r0 / pr);
        p.copy(pc).addScaledVector(this.up, Math.cos(th) * rr).addScaledVector(this.ax, Math.sin(th) * rr);
        L.set(P.pinion, j, p.x, p.y, p.z, this.lat.x, this.lat.y, this.lat.z, 0.006, pg * 0.8, 0.5 - 0.4 * hot);
      }
      this._ringAt(P.hub, pc, this.lat, 0.008 * pg, 12, pg * 0.9, 0.2, 0.006);
      this._ringAt(P.hub + 1, this._at(sg, 0, 0, new THREE.Vector3()), this.ax, (R(0.02) - 0.02) * g, 12, g * 0.6, 0.3, 0.006, this.gearA);
    }
    // ---- charge cells: rounded slots along the top of the forearm, switched on one by one
    for (let i = 0; i < CELLS; i++) {
      const c = ease(win(t, 0.35 + i * 0.09, 0.16)), s0 = 0.06 + i * 0.045, uS = 0.4 + 0.6 * (s0 / sC);
      const lit = c * (0.55 + 0.45 * Math.min(1, pulseAt(uS) * 1.5 + (fill * CELLS > i ? 1 : 0)));
      for (let j = 0; j < 17; j++) {
        const a = (j / 16) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const ds = Math.sign(ca) * Math.min(1, Math.abs(ca) * 1.6) * 0.018 * c, dth = Math.sign(sa) * Math.min(1, Math.abs(sa) * 1.6) * 0.17 * c;
        this._at(s0 + ds, R(s0) + 0.010, dth, p);
        d.copy(this.ax).multiplyScalar(-sa).addScaledVector(this.lat, ca);
        L.set(P.cell + i, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.010, lit, 0.4 - 0.3 * lit);
      }
    }
    // ---- capacitor tubes along both sides: they slide in, and fill with light from the back on a shot
    for (const [key, side] of [['capL', 1], ['capR', -1]]) {
      const c = ease(win(t, 0.45 + (side < 0 ? 0.08 : 0), 0.3)), th = side * Math.PI / 2, rt = 0.017;
      const s0 = 0.05 + (1 - c) * 0.12, s1 = f - 0.04;
      for (let e = 0; e < 2; e++) {
        for (let j = 0; j < 14; j++) {
          const uu = j / 13, s = s0 + uu * (s1 - s0);
          this._at(s, R(s) + 0.022, th, p);
          p.addScaledVector(this.up, (e ? -1 : 1) * rt);
          const lit = fill > uu ? 1 : 0;
          L.set(P[key] + e, j, p.x, p.y, p.z, this.ax.x, this.ax.y, this.ax.z, 0.006 + 0.004 * lit, c * (0.55 + 0.45 * lit), 0.5 - 0.45 * lit);
        }
      }
      for (let i = 0; i < 4; i++) {
        const s = s0 + (i / 3) * (s1 - s0);
        const cc = this._at(s, R(s) + 0.022, th, new THREE.Vector3());
        const lit = fill > i / 3 ? 1 : 0;
        this._ringAt(P[key] + 2 + i, cc, this.ax, rt * c, 13, c * (0.6 + 0.4 * lit), 0.4 - 0.35 * lit, 0.006);
      }
    }
    // ---- conduit: a cable wound round the forearm, elbow to wrist
    {
      const c = win(t, 0.5, 0.4), turns = 3.5;
      for (let j = 0; j < 90; j++) {
        const uu = j / 89, s = 0.04 + uu * (f - 0.08), th = uu * turns * Math.PI * 2 + 0.6;
        this._at(s, R(s) + 0.004, th, p);
        d.copy(this.ax).multiplyScalar(0.2).addScaledVector(this.up, -Math.sin(th)).addScaledVector(this.lat, Math.cos(th));
        const hot = pulseAt(0.4 + 0.6 * Math.min(1, s / sC)) * 0.6;
        L.set(P.cable, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.006 + 0.004 * hot, 0.45 * clamp01((c * 1.05 - uu) / 0.05) * (1 + hot), 0.6 - 0.4 * Math.min(1, hot));
      }
    }
    // ---- coil: spirals into the barrel
    const cP = win(t, 0.55, 0.45), turns = 9;
    for (let j = 0; j < 130; j++) {
      const uu = j / 129, s = sC + uu * (len - 0.02 - sC), th = uu * turns * Math.PI * 2 + this.coilA;
      this._at(s, 0.040, th, p);
      d.copy(this.ax).multiplyScalar(0.02).addScaledVector(this.up, -Math.sin(th)).addScaledVector(this.lat, Math.cos(th));
      const vis = clamp01((cP * 1.05 - uu) / 0.05), hot = gs((uu - cP) / 0.05) * (cP < 1 ? 1 : 0) + coilHot;
      L.set(P.coil, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.008 + 0.008 * hot, (0.6 + 0.4 * Math.min(1, hot)) * vis, 0.3 - 0.3 * Math.min(1, hot));
    }
    // ---- heat-sink fins over the rear half: wide thin plates with spokes, slid on from behind
    for (let i = 0; i < FINS; i++) {
      const raw = win(t, 0.7 + i * 0.05, 0.2), e = ease(raw);
      const sI = 0.10 + i * 0.026, s = sI - (1 - e) * 0.2, rIn = R(sI) + 0.006, rOut = rIn + 0.03 * e;
      const heat = Math.max(Math.max(0, charging - 0.2) * 0.9, warm);
      this._ring(P.fin + i, s, rOut, (0.35 + 0.4 * e) * Math.min(1, raw * 4), 0.55 - 0.5 * heat, 0.007 + 0.004 * heat);
      for (let k = 0; k < 4; k++) {
        const th = k * Math.PI / 2 + Math.PI / 4;
        const a = this._at(s, rIn, th, new THREE.Vector3()), b = this._at(s, rOut, th, new THREE.Vector3());
        this._seg(P.spoke + i * 4 + k, a, b, 0.005, 0.5 * e, 0.5);
      }
    }
    // ---- barrel bands: slide in from an exploded view, one after another
    const bandS = (i) => sC - 0.03 + (i / (BANDS - 1)) * (len - sC + 0.01);
    for (let i = 0; i < BANDS; i++) {
      const sI = bandS(i);
      const raw = win(t, 0.82 + i * 0.07, 0.2), e = ease(raw);
      if (raw >= 1 && this.ticked <= i && armedTarget) { this.ticked = i + 1; if (sound) sound.tick(this._at(sI, 0, 0, new THREE.Vector3()), i); }
      const s = sI + (1 - e) * (0.22 + 0.04 * i), r = (R(sI) + 0.003) * (1 + 0.9 * (1 - e));
      const a = (0.25 + 0.75 * e) * Math.min(1, raw * 4), glow = gs((raw - 1) / 0.12) * (raw > 0.6 ? 1 : 0);
      const hot = Math.min(1, pulseAt(0.4 + 0.6 * Math.min(1, s / sC)) * 0.6 + coilHot * 0.8);
      this._ring(P.band + 2 * i, s - 0.007, r, a, 0.25 - 0.2 * glow, 0.012 + 0.008 * (glow + hot));
      this._ring(P.band + 2 * i + 1, s + 0.007, r, a * 0.85, 0.45 - 0.3 * hot, 0.009 + 0.008 * hot);
    }
    // ---- rails lock the bands together; rivets pop in where they cross
    const rP = win(t, 1.25, 0.25);
    for (let k = 0; k < 4; k++) {
      const th = Math.PI / 4 + k * Math.PI / 2;
      for (let j = 0; j < 10; j++) {
        const uu = j / 9, s = 0.06 + uu * (len - 0.07);
        this._at(s, R(s) + 0.008, th, p);
        L.set(P.rail + k, j, p.x, p.y, p.z, this.ax.x, this.ax.y, this.ax.z, 0.010, 0.8 * clamp01((rP * 1.05 - uu) / 0.06), 0.5);
      }
    }
    for (let i = 0; i < RIVETS; i++) {
      const k = i % 4, b = Math.floor(i / 4) * 2 + 1, s = bandS(Math.min(BANDS - 1, b)), th = Math.PI / 4 + k * Math.PI / 2;
      const c = ease(win(t, 1.42 + i * 0.012, 0.08));
      const cc = this._at(s, R(s) + 0.013, th, new THREE.Vector3());
      const nrm = new THREE.Vector3().copy(this.up).multiplyScalar(Math.cos(th)).addScaledVector(this.lat, Math.sin(th));
      this._ringAt(P.rivet + i, cc, nrm, 0.0055 * c, 6, c * 0.9, 0.2, 0.005);
    }
    // ---- pistons: from the upper arm to the top of the barrel, telescoping; they take the recoil
    {
      const c = ease(win(t, 1.35, 0.3)), kick = this.beamT >= 0 ? gs(this.beamT / 0.08) : 0;
      for (let k = 0; k < 2; k++) {
        const side = k ? -1 : 1;
        const a = new THREE.Vector3().lerpVectors(this.sh, this.el, 0.55).addScaledVector(this.up, 0.05).addScaledVector(this.lat, side * 0.035);
        const b = this._at(0.13, R(0.13) + 0.016, side * 0.5, new THREE.Vector3());
        const end = a.clone().lerp(b, c);
        const mid = a.clone().lerp(end, 0.5 + 0.12 * kick);
        this._seg(P.piston + k * 2, a, mid, 0.016, 0.7 * c, 0.6);           // sleeve
        this._seg(P.piston + k * 2 + 1, mid, end, 0.007, 0.85 * c, 0.3);    // rod
      }
    }
    // ---- sight on top of the barrel: a slim tube with two lens rings and a reticle ring
    {
      const c = ease(win(t, 1.5, 0.25)), s0 = f - 0.13, s1 = f + 0.03, rs = R(f) + 0.04, rt = 0.012;
      for (let e = 0; e < 2; e++) for (let j = 0; j < 12; j++) {
        const s = s0 + (j / 11) * (s1 - s0) * c;
        this._at(s, rs + (e ? rt : -rt), 0, p);
        L.set(P.scope + e, j, p.x, p.y, p.z, this.ax.x, this.ax.y, this.ax.z, 0.006, 0.7 * c, 0.4);
      }
      for (let i = 0; i < 3; i++) {
        const s = i < 2 ? s0 + i * (s1 - s0) * c : s0 + (s1 - s0) * c;
        const cc = this._at(s, rs, 0, new THREE.Vector3());
        this._ringAt(P.scopeRing + i, cc, this.ax, (i === 2 ? rt * 1.35 : rt) * c, 12, c * 0.85, i === 2 ? 0.1 : 0.35, 0.006);
      }
    }
    // ---- focusing cage over the wrist: helical bars that twist closed, and spin on a shot
    {
      const c = ease(win(t, 1.58, 0.3)), s0 = f - 0.05, s1 = len + 0.005;
      for (let k = 0; k < CAGE; k++) {
        for (let j = 0; j < 16; j++) {
          const uu = j / 15, s = s0 + uu * (s1 - s0), th = (k / CAGE) * Math.PI * 2 + this.cageA + uu * 1.2 * c;
          this._at(s, (R(s) + 0.006) * (1 + 0.5 * (1 - c)), th, p);
          L.set(P.cage + k, j, p.x, p.y, p.z, this.ax.x, this.ax.y, this.ax.z, 0.006 + 0.004 * coilHot, c * (0.55 + 0.45 * coilHot), 0.35 - 0.3 * coilHot);
        }
      }
    }
    // ---- charge gauge: ten ticks on the outer side, filling as the light arrives
    {
      const c = win(t, 1.7, 0.2);
      for (let i = 0; i < GAUGE; i++) {
        const s = 0.08 + i * 0.016, lit = (fill * GAUGE > i ? 1 : 0) + (this.fireT < 0 ? 0.25 * gs((i / GAUGE - idleQ) / 0.15) : 0);
        const a = this._at(s, R(s) + 0.008, Math.PI / 2 + 0.55, new THREE.Vector3());
        const b = this._at(s, R(s) + 0.022 + (i % 5 === 4 ? 0.008 : 0), Math.PI / 2 + 0.55, new THREE.Vector3());
        this._seg(P.gauge + i, a, b, 0.005 + 0.003 * lit, c * (0.4 + 0.6 * Math.min(1, lit)), 0.5 - 0.45 * Math.min(1, lit));
      }
    }
    // ---- the finger: three guide rings on the pointing finger, and the emitter at its tip
    {
      const c = ease(win(t, 1.72, 0.25));
      const fa = new THREE.Vector3().subVectors(this.tip, this.f1).normalize();
      const joints = [this.f1, this.f2, this.f3];
      for (let i = 0; i < 3; i++) {
        const lit = ring >= 0 && ring < 1.3 ? gs((ring - i / 3) / 0.15) * 1.6 : 0;
        this._ringAt(P.finger + i, joints[i].clone().addScaledVector(fa, 0.008), fa, (0.015 - i * 0.002) * c * (1 + 0.3 * lit), 12, c * (0.6 + 0.4 * Math.min(1, lit + pulseAt(1) * 0.3)), 0.4 - 0.35 * Math.min(1, lit), 0.006 + 0.004 * lit);
      }
      const lP = ease(win(t, 1.85, 0.25)), flashL = gs((t - (T_BUILD - 0.05)) / 0.06) * (armedTarget ? 1 : 0);
      const hotTip = ring >= 0 ? clamp01(ring) * (ring < 1.6 ? 1 : 0) : 0;
      [0.017, 0.010, 0.022].forEach((r, i) => this._ringAt(P.lens + i, this.tip.clone().addScaledVector(fa, (i - 1) * 0.004), fa, r * lP, 16, lP * (0.75 + 0.25 * hotTip), 0.1, 0.006 + 0.008 * (flashL + hotTip)));
      for (let k = 0; k < 2; k++) {
        const v = k ? this.up : this.lat;
        const a = this.tip.clone().addScaledVector(v, 0.01 * lP), b = this.tip.clone().addScaledVector(v, -0.01 * lP);
        this._seg(P.cross + k, a, b, 0.004, 0.6 * lP, 0.2);
      }
      this.muzzle.copy(this.tip).addScaledVector(fa, 0.01);
      this._lP = lP; this._flashL = flashL; this._hotTip = hotTip;
    }
    // ---- blueprint: dimension lines (length and diameter), end ticks and leaders
    const dimR = 0.21, dimTh = -Math.PI / 2, sw = f - 0.01;
    const dTop = this._at(sw, R(sw) + 0.03, 0, new THREE.Vector3()), dBot = this._at(sw, -(R(sw) + 0.03), 0, new THREE.Vector3());
    for (let j = 0; j < 12; j++) {
      const uu = j / 11, s = 0.02 + uu * (len - 0.02);
      this._at(s, dimR, dimTh, p);
      L.set(P.dim, j, p.x, p.y, p.z, this.ax.x, this.ax.y, this.ax.z, 0.004, bp * clamp01((win(t, 0.1, 0.6) * 1.05 - uu) / 0.06), 0.9);
      p.lerpVectors(dTop, dBot, uu);
      L.set(P.dim + 1, j, p.x, p.y, p.z, this.up.x, this.up.y, this.up.z, 0.004, bp * 0.8 * win(t, 0.6, 0.4), 0.9);
    }
    for (let k = 0; k < 4; k++) {
      let a, b;
      if (k < 2) { const s = k ? len : 0.02; a = this._at(s, dimR - 0.025, dimTh, new THREE.Vector3()); b = this._at(s, dimR + 0.025, dimTh, new THREE.Vector3()); }
      else { const e = k === 2 ? dTop : dBot; a = e.clone().addScaledVector(this.ax, -0.02); b = e.clone().addScaledVector(this.ax, 0.02); }
      this._seg(P.tick + k, a, b, 0.004, bp, 0.9);
    }
    const leadAt = [bandS(1), 0.16, 0.02, f - 0.05];
    for (let k = 0; k < 4; k++) {
      const s = leadAt[k];
      const a = this._at(s, R(s) + 0.012, dimTh, new THREE.Vector3()), b = this._at(s + 0.02, dimR, dimTh, new THREE.Vector3());
      this._seg(P.lead + k, a, b, 0.004, bp * 0.8 * win(t, 0.75 + k * 0.2, 0.2), 0.9);
    }
    L.commit();
    this.mesh.visible = true;
    this.muzzleGlow.visible = true; this.muzzleGlow.position.copy(this.muzzle);
    const mg = Math.max(0.22 * this._lP, coilHot * 0.8, this._hotTip * 1.3, this._flashL, this.beamT >= 0 ? 2.6 * (1 + 0.6 * (this.power || 0)) * Math.max(0, 1 - this.beamT / 0.12) : 0);
    this.muzzleGlow.scale.setScalar(0.06 + 0.2 * mg); this.muzzleGlow.material.uniforms.uA.value = mg;
    return shot;
  }

  // ------------------------------------------------------------------ the beam
  /** Starts the beam from the fingertip along dir; returns { point, target, len, far }. */
  shoot(dir, collision, targets, power = 0) {
    this.power = power;
    const a = this.beamFrom.copy(this.muzzle), D = this.beamDir.copy(dir).normalize();
    const b = this._p.copy(a).addScaledVector(D, BEAM_RANGE);
    let tHit = collision.cameraCast(a.x, a.y, a.z, b.x, b.y, b.z, 0.04) * BEAM_RANGE, target = null;
    // strikeable things are not part of the camera's world: test them along the beam
    for (const tg of targets) {
      if (!tg) continue;
      const ox = tg.x - a.x, oz = tg.z - a.z, hl = Math.hypot(D.x, D.z) || 1e-6;
      const along = (ox * D.x + oz * D.z) / (hl * hl);
      if (along < 0 || along > tHit) continue;
      const px = a.x + D.x * along, pz = a.z + D.z * along;
      if (Math.hypot(px - tg.x, pz - tg.z) > 0.55) continue;
      const py = a.y + D.y * along, top = tg.top ?? (tg.y0 ?? 0) + 2;
      if (tg.y0 !== undefined && (py < tg.y0 - 0.2 || py > top + 0.45)) continue;
      tHit = along; target = tg;
    }
    this.beamTo.copy(a).addScaledVector(D, tHit);
    this.beamT = 0; this.beamLen = tHit;
    return { point: this.beamTo, target, len: tHit, far: tHit >= BEAM_RANGE - 0.01 };
  }

  updateBeam(dt) {
    if (this.beamT < 0) { this.beamMesh.visible = this.hitGlow.visible = false; return; }
    this.beamT += dt;
    const k = this.beamT / BEAM_LIFE;
    if (k >= 1) { this.beamT = -1; this.beamMesh.visible = this.hitGlow.visible = false; return; }
    const L = this.beamLines, a = this.beamFrom, D = this.beamDir, len = this.beamLen, p = this._p;
    const fade = Math.pow(1 - k, 1.6), reach = Math.min(1, this.beamT / 0.05);   // the front crosses the distance in 50 ms
    const u0 = this._u.set(0, 1, 0).addScaledVector(D, -D.y).normalize(), l0 = this._l.crossVectors(D, u0);
    for (let j = 0; j < BEAM_N; j++) {
      const u = (j / (BEAM_N - 1)) * reach, s = u * len;
      p.copy(a).addScaledVector(D, s);
      const tail = Math.min(1, 0.25 + s / 0.3);
// (wider the further off it is, so it does not thin away to nothing down the line)
      const W = (1 + 0.8 * (this.power || 0)) * tail;
      L.set(0, j, p.x, p.y, p.z, D.x, D.y, D.z, (0.17 * (1 - k) + 0.02 + 0.012 * s * (1 - 0.6 * k)) * W, fade, 0.0);
      L.set(HALO, j, p.x, p.y, p.z, D.x, D.y, D.z, (0.42 * (1 - 0.5 * k) + 0.02 * s) * W, 0.62 * fade, 1.0);
      for (let h = 0; h < 2; h++) {
        const th = s * 9 + h * Math.PI - this.beamT * 40, r = (0.045 + 0.12 * k) * (1 + 0.8 * (this.power || 0)) * Math.min(1, s / 0.3);
        const c = Math.cos(th) * r, sn = Math.sin(th) * r;
        L.set(1 + h, j, p.x + u0.x * c + l0.x * sn, p.y + u0.y * c + l0.y * sn, p.z + u0.z * c + l0.z * sn, D.x, D.y, D.z, 0.03 + 0.003 * s, 0.9 * fade, h ? 1.0 : 0.7);
      }
    }
    for (let i = 0; i < BEAM_RINGS; i++) {
      // contour rings riding the beam out to the target
      const s = ((i + 0.5) / BEAM_RINGS) * len * reach + (this.beamT * 30) % (len / BEAM_RINGS);
      const r = (0.07 + 0.09 * k + 0.03 * Math.sin(i * 1.7)) * (1 + 0.9 * (this.power || 0));
      const vis = s < len ? fade * 0.8 : 0;
      for (let j = 0; j <= 16; j++) {
        const th = (j / 16) * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
        p.copy(a).addScaledVector(D, Math.min(s, len)).addScaledVector(u0, c * r).addScaledVector(l0, sn * r);
        const dx = -u0.x * sn + l0.x * c, dy = -u0.y * sn + l0.y * c, dz = -u0.z * sn + l0.z * c;
        L.set(3 + i, j, p.x, p.y, p.z, dx, dy, dz, 0.022 + 0.002 * s, vis, 0.75);
      }
    }
    // where it lands: struck off in every direction, back toward him more than on
    for (let i = 0; i < SPOKES; i++) {
      const a = i * 2.39996 + this.beamLen, ca = Math.cos(a), sa = Math.sin(a), b0 = 0.25 + 0.6 * ((i * 0.618) % 1), go = this.beamT >= 0.05 ? Math.min(1, (this.beamT - 0.05) / 0.1) : 0, len2 = (0.35 + 0.5 * ((i * 0.37) % 1)) * (1 + 0.8 * (this.power || 0)), r1 = len2 * go, r0 = r1 * clamp01(k * 1.5 - 0.15);
      const vx = u0.x * ca + l0.x * sa - D.x * b0, vy = u0.y * ca + l0.y * sa - D.y * b0, vz = u0.z * ca + l0.z * sa - D.z * b0;
      for (let j = 0; j < 4; j++) { const q = r0 + (r1 - r0) * j / 3; L.set(HALO + 1 + i, j, this.beamTo.x + vx * q, this.beamTo.y + vy * q - 0.5 * q * k, this.beamTo.z + vz * q, vx, vy, vz, (0.035 + 0.0035 * len) * (1 - j / 3.6), go * fade, j / 3); }
    }
    L.commit();
    this.beamMesh.visible = true;
    this.hitGlow.visible = reach >= 1; this.hitGlow.position.copy(this.beamTo);
    this.hitGlow.scale.setScalar((0.6 + 1.0 * k) * (1 + 0.7 * (this.power || 0))); this.hitGlow.material.uniforms.uA.value = fade * 1.2;
  }
}
