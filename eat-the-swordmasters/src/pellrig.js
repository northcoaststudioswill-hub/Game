// What you look like when you are Pell: a scabbard on one foot, somebody soft in the top of it, two ends of strap, and whatever has been
// caught, sticking out. Stands in for a Squid wherever main.js wants you, so it answers to the same names. And the wet one, from outside.
import * as THREE from 'three';
import { V, part, clamp, lerp, damp, TAU, lathe, ball, bladeGeo, merge } from './gfx.js';
import { Rig, RIGS, INKCOL, Squid, tipLag, follow } from './rigs.js';
import { unbatch } from './batch.js';
import { WIDE } from './wideblades.js';
import { DRAWS } from './pelldata.js';
const { sin, cos, PI, max, min, hypot } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u)),
  out3 = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
const LIME = 0xc8f03c,
  GOLD = 0xffc93d,
  RED = 0xff3b2f,
  DARK = 0x1c0a26,
  CREAM = 0xfff1d8;
const H = 1.72, // to the collar
  BEND = 0.055, // how much of a curve there is in it
  back = (y) => -BEND * y * y;
// a shape that stands on the floor, bent the way the scabbard is
function bent(g, y0 = 0) {
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) + back(P.getY(i) + y0));
  g.computeVertexNormals();
  return g;
}
const wide = (y) => lerp(0.27, 0.4, Math.pow(clamp(y / H, 0, 1), 0.8)); // how far it is from the middle, at a height
const SX = 1.16,
  SZ = 0.9;
// where something sewn on at a height and an angle goes, and which way it faces
const on = (y, a, d = 0) => [sin(a) * (wide(y) * SX + d), y, cos(a) * (wide(y) * SZ + d) + back(y)];

// ---------------------------------------------------------------- the blades. m: a rig's way of making a colour. All of them stand on the hilt, point up
const hilt = (m, g, guard = GOLD, grip = 0x2a1330, L = 0.42) => {
  g.add(part(new THREE.CylinderGeometry(0.055, 0.06, L, 7), m(grip), { p: [0, -L / 2, 0] }));
  g.add(part(new THREE.CylinderGeometry(0.15, 0.15, 0.045, 12), m(guard), {}));
  g.add(part(ball(0.075, 8, 6), m(guard), { p: [0, -L, 0] }));
  return g;
};
const steel = (m, c = 0xf6fbff) => m(c, { shade: 0x9fb4e8, glow: 0.5 });
const plain = (L, w, k, hook, c) => (m, col) => {
  const g = hilt(m, new THREE.Group(), col);
  g.add(part(bladeGeo(L, w, k, hook), steel(m, c)));
  return g;
};
const MADE = {
  rush: plain(1.5, 0.17, 0.16, 0),
  stilt: (m, col) => {
    const g = new THREE.Group();
    g.add(part(new THREE.CylinderGeometry(0.045, 0.05, 1.9, 7), m(0xb5733c), { p: [0, 0.55, 0] }), part(new THREE.ConeGeometry(0.15, 0.62, 4), steel(m), { p: [0, 1.75, 0] }), part(new THREE.TorusGeometry(0.1, 0.04, 6, 12), m(col), { p: [0, 1.4, 0], r: [PI / 2, 0, 0] })); // prettier-ignore
    return g;
  },
  heavy: (m, col) => {
    const g = hilt(m, new THREE.Group(), col);
    g.add(part(new THREE.BoxGeometry(0.1, 1.1, 0.62), steel(m, 0xffe3da), { p: [0, 0.72, 0.12] }), part(ball(0.16, 8, 6), m(col), { p: [0, 1.2, 0.36], s: [0.5, 1, 1] }));
    return g;
  },
  ribbon: (m, col) => {
    const g = hilt(m, new THREE.Group(), GOLD);
    for (let i = 0; i < 5; i++) g.add(part(bladeGeo(0.44, 0.15 - i * 0.014, 0, 0), i % 2 ? steel(m) : m(col, { glow: 0.3 }), { p: [0, i * 0.33, 0.12 * sin(i * 1.7)], r: [0.42 * cos(i * 1.7), 0, 0], sh: false })); // prettier-ignore
    return g;
  },
  light: (m, col) => {
    const g = hilt(m, new THREE.Group(), col, 0x2a1330, 0.3);
    g.add(part(ball(0.3, 14, 10), m(0xeafffb, { glow: 1, rim: col }), { p: [0, 0.62, 0], sh: false }), part(new THREE.TorusGeometry(0.36, 0.045, 6, 18), m(col), { p: [0, 0.62, 0] }), part(new THREE.CylinderGeometry(0.04, 0.05, 0.4, 6), m(col), { p: [0, 0.2, 0] })); // prettier-ignore
    return g;
  },
  bell: (m, col) => {
    const g = hilt(m, new THREE.Group(), col);
    g.add(part(lathe([[0.42, 1.25], [0.34, 1.12], [0.26, 0.6], [0.14, 0.36], [0, 0.32]], 14), m(col, { shade: 0xb5602b, gloss: 0.92 }), {}), part(ball(0.12, 8, 6), m(DARK), { p: [0, 1.24, 0] }), part(new THREE.CylinderGeometry(0.045, 0.045, 0.4, 6), m(0x8a4a3a), { p: [0, 0.18, 0] })); // prettier-ignore
    return g;
  },
  drop: (m, col) => {
    const g = hilt(m, new THREE.Group(), GOLD);
    g.add(part(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 7), m(0x8a4a3a), { p: [0, 0.45, 0] }), part(new THREE.CylinderGeometry(0.3, 0.38, 0.52, 8), m(col, { gloss: 0.94 }), { p: [0, 1.12, 0] }), part(new THREE.TorusGeometry(0.34, 0.05, 6, 16), m(GOLD), { p: [0, 1.0, 0], r: [PI / 2, 0, 0] })); // prettier-ignore
    return g;
  },
  hook: (m, col) => {
    const g = hilt(m, new THREE.Group(), col);
    g.add(part(new THREE.CylinderGeometry(0.045, 0.05, 1.2, 7), steel(m), { p: [0, 0.6, 0] }), part(new THREE.TorusGeometry(0.28, 0.06, 7, 16, PI * 1.25), steel(m), { p: [0, 1.2, 0.28], r: [0, PI / 2, 0] })); // prettier-ignore
    return g;
  },
  burr: (m, col) => {
    const g = hilt(m, new THREE.Group(), GOLD);
    const L = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      L.push(new THREE.ConeGeometry(0.1, 0.34, 4).translate(0, 0.42, 0).rotateX(a));
    }
    g.add(part(new THREE.CylinderGeometry(0.045, 0.05, 0.6, 7), m(0x8a4a3a), { p: [0, 0.3, 0] }), part(new THREE.CylinderGeometry(0.34, 0.34, 0.13, 16), steel(m, 0xffe3f0), { p: [0, 0.98, 0], r: [0, 0, PI / 2] }), part(merge(L), m(col), { p: [0, 0.98, 0] })); // prettier-ignore
    return g;
  },
  snips: (m, col) => {
    const g = new THREE.Group();
    for (const k of [-1, 1]) g.add(part(bladeGeo(1.25, 0.12, 0.02 * k), steel(m), { r: [0.14 * k, 0, 0], sh: k > 0 }), part(new THREE.TorusGeometry(0.15, 0.045, 6, 14), m(col), { p: [0, -0.28, 0.16 * k], r: [0, PI / 2, 0] })); // prettier-ignore
    g.add(part(ball(0.07, 8, 6), m(GOLD), {}));
    return g;
  },
  // a master's, or somebody's: long, and like nobody else's
  reed: plain(2.05, 0.13, 0.04, 0, 0xfff3e0),
  toad: (m, col) => {
    const g = hilt(m, new THREE.Group(), col, 0x6b3f2a, 0.5);
    g.add(part(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 8), m(0x8a4a3a), { p: [0, 0.45, 0] }), part(new THREE.CylinderGeometry(0.27, 0.27, 0.8, 12), m(0xb5733c, { shade: 0x6b3f2a }), { p: [0, 1.15, 0], r: [PI / 2, 0, 0] }), part(new THREE.CylinderGeometry(0.29, 0.29, 0.14, 12), m(col), { p: [0, 1.15, 0.28], r: [PI / 2, 0, 0] })); // prettier-ignore
    return g;
  },
  abbot: (m) => {
    const g = hilt(m, new THREE.Group(), 0xffb65c);
    g.add(part(bladeGeo(1.7, 0.4, 0.05), steel(m, 0xffd8bd)), part(new THREE.BoxGeometry(0.55, 0.1, 0.18), m(0xffb65c), {}));
    return g;
  },
  cook: (m, col) => {
    const g = new THREE.Group();
    g.add(part(new THREE.CylinderGeometry(0.05, 0.06, 1.8, 8), m(0x3b57b0), { p: [0, 0.5, 0] }), part(lathe([[0.4, 1.95], [0.42, 1.78], [0.32, 1.52], [0, 1.42]], 16), m(0x3b57b0, { gloss: 0.94 }), {}), part(ball(0.34, 12, 8), m(col, { glow: 0.6 }), { p: [0, 1.82, 0], s: [1, 0.3, 1], sh: false })); // prettier-ignore
    return g;
  },
  thread: (m, col) => {
    const g = hilt(m, new THREE.Group(), col);
    for (const k of [-1, 1]) g.add(part(bladeGeo(1.65, 0.1, 0.18 * k), steel(m, 0xffe3ee), { p: [0, 0, 0.07 * k], sh: k > 0 }));
    return g;
  },
  puppet: (m, col) => {
    const g = new THREE.Group();
    g.add(part(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 7), m(0xb5733c), { p: [0, 0.6, 0] }), part(new THREE.BoxGeometry(0.1, 0.1, 0.8), m(0xb5733c), { p: [0, 1.5, 0] }), part(ball(0.2, 10, 8), m(col), { p: [0, 1.62, 0] }), part(new THREE.ConeGeometry(0.09, 0.4, 6), m(CREAM), { p: [0, 1.95, 0] })); // prettier-ignore
    return g;
  },
  lamp: (m, col) => {
    const g = hilt(m, new THREE.Group(), RED);
    g.add(part(bladeGeo(1.5, 0.13, 0.1), steel(m, 0xffe58a)), part(ball(0.2, 12, 9), m(col, { glow: 1, rim: 0xffffff }), { p: [0, 1.55, -0.12], sh: false }));
    return g;
  },
  moth: (m, col) => {
    const g = hilt(m, new THREE.Group(), col);
    g.add(part(bladeGeo(1.8, 0.1, -0.06), steel(m, 0xffe9f0)), part(ball(0.2, 10, 6), m(col), { p: [0, 0.03, 0.16], s: [0.4, 0.8, 1] }), part(ball(0.2, 10, 6), m(col), { p: [0, 0.03, -0.16], s: [0.4, 0.8, 1], sh: false })); // prettier-ignore
    return g;
  },
  first: (m) => {
    const g = hilt(m, new THREE.Group(), 0xff2f4e, DARK);
    g.add(part(bladeGeo(1.85, 0.24, 0.14), m(0xffe0d8, { shade: 0xff2f4e, glow: 0.4 })));
    for (let i = 0; i < 4; i++) g.add(part(new THREE.ConeGeometry(0.07, 0.22, 4), m(0xff2f4e), { p: [0, 0.45 + i * 0.32, 0.2 - 0.02 * i * i], r: [PI / 2, 0, 0], sh: false }));
    return g;
  },
  horse: (m, col) => {
    const g = new THREE.Group();
    g.add(part(new THREE.CylinderGeometry(0.05, 0.1, 2.3, 8), m(CREAM), { p: [0, 0.75, 0] }), part(lathe([[0.3, 0.12], [0.22, 0.24], [0.08, 0.36]], 12), m(col), {}), part(new THREE.ConeGeometry(0.07, 0.36, 6), m(RED), { p: [0, 2.05, 0] })); // prettier-ignore
    return g;
  },
  pen: (m, col) => {
    const g = new THREE.Group();
    g.add(part(new THREE.CylinderGeometry(0.09, 0.07, 1.1, 8), m(DARK, { gloss: 0.9 }), { p: [0, 0.2, 0] }), part(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 10), m(col), { p: [0, 0.72, 0] }), part(new THREE.ConeGeometry(0.12, 0.62, 4), m(GOLD, { gloss: 0.9 }), { p: [0, 1.06, 0], s: [0.45, 1, 1] })); // prettier-ignore
    return g;
  },
  house: (m, col) => {
    const g = hilt(m, new THREE.Group(), GOLD);
    g.add(part(new THREE.BoxGeometry(0.14, 1.35, 0.7), m(0x2f7a8e), { p: [0, 0.85, 0.06] }), part(new THREE.BoxGeometry(0.17, 0.42, 0.42), m(col), { p: [0, 1.2, 0.06], sh: false }), part(new THREE.BoxGeometry(0.17, 0.42, 0.42), m(col), { p: [0, 0.62, 0.06], sh: false }), part(ball(0.06, 8, 6), m(GOLD), { p: [0.1, 0.88, 0.3] })); // prettier-ignore
    return g;
  },
  clay: (m, col) => {
    const g = hilt(m, new THREE.Group(), col, 0x8a4a3a);
    g.add(part(lathe([[0, 1.75], [0.16, 1.6], [0.2, 1.2], [0.13, 0.9], [0.21, 0.5], [0.14, 0.05]], 12), m(col, { shade: 0x8c3f3a, gloss: 0.95 }), { s: [0.6, 1, 1.3] }));
    return g;
  },
  clock: (m, col) => {
    const g = hilt(m, new THREE.Group(), col);
    g.add(part(bladeGeo(1.7, 0.09, 0), m(DARK, { rim: GOLD })), part(new THREE.TorusGeometry(0.2, 0.05, 6, 16), m(DARK, { rim: GOLD }), { p: [0, 1.05, 0], r: [0, PI / 2, 0] }), part(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 18), m(CREAM), { p: [0, 0.08, 0], r: [0, 0, PI / 2] })); // prettier-ignore
    return g;
  },
  grower: (m, col) => {
    const g = hilt(m, new THREE.Group(), col, 0x8a4a3a, 0.6);
    g.add(part(bladeGeo(1.35, 0.17, -0.12, 0.62), steel(m, 0xeaffd8)));
    g.add(part(ball(0.12, 8, 6), m(col), { p: [0, 0.1, 0.16], s: [0.4, 1, 1.4] }));
    return g;
  },
  onion: (m, col) => {
    const g = hilt(m, new THREE.Group(), GOLD);
    for (let i = 0; i < 3; i++) g.add(part(bladeGeo(1.75 - i * 0.3, 0.11 + i * 0.07, 0.1), i % 2 ? m(col) : steel(m, 0xf4e6ff), { p: [0.035 * i, 0, 0], sh: !i }));
    return g;
  },
  joiner: (m, col) => {
    const g = new THREE.Group();
    g.add(part(new THREE.BoxGeometry(0.24, 1.75, 0.3), m(col, { shade: 0x6b3f2a }), { p: [0, 0.65, 0] }), part(new THREE.BoxGeometry(0.28, 0.12, 0.36), m(GOLD), { p: [0, 1.0, 0] }), part(bladeGeo(0.5, 0.18, 0), steel(m), { p: [0, 1.45, 0.1] }), part(ball(0.13, 8, 6), m(RED), { p: [0, -0.2, 0.2] })); // prettier-ignore
    return g;
  },
  y_drowned: plain(1.75, 0.17, 0.2, 0, 0xf2fdff),
  y_needle: plain(2.4, 0.1, 0, 0, 0xfff1d8),
  y_penance: plain(1.7, 0.38, 0.04, 0, 0xffc9a8),
  y_pair: (m, col) => {
    const g = new THREE.Group();
    for (const k of [-1, 1]) g.add(hilt(m, new THREE.Group(), col).add(part(bladeGeo(1.25, 0.14, 0.3), steel(m, 0xffd3ea), { sh: k > 0 })).translateX(0.1 * k));
    return g;
  },
  y_wick: (m) => {
    const g = plain(1.6, 0.14, 0.1, 0, 0xffdf6b)(m, RED);
    g.add(part(ball(0.14, 10, 8), m(0xffb01f, { glow: 1, rim: 0xffffff }), { p: [0, 1.65, -0.2], sh: false }));
    return g;
  },
  y_stub: plain(0.8, 0.22, 0, 0, 0xe8ffd0),
}; // prettier-ignore
export function blade(rig, k) {
  const m = (c, o) => rig.m(c, o),
    w = k.startsWith('y_') && WIDE[k.slice(2)];
  if (w) return w(m);
  return (MADE[k] || MADE.rush)(m, (DRAWS[k] || DRAWS.rush).col);
}

// ---------------------------------------------------------------- things that show, once they have been found
const PATCH = { lining: 0xffc9dd, lacquer: 0xff7a5a, strap: GOLD, thread: 0x7de3ff, buckle: LIME };
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z),
  cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
const SHOWS = {
  rubber: (r) => r.sew(cyl(0.36, 0.42, 0.2, 14), RED, [0, 0.12, 0], [0, 0, 0], [SX, 1, 1]),
  mat: (r) => r.sew(box(0.95, 0.06, 0.72), 0xb5733c, [0, 0.04, 0]),
  magnet: (r) => (r.sew(new THREE.TorusGeometry(0.17, 0.065, 7, 14, PI), RED, [...on(1.18, -0.75, 0.05)], [0, -0.75, PI]), r.sew(box(0.13, 0.1, 0.13), 0xffffff, [...on(1.27, -1.15, 0.05)], [0, -0.75, 0])),
  spout: (r) => r.sew(new THREE.ConeGeometry(0.2, 0.42, 12, 1, true), 0xd8e4f0, [...on(1.5, 1.45, 0.24)], [0, 0, -PI / 2 + 0.5]),
  wax: (r) => (r.lid && r.sew(cyl(0.05, 0.06, 0.2), CREAM, [0.14, 0.26, 0.05], null, null, r.lid), r.sew(ball(0.055, 8, 6), 0xffb01f, [0.14, 0.4, 0.05], null, [1, 1.6, 1], r.lid, 1)),
  umbrella: (r) => (r.sew(new THREE.ConeGeometry(0.15, 1.0, 8), 0x2f7a8e, [-0.3, 1.15, -0.62], [PI, 0, 0.2]), r.sew(new THREE.TorusGeometry(0.1, 0.035, 6, 10, PI), 0x8a4a3a, [-0.42, 1.82, -0.62], [0, 0, 0.2])),
  brass: (r) => r.sew(box(0.44, 0.34, 0.08), GOLD, [...on(0.95, 0, 0.07)]),
  button: (r) => r.sew(cyl(0.12, 0.12, 0.05, 14), 0xffffff, [...on(1.42, 0.55, 0.03)], [PI / 2, 0, -0.55]),
  tassel: (r) => (r.sew(ball(0.08, 8, 6), LIME, [...on(1.62, 2.5, 0.06)]), r.sew(new THREE.ConeGeometry(0.1, 0.4, 7), LIME, [...on(1.36, 2.5, 0.08)])),
  cracks: (r) => [0.7, 1.15, 1.45].forEach((y, i) => r.sew(box(0.035, 0.42, 0.03), 0xffe45c, [...on(y, 1.2 + i * 0.5, 0.012)], [0, 1.2 + i * 0.5, 0.5 - i * 0.6], null, null, 1)),
  sink: (r) => r.sew(cyl(0.12, 0.17, 0.26, 8), 0x7a8ab0, [...on(0.36, 2.2, 0.1)]),
  wide: (r) => [0, 1, 2, 3, 4, 5].forEach((i) => r.sew(box(0.13, 0.045, 0.05), i % 2 ? GOLD : 0xffffff, [...on(0.45 + i * 0.09, 0.9, 0.02)], [0, 0.9, 0], null, null, 0)),
  bottom: (r) => r.sew(cyl(0.33, 0.33, 0.12, 14), 0x23c7c0, [0, 0.34, back(0.34)], null, [SX, 1, SZ]),
  glove: (r) => r.sew(ball(0.16, 10, 8), 0xff9ad0, [...on(1.05, 1.7, 0.1)], null, [0.8, 1.3, 0.5]),
  stud: (r) => [-1, 0, 1].forEach((k) => r.sew(ball(0.06, 8, 6), 0xffffff, [0.2 * k, H + 0.02, SZ * 0.46 + back(H)])),
}; // prettier-ignore

// ---------------------------------------------------------------- you
export class PellRig extends Rig {
  constructor(scene, o = {}) {
    super(scene);
    this.isPell = 1;
    this.S = o.size || 1;
    const c = { lacquer: 0x6b1846, shade: 0x35082f, skin: LIME, ...o.c };
    const lq = this.m(c.lacquer, { shade: c.shade, rim: 0xff9a7a, gloss: 0.945 }),
      gd = this.m(GOLD, { shade: 0xb5602b, gloss: 0.93 }),
      sk = this.m(c.skin, { shade: 0x5f9a2a, rim: 0xfbffd0, gloss: 0.94 }),
      dk = this.m(DARK, { glow: 1 }),
      rd = this.m(RED, { shade: 0x9a1440 }),
      cr = this.m(CREAM, { glow: 0.35 });
    Object.assign(this, { gd, sk, lq });
    // tip is where it stands. mid turns it over in the air. bod is all of it
    this.tip = new THREE.Group();
    this.mid = new THREE.Group();
    this.mid.position.y = 0.9;
    this.bod = new THREE.Group();
    this.bod.position.y = -0.9;
    this.g.add(this.tip);
    this.tip.add(this.mid);
    this.mid.add(this.bod);
    const add = (g, m, q = {}) => {
      const p = part(g, m, q);
      (q.to || this.bod).add(p);
      return p;
    };
    const prof = Array.from({ length: 15 }, (_, i) => {
      const y = (i / 14) * (H - 0.12) + 0.12;
      return [wide(y), y];
    });
    add(bent(lathe([[0.02, 0.1], ...prof, [0.3, H]], 22).scale(SX, 1, SZ)), lq);
    // the foot, and a thumb's breadth of floor
    add(lathe([[0.0, 0.0], [0.25, 0.0], [0.33, 0.06], [0.31, 0.2], [0.285, 0.3]], 18).scale(SX, 1, SZ), gd); // prettier-ignore
    // wound with cord, the way a good one is
    for (const y of [0.92, 1.0]) add(new THREE.TorusGeometry(wide(y) + 0.015, 0.045, 6, 22), rd, { p: [0, y, back(y)], r: [PI / 2 + 0.06, 0, 0], s: [SX, SZ, 1], sh: false }); // prettier-ignore
    // where it was mended down the front, by somebody who was talking at the time
    const st = [];
    for (let i = 0; i < 6; i++) {
      const y = 0.42 + i * 0.075,
        p = on(y, -0.62, 0.012),
        q = box(0.17, 0.035, 0.03);
      q.rotateZ(i % 2 ? 0.5 : -0.5);
      q.rotateY(-0.62);
      q.translate(...p);
      st.push(q);
    }
    add(merge(st), cr, { sh: false, out: false });
    // a window, with a curtain. The light is on
    const w = on(1.34, 0.06, 0.01);
    add(box(0.25, 0.3, 0.04), gd, { p: w, sh: false });
    this.win = add(box(0.18, 0.23, 0.05), this.m(0xffe45c, { glow: 1 }), {
      p: [w[0], w[1], w[2] + 0.012],
      sh: false,
      out: false,
    });
    add(box(0.065, 0.23, 0.055), this.m(0xff5fa8), { p: [w[0] + 0.057, w[1], w[2] + 0.018], sh: false, out: false });
    // the collar, wide enough to be useful
    this.col = new THREE.Group();
    this.col.position.set(0, H, back(H));
    this.bod.add(this.col);
    add(lathe([[0.36, -0.1], [0.43, -0.06], [0.47, 0.02], [0.45, 0.1], [0.37, 0.1], [0.33, 0.02]], 22).scale(SX, 1, SZ), gd, { to: this.col }); // prettier-ignore
    add(cyl(0.36, 0.36, 0.02, 20).scale(SX, 1, SZ), dk, { p: [0, 0.045, 0], to: this.col, out: false, sh: false });
    this.glow = add(new THREE.TorusGeometry(0.47, 0.035, 6, 24).rotateX(PI / 2).scale(SX, 1, SZ), this.m(0xffffff, { glow: 1 }), { to: this.col, p: [0, 0.02, 0], sh: false, out: false }); // prettier-ignore
    this.glow.visible = false;
    // and whoever lives there
    this.head = new THREE.Group();
    this.bod.add(this.head);
    this.face = add(ball(0.33, 18, 14), sk, { to: this.head, s: [1.06, 0.92, 0.96] });
    this.eyes = [
      [0.1, 0.07, 0.24, 0.165],
      [-0.17, 0.12, 0.2, 0.1],
    ].map(([x, y, z, r]) => {
      const e = add(ball(r, 14, 10), this.m(0xffffff, { shade: 0xd0c0f0, glow: 0.3 }), {
        to: this.head,
        p: [x, y, z],
        sh: false,
      });
      e.add(part(ball(r * 0.52, 10, 8), dk, { p: [0, 0, r * 0.68], out: false, sh: false }));
      return e;
    });
    // the lid, which it wears
    this.lid = new THREE.Group();
    this.bod.add(this.lid);
    add(lathe([[0.4, -0.02], [0.41, 0.07], [0.31, 0.2], [0.1, 0.27], [0, 0.275]], 18).scale(SX * 0.92, 1, SZ * 0.92), lq, { to: this.lid }); // prettier-ignore
    add(new THREE.TorusGeometry(0.4, 0.04, 6, 20).rotateX(PI / 2).scale(SX * 0.92, 1, SZ * 0.92), gd, {
      to: this.lid,
      sh: false,
    });
    add(ball(0.085, 10, 8), gd, { to: this.lid, p: [0, 0.31, 0] });
    // two ends of strap, a buckle on one of them
    this.st = this.strands(2, 20, 7, rd, {});
    this.sl = [tipLag(), tipLag(), tipLag(), tipLag()];
    this.end = new THREE.Group();
    this.end.add(
      part(new THREE.TorusGeometry(0.13, 0.04, 6, 4).rotateZ(PI / 4), gd, { sh: false }),
      part(box(0.04, 0.22, 0.03), gd, { sh: false, out: false }),
    );
    this.w.add(this.end);
    this.sword = new THREE.Group();
    this.w.add(this.sword);
    this.sword2 = new THREE.Group();
    this.w.add(this.sword2);
    this.sword2.visible = false;
    this.lit = {};
    this.got = {};
    this.hung = [];
    this.has = null;
    this.tx = this.tz = this.vx = this.vz = this.ty = 0;
    this.hy = this.hvy = 0;
    this.lidA = 0;
    this.inT = 9;
    this.grow = {};
    this.goo = null; // not slimy
    this.scarf = this.st;
    this.tipP = V();
    this.collar = this.col;
  }
  lamp(on) {
    this.win.material.uniforms.uCol.value.set(on ? 0xffe45c : 0x3a1a4a);
  }
  // main.js and the scenes ask these of a Squid
  setBlade() {}
  mutate() {}
  sew(geo, col, p, r, s, to, glow) {
    const m = this.m(col, glow ? { glow: 1 } : { gloss: 0.95 }),
      q = part(geo, m, { p, ...(r ? { r } : {}), ...(s ? { s } : {}) });
    (to || this.bod).add(q);
    return q;
  }
  // what has been found is sewn on, one after another, wherever there is still room
  wearing(pell) {
    if (!pell) return;
    for (const id of Object.keys(pell.has || {})) {
      if (this.got[id]) continue;
      this.got[id] = 1;
      if (SHOWS[id]) SHOWS[id](this);
      else {
        const i = Object.keys(this.got).filter((k) => !SHOWS[k]).length - 1,
          a = [2.0, -2.2, 3.1, 1.35, -1.5, 2.6, -2.8][i % 7],
          y = 0.5 + ((i * 0.43) % 1.05),
          c = Object.values(PATCH)[i % 5];
        this.sew(box(0.26, 0.24, 0.05), c, on(y, a, 0.0), [0, a, 0.2 * sin(i * 3)]);
        this.sew(box(0.2, 0.03, 0.06), CREAM, on(y + 0.06, a, 0.012), [0, a, 0.2 * sin(i * 3)], null, null, 1);
      }
    }
    const K = pell.kept || [];
    if (K.join() !== this.hung.join()) {
      if (this.rack) (unbatchOne(this, this.rack), this.rack.removeFromParent());
      this.hung = K.slice();
      this.rack = new THREE.Group();
      this.bod.add(this.rack);
      K.slice(-5).forEach((k, i, L) => {
        const b = blade(this, k),
          u = (i - (L.length - 1) / 2) * 0.36;
        b.scale.setScalar(0.74);
        b.position.set(sin(u) * 0.5, 1.62 + 0.06 * cos(u), -0.62 + back(1.2));
        b.rotation.set(PI + 0.06, 0, u * 0.9);
        this.rack.add(b);
      });
    }
    if (pell.fold && Object.keys(pell.fold).length !== this.folds) {
      this.folds = Object.keys(pell.fold).length;
      for (let i = this.fn || 0; i < min(5, this.folds); i++) this.sew(ball(0.05, 8, 6), 0xffffff, on(0.56 + i * 0.13, 0.42, 0.02), null, null, null, 1);
      this.fn = min(5, this.folds);
    }
  } // prettier-ignore
  hold1(k) {
    if (this.has === k) return;
    this.has = k;
    this.w.remove(this.sword);
    this.sword.traverse((o) => o.geometry && o.geometry.dispose());
    this.sword = k ? blade(this, k) : new THREE.Group();
    this.w.add(this.sword);
  }
  // a blow has just gone in, from there
  caught(k, a) {
    this.inT = 0;
    this.inA = a - this.a;
    this.hold1(k);
    this.vx -= sin(this.inA) * 7;
    this.vz -= cos(this.inA) * 7;
    this.kick(-6);
    this.lidA = 1.7;
  }
  nudge(x, z) {
    this.vx += x;
    this.vz += z;
  }
  // out of the world, and into whatever it is standing in: on the shore everybody is a little smaller
  into(o) {
    const P = this.w.parent;
    return P && !P.isScene ? o.applyMatrix4(_im.copy(P.matrixWorld).invert()) : o;
  }
  mouth(o = V(), y = 0, x = 0) {
    this.col.updateWorldMatrix(true, false);
    return this.into(o.set(x, y, -0.04).applyMatrix4(this.col.matrixWorld));
  }
  update(q, dt) {
    const st = q.st,
      pl = this.pl && this.pl(),
      t0 = this.t;
    this.base(q.x, 0, q.z, q.a, dt, q.flash || 0);
    const t = this.t,
      sp = hypot(this.v.x, this.v.z),
      idt = min(dt, 0.033);
    void t0;
    if (this.worn) this.wearing(this.worn());
    this.inT += dt;
    // ---- where it is in a hop
    let y = q.y || 0,
      u = pl ? pl.hopT : 0,
      flip = 0,
      fx = 0, // which way it leans, in its own terms: x to the side, z forward
      fz = 0,
      tw = 0,
      sq = 0,
      lid = 0.16 + 0.05 * sin(t * 2.2),
      hy = 0, // how far down it has ducked
      wide1 = 1,
      stiff = 150;
    if (!pl || (st === 'free' && sp > 0.6 && !pl.hopT)) {
      this.own = (this.own || 0) + (sp > 0.6 ? dt / 0.29 : 0);
      u = sp > 0.6 ? this.own % 1 : 0;
    }
    const air = u > 0 && u < 0.76 ? sin((u / 0.76) * PI) : 0;
    if (st === 'free' || st === 'guard' || st === 'atk') y += air * 0.42 * clamp(sp / 4, 0, 1);
    if (u >= 0.76 && this.lu < 0.76) this.kick(-3.6);
    this.lu = u;
    if (st === 'free') {
      fz = clamp(sp * 0.05, 0, 0.34) * (air > 0 ? 1 : 0.5);
      if (sp < 0.4) {
        // standing on one foot is something it is always doing
        fx = 0.05 * sin(t * 1.9);
        fz = 0.04 * sin(t * 1.3 + 1);
        // and now and then it gives a small hop, to stay up
        const k = (t * 0.55) % 1;
        if (k < 0.13) y += 0.12 * sin((k / 0.13) * PI);
      }
    } else if (st === 'dash') {
      const T = 0.3,
        k = clamp(q.t / T, 0, 1);
      y += 1.35 * sin(k * PI);
      flip = TAU * ease(k * 1.04);
      lid = 0.02;
      hy = 0.24;
      if (k > 0.97) this.kick(-5);
    } else if (st === 'guard') {
      const open = q.t <= (q.win || 0.2) + 0.03;
      if (open) {
        // the whole of it is a mouth
        const k = out3(q.t / 0.05);
        fz = 0.86 * k;
        lid = 2.15;
        hy = 0.42;
        wide1 = 1.22;
        stiff = 620;
      } else {
        lid = 0;
        hy = 0.3;
        sq = -0.1;
        fz = -0.1;
      }
    } else if (st === 'wind') {
      const k = clamp(pl ? pl.plant / 0.42 : q.t / 0.42, 0, 1),
        full = pl && pl.full;
      sq = -0.17 * ease(k);
      tw = -0.62 * ease(k);
      fz = -0.16 * k;
      fx = 0.14 * k + (full ? 0.02 * sin(t * 62) : 0);
      lid = 0.4;
      hy = -0.03;
      stiff = 240;
      y = 0;
    } else if (st === 'atk' && q.c) {
      const c = q.c,
        k = clamp((q.t - c.pre) / c.act, 0, 1),
        o = pl && pl.out;
      if (c.shove) {
        fz = q.t < c.pre + c.act + 0.05 ? 1.0 : 0.2;
        y = 0.16 * sin(clamp(q.t / (c.pre + c.act), 0, 1) * PI);
        lid = 0;
        hy = 0.3;
        stiff = 700;
      } else if (c.lash) {
        tw = (c.flip ? -1 : 1) * (q.t < c.pre ? 0.5 : -0.5);
        fz = 0.24;
      } else if (o) {
        const sh = o.sh.t;
        if (sh === 'disc' || o.sh.a > 5) tw = -0.6 + (TAU * (o.D.n || 1) + 0.6) * out3(k);
        else tw = lerp(-0.7, 0.55, out3(k)) * (sh === 'line' ? 0.5 : 1);
        fz = sh === 'line' ? 0.46 : 0.3;
        lid = 1.2;
        hy = 0.02;
        stiff = 420;
        if (o.mode === 'h') y += 0.7 * (1 - clamp(q.t / (c.pre + c.act), 0, 1));
        if (q.t > c.pre + c.act) sq = 0.04;
      }
    } else if (st === 'eat') {
      const k = clamp(q.t / 0.2, 0, 1);
      y = 0.7 * sin(clamp(q.t / 0.36, 0, 1) * PI);
      fz = q.t < 0.42 ? 1.0 * k : -0.2;
      lid = q.t < 0.42 ? 2.1 : 0;
      hy = 0.3;
      stiff = 500;
    } else if (st === 'cast') {
      // shut
      lid = q.t < 0.05 ? 0.9 : 0;
      hy = 0.22;
      y = 0.2 * sin(clamp(q.t / 0.16, 0, 1) * PI);
      stiff = 400;
    } else if (st === 'hurt') {
      fz = -0.5;
      fx = 0.25;
      lid = 1.1;
      hy = 0.12;
    } else if (st === 'dead') {
      fx = 1.42 * out3(q.t / 0.4);
      lid = 2.4;
      hy = 0.1;
      stiff = 90;
    }
    if (q.low) ((sq -= q.low * 0.2), (fz += q.low * 0.3));
    if (q.sag) fx += 0.12 * q.sag * sin(t * 2.4);
    if (q.lie) fx = 1.45;
    // a tall thing on a small foot goes past where it was going, and comes back
    const damp0 = 2 * Math.sqrt(stiff) * 0.42;
    this.vx += ((fx - this.tx) * stiff - this.vx * damp0) * idt;
    this.vz += ((fz - this.tz) * stiff - this.vz * damp0) * idt;
    this.tx = clamp(this.tx + this.vx * idt, -1.6, 1.6);
    this.tz = clamp(this.tz + this.vz * idt, -1.3, 1.5);
    this.ty = tw === 0 && Math.abs(this.ty) > 3 ? 0 : damp(this.ty, tw, st === 'atk' ? 50 : 18, dt);
    this.lean.set(0, 0, 0);
    this.g.position.y = y;
    this.py = y;
    this.tip.rotation.set(this.tz, 0, -this.tx, 'YXZ');
    const s = 1 + sq;
    this.tip.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)).multiplyScalar(this.S);
    this.mid.rotation.x = flip;
    this.bod.rotation.y = this.ty;
    // ---- somebody at the top
    this.hvy += ((-hy - this.hy) * 420 - this.hvy * 20) * idt;
    this.hy = clamp(this.hy + this.hvy * idt, -0.5, 0.2);
    const full1 = this.has && st !== 'atk',
      bob = 0.02 * sin(t * 3.1);
    this.hx = damp(this.hx || 0, full1 ? 1 : 0, 18, dt);
    this.head.position.set(-0.13 * this.hx, H + 0.2 + this.hy + bob + this.sq * 0.35, back(H) + 0.03 + 0.09 * this.hx);
    this.head.rotation.set(-this.tz * 0.6 + 0.06 * sin(t * 1.7), 0.18 * sin(t * 0.63) - this.ty * 0.5, this.tx * 0.5);
    this.head.scale.setScalar(this.hollow ? 0.001 : 1 + 0.04 * sin(t * 3.1));
    const shutE = t % 3.3 < 0.12 || st === 'hurt' || st === 'dead' ? 0.12 : 1;
    this.eyes[0].scale.setScalar(st === 'guard' || st === 'wind' ? 1.12 : 1);
    this.eyes[0].scale.y *= damp(this.e0 ?? 1, shutE, 40, dt);
    this.eyes[1].scale.y = damp(this.eyes[1].scale.y, shutE * (st === 'wind' ? 0.4 : 0.85), 40, dt);
    this.e0 = damp(this.e0 ?? 1, shutE, 40, dt);
    this.lidA = damp(this.lidA, lid, st === 'guard' || st === 'cast' ? 60 : 16, dt);
    const up = this.lidA > 1 ? 0.0 : 0.21 + this.hy;
    this.lid.position.set(-0.17 * this.hx * (up > 0 ? 1 : 0), H + 0.1 + max(0.0, up) + bob, back(H) - 0.38 * SZ);
    this.lid.rotation.set(-this.lidA, 0, 0.42 * this.hx * (up > 0 ? 1 : 0)); // out of the way of whoever has come to stay
    this.lid.children.forEach((c) => {
      if (c.userData.z0 === undefined) c.userData.z0 = c.position.z;
      c.position.z = c.userData.z0 + 0.38 * SZ;
    });
    this.col.scale.setScalar(damp(this.col.scale.x, wide1, 30, dt));
    const full = st === 'wind' && pl && pl.full,
      ripe = pl && pl.cutT > 0.1 && pl.cutT < 0.42 && this.seams && this.seams();
    this.glow.visible = !!(full || ripe);
    if (this.glow.visible) this.glow.scale.setScalar(1.05 + 0.08 * sin(t * (full ? 40 : 20)));
    this.g.updateMatrixWorld(true);
    // ---- the blade
    const o = pl && pl.out,
      b = pl && pl.b;
    if (o && st === 'atk') this.hold1(o.k);
    else if (this.inT > 0.3 || b) this.hold1(b ? b.k : this.show || null);
    this.steel(q, o, st, dt);
    this.straps(q, o, st, dt, pl);
    if (this.late) for (const f of this.late) f(q, dt);
  }
  steel(q, o, st, dt) {
    const S = this.sword,
      c = q.c;
    S.visible = !!this.has;
    if (!this.has) return;
    if (o && st === 'atk') {
      const k = clamp((q.t - c.pre) / c.act, 0, 1),
        e = out3(k),
        h = _h,
        d = _d,
        t = o.sh.t;
      if (t === 'line') {
        h.set(0.24, 0.95, k ? lerp(0.2, 1.5, e) : -0.5);
        d.set(-0.04, 0.02, 1);
      } else if (t === 'disc' && (o.sh.at || o.mode === 'h')) {
        // over the top, and down
        const an = lerp(-0.6, 1.75, e);
        h.set(0.1, 0.9 + cos(an) * 0.85, sin(an) * 0.95);
        d.set(0, cos(an + 0.2), sin(an + 0.2));
      } else {
        const A = t === 'disc' ? PI : min(PI, (o.sh.a || 2.4) / 2),
          n = o.D.n || 1,
          th = t === 'disc' ? -PI + TAU * n * e : (n > 1 ? (((k * n) | 0) % 2 ? -1 : 1) * lerp(-A, A, out3((k * n) % 1 || (k >= 1 ? 1 : 0))) : lerp(-A * 1.15, A * 1.1, e)); // prettier-ignore
        h.set(sin(th) * 1.0, lerp(1.35, 0.8, e), cos(th) * 1.0);
        d.set(sin(th * 1.1), lerp(0.35, -0.02, e), cos(th * 1.1));
      }
      if (q.t < c.pre) this.dir.lerp(d, 0.5);
      this.hold(S, h, d, dt, q.t < c.pre + c.act ? 62 : 16);
      const over = q.t - c.pre - c.act;
      S.scale.setScalar(1);
      // and it has gone back to whoever it belongs to, if that was the last of it
      if (over > c.rec * 0.62 && !(this.pl && this.pl().b)) S.visible = false;
      return;
    }
    // at home: hilt up, and the rest of it where you live
    const u = out3(this.inT / 0.1);
    this.col.getWorldQuaternion(_q);
    this.mouth(_a, 0.72 - 0.34 * u + (st === 'wind' ? 0.2 : 0), 0.19);
    S.quaternion.copy(_q).multiply(_down);
    S.scale.set(0.92, 0.86, 0.92);
    if (u < 1) {
      // still going in
      _a.x += sin(this.a + this.inA) * 1.5 * (1 - u);
      _a.z += cos(this.a + this.inA) * 1.5 * (1 - u);
    }
    S.position.copy(_a);
    this.hilt.set(0.3, 1.6, 0.1);
    this.dir.set(0.1, 0.4, -0.6);
  }
  straps(q, o, st, dt, pl) {
    const t = this.t,
      c = q.c,
      K = this.st;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      this.into(_a.set(s * 0.44, 1.52, back(1.5) + 0.06).applyMatrix4(this.bod.matrixWorld));
      let w = 9;
      if (i && st === 'atk' && c && c.lash) {
        // out, and along, and back
        const u = q.t < c.pre ? 0 : clamp((q.t - c.pre) / c.act, 0, 1),
          back1 = clamp((q.t - c.pre - c.act) / c.rec, 0, 1),
          r = (c.r + 0.5) * out3(u) * (1 - ease(back1)),
          f = c.flip ? 1 : -1,
          a = this.a + f * (1 - u) * 1.3 - f * 0.12;
        _b.set(q.x + sin(a) * max(0.6, r), 0.95 + 0.4 * (1 - u), q.z + cos(a) * max(0.6, r));
        w = 60;
      } else if (i && (o || st === 'wind') && st !== 'dash') {
        // round the handle
        _b.copy(this.sword.position);
        if (!this.has) this.L(0.7, 0.9, -0.2, _b);
        w = 50;
      } else if (st === 'eat' && q.eatPos) {
        _b.set(q.eatPos.x + 0.4 * s, 1.0, q.eatPos.z);
        w = 40;
      } else if (st === 'guard' || st === 'cast') (this.L(0.62 * s, 1.15, 0.7, _b), (w = 30));
      else if (st === 'dash' || st === 'hurt') this.L(0.9 * s, 1.0 + this.py, -0.75, _b);
      else
        this.L(0.74 * s + 0.05 * sin(t * 2.1 + i), 0.52 + this.py + 0.06 * sin(t * 2.6 + i * 2), -0.12 + 0.05 * sin(t * 1.7), _b);
      const e = follow(this.sl[i], _b.x, max(0.1, _b.y), _b.z, w, dt);
      _c.lerpVectors(_a, e, 0.35);
      _c.x += cos(this.a) * s * 0.36;
      _c.z -= sin(this.a) * s * 0.36;
      _c.y += 0.1;
      const m = follow(this.sl[i + 2], _c.x, _c.y, _c.z, 14, dt);
      _e.lerpVectors(m, e, 0.6);
      _e.y -= st === 'free' ? 0.16 : 0;
      K.bez(i, _a, m, _e, e, 0.085, 0.07, 1, 0.42, 1);
      if (i) {
        this.end.position.copy(e);
        this.end.lookAt(_e);
        this.end.visible = st !== 'wind' && !(o && st === 'atk');
        this.tipP.copy(e);
      }
    }
    K.done();
    void pl;
  }
  dispose() {
    super.dispose();
  }
}
const _im = new THREE.Matrix4(),
  _h = V(),
  _d = V(),
  _a = V(),
  _b = V(),
  _c = V(),
  _e = V(),
  _q = new THREE.Quaternion(),
  _down = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI, 0, 0.1));
// batch.js looks for what is in a body every frame; there is nothing to tell it
const unbatchOne = () => {};
void unbatch;
void WIDE;

// ---------------------------------------------------------------- the wet one, seen from where you are
export const look = { you: null, dress: null }; // pellslime habits, and main.js's way of dressing a Squid in what somebody grew
class Slimy {
  constructor(s, young) {
    this.q = new Squid(s, young ? { size: 0.72 } : {});
    this.o = {};
    const h = young ? {} : look.you || {};
    // for a picture, it can be told to hold the sword some other way: flat, for one
    const h0 = this.q.hold;
    this.q.hold = (a, b, c, dt, k, e) => (this.offer ? h0.call(this.q, a, _oh, _od, dt, 12) : h0.call(this.q, a, b, c, dt, k, e));

    (h.ate || []).slice(0, 5).forEach((k) => this.q.mutate(k));
    this.q.setBlade(h.blade || 'drowned');
    if (young) this.q.sword.visible = false;
  }
  update(e, dt, gl) {
    this.low = damp(this.low || 0, e.st === 'broken' || e.st === 'kneel' ? 0.6 : e.lowly || 0, 9, dt);
    this.offer = e.offer;
    if (e.empty) this.q.sword.visible = this.q.sword2.visible = false;
    const busy = e.atk && ['pre', 'glint', 'act', 'rec'].includes(e.st),
      mouth = busy && e.atk.s.mouth && e.st !== 'pre',
      up = e.plUp > 0 && this.now && e.plUp > this.now() && !busy;
    const o = Object.assign(this.o, { x: e.x, z: e.z, a: e.a, t: e.t, gl, low: this.low, flash: e.flash > 0 ? 0.3 : 0 });
    o.y = (e.y || 0) - (e.spawnT > 0 ? e.spawnT * 2 : 0) + (e.st === 'dead' && e.left ? e.t * e.t * 26 : 0);
    o.e = mouth || up || !busy ? null : e;
    o.eatPos = null;
    if (mouth) Object.assign(o, { st: 'eat', t: e.st === 'glint' ? 0.02 : e.st === 'act' ? 0.2 : 0.42 + e.t * 0.3, eatPos: e.st === 'glint' ? { x: e.x + sin(e.a), z: e.z + cos(e.a) } : { x: e.x + sin(e.a) * 2, z: e.z + cos(e.a) * 2 } });
    else o.st = e.pose || (up ? 'guard' : busy ? 'x' : e.st === 'stag' || e.st === 'broken' ? 'hurt' : 'free');
    this.q.update(o, dt);
  } // prettier-ignore
  get sword() {
    return this.q.sword;
  }
  kick(v) {
    this.q.kick(v);
  }
  vis(v) {
    this.q.vis(v);
  }
  dispose() {
    this.q.dispose();
  }
}
// and what lives in there, when it has come out. It is much smaller than anybody thinks
class Soft extends Rig {
  constructor(s) {
    super(s);
    const sk = this.m(LIME, { shade: 0x5f9a2a, rim: 0xfbffd0, gloss: 0.94 }),
      dk = this.m(DARK, { glow: 1 });
    this.bd = this.add(ball(0.36, 20, 16), sk, { p: [0, 0.46, 0], s: [1.05, 0.98, 1] });
    this.eyes = [
      [0.1, 0.1, 0.25, 0.18],
      [-0.19, 0.15, 0.2, 0.11],
    ].map(([x, y, z, r]) => {
      const e = this.add(ball(r, 14, 10), this.m(0xffffff, { shade: 0xd0c0f0, glow: 0.3 }), {
        to: this.bd,
        p: [x, y, z],
        sh: false,
      });
      e.add(part(ball(r * 0.52, 10, 8), dk, { p: [0, 0, r * 0.68], out: false, sh: false }));
      return e;
    });
    this.lg = this.strands(6, 10, 7, sk);
    this.tl = [tipLag(), tipLag()];
    this.o = {};
  }
  update(e, dt) {
    const t = this.t,
      lie = e.lie || 0,
      hop = e.hop ? Math.abs(sin(e.t * 5)) * 0.16 : 0;
    this.base(e.x, (e.y || 0) + hop, e.z, e.a, dt, 0);
    this.lean.set(0, 0, 0);
    const y = 0.46 - (e.sit || 0) * 0.16 + 0.015 * sin(t * 2.7) - lie * 0.12;
    this.bd.position.y = y;
    this.bd.rotation.set(
      0.06 * sin(t * 1.3) - (e.up || 0) * 0.5,
      0.2 * sin(t * 0.7) * (e.busy ? 0 : 1),
      lie * 1.45 + (e.roll || 0),
    );
    this.bd.scale.set(1.05 + 0.02 * sin(t * 2.7), 0.98 - 0.02 * sin(t * 2.7), 1);
    const bl = e.shut || t % 3.4 < 0.12 ? 0.1 : 1;
    this.eyes.forEach((q, i) => (q.scale.y = damp(q.scale.y, bl * (i ? 0.85 : 1), 30, dt)));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.78;
      this.L(sin(a) * 0.17, y - 0.16, cos(a) * 0.17, _a);
      this.L(sin(a) * (0.36 + lie * 0.2), y - 0.2, cos(a) * 0.32, _b);
      this.L(sin(a) * (0.34 + lie * 0.24), 0.05, cos(a) * 0.32, _c);
      this.lg.bez(i, _a, _b, _b, _c, 0.12, 0.055, 1, 1, 1);
    }
    [1, -1].forEach((s, i) => {
      this.L(0.27 * s, y + 0.04, 0.12, _a);
      this.L(0.56 * s, y + 0.06, 0.2, _b);
      const R = e.reach && (i === 0 || e.reach[3]) ? e.reach : null;
      R ? _c.set(R[0] + (i ? -0.3 : 0), R[1], R[2]) : this.L(0.48 * s, y - 0.26 + 0.05 * sin(t * 2 + i), 0.3, _c);
      const q = follow(this.tl[i], _c.x, _c.y, _c.z, R ? 22 : 9, dt);
      this.lg.bez(4 + i, _a, _b, _e.lerpVectors(_b, q, 0.6), q, 0.09, 0.05, 1, 1, 1);
    });
    this.lg.done();
  }
}
RIGS.pellsoft = (s) => new Soft(s);
INKCOL.pellsoft = LIME;
const _oh = V(-0.55, 0.86, 1.0),
  _od = V(1, 0.02, 0.25);
RIGS.slimy = (s) => new Slimy(s);
RIGS.slimyoung = (s) => new Slimy(s, 1); // the night that it found her
INKCOL.slimyoung = 0x9a4bf0;
RIGS.pellyou = (s) => new PellRig(s);
INKCOL.slimy = 0x9a4bf0;
INKCOL.pellyou = LIME;
