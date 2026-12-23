// Recall: the memories from before the Spire, staged in the engine. Kael opens them from the things he keeps in
// his room (game/hub.js): the drawing, the tin, the lamp, the gloves. Each is a short scene on its own set
// (world/before.js) with the people from before (char/before.js), played as a script of beats: cards, lines,
// narration, choices, a shot, a walk, a pose.
//
// THE WORDS ARE CANON. Every line, caption, narration and choice below is quoted from the old game's scripts
// (sootborn: cinema.js PROLOGUE_A/B for the First Fire and Last Bell, issue/story.js for the Table, ff.js for
// the Drill); nothing is new in Kael's voice. The staging (where people stand, the shots, the drill as a thing you
// play) is OURS. The card titles are canon's.
import { lean as leanScene } from '../render/lean.js';
import { onSkin, chalkMat, sunMark, RAYS, straps, shins, blindfold, strand, lipsOf } from './onbody.js';
import { ELEVEN_SEEN } from './glimpse.js';
import { Voice } from './voice.js';
import { Audio } from './audio.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCharacterAsync } from '../char/builder.js';
import { Baked } from '../char/baked.js';
import { join, cloneCharacter } from '../char/crowd.js';
import { Animator } from '../anim/animator.js';
import { walking, WALKING } from '../anim/gait.js';
import { BEFORE } from '../char/before.js';
import { guardPose } from '../anim/moves.js';
import { buildSquare, buildBay, buildPumpRoom, buildK7 } from '../world/before.js';
import { washerGeo } from '../world/washer.js';

// what each memory is, for the hub and the ledger
export const BEFORE_MEMORIES = [
  { id: 'firstfire', at: 0, name: 'The First Fire', when: 'Eleven months before the furnace' },
  { id: 'serenline', at: 0, name: 'Seren and the Line', when: 'Three weeks before the furnace' },
  { id: 'theline', at: 0, name: 'The Line', when: 'Four days before the furnace' },
  { id: 'liftzero', at: 0, name: 'Lift Zero', when: 'The fourth morning' },
  { id: 'lastbell', at: 1, name: 'Last Bell', when: 'The heart-furnace' },
  { id: 'table', at: 2, name: 'The Table', when: 'Half a year after the furnace' },
  { id: 'nogloves', at: 2, name: 'No Gloves', when: 'Two years after the furnace' },
  { id: 'seatknife', at: 2, name: 'The Seat Knife', when: 'The night before the lift' },
];

class Skip extends Error {}
const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const hand = (p, aim, up, pole) => ({ p, aim: nrm(aim), up: nrm(up), pole });
const blade = (p, aim, up, pole) => ({ p, aim: nrm(aim), up: nrm(up), blade: true, pole });
const ease = (u) => u * u * (3 - 2 * u);
const V = (a) => new THREE.Vector3(...a);
// which way a palm faces while the body is at rest (as the rig measures it), for a thing held in it
const palmOf = function (c, s) { const J = c.J, a = V(J['fM0' + s]).sub(V(J['hand' + s])).normalize(), k = s === 'R' ? -1 : 1, n = new THREE.Vector3(-a.y * k, a.x * k, 0).normalize(); if (n.x * k > 0) n.negate(); return n; };

// Everyone stood the same way: the same straight arms, the weight on both feet, mirror-true. A crowd of that reads as
// mannequins. Each person gets their own stand from their name: the weight on one leg and the hip dropped to it, the
// elbows a little bent and not alike, and some of them a wrist held in front or a thumb at the belt (OURS)
// how high the hips ride over planted feet: up until the straighter leg is only just unlocked. Set by eye they sat 2 cm
// low, and 2 cm at the hip is thirty degrees at the knee: a whole square of people half crouched
export function hipsUp(c, st) {
  const J = c.J, roll = (st.hipRot?.[2] || 0) * Math.PI / 180, yaw = (st.hipRot?.[1] || 0) * Math.PI / 180; let up = 9;
  for (const q of 'RL') { const t = J['thigh' + q], k = J['shin' + q], a = J['foot' + q], f = st['f' + q].p, Lg = (Math.hypot(t[0] - k[0], t[1] - k[1], t[2] - k[2]) + Math.hypot(k[0] - a[0], k[1] - a[1], k[2] - a[2])) * 0.9978, y = t[1] - J.pelvis[1];
    const hx = st.hips[0] + (t[0] * Math.cos(roll) - y * Math.sin(roll)) * Math.cos(yaw), hz = (st.hips[2] || 0) + t[2] - t[0] * Math.sin(yaw), hy = J.pelvis[1] + t[0] * Math.sin(roll) + y * Math.cos(roll), dx = hx - f[0], dz = hz - f[2];
    up = Math.min(up, f[1] + Math.sqrt(Math.max(0, Lg * Lg - dx * dx - dz * dz)) - hy); }
  return Math.max(-0.05, Math.min(0.03, up));
}
export function ownStand(st, id, keepFeet = false, c = null) {
  let h = 2166136261; for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r = (k) => (((h >>> (k * 5)) & 1023) / 1023);
  const s = r(0) < 0.5 ? 1 : -1, w = 0.6 + r(1) * 0.4, kind = /^kael/.test(id) ? 0 : Math.floor(r(2) * 4);
  const o = { ...st, hips: [s * 0.024 * w, -0.016, 0], hipRot: [0, -s * 4 * w, s * 2.6 * w], spine: [2 + r(3) * 2, s * 2 * w, -s * 2 * w], head: [r(4) * 3 - 1, -s * 3 * w, s * 1.5] };
  // the free leg: out a little and forward, turned out more
  const free = s > 0 ? 'fL' : 'fR', fx = s > 0 ? 1 : -1;
  if (!keepFeet) o[free] = { ...st[free], p: [fx * (0.13 + r(5) * 0.03), st[free].p[1], 0.05 + r(6) * 0.05], yaw: fx * (12 + r(7) * 6) };
  if (c) o.hips[1] = hipsUp(c, o);
  const loose = (side, k) => { const sx = side === 'R' ? -1 : 1; return hand([sx * (0.19 + r(k) * 0.02), -0.52 - r(k + 1) * 0.05, 0.05 + r(k + 2) * 0.06], [-sx * 0.08, -1, 0.2 + r(k) * 0.15], [-sx, 0, 0], [sx * 0.4, 0, -0.9]); };
  o.R = loose('R', 8); o.L = loose('L', 11); o.gripR = 0.3 + r(14) * 0.2; o.gripL = 0.3 + r(15) * 0.2;
  if (kind === 1) {   // one wrist held in front, low
    o.R = hand([-0.03, -0.45, 0.15], [0.7, -0.6, 0.2], [0, 0, 1], [-0.7, -0.3, -0.3]); o.L = hand([0.05, -0.48, 0.13], [-0.6, -0.7, 0.2], [0, 0, 1], [0.7, -0.3, -0.3]); o.gripR = 0.55; o.gripL = 0.4;
  } else if (kind === 2) {   // a thumb at the belt, on the side the weight is on
    const sd = s > 0 ? 'R' : 'L', sx = sd === 'R' ? -1 : 1;
    o[sd] = hand([sx * 0.17, -0.34, 0.09], [-sx * 0.3, -0.9, 0.3], [-sx * 0.8, 0, 0.5], [sx * 0.9, -0.1, -0.2]); o['grip' + sd] = 0.6;
  }
  return o;
}

// poses for people who are not fighting: standing, kneeling, lying on the table, a hand raised
export function posesFor(c) {
  const J = c.J, ky = -J.thighR[1] * 0.42 - 0.072,   // knees on the floor, not in it and not over it (measured, in work clothes and in plate)
    lie = -(J.pelvis[1] - 0.13), u = (c.def?.height ?? 1.86) / 1.86, us = (v) => v.map(x => x * u);   // a child's reach is shorter
  const feet = { fR: { p: [-0.1, 0.086, 0], yaw: -7 }, fL: { p: [0.1, 0.086, 0.02], yaw: 7 } };
  const arms = { R: hand([-0.2, -0.56, 0.03], [0.05, -1, 0.12], [1, 0, 0], [-0.4, 0, -0.9]), L: hand([0.2, -0.56, 0.03], [-0.05, -1, 0.12], [-1, 0, 0], [0.4, 0, -0.9]), gripR: 0.35, gripL: 0.35 };
  const stand = { hips: [0, -0.01, 0], hipRot: [0, 0, 0], spine: [2, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], ...arms, ...feet };
  stand.hips[1] = hipsUp(c, stand);
  const knees = { fR: { p: [-0.13, 0.247 * u, -0.42 * u], yaw: -6, pitch: 62, knee: [0, -1, 2] }, fL: { p: [0.13, 0.247 * u, -0.44 * u], yaw: 6, pitch: 62, knee: [0, -1, 2] } };   // toes on the floor, not in it
  const P = {
    stand,
    // a straighter back, chin up: the Authority, the Wardens
    tall: { ...stand, spine: [-2, 0, 0], head: [-3, 0, 0], R: hand([-0.18, -0.5, -0.06], [0.1, -1, 0], [1, 0, 0], [-0.4, 0, -0.9]), L: hand([0.18, -0.5, -0.06], [-0.1, -1, 0], [-1, 0, 0], [0.4, 0, -0.9]) },
    // hands clasped in front: Ilse, waiting
    clasp: { ...stand, R: hand([-0.04, -0.42, 0.2], [0.8, -0.3, 0.2], [0, 0, 1], [-0.7, -0.3, -0.3]), L: hand([0.04, -0.43, 0.19], [-0.8, -0.3, 0.2], [0, 0, 1], [0.7, -0.3, -0.3]), gripR: 0.5, gripL: 0.5 },
    // her hand up to the light, so you can see what is on it
    raise: { ...stand, spine: [-2, 0, 0], head: [-4, 0, 0], R: hand([-0.18, 0.12, 0.26], [0, 1, 0.1], [0, 0, 1], [-0.7, -0.6, 0]), gripR: 0.1 },
    // the ear laid to a pipe: leaning in, the palm still flat on it (Seren at Bank Seven, OURS)
    ear: { ...stand, hips: [0, -0.02, -0.03], spine: [18, -6, 6], neck: [8, 0, 0], head: [6, 0, 14], R: hand([-0.08, 0.02, 0.42], [-0.1, 1, 0.1], [0, -0.1, 1], [-0.7, -0.5, 0]), gripR: 0.05 },
    // reaching out to someone
    reach: { ...stand, spine: [6, 0, 0], R: hand([-0.12, -0.12, 0.48], [0, -0.1, 1], [0, 1, 0], [-0.7, -0.5, 0]), gripR: 0.2 },
    // both hands up at someone's collar, the head bowed to it: pinning a thing on a man who kneels (the Pinning, ours)
    pin: { ...stand, spine: [10, 0, 0], neck: [6, 0, 0], head: [16, 0, 0], R: hand([-0.07, -0.34, 0.4], [0.4, -0.3, 0.9], [0, 1, 0], [-0.7, -0.5, 0]), L: hand([0.07, -0.35, 0.39], [-0.4, -0.3, 0.9], [0, 1, 0], [0.7, -0.5, 0]), gripR: 0.6, gripL: 0.6 },
    // the halberd held upright at the side
    post: { ...stand, spine: [-2, 0, 0], R: blade([-0.24, -0.34, 0.1], [0, 1, 0.04], [0, 0, 1], [-0.7, -0.4, -0.3]), gripR: 1 },
    kneel: { hips: [0, ky, 0.06], hipRot: [8, 0, 0], spine: [14, 0, 0], neck: [6, 0, 0], head: [8, 0, 0], R: hand([-0.2, -0.5, 0.2], [0, -0.6, 0.8], [1, 0, 0], [-0.6, -0.2, -0.5]), L: hand([0.2, -0.5, 0.2], [0, -0.6, 0.8], [-1, 0, 0], [0.6, -0.2, -0.5]), gripR: 0.4, gripL: 0.4, ...knees },
    // knelt and bent over, the head down
    bowed: { hips: [0, ky, 0.1], hipRot: [14, 0, 0], spine: [34, 0, 0], neck: [14, 0, 0], head: [22, 0, 0], R: hand([-0.18, -0.4, 0.34], [0, -1, 0.3], [1, 0, 0], [-0.6, -0.2, -0.5]), L: hand([0.18, -0.4, 0.34], [0, -1, 0.3], [-1, 0, 0], [0.6, -0.2, -0.5]), gripR: 0.7, gripL: 0.7, ...knees },
    // down on one knee, head low: the right knee on the floor, the left foot planted ahead, a hand on that knee (the porters at a bell)
    bowed1: { hips: [0, ky, 0.02], hipRot: [4, 0, 0], spine: [24, 0, 0], neck: [12, 0, 0], head: [22, 0, 0], R: hand([-0.2, -0.52, 0.16], [0, -1, 0.2], [1, 0, 0], [-0.6, -0.2, -0.5]), L: hand([0.15, -0.42, 0.4], [0, -1, 0.35], [-1, 0, 0], [0.6, -0.2, -0.5]), gripR: 0.5, gripL: 0.75,
      fR: knees.fR, fL: { p: [0.15, 0.086, 0.4], yaw: 8, knee: [0, 0.6, 1] } },
    // folded on the grating, after the butt of the halberd
    fold: { hips: [0, ky - 0.012, 0.16], hipRot: [24, 6, 0], spine: [44, 0, 6], neck: [12, 0, 0], head: [20, 10, 0], R: hand([-0.1, -0.2, 0.3], [0.6, -0.4, 0.4], [0, 1, 0], [-0.6, -0.2, -0.5]), L: hand([0.1, -0.22, 0.28], [-0.6, -0.4, 0.4], [0, 1, 0], [0.6, -0.2, -0.5]), gripR: 0.8, gripL: 0.8, ...knees },
    // on his back on the table, under the lamp
    lie: { lieFlag: true, hips: [0, lie, -0.55], hipRot: [-88, 0, 0], spine: [-2, 0, 0], neck: [4, 0, 0], head: [6, 0, 0],
      // the arms laid along the sides, elbows down on the boards, palms flat by the thighs: let go, not held
      R: hand(us([-0.2, -0.5, -0.07]), [0.08, -1, -0.04], [0.1, 0, -1], [-0.3, 0, -1]), L: hand(us([0.2, -0.5, -0.07]), [-0.08, -1, -0.04], [-0.1, 0, -1], [0.3, 0, -1]), gripR: 0.38, gripL: 0.38,
      fR: { p: [-0.11, 0.1, 0.42], yaw: -12, pitch: -66, knee: [-0.3, 4, 0] }, fL: { p: [0.11, 0.1, 0.42], yaw: 12, pitch: -66, knee: [0.3, 4, 0] } },
    // and the hand nearest her turned over to the light
    liePalm: null,
    // sick in bed (Tavi): on his back, the head turned a little, hands folded on his stomach
    rest: { lieFlag: true, hips: [0, lie, -0.55], hipRot: [-86, 0, 0], spine: [-2, 0, 0], neck: [6, 6, 0], head: [8, 14, 4],
      R: hand(us([-0.05, -0.3, 0.13]), [0.9, -0.3, 0.1], [0, 0, -1], [-0.8, 0, -0.6]), L: hand(us([0.06, -0.26, 0.15]), [-0.9, -0.2, 0.1], [0, 0, -1], [0.8, 0, -0.6]), gripR: 0.55, gripL: 0.5,
      fR: { p: [-0.1, 0.1, 0.4], yaw: -14, pitch: -64, knee: [-0.3, 4, 0] }, fL: { p: [0.12, 0.12, 0.38], yaw: 16, pitch: -62, knee: [0.3, 4, 0] } },
    // at the anvil (the forge, OURS): Brand's hammer raised and come down, the right hand; the left on his knee
    hammerUp: { ...stand, hips: [0, stand.hips[1] - 0.012, 0], spine: [16, -8, 0], neck: [4, 0, 0], head: [14, 0, 0], R: blade([-0.26, 0.08, 0.1], [0, 0.55, -0.85], [0, 0.85, 0.5], [-0.9, -0.3, -0.2]), gripR: 1,
      L: hand([0.18, -0.48, 0.2], [0, -1, 0.3], [-1, 0, 0], [0.6, -0.2, -0.5]), gripL: 0.6 },
    hammerDown: { ...stand, hips: [0, -0.05, 0], spine: [22, -6, 0], neck: [4, 0, 0], head: [16, 0, 0], R: blade([-0.12, -0.5, 0.46], [0.1, -0.15, 1], [0, -1, -0.1], [-0.8, -0.3, -0.3]), gripR: 1,
      L: hand([0.18, -0.5, 0.2], [0, -1, 0.3], [-1, 0, 0], [0.6, -0.2, -0.5]), gripL: 0.6 },
    // holding the work on the horn with the tongs, both hands
    tongs: { ...stand, hips: [0, -0.04, 0], spine: [18, 0, 0], neck: [4, 0, 0], head: [16, 0, 0], R: blade([-0.06, -0.52, 0.36], [0.05, -0.32, 1], [-1, 0, 0], [-0.8, -0.4, -0.2]), gripR: 1,
      L: hand([0.04, -0.5, 0.26], [-0.2, -0.3, 1], [0, 1, 0], [0.8, -0.4, -0.2]), gripL: 0.8 },
    // his hands turned over under the lamp
    palms: null,
  };
  P.liePalm = { ...P.lie, L: hand(us([0.27, -0.4, 0.02]), [0.05, -1, 0.06], [0, 0.05, 1], [0.4, 0, -1]), gripL: 0.12 };
  return P;
}

// ------------------------------------------------------------------ hands: what each of them does with theirs while they talk (OURS)
// A hand is given on its own side: x out from the middle, y up from the breast, z ahead of it; which way the fingers go,
// and which way the palm faces. Everything stands on the feet the person already stands on, so a gesture never steps.
export function handsFor(c, st) {
  const u = (c.def?.height ?? 1.86) / 1.86;
  const h = (sd, p, aim, palm, pole = [0.7, -0.5, -0.2]) => { const k = sd === 'R' ? -1 : 1, m = (v) => [v[0] * k, v[1], v[2]]; return hand(m(p.map(x => x * u)), m(aim), m(palm), m(pole)); };
  const g = (o) => ({ ...st, ...o }), add = (v, d) => v.map((x, i) => x + d[i]);
  const lean = (x, y = 0, z = 0) => add(st.spine, [x, y, z]);
  const K = posesFor(c).kneel;
  return {
    // ---- Seren: the hands are half of what she says
    hip: g({ R: h('R', [0.225, -0.34, 0.04], [-0.5, -0.5, 0.7], [-1, 0, 0], [1, 0, -0.5]), gripR: 0.3, spine: lean(0, 4, 3) }),
    jab: g({ R: h('R', [0.07, -0.1, 0.42], [-0.05, 0.1, 1], [0, -1, 0]), gripR: 0.9, indexR: 0.02, spine: lean(4, 6) }),
    open: g({ R: h('R', [0.24, -0.2, 0.32], [0.3, 0.2, 1], [-0.25, 1, 0]), L: h('L', [0.22, -0.26, 0.3], [0.35, 0.1, 1], [-0.25, 1, 0]), gripR: 0.18, gripL: 0.24, spine: lean(2, -3) }),
    sweep: g({ R: h('R', [0.36, 0.02, 0.24], [0.7, 0.45, 0.5], [-0.4, 0.3, 0.8]), gripR: 0.14, spine: lean(-2, -10, -2) }),
    heart: g({ R: h('R', [0.1, -0.16, 0.185], [-1, 0.25, 0.05], [0, 0, -1], [0.8, -0.6, 0]), gripR: 0.14 }),
    one: g({ R: h('R', [0.15, 0.0, 0.28], [0.05, 1, 0.2], [-0.3, 0, 1]), gripR: 0.85, indexR: 0.02 }),
    fistUp: g({ R: h('R', [0.12, -0.1, 0.27], [-0.1, 1, 0.15], [-0.6, 0, -0.8]), gripR: 1, spine: lean(4, 4) }),
    mouth: g({ R: h('R', [0.1, 0.1, 0.19], [-0.6, 0.8, 0], [0, 0, -1], [0.8, -0.7, 0]), gripR: 0.3, head: add(st.head, [4, 0, 4]) }),
    hide: g({ R: h('R', [0.42, -0.24, 0.02], [0.9, -0.3, 0.2], [0, 0.1, 1]), L: h('L', [0.42, -0.2, 0.02], [0.9, -0.2, 0.2], [0, 0.1, 1]), gripR: 0.1, gripL: 0.1, spine: lean(4) }),
    paint: g({ R: h('R', [0.06, -0.02, 0.42], [-0.1, 0.25, 1], [-0.6, -0.7, 0]), gripR: 0.75, spine: lean(8, 4), head: add(st.head, [4, 0, 8]) }),
    paint2: g({ R: h('R', [-0.02, -0.12, 0.43], [-0.2, 0.1, 1], [-0.6, -0.7, 0]), gripR: 0.75, spine: lean(9, 7), head: add(st.head, [6, 0, 11]) }),
    give: g({ R: h('R', [0.06, -0.14, 0.42], [-0.1, 0.05, 1], [0, -1, 0]), gripR: 0.12 }),
    calm: g({ R: h('R', [0.14, -0.08, 0.38], [0, 0.95, 0.35], [0, -0.3, 1]), gripR: 0.12, spine: lean(4) }),
    // her finger, down on the inside of his wrist
    draw: g({ R: h('R', [0.06, -0.2, 0.42], [-0.15, -0.55, 0.8], [0, -1, -0.4]), gripR: 0.85, indexR: 0.05, spine: lean(8), head: add(st.head, [8, 0, 5]) }),
    // one finger out, to a thing on a hook
    touch: g({ R: h('R', [0.22, 0.32, 0.235], [0, 0.15, 1], [0, -1, 0.1]), gripR: 0.85, indexR: 0.05, spine: lean(4) }),
    // a palm flat on a pipe, listening
    pipe: g({ R: h('R', [0.15, -0.02, 0.42], [-0.08, 1, 0.12], [0, -0.1, 1]), gripR: 0.06, spine: lean(5), head: add(st.head, [4, 0, 6]) }),
    // both hands on a wheel over his head, and the weight on it
    wheel: g({ R: h('R', [0.17, 0.62, 0.42], [-0.3, 0.8, 0.5], [0, -0.3, 1]), L: h('L', [0.17, 0.58, 0.42], [-0.3, 0.8, 0.5], [0, -0.3, 1]), gripR: 0.85, gripL: 0.85, spine: lean(7), head: add(st.head, [-8, 0, 0]) }),
    // the back of the hand turned out, for the ring on it to be seen
    ring: g({ R: h('R', [0.17, 0.09, 0.27], [0.05, 0.9, 0.42], [0.2, 0.42, -0.9], [0.7, -0.6, 0]), gripR: 0.06, fanR: 1.15, spine: lean(-2), head: add(st.head, [-3, 0, 0]) }),
    collar: g({ R: h('R', [0.05, -0.02, 0.34], [-0.2, 0.25, 1], [-0.5, -0.8, 0]), L: h('L', [0.07, -0.05, 0.34], [-0.2, 0.2, 1], [-0.5, -0.8, 0]), gripR: 0.8, gripL: 0.8, spine: lean(4) }),
    // ---- Kael before: loose, one hand doing the talking
    offer: g({ R: h('R', [0.1, -0.2, 0.42], [-0.05, 0.05, 1], [-0.1, 1, 0]), gripR: 0.42 }),
    show: g({ R: h('R', [0.06, -0.26, 0.28], [-0.4, 0.2, 0.9], [-0.2, 1, 0]), gripR: 0.4, neck: add(st.neck, [8, 0, 0]) }),
    toss: g({ R: h('R', [0.27, -0.26, 0.26], [0.5, 0.1, 0.8], [-0.2, 1, 0.1]), gripR: 0.28, spine: lean(-1, -5, -2) }),
    shoulder: g({ R: h('R', [0.24, -0.22, 0.46], [0.05, -0.3, 1], [0, -1, -0.2]), gripR: 0.35, spine: lean(12, -10), head: add(st.head, [8, 0, 0]) }),
    // ---- Mara: her hands find each other, or somebody else
    wring: g({ R: h('R', [0.0, -0.36, 0.2], [-0.8, -0.4, 0.3], [0, 0.3, -1]), L: h('L', [0.03, -0.38, 0.22], [-0.8, -0.3, 0.2], [0, 0.4, -1]), gripR: 0.65, gripL: 0.5, spine: lean(3) }),
    breast: g({ R: h('R', [0.09, -0.15, 0.19], [-0.75, 0.6, 0.1], [0, 0, -1], [0.8, -0.6, 0]), gripR: 0.95 }),
    down: g({ R: h('R', [0.12, -0.24, 0.38], [0, 0.1, 1], [0, -1, 0]), gripR: 0.2, spine: lean(4) }),
    lift: g({ R: h('R', [0.13, -0.38, 0.4], [-0.1, -0.35, 1], [-0.6, -0.8, 0]), L: h('L', [0.12, -0.42, 0.4], [-0.1, -0.35, 1], [-0.6, -0.6, 0.2]), gripR: 0.6, gripL: 0.5, spine: lean(14), neck: add(st.neck, [6, 0, 0]) }),
    // a forearm locked across somebody's chest
    bar: g({ L: h('L', [-0.12, -0.12, 0.42], [-1, 0.1, 0.35], [0, 0, 1]), R: h('R', [0.12, -0.2, 0.36], [-0.3, 0, 1], [-1, 0, 0]), gripL: 0.8, gripR: 0.8, spine: lean(6) }),
    // ---- Ivo: big, open, and wiping his face
    eyes: g({ R: h('R', [0.1, 0.25, 0.17], [-0.9, 0.45, 0], [0, 0.1, 1], [0.6, -0.8, 0.3]), gripR: 0.75, head: add(st.head, [8, 0, -4]) }),
    nape: g({ R: h('R', [0.09, 0.2, -0.07], [-0.75, -0.2, -0.6], [-0.2, 0, 1], [1, 0.35, 0.1]), gripR: 0.35, head: add(st.head, [8, 0, 6]) }),
    big: g({ R: h('R', [0.34, -0.16, 0.24], [0.7, 0.3, 0.7], [-0.2, 0.9, 0.4]), L: h('L', [0.34, -0.2, 0.24], [0.7, 0.25, 0.7], [-0.2, 0.9, 0.4]), gripR: 0.2, gripL: 0.2, spine: lean(-3) }),
    thumb: g({ R: h('R', [0.24, -0.06, 0.12], [0.5, 0.6, -0.5], [-0.6, 0, 1]), gripR: 0.85, spine: lean(0, -6) }),
    // ---- Orin: hooked in his braces, and a slow palm
    braces: g({ R: h('R', [0.08, -0.13, 0.155], [-0.45, 0.85, 0.15], [0, 0, -1], [1, -0.4, 0]), L: h('L', [0.08, -0.15, 0.155], [-0.45, 0.85, 0.15], [0, 0, -1], [1, -0.4, 0]), gripR: 0.8, gripL: 0.8, spine: lean(5) }),
    stop: g({ R: h('R', [0.17, -0.14, 0.34], [0.05, 0.95, 0.25], [0, -0.2, 1]), L: h('L', [0.08, -0.15, 0.155], [-0.45, 0.85, 0.15], [0, 0, -1], [1, -0.4, 0]), gripR: 0.22, gripL: 0.8, spine: lean(3) }),
    chin: g({ R: h('R', [0.06, 0.05, 0.19], [-0.35, 0.9, 0.05], [-0.3, 0, -1], [0.8, -0.7, 0]), gripR: 0.6, head: add(st.head, [7, 0, 0]) }),
    // ---- Nell: arms held across herself, tired; a hand to her brow
    cross: g({ R: h('R', [-0.13, -0.25, 0.15], [-0.95, 0.1, -0.15], [0, 0.1, -1], [0.8, -0.6, 0.2]), L: h('L', [-0.12, -0.29, 0.19], [-0.95, 0.15, -0.1], [0, 0.1, -1], [0.8, -0.6, 0.2]), gripR: 0.5, gripL: 0.5, spine: lean(4) }),
    brow: g({ R: h('R', [0.08, 0.15, 0.18], [-0.45, 0.9, 0.1], [0, 0, -1], [0.8, -0.5, 0.1]), gripR: 0.45, head: add(st.head, [12, 0, 0]) }),
    // ---- Brand: the parade rest of a man who stood guard for eleven years; one slow heavy hand
    behind: g({ R: h('R', [0.04, -0.42, -0.17], [-0.7, -0.7, 0], [0, 0, -1], [1, 0, -0.6]), L: h('L', [0.05, -0.38, -0.18], [-0.7, -0.6, 0], [0, 0, -1], [1, 0, -0.6]), gripR: 0.7, gripL: 0.7, spine: [0, 0, 0], head: [0, 0, 0] }),
    weigh: g({ L: h('L', [0.16, -0.26, 0.34], [-0.1, 0.05, 1], [-0.1, 1, 0]), gripL: 0.5, spine: lean(2) }),
    ownHand: g({ L: h('L', [0.03, -0.2, 0.3], [-0.5, 0.3, 0.7], [-0.1, 0.9, -0.5]), gripL: 0.4, neck: add(st.neck, [10, 0, 0]), head: add(st.head, [8, 0, 0]) }),
    shut1: g({ L: h('L', [0.12, -0.24, 0.32], [-0.2, 0.2, 1], [-0.9, -0.2, 0]), gripL: 1, spine: lean(3) }),
    // ---- Celestine: gloved hands folded at the waist, and never a quick one
    waist: g({ R: h('R', [0.0, -0.3, 0.2], [-0.95, -0.12, 0.15], [0, -0.35, -1], [1, -0.3, -0.1]), L: h('L', [0.01, -0.33, 0.17], [-0.95, 0.05, 0.1], [0, -0.35, -1], [1, -0.3, -0.1]), gripR: 0.3, gripL: 0.34, spine: [-2, 0, 0], head: [-4, 0, 0], neck: [0, 0, 0] }),
    finger: g({ R: h('R', [0.12, -0.06, 0.26], [-0.05, 1, 0.15], [-0.6, 0, 0.8], [0.9, -0.5, 0]), L: h('L', [0.01, -0.33, 0.17], [-0.95, 0.05, 0.1], [0, -0.35, -1], [1, -0.3, -0.1]), gripR: 0.62, indexR: 0.06, gripL: 0.34, spine: [-2, 0, 0], head: [-4, 0, 3] }),
    glove: g({ R: h('R', [0.0, -0.2, 0.27], [-0.8, -0.3, 0.3], [0, -1, -0.2], [1, -0.3, 0]), L: h('L', [0.05, -0.24, 0.27], [-0.35, 0.35, 0.85], [0, -1, 0.2], [1, -0.4, 0]), gripR: 0.45, gripL: 0.12, spine: [-1, 0, 0], neck: [6, 0, 0], head: [4, 0, 3] }),
    nose: g({ R: h('R', [0.12, 0.1, 0.19], [-0.85, 0.5, 0], [0, -0.2, 1], [0.9, -0.5, 0]), L: h('L', [0.01, -0.33, 0.17], [-0.95, 0.05, 0.1], [0, -0.35, -1], [1, -0.3, -0.1]), gripR: 0.35, gripL: 0.34, spine: [-3, 0, 0], head: [-5, 8, 0] }),
    away: g({ R: h('R', [0.24, -0.2, 0.28], [0.35, 0.15, 0.95], [0.1, -1, 0], [0.9, -0.5, 0]), L: h('L', [0.01, -0.33, 0.17], [-0.95, 0.05, 0.1], [0, -0.35, -1], [1, -0.3, -0.1]), gripR: 0.16, gripL: 0.34, spine: [-2, -4, 0], head: [-4, 0, 0] }),
    // ---- Vale: a ledger on his forearm, and a finger down the page
    book: g({ L: h('L', [0.05, -0.24, 0.22], [-0.75, 0.1, 0.65], [0, 1, -0.2], [1, -0.5, 0]), R: h('R', [0.03, -0.17, 0.28], [-0.35, -0.5, 0.75], [0, -1, -0.2], [1, -0.4, 0]), gripL: 0.3, gripR: 0.75, indexR: 0.1, spine: [-1, 0, 0], neck: [6, 0, 0], head: [2, 0, 0] }),
    call: g({ L: h('L', [0.05, -0.28, 0.2], [-0.75, 0.1, 0.65], [0, 1, -0.2], [1, -0.5, 0]), R: h('R', [0.33, -0.06, 0.26], [0.6, 0.3, 0.7], [-0.2, 1, 0.2], [0.9, -0.5, 0]), gripL: 0.3, gripR: 0.14, spine: [-4, -4, 0], head: [-5, 0, 0], neck: [0, 0, 0] }),
    // ---- the Warden with the sheet, and the Tallyman with the lamp
    sheet: g({ L: h('L', [0.07, -0.22, 0.27], [-0.6, 0.35, 0.7], [0, 1, -0.4], [1, -0.5, 0]), R: h('R', [0.02, -0.16, 0.3], [-0.4, -0.45, 0.8], [0, -1, -0.2], [1, -0.4, 0]), gripL: 0.35, gripR: 0.8, spine: [-1, 0, 0], neck: [6, 0, 0], head: [2, 0, 0] }),
    lamp: g({ L: h('L', [0.15, -0.02, 0.36], [0.1, 0.1, 1], [-1, 0, 0], [0.8, -0.6, 0]), gripL: 1, spine: lean(5, 4), neck: add(st.neck, [-2, 0, 0]) }),
    // ---- Tavi: fists at his sides
    fists: g({ gripR: 1, gripL: 1, spine: lean(-1), head: add(st.head, [-3, 0, 0]) }),
    // both palms turned up, to be read; and a bare lamp held up to a face
    kpalms: g({ R: h('R', [0.09, -0.24, 0.32], [-0.05, 0.05, 1], [0, 1, 0]), L: h('L', [0.09, -0.25, 0.31], [-0.05, 0.05, 1], [0, 1, 0]), gripR: 0.16, gripL: 0.18, neck: add(st.neck, [4, 0, 0]) }),
    // drawing the thread out of his throat; and the gold leaf, brought down to an eye (Ilse at the table, OURS)
    pull0: g({ R: h('R', [0.06, -0.36, 0.5], [0.1, -0.7, 0.7], [0.4, 0, 1]), L: h('L', [0.2, -0.34, 0.4], [-0.4, -0.3, 0.9], [0, -1, 0]), gripR: 0.8, gripL: 0.4, spine: lean(16), head: add(st.head, [14, 0, 0]) }),
    pull1: g({ R: h('R', [0.1, 0.02, 0.42], [0.1, -0.2, 1], [0.4, 0, 1]), L: h('L', [0.2, -0.34, 0.4], [-0.4, -0.3, 0.9], [0, -1, 0]), gripR: 0.8, gripL: 0.4, spine: lean(9), head: add(st.head, [10, 0, 0]) }),
    leaf0: g({ R: h('R', [0.02, 0.45, 0.51], [0.08, -0.7, 0.75], [0, -0.75, -0.7]), L: h('L', [0.18, -0.36, 0.36], [-0.4, -0.3, 0.9], [0, -1, 0]), gripR: 0.22, gripL: 0.5, spine: lean(14), head: add(st.head, [14, 0, 0]) }),
    leaf1: g({ R: h('R', [0.02, 0.352, 0.53], [0.08, -0.7, 0.75], [0, -0.75, -0.7]), L: h('L', [0.18, -0.36, 0.36], [-0.4, -0.3, 0.9], [0, -1, 0]), gripR: 0.22, gripL: 0.5, spine: lean(17), head: add(st.head, [16, 0, 0]) }),
    lampUp: g({ R: h('R', [0.06, 0.22, 0.4], [0, 0.6, 0.8], [0, 1, -0.3]), gripR: 0.5 }),
    // ---- on their knees: a hand on the man beside, a fist, the weight coming up onto a foot, hands turned up for the ash
    // (and the plain kneel is not the same twice: hands hanging, hands held low in front, one hand gripping the other wrist)
    kneel: ((n) => n === 0 ? { ...K, gripR: 0.5, gripL: 0.45, spine: [7, 0, 0] } : { ...K, R: h('R', [0.02, -0.4, 0.17], [-0.6, -0.75, 0.2], [0, 0.2, -1]), L: h('L', [0.03, -0.42, 0.19], [-0.6, -0.75, 0.2], [0, 0.2, -1]), gripR: n === 1 ? 0.4 : 0.85, gripL: n === 1 ? 0.4 : 0.6, spine: [n === 1 ? 5 : 9, 0, 0], neck: [n === 1 ? 6 : 2, 0, 0] })([...(c.def?.name || '')].reduce((x, q) => x + q.charCodeAt(0), 0) % 3),
    kneelHold: { ...K, R: h('R', [0.34, -0.26, 0.24], [0.7, -0.1, 0.7], [0, -1, 0]), gripR: 0.7, spine: [10, -8, -4] },
    kneelFist: { ...K, gripR: 1, gripL: 1, spine: [8, 0, 0], neck: [0, 0, 0], head: [-4, 0, 0] },
    kneelRise: { ...K, hips: [0, K.hips[1] + 0.05, 0.05], spine: [20, 0, 0], neck: [-6, 0, 0], head: [-8, 0, 0], gripR: 1, gripL: 1, fL: { p: [0.15, 0.086, 0.34], yaw: 8, knee: [0, 0.6, 1] }, L: h('L', [0.17, -0.44, 0.34], [-0.1, -0.8, 0.5], [0, -1, 0]) },
    kneelPalms: { ...K, R: h('R', [0.1, -0.33, 0.28], [-0.1, 0, 1], [-0.1, 1, 0]), L: h('L', [0.1, -0.35, 0.27], [-0.1, 0, 1], [-0.1, 1, 0]), gripR: 0.4, gripL: 0.42, spine: [20, 0, 0], neck: [16, 0, 0], head: [16, 0, 0] },
    kneelMouth: { ...K, R: h('R', [0.1, 0.1, 0.19], [-0.6, 0.8, 0], [0, 0, -1], [0.8, -0.7, 0]), gripR: 0.3, spine: [18, 0, 0] },
  };
}
// How each of them carries a line (OURS). beat: how long, in seconds, the head keeps one thought; nod, turn, tilt: how far it goes
// (radians); bob: how much the loud words push it; ease: how quick; hands: what the hands do by themselves, and every how many seconds.
const MANNER = {
  seren: { beat: 0.75, nod: 0.12, turn: 0.13, tilt: 0.15, bob: 0.07, ease: 9, hands: ['open', 'jab', 'hip', 'heart', 'one'], gap: 1.7 },
  kael: { beat: 1.4, nod: 0.08, turn: 0.07, tilt: 0.08, bob: 0.045, ease: 6, hands: ['toss', 'stand'], gap: 2.6 },
  kael2: { beat: 2.4, nod: 0.03, turn: 0.03, tilt: 0.02, bob: 0.02, ease: 4 },
  mara: { beat: 1.8, nod: 0.09, turn: 0.04, tilt: 0.04, bob: 0.04, ease: 5, hands: ['wring', 'breast'], gap: 2.6 },
  ivo: { beat: 0.9, nod: 0.13, turn: 0.1, tilt: 0.1, bob: 0.08, ease: 8, hands: ['big', 'nape'], gap: 2.0 },
  tavi: { beat: 1.6, nod: 0.05, turn: 0.05, tilt: 0.1, bob: 0.03, ease: 5 },
  orin: { beat: 2.2, nod: 0.09, turn: 0.1, tilt: 0.04, bob: 0.03, ease: 3, hands: ['braces', 'stop', 'chin'], gap: 3.4 },
  nell: { beat: 1.5, nod: 0.08, turn: 0.1, tilt: 0.04, bob: 0.04, ease: 5, hands: ['cross', 'down'], gap: 3.0 },
  brand: { beat: 3.0, nod: 0.05, turn: 0.02, tilt: 0.02, bob: 0.02, ease: 2.4, hands: ['weigh', 'behind'], gap: 4.4 },
  celestine: { beat: 2.8, nod: 0.025, turn: 0.05, tilt: 0.08, bob: 0.008, ease: 1.6 },
  vale: { beat: 1.3, nod: 0.06, turn: 0.02, tilt: 0.02, bob: 0.05, ease: 7 },
  warden: { beat: 3.5, nod: 0.03, turn: 0.0, tilt: 0.0, bob: 0.03, ease: 5 },
  other: { beat: 2, nod: 0.05, turn: 0.04, tilt: 0.04, bob: 0.03, ease: 5 },
};

export const EXTRAS = new Set(['crewA', 'crewB', 'crewC', 'crewD', 'warden']);
export function makeRecall(renderer, ui, opts = {}) {
  const scene = leanScene(new THREE.Scene()); scene.background = new THREE.Color('#070504');
  const pm = new THREE.PMREMGenerator(renderer), envRT = pm.fromScene(new RoomEnvironment(), 0.04); scene.environment = envRT.texture; scene.environmentIntensity = 0.04; pm.dispose();
  const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 90);
  const key = new THREE.DirectionalLight('#ffe0b0', 0); scene.add(key, key.target);
  if (opts.shadows !== false) { key.castShadow = true; const c = key.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = 0.5; c.far = 40; key.shadow.mapSize.set(opts.shadow ?? 1024, opts.shadow ?? 1024); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; }
  // where to walk to: a soft ring of light on the ground
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 40), new THREE.MeshBasicMaterial({ color: '#f0c860', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
  marker.rotation.x = -Math.PI / 2; marker.visible = false; scene.add(marker);
  const SETS = { square: buildSquare, bay: buildBay, pump: buildPumpRoom, k7: buildK7 }, sets = {};
  const templates = new Map(), actors = {}, shelf = {};
  // a little light carried with a close shot, so a face is never lost against what burns behind it: it stands by the lens, near
  // the one being looked at, and goes out on a wide shot. No shadow (OURS)
  const glim = new THREE.PointLight('#ffe2c4', 0, 4.2, 1.3); scene.add(glim); let glimK = 1;
  // and one behind them: the hair and the shoulders picked out from a dark wall, in the colour of the room (OURS)
  const rim = new THREE.PointLight('#ffb070', 0, 2.8, 1.2); scene.add(rim); let rimK = 1;
  let drilling = false, set = null, t = 0, skipping = false, nextHit = false, busy = false, ctl = null, shake = 0;
  let baseFov = 36;
  const cam = { lens: 1, p: V([0, 2, 6]), a: V([0, 1, 0]), from: null, to: null, u: 1, dur: 0, drift: 0.04 };
  const pressed = new Set();
  const held = { guard: false };

  // ------------------------------------------------------------------ the clock: beats wait on it, and skipping cuts every wait short
  const timers = [];
  const wait = (s) => new Promise((res, rej) => { if (skipping) return rej(new Skip()); timers.push({ at: t + s, res, rej }); });
  const check = () => { if (skipping) throw new Skip(); };

  // ------------------------------------------------------------------ the people
  // the rank and file of a crowd (the crews, the Wardens) are seldom close: built coarser (0.6 against 0.8), so a full square costs less to draw and to load
  const body = (n) => ({ quality: (opts.quality ?? 0.8) * (EXTRAS.has(n) ? 0.75 : 1) });
  async function actor(id, keyName) {
    let a = actors[id];
    if (a && a.key === keyName) return a;
    // the same name played by another body in an earlier memory: put that one by, and take it up again when it is wanted
    if (a) { a.c.root.visible = false; if (a.halberd) a.halberd.visible = false; shelf[id + '|' + a.key] = a; }
    if (shelf[id + '|' + keyName]) return (actors[id] = shelf[id + '|' + keyName]);
    let c;
    const tpl = templates.get(keyName);
    if (!tpl) { c = join(await buildCharacterAsync(BEFORE[keyName], body(keyName), 30)); templates.set(keyName, { c, used: false, rest: Object.entries(c.bones).map(([n, b]) => [n, b.position.clone(), b.quaternion.clone()]) }); }
    if (tpl && tpl.used) {
      c = cloneCharacter(tpl.c);
      // a copy taken of someone already standing is copied mid-pose, and his rig then measures him from it: he ends up head down under
      // the floor, and half of every crowd was missing. Stand the copy's bones back at rest first.
      c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0, 0);   // (a half turn copied as a quaternion comes back as x and z turned over: that was the head-down part)
      for (const [n, p, q] of tpl.rest) { c.bones[n].position.copy(p); c.bones[n].quaternion.copy(q); }
    } else c = c || tpl.c;
    templates.get(keyName).used = true;
    scene.add(c.root);
    const an = new Animator(c, { scene }); an.rig.ground = ground; an.onStep = (sd, x, z, h) => boot(x, z, an.speed > 0.2 ? Math.max(h, 0.05) : h, c);
    // no wind indoors: under the Spire's floors a cape hangs (outside, in the ford, it is the wind's)
    if (an.cape) { an.cape.ground = ground; an.cape.wind?.set(0, 0, 0); }
    if (keyName === 'brand') baton(c);
    dress(c, keyName);
    c.expr?.ready([c.def.rest || 'mask']);
    const P = posesFor(c); P.stand2 = ownStand(P.stand, id + '#', true, c); P.stand = ownStand(P.stand, id, false, c); Object.assign(P, handsFor(c, P.stand));
    // shoulders carried lower than the fighters' (OURS): people who work, at rest
    { const d = /^(celestine|vale|warden)/.test(keyName) ? 1 : keyName === 'tavi' ? 2 : 4; for (const k in P) if (P[k]?.spine) P[k] = { ...P[k], clavR: [0, 0, d], clavL: [0, 0, -d] }; }
    an.guard = P.stand; an.pose = P.stand;
    a = actors[id] = { id, key: keyName, c, an, P, pos: c.root.position, facing: 0, face: c.def.rest || 'mask', walkTo: null, speed: 1.2, lookAt: null, lift: 0, home: 'stand', eye: new THREE.Vector3() };
    return a;
  }
  // what they carry (OURS, all small and shared where they can be): the brass washer, in his palm and then on her finger; her brush;
  // Vale's ledger; the Warden's sheet and stub of pencil; the wet cloth on Tavi's forehead; the bare lamp Ilse holds up
  const brass = new THREE.MeshStandardMaterial({ color: '#d8a048', metalness: 0.85, roughness: 0.26, emissive: '#8a4a10', emissiveIntensity: 0.35 });
  const washer = (r, bore = 0.66) => { const m = new THREE.Mesh(washerGeo(r * 1.36, r * bore, r * 0.3), brass); m.castShadow = true; return m; };
  // where something falling along `dir` would come to rest on them, standing as they were built; flakes laid there
  function drop(c, from, dir, n) {
    const ray = new THREE.Raycaster(), d = V(dir), ms = [], out = []; c.root.updateMatrixWorld(true);
    c.root.traverse(o => { if (o.isMesh && o.visible && !(o.material && o.material.visible === false)) ms.push(o); });
    for (let i = 0; i < n; i++) { ray.set(V(from()), d); ray.far = 0.8; const h = ray.intersectObjects(ms, false)[0]; if (h) { const nn = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : d.clone().negate(); if (nn.dot(d) > 0) nn.negate(); if (nn.dot(d) < -0.45) out.push([h.point, nn]); } }
    return out;
  }
  const ashM = new THREE.MeshStandardMaterial({ color: '#c9c2b8', roughness: 1, side: THREE.DoubleSide, emissive: '#2a2724' });
  function flakes(list, O) {
    const p = [], q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3();
    for (const [at, n] of list) { q.setFromUnitVectors(z, n); const r = 0.0024 + Math.random() * 0.0036, a = Math.random() * 6, k = [0, 1, 2, 3].map(i => { v.set(Math.cos(a + i * 1.57) * r, Math.sin(a + i * 1.57) * r * 0.7, 0.0012 + (i % 2) * 0.0016).applyQuaternion(q).add(at); return [v.x - O[0], v.y - O[1], v.z - O[2]]; }); p.push(...k[0], ...k[1], ...k[2], ...k[0], ...k[2], ...k[3]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, ashM);
  }
  // a blanket over someone lying down: laid over the legs as they really are, turned back below the hands (OURS)
  function cover(id, bedY) {
    const a = actors[id], b = a.c.bones, P = (n) => b[n].getWorldPosition(new THREE.Vector3()), u = a.c.def.height / 1.86, seg = [];
    a.an.update(0.01); a.c.root.updateMatrixWorld(true);
    for (const s of ['R', 'L']) { const [h, k, f, t2] = ['thigh', 'shin', 'foot', 'toe'].map(n => b[n + s] && P(n + s)); if (k) seg.push([h, k, 0.085 * u]); if (f) seg.push([k || h, f, 0.1 * u]); if (t2) seg.push([f, t2, 0.1 * u]); }
    const pel = P('pelvis'); seg.push([pel, pel, 0.14 * u]);
    const z0 = pel.z - 0.02, z1 = Math.max(...seg.map(s => Math.max(s[0].z, s[1].z))) + 0.16, cx = pel.x, W = 0.4, nx = 22, nz = 34, pos = [], col = [], idx = [], c0 = new THREE.Color('#6e4334'), c1 = new THREE.Color('#a08a70');
    const q = new THREE.Vector3(), L = new THREE.Line3(), hy = (x, z) => { let y = bedY; for (const [p0, p1, r] of seg) { L.set(new THREE.Vector3(p0.x, 0, p0.z), new THREE.Vector3(p1.x, 0, p1.z)); const tt = L.closestPointToPointParameter(q.set(x, 0, z), true), yy = p0.y + (p1.y - p0.y) * tt, dd = Math.hypot(x - (p0.x + (p1.x - p0.x) * tt), z - (p0.z + (p1.z - p0.z) * tt)); y = Math.max(y, yy + r - Math.max(0, dd - r * 0.4) * 0.9); } return y; };
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const v = j / nz, w = i / nx * 2 - 1, x = cx + w * W, z = z0 + (z1 - z0) * v; let y = 0, n = 0; for (const [ox, oz] of [[0, 0], [0.035, 0], [-0.035, 0], [0, 0.035], [0, -0.035]]) { y += hy(x + ox, z + oz); n++; }
      y = y / n + 0.016 + Math.sin(x * 31 + z * 9) * 0.004 + Math.sin(z * 23 - x * 14) * 0.004; if (j < 3) y += 0.012 * (3 - j) / 3 + 0.01; if (Math.abs(w) > 0.94) y -= 0.03;
      pos.push(x, y, z); const cc = j < 4 ? c1 : c0; col.push(cc.r, cc.g, cc.b); if (i < nx && j < nz) { const k = j * (nx + 1) + i; idx.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (a.cover) { a.cover.geometry.dispose(); a.cover.geometry = g; } else { a.cover = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, side: THREE.DoubleSide })); a.cover.castShadow = a.cover.receiveShadow = true; scene.add(a.cover); }
    a.cover.visible = true;
    // and the pillow made up to where the head really is
    { const p = set.pillow, hd = P('head'), k = u; if (p) { const top = hd.y - 0.045 * k, bot = bedY - 0.02, H = Math.max(0.1, top - bot + 0.03); const c = p.parent.worldToLocal(new THREE.Vector3(hd.x, bot + H / 2, hd.z + 0.04 * k)); p.position.copy(c); p.scale.set(1, H / 0.2, 1.05); } }
  }
  // a paper lantern on a string, from the left hand (the First Fire; OURS)
  function paper(id, color) {
    const a = actors[id]; if (!a) return;
    if (!a.paper) { const g = new THREE.Group(), l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 9), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.25), toneMapped: false })); l.scale.y = 1.3; l.position.y = -0.3;
      const cap = new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: 0.8 }), s = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.18, 4), cap); s.position.y = -0.09; g.add(l, s);
      for (const y of [-0.17, -0.43]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 10), cap); r.position.y = y; g.add(r); }
      scene.add(g); a.paper = g; }
    a.paper.visible = true;
  }
  function dress(c, key) {
    const u = c.def.height / 1.86, J = c.J, put = (name, bone, o, p) => { const g = new THREE.Group(); g.position.set(...p); g.add(o); c.bones[bone].add(g); (c.props ||= {})[name] = g; g.visible = false; return g; };
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o }), box = (w, h, d, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w * u, h * u, d * u), m); b.castShadow = true; return b; };
    const Jd = (a, b, k) => [0, 1, 2].map(i => (J[b][i] - J[a][i]) * k), out = (sd, k) => { const n = palmOf(c, sd); return n.multiplyScalar(k * u); };
    if (key === 'seren') {
      const w = washer(0.0082 * u, 0.86), d = V(Jd('fR0R', 'fR1R', 1)).normalize(); w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
      put('ring', 'fR0R', w, Jd('fR0R', 'fR1R', 0.66));   // on the finger, snug (it is 6 mm through the middle there), clear of the web
      // the brush: held like a pencil, the tip still wet with yellow
      const b = new THREE.Group(), st = new THREE.Mesh(new THREE.CylinderGeometry(0.004 * u, 0.005 * u, 0.2 * u, 6), std('#6a4a2c')), tip = new THREE.Mesh(new THREE.ConeGeometry(0.009 * u, 0.034 * u, 7), std('#f2c040', { emissive: '#6a4400' }));
      tip.position.y = 0.115 * u; b.add(st, tip); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V(Jd('handR', 'fM0R', 1)).normalize());
      put('brush', 'handR', b, V(Jd('handR', 'fM0R', 1.15)).add(out('R', 0.03)).toArray());
    }
    if (key === 'kael') { const w = washer(0.0112 * u); w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), out('R', 1).normalize()); put('washer', 'handR', w, V(Jd('handR', 'fM0R', 0.78)).add(out('R', 0.033)).toArray());
      // the ash (canon: "It lands in your hair. On your hands."): flakes laid where they would come to rest, on what is really there
      const on = (n, from, dir, tilt) => { const hit = drop(c, from, dir, n, tilt); return hit; };
      const S0 = c.def.height / 1.86, H = J.head, top = on(46, () => [H[0] + (Math.random() - 0.5) * 0.19 * S0, H[1] + 0.4, H[2] + (Math.random() - 0.5) * 0.2 * S0], [0, -1, 0]);
      put('ash', 'head', flakes(top, H), [0, 0, 0]);
      for (const sd of ['R', 'L']) { const n = out(sd, 1).normalize(), a0 = V(J['hand' + sd]), al = V(Jd('hand' + sd, 'fM0' + sd, 1)), cr = al.clone().cross(n).normalize(); put('ash' + sd, 'hand' + sd, flakes(on(15, () => a0.clone().addScaledVector(al, 0.2 + Math.random() * 1.0).addScaledVector(cr, (Math.random() - 0.5) * 0.06 * u).addScaledVector(n, 0.1).toArray(), n.clone().negate().toArray()), J['hand' + sd]), [0, 0, 0]); } }
    if (key === 'vale' || key === 'warden') {
      const n = out('L', 1).normalize(), a = V(Jd('handL', 'fM0L', 1)).normalize(), g = new THREE.Group(), m4 = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(a, n), a, n);
      if (key === 'vale') { const cv = box(0.17, 0.23, 0.012, std('#4a2a24', { roughness: 0.6 })), pg = box(0.155, 0.215, 0.012, std('#e8e0cc')); pg.position.z = 0.009 * u; g.add(cv, pg); }
      else { const bd = box(0.16, 0.22, 0.006, std('#4a3a2a')), pg = box(0.145, 0.2, 0.004, std('#d8d0bc')); pg.position.z = 0.005 * u; g.add(bd, pg); }
      g.quaternion.setFromRotationMatrix(m4); put('book', 'handL', g, V(Jd('handL', 'fM0L', 1.1)).add(out('L', 0.035)).toArray());
      if (key === 'warden') { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0035 * u, 0.0035 * u, 0.07 * u, 6), std('#a8842c')); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V(Jd('handR', 'fM0R', 1)).normalize()); put('pencil', 'handR', p, V(Jd('handR', 'fM0R', 1.2)).add(out('R', 0.03)).toArray()); }
    }
    if (key === 'tavi') {   // folded, laid over the brow
      const s = (c.def.height * 0.125 * (c.def.build.head ?? 1)) / 0.23, H = J.head, C = [H[0], H[1] + 0.082 * s, H[2] + 0.004 * s], nx = 16, ny = 6, pos = [], idx = [], ray = new THREE.Raycaster(), ms = [];
      c.root.updateMatrixWorld(true); c.root.traverse(o => { if (o.isMesh && o.visible) ms.push(o); });
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {   // cast onto the brow itself, hair and all, so it lies on him and never in him
        const az = (i / nx * 2 - 1) * 1.02, el = 0.3 + j / ny * 0.5 + Math.sin(i * 1.3) * 0.02, d = V([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]);
        ray.set(V(C).addScaledVector(d, 0.3), d.clone().negate()); ray.far = 0.4; const h = ray.intersectObjects(ms, false)[0], r = (h ? 0.3 - h.distance : 0.09 * s) + (j === 0 || j === ny ? 0.003 : 0.0065) + Math.sin(i * 2.1 + j * 1.7) * 0.0008;
        pos.push(C[0] + d.x * r - H[0], C[1] + d.y * r - H[1], C[2] + d.z * r - H[2]); if (i < nx && j < ny) { const k = j * (nx + 1) + i; idx.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, std('#bdb8a6', { side: THREE.DoubleSide, roughness: 0.95 })); m.receiveShadow = true;
      put('cloth', 'head', m, [0, 0, 0]);
    }
    if (key === 'ilse') {   // a leaf of gold, held by its edge
      const q = new THREE.PlaneGeometry(0.046 * u, 0.046 * u, 5, 5), qp = q.attributes.position; for (let i = 0; i < qp.count; i++) qp.setZ(i, Math.sin(i * 2.7) * 0.0012); q.computeVertexNormals();
      const lf = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: '#f0c050', metalness: 0.9, roughness: 0.25, emissive: '#b87410', side: THREE.DoubleSide, flatShading: true })), d = V(Jd('fI1R', 'fI2R', 1)).normalize(); lf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); put('leaf', 'fI2R', lf, d.multiplyScalar(0.05 * u).toArray()); }
    if (key === 'ilse') { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2d8').multiplyScalar(1.8), toneMapped: false })), n = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.06, 8), std('#3a342c', { metalness: 0.6 })); n.position.y = -0.045; g.add(b, n); put('lamp', 'handR', g, V(Jd('handR', 'fM0R', 1.1)).add(out('R', 0.05)).toArray()); }
  }
  const prop = (id, name, on = true) => { const p = actors[id].c.props?.[name]; if (p) p.visible = on; };
  // the ground under a point, from the set (the furnace step, the mouth)
  const ground = (x, z) => set?.height ? set.height(x, z) : 0;
  // a halberd for a Warden: held upright at the right hand, the butt near the floor. It lives in the world and follows
  // the hand (a socket-parented pole swings with the wrist and goes through bodies). tilt > 0 drives the butt forward.
  function halberd(a) {
    if (a.halberd) return;
    const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 0.7 }), st = new THREE.MeshStandardMaterial({ color: '#c4c8ce', roughness: 0.38, metalness: 0.6 });
    const inner = new THREE.Group(); g.add(inner);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 2.2, 8), wood); shaft.position.y = 0.2; inner.add(shaft);
    const butt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.1, 8), st); butt.position.y = -0.88; inner.add(butt);
    // the axe: a crescent edge on a neck, flat to the shaft
    const sh = new THREE.Shape(); sh.moveTo(0, -0.07); sh.lineTo(0.08, -0.06); sh.quadraticCurveTo(0.2, -0.16, 0.25, -0.15); sh.quadraticCurveTo(0.2, 0, 0.25, 0.16); sh.quadraticCurveTo(0.2, 0.15, 0.08, 0.06); sh.lineTo(0, 0.07); sh.closePath();
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }); hg.translate(0, 0, -0.005); hg.rotateY(-Math.PI / 2);
    const head = new THREE.Mesh(hg, st); head.position.set(0, 1.08, 0.0); inner.add(head);
    const back = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.12, 6), st); back.rotation.x = -Math.PI / 2; back.position.set(0, 1.12, -0.07); inner.add(back);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.32, 8), st); spike.position.y = 1.45; inner.add(spike);
    g.traverse(o => { o.castShadow = true; }); scene.add(g); a.halberd = g; a.hInner = inner; a.tilt = 0; a.tiltWant = 0;
  }
  const HALBERD_WALK = walking({ R: true });   // the hand on the shaft does not swing
const _v = new THREE.Vector3();
  function holdHalberd(a, dt) {
    const g = a.halberd; g.visible = a.c.root.visible && !a.noHalberd; if (!g.visible) return;
    a.c.sockets.gripR.getWorldPosition(_v);
    a.tilt += (a.tiltWant - a.tilt) * Math.min(1, dt * 14);
    // the butt never goes into the floor: the shaft slides through the hand instead
    g.position.set(_v.x, Math.max(_v.y, a.pos.y + 0.95), _v.z);
    g.rotation.set(0, a.facing, 0); a.hInner.rotation.x = -a.tilt;
  }
  // Brand's baton: a stick of hardwood with a leather grip, in place of the blade (the def's sword gives the socket)
  function baton(c) {
    const b = c.sockets?.blade?.group; if (!b) return;
    b.children.forEach(o => { o.visible = false; o.userData.tool = 'sword'; });
    const wood = new THREE.MeshStandardMaterial({ color: '#4a3020', roughness: 0.55 }), lea = new THREE.MeshStandardMaterial({ color: '#241a14', roughness: 0.8 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.021, 0.62, 10), wood); rod.rotation.x = Math.PI / 2; rod.position.z = 0.24; rod.castShadow = true; b.add(rod);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.14, 10), lea); grip.rotation.x = Math.PI / 2; grip.position.z = 0.0; b.add(grip);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), lea); knob.position.z = -0.08; b.add(knob);
    [rod, grip, knob].forEach(o => (o.userData.tool = 'baton'));
  }
  // The forge's tools (OURS): Brand's hammer and the tongs, carried in the blade socket in place of the sword or
  // baton. Socket z runs along the handle, y along the edge: the hammer's face strikes along y.
  function tools(c) {
    const b = c.sockets?.blade?.group; if (!b || b.userData.tools) return; b.userData.tools = true;
    const ash = new THREE.MeshStandardMaterial({ color: '#6a4a30', roughness: 0.6 }), st = new THREE.MeshStandardMaterial({ color: '#2e3034', metalness: 0.8, roughness: 0.45 });
    const hm = new THREE.Group(); hm.userData.tool = 'hammer';
    const hdl = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.38, 8), ash); hdl.rotation.x = Math.PI / 2; hdl.position.z = 0.12; hm.add(hdl);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), st); head.position.z = 0.3; head.position.y = -0.01; hm.add(head);
    const tg = new THREE.Group(); tg.userData.tool = 'tongs';
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.008, 0.5, 6), st); r.rotation.x = Math.PI / 2; r.rotation.y = s * 0.04; r.position.set(s * 0.012, 0, 0.2); tg.add(r);
      const j = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.03, 0.06), st); j.position.set(s * 0.008, 0, 0.46); tg.add(j); }
    [hm, tg].forEach(g => { g.traverse(o => (o.castShadow = true)); g.visible = false; b.add(g); });
  }
  function tool(id, which) {
    const c = actors[id].c, b = c.sockets?.blade?.group; if (!b) return; tools(c);
    b.visible = !!which; b.children.forEach(o => (o.visible = o.userData.tool === which || (which === 'own' && !o.userData.tool)));
    if (which) b.visible = true;
  }
  // things that follow somebody from frame to frame, and things laid on them for one scene; both go when the cast changes
  let live = [], laid = [], undo = null;
  const lay = (o, on = scene) => { if (!o.parent) on.add(o); laid.push(o); return o; };
  const clearLaid = () => { live = []; undo?.(); undo = null; for (const o of laid) { o.removeFromParent(); o.traverse(m => m.geometry?.dispose()); } laid = []; };
  // drawn on the wrist and the hands (the First Fire)
  function chalk(id, hands = ['R', 'L']) { const c = actors[id].c, m = chalkMat(), u = c.def.height / 1.86; for (const s of hands) { const w = V(c.J['hand' + s]), k = V(c.J['fM0' + s]), n = palmOf(c, s), at = w.clone().lerp(k, 0.62), al = k.clone().sub(w); lay(onSkin(c, 'hand' + s, at, n, al, 0.082 * u, 0.1 * u, m)); lay(onSkin(c, 'hand' + s, at, n.clone().negate(), al, 0.082 * u, 0.1 * u, m)); } }
  const SUN_TURN = 0.8;   // the arm turns over less than the hand does: the inside of the wrist as it lies when his palm is up
  function wristSun(id, s = 'R') { const c = actors[id].c, S = sunMark(), w = V(c.J['hand' + s]), e = V(c.J['fore' + s]), al = w.clone().sub(e), n = palmOf(c, s).applyAxisAngle(al.clone().normalize(), SUN_TURN); lay(onSkin(c, 'fore' + s, w.clone().addScaledVector(al.clone().normalize(), -0.052), n, al, 0.066, 0.066, S.mat, 12)); S.draw(0); return S; }
  async function cast(list) {
    clearLaid(); for (const [, n] of list) if (!templates.has(n)) Baked.want(BEFORE[n], body(n));   // everybody's file sent for at once, not each as his turn comes
    for (const k in actors) { actors[k].c.root.visible = false; if (actors[k].halberd) actors[k].halberd.visible = false; if (actors[k].lantern) actors[k].lantern.visible = actors[k].pool.visible = false; if (actors[k].paper) actors[k].paper.visible = false; if (actors[k].cover) actors[k].cover.visible = false; }
    for (const [id, keyName, x, z, face, pose] of list) {
      const a = await actor(id, keyName); check();
      a.c.root.visible = true; a.turnTo = null; a.face = a.c.def.rest || 'mask'; place(id, x, z, face); a.walkTo = null; a.lookAt = null; a.an.look = null; a.an.speed = 0; a.an.walk?.set(0, 0, 0);
      a.an.override = null; a.an.guard = a.P[pose || 'stand']; a.an.prev = null; a.an.action = null; a.an.force = true; a.an.replant();
      a.home = pose && a.P[pose] ? pose : 'stand'; a.line = null; a.talkUntil = 0; if (a.c.props) for (const k in a.c.props) a.c.props[k].visible = k === 'ring';   /* she wears it from the First Fire on */
      if (keyName === 'kael') burns(id, !/^(firstfire|theline)$/.test(curId));
      a.fixedY = false; a.c.root.position.y = ground(x, z); a.c.root.rotation.x = 0; a.an.replant();
      if (/^warden/.test(keyName)) { halberd(a); a.tilt = a.tiltWant = 0; a.noHalberd = false; }
      if (a.c.sockets?.blade?.group?.userData.tools) tool(id, keyName === 'brand' ? 'baton' : 'own');
    }
    renderer.compile(scene, camera);
  }
  function place(id, x, z, face) { const a = actors[id]; a.pos.set(x, a.pos.y, z); if (face != null) { a.facing = typeof face === 'string' ? faceTo(a, actors[face].pos) : face; a.c.root.rotation.y = a.facing; } a.an.replant(); a.an.cape?.teleport?.(); }
  const faceTo = (a, p) => Math.atan2(p.x - a.pos.x, p.z - a.pos.z);
  // a held pose: on the feet (stand, tall...) or free of the ground (kneel, lie)
  function pose(id, name, fade = 0.45) {
    const a = actors[id], P = a.P[name], free = /kneel|bowed|fold|lie|rest/.test(name);
    a.an.prev = a.an.pose; a.an.fade = 0; a.an.fadeDur = fade;
    a.an.rig.flat = !!P.lieFlag;
    if (free) a.an.override = P; else { a.an.override = null; a.an.guard = P; }
    a.an.force = true; if (!free) a.an.replant();
  }
  function turn(id, to) { const a = actors[id]; a.turnTo = typeof to === 'number' ? to : faceTo(a, Array.isArray(to) ? V([to[0], 0, to[1]]) : actors[to].pos); }
  function look(id, at) {
    const a = actors[id];
    a.lookAt = at == null ? null : typeof at === 'string' ? actors[at] : Array.isArray(at) ? V(at) : at;   // a name: that person's eyes, wherever they go
    a.lookSetT = t;
  }
  // the hands take up a gesture, on the feet as they are; at the end of the line they come home again
  function gest(id, name, fade = 0.26) {
    const a = actors[id], P = a.P[name]; if (!P || a.an.override || a.an.guard === P) return;
    a.an.prev = a.an.pose; a.an.fade = 0; a.an.fadeDur = fade * (a.key === 'celestine' || a.key === 'brand' ? 2.2 : 1); a.an.guard = P; a.an.force = true;
    a.line = name === a.home ? null : name;
  }
  // one to keep, line after line, until it is changed
  const stay = (id, name, fade = 0.35) => { const a = actors[id]; a.home = name; gest(id, name, fade); a.line = null; };
  const settle = () => { for (const k in actors) { const a = actors[k]; if (a.line && a.c.root.visible) gest(k, a.home, 0.45); a.line = null; } };
  // everything one person does at one moment: { face, look, hands, pose, turn, nod }
  function act(id, o) {
    const a = actors[id]; if (!a) return;
    if (o.face) a.face = o.face;
    if (o.look !== undefined) look(id, o.look);
    if (o.turn !== undefined) turn(id, o.turn);
    if (o.pose) pose(id, o.pose, o.fade);
    if (o.hands) gest(id, o.hands, o.fade);
    if (o.nod) { a.nodT = t; a.nodK = o.nod; }
  }
  // the eyes of someone, where they really are (knelt, stooped, on their back)
  function eyesOf(a, out) {
    a.c.bones.head.getWorldPosition(out); out.y += a.an.override?.lieFlag ? 0.02 : 0.075 * a.c.def.height / 1.86; return out;
  }
  // walk to a place; resolves on arrival
  function walk(id, x, z, speed = 1.2) {
    const a = actors[id]; a.walkTo = V([x, 0, z]); a.speed = speed; a.walkBy = t + Math.hypot(x - a.pos.x, z - a.pos.z) / speed * 1.7 + 2.5;
    return new Promise((res) => { a.arrive = res; });
  }

  // a group reacting, one after another and not as one (OURS): a face, a flinch, a look, each a beat apart
  function react(ids, o = {}) {
    ids.filter(id => actors[id]?.c.root.visible).forEach((id, i) => {
      wait((o.from || 0) + i * (o.step ?? 0.22) + Math.random() * 0.12).then(() => {
        const a = actors[id]; if (!a?.c.root.visible) return;
        if (o.face) a.face = Array.isArray(o.face) ? o.face[i % o.face.length] : o.face;
        if (o.flinch) a.an.hitReact?.(0, o.flinch * (0.7 + Math.random() * 0.5));
        if (o.look !== undefined) look(id, o.look && o.look.isVector3 ? o.look.clone() : o.look);
      }).catch(() => {});
    });
  }
  // ------------------------------------------------------------------ the camera
  // over the shoulder (a cut, as shot and reverse shot are cut): the camera behind `from`'s shoulder (side 1 = his right as he faces), on `to`'s face, worked out
  // from where they actually stand (a walk the player made can end anywhere in its circle)
  function ots(to, from, side = 1, dur = 0, back = 1.15, off = 0.72, lens = 0.6) {
    const A = actors[to], B = actors[from], ha = eyesOf(A, _e1).y, hb = eyesOf(B, _e2).y;
    const dx = B.pos.x - A.pos.x, dz = B.pos.z - A.pos.z, l = Math.hypot(dx, dz) || 1, nx = dx / l, nz = dz / l;
    // B faces A, along -n: his right hand is (n.z, -n.x)
    // the shoulder asked for, unless someone else stands (or lies) there: then the other, then pulled in tight
    const at = (sd, bk) => [B.pos.x + nx * bk + nz * sd * off, hb + 0.06, B.pos.z + nz * bk - nx * sd * off];
    const room = (p) => { let m = 9; for (const k in actors) { const o = actors[k]; if (o === A || o === B || !o.c.root.visible) continue; m = Math.min(m, Math.hypot(o.pos.x - p[0], o.pos.z - p[2]) - (o.fixedY ? 0.6 : 0)); } return m; };   // (someone lying down takes more room)
    let p = [at(side, back), at(-side, back), at(side, back * 0.7), at(-side, back * 0.7)].find(q => room(q) > 0.55);
    if (!p) p = at(side, back * 0.6);
    const far = Math.hypot(p[0] - A.pos.x, p[2] - A.pos.z);
    shot(p, [A.pos.x, ha - 0.1, A.pos.z], dur, 0.03, Math.min(lens, 2 * Math.atan(0.5 / far) * 180 / Math.PI / 36));   // and never further off than head to waist
  }
  // a close-up (OURS): from the side they are looking, turned `a` degrees off their eyeline (the sign picks the cheek), `size` metres
  // of them from top to bottom of the frame. It looks for a place nobody else is standing in.
  function cu(id, o = {}) {
    const A = actors[id], e = eyesOf(A, _e1), L = o.to ?? A.lookAt, size = o.size ?? 0.62;
    let fx = Math.sin(A.facing), fz = Math.cos(A.facing), D = 9;
    if (L) { const q = typeof L === 'string' ? eyesOf(actors[L], _e2) : L.isVector3 ? L : Array.isArray(L) ? _e2.set(...L) : eyesOf(L, _e2), dx = q.x - e.x, dz = q.z - e.z, l = Math.hypot(dx, dz); if (l > 0.35) { fx = dx / l; fz = dz / l; D = l; } }
    const dist = o.dist ?? 1.35, place = (deg, d) => { const r = deg * Math.PI / 180, c = Math.cos(r), n = Math.sin(r); return [e.x + (fx * c + fz * n) * d, e.y + (o.up ?? 0.02), e.z + (fz * c - fx * n) * d]; };
    const clear = (p) => { for (const k in actors) { const b = actors[k]; if (b === A || !b.c.root.visible) continue; const vx = p[0] - e.x, vz = p[2] - e.z, bx = b.pos.x - e.x, bz = b.pos.z - e.z, l2 = vx * vx + vz * vz, u = Math.max(0, Math.min(1.25, (bx * vx + bz * vz) / l2)); if (eyesOf(b, _e2).y > e.y - 0.25 && Math.hypot(bx - vx * u, bz - vz * u) < (u > 0.2 ? 0.34 : 0.1)) return false; } for (const r of set?.blocks || []) if (p[1] < 1.3 && p[0] > r[0] && p[0] < r[2] && p[2] > r[1] && p[2] < r[3]) return false; return true; };
    const a = o.a ?? 24; let p = null;
    for (const d of [dist, dist * 0.8]) { for (const deg of [a, -a, a * 1.7, -a * 1.7, a * 2.4, -a * 2.4]) { const q = place(deg, d); if (clear(q)) { p = q; break; } } if (p) break; }
    p = p || place(a, dist * 0.7); void D;
    const d = Math.hypot(p[0] - e.x, p[2] - e.z);
    shot(p, [e.x, e.y - size * (o.low ?? 0.09), e.z], o.dur || 0, o.drift ?? 0.015, 2 * Math.atan(size / 2 / d) * 180 / Math.PI / 36);
  }
  // a push in on the shot that is up
  function push(k = 0.86, dur = 4) { const q = cam.to ? cam.to[0] : cam.p, w = cam.to ? cam.to[1] : cam.a, ln = cam.lens; shot([w.x + (q.x - w.x) * k, w.y + (q.y - w.y) * k, w.z + (q.z - w.z) * k], [w.x, w.y, w.z], dur, 0.01, ln); }
  // on a cut: the first of them a step nearer the other, for their hands to meet
  function near(id, to, gap) { const a = actors[id], b = actors[to], dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, l = Math.hypot(dx, dz) || 1; if (l > gap) place(id, b.pos.x + dx / l * gap, b.pos.z + dz / l * gap, to); turn(to, id); }
  // what a hand is doing, close
  function insert(id, sd = 'R', o = {}) {
    const A = actors[id], h = A.c.sockets['grip' + sd].getWorldPosition(new THREE.Vector3()), f = A.facing + (o.a ?? 35) * Math.PI / 180, d = o.dist ?? 0.8;
    shot([h.x + Math.sin(f) * d, h.y + (o.up ?? 0.3), h.z + Math.cos(f) * d], [h.x, h.y + (o.y ?? 0.02), h.z], o.dur || 0, 0.012, 2 * Math.atan((o.size ?? 0.42) / 2 / Math.hypot(d, o.up ?? 0.3)) * 180 / Math.PI / 36);
  }
  const _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3();
  // lens: a share of the base field of view. Shot and reverse shot are on a longer lens, so the face being spoken to
  // fills more of the frame and the near shoulder less of it (OURS)
  // a camera that goes with whoever the player is walking: the same way of looking all the way (so the stick means the same thing),
  // kept inside the walls, a little ahead of them toward where they are bound (less ahead on a narrow screen)
  function trail(id, off, ahead, box) { trailTo(actors[id].pos, { off, ahead, box }); shot([_tp.x, _tp.y, _tp.z], [_ta.x, _ta.y, _ta.z]); cam.trail = { id, off, ahead, box }; }
  let slowT = 1; const _tp = new THREE.Vector3(), _ta = new THREE.Vector3(), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  function trailTo(q, { off, ahead, box }) { const k = Math.min(1, camera.aspect / 1.6); _tp.set(cl(q.x + off[0], box[0], box[2]), off[1], cl(q.z + off[2], box[1], box[3])); _ta.set(q.x + ahead[0] * k, ahead[1], q.z + ahead[2] * k); }
  function shot(p, at, dur = 0, drift = 0.04, lens = 1) {
    cam.lens = lens; cam.trail = null;
    // a quick move across a long way flies through whatever stands between: cut instead (a slow push-in still glides)
    if (dur && dur < 3 && cam.p.distanceTo(V(p)) > 5.5) dur = 0;
    // and so does a quick swing of the view: half way round, the camera looks at whatever lies between (a crowd at the waist)
    if (dur && dur < 3) { const d0 = cam.a.clone().sub(cam.p).normalize(), d1 = V(at).sub(V(p)).normalize(); if (d0.angleTo(d1) > 1.05) dur = 0; }
    if (!dur) { slowT = 1; cam.p.set(...p); cam.a.set(...at); cam.to = null; }
    else { cam.from = [cam.p.clone(), cam.a.clone()]; cam.to = [V(p), V(at)]; cam.u = 0; cam.dur = dur; }
    cam.drift = drift;
  }

  // ------------------------------------------------------------------ words on the screen
  function readTime(s) { return Math.min(9, Math.max(2.4, 1.0 + s.length * 0.052)); }
  // o.score: what happens inside the line: [how far through the voice (0 to 1), who, { face, look, hands, ... }] or [how far, a function]
  async function line(who, text, o = {}) {
    check(); dropLoad();
    ui.sub(who, text, o); opts.note?.(who, text);
    if (who && actors[o.id || who.toLowerCase()]) talking = actors[o.id || who.toLowerCase()];
    lineT0 = t; lineN++;
    const voiced = Voice.len(who, text), vl = voiced || Math.max(1.2, 0.4 + text.replace(/[^a-z]/gi, '').length * 0.055), score = o.score || [], me = talking; let si = 0;
    const cue = (upto) => { while (si < score.length && score[si][0] <= upto) { const e = score[si++]; if (typeof e[1] === 'function') e[1](); else act(e[1], e[2]); } };
    if (me) { me.handsAt = score.some(e => e[1] === me.id && (e[2]?.hands || e[2]?.pose)) || o.still ? 1e9 : t + 0.3; me.handsN = me.handsN ?? Math.floor(Math.random() * 3); }
    nextHit = false; const t0 = t, dur = o.dur ?? Math.max(readTime(text), voiced + 0.6);
    // the mouth moves for about as long as the words would take to say, not as long as they stay up
    if (talking) { talking.talkUntil = t + (voiced ? dur : Math.min(dur, 0.4 + text.replace(/[^a-z]/gi, '').length * 0.055)); talking.voiceEnd = t0 + vl; }
    cue(0);
    await new Promise((res, rej) => { const k = () => { if (skipping) return rej(new Skip()); cue((t - t0) / vl); if ((nextHit && t - t0 > 0.3) || t - t0 > dur) return res(); requestAnimationFrame(k); }; k(); });
    cue(9);   // tapped on: the camera and the faces still end where the line would have left them
    if (talking) talking.talkUntil = 0;
    nextHit = false; talking = null;
    ui.sub(null); settle();
    await wait(o.after ?? 0.12);
  }
  let talking = null, lineT0 = -9, lineN = 0;
  const NAMES = { kael: 'Kael', kael2: 'Kael', seren: 'Seren', mara: 'Mara', ivo: 'Ivo', tavi: 'Tavi', celestine: 'Celestine', brand: 'Brand', ilse: 'Ilse', nell: 'Nell', vale: 'Vale', tally: 'Tallyman', warden: 'Warden' };
  const say = (id, text, o = {}) => line(NAMES[id] || id, text, { ...o, id });
  const narr = (text, o = {}) => line(null, text, o);
  // Kael's captions, as canon sets them: capitals, the stressed part in italics
  const capt = (text, o = {}) => line(null, text, { ...o, caps: true });
  let loadCard = false;
  const dropLoad = () => { if (loadCard) { loadCard = false; ui.hideCard(); } };
  async function card(title, sub, dur = 3.2) {
    check(); loadCard = false; ui.sub(null); ui.card(title, sub, 0, /FURNACE|MORNING$|^LAST BELL|SEAT KNIFE/.test(title) ? ui.life(BEFORE_MEMORIES.find(q => q.id === curId)?.at) : ''); nextHit = false; const t0 = t;
    await new Promise((res, rej) => { const k = () => { if (skipping) return rej(new Skip()); if ((nextHit && t - t0 > 0.6) || t - t0 > dur) return res(); requestAnimationFrame(k); }; k(); });
    ui.hideCard(); nextHit = false; await wait(0.4);
  }
  async function choose(title, options) {
    check(); dropLoad(); ui.sub(null);
    return new Promise((res, rej) => {
      ctl = { choice: true, rej };
      ui.choice(title, '', options.map((o, i) => ({ name: o, line: '' })), (i) => { ctl = null; res(i); }, false);
    });
  }
  const veil = (v) => { veilOn = v; ui.setVeil(v); };

  // ------------------------------------------------------------------ the scripts
  const S = {
    // ELEVEN MONTHS BEFORE THE FURNACE: the First Fire, Ashgate Square. He asks Seren to marry him with a washer.
    async firstfire() {
      await useSet('square');
      key.color.set('#ffe6b8'); key.intensity = 2.2; key.position.set(-2, 9, -7); key.target.position.set(0, 0, 1.5);
      await cast([['kael', 'kael', -3.6, 5.2, 2.6], ['seren', 'seren', 0.26, 1.86, 2.64], ['ivo', 'ivo', -5.2, -1.2, 1.2], ['mara', 'mara', 4.6, -0.6, -1.8], ['c1', 'crewA', 5.6, 1.8, -2.2], ['c2', 'crewB', -6, 2.4, 1.6],
        // the one night anyone stays out: the tier in twos, with paper lanterns (OURS; fewer of them on a phone)
        ...[['c3', 'crewC', 3.7, -2.7, 1.0], ['c4', 'crewD', 4.5, -2.3, -2.1], ['c5', 'crewA', -4.7, 6.3, 1.2], ['c6', 'crewD', -3.9, 6.7, -1.9], ['c7', 'crewB', 5.3, 2.5, 0.9], ['c8', 'crewC', -4.4, -1.6, 0.4], ['c9', 'crewA', 2.5, 6.6, -0.6]].slice(0, opts.shadows === false ? 4 : 7).map(q => opts.shadows === false ? [q[0], { crewC: 'crewA', crewD: 'crewB' }[q[1]] || q[1], ...q.slice(2)] : q)]);
      ['c3', 'c6', 'c8', 'c9', 'c1'].forEach((id, i) => paper(id, ['#f0a040', '#e86a3a', '#f0c060', '#e85060', '#f0a040'][i])); for (const id of ['c3', 'c9']) if (actors[id]?.c.root.visible) stay(id, 'offerL' in actors[id].P ? 'offerL' : 'stand', 0.01);
      look('c3', 'c4'); if (actors.c4) look('c4', 'c3'); look('c5', 'c6'); look('c6', 'c5');
      actors.kael.face = 'mask'; prop('seren', 'ring', false); prop('seren', 'brush'); look('seren', [0.6, 1.2, 1.2]);
      shot([-6.4, 2.6, 8.8], [-1, 1.2, 1.6]);
      await card('ELEVEN MONTHS BEFORE THE FURNACE', 'The Festival of the First Fire. Ashgate Square.', 4.2);
      // she is painting, and goes on painting until he is there: a stroke, a look at it, a stroke (OURS)
      let painting = true; (async () => { for (let i = 0; painting; i++) { gest('seren', i % 2 ? 'paint2' : 'paint', 0.3); await wait(0.45 + Math.random() * 0.5); } })().catch(() => {});
      veil(false); shot([-5.2, 2.2, 7.6], [-0.6, 1.2, 1.8], 6);
      await narr('Once a year, Cinderwell lights paper lanterns and pretends the Lumen Pillar is the sun. It is the only night anyone stays out past last bell.', { score: [[0.62, () => shot([1.75, 1.5, 2.35], [0.35, 1.32, 1.5], 0, 0.03, 0.62)]] });
      // the walk to her is his to make
      shot([-5.2, 2.2, 7.6], [-0.6, 1.2, 1.8]);
      await control('kael', [-0.5, 2.5], 0.8, 'Walk over to Seren');
      painting = false; look('kael', 'seren'); turn('kael', 'seren');
      look('seren', 'kael'); turn('seren', 'kael');
      ots('seren', 'kael', 1);
      await say('seren', "Don't look. It's not finished.", { score: [[0, 'seren', { face: 'fear', hands: 'hide', fade: 0.16 }], [0.45, 'seren', { face: 'smirk' }]] });
      gest('seren', 'hide', 0.1); cu('kael', { to: 'seren', size: 0.66, a: -26 });
      await say('kael', "It's a sun.", { still: true, score: [[0, 'kael', { look: [0.6, 1.25, 1.2], face: 'warm' }], [0.55, 'kael', { look: 'seren', face: 'smirk' }]] });
      ots('seren', 'kael', 1);
      await say('seren', "It's THE sun. The real one. Orin says it's white-gold, and you can't look straight at it, and it never needs a valve.", { score: [
        [0, 'seren', { face: 'set', hands: 'jab' }], [0.13, 'seren', { face: 'warm', hands: 'sweep', look: [0.6, 1.25, 1.2], turn: [1.4, 2.2] }],
        [0.26, () => shot([1.35, 1.62, 2.3], [0.5, 1.28, 1.4], 0, 0.03, 0.6)],
        [0.5, 'seren', { look: [-1.6, 4.6, -5.5], hands: 'one', turn: 'kael' }], [0.52, () => cu('seren', { to: 'kael', a: 30 })], [0.56, 'kael', { face: 'warm', look: 'seren' }],
        [0.74, 'seren', { look: 'kael', face: 'smirk', hands: 'heart' }]] });
      const k = await choose('', ["I can't look straight at you either. Same problem.", 'Paint me one I can carry, then.', "One day I'll show you the real one."]);
      actors.kael.face = 'smirk'; cu('seren', { size: 0.56, a: 26 });
      if (k === 0) {
        await say('seren', '...That was disgusting.', { score: [[0, 'seren', { face: 'worry', hands: 'mouth' }], [0.3, 'seren', { face: 'smirk', nod: -0.12 }]] });
        await say('seren', 'Say it again.', { score: [[0, 'seren', { face: 'warm', hands: 'collar', nod: 0.1 }], [0.7, 'kael', { face: 'warm' }]], after: 0.5 });
      } else if (k === 1) await say('seren', 'Greedy. You always want the one you can hold.', { score: [[0, 'seren', { face: 'smirk', hands: 'jab' }], [0.4, 'seren', { hands: 'hip' }], [0.62, 'seren', { face: 'warm' }], [0.7, () => cu('kael', { to: 'seren' })]] });
      else await say('seren', "Don't promise me the sky, Kael Brennick. Promise me tomorrow. Tomorrow I can use.", { score: [[0, 'seren', { face: 'worry', hands: 'calm' }], [0.3, () => cu('kael', { to: 'seren' })], [0.32, 'kael', { face: 'mask' }], [0.5, 'seren', { face: 'set', hands: 'collar' }], [0.52, () => cu('seren', { to: 'kael', size: 0.5 })], [0.8, 'seren', { face: 'warm' }]], after: 0.4 });
      // the washer: out of his pocket, into his palm, and her not yet looking
      actors.kael.face = 'worry'; prop('seren', 'brush', false); look('seren', [0.6, 1.2, 1.2]); turn('seren', [0.6, 1.2]); gest('seren', 'hip'); look('kael', [-0.1, 0.9, 2.2]);
      cu('kael', { to: 'seren', size: 0.78, a: 34 });
      await narr('You have been carrying it in your pocket for three weeks. A brass washer from Bank Seven, filed smooth on your lunch breaks until it shines like something that matters.', { score: [
        [0.1, 'kael', { hands: 'show' }], [0.3, () => { prop('kael', 'washer'); insert('kael', 'R', { a: -14, size: 0.27, up: 0.62, dist: 0.42 }); }], [0.72, 'kael', { face: 'warm', look: 'seren' }], [0.74, () => cu('kael', { to: 'seren', a: 34 })]] });
      stay('kael', 'offer'); turn('seren', 'kael');
      await say('kael', "Seren Holloway. I can't give you the sky. But I can give you a perfectly balanced pressure seal.", { still: true, score: [
        [0, 'kael', { face: 'mask' }], [0.12, 'seren', { look: 'kael', face: 'warm' }], [0.22, 'seren', { look: [-0.2, 1.15, 2.3], face: 'fear' }], [0.24, () => cu('seren', { to: 'kael', size: 0.56 })],
        [0.42, 'seren', { face: 'grief' }], [0.5, () => cu('kael', { to: 'seren', size: 0.56, a: -26 })], [0.55, 'kael', { face: 'warm' }], [0.74, () => insert('kael', 'R', { a: -14, size: 0.27, up: 0.62, dist: 0.42 })], [0.8, 'kael', { face: 'smirk' }]] });
      ots('seren', 'kael', 1, 0, 1.0, 0.7, 0.54);
      await say('seren', '...That is the worst proposal in the history of Cinderwell.', { score: [[0, 'seren', { face: 'grief', hands: 'mouth', look: 'kael' }], [0.22, 'seren', { face: 'smirk', hands: 'open' }], [0.6, 'seren', { face: 'warm', hands: 'hip', nod: -0.1 }]] });
      await say('seren', 'Aye. Obviously aye. Put it on me before I come to my senses.', { score: [[0, 'seren', { face: 'warm', nod: 0.16 }], [0.18, 'seren', { nod: 0.12, face: 'smirk' }], [0.42, 'seren', { hands: 'give', look: 'kael' }], [0.5, 'kael', { face: 'warm', look: [-0.12, 1.15, 2.2] }], [0.7, 'seren', { face: 'warm' }]] });
      // on her finger: his hand under hers, and then hers turned over to look at it
      gest('seren', 'give', 0.05); near('kael', 'seren', 0.8); await wait(0.3); { const f = actors.seren.c.bones.fR0R.getWorldPosition(_e1), z = actors.seren.facing + 0.9; shot([f.x + Math.sin(z) * 0.34, f.y + 0.3, f.z + Math.cos(z) * 0.34], [f.x, f.y - 0.01, f.z], 0, 0.006, 0.5); }
      prop('kael', 'washer', false); prop('seren', 'ring'); look('seren', [-0.1, 1.1, 2.15]); await wait(1.0);
      gest('seren', 'ring'); look('seren', [0.0, 1.55, 2.15]); actors.seren.face = 'warm'; cu('seren', { to: 'kael', a: -34, size: 0.6 }); await wait(1.5);
      chalk('kael'); chalk('seren'); chalk('mara', ['R', 'L']); const sun = wristSun('kael');
      stay('kael', 'stand'); gest('seren', 'stand'); actors.kael.face = 'smirk';
      // at the Pillar, with the crew round them: Mara between them with her back to its light (canon: she binds them there; who stands where is OURS)
      set.easelAt?.(1.75, -4.15, -1.15);
      place('seren', 0.47, -3.55, 'kael'); place('kael', -0.45, -3.55, 'seren'); place('seren', 0.47, -3.55, 'kael'); place('mara', 0.0, -4.22, 0);
      place('ivo', -1.55, -2.75, 'kael'); place('c1', 1.6, -2.7, 'seren'); place('c2', -2.35, -3.5, 'mara'); if (actors.c4?.c.root.visible) place('c4', 2.4, -3.35, 'mara'); if (actors.c3?.c.root.visible) place('c3', -1.0, -1.75, 'mara'); if (actors.c5?.c.root.visible) place('c5', 1.05, -1.7, 'mara');
      for (const id of ['c1', 'c2', 'c3', 'c4', 'c5', 'ivo']) if (actors[id]?.c.root.visible) act(id, { face: 'warm', look: 'mara' });
      stay('kael', 'offer', 0.01); stay('seren', 'give', 0.01); stay('mara', 'clasp', 0.01); look('kael', 'seren'); look('seren', 'kael'); actors.kael.face = 'warm'; act('mara', { face: 'warm', look: [0, 1.1, -3.5] });
      shot([0.12, 1.62, 0.9], [0.0, 1.38, -4.0], 0, 0.03, 0.72); react(['ivo'], { face: 'grief', look: 'kael', from: 1.2 });
      await narr('Mara binds you at the Pillar, in front of the whole crew, with chalk on your hands and Ivo crying louder than anyone.', { score: [[0.2, 'mara', { look: 'seren', nod: 0.1 }], [0.4, () => { cu('mara', { size: 0.7, to: [0, 1.5, 0], a: 12 }); }], [0.5, 'mara', { look: 'kael', nod: 0.08 }], [0.72, () => { cu('ivo', { size: 0.66, to: 'kael' }); gest('ivo', 'eyes'); }]] });
      look('ivo', 'kael'); cu('ivo', { size: 0.66, to: 'kael' });
      await say('ivo', "I'm not crying. The square is dusty. The square is VERY dusty.", { score: [[0, 'ivo', { face: 'grief', hands: 'eyes' }], [0.24, 'ivo', { face: 'set', hands: 'big', nod: -0.1 }], [0.5, 'ivo', { face: 'strain', look: [-4, 2.2, -1] }], [0.62, 'ivo', { face: 'grief', look: 'kael', hands: 'eyes', nod: 0.14 }], [0.7, 'seren', { face: 'smirk' }]], after: 0.3 });
      // her finger on his wrist; his eyes go down to it, and hers stay on him (OURS)
      stay('kael', 'offer', 0.3); actors.seren.face = 'warm'; actors.kael.face = 'mask'; look('seren', 'kael'); look('kael', [0.0, 1.05, -3.55]); stay('seren', 'draw', 0.5);
      ots('seren', 'kael', 1, 0, 1.0, 0.7, 0.56);
      await narr('Seren draws the last ray of her sun on your wrist with her finger. "There," she says. "Now you\'ve seen it."', { dur: 6.4, score: [[0.08, () => { near('kael', 'seren', 0.78); const w = actors.kael.c.bones.handR.getWorldPosition(_e1); shot([w.x - 0.05, w.y + 0.42, w.z + 0.24], [w.x - 0.02, w.y, w.z], 0, 0.006, 0.42); let n = 0; live.push((dt) => { n = Math.min(RAYS, n + dt * (n < RAYS - 1 ? 7 : 1.1)); sun.draw(n); }); }], [0.5, 'kael', { look: 'seren', face: 'warm' }], [0.54, () => cu('seren', { to: 'kael', size: 0.52, dur: 0 })], [0.6, () => push(0.86, 4)], [0.8, 'seren', { nod: 0.1 }]] });
      await wait(0.6);
    },

    // LAST BELL: Bay Three, the heart-furnace. The Authority believes in witnesses.
    async lastbell() {
      await useSet('bay');
      key.color.set('#d8c8b0'); key.intensity = 1.0; key.position.set(4, 9, 6); key.target.position.set(0, 0, 0);
      const crew = [['kael', 'kael', 0, 2.0, Math.PI], ['mara', 'mara', -0.8, 2.15, Math.PI], ['ivo', 'ivo', 0.85, 2.1, Math.PI], ['tavi', 'tavi', 0.3, 1.35, Math.PI],
        ['c1', 'crewA', -1.7, 3.0, Math.PI], ['c2', 'crewB', 1.8, 3.1, Math.PI], ['c3', 'crewA', -1.0, 3.6, Math.PI], ['c4', 'crewB', 0.9, 3.7, Math.PI]];
      await cast([...crew, ['seren', 'seren', 0, -1.5, Math.PI], ['wl', 'wardenBrand', -0.85, -1.75, 0, 'post'], ['wr', 'warden', 0.85, -1.75, 0, 'post'], ['celestine', 'celestine', 3.0, -2.2, -0.9, 'waist']]);
      glim.color.set('#ffd0a4');
      actors.kael.face = 'grief'; actors.mara.face = 'set'; actors.ivo.face = 'grief'; actors.tavi.face = 'set'; actors.seren.face = 'set'; stay('tavi', 'fists', 0.01);
      for (const id of ['kael', 'mara', 'ivo', 'tavi', 'c1', 'c2', 'c3', 'c4']) look(id, 'seren');
      shot([4.6, 2.3, 7.4], [0, 1.4, -1.0]);
      await card('LAST BELL', 'Bay Three · The heart-furnace', 3.6);
      veil(false); shot([3.8, 2.0, 6.4], [0, 1.4, -0.6], 7);
      await narr('They did not do it in the dark. The Authority believes in witnesses. All of Crew Three, front row. Tavi too. Especially Tavi.', { score: [[0.5, () => shot([-1.5, 1.55, -0.6], [-0.05, 1.4, 2.2], 0, 0.03, 0.86)], [0.76, () => cu('tavi', { size: 0.6, up: 0.05 })]] });
      shot([-0.75, 1.5, -0.1], [0.12, 1.36, 1.75], 0, 0.02, 0.62);
      await say('kael', "Tav. Don't look. Look at me. Look at my boots.", { still: true, score: [[0, 'kael', { look: 'tavi', hands: 'shoulder', face: 'worry' }], [0.3, 'kael', { face: 'grief' }]] });
      cu('tavi', { size: 0.54, up: 0.03 }); gest('kael', 'shoulder', 0.05);
      await say('tavi', "I'm looking at her. Somebody has to.", { score: [[0, 'tavi', { look: 'seren', face: 'set' }], [0.55, 'tavi', { face: 'grief' }], [0.9, 'tavi', { face: 'set' }]] });
      // she has heard him: over her shoulder, for him (OURS)
      look('seren', 'tavi'); turn('seren', 0.95); actors.seren.face = 'warm'; shot([0.75, 1.5, 0.35], [0.0, 1.45, -1.5], 0, 0.02, 0.5); await wait(1.7);
      turn('seren', Math.PI); look('seren', null); actors.seren.face = 'set'; look('kael', 'seren');
      look('celestine', 'kael'); cu('celestine', { size: 0.72, a: 20 });
      await say('celestine', 'Gratitude, Cinderwell, is not a feeling. It is a practice. One practises.', { score: [[0, 'celestine', { face: 'cool' }], [0.3, 'celestine', { look: 'tavi' }], [0.44, () => { act('kael', { face: 'set', look: 'celestine' }); shot([-0.95, 1.5, -0.2], [0.1, 1.42, 2.0], 0, 0.02, 0.66); }],
        [0.62, 'celestine', { look: 'kael', hands: 'finger' }], [0.68, () => cu('celestine', { size: 0.52, a: 20 })], [0.86, 'celestine', { face: 'smirk' }]] });
      // the hum goes through them from the back, face by face
      react(['c4', 'c2', 'c3', 'c1', 'ivo', 'mara'], { face: 'set', step: 0.8, from: 0.3 }); actors.celestine.face = 'cool';
      shot([1.32, 1.6, 2.35], [0.95, 1.56, 3.7], 0, 0.02, 0.8);
      await narr('Somewhere in the back row, someone starts to hum the shift song. Then another. Then all of Crew Three, low, through closed teeth.', { score: [[0.4, () => shot([-1.95, 1.6, 1.75], [-1.5, 1.52, 3.2], 0, 0.02, 0.78)], [0.62, 'kael', { face: 'set', look: 'seren' }], [0.64, () => shot([-1.7, 1.62, -0.9], [0, 1.42, 2.4], 5, 0.03, 0.84)], [0.8, 'seren', { nod: 0.1, face: 'grief' }]] });
      cu('celestine', { size: 0.5, a: 14 });
      await say('celestine', 'Silence.', { score: [[0, 'celestine', { face: 'stern' }]] });
      actors.celestine.face = 'cool'; Audio.quiet(0.55, 0.8);
      // a Warden goes into the crew, round behind Hollis, who does not turn round, and drives the halberd's butt into his back
      look('wl', 'c1'); look('c1', [-1.7, 1.55, -6]); shot([-3.75, 1.5, 0.9], [-1.55, 1.35, 3.1], 0, 0.02, 0.8);
      react(['c3', 'mara'], { face: 'fear', look: 'wl', from: 1.4, step: 0.5 });
      await walk('wl', -2.75, 2.3, 2.6); await walk('wl', -1.78, 3.86, 1.7); turn('wl', 'c1'); actors.c1.face = 'set';
      await wait(0.55); actors.wl.tiltWant = 1.1; await wait(0.12); ui.flash(); shake = 0.5; snd('thud', 0.9); Audio.quiet(0.08, 0.12); actors.c1.face = 'hurt'; pose('c1', 'fold', 0.12); actors.c1.an.hitReact(0, 1);
      react(['c3', 'mara', 'ivo', 'c2', 'c4', 'tavi'], { face: ['fear', 'worry'], flinch: 0.35, look: 'c1', step: 0.12 });
      actors.kael.face = 'hurt'; await wait(0.5); actors.kael.face = 'grief';
      // and what his own face does then. He is a Warden like the rest (it is Brand; nobody says so)
      await narr('A Warden drives a halberd butt into Hollis the welder. He folds without a sound. The humming stops. The silence after is worse.', { score: [[0.3, () => { actors.wl.tiltWant = 0; look('wl', 'c1'); cu('wl', { to: [-1.6, 1.2, 2.2], size: 0.62, a: 30 }); }], [0.5, 'wl', { face: 'worry' }], [0.66, 'wl', { face: 'shut' }], [0.74, 'wl', { face: 'stern', look: [-1, 1.7, -4] }], [0.78, () => shot([-1.0, 1.5, -0.7], [-0.1, 1.38, 2.0], 0, 0.02, 0.72)], [0.8, 'mara', { face: 'set', look: 'kael' }]] });
      place('wl', -2.0, -0.6, Math.PI); walk('wl', -0.85, -2.9, 1.3);
      // to the furnace
      walk('seren', 0, -2.9, 0.7); walk('wr', 0.85, -2.9, 0.7);
      shot([-0.42, 1.82, 2.95], [0.12, 1.42, -3.4], 0, 0.03, 0.9);
      await wait(2.6);
      snd('doors', 1); Audio.quiet(1, 0.6); set.open(true); set.roar(1); shake = 1.0; ui.flash(); glimK = 3.2; glim.color.set('#ffc48c');
      react(['c3', 'c4', 'c1', 'c2'], { face: 'strain', flinch: 0.6, step: 0.08 }); react(['mara', 'ivo', 'tavi', 'kael'], { face: 'strain', flinch: 0.4, step: 0.1, from: 0.15 });
      react(['c3', 'c4', 'c1', 'c2', 'mara', 'ivo', 'kael'], { face: 'grief', look: 'seren', from: 2.4, step: 0.35 });
      await narr('The Wardens haul the furnace doors open. The heat hits the back row like a slap. The whole bay turns the color of a wound.', { score: [[0.3, () => shot([0.7, 1.55, -1.3], [-0.05, 1.4, 2.2], 0, 0.03, 0.78)], [0.7, () => shot([-0.42, 1.82, 2.95], [0.12, 1.42, -3.4], 0, 0.03, 0.8)]] });
      shot([1.15, 1.55, -1.5], [0, 1.42, -2.9], 0, 0.02, 0.62);
      snd('scrape', 0.9);
      await narr('Her boots scrape on the grating. She is not crying. You will hate yourself, later, for being proud of that.', { score: [[0.28, () => { turn('seren', 'kael'); look('seren', 'kael'); act('seren', { face: 'shut' }); }], [0.45, 'seren', { face: 'set', nod: -0.08 }], [0.72, () => cu('kael', { size: 0.6 })]] });
      const her = (size = 0.56, dur = 0) => cu('seren', { to: 'kael', size, a: 15, up: 0, dur });
      her(0.66);
      await say('seren', 'Hey. Hey, Kael. Look at me. Not at them. At me.', { score: [[0, 'seren', { face: 'worry', look: 'kael' }], [0.18, 'seren', { face: 'warm', hands: 'calm', nod: 0.08 }], [0.44, () => { act('kael', { look: 'seren', face: 'grief' }); cu('kael', { size: 0.52 }); }], [0.62, 'seren', { look: 'wr', face: 'set' }], [0.64, () => her(0.52)], [0.8, 'seren', { look: 'kael', hands: 'heart', face: 'grief' }]] });
      her(0.8);
      await say('seren', 'You were always too much for this place. Too loud, too proud, too much. Good.', { score: [[0, 'seren', { face: 'warm', hands: 'open', nod: -0.1 }], [0.38, 'seren', { face: 'smirk', hands: 'jab', nod: 0.1 }], [0.52, 'seren', { nod: 0.1 }], [0.66, 'seren', { nod: 0.12, face: 'warm' }], [0.82, 'seren', { face: 'set', hands: 'fistUp', nod: 0.16 }]] });
      her(0.4, 2.2);
      await say('seren', 'Be too much for THEM.', { score: [[0, 'seren', { face: 'set', hands: 'fistUp' }], [0.6, 'seren', { face: 'fury', look: 'celestine', nod: 0.1 }]], after: 0.1 });
      look('celestine', 'seren'); actors.celestine.face = 'mask'; cu('celestine', { to: 'seren', size: 0.5 }); await wait(1.1); look('seren', 'kael'); actors.seren.face = 'warm';
      // the back of her hand to the fire, and the brass on it
      gest('seren', 'ring', 0.4); shot([0.5, 1.6, -1.2], [-0.08, 1.52, -2.85], 0, 0.02, 0.5);
      await narr('She lifts her hand so you can see the brass washer on her finger, catching the fire.', { score: [[0.38, () => insert('seren', 'R', { a: 8, up: 0.02, y: 0.045, size: 0.27, dist: 0.9 })], [0.8, () => { cu('kael', { size: 0.5 }); act('kael', { face: 'grief' }); }]] });
      her(0.44);
      await say('seren', "Balance the bank. And don't you DARE stop breathing.", { score: [[0, 'seren', { face: 'grief', hands: 'stand' }], [0.24, 'seren', { face: 'set', nod: 0.08 }], [0.5, 'seren', { face: 'fury', hands: 'jab', nod: 0.16 }], [0.74, 'seren', { face: 'grief', hands: 'heart' }]], after: 0.5 });
      cu('kael', { size: 0.62, a: 12 }); actors.kael.face = 'grief';
      const k = await choose('', ['SCREAM HER NAME.', 'BREAK FREE. RUN FOR HER.', "HOLD HER EYES. DON'T LET HER BE ALONE."]);
      if (k === 0) {
        actors.kael.face = 'scream'; actors.kael.an.hitReact(0, 0.5); cu('kael', { size: 0.5, a: 8 });
        walk('mara', -0.52, 1.82, 1.6).then(() => { turn('mara', 'kael'); look('mara', 'kael'); stay('mara', 'bar', 0.2); }).catch(() => {});
        await narr("You scream her name until something in your throat tears and the sound turns to nothing. Mara's forearm locks across your chest. She is crying too. You will never forgive her for that. You will never forgive anyone for anything.", { score: [[0.12, 'kael', { face: 'rage' }], [0.2, 'kael', { face: 'scream' }], [0.3, () => { shot([0.45, 1.5, 0.35], [-0.16, 1.45, 1.95], 0, 0.02, 0.62); act('mara', { face: 'grief' }); }], [0.31, 'kael', { face: 'scream' }], [0.48, 'kael', { face: 'strain' }], [0.52, 'mara', { face: 'shut' }], [0.6, () => her(0.5)], [0.62, 'seren', { face: 'grief' }], [0.78, () => cu('kael', { size: 0.5, a: 10 })], [0.8, 'kael', { face: 'grief' }]] });
      } else if (k === 1) {
        actors.kael.face = 'fury'; shot([1.9, 1.35, -0.8], [0, 1.2, 1.2], 0, 0.03, 0.9); await walk('kael', 0, 0.4, 2.8); ui.flash(); shake = 0.7; snd('heavy', 0.8); snd('hurt', 0.8); pose('kael', 'fold', 0.1); actors.kael.face = 'hurt';
        walk('ivo', 0.5, 0.7, 2.6).then(() => { turn('ivo', 'kael'); look('ivo', 'kael'); actors.ivo.face = 'grief'; pose('ivo', 'bowed', 0.25); }).catch(() => {});
        await narr("Three steps. You make it three steps. A Warden's halberd takes you across the ribs and the grating comes up to meet your face. You taste iron. You crawl. Ivo lands on your back, sobbing, holding you down, saying sorry, sorry, sorry.", { score: [[0.3, () => shot([1.2, 0.92, -1.45], [0.1, 0.74, 0.65], 0, 0.02, 0.84)], [0.5, 'kael', { face: 'strain', look: 'seren' }], [0.62, () => her(0.5)], [0.63, 'seren', { face: 'grief' }], [0.78, () => shot([1.2, 0.92, -1.45], [0.1, 0.7, 0.62], 0, 0.02, 0.7)]] });
      } else {
        her(0.5); act('seren', { face: 'warm' });
        await narr('You hold her eyes. You do not look away. Not for one second of what comes next. Whatever it costs. You owe her that. You owe her everything.', { score: [[0.18, () => cu('kael', { size: 0.5, a: 10 })], [0.2, 'kael', { face: 'set' }], [0.45, () => her(0.42)], [0.5, 'seren', { nod: 0.08 }], [0.7, () => cu('kael', { size: 0.4, a: 10 })], [0.75, 'kael', { face: 'grief' }]] });
      }
      actors.kael.face = 'grief';
      // one look more, for him; and she walks the last of it
      her(0.5); act('seren', { face: 'warm', look: 'kael', nod: 0.1 }); await wait(1.3);
      turn('seren', Math.PI); look('seren', null);
      shot([-0.3, 1.7, 0.6], [0, 1.42, -4.4], 0, 0.02, 0.72);
      await walk('seren', 0, -4.35, 0.55);
      walk('seren', 0, -5.85, 0.36);
      await narr('She walks the last of it herself. They do not have to push her. She would not give them that.', { score: [[0.4, () => shot([-0.9, 1.5, -0.3], [0.1, 1.4, 2.1], 0, 0.02, 0.74)], [0.42, 'mara', { look: 'seren', face: 'grief' }], [0.6, 'ivo', { face: 'shut' }], [0.7, () => shot([0.05, 1.5, 0.6], [0, 1.35, -5.6], 0, 0.02, 0.7)]] });
      await wait(0.6);
      set.open(false); await wait(1.0); snd('shut', 1); Audio.quiet(0.06, 0.25); actors.seren.c.root.visible = false; shake = 1.4; set.roar(1.5); ui.flash();
      react(['ivo', 'mara', 'c1', 'c2', 'c3', 'c4'], { face: ['shut', 'grief'], flinch: 0.3, look: null, step: 0.18 }); act('tavi', { face: 'grief', look: [0, 1.5, -5.4] }); gest('mara', 'mouth', 0.3);
      shot([0.1, 1.45, -0.8], [0.05, 1.3, 2.0], 0, 0.02, 0.76);
      await narr('The doors close.', { dur: 3.2, score: [[0.8, () => cu('tavi', { size: 0.5, to: [0, 1.4, -5] })]] });
      veil(true); await wait(0.8);
      // the eleven
      ui.loadPlates(Object.values(ELEVEN_SEEN));
      const ELEVEN = [['ONE.', 'She steals your bread on the first day of school and denies it with her mouth full.'], ['TWO.', 'Fifteen. Behind the noodle stall. She kisses you first, then tells the whole tier you started it.'],
        ['THREE.', 'She paints her first sun on your bunk wall. Your mother pretends to be angry for a week.'], ['FOUR.', 'The Tier 8 cave-in. She digs you out with her bare hands. She never once mentions it again.'],
        ['FIVE.', '"Kael Brennick, you are the most arrogant man in the Cinders." "Top three." "Top one."'], ['SIX.', 'The washer. Three weeks of lunch breaks. Her face when she sees it.'],
        ['SEVEN.', 'Pressure-bound at the Pillar. Ivo sobbing. Chalk on both your hands.'], ['EIGHT.', "Tavi's fever. Her hand flat on your back, all night, so you would remember to breathe."],
        ['NINE.', 'The clinic fans spinning up. Her laughing into your collar.'], ['TEN.', '"Be too much for them."'], ['ELEVEN.', '']];
      for (const [n, s] of ELEVEN) { snd('heart', n === 'ELEVEN.' ? 0.9 : 0.55); if (ELEVEN_SEEN[n]) ui.glimT.push(setTimeout(() => ui.glimpse(ELEVEN_SEEN[n], 2.3, 4, true), 420)); await card(n, s, n === 'ELEVEN.' ? 3.2 : 3.4); ui.forget(); }
      // after: ash from the vents
      Audio.quiet(0.4, 2); set.ash(true); actors.seren.c.root.visible = false;
      for (const id of ['c2', 'c3', 'c4']) actors[id].c.root.visible = false;
      place('celestine', 2.6, -1.9, 'kael'); place('wl', 1.8, -2.6, 'kael'); place('wr', 3.4, -2.4, 'kael');
      place('ivo', 1.7, 2.7, Math.PI); pose('ivo', 'stand', 0.01); place('tavi', -1.5, 2.6, Math.PI); place('mara', -1.7, 3.2, Math.PI); pose('mara', 'stand', 0.01); place('c1', -2.7, 3.7, Math.PI); pose('c1', 'stand', 0.01);
      for (const id of ['ivo', 'tavi', 'mara', 'c1']) { act(id, { face: 'grief', look: 'kael' }); actors[id].line = null; } stay('celestine', 'waist', 0.01); stay('mara', 'wring', 0.01);
      place('kael', 0, 1.6, Math.PI); pose('kael', 'bowed', 0.01); for (const n of ['ash', 'ashR', 'ashL']) prop('kael', n); look('kael', null); actors.kael.face = 'grief'; glim.color.set('#ffe2c4'); glimK = 1.7;
      shot([1.5, 1.0, -0.5], [-0.05, 0.86, 1.65], 0, 0.03, 0.8);
      veil(false); await wait(1.0);
      await narr('Ash sifts down from the furnace vents. It lands in your hair. On your hands. You do not brush it off. You will never brush it off.', { score: [[0.36, 'kael', { pose: 'kneelPalms', fade: 1.0 }], [0.3, () => cu('kael', { size: 0.42, a: 30, up: 0.3, to: [0, 0.7, 0.4] })], [0.52, () => insert('kael', 'R', { a: 22, size: 0.36, up: 0.5, dist: 0.5 })], [0.74, () => shot([0.95, 1.2, -0.2], [0, 0.88, 1.5], 0, 0.015, 0.8)], [0.78, 'kael', { face: 'shut' }]] });
      look('celestine', [0, 1.6, -5.4]); actors.celestine.face = 'mask'; cu('celestine', { to: 'kael', size: 0.6, a: 24 });
      await say('celestine', 'Balanced.', { score: [[0, 'celestine', { face: 'mask', look: [0, 1.6, -5.4] }], [0.7, 'celestine', { face: 'cool', look: 'kael' }]] });
      shot([-0.95, 1.62, 2.75], [0.62, 1.06, 0.1], 0, 0.02, 0.92);
      walk('wl', -0.15, -0.45, 0.95).then(() => turn('wl', 'kael')); walk('wr', 1.75, -0.05, 0.95).then(() => turn('wr', 'kael'));   /* and hers with her: one of them is about to be faster than thought */
      await walk('celestine', 0.7, 0.5, 0.95); turn('celestine', 'kael');
      act('kael', { pose: 'kneelFist', look: 'celestine', face: 'grief' });
      cu('celestine', { size: 0.66, a: 22, up: -0.42, low: 0.05 });
      await say('celestine', 'You. The loud one.', { score: [[0, 'celestine', { look: 'kael', face: 'mask', hands: 'finger' }], [0.45, 'celestine', { face: 'cool' }]] });
      await say('celestine', 'Grief is a luxury item, little soot. You will be invoiced.', { score: [[0, 'celestine', { face: 'cool', hands: 'glove', look: [0.62, 1.2, 0.72] }], [0.34, 'celestine', { look: 'kael' }], [0.4, () => cu('kael', { size: 0.52, up: 0.12 })], [0.44, 'kael', { face: 'set' }], [0.66, () => cu('celestine', { size: 0.5, a: 20, up: -0.32, low: 0.08 })], [0.7, 'celestine', { face: 'smirk', hands: 'waist' }]] });
      cu('kael', { size: 0.56, up: 0.1, a: 16 });
      const k2 = await choose('', ['(Spit at her feet.)', '(Say nothing. Memorize her face.)', "I'll see you again."]);
      if (k2 === 0) {
        actors.kael.face = 'fury'; await wait(0.35); actors.kael.face = 'strike'; await wait(0.25); look('celestine', [0.55, 0.5, 1.0]); ui.flash(); shake = 0.8; snd('heavy', 0.8); pose('kael', 'fold', 0.1); actors.kael.face = 'hurt'; shot([-1.0, 0.95, -0.1], [0.05, 0.86, 1.5], 0, 0.02, 0.8);
        await narr('The Warden is faster than thought. You are on the floor again. Your ear is ringing.'); cu('celestine', { size: 0.52, a: 20, up: -0.3, low: 0.08, to: 'kael' });
        await say('celestine', 'Charming. Invoice him for the cleaning as well.', { score: [[0, 'celestine', { face: 'cool', look: [0.55, 0.5, 1.0] }], [0.4, 'celestine', { face: 'smirk', look: 'wl', hands: 'away' }]] });
      } else if (k2 === 1) {
        actors.kael.face = 'set'; cu('celestine', { size: 0.46, a: 16, up: -0.1 });
        await narr('You memorize her. The exact gold of her eyes. The tiny scar at her hairline, the only flaw on her. The way she smells, like rain you have never felt.', { score: [[0.12, () => { const e = eyesOf(actors.celestine, _e1); shot([e.x - 0.42, e.y + 0.04, e.z + 0.85], [e.x, e.y, e.z], 0, 0.008, 0.32); }], [0.4, () => { const e = eyesOf(actors.celestine, _e1); shot([e.x + 0.36, e.y + 0.1, e.z + 0.8], [e.x + 0.02, e.y + 0.07, e.z], 0, 0.008, 0.28); }], [0.68, () => cu('kael', { size: 0.4, up: 0.08, a: 12 })]] });
        cu('celestine', { size: 0.5, a: 20, up: -0.2 });
        await say('celestine', '...What an unpleasant stare. Do keep it. It suits the décor.', { score: [[0, 'celestine', { face: 'mask', look: 'kael' }], [0.45, 'celestine', { face: 'smirk' }], [0.7, 'celestine', { look: [-3, 2.6, 6], hands: 'away', face: 'cool' }]] });
      } else {
        actors.kael.face = 'set'; cu('celestine', { size: 0.52, a: 20, up: -0.3, low: 0.08 });
        await say('celestine', 'Everyone does, eventually.', { score: [[0, 'celestine', { face: 'cool', look: 'kael' }], [0.55, 'celestine', { look: [4, 1.7, -2], turn: 1.6 }]] });
        await say('celestine', 'From below.', { score: [[0, 'celestine', { look: 'kael', face: 'smirk' }]], after: 0.3 });
      }
      look('celestine', null); walk('celestine', 5, -3, 1.0); walk('wl', 5.6, -3.6, 1.1); walk('wr', 6, -2.6, 1.1);
      cu('kael', { size: 0.62, up: 0.1, a: 18, to: [2, 1.6, -1] });
      await wait(1.4); actors.kael.face = 'grief';
      pose('kael', 'bowed'); look('kael', null);
      look('mara', 'kael'); actors.mara.face = 'grief'; shot([-0.5, 1.15, -0.55], [-0.32, 1.12, 1.75], 0, 0.02, 0.86);
      await walk('mara', -0.56, 1.72, 1.1); turn('mara', 'kael'); stay('mara', 'lift'); await wait(0.3); cu('mara', { size: 0.46, a: 28, to: 'kael', low: 0.03 });
      // it breaks on his name, and she does not let it
      await say('mara', "Kael. Kael, son. Get up. She'd want you up.", { still: true, score: [[0, 'mara', { face: 'grief', look: 'kael' }], [0, 'kael', { look: [0, 0.2, 0.9] }], [0.14, 'mara', { face: 'shut' }], [0.22, 'mara', { face: 'grief' }], [0.42, 'mara', { face: 'set', look: [-0.2, 1.7, -3], nod: -0.08 }], [0.52, 'mara', { look: 'kael' }], [0.66, 'mara', { face: 'worry', nod: 0.1 }]] });
      shot([-0.75, 1.35, -0.6], [-0.2, 1.3, 1.65], 0, 0.02, 0.8); pose('kael', 'stand', 0.9); await wait(0.5); stay('mara', 'stand', 0.7); await wait(0.6);
      turn('kael', Math.PI); look('kael', [0, 1.6, -5]); actors.kael.face = 'shut';
      cu('kael', { size: 0.66, a: 18, to: [0, 1.6, -5] });
      await say('kael', 'She told me to breathe.', { still: true, score: [[0, 'kael', { face: 'shut' }], [0.45, 'kael', { face: 'grief' }]] });
      await say('kael', 'So every breath I take now is hers.', { still: true, score: [[0, 'kael', { face: 'grief', hands: 'heart' }], [0.6, 'kael', { face: 'set' }]] });
      cu('kael', { size: 0.44, a: 10, to: [0, 1.6, -5], dur: 1.6 });
      await say('kael', 'And every breath THEY take is mine.', { still: true, score: [[0, 'kael', { face: 'set' }], [0.4, 'kael', { face: 'fury', nod: 0.08 }]] });
      Audio.quiet(0.12, 1.2);
      await narr('Something in you goes quiet, and stays quiet.', { score: [[0, 'kael', { face: 'mask' }]] });
      push(0.8, 5);
      snd('heart', 0.8); Audio.quiet(0.7, 2.5);
      await narr('Something else wakes up, and does not go back to sleep.', { score: [[0.35, 'kael', { face: 'fury' }]] });
      veil(true); await wait(0.9);
      // home, two nights on: the tin on the table, and what is in it (the words say what; the room and the shots are OURS)
      await useSet('k7'); Audio.quiet(0.45, 0.2); set.tin(1); const T = set.tinAt, tin = (dx, up, dz, y, lens, dur = 0) => shot([T[0] + dx, T[1] + up, T[2] + dz], [T[0], T[1] + y, T[2]], dur, 0.006, lens);
      key.color.set('#8a9ac8'); key.intensity = 0.3; key.position.set(3, 7, 5); key.target.position.set(1, 0, 0);
      await cast([['kael', 'kael', 1.12, -0.12, 0]]);
      const box = [T[0], T[1] + 0.04, T[2]]; act('kael', { face: 'mask', look: box });
      shot([2.75, 1.62, 2.35], [1.1, 1.08, 0.25], 0, 0.02, 0.84); veil(false); await wait(1.2);
      await narr('Two days later, a tin arrives at your door. Authority grey, with a little sun stamped on the lid.', { score: [[0.42, () => tin(0.1, 0.36, 0.52, 0.04, 0.42)], [0.7, () => tin(0.06, 0.3, 0.4, 0.05, 0.34, 3)]] });
      cu('kael', { size: 0.54, a: 14, up: -0.06 }); await wait(0.9); snd('laid', 0.45); set.tin(2); await wait(0.5);
      await narr('Inside: a cup of ash. Less than you would think. And a brass washer, blackened, still round.', { score: [[0, () => tin(0.0, 0.5, 0.26, 0.02, 0.4)], [0.3, 'kael', { face: 'grief' }], [0.34, () => cu('kael', { size: 0.5, a: 14, up: -0.06 })], [0.6, () => { tin(0.02, 0.4, 0.2, 0.03, 0.26); }]] });
      snd('page', 0.8); set.tin(3);
      await narr('And an invoice. COMMITMENT FUEL — 14 SCRIP, deducted from future wages. GRATITUDE IS BREATH.', { score: [[0, () => shot([T[0] - 0.15, T[1] + 0.52, T[2] + 0.3], [T[0] - 0.15, T[1], T[2] + 0.055], 0, 0.004, 0.42)], [0.5, 'kael', { face: 'mask' }]] });
      await narr('They returned the ring. They kept the girl. And they sent you the bill for the fire.', { score: [[0, () => tin(0.02, 0.4, 0.2, 0.03, 0.26)], [0.28, 'kael', { face: 'grief' }], [0.3, () => cu('kael', { size: 0.52, a: -12, up: -0.04 })], [0.6, 'kael', { face: 'shut' }], [0.8, () => { act('kael', { face: 'fury' }); snd('heart', 0.8); }]], after: 0.9 });
      await card('SOOTBORN', 'What they call us. What they will remember.', 4);
    },

    // THE TABLE: Pump Room Seven, half a year after the furnace. Ilse makes him an heir.
    async table() {
      const over = (size) => { const e = eyesOf(actors.kael, _e1), d = Math.hypot(0.6, 0.62, 0.3); shot([e.x - 0.6, e.y + 0.62, e.z + 0.3], [e.x, e.y, e.z + 0.06], 0, 0.012, 2 * Math.atan(size / 2 / d) * 180 / Math.PI / 36); };   // his face, from above
      await useSet('pump'); set.room('gild');
      key.color.set('#b8c0d8'); key.intensity = 0.25; key.position.set(-3, 6, 4); key.target.position.set(0, 0, 0);
      await cast([['kael', 'kael', -0.9, 1.9, Math.PI * 0.85], ['ilse', 'ilse', 1.0, -0.4, -1.1, 'clasp']]);
      actors.kael.face = 'mask';
      look('ilse', actors.kael.c.root.position.clone().setY(1.6)); look('kael', [0, 0.85, 0]);
      shot([3.2, 2.1, 3.4], [0, 1.0, 0]);
      await card('HALF A YEAR AFTER THE FURNACE', 'Pump Room Seven. Under Tier Six.', 3.6);
      veil(false); shot([2.8, 1.9, 3.0], [0, 1.0, 0], 6);
      await capt('HALF A YEAR AFTER THE FURNACE. PUMP ROOM SEVEN, UNDER TIER SIX. SEALED BY THE COUNT FOR THIRTY YEARS.');
      await capt('SHE HAD CARRIED IT DOWN A PIECE AT A TIME. A TABLE. A LAMP. *EVERYTHING THEY USE ON THEIR OWN CHILDREN AT TWELVE.*', { score: [[0.5, () => cu('ilse', { size: 0.74, to: 'kael', a: 24 })], [0.55, 'ilse', { face: 'stern' }]] });
      shot([1.75, 1.35, -0.35], [1.05, 0.92, -1.25], 1.6);
      await capt('GOLD WIRE, FINER THAN PACKING THREAD. *THAT SPOOL WOULD BUY TIER SIX ITS AIR FOR A YEAR.* SHE HAD STOLEN IT FOR MY SHINS.');
      // on the table
      veil(true); await wait(0.7);
      place('kael', 0, 0.55, 0); actors.kael.fixedY = true; actors.kael.c.root.position.y = 0.83; pose('kael', 'lie', 0.01); look('kael', [0, 2.05, 0.3]);
      place('ilse', 0.75, 0.1, -Math.PI / 2); pose('ilse', 'clasp', 0.01); look('ilse', [0, 0.95, -0.4]);
      shot([1.7, 1.9, 1.7], [0, 0.95, -0.1]); await wait(0.1);
      // on his back, his boots off him and under the cot (the last caption's), his shins bound for the wire; and the straps over him, where straps go (OURS)
      const K = actors.kael.c, bodyM = K.root.getObjectByName('body'), was = bodyM.material, linen = new THREE.MeshStandardMaterial({ color: '#b8ac94', roughness: 0.95, side: THREE.DoubleSide }), gold = new THREE.MeshStandardMaterial({ color: '#e8b040', metalness: 0.9, roughness: 0.24, emissive: '#6a4208', emissiveIntensity: 0.6 }), tops = [];
      bodyM.material = [was[0], was[1], linen]; K.root.traverse(o => { if (/^bootTop/.test(o.name)) { tops.push(o); o.visible = false; } }); undo = () => { bodyM.material = was; for (const o of tops) o.visible = true; };
      set.boots(true); set.straps(false); actors.kael.an.update(0.02);
      const wire = shins(K, linen, gold); lay(wire.group); wire.climb(0);
      lay(straps(K, 0.82, [[-0.17, /^(chest|spine|pelvis)/], [0.4, /^(thigh|pelvis)/], [0.8, /^(shin|foot)/]], new THREE.MeshStandardMaterial({ color: '#4a3324', roughness: 0.62 }), new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: 0.85, roughness: 0.35 }), wire.group));
      // at his side by the time the shot cuts, with her right hand level with his mouth (or his eyes)
      const atTable = (dz, pz = null) => { const I = actors.ilse; let z = lipsOf(K, _e2).z + dz; if (pz) { place('ilse', 0.6, z, -Math.PI / 2); pose('ilse', pz, 0.001); for (let i = 0; i < 4; i++) I.an.update(0.05); I.c.root.updateMatrixWorld(true); z -= I.c.bones.fI2R.getWorldPosition(_e1).z - (lipsOf(K, _e2).z - 0.052); } I.walkTo = null; I.arrive?.(); I.arrive = null; place('ilse', pz ? 0.6 : 0.62, z, -Math.PI / 2); turn('ilse', -Math.PI / 2); look('ilse', [0, 1.0, z]); };
      veil(false); await wait(0.6);
      await capt('THE STRAPS ARE NOT FOR THE PAIN.', { score: [[0.3, () => shot([-0.72, 1.5, 0.5], [0.05, 0.98, -0.12], 0, 0.02, 0.66)]] });
      await capt('"THEY ARE FOR THE GROWING. A BONE THAT IS BEING LENGTHENED WILL TRY TO GO BACK TO WHAT IT WAS. *SO WILL YOU.*"', { score: [[0, () => cu('ilse', { size: 0.66, to: [0, 1.0, -0.4], a: 24, up: -0.18 })], [0.7, 'ilse', { look: [0, 1.3, -0.5], face: 'worry' }]] });
      shot([0.95, 2.25, 1.3], [0, 0.95, 0.05], 1.8); actors.kael.face = 'hurt';
      walk('ilse', 0.68, 0.72, 0.5).then(() => { turn('ilse', -Math.PI / 2); look('ilse', [0, 0.92, 0.75]); pose('ilse', 'pin', 0.7); }).catch(() => {});   // to his shins
      await capt('FIRST THE BONES.');
      await capt('A CHILD\'S BONES ARE SOFT AND TAKE THE WIRE. MINE HAD TO BE OPENED. *I COUNTED THE PLACES. OF COURSE I COUNTED.*');
      await capt('A FINGER\'S WIDTH A DAY. THE WIRE DOES NOT STRETCH THE BONE. *IT GIVES THE BONE SOMETHING TO CLIMB.*', { score: [[0, () => { shot([-0.8, 1.42, 1.25], [0.03, 0.9, 0.78], 0, 0.02, 0.6); let u = 0; live.push((dt) => { u = Math.min(1, u + dt / 5); wire.climb(u); }); }]] });
      wire.climb(1); await capt('THERE WERE MORE THAN ELEVEN, AND I HAD TO START AGAIN. *THAT WAS THE FIRST MONTH.*', { score: [[0.02, () => over(0.5)], [0.3, 'kael', { face: 'shut' }], [0.6, 'kael', { face: 'strain' }]] });
      actors.kael.face = 'strain'; shot([-1.05, 1.5, -0.55], [0.1, 0.98, -0.4], 1.6);   /* from across the table: Ilse works facing us, not between us and him */
      pose('ilse', 'stand', 0.5); walk('ilse', 0.66, -0.42, 0.5).then(() => { turn('ilse', -Math.PI / 2); look('ilse', [0, 0.98, -0.38]); pose('ilse', 'pull0', 0.7); }).catch(() => {});   // to his throat
      await capt('THEN THE THROAT.');
      const thr = strand(new THREE.MeshStandardMaterial({ color: '#0a0806', roughness: 0.55, side: THREE.DoubleSide }), 0.0026), lip = new THREE.Vector3(), fin = new THREE.Vector3(), IL = actors.ilse.c; lay(thr.mesh); const thr2 = strand(thr.mesh.material, 0.0026), end = new THREE.Vector3(); lay(thr2.mesh);
      live.push(() => { lipsOf(K, lip); IL.bones.fI2R.getWorldPosition(fin); thr.set(lip, fin, 0.012); end.set(fin.x + 0.05, 0.828, fin.z + 0.07); thr2.set(fin, end, -0.01); });
      await capt('TWENTY YEARS OF FURNACE AIR COMES OUT OF IT IN BLACK THREAD.', { score: [[0, () => { atTable(0.08); pose('ilse', 'pull0', 0.01); const L = lipsOf(K, _e2); shot([-0.42, 1.66, L.z + 0.34], [0.09, 1.02, L.z + 0.02], 0, 0.01, 0.62); }], [0.06, () => pose('ilse', 'pull1', 3.6)], [0.1, 'kael', { face: 'hurt' }]] });
      await capt('I HAD NOT KNOWN THAT WAS WHY EVERYBODY ON MY TIER SOUNDED ALIKE. *I HAD THOUGHT IT WAS ONLY HOW PEOPLE SOUND.*');
      live = []; thr.mesh.visible = thr2.mesh.visible = false; actors.kael.face = 'mask'; pose('kael', 'liePalm', 0.9); shot([-0.95, 1.75, 1.35], [0.34, 1.12, 0.1], 1.4);
      pose('ilse', 'stand', 0.5); walk('ilse', 0.7, 0.18, 0.5).then(() => { turn('ilse', -Math.PI / 2); look('ilse', [0.24, 0.9, 0.2]); pose('ilse', 'reach', 0.6); }).catch(() => {});   // his hand, turned up under the lamp
      await capt('THEN SHE TURNED MY HANDS OVER UNDER THE LAMP.');
      await capt('"AN HEIR HAS NO BURNS ON HIS PALMS. HE HAS NEVER HELD ANYTHING HOT."', { score: [[0, () => insert('kael', 'L', { a: -20, size: 0.3, up: 0.5, dist: 0.32 })]] });
      actors.kael.face = 'fury'; look('kael', actors.ilse.c.root.position.clone().setY(1.55));
      await capt('*NO.* "THEY WILL SEE THEM."', { score: [[0.4, () => cu('ilse', { size: 0.6, to: [0, 1.0, -0.4], a: 24, up: -0.15 })]] });
      await capt('"THEN THEY\'LL SEE THEM. THOSE ARE BANK SEVEN. THOSE ARE THE NIGHT I KEPT FORTY BEDS BREATHING. *TAKE THE REST. NOT THOSE.*"', { score: [[0, () => over(0.46)], [0.2, () => insert('kael', 'L', { a: -30, size: 0.26, up: 0.5, dist: 0.32 })], [0.46, () => over(0.42)], [0.66, () => cu('ilse', { size: 0.52, to: [0, 1.0, -0.4], a: 24, up: -0.15 })], [0.66, 'ilse', { face: 'warm' }]] });
      actors.kael.face = 'mask'; shot([-0.75, 1.62, -0.1], [0.12, 1.05, -0.48], 0, 0.02, 0.8); look('kael', [0, 2.05, 0.3]);
      atTable(0, 'leaf0'); prop('ilse', 'leaf'); pose('ilse', 'leaf0', 0.01);   // over his eyes
      await capt('LAST, THE EYES. IT IS THE ONLY PART DONE AWAKE.');
      await capt('GOLD LEAF, LAID BEHIND THE LENS, SO THE SUN CANNOT BURN WHAT IT WAS NEVER MEANT TO REACH.', { score: [[0, () => { atTable(0, 'leaf1'); prop('ilse', 'leaf'); pose('ilse', 'leaf0', 0.01); const E = lipsOf(K, _e2), ez = E.z - 0.052; shot([-0.47, E.y + 0.27, ez + 0.26], [0.05, E.y + 0.045, ez + 0.01], 0, 0.006, 0.7); }], [0.06, () => pose('ilse', 'leaf1', 3.2)], [0.1, 'kael', { face: 'strain' }]] });
      prop('ilse', 'leaf', false); pose('ilse', 'clasp', 0.5); actors.kael.face = 'shut'; lay(blindfold(K, linen)); shot([1.5, 1.8, 1.0], [0, 0.95, -0.2], 0, 0.03, 0.86); set.dim(true); snd('relay', 0.5); await wait(0.2);
      await capt('THEN A MONTH UNDER WRAPPINGS WITH THE LAMP OUT, GROWING. *I WAS NOT IN THAT ROOM FOR MOST OF IT.*');
      // the wrappings off: Gilded
      veil(true); await wait(0.8); undo?.(); undo = null; set.straps(true);
      await cast([['kael2', 'kaelDrill', 0, 1.7, -0.95], ['ilse', 'ilse', 0.55, 2.4, 'kael2', 'reach']]);
      gear('kael2', false, false); prop('ilse', 'lamp'); stay('ilse', 'lampUp', 0.01);
      actors.kael2.face = 'mask'; look('kael2', [0.4, 1.66, 2.25]); look('ilse', actors.kael2.c.root.position.clone().setY(1.7));
      shot([-1.5, 1.72, 2.8], [0.1, 1.62, 1.8]); veil(false); ui.flash();
      await capt('WHEN THE WRAPPINGS CAME OFF SHE WAS HOLDING A BARE LAMP A HAND FROM MY FACE.');
      await capt('IT DID NOT HURT. NOTHING BRIGHT HAS HURT SINCE. *I HAVE NEVER FORGIVEN HOW EASY THAT WAS TO GIVE US.*', { score: [[0, () => cu('kael2', { size: 0.44, to: 'ilse', a: 26 })], [0.5, 'kael2', { face: 'set' }]] });
      shot([3.6, 1.3, 4.6], [0.2, 1.2, 1.5], 2.2); look('kael2', null);
      await capt('NINE MONTHS. FIFTEEN MONTHS AFTER THE FURNACE, I STOOD UP.');
      await capt('THE FLOOR WAS FURTHER AWAY THAN I HAD LEFT IT. THE WIRE HAD TAKEN YEARS OFF ME, THE WAY IT KEEPS THEM YOUNG. *MY OWN BOOTS WERE UNDER THE COT. THEY WOULD NEVER FIT AGAIN.*', { dur: 8, score: [[0.56, () => { const B = set.bootsAt; shot([B[0] + 0.95, 0.5, B[2] + 0.42], [B[0], 0.15, B[2]], 0, 0.02, 0.6); glim.color.set('#ffd8a8'); }]] });
    },

    // NO GLOVES: Brand, in a sealed pump room. The second year, and the Turn.
    async nogloves() {
      await useSet('pump'); set.room('pit');
      key.color.set('#c8c0b0'); key.intensity = 0.3; key.position.set(-3, 6, 4); key.target.position.set(0, 0, 0);
      await cast([['kael2', 'kaelDrill', -0.2, 1.3, Math.PI * 0.9], ['brand', 'brand', 0.4, -0.6, -0.5]]);
      gear('kael2', true, false);   // he still wears the gloves
      actors.kael2.face = 'mask';
      look('brand', actors.kael2.c.root.position.clone().setY(1.7)); look('kael2', actors.brand.c.root.position.clone().setY(1.75));
      shot([2.6, 1.7, 3.0], [0, 1.4, 0.3]);
      await card('TWO YEARS AFTER THE FURNACE', 'A sealed pump room. Brand.', 3.6);
      veil(false); shot([2.2, 1.65, 2.6], [0, 1.45, 0.3], 6);
      await narr('The second year. I could walk. I could say "granted" without tasting it. I still wore the gloves.', { score: [[0.5, () => stay('kael2', 'wring', 0.45)], [0.7, () => insert('kael2', 'R', { a: -14, size: 0.36, up: 0.3 })]] });
      stay('brand', 'behind', 0.6); look('brand', 'kael2'); look('kael2', 'brand');
      cu('brand', { size: 0.64, a: 22 });
      await say('brand', 'Take them off.', { still: true, score: [[0, 'brand', { look: [-0.35, 1.05, 1.0] }], [0.8, 'brand', { look: 'kael2' }]] });
      cu('kael2', { size: 0.62, a: -22 });
      await say('kael2', 'Ilse said a year.', { still: true });
      cu('brand', { size: 0.62, a: 22 });
      await say('brand', 'Ilse is teaching you to pass. I am teaching you to live. Every heir you meet has been handed a blade since he was six and has never once been hit. You have been hit all your breath. That is the only thing you have that they do not. Take them off and use it.', { score: [
        [0, 'brand', { face: 'stern' }], [0.14, 'brand', { nod: 0.06 }], [0.26, 'brand', { hands: 'weigh', look: [-2.5, 1.7, 1.2] }], [0.32, () => shot([2.9, 1.6, 1.5], [0.3, 1.46, 0.45], 0, 0.03, 0.8)], [0.5, 'brand', { hands: 'behind', look: 'kael2' }], [0.53, () => cu('kael2', { size: 0.56, a: -20 })], [0.56, 'kael2', { face: 'set' }], [0.7, () => cu('brand', { size: 0.5, a: 20 })], [0.72, 'brand', { hands: 'shut1' }], [0.88, 'brand', { look: [-0.35, 1.05, 1.0], nod: 0.08 }]] });
      { const K = actors.kael2, f = K.facing; look('kael2', V([K.pos.x + Math.sin(f) * 0.45, 1.0, K.pos.z + Math.cos(f) * 0.45])); K.face = 'shut'; }   // he looks at his hands (OURS)
      gear('kael2', false, false); stay('kael2', 'kpalms', 0.4); await wait(0.5); insert('kael2', 'R', { a: -20, size: 0.34, up: 0.42 });
      await wait(1.6);
      stay('kael2', 'stand'); look('kael2', 'brand'); actors.kael2.face = 'set';
      cu('brand', { size: 0.7, a: 24 });
      await say('brand', 'I am going to swing at your head. Do not stop it. You cannot. Step into it and let it go past, and be standing behind me when it lands. They call it the Turn. I call it not being where the halberd is.', { score: [
        [0, 'brand', { face: 'stern', hands: 'weigh' }], [0.17, 'brand', { nod: -0.05 }], [0.3, () => { cu('kael2', { size: 0.58, a: -20 }); }], [0.42, 'brand', { hands: 'shut1' }], [0.46, () => shot([2.4, 1.6, 2.4], [0.1, 1.45, 0.4], 0, 0.03, 0.72)], [0.66, 'brand', { hands: 'behind' }], [0.68, () => cu('brand', { size: 0.52, a: 20 })], [0.8, 'brand', { face: 'mask' }], [0.93, 'brand', { look: [-0.35, 1.0, 1.0], face: 'shut' }]] });
      veil(true); await wait(0.7);
      await card('TWO AND A HALF YEARS AFTER THE FURNACE', 'The pit. Brand. No gloves.', 3.6);
      gear('kael2', false, true);
      place('kael2', 0, 0.9, Math.PI); place('brand', 0, -0.75, 0);
      actors.kael2.an.guard = guardPose(actors.kael2.c.def); actors.kael2.an.replant();
      actors.brand.an.guard = guardPose(actors.brand.c.def); actors.brand.an.replant();
      actors.kael2.face = 'set';
      shot([3.0, 1.6, 0.4], [0, 1.2, 0.05]); veil(false);
      await drill();
      veil(true); await wait(0.7);
      place('kael2', -0.2, 1.0, Math.PI * 0.85); place('brand', 0.5, -0.5, 'kael2');
      actors.kael2.an.guard = actors.kael2.P.stand; actors.brand.an.guard = actors.brand.P.stand; gear('kael2', false, false); actors.kael2.an.replant(); actors.brand.an.replant();
      stay('kael2', 'kpalms', 0.01); const palms = [actors.kael2.pos.x + Math.sin(actors.kael2.facing) * 0.32, 1.16, actors.kael2.pos.z + Math.cos(actors.kael2.facing) * 0.32];
      look('brand', palms); look('kael2', 'brand'); actors.brand.face = 'mask';
      shot([1.7, 1.66, 1.8], [0.1, 1.36, 0.3], 0, 0.03, 0.9); veil(false);
      await narr('He looked at my palms afterwards, the way a man looks at a tool he sold once. He knew what a valve burn was. He had stood guard over the people who got them.', { score: [[0.3, () => insert('kael2', 'R', { a: -24, size: 0.3, up: 0.42 })], [0.56, () => cu('brand', { size: 0.54, a: 22 })], [0.6, 'brand', { face: 'worry' }]] });
      stay('kael2', 'stand'); stay('brand', 'behind', 0.6);
      cu('brand', { size: 0.56, a: 24 });
      // the one thing he has told anybody; he tells it to the floor
      await say('brand', 'I hit a welder from behind once, for humming. He did not turn round. He finished the bar he was on. I have thought about that bar every day since.', { still: true, score: [[0, 'brand', { face: 'mask', look: [-1.6, 0.5, 2.0] }], [0.25, 'brand', { face: 'shut' }], [0.34, 'brand', { face: 'grief' }], [0.52, () => cu('kael2', { size: 0.52, a: -20 })], [0.53, 'kael2', { face: 'set' }], [0.62, 'kael2', { face: 'fury' }], [0.7, () => cu('brand', { size: 0.46, a: 18 })], [0.9, 'brand', { look: 'kael2' }]], after: 0.6 });
      actors.kael2.face = 'set'; cu('brand', { size: 0.58, a: 22 });
      await say('brand', 'When you get up there, boy, do not let them teach you it was ever a fair fight. It was never a fight. That is what the halberds are for.', { score: [[0, 'brand', { face: 'stern', look: 'kael2', hands: 'weigh' }], [0.5, 'brand', { hands: 'shut1', nod: 0.08 }], [0.72, 'brand', { hands: 'behind', face: 'mask' }], [0.76, () => cu('kael2', { size: 0.54, a: -20 })]], after: 0.4 });
    },

    // SEREN AND THE LINE: three weeks before the furnace. Played as her, told from outside in the present tense
    // (canon's rule for a flash where you are somebody else). Every line is the old game's (assay.js, walkSerenLine;
    // part2.js for his two lines after). Where the branch runs and the tee sits, and the staging, are OURS.
    async serenline() {
      await useSet('bay'); set.night(true); set.relay(true); set.knife(true); set.hers(true);
      key.color.set('#8a9ac8'); key.intensity = 0.3; key.position.set(-6, 8, 4); key.target.position.set(-5, 0, -3);
      await cast([['seren', 'seren', -3.4, -1.6, -Math.PI * 0.75], ['orin', 'orin', -3.75, -4.35, Math.PI * 0.8]]);
      look('orin', [-2.3, 1.6, -5.07]); actors.seren.face = 'set'; actors.orin.face = 'worry';
      shot([-1.6, 2.4, 1.2], [-5.2, 0.9, -3.6]);
      await card('THREE WEEKS BEFORE THE FURNACE', 'Bay Three. Seren, alone, after last bell.', 3.8);
      veil(false); shot([-1.8, 2.3, 0.8], [-5.4, 0.9, -3.8], 6);
      await narr('Last bell is an hour gone and the bay is hers. She has told Kael she is checking a gauge. It is nearly true.');
      // a hand on Bank Seven
      shot([-3.2, 3.6, 1.4], [-6.0, 0, -3.6], 1.2, 0);
      await control('seren', [-6.2, -5.0], 0.4, 'Bank Seven is telling her something. Put a hand on it.');
      shot([-4.9, 1.6, -3.9], [-6.2, 1.35, -5.4], 1.2); await walk('seren', -6.25, -5.02, 0.9); place('seren', -6.25, -5.02, Math.PI); turn('seren', Math.PI); look('seren', [-6.1, 1.3, -5.8]); pose('seren', 'pipe'); actors.seren.face = 'set';
      shot([-4.9, 1.6, -3.9], [-6.2, 1.35, -5.4], 1.2);
      wait(1.9).then(() => { pose('seren', 'ear', 0.9); look('seren', [-7.6, 1.3, -5.7]); }).catch(() => {});   // then her ear
      await narr('Her palm flat on the pipe, first. Then her ear. It is telling her something it has never told the gauge.', { score: [[0.34, 'seren', { face: 'shut' }], [0.6, () => shot([-7.1, 1.55, -4.55], [-6.3, 1.4, -5.3], 0, 0.02, 0.8)], [0.85, 'seren', { face: 'worry' }]] });
      await narr('There is more going into this bank than comes out of it at the rack. Not much. A breath in every forty.', { score: [[0, 'seren', { face: 'set' }], [0.6, 'seren', { face: 'fear' }], [0.85, 'seren', { face: 'set' }]] });
      pose('seren', 'stand');
      // the line under the grating
      shot([-4.2, 3.4, 0.4], [-7.2, 0, -3.4], 1.2, 0);
      await control('seren', [-7.3, -3.65], 0.4, 'Follow the line under the grating.');
      turn('seren', [-8.6, -3.0]); look('seren', [-8.5, 0, -3.0]); pose('seren', 'kneel');
      shot([-6.0, 1.7, -2.3], [-7.9, 0.4, -3.3], 1.2);
      await narr('She follows it with her hand, under the grating, to where the main splits. A blind tee, capped, with a wheel nobody has painted a number on.', { score: [[0.5, () => shot([-7.75, 1.0, -2.2], [-8.35, 0.12, -3.0], 0, 0.02, 0.9)], [0.52, 'seren', { face: 'worry' }]] });
      shot([-8.2, 1.1, -1.75], [-7.45, 0.98, -3.5], 0, 0.02, 0.8); 
      await narr('Somebody built a way round the meter into Bank Seven when the bank was built. Nobody on Crew Three has ever said so. Everybody on Crew Three walks round this grating.', { score: [[0.5, 'seren', { face: 'stern' }], [0.7, 'seren', { look: [-3.4, 1.5, -4.3], face: 'set' }]] });
      pose('seren', 'stand'); look('seren', null);
      // old Orin is still here
      shot([-5.6, 3.2, 0.2], [-3.4, 0, -3.6], 1.2, 0);
      await control('seren', [-3.3, -3.25], 0.4, 'Old Orin is still here. Ask him.');
      turn('seren', 'orin'); look('seren', actors.orin.c.root.position.clone().setY(1.55));
      stay('orin', 'braces'); look('seren', 'orin'); ots('seren', 'orin', 1);
      await say('seren', 'Orin. The capped tee under Seven. Where does it go?', { score: [[0, 'seren', { face: 'mask', hands: 'hip' }], [0.3, 'seren', { hands: 'thumb', nod: 0.08 }], [0.7, 'seren', { face: 'set', hands: 'hip' }]] });
      turn('orin', 'seren'); look('orin', 'seren'); await wait(0.5);
      cu('orin', { size: 0.62, a: 24 });
      await say('orin', "Forty years I've hung my knife on that board. Don't ask me that one, girl.", { score: [[0, 'orin', { face: 'mask' }], [0.4, 'orin', { face: 'worry', look: [-2.3, 1.6, -5.07] }], [0.6, 'orin', { face: 'stern', hands: 'stop', look: 'seren', nod: 0.06 }]] });
      cu('seren', { size: 0.5, a: -20 });
      await say('seren', "I'm asking.", { score: [[0, 'seren', { face: 'stern', nod: 0.08 }]], after: 0.6 });
      cu('orin', { size: 0.62, a: 24 });
      await say('orin', "The ward. It fed the fever ward, before the Count shut the fans. Open it and forty beds breathe. And the audit shows a bled line with Crew Three's number on it.", { score: [[0, 'orin', { face: 'shut', hands: 'chin' }], [0.1, 'orin', { face: 'grief', look: [-6, 0.2, -4] }], [0.36, 'seren', { face: 'grief' }], [0.38, () => cu('seren', { size: 0.52, a: -20 })], [0.6, 'orin', { look: 'seren', face: 'worry', hands: 'braces' }], [0.64, () => cu('orin', { size: 0.54, a: 22 })], [0.84, 'orin', { face: 'stern' }]] });
      turn('orin', [-2.3, -5.07]); look('orin', [-2.3, 1.6, -5.07]); shot([-2.35, 1.55, -5.0 + 1.9], [-3.6, 1.5, -4.3], 0, 0.02, 0.66);
      await say('orin', "They don't strike a line for that. They strike a crew.", { score: [[0, 'orin', { face: 'mask' }], [0.55, 'orin', { face: 'grief', nod: 0.08 }], [0.6, 'seren', { face: 'fear' }]] });
      shot([-4.9, 1.6, -2.9], [-3.0, 1.55, -4.8], 0, 0.04, 0.8);
      await narr('He does not look at her while he says it. He looks at the board, and the hooks.');
      actors.seren.face = 'set';
      const k = await choose('', ['The seat board.', 'Back to the tee.']);
      stay('orin', 'stand'); look('orin', null); walk('orin', -2.6, 2.4, 0.6).then(() => { actors.orin.c.root.visible = false; });   // he goes up to his bunk (OURS)
      if (k === 0) {
        shot([-3.8, 3.0, -0.6], [-2.2, 0, -4.4], 1.2, 0);
        await control('seren', [-1.95, -4.72], 0.35, 'The seat board.');
        turn('seren', Math.PI); look('seren', [-2.0, 1.6, -5.07]);
        shot([-1.2, 1.65, -3.6], [-2.0, 1.6, -5.0], 1.2);
        await narr('Her knife is on its hook. Three hundred and six. His is on the next one along.');
        place('seren', -2.13, -4.68, Math.PI); look('seren', [-1.88, 1.5, -5.02]); shot([-1.62, 1.98, -4.2], [-1.9, 1.52, -5.0], 0, 0.01, 0.62); pose('seren', 'touch', 0.5); actors.seren.face = 'warm'; await wait(0.6);
        await narr('She touches his with one finger, so that it swings, and stops it again.', { score: [[0.12, () => { set.swing(); snd('hang', 0.8); }], [0.62, 'seren', { nod: 0.05 }], [0.86, () => pose('seren', 'stand', 0.5)]] });
        actors.seren.face = 'set';
      }
      // back to the tee, and leave it shut
      shot([-2.6, 4.2, 1.2], [-5.0, 0, -3.6], 1.2, 0);
      await control('seren', [-7.9, -3.0], 0.4, 'Back to the tee.');
      turn('seren', [-8.6, -3.0]); look('seren', [-8.5, 0, -3.0]); pose('seren', 'kneel');
      shot([-6.1, 1.5, -1.3], [-8.1, 0.55, -3.0], 1.4);
      actors.seren.face = 'mask'; await narr('She does not open it. There is nobody in the ward tonight.');
      await narr('But she knows where it is now, and what it costs. And that on the day somebody opens it, there will have to be a name.', { score: [[0.3, () => cu('seren', { size: 0.56, to: [-8.5, 0.6, -2.4], a: 24, up: -0.05 })], [0.45, 'seren', { face: 'worry' }], [0.7, 'seren', { face: 'shut' }], [0.88, 'seren', { face: 'set' }]] });
      // she gets up and turns from it, and is on her feet before the camera is put to her face
      pose('seren', 'stand', 0.6); turn('seren', [-6.6, -1.4]); look('seren', [-6.6, 1.5, -1.4]);
      shot([-5.6, 1.5, -1.0], [-7.9, 1.15, -3.0], 1.2);
      await wait(1.3); cu('seren', { size: 0.56, a: 18 });
      await say('seren', 'Somebody will have to answer for it. Let it be somebody who knew.', { still: true, score: [[0, 'seren', { face: 'grief' }], [0.4, 'seren', { face: 'worry' }], [0.52, 'seren', { face: 'set', nod: 0.1 }], [0.55, () => push(0.84, 3)], [0.95, 'seren', { face: 'warm' }]], after: 0.7 });
      veil(true); await wait(1.0);
      await narr('Orin told me once that she had come asking about that line, weeks before I ever touched it. I thought he meant she was curious.');
      await narr('She was not curious. She was choosing.', { dur: 5 });
    },

    // THE SEAT KNIFE. Two nights, four years apart. Last bell in Bay Three, forty-two days after the furnace: the
    // knives counted back onto the board; then Brand's forge, the night before the lift, where their blade gets our
    // hook. Every line is canon (the board and its hooks, the count, Orin's forty years, the forge). The staging,
    // the hold to hang the knife and the hold on the tongs are OURS.
    async seatknife() {
      await useSet('bay'); set.knife(false);
      key.color.set('#d8c8b0'); key.intensity = 0.9; key.position.set(-4, 9, 5); key.target.position.set(-2, 0, -4);
      await cast([['kael', 'kael', -2.4, -0.2, Math.PI], ['mara', 'mara', -3.95, -4.25, Math.PI / 2], ['warden', 'warden', -0.95, -4.15, -Math.PI / 2, 'clasp'],
        ['ivo', 'ivo', -1.75, -2.5, Math.PI], ['orin', 'orin', -2.95, -2.15, Math.PI], ['c1', 'crewC', -1.1, -1.4, Math.PI], ['c2', 'crewA', -3.6, -1.3, Math.PI]]);
      actors.warden.noHalberd = true; actors.kael.face = 'mask';
      prop('warden', 'book'); prop('warden', 'pencil'); stay('warden', 'sheet', 0.01); stay('mara', 'wring', 0.01); stay('orin', 'braces', 0.01);
      look('mara', [-2.3, 1.6, -5.0]); look('warden', [-2.3, 1.5, -5.0]);
      shot([0.8, 2.0, 1.6], [-2.4, 1.3, -4.0]);
      await card('LAST BELL', 'Bay Three. Forty-two days after the furnace.', 3.6);
      veil(false); shot([0.4, 1.9, 1.0], [-2.4, 1.35, -4.2], 6);
      await narr('Last bell. Every valve hand on the tier walks their knife back to the board before they walk anywhere else.');
      cu('mara', { size: 0.68, a: -26 });
      await say('mara', 'Crew Three, by number. Three-oh-one. Three-oh-two.', { still: true, score: [[0, 'mara', { face: 'mask' }], [0.42, 'mara', { nod: 0.06 }], [0.72, 'mara', { nod: 0.06 }]] });
      cu('mara', { size: 0.5, a: -18 });
      await narr('She calls it in the same voice at every number. I have listened for the place where it changes. It does not change. That is how I know what it costs her.', { score: [[0.3, 'mara', { look: [-2.05, 1.6, -5.07] }], [0.5, 'mara', { face: 'grief' }], [0.62, 'mara', { face: 'mask', look: [-2.3, 1.9, -5.0] }], [0.7, () => cu('kael', { size: 0.6, to: 'mara' })]] });
      // Ivo hangs his
      { const w = walk('ivo', -2.0, -4.72, 0.8); shot([-3.3, 1.75, -2.9], [-2.0, 1.5, -4.8], 2.0); await wait(2.0); await w; } turn('ivo', Math.PI); look('ivo', [-2.0, 1.75, -5.07]); pose('ivo', 'reach'); await wait(0.7); snd('hang', 0.9); pose('ivo', 'stand');
      turn('ivo', 'kael'); look('ivo', 'kael'); actors.ivo.face = 'warm'; await wait(0.3);
      cu('ivo', { size: 0.66, a: 24 });
      await say('ivo', "Mine's the one with the bent tip. Don't look at it like that. It cuts.", { score: [[0, 'ivo', { face: 'smirk', hands: 'thumb' }], [0.4, 'ivo', { face: 'set', hands: 'big', nod: -0.1 }], [0.78, 'ivo', { face: 'warm', hands: 'nape', nod: 0.08 }]] });
      look('ivo', [-2.05, 1.6, -5.07]); actors.ivo.face = 'mask'; shot([-3.0, 1.62, -3.5], [-1.95, 1.62, -4.75], 0, 0.02, 0.7);
      react(['orin', 'mara'], { look: V([-2.05, 1.6, -5.07]), from: 1.2, step: 1.1 }); react(['orin', 'mara'], { look: null, from: 3.4, step: 0.9 });   // everybody on the crew does it
      await narr('He hangs it and his eyes go one row down and four along, and come away again. Everybody on the crew does it. Nobody on the crew has said so.', { score: [[0.26, 'ivo', { face: 'grief' }], [0.5, 'ivo', { look: [-1.0, 1.4, -3.0], face: 'mask' }]] });
      look('ivo', null); walk('ivo', -1.0, -3.0, 0.8);
      // Orin
      { const w = walk('orin', -2.6, -4.72, 0.8); shot([-3.6, 1.7, -2.9], [-2.6, 1.5, -4.8], 2.0); await wait(2.0); await w; }   // he is there before he turns
      turn('orin', Math.PI); look('orin', [-2.6, 1.6, -5.07]); pose('orin', 'reach'); await wait(0.8); snd('hang', 0.9); pose('orin', 'stand');
      turn('orin', 'kael'); look('orin', 'kael'); actors.orin.face = 'warm'; await wait(0.7);
      cu('orin', { size: 0.64, a: -20, dist: 1.15 });
      await say('orin', "Forty years I've hung mine on that board. Couldn't tell you what wood it is. Could tell you every number that's gone quiet.", { score: [[0, 'orin', { face: 'warm' }], [0.36, 'orin', { hands: 'thumb' }], [0.6, 'orin', { hands: 'braces', look: [-2.05, 1.6, -5.07], face: 'mask' }], [0.8, 'orin', { face: 'grief', look: 'kael' }]] });
      await narr('He does not tell me. He never has, to anybody, and it is the kindest thing about him.', { score: [[0.3, () => cu('kael', { size: 0.6, to: 'orin' })], [0.5, 'orin', { face: 'warm' }]] });
      walk('orin', -3.4, -3.1, 0.7);
      // the Warden
      actors.warden.face = 'stern'; look('warden', [-2.3, 1.62, -5.0]); cu('warden', { size: 0.74, a: 28, up: -0.06 });
      await say('warden', 'Hang it and step back.', { score: [[0, 'warden', { look: [-1.2, 1.15, -4.3] }]] });
      await narr('He has the sheet and a stub of pencil. He does not look at faces. He looks at hooks. An empty one at first bell is a line struck by morning, and he would be the one to strike it.', { score: [[0.06, () => insert('warden', 'L', { a: 24, size: 0.5, up: 0.42 })], [0.34, 'warden', { look: [-2.05, 1.6, -5.07] }], [0.36, () => cu('warden', { size: 0.6, a: 24 })], [0.7, 'warden', { look: [-1.2, 1.1, -4.35] }]] });
      // you hang yours
      shot([-0.2, 2.6, 1.6], [-2.3, 0.6, -3.0], 0, 0);   /* a cut to the walk: the glide began on the Warden's close-up */
      await control('kael', [-2.3, -4.72], 0.35, 'Walk your knife to the board');
      turn('kael', Math.PI); look('kael', [-2.3, 1.62, -5.07]);
      shot([-1.2, 1.75, -3.0], [-2.3, 1.62, -5.0], 1.0);
      await narr('Three hundred and six. Nobody has hung anything on it. Nobody has taken the hook down either.');
      pose('kael', 'reach');
      await holdKey('Hold {strike} to hang your knife', 1.1);
      set.knife(true); snd('hang', 1); pose('kael', 'stand'); await wait(0.4);
      await narr('Mine is the next one along. I hang it. It swings a little and touches nothing.');
      look('mara', 'kael'); cu('mara', { size: 0.54, a: 22 });
      await say('mara', 'Three-oh-seven.', { still: true, score: [[0, 'mara', { face: 'mask', look: [-2.3, 1.62, -5.07] }], [0.5, 'mara', { look: 'kael', face: 'worry' }], [0.85, 'mara', { face: 'grief' }], [1.1, 'mara', { face: 'mask' }]] });
      turn('kael', 'mara'); look('kael', 'mara'); cu('kael', { size: 0.56, a: -20 });
      await say('kael', 'Aye.', { still: true });
      look('warden', [-2.3, 1.5, -5.0]); cu('warden', { size: 0.7, a: 28 });
      await say('warden', 'Tier Six, Crew Three. All seats in. Balanced.', { score: [[0, 'warden', { nod: 0.05 }], [0.72, 'warden', { look: [-1.2, 1.1, -4.35] }]] });
      look('kael', [-2.3, 1.62, -5.07]); actors.kael.face = 'grief';
      react(['mara', 'ivo', 'orin'], { face: 'grief', look: V([-2.3, 1.55, -5.07]), step: 0.5, from: 0.4 });
      shot([-1.6, 1.62, -3.2], [-2.3, 1.62, -5.0], 1.4);
      await narr('He says it of a board of knives. Forty-two days ago, in this bay, somebody said it of her.');
      veil(true); await wait(0.9);
      // ---------------------------------------- the forge
      await useSet('pump'); where = 'forge'; set.room('forge'); set.hook(0); set.heat(1);
      key.color.set('#c8b0a0'); key.intensity = 0.2; key.position.set(-3, 6, 4); key.target.position.set(1, 0, 0);
      await cast([['kael2', 'kaelDrill', 1.3, 0.45, Math.PI / 2], ['brand', 'brand', 2.62, -0.22, 0]]);
      gear('kael2', false, false); tool('brand', 'hammer'); actors.kael2.face = 'mask'; actors.brand.face = 'stern';
      look('brand', [2.63, 0.75, 0.45]); look('kael2', [2.2, 0.8, 0.45]);
      shot([0.0, 1.7, 2.6], [2.5, 0.95, 0.3]);
      await card('THE SEAT KNIFE', 'Four years after the furnace. The night before the lift.', 3.8);
      veil(false); shot([0.3, 1.6, 2.3], [2.5, 0.95, 0.3], 6);
      await narr('The night before I went up as Edric Sorrel, Brand took the blade the High Auditor had pinned on me with the sun, and put the last hand of it in a forge.');
      look('brand', actors.kael2.c.root.position.clone().setY(1.7)); look('kael2', actors.brand.c.root.position.clone().setY(1.75));
      look('brand', 'kael2'); look('kael2', 'brand'); cu('brand', { size: 0.66, a: 22 });
      await say('brand', 'They gave you a ruler. Straight, so that it can be counted. What did you carry below?', { score: [[0, 'brand', { face: 'stern', look: [2.6, 0.78, 0.45] }], [0.3, 'brand', { hands: 'weigh' }], [0.68, 'brand', { look: 'kael2', face: 'mask' }]] });
      cu('kael2', { size: 0.62, a: -22 });
      await say('kael2', 'A seat knife. Every valve hand is issued one. A hooked blade the length of your palm, for cutting a seized seat out of a valve body.', { score: [[0, 'kael2', { face: 'mask' }], [0.4, 'kael2', { hands: 'show', look: [1.75, 1.15, 0.5] }], [0.8, 'kael2', { look: 'brand' }]] });
      shot([2.0, 1.3, 1.6], [2.4, 0.8, 0.45], 1.2);
      await narr('It is the only edge soot are allowed. They are numbered. At last bell the knives are counted back onto a board, and a hook left empty on that board is a line struck by morning.', { score: [[0.36, () => cu('kael2', { size: 0.58, a: -22 })], [0.62, 'kael2', { look: 'brand' }], [0.8, 'kael2', { face: 'grief' }]] });
      actors.kael2.face = 'grief'; look('kael2', [1.75, 1.15, 0.5]);
      await narr("Seren's was taken off her the night they walked her. I saw it afterwards, in the Warden's tray. Number three hundred and six. Somebody had cleaned it. Nobody hung it back.", { score: [[0, () => cu('kael2', { size: 0.5, a: -18 })], [0.5, 'kael2', { face: 'shut' }], [0.62, 'kael2', { face: 'grief', look: 'brand' }], [0.72, () => { act('brand', { face: 'shut', look: [2.6, 0.78, 0.45] }); cu('brand', { size: 0.58, a: 22 }); }]] });
      cu('brand', { size: 0.56, a: 22 });
      await say('brand', 'I counted that board for eleven years. I never once asked what the knives were for. Hold the tongs.', { score: [[0, 'brand', { face: 'grief', look: [2.6, 0.78, 0.45] }], [0.3, 'brand', { face: 'shut' }], [0.4, 'brand', { face: 'grief', look: 'kael2' }], [0.82, 'brand', { face: 'stern', look: [2.6, 0.78, 0.45], nod: 0.08 }]] });
      actors.brand.face = 'stern'; actors.kael2.face = 'set';
      // the work: you hold it on the horn, he brings the hook up out of it
      tool('kael2', 'tongs'); pose('kael2', 'tongs'); look('kael2', [2.6, 0.75, 0.45]); look('brand', [2.63, 0.75, 0.45]);
      shot([1.9, 1.95, 3.2], [2.2, 1.12, 0.2], 1.2);
      await forgeWork();
      shot([2.9, 1.15, 1.5], [2.5, 0.78, 0.4], 1.4);
      await narr('He drew the point out and turned it over the horn until their blade ended in our hook. It took most of the night. He did not speak again until it was in the water.');
      // the water
      pose('kael2', 'stand'); tool('kael2', null); pose('brand', 'stand');
      walk('brand', 2.2, -0.75, 0.6); shot([0.5, 1.75, -2.7], [2.1, 0.95, -0.9], 2.0);
      await wait(1.8); turn('brand', Math.PI); look('brand', [2.2, 0.3, -1.15]); pose('brand', 'reach');
      await wait(0.6); set.quench(); snd('quench', 1); shake = 0.15; await wait(2.2); pose('brand', 'stand');
      turn('brand', 'kael2'); look('brand', actors.kael2.c.root.position.clone().setY(1.7)); look('kael2', actors.brand.c.root.position.clone().setY(1.75));
      look('brand', 'kael2'); look('kael2', 'brand'); cu('brand', { size: 0.62, a: 24 });
      await say('brand', 'It is still their steel. It will pass any inspection on that Spire. And every time you draw it, you will know which end is yours.', { score: [[0, 'brand', { face: 'stern' }], [0.36, () => cu('kael2', { size: 0.6, a: -22 })], [0.6, () => cu('brand', { size: 0.52, a: 20 })], [0.62, 'brand', { hands: 'weigh', face: 'mask' }], [0.88, 'brand', { face: 'warm', nod: 0.06 }]] });
      shot([2.0, 1.25, 1.3], [2.45, 0.76, 0.45], 1.6); actors.kael2.face = 'mask';
      await narr('I called it the bank hook, because nobody up there would know what a bank was. I carried it five years. It is the blade she broke.', { dur: 8 });
    },

    // THE LINE: four days before the furnace. Tavi's fever in K-7; then Bay Three at second bell, the relay and
    // the bank. (Canon: PROLOGUE_A's fever scene and Seren's plan, PROLOGUE_B's opening. The stealth is the old
    // game's, restaged; the Tallyman's round, his lamp and what happens when it finds you are OURS.)
    async theline() {
      await useSet('k7'); await wait(0);
      key.color.set('#8a9ac8'); key.intensity = 0.35; key.position.set(3, 7, 5); key.target.position.set(-1, 0, -0.5);
      await cast([['tavi', 'tavi', -2.95, -0.25, 0], ['kael', 'kael', 2.1, 1.6, -2.2], ['nell', 'nell', -1.5, -2.0, -0.6], ['seren', 'seren', -0.6, 2.3, 2.75]]);   /* at 0.3, 1.9 she stood in the line of the opening shot, and the camera saw only her hair */
      prop('tavi', 'cloth'); actors.tavi.fixedY = true; actors.tavi.c.root.position.y = 0.6; clips.length = 0; seen.clear(); pose('tavi', 'rest', 0.01); actors.tavi.c.root.updateMatrixWorld(true); cover('tavi', 0.56); set.abed(); look('tavi', [-2.9, 2.0, 0]); actors.tavi.face = 'sick';
      actors.kael.face = 'mask'; look('nell', actors.tavi.c.root.position.clone().setY(0.7)); look('seren', actors.tavi.c.root.position.clone().setY(0.7));
      shot([2.6, 1.9, 3.6], [-1.6, 0.9, -0.6]);
      await card('FOUR DAYS BEFORE THE FURNACE', 'The fever comes to Tier Six.', 4.0);
      veil(false); shot([2.2, 1.75, 3.2], [-1.6, 0.9, -0.5], 6);
      await control('kael', [-1.95, -0.1], 0.55, 'Walk over to Tavi');
      turn('kael', [-2.95, -0.25]); look('kael', actors.tavi.c.root.position.clone().setY(0.75));
      pose('kael', 'kneel'); look('kael', 'tavi'); look('tavi', 'kael'); stay('nell', 'cross', 0.4); stay('seren', 'hip', 0.4);
      cu('tavi', { size: 0.6, a: 30, up: 0.16, dist: 1.2, low: 0.02 });
      await say('tavi', '...Kael? Is it morning? It feels like breathing through a sock.', { score: [[0, 'tavi', { face: 'shut' }], [0.1, 'tavi', { face: 'sick', look: 'kael' }], [0.4, () => { act('kael', { face: 'worry' }); cu('kael', { size: 0.56, up: 0.04 }); }], [0.7, 'tavi', { face: 'strain' }], [0.72, () => cu('tavi', { size: 0.6, a: 30, up: 0.16, dist: 1.2, low: 0.02 })]] });
      cu('kael', { size: 0.6, up: 0.0 });
      await say('kael', "Not morning yet, Tav. Sleep. That's an order from your favorite person.", { still: true, score: [[0, 'kael', { face: 'worry' }], [0.2, 'kael', { face: 'warm', nod: 0.08 }], [0.6, 'kael', { face: 'smirk' }]] });
      cu('tavi', { size: 0.6, a: 30, up: 0.16, dist: 1.2, low: 0.02 });
      await say('tavi', "Seren's my favorite person.", { score: [[0, 'tavi', { look: 'seren', face: 'warm' }], [0.8, 'kael', { face: 'mask' }]] });
      look('seren', 'tavi'); cu('seren', { size: 0.66, a: -24 });
      await say('seren', 'Smart kid.', { score: [[0, 'seren', { face: 'smirk', nod: 0.12 }], [0.9, 'seren', { face: 'warm' }], [1.5, 'seren', { face: 'worry' }]] });
      act('tavi', { face: 'sick', look: [-2.9, 2.0, 0] });
      pose('kael', 'stand'); actors.kael.face = 'mask';
      walk('nell', -1.2, -1.3, 0.8); look('kael', 'nell'); turn('kael', [-1.2, -1.3]);
      shot([0.4, 1.65, 0.6], [-1.4, 1.4, -1.2], 0, 0.04, 0.8);
      await wait(0.9); look('nell', 'kael'); cu('nell', { size: 0.66, a: 26 });
      await say('nell', "I'll be honest, because you'd know if I wasn't. The fever isn't what kills them. It's the air.", { score: [[0, 'nell', { face: 'worry', nod: 0.08 }], [0.36, 'nell', { hands: 'brow', face: 'shut' }], [0.52, 'nell', { face: 'stern', look: 'kael', hands: 'cross' }], [0.8, 'nell', { look: 'tavi', face: 'grief' }]] });
      await say('nell', "The Authority cut the clinic to ration pressure a month ago. Forty kids, breathing each other's breath. Tavi's lungs are filling.", { score: [[0, 'nell', { face: 'set', look: 'kael', hands: 'down' }], [0.34, 'nell', { nod: 0.12 }], [0.46, () => cu('tavi', { size: 0.62, a: 30, up: 0.16, dist: 1.2, low: 0.02 })], [0.66, 'nell', { look: 'tavi', face: 'grief', hands: 'cross' }], [0.68, () => cu('nell', { size: 0.56, a: 26 })], [0.84, () => { act('kael', { face: 'grief' }); cu('kael', { size: 0.56, to: 'nell' }); }]] });
      react(['seren'], { face: 'grief', look: 'tavi' }); actors.kael.face = 'grief'; look('kael', 'tavi');
      shot([-0.9, 1.3, 1.5], [-2.2, 0.95, -0.6], 0, 0.03, 0.8);
      await narr('You have seen the ward. Six cots to a row. You can hear a room full of children working for every breath, and once you have heard it you cannot stop.', { score: [[0.4, () => cu('tavi', { size: 0.7, a: 30, up: 0.2, dist: 1.2, low: 0.0 })], [0.72, () => cu('kael', { size: 0.56, to: 'nell' })], [0.85, 'kael', { face: 'set' }]] });
      look('kael', 'nell'); cu('kael', { size: 0.6, a: 22 });
      await say('kael', 'Then we get the clinic more air.', { score: [[0, 'kael', { face: 'set', nod: 0.08 }]] });
      cu('nell', { size: 0.62, a: 26 });
      await say('nell', "From where? Every cubic meter in Cinderwell is counted. Tier 6 doesn't get one breath more than its ration.", { score: [[0, 'nell', { face: 'stern', look: 'kael', hands: 'open', nod: -0.1 }], [0.3, 'nell', { hands: 'one', nod: 0.1 }], [0.6, 'nell', { face: 'worry', hands: 'cross' }]] });
      cu('kael', { size: 0.64, a: -24 }); look('seren', 'kael'); actors.seren.face = 'mask';
      await say('kael', "Not every meter. Bank Seven has a line nobody's allowed to touch. Authority seal. Fat as my arm.", { score: [[0, 'kael', { face: 'mask', look: 'nell', hands: 'one' }], [0.3, 'kael', { look: 'seren', face: 'set' }], [0.75, 'kael', { hands: 'fistUp', face: 'smirk' }]] });
      cu('seren', { size: 0.62, to: 'kael' });
      await say('kael', "I read its gauge once. That one pipe carries more air than all of Tier 6 put together. Every night. Going somewhere.", { score: [[0, 'seren', { face: 'worry' }], [0.3, () => cu('kael', { size: 0.56, a: 22 })], [0.32, 'kael', { hands: 'toss', face: 'mask' }], [0.7, 'kael', { face: 'set', look: 'nell' }]] });
      stay('seren', 'stand'); await walk('seren', -0.55, 0.85, 1.1); turn('seren', 'kael'); look('seren', 'kael'); turn('kael', 'seren'); look('kael', 'seren');
      ots('seren', 'kael', 1);
      await say('seren', "It's Authority, Kael. If they so much as see a needle twitch—", { score: [[0, 'seren', { face: 'fear', hands: 'calm' }], [0.4, 'seren', { hands: 'one', nod: 0.12, face: 'worry' }]] });
      ots('kael', 'seren', -1);
      await say('kael', 'So we bleed it slow. A sliver, into the clinic line. And we balance the bank again before the morning audit. Nobody sees a thing.', { score: [[0, 'kael', { face: 'mask', hands: 'down' }], [0.36, 'kael', { hands: 'toss' }], [0.74, 'kael', { face: 'smirk', hands: 'open' }]] });
      react(['seren'], { face: 'fear', from: 2.5 }); react(['nell'], { face: 'worry', look: 'tavi', from: 1.2 }); actors.kael.face = 'mask';
      cu('nell', { size: 0.66, to: 'kael' });
      await narr('Stealing air is the one crime the Authority never forgives. They do not fine you for it. They do not jail you. They commit you to the Array, and the Array runs on fire.', { score: [[0.4, () => cu('kael', { size: 0.58 })], [0.66, () => cu('seren', { size: 0.52, a: -20 })]] });
      look('nell', 'kael'); actors.nell.face = 'mask'; cu('nell', { size: 0.6, a: 26 });
      await say('nell', "...I didn't hear any of this. I'll have the ward vents open at second bell.", { score: [[0, 'nell', { face: 'shut', nod: 0.1 }], [0.2, 'nell', { face: 'stern', look: [1.5, 1.5, 0.8] }], [0.5, 'nell', { look: 'kael', face: 'set', nod: 0.1 }]] });
      stay('nell', 'stand'); look('nell', null); walk('nell', 2.3, 0.6, 1.2).then(() => { if (actors.nell.c.root.visible) actors.nell.c.root.visible = false; });
      look('kael', 'seren'); turn('kael', 'seren'); turn('seren', 'kael');
      await wait(0.4); cu('seren', { size: 0.56, a: 22 });
      await say('seren', 'Why you? Why does it always have to be you?', { score: [[0, 'seren', { face: 'worry', hands: 'jab' }], [0.36, 'seren', { face: 'fear', hands: 'open', nod: 0.12 }], [0.75, 'seren', { face: 'grief' }]] });
      const k = await choose('', ["Because I won't watch Tav drown in his own bed.", "Because I'm better at this than anyone they've got.", 'Because one day I want to be the one who decides who breathes.']);
      if (k === 0) await say('seren', "...Aye. That's the answer I married, you idiot. That exact one.", { score: [[0, 'seren', { face: 'grief', nod: 0.1 }], [0.3, 'seren', { face: 'warm', hands: 'collar' }], [0.62, 'seren', { face: 'smirk', nod: 0.1 }], [0.7, 'kael', { face: 'warm' }]] });
      else if (k === 1) await say('seren', "Modest, too. Fine. You are. It's infuriating.", { score: [[0, 'seren', { face: 'smirk', hands: 'hip' }], [0.35, 'seren', { face: 'stern', nod: 0.1 }], [0.6, 'seren', { face: 'warm', hands: 'open' }], [0.7, 'kael', { face: 'smirk' }]] });
      else { await say('seren', "...Careful, Kael. That's how they talk.", { score: [[0, 'seren', { face: 'fear', nod: -0.08 }], [0.4, 'seren', { face: 'stern', hands: 'one' }]] }); cu('kael', { size: 0.56, a: 20 }); await say('kael', 'Then somebody had better learn the language.', { score: [[0, 'kael', { face: 'set' }]] }); }
      actors.kael.face = 'mask'; ots('seren', 'kael', 1, 0, 1.05, 0.72, 0.56);
      // she lays the bay out in the air between them, and makes him say it
      await say('seren', 'Listen. The audit relay is on the east wall, straight across the bay from the door: the grey box with the red lamp. Cut that first, or the bank logs every turn you make.', { score: [[0, 'seren', { face: 'set', hands: 'calm', nod: 0.1 }], [0.14, 'seren', { hands: 'sweep' }], [0.34, 'seren', { hands: 'give' }], [0.52, () => cu('seren', { size: 0.5, a: 20 })], [0.55, 'seren', { hands: 'one' }], [0.72, 'seren', { face: 'stern', hands: 'jab', nod: 0.12 }]] });
      await say('seren', 'Then Valve Bank Seven, on the north wall. Relay, then bank. Say it back.', { score: [[0, 'seren', { face: 'set', hands: 'sweep' }], [0.5, 'seren', { hands: 'one', nod: 0.1 }], [0.8, 'seren', { hands: 'jab', face: 'stern' }]] });
      cu('kael', { size: 0.56, a: -20 });
      await say('kael', 'Relay, east wall. Then the bank.', { score: [[0, 'kael', { face: 'mask', nod: 0.1 }], [0.6, 'kael', { nod: 0.1, face: 'smirk' }]] });
      ots('seren', 'kael', 1, 0, 1.05, 0.72, 0.56);
      await say('seren', "Fine. I'll keep watch. Night Tallyman walks Bay Three every hour with a lantern. If he sees you, you're a thief. If he sees me, I'm lost.", { score: [[0, 'seren', { face: 'set', hands: 'hip', nod: 0.08 }], [0.24, 'seren', { hands: 'one', look: [1.5, 1.5, 0.8] }], [0.52, 'seren', { look: 'kael', hands: 'jab', face: 'stern' }], [0.55, () => cu('seren', { size: 0.5, a: 20 })], [0.78, 'seren', { face: 'worry', hands: 'heart' }]] });
      ots('kael', 'seren', -1); await say('kael', 'And if he sees both of us?', { score: [[0, 'kael', { face: 'mask' }], [0.6, 'kael', { face: 'smirk' }]] });
      cu('seren', { size: 0.54, a: 22 });
      await say('seren', "Then we're newlyweds looking for somewhere private. Try to look embarrassed. Shouldn't be hard.", { score: [[0, 'seren', { face: 'mask' }], [0.14, 'seren', { face: 'smirk', hands: 'collar' }], [0.56, 'seren', { nod: -0.1 }], [0.78, 'seren', { face: 'warm', hands: 'jab' }], [0.8, 'kael', { face: 'warm' }]], after: 0.4 });
      // Bay Three, second bell
      veil(true); await wait(0.8);
      await useSet('bay'); set.night(true); set.relay(true);
      key.color.set('#7080a8'); key.intensity = 0.25; key.position.set(4, 9, 6); key.target.position.set(0, 0, 0);
      await cast([['kael', 'kael', -8.6, 4.5, Math.PI / 2], ['tally', 'tallyman', -3.6, 6.4, Math.PI / 2], ['seren', 'seren', -8.9, 5.6, Math.PI / 2]]);
      lantern(actors.tally); stay('tally', 'lamp', 0.01);
      actors.kael.face = 'set';
      shot([-9.6, 3.0, 9.2], [-6.1, 0.9, 4.4], 0, 0.02, 1.15);   /* the two of them at the door, and the lamp they have to get past; inside the south wall (z 10) */
      await card('Bay Three · Second bell', `Stay out of the lamplight. Cut the relay (east wall, hold ${ui.keys('{strike}')}), then reach Bank Seven.`, 4.5);
      veil(false);
      await sneak();
      // PROLOGUE B, from the top
      place('seren', -7.0, -3.75, 'kael');   /* clear of the wheel while he turns it; she comes round to him while we are on his hands */ actors.seren.c.root.visible = true; actors.tally.c.root.visible = false; lantern(actors.tally, false);
      set.night(false); set.relay(false);
      turn('kael', [-6.2, -5.8]); look('kael', [-6.2, 3.7, -5.4]);
      shot([-3.4, 1.9, -1.2], [-6.0, 2.4, -5.4], 1.6);
      snd('wheel', 1); snd('steam', 1); await narr("The forbidden line shudders. A sliver of the Authority's air bleeds sideways, into the clinic line, and runs downhill toward forty sleeping children.", { score: [[0.3, () => { place('kael', -5.7, -4.93, Math.PI); pose('kael', 'wheel', 0.01); look('kael', [-5.7, 1.75, -5.4]); actors.kael.face = 'strain'; shot([-4.45, 1.75, -4.5], [-5.7, 1.6, -5.15], 0, 0.02, 0.78); }], [0.62, 'kael', { look: [-6.2, 3.7, -5.4], face: 'set' }], [0.66, () => shot([-3.4, 1.9, -1.2], [-6.0, 2.4, -5.4], 0, 0.04)]] });
      // what Bank Seven cost him (canon: "Those are Bank Seven. Those are the night I kept forty beds breathing."): he lets go of it, and looks (OURS)
      burns('kael', true); place('kael', -5.7, -4.72, Math.PI * 0.72); stay('kael', 'kpalms', 0.01); look('kael', V([actors.kael.pos.x + Math.sin(Math.PI * 0.72) * 0.4, 1.05, actors.kael.pos.z + Math.cos(Math.PI * 0.72) * 0.4])); actors.kael.face = 'hurt'; await wait(0.15);
      insert('kael', 'R', { a: -20, size: 0.36, up: 0.4 }); snd('steam', 0.35); await wait(1.7); place('seren', -4.6, -3.6, 'kael'); stay('kael', 'stand'); pose('kael', 'stand', 0.3);
      look('kael', 'seren'); turn('kael', 'seren'); look('seren', 'kael');
      shot([-3.4, 1.65, -2.2], [-5.0, 1.5, -4.4], 0, 0.04, 0.8); await wait(0.5); cu('seren', { size: 0.6, a: 24 });
      await say('seren', 'Kael. Did it work?', { score: [[0, 'seren', { face: 'fear', hands: 'calm' }], [0.7, 'seren', { face: 'worry' }]] });
      actors.kael.face = 'mask'; look('kael', [-2.4, 2.9, -7.5]); cu('kael', { size: 0.6, to: 'seren', a: 26 });
      await say('kael', 'Listen.', { score: [[0, 'kael', { hands: 'one' }]] });
      look('seren', [-2.4, 2.7, -7.5]);
      snd('fans', 0.7);
      await narr('Far off, through the vents: the clinic fans spinning up. Then a cheer, thin and tired, from a ward full of children who can suddenly breathe.', { dur: 7, score: [[0.2, 'kael', { face: 'warm' }], [0.42, () => cu('seren', { size: 0.54, to: 'kael', a: 26 })], [0.5, 'seren', { face: 'grief' }], [0.7, 'seren', { face: 'warm', hands: 'mouth' }]] });
      look('kael', 'seren'); actors.kael.face = 'smirk'; look('seren', 'kael'); ots('seren', 'kael', 1);
      await say('seren', "You're insufferable when you're right.", { score: [[0, 'seren', { face: 'smirk', hands: 'jab', nod: 0.1 }], [0.7, 'seren', { face: 'warm' }]] });
      cu('kael', { size: 0.58, a: -22 });
      await say('kael', 'Then I plan to be insufferable for a very long time.', { score: [[0, 'kael', { face: 'smirk', hands: 'toss' }], [0.7, 'kael', { face: 'warm' }]] });
      cu('seren', { size: 0.52, a: 20 });
      await say('seren', 'Balance it back before the audit. Promise me. Every night until the fever breaks, and then never again.', { score: [[0, 'seren', { face: 'set', hands: 'one', nod: 0.1 }], [0.34, 'seren', { face: 'worry', hands: 'collar' }], [0.6, 'seren', { face: 'grief' }], [0.82, 'seren', { face: 'stern', nod: -0.1 }]] });
      cu('kael', { size: 0.54, a: -20 });
      await say('kael', 'Every night. Balanced by dawn. On my breath.', { score: [[0, 'kael', { face: 'mask', nod: 0.08 }], [0.66, 'kael', { face: 'warm', hands: 'heart' }]] });
      place('seren', actors.kael.pos.x + 0.82, actors.kael.pos.z - 0.42, 'kael');   /* from the far side of the shot: she used to cross in front of the lens to get to him */
      walk('seren', actors.kael.pos.x + 0.27, actors.kael.pos.z - 0.38, 0.6).then(() => { turn('seren', 'kael'); turn('kael', 'seren'); look('seren', 'kael'); look('kael', 'seren'); }).catch(() => {}); stay('seren', 'collar', 0.5); actors.seren.face = 'warm';
      { const k = actors.kael.pos, x = k.x + 0.135, z = k.z - 0.19; shot([x + 1.35, 1.56, z + 0.95], [x, 1.5, z], 0, 0.02, 0.6); }   /* the two of them side-on, near enough to see whose hands are where */
      await narr('She pulls you close by the collar. For a moment, Cinderwell is warm for the right reasons.', { score: [[0.36, 'seren', { face: 'shut' }], [0.45, 'kael', { face: 'shut' }], [0.5, () => push(0.85, 4)]], after: 0.5 });
      veil(true); await wait(0.8);
      await card('For three nights, you bled the line and balanced the bank by dawn.', 'On the third night, the fever broke. Tavi asked for bread.', 5);
      await card('On the fourth morning, the audit came early.', 'It did not come by gauge. It came down Lift Zero.', 4.5);
    },

    // LIFT ZERO: the fourth morning. Ashgate Square. (Canon: PROLOGUE_B, from the summons to the sentence.)
    async liftzero() {
      await useSet('square'); set.festival(false); set.easel(false);
      key.color.set('#c8c0d8'); key.intensity = 0.8; key.position.set(-3, 10, 6); key.target.position.set(0, 0, -1);
      const crowd = [['kael', 'kael', -0.5, 1.4, Math.PI], ['mara', 'mara', -1.25, 1.6, Math.PI], ['ivo', 'ivo', 0.35, 1.75, Math.PI], ['tavi', 'tavi', -0.6, 2.25, Math.PI],
        ['seren', 'seren', 1.35, 1.2, Math.PI], ['nell', 'nell', 2.3, 1.7, Math.PI],
        ['c1', 'crewA', -2.2, 1.3, Math.PI], ['c2', 'crewB', -2.9, 2.2, Math.PI], ['c3', 'crewC', 1.3, 2.5, Math.PI], ['c4', 'crewD', -1.6, 3.0, Math.PI],
        ['c5', 'crewA', 3.2, 2.4, Math.PI], ['c6', 'crewC', 0.3, 3.2, Math.PI], ['c7', 'crewD', 2.2, 3.4, Math.PI], ['c8', 'crewB', -3.4, 3.4, Math.PI]];
      await cast([...crowd, ['vale', 'vale', -1.9, -2.6, 0, 'call'], ['celestine', 'celestine', 0, -13.7, 0, 'waist'], ['wl', 'warden', -0.95, -14.2, 0, 'post'], ['wr', 'warden', 0.95, -14.2, 0, 'post']]);
      for (const id of ['celestine', 'wl', 'wr']) actors[id].c.root.visible = false;
      for (const id of ['celestine', 'wl', 'wr']) if (actors[id].halberd) actors[id].halberd.visible = false;
      prop('vale', 'book'); stay('vale', 'book', 0.01); stay('mara', 'wring', 0.01); stay('nell', 'cross', 0.01);
      actors.kael.face = 'mask'; actors.seren.face = 'mask'; actors.ivo.face = 'worry';
      shot([5.6, 2.4, 7.6], [0, 1.6, -1.5]);
      await card('THE FOURTH MORNING', 'Ashgate Square.', 3.6);
      veil(false); shot([4.6, 2.2, 6.6], [0, 1.8, -2.5], 7);
      // the two of them know already: a look across the row, and away (OURS)
      await narr('The whole tier was summoned to Ashgate. Nobody was told why. Nobody needed to be.', { score: [[0.42, () => shot([0.75, 1.6, -1.35], [0.3, 1.42, 1.5], 0, 0.03, 0.78)], [0.5, 'kael', { look: 'seren' }], [0.6, 'seren', { look: 'kael', face: 'worry' }], [0.84, 'seren', { look: [0, 2, -8], face: 'set' }], [0.95, 'kael', { look: [0, 2, -8] }]] });
      shake = 0.9; snd('shut', 0.9); await wait(1.0);
      shot([3.5, 2.5, 5.2], [1.1, 2.0, -10]);   /* from where the doors are clear of the Pillar */
      for (const id of ['kael', 'seren', 'mara', 'ivo', 'tavi', 'nell']) look(id, [0, 3, -13]);
      set.lift(true); snd('doors', 0.7); ui.flash();
      await narr('Lift Zero opened for the first time in eleven years.');
      for (const id of ['celestine', 'wl', 'wr']) actors[id].c.root.visible = true;
      shot([2.3, 1.25, -6.2], [0.1, 1.7, -13.4], 0, 0.03, 0.8);   /* and in the light, three of them, who do not come out at once (OURS) */
      react(['kael', 'mara', 'nell', 'ivo', 'c1', 'c3'], { face: ['strain', 'worry', 'fear'], step: 0.15, from: 1.4 });
      // and it reaches them: the whole crowd turned from lamp-brown to white, over a few breaths, from the lift's side (OURS)
      (async () => { const c0 = key.color.clone(), c1 = new THREE.Color('#fff7e8'), i0 = key.intensity, g0 = glim.color.clone(); key.position.set(6, 7, -13); key.target.position.set(0, 0, 1.5); for (let i = 1; i <= 40; i++) { const k = i / 40; key.intensity = i0 + (2.7 - i0) * k; key.color.lerpColors(c0, c1, k); glim.color.lerpColors(g0, c1, k); rim.color.lerp(c1, 0.1); await wait(0.06); } })().catch(() => {});
      await narr('Light came out of it like water out of a broken main. Real light. Not Pillar light. It had a color none of you had a word for.', { score: [[0.36, () => { act('tavi', { face: 'fear' }); shot([0.9, 1.5, -1.0], [-0.25, 1.36, 1.8], 0, 0.02, 0.7); }], [0.62, 'tavi', { face: 'warm' }], [0.64, () => cu('tavi', { size: 0.62, to: [0, 1.8, -8], a: 16 })]] });
      // they come down, round the Pillar, into the square
      shot([4.6, 1.7, -3.6], [0.7, 1.55, -11.6], 0, 0.04, 0.8); actors.celestine.face = 'mask';
      const p1 = walk('celestine', 0.3, -11.6, 0.9).then(() => walk('celestine', 2.6, -8.6, 0.9)).then(() => walk('celestine', 0.4, -3.0, 0.9));
      walk('wl', -0.95, -11.6, 0.9).then(() => walk('wl', -2.6, -8.6, 0.9)).then(() => walk('wl', -0.7, -3.6, 0.9));
      walk('wr', 1.0, -11.8, 0.9).then(() => walk('wr', 3.4, -9.2, 0.9)).then(() => walk('wr', 1.6, -3.7, 0.9));
      await narr('They came down in light. Tall and unhurried, robed in white that had never known a smudge. Their skin had never known soot. Their voices had never needed to be raised.', { score: [[0.7, () => shot([3.4, 1.35, -3.2], [1.4, 1.5, -6.4], 0, 0.03, 0.8)]] });
      shot([3.0, 1.45, 0.2], [0.6, 1.5, -4.0], 0, 0.03, 0.8);
      await p1; turn('celestine', 0); turn('wl', 0); turn('wr', 0);
      for (const id of ['kael', 'seren', 'mara', 'ivo', 'tavi', 'nell']) look(id, 'celestine');
      look('celestine', [0.3, 1.9, 6]); cu('celestine', { to: [0.3, 1.9, 6], size: 1.0, a: 16, up: -0.35, low: 0.04 }); push(0.84, 7);
      await narr('Standing near them felt like standing near the sun Seren painted. You could not look straight at them. You could not look away.', { score: [[0.5, () => cu('kael', { size: 0.62, a: 20 })], [0.55, 'kael', { look: [-1.2, 1.0, -1.5], face: 'strain' }], [0.8, 'kael', { look: 'celestine', face: 'mask' }]] });
      look('vale', [0.2, 1.6, 3]); cu('vale', { size: 0.74, a: 22 });
      await say('vale', 'Kneel for High Auditor Celestine Aurel of the Array Authority.', { score: [[0, 'vale', { face: 'stern', hands: 'call', nod: -0.06 }], [0.34, 'vale', { nod: 0.05 }], [0.86, 'vale', { look: 'celestine', face: 'worry' }]] });
      actors.vale.face = 'stern';
      for (const [id] of crowd) { pose(id, 'kneel', 0.5 + Math.random() * 0.5); await wait(0.04); }
      shot([4.4, 3.4, 6.4], [0, 0.8, 0.6], 0, 0.04, 0.86);   /* a cut: the 2.2 s glide from the far side of the Pillar flew through the kneeling crowd, looking at the floor */
      await narr('Cinderwell kneels. It is very good at kneeling.');
      look('celestine', [-1.5, 1.0, 2.2]); cu('celestine', { size: 0.86, a: 20, up: -0.22 });
      await say('celestine', 'The Cinders. How... warm it is down here. I had been told. One is never quite prepared for the smell.', { score: [
        [0, 'celestine', { face: 'mask' }], [0.17, 'celestine', { face: 'cool', look: [2.3, 1.0, 1.7] }], [0.36, () => shot([-0.4, 1.3, -1.3], [0.35, 0.95, 1.7], 0, 0.03, 0.78)],
        [0.55, 'celestine', { look: [0.3, 0.9, 1.9], hands: 'nose' }], [0.57, () => cu('celestine', { size: 0.6, a: 20, up: -0.1 })], [0.86, 'celestine', { face: 'smirk', hands: 'waist' }]] });
      await say('celestine', 'For three nights, a line that belongs to the Authority lost eleven percent of its pressure. And for three dawns, someone put it back. Very neatly.', { score: [
        [0, 'celestine', { face: 'cool', look: [-2.6, 1.0, 1.8] }], [0.22, 'kael', { face: 'mask', look: [-0.45, 0.85, -1.2] }], [0.24, () => cu('kael', { size: 0.6, to: [0, 1.6, -3], a: 16 })], [0.35, () => cu('seren', { size: 0.6, to: [0, 1.6, -3], a: -16 })], [0.36, 'seren', { look: 'kael', face: 'fear' }], [0.42, 'seren', { look: [1.25, 0.85, -1.2], face: 'mask' }],
        [0.5, 'celestine', { look: 'nell', hands: 'finger' }], [0.52, () => cu('celestine', { size: 0.66, a: -22, up: -0.1 })], [0.66, 'celestine', { look: 'ivo' }], [0.78, 'celestine', { look: 'kael', hands: 'waist' }], [0.86, 'celestine', { face: 'smirk' }]] });
      cu('celestine', { size: 0.5, a: 18, up: -0.06 });
      await say('celestine', 'I confess I admire it. A thief who tidies. It is almost civilized.', { score: [[0, 'celestine', { face: 'cool', look: [0.35, 1.2, -1.9], hands: 'glove' }], [0.36, 'celestine', { look: 'mara', face: 'smirk' }], [0.7, 'celestine', { face: 'cool' }]] });
      await say('celestine', 'But the account must balance. And an account is not balanced by putting air back. It is balanced by taking something back.', { score: [
        [0, 'celestine', { face: 'mask', hands: 'waist', look: [0.3, 1.0, 1.9] }], [0.24, () => shot([2.35, 1.2, -0.35], [2.1, 0.95, 1.6], 0, 0.02, 0.62)], [0.28, 'nell', { face: 'fear', look: 'celestine' }], [0.5, () => cu('celestine', { size: 0.46, a: 16, up: -0.06 })], [0.52, 'celestine', { face: 'stern' }], [0.74, 'celestine', { face: 'cool' }], [0.8, 'celestine', { look: 'kael' }]] });
      // Vale reads it out; it is only when he looks up from the page that there are faces
      cu('vale', { size: 0.7, a: 24, to: [-0.4, 1.0, 1.6] });
      await say('vale', 'The bleed was routed through Valve Bank Seven. Crew Three. Night shift.', { score: [[0, 'vale', { look: [-1.4, 1.1, -1.4], face: 'mask', hands: 'book' }], [0.5, 'vale', { look: 'kael', face: 'stern' }], [0.7, 'vale', { face: 'worry' }], [0.86, 'vale', { look: [-1.4, 1.1, -1.4] }]] });
      react(crowd.map(c => c[0]).filter(id => !/^(kael|seren|mara)$/.test(id)), { face: ['fear', 'worry'], flinch: 0.25, step: 0.1 });   // the name of the crew lands on all of them
      actors.kael.face = 'mask'; look('kael', 'celestine'); shot([-0.35, 1.2, -0.65], [-0.62, 0.98, 1.45], 0, 0.02, 0.74);
      Audio.quiet(0.35, 0.8); snd('heart', 1); setTimeout(() => busy && snd('heart', 1), 900); setTimeout(() => busy && snd('heart', 0.9), 1750);
      await narr('Your heart is a hammer. Your weight shifts to your feet. Mara feels it before you do.', { score: [[0.12, 'kael', { face: 'fury' }], [0.36, 'kael', { pose: 'kneelRise', fade: 0.7 }], [0.62, 'mara', { look: 'kael', face: 'fear' }], [0.7, 'mara', { pose: 'kneelHold', fade: 0.25 }]] });
      cu('mara', { size: 0.66, a: -24, to: 'kael' });
      await say('mara', "Don't. Kael. Don't you dare.", { score: [[0, 'mara', { face: 'fear', look: 'kael' }], [0.3, 'mara', { face: 'grief' }], [0.55, 'mara', { face: 'set', look: 'celestine' }], [0.7, 'kael', { pose: 'kneel', fade: 0.4 }]] });
      // Seren: what it costs her is over before she is on her feet (OURS)
      look('seren', [1.0, 0.3, 0.1]); actors.seren.face = 'shut'; cu('seren', { size: 0.56, a: 20, to: [0.6, 1.2, -2] }); await wait(0.8);
      act('seren', { face: 'set', look: 'celestine' }); await wait(0.7);
      pose('seren', 'stand', 0.6); shot([1.9, 1.35, -1.9], [1.0, 1.25, 0.6], 0, 0.03, 0.9); await wait(0.5);
      await walk('seren', 0.9, -0.9, 0.8); turn('seren', 'celestine'); stay('seren', 'fists', 0.3); look('celestine', 'seren');
      cu('seren', { size: 0.6, a: -20, to: 'celestine' });
      await say('seren', 'I turned the valve. Alone. Every night.', { score: [[0, 'seren', { face: 'set', nod: -0.06 }], [0.4, 'seren', { hands: 'heart', nod: 0.08 }], [0.7, 'seren', { face: 'stern', nod: 0.08 }]] });
      look('kael', 'seren'); look('ivo', 'seren'); look('tavi', 'seren'); actors.kael.face = 'grief';
      react(crowd.map(c => c[0]).filter(id => !/^(kael|ivo|tavi|seren)$/.test(id)).concat(['vale']), { look: 'seren', step: 0.09 });   // every head, not three
      shot([-0.9, 1.45, -1.9], [0.05, 0.98, 1.9], 0, 0.03, 0.86);
      await narr('Every head in the square turns. She does not look at you. She is very, very careful not to look at you.', { score: [[0.36, () => cu('seren', { size: 0.48, a: 18, to: 'celestine' })], [0.4, 'seren', { face: 'set' }], [0.66, 'seren', { face: 'worry' }], [0.82, 'seren', { face: 'set' }]] });
      turn('celestine', 'seren'); look('celestine', 'seren');
      ots('celestine', 'seren', 1);
      await say('celestine', 'Oh, look. The soot has a spine.', { score: [[0, 'celestine', { face: 'cool' }], [0.4, 'celestine', { face: 'smirk' }]] });
      // the name she was called by herself, once, and gave up (canon, and kept from everyone): it costs her half a second
      cu('celestine', { size: 0.5, a: 18 });
      await say('celestine', 'Your name, little ember?', { score: [[0, 'celestine', { face: 'cool', hands: 'away' }], [0.72, 'celestine', { face: 'mask' }], [1.0, 'celestine', { look: [0.6, 1.0, -2.2] }], [1.3, 'celestine', { look: 'seren', face: 'cool' }]] });
      cu('seren', { size: 0.56, a: -18, to: 'celestine' });
      await say('seren', "Seren Holloway. Crew Three. Forty kids are breathing because of me. I'd do it again tonight.", { score: [[0, 'seren', { face: 'set', nod: -0.08 }], [0.2, 'seren', { nod: 0.08 }], [0.36, 'seren', { face: 'warm', hands: 'heart' }], [0.62, () => { act('nell', { face: 'grief', look: 'seren' }); cu('nell', { size: 0.62, a: 20 }); }], [0.74, () => cu('seren', { size: 0.5, a: -18 })], [0.75, 'seren', { face: 'fury', hands: 'jab', nod: 0.12 }]] });
      cu('celestine', { size: 0.52, a: -20 });
      await say('celestine', 'There are always forty children. That is rather the problem with you.', { score: [[0, 'celestine', { face: 'mask' }], [0.4, 'celestine', { face: 'cool', hands: 'away', look: [0.3, 0.9, 2.5] }], [0.75, 'celestine', { look: 'seren' }]] });
      cu('kael', { size: 0.62, a: 16, to: 'seren' });
      const k = await choose('', ['Stand up. Tell them it was you.', 'Stay down. Let her save you.', 'Will her to look at you.']);
      if (k === 0) {
        shot([-0.2, 1.2, -0.7], [-0.45, 1.05, 1.5], 0, 0.02, 0.8); actors.kael.face = 'fury'; pose('kael', 'kneelRise', 0.3); await wait(0.45); pose('mara', 'kneelHold', 0.15); look('mara', 'kael'); actors.ivo.face = 'grief'; look('ivo', 'kael'); pose('kael', 'kneel', 0.25); actors.kael.face = 'hurt';
        await narr("You get one knee off the ground. Mara's hand closes on your collar like a vise. Ivo throws his whole weight on your other arm.", { score: [[0.4, 'kael', { face: 'strain' }], [0.7, 'kael', { face: 'grief' }]] });
        cu('mara', { size: 0.6, a: -22, to: 'kael' });
        await say('mara', "She's already chosen, boy. Don't you make it for nothing.", { score: [[0, 'mara', { face: 'grief', look: 'seren' }], [0.36, 'mara', { face: 'shut' }], [0.46, 'mara', { look: 'kael', face: 'set', nod: 0.1 }], [0.9, 'mara', { face: 'grief' }]] });
      } else if (k === 1) {
        actors.kael.face = 'shut'; pose('kael', 'kneelFist', 0.4);
        await narr('You stay down. It is the hardest thing you have ever done. You will do it again in your sleep, every night after.', { score: [[0.3, () => push(0.8, 5)], [0.4, 'kael', { face: 'grief' }], [0.8, 'kael', { face: 'shut' }]] });
      } else {
        actors.kael.face = 'grief'; await wait(0.7); look('seren', 'kael'); turn('seren', 'kael'); actors.seren.face = 'smirk'; await wait(0.35); cu('seren', { size: 0.5, a: 22, to: 'kael' });
        await narr('At the last moment, she does. And she smiles at you, like you just told her a terrible joke at a funeral.', { score: [[0.3, 'seren', { face: 'warm', nod: 0.08 }], [0.62, () => cu('kael', { size: 0.52, a: 16, to: 'seren' })], [0.86, 'kael', { face: 'shut' }]] });
        actors.seren.face = 'set'; turn('seren', 'celestine');
      }
      look('seren', 'celestine');
      ots('celestine', 'seren', -1);
      await say('celestine', 'Seren Holloway of Crew Three. For theft from the Array, you are committed to the Array. Your breath returns to the covenant.', { score: [
        [0, 'celestine', { face: 'mask', look: 'seren' }], [0.24, 'celestine', { hands: 'finger', face: 'stern' }], [0.42, () => cu('seren', { size: 0.5, a: -18 })], [0.52, 'seren', { face: 'shut' }], [0.6, 'seren', { face: 'set', nod: -0.07 }], [0.66, () => cu('celestine', { size: 0.5, a: 18 })], [0.7, 'celestine', { face: 'cool', hands: 'waist', nod: 0.06 }]] });
      react(['tavi', 'ivo', 'mara', ...crowd.map(c => c[0]).filter(id => !/^(kael|seren|mara|ivo|tavi)$/.test(id))], { face: 'grief', flinch: 0.2, step: 0.15 }); act('kael', { face: 'grief', look: 'seren' });
      shot([-0.15, 1.2, -0.75], [-0.35, 0.98, 1.6], 0, 0.02, 0.8);
      await say('celestine', 'The heart-furnace, Bay Three, at last bell. Crew Three will attend. Gratitude is best learned up close.', { score: [[0, 'celestine', { face: 'cool' }], [0.36, () => { cu('tavi', { size: 0.56, to: 'seren', a: 18 }); }], [0.5, 'celestine', { look: 'tavi' }], [0.58, () => cu('celestine', { size: 0.5, a: 18, up: -0.1 })], [0.72, 'celestine', { face: 'smirk', look: 'kael' }]], after: 0.3 });
      // and Seren, in front of everyone, with her back straight
      cu('seren', { size: 0.56, a: -20, to: 'celestine' }); act('seren', { face: 'grief' }); await wait(0.7); act('seren', { face: 'set', nod: -0.08 }); await wait(1.0);
      veil(true); await wait(0.8);
    },
  };

  // gloves on or off; the ram and blade shown or not
  // the burns on his palms are Bank Seven's (canon: "Those are Bank Seven. Those are the night I kept forty beds breathing."), so
  // before that night his hands are clean, and from it on they are not
  const handsOf = (c) => c.meshes.filter(m => /^hand[RL]$/.test(m.name));   // (the bones have the same names: asking the root for one found the bone)
  function burns(id, on) { const c = actors[id].c; for (const h of handsOf(c)) { if (c.mat.palm) h.material = on ? c.mat.palm : c.mat.skin; } }
  function gear(id, gloved, armed) {
    const c = actors[id].c;
    // a glove has a cuff: without one it ended in a stalk on a bare wrist (the left wrist is under the ram's bracer)
    if (gloved && !c.gloveCuff) { const u = c.def.height / 1.86, w = V(c.J.handR), e = V(c.J.foreR), ax = e.clone().sub(w).normalize(), P = [[0.0, -0.03], [0.031, -0.026], [0.0335, 0.0], [0.038, 0.04], [0.0425, 0.066], [0.0445, 0.07], [0.0435, 0.074], [0.039, 0.07]].map(([r, y]) => new THREE.Vector2(r * u, y * u));
      const m = new THREE.Mesh(new THREE.LatheGeometry(P, 18), c.mat.glove.clone()); m.material.side = THREE.DoubleSide; m.scale.z = 1.12; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax); m.position.copy(w).sub(e); m.castShadow = true; c.bones.foreR.add(m); c.gloveCuff = m; }
    if (c.gloveCuff) c.gloveCuff.visible = gloved;
    for (const h of handsOf(c)) { h.material = gloved ? c.mat.glove : c.mat.palm || c.mat.skin; }
    if (c.sockets?.blade) c.sockets.blade.group.visible = armed;
    if (c.ram) c.ram.group.visible = armed;
  }

  // The pit: Brand swings at his head, and he has to turn it. Three times clean, and it is done. (Staged as a thing
  // you play: OURS. The taunts are canon.)
  async function drill() {
    const K = actors.kael2, B = actors.brand, TAUNT = ['DO NOT STOP IT. TURN IT.', 'WHERE WERE YOUR FEET?', 'AN HEIR WOULD BE DEAD.', 'AGAIN.'];
    let clean = 0, missed = 0, tries = 0; drilling = true;
    ui.sub(null, `${ui.keys('{parry}')} as his baton comes: <b>the Turn</b>. Three clean.`, { hint: true, stay: true });
    await wait(1.6);
    while (clean < 3 && tries < 12) {
      check(); tries++;
      // squared up
      const fwd = Math.atan2(K.pos.x - B.pos.x, K.pos.z - B.pos.z); B.c.root.rotation.y = B.facing = fwd; K.c.root.rotation.y = K.facing = fwd + Math.PI;
      look('kael2', B.c.root.position.clone().setY(1.7)); look('brand', K.c.root.position.clone().setY(1.7));
      await wait(0.9 + Math.random() * 1.1);
      const act = B.an.play('over') || B.an.play('chain1'); if (!act) break;
      const hitAt = act.clip.hit ? act.clip.hit[0] : 0.35, t0 = t;
      pressed.clear(); let turned = false;
      while (t - t0 < hitAt) { check(); if (pressed.has('guard') || pressed.has('parry') || pressed.has('dodge')) { turned = t - t0 > hitAt - 0.42; break; } await wait(0.016); }
      if (turned) {
        clean++; K.face = 'strike'; snd('swingBig', 0.9); K.an.play('turn') || K.an.play('dodge');
        // be standing behind him when it lands: round his side in an arc, never through him
        const a0 = Math.atan2(K.pos.x - B.pos.x, K.pos.z - B.pos.z), r0 = Math.hypot(K.pos.x - B.pos.x, K.pos.z - B.pos.z), side = tries % 2 ? 1 : -1, t1 = t;
        while (t - t1 < 0.34) {
          const u = ease(Math.min(1, (t - t1) / 0.34)), an = a0 + side * Math.PI * u, r = Math.max(0.8, r0 + (0.95 - r0) * u);
          K.pos.set(B.pos.x + Math.sin(an) * r, 0, B.pos.z + Math.cos(an) * r); K.facing = an + Math.PI; K.c.root.rotation.y = K.facing; K.an.replant();
          await wait(0.016);
        }
        ui.pop ? ui.pop('TURNED', innerWidth * 0.5, innerHeight * 0.4, 'gold') : 0;
        await wait(1.0); K.face = 'set';
        // he turns round to face him again
        B.facing = Math.atan2(K.pos.x - B.pos.x, K.pos.z - B.pos.z); B.c.root.rotation.y = B.facing; B.an.replant();
      } else {
        await wait(Math.max(0, hitAt - (t - t0)));
        snd('thud', 0.8); snd('hurt', 0.6); K.face = 'hurt'; K.an.play('hitFace') || K.an.hitReact(0, 1); ui.hurt(); shake = 0.45;
        ui.taunt(TAUNT[missed++ % TAUNT.length], 2.2);
        await wait(1.1); K.face = 'set';
      }
      ui.sub(null, `${ui.keys('{parry}')} as his baton comes: <b>the Turn</b>. ${clean} of three.`, { hint: true, stay: true });
    }
    drilling = false; ui.sub(null); await wait(0.8);
  }

  // hold a key until the bar fills (the strike key, confirm, or a tap of either to push it on)
  async function holdKey(tip, need = 1.3) {
    const bar = (h) => `${tip.replace('{strike}', ui.keys('{strike}'))} <b>${'▮'.repeat(Math.round(Math.min(need, h) / need * 8))}${'▯'.repeat(8 - Math.round(Math.min(need, h) / need * 8))}</b>`;
    let h = 0; nextHit = false;
    while (h < need) { check(); h += (inpRef?.held('strike') || inpRef?.held('confirm') || inpRef?.held('jump')) ? 0.05 : -0.02; h = Math.max(0, h); if (nextHit) { nextHit = false; h += 0.25; } ui.sub(null, bar(h), { hint: true, stay: true }); await wait(0.05); }
    ui.sub(null);
  }
  // the forge (OURS): while you hold the tongs steady, Brand strikes; each strike brings the hook up a little
  async function forgeWork() {
    const B = actors.brand, N = 9; let n = 0, idle = 0, grip = true; nextHit = false;
    const tip = () => `Hold ${ui.keys('{strike}')} to keep the tongs steady <b>${'▮'.repeat(Math.round(n / N * 8))}${'▯'.repeat(8 - Math.round(n / N * 8))}</b>`;
    while (n < N) {
      check(); ui.sub(null, tip(), { hint: true, stay: true });
      const held = inpRef?.held('strike') || inpRef?.held('confirm') || inpRef?.held('jump') || nextHit;
      if (!held) { idle += 0.05; if (grip) { grip = false; pose('kael2', 'stand'); } if (idle > 4) { ui.taunt('HOLD THE TONGS.', 1.6); idle = 0; } await wait(0.05); continue; }
      nextHit = false; idle = 0; if (!grip) { grip = true; pose('kael2', 'tongs'); }
      pose('brand', 'hammerUp', 0.32); await wait(0.42);
      pose('brand', 'hammerDown', 0.09); await wait(0.09);
      n++; snd('hammer', 0.9); set.strike(); set.hook(n / N); shake = 0.12; B.face = 'strike'; actors.kael2.face = 'set';
      await wait(0.32); B.face = 'stern';
      if (n % 3 === 0) { set.heat(1); await wait(0.4); }
    }
    pose('brand', 'stand'); ui.sub(null); await wait(0.5);
  }

  // what is heard of the scene, tied to the words: boots by how near the camera is; the rest where the script calls it
  const snd = (n, k = 1) => Audio.play(n, k);
  let bootAt = 0, where = 'furnace';
  function boot(x, z, h, c) {
    if (h < 0.045 || veilOn || !c.root.visible || t - bootAt < 0.09) return; const d = Math.hypot(x - cam.p.x, z - cam.p.z); if (d > 11) return;
    bootAt = t; snd(set === sets.bay ? 'grate' : 'step', Math.min(0.9, 0.95 - d * 0.075));
  }
  async function useSet(name) {
    where = { square: 'square', bay: 'furnace', k7: 'room', pump: 'room' }[name] || 'furnace'; Audio.quiet(1);
    for (const k in sets) sets[k].group.visible = false;
    if (!sets[name]) { sets[name] = SETS[name](); scene.add(sets[name].group);
      // a lamp that shines every way draws its shadows six times over. The people it falls on are drawn twelve times a second: so are its shadows (and at once on a cut)
      sets[name].slow = []; sets[name].group.traverse(o => { if (o.isPointLight && o.castShadow) { o.shadow.autoUpdate = false; o.shadow.needsUpdate = true; sets[name].slow.push(o); } }); }
    set = sets[name]; set.group.visible = true; set.reset?.();
    scene.fog = name === 'square' ? new THREE.Fog('#0a0810', 18, 44) : name === 'bay' ? new THREE.Fog('#0c0606', 12, 30) : name === 'k7' ? new THREE.Fog('#06050a', 7, 14) : new THREE.Fog('#060506', 8, 18);
    glimK = { square: 2.3, bay: 2.3, k7: 1.6, pump: 1.6 }[name] ?? 1; glim.color.set('#ffdcb8');
    rimK = { square: 2.2, bay: 1.5, k7: 1.5, pump: 2.4 }[name] ?? 1; rim.color.set({ square: '#ffa860', bay: '#ffb488', k7: '#ffb880', pump: '#9ab4e8' }[name] || '#ffb070');
    await wait(0);
  }

  // the player walks Kael to a place (camera-relative), with a note of where to go
  async function control(id, to, r, tip) {
    dropLoad(); const a = actors[id]; ctl = { walk: a, to: V([to[0], 0, to[1]]), r }; a.face = 'mask'; inpRef?.showTouch(!!inpRef.touch && (inpRef.mode === 'touch' || matchMedia('(pointer: coarse)').matches));
    marker.position.set(to[0], 0.02, to[1]); marker.visible = true;
    ui.sub(null, `${tip}`, { hint: true, stay: true, walk: true });
    const out = await new Promise((res, rej) => { ctl.res = res; ctl.rej = rej; });
    inpRef?.showTouch(false); ui.sub(null); ctl = null; marker.visible = false; a.walkVel = null; a.an.speed = 0; a.an.walk?.set(0, 0, 0);
    return out;
  }

  // ------------------------------------------------------------------ the Night Tallyman's lamp, and getting past it (OURS)
  const POOL_R = 1.9, POOL_AHEAD = 1.3;
  let stealth = null, inpRef = null;
  function lantern(a, on = true) {
    if (!a.lantern) {
      const g = new THREE.Group();
      const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.18, 8, 1, true), new THREE.MeshStandardMaterial({ color: '#2a2420', metalness: 0.6, roughness: 0.5, wireframe: true }));
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc070').multiplyScalar(1.6), toneMapped: false }));
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.06, 8), new THREE.MeshStandardMaterial({ color: '#2a2420', metalness: 0.6, roughness: 0.5 })); top.position.y = 0.12;
      const L = new THREE.PointLight('#ffb060', 9, 7, 1.4); g.add(cage, flame, top, L);
      // the pool of its light on the grating: what the player has to keep out of
      const pool = new THREE.Mesh(new THREE.CircleGeometry(POOL_R, 40), new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      pool.rotation.x = -Math.PI / 2;
      scene.add(g, pool); a.lantern = g; a.pool = pool;
    }
    a.lantern.visible = a.pool.visible = on;
  }
  function holdLantern(a) {
    if (!a.lantern.visible) return;
    a.c.sockets.gripL.getWorldPosition(_v); a.lantern.position.set(_v.x, Math.max(0.35, _v.y - 0.14), _v.z);
    a.pool.position.set(a.pos.x + Math.sin(a.facing) * POOL_AHEAD, 0.03, a.pos.z + Math.cos(a.facing) * POOL_AHEAD);
    a.pool.material.opacity = 0.13 + Math.sin(t * 9) * 0.015;
  }
  async function patrol() {
    const ROUND = [[-3.6, 6.4], [5.2, 6.4], [5.4, -1.2], [-3.8, -1.4]];
    try { for (let i = 1; stealth; i = (i + 1) % ROUND.length) { await walk('tally', ...ROUND[i], 0.85); if (!stealth) break; await wait(0.9); } } catch (e) { if (!(e instanceof Skip)) throw e; }
  }
  async function sneak() {
    const K = actors.kael, DOOR = [-8.6, 4.5], BAY = [-9.4, -5.6, 7.4, 9.4];   /* (inside the walls, and clear of the gantry down the east side) */
    stealth = { caught: false, n: 0 }; patrol();
    const caught = async () => {
      stealth.n++; ui.flash(); snd('heart', 1); K.face = 'hurt'; ui.taunt('THE LAMP FINDS YOU', 1.6); await wait(1.2);
      veil(true); await wait(0.5); place('kael', ...DOOR, Math.PI / 2); K.face = 'set'; stealth.caught = false; veil(false); await wait(0.3);
    };
    try {
      // the relay first: east wall, the grey box with the red lamp
      for (;;) {
        trail('kael', [-1.6, 5.4, 5.2], [2.4, 0.5, -0.7], BAY);   /* (from one place on the south side he set off outside the frame, and was four seconds walking into it) */
        if (await control('kael', [9.25, 1.0], 0.6, 'Walk to the relay on the east wall. Keep out of the lamplight.') === 'caught') { await caught(); continue; }
        // hold to cut it, in the open
        turn('kael', Math.PI / 2); look('kael', [9.9, 1.6, 1.0]); pose('kael', 'reach');
        ui.sub(null, `Hold ${ui.keys('{strike}')} to cut the relay`, { hint: true, stay: true });
        let h = 0;
        while (h < 1.3 && !stealth.caught) { check(); h += (inpRef?.held('strike') || inpRef?.held('confirm') || inpRef?.held('jump') || nextHit) ? 0.05 : -0.02; h = Math.max(0, h); if (nextHit) { nextHit = false; h += 0.25; } ui.sub(null, `Hold ${ui.keys('{strike}')} to cut the relay <b>${'▮'.repeat(Math.round(h / 1.3 * 8))}${'▯'.repeat(8 - Math.round(Math.min(1.3, h) / 1.3 * 8))}</b>`, { hint: true, stay: true }); await wait(0.05); }
        pose('kael', 'stand'); look('kael', null); ui.sub(null);
        if (stealth.caught) { await caught(); continue; }
        set.relay(false); snd('relay', 1); ui.pop ? ui.pop('RELAY CUT', innerWidth * 0.5, innerHeight * 0.4, 'gold') : 0; await wait(0.5);
        break;
      }
      // then the bank, along the north wall
      for (;;) {
        trail('kael', [1.5, 5.4, 5.6], [-2.4, 0.5, -0.9], BAY);
        if (await control('kael', [-5.6, -4.85], 0.7, 'Walk to Valve Bank Seven, on the north wall.') === 'caught') { await caught(); continue; }
        break;
      }
    } finally { stealth = null; }
  }

  // ------------------------------------------------------------------ life: what people do between the lines (OURS: staging only, no words)
  // A listener turns to whoever speaks (a beat late, each at their own pace) unless the script aimed their eyes during this
  // line; friends nod now and then; with nobody speaking, eyes wander to whoever stands near; every few seconds a body
  // settles its weight. When the Authority speaks, Cinders whose face the script left alone go to worry. Kael's eyes are
  // the script's: he is the one remembering.
  const AUTH = /^(celestine|vale|warden|wl|wr|w\d|tally|auditor)/, HERO = /^kael/;
  const hash = (id) => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973; };
  const _lk = new THREE.Vector3();
  function lower(a, look) {
    if (a.an.override) return look;   // knelt over or lying down, the pose has its own way with the neck
    const e = eyesOf(a, _lk), lim = /^(celestine|vale|w[lr]$|warden)/.test(a.id) ? 0.4 : 0.8, d = Math.hypot(look.x - e.x, look.z - e.z), y = e.y - Math.max(0.35, d) * lim;
    return look.y < y ? (a.eye2 ||= new THREE.Vector3()).set(look.x, y, look.z) : look;
  }
  function life(a, dt) {
    const L = a.life ||= { delay: 0.12 + hash(a.id) * 0.5, glance: null, until: 0, next: t + 1 + hash(a.id) * 4, settle: t + 5 + hash(a.id + 's') * 6, nodLine: -1, nodAt: 0 };
    const auth = AUTH.test(a.id), hero = HERO.test(a.id);
    let look = a.lookAt && a.lookAt.isVector3 ? a.lookAt : a.lookAt ? eyesOf(a.lookAt, a.eye) : null, face = a.face;
    const sp = talking && talking !== a && talking.c.root.visible ? talking : null;
    const near = sp && Math.hypot(sp.pos.x - a.pos.x, sp.pos.z - a.pos.z) < 7;
    const fresh = a.lookAt && (a.lookSetT ?? -9) >= lineT0 - 0.05;   // aimed by the script for this very line
    if (sp && near && t - lineT0 > L.delay && (!a.lookAt || (!fresh && !hero))) {
      look = eyesOf(sp, a.eye);
      // a nod, once in a while, for one of your own
      if (L.nodLine !== lineN) { L.nodLine = lineN; L.nodAt = (!auth && !AUTH.test(sp.id) && hash(a.id + lineN) < 0.35) ? t + 0.6 + hash(a.id + 'n' + lineN) * 1.2 : 0; }
      if (L.nodAt && t > L.nodAt && t < L.nodAt + 0.9) look.y -= Math.sin((t - L.nodAt) / 0.9 * Math.PI) * 0.16;
      if (AUTH.test(sp.id) && !auth && (a.face === (a.c.def.rest || 'mask') || a.face === 'mask')) face = 'worry';
    } else if (!sp && !a.lookAt && !a.walkTo) {
      // nobody speaking: the eyes wander
      if (t > L.next) {
        L.next = t + 2.5 + Math.random() * 4; L.until = t + 1.0 + Math.random() * 1.6; L.glance = null;
        const others = Object.values(actors).filter(b => b !== a && b.c.root.visible && Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z) < 4.5);
        if (others.length && Math.random() < 0.75) L.glance = others[Math.floor(Math.random() * others.length)];
        else { const f = a.facing + (Math.random() - 0.5) * 1.6; L.glance = { at: new THREE.Vector3(a.pos.x + Math.sin(f) * 4, a.pos.y + 1.2 + Math.random() * 0.8, a.pos.z + Math.cos(f) * 4) }; }
      }
      if (L.glance && t < L.until) look = L.glance.at ? L.glance.at : (L.glance.c?.root.visible ? eyesOf(L.glance, a.eye) : null);
    }
    // the settle: weight and hands, on the feet that are already planted
    if (t > L.settle) {
      L.settle = t + 6 + Math.random() * 7;
      const an = a.an, P = a.P;
      if (!a.walkTo && !an.override && !an.action && (an.guard === P.stand || an.guard === P.stand2) && P.stand2) {
        an.prev = an.pose; an.fade = 0; an.fadeDur = 1.3; an.guard = an.guard === P.stand ? P.stand2 : P.stand; an.force = true;
      }
    }
    return { look: look && lower(a, look), face };
  }

  // what the head and the hands do with a line, after the body is drawn: each in their own manner (MANNER)
  function manner(a, dt) {
    const m = MANNER[a.id] || MANNER.other, H = a.head ||= { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, env: 0, next: 0 }, on = (a.talkUntil || 0) > t && t < (a.voiceEnd || 0), b = a.c.bones;
    if (on) {
      if (t > H.next) { H.next = t + m.beat * (0.6 + Math.random() * 0.8); H.tx = (Math.random() - 0.4) * m.nod; H.ty = (Math.random() - 0.5) * m.turn; H.tz = (Math.random() - 0.5) * m.tilt; }
      if (m.hands && t > (a.handsAt ?? 1e9) && t < a.voiceEnd - 0.7) { a.handsAt = t + m.gap * (0.8 + Math.random() * 0.4); gest(a.id, m.hands[a.handsN++ % m.hands.length]); }
    } else { H.tx = H.ty = H.tz = 0; H.next = 0; }
    const v = on ? (Voice.mouth() ?? 0.4 + 0.4 * Math.sin(t * 7.3) * Math.sin(t * 2.9)) : 0, k = 1 - Math.exp(-dt * m.ease);
    H.env += (v - H.env) * (1 - Math.exp(-dt * 9)); H.x += (H.tx - H.x) * k; H.y += (H.ty - H.y) * k; H.z += (H.tz - H.z) * k;
    const nt = t - (a.nodT ?? -9), nod = nt < 0.8 ? Math.sin(nt / 0.8 * Math.PI) * (a.nodK || 0) : 0;
    b.head.rotateX(H.x + H.env * m.bob + nod); b.head.rotateY(H.y); b.head.rotateZ(H.z);
    // knelt or lying down the pose is held still: the breath goes on under it, quick and shallow for a fever
    if (a.an.override) { const s = a.face === 'sick' ? Math.sin(t * 4.2) * 0.02 : Math.sin(t * (1.5 + hash(a.id) * 0.5) + hash(a.id) * 6) * 0.014; b.chest.rotateX(-s); b.head.rotateX(s * 0.7); }
  }

  // ------------------------------------------------------------------ no clipping: spacing, the set's solid things, a dev log of anything that still goes through
  const MIN_GAP = 0.5, BODY = 0.22, CAM_GAP = 0.42;
  function pushOut(p, r, m) {
    if (!(p.x > r[0] - m && p.x < r[2] + m && p.z > r[1] - m && p.z < r[3] + m)) return false;
    const L = p.x - (r[0] - m), Rr = (r[2] + m) - p.x, N = p.z - (r[1] - m), S2 = (r[3] + m) - p.z, k = Math.min(L, Rr, N, S2);
    if (k === L) p.x = r[0] - m; else if (k === Rr) p.x = r[2] + m; else if (k === N) p.z = r[1] - m; else p.z = r[3] + m;
    return true;
  }
  let clipT = 0, curId = '';
  const clips = [], seen = new Set();
  const flag = (s) => { const k = curId + ':' + s; if (seen.has(k)) return; seen.add(k); clips.push(`${curId} ${t.toFixed(1)}s ${s}`); };
  const _b = new THREE.Vector3();
  function clipCheck() {
    if (!set || veilOn || !busy) return;
    const vis = Object.values(actors).filter(a => a.c.root.visible);
    for (let i = 0; i < vis.length; i++) {
      const a = vis[i];
      for (let j = i + 1; j < vis.length; j++) { const b = vis[j], d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z); if (d < 0.42 && Math.abs(a.pos.y - b.pos.y) < 1) flag(`${a.id}~${b.id} ${d.toFixed(2)}`); }
      if (!a.fixedY && !a.an.override?.lieFlag) for (const r of set.blocks || []) if (a.pos.x > r[0] - 0.12 && a.pos.x < r[2] + 0.12 && a.pos.z > r[1] - 0.12 && a.pos.z < r[3] + 0.12) flag(`${a.id} in block ${r.join(',')}`);
      // nothing of the body under the floor
      // (clones carry bone matrices offset from their bind, so their bones cannot be measured this way; they render true)
      if (!a.fixedY && !a.c.info?.copy) { let lo = 9; for (const o of a.c.skeleton?.bones || Object.values(a.c.bones)) { if (/jaw/i.test(o.name)) continue; o.getWorldPosition(_b); lo = Math.min(lo, _b.y - Math.min(ground(_b.x, _b.z), a.pos.y)); } if (lo < -0.04) flag(`${a.id} under floor ${lo.toFixed(2)}`); }
      if (a.halberd) for (const b of vis) { if (b === a) continue; const d = Math.hypot(a.halberd.position.x - b.pos.x, a.halberd.position.z - b.pos.z); if (d < 0.2 && b.c.root.position.y < 0.5) flag(`halberd ${a.id}~${b.id} ${d.toFixed(2)}`); }
      const dc = Math.hypot(camera.position.x - a.pos.x, camera.position.z - a.pos.z); if (dc < 0.3 && camera.position.y < a.pos.y + a.c.def.height) flag(`camera in ${a.id}`);
    }
    for (const r of set.blocks || []) if (camera.position.x > r[0] && camera.position.x < r[2] && camera.position.z > r[1] && camera.position.z < r[3] && camera.position.y < 1.2) flag('camera in block');
  }
  let veilOn = false;

  const R = {
    scene, camera, clips, actors, dev: { shot, cu, gest, act, pose, prop, useSet: (n) => useSet(n), cast: (l) => cast(l), place, get set() { return set; } },
    get busy() { return busy; },
    get where() { return where; },   // what the place sounds like
    // dev: where the walk is, for headless checks
    dbg() { return ctl?.walk ? { p: [ctl.walk.pos.x, ctl.walk.pos.z], to: [ctl.to.x, ctl.to.z] } : null; },
    // play one memory; resolves true when it ran to the end, false if it was left early
    async play(id) {
      busy = true; skipping = false; nextHit = false; pressed.clear(); ui.grade('before'); curId = id;
      const m = BEFORE_MEMORIES.find(q => q.id === id); ui.recallBar(m?.name, m?.when);
      if (m) { ui.card(m.name.toUpperCase(), m.when, 0, ui.life(m.at)); loadCard = true; }   /* while the people are built: the memory's name on the dark, not a black screen */
      let done = true;
      try { await S[id](); } catch (e) { done = false; if (!(e instanceof Skip)) console.error(e); }
      ui.sub(null); ui.recallBar(null); ui.hideCard(); loadCard = false; if (ui.choiceCb) { ui.choiceCb = null; ui.choiceEl.classList.remove('show'); }
      for (const k in sets) sets[k].reset?.();
      Audio.quiet(1); drilling = false; busy = false; skipping = false; ctl = null; marker.visible = false; talking = null;
      return done;
    },
    // let it all go: every set, body, face and shadow this engine built (phones, once a memory is over)
    dispose() {
      const texs = new Set(), add = (v) => { if (v?.isTexture) texs.add(v); };
      scene.traverse(o => {
        o.geometry?.dispose(); if (o.isLight && o.shadow?.map) { o.shadow.map.dispose(); o.shadow.map = null; }
        for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
          for (const k in m) add(m[k]); if (m.uniforms) for (const k in m.uniforms) add(m.uniforms[k]?.value); m.dispose();
        }
      });
      for (const a of [...Object.values(actors), ...Object.values(shelf)]) a.c.expr?.cache.forEach(t => { add(t.line); add(t.mask); });
      add(scene.background); texs.forEach(t => t.dispose()); envRT.dispose(); scene.environment = null;
      scene.clear();
    },
    // a tap on the screen: the next line; in the pit, the Turn
    tap() { nextHit = true; if (drilling) pressed.add('guard'); },
    skip() { if (!busy) return; skipping = true; for (const x of timers.splice(0)) x.rej(new Skip()); if (ctl?.rej) ctl.rej(new Skip()); for (const k in actors) { const a = actors[k]; a.walkTo = null; a.arrive?.(); a.arrive = null; } },
    // input from the loop: next line, a choice, the walk, the drill
    input(p, inp) {
      inpRef = inp;
      for (const k of p) pressed.add(k);
      if (p.has('confirm') || p.has('strike') || p.has('jump')) nextHit = true;
      if (ctl?.walk) {
        const m = inp.move, a = ctl.walk, len = Math.min(1, Math.hypot(m.x, m.y));
        // camera-relative: forward is away from the camera
        const f = new THREE.Vector3().subVectors(cam.a, cam.p).setY(0).normalize(), s = new THREE.Vector3(-f.z, 0, f.x);
        const v = f.multiplyScalar(-m.y).add(s.multiplyScalar(m.x)); if (v.lengthSq() > 1) v.normalize();
        a.walkVel = v.multiplyScalar(1.5 * Math.max(len, 0));
        // dev: walk there by itself (headless checks)
        if (R.auto) { const d = ctl.to.clone().sub(a.pos).setY(0); a.walkVel = d.length() > 0.05 ? d.normalize().multiplyScalar(1.5) : null; }
        if (a.pos.distanceTo(ctl.to) < ctl.r) ctl.res();
      }
      if (ui.choiceCb && Math.abs(inp.move.x) > 0.5) { if (!this.navHeld) { this.navHeld = true; ui.choiceSel(ui.choiceI < 0 ? 0 : ui.choiceI + (inp.move.x > 0 ? 1 : -1)); } } else this.navHeld = false;
      if (ui.choiceCb && (p.has('confirm') || p.has('dodge')) && ui.choiceI >= 0) ui.choicePick(ui.choiceI);
    },
    update(dt) {
      t += dt;
      for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) { const x = timers[i]; timers.splice(i, 1); x.res(); }
      if (stealth && !stealth.caught && !R.ghost && actors.tally && actors.kael?.c.root.visible) {
        const K = actors.kael, T = actors.tally, px = T.pos.x + Math.sin(T.facing) * POOL_AHEAD, pz = T.pos.z + Math.cos(T.facing) * POOL_AHEAD;
        if (Math.hypot(K.pos.x - px, K.pos.z - pz) < POOL_R - 0.15 || Math.hypot(K.pos.x - T.pos.x, K.pos.z - T.pos.z) < 1.1) { stealth.caught = true; ctl?.res?.('caught'); }
      }
      for (const f of live) f(dt); set?.update(dt); slowT += dt; if (slowT > 1 / 13) { slowT = 0; for (const L of set?.slow || []) L.shadow.needsUpdate = true; } if (marker.visible) marker.material.opacity = 0.45 + Math.sin(t * 4) * 0.25;
      for (const k in actors) {
        const a = actors[k]; if (!a.c.root.visible) continue;
        let vx = 0, vz = 0;
        if (a.walkTo) {
          const d = a.walkTo.clone().sub(a.pos).setY(0), l = d.length();
          if (l < 0.06 || t > a.walkBy) {   /* there, or as near as the crowd lets him (never held up for good) */ a.walkTo = null; a.arrive?.(); a.arrive = null; }
          else { const sp = Math.min(a.speed, l * 3 + 0.2); vx = d.x / l * sp; vz = d.z / l * sp; }
        } else if (ctl?.walk === a && a.walkVel) { vx = a.walkVel.x; vz = a.walkVel.z; }
        if (vx || vz) {
          // steer round the others: a push away from anyone close, and a sidestep so two never meet head on
          const sp = Math.hypot(vx, vz);
          for (const k2 in actors) {
            const b = actors[k2]; if (b === a || !b.c.root.visible) continue;
            const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d = Math.hypot(dx, dz);
            const nr = a.walkTo ? Math.min(1.0, Math.max(MIN_GAP, Math.hypot(a.walkTo.x - b.pos.x, a.walkTo.z - b.pos.z) * 0.9)) : 1.0;   // sent to stand close to him: he may
            if (d < nr && d > 1e-4 && (dx * vx + dz * vz) < 0.2 * d * sp) {
              const k = (nr - d) / nr * sp * 1.6; vx += dx / d * k; vz += dz / d * k;
              const side = (vx * dz - vz * dx) > 0 ? 1 : -1; vx += -dz / d * k * 0.6 * side; vz += dx / d * k * 0.6 * side;
            }
          }
          const s2 = Math.hypot(vx, vz); if (s2 > sp) { vx *= sp / s2; vz *= sp / s2; }
          const x0 = a.pos.x, z0 = a.pos.z;
          // he turns, and then he goes: nobody walks sideways into their first step
          a.turnTo = Math.atan2(vx, vz); { const k = Math.max(0.2, Math.min(1, 0.25 + Math.cos(a.turnTo - a.facing))); vx *= k; vz *= k; }
          a.pos.x += vx * dt; a.pos.z += vz * dt;
          // and never through anyone, or anything
          for (const k2 in actors) {
            const b = actors[k2]; if (b === a || !b.c.root.visible) continue;
            const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d = Math.hypot(dx, dz);
            if (d < MIN_GAP && d > 1e-4) { a.pos.x = b.pos.x + dx / d * MIN_GAP; a.pos.z = b.pos.z + dz / d * MIN_GAP; }
          }
          for (const r of set?.blocks || []) pushOut(a.pos, r, BODY);
          // blocked for good (a wall, a crowd): stop there rather than walk on the spot
          if (a.walkTo) { a.stuck = Math.hypot(a.pos.x - x0, a.pos.z - z0) < Math.min(sp, Math.hypot(vx, vz)) * dt * 0.25 ? (a.stuck || 0) + dt : 0; if (a.stuck > 1.6) { a.stuck = 0; a.walkTo = null; a.arrive?.(); a.arrive = null; } }
        }
        if (!a.fixedY) { const gy = ground(a.pos.x, a.pos.z); a.pos.y += (gy - a.pos.y) * Math.min(1, dt * 12); }
        if (a.halberd) holdHalberd(a, dt);
        if (a.lantern) holdLantern(a);
        if (a.paper?.visible) { a.c.sockets.gripL.getWorldPosition(a.paper.position); a.paper.rotation.set(Math.sin(t * 1.3 + a.pos.x) * 0.06, 0, Math.sin(t * 1.7 + a.pos.z) * 0.07); }
        a.an.walk = a.an.walk || new THREE.Vector3(); a.an.walk.set(vx, 0, vz); { const v = Math.hypot(vx, vz), u = a.an.speed || 0; a.an.speed = v >= u ? v : v < 0.02 && u < 0.06 ? 0 : u + (v - u) * Math.min(1, dt * 10); }   /* the last step is finished, not cut off */
        a.an.gait = !a.an.override && ((a.an.guard?.hips?.[1]) ?? 0) > -0.09 ? (a.halberd && !a.noHalberd ? HALBERD_WALK : WALKING) : null;   /* on their feet they walk; crouched, they step as they did */
        if (a.turnTo != null) { let d = a.turnTo - a.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); a.facing += d * Math.min(1, dt * 7); a.c.root.rotation.y = a.facing; if (Math.abs(d) < 0.01) a.turnTo = null; }
        const lf = life(a, dt);
        a.an.look = lf.look;
        a.an.update(dt); manner(a, dt);
        a.c.expr?.update(dt, lf.face, (a.talkUntil || 0) > t);
      }
      // camera: eased moves between shots, a slow drift, a shake that dies away
      if (cam.to) { cam.u = Math.min(1, cam.u + dt / cam.dur); const e = ease(cam.u); cam.p.lerpVectors(cam.from[0], cam.to[0], e); cam.a.lerpVectors(cam.from[1], cam.to[1], e); if (cam.u >= 1) cam.to = null; }
      if (cam.trail) { trailTo(actors[cam.trail.id].pos, cam.trail); const k = _tp.distanceTo(cam.p) > 5 ? 1 : 1 - Math.exp(-dt * 3.2); cam.p.lerp(_tp, k); cam.a.lerp(_ta, k); }
      camera.position.copy(cam.p); camera.position.x += Math.sin(t * 0.23) * cam.drift; camera.position.y += Math.sin(t * 0.31) * cam.drift * 0.4;
      shake = Math.max(0, shake - dt * 1.6);
      if (shake > 0) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shake * 0.06, (Math.random() - 0.5) * shake * 0.06, 0));
      // the camera never inside anyone
      for (const k in actors) {
        const a = actors[k]; if (!a.c.root.visible || a.c.root.position.y > 0.5) continue;
        const dx = camera.position.x - a.pos.x, dz = camera.position.z - a.pos.z, d = Math.hypot(dx, dz);
        if (d < CAM_GAP && camera.position.y < a.pos.y + a.c.def.height + 0.1 && d > 1e-4) { camera.position.x = a.pos.x + dx / d * CAM_GAP; camera.position.z = a.pos.z + dz / d * CAM_GAP; }
      }
      { const f = baseFov * (cam.lens || 1); if (Math.abs(camera.fov - f) > 0.01) { camera.fov += (f - camera.fov) * (cam.to ? Math.min(1, dt * 6) : 1); camera.updateProjectionMatrix(); } }
      camera.lookAt(cam.a);
      { const dx = cam.p.x - cam.a.x, dy = cam.p.y - cam.a.y, dz = cam.p.z - cam.a.z, d = Math.hypot(dx, dy, dz) || 1, r = Math.min(1.15, d * 0.8) / d; glim.position.set(cam.a.x + dx * r + dz / d * 0.45, cam.a.y + dy * r + 0.42, cam.a.z + dz * r - dx / d * 0.45); glim.intensity = glimK * Math.max(0, Math.min(1, (3.6 - d * (cam.lens || 1) * 1.4) / 1.6)) * Math.min(1, Math.max(0.36, d / 0.95));   /* a hand held up to the lens is not bleached by it */
        const h = Math.hypot(dx, dz) || 1; rim.position.set(cam.a.x - dx / h * 0.72 - dz / h * 0.5, cam.a.y + 0.5, cam.a.z - dz / h * 0.72 + dx / h * 0.5); rim.intensity = glim.intensity / (glimK || 1) * rimK;
        // lit from behind (the lift at Celestine's back): the lens light makes up for it, so a face is never the darkest thing in its own shot
        const kx = key.position.x - key.target.position.x, kz = key.position.z - key.target.position.z, back = Math.max(0, -(dx * kx + dz * kz) / (h * (Math.hypot(kx, kz) || 1))); glim.intensity *= 1 + 2.2 * back * Math.min(1, key.intensity / 2.6); }
      if (opts.clipCheck !== false) { clipT -= dt; if (clipT <= 0) { clipT = 0.2; clipCheck(); } }
    },
    resize() { camera.aspect = innerWidth / innerHeight; baseFov = innerWidth / innerHeight < 1 ? 52 : 36; camera.fov = baseFov * (cam.lens || 1); camera.updateProjectionMatrix(); },
  };
  R.resize();
  return R;
}
