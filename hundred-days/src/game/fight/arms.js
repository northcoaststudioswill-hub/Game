/**
 * What people fight with. Every piece is cut with the city's kit and drawn in the city's one material.
 *
 * The key-blade is a clock key grown long: butterfly wings where the fingers turn it, a leaf of brass for a blade, and at
 * the tip the square socket that fits a mainspring. It cuts badly and winds well.
 *
 * Frames as in life/held.js: the palm is the origin, +z runs up the shaft towards the thumb. `len` is how far the end is
 * from the hand, `w` how wide the smear behind it.
 */
import * as THREE from 'three';
import { F, tint } from '../city/kit.js';
import { cutThing, use } from '../life/cut.js';

const PI = Math.PI, up = (k, fn) => k.at(0, 0, 0, 0, fn, PI / 2);
const ASH = tint(F.wood, '#9a7a52'), DARK = tint(F.wood, '#4a3325'), HIDE = tint(F.cloth, '#5a4030'), CORAL = tint(F.cloth, '#e0654f'), GREY = tint(F.paint, '#8b8d8b', { r: 1, m: 0 });
/** A blade: a flattened spindle, so it has two edges and a ridge. */
const leaf = (k, p, thin = 0.2) => k.at(0, 0, 0, 0, () => k.lathe(p, 6), 0, 0, [1, 1, thin]);
const wrap = (k, y0, y1, r) => { k.use(HIDE); k.tube([[0, y0, 0], [0, y1, 0]], r, 7); };

export const ARMS = {
  keyblade: { len: 1.0, w: 0.7, make: (k) => up(k, () => {
    k.use(F.oldbrass); k.lathe([[0.012, -0.13], [0.014, 0.08]], 8); wrap(k, -0.085, 0.055, 0.0165);
    k.use(F.brass); for (const s of [-1, 1]) k.at(s * 0.062, -0.2, 0, 0, () => { k.at(0, 0, 0, 0, () => k.ring(0.05, 0.0135, 14, 6), 0, s * 0.5, [1, 1.25, 1]); }); // the wings
    k.lathe([[0, -0.262], [0.014, -0.255], [0.02, -0.2], [0.014, -0.13]], 8);
    k.lathe([[0.016, 0.06], [0.036, 0.075], [0.034, 0.1], [0.02, 0.12]], 10); k.at(0, 0.087, 0, 0, () => k.rbox(0, 0, 0, 0.2, 0.022, 0.026, 0.008, true));
    leaf(k, [[0.02, 0.1], [0.034, 0.16], [0.037, 0.36], [0.052, 0.6], [0.056, 0.72], [0.04, 0.86], [0.022, 0.93]]);
    k.use(F.engraved); k.box(0, 0.42, 0, 0.012, 0.52, 0.0215, 'fk');
    k.use(F.steel); k.box(0, 0.965, 0, 0.034, 0.09, 0.034); k.use(F.black); k.box(0, 1.0105, 0, 0.02, 0.001, 0.02, 't'); k.use(F.brass); k.lathe([[0.03, 0.905], [0.034, 0.92], [0.026, 0.936]], 10);
    k.use(CORAL); k.tube([[0.02, -0.14, 0.012], [0.055, -0.2, 0.05], [0.05, -0.31, 0.04], [0.075, -0.4, 0.055]], [0.012, 0.016, 0.012, 0.003], 4, { smooth: 3 }); k.tube([[-0.01, -0.135, 0.014], [0.02, -0.14, 0.02], [0.02, -0.14, -0.012]], 0.009, 4, { smooth: 2 });
  }) },
  halberd: { len: 1.42, w: 0.35, make: (k) => up(k, () => {
    k.use(DARK); k.tube([[0, 1.12, 0], [0, -0.62, 0]], [0.016, 0.019], 7, { caps: true }); k.use(F.brass); k.lathe([[0, -0.68], [0.02, -0.66], [0.024, -0.6], [0.019, -0.56]], 8); k.lathe([[0.018, 1.0], [0.026, 1.02], [0.024, 1.1], [0.016, 1.14]], 8);
    k.use(F.steel); leaf(k, [[0.014, 1.12], [0.034, 1.2], [0.022, 1.34], [0, 1.46]], 0.25);
    k.extrude([[0.015, 1.03], [0.15, 0.97], [0.185, 1.06], [0.15, 1.17], [0.015, 1.12]], -0.007, 0.007); k.extrude([[-0.012, 1.04], [-0.012, 1.1], [-0.13, 1.045]], -0.006, 0.006);
    k.use(tint(F.cloth, '#7c2f2c')); k.lathe([[0.02, 0.99], [0.036, 0.93], [0.03, 0.88], [0.018, 0.9]], 7);
  }) },
  watchshield: { left: true, make: (k) => k.at(0.075, 0, 0, 0, () => { // the hand's x looks ahead, y to the left, z up
    k.use(F.gun); const n = 6, H = 0.56, W = 0.3, bend = (y) => -0.42 * y * y;
    for (let i = 0; i < n; i++) { const a = -W + (2 * W * i) / n, b = -W + (2 * W * (i + 1)) / n, q = (y) => H * (1 - 0.35 * (y / W) ** 2), lo = (y) => -H * (1 - 0.12 * (y / W) ** 2);
      k.quad([bend(a), a, lo(a)], [bend(b), b, lo(b)], [bend(b), b, q(b)], [bend(a), a, q(a)]); k.quad([bend(a) - 0.014, a, q(a)], [bend(b) - 0.014, b, q(b)], [bend(b) - 0.014, b, lo(b)], [bend(a) - 0.014, a, lo(a)]); }
    k.use(F.brass); const rim = []; for (let i = 0; i <= 12; i++) { const y = -W + (2 * W * i) / 12; rim.push([bend(y) + 0.004, y, H * (1 - 0.35 * (y / W) ** 2)]); } for (let i = 12; i >= 0; i--) { const y = -W + (2 * W * i) / 12; rim.push([bend(y) + 0.004, y, -H * (1 - 0.12 * (y / W) ** 2)]); } rim.push(rim[0]); k.tube(rim, 0.012, 5);
    k.at(0.012, 0, 0.12, PI / 2, () => { k.at(0, 0, 0, 0, () => k.lathe([[0.125, 0], [0.13, 0.012], [0.11, 0.02], [0, 0.03]], 20), PI / 2); }); k.use(F.iron); k.box(0.046, 0.0, 0.16, 0.006, 0.012, 0.09); k.box(0.046, -0.03, 0.12, 0.006, 0.07, 0.012);
  }) },
  baton: { len: 0.62, w: 0.3, make: (k) => up(k, () => { k.use(DARK); k.lathe([[0.016, -0.12], [0.018, 0.08], [0.024, 0.4], [0.026, 0.56], [0, 0.585]], 9); k.use(F.brass); k.lathe([[0.02, 0.08], [0.026, 0.09], [0.02, 0.11]], 9); k.lathe([[0.027, 0.5], [0.03, 0.53], [0.027, 0.56]], 9); }) },
  cudgel: { len: 0.66, w: 0.3, make: (k) => up(k, () => { k.use(ASH); k.lathe([[0.017, -0.12], [0.017, 0.1], [0.026, 0.36], [0.036, 0.56], [0.03, 0.63], [0, 0.645]], 7); wrap(k, -0.09, 0.07, 0.021); k.use(F.iron); for (const y of [0.42, 0.55]) k.lathe([[0.031, y - 0.012], [0.038, y], [0.034, y + 0.012]], 7); }) },
  dockhook: { len: 0.5, w: 0.25, make: (k) => up(k, () => { k.use(ASH); k.tube([[0, -0.02, 0], [0, 0.03, 0]], 0.022, 7, { caps: true }); k.at(0, 0, 0, 0, () => k.rbox(0, 0, 0, 0.03, 0.13, 0.034, 0.012, true)); k.use(F.steel); k.tube([[0, 0.04, 0], [0, 0.2, 0], [0.0, 0.33, 0.03], [0, 0.43, 0.11], [0, 0.4, 0.22], [0, 0.3, 0.235], [0, 0.24, 0.2]], [0.011, 0.012, 0.013, 0.014, 0.012, 0.008, 0.002], 6, { smooth: 3 }); }) },
  boatpole: { len: 1.7, w: 0.3, make: (k) => up(k, () => { k.use(ASH); k.tube([[0, 1.55, 0], [0, 0.4, 0], [0, -0.85, 0]], [0.014, 0.02, 0.022], 7, { caps: true }); k.use(F.iron); k.lathe([[0.016, 1.42], [0.022, 1.45], [0.02, 1.58], [0.006, 1.74], [0, 1.75]], 7); k.tube([[0, 1.5, 0.01], [0, 1.56, 0.09], [0, 1.48, 0.13], [0, 1.41, 0.11]], [0.012, 0.012, 0.009, 0.002], 5, { smooth: 2 }); k.use(tint(F.cloth, '#c09a3a')); k.lathe([[0.021, 0.62], [0.029, 0.64], [0.029, 0.78], [0.02, 0.8]], 7); }) },
  awningpole: { len: 1.6, w: 0.3, make: (k) => up(k, () => { k.use(tint(F.wood, '#c9a566')); k.tube([[0, 1.5, 0], [0, -0.8, 0]], 0.018, 7, { caps: true }); k.use(F.brass); k.at(0, 1.5, 0, 0, () => k.ball(0, 0.03, 0, 0.035, 9)); const c = ['#2f5a4a', '#c9973a', '#2f5a4a', '#c9973a']; c.forEach((q, i) => { k.use(tint(F.cloth, q)); k.lathe([[0.02, 0.84 + i * 0.13], [0.034, 0.87 + i * 0.13], [0.034, 0.94 + i * 0.13], [0.02, 0.97 + i * 0.13]], 7); }); }) },
  windlass: { len: 0.92, w: 0.35, make: (k) => up(k, () => { k.use(F.iron); k.tube([[0, -0.16, 0], [0, 0.62, 0], [0, 0.7, 0.05], [0, 0.72, 0.24]], [0.02, 0.022, 0.024, 0.02], 8, { smooth: 2 }); wrap(k, -0.12, 0.09, 0.027); k.at(0, 0.72, 0.26, 0, () => k.lathe([[0.034, -0.05], [0.04, 0], [0.034, 0.05], [0, 0.05]], 8), PI / 2); k.at(0, 0.72, 0, 0, () => k.rbox(0, 0.02, 0, 0.07, 0.11, 0.07, 0.014, true)); k.use(F.oldbrass); k.lathe([[0.03, 0.5], [0.036, 0.53], [0.03, 0.56]], 8); }) },
  wrench: { len: 0.78, w: 0.3, make: (k) => up(k, () => { k.use(F.steel); k.rbox(0, 0.22, 0, 0.034, 0.74, 0.02, 0.006, true); k.at(0, 0.66, 0, 0, () => k.ring(0.062, 0.02, 14, 6, -PI * 0.28, PI * 1.28)); k.at(0, -0.17, 0, 0, () => k.ring(0.034, 0.013, 10, 5)); wrap(k, -0.09, 0.09, 0.022); }) },
  tongs: { len: 0.86, w: 0.3, make: (k) => up(k, () => { k.use(F.iron); for (const s of [-1, 1]) k.tube([[s * 0.03, -0.16, 0], [s * 0.022, 0.12, 0], [0, 0.42, 0], [-s * 0.07, 0.62, 0], [-s * 0.075, 0.74, 0], [-s * 0.012, 0.86, 0]], [0.011, 0.012, 0.016, 0.014, 0.013, 0.008], 6, { smooth: 2 }); k.at(0, 0.42, 0, PI / 2, () => k.lathe([[0.026, -0.018], [0.026, 0.018], [0, 0.02]], 9), PI / 2); }) },
  maul: { len: 0.86, w: 0.4, make: (k) => up(k, () => { k.use(ASH); k.lathe([[0.02, -0.3], [0.018, 0.1], [0.02, 0.74]], 8); k.use(F.iron); k.at(0, 0.76, 0, 0, () => { k.lathe([[0, -0.14], [0.055, -0.135], [0.062, -0.1], [0.048, -0.05], [0.048, 0.05], [0.062, 0.1], [0.055, 0.135], [0, 0.14]], 10); }, PI / 2); k.use(F.brass); k.lathe([[0.02, 0.6], [0.026, 0.63], [0.022, 0.66]], 8); }) },
  broom: { len: 1.05, w: 0.3, make: (k) => up(k, () => { k.use(ASH); k.tube([[0, 0.98, 0], [0, -0.55, 0]], 0.016, 7, { caps: true }); k.use(DARK); k.at(0, 0.98, 0, 0, () => k.rbox(0, 0, 0, 0.3, 0.05, 0.06, 0.012, true)); k.use(tint(F.cloth, '#b08a4a')); for (const z of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -0.125 + i * 0.05, q = [[x + 0.03, 1.17, z * 0.045], [x - 0.03, 1.17, z * 0.045], [x - 0.025, 1.0, z * 0.02], [x + 0.025, 1.0, z * 0.02]]; k.quad(...q); k.quad(...q.reverse()); } }) },
  rule: { len: 0.98, w: 0.3, make: (k) => up(k, () => { k.use(tint(F.wood, '#2a1d1a', { r: 0.3 })); k.lathe([[0.011, -0.1], [0.012, 0.3], [0.008, 0.88]], 8); k.use(F.brass); k.at(0, -0.12, 0, 0, () => k.ball(0, 0, 0, 0.027, 10)); k.lathe([[0.009, 0.86], [0.011, 0.9], [0.004, 0.98], [0, 0.985]], 8); for (let i = 0; i < 6; i++) k.lathe([[0.0115, 0.16 + i * 0.11], [0.0135, 0.165 + i * 0.11], [0.011, 0.17 + i * 0.11]], 8); }) },
  lamp: { left: true, make: (k) => { k.use(F.iron); k.at(0, -0.04, 0, 0, () => { k.ring(0.05, 0.006, 12, 4, 0, PI); k.at(0, -0.33, 0, 0, () => { k.lathe([[0.075, 0], [0.08, 0.025], [0.06, 0.035]], 8); k.lathe([[0.082, 0.22], [0.06, 0.245], [0.025, 0.32], [0, 0.32]], 8); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; k.tube([[Math.cos(a) * 0.068, 0.025, Math.sin(a) * 0.068], [Math.cos(a) * 0.068, 0.23, Math.sin(a) * 0.068]], 0.006, 4); } k.use(tint(F.paint, '#ffce7a')); k.with({ glow: 28, lit: 255 }, () => k.lathe([[0.03, 0.03], [0.048, 0.1], [0.03, 0.2], [0, 0.21]], 8)); }); }); } },
  // the grey ones carry what they had in their hands
  greybar: { len: 0.95, w: 0.3, make: (k) => up(k, () => { k.use(GREY); k.lathe([[0.012, -0.2], [0.018, 0.1], [0.03, 0.6], [0.02, 0.9], [0, 0.96]], 6); }) },
  door: { left: true, make: (k) => k.at(0.12, 0, 0.02, 0, () => { k.use(GREY); k.rbox(0, 0, 0, 0.05, 0.86, 1.62, 0.01, true); for (const [z, h] of [[0.4, 0.56], [-0.36, 0.7]]) for (const s of [-1, 1]) for (const f of [-1, 1]) k.at(f * 0.03, s * 0.2, z, 0, () => k.rbox(0, 0, 0, 0.018, 0.3, h, 0.006, true)); k.at(0.05, -0.34, 0.02, 0, () => k.ball(0, 0, 0, 0.032, 8)); }) },
};
export function arm(name) { const m = use(cutThing('arm:' + name, (k) => ARMS[name].make(k))); m.userData.arm = name; return m; }

/** A thing in somebody's hand, whichever of their bodies is showing; `stow` hangs it on their back. */
export class Grip {
  constructor(body, name, side = 'R', mat = null) { this.body = body; this.name = name; this.side = ARMS[name].left ? 'L' : side; this.at = null; this.mesh = arm(name); if (mat) this.mesh.material = mat; this.len = ARMS[name].len || 0.5; this.w = ARMS[name].w || 0; this.where = 'hand'; this.sync(); }
  put(where) { this.where = where; this.at = null; this.sync(); }
  sync() {
    const c = this.body.char, m = this.mesh; if (this.at === c) return; this.at = c; m.removeFromParent(); if (this.where === 'none') return;
    if (this.where === 'back') { // over the right shoulder, wings up, across to the left hip
      const M = c.M, b = c.rig.bones.spine2; m.scale.setScalar(1); m.position.set(-0.085 * M.H, M.spine2 + M.chest * 1.55, -M.chestD - 0.05); m.rotation.set(PI / 2 + 0.06, 0, 0); m.rotation.order = 'ZXY'; m.rotation.z = 0.42; b.add(m); }
    else { const k = c.M.H / 1.72; m.rotation.order = 'XYZ'; m.rotation.set(0, 0, 0); m.scale.setScalar(k < 0.95 ? 0.55 + 0.45 * k : 1); m.position.copy(c.sockets['hand_' + this.side].pos); c.rig.bones['hand_' + this.side].add(m); }
    m.updateMatrixWorld(true);
  }
  /** Points along it, in the world: k 0 is the hand, 1 the end. */
  point(k, out) { return out.set(0, 0, this.len * k).applyMatrix4(this.mesh.matrixWorld); }
  drop() { this.mesh.removeFromParent(); }
}
