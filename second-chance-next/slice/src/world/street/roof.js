/* WORLD / STREET: one low roof, 6.4 up. Tar and gravel, a skylight, a darkroom somebody knocked together out of doors, chimneys, a water tank on legs,
   and from the edge of it the whole street. */
import { write, board, leaf, crate, railing, sash, bottle } from './kit.js';
import { stack } from './north.js';

export function roof(m) {
  m.set({ chunk: 'roof' }, () => {
    m.quad([2.75, 6.4, 37], [22, 6.4, 37], [22, 6.4, 11.3], [2.75, 6.4, 11.3], { kind: 'roof', tone: 0.27 });
    /* the felt is laid in strips, and every joint has been tarred by somebody in a hurry */
    for (let z = 13.4; z < 36.5; z += 2.1) { const a = m.r.range(0.04, 0.09); m.quad([2.98, 6.4035, z + a], [21.98, 6.4035, z + a * 1.3], [21.98, 6.4035, z - a], [2.98, 6.4035, z - a * 0.8], { kind: 'roof', tone: 0.15 }); }
    skylight(m); darkroom(m); hut(m); m.at(9.5, 6.4, 26.6, 90, () => stack(m, 1.2, 1.0, 2.3, 3, 0.33)); tank(m); washing(m); bits(m);
  });
}
function skylight(m) { /* 2.6 by 2.4, not to be stood on. The stairs are under it and there is a bulb on the top landing */
  m.at(6.9, 6.4, 18.2, 0, () => {
    m.box(-1.3, 0, -1.2, 1.3, 0.2, 1.2, { kind: 'stone', tone: 0.34, skip: 'd' }); const G = (s, k, tone, dz, group) => m.set(group ? { group } : {}, () => m.quad(...(s > 0 ? [[-1.24, 0.2 + dz, 1.16], [1.24, 0.2 + dz, 1.16], [1.24, 0.53 + dz, 0], [-1.24, 0.53 + dz, 0]] : [[1.24, 0.2 + dz, -1.16], [-1.24, 0.2 + dz, -1.16], [-1.24, 0.53 + dz, 0], [1.24, 0.53 + dz, 0]]), { kind: k, tone })); for (const s of [1, -1]) { G(s, 'pane', 0.04, 0); G(s, 'glow', 0.075, 0.004, 'tonight'); }
    for (const x of [-1.27, 1.27]) m.quad(...(x > 0 ? [[x, 0.2, 1.16], [x, 0.2, -1.16], [x, 0.53, 0], [x, 0.53, 0]] : [[x, 0.2, -1.16], [x, 0.2, 1.16], [x, 0.53, 0], [x, 0.53, 0]]), { kind: 'paint', tone: 0.18 });
    for (const s of [1, -1]) for (let i = 0; i <= 5; i++) { const x = -1.24 + i * 2.48 / 5; m.beam([x, 0.215, s * 1.18], [x, 0.545, 0], 0.035, 0.035, { kind: 'paint', tone: 0.2 }); } m.box(-1.3, 0.52, -0.05, 1.3, 0.57, 0.05, { kind: 'iron', tone: 0.16 });
  });
}
function darkroom(m) { /* 3.6 square, 2.3 high: old doors, and a felt lid. He does not want light getting in; a little gets out */
  m.at(16.8, 6.4, 21.8, 0, () => {
    const h = 2.2; for (let s = 0; s < 4; s++) m.at(0, 0, 0, s * 90, () => { let x = -1.8; const west = s === 3; for (let i = 0; x < 1.795; i++) { let w = [0.76, 0.82, 0.7, 0.72, 0.6][(i + s) % 5]; if (x + w > 1.8 - 0.3) w = 1.8 - x; if (west && x + w > -0.13 && x < 0.87) { if (x < -0.13) { w = -0.13 - x; } else { x = 0.87; continue; } } const t = [0.2, 0.3, 0.16, 0.24, 0.34][(i * 3 + s) % 5]; if (w > 0.02) { m.box(x + 0.003, 0, 1.74, x + w - 0.003, h, 1.8, { kind: i % 2 ? 'wood' : 'paint', tone: t, skip: 'nd' }); if (w > 0.6) for (const [a, b] of [[0.2, 0.9], [1.1, 2.0]]) m.box(x + 0.1, a, 1.8, x + w - 0.1, b, 1.81, { kind: i % 2 ? 'wood' : 'paint', tone: t * 0.82, skip: 'n' }); } x += w; } });
    m.box(-1.95, h, -1.95, 1.95, h + 0.1, 1.95, { kind: 'roof', tone: 0.24, skip: 'd' }); m.box(-1.95, h - 0.02, -1.95, 1.95, h, 1.95, { kind: 'wood', tone: 0.12, skip: 'u' });
    /* the door, west side, with his name on it. It says so */
    m.at(-1.8, 0, 0.32, -90, () => { m.at(-0.5, 0, -0.03, 0, () => leaf(m, 0.94, 2.1, { tone: 0.2, panels: [[0.07, 0.4], [0.48, 0.94]] })); m.box(-0.56, 0, -0.06, -0.5, 2.18, 0.03, { kind: 'wood', tone: 0.15 }); m.box(0.45, 0, -0.06, 0.51, 2.18, 0.03, { kind: 'wood', tone: 0.15 }); m.box(-0.56, 2.12, -0.06, 0.51, 2.2, 0.03, { kind: 'wood', tone: 0.15 }); m.at(-0.03, 1.32, 0.012, 0, () => board(m, [['I. MARSH', 0.58], ['PHOTOGRAPHS', 0.52]], 0, 0, 0.62, 0.3, { tone: 0.62, ink: 0.07, d: 0.012, frame: 0 })); m.at(-0.03, 1.02, 0.02, 0, () => { m.box(-0.2, 0, 0, 0.2, 0.17, 0.008, { kind: 'paint', tone: 0.1, skip: 'n' }); write(m, 'KNOCK', 0, 0.045, 0.085, { z: 0.012, tone: 0.72 }); }); });
    m.set({ group: 'tonight', moves: 'lamp:darkroom_crack' }, () => m.box(-1.83, 1.0 - 0.75 + 0.0, -0.215, -1.815, 1.75, -0.185, { kind: 'glow', tone: 0.7 }));
    /* a stove pipe, a tin bath on a nail, trays drying */
    m.tube([[1.2, 2.2, -1.1], [1.2, 3.1, -1.1]], 0.06, { kind: 'iron', tone: 0.16, k: 8 }); m.lathe(1.2, 3.12, -1.1, [[0.12, 0], [0.13, 0.03], [0.02, 0.13]], { kind: 'iron', tone: 0.16, k: 8 }); m.at(-0.6, 0.55, 1.84, 0, () => { m.lathe(0, 0, 0, [[0.001, 0], [0.25, 0.01], [0.33, 0.16], [0.35, 0.16]], { kind: 'tin', tone: 0.3, k: 14 }); }, 90); for (let i = 0; i < 3; i++) m.box(-1.88, 0.02 + i * 0.05, 1.0 - 0.02 * i, -2.3, 0.06 + i * 0.05, 1.5, { kind: 'paint', tone: 0.3 });
  });
  for (const [x, z, a, t] of [[14.7, 19.75, 8, 0.2], [14.25, 19.2, -14, 0.16]]) m.at(x, 6.4, z, a, () => crate(m, 0.5, t === 0.2 ? 0.34 : 0.42, 0.42, { tone: t }));
}
function hut(m) { /* the head of the stairs. The bolt is on the inside */
  m.at(20.5, 6.4, 14.7, 0, () => {
    m.box(-1.1, 0, -1.7, 1.1, 2.4, 1.7, { kind: 'wall', tone: 0.34, skip: 'dw' }); m.box(-1.22, 2.4, -1.82, 1.22, 2.5, 1.82, { kind: 'roof', tone: 0.26, skip: '' }); m.at(-1.1, 0, 0, -90, () => { m.quad([-1.7, 0, 0], [-0.52, 0, 0], [-0.52, 2.4, 0], [-1.7, 2.4, 0], { kind: 'wall', tone: 0.34 }); m.quad([0.52, 0, 0], [1.7, 0, 0], [1.7, 2.4, 0], [0.52, 2.4, 0], { kind: 'wall', tone: 0.34 }); m.quad([-0.52, 2.05, 0], [0.52, 2.05, 0], [0.52, 2.4, 0], [-0.52, 2.4, 0], { kind: 'wall', tone: 0.34 }); m.at(-0.5, 0.04, -0.08, 0, () => leaf(m, 1.0, 2.0, { tone: 0.15 })); m.box(-0.6, 0, -0.1, -0.5, 2.1, 0.03, { kind: 'wood', tone: 0.17 }); m.box(0.5, 0, -0.1, 0.6, 2.1, 0.03, { kind: 'wood', tone: 0.17 }); m.box(-0.6, 2.03, -0.1, 0.6, 2.12, 0.03, { kind: 'wood', tone: 0.17 }); });
    m.at(0.55, 1.1, -1.7, 180, () => sash(m, 0.6, 0.8, { wall: 0.34 }));
  });
}
function tank(m) { /* a water tank: staves and hoops, a lid like a hat, four iron legs */
  m.at(19.7, 6.4, 32.3, 0, () => {
    for (const a of [-0.95, 0.95]) for (const b of [-0.95, 0.95]) m.box(a - 0.06, 0, b - 0.06, a + 0.06, 1, b + 0.06, { kind: 'iron', tone: 0.13 }); for (const s of [-0.95, 0.95]) { m.beam([-0.95, 0.1, s], [0.95, 0.9, s], 0.03, 0.03, { kind: 'iron', tone: 0.13 }); m.beam([s, 0.9, -0.95], [s, 0.1, 0.95], 0.03, 0.03, { kind: 'iron', tone: 0.13 }); m.box(-1.2, 0.94, s - 0.07, 1.2, 1.06, s + 0.07, { kind: 'wood', tone: 0.16 }); }
    m.lathe(0, 1.06, 0, [[1.27, 0], [1.2, 2.2]], { kind: 'wood', tone: 0.21, k: 22 }); for (const y of [0.15, 0.7, 1.3, 1.9]) m.lathe(0, 1.06 + y, 0, [[1.275 - y * 0.032, 0], [1.29 - y * 0.032, 0.01], [1.29 - y * 0.032, 0.05], [1.275 - y * 0.032, 0.06]], { kind: 'iron', tone: 0.12, k: 22 }); m.lathe(0, 3.24, 0, [[1.34, 0], [1.34, 0.04], [0.1, 0.62], [0.06, 0.76], [0.001, 0.78]], { kind: 'roof', tone: 0.24, k: 16 }); m.tube([[-0.9, 1.1, 0.6], [-1.15, 0.6, 0.8], [-1.15, 0.05, 0.9], [-3.5, 0.05, 1.0]], 0.035, { kind: 'iron', tone: 0.14, k: 6 });
  });
}
function washing(m) {
  /* two poles and two lines. The sheets were taken in. The pegs were not */
  for (const [x, z] of [[11.4, 29.6], [11.6, 35.6]]) { m.rod([x, 6.4, z], [x, 8.5, z], 0.04, { kind: 'wood', tone: 0.26, k: 6 }); m.box(x - 0.6, 8.3, z - 0.03, x + 0.6, 8.37, z + 0.03, { kind: 'wood', tone: 0.24 }); } for (const d of [-0.5, 0.5]) { m.wire([11.4 + d, 8.38, 29.6], [11.6 + d, 8.38, 35.6], 0.16, 0.006, { kind: 'cloth', tone: 0.4 }); for (let i = 1; i < 9; i++) { const t = i / 9.5, y = 8.38 - 0.64 * t * (1 - t); m.box(11.4 + d + 0.2 * t - 0.006, y - 0.07, 29.6 + 6 * t - 0.008, 11.4 + d + 0.2 * t + 0.006, y + 0.02, 29.6 + 6 * t + 0.008, { kind: 'wood', tone: 0.4 }); } }
}
function bits(m) {
  /* vents and pipes, a chair for warm nights, bottles, a coil of flex, a pigeon loft with nobody home */
  for (const [x, z, h] of [[4.4, 14.6, 0.7], [12.6, 15.3, 0.95], [5.2, 24.6, 0.8], [13.6, 32.6, 0.7]]) { m.rod([x, 6.4, z], [x, 6.4 + h, z], 0.055, { kind: 'iron', tone: 0.17, k: 8 }); m.lathe(x, 6.4 + h, z, [[0.12, -0.02], [0.125, 0.02], [0.02, 0.12]], { kind: 'iron', tone: 0.17, k: 9 }); m.lathe(x, 6.4, z, [[0.16, 0], [0.07, 0.12]], { kind: 'iron', tone: 0.12, k: 9 }); }
  m.at(11.0, 6.4, 13.6, 200, () => { m.box(-0.21, 0.43, -0.2, 0.21, 0.46, 0.2, { kind: 'wood', tone: 0.26 }); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) m.rod([a, 0, b], [a * 0.95, b < 0 ? 0.92 : 0.43, b < 0 ? b - 0.05 : b], 0.016, { kind: 'wood', tone: 0.23, k: 5 }); for (const y of [0.62, 0.8]) m.box(-0.19, y, -0.235, 0.19, y + 0.08, -0.215, { kind: 'wood', tone: 0.25 }); }); bottle(m, 11.45, 6.4, 13.75, 0.3, { tone: 0.12, k: 7 }); bottle(m, 11.55, 6.4, 13.6, 0.26, { tone: 0.2, k: 7 });
  m.at(16.4, 6.4, 27.6, 0, () => { m.box(-1.2, 0.55, -0.45, 1.2, 1.55, 0.45, { kind: 'wood', tone: 0.24, skip: 's' }); m.box(-1.2, 0.55, 0.38, 1.2, 0.62, 0.45, { kind: 'wood', tone: 0.24 }); m.box(-1.3, 1.55, -0.55, 1.3, 1.6, 0.6, { kind: 'roof', tone: 0.24 }); for (const x of [-1.12, 1.12]) for (const z of [-0.38, 0.38]) m.box(x - 0.035, 0, z - 0.035, x + 0.035, 0.55, z + 0.035, { kind: 'wood', tone: 0.18 }); m.set({ lod: 1 }, () => { for (let x = -1.15; x < 1.2; x += 0.09) m.rod([x, 0.6, 0.42], [x, 1.55, 0.42], 0.005, { kind: 'iron', tone: 0.25, k: 3 }); }); m.box(-1.18, 1.05, -0.42, 1.18, 1.08, 0.35, { kind: 'wood', tone: 0.2 }); });
  m.box(4.2, 6.4, 33.2, 4.9, 6.75, 33.7, { kind: 'stone', tone: 0.3 }); m.tube([[13.0, 6.43, 12.4], [13.3, 6.43, 13.5], [13.2, 6.43, 16.2], [14.5, 6.43, 18.0], [14.95, 6.43, 20.4], [14.98, 6.9, 20.5]], 0.014, { kind: 'cloth', tone: 0.07, k: 4 });
  /* the rail along the street, set in the low wall, with the two gaps in it */
  m.at(0, 0, 11.325, 0, () => { railing(m, 2.8, 7.2, 6.75, 0.7, { gap: 0.16, post: 1.5 }); railing(m, 9.2, 20.2, 6.75, 0.7, { gap: 0.16, post: 1.5 }); });
  /* an aerial somebody made out of a bedstead */
  m.rod([9.9, 8.7, 26.6], [9.9, 10.6, 26.6], 0.016, { kind: 'iron', tone: 0.12, k: 5 }); for (const y of [9.7, 10.1, 10.5]) m.rod([9.35, y, 26.6], [10.45, y, 26.6], 0.009, { kind: 'iron', tone: 0.12, k: 4 }); m.wire([9.9, 10.5, 26.6], [20.5, 8.95, 15], 0.4, 0.004);
}
