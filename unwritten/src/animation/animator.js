// Animator: turns controller state into a final Pose every frame.
//   1. cross-fades motion layers (ground / air / dodge / climb / interact / attack)
//   2. adds physically motivated secondary motion (turn lean, acceleration lean,
//      landing spring, jump anticipation, look-at)
//   3. plants the feet on the collision ground (slopes, stairs)
//   4. feeds the Contour Anatomy energy uniforms so the body responds to the motion

import * as THREE from 'three';
import { Pose, O, A, L, blendPoses } from './pose.js';
import { Rig } from './rig.js';
import { Motions, gaitTiming, ATTACK_DEFS } from './motions.js';
import { REGION } from '../character/anatomy.js';
import { damp, clamp, clamp01, smoothstep, lerp, angleDiff } from '../core/math.js';

const LAYERS = ['ground', 'air', 'dodge', 'climb', 'interact', 'attack', 'cling'];
const _v = new THREE.Vector3();

export class Animator {
  constructor(character) {
    this.character = character;
    this.rig = new Rig(character);
    this.motions = new Motions(character.def.metrics);
    this.poses = LAYERS.map(() => new Pose());
    this.weights = LAYERS.map((_, i) => (i === 0 ? 1 : 0));
    this.final = new Pose();
    this.phase = 0; this.time = 0; this.tK = 1;
    this.speedScale = 1;                       // lab: animation speed
    this.lean = 0; this.pitchLean = 0;
    this.spring = { x: 0, v: 0 };              // landing compression (pelvis height offset)
    this.footAdj = [0, 0]; this.footPitchAdj = [0, 0]; this.pelvisAdj = 0; this.pelvisV = 0;
    this.swing = [false, false]; this.liftG = [0, 0]; this.lastG = [0, 0]; this.footY = [0, 0]; this.footOn = [false, false]; this.landG = [0, 0]; this.swingN = [0, 0];   // per foot: in the air, the ground it left
    this.trail = new THREE.Vector3(); this.trailV = new THREE.Vector3(); this.tip = new THREE.Vector3(); this.tipV = new THREE.Vector3();
    this.lookYaw = 0; this.lookPitch = 0;
    this.wind = null;                          // { x, z, k }: a world direction the wind blows toward and how hard (set by the world)
    this.brF = 0; this.brR = 0; this.brK = 0;  // bracing into it, eased
    this.shield = 0;                           // a forearm up across the eyes against blown grit, eased
    this.shHold = 0; this.shakeT = -1;         // how long the arm has been up; the shake-off after (seconds in, -1 none)
    this.shed = 0; this.shedHand = 0;          // a count of grit shed (each stroke and the flick), and from which hand
    this.lastAttackKey = -1;
    this.guardAmt = 0; this.fightT = 0; this.guardPose = new Pose(); this.atkFrom = new Pose(); this.atkLast = new Pose(); this.atkK = 0; this.atkSeq = -1; this.lift = [0, 0];
    this.hold = [{ on: false, x: 0, z: 0, ox: 0, oz: 0 }, { on: false, x: 0, z: 0, ox: 0, oz: 0 }];   // his feet, in a blow: where each was set down
    this.handWorld = [new THREE.Vector3(), new THREE.Vector3()];
  }

  /** The stance: up while he is fighting, down again a few seconds after. Moving, only the arms and the trunk keep it. */
  _guard(dt, c, speed, w) {
    if (c.state === 'attack' || c.lockTarget || c.hurtT > 0) this.fightT = 2.6; else if (c.threat && this.fightT < 1) this.fightT = 1; else this.fightT = Math.max(0, this.fightT - dt);
    const calm = c.crouching || c.aim > 0.05 || (c.gesture && c.gesture.w > 0.05) || c.posing || c.state === 'wave' || c.state === 'interact' ? 0 : 1;
    this.guardAmt = damp(this.guardAmt, this.fightT > 0 ? calm : 0, this.fightT > 0 ? 14 : 3.2, dt); if (this.guardAmt < 0.004 || w <= 0) return;
    const g = this.motions.guard(this.guardPose, this.time).v, v = this.poses[0].v, still = this.guardAmt * (1 - smoothstep(0.25, 1.3, speed)), go = this.guardAmt * 0.72 * (1 - smoothstep(4.4, 6.4, speed));
    for (let k = 0; k < O.SIZE; k++) { const legs = k >= O.legL || k < O.spine, u = legs ? still : Math.max(still, k < O.armL ? go * 0.5 : go); v[k] += (g[k] - v[k]) * u; }
    v[O.pelvis + 1] -= 0.035 * (go > still ? go - still : 0);
  }
  /**
   * Struck: his body goes the way the stroke sent him. The shove the foe gave him says which
   * way; the trunk is thrown along it at once and the head and arms are left behind, then whip after it; then he gathers.
   * A stroke he turns goes through him the same way, much smaller, and into the ground.
   */
  _recoil(dt, c, v) {
    const R = this.rec || (this.rec = { n: c.hurtSeq || 0, wait: 0, px: c.pos.x, pz: c.pos.z, turned: c.turned || 0, f: 0, s: 0, vf: 0, vs: 0, hf: 0, hs: 0, vhf: 0, vhs: 0, d: 0, vd: 0 }), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
    if ((c.hurtSeq || 0) !== R.n) { R.n = c.hurtSeq; R.wait = 5; }
    if (R.wait > 0 && dt > 0.004) {   // the foe moves him bodily, a frame or so later: what his own legs do not account for is the shove
      const dx = (c.pos.x - R.px) / dt - c.vel.x, dz = (c.pos.z - R.pz) / dt - c.vel.z, l = Math.hypot(dx, dz), told = l > 1.2 && l < 40;
      if (told || --R.wait === 0) { R.wait = 0; const ux = told ? dx / l : -sy, uz = told ? dz / l : -cy, a = c.hurtHard ? 1 : 0.55; R.vf = (ux * sy + uz * cy) * 16 * a; R.vs = (ux * cy - uz * sy) * 16 * a; R.vd = -2.2 * a; }
    }
    if ((c.turned || 0) !== R.turned) { R.turned = c.turned || 0; R.vf = -2.6; R.vd = -1.5; }
    R.px = c.pos.x; R.pz = c.pos.z;
    const h = Math.min(dt, 1 / 40); // two springs: the trunk, and the head and arms chasing it
    R.vf += (-230 * R.f - 17 * R.vf) * h; R.f += R.vf * h; R.vs += (-230 * R.s - 17 * R.vs) * h; R.s += R.vs * h; R.vd += (-190 * R.d - 19 * R.vd) * h; R.d += R.vd * h;
    R.vhf += (260 * (R.f - R.hf) - 15 * R.vhf) * h; R.hf += R.vhf * h; R.vhs += (260 * (R.s - R.hs) - 15 * R.vhs) * h; R.hs += R.vhs * h;
    if (Math.abs(R.f) + Math.abs(R.s) + Math.abs(R.d) + Math.abs(R.hf) + Math.abs(R.hs) < 1e-3) return;
    const f = R.f, s = R.s, lf = R.hf - R.f, ls = R.hs - R.s;
    v[O.pelvis] += 0.16 * s; v[O.pelvis + 1] += clamp(R.d, -0.12, 0.03); v[O.pelvis + 2] += 0.18 * f;
    v[O.pelvisRot] += 0.32 * f; v[O.pelvisRot + 2] -= 0.30 * s; v[O.spine] += 0.95 * f; v[O.spine + 1] += 0.55 * s; v[O.spine + 2] -= 0.80 * s;
    v[O.head] += 1.5 * lf; v[O.head + 2] -= 1.3 * ls;
    for (const a of [O.armL, O.armR]) { v[a + A.hand] += 0.55 * ls; v[a + A.hand + 1] += 0.35 * (Math.abs(f) + Math.abs(s)); v[a + A.hand + 2] += 0.75 * lf; }
  }
  /** A blow: out of whatever pose the last one had got to, and with the feet kept where they are set down. */
  _strike(dt, c, w) {
    const P = this.poses[5], v = P.v, air = c.attackIndex === 4 && !c.plungeLanded;
    if (c.attackSeq !== this.atkSeq) { this.atkSeq = c.attackSeq; this.atkK = w > 0.35 && c.state === 'attack' ? 1 : 0; if (this.atkK) this.atkFrom.copy(this.atkLast); }
    this.motions.attack(P, { index: c.attackIndex, t: c.stateT, time: this.time, tremble: c.charging ? c.heavyCharge : 0, variant: c.attackIndex === 0 && (c.dash || c.riposte) ? 'rise' : null, air }, this.lift);
    if (this.atkK > 0) { const k = this.atkK * this.atkK * (3 - 2 * this.atkK), f = this.atkFrom.v; for (let i = 0; i < O.SIZE; i++) v[i] += (f[i] - v[i]) * k; this.atkK = Math.max(0, this.atkK - dt / 0.10); }
    this.atkLast.copy(P);
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
    for (let i = 0; i < 2; i++) {
      const h = this.hold[i], o = (i ? O.legR : O.legL) + L.foot, x = v[o], z = v[o + 2];
      if (this.lift[i] < 0.02 && !air && c.state === 'attack') {
        if (!h.on) { h.on = true; h.x = c.pos.x + (x + h.ox) * cy + (z + h.oz) * sy; h.z = c.pos.z - (x + h.ox) * sy + (z + h.oz) * cy; }
        const dx = h.x - c.pos.x, dz = h.z - c.pos.z; let ox = dx * cy - dz * sy - x, oz = dx * sy + dz * cy - z; const d = Math.hypot(ox, oz), far = 0.30;
        if (d > far) { ox *= far / d; oz *= far / d; h.x = c.pos.x + (x + ox) * cy + (z + oz) * sy; h.z = c.pos.z - (x + ox) * sy + (z + oz) * cy; }   // it drags
        h.ox = ox; h.oz = oz;
      } else { h.on = false; const k = Math.exp(-16 * dt); h.ox *= k; h.oz *= k; }
      v[o] += h.ox; v[o + 2] += h.oz;
    }
  }

  /** Going one way and facing another: the feet swing along the way he goes, the hips turn half to it, the trunk stays where he aims. */
  _sidle(v, w, go) {
    const S = this.str, k = S.w * w * go; if (k < 0.01) return;
    const D = S.a * k, h = clamp(D * 0.5, -0.55, 0.55), sD = Math.sin(D), cD = Math.cos(D), sh = Math.sin(h), ch = Math.cos(h);
    for (const l of [O.legL, O.legR]) { const x = v[l + L.foot], z = v[l + L.foot + 2]; v[l + L.foot] = x * ch + z * sD; v[l + L.foot + 2] = -x * sh + z * cD; v[l + L.yaw] += h + (D - h) * 0.3; }
    v[O.pelvisRot + 1] += h; v[O.spine + 1] -= h * 0.92; v[O.pelvis + 1] -= 0.012 * Math.abs(sD) * k;
  }

  /** Throwing the plumb, a hand out for it as it comes, and it coming into the hand (gameplay/plumb.js): laid over whatever he is doing. */
  _plumb(c, v, M) {
    const o = O.armR, r = M.armLen, to = (x, y, z, px, py, pz, curl, k) => { const T = [x, y, z], P = [px, py, pz]; for (let i = 0; i < 3; i++) { v[o + A.hand + i] += (T[i] - v[o + A.hand + i]) * k; v[o + A.pole + i] += (P[i] - v[o + A.pole + i]) * k; v[o + A.wrist + i] *= 1 - k; } v[o + A.curl] += (curl - v[o + A.curl]) * k; v[o + A.lock] *= 1 - k; };
    if (c.toss >= 0) {
      // back over the shoulder, then the whole of him goes after the hand: hips, trunk, shoulder, arm
      const t = c.toss, wind = smoothstep(0, 0.12, t) * (1 - smoothstep(0.13, 0.19, t)), go = smoothstep(0.13, 0.2, t) * (1 - smoothstep(0.26, 0.44, t)), k = smoothstep(0, 0.07, t) * (1 - smoothstep(0.32, 0.44, t));
      to(lerp(-0.2, 0.16, go), lerp(0.24, lerp(0.16, -0.1, smoothstep(0.18, 0.3, t)), go), lerp(-0.34, r * 0.94, go), -1, lerp(0.5, -0.4, go), -0.6, lerp(0.9, 0.12, go), k);
      v[O.pelvisRot + 1] += -0.3 * wind + 0.24 * go; v[O.spine + 1] += -0.62 * wind + 0.5 * go; v[O.spine] += -0.16 * wind + 0.24 * go; v[O.head + 1] += 0.55 * wind - 0.4 * go; v[O.pelvis + 2] += -0.05 * wind + 0.09 * go; v[O.clav + 1] += 0.22 * wind + 0.1 * go;
      v[O.armL + A.hand + 1] += 0.2 * wind; v[O.armL + A.hand + 2] += 0.4 * wind - 0.2 * go;
    } else if (c.call > 0.01 || c.caught > 0.01) {
      const k = Math.max(c.call, c.caught), h = c.caught; to(-0.1 - 0.06 * h, -0.08 - 0.1 * h, r * (0.86 - 0.5 * h), -1, -0.7, -0.2, h > 0.15 ? 0.95 : 0.04, k);
      v[O.spine + 1] += (0.2 - 0.42 * h) * k; v[O.spine] -= 0.1 * h; v[O.head + 1] -= 0.14 * k; v[O.clav + 1] += 0.08 * k;
    }
  }

  /** Call after the character is rebuilt (proportions / density changed). */
  rebind() { this.rig.bind(this.character); this.motions.setMetrics(this.character.def.metrics); }

  update(dt, c, world) {
    dt *= this.speedScale;
    this.time += dt;
    const ch = this.character, M = ch.def.metrics;
    const mot = this.motions;

    // ---- layer weights
    const target = c.state === 'air' || c.state === 'held' ? 1 : c.state === 'dodge' ? 2 : c.state === 'climb' ? 3 : c.state === 'interact' ? 4 : c.state === 'attack' ? 5 : c.state === 'cling' ? 6 : 0;
    const rate = target === 5 ? 26 : target === 3 ? 20 : target === 6 ? 15 : target === 1 ? 13 : target === 2 ? 22 : target === 0 ? (this.weights[1] > 0.3 ? 20 : 11) : 10;
    let sum = 0;
    for (let i = 0; i < LAYERS.length; i++) {
      this.weights[i] = damp(this.weights[i], i === target ? 1 : 0, rate, dt);
      if (this.weights[i] < 0.002) this.weights[i] = 0;
      sum += this.weights[i];
    }
    for (let i = 0; i < LAYERS.length; i++) this.weights[i] /= sum;
    const W = this.weights;

    // ---- gait phase follows real ground speed so feet do not slide
    const speed = c.speed;
    // on a stair, the stride is stretched or shortened a little so each footfall comes down in the middle of a
    // tread rather than on its nosing (the controller knows where the treads' edges are and how far apart)
    let tk = 1;
    const E = c.edge;
    if (E && E.on && !E.last && E.r > 0.3 && E.r < 1.7 && target === 0 && speed > 0.8) {
      const al = (c.vel.x * E.dx + c.vel.z * E.dz) / speed, gt = gaitTiming(speed);
      const dph = 0.5 - (this.phase % 0.5), tf = dph * gt.T * this.tK;
      if (al > 0.7 && tf > 0.05) {
        const Af = speed * gt.duty * gt.T * this.tK * (0.42 - 0.06 * smoothstep(2.3, 4.0, speed));
        let err = (c.pos.x - E.x) * E.dx + (c.pos.z - E.z) * E.dz + speed * al * tf + (Af + 0.05) * al - E.r * (E.dg < 0 ? 0.62 : 0.5);   // going down, well past the nosing
        err -= Math.round(err / E.r) * E.r;
        tk = clamp(this.tK * Math.max(0.03, tf - err / (speed * al)) / tf, 0.76, 1.36);
      } else tk = this.tK;
    }
    this.tK = damp(this.tK, tk, 5, dt);
    // aiming, he goes any way without turning from it: which way, from where he faces (backwards, the stride runs back)
    { const S = this.str || (this.str = { w: 0, a: 0, back: false }), on = c.squared && target === 0 && speed > 0.25;
      S.w = damp(S.w, c.squared && target === 0 ? 1 : 0, 10, dt);
      if (on) { let a = angleDiff(c.yaw, Math.atan2(c.vel.x, c.vel.z)); if (Math.abs(a) > (S.back ? 1.45 : 1.85)) { S.back = true; a -= Math.sign(a) * Math.PI; } else S.back = false; S.a = damp(S.a, a, 12, dt); } }
    if (speed > 0.05) this.phase = (this.phase + (this.str.back && this.str.w > 0.5 ? -1 : 1) * dt / (gaitTiming(speed).T * this.tK) + 1) % 1;

    // ---- evaluate active layers
    if (W[0] > 0) mot.ground(this.poses[0], { time: this.time, speed, phase: this.phase, tK: this.tK, crouch: c.crouchAmt, model: c.poseAmt || 0 });
    if (W[1] > 0) mot.air(this.poses[1], { vy: c.vel.y, airTime: c.airTime });
    if (W[2] > 0) mot.dodge(this.poses[2], { t: c.stateT });
    if (W[3] > 0) mot.climb(this.poses[3], { t: c.stateT, ledgeY: c.climb.ledgeYLocal, hands: c.climb.handsLocal });
    if (W[4] > 0) mot.interact(this.poses[4], { t: c.stateT, time: this.time, target: c.interactLocal });
    this._guard(dt, c, speed, W[0]);
    if (W[5] > 0) this._strike(dt, c, W[5]);
    if (W[6] > 0 && c.wall) mot.cling(this.poses[6], { at: c.wall.local, flat: c.state === 'cling' ? (this.clungFlat = c.wall.flat) : !!this.clungFlat, time: this.time, shake: c.wall.H.shake, grip: c.wall.grip });
    const f = blendPoses(this.final, this.poses, W), v = f.v;

    this._sidle(v, W[0], smoothstep(0.2, 0.8, speed));
    // ---- secondary motion
    const grounded = c.state !== 'air' && c.state !== 'climb' && c.state !== 'held' && c.state !== 'cling';
    this.lean = damp(this.lean, clamp(-c.turnRate * speed * 0.03, -0.32, 0.32), 7, dt);
    this.pitchLean = damp(this.pitchLean, clamp(c.accelFwd * 0.011, -0.16, 0.16), 6, dt);
    v[O.pelvisRot + 2] += this.lean * 0.55; v[O.spine + 2] += this.lean * 0.55; v[O.head + 2] -= this.lean * 0.6;
    v[O.pelvis] -= this.lean * 0.10;
    v[O.pelvisRot] += this.pitchLean * 0.6; v[O.spine] += this.pitchLean * 0.5; v[O.head] -= this.pitchLean * 0.6;

    // turning where he stands: the head and shoulders lead, the hips follow, and the feet step round one after
    // the other (a step for every 40 degrees or so) instead of the whole body spinning on its soles
    { const tr = c.turnRate, tw = grounded ? W[0] * (1 - smoothstep(0.4, 1.4, speed)) * smoothstep(1.2, 4.5, Math.abs(tr)) : 0;
      this.turnW = damp(this.turnW || 0, tw, tw > (this.turnW || 0) ? 14 : 6, dt);
      this.turnPh = ((this.turnPh || 0) + Math.abs(tr) * dt / 0.7) % 2;
      const k = this.turnW;
      if (k > 0.01) {
        const lead = clamp(tr * 0.045, -0.3, 0.3) * k;
        v[O.head + 1] += lead * 0.9; v[O.spine + 1] += lead * 0.6; v[O.pelvisRot + 1] -= lead * 0.35;
        for (let i = 0; i < 2; i++) {
          const l = i ? O.legR : O.legL, up = Math.max(0, Math.sin(Math.PI * (this.turnPh + i)));
          v[l + L.foot + 1] += 0.05 * up * k; v[l + L.pitch] += 0.25 * up * k;
          v[l + L.yaw] += Math.sign(tr) * 0.22 * up * k;       // the lifted foot turns ahead to where it comes down
        }
        v[O.pelvis + 1] -= 0.012 * k;
      }
    }

    // a strong wind: he leans into it, the head lowered and the eyes narrowed when it is in his face; less when
    // he is moving fast (the stride already carries him forward), none off the ground
    { const w = this.wind, on = grounded ? W[0] * (1 - 0.6 * smoothstep(3.5, 6.5, speed)) : 0;
      let wf = 0, wr = 0, wk = 0;
      if (w && w.k > 0.01 && on > 0) {
        const n = Math.hypot(w.x, w.z) || 1, sx = Math.sin(c.yaw), sz = Math.cos(c.yaw);
        wf = (w.x * sx + w.z * sz) / n; wr = (w.x * -sz + w.z * sx) / n; wk = w.k * on;
      }
      this.brK = damp(this.brK, wk, wk > this.brK ? 2.2 : 1.2, dt);
      this.brF = damp(this.brF, wf, 3, dt); this.brR = damp(this.brR, wr, 3, dt);
      const k = this.brK;
      if (k > 0.002) {
        const into = Math.max(0, -this.brF) * k, buff = Math.sin(this.time * 13.1) * Math.sin(this.time * 4.3 + 1) * 0.012 * k;
        v[O.pelvisRot] -= this.brF * k * 0.08; v[O.spine] -= this.brF * k * 0.10 - buff; v[O.head] += into * 0.10;
        v[O.pelvisRot + 2] -= this.brR * k * 0.05; v[O.spine + 2] -= this.brR * k * 0.07 + buff * 0.6; v[O.head + 2] += this.brR * k * 0.05;
        for (const a of [O.armL, O.armR]) v[a + A.hand] *= 1 - 0.08 * k;   // the arms drawn in a little
        this.brSquint = into;
      } else this.brSquint = 0;
      // and when the wind in his face is carrying grit (w.grit) he puts his left forearm up across his eyes and
      // turns his face a little from it, standing or going slowly; the arm comes down as the gust drops
      const intoRaw = Math.max(0, -this.brF) * this.brK, gr = w && w.grit ? w.grit : 0;
      const wantS = gr > 0 && !(c.aim > 0.05) && !(c.gesture && c.gesture.w > 0.05) ? smoothstep(0.25, 0.55, intoRaw) * gr * (1 - smoothstep(1.8, 3.2, speed)) * on : 0;
      this.shield = damp(this.shield, wantS, wantS > this.shield ? 4 : 2.2, dt);
      if (this.shield > 0.002) {
        const k = this.shield * this.shield * (3 - 2 * this.shield), o = O.armL, sx = M.shoulderX;
        const hy = (M.headY - M.shoulderY) + 0.03, tr = Math.sin(this.time * 9.7) * 0.004 * k;   // (a little tremor, holding it there)
        const T = [-(sx + 0.1), hy + 0.05 + tr, 0.17], P = [1, -0.25, 0.35];
        for (let i = 0; i < 3; i++) { v[o + A.hand + i] += (T[i] - v[o + A.hand + i]) * k; v[o + A.pole + i] += (P[i] - v[o + A.pole + i]) * k; v[o + A.wrist + i] *= 1 - k; }
        v[o + A.curl] += (0.45 - v[o + A.curl]) * k; v[o + A.lock] *= 1 - k;
        v[O.clav] += 0.04 * k;                                   // the shoulder comes up with it
        v[O.head] += 0.12 * k; v[O.head + 1] -= 0.22 * k * (this.brR >= 0 ? 1 : -1);   // face down and turned away
      }
      // when the gust has gone by, if the arm was up a while, he shakes the grit off: the right hand brushes down
      // the left forearm twice, then a flick of that arm and a shake of the head (cut short by anything else)
      if (this.shield > 0.5) this.shHold += dt;
      else if (this.shield < 0.15) {
        if (this.shHold > 0.7 && this.shakeT < 0 && speed < 1.8 && on > 0.5) { this.shakeT = 0; this.shStroke = 0; }
        this.shHold = 0;
      }
      if (this.shakeT >= 0) {
        const busy = c.aim > 0.05 || (c.gesture && c.gesture.w > 0.05) || speed > 3.2 || on < 0.3 || wantS > 0.3;
        this.shakeT = busy ? -1 : this.shakeT + dt;
        if (this.shakeT > 1.35) this.shakeT = -1;
      }
      if (this.shakeT >= 0) {
        const t = this.shakeT, sx = M.shoulderX, slow = 1 - smoothstep(1.2, 3.2, speed);
        const sm = (x) => x * x * (3 - 2 * x);
        const wB = sm(clamp01(t / 0.16)) * (1 - sm(clamp01((t - 0.62) / 0.2))) * slow;   // brushing
        const wF = sm(clamp01((t - 0.62) / 0.12)) * (1 - sm(clamp01((t - 1.0) / 0.3))) * slow;   // the flick and shake
        const lerpArm = (o, T, P, curl, w) => {
          for (let i = 0; i < 3; i++) { v[o + A.hand + i] += (T[i] - v[o + A.hand + i]) * w; v[o + A.pole + i] += (P[i] - v[o + A.pole + i]) * w; v[o + A.wrist + i] *= 1 - w; }
          v[o + A.curl] += (curl - v[o + A.curl]) * w; v[o + A.lock] *= 1 - w;
        };
        if (wB > 0.002) {
          // the left forearm held across in front, low; the right hand runs from its elbow to its wrist and back
          lerpArm(O.armL, [-(sx + 0.04), -0.30, 0.29], [1, -0.6, -0.2], 0.3, wB);
          const u = 0.5 - 0.5 * Math.cos(Math.min(t - 0.05, 0.56) / 0.28 * Math.PI * 2);   // 0 at the elbow, 1 at the wrist
          const ex = sx - 0.03, ez = 0.1, wx = -0.04, wz = 0.29;   // chest space, centre between the shoulders
          lerpArm(O.armR, [ex + (wx - ex) * u + sx, -0.25, ez + (wz - ez) * u + 0.02], [-1, -0.6, -0.3], 0.15, wB);
          v[O.head] += 0.2 * wB; v[O.spine] += 0.04 * wB;    // looking down at it
          const st = t < 0.33 ? 0 : t < 0.61 ? 1 : 2;      // each stroke reaching the wrist sheds a little
          if (st > this.shStroke) { this.shStroke = st; this.shed++; this.shedHand = 1; }
        }
        if (wF > 0.002) {
          // the left arm dropped and shaken out at the side, the head shaken short and hard
          const ph = (t - 0.62) * 22, dec = Math.exp(-(t - 0.62) * 3.2);
          lerpArm(O.armL, [0.04, -M.armLen * 0.88 + Math.sin(ph) * 0.035 * dec, 0.06], [0, 0, -1], 0.1, wF);
          v[O.head + 1] += Math.sin((t - 0.62) * 19) * 0.55 * dec * wF; v[O.head] += 0.06 * wF;
          v[O.clav] += Math.sin(ph * 0.5) * 0.02 * dec * wF;
          if (this.shStroke < 3 && t > 0.7) { this.shStroke = 3; this.shed++; this.shedHand = 0; }
        }
      }
    }

    // landing spring (critically damped-ish), kicked by controller events
    for (const e of c.events) {
      if (e.type === 'land') {
        const k = clamp(e.impact / 14, 0, 1);
        this.spring.v -= 1.2 + 4.2 * k;
        ch.landingWave(0.35 + 0.9 * k);
      } else if (e.type === 'jump') {
        this.spring.v += 1.0;
        ch.surge(REGION.LEG_L, 0.6, 1.8);
      } else if (e.type === 'dodge') {
        ch.flash = Math.max(ch.flash, 0.35);
      } else if (e.type === 'attack') {
        ch.surge(ATTACK_DEFS[e.index].arm ? REGION.ARM_R : REGION.ARM_L, 1.3, 2.2);
      }
    }
    const sp = this.spring;
    const acc = -160 * sp.x - 20 * sp.v;
    sp.v += acc * dt; sp.x += sp.v * dt;
    sp.x = clamp(sp.x, -0.34, 0.08);
    const comp = Math.min(sp.x, 0) * (grounded ? 1 : 0.3), ext = Math.max(sp.x, 0);
    const an = c.anticip;
    v[O.pelvis + 1] += comp + ext - 0.16 * an;
    v[O.pelvisRot] += -comp * 1.0 + 0.20 * an;
    v[O.spine] += -comp * 0.9 + 0.16 * an;
    v[O.head] -= -comp * 0.8 + 0.2 * an;
    for (const a of [O.armL, O.armR]) {
      v[a + A.hand + 1] += -comp * 0.25 + 0.03 * an;
      v[a + A.hand + 2] += -comp * 0.55 - 0.24 * an;
    }

    this._recoil(dt, c, v);

    // look toward where the camera looks when calm
    const calm = W[0] * (1 - smoothstep(2.5, 5.5, speed));
    // ...or toward something worth attention nearby; the eyes get there first and the head follows
    let wantYaw = clamp(c.lookYaw, -1.15, 1.15), wantPitch = clamp(c.lookPitch, -0.5, 0.5);
    if (c.focus && c.focusAmt > 0) {
      const dx = c.focus.x - c.pos.x, dz = c.focus.z - c.pos.z, dy = c.focus.y - (c.pos.y + 1.6);
      const fy = clamp(Math.atan2(Math.sin(Math.atan2(dx, dz) - c.yaw), Math.cos(Math.atan2(dx, dz) - c.yaw)), -1.15, 1.15);
      const fp = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.5, 0.6);
      wantYaw = wantYaw + (fy - wantYaw) * c.focusAmt; wantPitch = wantPitch + (fp - wantPitch) * c.focusAmt;
    }
    this.lookYaw = damp(this.lookYaw, wantYaw * calm, 4, dt);
    this.lookPitch = damp(this.lookPitch, wantPitch * calm, 4, dt);
    v[O.head + 1] += this.lookYaw * 0.55; v[O.spine + 1] += this.lookYaw * 0.16;
    v[O.head] += this.lookPitch * 0.5;
    // small saccades: the eyes settle on one point, then another, as eyes do
    const sac = this.saccade || (this.saccade = { t: 1, x: 0, y: 0, gx: 0, gy: 0 });
    sac.t -= dt;
    if (sac.t <= 0) { sac.t = 0.5 + Math.random() * 2.2; sac.x = (Math.random() - 0.5) * 0.30; sac.y = (Math.random() - 0.5) * 0.14; }
    sac.gx = damp(sac.gx, sac.x * calm, 28, dt); sac.gy = damp(sac.gy, sac.y * calm, 28, dt);
    const lead = calm * 0.9;   // the eyes run ahead of the head toward where it is turning
    ch.eye.gaze.set(clamp(this.lookYaw * 0.5 + (wantYaw * calm - this.lookYaw) * lead + sac.gx, -1, 1),
      clamp(-this.lookPitch * 0.8 - (wantPitch * calm - this.lookPitch) * lead * 0.8 + sac.gy, -1, 1));
    ch.eye.lid = damp(ch.eye.lid, W[5] > 0.3 || W[2] > 0.3 ? 0.7 : speed > 5.5 ? 0.35 : Math.min(0.5, (this.brSquint || 0) * 0.6), 10, dt);
    // face: effort draws the brows down and together and sets the mouth
    // the same strokes run the other way for alarm and wonder: brows lift and part, the mouth opens
    const effort = Math.max(W[5], W[3] * 0.8, W[6] * (0.45 + 0.55 * (1 - (c.wall ? c.wall.grip : 1))), W[2] * 0.6, smoothstep(5.0, 7.5, speed) * 0.55);
    const alarm = Math.max(W[1] * smoothstep(-2.5, -7.0, c.vel.y) * 0.7, smoothstep(0.15, 0.6, ch.flash) * 0.55);
    const face = effort > 0.05 ? effort : -alarm;
    ch.expr = damp(ch.expr, face, Math.abs(face) > Math.abs(ch.expr) ? 14 : 4, dt);

    // ---- the ray arm: he stands side-on behind it, the arm straight out at what he aims at, his other hand
    // up under the forearm to steady it; a shot goes back through the arm into the shoulder and the trunk
    if (c.aim > 0.001) {
      const k = c.aim, pitch = c.aimPitch || 0, rc = c.recoil || 0, ch2 = c.rayHold >= 0 ? c.rayCharge : 0, still = 1 - smoothstep(0.25, 1.3, speed);
      const lookUp = clamp(pitch, -1.1, 0.95);
      v[O.pelvisRot + 1] += 0.20 * k * still; v[O.pelvis + 1] -= (0.03 + 0.03 * ch2) * k * still;
      if (still > 0) { const f = k * still * (grounded ? W[0] : 0); v[O.legR + L.foot + 2] += 0.13 * f; v[O.legL + L.foot + 2] -= 0.15 * f; v[O.legL + L.foot] += 0.03 * f; v[O.legL + L.yaw] += 0.45 * f; v[O.legR + L.yaw] -= 0.05 * f; }
      v[O.spine + 1] += (0.34 - v[O.spine + 1] * 0.5 - 0.10 * rc) * k; v[O.spine] += (lookUp * 0.34 - 0.10 * rc + 0.05 * ch2) * k; v[O.pelvis + 2] -= 0.03 * rc * k;
      v[O.head + 1] -= (0.46 + v[O.pelvisRot + 1] * 0.5) * k; v[O.head] += lookUp * 0.45 * k; v[O.clav + 1] += 0.06 * k;
      // where the arm must go in the chest's own space, whatever the hips and the trunk are doing
      const q = v[O.pelvisRot + 1] + v[O.spine + 1], p = lookUp - (v[O.pelvisRot] + v[O.spine]), reach = M.armLen * (0.95 - 0.13 * rc), cp = Math.cos(p);
      const dx = -Math.sin(q) * cp, dy = -Math.sin(p) + 0.06 * rc, dz = Math.cos(q) * cp;
      const arm = (o, x, y, z, px, py, pz, curl, w) => {
        const T = [x, y, z], P = [px, py, pz]; for (let i = 0; i < 3; i++) { v[o + A.hand + i] += (T[i] - v[o + A.hand + i]) * w; v[o + A.pole + i] += (P[i] - v[o + A.pole + i]) * w; v[o + A.wrist + i] *= 1 - w; }
        v[o + A.curl] += (curl - v[o + A.curl]) * w; v[o + A.lock] *= 1 - w;
      };
      arm(O.armR, dx * reach, dy * reach, dz * reach, -1, -0.9, -0.1, 0.85, k);
      const s = M.armLen * 0.52, X = 2 * M.shoulderX, b = k * 0.95;
      arm(O.armL, -X + dx * s + 0.02, dy * s - 0.085, dz * s + 0.01, 0.75, -1, -0.15, 0.5, b);
    }

    this._plumb(c, v, M);

    // ---- silent gestures: he answers with the body, never in words (encounters set c.gesture = { name, w })
    const gs = c.gesture;
    if (gs && gs.w > 0.001) {
      const k = gs.w, r = M.armLen;
      const armTo = (o, x, y, z, px, py, pz, curl) => {
        v[o + A.hand] += (x - v[o + A.hand]) * k; v[o + A.hand + 1] += (y - v[o + A.hand + 1]) * k; v[o + A.hand + 2] += (z - v[o + A.hand + 2]) * k;
        v[o + A.pole] += (px - v[o + A.pole]) * k; v[o + A.pole + 1] += (py - v[o + A.pole + 1]) * k; v[o + A.pole + 2] += (pz - v[o + A.pole + 2]) * k;
        for (let i = 0; i < 3; i++) v[o + A.wrist + i] *= 1 - k;
        v[o + A.curl] += (curl - v[o + A.curl]) * k; v[o + A.lock] *= 1 - k;
      };
      const breathe = Math.sin(this.time * 1.7) * 0.015;
      if (gs.name === 'offer') {                       // an open hand held out, low, palm up
        armTo(O.armR, 0.05, -r * 0.52 + breathe, r * 0.72, -1, -0.8, -0.3, 0.06);
        v[O.spine] += 0.06 * k; v[O.head] += 0.16 * k; v[O.clav + 1] += 0.03 * k;
      } else if (gs.name === 'heart') {                // a hand over the light in his chest
        armTo(O.armR, 0.19, -r * 0.36, r * 0.24, -1, -0.5, -0.5, 0.32);
        v[O.head] += 0.28 * k; v[O.spine] += 0.04 * k;
      } else if (gs.name === 'open' || gs.name === 'kneel') {   // both hands open and empty; kneeling, they rest on the knees
        const kn = gs.name === 'kneel';
        for (const [o, s] of [[O.armL, 1], [O.armR, -1]]) armTo(o, s * (kn ? 0.02 : 0.11), -r * (kn ? 0.72 : 0.86), r * (kn ? 0.55 : 0.28), s, -0.3, -1, 0.04);
        v[O.head] += (kn ? 0.42 : 0.2) * k; v[O.spine] += (kn ? 0.18 : 0.05) * k;
      } else if (gs.name === 'bow') {
        for (const [o, s] of [[O.armL, 1], [O.armR, -1]]) armTo(o, s * 0.06, -r * 0.9, r * 0.12, s, -0.3, -1, 0.2);
        v[O.head] += 0.5 * k; v[O.spine] += 0.22 * k;
      }
    }

    // ---- foot planting on collision ground
    // Each foot is set on the ground under it. Walking, a swinging foot is aimed at the ground where it will come
    // down (on a stair, the next tread, not the one it is passing over), and the pelvis drops just as far as a
    // leg needs to reach: down a stair the leading leg reaches for the tread below while the body glides on.
    if (world) {
      const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
      const gw = grounded ? W[0] * smoothstep(0.3, 0.9, speed) : 0;
      let Af = 0, Tg = 1, duty = 0.6;
      if (gw > 0.01) {
        const gt = gaitTiming(speed); Tg = gt.T * this.tK; duty = gt.duty;
        Af = speed * duty * Tg * (0.42 - 0.06 * smoothstep(2.3, 4.0, speed));
      }
      let low = 0, need = 0;
      for (let i = 0; i < 2; i++) {
        const l = i ? O.legR : O.legL;
        const plant = v[l + L.plant] * (grounded ? 1 : 0);
        let adj = 0, pAdj = 0;
        const fx = v[l + L.foot], fz = v[l + L.foot + 2];
        if (plant > 0.01) {
          const wx = c.pos.x + fx * cy + fz * sy, wz = c.pos.z - fx * sy + fz * cy, top = c.pos.y + 0.8;
          let g = world.groundHeight(wx, wz, top, true);
          const ph = (this.phase + (i ? 0.5 : 0)) % 1;
          if (gw > 0.01 && ph >= duty) {
            if (!this.swing[i]) { this.swing[i] = true; this.liftG[i] = this.lastG[i]; this.swingN[i] = 0; }
            const u = (ph - duty) / (1 - duty), tl = (1 - u) * (1 - duty) * Tg;
            // where it will come down: looked up every third frame (it moves little between)
            if (this.swingN[i]++ % 3 === 0) {
              const lx = c.pos.x + c.vel.x * tl + fx * cy + Af * sy, lz = c.pos.z + c.vel.z * tl - fx * sy + Af * cy;
              this.landG[i] = world.groundHeight(lx, lz, top + Math.abs(c.groundVy || 0) * tl, true);
            }
            const gl = this.landG[i], up = gl - this.liftG[i];
            // from the tread it left to the tread it will land on, never down through the one it is passing
            // over, and, on the way up, lifted clear of the nosing ahead of the toe
            let gs = lerp(this.liftG[i], gl, smoothstep(0.1, 0.8, u));
            if (up > 0.08) gs = Math.max(gs + up * 0.25 * Math.sin(Math.PI * u), world.groundHeight(wx + sy * 0.15, wz + cy * 0.15, top, true));
            g = lerp(g, Math.max(gs, g), gw);
          } else { this.swing[i] = false; this.lastG[i] = g; }
          // held in world height, so the body gliding down a stair does not drag a planted foot with it
          if (!this.footOn[i]) { this.footY[i] = g; this.footOn[i] = true; }
          this.footY[i] = damp(this.footY[i], g, g < this.footY[i] ? 40 : 30, dt);
          adj = clamp(this.footY[i] - c.pos.y, -0.6, 0.6) * plant;
          // the foot pitched to the ground under its toe (only when it is down)
          const lift = clamp01((v[l + L.foot + 1] - M.ankleY) / 0.08);
          if (lift < 1) {
            const g2 = world.groundHeight(wx + sy * 0.16, wz + cy * 0.16, c.pos.y + 0.7, true);
            pAdj = -Math.atan2(clamp(g2 - g, -0.14, 0.14), 0.16) * plant * (1 - lift);
          }
        } else { this.swing[i] = false; this.footOn[i] = false; }
        this.footAdj[i] = plant > 0.01 ? adj : damp(this.footAdj[i], 0, 20, dt);
        this.footPitchAdj[i] = damp(this.footPitchAdj[i], pAdj, 14, dt);
        v[l + L.foot + 1] += this.footAdj[i];
        v[l + L.pitch] += this.footPitchAdj[i];
        low = Math.min(low, this.footAdj[i]);
        // how far the pelvis must come down for this leg to reach its foot (hip a little below the pelvis joint)
        const dx = fx - (i ? -M.hipX : M.hipX), dz = fz - v[O.pelvis + 2], h2 = dx * dx + dz * dz, Lm = M.legLen * 0.975;
        if (h2 < Lm * Lm) need = Math.max(need, (v[O.pelvis + 1] - 0.04) - v[l + L.foot + 1] - Math.sqrt(Lm * Lm - h2));
      }
      const pt = Math.min(-need, low * 0.45);
      // a spring, so the dip of each step down is a smooth give at the knees, not a drop
      const pw = pt < this.pelvisAdj ? 20 : 11, h = Math.min(dt, 1 / 30);
      this.pelvisV += (pw * pw * (pt - this.pelvisAdj) - 2 * pw * this.pelvisV) * h; this.pelvisAdj += this.pelvisV * h;
      v[O.pelvis + 1] += this.pelvisAdj;
    }

    this.rig.pointR = c.aim;
    this.rig.apply(f);

    // ---- energy coupling
    const atk = W[5], dodge = W[2], sprint = smoothstep(5.0, 7.0, speed) * W[0];
    const arm = c.state === 'attack' ? ATTACK_DEFS[c.attackIndex].arm : -1;
    ch.setRegionGain(REGION.TORSO, 1 - 0.25 * atk + 0.3 * dodge);
    ch.setRegionGain(REGION.HEAD, 1 - 0.15 * atk + 0.3 * dodge);
    ch.setRegionGain(REGION.ARM_L, 1 + (arm === 0 ? 0.9 : -0.3) * atk + 0.3 * dodge + 0.25 * W[4] * 0);
    ch.setRegionGain(REGION.ARM_R, 1 + (arm === 1 ? 0.9 : -0.3) * atk + 0.3 * dodge + 0.6 * W[4]);
    ch.setRegionGain(REGION.LEG_L, 1 - 0.3 * atk + 0.3 * sprint + 0.3 * dodge);
    ch.setRegionGain(REGION.LEG_R, 1 - 0.3 * atk + 0.3 * sprint + 0.3 * dodge);

    // crest follow-through: trails against the velocity, in character space
    const cyw = Math.cos(-c.yaw), syw = Math.sin(-c.yaw);
    _v.set(c.vel.x * cyw + c.vel.z * syw, c.vel.y, -c.vel.x * syw + c.vel.z * cyw).multiplyScalar(-0.028);
    _v.x += c.turnRate * 0.02;
    // a breath of air moving through it even standing still
    const tt = performance.now() * 0.001;
    _v.x += Math.sin(tt * 0.63) * 0.006 + Math.sin(tt * 1.71) * 0.003; _v.z -= 0.004 + Math.sin(tt * 0.41) * 0.004;
    if (_v.length() > 0.26) _v.setLength(0.26);
    // the crest is a spring: it lags, overshoots and settles (stopping swings it forward past rest);
    // the tips are a second, softer spring chasing the first, so the motion runs down it like a whip
    const h = Math.min(dt, 1 / 30);
    for (const e of c.events) {
      if (e.type === 'land') this.trailV.y -= Math.min(e.impact, 16) * 0.055;
      else if (e.type === 'jump') this.trailV.y -= 0.35;
      else if (e.type === 'dodge') this.trailV.x += (Math.random() - 0.5) * 0.6;
    }
    this.trailV.x += ((_v.x - this.trail.x) * 95 - this.trailV.x * 9) * h; this.trail.x += this.trailV.x * h;
    this.trailV.y += ((_v.y - this.trail.y) * 95 - this.trailV.y * 9) * h; this.trail.y += this.trailV.y * h;
    this.trailV.z += ((_v.z - this.trail.z) * 95 - this.trailV.z * 9) * h; this.trail.z += this.trailV.z * h;
    for (const k of ['x', 'y', 'z']) {
      this.tipV[k] += ((this.trail[k] - this.tip[k]) * 60 - this.tipV[k] * 6.5) * h; this.tip[k] += this.tipV[k] * h;
      this.trail[k] = Math.max(-0.32, Math.min(0.32, this.trail[k])); this.tip[k] = Math.max(-0.4, Math.min(0.4, this.tip[k]));
    }
    ch.uniforms.uTrail.value.copy(this.trail);
    if (ch.uniforms.uTrailTip) ch.uniforms.uTrailTip.value.copy(this.tip);

    // expose hand positions in world space for gameplay (hit tests, trails)
    ch.group.updateMatrixWorld();
    for (let i = 0; i < 2; i++) this.handWorld[i].copy(this.rig.handPos[i]).applyMatrix4(ch.group.matrixWorld);
  }
}
