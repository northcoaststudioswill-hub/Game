/* WORLD / STREET: Halloran Alley. Setts and a gutter, the Lethe's back wall on one side and ROOMS on the other, the kitchen door, the fire escape,
   a porch with nowhere to go, and at the end a wall with words on it. Here x is -2.75 to 2.75 and z runs from 11 to 35. */
import { facade, bill, leaf, downpipe, gutter, crate, sack, bottle, ladder, railing, shade } from './kit.js';

export function alley(m) { west(m); east(m); end(m); kitchen(m); escape(m); clutter(m); overhead(m); }

function west(m) {
  const T = 0.29; m.set({ chunk: 'alley' }, () => {
    const F = facade(m, 'W', 11, 37, 0, 11, { tone: T, shade: (z, y) => (y < 0.6 ? 0.7 : y < 2.4 && z > 20 ? 0.92 : 1) });
    F.hole(16.5, 0, 1.0, 2.3); F.put(16.5, 0, () => { m.small(() => { const S = { kind: 'stone', tone: 0.34 }; m.box(-0.62, 0, -0.02, -0.5, 2.3, 0.035, { ...S, skip: 'n' }); m.box(0.5, 0, -0.02, 0.62, 2.3, 0.035, { ...S, skip: 'n' }); m.box(-0.72, 2.3, -0.02, 0.72, 2.56, 0.05, { ...S, skip: 'n' }); m.box(-0.62, 0, -0.25, 0.62, 0.12, 0.3, { ...S, tone: 0.38 }); }, 2); });
    /* the lamp over the step */
    F.put(16.5, 2.5, () => { m.at(0, 0.06, 0.15, 0, () => shade(m, 'step', { r: 0.13 })); m.small(() => m.tube([[0, 0.3, 0.15], [0, 0.4, 0.14], [0, 0.42, 0.06], [0, 0.42, 0]], 0.013, { kind: 'iron', tone: 0.12, k: 5 })); });
    /* the bulb by the bins, in a wire cage. A bottle could reach it */
    F.put(25.4, 3.4, () => { m.at(0, 0, 0.15, 0, () => shade(m, 'alley', { r: 0.18, cage: true })); m.small(() => { m.tube([[0, 0.26, 0.15], [0, 0.42, 0.14], [0, 0.46, 0.06], [0, 0.46, 0]], 0.015, { kind: 'iron', tone: 0.12, k: 5 }); m.box(-0.06, 0.36, 0, 0.06, 0.56, 0.02, { kind: 'iron', tone: 0.1, skip: 'n' }); }); m.tube([[0, 0.5, 0.012], [0, 3.1, 0.012], [0.5, 3.18, 0.012], [6.5, 3.2, 0.012]], 0.011, { kind: 'iron', tone: 0.1, k: 4 }); });
    F.window(13.3, 1.75, 0.8, 0.95, { grille: true }).window(19.4, 1.65, 0.95, 1.05, { grille: true, blind: 0.4 }).window(29.3, 1.75, 0.8, 0.95, { grille: true, boards: true });
    for (const z of [13.6, 18.2, 22.6, 27.6, 32.2]) { F.window(z, 4.75, 0.95, 1.6, { head: 'arch', blind: z === 22.6 ? 0.5 : z === 32.2 ? 1 : 0, curtain: z === 13.6 }); F.window(z, 8.05, 0.9, 1.45, { lit: z === 27.6 ? 0.16 : 0, blind: z === 27.6 ? 0.55 : 0 }); }
    F.band(4.22, 0.12, 0.05).band(7.35, 0.12, 0.05).band(10.7, 0.14, 0.12);
    /* the kitchen breathes out through here: a tin duct up the wall, and what comes out of it */
    F.put(18.05, 2.75, () => { m.small(() => { m.box(-0.24, 0, 0, 0.24, 0.42, 0.3, { kind: 'tin', tone: 0.2, skip: 'n' }); for (let i = 0; i < 5; i++) m.box(-0.2, 0.05 + i * 0.07, 0.3, 0.2, 0.08 + i * 0.07, 0.33, { kind: 'tin', tone: 0.26 }); }); m.tube([[0, 0.42, 0.16], [0, 8.4, 0.16], [0, 8.6, 0.2], [0, 8.75, 0.45]], 0.13, { kind: 'tin', tone: 0.2, k: 9, n: 14 }); m.small(() => { for (let y = 1.2; y < 8.2; y += 1.4) m.box(-0.17, y, 0, 0.17, y + 0.04, 0.3, { kind: 'iron', tone: 0.12, skip: 'n' }); }, 6); });
    F.patch(18.05, 1.75, 0.55, 1.0, { tone: 0.16 });
    for (const [z, y1] of [[14.75, 10.5], [21.35, 10.5], [30.6, 10.5]]) F.put(z, 0, () => downpipe(m, 0, 0, y1, { hopper: z < 15 })); F.put(24.5, 1.35, () => { m.small(() => { m.box(-0.2, 0, 0, 0.2, 0.5, 0.17, { kind: 'iron', tone: 0.19, skip: 'n' }); m.rod([0, 0.34, 0.17], [0, 0.34, 0.185], 0.09, { kind: 'glass', tone: 0.3, k: 10, caps: true }); m.tube([[-0.1, 0, 0.08], [-0.1, -1.3, 0.08]], 0.018, { kind: 'iron', tone: 0.14, k: 5 }); m.tube([[0.1, 0, 0.08], [0.1, -0.25, 0.08], [0.1, -0.3, 0.02]], 0.018, { kind: 'iron', tone: 0.14, k: 5 }); }); });
    /* painted once a year, and ignored */
    F.text('POST NO BILLS', 27.35, 2.42, 0.3, { tone: 0.6, worn: true, t: 0.19 }); F.put(27.0, 1.1, () => { bill(m, 0, 0, 0.7, 1.05, [['BOXING', 0.18], ['-', 0.04], ['SAT. NIGHT', 0.13], ['TEN', 0.2], ['ROUNDS', 0.14]]); bill(m, 0.75, 0.1, 0.55, 0.78, [['LOST', 0.24], ['ONE GREY CAT', 0.13], ['-', 0.05]]); bill(m, -0.72, 0.04, 0.6, 0.86, [['DANCE', 0.2], ['AT THE PIER', 0.11], ['-', 0.05], ['LADIES FREE', 0.13]]); });
    F.text('LETHE', 12.35, 3.45, 0.42, { tone: 0.55, worn: true }); F.text('KITCHEN', 14.95, 2.72, 0.2, { tone: 0.55, worn: true });
    F.done();
  });
}
function east(m) {
  const T = 0.34; m.set({ chunk: 'alley' }, () => {
    const F = facade(m, 'E', 11, 37, 0, 6.4, { tone: T, shade: (z, y) => (y < 0.6 ? 0.7 : 1) });
    /* the porch. One person deep. Whatever door it had was bricked up years ago, in a different brick */
    F.recess(30, 0.15, 1.6, 2.25, 0.8, { kind: 'wall', tone: 0.3, sill: { kind: 'pave', tone: 0.36 }, back: { kind: 'wall', tone: 0.43 } }); F.put(30, 0, () => { m.small(() => { m.box(-0.95, 2.4, -0.02, 0.95, 2.66, 0.06, { kind: 'stone', tone: 0.42, skip: 'n' }); m.box(-0.8, 0, 0, 0.8, 0.15, 0.03, { kind: 'stone', tone: 0.36, skip: 'n' }); for (const s of [-1, 1]) m.box(s * 0.875 - 0.075, 0.15, -0.02, s * 0.875 + 0.075, 2.4, 0.025, { kind: 'stone', tone: 0.36, skip: 'n' }); }, 2); });
    /* a brick chimney breast, and a soil pipe in a boxed casing. Between them the porch cannot be seen from the street or from the end */
    m.at(2.4, 0, 31.275, 0, () => { m.box(-0.35, 0, -0.325, 0.35, 6.4, 0.325, { kind: 'wall', tone: 0.31, skip: 'eud' }); m.small(() => { m.box(-0.42, 0, -0.39, 0.35, 0.7, 0.39, { kind: 'wall', tone: 0.25, skip: 'ed' }); m.box(-0.42, 0.7, -0.39, 0.35, 0.76, 0.39, { kind: 'stone', tone: 0.34, skip: 'e' }); }); });
    m.at(2.615, 0, 28.45, 0, () => { m.box(-0.135, 0, -0.2, 0.135, 6.4, 0.2, { kind: 'iron', tone: 0.16, skip: 'eud', turn: true }); m.small(() => { for (const y of [0.5, 1.9, 3.3, 4.7]) m.box(-0.155, y, -0.22, 0.135, y + 0.07, 0.22, { kind: 'iron', tone: 0.12, skip: 'e' }); }, 5); });
    F.window(13.4, 1.55, 0.95, 1.25, { grille: true, blind: 0.5 }).window(17.0, 1.55, 0.95, 1.25, { grille: true }).window(25.4, 1.55, 0.95, 1.25, { grille: true, boards: true }).window(33.4, 1.75, 0.8, 0.95, { grille: true });
    for (const z of [13.4, 17.0, 25.4, 29.9, 33.6]) F.window(z, 3.95, 0.95, 1.5, { blind: z === 17 ? 0.45 : z === 29.9 ? 0.9 : 0, curtain: z === 25.4 }); F.window(20.6, 3.55, 0.95, 1.95, { panes: 2, blind: 0.75 });
    F.band(3.3, 0.12, 0.05, { from: 11, to: 18.9 }).band(3.3, 0.12, 0.05, { from: 22.8, to: 28.2 }).band(0, 0.5, 0.05, { from: 11, to: 28.2, tone: 0.24 }); F.put(18.5, 0, () => downpipe(m, 0, 0, 6.1, { hopper: true })); F.put(12.15, 0, () => downpipe(m, 0, 0, 6.1, {})); F.put(0, 6.22, () => gutter(m, 11.2, 36.8, 0, {}));
    /* an advertisement for something nobody makes now */
    F.text('ORDWAY ROPE', 15.2, 5.72, 0.36, { tone: 0.55, worn: true });
    F.put(23.7, 1.2, () => { bill(m, 0, 0, 0.62, 0.95, [['ROOMS', 0.2], ['TO LET', 0.18], ['-', 0.05], ['NO QUESTIONS', 0.1]]); bill(m, 0.6, 0.15, 0.5, 0.7, [['TOWN', 0.2], ['BAND', 0.2]]); });
    F.done();
    /* the edge of the ledge, seen from below, going round the corner a hand's breadth and stopping */
    m.box(2.7, 5.9, 10.2, 2.76, 6.1, 11.02, { kind: 'stone', tone: 0.44, skip: 'e' });
    /* the parapet over the alley: a course of brick on edge and the rail behind it */
    m.at(0, 0, 0, 0, () => { m.box(2.74, 6.4, 11.35, 2.98, 6.46, 37, { kind: 'stone', tone: 0.42 }); m.at(2.86, 0, 0, -90, () => { railing(m, 11.35, 21.2, 6.46, 0.94, { gap: 0.16 }); railing(m, 22.7, 36.9, 6.46, 0.94, { gap: 0.16 }); }); });
  });
}
function end(m) {
  m.set({ chunk: 'alley' }, () => {
    const F = facade(m, [0, 0, 35, 180, -1], -2.75, 2.75, 0, 7, { tone: 0.25, shade: (x, y) => (y < 0.7 ? 0.7 : 1) });
    F.recess(-0.1, 0.0, 2.5, 2.9, 0.025, { back: { kind: 'wall', tone: 0.33 } }); F.put(-0.1, 2.9, () => m.small(() => { for (const x of [-1.36, 1.25]) m.box(x, -2.9, -0.02, x + 0.11, 0, 0.05, { kind: 'wall', tone: 0.3, skip: 'nd' }); for (let i = 0; i < 13; i++) { const a = -1.25 + 2.5 * i / 13, b = a + 2.5 / 13 - 0.012, k = (i + 0.5) / 13 * 2 - 1; m.quad([a, 0, 0.008], [b, 0, 0.008], [b + k * 0.09, 0.3, 0.008], [a + k * 0.09, 0.3, 0.008], { kind: 'stone', tone: 0.27 + 0.05 * ((i * 5) % 3) }); } }, 2));
    F.text('NO WAY OUT', 0, 4.35, 0.52, { tone: 0.82, t: 0.2, worn: true, fit: 4.6 }); F.band(6.72, 0.14, 0.08); F.band(3.9, 0.1, 0.04); F.done();
    m.quad([-2.75, 7, 35], [2.75, 7, 35], [2.75, 7, 37], [-2.75, 7, 37], { kind: 'roof', tone: 0.1, n: [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]] });
    /* glass in the mortar, so nobody need try it */
    m.set({ lod: 1 }, () => m.small(() => { for (let i = 0; i < 46; i++) { const x = -2.65 + i * 0.117, a = m.r.range(0, 3), h = m.r.range(0.04, 0.13), c = Math.cos(a) * 0.03, s = Math.sin(a) * 0.03; m.quad([x - c, 7, 35.12 - s], [x + c, 7, 35.12 + s], [x + c * 0.3, 7 + h, 35.12 + s * 0.3], [x - c * 0.6, 7 + h * 0.7, 35.12 - s * 0.6], { kind: 'glass', tone: 0.3 }); m.quad([x + c, 7, 35.12 + s], [x - c, 7, 35.12 - s], [x - c * 0.6, 7 + h * 0.7, 35.12 - s * 0.6], [x + c * 0.3, 7 + h, 35.12 + s * 0.3], { kind: 'glass', tone: 0.3 }); } }, 6));
    m.at(0.4, 3.6, 34.88, 0, () => { m.lathe(0, 0, 0, [[0.19, -0.015], [0.196, 0], [0.16, 0.06], [0.08, 0.13], [0.05, 0.17], [0.045, 0.25]], { kind: 'iron', tone: 0.17, k: 14 }); m.lathe(0, 0, 0, [[0.19, -0.012], [0.16, 0.05], [0.08, 0.118], [0.045, 0.2]], { kind: 'paint', tone: 0.55, k: 14 }); m.ball(0.012, 0.005, 0, 0.045, { kind: 'glass', tone: 0.35, k: 8, rings: 5, high: 1.3 }); m.set({ moves: 'lamp:end', group: 'tonight' }, () => m.ball(0.012, 0.005, 0, 0.046, { kind: 'glow', tone: 1, k: 8, rings: 5, high: 1.3 })); m.small(() => m.tube([[0, 0.25, 0], [0, 0.4, 0], [0, 0.43, 0.05], [0, 0.43, 0.12]], 0.015, { kind: 'iron', tone: 0.12, k: 5 })); });
  });
}
/* the kitchen, as much of it as a door shows you. Its light belongs to the door: see `kitchen` in index.js */
function kitchen(m) {
  m.set({ chunk: 'inside' }, () => {
    const x0 = -5.2, x1 = -2.99, z0 = 15.2, z1 = 17.8, y0 = 0.12, y1 = 2.6, W = { kind: 'plain', tone: 0.5 };
    m.quad([x0, y0, z1], [-2.75, y0, z1], [-2.75, y0, z0], [x0, y0, z0], { kind: 'wood', tone: 0.24 }); m.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], W); m.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], { ...W, tone: 0.46 }); m.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], W); m.quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], W);
    m.box(-3.0, 0, 15.2, -2.76, 2.6, 16.0, { kind: 'wall', tone: 0.3, skip: 'eud' }); m.box(-3.0, 0, 17.0, -2.76, 2.6, 17.8, { kind: 'wall', tone: 0.3, skip: 'eud' }); m.box(-3.0, 2.3, 16, -2.76, 2.6, 17, { kind: 'wall', tone: 0.3, skip: 'eu' });
    /* the range: six rings, a pipe up, and a pot that has been on since the war */
    m.small(() => { m.box(-5.2, 0.12, 15.3, -4.5, 1.0, 16.3, { kind: 'iron', tone: 0.1 }); for (const z of [15.36, 15.84]) { m.box(-4.5, 0.32, z, -4.485, 0.82, z + 0.4, { kind: 'iron', tone: 0.15 }); m.rod([-4.45, 0.78, z + 0.05], [-4.45, 0.78, z + 0.35], 0.012, { kind: 'iron', tone: 0.5, k: 5 }); } m.rod([-5.05, 1.0, 15.45], [-5.05, 2.6, 15.45], 0.07, { kind: 'iron', tone: 0.12, k: 8 }); }); m.lathe(-4.84, 1.0, 16.0, [[0.17, 0], [0.18, 0.02], [0.18, 0.28], [0.19, 0.29], [0.19, 0.31], [0.02, 0.34], [0.02, 0.38], [0.001, 0.39]], { kind: 'tin', tone: 0.36, k: 14 }); m.small(() => m.rod([-4.74, 1.3, 16.06], [-4.6, 1.62, 16.12], 0.008, { kind: 'iron', tone: 0.6, k: 4 }));
    m.small(() => { for (const y of [1.0, 1.5]) m.box(-5.2, y, 16.6, -4.9, y + 0.06, 17.7, { kind: 'wood', tone: 0.22 }); m.box(-5.2, 0.12, 16.7, -4.75, 0.95, 17.75, { kind: 'wood', tone: 0.18 }); m.box(-5.2, 0.95, 16.65, -4.7, 1.0, 17.78, { kind: 'wood', tone: 0.34 }); m.box(-5.19, 1.95, 16.1, -5.15, 1.98, 17.7, { kind: 'iron', tone: 0.3 }); }, 2);
    /* two bowls out. He lives alone */
    for (const [x, z] of [[-4.86, 16.78], [-4.86, 17.12]]) m.lathe(x, 1.0, z, [[0.05, 0], [0.055, 0.012], [0.105, 0.07], [0.1, 0.07], [0.05, 0.02], [0.001, 0.018]], { kind: 'paint', tone: 0.78, k: 12 }); for (let i = 0; i < 5; i++) m.lathe(-5.03, 1.56, 16.72 + i * 0.2, [[0.06, 0], [0.08, 0.02], [0.085, 0.1 + (i % 2) * 0.05], [0.05, 0.12 + (i % 2) * 0.05]], { kind: i % 2 ? 'tin' : 'paint', tone: i % 2 ? 0.3 : 0.6, k: 9 });
    m.small(() => { for (let i = 0; i < 4; i++) { const z = 16.3 + i * 0.3; m.rod([-5.12, 1.96, z], [-5.12, 1.68, z], 0.008, { kind: 'iron', tone: 0.45, k: 4 }); m.rod([-5.12, 1.69, z - 0.005], [-5.12, 1.65, z + 0.005], 0.06 + (i % 2) * 0.03, { kind: 'iron', tone: 0.34, k: 9, caps: true }); } }, 3);
    m.at(-4.1, 2.12, 16.35, 0, () => { m.set({ group: 'tonight', moves: 'lamp:kitchen' }, () => m.ball(0, 0, 0, 0.05, { kind: 'glow', tone: 1, k: 8, high: 1.25 })); m.lathe(0, 0, 0, [[0.17, 0.02], [0.1, 0.1], [0.03, 0.14]], { kind: 'paint', tone: 0.6, k: 12 }); m.rod([0, 0.13, 0], [0, 0.48, 0], 0.005, { kind: 'iron', tone: 0.1, k: 3 }); });
    /* seen past him and never touched: a pair of ladies' shoes by the stove, stuffed with newspaper */
    m.set({ group: 'tonight' }, () => m.at(-4.4, 0.12, 15.9, 62, () => { for (const s of [-0.06, 0.06]) m.at(s, 0, 0, s * 60, () => shoe(m)); }));
    m.at(-3.35, 0.12, 17.55, 0, () => { m.lathe(0, 0, 0, [[0.13, 0], [0.16, 0.26], [0.165, 0.27]], { kind: 'tin', tone: 0.28, k: 11 }); m.small(() => m.rod([0.05, 0.2, 0], [-0.1, 1.35, 0.17], 0.012, { kind: 'wood', tone: 0.34, k: 5 })); });
  });
  /* the leaf: hinged on its south side, opening in */
  m.set({ chunk: 'alley', moves: 'door:side_door' }, () => m.at(-2.86, 0.12, 17, 90, () => leaf(m, 1.0, 2.18, { tone: 0.15, panels: [[0.06, 0.4], [0.47, 0.94]] })));
}
export function shoe(m) { /* a lady's court shoe, toe to +z, size five */
  m.small(() => { const K = { kind: 'cloth', tone: 0.66 }, prof = [[-0.115, 0.024, 0.055, 0.062], [-0.09, 0.03, 0.05, 0.066], [-0.04, 0.026, 0.036, 0.05], [0.02, 0.033, 0.016, 0.036], [0.07, 0.036, 0.006, 0.034], [0.105, 0.025, 0.004, 0.026], [0.125, 0.006, 0.004, 0.014]]; for (let i = 0; i + 1 < prof.length; i++) { const [z0, w0, a0, b0] = prof[i], [z1, w1, a1, b1] = prof[i + 1]; m.quad([w0, a0, z0], [w0 * 0.86, b0, z0], [w1 * 0.86, b1, z1], [w1, a1, z1], K); m.quad([-w1, a1, z1], [-w1 * 0.86, b1, z1], [-w0 * 0.86, b0, z0], [-w0, a0, z0], K); m.quad([w0, a0 - 0.004, z0], [w1, a1 - 0.004, z1], [-w1, a1 - 0.004, z1], [-w0, a0 - 0.004, z0], { kind: 'cloth', tone: 0.2 }); if (i > 2) m.quad([-w0 * 0.86, b0, z0], [-w1 * 0.86, b1, z1], [w1 * 0.86, b1, z1], [w0 * 0.86, b0, z0], K); } m.quad([0.024, 0.05, -0.115], [-0.024, 0.05, -0.115], [-0.02, 0.064, -0.118], [0.02, 0.064, -0.118], K); m.box(-0.014, 0, -0.118, 0.014, 0.05, -0.088, { kind: 'cloth', tone: 0.2 }); m.ball(0, 0.066, -0.045, 0.036, { kind: 'paper', tone: 0.6, k: 6, rings: 4, high: 0.75 }); }); }

function escape(m) {
  /* up to the landing, along it, up again to the roof. Bars you can see through; you can hear every foot on it */
  m.set({ chunk: 'alley' }, () => {
    const K = { kind: 'iron', tone: 0.12 }, x0 = 1.35, x1 = 2.75, z0 = 19, z1 = 22.7, y = 3.2;
    m.small(() => { m.box(x0, y - 0.1, z0, x0 + 0.05, y, z1, K); m.box(x1 - 0.05, y - 0.1, z0, x1, y, z1, K); for (const z of [z0, z0 + 1.85, z1 - 0.05]) m.box(x0, y - 0.1, z, x1, y - 0.02, z + 0.05, K); }, 4);
    m.small(() => { for (let z = z0 + 0.06; z < z1 - 0.03; z += 0.075) { if (z > 20.0 && z < 20.42) { m.box(1.72, y - 0.045, z, x1 - 0.05, y - 0.01, z + 0.028, { ...K, tone: 0.17, skip: 'we' }); continue; } m.box(x0 + 0.05, y - 0.045, z, x1 - 0.05, y - 0.01, z + 0.028, { ...K, tone: 0.17, skip: 'we' }); } }, 6);
    for (const z of [z0 + 0.03, z0 + 1.87, z1 - 0.03]) m.small(() => { m.beam([x1, 2.2, z], [x0 + 0.12, y - 0.1, z], 0.04, 0.05, K); m.box(x1 - 0.03, 2.1, z - 0.04, x1, 3.0, z + 0.04, K); });
    m.at(1.375, 0, 0, -90, () => { railing(m, 21, 22.7, y, 1.0, { gap: 0.12, tone: 0.12 }); }); m.at(0, 0, 19.025, 0, () => railing(m, 1.35, 2.75, y, 1.0, { gap: 0.12, tone: 0.12 })); m.at(0, 0, 22.675, 0, () => railing(m, 1.35, 2.75, y, 1.0, { gap: 0.12, tone: 0.12 }));
    m.at(1.32, 0, 20.2, -90, () => ladder(m, 0.25, 4.15, { tone: 0.16 })); m.at(2.72 - 0.06, 0, 21.95, -90, () => ladder(m, 3.2, 7.35, { tone: 0.16 }));
    m.small(() => { for (const s of [-0.22, 0.22]) m.tube([[2.66, 7.35, 21.95 + s], [2.72, 7.5, 21.95 + s], [2.95, 7.48, 21.95 + s], [3.1, 7.3, 21.95 + s], [3.1, 6.45, 21.95 + s]], 0.018, { ...K, k: 5 }); });
    /* a plant somebody is still watering */
    m.at(2.5, 3.2, 19.3, 0, () => { m.lathe(0, 0, 0, [[0.08, 0], [0.11, 0.17], [0.125, 0.17], [0.125, 0.2], [0.1, 0.2]], { kind: 'stone', tone: 0.36, k: 9 }); m.small(() => { for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.1 + (i % 3) * 0.05; m.tube([[0, 0.18, 0], [Math.cos(a) * r * 0.6, 0.36 + (i % 2) * 0.1, Math.sin(a) * r * 0.6], [Math.cos(a) * r * 1.3, 0.34 + (i % 3) * 0.05, Math.sin(a) * r * 1.3]], 0.006, { kind: 'cloth', tone: 0.16, k: 3 }); } }); });
  });
}
function clutter(m) {
  m.set({ chunk: 'alley' }, () => {
    /* the Lethe's bins: 1.1 deep, 2 long, 1.15 high all told. You can go over them */
    m.at(-2.22, 0, 22.42, 0, () => bigBin(m, 0)); m.at(-2.2, 0, 23.36, 0, () => bigBin(m, 1)); m.at(-2.2, 0, 22.9, 0, () => { m.at(0.42, 0, 0.02, 24, () => crate(m, 0.3, 0.26, 0.4, { tone: 0.2 })); }); m.at(-1.82, 0, 21.72, 0, () => sack(m, 0.46, 0.5, 0.36, { tone: 0.16 }));
    /* crates, and bottles for the man who comes on Mondays */
    m.at(-2.42, 0, 32.02, 4, () => crate(m, 0.62, 0.58, 0.74, { mark: 'ICE' })); m.at(-1.82, 0, 32.66, -6, () => crate(m, 0.62, 0.52, 0.7, {})); m.at(-2.42, 0, 32.75, 2, () => crate(m, 0.58, 0.6, 0.62, { tone: 0.15 })); m.at(-2.3, 0.58, 32.1, -13, () => crate(m, 0.6, 0.6, 0.62, { tone: 0.22, mark: 'GANTRY' })); m.at(-2.2, 0.56, 32.78, 9, () => crate(m, 0.56, 0.44, 0.56, { tone: 0.17 })); m.at(-1.75, 0, 31.98, 0, () => { m.small(() => { m.box(-0.2, 0, -0.26, 0.2, 0.04, 0.26, { kind: 'wood', tone: 0.2 }); for (const [a, b, c, d] of [[-0.2, -0.26, 0.2, -0.24], [-0.2, 0.24, 0.2, 0.26], [-0.2, -0.24, -0.18, 0.24], [0.18, -0.24, 0.2, 0.24]]) m.box(a, 0.04, b, c, 0.24, d, { kind: 'wood', tone: 0.2 }); }); for (let i = 0; i < 9; i++) bottle(m, -0.12 + (i % 3) * 0.12, 0.04, -0.16 + Math.floor(i / 3) * 0.16, 0.29, { tone: 0.1 + (i % 4) * 0.05, k: 6 }); });
    for (const [x, z] of [[-2.5, 24.4], [-2.44, 24.62], [2.35, 32.1], [2.45, 32.35]]) bottle(m, x, 0, z, 0.3, { tone: 0.12, k: 7 }); m.at(1.9, 0.045, 33.0, 65, () => m.at(0, 0, 0, 0, () => bottle(m, 0, 0, 0, 0.3, { tone: 0.12 }), 90)); 
    /* a pram with no wheels, a mattress, a length of pipe: what gets left at a dead end */
    m.at(2.5, 0, 34.1, -90, () => m.small(() => { m.quad([-0.75, 0.02, 0.24], [0.75, 0.02, 0.24], [0.75, 1.75, -0.12], [-0.75, 1.75, -0.12], { kind: 'cloth', tone: 0.34 }); m.box(-0.75, 1.72, -0.24, 0.75, 1.77, -0.1, { kind: 'cloth', tone: 0.36 }); m.quad([-0.75, 0.02, 0.1], [-0.75, 0.02, 0.24], [-0.75, 1.75, -0.12], [-0.75, 1.75, -0.24], { kind: 'cloth', tone: 0.26 }); m.quad([0.75, 0.02, 0.24], [0.75, 0.02, 0.1], [0.75, 1.75, -0.24], [0.75, 1.75, -0.12], { kind: 'cloth', tone: 0.26 }); })); m.small(() => m.rod([-2.6, 0.03, 34.7], [-0.9, 0.05, 34.82], 0.04, { kind: 'iron', tone: 0.13, k: 7, caps: true }), 3);
    m.at(2.52, 0, 17.6, 0, () => { m.small(() => { m.rod([0.12, 0.05, -0.1], [0.18, 1.5, -0.02], 0.014, { kind: 'wood', tone: 0.3, k: 5 }); m.box(0.02, 0, -0.26, 0.16, 0.12, 0.06, { kind: 'wood', tone: 0.22 }); }); });
    /* a drain in the middle, where everything goes */
    for (const z of [19.6, 31.2]) m.at(0, 0, z, 0, () => m.small(() => { m.box(-0.23, 0, -0.23, 0.23, 0.006, 0.23, { kind: 'iron', tone: 0.05, skip: 'd' }); for (let i = 0; i < 6; i++) m.box(-0.19, 0.006, -0.18 + i * 0.066, 0.19, 0.012, -0.15 + i * 0.066, { kind: 'rail', tone: 0.12, skip: 'd' }); }));
    m.set({ lod: 1 }, () => { for (const [x, z, a, w] of [[-1.2, 20.6, 20, 0.3], [1.9, 25.9, -40, 0.42], [2.2, 14.2, 70, 0.3], [-0.6, 33.4, 10, 0.36], [1.4, 30.4, 130, 0.24]]) m.at(x, 0.006, z, a, () => m.small(() => { m.quad([-w / 2, 0, w * 0.35], [w / 2, 0.012, w * 0.35], [w / 2, 0, -w * 0.35], [-w / 2, 0.006, -w * 0.35], { kind: 'paper', tone: 0.36 }); })); });
  });
}
function bigBin(m, i) { const r = 0.37, h = 0.92; m.lathe(0, 0, 0, [[r * 0.84, 0], [r * 0.88, 0.05], [r * 0.95, h * 0.33], [r * 0.95 + 0.016, h * 0.35], [r * 0.96, h * 0.37], [r * 0.99, h * 0.68], [r + 0.012, h * 0.7], [r, h * 0.72], [r + 0.02, h]], { kind: 'tin', tone: 0.19 + i * 0.03, k: 18 }); m.at(i * 0.03, h - 0.02, 0, 0, () => { m.lathe(0, 0, 0, [[r + 0.045, -0.02], [r + 0.05, 0.02], [r * 0.8, 0.09], [0.001, 0.13]], { kind: 'tin', tone: 0.23, k: 18 }); m.small(() => m.tube([[-0.09, 0.115, 0], [-0.08, 0.18, 0], [0.08, 0.18, 0], [0.09, 0.115, 0]], 0.012, { kind: 'iron', tone: 0.16, k: 5 })); }, i ? 5 : 0); for (const s of [0, 180]) m.at(0, h * 0.62, 0, s + 20, () => m.small(() => m.tube([[-0.07, 0, r], [-0.07, 0.02, r + 0.06], [0.07, 0.02, r + 0.06], [0.07, 0, r]], 0.01, { kind: 'iron', tone: 0.15, k: 4 }))); }
function overhead(m) {
  /* what hangs between the walls: a wire or two, and a week's washing somebody has given up on */
  m.set({ chunk: 'alley' }, () => {
    m.wire([-2.7, 5.6, 12.2], [2.7, 5.2, 12.6], 0.25, 0.013); m.wire([-2.7, 7.0, 24.2], [2.75, 6.1, 23.3], 0.3, 0.01); m.wire([-2.7, 7.1, 24.6], [2.75, 6.1, 23.7], 0.42, 0.007); m.wire([-2.7, 6.2, 29], [2.75, 5.8, 32.5], 0.3, 0.009);
    m.wire([-2.7, 8.3, 23.4], [2.84, 7.35, 23.9], 0.18, 0.006, { kind: 'cloth', tone: 0.4 });
    const hang = (t, w, h, tone, legs) => { const x = -2.7 + 5.54 * t, y = 8.3 - 0.95 * t - 0.18 * 4 * t * (1 - t), z = 23.4 + 0.5 * t; m.at(x, y, z, 5, () => m.small(() => { const S = 5, P = (i, v) => [-w / 2 + w * i / S, -h * v, Math.sin(i * 1.9 + v * 2) * 0.035 * v]; for (let i = 0; i < S; i++) for (const [a, b] of [[0, 0.5], [0.5, 1]]) { if (legs && a > 0.4 && i === 2) continue; m.quad(P(i, b), P(i + 1, b), P(i + 1, a), P(i, a), { kind: 'cloth', tone }); m.quad(P(i + 1, b), P(i, b), P(i, a), P(i + 1, a), { kind: 'cloth', tone }); } })); };
    hang(0.24, 1.1, 1.35, 0.6); hang(0.52, 0.55, 0.95, 0.3, true); hang(0.72, 0.6, 0.7, 0.55);
  });
}
