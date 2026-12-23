// The Assayers at the Pairing. One man is sculpted in the hood and robe (ASSAYER, char/assay2.js) and stood eight ways, and each way of
// standing is gathered into a still figure (char/ranks.js) with a stole of its own colour; fifteen of them watch from the gallery.
// Two more, whole bodies, carry the litter. Canon gives the hood, the robe, the stole, the open book, the staff with a sun on it and
// the three who keep the score; who leans, who whispers and who has his hands up his sleeves is OURS.
import * as THREE from 'three';
import { sift, figure, also } from './ranks.js';

const n3 = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, at = (p, aim, up, pole) => ({ p, aim: n3(aim), up: n3(up), pole });
// a thing held, painted on to the figure
function add(g, list) {
  for (const [q, col] of list) {
    const o = q.index ? q.toNonIndexed() : q, n = o.attributes.position.count, base = g.attributes.position.count, c = new THREE.Color(col), put = (name, k, src) => { const a = g.attributes[name].array, b = new Float32Array(a.length + n * k); b.set(a); for (let i = 0; i < n * k; i++) b[a.length + i] = src(i); g.setAttribute(name, new THREE.BufferAttribute(b, k)); };
    const P = o.attributes.position.array, N = o.attributes.normal.array, C = c.toArray(); put('position', 3, i => P[i]); put('normal', 3, i => N[i]); put('color', 3, i => C[i % 3]); put('edge', 1, () => 8); for (const k of ['posB', 'posC']) if (g.attributes[k]) put(k, 3, i => P[i]);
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
// What each of them does with himself up there, two things apiece (OURS): what is added to how he stands. Where he is holding something
// only his head moves, or it would come out of his hands. `beat`: the first of the two goes on all the time (the pen; the whisper)
const over = (p, d) => { const o = { ...p }; for (const k in d) o[k] = k === 'R' || k === 'L' ? { ...p[k], p: p[k].p.map((v, i) => v + d[k][i]) } : (p[k] || [0, 0, 0]).map((v, i) => v + d[k][i]); return o; };
const DRIFT = {
  rail: [{ neck: [4, 16, 0], head: [6, 30, 3], spine: [0, 5, 0] }, { hips: [0.045, 0, 0], spine: [6, -4, -4], neck: [6, -4, 0], head: [8, -8, -3], R: [0.02, 0.02, -0.02], L: [-0.02, 0.05, -0.02] }],
  write: [{ R: [0.07, 0.006, 0.01], head: [2, 4, 0] }, { spine: [-9, 0, 0], neck: [-6, -4, 0], head: [-12, -8, 0], R: [-0.02, 0.05, -0.02] }, { beat: 5.2, still: 0.55 }],
  sleeves: [{ neck: [0, -14, 0], head: [2, -30, -3] }, { hips: [0.03, -0.006, 0], spine: [-3, 0, 3], neck: [-6, 0, 0], head: [-9, 5, 0] }],
  book: [{ neck: [-10, 0, 0], head: [-13, 3, 0] }, { neck: [-4, 14, 0], head: [-4, 26, 3] }],
  staff: [{ neck: [2, 14, 0], head: [2, 28, 3] }, { neck: [6, -8, 0], head: [9, -14, 0] }],
  aside: [{ spine: [1, 2, -2], neck: [4, 2, 0], head: [5, 3, -1], L: [0, 0.012, 0] }, { spine: [-2, -14, 5], neck: [4, -14, 3], head: [5, -22, 5], L: [0.05, -0.2, 0.05] }, { beat: 3.4, still: 0.6 }],
  chin: [{ neck: [2, 0, -2], head: [3, 0, -5], spine: [3, 0, -1] }, { neck: [-2, 13, 0], head: [-3, 25, -3], R: [0.02, -0.05, 0.03] }],
  tall: [{ neck: [2, -15, 0], head: [2, -29, -2] }, { hips: [0.02, 0.006, 0], neck: [6, 6, 0], head: [9, 10, 0], spine: [2, 0, 0] }],
};
// c: the sculpted man, an: his animator, Ps: posesFor(c)
export function galleryFigures(c, an, Ps, { cell = 0.034 } = {}) {
  const was = c.root.visible; c.root.visible = true; c.root.position.set(0, -50, 0); c.root.rotation.set(0, 0, 0); const ground = an.rig.ground; an.rig.ground = () => -50;
  const parts = sift(c, { cell, iris: '#ffc94e', hood: true }), own = new THREE.Color(c.def.palette.stole), figs = {}, P = galleryPoses(Ps), k = new THREE.Color();
  for (const p of parts) if (p.o.name === 'head' && p.at) for (const q of p.at) q.c = q.c.map((v, i) => v * [0.86, 0.78, 0.74][i]);   /* a face is in the shade of its hood */
  const stole = parts.filter(p => p.at && [].concat(p.o.material).some(m => m.color && m.color.getHex() === own.getHex())).map(p => [p, p.at.map(q => q.c)]);
  for (const [name, pose] of Object.entries(P)) {
    k.set(STOLES[name]); for (const [p, c0] of stole) p.at.forEach((q, i) => { q.e = 8; q.c = [c0[i][0] * k.r / own.r, c0[i][1] * k.g / own.g, c0[i][2] * k.b / own.b]; });
    an.override = pose; an.force = true; an.replant?.(); an.update(1 / 60); an.update(1 / 60); const g = figure(c, parts), D = DRIFT[name];
    D.slice(0, 2).forEach((d, i) => { an.override = over(pose, d); an.force = true; an.update(1 / 60); also(g, i ? 'posC' : 'posB', c, parts); }); Object.assign(g.userData, D[2] || {});
    if (name === 'book') add(g, BOOK([0, 1.13, 0.42])); if (name === 'staff') add(g, STAFF(-0.33, 0.3)); figs[name] = g;
  }
  an.override = null; an.rig.ground = ground; c.root.visible = was; return figs;
}
// how a man walks with the ends of two poles in his hands: his arms long and out at his sides, his back set against the weight
export const bearing = (Ps, back) => ({ ...Ps.stand, hips: [0, Ps.stand.hips[1] - 0.015, 0], spine: [back ? 9 : 5, 0, 0], neck: [back ? 8 : 2, 0, 0], head: [back ? 9 : 2, 0, 0], R: at([-0.3, -0.55, 0.07], [0.05, -0.75, 0.65], [0.4, 0, -0.9], [-0.6, 0, -0.9]), L: at([0.3, -0.55, 0.07], [-0.05, -0.75, 0.65], [-0.4, 0, -0.9], [0.6, 0, -0.9]), gripR: 1, gripL: 1 });

// and the two each of a House does while it waits, the same for however he stands: a look along the line at whoever is beside him, with
// his shoulders going a little after it; and his weight let over on to the other leg, his feet where they were. s: which way he looks
export const restless = (p, s = 1) => { const h = p.head || [0, 0, 0], n = p.neck || [0, 0, 0], b = p.spine || [0, 0, 0], q = p.hips, z = p.hipRot || [0, 0, 0]; return [
  { ...p, spine: [b[0], b[1] + 8 * s, b[2]], neck: [n[0], n[1] + 15 * s, n[2]], head: [h[0] + 2, h[1] + 30 * s, h[2] + 4 * s] },
  { ...p, hips: [Math.abs(q[0]) > 0.01 ? -q[0] : 0.035 * s, q[1] + 0.004, q[2]], hipRot: [z[0], z[1] * 0.3, Math.abs(z[2]) > 0.5 ? -z[2] : 2 * s], spine: [b[0] + 3, -b[1] * 0.5, -b[2]], neck: [n[0] + 4, -n[1], 0], head: [h[0] + 9, -h[1] * 0.6, -h[2]] }]; };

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
