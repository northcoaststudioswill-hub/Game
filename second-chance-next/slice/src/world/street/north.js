/* WORLD / STREET: the north side, west to east. The chandler and the tram shelter; the Gantry cold store, whose white name is the first thing anybody
   steers by; the tin hood over its loading door; the yard; the ferry depot. Walls look south from z 0. */
import { facade, write, board, bill, leaf, downpipe, heap, shade } from './kit.js';

export function north(m) {
  chandler(m); shelter(m); coldStore(m); yard(m); depot(m);
}
function chandler(m) {
  m.set({ chunk: 'west' }, () => {
    const T = 0.27, F = facade(m, 'N', -30, -14, 0.15, 10, { tone: T, shade: (x, y) => (y < 1 ? 0.8 : y > 9 ? 0.85 : 1) });
    /* shop front: a door between two windows, a fascia with the name on */
    for (const at of [-26.6, -18.0]) { F.recess(at, 0.75, 3.4, 1.95, 0.75, { kind: 'wood', tone: 0.1, back: { kind: 'plain', tone: 0.12 } }); F.put(at, 0.75, () => shopWindow(m, 3.4, 1.95, at < -20)); }
    F.recess(-22.3, 0, 1.3, 2.75, 0.6, { kind: 'wood', tone: 0.1 }); F.put(-22.3, 0, () => m.at(-0.65, 0, -0.55, 0, () => { leaf(m, 1.3, 2.15, { tone: 0.14, glass: 0.5 }); m.small(() => { m.box(0, 2.15, -0.03, 1.3, 2.22, 0.05, { kind: 'wood', tone: 0.16 }); m.box(0.05, 2.22, -0.01, 1.25, 2.7, 0, { kind: 'glass', tone: 0.03 }); }); }));
    F.put(-22, 2.86, () => { m.box(-7.7, 0, 0, 7.7, 0.62, 0.12, { kind: 'paint', tone: 0.12, skip: 'n' }); m.box(-7.8, 0.62, 0, 7.8, 0.74, 0.3, { kind: 'wood', tone: 0.16, skip: 'n' }); write(m, 'ORDWAY', -4.9, 0.13, 0.36, { z: 0.126, tone: 0.72, sx: 1.3, gap: 0.3, drop: 0.05 }); write(m, 'CHANDLER', 4.85, 0.13, 0.36, { z: 0.126, tone: 0.72, sx: 1.2, gap: 0.26, drop: 0.05 }); });
    for (const x of [-28.55, -24.6, -20.0, -16.05]) F.put(x, 0, () => m.small(() => { m.box(-0.14, 0, 0, 0.14, 2.86, 0.1, { kind: 'wood', tone: 0.15, skip: 'n', turn: true }); m.box(-0.18, 0, 0, 0.18, 0.3, 0.14, { kind: 'stone', tone: 0.3, skip: 'n' }); }, 3));
    F.put(-17.6, 0, () => { m.small(() => m.box(-1.6, 0.15, 0, 1.6, 0.6, 0.03, { kind: 'wood', tone: 0.13, skip: 'n' }), 2); });
    /* the loading bays, one over the other, with a beam and a hook */
    for (const y of [4.3, 7.1]) { F.recess(-22, y, 1.7, 2.1, 0.2, { back: { kind: 'wood', tone: 0.13 } }); F.put(-22, y, () => m.small(() => { for (const s of [-1, 1]) { m.box(s * 0.42 - 0.4, 0.04, -0.19, s * 0.42 + 0.4, 2.02, -0.12, { kind: 'wood', tone: 0.15, turn: true, skip: 'n' }); for (const h of [0.35, 1.6]) m.box(s * 0.82 - 0.55 * (s > 0 ? 1 : 0), h, -0.12, s * 0.82 + 0.55 * (s < 0 ? 1 : 0), h + 0.07, -0.105, { kind: 'iron', tone: 0.12, skip: 'n' }); } m.box(-1.0, -0.14, -0.05, 1.0, 0, 0.22, { kind: 'stone', tone: 0.33 }); m.box(-1.0, 2.1, -0.02, 1.0, 2.32, 0.04, { kind: 'stone', tone: 0.33, skip: 'n' }); })); }
    F.put(-22, 9.45, () => { m.small(() => { m.box(-0.11, 0, -0.3, 0.11, 0.24, 1.35, { kind: 'wood', tone: 0.14 }); m.beam([0, -0.75, 0.02], [0, 0, 0.8], 0.09, 0.09, { kind: 'wood', tone: 0.14 }); m.rod([-0.05, -0.18, 1.15], [0.05, -0.18, 1.15], 0.13, { kind: 'iron', tone: 0.1, k: 9, caps: true }); m.rod([0, 0, 1.15], [0, -0.1, 1.15], 0.02, { kind: 'iron', tone: 0.1, k: 4 }); }); m.wire([0.13, -0.18, 1.15], [0.13, -5.1, 1.15], 0, 0.011, { kind: 'cloth', tone: 0.3, seg: 2 }); m.small(() => m.tube([[0.13, -5.1, 1.15], [0.13, -5.25, 1.15], [0.2, -5.33, 1.15], [0.24, -5.24, 1.15]], 0.016, { kind: 'iron', tone: 0.14, k: 5 })); });
    /* the trade sign: an anchor, taller than a man, on two chains */
    F.put(-24.9, 3.85, () => anchor(m), 0);
    for (const y of [4.35, 7.2]) for (const x of [-28.2, -25.6, -18.4, -15.8]) F.window(x, y, 1.05, 1.7, { head: 'arch', blind: (x * 7 + y * 3) % 3 > 1 ? 0.45 : 0, boards: x === -15.8 && y > 6 });
    F.band(3.72, 0.16, 0.1).band(6.75, 0.14, 0.06, { from: -30, to: -23 }).band(6.75, 0.14, 0.06, { from: -21, to: -14 }).cornice(9.62, { blocks: 0.8, tone: 0.3 }); F.band(0.15, 0.42, 0.06, { from: -16, to: -14, tone: 0.24 });
    F.text('ROPE · TAR · TWINE', -18.35, 6.32, 0.3, { tone: 0.66, worn: true }); F.put(-14.25, 0, () => downpipe(m, 0, 0.15, 9.5, { hopper: true })); F.put(-29.5, 0, () => downpipe(m, 0, 0.15, 9.5, {}));
    F.put(-15.1, 1.1, () => { bill(m, 0, 0, 0.62, 0.95, [['RIVER', 0.17], ['ICE', 0.26], ['-', 0.05], ['DELIVERED DAILY', 0.09], ['5C A BLOCK', 0.12]]); });
    F.done();
    m.quad([-14, 8.5, 0], [-14, 8.5, -8], [-14, 10, -8], [-14, 10, 0], { kind: 'wall', tone: 0.26 }); m.quad([-30, 10, 0], [-14, 10, 0], [-14, 10, -8], [-30, 10, -8], { kind: 'roof', tone: 0.1 });
    m.at(-17, 10, -3, 0, () => stack(m, 1.3, 0.8, 1.7, 3));
  });
}
function shopWindow(m, w, h, ropes) {
  const q = w / 2, K = { kind: 'wood', tone: 0.17 };
  m.small(() => { m.box(-q - 0.05, -0.1, -0.05, q + 0.05, 0, 0.12, { kind: 'stone', tone: 0.3, skip: 'n' }); for (const x of [-q + 0.03, -q / 3, q / 3, q - 0.03]) m.box(x - 0.03, 0, -0.06, x + 0.03, h, 0, { ...K, turn: true }); m.box(-q, h - 0.42, -0.05, q, h - 0.37, -0.01, K); m.box(-q, h - 0.05, -0.06, q, h, 0, K); m.box(-q, 0, -0.06, q, 0.06, 0, K); }, 3);
  /* a rolling grille, pulled down and padlocked: you see through it, just */
  m.set({ lod: 1 }, () => m.small(() => { for (let x = -q + 0.12; x < q; x += 0.12) m.rod([x, 0, 0.035], [x, h, 0.035], 0.006, { kind: 'iron', tone: 0.16, k: 3 }); for (let y = 0.15; y < h; y += 0.3) m.rod([-q, y, 0.035], [q, y, 0.035], 0.006, { kind: 'iron', tone: 0.16, k: 3 }); }, 3));
  m.small(() => { m.box(-q, 0, -0.7, q, 0.1, -0.1, { kind: 'wood', tone: 0.14 }); if (ropes) for (const [x, r, n] of [[-1.2, 0.24, 4], [-0.55, 0.19, 5], [0.05, 0.26, 3], [1.15, 0.22, 6]]) for (let i = 0; i < n; i++) m.tube(Array.from({ length: 11 }, (_, j) => [x + Math.cos(j / 10 * 6.283) * (r - 0.02 * (i % 2)), 0.14 + i * 0.075, -0.4 + Math.sin(j / 10 * 6.283) * r]), 0.036, { kind: 'cloth', tone: 0.34, k: 5 }); else { for (const [x, r] of [[-1.1, 0.33], [0.9, 0.33]]) m.tube(Array.from({ length: 15 }, (_, j) => [x + Math.cos(j / 14 * 6.283) * r, 0.75 + Math.sin(j / 14 * 6.283) * r, -0.3]), 0.065, { kind: 'cloth', tone: 0.5, k: 6 }); for (let i = 0; i < 3; i++) m.lathe(-0.3 + i * 0.3, 0.1, -0.45, [[0.11, 0], [0.12, 0.02], [0.12, 0.2], [0.03, 0.26], [0.03, 0.3]], { kind: 'tin', tone: 0.24, k: 9 }); m.rod([-1.5, 1.35, -0.5], [1.5, 1.2, -0.5], 0.022, { kind: 'wood', tone: 0.3, k: 5 }); } });
}
function anchor(m) {
  const K = { kind: 'iron', tone: 0.2 };
  m.small(() => { m.box(-0.03, 1.72, 0, 0.03, 1.78, 0.95, { ...K, tone: 0.1 }); m.beam([0, 1.2, 0.02], [0, 1.72, 0.7], 0.03, 0.03, { ...K, tone: 0.1 }); });
  m.at(0, 0, 0.66, 90, () => m.small(() => { m.rod([0, 0.1, 0], [0, 1.42, 0], 0.045, { ...K, k: 7 }); m.tube(Array.from({ length: 10 }, (_, i) => [Math.cos(i / 9 * 6.283) * 0.1, 1.52 + Math.sin(i / 9 * 6.283) * 0.1, 0]), 0.022, { ...K, k: 5 }); m.rod([-0.42, 1.22, 0], [0.42, 1.22, 0], 0.03, { ...K, k: 6, caps: true }); const A = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.12 + i / 8 * 0.76); return [Math.cos(a) * 0.6, 0.66 + Math.sin(a) * 0.62, 0]; }); m.tube(A, [0.02, 0.04, 0.05, 0.055, 0.062, 0.055, 0.05, 0.04, 0.02], { ...K, k: 7 }); for (const s of [-1, 1]) { const b = s < 0 ? A[0] : A[8]; m.fan(s < 0 ? [[b[0] - 0.08, b[1] + 0.13, 0.012], [b[0] - 0.05, b[1] - 0.2, 0.012], [b[0] + 0.17, b[1] - 0.05, 0.012]] : [[b[0] + 0.08, b[1] + 0.13, 0.012], [b[0] - 0.17, b[1] - 0.05, 0.012], [b[0] + 0.05, b[1] - 0.2, 0.012]], K); m.fan((s > 0 ? [[b[0] + 0.08, b[1] + 0.13, -0.012], [b[0] + 0.05, b[1] - 0.2, -0.012], [b[0] - 0.17, b[1] - 0.05, -0.012]] : [[b[0] - 0.08, b[1] + 0.13, -0.012], [b[0] + 0.17, b[1] - 0.05, -0.012], [b[0] - 0.05, b[1] - 0.2, -0.012]]), K); } }));
}
export function stack(m, w, d, h, pots, tone = 0.24) { m.box(-w / 2, 0, -d / 2, w / 2, h, d / 2, { kind: 'wall', tone, skip: 'ud' }); m.small(() => { m.box(-w / 2 - 0.06, h - 0.24, -d / 2 - 0.06, w / 2 + 0.06, h - 0.12, d / 2 + 0.06, { kind: 'wall', tone: tone * 1.1 }); m.box(-w / 2 - 0.1, h - 0.12, -d / 2 - 0.1, w / 2 + 0.1, h, d / 2 + 0.1, { kind: 'stone', tone: tone * 1.2 }); }); for (let i = 0; i < pots; i++) m.lathe((i + 0.5) / pots * w - w / 2, h, 0, [[0.11, 0], [0.1, 0.38 + (i % 2) * 0.16], [0.125, 0.4 + (i % 2) * 0.16], [0.12, 0.46 + (i % 2) * 0.16], [0.08, 0.46 + (i % 2) * 0.16]], { kind: 'stone', tone: 0.26, k: 8 }); }

/* ---------- the shelter. That corner is black tonight, and nobody points at it */
function shelter(m) {
  m.set({ chunk: 'west' }, () => {
    const W = { kind: 'wood', tone: 0.17 };
    m.box(-24, 0.15, 0.3, -20, 2.4, 0.36, { kind: 'wood', tone: 0.19, skip: 'n', turn: true });
    m.set({ lod: 1 }, () => m.small(() => { for (let x = -23.8; x < -20; x += 0.2) m.box(x - 0.006, 0.2, 0.36, x + 0.006, 2.38, 0.367, { kind: 'wood', tone: 0.07, skip: 'nud' }); }, 4));
    m.small(() => { m.box(-24, 2.4, 0.28, -20, 2.5, 1.82, { kind: 'roof', tone: 0.12 }); m.box(-24.05, 2.33, 1.76, -19.95, 2.52, 1.86, { kind: 'wood', tone: 0.22 }); }, 4);
    for (const x of [-23.96, -20.04]) m.small(() => { for (const z of [0.4, 1.7]) m.box(x - 0.045, 0.15, z - 0.045, x + 0.045, 2.4, z + 0.045, { ...W, turn: true }); m.box(x - 0.03, 0.85, 0.4, x + 0.03, 0.92, 1.7, W); m.box(x - 0.03, 2.25, 0.4, x + 0.03, 2.33, 1.7, W); m.box(x - 0.022, 0.15, 0.4, x + 0.022, 0.85, 1.7, { ...W, tone: 0.14 }); m.box(x - 0.03, 0.92, 1.03, x + 0.03, 2.25, 1.07, W); }, 1);
    for (const x of [-23.96, -20.04]) m.set({ kind: 'glass' }, () => m.small(() => { m.box(x - 0.004, 0.92, 0.44, x + 0.004, 1.5, 1.03, { tone: 0.05 }); }));                           // one pane left in each side
    m.small(() => { m.box(-23.6, 0.55, 0.45, -20.5, 0.6, 0.85, { kind: 'wood', tone: 0.24 }); m.box(-23.6, 0.95, 0.38, -20.5, 1.1, 0.42, { kind: 'wood', tone: 0.24 }); for (const x of [-23.4, -22.05, -20.7]) { m.box(x - 0.03, 0.15, 0.48, x + 0.03, 0.55, 0.54, { kind: 'iron', tone: 0.12 }); m.box(x - 0.03, 0.15, 0.76, x + 0.03, 0.55, 0.82, { kind: 'iron', tone: 0.12 }); } }, 3);
    m.at(-20.75, 1.35, 0.365, 0, () => { bill(m, 0, 0, 0.42, 0.6, [['TRAMS', 0.18], ['-', 0.06], ['TO THE HILL', 0.09], ['LAST CAR', 0.12], ['12:10', 0.2]], { tone: 0.5 }); });
    m.at(-22, 2.52, 1.8, 0, () => { m.small(() => m.box(-0.8, 0, -0.03, 0.8, 0.26, 0.03, { kind: 'paint', tone: 0.1 })); write(m, 'TRAM', 0, 0.045, 0.17, { z: 0.036, tone: 0.7, gap: 0.5 }); });
    m.at(-22, 2.32, 1, 0, () => shade(m, 'shelter', { r: 0.15 }));
    /* the stop itself, a post with a flag on it */
    m.at(-19.3, 0.15, 1.75, 90, () => { m.rod([0, 0, 0], [0, 2.9, 0], 0.035, { kind: 'iron', tone: 0.13, k: 7 }); m.small(() => { m.box(0.03, 2.35, -0.012, 0.5, 2.85, 0.012, { kind: 'paint', tone: 0.62 }); }); for (const s of [0, 180]) m.at(s ? 0 : 0.265, 0, 0, s, () => { write(m, 'STOP', s ? -0.265 : 0, 2.5, 0.16, { z: 0.016, tone: 0.08, fit: 0.38 }); }); });
  });
}

/* ---------- the Gantry cold store. No windows: it was built to keep the summer out */
function coldStore(m) {
  const T = 0.31; m.set({ chunk: 'mid' }, () => {
    const F = facade(m, 'N', -14, 16, 0.15, 8.5, { tone: T, shade: (x, y) => (y < 0.7 ? 0.72 : y > 8 ? 0.9 : 1) });
    /* blind arches: bricked up the year it was built, and never anything else */
    for (const x of [-12.2, -8.9, -5.6, -2.3, 9.0, 12.3]) { F.recess(x, 0.95, 2.5, 3.0, 0.03, { back: { kind: 'wall', tone: T * 0.98 } }); F.put(x, 3.95, () => { m.small(() => { const n = 13; for (let i = 0; i < n; i++) { const a = -1.25 + 2.5 * i / n, b = a + 2.5 / n - 0.012, k = (i + 0.5) / n * 2 - 1; m.quad([a, 0, 0.008], [b, 0, 0.008], [b + k * 0.09, 0.34, 0.008], [a + k * 0.09, 0.34, 0.008], { kind: 'stone', tone: T * (0.95 + 0.2 * ((i * 5) % 3)) }); } }, 3); for (const x of [-1.36, 1.24]) m.box(x, -3.0, -0.02, x + 0.12, 0, 0.055, { kind: 'wall', tone: T * 1.05, skip: 'nd' }); m.at(0, -3.05, 0, 0, () => m.small(() => m.box(-1.42, 0, -0.05, 1.42, 0.09, 0.08, { kind: 'stone', tone: 0.36, skip: 'n' }), 3)); }); }
    F.band(0.15, 0.5, 0.07, { from: -14, to: 2.6, tone: 0.22 }).band(0.15, 0.5, 0.07, { from: 5.4, to: 16, tone: 0.22 }).band(4.55, 0.16, 0.09, { tone: 0.36 }).band(7.55, 0.12, 0.07, { tone: 0.36 }).cornice(8.12, { tone: 0.33, blocks: 1.1 });
    for (const x of [-10.55, -7.25, -3.95, 10.65, 14.0]) F.put(x, 0.65, () => m.box(-0.3, 0, -0.02, 0.3, 3.9, 0.09, { kind: 'wall', tone: T, skip: 'nd' }));
    /* the name, in white, on the brick. From where he lay you can read the middle word between the walls */
    for (const [w, x] of [['GANTRY', -8.05], ['COLD', 0], ['STORE', 7.4]]) F.text(w, x, 5.25, 1.72, { tone: 0.86, t: 0.19, gap: 0.14, sx: 0.9, worn: true });
    /* the loading door */
    F.hole(4, 0.15, 2.8, 2.85); F.put(4, 0, () => loading(m)); F.put(4, 0, () => hood(m));
    F.put(1.55, 1.25, () => { board(m, [['NO', 0.6], ['ADMITTANCE', 0.6]], 0, 0, 0.86, 0.42, { tone: 0.6, ink: 0.08, kind: 'paint' }); }); F.put(1.95, 2.3, () => write(m, '2', 0, 0, 0.55, { tone: 0.7, kind: 'paint' }));
    F.put(6.5, 2.6, () => { m.at(0, 0, 0.25, 0, () => { shade(m, 'store', { r: 0.16, cage: true }); m.small(() => m.tube([[0, 0.24, 0], [0, 0.34, 0], [0, 0.36, -0.08], [0, 0.36, -0.25]], 0.014, { kind: 'iron', tone: 0.12, k: 5 })); }); });
    /* its pipes, furred with frost: they run along under the name and down into the ground */
    F.put(0, 0, () => { const fur = { kind: 'plain', tone: 0.66, k: 8 }; m.tube([[-13.6, 4.86, 0.24], [2.2, 4.86, 0.24], [2.35, 4.86, 0.24], [2.35, 3.9, 0.24], [2.35, 3.75, 0.1]], 0.07, fur); m.tube([[-13.6, 5.04, 0.2], [14.6, 5.04, 0.2], [14.85, 5.04, 0.2], [14.85, 4.8, 0.2], [14.85, 0.5, 0.2], [14.85, 0.15, 0.2]], 0.045, { ...fur, tone: 0.5 }); m.small(() => { for (let x = -13; x < 15; x += 2) m.box(x, 4.72, 0, x + 0.04, 5.1, 0.3, { kind: 'iron', tone: 0.1, skip: 'n' }); }, 12); m.small(() => { m.rod([14.85, 1.35, 0.2], [14.85, 1.35, 0.36], 0.02, { kind: 'iron', tone: 0.2, k: 5 }); m.tube(Array.from({ length: 11 }, (_, i) => [14.85 + Math.cos(i * 0.6283) * 0.13, 1.35 + Math.sin(i * 0.6283) * 0.13, 0.36]), 0.013, { kind: 'iron', tone: 0.3, k: 5 }); }); });
    /* the goods door, for things that do not walk in */
    F.put(15.35, 0, () => downpipe(m, 0, 0.15, 8.1, { hopper: true })); F.put(-13.7, 0, () => downpipe(m, 0, 0.15, 8.1, { hopper: true })); F.put(0.2, 0, () => downpipe(m, 0, 0.15, 4.5, { r: 0.045 }));
    F.put(-5.6, 1.1, () => { m.at(-0.5, 0, -0.03, 0, () => bill(m, 0, 0, 0.7, 1.05, [['BOXING', 0.18], ['-', 0.04], ['SAT. NIGHT', 0.13], ['TEN', 0.2], ['ROUNDS', 0.14]])); m.at(0.32, 0.06, -0.03, 0, () => bill(m, 0, 0, 0.6, 0.86, [['DANCE', 0.2], ['AT THE PIER', 0.11], ['-', 0.05], ['LADIES FREE', 0.13]])); m.at(0.95, -0.08, -0.03, 0, () => bill(m, 0, 0, 0.5, 0.7, [['LOST', 0.24], ['ONE GREY CAT', 0.13], ['-', 0.05]])); });
    F.put(12.3, 1.35, () => { m.at(0, 0, -0.03, 0, () => { bill(m, -0.3, 0, 0.62, 0.95, [['ROOMS', 0.2], ['TO LET', 0.18], ['-', 0.05], ['NO QUESTIONS', 0.1]]); bill(m, 0.42, 0.1, 0.55, 0.75, [['TOWN', 0.2], ['BAND', 0.2]]); }); });
    F.done();
  });
  /* its roof, and what sweats on it: the coils, the header tank, a vent that turns */
  m.set({ chunk: 'roofs' }, () => {
    m.quad([-14, 8.5, 0], [16, 8.5, 0], [16, 8.5, -8], [-14, 8.5, -8], { kind: 'roof', tone: 0.12 }); m.quad([16, 0, 0], [16, 0, -8], [16, 8.5, -8], [16, 8.5, 0], { kind: 'wall', tone: 0.28 });
    m.at(-6, 8.5, -3.4, 0, () => { m.small(() => { for (const x of [-3, -1, 1, 3]) for (const z of [-0.9, 0.9]) m.box(x - 0.06, 0, z - 0.06, x + 0.06, 2.2, z + 0.06, { kind: 'iron', tone: 0.1 }); m.box(-3.1, 2.2, -1, 3.1, 2.3, 1, { kind: 'iron', tone: 0.12 }); m.box(-3.2, 0.1, -1.1, 3.2, 0.3, 1.1, { kind: 'tin', tone: 0.16 }); }, 4); m.small(() => { for (let i = 0; i < 9; i++) for (const z of [-0.7, 0, 0.7]) m.rod([-3, 0.45 + i * 0.2, z], [3, 0.45 + i * 0.2, z], 0.035, { kind: 'plain', tone: 0.5, k: 5 }); }, 6); });
    m.at(3.6, 8.5, -4, 0, () => { m.lathe(0, 0, 0, [[0.9, 0], [0.92, 1.5], [0.7, 1.75], [0.12, 1.95], [0.1, 2.3]], { kind: 'tin', tone: 0.2, k: 14 }); }); for (const x of [8, 11.5]) m.at(x, 8.5, -2.6, 0, () => m.lathe(0, 0, 0, [[0.16, 0], [0.16, 0.7], [0.34, 0.8], [0.36, 1.1], [0.1, 1.3]], { kind: 'tin', tone: 0.19, k: 10 }));
    m.at(13.5, 8.5, -5, 0, () => stack(m, 1.1, 1.1, 5, 1, 0.26));
  });
}
function loading(m) {
  /* z 0 is the wall, -1.1 the shutter. The step is 0.3 up. Dry, and the paint stops where the trolleys rub */
  const b = -1.1, T = 0.31; m.set({}, () => {
    for (const s of [-1, 1]) { const P = s < 0 ? [[-1.4, 0.3, 0], [-1.4, 0.3, b], [-1.4, 3, b], [-1.4, 3, 0]] : [[1.4, 0.3, b], [1.4, 0.3, 0], [1.4, 3, 0], [1.4, 3, b]]; m.quad(...P, { kind: 'wall', tone: [T * 0.8, T * 0.8, T, T] }); }
    m.quad([-1.4, 3, b], [1.4, 3, b], [1.4, 3, 0], [-1.4, 3, 0], { kind: 'plain', tone: 0.26 }); m.quad([-1.4, 0.3, 0], [1.4, 0.3, 0], [1.4, 0.3, b], [-1.4, 0.3, b], { kind: 'pave', tone: 0.34 }); m.quad([-1.4, 0.15, 0], [1.4, 0.15, 0], [1.4, 0.3, 0], [-1.4, 0.3, 0], { kind: 'stone', tone: 0.3 });
    /* the shutter: slats, a bar across, a number */
    const n = 27; for (let i = 0; i < n; i++) { const y0 = 0.3 + i * 0.1, ym = y0 + 0.05, y1 = y0 + 0.1; m.quad([-1.4, y0, b], [1.4, y0, b], [1.4, ym, b + 0.022], [-1.4, ym, b + 0.022], { kind: 'iron', tone: 0.19 }); m.quad([-1.4, ym, b + 0.022], [1.4, ym, b + 0.022], [1.4, y1, b], [-1.4, y1, b], { kind: 'iron', tone: 0.19 }); }
    m.small(() => { for (const s of [-1, 1]) { m.box(s * 1.36 - 0.05, 0.3, b, s * 1.36 + 0.05, 3, b + 0.07, { kind: 'iron', tone: 0.11 }); } m.box(-1.4, 0.3, b, 1.4, 0.38, b + 0.05, { kind: 'iron', tone: 0.12 }); m.box(-0.16, 0.36, b + 0.03, 0.16, 0.44, b + 0.09, { kind: 'iron', tone: 0.26 }); }); write(m, 'KEEP SHUT', 0, 1.78, 0.2, { z: b + 0.03, tone: 0.56, kind: 'paint' });
    m.small(() => { for (const s of [-1, 1]) m.box(s * 1.4 - (s > 0 ? 0 : 0.0) - 0.05, 0.3, -0.05, s * 1.4 + 0.05, 1.5, 0.03, { kind: 'iron', tone: 0.13 }); for (const x of [-1, 0, 1]) m.box(x - 0.16, 0.16, 0, x + 0.16, 0.29, 0.06, { kind: 'cloth', tone: 0.06 }); });
  });
}
function hood(m) {
  /* corrugated iron over the door. It is loud. The drops come off the front edge in a row */
  m.sheet([-1.8, 3.08, 1.3], [3.6, 0, 0], [0, 0.0, -1.3], { kind: 'tin', tone: 0.24, amp: 0.013 }); m.sheet([1.8, 3.045, 1.3], [-3.6, 0, 0], [0, 0, -1.3], { kind: 'tin', tone: 0.16, amp: 0.013 });
  m.small(() => { m.box(-1.8, 2.99, 1.25, 1.8, 3.045, 1.29, { kind: 'iron', tone: 0.12 }); for (const x of [-1.72, -0.6, 0.6, 1.72]) m.box(x - 0.025, 2.98, 0, x + 0.025, 3.04, 1.28, { kind: 'iron', tone: 0.12 }); for (const x of [-1.72, 1.72]) { m.beam([x, 2.42, 0.02], [x, 3.0, 1.1], 0.04, 0.04, { kind: 'iron', tone: 0.12 }); m.box(x - 0.05, 2.32, 0, x + 0.05, 2.52, 0.03, { kind: 'iron', tone: 0.12 }); } }, 3);
}

function yard(m) {
  m.set({ chunk: 'east' }, () => {
    /* iron sheets on posts, and a pair of gates in the middle that do not quite meet */
    for (const [a, b] of [[16, 17.7], [17.74, 18.96], [19.02, 20.24], [20.28, 22]]) m.sheet([a, 0.05, 0], [b - a, 0, 0], [0, a > 17.7 && b < 20.3 ? 2.8 : 2.95, 0], { kind: 'tin', tone: a > 17.7 && b < 20.3 ? 0.17 : 0.21 });
    m.small(() => { for (const x of [16.06, 17.72, 20.26, 21.94]) m.box(x - 0.07, 0, -0.02, x + 0.07, 3.05, 0.1, { kind: 'wood', tone: 0.16, turn: true }); m.box(16, 2.95, -0.04, 17.7, 3.02, 0.05, { kind: 'wood', tone: 0.17 }); m.box(20.3, 2.95, -0.04, 22, 3.02, 0.05, { kind: 'wood', tone: 0.17 }); for (const x of [17.8, 19.05]) { m.box(x, 0.5, 0.012, x + 1.15, 0.6, 0.05, { kind: 'wood', tone: 0.15 }); m.box(x, 2.2, 0.012, x + 1.15, 2.3, 0.05, { kind: 'wood', tone: 0.15 }); } m.tube([[18.8, 1.25, 0.03], [18.85, 1.1, 0.08], [19.0, 1.06, 0.1], [19.13, 1.12, 0.08], [19.18, 1.25, 0.03]], 0.014, { kind: 'iron', tone: 0.3, k: 4 }); }, 3);
    m.small(() => { for (const [a, b] of [[16.1, 17.6], [20.4, 21.9]]) for (const y of [3.12, 3.27]) m.wire([a, y, 0], [b, y + 0.02, 0], 0.02, 0.006, {}); }, 4);
    m.at(16.9, 1.2, 0.012, 0, () => write(m, 'COAL', 0, 0, 0.5, { tone: 0.62, kind: 'paint', worn: true })); m.at(21.1, 1.25, 0.012, 0, () => write(m, 'COKE', 0, 0, 0.5, { tone: 0.62, kind: 'paint', worn: true }));
    m.set({}, () => { m.box(16, 0, -8, 22, 4.2, -4, { kind: 'wood', tone: 0.18, skip: 'nd', turn: true }); m.sheet([15.8, 4.2, -3.8], [6.4, 0, 0], [0, 1.1, -2.2], { kind: 'tin', tone: 0.17, pitch: 0.15 }); m.quad([16, 0.01, 0], [22, 0.01, 0], [22, 0.01, -4], [16, 0.01, -4], { kind: 'road', tone: 0.07 }); m.at(18.4, 0, -3.1, 0, () => heap(m, 3.4, 1.7, 1.2, { tone: 0.05 })); });
  });
}

function depot(m) {
  m.set({ chunk: 'east' }, () => {
    const T = 0.3, F = facade(m, 'N', 22, 30, 0.15, 7, { tone: T });
    F.recess(25.9, 0, 3.6, 3.5, 0.3, { back: { kind: 'wood', tone: 0.12 } }); F.put(25.9, 0, () => { m.small(() => { for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) m.box(s * 0.9 - 0.87 + i * 0.29, 0.1, -0.3, s * 0.9 - 0.87 + i * 0.29 + 0.27, 3.4, -0.25, { kind: 'wood', tone: 0.13 + (i % 3) * 0.015, turn: true, skip: 'n' }); for (const y of [0.5, 2.8]) m.box(s * 0.9 - 0.87, y, -0.25, s * 0.9 + 0.87, y + 0.16, -0.21, { kind: 'wood', tone: 0.16, skip: 'n' }); } }, 3); });
    F.put(26, 3.95, () => { m.box(-3.7, 0, 0, 3.7, 0.72, 0.08, { kind: 'paint', tone: 0.13, skip: 'n' }); write(m, 'CITY FERRIES', 0, 0.16, 0.42, { z: 0.086, tone: 0.72, fit: 6.6, drop: 0.05 }); });
    F.window(23.1, 1.1, 1.0, 1.7, { grille: true }); F.window(28.9, 1.1, 1.0, 1.7, { boards: true }); for (const x of [23.2, 25.1, 26.9, 28.8]) F.window(x, 5.05, 0.9, 1.25, { panes: 3 });
    F.band(0.15, 0.45, 0.06, { from: 22, to: 24, tone: 0.24 }).band(0.15, 0.45, 0.06, { from: 27.8, to: 30, tone: 0.24 }).band(4.78, 0.12, 0.08).cornice(6.62, { blocks: 0.9 });
    F.put(28.15, 1.15, () => board(m, [['NO SERVICE', 0.62], ['SINCE 1938', 0.5]], -0.0, 0.3, 0.7, 0.4, { tone: 0.62, ink: 0.08 })); F.put(22.25, 0, () => downpipe(m, 0, 0.15, 6.6, {}));
    F.done(); m.quad([22, 7, 0], [30, 7, 0], [30, 7, -8], [22, 7, -8], { kind: 'roof', tone: 0.12 }); m.quad([22, 3, -8], [22, 3, 0], [22, 7, 0], [22, 7, -8], { kind: 'wall', tone: 0.26 }); m.quad([30, 0, 0], [30, 0, -8], [30, 7, -8], [30, 7, 0], { kind: 'wall', tone: 0.26 });
  });
}
