// The last blow. Five reasons it was the last (hitdata.js, reason) for each of eleven swords, and every master's own way of going down.
// how: what becomes of them (hitbody.js, ENDS). bow: what you do afterwards, if you do nothing (hitsword.js, rest). f: what is in the air.
import { V, TAU } from './gfx.js';
const { sin, cos, PI, random, max, abs } = Math;
// f gets: H (hitplay.js), a: the way the blow went, x, z: where they stood, s: which way across, col: their ink
const cut2 = (H, x, z, a, col, w = 0.5, len = 8, T = 0.34) => H.pay.through(x, z, a, len, col, 1.15, w, T),
  spray = (H, x, z, a, n, col, sp = 10, o = {}) => H.fx.burst(x, 1.1, z, n, a, 0.9, sp, col, { up: 4, s: 0.12, ...o }),
  rings = (H, x, z, n, col, r = 2, gap = 70) => {
    for (let i = 0; i < n; i++)
      H.later(() => H.fx.ring(x, z, 0.3, r + i * 1.1, 0.42, i % 2 ? 0xffffff : col, 0.34 - i * 0.06), i * gap);
  };
const half = (slant, o) => ({ how: 'half', slant, ...o });
export const LAST = {
  drowned: {
    plain: half(0.5, { bow: 'flick' }),
    parry: half(1.25, { high: 1, bow: 'high', f: (H, a, x, z, s, col) => (cut2(H, x, z, a, 0x7de3ff, 0.55), spray(H, x, z, a, 14, col)) }),
    back: { how: 'knees', bow: 'turn', f: (H, a, x, z) => H.fx.slash(x, 0.8, z, a + PI, 1.7, 3.4, 1, 0x7de3ff, { w: 0.6, T: 0.3, tilt: -0.8 }) },
    edge: { how: 'fly', far: 2.3, bow: 'low', f: (H, a, x, z) => H.fx.slash(x - sin(a) * 1.6, 0.4, z - cos(a) * 1.6, a, 3.6, 2.2, 1, 0x7de3ff, { w: 1.7, T: 0.42, tilt: 0 }) },
    last: half(0.32, { far: 1.6, bow: 'high' }),
  },
  needle: {
    plain: { how: 'pin', bow: 'flick', f: (H, a, x, z, s, col) => H.fx.pierce(x, 1.05, z, a, 3.4, col, 0.34, 0.3) },
    parry: { how: 'pin', bow: 'bow', f: (H, a, x, z) => { for (let i = 0; i < 3; i++) H.later(() => H.fx.ring(x + sin(a) * i, z + cos(a) * i, 0.1, 0.8, 0.26, 0xffd9a0, 0.14, 1.1), i * 40); } },
    back: { how: 'knees', bow: 'turn', f: (H, a, x, z) => H.fx.pierce(x, 1.2, z, a, 4.4, 0xffffff, 0.18, 0.42) },
    edge: { how: 'fly', far: 2.6, spin: 0.25, high: 0.6, bow: 'high', f: (H, a, x, z) => H.fx.pierce(x, 1.05, z, a, 7, 0xffd9a0, 0.3, 0.4) },
    last: { how: 'pin', late: 0.16, bow: 'bow', f: (H, a, x, z) => rings(H, x, z, 2, 0xffd9a0, 1.4) },
  },
  penance: {
    plain: { how: 'flat', bow: 'rest', f: (H, a, x, z) => (H.pay.crack(x, z, 2.2), H.dust(x, z, 14, 6)) },
    parry: half(1.45, { bow: 'low', far: 1.3, f: (H, a, x, z) => (H.pay.crack(x, z, 3), cut2(H, x, z, a, 0xff9a5c, 0.8, 7)) }),
    back: { how: 'flat', bow: 'low', f: (H, a, x, z) => (H.pay.crack(x, z, 2.6, 0x7a1d49), rings(H, x, z, 2, 0xffc9a8, 2)) },
    edge: { how: 'fly', far: 2.9, spin: 1.6, bow: 'rest', f: (H, a, x, z) => H.dust(x, z, 18, 8) },
    last: { how: 'flat', bow: 'low', f: (H, a, x, z) => H.dust(x, z, 26, 9) },
  },
  pair: {
    plain: half(0.8, { bow: 'flick', f: (H, a, x, z) => H.later(() => cut2(H, x, z, a - 0.8, 0xffffff, 0.36, 5), 60) }),
    parry: { how: 'spin', bow: 'high', f: (H, a, x, z) => [0.9, -0.9].forEach((b, i) => H.later(() => cut2(H, x, z, a + b, i ? 0xffffff : 0xff9ad0, 0.42, 6), i * 60)) },
    back: { how: 'knees', bow: 'turn', f: (H, a, x, z) => [0.5, -0.5].forEach((b) => H.fx.pierce(x - sin(a) * 0.6, 1.15, z - cos(a) * 0.6, a + b, 2.6, 0xff9ad0, 0.26, 0.34)) },
    edge: { how: 'fly', far: 2.1, spin: 2, bow: 'flick', f: (H, a, x, z) => H.fx.slash(x, 1, z, a, 2, 5.6, 1, 0xff9ad0, { w: 0.6, T: 0.3 }) },
    last: half(0.9, { bow: 'high', far: 1.4 }),
  },
  wick: {
    plain: { how: 'burn', bow: 'flick' },
    parry: { how: 'burn', bow: 'high', f: (H, a, x, z) => H.fx.star(x, 1.3, z, 1.5, 0xffd23d, 0, 0, H.cam) },
    back: { how: 'knees', bow: 'turn', f: (H, a, x, z) => H.embers(x, z, 16) },
    edge: { how: 'fly', far: 2.2, spin: 1.2, bow: 'low', f: (H, a, x, z) => H.trail(x, z, a, 0xffd23d, 0xff7a3c) },
    last: { how: 'burn', bow: 'rest', f: (H, a, x, z) => H.embers(x, z, 24) },
  },
  stub: {
    plain: { how: 'fall', bow: 'rest', f: (H, a, x, z, s, col) => spray(H, x, z, a, 10, col, 8) },
    parry: { how: 'fly', far: 0.8, spin: 0.8, bow: 'high', f: (H, a, x, z) => H.fx.star(x, 1.2, z, 1.6, 0xe8ffd0, a, 0.6, H.cam) },
    back: { how: 'knees', bow: 'rest', f: (H, a, x, z) => H.dust(x, z, 8, 4) },
    edge: { how: 'fly', far: 2.3, spin: 1.3, bow: 'low', f: (H, a, x, z) => H.dust(x, z, 12, 6) },
    last: half(1.3, { bow: 'rest', f: (H, a, x, z) => H.pay.crack(x, z, 2.4) }),
  },
  oar: {
    plain: { how: 'fly', far: 1.3, spin: 1, bow: 'rest', f: (H, a, x, z) => H.wet(x, z, a, 12) },
    parry: { how: 'fly', far: 0.35, high: 1.5, spin: 1.8, bow: 'high', f: (H, a, x, z) => rings(H, x, z, 3, 0x37e0c0, 1.6) },
    back: { how: 'flat', bow: 'rest', f: (H, a, x, z) => H.wet(x, z, a, 14) },
    edge: { how: 'fly', far: 3.2, spin: 1.4, bow: 'high', f: (H, a, x, z) => H.trail(x, z, a, 0x37e0c0, 0xffffff) },
    last: { how: 'fly', far: 2.4, high: 0.7, spin: 2.2, bow: 'rest' },
  },
  clapper: {
    plain: { how: 'flat', bow: 'flick', f: (H, a, x, z) => rings(H, x, z, 2, 0xffb347, 1.6) },
    parry: { how: 'spin', bow: 'low', f: (H, a, x, z) => rings(H, x, z, 3, 0xffe0a0, 1.4) },
    back: { how: 'fly', far: 1.0, spin: 1, bow: 'turn', f: (H, a, x, z) => H.dust(x, z, 10, 5) },
    edge: { how: 'fly', far: 3, spin: 1.8, bow: 'rest', f: (H, a, x, z) => H.trail(x, z, a, 0xffb347, 0xfff4dc) },
    last: { how: 'flat', bow: 'low' },
  },
  reply: {
    plain: { how: 'pin', late: 0.12, bow: 'bow' },
    parry: half(0.15, { late: 0.2, bow: 'bow', f: (H, a, x, z) => H.fx.star(x, 1.3, z, 0.8, 0xffe07a, 0.2, 1.3, H.cam) }),
    back: { how: 'knees', late: 0.14, bow: 'turn', f: (H, a, x, z) => H.dots(x, z, 0xffe07a) },
    edge: { how: 'spin', far: -2.6, bow: 'bow', f: (H, a, x, z) => H.fx.pierce(x, 1.1, z, a, 5, 0xcdb0ff, 0.14, 0.4) },
    last: half(0.6, { late: 0.24, bow: 'bow' }),
  },
  question: {
    plain: { how: 'spin', far: 1, bow: 'flick', f: (H, a, x, z) => H.curl(x, z, 0xff8a5a) },
    parry: { how: 'spin', far: 1.5, bow: 'high', f: (H, a, x, z) => (H.curl(x, z, 0xffe45c), H.dust(x, z, 8, 4)) },
    back: { how: 'fly', far: -0.9, spin: -1, bow: 'turn', f: (H, a, x, z) => H.fx.pierce(x, 1, z, a + PI, 3, 0xffe45c, 0.3, 0.3) },
    edge: { how: 'fly', far: 2.4, spin: 2.2, bow: 'high', f: (H, a, x, z) => (H.curl(x, z, 0xff8a5a), H.trail(x, z, a, 0xff8a5a, 0xffe45c)) },
    last: { how: 'spin', far: 0.6, bow: 'rest' },
  },
  after: {
    plain: half(0.4, { late: 0.18, bow: 'home', f: (H, a, x, z) => H.later(() => cut2(H, x, z, a + PI / 2, 0x8dffd0, 0.3, 6), 180) }),
    parry: half(0.9, { late: 0.3, bow: 'home', f: (H, a, x, z) => H.later(() => [0.6, -0.6].forEach((b) => cut2(H, x, z, a + b, 0x8dffd0, 0.3, 7)), 300) }),
    back: { how: 'knees', late: 0.26, bow: 'home', f: (H, a, x, z) => H.later(() => cut2(H, x, z, a, 0xffffff, 0.24, 5), 260) },
    edge: { how: 'fly', far: 2.2, late: 0.2, spin: 0.6, bow: 'home', f: (H, a, x, z) => H.later(() => H.trail(x, z, a, 0x8dffd0, 0xffffff), 200) },
    last: half(0.55, { late: 0.34, far: 1.2, bow: 'home' }),
  },
}; // prettier-ignore
export const lastOf = (bl, why) => (LAST[bl] || LAST.drowned)[why];

// ================================================================ how each of the ones with names goes down
// Called every frame while they are on their knees. u: seconds. o: what to add to how they stand (hitbody.js). R: their React. s: a side.
// They are still there afterwards, to be eaten or not, so nobody here goes to pieces altogether
const ease = (u) => ((u = u < 0 ? 0 : u > 1 ? 1 : u), u * u * (3 - 2 * u)),
  drop = (u, at, w = 0.2) => ease((u - at) / w), // from nothing to all of it, at a certain moment
  ring = (u, at, f, k = 4) => (u < at ? 0 : Math.exp(-(u - at) * k) * sin((u - at) * f)); // and what goes on afterwards
export const DOWN = {
  // she stands on one leg for as long as she can
  reed(R, u, o, s) {
    o.x = s * (0.26 * drop(u, 0.05) - 0.5 * drop(u, 0.55, 0.3) + 0.55 * drop(u, 1.05, 0.25)) + 0.05 * sin(u * 9) * (1 - drop(u, 1, 0.2));
    o.z = 0.5 * drop(u, 1.05, 0.3);
    o.sq = 0.1 * drop(u, 0, 0.1) - 0.34 * drop(u, 1.05, 0.25) + 0.1 * ring(u, 1.3, 18);
    o.tw = 0.5 * drop(u, 0.55, 0.4);
  },
  // he lets it go, and then there is less of him
  toad(R, u, o) {
    o.sq = 0.24 * drop(u, 0, 0.5) + (u < 1 ? 0.03 * sin(u * 40) : 0) - 0.62 * drop(u, 1.0, 0.1) + 0.12 * ring(u, 1.1, 16);
    o.z = -0.16 * drop(u, 0, 0.4) + 0.3 * drop(u, 1, 0.15);
    o.tw = 0.1 * sin(u * 30) * (u > 0.6 && u < 1 ? 1 : 0);
  },
  // rung three times, and a crack each time
  abbot(R, u, o, s) {
    o.x = s * (0.3 * ring(u, 0, 20, 3) + 0.3 * ring(u, 0.3, 20, 3) + 0.36 * ring(u, 0.62, 18, 2.4)) + s * 0.3 * drop(u, 0.75, 0.4);
    o.sq = -0.1 * drop(u, 0) - 0.08 * drop(u, 0.3) - 0.16 * drop(u, 0.62);
    o.z = 0.24 * drop(u, 0.8, 0.4);
  },
  // half of her leaves
  thread(R, u, o, s) {
    const t = u < 0.72 ? 1 : 0;
    o.x = s * (-0.4 * drop(u, 0, 0.5) * t + 0.4 * (1 - t) * Math.exp(-(u - 0.72) * 3)) + 0.02 * t * sin(u * 90);
    o.z = 0.34 * drop(u, 0.8, 0.3);
    o.tw = -s * 0.8 * drop(u, 0, 0.6) * t + 2.2 * (1 - t) * (1 - Math.exp(-(u - 0.72) * 2.4));
    o.sq = 0.12 * t * drop(u, 0, 0.5) - 0.26 * (1 - t);
  },
  // round on her rim with the lid
  cook(R, u, o, s) {
    const w = 0.44 * Math.exp(-u * 1.0) + 0.04,
      a = u * (9 + 6 * u);
    o.x = w * cos(a) * s;
    o.z = w * sin(a) + 0.1 * drop(u, 1.6, 0.3);
    o.sq = -0.12 * drop(u, 0) - 0.12 * drop(u, 1.6, 0.3);
  },
  // a string, and what it was holding up. Five times
  puppet(R, u, o) {
    const n = [0.09, 0.24, 0.39, 0.54, 0.69];
    o.x = 0.3 * drop(u, n[0], 0.06) - 0.42 * drop(u, n[1], 0.06) + 0.2 * drop(u, n[2], 0.06);
    o.tw = 0.5 * drop(u, n[1], 0.06) - 0.9 * drop(u, n[3], 0.06);
    o.z = 0.2 * drop(u, n[2], 0.06) + 0.66 * drop(u, n[4], 0.1) - 0.1 * ring(u, 0.8, 22);
    o.sq = -0.08 * drop(u, n[3], 0.06) - 0.34 * drop(u, n[4], 0.1);
    o.y = 0.16 * abs(sin(u * 20)) * (u < 0.7 ? 1 : 0);
  },
  // down like something being put away
  lamp(R, u, o, s) {
    const f = 1 - drop(u, 1.0, 0.3);
    o.x = 0.4 * sin(u * 5.5) * f * s;
    o.tw = 0.8 * sin(u * 3.2) * f;
    o.y = 0.7 * (1 - drop(u, 0.1, 1.0)) * (u < 1.1 ? 1 : 0);
    o.sq = 0.1 * f - 0.2 * drop(u, 1.05, 0.15) + 0.08 * ring(u, 1.2, 20);
    o.z = 0.24 * drop(u, 1.05, 0.3);
  },
  // a curtsey, and it is all still going on
  moth(R, u, o, s) {
    o.tw = 6.283 * drop(u, 0.05, 0.7) * s;
    o.y = 0.5 * sin(Math.min(1, u / 0.75) * PI);
    o.z = 0.62 * drop(u, 0.85, 0.35) - 0.2 * drop(u, 1.9, 0.4);
    o.sq = 0.1 * drop(u, 0, 0.2) - 0.24 * drop(u, 0.85, 0.35);
  },
  // it looks at the hole, and then at you
  first(R, u, o, s) {
    o.sq = -0.08 * drop(u, 0) + 0.24 * drop(u, 0.4, 0.4) - 0.5 * drop(u, 1.5, 0.25) + 0.1 * ring(u, 1.7, 15);
    o.z = 0.4 * drop(u, 0) - 0.62 * drop(u, 0.4, 0.4) + 0.5 * drop(u, 1.5, 0.25);
    o.x = s * 0.1 * sin(u * 26) * (u > 0.7 && u < 1.5 ? 1 : 0);
  },
  pell(R, u, o, s) {
    o.tw = 14 * u * Math.max(0, 1 - u / 0.9) * s;
    o.x = 0.4 * Math.max(0, 1 - u / 1.1) * cos(u * 22);
    o.z = 0.4 * Math.max(0, 1 - u / 1.1) * sin(u * 22) + 0.2 * drop(u, 1, 0.2);
    o.sq = -0.2 * drop(u, 1.0, 0.12) + 0.1 * ring(u, 1.1, 24);
  },
  // the front half stops before the back half does
  horse(R, u, o, s) {
    o.z = 0.55 * drop(u, 0, 0.16) - 0.3 * drop(u, 0.4, 0.5) + 0.12 * ring(u, 0.16, 22);
    o.sq = -0.12 * drop(u, 0.05) - 0.18 * drop(u, 0.5, 0.2);
    o.x = s * 0.34 * drop(u, 0.55, 0.3);
    o.y = 0.3 * sin(Math.min(1, u / 0.2) * PI);
  },
  // all that paper weighed something
  pen(R, u, o, s) {
    o.y = 0.5 * drop(u, 0, 0.3) - 0.5 * drop(u, 1.9, 0.2);
    o.x = 0.2 * sin(u * 4) * (1 - drop(u, 1.9, 0.2)) * s;
    o.sq = 0.16 * drop(u, 0, 0.3) - 0.4 * drop(u, 1.9, 0.15);
    o.tw = 0.5 * sin(u * 2.6);
  },
  // one storey at a time
  house(R, u, o, s) {
    [0, 0.45, 0.9].forEach((t, i) => {
      o.sq -= 0.09 * drop(u, t, 0.1);
      o.x += s * (i % 2 ? -0.16 : 0.13) * drop(u, t, 0.1) + 0.05 * ring(u, t, 30, 6);
    });
    o.z = 0.12 * drop(u, 1.3, 0.4);
  },
  rest(R, u, o) {
    o.sq = 0.22 * drop(u, 0, 0.2) - 0.7 * drop(u, 0.28, 0.5) + 0.12 * ring(u, 0.8, 9, 1.6);
    o.z = 0.1 * ring(u, 0.3, 7, 1.4);
    o.x = 0.1 * ring(u, 0.4, 6, 1.4);
  },
  // somebody has leaned on him before he was dry
  clay(R, u, o, s) {
    o.x = s * 0.42 * drop(u, 0, 0.7);
    o.sq = -0.34 * drop(u, 0.1, 1.1) + 0.03 * sin(u * 8) * (1 - drop(u, 1, 0.3));
    o.tw = -s * 0.9 * drop(u, 0.1, 1.2);
  },
  // tick, tick
  clock(R, u, o, s) {
    const k = Math.floor(u * 8.3) / 8.3,
      n = 1 - drop(u, 1.5, 0.2);
    o.x = s * 0.3 * (Math.floor(u * 8.3) % 2 ? 1 : -1) * n * Math.exp(-k * 0.6) * drop(u, 0, 0.1);
    o.z = 0.42 * drop(u, 1.5, 0.16) - 0.1 * ring(u, 1.6, 20);
    o.sq = -0.2 * drop(u, 1.5, 0.16);
  },
  grower(R, u, o, s) {
    o.sq = -0.2 * drop(u, 0, 0.3) + 0.3 * drop(u, 0.4, 0.5) - 0.34 * drop(u, 1.4, 0.4);
    o.x = s * 0.14 * sin(u * 5) * (1 - drop(u, 1.4, 0.4));
    o.z = 0.36 * drop(u, 1.4, 0.4);
  },
  // smaller, and smaller
  onion(R, u, o, s) {
    [0.05, 0.17, 0.29].forEach((t) => ((o.tw += s * 1.6 * drop(u, t, 0.12)), (o.sq -= 0.09 * drop(u, t, 0.08))));
    o.z = 0.3 * drop(u, 0.7, 0.4);
    o.x = 0.05 * sin(u * 19) * (u > 0.7 ? 1 : 0);
  },
  // a leg, a leg, a leg
  joiner(R, u, o, s) {
    o.x = s * (0.3 * drop(u, 0.1, 0.08) - 0.5 * drop(u, 0.5, 0.08) + 0.24 * drop(u, 0.9, 0.1)) + 0.05 * ring(u, 0.95, 26);
    o.z = 0.34 * drop(u, 0.9, 0.14);
    o.sq = -0.1 * drop(u, 0.1, 0.08) - 0.1 * drop(u, 0.5, 0.08) - 0.16 * drop(u, 0.9, 0.1);
  },
  nobody(R, u, o) {
    o.sq = -0.6 * drop(u, 0.2, 0.9);
    o.x = 0.2 * sin(u * 3) * (1 - drop(u, 1, 0.4));
    o.y = 0.3 * (1 - drop(u, 0.2, 1));
  },
}; // prettier-ignore
// which bits of them go at that moment, and when: [seconds, how many]
export const FALLS = {
  reed: [[0.05, 1], [0.55, 1], [1.05, 2]], toad: [[1.0, 3]], abbot: [[0, 2], [0.3, 2], [0.62, 3]], thread: [[0.72, 2]], cook: [[0.2, 1], [0.9, 1]],
  puppet: [[0.39, 1], [0.69, 2]], lamp: [[0.3, 1], [1.05, 2]], moth: [[0.2, 1], [0.85, 2]], first: [[0.02, 1]], pell: [[0.9, 1]], horse: [[0.06, 2], [0.5, 1]],
  pen: [[0.3, 1], [1.9, 1]], house: [[0, 2], [0.45, 2], [0.9, 2]], rest: [[0.28, 2]], clay: [[0.4, 1], [0.9, 1]], clock: [[0.5, 1], [1.5, 2]],
  grower: [[0.4, 1], [1.4, 1]], onion: [[0.05, 1], [0.17, 1], [0.29, 1]], joiner: [[0.1, 1], [0.5, 1], [0.9, 1]], nobody: [[0.3, 2]],
}; // prettier-ignore
void V;
void TAU;
void max;
void random;
