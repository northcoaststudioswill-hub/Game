// Procedural animation for articulated characters.
// Locomotion is foot-target driven (planted feet + 2-bone leg IK) so feet never slide or sink.
// Upper-body actions are layered on top with eased weights; every pose is clamped by joint limits.
import { clamp, lerp, smooth, damp, TAU } from '../core/util.js';

export const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR', 'hipL', 'knL', 'anL', 'hipR', 'knR', 'anR'];
const JI = Object.fromEntries(JOINTS.map((j, i) => [j, i]));
const OFF = JOINTS.length * 3, RIG = OFF + 3, N = RIG + 3;
export const ANIM_STATES = ['idle', 'walk', 'run', 'jump', 'fall', 'land', 'sit', 'drive', 'ride', 'passenger', 'swim', 'climb', 'glide', 'ko', 'bench', 'groundsit'];
export const ACTIONS = ['interact', 'wave', 'celebrate', 'tool', 'attack', 'carry', 'lens', 'pulse', 'gesture', 'turn', 'fish', 'dance', 'highfive', 'think', 'watch', 'wipe', 'scan', 'stretch', 'shrug', 'tinker', 'nod', 'hips', 'sweep', 'pour', 'scrub', 'toss', 'paint', 'kite', 'tug', 'shape', 'pat', 'hammer', 'hug', 'fiddle', 'horn', 'drum', 'sip', 'write', 'wipeT', 'bear', 'clap', 'sway', 'point', 'read', 'stir', 'piano', 'warm'];
/** Idle quirks: short personal gestures residents and players fall into when standing about. */
/** Actions that put the hands exactly on something (see reach): the ordinary arm limits stand aside for them. */
const PLACED = new Set(['hug', 'kite', 'tug', 'shape', 'fish', 'fiddle', 'horn', 'drum', 'sip', 'write', 'wipeT', 'bear', 'clap', 'point', 'read', 'stir', 'piano', 'warm']);
export const QUIRKS = ['think', 'watch', 'wipe', 'scan', 'stretch', 'shrug', 'tinker', 'nod', 'hips'];

class Pose {
  constructor() { this.a = new Float32Array(N); }
  set(j, x, y, z) { const i = JI[j] * 3; this.a[i] = x; this.a[i + 1] = y; this.a[i + 2] = z; return this; }
  add(j, x, y = 0, z = 0) { const i = JI[j] * 3; this.a[i] += x; this.a[i + 1] += y; this.a[i + 2] += z; return this; }
  get(j, k) { return this.a[JI[j] * 3 + k]; }
  off(x, y, z) { this.a[OFF] = x; this.a[OFF + 1] = y; this.a[OFF + 2] = z; return this; }
  rig(x, y, z) { this.a[RIG] = x; this.a[RIG + 1] = y; this.a[RIG + 2] = z; return this; }
  zero() { this.a.fill(0); return this; }
  copy(p) { this.a.set(p.a); return this; }
  lerp(p, t) { const a = this.a, b = p.a; for (let i = 0; i < N; i++) a[i] += (b[i] - a[i]) * t; return this; }
  // blend only a subset of joints (upper-body layer)
  lerpJoints(p, t, joints) { for (const j of joints) { const i = JI[j] * 3; for (let k = 0; k < 3; k++) this.a[i + k] += (p.a[i + k] - this.a[i + k]) * t; } return this; }
}
const ROT = [(c, s) => [1, 0, 0, 0, c, -s, 0, s, c], (c, s) => [c, 0, s, 0, 1, 0, -s, 0, c], (c, s) => [c, -s, 0, s, c, 0, 0, 0, 1]], mul = (m, n) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = m[i * 3] * n[j] + m[i * 3 + 1] * n[3 + j] + m[i * 3 + 2] * n[6 + j]; return o; }, rx = (a) => ROT[0](Math.cos(a), Math.sin(a));
/** What the ankle has to do to undo everything above it (pelvis turned and dipped, hip a and b, knee) and leave the shoe pitched by `tip` alone. */
function ankle(cy, sy, cd, sd, a, b, kn, tip) { const m = mul(mul(mul(mul(ROT[1](cy, sy), ROT[2](cd, sd)), rx(a)), ROT[2](Math.cos(b), Math.sin(b))), rx(kn)), q = mul([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]], rx(tip)); return [Math.atan2(-q[5], q[8]), Math.asin(clamp(q[2], -1, 1)), Math.atan2(-q[1], q[0])]; }
const LEG = 0.82; // thigh and shin of the body the step table was made for
// speed (m/s) → strides a second, and how much of each stride a foot is on the ground. Under a half, there's a moment with neither.
const STEPS = [[0, 0.55, 0.68], [0.5, 0.82, 0.66], [1, 1.12, 0.63], [1.7, 1.48, 0.6], [2.2, 1.66, 0.56], [2.8, 1.68, 0.47], [3.4, 1.66, 0.4], [4.7, 1.74, 0.3], [7.2, 2.06, 0.215], [10, 2.5, 0.18]];
function cadence(v) { let i = 1; while (i < STEPS.length - 1 && v > STEPS[i][0]) i++; const a = STEPS[i - 1], b = STEPS[i], k = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
const UPPER = ['spine', 'chest', 'neck', 'head', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR'];
const ARMS = ['shL', 'elL', 'wrL', 'shR', 'elR', 'wrR'];

/** Two-bone IK in the sagittal plane. Returns [hipPitchForward, kneeBend]. */
function legIK(L1, L2, f, d) {
  const D = clamp(Math.hypot(f, d), 0.05, (L1 + L2) * 0.9995);
  const knee = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
  const a = Math.atan2(f, d);
  const b = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  return [a + b, knee];
}

// ---- task poses (jobs, pastimes, crafts). Each loops for as long as it's played; ease fades it in/out.
const TASKS = {
  // two hands down the broom handle, swinging the bristles side to side
  sweep(p, at, k, ab) {
    const w = Math.sin(at * 5.5);
    p.set('shR', -0.75 * k, 0, -ab - 0.12); p.set('elR', -0.35 * k, 0, 0); p.set('wrR', 0, 0, 0);
    p.set('shL', -1.05 * k, 0, ab + 0.05); p.set('elL', -0.8 * k, 0, 0);
    p.add('spine', 0.22 * k, w * 0.38 * k, 0); p.add('chest', 0, w * 0.2 * k, 0); p.add('head', 0.3 * k, -w * 0.3 * k, 0);
  },
  // can held out in front and tipped, a little shake to keep it pouring
  pour(p, at, k, ab) {
    const sh = Math.sin(at * 9) * 0.04;
    p.set('shR', (-1.15 + sh) * k, 0, -ab - 0.1); p.set('elR', -0.25 * k, 0, 0); p.set('wrR', 0.55 * k, 0, 0);
    p.set('shL', -0.5 * k, 0, ab + 0.12); p.set('elL', -1.2 * k, 0, 0);
    p.add('spine', 0.12 * k); p.add('head', 0.35 * k, 0, 0);
  },
  // polishing a pane: hand up at face height, making circles
  scrub(p, at, k, ab) {
    const c = Math.cos(at * 8), sn = Math.sin(at * 8);
    p.set('shR', (-1.7 + sn * 0.18) * k, 0, -ab - (0.25 + c * 0.2) * k); p.set('elR', (-0.55 + c * 0.15) * k, 0, 0); p.set('wrR', 0, 0, 0);
    p.set('shL', -0.3 * k, 0, ab + 0.45 * k); p.set('elL', -1.5 * k, 0, 0); p.set('wrL', 0, 0, -0.4 * k);
    p.add('head', -0.08 * k, sn * 0.08 * k, 0); p.add('spine', 0, 0, sn * 0.03 * k);
  },
  // underarm lob of a rolled-up paper onto the step
  toss(p, at, k, ab, dur = 0.7) {
    const T = clamp(at / dur, 0, 1), sw = T < 0.4 ? -smooth(T / 0.4) : -1 + smooth(clamp((T - 0.4) / 0.25, 0, 1)) * 2.2;
    p.set('shR', (-0.2 + sw * -0.9 - 0.8 * Math.max(0, -sw)) * k, 0, -ab - 0.1); p.set('elR', -0.3 * k, 0, 0); p.set('wrR', -0.3 * sw * k, 0, 0);
    p.set('shL', -0.45 * k, 0, ab + 0.15); p.set('elL', -0.9 * k, 0, 0);
    p.add('spine', (0.12 + sw * 0.05) * k, -sw * 0.15 * k, 0);
  },
  // palette low in the left hand, brush dabbing at the canvas
  paint(p, at, k, ab) {
    const dab = Math.max(0, Math.sin(at * 4.2)), drift = Math.sin(at * 0.9);
    p.set('shR', (-1.25 - dab * 0.15 + drift * 0.12) * k, 0, -ab - (0.12 + drift * 0.08) * k); p.set('elR', (-0.75 + dab * 0.35) * k, 0, 0); p.set('wrR', -0.25 * k, 0, 0);
    p.set('shL', -0.55 * k, 0, ab + 0.25 * k); p.set('elL', -1.45 * k, 0, 0); p.set('wrL', 0, 0, -0.3 * k);
    p.add('head', (0.02 + dab * 0.05) * k, drift * 0.12 * k, drift * 0.05 * k); p.add('spine', 0.04 * k, drift * 0.05 * k, 0);
  },
  // both hands up on the spool, leaning back against the pull of the kite
  kite(p, at, k, ab) {
    const sw = Math.sin(at * 1.7) * 0.08;
    p.set('shR', (-1.75 + sw) * k, 0, -ab - 0.05); p.set('elR', -0.55 * k, 0, 0);
    p.set('shL', (-1.75 - sw) * k, 0, ab + 0.05); p.set('elL', -0.55 * k, 0, 0);
    p.add('spine', -0.1 * k, sw * k, 0); p.add('head', -0.42 * k, 0, sw * 0.6 * k);
  },
  // a sharp pull back on the line
  tug(p, at, k, ab, dur = 0.4) {
    const T = clamp(at / dur, 0, 1), y = Math.sin(T * Math.PI);
    p.set('shR', (-1.75 + y * 0.9) * k, 0, -ab - 0.05); p.set('elR', (-0.55 - y * 0.9) * k, 0, 0);
    p.set('shL', (-1.75 + y * 0.9) * k, 0, ab + 0.05); p.set('elL', (-0.55 - y * 0.9) * k, 0, 0);
    p.add('spine', (-0.1 - y * 0.12) * k); p.add('head', -0.42 * k);
  },
  // seated at the wheel, both hands cupped round the spinning clay
  shape(p, at, k, ab) {
    const w = Math.sin(at * 6) * 0.05;
    p.set('shR', (-0.95 + w) * k, 0, -ab - 0.02); p.set('elR', -0.75 * k, 0, 0); p.set('wrR', 0.2 * k, 0, 0.25 * k);
    p.set('shL', (-0.95 - w) * k, 0, ab + 0.02); p.set('elL', -0.75 * k, 0, 0); p.set('wrL', 0.2 * k, 0, -0.25 * k);
    p.add('spine', 0.32 * k); p.add('head', 0.38 * k, 0, 0);
  },
  // kneeling in the sand, patting it down one hand then the other
  pat(p, at, k, ab) {
    const a = Math.max(0, Math.sin(at * 6)), b = Math.max(0, Math.sin(at * 6 + Math.PI));
    p.set('shR', (-0.95 - a * 0.45) * k, 0, -ab - 0.12); p.set('elR', -0.25 * k, 0, 0); p.set('wrR', 0.4 * k, 0, 0);
    p.set('shL', (-0.95 - b * 0.45) * k, 0, ab + 0.12); p.set('elL', -0.25 * k, 0, 0); p.set('wrL', 0.4 * k, 0, 0);
    p.add('spine', 0.4 * k); p.add('head', 0.35 * k, Math.sin(at * 0.8) * 0.15 * k, 0);
  },
  sip() {}, write() {}, wipeT() {}, bear() {}, clap() {}, point() {}, read() {}, stir() {}, piano() {}, warm() {},
  sway(p, at, k, ab) { const s = Math.sin(at * 2.6); p.add('spine', 0.02, s * 0.06, s * 0.09); p.add('head', Math.abs(Math.sin(at * 5.2)) * 0.06, 0, s * 0.12); p.a[OFF] += s * 0.035; p.set('shL', -0.25, 0, ab + 0.1 + s * 0.06); p.set('shR', -0.25, 0, -ab - 0.1 + s * 0.06); p.set('elL', -0.7, 0, 0); p.set('elR', -0.7, 0, 0); }, // (all in the hands: see taskHands)
  // tapping away at the bench with a little hammer, left hand steadying the work
  hammer(p, at, k, ab) {
    const T = (at * 2.4) % 1, up = T < 0.6 ? smooth(T / 0.6) : 1 - smooth((T - 0.6) / 0.4);
    p.set('shR', (-0.75 - up * 0.85) * k, 0, -ab - 0.15); p.set('elR', (-0.6 - up * 0.9) * k, 0, 0); p.set('wrR', (-0.2 + up * 0.5) * k, 0, 0);
    p.set('shL', -0.85 * k, 0, ab + 0.1); p.set('elL', -0.9 * k, 0, 0);
    p.add('spine', 0.2 * k); p.add('head', 0.42 * k, 0, 0);
  },
};

export class Animator {
  constructor(ch) {
    this.ch = ch; this.t = Math.random() * 10; this.phase = 0;
    this.cur = new Pose(); this.tmp = new Pose(); this.layer = new Pose();
    this.base = 'idle'; this.prevBase = 'idle'; this.baseBlend = 1;
    this.action = null; this.actionT = 0; this.actionW = 0; this.actionDur = 0; this.actionOpts = {};
    this.landT = 9; this.landImpact = 0; this.blinkT = 2; this.lookT = 0; this.look = [0, 0]; this.lookGoal = [0, 0];
    this.speedS = 0; this.turnS = 0; this.pony = 0; this.ponyV = 0; this.talkT = 0;
    const d = ch.dims;
    this.L1 = d.thigh; this.L2 = d.shin;
    this.foot = { h: d.ankleH, heel: d.limbR * 1.3, toe: d.limbR * 2.0 }; this.toes = [0, 0]; // the shoe, from the ankle: down to the sole, back to the heel, on to the ball of the foot (where it bends)
    const bellyR = d.chestR * 1.0 + 0.015;
    this.minAb = Math.asin(clamp((bellyR + d.limbR * 1.25 - d.shoulderX) / (d.uArm + d.fArm), 0, 0.9)) + 0.05;
    this.snap = true;
  }
  /** Start an upper-body action. dur: seconds (Infinity = hold until stopAction). */
  play(action, dur = 1, opts = {}) {
    if (this.action === action && dur === Infinity) return;
    this.action = action; this.actionT = 0; this.actionDur = dur; this.actionOpts = opts;
  }
  /** Keep a looping task pose going for at least `dur` more seconds without restarting it (no hitch between strokes). */
  keep(action, dur = 1) { if (this.action === action && this.actionT <= this.actionDur) this.actionDur = Math.max(this.actionDur, this.actionT + dur); else this.play(action, dur); }
  stopAction(action) { if (!action || this.action === action) this.actionDur = Math.min(this.actionDur, this.actionT); }
  land(impact) { this.landT = 0; this.landImpact = clamp(impact, 0, 1); }

  update(dt, ctx) {
    const ch = this.ch, P = ch.personality, d = ch.dims;
    this.t += dt;
    const t = this.t;
    const speed = ctx.speed || 0;
    this.speedS = damp(this.speedS, speed, 10, dt);
    this.turnS = damp(this.turnS, ctx.turn || 0, 6, dt);
    let base = ctx.state || 'loco';
    if (base !== this.base) { this.prevBase = this.base; this.base = base; this.baseBlend = 0; }
    this.baseBlend = Math.min(1, this.baseBlend + dt / 0.22);

    const pose = this.tmp.zero();
    this.computeBase(base, pose, dt, ctx);
    if (this.baseBlend < 1 && !this.snap) {
      this.cur.lerp(pose, smooth(this.baseBlend) * 0.5 + 0.08);
    } else this.cur.copy(pose);
    // fast follow so we keep crisp responsiveness after blend completes
    if (this.baseBlend >= 1) this.cur.copy(pose);

    // ---- Upper-body action layer
    if (this.action) {
      this.actionT += dt;
      const fadeIn = 0.12, fadeOut = 0.2;
      const end = this.actionDur;
      let w = Math.min(1, this.actionT / fadeIn);
      if (this.actionT > end) w = Math.max(0, 1 - (this.actionT - end) / fadeOut);
      this.actionW = w;
      if (w <= 0 && this.actionT > end) { this.action = null; }
      else {
        const L = this.layer.copy(this.cur);
        this.computeAction(this.action, L, this.actionT, ctx);
        const full = this.action === 'celebrate' || this.action === 'dance';
        const joints = full ? JOINTS : UPPER;
        this.cur.lerpJoints(L, smooth(w), joints);
        if (full) { this.cur.a[OFF + 1] = lerp(this.cur.a[OFF + 1], L.a[OFF + 1], w); }
      }
    }
    // ---- Held umbrella: right forearm raised, overrides the arm swing (actions still win)
    if (ctx.umbrella && !(this.action && this.actionW > 0.5)) {
      const ab = this.minAb;
      this.cur.set('shR', -0.6, 0, -ab - 0.12); this.cur.set('elR', -2.0, 0, 0); this.cur.set('wrR', 0, 0, 0);
    }
    // ---- Landing squash (follow-through)
    this.landT += dt;
    if (this.landT < 0.5 && (base === 'loco')) {
      const s = Math.exp(-this.landT * 9) * this.landImpact;
      this.cur.a[OFF + 1] -= s * 0.16;
      this.cur.add('spine', s * 0.25); this.cur.add('shL', -s * 0.3, 0, s * 0.3); this.cur.add('shR', -s * 0.3, 0, -s * 0.3);
    }
    this.snap = false;
    this.cur.free = !!this.placed && !(this.action && !PLACED.has(this.action) && this.actionW > 0.3); this.placed = false;
    this.applyLimits(this.cur);
    this.apply(this.cur, ctx);
    this.updateFace(dt, ctx);
  }

  computeBase(base, p, dt, ctx) {
    const ch = this.ch, P = ch.personality, d = ch.dims, t = this.t;
    if (base === 'loco') {
      if (ctx.grounded === false) return this.air(p, ctx);
      return this.locomotion(p, dt, ctx);
    }
    if (base === 'drive' || base === 'ride' || base === 'passenger' || base === 'sit' || base === 'bench' || base === 'swing' || base === 'groundsit') return this.seated(p, base, ctx);
    if (base === 'swim') return this.swim(p, dt, ctx);
    if (base === 'climb') return this.climb(p, dt, ctx);
    if (base === 'glide') return this.glide(p, ctx);
    if (base === 'ko') return this.ko(p);
    return this.locomotion(p, dt, ctx);
  }

  /** Walking and running. Everything hangs off the feet: a foot lands on its heel, rolls flat, and leaves off the toe, always turning about
   *  whichever end is on the ground, so it can't slide or sink. The hips ride over the planted leg (up and over it when walking, down
   *  onto it and off again when running), the shoulders turn against the hips, and the arms swing from the shoulders.
   *  phase 0: the left foot lands; 0.5: the right. Measured by tools/checks/gait.mjs, seen in ?mode=anim (WB_INSPECTOR.strip). */
  locomotion(p, dt, ctx) {
    const ch = this.ch, P = ch.personality, d = ch.dims, t = this.t, F = this.foot, leg = this.L1 + this.L2;
    // speeds in this body's own size: short legs take quicker steps, not longer ones
    const sc = ch.root.scale.x || 1, big = Math.sqrt(LEG / (leg * sc)), v = this.speedS * (ctx.slow ? 0.8 : 1), vn = v * big, vb = v / sc;
    const moveW = smooth(clamp(vn / 0.55, 0, 1)), idleW = 1 - moveW, run = smooth(clamp((vn - 2.0) / 1.3, 0, 1)), fast = clamp((vn - 3.2) / 4, 0, 1);
    const [hz, duty] = cadence(vn), rate = v > 0.04 ? hz * big / Math.pow(P.stride, 0.8) : 0, S = rate ? vb * duty / rate : 0; // S: how far the ground passes under a planted foot
    this.phase = (this.phase + rate * dt) % 1; const ph = this.phase;
    // picking up speed leans her into it, pulling up sits her back
    if (dt > 0) { this.accS = damp(this.accS || 0, clamp((v - (this.lastV ?? v)) / Math.max(dt, 1 / 240), -14, 14), 7, dt); this.lastV = v; }
    const push = clamp(this.accS || 0, -9, 9) * moveW;
    // mood (residents): a spring in the step and bigger arm swing when happy, a slump and a heavy head when low
    const md = ctx.mood === undefined ? 0 : clamp((ctx.mood - 0.55) * 2.2, -1, 1), joy = Math.max(0, md), slump = Math.max(0, -md);
    const spring = P.bounce * (1 + joy * 0.4 - slump * 0.45), crouch = ctx.crouch || 0, gL = ctx.groundL || 0, gR = ctx.groundR || 0;
    // ---- feet: [where the ankle is ahead of the hip, how high, how far the toe is tipped up]
    const front = lerp(0.52, 0.42, run), heel = lerp(0.36, 0.1, run) * moveW * (1 - slump * 0.5), toe = lerp(0.8, 1.02, run) * moveW * (1 - slump * 0.3), flat = lerp(0.2, 0.14, run), rise = lerp(0.52, 0.36, run);
    const stance = (k) => { // k 0..1 while the foot is down
      const up = k < flat ? heel * (1 - smooth(k / flat)) : 0, down = k > rise ? toe * Math.pow((k - rise) / (1 - rise), 1.7) : 0, z = S * (front - k);
      if (up > 0) return [z - F.heel + F.heel * Math.cos(up) - F.h * Math.sin(up), F.heel * Math.sin(up) + F.h * Math.cos(up), up];
      return [z + F.toe - F.toe * Math.cos(down) + F.h * Math.sin(down), F.toe * Math.sin(down) + F.h * Math.cos(down), -down];
    };
    const A = stance(1), B = stance(0), size = leg / LEG, kick = lerp(0.03, lerp(0.17, 0.3, fast), run) * size * (0.75 + 0.25 * spring), pull = S * lerp(0.3, 0.62, run);
    const swing = (k) => { // k 0..1 while it's in the air: the heel comes up behind, the knee comes through, the foot reaches and settles
      const k2 = k * k, k3 = k2 * k, z = (2 * k3 - 3 * k2 + 1) * A[0] - (k3 - 2 * k2 + k) * pull + (3 * k2 - 2 * k3) * B[0] - (k3 - k2) * pull;
      const lift = Math.sin(Math.PI * Math.pow(k, lerp(0.8, 0.72, run))), tip = lerp(A[2] * (1 + 0.25 * run * Math.sin(Math.PI * Math.min(1, k * 1.6))), B[2] + 0.06 * moveW * Math.sin(Math.PI * k), smooth(clamp((k - lerp(0, 0.12, run)) / lerp(0.62, 0.8, run), 0, 1)));
      const low = tip > 0 ? F.heel * Math.sin(tip) + F.h * Math.cos(tip) : F.toe * Math.sin(-tip) + F.h * Math.cos(tip); // the lowest the ankle can be without scuffing
      return [z, Math.max(lerp(A[1], B[1], smooth(k)) + lift * kick, low + 0.014 * size * Math.sin(Math.PI * k)), tip];
    };
    const at = (o) => { const q = (ph + o) % 1; return q < duty ? [...stance(q / duty), true, q / duty] : [...swing((q - duty) / (1 - duty)), false, (q - duty) / (1 - duty)]; };
    const fL = at(0), fR = at(0.5); [fL, fR].forEach((f, i) => { this.toes[i] = f[3] ? Math.min(0, f[2]) : A[2] * (1 - smooth(clamp(f[4] / 0.3, 0, 1))); }); // the toes stay flat on the ground while the heel comes up
    // ---- hips: how high they can ride without the landing leg over-reaching, then the rise and fall about that
    const over = Math.cos(TAU * 2 * (ph - duty / 2)), reach = (z, y, k) => y + Math.sqrt(Math.max(0.01, leg * leg * k * k - z * z));
    const land = reach(B[0], B[1], lerp(0.992, 0.968, run)), tall = F.h + leg * 0.993, walkA = clamp((tall - land) * 0.5, 0, 0.021 * size * spring), runA = 0.036 * size * spring;
    const breathe = Math.sin(t * 1.7 * P.tempo) * 0.012, still = F.h + leg * 0.9975;
    let hip = lerp(land + walkA * (1 + over), land - 0.012 * size - runA * over, run); hip = lerp(still + breathe * 0.3, hip, moveW) - crouch * 0.16 - (ctx.carry ? 0.02 : 0);
    const drop = Math.max(0, -Math.min(gL, gR)) * 0.85; hip -= drop;
    // ---- pelvis: forward with the leading leg, dipping on the side that's off the ground, over the foot that's on it
    const side = Math.cos(TAU * (ph - duty / 2)), lead = Math.cos(TAU * ph), shift = Math.sin(t * 0.45) * 0.02 * P.fidget * idleW;
    const yaw = -lead * lerp(0.13, 0.17, run) * (0.6 + 0.4 * P.sway) * moveW, dip = side * lerp(0.05, 0.035, run) * P.sway * moveW, sway = side * lerp(0.024, 0.01, run) * P.sway * moveW + shift, w = d.hipW / 2;
    p.off(sway, hip + 0.07 - d.legLen, 0); p.set('hips', 0, yaw, dip + shift * 0.5);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cd = Math.cos(dip), sd = Math.sin(dip), track = lerp(lerp(1.12, 0.74, moveW), 0.5, run) * w; // feet fall closer to the middle the faster you go
    // short in the leg: the hips come down to a planted foot that's nearly out of reach, rather than the foot being dragged
    if (moveW > 0.99) for (const [f, g, sg] of [[fL, gL, 1], [fR, gR, -1]]) if (f[3]) { const tx = sg * w, ex = sg * track - sway - tx * cd * cy, ez = f[0] + tx * cd * sy; hip = Math.min(hip, f[1] + g - tx * sd + Math.sqrt(Math.max(0.01, leg * leg * 0.998 - ex * ex - ez * ez))); }
    p.a[OFF + 1] = hip + 0.07 - d.legLen;
    for (const [s, f, g, sg] of [['L', fL, gL, 1], ['R', fR, gR, -1]]) {
      let [z, y, tip] = f; if (idleW > 0.01) { z = z * moveW + (sg > 0 ? 0.035 : -0.03) * idleW; y = lerp(F.h, y, moveW); }
      // from the top of this leg (wherever the pelvis has carried it) to the ankle, as the pelvis sees it
      const tx = sg * w, ex = sg * track - sway - tx * cd * cy, ey = y + g - hip - tx * sd, ez = z + tx * cd * sy, qx = ex * cy - ez * sy, dz = ex * sy + ez * cy, dx = qx * cd + ey * sd, dy = -qx * sd + ey * cd;
      const D = clamp(Math.hypot(dx, dy, dz), 0.05, leg * 0.9995), kn = Math.PI - Math.acos(clamp((this.L1 * this.L1 + this.L2 * this.L2 - D * D) / (2 * this.L1 * this.L2), -1, 1));
      const down = this.L1 + this.L2 * Math.cos(kn), b = Math.asin(clamp(dx / down, -0.5, 0.5)), a = Math.atan2(-this.L2 * Math.sin(kn), down * Math.cos(b)) - Math.atan2(dz, -dy);
      p.set('hip' + s, a, 0, b); p.set('kn' + s, kn, 0, 0); const e = ankle(cy, sy, cd, sd, a, b, kn, -tip); p.set('an' + s, e[0], e[1], e[2]); // (and the shoe points dead ahead, sole level)
    }
    // ---- back: tall when walking, tipped into a run; the shoulders turn against the hips
    const lean = P.posture * (1 - run * 0.4) + moveW * 0.035 + run * 0.1 + fast * 0.1 + push * 0.018 + slump * 0.12 - joy * 0.03, twist = -yaw * lerp(1.7, 2.1, run);
    p.set('spine', lean * 0.55 + breathe * 0.4 * idleW, twist * 0.45, -dip * 0.7 - shift * 0.8);
    p.set('chest', lean * 0.45 - breathe * idleW, twist * 0.55, -dip * 0.5);
    p.rig(0, 0, clamp(-this.turnS * v * 0.035, -0.28, 0.28) * (0.5 + 0.5 * run));
    this.runS = damp(this.runS ?? run, run, 7, dt); this.moveS = damp(this.moveS ?? moveW, moveW, 9, dt); // (arms take a moment to come up, and to settle)
    // ---- arms: loose from the shoulder with the opposite leg, the elbow folding as it comes forward; up and driving in a run
    const armRun = this.runS, armMove = this.moveS, amp = lerp(0.36, lerp(0.62, 0.86, fast), armRun) * (0.55 + 0.45 * P.arm) * armMove * (1 + joy * 0.3 - slump * 0.45), ab = this.minAb + 0.02 + armRun * 0.07, hang = Math.sin(t * 1.7 * P.tempo + 1) * 0.03 * idleW;
    for (const [s, sg] of [['L', 1], ['R', -1]]) {
      const a = -sg * Math.cos(TAU * (ph - 0.035)), fw = 0.5 + 0.5 * a, late = 0.5 - sg * 0.5 * Math.cos(TAU * (ph - 0.1)); // a: +1 right forward, −1 right back
      p.set('sh' + s, -a * amp + lerp(0.05, 0.2, armRun) * armMove + hang + lean * 0.4, -sg * armRun * (0.12 + 0.3 * fw), sg * (ab + idleW * 0.04 + armRun * 0.05 * (1 - fw)));
      p.set('el' + s, -lerp(lerp(P.elbow * 0.55 + 0.08, 0.16 + P.elbow * 0.22 + late * 0.42, armMove), 1.5 + late * 0.42 - fast * 0.1 * (1 - late), armRun), 0, 0);
      p.set('wr' + s, lerp(0.08 + (0.5 - late) * 0.24 * armMove, -0.12, armRun), 0, 0);
    }
    // ---- head: rides level over all of it
    const nod = Math.cos(TAU * 2 * (ph - duty / 2) - 0.6) * 0.022 * P.headBob * moveW;
    p.set('neck', -lean * 0.45, 0, dip * 0.4);
    p.set('head', -lean * 0.42 + nod + this.look[1] + slump * 0.16 - joy * 0.04, this.look[0] - p.get('chest', 1) - p.get('spine', 1) - yaw, dip * 0.3 + p.a[RIG + 2] * -0.4);
  }

  air(p, ctx) {
    const d = this.ch.dims, vy = ctx.vy || 0;
    const up = clamp(vy / 5, -1, 1);
    const r = up > 0 ? up : 0, f = up < 0 ? -up : 0;
    p.off(0, -0.02 + r * 0.04, 0);
    p.set('hipL', -0.65 * r - 0.25 * f, 0, 0.05); p.set('knL', 1.25 * r + 0.3 * f, 0, 0); p.set('anL', 0.3, 0, 0);
    p.set('hipR', 0.1 * r - 0.05 * f, 0, -0.05); p.set('knR', 0.5 * r + 0.45 * f, 0, 0); p.set('anR', 0.4, 0, 0);
    p.set('spine', 0.08 * r - 0.08 * f, 0, 0); p.set('chest', 0.05, 0, 0);
    p.set('shL', -0.7 * r - 0.25 * f, 0, 0.5 * r + 1.2 * f); p.set('shR', 0.25 * r - 0.25 * f, 0, -0.5 * r - 1.2 * f);
    p.set('elL', -0.6, 0, 0); p.set('elR', -0.5, 0, 0);
    p.set('head', -0.1 * r + 0.12 * f, 0, 0);
  }

  /** Put a hand exactly on a point: s 'L'|'R', target in the body's own space (x to the left, y up from the root, z ahead),
   *  hip = height of the hips, lean = forward lean of the back. Two-bone reach; stretches out straight if it's too far. */
  reach(p, s, x, y, z, hip, lean = 0) {
    const d = this.ch.dims, J = this.ch.J, L = this._sh || (this._sh = J.spine.position.y + J.chest.position.y + J['sh' + s].position.y), sz = J['sh' + s].position.z;
    const a = d.uArm, b = this._fa || (this._fa = Math.max(0.05, -J.wrL.position.y - J.gripL.position.y)), c = Math.cos(lean), q = Math.sin(lean);
    // the target as the shoulder sees it, once the lean is taken out
    const ry = y - hip, tx = x - J['sh' + s].position.x, ty = ry * c + z * q - L, tz = z * c - ry * q - sz;
    const D = clamp(Math.hypot(tx, ty, tz), Math.abs(a - b) + 0.02, a + b - 0.004), e = Math.PI - Math.acos(clamp((a * a + b * b - D * D) / (2 * a * b), -1, 1));
    const py = -a - b * Math.cos(e), pz = b * Math.sin(e), rz = Math.asin(clamp(tx / -py, -0.98, 0.98)), rx = Math.atan2(tz, ty) - Math.atan2(pz, py * Math.cos(rz));
    p.set('sh' + s, Math.atan2(Math.sin(rx), Math.cos(rx)), 0, rz); p.set('el' + s, -e, 0, 0); this.placed = true;
  }

  /** Jobs where the hands have to meet a thing: the kite's spool, the clay on the wheel. */
  taskHands(a, p, at) {
    if (a !== 'kite' && a !== 'tug' && a !== 'shape' && a !== 'sip' && a !== 'write' && a !== 'wipeT' && a !== 'bear' && a !== 'clap' && a !== 'point' && a !== 'read' && a !== 'stir' && a !== 'piano' && a !== 'warm') return;
    const D = this.ch.dims, hip = D.legLen + p.a[OFF + 1], sy = hip + D.torsoL * 0.92;
    if (a === 'sip') { // a cup in the right hand: up for a sip, down again, a look round in between
      const T = (at + 1) % 5.4, k = smooth(clamp(T / 0.8, 0, 1)) * (1 - smooth(clamp((T - 2) / 0.8, 0, 1)));
      this.reach(p, 'R', lerp(-0.13, -0.035, k), lerp(hip + 0.36, sy + 0.05 + D.headR * 0.42, k), lerp(0.36, D.headR + 0.1, k), hip); if (hip < D.legLen - 0.1) this.reach(p, 'L', 0.13, hip + 0.33, 0.33, hip);
      p.add('head', -0.1 * k, (1 - k) * Math.sin(at * 0.5) * 0.25, 0); return;
    }
    if (a === 'write') { // notebook on the left hand, the right scribbling, a pause to look up and think
      const T = at % 6.5, w = T < 4.6 ? 1 : 0; this.reach(p, 'L', 0.1, sy - 0.3, 0.34, hip, 0.05);
      this.reach(p, 'R', -0.01 + Math.sin(at * 9) * 0.022 * w + (T / 6.5) * 0.05, sy - 0.2 + (1 - w) * 0.1 + Math.abs(Math.sin(at * 14)) * 0.008 * w, 0.37, hip, 0.05); p.set('spine', 0.05, 0, 0); p.set('head', w ? 0.42 : -0.08, w ? 0.08 : Math.sin(at) * 0.25, 0); return;
    }
    if (a === 'read') { // a book held in both hands; now and then a page is turned
      const T = at % 9, k = Math.sin(clamp((T - 7.8) / 1.0, 0, 1) * Math.PI); this.reach(p, 'L', 0.115, sy - 0.24, 0.36, hip, 0.06); this.reach(p, 'R', -0.115 + k * 0.17, sy - 0.24 + k * 0.08, 0.36, hip, 0.06); p.set('spine', 0.06, 0, 0); p.set('head', 0.36, Math.sin(at * 0.7) * 0.1, 0); return;
    }
    if (a === 'stir') { const c = Math.cos(at * 3.2), s = Math.sin(at * 3.2); p.set('spine', 0.14, s * 0.03, 0); p.set('head', 0.34, 0, 0); this.reach(p, 'R', -0.06 + c * 0.05, 1.2, 0.46 + s * 0.05, hip, 0.14); this.reach(p, 'L', 0.19, hip + 0.12, 0.12, hip, 0.14); return; }
    if (a === 'piano') { const b = at * 5.8; p.set('spine', 0.12 + Math.sin(at * 1.4) * 0.03, Math.sin(at * 0.9) * 0.08, 0); p.set('head', 0.2, Math.sin(at * 0.9) * 0.16, Math.sin(at * 1.4) * 0.05); for (const [s, k, q] of [['L', 1, 0], ['R', -1, 1.7]]) this.reach(p, s, k * (0.17 + Math.sin(at * 1.1 + q) * 0.09), 0.9 + Math.abs(Math.sin(b + q)) * 0.035, 0.44, hip, 0.12); return; }
    if (a === 'warm') { for (const [s, k] of [['L', 1], ['R', -1]]) this.reach(p, s, k * (0.12 + Math.sin(at * 2.4) * 0.03), sy - 0.34 + k * Math.sin(at * 2.4) * 0.02, 0.42, hip, 0.06); p.set('spine', 0.06, 0, 0); p.set('head', 0.12, 0, 0); return; }
    if (a === 'clap') { const o = 0.045 + Math.abs(Math.sin(at * 8.5)) * 0.13; for (const [s, k] of [['L', 1], ['R', -1]]) this.reach(p, s, k * o, sy - 0.1 + k * 0.01, 0.4, hip); p.add('head', Math.sin(at * 4) * 0.05, 0, 0); return; }
    if (a === 'point') { const k = Math.sin(clamp(at / Math.max(0.6, this.actionDur), 0, 1) * Math.PI); this.reach(p, 'R', -0.12, sy - 0.5 + k * 0.42, 0.16 + k * 0.36, hip); p.add('spine', 0.06 * k, 0, 0); p.set('shL', -0.2, 0, this.minAb + 0.1); p.set('elL', -0.5, 0, 0); return; }
    if (a === 'bear') { for (const [s, k] of [['L', 1], ['R', -1]]) this.reach(p, s, k * 0.17, sy - 0.27, 0.36, hip); return; } // something held out in front in both arms
    if (a === 'wipeT') { // leaning over a table, big slow circles
      const c = Math.cos(at * 3.6), s = Math.sin(at * 3.6); p.set('spine', 0.42, s * 0.08, 0); p.set('head', 0.1, 0, 0); this.reach(p, 'R', -0.04 + c * 0.17, 0.86, 0.56 + s * 0.1, hip, 0.42); this.reach(p, 'L', 0.2, 0.84, 0.44, hip, 0.42); return;
    }
    if (a === 'shape') { // astride the wheel, leaning over it, a palm on each side of the clay
      const w = Math.sin(at * 6) * 0.012, up = Math.sin(at * 1.6) * 0.03;
      p.set('hipL', -1.38, 0, 0.62); p.set('hipR', -1.38, 0, -0.62); p.set('knL', 1.42, 0, 0); p.set('knR', 1.42, 0, 0); p.set('anL', 0.1, 0, 0); p.set('anR', 0.1, 0, 0);
      p.set('spine', 0.36, 0, 0); for (const [s, k] of [['L', 1], ['R', -1]]) this.reach(p, s, k * (0.135 + w), 0.70 + up, 0.55, hip, 0.36);
    } else { // the spool held out at chest height, a hand each end, so you can see the kite over it
      const y = a === 'tug' ? Math.sin(clamp(at / 0.4, 0, 1) * Math.PI) : 0, sw = Math.sin(at * 1.7) * 0.02;
      for (const [s, k] of [['L', 1], ['R', -1]]) this.reach(p, s, k * 0.13, sy - 0.12 - y * 0.1 + k * sw, 0.42 - y * 0.16, hip, -0.1);
    }
  }

  seated(p, base, ctx) {
    const d = this.ch.dims, t = this.t, steer = ctx.steer || 0;
    // seatY is the seat's own surface: the hips ride above it by the thickness of a thigh (they used to be sunk into it)
    const seat = (ctx.seatY !== undefined ? ctx.seatY : d.shin + d.ankleH - 0.02) + (base === 'groundsit' ? 0 : d.limbR * 1.4);
    p.off(0, seat - d.legLen, 0);
    // ctx.knee: how far the shins fold down (a low car floor or a deck near the ground wants legs out in front)
    const thigh = base === 'ride' ? (ctx.grip ? -1.5 : -1.05) : -1.45, knee = ctx.knee || (base === 'ride' ? (ctx.grip ? 1.3 : 0.95) : 1.4);
    for (const s of ['L', 'R']) { p.set('hip' + s, thigh, 0, (s === 'L' ? 1 : -1) * 0.07); p.set('kn' + s, knee, 0, 0); p.set('an' + s, -thigh - knee + 0.15, 0, 0); }
    const bump = Math.sin(t * 13) * 0.006 * Math.min(1, ctx.speed || 0);
    p.off(0, seat - d.legLen + bump, 0);
    if (ctx.grip && base !== 'swing' && base !== 'bench') {
      // hands on the handlebars, the wheel, or round the driver's waist; they follow the steering
      const [gx, gy, gz, turn = 0] = ctx.grip, lean = clamp((gz - 0.42) * 1.25, 0, 0.36);
      p.set('spine', lean, steer * 0.06, 0); p.set('head', -lean * 0.8 - 0.04, steer * 0.25 + this.look[0] * 0.3, 0); p.rig(0, 0, clamp(-steer * (ctx.speed || 0) * 0.012, -0.12, 0.12));
      for (const [s, k] of [['L', 1], ['R', -1]]) { const w = turn === 1 ? steer * 0.7 : 0; this.reach(p, s, k * gx * Math.cos(w), gy + k * gx * Math.sin(w) * 0.8, gz - (turn === 2 ? k * steer * 0.12 : 0), seat, lean); }
    } else if (base === 'swing') {
      p.set('spine', 0.03, 0, 0); p.set('head', this.look[1], this.look[0], 0);
      for (const [s, k] of [['L', 1], ['R', -1]]) this.reach(p, s, k * 0.35, seat + 0.80, 0.0, seat, 0.03);
    } else if (base === 'drive' || base === 'ride') {
      const fw = base === 'ride' ? -1.15 : -1.0;
      p.set('shL', fw + steer * 0.28, 0, this.minAb + 0.18); p.set('shR', fw - steer * 0.28, 0, -this.minAb - 0.18);
      p.set('elL', -0.55, 0, 0); p.set('elR', -0.55, 0, 0);
      p.set('spine', 0.06, steer * 0.12, 0); p.set('head', -0.05, steer * 0.25 + this.look[0] * 0.3, 0);
      p.rig(0, 0, clamp(-steer * (ctx.speed || 0) * 0.012, -0.12, 0.12));
    } else if (base === 'groundsit') {
      // sitting on the grass: legs out in front, leaning back on both hands
      // (legs lie on the ground; one knee drawn up when there's no slide to go down)
      p.set('hipL', -1.57, 0, 0.12); p.set('knL', 0.03, 0, 0); p.set('anL', 0.12, 0, 0);
      if (ctx.straight) { p.set('hipR', -1.57, 0, -0.12); p.set('knR', 0.03, 0, 0); p.set('anR', 0.12, 0, 0); } else { p.set('hipR', -2.0, 0, -0.14); p.set('knR', 0.92, 0, 0); p.set('anR', 0.98, 0, 0); }
      p.set('spine', -0.22 + Math.sin(t * 1.2) * 0.015, 0, 0); p.set('chest', -0.05, 0, 0);
      p.set('shL', 0.55, 0, this.minAb + 0.25); p.set('shR', 0.55, 0, -this.minAb - 0.25); p.set('elL', -0.1, 0, 0); p.set('elR', -0.1, 0, 0);
      p.set('head', 0.1 + this.look[1], this.look[0], 0);
    } else if (base === 'bench') {
      const back = ctx.recline || 0; // lying back in a deck chair
      // hands resting on the lap (they used to hover, palms up)
      for (const [s, k] of [['L', 1], ['R', -1]]) this.reach(p, s, k * 0.115, seat + d.limbR * 1.9, 0.25 - back * 0.3, seat, -0.05 - back);
      p.set('spine', Math.max(-0.4, -0.05 - back) + Math.sin(t * 1.6) * 0.01, 0, 0); if (back) p.set('chest', -0.05, 0, 0); p.set('head', this.look[1], this.look[0], 0);
    } else {
      p.set('shL', -0.45, 0, this.minAb + 0.12); p.set('shR', -0.45, 0, -this.minAb - 0.12);
      p.set('elL', -1.0, 0, 0); p.set('elR', -1.0, 0, 0);
      p.set('spine', 0.02, 0, 0); p.set('head', this.look[1], this.look[0] * 0.8, 0);
    }
  }

  swim(p, dt, ctx) {
    const t = this.t, v = this.speedS;
    const mv = clamp(v / 1.5, 0, 1);
    this.phase = (this.phase + dt * (0.6 + v * 0.35)) % 1;
    const s = Math.sin(TAU * this.phase), c = Math.cos(TAU * this.phase);
    p.rig(lerp(0.25, 1.25, mv), 0, 0);
    p.off(0, -0.05, 0);
    p.set('head', -lerp(0.2, 1.0, mv), 0, 0); p.set('neck', -0.3 * mv, 0, 0);
    const reach = (s * 0.5 + 0.5);
    p.set('shL', -lerp(0.4, 2.6, mv) * reach - 0.3, 0, 0.3 + 0.9 * (1 - reach)); p.set('shR', -lerp(0.4, 2.6, mv) * reach - 0.3, 0, -0.3 - 0.9 * (1 - reach));
    p.set('elL', -0.2 - 0.8 * (1 - reach), 0, 0); p.set('elR', -0.2 - 0.8 * (1 - reach), 0, 0);
    const k = Math.sin(t * 7) * 0.35 * (0.4 + mv);
    p.set('hipL', k * 0.8 - 0.1, 0, 0.08); p.set('hipR', -k * 0.8 - 0.1, 0, -0.08);
    p.set('knL', 0.3 + Math.max(0, k) * 0.5, 0, 0); p.set('knR', 0.3 + Math.max(0, -k) * 0.5, 0, 0);
    p.set('anL', 0.6, 0, 0); p.set('anR', 0.6, 0, 0);
  }

  climb(p, dt, ctx) {
    const v = this.speedS; this.phase = (this.phase + dt * v * 0.9) % 1;
    const s = Math.sin(TAU * this.phase);
    p.set('shL', -2.5 - s * 0.35, 0, this.minAb + 0.25); p.set('shR', -2.5 + s * 0.35, 0, -this.minAb - 0.25);
    p.set('elL', -0.5 + s * 0.4, 0, 0); p.set('elR', -0.5 - s * 0.4, 0, 0);
    p.set('hipL', -0.7 + s * 0.45, 0, 0.12); p.set('knL', 1.1 - s * 0.4, 0, 0);
    p.set('hipR', -0.7 - s * 0.45, 0, -0.12); p.set('knR', 1.1 + s * 0.4, 0, 0);
    p.set('head', -0.35, 0, 0); p.set('spine', 0.05, 0, 0);
  }

  glide(p, ctx) {
    const t = this.t;
    p.rig(0.35, 0, clamp(-this.turnS * 0.25, -0.35, 0.35));
    p.set('shL', -2.85, 0, this.minAb + 0.38); p.set('shR', -2.85, 0, -this.minAb - 0.38);
    p.set('elL', -0.3, 0, 0); p.set('elR', -0.3, 0, 0);
    const k = Math.sin(t * 3) * 0.08;
    p.set('hipL', 0.15 + k, 0, 0.06); p.set('hipR', 0.15 - k, 0, -0.06); p.set('knL', 0.5, 0, 0); p.set('knR', 0.45, 0, 0);
    p.set('anL', 0.5, 0, 0); p.set('anR', 0.5, 0, 0); p.set('head', -0.45, 0, 0);
  }

  ko(p) {
    const d = this.ch.dims, t = this.t;
    p.off(0, -d.legLen + 0.13, 0);
    p.set('hipL', -1.4, 0, 0.25); p.set('hipR', -1.35, 0, -0.25); p.set('knL', 0.25, 0, 0); p.set('knR', 0.5, 0, 0);
    p.set('shL', 0.5, 0, 0.55); p.set('shR', 0.5, 0, -0.55); p.set('elL', -0.2, 0, 0); p.set('elR', -0.2, 0, 0);
    p.set('spine', -0.15, 0, Math.sin(t * 2.4) * 0.08); p.set('head', 0.1, Math.sin(t * 3) * 0.3, Math.cos(t * 3) * 0.2);
  }

  computeAction(a, p, at, ctx) {
    const t = this.t, ab = this.minAb;
    if (a === 'wave') {
      p.set('shR', -0.35, 0, -2.55 + Math.sin(at * 11) * 0.18); p.set('elR', -0.55, 0, 0); p.set('wrR', 0, 0, Math.sin(at * 11) * 0.35);
      p.set('head', -0.05, 0.15, -0.12);
    } else if (a === 'celebrate') {
      const hop = Math.abs(Math.sin(at * 8.5)) * 0.14;
      p.a[OFF + 1] += hop;
      p.set('shL', -0.15, 0, 2.6 + Math.sin(at * 17) * 0.12); p.set('shR', -0.15, 0, -2.6 - Math.sin(at * 17) * 0.12);
      p.set('elL', -0.25, 0, 0); p.set('elR', -0.25, 0, 0); p.set('head', -0.25, 0, 0); p.set('spine', -0.1, 0, 0);
    } else if (a === 'interact') {
      const k = Math.sin(clamp(at / Math.max(0.3, this.actionDur), 0, 1) * Math.PI);
      p.set('shR', -1.35 * k - 0.1, 0, -ab - 0.05); p.set('elR', -0.35, 0, 0); p.set('wrR', -0.2 * k, 0, 0);
      p.add('spine', 0.15 * k); p.add('head', 0.15 * k);
    } else if (a === 'tool' || a === 'pulse' && false) {
      // overhead two-handed strike: anticipation → strike → follow-through
      const T = at / Math.max(0.3, this.actionDur);
      let sh, el, sp;
      if (T < 0.35) { const k = smooth(T / 0.35); sh = lerp(-0.6, -2.85, k); el = lerp(-0.5, -1.3, k); sp = lerp(0, -0.18, k); }
      else if (T < 0.5) { const k = smooth((T - 0.35) / 0.15); sh = lerp(-2.85, -0.55, k); el = lerp(-1.3, -0.15, k); sp = lerp(-0.18, 0.38, k); }
      else { const k = smooth((T - 0.5) / 0.5); sh = lerp(-0.55, -0.7, k); el = lerp(-0.15, -0.45, k); sp = lerp(0.38, 0.05, k); }
      p.set('shL', sh, 0, ab + 0.05); p.set('shR', sh, 0, -ab - 0.05); p.set('elL', el, 0, 0); p.set('elR', el, 0, 0);
      p.set('spine', sp, 0, 0); p.set('chest', sp * 0.5, 0, 0); p.set('head', -sp * 0.6, 0, 0);
    } else if (a === 'attack') {
      const T = at / Math.max(0.25, this.actionDur);
      const k = T < 0.3 ? -smooth(T / 0.3) : -1 + smooth(clamp((T - 0.3) / 0.25, 0, 1)) * 2;
      p.set('spine', 0.1, -k * 0.55, 0); p.set('chest', 0.05, -k * 0.45, 0);
      p.set('shR', -1.45, 0, -ab - 0.35 - k * 0.3); p.set('elR', -0.25, 0, 0);
      p.set('shL', -0.6, 0, ab + 0.35); p.set('elL', -1.2, 0, 0);
    } else if (a === 'carry') {
      p.set('shL', -0.95, 0, ab + 0.12); p.set('shR', -0.95, 0, -ab - 0.12);
      p.set('elL', -0.95, 0, 0); p.set('elR', -0.95, 0, 0); p.set('wrL', 0.3, 0, -0.3); p.set('wrR', 0.3, 0, 0.3);
      p.add('spine', -0.08);
    } else if (a === 'lens') {
      p.set('shL', -1.3, 0, ab + 0.12); p.set('shR', -1.3, 0, -ab - 0.12); p.set('elL', -1.9, 0, 0); p.set('elR', -1.9, 0, 0);
      p.set('head', this.look[1], 0, 0);
    } else if (a === 'pulse') {
      const k = Math.min(1, at / 0.15);
      p.set('shR', -1.5 * k, 0, -ab); p.set('elR', -0.08, 0, 0); p.set('shL', -0.5, 0, ab + 0.2); p.set('elL', -1.0, 0, 0);
      p.add('spine', 0.05);
    } else if (a === 'fish') {
      // cast (wind up over the shoulder, flick forward), then hold the rod out with a gentle sway
      const c = at < 0.25 ? -smooth(at / 0.25) : at < 0.5 ? -1 + smooth((at - 0.25) / 0.25) * 1.3 : 0.3 - smooth(Math.min(1, (at - 0.5) / 0.3)) * 0.3;
      const sway = Math.sin(t * 1.3) * 0.04;
      p.set('shR', -1.0 + c * 0.9 + sway, 0, -ab - 0.12); p.set('elR', -0.6 + Math.min(0, c) * 0.5, 0, 0); p.set('wrR', 0.1, 0, 0);
      const D = this.ch.dims, held = smooth(clamp((at - 0.35) / 0.3, 0, 1)); p.set('spine', 0.04 - c * 0.08, -0.1, 0);
      p.set('shL', -0.85, 0, ab + 0.1); p.set('elL', -1.1, 0, 0);
      if (held > 0) { const y = D.legLen + D.torsoL * 0.92; this.reach(p, 'R', -0.10, y - 0.32 + sway * 0.3, 0.30, D.legLen, 0.04); this.reach(p, 'L', -0.07, y - 0.235 + sway * 0.4, 0.40, D.legLen, 0.04); if (held < 1) { p.a[JI.shR * 3] = lerp(-1.0 + c * 0.9, p.a[JI.shR * 3], held); p.a[JI.shL * 3] = lerp(-0.85, p.a[JI.shL * 3], held); } }
    } else if (a === 'dance') {
      const b = at * 6.2, u = Math.sin(b), v = Math.sin(b * 0.5);
      p.a[OFF + 1] += Math.abs(u) * 0.06;
      p.set('hipL', -0.35 * Math.max(0, u), 0, 0.08); p.set('knL', 0.7 * Math.max(0, u), 0, 0);
      p.set('hipR', -0.35 * Math.max(0, -u), 0, -0.08); p.set('knR', 0.7 * Math.max(0, -u), 0, 0);
      p.set('shL', -0.3, 0, 1.6 + v * 0.7); p.set('shR', -0.3, 0, -1.6 + v * 0.7); p.set('elL', -0.9 - u * 0.3, 0, 0); p.set('elR', -0.9 + u * 0.3, 0, 0);
      p.set('spine', 0.02, v * 0.3, u * 0.06); p.set('head', -0.05, -v * 0.25, u * 0.12);
    } else if (a === 'highfive') {
      const T = at / Math.max(0.4, this.actionDur), k = T < 0.45 ? smooth(T / 0.45) : 1, hit = T > 0.45 && T < 0.6 ? 1 : 0;
      p.set('shR', -1.2 - k * 1.25, 0, -ab - 0.25 - hit * 0.1); p.set('elR', -0.6 + k * 0.35, 0, 0); p.set('wrR', -0.3 * k, 0, 0);
      p.set('spine', 0.05 + hit * 0.08, -0.15 * k, 0); p.set('head', -0.15 * k, 0.1, 0);
    } else if (a === 'hug') { // arms round each other, a little sway, head to one side
      const k = smooth(Math.min(1, at / 0.35)) * (1 - smooth(clamp((at - this.actionDur + 0.35) / 0.35, 0, 1))), sw = Math.sin(at * 2.6) * 0.1 * k;
      // one arm over, one under, hands flat on the other's back
      const D = this.ch.dims, sy = D.legLen + D.torsoL * 0.92; this.reach(p, 'L', 0.15, sy + 0.02, 0.66, D.legLen, 0.1); this.reach(p, 'R', -0.15, sy - 0.26, 0.66, D.legLen, 0.1);
      for (const j of ['shL', 'shR', 'elL', 'elR']) { const i = JI[j] * 3, side = j === 'shL' ? ab : j === 'shR' ? -ab : 0; p.a[i] *= k; p.a[i + 2] = lerp(side, p.a[i + 2], k); }
      p.set('spine', 0.1 * k, sw, 0); p.set('head', 0.06 * k, 0.4 * k, 0.12 * k);
    } else if (a === 'think') { // hand to chin, head tilted
      const k = smooth(Math.min(1, at / 0.4)) * (1 - smooth(clamp((at - this.actionDur + 0.4) / 0.4, 0, 1)));
      p.set('shR', -1.1 * k, 0, -ab - 0.35 * k); p.set('elR', -2.2 * k, 0, 0); p.set('wrR', 0.3 * k, 0, 0);
      p.set('shL', -0.35 * k, 0, ab + 0.15); p.set('elL', -1.3 * k, 0, 0);
      p.add('head', 0.08 * k, 0.12 * k, 0.15 * k);
    } else if (a === 'watch') { // check a pocket watch: left hand up in front, head down, a little tap
      const k = smooth(Math.min(1, at / 0.35)) * (1 - smooth(clamp((at - this.actionDur + 0.35) / 0.35, 0, 1)));
      p.set('shL', -0.9 * k, 0, ab + 0.2 * k); p.set('elL', -1.7 * k, 0, 0); p.set('wrL', -0.3 * k, 0, 0);
      p.set('shR', -0.7 * k, 0, -ab - 0.15 * k); p.set('elR', -1.5 * k - Math.max(0, Math.sin(at * 9)) * 0.15 * k, 0, 0);
      p.add('head', 0.35 * k, 0, 0); p.add('spine', 0.06 * k);
    } else if (a === 'wipe') { // wipe hands together / on an apron
      const k = smooth(Math.min(1, at / 0.3)) * (1 - smooth(clamp((at - this.actionDur + 0.3) / 0.3, 0, 1))), w = Math.sin(at * 12) * 0.18;
      p.set('shL', (-0.55 + w) * k, 0, ab + 0.05); p.set('elL', -1.35 * k, 0, 0); p.set('shR', (-0.55 - w) * k, 0, -ab - 0.05); p.set('elR', -1.35 * k, 0, 0);
      p.add('head', 0.2 * k, 0, 0);
    } else if (a === 'scan') { // shade the eyes and look along the horizon
      const k = smooth(Math.min(1, at / 0.4)) * (1 - smooth(clamp((at - this.actionDur + 0.4) / 0.4, 0, 1)));
      p.set('shR', -2.1 * k, 0, -ab - 0.5 * k); p.set('elR', -1.6 * k, 0, 0); p.set('wrR', 0.4 * k, 0, 0);
      p.add('head', -0.12 * k, Math.sin(at * 1.4) * 0.7 * k, 0); p.add('chest', 0, Math.sin(at * 1.4) * 0.2 * k);
    } else if (a === 'stretch') { // arms up, rise onto the toes, sigh
      const T = clamp(at / Math.max(0.5, this.actionDur), 0, 1), k = Math.sin(T * Math.PI);
      p.set('shL', -0.3 * k, 0, ab + 2.4 * k); p.set('shR', -0.3 * k, 0, -ab - 2.4 * k); p.set('elL', -0.4 * k, 0, 0); p.set('elR', -0.4 * k, 0, 0);
      p.add('spine', -0.15 * k); p.add('head', -0.3 * k); p.a[OFF + 1] += 0.03 * k;
    } else if (a === 'shrug') {
      const T = clamp(at / Math.max(0.4, this.actionDur), 0, 1), k = Math.sin(T * Math.PI);
      p.set('shL', -0.2 * k, 0, ab + 0.5 * k); p.set('shR', -0.2 * k, 0, -ab - 0.5 * k); p.set('elL', -1.3 * k, 0, 0); p.set('elR', -1.3 * k, 0, 0);
      p.set('wrL', 0, 0, 0.5 * k); p.set('wrR', 0, 0, -0.5 * k); p.add('head', 0, 0, 0.2 * k); p.a[OFF + 1] += 0.02 * k;
    } else if (a === 'tinker') { // fiddle with something small in both hands
      const k = smooth(Math.min(1, at / 0.3)) * (1 - smooth(clamp((at - this.actionDur + 0.3) / 0.3, 0, 1)));
      p.set('shL', -0.8 * k, 0, ab + 0.1); p.set('elL', -1.4 * k + Math.sin(at * 7) * 0.1 * k, 0, 0); p.set('wrL', Math.sin(at * 5) * 0.3 * k, 0, 0);
      p.set('shR', -0.8 * k, 0, -ab - 0.1); p.set('elR', -1.4 * k + Math.sin(at * 6 + 1) * 0.12 * k, 0, 0); p.set('wrR', Math.sin(at * 8) * 0.4 * k, 0, 0);
      p.add('head', 0.4 * k, Math.sin(at * 1.5) * 0.1 * k, 0); p.add('spine', 0.08 * k);
    } else if (a === 'nod') {
      p.add('head', Math.max(0, Math.sin(at * 7)) * 0.25 * (1 - clamp(at / Math.max(0.3, this.actionDur), 0, 1)), 0, 0);
    } else if (a === 'hips') { // hands on hips, weight on one leg, a look round
      const k = smooth(Math.min(1, at / 0.35)) * (1 - smooth(clamp((at - this.actionDur + 0.35) / 0.35, 0, 1)));
      p.set('shL', 0.15 * k, 0, ab + 0.75 * k); p.set('shR', 0.15 * k, 0, -ab - 0.75 * k); p.set('elL', -1.6 * k, 0, 0); p.set('elR', -1.6 * k, 0, 0);
      p.set('wrL', 0, 0, -0.5 * k); p.set('wrR', 0, 0, 0.5 * k); p.add('head', 0, Math.sin(at * 0.9) * 0.4 * k, 0.05 * k); p.add('spine', 0, 0, 0.05 * k);
    } else if (a === 'fiddle' || a === 'horn' || a === 'drum') { // the Harbour Players: hands on the instrument, body in the music
      const D = this.ch.dims, h = D.legLen, sy = h + D.torsoL * 0.92, w = Math.sin(at * 5.2), v = Math.sin(at * 2.6);
      p.add('head', Math.abs(w) * 0.05, 0, v * 0.06);
      if (a === 'fiddle') { p.set('head', 0.05, 0.3, 0.16 + v * 0.04); this.reach(p, 'L', 0.31, sy - 0.03 + Math.sin(at * 11) * 0.006, 0.40, h); this.reach(p, 'R', -0.8 * w * 0.12, sy + 0.05, 0.43 + 0.6 * w * 0.12, h); this.bow = w * 0.12; }
      else if (a === 'horn') { const y = sy + 0.05 + D.headR * 0.62, z = D.headR + 0.17; this.reach(p, 'L', 0.055, y - 0.02, z + 0.1, h); this.reach(p, 'R', -0.055, y + Math.max(0, Math.sin(at * 9)) * 0.012, z, h); p.set('spine', -0.04 + w * 0.02, 0, 0); p.set('head', 0.04 - w * 0.02, 0, 0); }
      else { for (const [s, k, q] of [['L', 1, 0], ['R', -1, Math.PI]]) this.reach(p, s, k * 0.13, 0.86 + Math.max(0, Math.sin(at * 10.4 + q)) * 0.13, 0.33, h, 0.1); p.set('spine', 0.1, v * 0.06, 0); p.add('head', 0.12, 0, 0); }
    } else if (TASKS[a]) { TASKS[a](p, at, 1, ab, this.actionDur); this.taskHands(a, p, at);
    } else if (a === 'gesture') {
      const k = Math.sin(at * 3.1) * 0.5 + 0.5, j = Math.sin(at * 2.3 + 1) * 0.5 + 0.5;
      p.set('shR', -0.5 - k * 0.5, 0, -ab - 0.15); p.set('elR', -1.0 - k * 0.4, 0, 0);
      p.set('shL', -0.3 - j * 0.3, 0, ab + 0.1); p.set('elL', -0.7 - j * 0.3, 0, 0);
      p.add('head', Math.sin(at * 2) * 0.05, Math.sin(at * 1.3) * 0.1);
    }
  }

  applyLimits(p) {
    const a = p.a, ab = this.minAb;
    const lim = (j, k, lo, hi) => { const i = JI[j] * 3 + k; a[i] = clamp(a[i], lo, hi); };
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1;
      lim('el' + s, 0, p.free ? -2.75 : -2.5, 0.02); lim('el' + s, 1, 0, 0); lim('el' + s, 2, 0, 0);
      lim('kn' + s, 0, -0.02, 2.55); lim('kn' + s, 1, 0, 0); lim('kn' + s, 2, 0, 0);
      if (!p.free) lim('sh' + s, 0, -3.1, 1.1);
      if (p.free) { /* hands placed on something: the solver already keeps these sensible */ } else if (sg > 0) lim('sh' + s, 2, ab, 2.9); else lim('sh' + s, 2, -2.9, -ab);
      lim('hip' + s, 0, -2.1, 0.9);
      if (sg > 0) lim('hip' + s, 2, -0.42, 0.8); else lim('hip' + s, 2, -0.8, 0.42);
      lim('an' + s, 0, -1.0, 1.0); lim('wr' + s, 0, -0.9, 0.9); lim('wr' + s, 2, -0.6, 0.6);
    }
    lim('head', 0, -0.9, 0.7); lim('head', 1, -1.2, 1.2); lim('neck', 0, -0.6, 0.6);
    lim('spine', 0, -0.4, 0.6); lim('chest', 1, -0.7, 0.7);
  }

  apply(p, ctx) {
    const J = this.ch.J, a = p.a, d = this.ch.dims;
    for (let i = 0; i < JOINTS.length; i++) { const o = J[JOINTS[i]]; o.rotation.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); }
    J.hips.position.set(a[OFF], d.legLen + a[OFF + 1], a[OFF + 2]);
    this.ch.rig.rotation.set(a[RIG], a[RIG + 1], a[RIG + 2]);
    if (J.toeL) { const on = this.base === 'loco' && ctx.grounded !== false ? 1 : 0; J.toeL.rotation.x = this.toes[0] * on; J.toeR.rotation.x = this.toes[1] * on; }
    if (this.ch.rig.rotation.x > 0.5) this.ch.rig.position.y = d.legLen * 0.35; else this.ch.rig.position.y = 0;
  }

  updateFace(dt, ctx) {
    const f = this.ch.face, t = this.t, P = this.ch.personality;
    // look target: ctx.lookAt = [yaw, pitch] relative to body, else idle glances
    this.lookT -= dt;
    if (ctx.lookAt) this.lookGoal = ctx.lookAt;
    else if (this.lookT < 0) { this.lookT = 1.5 + Math.random() * 3.5 / P.fidget; this.lookGoal = Math.random() < 0.55 ? [0, 0] : [(Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 0.3]; }
    this.look[0] = damp(this.look[0], clamp(this.lookGoal[0], -1.1, 1.1), 5, dt); this.look[1] = damp(this.look[1], this.lookGoal[1], 5, dt);
    // blink
    this.blinkT -= dt;
    if (this.blinkT < -0.13) this.blinkT = 1.8 + Math.random() * 3.5;
    const lid = this.blinkT < 0 ? 0.12 : 1;
    const ex = f.expression;
    for (const e of f.eyes) {
      e.scale.y = ex === 'happy' || ex === 'laugh' ? Math.min(lid, 0.55) : ex === 'surprised' ? lid * 1.2 : ex === 'sleepy' ? Math.min(lid, 0.3) : lid;
      e.scale.x = ex === 'surprised' ? 1.15 : 1;
      e.position.x = e.userData.base.x + this.look[0] * 0.008; e.position.y = e.userData.base.y - this.look[1] * 0.01;
    }
    for (const b of f.brows) {
      const up = ex === 'surprised' ? 0.022 : ex === 'happy' || ex === 'laugh' ? 0.01 : ex === 'focused' || ex === 'angry' ? -0.008 : 0;
      b.position.y = b.userData.base.y + up;
      b.rotation.z = Math.PI / 2 + b.userData.side * (ex === 'focused' || ex === 'angry' ? -0.3 : ex === 'sad' ? 0.35 : 0.12);
    }
    let talking = ex === 'talk' || ctx.talking;
    f.mouthOpen.visible = ex === 'surprised' || ex === 'laugh' || (talking && Math.sin(t * 15) > -0.2);
    if (f.mouthOpen.visible) { const o = ex === 'surprised' ? 0.9 : ex === 'laugh' ? 1.2 : 0.5 + 0.4 * Math.abs(Math.sin(t * 9)); f.mouthOpen.scale.set(ex === 'laugh' ? 1.3 : 0.9, o * 0.75, 0.35); }
    f.mouth.visible = !f.mouthOpen.visible || ex === 'laugh';
    const sm = ex === 'happy' || ex === 'laugh' ? 1.25 : ex === 'focused' ? 0.55 : ex === 'sad' ? -0.8 : 0.85;
    f.mouth.scale.set(Math.abs(sm) > 0.6 ? 1 : 0.8, Math.abs(sm) * 0.8, 1);
    f.mouth.rotation.z = (sm < 0 ? Math.PI / 2 : -Math.PI / 2) - Math.PI * 0.31;
    f.mouth.position.y = sm < 0 ? -0.045 : 0;
    // secondary motion: ponytail
    if (f.ponytail) {
      const target = -this.speedS * 0.09 + (this.ch.J.hips.position.y - this.ch.dims.legLen) * -2;
      this.ponyV += (target - this.pony) * 60 * dt; this.ponyV *= Math.exp(-7 * dt); this.pony += this.ponyV * dt;
      f.ponytail.rotation.x = clamp(-this.pony, -0.2, 1.0); f.ponytail.rotation.z = Math.sin(t * 2.2) * 0.04 + this.turnS * 0.05;
    }
  }
}
