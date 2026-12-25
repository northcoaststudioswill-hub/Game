/**
 * The Watch's city, for a courier who is on nobody's side: behind the flags, people have begun to look after one another by post.
 * A letterbox on every door, made of whatever there was, and things left on steps with string round them.
 */
import { F, tint } from '../../city/kit.js';
import { C, E, PI, basket, cloth, hang, lamp, number, paint, wood } from './shapes.js';

const cast0 = (k, fn) => k.with({ cast: false }, fn);
/** Each is hung at the right of a door, its slot at about a metre and a quarter, and faces the plaza. */
const BOXES = [
  (k) => { k.use(tint(F.paint, '#b7463c', { r: 0.35, m: 0.2 })); k.rbox(0, 0, 0.13, 0.3, 0.38, 0.22, 0.03, true); k.use(F.black); k.box(0, 0.09, 0.243, 0.2, 0.03, 0.004, 'f'); k.use(paint('#e9dcb4')); k.box(0, -0.06, 0.243, 0.2, 0.14, 0.004, 'f'); }, // a tea tin
  (k) => { k.use(tint(F.wood, '#5a3a26', { r: 0.4 })); k.at(0, -0.12, 0.14, 0, () => { k.lathe([[0.09, 0.02], [0.1, 0.1], [0.085, 0.34], [0.105, 0.4], [0.09, 0.4], [0.07, 0.3]], 9); k.rbox(0, 0.03, 0.09, 0.15, 0.12, 0.27, 0.04, true); }); }, // a boot
  (k) => { k.use(F.brass); k.at(0, -0.18, 0.17, 0, () => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.tube([[Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15], [Math.cos(a) * 0.15, 0.28, Math.sin(a) * 0.15], [0, 0.42, 0]], 0.007, 3); } for (const y of [0, 0.28]) k.at(0, y, 0, 0, () => k.ring(0.15, 0.01, 12, 3), E); k.use(wood('#a57b48')); k.lathe([[0.15, 0], [0.15, 0.03], [0, 0.03]], 10); k.use(paint('#f3ecd8')); k.at(0, 0.08, 0, 0.5, () => k.box(0, 0, 0, 0.18, 0.12, 0.01, 'lrtbfk'), 0.4); }); }, // a birdcage, with a letter in
  (k) => { k.use(paint('#4f7f8a', 0.25)); k.at(0, -0.12, 0.16, 0, () => { k.lathe([[0.07, 0], [0.14, 0.09], [0.13, 0.19], [0.07, 0.24]], 11); k.tube([[0.13, 0.08, 0], [0.22, 0.13, 0], [0.25, 0.23, 0]], [0.035, 0.028, 0.02], 6); k.tube([[-0.12, 0.18, 0], [-0.21, 0.17, 0], [-0.2, 0.07, 0], [-0.12, 0.06, 0]], 0.016, 4); }); k.use(paint('#f3ecd8')); k.at(0.01, 0.16, 0.16, 0.3, () => k.box(0, 0, 0, 0.12, 0.16, 0.008, 'lrtfk'), 0.1, 0.2); }, // a teapot with no lid
  (k) => { k.use(wood('#7a4a2e', 0.5)); k.rbox(0, 0, 0.1, 0.3, 0.44, 0.18, 0.02, true); k.extrude([[-0.19, 0.22], [0.19, 0.22], [0, 0.37]], 0.0, 0.2); k.use(F.brass); k.at(0, 0.08, 0.195, 0, () => k.ring(0.1, 0.012, 14, 4)); k.use(F.black); k.box(0, 0.08, 0.194, 0.13, 0.03, 0.004, 'f'); }, // a clock, without its clock
  (k) => { k.use(cloth('#7d5a86')); k.at(0, -0.14, 0.16, 0, () => { k.lathe([[0.17, 0], [0.17, 0.24], [0.185, 0.24], [0.185, 0.31], [0, 0.32]], 14); k.use(cloth('#e8dcc0')); k.lathe([[0.172, 0.1], [0.172, 0.15]], 14); }); k.use(F.black); k.box(0, 0.05, 0.332, 0.15, 0.03, 0.004, 'f'); }, // a hatbox
  (k) => { k.use(F.copper); k.at(0, -0.2, 0.15, 0, () => k.lathe([[0.1, 0], [0.13, 0.05], [0.11, 0.24], [0.15, 0.33], [0.13, 0.33], [0.09, 0.22]], 11)); k.use(paint('#f3ecd8')); for (const s of [-1, 1]) k.at(s * 0.04, 0.16, 0.15, s * 0.4, () => k.box(0, 0, 0, 0.12, 0.17, 0.008, 'lrtfk'), 0, s * 0.15); }, // a jug
];
const STEPS = [
  (k) => { k.use(paint('#c9a06a', 0.9)); k.rbox(0, 0.09, 0, 0.32, 0.18, 0.24, 0.01); k.use(cloth('#efe6d0')); k.box(0, 0.1, 0, 0.326, 0.184, 0.03, 'lrtfk'); k.box(0, 0.1, 0, 0.03, 0.184, 0.246, 'lrtfk'); },
  (k) => { for (const [x, z, c] of [[0, 0, '#c98a3a'], [0.17, 0.05, '#8a3f4a'], [0.08, 0.16, '#d9b84a']]) k.at(x, 0, z, 0, () => { k.use(tint(F.paint, c, { r: 0.15 })); k.lathe([[0.065, 0], [0.07, 0.14], [0.05, 0.17]], 9); k.use(cloth('#e8dcc0')); k.lathe([[0.075, 0.15], [0.055, 0.19], [0, 0.195]], 9); }); },
  (k) => { basket(k, 0, 0, 0, 1.2, '#efe6d0'); },
  (k) => { lamp(k, 0, 0.17, 0, 1.0, '#ffc768'); k.use(paint('#c9a06a', 0.9)); k.box(0.24, 0.05, 0.03, 0.2, 0.1, 0.16, 'lrtfk'); },
];
export function post(T) {
  const { W } = T, houses = W.buildings.filter((b) => b.door); return [{ id: 'boxes', x: 0, z: 0, reach: 18, draw: (k) => cast0(k, () => houses.forEach((b, i) => k.at(b.pos.x, 0, b.pos.z, b.yaw, () => {
    k.at(0.98, 1.28, 0.1, 0, () => { k.use(wood('#8a6238')); k.box(0, -0.02, 0.0, 0.1, 0.62, 0.03, 'lrtbf'); BOXES[i % BOXES.length](k); }, 0, 0, 1.45); number(k, i + 1, 0.98, 1.95, 0.14, 0.2, C.white, 0.2); k.at(-0.92, 0, 0.62, i * 0.7, () => STEPS[i % STEPS.length](k), 0, 0, 1.4); if (i % 3 === 0) k.at(1.35, 0, 0.6, i, () => STEPS[(i + 1) % 4](k), 0, 0, 1.4);
    hang(k, 0.98, 1.0, 0.14, 0, 0.09, 0.3, ['#edb62f', '#ece8dc', '#7f9a45'][i % 3], { n: 1, sway: 0.7 });
  }))) }]; }
