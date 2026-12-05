// Hollowfolk motion: everything procedural, driven by a few intentions.
//
// The animator is told how fast the body is going, where to look, what it feels and which gesture to
// make; it poses the skeleton from that every frame:
//   - legs: two-bone IK onto feet that step on the ground (short legs: a quick cadence and a waddle)
//   - arms: two-bone IK onto hand targets, which swing, gesture or rest; hand targets that would pass
//     into the torso are pushed out around it, and elbows are kept outward, so limbs never clip the body
//   - torso and head: counter-rotation, lean, breathing (a morph that opens the chamber), look-at split
//     over neck and head
//   - face: eyes that saccade and follow, lids that blink and carry emotion, expression morphs
// Temperament (roster.js) scales pace, bounce, sway and how big the gestures are.

import * as THREE from 'three';

const V = THREE.Vector3, Q = THREE.Quaternion;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;

/**
 * Emotions: expression morphs (m), upper and lower lid openness (lu, ll; 1 = relaxed), head pitch and
 * roll (hp: + looks down, hr), torso lean (tp: + forward), shoulders (sh: + raised), crouch, bounce.
 */
export const EMOTIONS = {
  neutral: {},
  curiosity: { m: { browUp: 0.7, wide: 0.3 }, lu: 1.12, hr: 0.22, hp: -0.06, tp: 0.08 },
  happiness: { m: { smile: 1, browUp: 0.25 }, ll: 0.6, hp: -0.06, bounce: 0.5 },
  sadness: { m: { browSad: 1, frown: 0.7 }, lu: 0.62, hp: 0.32, tp: 0.12, sh: -0.6 },
  suspicion: { m: { browKnit: 0.8, frown: 0.25 }, lu: 0.55, ll: 0.72, hp: 0.05, hr: -0.1, tp: -0.07 },
  fear: { m: { browSad: 0.6, browUp: 0.6, wide: 1, open: 0.35 }, lu: 1.25, tp: -0.14, sh: 1, crouch: 0.3 },
  frustration: { m: { browKnit: 1, frown: 0.8 }, lu: 0.8, hp: 0.1, sh: 0.5 },
  amusement: { m: { smile: 0.8, open: 0.4, browUp: 0.35 }, ll: 0.55, lu: 0.82, hr: 0.15, bounce: 0.3 },
  concentration: { m: { browKnit: 0.45, frown: 0.15 }, lu: 0.68, hp: 0.22 },
  exhaustion: { m: { browSad: 0.35, open: 0.25 }, lu: 0.42, hp: 0.28, tp: 0.18, sh: -0.7, crouch: 0.12 },
  affection: { m: { smile: 0.55, browSad: 0.3 }, lu: 0.72, ll: 0.7, hr: 0.18, hp: 0.05 },
};
const MORPHS = ['browUp', 'browKnit', 'browSad', 'smile', 'frown', 'open', 'wide'];
const FIELDS = ['lu', 'll', 'hp', 'hr', 'tp', 'sh', 'crouch', 'bounce'];
const BASE = { lu: 1, ll: 1, hp: 0, hr: 0, tp: 0, sh: 0, crouch: 0, bounce: 0 };

/**
 * Gestures: hand targets (character space, relative to anatomy landmarks) as functions of time.
 * Each returns { L, R } (a [x,y,z] wrist target or null to leave that arm alone), finger curl, and
 * optional head pitch / shoulder lift / mouth. `dur` 0 means it loops until replaced.
 */
const GESTURES = {
  wave: { dur: 2.0, f: (t, a) => ({ R: [a.sh.R[0] - 0.10, a.sh.R[1] + a.reach * 0.62, a.sh.R[2] + 0.06 + 0.012 * Math.sin(t * 9)], xR: -0.05 * Math.sin(t * 9), curlR: 0.05, hr: 0.12 }) },
  beckon: { dur: 2.0, f: (t, a) => ({ R: [a.sh.R[0] + 0.01, a.sh.R[1] - 0.06, a.sh.R[2] + a.reach * 0.8], curlR: 0.45 + 0.45 * Math.sin(t * 7), hp: -0.05 }) },
  point: { dur: 1.8, f: (t, a, o) => ({ R: o.dirR ? add(a.sh.R, mul(o.dirR, a.reach * 0.96)) : null, curlR: 0.25, hp: -0.04 }) },
  reach: { dur: 2.2, f: (t, a, o) => ({ R: o.dirR ? add(a.sh.R, mul(o.dirR, a.reach * (0.86 + 0.06 * Math.sin(t * 2)))) : null, curlR: 0.0 }) },
  offer: { dur: 2.4, f: (t, a) => ({ L: [0.035, a.sh.L[1] - 0.13, a.sh.L[2] + a.reach * 0.8], R: [-0.035, a.sh.R[1] - 0.13, a.sh.R[2] + a.reach * 0.8], curlL: 0.1, curlR: 0.1, hp: 0.12 }) },
  chest: { dur: 2.4, f: (t, a) => ({ R: [a.chest[0] - 0.035, a.chest[1] + 0.02, a.chest[2] + 0.045], curlR: 0.35, hp: 0.15 }) },
  clasp: { dur: 0, f: (t, a) => ({ L: [0.012, a.chest[1] - 0.06, a.chest[2] + 0.05], R: [-0.012, a.chest[1] - 0.06, a.chest[2] + 0.05], curlL: 0.55, curlR: 0.55 }) },
  shrug: { dur: 1.4, f: (t, a) => ({ L: [a.sh.L[0] + 0.12, a.sh.L[1] - 0.15, a.sh.L[2] + 0.12], R: [a.sh.R[0] - 0.12, a.sh.R[1] - 0.15, a.sh.R[2] + 0.12], curlL: 0, curlR: 0, sh: 1.2 * Math.sin(Math.min(1, t / 1.0) * Math.PI), hr: 0.2 }) },
  cover: { dur: 1.6, f: (t, a) => ({ L: [a.face[0] + 0.045, a.face[1] - 0.03, a.face[2] + 0.06], R: [a.face[0] - 0.045, a.face[1] - 0.03, a.face[2] + 0.06], curlL: 0.3, curlR: 0.3, hp: 0.25, sh: 0.8 }) },
  sing: { dur: 0, f: (t, a) => ({ L: [a.sh.L[0] + 0.15, a.sh.L[1] - 0.12 + 0.02 * Math.sin(t * 1.3), a.sh.L[2] + 0.09], R: [a.sh.R[0] - 0.15, a.sh.R[1] - 0.12 + 0.02 * Math.sin(t * 1.3 + 1), a.sh.R[2] + 0.09], curlL: 0.15, curlR: 0.15, hp: -0.28, open: 0.35 + 0.25 * Math.sin(t * 2.1) }) },
  work: { dur: 0, f: (t, a) => ({ R: [a.sh.R[0] + 0.02, a.sh.R[1] - 0.10 + 0.055 * Math.abs(Math.sin(t * 5.5)), a.sh.R[2] + a.reach * 0.72], L: [a.sh.L[0] - 0.05, a.sh.L[1] - 0.16, a.sh.L[2] + a.reach * 0.68], curlR: 0.8, curlL: 0.5, hp: 0.34 }) },
  // the Clay Shelf's work and play
  dig: { dur: 0, f: (t, a) => { const s = Math.sin(t * 3.2), k = Math.max(0, s); return { L: [a.sh.L[0] - 0.03, a.sh.L[1] - a.reach * 0.95 + 0.05 * k, a.sh.L[2] + a.reach * 0.5 - 0.06 * s], R: [a.sh.R[0] + 0.03, a.sh.R[1] - a.reach * 0.95 + 0.05 * k, a.sh.R[2] + a.reach * 0.5 - 0.06 * s], curlL: 0.55 + 0.3 * k, curlR: 0.55 + 0.3 * k, hp: 0.45, crouch: 0.6 }; } },
  carry: { dur: 0, f: (t, a) => ({ L: [0.055, a.face[1] + 0.1, a.face[2] - 0.035], R: [-0.055, a.face[1] + 0.1, a.face[2] - 0.035], curlL: 0.5, curlR: 0.5, hp: -0.04 }) },
  drum: { dur: 0, f: (t, a) => { const r = Math.max(0, Math.sin(t * 9)), l = Math.max(0, Math.sin(t * 9 + Math.PI)); return { L: [a.chest[0] + 0.035, a.chest[1] - 0.02 + 0.02 * l, a.chest[2] + 0.04 + 0.06 * l], R: [a.chest[0] - 0.035, a.chest[1] - 0.02 + 0.02 * r, a.chest[2] + 0.04 + 0.06 * r], curlL: 0.6, curlR: 0.6, hp: 0.12, hr: 0.1 * Math.sin(t * 2.25) }; } },
  chime: { dur: 0, f: (t, a) => ({ R: [a.sh.R[0] - 0.04 + 0.05 * Math.sin(t * 1.3), a.sh.R[1] + a.reach * 0.78, a.sh.R[2] + a.reach * 0.45], curlR: 0.2 + 0.4 * Math.max(0, Math.sin(t * 2.6)), hp: -0.38 }) },
  clap: { dur: 1.8, f: (t, a) => { const k = Math.abs(Math.sin(t * 8)); return { L: [0.012 + 0.06 * k, a.chest[1] + 0.035, a.chest[2] + 0.1], R: [-0.012 - 0.06 * k, a.chest[1] + 0.035, a.chest[2] + 0.1], curlL: 0.05, curlR: 0.05, hp: -0.12 }; } },
  nod: { dur: 1.1, f: (t) => ({ hp: 0.28 * Math.sin(t * 9) * Math.max(0, 1 - t / 1.1) }) },
  shake: { dur: 1.3, f: (t) => ({ hy: 0.38 * Math.sin(t * 10) * Math.max(0, 1 - t / 1.3), hp: 0.08 }) },
  stretch: { dur: 2.0, f: (t, a) => ({ L: [a.sh.L[0] + 0.04, a.sh.L[1] + a.reach * 0.95, a.sh.L[2] - 0.02], R: [a.sh.R[0] - 0.04, a.sh.R[1] + a.reach * 0.95, a.sh.R[2] - 0.02], curlL: 0, curlR: 0, hp: -0.45, sh: 0.8 }) },
  dance: { dur: 0, f: (t, a) => ({ L: [a.sh.L[0] + 0.06, a.sh.L[1] + a.reach * (0.45 + 0.35 * Math.sin(t * 6)), a.sh.L[2] + 0.05], R: [a.sh.R[0] - 0.06, a.sh.R[1] + a.reach * (0.45 + 0.35 * Math.sin(t * 6 + Math.PI)), a.sh.R[2] + 0.05], hr: 0.22 * Math.sin(t * 3), curlL: 0.1, curlR: 0.1, open: 0.3 }) },
  peek: { dur: 0, f: (t, a) => ({ L: [a.face[0] + 0.05, a.face[1] - 0.07, a.face[2] + 0.07], R: [a.face[0] - 0.05, a.face[1] - 0.1, a.face[2] + 0.06], curlL: 0.4, curlR: 0.4, hp: 0.18, sh: 0.6, crouch: 0.35 }) },
  tend: { dur: 0, f: (t, a) => ({ R: [a.sh.R[0] - 0.02 + 0.03 * Math.sin(t * 1.7), a.sh.R[1] - a.reach * 0.92, a.sh.R[2] + a.reach * 0.42], L: [a.sh.L[0] + 0.03, a.sh.L[1] - a.reach * 0.8, a.sh.L[2] + a.reach * 0.3], curlR: 0.3, curlL: 0.2, hp: 0.4, crouch: 0.55 }) },
};
export const GESTURE_NAMES = Object.keys(GESTURES);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

// scratch
const _a = new V(), _b = new V(), _c = new V(), _d = new V(), _e = new V(), _n = new V(), _p = new V(), _k = new V(), _hw = new V();
const _q = new Q(), _q2 = new Q(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4();

export class HollowAnimator {
  /** rig: the result of buildHollowfolk(); temperament from its definition. */
  constructor(rig, seed = 1) {
    this.rig = rig; const d = rig.def, B = rig.sk.byName, P = (n) => new V(...B[n].pos);
    this.T = Object.assign({ pace: 1, bounce: 1, sway: 1, gesture: 1, curiosity: 0.5, caution: 0.5 }, d.temperament || {});
    this.bind = {};
    for (const n in rig.bones) this.bind[n] = rig.bones[n].position.clone();
    this.waist = P('torso');
    const T = d.torso;
    // the torso as an ellipsoid, in the torso bone's frame, for keeping hands and elbows out of it
    this.torsoE = { c: new V(0, T.h * 0.45, 0), r: new V(T.w * 0.5 * (1 + T.pear * 0.5) + 0.032, T.h * 0.62, T.d * 0.5 + 0.03) };
    const shL = B.shoulderL.pos, shR = B.shoulderR.pos;
    this.reach = d.arm.upper + d.arm.fore;
    this.land = {
      sh: { L: shL, R: shR }, reach: this.reach,
      chest: [0, d.legLen + T.h * 0.62, T.d * 0.47],
      face: [0, rig.sk.headPivot[1] + d.head.h * 0.3, rig.sk.headPivot[2] + d.head.d * 0.55],
    };
    this.limb = {};
    for (const S of ['L', 'R']) {
      this.limb['leg' + S] = { a: 'hip' + S, b: 'knee' + S, c: 'ankle' + S, l1: P('knee' + S).distanceTo(P('hip' + S)), l2: P('ankle' + S).distanceTo(P('knee' + S)), d1: P('knee' + S).sub(P('hip' + S)).normalize(), d2: P('ankle' + S).sub(P('knee' + S)).normalize() };
      this.limb['arm' + S] = { a: 'shoulder' + S, b: 'elbow' + S, c: 'wrist' + S, l1: P('elbow' + S).distanceTo(P('shoulder' + S)), l2: P('wrist' + S).distanceTo(P('elbow' + S)), d1: P('elbow' + S).sub(P('shoulder' + S)).normalize(), d2: P('wrist' + S).sub(P('elbow' + S)).normalize() };
      // bind bend directions: knees forward, elbows back and out
      const s = S === 'L' ? 1 : -1;
      this.limb['leg' + S].pole = new V(0.08 * s, 0, 1).normalize();
      this.limb['arm' + S].pole = new V(0.55 * s, -0.1, -1).normalize();
      // fingers: curl axis in bind space (tips toward the palm, which faces the body)
      this.limb['arm' + S].fingers = [];
      for (let f = 0; f < d.hand.fingers; f++) {
        const a = B[`f${f}a${S}`], b = B[`f${f}b${S}`];
        const dir = new V(...b.pos).sub(new V(...a.pos)).normalize();
        const thumb = f === d.hand.fingers - 1 && d.hand.fingers >= 3;
        const inward = thumb ? new V(-s, 0, -0.2).normalize() : new V(-s * 0.85, 0, 0.5).normalize();
        this.limb['arm' + S].fingers.push({ a: `f${f}a${S}`, b: `f${f}b${S}`, axis: new V().crossVectors(dir, inward).normalize(), thumb });
      }
    }
    this.ankleY = B.ankleL.pos[1];
    this.legLen = d.legLen;
    this.stride = d.legLen * 1.05 * (0.9 + 0.1 * this.T.pace);
    // state
    this.speed = 0; this.turn = 0; this.cycle = 0; this.walkW = 0; this.time = seed * 3.1;
    this.look = null; this.lookW = 0; this.head = { yaw: 0, pitch: 0 };
    this.gazeT = new V(); this.saccade = new V(); this.sacT = 0; this.blink = 0; this.blinkT = 1.5 + seed % 3;
    this.emo = { ...BASE }; this.morph = Object.fromEntries(MORPHS.map((m) => [m, 0]));
    this.emotion = 'neutral'; this.intensity = 1;
    this.gest = null; this.gestW = 0; this.gestT = 0; this.gestPrev = null;
    this.talk = 0; this.talkT = 0;
    this.hand = { L: new V(), R: new V() }; this.handInit = false;
    this.curl = { L: 0.25, R: 0.25 };
    this.breath = 0; this.exert = 0;
    this.extra = { hp: 0, hr: 0, crouch: 0, lean: 0 };      // per-frame additions the behaviour can set
    this.sit = 0; this.sitW = 0; this.seatH = 0.075;          // sit: 1 to settle onto a low seat under the hips
  }

  setEmotion(name, intensity = 1) { if (EMOTIONS[name]) { this.emotion = name; this.intensity = intensity; } }
  /** Start a gesture (o.target: world point for point/reach). */
  gesture(name, o = {}) {
    if (!GESTURES[name]) return;
    this.gest = { name, o, g: GESTURES[name], t: 0 };
  }
  stopGesture() { if (this.gest) this.gest.end = true; }
  get gesturing() { return !!this.gest; }
  lookAt(p) { this.look = p ? (this.look || new V()).copy(p) : null; }

  update(dt, ground) {
    const r = this.rig, bones = r.bones, g = r.group, T = this.T;
    this.time += dt;
    const t = this.time;
    // ---------------------------------------------------------------- intentions -> parameters
    const e = EMOTIONS[this.emotion] || {}, I = this.intensity;
    for (const k of FIELDS) this.emo[k] = damp(this.emo[k], BASE[k] + ((e[k] ?? BASE[k]) - BASE[k]) * I, 5, dt);
    for (const m of MORPHS) this.morph[m] = damp(this.morph[m], ((e.m && e.m[m]) || 0) * I, 6, dt);
    const walkTarget = smooth(0.03, 0.22, this.speed);
    this.walkW = damp(this.walkW, walkTarget, 8, dt);
    this.sitW = damp(this.sitW, this.speed > 0.05 ? 0 : this.sit, 3.2, dt);
    const SW = smooth(0, 1, this.sitW);
    const W = this.walkW * (1 - SW);
    this.cycle = (this.cycle + dt * Math.max(0.35 * W, this.speed) * 0.6 / this.stride * 0.5) % 1;
    const c = this.cycle;
    this.exert = damp(this.exert, clamp(this.speed / 1.4, 0, 1), 0.6, dt);
    this.breath += dt * TAU * (0.26 + 0.3 * this.exert);
    // gesture blend
    let G = null;
    if (this.gest) {
      const ge = this.gest; ge.t += dt;
      if (ge.g.dur && ge.t > ge.g.dur) ge.end = true;
      if (ge.end) { this.gestW = damp(this.gestW, 0, 9, dt); if (this.gestW < 0.02) { this.gest = null; this.gestW = 0; } }
      else this.gestW = damp(this.gestW, 1, 8, dt);
      if (this.gest) {
        if (ge.o.target) {
          // aim from the right shoulder at the target, in character space
          g.updateMatrixWorld(); _a.copy(ge.o.target); g.worldToLocal(_a);
          _a.sub(_b.set(...this.land.sh.R)).normalize();
          ge.o.dirR = [_a.x, _a.y, _a.z];
        }
        G = ge.g.f(ge.t, this.land, ge.o); G.w = this.gestW * Math.min(1, ge.t * 6);
      }
    }
    const gw = G ? G.w : 0;
    // talking moves the mouth in syllables
    this.talkT = Math.max(0, this.talkT - dt);
    const talkOpen = this.talkT > 0 ? 0.25 + 0.35 * Math.abs(Math.sin(t * 13.0)) * (0.6 + 0.4 * Math.sin(t * 3.1)) : 0;
    this.talk = damp(this.talk, talkOpen, 18, dt);

    // ---------------------------------------------------------------- reset to bind
    for (const n in bones) { bones[n].quaternion.identity(); bones[n].position.copy(this.bind[n]); }

    // ---------------------------------------------------------------- pelvis and torso
    const crouch = clamp(this.emo.crouch + (G && G.crouch ? G.crouch * gw : 0) + this.extra.crouch, 0, 0.8);
    const bounce = T.bounce * (1 + this.emo.bounce);
    const bob = W * (0.010 * bounce * Math.cos(c * TAU * 2) - 0.006 * bounce) - crouch * this.legLen * 0.32;
    const sway = T.sway;
    const pel = bones.pelvis;
    pel.position.y += bob - SW * (this.legLen - this.seatH - 0.028);
    pel.position.x += W * 0.010 * sway * Math.sin(c * TAU) + (1 - W) * 0.006 * Math.sin(t * 0.37);
    pel.rotation.set(0, W * 0.16 * Math.sin(c * TAU), W * 0.09 * sway * Math.sin(c * TAU) + (1 - W) * 0.025 * Math.sin(t * 0.37));
    const breathe = 0.5 + 0.5 * Math.sin(this.breath);
    const lean = 0.05 + this.speed * 0.07 * T.pace + this.emo.tp + this.extra.lean - 0.015 * breathe + crouch * 0.25 - SW * 0.06;
    bones.torso.rotation.set(lean, -W * 0.12 * Math.sin(c * TAU), -pel.rotation.z * 0.7 - this.turn * 0.04);
    if (r.body.morphTargetInfluences) r.body.morphTargetInfluences[0] = breathe * (0.55 + 0.45 * this.exert);
    const lift = (this.emo.sh + (G && G.sh ? G.sh * gw : 0)) * 0.012;
    bones.shoulderL.position.y += lift; bones.shoulderR.position.y += lift;

    // ---------------------------------------------------------------- head and neck: look-at, emotion
    let yaw = 0, pitch = 0;
    if (this.look) {
      g.updateMatrixWorld();
      _a.copy(this.look); g.worldToLocal(_a); _a.sub(_b.set(...r.sk.headPivot));
      yaw = Math.atan2(_a.x, _a.z); pitch = -Math.atan2(_a.y, Math.hypot(_a.x, _a.z));
      if (Math.abs(yaw) > 2.2) yaw = 0;               // behind: don't wrench the neck round
      yaw = clamp(yaw, -1.15, 1.15); pitch = clamp(pitch, -0.6, 0.5);
    } else {
      yaw = 0.25 * Math.sin(t * 0.21) * (1 - W); pitch = 0.05 * Math.sin(t * 0.31);
    }
    this.head.yaw = damp(this.head.yaw, yaw, 6, dt); this.head.pitch = damp(this.head.pitch, pitch, 6, dt);
    const hp = this.head.pitch + this.emo.hp + (G && G.hp ? G.hp * gw : 0) + this.extra.hp - lean * 0.8 + W * 0.02 * Math.cos(c * TAU * 2);
    const hr = this.emo.hr + (G && G.hr ? G.hr * gw : 0) + this.extra.hr - pel.rotation.z * 0.5 - bones.torso.rotation.z;
    const hy = this.head.yaw + (G && G.hy ? G.hy * gw : 0) - pel.rotation.y - bones.torso.rotation.y;
    bones.neck.rotation.set(clamp(hp, -0.7, 0.55) * 0.4, hy * 0.4, hr * 0.35, 'YXZ');
    bones.head.rotation.set(clamp(hp, -0.7, 0.55) * 0.6, hy * 0.6, hr * 0.65, 'YXZ');

    g.updateMatrixWorld(true);

    // ---------------------------------------------------------------- legs
    const gy = g.position.y;
    let drop = 0;
    const feet = {};
    for (const S of ['L', 'R']) {
      const s = S === 'L' ? 1 : -1;
      const ph = (c + (S === 'L' ? 0 : 0.5)) % 1;
      let fz, fy;
      if (ph < 0.6) { fz = (0.5 - ph / 0.6) * this.stride; fy = 0; }
      else { const u = (ph - 0.6) / 0.4; fz = (-0.5 + smooth(0, 1, u)) * this.stride; fy = Math.sin(u * Math.PI) * 0.055 * (0.8 + 0.2 * bounce); }
      const bx = this.bind['ankle' + S].x + this.bind['knee' + S].x + this.bind['hip' + S].x;   // character x of the ankle
      _a.set(bx + (1 - W) * s * 0.008 * crouch * 3 + SW * s * 0.022, this.ankleY + fy * W, 0.012 + fz * W - crouch * 0.03 + SW * this.legLen * 0.86);
      g.localToWorld(_a);
      const gh = ground ? ground(_a.x, _a.z, gy) : gy;
      const off = clamp(gh - gy, -0.12, 0.12);
      _a.y += off;
      drop = Math.min(drop, off);
      feet[S] = { p: _a.clone(), swing: ph >= 0.6 ? (ph - 0.6) / 0.4 : -1 };
    }
    if (drop < 0) { pel.position.y += drop * 0.9 * (1 - SW); g.updateMatrixWorld(true); }
    for (const S of ['L', 'R']) {
      const L = this.limb['leg' + S];
      _p.copy(L.pole); if (SW > 0) _p.lerp(_d.set(0, 1, 0.4), SW * 0.7).normalize();
      _p.applyQuaternion(g.quaternion);
      this.solve(L, feet[S].p, _p);
      // feet stay flat to the body's heading; a little toe-off and heel strike while walking
      const sw = feet[S].swing;
      const pitchF = sw >= 0 ? W * (0.25 * Math.sin(sw * Math.PI) - 0.12 * smooth(0.7, 1, sw)) : 0;
      _q.setFromEuler(new THREE.Euler(pitchF, 0, 0)).premultiply(g.quaternion);
      bones['knee' + S].getWorldQuaternion(_q2);
      bones['ankle' + S].quaternion.copy(_q2.invert().multiply(_q));
      bones['ankle' + S].updateMatrixWorld(true);
    }

    // ---------------------------------------------------------------- arms
    const torso = bones.torso;
    for (const S of ['L', 'R']) {
      const s = S === 'L' ? 1 : -1, L = this.limb['arm' + S];
      // rest: hanging, a little bent, swinging opposite the leg
      const sh = this.land.sh[S];
      const swing = W * 0.42 * T.gesture * Math.sin((c + (S === 'L' ? 0.5 : 0)) * TAU) * (0.6 + 0.5 * T.pace);
      const idle = (1 - W) * 0.04 * Math.sin(t * 0.8 + s);
      const bindW = this.bind['wrist' + S], bindE = this.bind['elbow' + S];
      _a.set(bindE.x + bindW.x, bindE.y + bindW.y, bindE.z + bindW.z);      // wrist relative to shoulder
      _a.multiplyScalar(0.955).applyAxisAngle(_b.set(1, 0, 0), -(swing + idle) + lean * 0.8);
      _a.x += s * crouch * 0.03;
      let tx = sh[0] + _a.x, ty = sh[1] + _a.y, tz = sh[2] + _a.z;
      if (SW > 0) {                                   // seated: hands rest on the knees
        const kx = s * (this.rig.def.hipW + 0.03), ky = this.legLen + 0.05, kz = this.legLen * 0.62;
        tx += (kx - tx) * SW; ty += (ky - ty) * SW; tz += (kz - tz) * SW;
      }
      let curl = 0.3 + 0.1 * Math.sin(t * 0.6 + s);
      const tg = G && G[S];
      if (tg) {
        tx += (tg[0] - tx) * gw; ty += (tg[1] - ty) * gw; tz += (tg[2] - tz) * gw;
        const ck = 'curl' + S; if (G[ck] !== undefined) curl += (G[ck] - curl) * gw;
      }
      // into torso space (the hand targets travel with the torso), and kept outside it
      _c.set(tx - this.waist.x, ty - this.waist.y, tz - this.waist.z);
      this.keepOut(_c, s);
      // smooth the hand path (in torso space) so gesture changes ease rather than snap
      if (!this.handInit) this.hand[S].copy(_c);
      else this.hand[S].lerp(_c, 1 - Math.exp(-14 * dt));
      _hw.copy(this.hand[S]); torso.localToWorld(_hw);
      _p.copy(L.pole);
      if (tg) _p.lerp(_d.set(s * 1, -0.4, -0.2), 0.5 * gw).normalize();
      _p.applyQuaternion(torso.getWorldQuaternion(_q));
      this.solve(L, _hw, _p);
      // elbow inside the body? swing the pole further out and solve again
      bones['elbow' + S].getWorldPosition(_k); torso.worldToLocal(_k);
      if (this.insideTorso(_k) < 1) { _p.copy(L.pole).lerp(_d.set(s, -0.2, 0), 0.8).normalize().applyQuaternion(_q); this.solve(L, _hw, _p); }
      // the wrist carries a soft bend; G.x* wags the hand
      bones['wrist' + S].rotation.set(0.12, 0, (G && G['x' + S] ? G['x' + S] * gw : 0) - s * 0.1);
      this.curl[S] = damp(this.curl[S], curl, 10, dt);
      for (const f of L.fingers) {
        const a = this.curl[S] * (f.thumb ? 0.6 : 1);
        bones[f.a].quaternion.setFromAxisAngle(f.axis, a * 0.8);
        bones[f.b].quaternion.setFromAxisAngle(f.axis, a * 1.1);
      }
    }
    this.handInit = true;

    // ---------------------------------------------------------------- face
    this.updateFace(dt, G, gw);
  }

  /** Two-bone IK: root bone a turns toward the solved middle joint, b toward the target; pole sets the bend plane. */
  solve(L, target, pole) {
    const B = this.rig.bones, A = B[L.a], M = B[L.b];
    A.getWorldPosition(_a);
    _b.subVectors(target, _a);
    let dist = _b.length();
    const max = (L.l1 + L.l2) * 0.999, min = Math.abs(L.l1 - L.l2) + 1e-4;
    dist = clamp(dist, min, max);
    _b.normalize();
    const along = (dist * dist + L.l1 * L.l1 - L.l2 * L.l2) / (2 * dist);
    const h = Math.sqrt(Math.max(0, L.l1 * L.l1 - along * along));
    _n.copy(pole).addScaledVector(_b, -pole.dot(_b)).normalize();
    const knee = _k.copy(_a).addScaledVector(_b, along).addScaledVector(_n, h);
    const tgt = _e.copy(_a).addScaledVector(_b, dist);
    // bend-plane normal, the same for both segments
    _c.crossVectors(_b, _n).normalize();
    this.aim(A, L.d1, _d.subVectors(knee, _a), _c, L.pole);
    M.getWorldPosition(_a);
    this.aim(M, L.d2, _d.subVectors(tgt, _a), _c, L.pole);
  }

  /** Rotate bone so its bind direction d0 (with the bend normal from pole0) maps onto world direction dir with normal nrm. */
  aim(bone, d0, dir, nrm, pole0) {
    bone.parent.getWorldQuaternion(_q2); _q2.invert();
    const d1 = dir.clone().applyQuaternion(_q2).normalize(), n1 = nrm.clone().applyQuaternion(_q2);
    n1.addScaledVector(d1, -n1.dot(d1)).normalize();
    // bind frame: d0, and the normal of the plane through d0 and the bind pole
    const p0 = pole0.clone().addScaledVector(d0, -pole0.dot(d0)).normalize();
    const n0 = new V().crossVectors(d0, p0).normalize();
    _m1.makeBasis(d0, n0, new V().crossVectors(d0, n0));
    _m2.makeBasis(d1, n1, new V().crossVectors(d1, n1));
    _m2.multiply(_m1.transpose());
    bone.quaternion.setFromRotationMatrix(_m2);
    bone.updateMatrixWorld(true);
  }

  /** <1 when a point (torso-bone space) is inside the torso's keep-out ellipsoid. */
  insideTorso(p) {
    const E = this.torsoE;
    return Math.hypot((p.x - E.c.x) / E.r.x, (p.y - E.c.y) / E.r.y, (p.z - E.c.z) / E.r.z);
  }

  /** Push a hand target out of the torso sideways (or forward, if it is meant to be in front). */
  keepOut(p, s) {
    const E = this.torsoE;
    const y = (p.y - E.c.y) / E.r.y, z = (p.z - E.c.z) / E.r.z, x = (p.x - E.c.x) / E.r.x;
    const q = x * x + y * y + z * z;
    if (q >= 1) return;
    const rest = 1 - y * y;
    if (z > 0.35) { p.z = E.c.z + E.r.z * Math.sqrt(Math.max(0, rest - x * x)) * 1.02; return; }   // reaching in front
    const side = Math.abs(x) > 0.05 ? Math.sign(x) : s;
    p.x = E.c.x + side * E.r.x * Math.sqrt(Math.max(0, rest - z * z)) * 1.02;
  }

  updateFace(dt, G, gw) {
    const r = this.rig, t = this.time;
    // blinks: every few seconds, sometimes doubled
    this.blinkT -= dt;
    if (this.blinkT <= 0) { this.blink = 0.16; this.blinkT = 2 + Math.random() * 4.5; if (Math.random() < 0.15) this.blinkT = 0.32; }
    this.blink = Math.max(0, this.blink - dt);
    const bl = this.blink > 0 ? Math.sin((1 - this.blink / 0.16) * Math.PI) : 0;
    // gaze: toward what they look at, with small saccades
    this.sacT -= dt;
    if (this.sacT <= 0) { this.sacT = 0.4 + Math.random() * 1.8; this.saccade.set((Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.08, 0); }
    const head = r.bones.head;
    for (const eye of r.eyes) {
      let gy = this.saccade.x, gx = this.saccade.y;
      if (this.look) {
        _a.copy(this.look); head.worldToLocal(_a); _a.sub(eye.pivot.position);
        gy += clamp(Math.atan2(_a.x, _a.z), -0.45, 0.45); gx += clamp(-Math.atan2(_a.y, Math.hypot(_a.x, _a.z)), -0.35, 0.3);
      }
      eye.gaze.rotation.y = damp(eye.gaze.rotation.y, gy, 25, dt);
      eye.gaze.rotation.x = damp(eye.gaze.rotation.x, gx, 25, dt);
      const lu = this.emo.lu * (1 - bl), ll = this.emo.ll * (1 - bl * 0.6);
      eye.upper.rotation.x = -1.05 * lu + eye.gaze.rotation.x * 0.5;
      eye.lower.rotation.x = 0.85 * ll + eye.gaze.rotation.x * 0.25;
    }
    const inf = r.head.morphTargetInfluences, dict = r.head.morphTargetDictionary;
    for (const m of MORPHS) {
      let v = this.morph[m];
      if (m === 'open') v = Math.max(v, this.talk, G && G.open ? G.open * gw : 0);
      inf[dict[m]] = clamp(v, 0, 1.2);
    }
  }

  /** Mouth moves for a while (the voice drives this). */
  speak(seconds) { this.talkT = Math.max(this.talkT, seconds); }
}
