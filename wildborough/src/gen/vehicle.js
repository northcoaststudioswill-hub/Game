// Vehicle generator: rounded enamel bodywork, bubble glass, brass trim, expressive suspension groups.
// createVehicle({ type: 'car'|'van'|'scooter', paint, trim, accent, seed }) → { root, body, wheels[], seats[], cargo, lights }
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, profileSolid, sphere, cyl, torus, capsule, roundedBox, cone } from './geo.js';

function wheel(parent, x, y, z, r, w, hub) {
  const g = group(parent, { p: [x, y, z] });
  const spin = group(g);
  part(spin, torus(r * 0.72, r * 0.3, 12, 24), M('darkMetal', '#2A2A30'), { r: [0, Math.PI / 2, 0], s: [1, 1, w / (r * 0.6)] });
  part(spin, cyl(r * 0.5, r * 0.5, w * 0.8, 20), M('ceramic', hub), { r: [0, 0, Math.PI / 2] });
  part(spin, sphere(r * 0.2, 10, 8), M('brass'), { p: [Math.sign(x) * w * 0.42, 0, 0], s: [0.5, 1, 1] });
  for (let i = 0; i < 4; i++) part(spin, roundedBox(w * 0.85, r * 0.12, r * 0.6, 0.02), M('brass'), { r: [i * Math.PI / 4, 0, 0] });
  g.userData.spin = spin; g.userData.r = r;
  return g;
}
const rotBody = (g) => { g = g.clone(); g.rotateY(-Math.PI / 2); return g; };

export const VEHICLE_TYPES = {
  car: { name: 'Pebble Coupe', seats: 2, cargo: 1, maxSpeed: 24, accel: 11, grip: 6.5, turn: 2.2, radius: 1.45, offroad: 0.6 },
  van: { name: 'Burrow Hauler', seats: 2, cargo: 4, maxSpeed: 19, accel: 7.5, grip: 5.5, turn: 1.8, radius: 1.8, offroad: 0.5 },
  scooter: { name: 'Skylark Scooter', seats: 2, cargo: 0, maxSpeed: 17, accel: 10, grip: 8, turn: 2.8, radius: 0.8, offroad: 0.35 },
};

export function createVehicle(cfg) {
  const c = Object.assign({ type: 'car', paint: 'teal', trim: 'cream', accent: 'mustard', glass: '#9CC9CF' }, cfg);
  const root = new THREE.Group(); root.name = c.type;
  const body = group(root, { name: 'body' });
  const paint = M('enamel', c.paint), trim = M('enamel', c.trim), glass = M('glass', c.glass);
  const wheels = [], seats = [], lights = [];
  let cargo = null;
  if (c.type === 'car') {
    part(body, rotBody(profileSolid([[-1.75, 0.32], [-0.6, 0.27], [0.8, 0.27], [1.78, 0.36], [1.9, 0.62], [1.62, 0.86], [0.55, 0.92], [-1.25, 0.96], [-1.88, 0.72]], 1.7, 0.18, 'carbody')), paint, { p: [0, 0.12, 0] });
    part(body, sphere(1, 28, 16), glass, { p: [0, 1.0, -0.25], s: [0.78, 0.52, 1.12] });
    part(body, roundedBox(1.5, 0.08, 1.4, 0.04), trim, { p: [0, 1.5, -0.3] }); // roof cap
    part(body, roundedBox(1.62, 0.16, 3.6, 0.08), trim, { p: [0, 0.68, 0] }); // belt stripe
    for (const z of [1.98, -1.98]) part(body, capsule(0.1, 1.5, 4, 10), M('brass'), { p: [0, 0.42, z], r: [0, 0, Math.PI / 2] });
    for (const s of [-1, 1]) {
      const hl = part(body, sphere(0.17, 14, 10), glowM('butter', 'headlight'), { p: [s * 0.55, 0.75, 1.82], s: [1, 1, 0.6] }); lights.push(hl);
      part(body, torus(0.17, 0.035, 8, 18), M('brass'), { p: [s * 0.55, 0.75, 1.88] });
      part(body, sphere(0.1, 10, 8), glowM('terracotta', 'tail'), { p: [s * 0.62, 0.72, -1.9], s: [1.3, 1, 0.5] });
      for (const z of [1.2, -1.2]) part(body, torus(0.5, 0.1, 8, 20, Math.PI), paint, { p: [s * 0.8, 0.48, z], r: [0, Math.PI / 2, 0] });
    }
    for (let i = 0; i < 4; i++) part(body, roundedBox(0.05, 0.25, 0.04, 0.015), M('brass'), { p: [(i - 1.5) * 0.12, 0.55, 1.93] });
    for (const [x, z] of [[0.82, 1.2], [-0.82, 1.2], [0.82, -1.2], [-0.82, -1.2]]) wheels.push(wheel(root, x, 0.42, z, 0.42, 0.32, c.trim));
    for (const x of [0.36, -0.36]) { const sg = group(body, { p: [x, 0.55, -0.25] }); part(sg, roundedBox(0.5, 0.18, 0.55, 0.08), M('ceramic', c.accent)); part(sg, roundedBox(0.5, 0.6, 0.14, 0.07), M('ceramic', c.accent), { p: [0, 0.32, -0.25], r: [-0.15, 0, 0] }); seats.push({ node: sg, seatY: 0.12, pose: x > 0 ? 'drive' : 'passenger', exit: [x > 0 ? 1.7 : -1.7, 0, 0] }); }
    const wheelG = group(body, { p: [0.36, 0.95, 0.3], r: [-0.9, 0, 0] }); part(wheelG, torus(0.17, 0.025, 6, 20), M('darkMetal'));
    cargo = group(body, { p: [0, 0.9, -1.5] });
  } else if (c.type === 'van') {
    part(body, rotBody(profileSolid([[-2.3, 0.35], [2.1, 0.35], [2.35, 0.7], [2.2, 1.2], [1.6, 1.9], [0.8, 2.25], [-2.2, 2.25], [-2.4, 1.3]], 1.95, 0.22, 'vanbody')), paint, { p: [0, 0.12, 0] });
    part(body, rotBody(profileSolid([[1.45, 1.35], [2.1, 1.25], [1.6, 1.85], [0.95, 2.1], [0.7, 1.4]], 1.9, 0.06, 'vanglass')), glass, { p: [0, 0.12, 0] });
    part(body, roundedBox(2.02, 0.38, 4.4, 0.12), trim, { p: [0, 1.15, -0.05] });
    part(body, roundedBox(1.7, 0.12, 2.8, 0.05), M('brass'), { p: [0, 2.48, -0.7] }); // roof rack
    for (let i = 0; i < 4; i++) part(body, cyl(0.04, 0.04, 1.7, 8), M('brass'), { p: [0, 2.55, -1.8 + i * 0.75], r: [0, 0, Math.PI / 2] });
    for (const s of [-1, 1]) {
      lights.push(part(body, sphere(0.2, 14, 10), glowM('butter', 'headlight'), { p: [s * 0.65, 0.85, 2.38], s: [1, 1, 0.55] }));
      part(body, torus(0.2, 0.04, 8, 18), M('brass'), { p: [s * 0.65, 0.85, 2.45] });
      part(body, sphere(0.12, 10, 8), glowM('terracotta', 'tail'), { p: [s * 0.8, 0.9, -2.42], s: [1, 1.3, 0.5] });
      part(body, cyl(0.45, 0.45, 0.06, 24), M('enamel', c.accent), { p: [s * 1.0, 1.55, -0.9], r: [0, 0, Math.PI / 2] });
    }
    part(body, capsule(0.12, 1.8, 4, 10), M('brass'), { p: [0, 0.5, 2.45], r: [0, 0, Math.PI / 2] });
    for (const [x, z] of [[0.95, 1.5], [-0.95, 1.5], [0.95, -1.5], [-0.95, -1.5]]) wheels.push(wheel(root, x, 0.48, z, 0.48, 0.36, c.trim));
    for (const x of [0.42, -0.42]) { const sg = group(body, { p: [x, 0.78, 1.0] }); part(sg, roundedBox(0.55, 0.2, 0.55, 0.08), M('ceramic', c.accent)); part(sg, roundedBox(0.55, 0.7, 0.15, 0.07), M('ceramic', c.accent), { p: [0, 0.38, -0.25] }); seats.push({ node: sg, seatY: 0.13, pose: x > 0 ? 'drive' : 'passenger', exit: [x > 0 ? 1.9 : -1.9, 0, 0.6] }); }
    cargo = group(body, { p: [0, 0.7, -1.2] });
  } else { // scooter
    part(body, rotBody(profileSolid([[-0.85, 0.35], [0.35, 0.3], [0.7, 0.5], [0.62, 1.05], [0.48, 1.08], [0.35, 0.6], [-0.2, 0.62], [-0.85, 0.75]], 0.5, 0.12, 'scooterbody')), paint, { p: [0, 0.05, 0] });
    part(body, roundedBox(0.36, 0.14, 0.75, 0.06), M('ceramic', c.accent), { p: [0, 0.83, -0.4] });
    part(body, cyl(0.03, 0.03, 0.75, 8), M('brass'), { p: [0, 1.22, 0.6], r: [0, 0, Math.PI / 2] });
    for (const s of [-1, 1]) part(body, capsule(0.04, 0.12, 3, 8), M('darkMetal'), { p: [s * 0.4, 1.22, 0.6], r: [0, 0, Math.PI / 2] });
    lights.push(part(body, sphere(0.13, 12, 10), glowM('butter', 'headlight'), { p: [0, 1.0, 0.75], s: [1, 1, 0.6] }));
    part(body, torus(0.13, 0.03, 8, 16), M('brass'), { p: [0, 1.0, 0.8] });
    part(body, sphere(0.08, 8, 6), glowM('terracotta', 'tail'), { p: [0, 0.8, -0.92] });
    for (const z of [0.68, -0.62]) wheels.push(wheel(root, 0.0001, 0.3, z, 0.3, 0.16, c.trim));
    for (const [z, pose] of [[-0.2, 'ride'], [-0.6, 'passenger']]) { const sg = group(body, { p: [0, 0.9, z] }); seats.push({ node: sg, seatY: 0.02, pose: pose === 'ride' ? 'ride' : 'ride', exit: [1.1, 0, 0] }); }
  }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, body, wheels, seats, cargo, lights, type: c.type, spec: VEHICLE_TYPES[c.type], cfg: c };
}
