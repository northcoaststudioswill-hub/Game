// Vehicle generator: rounded enamel bodywork with separate fenders, real cabins (pillars, glass and a roof that
// clears a seated figurine's head), chrome-brass grilles and bumpers, whitewall wheels and little interiors.
// createVehicle({ type: 'car'|'van'|'scooter', paint, trim, accent, seed }) → { root, body, wheels[], seats[], cargo, lights }
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, profileSolid, sphere, cyl, torus, capsule, roundedBox, cone, cached } from './geo.js';
import { mergeProp } from './props.js';

function wheel(parent, x, y, z, r, w, hub) {
  const g = group(parent, { p: [x, y, z] });
  const spin = group(g);
  const side = Math.sign(x) || 1;
  part(spin, torus(r * 0.72, r * 0.3, 14, 28), M('darkMetal', '#2A2A30'), { r: [0, Math.PI / 2, 0], s: [1, 1, w / (r * 0.6)] });
  part(spin, torus(r * 0.58, r * 0.07, 8, 28), M('porcelain', 'white'), { p: [side * w * 0.36, 0, 0], r: [0, Math.PI / 2, 0] }); // whitewall
  part(spin, cyl(r * 0.5, r * 0.5, w * 0.8, 22), M('enamel', hub), { r: [0, 0, Math.PI / 2] });
  part(spin, sphere(r * 0.24, 12, 10), M('brass'), { p: [side * w * 0.42, 0, 0], s: [0.45, 1, 1] });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; part(spin, sphere(r * 0.05, 6, 5), M('brass'), { p: [side * w * 0.41, Math.sin(a) * r * 0.34, Math.cos(a) * r * 0.34] }); }
  g.userData.spin = spin; g.userData.r = r;
  return g;
}
const rotBody = (g) => { g = g.clone(); g.rotateY(-Math.PI / 2); return g; };
/** A rounded rod from a to b. */
function strut(parent, a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5), len = A.distanceTo(B);
  const m = part(parent, capsule(r, Math.max(0.01, len - r * 2), 4, 10), mat, { p: [mid.x, mid.y, mid.z] });
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}
/** A flat pane between four corners (roughly planar): thin rounded box aligned to them. */
function pane(parent, c, w, h, rx, ry, mat, t = 0.03) { return part(parent, roundedBox(w, h, t, Math.min(0.06, h * 0.2)), mat, { p: c, r: [rx, ry, 0], cast: false }); }
function lamp(body, lights, x, y, z, r, ring = true) {
  const hl = part(body, sphere(r, 16, 12), glowM('butter', 'headlight'), { p: [x, y, z], s: [1, 1, 0.6] }); lights.push(hl);
  if (ring) part(body, torus(r, r * 0.2, 8, 20), M('brass'), { p: [x, y, z + r * 0.25] });
}

// ---- round 45 detail: the small fittings that make a car look owned. All of it is folded into the body by
// mergeProp below, so it costs triangles (kept low: one-step boxes) but no extra draw calls. ----
const bx = (w, h, d) => cached(`vbx${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`, () => new THREE.BoxGeometry(w, h, d));
/** A number plate: cream enamel, a brass rim and a few dark characters (which ones depends on the paint). */
function plate(body, x, y, z, w, back, key) {
  const g = group(body, { p: [x, y, z], r: [0, back ? Math.PI : 0, 0] }), hgt = w * 0.34;
  part(g, bx(w + 0.03, hgt + 0.03, 0.012), M('brass')); part(g, bx(w, hgt, 0.02), M('porcelain', 'cream'), { p: [0, 0, 0.004] });
  let n = 0; for (const ch of String(key)) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = 0; i < 5; i++) { const tall = (n >> i) & 1, wide = (n >> (i + 5)) & 1; if (i === 2) continue; part(g, bx(w * (wide ? 0.12 : 0.07), hgt * (tall ? 0.6 : 0.4), 0.01), M('darkMetal'), { p: [(i - 2) * w * 0.19, 0, 0.012] }); }
  part(g, sphere(w * 0.035, 6, 4), M('enamel', 'terracotta'), { p: [0, 0, 0.014] });
}
function wipers(body, y, z, half, len, dark) { for (const s of [-1, 1]) { strut(body, [s * half - 0.05, y, z], [s * half - 0.05 + len, y + len * 0.62, z - len * 0.34], 0.012, dark); part(body, sphere(0.022, 6, 4), dark, { p: [s * half - 0.05, y, z] }); } }
function exhaust(body, x, y, z, len, r) { part(body, cyl(r, r, len, 8), M('darkMetal'), { p: [x, y, z], r: [Math.PI / 2, 0, 0] }); part(body, torus(r, r * 0.3, 4, 8), M('brass'), { p: [x, y, z - len / 2] }); }

// hands: where the driver's hands go, from the seat (across, up, ahead, 1 = turns like a wheel, 2 = like handlebars); hold: a pillion rider's
export const VEHICLE_TYPES = {
  car: { name: 'Pebble Coupe', seats: 2, cargo: 1, maxSpeed: 24, accel: 11, grip: 6.5, turn: 2.2, radius: 1.45, offroad: 0.6, hw: 0.9, hl: 2.05, h: 1.82, hands: [0.14, 0.66, 0.73, 1], knee: 0.5 },
  van: { name: 'Burrow Hauler', seats: 2, cargo: 4, maxSpeed: 19, accel: 7.5, grip: 5.5, turn: 1.8, radius: 1.8, offroad: 0.5, hw: 1.05, hl: 2.65, h: 2.5, hands: [0.16, 0.63, 0.48, 1], knee: 1.05 },
  scooter: { name: 'Skylark Scooter', seats: 2, cargo: 0, maxSpeed: 17, accel: 10, grip: 8, turn: 2.8, radius: 0.8, offroad: 0.35, hw: 0.36, hl: 0.98, h: 1.2, hands: [0.40, 0.33, 0.70, 2], hold: [0.16, 0.27, 0.34] },
};

export function createVehicle(cfg) {
  const c = Object.assign({ type: 'car', paint: 'teal', trim: 'cream', accent: 'mustard', glass: '#A9D3D8' }, cfg);
  const root = new THREE.Group(); root.name = c.type;
  const body = group(root, { name: 'body' });
  const paint = M('enamel', c.paint), trim = M('enamel', c.trim), glass = M('glass', c.glass), brass = M('brass'), dark = M('darkMetal');
  const wheels = [], seats = [], lights = [];
  let cargo = null;
  const seat = (x, y, z, pose, exit, w = 0.5, back = 0.62) => {
    const sg = group(body, { p: [x, y, z] });
    part(sg, roundedBox(w, 0.16, 0.52, 0.08), M('ceramic', c.accent));
    part(sg, roundedBox(w, back, 0.14, 0.07), M('ceramic', c.accent), { p: [0, back / 2 + 0.02, -0.24], r: [-0.14, 0, 0] });
    seats.push({ node: sg, seatY: 0.12, pose, exit });
  };
  if (c.type === 'car') {
    // lower body: a long rounded tub with a gentle hood, beltline at ~0.98
    part(body, rotBody(profileSolid([[-1.95, 0.36], [-1.3, 0.27], [1.25, 0.27], [1.95, 0.38], [2.04, 0.62], [1.9, 0.86], [1.05, 0.96], [-1.4, 0.99], [-2.0, 0.8]], 1.62, 0.2, 'car2body')), paint, { p: [0, 0.1, 0] });
    // bulbous fenders over each wheel, running boards between them
    for (const s of [-1, 1]) for (const z of [1.22, -1.22]) part(body, sphere(1, 24, 16), paint, { p: [s * 0.78, 0.66, z], s: [0.3, 0.4, 0.66] });
    for (const s of [-1, 1]) part(body, roundedBox(0.2, 0.06, 1.3, 0.03), trim, { p: [s * 0.88, 0.36, 0] });
    part(body, roundedBox(1.64, 0.12, 3.5, 0.06), trim, { p: [0, 0.82, -0.05] }); // belt stripe
    // cabin: pillars, glass and a two-tone roof clear of the passengers' heads
    for (const s of [-1, 1]) {
      strut(body, [s * 0.72, 0.98, 0.78], [s * 0.67, 1.74, 0.38], 0.045, paint);
      strut(body, [s * 0.72, 0.98, -0.55], [s * 0.69, 1.74, -0.55], 0.04, paint);
      strut(body, [s * 0.72, 0.98, -1.42], [s * 0.67, 1.74, -1.05], 0.05, paint);
      pane(body, [s * 0.71, 1.36, 0.0], 0.62, 0.64, 0, Math.PI / 2, glass); // front side window
      pane(body, [s * 0.71, 1.36, -0.92], 0.62, 0.64, 0, Math.PI / 2, glass);
      part(body, sphere(0.06, 10, 8), brass, { p: [s * 0.88, 1.08, 0.72], s: [0.5, 0.8, 1] }); strut(body, [s * 0.74, 1.0, 0.7], [s * 0.86, 1.08, 0.72], 0.012, brass); // mirrors
      part(body, roundedBox(0.03, 0.04, 0.18, 0.015), brass, { p: [s * 0.86, 0.9, -0.3] }); // door handles
      part(body, roundedBox(0.01, 0.52, 0.02, 0.005), dark, { p: [s * 0.835, 0.66, 0.62] }); part(body, roundedBox(0.01, 0.52, 0.02, 0.005), dark, { p: [s * 0.835, 0.66, -0.58] });
    }
    pane(body, [0, 1.36, 0.6], 1.36, 0.86, -0.5, 0, glass); // windscreen
    pane(body, [0, 1.36, -1.24], 1.3, 0.8, 0.55, 0, glass); // rear window
    part(body, roundedBox(1.5, 0.09, 1.82, 0.045), trim, { p: [0, 1.78, -0.33] });
    part(body, roundedBox(1.56, 0.05, 1.9, 0.025), paint, { p: [0, 1.74, -0.33] });
    // interior: dashboard, steering wheel
    part(body, roundedBox(1.32, 0.2, 0.22, 0.08), M('ceramic', c.trim), { p: [0, 1.02, 0.66] });
    for (const s of [-1, 1]) part(body, cyl(0.05, 0.05, 0.02, 14), M('porcelain', 'white'), { p: [0.36 + s * 0.08, 1.1, 0.55], r: [Math.PI / 2 - 0.5, 0, 0] });
    const wheelG = group(body, { p: [0.36, 1.08, 0.35], r: [-1.0, 0, 0] }); part(wheelG, torus(0.15, 0.022, 6, 22), dark); strut(wheelG, [0, 0, 0], [0, -0.3, 0], 0.015, dark);
    // nose and tail
    part(body, roundedBox(0.62, 0.34, 0.08, 0.06), brass, { p: [0, 0.6, 2.05], r: [-0.12, 0, 0] });
    for (let i = 0; i < 6; i++) part(body, roundedBox(0.03, 0.28, 0.04, 0.012), dark, { p: [-0.23 + i * 0.092, 0.6, 2.085], r: [-0.12, 0, 0] });
    part(body, capsule(0.08, 1.6, 4, 12), brass, { p: [0, 0.38, 2.06], r: [0, 0, Math.PI / 2] });
    part(body, capsule(0.08, 1.5, 4, 12), brass, { p: [0, 0.4, -2.02], r: [0, 0, Math.PI / 2] });
    part(body, sphere(0.05, 10, 8), brass, { p: [0, 1.0, 1.82] }); part(body, cone(0.03, 0.12, 8), brass, { p: [0, 1.08, 1.82], r: [Math.PI / 2 - 0.4, 0, 0] });
    for (const s of [-1, 1]) {
      lamp(body, lights, s * 0.7, 0.88, 1.97, 0.15);
      part(body, sphere(0.09, 10, 8), glowM('terracotta', 'tail'), { p: [s * 0.7, 0.78, -1.98], s: [1.3, 1, 0.5] });
    }
    // fittings: plates, wipers, indicators, hood strip and louvres, overriders, roof rails, mud flaps, exhaust
    plate(body, 0, 0.4, 2.15, 0.46, false, c.paint + 'car'); plate(body, 0.52, 0.56, -2.07, 0.36, true, c.paint + 'car');
    wipers(body, 1.0, 0.84, 0.3, 0.3, dark);
    part(body, bx(0.035, 0.025, 0.86), brass, { p: [0, 1.105, 1.46], r: [0.117, 0, 0] });
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) part(body, bx(0.24, 0.012, 0.035), dark, { p: [s * 0.4, 1.126 - i * 0.012, 1.22 + i * 0.1], r: [0.117, 0, 0] });
      part(body, sphere(0.05, 8, 6), M('enamel', 'mustard'), { p: [s * 0.78, 1.07, 1.3], s: [0.8, 0.7, 1.5] }); // indicators on the fender tops
      part(body, capsule(0.035, 0.14, 3, 8), brass, { p: [s * 0.42, 0.4, 2.13] }); // bumper overriders
      part(body, cyl(0.018, 0.018, 1.5, 6), brass, { p: [s * 0.62, 1.87, -0.33], r: [Math.PI / 2, 0, 0] });
      for (const z of [-0.98, 0.32]) part(body, cyl(0.014, 0.014, 0.07, 5), brass, { p: [s * 0.62, 1.84, z] });
      part(body, bx(0.26, 0.24, 0.02), dark, { p: [s * 0.82, 0.3, -1.7] }); // mud flaps
      part(body, bx(0.012, 0.012, 1.86), brass, { p: [s * 0.815, 0.985, -0.3] }); // a bright line under the glass
    }
    exhaust(body, -0.5, 0.3, -2.02, 0.3, 0.04);
    part(body, bx(0.2, 0.06, 0.02), dark, { p: [0, 1.64, 0.4] }); // rear-view mirror
    strut(body, [0, 0.5, 0.1], [0, 0.76, 0.16], 0.012, dark); part(body, sphere(0.035, 8, 6), M('enamel', c.accent), { p: [0, 0.78, 0.16] }); // gear lever
    part(body, bx(0.2, 0.012, 0.14), M('porcelain', 'cream'), { p: [-0.34, 1.13, 0.64], r: [0, 0.3, 0] }); // a folded map on the dash
    const spare = wheel(body, 0.0001, 0.78, -2.12, 0.3, 0.2, c.trim); spare.rotation.y = Math.PI / 2; spare.position.x = 0;
    for (const [x, z] of [[0.82, 1.22], [-0.82, 1.22], [0.82, -1.22], [-0.82, -1.22]]) wheels.push(wheel(root, x, 0.42, z, 0.42, 0.32, c.trim));
    for (const x of [0.36, -0.36]) seat(x, 0.42, -0.4, x > 0 ? 'drive' : 'passenger', [x > 0 ? 1.75 : -1.75, 0, 0]);
    cargo = group(body, { p: [0, 1.84, -0.4] }); // luggage on the roof
  } else if (c.type === 'van') {
    // lower body to the beltline, a tall cargo box behind and a glazed cab in front
    part(body, rotBody(profileSolid([[-2.42, 0.36], [2.2, 0.36], [2.46, 0.66], [2.4, 1.12], [2.0, 1.3], [-2.42, 1.32]], 1.98, 0.2, 'van2body')), paint, { p: [0, 0.1, 0] });
    for (const s of [-1, 1]) for (const z of [1.55, -1.55]) part(body, sphere(1, 24, 16), paint, { p: [s * 0.92, 0.72, z], s: [0.24, 0.45, 0.72] });
    part(body, roundedBox(2.0, 1.18, 2.75, 0.18), M('enamel', c.trim), { p: [0, 1.96, -1.02] }); // cargo box (two-tone)
    part(body, roundedBox(2.02, 0.12, 4.75, 0.06), paint, { p: [0, 1.36, -0.02] }); // waist band
    for (const s of [-1, 1]) {
      part(body, cyl(0.42, 0.42, 0.05, 28), paint, { p: [s * 1.01, 1.95, -1.0], r: [0, 0, Math.PI / 2] }); // round sign
      part(body, cyl(0.3, 0.3, 0.06, 6), M('enamel', c.accent), { p: [s * 1.02, 1.95, -1.0], r: [0, 0, Math.PI / 2] });
      for (const z of [-0.2, -1.85]) { part(body, cyl(0.17, 0.17, 0.05, 20), glass, { p: [s * 1.0, 2.05, z], r: [0, 0, Math.PI / 2] }); part(body, torus(0.17, 0.03, 8, 20), brass, { p: [s * 1.01, 2.05, z], r: [0, Math.PI / 2, 0] }); }
      strut(body, [s * 0.92, 1.32, 2.0], [s * 0.88, 2.42, 1.55], 0.05, paint); // A pillar
      strut(body, [s * 0.92, 1.32, 0.42], [s * 0.92, 2.42, 0.42], 0.05, paint);
      pane(body, [s * 0.93, 1.86, 1.08], 1.1, 0.92, 0, Math.PI / 2, glass);
      part(body, sphere(0.07, 10, 8), brass, { p: [s * 1.12, 1.45, 1.9], s: [0.5, 0.9, 1] }); strut(body, [s * 0.95, 1.38, 1.9], [s * 1.1, 1.45, 1.9], 0.014, brass);
      part(body, roundedBox(0.012, 1.0, 0.02, 0.005), dark, { p: [s * 0.995, 0.86, 0.4] });
      part(body, roundedBox(0.03, 0.04, 0.2, 0.015), brass, { p: [s * 1.01, 1.18, 0.8] });
    }
    pane(body, [0, 1.88, 1.8], 1.78, 1.1, -0.38, 0, glass); // windscreen
    part(body, roundedBox(1.96, 0.1, 1.55, 0.05), M('enamel', c.trim), { p: [0, 2.47, 1.0] }); // cab roof
    part(body, roundedBox(1.9, 0.08, 2.6, 0.04), brass, { p: [0, 2.6, -1.0] }); // roof rack
    for (let i = 0; i < 4; i++) part(body, cyl(0.035, 0.035, 1.9, 8), brass, { p: [0, 2.68, -2.1 + i * 0.73], r: [0, 0, Math.PI / 2] });
    part(body, roundedBox(1.7, 0.22, 0.25, 0.08), M('ceramic', c.trim), { p: [0, 1.4, 1.72] }); // dashboard
    const wheelG = group(body, { p: [0.42, 1.48, 1.45], r: [-1.1, 0, 0] }); part(wheelG, torus(0.17, 0.024, 6, 22), dark);
    part(body, roundedBox(0.8, 0.4, 0.08, 0.06), brass, { p: [0, 0.82, 2.64] });
    for (let i = 0; i < 7; i++) part(body, roundedBox(0.03, 0.32, 0.04, 0.012), dark, { p: [-0.3 + i * 0.1, 0.82, 2.68] });
    part(body, capsule(0.1, 1.9, 4, 12), brass, { p: [0, 0.45, 2.7], r: [0, 0, Math.PI / 2] });
    part(body, capsule(0.1, 1.9, 4, 12), brass, { p: [0, 0.45, -2.64], r: [0, 0, Math.PI / 2] });
    part(body, roundedBox(0.03, 1.1, 0.02, 0.01), dark, { p: [0, 1.95, -2.41] }); // rear doors
    for (const s of [-1, 1]) {
      lamp(body, lights, s * 0.68, 1.02, 2.6, 0.17);
      part(body, sphere(0.11, 10, 8), glowM('terracotta', 'tail'), { p: [s * 0.86, 1.0, -2.62], s: [1, 1.3, 0.5] });
    }
    // fittings: plates, wipers, a nose badge, indicators, door steps, a rear ladder, door handles, mud flaps, exhaust
    plate(body, 0, 0.47, 2.82, 0.5, false, c.paint + 'van'); plate(body, -0.45, 0.78, -2.5, 0.4, true, c.paint + 'van');
    wipers(body, 1.4, 2.03, 0.42, 0.36, dark);
    part(body, cyl(0.11, 0.11, 0.03, 12), M('enamel', c.accent), { p: [0, 1.14, 2.5], r: [Math.PI / 2 - 0.1, 0, 0] }); part(body, torus(0.11, 0.018, 4, 12), brass, { p: [0, 1.14, 2.51], r: [-0.1, 0, 0] });
    for (const s of [-1, 1]) {
      part(body, sphere(0.06, 8, 6), M('enamel', 'mustard'), { p: [s * 0.94, 1.22, 2.3], s: [0.7, 1, 1] });
      part(body, bx(0.16, 0.04, 1.3), M('enamel', c.trim), { p: [s * 1.05, 0.42, 0] }); for (const z of [-0.5, 0.5]) part(body, bx(0.1, 0.1, 0.03), dark, { p: [s * 1.0, 0.44, z] });
      part(body, bx(0.3, 0.26, 0.02), dark, { p: [s * 0.96, 0.34, -2.1] });
      part(body, capsule(0.014, 0.16, 3, 6), brass, { p: [s * 0.1, 1.9, -2.42] }); // rear door handles
      part(body, bx(0.012, 0.03, 2.5), brass, { p: [s * 1.005, 1.5, -1.02] }); // a bright line along the box
    }
    for (const x of [0.5, 0.82]) strut(body, [x, 1.34, -2.46], [x, 2.62, -2.46], 0.016, brass); for (let i = 0; i < 5; i++) part(body, cyl(0.012, 0.012, 0.32, 5), brass, { p: [0.66, 1.5 + i * 0.25, -2.46], r: [0, 0, Math.PI / 2] }); // roof ladder
    exhaust(body, 0.62, 0.34, -2.6, 0.34, 0.045);
    part(body, bx(0.24, 0.07, 0.02), dark, { p: [0, 2.32, 1.5] }); // rear-view mirror
    strut(body, [0, 0.95, 1.2], [0, 1.24, 1.26], 0.012, dark); part(body, sphere(0.04, 8, 6), M('enamel', c.accent), { p: [0, 1.26, 1.26] });
    part(body, cyl(0.05, 0.045, 0.16, 8), M('enamel', 'terracotta'), { p: [-0.5, 1.59, 1.72] }); part(body, cyl(0.03, 0.05, 0.04, 8), brass, { p: [-0.5, 1.69, 1.72] }); // the driver's flask
    for (const [x, z] of [[0.96, 1.55], [-0.96, 1.55], [0.96, -1.55], [-0.96, -1.55]]) wheels.push(wheel(root, x, 0.48, z, 0.48, 0.36, c.trim));
    for (const x of [0.42, -0.42]) seat(x, 0.86, 0.95, x > 0 ? 'drive' : 'passenger', [x > 0 ? 1.95 : -1.95, 0, 0.6], 0.55, 0.7);
    cargo = group(body, { p: [0, 2.72, -1.0] }); // parcels on the roof rack
  } else { // scooter
    part(body, rotBody(profileSolid([[-0.88, 0.36], [0.3, 0.3], [0.66, 0.46], [0.66, 0.98], [0.5, 1.02], [0.42, 0.56], [-0.2, 0.6], [-0.88, 0.76]], 0.5, 0.12, 'scooter2body')), M('enamel', c.paint), { p: [0, 0.05, 0] });
    part(body, roundedBox(0.36, 0.14, 0.78, 0.06), M('ceramic', c.accent), { p: [0, 0.86, -0.42] });
    part(body, roundedBox(0.42, 0.04, 0.6, 0.02), dark, { p: [0, 0.4, 0.05] }); // floorboard mat
    part(body, sphere(1, 16, 12), paint, { p: [0, 0.48, 0.72], s: [0.17, 0.22, 0.34] }); // front mudguard
    strut(body, [0, 0.4, 0.75], [0, 1.15, 0.58], 0.035, brass); // steering column
    part(body, cyl(0.03, 0.03, 0.78, 8), brass, { p: [0, 1.22, 0.6], r: [0, 0, Math.PI / 2] });
    for (const s of [-1, 1]) { part(body, capsule(0.04, 0.12, 3, 8), dark, { p: [s * 0.42, 1.22, 0.6], r: [0, 0, Math.PI / 2] }); strut(body, [s * 0.26, 1.22, 0.6], [s * 0.32, 1.42, 0.56], 0.01, brass); part(body, sphere(0.045, 8, 6), brass, { p: [s * 0.32, 1.44, 0.56], s: [1, 0.8, 0.4] }); }
    pane(body, [0, 1.38, 0.66], 0.44, 0.3, -0.3, 0, glass, 0.02); // little windscreen
    lamp(body, lights, 0, 1.02, 0.76, 0.12);
    part(body, sphere(0.08, 8, 6), glowM('terracotta', 'tail'), { p: [0, 0.82, -0.95] });
    part(body, roundedBox(0.3, 0.04, 0.3, 0.02), brass, { p: [0, 0.95, -0.85] }); // luggage rack
    // fittings: a plate, a blanket roll on the rack, an exhaust, side badges, foot strips, grip tassels, a horn
    plate(body, 0, 0.62, -0.99, 0.22, true, c.paint + 'sc');
    part(body, capsule(0.07, 0.2, 3, 8), M('ceramic', c.trim === 'brass' ? 'cream' : c.trim), { p: [0, 1.04, -0.86], r: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) part(body, torus(0.072, 0.01, 4, 8), dark, { p: [s * 0.07, 1.04, -0.86], r: [0, Math.PI / 2, 0] });
    exhaust(body, 0.22, 0.36, -0.62, 0.5, 0.04);
    for (const s of [-1, 1]) { part(body, cyl(0.07, 0.07, 0.015, 10), brass, { p: [s * 0.255, 0.62, -0.45], r: [0, 0, Math.PI / 2] }); part(body, cone(0.02, 0.09, 5), M('ceramic', c.accent), { p: [s * 0.5, 1.17, 0.6], r: [0, 0, Math.PI] }); }
    for (let i = 0; i < 3; i++) part(body, bx(0.34, 0.012, 0.04), brass, { p: [0, 0.425, -0.1 + i * 0.15] });
    part(body, sphere(0.03, 6, 4), brass, { p: [0, 0.71, 0.76] }); part(body, cone(0.045, 0.09, 8), brass, { p: [0.14, 1.12, 0.66], r: [Math.PI / 2, 0, 0] });
    part(body, bx(0.37, 0.02, 0.79), M('enamel', c.trim), { p: [0, 0.795, -0.42] }); // seat piping
    for (const z of [0.7, -0.64]) wheels.push(wheel(root, 0.0001, 0.3, z, 0.3, 0.16, c.trim));
    for (const [z, pose] of [[-0.1, 'ride'], [-0.56, 'ride']]) { const sg = group(body, { p: [0, 0.9, z] }); seats.push({ node: sg, seatY: 0.02, pose, exit: [1.1, 0, 0] }); }
  }
  root.traverse((o) => { if (o.isMesh && o.material && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  mergeProp(body); for (const w of wheels) mergeProp(w.userData.spin); // ~100 meshes → ~15 per vehicle
  return { root, body, wheels, seats, cargo, lights, type: c.type, spec: VEHICLE_TYPES[c.type], cfg: c };
}
