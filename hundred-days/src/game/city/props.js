/**
 * Things that stand about the plaza: benches, lamps, stalls and their goods, the workshop yard, the
 * tavern's tables, carts, casks, bunting, laundry, notices. Placement and collision stay in world.js.
 */
import { F, tint, until, from } from './kit.js';
import { bracket, lantern, awning, flowerBox, windowIn, wall } from './masonry.js';

const PI = Math.PI;

export const bench = (k) => k.cheap(() => { k.box(0, 0.45, 0, 1.86, 0.04, 0.44, 'tfk'); k.box(0, 0.75, -0.32, 1.86, 0.34, 0.03, 'fk'); for (const x of [-0.86, 0, 0.86]) for (const z of [0.2, -0.27]) k.box(x, 0.22, z, 0.05, 0.44, 0.05, 'lrfk'); }, () => benchLook(k));
function benchLook(k) {
  // two cast-iron ends with a scroll, slats that follow the curve of a back
  k.use(tint(F.wood, '#7b563c'));
  for (let i = 0; i < 5; i++) k.rbox(0, 0.452 - Math.abs(i - 1.6) * 0.004, -0.2 + i * 0.093, 1.86, 0.032, 0.08, 0.01);
  for (const [y, z, a] of [[0.6, -0.29, -0.12], [0.72, -0.31, -0.17], [0.84, -0.335, -0.22]]) k.at(0, y, z, 0, () => k.rbox(0, 0, 0, 1.86, 0.09, 0.028, 0.01, true), a);
  k.use(F.iron);
  for (const x of [-0.86, 0, 0.86]) k.at(x, 0, 0, 0, () => {
    k.tube([[0, 0.02, 0.26], [0, 0.2, 0.2], [0, 0.42, 0.14], [0, 0.43, -0.2], [0, 0.6, -0.31], [0, 0.93, -0.37]], [0.03, 0.022, 0.026, 0.028, 0.024, 0.018], 6, { smooth: 2 }); k.tube([[0, 0.02, -0.34], [0, 0.2, -0.22], [0, 0.42, -0.16]], 0.024, 5, { smooth: 2 });
    for (const z of [0.26, -0.34]) k.rbox(0, 0.012, z, 0.09, 0.024, 0.11, 0.008);
    if (x) { k.tube([[0, 0.42, 0.17], [0, 0.58, 0.2], [0, 0.66, 0.1], [0, 0.66, -0.08], [0, 0.68, -0.32]], 0.021, 5, { smooth: 2 }); k.at(0, 0.6, 0.17, PI / 2, () => k.ring(0.045, 0.013, 9, 4)); k.use(F.brass); k.ball(0, 0.945, -0.37, 0.026, 7); k.use(F.iron); }
  });
}

export function stool(k) {
  k.use(F.slab); k.lathe([[0.27, 0], [0.27, 0.03], [0.24, 0.045], [0, 0.045]], 16);
  k.use(F.iron); k.lathe([[0.13, 0.04], [0.06, 0.12], [0.045, 0.24], [0.07, 0.33], [0.12, 0.39]], 12);
  k.use(F.brass); k.lathe([[0.12, 0.385], [0.2, 0.4], [0.215, 0.425], [0.2, 0.45], [0.17, 0.455]], 24); k.use(tint(F.cloth, '#7b4a35', { r: 0.7 })); k.lathe([[0.175, 0.45], [0.12, 0.462], [0, 0.463]], 20);
  k.use(F.oldbrass); k.with({ cast: false }, () => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; k.tube([[Math.cos(a) * 0.05, 0.16, Math.sin(a) * 0.05], [Math.cos(a) * 0.14, 0.24, Math.sin(a) * 0.14], [Math.cos(a) * 0.17, 0.4, Math.sin(a) * 0.17]], 0.012, 5, { smooth: 2 }); } });
}

/** Lamp post; its light hangs at h + 0.3. fed lamps have a copper feed from the Heartwell. */
export const lamp = (k, h, fed) => k.cheap(() => { k.lathe([[0.22, 0], [0.19, 0.3], [0.07, 0.6], [0.05, h], [0.19, h + 0.46], [0.24, h + 0.47], [0, h + 0.8]], 6); k.box(0, h - 0.5, 0, 0.54, 0.03, 0.03, 'tfk'); }, () => lampLook(k, h, fed));
function lampLook(k, h, fed) {
  k.use(F.iron);
  k.lathe([[0.24, 0], [0.24, 0.05], [0.2, 0.09], [0.19, 0.3], [0.11, 0.38], [0.1, 0.5], [0.075, 0.62], [0.05, h - 0.42], [0.085, h - 0.36], [0.05, h - 0.28], [0.045, h - 0.06], [0.1, h]], 9);
  k.use(fed ? F.copper : F.oldbrass); k.lathe([[0.115, 0.5], [0.14, 0.53], [0.115, 0.56]], 9); 
  k.use(F.iron); k.tube([[-0.26, h - 0.5, 0], [0.26, h - 0.5, 0]], 0.014, 5); for (const s of [-1, 1]) { k.ball(s * 0.27, h - 0.5, 0, 0.026, 6); k.tube([[s * 0.05, h - 0.75, 0], [s * 0.17, h - 0.66, 0], [s * 0.19, h - 0.52, 0]], 0.012, 4, { smooth: 2 }); }
  k.with({ cast: false }, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, c = Math.cos(a), s = Math.sin(a), c2 = Math.cos(a + PI / 3), s2 = Math.sin(a + PI / 3); k.tube([[c * 0.115, h + 0.02, s * 0.115], [c * 0.185, h + 0.46, s * 0.185]], 0.012, 3); k.tube([[c * 0.15, h + 0.24, s * 0.15], [c2 * 0.15, h + 0.24, s2 * 0.15]], 0.006, 3); } });
  k.use(fed ? F.brass : F.iron); k.lathe([[0, 0.455 + h], [0.24, 0.46 + h], [0.245, 0.49 + h], [0.13, 0.6 + h], [0.12, 0.66 + h], [0.07, 0.72 + h], [0.025, 0.76 + h], [0.02, 0.82 + h]], 6); k.use(F.brass); k.ball(0, h + 0.85, 0, 0.035, 6); k.lathe([[0.05, h + 0.01], [0.05, h + 0.12], [0.03, h + 0.17]], 6);
  if (fed) { k.use(F.copper); k.with({ cast: false }, () => k.tube([[0.12, 0.06, 0], [0.13, 0.36, 0], [0.105, 0.66, 0], [0.08, 1.3, 0], [0.07, h - 0.5, 0]], 0.016, 5)); }
}

/* ---------------------------------------------------------------- containers and goods */

export function crate(k, w = 0.6, h = 0.45, d = 0.5, c = '#96704a', { open = false } = {}) {
  k.use(tint(F.wood, c)); const t = 0.022, n = Math.max(2, Math.round(h / 0.15));
  if (open) k.use(F.black); if (open) { k.quad([-w / 2 + t, h * 0.55, d / 2 - t], [w / 2 - t, h * 0.55, d / 2 - t], [w / 2 - t, h * 0.55, -d / 2 + t], [-w / 2 + t, h * 0.55, -d / 2 + t]); k.use(tint(F.wood, c)); }
  k.with({ cast: false }, () => {
    for (let i = 0; i < n; i++) { const y = (i + 0.5) / n * h, hh = h / n - 0.018; for (const s of [-1, 1]) { k.box(0, y, s * (d / 2 - t / 2), w, hh, t, open ? 'tfk' : s > 0 ? 'tf' : 'tk'); k.box(s * (w / 2 - t / 2), y, 0, t, hh, d - t * 2, open ? 'tlr' : s > 0 ? 'tr' : 'tl'); } }
    if (!open) for (let i = 0; i < 4; i++) k.box(((i + 0.5) / 4 - 0.5) * w, h - 0.01, 0, w / 4 - 0.012, 0.024, d, 'lrtfk');
  });
  k.with({ ghost: true }, () => k.box(0, h / 2, 0, w, h, d));
  k.use(tint(F.wood, c, { r: 0.7 })); for (const a of [-1, 1]) for (const s of [-1, 1]) k.with({ cast: false }, () => k.rbox(a * (w / 2 - 0.045), h / 2, s * (d / 2 + 0.008), 0.07, h, 0.02, 0.005));
  if (!open) for (const s of [-1, 1]) k.at(0, h / 2, s * (d / 2 + 0.008), 0, () => k.rbox(0, 0, 0, Math.hypot(w, h) * 0.8, 0.055, 0.016, 0.005, true), 0, Math.atan2(h, w) * s);
}
export function cask(k, r = 0.29, h = 0.82, c = '#8a5f3c', tap = false) {
  k.use(tint(F.plank, c, { r: 0.6 })); k.lathe([[r * 0.8, 0], [r * 0.94, h * 0.2], [r, h * 0.42], [r, h * 0.58], [r * 0.94, h * 0.8], [r * 0.8, h], [r * 0.74, h], [r * 0.74, h - 0.035]], 14, { uvs: [1.6, h] }); k.use(tint(F.wood, c)); k.at(0, h - 0.035, 0, 0, () => k.lathe([[r * 0.74, 0], [0, 0]], 14));
  k.use(F.iron); for (const [y, q] of [[0.05, 0.835], [0.24, 0.965], [0.76, 0.965], [0.95, 0.835]]) k.lathe([[r * q + 0.004, h * y - 0.022], [r * q + 0.012, h * y - 0.02], [r * q + 0.012, h * y + 0.02]], 14);
  if (tap) { k.use(F.brass); k.tube([[0, h * 0.25, r * 0.95], [0, h * 0.25, r + 0.12], [0, h * 0.16, r + 0.13]], 0.018, 6); k.box(0, h * 0.25 + 0.05, r + 0.08, 0.02, 0.07, 0.035, 'lrtfk'); }
}
export function coil(k, x, y, z, r, h, turns, t = 0.012) { const p = []; for (let i = 0; i <= turns * 8; i++) { const a = i / 8 * PI * 2; p.push([x + Math.cos(a) * r, y + t + (i / (turns * 8)) * (h - 2 * t), z + Math.sin(a) * r]); } k.tube(p, t, 4); }
export function keyShape(k, s = 1) { k.at(0, 0, 0, 0, () => { k.ring(0.05, 0.014, 10, 4); k.tube([[0, -0.05, 0], [0, -0.22, 0]], 0.012, 4); k.box(0.03, -0.2, 0, 0.05, 0.022, 0.014, 'lrtbfk'); k.box(0.025, -0.165, 0, 0.04, 0.018, 0.014, 'lrtbfk'); }, 0, 0, s); }
function bottle(k, x, y, z, h, col, r = 0.035) { k.at(x, y, z, 0, () => { k.use(tint(F.paint, col, { r: 0.1 })); k.lathe([[r, 0], [r * 1.05, 0.02], [r * 1.05, h * 0.55], [r * 0.4, h * 0.72], [r * 0.4, h * 0.94]], 7); k.use(F.pale); k.lathe([[r * 0.34, h * 0.92], [r * 0.34, h], [0, h]], 5); k.use(tint(F.paint, '#efe6d0', { r: 0.9 })); k.lathe([[r * 1.09, h * 0.18], [r * 1.09, h * 0.42]], 4, { a0: 0.4, a1: 2.7 }); }); }
function oilCan(k, x, y, z, s, col = '#a5603c', ry = 0) { k.at(x, y, z, ry, () => { k.use(tint(F.copper, col)); k.lathe([[0.085, 0], [0.09, 0.02], [0.088, 0.14], [0.02, 0.22], [0.018, 0.25]], 14); k.tube([[0, 0.24, 0], [0.07, 0.31, 0], [0.17, 0.35, 0]], [0.016, 0.011, 0.006], 6, { smooth: 2 }); k.tube([[-0.08, 0.13, 0], [-0.15, 0.15, 0], [-0.13, 0.05, 0], [-0.085, 0.035, 0]], 0.008, 5, { smooth: 2 }); }, 0, 0, s); }
function round(k, x, y, z, r, c, rough = 0.5) { k.use(tint(F.paint, c, { r: rough })); k.ball(x, y, z, r, 7, 0.92); }
function mug(k, x, y, z) { k.use(F.steel); k.at(x, y, z, k.rng.next() * 6, () => { k.lathe([[0.042, 0], [0.038, 0.1], [0.044, 0.105], [0.036, 0.1], [0.034, 0.085], [0, 0.085]], 10); k.tube([[0.04, 0.085, 0], [0.075, 0.075, 0], [0.072, 0.03, 0], [0.04, 0.02, 0]], 0.007, 4, { smooth: 2 }); }); }
function clockBox(k, x, y, z, s, c) { k.at(x, y, z, (k.rng.next() - 0.5) * 0.3, () => { k.use(tint(F.wood, c)); k.rbox(0, 0.1, 0, 0.17, 0.2, 0.1, 0.012); k.extrude([[-0.1, 0.2], [0.1, 0.2], [0, 0.29]], -0.05, 0.05); k.use(F.dial); const q = (a) => [0.75 + Math.cos(a) * 0.24, 0.75 + Math.sin(a) * 0.24]; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832; k.tri3([0, 0.12, 0.052], [Math.cos(a) * 0.065, 0.12 + Math.sin(a) * 0.065, 0.052], [Math.cos(b) * 0.065, 0.12 + Math.sin(b) * 0.065, 0.052], [[0.75, 0.75], q(a), q(b)]); } k.use(F.brass); k.at(0, 0.12, 0.052, 0, () => k.ring(0.068, 0.008, 16, 5)); k.ball(0, 0.3, 0, 0.018, 6); }, 0, 0, s); }
function basket(k, x, y, z, r, h) { k.use(tint(F.cloth, '#a77f4c')); k.at(x, y, z, 0, () => { k.lathe([[r * 0.8, 0], [r, h], [r * 1.05, h + 0.015], [r * 0.93, h], [r * 0.85, h * 0.6], [0, h * 0.6]], 14); }); }
function pot(k, x, y, z, s = 1) { k.use(tint(F.paint, '#b0633f', { r: 0.85 })); k.at(x, y, z, 0, () => { k.lathe([[0.075, 0], [0.1, 0.14], [0.115, 0.14], [0.115, 0.175], [0.095, 0.175], [0.09, 0.15]], 12); k.use(F.soil); k.lathe([[0.092, 0.155], [0, 0.155]], 8); }, 0, 0, s); }

const STALLS = [
  { cloth: ['#a8463a', '#d3c3a3'], board: '#6d3a30', trade: 'springs' },
  { cloth: ['#3a6474', '#cfc5ae'], board: '#35525e', trade: 'oil' },
  { cloth: ['#4d7a5c', '#d2c6a8'], board: '#3c5a45', trade: 'garden' },
  { cloth: ['#b07f35', '#d2c6a8'], board: '#6a4d2a', trade: 'cloth' },
];
/** Market stall: counter 2.4 wide, seller behind (-z), customers in front. Goods sell out as the days go. */
export const stall = (k, i) => k.cheap(() => { for (const [x, z, h] of [[-1.17, 0.42, 2.18], [1.17, 0.42, 2.18], [-1.17, -0.98, 2.62], [1.17, -0.98, 2.62]]) k.box(x, h / 2, z, 0.075, h, 0.075); k.box(0, 0.47, 0, 2.4, 0.94, 0.9); k.quad([-1.35, 2.18, 0.62], [1.35, 2.18, 0.62], [1.35, 2.7, -1.1], [-1.35, 2.7, -1.1]); k.box(1.6, 0.3, -0.32, 0.5, 0.6, 0.4); }, () => stallLook(k, i));
function stallLook(k, i) {
  const S = STALLS[i], r = k.rng, wood = tint(F.wood, '#7a5234'), left = () => until(0.2 + r.next() * 0.75), item = (fn) => k.with({ life: left(), cast: false }, fn);
  k.use(wood); for (const [x, z, h] of [[-1.17, 0.42, 2.18], [1.17, 0.42, 2.18], [-1.17, -0.98, 2.62], [1.17, -0.98, 2.62]]) { k.rbox(x, h / 2, z, 0.075, h, 0.075, 0.014); k.use(F.iron); k.rbox(x, 0.05, z, 0.1, 0.1, 0.1, 0.01); k.use(wood); }
  k.rbox(0, 2.16, 0.42, 2.46, 0.07, 0.06, 0.012, true); k.rbox(0, 2.6, -0.98, 2.46, 0.07, 0.06, 0.012, true); for (const s of [-1, 1]) { k.tube([[s * 1.17, 2.17, 0.42], [s * 1.17, 2.61, -0.98]], 0.03, 5); k.rbox(s * 1.17, 0.35, -0.28, 0.05, 0.06, 1.36, 0.01, true); }
  // counter: a panelled front, a lipped top with a tilted shelf toward the customer
  k.use(tint(F.plank, S.board, { r: 0.6 })); k.box(0, 0.47, 0.37, 2.26, 0.82, 0.04, 'fk'); for (const s of [-1, 1]) k.box(s * 1.13, 0.47, 0.0, 0.04, 0.82, 0.74, 'lr'); k.use(wood); k.rbox(0, 0.905, 0, 2.46, 0.05, 0.94, 0.015, true); k.rbox(0, 0.955, 0.455, 2.46, 0.06, 0.03, 0.008, true); k.rbox(0, 0.09, 0.385, 2.3, 0.13, 0.05, 0.012); for (const x of [-0.75, 0, 0.75]) k.rbox(x, 0.48, 0.392, 0.07, 0.7, 0.03, 0.01);
  k.at(0, 0, -1.12, 0, () => awning(k, 0, 2.72, 2.7, 1.72, S.cloth, { drop: 0.42, arms: false })); // from the back rail down to the front
  const y = 0.935;
  k.use(tint(F.cloth, '#a08c6c')); k.with({ cast: false }, () => { k.box(0, y, 0, 2.1, 0.012, 0.7, 't'); });
  if (S.trade === 'springs') {
    // coils by size, cogs on edge, keys on a rail, two clocks
    for (let n = 0; n < 6; n++) item(() => { k.use(n % 2 ? F.steel : F.brass); coil(k, -0.95 + n * 0.17, y, 0.27 - (n % 2) * 0.12, 0.045 + n * 0.006, 0.12 + n * 0.022, 5, 0.009); });
    for (let n = 0; n < 5; n++) item(() => { k.use([F.brass, F.copper, F.steel][n % 3]); k.at(0.2 + n * 0.19, y + 0.09 + (n % 2) * 0.02, 0.22 - (n % 2) * 0.1, r.range(-0.4, 0.4), () => k.gear(0.075 + (n % 3) * 0.012, 14, 0.022, { spokes: 4 }), -0.35); });
    clock3(k, item, y); item(() => { k.at(0.95, y, -0.2, 0.3, () => { crate(k, 0.34, 0.16, 0.26, '#a37c50', { open: true }); k.use(F.brass); for (let q = 0; q < 7; q++) k.at(r.range(-0.11, 0.11), 0.13, r.range(-0.08, 0.08), r.next() * 6, () => k.gear(0.045, 10, 0.014, { spokes: 0 }), 1.2 + r.next() * 0.5); }); });
    k.use(F.iron); k.tube([[-1.1, 2.05, 0.36], [1.1, 2.05, 0.36]], 0.01, 4); for (let n = 0; n < 9; n++) item(() => { k.use([F.brass, F.iron, F.steel, F.oldbrass][n % 4]); k.at(-0.96 + n * 0.24, 1.98, 0.36, r.range(-0.8, 0.8), () => keyShape(k, 1 + (n % 3) * 0.22)); });
  } else if (S.trade === 'oil') {
    k.use(wood); for (const [h, z] of [[0.16, -0.26], [0.08, -0.06]]) k.rbox(0, y + h / 2, z, 2.0, h, 0.18, 0.01);
    const cols = ['#c98b2e', '#7d9a3a', '#b5552e', '#3f7f86', '#d9b04a']; for (let row = 0; row < 3; row++) for (let n = 0; n < 11; n++) item(() => bottle(k, -0.95 + n * 0.19 + r.range(-0.02, 0.02), y + [0.16, 0.08, 0][row], [-0.26, -0.06, 0.14][row], r.range(0.18, 0.27), cols[(n + row * 2) % 5], r.range(0.03, 0.042)));
    for (let n = 0; n < 4; n++) item(() => oilCan(k, -0.8 + n * 0.52, y, 0.33, 0.8, n % 2 ? '#b98d4a' : '#a5603c', r.range(-0.5, 0.5)));
    for (const x of [-0.8, 0, 0.8]) item(() => lantern(k, x, 1.68, 0.3, 0.7, { lit: 0 }));
  } else if (S.trade === 'garden') {
    for (let n = 0; n < 7; n++) k.with({ life: 0 }, () => { const x = -0.98 + n * 0.32, z = n % 2 ? 0.24 : -0.18; pot(k, x, y, z, n % 3 ? 1 : 1.25); const w = k.world(x, y + 0.13, z); k.leaves.bush(w.x, w.y, w.z, 0.15, r.pick(['#6d8a4a', '#7f9450']), 9, r.pick(['#c8574a', '#e8c15a', '#e9e0d4', '#a98fc4', '#d98f9a'])); });
    for (const [x, c] of [[-0.55, '#b53d2c'], [0.12, '#c2a13a']]) { k.at(x, y, 0.2, 0, () => { crate(k, 0.44, 0.14, 0.32, '#a37c50', { open: true }); }); for (let q = 0; q < 16; q++) k.with({ life: left(), cast: false }, () => round(k, x + r.range(-0.17, 0.17), y + 0.13 + (q > 10 ? 0.055 : 0), 0.2 + r.range(-0.11, 0.11), 0.042, q % 5 ? c : '#8f9a3c')); }
    for (const x of [-0.85, 0, 0.85]) { k.use(F.iron); for (const s of [-1, 1]) k.tube([[x + s * 0.13, 1.72, 0.36], [x, 2.12, 0.4]], 0.006, 3); basket(k, x, 1.6, 0.36, 0.15, 0.13); const w = k.world(x, 1.7, 0.36); k.leaves.bush(w.x, w.y, w.z, 0.2, '#6d8a4a', 12, ['#d98f9a', '#e8c15a', '#c8574a'][Math.round(x + 1)]); }
    item(() => { k.use(F.verdigris); k.at(0.72, y, -0.28, 0.4, () => { k.lathe([[0.1, 0], [0.09, 0.18], [0.07, 0.19]], 12); k.tube([[0.08, 0.05, 0], [0.18, 0.14, 0], [0.25, 0.22, 0]], [0.018, 0.014, 0.024], 6); k.tube([[-0.02, 0.18, 0], [-0.08, 0.28, 0], [-0.17, 0.2, 0], [-0.09, 0.05, 0]], 0.009, 5, { smooth: 2 }); }); });
    k.at(1.38, 0, 0.1, 0.2, () => { cask(k, 0.24, 0.5, '#7a5a3e'); }); const w = k.world(1.38, 0.5, 0.1); k.leaves.bush(w.x, w.y, w.z, 0.34, '#7f9450', 16, '#e8c15a');
  } else {
    const cols = ['#7d4a5c', '#48647a', '#b58a3e', '#5d7a5a', '#a8563f', '#d5c5a5']; for (let n = 0; n < 8; n++) item(() => { const x = -0.82 + (n % 4) * 0.42 + (n > 3 ? 0.18 : 0), yy = y + (n > 3 ? 0.19 : 0.075); k.at(x, yy, -0.02, 0, () => { k.use(F.cloth, cols[n % 6]); k.lathe([[0.012, -0.29], [0.075, -0.285], [0.075, 0.285], [0.012, 0.29]], 12); k.use(F.pale); k.lathe([[0.02, -0.33], [0.02, 0.33]], 6); }, PI / 2); });
    for (let n = 0; n < 5; n++) item(() => { k.use(F.cloth, cols[(n + 2) % 6]); const x = -0.9 + n * 0.45; k.at(x, 2.02, 0.4, 0, () => { for (let q = 0; q < 4; q++) k.with({ sway: q * 5 }, () => { k.quad([-0.11, -0.16 * (q + 1), 0], [0.11, -0.16 * (q + 1), 0], [0.11, -0.16 * q, 0], [-0.11, -0.16 * q, 0]); k.quad([0.11, -0.16 * (q + 1), -0.004], [-0.11, -0.16 * (q + 1), -0.004], [-0.11, -0.16 * q, -0.004], [0.11, -0.16 * q, -0.004]); }); }); });
    for (let n = 0; n < 3; n++) item(() => { k.at(0.62 + n * 0.22, y + (n === 1 ? 0.0 : 0), 0.3 - n * 0.09, 0, () => { k.use(F.cloth, ['#c9b083', '#6b5a4a', '#8a4a44'][n]); k.lathe([[0.15, 0.01], [0.155, 0.02], [0.085, 0.03], [0.08, 0.11], [0.05, 0.13], [0, 0.125]], 16); }); });
    item(() => { basket(k, -1.0, y, 0.3, 0.12, 0.1); for (let q = 0; q < 7; q++) round(k, -1.0 + r.range(-0.07, 0.07), y + 0.1, 0.3 + r.range(-0.07, 0.07), 0.035, cols[q % 6], 0.95); });
  }
  // a price slate, and stock beside the stall
  k.use(F.darkwood); k.at(-0.02, 0.72, 0.42, 0, () => { k.rbox(0, 0, 0, 0.4, 0.26, 0.02, 0.008, true); k.use(F.paper); k.with({ cast: false }, () => k.card(0, 0, 0.012, 0.35, 0.21, [[0.5, 0.3, 0.72, 0.44], [0.03, 0.27, 0.22, 0.4], [0.28, 0.77, 0.47, 0.9], [0.76, 0.52, 0.97, 0.65]][i])); });
  k.at(1.6, 0, -0.32, 0.12, () => { crate(k, 0.5, 0.38, 0.4); }); k.with({ life: until(0.6) }, () => k.at(1.62, 0.39, -0.34, -0.2, () => crate(k, 0.42, 0.3, 0.34, '#ab8356')));
}
function clock3(k, item, y) { item(() => clockBox(k, -0.15, y, -0.12, 1.15, '#7a4630')); item(() => clockBox(k, 0.12, y, -0.2, 0.95, '#3f5a55')); item(() => clockBox(k, 0.55, y, -0.22, 1.2, '#5b3526')); }

/* ---------------------------------------------------------------- the workshop yard */

export const workbench = (k, w) => k.cheap(() => { k.box(0, 0.9, 0, 1.56, 0.08, 0.78); for (const x of [-0.67, 0.67]) for (const z of [-0.3, 0.3]) k.box(x, 0.43, z, 0.09, 0.86, 0.09); k.box(0, 0.2, 0, 1.36, 0.25, 0.6); }, () => workbenchLook(k, w));
function workbenchLook(k, which) {
  k.use(tint(F.wood, '#8a6240')); k.rbox(0, 0.9, 0, 1.56, 0.075, 0.78, 0.014, true); k.use(tint(F.wood, '#6a4830')); for (const [x, z] of [[-0.67, -0.3], [0.67, -0.3], [-0.67, 0.3], [0.67, 0.3]]) k.rbox(x, 0.43, z, 0.09, 0.86, 0.09, 0.012); k.rbox(0, 0.2, 0, 1.36, 0.04, 0.6, 0.01, true); for (const z of [-0.3, 0.3]) k.rbox(0, 0.78, z, 1.3, 0.12, 0.04, 0.01, true);
  // vice, half a wheel train, files in a rack, a hand waiting for its fingers
  k.use(F.iron); k.rbox(-0.55, 0.98, 0.3, 0.16, 0.12, 0.1, 0.012, true); k.rbox(-0.55, 0.98, 0.44, 0.16, 0.12, 0.05, 0.012, true); k.tube([[-0.55, 0.95, 0.3], [-0.55, 0.95, 0.54]], 0.016, 6); k.tube([[-0.63, 0.95, 0.53], [-0.47, 0.95, 0.53]], 0.008, 5);
  k.use(F.brass); k.at(-0.12, 0.965, 0.02, 0, () => k.gear(0.19, 22, 0.035, { spokes: 5 }), -PI / 2); k.use(F.steel); k.at(0.12, 0.965, 0.13, 0, () => k.gear(0.078, 9, 0.05, { spokes: 0 }), -PI / 2); k.use(F.copper); coil(k, 0.3, 0.94, -0.18, 0.07, 0.16, 5, 0.01);
  k.use(F.wood); k.rbox(0.1, 0.97, -0.33, 0.5, 0.07, 0.06, 0.008); for (let i = 0; i < 6; i++) { k.use(i % 2 ? F.pale : F.wood); k.at(-0.1 + i * 0.08, 1.0, -0.33, 0, () => k.lathe([[0.013, 0], [0.018, 0.06], [0.012, 0.11]], 7)); k.use(F.steel); k.box(-0.1 + i * 0.08, 1.15, -0.33, 0.012, 0.1, 0.006, 'lrfkt'); }
  if (which) { k.use(F.porcelain); k.at(0.5, 0.96, 0.1, 0.5, () => { k.rbox(0, 0.02, 0, 0.09, 0.04, 0.1, 0.012, true); for (let i = 0; i < 4; i++) k.tube([[-0.033 + i * 0.022, 0.02, 0.05], [-0.033 + i * 0.022, 0.035, 0.09], [-0.033 + i * 0.022, 0.012, 0.13]], 0.009, 5); k.use(F.brass); k.cyl(0, 0.0, -0.09, 0.03, 0.03, 0.05, 8); }); } else { k.use(F.oldbrass); k.at(0.52, 0.94, 0.05, 0, () => oilCan(k, 0, 0, 0, 0.9)); }
  k.at(-0.3, 0.22, 0, 0.2, () => crate(k, 0.44, 0.2, 0.34, '#8a6a48', { open: true })); k.use(F.iron); k.at(0.35, 0.27, 0, 0, () => k.gear(0.2, 16, 0.06, { spokes: 4 }), -PI / 2);
}
/** The engine under repair in the yard, on its side, wheel out. */
export function engine(k) {
  k.with({ cast: false }, () => { k.use(F.cloth, '#8a7a62'); k.at(0, 0.008, 0, 0.3, () => k.quad([-0.75, 0, 0.6], [0.75, 0, 0.6], [0.7, 0, -0.65], [-0.75, 0, -0.55])); });
  k.at(0, 0.27, 0, 0, () => { k.use(F.oldbrass); k.lathe([[0.2, -0.42], [0.25, -0.4], [0.25, 0.34], [0.2, 0.38], [0.08, 0.38]], 20); k.use(F.iron); for (const y of [-0.34, -0.05, 0.27]) k.lathe([[0.25, y - 0.025], [0.27, y - 0.02], [0.27, y + 0.02], [0.25, y + 0.025]], 20); k.use(F.copper); k.tube([[0.1, 0.38, 0.1], [0.14, 0.5, 0.16], [0.24, 0.42, 0.24], [0.26, 0.1, 0.24]], 0.024, 7, { smooth: 3 }); k.use(F.steel); k.lathe([[0.04, 0.36], [0.04, 0.6]], 8); }, 0, PI / 2);
  for (const x of [-0.25, 0.22]) { k.use(F.darkwood); k.rbox(x, 0.04, 0, 0.12, 0.08, 0.56, 0.01); }
  k.use(F.brass); k.at(-0.68, 0.26, 0.02, PI / 2 - 0.15, () => k.gear(0.24, 20, 0.05, { spokes: 5 })); k.use(F.copper); k.at(0.25, 0.012, 0.42, 0, () => k.ring(0.07, 0.014, 14, 5), PI / 2); k.use(F.steel); k.at(-0.12, 0.02, 0.44, 0.6, () => { k.rbox(0, 0, 0, 0.26, 0.018, 0.03, 0.005, true); k.at(0.15, 0, 0, 0, () => k.ring(0.028, 0.012, 8, 5), PI / 2); }); k.use(tint(F.paint, '#7a3a2c')); k.rbox(0.55, 0.09, 0.3, 0.3, 0.16, 0.17, 0.02); k.use(F.steel); k.tube([[0.44, 0.17, 0.3], [0.44, 0.25, 0.3], [0.66, 0.25, 0.3], [0.66, 0.17, 0.3]], 0.01, 5);
}
export function lectern(k) {
  k.use(tint(F.wood, '#54402f')); k.rbox(0, 0.05, 0, 0.52, 0.1, 0.44, 0.02); k.lathe([[0.16, 0.1], [0.1, 0.16], [0.07, 0.3], [0.1, 0.55], [0.06, 0.75], [0.08, 0.95], [0.14, 1.02]], 12); k.use(F.brass); k.lathe([[0.105, 0.53], [0.115, 0.55], [0.105, 0.57]], 12);
  k.at(0, 1.1, 0, 0, () => { k.use(tint(F.wood, '#6a4a34')); k.rbox(0, 0, 0, 0.62, 0.035, 0.5, 0.01, true); k.rbox(0, 0.03, 0.235, 0.62, 0.05, 0.025, 0.008, true); k.use(tint(F.cloth, '#6a2f34')); k.box(0, 0.025, 0, 0.46, 0.02, 0.36, 'lrtfk'); k.use(tint(F.paint, '#ece2c8', { r: 0.95 })); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4, y = (t) => 0.036 + Math.sin(t * PI * 0.8) * 0.035; const p = [[s * a * 0.21, y(a), 0.16], [s * b * 0.21, y(b), 0.16], [s * b * 0.21, y(b), -0.16], [s * a * 0.21, y(a), -0.16]]; k.quad(...(s > 0 ? p : [p[1], p[0], p[3], p[2]])); } k.use(F.black); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(s * 0.11, 0.074, -0.12 + i * 0.045, 0.13, 0.001, 0.006, 't'); }, 0.35);
}
/** Oxblood sentry box, its post inside the shade of a slate cap. */
export function sentryBox(k) {
  const c = tint(F.plank, '#6d2a2c', { r: 0.6 }); k.use(c); k.box(0, 1.05, -0.4, 0.9, 2.1, 0.05, 'fk'); for (const s of [-1, 1]) { k.box(s * 0.44, 1.05, 0, 0.05, 2.1, 0.84, 'lrf'); k.use(tint(F.paint, '#d8cbb0')); k.rbox(s * 0.44, 1.05, 0.42, 0.09, 2.1, 0.06, 0.012); k.use(c); } k.use(tint(F.paint, '#d8cbb0')); k.extrude([[-0.48, 1.72], [-0.3, 1.95], [0, 2.02], [0.3, 1.95], [0.48, 1.72], [0.48, 2.16], [-0.48, 2.16]], 0.39, 0.45); k.use(F.slab); k.rbox(0, 0.04, 0, 1.0, 0.08, 0.95, 0.015);
  k.use(F.slate); const R = 0.6, p = [[-R, 2.15, R], [R, 2.15, R], [R, 2.15, -R], [-R, 2.15, -R]]; for (let i = 0; i < 4; i++) k.tri3(p[i], p[(i + 1) % 4], [0, 2.75, 0], [[0, 0], [1.2, 0], [0.6, 0.8]]); k.use(F.darkwood); k.quad(p[3], p[2], p[1], p[0]); k.use(F.brass); k.ball(0, 2.8, 0, 0.055, 8); k.use(F.darkwood); k.rbox(0, 0.95, -0.3, 0.8, 0.05, 0.16, 0.01, true); k.use(F.iron); k.at(0.25, 1.2, -0.36, 0, () => k.ring(0.07, 0.01, 12, 4));
}
export function noticeBoard(k) {
  k.use(tint(F.wood, '#5b3d29')); for (const s of [-1, 1]) { k.rbox(s * 0.72, 1.1, 0, 0.1, 2.2, 0.1, 0.016); k.use(F.iron); k.rbox(s * 0.72, 0.08, 0, 0.14, 0.16, 0.14, 0.012); k.use(tint(F.wood, '#5b3d29')); } k.rbox(0, 1.98, 0, 1.44, 0.08, 0.08, 0.012, true); k.rbox(0, 1.0, 0, 1.44, 0.08, 0.08, 0.012, true); k.use(tint(F.plank, '#8a6a48')); k.box(0, 1.49, 0, 1.36, 0.94, 0.05, 'fk');
  k.use(F.slate); for (const s of [-1, 1]) k.quad(...(s > 0 ? [[-0.92, 2.2, 0.3], [0.92, 2.2, 0.3], [0.92, 2.46, 0], [-0.92, 2.46, 0]] : [[0.92, 2.2, -0.3], [-0.92, 2.2, -0.3], [-0.92, 2.46, 0], [0.92, 2.46, 0]])); k.use(F.darkwood); k.quad([-0.92, 2.18, -0.3], [0.92, 2.18, -0.3], [0.92, 2.18, 0.3], [-0.92, 2.18, 0.3]); k.box(0, 2.19, 0.3, 1.84, 0.03, 0.02, 'fbt'); k.use(F.brass); k.ball(-0.72, 2.5, 0, 0.05, 8); k.ball(0.72, 2.5, 0, 0.05, 8);
  const r = k.rng; for (let i = 0; i < 9; i++) paper(k, -0.5 + (i % 5) * 0.25 + (i > 4 ? 0.12 : 0) + r.range(-0.02, 0.02), 1.7 - (i > 4 ? 0.4 : 0) + r.range(-0.04, 0.04), 0.03, 0.2 + r.next() * 0.05, r.range(-0.12, 0.12), i < 4 ? 0 : i < 7 ? from(0.15 + i * 0.08) : from(0.65)); 
}
/** A pasted or pinned sheet. */
export function paper(k, x, y, z, w, a = 0, life = 0, cell = k.rng.int(0, 15)) { const u = (cell % 4) / 4, v = 1 - ((cell >> 2) + 1) / 4; k.use(F.paper); k.with({ life, cast: false }, () => k.at(x, y, z, 0, () => k.card(0, 0, 0, w, w * 1.32, [u + 0.006, v + 0.006, u + 0.244, v + 0.244]), 0, a)); }

/* ---------------------------------------------------------------- tavern, carts, clutter */

export function tavernTable(k, stools = true) {
  k.use(tint(F.wood, '#8a5f3c')); k.lathe([[0.36, 0.735], [0.375, 0.75], [0.375, 0.775], [0.36, 0.79], [0, 0.79]], 20); k.use(F.iron); k.lathe([[0.2, 0], [0.2, 0.03], [0.05, 0.09], [0.035, 0.4], [0.045, 0.68], [0.14, 0.735]], 12); mug(k, 0.12, 0.79, 0.08); mug(k, -0.14, 0.79, -0.05); k.use(tint(F.paint, '#3f6a4c', { r: 0.12 })); k.at(0.02, 0.79, -0.16, 0, () => k.lathe([[0.04, 0], [0.04, 0.15], [0.014, 0.2], [0.014, 0.26], [0, 0.26]], 10));
  if (stools) for (const [x, z] of [[0.5, 0.12], [-0.46, 0.24]]) k.at(x, 0, z, 0, () => { k.use(tint(F.wood, '#7a5033')); k.lathe([[0.15, 0.43], [0.16, 0.45], [0.15, 0.475], [0, 0.475]], 14); for (let i = 0; i < 3; i++) { const a = i * 2.1; k.tube([[Math.cos(a) * 0.08, 0.44, Math.sin(a) * 0.08], [Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16]], 0.018, 5); } });
}
export function caskTable(k) { cask(k, 0.3, 0.88, '#80573a', true); k.use(tint(F.wood, '#8a5f3c')); k.at(0, 0.88, 0, 0, () => k.lathe([[0.35, 0], [0.36, 0.015], [0.35, 0.035], [0, 0.035]], 18)); mug(k, 0.13, 0.915, 0.05); mug(k, -0.1, 0.915, 0.12); k.use(tint(F.paint, '#f1e7cf')); k.cyl(-0.05, 0.915, -0.12, 0.022, 0.02, 0.09, 8); }

export function wheel(k, R, t = 0.05, spokes = 8, fin = tint(F.wood, '#7a5033')) { k.use(F.iron); k.at(0, 0, 0, 0, () => k.lathe([[R - 0.012, -t / 2], [R, -t / 2], [R, t / 2], [R - 0.012, t / 2]], 26), PI / 2); k.use(fin); k.at(0, 0, 0, 0, () => { k.lathe([[R - 0.06, -t * 0.4], [R - 0.01, -t * 0.4], [R - 0.01, t * 0.4], [R - 0.06, t * 0.4]], 26); k.lathe([[R - 0.06, t * 0.4], [R - 0.06, -t * 0.4]], 26); k.lathe([[0.05, -t], [0.065, -t * 0.6], [0.065, t * 0.6], [0.05, t], [0, t]], 12); }, PI / 2); for (let i = 0; i < spokes; i++) k.at(0, 0, 0, 0, () => k.tube([[0.05, 0, 0], [R - 0.05, 0, 0]], [0.016, 0.012], 5), 0, i / spokes * PI * 2); }
/** Two-wheeled handcart resting on its shafts, facing +z. */
export function handcart(k, load = 'crates') {
  k.use(tint(F.wood, '#4f6d62')); k.rbox(0, 0.52, 0, 0.62, 0.05, 1.05, 0.012, true); for (const s of [-1, 1]) { k.rbox(s * 0.32, 0.66, 0, 0.035, 0.26, 1.05, 0.01, true); k.use(tint(F.wood, '#7a5a3e')); k.tube([[s * 0.27, 0.48, -0.5], [s * 0.27, 0.46, 0.55], [s * 0.25, 0.3, 1.0], [s * 0.25, 0.34, 1.22]], 0.022, 6, { smooth: 2 }); k.use(tint(F.wood, '#4f6d62')); k.at(s * 0.4, 0.36, -0.05, PI / 2, () => wheel(k, 0.36, 0.05, 8, tint(F.wood, '#a8683c'))); k.use(tint(F.wood, '#4f6d62')); } k.rbox(0, 0.66, -0.51, 0.62, 0.26, 0.035, 0.01, true); k.use(F.iron); k.tube([[-0.42, 0.36, -0.05], [0.42, 0.36, -0.05]], 0.02, 6); k.use(F.darkwood); for (const s of [-1, 1]) k.rbox(s * 0.25, 0.16, 0.5, 0.04, 0.32, 0.04, 0.008);
  if (load === 'crates') { k.at(-0.08, 0.55, -0.22, 0.15, () => crate(k, 0.4, 0.28, 0.36)); k.with({ life: until(0.5) }, () => { k.at(0.1, 0.55, 0.22, -0.2, () => crate(k, 0.34, 0.22, 0.34, '#ab8356')); k.at(-0.05, 0.84, -0.18, 0.4, () => crate(k, 0.3, 0.2, 0.28, '#b08d5e')); }); }
  if (load === 'sacks') for (const [x, z, a] of [[-0.12, -0.25, 0.3], [0.14, 0.02, -0.4], [-0.08, 0.28, 0.9]]) k.at(x, 0.54, z, a, () => sack(k, 0.85));
  if (load === 'coal') { k.use(tint(F.rubble, '#3a3838', { r: 0.6 })); for (let i = 0; i < 26; i++) k.at(k.rng.range(-0.24, 0.24), 0.58 + k.rng.next() * 0.16, k.rng.range(-0.42, 0.42), k.rng.next() * 6, () => k.rbox(0, 0, 0, 0.13, 0.1, 0.12, 0.03, true), k.rng.next()); }
}
export function sack(k, s = 1, c = '#b59b71') { k.use(F.cloth, c); k.at(0, 0, 0, 0, () => { k.lathe([[0.13, 0], [0.18, 0.05], [0.19, 0.18], [0.16, 0.32], [0.07, 0.4], [0.05, 0.42], [0.09, 0.48], [0.06, 0.5], [0, 0.47]], 12); k.use(F.pale); k.lathe([[0.062, 0.4], [0.07, 0.415], [0.062, 0.43]], 8); }, 0, 0, [s, s * 0.95, s * 0.85]); }
/** A courier's velocipede of local make: one tall wheel, one small, a wound drum where pedals would be. Length along x, leaning on -z. */
export function velocipede(k, c = '#7b3f3a') {
  k.at(0, 0, 0, 0, () => {
    k.at(-0.42, 0.38, 0, 0, () => wheel(k, 0.38, 0.035, 12, F.steel)); k.at(0.52, 0.24, 0, 0, () => wheel(k, 0.24, 0.035, 10, F.steel)); k.use(tint(F.paint, c, { r: 0.35 })); k.tube([[-0.42, 0.38, 0], [-0.3, 0.92, 0]], 0.02, 7); k.tube([[-0.33, 0.8, 0], [-0.05, 0.62, 0], [0.2, 0.5, 0], [0.52, 0.24, 0]], 0.022, 7, { smooth: 3 }); k.tube([[0.08, 0.56, 0], [0.14, 0.86, 0]], 0.016, 6); k.use(tint(F.cloth, '#5b3526', { r: 0.6 })); k.at(0.16, 0.9, 0, 0, () => k.lathe([[0.02, -0.03], [0.1, 0], [0.09, 0.04], [0, 0.05]], 10), 0, 0, [1.4, 1, 0.8]);
    k.use(F.steel); k.tube([[-0.28, 0.96, -0.24], [-0.33, 1.0, -0.1], [-0.3, 0.94, 0], [-0.33, 1.0, 0.1], [-0.28, 0.96, 0.24]], 0.012, 6, { smooth: 3 }); k.use(F.darkwood); for (const s of [-1, 1]) k.ball(-0.27, 0.96, s * 0.25, 0.024, 6); k.use(F.brass); k.at(0.08, 0.42, 0, 0, () => { k.lathe([[0.1, -0.05], [0.11, -0.03], [0.11, 0.03], [0.1, 0.05], [0, 0.055]], 16); }, PI / 2); k.at(0.08, 0.42, 0.075, 0, () => keyShape(k, 0.9), 0, 0.6); k.use(F.brass); k.ball(-0.42, 0.98, 0, 0.05, 8);
  }, -0.13);
}
export function spareParts(k) { // the Mender's crate: porcelain limbs in straw
  crate(k, 0.66, 0.44, 0.52, '#96704a', { open: true }); const r = k.rng; k.use(tint(F.cloth, '#c9a85e')); k.box(0, 0.34, 0, 0.6, 0.04, 0.46, 't'); for (let i = 0; i < 5; i++) k.at(-0.2 + i * 0.1, 0.36, r.range(-0.12, 0.12), r.range(-0.5, 0.5), () => { k.use(F.porcelain); k.lathe([[0.034, 0], [0.045, 0.1], [0.036, 0.26], [0.03, 0.3]], 10); k.use(F.brass); k.ball(0, 0.33, 0, 0.032, 8); if (i % 2) { k.use(F.porcelain); k.rbox(0, 0.41, 0, 0.07, 0.1, 0.03, 0.01, true); } }, r.range(-0.4, 0.4), r.range(-0.3, 0.3));
}
export function firewood(k) { const r = k.rng; for (let row = 0; row < 5; row++) for (let i = 0; i < 7 - (row > 3 ? 2 : 0); i++) { k.use(tint(F.wood, r.pick(['#8a6242', '#7a5236', '#96704a']))); k.at(-0.42 + i * 0.13 + (row % 2) * 0.065, 0.065 + row * 0.115, 0, 0, () => { k.lathe([[0.06, -0.19], [0.062, 0.19]], 7); k.use(F.pale); k.lathe([[0.06, 0.19], [0, 0.192]], 7); }, PI / 2); } k.use(F.iron); for (const s of [-1, 1]) k.tube([[s * 0.52, 0, 0], [s * 0.52, 0.66, 0]], 0.02, 5); }
export function planter(k, c, tall = false) { k.use(tint(F.slab, '#a89a85')); k.lathe([[0.22, 0], [0.24, 0.05], [0.2, 0.09], [0.29, 0.36], [0.33, 0.4], [0.33, 0.45], [0.28, 0.45], [0.27, 0.4]], 16); k.use(F.soil); k.lathe([[0.27, 0.41], [0, 0.41]], 10); const w = k.world(0, 0.42, 0); if (tall) { k.use(tint(F.plaster, '#6a5646')); k.tube([[0, 0.4, 0], [0.02, 0.9, 0.01], [0, 1.2, 0]], 0.025, 6); k.leaves.bush(w.x, w.y + 0.85, w.z, 0.42, '#5f7d42', 30); } k.leaves.bush(w.x, w.y, w.z, tall ? 0.24 : 0.34, '#6d8a4a', 18, c); }
export function rubbish(k) { k.use(F.plank, '#94704c'); for (let i = 0; i < 4; i++) k.at(k.rng.range(-0.2, 0.2), 0.03 + i * 0.03, k.rng.range(-0.15, 0.15), k.rng.next() * 3, () => k.rbox(0, 0, 0, 0.9, 0.025, 0.12, 0.006, true)); }

/** Cast-iron pump over a stone trough. */
export function pump(k) {
  k.use(F.slab); k.rbox(0, 0.03, 0.1, 1.9, 0.06, 1.5, 0.02); k.use(F.stone); const t = 0.11; for (const s of [-1, 1]) { k.rbox(0, 0.3, 0.42 + s * 0.34, 1.5, 0.52, t, 0.03); k.rbox(s * 0.7, 0.3, 0.42, t, 0.52, 0.68, 0.03); } k.use(tint(F.glass, '#56706e', { r: 0.04 })); k.quad([-0.65, 0.46, 0.72], [0.65, 0.46, 0.72], [0.65, 0.46, 0.12], [-0.65, 0.46, 0.12]);
  k.use(tint(F.paint, '#2f5a4c', { r: 0.45, m: 0.2 })); k.at(0, 0.06, -0.22, 0, () => { k.lathe([[0.2, 0], [0.2, 0.08], [0.13, 0.14], [0.11, 0.8], [0.15, 0.86], [0.15, 0.92], [0.12, 0.96], [0.12, 1.3], [0.17, 1.36], [0.17, 1.42], [0.1, 1.55], [0.03, 1.62]], 14); k.tube([[0, 0.98, 0.1], [0, 1.02, 0.34], [0, 0.95, 0.46], [0, 0.84, 0.48]], 0.045, 8, { smooth: 3 }); k.use(F.iron); k.tube([[0.1, 1.32, 0], [0.42, 1.36, 0], [0.6, 1.05, 0], [0.66, 0.62, 0]], 0.022, 6, { smooth: 3 }); k.use(F.brass); k.ball(0, 1.68, 0, 0.06, 10); k.lathe([[0.125, 1.1], [0.14, 1.13], [0.125, 1.16]], 14); });
  k.use(tint(F.plank, '#7a5a3e')); k.at(0.62, 0.62, 0.42, 0, () => { }); k.at(-0.95, 0.06, 0.35, 0, () => { k.use(tint(F.plank, '#8a6a48')); k.lathe([[0.12, 0], [0.155, 0.28], [0.14, 0.28], [0.12, 0.1], [0, 0.1]], 12); k.use(F.iron); for (const y of [0.05, 0.22]) k.lathe([[0.13 + y * 0.12, y], [0.135 + y * 0.12, y + 0.025]], 12); k.tube([[-0.15, 0.27, 0], [-0.08, 0.46, 0], [0.08, 0.46, 0], [0.15, 0.27, 0]], 0.009, 5, { smooth: 2 }); });
}

/* ---------------------------------------------------------------- strung things */

const sagPts = (a, b, sag, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; });
/** Pennants between two points (world frame). */
export function bunting(k, a, b, sag, cols, life = 0) {
  const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.42), p = sagPts(a, b, sag, n), r = k.rng;
  const q3 = (t) => p[Math.round(t * n)], W = (v) => k.world(...v).toArray(), prop = k.over && !k.prop ? k.over([0, 1 / 3, 2 / 3].map((t) => [...W(q3(t)), ...W(q3(t + 1 / 3)), 0.12])) : k.prop;
  k.with({ cast: false, sway: 9, prop }, () => { k.use(F.cloth, '#d8ccb0'); k.tube(p, 0.007, 3); for (let i = 0; i < n; i++) { const A = p[i], B = p[i + 1], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.34, (A[2] + B[2]) / 2]; k.use(F.cloth, cols[i % cols.length]); const q = (x, w) => { k.begin(); const L = Math.hypot(B[0] - A[0], B[2] - A[2]), nx = (B[2] - A[2]) / L, nz = -(B[0] - A[0]) / L, s = w ? -1 : 1, c1 = 0.1, l = (P, Q, t) => P.map((z, j) => z + (Q[j] - z) * t), A2 = l(A, B, c1), B2 = l(A, B, 1 - c1); const i0 = k.v(...A2, nx * s, 0, nz * s, 0, 0.3); k.v(...B2, nx * s, 0, nz * s, 0.3, 0.3); const sw = k.sway; k.sway = 26; k.v(...m, nx * s, 0, nz * s, 0.15, 0); k.sway = sw; if (w) k.t(i0, i0 + 1, i0 + 2); else k.t(i0, i0 + 2, i0 + 1); }; k.with({ life: life || (r.next() < 0.6 ? until(r.range(0.3, 0.95)) : 0) }, () => { q(0, 0); q(0, 1); }); } });
}
/** Washing on a line: shirts, sheets, stockings. Fewer as the houses empty. */
export function laundry(k, a, b, sag) {
  const p = sagPts(a, b, sag, 12), r = k.rng, dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx), cols = ['#e6ddca', '#d5c7a8', '#a9b9bd', '#c39a86', '#e2d8c4', '#8f9d86', '#b7a0b5'];
  const W = (i) => k.world(p[i][0], p[i][1] - 0.35, p[i][2]).toArray(), prop = k.over && !k.prop ? k.over([0, 4, 8].map((i) => [...W(i), ...W(i + 4), 0.4])) : k.prop; // gives way to the camera, as the bunting does
  k.with({ prop }, () => {
  k.use(F.cloth, '#cfc4a8'); k.with({ sway: 4, cast: false }, () => k.tube(p, 0.008, 4));
  let s = 0.5; while (s < L - 0.6) {
    const t = s / L, y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), kind = r.int(0, 2), w = kind === 0 ? 0.85 : kind === 1 ? 0.5 : 0.22, h = kind === 0 ? 0.8 : kind === 1 ? 0.6 : 0.42;
    k.use(F.cloth, r.pick(cols)); k.at(a[0] + dx * (t + w / 2 / L), y - 0.02, a[2] + dz * (t + w / 2 / L), ry, () => k.with({ life: until(r.range(0.2, 0.95)) }, () => {
      const sheet = (x0, x1, y0, y1, n = 4) => { for (let i = 0; i < n; i++) k.with({ sway: 5 + i * 7 }, () => { const u = y0 + (y1 - y0) * i / n, v = y0 + (y1 - y0) * (i + 1) / n; const z = 0.02 * Math.sin(i * 2); k.quad([x0, v, z], [x1, v, z], [x1, u, 0], [x0, u, 0]); k.quad([x1, v, z - 0.006], [x0, v, z - 0.006], [x0, u, -0.006], [x1, u, -0.006]); }); };
      sheet(-w / 2, w / 2, 0, -h); if (kind === 1) { sheet(-w / 2 - 0.18, -w / 2, -0.02, -0.4, 3); sheet(w / 2, w / 2 + 0.18, -0.02, -0.4, 3); } if (kind === 2) sheet(w / 2 + 0.05, w / 2 + 0.2, 0, -h, 3);
    })); s += w + r.range(0.25, 0.5) + (kind === 1 ? 0.35 : 0);
  }
  });
}
/** Low garden wall with a coping, along x, w long. */
export function gardenWall(k, w, h = 1.05, fin = F.rubble, rail = false) { k.use(fin); k.box(0, h / 2, 0, w, h, 0.32, 'lrfk'); k.use(F.slab); k.rbox(0, h + 0.05, 0, w + 0.06, 0.11, 0.44, 0.03, true); if (rail) { k.use(F.iron); k.with({ cast: false }, () => { k.tube([[-w / 2, h + 0.75, 0], [w / 2, h + 0.75, 0]], 0.02, 5); const n = Math.round(w / 0.17); for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * w; k.box(x, h + 0.48, 0, 0.022, 0.78, 0.022, 'lrfk'); k.at(x, h + 0.87, 0, 0, () => k.lathe([[0.022, 0], [0.028, 0.03], [0, 0.11]], 4)); } }); } }
/** Timber barricade across a closed way, w wide, with a notice. */
export function barricade(k, w, row = 6) { for (let i = 0; i < 4; i++) { k.use(tint(F.wood, i % 2 ? '#8a6a48' : '#9c7a52')); k.at(0, 0.45 + i * 0.36, 0.05 * (i % 2), 0, () => k.rbox(0, 0, 0, w + 0.2, 0.2, 0.05, 0.008, true), 0, k.rng.range(-0.02, 0.02)); } k.use(tint(F.wood, '#6a4c34')); for (let i = 0; i <= 3; i++) { const x = (i / 3 - 0.5) * w; k.rbox(x, 0.95, -0.06, 0.13, 1.9, 0.11, 0.014); k.tube([[x, 1.1, -0.08], [x, 0.02, -0.85]], 0.045, 5); } k.use(F.darkwood); k.rbox(0, 1.25, 0.1, 2.3, 0.4, 0.05, 0.012, true); k.use(F.sign); k.card(0, 1.25, 0.13, 2.2, 0.32, [0.002, 1 - (row + 0.98) / 8, 0.998, 1 - (row + 0.02) / 8]); lantern(k, w / 2 - 0.2, 1.95, -0.05, 0.75, { col: '#ff9a6a' }); }
/** Iron grating let into the gutter. */
export function drain(k) { k.use(F.black); k.box(0, 0.002, 0, 0.62, 0.004, 0.32, 't'); k.use(F.iron); for (const s of [-1, 1]) { k.box(s * 0.33, 0.008, 0, 0.05, 0.016, 0.4, 'lrtfk'); k.box(0, 0.008, s * 0.18, 0.7, 0.016, 0.05, 'lrtfk'); } for (let i = 0; i < 9; i++) k.box(-0.26 + i * 0.065, 0.007, 0, 0.026, 0.012, 0.33, 'lrt'); }
/** Round inspection cover with the city wheel cast into it. */
export function cover(k) { k.use(tint(F.iron, '#4c4642', { r: 0.6 })); k.lathe([[0.42, 0], [0.42, 0.012], [0.38, 0.014], [0.36, 0.007], [0, 0.007]], 26); k.use(tint(F.oldbrass, '#7d6a4a', { r: 0.6 })); k.at(0, 0.008, 0, 0, () => k.gear(0.25, 14, 0.014, { spokes: 5 }), -PI / 2); }
