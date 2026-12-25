// Movement gym (Juno): exact shapes for tests. ?level=gym  Course: slalom of shelves, a 90 degree corner, steps, ramps, thin walls, lift, stock lanes.
import * as THREE from 'three';
export default function buildGym(G) {
  const root = new THREE.Group(), colliders = [], movers = [], V = (x, y, z) => new THREE.Vector3(x, y, z), stock = [];
  const box = (x, top, z, w, h, d, m = 'wood_light', s = 'wood', ud) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.art.material(m)); o.position.set(x, top - h / 2, z); o.castShadow = o.receiveShadow = true; Object.assign(o.userData, { surface: s }, ud); root.add(o); colliders.push(o); return o; };
  box(0, 0, 0, 200, 1, 200, 'marble', 'marble'); box(70, .02, 60, 10, .04, 60, 'carpet', 'carpet'); box(0, 7, -99.5, 200, 7, 1); box(-99.5, 7, 0, 1, 7, 200);
  for (let i = 0; i < 6; i++) box(-60 + (i % 2) * 9, 1.6, 40 - i * 12, 7, 1.6, 2);                       // slalom of low shelves
  box(-20, 5, -30, 1, 5, 60, 'wood_dark'); box(-13, 5, -30, 1, 5, 47, 'wood_dark'); box(8, 5, -60.5, 57, 5, 1, 'wood_dark'); box(12, 5, -53.5, 49, 5, 1, 'wood_dark');   // 6 m aisle with a hard corner
  for (let i = 0; i < 8; i++) box(20, .4 * (i + 1), 20 - i * 1.1, 6, .4 * (i + 1), 1.1); box(20, 3.2, 6, 6, 3.2, 12);        // stairs 0.4 m
  box(35, 1.6, 10, 8, 1.6, 6); box(35, 3.8, 3, 8, 3.8, 8); box(50, 6, 6, 8, 6, 8);                                  // easy step, max step, too high
  { const o = box(35, 0, -20, 8, 1, 26); const a = 30 * Math.PI / 180; o.rotation.x = a; o.position.set(35, Math.sin(a) * 13 - Math.cos(a) * .5, -10 - Math.cos(a) * 13 - Math.sin(a) * .5); }
  box(60, 6, -30, 10, 6, .06);                                                                                 // paper wall
  const lift = new THREE.Group(), lm = new THREE.Mesh(new THREE.BoxGeometry(8, .6, 8), G.art.material('brass')); lift.add(lm); root.add(lift); lift.position.set(-40, -8, 70); movers.push({ object: lift, colliders: [lm] });
  root.updateMatrixWorld(true); const t0 = G.time.t, sp = { pos: V(0, .1, 60), yaw: Math.PI };
  return { id: 'gym', root, spawn: sp, floors: [{ name: 'Gym', y: 0, spawn: sp, bounds: [-100, -100, 100, 100], centre: V(0, 0, 0) }], colliders, movers, entities: [], stock, windows: [], killY: -20, cameraZones: [], update(t) { lift.position.set(-40, 3 + Math.sin((t - t0) * 2) * 3, 70); } };
}
