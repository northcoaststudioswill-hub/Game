// Shapes for the Clay Pits' life: the Makers' clay-working tools (the pug-mill, its columns of pugged clay, plumb
// bobs on their cords, slaking ladles) and the marks of their work (slip on the floor, wet clay, rings on the
// water). Each is one geometry with its colours in its vertices (Ahn-Meru's paint and mergeGeos), so a whole kind
// is one draw.

import * as THREE from 'three';
import { paint, mergeGeos } from '../../meru/life/shapes.js';
import { makeRng } from '../../core/math.js';

export { paint, mergeGeos };

const lathe = (pts, seg = 14) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

/** The pug-mill's barrel: a squat jar of fired clay on a flared foot, wider at the belly, a lip round the hopper
 *  at the top, glazed bands; its die (the square spout it extrudes through) low on its face (+z); the slot it
 *  draws clay in at, at its foot behind. Foot at y 0. The crank on its shaft is a part of its own (crankGeo). */
export function millGeo(R = 0.72, H = 1.45) {
  const clay = '#9c5d3e', pale = '#c99a72', glaze = '#6f9488', dark = '#2b1d16', wet = '#6a4a38';
  const body = lathe([[R * 1.08, 0], [R * 1.1, 0.05], [R * 0.92, 0.16], [R * 0.98, 0.45], [R, 0.75], [R * 0.93, 1.05], [R * 0.84, H - 0.12], [R * 0.9, H - 0.06], [R * 0.9, H], [R * 0.78, H], [R * 0.74, H - 0.22]], 16);
  const bodyC = paint(body, clay, 0.16, 11), col = bodyC.attributes.color, pos = bodyC.attributes.position;
  // the glazed bands, and the foot dark with wet clay
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if ((y > 0.38 && y < 0.46) || (y > 1.0 && y < 1.08)) col.setXYZ(i, 0.42, 0.6, 0.55);
    else if (y < 0.12) col.setXYZ(i, 0.36, 0.25, 0.19);
  }
  // the hopper's wet clay inside the top
  const fill = new THREE.CircleGeometry(R * 0.74, 14); fill.rotateX(-Math.PI / 2); fill.translate(0, H - 0.2, 0);
  // the die: a square spout on its face, its mouth dark
  const die = new THREE.BoxGeometry(0.42, 0.42, 0.3); die.translate(0, 0.52, R * 0.95);
  const lip = new THREE.BoxGeometry(0.5, 0.06, 0.06); lip.translate(0, 0.75, R * 0.95 + 0.14);
  const mouth = new THREE.PlaneGeometry(0.28, 0.28); mouth.translate(0, 0.52, R * 0.95 + 0.151);
  // the slot it draws in at, low behind
  const slot = new THREE.PlaneGeometry(0.62, 0.12); slot.rotateY(Math.PI); slot.translate(0, 0.1, -R * 1.06);
  // a few stamped marks round the belly
  const marks = [], r = makeRng(17);
  for (let k = 0; k < 5; k++) { const a = 0.9 + k * 1.05 + r() * 0.2, m = new THREE.BoxGeometry(0.05, 0.16, 0.02); m.translate(0, 0.72, R * 1.0); m.rotateY(a); marks.push(paint(m, dark, 0, k)); }
  return mergeGeos([bodyC, paint(fill, wet, 0.2, 3), paint(die, pale, 0.12, 4), paint(lip, glaze, 0.05, 5), paint(mouth, dark, 0, 6), paint(slot, dark, 0, 7), ...marks]);
}

/** The crank on the top of its shaft: the shaft up out of the hopper, one arm across, a knob at the arm's end
 *  (the arm points along +z at rotation 0). Base at y 0. */
export function crankGeo() {
  const shaft = new THREE.CylinderGeometry(0.06, 0.07, 0.5, 8); shaft.translate(0, 0.25, 0);
  const hub = new THREE.CylinderGeometry(0.11, 0.11, 0.1, 10); hub.translate(0, 0.48, 0);
  const arm = new THREE.BoxGeometry(0.09, 0.07, 0.46); arm.translate(0, 0.5, 0.23);
  const knob = new THREE.CylinderGeometry(0.05, 0.05, 0.16, 8); knob.translate(0, 0.58, 0.44);
  return mergeGeos([paint(shaft, '#7e4a31', 0.1, 1), paint(hub, '#6f9488', 0.06, 2), paint(arm, '#9c5d3e', 0.1, 3), paint(knob, '#c99a72', 0.08, 4)]);
}

/** A column of pugged clay as it comes out of the die: round, a little ridged, its axis along +z from z 0 to 1
 *  (scaled to its length), resting with its underside at y 0. */
export function columnGeo(r = 0.17) {
  const g = new THREE.CylinderGeometry(r, r, 1, 9, 6, false); g.rotateX(Math.PI / 2); g.translate(0, r, 0.5);
  const p = g.attributes.position, rr = makeRng(5);
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = 1 + 0.035 * Math.sin(z * 40) + (rr() - 0.5) * 0.03; p.setX(i, p.getX(i) * k); p.setY(i, r + (p.getY(i) - r) * k); }
  g.computeVertexNormals();
  return paint(g, '#7f5b43', 0.14, 9);
}

/** A flat disc on the floor, radius 1 (slip, wet clay), a little ragged. */
export function patchGeo(color = '#cdb79b', seed = 3) {
  // (thrown wet: long soft lobes, not corners; its last tenth runs down by 0.08, which work.js scales to nothing on the flat)
  const N = 30, r = makeRng(seed), f = [r() * 6.28, r() * 6.28, r() * 6.28], pos = [0, 0, 0], nor = [0, 1, 0], idx = [];
  for (const [q, y] of [[0.9, 0], [1, -0.08]]) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, k = q * (0.95 + 0.07 * Math.sin(a * 2 + f[0]) + 0.05 * Math.sin(a * 3 + f[1]) + 0.045 * Math.sin(a * 7 + f[2])); pos.push(Math.cos(a) * k, y, Math.sin(a) * k); nor.push(0, 1, 0); }
  for (let i = 0; i < N; i++) { const q = (i + 1) % N; idx.push(0, 1 + q, 1 + i, 1 + i, 1 + q, 1 + N + i, 1 + q, 1 + N + q, 1 + N + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return paint(g, color, 0.1, seed);
}

/** A patch of wetted clay: an uneven disc, radius 1, flat, whose edge thins to nothing (its colours carry alpha). */
export function softPatchGeo(seed = 3) {
  const N = 18, R = [0, 0.45, 0.72, 1], A = [0.9, 0.9, 0.6, 0], pos = [0, 0, 0], c = [1, 1, 1, A[0]], idx = [], r = makeRng(seed), e = Array.from({ length: N }, () => 0.8 + r() * 0.35);
  for (let j = 1; j < R.length; j++) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, k = R[j] * e[i]; pos.push(Math.cos(a) * k, 0, Math.sin(a) * k); c.push(1, 1, 1, A[j]); }
  for (let i = 0; i < N; i++) { const q = (i + 1) % N; idx.push(0, 1 + q, 1 + i); for (let j = 0; j < R.length - 2; j++) { const b = 1 + j * N; idx.push(b + i, b + q, b + N + i, b + q, b + N + q, b + N + i); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** A ring on the ground or the water, radius 1, flat. */
export function ringGeo() { const g = new THREE.RingGeometry(0.93, 1, 40); g.rotateX(-Math.PI / 2); return paint(g, '#e4d8c4', 0, 1); }

/** A gout of slip in the air. */
export function blobGeo() { const g = new THREE.IcosahedronGeometry(0.16, 1); return paint(g, '#d2bea2', 0.12, 2); }

/** A plumb bob: turned from fired clay, a point below, a round shoulder, a neck with a knob for the cord. Its
 *  top (where the cord is tied) at y 0, hanging down from there. `h` long. */
export function bobGeo(h = 0.15) {
  const g = lathe([[0.004, 0], [0.012, -0.012], [0.012, -0.028], [0.032, -0.045], [0.04, -0.065], [0.036, -0.09], [0.02, -0.12], [0.002, -h]], 10);
  const c = paint(g, '#b77a55', 0.1, 6), col = c.attributes.color, pos = c.attributes.position;
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) < -0.045 && pos.getY(i) > -0.06) col.setXYZ(i, 0.45, 0.62, 0.56);   // a glazed band
  return c;
}

/** A cord: a thin line from y 0 down to y -1 (scaled to its length). */
export function cordGeo() { const g = new THREE.BoxGeometry(0.008, 1, 0.008); g.translate(0, -0.5, 0); return paint(g, '#cdb88f', 0.08, 1); }

/** A slaking ladle: a round bowl of fired clay on a long straight handle, lying as a ladle lies on a table: the
 *  bowl's round bottom at the origin, open upward, the handle going back from its rim along -z and down to the
 *  ground at its end (where it pushes). */
export function ladleGeo(R = 0.13, L = 0.78) {
  const bowl = lathe([[0.001, 0], [R * 0.5, 0.008], [R * 0.85, 0.035], [R, 0.075], [R * 0.98, 0.09], [R * 0.9, 0.088], [R * 0.82, 0.05], [R * 0.4, 0.02], [0.001, 0.018]], 12);
  const bc = paint(bowl, '#b27450', 0.12, 4), col = bc.attributes.color, pos = bc.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i); if (Math.hypot(x, z) < R * 0.86 && y > 0.015 && y < 0.07 && i % 2 === 0) col.setXYZ(i, 0.44, 0.6, 0.55); }
  const y0 = 0.085, y1 = 0.018, z0 = -R * 0.92, fall = Math.atan2(y0 - y1, L);
  const h = new THREE.CylinderGeometry(0.013, 0.018, L, 6); h.rotateX(-Math.PI / 2 - fall); h.translate(0, (y0 + y1) / 2, z0 - Math.cos(fall) * L / 2);
  const end = new THREE.SphereGeometry(0.022, 6, 4); end.translate(0, y1 + 0.004, z0 - Math.cos(fall) * L);
  return mergeGeos([bc, paint(h, '#9a5f40', 0.1, 5), paint(end, '#6f9488', 0.05, 6)]);
}
/** The water in a full ladle's bowl: a disc. */
export function waterGeo(R = 0.13) { const g = new THREE.CircleGeometry(R * 0.86, 10); g.rotateX(-Math.PI / 2); g.translate(0, 0.06, 0); return paint(g, '#8fa7a2', 0.05, 7); }

