// The coast's map (`road`): the whole coast as a thing on a table. Cliff at the back, sand in front of it, the sea over the sand as far as it has come in, everywhere
// you could go on a post with its sign, you on the one you have got to, and something with two eyes coming along behind.
// road.js decides everything it shows. This draws it (`coast3`), and is the page beside it (`roadScreen`). The signs are the same pictures as the ways on the page.
import * as THREE from 'three';
import { el, $ } from './menu.js';
import * as R from './road.js';
import { C, damp, clamp } from './gfx.js';
import { Kit, cyl, cone, box, orb, spun, poly } from './kit.js';
import { PAL } from './world.js';
import { RIGS, Squid, INKCOL } from './rigs.js';
import { MASTERS } from './data.js';
import { flatShade, pawn } from './menutower.js';
import { svg } from './menuheld.js';
const { sin, cos, PI, max, min, abs, floor, hypot } = Math,
  INK = 0x1b0d2b,
  CREAM = 0xfff4dc,
  GOLD = 0xffc400,
  RED = 0xff3b2f,
  WOOD = 0xb5733c,
  DARK = 0x7a4326;
export const MARKS = {
  someone: 'M24 8a7 7 0 1 0 1 0M10 42q2-18 14-18t14 18zM36 8q6 0 6 5t-5 5',
  flotsam: 'M8 18h32v22H8zM8 26h32M24 18v22M24 18q-10-2-8-8t8 8q0-12 8-8t-8 8',
  deep: 'M6 14h36M12 14v28M36 14v28M24 14v10M18 30q6-8 12 0-6 8-12 0z',
  master: 'M24 4l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1zM24 38v8',
  end: 'M4 28q10-18 20 0t20 0M10 38q7-9 14 0t14 0M17 14a2 2 0 1 0 1 0M31 14a2 2 0 1 0 1 0',
  wait: 'M12 6h24M12 42h24M15 6q0 12 9 18-9 6-9 18M33 6q0 12-9 18 9 6 9 18M20 38q4-6 8 0',
  raft: 'M6 30h36l-4 7H10zM24 30V8M24 10q12 4 10 14H24M4 42q5-4 10 0t10 0 10 0 10 0',
};
const HUH = 'M17 18q0-8 7-8t7 7q0 5-7 8v5M24 37v1',
  S = 3.1, // from one place to the next
  LANE = [-3.1, 0.35, 3.7],
  TOP = 2,
  SEA = [-0.62, -0.2, 0.24, -0.2]; // low, coming in, high, going out
const at = (n) => [(n.c + n.w * 0.6) * S, LANE[n.lane] + n.h * 0.9],
  edge = (x) => -1.55 + 0.32 * sin(x * 0.62) + 0.2 * sin(x * 1.7 + 1),
  sand = (x, z) => 0.55 - (z + 1.3) * 0.3 + 0.13 * sin(x * 0.55 + z * 0.4) + 0.05 * sin(x * 1.9 - z),
  high = (x, z) => (z < edge(x) ? TOP : sand(x, z)),
  mix = (a, b, k) => C(a).lerp(C(b), k).getHex();
// the skin of something: rows of points, and which way is out worked out from them
const skin = (P) => {
  const g = new THREE.BufferGeometry(),
    n = P[0].length,
    I = [];
  for (let i = 0; i < P.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j;
      I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(2), 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
};
const run = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
const flat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: C(col), toneMapped: false, side: THREE.DoubleSide, ...o });

// ------------------------------------------------------------ what each stretch is like on top, and who has put what there
const ON = {
  spit(k, P, x, i) {
    // posts, each with somebody's hat on it
    k.add(cyl(0.8, 1, 6), P.prop, { p: [x, TOP, -4.6 - (i % 3)], s: [0.07, 0.9 + 0.3 * (i % 2), 0.07] });
    if (i % 2) k.add(cone(10), P.prop2, { p: [x, TOP + 0.85 + 0.3 * (i % 2), -4.6 - (i % 3)], s: [0.27, 0.28, 0.27], r: [0.1, 0, 0.2] });
    if (i % 4 === 2) k.add(orb(10, 6), P.line, { p: [x + 0.8, TOP, -6.4], s: [0.9, 0.5, 0.7] });
  },
  ring(k, P, x, i) {
    if (i % 3) {
      k.add(cyl(0.7, 1, 6), DARK, { p: [x, TOP, -5 - (i % 4) * 0.7], s: [0.09, 0.7, 0.09] });
      k.add(orb(9, 7), i % 2 ? 0x4fa53a : 0x74bd42, { p: [x, TOP + 1.05, -5 - (i % 4) * 0.7], s: [0.55, 0.6, 0.55], sway: 0.15, base: TOP });
    } else for (let j = 0; j < 4; j++) k.add(cone(4), 0x4fa53a, { p: [x + 0.16 * j, TOP, -3.9 + 0.2 * sin(j * 4)], s: [0.06, 0.36, 0.06], sway: 0.2, base: TOP });
  },
  bank(k, P, x, i) {
    // what used to be somebody's garden
    if (i % 3 === 0) (k.add(box(), P.edge, { p: [x, TOP + 0.3, -4.6], s: [0.5, 0.08, 0.5] }), k.add(box(), P.edge, { p: [x, TOP + 0.6, -4.84], s: [0.5, 0.66, 0.07] }));
    else if (i % 3 === 1) (k.add(cyl(1, 1, 5), DARK, { p: [x, TOP, -5.6], s: [0.05, 1.1, 0.05] }), k.add(cone(8), P.prop2, { p: [x, TOP + 0.95, -5.6], s: [0.62, 0.34, 0.62] }));
    else k.add(cone(5), P.line, { p: [x, TOP, -6.2], s: [0.5, 1.5, 0.5] });
  },
}; // prettier-ignore
// and what is out in the open at the end of each of them
const MARK = {
  spit(k, P, x) {
    k.add(box(), P.floor, { p: [x + 0.5, 0.1, 2.6], s: [1.25, 0.24, 6.4], r: [0, 0.12, 0] });
    for (let i = 0; i < 7; i++) for (const s of [-0.55, 0.55]) k.add(cyl(0.9, 1, 6), i % 3 ? P.prop : P.prop2, { p: [x + 0.5 + s + 0.12 * (i * 0.95 - 0.4), 0, i * 0.95 - 0.2], s: [0.06, 0.75, 0.06] });
  },
  ring(k, P, x) {
    k.add(cyl(1, 1.05, 30), P.edge, { p: [x, -1.4, 1.9], s: [2.3, 1.62, 1.75] });
    k.add(cyl(1, 1, 30), P.floor, { p: [x, 0.2, 1.9], s: [2.3, 0.14, 1.75] });
    k.add(cyl(1, 1, 22), INK, { p: [x, 0.3, 2.5], s: [0.95, 0.05, 0.62], glow: 1 });
    k.add(cone(5), 0xffffff, { p: [x + 0.3, 0.3, 2.5], s: [0.1, 1.2, 0.1], r: [0, 0, -0.3], sway: 0.2, base: 0.3 });
  },
  bank(k, P, x) {
    k.add(cyl(1, 1.1, 22), P.edge, { p: [x, -1.4, 0.7], s: [2.1, 1.6, 1.5] });
    k.add(cyl(1, 1, 22), P.floor, { p: [x, 0.18, 0.7], s: [2.1, 0.12, 1.5] });
    // it has got up
    for (const [a, b] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) k.add(cyl(0.8, 1, 6), 0x2f3f8a, { p: [x + 0.9 + a * 1.4, 0.2, b - 0.3], s: [0.08, 1.1, 0.08], r: [b * -0.3, 0, a * 0.3] });
    k.add(box(), 0x9fe0c8, { p: [x + 0.9, 1.72, -0.3], s: [1.35, 0.95, 1.05] });
    k.add(cyl(0.02, 1, 4), 0xff5a4a, { p: [x + 0.9, 2.18, -0.3], s: [1.25, 0.8, 1.05], r: [0, PI / 4, 0] });
    for (const s of [-0.3, 0.3]) k.add(box(), 0xffd23d, { p: [x + 0.9 + s, 1.78, 0.24], s: [0.3, 0.36, 0.04], glow: 1 });
  },
}; // prettier-ignore
// somebody large, or the good ship: they float, and lift when the water does
function afloat(k, n, x, z) {
  const P = PAL[n.region];
  if (n.region === 'back') {
    k.add(orb(18, 12), P.floor, { p: [x + 0.1, -0.2, z], s: [1.5, 0.62, 0.85] });
    k.add(orb(10, 8), P.floor, { p: [x - 1.45, 0.02, z], s: [0.42, 0.2, 0.3] });
    for (const s of [-1, 1])
      k.add(orb(8, 6), P.edge, { p: [x - 1.95, 0.24, z + s * 0.28], s: [0.34, 0.07, 0.24], r: [0, s * -0.7, 0.3] });
    k.add(orb(6, 5), INK, { p: [x + 1.28, 0.08, z + 0.52], s: 0.08, glow: 1 });
  } else {
    // cut like the paper is, and going the same way as you
    k.add(hull(), P.edge, { p: [x, -0.32, z], s: [1.05, 0.62, 1.05] });
    k.add(hull(), P.floor, { p: [x, 0.3, z], s: [1.12, 0.12, 1.14] });
    k.add(cyl(0.7, 1, 6), P.edge, { p: [x - 0.75, 0.3, z - 0.15], s: [0.06, 1.9, 0.06] });
    k.add(cone(4), 0xfff1d8, { p: [x - 0.42, 0.75, z - 0.15], s: [0.5, 1.3, 0.04], glow: 1 });
    k.add(box(), P.prop2, { p: [x - 0.75, 2.12, z - 0.15], s: [0.4, 0.2, 0.03], glow: 1 });
  }
}
let H0;
const hull = () => (H0 = H0 || new THREE.ExtrudeGeometry(new THREE.Shape([[-1.2, -0.42], [0.6, -0.48], [1.5, 0], [0.6, 0.48], [-1.2, 0.42]].map((p) => new THREE.Vector2(...p))), { depth: 1, bevelEnabled: false }).rotateX(-PI / 2)); // prettier-ignore
// ------------------------------------------------------------ all of it
// J: the journey. o: { still(), met(k): do you know them, blade, path(kind): a picture for a sort of place }
export function coast3(g, stand, J, o) {
  const T = new THREE.Group(),
    M = R.chart(J),
    N = R.ENDCOL,
    X0 = -4 * S,
    X1 = (N + 5) * S,
    k = new Kit(),
    legx = (i) => (i <= 0 ? X0 : i >= R.LEGS ? X1 : (4 * i + 0.5) * S);
  g.add(T);
  // the sand, all the way down to where it is only sea bed
  k.add(skin(run(X0, X1, 110, (x) => run(-2.2, 9.4, 11, (z) => [x, sand(x, z) - 0.3 * sin(x * 0.4) * max(0, z - 4) * 0.4, z]))), 0xffe2a4); // prettier-ignore
  for (let i = 0; i < R.LEGS; i++) {
    const P = PAL[J.order[i]],
      a = legx(i),
      b = legx(i + 1),
      n = floor((b - a) / 0.5);
    k.add(skin(run(a, b, n, (x) => [[x, TOP - 0.18, edge(x) + 0.02], [x, 0.3, edge(x) + 0.34]])), 0xb9654a); // prettier-ignore
    k.add(skin(run(a, b, n, (x) => [[x, TOP, edge(x)], [x, TOP - 0.24, edge(x) + 0.06]])), mix(P.floor, INK, 0.25)); // prettier-ignore
    k.add(skin(run(a, b, n, (x) => [[x, TOP, -9.5], [x, TOP, edge(x)]])), P.floor); // prettier-ignore
    // where one ends and the next begins, somebody has put a row of stones
    if (i) for (let j = 0; j < 8; j++) k.add(orb(6, 5), CREAM, { p: [a + 0.1 * sin(j * 5), TOP, -8.8 + j * 0.92], s: [0.17, 0.13, 0.15] }); // prettier-ignore
    for (let j = 0, x = a + 0.9; x < b - 0.4; x += 1.32, j++) if (x > -1.2 * S) ON[J.order[i]](k, P, x, j);
    for (let x = a + 0.4; x < b; x += 0.95) k.add(box(), 0x8f4a3a, { p: [x, 0.95, edge(x) + 0.24], s: [0.05, 1.0, 0.05], r: [-0.17, 0, 0.1 * sin(x * 9)] }); // prettier-ignore
    MARK[J.order[i]](k, P, (4 * i + 4) * S);
  }
  // home, a long way back already
  for (let i = 0; i < 6; i++) k.add(cyl(0.94, 1, 16), i % 2 ? CREAM : RED, { p: [-1.7 * S, TOP + i * 0.62, -5], s: [1.3 - i * 0.12, 0.62, 1.3 - i * 0.12] }); // prettier-ignore
  k.add(cone(12), GOLD, { p: [-1.7 * S, TOP + 3.7, -5], s: [0.8, 0.7, 0.8] });
  // and as far as it goes: a light, left on
  k.add(cyl(0.7, 1, 12), CREAM, { p: [(N + 0.2) * S, TOP, -4.4], s: [0.62, 2.6, 0.62] });
  k.add(cone(10), RED, { p: [(N + 0.2) * S, TOP + 3.1, -4.4], s: [0.7, 0.6, 0.7] });
  k.add(cyl(1, 1, 10), 0xffe45c, { p: [(N + 0.2) * S, TOP + 2.6, -4.4], s: [0.42, 0.5, 0.42], glow: 1 });
  // where you can stop: a stone if it is on the sand, and the post with its sign
  const up = {}, // how high you stand at each
    float = new Kit();
  for (const n of M.N) {
    const [x, z] = at(n);
    if (n.lane === 2) {
      up[n.id] = null; // whatever the water is
      afloat(float, n, x, z);
      float.add(cyl(1, 1, 6), DARK, { p: [x, 0.3, z - 0.3], s: [0.05, 1.2, 0.05] });
      continue;
    }
    const y = n.lane ? max(0.42, sand(x, z) + 0.25) : TOP + 0.06;
    up[n.id] = y;
    if (n.kind === 'deep')
      for (let i = 0; i < 5; i++) {
        k.add(box(), i % 2 ? WOOD : 0xc98347, { p: [x, 0.62, z - 0.2 + i * 0.55], s: [1.5, 0.12, 0.5] });
        if (i % 2 === 0) for (const s of [-0.7, 0.7]) k.add(cyl(0.9, 1, 6), DARK, { p: [x + s, -1.4, z - 0.2 + i * 0.55], s: [0.09, 2.5, 0.09] }); // prettier-ignore
      }
    else k.add(cyl(0.86, 1, 14), n.lane ? 0xd9b98a : mix(PAL[J.order[clamp(n.leg, 0, 2)]].floor, CREAM, 0.6), { p: [x, n.lane ? sand(x, z) - 0.2 : TOP - 0.05, z], s: [0.66, y - (n.lane ? sand(x, z) - 0.2 : TOP - 0.05), 0.6] }); // prettier-ignore
    k.add(cyl(1, 1, 6), DARK, { p: [x, y - 0.1, z - 0.3], s: [0.05, 1.3, 0.05] });
  }
  T.add(k.mesh());
  const fl = new THREE.Group();
  fl.add(float.mesh());
  T.add(fl);
  // hills, a long way off
  const far = new Kit();
  for (let i = 0; i < 9; i++) far.add(poly([[-4, 0], [-2, 2.2 + 0.9 * sin(i * 3), 0.4, 1.5 + sin(i)], [2.4, 0.9, 4.4, 0]]), i % 2 ? 0x55b7ab : 0x6cc9bb, { p: [X0 + i * 7, TOP - 0.3, -11 - (i % 2) * 2], s: 1.25, haze: -9 }); // prettier-ignore
  T.add(far.flat());
  // the sea: a bed, so that there is something under it, and the water, which you can see the sand through
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 80, 60).rotateX(-PI / 2), flat(0x134a9e)),
    sea = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 80, 60).rotateX(-PI / 2), flat(0x1f6fd0, { transparent: true, opacity: 0.86, depthWrite: false })); // prettier-ignore
  bed.position.set((X0 + X1) / 2, -1.75, 33);
  sea.position.set((X0 + X1) / 2, 0, 28);
  sea.renderOrder = 1;
  T.add(bed, sea);
  const dash = new Kit();
  for (let i = 0; i < 70; i++) dash.add(box(), i % 3 ? 0x7fb6ff : 0xffffff, { p: [X0 + ((i * 7.37) % (X1 - X0)), 0.02, 2.9 + ((i * 2.31) % 11)], s: [0.6 + (i % 4) * 0.35, 0.012, 0.05], haze: -9 }); // prettier-ignore
  const lines = dash.flat();
  lines.renderOrder = 2;
  T.add(lines);
  // where it meets the sand, it is white, and never quite still
  const FN = 150,
    fg = new THREE.BufferGeometry(),
    fp = new Float32Array((FN + 1) * 6);
  fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  fg.setIndex(run(0, FN - 1, FN - 1, (i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
  const foam = new THREE.Mesh(fg, flat(0xffffff, { transparent: true, opacity: 0.95, depthWrite: false }));
  foam.frustumCulled = false;
  foam.renderOrder = 3;
  T.add(foam);
  // ---------------------------------------------------------- it
  const it = new THREE.Group(),
    wk = new Kit(),
    // from under the lip, over the top, and back down behind
    shape = [[-0.1, -1.6], [-0.75, 0.2], [-0.95, 1.3], [-0.5, 2.3], [0.35, 2.9], [0.72, 2.75], [0.5, 3.35], [-0.35, 3.75], [-1.5, 3.7], [-3.4, 3.2], [-7, 2.7], [-22, 2.4]], // prettier-ignore
    bands = [0x1668a8, 0x1f8fc4, 0x2fb3c4, 0x6fe0cf, 0xffffff, 0xffffff, 0xffffff, 0x9af0e0, 0x3cc0c8, 0x1f8fc4, 0x1a6fb4], // prettier-ignore
    curl = (z, j) => [shape[j][0] + 0.5 * sin(z * 0.62 + 0.4) + 0.26 * sin(z * 1.6), shape[j][1] * (1 + 0.07 * sin(z * 0.9)) + (j > 3 && j < 8 ? 0.16 * sin(z * 2.7) : 0), z]; // prettier-ignore
  for (let j = 0; j < shape.length - 1; j++) wk.add(skin(run(-9.5, 16, 44, (z) => [curl(z, j), curl(z, j + 1)])), bands[j]);
  for (let i = 0; i < 26; i++) {
    const z = -9 + i * 0.96,
      [x, y] = curl(z, 5);
    wk.add(orb(9, 7), 0xffffff, { p: [x + 0.02, y - 0.05, z], s: 0.24 + 0.13 * sin(i * 2.3) ** 2 });
  }
  it.add(wk.mesh());
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(),
      q = new Kit();
    q.add(orb(18, 14), 0xe9ff4d, { s: [0.5, 0.82, 0.78], glow: 1 });
    e.add(q.mesh());
    const p = new Kit();
    p.add(orb(12, 9), INK, { p: [0.38, 0, 0], s: [0.2, 0.36, 0.33], glow: 1 }).add(orb(6, 5), 0xffffff, { p: [0.56, 0.14, 0.1], s: 0.09, glow: 1 }); // prettier-ignore
    e.p = p.mesh();
    e.add(e.p);
    e.s = s;
    it.add(e);
    return e;
  });
  T.add(it);
  // ---------------------------------------------------------- signs. One sheet of them, always turned to whoever is looking
  const cv = document.createElement('canvas'),
    CW = 8,
    CH = 5,
    PX = 128;
  cv.width = CW * PX;
  cv.height = CH * PX;
  const q2 = cv.getContext('2d'),
    tex = new THREE.CanvasTexture(cv),
    sg = new THREE.BufferGeometry(),
    L = M.N.filter((n) => n.kind !== 'start'),
    sp = new Float32Array(L.length * 12),
    uv = new Float32Array(L.length * 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  L.forEach((n, i) => {
    const u = (i % CW) / CW,
      v = 1 - (floor(i / CW) + 1) / CH;
    uv.set([u, v, u + 1 / CW, v, u + 1 / CW, v + 1 / CH, u, v + 1 / CH], i * 8);
  });
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  sg.setIndex(L.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((j) => i * 4 + j)));
  const signs = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, toneMapped: false }));
  signs.frustumCulled = false;
  signs.renderOrder = 4;
  T.add(signs);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.95, 40).rotateX(-PI / 2), flat(GOLD));
  halo.renderOrder = 4;
  T.add(halo);
  const me = new Squid(T, { size: 0.62 });
  me.setBlade(o.blade);
  const ms = { x: 0, z: 0, y: 0, a: 1, st: 'free', t: 0, vx: 0, vz: 0 };
  // ---------------------------------------------------------- everything that depends on where you have got to
  let ways = null,
    pawns = null,
    rig = null,
    seat = null,
    hot = null, // the place somebody is looking at
    level = null,
    seaX = null,
    look = null,
    walk = 0,
    from = null,
    J0 = J;
  const node = (id) => M.N[id],
    y0 = (n) => (up[n.id] == null ? SEA[R.water(J0)] + 0.5 : up[n.id]),
    big = (n) => n.kind === 'master' || n.kind === 'end',
    size = (n) => (big(n) ? 0.92 : n.id === hot ? 0.82 : 0.68);
  const sync = (J, first) => {
    J0 = J;
    const here = R.node(J),
      w = R.water(J),
      open = new Map(R.ways(J).map((q) => [q.to.id, q])),
      lv = SEA[w];
    // signs
    q2.clearRect(0, 0, cv.width, cv.height);
    L.forEach((n, i) => {
      const q = open.get(n.id),
        go = q && !q.no,
        done = J.done[n.id],
        known = big(n) || abs(n.c - here.c) <= 2.2 || done;
      q2.save();
      q2.translate((i % CW) * PX + PX / 2, floor(i / CW) * PX + PX / 2);
      const disc = (r, c) => {
        q2.fillStyle = c;
        q2.beginPath();
        q2.arc(0, 0, r, 0, 7);
        q2.fill();
      };
      disc(62, '#1b0d2b');
      disc(56, go ? '#ffc400' : '#1b0d2b');
      disc(go ? 45 : 54, done ? '#c9b48c' : big(n) ? '#ffc400' : go ? '#ffffff' : '#fff4dc');
      q2.lineCap = q2.lineJoin = 'round';
      q2.strokeStyle = '#1b0d2b';
      q2.globalAlpha = done ? 0.4 : 1;
      q2.scale(1.62, 1.62);
      q2.translate(-24, -24);
      q2.lineWidth = 4.4;
      q2.stroke(new Path2D(known ? glyphOf(n, o.path) : HUH));
      q2.globalAlpha = 1;
      if (done) {
        q2.strokeStyle = '#ff3b2f';
        q2.lineWidth = 7;
        q2.stroke(new Path2D('M9 25L20 36 40 11'));
      }
      q2.restore();
      if (n.only != null && !done) {
        // only at one end of the tide
        q2.save();
        q2.translate((i % CW) * PX + PX - 24, floor(i / CW) * PX + PX - 24);
        disc(23, '#1b0d2b');
        disc(19, n.only === w ? '#ffc400' : '#1b0d2b');
        q2.strokeStyle = n.only === w ? '#1b0d2b' : '#7de3ff';
        q2.lineWidth = 5;
        q2.stroke(new Path2D('M-12-4q6-6 12 0t12 0M-12 7q6-6 12 0t12 0'));
        q2.restore();
      }
    });
    tex.needsUpdate = true;
    // the ways between them, for as far as anybody could see
    if (ways) (T.remove(ways), ways.traverse((q) => q.geometry && q.geometry.dispose()));
    const f = new Kit();
    for (const e of M.E) {
      const a = node(e.a),
        b = node(e.b);
      if (b.c < here.c - 2 || a.c > here.c + 5) continue;
      const near = e.a === here.id || e.b === here.id,
        q = near && open.get(e.a === here.id ? e.b : e.a),
        go = q && !q.no,
        been = J.path.some((p, i) => i && ((J.path[i - 1] === e.a && p === e.b) || (J.path[i - 1] === e.b && p === e.a))),
        [ax, az] = at(a),
        [bx, bz] = at(b),
        len = hypot(bx - ax, bz - az),
        sway = e.way === 'raft' ? 0.7 : e.way === 'path' ? -0.7 : 0,
        P = (u) => {
          const x = ax + (bx - ax) * u,
            z = az + (bz - az) * u + 4 * u * (1 - u) * sway;
          return [x, max(high(x, z), e.way === 'raft' ? lv : -9, lv) + 0.07, z];
        },
        n = max(4, floor((len - 1.3) / (e.way === 'raft' ? 0.62 : e.way === 'sand' ? 0.36 : 0.26))),
        put = (w, y, c, all) => {
          for (let i = 0; i < n; i++) {
            const u = 0.65 / len + ((i + 0.5) / n) * (1 - 1.3 / len),
              p = P(u),
              r = P(u + 0.01),
              turn = Math.atan2(-(r[2] - p[2]), r[0] - p[0]),
              lie = Math.atan2(r[1] - p[1], hypot(r[0] - p[0], r[2] - p[2]));
            if (abs(lie) > 1.2) continue; // up the face of it
            const l = all || e.way === 'path' ? ((len - 1.3) / n) * 1.12 : e.way === 'raft' ? 0.36 : 0.15;
            f.add(box(), c, { p: [p[0], p[1] + y, p[2]], s: [l, 0.03, w], r: [0, turn, lie], haze: -9 });
          }
        };
      if (go) put(0.34, 0, GOLD, 1);
      put(near || been ? 0.13 : 0.08, 0.03, been ? RED : near ? INK : mix(e.way === 'raft' ? 0x1f6fd0 : e.way === 'path' ? PAL[J.order[clamp(a.leg, 0, 2)]].floor : 0xffe2a4, INK, 0.5)); // prettier-ignore
    }
    ways = f.flat();
    ways.renderOrder = 3;
    T.add(ways);
    // whoever is still waiting, as a shape
    if (pawns) (T.remove(pawns), pawns.traverse((q) => q.geometry && q.geometry.dispose()));
    const pk = new Kit();
    for (const n of M.N) {
      if (n.kind !== 'master' || J.done[n.id] || n.id === hot) continue;
      const [x, z] = at(n),
        c = o.met(n.who) ? (INKCOL[n.who] ?? 0xffecd2) : INK;
      pk.add(spun('hpawn', pawn, 14), c, { p: [x + 0.75, y0(n), z - 0.35], s: 0.62 });
      for (const s of [-0.09, 0.09]) pk.add(orb(6, 5), c === INK ? CREAM : INK, { p: [x + 0.75 + s, y0(n) + 1.08, z - 0.15], s: [0.05, 0.07, 0.05], glow: 1 }); // prettier-ignore
    }
    pawns = pk.mesh();
    T.add(pawns);
    if (first) {
      const L2 = J.path;
      from = L2.length > 1 && !o.still() ? node(L2[L2.length - 2]) : null;
      walk = from && from.id !== here.id ? 0 : 1;
    }
  };
  sync(J, true);
  const V3 = new THREE.Vector3();
  return {
    sync,
    // look at one of the places. null: at all of it
    look(id) {
      if (id === hot) return;
      hot = id;
      sync(J0);
      if (rig) (rig.dispose(), T.remove(seat), (rig = null));
      const n = id != null && node(id);
      if (!n || n.kind !== 'master' || J0.done[id] || !RIGS[n.who]) return;
      const [x, z] = at(n);
      seat = new THREE.Group();
      seat.position.set(x + 1, y0(n), z - 0.3);
      seat.scale.setScalar(0.62);
      T.add(seat);
      rig = RIGS[n.who](seat);
      const d = MASTERS[n.who];
      rig.o = { k: n.who, x: 0, z: 0, y: 0, a: 0.3, st: 'idle', t: 0, combo: 0, flash: 0, spawnT: 0, d, r: d.r || 0.7, hp: 1, max: 1, post: 0, postMax: 1, eyes: 1, low: 0, master: 1 }; // prettier-ignore
      flatShade(seat);
    },
    // where on the glass each of the places you could go to is
    spots: () =>
      R.ways(J0)
        .filter((q) => !q.no)
        .map(({ to }) => {
          const [x, z] = at(to);
          V3.set(x + T.position.x, (up[to.id] ?? level + 0.5) + 1.25, z).project(stand.cam);
          return [to.id, V3.x * 0.5 + 0.5, 0.5 - V3.y * 0.5];
        }),
    update(dt, t) {
      const still = o.still(),
        here = R.node(J0),
        n = hot != null ? node(hot) : null,
        K = still ? 1e4 : 1,
        go = (a, b, r) => (a == null ? b : damp(a, b, r * K, dt));
      level = go(level, SEA[R.water(J0)], 1.9);
      const lv = level + (still ? 0 : 0.035 * sin(t * 1.1));
      sea.position.y = lv;
      fl.position.y = lv + 0.04 * (still ? 0 : sin(t * 1.4));
      lines.position.set(still ? 0 : 0.5 * sin(t * 0.35), lv, 0);
      for (let i = 0; i <= FN; i++) {
        const x = X0 + ((X1 - X0) * i) / FN;
        // how far down the sand is still dry
        let z = -1.3 + (0.55 - lv) / 0.3;
        for (let j = 0; j < 3; j++) z += (sand(x, z) - lv) / 0.3;
        z = max(z, edge(x) + 0.3) + (still ? 0 : 0.09 * sin(t * 1.3 + x * 0.8));
        fp.set([x, lv + 0.035, z - 0.1, x, lv + 0.035, z + 0.13 + 0.05 * sin(x * 2.1)], i * 6);
      }
      fg.attributes.position.needsUpdate = true;
      // it. It does not go past you
      seaX = go(seaX, J0.sea, 1.6);
      it.position.set(seaX * S - 1.15, lv + (still ? 0 : 0.12 * sin(t * 0.9)) - 0.1, 0);
      // it keeps its eyes above it, to see where you have got to
      for (const e of eyes) {
        const z = 0.1 + e.s * 1.05,
          [x, y] = curl(z, 6);
        e.position.set(x - 0.25, y + 0.5, z);
        e.scale.set(1, (t + 1) % 5.3 < 0.13 && !still ? 0.08 : 1, 1);
        e.rotation.y = -0.7;
        e.p.position.set(0, 0.06 * sin(t * 0.7), 0.1 * sin(t * 0.31));
      }
      // you, walking on from where you were the last time anybody looked at this
      const [hx, hz] = at(here),
        hy = up[here.id] == null ? lv + 0.42 : up[here.id];
      if (walk < 1) walk = min(1, walk + dt / 1.1);
      const u = walk * walk * (3 - 2 * walk),
        [ox, oz] = from ? at(from) : [hx, hz],
        nx = ox + (hx - ox) * u,
        nz = oz + (hz + 0.12 - oz) * u;
      Object.assign(ms, { vx: walk < 1 ? 4 : 0, vz: 0 });
      ms.x = nx;
      ms.z = nz;
      ms.y = walk < 1 ? max(high(nx, nz), lv) + 0.22 * abs(sin(walk * 14)) : hy + (still ? 0 : 0.05 * abs(sin(t * 2.2)));
      if (n) ms.a = damp(ms.a, Math.atan2(at(n)[0] - hx, at(n)[1] - hz), 6, dt);
      ms.t += dt;
      me.update(ms, dt);
      if (rig) ((rig.o.t += dt), rig.update(rig.o, dt, 0.28));
      const hn = n || here,
        [gx, gz] = at(hn);
      halo.position.set(gx, (up[hn.id] ?? lv + 0.42) + 0.05, gz);
      halo.scale.setScalar(1 + (still ? 0 : 0.06 * sin(t * 4)));
      // and where to look from: enough of what is behind you, and rather more of what is not
      const want = (here.c + 0.55 + (n ? (n.c - here.c) * 0.22 : 0)) * S;
      look = go(look, want, 4);
      T.position.x = -look;
    },
    after(w, h) {
      const [, , ww, wh] = stand.win,
        c = stand.cam,
        fov = (c.fov * PI) / 360,
        d = max((16.4 * h) / (ww * w), 9.4 / wh) / (2 * Math.tan(fov)),
        yaw = 0.2 + clamp(stand.yaw, -0.75, 0.75),
        pit = 0.56,
        [x, y, z] = [d * sin(yaw) * cos(pit), d * sin(pit), d * cos(yaw) * cos(pit)];
      stand.yaw = clamp(stand.yaw, -0.75, 0.75);
      c.position.set(x, y + 0.5, z);
      c.lookAt(0, 0.55, 0.4);
      stand.sun.position.set(-x * 1.6 - 5, 5.5, -30);
      stand.sun.quaternion.copy(c.quaternion);
      stand.sun.scale.setScalar(7);
      c.updateMatrixWorld();
      // signs
      const r = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0),
        v = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1);
      L.forEach((n, i) => {
        const [px, pz] = at(n),
          s = size(n),
          py = (up[n.id] ?? fl.position.y + 0.5) + 0.95 + s * 0.45 + (n.id === hot ? 0.1 * abs(sin(performance.now() / 260)) : 0);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], j) =>
          sp.set([px + (r.x * a + v.x * b) * s, py + (r.y * a + v.y * b) * s, pz - 0.3 + (r.z * a + v.z * b) * s], i * 12 + j * 3),
        ); // prettier-ignore
      });
      sg.attributes.position.needsUpdate = true;
    },
    dispose() {
      if (rig) rig.dispose();
      me.dispose();
      T.traverse((q) => q.geometry && q.geometry.dispose());
      tex.dispose();
      signs.material.dispose();
      g.remove(T);
    },
  };
}
const glyphOf = (n, path) => (n.kind === 'master' ? path(n.who) : MARKS[n.kind] || path(n.kind));

// ------------------------------------------------------------ the page
const TIDY = R.WATER,
  COL = { master: '#ffc400', end: '#ffc400', back: '#ffd9a0', wait: '#9fdcff', no: '#b9ab9c' };
// co: the Coast. m: the menu
export function roadScreen(m, co) {
  let T = null; // the model, while there is one
  const J = () => co.J(),
    pic = (d) => svg('0 0 48 48', `<path d="${d}"/>`),
    dial = (w) => {
      const y = [34, 24, 14, 24][w];
      return svg('0 0 48 48', `<clipPath id="lastdl"><circle cx="24" cy="24" r="21"/></clipPath><circle cx="24" cy="24" r="21" fill="#ffe2a4"/><path d="M-12 ${y}q6-5 12 0t12 0 12 0 12 0 12 0V60H-12z" fill="#1f6fd0" clip-path="url(#lastdl)"/>${w % 2 ? `<path d="${w === 1 ? 'M24 38V24M18 30l6-7 6 7' : 'M24 26v13M18 33l6 7 6-7'}" stroke="#1b0d2b" stroke-width="4"/>` : ''}<circle cx="24" cy="24" r="21" stroke="#1b0d2b" stroke-width="4"/>`, 'lastdial'); // prettier-ignore
    };
  // the same places again, on the model, to be pressed there
  const over = el('div', 'lastspots');
  let B = new Map();
  const spots = () => {
    if (!T) return;
    const P = T.spots(),
      s = new Set(P.map((q) => q[0]));
    for (const [id, b] of B) if (!s.has(id)) (b.remove(), B.delete(id));
    for (const [id, x, y] of P) {
      let b = B.get(id);
      if (!b) {
        b = el('button', 'nd go');
        b.tabIndex = -1;
        b.dataset.k = 'n' + id;
        b.onclick = () => m.d && m.top.id === 'road' && co.go(id);
        B.set(id, b);
        over.append(b);
      }
      b.style.transform = `translate(${(x * innerWidth).toFixed(1)}px,${(y * innerHeight).toFixed(1)}px)`;
    }
    if (over.parentNode !== $('mn-win')) $('mn-win').append(over);
  };
  return {
    name: () => {
      const n = R.node(J());
      return n.kind === 'start' ? 'Along' : n.name;
    },
    sub: () => co.line(),
    // on a phone held up, the ways are what a thumb is after, if there are many
    near: 1,
    leaf: () => (innerWidth < innerHeight * 0.9 && R.ways(J()).filter((q) => !q.back).length > 1 ? 'half' : 'slim'),
    hold: 1,
    esc: 'Pause',
    field: () => ({ spit: 'sea', ring: 'gold', bank: 'rose' })[J().order[clamp(R.node(J()).leg, 0, 2)]] || 'sea',
    back: () => (co.x.stop(), true),
    out() {
      over.remove();
      B.clear();
      over.replaceChildren();
    },
    every: spots,
    view(k) {
      const id = k && /^n\d/.test(k) ? +k.slice(1) : null;
      if (T) T.look(id);
      document.querySelectorAll('#rm-l .way').forEach((b) => b.classList.toggle('look', b.dataset.k === k));
      return {
        key: 'coast', bare: 1, yaw: 0,
        make: (g, stand) => {
          T = coast3(g, stand, J(), { still: co.x.still, blade: co.c.sim.p.blade, met: (q) => !!co.c.led().m[q], path: co.x.path }); // prettier-ignore
          T.look(id);
          const mine = T;
          return { ...mine, dispose: () => (mine.dispose(), T === mine && (T = null)) };
        },
      }; // prettier-ignore
    },
    body(box) {
      const j = J(),
        w = R.water(j),
        ways = R.ways(j),
        here = R.node(j),
        L = [];
      if (T) T.sync(j);
      const card = (k, cls, d, b, em, sp, f) => {
        const q = m.slab(k, pic(d), b, [em, sp], f, { no: !f, col: COL[cls] });
        q.classList.add('way', ...(cls ? [cls] : []));
        L.push(q);
      };
      const put = (q) => {
        const K = R.KINDS[q.to.kind],
          what = j.done[q.to.id] ? 'You have been here' : q.to.kind === 'master' ? 'Somebody is waiting' : q.to.kind === 'end' ? K.name : `${K.name}. ${K.gives}`, // prettier-ignore
          how = q.no || R.WAYS[q.way].name + (q.cost > 1 ? '. It takes twice as long' : '');
        card('n' + q.to.id, q.no ? 'no' : q.back ? 'back' : q.to.kind, glyphOf(q.to, co.x.path), q.to.name, what, how, q.no ? null : () => co.go(q.to.id)); // prettier-ignore
      };
      const on = ways.filter((q) => !q.back);
      on.forEach(put);
      ways.filter((q) => q.back && !j.done[q.to.id] && q.to.kind !== 'start' && !q.no).slice(0, 1).forEach(put); // prettier-ignore
      if (here.kind !== 'start' || on.some((q) => q.no))
        card('wait', 'wait', MARKS.wait, 'Wait for the water', `${TIDY[(w + 1) % 4]} next`, 'It comes a little closer', () => co.wait()); // prettier-ignore
      const first = L.find((q) => !q.classList.contains('no'));
      if (first) first.dataset.first = 1;
      const list = el('div', 'mslabs'),
        top = el('div', 'lastwater'),
        say = el('div');
      list.id = 'rm-l';
      list.append(...L);
      say.append(el('b', '', TIDY[w]));
      if (j.kept.length) say.append(el('span', '', `It is looking after ${j.kept.length === 1 ? 'something' : j.kept.length + ' things'} of yours`)); // prettier-ignore
      top.append(dial(w), say);
      box.append(top, list);
    },
  };
}
