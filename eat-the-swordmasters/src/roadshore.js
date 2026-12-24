// What people from the coast are like when they are not fighting you: where they live on the shore, what they do there, what is left if
// you ate them, how they go down, how they sound, and what they turn into on you. All of it added to the tables that already exist.
import * as THREE from 'three';
import { C, V, ink, part, Strands, Feet, ball, lathe, bladeGeo, clamp, damp, lerp, TAU } from './gfx.js';
import { LAY, SIZE, TALL, WIDE, Shore } from './shore.js';
import { TALL as SEE } from './see.js';
import { VOICES, LEVEL } from './babble.js';
import { FIN } from './payoff.js';
import { MAT } from './audio.js';
import { MUTE, INKCOL, tipLag, follow } from './rigs.js';
import { PART } from './growth.js';
import { LIKES, HERE, DRESS } from './keepsakes.js';
import { PLACES } from './wants.js';
const { sin, cos, PI, max, min, random, hypot } = Math;
const ease = (u) => ((u = clamp(u, 0, 1)), u * u * (3 - 2 * u));

Object.assign(LAY.wide, { horse: [-5.7, 8.0], pen: [1.0, 7.0], house: [9.4, -8.7], raft: [9.1, 7.2], rest: [14.6, -5.4] });
Object.assign(LAY.tall, { horse: [2.9, 13.9], pen: [-0.9, 11.4], house: [-6.7, -12.6], raft: [6.3, 11.6], rest: [6.2, -15.2] });
Object.assign(SIZE, { horse: 0.6, pen: 0.66, house: 0.72, rest: 0.7 });
Object.assign(TALL, { horse: 4.6, pen: 3.6, house: 6.6, rest: 4.6 });
Object.assign(WIDE, { horse: 1.0, pen: 1.3, house: 1.4, rest: 2 });
Object.assign(SEE, { horse: 3.6, pen: 2.6, house: 5.4, rest: 4.4, moor: 2.2, brolly: 2.1, bellow: 2.2 });
Object.assign(MAT, { hop: 'reed', brolly: 'paper', splice: 'string', moor: 'bell', skim: 'jelly', bellow: 'puff', limp: 'shell', ditto: 'glass', horse: 'shell', pen: 'shell', house: 'wood', rest: 'jelly' }); // prettier-ignore
Object.assign(PART, { horse: 'Her saddle', pen: 'His claw', house: 'Her window' });
Object.assign(VOICES, {
  horse: { f: 392, r: 13.0, w: 'sawtooth', sz: 1.3, rng: 8, q: 6, k: 'air', x: 'shake' }, // out of breath, always
  pen: { f: 147, r: 8.8, w: 'triangle', sz: 0.88, rng: 3, q: 8, k: 'clack', x: 'tube' }, // through the moustache
  house: { f: 226, r: 9.2, w: 'triangle', sz: 0.92, rng: 6, q: 4, k: 'wet', x: 'hollow' }, // from another room
  rest: { f: 104, r: 6.4, w: 'sine', sz: 0.7, rng: 5, q: 3, k: 'wet', x: 'crowd' }, // a great many, very quietly
});
Object.assign(LEVEL, { horse: 0.62, pen: 0.8, house: 0.62, rest: 0.22 });

// ---------------------------------------------------------------- at home
const P0 = Shore.prototype;
P0.own_horse = function (A, x, z) {
  // on guard, up and down the front, in case
  A.y = -0.05;
  A.a = A.home.a = 0.5;
  A.q.sword.visible = false;
  let dir = 1,
    wait = 2;
  const n = this.steps('horse'),
    len = this.tall ? 1.6 : 3.0;
  A.act = (t, dt) => {
    if (A.look != null || A.guest) return;
    if (n >= 9 && t % 40 > 22) return void (A.o.st = 'kneel'); // she has learned to lie down
    A.o.st = 'idle';
    if (wait > 0) {
      wait -= dt;
      A.a = 0.35 * sin(t * 0.7);
      return;
    }
    A.a = dir * 1.5;
    A.x += dir * dt * 2.2;
    if ((A.x - x) * dir > len) ((dir *= -1), (wait = 2.5 + random() * 3));
  };
};
P0.own_pen = function (A, x, z) {
  const M = this.M;
  A.a = A.home.a = 0.25;
  A.q.sword.visible = false;
  // a desk, and a box to post things in
  this.put(new THREE.BoxGeometry(1.9, 0.14, 0.85), M.wood, x + 1.9, 0.72, z + 0.25, { r: [0, -0.2, 0] });
  for (const k of [-0.75, 0.75]) this.put(new THREE.BoxGeometry(0.14, 0.72, 0.6), M.wood, x + 1.9 + k, 0.36, z + 0.25 + k * 0.2, { r: [0, -0.2, 0] }); // prettier-ignore
  const n = min(9, 2 + this.steps('pen'));
  for (let i = 0; i < n; i++) this.put(new THREE.BoxGeometry(0.5, 0.06, 0.34), i % 3 === 1 ? M.pink : M.cream, x + 1.55 + 0.03 * sin(i * 3), 0.83 + i * 0.065, z + 0.2, { r: [0, 0.2 * sin(i * 2), 0], sh: false }); // prettier-ignore
  this.put(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 9), M.blue, x + 2.35, 0.87, z + 0.1, { sh: false });
  this.solid.push({ x: x + 1.9, z: z + 0.25, r: 0.7 });
  A.act = (t) => (A.a = A.home.a + 0.25 * sin(t * 0.33));
};
P0.own_house = function (A) {
  A.y = -0.35;
  A.a = A.home.a = this.tall ? 0.5 : -0.3;
  A.q.sword.visible = A.q.br.visible = false;
  A.o.full = this.c.n >= 6 || this.steps('house') >= 9;
  A.act = (t) => {
    A.a = A.home.a + 0.05 * sin(t * 0.4);
    if (random() < 0.1) this.fx.p(A.x + 0.35, A.top() * 0.86, A.z - 0.2, 0.3, 1.1, 0, 0xffffff, 0.13, 1.4, -0.5);
  };
};
const gone0 = P0.gone;
P0.gone = function (k, [x, z]) {
  if (!['horse', 'pen', 'house'].includes(k)) return gone0.call(this, k, [x, z]);
  const M = this.M;
  if (k === 'horse') {
    // four boots, in the right order, going nowhere
    const b = lathe([[0, 0], [0.24, 0], [0.27, 0.08], [0.2, 0.2], [0.16, 0.42], [0.22, 0.48], [0.14, 0.5], [0.1, 0.3], [0, 0.3]], 12); // prettier-ignore
    z = min(z, this.L.rz * 0.92);
    for (const [a, c] of [[-0.3, 0.4], [0.3, 0.45], [-0.3, -0.5], [0.34, -0.42]]) this.put(b, M.gold, x + a, 0, z + c, { s: 0.75 }); // prettier-ignore
  } else if (k === 'pen') {
    this.put(new THREE.BoxGeometry(1.9, 0.14, 0.85), M.wood, x, 0.72, z);
    for (const e of [-0.75, 0.75]) this.put(new THREE.BoxGeometry(0.14, 0.72, 0.6), M.wood, x + e, 0.36, z);
    this.put(new THREE.BoxGeometry(0.62, 0.02, 0.44), M.cream, x - 0.2, 0.81, z + 0.05, { r: [0, 0.2, 0], sh: false });
    this.put(new THREE.ConeGeometry(0.04, 0.6, 4), M.red, x + 0.25, 0.95, z, { r: [0, 0, 0.6], sh: false });
    this.solid.push({ x, z, r: 0.8 });
  } else {
    // the doorstep, the mat, and a pair of slippers
    x *= 0.86;
    z *= 0.86;
    this.put(new THREE.BoxGeometry(1.5, 0.26, 0.7), M.stone, x, 0.1, z);
    this.put(new THREE.BoxGeometry(1.2, 0.05, 0.6), M.red, x, 0.03, z + 0.75, { sh: false });
    for (const e of [-0.2, 0.2]) this.put(ball(0.17, 10, 7), M.pink, x + e, 0.3, z + 0.02, { s: [0.8, 0.55, 1.3] });
  }
  this.trace.push({ k, x, z });
};

// what they gave you for doing what they asked
Object.assign(LIKES, { flag: [-0.62, 0.86, 0.4], postbox: [0.5, 0.86, 0.5], bath: [0.1, 0.55, 1.1] });
export const stand = (sh, id) => {
  // the nearest clear bit of sand to where it would like to be
  const { rx, rz } = sh.L,
    [fx, fz, r] = LIKES[id];
  let b = [fx * rx, fz * rz],
    bs = 1e9;
  for (let i = 0; i < 140; i++) {
    const a = i * 2.4,
      d = 0.42 * Math.sqrt(i),
      x = fx * rx + sin(a) * d,
      z = fz * rz + cos(a) * d;
    let c = d + 90 * max(0, sh.edge(x, z) + r / rx - 0.95);
    for (const q of [...sh.solid, ...(sh.free || [])]) c += 9 * max(0, q.r + r + 0.6 - hypot(q.x - x, q.z - z));
    if (Math.abs(x) < 2 + r && z < 2) c += 40;
    if (c < bs) ((bs = c), (b = [x, z]));
  }
  return b;
};
const thing = (sh, id, x, z, r, h) => sh.thing({ id, x, z, r, reach: 1.5, h, name: () => PLACES[id].name, desc: () => PLACES[id].desc, verb: () => '' }); // prettier-ignore
HERE.flag = (sh, G, id) => {
  const [x, z] = stand(sh, id),
    M = sh.M;
  sh.put(new THREE.CylinderGeometry(0.06, 0.09, 4.4, 7), M.cream, x, 2.1, z);
  sh.put(ball(0.13, 9, 7), M.gold, x, 4.35, z, { sh: false });
  const f = sh.put(
    new THREE.PlaneGeometry(1.5, 0.9, 7, 1),
    ink(0xff6a70, { shade: 0x9a2460, side: THREE.DoubleSide }),
    x + 0.8,
    3.75,
    z,
    { dyn: 1 },
  );
  sh.run.push((t) => {
    const P = f.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) P.setZ(i, 0.16 * (P.getX(i) + 0.75) * sin(t * 5 + P.getX(i) * 4));
    P.needsUpdate = true;
    f.geometry.computeVertexNormals();
  });
  thing(sh, id, x, z, 0.25, 4.5);
};
HERE.postbox = (sh, G, id) => {
  const [x, z] = stand(sh, id),
    M = sh.M;
  sh.put(new THREE.CylinderGeometry(0.36, 0.36, 1.35, 16), M.red, x, 0.68, z);
  sh.put(ball(0.41, 14, 9), M.red, x, 1.36, z, { s: [1, 0.5, 1] });
  sh.put(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 16), M.ink, x, 0.1, z, { sh: false });
  sh.put(new THREE.BoxGeometry(0.4, 0.09, 0.06), M.ink, x, 1.08, z + 0.35, { sh: false, out: false });
  for (const k of [-1, 1]) sh.put(ball(0.045, 7, 5), M.glow, x + 0.09 * k, 1.08, z + 0.385, { sh: false, out: false });
  thing(sh, id, x, z, 0.42, 1.9);
};
HERE.bath = (sh, G, id) => {
  const [x, z] = stand(sh, id),
    M = sh.M;
  sh.put(lathe([[0, 0.1], [0.7, 0.12], [0.86, 0.5], [0.95, 0.86], [1.02, 0.88], [0.92, 0.8], [0.8, 0.5], [0, 0.3]], 20), ink(0xb9c4d8, { shade: 0x5a5f8a, gloss: 0.95, side: THREE.DoubleSide }), x, 0, z, { s: [1.25, 0.85, 0.85] }); // prettier-ignore
  sh.put(new THREE.CylinderGeometry(0.92, 0.92, 0.05, 20), M.teal, x, 0.6, z, { s: [1.22, 1, 0.82], sh: false, out: false });
  sh.put(ball(0.15, 9, 7), M.gold, x + 0.5, 0.72, z + 0.1, { s: [1.2, 0.8, 0.9], sh: false });
  sh.put(ball(0.1, 8, 6), M.gold, x + 0.66, 0.88, z + 0.1, { sh: false });
  for (let i = 0; i < 7; i++)
    sh.put(ball(0.13 + 0.05 * (i % 3), 8, 6), M.cream, x - 0.75 + i * 0.17, 0.68, z + 0.2 * sin(i * 2), { sh: false });
  sh.run.push((t) => random() < 0.12 && sh.fx.p(x + (random() - 0.5), 0.9, z, 0.1, 0.9, 0, 0xffffff, 0.12, 1.3, -0.4) && t);
  thing(sh, id, x, z, 1.05, 1.5);
};
const on = (y, p, r, L) => {
  const g = new THREE.Group();
  g.position.set(...p).multiplyScalar(y.S);
  g.rotation.set(...r);
  g.scale.setScalar(y.S);
  L.forEach((m) => g.add(m));
  y.head.add(g);
};
DRESS.rosette = (y) => {
  const r = y.m(0xff3b2f, { shade: 0x9a1440 }),
    c = y.m(0xfff1d8);
  on(
    y,
    [0.4, 0.34, 0.24],
    [-0.3, 0.75, 0.05],
    [
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => part(ball(0.085, 7, 5), r, { p: [0.17 * sin((i / 8) * TAU), 0.17 * cos((i / 8) * TAU), 0], s: [1, 1, 0.5], sh: false })), // prettier-ignore
      part(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 14), c, { r: [PI / 2, 0, 0], sh: false }),
      ...[-1, 1].map((k) =>
        part(new THREE.BoxGeometry(0.11, 0.42, 0.03), r, { p: [0.08 * k, -0.34, -0.01], r: [0, 0, 0.18 * k] }),
      ),
    ],
  );
};
DRESS.quill = (y) =>
  on(
    y,
    [-0.5, 0.3, 0.05],
    [0.9, 0.1, 0.55],
    [
      part(bladeGeo(0.85, 0.24, 0.1).scale(2, 1, 1), y.m(0x7de3ff, { shade: 0x2f5fb0 }), {}),
      part(new THREE.CylinderGeometry(0.025, 0.012, 0.45, 5), y.m(0xffc93d), { p: [0, -0.2, 0] }),
    ],
  );
DRESS.curlers = (y) => {
  const p = y.m(0xff7fb4, { shade: 0xa8205e }),
    c = y.m(0xfff1d8, { shade: 0xc9a0b8 });
  on(
    y,
    [0, 0.52, -0.22],
    [-0.5, 0, 0],
    [
      ...[-1, 0, 1].flatMap((i) => [0, 1].map((j) => part(new THREE.CylinderGeometry(0.13, 0.13, 0.34, 9), p, { p: [i * 0.3, 0.16 - j * 0.05 - Math.abs(i) * 0.1, 0.12 - j * 0.32], r: [0, 0, PI / 2 + i * 0.5] }))), // prettier-ignore
      ...[-1, 1].map((k) => part(new THREE.TorusGeometry(0.09, 0.02, 5, 10), c, { p: [k * 0.16, 0.3, 0.1], sh: false })),
    ],
  );
};

// ---------------------------------------------------------------- going down
const mat = (c, o) => ink(c, o);
Object.assign(FIN, {
  // everybody comes. It is not clear where they were
  horse(e, p, q) {
    this.A.play('fin', { k: 'horse' });
    const n = 7,
      d = q.x > 0 ? -1 : 1,
      flag = new THREE.PlaneGeometry(1.5, 0.95, 6, 1),
      pole = new THREE.CylinderGeometry(0.05, 0.06, 4.2, 6);
    const cols = [0xff6a70, 0xfff1d8, 0x17b3a4, 0xffc93d];
    this.prop(
      2.6,
      (g) => {
        for (let i = 0; i < n; i++) {
          const s = new THREE.Group();
          s.add(part(pole, mat(0x1f2f8f), { p: [0, 2.1, 0] }), part(flag, mat(cols[i % 4], { side: THREE.DoubleSide }), { p: [-0.78 * d, 3.6, 0] })); // prettier-ignore
          g.add(s);
        }
      },
      (t, dt, g) =>
        g.children.forEach((s, i) => {
          if (!s.children.length) return;
          // past behind her at a gallop, and round, and still
          const u = ease((t - i * 0.05) / 0.9);
          s.position.set(
            q.x + d * lerp(-15 - i * 1.6, (i - 3) * 1.35, u),
            0.25 * Math.abs(sin(t * 15 + i)) * (1 - u),
            q.z - 2.0 - (i % 2) * 0.5,
          );
          s.rotation.z = -d * 0.35 * (1 - u) + 0.05 * sin(t * 5 + i);
          s.children[1].rotation.y = 0.35 * sin(t * 7 + i);
        }),
    );
    for (let i = 0; i < 26; i++)
      this.later(
        () => this.fx.p(q.x + d * lerp(-13, 4, i / 26), 0.2, q.z - 1.8 + random(), -d * 3, 3, 0, 0xffffff, 0.2, 0.7, 5),
        i * 30,
      );
    this.later(() => this.A.play('gong'), 950);
  },
  // all of them, at once, to everybody
  pen(e, p, q) {
    this.A.play('fin', { k: 'moth' });
    const g0 = new THREE.BoxGeometry(0.62, 0.05, 0.44);
    this.drops(
      34,
      3.2,
      (i) => part(g0, mat([0xfffaf0, 0xffd9e4, 0xd8ecff, 0xffe9a8][i % 4]), { sh: i % 3 === 0 }),
      (i) => {
        const a = (i / 34) * TAU * 3;
        return {
          p: V(q.x + 0.5 * sin(a), 1.6 + (i % 5) * 0.12, q.z - 0.3 + 0.4 * cos(a)),
          v: V(sin(a) * (1.2 + (i % 4) * 0.8), 7.5 + random() * 4, cos(a) * 1.6 - 0.4),
          w: V(2 + random() * 3, 2, 3 * random()),
          g: 7,
          drag: 1.3,
          sway: 1.4,
          r: 0.05,
          hops: 0,
          at: 0.03 * i * 0.4,
        };
      },
    );
    // and one that has been a long time coming, down the middle
    this.prop(
      2.8,
      (g) => {
        g.add(part(new THREE.BoxGeometry(1.5, 0.1, 1.05), mat(0xfffaf0), {}), part(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 12), mat(0xff3b2f), { p: [0, 0.03, 0.1] })); // prettier-ignore
      },
      (t, dt, g) => {
        const u = clamp((t - 0.7) / 1.3, 0, 1);
        g.position.set(q.x + 1.6 * sin(u * 9) * (1 - u) + 1.7, 7 * (1 - u) + 0.1, q.z + 1.2);
        g.rotation.set(0.5 * cos(u * 9) * (1 - u), 0.4, 0.6 * sin(u * 9) * (1 - u));
        g.visible = t > 0.65;
      },
    );
    this.later(() => this.A.play('knock'), 2000);
  },
  // every light in the house
  house(e, p, q) {
    this.A.play('fin', { k: 'cook' });
    const wn = new THREE.BoxGeometry(0.75, 0.95, 0.08),
      gl = new THREE.BoxGeometry(0.58, 0.78, 0.1),
      n = 12;
    this.prop(
      2.7,
      (g) => {
        for (let i = 0; i < n; i++) {
          const s = new THREE.Group();
          s.add(part(wn, mat(0xfff4dc), { sh: false }), part(gl, mat(0xffd23d, { glow: 1 }), { p: [0, 0, 0.02], out: false, sh: false }), part(new THREE.BoxGeometry(0.06, 0.78, 0.12), mat(0xfff4dc), { p: [0, 0, 0.02], out: false, sh: false })); // prettier-ignore
          g.add(s);
        }
      },
      (t, dt, g) =>
        g.children.forEach((s, i) => {
          if (!s.children.length) return;
          const k = clamp((t - 0.12 - i * 0.085) / 0.12, 0, 1) * (1 - ease((t - 2.2 - i * 0.02) / 0.25)),
            a = ((i + 0.5) / n - 0.5) * 3.3;
          s.position.set(q.x + sin(a) * 4.4, 2.6 + cos(a) * 2.4, q.z - 2.4);
          s.scale.setScalar(max(0.001, k * (1 + 0.25 * sin(k * PI))));
          s.children[1].material.uniforms.uCol.value.set(t > 1.75 + i * 0.03 ? 0x3a2f58 : 0xffd23d);
        }),
    );
    for (let i = 0; i < n; i++) this.later(() => this.A.play('lid', { n: i }), 120 + i * 85);
    for (let i = 0; i < 22; i++) this.later(() => this.fx.p(q.x + 0.6 + (random() - 0.5), 4.8, q.z - 0.4, (random() - 0.5) * 2, 2.6, 0, 0xffffff, 0.3, 1.4, -0.6), i * 60); // prettier-ignore
  },
  // it all goes out at once, and stops
  rest(e, p, q) {
    this.A.play('fin', { k: 'first' });
    [0, 0.28, 0.56, 0.84].forEach((t, i) =>
      this.later(() => {
        this.fx.ring(q.x, q.z, 1 + i, 7 + i * 2.6, 1.3, i % 2 ? 0x6fe0cf : 0xffffff, 0.45 - i * 0.07);
        this.world.impact(q.x, q.z, 0.9 - i * 0.15);
        this.A.play('dash');
      }, t * 1000),
    );
    for (let i = 0; i < 60; i++) {
      const a = random() * TAU,
        r = 1.5 + random() * 2.5;
      this.later(() => this.fx.p(q.x + sin(a) * r, 0.2, q.z + cos(a) * r, sin(a) * 3, 6 + random() * 4, cos(a) * 3, i % 3 ? 0xffffff : 0x7de3ff, 0.17, 1.5, 9), i * 18); // prettier-ignore
    }
    // everything it was carrying, set down quite gently
    const c = [0xffe2a0, 0xff3b2f, 0xffc93d, 0xff7fb4, 0xfff1d8, 0xb8643e, 0x23c7c0];
    this.drops(
      10,
      3,
      (i) => part(i % 3 === 0 ? ball(0.26, 10, 7) : i % 3 === 1 ? new THREE.BoxGeometry(0.42, 0.3, 0.3) : new THREE.CylinderGeometry(0.2, 0.26, 0.24, 10), mat(c[i % 7]), {}), // prettier-ignore
      (i) => {
        const a = (i / 10) * TAU + 0.3;
        return {
          p: V(q.x + sin(a), 2.6, q.z + cos(a)),
          v: V(sin(a) * 2.6, 4.5, cos(a) * 2.2),
          w: V(2, 1, 2),
          r: 0.15,
          hops: 1,
          at: 0.05 * i,
        };
      },
    );
  },
});
Object.entries({ horse: 0.12, pen: -0.62, house: 1.1, rest: 0.02 }).forEach(([k, a]) => (FIN[k].a = a));

// ---------------------------------------------------------------- on you
// Written against what every body has (g, w, m, add, strands, L, head), so it survives you being redrawn
MUTE.horse = (y) => {
  const S = y.S,
    H = y.head,
    nv = y.m(0x1f2f8f, { shade: 0x0f1650, gloss: 0.94 }),
    br = y.m(0xffc93d, { shade: 0xb5602b, gloss: 0.93 }),
    tl = y.m(0x17b3a4, { shade: 0x0d5f7c });
  // a saddle, on your head, in a medium
  y.add(ball(0.36 * S, 14, 9), nv, { to: H, p: [0, 0.52 * S, -0.42 * S], s: [1.05, 0.5, 1.1], r: [-0.75, 0, 0] });
  for (const [z, h] of [[-0.12, 0.66], [-0.76, 0.42]]) y.add(new THREE.TorusGeometry(0.2 * S, 0.06 * S, 6, 14, PI), br, { to: H, p: [0, h * S, z * S], r: [-0.75, 0, 0] }); // prettier-ignore
  for (let i = 0; i < 4; i++) y.add(new THREE.ConeGeometry(0.06 * S, (0.42 - i * 0.05) * S, 5), tl, { to: H, p: [0, (0.62 - i * 0.02) * S, (0.2 - i * 0.12) * S], r: [0.35 - i * 0.3, 0, 0] }); // prettier-ignore
  // and a tail that has nothing to do with horses
  const t = y.strands(1, 16, 7, y.m(0xff6a70, { shade: 0x9a2460, rim: 0xffd6c8 }));
  (y.late = y.late || []).push((q) => {
    t.set(
      0,
      (u, o) => {
        const a = u * 6.6 - 0.6,
          r = 0.36 * (1 - u * 0.85);
        y.L(0.05 * sin(y.t * 3 + u * 4), (0.62 + r * sin(a) * 0.9 - (q.low || 0)) * S, (-0.75 - r * cos(a) + (u < 0.1 ? (0.1 - u) * 4 : 0)) * S, o); // prettier-ignore
      },
      (u) => lerp(0.15, 0.045, u) * S,
    );
    t.done();
  });
};
MUTE.pen = (y) => {
  const S = y.S,
    cl = y.m(0xff4a2e, { shade: 0x9a1746, rim: 0xffc8a0, gloss: 0.955, side: THREE.DoubleSide }),
    cr = y.m(0xfff1d8, { shade: 0xd99a9a }),
    br = y.m(0xffc93d, { gloss: 0.93 });
  const c = new THREE.Group(),
    j = new THREE.Group();
  y.w.add(c);
  c.add(part(ball(0.34 * S, 16, 12), cl, { s: [0.62, 1.05, 0.95], p: [0, 0.12 * S, 0] }));
  const f = (k) => part(bladeGeo(0.78 * S, 0.24 * S, -0.55 * k, 0).scale(5, 1, 1), cl, { p: [0, 0.3 * S, 0.16 * S * -k], r: [-0.5 * -k, 0, 0] }); // prettier-ignore
  c.add(f(1));
  j.add(f(-1));
  c.add(j);
  for (let i = 0; i < 3; i++) c.add(part(ball(0.05 * S, 6, 5), cr, { p: [0, (0.45 + i * 0.1) * S, -0.18 * S], sh: false }));
  const arm = y.strands(1, 8, 7, cl),
    lag = tipLag(),
    A = V(),
    B = V();
  // a glass, for reading
  y.add(new THREE.TorusGeometry(0.2 * S, 0.035 * S, 6, 18), br, {
    to: y.head,
    p: [0.35 * S, 0.02 * S, 0.53 * S],
    r: [0, 0.5, 0],
    sh: false,
  });
  (y.late = y.late || []).push((q, dt) => {
    const st = q.st,
      out = st === 'atk' || st === 'eat' ? 1 : 0;
    y.L((-0.95 - 0.1 * out) * S, (0.78 + 0.05 * sin(y.t * 2.2) - (q.low || 0)) * S, (0.25 + 0.5 * out) * S, B);
    const p = follow(lag, B.x, B.y, B.z, 14, dt);
    c.position.copy(p);
    c.rotation.set(0.5 + 0.5 * out, y.a + 0.35, 0.35, 'YXZ');
    j.rotation.x = damp(j.rotation.x, out ? 0.02 : 0.28 + 0.14 * sin(y.t * 1.7), 16, dt);
    y.L(-0.36 * S, (0.98 - (q.low || 0)) * S, 0.12 * S, A);
    B.lerpVectors(A, p, 0.5);
    B.y += 0.16 * S;
    arm.bez(0, A, B, B, p, 0.13 * S, 0.11 * S);
    arm.done();
  });
};
MUTE.house = (y) => {
  const S = y.S,
    H = y.head,
    w = y.m(0x9fe0c8, { shade: 0x3f7f96 }),
    r = y.m(0xff5a4a, { shade: 0x9a1f56 }),
    c = y.m(0xfff4dc, { shade: 0xd99a9a }),
    l = y.m(0xffd23d, { glow: 1, rim: 0xffffff });
  const g = new THREE.Group();
  g.position.set(0.02, 0.62 * S, -0.4 * S);
  g.rotation.set(-0.42, 0.1, 0.06);
  g.scale.setScalar(S);
  H.add(g);
  const a = (geo, m, o) => g.add(part(geo, m, o));
  a(new THREE.BoxGeometry(0.52, 0.46, 0.44), w, { p: [0, 0.18, 0] });
  a(new THREE.ConeGeometry(0.5, 0.42, 4), r, { p: [0, 0.6, 0], r: [0, PI / 4, 0] });
  a(new THREE.BoxGeometry(0.13, 0.36, 0.13), r, { p: [0.17, 0.72, -0.08] });
  for (const k of [-1, 1]) {
    a(new THREE.BoxGeometry(0.19, 0.24, 0.04), c, { p: [0.12 * k, 0.2, 0.23], sh: false });
    a(new THREE.BoxGeometry(0.14, 0.19, 0.05), l, { p: [0.12 * k, 0.2, 0.235], out: false, sh: false });
  }
  const f = y.strands(1, 7, 6, y.m(0xffffff, { shade: 0xc8d4ea })),
    A = V(),
    L = [tipLag(), tipLag(), tipLag()];
  // a very small amount of smoke
  (y.late = y.late || []).push((q, dt) => {
    g.updateWorldMatrix(true, false);
    A.set(0.17, 0.92, -0.08).applyMatrix4(g.matrixWorld);
    const s = [0, 1, 2].map((i) =>
      follow(L[i], A.x + 0.1 * sin(y.t * 2 + i * 1.3), A.y + (0.26 + i * 0.26) * S, A.z, 9 - i * 2, dt),
    );
    f.bez(0, A, s[0], s[1], s[2], 0.05 * S, 0.13 * S);
    f.done();
  });
};
void Strands;
void Feet;
void cos;
void hypot;
void INKCOL;
