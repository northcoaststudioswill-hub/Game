/**
 * Procedural, personality-driven locomotion.
 *
 * Walking and running are not canned clips: they are generated from gait
 * parameters derived from the citizen's persona (confidence, vigor, anxiety,
 * discipline, grace, age), body (posture, build) and condition (energy,
 * damage). A confident aristocrat, an exhausted worker and a limping elder
 * all come out of the same generator, so every citizen walks like themself.
 */
import { expand } from './pose.js';

const TAU = Math.PI * 2;
/** Smooth periodic bump centred on c (phase units), width w. */
function bump(p, c, w) {
  let d = Math.abs(p - c);
  d = Math.min(d, 1 - d);
  return Math.exp(-(d * d) / (2 * w * w));
}

const BY_ID = { ilse: 'courier', brann: 'worker', casimir: 'gentry' };
const BY_ROLE = { worker: 'worker', merchant: 'merchant', scholar: 'scholar', soldier: 'watch', elder: 'elder', youth: 'youth', aristocrat: 'gentry', outcast: 'drifter' };
/** How somebody carries themselves: chosen by trade. */
export const bearing = (dna) => BY_ID[dna.id] || BY_ROLE[dna.role] || 'courier';
/** Per bearing: added to the persona's own gait. */
const MANNER = {
  elder: { amp: -5, lean: 5, armSwing: -6, cadence: 0.94, neck: -4, footLift: 0.8 },
  youth: { amp: 2, bounce: 0.014, kSwing: 8, armSwing: 8, cadence: 1.08, twist: 2 },
  watch: { armSwing: 4, elbow: -4, lean: -3, sway: -0.6, twist: -2, width: 1 },
  gentry: { lean: -3, amp: 1, elbow: 4, sway: 0.4 },
  drifter: { amp: -3, lean: 6, armSwing: -7, shoulders: 6, neck: 5, elbow: 14, footLift: 0.85 },
  merchant: { width: 4, sway: 1.6, twist: 3, amp: -2 },
  scholar: { lean: 3, neck: 4, armSwing: -4, elbow: 10 },
  worker: { width: 3, twist: 2, armSwing: 2, elbow: 5 },
  courier: { bounce: 0.004, armSwing: 5, amp: 2, twist: 2 },
};

export function gaitParams(dna, run = 0) {
  const P = dna.persona, B = dna.body, C = dna.condition;
  const energy = C.energy;
  const tired = 1 - Math.min(1, energy * 1.25);
  const g = {
    run,
    amp: (24 + 8 * P.vigor + 6 * P.confidence - 9 * P.age - 10 * tired) * (1 + run * 0.55),
    kSwing: 52 + 10 * P.vigor - 12 * P.age - 12 * tired + run * 48,
    kStance: 12 + 6 * P.age + 10 * run,
    armSwing: (14 + 14 * P.confidence * (1 - P.discipline * 0.5) + 6 * P.grace - 10 * P.anxiety - 8 * tired) * (1 + run * 0.9),
    elbow: 12 + 10 * P.discipline + 10 * P.anxiety + run * 70,
    lean: 2 + 8 * P.anxiety - 5 * B.posture + 6 * P.age + 8 * tired + run * 10,
    neck: -2 + 6 * P.anxiety - 4 * P.confidence + 6 * P.age - 3 * B.posture + 6 * tired,
    bounce: 0.006 + 0.006 * P.vigor - 0.004 * P.age + run * 0.02,
    sway: 0.6 + 2.2 * P.grace + 1.5 * (1 - P.discipline) * 0.5,
    twist: 4 + 6 * P.grace + 3 * (1 - P.discipline) + run * 4,
    width: 2 + 4 * B.build - 2 * P.grace,
    cadence: (0.88 + 0.18 * P.vigor - 0.18 * P.age - 0.18 * tired + 0.08 * P.anxiety) * (1 + run * 0.45),
    footLift: 1 - 0.5 * tired - 0.3 * P.age,
    limpL: C.legDamage,
    armHangR: C.armDamage,
    shoulders: 3 * P.anxiety - 2 * P.confidence + 3 * tired, // shrug (+) or proud (-)
    tremble: Math.max(0, 0.45 - energy) * 2,
  };
  const m = MANNER[bearing(dna)];
  for (const k in m) g[k] = k === 'cadence' || k === 'footLift' ? g[k] * m[k] : g[k] + m[k];
  g.armSwing = Math.max(5, g.armSwing); g.width = Math.max(0.5, g.width);
  return g;
}

/** Returns an expanded spec (deg) for gait phase phi in [0,1). */
export function gaitSpec(phi, g) {
  const s = {};
  const leg = (side, p, mirror) => {
    const limp = side === 'L' ? g.limpL : 0;
    const amp = g.amp * (1 - 0.35 * limp);
    const thigh = -(amp * Math.cos(TAU * p) + 4 + g.run * 6);
    const knee = g.kStance * bump(p, 0.08, 0.07) + g.kSwing * g.footLift * (1 - 0.6 * limp) * bump(p, 0.72, 0.12 + g.run * 0.03) + 4 + 6 * limp;
    const foot = 14 * bump(p, 0.52, 0.07) * g.footLift - 9 * bump(p, 0.78, 0.1) * g.footLift - 6 * bump(p, 0.02, 0.05);
    const toe = -24 * bump(p, 0.56, 0.05);
    s['thigh_' + side] = [thigh, 0, mirror * g.width * 0.5 + 0];
    s['shin_' + side] = [knee, 0, 0];
    s['foot_' + side] = [foot, 0, 0];
    s['toe_' + side] = [toe, 0, 0];
  };
  leg('L', phi, 1);
  leg('R', (phi + 0.5) % 1, 1);
  // mirrored z for the right thigh (abduction outward on both sides)
  s.thigh_R[2] = -s.thigh_R[2];
  const c = Math.cos(TAU * phi);
  const sn = Math.sin(TAU * phi);
  const limpDip = g.limpL * 4 * bump(phi, 0.25, 0.12);
  // the pelvis drops on the swinging side and is carried over the standing foot; shoulders answer it
  s.hips = [g.run * 2 * Math.cos(2 * TAU * phi), g.twist * c, g.sway * 1.35 * sn + limpDip];
  s.thigh_L[2] -= g.sway * 0.8 * sn; s.thigh_R[2] -= g.sway * 0.8 * sn;
  s.spine1 = [g.lean * 0.5 + 0.8 * Math.cos(2 * TAU * phi), -g.twist * 0.5 * c, -g.sway * 0.7 * sn];
  s.spine2 = [g.lean * 0.3, -g.twist * 0.55 * c, -g.sway * 0.5 * sn];
  s.chest = [g.lean * 0.2 - 2 - 0.8 * Math.cos(2 * TAU * phi - 0.6), -g.twist * 0.6 * c, -g.sway * 0.15 * sn];
  s.neck = [g.neck * 0.6 - g.lean * 0.5, g.twist * 0.35 * c, 0];
  s.head = [g.neck * 0.4 - g.lean * 0.4 + 0.8 * Math.cos(2 * TAU * phi - 1), g.twist * 0.35 * c, -g.sway * 0.2 * sn];
  // arms hang from the shoulder like double pendulums: the forearm and hand arrive late
  const arm = (side, ph, hang) => {
    const cc = Math.cos(TAU * (ph - 0.02)), late = Math.cos(TAU * (ph - 0.085)), later = Math.cos(TAU * (ph - 0.15));
    const sw = g.armSwing * (1 - 0.8 * hang);
    s['upperArm_' + side] = [sw * cc * (cc < 0 ? 1.05 : 0.95) + 3 + g.lean * 0.4 - g.run * 6, 6 - 5 * cc, 4 + g.run * 7 + hang * 3];
    s['foreArm_' + side] = [-(g.elbow + (1 - hang) * (6 + sw * 0.5 + g.run * 12) * (0.5 - 0.5 * late)), g.run * 20 + (1 - g.run) * (12 - 30 * (0.5 - 0.5 * late)), 0];
    s['hand_' + side] = [4 * later, 0, -9 + 7 * later];
    s['clav_' + side] = [0, -sw * 0.14 * cc, g.shoulders + (hang ? -3 * hang : 0)];
  };
  arm('L', phi, 0);
  arm('R', (phi + 0.5) % 1, g.armHangR);
  // right side mirror for z/y channels
  for (const k of ['upperArm_R', 'foreArm_R', 'hand_R', 'clav_R']) s[k] = [s[k][0], -s[k][1], -s[k][2]];
  s.hp = [0.0055 * g.sway * sn, -g.limpL * 0.01 * bump(phi, 0.25, 0.12), 0];
  // spring in the step: between push-off and landing both feet may leave the ground
  const half = (phi * 2) % 1;
  s.air = (g.run * 0.03 + (g.bounce > 0.016 ? (g.bounce - 0.012) * 0.5 : 0)) * bump(half, 0.93, 0.13);
  s.hL = g.run > 0.5 ? 'fist' : 'swing';
  s.hR = g.run > 0.5 ? 'fist' : 'swing';
  return expand(s);
}
