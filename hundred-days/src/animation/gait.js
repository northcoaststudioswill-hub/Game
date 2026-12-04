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
  s.hips = [0, g.twist * c, g.sway * sn + limpDip];
  s.spine1 = [g.lean * 0.5, -g.twist * 0.4 * c, -g.sway * 0.4 * sn];
  s.spine2 = [g.lean * 0.3, -g.twist * 0.4 * c, -g.sway * 0.3 * sn];
  s.chest = [g.lean * 0.2 - 2, -g.twist * 0.4 * c, 0];
  s.neck = [g.neck * 0.6 - g.lean * 0.5, g.twist * 0.25 * c, 0];
  s.head = [g.neck * 0.4 - g.lean * 0.4, g.twist * 0.25 * c, -g.sway * 0.2 * sn];
  const arm = (side, ph, hang) => {
    const cc = Math.cos(TAU * ph);
    const sw = g.armSwing * (1 - 0.8 * hang);
    s['upperArm_' + side] = [sw * cc + 2 + g.lean * 0.4, 0, 7 + g.run * 6 + hang * 3];
    s['foreArm_' + side] = [-(g.elbow + (1 - hang) * (8 + g.run * 10) * Math.max(0, -cc)), 10, 0];
    s['hand_' + side] = [0, 0, -6];
    s['clav_' + side] = [0, 0, g.shoulders + (hang ? -3 * hang : 0)];
  };
  arm('L', phi, 0);
  arm('R', (phi + 0.5) % 1, g.armHangR);
  // right side mirror for z/y channels
  for (const k of ['upperArm_R', 'foreArm_R', 'hand_R', 'clav_R']) s[k] = [s[k][0], -s[k][1], -s[k][2]];
  s.hp = [0.004 * g.sway * sn, -g.bounce * Math.cos(2 * TAU * phi) - g.bounce - g.run * 0.012 - g.limpL * 0.01 * bump(phi, 0.25, 0.12), 0];
  s.hL = g.run > 0.5 ? 'fist' : 'relaxed';
  s.hR = g.run > 0.5 ? 'fist' : 'relaxed';
  return expand(s);
}
