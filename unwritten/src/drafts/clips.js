// The Drafts' key drawings: what a stroke, a stagger, a fall look like, as a run of poses on a clock (motion.js draws
// the curve through them). Times are seconds on the clip's own clock; each kind maps its own timings on to it
// (`wind` the moment a stroke is let go, `told` the moment it is decided), so a slow figure and a quick one share them.
//
// A key names only what changes from the key before it. Joints: [x, y, z] in radians, in their own space:
//   trunk   x bows forward, y turns to its left, z leans to its right      arms, legs   x swings back, z out to its left
//   P       the hips, off where they rest (x its left, y up, z forward)     FL, FR       a foot, off where it stands (y: held up)
//   GR, GL  (a ruled line) where that wrist is held against the ground: across from its middle, up, ahead of the line it
//           rules; gR, gL how firmly (0..1). While it is held, wrR's and wrL's x is the pitch of the hand in the world.
//   on      1 its feet are on the ground, 0 it is off them                   HR, HL       (Hatcher) that arm is off the ground
// `lag`: how late each part comes after the hips. `gaze`: how far its eye stays on him.

const NAMES = ['pelvis', 'spine', 'chest', 'neck', 'head', 'shR', 'elR', 'wrR', 'shL', 'elL', 'wrL', 'hipL', 'knL', 'ankL', 'hipR', 'knR', 'ankR'];
export const EXTRA = 20;                            // P(3) FL(3) FR(3) on HR HL GR(3) GL(3) gR gL
const AT = { P: 0, FL: 3, FR: 6, on: 9, HR: 10, HL: 11, GR: 12, GL: 15, gR: 18, gL: 19 }, ONE = ['on', 'HR', 'HL', 'gR', 'gL'];
const LAG = { pelvis: 0, P: 0, FL: 0, FR: 0, on: 0, spine: 0.015, chest: 0.03, neck: 0.05, head: 0.06, shR: 0.035, elR: 0.055, wrR: 0.08, shL: 0.05, elL: 0.08, wrL: 0.1 };

/** Numbers and tangents, once per clip: [key][channel], monotone (Fritsch-Carlson), flat at both ends. */
export function COMPILED(C) {
  if (C._c) return C._c;
  const ch = [], lag = [], k = C.lag ?? 1, seen = [];
  for (const [, p] of C.keys) for (const n in p) if (!seen.includes(n)) seen.push(n);
  for (const n of seen) { const j = NAMES.indexOf(n), b = j >= 0 ? j * 3 : NAMES.length * 3 + AT[n], w = ONE.includes(n) ? 1 : 3; for (let i = 0; i < w; i++) { ch.push(b + i); lag.push((LAG[n] || 0) * k); } }
  const cur = {}; for (const n of seen) cur[n] = n === 'on' ? [1] : ONE.includes(n) ? [0] : [0, 0, 0];
  const keys = C.keys.map(([, p]) => { for (const n in p) cur[n] = [].concat(p[n]); return Float32Array.from(seen.flatMap((n) => cur[n])); });
  const t = C.keys.map((q) => q[0]), n = keys.length, m = keys.map((q) => new Float32Array(q.length));
  for (let c = 0; c < ch.length; c++) for (let i = 1; i < n - 1; i++) {
    const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], d0 = (keys[i][c] - keys[i - 1][c]) / h0, d1 = (keys[i + 1][c] - keys[i][c]) / h1;
    m[i][c] = d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
  }
  // clips are bucketed by lag so that the curve is found once for each
  const order = ch.map((_, i) => i).sort((a, b) => lag[a] - lag[b]), pick = (A) => Float32Array.from(order, (i) => A[i]);
  return (C._c = { keys: keys.map(pick), m: m.map(pick), t, ch: order.map((i) => ch[i]), lag: order.map((i) => lag[i]), end: t[n - 1] });
}

export const CLIPS = [null];
const clip = (o) => CLIPS.push(o) - 1;

// ---------------------------------------------------------------- the Scrawl
/** The swipe: sinks, rears up on its back foot with the worked arm cocked behind its head and the dead one laid out at
 *  him, holds; then the hips go, the trunk, the arm last, down and across, and the whole of it follows the hand over. */
export const SWIPE = clip({ step: 'R', told: 0.4, wind: 0.62, hit: 0.96, end: 1.71, keys: [
  [0.00, { P: [0, -0.06, 0], pelvis: [0, 0, 0], spine: [0.2, 0, 0], chest: [0.16, 0, 0], neck: [0.34, 0, 0], head: [-0.2, 0, 0], shR: [0.0, 0, -0.14], elR: [-0.5, 0, 0], wrR: [-0.2, 0, 0], shL: [0.1, 0, 0.12], elL: [-0.25, 0, 0], FL: [0, 0, 0.05], FR: [0, 0, -0.05] }],
  [0.12, { P: [0, -0.2, 0.06], pelvis: [0.08, 0.16, 0], spine: [0.42, 0, 0], chest: [0.24, 0.24, 0], shR: [-0.35, 0, 0.12], elR: [-0.9, 0, 0], shL: [0.35, 0, 0.2] }],
  [0.33, { P: [-0.03, 0.02, -0.2], pelvis: [-0.08, -0.26, 0.04], spine: [-0.16, -0.08, 0.02], chest: [-0.1, -0.3, 0], neck: [0.2, 0, 0], shR: [-2.2, 0, -0.95], elR: [-0.6, 0, 0], wrR: [0.2, 0, 0], shL: [-0.9, 0, 0.62], elL: [-0.2, 0, 0], FL: [0.02, 0, 0.16], FR: [-0.08, 0, -0.42] }],
  [0.44, { P: [-0.04, 0.0, -0.26], spine: [-0.22, -0.12, 0.01], chest: [-0.16, -0.36, -0.03], shR: [-2.28, 0, -0.95], elR: [-0.7, 0, 0], wrR: [0.35, 0, 0], shL: [-1.0, 0, 0.66] }],
  [0.60, { P: [-0.05, -0.03, -0.3], pelvis: [-0.1, -0.32, 0.04], spine: [-0.27, -0.1, 0], chest: [-0.2, -0.42, -0.05], shR: [-2.35, 0, -0.92], elR: [-0.82, 0, 0], wrR: [0.45, 0, 0], shL: [-1.05, 0, 0.7] }],
  [0.67, { P: [0, -0.1, -0.02], pelvis: [0.05, 0.1, 0], spine: [-0.05, 0, 0], chest: [0, -0.35, 0.05], shR: [-2.75, 0, -0.3], elR: [-0.9, 0, 0], wrR: [0.6, 0, 0], shL: [-0.4, 0, 0.6], elL: [-0.7, 0, 0], FR: [-0.02, 0, 0.5], FL: [0.04, 0, -0.1] }],
  [0.72, { P: [0.03, -0.2, 0.24], pelvis: [0.22, 0.42, -0.04], spine: [0.42, 0.12, -0.05], chest: [0.3, 0.55, -0.12], neck: [0.3, 0, 0], shR: [-1.6, 0, 0.3], elR: [-0.08, 0, 0], wrR: [0.1, 0, 0], shL: [0.55, 0, 0.7], elL: [-1.0, 0, 0] }],
  [0.80, { P: [0.05, -0.34, 0.32], pelvis: [0.3, 0.55, -0.06], spine: [0.72, 0.18, -0.08], chest: [0.4, 0.95, -0.2], shR: [-0.7, 0, 0.95], elR: [-0.12, 0, 0], wrR: [-0.5, 0, 0], shL: [0.85, 0, 0.75] }],
  [0.98, { P: [0.05, -0.42, 0.33], spine: [0.86, 0.2, -0.08], chest: [0.45, 1.08, -0.22], neck: [0.5, 0, 0], shR: [-0.3, 0, 1.12], elR: [-0.4, 0, 0], wrR: [-0.75, 0, 0], shL: [0.7, 0, 0.55], elL: [-0.6, 0, 0] }],
  [1.18, { P: [0.03, -0.38, 0.26], pelvis: [0.22, 0.36, 0], spine: [0.78, 0.1, -0.02], chest: [0.42, 0.62, -0.1], shR: [-0.35, 0, 0.5], elR: [-0.3, 0, 0], wrR: [-0.3, 0, 0], shL: [0.1, 0, 0.3], elL: [-0.3, 0, 0] }],
  [1.48, { P: [0, -0.16, 0.08], pelvis: [0.08, 0.1, 0], spine: [0.42, 0, 0], chest: [0.24, 0.12, 0], neck: [0.4, 0, 0], shR: [-0.1, 0, -0.05], elR: [-0.4, 0, 0], shL: [-0.05, 0, 0.12], FR: [0, 0, 0.1], FL: [0, 0, 0] }],
  [1.71, { P: [0, -0.06, 0], pelvis: [0, 0, 0], spine: [0.24, 0, 0], chest: [0.16, 0, 0], shR: [0.02, 0, -0.12], elR: [-0.45, 0, 0], wrR: [-0.2, 0, 0], FR: [0, 0, 0] }],
] });

/** The ruled line. Its clock: 0.22 the hand is on the ground and the line begins under it, 0.50 it lifts off the far end,
 *  0.62 pressed, 1.04 let go, 1.64 it begins to get up. It throws the worked arm up and out, drops on to its haunches, the
 *  dead arm planted for a straightedge, and rules across in front of it, all of it going over after the hand; comes up
 *  over both hands and down on to them; sinks back off them; and drives the line out from its back foot, laid out behind it. */
export const RULED = clip({ lay: 0.22, off: 0.5, press: 0.62, let: 1.04, up: 1.64, end: 2.74, join: 24, lag: 0.7, gaze: 0.75, keys: [
  [0.00, { P: [0, -0.02, 0], pelvis: [0, 0, 0], spine: [0.1, 0, 0], chest: [0.06, 0, 0], neck: [0.3, 0, 0], head: [-0.2, 0, 0], shR: [-0.6, 0, -0.5], elR: [-0.5, 0, 0], wrR: [-0.2, 0, 0], shL: [-0.3, 0, 0.3], elL: [-0.25, 0, 0], wrL: [0, 0, 0], FL: [0, 0, 0], FR: [0, 0, 0], GR: [-1.25, 0.6, 0.1], GL: [0.7, 0.5, -0.1], gR: 0, gL: 0 }],
  [0.08, { P: [-0.02, 0.04, -0.06], pelvis: [-0.08, -0.1, 0.05], spine: [-0.08, 0, 0.06], chest: [-0.06, -0.12, 0.08], shR: [-1.9, 0, -1.0], elR: [-0.35, 0, 0], shL: [-1.1, 0, 0.7], FL: [0.16, 0, 0.1], FR: [-0.2, 0, -0.08] }],
  [0.21, { P: [-0.24, -0.5, 0.02], pelvis: [0.5, -0.15, 0.12], spine: [0.4, 0, 0.12], chest: [0.3, -0.2, 0.05], neck: [-0.2, 0, 0], head: [-0.3, 0, 0], shR: [-1.2, 0, -0.7], wrR: [0, 0, 0], shL: [-0.9, 0, 0.3], elL: [-0.3, 0, 0], FL: [0.3, 0, 0.12], FR: [-0.3, 0, -0.12], GR: [-1.28, 0.33, 0], GL: [0.62, 0.1, -0.14], gR: 1, gL: 1 }],
  [0.28, { P: [-0.2, -0.64, 0.04], pelvis: [0.55, -0.1, 0.1], spine: [0.5, 0, 0.12], GR: [-1.12, 0.33, 0] }],
  [0.40, { P: [0.06, -0.58, 0.08], pelvis: [0.55, 0.12, 0], spine: [0.5, 0, 0], chest: [0.32, 0.1, 0], GR: [0.0, 0.33, 0] }],
  [0.50, { P: [0.3, -0.56, 0.06], pelvis: [0.5, 0.35, -0.12], spine: [0.46, 0.05, -0.1], chest: [0.28, 0.35, -0.08], GR: [1.2, 0.36, 0], GL: [0.62, 0.1, -0.14] }],
  [0.56, { P: [0.1, -0.3, 0.12], pelvis: [0.45, 0.1, 0], spine: [0.36, 0, 0], chest: [0.2, 0, 0], neck: [0, 0, 0], shR: [-1.6, 0, -0.4], GR: [0.3, 0.75, 0.0], GL: [0.6, 0.5, -0.05], gR: 0.8, gL: 0.8, wrR: [-0.6, 0, 0], wrL: [-0.6, 0, 0] }],
  [0.63, { P: [0, -0.42, 0.3], pelvis: [0.75, 0, 0], spine: [0.5, 0, 0], chest: [0.35, 0, 0], neck: [-0.35, 0, 0], head: [-0.35, 0, 0], shR: [-1.5, 0, -0.35], elR: [-0.2, 0, 0], wrR: [-1.35, 0, 0], shL: [-1.5, 0, 0.35], elL: [-0.2, 0, 0], wrL: [-1.35, 0, 0], GR: [-0.5, 0.07, 0], GL: [0.5, 0.07, 0], gR: 1, gL: 1, FL: [0.2, 0, 0.1], FR: [-0.2, 0, -0.2] }],
  [0.72, { P: [0, -0.56, 0.32], pelvis: [0.85, 0, 0], spine: [0.55, 0, 0], chest: [0.42, 0, 0] }],
  [0.82, { P: [0, -0.46, 0.24], pelvis: [0.85, 0, 0], FL: [0.16, 0, 0.15], FR: [-0.2, 0, -0.45] }],
  [0.98, { P: [0, -0.2, -0.04], pelvis: [1.12, 0, 0], spine: [0.6, 0, 0], chest: [0.42, 0, 0], neck: [-0.45, 0, 0], head: [-0.5, 0, 0] }],
  [1.04, { P: [0, -0.22, 0.0], pelvis: [1.14, 0, 0], FL: [0.16, 0, 0.6] }],
  [1.10, { P: [0, -0.46, 0.22], pelvis: [0.85, 0, 0], spine: [0.5, 0, 0], chest: [0.3, 0, 0], GR: [-0.42, 0.09, 0.52], GL: [0.42, 0.09, 0.52] }],
  [1.17, { P: [0, -0.5, 0.58], pelvis: [1.0, 0, 0], spine: [0.36, 0, 0], chest: [0.12, 0, 0], shR: [-2.4, 0, 0], shL: [-2.3, 0, 0.1], wrR: [-1.7, 0, 0], wrL: [-1.7, 0, 0], GR: [-0.32, 0.16, 1.32], GL: [0.34, 0.14, 1.26], FR: [-0.2, 0, -0.62] }],
  [1.27, { P: [0, -0.46, 0.64], pelvis: [0.96, 0, 0], spine: [0.28, 0, 0], chest: [0.02, 0, 0], wrR: [-2.0, 0, 0], wrL: [-2.0, 0, 0], GR: [-0.36, 0.46, 1.5], GL: [0.4, 0.4, 1.44] }],
  [1.42, { P: [0, -0.62, 0.56], pelvis: [1.0, 0, 0], spine: [0.46, 0, 0], chest: [0.3, 0, 0], wrR: [-1.35, 0, 0], wrL: [-1.35, 0, 0], GR: [-0.46, 0.07, 1.26], GL: [0.48, 0.07, 1.22] }],
  [1.54, { P: [0, -0.68, 0.54], spine: [0.52, 0, 0], chest: [0.4, 0, 0], neck: [-0.2, 0, 0], GR: [-0.48, 0.07, 1.1], GL: [0.5, 0.07, 1.08] }],
  [1.70, { P: [0, -0.62, 0.42], pelvis: [0.95, 0, 0], spine: [0.52, 0, 0], chest: [0.36, 0, 0], neck: [-0.2, 0, 0], shR: [-1.5, 0, -0.1], elR: [-0.3, 0, 0], GR: [-0.4, 0.07, 0.55], GL: [0.45, 0.07, 0.55] }],
  [1.92, { P: [0, -0.4, 0.3], pelvis: [0.95, 0, 0], spine: [0.62, 0, 0], chest: [0.4, 0, 0], shR: [-1.2, 0, -0.1], elR: [-0.35, 0, 0], wrR: [-0.5, 0, 0], gR: 0, FR: [-0.1, 0, -0.1], FL: [0.05, 0, 0.35] }],
  [2.10, { P: [0, -0.24, 0.2], pelvis: [0.7, 0, 0], spine: [0.7, 0, 0], shR: [-0.95, 0, -0.1], shL: [-1.2, 0, 0.15], elL: [-0.2, 0, 0], wrL: [-0.3, 0, 0], GL: [0.4, 0.2, 0.2], gL: 0 }],
  [2.40, { P: [0, -0.1, 0.06], pelvis: [0.2, 0, 0], spine: [0.5, 0, 0], chest: [0.32, 0, 0], neck: [0.2, 0, 0], head: [-0.25, 0, 0], shR: [-0.35, 0, -0.1], elR: [-0.4, 0, 0], shL: [-0.4, 0, 0.12], elL: [-0.3, 0, 0], FL: [0, 0, 0.06], FR: [0, 0, 0] }],
  [2.74, { P: [0, -0.06, 0], pelvis: [0, 0, 0], spine: [0.24, 0, 0], chest: [0.16, 0, 0], neck: [0.36, 0, 0], head: [-0.2, 0, 0], shR: [0.02, 0, -0.12], elR: [-0.45, 0, 0], wrR: [-0.2, 0, 0], shL: [-0.05, 0, 0.12], elL: [-0.3, 0, 0], wrL: [0, 0, 0], FL: [0, 0, 0] }],
] });

/** The same, for a figure twice his height (corrected.js): it leans on the line and shoves it, and does not go after it. All
 *  of it stays behind where its hands were, or it would be lying over him before the line had left it. */
const REACHED = 0.4;
export const RULED_BIG = clip({ ...CLIPS[RULED], keys: CLIPS[RULED].keys.map(([t, p]) => {
  if (t < CLIPS[RULED].let) return [t, p]; const q = { ...p }; for (const n of ['GR', 'GL']) if (q[n]) q[n] = [q[n][0], q[n][1], q[n][2] * REACHED];
  if (q.P && q.P[2] > 0) q.P = [q.P[0], q.P[1] + 0.12, q.P[2] * REACHED]; if (q.pelvis && t < 2) q.pelvis = [q.pelvis[0] * 0.82, 0, 0]; return [t, q];
}) });

/** The long arm: down on its back leg, the worked elbow drawn high behind it and the other hand laid along the line;
 *  then all of it goes out behind the hand. */
export const REACH = clip({ step: 'L', told: 0.6, wind: 0.78, hit: 0.94, end: 2.26, keys: [
  [0.00, { P: [0, -0.06, 0], pelvis: [0, 0, 0], spine: [0.2, 0, 0], chest: [0.16, 0, 0], neck: [0.34, 0, 0], head: [-0.1, 0, 0], shR: [0.0, 0, -0.14], elR: [-0.5, 0, 0], wrR: [-0.2, 0, 0], shL: [0.1, 0, 0.12], elL: [-0.25, 0, 0], FL: [0, 0, 0.05], FR: [0, 0, -0.05] }],
  [0.16, { P: [0, -0.16, 0.1], pelvis: [0.06, 0.2, 0], spine: [0.4, 0, 0], chest: [0.2, 0.2, 0], shR: [-0.9, 0, 0.1], elR: [-0.5, 0, 0], shL: [0.3, 0, 0.2] }],
  [0.46, { P: [-0.04, -0.3, -0.3], pelvis: [0.02, -0.6, 0], spine: [0.1, -0.1, 0], chest: [0.02, -0.75, 0.08], neck: [0.2, 0, 0], shR: [0.95, 0, -0.55], elR: [-2.05, 0, 0], wrR: [-0.5, 0, 0], shL: [-1.45, 0, 0.62], elL: [-0.05, 0, 0], FL: [0.02, 0, 0.3], FR: [-0.1, 0, -0.5] }],
  [0.76, { P: [-0.05, -0.36, -0.38], chest: [-0.02, -0.92, 0.1], shR: [1.15, 0, -0.5], elR: [-2.2, 0, 0], shL: [-1.5, 0, 0.7] }],
  [0.85, { P: [0.02, -0.34, 0.3], pelvis: [0.18, 0.35, 0], spine: [0.34, 0.1, 0], chest: [0.12, 0.55, 0], shR: [-1.5, 0, 0.1], elR: [0, 0, 0], wrR: [0, 0, 0], shL: [0.7, 0, 0.5], elL: [-0.4, 0, 0], FR: [-0.06, 0, -0.62], FL: [0.02, 0, 0.5] }],
  [1.10, { P: [0.02, -0.38, 0.36], spine: [0.4, 0.1, 0], chest: [0.14, 0.6, 0] }],
  [1.36, { P: [0, -0.3, 0.12], pelvis: [0.1, 0.1, 0], spine: [0.5, 0, 0], chest: [0.3, 0.1, 0], shR: [-0.8, 0, 0.1], elR: [-0.5, 0, 0], shL: [0.2, 0, 0.2] }],
  [1.80, { P: [0, -0.16, 0.02], pelvis: [0.04, 0, 0], spine: [0.46, 0, 0], chest: [0.26, 0, 0], shR: [0.05, 0, -0.1], elR: [-0.35, 0, 0], shL: [0.05, 0, 0.12], FR: [0, 0, 0], FL: [0, 0, 0] }],
  [2.26, { P: [0, -0.06, 0], pelvis: [0, 0, 0], spine: [0.24, 0, 0], chest: [0.16, 0, 0], wrR: [-0.2, 0, 0] }],
] });

/** Turned: its stroke knocked back over its shoulder and it goes with it, on its heels, arms wide; then the weight
 *  of it comes down, and it stands bent over its own knees, open. (Its clock is stretched to how long it reels.) */
export const TURNED = clip({ end: 1.25, gaze: 0, join: 30, lag: 0.7, keys: [
  [0.00, { P: [0, 0, -0.05], pelvis: [-0.1, -0.3, 0], spine: [-0.1, 0, 0], chest: [0, -0.5, 0], neck: [0.1, 0, 0], head: [-0.2, 0.3, 0.2], shR: [-2.2, 0, -0.9], elR: [-0.4, 0, 0], wrR: [0.6, 0, 0], shL: [-0.6, 0, 0.8], elL: [-0.6, 0, 0], FL: [0, 0, 0.1], FR: [0, 0, -0.1] }],
  [0.10, { P: [0, 0.03, -0.26], pelvis: [-0.32, -0.6, 0.1], spine: [-0.42, -0.1, 0.12], chest: [-0.3, -0.85, 0.15], neck: [-0.1, 0, 0], head: [-0.5, 0.5, 0.35], shR: [-2.5, 0, -1.35], elR: [-0.15, 0, 0], wrR: [0.9, 0, 0], shL: [-1.1, 0, 1.25], elL: [-0.3, 0, 0], FL: [0.04, 0.34, 0.45] }],
  [0.24, { P: [0, -0.04, -0.3], spine: [-0.5, -0.1, 0.12], shR: [-1.7, 0, -1.7], shL: [-1.3, 0, 1.4], FL: [0.04, 0.2, 0.3], FR: [-0.06, 0, -0.2] }],
  [0.40, { P: [0, -0.2, -0.12], pelvis: [0, -0.35, 0], spine: [0.1, 0, -0.1], chest: [0.1, -0.35, -0.12], head: [0.1, 0.1, -0.3], shR: [-0.6, 0, -1.2], elR: [-0.5, 0, 0], wrR: [0, 0, 0], shL: [-0.5, 0, 1.0], elL: [-0.5, 0, 0], FL: [0.08, 0, 0.12], FR: [-0.12, 0, -0.32] }],
  [0.62, { P: [0.04, -0.4, 0.0], pelvis: [0.2, -0.1, -0.04], spine: [0.72, 0, 0.06], chest: [0.42, -0.1, 0.05], neck: [0.5, 0, 0], head: [0.35, 0, 0.12], shR: [-0.72, 0, -0.3], elR: [-0.2, 0, 0], shL: [-0.75, 0, 0.28], elL: [-0.35, 0, 0] }],
  [0.80, { P: [0.02, -0.34, 0.0], spine: [0.62, 0, 0], chest: [0.36, 0.05, 0], shR: [-0.6, 0, -0.2], shL: [-0.65, 0, 0.22] }],
  [0.96, { P: [0, -0.38, 0.0], spine: [0.7, 0, 0], chest: [0.42, 0, 0], head: [0.2, 0, 0] }],
  [1.25, { P: [0, -0.1, 0], pelvis: [0, 0, 0], spine: [0.26, 0, 0], chest: [0.16, 0, 0], neck: [0.38, 0, 0], head: [-0.4, 0, 0], shR: [-0.05, 0, -0.16], elR: [-0.45, 0, 0], wrR: [-0.15, 0, 0], shL: [0.05, 0, 0.14], elL: [-0.25, 0, 0], FL: [0, 0, 0], FR: [0, 0, 0] }],
] });

/** Struck hard: folded round the blow, off both feet, and down on one knee with a hand to the ground. */
export const BROKEN = clip({ end: 1.0, gaze: 0, join: 34, lag: 0.8, keys: [
  [0.00, { P: [0, -0.02, -0.16], pelvis: [0.1, 0, 0], spine: [0.5, 0, 0], chest: [0.34, 0, 0], neck: [0.5, 0, 0], head: [0.3, 0, 0], shR: [-1.2, 0, -0.35], elR: [-0.2, 0, 0], wrR: [0.4, 0, 0], shL: [-1.2, 0, 0.4], elL: [-0.2, 0, 0], FL: [0.02, 0.06, 0.2], FR: [-0.02, 0, 0.1] }],
  [0.09, { P: [0, 0.05, -0.3], pelvis: [-0.12, 0, 0], spine: [0.4, 0, 0.1], chest: [0.3, 0, 0.05], shR: [-1.7, 0, -0.5], shL: [-1.75, 0, 0.55], FL: [0.04, 0.3, 0.42], FR: [-0.04, 0.24, 0.26] }],
  [0.20, { P: [0, 0.0, -0.24], pelvis: [-0.3, 0, 0.08], spine: [-0.15, 0, 0.12], chest: [-0.05, 0, 0.1], neck: [0, 0, 0], head: [-0.45, 0, 0.2], shR: [-2.1, 0, -0.9], elR: [-0.5, 0, 0], shL: [-1.9, 0, 1.0], elL: [-0.5, 0, 0], FL: [0.06, 0.24, 0.4], FR: [-0.06, 0.05, -0.3] }],
  [0.34, { P: [-0.02, -0.62, -0.05], pelvis: [0.28, 0, 0], spine: [0.62, 0, -0.06], chest: [0.36, 0.15, 0], neck: [0.5, 0, 0], head: [0.5, 0, 0], shR: [-1.15, 0, -0.1], elR: [-0.3, 0, 0], wrR: [-0.3, 0, 0], shL: [-0.7, 0, 0.7], elL: [-0.9, 0, 0], FL: [0.05, 0, 0.42], FR: [-0.04, 0, -0.42] }],
  [0.44, { P: [-0.02, -0.72, -0.02], pelvis: [0.36, 0, 0], spine: [0.8, 0, -0.06], chest: [0.44, 0.2, 0], shR: [-1.45, 0, -0.05], elR: [-0.05, 0, 0], wrR: [-0.4, 0, 0], shL: [-0.35, 0, 0.35], elL: [-1.1, 0, 0] }],
  [0.60, { P: [-0.02, -0.66, -0.02], spine: [0.7, 0, -0.04], chest: [0.4, 0.15, 0], head: [0.3, 0, 0] }],
  [0.72, { P: [-0.02, -0.7, 0.0], spine: [0.78, 0, -0.04], chest: [0.42, 0.15, 0], head: [0.0, 0, 0] }],
  [1.00, { P: [0, -0.16, 0.02], pelvis: [0.06, 0, 0], spine: [0.34, 0, 0], chest: [0.2, 0, 0], neck: [0.4, 0, 0], head: [-0.4, 0, 0], shR: [-0.2, 0, -0.14], elR: [-0.45, 0, 0], wrR: [-0.2, 0, 0], shL: [0.0, 0, 0.16], elL: [-0.3, 0, 0], FL: [0, 0, 0.05], FR: [0, 0, -0.08] }],
] });

/** Undone. It folds round the last blow and goes off its feet the way it was struck; and as the ink runs through it the
 *  fall slows, and hangs, laid out on the air: for that moment the drawing is finished, and it is this one. */
export const FELLED = clip({ end: 0.8, gaze: 0, join: 34, lag: 0.8, keys: [
  [0.00, { P: [0, 0, -0.2], pelvis: [0.05, 0, 0], spine: [0.5, 0, 0], chest: [0.36, 0, 0], neck: [0.5, 0, 0], head: [0.35, 0, 0], shR: [-1.25, 0, -0.3], elR: [-0.15, 0, 0], wrR: [0.3, 0, 0], shL: [-1.2, 0, 0.35], elL: [-0.2, 0, 0], hipL: [-0.6, 0, 0.06], knL: [0.35, 0, 0], ankL: [0.4, 0, 0], hipR: [-0.35, 0, -0.06], knR: [0.4, 0, 0], ankR: [0.4, 0, 0], on: 0.6 }],
  [0.14, { P: [0, 0.12, -0.5], pelvis: [-0.45, 0.1, 0.06], spine: [0.2, 0, 0.08], chest: [0.15, 0, 0.05], neck: [0.1, 0, 0], head: [-0.2, 0, 0.1], shR: [-1.9, 0, -0.45], shL: [-1.8, 0, 0.55], hipL: [-0.9, 0, 0.12], knL: [0.6, 0, 0], hipR: [-0.45, 0, -0.1], knR: [0.8, 0, 0], on: 0 }],
  [0.36, { P: [0, 0.1, -0.78], pelvis: [-0.95, 0.18, 0.1], spine: [-0.28, 0.05, 0.1], chest: [-0.26, 0.1, 0.08], neck: [-0.35, 0, 0], head: [-0.6, 0.1, 0.2], shR: [-2.5, 0, -0.75], elR: [-0.3, 0, 0], wrR: [0.5, 0, 0], shL: [-2.2, 0, 0.95], elL: [-0.35, 0, 0], hipL: [-0.55, 0, 0.16], knL: [0.45, 0, 0], ankL: [0.7, 0, 0], hipR: [0.05, 0, -0.14], knR: [0.95, 0, 0], ankR: [0.7, 0, 0] }],
  [0.80, { P: [0, 0.0, -0.9], pelvis: [-1.12, 0.22, 0.12], spine: [-0.38, 0.05, 0.12], chest: [-0.34, 0.12, 0.08], neck: [-0.45, 0, 0], head: [-0.7, 0.1, 0.25], shR: [-2.75, 0, -0.85], shL: [-2.4, 0, 1.1], hipL: [-0.4, 0, 0.18], hipR: [0.2, 0, -0.16], knR: [1.05, 0, 0] }],
] });
/** The same, struck from behind: thrown on to its face, arms out before it. */
export const FELLED_ON = clip({ end: 0.8, gaze: 0, join: 34, lag: 0.8, keys: [
  [0.00, { P: [0, 0, 0.2], pelvis: [-0.05, 0, 0], spine: [-0.35, 0, 0], chest: [-0.3, 0, 0], neck: [-0.2, 0, 0], head: [-0.7, 0, 0], shR: [0.4, 0, -0.4], elR: [-0.5, 0, 0], wrR: [0.3, 0, 0], shL: [0.4, 0, 0.45], elL: [-0.4, 0, 0], hipL: [0.35, 0, 0.06], knL: [0.5, 0, 0], ankL: [0.5, 0, 0], hipR: [0.1, 0, -0.06], knR: [0.4, 0, 0], ankR: [0.5, 0, 0], on: 0.6 }],
  [0.14, { P: [0, 0.1, 0.5], pelvis: [0.4, 0, 0.05], spine: [-0.2, 0, 0], shR: [-0.6, 0, -0.6], shL: [-0.7, 0, 0.6], hipL: [0.5, 0, 0.1], hipR: [0.2, 0, -0.1], on: 0 }],
  [0.36, { P: [0, 0.05, 0.8], pelvis: [0.92, 0.1, 0.08], spine: [-0.12, 0, 0.05], chest: [-0.15, 0, 0.05], head: [-0.4, 0, 0.1], shR: [-2.1, 0, -0.5], elR: [-0.25, 0, 0], shL: [-1.9, 0, 0.6], hipL: [0.35, 0, 0.14], knL: [0.7, 0, 0], hipR: [0.0, 0, -0.1], knR: [0.25, 0, 0] }],
  [0.80, { P: [0, -0.05, 0.92], pelvis: [1.12, 0.12, 0.1], shR: [-2.4, 0, -0.5], shL: [-2.2, 0, 0.65], hipL: [0.45, 0, 0.14] }],
] });

// ---------------------------------------------------------------- the Gesture
/** One line thrown: down almost to the ground with the hand trailed out behind it, and up through him off its toes. */
export const LASH = clip({ step: 'R', told: 0.4, wind: 0.62, hit: 0.96, end: 1.71, lag: 1.25, keys: [
  [0.00, { P: [0, -0.1, 0], pelvis: [0, 0, 0], spine: [0.3, 0, 0], chest: [0.16, 0, 0], neck: [0.3, 0, 0], head: [-0.2, 0, 0], shR: [0.1, 0, -0.2], elR: [-0.5, 0, 0], wrR: [-0.2, 0, 0], shL: [-0.2, 0, 0.3], elL: [-0.5, 0, 0], FL: [0, 0, 0.05], FR: [0, 0, -0.05] }],
  [0.10, { P: [0, 0.03, 0], spine: [0.05, 0, 0], chest: [0, 0.15, 0], shR: [-0.6, 0, -0.1], elR: [-0.9, 0, 0] }],
  [0.32, { P: [-0.03, -0.44, -0.16], pelvis: [0.22, -0.7, 0], spine: [0.62, -0.2, 0.05], chest: [0.3, -0.75, 0.15], neck: [0.1, 0, 0], shR: [1.35, 0, -0.75], elR: [-0.12, 0, 0], wrR: [-0.6, 0, 0], shL: [-1.3, 0, 0.35], elL: [-0.3, 0, 0], FL: [0.02, 0, 0.42], FR: [-0.06, 0, -0.42] }],
  [0.46, { P: [-0.04, -0.52, -0.22], chest: [0.32, -0.92, 0.18], shR: [1.6, 0, -0.65], wrR: [-0.9, 0, 0], shL: [-1.4, 0, 0.3] }],
  [0.60, { P: [-0.04, -0.55, -0.24], chest: [0.34, -1.0, 0.18], shR: [1.7, 0, -0.6] }],
  [0.67, { P: [0, -0.36, 0.06], pelvis: [0.1, 0.05, 0], spine: [0.42, 0, 0], chest: [0.15, -0.3, 0.05], shR: [0.7, 0, -0.35], elR: [-0.1, 0, 0], shL: [-0.5, 0, 0.7], FR: [-0.02, 0, 0.5], FL: [0.02, 0, -0.05] }],
  [0.73, { P: [0.02, -0.06, 0.3], pelvis: [-0.05, 0.6, 0], spine: [0.0, 0.12, 0], chest: [-0.1, 0.55, -0.1], neck: [0, 0, 0], shR: [-1.5, 0, 0.25], elR: [-0.05, 0, 0], wrR: [0.2, 0, 0], shL: [0.6, 0, 0.8], elL: [-0.6, 0, 0] }],
  [0.83, { P: [0.03, 0.1, 0.36], pelvis: [-0.22, 0.95, -0.05], spine: [-0.32, 0.2, -0.08], chest: [-0.3, 0.95, -0.16], shR: [-2.75, 0, 0.35], elR: [-0.15, 0, 0], wrR: [0.5, 0, 0], shL: [0.9, 0, 0.8] }],
  [0.98, { P: [0.03, 0.03, 0.28], chest: [-0.32, 1.05, -0.18], shR: [-3.0, 0, 0.5], elR: [-0.6, 0, 0] }],
  [1.22, { P: [0, -0.24, -0.06], pelvis: [0.1, 0.3, 0], spine: [0.42, 0, 0], chest: [0.2, 0.2, 0], neck: [0.3, 0, 0], shR: [-0.7, 0, -0.3], elR: [-0.9, 0, 0], wrR: [0, 0, 0], shL: [-0.2, 0, 0.5], elL: [-0.7, 0, 0], FR: [0, 0, -0.05], FL: [0, 0, 0.05] }],
  [1.71, { P: [0, -0.1, 0], pelvis: [0, 0, 0], spine: [0.3, 0, 0], chest: [0.16, 0, 0], shR: [0.0, 0, -0.2], elR: [-0.5, 0, 0], wrR: [-0.2, 0, 0], shL: [-0.1, 0, 0.3] }],
] });

// ---------------------------------------------------------------- the Sitter
/** The stamp: up on one leg, arms wide, all of it drawn up tall over the knee; then all of it down on one foot. */
export const STAMP = clip({ wind: 0.95, end: 1.5, lag: 0.8, keys: [
  [0.00, { P: [0, -0.06, 0], pelvis: [0, 0, 0], spine: [0.24, 0, 0], chest: [0.16, 0, 0], neck: [0.3, 0, 0], head: [0, 0, 0], shR: [0.0, 0, -0.14], elR: [-0.4, 0, 0], wrR: [-0.2, 0, 0], shL: [0.1, 0, 0.12], elL: [-0.25, 0, 0], FL: [0, 0, 0], FR: [0, 0, -0.1] }],
  [0.20, { P: [0.02, -0.26, 0.02], spine: [0.5, 0, 0], chest: [0.3, 0, 0], shR: [0.35, 0, -0.3], shL: [0.35, 0, 0.3], FR: [0, 0, -0.14] }],
  [0.62, { P: [0.09, 0.02, -0.1], pelvis: [-0.14, 0, -0.08], spine: [-0.18, 0, -0.06], chest: [-0.1, 0, -0.04], shR: [-1.5, 0, -1.05], elR: [-0.75, 0, 0], wrR: [0.4, 0, 0], shL: [-1.35, 0, 1.1], elL: [-0.6, 0, 0], FL: [-0.05, 0, 0], FR: [0.02, 0.72, 0.42] }],
  [0.95, { P: [0.1, 0.05, -0.14], pelvis: [-0.18, 0, -0.1], spine: [-0.26, 0, -0.08], shR: [-1.85, 0, -1.0], shL: [-1.7, 0, 1.1], FR: [0.02, 0.84, 0.4] }],
  [1.04, { P: [-0.02, -0.42, 0.18], pelvis: [0.25, 0, 0.04], spine: [0.55, 0, 0.04], chest: [0.35, 0, 0], shR: [-0.6, 0, -0.7], elR: [-0.2, 0, 0], shL: [-0.5, 0, 0.75], elL: [-0.2, 0, 0], FR: [-0.02, 0, 0.42] }],
  [1.18, { P: [-0.02, -0.56, 0.2], spine: [0.78, 0, 0.04], chest: [0.45, 0, 0], neck: [0.5, 0, 0], shR: [0.2, 0, -0.55], shL: [0.25, 0, 0.6] }],
  [1.50, { P: [-0.02, -0.5, 0.14], spine: [0.7, 0, 0.02], shR: [-0.7, 0, -0.1], elR: [-0.15, 0, 0], shL: [-0.5, 0, 0.3], elL: [-0.8, 0, 0], FR: [-0.02, 0, 0.36], FL: [0, 0, -0.35] }],
] });

// ---------------------------------------------------------------- the Hatcher
/** The throw: rocked back on its stubs, the far hand to the ground, the near one gone over the hump for a bundle; it
 *  tears it loose, and slings it flat round its own side with the whole barrel of its back behind it. */
export const THROW = clip({ told: 0.28, wind: 0.6, end: 1.0, gaze: 0.8, keys: [
  [0.00, { P: [0, 0, 0], pelvis: [0, 0, 0], spine: [1.12, 0, 0], chest: [0.18, 0, 0], neck: [-1.0, 0, 0], head: [-0.2, 0, 0], shR: [-1.7, 0, -0.3], elR: [-0.3, 0, 0], wrR: [0.4, 0, 0], shL: [-1.7, 0, 0.3], elL: [-0.3, 0, 0], HR: 0, HL: 0 }],
  [0.10, { P: [0, -0.1, 0.06], spine: [1.28, 0, 0], chest: [0.3, 0.2, 0], shR: [-1.2, 0, 0.1], elR: [-0.9, 0, 0], HR: 1 }],
  [0.28, { P: [0.02, 0.02, -0.16], pelvis: [-0.1, -0.2, 0], spine: [0.62, -0.1, 0.06], chest: [0.1, -0.55, 0.14], neck: [-0.7, 0, 0], shR: [-3.2, 0, -0.35], elR: [-1.95, 0, 0], wrR: [-0.5, 0, 0], HL: 0.4 }],
  [0.42, { P: [0.03, 0.05, -0.24], pelvis: [-0.14, -0.4, 0], spine: [0.42, -0.15, 0.08], chest: [0.02, -0.85, 0.18], shR: [-2.5, 0, -1.25], elR: [-1.1, 0, 0], wrR: [0.6, 0, 0], shL: [-1.3, 0, 0.7], HL: 1 }],
  [0.54, { P: [0.03, 0.03, -0.26], chest: [0.02, -0.95, 0.18], shR: [-2.1, 0, -1.45], elR: [-0.9, 0, 0], wrR: [0.8, 0, 0], shL: [-1.5, 0, 0.8] }],
  [0.61, { P: [0, -0.04, 0.1], pelvis: [0.1, 0.35, 0], spine: [0.75, 0.1, 0], chest: [0.2, 0.4, -0.05], shR: [-1.55, 0, -0.35], elR: [-0.1, 0, 0], wrR: [-0.1, 0, 0], shL: [-0.8, 0, 0.9], elL: [-0.6, 0, 0] }],
  [0.70, { P: [0, -0.1, 0.2], pelvis: [0.15, 0.5, 0], spine: [1.02, 0.15, -0.05], chest: [0.3, 0.85, -0.12], shR: [-1.15, 0, 0.75], elR: [-0.15, 0, 0], wrR: [-0.5, 0, 0], HL: 0.6 }],
  [0.82, { P: [0, -0.14, 0.18], spine: [1.15, 0.12, -0.05], chest: [0.34, 0.8, -0.1], shR: [-1.0, 0, 0.7], elR: [-0.5, 0, 0], HL: 0 }],
  [1.00, { P: [0, -0.04, 0.05], pelvis: [0, 0.1, 0], spine: [1.16, 0, 0], chest: [0.2, 0.15, 0], neck: [-1.0, 0, 0], shR: [-1.6, 0, -0.2], elR: [-0.4, 0, 0], wrR: [0.4, 0, 0], shL: [-1.7, 0, 0.3], elL: [-0.3, 0, 0], HR: 0 }],
] });

/** Struck: up off its knuckles, over on its haunches, arms beating at the air; then the weight of its back brings it down. */
export const ROCKED = clip({ end: 0.5, gaze: 0.3, join: 34, lag: 0.7, keys: [
  [0.00, { P: [0, 0.02, -0.12], pelvis: [-0.1, 0, 0], spine: [0.75, 0, 0], chest: [0.0, 0, 0], neck: [-0.7, 0, 0], head: [-0.5, 0, 0], shR: [-1.9, 0, -0.6], elR: [-0.5, 0, 0], wrR: [0.4, 0, 0], shL: [-1.8, 0, 0.65], elL: [-0.5, 0, 0], HR: 1, HL: 1 }],
  [0.12, { P: [0, -0.02, -0.26], pelvis: [-0.25, 0, 0.05], spine: [0.42, 0, 0.06], chest: [-0.12, 0, 0.05], shR: [-2.3, 0, -0.95], elR: [-0.4, 0, 0], shL: [-2.15, 0, 1.0], elL: [-0.4, 0, 0] }],
  [0.28, { P: [0, -0.08, -0.12], pelvis: [0, 0, 0], spine: [0.95, 0, 0], chest: [0.15, 0, 0], shR: [-1.75, 0, -0.5], elR: [-0.4, 0, 0], shL: [-1.7, 0, 0.5], HR: 0.3, HL: 0.3 }],
  [0.36, { P: [0, -0.16, -0.04], spine: [1.22, 0, 0], chest: [0.28, 0, 0], neck: [-1.0, 0, 0], head: [0, 0, 0], HR: 0, HL: 0 }],
  [0.50, { P: [0, -0.02, 0], spine: [1.12, 0, 0], chest: [0.18, 0, 0], head: [-0.25, 0, 0], shR: [-1.7, 0, -0.3], elR: [-0.2, 0, 0], shL: [-1.7, 0, 0.3], elL: [-0.2, 0, 0] }],
] });

/** Struck hard: bowled over backward on to the hump of its back, kicking, and rolled up on to its knuckles again. */
export const BOWLED = clip({ end: 1.0, gaze: 0, join: 34, lag: 0.7, keys: [
  [0.00, { P: [0, 0.05, -0.16], pelvis: [-0.25, 0, 0], spine: [0.6, 0, 0], chest: [0.1, 0, 0], neck: [-0.4, 0, 0], head: [-0.2, 0, 0], shR: [-1.9, 0, -0.6], elR: [-0.4, 0, 0], wrR: [0.4, 0, 0], shL: [-1.9, 0, 0.6], elL: [-0.4, 0, 0], hipL: [-0.9, 0, 0.15], knL: [0.6, 0, 0], ankL: [0, 0, 0], hipR: [-0.8, 0, -0.15], knR: [0.7, 0, 0], ankR: [0, 0, 0], HR: 1, HL: 1, on: 0.5 }],
  [0.14, { P: [0, 0.02, -0.4], pelvis: [-0.95, 0, 0.1], spine: [0.45, 0, 0.08], chest: [-0.05, 0, 0.05], shR: [-2.3, 0, -1.0], shL: [-2.1, 0, 1.1], hipL: [-1.0, 0, 0.3], hipR: [-0.7, 0, -0.3], knR: [1.0, 0, 0], on: 0 }],
  [0.30, { P: [0, -0.36, -0.52], pelvis: [-1.55, 0, 0.2], spine: [0.5, 0, 0.1], chest: [0.15, 0, 0.1], neck: [0.1, 0, 0], head: [0.3, 0, 0], shR: [-1.5, 0, -1.2], elR: [-0.9, 0, 0], shL: [-1.7, 0, 1.2], elL: [-0.8, 0, 0], hipL: [-1.3, 0, 0.35], knL: [0.9, 0, 0], hipR: [-0.9, 0, -0.35], knR: [0.5, 0, 0] }],
  [0.46, { P: [0.05, -0.3, -0.5], pelvis: [-1.4, 0, 0.35], shR: [-1.9, 0, -0.9], shL: [-1.3, 0, 1.0], hipL: [-0.8, 0, 0.35], knL: [0.5, 0, 0], hipR: [-1.4, 0, -0.3], knR: [1.0, 0, 0] }],
  [0.60, { P: [0.1, -0.24, -0.4], pelvis: [-0.95, 0.2, 0.5], spine: [0.75, 0, 0.1], neck: [-0.4, 0, 0], shR: [-1.6, 0, -0.5], elR: [-0.6, 0, 0], shL: [-1.4, 0, 0.9], elL: [-0.4, 0, 0], hipL: [-1.0, 0, 0.3], hipR: [-0.9, 0, -0.2] }],
  [0.78, { P: [0.02, -0.16, -0.12], pelvis: [-0.1, 0.1, 0.1], spine: [1.2, 0, 0], chest: [0.3, 0, 0], neck: [-0.9, 0, 0], shR: [-1.7, 0, -0.35], elR: [-0.3, 0, 0], shL: [-1.7, 0, 0.35], elL: [-0.3, 0, 0], HR: 0.2, HL: 0, on: 1 }],
  [0.88, { P: [0, -0.18, 0], pelvis: [0, 0, 0], spine: [1.28, 0, 0], HR: 0 }],
  [1.00, { P: [0, -0.03, 0], spine: [1.14, 0, 0], chest: [0.18, 0, 0], neck: [-1.05, 0, 0], head: [-0.25, 0, 0], shR: [-1.75, 0, -0.3], shL: [-1.75, 0, 0.3] }],
] });

/** Undone: lifted off its knuckles by the last blow and over on its back, slower and slower, as the ink fills it. */
export const ROLLED = clip({ end: 0.8, gaze: 0, join: 34, lag: 0.7, keys: [
  [0.00, { P: [0, 0.05, -0.16], pelvis: [-0.2, 0, 0], spine: [0.7, 0, 0], chest: [0.1, 0, 0], neck: [-0.5, 0, 0], head: [-0.3, 0, 0], shR: [-1.9, 0, -0.6], elR: [-0.4, 0, 0], wrR: [0.4, 0, 0], shL: [-1.9, 0, 0.6], elL: [-0.4, 0, 0], hipL: [-0.9, 0, 0.15], knL: [0.6, 0, 0], ankL: [0, 0, 0], hipR: [-0.7, 0, -0.15], knR: [0.7, 0, 0], ankR: [0, 0, 0], HR: 1, HL: 1, on: 0.5 }],
  [0.16, { P: [0, 0.22, -0.4], pelvis: [-0.8, 0.1, 0.1], spine: [0.4, 0, 0.1], shR: [-2.3, 0, -1.0], shL: [-2.1, 0, 1.1], hipL: [-0.8, 0, 0.3], hipR: [-0.4, 0, -0.3], on: 0 }],
  [0.40, { P: [0, 0.2, -0.62], pelvis: [-1.35, 0.2, 0.18], spine: [0.15, 0, 0.12], chest: [-0.1, 0, 0.1], neck: [-0.6, 0, 0], head: [-0.5, 0, 0.1], shR: [-2.6, 0, -1.2], shL: [-2.4, 0, 1.3], hipL: [-0.5, 0, 0.35], hipR: [-0.1, 0, -0.35] }],
  [0.80, { P: [0, 0.12, -0.72], pelvis: [-1.55, 0.22, 0.2], spine: [0.08, 0, 0.12], shR: [-2.75, 0, -1.25], shL: [-2.55, 0, 1.4], hipL: [-0.4, 0, 0.35] }],
] });
