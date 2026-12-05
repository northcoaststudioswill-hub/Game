// Armour and equipment. Plate is cut from the body's own surface at an offset, so it fits the
// anatomy it covers; each piece names the bones it rides on. Mechanical parts (the valve ram,
// the blade) are machined from primitives and attached to bone sockets.
import * as THREE from 'three';
import { shell, trim, M, lerp3, add3 } from './anatomy.js';
import { smax, smin } from '../core/sdf.js';

const D2R = Math.PI / 180;
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm3 = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function buildGear(def, J, body, bodyF, { u, mat, q }) {
  const G = def.gear || {};
  const pieces = [], covers = [], attached = [], sockets = {};
  if (G.none) return { pieces, covers, attached, sockets, ram: null, cape: null, solid: () => 1e9 };
  const B = bodyF; // fast field for shells
  const H = 0.0062 * u / q;
  const solidParts = [];
  // a plate with optional gilt edge
  function plate(name, { off, thick, mask, box, bones, fixed, trimW = 0, trimMat = 'gilt', m = 'plate', cover = true, h = H, k = 0.006 }) {
    // a shell must be several grid cells thick or the mesher tears it
    thick = Math.max(thick, 2.4 * h / u);
    const fn = shell(B, (off + thick * 0.25) * u, thick * u, mask, k * u);
    const piece = { name, mat: m, fn, box, h, bones, fixed };
    pieces.push(piece);
    solidParts.push(fn);
    if (trimW > 0) {
      // the gilt edge is part of the same surface: one mesh, blended by a per-vertex weight
      const tf = trim(B, (off + thick * 0.72) * u, thick * 0.9 * u, mask, trimW * 1.15 * u, 0.002 * u);
      piece.fn = (x, y, z) => smin(fn(x, y, z), tf(x, y, z), 0.0016 * u);
      piece.trim = tf; piece.plain = fn; piece.trimMat = trimMat;
      piece.h = Math.min(h, thick * u * 0.9 / 2.4);
    }
    if (cover && off < 0.05) covers.push((x, y, z) => Math.max(mask(x, y, z), B.d(x, y, z) - (off + thick) * u));
  }
  const bx = (c, r) => [c[0] - r[0], c[1] - r[1], c[2] - r[2], c[0] + r[0], c[1] + r[1], c[2] + r[2]];
  const U = (v) => v * u;
  const ch = def.build.chest ?? 1;

  // ---------------- cuirass: the anatomical (muscle) cuirass of the Accredited
  if (G.cuirass !== false) {
    const c = G.cuirass || {};
    const mask = M.andS(U(0.012),
      M.slab(J.spine1[1] - U(c.low ?? 0.05), J.neck[1] - U(0.024)),
      M.cyl([0, 0, -U(0.01)], U(0.205) * ch),
      M.not(M.ball(add3(J.upperR, [U(0.01), -U(0.01), 0]), U(0.078))),
      M.not(M.ball(add3(J.upperL, [-U(0.01), -U(0.01), 0]), U(0.078))),
      M.not(M.cyl([0, 0, J.neck[2]], U(0.062))));
    plate('cuirass', {
      off: c.off ?? 0.014, thick: 0.0075, mask, trimW: 0.011, bones: ['spine1', 'spine2', 'chest'],
      box: [-U(0.27), J.spine1[1] - U(0.1), -U(0.2), U(0.27), J.neck[1] + U(0.03), U(0.2)],
    });
    // the gilt sun on the breast, a raised disc
    if (c.sun !== false) {
      const C = [0, J.chest[1] + U(0.005), 0];
      const disc = M.andS(U(0.003), M.ell([0, C[1], U(0.15)], [U(0.034), U(0.034), U(0.08)]), M.half([0, 0, -1], [0, 0, U(0.05)]));
      const fn = shell(B, U(0.0235), U(0.004), disc, U(0.002));
      pieces.push({ name: 'sun', mat: c.sunMat || 'gilt', fn, box: [-U(0.05), C[1] - U(0.05), 0, U(0.05), C[1] + U(0.05), U(0.2)], h: H * 0.6, bones: ['chest'], fixed: { chest: 1 } });
    }
  }
  // ---------------- gorget
  if (G.gorget !== false) {
    const g = G.gorget || {};
    const top = J.neck[1] + U(g.high ?? 0.03);
    const mask = M.andS(U(0.008), M.slab(J.neck[1] - U(0.05), top), M.cyl([0, 0, J.neck[2]], U(0.115)));
    plate('gorget', { off: 0.012, thick: 0.008, mask, trimW: 0.01, fixed: { chest: 0.65, neck: 0.35 }, box: bx([0, J.neck[1], J.neck[2]], [U(0.13), U(0.09), U(0.13)]) });
  }
  // ---------------- fauld: lames round the waist
  {
    const n = G.fauld ?? 3;
    for (let i = 0; i < n; i++) {
      const y = J.spine1[1] - U(0.065) - i * U(0.05);
      const mask = M.andS(U(0.006), M.slab(y - U(0.03), y + U(0.026)), M.cyl([0, 0, 0], U(0.27)));
      plate('fauld' + i, { off: 0.026 + i * 0.004, thick: 0.006, mask, trimW: i === n - 1 ? 0.008 : 0, m: G.fauldMat || 'plate', fixed: i === 0 ? { spine1: 0.5, pelvis: 0.5 } : { pelvis: 1 }, box: [-U(0.25), y - U(0.06), -U(0.2), U(0.25), y + U(0.06), U(0.2)] });
    }
  }
  // ---------------- tassets over the thighs
  for (const [s, k] of [['R', -1], ['L', 1]]) {
    const th = J['thigh' + s], kn = J['shin' + s];
    const y0 = J.spine1[1] - U(0.065) - (G.fauld ?? 3) * U(0.05) + U(0.03);
    const mask = M.andS(U(0.01), M.limb(th, kn, -0.12, G.tassetLen ?? 0.32, U(0.13)), M.half([0, 0, -1], [0, 0, th[2] - U(0.035)]), M.slab(-1, y0), M.half([-k, 0, 0], [k * U(0.012), 0, 0]));
    plate('tasset' + s, { off: 0.034, thick: 0.006, mask, trimW: 0.008, m: G.tassetMat || 'plate', fixed: { pelvis: 0.55, ['thigh' + s]: 0.45 }, box: bx(lerp3(th, kn, 0.1), [U(0.14), U(0.16), U(0.14)]) });
  }
  // ---------------- shoulders
  for (const [s, k] of [['R', -1], ['L', 1]]) {
    const sh = J['upper' + s], c = add3(sh, [k * U(0.022), U(0.018), 0]);
    const p = G.pauldron || {};
    const R0 = U(0.098 * (p.size ?? 1));
    const dome = M.andS(U(0.01), M.ball(c, R0), M.half([0, -1, 0], [0, sh[1] - U(0.05), 0]), M.half([-k, 0, 0], [sh[0] - k * U(0.065), 0, 0]));
    plate('pauldron' + s, { off: 0.022 * (p.size ?? 1), thick: 0.008, mask: dome, trimW: 0.01, m: p.mat || 'plate', fixed: { ['upper' + s]: 0.72, ['clav' + s]: 0.28 }, box: bx(c, [R0 + U(0.05), R0 + U(0.05), R0 + U(0.05)]) });
    const lames = p.lames ?? 2;
    for (let i = 0; i < lames; i++) {
      const yt = sh[1] - U(0.045) - i * U(0.038), yb = yt - U(0.044);
      const mask = M.andS(U(0.008), M.ball(c, R0 * 1.12), M.slab(yb, yt), M.half([-k, 0, 0], [sh[0] - k * U(0.02), 0, 0]));
      plate('lame' + s + i, { off: 0.026 + i * 0.004, thick: 0.007, mask, trimW: 0.007, fixed: { ['upper' + s]: 1 }, box: bx(c, [R0 + U(0.06), R0 + U(0.09), R0 + U(0.06)]) });
    }
    if (p.fin) {
      // a raised gilt fin along the top of the dome (Lucan)
      const fin = M.andS(U(0.004), M.ball(c, R0 * 0.92), M.half([0, -1, 0], [0, sh[1] - U(0.01), 0]), M.slab(-1, 9), (x, y, z) => Math.abs(z - c[2]) - U(0.006));
      pieces.push({ name: 'fin' + s, mat: 'gilt', fn: shell(B, U(0.04), U(0.03), fin, U(0.004)), box: bx(c, [R0 + U(0.08), R0 + U(0.08), U(0.03)]), h: H * 0.7, fixed: { ['upper' + s]: 0.72, ['clav' + s]: 0.28 } });
    }
  }
  // ---------------- arms
  for (const [s, k] of [['R', -1], ['L', 1]]) {
    const sh = J['upper' + s], el = J['fore' + s], wr = J['hand' + s];
    // couter: the elbow cop
    const cop = M.andS(U(0.008), M.ball(el, U(0.056)), M.half([0, 0, 1], [0, 0, el[2] + U(0.012)]));
    plate('couter' + s, { off: 0.013, thick: 0.007, mask: cop, trimW: 0.007, fixed: { ['upper' + s]: 0.5, ['fore' + s]: 0.5 }, box: bx(el, [U(0.09), U(0.09), U(0.09)]) });
    // rerebrace: a half-shell on the outer upper arm
    const rr = M.andS(U(0.008), M.limb(sh, el, 0.42, 0.86, U(0.09)), M.half([-k, 0, 0], [sh[0] + k * U(0.0), 0, 0]));
    plate('rerebrace' + s, { off: 0.011, thick: 0.006, mask: rr, trimW: 0.006, fixed: { ['upper' + s]: 1 }, box: bx(lerp3(sh, el, 0.6), [U(0.1), U(0.12), U(0.1)]) });
    if (G.ram === s) continue;
    const vb = M.andS(U(0.008), M.limb(el, wr, 0.14, 0.9, U(0.09)));
    plate('vambrace' + s, { off: 0.011, thick: 0.006, mask: vb, trimW: 0.008, fixed: { ['fore' + s]: 1 }, box: bx(lerp3(el, wr, 0.5), [U(0.1), U(0.15), U(0.1)]) });
  }
  // ---------------- legs
  for (const [s, k] of [['R', -1], ['L', 1]]) {
    const th = J['thigh' + s], kn = J['shin' + s], an = J['foot' + s], to = J['toe' + s];
    const cu = M.andS(U(0.008), M.limb(th, kn, 0.3, 0.9, U(0.13)), M.half([0, 0, -1], [0, 0, th[2] - U(0.005)]));
    plate('cuisse' + s, { off: 0.012, thick: 0.007, mask: cu, trimW: 0.006, fixed: { ['thigh' + s]: 1 }, box: bx(lerp3(th, kn, 0.6), [U(0.13), U(0.17), U(0.13)]) });
    const pc = add3(kn, [0, 0, U(0.028)]);
    const po = M.andS(U(0.008), M.ball(pc, U(0.064)), M.half([0, 0, -1], [0, 0, kn[2] - U(0.002)]));
    plate('poleyn' + s, { off: 0.017, thick: 0.008, mask: po, trimW: 0.009, fixed: { ['thigh' + s]: 0.45, ['shin' + s]: 0.55 }, box: bx(pc, [U(0.1), U(0.1), U(0.1)]) });
    const gr = M.andS(U(0.008), M.limb(kn, an, 0.13, 0.82, U(0.1)));
    plate('greave' + s, { off: 0.01, thick: 0.006, mask: gr, trimW: 0.007, fixed: { ['shin' + s]: 1 }, box: bx(lerp3(kn, an, 0.47), [U(0.1), U(0.2), U(0.1)]) });
    // bronze toe caps
    const tc = M.andS(U(0.006), M.ball(add3(to, [0, 0, U(0.035)]), U(0.05)), M.half([0, 0, -1], [0, 0, to[2] - U(0.005)]));
    plate('toe' + s, { off: 0.004, thick: 0.004, mask: tc, m: 'bronze', fixed: { ['toe' + s]: 0.7, ['foot' + s]: 0.3 }, box: bx(add3(to, [0, 0, U(0.03)]), [U(0.07), U(0.06), U(0.08)]), cover: false });
  }
  // ---------------- House cloth: tabard panels front and back
  if (G.tabard) {
    const t = G.tabard;
    for (const front of [1, -1]) {
      const mask = M.andS(U(0.01), M.slab(J['shinR'][1] + U(t.len ?? 0.2), J.chest[1] + U(0.06)), (x, y, z) => Math.abs(x) - U(t.w ?? 0.085), M.half([0, 0, -front], [0, 0, 0]));
      pieces.push({ name: 'tabard' + front, mat: 'cloth', fn: shell(B, U(0.034), U(0.004), mask, U(0.004)), box: [-U(0.12), J.shinR[1], -U(0.24), U(0.12), J.chest[1] + U(0.1), U(0.24)], h: H, bones: ['spine2', 'spine1', 'pelvis', 'thighR', 'thighL'] });
    }
  }

  // ---------------- sockets
  for (const s of ['R', 'L']) {
    const wr = J['hand' + s], m = J['fM0' + s];
    const g = new THREE.Group();
    // grip centre: in the curled fingers, just off the palm
    const a = (def.aPose ?? 50) * D2R, k = s === 'R' ? -1 : 1;
    const c = lerp3(wr, m, 0.75);
    g.position.set(c[0] - wr[0] - k * Math.cos(a) * U(0.016), c[1] - wr[1] - Math.sin(a) * U(0.016), c[2] - wr[2] + U(0.004));
    attached.push({ bone: 'hand' + s, obj: g });
    sockets['grip' + s] = g;
  }
  // ---------------- the blade
  if (G.sword) {
    const sw = buildSword(G.sword, u, mat);
    sockets.gripR.add(sw.group);
    sockets.blade = sw;
  }
  // ---------------- the valve ram
  let ram = null;
  if (G.ram) {
    ram = buildRam(def, J, B, u, mat, G.ram, pieces, covers);
    attached.push({ bone: 'fore' + G.ram, obj: ram.group });
  }
  // ---------------- Seren's washer on its cord
  if (G.washer) attached.push({ bone: 'chest', obj: buildWasher(J, B, u, mat) });

  const solid = (x, y, z) => { let d = 1e9; for (const f of solidParts) { const v = f(x, y, z); if (v < d) d = v; } return d; };
  // ---------------- cape: a cloth simulated each frame (see anim/cloth.js); hung outside the plate
  let cape = null;
  if (G.cape) {
    const c = G.cape, y = J.chest[1] + U(0.075), pts = [];
    // march in from behind to the first solid (plate or body)
    const backAt = (x, yy) => { let z = -U(0.4); for (let it = 0; it < 200; it++) { if (B.d(x, yy, z) < 0 || solid(x, yy, z) < 0) break; z += U(0.003); } return z; };
    const n = 9;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * U(c.w ?? 0.34), yy = y - Math.abs(x) * 0.3;
      const z = backAt(x, yy);
      pts.push([x, yy, z - U(0.018)]);
    }
    // the deepest point of the back plate below the anchors: the cape must hang clear of it
    let back = pts[4][2];
    for (let yy = J.spine1[1]; yy < y; yy += U(0.03)) for (const x of [0, -U(0.07), U(0.07)]) {
      back = Math.min(back, backAt(x, yy) - U(0.012));
    }
    cape = { top: pts, len: U(c.len ?? 0.62), flare: c.flare ?? 1.35, color: c.color, hem: c.hem, bone: 'chest', back };
  }
  return { pieces, covers, attached, sockets, ram, cape, solid };
}

// ---------------------------------------------------------------------------------------- blade
function buildSword(o, u, mat) {
  const L = (o.len ?? 0.82) * u, W = (o.width ?? 0.026) * u, T = 0.0055 * u;
  const group = new THREE.Group();
  // blade: diamond section with a fuller, tapering to the point; flat-shaded so the bevels catch light
  const seg = 24, P = [], idx = [];
  const sect = (w, t, f) => [[w, 0], [w * 0.55, t * 0.55], [w * 0.22, t * 0.25 * f + t * (1 - f)], [-w * 0.22, t * 0.25 * f + t * (1 - f)], [-w * 0.55, t * 0.55], [-w, 0],
    [-w * 0.55, -t * 0.55], [-w * 0.22, -(t * 0.25 * f + t * (1 - f))], [w * 0.22, -(t * 0.25 * f + t * (1 - f))], [w * 0.55, -t * 0.55]];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, z = 0.11 * u + t * L;
    let w = W * (1 - t * 0.28);
    if (t > 0.86) w *= Math.max(0.02, 1 - (t - 0.86) / 0.14) ** 0.8;
    const fuller = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.1);
    for (const [x, y] of sect(w, T * (1 - t * 0.3), fuller)) P.push(x, y, z);
  }
  const nS = 10;
  for (let i = 0; i < seg; i++) for (let j = 0; j < nS; j++) {
    const a = i * nS + j, b = i * nS + (j + 1) % nS, c = (i + 1) * nS + j, d = (i + 1) * nS + (j + 1) % nS;
    idx.push(a, c, b, b, c, d);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(idx);
  g = g.toNonIndexed(); g.computeVertexNormals();
  const steel = mat.steel;
  const blade = new THREE.Mesh(g, steel); group.add(blade);
  // guard, grip, pommel
  const gm = mat[o.guardMat || 'gilt'];
  const guard = new THREE.Mesh(new THREE.CapsuleGeometry(0.009 * u, (o.guard ?? 0.15) * u, 4, 10), gm);
  guard.rotation.z = Math.PI / 2; guard.position.z = 0.1 * u; guard.scale.set(1, 1, 0.75); group.add(guard);
  for (const k of [-1, 1]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.014 * u, 14, 10), gm); kn.position.set(k * ((o.guard ?? 0.15) / 2 + 0.008) * u, 0, 0.1 * u); group.add(kn); }
  const ric = new THREE.Mesh(new THREE.CylinderGeometry(0.016 * u, 0.02 * u, 0.02 * u, 12), gm); ric.rotation.x = Math.PI / 2; ric.position.z = 0.112 * u; ric.scale.z = 0.45; group.add(ric);
  // wrapped grip: ridged
  const gg = new THREE.LatheGeometry(Array.from({ length: 13 }, (_, i) => new THREE.Vector2(0.0145 * u * (1 + 0.08 * Math.abs(Math.sin(i * 1.7)) - 0.06 * Math.abs(i - 6) / 6), (i / 12 - 0.5) * 0.15 * u)), 14);
  const grip = new THREE.Mesh(gg, mat[o.gripMat || 'leather']); grip.rotation.x = Math.PI / 2; grip.position.z = 0.015 * u; group.add(grip);
  for (const z of [-0.06, 0.088]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.016 * u, 0.0035 * u, 6, 18), gm); r.position.z = z * u; group.add(r); }
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.022 * u, 16, 12), gm); pom.scale.set(1, 1, 0.7); pom.position.z = -0.085 * u; group.add(pom);
  const tip = new THREE.Object3D(); tip.position.z = 0.11 * u + L; group.add(tip);
  const base = new THREE.Object3D(); base.position.z = 0.14 * u; group.add(base);
  return { group, tip, base, len: L };
}

// ---------------------------------------------------------------------------------------- valve ram
// A working machine on the off forearm: a bronze cylinder on fitted straps, a piston and a ram head
// that strikes past the fist, a valve wheel, a pressure gauge with its lamp, a vent.
function buildRam(def, J, B, u, mat, s, pieces, covers) {
  const k = s === 'R' ? -1 : 1, el = J['fore' + s], wr = J['hand' + s];
  const d = norm3(sub3(wr, el)), fa = Math.hypot(...sub3(wr, el));
  let out = norm3(cross3(d, [0, 0, 1])); out = out.map(v => -v * k);
  const fw = cross3(out, d);   // right-handed frame; on the left arm this points back, so the housing is mirrored
  // fitted straps and backing plate, cut from the forearm (bronze)
  const U = (v) => v * u;
  for (const t of [0.22, 0.62]) {
    const mask = M.andS(U(0.004), M.limb(el, wr, t, t + 0.12, U(0.09)));
    const fn = shell(B, U(0.011), U(0.006), mask, U(0.003));
    pieces.push({ name: 'strap' + t, mat: 'bronze', fn, box: [...lerp3(el, wr, t + 0.06).map(v => v - U(0.09)), ...lerp3(el, wr, t + 0.06).map(v => v + U(0.09))], h: 0.005 * u, fixed: { ['fore' + s]: 1 } });
    covers.push((x, y, z) => Math.max(mask(x, y, z), B.d(x, y, z) - U(0.018)));
  }
  {
    const mask = M.andS(U(0.006), M.limb(el, wr, 0.12, 0.86, U(0.09)), (x, y, z) => -((x - el[0]) * out[0] + (y - el[1]) * out[1] + (z - el[2]) * out[2]) + U(0.008));
    pieces.push({ name: 'ramPlate', mat: 'bronze', fn: shell(B, U(0.009), U(0.006), mask, U(0.004)), box: [...lerp3(el, wr, 0.5).map(v => v - U(0.13)), ...lerp3(el, wr, 0.5).map(v => v + U(0.13))], h: 0.005 * u, fixed: { ['fore' + s]: 1 } });
    covers.push((x, y, z) => Math.max(mask(x, y, z), B.d(x, y, z) - U(0.016)));
  }
  // machined parts in a frame: X = out, Y = along the forearm, Z = forward
  const group = new THREE.Group();
  const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(...out), new THREE.Vector3(...d), new THREE.Vector3(...fw));
  const frame = new THREE.Group(); frame.quaternion.setFromRotationMatrix(basis); group.add(frame);
  // the group sits at the elbow, in the forearm bone's rest frame (aligned to the world)
  const R = U(0.062);
  const bronze = mat.bronze, gilt = mat.gilt, steel = mat.steel, dark = mat.dark;
  const cyl = (r0, r1, h, m, seg = 18) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
  const housing = new THREE.Group(); housing.position.set(R, 0, 0); frame.add(housing);
  if (fw[2] < 0) housing.scale.z = -1;
  const body = cyl(U(0.027), U(0.027), U(0.15), bronze); body.position.y = fa * 0.52; housing.add(body);
  for (const y of [0.3, 0.52, 0.74]) { const fl = cyl(U(0.032), U(0.032), U(0.012), bronze); fl.position.y = fa * y; housing.add(fl); }
  // bolts on the flanges
  for (const y of [0.3, 0.74]) for (let i = 0; i < 6; i++) {
    const b = cyl(U(0.004), U(0.004), U(0.016), steel, 6); const a = i / 6 * Math.PI * 2;
    b.position.set(Math.cos(a) * U(0.029), fa * y, Math.sin(a) * U(0.029)); housing.add(b);
  }
  const cap = cyl(U(0.02), U(0.03), U(0.03), bronze); cap.position.y = fa * 0.18; housing.add(cap);
  const vent = cyl(U(0.006), U(0.011), U(0.04), dark, 8); vent.position.set(U(0.012), fa * 0.15, -U(0.012)); vent.rotation.z = 0.6; housing.add(vent);
  // the gauge: brass bezel, glass, needle, and a small amber lamp (canon: lit)
  const gauge = new THREE.Group(); gauge.position.set(U(0.018), fa * 0.42, U(0.03)); gauge.rotation.x = Math.PI / 2; housing.add(gauge);
  gauge.add(cyl(U(0.016), U(0.016), U(0.008), gilt));
  const face = new THREE.Mesh(new THREE.CircleGeometry(U(0.0125), 20), new THREE.MeshStandardMaterial({ color: '#f1e6cc', roughness: 0.4 })); face.rotation.x = -Math.PI / 2; face.position.y = U(0.0045); gauge.add(face);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(U(0.0015), U(0.001), U(0.011)), dark); needle.position.y = U(0.005); needle.geometry.translate(0, 0, U(0.005)); gauge.add(needle);
  const lampMat = new THREE.MeshStandardMaterial({ color: '#ffb347', emissive: new THREE.Color('#ff9a2a'), emissiveIntensity: 1.4, roughness: 0.3 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(U(0.006), 10, 8), lampMat); lamp.position.set(-U(0.03), fa * 0.62, U(0.014)); housing.add(lamp);
  // the valve wheel on the side
  const wheel = new THREE.Group(); wheel.position.set(U(0.026), fa * 0.6, -U(0.014)); wheel.rotation.z = Math.PI / 2; housing.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(U(0.019), U(0.0035), 8, 24), bronze));
  for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(U(0.038), U(0.003), U(0.004)), bronze); sp.rotation.y = i * Math.PI / 4; wheel.add(sp); }
  wheel.children.forEach(c => { if (c.geometry.type === 'TorusGeometry') c.rotation.x = Math.PI / 2; });
  const hub = cyl(U(0.006), U(0.006), U(0.008), gilt); wheel.add(hub);
  // the hose back to the upper strap
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, fa * 0.2, -U(0.02)), new THREE.Vector3(-U(0.01), fa * 0.08, -U(0.045)), new THREE.Vector3(-U(0.045), fa * 0.02, -U(0.03))]), 12, U(0.0055), 8), mat.leather);
  housing.add(hose);
  // piston and ram head: these move
  const piston = new THREE.Group(); piston.position.y = fa * 0.78; housing.add(piston);
  const rod = cyl(U(0.01), U(0.01), U(0.09), steel); rod.position.y = U(0.045); piston.add(rod);
  const head = new THREE.Group(); head.position.y = U(0.1); piston.add(head);
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(U(0.026), U(0.03), U(0.04), 8), bronze); head.add(hb);
  const face2 = new THREE.Mesh(new THREE.CylinderGeometry(U(0.031), U(0.031), U(0.008), 8), steel); face2.position.y = U(0.022); head.add(face2);
  const band = cyl(U(0.031), U(0.031), U(0.006), gilt, 8); band.position.y = -U(0.012); head.add(band);
  group.position.set(0, 0, 0);
  return { group, piston, wheel, needle, lamp, lampMat, rest: fa * 0.78, travel: U(0.075), housing, frame, out, d };
}

// ---------------------------------------------------------------------------------------- washer
function buildWasher(J, B, u, mat) {
  const U = (v) => v * u;
  const y = J.chest[1] - U(0.035);
  let z = U(0.2);
  for (let i = 0; i < 80 && B.d(0.0, y, z) > 0; i++) z -= U(0.003);
  const p = [0.012 * u, y, z + U(0.032)];
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(U(0.015), U(0.0048), 10, 26), mat.bronze);
  ring.position.set(p[0] - J.chest[0], p[1] - J.chest[1], p[2] - J.chest[2]); ring.rotation.set(-0.15, 0, 0.2); g.add(ring);
  // the cord from either side of the collar
  for (const k of [-1, 1]) {
    const a = new THREE.Vector3(k * U(0.06), J.neck[1] - U(0.02) - J.chest[1], U(0.075));
    const m = new THREE.Vector3(k * U(0.03), (y - J.chest[1]) + U(0.06), z - J.chest[2] + U(0.04));
    const b = new THREE.Vector3(p[0] - J.chest[0] + k * U(0.008), p[1] - J.chest[1] + U(0.013), p[2] - J.chest[2]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 10, U(0.0022), 5), mat.leather));
  }
  return g;
}
