/**
 * The Heartwell: the machine that winds the city, and the tallest warm thing in it.
 *
 * Steps, a drum of engraved brass panels between copper pressure bells, a great ring gear with four
 * governors, eight ribs round a caged core, a crown wheel and a glass finial. The south face carries the
 * gauge: a big dial and two tubes of light whose level is the reserve. HEART / CORE are light slots.
 */
import * as THREE from 'three';
import { F, tint, Kit } from './kit.js';
import { shared } from './surfaces.js';
import { pipeRun } from './buildings.js';

export const HEART = 29;
const oct = (r, y0, y1) => { const p = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return [p, y0, y1]; };

export function buildHeartwell(k, movers) {
  const parts = {}, around = (n, fn, off = 0) => { for (let i = 0; i < n; i++) { const a = ((i + off) / n) * Math.PI * 2; k.at(0, 0, 0, Math.PI / 2 - a, () => fn(i, a)); } };
  k.glow = HEART;
  // two octagonal steps with rounded nosings, a brass inlay on the upper one
  for (const [r, y, h] of [[3.42, 0, 0.3], [2.82, 0.3, 0.3]]) {
    k.use(tint(F.stone, '#b3a58c')); const [p] = oct(r, 0, 0); for (let i = 0; i < 8; i++) { const a = p[i], b = p[(i + 1) % 8], n = [a[0] + b[0], 0, a[1] + b[1]], L = Math.hypot(a[0] - b[0], a[1] - b[1]); k.quad([b[0], y, b[1]], [a[0], y, a[1]], [a[0], y + h - 0.05, a[1]], [b[0], y + h - 0.05, b[1]], [[0, y + 0.02], [L, y + 0.02], [L, y + h - 0.03], [0, y + h - 0.03]], n); }
    k.use(F.slab, '#c3b69c'); k.at(0, y, 0, Math.PI / 8, () => k.lathe([[r + 0.03, h - 0.07], [r + 0.045, h - 0.045], [r + 0.03, h - 0.01], [r - 0.01, h], [r - 0.75, h], [0.1, h]], 8));
  }
  k.use(F.engraved); k.lathe([[2.62, 0.606], [2.4, 0.606]], 64, { uvs: [16, 0.24] }); k.use(F.oldbrass); for (const r of [2.63, 2.39]) k.at(0, 0.604, 0, 0, () => k.ring(r, 0.016, 64, 5), Math.PI / 2);
  k.with({ ghost: true }, () => { k.lathe([[2.1, 0.6], [2.0, 1.86], [0, 1.9]], 20); k.box(0, 1.5, 2.12, 2.4, 1.7, 0.36); for (const a of [-1, 1]) for (const s of [-1, 1]) k.cyl(a * 2.2, 0.6, s * 0.91, 0.27, 0.2, 0.8, 7); }); k.cast = false;
  // drum: iron foot, eight engraved panels, riveted bands, a lit slot in every other panel
  k.use(F.iron); k.lathe([[2.12, 0.6], [2.12, 0.68], [2.02, 0.76]], 48);
  k.use(F.engraved); k.lathe([[1.98, 0.74], [1.88, 1.74]], 64, { uvs: [12, 1] });
  k.use(F.brass); k.lathe([[2.0, 0.74], [2.08, 0.78], [2.08, 0.88], [1.98, 0.92]], 64); k.lathe([[1.9, 1.66], [2.0, 1.7], [2.0, 1.82], [1.9, 1.86], [1.2, 1.88]], 64);
  k.use(F.iron); around(32, () => { k.ball(0, 0.83, 2.08, 0.022, 4); k.ball(0, 1.76, 2.0, 0.022, 4); });
  around(8, (i) => { if (i === 2) return; k.at(0, 0, 0, 0, () => { k.use(F.copper); k.rbox(0, 1.28, 1.93, 0.13, 0.92, 0.14, 0.03); k.use(F.brass); for (const y of [0.95, 1.6]) k.at(0, y, 2.0, 0, () => k.lathe([[0.045, 0], [0.03, 0.03], [0, 0.035]], 6), Math.PI / 2); }); }, 0.5);
  around(8, (i) => { if (i === 2) return; k.use(tint(F.paint, '#ff9a3c', { r: 0.3 })); k.with({ lit: 200, cast: false }, () => k.at(0, 1.28, 1.965, 0, () => { for (const x of [-0.2, 0, 0.2]) k.box(x, 0, 0, 0.07, 0.46, 0.03, 'lrtbf'); }, -0.1)); k.use(F.oldbrass); k.at(0, 1.28, 1.955, 0, () => { for (const x of [-0.3, -0.1, 0.1, 0.3]) k.rbox(x, 0, 0.012, 0.05, 0.56, 0.06, 0.012, true); for (const y of [-0.27, 0.27]) k.rbox(0, y, 0.014, 0.66, 0.05, 0.07, 0.012, true); }, -0.1); });
  // copper pressure bells on the upper step, each with its valve and little dial
  around(8, (i) => { if (![0, 3, 4, 7].includes(i)) return; k.at(0, 0.6, 2.38, 0, () => {
    k.use(F.iron); k.lathe([[0.3, 0], [0.3, 0.07], [0.24, 0.1]], 16); k.use(F.copper); k.lathe([[0.24, 0.08], [0.255, 0.2], [0.25, 0.62], [0.2, 0.78], [0.1, 0.86], [0.05, 0.88]], 18); k.use(F.brass); for (const y of [0.18, 0.62]) k.lathe([[0.262, y], [0.272, y + 0.02], [0.262, y + 0.05]], 18); k.lathe([[0.06, 0.86], [0.06, 0.98], [0.09, 1.0], [0, 1.02]], 10);
    k.at(0, 0.42, 0.25, 0, () => { k.use(F.brass); k.at(0, 0, 0, 0, () => k.lathe([[0.1, 0], [0.1, 0.04], [0.085, 0.05]], 14), Math.PI / 2); k.use(F.white); k.at(0, 0, 0.035, 0, () => k.lathe([[0.085, 0], [0, 0.002]], 14), Math.PI / 2); k.use(F.black); k.box(0.015, 0.018, 0.042, 0.008, 0.06, 0.004, 'f'); });
    k.use(F.iron); k.at(0, 1.05, 0, 0, () => { k.ring(0.1, 0.014, 16, 5); for (let q = 0; q < 3; q++) k.at(0, 0, 0, 0, () => k.box(0, 0, 0, 0.2, 0.014, 0.014, 'tbfk'), 0, q * Math.PI / 3); }, Math.PI / 2);
    pipeRun(k, [[0.2, 0.55, 0], [0.42, 0.55, -0.02], [0.42, 0.9, -0.1], [0.42, 0.9, -0.55]], 0.04, F.brass);
  }); }, 0.5);
  // the great ring gear, lying flat on the drum, and four pinions that take its turn
  k.at(0, 1.98, 0, 0, () => {
    const ring = parts.ring = movers.gear(k, [0, 0, 0], 1.6, 50, 0.12, F.brass, { spin: 0.16, group: 'heart', spokes: 8, rimW: 0.2, hub: 0.5, extra: (q) => { for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; q.use(F.copper); q.at(Math.cos(a) * 1.38, Math.sin(a) * 1.38, 0.06, 0, () => q.lathe([[0.06, 0], [0.05, 0.03], [0, 0.04]], 8), Math.PI / 2); } } });
    for (let i = 0; i < 4; i++) movers.gear(k, ring, 0.384, 12, 0.18, i % 2 ? F.copper : F.oldbrass, { dir: (i + 0.5) * Math.PI / 2, group: 'heart', spokes: 4, extra: (q) => {
      // shaft down to the step, and a governor whose weights ride above
      q.use(F.steel); q.at(0, 0, 0, 0, () => { q.lathe([[0.045, -0.14], [0.045, 0.5]], 10); q.use(F.brass); q.lathe([[0.13, -0.14], [0.13, -0.1], [0.05, -0.06]], 10); q.lathe([[0.07, 0.46], [0.07, 0.54], [0, 0.58]], 10); for (const s of [-1, 1]) { q.use(F.iron); q.tube([[s * 0.05, 0.5, 0], [s * 0.2, 0.3, 0]], 0.012, 5); q.tube([[s * 0.2, 0.3, 0], [s * 0.05, 0.16, 0]], 0.01, 5); q.use(F.brass); q.ball(s * 0.21, 0.29, 0, 0.055, 10); } }, Math.PI / 2);
    } });
  }, -Math.PI / 2);
  // hub under the core: stacked collars and a coil round it
  k.use(F.oldbrass); k.lathe([[0.62, 1.9], [0.56, 2.05], [0.4, 2.12], [0.34, 2.3], [0.52, 2.36], [0.5, 2.44], [0.3, 2.5], [0.24, 2.62]], 24); k.use(F.copper); { const p = []; for (let i = 0; i <= 70; i++) { const a = i / 70 * Math.PI * 8; p.push([Math.cos(a) * 0.45, 2.1 + i / 70 * 0.28, Math.sin(a) * 0.45]); } k.tube(p, 0.024, 6); }
  k.cast = true;
  // ribs: tapered, collared, with a brass bead between
  around(8, (i) => {
    const pts = [[1.72, 1.84], [2.02, 2.35], [2.12, 3.05], [2.02, 3.85], [1.66, 4.75], [1.1, 5.45], [0.52, 5.92]].map(([r, y]) => [0, y, r]);
    k.use(F.brass); k.tube(pts, [0.115, 0.1, 0.09, 0.085, 0.08, 0.075, 0.085], 8, { smooth: 4 });
    k.use(F.oldbrass); k.rbox(0, 1.9, 1.74, 0.34, 0.12, 0.3, 0.03); for (const j of [2, 3, 4]) { const p = pts[j], q = pts[j + 1], a = Math.atan2(q[2] - p[2], q[1] - p[1]); k.at(0, p[1], p[2], 0, () => { k.lathe([[0.1, -0.07], [0.135, -0.05], [0.135, 0.05], [0.1, 0.07]], 9); }, a); }
  }, 0.5);
  // hoops tie the ribs together
  k.use(F.engraved); k.lathe([[2.02, 3.0], [2.05, 3.0], [2.05, 3.14], [2.02, 3.14]], 64, { uvs: [12, 0.4] }); k.lathe([[2.02, 3.14], [2.02, 3.0]], 64, { uvs: [12, 0.4] }); k.use(F.brass); k.at(0, 4.75, 0, 0, () => k.ring(1.58, 0.045, 64, 7), Math.PI / 2);
  // crown: collar, slow wheel, a glass finial that burns while the city does
  k.use(F.iron); k.lathe([[0.42, 5.78], [0.64, 5.86], [0.64, 5.98], [0.5, 6.04]], 28); k.use(F.brass); k.lathe([[0.5, 6.04], [0.56, 6.1], [0.5, 6.18], [0.3, 6.22]], 28);
  k.at(0, 6.32, 0, 0, () => { movers.gear(k, [0, 0, 0], 0.72, 28, 0.09, F.brass, { spin: -0.5, group: 'heart', spokes: 6, rimW: 0.1 }); }, -Math.PI / 2);
  k.use(F.oldbrass); k.lathe([[0.12, 6.2], [0.12, 6.5], [0.26, 6.56], [0.24, 6.62]], 18); k.use(tint(F.paint, '#ffb347', { r: 0.15 })); k.with({ lit: 255 }, () => k.lathe([[0.16, 6.62], [0.22, 6.8], [0.2, 7.02], [0.1, 7.2]], 16)); k.use(F.brass); around(6, () => k.tube([[0, 6.6, 0.25], [0, 6.82, 0.29], [0, 7.05, 0.24], [0, 7.24, 0.1]], 0.02, 5, { smooth: 2 })); k.lathe([[0.13, 7.2], [0.15, 7.24], [0.07, 7.32], [0.05, 7.42], [0.09, 7.5], [0.05, 7.6], [0.015, 8.1]], 12);
  // the gimbals: three nested engraved hoops
  k.at(0, 3.55, 0, 0, () => {
    const hoop = (q, r, w, t, fin) => { q.at(0, 0, 0, 0, () => { q.use(fin); q.lathe([[r - t, -w], [r, -w], [r, w], [r - t, w]], 56, { uvs: [Math.round(r * 6), w * 6] }); q.lathe([[r - t, w], [r - t, -w]], 56, { uvs: [Math.round(r * 6), w * 6] }); }, Math.PI / 2); };
    const nubs = (q, r, ax) => { q.use(F.iron); for (const s of [-1, 1]) q.ball(ax === 'x' ? s * r : 0, ax === 'y' ? s * r : 0, 0, 0.07, 9); };
    const a = movers.add(k, [0, 0, 0], 'ring', (q) => { hoop(q, 1.66, 0.075, 0.05, F.engraved); nubs(q, 1.66, 'y'); }, { axis: 'y', spin: 0.35 }), b = movers.add(k, [0, 0, 0], 'ring', (q) => { hoop(q, 1.5, 0.06, 0.045, F.copper); nubs(q, 1.52, 'x'); }, { axis: 'x', spin: 0.5, parent: a });
    movers.add(k, [0, 0, 0], 'ring', (q) => { q.at(0, 0, 0, Math.PI / 2, () => hoop(q, 1.36, 0.05, 0.04, F.brass)); nubs(q, 1.38, 'y'); }, { axis: 'y', spin: 0.7, parent: b });
    // the mainspring wound round the light
    movers.add(k, [0, 0, 0], 'ring', (q) => { q.use(F.brass); const p = [], n = 96; for (let i = 0; i <= n; i++) { const t = i / n, y = Math.cos(t * Math.PI) * 0.84, r = Math.sqrt(Math.max(0, 0.9 * 0.9 - y * y)) + 0.05, a2 = t * Math.PI * 9; p.push([Math.cos(a2) * r, y, Math.sin(a2) * r]); } q.tube(p, 0.034, 5); q.ball(0, 0.88, 0, 0.09, 10); q.ball(0, -0.88, 0, 0.09, 10); }, { axis: 'y', spin: -0.28 });
  });
  k.use(F.oldbrass); k.cyl(0, 2.6, 0, 0.1, 0.05, 0.16, 12);
  k.cast = false;
  // pipes: half-round covers over the feed to each inner lamp
  around(8, (i) => { k.with({ cast: false }, () => { k.use(F.copper); k.tube([[0, 0.72, 2.02], [0, 0.68, 2.5], [0, 0.55, 2.9], [0, 0.32, 3.15], [0, 0.12, 3.5], [0, 0.055, 3.85], [0, 0.055, 7.3]], 0.062, 8, { smooth: 2 }); k.use(F.oldbrass); for (const z of [2.45, 3.95, 5.1, 6.2, 7.1]) { const y = z < 3 ? 0.69 : 0.055; k.at(0, y, z, 0, () => k.lathe([[0.06, -0.04], [0.09, -0.04], [0.09, 0.04], [0.06, 0.04]], 10), Math.PI / 2); } k.use(F.iron); for (const z of [4.5, 5.65, 6.65]) { k.at(0, 0.0, z, Math.PI / 2, () => k.extrude([[-0.13, 0], [0.13, 0], [0.1, 0.03], [0.07, 0.1], [-0.07, 0.1], [-0.1, 0.03]], -0.035, 0.035)); } }); });

  // south face: the gauge
  k.at(0, 0, 0, 0, () => {
    k.use(F.oldbrass); k.rbox(0, 1.02, 2.12, 1.9, 0.86, 0.36, 0.05); k.use(F.engraved); k.with({ cast: false }, () => k.quad([-0.9, 0.62, 2.306], [0.9, 0.62, 2.306], [0.9, 1.4, 2.306], [-0.9, 1.4, 2.306], [[0, 0.02], [2, 0.02], [2, 0.98], [0, 0.98]]));
    k.at(0, 1.72, 2.16, 0, () => {
      k.use(F.brass); k.at(0, 0, 0, 0, () => k.lathe([[0.72, -0.3], [0.78, -0.05], [0.78, 0.06], [0.74, 0.12], [0.66, 0.12], [0.645, 0.05]], 44), Math.PI / 2); k.use(F.oldbrass); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.ball(Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.125, 0.026, 6); }
      k.use(F.dial); k.with({ lit: 70 }, () => { const n = 40, q = (t) => [0.25 + Math.cos(t) * 0.243, 0.75 + Math.sin(t) * 0.243]; for (let i = 0; i < n; i++) { const a = i / n * 6.28318, b = (i + 1) / n * 6.28318; k.tri3([0, 0, 0.06], [Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0.06], [Math.cos(b) * 0.65, Math.sin(b) * 0.65, 0.06], [[0.25, 0.75], q(a), q(b)]); } });
      parts.needle = movers.add(k, [0, 0, 0.085], 'free', (q) => { q.use(tint(F.paint, '#8c2a1c', { r: 0.4 })); q.extrude([[-0.035, -0.16], [0.035, -0.16], [0.02, 0.36], [0, 0.55], [-0.02, 0.36]], -0.006, 0.008); q.use(F.brass); q.at(0, 0, 0, 0, () => q.lathe([[0.07, 0], [0.065, 0.03], [0, 0.04]], 14), Math.PI / 2); });
    }, -0.12);
    // tubes of light: the level is the reserve, readable from the far side of the plaza
    parts.levels = [-1, 1].map((s) => { let m; k.at(s * 1.06, 1.12, 2.2, 0, () => { k.use(F.brass); k.lathe([[0.15, -0.12], [0.15, 0], [0.11, 0.05]], 14); k.lathe([[0.11, 1.5], [0.15, 1.55], [0.15, 1.63], [0.05, 1.72], [0.03, 1.85]], 14); k.use(F.oldbrass); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.52; k.tube([[Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13], [Math.cos(a) * 0.13, 1.55, Math.sin(a) * 0.13]], 0.014, 5); } for (let i = 1; i < 10; i++) k.lathe([[0.135, i * 0.15 - 0.006], [0.145, i * 0.15], [0.135, i * 0.15 + 0.006]], 12, { a0: Math.PI / 2 - (i === 5 ? 1.1 : 0.55), a1: Math.PI / 2 + (i === 5 ? 1.1 : 0.55) }); k.use(tint(F.paint, '#3a2416', { r: 0.15 })); k.lathe([[0.086, 0.02], [0.086, 1.5]], 12); m = movers.add(k, [0, 0.03, 0], 'free', (q) => { q.use(tint(F.paint, '#ff9a35', { r: 0.2 })); q.with({ lit: 255 }, () => q.lathe([[0.1, 0], [0.1, 1.46], [0, 1.46]], 14)); }); }); return m; });
  });
  k.glow = 0; k.cast = true;
  return parts;
}

/** The light itself: slow bright veins that sink and dull as the reserve goes. */
export function coreMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#2a1406', emissive: '#ff8a26', emissiveIntensity: 1.5, roughness: 0.35 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uTime: shared.uTime, uAge: shared.uAge });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vO = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vO; uniform float uTime, uAge;
float h3(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <emissivemap_fragment>', `
  { float t = uTime * mix(0.35, 0.06, uAge); vec3 q = vO * 3.2 + vec3(0.0, -t, t * 0.4); float a = n3(q + 1.7 * n3(q * 0.8 + t)), b = n3(q * 2.3 - t);
    float vein = 1.0 - abs(a * 2.0 - 1.0); vein = pow(vein, 3.0) + 0.3 * b;
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.0);
    totalEmissiveRadiance *= mix(vec3(0.75, 0.32, 0.12), vec3(1.25, 1.02, 0.62), clamp(vein * mix(1.15, 0.55, uAge), 0.0, 1.0)) * (0.55 + 0.75 * vein) + rim * 0.12; }`);
  };
  return m;
}

/** The hand-winder: its stand and its wheel as two pieces, drawn only once Brann has built it. */
export function buildWinder(mats) {
  const piece = (fn) => { const k = new Kit(); k.chunk = 'x'; fn(k); const g = k.geometry([...k.bins.values()][0]), m = new THREE.Mesh(g, mats.solid); m.castShadow = m.receiveShadow = true; return m; };
  const group = new THREE.Group(), wheel = new THREE.Group();
  group.add(piece((k) => {
    k.use(F.slab); k.rbox(0, 0.05, 0, 0.62, 0.1, 0.56, 0.02); k.use(F.iron); k.lathe([[0.24, 0.1], [0.2, 0.16], [0.13, 0.3], [0.12, 0.62], [0.17, 0.72], [0.2, 0.9], [0.2, 0.98]], 14); k.use(F.brass); k.lathe([[0.23, 0.96], [0.25, 1.0], [0.2, 1.06], [0.08, 1.12], [0.05, 1.2], [0, 1.24]], 18); k.lathe([[0.135, 0.42], [0.15, 0.45], [0.135, 0.48]], 14);
    k.at(0.02, 0.8, 0, Math.PI / 2, () => { k.at(0, 0, 0, 0, () => k.lathe([[0.1, 0], [0.1, 0.16], [0.05, 0.2]], 12), Math.PI / 2); }); k.use(F.copper); k.tube([[0, 0.7, 0.12], [0, 0.72, 0.42], [0, 0.6, 0.62], [0, 0.55, 0.9]], 0.05, 9, { smooth: 4 });
    k.use(F.oldbrass); k.at(-0.02, 0.8, 0, -Math.PI / 2, () => k.gear(0.2, 18, 0.05, { spokes: 4 }));
  }));
  wheel.add(piece((k) => { k.at(0, 0, 0, Math.PI / 2, () => { k.use(F.brass); k.gear(0.35, 20, 0.05, { spokes: 6, rimW: 0.06, hub: 0.07 }); k.use(F.wood); k.at(0, 0.28, 0.02, 0, () => { k.lathe([[0.02, 0], [0.034, 0.05], [0.036, 0.15], [0.02, 0.2], [0, 0.205]], 10); }, Math.PI / 2); }); }));
  wheel.position.set(0.24, 0.8, 0); group.add(wheel); group.position.set(0, 0, -3.78); group.visible = false;
  return { group, wheel };
}
