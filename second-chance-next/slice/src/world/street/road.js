/* WORLD / STREET: what you walk on, and what stands in it. The road is flat and at nothing, always: it has to be a mirror. So its story is told in
   iron and stone laid level with it: tram rails, kerbs, gratings, a patch where the water board has been. */
import { write, board, crate, sack, wheel, heap, railing } from './kit.js';

export function road(m, map) {
  for (const f of map.floors) { const [w, d] = f.size, [x, z] = f.at, y = f.y; if (f.id === 'kitchen' || f.id === 'store_step' || f.id === 'recess' || f.id === 'yard') continue; const step = f.id === 'front_step' || f.id === 'rooms_step'; if (step) continue;
    /* cut into pieces a street can be seen by, so the parts behind you are not drawn */
    const kind = f.id === 'alley' ? 'setts' : f.mat, chunk = v => f.id === 'alley' ? 'alley' : v < -15 ? 'west' : v < 15 ? 'mid' : 'east'; for (let a = x - w / 2; a < x + w / 2 - 1e-6;) { let b = Math.min(x + w / 2, a < -15 ? -15 : a < 15 ? 15 : 30); if (f.id === 'alley') b = x + w / 2; const c = chunk((a + b) / 2); m.set({ chunk: c }, () => { m.quad([a, y, z + d / 2], [b, y, z + d / 2], [b, y, z - d / 2], [a, y, z - d / 2], { kind, tone: kind === 'pave' ? 0.4 : kind === 'setts' ? 0.27 : 0.25 }); }); a = b; } }
  /* kerbs: long stones, not all the same length */
  const kerb = (x0, x1, z, s) => { for (let x = x0; x < x1;) { const n = Math.min(x1, x + m.r.range(0.8, 1.15)); m.set({ chunk: x < -15 ? 'west' : x < 15 ? 'mid' : 'east' }, () => m.box(x + 0.004, 0, s > 0 ? z - 0.16 : z, n - 0.004, 0.155 + m.r.range(-0.003, 0.004), s > 0 ? z : z + 0.16, { kind: 'stone', tone: 0.42 * m.r.range(0.85, 1.1), skip: s > 0 ? 'nd' : 'sd' })); x = n; } };
  kerb(-30, 30, 2, 1); kerb(-30, -2.75, 9, -1); kerb(2.75, 30, 9, -1); m.set({ chunk: 'mid' }, () => { for (const [x, s] of [[-2.75, -1], [2.75, 1]]) for (let z = 9; z < 11; z += 1) m.box(s < 0 ? x - 0.16 : x, 0, z + 0.004, s < 0 ? x : x + 0.16, 0.156, z + 0.996, { kind: 'stone', tone: 0.4, skip: 'd' + (s < 0 ? 'w' : 'e') }); });
  /* the tram. Two rails with a groove worn in them, and setts between, all the way to the river */
  for (const [a, b, c] of [[-30, -15, 'west'], [-15, 15, 'mid'], [15, 30, 'east']]) m.set({ chunk: c }, () => { for (const z of [4.78, 6.215]) { m.box(a, 0, z - 0.032, b, 0.004, z + 0.032, { kind: 'rail', tone: 0.085, skip: 'dwe' }); m.box(a, 0, z + (z < 5.5 ? 0.034 : -0.075), b, 0.0032, z + (z < 5.5 ? 0.075 : -0.034), { kind: 'iron', tone: 0.05, skip: 'dwe' }); } });
  gratings(m); wires(m); truck(m); cart(m); phone(m); posts(m); west(m); gate(m);
}
const chunkOf = x => x < -15 ? 'west' : x < 15 ? 'mid' : 'east';
function gratings(m) {
  for (const [x, z] of [[-24.5, 2.28], [-12.2, 8.72], [-3.6, 2.28], [9.9, 2.28], [13.4, 8.72], [24.6, 2.28]]) m.set({ chunk: chunkOf(x) }, () => m.at(x, 0, z, 0, () => { m.box(-0.26, 0, -0.17, 0.26, 0.005, 0.17, { kind: 'iron', tone: 0.05, skip: 'd' }); for (let i = 0; i < 9; i++) m.box(-0.22 + i * 0.05, 0.005, -0.13, -0.2 + i * 0.05, 0.011, 0.13, { kind: 'rail', tone: 0.12, skip: 'd' }); }));
  for (const [x, z, r] of [[-15.6, 7.5, 0.33], [1.7, 3.2, 0.33], [21, 7.7, 0.33], [6.1, 7.6, 0.2]]) m.set({ chunk: chunkOf(x) }, () => { m.lathe(x, 0, z, [[r + 0.05, 0], [r + 0.05, 0.004], [r, 0.004], [r, 0.002], [0.001, 0.002]], { kind: 'iron', tone: 0.09, k: 20 }); for (let i = -3; i <= 3; i++) { const h = Math.sqrt(Math.max(0, (r * 0.86) ** 2 - (i * r * 0.24) ** 2)); m.box(x - h, 0.002, z + i * r * 0.24 - 0.012, x + h, 0.006, z + i * r * 0.24 + 0.012, { kind: 'rail', tone: 0.12, skip: 'd' }); } });
  /* where the road has been dug up and put back worse */
  m.set({ chunk: 'mid' }, () => m.quad([7.2, 0.0015, 8.6], [9.9, 0.0015, 8.75], [9.8, 0.0015, 7.2], [7.3, 0.0015, 7.1], { kind: 'road', tone: 0.19 })); m.set({ chunk: 'west' }, () => m.quad([-20.4, 0.0015, 8.3], [-17.2, 0.0015, 8.4], [-17.1, 0.0015, 7.2], [-20.3, 0.0015, 7.3], { kind: 'road', tone: 0.2 }));
  /* a double yellow would be wrong: this is a white line somebody painted for the ferry queue, thirty years ago */
  m.set({ chunk: 'east' }, () => { for (let i = 0; i < 5; i++) m.box(23.5 + i * 1.2, 0, 8.2, 24.4 + i * 1.2, 0.0025, 8.3, { kind: 'road', tone: 0.5, skip: 'd' }); m.at(25.4, 0.003, 7.5, 0, () => write(m, 'QUEUE', 0, 0, 0.5, { z: 0, kind: 'road', tone: 0.45, sx: 1.4 }), -90); });
}
function wires(m) {
  m.set({ chunk: 'roofs' }, () => {
    for (const z of [5.0, 5.95]) for (let x = -34; x < 34; x += 12) m.wire([x, 5.75, z], [x + 12, 5.75, z], 0.1, 0.014, { seg: 6 });
    for (const x of [-22, -10, 2, 14, 26]) { const a = x < -14 ? 8.6 : x > 16 && x < 22 ? 6.5 : 7.2, b = x < -2.75 ? 7.0 : x < 22 ? 5.6 : 7.4; m.wire([x, a, 0.02], [x, 5.8, 5.0], -0.02, 0.011, { seg: 3 }); m.wire([x, 5.8, 5.0], [x, 5.8, 5.95], 0, 0.011, { seg: 2 }); m.wire([x, 5.8, 5.95], [x, b, 10.98], -0.02, 0.011, { seg: 3 }); m.box(x - 0.02, 5.74, 4.96, x + 0.02, 5.83, 5.04, { kind: 'iron', tone: 0.1 }); m.box(x - 0.02, 5.74, 5.91, x + 0.02, 5.83, 5.99, { kind: 'iron', tone: 0.1 }); m.box(x - 0.06, a - 0.06, 0, x + 0.06, a + 0.06, 0.05, { kind: 'iron', tone: 0.12, skip: 'n' }); m.box(x - 0.06, b - 0.06, 10.95, x + 0.06, b + 0.06, 11, { kind: 'iron', tone: 0.12, skip: 's' }); }
    /* the telephone goes over the road to the box, and to a man who will never pay his bill */
    m.wire([-13, 9.3, 0.1], [-5.8, 2.7, 9.55], 0.7, 0.012); m.wire([15.5, 8.2, 0.05], [13.2, 6.7, 11.1], 0.5, 0.012); m.wire([-14.2, 8.3, 0.05], [-16, 9.2, 10.95], 0.5, 0.013); m.wire([11, 8.2, 0.05], [21.9, 9, 11.2], 0.6, 0.012);
  });
}
/* the ice company's lorry, 5.6 by 2.1, left where the driver got down. Bonnet to the east */
function truck(m) {
  m.set({ chunk: 'mid' }, () => m.at(-10.2, 0, 3.35, 90, () => {                                                  // +z is its nose
    const I = { kind: 'iron', tone: 0.17 }, W = { kind: 'wood', tone: 0.19 };
    for (const [z, two] of [[-1.7, true], [1.85, false]]) for (const s of [-1, 1]) m.at(s * (two ? 0.86 : 0.84), 0.43, z, 90, () => { wheel(m, 0.43, { w: 0.2 }); if (two) m.at(0, 0, -s * 0.24, 0, () => wheel(m, 0.43, { w: 0.2 })); });
    m.box(-0.42, 0.52, -2.75, -0.32, 0.68, 2.55, I); m.box(0.32, 0.52, -2.75, 0.42, 0.68, 2.55, I); m.rod([-0.8, 0.43, -1.7], [0.8, 0.43, -1.7], 0.06, { ...I, k: 6 }); m.rod([-0.8, 0.43, 1.85], [0.8, 0.43, 1.85], 0.045, { ...I, k: 6 }); m.ball(0, 0.43, -1.7, 0.17, { ...I, k: 8 });
    /* the body: an insulated box on a timber frame, double doors at the back */
    m.box(-1.04, 0.72, -2.78, 1.04, 0.84, 0.72, W); m.box(-1.0, 0.84, -2.72, 1.0, 2.62, 0.62, { kind: 'paint', tone: 0.36 }); m.box(-1.05, 2.6, -2.78, 1.05, 2.7, 0.68, { kind: 'paint', tone: 0.24 }); for (const z of [-2.74, -1.62, -0.5, 0.58]) for (const s of [-1, 1]) m.box(s * 1.0 - 0.02 * (s < 0 ? 1.6 : -0.2) - (s > 0 ? 0.01 : 0), 0.84, z, s * 1.0 + 0.036 * (s > 0 ? 1 : 0.3), 2.6, z + 0.07, { kind: 'paint', tone: 0.27 });
    for (const s of [-1, 1]) m.at(s * 1.02, 0, -1.06, s * 90, () => { write(m, 'GANTRY ICE', 0, 1.72, 0.36, { z: 0.01, tone: 0.07, t: 0.2, sx: 1.1 }); write(m, 'KEEPS', 0, 1.22, 0.24, { z: 0.01, tone: 0.12, sx: 1.6, gap: 0.5 }); });
    m.at(0, 0, -2.72, 180, () => { for (const s of [-0.49, 0.49]) { m.box(s - 0.45, 0.9, 0, s + 0.45, 2.52, 0.04, { kind: 'paint', tone: 0.31, skip: 'n' }); for (const y of [1.15, 2.2]) m.box(s < 0 ? -0.98 : 0.5, y, 0.04, s < 0 ? -0.5 : 0.98, y + 0.05, 0.055, { ...I, tone: 0.12 }); } m.rod([0.06, 0.95, 0.07], [0.06, 2.45, 0.07], 0.014, { ...I, tone: 0.3, k: 5 }); m.box(-0.55, 0.45, -0.1, 0.55, 0.5, 0.18, { ...I, tone: 0.14 }); m.box(-0.8, 0.95 - 0.4, 0, -0.62, 0.66, 0.04, { kind: 'glass', tone: 0.1 }); m.box(0.5, 0.52, 0.02, 0.9, 0.65, 0.05, { kind: 'paint', tone: 0.6 }); write(m, 'G 4471', 0.7, 0.545, 0.085, { z: 0.054, tone: 0.06, fit: 0.36 }); });
    /* the cab, square and upright, then a long bonnet with louvres, wings, and a radiator like a gravestone */
    const P = { kind: 'paint', tone: 0.15 }; m.box(-0.86, 0.72, 0.7, 0.86, 1.45, 1.75, P); m.box(-0.84, 1.45, 0.7, 0.84, 2.18, 0.78, P); for (const s of [-1, 1]) { m.box(s * 0.84 - 0.04, 1.45, 0.78, s * 0.84 + 0.04, 2.18, 0.86, P); m.box(s * 0.82 - 0.04, 1.45, 1.62, s * 0.82 + 0.04, 2.18, 1.72, P); m.box(s * 0.83 - 0.006, 1.45, 0.86, s * 0.83 + 0.006, 2.1, 1.62, { kind: 'pane', tone: 0.04 }); m.box(s * 0.87 - 0.008, 0.8, 0.86, s * 0.87 + 0.008, 1.44, 1.66, { ...P, tone: 0.18 }); m.box(s * 0.88 - 0.02, 1.32, 1.5, s * 0.88 + 0.02, 1.35, 1.62, { ...I, tone: 0.5 }); }
    m.box(-0.9, 2.18, 0.64, 0.9, 2.28, 1.86, P); m.quad([-0.79, 1.45, 1.73], [0.79, 1.45, 1.73], [0.79, 2.18, 1.68], [-0.79, 2.18, 1.68], { kind: 'pane', tone: 0.04 }); m.box(-0.02, 1.45, 1.68, 0.02, 2.18, 1.75, P);
    m.box(-0.46, 0.7, 1.75, 0.46, 1.36, 2.66, P); m.quad([-0.46, 1.36, 2.66], [0, 1.44, 2.66], [0, 1.47, 1.75], [-0.46, 1.36, 1.75], P); m.quad([0, 1.44, 2.66], [0.46, 1.36, 2.66], [0.46, 1.36, 1.75], [0, 1.47, 1.75], P); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) m.box(s * 0.46 - 0.008, 0.88, 1.92 + i * 0.09, s * 0.46 + 0.012 * s + 0.004, 1.2, 1.95 + i * 0.09, { ...P, tone: 0.09 });
    m.box(-0.42, 0.66, 2.66, 0.42, 1.46, 2.74, { ...I, tone: 0.4 }); m.box(-0.35, 0.74, 2.735, 0.35, 1.36, 2.75, { ...I, tone: 0.08 }); for (let i = 0; i < 9; i++) m.box(-0.32 + i * 0.078, 0.74, 2.745, -0.308 + i * 0.078, 1.36, 2.758, { ...I, tone: 0.3 });
    for (const s of [-1, 1]) { m.tube([[s * 0.76, 0.62, 1.2], [s * 0.76, 0.66, 1.38], [s * 0.76, 0.9, 1.62], [s * 0.76, 0.98, 1.9], [s * 0.76, 0.9, 2.18], [s * 0.76, 0.62, 2.4]], 0.02, { ...P, k: 4 }); const arc = [[1.2, 0.6], [1.4, 0.72], [1.6, 0.9], [1.85, 0.98], [2.1, 0.92], [2.34, 0.66]]; for (let i = 0; i < 5; i++) { const [z0, y0] = arc[i], [z1, y1] = arc[i + 1], a = s > 0 ? 0.5 : -0.98, b = s > 0 ? 0.98 : -0.5; m.quad([a, y1, z1], [b, y1, z1], [b, y0, z0], [a, y0, z0], P); m.quad([a, y0 - 0.01, z0], [b, y0 - 0.01, z0], [b, y1 - 0.01, z1], [a, y1 - 0.01, z1], { ...P, tone: 0.07 }); } m.box(s * 0.7 - 0.2, 0.48, 0.2, s * 0.7 + 0.24, 0.54, 1.22, { ...I, tone: 0.12 }); m.at(s * 0.62, 1.06, 2.5, 0, () => { m.lathe(0, 0, 0, [[0.001, 0], [0.09, 0.03], [0.13, 0.13], [0.13, 0.15]], { ...I, tone: 0.3, k: 12 }); }, 90); m.at(s * 0.62, 1.06, 2.655, 0, () => m.fan(Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * 6.28318) * 0.115, Math.sin(i / 12 * 6.28318) * 0.115, 0]), { kind: 'pane', tone: 0.3 })); }
    m.box(-0.95, 0.5, 2.68, 0.95, 0.6, 2.78, { ...I, tone: 0.3 });
  }));
  m.set({ chunk: 'mid' }, () => { m.at(-13.35, 0.15, 0.95, 8, () => crate(m, 0.7, 0.45, 0.5, { mark: 'ICE' })); });
}
function cart(m) { /* the coalman's, shafts down */
  m.set({ chunk: 'east' }, () => m.at(20.8, 0, 3.35, 90, () => {
    const W = { kind: 'wood', tone: 0.18 }; for (const s of [-1, 1]) { m.at(s * 0.78, 0.56, -0.5, 90, () => wheel(m, 0.56, { spokes: 12 })); m.at(s * 0.7, 0.36, 1.05, 90, () => wheel(m, 0.36, { spokes: 10 })); }
    m.rod([-0.8, 0.56, -0.5], [0.8, 0.56, -0.5], 0.04, { kind: 'iron', tone: 0.1 }); m.rod([-0.72, 0.36, 1.05], [0.72, 0.36, 1.05], 0.035, { kind: 'iron', tone: 0.1 }); m.box(-0.62, 0.72, -1.5, 0.62, 0.82, 1.5, W); for (const s of [-1, 1]) { for (const y of [0.86, 1.02, 1.18]) m.box(s * 0.62 - 0.02, y, -1.5, s * 0.62 + 0.02, y + 0.13, 1.5, { ...W, tone: 0.15 + y * 0.04 }); for (const z of [-1.45, -0.5, 0.5, 1.4]) m.box(s * 0.65 - 0.025, 0.7, z, s * 0.65 + 0.025, 1.36, z + 0.07, { ...W, tone: 0.22 }); } for (const z of [-1.5, 1.46]) m.box(-0.62, 0.82, z, 0.62, 1.32, z + 0.04, W);
    for (const [x, z, a] of [[-0.3, -1.1, 10], [0.28, -1.05, -20], [-0.28, -0.4, 30], [0.32, -0.35, 5], [0, 0.35, -12]]) m.at(x, 0.82, z, a, () => sack(m, 0.52, 0.62, 0.44, { tone: 0.12 })); m.at(0, 0.8, 1.0, 0, () => heap(m, 1.1, 0.8, 0.5, { tone: 0.05, n: 6 })); m.box(-0.1, 1.36, 1.3, 0.1, 1.5, 1.34, { kind: 'paint', tone: 0.5 }); for (const s of [-0.36, 0.36]) m.beam([s, 0.66, 1.3], [s, 0.06, 1.62], 0.06, 0.06, W);
  }));
}
function phone(m) { /* a wooden telephone box, one metre square, glass on four sides */
  m.set({ chunk: 'mid' }, () => m.at(-5.8, 0.15, 9.55, 180, () => {                                              // its door faces the road
    const P = { kind: 'paint', tone: 0.17 }; m.box(-0.5, 0, -0.5, 0.5, 0.08, 0.5, { kind: 'stone', tone: 0.3, skip: 'd' }); for (const x of [-0.46, 0.46]) for (const z of [-0.46, 0.46]) m.box(x - 0.045, 0.08, z - 0.045, x + 0.045, 2.2, z + 0.045, P); m.box(-0.52, 2.15, -0.52, 0.52, 2.38, 0.52, P); m.lathe(0, 2.38, 0, [[0.62, 0], [0.5, 0.05], [0.12, 0.13], [0.001, 0.14]], { ...P, k: 4 });
    for (let s = 0; s < 4; s++) m.at(0, 0, 0, s * 90, () => { m.box(-0.42, 0.08, 0.44, 0.42, 0.78, 0.475, P); for (const y of [0.78, 1.22, 1.66, 2.1]) m.box(-0.42, y, 0.445, 0.42, y + 0.035, 0.475, P); for (const x of [-0.14, 0.14]) m.box(x - 0.012, 0.8, 0.45, x + 0.012, 2.15, 0.472, P); m.set({ lod: 1 }, () => m.quad([-0.42, 0.8, 0.46], [0.42, 0.8, 0.46], [0.42, 2.12, 0.46], [-0.42, 2.12, 0.46], { kind: 'glass', tone: 0.05 })); m.at(0, 2.19, 0.522, 0, () => write(m, 'TELEPHONE', 0, 0, 0.13, { z: 0.004, tone: 0.72, fit: 0.86 })); });
    /* the instrument, and the receiver left off it, swinging or not */
    m.box(-0.17, 1.1, -0.43, 0.17, 1.55, -0.3, { kind: 'iron', tone: 0.1 }); m.rod([0, 1.42, -0.3], [0, 1.42, -0.285], 0.09, { kind: 'iron', tone: 0.36, k: 12, caps: true }); m.box(-0.3, 0.98, -0.43, 0.3, 1.01, -0.2, { kind: 'wood', tone: 0.24 }); m.box(-0.12, 1.01, -0.36, 0.1, 1.06, -0.22, { kind: 'paper', tone: 0.5 }); m.tube([[0.2, 1.3, -0.36], [0.24, 1.02, -0.3], [0.25, 0.78, -0.28]], 0.007, { kind: 'cloth', tone: 0.08, k: 4 }); m.tube([[0.25, 0.78, -0.28], [0.25, 0.72, -0.26], [0.25, 0.6, -0.26], [0.25, 0.56, -0.28]], [0.03, 0.02, 0.02, 0.032], { kind: 'iron', tone: 0.09, k: 7, caps: true });
  }));
}
function posts(m) {
  /* the lamp he stops under. A post, a swan neck, a hood */
  m.set({ chunk: 'east' }, () => m.at(17.4, 0.15, 0.62, 0, () => { m.lathe(0, 0, 0, [[0.17, 0], [0.17, 0.1], [0.13, 0.16], [0.12, 0.75], [0.14, 0.8], [0.075, 0.9], [0.06, 3.4], [0.085, 3.44], [0.055, 3.5], [0.045, 4.4]], { kind: 'iron', tone: 0.12, k: 10 }); m.tube([[0, 4.4, 0], [0, 4.78, 0.06], [0, 4.98, 0.3], [0, 4.94, 0.66], [0, 4.75, 0.88]], 0.032, { kind: 'iron', tone: 0.12, k: 7 }); m.rod([-0.28, 3.7, 0], [0.28, 3.7, 0], 0.014, { kind: 'iron', tone: 0.12, k: 5 }); }));
  /* bollards where the lorries used to cut the corner, and a hydrant */
  m.set({ chunk: 'mid' }, () => { for (const x of [-3.05, 3.0]) m.lathe(x, 0.15, 9.32, [[0.13, 0], [0.12, 0.05], [0.09, 0.12], [0.085, 0.72], [0.11, 0.76], [0.1, 0.84], [0.001, 0.92]], { kind: 'iron', tone: 0.14, k: 10 }); m.at(-12.4, 0.15, 9.6, 0, () => { m.lathe(0, 0, 0, [[0.16, 0], [0.16, 0.05], [0.11, 0.08], [0.11, 0.5], [0.15, 0.53], [0.15, 0.57], [0.1, 0.68], [0.03, 0.74], [0.03, 0.79]], { kind: 'iron', tone: 0.24, k: 10 }); for (const a of [0, 90, -90]) m.at(0, 0.4, 0, a, () => m.rod([0, 0, 0.08], [0, 0, 0.18], a ? 0.04 : 0.055, { kind: 'iron', tone: 0.26, k: 8, caps: true })); }); });
}
function west(m) {
  /* ROAD UP. Tall boards right across, and what they are digging heaped against them */
  m.set({ chunk: 'west' }, () => {
    m.at(-29.7, 0, 5.5, 90, () => { for (let x = -5.5; x < 5.5; x += 0.2) { const h = 3.6 + ((x * 50 | 0) % 3) * 0.02; m.box(x + 0.002, 0.05, -0.05, x + 0.198, h, 0, { kind: 'wood', tone: 0.2 * m.r.range(0.75, 1.2), skip: 'ndwe' }); } for (const y of [0.7, 2.7]) m.box(-5.5, y, 0, 5.5, y + 0.12, 0.05, { kind: 'wood', tone: 0.15, skip: 'n' }); write(m, 'ROAD UP', 0.2, 1.35, 0.85, { z: 0.02, tone: 0.72, worn: true, t: 0.19 }); });
    m.at(-28.5, 0, 3.1, 0, () => heap(m, 1.9, 1.6, 0.75, { kind: 'stone', tone: 0.24, n: 8 })); m.at(-28.6, 0, 8.2, 0, () => heap(m, 1.7, 1.3, 0.55, { kind: 'stone', tone: 0.16, n: 7 }));
    m.at(-27.35, 0, 3.0, 78, () => { for (const x of [-0.75, 0.75]) { m.beam([x, 0, 0.3], [x, 1.0, 0], 0.05, 0.07, { kind: 'wood', tone: 0.26 }); m.beam([x, 0, -0.3], [x, 1.0, 0], 0.05, 0.07, { kind: 'wood', tone: 0.26 }); } for (let i = 0; i < 8; i++) m.box(-1 + i * 0.25, 0.76, 0.05, -0.75 + i * 0.25, 0.96, 0.08, { kind: 'paint', tone: i % 2 ? 0.12 : 0.5 }); });
    m.rod([-28.9, 0.62, 2.7], [-27.9, 0.75, 3.5], 0.02, { kind: 'wood', tone: 0.3, k: 5 });
  });
}
function gate(m) {
  /* the landing gates, chained: bars, and black river beyond */
  m.set({ chunk: 'east' }, () => {
    m.at(29.85, 0, 0, -90, () => { /* x runs along the gate, z out towards the street */ for (const z of [0.25, 3.55, 7.35, 10.75]) { m.box(z - 0.25, 0, -0.25, z + 0.25, 3.3, 0.25, { kind: 'wall', tone: 0.3, skip: 'd' }); m.box(z - 0.31, 3.3, -0.31, z + 0.31, 3.45, 0.31, { kind: 'stone', tone: 0.38 }); m.lathe(z, 3.45, 0, [[0.09, 0], [0.16, 0.12], [0.19, 0.24], [0.12, 0.4], [0.001, 0.45]], { kind: 'stone', tone: 0.36, k: 10 }); }
      for (const [a, b] of [[0.5, 3.3], [3.8, 5.43], [5.47, 7.1], [7.6, 10.5]]) { railing(m, a, b, 0.1, 2.95, { gap: 0.14, tone: 0.1, bars: false, post: 3, finial: true, lowAt: 0.12 }); m.box(a, 1.35, -0.02, b, 1.4, 0.02, { kind: 'iron', tone: 0.1 }); for (let x = a + 0.13; x < b - 0.05; x += 0.14) m.rod([x, 0.12, 0], [x, 3.2, 0], 0.011, { kind: 'iron', tone: 0.1, k: 4 }); }
      for (const [dy, dip] of [[0, 0.3], [0.1, 0.2]]) m.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = t * 2 - 1; return [5.45 + a * 0.26, 1.42 + dy - dip * (1 - a * a), 0.05 + 0.03 * (1 - a * a)]; }), 0.01, { kind: 'iron', tone: 0.16, k: 4 }); m.box(5.39, 1.13, 0.05, 5.51, 1.27, 0.11, { kind: 'iron', tone: 0.3 }); m.at(5.45, 2.0, 0.03, 0, () => board(m, [['FERRY', 0.62], ['NO SERVICE', 0.5]], 0, 0, 1.3, 0.62, { tone: 0.62, ink: 0.08 })); });
  });
}
