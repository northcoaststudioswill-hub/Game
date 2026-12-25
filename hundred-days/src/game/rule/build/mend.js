/**
 * The Menders' city: the lid is off. A great timber gantry stands astride the Heartwell with the lid hanging from it, there is
 * sailcloth over cots where people used to stroll, hoses run along the gutters, and everywhere raw planks, sawdust, and the chalk
 * circles that somebody set it all out with. Pale wood, white canvas, copper. Half the lamps have been had for parts.
 */
import * as THREE from 'three';
import { F, tint } from '../../city/kit.js';
import { GANTRY, SAW, STREET, WARD, facing, inStreet, polar } from '../layout.js';
import { C, E, PI, SWEPT, arc, benches, cloth, hang, lamp, paint, patch, rope, sail, spar, stripe, timber, wood } from './shapes.js';

const RAW = wood(C.raw, 0.85), PINE = wood(C.pine, 0.85), DARK = wood('#8c6238', 0.85), HOSE = tint(F.copper, '#b5673a', { r: 0.45, m: 0.5 }), IRON = F.iron;
const vec = (a) => new THREE.Vector3(...a);

/** A hose along points, with couplings. */
function hose(k, pts, r = 0.055, every = 0) { k.use(HOSE); k.with({ cast: false }, () => { k.tube(pts, r, 5); k.use(F.brass); if (every) for (let i = every; i < pts.length - 1; i += every) { const p = pts[i], q = pts[i + 1]; k.at(p[0], p[1], p[2], Math.atan2(q[0] - p[0], q[2] - p[2]), () => k.box(0, 0, 0, r * 2.35, r * 2.35, 0.1, 'lrtfk')); } }); }
const ringPts = (r, a0, a1, y, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, q = r + 0.05 * Math.sin(i * 2.3); return [Math.cos(a) * q, y, Math.sin(a) * q]; });

function gantry(k, T, solid) {
  const g = GANTRY, top = g.top, legs = [[1, 1], [1, -1], [-1, 1], [-1, -1]], P = (sx, sz, t) => [sx * (g.x + (g.tx - g.x) * t), top * t, sz * (g.z + (0.42 - g.z) * t)];
  for (const [sx, sz] of legs) { const a = P(sx, sz, 0), b = P(sx, sz, 1.02), m = P(sx, sz, 0.45); solid?.push([a[0], a[2], 0.3]);
    T.prop([[...a, ...m, 0.22]], () => { timber(k, a, m, 0.32, RAW); k.use(IRON); k.with({ cast: false }, () => { k.box(a[0], 0.09, a[2], 0.56, 0.18, 0.56, 'lrtfk'); }); for (const t of [0.1, 0.2]) { const u = P(sx, sz, t), v = P(sx, sz, t + 0.035); timber(k, u, v, 0.35, paint(C.teal, 0.6)); } }); T.prop([[...m, ...b, 0.22]], () => timber(k, m, b, 0.27, RAW)); }
  // cross pieces, low enough to see and high enough to walk under
  for (const sx of [1, -1]) T.prop([[...P(sx, 1, 0.34), ...P(sx, -1, 0.34), 0.18]], () => { timber(k, P(sx, 1, 0.34), P(sx, -1, 0.34), 0.17, PINE); });
  for (const sx of [1, -1]) T.prop([[...P(sx, 1, 0.64), ...P(sx, -1, 0.64), 0.18]], () => { timber(k, P(sx, 1, 0.64), P(sx, -1, 0.64), 0.17, PINE); for (const s of [1, -1]) timber(k, P(sx, s, 0.36), P(sx, -s, 0.62), 0.09, DARK); });
  T.prop([[-g.tx - 0.7, top, 0, g.tx + 0.7, top, 0, 0.6]], () => {
    for (const z of [-0.42, 0.42]) timber(k, [-g.tx - 0.7, top - 0.02, z], [g.tx + 0.7, top - 0.02, z], 0.26, RAW); k.use(tint(F.plank, C.pine, { r: 0.9 })); k.box(0, top + 0.13, 0, g.tx * 2 + 1.3, 0.06, 1.25, 'lrtbfk'); k.with({ cast: false }, () => { for (const z of [-0.6, 0.6]) { for (let x = -2.6; x <= 2.7; x += 1.3) k.box(x, top + 0.62, z, 0.06, 0.95, 0.06, 'lrtfk'); k.box(0, top + 1.05, z, 5.7, 0.06, 0.05, 'tbfk'); } });
    // the great pulley at the end of the arm, and a flag of sacking so that nobody walks into it
  });
  T.prop([[1.4, top - 0.2, 0, 1.4, 7.2, -4.4, 0.3]], () => { timber(k, [1.4, top + 0.2, 1.2], [1.4, 7.55, -4.7], 0.26, RAW); timber(k, [1.4, 6.3, -1.9], [1.4, 7.7, -3.9], 0.12, DARK); k.use(DARK); k.at(1.4, 7.2, -4.35, E, () => { k.extrude(disc(0.36, 12), -0.08, 0.08); k.use(IRON); k.with({ cast: false }, () => k.ring(0.36, 0.05, 12, 4)); }); });
  // what came off: the lid, hung from the arm by three chains
  { const x = 1.4, y = 4.15, z = -4.35; T.prop([[x, y, z, x, y + 0.9, z, 1.1]], () => { k.at(x, y, z, 0.4, () => {
    k.use(F.engraved); k.lathe([[1.36, 0], [1.4, 0.05], [1.4, 0.2], [1.3, 0.27]], 20, { uvs: [10, 0.6] }); k.use(tint(F.copper, '#b06a45')); k.lathe([[1.3, 0.27], [1.05, 0.56], [0.62, 0.78], [0.2, 0.88]], 20); k.use(F.brass); k.lathe([[0.22, 0.86], [0.26, 0.96], [0.12, 1.04], [0, 1.05]], 10); k.use(tint(F.iron, '#3a2f28')); k.lathe([[0, 0.12], [1.1, 0.08], [1.36, 0]], 20);
    k.use(IRON); k.with({ cast: false }, () => { for (let i = 0; i < 3; i++) { const a = i * 2.094; k.tube([[Math.cos(a) * 1.2, 0.36, Math.sin(a) * 1.2], [0, 1.95, 0]], 0.028, 4); } k.tube([[0, 1.95, 0], [0, 2.9, 0]], 0.035, 4); }); }, 0.09); }); }
  for (const [sx, sz] of legs) { const q = P(sx, sz, 0.34); lamp(k, q[0], q[1] - 0.36, q[2] - sz * 0.5, 1.5, '#ffe3b0'); }
  // a chain fall down the middle, straight into it
  k.use(IRON); k.with({ cast: false }, () => { for (const s of [-1, 1]) k.tube([[s * 0.09, top - 0.1, 0], [s * 0.05, 7.35, 0]], 0.025, 4); });
}
const disc = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * PI * 2) * r, Math.sin(i / n * PI * 2) * r]);

function ward(k, T, more) {
  const w = polar(WARD.a, WARD.r), yaw = facing(w), W2 = WARD.w / 2, D2 = WARD.d / 2;
  k.at(w.x, 0, w.z, yaw, () => {
    const post = (x, z, h) => { const p = k.world(x, 0, z), q = k.world(x, h, z); T.prop([[p.x, 0, p.z, q.x, h, q.z, 0.09]], () => timber(k, [x, 0, z], [x, h, z], 0.1, RAW)); }; for (const x of [-W2, 0, W2]) { post(x, D2, 2.35); post(x, -D2, 3.15); }
    { const a = k.world(-W2, 2.8, 0), b = k.world(W2, 2.8, 0), caps = [[a.x, 2.75, a.z, b.x, 2.75, b.z, 1.0]]; caps.over = true; T.prop(caps, () => { sail(k, [-W2 - 0.25, 2.34, D2 + 0.45], [0, 2.36, D2 + 0.45], [0, 3.2, -D2 - 0.2], [-W2 - 0.25, 3.2, -D2 - 0.2], 0.16, C.canvas, 4, 3); sail(k, [0, 2.36, D2 + 0.45], [W2 + 0.25, 2.34, D2 + 0.45], [W2 + 0.25, 3.2, -D2 - 0.2], [0, 3.2, -D2 - 0.2], 0.16, '#e4d8bd', 4, 3); for (let i = 0; i < 2; i++) hang(k, -W2 / 2 + i * W2, 2.33, D2 + 0.47, 0, W2, 0.3, i ? C.canvas : '#e4d8bd', { n: 1, sway: 0.7, bottom: C.teal }); timber(k, [-W2 - 0.2, 3.15, -D2], [W2 + 0.2, 3.15, -D2], 0.1, PINE); timber(k, [-W2 - 0.2, 2.33, D2], [W2 + 0.2, 2.33, D2], 0.1, PINE); }); }
    // the back wall is a sheet, tied up at one end to let the air through
    hang(k, -W2 / 2, 3.12, -D2, 0, W2 - 0.1, 2.5, '#e9dfc8', { n: 3, sway: 0.25 });
    for (let i = 0; i < 4; i++) k.at(-1.8 + i * 1.2, 0, 0, 0, () => cot(k, i, more)); for (const x of [-1.2, 1.2]) lamp(k, x, 2.42, 0.9, 1.3, '#ffe3b0');
  });
}
export function cot(k, i, used) {
  k.use(PINE); for (const x of [-0.36, 0.36]) k.box(x, 0.3, 0, 0.06, 0.07, 1.95, 'lrtbfk'); k.with({ cast: false }, () => { for (const z of [-0.8, 0.8]) for (const x of [-0.36, 0.36]) k.box(x, 0.14, z, 0.06, 0.28, 0.06, 'lrfk'); for (const x of [-0.36, 0.36]) k.box(x, 0.48, -0.94, 0.06, 0.42, 0.06, 'lrtfk'); k.box(0, 0.62, -0.94, 0.76, 0.12, 0.04, 'tbfk'); });
  k.use(cloth('#f1ead9')); k.box(0, 0.36, 0, 0.68, 0.08, 1.86, 'lrtfk'); k.box(0, 0.43, -0.7, 0.5, 0.09, 0.3, 'lrtfk'); k.use(cloth(['#4f8b83', '#c08a4a', '#4f8b83', '#8a9a6a'][i])); k.with({ cast: false }, () => { k.box(0, 0.375, 0.32, 0.72, 0.09, 1.2, 'lrtfk'); if (!used) { k.use(cloth('#f1ead9')); k.box(0, 0.425, -0.22, 0.72, 0.012, 0.16, 'lrtfk'); } });
}
export function sawhorse(k) { for (const s of [-1, 1]) { for (const q of [-1, 1]) timber(k, [s * 0.55, 0, q * 0.3], [s * 0.5, 0.72, q * 0.05], 0.065, RAW); } k.use(RAW); k.box(0, 0.75, 0, 1.4, 0.1, 0.12, 'lrtbfk'); }
/** Boards on the ground, laid end to end by somebody who meant to come back and straighten them. */
function boards(k, pts, w = 0.62) { for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0); k.at((x0 + x1) / 2, 0, (z0 + z1) / 2, yaw + (i % 2 ? 0.03 : -0.025), () => { for (const s of [-1, 1]) { k.use(wood(s > 0 === (i % 2 > 0) ? C.raw : C.pine, SWEPT)); k.with({ cast: false }, () => k.box(s * w * 0.26, 0.03 + (s > 0 ? 0.006 : 0), 0, w * 0.48, 0.05, L * 0.97, 'lrtfk')); } }); } }
function stack(k, n = 9, L = 2.4) { for (let i = 0; i < n; i++) { k.use(i % 3 ? RAW : PINE); const row = Math.floor(i / 4); k.at((i % 4 - 1.5) * 0.24 + (row % 2) * 0.1, 0.09 + row * 0.12, (i % 3 - 1) * 0.07, (i % 5 - 2) * 0.012, () => k.box(0, 0, 0, 0.21, 0.1, L, 'lrtfk')); } }
function barrow(k) { k.use(tint(F.plank, C.raw)); k.at(0, 0.48, 0, 0, () => k.box(0, 0, 0, 0.6, 0.28, 0.8, 'lrbfk'), 0.12); k.use(tint(F.soil, C.dust)); k.box(0, 0.58, 0, 0.52, 0.05, 0.7, 't'); for (const s of [-1, 1]) timber(k, [s * 0.27, 0.34, 0.75], [s * 0.3, 0.55, -1.0], 0.05, DARK); k.use(IRON); k.at(0, 0.24, 0.72, E, () => { k.ring(0.23, 0.035, 14, 4); k.box(0, 0, 0, 0.44, 0.04, 0.04, 'tbfk'); k.box(0, 0, 0, 0.04, 0.44, 0.04, 'lrfk'); }); for (const s of [-1, 1]) timber(k, [s * 0.22, 0, -0.4], [s * 0.22, 0.4, -0.36], 0.05, DARK); }

export function mend(T, { stage, last, only }) {
  const { W } = T, out = [], worn = stage >= 3 && !last, B = Object.fromEntries(W.buildings.map((b) => [b.name || b.id, b])), at = (b, lx, y, lz) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.pos.x + c * lx + s * lz, y, b.pos.z - s * lx + c * lz]; };
  if (stage === 1) {
    out.push({ id: 'm1:chalk', x: 0, z: 0, reach: 7, draw: (k) => { arc(k, 6.9, 0, PI * 2, 0.06, '#f4f1e6', { dash: 1, seg: 60 }); for (const s of [-1, 1]) for (const q of [-1, 1]) { const x = s * GANTRY.x, z = q * GANTRY.z; stripe(k, x - 0.35, z, x + 0.35, z, 0.06, '#f4f1e6'); stripe(k, x, z - 0.35, x, z + 0.35, 0.06, '#f4f1e6'); } } });
    const x = 10.3, z = 2.7; out.push({ id: 'm1:stack', x, z, reach: 2, solid: [[x, z, 0.5], [x + 0.7, z, 0.4], [x - 0.7, z, 0.4]], draw: (k) => { k.at(x, 0, z, E - 0.1, () => stack(k, 12)); patch(k, x - 1.2, z - 0.9, 0.6, C.dust); hose(k, [[3.2, 0.06, 0.9], [4.4, 0.06, 1.3], [6.0, 0.06, 1.1], [7.9, 0.06, 1.7], [9.2, 0.06, 1.5]], 0.055); } }); return out;
  }

  /* ---------------- astride the Heartwell ---------------- */
  { const g = GANTRY, solid = [], L = (t, off = 0.32) => { const x = g.x + (g.tx - g.x) * t, z = g.z + (0.42 - g.z) * t; return vec([x + off * 0.1, g.top * t, z + off]); }; for (const s of [-1, 1]) for (const q of [-1, 1]) solid.push([s * g.x, q * g.z, 0.32]);
    out.push({ id: 'gantry', x: 0, z: 0, reach: 7.5, solid, high: [[0, 0, 0, g.tx + 0.65, 0.62, g.top + 0.16]], climbs: [{ id: 'gantry', kind: 'ladder', pts: [L(0), L(1.0)], yaw: PI }], ropes: [{ id: 'lid-south', a: vec([2.5, 11.62, 0.35]), b: vec(at(B['Tallow House'], -1.2, 9.6, -1.0)) }, { id: 'lid-west', a: vec([-2.5, 11.62, 0.35]), b: vec(at(B['Weller House'], 2.6, 9.85, -1.1)) }], draw: (k, T2) => gantry(k, T2) }); }

  /* ---------------- the ward ---------------- */
  { const w = polar(WARD.a, WARD.r), y = facing(w), c = Math.cos(y), s = Math.sin(y), q = (lx, lz) => [w.x + c * lx + s * lz, w.z - s * lx + c * lz], solid = []; for (let i = 0; i < 4; i++) for (const lz of [-0.7, 0, 0.7]) solid.push([...q(-1.8 + i * 1.2, lz), 0.42]); for (const lx of [-2.5, 0, 2.5]) for (const lz of [-1.25, 1.25]) solid.push([...q(lx, lz), 0.12]);
    out.push({ id: `ward${worn ? 3 : ''}`, x: w.x, z: w.z, reach: 3.4, solid, high: [[w.x, w.z, y, 2.6, 1.3, 2.95]], draw: (k, T2) => ward(k, T2, worn) }); }

  /* ---------------- wood, dust and chalk ---------------- */
  out.push({ id: 'floor', x: 0, z: 0, reach: 13, draw: (k) => {
    arc(k, 7.05, 0, PI * 2, 0.05, '#dcd8ca', { seg: 56 }); arc(k, 8.95, 0, PI * 2, 0.045, '#dcd8ca', { seg: 64 });
    patch(k, SAW.x, SAW.z, 1.5, C.dust, { seed: 2 }); patch(k, SAW.x - 1.3, SAW.z - 1.1, 0.8, '#d9bd8a', { y: 0.016, seed: 3 }); patch(k, 11.4, 3.4, 0.7, C.dust, { seed: 4 }); patch(k, 6.2, -7.6, 1.3, C.dust, { seed: 6 }); patch(k, -6.4, 6.9, 1.4, C.dust, { seed: 7 }); patch(k, -9.6, -5.2, 1.7, C.dust, { seed: 8 }); patch(k, 1.8, 11.4, 1.3, C.dust, { seed: 9 });
    boards(k, [[17.2, 1.3], [14.8, 1.0], [12.4, 1.25], [10.0, 0.95], [7.9, 1.2], [5.6, 1.0]]); boards(k, [[-17.4, -0.6], [-14.9, -0.8], [-12.6, -0.55], [-10.2, -0.8], [-8.2, -0.6]]); boards(k, [[0.7, 17.0], [0.5, 14.6], [0.75, 12.2], [0.55, 9.9]]);
  } });
  { const yard = (id, x, z, yaw, fn, solid, low) => out.push({ id, x, z, reach: 2.2, solid, low, draw: (k, T2) => k.at(x, 0, z, yaw, () => fn(k, T2)) });
    yard('saw', SAW.x, SAW.z, 0, (k) => { sawhorse(k); k.at(0.1, 0, 0.55, 0.05, () => sawhorse(k)); k.use(PINE); k.at(0.1, 0.83, 0.28, 0.04, () => { k.box(0, 0, 0, 2.3, 0.07, 0.3, 'lrtbfk'); }); k.use(F.steel); k.with({ cast: false }, () => k.at(0.35, 0.98, 0.28, E + 0.04, () => k.extrude([[-0.45, -0.1], [0.4, -0.06], [0.4, 0.05], [-0.45, 0.1]], -0.004, 0.004), 0, 0.35)); }, [[SAW.x - 0.45, SAW.z + 0.28, 0.45], [SAW.x + 0.45, SAW.z + 0.28, 0.45]], [[SAW.x + 0.1, SAW.z + 0.28, 0.04, 1.1, 0.25, 0.87]]);
    yard('stack', 13.4, 5.4, 0.42, (k) => { stack(k, 12, 2.6); }, [[13.4, 5.4, 0.5], [13.75, 6.2, 0.45], [13.05, 4.6, 0.45]], [[13.4, 5.4, 0.42, 0.5, 1.25, 0.42]]);
    yard('barrow', 5.9, -8.6, 2.2, barrow, [[5.9, -8.6, 0.55]]); yard('stack2', -8.9, 8.6, -0.8, (k) => stack(k, 10, 2.4), [[-8.9, 8.6, 0.5], [-9.5, 9.2, 0.4], [-8.3, 8.0, 0.4]]); }

  // from the seventieth: a crutch or two against every bench, and more of them in a tub than anybody has legs for
  if (worn) out.push({ id: 'crutches:3', x: 0, z: 0, reach: 9, draw: (k) => { const crutch = (x, z, ax, az) => { timber(k, [x, 0, z], [x + ax, 1.24, z + az], 0.05, PINE); k.at(x + ax, 1.25, z + az, 0.4, () => { k.use(cloth(C.canvas)); k.with({ cast: false }, () => k.box(0, 0, 0, 0.24, 0.06, 0.06, 'lrtbfk')); }); };
    benches(k, W, (i) => { crutch(i % 2 ? 0.72 : -0.72, 0.3, 0.04, -0.62); if (i % 3 !== 1) crutch(i % 2 ? 0.5 : -0.5, 0.34, -0.03, -0.66); }); k.at(12.9, 0, -6.1, 0, () => { k.use(tint(F.plank, C.raw)); k.lathe([[0.24, 0], [0.3, 0.5], [0.27, 0.5], [0.24, 0.1]], 10); for (let i = 0; i < 7; i++) { const a = i * 0.9; crutch(Math.cos(a) * 0.1, Math.sin(a) * 0.1, Math.cos(a) * 0.22, Math.sin(a) * 0.22); } }); }, solid: [[12.9, -6.1, 0.32]] });

  /* ---------------- hoses ---------------- */
  out.push({ id: 'hoses', x: 0, z: 0, reach: 16, draw: (k) => {
    hose(k, ringPts(14.35, 0.16, 6.1, 0.07, 44), 0.06, 6); hose(k, [[3.2, 0.5, -0.75], [3.9, 0.1, -0.95], [5.6, 0.07, -1.5], [8.6, 0.07, -1.9], [11.5, 0.07, -0.95], [14.3, 0.07, -1.7], [18.4, 0.07, -2.3], [44, 0.07, -2.4]], 0.06, 2); hose(k, [[-3.2, 0.5, 0.8], [-3.9, 0.1, 1.2], [-7.6, 0.07, 1.6], [-14.3, 0.07, 2.1], [-20, 0.07, 2.35], [-45.4, 0.07, 2.4]], 0.06, 2); hose(k, [[0.8, 0.5, 3.2], [1.2, 0.1, 4.0], [1.9, 0.07, 8.9], [2.0, 0.07, 14.3], [2.35, 0.07, 20], [2.4, 0.07, 44]], 0.06, 2); hose(k, [[-0.8, 0.5, -3.2], [-1.2, 0.1, -4.0], [-1.7, 0.07, -9], [-2.3, 0.07, -20], [-2.4, 0.07, -44]], 0.06, 2);
  } });

  /* ---------------- scaffolds, and the way up ---------------- */
  const scaffold = (id, name, x0, x1, tops, lad) => { const b = B[name], z0 = 0.4, z1 = 1.5, m = at(b, (x0 + x1) / 2, 0, 0.85), h = tops.at(-1), mid = at(b, (x0 + x1) / 2, 0, 0.95), high = tops.map((y) => [mid[0], mid[2], b.yaw, (x1 - x0) / 2 + 0.2, 0.62, y]); out.push({ id, x: m[0], z: m[2], reach: 2.4, solid: [[x0, z1], [x1, z1], [x0, z0], [x1, z0]].map(([x, z]) => { const p = at(b, x, 0, z); return [p[0], p[2], 0.1]; }), high,
    climbs: lad.map(([lx, y0, y1], i) => ({ id: `${id}${i}`, kind: 'ladder', pts: [vec(at(b, lx, y0, i ? 1.0 : z1 + 0.32)), vec(at(b, lx, y1, i ? 1.0 : z1 + 0.32))], yaw: b.yaw + PI })),
    draw: (k, T2) => { const p = at(b, x0, 0, z1), q = at(b, x1, 0, z1); T2.prop([[p[0], 1, p[2], p[0], h, p[2], 0.2], [q[0], 1, q[2], q[0], h, q[2], 0.2], [m[0], tops[0], m[2], m[0], h, m[2], 0.8]], () => k.at(b.pos.x, 0, b.pos.z, b.yaw, () => { for (const x of [x0, x1]) for (const z of [z0, z1]) spar(k, [x, 0, z], [x, h + 1.05, z], 0.055, 0.045, RAW, 6); tops.forEach((y, i) => { k.use(tint(F.plank, i % 2 ? C.pine : C.raw, { r: 0.9 })); k.box((x0 + x1) / 2, y - 0.035, 0.95, x1 - x0 + 0.5, 0.07, 1.22, 'lrtbfk'); k.with({ cast: false }, () => { for (const z of [z0, z1]) k.with({}, () => spar(k, [x0 - 0.25, y - 0.12, z], [x1 + 0.25, y - 0.12, z], 0.045, 0.045, DARK, 5)); spar(k, [x0 - 0.2, y + 0.95, z1], [x1 + 0.2, y + 0.95, z1], 0.035, 0.035, PINE, 5); }); }); k.with({ cast: false }, () => { spar(k, [x0, 0.2, z1 + 0.05], [x1, tops[0] - 0.1, z1 + 0.05], 0.035, 0.035, DARK, 5); if (tops[1]) spar(k, [x1, tops[0], z1 + 0.05], [x0, tops[1] - 0.1, z1 + 0.05], 0.035, 0.035, DARK, 5); }); hang(k, (x0 + x1) / 2, tops.at(-1) - 0.1, z1 + 0.1, 0, (x1 - x0) * 0.9, 1.75, C.canvas, { n: 2, sway: 0.7, bottom: C.teal }); })); } }); };
  scaffold('scaffold', 'Sundial House', -3.6, -1.35, [2.3, 4.6, 6.6], [[-2.9, 0, 2.3], [-1.9, 2.3, 4.6], [-2.9, 4.6, 6.6]]); scaffold('scaffold2', 'Clockmaker Court', 1.5, 3.7, [2.3, 4.6, 6.8], [[2.1, 0, 2.3], [3.1, 2.3, 4.6], [2.1, 4.6, 6.8]]); scaffold('scaffold3', 'Weller House', -3.6, -1.3, [2.3, 4.6], [[-2.8, 0, 2.3], [-1.9, 2.3, 4.6]]);
  { const b = B['Tallow House'], p = at(b, -2.9, 0, 0.95); out.push({ id: 'hoist', x: p[0], z: p[2], reach: 2, y: 3, solid: [[p[0], p[2], 0.3]], climbs: [{ id: 'hoist', kind: 'lift', pts: [vec(at(b, -2.9, 0.1, 0.95)), vec(at(b, -2.9, 6.75, 0.95))], yaw: b.yaw + PI }] }); }

  /* ---------------- the steps are shut while they're working ---------------- */
  const HURDLES = [22.5, 157.5, 202.5, 247.5, -22.5, 292.5].map((deg) => polar(deg, 3.62)); // they stop her, and she can hop them
  out.push({ id: 'hurdles', x: 0, z: 0, reach: 4, draw: (k) => { for (const p of HURDLES) { k.at(p.x, 0, p.z, Math.atan2(p.x, p.z), () => { for (const s of [-1, 1]) timber(k, [s * 0.62, 0, 0.16], [s * 0.62, 0.95, 0], 0.055, RAW); for (const y of [0.45, 0.78]) { k.use(y > 0.6 ? paint(C.teal, 0.6) : PINE); k.box(0, y, 0.05, 1.5, 0.13, 0.03, 'lrtbfk'); } }); } }, solid: HURDLES.flatMap((p) => { const a = Math.atan2(p.x, p.z); return [-0.6, -0.2, 0.2, 0.6].map((o) => [p.x + Math.cos(a) * o, p.z - Math.sin(a) * o, 0.14]); }), low: HURDLES.map((p) => [p.x, p.z, Math.atan2(p.x, p.z), 0.75, 0.1, 0.85]) });

  /* ---------------- the streets, and over the canal ---------------- */
  out.push({ id: 'streets', x: 0, z: 0, reach: 40, draw: (k, T2) => {
    for (const n of Object.keys(STREET)) { const a = STREET[n]; for (const [d, s] of [[30.5, 1], [37.8, -1]]) { const p = inStreet(n, d, s * 2.35), yaw = Math.atan2(-Math.cos(a), -Math.sin(a)); // props from the ground to the walls, and a sheet over the gap
      T2.prop([[p.x, 0.3, p.z, p.x, 4, p.z, 0.3]], () => { for (const o of [-0.9, 0.9]) { const q = inStreet(n, d + o, s * 2.0), r = inStreet(n, d + o, s * 3.2, 4.4); timber(k, [q.x, 0, q.z], [r.x, 4.4, r.z], 0.15, RAW); } const u = inStreet(n, d - 1.1, s * 3.0, 4.45), w = inStreet(n, d + 1.1, s * 3.0, 4.45); timber(k, u.toArray(), w.toArray(), 0.14, PINE); }); void yaw; }
      const A = inStreet(n, 30.6, -3.2, 4.7), B2 = inStreet(n, 34.6, -3.2, 6.6), C2 = inStreet(n, 34.6, 3.2, 6.6), D2 = inStreet(n, 30.6, 3.2, 4.7); const m = [[...inStreet(n, 32.6, -3, 5.6).toArray(), ...inStreet(n, 32.6, 3, 5.6).toArray(), 1.6]]; m.over = true; T2.prop(m, () => sail(k, A.toArray(), B2.toArray(), C2.toArray(), D2.toArray(), 0.0, C.canvas, 2, 5)); }
  } });
  out.push({ id: 'bank', x: -42.4, z: 1.9, reach: 1.8, solid: [[-41.6, -2.15, 0.35], [-42.4, -2.15, 0.35], [-43.2, -2.15, 0.35]], low: [[-42.4, -2.15, E, 0.42, 1.2, 0.42]], draw: (k) => { k.at(-42.4, 0, -2.15, E, () => stack(k, 12, 2.4)); boards(k, [[-36.4, 0.5], [-38.9, 0.2], [-41.3, 0.5], [-43.7, 0.25], [-46, 0.4]]); patch(k, -40.4, -1.2, 0.8, C.dust, { seed: 5 }); } });
  out.push({ id: 'west:foot', west: true, x: -60, z: 0, reach: 5, solid: [[-58.4, -4.4, 0.5], [-59.6, -4.6, 0.5], [-57.3, 2.45, 0.2], [-57.3, -2.45, 0.2]], draw: (k, T2) => {
    for (const s of [-1, 1]) T2.prop([[-57.3, 0, s * 2.45, -57.3, 5.4, s * 0.6, 0.2]], () => { timber(k, [-57.3, 0, s * 2.45], [-57.3, 5.6, s * 0.12], 0.2, RAW); timber(k, [-57.3, 2.3, s * 1.5], [-57.3, 3.4, 0], 0.09, DARK); }); T2.prop([[-57.3, 2.3, -1.5, -57.3, 2.3, 1.5, 0.12]], () => { timber(k, [-57.3, 2.9, -1.35], [-57.3, 2.9, 1.35], 0.13, PINE); }); T2.prop([[-57.3, 5.5, 0, -55.0, 5.5, 0, 0.3]], () => { timber(k, [-58.3, 5.5, 0], [-54.6, 5.7, 0], 0.18, RAW); k.use(IRON); k.with({ cast: false }, () => k.tube([[-54.9, 5.6, 0], [-54.9, 3.6, 0]], 0.03, 4)); k.at(-54.9, 3.2, 0, 0.6, () => { k.use(tint(F.plank, C.raw)); k.box(0, 0, 0, 0.8, 0.6, 0.6, 'lrtbfk'); }); });
    k.at(-59.0, 0, -4.5, E + 0.1, () => stack(k, 11, 2.4)); patch(k, -59.6, 0.6, 1.5, C.dust, { y: 0.016, seed: 3 }); hose(k, [[-56.4, 0.07, 1.9], [-58, 0.07, 2.2], [-61, 0.07, 3.1], [-63.5, 0.07, 5.2]], 0.06, 1); arc(k, 1.9, 0, PI * 2, 0.06, '#f2eee0', { x: -60.4, z: 1.2, y: 0.02, dash: 1, seg: 30 });
  } });
  void only; void rope; return out;
}
