// Articulated Hollowkin rig with procedural locomotion and layered activity animation.
//  - six limbs, each coxa/femur/tibia with analytic two-bone IK onto the real terrain
//  - stepping driven by foot displacement, gait groups and per-leg timing jitter (never lockstep)
//  - body height/pitch/roll fitted to the planted feet; acceleration lean, turn bank, anticipation
//  - independent sensory stalks, breathing plates, pulsing organ, swaying lumen-sac (secondary motion)
//  - activity layers: dig, build, gather, feed, drink, regen, commune, interpret, fight, hurt, die, climb
import * as THREE from 'three';
import { segmentGeometry, thoraxGeometry, plateGeometry, headGeometry, veilGeometry, raspGeometry, blobGeometry, membraneMaterial } from './creatureGeom.js';
import { RES } from '../config.js';
import { damp, clamp, angleDiff } from '../core/util.js';

const ACTS = ['walk', 'dig', 'build', 'gather', 'feed', 'drink', 'regen', 'commune', 'interpret', 'fight', 'climb', 'dead'];
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion();
const cargoGeo = blobGeometry(0.07, 1, 3);
const cargoMats = {};
function cargoMat(type) {
  if (!cargoMats[type]) { const c = new THREE.Color(RES[type].color); cargoMats[type] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: RES[type].glow * 1.3 + 0.2, roughness: 0.4 }); }
  return cargoMats[type];
}

export class CreatureView {
  constructor(c, ctx) {
    this.c = c; this.ctx = ctx; // ctx: { field, scene, onImpact, getPreset }
    const g = c.genome;
    this.g = g;
    const s = g.size;
    this.root = new THREE.Group();
    this.root.name = 'kin-' + c.id;
    this.body = new THREE.Group();
    this.root.add(this.body);
    // ---- palette from genome
    const shell = new THREE.Color().setHSL(((g.hue % 1) + 1) % 1, g.mutation === 'paleShell' ? 0.12 : 0.42, 0.26);
    const under = new THREE.Color().setHSL(((g.hue + 0.05) % 1 + 1) % 1, 0.3, 0.14);
    const glowC = new THREE.Color().setHSL(((g.glowHue % 1) + 1) % 1, 0.9, 0.55);
    this.glowColor = glowC.clone();
    this.shellColor = shell.clone();
    this.matShell = new THREE.MeshPhysicalMaterial({ color: shell, vertexColors: true, roughness: 0.42, metalness: 0.08, clearcoat: 0.75, clearcoatRoughness: 0.28, sheen: 0.3, sheenColor: glowC.clone().multiplyScalar(0.4) });
    this.matLeg = new THREE.MeshPhysicalMaterial({ color: under.clone().lerp(shell, 0.4), vertexColors: true, roughness: 0.5, metalness: 0.05, clearcoat: 0.4, clearcoatRoughness: 0.4 });
    this.matGlow = new THREE.MeshBasicMaterial({ color: glowC.clone().multiplyScalar(2.2) });
    this.matSac = membraneMaterial(glowC.clone().lerp(new THREE.Color(0xffffff), 0.3), glowC.clone().multiplyScalar(0.7), 0.42);
    this.matVeil = membraneMaterial(glowC.clone(), glowC.clone().multiplyScalar(1.1), 0.32);
    this.matPit = new THREE.MeshBasicMaterial({ color: glowC.clone().multiplyScalar(1.6) });
    // ---- thorax & plates
    this.thorax = new THREE.Mesh(thoraxGeometry(g), this.matShell);
    this.body.add(this.thorax);
    this.plates = [];
    const nP = g.plates;
    for (let i = 0; i < nP; i++) {
      const t = i / (nP - 1);
      const piv = new THREE.Group();
      piv.position.set(0, 0.16 * g.girth + 0.02 - t * 0.03, 0.32 - t * 0.68);
      const w = (0.26 - Math.abs(t - 0.4) * 0.12) * g.girth * (g.morph === 'delver' ? 1.12 : 1);
      const mesh = new THREE.Mesh(plateGeometry(g, w, 0.16, 0.06), this.matShell);
      mesh.position.set(0, 0, -0.04);
      piv.add(mesh);
      this.body.add(piv);
      this.plates.push(piv);
    }
    // ---- head, sensory pits, stalks, veil
    this.head = new THREE.Group();
    this.head.position.set(0, 0.03, 0.47);
    this.body.add(this.head);
    this.head.add(new THREE.Mesh(headGeometry(g), this.matShell));
    const pitGeo = new THREE.SphereGeometry(0.018, 6, 4);
    for (let i = 0; i < 7; i++) {
      const a = (i / 6 - 0.5) * 2.2;
      const pit = new THREE.Mesh(pitGeo, this.matPit);
      pit.position.set(Math.sin(a) * 0.17, -0.02 + Math.cos(a * 1.5) * 0.03, 0.12 + Math.cos(a) * 0.06);
      this.head.add(pit);
    }
    this.stalks = [];
    const nS = g.signalAdapt > 0.3 ? 4 : 3;
    for (let i = 0; i < nS; i++) {
      const base = new THREE.Group();
      const a = (i / (nS - 1) - 0.5) * 1.3;
      base.position.set(Math.sin(a) * 0.09, 0.1, 0.02 + Math.cos(a) * 0.03);
      const l1 = 0.17 * g.crown, l2 = 0.15 * g.crown;
      const seg1 = new THREE.Mesh(segmentGeometry(l1, 0.022, 0.014, { bulge: 0.1, knob: 0.3, curve: 0.02, radial: 6, steps: 6 }), this.matLeg);
      const mid = new THREE.Group(); mid.position.set(l1, 0, 0);
      const seg2 = new THREE.Mesh(segmentGeometry(l2, 0.014, 0.008, { bulge: 0.05, knob: 0.2, curve: 0.04, radial: 6, steps: 6 }), this.matLeg);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), this.matGlow);
      bulb.position.set(l2, 0, 0); bulb.scale.set(1.3, 1, 1);
      base.add(seg1); base.add(mid); mid.add(seg2); mid.add(bulb);
      this.head.add(base);
      this.stalks.push({ base, mid, a, yaw: 0, pitch: 0, noise: Math.random() * 10, bulb });
    }
    this.veil = new THREE.Mesh(veilGeometry(0.3 * (0.8 + g.crown * 0.25)), this.matVeil);
    this.veil.position.set(0, 0.12, 0.3);
    this.veil.rotation.x = -0.4;
    this.body.add(this.veil);
    // ---- lumen sac with organ and cargo
    this.sacPivot = new THREE.Group();
    this.sacPivot.position.set(0, 0.02, -0.42);
    this.body.add(this.sacPivot);
    const sacSize = g.sac;
    this.sac = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), this.matSac);
    this.sac.scale.set(0.27 * sacSize, 0.23 * sacSize, 0.36 * sacSize);
    this.sac.position.set(0, -0.04, -0.28 * sacSize);
    this.sacBase = this.sac.scale.clone();
    this.sacPivot.add(this.sac);
    this.organ = new THREE.Mesh(blobGeometry(0.1, 2, g.seed % 100), this.matGlow);
    this.organ.position.copy(this.sac.position).add(new THREE.Vector3(0, 0.02, 0.04));
    this.sacPivot.add(this.organ);
    this.cargo = [];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(cargoGeo, cargoMat('grit'));
      const a = i * 2.4;
      m.position.copy(this.sac.position).add(new THREE.Vector3(Math.cos(a) * 0.1 * sacSize, -0.04 + (i % 2) * 0.05, Math.sin(a) * 0.12 * sacSize));
      m.visible = false;
      this.sacPivot.add(m); this.cargo.push(m);
    }
    // ---- legs: [front L, front R, mid L, mid R, hind L, hind R]
    const L = g.legLen;
    const hips = [[0.17, -0.02, 0.3], [0.23, -0.04, 0.05], [0.2, -0.04, -0.2]];
    const rests = [[0.5, 0.78], [0.78, 0.12], [0.66, -0.58]];
    this.legs = [];
    for (let pair = 0; pair < 3; pair++) for (let side = 0; side < 2; side++) {
      const sx = side === 0 ? 1 : -1;
      const front = pair === 0;
      const hip = new THREE.Group();
      hip.position.set(hips[pair][0] * sx * g.girth, hips[pair][1], hips[pair][2]);
      this.body.add(hip);
      const lc = 0.1, l1 = (front ? 0.36 : 0.42) * L, l2 = (front ? 0.42 : 0.52) * L;
      const coxa = new THREE.Group(); hip.add(coxa);
      coxa.add(new THREE.Mesh(segmentGeometry(lc, 0.06, 0.05, { bulge: 0.3, knob: 0.2, curve: 0 }), this.matLeg));
      const femurP = new THREE.Group(); femurP.position.set(lc, 0, 0); coxa.add(femurP);
      const rw = front ? g.rasp : 1;
      femurP.add(new THREE.Mesh(segmentGeometry(l1, 0.05 * rw, 0.034 * rw, { bulge: front ? 0.35 : 0.22, knob: 0.25, curve: 0.08, spur: front ? 0.08 * rw : 0.04 }), this.matShell));
      const tibiaP = new THREE.Group(); tibiaP.position.set(l1, 0, 0); femurP.add(tibiaP);
      tibiaP.add(new THREE.Mesh(segmentGeometry(l2, 0.032 * rw, 0.012, { bulge: 0.12, knob: 0.35, curve: -0.05 }), this.matLeg));
      if (front) { const r = new THREE.Mesh(raspGeometry(rw), this.matShell); r.position.set(l2 - 0.04, 0, 0); tibiaP.add(r); }
      const rest = new THREE.Vector3(rests[pair][0] * sx * (0.85 + L * 0.2) * s, 0, rests[pair][1] * (0.9 + L * 0.15) * s);
      this.legs.push({
        hip, coxa, femurP, tibiaP, lc, l1, l2, rest, side: sx, pair, front,
        group: (pair + side) % 2, // tripod groups
        foot: new THREE.Vector3(), from: new THREE.Vector3(), to: new THREE.Vector3(),
        swing: 0, swinging: false, dur: 0.25, thresh: 0.26 + Math.random() * 0.08, lift: 0.12,
        planted: false, override: null, overrideW: 0,
      });
    }
    this.root.scale.setScalar(s);
    this.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    // ---- state
    this.pos = new THREE.Vector3(c.pos.x, c.pos.y, c.pos.z);
    this.prevPos = this.pos.clone();
    this.vel = new THREE.Vector3(); this.velS = new THREE.Vector3();
    this.heading = c.heading; this.turnRate = 0;
    this.bodyY = c.pos.y + 0.45 * s; this.pitch = 0; this.roll = 0;
    this.lean = 0; this.bank = 0; this.antic = 0;
    this.w = Object.fromEntries(ACTS.map((a) => [a, 0]));
    this.t = Math.random() * 10; this.deadT = 0; this.hurtT = 0; this.strike = 0; this.lastStrike = 0;
    this.sway = new THREE.Vector2(); this.swayV = new THREE.Vector2();
    this.initFeet = false; this.lod = 0;
    this.lookTarget = null; this.signalLook = 0;
    this.highlight = 0;
  }

  // Place feet on the ground beneath their rest positions (first frame / teleports).
  resetFeet() {
    for (const l of this.legs) {
      this.restWorld(l, tmpV);
      const gy = this.ctx.field.groundBelow(tmpV.x, this.pos.y + 1.2, tmpV.z, 3);
      l.foot.set(tmpV.x, isNaN(gy) ? this.pos.y : gy, tmpV.z);
      l.swinging = false;
    }
    this.initFeet = true;
  }
  restWorld(l, out, lead = 0) {
    const ch = Math.cos(this.heading), sh = Math.sin(this.heading);
    const rx = l.rest.x * this.c.scale, rz = l.rest.z * this.c.scale;
    out.set(this.pos.x + rx * ch + rz * sh + this.velS.x * lead, this.pos.y, this.pos.z - rx * sh + rz * ch + this.velS.z * lead);
    return out;
  }

  update(dt, ctx) {
    const c = this.c;
    this.t += dt;
    const s = this.g.size * c.scale;
    // ---- follow simulation state (interpolated)
    this.prevPos.copy(this.pos);
    const k = 1 - Math.exp(-14 * dt);
    this.pos.x += (c.pos.x - this.pos.x) * k; this.pos.y += (c.pos.y - this.pos.y) * k; this.pos.z += (c.pos.z - this.pos.z) * k;
    if (this.pos.distanceTo(tmpV.set(c.pos.x, c.pos.y, c.pos.z)) > 3) { this.pos.set(c.pos.x, c.pos.y, c.pos.z); this.initFeet = false; }
    this.vel.subVectors(this.pos, this.prevPos).divideScalar(Math.max(dt, 1e-4));
    const prevVS = tmpV2.copy(this.velS);
    this.velS.lerp(this.vel, 1 - Math.exp(-8 * dt));
    const accel = tmpV2.subVectors(this.velS, prevVS).divideScalar(Math.max(dt, 1e-4));
    const dh = angleDiff(this.heading, c.heading);
    this.heading += dh * (1 - Math.exp(-10 * dt));
    this.turnRate = damp(this.turnRate, dh / Math.max(dt, 1e-3) * 0.1, 6, dt);
    const speed = Math.hypot(this.velS.x, this.velS.z);
    const fwd = Math.sin(this.heading) * accel.x + Math.cos(this.heading) * accel.z;
    // ---- activity weights
    let act = c.alive ? c.activity : 'dead';
    if (act === 'carry' || act === 'run') act = 'walk';
    for (const a of ACTS) this.w[a] = damp(this.w[a], a === act ? 1 : 0, a === 'dead' ? 1.5 : 5, dt);
    if (c.hurtT > 0.55 && this.hurtT <= 0) this.hurtT = 0.6;
    this.hurtT = Math.max(0, this.hurtT - dt);
    if (!c.alive) this.deadT += dt;
    // ---- LOD
    const camD = ctx.camPos.distanceTo(this.pos);
    const preset = ctx.preset;
    this.lod = camD < preset.ikRange ? 0 : 1;
    this.root.visible = camD < preset.viewDist + 10 || ctx.mode === 'manage';
    if (!this.root.visible) return;
    if (!this.initFeet) this.resetFeet();
    // ---- legs
    const W = this.w;
    const crouch = W.regen * 0.24 + W.drink * 0.12 + W.feed * 0.08 + W.gather * 0.06 + W.dead * 0.3 + W.build * 0.05;
    const rearUp = W.fight * 0.25 + W.dig * 0.06 + W.interpret * 0.05;
    const gaitScale = (this.c.lostLeg >= 0 ? 1.25 : 1) * (W.climb > 0.3 ? 0.8 : 1);
    const swingDur = clamp(0.3 - speed * 0.035, 0.13, 0.3) / this.g.gaitPhase;
    let anySwing = [false, false];
    for (const l of this.legs) if (l.swinging) anySwing[l.group] = true;
    const field = this.ctx.field;
    for (let i = 0; i < this.legs.length; i++) {
      const l = this.legs[i];
      const lost = this.c.lostLeg === i;
      l.hip.visible = !lost || W.dead > 0.5;
      if (lost) continue;
      // fold under the body when regenerating / dead
      const fold = Math.max(W.regen, W.dead);
      this.restWorld(l, tmpV, 0.22);
      if (fold > 0.01) { tmpV.x += (this.pos.x - tmpV.x) * fold * 0.45; tmpV.z += (this.pos.z - tmpV.z) * fold * 0.45; }
      let gy;
      if (this.lod === 0) gy = field.groundBelow(tmpV.x, this.pos.y + 1.0, tmpV.z, 2.4);
      if (gy === undefined || isNaN(gy)) gy = this.pos.y;
      tmpV.y = gy;
      if (!l.swinging) {
        const d = Math.hypot(l.foot.x - tmpV.x, l.foot.z - tmpV.z) + Math.abs(l.foot.y - tmpV.y) * 0.5;
        const other = anySwing[1 - l.group];
        const th = l.thresh * s * gaitScale * (speed < 0.2 ? 0.55 : 1);
        if (d > th && !other && (d > th * 2.2 || !this.neighbourSwinging(i))) {
          l.swinging = true; l.swing = 0; l.dur = swingDur * (0.9 + Math.random() * 0.2);
          l.from.copy(l.foot); l.lift = (0.1 + speed * 0.025 + W.climb * 0.12) * s;
          anySwing[l.group] = true;
        } else if (d > th * 3.5) { l.foot.copy(tmpV); } // teleport safety
      }
      if (l.swinging) {
        l.swing += dt / l.dur;
        l.to.copy(tmpV);
        const t = clamp(l.swing, 0, 1), e = t * t * (3 - 2 * t);
        l.foot.lerpVectors(l.from, l.to, e);
        l.foot.y += Math.sin(Math.PI * t) * l.lift;
        if (l.swing >= 1) { l.swinging = false; l.foot.copy(l.to); if (this.lod === 0 && speed > 0.3 && ctx.onFootstep && Math.random() < 0.5) ctx.onFootstep(this, l); }
      }
    }
    // ---- body placement from planted feet
    let fy = 0, by = 0, ly = 0, ry = 0, nf = 0, nb = 0, nl = 0, nr = 0, avg = 0, n = 0;
    for (let i = 0; i < this.legs.length; i++) {
      if (this.c.lostLeg === i) continue;
      const l = this.legs[i]; const y = l.foot.y;
      avg += y; n++;
      if (l.pair === 0) { fy += y; nf++; } if (l.pair === 2) { by += y; nb++; }
      if (l.side > 0) { ly += y; nl++; } else { ry += y; nr++; }
    }
    avg /= n || 1; fy /= nf || 1; by /= nb || 1; ly /= nl || 1; ry /= nr || 1;
    const breathe = Math.sin(this.t * (1.4 + (1 - c.needs.charge) * 0.8)) * 0.012;
    const bob = speed > 0.2 ? Math.sin(this.t * 14 * this.g.gaitPhase) * 0.012 * Math.min(1, speed / 2) : 0;
    const targetY = (avg * 0.7 + this.pos.y * 0.3) + (0.44 - crouch * 0.85 + rearUp * 0.4) * s + breathe + bob;
    this.bodyY = damp(this.bodyY, targetY, 12, dt);
    const tp = clamp(Math.atan2(fy - by, 1.3 * s), -0.7, 0.7) - rearUp - W.feed * 0.3 - W.gather * 0.25 - W.drink * 0.18 + W.dead * 0.12;
    const tr = clamp(Math.atan2(ly - ry, 1.2 * s), -0.5, 0.5) + W.dead * 0.35;
    // anticipation / weight shift: lean against acceleration, bank into turns
    this.lean = damp(this.lean, clamp(-fwd * 0.03, -0.18, 0.18), 6, dt);
    this.bank = damp(this.bank, clamp(-this.turnRate * 0.25, -0.2, 0.2), 5, dt);
    this.pitch = damp(this.pitch, tp + this.lean - (this.hurtT > 0 ? Math.sin(this.hurtT * 10) * 0.12 : 0), 9, dt);
    this.roll = damp(this.roll, tr + this.bank * Math.min(1, speed), 9, dt);
    this.root.position.set(this.pos.x, 0, this.pos.z);
    this.root.rotation.set(0, this.heading, 0);
    this.body.position.set(0, (this.bodyY) / s, 0);
    this.body.rotation.set(-this.pitch, 0, -this.roll, 'YXZ');
    // body sits in root which is scaled by s: convert y into scaled space
    this.root.scale.setScalar(s);
    this.body.position.y = this.bodyY / s;
    this.root.position.y = 0;
    this.root.updateMatrixWorld(true);
    // ---- activity limb overrides (front rasps)
    this.animateFrontLimbs(dt, ctx);
    // ---- IK solve
    for (let i = 0; i < this.legs.length; i++) {
      if (this.c.lostLeg === i) continue;
      const l = this.legs[i];
      tmpV.copy(l.foot);
      if (l.overrideW > 0.001 && l.override) tmpV.lerp(l.override, l.overrideW);
      if (W.dead > 0.01) { // death curl: legs draw inward and up
        this.body.localToWorld(tmpV2.set(l.side * 0.25, -0.05 + Math.sin(this.t * 0.7 + i) * 0.01, l.rest.z * 0.4));
        tmpV.lerp(tmpV2, Math.min(1, W.dead * 0.9));
      }
      this.solveLeg(l, tmpV);
    }
    // ---- secondary motion & organs
    this.animateOrgans(dt, ctx, speed, accel);
  }
  neighbourSwinging(i) {
    const l = this.legs[i];
    for (const o of this.legs) if (o !== l && o.swinging && (o.side === l.side && Math.abs(o.pair - l.pair) === 1)) return true;
    return false;
  }

  solveLeg(l, worldTarget) {
    // target into hip-local space
    l.hip.updateMatrixWorld(true);
    tmpM.copy(l.hip.matrixWorld).invert();
    const t = tmpV2.copy(worldTarget).applyMatrix4(tmpM);
    const yaw = Math.atan2(-t.z, t.x);
    l.coxa.rotation.set(0, yaw, -0.25);
    const r = Math.hypot(t.x, t.z);
    // account for the coxa's downward tilt
    const cx = Math.cos(-0.25) * l.lc, cy = Math.sin(-0.25) * l.lc;
    const d = r - cx, h = t.y - cy;
    const L1 = l.l1, L2 = l.l2;
    const D = clamp(Math.hypot(d, h), Math.abs(L1 - L2) + 0.01, L1 + L2 - 0.001);
    const base = Math.atan2(h, d);
    const a = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    const kneeA = Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    l.femurP.rotation.set(0, 0, base + a + 0.25);
    l.tibiaP.rotation.set(0, 0, -(Math.PI - kneeA));
  }

  animateFrontLimbs(dt, ctx) {
    const c = this.c, W = this.w;
    const ap = c.actPoint;
    const fl = this.legs[0], fr = this.legs[1];
    const workW = Math.max(W.dig, W.fight, W.build, W.gather, W.feed);
    for (const l of [fl, fr]) l.overrideW = damp(l.overrideW, workW > 0.2 && (ap || W.feed > 0.2 || W.gather > 0.2) ? 1 : 0, 8, dt);
    if (workW < 0.05) return;
    // the point being worked, or the ground just ahead
    const target = tmpV.set(0, 0, 0);
    if (ap) target.set(ap.x, ap.y, ap.z);
    else this.body.localToWorld(target.set(0, -0.5, 0.95));
    for (const l of [fl, fr]) if (!l.override) l.override = new THREE.Vector3();
    if (W.dig > 0.3 || W.fight > 0.3) {
      // strike cycle: anticipation (pull back & up), fast strike, recovery — alternating limbs
      const rate = W.fight > 0.3 ? 2.2 : 1.6 * this.g.gaitPhase;
      this.strike += dt * rate;
      for (const [l, off] of [[fl, 0], [fr, 0.5]]) {
        const ph = (this.strike + off) % 1;
        let reach;
        if (ph < 0.55) reach = -0.35 * Math.sin((ph / 0.55) * Math.PI * 0.5);     // draw back
        else if (ph < 0.68) reach = -0.35 + 1.35 * ((ph - 0.55) / 0.13);           // strike
        else reach = 1.0 - (ph - 0.68) / 0.32;                                      // recover
        this.body.localToWorld(tmpV2.set(l.side * 0.22, 0.35, 0.55));
        l.override.copy(tmpV2).lerp(target, clamp(0.25 + reach * 0.75, 0, 1));
        l.override.x += l.side * 0.08 * Math.cos(this.heading);
        if (ph >= 0.66 && (l.lastPh ?? 0) < 0.66 && ctx.onImpact && this.lod === 0) ctx.onImpact(this, l.override, W.fight > 0.3 ? 'fight' : 'dig');
        l.lastPh = ph;
      }
    } else {
      // kneading / scooping: slow alternating motions at the target
      const rate = W.build > 0.3 ? 2.6 : 3.2;
      for (const [l, off] of [[fl, 0], [fr, Math.PI]]) {
        const ph = this.t * rate + off;
        this.body.localToWorld(tmpV2.set(l.side * 0.2, -0.1, 0.7));
        const tgt = ap && W.build > 0.3 ? target : tmpV2;
        l.override.copy(tgt);
        l.override.y += 0.06 + Math.max(0, Math.sin(ph)) * 0.14;
        l.override.x += Math.cos(ph) * 0.05 * l.side;
      }
    }
  }

  animateOrgans(dt, ctx, speed, accel) {
    const c = this.c, W = this.w, g = this.g;
    const alive = c.alive ? 1 : Math.max(0, 1 - this.deadT / 6);
    // plates breathe in a travelling wave; clamp shut when regenerating or hurt
    const close = Math.max(W.regen, this.hurtT > 0 ? 1 : 0);
    for (let i = 0; i < this.plates.length; i++) {
      const p = this.plates[i];
      const wave = Math.sin(this.t * 1.6 - i * 0.7) * 0.06 * alive;
      p.rotation.x = -(wave * (1 - close) + 0.02) - (this.hurtT > 0 ? 0.25 : 0) + W.dead * 0.1 * i;
    }
    // lumen-sac: pendulum sway driven by body acceleration (secondary motion), swells when carrying/drinking
    const sk = 40, sd = 6;
    const ax = -(Math.cos(this.heading) * accel.x - Math.sin(this.heading) * accel.z) * 0.004;
    const az = -(Math.sin(this.heading) * accel.x + Math.cos(this.heading) * accel.z) * 0.004;
    this.swayV.x += (-sk * this.sway.x - sd * this.swayV.x + ax * 60) * dt;
    this.swayV.y += (-sk * this.sway.y - sd * this.swayV.y + az * 60) * dt;
    this.sway.x += this.swayV.x * dt; this.sway.y += this.swayV.y * dt;
    this.sway.x = clamp(this.sway.x, -0.5, 0.5); this.sway.y = clamp(this.sway.y, -0.5, 0.5);
    this.sacPivot.rotation.set(this.sway.y * 0.6 + W.regen * 0.15 - 0.05 + W.dead * 0.2, 0, this.sway.x * 0.6);
    const load = c.carrying.length;
    const swell = 1 + load * 0.07 + W.drink * 0.15 + Math.sin(this.t * 2) * 0.02 * alive + (c.needs.saturation - 0.5) * 0.12;
    this.sac.scale.copy(this.sacBase).multiplyScalar(swell);
    // the organ's glow is the creature's metabolic state made visible
    const pulseRate = 1.2 + (W.commune + W.interpret) * 3 + W.regen * 0.5;
    const pulse = 0.75 + 0.25 * Math.sin(this.t * pulseRate * 2);
    const charge = 0.25 + c.needs.charge * 0.75;
    const sat = 0.35 + c.needs.saturation * 0.65;
    const chorusTint = c.inChorus ? 1 : 0.45;
    this.matGlow.color.copy(this.glowColor).multiplyScalar((0.6 + 2.2 * charge * pulse + this.highlight) * alive);
    this.matSac.emissive.copy(this.glowColor).multiplyScalar((0.25 + 0.6 * sat) * alive * (0.7 + 0.3 * pulse));
    this.matSac.opacity = 0.28 + 0.24 * sat;
    this.organ.scale.setScalar(0.85 + c.needs.charge * 0.35 + (W.feed > 0.3 ? Math.sin(this.t * 9) * 0.06 : 0));
    this.matPit.color.copy(this.glowColor).multiplyScalar(1.2 * alive * chorusTint + 0.2);
    // integrity: a damaged shell dulls
    const integ = c.needs.integrity;
    this.matShell.color.copy(this.shellColor).multiplyScalar((0.55 + integ * 0.45) * (0.5 + alive * 0.5));
    this.matShell.clearcoat = 0.25 + integ * 0.5;
    // cargo
    for (let i = 0; i < this.cargo.length; i++) {
      const m = this.cargo[i];
      const type = c.carrying[i];
      m.visible = !!type;
      if (type && m.material !== cargoMat(type)) m.material = cargoMat(type);
      if (type) m.rotation.y = this.t * 0.6 + i;
    }
    // communication veil: flares and pulses during communion/interpretation, folds when idle
    const flare = clamp(W.commune * 1.0 + W.interpret * 0.8 + W.fight * 0.6 + (this.hurtT > 0 ? 0.6 : 0) + (c.emote === 'commune' ? 0.5 : 0), 0, 1.2);
    this.veil.scale.set(0.35 + flare * 0.85, 0.3 + flare * 0.9, 1);
    this.veil.rotation.x = -0.9 + flare * 0.65;
    const vpulse = 0.5 + 0.5 * Math.sin(this.t * 6);
    this.matVeil.emissive.copy(this.glowColor).multiplyScalar((0.3 + flare * (1.2 + vpulse)) * alive * chorusTint);
    this.matVeil.opacity = 0.15 + flare * 0.3;
    // sensory stalks: each tracks its own target with lag and nervous saccades
    let look = null;
    if (c.actPoint) look = tmpV.set(c.actPoint.x, c.actPoint.y, c.actPoint.z);
    else if (c.lookPoint) look = tmpV.set(c.lookPoint.x, c.lookPoint.y + 0.4, c.lookPoint.z);
    else if (this.signalLook > 0 && ctx.signalPos) look = tmpV.copy(ctx.signalPos);
    this.signalLook = Math.max(0, this.signalLook - dt);
    this.head.updateMatrixWorld(true);
    const droop = W.regen * 0.9 + W.dead * 1.2 + (1 - integ) * 0.2;
    for (let i = 0; i < this.stalks.length; i++) {
      const st = this.stalks[i];
      let ty = st.a * 0.4, tp = 0.9 + Math.sin(this.t * 0.7 + st.noise) * 0.15;
      if (look) {
        tmpM.copy(this.head.matrixWorld).invert();
        const lp = tmpV2.copy(look).applyMatrix4(tmpM).sub(st.base.position);
        ty = Math.atan2(-lp.z, lp.x) - Math.PI / 2 + (Math.PI / 2); // yaw around Y from +X
        ty = Math.atan2(lp.x, lp.z) * 0.8 + st.a * 0.25;
        tp = Math.atan2(lp.y, Math.hypot(lp.x, lp.z)) + 1.2;
      }
      // saccades
      if (Math.random() < dt * (0.6 + g.nervous * 2)) st.noise = Math.random() * 10;
      const twitch = Math.sin(this.t * 3 + st.noise) * 0.12 * (0.3 + g.nervous);
      st.yaw = damp(st.yaw, ty + twitch, 6 + g.nervous * 6, dt);
      st.pitch = damp(st.pitch, clamp(tp - droop, -0.4, 1.8) + (W.interpret > 0.3 ? 0.3 + Math.sin(this.t * 13 + i) * 0.05 : 0), 7, dt);
      // stalk base points along +X; rotate to point forward/up
      st.base.rotation.set(0, -Math.PI / 2 + st.yaw, st.pitch, 'YXZ');
      st.base.rotation.set(0, st.yaw - Math.PI / 2, 0, 'YXZ');
      st.base.rotateZ(st.pitch);
      st.mid.rotation.set(0, 0, -0.45 - droop * 0.4 + Math.sin(this.t * 1.7 + i) * 0.1);
    }
    this.head.rotation.set(W.feed * 0.35 + W.gather * 0.3 + W.drink * 0.4 - W.fight * 0.2, clamp(this.turnRate * 0.2, -0.3, 0.3), 0);
  }

  notifySignal() { this.signalLook = 2.5 + Math.random(); }
  dispose() {
    this.root.traverse((o) => { if (o.isMesh && o.geometry !== cargoGeo) o.geometry.dispose(); });
    for (const m of [this.matShell, this.matLeg, this.matGlow, this.matSac, this.matVeil, this.matPit]) m.dispose();
  }
}
