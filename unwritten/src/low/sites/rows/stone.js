// What the Makers laid for the jars to stand on and for whoever kept them: a sill of dressed blocks under every row,
// one to a jar; the paved walk past the first jars, with a post to each row; and at the head of it, where the road
// comes in, a round of paving, two benches, a cut stone, and the plan of the rows on a sloped slab, a dot to a jar.
// buildStone is a generator (a few ms between yields); it returns what the rest of the place needs of it.

import * as THREE from 'three';
import { makeRng, noise2, TAU } from '../../../core/math.js';
import { ROW, mergeSed } from '../../../world/strata.js';
import { prism, rect, disc, butte } from '../../../world/sedgen.js';
import { F, LANE, ROWS, NROWS, PLACES, FAULTS, PLAN, TABLET, BENCHES, STAND, STEP, BASE, dish, polar, jarAt } from './field.js';

/** A dressed block, its top edge worn round; local x across it, z along; its top at y 0. */
function block(hx, hz, depth, k = 1) {
  const pos = [], sed = [], idx = [], b = 0.035, R = [[hx, hz, -depth, 0.35], [hx, hz, -b, 0.9], [hx - b, hz - b, 0, 1.0]];
  const quad = (a, b2, c, d, s) => { const o = pos.length / 3; for (const p of [a, b2, c, d]) { pos.push(p[0], p[1], p[2]); sed.push((Math.abs(p[1]) > 0.04 ? p[1] * 0.9 : p[0] * 0.55) * k, p[3] ?? s, 0); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  const cn = (r, i) => { const sx = [1, 1, -1, -1][i], sz = [1, -1, -1, 1][i]; return [sx * r[0], r[2], sz * r[1], r[3]]; };
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) quad(cn(R[j], i), cn(R[j], (i + 1) % 4), cn(R[j + 1], (i + 1) % 4), cn(R[j + 1], i));
  quad(cn(R[2], 0), cn(R[2], 1), cn(R[2], 2), cn(R[2], 3));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSed', new THREE.Float32BufferAttribute(sed, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
const mat = (x, y, z, a, tx = 0, tz = 0, sx = 1, sz = 1) => { _e.set(tx, -a, tz, 'YXZ'); _q.setFromEuler(_e); return _m.compose(_v.set(x, y, z), _q, _s.set(sx, 1, sz)); };

/** Strokes cut in stone and dark with age: flat quads on a face (origin o, unit right r, unit up u), all one mesh. */
class Ink {
  constructor() { this.p = []; this.i = []; }
  quad(o, r, u, x0, y0, x1, y1, w) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2, b = this.p.length / 3;
    for (const [x, y] of [[x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx, y0 + ny]]) this.p.push(o[0] + r[0] * x + u[0] * y, o[1] + r[1] * x + u[1] * y, o[2] + r[2] * x + u[2] * y);
    this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  ring(x, y, z, r0, r1, n) { const b = this.p.length / 3; for (let k = 0; k <= n; k++) { const a = k / n * TAU, s = Math.sin(a), c = Math.cos(a); this.p.push(x + c * r0, y, z + s * r0, x + c * r1, y, z + s * r1); } for (let k = 0; k < n; k++) { const o = b + k * 2; this.i.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } }
  mesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setIndex(this.i); g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#4a3524', roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); }
}

export const postAt = (i) => { const r = ROWS[i], e = -(LANE.hw + 0.55); return { ...polar(r.R, LANE.a + e / r.R), h: 1.12 + 0.02 * i }; };

export function* buildStone(site) {
  const { world, near } = site, S = world.strata, M = world.mats, C = world.collision, T = (x, z) => site.y(x, z), r = makeRng(5150), ink = new Ink(), out = {};
  const box = (o) => C.addBox({ climbable: false, blocksCamera: false, tag: 'rows', ...o });
  // ---- the sills
  {
    const im = new THREE.InstancedMesh(block(0.58, STEP / 2 - 0.035, 0.34), M.arch, PLACES.length); let n = 0;
    for (const p of PLACES) {
      const sink = Math.max(0, noise2(p.x * 0.17 + 4, p.z * 0.17) - 0.46) * 0.24, y = p.y + 0.07 - sink; p.top = y;
      im.setMatrixAt(n++, mat(p.x, y, p.z, p.a, r.range(-0.006, 0.006), r.range(-0.012, 0.012)));
      box({ x: p.x, z: p.z, hx: 0.58, hz: STEP / 2, yaw: -p.a, y0: y - 1, y1: y });
      if (n % 120 === 0) yield;
    }
    im.receiveShadow = true; im.name = 'rows-sill'; near.add(im); im.computeBoundingSphere();
  }
  yield;
  // ---- the walk, and the round it starts from
  {
    const L = []; const ux = Math.cos(LANE.a), uz = Math.sin(LANE.a);
    for (let R = LANE.r0 - 1.2, j = 0; R < LANE.r1 - 0.4; R += 0.98, j++) for (let i = 0; i < 3; i++) {
      const e = -1 + i + (j & 1 ? 0.18 : -0.18), x = F.x + ux * R - uz * e, z = F.z + uz * R + ux * e; if (noise2(x * 0.23 + 9, z * 0.23) < 0.34 || r() < 0.07) continue;
      L.push([x, T(x, z) + r.range(0.012, 0.04), z, LANE.a + r.range(-0.03, 0.03), 0.8, r.range(0.48, 0.53)]);
    }
    for (const [R, n] of [[1.62, 9], [2.62, 15], [3.62, 21]]) for (let i = 0; i < n; i++) { const a = (i + (R > 2 && R < 3 ? 0.5 : 0)) / n * TAU, p = polar(R, a); if (R > 3 && r() < 0.16) continue; L.push([p.x, T(p.x, p.z) + r.range(0.012, 0.03), p.z, a, 0.8, R * TAU / n / 2 / 0.94 * 0.93]); }
    const im = new THREE.InstancedMesh(block(0.58, 0.94, 0.16, 1.7), M.floor, L.length);
    L.forEach((o, i) => { const s = 0.02; im.setMatrixAt(i, mat(o[0], o[1], o[2], o[3], r.range(-s, s) * 0.5, r.range(-s, s), o[4], o[5])); });
    im.receiveShadow = true; im.name = 'rows-flags'; near.add(im); im.computeBoundingSphere();
    out.flags = L.length;
    const m = new THREE.Mesh(disc(S, { x: F.x, z: F.z, y: BASE + 0.035, r: 1.06, nu: 40, rings: 6, offset: 0.1 }), M.floor); m.receiveShadow = true; m.name = 'rows-round'; near.add(m);
  }
  yield;
  // ---- a post to every row, its number cut in the side toward the walk
  const laid = [];
  for (let i = 0; i < NROWS; i++) {
    const p = postAt(i), y = T(p.x, p.z), w = 0.17, yaw = -LANE.a;
    laid.push(prism(S, { row: ROW.ARCH, outline: rect(p.x, p.z, w, w, yaw), y0: y - 0.5, y1: y + p.h, rowH: 0.13, maxSeg: 0.4, chamfer: 0.03, amp: 0.014, erosion: 0.02, seed: 900 + i, coord: (q) => (q.y - y) * 0.9 + i * 0.31, scale: (v) => 1 - 0.12 * v, capRings: 1, capLift: 0.03 }));
    C.addBox({ x: p.x, z: p.z, hx: 0.19, hz: 0.19, yaw, y0: y - 1, y1: y + p.h, climbable: false, walkable: false, blocksCamera: false, tag: 'rows' });
    const nx = -Math.sin(LANE.a), nz = Math.cos(LANE.a), o = [p.x + nx * (w * 0.93 + 0.012), y + p.h - 0.2, p.z + nz * (w * 0.93 + 0.012)], rt = [Math.cos(LANE.a), 0, Math.sin(LANE.a)], up = [0, 1, 0];
    // counted in fives: a long stroke for five, a short one for each over
    let q = 0; for (let n = i + 1; n > 0; q++) { const five = n >= 5, hw = five ? 0.1 : 0.045; ink.quad(o, rt, up, -hw, -q * 0.055, hw, -q * 0.055, 0.02); n -= five ? 5 : 1; }
    p.y = y; p.light = new THREE.Vector3(p.x, y + p.h + 0.05, p.z);
    if (i % 4 === 3) yield;
  }
  yield;
  // ---- the plan of the rows
  {
    const P = PLAN, dx = Math.cos(P.a), dz = Math.sin(P.a), top = (x, z) => BASE + (P.lo + P.hi) / 2 + ((x - P.x) * dx + (z - P.z) * dz) / P.d * (P.hi - P.lo);
    laid.push(prism(S, { row: ROW.ARCH, outline: rect(P.x, P.z, P.d / 2 + 0.05, P.w / 2 + 0.05, -P.a), y0: BASE - 0.3, top, rowH: 0.11, maxSeg: 0.35, chamfer: 0.05, amp: 0.014, erosion: 0.018, seed: 931, coord: (q) => q.y * 0.9 + 2.2, capRow: ROW.ARCH, capCoord: () => 0.62 }));
    C.addBox({ x: P.x, z: P.z, hx: P.d / 2 + 0.05, hz: P.w / 2 + 0.05, yaw: -P.a, y0: BASE - 1, y1: BASE + 0.78, climbable: false, walkable: false, blocksCamera: false, tag: 'rows' });
    out.plan = planMesh(P, top, dx, dz); near.add(out.plan.mesh);
  }
  // ---- the benches, their seats toward the rows
  BENCHES.forEach((b, i) => {
    const y = T(b.x, b.z), yaw = -b.a, at = (e) => [b.x - Math.sin(b.a) * e, b.z + Math.cos(b.a) * e];
    laid.push(prism(S, { row: ROW.ARCH, outline: rect(b.x, b.z, 0.24, 0.95, yaw), y0: y + 0.26, y1: y + 0.44, rowH: 0.06, maxSeg: 0.4, chamfer: 0.05, amp: 0.01, erosion: 0.02, seed: 940 + i, capLift: -0.015, coord: (q) => q.y * 1.3 + i }));
    for (const e of [-0.62, 0.62]) { const [x, z] = at(e); laid.push(prism(S, { row: ROW.STONE, outline: rect(x, z, 0.17, 0.15, yaw), y0: y - 0.3, y1: y + 0.27, rowH: 0.1, maxSeg: 0.4, amp: 0.012, erosion: 0.03, seed: 950 + i, cap: false })); }
    C.addBox({ x: b.x, z: b.z, hx: 0.26, hz: 0.97, yaw, y0: y - 1, y1: y + 0.44, climbable: false, blocksCamera: false, tag: 'rows' });
  });
  yield;
  // ---- the cut stone at the head of the walk
  {
    const P = TABLET, y = T(P.x, P.z), fa = P.a + Math.PI, nx = Math.cos(fa), nz = Math.sin(fa), H = 1.55;   // its face looks back at the round
    laid.push(prism(S, { row: ROW.ARCH, outline: rect(P.x, P.z, 0.13, 0.5, -P.a), y0: y - 0.5, y1: y + H, rowH: 0.12, maxSeg: 0.3, chamfer: 0.04, amp: 0.008, erosion: 0.018, seed: 960, coord: (q) => (q.y - y) * 0.5 + 4.4, scale: (v) => 1 - 0.08 * v, capLift: 0.05 }));
    C.addBox({ x: P.x, z: P.z, hx: 0.16, hz: 0.52, yaw: -P.a, y0: y - 1, y1: y + H, climbable: false, walkable: false, blocksCamera: false, tag: 'rows' });
    const rt = [-nz * -1, 0, nx * -1], o = [P.x + nx * 0.142, y, P.z + nz * 0.142], up = [0, 1, 0]; const g = makeRng(77);
    for (let L = 0; L < 6; L++) { let x = -0.38 + g() * 0.03; const ly = 1.36 - L * 0.17; while (x < 0.3) { const bw = 0.05 + g() * 0.09; ink.quad(o, rt, up, x, ly, x + bw, ly, 0.013); for (let t = 0, n = 1 + Math.floor(g() * 3); t < n; t++) { const tx = x + 0.01 + g() * (bw - 0.02), s = g() < 0.5 ? -1 : 1; ink.quad(o, rt, up, tx, ly, tx + (g() - 0.5) * 0.012, ly + s * (0.022 + g() * 0.028), 0.01); } x += bw + 0.03 + g() * 0.035; } }
    out.tablet = new THREE.Vector3(P.x + nx * 0.2, y + 1.05, P.z + nz * 0.2);
  }
  // ---- the place where no jar stands: the ring one wore in its block
  { const f = FAULTS.find((q) => q.kind === 'gap'), p = jarAt(f.row, f.k); ink.ring(p.x, p.top + 0.008, p.z, 0.205, 0.262, 28); ink.ring(p.x, p.top + 0.008, p.z, 0.0, 0.03, 8); }
  yield;
  { const m = new THREE.Mesh(mergeSed(laid), M.arch); m.castShadow = m.receiveShadow = true; m.name = 'rows-laid'; near.add(m); }
  { const m = ink.mesh(); m.receiveShadow = true; m.name = 'rows-cut'; near.add(m); }
  yield;
  // ---- the sand in the jar that is full of it (heaped in its mouth; later, in a heap at its foot)
  {
    const g = new THREE.ConeGeometry(0.2, 0.075, 14, 3), n = g.attributes.position.count, sd = new Float32Array(n * 3), q = g.attributes.position;
    for (let i = 0; i < n; i++) { const x = q.getX(i), z = q.getZ(i), rr = Math.hypot(x, z) / 0.2; q.setY(i, 0.075 * Math.exp(-rr * rr * 2.2) - 0.008 + 0.01 * noise2(x * 30, z * 30)); sd[i * 3] = 0.3 + rr * 0.05; sd[i * 3 + 1] = 0.85; sd[i * 3 + 2] = 1; }
    g.computeVertexNormals(); g.setAttribute('aSed', new THREE.BufferAttribute(sd, 3));
    out.sand = new THREE.Mesh(g, M.terrain); out.sand.receiveShadow = true; out.sand.name = 'rows-sand'; near.add(out.sand);
  }
  void butte; void dish; void STAND;
  return out;
}

/** The plan: thirteen lines of small glazed dots let into the slab, a dot to a jar. A row that hums has light in it. */
function planMesh(P, top, dx, dz) {
  const rx = -dz, rz = dx, g = new THREE.BufferGeometry(), pos = [], q = [], sl = Math.hypot(1, (P.hi - P.lo) / P.d);
  for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const a = u * P.w / 2 * 0.985, b = (v - 0.5) * P.d * 0.985, x = P.x + rx * a + dx * b, z = P.z + rz * a + dz * b; pos.push(x, top(x, z) + 0.006, z); q.push(a, (b + P.d / 2) - 0.075); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 2)); g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); void sl;
  if (g.attributes.normal.getY(0) < 0) { g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); }
  const f = FAULTS.find((o) => o.kind === 'gap');
  const U = { uA0: { value: ROWS.map((r) => r.a0 - P.a) }, uN: { value: ROWS.map((r) => r.n) }, uLit: { value: new Array(NROWS).fill(0) }, uNote: { value: new THREE.Vector3(-1, 0, 0) }, uK: { value: P.k }, uGap: { value: new THREE.Vector2(f.row, f.k) }, uT: { value: 0 }, uNight: { value: 0 }, uWarmK: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aQ; varying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = aQ;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uA0[${NROWS}]; uniform float uN[${NROWS}]; uniform float uLit[${NROWS}]; uniform vec3 uNote; uniform float uK; uniform vec2 uGap; uniform float uT; uniform float uNight; varying vec2 vQ; vec3 planGlow = vec3(0.0);`)
      .replace('#include <color_fragment>', `
        float R = length(vQ) / uK, an = atan(vQ.x, vQ.y), fi = (R - 13.0) / 5.2, ri = floor(fi + 0.5), cov = 0.0; vec3 col = vec3(0.05, 0.13, 0.13);
        float px = fwidth(vQ.x) + fwidth(vQ.y), aa = max(0.0012, px * 0.55);
        if (ri >= 0.0 && ri < ${NROWS}.0) {
          int i = int(ri); float Ri = 13.0 + 5.2 * ri, t = (an - uA0[i]) * Ri / 1.9, k = clamp(floor(t + 0.5), 0.0, uN[i] - 1.0);
          float d = length(vec2(t - k, 0.0) * 1.9 * uK + vec2(0.0, (R - Ri) * uK)), gap = step(abs(ri - uGap.x) + abs(k - uGap.y), 0.1);
          float dot_ = 1.0 - smoothstep(0.0115 - aa, 0.0115 + aa, d), hol = dot_ * smoothstep(0.0082 - aa, 0.0082 + aa, d);
          cov = mix(dot_, hol, gap); float lit = uLit[i] * (0.75 + 0.25 * sin(uT * 0.9 - ri * 0.7 - k * 0.05));
          float at = (1.0 - smoothstep(0.0, 1.6, abs(k - uNote.y))) * step(abs(ri - uNote.x), 0.1) * uNote.z;
          col = mix(vec3(0.045, 0.06, 0.055), vec3(0.16, 0.42, 0.4), clamp(uLit[i], 0.0, 1.0));
          planGlow = (vec3(0.4, 0.95, 0.82) * lit * mix(0.9, 0.7, uNight) + vec3(1.0, 0.86, 0.55) * at * mix(3.0, 1.6, uNight)) * (1.0 - gap);
        }
        // where he is standing: a ring; and the walk, a line
        float dr = abs(length(vQ) - 0.032), ln = abs(vQ.x + tan(${(P.a - LANE.a).toFixed(5)}) * vQ.y) * cos(${(P.a - LANE.a).toFixed(5)});
        float ring = 1.0 - smoothstep(0.0036, 0.0036 + aa, dr), lane = (1.0 - smoothstep(0.0022, 0.0022 + aa, ln)) * step(vQ.x, 0.0) * step(0.05, length(vQ)) * step(length(vQ), 1.08) * 0.8;
        if (max(ring, lane) > cov) { cov = max(ring, lane); col = vec3(0.32, 0.12, 0.07); planGlow = vec3(0.0); }
        if (cov < 0.02) discard;
        diffuseColor = vec4(col, cov);`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += planGlow;');
  };
  const mesh = new THREE.Mesh(g, m); mesh.name = 'rows-plan'; mesh.renderOrder = 2; mesh.receiveShadow = true;
  return { mesh, U };
}
