/**
 * Layered theatrical animator.
 *
 * Per frame, in order:
 *   1. base clip (keyframed or procedural gait), cross-faded with the previous clip
 *   2. upper-body overlay (talk, carry, read ... on top of locomotion)
 *   3. persona/condition additive layer: posture, breathing, tremble, damage
 *   4. joint limits
 *   5. contacts: pelvis on ground / seat / bed, two-bone leg IK, flat foot planting
 *   6. interaction IK (door handles, a partner's hand)
 *   7. collision correction (arms vs torso, leg vs leg ...)
 *   8. look-at (neck, head, eyes) with saccades
 *   9. face: expressions, blinks, speech, energy droop
 *  10. secondary motion (skirts, coat tails)
 *
 * Distal joints sample the clip slightly later than proximal ones, which
 * gives overlapping action and follow-through without extra authoring.
 */
import * as THREE from 'three';
import { CLIPS, IDLES } from './clips.js';
import { NEUTRAL, quatFromDeg, HAND_SHAPES, EASE, catmull } from './pose.js';
import { gaitParams, gaitSpec, bearing } from './gait.js';
import { EXPRESSIONS, FACE_KEYS } from '../character/face.js';
import { animateFace } from '../character/faceanim.js';
import { resolveContacts, updateProxies } from '../physics/capsules.js';
import { SkirtSim, Hangings } from '../physics/secondary.js';
import { twoBoneIK, plantFoot } from './ik.js';
import { makeRng } from '../core/rng.js';

const D2R = Math.PI / 180;
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _tgt = new THREE.Vector3(), _off = new THREE.Vector3(), _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _m = new THREE.Matrix4();
const _e = new THREE.Euler();
const DELAY = {
  hips: 0, spine1: 0, spine2: 0.02, chest: 0.035, neck: 0.06, head: 0.085, clav: 0.03,
  upperArm: 0.04, foreArm: 0.075, hand: 0.11, f: 0.13, t: 0.13, thigh: 0, shin: 0.02, foot: 0.04, toe: 0.05,
};
const delayOf = (j) => DELAY[j.replace(/_[LR]$/, '').replace(/^f\d[abc]$/, 'f').replace(/^t\d$/, 't')] ?? 0;
const UPPER = (j) => /^(spine2|chest|neck|head|clav|upperArm|foreArm|hand|f\d|t\d)/.test(j);
const NO_LIMIT = new Set(['root', 'hips']);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Prepare a clip: per-joint channel arrays for fast spline sampling. */
function prepare(clip) {
  if (clip._prep) return clip._prep;
  const joints = new Set(Object.keys(NEUTRAL));
  for (const k of clip.keys) for (const [j, v] of Object.entries(k.s)) if (Array.isArray(v) && j !== 'hp' && j !== 'rot') joints.add(j);
  const vals = {};
  for (const j of joints) vals[j] = clip.keys.map((k) => k.s[j] || NEUTRAL[j] || [0, 0, 0]);
  vals.hp = clip.keys.map((k) => k.s.hp || [0, 0, 0]);
  vals.rot = clip.keys.map((k) => k.s.rot || [0, 0, 0]);
  const num = (name) => clip.keys.map((k) => k.s[name] ?? 0);
  clip._prep = { joints: [...joints], vals, seat: num('seat'), lie: num('lie'), air: clip.keys.some((k) => k.s.air) ? num('air') : null, times: clip.keys.map((k) => k.t), hands: handPaths(clip) };
  return clip._prep;
}

/** The hands' paths through space (clips.js: at, aim, fing, along): where a key says nothing, the hand is free. */
function handPaths(clip) {
  let out = null;
  for (const sd of ['L', 'R']) {
    const says = (k) => k.s.at?.[sd] || k.s.along?.[sd] !== undefined;
    if (!clip.keys.some(says)) continue;
    const near = (i, f) => { for (let d = 0; d < clip.keys.length; d++) for (const j of [i - d, i + d]) { const v = clip.keys[j]?.s[f]?.[sd]; if (v !== undefined) return v; } return null; };
    const list = (f) => (clip.keys.some((k) => k.s[f]?.[sd]) ? clip.keys.map((_, i) => near(i, f)) : null);
    (out ||= {})[sd] = { w: clip.keys.map((k) => (says(k) ? 1 : 0)), at: list('at'), aim: list('aim'), fing: list('fing'), along: clip.keys.some((k) => k.s.along?.[sd] !== undefined) ? clip.keys.map((_, i) => near(i, 'along')) : null };
  }
  return out;
}

/** Short-lived [x, y, z] triples, handed out in rotation: a pose uses under two hundred and is done with them at once. */
const RING = Array.from({ length: 1024 }, () => [0, 0, 0]); let turn = 0;
const triple = (x, y, z) => { const t = RING[turn = (turn + 1) & 1023]; t[0] = x; t[1] = y; t[2] = z; return t; };
const seg = { k: 0, u: 0 };
function findSeg(times, t, loop, dur) {
  const n = times.length;
  if (loop) t = ((t % dur) + dur) % dur;
  else t = Math.min(dur, Math.max(0, t));
  let k = 0;
  while (k < n - 2 && times[k + 1] <= t) k++;
  const span = Math.max(1e-6, times[k + 1] - times[k]);
  seg.k = k; seg.u = Math.min(1, Math.max(0, (t - times[k]) / span)); return seg;
}

function sampleChannel(arr, k, u, loop) {
  const n = arr.length;
  const m = n - 1, a = loop ? (((k - 1) % m) + m) % m : Math.max(0, k - 1), b = loop ? (((k + 2) % m) + m) % m : Math.min(m, k + 2);
  const p0 = arr[a], p1 = arr[k], p2 = arr[Math.min(m, k + 1)], p3 = arr[b];
  return triple(catmull(p0[0], p1[0], p2[0], p3[0], u), catmull(p0[1], p1[1], p2[1], p3[1], u), catmull(p0[2], p1[2], p2[2], p3[2], u));
}

/** Sample a keyframed clip into a pose record. */
export function sampleClip(clip, time, overlap = true) {
  const P = prepare(clip);
  const out = { joints: {}, hp: null, rot: null, face: {}, hands: { L: {}, R: {} }, seat: 0, lie: 0, prop: null, ik: {} };
  const ease = (k) => EASE[clip.keys[Math.min(clip.keys.length - 1, k + 1)].ease] || EASE.inOut;
  for (const j of P.joints) {
    const d = overlap ? delayOf(j) : 0;
    const { k, u } = findSeg(P.times, time - d, clip.loop, clip.dur);
    out.joints[j] = sampleChannel(P.vals[j], k, ease(k)(u), clip.loop);
  }
  const { k, u } = findSeg(P.times, time, clip.loop, clip.dur);
  const eu = ease(k)(u);
  out.hp = sampleChannel(P.vals.hp, k, eu, clip.loop);
  out.rot = sampleChannel(P.vals.rot, k, eu, clip.loop);
  out.seat = P.seat[k] + (P.seat[Math.min(P.seat.length - 1, k + 1)] - P.seat[k]) * eu;
  out.lie = P.lie[k] + (P.lie[Math.min(P.lie.length - 1, k + 1)] - P.lie[k]) * eu;
  if (P.air) out.air = Math.max(0, P.air[k] + (P.air[Math.min(P.air.length - 1, k + 1)] - P.air[k]) * eu);
  const ka = clip.keys[k], kb = clip.keys[Math.min(clip.keys.length - 1, k + 1)];
  const addW = (map, name, w) => { if (name) map[name] = (map[name] || 0) + w; };
  addW(out.face, ka.s.face || 'neutral', 1 - eu); addW(out.face, kb.s.face || 'neutral', eu);
  for (const sd of ['L', 'R']) { addW(out.hands[sd], ka.s['h' + sd] || 'relaxed', 1 - eu); addW(out.hands[sd], kb.s['h' + sd] || 'relaxed', eu); }
  out.prop = (u < 0.5 ? ka : kb).s.prop || ka.s.prop || null;
  for (const sd of ['L', 'R']) {
    const na = ka.s.ik?.[sd], nb = kb.s.ik?.[sd];
    if (na || nb) out.ik[sd] = { name: na || nb, w: (na ? 1 - eu : 0) + (nb ? eu : 0) };
    const h = P.hands?.[sd], k2 = Math.min(clip.keys.length - 1, k + 1);
    if (h) {
      const w = h.w[k] + (h.w[k2] - h.w[k]) * eu;
      if (w > 0) (out.at ||= {})[sd] = { w, abs: !!clip.abs, up: !!clip.upper && !clip.abs, p: h.at && sampleChannel(h.at, k, eu, clip.loop), aim: h.aim && sampleChannel(h.aim, k, eu, clip.loop), fing: h.fing && sampleChannel(h.fing, k, eu, clip.loop), d: h.along ? h.along[k] + (h.along[k2] - h.along[k]) * eu : null };
    }
  }
  return out;
}

function gaitRecord(spec) {
  const out = { air: spec.air || 0, joints: {}, hp: spec.hp, rot: [0, 0, 0], face: { neutral: 1 }, hands: { L: { [spec.hL]: 1 }, R: { [spec.hR]: 1 } }, seat: 0, lie: 0, prop: null, ik: {} };
  for (const [j, v] of Object.entries(spec)) if (Array.isArray(v) && j !== 'hp') out.joints[j] = v;
  for (const [j, v] of Object.entries(NEUTRAL)) if (!out.joints[j]) out.joints[j] = v;
  return out;
}

const HAND = Object.fromEntries(['L', 'R'].map((s) => [s, { f: [0, 1, 2, 3].map((i) => ['a', 'b', 'c'].map((k) => `f${i}${k}_${s}`)), t: [0, 1, 2].map((i) => `t${i}_${s}`) }]));
const _f = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], _t = [0, 0, 0, 0];
/** Linear combination of hand shapes -> finger joint angles (deg). */
function handJoints(side, weights, out) {
  const sgn = side === 'L' ? 1 : -1;
  let tot = 0;
  const f = _f, t = _t;
  for (const row of f) row.fill(0);
  t.fill(0);
  let spread = 0;
  for (const name in weights) {
    const w = weights[name];
    const s = HAND_SHAPES[name] || HAND_SHAPES.relaxed;
    tot += w;
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) f[i][k] += s.f[i][k] * w;
    for (let k = 0; k < 4; k++) t[k] += s.t[k] * w;
    spread += s.spread * w;
  }
  if (tot <= 0) return;
  for (let i = 0; i < 4; i++) {
    const sp = (1.5 - i) * spread / tot * 0.6;
    const K = HAND[side].f[i];
    out[K[0]] = triple(sp, 0, -sgn * f[i][0] / tot);
    out[K[1]] = triple(0, 0, -sgn * f[i][1] / tot);
    out[K[2]] = triple(0, 0, -sgn * f[i][2] / tot);
  }
  const K = HAND[side].t;
  out[K[0]] = triple(t[0] / tot, 0, sgn * t[1] / tot);
  out[K[1]] = triple(t[2] / tot, 0, 0);
  out[K[2]] = triple(t[3] / tot, 0, 0);
}

export class Animator {
  constructor(char, opts = {}) {
    this.char = char;
    this.time = 0;
    this.base = null;
    this.prev = null;
    this.overlay = null;
    this.fadeDur = 0.3;
    this.fadeT = 1;
    this.speed = 1;
    this.env = opts.env || { ground: () => ({ y: 0, n: new THREE.Vector3(0, 1, 0) }), seatY: 0.46, surfaceY: 0, targets: {} };
    this.moveRoot = false; // lab treadmill by default
    this.overlap = true;
    this.correct = true;
    this.ik = true;
    this.secondaryOn = true;
    this.look = { target: null, weight: 0, yaw: 0, pitch: 0 };
    this.faceOverride = null;
    this.face = Object.fromEntries(FACE_KEYS.map((k) => [k, EXPRESSIONS.neutral[k]]));
    this.blink = { t: 0, next: 2, v: 0 };
    this.saccade = { t: 0, next: 1, x: 0, y: 0 };
    this.rng = makeRng(char.dna.seed + 777);
    this.shift = 0;
    this.props = { L: null, R: null };
    this.stats = { contacts: 0, worst: 0 };
    this.skirt = new SkirtSim(char);
    this.hangings = new Hangings(char);
    const cape = char.dna.outfit.find((g) => g.type === 'cape');
    this.manner = cape && (cape.style === 'long' || cape.style === 'poncho') ? 'cloaked' : bearing(char.dna);
    this.cane = char.hasCane ? { pos: new THREE.Vector3(), q: new THREE.Quaternion(), w: 0, ready: false } : null;
    this.extraLimitsOff = false;
    this.manual = null; // manual joint overrides (deg) for extreme-pose tests
    this.updateGait();
    this.play('idle', { fade: 0 });
  }

  updateGait() {
    this.gaitWalk = gaitParams(this.char.dna, 0);
    this.gaitRun = gaitParams(this.char.dna, 1);
    this._stride = {};
  }

  /** The clip actually played: standing differs by trade. */
  _own(clip) { return clip === CLIPS.idle ? IDLES[this.manner] || clip : clip; }

  clipDur(clip) {
    clip = this._own(clip);
    if (clip.gait) { const g = clip.gait === 'run' ? this.gaitRun : this.gaitWalk; return 1 / g.cadence; }
    return clip.dur;
  }

  play(name, { fade = 0.3, speed = 1, from = 0 } = {}) {
    const clip = CLIPS[name];
    if (!clip) return;
    if (this.base && fade > 0) {
      this.prev = { ...this.base };
      this.fadeDur = fade;
      this.fadeT = 0;
    } else { this.prev = null; this.fadeT = 1; }
    this.base = { name, clip, t: from, speed };
    this._yawApplied = 0;
    if (fade === 0) { this.skirt.reset(); this.hangings.reset(); if (this.cane) this.cane.ready = false; }
  }

  setOverlay(name, fade = 0.3) {
    if (!name) { if (this.overlay) this.overlay.target = 0; return; }
    const clip = CLIPS[name];
    if (!clip) return;
    if (this.overlay && this.overlay.name === name) { this.overlay.target = 1; return; }
    this.overlay = { name, clip, t: 0, w: this.overlay?.w || 0, target: 1, fade };
  }

  /** Evaluate a layer record for clip state. */
  _evalLayer(L) {
    const clip = this._own(L.clip);
    if (clip.spin && L.t >= clip.dur - 1e-3) { const r = sampleClip(clip, clip.dur, false); r.rot = [0, 0, 0]; return r; } // once round is no turn at all
    if (clip.gait) {
      const g = clip.gait === 'run' ? this.gaitRun : this.gaitWalk;
      const dur = this.clipDur(clip);
      const phase = ((L.t / dur) % 1 + 1) % 1;
      const rec = gaitRecord(gaitSpec(phase, g));
      rec.gait = { phase, g, dur };
      return rec;
    }
    return sampleClip(clip, L.t, this.overlap);
  }

  /** Forward distance per gait cycle, measured by forward kinematics on this body (feet don't skate). */
  strideLength(kind) {
    if (this._stride[kind]) return this._stride[kind];
    const g = kind === 'run' ? this.gaitRun : this.gaitWalk;
    const B = this.char.rig.bones;
    const zAt = (phase) => {
      const rec = gaitRecord(gaitSpec(phase, g));
      this._applyJoints(rec.joints, null, 1);
      B.root.updateMatrixWorld(true);
      const p = B.foot_L.getWorldPosition(new THREE.Vector3());
      return this.char.group.worldToLocal(p).z;
    };
    const d = Math.max(0.05, zAt(0.02) - zAt(0.5));
    this._stride[kind] = d * 2;
    return d * 2;
  }

  _applyJoints(joints, quats, w) {
    const B = this.char.rig.bones;
    for (const [j, v] of Object.entries(joints)) {
      const b = B[j];
      if (!b) continue;
      quatFromDeg(v, b.quaternion);
    }
  }

  update(dt) {
    const ch = this.char, B = ch.rig.bones, M = ch.M, H = M.H;
    const sdt = dt * this.speed;
    this.time += sdt;
    // --- advance layers ---
    let rootAdvance = 0, rootYaw = 0;
    if (this.base) {
      const c = this._own(this.base.clip), dur = this.clipDur(c);
      const before = this.base.t;
      this.base.t += sdt * this.base.speed;
      if (!c.loop && this.base.t > dur) this.base.t = dur;
      if (c.gait) rootAdvance = (this.strideLength(c.gait) / dur) * sdt * this.base.speed;
      if (c.rootYaw && !c.loop) {
        const f = (t) => EASE.inOut(Math.min(1, Math.max(0, t / dur)));
        rootYaw = (f(this.base.t) - f(before)) * c.rootYaw * D2R;
      }
    }
    if (this.prev) this.prev.t += sdt * this.prev.speed;
    this.fadeT = Math.min(1, this.fadeT + (this.fadeDur > 0 ? sdt / this.fadeDur : 1));
    if (this.fadeT >= 1) this.prev = null;
    if (this.overlay) {
      this.overlay.t += sdt;
      const k = this.overlay.fade > 0 ? sdt / this.overlay.fade : 1;
      this.overlay.w += Math.sign(this.overlay.target - this.overlay.w) * Math.min(Math.abs(this.overlay.target - this.overlay.w), k);
      if (this.overlay.w <= 0 && this.overlay.target === 0) this.overlay = null;
    }

    // --- evaluate ---
    const A = this._evalLayer(this.base);
    const fw = this.prev ? EASE.inOut(this.fadeT) : 1;
    const P = this.prev ? this._evalLayer(this.prev) : null;
    const O = this.overlay ? this._evalLayer(this.overlay) : null;
    const ow = O ? EASE.inOut(this.overlay.w) : 0;

    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
    // hand shapes
    for (const rec of [A, P, O]) if (rec) for (const sd of ['L', 'R']) handJoints(sd, rec.hands[sd], rec.joints);
    // every body joint is written every frame (unkeyed joints return to neutral), so nothing
    // from a previous clip or the whole-body rotation can accumulate
    if (!this._bodyJoints) this._bodyJoints = ch.rig.list.map((b) => b.name).filter((n) => n !== 'root' && !/^(sk\d|sc\d|bag|cane|hair|jaw|eye_|lid|brow_)/.test(n)), this._upper = new Set(this._bodyJoints.filter(UPPER));
    // (every joint a clip can name is one of these)
    const addit = this._additive(A, P, fw); this._weight(dt, addit, seat0(A), !!A.gait);
    for (const j of this._bodyJoints) {
      const b = B[j];
      if (!b) continue;
      quatFromDeg(A.joints[j] || NEUTRAL[j] || [0, 0, 0], qa);
      if (P) { quatFromDeg(P.joints[j] || NEUTRAL[j] || [0, 0, 0], qb); qa.copy(qb.slerp(qa, fw)); }
      if (O && this._upper.has(j)) {
        const wj = j.startsWith('spine2') ? ow * 0.5 : ow;
        quatFromDeg(O.joints[j] || NEUTRAL[j] || [0, 0, 0], qb);
        qa.slerp(qb, wj);
      }
      if (addit[j]) qa.multiply(quatFromDeg(addit[j], qb));
      if (this.manual && this.manual[j]) quatFromDeg(this.manual[j], qa);
      b.quaternion.copy(qa);
    }
    // whole-body rotation and hips offset
    const rot = lerp3(P ? P.rot : A.rot, A.rot, fw);
    if (this.env.tilt) { const q = this.env.tilt; rot[0] += q[0]; rot[1] += q[1]; rot[2] += q[2]; } // how the whole of her hangs or leans, whatever she is doing (move/)
    const hp = lerp3(P ? P.hp : A.hp, A.hp, fw);
    B.hips.quaternion.premultiply(quatFromDeg(rot, qb));
    const rest = ch.rig.restOffsets.hips;
    B.hips.position.set(rest[0] + hp[0] * H, rest[1] + hp[1] * H, rest[2] + hp[2] * H);
    const seat = lerp(P ? P.seat : A.seat, A.seat, fw);
    const lie = lerp(P ? P.lie : A.lie, A.lie, fw);

    // --- limits ---
    if (!this.extraLimitsOff) this._clampLimits();
    B.root.updateMatrixWorld(true);

    // --- contacts: pelvis height from feet / seat / lying surface ---
    this._contacts(A, P, fw, seat, lie, dt);

    if (this.env.reach && this.ik) this._reach(this.env.reach);

    // --- interaction IK (hands) ---
    const ikRec = O && ow > 0.5 ? O : A;
    for (const sd of ['L', 'R']) {
      const want = ikRec.ik[sd];
      const tgt = want && this.env.targets?.[want.name];
      if (tgt && this.ik) {
        const hand = B['hand_' + sd];
        const sock = ch.sockets['hand_' + sd];
        const sw = sock.pos.clone().applyMatrix4(hand.matrixWorld).sub(hand.getWorldPosition(new THREE.Vector3()));
        twoBoneIK(B['upperArm_' + sd], B['foreArm_' + sd], hand, tgt.clone().sub(sw), -1, want.w * fw);
      }
    }

    if (this.cane) this._holdCane(A, O && ow > 0.3 ? O : null, seat, lie);

    // --- collision correction ---
    if (this.correct) this.stats.worst = resolveContacts(ch, 3);
    else this.stats.worst = 0;
    // hands that have somewhere to be: after the arms have been kept out of the body, layer by layer
    if (P?.at) this._place(P.at, 1 - fw);
    if (A.at) this._place(A.at, fw * (1 - ow));
    if (O?.at) this._place(O.at, ow);
    // legs may have been nudged: re-plant feet
    if (this.ik && lie < 0.5 && this.correct && !this.env.loose) this._footIK(A, P, fw, 1 - lie, true);

    // --- look-at, face ---
    this._lookAt(dt);
    const faceW = this._faceWeights(A, P, fw, O, ow);
    this._face(faceW, dt, (O && O.clip?.talk) || this.base.clip.talk || (O && this.overlay.clip.talk));
    // props from clips
    const propRec = O && ow > 0.5 ? this.overlay.clip : this.base.clip;
    const pr = O && ow > 0.5 ? O.prop : A.prop;
    this.props = { L: pr?.L ?? null, R: pr?.R ?? null, B: pr?.B ?? null };
    void propRec;

    // --- secondary motion ---
    B.root.updateMatrixWorld(true);
    updateProxies(ch);
    if (this.cane) this._placeCane(dt);
    if (this.secondaryOn) { const h = Math.min(dt, 1 / 30) || 1 / 60; this.skirt.update(h, dt || h); this.hangings.update(h, dt || h); }
    // energy flicker
    const e = ch.dna.condition.energy;
    const flick = e < 0.3 ? (this.rng.next() < 0.06 ? 0.4 : 1) : 1;
    const pulse = this.base.clip.recharge ? 0.75 + 0.25 * Math.sin(this.time * 3) : 1;
    ch.setEnergy(e, flick * pulse);

    // --- root motion ---
    if (this.moveRoot) {
      ch.group.rotation.y += rootYaw;
      const fwd = new THREE.Vector3(Math.sin(ch.group.rotation.y), 0, Math.cos(ch.group.rotation.y));
      ch.group.position.addScaledVector(fwd, rootAdvance);
    }
    this.rootAdvance = rootAdvance;
    this.lastRecord = A;
    B.root.updateMatrixWorld(true);
    if (!this.env.loose) this._floorClamp();
    ch.group.updateMatrixWorld(true);
    updateProxies(ch);
    ch.pushout?.update();
  }

  /** Put the palms where a clip says, and turn the hands so that what they hold points where it should. */
  _place(rec, w) {
    if (w < 0.01) return;
    const ch = this.char, B = ch.rig.bones, root = ch.group.matrixWorld, k = ch.M.H / 1.72;
    // small habits are written for someone standing: seated, they go down with the chest
    let sit = 0; if (rec.R?.up || rec.L?.up) { sit = _off.setFromMatrixPosition(B.chest.matrixWorld).applyMatrix4(_m.copy(root).invert()).y - ch.M.Y.chest; if (sit > -0.12) sit = 0; }
    const order = rec.R && rec.R.d !== null ? ['L', 'R'] : ['R', 'L']; // whoever holds the tool goes first
    for (const sd of order) {
      const h = rec[sd]; if (!h) continue;
      const hand = B['hand_' + sd], up = B['upperArm_' + sd], lo = B['foreArm_' + sd], sock = ch.sockets['hand_' + sd].pos, W = w * h.w;
      if (h.d !== null) { // on the other hand's tool
        const o = sd === 'L' ? 'R' : 'L'; _z.set(0, 0, 1).transformDirection(B['hand_' + o].matrixWorld);
        _tgt.copy(ch.sockets['hand_' + o].pos).applyMatrix4(B['hand_' + o].matrixWorld).addScaledVector(_z, h.d);
      } else { const s = h.abs ? 1 : k; _tgt.set(h.p[0] * s, h.p[1] * s + (h.up ? sit : 0), h.p[2] * s).applyMatrix4(root); _z.set(0, 0, 0); if (h.aim) _z.fromArray(h.aim).transformDirection(root); }
      // the hand's own turn first, then the arm that carries it there (twice: turning moves the wrist)
      hand.getWorldQuaternion(_q0);
      if (h.aim && h.d !== null) _z.fromArray(h.aim).transformDirection(root);
      if (h.fing && _z.lengthSq() > 0.1) { _y.fromArray(h.fing).transformDirection(root).negate(); _y.addScaledVector(_z, -_y.dot(_z)).normalize(); _x.crossVectors(_y, _z); _q1.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
      else if (_z.lengthSq() > 0.1) { _x.set(0, 0, 1).applyQuaternion(_q0); _q1.setFromUnitVectors(_x, _z).multiply(_q0); }
      else _q1.copy(_q0);
      _q0.slerp(_q1, W);
      _off.copy(sock).applyQuaternion(_q0);
      twoBoneIK(up, lo, hand, _tgt.sub(_off), -1, W);
      lo.getWorldQuaternion(_q1).invert(); hand.quaternion.copy(_q1.multiply(_q0)); hand.updateMatrixWorld(true);
    }
  }

  /** Persona and condition: posture, breathing, tremble, damage. Degrees, applied multiplicatively. */
  _additive(A, P, fw) {
    const d = this.char.dna, ps = d.persona, b = d.body, c = d.condition;
    const out = {};
    const isGait = !!A.gait;
    const lying = A.lie > 0.5;
    if (lying) return out;
    const tired = 1 - Math.min(1, c.energy * 1.25);
    const pw = isGait ? 0.35 : 1;
    const t = this.time;
    const breath = Math.sin(t * (2 * Math.PI) / (3.6 - ps.vigor + tired));
    const relaxed = isGait || this.base.name === 'idle';
    if (relaxed) { const o = this.char.armOut - 4; out.upperArm_L = [0, 0, o]; out.upperArm_R = [0, 0, -o]; }
    const slouch = (-b.posture * 6 + ps.age * 6 + tired * 6 + ps.anxiety * 3) * pw;
    out.spine1 = [slouch * 0.4, 0, 0];
    out.spine2 = [slouch * 0.3, 0, 0];
    out.chest = [slouch * 0.2 - breath * 1.3, 0, 0];
    if (bearing(d) === 'elder') { out.spine2 = [slouch * 0.3 + 9, 0, 0]; out.chest[0] += 7; }
    out.neck = [slouch * 0.2 - ps.confidence * 3 * pw - (bearing(d) === 'elder' ? 5 : 0), 0, 0];
    out.head = [(-ps.confidence * 4 + ps.anxiety * 4 + tired * 6) * pw - breath * 0.6, 0, 0];
    const shrug = (ps.anxiety * 4 - ps.confidence * 2 + tired * 3) * pw + breath * 1.4;
    out.clav_L = [0, 0, shrug]; out.clav_R = [0, 0, -shrug];
    // tremble: failing energy, anxiety, age
    const tr = Math.max(0, 0.45 - c.energy) * 2 * 1.6 + ps.anxiety * 0.25 + ps.age * 0.3;
    if (tr > 0.05) {
      const n = (k) => Math.sin(t * 47 + k * 11.3) * 0.6 + Math.sin(t * 31 + k * 5.1) * 0.4;
      out.hand_L = [n(1) * tr, 0, n(2) * tr * 1.5];
      out.hand_R = [n(3) * tr, 0, n(4) * tr * 1.5];
      out.head[1] = n(5) * tr * 0.5;
      out.foreArm_L = [n(6) * tr * 0.6, 0, 0];
      out.foreArm_R = [n(7) * tr * 0.6, 0, 0];
    }
    // damaged right arm hangs lower and stiffer
    if (c.armDamage > 0) { out.upperArm_R = [c.armDamage * 8, 0, c.armDamage * 3 + (out.upperArm_R?.[2] || 0)]; out.clav_R = [0, 0, -shrug - c.armDamage * 6]; }
    // damaged left knee: weight shifts onto the right leg when standing
    if (c.legDamage > 0 && !isGait) { out.shin_L = [c.legDamage * 10, 0, 0]; }
    return out;
  }

  /**
   * Weight: what the body does with a change of speed or direction, whoever is steering it. It leans into a turn and
   * into a start, rocks back over the heels at a stop, and comes to rest with one small overshoot. Head and eyes stay level.
   */
  _weight(dt, out, off, gait) {
    const g = this.char.group, w = (this._w ||= { x: g.position.x, z: g.position.z, yaw: g.rotation.y, v: 0, a: 0, t: 0, lean: 0, dl: 0, bank: 0, db: 0 });
    if (dt <= 0) return;
    const y = g.rotation.y, dx = g.position.x - w.x, dz = g.position.z - w.z, v = (dx * Math.sin(y) + dz * Math.cos(y)) / dt, dy = Math.atan2(Math.sin(y - w.yaw), Math.cos(y - w.yaw)) / dt;
    w.x = g.position.x; w.z = g.position.z; w.yaw = y;
    if (Math.abs(v) > 9 || off || this.env.loose) { w.v = 0; w.a = w.t = 0; } else { const k = 1 - Math.exp(-dt * 12), nv = w.v + (v - w.v) * k; w.a = (nv - w.v) / dt; w.v = nv; w.t += (Math.max(-6, Math.min(6, dy)) - w.t) * k; }
    const H = Math.min(dt, 0.05), lt = Math.max(-9, Math.min(9, w.a * 1.5)), bt = Math.max(-8, Math.min(8, w.t * (0.5 + w.v) * 1.1)), n = Math.ceil(H / 0.017), h = H / n;
    for (let i = 0; i < n; i++) { w.dl += ((lt - w.lean) * 90 - w.dl * 11) * h; w.lean += w.dl * h; w.db += ((bt - w.bank) * 90 - w.db * 13) * h; w.bank += w.db * h; }
    if (Math.abs(w.lean) + Math.abs(w.bank) < 0.05) return;
    const add = (j, x, z, yaw = 0) => { const o = (out[j] ||= [0, 0, 0]); o[0] += x; o[1] += yaw; o[2] += z; };
    add('spine1', w.lean * 0.6, -w.bank * 0.5); add('spine2', w.lean * 0.35, -w.bank * 0.35, w.bank * 0.4); add('chest', w.lean * 0.15, -w.bank * 0.2, w.bank * 0.3); add('neck', -w.lean * 0.45, w.bank * 0.35, w.bank * 0.5); add('head', -w.lean * 0.45, w.bank * 0.45, w.bank * 0.7);
    if (!gait) { add('upperArm_L', -w.lean * 0.9, Math.abs(w.lean) * 0.35); add('upperArm_R', -w.lean * 0.9, -Math.abs(w.lean) * 0.35); }
  }

  _clampLimits() {
    const B = this.char.rig.bones, L = this.char.rig.limits;
    const e = _e;
    if (this._limitsOf !== L) { this._limitsOf = L; this._limits = null; } // rebuilt character
    this._limits ||= Object.entries(L).filter(([name]) => !NO_LIMIT.has(name) && !name.startsWith('sk')).map(([name, lim]) => ({ b: B[name], lim }));
    if (this._chin === undefined) this._chin = /full|long|great|forked/.test(this.char.dna.hair?.beard || '') ? 0.21 : 0; // a big beard stops the chin before it is buried in the shirt
    for (const { b, lim } of this._limits) {
      e.setFromQuaternion(b.quaternion, 'XYZ');
      const x = Math.min(this._chin && (b === B.neck || b === B.head) ? this._chin : lim.x[1], Math.max(lim.x[0], e.x));
      const y = Math.min(lim.y[1], Math.max(lim.y[0], e.y));
      const z = Math.min(lim.z[1], Math.max(lim.z[0], e.z));
      if (x !== e.x || y !== e.y || z !== e.z) { e.set(x, y, z, 'XYZ'); b.quaternion.setFromEuler(e); }
    }
  }

  /** Sole contact points of a foot in world space. */
  /** Hard floor: whatever the blend between standing, seated and lying, no sole goes below ground. */
  _floorClamp() {
    const B = this.char.rig.bones;
    let under = 0;
    for (const sd of ['L', 'R']) for (const p of this._sole(sd)) under = Math.max(under, this.env.ground(p.x, p.z).y - p.y);
    if (under > 0) { B.hips.position.y += under; this.shift += under; B.root.updateMatrixWorld(true); }
  }

  _sole(side, out = []) {
    const ch = this.char, M = ch.M, f = ch.rig.bones['foot_' + side];
    const heel = new THREE.Vector3(0, -M.ankleH, -M.heel * 0.7).applyMatrix4(f.matrixWorld);
    const ball = new THREE.Vector3(0, -M.ankleH, M.footLen * 0.62).applyMatrix4(f.matrixWorld);
    const toe = new THREE.Vector3(0, -M.ankleH * 0.22, M.footLen * 0.26).applyMatrix4(ch.rig.bones['toe_' + side].matrixWorld);
    out.length = 0; out.push(heel, ball, toe);
    return out;
  }

  _footState(side) {
    const pts = this._sole(side);
    let lowest = Infinity, gy = 0, n = new THREE.Vector3(0, 1, 0);
    const mid = pts[0].clone().add(pts[1]).multiplyScalar(0.5);
    const g = this.env.ground(mid.x, mid.z);
    gy = g.y; n = g.n;
    for (const p of pts) {
      const gp = this.env.ground(p.x, p.z);
      lowest = Math.min(lowest, p.y - gp.y);
    }
    return { gap: lowest, gy, n, mid };
  }

  _contacts(A, P, fw, seat, lie, dt) {
    const ch = this.char, B = ch.rig.bones;
    if (this.env.loose) { this.shift += (0 - this.shift) * (dt > 0 ? Math.min(1, dt * 18) : 1); B.hips.position.y += this.shift; B.root.updateMatrixWorld(true); return; } // off the ground: the mover says how high
    const feetW = Math.max(0, 1 - seat - lie);
    let shiftFeet = 0, shiftSeat = 0, shiftLie = 0;
    // feet: lift is relative to the lower foot (what the animation intends), target = ground + lift
    const fl = this._footState('L'), fr = this._footState('R');
    const lowFK = Math.min(fl.gap, fr.gap);
    shiftFeet = -lowFK;
    if (seat > 0) {
      updateProxies(ch);
      const pel = ch.proxies.find((p) => p.name === 'pelvis');
      const bottom = Math.min(pel.wa.y, pel.wb.y) - pel.r - pel.cloth * 0.5;
      shiftSeat = (this.env.seatY ?? 0.46) - bottom;
    }
    if (lie > 0) {
      updateProxies(ch);
      let low = Infinity;
      for (const p of ch.proxies) low = Math.min(low, Math.min(p.wa.y, p.wb.y) - p.r - p.cloth);
      shiftLie = (this.env.surfaceY ?? 0) - low;
    }
    const air = (this._air = (A.air || 0) * fw * ch.M.H * feetW);
    const target = (shiftFeet + air) * feetW + shiftSeat * seat + shiftLie * lie;
    // gentle temporal smoothing of the feet term only (stairs), none while scrubbing
    if (dt > 0 && feetW > 0.99) this.shift += (target - this.shift) * Math.min(1, dt * (air > 0 || A.gait?.g.run ? 26 : 14));
    else this.shift = target;
    B.hips.position.y += this.shift;
    B.root.updateMatrixWorld(true);
    this._floorClamp();
    if (this.ik && lie < 0.99) this._footIK(A, P, fw, 1 - lie, false);
  }

  /** Hands and feet on real edges: env.reach = { hand_L: { p, w }, foot_R: ... }, in the world (feet: where the sole goes). */
  _reach(R) {
    const ch = this.char, B = ch.rig.bones;
    if ((this.base.name === 'zip' || R.hung) && R.hand_L && R.hand_R) { // hanging by the hands: if the arms are too short for where she is, it is she who goes up
      for (let k = 0; k < 2; k++) {
        this._arms(R); _off.set(0, 0, 0); for (const sd of ['L', 'R']) _off.add(R['hand_' + sd].p).sub(_tgt.copy(ch.sockets['hand_' + sd].pos).applyMatrix4(B['hand_' + sd].matrixWorld));
        _off.multiplyScalar(0.5); if (_off.lengthSq() > 0.12) break; B.hips.parent.getWorldQuaternion(_q0); B.hips.position.add(_off.applyQuaternion(_q0.invert())); B.root.updateMatrixWorld(true);
      }
    }
    this._arms(R);
    for (const sd of ['L', 'R']) {
      const f = R['foot_' + sd];
      if (f?.w > 0.01) { const foot = B['foot_' + sd]; twoBoneIK(B['thigh_' + sd], B['shin_' + sd], foot, f.p.clone().setY(f.p.y + ch.M.ankleH), 1, f.w); if (f.n) { const q = new THREE.Quaternion(); ch.group.getWorldQuaternion(q); plantFoot(foot, q, f.n, f.w); } }
    }
  }

  _arms(R) {
    const ch = this.char, B = ch.rig.bones;
    for (const sd of ['L', 'R']) { const h = R['hand_' + sd];
      if (h?.w > 0.01) { const hand = B['hand_' + sd], sw = ch.sockets['hand_' + sd].pos.clone().applyMatrix4(hand.matrixWorld).sub(hand.getWorldPosition(new THREE.Vector3())); twoBoneIK(B['upperArm_' + sd], B['foreArm_' + sd], hand, h.p.clone().sub(sw), -1, h.w); }
    }
  }

  _footIK(A, P, fw, w, settleOnly) {
    const ch = this.char, B = ch.rig.bones;
    const sL = this._footState('L'), sR = this._footState('R');
    const low = Math.min(sL.gap, sR.gap);
    const yawQ = new THREE.Quaternion();
    ch.group.getWorldQuaternion(yawQ);
    for (const [sd, st] of [['L', sL], ['R', sR]]) {
      // animation's intended lift above the supporting foot
      const lift = Math.max(0, st.gap - Math.max(0, low) + (this._air || 0));
      let planted = 1 - sstep(0.008, 0.05, lift);
      if (A.gait) {
        const p = sd === 'L' ? A.gait.phase : (A.gait.phase + 0.5) % 1;
        planted = Math.min(planted, 1 - sstep(0.56, 0.64, p) + sstep(0.94, 0.99, p));
      }
      const want = settleOnly ? Math.max(0, st.gap) : lift;
      const dy = want - st.gap;
      if (Math.abs(dy) > 1e-4) {
        const foot = B['foot_' + sd];
        const tgt = foot.getWorldPosition(new THREE.Vector3());
        tgt.y += dy;
        twoBoneIK(B['thigh_' + sd], B['shin_' + sd], foot, tgt, 1, w);
      }
      if (!settleOnly) plantFoot(B['foot_' + sd], yawQ, st.n, planted * w * 0.9);
    }
  }

  /**
   * The walking stick. While standing or walking the right hand rests on it: it is set down with the
   * left foot and leaned on. With busy hands it hooks over the hip, seated it stands by the knee.
   */
  _holdCane(A, O, seat, lie) {
    const ch = this.char, H = ch.M.H, C = this.cane, B = ch.rig.bones, root = ch.group.matrixWorld;
    const len = H * 0.47, name = this.base.name, top = (C.top ||= new THREE.Vector3()), tip = (C.tip ||= new THREE.Vector3());
    const side = -(ch.M.shoulderX + Math.sin(ch.armOut * D2R) * 0.3 * H + 0.012 * H);
    const busy = O || (name !== 'idle' && !A.gait && name !== 'sit') || (A.gait && A.gait.g.run) || lie > 0.05;
    let w = busy ? 0 : 1;
    if (lie > 0.4) { top.set(-H * 0.32, 0.02 * H, H * 0.1); tip.set(-H * 0.26, 0.012 * H, -H * 0.36); }
    else if (seat > 0.5 || name === 'sit') { top.set(-H * 0.1, len, H * 0.27); tip.set(-H * 0.105, 0.0, H * 0.3); w *= name === 'sit' && seat > 0.9 ? 1 : 0; }
    else if (busy) { const y = B.hips.position.y + 0.03 * H; top.set(-ch.M.pelvisW * 0.7 - 0.035 * H, y, 0.02 * H); tip.set(-ch.M.pelvisW * 0.7 - 0.045 * H, y - len * 0.97, -0.1 * H); }
    else if (A.gait) {
      // planted while the left foot stands, swung forward with it
      const p = A.gait.phase, amp = 0.055 * H, st = p < 0.6 ? p / 0.6 : 0, sw = p >= 0.6 ? (p - 0.6) / 0.4 : 0;
      const z = p < 0.6 ? lerp(amp, -amp, st) : lerp(-amp, amp, sw * sw * (3 - 2 * sw)), up = p >= 0.6 ? 0.03 * H * Math.sin(sw * Math.PI) : 0;
      tip.set(side + 0.004 * H, up, 0.1 * H + z * 1.5); top.set(side, len + up, 0.085 * H + z * 0.55);
    } else { tip.set(side - 0.012 * H, 0, 0.17 * H); top.set(side, len, 0.125 * H); }
    C.w += (w - C.w) * 0.2; if (!C.ready) C.w = w;
    if (C.w > 0.02 && this.ik) {
      const hand = B.hand_R, sock = ch.sockets.hand_R, off = sock.pos.clone().applyMatrix4(hand.matrixWorld).sub(hand.getWorldPosition(new THREE.Vector3()));
      const t = top.clone(); t.y += 0.02 * H;
      twoBoneIK(B.upperArm_R, B.foreArm_R, hand, t.applyMatrix4(root).sub(off), -1, C.w);
      const f = {}; handJoints('R', { grip: 1 }, f);
      for (const j in f) if (B[j]) B[j].quaternion.slerp(quatFromDeg(f[j], new THREE.Quaternion()), C.w);
    }
  }
  _placeCane(dt) {
    const C = this.cane, ch = this.char, b = ch.rig.bones.cane; if (!C.top) return;
    if (C.w > 0.5) { // the hand went where it could: the stick goes with it, its foot stays put
      const g = ch.sockets.hand_R.pos.clone().applyMatrix4(ch.rig.bones.hand_R.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(ch.group.matrixWorld).invert());
      g.y -= 0.012 * ch.M.H; C.top.lerp(g, C.w);
      const len = 0.47 * ch.M.H, d = Math.hypot(g.x - C.tip.x, g.z - C.tip.z);
      C.tip.y = Math.max(C.tip.y, C.top.y - Math.sqrt(Math.max(0, len * len - d * d)));
    }
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), C.top.clone().sub(C.tip).normalize());
    const k = C.ready && dt > 0 && C.w < 0.95 ? Math.min(1, dt * 9) : 1;
    C.pos.lerp(C.top, k); C.q.slerp(q, k); C.ready = true;
    b.position.copy(C.pos); b.quaternion.copy(C.q); b.updateMatrixWorld(true);
  }

  _lookAt(dt) {
    const ch = this.char, B = ch.rig.bones;
    const L = this.look;
    let yaw = 0, pitch = 0;
    if (L.target && L.weight > 0) {
      const chestQ = B.neck.parent.getWorldQuaternion(new THREE.Quaternion());
      const eyes = B.head.getWorldPosition(new THREE.Vector3());
      eyes.y += ch.M.headH * 0.3;
      const d = L.target.clone().sub(eyes).applyQuaternion(chestQ.invert());
      yaw = Math.atan2(d.x, d.z);
      pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z));
      yaw = Math.max(-1.25, Math.min(1.25, yaw)) * L.weight;
      pitch = Math.max(-0.6, Math.min(this._chin ? 0.2 : 0.7, pitch)) * L.weight;
    }
    const k = dt > 0 ? Math.min(1, dt * 7) : 1;
    L.yaw += (yaw - L.yaw) * k;
    L.pitch += (pitch - L.pitch) * k;
    const q = new THREE.Quaternion();
    B.neck.quaternion.multiply(quatFromDeg([L.pitch * 0.35 / D2R, L.yaw * 0.4 / D2R, 0], q));
    B.head.quaternion.multiply(quatFromDeg([L.pitch * 0.55 / D2R, L.yaw * 0.6 / D2R, 0], q));
    B.neck.updateMatrixWorld(true);
  }

  _faceWeights(A, P, fw, O, ow) {
    if (this.faceOverride) return { [this.faceOverride]: 1 };
    const w = {};
    const add = (rec, k) => { if (!rec) return; for (const [n, v] of Object.entries(rec.face)) w[n] = (w[n] || 0) + v * k; };
    add(A, fw * (1 - ow)); add(P, (1 - fw) * (1 - ow)); add(O, ow);
    return w;
  }

  _face(weights, dt, talking) { animateFace(this, weights, dt, talking); }

  /** Jump to a time without blending (scrubbing, validation). */
  seek(name, t, settle = 0) {
    if (!this.base || this.base.name !== name) this.play(name, { fade: 0 });
    this.base.t = t;
    this.prev = null;
    this.fadeT = 1;
    this.update(0);
    // let secondary motion (skirts) settle at this frame
    for (let i = 0; i < settle; i++) { this.skirt.update(1 / 30); this.hangings.update(1 / 30); }
    if (settle) { this.char.group.updateMatrixWorld(true); updateProxies(this.char); this.char.pushout?.update(); }
  }
}

const seat0 = (A) => A.seat > 0.2 || A.lie > 0.2;
function lerp(a, b, t) { return a + (b - a) * t; }
function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
