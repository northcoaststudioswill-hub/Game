// The Assayers at the Pairing. One man is sculpted in the hood and robe (ASSAYER, char/assay2.js) and stood eight ways, and each way of
// standing is gathered into a still figure (char/ranks.js) with a stole of its own colour; fifteen of them watch from the gallery.
// Two more, whole bodies, carry the litter. Canon gives the hood, the robe, the stole, the open book, the staff with a sun on it and
// the three who keep the score; who leans, who whispers and who has his hands up his sleeves is OURS.
import * as THREE from 'three';
import { sift, figure } from './ranks.js';

const n3 = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, at = (p, aim, up, pole) => ({ p, aim: n3(aim), up: n3(up), pole });
// a thing held, painted on to the figure
function add(g, list) {
  for (const [q, col] of list) {
    const o = q.index ? q.toNonIndexed() : q, n = o.attributes.position.count, base = g.attributes.position.count, c = new THREE.Color(col), put = (name, k, src) => { const a = g.attributes[name].array, b = new Float32Array(a.length + n * k); b.set(a); for (let i = 0; i < n * k; i++) b[a.length + i] = src(i); g.setAttribute(name, new THREE.BufferAttribute(b, k)); };
    const P = o.attributes.position.array, N = o.attributes.normal.array, C = c.toArray(); put('position', 3, i => P[i]); put('normal', 3, i => N[i]); put('color', 3, i => C[i % 3]); put('edge', 1, () => 8);
    g.setIndex([...g.index.array, ...Array.from({ length: n }, (_, i) => base + i)]);
  }
  return g;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const BOOK = (p) => { const M = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.75, 0, 0)), new THREE.Vector3(1, 1, 1)), L = []; for (const s of [-1, 1]) { L.push([box(0.17, 0.014, 0.23).rotateZ(s * 0.16).translate(s * 0.085, 0, 0).applyMatrix4(M), '#2a2438'], [box(0.155, 0.018, 0.21).rotateZ(s * 0.16).translate(s * 0.08, 0.014, 0).applyMatrix4(M), '#efe6d0']); for (let i = 0; i < 4; i++) L.push([box(0.11, 0.002, 0.006).rotateZ(s * 0.16).translate(s * 0.08, 0.0255, -0.06 + i * 0.035).applyMatrix4(M), '#7d7468']); } return L; };
const STAFF = (x, z) => { const y = 2.12, L = [[new THREE.CylinderGeometry(0.012, 0.014, 2.1, 7).translate(x, 1.05, z), '#c9ccd4'], [new THREE.TorusGeometry(0.075, 0.012, 6, 18).translate(x, y, z), '#c8973a'], [new THREE.SphereGeometry(0.034, 10, 8).translate(x, y, z), '#f3d27a']]; for (let i = 0; i < 8; i++) L.push([new THREE.ConeGeometry(0.011, 0.07, 4).translate(0, 0.115, 0).rotateZ(i * Math.PI / 4).translate(x, y, z), '#d8ab4a']); return L; };

const STOLES = { rail: '#54427e', write: '#7c3428', sleeves: '#30497e', book: '#266a66', staff: '#94803f', aside: '#44703a', chin: '#7a3f62', tall: '#5c5c62' };
export function galleryPoses(Ps) {
  const st = Ps.stand, tall = Ps.tall;
  return {
    // both hands on the rail and his weight on them, looking down at it
    rail: { ...st, hips: [0, st.hips[1], -0.05], spine: [25, 0, 0], neck: [2, 0, 0], head: [2, 0, 0], R: at([-0.24, -0.51, 0.3], [-0.1, -0.35, 1], [0, 1, 0.3], [-0.9, -0.1, -0.3]), L: at([0.24, -0.51, 0.3], [0.1, -0.35, 1], [0, 1, 0.3], [0.9, -0.1, -0.3]), gripR: 0.7, gripL: 0.7 },
    // bent to the book, the pen in his hand and the other flat on the page, his eyes come up over it
    write: { ...st, hips: [0, st.hips[1], -0.03], spine: [24, -6, 0], neck: [6, 2, 0], head: [2, 4, 0], R: at([-0.1, -0.5, 0.32], [0.25, -0.6, 0.8], [-0.7, 0.4, 0.2], [-0.9, -0.2, -0.2]), L: at([0.16, -0.5, 0.3], [-0.4, -0.25, 0.9], [0, 1, 0.2], [0.9, -0.2, -0.2]), gripR: 0.8, gripL: 0.1 },
    // each hand up the other sleeve
    sleeves: { ...tall, neck: [5, 0, 0], head: [4, 0, 0], R: at([-0.02, -0.31, 0.21], [1, 0.05, 0.1], [0, 0.2, 1], [-0.9, -0.5, 0]), L: at([0.03, -0.29, 0.25], [-1, 0.05, 0.1], [0, 0.2, 1], [0.9, -0.5, 0]), gripR: 0.5, gripL: 0.5 },
    // canon: the book held open before him
    book: { ...st, spine: [3, 0, 0], neck: [9, 0, 0], head: [8, 0, 0], R: at([-0.13, -0.28, 0.33], [0.2, 0.35, 1], [-0.2, 1, -0.3], [-0.7, -0.7, 0]), L: at([0.13, -0.28, 0.33], [-0.2, 0.35, 1], [0.2, 1, -0.3], [0.7, -0.7, 0]), gripR: 0.35, gripL: 0.35 },
    // canon: the staff, and the sun on it
    staff: { ...tall, R: at([-0.3, -0.18, 0.2], [0.5, 0.1, 0.85], [0, -1, 0], [-0.8, -0.6, 0]), gripR: 1, L: Ps.clasp.L, gripL: 0.5 },
    // leaned over to the man beside him, a hand up at the side of his mouth
    aside: { ...st, spine: [6, 14, -7], neck: [2, 12, -4], head: [2, 14, -6], L: at([0.13, 0.12, 0.2], [-0.35, 0.9, 0.1], [0.4, 0, -1], [0.8, -0.7, 0]), gripL: 0.15, R: at([-0.03, -0.36, 0.2], [0.8, -0.2, 0.2], [0, 0.2, 1], [-0.8, -0.4, 0]), gripR: 0.5 },
    // an arm across, the other elbow on it, his chin in his hand
    chin: { ...st, spine: [2, -5, 2], neck: [6, 0, 0], head: [7, 3, 4], L: at([-0.02, -0.27, 0.22], [-1, 0.1, 0.1], [0, 0.2, 1], [0.8, -0.6, 0]), gripL: 0.5, R: at([-0.06, 0.03, 0.17], [0.35, 0.9, 0], [0, 0, -1], [-0.6, -0.8, 0.2]), gripR: 0.75 },
    tall: { ...tall, head: [3, 0, 0], neck: [4, 0, 0], R: at([-0.06, -0.42, -0.2], [0.8, -0.5, -0.2], [0, 0, -1], [-0.9, -0.1, -0.5]), L: at([0.06, -0.4, -0.22], [-0.8, -0.5, -0.2], [0, 0, -1], [0.9, -0.1, -0.5]), gripR: 0.5, gripL: 0.5 },
  };
}
// c: the sculpted man, an: his animator, Ps: posesFor(c)
export function galleryFigures(c, an, Ps, { cell = 0.034 } = {}) {
  const was = c.root.visible; c.root.visible = true; c.root.position.set(0, -50, 0); c.root.rotation.set(0, 0, 0); const ground = an.rig.ground; an.rig.ground = () => -50;
  const parts = sift(c, { cell, iris: '#ffc94e', hood: true }), own = new THREE.Color(c.def.palette.stole), figs = {}, P = galleryPoses(Ps), k = new THREE.Color();
  for (const p of parts) if (p.o.name === 'head' && p.at) for (const q of p.at) q.c = q.c.map((v, i) => v * [0.86, 0.78, 0.74][i]);   /* a face is in the shade of its hood */
  const stole = parts.filter(p => p.at && [].concat(p.o.material).some(m => m.color && m.color.getHex() === own.getHex())).map(p => [p, p.at.map(q => q.c)]);
  for (const [name, pose] of Object.entries(P)) {
    k.set(STOLES[name]); for (const [p, c0] of stole) p.at.forEach((q, i) => { q.e = 8; q.c = [c0[i][0] * k.r / own.r, c0[i][1] * k.g / own.g, c0[i][2] * k.b / own.b]; });
    an.override = pose; an.force = true; an.replant?.(); an.update(1 / 60); an.update(1 / 60); const g = figure(c, parts);
    if (name === 'book') add(g, BOOK([0, 1.13, 0.42])); if (name === 'staff') add(g, STAFF(-0.33, 0.3)); figs[name] = g;
  }
  an.override = null; an.rig.ground = ground; c.root.visible = was; return figs;
}
// how a man walks with the ends of two poles in his hands: his arms long and out at his sides, his back set against the weight
export const bearing = (Ps, back) => ({ ...Ps.stand, hips: [0, Ps.stand.hips[1] - 0.015, 0], spine: [back ? 9 : 5, 0, 0], neck: [back ? 8 : 2, 0, 0], head: [back ? 9 : 2, 0, 0], R: at([-0.3, -0.55, 0.07], [0.05, -0.75, 0.65], [0.4, 0, -0.9], [-0.6, 0, -0.9]), L: at([0.3, -0.55, 0.07], [-0.05, -0.75, 0.65], [-0.4, 0, -0.9], [0.6, 0, -0.9]), gripR: 1, gripL: 1 });

// And a House with nothing to do but wait: how its cadets stand when nobody has called them to attention (OURS). The weight is on one
// leg, the feet are never side by side, and the hands have found somewhere to be. For the crowd's full bodies and the ranks behind them
export function easy(Ps) {
  const st = Ps.stand, h = st.hips[1], on = (s, k = 1) => ({ hips: [-0.035 * s * k, h - 0.012, 0], hipRot: [0, 7 * s * k, 2.4 * s * k], fR: { p: [s > 0 ? -0.09 : -0.17, 0.086, s > 0 ? -0.02 : 0.13], yaw: s > 0 ? -9 : -24 }, fL: { p: [s > 0 ? 0.17 : 0.09, 0.086, s > 0 ? 0.13 : -0.02], yaw: s > 0 ? 24 : 9 } });
  const R = (p, a, u, o) => at([-p[0], p[1], p[2]], [-a[0], a[1], a[2]], [-u[0], u[1], u[2]], [-o[0], o[1], o[2]]), L = at, downR = at([-0.24, -0.53, 0.05], [0.02, -1, 0.22], [1, 0, 0.2], [-0.5, 0, -0.9]), downL = at([0.24, -0.53, 0.05], [-0.02, -1, 0.22], [-1, 0, 0.2], [0.5, 0, -0.9]);
  const hipP = [[0.27, -0.36, 0.05], [-0.5, -0.5, 0.7], [-1, 0, 0], [1, 0, -0.5]], beltP = [[0.13, -0.4, 0.2], [-0.35, -0.85, 0.2], [0, 0.3, 1], [0.9, -0.2, -0.3]];
  return {
    shift: { ...st, ...on(1), spine: [3, -4, -2], neck: [0, -3, 0], head: [2, -5, 2], R: downR, L: L(...hipP), gripR: 0.45, gripL: 0.35 },
    hip: { ...st, ...on(-1), spine: [1, 5, 2], neck: [0, 4, 0], head: [-2, 6, -3], R: R(...hipP), L: downL, gripR: 0.35, gripL: 0.5 },
    belt: { ...st, ...on(-1, 0.6), spine: [2, 3, 1], head: [3, -8, 0], R: R(...beltP), L: L(...beltP), gripR: 0.7, gripL: 0.7 },
    folded: { ...st, ...on(1, 0.8), spine: [-2, -4, -1], neck: [2, 0, 0], head: [1, 4, 1], R: at([0.09, -0.235, 0.255], [1, 0.12, -0.05], [0, 0.4, 1], [-0.8, -0.6, 0.1]), L: at([-0.09, -0.29, 0.235], [-1, 0.16, -0.05], [0, 0.4, 1], [0.8, -0.6, 0.1]), gripR: 0.4, gripL: 0.6 },
    behind: { ...st, hips: [0, h, 0], fR: { p: [-0.15, 0.086, 0], yaw: -14 }, fL: { p: [0.15, 0.086, 0.01], yaw: 14 }, spine: [-3, 0, 0], head: [-3, 0, 0], R: at([-0.05, -0.44, -0.22], [0.75, -0.55, -0.2], [0, 0, -1], [-0.9, -0.1, -0.5]), L: at([0.05, -0.42, -0.24], [-0.75, -0.55, -0.2], [0, 0, -1], [0.9, -0.1, -0.5]), gripR: 0.5, gripL: 0.5 },
    clasped: { ...Ps.clasp, ...on(1, 0.5), spine: [3, 0, 0], head: [5, 7, 0] },
    neck: { ...st, ...on(-1, 0.8), spine: [2, 4, 2], neck: [6, 0, 0], head: [8, -6, -4], L: at([0.13, 0.13, -0.03], [-0.7, 0.35, -0.6], [0, 0, -1], [0.9, 0.3, 0.3]), R: downR, gripL: 0.35, gripR: 0.45 },
  };
}
