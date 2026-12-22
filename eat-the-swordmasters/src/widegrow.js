// What the new growths look like on you (BODY for grow.js, WORN for growths.js), and the small drawings on their cards.
import * as THREE from 'three';
import { ball, lathe, bladeGeo, TAU } from './gfx.js';
const { sin, cos, PI, abs } = Math;
const cone = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n),
  cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
  tor = (r, w, arc = TAU, n = 20) => new THREE.TorusGeometry(r, w, 7, n, arc),
  ball8 = (r) => ball(r, 12, 8);
// [shape, colour, shade, place, turn, scale, glow, both sides]. The head is half a unit across; +z is the way it faces
export const BODY = {
  // somebody else's moustache
  borrow: () => [-1, 1].map((k) => [bladeGeo(0.72, 0.17, 0.6), 0x5b2a3a, 0x2a1020, [0.04 * k, -0.13, 0.7], [0.25, 0.5 * k, -1.7 * k], [1, 1, 1.7]]),
  // you can see the veins
  thin: () => [0, 1, 2, 3].map((i) => [tor(0.58, 0.02, 1.9, 16), 0xff6a7a, 0xa0204a, [0, 0.02 + i * 0.03, -0.02], [0.5 + i * 0.62, i * 1.3, 0.4 * i], 1, 0.4]),
  // two leaves and a turnip, in a row, across the back
  plot: () => [0, 1, 2].flatMap((i) => [
    [lathe([[0, -0.16], [0.09, -0.06], [0.12, 0.03], [0.07, 0.1], [0, 0.11]], 10), i % 2 ? 0xfff0f6 : 0xe05a9a, 0x9a2a6a, [(i - 1) * 0.27, 0.62 - abs(i - 1) * 0.1, -0.56], [-0.7, 0, -(i - 1) * 0.5]],
    ...[-1, 1].map((k) => [bladeGeo(0.26, 0.07, 0.3), 0x5fcf5a, 0x1f7a4a, [(i - 1) * 0.29 + 0.03 * k, 0.74 - abs(i - 1) * 0.1, -0.64], [-0.6, 0, -(i - 1) * 0.5 - 0.5 * k]]),
  ]),
  // an arrow each way
  swap: () => [-1, 1].flatMap((k) => [
    [tor(0.68, 0.055, 2.1, 18), k > 0 ? 0x7de3ff : 0xff9ad0, k > 0 ? 0x2a7fc0 : 0xa8206e, [0, 0.16 + 0.14 * k, -0.06], [PI / 2, 0, k > 0 ? 0.35 : PI + 0.35]],
    [cone(0.13, 0.26, 4), k > 0 ? 0x7de3ff : 0xff9ad0, k > 0 ? 0x2a7fc0 : 0xa8206e, [0.66 * k * cos(0.28), 0.16 + 0.14 * k, -0.06 + 0.68 * sin(0.28) * k], [PI / 2, 0, k > 0 ? -0.2 : PI - 0.2]],
  ]),
  // a small puddle, worn like a hat, with a duck in it
  wade: () => [
    [lathe([[0, 0.02], [0.3, 0.03], [0.4, 0.1], [0.42, 0.05], [0.32, -0.03], [0, -0.04]], 18), 0x4fc8dc, 0x1a7a9a, [0, 0.6, -0.2], [-0.32, 0, 0]],
    [ball8(0.13), 0xffd23d, 0xc07a2a, [0.02, 0.72, -0.2], [0, 0.5, 0], [1, 0.75, 1.35]],
    [ball8(0.085), 0xffd23d, 0xc07a2a, [0.08, 0.86, -0.1], [0, 0, 0]],
    [cone(0.045, 0.1, 5), 0xff7a3c, 0xa03a2a, [0.13, 0.85, -0.01], [PI / 2, 0, -0.4]],
  ],
  // coins, on a string round the neck
  change: () => Array.from({ length: 7 }, (_, i) => [cyl(0.1, 0.1, 0.035, 12), i % 2 ? 0xffc93d : 0xe08a4a, 0x9a4a2a, [0.66 * sin((i - 3) * 0.36), -0.2 - 0.05 * (3 - abs(i - 3)), 0.66 * cos((i - 3) * 0.36)], [PI / 2, 0, -(i - 3) * 0.36, 'XYZ']]),
  // a ball, balanced
  volley: () => [
    [ball(0.21, 16, 12), 0xffffff, 0xc0b0e8, [0, 0.98, -0.1], [0.3, 0, 0.2]],
    [tor(0.21, 0.028), 0xff5a5a, 0x9a1a4a, [0, 0.98, -0.1], [0.4, 0.3, 0]],
    [tor(0.21, 0.028), 0x3f7bff, 0x1a3a9a, [0, 0.98, -0.1], [1.7, 0.9, 0]],
    [cone(0.13, 0.26, 7), 0xff9ad0, 0xa8206e, [0, 0.68, -0.1], [0, 0, 0]],
  ],
  // a lunch, tied up in a cloth on a stick
  bag: () => [
    [cyl(0.03, 0.035, 1.25, 6), 0xb5733c, 0x5e2a3a, [-0.5, 0.35, -0.32], [-0.5, 0, 0.85]],
    [ball(0.25, 14, 10), 0xff5a4a, 0x9a1a4a, [-0.92, 0.62, -0.58], [0, 0, 0], [1, 0.9, 1]],
    [cone(0.12, 0.22, 5), 0xff5a4a, 0x9a1a4a, [-0.9, 0.88, -0.56], [0, 0, 0.3]],
    ...[0, 1, 2].map((i) => [ball8(0.045), 0xfff4dc, 0xd0a0b0, [-0.92 + 0.13 * (i - 1), 0.62 + 0.09 * (i % 2), -0.35], [0, 0, 0]]),
  ],
  // an extra mouth, for the talking
  stray: () => [
    [tor(0.13, 0.055, TAU, 16), 0xff5fa8, 0x9a1f6a, [-0.42, 0.3, 0.32], [0, -0.85, 0], [1.25, 0.85, 1]],
    [ball8(0.1), 0x3a0d2e, 0x1b0520, [-0.42, 0.3, 0.31], [0, -0.85, 0], [1.2, 0.7, 0.4]],
    ...[0, 1, 2].map((i) => [ball8(0.05 + 0.02 * i), 0xffffff, 0xc9a0ff, [-0.62 - 0.12 * i, 0.46 + 0.14 * i, 0.4], [0, 0, 0], 1, 0.6]),
  ],
  // three pins and a ball
  skittle: () => [
    ...[-1, 0, 1].map((k) => [lathe([[0, 0], [0.1, 0.01], [0.13, 0.14], [0.06, 0.28], [0.075, 0.36], [0, 0.42]], 10), k ? 0xfff4dc : 0xff5a4a, k ? 0xc98a9a : 0x9a1a4a, [0.2 * k, 0.5 - 0.07 * abs(k), -0.3 - 0.06 * abs(k)], [-0.45, 0, -0.35 * k]]),
    [ball8(0.12), 0x2b1a5a, 0x120a30, [0.42, 0.42, 0.1], [0, 0, 0]],
  ],
  // the deep ones
  waltz: () => [
    [cone(0.3, 0.3, 14), 0xf4ecff, 0xa088d8, [0, -0.3, 0.42], [-0.35, 0, 0], [1.2, 1, 0.8]],
    [ball8(0.085), 0xff2f4e, 0x8a0f30, [0, -0.15, 0.62], [0, 0, 0]],
    [cone(0.13, 0.2, 4), 0xff2f4e, 0x8a0f30, [0.13, -0.15, 0.6], [0, 0, PI / 2]],
    [cone(0.13, 0.2, 4), 0xff2f4e, 0x8a0f30, [-0.13, -0.15, 0.6], [0, 0, -PI / 2]],
  ],
  // sewn shut
  vow: () => [
    [cyl(0.018, 0.018, 0.62, 5), 0x1c0a26, 0x05030f, [0, -0.2, 0.56], [0, 0, PI / 2], 1, 1],
    ...[-2, -1, 0, 1, 2].map((i) => [cyl(0.02, 0.02, 0.18, 4), 0xfff4dc, 0xc9a0b8, [i * 0.12, -0.2, 0.57 - 0.035 * i * i * 0.4], [0, 0, i % 2 ? 0.4 : -0.4]]),
  ],
  // hilts, of all sorts, out of the back of your head
  ending: () => [0, 1, 2, 3, 4].flatMap((i) => {
    const k = i - 2, x = k * 0.2, y = 0.56 - abs(k) * 0.12, r = [-0.75, 0, -k * 0.42];
    return [
      [cyl(0.04, 0.045, 0.4, 6), 0x2a1330, 0x120818, [x + 0.12 * k * 0.4, y + 0.16, -0.5], r],
      [cyl(0.13, 0.13, 0.05, 8), [0x37e0c0, 0xffb347, 0xcdb0ff, 0xff8a5a, 0x8dffd0][i], 0x5a2a5a, [x, y, -0.38], r],
    ];
  }),
}; // prettier-ignore
// for growths.js: a(shape, colour, place, turn, { turn, sway, beat, orbit, glow, s })
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) - 0.5 : 0));
export const WORN = {
  verbatim: (a) => N(3, (i) => a(tor(0.36, 0.05, PI * 1.2), 0xffb0d8, [0, 0.55 + i * 0.16, -0.4 - i * 0.12], [PI / 2 - 0.5, 0, i * 2.1], { turn: 1.4, glow: 0.5 })),
  raw: (a) => N(8, (i) => a(cone(0.09, 0.42 + 0.12 * (i % 2), 4), i % 2 ? 0xff6a5a : 0xffd0c0, [sin(i * 0.785) * 0.42, 0.42 + cos(i * 0.785) * 0.2, -0.36], [-0.8, 0, -sin(i * 0.785) * 1.1], { beat: 1 })),
  garden: (a) => {
    N(5, (i, k) => a(bladeGeo(0.72 - abs(k) * 0.4, 0.17, 0.35), i % 2 ? 0x5fcf5a : 0x9be04a, [k * 0.7, 0.44, -0.4], [-0.7, 0, -k * 1.5], { sway: 0.22, two: 1 }));
    N(3, (i, k) => a(ball(0.13, 10, 8), [0xff5a4a, 0xffc93d, 0xe05a9a][i], [k * 0.7, 0.66 - abs(k) * 0.3, -0.42], [0, 0, 0], { beat: 0.6, off: i }));
  },
  musical: (a) => N(4, (i) => {
    const b = i * 1.57;
    a(new THREE.BoxGeometry(0.22, 0.05, 0.22), [0xb8a0ff, 0xff9ad0, 0x7de3ff, 0xffe45c][i], [sin(b) * 0.72, 0.3, cos(b) * 0.72], [0, b, 0], { orbit: 1.1 });
    a(new THREE.BoxGeometry(0.22, 0.26, 0.05), [0xb8a0ff, 0xff9ad0, 0x7de3ff, 0xffe45c][i], [sin(b) * 0.82, 0.44, cos(b) * 0.82], [0, b, 0], { orbit: 1.1 });
  }),
  spring: (a) => N(3, (i, k) => a(bladeGeo(0.95 - abs(k) * 0.4, 0.26, 0.75), i % 2 ? 0x3fc8dc : 0xa8f0ff, [k * 0.55, 0.45, -0.3], [-0.95, 0, -k * 0.9], { sway: 0.12, two: 1, glow: 0.2 })),
  coppers: (a) => {
    a(lathe([[0, -0.2], [0.2, -0.17], [0.27, 0.02], [0.13, 0.15], [0.17, 0.24], [0, 0.18]], 14), 0xb5703a, [0.44, 0.44, -0.3], [-0.2, 0, -0.5]);
    N(5, (i) => a(cyl(0.09, 0.09, 0.035, 12), i % 2 ? 0xffc070 : 0xffe45c, [0.5 + 0.09 * sin(i * 2.2), 0.68 + i * 0.05, -0.3 + 0.08 * cos(i * 2.2)], [0.5 * sin(i), 0, 0.5 * cos(i)], { beat: 1, off: i }));
  },
  rally: (a) => N(4, (i) => a(ball(0.12, 12, 8), i % 2 ? 0xffffff : 0x9fe8ff, [sin(i * 1.57) * 0.7, 0.55 + 0.12 * (i % 2), cos(i * 1.57) * 0.7], [0, 0, 0], { orbit: 2.2, glow: 0.4 })),
  lunch: (a) => N(3, (i) => {
    a(new THREE.BoxGeometry(0.46 - i * 0.03, 0.15, 0.34), [0xff5a4a, 0xffd9a0, 0x37c6b0][i], [0, 0.58 + i * 0.16, -0.36 - i * 0.06], [-0.35, 0, 0]);
    a(new THREE.BoxGeometry(0.48 - i * 0.03, 0.03, 0.36), 0x2a1330, [0, 0.66 + i * 0.16, -0.39 - i * 0.06], [-0.35, 0, 0]);
  }),
  school: (a) => {
    a(new THREE.BoxGeometry(0.66, 0.05, 0.66), 0x2a1a5a, [0, 0.72, -0.14], [-0.2, 0.5, 0]);
    a(lathe([[0, 0], [0.24, 0], [0.26, 0.14], [0, 0.14]], 14), 0x2a1a5a, [0, 0.56, -0.12], [-0.2, 0, 0]);
    a(cyl(0.015, 0.015, 0.42, 4), 0xff9ad0, [0.36, 0.55, 0.02], [0, 0, 0.12], { sway: 0.3 });
    a(cone(0.06, 0.16, 6), 0xff9ad0, [0.39, 0.32, 0.02], [0, 0, 0.12], { sway: 0.3 });
  },
  ninepins: (a) => N(5, (i, k) => a(lathe([[0, 0], [0.09, 0.01], [0.12, 0.14], [0.055, 0.28], [0.07, 0.36], [0, 0.42]], 10), i === 2 ? 0xff5a4a : 0xffe6c2, [k * 0.86, 0.52 - abs(k) * 0.4, -0.38], [-0.5, 0, -k * 1.6])),
  trip: (a) => N(6, (i) => a(tor(0.72 - i * 0.06, 0.05, 1.3), i % 2 ? 0x8dffd0 : 0xffffff, [0, 0.0 + i * 0.13, -0.05], [PI / 2, 0, i * 1.05], { turn: 1.1 - i * 0.1, glow: 0.3 })),
  another: (a) => N(3, (i, k) => {
    a(cyl(0.035, 0.04, 0.5, 6), 0x2a1330, [k * 0.55, 0.86 - abs(k) * 0.2, -0.45], [-0.6, 0, -k]);
    a(tor(0.15, 0.04), 0xffb347, [k * 0.48, 0.66 - abs(k) * 0.2, -0.32], [PI / 2 - 0.6, 0, 0], { beat: 1, off: i });
  }),
  loud: (a) => {
    a(lathe([[0.07, 0], [0.09, 0.2], [0.16, 0.38], [0.34, 0.55], [0.36, 0.58], [0.1, 0.36], [0.05, 0.02]], 18), 0xc9a0ff, [0, -0.06, 0.5], [PI / 2 - 0.15, 0, 0], { beat: 0.8 });
    N(3, (i) => a(tor(0.2 + i * 0.1, 0.02, 1.4), 0xffffff, [0, 0.0, 1.15 + i * 0.12], [0, 0, 0.85], { beat: 1, off: i, glow: 1 }));
  },
}; // prettier-ignore
// 48 by 48, one line
export const GLYPHS = {
  borrow: 'M6 30Q14 14 24 22 34 14 42 30 34 26 24 32 14 26 6 30zM14 8h8M34 40h-8M18 4l-5 4 5 4M30 36l5 4-5 4',
  thin: 'M24 4q16 8 16 22-2 14-16 18Q10 40 8 26 8 12 24 4zM24 12v12l8 8M24 24l-8 6M20 36l4-6',
  plot: 'M4 34h40v8H4zM12 34V22M12 26q-6 0-6-6 6 0 6 6M12 24q6 0 6-6-6 0-6 6M34 34V20M34 26q-7 0-7-7 7 0 7 7M34 22q7 0 7-7-7 0-7 7M24 42v-8',
  swap: 'M8 16h28M28 8l8 8-8 8M40 32H12M20 24l-8 8 8 8',
  wade: 'M4 32q6-6 12 0t12 0 12 0 4 0M4 41q6-6 12 0t12 0 12 0M16 26q-2-12 8-12a5 5 0 1 1 8 4l6 1-6 3q0 4-4 4z',
  change: 'M17 12a9 9 0 1 0 1 0M31 20a9 9 0 1 0 1 0M17 17v8M14 21h7M28 29h7M14 42h20',
  volley: 'M24 6a8 8 0 1 0 1 0M10 44q4-14 14-14t14 14M8 26l5 4M40 26l-5 4M18 14h13',
  bag: 'M6 8l28 28M34 24q12 0 11 11-1 9-11 9t-11-9q0-11 11-11zM34 24l-4-7M34 24l5-6M30 34h8',
  stray: 'M8 10h32v18H24l-9 9v-9H8zM15 19h2M23 19h2M31 19h2M34 36a5 5 0 1 0 1 0',
  skittle: 'M16 44q-6-8-1-17 2-4-1-9 0-6 5-6t5 6q-3 5-1 9 5 9-1 17zM36 28a8 8 0 1 0 1 0M14 20h10M34 34h1M39 34h1',
  waltz: 'M14 40a5 5 0 1 0-1 0M14 35V12l22-5v23M36 38a5 5 0 1 0-1 0M14 18l22-5',
  vow: 'M6 24q18-16 36 0-18 16-36 0zM12 24h24M16 19v10M24 17v14M32 19v10',
  ending: 'M8 44L38 14M38 14l4-8-8 4zM10 36l6 6M8 6l12 12M8 6v8M8 6h8M40 44l-9-9M30 38l6-6',
};
