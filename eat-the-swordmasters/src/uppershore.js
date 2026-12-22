// What people from above the chair are like when they are not fighting you: where they live on the shore, what is left if you ate them,
// how they go down, how they sound, and what they turn into on you. All of it added to the tables that already exist.
import * as THREE from 'three';
import { C, V, ink, part, ball, lathe, merge, bladeGeo, clamp, damp, lerp, TAU } from './gfx.js';
import { LAY, SIZE, TALL, WIDE, Shore } from './shore.js';
import { TALL as SEE } from './see.js';
import { VOICES, LEVEL } from './babble.js';
import { FIN } from './payoff.js';
import { MAT } from './audio.js';
import { MUTE, tipLag, follow } from './rigs.js';
import { PART } from './growth.js';
import { GHOST, PLACES } from './wants.js';
import { LIKES, HERE, DRESS } from './keepsakes.js';
import { stand } from './roadshore.js';
import { limb, vcol, between, box, cyl } from './upperrigs.js';
const { sin, cos, PI, max, min, random, abs, floor } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));

// round the edge, where the water comes in: they came last, and they are not going to ask anybody to move
Object.assign(LAY.wide, {
  clay: [-9.7, 7.1],
  clock: [5.4, -9.7],
  grower: [-12.8, -6.8],
  onion: [4.3, 8.4],
  joiner: [-6.4, -8.8],
});
Object.assign(LAY.tall, { clay: [-6.3, 9.4], clock: [6.6, 8.6], grower: [-6.9, -1.2], onion: [6.9, 3.6], joiner: [6.8, -4.0] });
Object.assign(SIZE, { clay: 0.72, clock: 0.7, grower: 0.72, onion: 0.72, joiner: 0.72 });
Object.assign(TALL, { clay: 3.2, clock: 4.7, grower: 3.9, onion: 3.9, joiner: 4.6 });
Object.assign(WIDE, { clay: 1.2, clock: 1.0, grower: 1.6, onion: 1.2, joiner: 1.1 });
Object.assign(SEE, { clay: 2.6, clock: 4.2, grower: 3.2, onion: 3.2, joiner: 4.4, nod: 2.9, hinge: 2.6, pod: 2.4, daub: 2.5 });
Object.assign(MAT, { top: 'wood', tock: 'wood', daub: 'wood', pod: 'reed', pip: 'puff', snip: 'bell', nod: 'reed', plumb: 'bell', draft: 'paper', hinge: 'wood', clay: 'jelly', clock: 'bell', grower: 'jelly', onion: 'paper', joiner: 'wood' }); // prettier-ignore
Object.assign(PART, { clay: 'His handle', clock: 'Her bell', grower: 'His lettuce', onion: 'His collar', joiner: 'His pencil' });
Object.assign(GHOST, {
  clay: 'Something in you has already started, and is going round.',
  clock: 'Something in you has this down for half past.',
  grower: 'Something in you would like to stand near it for a while, and see.',
  onion: 'Something in you finds this very moving, and cannot say why.',
  joiner: 'Something in you has got the next one ready in its other hand.',
});
Object.assign(VOICES, {
  clay: { f: 132, r: 8.6, w: 'triangle', sz: 0.84, rng: 5, q: 4, k: 'wet', x: 'hollow' }, // from inside a jug
  clock: { f: 349, r: 9.1, w: 'square', sz: 1.06, rng: 2, q: 6, k: 'clack', x: 'jerk' }, // one syllable to the tick
  grower: { f: 110, r: 5.6, w: 'sine', sz: 0.74, rng: 4, q: 4, k: 'wet', x: 'shake' }, // in no hurry whatever
  onion: { f: 311, r: 11.6, w: 'sawtooth', sz: 1.12, rng: 11, q: 5, k: 'air', x: 'swoop' }, // about to
  joiner: { f: 175, r: 12.2, w: 'sawtooth', sz: 0.95, rng: 4, q: 9, k: 'clack', x: 'tube' }, // with nails in his mouth
  draft: { f: 587, r: 13.5, w: 'triangle', sz: 1.6, rng: 6, q: 6, k: 'air', x: 'jerk' },
});
Object.assign(LEVEL, { clay: 0.8, clock: 0.42, grower: 0.62, onion: 0.62, joiner: 0.72, draft: 0.4 });

// ---------------------------------------------------------------- at home
const P0 = Shore.prototype;
const POTS = [0xf39a6a, 0xfff0dc, 0xe8774c, 0x6f9cff, 0xffc98a];
const potGeo = (n) => lathe([[[0, 0], [0.34, 0], [0.5, 0.24], [0.52, 0.5], [0.34, 0.78], [0.4, 1.0], [0, 0.96]], [[0, 0], [0.3, 0], [0.58, 0.44], [0.62, 0.6], [0.5, 0.6], [0, 0.35]], [[0, 0], [0.38, 0], [0.42, 0.36], [0.4, 0.72], [0.44, 0.78], [0, 0.72]]][n % 3], 14); // prettier-ignore
P0.own_clay = function (A, x, z) {
  A.a = A.home.a = this.tall ? 1.0 : 0.75;
  A.y = 0.02;
  // the sand is going round
  const w = this.put(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 30), ink(this.P.line), x, 0.0, z, { dyn: 1, sh: false });
  const b = part(box(2.4, 0.03, 0.12), ink(this.P.wet), { p: [0, 0.055, 0], out: false, sh: false });
  w.add(b);
  this.run.push((t) => (w.rotation.y = t * 0.9));
  const n = min(9, 1 + this.steps('clay')),
    s = this.tall ? -1 : 1;
  for (let i = 0; i < n; i++) this.put(potGeo(i), ink(POTS[i % 5]), x + (1.7 + (i % 3) * 0.62) * (this.tall ? 0.8 : 1), 0, z - 0.6 * s - floor(i / 3) * 0.6 * s, { s: 0.5 + 0.1 * sin(i * 3), r: [0, i, 0.05 * sin(i * 5)] }); // prettier-ignore
  A.act = (t) => (A.a = A.home.a + 0.3 * sin(t * 0.31));
};
P0.own_clock = function (A) {
  // she would not be anybody without her hands
  [A.q.sword, A.q.sword2].forEach((s) => s.children.forEach((c) => (c.visible = true)));
  A.a = A.home.a = this.tall ? -0.8 : -0.9;
  A.y = -0.1;
  A.arm = [V(0.9, 1.5, 0.5), V(0.1, 1, 0.1)];
  let at = -1;
  A.act = (t) => {
    const k = floor(t / 6) % 2;
    if (k !== at) {
      at = k;
      A.arm = k ? [V(0.95, 1.9, 0.5), V(0.5, 0.85, 0.1)] : [V(0.95, 1.2, 0.6), V(0.05, -1, 0.15)];
    }
    A.a = A.home.a + 0.06 * sin(t * PI);
  };
};
P0.own_grower = function (A, x, z) {
  A.y = -0.05;
  A.a = A.home.a = this.tall ? 1.1 : 0.9;
  // whatever has come up, and a fence for it
  const M = this.M,
    n = min(8, 1 + this.steps('grower')),
    fx = this.tall ? 1.9 : 2.7,
    fz = this.tall ? 2.0 : -1.4;
  const gr = ink(0x3fae5a, { shade: 0x14584a });
  for (let i = 0; i < n; i++) {
    const X = x + fx + (i % 4) * 0.42 - 0.6,
      Z = z + fz + floor(i / 4) * 0.5;
    this.put(new THREE.ConeGeometry(0.035, 0.34 + 0.07 * i, 5).translate(0, 0.15, 0), gr, X, 0, Z, { sh: false });
    for (const e of [-1, 1])
      this.put(ball(0.1, 8, 5), gr, X + e * 0.09, 0.32 + 0.06 * i, Z, { s: [1.2, 0.35, 0.7], r: [0, 0, e * 0.5], sh: false });
  }
  for (let i = 0; i < 9; i++) this.put(new THREE.BoxGeometry(0.05, 0.3, 0.05), M.cream, x + fx - 0.95 + i * 0.24, 0.13, z + fz + 0.85, { sh: false }); // prettier-ignore
  this.put(new THREE.BoxGeometry(2.1, 0.045, 0.03), M.cream, x + fx, 0.18, z + fz + 0.88, { sh: false });
  A.act = (t) => (A.a = A.home.a + 0.22 * sin(t * 0.21));
};
P0.own_onion = function (A, x, z) {
  A.a = A.home.a = this.tall ? -0.9 : -0.25;
  A.y = -0.04;
  const p = this.put(new THREE.CylinderGeometry(1, 1, 0.02, 26), ink(0x7fd8ff, { shade: 0x3a7ad0, glow: 0.4 }), x + 0.2, 0.01, z + 0.5, { dyn: 1, sh: false, out: false }); // prettier-ignore
  this.run.push((t) => p.scale.set(1.5 + 0.06 * sin(t), 1, 1.05 + 0.05 * sin(t * 1.3)));
  A.o.phase = this.steps('onion') >= 9 ? 2 : 1; // he gives them to people
  A.act = (t) => (A.a = A.home.a + 0.12 * sin(t * 0.4));
};
P0.own_joiner = function (A) {
  A.a = A.home.a = this.tall ? -0.8 : 0.5;
  A.y = -0.04;
  const n = this.steps('joiner');
  A.act = (t) => {
    // he is not doing anything
    if (n >= 9) return void (A.o.st = t % 50 > 26 ? 'kneel' : 'idle');
    A.a = A.home.a + 0.35 * sin(t * 0.27);
  };
};
const gone0 = P0.gone;
P0.gone = function (k, [x, z]) {
  if (!['clay', 'clock', 'grower', 'onion', 'joiner'].includes(k)) return gone0.call(this, k, [x, z]);
  const M = this.M;
  x *= 0.9;
  z *= 0.9;
  if (k === 'clay') {
    this.put(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 26), M.stone, x, 0.0, z, { sh: false });
    this.put(potGeo(1), ink(0x6f9cff), x + 0.15, 0.04, z, { s: 0.75, r: [0, 0, 0.06] });
  } else if (k === 'clock') {
    // where she stood. The shadow has not moved
    for (const [a, b] of [[0, 0.6], [-0.6, -0.4], [0.6, -0.4]]) this.put(ball(0.16, 10, 7), M.gold, x + a, 0.03, z + b, { s: [1, 0.5, 1] }); // prettier-ignore
    this.put(new THREE.BoxGeometry(0.12, 0.02, 1.4), M.ink, x + 0.5, 0.015, z + 0.9, { r: [0, 0.5, 0], sh: false, out: false });
  } else if (k === 'grower') {
    this.put(lathe([[0, 0], [0.4, 0], [0.55, 0.6], [0.66, 0.62], [0.66, 0.8], [0, 0.72]], 16), ink(0xe0603c), x, 0, z);
    this.put(new THREE.ConeGeometry(0.05, 0.8, 5), ink(0x2a8a50), x, 1.1, z, { sh: false });
    for (const e of [-1, 1]) this.put(ball(0.2, 9, 6), ink(0x3fae5a), x + e * 0.2, 1.45, z, { s: [1.3, 0.3, 0.7], r: [0, 0, e * 0.5], sh: false }); // prettier-ignore
  } else if (k === 'onion') {
    // a coat, folded, and a dry patch
    for (let i = 0; i < 3; i++) this.put(new THREE.BoxGeometry(0.9 - i * 0.08, 0.12, 0.6), ink(i % 2 ? 0xffd487 : 0xf4a63c), x, 0.07 + i * 0.12, z, { r: [0, 0.1 * i, 0] }); // prettier-ignore
    for (let i = 0; i < 3; i++) this.put(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10), M.red, x - 0.2 + i * 0.2, 0.39, z + 0.1, { sh: false }); // prettier-ignore
  } else {
    for (let i = 0; i < 4; i++) this.put(new THREE.BoxGeometry(1.9 - i * 0.2, 0.12, 0.34), ink(i % 2 ? 0xffdc96 : 0xe9ab62), x, 0.06 + i * 0.12, z, { r: [0, 0.07 * (i - 1), 0] }); // prettier-ignore
    this.put(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6), ink(0x2f9a7a), x + 0.2, 0.52, z, { r: [0, 0.5, PI / 2], sh: false });
  }
  this.trace.push({ k, x, z });
}; // prettier-ignore
// things he has made since you were last here. n: how many of them
export function made(sh, n, L) {
  const M = sh.M,
    pine = ink(0xffdc96, { shade: 0xc0703c }),
    at = sh.tall
      ? [[-2.6, -9.0], [3.0, 7.0], [-2.4, 13.4], [5.6, -9.3], [-6.4, 7.0], [2.2, -1.2]]
      : [[-8.7, -7.3], [-1.0, -3.0], [7.6, 7.6], [1.5, -5.6], [-8.3, -3.0], [7.3, -7.0]]; // prettier-ignore
  const thing = (i, r, h) => sh.thing({ id: 'made' + i, x: at[i][0], z: at[i][1], r, reach: 1.5, h, name: () => L[i][0], desc: () => L[i][1], verb: () => '' }); // prettier-ignore
  const P = (g, x, y, z, o) => sh.put(g, pine, x, y, z, o);
  for (let i = 0; i < min(n, 6); i++) {
    const [x, z] = at[i];
    if (i === 0) {
      for (const e of [-0.7, 0.7]) P(new THREE.BoxGeometry(0.12, 1.7, 0.4), x + e, 0.85, z);
      for (const y of [0.55, 1.1, 1.65]) P(new THREE.BoxGeometry(1.7, 0.1, 0.5), x, y, z);
      [M.red, M.cream, M.teal, M.gold].forEach((m, j) => sh.put(ball(0.13, 9, 7), m, x - 0.45 + j * 0.3, 0.72 + (j % 2) * 0.55, z, { sh: false })); // prettier-ignore
      thing(i, 0.6, 2.2);
    } else if (i === 1) {
      P(new THREE.BoxGeometry(2.2, 0.14, 0.7), x, 0.62, z);
      for (const e of [-0.85, 0.85]) P(new THREE.BoxGeometry(0.14, 0.6, 0.6), x + e, 0.3, z);
      thing(i, 0.7, 1.4);
    } else if (i === 2) {
      for (const e of [-0.9, 0.9]) P(new THREE.BoxGeometry(0.16, 1.4, 0.16), x + e, 0.7, z);
      for (const y of [0.45, 0.95]) P(new THREE.BoxGeometry(1.7, 0.11, 0.08), x, y, z);
      for (let j = 0; j < 5; j++) P(new THREE.BoxGeometry(0.14, 0.95, 0.06), x - 0.6 + j * 0.3, 0.7, z + 0.05, { sh: false });
      thing(i, 0.7, 2);
    } else if (i === 3) {
      P(new THREE.BoxGeometry(1.0, 0.22, 0.6), x, 0.11, z);
      thing(i, 0.4, 1);
    } else if (i === 4) {
      P(new THREE.CylinderGeometry(0.07, 0.09, 1.5, 7), x, 0.75, z);
      P(new THREE.BoxGeometry(0.9, 0.08, 0.9), x, 1.52, z);
      for (const [a, b] of [[-0.42, 0], [0.42, 0], [0, 0.42], [0, -0.42]]) P(new THREE.BoxGeometry(a ? 0.06 : 0.9, 0.12, a ? 0.9 : 0.06), x + a, 1.6, z + b, { sh: false }); // prettier-ignore
      thing(i, 0.3, 2.2);
    } else {
      P(new THREE.BoxGeometry(0.9, 0.62, 0.7), x, 0.31, z);
      sh.put(new THREE.BoxGeometry(0.62, 0.16, 0.02), M.red, x, 0.34, z + 0.36, { sh: false, out: false });
      thing(i, 0.55, 1.3);
    }
  }
}

// ---------------------------------------------------------------- going down
const inks = {},
  mat = (c, o) => inks[c + JSON.stringify(o || 0)] || (inks[c + JSON.stringify(o || 0)] = ink(c, o));
Object.assign(FIN, {
  // every pot he has ever put on a shelf
  clay(e, p, q) {
    this.A.play('fin', { k: 'abbot' });
    const G = [0, 1, 2].map(potGeo);
    this.drops(
      22,
      3,
      (i) => part(G[i % 3], mat(POTS[i % 5]), { s: 0.62 + 0.22 * (i % 3) }),
      (i) => {
        const a = (i / 22) * TAU * 2,
          r = 2.1 + (i % 5) * 0.95;
        return { p: V(q.x + sin(a) * r, 7 + (i % 4), q.z + cos(a) * r * 0.72 - 0.6), v: V(0, -2, 0), w: V(2 * sin(i), 1.5, 2 * cos(i)), g: 13, r: 0.1, hops: 1, at: 0.06 * i }; // prettier-ignore
      },
      (d) => {
        if (d.n > 1) return;
        this.A.play('lid', { n: floor(random() * 8) });
        this.fx.burst(d.o.position.x, 0.2, d.o.position.z, 5, 0, TAU, 4, POTS[floor(random() * 5)], { up: 4, s: 0.1, T: 0.6 });
      },
    );
    this.later(() => this.fx.ring(q.x, q.z, 0.5, 6, 0.9, 0x5f84ea, 0.5), 200);
  },
  // she strikes. All of them
  clock(e, p, q) {
    this.A.play('fin', { k: 'lamp' });
    const n = 12;
    this.prop(
      2.9,
      (g) => {
        for (let i = 0; i < n; i++) g.add(part(merge([box(i % 3 ? 0.16 : 0.3, i % 3 ? 0.62 : 0.95, 0.12)]), mat(i % 3 ? 0xfff4dc : 0xffc93d, { gloss: 0.93 }), { sh: false })); // prettier-ignore
      },
      (t, dt, g) =>
        g.children.forEach((s, i) => {
          const a = (i / n) * TAU,
            u = ease((t - 0.08 - i * 0.12) / 0.16),
            o = ease((t - 2.2 - i * 0.02) / 0.4);
          s.position.set(q.x + sin(a) * (3.1 * u + o * 6), 2.5 + cos(a) * (2.4 * u + o * 3), q.z - 1.6);
          s.rotation.z = -a;
          s.scale.setScalar(max(0.001, u * (1 - o) * (1 + 0.5 * max(0, 1 - abs(t - 0.2 - i * 0.12) * 9))));
        }),
    );
    for (let i = 0; i < n; i++) {
      this.later(
        () => {
          this.A.play('gong');
          this.fx.ring(q.x, q.z, 0.4, 2 + i * 0.35, 0.4, 0xffc93d, 0.24);
        },
        90 + i * 120,
      );
    }
  },
  // all of it, at once, and it is not even spring
  grower(e, p, q) {
    this.A.play('fin', { k: 'reed' });
    const n = 26,
      st = new THREE.CylinderGeometry(0.05, 0.07, 1, 6).translate(0, 0.5, 0),
      pt = merge([0, 1, 2, 3, 4, 5, 6].map((i) => ball(0.2, 8, 6).scale(0.6, 1.25, 0.3).translate(0, 0.26, 0).rotateZ((i / 7) * TAU))), // prettier-ignore
      md = ball(0.15, 10, 8);
    this.prop(
      3.1,
      (g) => {
        for (let i = 0; i < n; i++) {
          const s = new THREE.Group();
          s.add(part(st, mat(0x2a8a50), {}));
          const h = new THREE.Group();
          h.add(part(pt, mat([0xff7a2f, 0xffd23d, 0xffffff, 0xe2508c, 0x8a6cf0][i % 5]), { sh: false }), part(md, mat(0x5a2440), { p: [0, 0, 0.05], sh: false })); // prettier-ignore
          s.add(h);
          g.add(s);
        }
      },
      (t, dt, g) =>
        g.children.forEach((s, i) => {
          if (!s.children.length) return;
          const a = PI + (i / (n - 1) - 0.5) * 4.4,
            r = 1.9 + (i % 4) * 0.85,
            u = ease((t - 0.05 - (i % 13) * 0.05) / 0.4),
            hh = (1.2 + 0.32 * ((i * 7) % 5)) * u;
          s.position.set(q.x + sin(a) * r * 1.35, -0.1 - 3 * ease((t - 2.7) / 0.3), q.z + cos(a) * r * 0.9);
          s.children[0].scale.set(u, max(0.01, hh), u);
          s.children[1].position.set(0.05 * sin(t * 3 + i), hh, 0);
          s.children[1].rotation.set(-0.3, 0, 0.2 * sin(t * 2 + i));
          s.children[1].scale.setScalar(max(0.01, u * (1 + 0.25 * sin(u * PI))));
        }),
    );
    for (let i = 0; i < 8; i++) this.later(() => this.A.play('lid', { n: 7 - i }), 80 + i * 70);
  },
  // it all comes out, and goes up, and then it comes down on everybody
  onion(e, p, q) {
    this.A.play('fin', { k: 'moth' });
    const tr = lathe([[0, 0], [0.13, 0.08], [0.15, 0.16], [0.09, 0.3], [0, 0.48]], 12), // prettier-ignore
      ct = lathe([[0.16, 1.0], [0.42, 0.8], [0.72, 0.3], [0.62, 0]], 12); // prettier-ignore
    this.drops(
      3,
      3,
      (i) => part(ct, mat([0xf4a63c, 0xe2508c, 0xf4ffd8][i], { side: THREE.DoubleSide }), {}),
      (i) => ({ p: V(q.x, 1.4, q.z), v: V((i - 1) * 2.6, 9 + i, -0.6), w: V(1, 2, 3 - i), g: 7, drag: 1.1, sway: 1.6, r: 0.2, hops: 0, at: 0.05 + i * 0.12 }), // prettier-ignore
    );
    this.drops(
      34,
      3,
      (i) => part(tr, mat(0x7fd8ff, { shade: 0x3a7ad0, rim: 0xffffff, gloss: 0.9 }), { sh: false, s: 0.8 + (i % 3) * 0.35 }),
      (i) => {
        const a = i * 2.4,
          r = 0.9 * Math.sqrt(i);
        return { p: V(q.x + sin(a) * r, 8 + (i % 5) * 0.8, q.z + cos(a) * r * 0.7), v: V(0, -3, 0), w: V(0, 0, 0), g: 15, r: 0, hops: 0, at: 0.7 + 0.035 * i }; // prettier-ignore
      },
      (d) => d.n < 2 && (this.fx.ring(d.o.position.x, d.o.position.z, 0.1, 0.8, 0.4, 0x7fd8ff, 0.1), random() < 0.3 && this.A.play('pop')), // prettier-ignore
    );
  },
  // one more, and one more, and one more, and then there is not one
  joiner(e, p, q) {
    this.A.play('fin', { k: 'puppet' });
    const n = 11,
      g0 = box(2.3, 0.2, 0.9);
    this.prop(
      3.2,
      (g) => {
        for (let i = 0; i < n; i++) g.add(part(g0, mat(i % 2 ? 0xffdc96 : 0xf2c07a, { shade: 0xb0603c }), { sh: i < 3 }));
      },
      (t, dt, g) =>
        g.children.forEach((s, i) => {
          const at = 0.05 + i * 0.13,
            u = ease((t - at) / 0.14),
            a = -1.15 + i * 0.23;
          s.position.set(q.x + sin(a) * 4.4, 0.1 + i * 0.42 + 5 * (1 - u) - 7 * ease((t - 2.75) / 0.4), q.z - 0.4 - cos(a) * 2.6);
          s.rotation.set(0, -a * 0.8, (1 - u) * 0.6);
          s.scale.setScalar(t > at ? 1 : 0.001);
        }),
    );
    for (let i = 0; i < n; i++)
      this.later(
        () => {
          this.A.play('knock');
          this.world.impact(q.x, q.z, 0.25);
        },
        170 + i * 130,
      );
    this.later(() => this.A.play('gong'), 1750);
  },
});
Object.entries({ clay: 0.05, clock: -1.5, grower: 0.4, onion: 0.9, joiner: -0.72 }).forEach(([k, a]) => (FIN[k].a = a));

// ---------------------------------------------------------------- on you
MUTE.clay = (y) => {
  // somebody has poured a glaze over you, and given you something to be picked up by
  const S = y.S,
    H = y.head,
    gl = y.m(0x2f5fe0, { shade: 0x1a2a8a, rim: 0xb8d0ff, gloss: 0.9 }),
    cl = y.m(0xe8774c, { shade: 0x8a2a4a, rim: 0xffd0a8, gloss: 0.95 }),
    g = new THREE.SphereGeometry(0.6 * S, 36, 9, 0, TAU, 0, 0.95),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i)),
      v = clamp((0.6 * S - p.getY(i)) / (0.26 * S), 0, 1.2),
      d = 0.13 * max(0, sin(a * 5 + 0.7)) ** 2 + 0.08 * max(0, sin(a * 3 + 2)) ** 3;
    p.setXYZ(i, p.getX(i) * (1 + d * v * 0.4), p.getY(i) * 1.12 - d * v * v * 1.5 * S, p.getZ(i) * (1 + d * v * 0.4));
  }
  g.computeVertexNormals();
  y.add(g, gl, { to: H, p: [0, 0.08 * S, -0.1 * S], r: [-0.16, 0, 0], sh: false });
  y.add(new THREE.TorusGeometry(0.27 * S, 0.075 * S, 9, 20, PI * 1.25).rotateZ(-PI * 0.62), cl, { to: H, p: [0.58 * S, 0.12 * S, -0.16 * S], r: [0, 0.3, 0] }); // prettier-ignore
};
MUTE.clock = (y) => {
  // two bells and a hammer, and something behind that goes from side to side
  const S = y.S,
    H = y.head,
    br = y.m(0xffc93d, { shade: 0xb5602b, rim: 0xfff0b0, gloss: 0.92 }),
    wd = y.m(0xd02a62, { shade: 0x64104e }),
    g = new THREE.Group();
  g.position.set(0, 0.64 * S, -0.12 * S);
  H.add(g);
  const bell = lathe([[0, 0.2], [0.13, 0.17], [0.19, 0.05], [0.23, 0], [0, 0.0]], 18); // prettier-ignore
  for (const k of [-1, 1]) g.add(part(bell, br, { p: [0.21 * k * S, 0.1 * S, 0], r: [0, 0, -0.42 * k], s: S }));
  const hm = part(merge([cyl(0.02, 0.02, 0.32, 6, 0, 0.16, 0), ball(0.06, 9, 7).translate(0, 0.33, 0)]), wd, { s: S });
  g.add(hm);
  const pd = new THREE.Group();
  y.g.add(pd);
  pd.position.set(0, 1.25 * S, -0.72 * S);
  pd.add(part(cyl(0.025, 0.025, 0.62, 6, 0, -0.31, 0), br, { s: S }), part(ball(0.2, 16, 11).scale(1, 1, 0.45), br, { p: [0, -0.66 * S, 0], s: S })); // prettier-ignore
  (y.late = y.late || []).push((q) => {
    const b = sin(y.t * 5.15);
    pd.rotation.set(0.42, 0, 0.62 * b);
    pd.position.y = 1.25 * S - (q.low || 0) * 0.8;
    hm.rotation.z = 0.5 * b;
  });
};
MUTE.grower = (y) => {
  // one in a glass, and one that did not wait to be put in one
  const S = y.S,
    H = y.head,
    gr = y.m(0x3fae5a, { shade: 0x14584a, rim: 0xc8ffb0, gloss: 0.95 }),
    cr = y.m(0xfff4e0, { shade: 0xc99ab8 }),
    tc = y.m(0xe0603c, { shade: 0x7a2246 }),
    g = new THREE.Group();
  g.position.set(0, 0.42 * S, -0.5 * S);
  g.rotation.set(-0.7, 0, 0);
  g.scale.setScalar(S);
  H.add(g);
  const rib = [];
  for (let i = 0; i < 4; i++) rib.push(new THREE.TorusGeometry(0.35, 0.028, 5, 16, PI).rotateY((i / 4) * PI));
  rib.push(new THREE.TorusGeometry(0.27, 0.022, 5, 20).rotateX(PI / 2).translate(0, 0.22, 0), ball(0.06, 8, 6).translate(0, 0.38, 0)); // prettier-ignore
  g.add(part(merge(rib), cr, { sh: false }), part(new THREE.TorusGeometry(0.36, 0.06, 7, 22).rotateX(PI / 2), tc, {}));
  g.add(part(merge([0, 1, 2, 3, 4].map((i) => ball(0.15, 9, 6).scale(1, 0.75, 0.5).rotateX(-0.7).translate(0, 0.1, 0.12).rotateY((i / 5) * TAU))), gr, { sh: false })); // prettier-ignore
  const st = y.strands(1, 14, 6, gr),
    lag = tipLag(),
    lf = [-1, 1].map((k) => {
      const b = part(
        ball(0.2 * S, 11, 7)
          .scale(1.25, 0.22, 0.7)
          .translate(0.2 * S * k, 0, 0),
        gr,
        {},
      );
      y.w.add(b);
      b.k = k;
      return b;
    }),
    A = V(),
    B = V(),
    D = V();
  (y.late = y.late || []).push((q, dt) => {
    const d = q.low || 0;
    y.L(0.24 * S, (1.78 - d) * S, 0.02, A);
    y.L(0.3 * S, (2.1 - d) * S, 0.02, B);
    y.L((0.36 + 0.05 * sin(y.t * 1.8)) * S, (2.42 - d) * S, 0.1 * S, D);
    const p = follow(lag, D.x, D.y, D.z, 10, dt);
    limb(st, 0, A, B, B, p, 0.06 * S, 0.04 * S, { curl: 0 });
    st.done();
    lf.forEach((b) => {
      b.position.copy(p);
      b.rotation.set(0.1 * sin(y.t * 2), y.a, b.k * (0.45 + 0.12 * sin(y.t * 1.6 + b.k)), 'YXZ');
    });
  });
};
MUTE.onion = (y) => {
  // a collar, some greens, and there is something in your eye
  const S = y.S,
    H = y.head,
    vc = y.m(0xffffff, { vc: 1, shade: 0xd8644a, rim: 0xfff0c0, gloss: 0.97, side: THREE.DoubleSide }),
    gr = y.m(0x5fc24a, { shade: 0x14604a, rim: 0xe0ffb0, gloss: 0.95 }),
    a = C(0xf4a63c),
    b = C(0xffd487),
    c = C(0xe2508c),
    L = [];
  for (const [n, r, l, t] of [[11, 0.42, 0.42, 0.25], [9, 0.36, 0.34, 0.75]])
    for (let i = 0; i < n; i++) L.push(vcol(new THREE.ConeGeometry(0.16, l, 5).scale(1, 1, 0.22).translate(0, l * 0.42, 0).rotateX(2.05 - t * 0.45).translate(0, t * 0.1, r).rotateY(((i + t) / n) * TAU), () => (t > 0.5 ? c : i % 2 ? a : b))); // prettier-ignore
  const g = merge(L),
    K = new Float32Array(g.attributes.position.count * 3);
  let o = 0;
  L.forEach((q) => (K.set(q.attributes.aC.array, o), (o += q.attributes.aC.array.length)));
  g.setAttribute('aC', new THREE.BufferAttribute(K, 3));
  const col = y.add(g, vc, { p: [0, 1.1 * S, 0.02], s: [S * 1.5, S * 1.2, S * 1.5] });
  const st = y.strands(3, 16, 6, gr),
    lg = [0, 1, 2].map(tipLag),
    A = V(),
    B = V(),
    D = V(),
    N = V(),
    te = y.add(lathe([[0, 0], [0.055, 0.03], [0.065, 0.07], [0.04, 0.13], [0, 0.2]], 10), y.m(0x7fd8ff, { shade: 0x3a7ad0, rim: 0xffffff, glow: 0.3 }), { to: H, sh: false, s: S }); // prettier-ignore
  (y.late = y.late || []).push((q, dt) => {
    const d = q.low || 0;
    col.position.y = 1.1 * S - d * 0.62;
    for (let i = 0; i < 3; i++) {
      const k = (i / 3) * TAU + 0.5;
      y.L(0.08 * sin(k) * S, (1.84 - d) * S, (-0.08 + 0.08 * cos(k)) * S, A);
      y.L(0.16 * sin(k) * S, (2.2 - d) * S, (-0.08 + 0.16 * cos(k)) * S, B);
      y.L((0.44 * sin(k) + 0.04 * sin(y.t * 2 + i)) * S, (2.38 - d) * S, (-0.08 + 0.44 * cos(k)) * S, D);
      const p = follow(lg[i], D.x, D.y, D.z, 10, dt);
      N.subVectors(p, A).setY(-1.4).normalize();
      limb(st, i, A, B, B, p, 0.075 * S, 0.035 * S, { n: N, curl: 0.13 * S, w: 2.8, k: 0.72 });
    }
    st.done();
    const u = (y.t * 0.4) % 1;
    te.position.set(0.36 * S, (-0.06 - u * u * 0.4) * S, (0.55 + 0.05 * u) * S);
    te.scale.setScalar(S * min(1, u * 6) * (u > 0.9 ? (1 - u) * 10 : 1));
  });
};
MUTE.joiner = (y) => {
  // a pencil, for later, and a tail that says how long it is
  const S = y.S,
    H = y.head,
    vc = y.m(0xffffff, { vc: 1, shade: 0xc0622a, rim: 0xfffbd0, gloss: 0.97 }),
    br = y.m(0xf2a93a, { shade: 0x9a4a2a, gloss: 0.9 }),
    y0 = C(0xffd84a),
    y1 = C(0x241038);
  const slat = (L) => {
    const Q = [vcol(box(0.17, L, 0.05, 0, L / 2, 0), () => y0)];
    for (let i = 1; i < 6; i++) for (const k of [-1, 1]) Q.push(vcol(box(i % 2 ? 0.06 : 0.1, 0.016, 0.01, -0.03, (i / 6) * L, k * 0.027), () => y1)); // prettier-ignore
    const g = merge(Q),
      K = new Float32Array(g.attributes.position.count * 3);
    let o = 0;
    Q.forEach((q) => (K.set(q.attributes.aC.array, o), (o += q.attributes.aC.array.length)));
    g.setAttribute('aC', new THREE.BufferAttribute(K, 3));
    const p = part(g, vc, { s: S });
    y.w.add(p);
    return p;
  };
  const T = [0.5, 0.46, 0.42].map((l) => ({ m: slat(l), l: l * S, p: part(cyl(0.085, 0.085, 0.09, 12).rotateX(PI / 2), br, { s: S }) })),
    A = V(),
    B = V();
  T.forEach((q) => y.w.add(q.p));
  y.add(cyl(0.045, 0.045, 0.85, 6), y.m(0x2f9a7a, { shade: 0x145a5a }), { to: H, p: [0.42 * S, 0.34 * S, -0.02], r: [1.15, 0, -0.32], s: S });
  y.add(new THREE.ConeGeometry(0.045, 0.14, 6), y.m(0xffe2b8), { to: H, p: [0.565 * S, 0.54 * S, 0.44 * S], r: [1.15, 0, -0.32], s: S, sh: false }); // prettier-ignore
  let f = 0.7;
  (y.late = y.late || []).push((q, dt) => {
    // it unfolds when you go anywhere fast
    const go = ['dash', 'reed', 'leap', 'atk'].includes(q.st);
    f = damp(f, go ? 0.12 : 0.72 + 0.14 * sin(y.t * 1.7), go ? 22 : 7, dt);
    let py = (0.62 - (q.low || 0) * 0.7) * S,
      pz = -0.5 * S,
      px = 0;
    T.forEach((o, i) => {
      y.L(px, py, pz, A);
      const a = 1.25 + (i % 2 ? -1 : 1) * f;
      px += 0.05 * sin(y.t * 2 + i) * S;
      py += cos(a) * o.l;
      pz -= sin(a) * o.l;
      y.L(px, max(0.05, py), pz, B);
      between(o.m, A, B, PI / 2);
      o.p.position.copy(A);
      o.p.rotation.set(0, y.a + PI / 2, 0);
    });
  });
}; // prettier-ignore
void lerp;
void bladeGeo;

// ---------------------------------------------------------------- what they gave you for doing what they asked (upperwants.js)
Object.assign(LIKES, { sundial: [0.12, 0.86, 0.5], washing: [-0.3, 0.5, 1.2] });
const thing = (sh, id, x, z, r, h) => sh.thing({ id, x, z, r, reach: 1.5, h, name: () => PLACES[id].name, desc: () => PLACES[id].desc, verb: () => '' }); // prettier-ignore
HERE.sundial = (sh, G, id) => {
  const [x, z] = stand(sh, id),
    M = sh.M;
  sh.put(lathe([[0, 0], [0.42, 0], [0.42, 0.12], [0.2, 0.2], [0.16, 0.8], [0.34, 0.92], [0.5, 0.94], [0.5, 1.04], [0, 1.04]], 18), M.stone, x, 0, z); // prettier-ignore
  sh.put(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 22), M.gold, x, 1.05, z, { sh: false });
  for (let i = 0; i < 7; i++) sh.put(new THREE.BoxGeometry(0.035, 0.02, 0.1), M.ink, x + 0.36 * sin(-1.6 + i * 0.53), 1.075, z + 0.36 * cos(-1.6 + i * 0.53), { r: [0, -1.6 + i * 0.53, 0], sh: false, out: false }); // prettier-ignore
  sh.put(new THREE.ConeGeometry(0.16, 0.42, 3), M.red, x, 1.24, z - 0.06, { s: [0.22, 1, 1], sh: false });
  thing(sh, id, x, z, 0.5, 1.8);
};
HERE.washing = (sh, G, id) => {
  const [x, z] = stand(sh, id),
    M = sh.M,
    L = [];
  for (const k of [-1, 1]) sh.put(new THREE.CylinderGeometry(0.06, 0.08, 2.3, 7), M.cream, x + k * 1.35, 1.1, z);
  sh.put(new THREE.CylinderGeometry(0.018, 0.018, 2.7, 5), M.ink, x, 2.12, z, { r: [0, 0, PI / 2], sh: false, out: false });
  const coat = lathe([[0.1, 0.95], [0.26, 0.8], [0.46, 0.3], [0.4, 0]], 10); // prettier-ignore
  [0xf4a63c, 0xe2508c, 0xffd487, 0xf4ffd8].forEach(
    (c, i) =>
    L.push(sh.put(coat, ink(c, { side: THREE.DoubleSide, shade: C(c).lerp(C(0x9a2a5a), 0.5).getHex() }), x - 0.93 + i * 0.62, 1.15, z, { s: [0.78, 1, 0.34], dyn: 1 })), // prettier-ignore
  );
  sh.run.push((t) => L.forEach((m, i) => (m.rotation.x = 0.13 * sin(t * 1.5 + i * 0.9))));
  thing(sh, id, x, z, 1.2, 2.7);
};
const on = (y, p, r, L) => {
  const g = new THREE.Group();
  g.position.set(...p).multiplyScalar(y.S);
  g.rotation.set(...r);
  g.scale.setScalar(y.S);
  L.forEach((m) => g.add(m));
  y.head.add(g);
};
DRESS.saucer = (y) =>
  on(y, [0.06, 0.66, -0.16], [-0.24, 0, -0.2], [
    part(lathe([[0, 0], [0.2, 0], [0.24, 0.04], [0.5, 0.13], [0.52, 0.17], [0.24, 0.09], [0, 0.08]], 22), y.m(0x6f9cff, { shade: 0x2a3a9a, rim: 0xffffff, gloss: 0.93, side: THREE.DoubleSide }), {}), // prettier-ignore
    part(new THREE.TorusGeometry(0.4, 0.022, 5, 24).rotateX(PI / 2), y.m(0xfff0dc), { p: [0, 0.125, 0], sh: false, out: false }),
  ]); // prettier-ignore
DRESS.daisy = (y) => {
  const w = y.m(0xffffff, { shade: 0xc99ad8 });
  on(y, [-0.42, 0.12, 0.36], [-0.2, -0.85, 0.1], [
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => part(ball(0.1, 8, 5), w, { p: [0.16 * sin((i / 8) * TAU), 0.16 * cos((i / 8) * TAU), 0], s: [0.72, 1.25, 0.4], r: [0, 0, -(i / 8) * TAU], sh: false })), // prettier-ignore
    part(ball(0.1, 10, 7), y.m(0xffc22f, { shade: 0xc0602a }), { p: [0, 0, 0.03], s: [1, 1, 0.6], sh: false }),
    part(ball(0.12, 8, 5), y.m(0x2a8a50), { p: [-0.2, -0.2, -0.04], s: [1.4, 0.7, 0.3], r: [0, 0, 0.7], sh: false }),
  ]); // prettier-ignore
};
DRESS.belt = (y) => {
  // round the only part of you there is a round of
  const S = y.S,
    lt = y.m(0xa8582c, { shade: 0x5a2038, rim: 0xffc890 }),
    b = y.add(new THREE.TorusGeometry(0.73, 0.085, 8, 30).rotateX(PI / 2), lt, { p: [0, 0.86 * S, 0], s: [S, S * 1.3, S] }),
    k = [
      part(box(0.26, 0.22, 0.08), y.m(0xffc93d, { gloss: 0.92 }), { p: [0, 0, 0.75], sh: false }),
      part(box(0.26, 0.34, 0.16), lt, { p: [0.62, -0.16, 0.26], r: [0, 1.1, 0] }),
      part(cyl(0.035, 0.035, 0.42, 6), y.m(0x2f9a7a), { p: [0.6, 0.12, 0.28], r: [0.1, 0, 0.12], sh: false }),
      part(new THREE.TorusGeometry(0.12, 0.03, 6, 12), lt, { p: [-0.64, -0.14, 0.22], r: [0, -1.1, 0], sh: false }), // the loop
    ];
  k.forEach((m) => b.add(m));
  (y.late = y.late || []).push((q) => (b.position.y = 0.86 * S - (q.low || 0) * 0.5));
};
