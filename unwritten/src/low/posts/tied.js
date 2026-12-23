// What is about the foot of each sounding post and what has been tied to it. The stones it was packed in with, shoved
// into the hole round it and trodden down, worn low on the side people came to; cord wound round the stem over the
// place where it is struck; and on the cord whatever the place down the road had to spare:
//
//   the road's head  a whisk's bound straws      the Rows   a lid, and two finger-loops of clay
//   the Way-House    five knotted cords, one to a road       the town  two floats and a rag of net
//   the kiln         trial rings, each glazed a little more than the last      the Blank  a stylus and a strip of paper
//
// A mesh to a post, made as he first comes near it, and only the nearest one drawn. It leans with the wind and shakes
// when its post is struck. A generator: a few milliseconds at a time.

import { fired } from '../../world/close.js';
import * as THREE from 'three';
import { TAU, makeRng, clamp01 } from '../../core/math.js';
import { Ware, CLAY, lathe, box, stick } from '../sites/house/ware.js';

const WIND = 1.56;                                            // the cord's height on the stem
const dark = (c, k) => c.clone().lerp(CLAY.dark, k), glaze = (k) => CLAY.ochre.clone().lerp(CLAY.teal, k);
let MAT = null; const U = { uT: { value: 0 }, uGust: { value: 0 }, uHit: { value: 0 } };
/** p: { id, x, y, z, yaw }, ground(x, z) the land's height; ends with { m, u }. */
export function* tiedMesh(p, ground) {
  const w = new Ware(), sway = [], r = makeRng(9201 + p.freq | 0);
  {
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw), at = (u, y, v) => [p.x + u * c + v * s, p.y + y, p.z - u * s + v * c], mark = (y0) => { while (sway.length < w.pos.length / 3) { const i = sway.length, y = w.pos[i * 3 + 1] - p.y; sway.push(y0 ? clamp01((y0 - y) / 0.6) : 0); } };
    // the packing stones: two rough rings of them, lying in; on the road's side fewer, and worn flat
    for (let i = 0; i < 22; i++) {
      if (i === 7 || i === 14) yield;
      const a = (i + r.range(-0.3, 0.3)) / 22 * TAU, near = Math.max(0, Math.sin(a)), q = (i % 3 === 1 ? 1.2 : 1.03) + r.range(-0.03, 0.06), R = r.range(0.11, 0.2) * (1 - 0.25 * near), sq = (t) => Math.sign(t) * Math.pow(Math.abs(t), 0.55), u = sq(Math.cos(a)) * q * 0.94, v = sq(Math.sin(a)) * q * 0.82, o = at(u, 0, v), g = new THREE.IcosahedronGeometry(R, 1), P = g.attributes.position;
      if (near > 0.9 && i % 2) continue; for (let k = 0; k < P.count; k++) { const h = 1 + 0.2 * Math.sin(P.getX(k) * 41 + i) * Math.sin(P.getZ(k) * 37 + i * 2); P.setXYZ(k, P.getX(k) * h, Math.min(P.getY(k) * h, R * (0.62 - 0.3 * near)), P.getZ(k) * h); } g.computeVertexNormals();
      w.add(g, [o[0], ground(o[0], o[2]) + R * 0.06, o[2]], [r.range(-0.2, 0.2), r() * TAU, r.range(-0.2, 0.2)], [1.25, 0.8, 0.95], near > 0.7 ? CLAY.cream : [CLAY.sand, CLAY.ochre, CLAY.rose, CLAY.sand][i % 4], 0.35);
    }
    mark(0); yield;
    // the cord: seven turns of it, laid up one over another, and the knot
    for (let i = 0; i < 7; i++) { const o = at(0, WIND + i * 0.021, 0), g = new THREE.TorusGeometry(1, 0.036, 5, 26), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const X = P.getX(k), Y = P.getY(k), l = Math.hypot(X, Y), e = Math.atan2(Y, X), sq = (t, m) => Math.sign(t) * Math.pow(Math.abs(t), 0.62) * m; P.setXY(k, sq(Math.cos(e), 0.352) + Math.cos(e) * (l - 1) * 0.3, sq(Math.sin(e), 0.302) + Math.sin(e) * (l - 1) * 0.3); P.setZ(k, P.getZ(k) * 0.3); } g.computeVertexNormals(); w.add(g, o, [Math.PI / 2 + r.range(-0.012, 0.012), p.yaw, 0], 1, i % 3 === 1 ? CLAY.umber : dark(CLAY.sand, 0.12), 0.35); }
    { const o = at(0.24, WIND + 0.05, 0.29); w.add(new THREE.SphereGeometry(0.03, 7, 5), o, 0, [1.3, 1, 0.9], CLAY.umber, 0.4); } mark(0); yield;
    // what hangs from it: a cord down from the winding, at u along the road's side, and a thing at the end
    const f = 0.335, cord = (u, L, col = CLAY.umber) => { const a = at(u, WIND + 0.02, f - 0.02), b = at(u + 0.012, WIND - L, f + 0.012); stick(w, a, at(u + 0.004, WIND - L * 0.5, f + 0.004), 0.0045, 0.0045, col, 4); stick(w, at(u + 0.004, WIND - L * 0.5, f + 0.004), b, 0.0045, 0.0045, col, 4); return b; }, off = (b, du, dy, dv = 0) => [b[0] + du * c + dv * s, b[1] + dy, b[2] - du * s + dv * c];
    if (p.id === 'pit') { const b = cord(0.2, 0.2); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 0.006 * Math.sqrt(i); stick(w, off(b, Math.cos(a) * q, 0.03, Math.sin(a) * q), off(b, Math.cos(a) * q * 3.4 + 0.01, -0.3 - 0.03 * (i % 3), Math.sin(a) * q * 3.4), 0.0035, 0.002, i % 3 ? CLAY.sand : CLAY.ochre, 3); } for (const h of [0, -0.03, -0.06]) w.add(new THREE.TorusGeometry(0.024 + h * 0.03, 0.006, 4, 10), off(b, 0, h), [Math.PI / 2, 0, 0], 1, CLAY.umber); }
    else if (p.id === 'rows') { const b = cord(0.2, 0.24); w.add(lathe([[0, 0], [0.05, 0.002], [0.095, 0.02], [0.1, 0.03], [0.09, 0.034], [0.03, 0.03], [0.018, 0.055], [0.024, 0.065], [0, 0.068]], 18), off(b, 0, -0.09, 0.0), [Math.PI / 2, p.yaw, 0], 1, (q, m, k) => k.copy(q.y > 0.026 ? CLAY.teal : CLAY.cream)); for (const [u, L] of [[-0.12, 0.17], [-0.17, 0.26]]) { const e = cord(u, L); w.add(new THREE.TorusGeometry(0.024, 0.008, 6, 14), off(e, 0, -0.024), p.yaw, 1, u < -0.15 ? CLAY.rose : CLAY.terra); } }
    else if (p.id === 'house') { for (let i = 0; i < 5; i++) { const L = [0.42, 0.25, 0.33, 0.29, 0.38][i], b = cord((i - 2) * 0.075, L, [CLAY.umber, CLAY.teal, CLAY.terra, CLAY.umber, CLAY.bone][i]); for (let k = 0; k < 1 + ((i * 3) % 4); k++) w.add(new THREE.SphereGeometry(0.011, 6, 4), off(b, -0.002 * k, 0.03 + k * 0.05), 0, [1, 1.2, 1], [CLAY.umber, CLAY.teal, CLAY.terra, CLAY.umber, CLAY.bone][i]); } }
    else if (p.id === 'town') { for (const [u, L, q] of [[0.2, 0.2, 0.062], [0.1, 0.33, 0.05]]) { const b = cord(u, L); w.add(new THREE.SphereGeometry(q, 14, 9), off(b, 0, -q), 0, [1, 1.12, 1], (v, m, k) => { k.copy(CLAY.ochre); if (Math.abs(v.y) < q * 0.16) k.copy(CLAY.umber); }, 0.3); }
      for (let i = 0; i < 6; i++) { const u0 = -0.27 + i * 0.045; let a = at(u0, WIND, f - 0.01); for (let k = 0; k < 5; k++) { const b = at(u0 + (k % 2 ? 0 : 0.022) * (i % 2 ? 1 : -1), WIND - 0.075 * (k + 1), f + 0.004 * k); if (k > 2 && (i + k) % 3 === 0) break; stick(w, a, b, 0.003, 0.003, dark(CLAY.sand, 0.25), 3); a = b; } } }
    else if (p.id === 'kiln') { const b = cord(0.14, 0.12); for (let i = 0; i < 7; i++) w.add(new THREE.TorusGeometry(0.03, 0.0095, 6, 16), off(b, 0.006 * Math.sin(i * 2), -0.022 - i * 0.04, 0.004), p.yaw + (i % 2 ? 1.1 : -0.3), 1, glaze(i / 6)); const e = cord(-0.16, 0.2); for (let i = 0; i < 3; i++) w.add(new THREE.ConeGeometry(0.014, 0.075, 6), off(e, (i - 1) * 0.024, -0.03, 0), [0, p.yaw, (i - 1) * 0.35], 1, [CLAY.bone, CLAY.rose, CLAY.terra][i]); }
    else { const b = cord(0.17, 0.22); stick(w, off(b, -0.01, 0.02), off(b, 0.012, -0.17), 0.008, 0.003, CLAY.wood, 6); const g = new THREE.PlaneGeometry(0.05, 0.36, 1, 10), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const y = P.getY(k); P.setZ(k, 0.018 * Math.sin(y * 17)); } g.computeVertexNormals(); const idx = g.index.array, both = new Uint16Array(idx.length * 2); both.set(idx); for (let k = 0; k < idx.length; k += 3) both.set([idx[k], idx[k + 2], idx[k + 1]], idx.length + k); g.setIndex(new THREE.BufferAttribute(both, 1)); w.add(g, at(-0.12, WIND - 0.17, f + 0.01), p.yaw, 1, CLAY.bone, 0.08); for (let k = 0; k < 5; k++) w.add(box(0.026 - 0.004 * (k % 3), 0.002, 0.002), at(-0.12, WIND - 0.09 - k * 0.035, f + 0.013 + 0.018 * Math.sin((0.08 - k * 0.035) * 17)), p.yaw, 1, CLAY.dark); }
    mark(WIND);
  }
  yield;
  const g = w.geometry(); g.setAttribute('aSw', new THREE.Float32BufferAttribute(sway, 1));
  if (!MAT) { MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
    MAT.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSw; uniform float uT; uniform float uGust; uniform float uHit;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float h = uHit, k = aSw * aSw, f = position.x * 5.0; transformed.x += k * ((0.012 + 0.16 * uGust) * sin(uT * 1.7 + f) + 0.03 * h * sin(uT * 31.0 + f)); transformed.z += k * ((0.012 + 0.14 * uGust) * cos(uT * 1.3 + f * 0.7) + 0.03 * h * sin(uT * 27.0 + f)); transformed.y += k * 0.1 * uGust * abs(sin(uT * 1.7 + f)); }`); };
    MAT.customProgramCacheKey = () => 'low-tied'; fired(MAT); }
  const m = new THREE.Mesh(g, MAT); m.name = 'low-post-tied'; m.castShadow = m.receiveShadow = true; m.visible = false; return { m, u: U };
}
