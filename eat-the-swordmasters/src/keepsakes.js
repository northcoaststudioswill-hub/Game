// The things growth.js puts on the shore and on you: what you want, how you might set out, what the sea brought, what people made,
// and everything you can wear. Shapes only. shore.js calls dress() at the end of building; it owns the inks, the light and the ground.
import * as THREE from 'three';
import { C, V, ink, part, Strands, lathe, ball, bladeGeo, merge, TAU } from './gfx.js';
import { RIGS, INKCOL } from './rigs.js';
import { HUNTER } from './data.js';
import { PLACES, WAYS } from './wants.js';
const { sin, cos, PI, hypot, abs, max } = Math;
const cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n),
  box = (x, y, z) => new THREE.BoxGeometry(x, y, z),
  cone = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n),
  tor = (R, r, a = 8, b = 22) => new THREE.TorusGeometry(R, r, a, b);
const JAR = () => lathe([[0, 0], [0.24, 0.02], [0.3, 0.2], [0.27, 0.42], [0.17, 0.5], [0.2, 0.56], [0, 0.56]], 12), // prettier-ignore
  BOWL = () => lathe([[0, 0], [0.18, 0.02], [0.32, 0.2], [0.34, 0.26], [0.28, 0.24], [0, 0.1]], 12); // prettier-ignore

// one mesh to an ink, for anything that moves all of a piece
function fuse(g) {
  const B = new Map();
  for (const m of g.children.slice()) {
    if (!m.isMesh) {
      fuse(m);
      continue;
    }
    // part() hangs an outline and a shadow on a mesh, unless it was told not to
    const k = m.material.uuid + m.children.length + (m.children[0] ? m.children[0].material.uuid : '');
    m.updateMatrix();
    const q = new THREE.BufferGeometry();
    for (const a of ['position', 'normal']) q.setAttribute(a, m.geometry.attributes[a].clone());
    q.setIndex(m.geometry.index);
    q.applyMatrix4(m.matrix);
    g.remove(m);
    m.geometry.dispose();
    B.has(k) ? B.get(k).L.push(q) : B.set(k, { m, L: [q] });
  }
  B.forEach(({ m, L }) => {
    const n = part(merge(L), m.material, { out: false, sh: false });
    m.children.forEach((c) => {
      const o = new THREE.Mesh(n.geometry, c.material);
      o.frustumCulled = false;
      o.renderOrder = c.renderOrder;
      n.add(o);
    });
    g.add(n);
  });
  return g;
}
// ------------------------------------------------------------------ where the fixed things stand, by the shape of the island
const AT = {
  wide: {
    cord: [-3.5, -3.2], pool: [-0.7, 2.75], plank: [1.3, 6.95],
    ways: [[-1.4, -5.5], [1.4, -5.5], [-1.4, -4.1], [1.4, -4.1], [-1.4, -2.7], [1.4, -2.7], [2.4, -4.7], [-2.4, -4.8], [2.35, -3.35]],
  },
  tall: {
    cord: [-3.1, -5.6], pool: [-1.7, 3.0], plank: [1.7, 11.5],
    ways: [[-1.6, -11.0], [1.6, -11.0], [-1.6, -10.0], [1.6, -10.0], [-1.6, -9.0], [1.6, -9.0], [1.6, -8.0], [-1.6, -8.0], [1.6, -7.0]],
  },
}; // prettier-ignore
// where people's things would like to be, as a fraction of the island. They shuffle along until there is room
export const LIKES = {
  table: [0.22, 0.42, 1.4], posts: [0.35, 0.05, 1.1], signpost: [0.3, -0.42, 0.5], garden: [-0.52, 0.78, 1.3], chimes: [0.72, -0.4, 0.7],
  kite: [-0.42, 0.42, 0.4], stones: [0.34, 0.12, 1.1], glass: [0.62, 0.62, 0.5], ribbon: [-0.42, -0.78, 0.5], bell: [0.12, -0.12, 0.6],
  boat: [-0.86, 0.36, 1.3], swing: [0.88, 0.3, 1.2], effigy: [0.9, -0.12, 0.6], bench: [0.3, 0.82, 0.9], frame: [-0.86, 0.02, 0.8], pell: [-0.2, -0.62, 0.7],
}; // prettier-ignore
export function spot(sh, id) {
  const { rx, rz } = sh.L,
    [fx, fz, r] = Array.isArray(id) ? id : LIKES[id];
  let b = null,
    bs = 1e9;
  for (let i = 0; i < 160; i++) {
    const a = i * 2.4,
      d = 0.42 * Math.sqrt(i),
      x = fx * rx + sin(a) * d,
      z = fz * rz + cos(a) * d;
    let c = d;
    c += 90 * max(0, sh.edge(x, z) + r / sh.L.rx - (id === 'boat' ? 1.1 : 0.95));
    for (const q of sh.solid) c += 9 * max(0, q.r + r + 0.65 - hypot(q.x - x, q.z - z));
    for (const q of sh.free || []) c += 9 * max(0, q.r + r + 0.3 - hypot(q.x - x, q.z - z));
    if (abs(x) < 2.2 + r && z < 2.2) c += 40; // the way up stays clear
    // not in front of somebody's face
    for (const A of sh.actors) if (abs(A.x - x) < r + 0.7 && z > A.z && z - A.z < 2.6) c += 2.5;
    if (c < bs) {
      bs = c;
      b = [x, z];
    }
  }
  return b;
}

const SMALL = {
  // each builds something about knee high in a group, standing on the sand
  plain(k) {
    k.put(tor(0.3, 0.06), 'cream', 0, 0.06, 0, { r: [PI / 2, 0, 0] });
    for (let i = 0; i < 8; i++)
      k.put(ball(0.075, 8, 6), 'dark', 0.46 * sin((i / 8) * TAU), 0.04, 0.46 * cos((i / 8) * TAU), { s: [1, 0.5, 1] });
  },
  shrimp(k) {
    shrimp(k.g, k.M, 1.25);
  },
  meal(k) {
    k.put(cyl(0.46, 0.4, 0.07, 18), 'cream', 0, 0.05, 0);
    k.put(lathe([[0, 0.42], [0.22, 0.37], [0.35, 0.2], [0.38, 0]], 16), 'gold', 0, 0.09, 0); // prettier-ignore
    k.put(ball(0.075, 8, 6), 'red', 0, 0.56, 0);
  },
  walked(k) {
    k.put(cyl(0.045, 0.06, 1.35), 'wood', 0.1, 0.62, 0, { r: [0, 0, -0.16] });
    k.put(tor(0.13, 0.045, 6, 12), 'wood', 0.29, 1.3, 0, { r: [0, 0, 0.4] });
    for (const i of [-1, 1])
      k.put(ball(0.17, 10, 7), 'red', -0.22 + i * 0.11, 0.06, 0.18 - i * 0.05, { s: [0.55, 0.32, 1.25], r: [0, 0.2, 0] });
  },
  window(k) {
    for (const i of [-1, 0, 1]) k.put(box(0.08, 1.0, 0.1), 'wood', i * 0.36, 0.55, 0);
    for (const i of [0, 1, 2]) k.put(box(0.8, 0.08, 0.1), 'wood', 0, 0.09 + i * 0.47, 0);
    k.put(box(0.3, 0.38, 0.03), 'glow', -0.18, 0.32, -0.01, { out: false });
  },
  planted(k) {
    k.put(lathe([[0, 0], [0.24, 0], [0.34, 0.36], [0.38, 0.36], [0.38, 0.44], [0, 0.42]], 12), 'red', 0, 0, 0); // prettier-ignore
    k.put(cyl(0.035, 0.05, 0.55), 'dark', 0, 0.68, 0);
    for (const i of [-1, 1]) k.put(ball(0.16, 10, 7), 'teal', i * 0.16, 0.92, 0, { s: [1.2, 0.35, 0.7], r: [0, 0, i * 0.5] });
  },
  loose(k) {
    // a husk of you, a bit deflated
    k.put(ball(0.34, 14, 10), 'husk', 0, 0.3, -0.05, { s: [1, 0.9, 1.05], r: [-0.4, 0, 0.12] });
    for (const i of [-1, 1]) k.put(ball(0.065, 8, 6), 'ink', i * 0.14, 0.32, 0.27, { s: [1.3, 0.35, 0.6], sh: false });
    for (let i = 0; i < 5; i++) k.put(cone(0.07, 0.5, 5), 'husk', (i - 2) * 0.15, 0.06, 0.3, { r: [PI / 2, 0, -(i - 2) * 0.25] });
  },
  starving(k) {
    k.put(BOWL(), 'cream', 0, 0, 0, { s: 1.35 });
    k.put(cyl(0.05, 0.05, 0.62), 'stone', 0.05, 0.33, 0.05, { r: [0, 0.5, 1.2] });
    for (const i of [-1, 1]) k.put(ball(0.085, 8, 6), 'stone', 0.05 + i * 0.29, 0.33 - i * 0.12, 0.05);
  },
  loud(k) {
    k.put(lathe([[0.05, 0], [0.09, 0.3], [0.16, 0.62], [0.34, 0.86], [0.42, 0.9], [0.32, 0.84], [0, 0.5]], 16), 'gold', -0.28, 0.4, 0, { r: [0, 0, -1.25] }); // prettier-ignore
    k.put(tor(0.17, 0.05, 6, 14), 'gold', -0.16, 0.3, 0, { r: [0, 0, 0] });
  },
};
function shrimp(g, M, s) {
  const w = new THREE.Group(),
    p = M.shrimp || (M.shrimp = ink(0xff9f86, { shade: 0xc2405a, gloss: 0.94 }));
  for (let i = 0; i < 5; i++) {
    const a = 0.5 + i * 0.52;
    w.add(part(ball(0.15 - i * 0.017, 10, 8), p, { p: [0, 0.22 + 0.2 * sin(a), 0.2 * cos(a) + 0.02], s: [0.95, 1, 1.1] }));
  }
  for (const i of [-1, 1]) {
    w.add(part(ball(0.045, 8, 6), M.ink, { p: [i * 0.09, 0.38, 0.29], sh: false, out: false }));
    w.add(part(cone(0.014, 0.42, 4), M.ink, { p: [i * 0.09, 0.52, 0.34], r: [0.5, 0, -i * 0.35], sh: false, out: false }));
  }
  w.add(part(cone(0.13, 0.17, 4), p, { p: [0, 0.2, -0.2], r: [-1.9, 0, 0], s: [1, 1, 0.4] }));
  w.scale.setScalar(s);
  g.add(w);
  return w;
}
const GONE = {
  // the things the sea brings, one or two shapes each. Anything not here is a parcel
  whistle: [[cyl(0.05, 0.06, 0.5), 'gold', 0, 0.08, 0, [0, 0.4, PI / 2]]],
  spoon: [[cyl(0.03, 0.03, 0.5), 'stone', 0, 0.08, 0, [0, 0.4, PI / 2]], [ball(0.12, 10, 7), 'stone', 0.3, 0.08, -0.1]],
  ladle: [[cyl(0.035, 0.035, 0.6), 'wood', 0, 0.1, 0, [0, 0.4, PI / 2]], [ball(0.17, 10, 7), 'wood', 0.34, 0.11, -0.13]],
  elbow: [[box(0.09, 0.09, 0.85), 'wood', 0, 0.09, 0, [0, 0.9, 0]], [box(0.3, 0.07, 0.07), 'red', -0.17, 0.1, -0.15, [0, 0.9, 0]]],
  egg: [[ball(0.2, 12, 9), 'teal', 0, 0.22, 0, [0, 0, 0.2], [0.85, 1.15, 0.85]]],
  oil: [[cyl(0.17, 0.2, 0.3, 12), 'gold', 0, 0.18, 0], [cone(0.06, 0.4, 6), 'gold', 0.2, 0.38, 0, [0, 0, -0.9]]],
  plate: [[cyl(0.34, 0.24, 0.06, 18), 'blue', 0, 0.2, 0, [1.1, 0, 0]]],
  jar: [[JAR(), 'cream', 0, 0, 0]],
  bottle: [[cyl(0.13, 0.14, 0.42, 10), 'teal', 0, 0.14, 0, [0, 0.5, PI / 2]], [cyl(0.05, 0.05, 0.2, 8), 'cream', 0.26, 0.14, -0.14, [0, 0.5, PI / 2]]],
  boot: [[cyl(0.14, 0.15, 0.42, 10), 'ink', 0, 0.26, 0], [ball(0.16, 10, 7), 'ink', 0, 0.1, 0.17, [0, 0, 0], [0.9, 0.7, 1.4]], [ball(0.05, 8, 6), 'glow', 0.06, 0.5, 0.05]],
  sandal: [[ball(0.2, 12, 7), 'red', 0, 0.07, 0, [0, 0.3, 0], [0.6, 0.28, 1.4]]],
  stub: [[cyl(0.1, 0.12, 0.24, 10), 'cream', 0, 0.13, 0], [cone(0.02, 0.1, 5), 'ink', 0, 0.3, 0]],
  cushion: [[ball(0.32, 14, 8), 'red', 0, 0.13, 0, [0, 0.4, 0], [1.1, 0.42, 1.1]]],
  tooth: [[cone(0.1, 0.32, 7), 'cream', 0, 0.12, 0, [1.3, 0, 0.5]]],
  kettle: [[ball(0.24, 14, 10), 'blue', 0, 0.22, 0, [0, 0, 0], [1, 0.85, 1]], [cone(0.05, 0.3, 6), 'blue', 0.28, 0.28, 0, [0, 0, -0.9]], [tor(0.14, 0.03, 6, 14), 'ink', 0, 0.46, 0]],
  stool: [[cyl(0.26, 0.26, 0.08, 12), 'wood', 0, 0.36, 0], [cyl(0.04, 0.05, 0.36), 'wood', -0.14, 0.18, 0.08], [cyl(0.04, 0.05, 0.36), 'wood', 0.14, 0.18, 0.08], [cyl(0.04, 0.05, 0.36), 'wood', 0, 0.18, -0.14]],
  glove: [[ball(0.22, 12, 9), 'cream', 0, 0.16, 0, [0, 0, 0], [1.1, 0.6, 1.2]], [cyl(0.06, 0.07, 0.4), 'cream', 0.05, 0.16, 0.32, [PI / 2, 0, 0]], [cyl(0.05, 0.06, 0.3), 'cream', -0.13, 0.16, 0.28, [PI / 2, 0, 0.2]]],
  comb: [[box(0.6, 0.06, 0.16), 'pink', 0, 0.09, 0, [0, 0.2, 0]], [box(0.34, 0.05, 0.2), 'ink', 0, 0.08, 0.14, [0, 0.2, 0]]],
  button: [[cyl(0.17, 0.17, 0.06, 16), 'ink', 0, 0.16, 0, [1, 0, 0]]],
  string: [[tor(0.16, 0.05, 6, 16), 'pink', 0, 0.07, 0, [PI / 2, 0, 0]]],
}; // prettier-ignore
const parcel = (i) => [
  [box(0.42, 0.07, 0.32), i % 2 ? 'cream' : 'gold', 0, 0.07, 0, [0, 0.4, 0]],
  [cyl(0.06, 0.06, 0.05), 'red', 0.03, 0.12, 0.02],
];
const put = (g, M, L, o = {}) =>
  L.forEach(([geo, m, x, y, z, r, s]) => g.add(part(geo.clone(), M[m], { p: [x, y, z], r, s, ...o })));
export function findMesh(id, M, i = 0) {
  const g = new THREE.Group();
  put(g, M, GONE[id] || parcel(i));
  return fuse(g);
}

// ------------------------------------------------------------------ on the shore
const kit = (sh, g) => ({
  g,
  M: sh.M,
  put: (geo, m, x, y, z, o = {}) => g.add(part(geo, sh.M[m], { p: [x, y, z], ...o })),
});
const group = (sh, x, z, a = 0) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = a;
  sh.g.add(g);
  return g;
};
// G: homecoming.js, which knows what is open and opens the panels
export function dress(sh, G) {
  const M = sh.M,
    at = AT[sh.tall ? 'tall' : 'wide'],
    g = G.g;
  M.husk = ink(0x8f6bd0, { shade: 0x4a2c86, rim: 0xe6d0ff });
  M.water = ink(sh.P.shal, { shade: sh.P.sea, gloss: 0.9 });
  sh.free = [at.cord, at.pool].map(([x, z]) => ({ x, z, r: 1 }));
  for (const k of [-1.6, 0, 1.6]) sh.free.push({ x: at.plank[0] + k, z: at.plank[1], r: 0.9 });
  sh.free.push({ x: at.pool[0], z: at.pool[1] + 1.8, r: 1.2 }); // somewhere to stand while you look
  if (G.has('wants')) cord(sh, G, at.cord);
  if (G.has('wear')) pool(sh, G, at.pool);
  if (G.has('finds')) plank(sh, G, at.plank);
  ways(sh, G, at.ways);
  for (const k of Object.keys(PLACES)) if (g.open['shore:' + k] != null && HERE[k]) HERE[k](sh, G, k);
}
// a string between two sticks. One charm for each thing you want, in the colour of whoever asked
function cord(sh, G, [x, z]) {
  const M = sh.M,
    w = 1.05;
  for (const k of [-1, 1]) {
    sh.put(cyl(0.05, 0.08, 1.75), M.wood, x + k * w, 0.8, z, { r: [0, 0, k * 0.08] });
    sh.solid.push({ x: x + k * w, z, r: 0.18 });
  }
  const s = new Strands(1, 12, 5, M.ink);
  sh.g.add(s.mesh);
  s.bez(0, V(x - w, 1.6, z), V(x - 0.4, 1.28, z), V(x + 0.4, 1.28, z), V(x + w, 1.6, z), 0.028, 0.028);
  s.done();
  G.wants().forEach((q, i) => {
    const px = x + (i - 1) * 0.6,
      c = group(sh, px, z);
    c.position.y = i === 1 ? 1.36 : 1.42;
    const m = ink(q.who ? INKCOL[q.who] : 0x7a3bd0, { gloss: 0.94 });
    c.add(part(cyl(0.015, 0.015, 0.3, 5), M.ink, { p: [0, -0.15, 0], out: false, sh: false }));
    // something that is nearly done hangs heavier
    const f = q.n[0] / q.n[1];
    c.add(part([ball(0.2, 12, 9), cone(0.21, 0.42, 4), box(0.32, 0.32, 0.2)][i % 3], m, { p: [0, -0.48, 0], s: 0.9 + 0.35 * f }));
    c.add(part(tor(0.07, 0.025, 6, 10), M.gold, { p: [0, -0.27, 0] }));
    fuse(c);
    sh.run.push((t) => (c.rotation.z = 0.12 * sin(t * 1.3 + i * 1.9)));
  });
  sh.thing({
    id: 'wants',
    x,
    z,
    r: 0,
    reach: 1.7,
    h: 1.9,
    name: () => 'What you want',
    desc: () => (G.wants()[0] ? G.wants()[0].text : 'Nothing at all. How strange'),
    verb: () => 'Turn over',
    use: () => G.showWants(),
  });
}
// a still pool. The one place where you can see yourself
function pool(sh, G, [x, z]) {
  const flat = (r, c, y) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 36), new THREE.MeshBasicMaterial({ color: C(c), toneMapped: false }));
      m.rotation.x = -PI / 2;
      m.scale.set(1.35, 1, 1);
      m.position.set(x, y, z);
      m.renderOrder = -1;
      sh.g.add(m);
      return m;
    },
    P = sh.P;
  flat(1.02, P.wet, 0.011);
  flat(0.88, P.out, 0.012);
  flat(0.84, P.shal, 0.013);
  flat(0.6, P.wave, 0.014).position.x += 0.08;
  flat(0.54, P.shal, 0.015).position.x += 0.08;
  const rock = ball(0.2, 8, 6);
  for (let i = 0; i < 7; i++) {
    const a = 2.0 + i * 0.36;
    sh.put(rock, i % 2 ? sh.M.stone : sh.M.dark, x + sin(a) * 1.4, 0.04, z + cos(a) * 1.0, { s: [1 + 0.4 * sin(i * 3), 0.6, 1] });
  }
  sh.solid.push({ x, z, r: 0.75 });
  sh.thing({
    id: 'pool',
    x,
    z,
    r: 0.75,
    reach: 1.4,
    h: 1.3,
    name: () => 'The still pool',
    desc: () => (G.parts().length ? 'You can see what you are wearing' : 'You can see yourself. There is not much on you yet'),
    verb: () => 'Look into',
    use: () => G.showWear(),
  });
}
function plank(sh, G, [x, z]) {
  const L = G.plank();
  if (!L.length) return;
  const M = sh.M,
    n = Math.min(6, L.length),
    w = 0.72;
  sh.put(box(n * w + 0.5, 0.1, 0.62), M.wood, x, 0.07, z, { r: [0, 0.03, 0] });
  L.slice(-6).forEach((f, i) => {
    const q = findMesh(f.id, M, i);
    q.position.set(x + (i - (n - 1) / 2) * w, 0.12, z);
    q.rotation.y = 0.4 * sin(i * 7);
    q.scale.setScalar(0.92);
    sh.g.add(q);
  });
  let at = L.length - 1;
  sh.thing({
    id: 'plank',
    x,
    z,
    r: 0,
    reach: 1.8,
    h: 0.9,
    name: () => 'what the sea brought',
    desc: () => `${L.length} ${L.length === 1 ? 'thing' : 'things'}, so far. ${L[L.length - 1].name} is the newest`,
    verb: () => 'Look at',
    use: () => {
      const f = L[at];
      at = (at + L.length - 1) % L.length;
      aside(sh, x, z, 1.1, [`${f.name}.`, f.note]);
    },
  });
}
// a line or two said by nobody, over a place
const aside = (sh, x, z, h, L) => sh.speak(L.map((t) => ({ w: null, t })), { x, z, S: 1, q: {}, top: () => h }, null); // prettier-ignore
function ways(sh, G, at) {
  const L = G.ways();
  if (L.length < 2) return;
  L.forEach((k, i) => {
    const [x, z] = at[i % at.length],
      g = group(sh, x, z, x > 0 ? -0.35 : 0.35);
    SMALL[k](kit(sh, g));
    fuse(g).scale.setScalar(1.2);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.84, 32),
      new THREE.MeshBasicMaterial({ color: C(sh.P.out), toneMapped: false }),
    );
    ring.rotation.x = -PI / 2;
    ring.position.set(x, 0.013, z);
    ring.renderOrder = -1;
    sh.g.add(ring);
    sh.run.push((t, dt) => {
      const on = G.g.way === k;
      ring.visible = on;
      g.position.y += ((on ? 0.22 + 0.06 * sin(t * 3) : 0) - g.position.y) * Math.min(1, dt * 8);
    });
    sh.thing({
      id: 'way_' + k,
      x,
      z,
      r: 0,
      reach: 1.0,
      h: 1.35,
      name: () => WAYS[k].name,
      desc: () => (G.g.way === k ? 'This is how you are going up. ' : '') + G.wayDesc(k),
      verb: () => (G.g.way === k ? '' : 'Go up'),
      use: () => {
        if (!G.setWay(k)) return;
        sh.audio.play('charge');
        sh.fx.ring(x, z, 0.2, 1.5, 0.4, 0xffffff, 0.3);
        sh.you().kick(3);
        sh.fresh();
      },
    });
  });
}
const place = (sh, id, x, z, r, h, o = {}) =>
  sh.thing({
    id: 'at_' + id,
    x,
    z,
    r,
    reach: 0.95,
    h,
    name: () => PLACES[id].name,
    desc: () => PLACES[id].desc,
    verb: () => '',
    ...o,
  });
export const HERE = {
  lines(sh) {
    // down both sides of the way to the stair
    const M = sh.M,
      [sx, sz] = sh.L.stair,
      col = [M.red, M.gold, M.teal, M.pink];
    for (const k of [-1, 1]) {
      const x1 = sx + k * 2.9,
        z1 = sz + (sh.tall ? 7.2 : 6.0);
      sh.put(cyl(0.05, 0.07, 2.2), M.ink, x1, 1.05, z1);
      sh.solid.push({ x: x1, z: z1, r: 0.2 });
      const s = new Strands(1, 14, 4, M.ink),
        a = V(sx + k * 2.25, 2.45, sz + 0.45),
        d = V(x1, 2.1, z1),
        p = (u) => V(a.x + (d.x - a.x) * u, a.y + (d.y - a.y) * u - 2.0 * u * (1 - u), a.z + (d.z - a.z) * u);
      sh.g.add(s.mesh);
      s.set(0, (u, o) => o.copy(p(u)), () => 0.02);
      s.done();
      for (let i = 1; i < 6; i++) {
        const q = p(i / 6),
          up = k > 0 && i === 3 ? -1 : 1;
        sh.put(ball(0.15, 10, 8), col[(i + (k > 0 ? 2 : 0)) % 4], q.x, q.y - 0.2 * up, q.z, { s: [1, 1.2, 1], sh: false });
        sh.put(cyl(0.06, 0.06, 0.05), M.ink, q.x, q.y - 0.02 * up, q.z, { sh: false, out: false });
      }
    }
  },
  table(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    sh.put(box(2.9, 0.12, 1.15), M.cream, x, 0.62, z, { r: [0, 0.05, 0] });
    sh.put(box(0.6, 0.13, 1.16), M.red, x - 0.5, 0.63, z, { r: [0, 0.05, 0], sh: false });
    for (const k of [-1, 1]) sh.put(ball(0.34, 9, 7), k > 0 ? M.stone : M.dark, x + k * 1.05, 0.28, z, { s: [1, 0.9, 1.1] });
    for (let i = 0; i < 6; i++) sh.put(BOWL(), i % 2 ? M.blue : M.gold, x - 1.1 + (i % 3) * 1.1, 0.68, z + (i > 2 ? 0.3 : -0.3), { s: 0.62 });
    sh.solid.push({ x: x - 0.8, z, r: 0.75 }, { x: x + 0.8, z, r: 0.75 });
    place(sh, id, x, z, 1.3, 1.3);
  },
  posts(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    for (const k of [-1, 1]) {
      sh.put(cyl(0.12, 0.15, 1.6), M.wood, x + k * 0.55, 0.75, z - 0.35);
      sh.put(tor(0.15, 0.05, 6, 14), M.red, x + k * 0.55, 1.15, z - 0.35, { r: [PI / 2, 0, 0] });
    }
    const A = sh.actor('skit', x, z + 0.6, -0.5, RIGS.skit, 0.6);
    A.k = 'student2';
    A.q.sword.children.forEach((c) => (c.visible = true));
    A.act = (t) => (A.a = -0.5 + 0.9 * sin(t * 2.2) * (sin(t * 0.6) > 0 ? 1 : 0.1));
    sh.solid.push({ x, z, r: 0.8 });
    place(sh, id, x, z, 0.8, 1.9);
  },
  signpost(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    sh.put(cyl(0.07, 0.1, 2.5), M.wood, x, 1.2, z);
    [0.5, -0.7, 2.6, 0.1].forEach((a, i) => {
      sh.put(box(0.95, 0.24, 0.07), [M.cream, M.gold, M.cream, M.pink][i], x + 0.36 * cos(a), 1.35 + i * 0.29, z - 0.36 * sin(a), { r: [0, a, 0], sh: i < 2 });
      sh.put(cone(0.17, 0.26, 3), [M.cream, M.gold, M.cream, M.pink][i], x + 0.95 * cos(a), 1.35 + i * 0.29, z - 0.95 * sin(a), { r: [0, a, -PI / 2], s: [0.7, 1, 0.3], sh: false }); // prettier-ignore
    });
    sh.solid.push({ x, z, r: 0.3 });
    place(sh, id, x, z, 0.3, 2.7);
  },
  pell(sh, G, id) {
    const [x, z] = spot(sh, id),
      A = sh.actor('pell', x, z, 0.4, RIGS.pell, 0.72);
    A.o.d = HUNTER;
    A.act = (t) => {
      A.a = 0.4 + 0.5 * sin(t * 0.3);
      A.y = 0.12 * max(0, sin(t * 3)) * (sin(t * 0.4) > 0.6 ? 1 : 0);
    };
    sh.solid.push({ x, z, r: 0.6 });
    sh.thing({
      id: 'pell', talk: 1, x, z, r: 0.6, reach: 1.8, h: 2.6, name: () => 'Pell', desc: () => PLACES.pell.desc, verb: () => 'Sit with', new: () => G.pellNew(),
      use: () => {
        A.look = Math.atan2(sh.sim().p.x - x, sh.sim().p.z - z);
        sh.speak(sh.parse(G.pellSays(), 'pell'), A, 'pell');
      },
    }); // prettier-ignore
  },
  garden(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M,
      K = ['skit', 'spear', 'jelly', 'shell', 'eel', 'bell', 'clam', 'urchin', 'nurse', 'huff', 'angler'];
    K.forEach((k, i) => {
      const px = x + ((i % 4) - 1.5) * 0.62 + (i > 7 ? 0.3 : 0),
        pz = z + ((i >> 2) - 1) * 0.6,
        m = ink(INKCOL[k], { gloss: 0.95 });
      sh.put(cyl(0.2, 0.15, 0.26, 10), i % 2 ? M.stone : M.wood, px, 0.12, pz);
      sh.put(cyl(0.025, 0.03, 0.3 + 0.1 * (i % 3), 5), M.dark, px, 0.4, pz, { sh: false });
      sh.put([ball(0.13, 9, 7), cone(0.13, 0.28, 6), tor(0.1, 0.05, 6, 12)][i % 3], m, px, 0.6 + 0.1 * (i % 3), pz, { sh: false });
    });
    sh.solid.push({ x, z, r: 1.15 });
    place(sh, id, x, z, 1.15, 1.2);
  },
  chimes(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    for (const k of [-1, 1]) sh.put(cyl(0.06, 0.09, 2.3), M.ink, x + k * 0.75, 1.1, z);
    sh.put(cyl(0.05, 0.05, 1.8), M.ink, x, 2.2, z, { r: [0, 0, PI / 2] });
    for (let i = 0; i < 5; i++) {
      const c = group(sh, x - 0.56 + i * 0.28, z),
        l = 0.45 + 0.22 * ((i * 3) % 4) * 0.6;
      c.position.y = 2.15;
      c.add(part(cyl(0.012, 0.012, l, 4), M.ink, { p: [0, -l / 2, 0], out: false, sh: false }));
      c.add(part(cyl(0.045, 0.045, 0.34), [M.red, M.gold, M.teal, M.pink, M.cream][i], { p: [0, -l - 0.16, 0] }));
      c.add(part(cyl(0.12, 0.12, 0.04, 10), M.gold, { p: [0, -l, 0] }));
      fuse(c);
sh.run.push((t) => (c.rotation.z = 0.1 * sin(t * 2.1 + i * 1.3) + 0.08 * sin(t * 0.7)));
    }
    sh.solid.push({ x, z, r: 0.5 });
    place(sh, id, x, z, 0.5, 2.5);
  },
  kite(sh) {
    const M = sh.M,
      A = sh.who('puppet'),
      p = A ? null : spot(sh, 'kite'),
      g = group(sh, 0, 0),
      s = new Strands(2, 12, 4, M.ink, { out: false, sh: false });
    sh.g.add(s.mesh);
    g.add(part(cone(0.85, 1.7, 4), M.red, { s: [1, 1, 0.12], r: [0, 0, 0] }), part(cone(0.85, 0.75, 4), M.gold, { p: [0, -1.22, 0], s: [1, 1, 0.12], r: [PI, 0, 0] }));
    if (p) sh.put(cyl(0.05, 0.08, 1), M.wood, p[0], 0.4, p[1]);
    const h = V();
    sh.run.push((t) => {
      if (A) h.set(A.x + 0.35, 1.0, A.z + 0.2);
      else h.set(p[0], 0.9, p[1]);
      const x = -7.2 + 0.7 * sin(t * 0.5),
        y = 6.6 + 0.4 * sin(t * 0.9),
        z = sh.L.stair[1] - 0.5;
      g.position.set(x, y, z);
      g.rotation.set(0.3, 0, 0.25 + 0.2 * sin(t * 0.7));
      s.bez(0, h, V(h.x + 0.2, h.y + 0.6, h.z - 1.5), V(x - 0.4, y - 2.4, z + 1), V(x, y - 0.9, z), 0.02, 0.012);
      s.bez(1, V(x + 0.3, y - 1.5, z), V(x + 0.8 + 0.3 * sin(t * 3), y - 2, z), V(x + 0.3, y - 2.5, z), V(x + 0.9 + 0.3 * sin(t * 3 + 1), y - 3, z), 0.05, 0.03);
      s.done();
    });
  },
  stones(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.6;
      sh.put(ball(0.36, 10, 8), i % 2 ? M.stone : M.dark, x + sin(a) * 0.95, 0.32, z + cos(a) * 0.75, { s: [0.85, 1.25, 0.6], r: [0, a, 0] });
      sh.put(ball(0.05, 6, 5), M.cream, x + sin(a) * 0.72, 0.52, z + cos(a) * 0.55, { sh: false, out: false });
      sh.solid.push({ x: x + sin(a) * 0.95, z: z + cos(a) * 0.75, r: 0.15 });
    }
    place(sh, id, x, z, 0, 1.2);
  },
  stars(sh, G, id) {
    const g = new THREE.CircleGeometry(0.13, 10),
      n = 90;
    g.rotateX(-PI / 2);
    const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: C(sh.P.foam), toneMapped: false }), n),
      q = new THREE.Matrix4(),
      { rx, rz } = sh.L,
      L = Array.from({ length: n }, (_, i) => {
        const a = i * 2.39996,
          k = 1.32 + 0.9 * Math.sqrt((i * 0.618) % 1);
        return [sin(a) * rx * k, cos(a) * rz * k, i];
      }).filter(([x, z]) => z > -rz * 1.5 && !(abs(x) < 3 && z < 0));
    m.frustumCulled = false;
    m.renderOrder = -1;
    m.count = L.length;
    sh.g.add(m);
    sh.run.push((t) => {
      L.forEach(([x, z, i], j) => {
        const s = 0.35 + 0.85 * max(0, sin(t * (0.5 + (i % 5) * 0.13) + i)) ** 2;
        q.makeScale(s, 1, s).setPosition(x + 0.2 * sin(t * 0.3 + i), 0.02, z);
        m.setMatrixAt(j, q);
      });
      m.instanceMatrix.needsUpdate = true;
    });
    void id;
  },
  glass(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    for (const k of [-1, 1]) {
      sh.put(cyl(0.34, 0.34, 0.09, 14), M.wood, x + k * 0.52, 0.34, z, { r: [0, 0.3, PI / 2] });
      sh.put(cone(0.27, 0.5, 14), k > 0 ? M.gold : M.cream, x + k * 0.25, 0.34, z, { r: [0, 0.3 * 0, (k * PI) / 2] });
    }
    sh.solid.push({ x, z, r: 0.5 });
    place(sh, id, x, z, 0.5, 1);
  },
  ribbon(sh, G, id) {
    const at = sh.L.gong,
      M = sh.M,
      col = [M.teal, M.pink, M.cream, M.gold, M.blue];
    col.forEach((m, i) => {
      const c = group(sh, at[0] - 1.05 + i * 0.52, at[1] + 0.16);
      c.position.y = 2.42;
      c.add(part(box(0.15, 0.85, 0.03), m, { p: [0, -0.45, 0], sh: false }));
      c.add(part(cyl(0.14, 0.14, 0.05, 10), M.red, { p: [0, -0.04, 0.03], r: [PI / 2, 0, 0], sh: false }));
      fuse(c);
sh.run.push((t) => (c.rotation.x = 0.16 * sin(t * 1.9 + i)));
    });
    place(sh, id, at[0] - 1.6, at[1] + 0.5, 0, 2.7, { reach: 0.9 });
  },
  bell(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M,
      b = group(sh, x + 0.42, z);
    sh.put(cyl(0.08, 0.12, 2.3), M.wood, x, 1.1, z);
    sh.put(cyl(0.05, 0.05, 0.7), M.wood, x + 0.28, 2.15, z, { r: [0, 0, PI / 2] });
    b.position.y = 2.1;
    b.add(part(lathe([[0, 0], [0.1, -0.02], [0.17, -0.2], [0.2, -0.36], [0.3, -0.46], [0, -0.42]], 14), M.gold, {})); // prettier-ignore
    b.add(part(cyl(0.015, 0.015, 0.9, 5), M.red, { p: [0, -0.85, 0], sh: false }));
    fuse(b);
    let ring = 0;
    sh.run.push((t, dt) => {
      ring = max(0, ring - dt);
      b.rotation.z = 0.05 * sin(t) + 0.6 * ring * sin(t * 14);
    });
    sh.solid.push({ x, z, r: 0.35 });
    place(sh, id, x, z, 0.35, 2.5, {
      verb: () => 'Ring',
      use: () => {
        ring = 1.2;
        sh.audio.play('gong');
        const A = sh.actors.filter((q) => !q.guest);
        A.forEach((q) => q.q.kick && q.q.kick(2));
      },
    });
  },
  boat(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    for (let i = 0; i < 4; i++)
      for (const k of [-1, 1])
        sh.put(box(2.1 - i * 0.12, 0.2, 0.09), i % 2 ? M.wood : M.teal, x, 0.16 + i * 0.19, z + k * (0.24 + i * 0.13), { r: [k * 0.35, k * 0.12, 0] });
    sh.put(box(0.12, 0.85, 1.05), M.teal, x - 1.02, 0.42, z);
    sh.put(cyl(0.05, 0.07, 2.2), M.wood, x - 0.2, 1.2, z);
    sh.put(cone(0.7, 1.3, 3), M.cream, x + 0.15, 1.55, z, { s: [1, 1, 0.08], r: [0, 0, 0.1] });
    sh.solid.push({ x: x - 0.5, z, r: 0.75 }, { x: x + 0.5, z, r: 0.75 });
    place(sh, id, x, z, 1.1, 2.4);
  },
  swing(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M,
      s = group(sh, x, z);
    for (const k of [-1, 1]) for (const j of [-1, 1]) sh.put(cyl(0.06, 0.08, 2.9), M.wood, x + k * 1.1, 1.3, z + j * 0.4, { r: [j * -0.28, 0, 0] });
    sh.put(cyl(0.07, 0.07, 2.5), M.wood, x, 2.62, z, { r: [0, 0, PI / 2] });
    s.position.y = 2.6;
    for (const k of [-1, 1]) s.add(part(cyl(0.022, 0.022, 1.9, 5), M.pink, { p: [k * 0.4, -0.95, 0], sh: false }));
    s.add(part(box(1.0, 0.1, 0.4), M.red, { p: [0, -1.92, 0] }));
    fuse(s);
sh.run.push((t) => (s.rotation.x = 0.42 * sin(t * 1.7)));
    sh.solid.push({ x, z, r: 1.0 });
    place(sh, id, x, z, 1.0, 2.9);
  },
  effigy(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M,
      m = ink(INKCOL[G.g.by] || 0xff5fa8);
    sh.put(cyl(0.07, 0.1, 1.9), M.wood, x, 0.9, z, { r: [0, 0, 0.05] });
    sh.put(cyl(0.05, 0.06, 1.5), M.wood, x, 1.15, z, { r: [0, 0.1, 1.45] });
    sh.put(ball(0.34, 10, 8), m, x - 0.03, 1.75, z, { s: [1.15, 0.9, 0.9] });
    for (const k of [-1, 1]) sh.put(tor(0.075, 0.03, 5, 10), M.ink, x + k * 0.13, 1.8 + k * 0.03, z + 0.3, { sh: false, out: false });
    sh.solid.push({ x, z, r: 0.35 });
    place(sh, id, x, z, 0.35, 2.3);
  },
  bench(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    sh.put(box(1.7, 0.12, 0.5), M.wood, x, 0.45, z);
    for (const k of [-1, 1]) sh.put(box(0.14, 0.42, 0.42), M.dark, x + k * 0.62, 0.2, z);
    const L = ['clam', 'nurse', 'huff', 'bell', 'spear', 'jelly', 'eel'],
      A = sh.actor(L[sh.S.day % L.length], x - 0.25, z + 0.02, 0.25, null, 0.46);
    A.k = 'passing';
    A.y = 0.48;
    A.act = (t) => (A.a = 0.25 + 0.3 * sin(t * 0.4));
    sh.solid.push({ x, z, r: 0.8 });
    place(sh, id, x, z, 0.8, 1.7);
  },
  frame(sh, G, id) {
    const [x, z] = spot(sh, id),
      M = sh.M;
    for (const k of [-1, 0, 1]) sh.put(box(0.11, 1.75, 0.14), M.cream, x + k * 0.62, 1.1, z);
    for (const k of [0, 1, 2]) sh.put(box(1.36, 0.11, 0.14), M.cream, x, 0.28 + k * 0.82, z);
    sh.put(box(1.6, 0.1, 0.36), M.red, x, 0.22, z + 0.05);
    sh.solid.push({ x, z, r: 0.6 });
    place(sh, id, x, z, 0.6, 2.2);
  },
}; // prettier-ignore

// ------------------------------------------------------------------ on you
export const DRESS = {
  hat(y, H) {
    const m = y.m(0xffe08a, { shade: 0xb5703c }),
      g = new THREE.Group();
    g.add(part(lathe([[0, 0.5], [0.2, 0.46], [0.34, 0.2], [0.38, 0.02], [0.82, -0.1], [0.84, -0.16], [0.36, -0.06], [0, 0]], 18), m, {}), part(cyl(0.375, 0.385, 0.13, 18), y.m(0xff3b2f, { shade: 0x9a1440 }), { p: [0, 0.09, 0], sh: false })); // prettier-ignore
    at(g, H, [0, 0.62, -0.42], [-0.55, 0, 0.12]);
  },
  crown(y, H) {
    const m = y.m(0xffc400, { shade: 0xb5602b, side: THREE.DoubleSide }),
      g = new THREE.Group();
    g.add(part(new THREE.CylinderGeometry(0.42, 0.38, 0.26, 16, 1, true), m, {}));
    for (let i = 0; i < 6; i++) g.add(part(cone(0.16, 0.34, 3), m, { p: [0.41 * sin((i / 6) * TAU), 0.26, 0.41 * cos((i / 6) * TAU)], r: [0, (i / 6) * TAU, 0], s: [1.2, 1, 0.3] })); // prettier-ignore
    at(g, H, [0, 0.66, -0.4], [-0.5, 0, -0.1]);
  },
  kelp(y, H) {
    const m = y.m(0x2f9a5a, { shade: 0x0f5a4a, gloss: 0.94 }),
      g = new THREE.Group();
    g.add(part(tor(0.52, 0.06), m, { r: [PI / 2, 0, 0] }));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      g.add(part(bladeGeo(0.42 + 0.14 * (i % 3), 0.14, 0.2), m, { p: [0.5 * sin(a), 0.02, 0.5 * cos(a)], r: [0.35 * cos(a), a, -0.4 * sin(a)] }));
    }
    at(g, H, [0, 0.36, -0.16], [-0.35, 0, 0]);
  },
  star(y, H) {
    const m = y.m(0xff9a3c, { shade: 0xc2404a }),
      g = new THREE.Group();
    for (let i = 0; i < 5; i++) g.add(part(cone(0.11, 0.36, 6), m, { p: [0.17 * sin((i / 5) * TAU), 0.17 * cos((i / 5) * TAU), 0], r: [0, 0, -(i / 5) * TAU], s: [1, 1, 0.5] }));
    g.add(part(ball(0.13, 10, 8), m, { s: [1, 1, 0.55] }));
    at(g, H, [0.44, 0.42, 0.12], [-0.35, 0.8, 0.1]);
  },
  plaster(y, H) {
    const m = y.m(0xffcf9f, { shade: 0xc98a6a }),
      g = new THREE.Group();
    for (const k of [-1, 1]) g.add(part(box(0.46, 0.15, 0.04), m, { r: [0, 0, k * 0.75], sh: false }));
    at(g, H, [-0.2, 0.55, 0.28], [-0.75, -0.3, 0.2]);
  },
  mask(y, H) {
    const m = y.m(0xfff4dc, { shade: 0xd59a9a }),
      d = y.m(0x1b0d2b, { glow: 1 }),
      g = new THREE.Group();
    g.add(part(ball(0.36, 16, 12), m, { s: [0.85, 1.1, 0.35] }));
    for (const k of [-1, 1]) g.add(part(ball(0.07, 8, 6), d, { p: [k * 0.13, 0.08, 0.11], s: [1.3, 0.5, 0.4], out: false, sh: false }));
    g.add(part(ball(0.05, 8, 6), y.m(0xff3b2f), { p: [0, -0.16, 0.11], s: [1.4, 0.6, 0.4], out: false, sh: false }));
    at(g, H, [-0.6, 0.3, 0.02], [-0.25, -1.05, 0.2]);
  },
  light(y, H) {
    const g = new THREE.Group();
    g.add(part(cyl(0.03, 0.05, 0.9, 6), y.m(0x2b1260), { p: [0, 0.4, 0.1], r: [0.35, 0, 0] }));
    g.add(part(cyl(0.02, 0.03, 0.5, 6), y.m(0x2b1260), { p: [0, 0.86, 0.45], r: [1.35, 0, 0] }));
    g.add(part(ball(0.15, 12, 10), y.m(0x7de3ff, { glow: 1, rim: 0xffffff }), { p: [0, 0.84, 0.74], sh: false }));
    at(g, H, [0.02, 0.62, -0.02], [0, 0, 0]);
  },
  napkin(y) {
    const m = y.m(0xffffff, { shade: 0xb9a6d8, side: THREE.DoubleSide }),
      g = new THREE.Group();
    g.add(part(cone(0.46, 0.85, 4), m, { p: [0, 0, 0], r: [PI, 0, 0], s: [1, 1, 0.14] }), part(tor(0.47, 0.07), m, { p: [0, 0.4, -0.5], r: [PI / 2, 0, 0] })); // prettier-ignore
    for (const k of [-1, 1]) g.add(part(box(0.09, 0.09, 0.04), y.m(0xff3b2f), { p: [k * 0.13, 0.2 - 0.06 * k, 0.07], r: [0, 0, 0.78], out: false, sh: false }));
    at(g, y.g, [0, 0.56, 0.54], [-0.12, 0, 0]);
  },
  pebble(y) {
    const g = new THREE.Group();
    g.add(part(tor(0.5, 0.025, 6, 22), y.m(0x1b0d2b), { p: [0, 0.14, -0.5], r: [PI / 2 + 0.25, 0, 0], sh: false }));
    g.add(part(ball(0.17, 12, 9), y.m(0x9aa0b8, { shade: 0x565a86, gloss: 0.94 }), { p: [0, -0.02, 0.08], s: [1, 1.15, 0.55] }));
    at(g, y.g, [0, 0.62, 0.56], [0, 0, 0]);
  },
  scarf(y) {
    const m = y.m(0xff7fb4, { shade: 0xb02a6a }),
      g = new THREE.Group();
    g.add(part(tor(0.48, 0.15), m, { r: [PI / 2, 0, 0] }), part(box(0.24, 0.85, 0.09), m, { p: [0.3, -0.42, 0.46], r: [-0.12, 0, 0.12] }), part(box(0.24, 0.16, 0.1), y.m(0xfff4dc), { p: [0.33, -0.68, 0.49], r: [-0.12, 0, 0.12], sh: false })); // prettier-ignore
    at(g, y.g, [0, 0.95, 0.02], [0, 0, 0]);
  },
  beads(y) {
    const K = ['reed', 'toad', 'abbot', 'cook', 'thread', 'puppet', 'lamp', 'moth'],
      g = new THREE.Group();
    K.forEach((k, i) => {
      const a = (i - 3.5) * 0.36;
      g.add(part(ball(0.1, 10, 8), y.m([0xfff4e0, 0x9be04a, 0xffb65c, 0x3b57b0, 0xff4f8b, 0xb5733c, 0xffd23d, 0xff3f6b][i], { gloss: 0.93 }), { p: [0.58 * sin(a), -0.13 * cos(a), 0.58 * cos(a)] }));
    });
    at(g, y.g, [0, 0.86, 0.04], [0, 0, 0]);
  },
  teeth(y) {
    const m = y.m(0xfff4dc, { shade: 0xcf9aa0 }),
      g = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.34;
      g.add(part(cone(0.085, 0.3 + 0.06 * (i % 2), 5), m, { p: [0.56 * sin(a), -0.1, 0.56 * cos(a)], r: [PI + 0.2 * cos(a), 0, 0.2 * sin(a)] }));
    }
    g.add(part(tor(0.53, 0.04, 6, 22), y.m(0x1b0d2b), { p: [0, 0.03, 0], r: [PI / 2, 0, 0], sh: false }));
    at(g, y.g, [0, 0.9, 0.03], [0, 0, 0]);
  },
  // not something you choose: it comes along, some days
  shrimp(y, H) {
    const g = new THREE.Group();
    shrimp(g, { shrimp: y.m(0xff9f86, { shade: 0xc2405a, gloss: 0.94 }), ink: y.m(0x1b0d2b, { glow: 1 }) }, 1.15);
    at(g, H, [0.12, 0.62, -0.05], [-0.25, 0.25, 0]);
    y.shrimp = g;
  },
}; // prettier-ignore
const at = (g, to, p, r) => {
  g.position.set(...p);
  g.rotation.set(...r);
  to.add(g);
};
// Put something on. turn: a little to the left (-1) or the right (1), for anything that sits on the head or round the neck
export function wear(you, id, turn = 0) {
  if (you.grow['w_' + id]) return;
  const H = you.head,
    was = [H.children.slice(), you.g.children.slice()];
  if (DRESS[id]) DRESS[id](you, H);
  else you.mutate(id);
  you.grow['w_' + id] = 1;
  if (!turn) return;
  [H, you.g].forEach((to, i) => {
    const L = to.children.filter((c) => !was[i].includes(c));
    if (!L.length) return;
    const piv = new THREE.Group();
    piv.rotation.y = -turn * 0.75;
    to.add(piv);
    L.forEach((c) => piv.add(c));
  });
}
export const TURNS = (id) => !['thread', 'puppet', 'lamp', 'moth', 'light'].includes(id);
// the things laid out on the sand when you come home: a jar for somebody you ate, a letter for somebody you did not
export function token(sh, k, how) {
  const g = new THREE.Group();
  if (how === 'ate') g.add(part(JAR(), ink(INKCOL[k] || 0xffffff, { gloss: 0.94 }), { s: 1.15 }), part(cyl(0.16, 0.16, 0.08, 10), sh.M.ink, { p: [0, 0.68, 0] }));
  else {
    g.add(part(box(0.62, 0.42, 0.05), sh.M.cream, { p: [0, 0.28, 0], r: [-0.35, 0, 0] }));
    g.add(part(ball(0.1, 10, 8), ink(INKCOL[k] || 0xffffff), { p: [0, 0.3, 0.06], s: [1, 1, 0.5], sh: false }));
  }
  return g;
} // prettier-ignore
