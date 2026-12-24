// The pictures for Pell's story, and the inside of a scabbard, which is where Pell lives. Each is a function of (stage) and seconds since it
// began, like everything in scenes.js. The words are in pelltalk.js.
import * as THREE from 'three';
import { C, clamp, lerp, TAU } from './gfx.js';
import { SCENES } from './scenes.js';
import { Kit, box, orb, cyl, cone, hoop, poly, disc, spun } from './kit.js';
import { stairway } from './rooms.js';
import { blade } from './pellrig.js';
import { PAL } from './world.js';
import './deeprigs.js';
const { sin, cos, PI, abs, max, min, floor } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));
const INK = 0x1b0d2b,
  WALL = 0x7d2150,
  WALL2 = 0x6b1846,
  GOLD = 0xffc93d,
  RED = 0xff3b2f,
  CREAM = 0xfff1d8,
  WOOD = 0xb5733c;
const away = (S) => Object.assign(S.q, { x: 0, z: 40, y: -60, st: 'free', a: 0 });
const bare = (S, col) => {
  S.world.g.visible = false;
  S.scene.background.set(col);
};
const hush = (S, a, k = 1, sun) => S.world.hush(a, k, sun);

// ---------------------------------------------------------------- the inside of it, cut open down the front the way a doll's house is
// o: { sword: how far in the big one is (1 is home), n: swords in the hall, cup, chair, night, gold: buttons in the jar, have: lasting things, open }
const R0 = 2.5;
export function house(S, o = {}) {
  const W = S.world;
  W.g.visible = false;
  S.scene.background.set(o.night ? 0x2a0c2e : 0x3d1138);
  const glow = o.night ? 0x521640 : WALL,
    glow2 = o.night ? 0x471238 : WALL2;
  S.prop((k) => {
    // round the back, in staves, all the way up
    const n = 13;
    for (let i = 0; i < n; i++) {
      const a = PI * 0.5 + (i / (n - 1)) * PI,
        x = -cos(a - PI * 0.5) * R0,
        z = -sin(a - PI * 0.5) * R0 * 0.8;
      k.add(box(), i % 2 ? glow : glow2, { p: [x, 5, z], s: [0.64, 11, 0.16], r: [0, -(a - PI) * 0.92, 0] });
    }
    for (const y of [2.9, 6.1, 9.2]) k.add(hoop(0.03, PI, 24), GOLD, { p: [0, y, 0], s: [R0 * 0.97, R0 * 0.78, 1.6], r: [-PI / 2, 0, 0] });
    // floor, and the edge that was sawn through
    k.add(spun('pl_fl', [[0, 0.06], [1, 0.06], [1, -0.3], [0, -0.3]], 30), 0xc98a52, { s: [R0 * 1.04, 1, R0 * 0.86] });
    for (const x of [-1, 1]) {
      k.add(box(), INK, { p: [x * (R0 + 0.12), 5, 0.12], s: [0.34, 11.2, 0.5] });
      k.add(box(), GOLD, { p: [x * (R0 + 0.12), 5, 0.39], s: [0.1, 11, 0.05] });
    }
    // a rug, for the middle of all that floor
    if (!o.sword) k.add(disc(26), RED, { p: [0, 0.075, 0.35], s: [1.25, 0.72, 1], r: [-PI / 2, 0, 0], glow: 0.6 }).add(disc(26), CREAM, { p: [0, 0.085, 0.35], s: [0.95, 0.52, 1], r: [-PI / 2, 0, 0], glow: 0.6 }).add(disc(26), 0x23c7c0, { p: [0, 0.095, 0.35], s: [0.6, 0.31, 1], r: [-PI / 2, 0, 0], glow: 0.6 });
    // the stove, and the kettle on it
    k.add(cyl(1, 1, 12), INK, { p: [1.62, 0.06, -0.55], s: [0.4, 0.72, 0.4] }).add(cyl(1, 1, 8), INK, { p: [1.72, 0.7, -0.8], s: [0.1, 8, 0.1] }).add(box(), 0xffb01f, { p: [1.56, 0.36, -0.15], s: [0.3, 0.2, 0.05], glow: 1 });
    k.add(orb(12, 8), 0x23c7c0, { p: [1.6, 0.96, -0.5], s: [0.24, 0.2, 0.24] }).add(cone(6), 0x23c7c0, { p: [1.36, 0.98, -0.45], s: [0.07, 0.22, 0.07], r: [0, 0, 1.0] }).add(hoop(0.12, PI, 12), INK, { p: [1.6, 1.08, -0.5], s: 0.16 });
    // the window, with a curtain
    const wy = 3.75;
    k.add(box(), GOLD, { p: [-0.1, wy, -1.9], s: [1.12, 1.4, 0.12] }).add(box(), o.night ? 0x8fb4ff : 0xffe45c, { p: [-0.1, wy, -1.84], s: [0.92, 1.2, 0.1], glow: 1 }).add(box(), GOLD, { p: [-0.1, wy, -1.78], s: [0.06, 1.2, 0.05] }).add(box(), GOLD, { p: [-0.1, wy, -1.78], s: [0.92, 0.06, 0.05] });
    k.add(cyl(1, 1, 6), GOLD, { p: [-0.95, wy + 0.82, -1.66], s: [0.035, 1.7, 0.035], r: [0, 0, -PI / 2] });
    for (let i = 0; i < 4; i++) k.add(box(), i % 2 ? 0xff5fa8 : 0xff8ac0, { p: [0.36 + i * 0.13, wy + 0.02, -1.62 - (i % 2) * 0.05], s: [0.14, 1.55, 0.06], hang: 1, sway: 0.5, base: wy + 0.8 });
    // hooks. There were always hooks
    k.add(box(), WOOD, { p: [-1.55, 2.35, -1.35], s: [1.5, 0.14, 0.1], r: [0, 0.62, 0] });
    // the lid, a long way up, and somebody has put a lamp on a string
    k.add(spun('pl_ld', [[0.96, 0], [1, 0.3], [0.7, 0.9], [0, 1.1]], 24), WALL2, { p: [0, 10.4, 0], s: [R0, 1, R0 * 0.8] });
    if (!o.sword) {
      k.add(cyl(1, 1, 5), INK, { p: [0.5, 5.2, -0.4], s: [0.02, 5.4, 0.02] }).add(cone(10), RED, { p: [0.5, 4.86, -0.4], s: [0.42, 0.36, 0.42] }).add(orb(10, 8), 0xffe9a0, { p: [0.5, 4.84, -0.4], s: 0.17, glow: 1 });
      // a chair. Nobody with a sword in the house has ever had a chair
      if (o.chair !== false) {
        k.add(box(), WOOD, { p: [-1.35, 0.46, 0.0], s: [0.62, 0.1, 0.56], r: [0, 0.5, 0] }).add(box(), WOOD, { p: [-1.52, 0.92, -0.24], s: [0.62, 0.9, 0.09], r: [0.1, 0.5, 0] }).add(orb(10, 6), 0xff5fa8, { p: [-1.35, 0.56, 0.0], s: [0.3, 0.1, 0.27] });
        for (const [x, z] of [[-1.62, 0.05], [-1.2, -0.24], [-1.5, 0.28], [-1.06, 0.02]]) k.add(cyl(1, 1, 6), WOOD, { p: [x, 0.06, z], s: [0.045, 0.4, 0.045] });
      }
      // the basket
      k.add(spun('pl_bk', [[0.7, 0], [1, 0.6], [0.92, 0.62], [0.62, 0.06]], 14), 0xe8964a, { p: [1.1, 0.06, 0.85], s: [0.42, 0.6, 0.42] }).add(orb(8, 6), 0x7de3ff, { p: [1.0, 0.42, 0.85], s: 0.15 }).add(orb(8, 6), RED, { p: [1.22, 0.42, 0.78], s: 0.14 }).add(orb(8, 6), 0xc8f03c, { p: [1.12, 0.45, 0.98], s: 0.12 }).add(cyl(1, 1, 5), 0xffffff, { p: [1.04, 0.4, 0.98], s: [0.015, 0.42, 0.015], r: [0.5, 0, 0.6] });
      // one very small sock, on a line
      k.add(cyl(1, 1, 5), CREAM, { p: [-2.2, 5.7, -0.9], s: [0.018, 4.4, 0.018], r: [0, 0, -PI / 2] });
      k.add(box(), 0xffffff, { p: [-1.35, 5.44, -0.88], s: [0.17, 0.44, 0.07], hang: 1, sway: 0.8, base: 5.7 }).add(orb(8, 6), 0xffffff, { p: [-1.24, 5.2, -0.86], s: [0.2, 0.1, 0.07], hang: 1, sway: 0.8, base: 5.7 }).add(box(), RED, { p: [-1.35, 5.62, -0.86], s: [0.18, 0.08, 0.08], hang: 1, sway: 0.8, base: 5.7 });
      k.add(box(), 0xbfe8f2, { p: [1.2, 5.3, -0.9], s: [0.9, 0.8, 0.04], hang: 1, sway: 0.8, base: 5.7 });
    }
    if (o.cup) k.add(cyl(1, 1, 12), WOOD, { p: [-0.5, 0.06, 1.2], s: [0.32, 0.36, 0.32] }).add(cyl(0.9, 0.7, 10), 0xffffff, { p: [-0.42, 0.42, 1.2], s: [0.11, 0.17, 0.11] }).add(cyl(0.9, 0.7, 10), 0x7de3ff, { p: [-0.68, 0.42, 1.14], s: [0.11, 0.17, 0.11] });
    // a jar of buttons
    if (o.gold) {
      k.add(box(), WOOD, { p: [1.5, 1.95, -1.36], s: [1.2, 0.1, 0.36], r: [0, -0.62, 0] });
      for (let i = 0; i < min(14, o.gold); i++) k.add(cyl(1, 1, 10), [0xffffff, RED, 0x7de3ff, GOLD][i % 4], { p: [1.24 + (i % 4) * 0.17, 2.04 + floor(i / 4) * 0.07, -1.5 + (i % 4) * 0.12], s: [0.09, 0.05, 0.09] });
    }
    const h = o.have || {};
    if (h.coat1 || h.coat2) k.add(cyl(1, 1, 12), 0xff7a5a, { p: [2.0, 0.06, 0.3], s: [0.2, 0.36, 0.2] }).add(cyl(1, 1, 5), WOOD, { p: [2.0, 0.36, 0.3], s: [0.03, 0.4, 0.03], r: [0.2, 0, 0.3] });
    if (h.cupboard) k.add(box(), 0x2f7a8e, { p: [-2.02, 0.8, -0.72], s: [0.6, 1.5, 0.5], r: [0, 0.9, 0] }).add(orb(6, 5), GOLD, { p: [-1.72, 0.8, -0.5], s: 0.06 });
    if (h.tin) k.add(cyl(1, 1, 14), RED, { p: [1.75, 2.02, -1.12], s: [0.16, 0.2, 0.16] });
    if (h.visitors) for (let i = 0; i < 3; i++) k.add(cyl(1, 1, 10), [0x7de3ff, 0xff9ad0, GOLD][i], { p: [-0.5 + i * 0.5, 0.06, 1.55], s: [0.2, 0.26, 0.2] });
  });
  // the others, on their hooks
  if (o.swords && o.swords.length) hang(S, o.swords);
  if (o.sword) {
    // hers. It takes up all of it
    const g = new THREE.Group(),
      b = S.prop((k) => {
        k.add(poly([[-0.62, 12], [0.62, 12], [0.62, 1.4], [0.1, 0.1], [-0.62, 1.1]]), 0xe8f6ff, { p: [0, 0, -0.35], glow: 0.7 }).add(poly([[-0.1, 12], [0.1, 12], [0.1, 1.1], [0, 0.6], [-0.1, 0.9]]), 0x9fd4ff, { p: [0, 0, -0.3], glow: 0.7 }); // prettier-ignore
        k.add(poly([[-0.72, 12.1], [0.72, 12.1], [0.72, 1.35], [0.1, -0.06], [-0.72, 1.0]]), INK, { p: [0, 0, -0.42], glow: 1 });
      });
    b.removeFromParent();
    g.add(b);
    S.g.add(g);
    S.steel = g;
    g.position.y = o.sword < 1 ? 9 : 0;
  } else S.steel = null;
} // prettier-ignore
// swords, on the hooks and leaning in the corner
function hang(S, L) {
  const mats = [],
    m = { m: (c, o) => S.you().m(c, o) },
    g = new THREE.Group();
  void mats;
  L.slice(0, 9).forEach((k, i) => {
    const b = blade(m, k);
    b.scale.setScalar(0.72);
    if (i < 5) {
      b.position.set(-2.02 + i * 0.26, 2.2, -0.98 - i * 0.2);
      b.rotation.set(PI, 0.4, 0.05 * sin(i * 3));
    } else {
      b.position.set(-2.1 + (i - 5) * 0.2, 1.62, 0.35 - (i - 5) * 0.2);
      b.rotation.set(PI + 0.12, 0, 0.1 + 0.08 * (i - 5));
    }
    g.add(b);
  });
  S.g.add(g);
}
const inlook = (S, x = 0, y = 1.6, z = 9.4, ly = 1.7) => {
  const pt = S.portrait();
  S.look(x, pt ? y + 1.3 : y, z + (pt ? 4.6 : 0), x * 0.6, pt ? ly - 0.4 : ly, 0);
};
const drizzle = (S, n = 0.7) => {
  if (Math.random() < n)
    S.fx.p((Math.random() - 0.5) * 4, 7 + Math.random() * 2, -1 + Math.random() * 2, 0, -9, 0, 0x7de3ff, 0.05, 0.8, 6);
};

// ---------------------------------------------------------------- things that are standing about on it
function boot(k) {
  k.add(
    spun(
      'pl_bt',
      [
        [0.9, 0],
        [0.95, 0.1],
        [0.8, 1.7],
        [0.92, 2.2],
        [0.84, 2.24],
        [0.7, 1.7],
      ],
      16,
    ),
    0x8a4a3a,
    { p: [-0.35, 0, -0.4], s: [0.95, 1, 0.85] },
  );
  k.add(orb(14, 10), 0x8a4a3a, { p: [0.75, 0.5, -0.3], s: [1.05, 0.55, 0.7] }).add(box(), INK, {
    p: [0.3, 0.07, -0.35],
    s: [2.6, 0.16, 1.5],
  });
  for (let i = 0; i < 4; i++)
    k.add(box(), CREAM, { p: [0.34, 1.0 + i * 0.26, 0.16 - i * 0.03], s: [0.5, 0.05, 0.05], r: [0, 0.4, i % 2 ? 0.4 : -0.4] });
  k.add(box(), GOLD, { p: [-0.52, 1.15, 0.36], s: [0.42, 0.46, 0.1] }).add(box(), 0xffe45c, {
    p: [-0.52, 1.15, 0.4],
    s: [0.32, 0.36, 0.08],
    glow: 1,
  });
}
const wood = (k, x, y, z, w, h, d, c = WOOD, r) => k.add(box(), c, { p: [x, y, z], s: [w, h, d], ...(r ? { r } : {}) });
export const PROPS = {
  boot,
  // a door, with nobody on this side of it but you
  whistle(k) {
    wood(k, 0, 1.45, -0.3, 1.9, 3.0, 0.2, INK);
    wood(k, 0, 1.4, -0.2, 1.6, 2.75, 0.16, 0x2f7a8e);
    for (const [x, y] of [[-0.38, 2.05], [0.38, 2.05], [-0.38, 0.85], [0.38, 0.85]]) wood(k, x, y, -0.1, 0.56, 0.9, 0.06, 0x3b93a8);
    for (let i = 0; i < 3; i++) k.add(orb(8, 5), INK, { p: [-0.16 + i * 0.16, 1.5, -0.09], s: [0.055, 0.07, 0.03], glow: 1 });
    k.add(orb(10, 8), GOLD, { p: [0.62, 1.35, 0], s: 0.1 });
    wood(k, 0, 0.05, 0.25, 2.1, 0.12, 0.7, 0xc98a52);
  },
  // it has been sitting here
  prints(k) {
    k.add(disc(26), 0x7a3bd0, { p: [0, 0.03, 0.1], s: [1.35, 0.85, 1], r: [-PI / 2, 0, 0], glow: 0.8 }).add(disc(24), 0xb48cf0, { p: [-0.1, 0.035, 0.05], s: [1.05, 0.62, 1], r: [-PI / 2, 0, 0], glow: 0.8 });
    for (let i = 0; i < 9; i++) k.add(disc(12), 0x7a3bd0, { p: [1.3 + (i % 3) * 0.3 + i * 0.1, 0.03, -0.5 + (i % 3) * 0.45], s: [0.17, 0.12, 1], r: [-PI / 2, 0, 0], glow: 0.8 });
    // in somebody else's hand
    for (let l = 0; l < 3; l++) for (let i = 0; i < [4, 3, 4][l]; i++) k.add(cyl(1, 1, 5), INK, { p: [-0.55 + i * 0.26 + 0.05 * sin(i * 5 + l), 0.05, -0.28 + l * 0.3], s: [0.022, 0.2, 0.022], r: [PI / 2, 0, 0.5 * sin(i * 3 + l * 2)], glow: 1 });
    wood(k, 0.1, 0.16, -1.15, 3.6, 0.32, 0.5, 0xc98a52);
  },
  // it was leaning there before there was a corner
  elder(k) {
    const P = [[0.0, 0], [0.24, 0.05], [0.26, 0.3], [0.32, 1.6], [0.4, 2.5], [0.46, 2.6], [0.4, 2.7]];
    k.add(spun('pl_old', P, 14), 0x7a6a86, { p: [0.2, 0, -0.3], s: [1.1, 1, 0.85], r: [-0.06, 0, 0.16] });
    for (const y of [0.9, 1.05, 2.0]) k.add(hoop(0.14, TAU, 18), 0x9c8a6a, { p: [0.2 - y * 0.16, y, -0.3 - y * 0.06], s: [0.4, 0.33, 0.33], r: [PI / 2, 0, 0.16] });
    wood(k, 1.35, 1.6, -0.7, 0.2, 3.2, 1.6, 0x8a4a3a);
    for (let i = 0; i < 6; i++) k.add(cyl(1, 1, 4), 0xffffff, { p: [0.55 + 0.1 * i, 2.6 - 0.18 * i, -0.35], s: [0.008, 0.9 - 0.1 * i, 0.008], r: [0, 0, 1.0 + 0.1 * i] });
  },
  pl_line(k) {
    for (const x of [-1.5, 2.1]) k.add(cyl(1, 1, 7), WOOD, { p: [x, 0, -0.8], s: [0.07, 2.9, 0.07] });
    k.add(cyl(1, 1, 5), CREAM, { p: [-1.5, 2.72, -0.8], s: [0.016, 3.6, 0.016], r: [0, 0, -PI / 2] });
    for (let i = 0; i < 5; i++) k.add(box(), i % 2 ? 0xffffff : 0xe8f4ff, { p: [-0.35 + i * 0.36, 1.86, -0.8 + 0.05 * (i % 2)], s: [0.38, 1.7, 0.05], hang: 1, sway: 1.3, base: 2.7 });
    k.add(box(), 0xffffff, { p: [-1.05, 2.42, -0.78], s: [0.16, 0.42, 0.06], hang: 1, sway: 1.3, base: 2.7 }).add(orb(8, 6), 0xffffff, { p: [-0.95, 2.2, -0.76], s: [0.19, 0.1, 0.07], hang: 1, sway: 1.3, base: 2.7 }).add(box(), RED, { p: [-1.05, 2.58, -0.76], s: [0.17, 0.08, 0.07], hang: 1, sway: 1.3, base: 2.7 });
    k.add(spun('pl_bk', [[0.7, 0], [1, 0.6], [0.92, 0.62], [0.62, 0.06]], 14), 0xe8964a, { p: [1.5, 0, 0.5], s: [0.5, 0.6, 0.5] });
  },
  pl_box(k) {
    wood(k, 0.6, 0.6, -0.2, 2.0, 1.2, 1.1, 0xb5733c);
    wood(k, 0.6, 1.24, -0.2, 2.15, 0.14, 1.25, 0x8a4a3a);
    wood(k, 0.6, 1.32, -0.2, 0.9, 0.05, 0.22, INK);
    wood(k, 0.6, 0.72, 0.37, 1.1, 0.42, 0.04, CREAM);
    for (let i = 0; i < 5; i++) wood(k, 0.24 + i * 0.18, 0.72 + 0.03 * (i % 2), 0.4, 0.1, 0.16, 0.02, INK);
    for (const [x, c, r] of [[0.35, RED, 0.2], [0.62, 0x23c7c0, -0.05], [0.85, GOLD, -0.3]]) k.add(cyl(1, 1, 7), INK, { p: [x, 1.3, -0.2], s: [0.05, 0.55, 0.05], r: [0, 0, r] }).add(orb(8, 6), c, { p: [x - sin(r) * 0.6, 1.88, -0.2], s: 0.1 });
    k.add(orb(10, 7), 0xff9ad0, { p: [1.85, 0.16, 0.5], s: [0.26, 0.16, 0.2] }).add(cone(8), 0x2f7a8e, { p: [-0.8, 0, 0.3], s: [0.14, 1.5, 0.14], r: [0, 0, 0.35] });
  },
  pl_basket(k) {
    // an armchair, with a needle in the arm of it
    wood(k, 0.8, 0.45, -0.3, 1.5, 0.5, 1.2, 0xff5fa8);
    wood(k, 0.8, 1.2, -0.85, 1.5, 1.4, 0.3, 0xff8ac0, [-0.1, 0, 0]);
    for (const x of [-0.02, 1.62]) wood(k, x, 0.75, -0.3, 0.3, 0.7, 1.25, 0xff8ac0);
    k.add(orb(12, 8), 0xffc9dd, { p: [0.8, 0.78, -0.2], s: [0.6, 0.16, 0.5] }).add(cyl(1, 1, 5), 0xffffff, { p: [-0.02, 1.05, 0.1], s: [0.016, 0.42, 0.016], r: [0.3, 0, 0.2] });
    k.add(spun('pl_bk', [[0.7, 0], [1, 0.6], [0.92, 0.62], [0.62, 0.06]], 14), 0xe8964a, { p: [-0.75, 0, 0.55], s: [0.5, 0.66, 0.5] }).add(orb(8, 6), 0x7de3ff, { p: [-0.88, 0.46, 0.55], s: 0.2 }).add(orb(8, 6), RED, { p: [-0.6, 0.46, 0.45], s: 0.18 }).add(orb(8, 6), 0xc8f03c, { p: [-0.7, 0.5, 0.72], s: 0.16 });
  },
}; // prettier-ignore
export function standing(id) {
  if (!PROPS[id]) return null;
  const k = new Kit();
  PROPS[id](k);
  return k.mesh();
}

// ---------------------------------------------------------------- the stair
function steps(S, o = {}) {
  const A = PAL[o.a || 'reeds'],
    H = 0.42,
    L = 1.0;
  S.world.g.visible = false;
  S.scene.background.set(A.fog);
  S.prop((k) => {
    for (let n = -9; n < 18; n++) {
      k.add(box(), n % 2 ? A.floor : C(A.floor).lerp(C(A.line), 0.45).getHex(), {
        p: [n * L, n * H - 0.21, 0],
        s: [L * 1.02, H, 3.6],
      });
      k.add(box(), A.edge, { p: [n * L, n * H - 4.4, -0.1], s: [L * 1.02, 8, 3.3] });
      if (o.wet) {
        // eight at a time
        for (let j = 0; j < 3; j++) k.add(disc(12), 0x7a3bd0, { p: [n * L + 0.22 * sin(j * 2 + n), n * H + 0.012, -0.5 + j * 0.42 + 0.1 * sin(n * 3)], s: [0.16, 0.11, 1], r: [-PI / 2, 0, 0], glow: 0.7 }); // prettier-ignore
      }
    }
  });
  S.prop((k) => {
    k.add(disc(48), A.sun, { p: [9, 9, -40], s: 6, haze: -9 });
    stairway(k, -14, -8, -39.6, 2.6, C(A.fog).lerp(C(A.prop), 0.25).getHex(), C(A.fog).lerp(C(A.prop), 0.34).getHex(), 5);
    for (let n = 0; n < 16; n++) k.add(disc(20), C(A.fog).lerp(C(0xffffff), 0.45).getHex(), { p: [-34 + n * 4.6, -6 + sin(n * 1.7), -39.3], s: [3.6 + 1.4 * sin(n * 2.3), 2.2, 1], haze: -9 }); // prettier-ignore
  }, true);
  return (n) => [n * L, n * H];
}
const wet = (S, o) => S.add('slimy', { a: 0, ...o });

export const PICS = {
  // it is long, and dark, and there is always a sword in it
  in(S) {
    away(S);
    house(S, { sword: 1, night: 0 });
    const p = S.add('pellsoft', { x: 1.2, z: 0.5, a: -0.2 });
    S.fn = (t) => {
      // round the edge
      p.x = 1.25 * cos(0.5 * sin(t * 0.5));
      p.z = 0.5 + 0.35 * sin(t * 0.5);
      p.hop = abs(cos(t * 0.5)) > 0.35;
      p.a = 0.5 * cos(t * 0.5);
      p.up = 0.4;
      inlook(S, 0, 2.0 - 0.02 * t, 9.8, 2.1);
    };
  },
  rain(S) {
    away(S);
    house(S, { sword: 1, night: 1 });
    const p = S.add('pellsoft', { x: 1.45, z: 0.55, a: -1.0, sit: 1 });
    S.fn = (t) => {
      drizzle(S, 0.6);
      p.up = 0.3 + 0.1 * sin(t * 0.8);
      p.reach = [0.72, 0.62, 0.2];
      inlook(S, 0.5, 1.5, 8.0 - 0.05 * t, 1.5);
    };
  },
  knock(S) {
    away(S);
    house(S, { sword: 0, night: 1, chair: false });
    const p = S.add('pellsoft', { x: -1.2, z: 0.6, a: 0.2, lie: 1, shut: 1 });
    let j = 0;
    S.fn = (t, dt) => {
      for (const at of [0.7, 1.05, 1.4])
        if (S.once(at)) {
          S.play('knock');
          j = 1;
          for (const x of [-1, 1])
            S.fx.star(x * 2.3, 4.6, 0.6, 0.5, 0xffe45c, 0, 0, S.camera || { quaternion: new THREE.Quaternion() });
        }
      j = max(0, j - dt * 5);
      p.roll = -2.6 * ease((t - 2.3) / 0.7);
      p.shut = t < 1.5 || t > 2.2;
      inlook(S, -0.2 + 0.05 * j * sin(t * 90), 1.5, 8.4, 1.4);
    };
  },
  empty(S, d) {
    away(S);
    house(S, { sword: 0, night: 0, chair: !!d.chair });
    const p = S.add('pellsoft', { x: 0, z: 0.35, a: 0 });
    S.fn = (t) => {
      p.a = 0.9 * sin(t * 0.7);
      p.up = 0.35 * ease((t - 1) / 1);
      inlook(S, 0, 2.6, 11.4, 2.1);
    };
  },
  prints(S) {
    const at = steps(S, { wet: 1 }),
      q = S.q;
    S.fn = (t) => {
      const n = -1 + t * 1.15,
        k = floor(n),
        u = n - k,
        v = clamp(u / 0.7, 0, 1),
        [x, y] = at(k + ease(v));
      Object.assign(q, { x, y: y + 0.55 * sin(v * PI), z: 0.35, a: PI / 2 - 0.5, st: 'free' });
      if (S.n !== k) ((S.n = k), S.play('step'));
      const pt = S.portrait();
      S.look(x + 0.5, y + 2.4, 8.4 + (pt ? 5 : 0), x + 0.6, y + 1.3, 0);
    };
  },
  stairs(S, d) {
    const at = steps(S, { a: 'abbey' }),
      q = S.q,
      L = [...(d.who || []), 'reed', 'puppet', 'lamp', 'moth']
        .filter(
          (k, i, A) => ['reed', 'puppet', 'lamp', 'moth', 'thread', 'pen', 'onion', 'clock'].includes(k) && A.indexOf(k) === i,
        )
        .slice(0, 4),
      C0 = L.map((k, i) => {
        const [x, y] = at(1 + i * 3);
        return S.add(k, { x: x + 0.2, y, z: -1.2, a: 0.1 - i * 0.1 });
      });
    S.fn = (t) => {
      const n = -2 + t * 0.9,
        k = floor(n),
        v = clamp((n - k) / 0.7, 0, 1),
        [x, y] = at(k + ease(v));
      Object.assign(q, { x, y: y + 0.5 * sin(v * PI), z: 0.7, a: PI / 2 - 0.6, st: 'free' });
      C0.forEach((o) => (o.a = clamp(Math.atan2(x - o.x, 0.7 - o.z), -1, 1)));
      const pt = S.portrait();
      S.look(x + 2.0, y + 3.0, 12.4 + (pt ? 7 : 0), x + 2.0, y + 1.3, -0.5);
    };
  },
  // the first time. It has the scarf on
  meet(S) {
    S.world.set('abbey', 1);
    hush(S, 0xffd3c2, 0.2);
    const w = wet(S, { x: 1.7, z: 0.1, a: -PI / 2 + 0.4 });
    S.fn = (t) => {
      const u = ease((t - 0.4) / 0.6);
      Object.assign(S.q, { x: -1.7 + 0.4 * u, z: 0.4, a: PI / 2 - 0.35, st: 'free' });
      w.a = lerp(0.6, -PI / 2 + 0.5, ease((t - 1.1) / 0.5));
      S.look(0, 1.9, 7.6, 0, 1.15, 0);
      S.fit(0, 3.0, 0);
    };
  },
  post(S) {
    S.world.set('reeds', 0);
    hush(S, 0xa5f0d8, 0.1);
    const p = S.add('post', { x: 1.5, z: 0, a: -PI / 2 + 0.3 });
    void p;
    let n = -1;
    S.fn = (t) => {
      const T = 2.1,
        u = t % T,
        k = floor(t / T);
      Object.assign(S.q, { x: -1.0, z: 0.35, a: PI / 2 - 0.15, st: 'free' });
      if (u > 0.8 && u < 1.12)
        Object.assign(S.q, { st: 'atk', t: u - 0.8, c: { pre: 0.07, act: 0.08, rec: 0.17, r: 2.1, lash: 1, flip: k % 2 } });
      if (u > 0.88 && n !== k) {
        n = k;
        S.play('hit', { k: 'post' });
        S.fx.burst(1.1, 1.2, 0, 7, -PI / 2, 1.4, 5, 0xffc93d, { s: 0.07, T: 0.3 });
      }
      S.look(0.2, 1.7, 6.8, 0.25, 1.1, 0);
      S.fit(0.2, 2.6, 0);
    };
  },
  // the top of it all
  top(S) {
    S.world.set('stair', 0);
    hush(S, 0xfff1d8, 0.7, 0xff5a3c);
    const w = wet(S, { x: 1.35, z: 0, a: -PI / 2 + 0.7, offer: 1, lowly: 0.42 });
    S.fn = (t) => {
      Object.assign(S.q, { x: -1.35, z: 0.2, a: PI / 2 - 0.4, st: 'free' });
      void w;
      S.look(0.2 * sin(t * 0.2), 1.8, 6.9, 0, 1.0, 0);
      S.fit(0, 2.6, 0);
    };
  },
  topknock(S) {
    S.world.set('stair', 0);
    hush(S, 0xfff1d8, 0.7, 0xff5a3c);
    const w = wet(S, { x: 0.95, z: 0.0, a: -PI / 2 + 0.55, offer: 1, lowly: 0.2 });
    let z = 0;
    S.fn = (t) => {
      Object.assign(S.q, { x: -0.95, z: 0.1, a: PI / 2 - 0.55, st: 'free' });
      z = 0;
      for (const at of [0.8, 1.2, 1.6]) {
        const v = t - at;
        if (v > -0.16 && v < 0.12) z = 1;
        if (S.once(at)) {
          S.play('knock');
          S.fx.star(-0.55, 1.15, 0.45, 0.5, 0xffc400, 0, 0, { quaternion: S.world.sun.quaternion });
          S.you().nudge && S.you().nudge(-1.4, 0);
          S.you().kick(-1);
        }
      }
      w.pose = z ? 'guard' : null;
      w.x = 0.95 - 0.16 * z;
      S.look(-0.1, 1.55, 5.7, -0.1, 0.85, 0);
      S.fit(-0.1, 2.1, 0);
    };
  },
  // at the bottom of the water
  under(S) {
    bare(S, 0x0c4a5e);
    S.prop((k) => {
      for (let i = 0; i < 5; i++) k.add(poly([[-0.5, 0], [0.5, 0], [2.1, -16], [-1.3, -16]]), 0x14647a, { p: [-7 + i * 3.4, 11, -9 - (i % 2)], haze: -9, r: [0, 0, 0.12] });
      k.add(disc(40), 0xbdf3e6, { p: [1.5, 11, -12], s: [5, 1.6, 1], haze: -9 });
      k.add(spun('pl_sd', [[0, 0.1], [1, 0], [1, -1], [0, -1]], 30), 0x0f3f4e, { p: [0, -2.4, -2], s: [16, 1, 7] });
      for (let i = 0; i < 9; i++) k.add(cone(5), i % 2 ? 0x0f6d6d : 0x1b8f7a, { p: [-6 + i * 1.5, -2.4, -2.6 + (i % 3)], s: [0.14, 1.3 + 0.9 * abs(sin(i * 2)), 0.14], sway: 2.4 });
    }); // prettier-ignore
    const her = S.add('her', { x: 0.1, z: -0.1, y: 0.1, a: -0.4 }),
      w = S.add('slimyoung', { x: 1.75, z: 0.35, y: -0.7, a: -1.2 }),
      y = S.you(),
      b = blade({ m: (c, o) => y.m(c, o) }, 'y_drowned');
    S.g.add(b);
    y.hollow = 1;
    y.lamp(0); // it was asleep
    S.fn = (t) => {
      const f = 0.1 * sin(t * 0.9);
      her.y = -0.35 + f;
      w.y = -0.75 + f * 1.4;
      Object.assign(S.q, { x: -1.55, z: 0.45, y: -1.25 + 0.06 * sin(t * 0.8 + 1), a: 0.35, st: 'still' });
      // three, on the lid. And a bit of a wait
      let k = 0;
      for (const at of [1.0, 1.5, 2.0]) {
        if (abs(t - at) < 0.12) k = 1;
        if (S.once(at)) (S.play('knock'), y.kick(-0.8));
      }
      b.position.set(-1.35 + 0.5, 1.55 - 0.18 * k + f, 0.5);
      b.rotation.set(PI, 0, -0.5 - 0.1 * k);
      if (Math.random() < 0.16) S.fx.p(-0.2 + Math.random() * 2, 0.2 + Math.random(), 0.4, 0, 1.6, 0, 0xbdf3e6, 0.07, 1.6, -1.2);
      S.look(0, 1.0, 8.2, 0, 0.35, 0);
      S.fit(0, 2.7, 0);
    };
  },
  // home. All the way in
  clicks(S) {
    away(S);
    house(S, { sword: 0.5, night: 0 });
    const p = S.add('pellsoft', { x: 1.55, z: 0.6, a: -0.9, up: 0.5 });
    S.fn = (t) => {
      const u = ease((t - 0.5) / 1.5);
      S.steel.position.y = lerp(9, 0, u);
      if (S.once(2.0)) {
        S.play('lid', { n: 1 });
        S.play('kparry');
        S.play('gong');
        S.fx.ring(0, 0.6, 0.2, 2.6, 0.5, 0xffffff, 0.3);
      }
      p.x = lerp(0.3, 1.55, ease((t - 0.3) / 0.5));
      p.up = 0.5;
      inlook(S, 0.15, 1.7, 8.6, 1.9);
    };
  },
  outdoors(S) {
    S.world.set('stair', 0);
    hush(S, 0xfff1d8, 0.5, 0xff5a3c);
    const p = S.add('pellsoft', { x: -0.1, z: 0.9, a: -1.1, up: 0.5 }),
      w = wet(S, { x: 1.9, z: 0, a: -PI / 2 + 0.6 });
    S.you().hollow = 1;
    S.you().show = 'y_drowned';
    S.fn = (t) => {
      Object.assign(S.q, { x: -1.4, z: 0, a: 0.2, st: 'still' });
      drizzle(S, 0.25);
      p.a = lerp(-1.2, 1.1, ease((t - 2.2) / 0.6));
      w.a = -PI / 2 + 0.6 + 0.1 * sin(t);
      S.look(0.1, 1.7, 6.6, 0.1, 1.0, 0);
      S.fit(0.1, 2.7, 0);
    };
  },
  down(S) {
    const at = steps(S, { a: 'weir' }),
      p = S.add('pellsoft', { z: 0.9, a: -PI / 2 + 0.5 }),
      w = wet(S, { z: -0.1, a: -PI / 2 + 0.6 });
    away(S);
    S.fn = (t) => {
      const go = (n) => {
        const k = floor(n),
          v = clamp((n - k) / 0.6, 0, 1),
          [x, y] = at(-(k + ease(v)));
        return [x, y + 0.35 * sin(v * PI)];
      };
      const [x, y] = go(-3 + t * 0.8),
        [x2, y2] = go(-4.4 + t * 0.8);
      Object.assign(p, { x, y });
      Object.assign(w, { x: x2, y: y2 });
      p.reach = [x2 - 0.7, y2 + 0.9, 0.5];
      const pt = S.portrait();
      S.look(x + 0.8, y + 2.5, 8.2 + (pt ? 5 : 0), x + 0.8, y + 1.2, 0);
    };
  },
  boot(S) {
    S.world.set('tide', 0);
    away(S);
    S.prop(boot);
    const p = S.add('pellsoft', { x: -0.35, y: 1.72, z: -0.35, a: 0.2 });
    S.fn = (t) => {
      p.a = 0.7 * sin(t * 0.5);
      p.y = 1.66 + 0.06 * sin(t * 1.3);
      S.look(0.4, 1.9, 7.2, 0.25, 1.35, 0);
      S.fit(0.3, 2.3, 0);
    };
  },
  // and what it is like from this side of it
  knock1(S) {
    S.world.set('tide', 1);
    hush(S, 0x24506e, 0.72, 0xfff4dc);
    S.you().hollow = 1;
    S.you().show = 'y_drowned';
    const p = S.add('pellsoft', { x: 0.55, z: 0.75, a: -1.9 });
    S.fn = (t) => {
      Object.assign(S.q, { x: -0.5, z: 0, a: 0.55, st: 'still' });
      p.reach = null;
      for (const at of [0.9, 1.35, 1.8]) {
        if (abs(t - at) < 0.13) p.reach = [-0.18, 0.95, 0.42];
        if (S.once(at)) (S.play('knock'), S.you().kick(-0.7));
      }
      p.up = t > 2.2 ? 0.4 : 0;
      S.look(0.1, 1.4, 5.4, 0.05, 1.0, 0);
      S.fit(0, 1.9, 0);
    };
  },
  topopen(S) {
    PICS.top(S);
    const f = S.fn;
    S.fn = (t, dt) => {
      f(t, dt);
      Object.assign(S.q, { st: 'guard', win: 9, t: max(0, t - 0.5) });
      if (t < 0.5) S.q.st = 'free';
    };
  },
  handle(S) {
    S.world.set('stair', 0);
    hush(S, 0xfff1d8, 0.7, 0xff5a3c);
    wet(S, { x: 1.35, z: 0, a: -PI / 2 + 0.5 });
    S.you().show = 'y_drowned';
    S.fn = (t) => {
      Object.assign(S.q, { x: -1.2, z: 0.2, a: PI / 2 - 0.5, st: 'free' });
      S.look(0.1, 1.7, 6.2, 0, 1.1, 0);
      S.fit(0, 2.5, 0);
      void t;
    };
  },
  visit(S) {
    away(S);
    house(S, { sword: 0, night: 1, cup: 1, swords: ['y_drowned', ...(S.d.swords || [])] });
    const p = S.add('pellsoft', { x: 1.35, z: 0.45, a: -0.9, sit: 0.4 }),
      w = wet(S, { x: -1.1, z: 0.25, a: 0.75, empty: 1, lowly: 0.25 });
    S.fn = (t) => {
      p.up = 0.3;
      w.a = 0.75 + 0.18 * sin(t * 2.2) * ease((t - 1.5) / 0.4) * (t < 4 ? 1 : 0);
      drizzle(S, 0.12);
      inlook(S, 0, 1.7, 8.6, 1.6);
    };
  },
  window(S) {
    away(S);
    house(S, { sword: 0, night: 0, cup: 1, swords: S.d.swords, gold: 8 });
    const p = S.add('pellsoft', { x: 0.9, z: 0.3, a: PI + 0.7 });
    S.fn = (t) => {
      p.up = 0.5;
      p.a = PI + 0.7 + 0.2 * sin(t * 0.5);
      inlook(S, 0, 2.2, 9.6, 1.75);
    };
  },
  // where everything starts from, and gets back to. d: { swords, gold, have, cup, night, mode }
  camp(S, d) {
    away(S);
    house(S, { sword: 0, ...d });
    const p = S.add('pellsoft', { x: 0.25, z: 0.65, a: 0 });
    let to = [0.25, 0.65],
      next = 3;
    S.fn = (t, dt) => {
      if (d.night) drizzle(S, 0.35);
      if (t > next) {
        // it has things to do
        const L = [[0.25, 0.65], [1.0, 0.1], [-0.7, 0.75], [0.55, 1.1], [-0.1, 0.1]];
        to = L[floor(Math.random() * L.length)];
        next = t + 3 + Math.random() * 3;
      }
      const dx = to[0] - p.x,
        dz = to[1] - p.z,
        l = Math.hypot(dx, dz);
      p.hop = l > 0.08;
      if (p.hop) ((p.x += (dx / l) * dt * 0.8), (p.z += (dz / l) * dt * 0.8), (p.a = Math.atan2(dx, dz)));
      else p.a = lerp(p.a, 0.25 * sin(t * 0.6), min(1, dt * 4));
      const pt = S.portrait();
      // on a wide screen there is a list of things to do on the right of it
      S.look(pt ? 0 : 1.95, pt ? 1.6 : 2.0, pt ? 14.6 : 9.6, pt ? 0 : 1.95, pt ? -1.55 : 2.05, 0);
    }; // prettier-ignore
  },
};
SCENES.pell = (S, i, d) => {
  const id = d.pics[i] || d.pics[d.pics.length - 1];
  if (i && id === d.pics[i - 1]) return 'keep';
  S.clear();
  const y = S.you();
  y.hollow = 0;
  y.show = null;
  y.g.visible = y.w.visible = true;
  y.lamp && y.lamp(1);
  (PICS[id] || PICS.empty)(S, d);
};
void TAU;
void disc;
