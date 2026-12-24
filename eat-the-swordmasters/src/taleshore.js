// What the story leaves lying about: the word in the sand and the prints that lead from it, one thing for every chapter that is over, and what is
// left standing when somebody's own story ends. Shapes only. taleplay.js says when. Also one small thing at the edge of the first room of a floor.
import * as THREE from 'three';
import { C, V, ink, part, Strands, ball, lathe, bladeGeo, TAU } from './gfx.js';
import { Kit, spun, cyl as Kc, orb, box as Kb, cone as Kn, disc } from './kit.js';
import { HAT } from './rooms.js';
import { RIGS } from './rigs.js';
import { decal, wrap, sand } from './talepen.js';
import { spot, LIKES } from './keepsakes.js';
const { sin, cos, PI, max, min, hypot, atan2 } = Math;
const cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n),
  box = (a, b, c) => new THREE.BoxGeometry(a, b, c),
  cone = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n),
  tor = (r, t, a = 6, b = 16) => new THREE.TorusGeometry(r, t, a, b);
export const hex = (c) => '#' + C(c).getHexString();

// ---------------------------------------------------------------- the word, and where it points
const SIZED = { wide: [0.46, 1.35], tall: [0.52, 1.1] }; // where it is: L.writing in firstplots.js
export function writing(S, q) {
  const [x, z] = S.L.writing,
    [u, tall] = SIZED[S.tall ? 'tall' : 'wide'],
    P = S.P,
    m = decal(wrap(q.mark, 9), u, { yours: q.yours, tall, dark: hex(C(P.wet).lerp(C(P.sh), 0.42)), light: hex(P.foam) });
  m.position.set(x, 0.016, z);
  S.g.add(m);
  // the stick it was done with
  S.put(cyl(0.035, 0.05, 1.3, 6), S.M.wood, x + m.userData.size[0] / 2 + 0.25, 0.05, z + 0.25, { r: [PI / 2 - 0.04, 0, 0.7] });
  return { x, z, w: m.userData.size[0], h: m.userData.size[1] };
}
export const strip = (S, q) => sand([q.mark.join(' ')], { yours: q.yours, px: 44, dark: hex(C(S.P.wet).lerp(C(S.P.sh), 0.75)), light: hex(S.P.foam) }).tex.image; // prettier-ignore
// two by two, from the word to whatever it is about. Sandals, or once it is only you, small round marks
export function trail(S, from, to, yours) {
  const A = [from.x, from.z + (to.z > from.z ? 0.5 : -0.5) * from.h],
    way = to.id === 'stair' ? [[S.L.stair[0], S.L.stair[1] + 0.7]] : S.route(A[0], A[1], to.x, to.z),
    pts = [A, ...way],
    L = [];
  let left = 0.2;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1],
      [bx, bz] = pts[i],
      d = hypot(bx - ax, bz - az) || 1;
    for (let u = left; u < d; u += 0.62) L.push([ax + ((bx - ax) * u) / d, az + ((bz - az) * u) / d, atan2(bx - ax, bz - az)]);
    left = 0.3;
  }
  const G = new THREE.CircleGeometry(1, 12);
  G.rotateX(-PI / 2);
  const M = new THREE.InstancedMesh(
      G,
      new THREE.MeshBasicMaterial({ color: C(S.P.wet), toneMapped: false }),
      max(1, L.length * 2),
    ),
    o = new THREE.Object3D();
  M.frustumCulled = false;
  M.renderOrder = -1;
  let n = 0;
  L.forEach(([x, z, a], i) => {
    const s = i % 2 ? 1 : -1;
    // a sole and a heel
    for (const [f, w, l] of yours ? [[0.1, 0.07, 0.07], [-0.12, 0.05, 0.05]] : [[0.1, 0.1, 0.16], [-0.15, 0.085, 0.09]]) {
      o.position.set(x + cos(a) * 0.15 * s + sin(a) * f, 0.0125, z - sin(a) * 0.15 * s + cos(a) * f);
      o.rotation.y = a;
      o.scale.set(w, 1, l);
      o.updateMatrix();
      M.setMatrixAt(n++, o.matrix);
    }
  }); // prettier-ignore
  M.count = n;
  S.g.add(M);
}

// ---------------------------------------------------------------- one thing for each chapter. at: [x, z] by the foot of the stair
const sandals = (S, x, z, a, m) => {
  for (const e of [-1, 1]) {
    S.put(ball(0.15, 10, 6), m, x + e * 0.2 * cos(a), 0.05, z - e * 0.2 * sin(a), { s: [0.95, 0.34, 2.1], r: [0, a, 0] });
    S.put(ball(0.09, 8, 6), S.M.teal, x + e * 0.2 * cos(a) + 0.08 * sin(a), 0.11, z - e * 0.2 * sin(a) + 0.08 * cos(a), { s: [1.7, 0.7, 0.8], r: [0, a, 0], sh: false }); // prettier-ignore
  }
};
const hat = (S, x, y, z, band, s = 0.62, r = [0, 0, 0], o = {}) => {
  S.put(spun('hat', HAT, 10).clone(), S.M.cream, x, y, z, { s, r, ...o });
  S.put(cyl(0.78, 1, 1, 12), band, x, y + 0.35 * s, z, { s: [0.7 * s, 0.16 * s, 0.7 * s], r, sh: false, ...o });
};
export const LEFT = {
  sandals: (S, x, z) => sandals(S, x - 2.75, z + 0.95, 0.5, S.M.wood),
  tideline(S, x, z) {
    // how far up it came
    const M = S.M;
    for (let i = 0; i < 7; i++) S.put(ball(0.13, 8, 6), i % 2 ? M.dark : M.stone, x - 2.4 - i * 0.42, 0.03, z + 0.2 + 0.16 * sin(i * 2.3), { s: [1.2, 0.6, 1] });
    for (let i = 0; i < 3; i++) {
      const s = new Strands(1, 8, 4, M.dark);
      S.g.add(s.mesh);
      const X = x - 2.6 - i * 0.9;
      s.bez(0, V(X, 0.04, z + 0.32), V(X + 0.3, 0.1, z + 0.5), V(X + 0.1, 0.05, z + 0.8), V(X + 0.6, 0.03, z + 0.86), 0.05, 0.02);
      s.done();
    }
  },
  scarf(S, x, z, T) {
    if (T.open.after != null) return;
    const M = S.M,
      X = x - 1.75,
      Z = z + 1.45;
    S.put(ball(0.42, 10, 7), M.stone, X, 0.06, Z, { s: [1.15, 0.5, 0.9] });
    for (let i = 0; i < 3; i++) S.put(box(0.62, 0.085, 0.42), M.red, X + (i % 2) * 0.02, 0.31 + i * 0.09, Z, { r: [0, 0.05 * (i % 2 ? 1 : -1), 0], sh: false });
    for (let i = 0; i < 5; i++) S.put(box(0.035, 0.03, 0.12), M.cream, X - 0.22 + i * 0.11, 0.3, Z + 0.25, { sh: false, out: false });
  },
  hats(S, x, z, T) {
    if (T.open.after != null) return;
    hat(S, x - 1.15, 0.36, z - 0.35, S.M.red);
    hat(S, x - 0.35, 0.36, z - 0.4, S.M.teal, 0.58, [0.1, 0, 0.08]);
  },
  stickup(S, x, z) {
    const X = x + 2.75,
      Z = z + 2.0;
    S.put(cyl(0.035, 0.05, 1.15, 6), S.M.wood, X, 0.5, Z, { r: [0.06, 0, -0.14] });
    for (let i = 0; i < 3; i++) S.put(tor(0.055, 0.02, 5, 10), S.M.red, X + 0.05, 0.74 + i * 0.06, Z + 0.03, { r: [PI / 2, 0, 0], sh: false });
  },
  // a light on the stair for everybody who lives here
  lights(S, x, z, T, c) {
    const all = T.open.door != null || T.open.after != null,
      n = all ? 15 : min(15, max(2, c.home.length + 1));
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1,
        X = x + s * (1.62 - i * 0.025),
        Y = 0.4 + i * 0.56,
        Z = z - 0.3 - i * 1.02;
      S.put(ball(0.17, 10, 8), S.M.glow, X, Y + 0.12, Z, { sh: false });
      S.put(cyl(0.12, 0.15, 0.1, 8), S.M.ink, X, Y - 0.04, Z, { sh: false });
    }
  },
  // they are not using them any more. One on each post, and the scarves
  two(S, x, z) {
    for (const k of [-1, 1]) {
      hat(S, x + k * 2.25, 2.98, z + 0.45, k < 0 ? S.M.red : S.M.teal, 0.66, [0.12, 0, k * -0.12]);
      const s = new Strands(1, 9, 5, S.M.red);
      S.g.add(s.mesh);
      const p = (u, t, o) => o.set(x + k * (2.25 + 1.1 * u), 2.35 - 0.7 * u * u + 0.09 * sin(t * 3 + u * 5) * u, z + 0.5 + 0.16 * sin(t * 2.2 + u * 6) * u);
      S.run.push((t) => {
        s.set(0, (u, o) => p(u, t, o), (u) => 0.1 * (1 - 0.35 * u));
        s.done();
      });
    }
  },
}; // prettier-ignore
// chapters leave these when they are over; the last two the moment they begin
export function left(S, T, CH, c) {
  const [x, z] = S.L.stair;
  for (const [id, need] of [['chair', 'shut'], ['water', 'shut'], ['raft', 'shut'], ['step', 'shut'], ['kid', 'shut'], ['night', 'open'], ['after', 'open']]) {
    if (T[need][id] == null) continue;
    const f = LEFT[CH[id].shore];
    if (f) f(S, x, z, T, c);
  }
} // prettier-ignore

// ---------------------------------------------------------------- how somebody's own story ends. A: them, or nothing if they are not here any more
Object.assign(LIKES, { pell0: ['front', 0.8] });
export const sign = (S, x, y, z, w, h, text, a = 0, col = '#fff1d8', inkc = '#1b0d2b') => {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = Math.round((256 * h) / w);
  const q = cv.getContext('2d'),
    L = text.split('|');
  q.fillStyle = col;
  q.fillRect(0, 0, cv.width, cv.height);
  q.fillStyle = inkc;
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  let px = min(cv.height / (L.length * 1.15), 90);
  q.font = `400 ${px}px Dela,Impact`;
  const wide = max(...L.map((l) => q.measureText(l).width));
  px *= min(1, 226 / wide);
  q.font = `400 ${px}px Dela,Impact`;
  L.forEach((l, i) => q.fillText(l, 128, cv.height / 2 + (i - (L.length - 1) / 2) * px * 1.15));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.NoColorSpace;
  S.put(box(w + 0.12, h + 0.12, 0.08), S.M.wood, x, y, z, { r: [0, a, 0] });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  m.position.set(x + sin(a) * 0.05, y, z + cos(a) * 0.05);
  m.rotation.y = a;
  S.g.add(m);
};
const by = (S, k) => {
  const p = S.L[k] || S.L.spare;
  return [p[0], p[1]];
};
export const ENDS = {
  // a door, in a frame, in nothing
  door(S) {
    const [x, z] = by(S, 'reed'),
      M = S.M,
      s = x > 0 ? -1 : 1,
      X = x + s * 2.35,
      Z = z - 1.5,
      a = s * 0.35;
    const at = (u, v) => [X + cos(a) * u + sin(a) * v, Z - sin(a) * u + cos(a) * v];
    for (const e of [-1, 1]) {
      const [px, pz] = at(e * 0.62, 0);
      S.put(box(0.16, 2.3, 0.18), M.cream, px, 1.1, pz, { r: [0, a, 0] });
      S.solid.push({ x: px, z: pz, r: 0.16 });
    }
    S.put(box(1.52, 0.16, 0.2), M.cream, X, 2.3, Z, { r: [0, a, 0] });
    const g = new THREE.Group(),
      [hx, hz] = at(-0.54, 0);
    g.position.set(hx, 0, hz);
    for (let i = 0; i < 3; i++) g.add(part(box(0.35, 2.05, 0.07), i % 2 ? M.blue : M.teal, { p: [0.19 + i * 0.36, 1.12, 0] }));
    g.add(part(ball(0.07, 8, 6), M.gold, { p: [1.0, 1.05, 0.09], sh: false }));
    S.g.add(g);
    S.run.push((t) => (g.rotation.y = a - 1.15 + 0.16 * sin(t * 0.7)));
  },
  find(S, T) {
    ENDS.stay(S, T, 'I FIND');
  },
  stay(S, T, w = 'STAY') {
    const [x, z] = by(S, 'toad'),
      X = x + (S.tall ? -1.9 : -2.35),
      Z = z + 1.0;
    S.put(ball(0.62, 9, 6), S.M.stone, X, 0.1, Z, { s: [1.35, 0.5, 0.95] });
    const m = decal([w], w.length > 5 ? 0.17 : 0.22, { dark: hex(S.P.out), light: hex(S.P.foam) });
    m.rotation.x = -PI / 2 + 0.25;
    m.position.set(X, 0.43, Z + 0.06);
    S.g.add(m);
  },
  bell(S) {
    const [x, z] = by(S, 'abbot'),
      M = S.M,
      X = x + 0.6,
      Z = z + 2.0;
    for (let i = 0; i < 9; i++) {
      const u = (i / 8) * PI;
      S.put(ball(0.11, 8, 6), i % 2 ? M.pink : M.cream, X - 0.62 * cos(u), 0.12 + 0.95 * sin(u), Z, { sh: i % 2 === 0 });
    }
    const b = S.put(cone(0.13, 0.2, 9), M.gold, X, 0.86, Z, { dyn: 1, sh: false });
    S.run.push((t) => (b.rotation.z = 0.35 * sin(t * 3) * max(0, sin(t * 0.5))));
    // the happy couple, and the first of many
    const L = [[-0.18, 0.13], [0.18, 0.13], [0.42, 0.07]].map(([dx, s], i) => S.put(ball(s, 9, 7), i < 2 ? M.red : M.pink, X + dx, s * 0.8, Z + 0.32, { s: [0.8, 1.1, 1.3], dyn: 1 }));
    S.run.push((t) => L.forEach((q, i) => (q.position.y = 0.1 + 0.05 * Math.abs(sin(t * 3.1 + i * 1.3)))));
  },
  sign(S) {
    const [x, z] = S.L.fire;
    S.put(cyl(0.05, 0.06, 1.1), S.M.wood, x - 1.15, 0.5, z + 1.25);
    sign(S, x - 1.15, 1.1, z + 1.28, 1.15, 0.5, 'BACK SOON', 0.2);
  },
  cups(S) {
    const [x, z] = by(S, 'thread'),
      M = S.M,
      Z = z + 2.3,
      P = [];
    for (const e of [-1, 1]) {
      const X = x + e * 1.45;
      S.put(cone(0.62, 1.0, 5), e < 0 ? M.cream : M.ink, X, 0.48, Z, { r: [0, 0.4, 0] });
      S.put(cone(0.24, 0.56, 3), M.pink, X, 0.26, Z + 0.44, { s: [1, 1, 0.5], r: [-0.35, 0, 0], sh: false });
      S.put(cyl(0.09, 0.07, 0.15, 9), M.gold, X - e * 0.55, 0.62, Z + 0.4, { r: [0, 0, PI / 2], sh: false });
      S.solid.push({ x: X, z: Z, r: 0.55 });
      P.push(V(X - e * 0.62, 0.62, Z + 0.4));
    }
    const s = new Strands(1, 8, 4, M.pink);
    S.g.add(s.mesh);
    S.run.push((t) => {
      const y = 0.5 + 0.05 * sin(t * 2.3);
      s.bez(0, P[0], V(x - 0.3, y, Z + 0.42), V(x + 0.3, y, Z + 0.42), P[1], 0.02, 0.02);
      s.done();
    });
  },
  // on the ninth step
  flag(S) {
    const [x, z] = S.L.stair,
      i = 8,
      X = x + 1.35,
      Y = 0.33 + i * 0.56,
      Z = z - 0.4 - i * 1.02;
    S.put(cyl(0.05, 0.06, 1.5), S.M.wood, X, Y + 0.7, Z, { sh: false });
    const f = S.put(new THREE.PlaneGeometry(0.95, 0.6, 5, 1), ink(0xff7fb4, { shade: 0xa8205e, side: THREE.DoubleSide }), X - 0.5, Y + 1.15, Z, { dyn: 1, sh: false });
    S.run.push((t) => {
      const P = f.geometry.attributes.position;
      for (let j = 0; j < P.count; j++) P.setZ(j, 0.12 * (0.5 - P.getX(j)) * sin(t * 5 + P.getX(j) * 5));
      P.needsUpdate = true;
    });
  },
  // the other light. It is a very long way up, and it is coming down about an inch a week
  second(S) {
    const [x, z] = by(S, 'lamp'),
      g = new THREE.Group(),
      M = S.M,
      L = part(ball(0.3, 12, 9), M.glow, { sh: false });
    g.add(L);
    g.add(part(cone(0.42, 0.3, 10), M.blue, { p: [0, 0.38, 0], sh: false }));
    g.add(part(cone(0.3, 0.9, 7), M.ink, { p: [0, -0.6, 0], r: [PI, 0, 0], sh: false }));
    S.g.add(g);
    S.run.push((t) => {
      g.position.set(x + (S.tall ? -1.4 : 2.1) + 0.3 * sin(t * 0.4), 4.3 + 0.25 * sin(t * 0.8), z - 2.2);
      const u = t % 6;
      L.scale.setScalar(u < 1.5 && u % 0.5 < 0.2 ? 1.5 : 1); // three short ones, and then it waits
    });
  },
  bill(S) {
    const [x, z] = by(S, 'moth');
    const X = x + (S.tall ? 2.7 : 2.75),
      Z = z + 1.1;
    S.put(cyl(0.06, 0.08, 1.9), S.M.wood, X, 0.9, Z);
    sign(S, X, 1.45, Z + 0.06, 0.95, 1.15, 'IT|COMES|OUT OF|THE SEA', S.tall ? -0.2 : 0.2, '#ff5fa8');
  },
  burnt(S) {
    const [x, z] = by(S, 'first'),
      M = S.M;
    for (let i = 0; i < 5; i++) S.put(box(0.2, 0.12, 0.9 - i * 0.1), M.ink, x + 0.3 * sin(i * 2.4), 0.07 + i * 0.04, z + 0.3 * cos(i * 2.4), { r: [0, i * 1.1, 0] });
    S.run.push((t) => Math.random() < 0.04 && S.fx.p(x + (Math.random() - 0.5) * 0.4, 0.4, z, 0.1, 0.8, 0, 0xffffff, 0.09, 1.6, -0.4) && t);
  },
  bench(S) {
    const [x, z] = by(S, 'first'),
      M = S.M;
    S.put(box(2.9, 0.2, 0.85), M.red, x, 0.55, z, { r: [0, -0.3, 0] });
    for (const e of [-1, 1]) S.put(box(0.2, 0.5, 0.75), M.ink, x + e * 1.2 * cos(0.3), 0.25, z + e * 1.2 * sin(0.3), { r: [0, -0.3, 0] });
    S.put(cone(0.3, 0.4, 4), M.gold, x - 1.32, 0.83, z - 0.42, { s: [1.2, 1, 0.4], sh: false });
    S.solid.push({ x, z, r: 0.9 });
  },
  clock(S) {
    const [x, z] = by(S, 'horse'),
      M = S.M,
      X = x - 1.9,
      Z = z - 1.1;
    S.put(cyl(0.08, 0.1, 2.3), M.wood, X, 1.1, Z);
    S.put(cyl(0.5, 0.5, 0.14, 24), M.cream, X, 2.4, Z, { r: [PI / 2, 0, 0] });
    S.put(tor(0.5, 0.07, 6, 24), M.gold, X, 2.4, Z + 0.05, { sh: false });
    // painted on, with fingers
    for (const [a, l] of [[1.05, 0.24], [2.1, 0.33]]) {
      S.put(box(l, 0.06, 0.03), M.ink, X + (cos(a) * l) / 2, 2.4 + (sin(a) * l) / 2, Z + 0.09, { r: [0, 0, a], sh: false, out: false });
      for (const f of [-0.5, 0, 0.5]) S.put(box(0.1, 0.03, 0.03), M.ink, X + cos(a) * l + 0.04 * cos(a + f), 2.4 + sin(a) * l + 0.04 * sin(a + f), Z + 0.09, { r: [0, 0, a + f], sh: false, out: false });
    }
  },
  flagup(S) {
    const [x, z] = by(S, 'pen'),
      M = S.M;
    S.put(cyl(0.05, 0.06, 0.95), M.wood, x + 2.95, 0.45, z + 0.7);
    S.put(box(0.46, 0.3, 0.3), M.blue, x + 2.95, 1.02, z + 0.7);
    S.put(box(0.05, 0.34, 0.03), M.red, x + 3.2, 1.26, z + 0.72, { sh: false });
    S.put(box(0.2, 0.13, 0.03), M.red, x + 3.28, 1.4, z + 0.72, { sh: false });
  },
  novac(S) {
    const [x, z] = by(S, 'house');
    const [X, z1] = S.inland(x, z, 0.82),
      Z = z1 + 0.9;
    S.put(cyl(0.05, 0.07, 1.2), S.M.cream, X, 0.55, Z);
    sign(S, X, 1.2, Z + 0.03, 1.2, 0.62, 'FULL.|COME IN', S.tall ? 0.25 : -0.25);
  },
}; // prettier-ignore

// ---------------------------------------------------------------- Pell, at home. Its scabbard has a window in it now, if it stayed
export function pell(S, has) {
  if (has) return null;
  const [x, z] = spot(S, 'pell0'),
    A = S.actor('pell', x, z, 0.3, RIGS.pell, 0.72);
  A.act = (t) => {
    A.a = 0.3 + 0.4 * sin(t * 0.3);
    A.y = 0.1 * max(0, sin(t * 3)) * (sin(t * 0.37) > 0.7 ? 1 : 0);
  };
  S.solid.push({ x, z, r: 0.6 });
  return A;
}
export function keeper(S, x, z) {
  S.put(cyl(0.05, 0.06, 1.0), S.M.wood, x + 0.95, 0.45, z + 0.35);
  sign(S, x + 0.95, 0.98, z + 0.38, 0.9, 0.42, 'IN', 0, '#fff1d8');
}
// and done up on your back, if it came with you
export function onBack(y) {
  const g = new THREE.Group(),
    L = y.m(0x6a3fd0, { shade: 0x2c1470, gloss: 0.92 }),
    R = y.m(0xff3b2f, { shade: 0x9a1440 }),
    W = y.m(0xffffff, { glow: 0.6 }),
    K = y.m(0x1b0d2b);
  g.add(part(new THREE.CapsuleGeometry(0.115, 0.95, 4, 10), L, {}));
  for (const v of [-0.28, 0.3]) g.add(part(new THREE.TorusGeometry(0.125, 0.035, 6, 14), R, { p: [0, v, 0], r: [PI / 2, 0, 0], sh: false }));
  // it keeps the lid up, to see where you are going
  g.add(part(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 12), R, { p: [0.05, 0.72, 0], r: [0, 0, -0.5], sh: false }));
  for (const e of [-1, 1]) {
    g.add(part(ball(0.055, 8, 6), W, { p: [0.03, 0.62, 0.05 * e + 0.09], sh: false, out: false }));
    g.add(part(ball(0.026, 6, 5), K, { p: [0.04, 0.62, 0.05 * e + 0.14], sh: false, out: false }));
  }
  g.position.set(-0.34 * y.S, 0.12 * y.S, -0.52 * y.S);
  g.rotation.set(0.25, 0, 0.5);
  g.scale.setScalar(0.86 * y.S);
  y.head.add(g);
  return g;
} // prettier-ignore

// ---------------------------------------------------------------- one small thing at the edge of the first room of each floor. Never where anybody fights
export const EDGE = {
  sandals(k, c) {
    for (const e of [-1, 1]) k.add(orb(10, 6), 0xd9925a, { p: [e * 0.24, 0.06, 0], s: [0.18, 0.07, 0.38] }).add(orb(8, 5), 0x23c7c0, { p: [e * 0.24, 0.14, -0.08], s: [0.2, 0.09, 0.09] });
    void c;
  },
  // a whistle on a string, on a peg
  ask(k) {
    k.add(Kc(0.8, 1, 6), 0x8a4a3a, { s: [0.09, 1.3, 0.09] }).add(Kc(1, 1, 8), 0xe8f2f6, { p: [0.12, 0.62, 0.12], s: [0.09, 0.34, 0.09], r: [0, 0, PI / 2 - 0.3] }).add(orb(8, 6), 0xe8f2f6, { p: [-0.26, 0.76, 0.12], s: 0.13 }).add(Kc(1, 1, 5), 0xff3b2f, { p: [0, 0.74, 0.1], s: [0.025, 0.5, 0.025] });
  },
  kelp(k) {
    for (let i = 0; i < 5; i++) k.add(Kn(5), i % 2 ? 0x0f6d6d : 0x1b8f7a, { p: [-0.5 + i * 0.26, 0, 0.1 * sin(i * 3)], s: [0.1, 0.8 + 0.4 * sin(i * 2), 0.1], sway: 1.6, r: [0, 0, 0.2 * sin(i * 4)] });
    k.add(orb(10, 6), 0xff6f4e, { p: [0.75, 0.08, 0.3], s: [0.26, 0.09, 0.26] });
  },
  scarf(k) {
    k.add(Kc(0.8, 1, 6), 0x8a4a3a, { s: [0.09, 1.5, 0.09] });
    for (let i = 0; i < 4; i++) k.add(Kb(), 0xff3b2f, { p: [0.2 + i * 0.24, 1.36 - i * i * 0.05, 0], s: [0.27, 0.34, 0.07], r: [0, 0, -0.2 - i * 0.12], sway: 1.4, base: 1.4 });
  },
  hats(k) {
    k.add(Kb(), 0x8a4a3a, { p: [0, 1.05, 0], s: [2.2, 0.12, 0.12] });
    for (const e of [-1, 1]) k.add(Kc(1, 1, 6), 0x8a4a3a, { p: [e, 0, 0], s: [0.07, 1.1, 0.07] });
    [0xff3b2f, 0x23c7c0, 0xffc93d].forEach((c, i) => k.add(spun('hat', HAT, 10), 0xffe6b0, { p: [-0.72 + i * 0.72, 1.05, 0.14], s: 0.5, r: [0.35, 0, 0] }).add(Kc(1, 1, 10), c, { p: [-0.72 + i * 0.72, 1.14, 0.17], s: [0.32, 0.07, 0.32], r: [0.35, 0, 0] }));
  },
  stick(k) {
    k.add(Kc(0.8, 1, 6), 0x9a5a3e, { s: [0.08, 1.4, 0.08], r: [0, 0, 0.16] });
    for (let i = 0; i < 3; i++) k.add(Kc(1, 1, 8), 0xff3b2f, { p: [-0.13 - i * 0.012, 0.85 + i * 0.09, 0], s: [0.1, 0.05, 0.1] });
    k.add(orb(8, 6), 0xffa52e, { p: [0.5, 0.16, 0.1], s: [0.2, 0.16, 0.2] });
  },
  // as many as there are people at home, up to five
  lights(k, c) {
    const n = max(1, min(5, c.home.length));
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.62;
      k.add(Kc(0.8, 1, 8), 0x2a1330, { p: [x, 0, 0], s: [0.17, 0.12, 0.17] }).add(orb(10, 8), 0xffd23d, { p: [x, 0.3, 0], s: 0.2, glow: 1 }).add(Kn(8), 0xff3b2f, { p: [x, 0.46, 0], s: [0.24, 0.16, 0.24] });
    }
  },
  // something of somebody's, left where you said you would leave it
  parcel(k) {
    k.add(disc(18), 0xffc400, { p: [0, 0.02, 0], s: 0.62, r: [-PI / 2, 0, 0], glow: 1 }).add(Kb(), 0xfff1d8, { p: [0, 0.22, 0], s: [0.5, 0.34, 0.4], r: [0, 0.3, 0] }).add(Kb(), 0xff3b2f, { p: [0, 0.23, 0], s: [0.1, 0.36, 0.42], r: [0, 0.3, 0] });
  },
}; // prettier-ignore
export function edge(scene, id, A, c, side = -1) {
  if (!EDGE[id]) return null;
  const k = new Kit(),
    a = side * 0.31; // between what is already standing there
  EDGE[id](k, c);
  const m = k.mesh();
  m.position.set(sin(a) * (A.x + 0.35), 0, -cos(a) * (A.z + 0.35));
  m.rotation.y = -a * 0.7;
  m.scale.setScalar(1.35);
  scene.add(m);
  return m;
}
void lathe;
void bladeGeo;
void TAU;
