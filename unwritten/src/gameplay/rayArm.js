// The ray arm: his right forearm becomes a light projector, and we watch it being designed.
// It assembles in the order an engineer would draw it: light runs down the wires from the
// shoulder, charge cells click on along the top of the forearm, a coil spirals into place, barrel
// bands slide in from an exploded view one after another, rails lock them together, and the lenses
// close the muzzle. A blueprint (dimension line, leaders, ticks) is drawn while it builds and fades
// once it is finished. Firing sends a pulse from the shoulder through the wires, cells and coil,
// and a beam leaves the muzzle: a core, a double helix and contour rings travelling to the hit.
//
// Everything is drawn with light lines (see lightLines.js) in a frame that follows the forearm bones.

import * as THREE from 'three';
import { clamp01 } from '../core/math.js';
import { Lines, lineMaterial, glowSprite } from './lightLines.js';

const T_BUILD = 1.65;          // seconds to assemble
const RP = 22;                 // points per ring
const BANDS = 7, CELLS = 4, WIRES = 3;
const CHARGE = 0.11;           // pulse from shoulder to coil before the beam leaves
const BEAM_LIFE = 0.34, BEAM_RANGE = 34;
const BEAM_RINGS = 9, BEAM_N = 40;

const ease = (x) => x * x * (3 - 2 * x);
const gs = (x) => Math.exp(-x * x);
const win = (t, a, d) => clamp01((t - a) / d);

export class RayArm {
  constructor() {
    // ---- the arm's polylines
    const counts = [], parts = {};
    const add = (name, n, k = 1) => { parts[name] = counts.length; for (let i = 0; i < k; i++) counts.push(n); };
    add('wire', 30, WIRES);
    add('cell', 17, CELLS);
    add('coil', 130);
    add('band', RP + 1, BANDS * 2);
    add('rail', 10, 4);
    add('lens', RP + 1, 5);
    add('cross', 2, 2);
    add('dim', 12);
    add('tick', 2, 2);
    add('lead', 2, 3);
    this.P = parts;
    this.lines = new Lines(counts);
    this.mesh = new THREE.Mesh(this.lines.geo, lineMaterial());
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 30; this.mesh.visible = false; this.mesh.name = 'ray-arm';
    this.muzzleGlow = glowSprite('#fff6dc', '#f4b450'); this.muzzleGlow.visible = false;

    // ---- the beam
    this.beamLines = new Lines([BEAM_N, BEAM_N, BEAM_N, ...new Array(BEAM_RINGS).fill(17)]);
    this.beamMesh = new THREE.Mesh(this.beamLines.geo, lineMaterial());
    this.beamMesh.frustumCulled = false; this.beamMesh.renderOrder = 30; this.beamMesh.visible = false;
    this.hitGlow = glowSprite('#fff6dc', '#f08a2a'); this.hitGlow.visible = false;

    this.group = new THREE.Group(); this.group.name = 'ray-arm';
    this.group.add(this.mesh, this.muzzleGlow, this.beamMesh, this.hitGlow);

    this.build = 0; this.armed = false; this.time = 0; this.doneT = 0;
    this.fireT = -1; this.beamT = -1; this.idleT = 0;
    this.beamFrom = new THREE.Vector3(); this.beamTo = new THREE.Vector3(); this.beamDir = new THREE.Vector3();
    this.sh = new THREE.Vector3(); this.el = new THREE.Vector3(); this.wr = new THREE.Vector3();
    this.ax = new THREE.Vector3(); this.up = new THREE.Vector3(); this.lat = new THREE.Vector3();
    this.muzzle = new THREE.Vector3();
    this._p = new THREE.Vector3(); this._d = new THREE.Vector3(); this._u = new THREE.Vector3(); this._l = new THREE.Vector3();
    this.ticked = 0;
  }

  get ready() { return this.build >= T_BUILD - 1e-3; }

  /** Begin a shot (the pulse runs first; the beam leaves CHARGE seconds later). */
  fire() { if (!this.ready || this.fireT >= 0) return false; this.fireT = 0; return true; }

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
    this.len = this.fore + 0.50;                           // the barrel runs well past the fist
  }
  /** Local (s along the forearm from the elbow, r, angle) to world. */
  _at(s, r, th, out) {
    const c = Math.cos(th), sn = Math.sin(th);
    return out.copy(this.el).addScaledVector(this.ax, s).addScaledVector(this.up, c * r).addScaledVector(this.lat, sn * r);
  }
  _radius(s) {
    const f = this.fore;
    return s < f ? 0.072 + 0.022 * (s / f) : 0.094 - 0.030 * clamp01((s - f) / 0.50);
  }

  // ------------------------------------------------------------------ drawing helpers
  /** A ring around the axis at s. */
  _ring(k, s, r, alpha, warm, w = 0.010) {
    const L = this.lines, p = this._p, d = this._d;
    for (let j = 0; j <= RP; j++) {
      const th = (j / RP) * Math.PI * 2;
      this._at(s, r, th, p);
      d.copy(this.up).multiplyScalar(-Math.sin(th)).addScaledVector(this.lat, Math.cos(th));
      L.set(k, j, p.x, p.y, p.z, d.x, d.y, d.z, w, alpha, warm);
    }
  }
  _hide(k, n) { for (let j = 0; j < n; j++) this.lines.set(k, j, 0, -1e4, 0, 0, 1, 0, 0, 0, 0); }

  update(dt, bones, armedTarget, fwdHint, sound) {
    this.time += dt;
    this.armed = armedTarget;
    const prev = this.build;
    this.build = armedTarget ? Math.min(T_BUILD, this.build + dt) : Math.max(0, this.build - dt * 2.4);
    if (this.build >= T_BUILD && prev < T_BUILD) this.doneT = 0; else this.doneT += dt;
    if (!armedTarget) this.fireT = -1;
    if (this.build <= 0 && this.beamT < 0) { this.mesh.visible = this.muzzleGlow.visible = false; this.ticked = 0; return null; }

    this._frame(bones, fwdHint);
    const t = this.build, L = this.lines, P = this.P, time = this.time, p = this._p, d = this._d;
    const f = this.fore, len = this.len, sC = f - 0.03;
    // firing pulse: 0..1 along the wires, then through the coil
    let q = -1, coilHot = 0;
    let shot = null;
    if (this.fireT >= 0) {
      this.fireT += dt;
      q = this.fireT / CHARGE;
      coilHot = clamp01(1 - Math.abs(q - 1.15) / 0.5);
      if (q >= 1 && this.beamT < 0 && !this._shotOut) { this._shotOut = true; shot = true; }
      if (this.fireT > CHARGE + 0.25) { this.fireT = -1; this._shotOut = false; }
    }
    // the idle current: a slow pulse every couple of seconds shows which way the light flows
    this.idleT = (this.idleT + dt / 2.2) % 1;
    const idleQ = this.idleT * 1.6 - 0.2;
    const pulseAt = (u) => Math.max(q >= 0 ? gs((u - q) / 0.07) * 1.6 : 0, gs((u - idleQ) / 0.06) * 0.55 * clamp01(this.doneT));
    // the blueprint is drawn while it builds and fades once it is done
    const bp = Math.min(win(t, 0.15, 0.3), 1 - clamp01((this.doneT - 0.9) / 0.8) * (t >= T_BUILD ? 1 : 0)) * 0.5;

    // ---- wires: shoulder -> elbow -> along the underside of the forearm into the coil
    const wP = win(t, 0.0, 0.5);
    for (let k = 0; k < WIRES; k++) {
      const n = 30, th = Math.PI + (k - 1) * 0.38;
      for (let j = 0; j < n; j++) {
        const u = j / (n - 1);
        if (u < 0.4) {
          const v = u / 0.4;
          p.lerpVectors(this.sh, this.el, v).addScaledVector(this.up, -0.055 * (0.4 + 0.6 * v)).addScaledVector(this.lat, (k - 1) * 0.014);
          d.subVectors(this.el, this.sh);
        } else {
          const s = ((u - 0.4) / 0.6) * sC;
          this._at(s, this._radius(s) - 0.006, th, p); d.copy(this.ax);
        }
        const vis = clamp01((wP * 1.05 - u) / 0.05), hot = pulseAt(u) + (wP < 1 ? gs((u - wP) / 0.04) : 0);
        L.set(P.wire + k, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.010 + 0.012 * hot, (0.55 + 0.45 * Math.min(1, hot)) * vis, Math.max(0, 0.7 - hot));
      }
    }
    // ---- charge cells: rounded slots along the top of the forearm, switched on one by one
    for (let i = 0; i < CELLS; i++) {
      const c = ease(win(t, 0.35 + i * 0.09, 0.16)), s0 = 0.05 + i * 0.048, uS = 0.4 + 0.6 * (s0 / sC);
      const lit = c * (0.55 + 0.45 * Math.min(1, pulseAt(uS) * 1.5));
      for (let j = 0; j < 17; j++) {
        const a = (j / 16) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const ds = Math.sign(ca) * Math.min(1, Math.abs(ca) * 1.6) * 0.020 * c, dth = Math.sign(sa) * Math.min(1, Math.abs(sa) * 1.6) * 0.17 * c;
        this._at(s0 + ds, this._radius(s0) + 0.010, dth, p);
        d.copy(this.ax).multiplyScalar(-sa).addScaledVector(this.lat, ca);
        L.set(P.cell + i, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.010, lit, 0.4 - 0.3 * lit);
      }
    }
    // ---- coil: spirals into the barrel
    const cP = win(t, 0.55, 0.45), turns = 11, spin = time * (2 + 30 * coilHot);
    for (let j = 0; j < 130; j++) {
      const u = j / 129, s = sC + u * (len - 0.07 - sC), th = u * turns * Math.PI * 2 + spin;
      this._at(s, 0.040, th, p);
      d.copy(this.ax).multiplyScalar(0.02).addScaledVector(this.up, -Math.sin(th)).addScaledVector(this.lat, Math.cos(th));
      const vis = clamp01((cP * 1.05 - u) / 0.05), hot = gs((u - cP) / 0.05) * (cP < 1 ? 1 : 0) + coilHot;
      L.set(P.coil, j, p.x, p.y, p.z, d.x, d.y, d.z, 0.008 + 0.008 * hot, (0.6 + 0.4 * Math.min(1, hot)) * vis, 0.3 - 0.3 * Math.min(1, hot));
    }
    // ---- barrel bands: slide in from an exploded view, one after another
    for (let i = 0; i < BANDS; i++) {
      const sI = 0.07 + (i / (BANDS - 1)) * (len - 0.09);
      const raw = win(t, 0.62 + i * 0.075, 0.22), e = ease(raw);
      if (raw >= 1 && this.ticked <= i && armedTarget) { this.ticked = i + 1; if (sound) sound.tick(this._at(sI, 0, 0, this._u), i); }
      const s = sI + (1 - e) * (0.30 + 0.05 * i), r = (this._radius(sI) + 0.003) * (1 + 0.9 * (1 - e));
      const a = (0.25 + 0.75 * e) * Math.min(1, raw * 4), glow = gs((raw - 1) / 0.12) * (raw > 0.6 ? 1 : 0);
      const hot = Math.min(1, pulseAt(0.4 + 0.6 * Math.min(1, s / sC)) * 0.6 + coilHot * (s > sC ? 0.8 : 0));
      this._ring(P.band + 2 * i, s - 0.009, r, a, 0.25 - 0.2 * glow, 0.013 + 0.008 * (glow + hot));
      this._ring(P.band + 2 * i + 1, s + 0.009, r, a * 0.85, 0.45 - 0.3 * hot, 0.010 + 0.008 * hot);
    }
    // ---- rails lock the bands together
    const rP = win(t, 1.12, 0.25);
    for (let k = 0; k < 4; k++) {
      const th = Math.PI / 4 + k * Math.PI / 2;
      for (let j = 0; j < 10; j++) {
        const u = j / 9, s = 0.07 + u * (len - 0.09);
        this._at(s, this._radius(s) + 0.008, th, p);
        L.set(P.rail + k, j, p.x, p.y, p.z, this.ax.x, this.ax.y, this.ax.z, 0.011, 0.8 * clamp01((rP * 1.05 - u) / 0.06), 0.5);
      }
    }
    // ---- lenses close the muzzle
    const lP = ease(win(t, 1.32, 0.3)), flashL = gs((t - 1.62) / 0.06) * (armedTarget ? 1 : 0);
    const lensS = [len - 0.06, len - 0.06, len - 0.03, len, len], lensR = [0.056, 0.028, 0.042, 0.054, 0.018];
    for (let i = 0; i < 5; i++) this._ring(P.lens + i, lensS[i] + (1 - lP) * 0.12, lensR[i] * lP, lP * (0.75 + 0.25 * coilHot), 0.1, 0.008 + 0.008 * (flashL + coilHot));
    for (let k = 0; k < 2; k++) {
      const th = k * Math.PI / 2;
      this._at(len, 0.028 * lP, th, p); L.set(P.cross + k, 0, p.x, p.y, p.z, d.x, d.y, d.z, 0, 0, 0);
      this._at(len, 0.028 * lP, th + Math.PI, this._u);
      d.subVectors(this._u, p);
      L.set(P.cross + k, 0, p.x, p.y, p.z, d.x, d.y, d.z, 0.005, 0.6 * lP, 0.2);
      L.set(P.cross + k, 1, this._u.x, this._u.y, this._u.z, d.x, d.y, d.z, 0.005, 0.6 * lP, 0.2);
    }
    // ---- blueprint: a dimension line beside the barrel, end ticks and leaders to three bands
    const dimR = 0.21, dimTh = -Math.PI / 2;
    for (let j = 0; j < 12; j++) {
      const u = j / 11, s = 0.07 + u * (len - 0.09);
      this._at(s, dimR, dimTh, p);
      L.set(P.dim, j, p.x, p.y, p.z, this.ax.x, this.ax.y, this.ax.z, 0.004, bp * clamp01((win(t, 0.1, 0.6) * 1.05 - u) / 0.06), 0.9);
    }
    for (let k = 0; k < 2; k++) {
      const s = k ? len - 0.02 : 0.07;
      this._at(s, dimR - 0.025, dimTh, p); this._at(s, dimR + 0.025, dimTh, this._u); d.subVectors(this._u, p);
      L.set(P.tick + k, 0, p.x, p.y, p.z, d.x, d.y, d.z, 0.004, bp, 0.9); L.set(P.tick + k, 1, this._u.x, this._u.y, this._u.z, d.x, d.y, d.z, 0.004, bp, 0.9);
    }
    for (let k = 0; k < 3; k++) {
      const s = 0.07 + ((k * 3) / (BANDS - 1)) * (len - 0.09);
      this._at(s, this._radius(s) + 0.012, dimTh, p); this._at(s + 0.02, dimR, dimTh, this._u); d.subVectors(this._u, p);
      const a = bp * 0.8 * win(t, 0.75 + k * 0.2, 0.2);
      L.set(P.lead + k, 0, p.x, p.y, p.z, d.x, d.y, d.z, 0.004, a, 0.9); L.set(P.lead + k, 1, this._u.x, this._u.y, this._u.z, d.x, d.y, d.z, 0.004, a, 0.9);
    }
    L.commit();
    this.mesh.visible = true;
    this._at(len + 0.02, 0, 0, this.muzzle);
    this.muzzleGlow.visible = true; this.muzzleGlow.position.copy(this.muzzle);
    const mg = Math.max(0.25 * lP, coilHot * 1.2, flashL);
    this.muzzleGlow.scale.setScalar(0.10 + 0.22 * mg); this.muzzleGlow.material.uniforms.uA.value = mg;
    return shot;
  }

  // ------------------------------------------------------------------ the beam
  /** Starts the beam from the muzzle along dir; returns { point, hitWorld } with the stopping point. */
  shoot(dir, collision, targets) {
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
      const tail = Math.min(1, s / 0.3);
      L.set(0, j, p.x, p.y, p.z, D.x, D.y, D.z, (0.055 * (1 - k) + 0.012) * tail, fade, 0.05);
      for (let h = 0; h < 2; h++) {
        const th = s * 9 + h * Math.PI - this.beamT * 40, r = (0.045 + 0.10 * k) * tail;
        const c = Math.cos(th) * r, sn = Math.sin(th) * r;
        L.set(1 + h, j, p.x + u0.x * c + l0.x * sn, p.y + u0.y * c + l0.y * sn, p.z + u0.z * c + l0.z * sn, D.x, D.y, D.z, 0.016, 0.8 * fade, h ? 0.85 : 0.4);
      }
    }
    for (let i = 0; i < BEAM_RINGS; i++) {
      // contour rings riding the beam out to the target
      const s = ((i + 0.5) / BEAM_RINGS) * len * reach + (this.beamT * 30) % (len / BEAM_RINGS);
      const r = 0.07 + 0.05 * k + 0.03 * Math.sin(i * 1.7);
      const vis = s < len ? fade * 0.8 : 0;
      for (let j = 0; j <= 16; j++) {
        const th = (j / 16) * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
        p.copy(a).addScaledVector(D, Math.min(s, len)).addScaledVector(u0, c * r).addScaledVector(l0, sn * r);
        const dx = -u0.x * sn + l0.x * c, dy = -u0.y * sn + l0.y * c, dz = -u0.z * sn + l0.z * c;
        L.set(3 + i, j, p.x, p.y, p.z, dx, dy, dz, 0.012, vis, 0.3);
      }
    }
    L.commit();
    this.beamMesh.visible = true;
    this.hitGlow.visible = reach >= 1; this.hitGlow.position.copy(this.beamTo);
    this.hitGlow.scale.setScalar(0.5 + 0.9 * k); this.hitGlow.material.uniforms.uA.value = fade * 1.2;
  }
}
