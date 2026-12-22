// What the ring looks like down on the shore: a rope on the sand, then slates, a book on a box, a line with pegs, a very long table.
// They shuffle along until there is room (spot in keepsakes.js), so nobody who lives there has to move.
import * as THREE from 'three';
import { V, C, Strands } from './gfx.js';
import { spot } from './keepsakes.js';
import { total } from './trials.js';
const cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n),
  box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const wooden = (S, x, y, z, r) => {
  // practice swords. They have been in a lot of arguments
  S.put(box(0.13, 1.25, 0.06), S.M.wood, x, y, z, { r });
  const v = V(0, -0.42, 0).applyEuler(new THREE.Euler(...r));
  S.put(box(0.4, 0.09, 0.12), S.M.red, x + v.x, y + v.y, z + v.z, { r, sh: false });
};
export function props(S, R) {
  const M = S.M,
    tall = S.tall,
    has = (k) => R.has(k);
  {
    const [x, z] = spot(S, tall ? [0.36, 0.86, 0.5] : [0.2, 0.74, 0.75]),
      n = 26,
      r = 1.35;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      if (Math.abs(a - 0.15) < 0.12) continue; // the end was never quite long enough
      S.put(cyl(0.075, 0.075, 0.36, 6), i % 2 ? M.red : M.cream, x + Math.sin(a) * r, 0.06, z + Math.cos(a) * r * 0.82, { r: [0, a, Math.PI / 2], out: false, sh: false }); // prettier-ignore
    }
    S.put(cyl(0.08, 0.11, 1.9), M.wood, x, 0.9, z - r * 0.82);
    S.put(box(1.5, 0.1, 0.12), M.wood, x, 1.55, z - r * 0.82);
    wooden(S, x - 0.52, 0.98, z - r * 0.82 + 0.1, [0.05, 0, 0.1]);
    wooden(S, x + 0.52, 0.98, z - r * 0.82 + 0.1, [0.05, 0, -0.1]);
    if (has('trials')) {
      const k = Math.min(6, 2 + Math.floor(total(R.g.got) / 12));
      for (let i = 0; i < k; i++) {
        const X = x + (i % 2 ? 1 : -1) * (1.15 + (i >> 1) * 0.12),
          Y = 0.5 + (i >> 1) * 0.62;
        S.put(box(0.62, 0.46, 0.07), M.blue, X, Y, z - r * 0.6, { r: [-0.1, i % 2 ? -0.25 : 0.25, (i % 3) * 0.05 - 0.05] });
      }
      for (const s of [-1, 1]) S.put(cyl(0.05, 0.07, 2), M.wood, x + s * 1.2, 0.95, z - r * 0.6 - 0.1, { sh: false });
    }
    if (has('two')) {
      S.put(box(0.12, 1.5, 0.05), M.cream, x + 0.75, 0.68, z + 0.5, { r: [0.15, 0.3, 0.18] });
      S.put(box(0.42, 0.09, 0.12), M.gold, x + 0.88, 1.1, z + 0.44, { r: [0.15, 0.3, 0.18], sh: false });
    }
    S.solid.push({ x, z: z - r * 0.82, r: 0.35 });
    S.thing({
      id: 'ring', talk: 1, x, z, r: 0.7, reach: 1.5, h: 2.1, name: () => 'The ring', desc: () => 'For the pleasure of it', verb: () => 'Step up to', new: () => !!R.isNew && ['ring', 'trials', 'two'].includes(R.isNew), use: () => R.ui.open(),
    }); // prettier-ignore
  }
  if (has('table')) {
    const [x, z] = spot(S, tall ? [-0.35, -0.12, 1.2] : [-0.36, 0.42, 1.2]);
    S.put(box(3.1, 0.12, 0.85), M.cream, x, 0.72, z);
    for (const s of [-1, 1]) for (const q of [-1, 1]) S.put(cyl(0.06, 0.07, 0.7), M.wood, x + s * 1.35, 0.34, z + q * 0.28);
    for (let i = 0; i < 6; i++)
      S.put(cyl(0.17, 0.13, 0.05, 12), i % 3 ? M.teal : M.gold, x - 1.25 + i * 0.5, 0.81, z + (i % 2 ? 0.2 : -0.2), {
        sh: false,
      });
    for (let i = 0; i < 3; i++) S.put(cyl(0.2, 0.22, 0.38, 9), M.red, x - 1 + i * 1, 0.2, z + 0.82);
    S.solid.push({ x: x - 0.8, z, r: 0.75 }, { x: x + 0.8, z, r: 0.75 });
    S.thing({
      id: 'longtable', talk: 1, x, z, r: 1.2, reach: 1.4, h: 1.5, name: () => 'The long table', desc: () => (R.meal ? 'Your chair has been kept' : R.g.table.best ? `You once sat through ${R.g.table.best}` : 'There seem to be a great many courses'), verb: () => 'Sit at', new: () => R.isNew === 'table', use: () => R.ui.open('table'),
    }); // prettier-ignore
  }
  if (!has('book')) return;
  const [x, z] = spot(S, tall ? [-0.45, 0.58, 1.3] : [-0.6, 0.2, 1.4]);
  S.put(box(0.95, 0.55, 0.7), M.wood, x, 0.26, z);
  S.put(box(0.42, 0.05, 0.54), M.cream, x - 0.2, 0.58, z, { r: [0, 0, 0.14], sh: false });
  S.put(box(0.42, 0.05, 0.54), M.cream, x + 0.2, 0.58, z, { r: [0, 0, -0.14], sh: false });
  S.put(box(0.92, 0.03, 0.6), M.red, x, 0.55, z, { sh: false });
  S.solid.push({ x, z, r: 0.5 });
  S.thing({
    id: 'fights', talk: 1, x, z, r: 0.5, reach: 1.7, h: has('album') ? 2.4 : 1.3, name: () => 'The book of fights', desc: () => 'Watch one again, or send it to somebody', verb: () => 'Open', new: () => R.isNew === 'book' || R.isNew === 'album', use: () => ((R.isNew = null), R.ui.openBook(), S.fresh()),
  }); // prettier-ignore
  if (!has('album')) return;
  const w = 1.75,
    Z = z - 0.75,
    L = R.book.pics.slice(0, 4);
  for (const s of [-1, 1]) {
    S.put(cyl(0.06, 0.09, 2.6), M.ink, x + s * w, 1.2, Z);
    S.solid.push({ x: x + s * w, z: Z, r: 0.2 });
  }
  const st = new Strands(1, 14, 4, M.ink),
    at = (u) => V(x - w + 2 * w * u, 2.35 - 1.1 * u * (1 - u), Z);
  S.g.add(st.mesh);
  st.set(0, (u, o) => o.copy(at(u)), () => 0.022); // prettier-ignore
  st.done();
  for (let i = 0; i < 4; i++) {
    const p = at((i + 0.7) / 4.4),
      f = L[i],
      k = f ? Math.max(f.w || 16, f.h || 9) : 1,
      a = f ? ((f.w || 16) / k) * 0.92 : 0.5,
      b = f ? ((f.h || 9) / k) * 0.92 : 0.62;
    S.put(box(0.05, 0.16, 0.05), M.red, p.x, p.y, p.z + 0.03, { sh: false });
    if (!f) continue;
    const g = new THREE.Group();
    g.position.set(p.x, p.y - 0.04, p.z + 0.02);
    const m = new THREE.MeshBasicMaterial({ color: C(0xfff4dc), toneMapped: false, side: THREE.DoubleSide }),
      e = new THREE.Mesh(new THREE.PlaneGeometry(a, b), m),
      back = new THREE.Mesh(new THREE.PlaneGeometry(a + 0.09, b + 0.09), new THREE.MeshBasicMaterial({ color: C(0x1b0d2b), toneMapped: false })); // prettier-ignore
    e.position.y = back.position.y = -b / 2;
    e.position.z = 0.012;
    g.add(back, e);
    S.g.add(g);
    S.run.push((t) => (g.rotation.x = 0.06 * Math.sin(t * 1.6 + i)));
    const im = new Image();
    im.onload = () => {
      const tx = new THREE.Texture(im);
      tx.colorSpace = THREE.NoColorSpace;
      tx.needsUpdate = true;
      m.map = tx;
      m.color.set(0xffffff);
      m.needsUpdate = true;
    };
    im.src = f.src;
  }
}
