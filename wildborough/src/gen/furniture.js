// Home furniture in the Enamel Frontier language: glazed ceramic bodies, enamel panels, brass fittings,
// rounded edges everywhere. Each builder takes (group, cfg) with an optional cfg.color (main glaze).
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, lathe, cone, capsule, dome } from './geo.js';
import { FIGURINES } from '../data/collections.js';

export const F = {};
const feet = (g, w, d, h = 0.12, r = 0.045) => { for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, lathe([[r * 0.7, 0], [r, h * 0.5], [r * 0.8, h], [0.001, h]], 10, 'foot' + r + h), M('brass'), { p: [x * w, 0, z * d] }); };

F.armchair = (g, c) => {
  const m = M('ceramic', c.color || 'teal'), m2 = M('porcelain', c.color2 || 'cream');
  feet(g, 0.38, 0.32);
  part(g, roundedBox(0.95, 0.32, 0.85, 0.14), m, { p: [0, 0.28, 0] });
  part(g, roundedBox(0.72, 0.16, 0.66, 0.08), m2, { p: [0, 0.5, 0.05] });
  part(g, roundedBox(0.95, 0.72, 0.24, 0.12), m, { p: [0, 0.68, -0.32], r: [-0.12, 0, 0] });
  for (const s of [-1, 1]) { part(g, roundedBox(0.2, 0.3, 0.82, 0.1), m, { p: [s * 0.43, 0.56, 0] }); part(g, cyl(0.11, 0.11, 0.2, 14), m, { p: [s * 0.43, 0.7, 0.3], r: [Math.PI / 2, 0, 0] }); }
  part(g, roundedBox(0.4, 0.3, 0.12, 0.06), M('ceramic', c.accent || 'mustard'), { p: [0, 0.72, -0.16], r: [-0.25, 0, 0] });
};
F.bookcase = (g, c) => {
  const m = M('wood', c.color || 'rust');
  part(g, roundedBox(1.3, 1.9, 0.06, 0.03), M('wood', 'bone'), { p: [0, 0.95, -0.19] });
  for (const sx of [-1, 1]) part(g, roundedBox(0.07, 1.9, 0.42, 0.03), m, { p: [sx * 0.62, 0.95, -0.02] });
  for (let i = 0; i < 5; i++) part(g, roundedBox(1.24, 0.05, 0.4, 0.02), m, { p: [0, 0.1 + i * 0.44, -0.02] });
  const cols = ['terracotta', 'teal', 'mustard', 'midnight', 'moss', 'plum', 'cream', 'coral'];
  for (let i = 0; i < 4; i++) {
    let x = -0.52; let k = i * 3;
    while (x < 0.48) {
      const w = 0.06 + ((k * 7) % 4) * 0.015, h = 0.26 + ((k * 5) % 3) * 0.04;
      if ((k + i) % 9 === 4) { x += 0.14; k++; continue; }
      part(g, roundedBox(w, h, 0.24, 0.012), M('ceramic', cols[k % cols.length]), { p: [x + w / 2, 0.13 + i * 0.44 + h / 2, 0.0], r: [0, 0, (k % 7 === 3) ? 0.18 : 0] });
      x += w + 0.012; k++;
    }
  }
  part(g, roundedBox(1.4, 0.08, 0.48, 0.03), M('enamel', c.trim || 'midnight'), { p: [0, 1.94, 0] });
};
F.clock = (g, c) => {
  const m = M('wood', c.color || 'clay');
  part(g, roundedBox(0.6, 0.3, 0.4, 0.06), m, { p: [0, 0.15, 0] });
  part(g, roundedBox(0.46, 1.1, 0.32, 0.06), m, { p: [0, 0.85, 0] });
  part(g, roundedBox(0.3, 0.8, 0.02, 0.04), M('glass', 'butter'), { p: [0, 0.82, 0.16] });
  const pend = new THREE.Group(); pend.position.set(0, 1.18, 0.12); g.add(pend); pend.userData.swing = true;
  part(pend, cyl(0.008, 0.008, 0.62, 4), M('brass'), { p: [0, -0.31, 0] }); part(pend, cyl(0.07, 0.07, 0.02, 14), M('brass'), { p: [0, -0.62, 0], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.3, 0.3, 0.32, 24), m, { p: [0, 1.62, 0], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.24, 0.24, 0.02, 24), M('porcelain', 'cream'), { p: [0, 1.62, 0.165], r: [Math.PI / 2, 0, 0] });
  part(g, torus(0.25, 0.025, 6, 28), M('brass'), { p: [0, 1.62, 0.17] });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; part(g, sphere(0.012, 5, 4), M('ink'), { p: [Math.sin(a) * 0.19, 1.62 + Math.cos(a) * 0.19, 0.18] }); }
  part(g, roundedBox(0.02, 0.14, 0.01, 0.005), M('ink'), { p: [0.03, 1.67, 0.185], r: [0, 0, -0.5] }); part(g, roundedBox(0.02, 0.18, 0.01, 0.005), M('ink'), { p: [-0.02, 1.7, 0.185], r: [0, 0, 0.3] });
  part(g, sphere(0.06, 10, 8), M('brass'), { p: [0, 1.98, 0] });
};
F.gramophone = (g, c) => {
  part(g, roundedBox(0.55, 0.28, 0.45, 0.06), M('wood', c.color || 'rust'), { p: [0, 0.74, 0] });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, cyl(0.025, 0.03, 0.6, 8), M('wood', c.color || 'rust'), { p: [x * 0.22, 0.3, z * 0.17] });
  part(g, cyl(0.2, 0.2, 0.02, 24), M('ink'), { p: [0, 0.89, 0] }).userData.spinY = true;
  part(g, cyl(0.06, 0.06, 0.025, 14), M('enamel', 'terracotta'), { p: [0, 0.9, 0] });
  part(g, cyl(0.015, 0.015, 0.4, 6), M('brass'), { p: [0.18, 1.05, -0.1], r: [0.5, 0, 0.3] });
  part(g, lathe([[0.02, 0], [0.05, 0.2], [0.12, 0.4], [0.3, 0.55], [0.31, 0.56]], 20, 'horn'), M('brass'), { p: [0.24, 1.2, -0.25], r: [-0.9, 0, 0.35] });
};
F.sideTable = (g, c) => {
  part(g, cyl(0.32, 0.32, 0.05, 24), M('enamel', c.color || 'mustard'), { p: [0, 0.6, 0] });
  part(g, lathe([[0.18, 0], [0.05, 0.1], [0.035, 0.58], [0.001, 0.58]], 12, 'stleg'), M('brass'));
};
F.pottedTree = (g, c) => {
  part(g, lathe([[0.001, 0], [0.26, 0], [0.34, 0.5], [0.31, 0.55], [0.001, 0.52]], 18, 'tpot'), M('ceramic', c.color || 'teal'));
  part(g, torus(0.33, 0.03, 6, 20), M('brass'), { p: [0, 0.5, 0], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.04, 0.06, 1.0, 8), M('wood', 'clay'), { p: [0, 0.95, 0] });
  for (let i = 0; i < 7; i++) { const a = i * 2.4, rr = i ? 0.3 : 0; part(g, sphere(0.32 - (i ? 0.06 : 0), 14, 10), M('vegetation', i % 3 ? 'fern' : 'moss'), { p: [Math.cos(a) * rr, 1.55 + (i ? Math.sin(i * 1.7) * 0.12 : 0.2), Math.sin(a) * rr] }); }
};
F.roundRug = (g, c) => {
  part(g, cyl(1.0, 1.0, 0.025, 40), M('ceramic', c.color || 'sage'), { p: [0, 0.013, 0] });
  part(g, torus(0.82, 0.04, 6, 40), M('ceramic', c.color2 || 'cream'), { p: [0, 0.026, 0], r: [Math.PI / 2, 0, 0] });
  part(g, torus(0.45, 0.035, 6, 32), M('ceramic', c.color2 || 'cream'), { p: [0, 0.026, 0], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.18, 0.18, 0.03, 20), M('ceramic', c.accent || 'mustard'), { p: [0, 0.02, 0] });
};
F.stripeRug = (g, c) => {
  const cols = [c.color || 'terracotta', 'cream', c.color2 || 'teal', 'cream', c.color || 'terracotta'];
  cols.forEach((col, i) => part(g, roundedBox(2.4, 0.024, 0.3, 0.012), M('ceramic', col), { p: [0, 0.013, -0.6 + i * 0.3] }));
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) part(g, roundedBox(0.03, 0.01, 0.1, 0.005), M('ceramic', 'cream'), { p: [s * 1.24, 0.01, -0.63 + i * 0.18], r: [0, Math.PI / 2, 0] });
};
F.dresser = (g, c) => {
  const m = M('enamel', c.color || 'sage');
  feet(g, 0.55, 0.2, 0.1);
  part(g, roundedBox(1.3, 0.85, 0.5, 0.08), m, { p: [0, 0.52, 0] });
  part(g, roundedBox(1.36, 0.06, 0.55, 0.03), M('wood', 'clay'), { p: [0, 0.97, 0] });
  for (let i = 0; i < 3; i++) { part(g, roundedBox(1.16, 0.22, 0.03, 0.04), M('enamel', c.color2 || 'cream'), { p: [0, 0.28 + i * 0.25, 0.25] }); for (const s of [-1, 1]) part(g, sphere(0.03, 8, 6), M('brass'), { p: [s * 0.3, 0.28 + i * 0.25, 0.28] }); }
  part(g, roundedBox(0.4, 0.5, 0.04, 0.04), M('brass'), { p: [-0.25, 1.25, -0.15], r: [-0.08, 0, 0] }); part(g, roundedBox(0.32, 0.42, 0.02, 0.03), M('glass', 'sky'), { p: [-0.25, 1.25, -0.125], r: [-0.08, 0, 0] });
};
F.piano = (g, c) => {
  const m = M('enamel', c.color || 'midnight');
  part(g, roundedBox(1.5, 1.2, 0.55, 0.08), m, { p: [0, 0.75, -0.1] });
  part(g, roundedBox(1.42, 0.08, 0.3, 0.03), m, { p: [0, 0.74, 0.25] });
  part(g, roundedBox(1.3, 0.04, 0.2, 0.01), M('porcelain', 'white'), { p: [0, 0.79, 0.27] });
  for (let i = 0; i < 18; i++) if (i % 7 !== 2 && i % 7 !== 6) part(g, roundedBox(0.03, 0.03, 0.11, 0.005), M('ink'), { p: [-0.62 + i * 0.073, 0.82, 0.22] });
  for (const s of [-1, 1]) part(g, roundedBox(0.08, 0.6, 0.12, 0.03), m, { p: [s * 0.66, 0.3, 0.3] });
  part(g, roundedBox(1.0, 0.04, 0.04, 0.01), M('brass'), { p: [0, 1.1, 0.19] });
  for (const s of [-1, 1]) { part(g, cyl(0.04, 0.05, 0.12, 10), M('brass'), { p: [s * 0.55, 1.41, 0] }); part(g, sphere(0.04, 8, 6), glowM('ember', 'lamp'), { p: [s * 0.55, 1.5, 0] }); }
  part(g, roundedBox(0.8, 0.08, 0.35, 0.04), M('ceramic', c.accent || 'terracotta'), { p: [0, 0.46, 0.75] }); for (const s of [-1, 1]) part(g, cyl(0.03, 0.03, 0.44, 8), M('wood', 'clay'), { p: [s * 0.33, 0.22, 0.75] });
};
F.fishTank = (g, c) => {
  part(g, roundedBox(1.0, 0.7, 0.45, 0.05), M('wood', c.color || 'clay'), { p: [0, 0.35, 0] });
  part(g, roundedBox(0.9, 0.55, 0.38, 0.04), M('glass', 'sky'), { p: [0, 0.98, 0] });
  part(g, roundedBox(0.84, 0.4, 0.32, 0.03), glowM('#7FD3D0', 'tank'), { p: [0, 0.93, 0], cast: false });
  part(g, roundedBox(0.94, 0.05, 0.42, 0.02), M('brass'), { p: [0, 1.27, 0] });
  for (let i = 0; i < 4; i++) part(g, sphere(0.05, 8, 6), M('vegetation', 'fern'), { p: [-0.32 + i * 0.08, 0.78 + (i % 2) * 0.05, -0.1], s: [0.5, 1.6, 0.5] });
  const fish = new THREE.Group(); fish.position.set(0, 0.98, 0); fish.userData.swim = true; g.add(fish);
  part(fish, sphere(0.05, 10, 8), M('ceramic', 'ember'), { s: [1.4, 1, 0.6] }); part(fish, cone(0.04, 0.06, 6), M('ceramic', 'ember'), { p: [-0.07, 0, 0], r: [0, 0, Math.PI / 2] });
};
F.petBed = (g, c) => {
  part(g, cyl(0.48, 0.5, 0.08, 28), M('ceramic', c.color || 'terracotta'), { p: [0, 0.04, 0] });
  part(g, torus(0.42, 0.12, 10, 28), M('ceramic', c.color || 'terracotta'), { p: [0, 0.14, 0], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.38, 0.38, 0.08, 24), M('porcelain', c.color2 || 'cream'), { p: [0, 0.1, 0] });
  part(g, sphere(0.06, 8, 6), M('ceramic', 'mustard'), { p: [0.25, 0.17, 0.12] });
};
F.petBowl = (g, c) => {
  part(g, lathe([[0.001, 0], [0.16, 0], [0.2, 0.1], [0.17, 0.11], [0.13, 0.03], [0.001, 0.03]], 18, 'pbowl'), M('enamel', c.color || 'teal'));
  part(g, cyl(0.12, 0.12, 0.02, 14), M('ceramic', 'clay'), { p: [0, 0.05, 0] });
  part(g, lathe([[0.001, 0], [0.16, 0], [0.2, 0.1], [0.17, 0.11], [0.13, 0.03], [0.001, 0.03]], 18, 'pbowl'), M('enamel', c.color2 || 'mustard'), { p: [0.45, 0, 0] });
  part(g, cyl(0.13, 0.13, 0.02, 14), glowM('#BFE4EE', 'water'), { p: [0.45, 0.07, 0] });
};
F.floorCushions = (g, c) => {
  const cols = [c.color || 'coral', 'butter', c.color2 || 'teal'];
  cols.forEach((col, i) => { part(g, sphere(0.34, 16, 10), M('ceramic', col), { p: [Math.cos(i * 2.1) * 0.35, 0.12 + (i === 2 ? 0.16 : 0), Math.sin(i * 2.1) * 0.35 * (i === 2 ? 0.2 : 1)], s: [1, 0.36, 1] }); part(g, sphere(0.04, 6, 5), M('brass'), { p: [Math.cos(i * 2.1) * 0.35, 0.25 + (i === 2 ? 0.16 : 0), Math.sin(i * 2.1) * 0.35 * (i === 2 ? 0.2 : 1)] }); });
};
F.globeStand = (g, c) => {
  part(g, lathe([[0.22, 0], [0.18, 0.05], [0.05, 0.12], [0.04, 0.75], [0.001, 0.75]], 14, 'gstand'), M('wood', c.color || 'rust'));
  part(g, torus(0.3, 0.015, 6, 30, Math.PI), M('brass'), { p: [0, 1.0, 0], r: [0, 0, Math.PI / 2 + 0.4] });
  const gl = new THREE.Group(); gl.position.set(0, 1.0, 0); gl.rotation.z = 0.4; gl.userData.spinY = true; g.add(gl);
  part(gl, sphere(0.27, 22, 16), M('ceramic', 'sky'));
  for (let i = 0; i < 5; i++) part(gl, sphere(0.1 + (i % 2) * 0.04, 10, 8), M('ceramic', i % 2 ? 'moss' : 'sand'), { p: [Math.cos(i * 1.4) * 0.22, Math.sin(i * 2.3) * 0.12, Math.sin(i * 1.4) * 0.22], s: [1, 0.6, 1] });
};
F.radio = (g, c) => {
  part(g, roundedBox(0.6, 0.62, 0.4, 0.06), M('wood', 'clay'), { p: [0, 0.31, 0] });
  for (const s of [-1, 1]) part(g, roundedBox(0.12, 0.2, 0.34, 0.06), M('wood', 'clay'), { p: [s * 0.22, 0.05, 0] });
  part(g, roundedBox(0.5, 0.45, 0.42, 0.2), M('enamel', c.color || 'teal'), { p: [0, 0.82, 0] });
  part(g, cyl(0.15, 0.15, 0.02, 20), M('ceramic', 'cream'), { p: [-0.08, 0.86, 0.21], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 4; i++) part(g, roundedBox(0.2, 0.015, 0.01, 0.005), M('brass'), { p: [-0.08, 0.8 + i * 0.04, 0.225] });
  for (const y of [0.92, 0.76]) part(g, cyl(0.035, 0.035, 0.04, 10), M('brass'), { p: [0.15, y, 0.22], r: [Math.PI / 2, 0, 0] });
  part(g, sphere(0.03, 8, 6), glowM('ember', 'lamp'), { p: [0.15, 0.84, 0.22] });
};

// ---------------------------------------------------------------- wall pieces (back at z = 0, facing +z)
const frame = (g, w, h, col) => { part(g, roundedBox(w, h, 0.06, 0.035), M('brass'), { p: [0, 0, 0.03] }); part(g, roundedBox(w - 0.12, h - 0.12, 0.03, 0.02), M('porcelain', col), { p: [0, 0, 0.06] }); };
const blob = (g, m, x, y, sx, sy, z = 0.08) => part(g, sphere(0.2, 14, 8), m, { p: [x, y, z], s: [sx, sy, 0.12] });
F.artSea = (g, c) => {
  frame(g, 1.0, 0.72, 'sky');
  part(g, roundedBox(0.86, 0.22, 0.02, 0.01), M('ceramic', c.color || 'teal'), { p: [0, -0.14, 0.075] });
  for (let i = 0; i < 4; i++) part(g, torus(0.09, 0.012, 5, 14, Math.PI), M('porcelain', 'white'), { p: [-0.3 + i * 0.2, -0.05, 0.085] });
  part(g, sphere(0.08, 12, 8), M('ceramic', 'butter'), { p: [0.28, 0.17, 0.08], s: [1, 1, 0.2] });
  part(g, cone(0.07, 0.16, 3), M('porcelain', 'cream'), { p: [-0.15, 0.06, 0.085], s: [1, 1, 0.2] }); part(g, roundedBox(0.2, 0.04, 0.02, 0.01), M('wood', 'rust'), { p: [-0.15, -0.03, 0.085] });
};
F.artHills = (g, c) => {
  frame(g, 0.82, 1.0, 'butter');
  blob(g, M('ceramic', 'moss'), -0.15, -0.28, 1.6, 0.9); blob(g, M('ceramic', c.color || 'sage'), 0.18, -0.32, 1.5, 0.75, 0.09);
  part(g, sphere(0.09, 12, 8), M('ceramic', 'coral'), { p: [-0.12, 0.25, 0.08], s: [1, 1, 0.2] });
  for (let i = 0; i < 3; i++) part(g, cone(0.04, 0.14, 6), M('ceramic', 'fern'), { p: [0.08 + i * 0.08, -0.08 + (i % 2) * 0.03, 0.1], s: [1, 1, 0.3] });
};
F.artSpires = (g, c) => {
  frame(g, 1.0, 0.72, c.color || 'lilac');
  for (const [x, h, col] of [[-0.25, 0.42, 'midnight'], [0, 0.55, 'plum'], [0.22, 0.36, 'midnight']]) part(g, cone(0.07, h, 4), M('ceramic', col), { p: [x, -0.28 + h / 2, 0.08], s: [1, 1, 0.25] });
  for (let i = 0; i < 6; i++) part(g, sphere(0.014, 6, 4), glowM('butter', 'star'), { p: [-0.38 + i * 0.15, 0.2 + (i % 2) * 0.07, 0.08] });
};
F.mirror = (g, c) => {
  part(g, torus(0.36, 0.05, 10, 36), M('enamel', c.color || 'mustard'), { p: [0, 0, 0.05] });
  part(g, cyl(0.35, 0.35, 0.02, 32), M('glass', 'sky'), { p: [0, 0, 0.04], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; part(g, sphere(0.035, 8, 6), M('brass'), { p: [Math.cos(a) * 0.43, Math.sin(a) * 0.43, 0.05] }); }
};
F.wallShelf = (g, c) => {
  const m = M('wood', c.color || 'honey');
  part(g, roundedBox(1.1, 0.05, 0.26, 0.02), m, { p: [0, -0.1, 0.13] });
  for (const s of [-1, 1]) part(g, roundedBox(0.04, 0.18, 0.2, 0.015), M('brass'), { p: [s * 0.4, -0.2, 0.1] });
  part(g, cyl(0.05, 0.06, 0.16, 12), M('ceramic', 'terracotta'), { p: [-0.35, -0.0, 0.13] }); part(g, sphere(0.07, 10, 8), M('vegetation', 'fern'), { p: [-0.35, 0.1, 0.13] });
  for (let i = 0; i < 4; i++) part(g, roundedBox(0.05, 0.2 - (i % 2) * 0.03, 0.15, 0.01), M('ceramic', ['teal', 'mustard', 'plum', 'coral'][i]), { p: [-0.05 + i * 0.06, 0.02 - (i % 2) * 0.015, 0.13] });
  part(g, sphere(0.07, 12, 8), M('glass', 'mint'), { p: [0.33, -0.01, 0.13] });
};
F.wallClock = (g, c) => {
  part(g, cyl(0.3, 0.3, 0.08, 30), M('enamel', c.color || 'teal'), { p: [0, 0, 0.04], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.25, 0.25, 0.02, 30), M('porcelain', 'cream'), { p: [0, 0, 0.085], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; part(g, roundedBox(0.015, i % 3 ? 0.03 : 0.06, 0.01, 0.004), M('ink'), { p: [Math.sin(a) * 0.21, Math.cos(a) * 0.21, 0.1], r: [0, 0, -a] }); }
  const hand = new THREE.Group(); hand.position.set(0, 0, 0.1); hand.userData.tick = true; g.add(hand);
  part(hand, roundedBox(0.016, 0.18, 0.01, 0.005), M('ink'), { p: [0, 0.08, 0] });
  part(g, roundedBox(0.02, 0.12, 0.01, 0.005), M('ink'), { p: [0.03, 0.04, 0.105], r: [0, 0, -0.9] });
  part(g, sphere(0.022, 8, 6), M('brass'), { p: [0, 0, 0.11] });
};
F.pennant = (g, c) => {
  part(g, cyl(0.012, 0.012, 1.5, 6), M('brass'), { p: [0, 0.2, 0.06], r: [0, 0, Math.PI / 2] });
  const cols = [c.color || 'terracotta', 'mustard', 'teal', 'cream', 'plum', 'coral'];
  for (let i = 0; i < 7; i++) { const x = -0.63 + i * 0.21, sag = Math.cos((x / 0.75) * Math.PI / 2) * 0.08; part(g, cone(0.08, 0.2, 3), M('ceramic', cols[i % cols.length]), { p: [x, 0.09 - sag, 0.07], r: [Math.PI, 0, 0], s: [1, 1, 0.15] }); }
};
F.wallPlanter = (g, c) => {
  part(g, lathe([[0.001, 0], [0.14, 0.02], [0.2, 0.22], [0.001, 0.22]], 16, 'wplant'), M('ceramic', c.color || 'cream'), { p: [0, -0.2, 0.15] });
  part(g, roundedBox(0.06, 0.32, 0.03, 0.02), M('brass'), { p: [0, -0.05, 0.02] });
  for (let i = 0; i < 6; i++) { const a = i * 1.05; part(g, capsule(0.03, 0.35 + (i % 3) * 0.12, 3, 6), M('vegetation', i % 2 ? 'fern' : 'moss'), { p: [Math.cos(a) * 0.1, -0.15 - (i % 3) * 0.08, 0.15 + Math.sin(a) * 0.08], r: [0, 0, 0.3 * Math.cos(a)] }); }
};

// ---------------------------------------------------------------- tabletop pieces (stand on y = 0)
F.vase = (g, c) => {
  part(g, lathe([[0.001, 0], [0.07, 0], [0.1, 0.1], [0.05, 0.24], [0.06, 0.28], [0.001, 0.26]], 16, 'vase'), M('ceramic', c.color || 'teal'));
  for (let i = 0; i < 5; i++) { const a = i * 1.3; part(g, cyl(0.004, 0.004, 0.22, 4), M('vegetation', 'moss'), { p: [Math.cos(a) * 0.03, 0.36, Math.sin(a) * 0.03], r: [Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3] }); part(g, sphere(0.035, 8, 6), M('ceramic', ['coral', 'butter', 'blush', 'lilac', 'cream'][i]), { p: [Math.cos(a) * 0.07, 0.47, Math.sin(a) * 0.07] }); }
};
F.tableLamp = (g, c) => {
  part(g, lathe([[0.001, 0], [0.1, 0], [0.11, 0.05], [0.04, 0.12], [0.03, 0.3], [0.001, 0.3]], 14, 'tlamp'), M('ceramic', c.color || 'mustard'));
  part(g, cyl(0.1, 0.17, 0.18, 18, true), M('porcelain', c.color2 || 'cream'), { p: [0, 0.36, 0] });
  part(g, sphere(0.05, 10, 8), glowM('butter', 'tlamp'), { p: [0, 0.32, 0], cast: false });
};
F.candles = (g, c) => {
  part(g, cyl(0.13, 0.15, 0.03, 18), M('brass'), { p: [0, 0.015, 0] });
  for (const [x, z, h] of [[0, 0, 0.2], [0.07, 0.05, 0.14], [-0.06, 0.05, 0.11]]) { part(g, cyl(0.03, 0.03, h, 10), M('porcelain', c.color || 'cream'), { p: [x, 0.03 + h / 2, z] }); part(g, sphere(0.018, 8, 6), glowM('ember', 'flame'), { p: [x, 0.05 + h, z], s: [0.7, 1.4, 0.7], cast: false }); }
};
F.bookStack = (g, c) => {
  const cols = [c.color || 'plum', 'mustard', 'teal', 'cream'];
  cols.forEach((col, i) => part(g, roundedBox(0.3 - i * 0.03, 0.06, 0.22 - i * 0.015, 0.012), M('ceramic', col), { p: [0, 0.03 + i * 0.06, 0], r: [0, (i % 2 ? 0.25 : -0.1), 0] }));
  part(g, sphere(0.04, 10, 8), M('brass'), { p: [0.04, 0.28, 0] });
};
F.teaSet = (g, c) => {
  const m = M('porcelain', c.color || 'sky');
  part(g, sphere(0.1, 16, 12), m, { p: [0, 0.1, 0], s: [1, 0.85, 1] }); part(g, sphere(0.03, 8, 6), M('brass'), { p: [0, 0.2, 0] });
  part(g, cyl(0.012, 0.02, 0.1, 6), m, { p: [0.11, 0.12, 0], r: [0, 0, -0.9] }); part(g, torus(0.04, 0.01, 5, 12), m, { p: [-0.1, 0.11, 0] });
  for (const s of [-1, 1]) { part(g, cyl(0.06, 0.06, 0.01, 14), m, { p: [s * 0.08, 0.005, 0.15] }); part(g, lathe([[0.001, 0], [0.03, 0], [0.04, 0.05], [0.001, 0.045]], 12, 'cup'), m, { p: [s * 0.08, 0.01, 0.15] }); }
};
F.cactus = (g, c) => {
  part(g, lathe([[0.001, 0], [0.08, 0], [0.1, 0.12], [0.001, 0.12]], 14, 'cpot'), M('ceramic', c.color || 'terracotta'));
  part(g, capsule(0.055, 0.16, 4, 10), M('vegetation', 'moss'), { p: [0, 0.24, 0] });
  part(g, capsule(0.03, 0.06, 3, 8), M('vegetation', 'moss'), { p: [0.06, 0.25, 0], r: [0, 0, -0.8] });
  part(g, sphere(0.025, 8, 6), M('ceramic', 'coral'), { p: [0, 0.36, 0] });
};
F.photoFrame = (g, c) => {
  const grp = new THREE.Group(); grp.rotation.x = -0.18; g.add(grp);
  part(grp, roundedBox(0.22, 0.28, 0.025, 0.015), M('enamel', c.color || 'rose'), { p: [0, 0.14, 0] });
  part(grp, roundedBox(0.16, 0.2, 0.01, 0.01), M('porcelain', 'sky'), { p: [0, 0.15, 0.014] });
  for (const [x, col] of [[-0.035, 'terracotta'], [0.035, 'teal']]) { part(grp, sphere(0.025, 8, 6), M('porcelain', 'cream'), { p: [x, 0.18, 0.02], s: [1, 1, 0.3] }); part(grp, sphere(0.035, 8, 6), M('ceramic', col), { p: [x, 0.11, 0.02], s: [1, 1, 0.3] }); }
};
F.fruitBowl = (g, c) => {
  part(g, lathe([[0.001, 0], [0.08, 0], [0.18, 0.08], [0.17, 0.09], [0.001, 0.03]], 18, 'fbowl'), M('enamel', c.color || 'cream'));
  for (const [x, z, y, col] of [[0, 0, 0.1, 'ember'], [0.07, 0.03, 0.09, 'coral'], [-0.06, 0.04, 0.09, 'butter'], [0.01, -0.07, 0.09, 'moss'], [0.02, 0.01, 0.15, 'coral']]) part(g, sphere(0.045, 10, 8), M('ceramic', col), { p: [x, y, z] });
};

// ---------------------------------------------------------------- more floor pieces
F.catTree = (g, c) => {
  const m = M('ceramic', c.color || 'sand'), post = M('wood', 'honey');
  part(g, roundedBox(0.8, 0.08, 0.8, 0.04), m, { p: [0, 0.04, 0] });
  part(g, cyl(0.08, 0.08, 1.5, 12), post, { p: [-0.15, 0.8, -0.1] }); part(g, cyl(0.07, 0.07, 0.9, 12), post, { p: [0.22, 0.5, 0.15] });
  for (let i = 0; i < 9; i++) part(g, torus(0.085, 0.012, 4, 14), M('ceramic', 'cream'), { p: [-0.15, 0.2 + i * 0.12, -0.1], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.3, 0.3, 0.07, 22), m, { p: [0.22, 0.95, 0.15] }); part(g, cyl(0.34, 0.34, 0.07, 24), m, { p: [-0.15, 1.55, -0.1] });
  part(g, torus(0.27, 0.07, 8, 22), m, { p: [-0.15, 1.62, -0.1], r: [Math.PI / 2, 0, 0] });
  part(g, roundedBox(0.4, 0.34, 0.4, 0.1), m, { p: [0.25, 0.25, -0.18] }); part(g, cyl(0.12, 0.12, 0.05, 16), M('ink'), { p: [0.25, 0.25, 0.03], r: [Math.PI / 2, 0, 0] });
  const toy = new THREE.Group(); toy.position.set(0.48, 0.88, 0.15); toy.userData.swing = true; g.add(toy);
  part(toy, cyl(0.004, 0.004, 0.22, 4), M('ink'), { p: [0, -0.11, 0] }); part(toy, sphere(0.04, 8, 6), M('ceramic', 'coral'), { p: [0, -0.24, 0] });
};
F.toyBox = (g, c) => {
  part(g, roundedBox(0.8, 0.5, 0.5, 0.08), M('enamel', c.color || 'coral'), { p: [0, 0.27, 0] });
  part(g, roundedBox(0.84, 0.06, 0.54, 0.03), M('enamel', c.color2 || 'cream'), { p: [0, 0.55, -0.05], r: [-0.35, 0, 0] });
  for (const s of [-1, 1]) part(g, sphere(0.04, 8, 6), M('brass'), { p: [s * 0.3, 0.35, 0.26] });
  part(g, sphere(0.09, 12, 10), M('ceramic', 'mustard'), { p: [-0.15, 0.55, 0.05] }); part(g, roundedBox(0.12, 0.12, 0.12, 0.03), M('ceramic', 'teal'), { p: [0.15, 0.53, 0.02], r: [0.3, 0.4, 0] });
  part(g, capsule(0.025, 0.2, 3, 6), M('ceramic', 'plum'), { p: [0.02, 0.58, -0.05], r: [0, 0, 1.2] });
};
F.coatRack = (g, c) => {
  part(g, lathe([[0.001, 0], [0.24, 0], [0.22, 0.05], [0.04, 0.1], [0.001, 0.1]], 16, 'crbase'), M('brass'));
  part(g, cyl(0.03, 0.035, 1.75, 10), M('wood', c.color || 'rust'), { p: [0, 0.95, 0] });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; part(g, capsule(0.015, 0.14, 3, 6), M('brass'), { p: [Math.sin(a) * 0.08, 1.68, Math.cos(a) * 0.08], r: [Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7] }); }
  part(g, sphere(0.05, 10, 8), M('brass'), { p: [0, 1.85, 0] });
  part(g, capsule(0.12, 0.5, 4, 10), M('ceramic', 'teal'), { p: [0, 1.3, 0.16], s: [1, 1, 0.5] });
  part(g, cyl(0.16, 0.18, 0.12, 16), M('ceramic', 'mustard'), { p: [-0.12, 1.74, -0.05], r: [0.2, 0, 0.4] }); part(g, cyl(0.25, 0.25, 0.015, 18), M('ceramic', 'mustard'), { p: [-0.14, 1.69, -0.06], r: [0.2, 0, 0.4] });
};
F.writingDesk = (g, c) => {
  const m = M('wood', c.color || 'honey');
  part(g, roundedBox(1.3, 0.06, 0.6, 0.03), m, { p: [0, 0.76, 0] });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, lathe([[0.03, 0], [0.04, 0.4], [0.03, 0.73], [0.001, 0.73]], 10, 'wdleg'), m, { p: [x * 0.58, 0, z * 0.24] });
  part(g, roundedBox(0.5, 0.16, 0.5, 0.04), m, { p: [0.36, 0.64, 0] }); part(g, sphere(0.025, 8, 6), M('brass'), { p: [0.36, 0.64, 0.26] });
  part(g, roundedBox(1.3, 0.3, 0.08, 0.03), m, { p: [0, 0.94, -0.26] });
  for (let i = 0; i < 4; i++) part(g, roundedBox(0.2, 0.18, 0.06, 0.02), M('enamel', c.color2 || 'teal'), { p: [-0.45 + i * 0.3, 0.95, -0.22] });
};
F.pouf = (g, c) => {
  part(g, sphere(0.34, 20, 12), M('ceramic', c.color || 'blush'), { p: [0, 0.22, 0], s: [1, 0.62, 1] });
  part(g, torus(0.3, 0.025, 6, 24), M('ceramic', 'cream'), { p: [0, 0.24, 0], r: [Math.PI / 2, 0, 0] });
  part(g, sphere(0.04, 8, 6), M('brass'), { p: [0, 0.43, 0] });
};
F.plantStand = (g, c) => {
  part(g, cyl(0.2, 0.2, 0.04, 18), M('enamel', c.color || 'midnight'), { p: [0, 0.85, 0] });
  for (let i = 0; i < 3; i++) { const a = i * 2.09; part(g, cyl(0.015, 0.02, 0.86, 6), M('brass'), { p: [Math.cos(a) * 0.15, 0.43, Math.sin(a) * 0.15], r: [Math.sin(a) * 0.08, 0, -Math.cos(a) * 0.08] }); }
  part(g, torus(0.16, 0.012, 4, 18), M('brass'), { p: [0, 0.35, 0], r: [Math.PI / 2, 0, 0] });
  part(g, lathe([[0.001, 0], [0.13, 0], [0.16, 0.22], [0.001, 0.22]], 14, 'psp'), M('ceramic', 'terracotta'), { p: [0, 0.87, 0] });
  for (let i = 0; i < 7; i++) { const a = i * 0.9; part(g, capsule(0.03, 0.3 + (i % 3) * 0.1, 3, 6), M('vegetation', i % 2 ? 'fern' : 'moss'), { p: [Math.cos(a) * 0.12, 1.0 - (i % 3) * 0.08, Math.sin(a) * 0.12], r: [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2] }); }
};
// ---- Borneo catalogue pieces -------------------------------------------------------------------
F.computer = (g, c) => { // a brass-and-enamel home terminal on its own little desk
  const m = M('wood', c.color2 || 'honey');
  part(g, roundedBox(1.1, 0.06, 0.6, 0.03), m, { p: [0, 0.76, 0] });
  for (const x of [-0.5, 0.5]) part(g, roundedBox(0.06, 0.74, 0.52, 0.02), m, { p: [x, 0.37, 0] });
  part(g, roundedBox(0.62, 0.48, 0.42, 0.1), M('enamel', c.color || 'teal'), { p: [0, 1.06, -0.06] });
  part(g, roundedBox(0.5, 0.34, 0.02, 0.05), glowM('#BFF0C8', 'screen'), { p: [0, 1.08, 0.155], cast: false });
  part(g, torus(0.2, 0.02, 6, 4), M('brass'), { p: [0, 1.08, 0.16], r: [0, 0, Math.PI / 4], s: [1.35, 0.95, 1] });
  part(g, roundedBox(0.52, 0.03, 0.18, 0.015), M('porcelain', 'cream'), { p: [0, 0.8, 0.18] });
  for (let i = 0; i < 6; i++) part(g, roundedBox(0.06, 0.02, 0.05, 0.01), M('enamel', i % 2 ? 'mustard' : 'midnight'), { p: [-0.17 + i * 0.07, 0.825, 0.17] });
  part(g, sphere(0.04, 10, 8), M('enamel', 'terracotta'), { p: [0.36, 0.81, 0.16] });
  part(g, cyl(0.06, 0.08, 0.04, 12), M('brass'), { p: [0, 0.8, -0.06] });
  // the Borneo leaf on the casing
  part(g, sphere(0.05, 10, 8), M('enamel', 'moss'), { p: [0.22, 1.25, 0.15], s: [1, 0.5, 0.3], r: [0, 0, 0.6] });
};
F.fireplace = (g, c) => {
  const m = M('ceramic', c.color || 'terracotta');
  part(g, roundedBox(1.6, 1.15, 0.5, 0.08), m, { p: [0, 0.58, 0] });
  part(g, roundedBox(1.8, 0.1, 0.62, 0.04), M('wood', 'rust'), { p: [0, 1.2, 0.02] });
  part(g, roundedBox(0.9, 0.7, 0.3, 0.2), M('darkMetal'), { p: [0, 0.45, 0.12] });
  for (let i = 0; i < 3; i++) part(g, capsule(0.05, 0.36, 3, 6), M('wood', 'clay'), { p: [-0.18 + i * 0.18, 0.22, 0.2], r: [0, 0.3 * (i - 1), Math.PI / 2] });
  const fl = part(g, cone(0.16, 0.42, 10), glowM('ember', 'fire'), { p: [0, 0.45, 0.2], cast: false }); fl.userData.swing = true;
  part(g, cone(0.1, 0.3, 8), glowM('mustard', 'fire'), { p: [0.12, 0.4, 0.22], cast: false });
  part(g, torus(0.5, 0.03, 6, 24, Math.PI), M('brass'), { p: [0, 0.8, 0.26] });
};
F.fourPoster = (g, c) => {
  const m = M('wood', c.color2 || 'rust');
  part(g, roundedBox(1.9, 0.45, 2.3, 0.12), m, { p: [0, 0.25, 0] });
  part(g, roundedBox(1.8, 0.25, 2.1, 0.12), M('porcelain', 'cream'), { p: [0, 0.56, 0.05] });
  part(g, roundedBox(1.82, 0.16, 1.4, 0.08), M('ceramic', c.color || 'plum'), { p: [0, 0.7, 0.4] });
  for (const x of [-0.5, 0.5]) part(g, roundedBox(0.55, 0.16, 0.36, 0.08), M('porcelain', 'white'), { p: [x, 0.74, -0.8] });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, cyl(0.06, 0.07, 2.4, 10), m, { p: [x * 0.92, 1.2, z * 1.12] });
  part(g, roundedBox(1.95, 0.08, 2.35, 0.03), M('ceramic', c.color || 'plum'), { p: [0, 2.42, 0] });
  for (const s of [-1, 1]) part(g, roundedBox(0.04, 0.5, 2.3, 0.02), M('ceramic', c.color || 'plum'), { p: [s * 0.94, 2.15, 0] });
  part(g, roundedBox(1.9, 1.0, 0.1, 0.05), m, { p: [0, 0.95, -1.12] });
};
F.arcade = (g, c) => {
  const m = M('enamel', c.color || 'plum');
  part(g, roundedBox(0.7, 1.75, 0.7, 0.06), m, { p: [0, 0.875, 0] });
  part(g, roundedBox(0.56, 0.44, 0.05, 0.04), glowM('#9FE8FF', 'arcade'), { p: [0, 1.3, 0.33], r: [-0.2, 0, 0], cast: false });
  part(g, roundedBox(0.66, 0.06, 0.32, 0.02), M('darkMetal'), { p: [0, 0.98, 0.42], r: [0.2, 0, 0] });
  part(g, cyl(0.02, 0.02, 0.1, 6), M('brass'), { p: [-0.15, 1.06, 0.45] }); part(g, sphere(0.04, 8, 6), M('enamel', 'terracotta'), { p: [-0.15, 1.12, 0.45] });
  for (let i = 0; i < 3; i++) part(g, cyl(0.035, 0.035, 0.03, 10), M('enamel', ['mustard', 'teal', 'coral'][i]), { p: [0.04 + i * 0.09, 1.03, 0.44], r: [0.2, 0, 0] });
  part(g, roundedBox(0.66, 0.16, 0.1, 0.04), glowM('mustard', 'marquee'), { p: [0, 1.66, 0.33], cast: false });
};
F.sectional = (g, c) => {
  const m = M('ceramic', c.color || 'sage'), m2 = M('porcelain', 'cream');
  part(g, roundedBox(2.4, 0.4, 0.9, 0.15), m, { p: [0, 0.3, 0] });
  part(g, roundedBox(0.9, 0.4, 1.0, 0.15), m, { p: [0.75, 0.3, 0.9] });
  part(g, roundedBox(2.4, 0.6, 0.25, 0.12), m, { p: [0, 0.65, -0.35] });
  part(g, roundedBox(0.25, 0.55, 1.9, 0.12), m, { p: [1.08, 0.62, 0.45] });
  for (let i = 0; i < 3; i++) part(g, roundedBox(0.72, 0.14, 0.7, 0.07), m2, { p: [-0.8 + i * 0.75, 0.55, 0.05] });
  part(g, roundedBox(0.7, 0.14, 0.8, 0.07), m2, { p: [0.65, 0.55, 0.95] });
  part(g, roundedBox(0.4, 0.3, 0.12, 0.06), M('ceramic', c.accent || 'mustard'), { p: [-0.9, 0.75, -0.18], r: [-0.25, 0, 0.1] });
  for (const [x, z] of [[-1.1, -0.36], [1.1, -0.36], [-1.1, 0.36], [0.4, 1.32], [1.1, 1.32]]) part(g, cyl(0.05, 0.035, 0.11, 8), M('wood', '#6B4A34'), { p: [x, 0.055, z] }); // feet
  for (const ch of g.children) ch.position.z -= 0.45; // centre the L on its footprint
};
F.barCart = (g, c) => {
  const m = M('brass');
  for (const y of [0.3, 0.75]) part(g, roundedBox(0.8, 0.04, 0.45, 0.02), M('glass', 'sky'), { p: [0, y, 0] });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, cyl(0.015, 0.015, 0.85, 6), m, { p: [x * 0.38, 0.43, z * 0.2] });
  for (const x of [-0.38, 0.38]) part(g, torus(0.1, 0.02, 6, 16), M('darkMetal'), { p: [x, 0.1, 0.2], r: [0, Math.PI / 2, 0] });
  part(g, torus(0.12, 0.012, 6, 14, Math.PI), m, { p: [0.45, 0.85, 0], r: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 3; i++) part(g, lathe([[0.001, 0], [0.05, 0], [0.05, 0.18], [0.015, 0.26], [0.015, 0.3], [0.001, 0.3]], 10, 'bottle'), M('glass', ['moss', 'rose', 'honey'][i]), { p: [-0.25 + i * 0.12, 0.77, -0.05] });
  part(g, cyl(0.1, 0.07, 0.1, 12), M('ceramic', c.color || 'teal'), { p: [0.2, 0.82, 0.05] });
};
F.monstera = (g, c) => {
  part(g, lathe([[0.001, 0], [0.24, 0], [0.3, 0.42], [0.27, 0.46], [0.001, 0.44]], 18, 'mpot'), M('ceramic', c.color || 'cream'));
  for (let i = 0; i < 8; i++) {
    const a = i * 0.8, h = 0.7 + (i % 3) * 0.25;
    part(g, cyl(0.012, 0.015, h, 5), M('vegetation', 'fern'), { p: [Math.cos(a) * 0.12, 0.44 + h / 2, Math.sin(a) * 0.12], r: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] });
    part(g, sphere(0.2, 12, 8), M('vegetation', i % 2 ? 'pine' : 'fern'), { p: [Math.cos(a) * 0.3, 0.44 + h, Math.sin(a) * 0.3], s: [1, 0.18, 0.75], r: [0.3, a, 0.2] });
  }
};
F.lavaLamp = (g, c) => {
  part(g, cyl(0.05, 0.09, 0.12, 14), M('brass'));
  part(g, lathe([[0.001, 0], [0.06, 0], [0.08, 0.12], [0.05, 0.28], [0.001, 0.28]], 14, 'lava'), M('glass', c.color || 'coral'), { p: [0, 0.12, 0] });
  const blob = part(g, sphere(0.035, 10, 8), glowM(c.color === 'sky' ? 'glow' : 'ember', 'lava'), { p: [0, 0.22, 0], cast: false }); blob.userData.swing = true;
  part(g, cyl(0.03, 0.05, 0.05, 12), M('brass'), { p: [0, 0.42, 0] });
};
F.neonSign = (g, c) => {
  part(g, roundedBox(0.9, 0.5, 0.04, 0.05), M('darkMetal'), { p: [0, 0, 0.02] });
  const n = glowM(c.color === 'teal' ? 'glow' : c.color === 'mustard' ? 'mustard' : c.color === 'plum' ? 'violetGlow' : '#FF9C8A', 'neon');
  // a leaf and a heart, the Borneo way
  part(g, torus(0.12, 0.022, 6, 20), n, { p: [-0.2, 0.02, 0.06], s: [1.5, 0.7, 1], r: [0, 0, 0.6] });
  part(g, cyl(0.012, 0.012, 0.26, 6), n, { p: [-0.2, 0.02, 0.06], r: [0, 0, -0.97] });
  part(g, torus(0.07, 0.022, 6, 16), n, { p: [0.16, 0.06, 0.06] }); part(g, torus(0.07, 0.022, 6, 16), n, { p: [0.28, 0.06, 0.06] });
  part(g, cone(0.12, 0.14, 4), n, { p: [0.22, -0.06, 0.06], r: [Math.PI, 0, 0], s: [1.15, 1, 0.2] });
};
F.windowSeat = (g, c) => {
  const m = M('wood', c.color2 || 'cream');
  part(g, roundedBox(1.6, 0.5, 0.6, 0.06), m, { p: [0, 0.25, 0] });
  part(g, roundedBox(1.5, 0.12, 0.55, 0.06), M('ceramic', c.color || 'sky'), { p: [0, 0.56, 0] });
  for (let i = 0; i < 2; i++) part(g, roundedBox(0.42, 0.34, 0.12, 0.06), M('ceramic', i ? 'mustard' : 'coral'), { p: [-0.45 + i * 0.9, 0.76, -0.2], r: [-0.2, 0, 0] });
  for (let i = 0; i < 3; i++) part(g, roundedBox(0.36, 0.3, 0.04, 0.02), M('brass'), { p: [-0.5 + i * 0.5, 0.25, 0.305] });
};
// ---------- Tidewater Kitchen stations (front faces +z) ----------
const stationBase = (g, color, top = 'cream') => {
  part(g, roundedBox(1.35, 0.9, 0.75, 0.08), M('enamel', color), { p: [0, 0.45, 0] });
  part(g, roundedBox(1.42, 0.07, 0.82, 0.03), M('porcelain', top), { p: [0, 0.93, 0] });
  part(g, roundedBox(1.2, 0.05, 0.04, 0.02), M('brass'), { p: [0, 0.62, 0.39] });
  for (const x of [-0.45, 0.45]) part(g, roundedBox(0.5, 0.5, 0.03, 0.06), M('enamel', color), { p: [x, 0.38, 0.38] });
};
F.griddle = (g, c) => {
  stationBase(g, c.color || 'terracotta');
  part(g, roundedBox(1.1, 0.05, 0.6, 0.02), M('darkMetal'), { p: [0, 0.98, 0] });
  for (const x of [-0.4, 0, 0.4]) part(g, cyl(0.04, 0.04, 0.05, 10), M('brass'), { p: [x, 0.55, 0.42], r: [Math.PI / 2, 0, 0] });
  part(g, roundedBox(1.3, 0.9, 0.12, 0.05), M('enamel', 'cream'), { p: [0, 1.45, -0.34] });
  part(g, cyl(0.03, 0.03, 0.3, 6), M('brass'), { p: [0.55, 1.05, 0.1], r: [0, 0, 1.2] }); // spatula
};
F.soupKettle = (g, c) => {
  stationBase(g, c.color || 'teal');
  part(g, lathe([[0.001, 0], [0.32, 0], [0.36, 0.08], [0.36, 0.4], [0.33, 0.44], [0.001, 0.44]], 22, 'kettlepot'), M('enamel', 'midnight'), { p: [0, 0.97, 0] });
  part(g, torus(0.33, 0.025, 6, 24), M('brass'), { p: [0, 1.4, 0], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.31, 0.31, 0.02, 22), M('ceramic', 'mustard'), { p: [0, 1.38, 0] }).userData.soup = true;
  part(g, cyl(0.02, 0.02, 0.6, 6), M('wood', 'clay'), { p: [0.15, 1.5, 0], r: [0, 0, 0.4] }); // ladle
};
F.breadOven = (g, c) => {
  const m = M('ceramic', c.color || 'clay');
  part(g, roundedBox(1.4, 1.05, 0.85, 0.12), m, { p: [0, 0.52, 0] });
  part(g, sphere(0.72, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), m, { p: [0, 1.0, -0.02], s: [1, 0.75, 0.62] });
  part(g, roundedBox(0.7, 0.42, 0.05, 0.18), M('ink'), { p: [0, 1.12, 0.42] });
  part(g, roundedBox(0.5, 0.26, 0.04, 0.12), glowM('ember', 'ovenfire'), { p: [0, 1.08, 0.4], cast: false });
  part(g, roundedBox(0.82, 0.06, 0.12, 0.03), M('brass'), { p: [0, 0.88, 0.45] });
  part(g, cyl(0.12, 0.14, 0.7, 12), M('ceramic', 'terracotta'), { p: [0.4, 1.55, -0.2] }); // flue
};
F.teaUrn = (g, c) => {
  stationBase(g, c.color || 'mustard');
  part(g, lathe([[0.001, 0], [0.22, 0], [0.26, 0.1], [0.26, 0.5], [0.18, 0.62], [0.08, 0.68], [0.001, 0.7]], 20, 'urn'), M('brass'), { p: [-0.25, 0.97, 0] });
  part(g, cyl(0.03, 0.03, 0.12, 8), M('brass'), { p: [-0.25, 1.12, 0.26], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) part(g, cyl(0.06, 0.05, 0.08, 12), M('porcelain', ['teal', 'coral', 'cream'][i]), { p: [0.2 + (i % 2) * 0.16, 1.0 + Math.floor(i / 2) * 0.09, -0.05 + i * 0.08] });
};
F.coldCase = (g, c) => {
  part(g, roundedBox(1.35, 0.9, 0.75, 0.08), M('enamel', c.color || 'sky'), { p: [0, 0.45, 0] });
  part(g, roundedBox(1.3, 0.55, 0.7, 0.1), M('glass', 'mint'), { p: [0, 1.2, 0] });
  part(g, roundedBox(1.42, 0.06, 0.8, 0.03), M('brass'), { p: [0, 1.5, 0] });
  for (const [x, col] of [[-0.4, 'butter'], [0, 'rose'], [0.4, 'cream']]) part(g, cyl(0.12, 0.1, 0.12, 14), M('porcelain', col), { p: [x, 1.0, 0.05] });
  for (const x of [-0.25, 0.25]) part(g, sphere(0.09, 12, 10), M('ceramic', 'butter'), { p: [x, 1.13, -0.1], s: [1, 0.8, 1] });
};
F.binCrock = (g, c) => {
  part(g, lathe([[0.001, 0], [0.28, 0], [0.32, 0.5], [0.3, 0.62], [0.001, 0.62]], 18, 'crock'), M('ceramic', c.color || 'moss'));
  part(g, cyl(0.31, 0.31, 0.04, 18), M('brass'), { p: [0, 0.64, 0] });
};
F.larder = (g, c) => {
  const m = M('wood', c.color || 'honey');
  for (let i = 0; i < 3; i++) part(g, roundedBox(1.3, 0.05, 0.45, 0.02), m, { p: [0, 0.2 + i * 0.55, 0] });
  for (const s of [-1, 1]) part(g, roundedBox(0.06, 1.4, 0.45, 0.02), m, { p: [s * 0.64, 0.7, 0] });
  const fill = new THREE.Group(); fill.name = 'stock'; g.add(fill); fill.userData.keep = true;
  const cols = ['#8FB8C9', '#D46A4C', '#E8B84B', '#789C65', '#E8873A', '#9CC069'];
  for (let i = 0; i < 12; i++) { const m2 = part(fill, sphere(0.1, 10, 8), M('ceramic', cols[i % cols.length]), { p: [-0.48 + (i % 6) * 0.19, 0.31 + Math.floor(i / 6) * 0.55, 0.02], s: [1.2, 0.8, 1] }); m2.visible = false; }
};
F.menuBoard = (g, c) => {
  part(g, roundedBox(1.6, 1.0, 0.06, 0.06), M('enamel', c.color || 'midnight'));
  part(g, roundedBox(1.7, 1.1, 0.04, 0.07), M('brass'), { p: [0, 0, -0.02] });
  for (let i = 0; i < 4; i++) part(g, roundedBox(0.9 - (i % 2) * 0.25, 0.05, 0.01, 0.02), M('porcelain', 'cream'), { p: [-0.2, 0.28 - i * 0.18, 0.04] });
  for (let i = 0; i < 4; i++) part(g, roundedBox(0.18, 0.05, 0.01, 0.02), M('enamel', 'mustard'), { p: [0.55, 0.28 - i * 0.18, 0.04] });
};
F.openSign = (g, c) => { // a standing brass bell on a little podium: ring it to open
  part(g, roundedBox(0.7, 1.0, 0.5, 0.08), M('wood', c.color || 'rust'), { p: [0, 0.5, 0] });
  part(g, roundedBox(0.76, 0.05, 0.56, 0.03), M('brass'), { p: [0, 1.02, 0] });
  part(g, lathe([[0.001, 0.2], [0.08, 0.18], [0.13, 0.05], [0.16, 0], [0.001, 0]], 18, 'bell'), M('brass'), { p: [0, 1.05, 0] });
  part(g, sphere(0.03, 8, 6), M('brass'), { p: [0, 1.27, 0] });
  part(g, roundedBox(0.5, 0.32, 0.03, 0.05), M('enamel', 'cream'), { p: [0, 0.62, 0.26] });
};
F.telescope = (g, c) => {
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; part(g, cyl(0.03, 0.04, 1.3, 8), M('wood', 'clay'), { p: [Math.sin(a) * 0.28, 0.6, Math.cos(a) * 0.28], r: [Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4] }); }
  const t = new THREE.Group(); t.position.set(0, 1.25, 0); t.rotation.x = -0.55; g.add(t);
  part(t, cyl(0.09, 0.13, 1.3, 16), M('brass'), { r: [Math.PI / 2, 0, 0] });
  part(t, cyl(0.14, 0.14, 0.12, 16), M('enamel', c.color || 'midnight'), { p: [0, 0, 0.6], r: [Math.PI / 2, 0, 0] });
  part(t, cyl(0.12, 0.12, 0.02, 16), M('glass', 'sky'), { p: [0, 0, 0.67], r: [Math.PI / 2, 0, 0] });
  part(t, cyl(0.04, 0.04, 0.2, 10), M('darkMetal'), { p: [0, 0, -0.72], r: [Math.PI / 2, 0, 0] });
};
F.picnic = (g, c) => {
  part(g, roundedBox(2.4, 0.03, 1.8, 0.02), M('ceramic', c.color || 'coral'), { p: [0, 0.015, 0] });
  for (let i = 0; i < 4; i++) part(g, roundedBox(2.4, 0.032, 0.12, 0.01), M('ceramic', 'cream'), { p: [0, 0.018, -0.7 + i * 0.47] });
  for (let i = 0; i < 4; i++) part(g, roundedBox(0.12, 0.033, 1.8, 0.01), M('ceramic', 'cream'), { p: [-0.9 + i * 0.6, 0.019, 0] });
  part(g, roundedBox(0.55, 0.32, 0.38, 0.06), M('wood', 'honey'), { p: [0.75, 0.18, -0.5] });
  part(g, torus(0.2, 0.025, 6, 16, Math.PI), M('wood', 'clay'), { p: [0.75, 0.34, -0.5] });
  part(g, cyl(0.16, 0.16, 0.02, 16), M('porcelain', 'white'), { p: [-0.5, 0.04, 0.2] });
  part(g, sphere(0.06, 10, 8), M('ceramic', 'rose'), { p: [-0.5, 0.08, 0.2] });
};
// ---------- community park sports (held in the grip: long axis +y) ----------
F.racket = (g, c) => {
  part(g, cyl(0.022, 0.026, 0.34, 8), M('wood', c.color || 'clay'), { p: [0, 0.1, 0] });
  part(g, torus(0.17, 0.018, 6, 22), M('enamel', c.color2 || 'coral'), { p: [0, 0.47, 0], s: [0.85, 1.15, 1] });
  part(g, cyl(0.15, 0.15, 0.006, 20), M('glass', 'white'), { p: [0, 0.47, 0], r: [Math.PI / 2, 0, 0], s: [0.85, 1, 1.15], cast: false });
  part(g, cyl(0.014, 0.014, 0.1, 6), M('enamel', c.color2 || 'coral'), { p: [-0.035, 0.3, 0], r: [0, 0, 0.3] });
  part(g, cyl(0.014, 0.014, 0.1, 6), M('enamel', c.color2 || 'coral'), { p: [0.035, 0.3, 0], r: [0, 0, -0.3] });
};
F.paddle = (g, c) => {
  part(g, cyl(0.022, 0.024, 0.2, 8), M('wood', 'clay'), { p: [0, 0.06, 0] });
  part(g, roundedBox(0.24, 0.3, 0.025, 0.07), M('enamel', c.color || 'teal'), { p: [0, 0.31, 0] });
  part(g, roundedBox(0.16, 0.2, 0.03, 0.05), M('enamel', 'butter'), { p: [0, 0.31, 0] });
};
// ---------- house upgrades: kitchen, bath, rooms, trophies ----------
F.range = (g, c) => { // enamel range cooker
  part(g, roundedBox(1.1, 0.9, 0.62, 0.07), M('enamel', c.color || 'cream'), { p: [0, 0.45, 0] });
  part(g, roundedBox(1.14, 0.05, 0.66, 0.02), M('darkMetal'), { p: [0, 0.92, 0] });
  for (const x of [-0.28, 0.28]) { part(g, torus(0.14, 0.022, 6, 16), M('ink'), { p: [x, 0.95, 0.02], r: [Math.PI / 2, 0, 0] }); part(g, roundedBox(0.44, 0.4, 0.03, 0.05), M('enamel', c.color || 'cream'), { p: [x, 0.42, 0.31] }); part(g, roundedBox(0.3, 0.03, 0.04, 0.012), M('brass'), { p: [x, 0.66, 0.34] }); }
  part(g, roundedBox(1.1, 0.5, 0.06, 0.04), M('enamel', c.color || 'cream'), { p: [0, 1.2, -0.28] });
  part(g, lathe([[0.001, 0], [0.13, 0], [0.15, 0.14], [0.001, 0.14]], 14, 'saucepan'), M('brass'), { p: [0.28, 0.95, 0.02] });
  for (let i = 0; i < 4; i++) part(g, cyl(0.03, 0.03, 0.04, 8), M('brass'), { p: [-0.36 + i * 0.24, 0.8, 0.33], r: [Math.PI / 2, 0, 0] });
};
F.fridge = (g, c) => {
  part(g, roundedBox(0.8, 1.75, 0.68, 0.14), M('enamel', c.color || 'mint'), { p: [0, 0.9, 0] });
  part(g, roundedBox(0.76, 0.02, 0.02, 0.008), M('ink'), { p: [0, 1.25, 0.345] });
  part(g, roundedBox(0.04, 0.34, 0.05, 0.02), M('brass'), { p: [0.28, 1.5, 0.37] }); part(g, roundedBox(0.04, 0.5, 0.05, 0.02), M('brass'), { p: [0.28, 0.85, 0.37] });
  part(g, roundedBox(0.2, 0.1, 0.02, 0.03), M('brass'), { p: [-0.18, 1.56, 0.345] });
};
F.counter2 = (g, c) => { // kitchen counter with a worktop
  part(g, roundedBox(1.2, 0.86, 0.6, 0.06), M('enamel', c.color || 'sage'), { p: [0, 0.43, 0] });
  part(g, roundedBox(1.26, 0.06, 0.66, 0.03), M('wood', 'honey'), { p: [0, 0.89, 0] });
  for (const x of [-0.3, 0.3]) { part(g, roundedBox(0.52, 0.56, 0.03, 0.04), M('enamel', c.color || 'sage'), { p: [x, 0.4, 0.3] }); part(g, sphere(0.03, 8, 6), M('brass'), { p: [x * 0.4, 0.5, 0.33] }); }
};
F.wardrobeF = (g, c) => {
  part(g, roundedBox(1.2, 2.0, 0.55, 0.08), M('wood', c.color || 'rust'), { p: [0, 1.0, 0] });
  for (const x of [-0.29, 0.29]) { part(g, roundedBox(0.52, 1.7, 0.03, 0.05), M('wood', c.color || 'rust'), { p: [x, 1.05, 0.28] }); part(g, sphere(0.035, 8, 6), M('brass'), { p: [x * 0.2, 1.05, 0.31] }); }
  part(g, roundedBox(1.28, 0.08, 0.6, 0.03), M('brass'), { p: [0, 2.02, 0] });
};
F.bathtub = (g, c) => {
  part(g, sphere(0.5, 20, 12), M('enamel', c.color || 'teal'), { p: [0, 0.5, 0], s: [0.9, 0.6, 1.75] });
  part(g, torus(0.44, 0.045, 8, 28), M('porcelain', 'white'), { p: [0, 0.71, 0], r: [Math.PI / 2, 0, 0], s: [1, 1.95, 1] });
  part(g, cyl(0.38, 0.38, 0.02, 20), M('glass', '#BFE3E0'), { p: [0, 0.7, 0], s: [1, 1, 1.9], cast: false });
  for (const [x, z] of [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.6], [0.3, -0.6]]) part(g, sphere(0.08, 8, 6), M('brass'), { p: [x, 0.08, z], s: [1, 1, 1.3] });
  part(g, cyl(0.02, 0.02, 0.5, 6), M('brass'), { p: [0, 0.95, -0.82] }); part(g, torus(0.08, 0.02, 6, 12, Math.PI), M('brass'), { p: [0, 1.2, -0.74], r: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 5; i++) part(g, sphere(0.07 + (i % 2) * 0.03, 8, 6), M('porcelain', 'white'), { p: [-0.15 + (i % 3) * 0.14, 0.74, -0.3 + i * 0.17], cast: false });
};
F.washstand = (g, c) => {
  part(g, roundedBox(0.7, 0.8, 0.45, 0.05), M('wood', c.color || 'cream'), { p: [0, 0.4, 0] });
  part(g, lathe([[0.001, 0], [0.1, 0], [0.24, 0.12], [0.25, 0.14], [0.001, 0.14]], 16, 'basin'), M('porcelain', 'white'), { p: [0, 0.8, 0.02] });
  part(g, cyl(0.015, 0.015, 0.16, 6), M('brass'), { p: [0, 0.9, -0.16] });
  part(g, roundedBox(0.5, 0.6, 0.03, 0.2), M('glass', 'sky'), { p: [0, 1.5, -0.2] }); part(g, torus(0.3, 0.02, 6, 20), M('brass'), { p: [0, 1.5, -0.2], s: [0.86, 1.02, 1] });
};
F.tv = (g, c) => {
  part(g, roundedBox(1.0, 0.5, 0.42, 0.05), M('wood', 'clay'), { p: [0, 0.25, 0] });
  part(g, roundedBox(0.8, 0.6, 0.4, 0.1), M('enamel', c.color || 'teal'), { p: [0, 0.82, 0] });
  const sc = part(g, roundedBox(0.56, 0.42, 0.02, 0.08), glowM('#CFE6EC', 'tvscreen'), { p: [-0.07, 0.83, 0.2], cast: false }); sc.userData.tick = true;
  for (let i = 0; i < 3; i++) part(g, cyl(0.03, 0.03, 0.03, 8), M('brass'), { p: [0.31, 0.95 - i * 0.12, 0.21], r: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) part(g, cyl(0.008, 0.008, 0.5, 5), M('brass'), { p: [s * 0.12, 1.33, 0], r: [0, 0, s * -0.5] });
};
F.diningTable = (g, c) => {
  part(g, roundedBox(2.4, 0.08, 1.05, 0.04), M('wood', c.color || 'honey'), { p: [0, 0.78, 0] });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, cyl(0.05, 0.04, 0.76, 8), M('wood', c.color || 'honey'), { p: [x * 1.05, 0.38, z * 0.4] });
  part(g, roundedBox(1.6, 0.012, 0.4, 0.005), M('ceramic', 'cream'), { p: [0, 0.825, 0], cast: false });
};
F.partition = (g, c) => { // a free-standing wall section for making rooms
  part(g, roundedBox(2.0, 2.7, 0.16, 0.04), M('porcelain', c.color || 'cream'), { p: [0, 1.35, 0] });
  part(g, roundedBox(2.02, 0.26, 0.2, 0.03), M('enamel', c.color2 || 'teal'), { p: [0, 0.13, 0] });
  part(g, roundedBox(2.02, 0.08, 0.2, 0.03), M('enamel', c.color2 || 'teal'), { p: [0, 2.7, 0] });
};
F.archway = (g, c) => { // a doorway to walk through, the same width as a wall section
  for (const s of [-1, 1]) part(g, roundedBox(0.3, 2.7, 0.16, 0.04), M('porcelain', c.color || 'cream'), { p: [s * 0.85, 1.35, 0] });
  part(g, roundedBox(2.0, 0.55, 0.16, 0.04), M('porcelain', c.color || 'cream'), { p: [0, 2.43, 0] });
  part(g, torus(0.7, 0.05, 6, 20, Math.PI), M('enamel', c.color2 || 'teal'), { p: [0, 2.12, 0] });
  for (const s of [-1, 1]) part(g, roundedBox(0.32, 0.26, 0.2, 0.03), M('enamel', c.color2 || 'teal'), { p: [s * 0.85, 0.13, 0] });
};
F.trophyCase = (g, c) => {
  const m = M('wood', c.color || 'rust');
  part(g, roundedBox(1.3, 0.6, 0.42, 0.05), m, { p: [0, 0.3, 0] });
  part(g, roundedBox(1.3, 1.3, 0.06, 0.03), m, { p: [0, 1.25, -0.18] });
  for (const s of [-1, 1]) part(g, roundedBox(0.06, 1.3, 0.42, 0.03), m, { p: [s * 0.62, 1.25, 0] });
  for (const y of [1.2, 1.9]) part(g, roundedBox(1.24, 0.04, 0.4, 0.015), y > 1.5 ? m : M('glass', 'white'), { p: [0, y, 0] });
  const cups = new THREE.Group(); cups.name = 'cups'; cups.userData.keep = true; g.add(cups);
  for (let i = 0; i < 10; i++) {
    const cup = new THREE.Group(); cup.position.set(-0.48 + (i % 5) * 0.24, i < 5 ? 0.62 : 1.24, 0.02); cup.visible = false; cups.add(cup);
    part(cup, lathe([[0.07, 0], [0.07, 0.03], [0.02, 0.05], [0.02, 0.12], [0.08, 0.2], [0.09, 0.27], [0.001, 0.27]], 14, 'cup'), M('brass'));
    part(cup, sphere(0.03, 8, 6), M('enamel', ['coral', 'teal', 'mustard', 'plum'][i % 4]), { p: [0, 0.3, 0] });
  }
};
F.bunkBed = (g, c) => {
  const m = M('wood', 'honey');
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, roundedBox(0.1, 2.0, 0.1, 0.03), m, { p: [x * 0.5, 1.0, z * 1.05] });
  for (const y of [0.35, 1.3]) { part(g, roundedBox(1.0, 0.12, 2.1, 0.04), m, { p: [0, y, 0] }); part(g, roundedBox(0.92, 0.16, 2.0, 0.06), M('porcelain', 'cream'), { p: [0, y + 0.13, 0] }); part(g, roundedBox(0.94, 0.1, 1.3, 0.05), M('ceramic', c.color || 'sky'), { p: [0, y + 0.2, 0.33] }); part(g, roundedBox(0.6, 0.12, 0.34, 0.06), M('porcelain', 'white'), { p: [0, y + 0.24, -0.75] }); }
  for (let i = 0; i < 4; i++) part(g, roundedBox(0.36, 0.04, 0.05, 0.015), m, { p: [0.55, 0.5 + i * 0.26, 0.6] });
  part(g, roundedBox(0.05, 0.3, 2.0, 0.02), m, { p: [-0.5, 1.6, 0] });
};
F.putter = (g, c) => {
  part(g, cyl(0.014, 0.014, 0.95, 6), M('brass'), { p: [0, 0.42, 0] });
  part(g, cyl(0.022, 0.022, 0.24, 8), M('enamel', c.color || 'midnight'), { p: [0, 0.02, 0] });
  part(g, roundedBox(0.05, 0.05, 0.16, 0.015), M('darkMetal'), { p: [0, 0.9, 0.06] });
};
// ---------- seasonal collections ----------
const pot = (g, color, r = 0.28, h = 0.42) => part(g, lathe([[0.001, 0], [r * 0.8, 0], [r, h * 0.9], [r * 1.05, h], [0.001, h * 0.98]], 16, 'spot' + r), M('ceramic', color));
F.blossomTree = (g, c) => {
  pot(g, c.color || 'terracotta', 0.32, 0.45);
  part(g, cyl(0.05, 0.08, 1.2, 8), M('wood', 'clay'), { p: [0, 1.0, 0], r: [0, 0, 0.08] });
  for (let i = 0; i < 9; i++) { const a = i * 0.7, rr = 0.25 + (i % 3) * 0.12; part(g, sphere(0.28 - (i % 3) * 0.04, 12, 10), M('porcelain', i % 3 ? 'blush' : 'rose'), { p: [Math.cos(a) * rr, 1.55 + (i % 4) * 0.12, Math.sin(a) * rr], s: [1, 0.8, 1] }); }
  for (let i = 0; i < 5; i++) part(g, sphere(0.04, 6, 5), M('porcelain', 'white'), { p: [Math.cos(i * 1.3) * 0.35, 1.95 + (i % 2) * 0.05, Math.sin(i * 1.3) * 0.35] });
};
F.petalLamp = (g, c) => {
  part(g, cyl(0.18, 0.22, 0.05, 16), M('brass'), { p: [0, 0.025, 0] }); part(g, cyl(0.02, 0.02, 1.35, 6), M('brass'), { p: [0, 0.7, 0] });
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; part(g, sphere(0.16, 10, 8), M('porcelain', c.color || 'blush'), { p: [Math.sin(a) * 0.12, 1.45, Math.cos(a) * 0.12], s: [0.6, 1.2, 0.35], r: [Math.cos(a) * 0.5, a, -Math.sin(a) * 0.5] }); }
  part(g, sphere(0.08, 10, 8), glowM('butter', 'petal'), { p: [0, 1.42, 0], cast: false });
};
F.wickerChair = (g, c) => {
  const m = M('wood', c.color || 'honey');
  part(g, cyl(0.42, 0.3, 0.42, 16, true), m, { p: [0, 0.3, 0] });
  part(g, cyl(0.42, 0.42, 0.08, 16), m, { p: [0, 0.5, 0] });
  part(g, torus(0.42, 0.06, 6, 18, Math.PI * 1.2), m, { p: [0, 0.95, -0.05], r: [0.25, 0, Math.PI * -0.1 + Math.PI], s: [1, 1.3, 1] });
  part(g, cyl(0.36, 0.36, 0.1, 16), M('ceramic', 'cream'), { p: [0, 0.58, 0] });
  for (let i = 0; i < 4; i++) part(g, torus(0.37 - i * 0.02, 0.012, 4, 18), m, { p: [0, 0.15 + i * 0.09, 0], r: [Math.PI / 2, 0, 0] });
};
F.birdcage = (g, c) => {
  part(g, cyl(0.2, 0.25, 0.05, 14), M('enamel', c.color || 'cream'), { p: [0, 0.025, 0] }); part(g, cyl(0.025, 0.025, 1.2, 6), M('enamel', c.color || 'cream'), { p: [0, 0.6, 0] });
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; part(g, cyl(0.006, 0.006, 0.42, 4), M('brass'), { p: [Math.sin(a) * 0.18, 1.42, Math.cos(a) * 0.18] }); }
  part(g, cyl(0.2, 0.2, 0.03, 16), M('brass'), { p: [0, 1.2, 0] }); part(g, sphere(0.19, 14, 8), M('brass'), { p: [0, 1.63, 0], s: [1, 0.45, 1] });
  const bird = group(g, { p: [0, 1.34, 0] }); part(bird, sphere(0.06, 10, 8), M('porcelain', 'butter'), { s: [1, 0.9, 1.3] }); part(bird, sphere(0.04, 8, 6), M('porcelain', 'butter'), { p: [0, 0.05, 0.05] }); part(bird, sphere(0.012, 6, 4), M('enamel', 'coral'), { p: [0, 0.05, 0.09] }); bird.userData.swing = true;
};
F.deckChair = (g, c) => {
  // two crossed frames with a length of striped canvas slung between them: low at the seat, long up the back
  const m = M('wood', 'honey'), bar = (y, z, r = 0.02) => part(g, cyl(r, r, 0.6, 8), m, { p: [0, y, z], r: [0, 0, Math.PI / 2] });
  const rail = (s, y0, z0, y1, z1, x) => part(g, roundedBox(0.035, 0.05, Math.hypot(y1 - y0, z1 - z0) + 0.04, 0.012), m, { p: [s * x, (y0 + y1) / 2, (z0 + z1) / 2], r: [Math.atan2(y0 - y1, z1 - z0), 0, 0] });
  for (const s of [-1, 1]) { rail(s, 1.08, -0.56, 0.03, 0.34, 0.3); rail(s, 0.03, -0.46, 0.44, 0.44, 0.26); part(g, cyl(0.022, 0.022, 0.08, 8), M('brass'), { p: [s * 0.29, 0.27, 0.13], r: [0, 0, Math.PI / 2], cast: false }); }
  bar(1.07, -0.56); bar(0.44, 0.43); bar(0.05, -0.44); bar(0.05, 0.32);
  const sag = [[0.45, 0.43], [0.37, 0.28], [0.325, 0.10], [0.33, -0.08], [0.42, -0.24], [0.60, -0.36], [0.83, -0.46], [1.07, -0.55]];
  for (let k = 0; k < 5; k++) for (let i = 0; i < sag.length - 1; i++) { const [y0, z0] = sag[i], [y1, z1] = sag[i + 1]; part(g, roundedBox(0.101, 0.014, Math.hypot(y1 - y0, z1 - z0) + 0.012, 0.005), M('ceramic', k % 2 ? 'white' : (c.color || 'coral')), { p: [(k - 2) * 0.1, (y0 + y1) / 2, (z0 + z1) / 2], r: [Math.atan2(y0 - y1, z1 - z0), 0, 0], cast: k === 2 }); }
  part(g, capsule(0.055, 0.34, 4, 10), M('ceramic', c.color || 'coral'), { p: [0, 0.98, -0.47], r: [0, 0, Math.PI / 2] }); // head roll
};
F.palmPot = (g, c) => {
  pot(g, c.color || 'terracotta', 0.3, 0.45);
  for (let i = 0; i < 4; i++) part(g, cyl(0.06 - i * 0.008, 0.07 - i * 0.008, 0.38, 8), M('wood', 'honey'), { p: [0.03 * i, 0.64 + i * 0.36, 0], r: [0, 0, -0.06] });
  for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; part(g, sphere(0.36, 10, 6), M('vegetation', 'fern'), { p: [Math.sin(a) * 0.32 + 0.12, 1.95, Math.cos(a) * 0.32], s: [0.35, 0.06, 1.1], r: [0.5, a, 0] }); }
};
F.shellLamp = (g, c) => {
  part(g, cyl(0.08, 0.1, 0.03, 14), M('brass')); part(g, cyl(0.012, 0.012, 0.2, 6), M('brass'), { p: [0, 0.11, 0] });
  part(g, sphere(0.13, 14, 10), M('porcelain', c.color || 'cream'), { p: [0, 0.27, 0], s: [1, 0.85, 0.6] });
  for (let i = 0; i < 5; i++) part(g, roundedBox(0.012, 0.2, 0.02, 0.005), M('ceramic', 'blush'), { p: [-0.08 + i * 0.04, 0.27, 0.075], r: [0, 0, (i - 2) * 0.3] });
  part(g, sphere(0.05, 8, 6), glowM('butter', 'shell'), { p: [0, 0.24, 0.02], cast: false });
};
F.surfboard = (g, c) => {
  part(g, capsule(0.24, 1.2, 8, 14), M('enamel', c.color || 'coral'), { s: [1, 1, 0.12] });
  part(g, roundedBox(0.06, 1.4, 0.03, 0.01), M('porcelain', 'white'), { p: [0, 0, 0.02] });
  part(g, cyl(0.05, 0.05, 0.03, 10), M('brass'), { p: [0, 0.65, 0.03], r: [Math.PI / 2, 0, 0] });
};
F.cosyRocker = (g, c) => {
  const m = M('wood', c.color || 'rust');
  for (const s of [-1, 1]) { part(g, torus(0.6, 0.03, 6, 20, 1.0), m, { p: [s * 0.3, 0.62, 0.05], r: [0, Math.PI / 2, Math.PI / 2 + 1.07] }); part(g, roundedBox(0.04, 0.5, 0.04, 0.01), m, { p: [s * 0.3, 0.35, 0.25] }); part(g, roundedBox(0.04, 1.0, 0.04, 0.01), m, { p: [s * 0.3, 0.6, -0.25], r: [-0.15, 0, 0] }); }
  part(g, roundedBox(0.66, 0.06, 0.55, 0.03), m, { p: [0, 0.45, 0] });
  for (let i = 0; i < 4; i++) part(g, roundedBox(0.06, 0.55, 0.03, 0.01), m, { p: [-0.21 + i * 0.14, 0.85, -0.3], r: [-0.15, 0, 0] });
  part(g, roundedBox(0.56, 0.1, 0.48, 0.05), M('ceramic', 'mustard'), { p: [0, 0.52, 0] });
  part(g, roundedBox(0.5, 0.45, 0.06, 0.06), M('ceramic', 'cream'), { p: [0, 0.82, -0.26], r: [-0.15, 0, 0] });
};
F.pumpkinStack = (g, c) => {
  const pk = (x, y, z, r, col) => { const p0 = group(g, { p: [x, y, z] }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; part(p0, sphere(r * 0.6, 10, 8), M('ceramic', col), { p: [Math.sin(a) * r * 0.42, 0, Math.cos(a) * r * 0.42], s: [0.8, 0.85, 0.8] }); } part(p0, cyl(0.025, 0.03, r * 0.5, 6), M('vegetation', 'moss'), { p: [0, r * 0.55, 0] }); };
  pk(-0.15, 0.2, 0.05, 0.32, c.color || 'terracotta'); pk(0.22, 0.15, -0.1, 0.24, 'mustard'); pk(0.02, 0.55, -0.02, 0.2, 'cream');
};
F.leafRug = (g, c) => {
  part(g, cyl(1.0, 1.0, 0.03, 30), M('ceramic', c.color || 'rust'), { p: [0, 0.015, 0], s: [1.2, 1, 0.8] });
  for (let i = 0; i < 9; i++) { const a = i * 0.7; part(g, sphere(0.16, 8, 6), M('ceramic', ['mustard', 'terracotta', 'cream'][i % 3]), { p: [Math.cos(a) * (0.3 + (i % 3) * 0.2), 0.035, Math.sin(a) * (0.25 + (i % 2) * 0.2)], s: [1, 0.08, 0.5], r: [0, a, 0], cast: false }); }
};
F.lanternString = (g, c) => {
  part(g, roundedBox(1.6, 0.012, 0.012, 0.004), M('brass'), { p: [0, 0.18, 0.03] });
  for (let i = 0; i < 5; i++) { const x = -0.64 + i * 0.32, y = 0.08 - Math.sin((i / 4) * Math.PI) * 0.12; part(g, sphere(0.09, 10, 8), glowM(['mustard', 'coral', 'butter'][i % 3], 'lstr' + (i % 3)), { p: [x, y, 0.08], s: [1, 1.2, 1], cast: false }); part(g, cyl(0.03, 0.03, 0.03, 8), M('brass'), { p: [x, y + 0.12, 0.08] }); }
};
F.starTree = (g, c) => {
  part(g, cyl(0.25, 0.3, 0.3, 14), M('ceramic', 'rust'), { p: [0, 0.15, 0] });
  for (let i = 0; i < 4; i++) part(g, cone(0.6 - i * 0.12, 0.6, 14), M('vegetation', c.color || 'pine'), { p: [0, 0.65 + i * 0.38, 0] });
  for (let i = 0; i < 14; i++) { const h = 0.5 + (i / 14) * 1.4, r2 = (0.55 - (h - 0.5) * 0.3) * 0.95, a = i * 2.4; part(g, sphere(0.04, 6, 5), glowM(['butter', 'coral', 'sky'][i % 3], 'tl' + (i % 3)), { p: [Math.sin(a) * r2, h, Math.cos(a) * r2], cast: false }); }
  part(g, sphere(0.1, 10, 8), glowM('butter', 'ttop'), { p: [0, 2.12, 0], s: [1, 1, 0.4], cast: false });
};
F.woodStove = (g, c) => {
  const m = M('darkMetal', c.color === 'rust' ? '#6A3A2A' : '#2A2E38');
  part(g, cyl(0.36, 0.38, 0.7, 16), m, { p: [0, 0.45, 0] }); part(g, cyl(0.38, 0.38, 0.05, 16), M('brass'), { p: [0, 0.82, 0] });
  part(g, cyl(0.08, 0.08, 0.8, 10), m, { p: [0, 1.25, -0.1] });
  part(g, roundedBox(0.3, 0.24, 0.03, 0.08), glowM('ember', 'stovefire'), { p: [0, 0.45, 0.36], cast: false });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, cyl(0.03, 0.02, 0.12, 6), m, { p: [x * 0.24, 0.06, z * 0.24] });
  part(g, lathe([[0.001, 0], [0.1, 0], [0.12, 0.12], [0.001, 0.12]], 12, 'kettle2'), M('enamel', 'teal'), { p: [0.12, 0.85, 0.05] });
};
F.knitRug = (g, c) => {
  part(g, cyl(1.0, 1.0, 0.03, 30), M('ceramic', c.color || 'cream'), { p: [0, 0.015, 0], s: [1.2, 1, 0.85] });
  for (let i = 1; i < 4; i++) part(g, torus(i * 0.26, 0.03, 4, 30), M('ceramic', i % 2 ? 'sky' : 'rose'), { p: [0, 0.03, 0], r: [Math.PI / 2, 0, 0], s: [1.2, 0.85, 1], cast: false });
};
F.snowGlobe = (g, c) => {
  part(g, cyl(0.1, 0.12, 0.08, 14), M('wood', c.color || 'rust'), { p: [0, 0.04, 0] });
  part(g, sphere(0.12, 16, 12), M('glass', 'sky'), { p: [0, 0.18, 0] });
  part(g, cone(0.05, 0.1, 8), M('vegetation', 'pine'), { p: [0, 0.16, 0] }); part(g, sphere(0.08, 10, 8), M('porcelain', 'white'), { p: [0, 0.1, 0], s: [1, 0.3, 1] });
};
F.starLamp = (g, c) => {
  part(g, cyl(0.18, 0.22, 0.05, 16), M('brass'), { p: [0, 0.025, 0] }); part(g, cyl(0.02, 0.02, 1.15, 6), M('enamel', c.color || 'midnight'), { p: [0, 0.6, 0] });
  const st = group(g, { p: [0, 1.32, 0] }); st.userData.spinY = true;
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; part(st, cone(0.07, 0.18, 4), glowM('butter', 'starlamp'), { p: [Math.sin(a) * 0.1, Math.cos(a) * 0.1, 0], r: [0, 0, -a], cast: false }); }
  part(st, sphere(0.08, 10, 8), glowM('butter', 'starlamp'), { cast: false });
};
F.moonChair = (g, c) => {
  part(g, torus(0.42, 0.16, 10, 24, Math.PI * 1.3), M('ceramic', c.color || 'midnight'), { p: [0, 0.62, -0.05], r: [0.2, 0, Math.PI * 1.15 + Math.PI], s: [1, 1, 0.9] });
  part(g, cyl(0.38, 0.36, 0.16, 18), M('ceramic', c.color || 'midnight'), { p: [0, 0.42, 0.05] });
  for (let i = 0; i < 4; i++) part(g, sphere(0.04, 6, 5), glowM('butter', 'moonst'), { p: [-0.3 + i * 0.2, 0.9 - Math.abs(i - 1.5) * 0.08, -0.3], cast: false });
  part(g, cyl(0.04, 0.06, 0.34, 8), M('brass'), { p: [0, 0.17, 0.05] }); part(g, cyl(0.25, 0.28, 0.04, 16), M('brass'), { p: [0, 0.02, 0.05] });
};
F.constellationRug = (g, c) => {
  part(g, cyl(1.1, 1.1, 0.03, 32), M('ceramic', c.color || 'midnight'), { p: [0, 0.015, 0] });
  part(g, torus(1.05, 0.03, 4, 32), M('brass'), { p: [0, 0.03, 0], r: [Math.PI / 2, 0, 0], cast: false });
  const pts = [[-0.5, -0.2], [-0.2, 0.1], [0.15, 0.0], [0.45, 0.3], [0.2, -0.45], [-0.1, 0.55]];
  for (const [x, z] of pts) part(g, sphere(0.05, 8, 6), glowM('butter', 'crug'), { p: [x, 0.035, z], s: [1, 0.3, 1], cast: false });
  for (let i = 0; i < pts.length - 1; i++) { const [x1, z1] = pts[i], [x2, z2] = pts[i + 1], L = Math.hypot(x2 - x1, z2 - z1); part(g, roundedBox(L, 0.01, 0.015, 0.004), M('porcelain', 'butter'), { p: [(x1 + x2) / 2, 0.033, (z1 + z2) / 2], r: [0, -Math.atan2(z2 - z1, x2 - x1), 0], cast: false }); }
};
// ---------- capsule figurines ----------
for (const f of FIGURINES) F['fig_' + f.id] = (g0) => {
  const g = group(g0, { s: 1.4 });
  const gold = f.r === 'golden', mat = (i) => (gold ? M('brass') : M(i === 1 && f.shape === 'person' ? 'porcelain' : 'ceramic', f.c[i])), glow = (col) => glowM(col, 'fig' + f.id);
  part(g, cyl(0.07, 0.08, 0.025, 14), M(gold ? 'brass' : 'enamel', gold ? 'brass' : 'midnight'), { p: [0, 0.012, 0] });
  if (f.r === 'rare') part(g, torus(0.075, 0.008, 4, 16), M('brass'), { p: [0, 0.026, 0], r: [Math.PI / 2, 0, 0] });
  const S = f.shape;
  if (S === 'person') {
    part(g, cone(0.055, 0.13, 10), mat(0), { p: [0, 0.09, 0] }); part(g, sphere(0.035, 10, 8), mat(1), { p: [0, 0.18, 0] });
    if (f.hat === 'top') part(g, cyl(0.024, 0.024, 0.045, 10), mat(2), { p: [0, 0.225, 0] }); else if (f.hat === 'chef') part(g, sphere(0.032, 8, 6), M('porcelain', gold ? 'brass' : 'white'), { p: [0, 0.225, 0], s: [1, 1.2, 1] });
    else if (f.hat === 'sun') part(g, cyl(0.055, 0.055, 0.008, 14), mat(2), { p: [0, 0.205, 0] }); else part(g, sphere(0.034, 8, 6), mat(2), { p: [0, 0.2, -0.005], s: [1, 0.55, 1] });
  } else if (S === 'turtle') { part(g, sphere(0.07, 12, 8), mat(0), { p: [0, 0.06, 0], s: [1, 0.7, 1.2] }); part(g, sphere(0.03, 8, 6), mat(1), { p: [0, 0.06, 0.09] }); for (let i = 0; i < 3; i++) part(g, sphere(0.015, 6, 5), f.c[2].startsWith('#') ? glow(f.c[2]) : mat(2), { p: [(i - 1) * 0.03, 0.105, (i % 2) * 0.02] }); }
  else if (S === 'rabbit') { part(g, sphere(0.055, 10, 8), mat(0), { p: [0, 0.06, 0], s: [1, 0.95, 1.15] }); part(g, sphere(0.035, 8, 6), mat(0), { p: [0, 0.12, 0.04] }); for (const s of [-1, 1]) part(g, sphere(0.015, 6, 5), mat(2), { p: [s * 0.015, 0.17, 0.03], s: [0.8, 2.4, 0.6] }); }
  else if (S === 'cup') { part(g, lathe([[0.001, 0], [0.035, 0], [0.05, 0.07], [0.052, 0.075], [0.001, 0.07]], 14, 'figcup'), mat(0), { p: [0, 0.035, 0] }); part(g, cyl(0.07, 0.06, 0.012, 14), mat(1), { p: [0, 0.032, 0] }); part(g, torus(0.02, 0.006, 4, 10), mat(2), { p: [0.055, 0.07, 0], r: [0, 0, Math.PI / 2] }); }
  else if (S === 'tower') { for (let i = 0; i < 4; i++) part(g, cyl(0.035 - i * 0.004, 0.04 - i * 0.004, 0.05, 12), mat(i % 2), { p: [0, 0.05 + i * 0.05, 0] }); part(g, sphere(0.022, 8, 6), glow('butter'), { p: [0, 0.25, 0] }); part(g, cone(0.03, 0.04, 10), mat(1), { p: [0, 0.29, 0] }); }
  else if (S === 'spire') { part(g, cone(0.035, 0.26, 6), mat(0), { p: [0, 0.155, 0] }); part(g, cone(0.02, 0.14, 6), glow(f.c[2]), { p: [0.035, 0.095, 0], r: [0, 0, -0.2] }); }
  else if (S === 'deer') { part(g, sphere(0.045, 10, 8), mat(0), { p: [0, 0.11, 0], s: [0.8, 0.8, 1.4] }); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, cyl(0.007, 0.007, 0.07, 5), mat(0), { p: [x * 0.02, 0.055, z * 0.035] }); part(g, sphere(0.025, 8, 6), mat(0), { p: [0, 0.16, 0.06] }); for (const s of [-1, 1]) part(g, cone(0.008, 0.09, 5), glow(f.c[2]), { p: [s * 0.015, 0.21, 0.05], r: [-0.3, 0, s * 0.3] }); }
  else if (S === 'bird') { part(g, sphere(0.04, 10, 8), mat(0), { p: [0, 0.11, 0], s: [0.9, 0.8, 1.3] }); for (const s of [-1, 1]) part(g, sphere(0.06, 8, 6), mat(1), { p: [s * 0.06, 0.13, 0], s: [1.2, 0.12, 0.6], r: [0, 0, s * -0.3] }); part(g, cone(0.008, 0.02, 5), mat(2), { p: [0, 0.115, 0.055], r: [Math.PI / 2, 0, 0] }); part(g, cyl(0.006, 0.006, 0.08, 4), M('brass'), { p: [0, 0.06, 0] }); }
  else if (S === 'balloon') { part(g, sphere(0.06, 12, 10), mat(0), { p: [0, 0.18, 0], s: [1, 1.12, 1] }); for (let i = 0; i < 4; i++) part(g, sphere(0.0605, 6, 10), mat(1), { p: [0, 0.18, 0], s: [0.25, 1.121, 1], r: [0, i * Math.PI / 4, 0] }); part(g, roundedBox(0.035, 0.03, 0.035, 0.008), M('wood', 'honey'), { p: [0, 0.06, 0] }); for (const s of [-1, 1]) part(g, cyl(0.002, 0.002, 0.07, 3), M('brass'), { p: [s * 0.012, 0.1, 0] }); }
  else { part(g, sphere(0.05, 14, 10), glow(f.c[2]), { p: [0, 0.1, 0] }); for (let i = 0; i < 2; i++) part(g, torus(0.065 + i * 0.012, 0.006, 4, 18), mat(0), { p: [0, 0.1, 0], r: [i * 1.2, i * 0.6, 0] }); }
};
// ---------- hand-crafted pieces (made at a workbench from gathered materials) ----------
F.logBench = (g, c) => {
  const m = M('wood', c.color || 'clay');
  part(g, cyl(0.2, 0.2, 1.6, 12), m, { p: [0, 0.42, 0], r: [0, 0, Math.PI / 2], s: [1, 1, 0.55] });
  for (const s of [-1, 1]) { part(g, cyl(0.14, 0.16, 0.32, 10), M('wood', 'rust'), { p: [s * 0.6, 0.16, 0] }); part(g, cyl(0.2, 0.2, 0.02, 12), M('wood', 'sand'), { p: [s * 0.8, 0.42, 0], r: [0, 0, Math.PI / 2], s: [1, 1, 0.55] }); }
  for (let i = 0; i < 3; i++) part(g, torus(0.08 + i * 0.04, 0.006, 4, 14), M('wood', 'rust'), { p: [0.801, 0.42, 0], r: [0, Math.PI / 2, 0], s: [1, 0.55, 1], cast: false });
};
F.stumpStool = (g, c) => {
  part(g, cyl(0.24, 0.27, 0.44, 12), M('wood', c.color || 'clay'), { p: [0, 0.22, 0] });
  part(g, cyl(0.235, 0.235, 0.02, 14), M('wood', 'sand'), { p: [0, 0.445, 0] });
  for (let i = 1; i < 4; i++) part(g, torus(i * 0.06, 0.005, 4, 16), M('wood', 'rust'), { p: [0, 0.456, 0], r: [Math.PI / 2, 0, 0], cast: false });
  part(g, sphere(0.05, 8, 6), M('vegetation', 'moss'), { p: [0.2, 0.1, 0.12], s: [1, 0.5, 1] });
};
F.stoneLantern = (g, c) => {
  const m = M('stone', c.color || 'stone');
  part(g, roundedBox(0.4, 0.12, 0.4, 0.04), m, { p: [0, 0.06, 0] }); part(g, cyl(0.08, 0.1, 0.5, 8), m, { p: [0, 0.37, 0] });
  part(g, roundedBox(0.36, 0.08, 0.36, 0.03), m, { p: [0, 0.66, 0] }); part(g, roundedBox(0.28, 0.26, 0.28, 0.04), m, { p: [0, 0.83, 0] });
  part(g, roundedBox(0.16, 0.14, 0.3, 0.03), glowM('ember', 'slant'), { p: [0, 0.84, 0], cast: false });
  part(g, cone(0.32, 0.2, 4), m, { p: [0, 1.05, 0], r: [0, Math.PI / 4, 0] }); part(g, sphere(0.05, 8, 6), m, { p: [0, 1.17, 0] });
};
F.clayPlanter = (g, c) => {
  part(g, lathe([[0.001, 0], [0.26, 0], [0.32, 0.1], [0.3, 0.38], [0.34, 0.42], [0.001, 0.4]], 18, 'claypl'), M('ceramic', c.color || 'terracotta'));
  for (let i = 0; i < 3; i++) part(g, torus(0.31, 0.012, 4, 20), M('ceramic', 'cream'), { p: [0, 0.14 + i * 0.08, 0], r: [Math.PI / 2, 0, 0], cast: false });
  for (let i = 0; i < 9; i++) { const a = i * 2.4; part(g, cone(0.05, 0.36, 5), M('vegetation', i % 2 ? 'fern' : 'sage'), { p: [Math.cos(a) * 0.12, 0.58, Math.sin(a) * 0.12], r: [Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4] }); }
};
F.reedBasket = (g, c) => {
  const m = M('wood', c.color || 'sand');
  part(g, cyl(0.3, 0.24, 0.4, 16, true), m, { p: [0, 0.2, 0] }); part(g, cyl(0.24, 0.24, 0.02, 16), m, { p: [0, 0.01, 0] });
  for (let i = 0; i < 5; i++) part(g, torus(0.25 + i * 0.012, 0.012, 4, 18), M('wood', i % 2 ? 'honey' : 'clay'), { p: [0, 0.05 + i * 0.08, 0], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 5; i++) part(g, sphere(0.07, 8, 6), M('ceramic', ['blush', 'butter', 'cream', 'sage', 'sky'][i]), { p: [Math.cos(i * 1.3) * 0.13, 0.38, Math.sin(i * 1.3) * 0.13], s: [1, 0.6, 1] });
};
F.crateShelf = (g, c) => {
  const m = M('wood', c.color || 'honey');
  for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) { const x = -0.33 + j * 0.66, y = 0.27 + k * 0.54; part(g, roundedBox(0.62, 0.5, 0.42, 0.03), m, { p: [x, y, 0] }); part(g, roundedBox(0.54, 0.42, 0.4, 0.02), M('wood', 'rust'), { p: [x, y, 0.02] }); if ((j + k) % 2) part(g, roundedBox(0.4, 0.22, 0.3, 0.04), M('ceramic', ['teal', 'coral'][k]), { p: [x, y - 0.08, 0.05] }); else for (let b = 0; b < 3; b++) part(g, roundedBox(0.08, 0.3, 0.24, 0.02), M('enamel', ['plum', 'mustard', 'teal'][b]), { p: [x - 0.12 + b * 0.1, y - 0.04, 0.04] }); }
};
F.pebbleRug = (g, c) => {
  part(g, cyl(0.95, 0.95, 0.025, 28), M('stone', c.color || 'sand'), { p: [0, 0.012, 0], s: [1.15, 1, 0.85] });
  for (let i = 0; i < 34; i++) { const a = i * 2.39996, r = Math.sqrt(i / 34) * 0.85; part(g, sphere(0.07, 8, 6), M('stone', ['stone', 'slate', 'bone', 'sand'][i % 4]), { p: [Math.cos(a) * r * 1.15, 0.03, Math.sin(a) * r * 0.85], s: [1, 0.3, 0.8], r: [0, a, 0], cast: false }); }
};
F.clayVase = (g, c) => {
  part(g, lathe([[0.001, 0], [0.07, 0], [0.11, 0.08], [0.08, 0.2], [0.05, 0.25], [0.07, 0.3], [0.001, 0.28]], 16, 'cvase'), M('ceramic', c.color || 'terracotta'));
  part(g, torus(0.1, 0.008, 4, 16), M('ceramic', 'cream'), { p: [0, 0.1, 0], r: [Math.PI / 2, 0, 0], cast: false });
  for (let i = 0; i < 5; i++) { const a = i * 1.25; part(g, cyl(0.004, 0.004, 0.22, 4), M('vegetation', 'fern'), { p: [Math.cos(a) * 0.02, 0.38, Math.sin(a) * 0.02], r: [Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3] }); part(g, sphere(0.03, 6, 5), M('ceramic', ['butter', 'blush', 'lilac', 'white', 'coral'][i]), { p: [Math.cos(a) * 0.08, 0.49, Math.sin(a) * 0.08] }); }
};
F.reedScreen = (g, c) => {
  const m = M('wood', c.color || 'honey');
  for (let i = 0; i < 3; i++) { const x = -0.66 + i * 0.66; part(g, roundedBox(0.62, 1.8, 0.04, 0.02), M('wood', 'sand'), { p: [x, 1.0, 0], r: [0, (i - 1) * 0.2, 0] }); for (let k = 0; k < 9; k++) part(g, cyl(0.012, 0.012, 1.7, 4), m, { p: [x - 0.26 + k * 0.065, 1.0, 0.025] }); }
  for (const x of [-0.99, -0.33, 0.33, 0.99]) part(g, cyl(0.025, 0.025, 1.95, 6), M('wood', 'rust'), { p: [x, 0.98, 0] });
};
F.driftwoodArt = (g, c) => {
  part(g, cyl(0.03, 0.04, 1.1, 6), M('wood', c.color || 'sand'), { p: [0, 0.15, 0], r: [0, 0, Math.PI / 2 + 0.1] });
  for (let i = 0; i < 4; i++) { const x = -0.4 + i * 0.27; part(g, cyl(0.004, 0.004, 0.2 + (i % 2) * 0.1, 3), M('brass'), { p: [x, 0.03 - (i % 2) * 0.05, 0] }); part(g, cone(0.05, 0.1, 8), M('porcelain', ['cream', 'blush', 'white', 'sand'][i]), { p: [x, -0.1 - (i % 2) * 0.1, 0], r: [Math.PI, 0, 0] }); }
};
F.craftTable = (g, c) => {
  const m = M('wood', c.color || 'clay');
  part(g, roundedBox(1.5, 0.1, 0.75, 0.04), M('wood', 'honey'), { p: [0, 0.9, 0] });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, roundedBox(0.08, 0.88, 0.08, 0.02), m, { p: [x * 0.66, 0.44, z * 0.3] });
  part(g, roundedBox(1.4, 0.04, 0.6, 0.02), m, { p: [0, 0.3, 0] });
  part(g, roundedBox(1.5, 0.5, 0.05, 0.02), M('wood', 'rust'), { p: [0, 1.2, -0.35] });
  for (let i = 0; i < 4; i++) part(g, cyl(0.012, 0.012, 0.22, 5), M('brass'), { p: [-0.5 + i * 0.3, 1.25, -0.31], r: [0, 0, 0.2 * (i - 1.5)] });
  part(g, cyl(0.03, 0.03, 0.18, 6), M('wood', 'clay'), { p: [0.4, 0.97, 0.1], r: [0, 0, Math.PI / 2] }); part(g, roundedBox(0.1, 0.06, 0.06, 0.02), M('darkMetal'), { p: [0.5, 0.97, 0.1] });
  part(g, roundedBox(0.3, 0.06, 0.2, 0.02), M('wood', 'sand'), { p: [-0.3, 0.98, 0.05] });
};
F.deskTank = (g, c) => {
  part(g, roundedBox(0.44, 0.05, 0.26, 0.02), M('brass'), { p: [0, 0.025, 0] });
  part(g, roundedBox(0.4, 0.28, 0.22, 0.02), new THREE.MeshStandardMaterial({ color: '#8FD3D8', transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false }), { p: [0, 0.19, 0], cast: false });
  part(g, roundedBox(0.38, 0.04, 0.2, 0.01), M('porcelain', 'sand'), { p: [0, 0.07, 0], cast: false });
  for (let i = 0; i < 3; i++) part(g, cyl(0.006, 0.01, 0.12 + i * 0.03, 4), M('vegetation', 'fern'), { p: [-0.12 + i * 0.05, 0.13, -0.05], cast: false });
  for (const [x, y, col] of [[0.06, 0.2, 'coral'], [-0.04, 0.25, 'butter']]) { const f = part(g, sphere(0.03, 8, 6), M('ceramic', col), { p: [x, y, 0.02] }); f.scale.set(1.6, 0.9, 0.5); }
  part(g, roundedBox(0.44, 0.03, 0.26, 0.01), M('enamel', c.color === 'brass' ? 'teal' : c.color || 'teal'), { p: [0, 0.345, 0] });
};
F.specimenDome = (g, c) => {
  part(g, cyl(0.15, 0.16, 0.05, 18), M('wood', c.color === 'brass' ? 'honey' : c.color || 'honey'), { p: [0, 0.025, 0] });
  part(g, torus(0.13, 0.01, 6, 20), M('brass'), { p: [0, 0.05, 0], r: [Math.PI / 2, 0, 0] });
  const d = part(g, sphere(0.13, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#EAF6F4', transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), { p: [0, 0.18, 0], cast: false }); d.scale.set(1, 1.4, 1);
  part(g, cyl(0.13, 0.13, 0.13, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#EAF6F4', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), { p: [0, 0.115, 0], cast: false });
  part(g, cyl(0.004, 0.004, 0.16, 4), M('vegetation', 'fern'), { p: [0, 0.13, 0] });
  for (let i = 0; i < 5; i++) { const a = i * 1.26; part(g, sphere(0.022, 8, 6), M('ceramic', 'blush'), { p: [Math.cos(a) * 0.025, 0.21, Math.sin(a) * 0.025] }); }
  part(g, sphere(0.018, 6, 5), M('ceramic', 'butter'), { p: [0, 0.215, 0] });
};
F.harvestBasket = (g, c) => {
  const m = M('wood', c.color || 'honey');
  const b = part(g, cyl(0.4, 0.3, 0.3, 16, 1, true), m, { p: [0, 0.15, 0] }); b.material = m;
  part(g, cyl(0.3, 0.3, 0.02, 16), m, { p: [0, 0.01, 0] });
  for (let i = 0; i < 3; i++) part(g, torus(0.31 + i * 0.045, 0.012, 4, 20), M('wood', 'rust'), { p: [0, 0.05 + i * 0.1, 0], r: [Math.PI / 2, 0, 0] });
  part(g, torus(0.38, 0.02, 6, 20, Math.PI), m, { p: [0, 0.3, 0] });
  part(g, sphere(0.17, 14, 10), M('ceramic', 'mustard'), { p: [0.1, 0.32, 0.05] }).scale.set(1.15, 0.8, 1);
  part(g, sphere(0.13, 14, 10), M('ceramic', 'sage'), { p: [-0.14, 0.3, -0.04] });
  for (let i = 0; i < 5; i++) part(g, sphere(0.04, 8, 6), M('ceramic', 'coral'), { p: [-0.05 + i * 0.04, 0.4, 0.14 - (i % 2) * 0.05] });
  part(g, sphere(0.06, 10, 8), M('ceramic', 'cream'), { p: [0.2, 0.35, -0.14] }).scale.set(0.8, 1.05, 0.8);
};
// ---------- shop and parlour detail (round 45): the small things that make a room look used ----------
const HP = Math.PI / 2;
// small set dressing is seen from across a room: one or two corner steps is all a phone can show
const rb = (w, h, d, r) => roundedBox(w, h, d, r, r < 0.05 ? 1 : 2);
F.cakeStand = (g, c) => { // counter-top: a cake under a glass dome
  part(g, lathe([[0.001, 0], [0.1, 0], [0.03, 0.03], [0.025, 0.12], [0.19, 0.14], [0.19, 0.155], [0.001, 0.155]], 14, 'cakestand'), M('porcelain', 'cream'));
  part(g, cyl(0.13, 0.13, 0.1, 14), M('ceramic', c.color || 'blush'), { p: [0, 0.205, 0] }); part(g, cyl(0.135, 0.135, 0.025, 14), M('porcelain', 'cream'), { p: [0, 0.262, 0] });
  for (let i = 0; i < 5; i++) part(g, sphere(0.022, 6, 5), M('ceramic', 'coral'), { p: [Math.cos(i * 1.257) * 0.09, 0.285, Math.sin(i * 1.257) * 0.09] });
  part(g, dome(0.18, 0, Math.PI * 2, 0, HP, 14, 8), M('glass', 'white'), { p: [0, 0.155, 0], s: [1, 1.15, 1], cast: false }); part(g, sphere(0.022, 6, 5), M('brass'), { p: [0, 0.37, 0] });
};
F.mugRow = (g, c) => { // counter-top: a row of mugs and a stack of saucers
  const cols = c.colors || ['teal', 'mustard', 'coral', 'cream'];
  cols.forEach((k, i) => { const x = -0.27 + i * 0.14; part(g, cyl(0.045, 0.04, 0.09, 10), M('ceramic', k), { p: [x, 0.045, 0] }); part(g, torus(0.028, 0.009, 4, 8), M('ceramic', k), { p: [x, 0.048, 0.05], r: [0, HP, 0] }); });
  for (let i = 0; i < 4; i++) part(g, cyl(0.07, 0.05, 0.014, 12), M('porcelain', 'cream'), { p: [0.32, 0.008 + i * 0.016, 0] });
};
F.jarRow = (g, c) => { // shelf or counter: preserve jars with brass lids
  const cols = c.colors || ['coral', 'honey', 'sage', 'plum', 'butter'];
  cols.forEach((k, i) => { const x = (i - (cols.length - 1) / 2) * 0.17, h = 0.16 + (i % 2) * 0.05; part(g, cyl(0.062, 0.062, h, 10), M('ceramic', k), { p: [x, h / 2, 0] }); part(g, cyl(0.05, 0.05, 0.025, 10), M('brass'), { p: [x, h + 0.012, 0] }); part(g, rb(0.07, 0.05, 0.01, 0.008), M('porcelain', 'cream'), { p: [x, h * 0.5, 0.06] }); });
};
F.cashTill = (g, c) => { // counter-top till with a ticket flag
  part(g, rb(0.42, 0.16, 0.36, 0.04), M('enamel', c.color || 'midnight'), { p: [0, 0.08, 0] }); part(g, rb(0.4, 0.2, 0.2, 0.04), M('enamel', c.color || 'midnight'), { p: [0, 0.24, -0.08] });
  part(g, rb(0.36, 0.03, 0.18, 0.012), M('brass'), { p: [0, 0.17, 0.07], r: [0.35, 0, 0] });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) part(g, cyl(0.022, 0.022, 0.02, 8), M('porcelain', 'cream'), { p: [-0.12 + i * 0.08, 0.2 - r * 0.022, 0.04 + r * 0.07], r: [0.35, 0, 0] });
  part(g, rb(0.2, 0.09, 0.02, 0.012), M('porcelain', 'cream'), { p: [0, 0.39, -0.08] }); part(g, cyl(0.014, 0.014, 0.1, 6), M('brass'), { p: [0.24, 0.2, -0.05], r: [0, 0, 0.5] }); part(g, sphere(0.025, 8, 6), M('enamel', 'terracotta'), { p: [0.265, 0.245, -0.05] });
  part(g, rb(0.36, 0.035, 0.03, 0.01), M('brass'), { p: [0, 0.03, 0.185] });
};
F.shopScale = (g, c) => { // counter-top balance with a full pan and a row of weights
  part(g, rb(0.4, 0.05, 0.2, 0.02), M('wood', 'clay'), { p: [0, 0.025, 0] }); part(g, cyl(0.02, 0.03, 0.3, 8), M('brass'), { p: [0, 0.2, 0] });
  part(g, rb(0.46, 0.022, 0.03, 0.01), M('brass'), { p: [0, 0.34, 0], r: [0, 0, 0.12] });
  for (const s of [-1, 1]) { const y = 0.2 + s * 0.026; part(g, cyl(0.006, 0.006, 0.14, 4), M('brass'), { p: [s * 0.21, y + 0.085, 0] }); part(g, cyl(0.1, 0.07, 0.03, 12), M('brass'), { p: [s * 0.21, y, 0] }); }
  for (let i = 0; i < 4; i++) part(g, sphere(0.035, 7, 5), M('ceramic', i % 2 ? 'coral' : 'mustard'), { p: [-0.21 + Math.cos(i * 1.6) * 0.04, 0.21, Math.sin(i * 1.6) * 0.04] });
  for (let i = 0; i < 3; i++) part(g, cyl(0.022 - i * 0.004, 0.026 - i * 0.004, 0.04 - i * 0.008, 8), M('darkMetal'), { p: [0.06 + i * 0.055, 0.07 - i * 0.004, 0.06] });
};
F.flourSacks = (g, c) => { // floor: three sacks slumped together
  const m = M('porcelain', c.color || 'bone');
  for (const [x, z, y, rz, sc] of [[-0.24, 0, 0.3, 0.06, 1], [0.26, 0.05, 0.28, -0.1, 0.94], [0.02, -0.04, 0.72, 1.5, 0.86]]) {
    const sk = group(g, { p: [x, y, z], r: [0, 0, rz], s: sc });
    part(sk, sphere(0.27, 10, 8), m, { s: [1, 1.15, 0.8] }); part(sk, cyl(0.07, 0.1, 0.1, 8), m, { p: [0, 0.31, 0] }); part(sk, torus(0.075, 0.014, 4, 10), M('wood', 'honey'), { p: [0, 0.28, 0], r: [HP, 0, 0] });
    part(sk, rb(0.2, 0.13, 0.02, 0.015), M('enamel', c.label || 'terracotta'), { p: [0, 0.0, 0.215] });
  }
};
F.breadBasket = (g, c) => { // counter-top or table: a wicker basket of loaves
  const m = M('wood', 'honey');
  part(g, cyl(0.26, 0.2, 0.14, 12, true), m, { p: [0, 0.07, 0] }); part(g, cyl(0.2, 0.2, 0.02, 12), m, { p: [0, 0.01, 0] }); part(g, torus(0.26, 0.016, 4, 14), M('wood', 'rust'), { p: [0, 0.14, 0], r: [HP, 0, 0] });
  for (let i = 0; i < 3; i++) part(g, capsule(0.045, 0.34, 3, 7), M('ceramic', 'honey'), { p: [-0.08 + i * 0.08, 0.2, -0.02], r: [0.5 - i * 0.12, 0, 0.25 - i * 0.2] });
  part(g, sphere(0.1, 9, 7), M('ceramic', 'clay'), { p: [0.1, 0.15, 0.1], s: [1.2, 0.75, 1] }); part(g, sphere(0.08, 9, 7), M('ceramic', 'sand'), { p: [-0.12, 0.15, 0.1], s: [1.1, 0.8, 1] });
  part(g, rb(0.3, 0.012, 0.22, 0.01), M('porcelain', 'cream'), { p: [0.02, 0.135, 0.02], r: [0, 0.4, 0] });
};
F.produceCrate = (g, c) => { // floor: a tilted display crate on a trestle, full of fruit or greens
  const m = M('wood', 'honey'), kinds = c.colors || ['coral', 'mustard', 'sage'];
  for (const s of [-1, 1]) { part(g, rb(0.06, 0.5, 0.06, 0.02), M('wood', 'clay'), { p: [s * 0.38, 0.25, 0.2] }); part(g, rb(0.06, 0.74, 0.06, 0.02), M('wood', 'clay'), { p: [s * 0.38, 0.37, -0.22] }); }
  const t = group(g, { p: [0, 0.62, 0], r: [0.5, 0, 0] });
  part(t, rb(0.92, 0.04, 0.6, 0.015), m, { p: [0, 0, 0] }); for (const s of [-1, 1]) part(t, rb(0.04, 0.16, 0.6, 0.015), m, { p: [s * 0.46, 0.08, 0] });
  part(t, rb(0.92, 0.16, 0.04, 0.015), m, { p: [0, 0.08, 0.3] }); part(t, rb(0.92, 0.2, 0.04, 0.015), m, { p: [0, 0.1, -0.3] });
  for (const dv of [-0.153, 0.153]) part(t, rb(0.025, 0.12, 0.56, 0.01), m, { p: [dv, 0.07, 0] });
  for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) part(t, sphere(0.075, 7, 5), M(kinds[k] === 'sage' ? 'vegetation' : 'ceramic', kinds[k] === 'sage' ? 'fern' : kinds[k]), { p: [-0.305 + k * 0.305 + (i % 2 ? 0.065 : -0.065), 0.1 + (i % 3 === 1 ? 0.02 : 0), -0.19 + Math.floor(i / 2) * 0.19] });
  part(g, rb(0.3, 0.16, 0.02, 0.015), M('enamel', 'midnight'), { p: [0, 0.98, -0.27], r: [-0.15, 0, 0] }); part(g, rb(0.2, 0.03, 0.01, 0.008), M('porcelain', 'cream'), { p: [0, 0.99, -0.258], r: [-0.15, 0, 0] });
};
F.barStool = (g, c) => {
  part(g, lathe([[0.001, 0], [0.2, 0], [0.18, 0.03], [0.035, 0.06], [0.03, 0.62], [0.001, 0.62]], 12, 'barstool'), M('brass'));
  part(g, torus(0.13, 0.014, 4, 12), M('brass'), { p: [0, 0.26, 0], r: [HP, 0, 0] });
  part(g, cyl(0.2, 0.19, 0.09, 14), M('ceramic', c.color || 'terracotta'), { p: [0, 0.665, 0] });
};
F.keyRack = (g, c) => { // wall: the inn's room keys on their hooks
  part(g, rb(1.0, 0.5, 0.04, 0.03), M('wood', c.color || 'clay'), { p: [0, 0, 0.02] }); part(g, rb(1.06, 0.06, 0.06, 0.02), M('brass'), { p: [0, 0.26, 0.03] });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
    const x = -0.36 + i * 0.18, y = 0.12 - r * 0.22; part(g, sphere(0.016, 6, 4), M('brass'), { p: [x, y, 0.05] });
    if ((i + r * 2) % 4 === 3) continue; // a few rooms are taken
    part(g, torus(0.02, 0.006, 4, 8), M('brass'), { p: [x, y - 0.03, 0.055] }); part(g, rb(0.012, 0.07, 0.008, 0.004), M('brass'), { p: [x, y - 0.08, 0.055] });
    part(g, rb(0.045, 0.06, 0.012, 0.01), M('enamel', ['teal', 'terracotta', 'mustard', 'cream', 'moss'][i]), { p: [x + 0.02, y - 0.075, 0.066], r: [0, 0, 0.3] });
  }
};
F.luggage = (g, c) => { // floor: a traveller's cases, left by the door
  part(g, rb(0.8, 0.3, 0.5, 0.06), M('enamel', c.color || 'rust'), { p: [0, 0.15, 0] }); for (const x of [-0.24, 0.24]) part(g, rb(0.05, 0.31, 0.52, 0.02), M('wood', 'honey'), { p: [x, 0.15, 0] });
  part(g, rb(0.62, 0.24, 0.4, 0.05), M('enamel', 'teal'), { p: [0.04, 0.42, -0.02], r: [0, 0.25, 0] }); part(g, torus(0.06, 0.012, 4, 8, Math.PI), M('brass'), { p: [0.04, 0.42, 0.2], r: [0, 0.25, 0] });
  part(g, cyl(0.17, 0.17, 0.16, 12), M('ceramic', 'cream'), { p: [-0.05, 0.62, 0] }); part(g, torus(0.172, 0.012, 4, 12), M('enamel', 'mustard'), { p: [-0.05, 0.64, 0], r: [HP, 0, 0] });
  part(g, torus(0.07, 0.012, 4, 8, Math.PI), M('brass'), { p: [0, 0.3, 0.26] });
};
F.tyreStack = (g, c) => { // floor: three tyres and a hubcap
  for (let i = 0; i < 3; i++) { part(g, torus(0.27, 0.11, 7, 14), M('darkMetal', '#2A2B30'), { p: [i === 2 ? 0.05 : 0, 0.11 + i * 0.215, i === 1 ? 0.03 : 0], r: [HP, 0, 0] }); }
  part(g, cyl(0.17, 0.17, 0.03, 12), M('brass'), { p: [0.05, 0.66, 0], r: [0.12, 0, 0.1] }); part(g, sphere(0.05, 8, 6), M('enamel', c.color || 'terracotta'), { p: [0.05, 0.675, 0] });
};
F.toolBoard = (g, c) => { // wall: a pegboard with the tools outlined
  part(g, rb(1.5, 0.9, 0.04, 0.03), M('enamel', c.color || 'cream'), { p: [0, 0, 0.02] }); part(g, rb(1.56, 0.96, 0.03, 0.04), M('wood', 'clay'), { p: [0, 0, 0.012] });
  const dk = M('darkMetal'), br = M('brass'), hd = M('wood', 'honey');
  part(g, rb(0.05, 0.4, 0.02, 0.01), dk, { p: [-0.58, 0.02, 0.05] }); part(g, torus(0.05, 0.016, 4, 8, 4.4), dk, { p: [-0.58, 0.26, 0.05], r: [0, 0, -0.6] }); // spanner
  part(g, rb(0.04, 0.42, 0.03, 0.01), hd, { p: [-0.36, -0.02, 0.05] }); part(g, rb(0.2, 0.08, 0.06, 0.02), dk, { p: [-0.36, 0.22, 0.06] }); // hammer
  part(g, rb(0.5, 0.11, 0.012, 0.01), br, { p: [0.08, 0.2, 0.05], r: [0, 0, 0.06] }); part(g, rb(0.12, 0.14, 0.03, 0.03), hd, { p: [-0.2, 0.2, 0.055] }); // saw
  for (let i = 0; i < 4; i++) { part(g, cyl(0.012, 0.012, 0.22 + i * 0.03, 5), dk, { p: [-0.08 + i * 0.1, -0.2 + i * 0.015, 0.05] }); part(g, cyl(0.024, 0.02, 0.1, 6), M('enamel', ['terracotta', 'teal', 'mustard', 'moss'][i]), { p: [-0.08 + i * 0.1, -0.02 + i * 0.03, 0.05] }); } // screwdrivers
  part(g, torus(0.11, 0.02, 4, 12), M('ceramic', 'terracotta'), { p: [0.55, 0.16, 0.055] }); part(g, torus(0.09, 0.012, 4, 12), dk, { p: [0.55, -0.2, 0.05] }); // a coil of hose, a fan belt
};
F.oilCans = (g, c) => { // bench-top: an oil can, a jar of bolts and a rag
  part(g, cyl(0.07, 0.08, 0.14, 10), M('enamel', c.color || 'terracotta'), { p: [-0.14, 0.07, 0] }); part(g, cyl(0.012, 0.03, 0.12, 6), M('brass'), { p: [-0.14, 0.2, 0] }); part(g, cyl(0.008, 0.008, 0.14, 5), M('brass'), { p: [-0.09, 0.27, 0], r: [0, 0, -0.9] });
  part(g, cyl(0.055, 0.055, 0.11, 10), M('glass', 'sky'), { p: [0.04, 0.055, 0.03] }); part(g, cyl(0.045, 0.045, 0.05, 8), M('darkMetal'), { p: [0.04, 0.03, 0.03] });
  part(g, rb(0.2, 0.02, 0.15, 0.01), M('ceramic', 'mustard'), { p: [0.22, 0.012, -0.02], r: [0, 0.5, 0] }); part(g, cyl(0.05, 0.05, 0.1, 8), M('enamel', 'teal'), { p: [0.2, 0.07, 0.08] });
};
F.pigeonholes = (g, c) => { // floor: the sorting rack, letters in most of the slots
  const m = M('wood', c.color || 'clay'), W = 1.4, H = 1.5, D = 0.36, cols = 5, rows = 4, y0 = 0.25;
  part(g, rb(W, y0, D, 0.03), m, { p: [0, y0 / 2, 0] }); part(g, rb(W, H - y0, 0.03, 0.01), m, { p: [0, y0 + (H - y0) / 2, -D / 2 + 0.02] });
  for (let i = 0; i <= cols; i++) part(g, rb(0.03, H - y0, D, 0.01), m, { p: [-W / 2 + 0.015 + i * (W - 0.03) / cols, y0 + (H - y0) / 2, 0] });
  for (let j = 1; j <= rows; j++) part(g, rb(W, 0.03, D, 0.01), m, { p: [0, y0 + j * (H - y0) / rows - 0.015, 0] });
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = (i * 7 + j * 3) % 5; if (k === 4) continue;
    const x = -W / 2 + 0.015 + (i + 0.5) * (W - 0.03) / cols, y = y0 + j * (H - y0) / rows + 0.02;
    if (k === 3) part(g, rb(0.16, 0.13, 0.2, 0.02), M('wood', 'sand'), { p: [x, y + 0.065, 0.02] });
    else for (let q = 0; q <= k; q++) part(g, rb(0.18, 0.012, 0.26, 0.004), M('porcelain', q % 2 ? 'butter' : 'cream'), { p: [x + (q - 1) * 0.012, y + 0.008 + q * 0.014, 0.03 + q * 0.012], r: [0, (q - 1) * 0.15, 0] }); }
  part(g, rb(0.5, 0.1, 0.02, 0.02), M('enamel', 'terracotta'), { p: [0, H + 0.06, -D / 2 + 0.03] });
};
F.parcelPile = (g, c) => { // floor: parcels waiting for the van, tied with string
  const str = M('wood', 'rust');
  for (const [x, y, z, w, h, d, ry, k] of [[-0.2, 0.2, 0, 0.6, 0.4, 0.5, 0.1, 'sand'], [0.38, 0.14, 0.08, 0.46, 0.28, 0.4, -0.3, 'clay'], [-0.15, 0.53, -0.02, 0.42, 0.26, 0.36, 0.5, 'honey'], [0.3, 0.37, 0.05, 0.3, 0.18, 0.26, 0.2, 'sand']]) {
    const b = group(g, { p: [x, y, z], r: [0, ry, 0] });
    part(b, rb(w, h, d, 0.03), M('wood', k)); part(b, rb(w + 0.012, 0.025, d + 0.012, 0.008), str); part(b, rb(0.025, h + 0.012, d + 0.012, 0.008), str);
    part(b, rb(0.14, 0.09, 0.006, 0.004), M('porcelain', 'cream'), { p: [w * 0.2, h * 0.1, d / 2 + 0.004] });
  }
};
F.handTrolley = (g, c) => { // floor: a sack truck with one box still on it
  const m = M('enamel', c.color || 'terracotta');
  for (const s of [-1, 1]) { part(g, cyl(0.018, 0.018, 1.25, 6), m, { p: [s * 0.2, 0.68, -0.12], r: [-0.16, 0, 0] }); part(g, torus(0.12, 0.05, 5, 10), M('darkMetal', '#2A2B30'), { p: [s * 0.26, 0.12, -0.04], r: [0, HP, 0] }); }
  for (const y of [0.45, 0.85]) part(g, rb(0.4, 0.03, 0.02, 0.008), m, { p: [0, y, -0.11 - (y - 0.1) * 0.16] }); part(g, capsule(0.02, 0.4, 3, 6), m, { p: [0, 1.3, -0.22], r: [0, 0, HP] });
  part(g, rb(0.46, 0.02, 0.3, 0.008), M('darkMetal'), { p: [0, 0.03, 0.1] }); part(g, rb(0.42, 0.36, 0.3, 0.03), M('wood', 'sand'), { p: [0, 0.22, 0.09] }); part(g, rb(0.43, 0.03, 0.31, 0.008), M('wood', 'rust'), { p: [0, 0.22, 0.09] });
};
F.flagStand = (g, c) => { // floor: a civic flag on a brass-footed pole
  part(g, lathe([[0.001, 0], [0.2, 0], [0.17, 0.05], [0.04, 0.1], [0.001, 0.1]], 12, 'flagfoot'), M('brass')); part(g, cyl(0.022, 0.026, 2.3, 8), M('wood', 'clay'), { p: [0, 1.2, 0] }); part(g, sphere(0.05, 8, 6), M('brass'), { p: [0, 2.38, 0] });
  const a = M('ceramic', c.color || 'teal'), b = M('ceramic', c.color2 || 'cream');
  for (let i = 0; i < 4; i++) part(g, rb(0.2, 0.86 - i * 0.05, 0.035, 0.015), i % 2 ? b : a, { p: [0.11 + i * 0.17, 1.83 - i * 0.07, (i % 2 ? 0.03 : -0.02)], r: [0, i % 2 ? 0.3 : -0.3, -0.1 - i * 0.03] });
  part(g, sphere(0.05, 8, 6), M('enamel', 'mustard'), { p: [0.22, 1.9, 0.045], s: [1, 1, 0.3] });
};
F.ropePosts = (g, c) => { // floor: two brass posts and a velvet rope
  for (const s of [-1, 1]) { part(g, lathe([[0.001, 0], [0.16, 0], [0.14, 0.04], [0.03, 0.08], [0.025, 0.9], [0.05, 0.93], [0.001, 1.0]], 12, 'ropepost'), M('brass'), { p: [s * 0.8, 0, 0] }); }
  part(g, torus(1.02, 0.03, 5, 16, 1.72), M('ceramic', c.color || 'plum'), { p: [0, 1.56, 0], r: [0, 0, Math.PI + (Math.PI - 1.72) / 2] });
};
F.hangingPlant = (g, c) => { // wall: a bracket with a trailing plant in a hanging pot
  part(g, rb(0.05, 0.3, 0.03, 0.01), M('brass'), { p: [0, 0.05, 0.015] }); part(g, rb(0.03, 0.03, 0.42, 0.01), M('brass'), { p: [0, 0.18, 0.2] });
  for (const s of [-1, 1]) part(g, cyl(0.005, 0.005, 0.34, 4), M('brass'), { p: [s * 0.05, 0.02, 0.36], r: [0, 0, s * 0.3] });
  part(g, lathe([[0.001, 0], [0.09, 0], [0.14, 0.13], [0.13, 0.16], [0.001, 0.15]], 10, 'hangpot'), M('ceramic', c.color || 'terracotta'), { p: [0, -0.3, 0.36] });
  for (let i = 0; i < 5; i++) part(g, sphere(0.085, 7, 5), M('vegetation', i % 2 ? 'fern' : 'moss'), { p: [Math.cos(i * 1.257) * 0.08, -0.1, 0.36 + Math.sin(i * 1.257) * 0.08] });
  for (let i = 0; i < 3; i++) for (let q = 0; q < 3; q++) part(g, sphere(0.045, 6, 4), M('vegetation', 'fern'), { p: [Math.cos(i * 2.1 + 0.4) * 0.15, -0.2 - q * 0.11, 0.36 + Math.sin(i * 2.1 + 0.4) * 0.13] });
};
F.wallSconce = (g, c) => { // wall: a small brass lamp with a glowing globe
  part(g, cyl(0.07, 0.07, 0.02, 10), M('brass'), { p: [0, 0, 0.01], r: [HP, 0, 0] }); part(g, torus(0.09, 0.012, 4, 8, Math.PI), M('brass'), { p: [0, 0, 0.1], r: [0, HP, 0] });
  part(g, cyl(0.05, 0.03, 0.04, 8), M('brass'), { p: [0, 0.09, 0.19] }); part(g, sphere(0.085, 10, 8), glowM(c.color || 'butter', 'ilamp'), { p: [0, 0.19, 0.19], cast: false });
};
F.umbrellaStand = (g, c) => { // floor: by the door, with a couple of brollies in it
  part(g, cyl(0.19, 0.16, 0.5, 12, true), M('enamel', c.color || 'teal'), { p: [0, 0.25, 0] }); part(g, cyl(0.16, 0.16, 0.02, 12), M('enamel', c.color || 'teal'), { p: [0, 0.01, 0] }); for (const y of [0.06, 0.48]) part(g, torus(0.18, 0.014, 4, 12), M('brass'), { p: [0, y, 0], r: [HP, 0, 0] });
  for (const [k, lx, lz] of [['terracotta', 0.14, 0.06], ['mustard', -0.12, -0.1]]) { const u = group(g, { p: [0, 0.03, 0], r: [lz, 0, -lx] }); part(u, cyl(0.012, 0.012, 0.95, 5), M('wood', 'clay'), { p: [0, 0.475, 0] }); part(u, cyl(0.035, 0.05, 0.6, 7), M('ceramic', k), { p: [0, 0.36, 0] }); part(u, torus(0.04, 0.012, 4, 8, Math.PI), M('wood', 'clay'), { p: [0.04, 0.95, 0] }); }
};
F.firewood = (g, c) => { // floor: a stack of split logs beside the hearth
  for (const s of [-1, 1]) part(g, rb(0.04, 0.6, 0.36, 0.01), M('darkMetal'), { p: [s * 0.37, 0.3, 0] }); part(g, rb(0.76, 0.03, 0.36, 0.01), M('darkMetal'), { p: [0, 0.04, 0] });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r % 2); i++) { const x = -0.255 + i * 0.17 + (r % 2) * 0.085, y = 0.135 + r * 0.15; part(g, cyl(0.08, 0.08, 0.34, 7), M('wood', (i + r) % 3 ? 'clay' : 'rust'), { p: [x, y, 0], r: [HP, 0, 0] }); part(g, cyl(0.06, 0.06, 0.345, 7), M('wood', 'sand'), { p: [x, y, 0], r: [HP, 0, 0] }); }
};
F.apronHooks = (g, c) => { // wall: a peg rail with aprons and a towel
  part(g, rb(1.0, 0.07, 0.04, 0.02), M('wood', 'clay'), { p: [0, 0, 0.02] });
  for (let i = 0; i < 4; i++) part(g, capsule(0.014, 0.07, 3, 5), M('brass'), { p: [-0.36 + i * 0.24, -0.01, 0.07], r: [HP - 0.3, 0, 0] });
  for (const [x, k] of [[-0.36, c.color || 'terracotta'], [0.12, 'cream']]) { part(g, rb(0.26, 0.5, 0.03, 0.02), M('ceramic', k), { p: [x, -0.36, 0.07] }); part(g, rb(0.14, 0.14, 0.035, 0.015), M('ceramic', k), { p: [x, -0.06, 0.07] }); part(g, rb(0.14, 0.1, 0.012, 0.01), M('ceramic', k === 'cream' ? 'teal' : 'cream'), { p: [x, -0.4, 0.09] }); }
  part(g, rb(0.14, 0.34, 0.04, 0.02), M('ceramic', 'mustard'), { p: [-0.12, -0.2, 0.08] });
};
F.coolingRack = (g, c) => { // floor: the baker's rack, trays of buns on every shelf
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, cyl(0.02, 0.02, 1.6, 6), M('brass'), { p: [sx * 0.38, 0.82, sz * 0.24] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(g, sphere(0.04, 6, 5), M('darkMetal'), { p: [sx * 0.38, 0.04, sz * 0.24] });
  for (let j = 0; j < 4; j++) { const y = 0.3 + j * 0.38; part(g, rb(0.78, 0.025, 0.5, 0.01), M('darkMetal'), { p: [0, y, 0] });
    if (j === 1) for (let i = 0; i < 2; i++) part(g, capsule(0.055, 0.3, 3, 7), M('ceramic', 'honey'), { p: [-0.16 + i * 0.32, y + 0.07, 0], r: [HP, 0.2, 0] });
    else for (let i = 0; i < 6; i++) part(g, sphere(0.065, 7, 5), M('ceramic', j === 3 ? 'blush' : j ? 'honey' : 'clay'), { p: [-0.24 + (i % 3) * 0.24, y + 0.045, -0.11 + Math.floor(i / 3) * 0.22], s: [1, 0.7, 1] }); }
};
F.aBoard = (g, c) => { // floor: a chalked A-board with the day's special
  for (const s of [-1, 1]) { const b = group(g, { p: [0, 0, s * 0.17], r: [s * -0.28, 0, 0] }); part(b, rb(0.6, 0.95, 0.03, 0.02), M('wood', 'clay'), { p: [0, 0.48, 0] }); part(b, rb(0.5, 0.72, 0.012, 0.015), M('enamel', c.color || 'midnight'), { p: [0, 0.52, s * 0.018] });
    for (let i = 0; i < 4; i++) part(b, rb(0.36 - (i % 2) * 0.1, 0.035, 0.008, 0.008), M('porcelain', i ? 'cream' : 'butter'), { p: [-0.02, 0.76 - i * 0.13, s * 0.027] }); part(b, sphere(0.05, 7, 5), M('enamel', 'coral'), { p: [0.13, 0.3, s * 0.024], s: [1, 1, 0.2] }); }
};
F.seedRack = (g, c) => { // floor: a spinner of seed packets
  part(g, lathe([[0.001, 0], [0.24, 0], [0.2, 0.05], [0.03, 0.09], [0.001, 0.09]], 12, 'seedfoot'), M('brass')); part(g, cyl(0.022, 0.022, 1.5, 6), M('brass'), { p: [0, 0.8, 0] }); part(g, sphere(0.05, 8, 6), M('brass'), { p: [0, 1.58, 0] });
  const cols = ['coral', 'mustard', 'sage', 'lilac', 'sky', 'cream'];
  for (let t = 0; t < 3; t++) { const y = 0.55 + t * 0.38; part(g, cyl(0.2, 0.2, 0.02, 10), M('darkMetal'), { p: [0, y - 0.1, 0] });
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * 0.5; part(g, rb(0.13, 0.19, 0.02, 0.01), M('ceramic', cols[(i + t * 2) % 6]), { p: [Math.sin(a) * 0.22, y, Math.cos(a) * 0.22], r: [0, a, 0] }); } }
};
F.newsRack = (g, c) => { // wall: the Gazette and a few magazines in a rail
  part(g, rb(0.9, 0.6, 0.03, 0.02), M('wood', c.color || 'clay'), { p: [0, 0, 0.015] });
  for (let r = 0; r < 2; r++) { part(g, rb(0.9, 0.035, 0.07, 0.01), M('brass'), { p: [0, -0.24 + r * 0.3, 0.06] }); for (let i = 0; i < 3; i++) { part(g, rb(0.24, 0.26, 0.015, 0.008), M('porcelain', (i + r) % 2 ? 'butter' : 'cream'), { p: [-0.29 + i * 0.29, -0.11 + r * 0.3, 0.045], r: [-0.12, 0, 0] }); part(g, rb(0.18, 0.045, 0.006, 0.004), M('enamel', ['midnight', 'terracotta', 'teal'][(i + r) % 3]), { p: [-0.29 + i * 0.29, -0.03 + r * 0.3, 0.06], r: [-0.12, 0, 0] }); } }
};
// your own paintings from the easels: PICS[i] is the image (a data URL) for canvas slot i
export const PICS = [];
const picTex = {};
for (let i = 0; i < 12; i++) F['canvas' + i] = (g, c) => {
  frame(g, 0.98, 0.7, 'cream');
  const mat = new THREE.MeshStandardMaterial({ color: '#F6EEDC', roughness: 0.85 });
  const url = PICS[i];
  if (url) {
    let t = picTex[i]; if (!t || t.userData.url !== url) { t = picTex[i] = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; t.userData.url = url; }
    mat.map = t; mat.color.set('#FFFFFF');
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.58), mat); m.position.set(0, 0, 0.08); g.add(m);
};
