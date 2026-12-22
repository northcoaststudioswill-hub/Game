// Pet generator: cats and dogs as glazed porcelain figurines – smooth enamel coats, big glossy eyes with
// catch-lights, blush cheeks, little brass ball joints at shoulders and hips, and a brass collar with a tag.
// Breeds (data/pets.js) set the proportions and features: a Shiba's curled tail and cream cheeks, a Corgi's short
// legs and big ears, a Maine Coon's ruff, lynx tufts and plume tail, a Siamese's points, a Beagle's saddle…
// createPet({ kind, breed, coat, belly, accent, collar, pattern, ears, tail, size, acc, seed })
//   → { root, update(dt, ctx), parts, cfg, mouth }   ctx: { speed, state, look }
import * as THREE from 'three';
const TAU = Math.PI * 2;
import { M } from '../render/materials.js';
import { part, group, sphere, capsule, cyl, torus, cone, lathe, dome } from './geo.js';
import { rng, clamp, damp } from '../core/util.js';
import { BREEDS, COLLARS } from '../data/pets.js';

export { COLLARS };
const pickW = (r, obj) => { const e = Object.entries(obj), tot = e.reduce((a, [, b]) => a + (b.w || 1), 0); let x = r() * tot; for (const [k, b] of e) { x -= b.w || 1; if (x <= 0) return k; } return e[0][0]; };

/** A random, pleasing cat or dog of a given (or rolled) breed. */
export function petLook(kind, seed, breed) {
  const r = rng(seed), pk = (a) => a[Math.floor(r() * a.length)];
  const B = BREEDS[kind]; breed = breed && B[breed] ? breed : pickW(r, B);
  const b = B[breed], [coat, belly, accent] = pk(b.coats);
  return { kind, breed, coat, belly, accent, collar: pk(COLLARS), pattern: pk(b.pattern), ears: pk(b.ears), tail: pk(b.tail), size: b.size[0] + r() * (b.size[1] - b.size[0]), seed, acc: null };
}

const eye = (parent, r, x, y, z, color) => {
  const lid = group(parent, { p: [x, y, z] });
  part(lid, sphere(r, 14, 12), M('porcelain', 'white'), { s: [1, 1.05, 0.55] });
  part(lid, sphere(r * 0.78, 14, 12), M('ink', color), { p: [0, -r * 0.04, r * 0.18], s: [1, 1.08, 0.55] });
  part(lid, sphere(r * 0.24, 8, 6), M('unlit', '#FFFFFF'), { p: [r * 0.28, r * 0.32, r * 0.5], cast: false });
  part(lid, sphere(r * 0.11, 6, 5), M('unlit', '#FFFFFF'), { p: [-r * 0.22, -r * 0.25, r * 0.52], cast: false });
  return lid;
};

/** A marking laid on the barrel of the body (a capsule along z): an oval, wandering a little at the edge, that follows the curve a
 *  hair above the coat. a: bearing round the body (0 = the back, PI = the belly), z: along it; wa, wz: half sizes. */
function marking(r, len, ky, a, z, wa, wz, wob = 0.09, seed = 0) {
  const R = 10, S = 36, pos = [], nor = [], idx = [], k = r * 1.014, h = len / 2;
  for (let i = 0; i <= R; i++) for (let j = 0; j < S; j++) {
    const f = j / S * TAU, q = i / R * (1 + wob * (Math.sin(f * 3 + seed) + 0.6 * Math.sin(f * 5 + seed * 2.3))), A = a + Math.cos(f) * q * wa, Z = z + Math.sin(f) * q * wz;
    const over = Math.max(0, Math.abs(Z) - h), e = Math.min(1.5, over / r), c = Math.cos(e), s = Math.sin(e) * Math.sign(Z), nx = Math.sin(A) * c, ny = Math.cos(A) * c;
    pos.push(nx * k, ny * k * ky, (over ? h * Math.sign(Z) : Z) + s * k); const L = Math.hypot(nx, ny / ky, s); nor.push(nx / L, ny / ky / L, s / L);
    if (i) { const b = (i - 1) * S, d = i * S, n = (j + 1) % S; idx.push(b + j, b + n, d + j, b + n, d + n, d + j); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx);
  // wind every face outwards
  const v = (i) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); const t = S * 4 * 6, [x, y, w] = [v(idx[t]), v(idx[t + 1]), v(idx[t + 2])], n0 = new THREE.Vector3(nor[idx[t] * 3], nor[idx[t] * 3 + 1], nor[idx[t] * 3 + 2]);
  if (y.sub(x).cross(w.sub(x)).dot(n0) < 0) { for (let i = 0; i < idx.length; i += 3) { const m = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = m; } g.setIndex(idx); }
  return g;
}

export function createPet(cfg) {
  const c = Object.assign({ kind: 'dog', breed: 'mutt', coat: 'honey', belly: 'cream', accent: 'charcoal', collar: 'terracotta', pattern: 'solid', ears: 'floppy', tail: 'wag', size: 1, seed: 1, acc: null }, cfg);
  const cat = c.kind === 'cat', B = (BREEDS[c.kind] || {})[c.breed] || {};
  const root = new THREE.Group(); root.name = c.kind;
  const inner = group(root, { s: c.size * (cat ? 0.85 : 1) });
  const pose = group(inner); // whole-body tricks (spin, pounce hop)
  const coat = M('enamel', c.coat), belly = M('porcelain', c.belly), acc = M('enamel', c.accent), brass = M('brass'), P = c.pattern;
  const white = P === 'tux' || P === 'corgi' || P === 'saddle' ? M('porcelain', 'white') : belly;
  const legH = (cat ? 0.2 : 0.24) * (B.legK || 1), br = (cat ? 0.13 : 0.155) * (B.brK || 1), bl = (cat ? 0.34 : 0.36) * (B.lenK || 1);
  const bodyY = legH + br * 0.92;
  const body = group(pose, { p: [0, bodyY, 0], name: 'body' });
  part(body, capsule(br, bl, 8, 18), coat, { r: [Math.PI / 2, 0, 0], s: [1, 1, cat ? 0.95 : 1.05] });
  part(body, capsule(br * 0.86, bl * 0.86, 6, 14), P === 'calico' || P === 'tux' || P === 'corgi' ? white : belly, { p: [0, -br * 0.28, 0.02], r: [Math.PI / 2, 0, 0], s: [0.86, 1, 0.8] });
  // markings on the body
  const KY = cat ? 0.95 : 1.05, mark = (mat, a, z, wa, wz, wob, seed) => part(body, marking(br, bl, KY, a, z, wa, wz, wob, seed), mat, { cast: false });
  mark(P === 'calico' || P === 'tux' || P === 'corgi' ? white : belly, Math.PI, 0, 0.85, bl * 0.5 + br * 0.75, 0.04, 1); // underside
  if (P !== 'solid' || cat) mark(white, Math.PI, bl * 0.5 + br * 0.62, 1.15, br * 0.95, 0.05, 2.2); // and up over the chest
  if (P !== 'solid' || cat) { const bib = group(body, { p: [0, 0, bl * 0.5], s: [br * 1.016, br * 1.016 * KY, br * 1.016], r: [0, 0, 0] }); part(bib, dome(1, 0, TAU, 0, Math.PI * 0.31, 32, 10), white, { r: [Math.PI / 2 + 0.12, 0, 0], cast: false }); }
  if (P === 'patch') { mark(acc, 0.55, -bl * 0.12, 0.62, br * 0.85, 0.12, 1.3); mark(acc, -0.9, bl * 0.34, 0.36, br * 0.45, 0.12, 4); }
  if (P === 'saddle') mark(acc, 0, -bl * 0.1, 1.15, bl * 0.5 + br * 0.25, 0.07, 0.4);
  if (P === 'calico') { mark(acc, 0.75, bl * 0.2, 0.62, br * 0.75, 0.13, 0.7); mark(M('enamel', 'ink'), -0.7, -bl * 0.25, 0.6, br * 0.8, 0.13, 2.9); }
  if (P === 'tabby') for (let i = 0; i < 5; i++) mark(acc, 0, -bl * 0.5 + i * bl * 0.24, 1.35 - (i % 2) * 0.25, br * 0.13, 0.03, i); // tapering stripes
  // chest ruff and collar
  part(body, sphere(br * 0.95, 14, 10), P === 'solid' && !cat ? coat : white, { p: [0, 0.02, bl * 0.5 + br * 0.15], s: [0.95, 1.05, 0.8] });
  if (B.ruff) for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; part(body, sphere(br * 0.5, 10, 8), i % 3 ? coat : belly, { p: [Math.cos(a) * br * 1.0, br * 0.45 + Math.sin(a) * br * 0.95, bl * 0.5 + br * 0.3] }); }
  if (B.ruff) for (const s of [-1, 1]) part(body, sphere(br * 0.5, 10, 8), coat, { p: [s * br * 0.62, -br * 0.3, -bl * 0.42], s: [0.8, 1, 1.1] }); // fluffy britches
  if (P === 'corgi') for (const s of [-1, 1]) part(body, sphere(br * 0.62, 12, 10), coat, { p: [s * br * 0.42, br * 0.15, -bl * 0.52 - br * 0.25], s: [1, 1, 1] }); // the famous round rump
  const neck = group(body, { p: [0, br * 0.55, bl * 0.5 + br * 0.3], name: 'neck' });
  const collarM = M('enamel', c.collar);
  part(neck, torus(br * 0.86, 0.026, 10, 32), collarM, { r: [0.5 - Math.PI / 2, 0, 0] });
  part(neck, torus(0.013, 0.004, 5, 12), brass, { p: [0, -br * 0.47, br * 0.98], cast: false }); part(neck, cyl(0.032, 0.032, 0.01, 22), brass, { p: [0, -br * 0.47 - 0.038, br * 1.0], r: [Math.PI / 2 - 0.12, 0, 0] });
  if (c.acc === 'bell') part(neck, sphere(0.035, 16, 12), brass, { p: [0, -br * 0.47 - 0.04, br * 1.02] });
  if (c.acc === 'bandana') { const bd = part(neck, cone(br * 0.75, br * 1.1, 3), M('ceramic', c.collar), { p: [0, -br * 0.65, br * 0.3], r: [Math.PI + 0.5, 0, 0], s: [1.2, 1, 0.35] }); bd.rotation.y = Math.PI; }
  if (c.acc === 'scarf') { part(neck, torus(br * 0.78, 0.055, 8, 26), M('ceramic', c.collar), { r: [0.5 - Math.PI / 2, 0, 0], s: 1.12 }); part(neck, capsule(0.045, br * 0.8, 4, 8), M('ceramic', c.collar), { p: [br * 0.45, -br * 0.75, br * 0.2], r: [0.3, 0, 0.3] }); }
  // head
  const hr = (cat ? 0.15 : 0.16) * (B.headK || 1);
  const head = group(neck, { p: [0, br * 0.85, br * 0.35], name: 'head' });
  part(head, sphere(hr, 20, 16), coat, { s: cat ? [1.08, 0.94, 0.98] : [1, 0.96, 1.02] });
  if (P === 'mask' || P === 'points') { const mk = group(head, { s: (cat ? [1.08, 0.94, 0.98] : [1, 0.96, 1.02]).map((v) => v * hr * 1.014) }); part(mk, dome(1, 0, TAU, 0, Math.PI * 0.31, 32, 10), acc, { r: [Math.PI / 2 + 0.2, 0, 0], cast: false }); }
  if (P === 'calico') part(head, sphere(hr * 0.75, 14, 10), acc, { p: [hr * 0.35, hr * 0.35, 0], s: [0.9, 0.8, 1] });
  if (P === 'tabby') for (const x of [-0.18, 0, 0.18]) part(head, capsule(0.007, hr * 0.22, 3, 6), acc, { p: [x * hr, hr * 0.62, hr * 0.68], r: [-0.6, 0, x * 2] });
  if (P === 'corgi' || P === 'saddle' || P === 'tux') part(head, capsule(hr * 0.13, hr * 0.7, 4, 8), white, { p: [0, hr * 0.35, hr * 0.85], r: [-0.25, 0, 0], s: [1, 1, 0.5] }); // white blaze
  // muzzle: dogs get a snout, cats a soft pad
  const mouth = group(head, { p: [0, -hr * 0.55, hr * (cat ? 0.95 : 1.15)] });
  const muz = P === 'points' ? acc : (P === 'calico' ? belly : (cat ? belly : white));
  if (cat) {
    for (const s of [-1, 1]) part(head, sphere(hr * 0.3, 12, 10), P === 'points' ? acc : belly, { p: [s * hr * 0.2, -hr * 0.3, hr * 0.78], s: [1, 0.8, 0.8] });
    part(head, sphere(hr * 0.12, 10, 8), M('ceramic', 'rose'), { p: [0, -hr * 0.12, hr * 0.98], s: [1.3, 0.8, 0.8] });
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) part(head, cyl(0.0024, 0.0024, hr * (B.ruff ? 1.2 : 0.9), 4), M('ceramic', 'cream'), { p: [s * hr * 0.62, -hr * 0.28 + k * 0.03, hr * 0.7], r: [0, 0, Math.PI / 2 + s * (0.12 - k * 0.2)] });
    if (B.ruff) for (const s of [-1, 1]) part(head, sphere(hr * 0.42, 12, 10), coat, { p: [s * hr * 0.78, -hr * 0.3, hr * 0.15], s: [0.8, 1, 1] }); // cheek fluff
  } else {
    const sk = B.snoutK || 1;
    part(head, capsule(hr * 0.42, hr * 0.5 * sk, 6, 14), P === 'urajiro' ? belly : muz, { p: [0, -hr * 0.3, hr * (0.6 + 0.25 * sk)], r: [Math.PI / 2, 0, 0], s: [1.1, 1, 0.85] });
    part(head, sphere(hr * 0.2, 12, 10), M('ink'), { p: [0, -hr * 0.12, hr * (1.0 + 0.4 * sk)], s: [1.3, 0.9, 0.9] });
    const tongue = part(head, sphere(hr * 0.16, 10, 8), M('ceramic', 'rose'), { p: [0, -hr * 0.62, hr * (0.8 + 0.32 * sk)], s: [0.9, 0.4, 1.2] }); tongue.visible = false; head.userData.tongue = tongue;
    if (P === 'urajiro') for (const s of [-1, 1]) { part(head, sphere(hr * 0.36, 12, 10), belly, { p: [s * hr * 0.55, -hr * 0.32, hr * 0.5], s: [1, 0.8, 0.8] }); part(head, sphere(hr * 0.1, 8, 6), belly, { p: [s * hr * 0.34, hr * 0.45, hr * 0.85], s: [1.3, 0.8, 0.5] }); }
  }
  // an open mouth that grows for yawns, panting and barks
  const maw = part(head, sphere(hr * 0.2, 10, 8), M('ceramic', '#6A2630'), { p: [0, -hr * 0.55, hr * (cat ? 0.82 : 0.85 + 0.3 * (B.snoutK || 1))], s: [cat ? 0.8 : 1, 0.05, cat ? 0.9 : 1.3], cast: false }); maw.visible = false; const mawY = -hr * 0.55; head.userData.maw = maw;
  // eyes + cheeks
  const eyes = [];
  const eyeC = B.eyes || (cat ? (c.coat === 'ink' || c.coat === 'charcoal' ? '#3E6A3A' : c.coat === 'white' ? '#3E7FB8' : '#7A6A2A') : '#2A1E18');
  for (const s of [-1, 1]) {
    eyes.push(eye(head, hr * (cat ? 0.3 : 0.27), s * hr * (cat ? 0.42 : 0.4), hr * 0.14, hr * 0.8, eyeC));
    part(head, sphere(hr * 0.15, 10, 8), M('ceramic', 'blush'), { p: [s * hr * 0.62, -hr * 0.22, hr * 0.66], s: [1, 0.6, 0.4], cast: false });
  }
  // ears
  const ears = [], earM = P === 'points' ? acc : (P === 'saddle' ? M('enamel', c.coat) : coat);
  for (const s of [-1, 1]) {
    const E = c.ears;
    if (cat) {
      const big = E === 'lynx' ? 1.3 : E === 'big' ? 1.35 : 1;
      const e = group(head, { p: [s * hr * 0.55, hr * 0.72, -hr * 0.05], r: [0, 0, s * -0.3] });
      part(e, cone(hr * 0.36 * big, hr * 0.7 * big, 4), earM, { p: [0, hr * 0.3 * big, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 0.55] });
      part(e, cone(hr * 0.22 * big, hr * 0.45 * big, 4), M('ceramic', 'blush'), { p: [0, hr * 0.26 * big, hr * 0.07], r: [0, Math.PI / 4, 0], s: [1, 1, 0.3] });
      if (E === 'lynx' || E === 'tufted') part(e, cone(hr * 0.07, hr * 0.42, 5), acc, { p: [0, hr * 0.78 * big, 0] });
      if (E === 'lynx') part(e, sphere(hr * 0.14, 8, 6), belly, { p: [0, hr * 0.2, hr * 0.1], s: [1, 1.4, 0.5] });
      ears.push(e);
    } else if (E === 'shiba' || E === 'corgi' || E === 'perky') {
      const k = E === 'corgi' ? 1.45 : E === 'shiba' ? 0.9 : 1;
      const e = group(head, { p: [s * hr * (E === 'corgi' ? 0.5 : 0.52), hr * 0.68, -hr * 0.02], r: [E === 'shiba' ? 0.25 : 0, 0, s * -(E === 'corgi' ? 0.38 : 0.28)] });
      part(e, cone(hr * 0.34 * k, hr * 0.62 * k, 4), coat, { p: [0, hr * 0.27 * k, 0], r: [0, Math.PI / 4, 0], s: [1, 1, E === 'shiba' ? 0.75 : 0.5] });
      part(e, cone(hr * 0.2 * k, hr * 0.4 * k, 4), M('ceramic', E === 'shiba' ? c.belly : 'blush'), { p: [0, hr * 0.24 * k, hr * 0.06], r: [0, Math.PI / 4, 0], s: [1, 1, 0.3] });
      ears.push(e);
    } else {
      const floppy = E === 'floppy' || E === 'fold' || E === 'long', long = E === 'long';
      const e = group(head, { p: [s * hr * 0.7, hr * (floppy ? 0.5 : 0.65), -hr * 0.1], r: floppy ? [0, 0, s * (E === 'fold' ? 2.2 : 2.75)] : [0, 0, s * -0.25] });
      part(e, sphere(hr * 0.42, 12, 10), P === 'solid' || P === 'chest' ? coat : acc, { p: [0, hr * (long ? 0.55 : 0.38), 0], s: [0.7, long ? 1.75 : 1.15, 0.3] });
      ears.push(e);
    }
  }
  // headwear
  if (c.acc === 'bow') { for (const s of [-1, 1]) part(head, sphere(hr * 0.2, 10, 8), M('ceramic', c.collar), { p: [hr * 0.45 + s * hr * 0.18, hr * 0.78, hr * 0.2], s: [1.2, 0.8, 0.5] }); part(head, sphere(hr * 0.09, 8, 6), brass, { p: [hr * 0.45, hr * 0.78, hr * 0.22] }); }
  if (c.acc === 'flower') for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.43; part(head, sphere(hr * 0.12, 8, 6), M('ceramic', ['coral', 'butter', 'white', 'lilac'][i % 4]), { p: [Math.sin(a) * hr * 0.72, hr * 0.72 + Math.cos(a) * hr * 0.12, Math.cos(a) * hr * 0.1] }); }
  if (c.acc === 'hat') { const h = group(head, { p: [0, hr * 0.92, -hr * 0.02], r: [-0.15, 0, 0.12] }); part(h, cyl(hr * 0.62, hr * 0.62, 0.012, 18), M('enamel', 'sand')); part(h, cyl(hr * 0.36, hr * 0.42, hr * 0.42, 16), M('enamel', 'sand'), { p: [0, hr * 0.2, 0] }); part(h, cyl(hr * 0.43, hr * 0.43, hr * 0.1, 16), M('enamel', c.collar), { p: [0, hr * 0.06, 0] }); }
  // legs: brass ball joint at the shoulder/hip, tapered leg, porcelain paw
  const legs = [];
  const socks = P === 'socks' || P === 'urajiro' || P === 'corgi' || P === 'tux' || P === 'saddle' || P === 'calico';
  for (const [x, z, front] of [[1, 1, 1], [-1, 1, 1], [1, -1, 0], [-1, -1, 0]]) {
    const hip = group(body, { p: [x * br * 0.62, -br * 0.35, z * bl * 0.42] });
    part(hip, sphere(br * 0.36, 10, 8), brass, { s: [0.7, 0.7, 0.7] });
    const lr = (cat ? 0.042 : 0.05) * (B.brK || 1) * (B.legK && B.legK < 0.6 ? 1.15 : 1);
    part(hip, lathe([[lr * 0.75, -legH], [lr * 0.85, -legH * 0.5], [lr * 1.15, -0.02], [lr * 0.9, 0.04]], 10, 'petleg' + lr.toFixed(4) + legH.toFixed(4)), P === 'points' ? acc : coat);
    part(hip, sphere(lr * 1.3, 10, 8), P === 'points' ? acc : socks ? white : coat, { p: [0, -legH, lr * 0.35], s: [1, 0.7, 1.3] });
    if (B.ruff) part(hip, sphere(lr * 1.5, 8, 6), coat, { p: [0, -legH * 0.85, lr * 0.2], s: [1, 0.8, 1.1] }); // big snowshoe paws
    legs.push({ hip, front });
  }
  // tail
  const tail = []; const T = c.tail;
  const tailRoot = group(body, { p: [0, br * 0.4, -bl * 0.5 - br * 0.55] });
  if (T === 'curlOver') { // Shiba: a ring curled up over the back
    const ring = group(tailRoot, { p: [0, br * 0.45, br * 0.25] });
    part(ring, torus(br * 0.42, br * 0.2, 10, 20, Math.PI * 1.55), coat, { r: [0, Math.PI / 2, -0.6] });
    part(ring, sphere(br * 0.2, 10, 8), belly, { p: [0, br * 0.1, br * 0.42] });
    tail.push(ring);
  } else if (T === 'fluff') { // Corgi: a little fluffy nub
    part(tailRoot, sphere(br * 0.3, 10, 8), white, { p: [0, br * 0.05, 0.02] }); tail.push(tailRoot);
  } else {
    let tp = group(tailRoot, { r: [cat ? -0.5 : T === 'flag' ? -1.5 : -0.9, 0, 0] });
    const segs = T === 'stub' ? 1 : cat ? (T === 'plume' ? 6 : 5) : T === 'curl' ? 4 : T === 'flag' ? 4 : 3;
    for (let i = 0; i < segs; i++) {
      const thick = T === 'plume' ? 1.8 - i * 0.1 : T === 'feather' ? 1.35 : 1;
      const tr = (cat ? 0.03 : 0.04) * thick * (1 - i * 0.1), L = cat ? 0.075 : 0.07;
      const last = i === segs - 1;
      part(tp, capsule(tr, L, 4, 8), P === 'points' ? acc : last && (P !== 'solid' || T === 'flag') ? white : (T === 'plume' && i % 2 && P === 'tabby' ? acc : coat), { p: [0, L / 2 + tr * 0.5, 0] });
      if (T === 'feather') part(tp, sphere(tr * 1.2, 8, 6), belly, { p: [0, L / 2, -tr * 0.6], s: [0.7, 1.4, 0.8] });
      tail.push(tp);
      tp = group(tp, { p: [0, L + tr * 0.8, 0], r: [T === 'curl' ? -0.6 : cat ? 0.15 : 0.1, 0, 0] });
    }
  }
  inner.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const st = { t: rng(c.seed)() * 10, phase: 0, blink: 2, sit: 0, lie: 0, wag: 0, dig: 0, side: 0, beg: 0, arch: 0, stalk: 0, stretch: 0, lean: 0, up: 0, nuz: 0, kn: 0, curl: 0, heat: 0, open: 0, last: '', sT: 0 };
  const curl = T === 'curlOver' || T === 'fluff';
  function update(dt, ctx = {}) {
    st.t += dt; const t = st.t, v = ctx.speed || 0, s = ctx.state || (v > 0.15 ? 'walk' : 'idle');
    if (s !== st.last) { st.last = s; st.sT = 0; } st.sT += dt;
    const gait = clamp(v / 2.5, 0, 1), run = clamp((v - 2.5) / 3, 0, 1);
    st.phase += dt * (v > 0.05 ? (cat ? 2.2 : 2.0) * (0.7 + v * 0.42) * (B.legK && B.legK < 0.6 ? 1.5 : 1) : 0);
    const D = (k, on, rate = 6) => { st[k] = damp(st[k], on ? 1 : 0, rate, dt); return st[k]; };
    const sitting = ['sit', 'beg', 'groom', 'bark', 'paw', 'speak', 'boop', 'dance', 'hiss', 'scratch', 'lean', 'slowblink', 'yawn'].includes(s);
    D('sit', sitting); D('lie', ['lie', 'sleep', 'roll', 'dead', 'loaf', 'kneed'].includes(s), 4);
    D('lean', s === 'lean', 3); D('up', s === 'jumpup', 7); D('nuz', s === 'nuzzle' || s === 'slowblink', 5); D('kn', s === 'kneed', 4); D('curl', cat && s === 'sleep', 2.5);
    const asleep = s === 'sleep' || s === 'dead', yawnK = s === 'yawn' ? Math.sin(Math.PI * clamp(st.sT / 2.3, 0, 1)) : 0, lside = Math.sign(Math.sin(ctx.toward || 0.0001)) || 1;
    st.heat = damp(st.heat, run > 0.2 ? 1 : 0, run > 0.2 ? 1.5 : 0.12, dt);
    const pant = !cat && st.heat > 0.35 && gait < 0.3 && !asleep, idleK = (1 - gait) * (1 - st.sit) * (1 - st.lie); D('dig', ['dig', 'eat', 'sniff'].includes(s));
    D('side', s === 'dead' || s === 'sleep' && !cat, 3); D('beg', s === 'beg' || s === 'dance', 5); D('arch', s === 'hiss', 8); D('stalk', s === 'stalk', 5); D('stretch', s === 'stretch' || s === 'bow', 4);
    const happy = ['happy', 'beg', 'dance', 'paw', 'zoom', 'bow', 'jumpup', 'tailchase'].includes(s);
    st.wag = damp(st.wag, happy ? 1 : s === 'sleep' || s === 'dead' ? 0 : s === 'lean' || s === 'nuzzle' ? 0.7 : 0.35 + gait * 0.4, 4, dt);
    let bob = Math.abs(Math.sin(st.phase * Math.PI)) * (0.025 + run * 0.04) * gait + (happy ? Math.abs(Math.sin(t * 8)) * 0.04 : 0);
    // whole-body tricks
    pose.rotation.y = s === 'tailchase' ? pose.rotation.y + dt * 5.2 : s === 'spin' ? pose.rotation.y + dt * 7 : s === 'dance' ? Math.sin(t * 4) * 0.6 : damp(pose.rotation.y, 0, 8, dt);
    pose.position.y = s === 'pounce' ? Math.max(0, Math.sin(Math.min(1, st.sT / 0.45) * Math.PI)) * 0.28 : 0;
    pose.position.y += st.up * (0.08 + Math.abs(Math.sin(t * 5)) * 0.05) + (s === 'tailchase' ? Math.abs(Math.sin(t * 5.2)) * 0.03 : 0);
    pose.rotation.z = s === 'scratch' ? Math.sin(t * 24) * 0.025 : 0;
    pose.position.z = s === 'pounce' ? Math.min(1, st.sT / 0.45) * 0.35 : damp(pose.position.z, 0, 6, dt);
    // body: sitting tips the rear down, lying lowers everything, digging pitches the nose down
    body.position.y = bodyY + bob - st.lie * bodyY * 0.62 - st.sit * bodyY * 0.18 - st.stalk * bodyY * 0.35 + st.arch * bodyY * 0.25 + st.beg * bodyY * 0.12 + Math.sin(t * (s === 'sleep' ? 1.4 : 2.4)) * 0.004;
    body.rotation.x = -st.sit * 0.55 + st.dig * 0.35 - st.beg * 0.45 + st.stretch * 0.45 + st.stalk * 0.08 - st.up * 0.9 - yawnK * 0.1 + (s === 'tailchase' ? -0.1 : 0);
    const br2 = Math.sin(t * (asleep ? 1.2 : pant ? 9 : 1.9)) * (asleep ? 0.014 : pant ? 0.022 : 0.008), purr = st.kn * Math.sin(t * 26) * 0.004 + (cat && (s === 'sleep' || s === 'lean' || s === 'loaf') ? Math.sin(t * 24) * 0.0025 : 0);
    body.scale.set(1 + br2 * 0.5 + purr, 1 + br2, 1 + br2 * 0.5 + purr);
    body.position.y += st.up * bodyY * 0.25;
    body.position.z = -st.sit * 0.06;
    body.rotation.z = s === 'roll' ? body.rotation.z + dt * 6.5 : s === 'shake' ? Math.sin(t * 40) * 0.35 : damp(body.rotation.z % (Math.PI * 2), st.side * 1.45 + st.lean * lside * 0.17 + Math.sin(t * 0.35) * 0.012 * idleK, 4, dt) + Math.sin(st.phase * Math.PI) * 0.04 * gait;
    legs.forEach((l, i) => {
      const off = [0, Math.PI, Math.PI, 0][i] + (run > 0.3 ? [0, 0.4, Math.PI * 0.6, Math.PI] [i] - [0, Math.PI, Math.PI, 0][i] : 0);
      const sw = Math.sin(st.phase * Math.PI + off) * (0.75 + run * 0.3) * gait;
      let rx = sw;
      if (l.front) {
        rx += st.sit * 0.55 - st.lie * 1.25 - st.beg * 0.6 - st.stretch * 1.2 + st.stalk * 0.5;
        if (s === 'beg' || s === 'dance') rx += -0.5 + Math.sin(t * 7 + i) * 0.35;
        if (s === 'dig') rx += Math.sin(t * 16 + i * 3) * 0.7;
        if (s === 'groom' && i === 0) rx += -1.2 + Math.sin(t * 5) * 0.2;
        if ((s === 'paw' || s === 'boop') && i === 0) rx += -1.5 + Math.sin(t * 3) * 0.1;
        if (s === 'loaf') rx = -0.1 + 1.6 * st.lie - 1.25 * st.lie; // tucked under
        if (s === 'dead') rx += 0.6;
        rx += -st.up * 1.3 - yawnK * 0.3 + Math.sin(t * 0.55 + i * 1.7) * 0.05 * idleK;
        if (s === 'kneed') rx = -0.15 + Math.sin(t * 5 + i * Math.PI) * 0.55;
      } else rx += st.sit * 1.35 + st.lie * 1.35 + st.beg * 0.8 - st.stalk * 0.3 + (s === 'dead' ? -0.6 : 0) + Math.sin(t * 0.5 + i) * 0.04 * idleK + (asleep && !cat ? Math.max(0, Math.sin(t * 0.8 + c.seed) - 0.8) * Math.sin(t * 22 + i) * 2.4 : 0);
      if (s === 'scratch' && i === 3) rx = -1.0 + Math.sin(t * 24) * 0.42;
      l.hip.rotation.x = rx;
    });
    // head: looks around, tracks ctx.look, tucks in to sleep, bobs to groom
    const lookY = clamp(ctx.look || 0, -1.1, 1.1);
    head.rotation.y = damp(head.rotation.y, lookY + (Math.sin(t * 0.37) * 0.42 * Math.max(0, Math.sin(t * 0.13 + 1)) + Math.sin(t * 0.6) * 0.1) * (1 - st.lie) * (s === 'sniff' ? 3 : 1) * (s === 'tailchase' ? 0 : 1) + (s === 'tailchase' ? 1.0 : 0) + st.curl * 1.15, 5, dt);
    head.rotation.x = st.sit * 0.45 - st.dig * 0.5 + st.beg * 0.6 - st.stretch * 0.3 + st.stalk * 0.2 + (s === 'sleep' ? 0.55 : 0) + (s === 'groom' ? 0.6 + Math.sin(t * 6) * 0.15 : 0)
      + (s === 'bark' || s === 'speak' ? -0.3 + Math.abs(Math.sin(t * 12)) * 0.2 : 0) + (s === 'boop' ? 0.3 + Math.max(0, Math.sin(t * 4)) * 0.4 : 0) + Math.sin(t * 1.3) * 0.04 - yawnK * 0.6 + st.nuz * (-0.3 + Math.sin(t * 7) * 0.2) + st.curl * 0.35 - st.up * 0.3 - st.open * 0.12;
    head.rotation.z = s === 'scratch' ? 0.3 : s === 'lean' || s === 'slowblink' ? lside * 0.16 : happy ? Math.sin(t * 3) * 0.15 : (ctx.tilt || 0) + (s === 'idle' && Math.sin(t * 0.37) > 0.93 ? 0.35 : 0);
    neck.rotation.x = -st.lie * 0.3 + st.arch * 0.3;
    // an open mouth: yawns, panting and barks
    st.open = damp(st.open, s === 'yawn' ? yawnK : pant ? 0.35 + Math.sin(t * 12) * 0.1 : s === 'bark' || s === 'speak' ? Math.abs(Math.sin(t * 10)) * 0.7 : 0, 14, dt);
    const mw = head.userData.maw; if (mw) { mw.visible = st.open > 0.05; mw.scale.y = 0.05 + st.open * 0.75; mw.position.y = mawY - st.open * hr * 0.14; }
    if (head.userData.tongue) head.userData.tongue.visible = happy || gait > 0.8 || s === 'bark' || s === 'speak' || s === 'dead' || pant || yawnK > 0.4;
    // tail: dogs wag side to side, cats sway slowly and curl up the tip; a raised bottlebrush when hissing
    tail.forEach((seg, i) => {
      if (curl) { seg.rotation.z = Math.sin(t * (6 + st.wag * 10)) * (0.08 + st.wag * 0.22); return; }
      if (cat) { seg.rotation.y = st.curl * 0.55; seg.rotation.z = Math.sin(t * 1.6 - i * 0.6) * (0.18 + st.wag * 0.25) * (1 - st.arch); if (i) seg.rotation.x = 0.15 + (s === 'walk' ? -0.05 : 0.1) + st.lie * 0.3 - st.arch * 0.15; seg.scale.setScalar(1 + st.arch * 0.5); }
      else seg.rotation.z = Math.sin(t * (6 + st.wag * 10) - i * 0.4) * (0.15 + st.wag * 0.5);
    });
    if (cat && tail[0] && !curl) tail[0].rotation.x = -0.5 - gait * 0.6 + st.lie * 1.2 - (happy ? 0.6 : 0) - st.arch * 1.0 + st.stalk * 0.7;
    // ears flick (flatten when hissing), eyes blink (and close to sleep)
    ears.forEach((e, i) => { if (cat || ['perky', 'shiba', 'corgi'].includes(c.ears)) e.rotation.x = Math.max(0, Math.sin(t * 0.9 + i * 2) - 0.92) * 2 + (s === 'bark' || s === 'speak' ? -0.3 : 0) + st.arch * 0.9 + st.stalk * 0.3; });
    st.blink -= dt; if (st.blink < -0.12) st.blink = 2 + Math.random() * 3;
    const closed = s === 'sleep' || s === 'dead' ? 0.08 : yawnK > 0.3 ? 0.1 : s === 'slowblink' ? 0.1 + 0.9 * Math.abs(Math.cos(st.sT * 1.9)) : st.blink < 0 ? 0.15 : (happy || s === 'loaf' || s === 'kneed' || s === 'lean' || s === 'nuzzle') && cat ? 0.45 : s === 'lean' || s === 'nuzzle' ? 0.55 : st.arch > 0.5 ? 1.15 : 1;
    for (const e of eyes) e.scale.y = damp(e.scale.y, closed, 18, dt);
  }
  return { root, update, parts: { body, head, legs, tail }, cfg: c, mouth, height: (bodyY + hr * 2) * c.size };
}
