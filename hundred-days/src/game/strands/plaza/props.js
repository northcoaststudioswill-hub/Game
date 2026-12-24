/**
 * What the plaza's six stories are about: a coat, a hat, a tin, a pane of glass, two tables. Makers for the city's kit
 * (life/sets.js says how); each stands on y = 0, or hangs from it.
 */
import { F, tint } from '../../city/kit.js';
import { chair, plankTable, mug, plate, candle } from '../../rooms/parts.js';

const PI = Math.PI;
const paint = (c, r = 0.6) => tint(F.paint, c, { r }), cloth = (c) => tint(F.cloth, c), PAPER = paint('#ece2c8', 0.95), INK = paint('#2b2622', 0.9);

/* ------------------------------------------------------------ the good coat */

const GOOD = cloth('#c9922f'), LINING = cloth('#7d2430'), DARK = cloth('#9c6a1f');
/** The body of it, hanging from y = 0. a0..a1: how much of the way round; both halves put together are the whole. */
function shell(k, a0, a1, { long = 1.12, w = 1, d = 0.5 } = {}) {
  k.at(0, 0, 0, 0, () => {
    k.use(GOOD); k.lathe([[0.25, -long], [0.225, -0.75], [0.185, -0.42], [0.205, -0.2], [0.17, -0.1], [0.075, -0.03]], 18, { a0, a1 });
    k.use(LINING); k.lathe([[0.07, -0.04], [0.16, -0.11], [0.19, -0.21], [0.17, -0.42], [0.21, -0.75], [0.235, -long]], 18, { a0, a1 });
  }, 0, 0, [w, 1, d]);
}
function sleeve(k, s) { k.use(GOOD); k.tube([[s * 0.17, -0.12, 0], [s * 0.255, -0.3, 0.01], [s * 0.27, -0.55, 0.03], [s * 0.255, -0.72, 0.05]], [0.062, 0.066, 0.06, 0.062], 9, { smooth: 3, caps: true }); k.use(DARK); k.at(s * 0.256, -0.7, 0.047, 0, () => k.lathe([[0.066, -0.03], [0.068, 0.04]], 9)); k.use(F.brass); k.ball(s * 0.256, -0.68, 0.115, 0.012, 6); }
const buttons = (k, x, z = 0.107) => { k.use(F.brass); for (let i = 0; i < 5; i++) k.ball(x, -0.24 - i * 0.12, z + i * 0.004, 0.017, 7, 0.9); };
const holes = (k, x, z = 0.106) => { k.use(INK); for (let i = 0; i < 5; i++) k.box(x, -0.24 - i * 0.12, z + i * 0.004, 0.035, 0.007, 0.004); };
const collar = (k, s) => { k.use(DARK); k.at(s * 0.055, -0.06, 0.05, s * 0.5, () => k.rbox(0, 0, 0, 0.1, 0.085, 0.025, 0.01, true), -0.25, s * 0.35); };
const pocket = (k, s) => { k.use(DARK); k.at(s * 0.14, -0.62, 0.098, s * 0.5, () => k.rbox(0, 0, 0, 0.13, 0.05, 0.018, 0.006, true)); };
const loopOf = (k) => { k.use(F.brass); k.tube([[0, -0.03, 0], [0.012, 0, 0], [0, 0.02, 0]], 0.004, 4); };

/** On a hook, whole. */
export const coat = (k) => { shell(k, 0, PI * 2); for (const s of [-1, 1]) { sleeve(k, s); collar(k, s); pocket(k, s); } buttons(k, -0.022); holes(k, 0.03); loopOf(k); };
/** With paper sticking out of both pockets. */
export const coatFull = (k) => { coat(k); k.use(PAPER); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.at(s * (0.115 + i * 0.022), -0.575 + (i % 2) * 0.014, 0.112 - i * 0.004, s * 0.5, () => k.box(0, 0, 0, 0.05, 0.08, 0.003), 0, (i - 1) * 0.25); };
/** One half of it. The buttons went one way and the holes went the other. */
const half = (s) => (k) => {
  shell(k, s > 0 ? -PI / 2 : PI / 2, s > 0 ? PI / 2 : PI * 1.5); sleeve(k, s); collar(k, s); pocket(k, s); (s < 0 ? buttons : holes)(k, s * 0.03); loopOf(k);
  k.use(PAPER); for (let i = 0; i < 9; i++) k.at(s * 0.004, -0.2 - i * 0.1, -0.1, 0, () => k.box(0, 0, 0, 0.02 + (i % 3) * 0.008, 0.012, 0.006), 0, i % 2 ? 0.5 : -0.4); // threads, where it was cut
};
export const halfButtons = half(-1), halfHoles = half(1);
/** Round somebody's shoulders, from the top of the chest. */
export const coatOn = (k) => {
  k.at(0, 0, -0.01, 0, () => { k.use(GOOD); k.lathe([[0.36, -0.82], [0.33, -0.5], [0.3, -0.2], [0.265, 0.0], [0.2, 0.1], [0.105, 0.155]], 22, { a0: PI * 0.64, a1: PI * 2.36 }); k.use(LINING); k.lathe([[0.1, 0.15], [0.19, 0.092], [0.255, -0.005], [0.29, -0.2], [0.32, -0.5], [0.35, -0.82]], 22, { a0: PI * 0.64, a1: PI * 2.36 }); }, 0, 0, [1, 1, 0.68]);
  k.use(DARK); k.at(0, 0.13, -0.03, 0, () => k.lathe([[0.125, 0], [0.15, 0.03], [0.12, 0.065]], 16, { a0: PI * 0.7, a1: PI * 2.3 }), 0.12, 0, [1, 1, 0.8]); k.use(F.brass); for (let i = 0; i < 4; i++) k.ball(-0.13 - i * 0.012, -0.05 - i * 0.14, 0.185 + i * 0.012, 0.015, 7);
};
/** Round two people. It meets, just. */
export const coatTwo = (k) => {
  k.at(0, 0, 0, 0, () => { k.use(GOOD); k.lathe([[0.4, -0.8], [0.385, -0.5], [0.37, -0.2], [0.33, 0.02], [0.24, 0.1]], 26); k.use(LINING); k.lathe([[0.23, 0.095], [0.32, 0.01], [0.36, -0.2], [0.375, -0.5], [0.39, -0.8]], 26); }, 0, 0, [1.38, 1, 0.62]);
  k.use(F.brass); for (let i = 0; i < 5; i++) k.ball(0.02, -0.02 - i * 0.14, 0.225 + i * 0.005, 0.018, 7); k.use(PAPER); for (let i = 0; i < 8; i++) k.at(0, -0.02 - i * 0.1, -0.24, 0, () => k.box(0, 0, 0, 0.05, 0.012, 0.006), 0, i % 2 ? 0.5 : -0.4);
};
/** Folded, for carrying. */
export const coatFolded = (k) => { k.use(GOOD); k.rbox(0, 0.04, 0, 0.46, 0.08, 0.3, 0.035, true); k.rbox(0.02, 0.11, 0.01, 0.42, 0.07, 0.27, 0.035, true); k.use(LINING); k.rbox(0.02, 0.15, -0.09, 0.4, 0.02, 0.07, 0.008); k.use(F.brass); for (let i = 0; i < 4; i++) k.ball(-0.14 + i * 0.09, 0.152, 0.07, 0.014, 6); };
/** Two hooks by one front door, and a name on each. */
export const pegs = (k) => { for (const s of [-1, 1]) k.at(s * 1.18, 0, 0, 0, () => { k.use(tint(F.wood, '#5b3d29')); k.rbox(0, 1.98, 0.03, 0.3, 0.12, 0.03, 0.01, true); k.use(F.brass); k.tube([[0, 1.97, 0.04], [0, 1.95, 0.12], [0, 2.0, 0.145]], 0.011, 6, { smooth: 3 }); k.ball(0, 2.0, 0.145, 0.016, 7); k.box(s * 0.085, 1.99, 0.048, 0.08, 0.035, 0.006); }); };
export const shears = (k) => { k.use(F.steel); for (const s of [-1, 1]) k.at(0, 0, 0, 0, () => k.tri3([-0.012 * s, 0, 0], [0.014 * s, 0.02, 0], [0.004 * s, 0.17, 0]), 0, s * 0.22); k.use(F.iron); for (const s of [-1, 1]) k.at(s * 0.035, -0.06, 0, 0, () => k.ring(0.03, 0.008, 12, 5)); };

/* ------------------------------------------------------------ the one about the bishop */

const hatAt = (k, y, c = '#dccb9f') => { k.use(cloth(c)); k.at(0, y, 0, 0, () => k.lathe([[0.02, 0.006], [0.165, 0], [0.172, 0.012], [0.105, 0.022], [0.1, 0.12], [0.07, 0.135], [0, 0.125]], 20)); k.use(cloth('#7d2430')); k.at(0, y, 0, 0, () => k.lathe([[0.1065, 0.024], [0.104, 0.055]], 20)); };
export const hat = (k) => hatAt(k, 0);
/** Hung on one finger: in the hand's own frame, where the fingertips are down. */
export const hatFinger = (k) => k.at(0, -0.085, 0.02, 0, () => hatAt(k, 0), Math.PI);
/** Table Three. A chair, and what was left on it. */
export const hatChair = (k) => { chair(k, 'round', '#8a4a34'); k.at(0, 0.9, -0.235, 0, () => hatAt(k, 0), -0.18, 0, 1.12); };
export const seatA = (k) => chair(k, 'ladder', '#7a5033'), seatB = (k) => chair(k, 'round', '#5f6d58'), stool = (k) => chair(k, 'stool', '#8a6240'), round = (k) => chair(k, 'round', '#8a4a34');
export const box = (k) => { k.use(tint(F.wood, '#96704a')); k.rbox(0, 0.14, 0, 0.92, 0.28, 0.72, 0.012, true); k.use(tint(F.wood, '#6b4c33')); for (const z of [-0.365, 0.365]) for (const y of [0.07, 0.21]) k.rbox(0, y, z, 0.94, 0.05, 0.02, 0.006, true); k.use(PAPER); k.box(0, 0.14, 0.378, 0.4, 0.1, 0.004); k.use(INK); for (let i = 0; i < 5; i++) k.box(-0.14 + i * 0.07, 0.14, 0.381, 0.035, 0.05, 0.003); };
/** A mitre, out of the old lining of a good coat. Sits on the head bone. */
export const mitre = (k) => { k.use(LINING); k.at(0, 0, 0, 0, () => k.lathe([[0.1, 0], [0.125, 0.12], [0.1, 0.22], [0.0, 0.34]], 14), 0, 0, [1.05, 1, 0.9]); k.use(paint('#d8b46a', 0.4)); k.at(0, 0, 0, 0, () => k.lathe([[0.107, 0], [0.114, 0.035]], 16), 0, 0, [1.06, 1, 0.92]); k.box(0, 0.17, 0.108, 0.022, 0.26, 0.01); k.box(0, 0.2, 0.111, 0.11, 0.022, 0.01); };
/** ONE NIGHT ONLY. That's meant to be a bishop. */
export const bill = (k) => { k.use(PAPER); k.box(0, 0, 0.003, 0.42, 0.58, 0.006); k.use(INK); k.box(0, 0.23, 0.012, 0.3, 0.045, 0.003); k.box(0, 0.165, 0.012, 0.22, 0.022, 0.003); k.box(0, -0.2, 0.012, 0.32, 0.022, 0.003); k.box(0, -0.24, 0.012, 0.2, 0.018, 0.003); k.use(paint('#7d2430')); k.at(0, -0.02, 0.012, 0, () => { k.tri3([-0.07, 0, 0.002], [0.07, 0, 0.002], [0, 0.13, 0.002]); k.quad([-0.055, -0.06, 0.002], [0.055, -0.06, 0.002], [0.07, 0, 0.002], [-0.07, 0, 0.002]); }); k.use(INK); k.box(0.1, 0.03, 0.013, 0.014, 0.12, 0.003); };
/** The hat, on a nail, with a card: WHOSE? */
export const hatNail = (k) => { k.use(F.iron); k.tube([[0, 0.05, 0], [0, 0.05, 0.12]], 0.008, 5); k.at(0, 0.02, 0.1, 0, () => hatAt(k, -0.02), 1.2); k.use(PAPER); k.at(0.02, -0.2, 0.02, 0, () => { k.box(0, 0, 0, 0.2, 0.09, 0.004); k.use(INK); for (let i = 0; i < 5; i++) k.box(-0.07 + i * 0.035, 0, 0.004, 0.018, 0.045, 0.003); }, 0, 0.08); };

/* ------------------------------------------------------------ what is left by the crates */

const tinAt = (k, x, y, z, a = 0, s = 1) => k.at(x, y, z, a, () => { k.use(tint(F.steel, '#9aa39e')); k.lathe([[0.062, 0], [0.066, 0.006], [0.066, 0.15], [0.05, 0.17], [0.018, 0.18], [0.016, 0.21], [0, 0.21]], 14); k.use(paint('#2f6f86', 0.45)); k.lathe([[0.0672, 0.03], [0.0672, 0.115]], 14); k.use(PAPER); k.box(0, 0.075, 0.066, 0.05, 0.04, 0.005); }, 0, 0, s);
export const tin = (k) => tinAt(k, 0, 0, 0, 0, 1.6);
/** With a name on it. */
export const tinSigned = (k) => { tin(k); k.use(PAPER); k.at(0, 0.18, 0.13, 0, () => { k.box(0, 0, 0, 0.22, 0.13, 0.004); k.use(INK); k.box(0, 0.012, 0.004, 0.12, 0.018, 0.003); k.box(0.01, -0.02, 0.004, 0.07, 0.01, 0.003); }, -0.15, 0.1); };
/** Washed, every one. */
export const tins = (k) => { [[-0.2, 0, 0], [-0.03, 0, 0.04], [0.15, 0, -0.01], [-0.11, 0.2, 0.02], [0.06, 0.2, 0.02], [-0.02, 0.4, 0.02]].forEach(([x, y, z], i) => tinAt(k, x, y, z, i * 0.7)); };
export const crateTwo = (k) => { k.use(tint(F.wood, '#8f6a45')); k.rbox(0, 0.2, 0, 0.6, 0.4, 0.46, 0.012, true); k.use(tint(F.wood, '#6b4c33')); for (const z of [-0.235, 0.235]) for (const y of [0.09, 0.31]) k.rbox(0, y, z, 0.62, 0.07, 0.02, 0.006, true); k.use(cloth('#4d6a52')); k.rbox(0, 0.415, 0, 0.5, 0.04, 0.38, 0.016, true); };

/* ------------------------------------------------------------ two tables */

/** A small table on the pavement, laid for two; one: laid for one. */
const laid = (n, c) => (k) => {
  plankTable(k, 1.0, 0.72, '#7f5636'); k.use(cloth(c)); k.rbox(0, 0.778, 0, 1.06, 0.014, 0.78, 0.005); for (const s of [-1, 1]) k.box(0, 0.69, s * 0.392, 1.06, 0.17, 0.006);
  for (const s of n > 1 ? [-1, 1] : [-1]) { plate(k, s * 0.3, 0.786, 0, 0.13, '#e9e2d2'); k.use(paint('#a5532f')); k.at(s * 0.3, 0.8, 0, 0, () => k.lathe([[0.07, 0.004], [0, 0.006]], 12)); mug(k, s * 0.3 + 0.02, 0.786, 0.24); k.use(F.steel); k.box(s * 0.3 - s * 0.02, 0.79, -0.2, 0.17, 0.005, 0.016); }
  candle(k, 0, 0.786, 0, 0.17); k.with({ lit: 255, glow: 20 }, () => { k.use(paint('#ffce7a')); k.at(0, 1.0, 0, 0, () => k.lathe([[0.004, 0], [0.013, 0.02], [0, 0.055]], 7)); });
};
export const tableC = laid(2, '#e6dfcf'), tableP = laid(2, '#b9cabf'), tableC1 = laid(1, '#e6dfcf'), tableP1 = laid(1, '#b9cabf');
const bare = (c) => (k) => { plankTable(k, 1.0, 0.72, '#7f5636'); k.use(cloth(c)); k.rbox(0, 0.778, 0, 1.06, 0.014, 0.78, 0.005); for (const s of [-1, 1]) k.box(0, 0.69, s * 0.392, 1.06, 0.17, 0.006); };
/** The same, between suppers. */
export const bareC = bare('#e6dfcf'), bareP = bare('#b9cabf');
export const chairC = (k) => chair(k, 'arm'), chairP = (k) => chair(k, 'round', '#c9a24a');
/** The Colonel: a coat on a chair, and a hat on the coat. */
export const colonel = (k) => { chair(k, 'arm'); k.at(0, 1.36, -0.12, 0, () => { shellOf(k, '#33405c'); k.use(F.brass); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.ball(s * 0.06, -0.2 - i * 0.12, 0.125, 0.016, 6); for (const s of [-1, 1]) k.rbox(s * 0.2, -0.1, 0, 0.12, 0.03, 0.12, 0.01, true); }); k.use(tint(F.wood, '#8a6240')); k.tube([[0, 0.45, -0.12], [0, 1.42, -0.12]], 0.016, 6); k.use(F.black); k.at(0, 1.4, -0.12, 0.2, () => k.lathe([[0.02, 0.006], [0.17, 0], [0.175, 0.012], [0.1, 0.02], [0.105, 0.2], [0, 0.2]], 18), 0, 0.1); };
const shellOf = (k, c) => { k.at(0, 0, 0, 0, () => { k.use(cloth(c)); k.lathe([[0.27, -0.92], [0.24, -0.6], [0.21, -0.4], [0.235, -0.18], [0.19, -0.07], [0.07, 0.0]], 18); }, 0, 0, [1.05, 1, 0.55]); for (const s of [-1, 1]) k.tube([[s * 0.2, -0.1, 0], [s * 0.3, -0.34, 0.04], [s * 0.3, -0.62, 0.16]], [0.06, 0.06, 0.055], 8, { smooth: 3, caps: true }); };
/** Somebody's shawl, over the back of a chair, just as it was left. */
export const shawl = (k) => { chair(k, 'round', '#c9a24a'); k.use(cloth('#8c5a86')); k.tube([[-0.24, 0.62, -0.2], [-0.2, 0.86, -0.25], [0, 0.96, -0.27], [0.2, 0.86, -0.25], [0.25, 0.6, -0.17]], [0.05, 0.07, 0.06, 0.07, 0.05], 8, { smooth: 4, caps: true }); k.quad([-0.22, 0.5, -0.3], [0.22, 0.46, -0.3], [0.2, 0.9, -0.29], [-0.2, 0.9, -0.29]); k.quad([0.22, 0.46, -0.305], [-0.22, 0.5, -0.305], [-0.2, 0.9, -0.295], [0.2, 0.9, -0.295]); for (let i = 0; i < 9; i++) k.box(-0.2 + i * 0.05, 0.46, -0.302, 0.008, 0.07, 0.004); };

/* ------------------------------------------------------------ the bell */

/** What Ione practises on. */
export const littleBell = (k) => { k.use(tint(F.wood, '#6a4a34')); for (const s of [-1, 1]) k.rbox(s * 0.17, 0.2, 0, 0.035, 0.4, 0.05, 0.008, true); k.rbox(0, 0.41, 0, 0.42, 0.035, 0.06, 0.008, true); k.rbox(0, 0.015, 0, 0.44, 0.03, 0.2, 0.008, true); k.use(F.oldbrass); k.at(0, 0.13, 0, 0, () => k.lathe([[0.115, 0], [0.1, 0.03], [0.075, 0.13], [0.05, 0.21], [0, 0.23]], 16)); };
export const dropped = (k) => { k.use(F.steel); k.at(0, 0.012, 0, 0.5, () => k.box(0, 0, 0, 0.025, 0.012, 0.24)); k.use(tint(F.wood, '#8a6240')); k.at(-0.075, 0.014, -0.14, 0.5, () => k.rbox(0, 0, 0, 0.03, 0.026, 0.09, 0.008, true)); };

/* ------------------------------------------------------------ the window */

const GW = 0.78, GH = 1.0;
/** You see glass by its edges, and by what slides across it. The rest is left out. */
const glassAt = (k, y0) => { const e = paint('#bfe3df', 0.12); k.use(e); for (const s of [-1, 1]) k.box(s * GW / 2, y0 + GH / 2, 0, 0.022, GH, 0.016); for (const y of [0, GH]) k.box(0, y0 + y, 0, GW, 0.022, 0.016); k.use(paint('#eef8f7', 0.08)); for (const [x, w] of [[-0.12, 0.05], [0.0, 0.1], [0.2, 0.03]]) for (const z of [0.004, -0.004]) { const q = [[x - 0.16, y0 + 0.2, z], [x - 0.16 + w, y0 + 0.2, z], [x + 0.12 + w, y0 + GH - 0.2, z], [x + 0.12, y0 + GH - 0.2, z]]; k.quad(...(z > 0 ? q : q.reverse())); } };
export const pane = (k) => glassAt(k, 0);
/** Leaning on something. */
export const paneLean = (k) => k.at(0, 0, 0, 0, () => glassAt(k, 0), -0.2);
export const shards = (k) => { const r = k.rng; for (let i = 0; i < 19; i++) { const a = r.next() * 6.3, d = Math.sqrt(r.next()) * 0.75, s = 0.05 + r.next() * 0.13; k.use(paint(i % 3 ? '#bfe3df' : '#f2fbfa', 0.1)); k.at(Math.cos(a) * d, 0.012 + r.next() * 0.02, Math.sin(a) * d, r.next() * 6, () => { k.tri3([-s, 0, 0], [s * 0.8, 0, s * 0.3], [0, 0.02, -s]); k.tri3([0, 0.02, -s], [s * 0.8, 0, s * 0.3], [-s, 0, 0]); }); } };
/** A card over a hole, four tacks, and something in pencil that you can't make out from the street. */
export const card = (k) => { k.use(paint('#17191b', 0.9)); k.box(0, 0, 0.0, 0.8, 0.86, 0.004); k.use(paint('#b08d5e', 0.95)); k.at(0.02, 0, 0.012, 0, () => { k.box(0, 0, 0, 0.7, 0.74, 0.008); k.use(F.iron); for (const x of [-0.31, 0.31]) for (const y of [-0.33, 0.33]) k.ball(x, y, 0.008, 0.012, 5); k.use(INK); [[0.18, 0.34], [0.09, 0.42], [-0.02, 0.26]].forEach(([y, w]) => k.box(0, y, 0.006, w, 0.014, 0.003)); k.box(0, -0.19, 0.006, 0.2, 0.01, 0.003); }, 0, 0.05); };
/** The card by itself. */
export const cardLoose = (k) => { k.use(paint('#c39a63', 0.95)); k.box(0, 0, 0, 0.5, 0.54, 0.01); k.use(INK); for (const s of [-1, 1]) [[0.13, 0.26], [0.05, 0.34], [-0.04, 0.2]].forEach(([y, w]) => k.box(0, y, s * 0.007, w, 0.018, 0.003)); };
/** The other way round, and answered. */
export const cardTurned = (k) => { k.use(paint('#17191b', 0.9)); k.box(0, 0, 0, 0.8, 0.86, 0.004); k.use(paint('#c8a673', 0.95)); k.at(0, 0, 0.012, 0, () => { k.box(0, 0, 0, 0.7, 0.74, 0.008); k.use(F.iron); for (const x of [-0.31, 0.31]) for (const y of [-0.33, 0.33]) k.ball(x, y, 0.008, 0.012, 5); k.use(paint('#7d2430', 0.9)); for (let i = 0; i < 5; i++) k.box(-0.2 + i * 0.1, 0.03, 0.006, 0.055, 0.17, 0.003); k.box(0.12, -0.2, 0.006, 0.07, 0.09, 0.003); }, 0, -0.04); };
/** New glass, a little crooked. */
export const paneIn = (k) => k.at(0, -GH / 2, 0.012, 0, () => glassAt(k, 0), 0, 0.03, [0.98, 0.84, 1]);
export const paneNeat = (k) => k.at(0, -GH / 2 + 0.08, 0.012, 0, () => glassAt(k, 0), 0, 0, [0.98, 0.84, 1]);
/** Against the wall: the foot 1.15 m out from it, the top just under the sill. */
export const ladder = (k) => { const H = 4.35, z0 = 1.15, z1 = 0.16; k.use(tint(F.wood, '#a07a4c')); for (const s of [-1, 1]) k.tube([[s * 0.2, 0, z0], [s * 0.17, H, z1]], 0.026, 6, { caps: true }); for (let i = 1; i < 14; i++) { const u = i / 14, y = H * u, z = z0 + (z1 - z0) * u; k.tube([[-0.2 + 0.03 * u, y, z], [0.2 - 0.03 * u, y, z]], 0.017, 6); } };
