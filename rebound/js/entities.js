// Interactive things: collectibles, breakables, the plate/crate/shutter puzzle,
// springs, moving platforms, the wrecking ball, Clank bots and the NPCs.
import { BOLTS as WORKS_BOLTS } from './works.js';
import THREE from './three.js';
import { bakeGroup } from './builder.js';
import { toon, outline } from './materials.js';
import * as TX from './textures.js';
import { clamp, damp, lerp } from './util.js';
import { npcLife, turnTo, breathe } from './npclife.js';
import { Rail } from './collision.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tmp = new THREE.Vector3();

function ol(mesh, w = 0.03) { const o = new THREE.Mesh(mesh.geometry, outline(w)); mesh.add(o); return mesh; }

// ---------------------------------------------------------------- models
function boltGeo() {
  const g = new THREE.CylinderGeometry(0.28, 0.28, 0.14, 6, 1); g.rotateX(Math.PI / 2);
  return g;
}
function cassette() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.12), toon(0xff4fa3)); g.add(ol(body, 0.02));
  const lab = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.13), toon(0xfff3c4)); lab.position.y = 0.08; g.add(lab);
  for (const x of [-0.14, 0.14]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10), toon(0x1a1220)); w.rotation.x = Math.PI / 2; w.position.set(x, -0.07, 0); g.add(w); }
  return g;
}
function scrapperModel() {
  const g = new THREE.Group();
  const rust = toon(0xc0653a), dark = toon(0x2a2530), metal = toon(0x9aa3ad);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), rust); body.scale.set(1, 0.85, 1); body.position.y = 0.8; g.add(ol(body));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 20), dark); band.rotation.x = Math.PI / 2; band.position.y = 0.75; g.add(band);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffd23f })); eye.position.set(0, 0.92, 0.48); eye.scale.z = 0.6; g.add(eye);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0x1a1220 })); pupil.position.set(0, 0, 0.17); eye.add(pupil);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 0.3), metal); jaw.position.set(0, 0.45, 0.35); g.add(ol(jaw, 0.02));
  for (let i = -2; i <= 2; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), toon(0xfff3c4)); t.position.set(i * 0.12, 0.56, 0.48); g.add(t); }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6), metal); ant.position.set(0.25, 1.5, -0.1); ant.rotation.z = -0.3; g.add(ant);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08), new THREE.MeshBasicMaterial({ color: 0xff3d3d })); tip.position.set(0.35, 1.78, -0.1); g.add(tip);
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(0.3 * sx, 0.45, 0); g.add(leg);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4), metal); shin.position.y = -0.2; leg.add(shin);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.35), dark); foot.position.set(0, -0.42, 0.05); leg.add(ol(foot, 0.02));
    legs.push(leg);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [eye, tip, body, ...legs]);
  return { g, eye, legs, tip, body };
}
function bulwarkModel() {
  const g = new THREE.Group();
  const plate = toon(0x5a6a78), rust = toon(0xb5652e), dark = toon(0x2a2530), y = toon(0xf2c230);
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 1.6, 2, 2, 2), plate); body.position.y = 1.5; g.add(ol(body));
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), rust); helm.position.y = 2.4; g.add(ol(helm));
  const shield = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.25), y); shield.position.set(0, 1.4, 0.95); g.add(ol(shield));
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.25, 0.27), dark); stripe.position.set(0, 1.4, 0.95); g.add(stripe);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.2), new THREE.MeshBasicMaterial({ color: 0xff3d3d })); eye.position.set(0, 2.45, 0.68); g.add(eye);
  // back rail (grindable!)
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.9, 8), toon(0xd8dde2)); pipe.rotation.x = Math.PI / 2; pipe.position.set(0, 2.55, -0.1); g.add(pipe);
  for (const z of [-0.8, 0.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3), dark); p.position.set(0, 2.42, z); g.add(p); }
  const treads = [];
  for (const sx of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 2), dark); t.position.set(1.05 * sx, 0.35, 0); g.add(ol(t, 0.02)); treads.push(t); }
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.9), rust); stack.position.set(0.7, 2.6, -0.6); g.add(stack);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [eye, shield, stack, body]);
  return { g, eye, shield, stack, body };
}
function moeModel() { // walrus-ish junk dealer in a bathrobe
  const g = new THREE.Group();
  const skin = toon(0x9a7a6a), robe = toon(0x3a6ad1), tusk = toon(0xfff3e0), dark = toon(0x1a1220), hat = toon(0xd84040);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 16), robe); body.scale.set(1.1, 1.15, 1); body.position.y = 1.15; g.add(ol(body));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 16), skin); head.scale.set(1.15, 0.9, 1); head.position.set(0, 2.35, 0.15); g.add(ol(head));
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), skin); snout.scale.set(1.4, 0.8, 0.9); snout.position.set(0, 2.12, 0.65); g.add(ol(snout));
  for (const sx of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.8, 8), tusk); t.position.set(0.25 * sx, 1.7, 0.85); t.rotation.x = Math.PI; g.add(t);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), dark); e.position.set(0.28 * sx, 2.55, 0.68); g.add(e);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.07), dark); brow.position.set(0.28 * sx, 2.72, 0.66); brow.rotation.z = -0.3 * sx; g.add(brow);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.6, 4, 8), robe); arm.position.set(1.05 * sx, 1.2, 0.2); arm.rotation.z = 0.5 * sx; g.add(ol(arm, 0.02));
  }
  const stache = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.1, 8, 16, Math.PI), toon(0x5a3a2a)); stache.position.set(0, 2.1, 0.95); stache.rotation.z = Math.PI; g.add(stache);
  const fez = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.32, 0.45, 14), hat); fez.position.set(0.1, 3.05, 0.1); fez.rotation.z = -0.2; g.add(ol(fez, 0.02));
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), toon(0xffd23f)); bell.position.set(0.1, 3.33, 0.1); g.add(bell);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return bakeGroup(g);
}
function calModel() { // pigeon with a boombox and sunglasses
  const g = new THREE.Group();
  const grey = toon(0x8a8fa8), dark = toon(0x2a2540), pink = toon(0xf28aa8), irid = toon(0x3ad1a0);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), grey); body.scale.set(1, 1.1, 1.3); body.position.y = 0.9; g.add(ol(body));
  const neck = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), irid); neck.position.set(0, 1.45, 0.25); g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 10), grey); head.position.set(0, 1.85, 0.35); g.add(ol(head));
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 8), pink); beak.rotation.x = Math.PI / 2; beak.position.set(0, 1.8, 0.75); g.add(beak);
  const shades = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.08), dark); shades.position.set(0, 1.92, 0.62); g.add(shades);
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 0.35), toon(0xd84040)); box.position.set(0.8, 1.1, 0.2); box.rotation.z = 0.2; g.add(ol(box, 0.02));
  for (const x of [-0.25, 0.25]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 14), dark); s.rotation.x = Math.PI / 2; s.position.set(x, 0, 0.18); box.add(s); }
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5), pink); l.position.set(0.2 * sx, 0.25, 0); g.add(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [box, head]);
  return { g, box, head };
}

// ---------------------------------------------------------------- manager
export class Entities {
  constructor(game) {
    this.g = game; this.scene = game.scene; this.cw = game.world;
    this.list = []; this.enemies = []; this.npcs = [];
    this.saveState = { got: {}, broken: {}, dead: {} };
    this.time = 0;
  }
  get player() { return this.g.player; }

  build() {
    const S = this.scene;
    // ------------------------------------------- bolts (instanced)
    const boltPts = [];
    const line = (a, b, n) => { for (let i = 0; i < n; i++) boltPts.push(a.clone().lerp(b, n === 1 ? 0.5 : i / (n - 1))); };
    line(V3(-6, 1.0, 12), V3(6, 1.0, 12), 5); // plaza intro
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; boltPts.push(V3(Math.cos(a) * 5.85, 1.6, 4 + Math.sin(a) * 5.85)); } // fountain rim
    line(V3(-4.3, 1.9, -21.5), V3(-4.3, 3.3, -26), 3); line(V3(4.3, 1.9, -21.5), V3(4.3, 3.3, -26), 3); // handrails
    line(V3(-18.5, 4, -35.5), V3(-10.5, 6.8, -35.5), 3); // fire escape
    line(V3(-4, 8.2, -40), V3(4, 9.6, -40), 4); line(V3(-27, 10.6, -43), V3(-21, 8.1, -43), 3); line(V3(21, 9.6, -46), V3(27, 8.6, -46), 3);
    line(V3(-70, -2.6, -70), V3(-20, -2.6, -70), 6); line(V3(20, -2.6, -70), V3(70, -2.3, -70), 6); // drain pipe
    line(V3(-32, -1.5, -64.5), V3(-8, -1.5, -64.5), 3); line(V3(8, -1.5, -64.5), V3(20, -1.5, -64.5), 2); // canal bank (clear of the bridge abutment)
    line(V3(66, 6.0, 0), V3(76, 6.0, 0), 3); line(V3(83, 10, -13), V3(83, 14.4, -15), 2); line(V3(70, 15, -21), V3(76, 15, -21), 3); // tower
    line(V3(55, 17.3, -7), V3(35, 3.8, -7), 6); // girder slide
    line(V3(28, 1.3, 12), V3(39, 1.3, 12), 4); line(V3(31.5, 1.8, -2), V3(31.5, 1.8, 2), 2); // park
    line(V3(-70, 6.2, -22), V3(-90, 6.2, -22), 4); line(V3(-88, 6.2, 22), V3(-70, 6.2, 22), 4); // mall mezzanine
    line(V3(0, 1, 55), V3(16, 1, 55), 4); line(V3(-2, 1.8, 66), V3(12, 1.8, 66), 4); // junkyard
    line(V3(-110, 1, 60), V3(-80, 1, 60), 4); // playground
    line(V3(87.5, -1.1, 82), V3(96.5, -1.1, 82), 4); line(V3(92, 1.6, 95.5), V3(92, 0.2, 88.5), 3); line(V3(84, 1.1, 70.6), V3(100, 1.1, 70.6), 4); // the Deep End
    line(V3(-45, 3.4, 114), V3(-31, 3.4, 114), 4); line(V3(-21, 6, 114), V3(-13, 6, 114), 3); line(V3(-4, 6, 114), V3(4, 6, 114), 3); line(V3(13, 6, 114), V3(21, 6, 114), 3); line(V3(31, 3.4, 114), V3(45, 3.4, 114), 4); // the docks
    line(V3(108.6, 0.6, -25), V3(108.6, 0.6, -9), 5); line(V3(102.5, 4.6, -24), V3(102.5, 4.6, -10), 4); line(V3(114.7, 4.6, -24), V3(114.7, 4.6, -10), 4); // the Big Half: flat bottom, then airs over both copings
    line(V3(-2654, 4.5, 87), V3(-2634, 4.5, 87), 5); line(V3(-2630, 5.6, 106.6), V3(-2630, 5.6, 109), 2); line(V3(-2625, 4.0, 133), V3(-2615, 1.4, 133), 3); // the Rustway (Rust Flats)
    line(V3(-2575.2, 2.0, 20), V3(-2575.2, 2.3, 32), 4); line(V3(-2578.5, 0.9, 4), V3(-2570.5, 0.9, 4), 4); line(V3(-2563.4, 2.6, 22), V3(-2563.4, 2.6, 32), 4); // the Substation (secret) (Rust Flats)
    line(V3(-2722, -1.2, 164), V3(-2702, -1.2, 164), 5); line(V3(-2688.5, -0.9, 164), V3(-2684.7, -0.9, 164), 2); line(V3(-2648, 1.9, 158.5), V3(-2648, 1.9, 169.5), 3); // the Spillway (Rust Flats)
    line(V3(-2574, 1.6, 106.25), V3(-2586, 4.6, 106.25), 4); line(V3(-2592, 7.9, 98), V3(-2584, 7.9, 98), 3); line(V3(-2624, 8.2, 98), V3(-2627, 6.6, 98), 2); line(V3(-2614, 0.9, 89), V3(-2602, 0.9, 89), 3); // Gutter Garage (Rust Flats)
    line(V3(-2802, 4.7, 65), V3(-2802, 2.4, 45), 4); line(V3(-2806, 1.4, 27), V3(-2798, 1.4, 27), 3); line(V3(-2802, 4.2, 71), V3(-2802, 4.2, 79), 3); // Skyview Drive-In
    line(V3(-2748, 1.6, 163), V3(-2774, 5.4, 163), 5); line(V3(-2783, 5.8, 163), V3(-2800, 5.8, 163), 4); line(V3(-2789.5, 1.7, 163), V3(-2792.5, 1.7, 163), 2); // Freeway to Nowhere (Rust Flats)
    line(V3(-2587, 3.4, 75), V3(-2578, 3.4, 75), 3); line(V3(-2569.3, 6.0, 49), V3(-2569.3, 6.0, 73), 5); line(V3(-2576, 4.3, 61), V3(-2585, 2.0, 61), 3); // Box Yard (Rust Flats)
    line(V3(124, 1, 75), V3(134, 1, 77), 3); line(V3(966, 1, 131), V3(1000, 1, 131), 5); line(V3(1045, 2.2, 128), V3(1062, 2.2, 128), 4); line(V3(1066.5, 3.6, 128), V3(1069.5, 3.6, 128), 2); line(V3(970, 2.4, 74), V3(996, 2.4, 74), 4); line(V3(1009, 4.2, 100), V3(1009, 4.2, 116), 3); // tunnel + Saltwater Pier
    line(V3(124, 1, -115), V3(134, 1, -117), 3); line(V3(1800, 1.9, -180), V3(1870, 1.9, -180), 6); line(V3(1885, 4, -188), V3(1885, 4, -154), 4); line(V3(1800, 1.8, -162), V3(1824, 1.8, -162), 3); line(V3(1776, 4.4, -172), V3(1776, 4.4, -166), 2); line(V3(1810, 3.8, -74), V3(1880, 3.8, -74), 5); line(V3(1834, -2, -92), V3(1852, -2, -92), 3); line(V3(1815, -3.2, -170), V3(1865, -3.2, -170), 4); // north tunnel + Coyote Dam
    line(V3(-124, 1, -115), V3(-134, 1, -117), 3); line(V3(-975, 0.6, -131), V3(-1050, -7.5, -131), 7); line(V3(-1077, -8.5, -158), V3(-1077, -8.5, -194), 4); line(V3(-1040, -13.2, -117), V3(-990, -13.2, -117), 4); line(V3(-1078, -7.8, -104), V3(-1078, -12.6, -96), 2); line(V3(-1030, -13.2, -82), V3(-1000, -13.2, -82), 3); line(V3(-1030, -11.5, -153), V3(-978, -1.6, -153), 4); line(V3(-1088, -12.8, -75.8), V3(-1088, -12.8, -75.8), 1); // north-west tunnel + Mission Hill
    line(V3(-1145, -16.2, -190), V3(-1111, -16.2, -190), 6); line(V3(-1128, -19.5, -183), V3(-1128, -19.5, -177), 3); line(V3(-1148, -15.9, -170), V3(-1148, -15.9, -186), 3); // the Cistern (secret)
    line(V3(-124, 1, 115), V3(-134, 1, 117), 3); line(V3(-1828, 1.9, 123.6), V3(-1806, 1.9, 123.6), 3); line(V3(-1876, 1.9, 123.6), V3(-1856, 1.9, 123.6), 3); line(V3(-1871, 5.2, 99), V3(-1838, 5.2, 99), 5); line(V3(-1832, 8.3, 88), V3(-1832, 8.3, 116), 5); line(V3(-1810, 1.2, 92), V3(-1794, 3.0, 92), 3); line(V3(-1788, 3.0, 92), V3(-1772, 1.2, 92), 3); line(V3(-1875, 0.9, 72), V3(-1861, 0.9, 72), 3); line(V3(-1870, 4.8, 104), V3(-1860, 4.8, 104), 3); line(V3(-1880, 2.0, 171), V3(-1810, 2.0, 171), 5); // Junction Yard
    line(V3(-1930, -1.2, 80), V3(-1910, -1.2, 80), 5); line(V3(-1917, 3.7, 72), V3(-1907, 3.7, 72), 3); line(V3(-1933, 3.4, 72), V3(-1927, 3.4, 72), 2); // the Engine Shed (secret)
    line(V3(-124, 1, -19), V3(-134, 1, -17), 3); // the Rust Flats tunnel
    for (const [x, y, z] of WORKS_BOLTS) boltPts.push(V3(x, y, z)); // (last, so older saves keep their numbers)
    this.bolts = boltPts.map((p, i) => ({ id: 'b' + i, p, got: false }));
    this.boltMesh = new THREE.InstancedMesh(boltGeo(), toon(0xffd23f, { emissive: 0x4a3000 }), this.bolts.length);
    this.boltMesh.castShadow = false; this.boltMesh.frustumCulled = false; S.add(this.boltMesh); // only this district's bolts are in it, and three works out where they are just once: culled by that, the others' never showed
    // ------------------------------------------- tapes (secrets)
    const tapePos = [[12.5, 9.2, -46.5, 'Billboard Hideout'], [0, 5.3, 4, 'Mascot\'s Crown'], [0, -3.2, -70, 'Under the Bridge'], [-84, -5.2, -5, 'Galleria Basement'], [-44, 14.6, -44, 'Water Tower'], [27, 6.4, 77, 'Crusher Top'], [-17, 18.95, -96, 'Warehouse Roof'], [0, 8.45, 119.5, 'Crane Stack'], [114.7, 5.5, -17, 'Big Half Air']];
    this.tapes = tapePos.map(([x, y, z, name], i) => {
      const m = cassette(); m.position.set(x, y, z); S.add(m);
      return { id: 't' + i, name, m, got: false, p: V3(x, y, z) };
    });
    // ------------------------------------------- health sodas
    this.sodas = [[-24, 0.6, -40], [70, 0.6, 24], [-80, -5.4, 6], [12, 0.6, 88], [0, 0.6, -84]].map(([x, y, z], i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.5, 12), toon(0x3ad1a0, { emissive: 0x0a3a2a })); m.position.set(x, y, z); S.add(ol(m, 0.02));
      return { id: 's' + i, m, p: V3(x, y, z), t: 0 };
    });
    // ------------------------------------------- breakable crates
    const crateSpots = [[-8, 18], [-7, 19.2], [8, -14], [-33, -8], [12, 50], [14, 51.2], [6, 82], [-6, 58], [70, 10], [72, 11.2], [-66, 12], [-80, -5.4 + 0, -6], [-90, -55], [-88.8, -55]];
    this.crates = crateSpots.map((c, i) => {
      const [x, z] = c.length === 2 ? c : [c[0], c[2]]; const y = c.length === 3 ? c[1] : 0;
      const yy = y === -5.4 ? -6 : y;
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.MeshLambertMaterial({ map: TX.get('crate') }));
      m.position.set(x, yy + 0.55, z); m.castShadow = true; m.receiveShadow = true; S.add(m);
      const col = this.cw.add({ type: 'box', x, z, y0: yy, y1: yy + 1.1, hx: 0.55, hz: 0.55 });
      return { id: 'c' + i, m, col, p: V3(x, yy + 0.55, z), alive: true };
    });
    // ------------------------------------------- springs
    this.springs = [[0, 0, -44, 20], [-81.6, -6, -1.8, 21], [20, 0, 77, 18], [-30, 0, -60, 15]].map(([x, y, z, power]) => {
      const g = new THREE.Group(); g.position.set(x, y, z); S.add(g);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.25, 18), toon(0x2a2530)); base.position.y = 0.12; g.add(base);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 6, 18), toon(0x9aa3ad)); coil.rotation.x = Math.PI / 2; coil.position.y = 0.3; g.add(coil);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.15, 18), toon(0xff3d8b, { emissive: 0x3a0a1a })); top.position.y = 0.45; g.add(ol(top, 0.02));
      return { g, top, p: V3(x, y, z), power, k: 0 };
    });
    // ------------------------------------------- moving platforms
    const platMat = new THREE.MeshLambertMaterial({ map: TX.get('hazard') });
    const mkPlat = (w, d, a, b, period) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.4, d), platMat); m.castShadow = true; m.receiveShadow = true; S.add(m);
      const col = this.cw.add({ type: 'box', x: a.x, z: a.z, y0: a.y - 0.4, y1: a.y, hx: w / 2, hz: d / 2 });
      return { m, col, a, b, period, w, d, prev: a.clone() };
    };
    this.platforms = [mkPlat(3, 3, V3(72.5, 5.0, 0), V3(78.5, 5.0, 0), 5), mkPlat(3, 3, V3(83, 8.8, -15), V3(83, 13.5, -15), 6)];
    // ------------------------------------------- wrecking ball
    const pivot = V3(73, 21.5, -21);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 14), toon(0x2a2530)); ball.castShadow = true; S.add(ol(ball));
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), toon(0x9aa3ad)); S.add(chain);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 8), toon(0xf2c230)); beam.position.copy(pivot); S.add(beam);
    this.wreck = { pivot, ball, chain, L: 6.4 };
    // ------------------------------------------- puzzle: plate, junk crate, shutter
    const plateCol = this.cw.add({ type: 'box', x: -50, z: 18, y0: 0, y1: 0.14, hx: 1.6, hz: 1.6 });
    const plateM = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 3.2), new THREE.MeshLambertMaterial({ map: TX.get('hazard') }));
    plateM.position.set(-50, 0.07, 18); plateM.receiveShadow = true; S.add(plateM);
    const plateRing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 3.6), toon(0x2a2530)); plateRing.position.set(-50, 0.03, 18); S.add(plateRing);
    this.plate = { col: plateCol, m: plateM, pressed: false, weight: 0, x: -50, z: 18, h: 1.6 };
    const jc = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), new THREE.MeshLambertMaterial({ map: TX.get('junkcrate') }));
    jc.castShadow = true; jc.receiveShadow = true; S.add(jc);
    const jcol = this.cw.add({ type: 'box', x: -40, z: 6, y0: 0, y1: 2.2, hx: 1.1, hz: 1.1, tags: { pushable: true } });
    this.junk = { m: jc, col: jcol, vel: V3(0, 0, 0), y: 0, home: V3(-40, 0, 6) };
    jcol.ref = this.junk;
    const sh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6, 10), new THREE.MeshLambertMaterial({ map: TX.get('shutter') }));
    sh.position.set(-59, 3, 0); sh.castShadow = true; S.add(sh);
    const shCol = this.cw.add({ type: 'box', x: -59, z: 0, y0: 0, y1: 6, hx: 0.8, hz: 5 });
    this.shutter = { m: sh, col: shCol, open: 0, hold: 0, latched: false };
    // ------------------------------------------- weak floor slab over the basement
    const slab = new THREE.Mesh(new THREE.BoxGeometry(6, 0.42, 6), new THREE.MeshLambertMaterial({ map: TX.get('cracked') }));
    slab.position.set(-80, -0.19, 0); slab.receiveShadow = true; S.add(slab);
    const slabCol = this.cw.add({ type: 'box', x: -80, z: 0, y0: -0.4, y1: 0.02, hx: 3, hz: 3, tags: { weak: true } });
    this.slab = { m: slab, col: slabCol, broken: false };
    // ------------------------------------------- the Substation's cracked wall (secret spot, Rust Flats: city coords x 103.3, z -37)
    const cw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.5, 6), new THREE.MeshLambertMaterial({ map: TX.get('cracked'), color: 0xc8a090 }));
    cw.position.set(-2584.7, 2.25, 14); cw.castShadow = true; cw.receiveShadow = true; S.add(cw);
    const cwCol = this.cw.add({ type: 'box', x: -2584.7, z: 14, y0: 0, y1: 4.5, hx: 0.3, hz: 3, tags: { noWallride: true, crack: true } });
    this.crackWall = { id: 'substation', m: cw, col: cwCol, broken: false, at: V3(-2584.7, 1.5, 14), color: 0xb07a68, msg: 'You broke through! Secret spot found: THE SUBSTATION.' };
    this.crackWalls = [this.crackWall];
    // a stencil over the cracks on the street side
    const kn = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshLambertMaterial({ map: TX.signTexture('KNOCK HARD', '#1d1b22', '#ffd23f', 512, 128) }));
    kn.position.set(-2585.02, 3.4, 14); kn.rotation.y = -Math.PI / 2; cw.userData.sign = kn; S.add(kn);
    // ------------------------------------------- Mission Hill's cracked wall: the courtyard's west wall hides the Cistern
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.5, 8), new THREE.MeshLambertMaterial({ map: TX.get('cracked'), color: 0xe8d4b8 }));
      m.position.set(-1102, -11.75, -180); m.castShadow = true; m.receiveShadow = true; S.add(m);
      const col = this.cw.add({ type: 'box', x: -1102, z: -180, y0: -14, y1: -9.5, hx: 0.4, hz: 4, tags: { noWallride: true, crack: true } });
      const k = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshLambertMaterial({ map: TX.signTexture('KNOCK HARD', '#1d1b22', '#ffd23f', 512, 128) }));
      k.position.set(-1101.58, -10.6, -180); k.rotation.y = Math.PI / 2; m.userData.sign = k; S.add(k);
      this.crackWalls.push({ id: 'cistern', m, col, broken: false, at: V3(-1102, -12.5, -180), color: 0xd8c4a8, msg: 'You broke through! Secret spot found: THE CISTERN.' });
    }
    // ------------------------------------------- Junction Yard's cracked wall: the roundhouse's middle stall door hides the Engine Shed
    {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5, 7.4), new THREE.MeshLambertMaterial({ map: TX.get('cracked'), color: 0xb88a70 }));
      m.position.set(-1883.9, 2.5, 72); m.castShadow = true; m.receiveShadow = true; S.add(m);
      const col = this.cw.add({ type: 'box', x: -1883.9, z: 72, y0: 0, y1: 5, hx: 0.4, hz: 3.7, tags: { noWallride: true, crack: true } });
      const k = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshLambertMaterial({ map: TX.signTexture('KNOCK HARD', '#1d1b22', '#ffd23f', 512, 128) }));
      k.position.set(-1883.48, 3.6, 72); k.rotation.y = Math.PI / 2; m.userData.sign = k; S.add(k);
      this.crackWalls.push({ id: 'shed', m, col, broken: false, at: V3(-1884, 1.5, 72), color: 0xb88a70, msg: 'You broke through! Secret spot found: THE ENGINE SHED.' });
    }
    // ------------------------------------------- recoverable: the Gutterglow half-pipe (in the basement)
    const rec = new THREE.Group(); rec.position.set(-80, -6, 5.2); S.add(rec);
    const tarp = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 4.4, 16, 1, false, 0, Math.PI), toon(0x3a6ad1)); tarp.rotation.z = Math.PI / 2; tarp.rotation.y = Math.PI / 2; tarp.position.y = 0.2; rec.add(ol(tarp));
    const glow = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.06, 6, 30), new THREE.MeshBasicMaterial({ color: 0x3ff2d6 })); glow.rotation.x = Math.PI / 2; glow.position.y = 0.1; rec.add(glow);
    this.recover = { g: rec, glow, got: false, p: V3(-80, -6, 5.2), name: 'Gutterglow Half-Pipe', piece: 'halfpipe' };
    // ------------------------------------------- Heavy Core (top of the tower)
    const core = new THREE.Group(); core.position.set(62, 18.5, -7); S.add(core);
    const anvil = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.8), toon(0x2a2530)); anvil.position.y = 0.3; core.add(ol(anvil));
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), toon(0xd0702a, { emissive: 0x6a2a00 })); orb.position.y = 1.4; core.add(ol(orb));
    this.heavyCore = { g: core, orb, got: false, p: V3(62, 19.9, -7) };
    // ------------------------------------------- NPCs
    const moe = moeModel(); moe.position.set(-28, 0, -15); moe.rotation.y = Math.PI / 2; S.add(moe);
    this.moe = { id: 'moe', name: 'Moe Grubbins', g: moe, p: V3(-28, 0, -15), r: 3.2, pitch: 0.7 };
    const cal = calModel(); cal.g.position.set(7, 0, -57); cal.g.rotation.y = -Math.PI / 2; S.add(cal.g);
    this.cal = { id: 'cal', name: 'Coo-Coo Cal', g: cal.g, box: cal.box, head: cal.head, p: V3(7, 0, -57), r: 3, pitch: 1.6 };
    this.npcs = [this.moe, this.cal];
    // ------------------------------------------- enemies
    const sp = [[0, 60], [14, 64], [-6, 74], [20, 86]];
    sp.forEach(([x, z], i) => this.addScrapper('e' + i, V3(x, 0, z)));
    this.addBulwark('boss', V3(8, 0, 78));
    // ------------------------------------------- checkpoints
    this.checkpoints = [[V3(0, 0, 14), Math.PI], [V3(82, 13.5, -21), -Math.PI / 2], [V3(-70, 0, 0), Math.PI / 2], [V3(-75, 0, 72), -Math.PI / 2], [V3(10, 0, 40), Math.PI], [V3(0, 0, -56), Math.PI], [V3(-58, 0, 112), Math.PI / 2]];
    this.updateBoltInstances();
  }

  addScrapper(id, p) {
    const md = scrapperModel(); md.g.position.copy(p); this.scene.add(md.g);
    const e = { id, kind: 'scrapper', md, p: p.clone(), home: p.clone(), vel: V3(), yaw: 0, state: 'idle', t: Math.random() * 3, hp: 1, r: 0.7, h: 1.6, alive: true };
    this.enemies.push(e); return e;
  }
  addBulwark(id, p) {
    const md = bulwarkModel(); md.g.position.copy(p); this.scene.add(md.g);
    const rail = new Rail([V3(), V3(0, 0, 1)], { name: 'Bulwark Spine' });
    const e = { id, kind: 'bulwark', md, p: p.clone(), home: p.clone(), vel: V3(), yaw: Math.PI, state: 'idle', t: 0, hp: 4, r: 1.4, h: 2.7, alive: true, rail, stun: 0 };
    rail.ref = { onGrind: (pl) => this.hitEnemy(e, 1, 'Spine Grind', pl.pos), onGrindTick: () => {} };
    this.cw.rails.push(rail);
    this.enemies.push(e); return e;
  }

  updateBoltInstances() {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(1, 1, 1);
    let i = 0; const px = this.g.player?.pos.x ?? 0;
    q.setFromAxisAngle(V3(0, 1, 0), this.time * 3);
    for (const b of this.bolts) {
      if (b.got || Math.abs(b.p.x - px) > 300) continue; // other districts' bolts aren't drawn
      m.compose(tmp.set(b.p.x, b.p.y + Math.sin(this.time * 3 + b.p.x) * 0.12, b.p.z), q, s);
      this.boltMesh.setMatrixAt(i++, m);
    }
    this.boltMesh.count = i; this.boltMesh.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------- impacts
  impact(pos, kind, radius, power) {
    const heavy = kind === 'meteor';
    this.g.boss?.impact(pos, kind, radius); this.g.gilding?.impact(pos, kind, radius); this.g.works?.clanky.impact(pos, kind);
    this.g.spots?.impact(pos, kind);
    this.g.reservoir?.impact(pos, kind);
    // crates
    for (const c of this.crates) if (c.alive && c.p.distanceTo(pos) < radius + 0.8) this.breakCrate(c);
    // weak slab
    if (heavy && !this.slab.broken) {
      const [lx, lz] = this.slab.col.toLocal(pos.x, pos.z);
      if (Math.abs(lx) < 3.6 && Math.abs(lz) < 3.6 && pos.y < 1) this.breakSlab();
    }
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.p.x - pos.x, e.p.z - pos.z);
      if (d < radius + e.r && Math.abs(e.p.y - pos.y) < 2) {
        if (kind === 'bounce') continue;
        if (e.kind === 'bulwark' && !heavy && kind !== 'pound') continue;
        this.hitEnemy(e, heavy ? 3 : 1, heavy ? 'Meteor Smash' : 'Shockwave', pos);
      }
    }
  }
  wallHit(col, player, speed) {
    if (!col) return;
    if (col === this.junk.col) {
      if (player.mode === 'heavy' && speed > 2) {
        const d = V3(this.junk.col.x - player.pos.x, 0, this.junk.col.z - player.pos.z).normalize();
        this.junk.vel.addScaledVector(d, speed * 1.1);
        this.g.audio.clank(); this.g.fx.addShake(0.15);
      } else if (player.mode !== 'heavy' && speed > 1 && !this._hintT) {
        this.g.hud.toast('Too heavy to budge... something heavier might shove it.'); this._hintT = 4;
      }
    }
    if (col.ref && col.ref.crate) { const c = col.ref.crate; if (player.mode === 'heavy' && speed > 4) this.breakCrate(c); }
    for (const W of this.crackWalls) if (col === W.col && player.mode === 'heavy' && speed > 5) this.breakWall('Heavy Breach', W);
    for (const c of this.crates) if (c.alive && c.col === col && ((player.mode === 'heavy' && speed > 3) || player.attack()?.kind === 'board' || player.attack()?.kind === 'slide')) this.breakCrate(c);
  }
  sphereHit(speed, col, n) {
    const mox = this.g.moxie;
    if (col === this.junk.col && mox.form === 'heavy' && speed > 3) {
      const d = V3(col.x - mox.pos.x, 0, col.z - mox.pos.z).normalize();
      this.junk.vel.addScaledVector(d, speed * 0.7);
      this.g.audio.clank();
    }
    if (mox.form === 'heavy' && speed > 7 && col === this.slab.col && !this.slab.broken) this.breakSlab();
    for (const c of this.crates) if (c.alive && c.col === col && speed > 5) this.breakCrate(c);
    for (const W of this.crackWalls) if (col === W.col && mox.form === 'heavy' && speed > 6) this.breakWall('Heavy Breach', W);
  }
  // a wall plant on the cracked wall knocks it through (player.wallPlant calls this)
  plantHit(col) { const W = col && this.crackWalls?.find((w) => w.col === col); if (W) this.breakWall('Wall Breaker', W); }
  openWall(W) { W.broken = true; W.m.visible = false; W.m.userData.sign.visible = false; W.col.enabled = false; this.saveState.broken[W.id] = true; }
  breakWall(label, W = this.crackWall) {
    if (W.broken) return;
    this.openWall(W);
    const c = W.at;
    this.g.fx.debris(c, W.color, 26, 9); this.g.fx.burst(c, [0xffd23f, 0x3ff2d6], 18, 6); this.g.fx.addShake(1); this.g.audio.smash();
    this.g.combo.add(label, 600);
    this.g.addBolts(25, c);
    this.g.hud.toast(W.msg);
    this.g.missions?.event(W.id);
  }

  breakCrate(c) {
    if (!c.alive) return;
    c.alive = false; c.m.visible = false; c.col.enabled = false;
    this.g.fx.debris(c.p, 0xa8743a, 7, 5); this.g.fx.burst(c.p, [0xffd23f, 0xc08a4a], 10, 4);
    this.g.audio.noise(0.3, 900, 0.35, 'bandpass', 0, 1.5);
    this.g.combo.add('Crate Smash', 100, 0.5);
    this.g.addBolts(2, c.p);
  }
  breakSlab() {
    this.slab.broken = true; this.slab.m.visible = false; this.slab.col.enabled = false;
    this.saveState.broken.slab = true;
    this.g.fx.debris(V3(-80, 0, 0), 0x8a8378, 22, 8); this.g.fx.addShake(1); this.g.audio.smash();
    this.g.combo.add('Floor Smash', 500);
    this.g.hud.toast('The floor gave way! Something glows down there...');
    this.g.missions?.event('slab');
  }

  hitEnemy(e, dmg, label, from) {
    if (!e.alive || e.hitCD > 0) return;
    e.hp -= dmg; e.hitCD = 0.35;
    this.g.audio.clank(); this.g.fx.sparks(e.p.clone().add(V3(0, 1, 0)), V3(0, 0, 1), 8);
    const away = e.p.clone().sub(from); away.y = 0; away.normalize();
    e.vel.addScaledVector(away, e.kind === 'bulwark' ? 3 : 9); e.vel.y = e.kind === 'bulwark' ? 0 : 6;
    this.g.combo.add(label, e.kind === 'bulwark' ? 300 : 200);
    if (e.hp <= 0) this.killEnemy(e);
    else if (e.kind === 'bulwark') { e.stun = 0.6; e.state = 'stun'; }
  }
  killEnemy(e) {
    e.alive = false; e.md.g.visible = false;
    if (e.rail) e.rail.enabled = false;
    this.saveState.dead[e.id] = true;
    this.g.fx.debris(e.p.clone().add(V3(0, 1, 0)), e.kind === 'bulwark' ? 0x5a6a78 : 0xc0653a, e.kind === 'bulwark' ? 20 : 10, 7);
    this.g.fx.burst(e.p.clone().add(V3(0, 1, 0)), [0xffd23f, 0xff8a2a, 0xffffff], 20, 6);
    this.g.audio.smash(); this.g.fx.addShake(e.kind === 'bulwark' ? 0.8 : 0.3);
    this.g.combo.add(e.kind === 'bulwark' ? 'Bulwark Scrapped' : 'Scrapped!', e.kind === 'bulwark' ? 1500 : 300);
    this.g.addBolts(e.kind === 'bulwark' ? 10 : 3, e.p);
    if (e.kind === 'bulwark') this.dropDoorbell(e.p);
    this.g.missions?.event('enemyDown', e);
  }
  dropDoorbell(p) {
    const g = new THREE.Group(); g.position.copy(p).add(V3(0, 1, 0)); this.scene.add(g);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), toon(0xffd23f, { emissive: 0x6a4a00 })); g.add(ol(bell));
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 12), toon(0xd84040)); btn.position.y = 0.4; g.add(btn);
    this.doorbell = { g, p: g.position, got: false };
  }

  // ---------------------------------------------------------------- per-frame
  update(dt) {
    this.time += dt;
    const pl = this.player, pp = pl.pos;
    const center = pp.clone().add(V3(0, 0.8 + pl.rideHeight, 0));
    this._hintT = Math.max(0, (this._hintT || 0) - dt);
    // bolts
    this.updateBoltInstances();
    for (const b of this.bolts) {
      if (b.got) continue;
      if (b.p.distanceToSquared(center) < 1.6 * (1 + pl.rideHeight * 0.3)) { b.got = true; this.saveState.got[b.id] = 1; this.g.collectBolt(b.p); }
    }
    for (const t of this.tapes) {
      if (t.got) continue;
      t.m.rotation.y += dt * 2; t.m.position.y = t.p.y + Math.sin(this.time * 2) * 0.15;
      if (t.p.distanceTo(center) < 1.5) { t.got = true; t.m.visible = false; this.saveState.got[t.id] = 1; this.g.collectTape(t); }
    }
    for (const s of this.sodas) {
      s.t = Math.max(0, s.t - dt); s.m.visible = s.t <= 0; s.m.rotation.y += dt;
      if (s.t <= 0 && s.p.distanceTo(center) < 1.3 && pl.hearts < pl.maxHearts) { pl.hearts = pl.maxHearts; s.t = 30; this.g.audio.bigCollect(); this.g.hud.hearts(pl.hearts, pl.maxHearts); this.g.hud.toast('Fizzy! Health restored'); }
    }
    // springs
    for (const s of this.springs) {
      s.k = damp(s.k, 0, 8, dt); s.top.position.y = 0.45 + s.k * 0.4;
      const d = Math.hypot(pp.x - s.p.x, pp.z - s.p.z);
      if (d < 1.1 && pp.y < s.p.y + 0.8 && pp.y > s.p.y - 0.2 && pl.vel.y <= 1 && pl.state !== 'grind') {
        const pow = s.power * (pl.mode === 'rubber' ? 1.18 : pl.mode === 'heavy' ? 0.7 : 1);
        pl.vel.y = pow; pl.state = 'air'; pl.jumpHeld = false; pl.airT = 0; pl.peakY = pp.y; pl.doubleJumped = false;
        pl.pos.y = s.p.y + 0.5;
        s.k = 1; this.g.audio.pad(); pl.kip.squash.kick(8);
        this.g.combo.add('Spring', 80, 0.5);
      }
    }
    // moving platforms
    for (const m of this.platforms) {
      const t = (Math.sin(this.time * Math.PI * 2 / m.period) + 1) / 2;
      const p = m.a.clone().lerp(m.b, t);
      m.col.vel.copy(p).sub(m.prev).divideScalar(Math.max(dt, 1e-4));
      m.col.x = p.x; m.col.z = p.z; m.col.y1 = p.y; m.col.y0 = p.y - 0.4;
      m.m.position.set(p.x, p.y - 0.2, p.z); m.prev.copy(p);
    }
    // wrecking ball
    {
      const w = this.wreck, th = Math.sin(this.time * 1.5) * 1.15;
      const bp = V3(w.pivot.x, w.pivot.y - Math.cos(th) * w.L, w.pivot.z + Math.sin(th) * w.L);
      w.ball.position.copy(bp);
      w.chain.position.copy(w.pivot).lerp(bp, 0.5); w.chain.scale.y = w.L; w.chain.rotation.x = th;
      if (bp.distanceTo(center) < 1.6 && pl.invuln <= 0) {
        pl.hurt(bp); pl.vel.z += Math.cos(th) * Math.sign(Math.cos(this.time * 1.5)) * 6;
      }
    }
    // pressure plate & junk crate & shutter
    this.updatePuzzle(dt);
    // recoverable + heavy core + doorbell
    const rec = this.recover;
    if (!rec.got) {
      rec.glow.scale.setScalar(1 + Math.sin(this.time * 3) * 0.05);
      const d = rec.p.distanceTo(pp);
      this.g.prompt(d < 3.2, 'Recover the Gutterglow Half-Pipe', () => { rec.got = true; rec.g.visible = false; this.saveState.got.recover = 1; this.g.recoverPiece(rec.piece, rec.name); });
    }
    const hc = this.heavyCore;
    if (!hc.got) {
      hc.orb.rotation.y += dt * 2; hc.orb.position.y = 1.4 + Math.sin(this.time * 2) * 0.15;
      if (hc.p.distanceTo(center) < 2) { hc.got = true; hc.g.visible = false; this.saveState.got.heavyCore = 1; this.g.missions.event('heavyCore'); }
    }
    if (this.doorbell && !this.doorbell.got) {
      this.doorbell.g.rotation.y += dt * 2;
      if (this.doorbell.p.distanceTo(center) < 1.8) { this.doorbell.got = true; this.doorbell.g.visible = false; this.g.missions.event('doorbell'); }
    }
    // NPCs idle animation & interaction prompt
    this.cal.box.rotation.z = 0.2 + Math.sin(this.time * 9) * 0.05; this.cal.head.position.y = 1.85 + Math.abs(Math.sin(this.time * 4.5)) * 0.06;
    this.moe.g.rotation.z = Math.sin(this.time * 1.5) * 0.03;
    for (const n of this.npcs) {
      const d = Math.hypot(pp.x - n.p.x, pp.z - n.p.z);
      if (d < n.r && Math.abs(pp.y - n.p.y) < 2) this.g.prompt(true, `Talk to ${n.name}`, () => this.g.missions.talk(n.id));
      if (n.m) continue; // the locals animate themselves (js/locals.js)
      // Moe and Cal: turn to Kip smoothly, breathe, hop hello, bounce on their own lines (js/npclife.js)
      const life = npcLife(n, this.g, dt, this.time), L = life.L;
      n.g.rotation.y = turnTo(n.g.rotation.y, d < 10 ? life.want : L.home, dt, d < 10 ? 5 : 1.5);
      breathe(n.g, L, this.time, life.talk);
      n.g.position.y = n.p.y + life.greet * 0.22 + life.talk * Math.max(0, Math.sin(this.time * 9 + L.ph)) * 0.04;
      n.g.rotation.x = life.listen * Math.max(0, Math.sin(this.time * 2.4 + L.ph)) * 0.05; // a slow nod on Kip's lines
      if (n.head) { // Cal: the head bobs to the boombox, harder while he talks; the box thumps
        n.head.rotation.x = Math.sin(this.time * 4.2) * (0.1 + life.talk * 0.08);
        const th = 1 + Math.max(0, Math.sin(this.time * 4.2)) * 0.05; n.box.scale.set(th, th, th);
      }
    }
    // checkpoints
    for (const [p, yaw] of this.checkpoints) if (p.distanceTo(pp) < 4 && pl.grounded && pl.checkpoint.distanceTo(p) > 0.1) { pl.checkpoint.copy(p); pl.checkYaw = yaw; }
    // enemies
    if (!this.g.cine?.on && !this.g.talking) for (const e of this.enemies) if (e.alive) this.updateEnemy(e, dt); // everyone holds still for a cutscene
  }

  updatePuzzle(dt) {
    const pl = this.player, mox = this.g.moxie, P = this.plate, J = this.junk, Sh = this.shutter;
    // junk crate physics
    const sp = J.vel.length();
    if (sp > 0.01) {
      J.col.enabled = false;
      const p = V3(J.col.x + J.vel.x * dt, J.y, J.col.z + J.vel.z * dt);
      const hit = { hits: 0, normal: V3(), col: null };
      const before = J.vel.clone();
      this.cw.collide(p, J.vel, 1.15, 2.2, 0.2, hit);
      if (hit.hits && before.length() > 3) this.g.audio.clank();
      J.col.enabled = true;
      J.col.x = p.x; J.col.z = p.z;
      const f = Math.max(0, sp - 5 * dt) / sp; J.vel.multiplyScalar(f);
      J.m.rotation.y += J.vel.x * dt * 0.05;
      if (sp > 2 && Math.random() < 0.3) this.g.fx.dust(V3(p.x, 0, p.z), 1);
    }
    J.m.position.set(J.col.x, J.y + 1.1, J.col.z);
    // plate weight
    let w = 0;
    const on = (x, z, pad = 0) => Math.abs(x - P.x) < P.h + pad && Math.abs(z - P.z) < P.h + pad;
    if (on(J.col.x, J.col.z, 0.6)) w += 3;
    if (mox.state !== 'ridden' && mox.state !== 'carried' && on(mox.pos.x, mox.pos.z) && mox.pos.y - mox.radius < 0.5) w += mox.props.mass;
    if (pl.grounded && on(pl.pos.x, pl.pos.z) && pl.pos.y < 0.5) w += pl.mode === 'heavy' ? 3 : 1;
    const pressed = w >= 3;
    if (pressed !== P.pressed) {
      P.pressed = pressed; this.g.audio.plate(pressed);
      if (pressed) { this.g.hud.toast(on(J.col.x, J.col.z, 0.6) ? 'CLUNK. The crate holds the plate down for good.' : 'The plate sinks... the Galleria shutter rattles!'); this.g.fx.ring(V3(P.x, 0.1, P.z), 0xf2c230, 3); }
      if (pressed && on(J.col.x, J.col.z, 0.6) && !Sh.latched) { Sh.latched = true; this.saveState.broken.latched = true; this.g.missions?.event('plateLatched'); this.g.combo.add('Puzzle Solved', 400); }
    }
    P.m.position.y = pressed ? 0.02 : 0.07;
    // shutter: open while weighted, closes slowly after; opens from inside on approach
    const inside = pl.pos.x < -58 && pl.pos.x > -100 && Math.abs(pl.pos.z) < 26;
    const near = Math.hypot(pl.pos.x + 59, pl.pos.z) < 7;
    if (pressed || Sh.latched || (inside && near)) Sh.hold = 5; else Sh.hold -= dt;
    const target = Sh.hold > 0 ? 1 : 0;
    const prev = Sh.open;
    Sh.open = target > Sh.open ? Math.min(1, Sh.open + dt * 0.8) : Math.max(0, Sh.open - dt * 0.35);
    if ((prev === 0 && Sh.open > 0) || (prev === 1 && Sh.open < 1)) this.g.audio.gate();
    Sh.m.position.y = 3 + Sh.open * 5.6;
    Sh.col.y0 = Sh.open * 5.6; Sh.col.y1 = 6 + Sh.open * 5.6;
  }

  updateEnemy(e, dt) {
    const pl = this.player, pp = pl.pos;
    e.t += dt; e.hitCD = Math.max(0, (e.hitCD || 0) - dt);
    const to = V3(pp.x - e.p.x, 0, pp.z - e.p.z); const d = to.length(); to.normalize();
    const g = e.md.g;
    if (e.kind === 'scrapper') {
      const aggro = d < 13 && Math.abs(pp.y - e.p.y) < 4;
      if (e.state === 'idle') {
        const a = e.t * 0.6 + e.home.x;
        const target = e.home.clone().add(V3(Math.cos(a) * 3, 0, Math.sin(a) * 3));
        const dir = target.sub(e.p); dir.y = 0;
        e.vel.x = damp(e.vel.x, dir.x, 2, dt); e.vel.z = damp(e.vel.z, dir.z, 2, dt);
        if (aggro) {
          e.state = 'chase'; this.g.audio.tone(800, 1200, 0.1, 'square', 0.05);
          // the first time the gang spots Kip, one line on how to fight back (once per save)
          if (!this.saveState.clankHint) { this.saveState.clankHint = true; this.g.hud.toast('CLANK! Jump on its head ({jump}), spin ({trick}), or ride through it at speed.', '', { front: true }); }
        }
      } else if (e.state === 'chase') {
        e.vel.x = damp(e.vel.x, to.x * 4.2, 4, dt); e.vel.z = damp(e.vel.z, to.z * 4.2, 4, dt);
        if (d < 3.2) { e.state = 'windup'; e.st = 0.45; }
        if (!aggro && d > 18) e.state = 'idle';
      } else if (e.state === 'windup') {
        e.st -= dt; e.vel.multiplyScalar(Math.exp(-8 * dt));
        g.position.x = e.p.x + (Math.random() - 0.5) * 0.08;
        if (e.st <= 0) { const up = pp.y - e.p.y > 0.8; e.state = 'lunge'; e.st = 0.45; e.vel.set(to.x * (up ? 3 : 11), up ? 3 : 4, to.z * (up ? 3 : 11)); /* Kip already in the air: it snaps low and short, and ends up under him (jumping is the answer to a lunge) */ this.g.audio.tone(300, 600, 0.15, 'sawtooth', 0.06); }
      } else if (e.state === 'lunge') {
        e.st -= dt; if (e.st <= 0) { e.state = 'recover'; e.st = 0.9; }
      } else if (e.state === 'recover') {
        e.st -= dt; e.vel.multiplyScalar(Math.exp(-5 * dt)); if (e.st <= 0) e.state = 'chase';
      }
      e.yaw = Math.atan2(e.state === 'idle' ? e.vel.x : to.x, e.state === 'idle' ? e.vel.z : to.z);
      e.md.eye.material.color.set(e.state === 'windup' || e.state === 'lunge' ? 0xff3d3d : 0xffd23f);
      e.md.legs.forEach((l, i) => { l.rotation.x = Math.sin(e.t * 12 + i * Math.PI) * Math.min(1, Math.hypot(e.vel.x, e.vel.z) / 3) * 0.7; });
    } else { // bulwark: charges in straight lines; stunned when it slams a wall
      e.stun = Math.max(0, e.stun - dt);
      if (e.state === 'idle') { if (d < 16) { e.state = 'aim'; e.st = 1.2; this.g.hud.toast('BULWARK: armored up front. Stomp it, smash it heavy, or grind its spine!'); } e.vel.multiplyScalar(Math.exp(-4 * dt)); }
      else if (e.state === 'aim') {
        e.st -= dt; e.vel.multiplyScalar(Math.exp(-4 * dt));
        e.yaw = Math.atan2(to.x, to.z) * 0.15 + e.yaw * 0.85;
        if (Math.random() < 0.3) this.g.fx.spawn(e.p.clone().add(V3(0.7, 3.1, -0.6)), V3(0, 3, 0), 0xdddddd, 0.6, 2, 2, 1);
        if (e.st <= 0) { e.state = 'charge'; e.st = 2.2; e.dir = V3(Math.sin(e.yaw), 0, Math.cos(e.yaw)); this.g.audio.tone(120, 80, 0.6, 'sawtooth', 0.1); }
      } else if (e.state === 'charge') {
        e.st -= dt; e.vel.x = e.dir.x * 10; e.vel.z = e.dir.z * 10;
        if (Math.random() < 0.5) this.g.fx.dust(e.p, 1);
        if (e.st <= 0) { e.state = 'aim'; e.st = 1.4; }
      } else if (e.state === 'stun') {
        e.vel.multiplyScalar(Math.exp(-6 * dt)); if (e.stun <= 0) { e.state = 'aim'; e.st = 1.0; }
      }
      e.md.eye.material.color.set(e.state === 'stun' ? 0x3ff2d6 : 0xff3d3d);
      g.rotation.z = e.state === 'stun' ? Math.sin(e.t * 20) * 0.05 : 0;
    }
    // integrate
    e.vel.y -= 26 * dt;
    e.p.addScaledVector(e.vel, dt);
    const hit = { hits: 0, normal: V3(), col: null };
    const before = e.vel.clone();
    this.cw.collide(e.p, e.vel, e.r, e.h, 0.4, hit);
    if (hit.hits && e.kind === 'bulwark' && e.state === 'charge' && before.length() > 6) {
      e.state = 'stun'; e.stun = 2.4; this.g.audio.smash(); this.g.fx.addShake(0.5); this.g.hud.toast('It slammed the wall — it\'s stunned!');
    }
    const gy = this.cw.ground(e.p.x, e.p.z, e.p.y + 0.5, { normal: V3() }).y;
    if (e.p.y <= gy) { e.p.y = gy; e.vel.y = 0; }
    g.position.set(e.p.x, e.p.y, e.p.z); g.rotation.y = e.yaw;
    if (e.rail) {
      const f = V3(Math.sin(e.yaw), 0, Math.cos(e.yaw));
      const a = e.p.clone().add(V3(0, 2.62, 0)).addScaledVector(f, -1.0), b = e.p.clone().add(V3(0, 2.62, 0)).addScaledVector(f, 0.85);
      e.rail.points[0].copy(a); e.rail.points[1].copy(b);
      const sg = e.rail.segs[0]; sg.dir.copy(b).sub(a).normalize(); sg.len = a.distanceTo(b); e.rail.length = sg.len;
      e.rail.box.setFromPoints(e.rail.points).expandByScalar(1.5);
    }
    // thrown Moxie hits
    const mox = this.g.moxie;
    if ((mox.state === 'thrown' || mox.state === 'follow') && mox.vel.length() > 5 && mox.pos.distanceTo(e.p.clone().add(V3(0, 1, 0))) < e.r + mox.radius + 0.3) {
      if (e.kind === 'bulwark' && mox.form !== 'heavy') { mox.vel.multiplyScalar(-0.5); this.g.audio.clank(); }
      else { this.hitEnemy(e, mox.form === 'heavy' ? 3 : 1, mox.form === 'heavy' ? 'Cannonball' : 'Sphere Toss', mox.pos); mox.vel.multiplyScalar(-0.4); mox.setMood('wow', 1); }
    }
    // contact with the player
    const dy = pp.y - e.p.y;
    const hd = Math.hypot(pp.x - e.p.x, pp.z - e.p.z);
    // a stomp gets a wider window than a body hit: a scrapper lunges up under a jumping Kip, and coming down
    // just past its head still reads as "I landed on it" (it used to need Kip within 1.2 m, and mostly missed)
    const stompR = e.r + (e.kind === 'bulwark' ? 0.6 : 0.95);
    if (hd < stompR && pl.vel.y < -1 && dy > e.h - 0.6 && dy < e.h + 1.0 && pl.state !== 'grind') {
      pl.vel.y = pl.mode === 'rubber' ? 16 : 12; pl.state = 'air'; pl.doubleJumped = false; pl.pos.y = e.p.y + e.h + 0.05; pl.airT = 0;
      this.hitEnemy(e, pl.mode === 'heavy' ? 3 : 1, pl.mode === 'heavy' ? 'Crushed' : 'Stomp', pp);
      pl.kip.squash.kick(6);
      return;
    }
    if (hd < e.r + 0.5 && dy > -1.5 && dy < e.h + 0.6 && pl.state !== 'grind') {
      const att = pl.attack();
      if (dy > e.h - 0.3 && pl.vel.y > 0) { // sailing up over its head: no hit either way
      } else if (pl.vel.y < -1 && dy > e.h - 0.6) { // stomp
        pl.vel.y = pl.mode === 'rubber' ? 16 : 12; pl.state = 'air'; pl.doubleJumped = false; pl.pos.y = e.p.y + e.h + 0.05; pl.airT = 0;
        if (pl.mode === 'heavy') this.hitEnemy(e, 3, 'Crushed', pp);
        else this.hitEnemy(e, 1, 'Stomp', pp);
        pl.kip.squash.kick(6);
      } else if (att && (e.kind !== 'bulwark' || att.kind === 'heavy' || e.state === 'stun')) {
        this.hitEnemy(e, att.power, att.kind === 'spin' ? 'Spin Smack' : att.kind === 'heavy' ? 'Steamroll' : att.kind === 'board' ? 'Board Check' : 'Takedown', pp);
      } else if (e.kind === 'bulwark' && att) {
        // bounced off the shield
        const away = V3(pp.x - e.p.x, 0, pp.z - e.p.z).normalize();
        pl.vel.set(away.x * 9, 6, away.z * 9); pl.state = 'air'; this.g.audio.clank(); this.g.hud.toast('CLANG! Shield\'s too thick.');
      } else if (e.state === 'lunge' || e.state === 'charge' || e.state === 'chase' || e.kind === 'bulwark') {
        pl.hurt(e.p);
      }
    }
  }

  // ---------------------------------------------------------------- save/load
  applySave(s) {
    if (!s) return;
    this.saveState = { got: s.got || {}, broken: s.broken || {}, dead: s.dead || {}, clankHint: !!s.clankHint };
    for (const b of this.bolts) if (this.saveState.got[b.id]) b.got = true;
    for (const t of this.tapes) if (this.saveState.got[t.id]) { t.got = true; t.m.visible = false; }
    if (this.saveState.got.recover) { this.recover.got = true; this.recover.g.visible = false; }
    if (this.saveState.got.heavyCore) { this.heavyCore.got = true; this.heavyCore.g.visible = false; }
    for (const W of this.crackWalls) if (this.saveState.broken[W.id]) this.openWall(W);
    if (this.saveState.broken.slab) { this.slab.broken = true; this.slab.m.visible = false; this.slab.col.enabled = false; }
    if (this.saveState.broken.latched) {
      this.shutter.latched = true; this.shutter.open = 1;
      this.junk.col.x = this.plate.x; this.junk.col.z = this.plate.z;
    }
    for (const e of this.enemies) if (this.saveState.dead[e.id]) { e.alive = false; e.md.g.visible = false; if (e.rail) e.rail.enabled = false; }
  }
  counts() {
    return {
      bolts: this.bolts.filter((b) => b.got).length, boltsTotal: this.bolts.length,
      tapes: this.tapes.filter((t) => t.got).length, tapesTotal: this.tapes.length,
      enemiesLeft: this.enemies.filter((e) => e.alive).length,
    };
  }
}
