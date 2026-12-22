/**
 * Things people hold and use. Each is built once with the city's kit and drawn with the city's own material,
 * so a prop costs one small draw and no new shader. Animation clips name them: prop: { R: 'hammer', L: 'file', B: 'crate' }.
 *
 * Frames.  L, R: the hand's own: the palm is the origin, +z runs along a gripped shaft towards the thumb, -y towards
 *          the fingertips, and `o` (-1 left hand, +1 right) is the x that points out of the palm.
 *          B: the body's: +z ahead, y up from the ground, x to its left. For things held in both arms or pushed.
 * A name may carry a colour: 'umbrella:#7a3f4a'. To add a prop, add an entry to HELD; nothing else needs to know.
 */
import * as THREE from 'three';
import { Kit, F, tint } from '../city/kit.js';
import { cutThing, use } from './cut.js';
import { SETS } from './sets.js';

const PI = Math.PI;
/** Build a shaft's parts standing up (y) and lay them along the grip. */
const shaft = (k, fn) => k.at(0, 0, 0, 0, fn, PI / 2);
/** Build on the open palm: y out of it, z towards the fingertips. */
const palm = (k, o, fn) => { const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -o), new THREE.Vector3(o, 0, 0), new THREE.Vector3(0, -1, 0)); k.stack.push(k.m.clone()); k.m.multiply(m); k._frame(); fn(); k.m = k.stack.pop(); k._frame(); };
/** Hanging from the hand like a pail: y up, z the way the thumb points. */
const hang = (k, fn) => fn();
const WOOD = tint(F.wood, '#8a6240'), DARK = tint(F.wood, '#5b3d29'), PAPER = tint(F.paint, '#ece2c8', { r: 0.95 }), BUN = tint(F.paint, '#c08a4a', { r: 0.8 });
const cloth = (c) => tint(F.cloth, c);

export const HELD = {
  hammer: (k) => shaft(k, () => { k.use(WOOD); k.lathe([[0.012, -0.1], [0.016, -0.06], [0.012, 0.05], [0.011, 0.2]], 8); k.use(F.steel); k.at(0, 0.2, 0, 0, () => { k.lathe([[0.02, -0.05], [0.023, -0.045], [0.018, -0.015], [0.02, 0.015], [0.026, 0.045], [0.026, 0.06], [0, 0.062]], 10); k.lathe([[0, -0.052], [0.02, -0.05]], 10); }, PI / 2); }),
  file: (k) => shaft(k, () => { k.use(WOOD); k.lathe([[0, -0.07], [0.014, -0.065], [0.016, -0.02], [0.01, 0.045]], 8); k.use(F.steel); k.box(0, 0.19, 0, 0.034, 0.32, 0.012, 'lrtfk'); }),
  saw: (k) => shaft(k, () => { k.use(WOOD); k.box(0, -0.02, 0, 0.022, 0.12, 0.07); k.use(F.steel); k.quad([0, 0.04, 0.05], [0, 0.42, 0.02], [0, 0.42, -0.03], [0, 0.04, -0.06]); k.quad([0, 0.04, -0.06], [0, 0.42, -0.03], [0, 0.42, 0.02], [0, 0.04, 0.05]); }),
  spanner: (k) => shaft(k, () => { k.use(F.steel); k.box(0, 0.04, 0, 0.014, 0.24, 0.02, 'lrtfk'); k.at(0, 0.18, 0, PI / 2, () => k.ring(0.024, 0.01, 10, 5, -PI * 0.2, PI * 1.2)); k.at(0, -0.09, 0, PI / 2, () => k.ring(0.018, 0.008, 10, 5)); }),
  cog: (k, o) => k.at(o * 0.03, -0.05, 0.03, PI / 2, () => { k.use(F.brass); k.gear(0.075, 14, 0.02, { spokes: 5 }); }),
  oilcan: (k) => hang(k, () => { k.at(0, -0.12, 0, 0, () => { k.use(F.copper); k.lathe([[0.06, 0], [0.065, 0.015], [0.062, 0.09], [0.015, 0.15], [0.013, 0.17]], 12); k.tube([[0, 0.16, 0], [0, 0.21, 0.05], [0, 0.23, 0.17]], [0.012, 0.009, 0.004], 6, { smooth: 2 }); k.tube([[0, 0.09, -0.06], [0, 0.14, -0.08], [0, 0.13, -0.02]], 0.007, 5, { smooth: 2 }); }); }),
  rag: (k, o) => palm(k, o, () => { k.use(cloth('#d8c79f')); for (const [x, z, a] of [[0, 0, 0.1], [0.04, 0.03, 0.9], [-0.035, 0.02, 1.8]]) k.at(x, 0.012, z, a, () => k.rbox(0, 0, 0, 0.1, 0.022, 0.08, 0.01, true), a * 0.1); k.quad([-0.05, 0, -0.03], [0.05, 0, -0.03], [0.06, -0.05, -0.1], [-0.04, -0.06, -0.11]); k.quad([-0.04, -0.06, -0.11], [0.06, -0.05, -0.1], [0.05, 0, -0.03], [-0.05, 0, -0.03]); }),
  pot: (k, o) => palm(k, o, () => k.at(0, 0.02, 0.02, 0, () => { k.use(F.brass); k.lathe([[0, 0], [0.05, 0], [0.085, 0.05], [0.08, 0.11], [0.045, 0.15], [0.05, 0.19], [0.062, 0.2]], 14); })),
  // a balance, hung from the hand by its ring (keep the thumb pointing ahead and the fingers down)
  scales: (k) => { k.use(F.brass); k.at(0, -0.02, 0, 0, () => { k.ring(0.022, 0.005, 10, 4); k.tube([[0, -0.02, 0], [0, -0.09, 0]], 0.006, 5); k.tube([[-0.16, -0.09, 0], [0, -0.075, 0], [0.16, -0.09, 0]], 0.006, 5, { smooth: 2 }); for (const s of [-1, 1]) { for (const a of [0, 2.1, 4.2]) k.tube([[s * 0.16, -0.09, 0], [s * 0.16 + Math.cos(a) * 0.055, -0.25, Math.sin(a) * 0.055]], 0.002, 3); k.at(s * 0.16, -0.27, 0, 0, () => k.lathe([[0, 0], [0.04, 0.004], [0.062, 0.022], [0.058, 0.022], [0.038, 0.008], [0, 0.006]], 12)); } k.use(F.steel); k.cyl(-0.16, -0.265, 0, 0.018, 0.016, 0.03, 8); k.use(F.copper); k.at(0.16, -0.255, 0, 0.4, () => k.gear(0.026, 8, 0.012, { spokes: 0 }), PI / 2); }); },
  parcel: (k, o) => palm(k, o, () => { k.at(0, 0.055, 0.02, 0, () => { k.use(tint(F.paint, '#b08d5e', { r: 0.95 })); k.rbox(0, 0, 0, 0.18, 0.1, 0.13, 0.008, true); k.use(cloth('#e0cfa4')); k.box(0, 0, 0, 0.184, 0.104, 0.01, 'lrtbfk'); k.box(0, 0, 0, 0.01, 0.104, 0.134, 'lrtbfk'); for (const s of [-1, 1]) k.at(s * 0.018, 0.058, 0, 0, () => k.ring(0.016, 0.003, 8, 4), PI / 2 * 0.7); }); }),
  coin: (k, o) => k.at(o * 0.025, -0.075, 0.02, 0.5, () => { k.use(F.brass); k.cyl(0, 0, 0, 0.014, 0.014, 0.003, 10); }, PI / 2),
  ledger: (k, o) => palm(k, o, () => book(k, '#4d6a52', 0.17, 0.24)),
  book: (k, o) => palm(k, o, () => book(k, '#7a3a34', 0.14, 0.2)),
  pad: (k, o) => palm(k, o, () => { k.use(WOOD); k.rbox(0.02, 0.012, 0.03, 0.27, 0.012, 0.34, 0.004, true); k.use(PAPER); k.box(0.02, 0.02, 0.03, 0.235, 0.004, 0.3, 't'); k.use(F.black); for (const p of [[[-0.05, 0.023, 0.1], [0.0, 0.023, 0.13], [0.07, 0.023, 0.1]], [[-0.05, 0.023, 0.1], [-0.05, 0.023, -0.02], [0.07, 0.023, -0.02], [0.07, 0.023, 0.1]], [[0.01, 0.023, -0.02], [0.01, 0.023, 0.05]]]) k.tube(p, 0.0016, 3); k.use(F.steel); k.box(0.02, 0.026, 0.19, 0.07, 0.012, 0.02); }),
  pencil: (k, o) => tip(k, o, () => { k.use(tint(F.wood, '#b5552e')); k.tube([[0, -0.05, 0], [0, 0.07, 0]], 0.005, 5, { caps: true }); k.use(F.black); k.tube([[0, -0.05, 0], [0, -0.062, 0]], [0.004, 0.001], 5); }),
  chalk: (k, o) => tip(k, o, () => { k.use(F.white); k.tube([[0, -0.03, 0], [0, 0.025, 0]], 0.008, 6, { caps: true }); }),
  needle: (k, o) => tip(k, o, () => { k.use(F.steel); k.tube([[0, -0.045, 0], [0, 0.03, 0]], 0.0022, 4); k.use(tint(F.paint, '#b03a34')); k.tube([[0, 0.03, 0], [0.03 * o, 0.05, 0.03], [0.09 * o, 0.0, 0.05], [0.16 * o, -0.02, 0.03]], 0.0016, 3, { smooth: 3 }); }),
  sock: (k, o) => palm(k, o, () => { k.use(cloth('#7d4a5c')); k.at(0, 0.02, 0.02, 0, () => { k.lathe([[0.03, -0.1], [0.042, -0.06], [0.044, 0.02], [0.04, 0.09], [0.036, 0.09], [0.03, 0.0]], 10); }, PI / 2 * 0.86); k.at(0, 0.02, 0.1, 0, () => k.ball(0, 0, 0, 0.045, 9)); k.use(cloth('#d2c3a0')); k.at(0, 0.055, 0.1, 0, () => k.rbox(0, 0, 0, 0.045, 0.01, 0.045, 0.004)); }),
  broom: (k) => shaft(k, () => { k.use(WOOD); k.tube([[0, 0.12, 0], [0, -0.98, 0]], 0.013, 7, { caps: true }); k.use(DARK); k.at(0, -1.0, 0, 0, () => { k.rbox(0, 0, 0, 0.3, 0.045, 0.055, 0.012, true); k.use(cloth('#b08a4a')); for (const z of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -0.125 + i * 0.05; k.quad([x - 0.03, -0.17, z * 0.045], [x + 0.03, -0.17, z * 0.045], [x + 0.025, -0.02, z * 0.02], [x - 0.025, -0.02, z * 0.02]); k.quad([x + 0.03, -0.17, z * 0.045], [x - 0.03, -0.17, z * 0.045], [x - 0.025, -0.02, z * 0.02], [x + 0.025, -0.02, z * 0.02]); } }); }),
  can: (k, o, pour) => { if (pour) { k.use(tint(F.glass, '#a9c4cc')); for (const [x, d] of [[-0.014, 0.0], [0.012, 0.02], [0, 0.04]]) k.tube([[x, -0.05, 0.36], [x * 1.6, -0.16, 0.5 + d], [x * 2, -0.42, 0.5 + d], [x * 2, -0.62, 0.42 + d]], [0.003, 0.0045, 0.004, 0.003], 4, { smooth: 2 }); } k.use(F.verdigris); k.at(0, -0.3, 0.02, 0, () => { k.lathe([[0, 0], [0.105, 0], [0.11, 0.02], [0.1, 0.2], [0.075, 0.215], [0.06, 0.215]], 14); k.tube([[0, 0.05, 0.09], [0, 0.13, 0.2], [0, 0.24, 0.29]], [0.02, 0.016, 0.012], 7); k.use(F.oldbrass); k.at(0, 0.25, 0.3, 0, () => k.lathe([[0.014, -0.02], [0.042, 0.03], [0, 0.035]], 10), PI / 4); k.use(F.verdigris); k.tube([[0, 0.12, -0.1], [0, 0.26, -0.13], [0, 0.305, -0.02], [0, 0.22, 0.07]], 0.01, 6, { smooth: 3 }); }); },
  bag: (k, o) => palm(k, o, () => { k.use(tint(F.paint, '#c9ab78', { r: 0.95 })); k.at(0, 0.0, 0.02, 0, () => { k.lathe([[0.03, 0], [0.045, 0.02], [0.05, 0.09], [0.055, 0.14], [0.05, 0.135], [0.042, 0.06]], 9); k.use(BUN); k.lathe([[0.043, 0.1], [0, 0.115]], 9); }); }),
  mug: (k, o) => shaft(k, () => { k.at(o * 0.035, -0.055, 0, 0, () => { k.use(F.steel); k.lathe([[0, 0], [0.04, 0], [0.037, 0.105], [0.043, 0.112], [0.035, 0.105], [0.034, 0.08]], 11); k.use(tint(F.paint, '#6a4326', { r: 0.2 })); k.lathe([[0.034, 0.086], [0, 0.086]], 11); }); }),
  bun: (k, o) => palm(k, o, () => { k.use(BUN); k.at(0, 0.035, 0.03, 0, () => { k.ball(0, 0, 0, 0.045, 9, 0.72); k.use(tint(F.paint, '#e8d6ac')); k.box(0, 0.034, 0, 0.05, 0.003, 0.008, 't'); k.box(0, 0.034, 0, 0.008, 0.003, 0.05, 't'); }); }),
  umbrella: (k, o, c = '#48606d') => shaft(k, () => { k.use(DARK); k.tube([[0, 0.66, 0], [0, -0.1, 0]], 0.009, 6); k.tube([[0, -0.1, 0], [0, -0.15, -0.012], [0, -0.16, -0.04], [0, -0.13, -0.055]], 0.011, 6, { smooth: 2 }); k.use(cloth(c)); k.at(0, 0.66, 0, 0, () => { const p = [[0.5, -0.2], [0.42, -0.1], [0.27, -0.025], [0.12, 0.01], [0, 0.02]]; k.lathe(p, 8); k.lathe(p.map(([r, y]) => [r, y - 0.006]).reverse(), 8); }); k.use(F.brass); k.at(0, 0.67, 0, 0, () => k.lathe([[0.012, 0], [0.006, 0.05], [0, 0.07]], 6)); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.ball(Math.cos(a) * 0.5, 0.458, Math.sin(a) * 0.5, 0.009, 5); } }),
  lightpole: (k) => shaft(k, () => { k.use(DARK); k.tube([[0, 2.35, 0], [0, -0.45, 0]], [0.011, 0.015], 6, { caps: true }); k.use(F.brass); k.at(0, 2.35, 0, 0, () => { k.lathe([[0.016, -0.04], [0.026, 0.02], [0.018, 0.06], [0.02, 0.075]], 8); k.tube([[0, 0.0, 0], [0, 0.05, 0.05], [0, 0.1, 0.045]], 0.006, 5, { smooth: 2 }); k.use(tint(F.paint, '#ffce7a')); k.with({ glow: 28, lit: 255 }, () => k.lathe([[0.004, 0.07], [0.018, 0.1], [0.012, 0.13], [0, 0.17]], 7)); }); }),
  key: (k) => shaft(k, () => { k.use(F.brass); k.at(0, 0, 0, PI / 2, () => { k.at(0, -0.02, 0, 0, () => k.ring(0.045, 0.011, 14, 5)); k.tube([[0, 0.03, 0], [0, 0.2, 0]], 0.011, 6); k.box(0.022, 0.18, 0, 0.034, 0.022, 0.012); k.box(0.02, 0.145, 0, 0.03, 0.016, 0.012); }); }),
  lantern: (k) => { k.use(F.iron); k.at(0, -0.04, 0, 0, () => { k.ring(0.04, 0.005, 12, 4, 0, PI); k.at(0, -0.25, 0, 0, () => { k.lathe([[0.06, 0], [0.065, 0.02], [0.05, 0.03]], 8); k.lathe([[0.066, 0.17], [0.05, 0.19], [0.02, 0.25], [0, 0.25]], 8); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; k.tube([[Math.cos(a) * 0.055, 0.02, Math.sin(a) * 0.055], [Math.cos(a) * 0.055, 0.18, Math.sin(a) * 0.055]], 0.005, 4); } k.use(tint(F.paint, '#ffce7a')); k.with({ glow: 28, lit: 220 }, () => k.lathe([[0.03, 0.03], [0.036, 0.1], [0.02, 0.16]], 8)); }); }); },
  flowers: (k) => shaft(k, () => { k.use(tint(F.paint, '#e8dcc0', { r: 0.95 })); k.lathe([[0.012, -0.12], [0.03, 0.02], [0.075, 0.14], [0.07, 0.13], [0.02, 0.0]], 8); posy(k, 0.17, 0.05); }),
  watch: (k, o) => palm(k, o, () => { k.at(0, 0.012, 0.03, 0, () => { k.use(F.brass); k.lathe([[0, 0], [0.032, 0.002], [0.035, 0.009], [0.03, 0.013]], 14); k.use(F.white); k.lathe([[0.03, 0.0125], [0, 0.0125]], 14); k.use(F.black); k.box(0.005, 0.0135, 0.006, 0.003, 0.001, 0.022, 't', 0.5); k.use(F.brass); k.tube([[0, 0.005, -0.035], [0.02, -0.01, -0.09], [0.0, -0.05, -0.13]], 0.003, 4, { smooth: 2 }); }); }),
  letter: (k, o) => palm(k, o, () => { k.use(PAPER); k.at(0, 0.012, 0.05, 0, () => { k.quad([-0.07, 0, 0.09], [0.07, 0, 0.09], [0.07, 0.012, -0.08], [-0.07, 0.012, -0.08]); k.quad([-0.07, 0.012, -0.08], [0.07, 0.012, -0.08], [0.07, 0, 0.09], [-0.07, 0, 0.09]); k.use(F.black); for (let i = 0; i < 6; i++) k.box(0, 0.0035 + (5 - i) * 0.0014, 0.06 - i * 0.022, 0.1 - (i % 3) * 0.02, 0.0015, 0.004, 't'); }); }),
  spyglass: (k) => shaft(k, () => { k.use(F.brass); k.lathe([[0.02, -0.12], [0.02, 0.0], [0.024, 0.005], [0.024, 0.11], [0.03, 0.115], [0.03, 0.24], [0.034, 0.25], [0, 0.245]], 12); k.use(F.black); k.lathe([[0, -0.121], [0.018, -0.121]], 10); }),
  concertina: (k, o) => { k.at(o * 0.07, 0, 0, 0, () => { k.use(tint(F.wood, '#6b2f2a')); const e = (x) => k.at(x, 0, 0, o > 0 ? PI / 2 : -PI / 2, () => k.lathe([[0.085, -0.022], [0.092, -0.018], [0.092, 0.018], [0.085, 0.022], [0, 0.022]], 6), PI / 2); e(0); k.use(F.brass); for (let i = 0; i < 5; i++) k.ball(-o * 0.03, -0.03 + (i % 2) * 0.02, -0.04 + i * 0.02, 0.006, 5); }); },
  fiddle: (k) => shaft(k, () => { k.use(tint(F.wood, '#9a5526')); k.box(0, 0.02, 0, 0.028, 0.24, 0.022); k.at(0, -0.28, 0, 0, () => { const p = []; for (const [y, r] of [[-0.17, 0.0], [-0.165, 0.06], [-0.12, 0.092], [-0.06, 0.075], [-0.01, 0.052], [0.04, 0.062], [0.09, 0.076], [0.15, 0.062], [0.175, 0]]) p.push([r, y]); const loop = [...p, ...p.slice(1, -1).reverse().map(([x, y]) => [-x, y])]; k.at(0, 0, 0, 0, () => k.extrude(loop, -0.02, 0.02)); }); k.use(F.black); k.box(0, -0.07, 0.024, 0.026, 0.38, 0.006); k.use(tint(F.wood, '#7a3f1c')); k.at(0, 0.155, 0, PI / 2, () => k.ring(0.014, 0.008, 9, 5)); }),
  bow: (k) => shaft(k, () => { k.use(DARK); k.tube([[0, -0.06, 0], [0, 0.3, 0.012], [0, 0.6, 0]], 0.006, 5, { smooth: 2 }); k.use(tint(F.paint, '#e8e0cc')); k.box(0, 0.27, -0.016, 0.006, 0.62, 0.002, 'lrfk'); }),
  stick: (k) => shaft(k, () => { k.use(WOOD); k.tube([[0, -0.08, 0], [0, 0.32, 0]], 0.009, 6, { caps: true }); }),
  reel: (k) => shaft(k, () => { k.use(WOOD); k.lathe([[0.012, -0.09], [0.012, 0.09]], 7); k.use(tint(F.paint, '#efe6d0')); k.lathe([[0.03, -0.045], [0.034, 0], [0.03, 0.045]], 10); }),
  hat: (k, o, c = '#5b4634') => palm(k, o, () => { k.use(cloth(c)); k.at(0, 0.02, 0.08, 0, () => k.lathe([[0.15, 0], [0.155, 0.008], [0.09, 0.02], [0.085, 0.1], [0.055, 0.12], [0, 0.118]], 16), 0.15); }),
  handbell: (k) => shaft(k, () => { k.use(WOOD); k.lathe([[0.011, -0.05], [0.014, 0], [0.01, 0.06]], 7); k.use(F.brass); k.at(0, -0.06, 0, 0, () => k.lathe([[0.012, 0], [0.03, -0.02], [0.036, -0.06], [0.055, -0.095], [0.05, -0.094], [0.03, -0.05]].reverse(), 12)); }),
  slate: (k, o) => palm(k, o, () => { k.use(WOOD); k.rbox(0, 0.012, 0.03, 0.22, 0.014, 0.28, 0.004, true); k.use(tint(F.paint, '#2f3437', { r: 0.9 })); k.box(0, 0.02, 0.03, 0.18, 0.004, 0.24, 't'); k.use(F.white); for (let i = 0; i < 7; i++) k.box(-0.06 + i * 0.018 + (i > 4 ? 0.01 : 0), 0.023, 0.08, 0.004, 0.001, 0.05, 't'); }),
  ladder: (k) => { k.use(WOOD); for (const y of [-0.34, 0]) k.box(0, y, 0.1, 0.03, 0.045, 2.5, 'lrtbfk'); for (let i = 0; i < 8; i++) k.box(0, -0.17, -1.02 + i * 0.32, 0.022, 0.34, 0.026, 'lrfk'); },
  // in both arms, or pushed: the body's frame, real metres
  crate: (k) => { k.at(0, 0.84, 0.36, 0, () => { k.use(tint(F.wood, '#96704a')); for (const s of [-1, 1]) { k.rbox(0, 0.13, s * 0.145, 0.44, 0.24, 0.02, 0.005, true); k.rbox(s * 0.215, 0.13, 0, 0.02, 0.24, 0.27, 0.005, true); } k.box(0, 0.02, 0, 0.42, 0.02, 0.28, 'lrtbfk'); k.use(tint(F.wood, '#7a5638')); for (const s of [-1, 1]) for (const z of [-1, 1]) k.rbox(s * 0.2, 0.13, z * 0.158, 0.05, 0.26, 0.012, 0.004, true); k.use(cloth('#c9b27c')); k.box(0, 0.2, 0, 0.4, 0.01, 0.26, 't'); k.use(tint(F.paint, '#b53d2c', { r: 0.5 })); for (let i = 0; i < 9; i++) k.ball(-0.14 + (i % 4) * 0.095, 0.225, -0.08 + ((i / 4) | 0) * 0.08, 0.04, 7); }); },
  package: (k) => { k.at(0, 0.945, 0.5, 0, () => { k.use(tint(F.paint, '#b08d5e', { r: 0.95 })); k.rbox(0, 0.065, 0, 0.26, 0.13, 0.19, 0.01, true); k.use(cloth('#e0cfa4')); k.box(0, 0.065, 0, 0.264, 0.134, 0.01, 'lrtbfk'); k.box(0, 0.065, 0, 0.01, 0.134, 0.194, 'lrtbfk'); for (const s of [-1, 1]) k.at(s * 0.02, 0.135, 0, 0, () => k.ring(0.018, 0.003, 8, 4), PI / 2 * 0.7); }); },
  cloths: (k) => { k.at(0, 0.86, 0.34, 0, () => { const c = ['#7d4a5c', '#48647a', '#b58a3e', '#5d7a5a', '#d5c5a5']; c.forEach((q, i) => { k.use(cloth(q)); k.rbox((i % 2) * 0.012 - 0.006, 0.035 + i * 0.062, 0, 0.42 - (i % 3) * 0.02, 0.058, 0.27, 0.02, true); }); }); },
  barrow: (k) => { k.at(0, 0, 0.95, 0, () => { k.use(DARK); for (const s of [-1, 1]) { k.tube([[s * 0.29, 0.79, -0.78], [s * 0.27, 0.6, -0.2], [s * 0.1, 0.27, 0.58]], [0.02, 0.026, 0.022], 6); k.tube([[s * 0.25, 0.56, -0.12], [s * 0.27, 0.2, -0.14]], 0.02, 5); } k.use(tint(F.plank, '#8d5f3a')); const q = [[-0.2, 0.42, -0.2], [0.2, 0.42, -0.2], [0.15, 0.36, 0.3], [-0.15, 0.36, 0.3]], t = [[-0.32, 0.74, -0.32], [0.32, 0.74, -0.32], [0.26, 0.7, 0.46], [-0.26, 0.7, 0.46]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad(q[j], q[i], t[i], t[j]); k.quad(q[i], q[j], t[j], t[i]); } k.quad(q[3], q[2], q[1], q[0]); k.use(tint(F.cloth, '#b59b71')); for (const [x, z, s] of [[-0.09, -0.08, 0.17], [0.11, 0.02, 0.18], [0, 0.22, 0.14]]) k.at(x, 0.62, z, x * 9, () => k.ball(0, 0, 0, s, 9, 0.85)); }); },
  organ: (k) => k.at(0, 0, 0.62, 0, () => SETS.organ.make(k)),
  cake: (k) => k.at(0, 0.27, 0.42, 0, () => SETS.cake.make(k)),
  wheel: (k) => { k.use(F.iron); k.at(0, 0, 0, PI / 2, () => { k.ring(0.19, 0.016, 20, 5); k.use(WOOD); for (let i = 0; i < 6; i++) k.at(0, 0, 0, 0, () => k.box(0.09, 0, 0, 0.18, 0.024, 0.02), 0, i / 6 * PI * 2); k.at(0, 0, 0, 0, () => k.lathe([[0, -0.05], [0.035, -0.05], [0.035, 0.05], [0, 0.05]], 8), PI / 2); }); },
  hoop: (k) => { k.use(F.wood); k.box(-0.16, 0.36, 0.95, 0.001, 0.001, 0.001); },
  hoopwheel: (k) => { k.use(tint(F.wood, '#a8743f')); k.at(0, 0, 0, PI / 2, () => k.ring(0.35, 0.013, 30, 5)); k.use(tint(F.paint, '#b5523f')); for (let i = 0; i < 6; i++) k.at(0, 0, 0, PI / 2, () => k.ring(0.35, 0.0145, 3, 5, i * 1.047, i * 1.047 + 0.26)); },
  bellows: (k) => { k.use(cloth('#b8a27c')); for (let i = 0; i < 8; i++) k.at(0, 0, 0, 0, () => k.lathe([[0.07, i / 8], [0.088, (i + 0.5) / 8], [0.07, (i + 1) / 8]], 6), PI / 2); },
};
function book(k, c, w, h) { k.use(tint(F.cloth, c)); k.box(0, 0.006, 0.03, w * 2, 0.008, h, 'lrtbfk'); k.use(PAPER); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = i / 3, b = (i + 1) / 3, y = (t) => 0.012 + Math.sin(t * PI * 0.85) * 0.022, z0 = 0.03 + h * 0.46, z1 = 0.03 - h * 0.46, p = [[s * a * w * 0.95, y(a), z1], [s * a * w * 0.95, y(a), z0], [s * b * w * 0.95, y(b), z0], [s * b * w * 0.95, y(b), z1]]; k.quad(...(s > 0 ? p : [p[3], p[2], p[1], p[0]])); } k.use(F.black); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.box(s * w * 0.5, 0.0365, 0.03 + h * 0.3 - i * h * 0.09, w * 0.6, 0.0012, 0.004, 't'); }
/** At the fingertips of a pinch: y runs up and back through the fingers, the point is down. */
function tip(k, o, fn) { k.at(o * 0.03, -0.075, 0.025, 0, fn, 0.5, -o * 0.35); }
/** A few flowers, for a hand or a doorstep. */
export function posy(k, y, r) { const c = ['#d98f9a', '#e8c15a', '#e9e0d4', '#c8574a', '#a98fc4', '#e8c15a', '#d98f9a']; k.use(tint(F.paint, '#5f7d42', { r: 0.9 })); for (let i = 0; i < 7; i++) { const a = i * 2.4, d = i ? r : 0; k.tube([[0, y - 0.15, 0], [Math.cos(a) * d, y + (i % 3) * 0.015, Math.sin(a) * d]], 0.003, 3); } c.forEach((q, i) => { const a = i * 2.4, d = i ? r : 0; k.use(tint(F.paint, q, { r: 0.85 })); k.at(Math.cos(a) * d, y + (i % 3) * 0.015, Math.sin(a) * d, a, () => { for (let p = 0; p < 5; p++) k.at(Math.cos(p * 1.257) * 0.014, 0, Math.sin(p * 1.257) * 0.014, 0, () => k.ball(0, 0, 0, 0.012, 5, 0.6)); k.use(F.brass); k.ball(0, 0.006, 0, 0.008, 5); }); }); }

/** Drawn a little larger than life, to be read across the plaza. */
const SMALL = new Set(['hammer', 'spanner', 'saw', 'cog', 'oilcan', 'pencil', 'chalk', 'needle', 'mug', 'key', 'watch', 'coin', 'rag', 'bun', 'bag', 'sock']);
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
/** Keeps what someone holds in step with their animation. */
export class HeldRig {
  constructor(char) { this.char = char; this.held = { L: null, R: null, B: null }; }
  sync(want) {
    for (const sd of ['L', 'R', 'B']) {
      const name = want[sd] || null, cur = this.held[sd];
      if ((cur?.userData.kind || null) !== name) {
        if (cur) cur.parent?.remove(cur);
        this.held[sd] = name ? this._take(name, sd) : null;
      }
    }
    const R = this.held.R, B = this.held.B;
    if (R?.userData.bellows) this._squeeze(R);
    if (B?.userData.wheel) { const g = this.char.group, w = B.userData, d = Math.hypot(g.position.x - (w.x ?? g.position.x), g.position.z - (w.z ?? g.position.z)); w.x = g.position.x; w.z = g.position.z; if (d < 1) w.wheel.rotation.x += d / w.r; }
  }
  _take(name, sd) {
    const [what, arg] = name.split(':'), o = sd === 'L' ? -1 : 1;
    if (!HELD[what]) return null;
    const m = use(cutThing(`${name}|${sd}`, (k) => HELD[what](k, o, arg)));
    const holder = new THREE.Group(); holder.userData.kind = name; holder.add(m);
    if (SMALL.has(what)) m.scale.setScalar(1.3);
    if (sd === 'B') {
      this.char.group.add(holder);
      const W = { barrow: ['wheel', 0, 0.2, 1.52, 0.19], hoop: ['hoopwheel', -0.16, 0.36, 0.95, 0.36] }[what]; // what rolls: which, where, its radius
      if (W) { const w = use(cutThing(W[0], (k) => HELD[W[0]](k))); w.position.set(W[1], W[2], W[3]); holder.add(w); holder.userData.wheel = w; holder.userData.r = W[4]; }
    } else {
      const s = this.char.M.H / 1.72; holder.position.copy(this.char.sockets['hand_' + sd].pos); if (s < 0.95) m.scale.multiplyScalar(0.55 + 0.45 * s);
      this.char.rig.bones['hand_' + sd].add(holder);
      if (what === 'concertina' && sd === 'R') { const b = use(cutThing('bellows', (k) => HELD.bellows(k))); holder.add(b); holder.userData.bellows = b; }
    }
    return holder;
  }
  /** The bellows of a squeezebox stretch from one hand to the other. */
  _squeeze(h) {
    const L = this.held.L, b = h.userData.bellows; b.visible = !!L; if (!L) return;
    L.updateWorldMatrix(true, false); h.updateWorldMatrix(true, false);
    X.set(-0.085, 0, 0).applyMatrix4(L.matrixWorld); h.worldToLocal(X); Y.set(0.085, 0, 0); X.sub(Y);
    const d = X.length(); b.position.copy(Y); b.quaternion.copy(Q.setFromUnitVectors(Z, X.divideScalar(d))); b.scale.set(1, 1, d); b.updateMatrixWorld(true);
  }
  clear() { this.sync({ L: null, R: null, B: null }); }
}
