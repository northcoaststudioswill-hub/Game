// What each mutation looks like on you. Small shapes on the head or round the neck, so that by the last floor nobody has quite the body
// they started with. batch.js draws them with the rest of you, so they cost nothing.
// dress(you, ids) puts on whatever is missing. grow(you, id) puts one on and returns a function that makes it arrive.
import * as THREE from 'three';
import { ink, part, clamp, TAU, ball, bladeGeo, C } from './gfx.js';
import { BODY as MORE } from './widegrow.js';
const { sin, cos, PI, abs } = Math;
const ball8 = (r) => ball(r, 10, 7),
  cone = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n),
  tube = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n),
  hoop = (r, t, arc = TAU, n = 18) => new THREE.TorusGeometry(r, t, 6, n, arc);
// [shape, colour, shade, place, turn, scale]. The head is about half a unit across; +z is the way it faces
const BODY = {
  // cuffs, further and further down a sleeve that is too long
  long: () => [
    [hoop(0.3, 0.075, 4.6, 16), 0xff5fa8, 0x8a1c6a, [0.68, 0.22, 0.05], [0, 0.5, -0.6]],
    [ball8(0.1), 0xffb8dc, 0xa8206e, [0.48, 0.44, 0.13], [0, 0, 0]],
  ],
  stomach: () => [
    [ball(0.4, 14, 10), 0xa06ae8, 0x5a2aa0, [-0.42, -0.02, -0.38], [0, 0, 0.2], [1, 0.85, 1]],
    [hoop(0.12, 0.03), 0x2b1260, 0x1b0d2b, [-0.8, 0.0, -0.38], [0, PI / 2, 0]],
  ],
  barbs: () =>
    [-1, 1].flatMap((k) =>
      [0, 1, 2].map((i) => [
        cone(0.07, 0.36 - i * 0.05),
        0xfff4dc,
        0xc98a6a,
        [k * (0.5 - i * 0.07), 0.12 + i * 0.24, -0.1 - i * 0.2],
        [-0.4 - i * 0.3, 0, -k * 1.15],
      ]),
    ),
  slick: () => [[-0.2, 0.62, -0.3, 0.13], [0.16, 0.78, -0.5, 0.1], [0.24, 0.42, -0.02, 0.09]].map(([x, y, z, r]) => [ball8(r), 0x7de3ff, 0x2a7fc0, [x, y, z], [0, 0, 0], [1, 1.35, 1]]), // prettier-ignore
  wake: () =>
    [0, 1, 2, 3, 4].map((i) => [
      ball8(0.09 + 0.02 * (i % 2)),
      0x1b0d2b,
      0x0a0414,
      [0.56 * sin(i * 0.52 - 1.05), 0.52 - 0.16 * (i % 3), 0.5 * cos(i * 0.52 - 1.05) - 0.06],
      [0, 0, 0],
      [0.8, 2.1, 0.8],
    ]),
  beak: () => [
    [cone(0.17, 0.42, 6), 0xffb01f, 0xb0402c, [0, -0.13, 0.66], [1.9, 0, 0], [1, 1, 0.7]],
    [cone(0.12, 0.28, 6), 0xff8a1f, 0x9a3020, [0, -0.27, 0.58], [1.6, 0, 0], [1, 1, 0.6]],
  ],
  eye: () => [
    [ball(0.15, 12, 9), 0xfff4dc, 0xc9a0ff, [0, 0.33, 0.42], [-0.5, 0, 0], [1, 1, 0.7]],
    [ball8(0.08), 0xff2f4e, 0x8a0f30, [0, 0.35, 0.52], [-0.5, 0, 0], [0.6, 1.5, 0.6], 1],
  ],
  reverb: () =>
    [0, 1].map((i) => [
      hoop(0.7 + i * 0.16, 0.03, TAU, 26),
      0xffc93d,
      0xb5602b,
      [0, 0.25 + i * 0.1, -0.08],
      [PI / 2 - 0.3, 0, 0],
    ]),
  brittle: () =>
    [0, 1, 2].map((i) => [
      new THREE.OctahedronGeometry(0.15 - i * 0.025),
      0xe4fff4,
      0x7aa8e0,
      [-0.42 + i * 0.05, 0.36 + i * 0.2, -0.05 - i * 0.16],
      [i, 0.6, 0.7 - i],
      [0.7, 1.7, 0.7],
    ]),
  hot: () =>
    [0, 1, 2].map((i) => [
      cone(0.15 - i * 0.02, 0.6 - i * 0.1, 6),
      i % 2 ? 0xffd23d : 0xff6a2f,
      0xc2281a,
      [(i - 1) * 0.19, 1.12 - abs(i - 1) * 0.14, -0.5],
      [-0.3, 0, (1 - i) * 0.35],
      1,
      1,
    ]),
  hearts: () =>
    [0, 1, 2].map((i) => [
      ball8(0.13),
      0xff2f4e,
      0x8a0f30,
      [-0.53 + 0.05 * i, 0.12 + i * 0.22, 0.12 - i * 0.12],
      [0, 0, 0.5],
      [0.8, 1.1, 0.9],
    ]),
  twodash: () => [
    [tube(0.12, 0.17, 0.5), 0x9a5bff, 0x4a1f8c, [-0.66, 0.2, -0.3], [-0.5, 0, 0.75]],
    [tube(0.085, 0.085, 0.53), 0x1b0d2b, 0x1b0d2b, [-0.66, 0.2, -0.3], [-0.5, 0, 0.75]],
  ],
  splinter: () =>
    [-1, 0, 1].map((i) => [bladeGeo(0.62, 0.07, 0.05), 0xf2fdff, 0x9fd4ff, [i * 0.12, 0.2, -0.62], [-0.75, 0, -i * 0.5]]),
  slip: () => [[hoop(0.57, 0.045), 0x7dffd0, 0x1f8a7a, [0, 0.12, -0.05], [0.75, 0.5, 0], [1, 1, 1]]],
  under: () =>
    [-1, 1].map((k) => [hoop(0.21, 0.05, 4.1, 12), 0xdfe6ff, 0x5a6ab0, [k * 0.74, -0.02, 0.05], [0, k > 0 ? 0 : PI, 0.4]]),
  streak: () =>
    [0, 1, 2, 3, 4].map((i) => {
      const x = i < 4 ? 0.03 + i * 0.09 : 0.165;
      return [
        new THREE.BoxGeometry(0.045, i < 4 ? 0.26 : 0.46, 0.05),
        0xffc400,
        0xc24a2a,
        [x, 0.4, Math.sqrt(0.25 - x * x) - 0.1],
        [-0.5, 0.5 * x, i < 4 ? 0 : 1.05],
      ];
    }),
  // the deep ones
  tongue: () => [[bladeGeo(0.8, 0.13, -0.5), 0xff2f4e, 0x8a0f30, [0.05, -0.24, 0.55], [1.9, 0, 0.12], [1, 1, 1.6]]],
  knives: () =>
    [0, 1, 2, 3, 4].map((i) => [
      bladeGeo(0.6, 0.09, 0.03),
      0xfff4dc,
      0xffb59a,
      [0.5 * sin(i * 0.78 + 1.6), 0.0, 0.5 * cos(i * 0.78 + 1.6) - 0.08],
      [PI / 2 - 0.25, i * 0.78 + 1.6, 0, 'YXZ'],
    ]),
  memory: () => [
    [ball(0.3, 14, 9), 0xfff4dc, 0xc9a0b8, [-0.47, 0.3, 0.0], [0, -1.25, 0.12], [0.85, 1.05, 0.4]],
    [ball8(0.065), 0x1b0d2b, 0x1b0d2b, [-0.58, 0.36, 0.1], [0, 0, 0], 1, 1],
    [ball8(0.065), 0x1b0d2b, 0x1b0d2b, [-0.6, 0.36, -0.09], [0, 0, 0], 1, 1],
  ],
  law: () =>
    Array.from({ length: 11 }, (_, i) => [
      ball8(0.085),
      i % 5 ? 0xfff4dc : 0x7de3ff,
      0x8a9ad0,
      [0.69 * sin((i - 5) * 0.36), -0.12 - 0.02 * (5 - abs(i - 5)), 0.69 * cos((i - 5) * 0.36) - 0.02],
      [0, 0, 0],
    ]),
  hunger: () =>
    Array.from({ length: 7 }, (_, i) => [
      cone(0.075, 0.27, 4),
      0xfff4dc,
      0xc98a6a,
      [0.62 * sin((i - 3) * 0.4), -0.16, 0.62 * cos((i - 3) * 0.4)],
      [PI, (i - 3) * 0.42, 0],
    ]),
  husk: () => [[new THREE.SphereGeometry(0.66, 14, 8, PI * 0.95, PI * 1.1, 0.5, 1.2), 0xe8d8ff, 0x9a7fd0, [0, 0.06, -0.12], [-0.45, 0, 0], [1.05, 1.1, 1.1], 0, 1]], // prettier-ignore
};
Object.assign(BODY, MORE);
// somebody else's idea, that nobody has drawn yet: a wart of its own colour, in its own place
const wart = (id) => {
  let h = 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973;
  const a = (h / 9973) * TAU,
    col = C(0)
      .setHSL((h % 97) / 97, 0.85, 0.6)
      .getHex();
  return [0, 1, 2].map((i) => [
    ball8(0.15 - i * 0.03),
    col,
    0x3a1450,
    [0.55 * sin(a + i * 0.4), 0.3 - i * 0.16, 0.52 * cos(a + i * 0.4) - 0.06],
    [0, 0, 0],
  ]);
};
export function grow(you, id) {
  you.worn = you.worn || {};
  if (you.worn[id]) return null;
  const g = new THREE.Group();
  for (const [geo, col, shade, p, r, s, glow, both] of (BODY[id] || (() => wart(id)))())
    g.add(
      part(geo, ink(col, { shade, gloss: 0.95, glow: glow ? 0.9 : 0, side: both ? THREE.DoubleSide : THREE.FrontSide }), {
        p,
        r,
        s: s ?? 1,
      }),
    );
  you.head.add(g);
  you.worn[id] = g;
  // too small, too big, and then as if it had always been there
  return (u) => {
    const k = u < 0.6 ? 1.45 * (u / 0.6) ** 2 : 1 + 0.45 * cos(((u - 0.6) / 0.4) * PI * 1.5) * (1 - (u - 0.6) / 0.4);
    g.scale.setScalar(Math.max(0.001, clamp(k, 0, 2)));
  };
}
export const dress = (you, ids) => ids.forEach((id) => grow(you, id));
