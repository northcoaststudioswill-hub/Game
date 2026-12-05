// Pose-to-pose animation. Poses are joint angles in degrees; clips are lists of
// poses with hold times. "On twos" samples a clip at 12 poses a second, held.

export const JOINTS = ['hips', 'torso', 'chest', 'head', 'shR', 'elR', 'wrR', 'shL', 'elL', 'wrL', 'hipR', 'knR', 'hipL', 'knL'];
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const P = (base, over) => Object.assign({}, base, over);

// Facing +z. Negative x on a shoulder or hip swings the limb forward;
// positive x on a knee bends it back. The blade lies along the hand's +z.
const guard = {
  y: -0.06, hips: [0, 20, 0], torso: [8, 0, 0], chest: [0, -12, 0], head: [0, -8, 0],
  shR: [-35, 0, 10], elR: [-50, 0, 0], wrR: [60, 0, 0],
  shL: [-20, 0, -15], elL: [-65, 0, 0],
  hipL: [-25, 0, 8], knL: [35, 0, 0], hipR: [15, 0, -8], knR: [30, 0, 0],
};
const runArms = { shR: [-20, 0, 15], elR: [-45, 0, 0], wrR: [75, 0, 0], torso: [18, 0, 0], hips: [0, 0, 0], chest: [0, 0, 0] };

export const POSES = {
  idle: guard,
  idle2: P(guard, { y: -0.08, torso: [11, 0, 0], head: [-3, -8, 0], shL: [-22, 0, -15] }),
  run1: P(guard, { ...runArms, y: -0.02, hipL: [-50, 0, 0], knL: [25, 0, 0], hipR: [30, 0, 0], knR: [85, 0, 0], shL: [25, 0, -12], elL: [-40, 0, 0] }),
  run2: P(guard, { ...runArms, y: -0.09, hipL: [-10, 0, 0], knL: [20, 0, 0], hipR: [-10, 0, 0], knR: [100, 0, 0], shL: [5, 0, -12], elL: [-50, 0, 0] }),
  run3: P(guard, { ...runArms, y: -0.02, hipR: [-50, 0, 0], knR: [25, 0, 0], hipL: [30, 0, 0], knL: [85, 0, 0], shL: [-40, 0, -12], elL: [-60, 0, 0] }),
  run4: P(guard, { ...runArms, y: -0.09, hipR: [-10, 0, 0], knR: [20, 0, 0], hipL: [-10, 0, 0], knL: [100, 0, 0], shL: [-15, 0, -12], elL: [-55, 0, 0] }),

  // The chain: cut, reverse cut, leaping overhead.
  a1w: { y: -0.1, hips: [0, 40, 0], chest: [0, 40, 0], torso: [5, 0, 0], head: [0, -50, 0], shR: [-70, 0, -55], elR: [-25, 0, 0], wrR: [75, 0, 0], shL: [-30, 0, 20], elL: [-70, 0, 0], hipL: [-30, 0, 0], knL: [40, 0, 0], hipR: [20, 0, 0], knR: [35, 0, 0] },
  a1: { y: -0.15, fx: 0.25, hips: [0, -30, 0], chest: [0, -45, 0], torso: [15, 0, 0], head: [0, 50, 0], shR: [-85, 0, 35], elR: [-5, 0, 0], wrR: [85, 0, 0], shL: [-10, 0, 40], elL: [-40, 0, 0], hipL: [-50, 0, 0], knL: [55, 0, 0], hipR: [30, 0, 0], knR: [20, 0, 0] },
  a2w: { y: -0.13, fx: 0.2, hips: [0, -40, 0], chest: [0, -60, 0], torso: [12, 0, 0], head: [0, 70, 0], shR: [-95, 0, 50], elR: [-50, 0, 0], wrR: [110, 0, 0], shL: [-10, 0, 30], elL: [-50, 0, 0], hipL: [-50, 0, 0], knL: [55, 0, 0], hipR: [30, 0, 0], knR: [20, 0, 0] },
  a2: { y: -0.15, fx: 0.3, hips: [0, 30, 0], chest: [0, 50, 0], torso: [14, 0, 0], head: [0, -55, 0], shR: [-80, 0, -45], elR: [0, 0, 0], wrR: [80, 0, 0], shL: [-35, 0, 15], elL: [-75, 0, 0], hipR: [-50, 0, 0], knR: [55, 0, 0], hipL: [30, 0, 0], knL: [20, 0, 0] },
  a3w: { y: 0.18, fx: 0.15, torso: [-12, 0, 0], head: [-10, 0, 0], shR: [-170, 0, 5], elR: [-25, 0, 0], wrR: [10, 0, 0], shL: [-160, 0, -10], elL: [-25, 0, 0], hipL: [-60, 0, 0], knL: [95, 0, 0], hipR: [-15, 0, 0], knR: [105, 0, 0] },
  a3: { y: -0.24, fx: 0.4, torso: [38, 0, 0], head: [-25, 0, 0], shR: [-60, 0, 0], elR: [0, 0, 0], wrR: [80, 0, 0], shL: [-55, 0, 10], elL: [-10, 0, 0], hipL: [-75, 0, 0], knL: [75, 0, 0], hipR: [40, 0, 0], knR: [30, 0, 0] },
  thrust: { y: -0.16, fx: 0.45, hips: [0, -15, 0], chest: [0, -20, 0], torso: [22, 0, 0], head: [-15, 15, 0], shR: [-88, 0, 0], elR: [0, 0, 0], wrR: [88, 0, 0], shL: [10, 0, 45], elL: [-20, 0, 0], hipL: [-55, 0, 0], knL: [60, 0, 0], hipR: [35, 0, 0], knR: [15, 0, 0] },

  dodge: { y: -0.3, hips: [30, 0, 0], torso: [35, 0, 0], head: [-30, 0, 0], shR: [-30, 0, 25], elR: [-95, 0, 0], wrR: [100, 0, 0], shL: [-30, 0, -25], elL: [-95, 0, 0], hipL: [-85, 0, 0], knL: [115, 0, 0], hipR: [-40, 0, 0], knR: [120, 0, 0] },
  hurt: { y: -0.06, fx: -0.15, torso: [-20, 0, 0], head: [-18, 0, 0], chest: [0, 15, 0], shR: [-20, 0, 35], elR: [-30, 0, 0], wrR: [40, 0, 0], shL: [-10, 0, -40], elL: [-30, 0, 0], hipL: [-15, 0, 0], knL: [20, 0, 0], hipR: [20, 0, 0], knR: [30, 0, 0] },
  kneel: { y: -0.45, torso: [25, 0, 0], head: [28, 0, 0], shR: [12, 0, 15], elR: [-10, 0, 0], wrR: [20, 0, 0], shL: [5, 0, -15], elL: [-10, 0, 0], hipL: [-90, 0, 0], knL: [90, 0, 0], hipR: [0, 0, 0], knR: [95, 0, 0] },
  fallen: { y: -0.78, hips: [-86, 0, 0], torso: [0, 0, 0], head: [10, 20, 0], shR: [-150, 0, 30], elR: [-10, 0, 0], shL: [-160, 0, -25], elL: [-20, 0, 0], hipL: [-5, 0, 6], knL: [15, 0, 0], hipR: [8, 0, -6], knR: [5, 0, 0] },

  // Teal cadets: a big readable wind-up, then the swing.
  tele: { y: -0.04, torso: [-14, 0, 0], head: [-6, 0, 0], chest: [0, 20, 0], shR: [-165, 0, -15], elR: [-35, 0, 0], wrR: [-20, 0, 0], shL: [-40, 0, -30], elL: [-40, 0, 0], hipL: [-25, 0, 0], knL: [25, 0, 0], hipR: [25, 0, 0], knR: [25, 0, 0] },
  tele2: { y: -0.02, torso: [-18, 0, 0], head: [-8, 0, 0], chest: [0, 25, 0], shR: [-172, 0, -20], elR: [-45, 0, 0], wrR: [-30, 0, 0], shL: [-45, 0, -30], elL: [-40, 0, 0], hipL: [-25, 0, 0], knL: [25, 0, 0], hipR: [25, 0, 0], knR: [25, 0, 0] },
  swing: { y: -0.18, fx: 0.3, torso: [32, 0, 0], head: [-22, 0, 0], chest: [0, -10, 0], shR: [-55, 0, 5], elR: [0, 0, 0], wrR: [70, 0, 0], shL: [10, 0, -20], elL: [-30, 0, 0], hipL: [-60, 0, 0], knL: [65, 0, 0], hipR: [35, 0, 0], knR: [25, 0, 0] },

  // The Assayer hovers.
  hover: { y: 0, torso: [-5, 0, 0], head: [20, 0, 0], shR: [5, 0, 20], elR: [-20, 0, 0], shL: [5, 0, -20], elL: [-20, 0, 0], hipL: [-10, 0, 0], knL: [30, 0, 0], hipR: [5, 0, 0], knR: [40, 0, 0] },
};

const ease = {
  io: u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  o: u => 1 - Math.pow(1 - u, 3),
  i: u => u * u * u,
  l: u => u,
};

const K = (p, t, e = 'io') => ({ p, t, e });
// on/off: when the blade can hit. Times are in clip seconds.
export const CLIPS = {
  idle: { loop: true, keys: [K('idle', 0.9), K('idle2', 0.9)] },
  run: { loop: true, keys: [K('run1', 0.12, 'l'), K('run2', 0.12, 'l'), K('run3', 0.12, 'l'), K('run4', 0.12, 'l')] },
  atk1: { keys: [K('a1w', 0.1, 'o'), K('a1', 0.07, 'o'), K('a1', 0.25)], on: 0.1, off: 0.22 },
  atk2: { keys: [K('a2w', 0.09, 'o'), K('a2', 0.07, 'o'), K('a2', 0.26)], on: 0.09, off: 0.2 },
  atk3: { keys: [K('a3w', 0.2, 'o'), K('a3', 0.08, 'i'), K('a3', 0.38)], on: 0.2, off: 0.32 },
  thrust: { keys: [K('a1w', 0.1, 'o'), K('thrust', 0.06, 'o'), K('thrust', 0.26)], on: 0.1, off: 0.2 },
  dodge: { keys: [K('dodge', 0.06, 'o'), K('dodge', 0.2), K('idle', 0.1)] },
  hurt: { keys: [K('hurt', 0.06, 'o'), K('hurt', 0.18), K('idle', 0.14)] },
  tele: { keys: [K('tele', 0.35, 'o'), K('tele2', 0.25)] },
  swing: { keys: [K('swing', 0.07, 'i'), K('swing', 0.3)], on: 0.05, off: 0.16 },
  down: { keys: [K('hurt', 0.08, 'o'), K('kneel', 0.25, 'o'), K('kneel', 0.6), K('fallen', 0.4, 'i'), K('fallen', 99)] },
  hover: { loop: true, keys: [K('hover', 1.2)] },
};
for (const c of Object.values(CLIPS)) c.total = c.keys.reduce((s, k) => s + k.t, 0);

export function mixPose(a, b, k) {
  const o = { y: (a.y || 0) + ((b.y || 0) - (a.y || 0)) * k, fx: (a.fx || 0) + ((b.fx || 0) - (a.fx || 0)) * k };
  for (const j of JOINTS) {
    const x = a[j], y = b[j];
    if (!x && !y) continue;
    const p = x || [0, 0, 0], q = y || [0, 0, 0];
    o[j] = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  }
  return o;
}

export class Anim {
  constructor() { this.clip = CLIPS.idle; this.name = 'idle'; this.t = 0; this.speed = 1; this.from = POSES.idle; this.cur = POSES.idle; }
  play(name, opt = {}) {
    if (this.name === name && !opt.restart) return;
    this.from = this.cur; this.clip = CLIPS[name]; this.name = name; this.t = 0; this.speed = opt.speed || 1;
  }
  get done() { return !this.clip.loop && this.t >= this.clip.total; }
  tick(dt) { this.t += dt * this.speed; }
  // stepped: hold each pose for 1/12 s, rounded up so a new move shows at once.
  sample(stepped) {
    const c = this.clip;
    let t = stepped ? Math.floor(this.t * 12 + 1) / 12 : this.t;
    let prev = this.from;
    if (c.loop) { if (t >= c.total) { t %= c.total; prev = POSES[c.keys[c.keys.length - 1].p]; } }
    else t = Math.min(t, c.total);
    let acc = 0;
    for (let i = 0; i < c.keys.length; i++) {
      const k = c.keys[i], Pk = POSES[k.p];
      if (t <= acc + k.t || i === c.keys.length - 1) {
        const u = k.t > 0 ? clamp((t - acc) / k.t, 0, 1) : 1;
        return mixPose(prev, Pk, ease[k.e](u));
      }
      acc += k.t; prev = Pk;
    }
    return prev;
  }
}

export function applyPose(rig, pose) {
  for (const j of JOINTS) {
    const a = pose[j], o = rig.j[j];
    if (!o) continue;
    if (a) o.rotation.set(a[0] * D2R, a[1] * D2R, a[2] * D2R); else o.rotation.set(0, 0, 0);
  }
  rig.j.hips.position.set(0, rig.base + (pose.y || 0), pose.fx || 0);
}
