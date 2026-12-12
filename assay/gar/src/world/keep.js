// The Keep, the last day of the Assay. Canon: Lucan Aurel holds it; his mother, the High Auditor, watches
// from the dais and does not get up; a House that is out of the Assay grounds its blade point-down at the
// edge of the keep, a ribbon on the hilt, and on the last day there are ten. The stone, the parapet and how
// the dais is laid out are ours.
import * as THREE from 'three';
import { makeMaterial, wearState } from '../render/materials.js';

export const KEEP = { x: 0, z: -90, hw: 6.4, hd: 3.6 };   // well outside the valley, like the sealed room

const wear = wearState(); wear.uDirt.value = 0.35; wear.uSoot.value = 0.1; wear.uScratch.value = 0.3;
const M = {
  stone: makeMaterial('plate', { color: '#b9b2a2', rough: 0.95, clearcoat: 0 }, wear),
  dark: makeMaterial('plate', { color: '#7d776a', rough: 0.95, clearcoat: 0 }, wear),
  gilt: makeMaterial('gilt', {}, wear),
  steel: makeMaterial('steel', { color: '#c8ccd2', rough: 0.35 }, wearState()),
  robe: makeMaterial('cloth', { color: '#f2ede4' }, wearState()),
  warden: makeMaterial('plate', { color: '#8c9096', rough: 0.6 }, wearState()),
  wood: makeMaterial('leather', { color: '#4a3826', rough: 0.9 }, wear),
};
function flags() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#9a9486'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) { let x = (r % 2) * -40; while (x < 512) { const w = 70 + Math.random() * 60, k = 0.86 + Math.random() * 0.26; g.fillStyle = `rgb(${186 * k | 0},${180 * k | 0},${164 * k | 0})`; g.fillRect(x + 2, r * 64 + 2, w - 4, 60); x += w; } }
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(40,34,26,${Math.random() * 0.1})`; g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 4, 1 + Math.random() * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const box = (w, h, d, m, x, y, z, g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
// a robed figure, standing or seated: the High Auditor and her Wardens are seen from the floor, not met
function figure(mat, h, seated) {
  const g = new THREE.Group();
  const pts = seated ? [[0.001, 0], [0.36, 0], [0.34, 0.45], [0.24, 0.6], [0.2, 1.0], [0.23, 1.16], [0.1, 1.24], [0.001, 1.25]] : [[0.001, 0], [0.3, 0], [0.26, 0.4], [0.21, 0.95], [0.2, 1.3], [0.25, 1.46], [0.1, 1.54], [0.001, 1.55]];
  const robe = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 14), mat); g.add(robe);
  const top = pts[pts.length - 1][1];
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), new THREE.MeshStandardMaterial({ color: '#ecd8c6', roughness: 0.8 })); head.position.y = top + 0.09; g.add(head);
  g.scale.setScalar(h); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function buildKeep() {
  const group = new THREE.Group(); group.position.set(KEEP.x, 0, KEEP.z);
  const { hw, hd } = KEEP, W = hw + 1.2, D = hd + 1.2;
  const fm = M.stone.clone(); fm.map = flags(); fm.color.set('#d8d2c4');
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W * 2, 3, D * 2 + 5), fm); floor.position.set(0, -1.5, -2.5); floor.receiveShadow = true; group.add(floor);
  // the tower under it, so the edge is the edge of something
  box(W * 2 + 0.6, 30, D * 2 + 5.6, M.dark, 0, -18, -2.5, group);
  // the parapet: merlons along the south edge and both sides
  for (let x = -W + 0.5; x <= W - 0.4; x += 1.3) box(0.8, 1.0, 0.5, M.stone, x, 0.5, D + 0.1, group);
  box(W * 2, 0.45, 0.5, M.stone, 0, 0.22, D + 0.1, group);
  for (const s of [-1, 1]) { for (let z = -D - 4; z <= D; z += 1.3) box(0.5, 1.0, 0.8, M.stone, s * (W + 0.1), 0.5, z, group); box(0.5, 0.45, D * 2 + 5, M.stone, s * (W + 0.1), 0.22, -2.5, group); }
  // the dais, north: three steps, her chair, a canopy, a Warden either side
  for (let k = 0; k < 3; k++) box(9 - k * 0.9, 0.22, 3.4 - k * 0.5, M.stone, 0, 0.11 + k * 0.22, -hd - 2.4 - k * 0.25, group);
  const dy = 0.66, dz = -hd - 3.0;
  box(0.9, 0.1, 0.8, M.wood, 0, dy + 0.5, dz, group); box(0.9, 1.5, 0.1, M.wood, 0, dy + 1.2, dz - 0.4, group);
  for (const x of [-0.42, 0.42]) box(0.08, 0.5, 0.8, M.gilt, x, dy + 0.3, dz, group);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), M.gilt); sun.position.set(0, dy + 2.05, dz - 0.34); group.add(sun);
  const stand = [];   // the plain figures that stand in until the people themselves are called up
  const her = figure(M.robe, 1.0, true); her.position.set(0, dy + 0.5, dz + 0.02); group.add(her); stand.push(her);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 5, 16), M.gilt); crown.rotation.x = Math.PI / 2; crown.position.set(0, dy + 0.5 + 1.42, dz + 0.02); group.add(crown); stand.push(crown);
  for (const x of [-2.2, 2.2]) {
    const w = figure(M.warden, 1.18, false); w.position.set(x, dy, dz + 0.2); group.add(w); stand.push(w);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.6, 6), M.wood); shaft.position.set(x + (x < 0 ? 0.36 : -0.36), dy + 1.3, dz + 0.3); group.add(shaft); stand.push(shaft);
    const bl = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 4), M.steel); bl.scale.z = 0.25; bl.position.set(shaft.position.x, dy + 2.72, dz + 0.3); group.add(bl); stand.push(bl);
  }
  for (const x of [-4.2, 4.2]) { box(0.16, 3.4, 0.16, M.gilt, x, dy + 1.7, dz - 0.6, group); }
  const can = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.08, 2.4), makeMaterial('cloth', { color: '#f2ede4' }, wearState())); can.position.set(0, dy + 3.4, dz + 0.4); can.castShadow = true; group.add(can);
  // ten grounded blades along the south edge, a ribbon on each hilt: the Houses that are out
  const RIB = ['#2aa6a0', '#a8343a', '#3a6ac8', '#58b848', '#c85a9a', '#e8c25a', '#8a8a92', '#c8452e', '#4fb0d8', '#b88a3a'];
  const ribbons = [], blades = [];
  RIB.forEach((col, i) => {
    const x = -hw + 0.9 + i * ((hw * 2 - 1.8) / 9), z = hd + 0.55, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set((Math.random() - 0.5) * 0.14, Math.random() * 3, (Math.random() - 0.5) * 0.14); group.add(g); blades.push(g); blades.push(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.82, 0.008), M.steel); b.position.y = 0.41; b.castShadow = true; g.add(b);
    const gd = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.03), M.gilt); gd.position.y = 0.83; g.add(gd);
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 6), M.wood); gr.position.y = 0.93; g.add(gr);
    const rb = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.42), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.8 })); rb.position.set(0.03, 0.68, 0.02); g.add(rb); ribbons.push(rb);
  });
  // The dais at night (night thirty): three lecterns under the canopy, the boots on their rack, a strongbox, the crates,
  // the Assayers' own standard, and two lamps. Put out for that night only; the chair is empty and no blade is grounded yet.
  const ng = new THREE.Group(); ng.visible = false; group.add(ng);
  const glow = (c, k = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.5 });
  const paper = new THREE.MeshStandardMaterial({ color: '#efe6cf', roughness: 0.9 });
  [-3.6, 0, 3.6].forEach((x, i) => {
    const z = -hd + 0.3;
    box(0.5, 0.08, 0.5, M.wood, x, 0.04, z, ng); box(0.12, 1.0, 0.12, M.wood, x, 0.55, z, ng);
    const top = box(0.62, 0.05, 0.46, M.wood, x, 1.08, z + 0.02, ng); top.rotation.x = 0.42;
    if (i === 1) { const fr = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 6, 20), M.gilt); fr.position.set(x, 1.36, z - 0.04); ng.add(fr); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.18, 20), glow('#8fd8e4', 0.9)); gl.position.set(x, 1.36, z - 0.035); ng.add(gl); const note = box(0.07, 0.1, 0.004, paper, x + 0.2, 1.22, z - 0.02, ng); note.rotation.z = 0.2; }
    else { const bk = box(i ? 0.5 : 0.44, 0.045, 0.32, i ? M.dark : M.gilt, x, 1.125, z + 0.03, ng); bk.rotation.x = 0.42; const pg = box(i ? 0.46 : 0.4, 0.012, 0.29, paper, x, 1.152, z + 0.045, ng); pg.rotation.x = 0.42; }
  });
  // the rack: four pairs, humming, on a line up from the vent stack
  box(1.5, 0.06, 0.5, M.wood, 0.3, 0.42, 0.2, ng); for (const x of [-0.42, 1.02]) box(0.07, 0.42, 0.5, M.wood, x, 0.21, 0.2, ng);
  const blue = glow('#59c8ff', 2.2);
  for (let k = 0; k < 4; k++) for (const sx of [-0.07, 0.07]) { const x = -0.24 + k * 0.36 + sx; box(0.1, 0.34, 0.22, M.steel, x, 0.62, 0.2, ng); box(0.1, 0.07, 0.3, M.steel, x, 0.48, 0.24, ng); box(0.104, 0.02, 0.304, blue, x, 0.455, 0.24, ng); }
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), M.dark); pipe.position.set(1.12, 0.25, 0.2); ng.add(pipe);
  const bl2 = new THREE.PointLight('#59c8ff', 2.2, 5, 1.6); bl2.position.set(0.3, 0.7, 0.5); ng.add(bl2);
  // the strongbox, not locked
  box(0.62, 0.36, 0.4, M.dark, -1.9, 0.18, -1.9, ng); box(0.64, 0.05, 0.42, M.gilt, -1.9, 0.38, -1.9, ng); { const lid = box(0.62, 0.04, 0.4, M.dark, -1.9, 0.56, -2.08, ng); lid.rotation.x = -1.2; }
  // the crates, and the one for the victor
  box(0.8, 0.6, 0.7, M.wood, -4.8, 0.3, -0.6, ng); box(0.7, 0.5, 0.6, M.wood, -4.2, 0.25, -0.1, ng); box(0.6, 0.45, 0.55, M.wood, -4.75, 0.82, -0.55, ng); box(0.5, 0.04, 0.2, M.robe, -4.2, 0.52, -0.1, ng);
  box(0.6, 0.7, 0.6, M.wood, 2.4, 0.35, 1.5, ng); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.7, 12), M.wood); b.position.set(2.75, 0.35, 2.0); b.castShadow = true; ng.add(b); }
  // their standard: a gold sun with an open eye
  { const x = 5.9, z = -0.2; box(0.06, 3.0, 0.06, M.gilt, x, 1.5, z, ng); const cl = box(0.02, 1.3, 0.8, M.robe, x, 2.25, z + 0.44, ng);
    const sn = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), M.gilt); sn.rotation.y = -Math.PI / 2; sn.position.set(x - 0.015, 2.35, z + 0.44); ng.add(sn);
    const ey = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), paper); ey.scale.y = 0.55; ey.rotation.y = -Math.PI / 2; ey.position.set(x - 0.02, 2.35, z + 0.44); ng.add(ey);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), M.dark); pu.rotation.y = -Math.PI / 2; pu.position.set(x - 0.025, 2.35, z + 0.44); ng.add(pu); }
  // two lamps on the dais posts
  const amber = glow('#ffd88a', 2.4);
  for (const x of [-4.2, 4.2]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), amber); l.position.set(x, dy + 2.5, dz - 0.3); ng.add(l); const pl = new THREE.PointLight('#ffd08a', 9, 14, 1.5); pl.position.set(x * 0.8, dy + 2.4, dz + 0.8); ng.add(pl); }
  group.visible = false;
  // where the court is, in the world: her chair (the floor under it, and how high the seat is), and a post either side
  const court = { y: dy, seatH: 0.55, seat: [KEEP.x, KEEP.z + dz + 0.06], posts: [[KEEP.x - 2.2, KEEP.z + dz + 0.2], [KEEP.x + 2.2, KEEP.z + dz + 0.2]], real(on) { for (const o of stand) o.visible = !on; } };
  // night thirty: the lecterns and the rack are out, the chair is empty, and nothing is grounded at the edge yet
  const night = (on) => { ng.visible = !!on; for (const b of blades) b.visible = !on; if (on) for (const o of stand) o.visible = false; };
  return { group, floorY: 0, court, night, update(t) { ribbons.forEach((r, i) => { r.rotation.z = 0.25 + Math.sin(t * 2.2 + i) * 0.22; r.rotation.y = Math.sin(t * 1.3 + i * 2) * 0.5; }); } };
}
