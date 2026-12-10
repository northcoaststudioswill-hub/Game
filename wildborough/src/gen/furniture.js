// Home furniture in the Enamel Frontier language: glazed ceramic bodies, enamel panels, brass fittings,
// rounded edges everywhere. Each builder takes (group, cfg) with an optional cfg.color (main glaze).
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, roundedBox, cyl, sphere, torus, lathe, cone, capsule } from './geo.js';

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
  part(g, cyl(0.06, 0.07, 0.12, 12), M('ceramic', 'cream'), { p: [0.1, 0.69, 0.05] });
  part(g, sphere(0.06, 10, 8), M('vegetation', 'fern'), { p: [0.1, 0.78, 0.05] });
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
  part(g, cyl(0.1, 0.12, 0.2, 14), M('ceramic', 'terracotta'), { p: [0.4, 1.1, 0] }); part(g, sphere(0.1, 10, 8), M('vegetation', 'moss'), { p: [0.4, 1.24, 0] });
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
