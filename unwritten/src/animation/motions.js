// Motions: procedural pose generators. Each writes a full Pose from a few
// parameters (time, speed, gait phase...). No keyframe assets are involved; the
// only "keys" are the short hand-authored tables for the melee sequence.

import { O, A, L, Pose } from './pose.js';
import { keyed, lerp, smoothstep, clamp01, clamp, easeOutCubic, easeInOutSine } from '../core/math.js';

const TAU = Math.PI * 2;

export function gaitTiming(v) {
  return {
    T: keyed([[0.3, 1.25], [1.6, 0.90], [4.4, 0.66], [7.2, 0.52]], v),
    duty: keyed([[0.3, 0.66], [1.6, 0.61], [4.4, 0.37], [7.2, 0.30]], v),
  };
}

// Melee sequence key tables. Columns:
//  0-2 right hand | 3-5 left hand (chest space, from the shoulder) | 6-8 spine pitch/yaw/roll
//  9-11 pelvis offset x/y/z | 12-13 pelvis pitch/yaw | 14 L foot z | 15 L foot lift | 16 R foot z | 17 R foot lift
//  18 L heel pitch | 19 R heel pitch | 20 right elbow out | 21 left elbow out
const ATTACKS = [
  { // 1: right forehand sweep, stepping in with the left foot
    duration: 0.50, hit: [0.30, 0.56], chain: 0.52, arm: 1, lunge: 0.9,
    keys: [
      [0.00, [-0.16, -0.26, 0.26, 0.16, -0.28, 0.22, 0.06, 0.0, 0, 0, -0.03, 0, 0.05, 0.0, 0.04, 0, -0.06, 0, 0, 0.1, 0.8, 0.8]],
      [0.24, [-0.40, -0.02, -0.14, 0.20, -0.20, 0.32, 0.02, -0.62, -0.05, -0.02, -0.07, -0.04, 0.04, -0.28, 0.10, 0.07, -0.10, 0, -0.2, 0.2, 1.2, 0.6]],
      [0.42, [0.02, -0.10, 0.53, 0.24, -0.30, 0.05, 0.16, 0.22, 0.06, 0.02, -0.10, 0.10, 0.12, 0.10, 0.34, 0.0, -0.16, 0, 0, 0.55, 0.9, 0.9]],
      [0.58, [0.36, -0.22, 0.24, 0.24, -0.36, -0.16, 0.18, 0.66, 0.08, 0.03, -0.10, 0.13, 0.12, 0.28, 0.34, 0, -0.18, 0, 0, 0.75, 0.5, 1.0]],
      [1.00, [0.20, -0.30, 0.22, 0.20, -0.34, 0.04, 0.10, 0.40, 0.03, 0.01, -0.05, 0.08, 0.07, 0.15, 0.30, 0, -0.14, 0, 0, 0.5, 0.6, 0.9]],
    ],
  },
  { // 2: left rising backhand, stepping through with the right foot
    duration: 0.50, hit: [0.28, 0.56], chain: 0.52, arm: 0, lunge: 0.9,
    keys: [
      [0.00, [0.20, -0.30, 0.22, 0.20, -0.34, 0.04, 0.10, 0.40, 0.03, 0.01, -0.05, 0.08, 0.07, 0.15, 0.30, 0, -0.14, 0, 0, 0.5, 0.6, 0.9]],
      [0.22, [0.10, -0.26, 0.26, -0.18, -0.30, 0.10, 0.10, 0.72, 0.08, 0.02, -0.09, 0.04, 0.06, 0.30, 0.22, 0, -0.02, 0.08, 0.3, -0.2, 0.7, 0.3]],
      [0.42, [-0.20, -0.30, 0.08, 0.06, -0.02, 0.53, 0.10, -0.20, -0.06, -0.02, -0.09, 0.10, 0.10, -0.10, 0.02, 0, 0.36, 0, 0.6, 0, 0.9, 0.9]],
      [0.58, [-0.24, -0.36, -0.12, 0.40, 0.10, 0.20, 0.06, -0.64, -0.10, -0.03, -0.07, 0.13, 0.08, -0.28, 0.00, 0, 0.36, 0, 0.8, 0, 1.0, 0.5]],
      [1.00, [-0.20, -0.34, 0.06, 0.24, -0.18, 0.22, 0.08, -0.36, -0.04, -0.01, -0.05, 0.08, 0.06, -0.14, 0.02, 0, 0.30, 0, 0.5, 0, 0.9, 0.6]],
    ],
  },
  { // 3: right overhead strike, deep lunge
    duration: 0.78, hit: [0.36, 0.56], chain: 2, arm: 1, lunge: 1.5,
    keys: [
      [0.00, [-0.20, -0.34, 0.06, 0.24, -0.18, 0.22, 0.08, -0.36, -0.04, -0.01, -0.05, 0.08, 0.06, -0.14, 0.02, 0, 0.30, 0, 0.5, 0, 0.9, 0.6]],
      [0.30, [-0.20, 0.36, -0.16, 0.20, -0.06, 0.36, -0.22, -0.50, -0.04, -0.02, 0.03, -0.06, -0.06, -0.26, 0.10, 0.12, 0.22, 0, 0.0, 0.3, 1.0, 0.5]],
      [0.46, [0.00, -0.20, 0.54, 0.26, -0.34, -0.10, 0.46, 0.30, 0.04, 0.02, -0.24, 0.20, 0.22, 0.14, 0.46, 0, -0.10, 0, 0, 0.9, 0.5, 1.0]],
      [0.62, [0.04, -0.30, 0.50, 0.26, -0.36, -0.14, 0.52, 0.36, 0.05, 0.02, -0.28, 0.22, 0.24, 0.16, 0.46, 0, -0.12, 0, 0, 0.95, 0.5, 1.0]],
      [1.00, [-0.10, -0.38, 0.22, 0.14, -0.40, 0.12, 0.14, 0.08, 0, 0, -0.08, 0.10, 0.08, 0.04, 0.30, 0, -0.10, 0, 0, 0.4, 0.7, 0.8]],
    ],
  },
  { // 4: the heavy: both hands raised behind the head (held while it charges), then brought down into the ground
    duration: 0.86, hit: [0.42, 0.58], chain: 2, arm: 1, lunge: 1.2, charge: true, hold: 0.30, power: 2,
    keys: [
      [0.00, [-0.10, -0.30, 0.25, 0.12, -0.30, 0.25, 0.05, 0.0, 0, 0, -0.03, 0, 0.04, 0.0, 0.05, 0, -0.08, 0, 0, 0.1, 0.7, 0.7]],
      [0.30, [0.10, 0.48, -0.12, -0.10, 0.48, -0.12, -0.28, -0.10, 0, 0, -0.07, -0.04, -0.08, -0.10, 0.18, 0, -0.22, 0, 0, 0.25, 1.1, 1.1]],
      [0.46, [0.12, -0.38, 0.50, -0.12, -0.38, 0.50, 0.64, 0.05, 0, 0, -0.26, 0.22, 0.26, 0.0, 0.42, 0, -0.24, 0, 0, 0.9, 0.4, 0.4]],
      [0.62, [0.12, -0.42, 0.48, -0.12, -0.42, 0.48, 0.68, 0.05, 0, 0, -0.28, 0.22, 0.28, 0.0, 0.42, 0, -0.24, 0, 0, 0.95, 0.4, 0.4]],
      [1.00, [-0.10, -0.34, 0.22, 0.14, -0.36, 0.14, 0.12, 0.05, 0, 0, -0.06, 0.08, 0.08, 0.0, 0.30, 0, -0.12, 0, 0, 0.4, 0.7, 0.8]],
    ],
  },
  { // 5: the plunge: from the air, knees up and hands high (held while falling), then down with him into the ground
    duration: 0.70, hit: [0.38, 0.56], chain: 2, arm: 1, lunge: 0, plunge: true, hold: 0.30, power: 1.8,
    keys: [
      [0.00, [0.06, 0.40, 0.00, -0.06, 0.40, 0.00, -0.20, 0, 0, 0, 0.04, 0, -0.10, 0, 0.12, 0.18, -0.10, 0.24, 0.3, 0.3, 1.0, 1.0]],
      [0.30, [0.08, 0.46, 0.05, -0.08, 0.46, 0.05, 0.10, 0, 0, 0, 0.02, 0, 0.10, 0, 0.18, 0.28, -0.04, 0.34, 0.4, 0.4, 1.1, 1.1]],
      [0.40, [0.10, -0.52, 0.40, -0.10, -0.52, 0.40, 0.80, 0, 0, 0, -0.36, 0.12, 0.30, 0, 0.28, 0, -0.22, 0, 0, 1.0, 0.4, 0.4]],
      [0.62, [0.10, -0.54, 0.40, -0.10, -0.54, 0.40, 0.80, 0, 0, 0, -0.36, 0.12, 0.30, 0, 0.28, 0, -0.22, 0, 0, 1.0, 0.4, 0.4]],
      [1.00, [-0.10, -0.34, 0.22, 0.14, -0.36, 0.14, 0.12, 0.05, 0, 0, -0.06, 0.08, 0.08, 0.0, 0.30, 0, -0.12, 0, 0, 0.4, 0.7, 0.8]],
    ],
  },
];
export const ATTACK_DEFS = ATTACKS;
export const HEAVY = 3, PLUNGE = 4;

const _k = new Float32Array(22);
function sampleKeys(keys, t, out) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b] = keys[i + 1];
  let u = clamp01((t - t0) / (t1 - t0));
  u = u * u * (3 - 2 * u);
  for (let k = 0; k < a.length; k++) out[k] = a[k] + (b[k] - a[k]) * u;
  return out;
}

export class Motions {
  constructor(metrics) { this.setMetrics(metrics); this._idle = new Pose(); this._gait = new Pose(); }
  setMetrics(M) { this.M = M; }

  /** Relaxed standing default; every motion starts from this. */
  neutral(p) {
    const M = this.M, v = p.v;
    v.fill(0);
    p.set3(O.pelvis, 0, M.pelvisY - 0.012, 0);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, a = i ? O.armR : O.armL, l = i ? O.legR : O.legL;
      p.set3(a + A.hand, s * 0.07, -(M.armLen - 0.022), 0.04);
      p.set3(a + A.pole, s * 0.5, -0.1, -1);
      v[a + A.curl] = 0.32;
      p.set3(l + L.foot, s * (M.hipX + 0.012), M.ankleY, 0);
      v[l + L.yaw] = s * 0.14; v[l + L.plant] = 1;
    }
    return p;
  }

  // ------------------------------------------------------------------ idle
  idle(p, t) {
    const M = this.M, v = this.neutral(p).v;
    const b = Math.sin(t * TAU / 4.2);                                    // breath
    let w = Math.sin(t * TAU / 9.5 + 1.4 * Math.sin(t * 0.23));           // slow weight shift
    w = Math.sign(w) * smoothstep(0.0, 0.75, Math.abs(w));
    // resting on one leg: the pelvis slides over it and its hip rises, the shoulders tilt back the other way
    p.set3(O.pelvis, 0.050 * w, M.pelvisY - 0.016 - 0.010 * Math.abs(w) + 0.0035 * b, -0.006);
    p.set3(O.pelvisRot, 0.0, 0.05 * w, 0.085 * w);
    p.set3(O.spine, 0.025 - 0.014 * b, -0.04 * w, -0.115 * w);
    p.set3(O.head, -0.02 + 0.008 * b, 0.03 * w, 0.045 * w);
    v[O.clav] = v[O.clav + 1] = 0.02 + 0.022 * b;
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, a = i ? O.armR : O.armL, l = i ? O.legR : O.legL;
      const loaded = clamp01(0.5 + 0.5 * s * w);                           // 1 when this leg carries the weight
      p.set3(a + A.hand, s * (0.075 + 0.006 * b) - 0.01 * w, -(M.armLen - 0.024) + 0.004 * b, 0.045 + 0.012 * s * w);
      v[a + A.curl] = 0.30 + 0.04 * b;
      // the free leg: foot a little forward and turned out, heel lifted, knee soft
      const free = (1 - loaded) * Math.abs(w);
      p.set3(l + L.foot, s * (M.hipX + 0.014 + 0.012 * free), M.ankleY + 0.008 * free, (s > 0 ? 0.03 : -0.035) + 0.045 * free);
      v[l + L.yaw] = s * 0.16 * free;
      v[l + L.pitch] = 0.20 * free;
      v[l + L.knee] = 0.06;
    }
    return p;
  }

  // ------------------------------------------------------------------ walk / run / sprint (continuous in speed)
  _ankle(flatZ, pitch, out) {
    const aY = this.M.ankleY;
    if (pitch >= 0) {                     // heel rising: pivot on the ball of the foot
      const c = Math.cos(pitch), s = Math.sin(pitch);
      out.y = 0.02 + (aY - 0.02) * c + 0.12 * s; out.z = flatZ + 0.12 + ((aY - 0.02) * s - 0.12 * c);
    } else {                              // toes up: pivot on the heel
      const c = Math.cos(pitch), s = Math.sin(pitch);
      out.y = aY * c - 0.05 * s; out.z = flatZ - 0.05 + aY * s + 0.05 * c;
    }
    return out;
  }

  /** tK stretches the stride's period (and its length with it, so a planted foot does not slide): on a stair
   *  the animator uses it to bring each footfall down on a tread. */
  gait(p, speed, phase, tK = 1) {
    const M = this.M, v = this.neutral(p).v;
    const { duty } = gaitTiming(speed), T = gaitTiming(speed).T * tK;
    const run = smoothstep(2.3, 4.0, speed), sprint = smoothstep(5.2, 7.0, speed);
    const amp = clamp01(speed / 1.5);
    const S = speed * duty * T;
    const Afront = S * (0.42 - 0.06 * run), strikeP = lerp(-0.30, -0.08, run) * amp, toeP = lerp(0.80, 1.10, run) * amp;
    const liftH = (lerp(0.06, 0.26, run) + 0.14 * sprint) * (0.4 + 0.6 * amp);
    const lat = lerp(M.hipX - 0.006, M.hipX - 0.035, run);

    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, l = i ? O.legR : O.legL;
      let ph = (phase + (i ? 0.5 : 0)) % 1;
      let y, z, pitch;
      if (ph < duty) {
        const t = ph / duty;
        pitch = t < 0.18 ? strikeP * (1 - t / 0.18) : t > 0.5 ? toeP * Math.pow((t - 0.5) / 0.5, 1.6) : 0;
        this._ankle(Afront - S * t, pitch, _a1); y = _a1.y; z = _a1.z;
        v[l + L.plant] = 1;
      } else {
        const t = (ph - duty) / (1 - duty);
        this._ankle(Afront - S, toeP, _a1); this._ankle(Afront, strikeP, _a2);
        const e = t * t * (3 - 2 * t);
        z = lerp(_a1.z, _a2.z, e);
        y = lerp(_a1.y, _a2.y, e) + liftH * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 1.2);
        pitch = lerp(toeP, strikeP, smoothstep(0.12, 0.9, t)) + run * 0.5 * Math.sin(Math.PI * t) * (1 - t);
        v[l + L.plant] = 1;
      }
      p.set3(l + L.foot, s * lat, y, z);
      v[l + L.pitch] = pitch; v[l + L.yaw] = s * lerp(0.10, 0.04, run); v[l + L.knee] = 0.02;
    }

    const drop = lerp(0.030, 0.070, run) + 0.02 * sprint;
    const bob = lerp(0.020, 0.040, run) * amp, ph0 = lerp(0.04, 0.15, run);
    const yaw = -lerp(0.10, 0.16, run) * amp * Math.cos(TAU * phase);
    const roll = lerp(0.045, 0.06, run) * amp * Math.sin(TAU * (phase - 0.05));
    const lean = (lerp(0.045, 0.15, run) + 0.10 * sprint) * amp;
    p.set3(O.pelvis, lerp(0.022, 0.010, run) * amp * Math.sin(TAU * (phase - 0.05)), M.pelvisY - drop * amp - 0.012 * (1 - amp) - bob * Math.cos(2 * TAU * (phase - ph0)), 0.02 * run);
    p.set3(O.pelvisRot, lean, yaw, roll);
    const spPitch = (lerp(0.03, 0.09, run) + 0.06 * sprint) * amp, spYaw = -yaw * lerp(1.7, 1.9, run), spRoll = -roll * 1.3;
    p.set3(O.spine, spPitch, spYaw, spRoll);
    p.set3(O.head, -(lean + spPitch) * 0.72, -(yaw + spYaw) * 0.85, -(roll + spRoll) * 0.7);
    v[O.clav] = v[O.clav + 1] = 0.02 + 0.03 * run;

    const La = M.upperLen, Lf = M.foreLen;
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, a = i ? O.armR : O.armL;
      const sw = (i ? 1 : -1) * Math.cos(TAU * (phase - 0.03));
      const alpha = (lerp(0.36, 0.62, run) + 0.20 * sprint) * sw * amp - lerp(0.05, 0.20, run);
      const beta = lerp(0.26, 1.42, run) * (0.3 + 0.7 * amp) + 0.16 * sprint + lerp(0.14, 0.24, run) * sw;
      const out = lerp(0.13, 0.17, run) - 0.16 * run * Math.max(sw, 0);
      const ux = s * Math.sin(out), uy = -Math.cos(alpha) * Math.cos(out), uz = Math.sin(alpha) * Math.cos(out);
      const a2 = alpha + beta;
      p.set3(a + A.hand, ux * La + s * Math.sin(out) * 0.3 * Lf, uy * La - Math.cos(a2) * Lf * 0.985, uz * La + Math.sin(a2) * Lf * 0.985);
      p.set3(a + A.pole, s * lerp(0.5, 0.9, run), -0.2, -1);
      v[a + A.curl] = lerp(0.30, 0.62, run);
    }
    return p;
  }

  /** Standing/locomotion blend with crouch. */
  ground(p, s) {
    const M = this.M;
    const gw = smoothstep(0.08, 0.9, s.speed);
    if (gw < 0.999) this.idle(this._idle, s.time);
    if (gw > 0.001) this.gait(this._gait, s.speed, s.phase, s.tK || 1);
    const v = p.v, a = this._idle.v, b = this._gait.v;
    if (gw <= 0.001) v.set(a); else if (gw >= 0.999) v.set(b); else for (let k = 0; k < O.SIZE; k++) v[k] = a[k] + (b[k] - a[k]) * gw;

    const c = s.crouch;
    if (c > 0.001) {
      const move = gw;
      v[O.pelvis + 1] -= c * (0.33 - 0.03 * move); v[O.pelvis + 2] -= c * 0.07;
      v[O.pelvisRot] += c * 0.46; v[O.spine] += c * 0.34; v[O.head] -= c * 0.62;
      for (let i = 0; i < 2; i++) {
        const sg = i ? -1 : 1, ar = i ? O.armR : O.armL, lg = i ? O.legR : O.legL;
        v[lg + L.foot] += sg * c * 0.045; v[lg + L.knee] += c * 0.30; v[lg + L.yaw] += sg * c * 0.12;
        v[lg + L.foot + 2] += c * (0.06 + (i ? -0.05 : 0.05) * (1 - move));
        // hands come forward and low, ready
        const k = c * 0.8;
        v[ar + A.hand] = lerp(v[ar + A.hand], sg * 0.12, k);
        v[ar + A.hand + 1] = lerp(v[ar + A.hand + 1], -0.30, k);
        v[ar + A.hand + 2] = lerp(v[ar + A.hand + 2], 0.30 + (i ? 0.04 : -0.02), k * 0.85);
        v[ar + A.pole] = lerp(v[ar + A.pole], sg * 1.0, k); v[ar + A.pole + 1] = lerp(v[ar + A.pole + 1], -0.4, k);
        v[ar + A.curl] = lerp(v[ar + A.curl], 0.45, k);
      }
    }

    // holding a pose (Ochre's memory): the way Gault stood on the stand. Weight on the left leg, the right
    // hand on the hip with the elbow out, the free knee soft, the head turned out and up over the blank.
    const m = s.model || 0;
    if (m > 0.001) {
      const br = 0.004 * Math.sin(s.time * TAU / 5.5);            // only the breath moves
      const to = (k, x) => { v[k] = lerp(v[k], x, m); };
      to(O.pelvis, 0.062); to(O.pelvis + 1, M.pelvisY - 0.03 + br); to(O.pelvis + 2, -0.01);
      to(O.pelvisRot, 0.0); to(O.pelvisRot + 1, 0.12); to(O.pelvisRot + 2, 0.12);
      to(O.spine, 0.0); to(O.spine + 1, -0.16); to(O.spine + 2, -0.17);
      to(O.head, -0.12 + br * 2); to(O.head + 1, 0.55); to(O.head + 2, 0.08);
      to(O.clav, 0.02); to(O.clav + 1, 0.07);
      const aL = O.armL, aR = O.armR, lL = O.legL, lR = O.legR;
      // left arm hangs, a little forward; right hand set on the hip, elbow out and back
      to(aL + A.hand, 0.08); to(aL + A.hand + 1, -(M.armLen - 0.03)); to(aL + A.hand + 2, 0.07); to(aL + A.curl, 0.38);
      to(aR + A.hand, -0.03); to(aR + A.hand + 1, -M.armLen * 0.6); to(aR + A.hand + 2, -0.05);
      to(aR + A.pole, -1.0); to(aR + A.pole + 1, 0.15); to(aR + A.pole + 2, -0.75); to(aR + A.curl, 0.55);
      to(aR + A.wrist, 0.0); to(aR + A.wrist + 2, 0.5);
      // the standing leg straight under the pelvis; the free leg forward and out, heel up, knee in
      to(lL + L.foot, M.hipX * 0.8); to(lL + L.foot + 1, M.ankleY); to(lL + L.foot + 2, -0.01); to(lL + L.knee, 0.0); to(lL + L.yaw, 0.18);
      to(lR + L.foot, -(M.hipX + 0.06)); to(lR + L.foot + 1, M.ankleY + 0.025); to(lR + L.foot + 2, 0.12);
      to(lR + L.pitch, 0.32); to(lR + L.yaw, -0.32); to(lR + L.knee, 0.12);
    }
    return p;
  }

  // ------------------------------------------------------------------ airborne
  air(p, s) {
    const M = this.M, v = this.neutral(p).v;
    const k = smoothstep(2.0, -3.5, s.vy);                 // 0 rising .. 1 falling
    const fl = Math.sin(s.airTime * 7.0) * 0.012;
    p.set3(O.pelvis, 0, M.pelvisY, 0);
    p.set3(O.pelvisRot, lerp(0.14, 0.02, k), 0, 0);
    p.set3(O.spine, lerp(-0.10, 0.10, k), lerp(0.10, 0, k), 0);
    p.set3(O.head, lerp(-0.06, 0.16, k), 0, 0);
    v[O.clav] = v[O.clav + 1] = lerp(0.18, 0.10, k);
    // arms: thrown up on the rise, spread for balance on the fall
    p.set3(O.armL + A.hand, lerp(0.20, 0.42, k), lerp(0.02, -0.10 + fl, k), lerp(0.24, 0.10, k));
    p.set3(O.armR + A.hand, lerp(-0.26, -0.42, k), lerp(-0.26, -0.14 - fl, k), lerp(-0.12, 0.06, k));
    p.set3(O.armL + A.pole, 1, -0.6, -0.5); p.set3(O.armR + A.pole, -1, -0.6, -0.5);
    v[O.armL + A.curl] = v[O.armR + A.curl] = lerp(0.4, 0.15, k);
    // legs: lead knee driven up, then both reach for the ground
    const hy = M.pelvisY;
    p.set3(O.legL + L.foot, lerp(0.09, 0.13, k), hy - lerp(0.60, 0.80, k), lerp(0.24, 0.12, k));
    p.set3(O.legR + L.foot, lerp(-0.09, -0.12, k), hy - lerp(0.80, 0.74, k), lerp(-0.24, -0.08, k));
    v[O.legL + L.pitch] = lerp(0.45, 0.20, k); v[O.legR + L.pitch] = lerp(0.95, 0.38, k);
    v[O.legL + L.plant] = v[O.legR + L.plant] = 0;
    v[O.legL + L.knee] = v[O.legR + L.knee] = 0.08;
    return p;
  }

  // ------------------------------------------------------------------ dodge: a low, committed dash
  dodge(p, s) {
    const M = this.M, v = this.neutral(p).v, t = s.t;
    const bell = Math.pow(Math.sin(Math.PI * clamp01(t)), 0.6);
    const drive = smoothstep(0.0, 0.25, t), settle = smoothstep(0.65, 1.0, t);
    p.set3(O.pelvis, 0, M.pelvisY - 0.30 * bell, 0.06 * bell);
    p.set3(O.pelvisRot, 0.58 * bell, 0.25 * bell, 0);
    p.set3(O.spine, 0.26 * bell, -0.30 * bell, 0);
    p.set3(O.head, -0.62 * bell, 0, 0);
    v[O.clav] = v[O.clav + 1] = 0.1 * bell;
    p.set3(O.legL + L.foot, 0.09, M.ankleY + 0.02 * bell, lerp(0.0, 0.40, drive) * (1 - settle));
    p.set3(O.legR + L.foot, -0.10, M.ankleY + 0.10 * bell * (1 - settle), lerp(0.0, -0.58, drive) * (1 - settle * 0.8));
    v[O.legR + L.pitch] = 1.0 * bell; v[O.legL + L.pitch] = -0.1 * bell;
    v[O.legL + L.knee] = 0.15; v[O.legR + L.knee] = 0.05;
    p.set3(O.armL + A.hand, lerp(0.07, 0.20, bell), lerp(-0.5, -0.30, bell), lerp(0.04, -0.34, bell));
    p.set3(O.armR + A.hand, lerp(-0.07, -0.24, bell), lerp(-0.5, -0.26, bell), lerp(0.04, -0.30, bell));
    p.set3(O.armL + A.pole, 1, 0.3, -0.6); p.set3(O.armR + A.pole, -1, 0.3, -0.6);
    v[O.armL + A.curl] = v[O.armR + A.curl] = 0.2;
    return p;
  }

  // ------------------------------------------------------------------ ledge climb (root motion is driven by the controller)
  // s: t 0..1, ledgeY (ledge height in character space), hands [L,R] lock points (character space)
  climb(p, s) {
    const M = this.M, v = this.neutral(p).v, t = s.t;
    const pull = smoothstep(0.18, 0.62, t), over = smoothstep(0.58, 1.0, t), reach = smoothstep(0.0, 0.18, t);
    const crouch = Math.sin(Math.PI * clamp01((t - 0.55) / 0.45));
    p.set3(O.pelvis, 0, M.pelvisY - 0.02 - 0.26 * crouch, -0.05 * (1 - over) + 0.04 * crouch);
    p.set3(O.pelvisRot, 0.10 + 0.50 * crouch, 0, 0);
    p.set3(O.spine, 0.08 * pull + 0.25 * crouch, 0, 0);
    p.set3(O.head, -0.45 * (1 - pull) - 0.35 * crouch, 0, 0);
    v[O.clav] = v[O.clav + 1] = 0.5 * reach * (1 - over);
    const release = smoothstep(0.70, 0.92, t);
    for (let i = 0; i < 2; i++) {
      const sg = i ? -1 : 1, ar = i ? O.armR : O.armL, lg = i ? O.legR : O.legL;
      v[ar + A.lock] = reach * (1 - release);
      p.set3(ar + A.lockPos, s.hands[i].x, s.hands[i].y, s.hands[i].z);
      p.set3(ar + A.hand, sg * 0.16, lerp(0.42, -0.36, release), 0.26);
      p.set3(ar + A.pole, sg * 1.0, -0.2, -0.5);
      v[ar + A.curl] = lerp(0.75, 0.3, release);
      v[ar + A.wrist] = -0.5 * (1 - release) * reach;
      v[lg + L.plant] = over;
    }
    // legs: hang and scramble against the wall, lead knee comes over the edge, then stand
    const sc = Math.sin(t * 16) * (1 - over) * pull;
    const ledge = s.ledgeY;                                   // > 0 while the body is still below the top
    const leadUp = smoothstep(0.50, 0.72, t);
    p.set3(O.legL + L.foot, 0.10, Math.max(M.ankleY, lerp(M.ankleY + 0.10 + 0.10 * sc, ledge + M.ankleY, leadUp)), lerp(0.16, 0.24, leadUp) * (1 - 0.6 * smoothstep(0.85, 1, t)));
    p.set3(O.legR + L.foot, -0.10, M.ankleY + 0.06 - 0.10 * sc + 0.10 * crouch, lerp(0.14, -0.10, over));
    v[O.legL + L.pitch] = -0.25 * (1 - leadUp); v[O.legR + L.pitch] = lerp(-0.2, 0.5, over) * (1 - smoothstep(0.9, 1, t));
    v[O.legL + L.knee] = 0.1; v[O.legR + L.knee] = 0.1;
    return p;
  }

  // ------------------------------------------------------------------ reach / interact
  // s: t 0..1, target (character space), base pose is blended by the animator
  interact(p, s) {
    const M = this.M;
    this.idle(p, s.time);
    const v = p.v;
    const r = smoothstep(0.0, 0.28, s.t) * (1 - smoothstep(0.78, 1.0, s.t));
    const side = clamp(s.target.x / 0.6, -1, 1), high = clamp((s.target.y - 1.2) / 0.6, -1, 1);
    v[O.pelvis + 2] += 0.05 * r; v[O.pelvis + 1] -= 0.02 * r;
    v[O.pelvisRot] += 0.05 * r; v[O.pelvisRot + 1] += 0.12 * side * r + 0.15 * r;
    v[O.spine] += (0.14 - 0.12 * high) * r; v[O.spine + 1] += (0.30 + 0.25 * side) * r;
    v[O.head] += (-0.10 - 0.25 * high) * r; v[O.head + 1] += (0.3 * side - 0.25) * r;
    v[O.clav + 1] += 0.25 * r;
    v[O.armR + A.lock] = r;
    p.set3(O.armR + A.lockPos, s.target.x, s.target.y, s.target.z);
    p.set3(O.armR + A.pole, -1, -0.5, -0.3);
    v[O.armR + A.curl] = lerp(v[O.armR + A.curl], 0.06, r);
    v[O.armR + A.wrist] = -0.25 * r;
    v[O.armL + A.hand] += 0.05 * r; v[O.armL + A.hand + 2] -= 0.10 * r;
    v[O.legL + L.foot + 2] -= 0.05 * r; v[O.legR + L.foot + 2] += 0.10 * r;
    return p;
  }

  // ------------------------------------------------------------------ melee
  attack(p, s) {
    const M = this.M, v = this.neutral(p).v;
    const def = ATTACKS[s.index], k = sampleKeys(def.keys, s.t, _k);
    p.set3(O.armR + A.hand, k[0], k[1], k[2]);
    p.set3(O.armL + A.hand, k[3], k[4], k[5]);
    p.set3(O.armR + A.pole, -k[20], -0.35, -0.7);
    p.set3(O.armL + A.pole, k[21], -0.35, -0.7);
    p.set3(O.spine, k[6], k[7], k[8]);
    p.set3(O.pelvis, k[9], M.pelvisY - 0.02 + k[10], k[11]);
    p.set3(O.pelvisRot, k[12], k[13], 0);
    p.set3(O.head, -k[6] * 0.7 - k[12] * 0.6, -(k[7] + k[13]) * 0.75, 0);
    v[O.clav] = v[O.clav + 1] = 0.08;
    p.set3(O.legL + L.foot, M.hipX + 0.03, M.ankleY + k[15], k[14]);
    p.set3(O.legR + L.foot, -(M.hipX + 0.03), M.ankleY + k[17], k[16]);
    v[O.legL + L.pitch] = k[18]; v[O.legR + L.pitch] = k[19];
    v[O.legL + L.knee] = v[O.legR + L.knee] = 0.12;
    v[O.legL + L.yaw] = 0.10; v[O.legR + L.yaw] = -0.28;
    // open blade-hand on the striking side, loose guard on the other
    v[O.armR + A.curl] = def.arm === 1 ? 0.12 : 0.5; v[O.armL + A.curl] = def.arm === 0 || def.charge || def.plunge ? 0.12 : 0.5;
    if (s.tremble) { v[O.armR + A.hand] += Math.sin(s.time * 71) * 0.006 * s.tremble; v[O.armL + A.hand + 1] += Math.sin(s.time * 63) * 0.006 * s.tremble; }
    return p;
  }
}
const _a1 = { y: 0, z: 0 }, _a2 = { y: 0, z: 0 };
