// Props: furniture, street furniture, ancient machinery, ruins and equipment.
// createProp(type, cfg) → Group. Every type is a small recipe over the shared geometry kit.
import * as THREE from 'three';
import { M, glowM, seeM } from '../render/materials.js';
import { part, group, roundedBox, sphere, cyl, torus, cone, capsule, lathe, arch, dome, mergeGeometries, cached } from './geo.js';
import { rng, TAU } from '../core/util.js';
import { createTree } from './nature.js';
import { F } from './furniture.js';

const P = {};
const TWO = new Map();
const twoSided = (m) => { if (!TWO.has(m)) { const d = m.clone(); d.side = THREE.DoubleSide; TWO.set(m, d); } return TWO.get(m); };
// ---------- furniture ----------
P.bed = (g, c) => { part(g, roundedBox(1.6, 0.45, 2.2, 0.12), M('wood', c.wood || 'clay'), { p: [0, 0.25, 0] }); part(g, roundedBox(1.5, 0.25, 2.0, 0.12), M('porcelain', 'cream'), { p: [0, 0.55, 0.05] }); part(g, roundedBox(1.52, 0.18, 1.3, 0.09), M('ceramic', c.color || 'teal'), { p: [0, 0.68, 0.4] }); part(g, roundedBox(0.6, 0.18, 0.4, 0.09), M('porcelain', 'white'), { p: [0, 0.72, -0.75] }); part(g, roundedBox(1.7, 1.1, 0.15, 0.07), M('wood', c.wood || 'clay'), { p: [0, 0.6, -1.08] }); };
P.sofa = (g, c) => { const m = M('ceramic', c.color || 'mustard'); part(g, roundedBox(2.0, 0.45, 0.9, 0.18), m, { p: [0, 0.3, 0] }); part(g, roundedBox(2.0, 0.75, 0.25, 0.12), m, { p: [0, 0.6, -0.36] }); for (const s of [-1, 1]) part(g, roundedBox(0.25, 0.6, 0.9, 0.12), m, { p: [s * 1.0, 0.45, 0] }); for (const [x, z] of [[-0.9, -0.34], [0.9, -0.34], [-0.9, 0.34], [0.9, 0.34]]) part(g, cyl(0.05, 0.035, 0.09, 8), M('wood', '#6B4A34'), { p: [x, 0.045, z] }); }; // little turned feet, so it stands on the floor
P.table = (g, c) => { part(g, cyl(0.7, 0.7, 0.08, 28), M('wood', c.color || 'cream'), { p: [0, 0.78, 0] }); part(g, lathe([[0.3, 0], [0.08, 0.15], [0.06, 0.74], [0.001, 0.74]], 14, 'tleg'), M('brass')); };
P.chair = (g, c) => { const m = M('wood', c.color || 'clay'); part(g, roundedBox(0.5, 0.08, 0.5, 0.04), m, { p: [0, 0.48, 0] }); part(g, roundedBox(0.5, 0.55, 0.08, 0.04), m, { p: [0, 0.78, -0.22] }); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, cyl(0.03, 0.03, 0.48, 8), M('brass'), { p: [x * 0.2, 0.24, z * 0.2] }); };
P.lamp = (g, c) => { part(g, cyl(0.2, 0.25, 0.06, 18), M('brass'), { p: [0, 0.03, 0] }); part(g, cyl(0.025, 0.025, 1.4, 8), M('brass'), { p: [0, 0.7, 0] }); part(g, cyl(0.18, 0.32, 0.36, 20, true), M('frosted', c.color || 'butter'), { p: [0, 1.45, 0] }); part(g, sphere(0.1), glowM('ember', 'lamp'), { p: [0, 1.4, 0] }); };
P.shelf = (g, c) => { const m = M('wood', c.color || 'clay'); for (let i = 0; i < 4; i++) part(g, roundedBox(1.4, 0.06, 0.4, 0.02), m, { p: [0, 0.1 + i * 0.5, 0] }); for (const s of [-1, 1]) part(g, roundedBox(0.06, 1.65, 0.4, 0.02), m, { p: [s * 0.7, 0.82, 0] }); const r = rng(c.seed || 3); for (let i = 0; i < 9; i++) part(g, roundedBox(0.08 + r() * 0.06, 0.28 + r() * 0.12, 0.25, 0.02), M('ceramic', ['teal', 'terracotta', 'mustard', 'midnight', 'moss'][i % 5]), { p: [-0.55 + (i % 3) * 0.12 + Math.floor(i / 3) * 0.4, 0.28 + Math.floor(i / 3) % 3 * 0.5, 0] }); };
P.rug = (g, c) => { part(g, cyl(1.4, 1.4, 0.03, 36), M('ceramic', c.color || 'terracotta'), { p: [0, 0.015, 0], s: [1, 1, 0.7] }); part(g, torus(1.2, 0.05, 6, 36), M('ceramic', c.color2 || 'mustard'), { p: [0, 0.03, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.7, 1] }); };
P.plant = (g, c) => { part(g, lathe([[0.001, 0], [0.22, 0], [0.3, 0.4], [0.27, 0.45], [0.001, 0.42]], 16, 'pot'), M('ceramic', c.color || 'terracotta')); for (let i = 0; i < 5; i++) part(g, sphere(0.18, 10, 8), M('vegetation', 'fern'), { p: [Math.cos(i * 1.3) * 0.15, 0.6 + (i % 2) * 0.2, Math.sin(i * 1.3) * 0.15] }); };
P.workbench = (g, c) => { part(g, roundedBox(2.2, 0.12, 1.0, 0.05), M('wood', 'clay'), { p: [0, 0.95, 0] }); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(g, roundedBox(0.1, 0.9, 0.1, 0.03), M('darkMetal'), { p: [x * 1.0, 0.45, z * 0.4] }); part(g, roundedBox(2.2, 1.0, 0.08, 0.03), M('enamel', 'teal'), { p: [0, 1.5, -0.48] }); for (let i = 0; i < 5; i++) part(g, roundedBox(0.06, 0.35, 0.04, 0.015), M('brass'), { p: [-0.8 + i * 0.35, 1.5, -0.42], r: [0, 0, 0.3 * (i % 2 ? 1 : -1)] }); part(g, cyl(0.15, 0.15, 0.25, 12), M('enamel', 'terracotta'), { p: [0.6, 1.13, 0.1], r: [0, 0, Math.PI / 2] }); };
P.researchDesk = (g, c) => { part(g, roundedBox(1.8, 0.1, 0.9, 0.05), M('wood', 'cream'), { p: [0, 0.85, 0] }); part(g, roundedBox(1.7, 0.8, 0.8, 0.1), M('enamel', 'midnight'), { p: [0, 0.42, 0] }); part(g, sphere(0.25, 18, 12), M('glass', 'sky'), { p: [-0.45, 1.15, 0] }); part(g, torus(0.27, 0.025, 6, 20), M('brass'), { p: [-0.45, 1.15, 0], r: [0.5, 0, 0.3] }); part(g, cyl(0.06, 0.08, 0.35, 10), M('brass'), { p: [0.5, 1.05, -0.1] }); part(g, roundedBox(0.5, 0.35, 0.05, 0.03), glowM('glow', 'screen'), { p: [0.2, 1.15, -0.3], r: [-0.3, 0, 0] }); };
P.fabricator = (g, c) => { part(g, roundedBox(1.4, 1.6, 1.2, 0.3), M('enamel', 'mustard'), { p: [0, 0.8, 0] }); part(g, cyl(0.42, 0.42, 0.1, 24), M('glass', 'sky'), { p: [0, 1.0, 0.6], r: [Math.PI / 2, 0, 0] }); part(g, torus(0.42, 0.06, 8, 24), M('brass'), { p: [0, 1.0, 0.65] }); part(g, cyl(0.12, 0.12, 0.6, 12), M('darkMetal'), { p: [0.4, 1.9, -0.2] }); part(g, sphere(0.1), glowM('ember', 'fab'), { p: [-0.45, 1.45, 0.61] }); };
P.forge = (g, c) => { part(g, lathe([[0.001, 0], [1.0, 0], [1.1, 0.4], [0.8, 1.6], [0.5, 2.0], [0.001, 2.05]], 24, 'forge'), M('enamel', 'midnight')); part(g, torus(0.85, 0.08, 8, 28), M('brass'), { p: [0, 1.0, 0], r: [Math.PI / 2, 0, 0] }); part(g, sphere(0.35, 18, 12), glowM('glow', 'ancient'), { p: [0, 1.3, 0.55] }); for (let i = 0; i < 6; i++) part(g, roundedBox(0.08, 0.6, 0.04, 0.02), glowM('glow', 'ancient'), { p: [Math.sin(i) * 0.9, 0.5, Math.cos(i) * 0.9], r: [0, i, 0] }); };
P.painting = (g, c) => { part(g, roundedBox(1.0, 0.75, 0.06, 0.04), M('brass'), {}); part(g, roundedBox(0.86, 0.61, 0.04, 0.03), M('ceramic', c.color || 'sky'), { p: [0, 0, 0.02] }); part(g, sphere(0.18, 12, 8), M('ceramic', 'mustard'), { p: [0.18, 0.1, 0.04], s: [1, 1, 0.2] }); part(g, sphere(0.35, 12, 8), M('ceramic', 'moss'), { p: [-0.1, -0.22, 0.04], s: [1.2, 0.4, 0.2] }); };
P.cabinet = (g, c) => { part(g, roundedBox(1.2, 1.8, 0.6, 0.12), M('enamel', c.color || 'teal'), { p: [0, 0.9, 0] }); for (const s of [-1, 1]) part(g, sphere(0.04), M('brass'), { p: [s * 0.08, 1.0, 0.31] }); part(g, roundedBox(0.02, 1.6, 0.02, 0.01), M('brass'), { p: [0, 0.9, 0.31] }); };
P.stove = (g) => { part(g, roundedBox(1.0, 0.9, 0.7, 0.15), M('enamel', 'cream'), { p: [0, 0.45, 0] }); part(g, roundedBox(0.7, 0.4, 0.05, 0.06), M('glass', 'ink'), { p: [0, 0.45, 0.35] }); for (const x of [-0.25, 0.25]) part(g, torus(0.13, 0.025, 6, 16), M('darkMetal'), { p: [x, 0.92, 0], r: [Math.PI / 2, 0, 0] }); };
P.counter = (g, c) => { part(g, roundedBox(2.4, 1.0, 0.7, 0.12), M('wood', c.color || 'clay'), { p: [0, 0.5, 0] }); part(g, roundedBox(2.5, 0.08, 0.8, 0.04), M('enamel', c.top || 'teal'), { p: [0, 1.03, 0] }); };
P.crate = (g, c) => { part(g, roundedBox(0.8, 0.7, 0.8, 0.1), M('wood', c.color || 'clay'), { p: [0, 0.35, 0] }); part(g, roundedBox(0.84, 0.1, 0.84, 0.04), M('brass'), { p: [0, 0.35, 0] }); if (c.label) part(g, cyl(0.15, 0.15, 0.02, 14), M('enamel', c.label), { p: [0, 0.45, 0.41], r: [Math.PI / 2, 0, 0] }); };
P.barrel = (g, c) => { part(g, lathe([[0.001, 0], [0.32, 0], [0.4, 0.45], [0.32, 0.9], [0.001, 0.9]], 18, 'barrel'), M('wood', c.color || 'rust')); for (const y of [0.15, 0.75]) part(g, torus(0.36, 0.025, 6, 20), M('darkMetal'), { p: [0, y, 0], r: [Math.PI / 2, 0, 0] }); };
// ---------- street ----------
P.lamppost = (g) => { part(g, lathe([[0.25, 0], [0.12, 0.2], [0.07, 0.5], [0.06, 3.6]], 14, 'post'), M('enamel', 'midnight', 'see')); part(g, torus(0.3, 0.04, 6, 18, Math.PI), seeM('brass'), { p: [0.3, 3.6, 0], r: [0, 0, 0] }); part(g, sphere(0.26, 16, 12), seeM('glow', 'butter'), { p: [0.6, 3.35, 0] }); part(g, dome(0.32, 0, TAU, 0, Math.PI / 2, 16, 6), M('enamel', 'midnight', 'see'), { p: [0.6, 3.5, 0] }); };
P.bench = (g, c) => { const m = M('wood', c.color || 'terracotta'); for (let i = 0; i < 3; i++) part(g, roundedBox(1.9, 0.06, 0.16, 0.03), m, { p: [0, 0.48, -0.18 + i * 0.18] }); for (let i = 0; i < 2; i++) part(g, roundedBox(1.9, 0.14, 0.06, 0.03), m, { p: [0, 0.75 + i * 0.2, -0.32], r: [-0.15, 0, 0] }); for (const s of [-1, 1]) part(g, roundedBox(0.08, 0.9, 0.6, 0.04), M('enamel', 'midnight'), { p: [s * 0.85, 0.45, -0.05] }); };
P.mailbox = (g) => { part(g, cyl(0.05, 0.05, 1.0, 8), M('darkMetal'), { p: [0, 0.5, 0] }); part(g, capsule(0.2, 0.3, 4, 12), M('enamel', 'terracotta'), { p: [0, 1.1, 0], r: [Math.PI / 2, 0, 0] }); };
P.fountain = (g, c) => { part(g, lathe([[0.001, 0], [3.2, 0], [3.3, 0.6], [3.0, 0.7], [2.9, 0.35], [0.001, 0.35]], 40, 'fountainbase'), M('ceramic', 'ivory')); part(g, torus(3.1, 0.12, 8, 40), M('brass'), { p: [0, 0.65, 0], r: [Math.PI / 2, 0, 0] }); part(g, lathe([[0.001, 0], [0.7, 0], [0.4, 0.5], [0.3, 1.8], [1.2, 2.0], [1.25, 2.2], [0.001, 2.15]], 30, 'fountaincol'), M('enamel', 'teal'), { p: [0, 0.35, 0] }); const core = part(g, sphere(0.45, 20, 14), M('glowGlass', c.active ? 'glow' : 'slate', c.active ? 'on' : 'off'), { p: [0, 3.0, 0], name: 'core' }); core.userData.keep = true; for (let i = 0; i < 6; i++) part(g, roundedBox(0.12, 0.9, 0.12, 0.05), M('brass'), { p: [Math.sin(i * 1.047) * 0.55, 2.8, Math.cos(i * 1.047) * 0.55], r: [Math.cos(i * 1.047) * 0.4, 0, -Math.sin(i * 1.047) * 0.4] }); };
P.planter = (g, c) => { part(g, roundedBox(2.0, 0.6, 1.0, 0.2), M('ceramic', c.color || 'terracotta'), { p: [0, 0.3, 0] }); for (let i = 0; i < 5; i++) part(g, sphere(0.28, 12, 8), M('vegetation', i % 2 ? 'fern' : (c.flower || 'coral')), { p: [-0.7 + i * 0.35, 0.7, (i % 2) * 0.2 - 0.1] }); };
P.fence = (g, c) => { const m = M('enamel', c.color || 'cream'); part(g, roundedBox(3.0, 0.12, 0.08, 0.04), m, { p: [0, 0.8, 0] }); part(g, roundedBox(3.0, 0.12, 0.08, 0.04), m, { p: [0, 0.45, 0] }); for (let i = 0; i < 4; i++) { part(g, roundedBox(0.14, 1.1, 0.14, 0.05), m, { p: [-1.5 + i, 0.55, 0] }); part(g, sphere(0.09, 8, 6), M('brass'), { p: [-1.5 + i, 1.15, 0] }); } };
P.signpost = (g, c) => { part(g, cyl(0.06, 0.07, 2.4, 10), M('wood', 'clay'), { p: [0, 1.2, 0] }); const arrows = c.arrows || ['teal', 'terracotta']; arrows.forEach((col, i) => part(g, roundedBox(1.1, 0.26, 0.06, 0.08), M('enamel', col), { p: [0.3 * (i % 2 ? -1 : 1), 2.1 - i * 0.35, 0], r: [0, i * 0.8, 0] })); };
P.stall = (g, c) => {
  const wood = M('wood', 'clay'), dark = M('wood', 'rust'), col2 = c.color || 'coral';
  // a boarded counter on a plinth, with a lipped top
  part(g, roundedBox(2.36, 0.12, 1.16, 0.04), M('stone', 'stone'), { p: [0, 0.06, 0] });
  for (let i = 0; i < 3; i++) part(g, roundedBox(2.3, 0.24, 1.1, 0.045), i % 2 ? dark : wood, { p: [0, 0.24 + i * 0.245, 0] });
  for (const s of [-1, 1]) part(g, roundedBox(0.1, 0.76, 1.16, 0.03), dark, { p: [s * 1.14, 0.48, 0] });
  part(g, roundedBox(2.5, 0.08, 1.3, 0.035), wood, { p: [0, 0.9, 0] });
  // posts, rails and the awning: striped cloth sloping both ways from a ridge, with a scalloped edge
  for (const s of [-1, 1]) { for (const z of [-0.5, 0.5]) { part(g, cyl(0.045, 0.055, 1.62, 10), M('brass'), { p: [s * 1.12, 1.72, z] }); part(g, sphere(0.06, 8, 6), M('brass'), { p: [s * 1.12, 0.97, z], cast: false }); } part(g, cyl(0.03, 0.03, 1.0, 8), M('brass'), { p: [s * 1.12, 2.44, 0], r: [Math.PI / 2, 0, 0], cast: false }); part(g, cyl(0.03, 0.03, 0.5, 8), M('brass'), { p: [s * 1.12, 2.68, 0], cast: false }); }
  part(g, cyl(0.045, 0.045, 2.6, 10), M('brass'), { p: [0, 2.95, 0], r: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) part(g, sphere(0.075, 10, 8), M('brass'), { p: [s * 1.32, 2.95, 0] });
  const n = 8, w = 2.52 / n, a = 0.5;
  for (let i = 0; i < n; i++) { const m = M('enamel', i % 2 ? col2 : 'cream'), x = -1.26 + w * (i + 0.5); for (const s of [-1, 1]) {
    part(g, roundedBox(w + 0.004, 0.035, 0.94, 0.012), m, { p: [x, 2.70, s * 0.405], r: [s * a, 0, 0] });
    part(g, cyl(w / 2, w / 2, 0.03, 14), m, { p: [x, 2.42, s * 0.825], r: [Math.PI / 2, 0, 0], cast: false }); part(g, roundedBox(w + 0.002, 0.1, 0.03, 0.01), m, { p: [x, 2.45, s * 0.822], cast: false });
  } }
  // three crates of produce, tipped to show, with price cards
  const goods = c.goods || [['mustard', 0.085], ['coral', 0.095], ['moss', 0.11]];
  goods.forEach(([k, r], i) => { const b = group(g, { p: [-0.76 + i * 0.76, 0.98, 0.16], r: [0.22, 0, 0] });
    part(b, roundedBox(0.66, 0.03, 0.62, 0.01), dark, { p: [0, 0.03, 0], cast: false }); for (const s of [-1, 1]) { part(b, roundedBox(0.66, 0.13, 0.03, 0.01), wood, { p: [0, 0.08, s * 0.3], cast: false }); part(b, roundedBox(0.03, 0.13, 0.62, 0.01), wood, { p: [s * 0.32, 0.08, 0], cast: false }); }
    const step = r * 2.05, nx = Math.floor(0.6 / step), nz = Math.floor(0.56 / step); for (let u = 0; u < nx; u++) for (let v = 0; v < nz; v++) part(b, sphere(r, 8, 5), M('ceramic', k), { p: [(u - (nx - 1) / 2) * step, 0.1 + r * 0.55 + ((u * 7 + v * 3) % 3) * 0.012, (v - (nz - 1) / 2) * step], cast: false });
    part(b, roundedBox(0.2, 0.13, 0.012, 0.006), M('porcelain', 'white'), { p: [0, 0.12, 0.33], r: [-0.12, 0, 0], cast: false }); part(b, roundedBox(0.11, 0.025, 0.006, 0.002), M('ceramic', 'midnight'), { p: [0, 0.125, 0.34], r: [-0.12, 0, 0], cast: false }); });
  part(g, cyl(0.09, 0.1, 0.05, 12), M('brass'), { p: [-0.95, 0.97, -0.38], cast: false }); part(g, cyl(0.02, 0.02, 0.26, 6), M('brass'), { p: [-0.95, 1.1, -0.38], cast: false }); part(g, roundedBox(0.36, 0.02, 0.03, 0.008), M('brass'), { p: [-0.95, 1.22, -0.38], cast: false }); for (const s of [-1, 1]) part(g, cyl(0.075, 0.045, 0.03, 12), M('brass'), { p: [-0.95 + s * 0.16, 1.12, -0.38], cast: false }); // the scales
};
P.board = (g) => { for (const s of [-1, 1]) part(g, cyl(0.07, 0.08, 2.3, 10), M('wood', 'clay'), { p: [s * 0.9, 1.15, 0] }); part(g, roundedBox(2.1, 1.3, 0.12, 0.1), M('enamel', 'midnight'), { p: [0, 1.6, 0] }); part(g, roundedBox(1.95, 1.15, 0.05, 0.08), M('porcelain', 'cream'), { p: [0, 1.6, 0.06] }); for (let i = 0; i < 4; i++) part(g, roundedBox(0.38, 0.45, 0.02, 0.03), M('ceramic', ['butter', 'blush', 'sky', 'sage'][i]), { p: [-0.65 + i * 0.44, 1.6 + (i % 2 ? 0.15 : -0.12), 0.1], r: [0, 0, (i - 1.5) * 0.06] }); part(g, roundedBox(2.3, 0.25, 0.4, 0.1), M('enamel', 'terracotta'), { p: [0, 2.35, 0.05] }); };
P.raceFlag = (g) => { part(g, cyl(0.05, 0.05, 3, 8), M('brass'), { p: [0, 1.5, 0] }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) part(g, roundedBox(0.25, 0.25, 0.03, 0.01), M('enamel', (i + j) % 2 ? 'ink' : 'cream'), { p: [0.15 + i * 0.25, 2.75 - j * 0.25, 0] }); };
P.pier = (g, c) => { const L = c.length || 16; for (let i = 0; i < L / 1.2; i++) part(g, roundedBox(3, 0.15, 1.1, 0.05), M('wood', i % 2 ? 'clay' : 'sand'), { p: [0, 0, i * 1.2] }); for (let i = 0; i < L / 4; i++) for (const s of [-1, 1]) part(g, cyl(0.15, 0.15, 3.5, 10), M('wood', 'rust'), { p: [s * 1.4, -1.6, i * 4] }); };
P.lighthouse = (g) => {
  const wall = M('plaster', 'white'), red = M('enamel', 'terracotta'), dark = M('enamel', 'midnight'), brass = M('brass'), at = (y) => (y < 1 ? 3.2 - 0.6 * y : 2.6 - (y - 1) * 0.7 / 13);
  part(g, cyl(3.7, 3.9, 0.5, 30), M('stone', 'stone'), { p: [0, 0.1, 0] });
  part(g, lathe([[3.2, 0], [2.6, 1], [1.9, 14], [1.7, 15]], 36, 'lh'), wall);
  // bands with a fine brass line at each edge
  for (let i = 0; i < 3; i++) { const y0 = 2 + i * 4.5, y1 = y0 + 2; part(g, lathe([[at(y0) + 0.03, y0], [at(y1) + 0.03, y1]], 36, 'lhb2' + i), red); for (const y of [y0, y1]) part(g, torus(at(y) + 0.03, 0.045, 6, 36), brass, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], cast: false }); }
  // door with a stone surround and steps, and a stair window on each landing, turning as they climb
  const door = group(g, { p: [0, 0.35, at(0.9) + 0.1] }); part(door, arch(1.5, 2.6, 0.5), M('stone', 'stone'), { p: [0, 0, -0.22] }); part(door, arch(1.1, 2.25, 0.16), M('wood', 'midnight'), { p: [0, 0, 0.08] }); for (const y of [0.5, 1.5]) part(door, roundedBox(0.8, 0.07, 0.05, 0.02), brass, { p: [-0.1, y, 0.2], cast: false }); part(door, sphere(0.07, 10, 8), brass, { p: [0.36, 1.05, 0.22], cast: false });
  for (let i = 0; i < 2; i++) part(g, roundedBox(2.0 + i * 0.5, 0.2, 0.9 + i * 0.4, 0.05), M('stone', 'stone'), { p: [0, 0.36 - i * 0.2, at(0.4) + 0.4 + i * 0.25] });
  for (let i = 0; i < 6; i++) { const y = 4.9 + i * 1.7, a = i * 1.25; const wn = group(g, { p: [Math.sin(a) * (at(y) + 0.02), y, Math.cos(a) * (at(y) + 0.02)], r: [-0.05, a, 0] }); part(wn, arch(0.62, 1.05, 0.16), brass, { p: [0, -0.5, 0], cast: false }); part(wn, arch(0.46, 0.88, 0.18), M('glass', 'midnight'), { p: [0, -0.43, 0.03], cast: false }); part(wn, roundedBox(0.04, 0.8, 0.05, 0.01), brass, { p: [0, -0.02, 0.13], cast: false }); part(wn, roundedBox(0.44, 0.04, 0.05, 0.01), brass, { p: [0, 0.0, 0.13], cast: false }); part(wn, roundedBox(0.8, 0.1, 0.24, 0.03), M('stone', 'stone'), { p: [0, -0.56, 0.06], cast: false }); }
  // gallery: brackets, deck, railing
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; part(group(g, { r: [0, a, 0] }), roundedBox(0.12, 0.62, 0.5, 0.03), dark, { p: [0, 14.78, 1.98], r: [0.55, 0, 0], cast: false }); }
  part(g, cyl(2.5, 2.3, 0.3, 36), dark, { p: [0, 15.15, 0] });
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; part(g, cyl(0.03, 0.03, 0.95, 6), brass, { p: [Math.sin(a) * 2.35, 15.75, Math.cos(a) * 2.35], cast: false }); } for (const y of [15.75, 16.22]) part(g, torus(2.35, y > 16 ? 0.05 : 0.025, 6, 40), brass, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], cast: false });
  // lantern room: glazing bars, the lamp and its lens rings, a ribbed cap
  part(g, cyl(1.5, 1.55, 0.35, 28), M('enamel', 'cream'), { p: [0, 15.45, 0] }); part(g, cyl(1.4, 1.4, 1.75, 28), M('glass', 'butter'), { p: [0, 16.45, 0] }); part(g, sphere(0.62, 16, 12), glowM('butter', 'street'), { p: [0, 16.4, 0] });
  for (let i = 0; i < 5; i++) part(g, torus(0.78 - Math.abs(i - 2) * 0.13, 0.035, 6, 24), brass, { p: [0, 15.9 + i * 0.25, 0], r: [Math.PI / 2, 0, 0], cast: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; part(g, roundedBox(0.06, 1.75, 0.06, 0.02), dark, { p: [Math.sin(a) * 1.42, 16.45, Math.cos(a) * 1.42], r: [0, a, 0], cast: false }); }
  part(g, cyl(1.85, 1.75, 0.18, 32), dark, { p: [0, 17.4, 0] }); part(g, lathe([[1.8, 0], [1.35, 0.62], [0.7, 1.2], [0.24, 1.55], [0.001, 1.6]], 32, 'lhcap'), red, { p: [0, 17.48, 0] });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const rb = group(g, { r: [0, a, 0] }); for (const [y0, z0, y1, z1] of [[0, 1.8, 0.62, 1.35], [0.62, 1.35, 1.2, 0.7], [1.2, 0.7, 1.55, 0.24]]) part(rb, roundedBox(0.05, 0.05, Math.hypot(y1 - y0, z1 - z0) + 0.03, 0.02), brass, { p: [0, 17.5 + (y0 + y1) / 2, (z0 + z1) / 2 + 0.02], r: [Math.atan2(y1 - y0, z0 - z1), 0, 0], cast: false }); }
  part(g, sphere(0.26, 14, 10), brass, { p: [0, 19.2, 0] }); part(g, cyl(0.025, 0.035, 0.9, 8), brass, { p: [0, 19.75, 0] }); const vane = group(g, { p: [0, 19.95, 0], r: [0, 0.7, 0] }); part(vane, roundedBox(0.9, 0.04, 0.03, 0.01), brass); part(vane, cone(0.09, 0.22, 4), brass, { p: [0.52, 0, 0], r: [0, 0, -Math.PI / 2] }); part(vane, roundedBox(0.22, 0.24, 0.03, 0.01), brass, { p: [-0.42, 0, 0] });
};
// ---------- town life ----------
P.cafeTable = (g, c) => {
  part(g, cyl(0.55, 0.55, 0.06, 24), M('enamel', c.top || 'cream'), { p: [0, 0.76, 0] }); part(g, cyl(0.04, 0.04, 0.74, 8), M('brass'), { p: [0, 0.38, 0] }); part(g, cyl(0.28, 0.32, 0.04, 16), M('brass'), { p: [0, 0.02, 0] });
  for (const a of [0.4, 0.4 + Math.PI]) { const ch = group(g, { p: [Math.sin(a) * 0.85, 0, Math.cos(a) * 0.85], r: [0, a + Math.PI, 0] }); const m = M('enamel', c.chair || 'teal'); part(ch, roundedBox(0.44, 0.06, 0.42, 0.03), m, { p: [0, 0.46, 0] }); part(ch, roundedBox(0.44, 0.42, 0.05, 0.03), m, { p: [0, 0.7, -0.2], r: [-0.12, 0, 0] }); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(ch, cyl(0.02, 0.02, 0.46, 6), M('brass'), { p: [x * 0.18, 0.23, z * 0.17] }); }
  part(g, cyl(0.025, 0.025, 2.3, 8), M('brass'), { p: [0, 1.15, 0] });
  for (let i = 0; i < 8; i++) part(g, dome(1.25, i * TAU / 8, TAU / 8, 0, Math.PI / 2.8, 4, 5), twoSided(M('enamel', i % 2 ? (c.shade || 'terracotta') : 'cream')), { p: [0, 2.05, 0], s: [1, 0.5, 1] });
  part(g, sphere(0.05, 8, 6), M('brass'), { p: [0, 2.32, 0] });
  if (c.cup) { part(g, cyl(0.05, 0.04, 0.07, 10), M('porcelain', 'white'), { p: [0.18, 0.83, 0.1] }); part(g, cyl(0.1, 0.1, 0.01, 14), M('porcelain', 'white'), { p: [0.18, 0.795, 0.1] }); }
};
P.hedge = (g, c) => {
  const L = c.len || 3, r = rng(c.seed || L * 7), m = M('vegetation', c.color || 'fern');
  part(g, roundedBox(L, 0.85, 0.8, 0.35), m, { p: [0, 0.45, 0] });
  for (let i = 0; i < Math.round(L * 1.6); i++) part(g, sphere(0.28 + r() * 0.12, 10, 8), m, { p: [-L / 2 + 0.3 + r() * (L - 0.6), 0.8 + r() * 0.1, (r() - 0.5) * 0.4] });
  if (c.flower) for (let i = 0; i < Math.round(L * 2); i++) part(g, sphere(0.06, 6, 5), M('ceramic', c.flower), { p: [-L / 2 + 0.2 + r() * (L - 0.4), 0.5 + r() * 0.45, (r() > 0.5 ? 1 : -1) * 0.41], cast: false });
};
P.flowerbed = (g, c) => {
  const L = c.len || 2.6, W = c.wid || 1.1, r = rng(c.seed || 3), cols = c.colors || ['coral', 'butter', 'lilac', 'white'];
  part(g, roundedBox(L, 0.28, W, 0.1), M('ceramic', c.rim || 'terracotta'), { p: [0, 0.14, 0] });
  part(g, roundedBox(L - 0.2, 0.06, W - 0.2, 0.03), M('wood', '#6B4A3A'), { p: [0, 0.29, 0] });
  for (let i = 0; i < Math.round(L * W * 7); i++) {
    const x = (r() - 0.5) * (L - 0.35), z = (r() - 0.5) * (W - 0.35), h = 0.18 + r() * 0.3;
    part(g, cyl(0.014, 0.018, h, 5), M('vegetation', 'fern'), { p: [x, 0.3 + h / 2, z], cast: false });
    part(g, sphere(0.075, 8, 6), M('ceramic', cols[i % cols.length]), { p: [x, 0.3 + h, z], s: [1, 0.65, 1], cast: false });
    if (i % 3 === 0) part(g, sphere(0.12, 8, 6), M('vegetation', 'moss'), { p: [x + 0.08, 0.36, z - 0.05], s: [1, 0.6, 1], cast: false });
  }
};
P.washline = (g, c) => {
  const L = c.len || 4, cols = c.colors || ['cream', 'sky', 'coral', 'butter'];
  for (const s of [-1, 1]) { part(g, cyl(0.04, 0.05, 2.1, 8), M('wood', 'clay'), { p: [s * L / 2, 1.05, 0] }); part(g, roundedBox(0.5, 0.05, 0.05, 0.02), M('wood', 'clay'), { p: [s * L / 2, 2.0, 0] }); }
  part(g, cyl(0.008, 0.008, L, 4), M('darkMetal'), { p: [0, 1.95, 0], r: [0, 0, Math.PI / 2], cast: false });
  cols.forEach((cc, i) => { const x = -L / 2 + (i + 0.75) * (L / (cols.length + 0.5)), w = 0.45 + (i % 2) * 0.2, h = 0.5 + ((i * 7) % 3) * 0.15; part(g, roundedBox(w, h, 0.02, 0.01), twoSided(M('porcelain', cc)), { p: [x, 1.93 - h / 2, 0], r: [0.05, 0, (i % 2 - 0.5) * 0.06] }); for (const s of [-1, 1]) part(g, roundedBox(0.03, 0.07, 0.04, 0.01), M('wood', 'sand'), { p: [x + s * (w / 2 - 0.05), 1.95, 0], cast: false }); });
};
P.mast = (g, c) => {
  part(g, lathe([[0.16, 0], [0.08, 0.2], [0.05, 0.5], [0.04, 5.2]], 10, 'mast'), M('enamel', 'midnight', 'see'));
  part(g, sphere(0.09, 10, 8), seeM('brass'), { p: [0, 5.25, 0] });
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1.1, -0.25, 0, 0, -0.55, 0], 3)); f.computeVertexNormals();
  part(g, f, twoSided(M('enamel', c.color || 'terracotta')), { p: [0.03, 5.1, 0] });
};
P.streetTree = (g, c) => {
  part(g, lathe([[0.001, 0], [0.75, 0], [0.82, 0.45], [0.72, 0.5], [0.001, 0.45]], 20, 'treepot'), M('ceramic', c.pot || 'terracotta'));
  part(g, cyl(0.62, 0.62, 0.04, 16), M('wood', '#6B4A3A'), { p: [0, 0.46, 0] });
  const t = createTree({ kind: c.kind || 'round', seed: c.seed || 7 }); t.scale.setScalar(c.size || 0.75); t.position.y = 0.4; g.add(t);
};
/** A sagging string from here to cfg.to = [dx, dy, dz]: pennants, and/or little lamps that glow at night. */
P.bunting = (g0, c) => {
  const g = group(g0, { p: [0, c.y0 || 0, 0] });
  const [tx, ty, tz] = c.to || [6, 0, 0], L = Math.hypot(tx, tz), sag = c.sag ?? L * 0.06, n = Math.max(4, Math.round(L / 0.75));
  const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector3(tx * t, ty * t - sag * 4 * t * (1 - t), tz * t)); }
  part(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 4, false), M('darkMetal'), { cast: false });
  const yaw = Math.atan2(-tz, tx), cols = c.colors || ['terracotta', 'mustard', 'teal', 'cream'];
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.17, 0, 0, 0.17, 0, 0, 0, -0.34, 0], 3)); tri.computeVertexNormals();
  for (let i = 1; i < n; i++) {
    const t = i / n, x = tx * t, y = ty * t - sag * 4 * t * (1 - t), z = tz * t;
    if (c.bulbs && i % 2 === 0) part(g, sphere(0.075, 8, 6), glowM('butter', 'street'), { p: [x, y - 0.08, z], cast: false });
    else if (c.flags !== false) part(g, tri, twoSided(M('enamel', cols[i % cols.length])), { p: [x, y - 0.01, z], r: [0, yaw, 0], cast: false });
  }
};
P.fountainWater = (g) => { part(g, cyl(2.95, 2.95, 0.04, 40), M('glass', 'lagoon', 'fountain'), { p: [0, 0.55, 0], cast: false }); part(g, cyl(1.1, 1.1, 0.03, 24), M('glass', 'lagoon', 'fountain'), { p: [0, 2.53, 0], cast: false }); };
// ---------- ancient ----------
const ancientM = () => M('stone', 'stone'), runeM = () => glowM('glow', 'ancient');
P.pylon = (g, c) => { part(g, roundedBox(1.4, 0.4, 1.4, 0.12), ancientM(), { p: [0, 0.2, 0] }); const head = group(g, { p: [0, 0.4, 0], name: 'head' }); head.userData.keep = true; part(head, lathe([[0.5, 0], [0.35, 0.3], [0.3, 1.8], [0.5, 2.1], [0.001, 2.3]], 6, 'pylon'), M('stone', 'lilac')); part(head, roundedBox(0.12, 1.2, 0.7, 0.05), runeM(), { p: [0, 1.1, 0.0] }); part(head, sphere(0.22), runeM(), { p: [0, 2.35, 0] }); part(head, cone(0.15, 0.5, 8), runeM(), { p: [0, 1.6, 0.5], r: [Math.PI / 2, 0, 0] }); };
P.obelisk = (g, c) => { part(g, roundedBox(2.4, 0.6, 2.4, 0.2), ancientM(), { p: [0, 0.3, 0] }); part(g, lathe([[1.0, 0], [0.8, 6], [0.001, 7.4]], 4, 'obelisk'), M('stone', c.color || 'midnight'), { p: [0, 0.6, 0], r: [0, Math.PI / 4, 0] }); for (let i = 0; i < 4; i++) part(g, roundedBox(0.1, 2.2, 0.1, 0.04), runeM(), { p: [Math.sin(i * Math.PI / 2) * 0.82, 3.4, Math.cos(i * Math.PI / 2) * 0.82] }); };
P.column = (g, c) => { const h = c.h || 4; part(g, roundedBox(1.2, 0.4, 1.2, 0.1), ancientM(), { p: [0, 0.2, 0] }); part(g, cyl(0.42, 0.5, h, 16), ancientM(), { p: [0, h / 2 + 0.4, 0] }); if (!c.broken) part(g, roundedBox(1.3, 0.4, 1.3, 0.1), ancientM(), { p: [0, h + 0.6, 0] }); else part(g, cyl(0.42, 0.42, 0.3, 8), M('stone', 'slate'), { p: [0.1, h + 0.5, 0], r: [0.3, 0, 0.2] }); part(g, torus(0.46, 0.06, 6, 18), M('brass'), { p: [0, h * 0.6, 0], r: [Math.PI / 2, 0, 0] }); };
// (an arch you can walk through: it used to be a solid slab)
const hollowArch = (R, r, H, depth, key) => cached('ha' + key, () => { const s = new THREE.Shape(); s.moveTo(-R, 0); s.lineTo(-R, H - R); s.absarc(0, H - R, R, Math.PI, 0, true); s.lineTo(R, 0); s.lineTo(r, 0); s.lineTo(r, H - R); s.absarc(0, H - R, r, 0, Math.PI, false); s.lineTo(-r, 0); s.lineTo(-R, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 14 }); g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g; });
P.ruinArch = (g, c) => {
  part(g, hollowArch(2.5, 1.72, 6, 1.1, 'ruin'), ancientM(), {}); part(g, hollowArch(1.98, 1.6, 5.48, 1.26, 'ruinin'), M('stone', 'slate'), {});
  for (const s of [-1, 1]) { part(g, roundedBox(1.16, 0.42, 1.5, 0.06), ancientM(), { p: [s * 2.1, 0.12, 0] }); part(g, roundedBox(1.06, 0.2, 1.4, 0.05), M('stone', 'slate'), { p: [s * 2.1, 3.5, 0] }); }
  part(g, roundedBox(0.62, 0.95, 1.44, 0.08), ancientM(), { p: [0, 5.55, 0] }); for (const s of [-1, 1]) part(g, roundedBox(0.3, 0.3, 0.08, 0.04), runeM(), { p: [0, 5.6, s * 0.73], r: [0, 0, Math.PI / 4] });
};
P.gate = (g, c) => { part(g, roundedBox(9, 8, 1.5, 0.4), ancientM(), { p: [0, 4, -0.2] }); const door = group(g, { name: 'door', p: [0, 0, 0.45] }); door.userData.keep = true; part(door, arch(4.2, 5.8, 0.4, 'gatedoor'), M('stone', 'midnight')); const ring = part(door, torus(1.0, 0.12, 10, 32), glowM(c.lit ? 'glow' : 'slate', 'gate'), { p: [0, 3.0, 0.25] }); for (let i = 0; i < 6; i++) part(door, roundedBox(0.12, 0.55, 0.1, 0.04), runeM(), { p: [Math.sin(i * 1.047) * 1.5, 3 + Math.cos(i * 1.047) * 1.5, 0.22], r: [0, 0, -i * 1.047] }); for (const s of [-1, 1]) part(g, roundedBox(1.0, 9, 2, 0.3), M('stone', 'lilac'), { p: [s * 4.9, 4.5, 0] }); part(g, roundedBox(11, 1.2, 2.2, 0.35), M('stone', 'lilac'), { p: [0, 8.6, 0] }); };
P.plate = (g, c) => { part(g, cyl(0.9, 1.0, 0.2, 24), ancientM(), { p: [0, 0.1, 0] }); const top = part(g, cyl(0.7, 0.7, 0.12, 24), runeM(), { p: [0, 0.24, 0], name: 'top' }); top.userData.keep = true; };
P.lever = (g) => { part(g, roundedBox(0.8, 0.8, 0.6, 0.15), ancientM(), { p: [0, 0.4, 0] }); const arm = group(g, { p: [0, 0.8, 0], name: 'arm' }); arm.userData.keep = true; part(arm, cyl(0.06, 0.06, 0.9, 8), M('brass'), { p: [0, 0.45, 0] }); part(arm, sphere(0.14), runeM(), { p: [0, 0.92, 0] }); arm.rotation.z = 0.6; };
P.terminal = (g) => { part(g, lathe([[0.7, 0], [0.5, 0.3], [0.4, 1.0], [0.6, 1.2], [0.001, 1.25]], 8, 'term'), ancientM()); part(g, roundedBox(0.8, 0.5, 0.08, 0.06), runeM(), { p: [0, 1.25, 0.2], r: [-0.6, 0, 0] }); };
P.block = (g, c) => { part(g, roundedBox(1.4, 1.4, 1.4, 0.25), M('ceramic', c.color || 'lilac'), { p: [0, 0.7, 0] }); for (let i = 0; i < 4; i++) part(g, roundedBox(0.6, 0.6, 0.04, 0.1), runeM(), { p: [Math.sin(i * Math.PI / 2) * 0.71, 0.7, Math.cos(i * Math.PI / 2) * 0.71], r: [0, i * Math.PI / 2, 0] }); };
P.mural = (g) => { part(g, roundedBox(4, 3, 0.4, 0.15), ancientM(), { p: [0, 1.5, 0] }); for (let i = 0; i < 5; i++) part(g, torus(0.25 + i * 0.22, 0.04, 6, 28), runeM(), { p: [0, 1.6, 0.22] }); for (let i = 0; i < 3; i++) part(g, sphere(0.15), runeM(), { p: [-1.3 + i * 1.3, 0.5, 0.22] }); };
P.tablet = (g) => { part(g, roundedBox(1.6, 2.2, 0.35, 0.15), M('stone', 'slate'), { p: [0, 1.1, 0], r: [-0.1, 0, 0.05] }); for (let i = 0; i < 6; i++) part(g, roundedBox(1.1 - (i % 3) * 0.2, 0.08, 0.04, 0.03), runeM(), { p: [0, 0.5 + i * 0.3, 0.2], r: [-0.1, 0, 0] }); };
P.sentinel = (g) => { const b = group(g, { name: 'core' }); b.userData.keep = true; part(b, sphere(0.45, 18, 14), M('enamel', 'midnight')); part(b, torus(0.5, 0.06, 8, 24), M('brass'), { r: [Math.PI / 2, 0, 0] }); part(b, sphere(0.16, 12, 10), glowM('violetGlow', 'sentinel'), { p: [0, 0.05, 0.38] }); for (let i = 0; i < 3; i++) part(b, cone(0.1, 0.4, 8), M('stone', 'lilac'), { p: [Math.sin(i * 2.09) * 0.45, -0.35, Math.cos(i * 2.09) * 0.45], r: [Math.PI + Math.cos(i * 2.09) * 0.6, 0, Math.sin(i * 2.09) * 0.6] }); };
P.chest = (g, c) => { part(g, roundedBox(1.2, 0.7, 0.8, 0.15), M('enamel', c.color || 'teal'), { p: [0, 0.35, 0] }); const lid = group(g, { p: [0, 0.7, -0.4], name: 'lid' }); lid.userData.keep = true; part(lid, dome(0.6, 0, Math.PI, 0, Math.PI, 18, 8), M('enamel', c.color || 'teal'), { p: [0, 0, 0.4], r: [0, Math.PI / 2, Math.PI / 2], s: [0.7, 1, 1] }); part(g, roundedBox(1.25, 0.1, 0.85, 0.04), M('brass'), { p: [0, 0.65, 0] }); part(g, sphere(0.08), M('brass'), { p: [0, 0.55, 0.41] }); };
P.heartLens = (g) => { part(g, sphere(0.5, 22, 16), M('glowGlass', 'glow', 'lens')); for (let i = 0; i < 3; i++) part(g, torus(0.62 + i * 0.12, 0.04, 6, 30), M('brass'), { r: [i * 0.9, i * 0.5, 0] }); };
// ---------- equipment (held) ----------
P.tuner = (g) => { part(g, capsule(0.035, 0.22, 3, 8), M('darkMetal')); part(g, cyl(0.07, 0.05, 0.2, 12), M('brass'), { p: [0, 0.2, 0] }); part(g, sphere(0.07, 12, 10), glowM('glow', 'tool'), { p: [0, 0.33, 0] }); part(g, torus(0.09, 0.015, 6, 16), M('brass'), { p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }); };
P.scanner = (g) => { part(g, capsule(0.035, 0.15, 3, 8), M('darkMetal')); part(g, roundedBox(0.22, 0.16, 0.08, 0.03), M('enamel', 'mustard'), { p: [0, 0.17, 0] }); part(g, cyl(0.06, 0.06, 0.02, 14), glowM('glow', 'tool'), { p: [0, 0.18, 0.045], r: [Math.PI / 2, 0, 0] }); };
P.umbrella = (g, c) => { part(g, cyl(0.018, 0.018, 1.25, 6), M('darkMetal'), { p: [0, 0.62, 0] }); part(g, dome(0.62, 0, Math.PI * 2, 0, Math.PI / 2.6, 16, 6), twoSided(M('enamel', c.color || 'terracotta')), { p: [0, 1.06, 0], s: [1, 0.55, 1] }); part(g, sphere(0.035, 8, 6), M('brass'), { p: [0, 1.32, 0] }); part(g, torus(0.05, 0.016, 5, 10, Math.PI), M('wood', 'clay'), { p: [0.05, 0.0, 0] }); };
P.rod = (g) => { part(g, cyl(0.012, 0.028, 1.8, 6), M('wood', 'clay'), { p: [0, 0.75, 0] }); part(g, capsule(0.035, 0.22, 3, 8), M('ceramic', 'teal'), { p: [0, -0.02, 0] }); part(g, cyl(0.05, 0.05, 0.05, 12), M('brass'), { p: [0.05, 0.12, 0], r: [0, 0, Math.PI / 2] }); };
P.bobber = (g) => { part(g, sphere(0.09, 12, 8), M('enamel', 'terracotta'), { p: [0, 0.03, 0], cast: false }); part(g, dome(0.092, 0, Math.PI * 2, 0, Math.PI / 2, 12, 6), M('enamel', 'cream'), { p: [0, 0.035, 0], cast: false }); };
P.wrench = (g) => { part(g, roundedBox(0.06, 0.4, 0.03, 0.012), M('brass'), { p: [0, 0.1, 0] }); part(g, torus(0.06, 0.022, 6, 12, 4.6), M('brass'), { p: [0, 0.34, 0], r: [0, 0, 0.9] }); part(g, capsule(0.04, 0.12, 3, 8), M('ceramic', 'terracotta'), { p: [0, -0.06, 0] }); };
P.spade = (g) => { part(g, cyl(0.02, 0.022, 0.9, 6), M('wood', 'clay'), { p: [0, 0.3, 0] }); part(g, roundedBox(0.16, 0.06, 0.03, 0.012), M('ceramic', 'teal'), { p: [0, 0.78, 0] }); part(g, roundedBox(0.18, 0.24, 0.02, 0.04), M('brass'), { p: [0, -0.2, 0] }); };
P.lens = (g) => { part(g, roundedBox(0.24, 0.15, 0.1, 0.04), M('enamel', 'midnight')); part(g, cyl(0.06, 0.06, 0.08, 14), M('glass', 'sky'), { p: [0, 0, 0.08], r: [Math.PI / 2, 0, 0] }); part(g, torus(0.06, 0.015, 6, 14), M('brass'), { p: [0, 0, 0.12] }); };
P.songCrystal = (g) => { part(g, lathe([[0.001, 0], [0.22, 0.25], [0.18, 0.6], [0.001, 0.85]], 6, 'songcrystal'), glowM('glow', 'songcrystal')); part(g, torus(0.2, 0.025, 6, 18), M('brass'), { p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }); };
P.glider = (g) => { part(g, cyl(0.02, 0.02, 1.0, 8), M('brass'), { r: [0, 0, Math.PI / 2] }); const w = part(g, sphere(1, 20, 8), M('frosted', 'butter'), { p: [0, 0.5, -0.1], s: [1.3, 0.12, 0.6] }); for (const s of [-1, 1]) part(g, cyl(0.01, 0.01, 0.6, 4), M('darkMetal'), { p: [s * 0.45, 0.25, 0], r: [0, 0, s * 0.5] }); };
P.cargoBox = (g, c) => { part(g, roundedBox(0.55, 0.45, 0.45, 0.08), M('wood', 'sand')); part(g, roundedBox(0.57, 0.08, 0.47, 0.03), M('enamel', c.color || 'terracotta')); };

P.hammock = (g, c) => { // two posts and a striped cloth slung between them; the cloth group sways (sim/yard.js)
  const wood = M('wood', c.wood || 'clay');
  for (const sx of [-1.75, 1.75]) { part(g, cyl(0.08, 0.1, 1.9, 8), wood, { p: [sx, 0.95, 0] }); part(g, sphere(0.1, 8, 6), wood, { p: [sx, 1.92, 0] }); }
  const bed = group(g, { p: [0, 1.55, 0] }); bed.name = 'bed';
  const N = 9, cols = [c.color || 'coral', 'cream'];
  for (let i = 0; i < N; i++) { const t = (i + 0.5) / N - 0.5, x = t * 2.9, y = -0.75 + (t * 2) ** 2 * 0.62, x2 = ((i + 1.5) / N - 0.5) * 2.9, y2 = -0.75 + ((x2 / 2.9) * 2) ** 2 * 0.62; part(bed, roundedBox(2.9 / N + 0.04, 0.05, 0.85, 0.02), M('enamel', cols[i % 2]), { p: [x, y, 0], r: [0, 0, Math.atan2(y2 - y, x2 - x) * (i < N / 2 ? 1 : 1)] }); }
  for (const sx of [-1, 1]) part(bed, cyl(0.012, 0.012, 0.5, 4), M('darkMetal'), { p: [sx * 1.6, -0.12, 0], r: [0, 0, sx * 0.9] });
  mergeProp(bed);
};
P.liftEnd = () => {}; // an empty hand-hold: the thing being carried is placed by sim/moving.js
export const PROP_TYPES = Object.keys(P);
// ---------- task props (held while working odd jobs, pastimes and crafts; origin = the grip, +Y = out of the fist) ----------
P.broom = (g) => {
  part(g, cyl(0.022, 0.022, 1.45, 7), M('wood', 'honey'), { p: [0, -0.38, 0] });
  part(g, cyl(0.035, 0.035, 0.06, 10), M('brass'), { p: [0, -1.08, 0] });
  part(g, lathe([[0.03, 0], [0.11, 0.06], [0.15, 0.3], [0.001, 0.3]], 12, 'broomhead'), M('wood', 'sand'), { p: [0, -1.1, 0], r: [Math.PI, 0, 0], s: [1, 1, 0.45] });
  part(g, torus(0.08, 0.012, 5, 14), M('enamel', 'coral'), { p: [0, -1.17, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.45, 1] });
};
P.wateringCan = (g) => {
  part(g, torus(0.07, 0.016, 6, 14, Math.PI), M('enamel', 'teal'), { r: [0, Math.PI / 2, 0] });
  part(g, cyl(0.12, 0.13, 0.2, 16), M('enamel', 'teal'), { p: [0, -0.17, 0] });
  part(g, cyl(0.122, 0.122, 0.025, 16), M('brass'), { p: [0, -0.08, 0] });
  part(g, cyl(0.016, 0.026, 0.3, 8), M('enamel', 'teal'), { p: [0, -0.13, 0.22], r: [-1.0, 0, 0] });
  part(g, cyl(0.045, 0.02, 0.05, 10), M('brass'), { p: [0, -0.05, 0.35], r: [-1.0, 0, 0] });
};
P.newspaper = (g) => {
  part(g, cyl(0.045, 0.045, 0.3, 12), M('porcelain', 'cream'), { p: [0, 0.06, 0] });
  for (const y of [-0.03, 0.15]) part(g, torus(0.047, 0.008, 4, 12), M('wood', 'rust'), { p: [0, y, 0], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.046, 0.046, 0.08, 12, true), M('ink'), { p: [0, 0.06, 0] });
};
P.cloth = (g) => { part(g, roundedBox(0.16, 0.05, 0.13, 0.025), M('ceramic', 'sky'), { p: [0, 0.03, 0] }); part(g, roundedBox(0.1, 0.02, 0.06, 0.01), M('ceramic', 'cream'), { p: [0.02, 0.06, 0.01] }); };
P.brush = (g) => {
  part(g, cyl(0.011, 0.016, 0.34, 6), M('wood', 'rust'), { p: [0, 0.08, 0] });
  part(g, cyl(0.017, 0.017, 0.04, 8), M('brass'), { p: [0, 0.27, 0] });
  part(g, cone(0.018, 0.06, 8), M('enamel', 'coral'), { p: [0, 0.32, 0] });
};
P.paperLantern = (g) => { part(g, sphere(0.15, 16, 12), glowM('ember', 'paperlantern'), { s: [1, 1.25, 1], cast: false }); for (const y of [-0.18, 0.18]) part(g, cyl(0.075, 0.075, 0.02, 16), M('brass'), { p: [0, y, 0], cast: false }); for (const y of [-0.08, 0, 0.08]) part(g, torus(Math.sqrt(1 - (y / 0.19) ** 2) * 0.151, 0.004, 4, 24), M('ceramic', 'cream'), { p: [0, y, 0], r: [Math.PI / 2, 0, 0], cast: false }); };
P.cookPot = (g, c) => { part(g, lathe([[0.001, 0], [0.13, 0], [0.155, 0.04], [0.15, 0.17], [0.165, 0.18], [0.15, 0.185], [0.14, 0.13], [0.001, 0.13]], 24, 'cookpot'), M('enamel', c.color || 'terracotta')); part(g, cyl(0.138, 0.138, 0.006, 22), M('ceramic', '#B9743A'), { p: [0, 0.145, 0], cast: false }); for (const [x, z, k] of [[0.05, 0.03, 'coral'], [-0.06, 0.02, 'moss'], [0.0, -0.07, 'butter'], [0.02, 0.08, 'moss']]) part(g, sphere(0.022, 8, 6), M('ceramic', k), { p: [x, 0.15, z], s: [1, 0.6, 1], cast: false }); for (const s of [-1, 1]) part(g, torus(0.032, 0.009, 6, 12), M('brass'), { p: [s * 0.175, 0.13, 0] }); };
P.spoon = (g) => { part(g, cyl(0.009, 0.011, 0.34, 7), M('wood', 'honey'), { p: [0, 0.12, 0] }); part(g, sphere(0.032, 10, 8), M('wood', 'honey'), { p: [0, 0.3, 0], s: [1, 1.3, 0.5] }); };
P.bowl = (g) => { part(g, lathe([[0.001, 0], [0.045, 0], [0.09, 0.055], [0.084, 0.058], [0.04, 0.014], [0.001, 0.014]], 22, 'bowl'), M('porcelain', 'cream'), { p: [0, -0.02, 0.04] }); part(g, cyl(0.076, 0.07, 0.006, 20), M('ceramic', '#B9743A'), { p: [0, 0.024, 0.04], cast: false }); };
P.book = (g) => { for (const s of [-1, 1]) { part(g, roundedBox(0.15, 0.014, 0.22, 0.005, 1), M('ceramic', 'plum'), { p: [s * 0.076, 0.01, 0], r: [0, 0, s * 0.2] }); part(g, roundedBox(0.138, 0.022, 0.205, 0.006, 1), M('porcelain', 'cream'), { p: [s * 0.074, 0.026, 0], r: [0, 0, s * 0.2], cast: false }); for (let i = 0; i < 6; i++) part(g, roundedBox(0.095, 0.002, 0.005, 0.0008, 1), M('ink'), { p: [s * 0.072, 0.0385, -0.07 + i * 0.027], r: [0, 0, s * 0.2], cast: false }); } };
P.mug = (g) => { part(g, lathe([[0.001, 0], [0.036, 0], [0.042, 0.02], [0.044, 0.09], [0.038, 0.09], [0.036, 0.012], [0.001, 0.012]], 18, 'mug'), M('porcelain', 'white'), { p: [0, -0.03, 0.03] }); part(g, torus(0.043, 0.004, 5, 18), M('ceramic', 'teal'), { p: [0, 0.035, 0.03], r: [Math.PI / 2, 0, 0], cast: false }); part(g, cyl(0.037, 0.037, 0.004, 16), M('ceramic', '#6B4430'), { p: [0, 0.045, 0.03], cast: false }); part(g, torus(0.024, 0.006, 6, 14), M('porcelain', 'white'), { p: [0.05, 0.015, 0.03], cast: false }); };
P.notebook = (g) => { for (const s of [-1, 1]) { part(g, roundedBox(0.13, 0.014, 0.19, 0.005, 1), M('ceramic', 'rust'), { p: [s * 0.066, 0.01, 0.03], r: [0, 0, s * 0.12] }); part(g, roundedBox(0.118, 0.012, 0.175, 0.004, 1), M('porcelain', 'cream'), { p: [s * 0.064, 0.021, 0.03], r: [0, 0, s * 0.12], cast: false }); for (let i = 0; i < 4; i++) part(g, roundedBox(0.08, 0.002, 0.006, 0.0008, 1), M('ink'), { p: [s * 0.064, 0.029 + Math.abs(s) * 0.0, -0.03 + i * 0.035], r: [0, 0, s * 0.12], cast: false }); } };
P.tray = (g) => { part(g, cyl(0.2, 0.18, 0.02, 24), M('brass'), {}); for (const [x, z] of [[-0.08, 0.04], [0.07, -0.05]]) { part(g, cyl(0.036, 0.03, 0.07, 14), M('porcelain', 'white'), { p: [x, 0.05, z] }); part(g, cyl(0.03, 0.03, 0.004, 12), M('ceramic', '#6B4430'), { p: [x, 0.086, z], cast: false }); } part(g, sphere(0.05, 12, 8), M('ceramic', 'honey'), { p: [0.07, 0.035, 0.08], s: [1, 0.6, 1] }); };
P.loaves = (g) => { part(g, lathe([[0.001, 0], [0.17, 0], [0.22, 0.12], [0.2, 0.12], [0.16, 0.02], [0.001, 0.02]], 22, 'basket'), M('wicker', 'honey')); for (let i = 0; i < 5; i++) { const a = i * 1.26; part(g, capsule(0.05, 0.1, 4, 10), M('ceramic', i % 2 ? '#C98A45' : '#DDA458'), { p: [Math.cos(a) * 0.09, 0.14, Math.sin(a) * 0.09], r: [Math.PI / 2, a, 0.2] }); } };
P.parcelBox = (g) => { part(g, roundedBox(0.36, 0.26, 0.28, 0.02), M('ceramic', 'sand'), { p: [0, 0.05, 0] }); part(g, roundedBox(0.37, 0.27, 0.035, 0.008), M('ceramic', 'terracotta'), { p: [0, 0.05, 0] }); part(g, roundedBox(0.035, 0.27, 0.29, 0.008), M('ceramic', 'terracotta'), { p: [0, 0.05, 0] }); part(g, torus(0.035, 0.012, 6, 12), M('ceramic', 'terracotta'), { p: [0.03, 0.2, 0], r: [0.4, 0, 0] }); };
P.palette = (g) => {
  part(g, cyl(0.11, 0.11, 0.014, 18), M('wood', 'honey'), { p: [0, 0, 0.06], r: [Math.PI / 2, 0, 0], s: [1.25, 1, 1] });
  [['coral', -0.08, 0.02], ['butter', -0.03, 0.07], ['sky', 0.04, 0.07], ['mint', 0.08, 0.03], ['cream', 0.05, -0.03]].forEach(([c, x, y]) => part(g, sphere(0.018, 8, 6), M('enamel', c), { p: [x, y, 0.07], s: [1, 1, 0.45] }));
};
P.spool = (g) => {
  part(g, cyl(0.05, 0.05, 0.2, 12), M('enamel', 'cream'), { r: [0, 0, Math.PI / 2] });
  for (const x of [-0.11, 0.11]) part(g, cyl(0.09, 0.09, 0.02, 16), M('wood', 'honey'), { p: [x, 0, 0], r: [0, 0, Math.PI / 2] });
  part(g, cyl(0.012, 0.012, 0.12, 6), M('brass'), { p: [0.16, 0.05, 0], r: [0, 0, Math.PI / 2] });
};
P.hammer = (g) => {
  part(g, cyl(0.018, 0.022, 0.32, 7), M('wood', 'honey'), { p: [0, 0.08, 0] });
  part(g, roundedBox(0.16, 0.06, 0.06, 0.015), M('darkMetal'), { p: [0, 0.25, 0] });
  part(g, roundedBox(0.04, 0.065, 0.065, 0.01), M('brass'), { p: [0.085, 0.25, 0] });
};
P.hatchet = (g) => {
  part(g, cyl(0.02, 0.024, 0.42, 7), M('wood', 'honey'), { p: [0, 0.1, 0] });
  part(g, roundedBox(0.14, 0.11, 0.025, 0.01), M('darkMetal'), { p: [0.06, 0.28, 0] });
  part(g, roundedBox(0.02, 0.12, 0.028, 0.008), M('brass'), { p: [0.13, 0.28, 0] });
};
P.parcel = (g) => {
  part(g, roundedBox(0.2, 0.16, 0.12, 0.03), M('wood', 'sand'), { p: [0, 0.1, 0] });
  part(g, roundedBox(0.205, 0.02, 0.125, 0.005), M('wood', 'rust'), { p: [0, 0.1, 0] });
  part(g, torus(0.03, 0.006, 4, 10), M('wood', 'rust'), { p: [0, 0.19, 0], r: [0, Math.PI / 2, 0] });
};
P.honeyJar = (g) => {
  part(g, cyl(0.065, 0.07, 0.14, 12), M('glass', 'honey'), { p: [0, 0.02, 0] });
  part(g, cyl(0.07, 0.07, 0.03, 12), M('enamel', 'coral'), { p: [0, 0.105, 0] });
  part(g, roundedBox(0.09, 0.05, 0.01, 0.005), M('porcelain', 'cream'), { p: [0, 0.02, 0.07] });
};
// ---------- toys (build mode) ----------
P.bouncePad = (g, c) => {
  part(g, cyl(0.95, 1.05, 0.22, 28), M('enamel', 'midnight'), { p: [0, 0.11, 0] });
  part(g, torus(0.92, 0.07, 8, 32), M('brass'), { p: [0, 0.22, 0], r: [Math.PI / 2, 0, 0] });
  part(g, cyl(0.84, 0.84, 0.06, 28), M('enamel', c.color || 'coral'), { p: [0, 0.24, 0], name: 'pad' });
  for (let i = 0; i < 3; i++) part(g, torus(0.24 + i * 0.2, 0.025, 6, 24), M('enamel', 'cream'), { p: [0, 0.275, 0], r: [Math.PI / 2, 0, 0], cast: false });
};
P.ramp = (g, c) => {
  const L = 4.2, W = 2.6, Hh = 1.25, sh = new THREE.Shape([new THREE.Vector2(-L / 2, 0), new THREE.Vector2(L / 2, 0), new THREE.Vector2(L / 2, Hh), new THREE.Vector2(L / 2 - 0.25, Hh)]);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }); geo.translate(0, 0, -W / 2); geo.rotateY(-Math.PI / 2); geo.computeVertexNormals();
  part(g, geo, M('wood', c.color || 'sand'));
  for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, z = -L / 2 + t * (L - 0.25); part(g, roundedBox(W + 0.06, 0.05, 0.12, 0.02), M('enamel', i % 2 ? 'mustard' : 'ink'), { p: [0, t * Hh + 0.03, z], r: [-Math.atan2(Hh, L - 0.25), 0, 0], cast: false }); }
  for (const s of [-1, 1]) part(g, roundedBox(0.08, Hh + 0.1, 0.08, 0.02), M('enamel', 'terracotta'), { p: [s * (W / 2 + 0.02), Hh / 2, L / 2 - 0.12] });
};
P.campfire = (g) => {
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9; part(g, sphere(0.2, 8, 6), M('stone', i % 3 ? 'stone' : 'slate'), { p: [Math.cos(a) * 0.72, 0.1, Math.sin(a) * 0.72], s: [1.2, 0.7, 1] }); }
  for (let i = 0; i < 4; i++) part(g, cyl(0.07, 0.08, 1.0, 8), M('wood', i % 2 ? 'rust' : 'clay'), { p: [0, 0.22, 0], r: [Math.PI / 2 - 0.35, i * Math.PI / 2, 0] });
  part(g, cyl(0.42, 0.5, 0.05, 16), M('emissive', 'ember', 'coal'), { p: [0, 0.04, 0], cast: false });
  const fl = group(g, { p: [0, 0.2, 0] }); fl.name = 'flames';
  part(fl, cone(0.32, 0.9, 10), M('emissive', 'ember', 'fire'), { p: [0, 0.45, 0], cast: false });
  part(fl, cone(0.2, 0.62, 8), M('emissive', 'butter', 'fire'), { p: [0.06, 0.34, 0.04], cast: false });
  part(fl, cone(0.16, 0.5, 8), M('emissive', 'coral', 'fire'), { p: [-0.12, 0.28, -0.06], cast: false });
  for (const s of [-1, 1]) part(g, roundedBox(1.3, 0.3, 0.38, 0.12), M('wood', 'clay'), { p: [s * 1.55, 0.2, 0], r: [0, Math.PI / 2, 0] });
};
P.birdFeeder = (g) => {
  part(g, cyl(0.05, 0.06, 1.6, 8), M('wood', 'clay'), { p: [0, 0.8, 0] });
  part(g, cyl(0.42, 0.38, 0.06, 16), M('wood', 'sand'), { p: [0, 1.6, 0] });
  part(g, torus(0.4, 0.03, 6, 20), M('wood', 'clay'), { p: [0, 1.64, 0], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; part(g, cyl(0.02, 0.02, 0.5, 5), M('wood', 'clay'), { p: [Math.cos(a) * 0.32, 1.86, Math.sin(a) * 0.32] }); }
  part(g, cone(0.6, 0.32, 4), M('enamel', 'teal'), { p: [0, 2.24, 0], r: [0, Math.PI / 4, 0] });
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.08 + (i % 5) * 0.05; part(g, sphere(0.035, 5, 4), M('ceramic', i % 2 ? 'butter' : 'honey'), { p: [Math.cos(a) * r, 1.66, Math.sin(a) * r], cast: false }); }
};
P.fireworks = (g) => {
  part(g, roundedBox(1.1, 0.5, 0.8, 0.08), M('wood', 'sand'), { p: [0, 0.25, 0] });
  part(g, roundedBox(1.14, 0.08, 0.84, 0.04), M('enamel', 'terracotta'), { p: [0, 0.4, 0] });
  const cols = ['coral', 'teal', 'mustard', 'lilac', 'sky', 'rose'];
  for (let i = 0; i < 6; i++) { const x = -0.33 + (i % 3) * 0.33, z = i < 3 ? -0.18 : 0.18; part(g, cyl(0.09, 0.09, 0.55, 10), M('enamel', cols[i]), { p: [x, 0.7, z] }); part(g, cone(0.1, 0.16, 10), M('enamel', 'cream'), { p: [x, 1.05, z] }); }
  part(g, cyl(0.015, 0.015, 0.3, 4), M('darkMetal'), { p: [0.56, 0.35, 0.3], r: [0, 0, -0.6] });
};
P.ball = (g, c) => {
  part(g, sphere(0.45, 20, 14), M('enamel', c.color || 'cream'));
  for (let i = 0; i < 3; i++) part(g, torus(0.452, 0.028, 6, 32), M('enamel', i === 1 ? 'coral' : 'teal'), { r: [i === 0 ? Math.PI / 2 : 0, i === 2 ? Math.PI / 2 : 0, 0], cast: false });
};
P.goal = (g, c) => {
  const W = 4.4, Hh = 2.2, D = 1.6, m = M('enamel', c.color || 'cream');
  for (const s of [-1, 1]) { part(g, cyl(0.08, 0.08, Hh, 10), m, { p: [s * W / 2, Hh / 2, 0] }); part(g, cyl(0.05, 0.05, Math.hypot(Hh, D), 8), M('enamel', 'slate'), { p: [s * W / 2, Hh / 2, -D / 2], r: [Math.atan2(D, Hh), 0, 0] }); part(g, cyl(0.04, 0.04, D, 6), M('enamel', 'slate'), { p: [s * W / 2, 0.04, -D / 2], r: [Math.PI / 2, 0, 0] }); }
  part(g, cyl(0.08, 0.08, W + 0.16, 10), m, { p: [0, Hh, 0], r: [0, 0, Math.PI / 2] });
  part(g, cyl(0.04, 0.04, W, 6), M('enamel', 'slate'), { p: [0, 0.04, -D], r: [0, 0, Math.PI / 2] });
  const net = twoSided(M('porcelain', c.net || 'white', 'net')); net.transparent = true; net.opacity = 0.5;
  part(g, new THREE.PlaneGeometry(W, Math.hypot(Hh, D), 1, 1), net, { p: [0, Hh / 2, -D / 2], r: [-Math.atan2(D, Hh), 0, 0], cast: false });
  for (const s of [-1, 1]) { const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, Hh, 0), new THREE.Vector3(0, 0, -D)]); tri.computeVertexNormals(); part(g, tri, net, { p: [s * W / 2, 0, 0], cast: false }); }
  part(g, roundedBox(W, 0.03, 0.1, 0.01), M('enamel', 'white'), { p: [0, 0.02, 0.3], cast: false });
};
P.raceRing = (g, c) => {
  for (const s of [-1, 1]) part(g, cyl(0.07, 0.09, 2.3, 8), M('brass'), { p: [s * 2.25, 1.15, 0] });
  part(g, torus(2.2, 0.16, 10, 40), M('enamel', c.color || 'teal'), { p: [0, 3.2, 0], name: 'ring' });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; part(g, sphere(0.1, 8, 6), glowM('butter', 'ring'), { p: [Math.cos(a) * 2.2, 3.2 + Math.sin(a) * 2.2, 0.16], cast: false }); }
};
// ---------- garden and town pieces for two (build mode) ----------
P.swingSeat = (g, c) => {
  const wood = M('wood', c.wood || 'clay'), paint = M('enamel', c.color || 'sage');
  for (const sx of [-1.35, 1.35]) for (const sz of [-1, 1]) part(g, cyl(0.06, 0.07, 2.45, 8), wood, { p: [sx, 1.17, sz * 0.42], r: [sz * 0.2, 0, 0] });
  part(g, cyl(0.07, 0.07, 2.9, 10), wood, { p: [0, 2.32, 0], r: [0, 0, Math.PI / 2] });
  const seat = group(g, { p: [0, 2.3, 0] }); seat.name = 'seat';
  for (const sx of [-0.85, 0.85]) part(seat, cyl(0.012, 0.012, 1.72, 4), M('darkMetal'), { p: [sx, -0.86, 0] });
  part(seat, roundedBox(1.9, 0.08, 0.5, 0.03), paint, { p: [0, -1.78, 0] });
  part(seat, roundedBox(1.9, 0.36, 0.06, 0.03), paint, { p: [0, -1.52, -0.24], r: [-0.18, 0, 0] });
  for (const sx of [-0.92, 0.92]) part(seat, roundedBox(0.06, 0.06, 0.48, 0.02), wood, { p: [sx, -1.6, 0] });
};
P.picnicTable = (g, c) => {
  const wood = M('wood', c.wood || 'honey');
  for (let i = 0; i < 4; i++) part(g, roundedBox(1.8, 0.06, 0.19, 0.02), wood, { p: [0, 0.74, -0.3 + i * 0.2] });
  for (const sz of [-0.68, 0.68]) for (let i = 0; i < 2; i++) part(g, roundedBox(1.8, 0.05, 0.14, 0.02), wood, { p: [0, 0.44, sz - 0.08 + i * 0.16] });
  for (const sx of [-0.72, 0.72]) for (const k of [-1, 1]) part(g, roundedBox(0.08, 0.95, 0.08, 0.02), M('wood', 'clay'), { p: [sx, 0.38, k * 0.36], r: [k * 0.65, 0, 0] });
  for (const sx of [-0.72, 0.72]) part(g, roundedBox(0.08, 0.06, 1.6, 0.02), M('wood', 'clay'), { p: [sx, 0.4, 0] });
  part(g, roundedBox(0.7, 0.012, 0.5, 0.005), M('ceramic', c.cloth || 'coral'), { p: [0, 0.775, 0], cast: false });
};
P.telescope = (g) => {
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3; part(g, cyl(0.025, 0.03, 1.35, 6), M('wood', 'rust'), { p: [Math.sin(a) * 0.22, 0.62, Math.cos(a) * 0.22], r: [-Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32] }); }
  part(g, sphere(0.06, 10, 8), M('brass'), { p: [0, 1.28, 0] });
  part(g, cyl(0.07, 0.09, 1.0, 16), M('brass'), { p: [0, 1.42, 0.12], r: [-1.15, 0, 0] });
  part(g, cyl(0.1, 0.1, 0.14, 16), M('enamel', 'midnight'), { p: [0, 1.62, 0.56], r: [-1.15, 0, 0] });
  part(g, cyl(0.035, 0.035, 0.12, 10), M('darkMetal'), { p: [0, 1.22, -0.33], r: [-1.15, 0, 0] });
};
P.stringLights = (g) => {
  for (const sx of [-2.2, 2.2]) { part(g, cyl(0.05, 0.06, 2.5, 8), M('wood', 'clay'), { p: [sx, 1.25, 0] }); part(g, sphere(0.07, 8, 6), M('brass'), { p: [sx, 2.52, 0] }); }
  const cols = ['butter', 'coral', 'mint', 'butter', 'lilac', 'butter', 'sky'];
  const N = 13; let prev = null;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), x = -2.2 + t * 4.4, y = 2.45 - Math.sin(t * Math.PI) * 0.45;
    if (prev) { const dx = x - prev[0], dy = y - prev[1], L = Math.hypot(dx, dy); part(g, cyl(0.008, 0.008, L, 3), M('darkMetal'), { p: [(x + prev[0]) / 2, (y + prev[1]) / 2, 0], r: [0, 0, Math.atan2(dy, dx) - Math.PI / 2], cast: false }); }
    prev = [x, y];
    if (i > 0 && i < N - 1) part(g, sphere(0.055, 8, 6), glowM(cols[i % cols.length], 'street'), { p: [x, y - 0.07, 0], s: [1, 1.3, 1], cast: false });
  }
};
P.wishingWell = (g) => {
  part(g, lathe([[0.62, 0], [0.82, 0], [0.86, 0.72], [0.78, 0.78], [0.66, 0.72], [0.62, 0.1]], 24, 'wellring'), M('stone', 'stone'));
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; part(g, roundedBox(0.34, 0.16, 0.12, 0.04), M('stone', i % 2 ? 'slate' : 'stone'), { p: [Math.sin(a) * 0.84, 0.3 + (i % 3) * 0.16, Math.cos(a) * 0.84], r: [0, a, 0] }); }
  part(g, cyl(0.64, 0.64, 0.02, 24), M('enamel', 'lagoon'), { p: [0, 0.38, 0], cast: false });
  for (const sx of [-0.78, 0.78]) part(g, roundedBox(0.1, 1.5, 0.1, 0.03), M('wood', 'clay'), { p: [sx, 1.35, 0] });
  part(g, cyl(0.05, 0.05, 1.7, 8), M('wood', 'rust'), { p: [0, 1.75, 0], r: [0, 0, Math.PI / 2] });
  part(g, cone(1.15, 0.62, 4), M('enamel', 'terracotta'), { p: [0, 2.4, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 0.75] });
  part(g, cyl(0.12, 0.1, 0.2, 10), M('wood', 'honey'), { p: [0.25, 1.2, 0] });
  part(g, cyl(0.006, 0.006, 0.5, 3), M('darkMetal'), { p: [0.25, 1.5, 0], cast: false });
};
P.gazebo = (g, c) => {
  part(g, cyl(2.35, 2.45, 0.18, 8), M('wood', 'sand'), { p: [0, 0.09, 0], r: [0, Math.PI / 8, 0] });
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; part(g, cyl(0.07, 0.08, 2.5, 8), M('enamel', 'ivory'), { p: [Math.sin(a) * 2.1, 1.43, Math.cos(a) * 2.1] }); if (i !== 0) part(g, roundedBox(1.55, 0.06, 0.06, 0.02), M('enamel', 'ivory'), { p: [Math.sin(a + TAU / 16) * 1.95, 0.85, Math.cos(a + TAU / 16) * 1.95], r: [0, a + TAU / 16 + Math.PI / 2, 0] }); }
  part(g, cone(2.85, 1.35, 8), M('enamel', c.color || 'teal'), { p: [0, 3.35, 0], r: [0, Math.PI / 8, 0] });
  part(g, cyl(2.3, 2.3, 0.12, 8), M('enamel', 'ivory'), { p: [0, 2.68, 0], r: [0, Math.PI / 8, 0] });
  part(g, sphere(0.14, 10, 8), M('brass'), { p: [0, 4.1, 0] });
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16; part(g, sphere(0.06, 8, 6), glowM('butter', 'street'), { p: [Math.sin(a) * 2.05, 2.55, Math.cos(a) * 2.05], cast: false }); }
};
P.birdbath = (g) => {
  part(g, lathe([[0.3, 0], [0.32, 0.08], [0.12, 0.2], [0.09, 0.7], [0.14, 0.82], [0.001, 0.82]], 16, 'bathstem'), M('stone', 'stone'));
  part(g, lathe([[0.001, 0.78], [0.2, 0.8], [0.5, 0.92], [0.52, 0.98], [0.46, 0.96], [0.001, 0.9]], 20, 'bathbowl'), M('stone', 'stone'));
  part(g, cyl(0.45, 0.45, 0.01, 20), M('enamel', 'sky'), { p: [0, 0.94, 0], cast: false });
};
P.steppingStones = (g) => {
  for (const [x, z, r] of [[-0.6, 0.55, 0.32], [0.15, 0.1, 0.36], [-0.25, -0.55, 0.3], [0.62, -0.4, 0.26]]) part(g, cyl(r, r * 1.05, 0.06, 10), M('stone', 'stone'), { p: [x, 0.03, z], s: [1, 1, 0.85] });
};
P.windChime = (g) => {
  part(g, cyl(0.04, 0.05, 2.1, 8), M('wood', 'clay'), { p: [0, 1.05, 0] });
  part(g, roundedBox(0.7, 0.05, 0.05, 0.02), M('wood', 'clay'), { p: [0.3, 2.05, 0] });
  const ch = group(g, { p: [0.55, 2.0, 0] }); ch.name = 'chimes';
  part(ch, cyl(0.16, 0.16, 0.03, 12), M('wood', 'honey'), { p: [0, -0.06, 0] });
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5, L = 0.32 + (i % 3) * 0.1; part(ch, cyl(0.016, 0.016, L, 6), M('brass'), { p: [Math.sin(a) * 0.11, -0.14 - L / 2, Math.cos(a) * 0.11] }); }
  part(ch, sphere(0.04, 8, 6), M('ceramic', 'coral'), { p: [0, -0.45, 0] });
};
export function createProp(type, cfg = {}) {
  const g = new THREE.Group(); g.name = type;
  (P[type] || F[type] || P.crate)(g, cfg);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });
  if (!cfg.noMerge && !NO_MERGE.has(type)) mergeProp(g);
  return g;
}
/** Draw-call diet: fold a prop's static pieces into one mesh per material. Anything named or flagged keep (lids,
 *  doors, flames, spinning cores – the parts code animates or finds by name) stays a separate object. */
const NO_MERGE = new Set(['raceRing']);
const _inv = new THREE.Matrix4(), _mm = new THREE.Matrix4();
export function mergeProp(g) {
  g.updateMatrixWorld(true); _inv.copy(g.matrixWorld).invert();
  const groups = new Map(), take = [];
  const walk = (o) => {
    for (const c of o.children) {
      if (c.name || (c.userData && Object.keys(c.userData).length)) continue; // named, animated or tagged: leave alone
      if (c.isMesh && !c.isInstancedMesh && !c.isSkinnedMesh && !Array.isArray(c.material) && c.frustumCulled !== false && !c.renderOrder && !c.morphTargetInfluences && !c.geometry.attributes.color && !c.onBeforeRender.length && c.children.length === 0) {
        const k = c.material.uuid + (c.castShadow ? 'c' : '') + (c.receiveShadow ? 'r' : '');
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(c);
      } else if (!c.isMesh && c.type === 'Group') walk(c);
    }
  };
  walk(g);
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const gs = [];
    for (const m of list) {
      let geo = m.geometry.clone();
      if (!geo.attributes.normal) geo.computeVertexNormals();
      if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      _mm.multiplyMatrices(_inv, m.matrixWorld); geo.applyMatrix4(_mm); gs.push(geo); take.push(m);
    }
    const mesh = new THREE.Mesh(mergeGeometries(gs), list[0].material); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow;
    for (const x of gs) x.dispose();
    g.add(mesh);
  }
  for (const m of take) m.parent.remove(m);
  return g;
}
