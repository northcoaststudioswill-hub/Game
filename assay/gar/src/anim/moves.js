// Movement and the move list, authored as poses for the rig and shaped by each character's
// movement profile (def.move). Kael fights like someone who learned from a furnace before he
// learned their forms: low, wide, committed, recovering late. Vant fights the way he was taught.
import { Clip, lerpPose, addPose } from './rig.js';

const R = (v) => v; // readability marker for authored numbers

// ---------------------------------------------------------------------------------------- stances
export function guardPose(def) {
  const m = def.move || {}, st = m.stance ?? 1, low = (st - 1) * 0.12;
  if ((m.formal ?? 0) > 0.6) {
    // the school's guard: upright, side-on, point in line, off hand at the small of the back
    return {
      hips: [0, -0.035, 0], hipRot: [0, 32, 0], spine: [3, -24, 0], neck: [0, -6, 0], head: [-2, -4, 0],
      R: { p: [-0.12, -0.18, 0.42], aim: [0.05, 0.18, 0.98], up: [0, 0.98, -0.18], blade: true, pole: [-0.7, -0.6, 0] },
      L: { p: [0.17, -0.42, -0.16], aim: [-0.4, -0.3, -0.8], up: [-0.6, 0.6, 0.2], pole: [0.8, 0, -0.6] },
      gripR: 1, gripL: 0.5,
      fR: { p: [-0.07, 0.086, 0.22], yaw: -4 }, fL: { p: [0.13, 0.086, -0.2], yaw: 70 },
    };
  }
  return {
    hips: [0, -0.06 - low, 0.02], hipRot: [0, 16, 0], spine: [11, -10, 0], neck: [-6, -4, 0], head: [-3, -6, 0],
    R: { p: [-0.15, -0.2, 0.32], aim: [0.18, 0.55, 0.82], up: [0.05, 0.82, -0.55], blade: true, pole: [-0.6, -0.5, -0.3] },
    L: { p: [0.13, -0.1, 0.3], aim: [-0.25, 0.35, 0.9], up: [-0.9, 0.05, 0.3], pole: [0.7, -0.6, -0.2] },
    gripR: 1, gripL: 1,
    fR: { p: [-0.1 - low * 0.2, 0.086, 0.2 + low * 0.3], yaw: -8 }, fL: { p: [0.13 + low * 0.2, 0.086, -0.2 - low * 0.3], yaw: 32 },
  };
}

// Breathing, weight shift and nerves on top of any pose.
export function idleLayer(def, t, effort = 0) {
  const m = def.move || {};
  const br = Math.sin(t * (1.6 + effort * 1.6)) * (1 + effort * 1.5);
  const sway = Math.sin(t * 0.7) * (0.6 + (m.nerves ?? 0) * 3);
  return {
    hips: [sway * 0.004, br * 0.004, 0], spine: [br * 0.9, sway * 0.6, sway * 0.4], head: [-br * 0.5, sway * 0.8, 0],
    clavR: [0, 0, -br * 0.8], clavL: [0, 0, br * 0.8],
  };
}

// ---------------------------------------------------------------------------------------- locomotion
// phase in [0,1), speed in m/s. Feet are placed where they land, so they do not skate.
export function runPose(def, phase, speed, guard) {
  const m = def.move || {}, k = Math.min(1, speed / 5.5);
  const stride = (0.38 + k * 0.62) * (m.stride ?? 1);
  const foot = (ph, side) => {
    const a = ph * Math.PI * 2;
    const z = Math.cos(a) * stride * 0.5;
    const lift = Math.max(0, Math.sin(a)) * (0.06 + k * 0.16);
    return { p: [side * 0.1, 0.086 + lift, z + 0.04], yaw: side * 6, pitch: Math.sin(a) > 0 ? -20 * Math.sin(a) * k : 8 * k * Math.max(0, -Math.cos(a)), toe: Math.max(0, -Math.sin(a)) * 18 * k };
  };
  const bob = Math.abs(Math.sin(phase * Math.PI * 2)) * 0.035 * k * (m.bounce ?? 1);
  const swing = Math.sin(phase * Math.PI * 2);
  const lean = (4 + k * 10) + (m.lean ?? 0) * k;
  const formal = (m.formal ?? 0) > 0.6;
  const run = {
    hips: [0, -0.03 - k * 0.04 + bob, 0], hipRot: [0, swing * 9 * k, 0], spine: [lean, -swing * 12 * k, 0], neck: [-lean * 0.4, swing * 5 * k, 0], head: [-lean * 0.3, swing * 4 * k, 0],
    fR: foot(phase, -1), fL: foot(phase + 0.5, 1),
    // blade carried low and back, point trailing; the ram arm pumps
    R: { p: [-0.2, -0.34 - swing * 0.03, 0.08 - swing * 0.12 * k], aim: [0.1, -0.35, -0.93], up: [0.05, 0.93, -0.35], blade: true, pole: [-0.5, -0.4, -0.7] },
    L: { p: [0.18, -0.24 + swing * 0.05 * k, 0.12 + swing * 0.18 * k], aim: [-0.1, 0.5, 0.85], up: [-0.95, 0, 0.2], pole: [0.6, -0.5, -0.4] },
    gripR: 1, gripL: 1,
  };
  if (formal) run.L = { p: [0.17, -0.38, -0.12], aim: [-0.4, -0.3, -0.8], up: [-0.6, 0.6, 0.2], pole: [0.8, 0, -0.6] };
  // at walking pace, keep the guard up
  const w = 1 - Math.min(1, speed / 2.2);
  if (w > 0 && guard) { run.R = lerpPose(run.R, guard.R, w); run.L = lerpPose(run.L, guard.L, w); run.spine = lerpPose({ a: run.spine }, { a: guard.spine }, w * 0.6).a; }
  return run;
}

// ---------------------------------------------------------------------------------------- the move list
// Each clip: keys [time, pose, ease], plus timing data the combat system reads:
//   hit: [t0, t1] active window; cancel: earliest follow-up; lunge: metres travelled; end: return to stance.
export function moveList(def) {
  const G = guardPose(def), m = def.move || {};
  const ant = m.anticipation ?? 1, rec = m.recovery ?? 1;
  const T = (t) => t * ant, U = (t) => t * rec;
  const P = (o) => lerpPose(G, o, 1);
  const L = {};

  // Chain 1: forehand diagonal, from over the right shoulder to the left hip.
  L.chain1 = new Clip([
    [0, P({})],
    [T(0.1), P({ spine: [4, -30, 0], hipRot: [0, 4, 0], R: { p: [-0.28, 0.12, 0.02], aim: [-0.35, 0.75, -0.55], up: [0.45, 0.6, 0.65], blade: true, pole: [-0.7, -0.2, -0.5] } }), 'out'],
    [T(0.1) + 0.11, P({ spine: [16, 26, -4], hipRot: [0, 26, 0], hips: [0, -0.09, 0.08], R: { p: [0.24, -0.32, 0.36], aim: [0.55, -0.45, 0.7], up: [0.6, -0.55, -0.55], blade: true, pole: [-0.4, -0.7, -0.3] }, fR: { p: [-0.13, 0.086, 0.3], yaw: -10 } }), 'snap'],
    [T(0.1) + 0.11 + U(0.3), P({}), 'io'],
  ], { hit: [T(0.1) + 0.03, T(0.1) + 0.13], cancel: T(0.1) + 0.2, lunge: 0.35, dmg: 9, poise: 8, name: 'Chain' });

  // Chain 2: backhand rising cut, left hip to right shoulder.
  L.chain2 = new Clip([
    [0, P({ spine: [16, 26, -4], hipRot: [0, 26, 0], R: { p: [0.24, -0.32, 0.36], aim: [0.55, -0.45, 0.7], up: [0.6, -0.55, -0.55], blade: true } })],
    [T(0.08), P({ spine: [14, 32, 0], R: { p: [0.26, -0.36, 0.2], aim: [0.6, -0.6, 0.2], up: [-0.3, -0.2, 0.9], blade: true, pole: [-0.2, -0.8, 0.2] } }), 'out'],
    [T(0.08) + 0.12, P({ spine: [6, -28, 4], hipRot: [0, 2, 0], hips: [0, -0.05, 0.06], R: { p: [-0.32, 0.1, 0.3], aim: [-0.5, 0.7, 0.4], up: [-0.6, -0.1, -0.8], blade: true, pole: [-0.8, -0.3, -0.2] } }), 'snap'],
    [T(0.08) + 0.12 + U(0.3), P({}), 'io'],
  ], { hit: [T(0.08) + 0.03, T(0.08) + 0.13], cancel: T(0.08) + 0.2, lunge: 0.3, dmg: 9, poise: 8, name: 'Chain' });

  // Chain 3: overhead, both feet driving; the end of the chain.
  L.chain3 = new Clip([
    [0, P({ spine: [6, -28, 4], R: { p: [-0.32, 0.1, 0.3], aim: [-0.5, 0.7, 0.4], up: [-0.6, -0.1, -0.8], blade: true } })],
    [T(0.16), P({ spine: [-8, -6, 0], hips: [0, -0.03, -0.04], R: { p: [-0.08, 0.3, -0.02], aim: [-0.05, 0.5, -0.87], up: [0, 0.87, 0.5], blade: true, pole: [-0.6, 0.3, -0.6] }, L: { p: [0.06, 0.22, 0.02], aim: [-0.5, 0.6, -0.5], up: [-0.7, -0.5, 0.4], pole: [0.6, 0.3, -0.5] }, gripL: 0.8 }), 'out'],
    [T(0.16) + 0.12, P({ spine: [30, 4, 0], hips: [0, -0.16, 0.16], R: { p: [-0.03, -0.42, 0.42], aim: [0, -0.55, 0.84], up: [0, -0.84, -0.55], blade: true, pole: [-0.6, -0.4, 0.2] }, L: { p: [0.07, -0.38, 0.36], aim: [-0.4, -0.4, 0.8], up: [-0.8, 0.3, -0.3] }, fR: { p: [-0.13, 0.086, 0.38], yaw: -6 }, fL: { p: [0.17, 0.086, -0.26], yaw: 30, pitch: -14 } }), 'snap'],
    [T(0.16) + 0.12 + U(0.42), P({}), 'io'],
  ], { hit: [T(0.16) + 0.05, T(0.16) + 0.15], cancel: T(0.16) + 0.36, lunge: 0.6, dmg: 16, poise: 22, name: 'Chain', finisher: true });

  // Heavy: a two-handed rising-then-falling cleave that takes a full step. Breaks guards.
  L.heavy = new Clip([
    [0, P({})],
    [T(0.34), P({ spine: [-4, -42, 6], hipRot: [0, -6, 0], hips: [0, -0.1, -0.06], R: { p: [-0.32, 0.18, -0.12], aim: [-0.3, 0.55, -0.78], up: [0.2, 0.8, 0.55], blade: true, pole: [-0.6, 0, -0.7] }, L: { p: [-0.12, 0.12, 0.04], aim: [-0.6, 0.5, -0.4], up: [0.6, 0.6, 0.4], pole: [0.4, -0.4, -0.7] }, gripL: 0.8, fL: { p: [0.2, 0.086, -0.28], yaw: 40, pitch: -10 } }), 'out'],
    [T(0.34) + 0.14, P({ spine: [26, 34, -6], hipRot: [0, 34, 0], hips: [0, -0.17, 0.2], R: { p: [0.26, -0.4, 0.38], aim: [0.6, -0.55, 0.55], up: [0.5, -0.45, -0.7], blade: true, pole: [-0.4, -0.7, -0.2] }, L: { p: [0.2, -0.34, 0.34], aim: [0.4, -0.6, 0.6], up: [-0.6, 0.2, 0.7] }, fR: { p: [-0.15, 0.086, 0.46], yaw: -14 } }), 'snap'],
    [T(0.34) + 0.14 + U(0.55), P({}), 'io'],
  ], { hit: [T(0.34) + 0.05, T(0.34) + 0.16], cancel: T(0.34) + 0.5, lunge: 0.9, dmg: 24, poise: 40, name: 'Heavy', guardBreak: true });

  // Kick: a stamping push with the lead foot; it was a door before it was a technique.
  L.kick = new Clip([
    [0, P({})],
    [T(0.14), P({ spine: [-8, -6, 0], hips: [0, -0.02, -0.06], fR: { p: [-0.1, 0.42, 0.06], yaw: -6, pitch: -40 }, fL: { p: [0.12, 0.086, -0.12], yaw: 20 } }), 'out'],
    [T(0.14) + 0.09, P({ spine: [-14, 0, 0], hips: [0, 0.0, -0.1], fR: { p: [-0.08, 0.5, 0.62], yaw: -4, pitch: 6 }, fL: { p: [0.12, 0.086, -0.16], yaw: 24 }, R: { p: [-0.26, -0.2, 0.12], aim: [-0.1, 0.4, -0.9], up: [0, 0.9, 0.4], blade: true } }), 'snap'],
    [T(0.14) + 0.09 + U(0.32), P({}), 'io'],
  ], { hit: [T(0.14) + 0.04, T(0.14) + 0.12], cancel: T(0.14) + 0.22, lunge: 0.25, dmg: 5, poise: 30, name: 'Kick', guardBreak: true, push: 2.4 });

  // Ram: the off hand drives forward and the piston fires past the fist.
  L.ram = new Clip([
    [0, P({})],
    [T(0.12), P({ spine: [6, 22, 0], hipRot: [0, 30, 0], L: { p: [0.2, -0.12, -0.02], aim: [0, 0.2, 0.98], up: [-0.95, 0, 0.1], pole: [0.8, -0.4, -0.4] } }), 'out'],
    [T(0.12) + 0.08, P({ spine: [12, -26, 0], hipRot: [0, -4, 0], hips: [0, -0.1, 0.12], L: { p: [0.02, -0.04, 0.6], aim: [-0.05, 0.05, 1], up: [-0.95, 0, 0], pole: [0.7, -0.7, 0] }, fL: { p: [0.14, 0.086, 0.12], yaw: 10 }, fR: { p: [-0.13, 0.086, -0.1], yaw: -20 } }), 'snap'],
    [T(0.12) + 0.08 + U(0.38), P({}), 'io'],
  ], { hit: [T(0.12) + 0.06, T(0.12) + 0.14], cancel: T(0.12) + 0.28, lunge: 0.45, dmg: 14, poise: 35, name: 'Ram', piston: T(0.12) + 0.06, push: 3.2 });

  // Breach: the ram's full charge, braced, through a guard. Era 2's answer to a man who will not open.
  L.breach = new Clip([
    [0, P({})],
    [0.45, P({ spine: [14, 40, 0], hipRot: [0, 38, 0], hips: [0, -0.16, -0.06], L: { p: [0.22, -0.16, -0.12], aim: [0, 0, 1], up: [-0.95, 0.2, 0], pole: [0.8, -0.3, -0.5] }, R: { p: [-0.1, -0.3, 0.22], aim: [0.2, 0.2, 0.95], up: [0, 0.95, -0.2], blade: true }, fL: { p: [0.2, 0.086, -0.12], yaw: 20 }, fR: { p: [-0.16, 0.086, 0.26], yaw: -16 } }), 'out'],
    [0.55, P({ spine: [16, -30, 0], hipRot: [0, -12, 0], hips: [0, -0.18, 0.24], L: { p: [0.0, -0.04, 0.62], aim: [0, 0.05, 1], up: [-0.95, 0, 0], pole: [0.7, -0.7, 0] }, fL: { p: [0.15, 0.086, 0.36], yaw: 8 }, fR: { p: [-0.14, 0.086, -0.26], yaw: -24, pitch: -18 } }), 'snap'],
    [1.25, P({}), 'io'],
  ], { hit: [0.5, 0.62], cancel: 0.95, lunge: 1.2, dmg: 30, poise: 80, name: 'Breach', piston: 0.5, guardBreak: true, push: 4.5, cost: 1 });

  // Dodge: a low driving sidestep in the input direction (rotated by the game); brief invulnerability.
  L.dodge = new Clip([
    [0, P({})],
    [0.07, P({ spine: [22, 0, 0], hips: [0, -0.2, 0.06], fR: { p: [-0.16, 0.2, 0.0], yaw: -4, pitch: -30 }, fL: { p: [0.2, 0.086, -0.12], yaw: 20 } }), 'out'],
    [0.22, P({ spine: [16, 0, 0], hips: [0, -0.18, 0.04], fR: { p: [-0.2, 0.086, 0.16], yaw: -8 }, fL: { p: [0.2, 0.15, -0.3], yaw: 24, pitch: 20 } }), 'io'],
    [U(0.42), P({}), 'io'],
  ], { iframes: [0.02, 0.22], cancel: 0.28, lunge: 3.0, name: 'Dodge' });

  // Parry: the blade meets the line, flat turned, then the riposte window opens.
  L.parry = new Clip([
    [0, P({})],
    [0.06, P({ spine: [0, -12, 0], hips: [0, -0.05, -0.04], R: { p: [-0.04, 0.02, 0.38], aim: [0.5, 0.82, 0.25], up: [-0.3, -0.1, 0.95], blade: true, pole: [-0.7, -0.5, -0.2] } }), 'snap'],
    [0.3, P({ spine: [2, -10, 0], R: { p: [-0.04, 0.0, 0.36], aim: [0.45, 0.85, 0.25], up: [-0.3, -0.1, 0.95], blade: true } }), 'lin'],
    [0.52, P({}), 'io'],
  ], { parry: [0.02, 0.2], cancel: 0.22, name: 'Parry' });

  // Hit, stagger, down and back up.
  L.hit = new Clip([
    [0, P({})],
    [0.06, P({ spine: [-14, 12, 8], hips: [0, -0.04, -0.08], head: [-14, 10, 0] }), 'snap'],
    [U(0.36), P({}), 'io'],
  ], { name: 'Hit' });
  L.stagger = new Clip([
    [0, P({})],
    [0.1, P({ spine: [-22, 18, 10], hips: [0, -0.08, -0.18], head: [-18, 14, 6], R: { p: [-0.34, -0.3, 0.04], aim: [-0.3, -0.5, 0.8], up: [0, 0.8, 0.5], blade: true }, fR: { p: [-0.13, 0.086, -0.06], yaw: -10 }, fL: { p: [0.17, 0.086, -0.42], yaw: 40 } }), 'snap'],
    [0.5, P({ spine: [-8, 10, 4], hips: [0, -0.1, -0.12] }), 'io'],
    [U(0.95), P({}), 'io'],
  ], { name: 'Stagger' });
  L.down = new Clip([
    [0, P({})],
    [0.25, P({ spine: [-30, 10, 12], hips: [0, -0.4, -0.25], head: [-20, 0, 0], fR: { p: [-0.13, 0.15, 0.2], yaw: -10 }, fL: { p: [0.2, 0.086, 0.1], yaw: 30 } }), 'in'],
    [0.55, P({ spine: [40, 0, 10], hips: [0, -0.62, -0.1], head: [10, 0, 0], neck: [10, 0, 0], R: { p: [-0.3, -0.5, 0.25], aim: [0.2, -0.3, 0.93], up: [0, 0.93, 0.3], blade: true }, L: { p: [0.22, -0.55, 0.32], aim: [0, -1, 0.1], up: [0, 0, -1] }, gripL: 0.1, fR: { p: [-0.16, 0.086, 0.38], yaw: -10, pitch: 50 }, fL: { p: [0.2, 0.06, -0.05], yaw: 50, pitch: 80, roll: 60 } }), 'out'],
  ], { name: 'Down' });
  L.getup = new Clip([
    [0, L.down.keys[2][1]],
    [0.5, P({ spine: [34, 0, 0], hips: [0, -0.36, 0.02], fR: { p: [-0.15, 0.086, 0.3], yaw: -10 } }), 'io'],
    [1.0, P({}), 'io'],
  ], { name: 'Getup' });
  // Salute: Vant's opening; the school's courtesy, kept.
  L.salute = new Clip([
    [0, P({})],
    [0.45, P({ spine: [0, -8, 0], R: { p: [-0.02, 0.24, 0.12], aim: [0, 1, 0.05], up: [0, -0.05, 1], blade: true, pole: [-0.6, -0.6, 0] } }), 'io'],
    [0.9, P({ R: { p: [-0.02, 0.24, 0.12], aim: [0, 1, 0.05], up: [0, -0.05, 1], blade: true } }), 'lin'],
    [1.4, P({ R: { p: [-0.22, -0.4, 0.3], aim: [0.2, -0.6, 0.77], up: [0, 0.77, 0.6], blade: true } }), 'io'],
    [1.9, P({}), 'io'],
  ], { name: 'Salute' });
  // Vant's lunge: the formal attack, a long straight extension.
  L.lunge = new Clip([
    [0, P({})],
    [T(0.16), P({ hips: [0, -0.02, -0.06], R: { p: [-0.1, -0.12, 0.3], aim: [0.05, 0.1, 1], up: [0, 1, -0.1], blade: true } }), 'out'],
    [T(0.16) + 0.1, P({ hips: [0, -0.2, 0.34], spine: [8, -28, 0], R: { p: [-0.04, -0.04, 0.62], aim: [0.04, 0.0, 1], up: [0, 1, 0], blade: true, pole: [-0.7, -0.5, 0] }, L: { p: [0.3, -0.2, -0.36], aim: [0.4, -0.4, -0.8], up: [0, 1, 0], pole: [0.6, 0.2, -0.7] }, gripL: 0.1, fR: { p: [-0.07, 0.086, 0.74], yaw: -4 }, fL: { p: [0.13, 0.086, -0.32], yaw: 76, roll: -10 } }), 'snap'],
    [T(0.16) + 0.1 + U(0.42), P({}), 'io'],
  ], { hit: [T(0.16) + 0.05, T(0.16) + 0.13], cancel: T(0.16) + 0.34, lunge: 0.7, dmg: 14, poise: 20, name: 'Lunge', reach: 2.1 });
  // Vant's cut: a disciplined vertical from high guard.
  L.cut = new Clip([
    [0, P({})],
    [T(0.2), P({ spine: [-4, -16, 0], R: { p: [-0.1, 0.32, 0.1], aim: [0, 0.6, -0.8], up: [0, 0.8, 0.6], blade: true, pole: [-0.7, 0.2, -0.5] } }), 'out'],
    [T(0.2) + 0.11, P({ spine: [16, -22, 0], hips: [0, -0.1, 0.16], R: { p: [-0.06, -0.34, 0.46], aim: [0, -0.6, 0.8], up: [0, -0.8, -0.6], blade: true }, fR: { p: [-0.07, 0.086, 0.4], yaw: -4 } }), 'snap'],
    [T(0.2) + 0.11 + U(0.4), P({}), 'io'],
  ], { hit: [T(0.2) + 0.04, T(0.2) + 0.13], cancel: T(0.2) + 0.3, lunge: 0.4, dmg: 12, poise: 18, name: 'Cut', reach: 1.8 });
  return L;
}

export { addPose };
