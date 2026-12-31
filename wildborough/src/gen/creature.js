// Wildlife generator: organic body plans that contrast with the articulated humanoids.
// createCreature({ plan, size, body, belly, accent, glow, seed }) → { root, update(dt, ctx), sockets }
// plans: shellback, strider, deer, floater, lantern, burrower, insect
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, sphere, capsule, cyl, torus, cone, dome, lathe, bakeJoints } from './geo.js';
import { rng, TAU, clamp, damp } from '../core/util.js';

function eyes(parent, r, y, z, x, lid, color = '#1C2230') {
  for (const s of [-1, 1]) {
    const e = part(parent, sphere(r, 16, 12), M('ink', color), { p: [s * x, y, z], s: [1, 1.1, 0.6], cast: false });
    part(e, sphere(r * 0.3, 8, 6), M('unlit', '#FFFFFF'), { p: [r * 0.3, r * 0.4, r * 0.7], cast: false });
    part(e, sphere(r * 0.14, 6, 5), M('unlit', '#FFFFFF'), { p: [-r * 0.32, -r * 0.3, r * 0.86], cast: false });
    if (lid) part(e, dome(r * 1.12, 0, TAU, 0, Math.PI * 0.3, 16, 6), M('ceramic', lid), { r: [-0.2, 0, s * 0.16], cast: false });
  }
}
/** Stand a piece on a curved surface: at p, its +y along the normal n. */
const UP = new THREE.Vector3(0, 1, 0);
function onto(mesh, n) { mesh.quaternion.setFromUnitVectors(UP, new THREE.Vector3(...n).normalize()); return mesh; }
/** A point and normal on an ellipsoid [rx, ry, rz], from the pole angle and the bearing. */
function shell(R, th, ph) { const x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph); return { p: [x * R[0], y * R[1], z * R[2]], n: [x / R[0], y / R[1], z / R[2]] }; }
const spot = (parent, R, th, ph, size, mat, lift = 0) => { const q = shell(R, th, ph), k = 1 + lift; return onto(part(parent, sphere(1, 12, 6), mat, { p: q.p.map((v) => v * k), s: [size, size * 0.14, size], cast: false }), q.n); };
/** A patch of another glaze on an ellipsoid, facing `dir`: the same skin a hair proud, so its edge is a clean curve. */
function patch(parent, p, R, dir, ang, mat, seg = 30) { const g = group(parent, { p, s: R.map((v) => v * 1.012) }); g.userData.fold = true; return onto(part(g, dome(1, 0, TAU, 0, ang, seg, 9), mat), dir); }
/** Generic leg: hip pivot group + two segments + foot. Returns pivot (rotate .x to swing) and knee. */
function leg(parent, p, upper, lower, r, mat, footMat, toes) {
  const hip = group(parent, { p });
  part(hip, sphere(r * 1.18, 14, 10), mat, { s: [1, 1.05, 1.1] }); // the haunch
  // thigh, knee, a calf that's fuller behind, a fine shank and a fetlock: not a pipe
  const K = `${r.toFixed(3)},${upper.toFixed(2)},${lower.toFixed(2)}`;
  const slim = upper > r * 3.2 && lower > r * 3.2; // (stubby legs stay round: there's no room for a calf)
  if (!slim) part(hip, capsule(r, upper, 4, 12), mat, { p: [0, -upper / 2, 0] }); else part(hip, lathe([[0.001, r * 0.6], [r * 1.12, r * 0.25], [r * 1.36, -upper * 0.16], [r * 1.24, -upper * 0.42], [r * 0.92, -upper * 0.78], [r * 0.86, -upper * 0.94], [r * 0.9, -upper - r * 0.3], [0.001, -upper - r * 0.7]], 14, 'thigh' + K), mat, { s: [0.92, 1, 1.12] });
  const knee = group(hip, { p: [0, -upper, 0] });
  if (!slim) part(knee, capsule(r * 0.86, lower, 4, 12), mat, { p: [0, -lower / 2, 0] }); else part(knee, lathe([[0.001, r * 0.7], [r * 0.84, r * 0.3], [r * 0.9, -r * 0.25], [r * 0.86, -lower * 0.24], [r * 0.64, -lower * 0.55], [r * 0.56, -lower * 0.76], [r * 0.74, -lower * 0.92], [r * 0.8, -lower - r * 0.25], [0.001, -lower - r * 0.6]], 14, 'shank' + K), mat, { s: [0.94, 1, 1.08] });
  part(knee, torus(r * 0.93, r * 0.17, 6, 16), M('brass'), { r: [Math.PI / 2, 0, 0], cast: false }); // brass at the joint, like everyone in the valley
  part(knee, sphere(r * 1.15, 14, 10), footMat, { p: [0, -lower - r * 0.4, r * 0.3], s: [1, 0.6, 1.3] });
  if (toes) for (const t of [-1, 0, 1]) part(knee, sphere(r * 0.3, 8, 6), M('porcelain', toes), { p: [t * r * 0.62, -lower - r * 0.62, r * (1.52 - Math.abs(t) * 0.24)], s: [1, 0.8, 1.2], cast: false });
  return { hip, knee, len: upper + lower };
}

// the glasshorn's barrel, tail to chest, as one smooth turned shape
const deerR = (z) => { const k = clamp((z + 0.72) / 1.44, 0, 1); return Math.pow(Math.sin(Math.PI * k), 0.3) * (0.335 - 0.028 * Math.cos(z * 7.4)); };
const DEER = Array.from({ length: 25 }, (_, i) => { const z = -0.72 * Math.cos(i / 24 * Math.PI); return [deerR(z), z]; });

const PLANS = {
  shellback(root, c, r) { // Mossback
    const body = group(root, { p: [0, 0.87, 0], name: 'body' });
    part(body, dome(1, 0, TAU, 0, Math.PI / 2, 28, 12), M('coat', c.body), { s: [1.05, 0.85, 1.35] });
    part(body, torus(1, 0.09, 8, 36), M('ceramic', c.accent), { r: [Math.PI / 2, 0, 0], s: [1.05, 1.35, 1] });
    part(body, sphere(1, 24, 12), M('coat', c.belly), { p: [0, -0.02, 0], s: [0.92, 0.32, 1.2] });
    // moss cap + flowers
    const SH = [1.05, 0.85, 1.35];
    part(body, dome(1, 0, TAU, 0, Math.PI * 0.27, 28, 7), M('vegetation', 'fern'), { p: [0, 0.03, 0], s: [1.11, 0.88, 1.42] });
    for (let i = 0; i < 15; i++) { const q = shell(SH, Math.PI * (0.265 + (i % 3) * 0.012), i / 15 * TAU); onto(part(body, sphere(1, 9, 6), M('vegetation', 'fern'), { p: q.p, s: [0.2 + (i % 4) * 0.02, 0.075, 0.19] }), q.n); } // the ragged edge of the moss
    // shell plates between the moss and the rim, each with a brass stud
    for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * TAU; spot(body, SH, Math.PI * 0.395, a, 0.2, M('ceramic', 'fern')); spot(body, SH, Math.PI * 0.395, a, 0.055, M('brass'), 0.022); }
    part(body, torus(1, 0.035, 6, 40), M('brass'), { p: [0, 0.075, 0], r: [Math.PI / 2, 0, 0], s: [1.065, 1.37, 1], cast: false });
    part(body, capsule(0.27, 0.4, 5, 14), M('coat', c.belly), { p: [0, 0.06, 1.05], r: [1.15, 0, 0] }); // neck
    for (let i = 0; i < 9; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * 0.75, x = Math.cos(a) * d, z = Math.sin(a) * d * 1.25;
      if (d > 0.68) continue;
      const y = Math.sqrt(Math.max(0, 1 - (x / 1.11) ** 2 - (z / 1.42) ** 2)) * 0.88 + 0.05, pc = M('ceramic', ['coral', 'butter', 'white', 'lilac'][i % 4]);
      for (let k = 0; k < 5; k++) { const q = k / 5 * TAU + i; part(body, sphere(0.055, 8, 5), pc, { p: [x + Math.cos(q) * 0.065, y + 0.02, z + Math.sin(q) * 0.065], s: [1, 0.5, 1], cast: false }); }
      part(body, sphere(0.04, 8, 6), M('ceramic', 'mustard'), { p: [x, y + 0.045, z], cast: false });
    }
    const head = group(body, { p: [0, 0.18, 1.3], name: 'head' });
    part(head, sphere(0.42, 20, 14), M('coat', c.belly), { s: [1, 0.82, 1.1] });
    part(head, sphere(0.2, 12, 10), M('porcelain', c.accent), { p: [0, -0.08, 0.38], s: [1.3, 0.8, 0.8] });
    eyes(head, 0.075, 0.12, 0.35, 0.21, c.belly);
    for (const s of [-1, 1]) { part(head, sphere(0.022, 6, 5), M('ink'), { p: [s * 0.08, -0.03, 0.525], cast: false }); part(head, sphere(0.06, 10, 6), M('ceramic', 'rose'), { p: [s * 0.32, -0.03, 0.27], s: [0.5, 0.75, 1], r: [0, s * -0.5, 0], cast: false }); part(head, torus(0.065, 0.014, 5, 14), M('brass'), { p: [s * 0.2, 0.27, 0.08], r: [Math.PI / 2 - 0.3, 0, 0], cast: false }); }
    for (const s of [-1, 1]) part(head, cone(0.07, 0.2, 12), M('ceramic', c.accent), { p: [s * 0.22, 0.32, 0.05], r: [-0.3, 0, s * -0.3] });
    const legs = [];
    for (const [x, z] of [[0.7, 0.8], [-0.7, 0.8], [0.7, -0.8], [-0.7, -0.8]]) legs.push(leg(body, [x, -0.1, z], 0.28, 0.32, 0.17, M('coat', c.belly), M('ceramic', c.accent), 'ivory'));
    part(body, cone(0.15, 0.4, 10), M('coat', c.body), { p: [0, 0.05, -1.4], r: [-1.9, 0, 0] });
    return { body, head, legs, gait: 'quad', bodyY: 0.87, stepRate: 1.2, legAmp: 0.35 };
  },
  strider(root, c, r) { // Tidewalker
    const body = group(root, { p: [0, 2.34, 0], name: 'body' });
    part(body, sphere(1, 26, 16), M('coat', c.body), { s: [1.0, 0.75, 1.55] });
    part(body, sphere(1, 22, 12), M('coat', c.belly), { p: [0, -0.22, 0], s: [0.85, 0.5, 1.35] });
    for (let i = 0; i < 4; i++) part(body, sphere(0.3, 14, 8), M('ceramic', c.accent), { p: [0, 0.72 - i * 0.02, -0.3 - i * 0.35 + 0.6], s: [0.25, 1, 0.9] });
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = s > 0 ? 0 : Math.PI; spot(body, [1.0, 0.75, 1.55], Math.PI * (0.34 + (i % 2) * 0.07), a + s * (-0.95 + i * 0.4), 0.13 - (i % 3) * 0.025, M('coat', c.belly)); }
    // saddle, on a fringed blanket with a girth strap
    const BR = [1.0, 0.75, 1.55]; part(body, dome(1, 0, TAU, 0, Math.PI * 0.21, 24, 6), M('ceramic', c.accent), { p: [0, 0.0, 0.25], s: [1.06, 0.785, 1.12], r: [0.06, 0, 0] });
    part(body, torus(1, 0.022, 6, 44), M('ceramic', 'rust'), { p: [0, 0, 0.25], s: [BR[0] * 0.995, BR[1] * 0.995, 2.2], cast: false });
    for (const s of [-1, 1]) part(body, roundedBox(0.03, 0.12, 0.14, 0.012, 1), M('brass'), { p: [s * 0.985, 0.1, 0.25], cast: false });
    const saddle = group(body, { p: [0, 0.74, 0.25], name: 'saddle' });
    part(saddle, sphere(0.42, 16, 10), M('enamel', 'mustard'), { s: [1, 0.3, 1.25] });
    part(saddle, torus(0.42, 0.04, 8, 30), M('brass'), { r: [Math.PI / 2, 0, 0], s: [1, 1.25, 1] }); part(saddle, torus(0.13, 0.025, 6, 16, Math.PI), M('brass'), { p: [0, 0.09, 0.42] });
    const neck = group(body, { p: [0, 0.35, 1.25], r: [-0.7, 0, 0], name: 'neck' });
    part(neck, capsule(0.28, 1.1, 6, 14), M('coat', c.body), { p: [0, 0.6, 0] });
    const head = group(neck, { p: [0, 1.3, 0], r: [0.9, 0, 0], name: 'head' });
    part(neck, torus(0.285, 0.035, 8, 24), M('brass'), { p: [0, 0.28, 0], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) part(neck, sphere(0.13, 10, 6), M('ceramic', c.accent), { p: [0, 0.45 + i * 0.3, -0.26], s: [0.3, 1, 0.9] });
    for (const s of [-1, 1]) part(head, sphere(0.028, 6, 5), M('ink'), { p: [s * 0.13, -0.04, 0.655], cast: false });
    part(head, sphere(0.42, 24, 16), M('coat', c.body), { s: [1, 0.85, 1.35] });
    part(head, sphere(0.28, 14, 10), M('coat', c.belly), { p: [0, -0.12, 0.38], s: [1.2, 0.7, 1] });
    eyes(head, 0.085, 0.12, 0.4, 0.27, c.body);
    for (const s of [-1, 1]) part(head, sphere(0.3, 12, 8), M('ceramic', c.accent), { p: [s * 0.38, 0.12, -0.1], s: [0.18, 0.9, 1.2], r: [0, s * 0.4, 0] });
    const legs = [];
    for (const [x, z] of [[0.75, 0.9], [-0.75, 0.9], [0.75, -0.9], [-0.75, -0.9]]) legs.push(leg(body, [x, -0.3, z], 0.95, 0.95, 0.16, M('coat', c.body), M('coat', c.belly), c.accent));
    part(body, capsule(0.18, 0.8, 4, 10), M('coat', c.body), { p: [0, 0.0, -1.7], r: [-1.2, 0, 0] });
    return { body, head, neck, legs, gait: 'quad', bodyY: 2.34, stepRate: 0.7, legAmp: 0.45, seat: saddle };
  },
  deer(root, c, r) { // Glasshorn
    const body = group(root, { p: [0, 1.085, 0], name: 'body' });
    part(body, lathe(DEER, 26, 'deerbody'), M('coat', c.body), { r: [Math.PI / 2, 0, 0] });
    part(body, sphere(0.3, 24, 16), M('coat', c.belly), { p: [0, -0.16, 0.0], s: [0.8, 0.72, 1.75] });
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = 0.62 + (i % 3) * 0.24, z = -0.58 + i * 0.14, R = deerR(z) + 0.002; onto(part(body, sphere(1, 10, 5), M('coat', c.belly), { p: [s * Math.sin(a) * R, Math.cos(a) * R, z], s: [0.04 - (i % 2) * 0.01, 0.009, 0.045], cast: false }), [s * Math.sin(a), Math.cos(a), 0]); } // dapples
    const neck = group(body, { p: [0, 0.2, 0.5], r: [-0.55, 0, 0], name: 'neck' });
    part(neck, lathe([[0.001, -0.1], [0.21, -0.08], [0.175, 0.12], [0.135, 0.34], [0.125, 0.56], [0.001, 0.62]], 18, 'deerneck'), M('coat', c.body)); part(neck, sphere(0.15, 14, 10), M('coat', c.belly), { p: [0, 0.06, 0.115], s: [0.85, 1.5, 0.7] }); part(neck, torus(0.139, 0.016, 6, 20), M('brass'), { p: [0, 0.36, 0], r: [Math.PI / 2, 0, 0], cast: false });
    const head = group(neck, { p: [0, 0.6, 0], r: [0.75, 0, 0], name: 'head' });
    part(head, sphere(0.2, 16, 12), M('coat', c.body), { s: [0.9, 0.85, 1.4] });
    part(head, sphere(0.1, 10, 8), M('coat', c.belly), { p: [0, -0.06, 0.24], s: [1, 0.8, 1.1] });
    part(head, sphere(0.032, 10, 8), M('ink'), { p: [0, -0.02, 0.335], s: [1.2, 0.8, 0.7], cast: false });
    eyes(head, 0.048, 0.05, 0.15, 0.135, c.body);
    const horns = group(head, { p: [0, 0.14, -0.02], name: 'horns' });
    const hm = glowM(c.glow, 'horn');
    for (const s of [-1, 1]) {
      part(horns, cone(0.05, 0.5, 6), hm, { p: [s * 0.1, 0.22, -0.05], r: [-0.4, 0, s * -0.35] });
      part(horns, cone(0.035, 0.28, 6), hm, { p: [s * 0.2, 0.25, 0.04], r: [0.2, 0, s * -0.9] });
      part(horns, cone(0.026, 0.2, 6), hm, { p: [s * 0.165, 0.42, -0.13], r: [-0.7, 0, s * -0.1] }); part(horns, torus(0.052, 0.013, 5, 14), M('brass'), { p: [s * 0.055, 0.03, 0.02], r: [Math.PI / 2 - 0.4, s * -0.35, 0], cast: false });
      part(head, sphere(0.075, 12, 8), M('coat', c.body), { p: [s * 0.2, 0.09, -0.08], s: [1.35, 0.5, 0.8], r: [0, 0, s * 0.35] }); part(head, sphere(0.05, 10, 6), M('ceramic', 'rose'), { p: [s * 0.205, 0.105, -0.055], s: [1.35, 0.4, 0.8], r: [0.3, 0, s * 0.35], cast: false });
    }
    const legs = [];
    for (const [x, z] of [[0.18, 0.42], [-0.18, 0.42], [0.18, -0.42], [-0.18, -0.42]]) legs.push(leg(body, [x, -0.12, z], 0.45, 0.45, 0.065, M('coat', c.body), M('darkMetal', '#4A3E48')));
    part(body, sphere(0.11, 12, 8), M('coat', c.body), { p: [0, 0.16, -0.7], s: [0.75, 1.3, 0.7], r: [-0.5, 0, 0] }); part(body, sphere(0.09, 12, 8), M('coat', c.belly), { p: [0, 0.13, -0.735], s: [0.7, 1.2, 0.6], r: [-0.5, 0, 0], cast: false });
    return { body, head, neck, legs, horns, gait: 'quad', bodyY: 1.085, stepRate: 1.8, legAmp: 0.5 };
  },
  floater(root, c, r) { // Driftwing
    const body = group(root, { p: [0, 0, 0], name: 'body' });
    part(body, dome(0.55, 0, TAU, 0, Math.PI * 0.55, 24, 10), M('frosted', c.body), { s: [1, 0.9, 1] }).material.side = THREE.DoubleSide;
    part(body, sphere(0.22, 14, 10), glowM(c.glow, 'drift'), { p: [0, 0.1, 0] });
    part(body, torus(0.545, 0.032, 8, 40), M('ceramic', c.accent), { p: [0, -0.077, 0], r: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; part(body, sphere(0.05, 8, 6), M(i % 2 ? 'ceramic' : 'brass', i % 2 ? c.belly : undefined), { p: [Math.cos(a) * 0.545, -0.125, Math.sin(a) * 0.545], s: i % 2 ? [1, 1.1, 1] : 0.55, cast: false }); }
    for (let i = 0; i < 9; i++) spot(body, [0.55, 0.495, 0.55], Math.PI * (0.13 + (i % 3) * 0.075), i * 2.3 + 3.4, 0.055 - (i % 3) * 0.01, M('ceramic', c.accent), 0.004);
    part(body, sphere(0.07, 12, 8), M('brass'), { p: [0, 0.5, 0], s: [1, 0.55, 1] });
    const ribbons = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU, chain = [];
      let parent = group(body, { p: [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32] });
      for (let k = 0; k < 4; k++) {
        part(parent, capsule(0.045 - k * 0.007, 0.22, 3, 8), M('ceramic', k % 2 ? c.accent : c.belly), { p: [0, -0.15, 0] });
        const nx = group(parent, { p: [0, -0.3, 0] }); chain.push(parent); parent = nx;
      }
      ribbons.push(chain);
    }
    const fins = [];
    for (const s of [-1, 1]) { const f = group(body, { p: [s * 0.5, 0.15, 0] }); part(f, sphere(0.4, 14, 8), M('frosted', c.belly), { p: [s * 0.32, 0, 0], s: [1, 0.08, 0.6] }); fins.push(f); }
    eyes(body, 0.062, 0.16, 0.478, 0.17); for (const s of [-1, 1]) part(body, sphere(0.045, 10, 6), M('ceramic', 'rose'), { p: [s * 0.29, 0.07, 0.445], s: [1, 0.6, 0.35], r: [0, s * 0.55, 0], cast: false });
    return { body, ribbons, fins, gait: 'float', bodyY: 0 };
  },
  lantern(root, c, r) {
    const body = group(root, { name: 'body' });
    part(body, sphere(0.18, 16, 12), M('enamel', c.body), { s: [1, 0.95, 1.1] });
    patch(body, [0, 0, 0], [0.18, 0.171, 0.198], [0, -1, 0], Math.PI * 0.37, glowM(c.glow, 'lantern'));
    part(body, torus(0.166, 0.011, 8, 32), M('brass'), { p: [0, -0.069, 0], r: [Math.PI / 2, 0, 0], s: [1, 1.1, 1], cast: false }); part(body, cone(0.06, 0.16, 10), M('enamel', c.body), { p: [0, 0.03, -0.24], r: [-1.75, 0, 0] });
    for (let i = 0; i < 5; i++) spot(body, [0.18, 0.171, 0.198], Math.PI * 0.27, Math.PI * 1.5 + (i - 2) * 0.55, 0.022, glowM(c.glow, 'lantern'), 0.01);
    const ant = group(body, { p: [0, 0.16, 0.05] });
    part(ant, cyl(0.01, 0.01, 0.16, 6), M('darkMetal'), { p: [0, 0.08, 0], r: [0.3, 0, 0] });
    part(ant, sphere(0.04, 14, 10), glowM(c.glow, 'lantern'), { p: [0, 0.16, 0.05] });
    const fins = [];
    for (const s of [-1, 1]) { const f = group(body, { p: [s * 0.15, 0.06, -0.02] }); part(f, sphere(0.14, 10, 6), M('frosted', c.accent), { p: [s * 0.12, 0, 0], s: [1, 0.08, 0.55] }); fins.push(f); }
    eyes(body, 0.042, 0.045, 0.165, 0.078);
    return { body, fins, gait: 'flutter', bodyY: 0 };
  },
  burrower(root, c, r) { // Burrowling
    const body = group(root, { p: [0, 0.335, 0], name: 'body' });
    part(body, sphere(0.28, 28, 20), M('coat', c.body), { s: [1, 0.92, 1.15] });
    patch(body, [0, 0, 0], [0.28, 0.258, 0.322], [0, -0.75, 0.75], Math.PI * 0.27, M('coat', c.belly));
    for (const s of [-1, 1]) part(body, sphere(0.15, 18, 12), M('coat', c.body), { p: [s * 0.17, -0.09, -0.12], s: [0.75, 1, 1.15] }); // haunches
    for (let i = 0; i < 3; i++) spot(body, [0.28, 0.258, 0.322], 0.5 + i * 0.3, Math.PI * 1.5, 0.062 - i * 0.012, M('porcelain', c.accent));
    const head = group(body, { p: [0, 0.16, 0.22], name: 'head' });
    part(head, sphere(0.17, 26, 18), M('coat', c.body));
    part(head, sphere(0.032, 12, 8), M('ceramic', 'rose'), { p: [0, -0.005, 0.182], s: [1.25, 0.85, 0.8], cast: false });
    for (const s of [-1, 1]) {
      part(head, sphere(0.058, 14, 10), M('coat', c.belly), { p: [s * 0.042, -0.045, 0.135], s: [1, 0.8, 0.85], cast: false }); // whisker pads
      part(head, roundedBox(0.022, 0.035, 0.012, 0.005, 1), M('porcelain', 'white'), { p: [s * 0.012, -0.092, 0.158], cast: false }); // teeth
      part(head, sphere(0.03, 10, 6), M('ceramic', 'rose'), { p: [s * 0.115, -0.03, 0.118], s: [1, 0.65, 0.35], r: [0, s * 0.75, 0], cast: false });
      for (const k of [-1, 0, 1]) part(head, cyl(0.0022, 0.0022, 0.13, 4), M('ink'), { p: [s * 0.125, -0.042 + k * 0.014, 0.165], r: [0, s * -0.35, Math.PI / 2 + s * k * 0.2], cast: false });
    }
    for (const k of [-1, 0, 1]) part(head, cone(0.02, 0.075, 8), M('porcelain', c.accent), { p: [k * 0.022, 0.185, 0.035], r: [0.35, 0, -k * 0.45], cast: false });
    eyes(head, 0.046, 0.05, 0.132, 0.085, c.body);
    const ears = [];
    for (const s of [-1, 1]) { const e = group(head, { p: [s * 0.1, 0.12, -0.02] }); part(e, capsule(0.055, 0.18, 4, 8), M('porcelain', c.accent), { p: [0, 0.12, 0], s: [1, 1, 0.45] }); part(e, capsule(0.034, 0.16, 4, 10), M('ceramic', 'rose'), { p: [0, 0.12, 0.014], s: [1, 1, 0.4], cast: false }); ears.push(e); }
    const legs = [];
    for (const [x, z, front] of [[0.16, 0.14, 1], [-0.16, 0.14, 1], [0.16, -0.12, 0], [-0.16, -0.12, 0]]) {
      const l = leg(body, [x, -0.14, z], 0.08, 0.06, 0.05, M('coat', c.body), front ? M('brass') : M('porcelain', c.accent)); legs.push(l);
    }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; part(body, sphere(0.045, 10, 8), M('coat', c.belly), { p: [Math.cos(a) * 0.035, 0.02 + Math.sin(a) * 0.035, -0.345], cast: false }); } part(body, sphere(0.062, 12, 8), M('coat', c.belly), { p: [0, 0.02, -0.355] });
    return { body, head, legs, ears, gait: 'hop', bodyY: 0.335, stepRate: 3, legAmp: 0.6 };
  },
  insect(root, c, r) { // Rustmite
    const body = group(root, { p: [0, 0.35, 0], name: 'body' });
    for (let i = 0; i < 3; i++) part(body, sphere(0.2 - i * 0.03, 14, 10), M(i ? 'darkMetal' : 'enamel', i ? '#3B3236' : c.body), { p: [0, 0.03 * i, -i * 0.28], s: [1, 0.8, 1.1] });
    // riveted plates over the back, brass between the segments
    for (let i = 0; i < 3; i++) { const R = 0.2 - i * 0.03, z = -i * 0.28, y = 0.03 * i; part(body, dome(R * 1.07, 0, TAU, 0, Math.PI * 0.4, 20, 8), M('enamel', i === 1 ? 'mustard' : c.body), { p: [0, y, z], s: [1, 0.8, 1.1] }); for (let k = 0; k < 6; k++) { const q = shell([R * 1.07, R * 0.856, R * 1.177], Math.PI * 0.35, k / 6 * TAU + 0.52); part(body, sphere(0.015, 7, 5), M('brass'), { p: [q.p[0], q.p[1] + y, q.p[2] + z], cast: false }); } if (i) part(body, torus(R * 0.72, 0.022, 6, 18), M('brass'), { p: [0, y - 0.01, z + 0.135], cast: false }); }
    const head = group(body, { p: [0, 0.05, 0.24], name: 'head' });
    for (const s of [-1, 1]) { part(head, cyl(0.007, 0.009, 0.17, 6), M('darkMetal'), { p: [s * 0.065, 0.17, 0.05], r: [0.35, 0, s * -0.4], cast: false }); part(head, sphere(0.022, 10, 8), M('brass'), { p: [s * 0.1, 0.25, 0.08], cast: false }); part(head, cone(0.02, 0.085, 8), M('brass'), { p: [s * 0.045, -0.075, 0.115], r: [1.9, 0, s * 0.35], cast: false }); }
    part(head, sphere(0.13, 20, 14), M('enamel', c.body)); part(head, torus(0.075, 0.012, 6, 20), M('brass'), { p: [0, 0.03, 0.118], s: [1.3, 0.72, 1], cast: false });
    part(head, sphere(0.06, 10, 8), glowM(c.glow, 'mite'), { p: [0, 0.03, 0.11], s: [1.4, 0.7, 0.6] });
    const legs = [];
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const h = group(body, { p: [s * 0.14, -0.03, 0.05 - i * 0.24], r: [0, 0, s * 1.0] });
      part(h, capsule(0.026, 0.15, 3, 8), M('darkMetal', '#4A3E40'), { p: [0, -0.09, 0] }); part(h, sphere(0.034, 10, 8), M('brass'), { p: [0, -0.18, 0], cast: false });
      const shin = group(h, { p: [0, -0.18, 0], r: [0, 0, -s * 0.8] }); part(shin, capsule(0.019, 0.17, 3, 8), M('darkMetal', '#4A3E40'), { p: [0, -0.1, 0] }); part(shin, sphere(0.032, 10, 6), M('darkMetal', '#3B3236'), { p: [0, -0.205, 0], s: [1, 0.55, 1.2] });
      legs.push({ hip: h, knee: h });
    }
    return { body, head, legs, gait: 'insect', bodyY: 0.35, stepRate: 4, legAmp: 0.4 };
  },
};

export function createCreature(cfg) {
  const c = Object.assign({ plan: 'shellback', size: 1, body: 'moss', belly: 'ivory', accent: 'terracotta', glow: 'glow', seed: 1 }, cfg);
  const r = rng(c.seed);
  const root = new THREE.Group(); root.name = c.plan;
  const inner = group(root, { s: c.size });
  const P = PLANS[c.plan](inner, c, r);
  if (c.plan === 'lantern') inner.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  bakeJoints(root);
  const st = { t: r() * 10, phase: 0, mood: 0 };
  function update(dt, ctx = {}) {
    st.t += dt; const t = st.t;
    const v = ctx.speed || 0, state = ctx.state || (v > 0.1 ? 'walk' : 'idle');
    if (P.gait === 'quad' || P.gait === 'hop' || P.gait === 'insect') {
      const lie = st.lie = damp(st.lie || 0, state === 'sleep' ? 1 : 0, 3.2, dt), dn = lie < 0.002 ? 0 : lie * lie * (3 - 2 * lie); // down onto folded legs, and up again
      st.phase += dt * (v > 0.05 ? P.stepRate * (0.6 + v * 0.35) : 0);
      const amp = clamp(v * 0.5, 0, 1) * P.legAmp;
      P.legs.forEach((l, i) => {
        const off = P.gait === 'insect' ? (i % 2) * Math.PI + Math.floor(i / 2) * 0.6 : P.gait === 'hop' ? (i < 2 ? 0 : Math.PI * 0.4) : [0, Math.PI, Math.PI, 0][i];
        const s = Math.sin(st.phase * TAU * 0.5 + off);
        l.hip.rotation.x = s * amp; if (l.knee !== l.hip) l.knee.rotation.x = Math.max(0, -Math.cos(st.phase * TAU * 0.5 + off)) * amp * 0.9;
      });
      if (dn && P.gait !== 'insect') P.legs.forEach((l) => { l.hip.rotation.x += (-1.35 - l.hip.rotation.x) * dn; if (l.knee !== l.hip) l.knee.rotation.x += (2.5 - l.knee.rotation.x) * dn; });
      let bob = Math.abs(Math.sin(st.phase * TAU * 0.5)) * 0.03 * (P.gait === 'hop' ? 4 : 1) * clamp(v, 0, 1);
      if (state === 'idle' || state === 'sleep') bob = Math.sin(t * 1.5) * 0.008;
      P.body.position.y = P.bodyY + bob - dn * (P.gait === 'insect' ? P.bodyY * 0.35 : ((P.legs[0] && P.legs[0].len) || P.bodyY * 0.4) * 0.8) - (state === 'eat' ? 0.02 : 0);
      P.body.rotation.z = Math.sin(st.phase * TAU * 0.5) * 0.03 * clamp(v, 0, 1);
      P.body.rotation.x = state === 'dig' ? 0.35 + Math.sin(t * 18) * 0.06 : state === 'happy' ? -0.15 : 0;
      if (P.head) {
        const look = ctx.look || 0;
        P.head.rotation.y = damp(P.head.rotation.y, look + Math.sin(t * 0.7) * 0.15, 4, dt);
        if (P.neck) {
          P.neck.rotation.x = (state === 'eat' ? 1.35 : 0.3 + dn * 0.45) + Math.sin(t * 0.9) * 0.04 + (ctx.alert ? -0.25 : 0);
          P.head.rotation.x = (state === 'eat' ? 0.25 + Math.sin(t * 6) * 0.08 : state === 'sleep' ? 0.3 : -0.25 + Math.sin(t * 1.1) * 0.05);
        } else P.head.rotation.x = state === 'eat' ? 0.5 + Math.sin(t * 6) * 0.08 : state === 'sleep' ? 0.3 : Math.sin(t * 1.1) * 0.05;
      }
      if (P.ears) for (const [i, e] of P.ears.entries()) e.rotation.z = (i ? -1 : 1) * (0.25 + Math.sin(t * 3 + i) * 0.1) + (state === 'happy' ? 0 : 0);
      if (state === 'happy') P.body.position.y += Math.abs(Math.sin(t * 9)) * 0.08;
      if (P.horns) P.horns.scale.setScalar(1 + (ctx.resonate ? Math.sin(t * 20) * 0.05 : 0));
    } else if (P.gait === 'float') {
      P.body.position.y = Math.sin(t * 1.2) * 0.12;
      const pulse = Math.sin(t * 2.4);
      P.body.scale.set(1 + pulse * 0.05, 1 - pulse * 0.06, 1 + pulse * 0.05);
      for (const [i, f] of P.fins.entries()) f.rotation.z = (i ? -1 : 1) * (Math.sin(t * 2.4) * 0.35);
      for (const [i, ch] of P.ribbons.entries()) ch.forEach((seg, k) => { seg.rotation.x = Math.sin(t * 2 - k * 0.8 + i) * 0.18 + clamp(v * 0.15, 0, 0.6); seg.rotation.z = Math.cos(t * 1.6 - k * 0.7 + i * 2) * 0.12; });
      P.body.rotation.x = clamp(v * 0.12, 0, 0.4);
    } else if (P.gait === 'flutter') {
      P.body.position.y = Math.sin(t * 3.1) * 0.06;
      for (const [i, f] of P.fins.entries()) f.rotation.z = (i ? -1 : 1) * Math.sin(t * 24) * 0.6;
      P.body.rotation.z = Math.sin(t * 1.3) * 0.15;
    }
  }
  return { root, update, parts: P, cfg: c };
}
