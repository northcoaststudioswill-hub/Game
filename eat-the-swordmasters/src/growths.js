// What each fusion looks like on you. A few hard shapes each, printed like everything else, big enough to read from the fight camera.
import * as THREE from 'three';
import { part, ball, lathe, bladeGeo, TAU, damp } from './gfx.js';
import { WORN } from './widegrow.js';
const { sin, cos, PI } = Math,
  cone = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n),
  tor = (r, w, arc = TAU) => new THREE.TorusGeometry(r, w, 7, 24, arc),
  cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
  N = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) - 0.5 : 0));
// o.turn: spins. o.sway: leans about like weed. o.beat: swells
const G = {
  note: (a) => N(3, (i) => a(tor(0.3 + i * 0.17, 0.035), 0x7de3ff, [0, 1.0 + i * 0.2, -0.75 - i * 0.1], [PI / 2 - 0.5, 0, 0], { turn: 1.5 - i * 0.4, glow: 0.7 })), // prettier-ignore
  word: (a) => N(5, (i, k) => a(cone(0.11, 0.62 - Math.abs(k) * 0.35, 4), 0xffd21f, [k * 0.9, 0.86 - Math.abs(k) * 0.45, -0.2], [0, 0, -k * 1.2])), // prettier-ignore
  foregone: (a) => {
    a(ball(0.2, 14, 10), 0xffffff, [0, 0.6, 0.1], [-0.9, 0, 0], { s: [1.1, 1.5, 0.8], glow: 0.9 });
    a(ball(0.09, 10, 8), 0x1c0a26, [0, 0.72, 0.2], [0, 0, 0], { glow: 1 });
  },
  red: (a) => {
    a(cone(0.2, 1.0, 8), 0xff2f4e, [0, -0.42, 0.66], [PI + 0.5, 0, 0], { s: [1, 1, 0.35], sway: 0.25 });
    N(5, (i, k) => a(cone(0.12, 0.6 - Math.abs(k) * 0.4, 4), 0xff2f4e, [0, 0.7 + k * 0.62, -0.42 + k * 0.62 - 0.1], [-0.75, 0, 0], { s: [0.5, 1, 1.2] })); // prettier-ignore
  },
  reef: (a) =>
    [
      [-0.34, 0.42, -0.3, 0.5, 0.75],
      [0.36, 0.4, -0.35, -0.55, 0.85],
      [0.02, 0.75, -0.62, 0.05, 0.95],
      [-0.42, 0.1, -0.5, 1.0, 0.55],
      [0.46, 0.08, -0.45, -1.05, 0.55],
    ].forEach(([x, y, z, r, h]) => {
      // prettier-ignore
      a(cyl(0.06, 0.12, h, 6), 0xff8a6b, [x, y + 0.15, z], [-0.5, 0, r]);
      a(ball(0.13, 8, 6), 0xffd6b0, [x - sin(r) * h * 0.55, y + 0.15 + cos(r) * h * 0.45, z - h * 0.24], [0, 0, 0]);
    }),
  grove: (a) => N(6, (i, k) => a(bladeGeo(1.15 - Math.abs(k) * 0.5, 0.15, 0.2), i % 2 ? 0x2f9a5f : 0x7fd06a, [k * 0.75, 0.42, -0.35], [-0.75, 0, -k * 1.1], { sway: 0.28, two: 1 })), // prettier-ignore
  breath: (a) => N(6, (i) => a(ball(0.13 + (i % 3) * 0.05, 12, 8), 0xc4ecff, [sin(i * 1.05 + 2.1) * 0.66, 0.1 + (i % 2) * 0.45, cos(i * 1.05 + 2.1) * 0.6 - 0.25], [0, 0, 0], { beat: 1, glow: 0.5 })), // prettier-ignore
  black: (a) => {
    a(cone(0.4, 1.7, 7), 0x1c0a36, [0, 0.82, -0.62], [-0.75, 0, 0], { s: [0.3, 1, 1.15] });
    N(6, (i, k) => a(ball(0.15, 8, 6), 0x1c0a36, [sin(k * 4.6) * 0.56, -0.12 - (i % 2) * 0.1, -0.12 - cos(k * 4.6) * 0.5], [0, 0, 0], { s: [0.8, 1.7, 0.8] })); // prettier-ignore
  },
  nowhere: (a) => [-1, 1].forEach((s) => a(tor(0.3, 0.075, PI * 1.25), 0xc9a0ff, [0.42 * s, 0.62, -0.3], [0, 0.3 * s, s > 0 ? -1.2 : 0.55], { glow: 0.5 })), // prettier-ignore
  skins: (a) => N(4, (i) => a(cone(0.5 - i * 0.07, 0.42, 9), i % 2 ? 0xcbb0ff : 0x9a5bff, [0, 0.42 + i * 0.2, -0.34 - i * 0.25], [-0.95, 0, 0])), // prettier-ignore
  chorus: (a) => N(4, (i, k) => a(cyl(0.12, 0.08, 0.95 - Math.abs(k) * 0.45, 9), 0xff9ad0, [k * 0.75, 0.72, -0.5], [-0.45, 0, -k * 0.7], { beat: 1 })), // prettier-ignore
  reply: (a) => N(4, (i) => a(tor(0.31 - i * 0.065, 0.1 - i * 0.015), i % 2 ? 0xfff4dc : 0x4fcfb8, [0.52 + i * 0.12, 0.34 + i * 0.06, -0.25], [0, PI / 2 - 0.3, 0])), // prettier-ignore
  habit: (a) => N(3, (i, k) => a(tor(0.42 - i * 0.05, 0.055, PI), 0x7de3ff, [0, 0.42 + i * 0.22, -0.22 - i * 0.24], [-0.5, 0, 0], { glow: 0.5, s: [1.25, 1.1, 1] })), // prettier-ignore
  broad: (a) => N(3, (i, k) => a(lathe([[0.2, 0], [0.24, 0.06], [0.14, 0.42], [0.09, 0.42], [0.07, 0.1]], 10), 0xffc93d, [k * 0.95, 0.42 - Math.abs(k) * 0.1, 0.02], [0.6, 0, -k * 0.9])), // prettier-ignore
  shoal: (a) => N(7, (i) => a(cone(0.11, 0.36, 4), i % 2 ? 0x7de3ff : 0xffffff, [sin(i * 0.9) * 0.74, -0.24, cos(i * 0.9) * 0.74], [PI / 2, 0, -i * 0.9 - PI / 2], { orbit: 0.9, glow: 0.4 })), // prettier-ignore
  table: (a) => N(5, (i, k) => a(bladeGeo(0.72, 0.09, 0), 0xf4f8ff, [k * 0.95, 0.24, -0.36 + Math.abs(k) * 0.2], [-0.7, 0, -k * 1.7])), // prettier-ignore
  fever: (a) => N(6, (i, k) => a(cone(0.17, 1.0 - Math.abs(k) * 0.6, 5), i % 2 ? 0xffc93d : 0xff4a2f, [k * 0.6, 0.98 - Math.abs(k) * 0.5, -0.45 - (i % 2) * 0.2], [-0.5, 0, -k * 1.3], { beat: 1, glow: 0.8 })), // prettier-ignore
  fourth: (a) => N(4, (i) => a(ball(0.17, 12, 9), 0xff3f6b, [(i % 2 ? 1 : -1) * 0.3, 0.42 + (i > 1) * 0.32, -0.5 - (i > 1) * 0.32], [0, 0, 0], { beat: 1, off: i, s: [1, 1.15, 1] })), // prettier-ignore
  bone: (a) => N(4, (i) => a(tor(0.6 - i * 0.09, 0.05, PI * 1.1), 0xf3e6d2, [0, 0.06 + i * 0.22, -0.12 - i * 0.24], [-0.5, 0, -0.15])), // prettier-ignore
  litter: (a) => N(4, (i, k) => small(a, k * 0.95, 0.86 - Math.abs(k) * 0.6, -0.55, 0xff9ad0, 0.2, i)),
  fed: (a) => {
    a(lathe([[0, 0], [0.3, 0.03], [0.44, 0.24], [0.36, 0.34], [0.3, 0.24], [0, 0.2]], 16), 0xffb596, [0, 0.66, -0.55], [-0.35, 0, 0]); // prettier-ignore
    N(3, (i, k) => small(a, k * 0.42, 1.03, -0.62 + (i % 2) * 0.16, 0xffd9c4, 0.16, i));
  },
  off: (a) => {
    a(lathe([[0, 0], [0.24, 0.02], [0.34, 0.22], [0.28, 0.22], [0.2, 0.08], [0, 0.06]], 14), 0xffd23d, [0, 0.62, -0.42], [-0.4, 0, 0]); // prettier-ignore
    small(a, 0, 0.92, -0.48, 0xff9ad0, 0.2, 0);
  },
  eldest: (a) => {
    [-1, 1].forEach((s) => a(cone(0.13, 0.95, 7), 0xb07bff, [0.42 * s, 0.55, -0.35], [-0.35, 0, -0.75 * s]));
    a(ball(0.13, 10, 8), 0xe9ff4d, [0, 0.62, 0.02], [0, 0, 0], { glow: 1 });
  },
  pool: (a) => N(4, (i) => a(tor(0.5 - i * 0.12, 0.06), i % 2 ? 0x9fe0ff : 0x2f8fd0, [0, 0.62 + i * 0.13, -0.45 - i * 0.06], [PI / 2 - 0.45, 0, 0], { turn: 1 + i * 0.7 })), // prettier-ignore
  crack: (a) => N(6, (i) => a(new THREE.BoxGeometry(0.42, 0.14, 0.4), i % 2 ? 0xffe6c2 : 0xd99a62, [(i % 2 ? 1 : -1) * (0.3 + (i >> 1) * 0.09), 0.78 - (i >> 1) * 0.3, -0.62 + (i >> 1) * 0.12], [-0.6, 0, (i % 2 ? -1 : 1) * (0.5 + (i >> 1) * 0.35)])), // prettier-ignore
  whole: (a) => {
    // another mouth, further back
    a(ball(0.42, 16, 10), 0x3a0d2e, [0, 0.72, -0.55], [-0.5, 0, 0], { s: [1.1, 0.6, 1] });
    N(9, (i) => a(cone(0.09, 0.4, 4), 0xffffff, [sin(i * 0.7) * 0.42, 0.95 + cos(i * 0.7) * 0.1, -0.62 + cos(i * 0.7) * 0.36], [cos(i * 0.7) * -0.5 - 0.4, 0, sin(i * 0.7) * 0.6])); // prettier-ignore
  },
  big: (a) => N(3, (i, k) => a(ball(0.13, 8, 6), 0xff5fa8, [k * 0.75, 0.5 - Math.abs(k) * 0.3, -0.52], [0, 0, 0], { s: [1.2, 0.5, 1.2] })), // prettier-ignore
};
Object.assign(G, WORN);
function small(a, x, y, z, c, r, i) {
  a(ball(r, 12, 8), c, [x, y, z], [0, 0, 0], { beat: 0.6, off: i });
  [-1, 1].forEach((s) =>
    a(ball(r * 0.24, 6, 5), 0x1c0a26, [x + s * r * 0.42, y + r * 0.2, z + r * 0.86], [0, 0, 0], { glow: 1, plain: 1 }),
  );
}
// puts it on. pop: grow it in, instead of having had it all along
export function wear(sq, id, pop) {
  sq.grew = sq.grew || {};
  if (sq.grew[id] || !G[id]) return;
  const L = (sq.grew[id] = []);
  G[id]((geo, col, p, r = [0, 0, 0], o = {}) => {
    const m = sq.m(col, { gloss: 0.94, glow: o.glow || 0, ...(o.two ? { side: THREE.DoubleSide } : {}) }),
      q = part(geo, m, { p, r, s: o.s || [1, 1, 1], sh: false, ...(o.plain ? { out: false } : {}) });
    // sits on the head but keeps the head's lean
    sq.head.add(q);
    q.userData.g = { o, p, r: r.slice(), s: (o.s || [1, 1, 1]).slice(), t: pop ? -L.length * 0.05 : 1 };
    L.push(q);
  });
}
export function dressed(sq, dt, t, size = 1) {
  if (sq.grew)
    for (const id in sq.grew)
      for (const q of sq.grew[id]) {
        const g = q.userData.g,
          o = g.o;
        g.t = Math.min(1, g.t + dt * 2.4);
        const u = Math.max(0.001, g.t),
          k = u < 1 ? u * (1 + 1.6 * (1 - u) * u * 2) : 1,
          b = o.beat ? 1 + 0.09 * sin(t * 5 + (o.off || 0) * 1.7) : 1;
        q.scale.set(g.s[0] * k * b, g.s[1] * k * b, g.s[2] * k * b);
        if (o.turn) q.rotation.z = g.r[2] + t * o.turn;
        if (o.sway) q.rotation.z = g.r[2] + sin(t * 1.9 + g.p[0] * 4) * o.sway;
        if (o.orbit) {
          const a = t * o.orbit,
            [x, y, z] = g.p;
          q.position.set(x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a));
          q.rotation.z = g.r[2] - a;
        }
      }
  // Too Big: the whole of you
  if (size !== 1 || sq.sz) {
    sq.sz = damp(sq.sz || 1, size, 3, dt);
    sq.S = sq.sz;
    sq.head.scale.setScalar(sq.sz);
  }
}
