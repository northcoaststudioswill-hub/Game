// The hub: a clerk's room in the fourth ring of the Sun Spire, nine years after the furnace, the night
// before the Stair. Kael is Edric Sorrel, Clerk of the Count, in gloves, with the book open on the desk.
// He walks it: the room, and the ring outside his door. A run is a memory of the Assay, opened from the
// ledger; the things he keeps in the room open the memories from before it.
//
// Canon (bible v0.72, v0.75): the name, the post, the gloves and the book (a line per person below; a struck
// line means a furnace). The fourth ring: a white corridor, gilt doors, a teal lamp between each, tall
// windows, and an ochre line a hand wide on the floor from the service stair to every lamp and every door and
// nowhere else; his is the last door on the length; Maren Aldane's lamp is always lit. The tin (Authority
// grey, a little sun on the lid; the washer came back in it) and Mosi's drawing (Seren with a sun for a head;
// he could keep it) are canon things; that he keeps them here, the gloves laid palms up, and the blade on the
// wall are OURS. The room itself, its furniture and his dress are PROVISIONAL: canon does not describe them.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCharacter, buildCharacterAsync } from '../char/builder.js';
import { RING_CAST } from '../char/before.js';
import { posesFor } from './recall.js';
import { CLERK } from '../char/defs.js';
import { faceFor } from '../char/expression.js';
import { Animator } from '../anim/animator.js';
import { watcherTex } from '../world/before.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; return b; };
// The set is hundreds of small boxes. Drawn one by one they cost a draw call each, every frame, twice with shadows:
// once it is built, the still pieces that look alike are joined into one mesh per look.
const bake = (grp, keep = []) => {
  const by = new Map(), inv = new THREE.Matrix4(), rel = new THREE.Matrix4(); grp.updateWorldMatrix(true, true); inv.copy(grp.matrixWorld).invert();
  const held = (m) => { for (let q = m; q && q !== grp; q = q.parent) if (keep.includes(q) || q.visible === false) return true; return false; };
  grp.traverse(m => {
    if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.children.length || Array.isArray(m.material) || held(m)) return;
    const a = m.material; if (!a.isMeshStandardMaterial || a.map || a.transparent || a.side !== THREE.FrontSide || !m.geometry.index) return;
    const k = [a.color.getHex(), a.roughness, a.metalness, a.emissive.getHex(), m.castShadow, m.receiveShadow].join('|');
    (by.get(k) || by.set(k, []).get(k)).push(m);
  });
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const gs = list.map(m => { const g = m.geometry.clone().applyMatrix4(rel.multiplyMatrices(inv, m.matrixWorld)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; });
    let geo = null; try { geo = mergeGeometries(gs, false); } catch {}
    gs.forEach(g => g.dispose()); if (!geo) continue;
    const one = new THREE.Mesh(geo, list[0].material); one.castShadow = list[0].castShadow; one.receiveShadow = list[0].receiveShadow; grp.add(one);
    for (const m of list) { m.parent.remove(m); m.geometry.dispose(); }
  }
};
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; return c; };

// The window: night over the lower rings. Painted, not lit.
function nightTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, '#0a1024'); sky.addColorStop(0.55, '#1c2a4a'); sky.addColorStop(0.8, '#3a3f5c'); sky.addColorStop(1, '#5a4a52');
  g.fillStyle = sky; g.fillRect(0, 0, 256, 512);
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 90; i++) { const y = rnd() * 330; g.fillStyle = `rgba(230,236,255,${0.25 + rnd() * 0.6})`; g.fillRect(rnd() * 256, y, 1.4, 1.4); }
  // the rings below: tiers of lamps going down into haze
  for (let tier = 0; tier < 5; tier++) {
    const y = 380 + tier * 26;
    g.fillStyle = `rgba(20,22,34,${0.85 - tier * 0.1})`; g.fillRect(0, y, 256, 30);
    for (let i = 0; i < 46; i++) { if (rnd() < 0.45) continue; g.fillStyle = `rgba(255,${190 + Math.floor(rnd() * 40)},${110 + Math.floor(rnd() * 50)},${0.35 + rnd() * 0.55})`; g.fillRect(i * 5.6 + rnd() * 3, y + 6 + rnd() * 14, 2, 2.4); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Mosi's drawing, from the fever ward: a figure with a sun for a head, in a child's hand
function drawingTexture() {
  const c = document.createElement('canvas'); c.width = 160; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = '#e2d8bc'; g.fillRect(0, 0, 160, 200);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#3a2a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(80, 92); g.lineTo(78, 150); g.moveTo(78, 150); g.lineTo(60, 188); g.moveTo(78, 150); g.lineTo(98, 186); g.moveTo(79, 110); g.lineTo(46, 128); g.moveTo(79, 110); g.lineTo(116, 100); g.stroke();
  g.fillStyle = '#e8b82a'; g.beginPath(); g.arc(80, 62, 26, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#e8a01a'; g.lineWidth = 4; for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; g.beginPath(); g.moveTo(80 + Math.cos(a) * 32, 62 + Math.sin(a) * 32); g.lineTo(80 + Math.cos(a) * 46, 62 + Math.sin(a) * 46); g.stroke(); }
  g.fillStyle = '#3a2a2a'; g.fillRect(70, 56, 4, 4); g.fillRect(86, 56, 4, 4); g.fillRect(72, 70, 16, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// A page of the Count: ruled lines of names and two columns of figures. Illegible on purpose.
function pageTexture(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 360; const g = c.getContext('2d');
  g.fillStyle = '#e8dfc6'; g.fillRect(0, 0, 256, 360);
  let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  g.strokeStyle = 'rgba(120,96,60,.35)'; g.lineWidth = 1;
  for (let y = 26; y < 350; y += 13) { g.beginPath(); g.moveTo(14, y + 4); g.lineTo(242, y + 4); g.stroke(); }
  g.strokeStyle = 'rgba(150,60,40,.4)'; for (const x of [150, 196]) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x, 350); g.stroke(); }
  g.fillStyle = 'rgba(34,28,22,.85)';
  for (let y = 26; y < 350; y += 13) {
    let x = 18; const words = 2 + Math.floor(rnd() * 2);
    for (let w = 0; w < words; w++) { const len = 14 + rnd() * 34; g.fillRect(x, y - 3, len, 1.6); x += len + 6; }
    g.fillRect(156, y - 3, 10 + rnd() * 22, 1.6); g.fillRect(202, y - 3, 8 + rnd() * 26, 1.6);
    if (rnd() < 0.07) { g.fillStyle = 'rgba(120,30,20,.8)'; g.fillRect(14, y - 2.4, 228, 1.3); g.fillStyle = 'rgba(34,28,22,.85)'; }   // a struck line
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function buildHub(renderer, opts = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0908');
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.035;
  const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 60);

  const stone = std('#4b443d', { roughness: 0.9 }), plaster = std('#8d8272', { roughness: 0.95 }), wood = std('#4a3222', { roughness: 0.7 }), dark = std('#2a1c14', { roughness: 0.6 });
  const brass = std('#b08a42', { roughness: 0.35, metalness: 0.9 }), paper = std('#e8dfc6', { roughness: 0.9 });
  const white = std('#e4ded2', { roughness: 0.8 }), gilt = std('#d9b25a', { roughness: 0.42, metalness: 0.3, emissive: '#2a1c06' }), marble = std('#d8d2c6', { roughness: 0.45 });
  const room = new THREE.Group(); scene.add(room);
  const zB = -2.3, xR = 2.6, doorZ = [-1.55, -0.55];
  // floor: flagstones in the room; the ring outside is pale stone
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), stone); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.3); floor.receiveShadow = true; room.add(floor);
  for (let i = -2; i <= 3; i++) { room.add(box(5.2, 0.004, 0.012, dark, 0, 0.002, i * 0.9 + 0.2)); room.add(box(0.012, 0.004, 5.2, dark, i * 0.9 + 0.35, 0.002, 0.3)); }
  room.add(box(1.5, 0.012, 1.1, std('#5a2f38', { roughness: 1 }), 0, 0.006, 0.15));
  // back wall with the tall window, left wall with the shelves, right wall with the door to the ring
  const wW = 0.95, wH = 2.5, wX = -0.95, wY = 0.75;
  room.add(box(5.2, 0.75, 0.3, plaster, 0, 0.375, zB));
  room.add(box(5.2, 1.4, 0.3, plaster, 0, wY + wH + 0.7, zB));
  room.add(box(2.6 + wX - wW / 2, wH, 0.3, plaster, (-2.6 + wX - wW / 2) / 2, wY + wH / 2, zB));
  room.add(box(2.6 - wX - wW / 2, wH, 0.3, plaster, (2.6 + wX + wW / 2) / 2, wY + wH / 2, zB));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(wW, wH), new THREE.MeshBasicMaterial({ map: nightTexture(), toneMapped: false })); glass.position.set(wX, wY + wH / 2, zB - 0.05); room.add(glass);
  room.add(box(0.035, wH, 0.05, dark, wX, wY + wH / 2, zB + 0.1));
  for (const y of [0.33, 0.66]) room.add(box(wW, 0.035, 0.05, dark, wX, wY + wH * y, zB + 0.1));
  room.add(box(wW + 0.2, 0.06, 0.42, stone, wX, wY - 0.03, zB + 0.06));                                   // the sill
  room.add(box(0.3, 4.2, 5.2, plaster, -2.75, 2.1, 0.3));
  // the right wall, with the doorway out to the ring
  let wallF = null;
  { const d0 = doorZ[0], d1 = doorZ[1], zf = 2.9;
    room.add(box(0.3, 4.2, d0 - zB, plaster, xR + 0.15, 2.1, (zB + d0) / 2));
    wallF = box(0.3, 4.2, zf - d1, plaster, xR + 0.15, 2.1, (d1 + zf) / 2); room.add(wallF);
    room.add(box(0.3, 4.2 - 2.3, d1 - d0, plaster, xR + 0.15, 2.3 + (4.2 - 2.3) / 2, (d0 + d1) / 2));
    // his door, open onto the ring: gilt on the ring side, plain wood on his
    const leaf = box(0.06, 2.24, d1 - d0 - 0.04, wood, 0, 1.12, 0); leaf.position.set(xR + 0.02, 1.12, d0 + 0.02); leaf.geometry.translate(0, 0, (d1 - d0) / 2 - 0.02); leaf.rotation.y = 1.25; room.add(leaf); }
  // shelves of ledgers down the side wall: the Count is many books
  const shelves = new THREE.Group(); shelves.rotation.y = Math.PI / 2; shelves.position.set(-0.45, 0, 0.1); scene.add(shelves);
  const leathers = ['#4a2f22', '#3a2a24', '#5a3a26', '#2f2a2c', '#4b3a2a', '#3f2f3a'];
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  { const room = shelves;
  for (let row = 0; row < 4; row++) {
    const y = 0.55 + row * 0.52;
    room.add(box(2.3, 0.035, 0.3, wood, 1.15, y, zB + 0.3));
    let x = 0.06;
    while (x < 2.2) {
      const w = 0.035 + rnd() * 0.04, h = 0.3 + rnd() * 0.14, lean = rnd() < 0.08 ? 0.18 : 0;
      if (rnd() < 0.1) { x += 0.08 + rnd() * 0.1; continue; }
      if (row === 1 && x > 1.0 && x < 1.3) { x = 1.32; continue; }   // the gap where the tin sits
      const b = box(w, h, 0.2 + rnd() * 0.04, std(leathers[Math.floor(rnd() * leathers.length)], { roughness: 0.75 }), x + w / 2, y + 0.018 + h / 2, zB + 0.3); b.rotation.z = lean; room.add(b);
      if (rnd() < 0.5) room.add(box(w + 0.002, 0.012, 0.005, brass, x + w / 2, y + 0.018 + h * 0.78, zB + 0.41));
      x += w + 0.004;
    }
  }
  room.add(box(0.05, 2.2, 0.3, wood, 0.02, 1.3, zB + 0.3)); room.add(box(0.05, 2.2, 0.3, wood, 2.28, 1.3, zB + 0.3)); }
  // the tin, in the gap on the second shelf: Authority grey, a little sun stamped on the lid
  const tin = new THREE.Group(); tin.position.set(-2.4, 1.088, -1.05); scene.add(tin);
  tin.add(cyl(0.055, 0.055, 0.09, std('#7d8084', { roughness: 0.45, metalness: 0.7 }), 0, 0.045, 0, 20));
  tin.add(cyl(0.058, 0.058, 0.016, std('#8d9094', { roughness: 0.4, metalness: 0.75 }), 0, 0.094, 0, 20));
  { const sun = new THREE.Mesh(new THREE.CircleGeometry(0.02, 14), std('#b8a060', { roughness: 0.4, metalness: 0.8 })); sun.rotation.x = -Math.PI / 2; sun.position.y = 0.1025; tin.add(sun);
    for (let i = 0; i < 8; i++) { const r = box(0.004, 0.001, 0.012, std('#b8a060', { metalness: 0.8, roughness: 0.4 }), Math.sin(i * 0.785) * 0.03, 0.1025, Math.cos(i * 0.785) * 0.03); r.rotation.y = i * 0.785; tin.add(r); } }
  // the standing desk: a clerk's slope, the book open on it
  const desk = new THREE.Group(); desk.position.set(0, 0, 0.52); room.add(desk);
  for (const [x, z] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) desk.add(box(0.05, 1.08, 0.05, wood, x, 0.54, z));
  desk.add(box(0.86, 0.04, 0.05, wood, 0, 0.3, 0.2)); desk.add(box(0.05, 0.04, 0.4, wood, -0.4, 0.3, 0)); desk.add(box(0.05, 0.04, 0.4, wood, 0.4, 0.3, 0));
  const top = new THREE.Group(); top.position.set(0, 1.115, 0); top.rotation.x = -0.2; desk.add(top);
  top.add(box(0.98, 0.035, 0.58, wood, 0, 0, 0)); top.add(box(0.98, 0.03, 0.03, dark, 0, 0.03, -0.275));
  const book = new THREE.Group(); book.position.set(-0.04, 0.02, -0.02); top.add(book);
  book.add(box(0.62, 0.02, 0.4, std('#3a2318', { roughness: 0.6 }), 0, 0.01, 0));
  book.add(box(0.29, 0.03, 0.37, paper, -0.152, 0.034, 0)); book.add(box(0.29, 0.03, 0.37, paper, 0.152, 0.034, 0));
  for (const [x, seed] of [[-0.152, 3], [0.152, 9]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.36), new THREE.MeshStandardMaterial({ map: pageTexture(seed), roughness: 0.92 })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.0495, 0); p.receiveShadow = true; book.add(p); }
  book.add(box(0.012, 0.004, 0.44, std('#7a2a22'), 0.02, 0.052, 0.03));
  top.add(cyl(0.026, 0.03, 0.045, std('#1a1a1c', { roughness: 0.3 }), 0.4, 0.04, -0.16)); top.add(cyl(0.012, 0.012, 0.012, std('#0c0c10', { roughness: 0.15 }), 0.4, 0.063, -0.16));
  // the lamp: brass, a glass chimney, one flame
  room.add(cyl(0.05, 0.07, 1.0, wood, 0.74, 0.5, 0.62)); room.add(cyl(0.13, 0.13, 0.025, dark, 0.74, 1.0, 0.62)); room.add(cyl(0.12, 0.15, 0.03, wood, 0.74, 0.015, 0.62));
  const lamp = new THREE.Group(); lamp.position.set(0.74, 1.012, 0.62); room.add(lamp);
  lamp.add(cyl(0.05, 0.065, 0.03, brass, 0, 0.015, 0)); lamp.add(cyl(0.035, 0.045, 0.06, brass, 0, 0.06, 0)); lamp.add(cyl(0.012, 0.012, 0.03, brass, 0, 0.1, 0));
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.17, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#fff3dc', transparent: true, opacity: 0.16, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })); chimney.position.y = 0.19; lamp.add(chimney);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })); flame.scale.set(1, 1.9, 1); flame.position.y = 0.135; lamp.add(flame);
  const glow = new THREE.PointLight('#ffad5c', 2.2, 7, 1.7); glow.position.set(0.74, 1.3, 0.62); scene.add(glow);
  // a writing table against the back wall: his spare gloves laid out on it, palms up
  const wt = new THREE.Group(); wt.position.set(1.35, 0, -1.95); room.add(wt);
  wt.add(box(0.9, 0.04, 0.5, wood, 0, 0.76, 0)); for (const [x, z] of [[-0.41, -0.21], [0.41, -0.21], [-0.41, 0.21], [0.41, 0.21]]) wt.add(box(0.04, 0.74, 0.04, wood, x, 0.37, z));
  wt.add(box(0.82, 0.12, 0.04, wood, 0, 0.68, 0.22));
  const gloveMat = std('#2a211b', { roughness: 0.65 });
  for (const sx of [-1, 1]) { const g = new THREE.Group(); g.position.set(sx * 0.13, 0.785, 0.04); g.rotation.y = sx * 0.15; wt.add(g);
    g.add(box(0.085, 0.018, 0.1, gloveMat, 0, 0, 0)); for (let f = 0; f < 4; f++) g.add(box(0.017, 0.014, 0.075, gloveMat, (f - 1.5) * 0.021, 0, 0.085 + (f === 1 || f === 2 ? 0.008 : 0)));
    { const th = box(0.019, 0.014, 0.055, gloveMat, sx * -0.055, 0, 0.035); th.rotation.y = sx * 0.6; g.add(th); } g.add(box(0.09, 0.02, 0.07, gloveMat, 0, 0.002, -0.08)); }
  // the blade on the wall by the door, the last hand of it bent into the hook
  const rack = new THREE.Group(); rack.position.set(xR - 0.03, 0, 1.55); rack.rotation.y = -Math.PI / 2; room.add(rack);
  rack.add(box(0.6, 0.05, 0.06, wood, 0, 1.25, 0)); rack.add(box(0.6, 0.05, 0.06, wood, 0, 1.6, 0));
  { const st = std('#c8ccd2', { roughness: 0.25, metalness: 0.9 }), b = new THREE.Group(); b.position.set(0, 1.43, 0.07); b.rotation.z = Math.PI / 2; rack.add(b);
    b.add(box(0.026, 0.62, 0.006, st, 0, 0.16, 0)); const hk = box(0.026, 0.12, 0.006, st, 0.03, 0.5, 0); hk.rotation.z = -0.9; b.add(hk);
    b.add(box(0.13, 0.02, 0.02, brass, 0, -0.16, 0)); b.add(box(0.026, 0.2, 0.026, std('#3d2a1e'), 0, -0.27, 0)); }
  // Mosi's drawing, tucked in the window frame: a figure with a sun for a head
  const drawing = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.2), new THREE.MeshStandardMaterial({ map: drawingTexture(), roughness: 0.95 }));
  drawing.position.set(wX - wW / 2 + 0.11, wY + 1.05, zB + 0.13); drawing.rotation.z = 0.06; room.add(drawing);
  // a stool nobody sits on
  room.add(cyl(0.17, 0.17, 0.04, wood, -1.25, 0.62, 0.5)); for (let i = 0; i < 3; i++) { const a = i * 2.094; room.add(cyl(0.018, 0.022, 0.62, wood, -1.25 + Math.cos(a) * 0.13, 0.31, 0.5 + Math.sin(a) * 0.13)); }

  // the Array board's own copy of the Count, on a low table with its own lamp (canon, bible v0.74: Kestrel brings it,
  // the night before the Stair. That it lies on a table here is OURS)
  const copyAt = [-1.7, 1.85];
  { const ct = new THREE.Group(); ct.position.set(copyAt[0], 0, copyAt[1]); room.add(ct);
    ct.add(box(0.9, 0.04, 0.55, wood, 0, 0.74, 0)); for (const [x, z] of [[-0.4, -0.22], [0.4, -0.22], [-0.4, 0.22], [0.4, 0.22]]) ct.add(box(0.04, 0.72, 0.04, wood, x, 0.36, z));
    ct.add(box(0.5, 0.025, 0.36, std('#27323a', { roughness: 0.6 }), -0.08, 0.775, 0)); ct.add(box(0.23, 0.03, 0.33, paper, -0.2, 0.795, 0)); ct.add(box(0.23, 0.03, 0.33, paper, 0.04, 0.795, 0));
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), new THREE.MeshStandardMaterial({ map: pageTexture(21), roughness: 0.92 })); pg.rotation.x = -Math.PI / 2; pg.position.set(-0.2, 0.811, 0); ct.add(pg);
    const pg2 = pg.clone(); pg2.position.x = 0.04; ct.add(pg2);
    ct.add(box(0.012, 0.004, 0.3, std('#8e2a1e'), 0.09, 0.813, 0));                                        // one line in red
    ct.add(cyl(0.035, 0.05, 0.05, brass, 0.33, 0.785, -0.12)); const fl2 = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })); fl2.scale.y = 1.8; fl2.position.set(0.33, 0.85, -0.12); ct.add(fl2);
    const cl = new THREE.PointLight('#ffad5c', 0.9, 2.6, 1.8); cl.position.set(0.33, 1.0, -0.12); ct.add(cl); }

  // ---------------------------------------------------------------- the fourth ring, outside his door
  // Canon (bible v0.72; the old game's ring): eleven doors on the length he walks, his the last; a teal lamp between
  // each; tall windows; the bell and its plate; Sable's stall; the painted line. At this hour, the night before the
  // Stair, it is empty: Aldane's lamp is out, the stall is shuttered. The things on it open the nights he remembers.
  const ring = new THREE.Group(); scene.add(ring);
  const x0 = xR + 0.3, zF = 1.0, zc = (zB + zF) / 2, BAY = 2.7, D0 = 4.7, NDOOR = 10, x1 = D0 + NDOOR * BAY + 0.7;
  const doorX = (i) => D0 + i * BAY, lampX = (i) => doorX(i) + 0.82, winX = (i) => doorX(i) + 1.35;   // door, lamp, window, the next door's slate: nothing on top of anything
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - xR, zF - zB + 3.3), marble); fl.rotation.x = -Math.PI / 2; fl.position.set((xR + x1) / 2, 0, zc + 1.65); fl.receiveShadow = true; ring.add(fl);
    const joint = std('#bdb6aa'), inlay = std('#a9a294', { roughness: 0.5 });
    for (let x = x0 + 0.45; x < x1; x += 0.9) ring.add(box(0.01, 0.003, zF - zB, joint, x, 0.002, zc));
    for (const z of [zB + 0.42, zF - 0.3]) ring.add(box(x1 - x0, 0.003, 0.07, inlay, (x0 + x1) / 2, 0.003, z));
    ring.add(box(x1 - x0, 7.6, 0.2, white, (x0 + x1) / 2, 3.8, zB - 0.02));
    ring.add(box(x1 - x0, 0.14, 0.24, gilt, (x0 + x1) / 2, 3.2, zB + 0.1));               // the gilt string course
    ring.add(box(x1 - x0, 0.05, 0.1, gilt, (x0 + x1) / 2, 0.98, zB + 0.07));              // a dado rail
    ring.add(box(x1 - x0, 0.08, 0.1, std('#cfc8bb'), (x0 + x1) / 2, 0.04, zB + 0.07));     // the skirting
    ring.add(box(0.3, 7.6, 7 - zB, white, x1 + 0.15, 3.8, (zB + 7) / 2));   // out to the camera, so there is no black past the end
    for (let i = 0; i < 1; i++) { const x = doorX(i) - 1.1; ring.add(box(0.16, 3.1, 0.1, white, x, 1.6, zB + 0.12)); ring.add(box(0.2, 0.08, 0.14, gilt, x, 3.12, zB + 0.13)); ring.add(box(0.2, 0.1, 0.14, std('#cfc8bb'), x, 0.1, zB + 0.13)); } }
  // the ochre line: from the service stair to every lamp and every door, and nowhere else
  const ochre = std('#c48a2e', { roughness: 0.8 }), lineZ = -0.6, lw = 0.09;
  ring.add(box(x1 - 0.4 - (xR - 0.5), 0.004, lw, ochre, (x1 - 0.4 + xR - 0.5) / 2, 0.004, lineZ));
  const spur = (x, z1) => ring.add(box(lw, 0.004, Math.abs(z1 - lineZ), ochre, x, 0.004, (z1 + lineZ) / 2));
  // a slate or a plate with words on it
  const words = (lines, w, h, o = {}) => { const c = document.createElement('canvas'), k = 256 / w; c.width = 256; c.height = Math.round(h * k); const g = c.getContext('2d');
    g.fillStyle = o.bg || '#24262a'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = o.fg || '#e8e2d2'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((t, i) => { g.font = `${i ? 500 : 700} ${Math.round((i ? o.s2 || 0.16 : o.s1 || 0.26) * c.height)}px Georgia, serif`; g.fillText(t, c.width / 2, c.height * (i + 0.5 + (o.pad || 0)) / (lines.length + 2 * (o.pad || 0)), c.width - 16); });
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: o.rough ?? 0.8, metalness: o.metal ?? 0 })); };
  // gilt doors, a slate by each, a teal lamp between each, tall windows
  const tealLights = [], SLATES = { 0: ['ALDANE, M.', 'SECOND CLERK'], 2: ['DRAY, K.', 'ENGINEER · EAST MANIFOLD'] };
  const BELL_BAY = 3, STALL_BAY = 5, WATCH_BAY = 8, SVC_X = doorX(9) + 2.2;
  for (let i = 0; i < NDOOR; i++) {
    const x = doorX(i);
    ring.add(box(1.0, 2.5, 0.06, gilt, x, 1.25, zB + 0.1)); ring.add(box(0.86, 2.36, 0.08, std('#e8e0cc', { roughness: 0.5 }), x, 1.2, zB + 0.12));
    for (const dy of [0.7, 1.7]) ring.add(box(0.66, 0.6, 0.02, gilt, x, dy, zB + 0.17));
    { const h = cyl(0.025, 0.025, 0.05, gilt, x + 0.33, 1.05, zB + 0.2); h.rotation.x = Math.PI / 2; ring.add(h); }
    if (i !== STALL_BAY + 1) { const sl = SLATES[i] ? words(SLATES[i], 0.36, 0.13) : new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.13), std('#24262a')); sl.position.set(x - 0.72, 1.62, zB + 0.185); ring.add(sl); ring.add(box(0.4, 0.17, 0.02, gilt, x - 0.72, 1.62, zB + 0.17)); }
    if (i === 2) ring.add(box(0.02, 0.025, 0.004, std('#1a1612'), x + 0.33, 1.05, zB + 0.24));   // a thumbprint of grease on the handle
    spur(x, zB + 0.2);
    // the lamp
    if (i !== STALL_BAY) { const lx = lampX(i), l = new THREE.Group(); l.position.set(lx, 1.95, zB + 0.16); ring.add(l);
      l.add(box(0.06, 0.3, 0.06, gilt, 0, -0.1, 0)); const g = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.2, 12), new THREE.MeshBasicMaterial({ color: '#6fe0d4', toneMapped: false })); g.position.set(0, 0.12, 0.05); l.add(g);
      const halo = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshBasicMaterial({ color: '#4fd0c4', transparent: true, opacity: 0.13, depthWrite: false, toneMapped: false })); halo.position.set(0, 0.12, -0.03); l.add(halo);
      if (i % 3 === 1 || i === 9) { const pl = new THREE.PointLight('#4fd0c4', 2.0, 8, 1.6); pl.position.set(lx, 2.05, zB + 0.6); ring.add(pl); tealLights.push(pl); }
      spur(lx, zB + 0.2); }
    // the window, where the bay has one
    if (i !== BELL_BAY && i !== STALL_BAY && i !== WATCH_BAY && i !== 9) { const wx = winX(i);
      const g = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2.6), new THREE.MeshBasicMaterial({ map: nightTexture(), toneMapped: false })); g.position.set(wx, 1.9, zB + 0.09); ring.add(g);
      ring.add(box(0.74, 0.06, 0.12, gilt, wx, 0.57, zB + 0.12)); ring.add(box(0.74, 0.06, 0.12, gilt, wx, 3.17, zB + 0.12)); ring.add(box(0.03, 2.6, 0.04, gilt, wx, 1.9, zB + 0.11)); }
  }
  spur(xR + 0.2, -1.05);   // and to his door
  // his own slate, on the ring side: a dead boy's name, in gilt
  { const sl = words(['SORREL, E.', 'CLERK OF THE COUNT'], 0.4, 0.14, { bg: '#c9a04a', fg: '#2a1c10', metal: 0.6, rough: 0.4 }); sl.rotation.y = Math.PI / 2; sl.position.set(xR + 0.305, 1.62, doorZ[1] + 0.36); ring.add(sl); }
  // the bell on its bracket, and the plate under it
  const bell = new THREE.Group(); { const bx = winX(BELL_BAY); bell.position.set(bx, 2.62, zB + 0.5); ring.add(bell);
    ring.add(box(0.05, 0.05, 0.5, gilt, bx, 2.66, zB + 0.3)); ring.add(box(0.05, 0.3, 0.05, gilt, bx, 2.52, zB + 0.12));
    const body = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0], [0.05, -0.02], [0.075, -0.1], [0.085, -0.2], [0.115, -0.27], [0.125, -0.3]].map(([r, y]) => new THREE.Vector2(r, y)), 20), gilt.clone()); body.material.side = THREE.DoubleSide; body.castShadow = true; bell.add(body);
    bell.add(cyl(0.012, 0.012, 0.1, dark, 0, -0.26, 0)); bell.add(cyl(0.004, 0.004, 0.5, dark, 0, -0.5, 0));
    const pl = words(['ONE · A CLERK', 'TWO · A HOUSE', 'THREE · A MARSHAL', ''], 0.5, 0.56, { bg: '#c9a04a', fg: '#2a1c10', metal: 0.7, rough: 0.35, s1: 0.11, s2: 0.11, pad: 0.4 }); pl.position.set(bx, 1.5, zB + 0.13); ring.add(pl); ring.add(box(0.56, 0.62, 0.03, std('#8a6a2a', { metalness: 0.8, roughness: 0.4 }), bx, 1.5, zB + 0.1)); }
  // Sable's stall: a hatch in the wall, a counter, cold crates chalked F3. Shuttered at this hour
  const stallX = winX(STALL_BAY), stall = new THREE.Group(); stall.position.set(stallX, 0, zB); ring.add(stall);
  const shutter = new THREE.Group(), greens = new THREE.Group(); stall.add(shutter, greens);
  { const crate = std('#9a8a6a', { roughness: 0.9 }), leaf = [std('#3f6a3a', { roughness: 0.8 }), std('#5a8a3e', { roughness: 0.8 }), std('#7a3a4a', { roughness: 0.8 })];
    stall.add(box(1.5, 1.5, 0.06, std('#17130f'), 0, 1.65, 0.1));                                       // the dark of the hatch
    stall.add(box(1.62, 0.07, 0.14, wood, 0, 2.43, 0.14)); for (const sx of [-0.78, 0.78]) stall.add(box(0.07, 1.6, 0.14, wood, sx, 1.65, 0.14));
    stall.add(box(1.6, 0.9, 0.5, wood, 0, 0.45, 0.36)); stall.add(box(1.7, 0.05, 0.6, dark, 0, 0.92, 0.38));   // the counter
    for (const [cx, cz, ry] of [[-0.45, 0.4, 0.1], [0.2, 0.42, -0.06], [0.55, 0.36, 0.2]]) { const c = box(0.42, 0.2, 0.3, crate, cx, 1.05, cz); c.rotation.y = ry; stall.add(c);
      const f3 = words(['F3'], 0.16, 0.1, { bg: '#9a8a6a', fg: '#f2ecdc', s1: 0.7 }); f3.position.set(cx, 1.05, cz + 0.156); f3.rotation.y = ry; stall.add(f3);
      for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), leaf[(k + (cx > 0 ? 1 : 0)) % 3]); m.scale.set(1.2, 0.7 + rnd() * 0.5, 1); m.position.set(cx + (rnd() - 0.5) * 0.3, 1.17, cz + (rnd() - 0.5) * 0.18); greens.add(m); } }
    stall.add(box(0.8, 0.08, 0.3, crate, -0.3, 0.06, 0.9)); stall.add(box(0.5, 0.3, 0.36, crate, 0.6, 0.15, 0.85));
    const sl = words(['CHARD', 'KALE', 'SORREL'], 0.26, 0.32, { s1: 0.2, s2: 0.2, pad: 0.3 }); sl.position.set(0.62, 1.3, 0.62); sl.rotation.set(-0.25, -0.3, 0); greens.add(sl);
    for (let k = 0; k < 9; k++) shutter.add(box(1.5, 0.15, 0.03, std(k % 2 ? '#8a775a' : '#7d6b50', { roughness: 0.8 }), 0, 0.98 + 0.075 + k * 0.16, 0.19));
    const ch = words(['F3 · 4 · 9'], 0.5, 0.14, { bg: '#665741', fg: '#e8e2d2', s1: 0.5 }); ch.position.set(0.2, 1.7, 0.21); ch.rotation.z = -0.06; shutter.add(ch);
    const sl2 = new THREE.PointLight('#ffc070', 0, 3.2, 1.6); sl2.position.set(0, 1.9, 0.5); stall.add(sl2); stall.lamp = sl2;
    greens.visible = false; }
  // an air riser beside the engineer's door, worn bright at the height of a hand (canon, the fourth ring); the
  // memory it opens is the one his hand flat on a pipe always brings back
  const riserX = doorX(2) + 0.62;
  { const rm = std('#8a8478', { metalness: 0.6, roughness: 0.45 }); ring.add(cyl(0.07, 0.07, 3.2, rm, riserX, 1.6, zB + 0.2, 14));
    ring.add(cyl(0.074, 0.074, 0.16, std('#d8d0be', { metalness: 0.8, roughness: 0.2 }), riserX, 1.1, zB + 0.2, 14));
    for (const y of [0.3, 2.9]) ring.add(cyl(0.09, 0.09, 0.05, gilt, riserX, y, zB + 0.2, 14)); }
  // the Watcher in gilt on the ring wall: the Authority's eye, the same one that was over Ashgate (OURS: that one hangs here)
  const watchX = winX(WATCH_BAY);
  { const pl = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), new THREE.MeshStandardMaterial({ map: watcherTex('#e8e2d4', '#b08830'), roughness: 0.35, metalness: 0.5 })); pl.position.set(watchX, 1.85, zB + 0.13); ring.add(pl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.02, 8, 48), gilt); rim.position.copy(pl.position); ring.add(rim); }
  // the service stair at the far end: a dark opening, steps going down. Beside it, a door no clerk uses
  ring.add(box(0.1, 2.4, 1.0, std('#14100c'), x1 - 0.02, 1.2, -0.9));
  for (let i = 0; i < 4; i++) ring.add(box(0.35, 0.05, 0.9, std('#6a6258'), x1 - 0.25, -0.02 - i * 0.18, -0.9));
  ring.add(box(0.84, 2.1, 0.07, std('#6a5a48', { roughness: 0.85 }), SVC_X, 1.05, zB + 0.11)); ring.add(box(0.92, 0.06, 0.09, std('#4a3e32'), SVC_X, 2.13, zB + 0.11)); spur(SVC_X, zB + 0.2);

  // ---------------------------------------------------------------- behind the painted line: the service landing
  // Canon (bible v0.73): a door no clerk uses, a line painted across the floor, and on the far side the Spire's own
  // valves: twelve wheels on that landing, a gauge over each, the same foundry mark as Bank Seven. The stair goes
  // down the outside of the Spire from here. The layout is OURS.
  const land = new THREE.Group(); scene.add(land);
  const Lx0 = 40, Lx1 = 52.6, wheelX = (k) => 44.2 + k * 0.6, SEIZED = 3, wheels = [];
  { const lst = std('#3a3840', { roughness: 0.92 }), lfl = std('#34323a', { roughness: 0.95 }), iron = std('#4a4a50', { metalness: 0.7, roughness: 0.5 }), red = std('#7a2a22', { metalness: 0.5, roughness: 0.5 });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(Lx1 - Lx0, zF - zB + 3.3), lfl); fl.rotation.x = -Math.PI / 2; fl.position.set((Lx0 + Lx1) / 2, 0, zc + 1.65); fl.receiveShadow = true; land.add(fl);
    for (let x = Lx0 + 0.5; x < Lx1; x += 1.0) land.add(box(0.012, 0.003, zF - zB, std('#1e1c22'), x, 0.002, zc));
    land.add(box(Lx1 - Lx0, 7.6, 0.2, lst, (Lx0 + Lx1) / 2, 3.8, zB - 0.02)); land.add(box(0.3, 7.6, 7 - zB, lst, Lx0 - 0.15, 3.8, (zB + 7) / 2)); land.add(box(0.3, 7.6, 7 - zB, lst, Lx1 + 0.15, 3.8, (zB + 7) / 2));
    land.add(box(0.84, 2.1, 0.07, std('#6a5a48', { roughness: 0.85 }), Lx0 + 0.95, 1.05, zB + 0.11));          // the door back to the ring
    land.add(box(0.14, 0.004, zF - zB, std('#e8dcc0', { roughness: 0.7 }), Lx0 + 1.9, 0.004, zc)); land.add(box(0.05, 0.004, zF - zB, ochre, Lx0 + 2.0, 0.0045, zc));   // the line across
    land.add(box(Lx1 - 0.3 - (Lx0 + 2.0), 0.004, lw, ochre, (Lx1 - 0.3 + Lx0 + 2.0) / 2, 0.004, lineZ));
    land.add(cyl(0.06, 0.06, Lx1 - Lx0 - 4, iron, (wheelX(0) + wheelX(11)) / 2, 2.75, zB + 0.2, 10).rotateZ(Math.PI / 2));   // the main, overhead
    for (let k = 0; k < 12; k++) { const x = wheelX(k);
      land.add(cyl(0.04, 0.04, 2.75, iron, x, 1.375, zB + 0.2, 10)); land.add(box(0.2, 0.26, 0.2, iron, x, 1.15, zB + 0.22));
      const w = new THREE.Group(); w.position.set(x, 1.15, zB + 0.37); land.add(w); wheels.push(w);
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 8, 24), k === SEIZED ? red : iron); t.castShadow = true; w.add(t);
      for (let q = 0; q < 2; q++) { const sp = box(0.24, 0.016, 0.014, k === SEIZED ? red : iron, 0, 0, 0); sp.rotation.z = q * Math.PI / 2; w.add(sp); }
      const g = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), std('#d8d0be', { roughness: 0.5 })); g.position.set(x, 1.72, zB + 0.25); land.add(g);
      const nd = box(0.004, 0.05, 0.004, std('#1a1612'), x, 1.735, zB + 0.255); nd.rotation.z = k === SEIZED ? -0.9 : (rnd() - 0.5) * 0.5; land.add(nd); if (k === SEIZED) land.needle = nd; }
    for (const [x, on] of [[Lx0 + 3.0, 1], [48.4, 0], [Lx1 - 1.3, 1]]) { land.add(box(0.05, 0.22, 0.05, iron, x, 2.05, zB + 0.15));
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffc880', toneMapped: false })); g.position.set(x, 2.2, zB + 0.2); land.add(g);
      if (on) { const pl = new THREE.PointLight('#ffb060', 6.5, 9, 1.4); pl.position.set(x, 2.2, zB + 0.6); land.add(pl); } }
    land.add(box(0.1, 2.5, 1.2, std('#0c0e14'), Lx1 - 0.02, 1.25, -0.9)); for (let i = 0; i < 4; i++) land.add(box(0.4, 0.05, 1.1, std('#2a2830'), Lx1 - 0.3, -0.02 - i * 0.18, -0.9));
    const cold = new THREE.PointLight('#7a9ad8', 1.6, 6, 1.6); cold.position.set(Lx1 - 0.6, 1.4, -0.9); land.add(cold); }

  bake(scene, [wallF, land.needle, shutter, greens, bell, ...wheels]); bake(shutter); { const v = greens.visible; greens.visible = true; bake(greens); greens.visible = v; }
  // light: the lamp from the front, night through the window from behind
  const moon = new THREE.DirectionalLight('#8ea6dc', 1.5); moon.position.set(-1.6, 3.2, -3.4); moon.target.position.set(0, 1.1, 0.2);
  if (opts.shadows !== false) { moon.castShadow = true; const c = moon.shadow.camera; c.left = c.bottom = -3.2; c.right = c.top = 3.2; c.near = 0.5; c.far = 12; moon.shadow.mapSize.set(opts.shadow ?? 1024, opts.shadow ?? 1024); moon.shadow.bias = -0.0003; moon.shadow.normalBias = 0.02; }
  scene.add(moon, moon.target);
  const key = new THREE.SpotLight('#ffb068', 16, 6, 0.9, 0.7, 1.6); key.position.set(0.86, 1.36, 0.86); key.target.position.set(0, 1.5, 0.05); scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight('#2c3856', '#1c130d', 0.5));
  const ringFill = new THREE.PointLight('#fff0dc', 5.5, 13, 1.3); ringFill.position.set(9, 3.3, 1.8); scene.add(ringFill);
  // dust in the lamplight
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#ffd9a8', size: 0.012, transparent: true, opacity: 0.5, depthWrite: false }));
  { const P = []; for (let i = 0; i < 70; i++) P.push(0.5 + (rnd() - 0.5) * 1.6, 0.9 + rnd() * 1.2, 0.5 + (rnd() - 0.5) * 1.4); motes.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
  scene.add(motes);

  // ---------------------------------------------------------------- the clerk
  const c = buildCharacter(CLERK, { quality: (opts.quality ?? 1) * 0.56 });   // he is a hand high on the screen: full detail was 300,000 triangles for nothing. Dressed in layers: a little coarser, or the door takes too long to open
  c.root.position.set(0, 0, 0); scene.add(c.root);
  const blob = () => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.2, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.y = 0.016; return b; };
  c.root.add(blob());   // the ring has no shadow light: a soft dark under the feet
  const an = new Animator(c, { scene });
  an.rig.ground = () => 0;
  const n = (v) => { const l = Math.hypot(...v); return v.map(x => x / l); };
  // at the slope: one gloved hand flat on the page, the other at the edge of the desk
  const DESK = { ...an.guard,
    hips: [0, -0.02, 0.0], hipRot: [0, 0, 0], spine: [11, 4, 0], neck: [6, 0, 0], head: [8, -4, 0],
    R: { p: [-0.13, -0.17, 0.36], aim: n([0.3, -0.12, 0.95]), up: n([0, 0.95, 0.3]), pole: [-0.7, -0.6, -0.2] },
    L: { p: [0.25, -0.25, 0.3], aim: n([-0.25, -0.1, 0.96]), up: n([0, 0.95, 0.3]), pole: [0.7, -0.6, -0.2] },
    gripR: 0.15, gripL: 0.05,
    fR: { p: [-0.11, 0.086, 0.0], yaw: -10 }, fL: { p: [0.12, 0.086, 0.03], yaw: 10 } };
  // walking the ring: easy and upright, the arms loose at his sides and swinging with the step, the weight a little on one leg
  // when he stops (hands held behind the back read as stiff, and a robe hangs badly over them)
  const WALK = { ...an.guard,
    hips: [0.012, -0.015, 0], hipRot: [0, 3, 0], spine: [1, -2, 0], neck: [1, 0, 0], head: [1, 2, 0],
    R: { p: [-0.215, -0.55, 0.05], aim: n([0.08, -1, 0.16]), up: n([1, 0, 0.1]), pole: [-0.5, 0, -0.9] },
    L: { p: [0.215, -0.55, 0.03], aim: n([-0.08, -1, 0.16]), up: n([-1, 0, 0.1]), pole: [0.5, 0, -0.9] },
    gripR: 0.32, gripL: 0.36,
    fR: { p: [-0.095, 0.086, 0.03], yaw: -5 }, fL: { p: [0.105, 0.086, -0.02], yaw: 11 } };
  const lookAt = new THREE.Vector3();
  const ARM0 = { R: [...WALK.R.p], L: [...WALK.L.p] }; let swingPh = 0, swingA = 0;
  const swing = (spd, dt) => {
    swingPh += spd * dt * 4.4; swingA += (Math.min(1, spd / 1.3) - swingA) * Math.min(1, dt * 6);
    const s = Math.sin(swingPh) * swingA;
    for (const [k, sg] of [['R', 1], ['L', -1]]) { const a = WALK[k].p, o = ARM0[k], v = s * sg; a[0] = o[0]; a[1] = o[1] + Math.abs(v) * 0.035; a[2] = o[2] + v * 0.15; }
  };
  // His walk. The fighters' stance shuffles on stepping feet below a run, which at a walking pace on a long ring read
  // as something not human. This is a plain walk: heel down ahead, the foot still on the floor while the body passes
  // over it, toe off behind; the pelvis turns with the leading leg, the shoulders against it, the arms with the
  // opposite leg; the body rides highest over the standing foot.
  an.gait = {
    stride: (sp) => 0.46 + 0.13 * Math.min(2.2, sp),
    cycle(sp) { return 2 * this.stride(sp); },
    pose(def, ph, sp, guard) {
      const k = Math.min(1, sp / 1.2), st = this.stride(sp) * k, c = Math.cos(ph * Math.PI * 2);
      const foot = (p0, side) => {
        const u = ((p0 % 1) + 1) % 1; let z, lift = 0, pitch = 0, toe = 0;
        if (u < 0.5) { const q = u / 0.5; z = st / 2 - st * q; if (q < 0.14) pitch = -(1 - q / 0.14) * 9 * k; if (q > 0.72) toe = (q - 0.72) / 0.28 * 20 * k; }
        else { const q = (u - 0.5) / 0.5, e = q * q * (3 - 2 * q); z = -st / 2 + st * e; lift = Math.sin(Math.PI * q) * 0.045 * k; pitch = (q < 0.5 ? 10 : -9) * Math.sin(Math.PI * q) * k; }
        return { p: [side * 0.095, 0.086 + lift, z + 0.015], yaw: side * 5, pitch, toe };
      };
      const arm = (g, sg) => ({ ...g, p: [g.p[0], g.p[1] + Math.abs(c) * 0.018 * k, g.p[2] + sg * c * 0.13 * k] });
      return { ...guard,
        hips: [-Math.sin(ph * Math.PI * 2) * 0.012 * k, -0.012 - Math.cos(ph * Math.PI * 4) * 0.011 * k, 0], hipRot: [0, c * 4 * k, 0],
        spine: [2.5, -c * 6 * k, 0], neck: [0, c * 2 * k, 0], head: [0, c * 1.5 * k, 0],
        fR: foot(ph, -1), fL: foot(ph + 0.5, 1), R: arm(guard.R, -1), L: arm(guard.L, 1) };
    },
  };
  an.guard = DESK; an.pose = DESK;
  const pageAt = new THREE.Vector3(-0.1, 1.16, 0.5), away = new THREE.Vector3(-0.95, 1.9, -2.4);
  an.look = pageAt.clone();

  // where he can walk: the room, the doorway, the ring; and what is in the way
  const inRoom = (x, z) => x > -2.3 && x < xR - 0.25 && z > zB + 0.35 && z < 2.5;
  const inDoor = (x, z) => x >= xR - 0.3 && x <= x0 + 0.3 && z > doorZ[0] + 0.22 && z < doorZ[1] - 0.22;
  const inRing = (x, z) => x > x0 + 0.2 && x < x1 - 0.35 && z > zB + 0.35 && z < zF - 0.05;
  const inLand = (x, z) => x > Lx0 + 0.35 && x < Lx1 - 0.4 && z > zB + 0.5 && z < zF - 0.05;
  const BLOCK = [[-0.5, 0.3, 0.5, 0.75], [0.62, 0.5, 0.86, 0.75], [-1.42, 0.33, -1.08, 0.67], [0.85, -2.25, 1.85, -1.65], [-2.3, -2.3, -1.95, 0.25], [copyAt[0] - 0.45, copyAt[1] - 0.28, copyAt[0] + 0.45, copyAt[1] + 0.28], [stallX - 0.85, zB, stallX + 0.85, zB + 0.95], [xR + 0.3, zB, xR + 0.85, doorZ[0] + 0.05]];   // the last is his open door leaf and the pocket behind it
  const free = (x, z) => (inRoom(x, z) || inDoor(x, z) || inRing(x, z) || inLand(x, z)) && !people.some(q => { if (!q.on) return false; const r = q.c.root.position, d = Math.hypot(r.x - x, r.z - z); return d < 0.5 && d < Math.hypot(r.x - pos.x, r.z - pos.z); }) && !BLOCK.some(([a, b, c2, d]) => x > a - 0.22 && x < c2 + 0.22 && z > b - 0.22 && z < d + 0.22);
  // the things he can stop at: where he stands, which way he faces, what it is
  const SPOTS = [
    { id: 'desk', at: [0, 0.02], face: 0, label: 'The Count', verb: 'Open the ledger', look: pageAt },
    { id: 'tin', at: [-1.72, -1.05], face: -Math.PI / 2, label: 'The tin', verb: 'Remember', look: new THREE.Vector3(-2.4, 1.13, -1.05), memory: 'lastbell' },
    { id: 'drawing', at: [-1.2, -1.7], face: Math.PI, label: "Mosi's drawing", verb: 'Remember', look: drawing.position, memory: 'firstfire' },
    { id: 'lamp', at: [1.3, 0.62], face: -Math.PI / 2, label: 'The lamp', verb: 'Remember', look: new THREE.Vector3(0.74, 1.1, 0.62), memory: 'table' },
    { id: 'gloves', at: [1.35, -1.3], face: Math.PI, label: 'His gloves, palms up', verb: 'Remember', look: new THREE.Vector3(1.35, 0.79, -1.9), memory: 'nogloves' },
    { id: 'blade', at: [1.95, 1.55], face: Math.PI / 2, label: 'The blade with the hook', verb: 'Remember', look: new THREE.Vector3(xR, 1.43, 1.55), memory: 'seatknife' },
    { id: 'copy', at: [copyAt[0], copyAt[1] - 0.62], face: 0, label: "The Array board's copy of the Count", verb: 'Carry the days across', look: new THREE.Vector3(copyAt[0], 0.8, copyAt[1]), book: true },
    { id: 'window', at: [winX(1), -1.55], face: Math.PI, label: 'The window on the lower rings', verb: 'Remember', look: new THREE.Vector3(winX(1), 1.5, zB), memory: 'theline' },
    { id: 'watcher', at: [watchX, -1.55], face: Math.PI, label: 'The Watcher, in gilt', verb: 'Remember', look: new THREE.Vector3(watchX, 1.85, zB), memory: 'liftzero' },
    { id: 'riser', at: [riserX + 0.1, -1.45], face: Math.PI, label: 'The riser by the engineer\'s door', verb: 'Remember', look: new THREE.Vector3(riserX, 1.1, zB + 0.2), memory: 'serenline' },
    // the ring as it was: each of these gives the next night it has not yet given
    { id: 'mine', at: [xR + 0.95, -1.05], face: -Math.PI / 2, label: 'A door: Sorrel, E.', verb: 'Remember', look: new THREE.Vector3(xR + 0.3, 1.6, -0.7), ring: 'mine' },
    { id: 'aldane', at: [doorX(0), -1.45], face: Math.PI, label: 'A door: Aldane, M.', verb: 'Remember', look: new THREE.Vector3(doorX(0), 1.5, zB), ring: 'aldane' },
    { id: 'dray', at: [doorX(2) - 0.25, -1.45], face: Math.PI, label: 'A door: Dray, K.', verb: 'Remember', look: new THREE.Vector3(doorX(2), 1.5, zB), ring: 'dray' },
    { id: 'bellp', at: [winX(BELL_BAY), -1.4], face: Math.PI, label: 'The bell plate', verb: 'Remember', look: new THREE.Vector3(winX(BELL_BAY), 1.6, zB), ring: 'bellp' },
    { id: 'lampc', at: [lampX(4), -1.0], face: Math.PI, label: 'A lamp across the ring', verb: 'Remember', look: new THREE.Vector3(lampX(4), 2.0, zB), ring: 'lampc' },
    { id: 'stall', at: [stallX, zB + 1.3], face: Math.PI, label: "Sable's stall", verb: 'Remember', look: new THREE.Vector3(stallX, 1.4, zB + 0.3), ring: 'stall' },
    { id: 'sky', at: [winX(6), -1.5], face: Math.PI, label: 'A window', verb: 'Remember', look: new THREE.Vector3(winX(6), 2.2, zB), ring: 'sky' },
    { id: 'line', at: [doorX(7) + 0.6, lineZ + 0.55], face: Math.PI, label: 'The painted line', verb: 'Remember', look: new THREE.Vector3(doorX(7) + 0.6, 0, lineZ), ring: 'line' },
    { id: 'svcdoor', at: [SVC_X, -1.45], face: Math.PI, label: 'A door no clerk uses', verb: 'Remember', look: new THREE.Vector3(SVC_X, 1.4, zB), svc: 'enter' },
    { id: 'stair', at: [x1 - 0.75, -0.9], face: Math.PI / 2, label: 'The service stair', note: 'Nine hundred steps, with the line down the middle of every one.', look: new THREE.Vector3(x1, 0.8, -0.9) },
    // behind the painted line, while he remembers it
    { id: 'svcwheel', at: [wheelX(SEIZED) - 0.55, -1.4], face: Math.PI, label: 'A valve hand at a seized wheel', verb: 'Talk', look: new THREE.Vector3(wheelX(SEIZED), 1.2, zB), svc: 'wheel' },
    { id: 'svcplates', at: [Lx0 + 2.9, 0.1], face: -Math.PI / 2, label: 'A woman with plates', verb: 'Talk', look: new THREE.Vector3(Lx0 + 2.3, 1.4, 0.3), svc: 'plates' },
    { id: 'svctrim', at: [Lx1 - 1.9, -1.4], face: Math.PI / 2, label: 'A lamp trimmer', verb: 'Talk', look: new THREE.Vector3(Lx1 - 1.3, 2.0, zB), svc: 'trimmer' },
    { id: 'svcbank', at: [wheelX(8), -1.4], face: Math.PI, label: "The Spire's own valves", verb: 'Look', look: new THREE.Vector3(wheelX(8), 1.4, zB), svc: 'bank' },
    { id: 'svcstairs', at: [Lx1 - 0.85, -0.6], face: Math.PI / 2, label: 'The service stair', verb: 'Look down', look: new THREE.Vector3(Lx1, 0.4, -0.9), svc: 'stairs' },
    { id: 'svcback', at: [Lx0 + 0.95, -1.4], face: Math.PI, label: 'The door to the ring', verb: 'Go back', look: new THREE.Vector3(Lx0 + 0.95, 1.4, zB), svc: 'back' },
  ];
  for (const q of SPOTS) if (q.svc && q.svc !== 'enter') q.hide = () => !svcOn;
  // camera: follows him, from the open side of the set; leans in to the book when it is open
  const book0 = [[0.95, 1.6, 1.75], [-0.1, 1.3, 0.3]];
  const camPos = new THREE.Vector3(1.3, 2.7, 4.4), camAt = new THREE.Vector3(0, 1.0, 0);
  const pos = c.root.position, vel = new THREE.Vector3();
  let facing = 0, mode = 'desk', lean = 0, want = 0, t = 0, glance = 6, near = null, seen = new Set(opts.seen || []);
  const wantCam = (p, a) => {
    if (mode === 'book' || mode === 'desk') { p.set(...(lean > 0.5 ? book0[0] : [1.85, 1.6, 3.1])); a.set(...(lean > 0.5 ? book0[1] : [-0.15, 1.3, 0.15])); return; }
    const inR = pos.x > xR + 0.15;
    const fx = inR ? pos.x : Math.max(-1.0, Math.min(1.4, pos.x * 0.6));
    if (inR && talkAt) { const mx = (pos.x + talkAt.x) / 2; p.set(mx + 0.6, 1.75, Math.max(pos.z, talkAt.z) + 4.1); a.set(mx, 1.3, Math.min(pos.z, talkAt.z) - 0.2); return; }
    const cx = inR ? Math.max(pos.x < Lx0 - 2 ? x0 + 1.2 : Lx0 + 2.6, Math.min(pos.x < Lx0 - 2 ? x1 - 2.4 : Lx1 - 2.6, pos.x)) : 0;
    p.set(inR ? cx : fx + 0.6, inR ? 2.3 : 2.75, inR ? 6.6 : Math.max(2.9, pos.z + 3.8));
    a.set(inR ? cx * 0.25 + Math.max(cx - 0.8, Math.min(cx + 0.8, pos.x)) * 0.75 : camera.aspect < 1 ? fx * 0.4 + pos.x * 0.6 : fx * 0.8 + pos.x * 0.2, inR ? 1.5 : 1.22, inR ? -1.2 : Math.min(pos.z, 2.5) - 0.4);
  };
  const tmpP = new THREE.Vector3(), tmpA = new THREE.Vector3();
  // where a ring person's eyes are: on him, on the floor, or nowhere in particular, but never fixed like a painted
  // figure. The one who stares looks away a moment; the one at the floor looks up at him; the rest look over when he
  // comes close. Not while they are talking: then the eyes stay where the scene put them (OURS: staging)
  const ringEyes = (q, t) => {
    const at = q.c.root.position, d = Math.hypot(pos.x - at.x, pos.z - at.z);
    const base = q.eyes === 'kael' ? 'kael' : q.eyes === 'floor' ? 'floor' : d < 3.2 ? 'near' : null;
    const g = q.gl || (q.gl = { next: t + 2 + Math.random() * 4, until: 0, to: null });
    if (!q.talk && t > g.next) {
      g.next = t + 3.5 + Math.random() * 5; g.until = t + 0.7 + Math.random() * 1.1;
      const a = q.c.root.rotation.y + (Math.random() - 0.5) * 1.6;
      g.to = base === 'floor' ? 'up' : base === 'near' ? (Math.random() < 0.7 ? 'up' : null) : new THREE.Vector3(at.x + Math.sin(a) * 3, 1.0 + Math.random() * 0.8, at.z + Math.cos(a) * 3);
    }
    const alt = !q.talk && t < g.until ? g.to : undefined;
    if (alt === 'up') return tmpA.set(pos.x, 1.6, pos.z);
    if (alt) return tmpA.copy(alt);
    if (base === 'kael') return tmpA.set(pos.x, 1.6, pos.z);
    if (base === 'floor') return tmpA.set(pos.x, 0, pos.z);
    return null;
  };
  // ---------------------------------------------------------------- the people he remembers on the ring
  // Built the first time each is wanted, kept, and hidden between nights.
  const people = [], byWho = new Map(); let clerkFace = null, clerkTalk = false, talkAt = null, svcOn = false, bellT = 0, bellN = 0, bowed = false;
  const FACE = { wall: Math.PI, 'wall-': 0, ring: Math.PI / 2, 'ring-': -Math.PI / 2 };
  async function person(who) {
    let q = byWho.get(who); if (q) return q;
    const pc = await buildCharacterAsync(RING_CAST[who], { quality: (opts.quality ?? 1) * 0.56 }, 30);
    scene.add(pc.root); pc.root.visible = false; pc.root.add(blob());
    const pa = new Animator(pc, { scene }); pa.rig.ground = () => 0; if (pa.cape) pa.cape.wind?.set(0, 0, 0);
    pc.expr?.ready([pc.def.rest || 'mask']);
    const P = posesFor(pc);
    P.clerk = { ...P.clasp, spine: [1, 0, 0], head: [-1, 0, 0] }; P.bow = { ...P.clerk, neck: [16, 0, 0], head: [18, 0, 0] };
    P.palm = { ...P.stand, spine: [4, 0, 0], R: { p: [-0.16, -0.08, 0.42], aim: n([0, 0.2, 1]), up: n([0, 1, -0.2]), pole: [-0.7, -0.5, 0] }, gripR: 0.02 };
    P.work = { ...P.stand, spine: [10, 0, 0], head: [8, 0, 0], R: { p: [-0.14, -0.2, 0.44], aim: n([0, 0, 1]), up: [0, 1, 0], pole: [-0.7, -0.5, 0] }, L: { p: [0.14, -0.2, 0.44], aim: n([0, 0, 1]), up: [0, 1, 0], pole: [0.7, -0.5, 0] }, gripR: 0.8, gripL: 0.8 };
    q = { who, c: pc, an: pa, P, on: false }; people.push(q); byWho.set(who, q); return q;
  }
  const setPose = (q, pose) => { const free = pose === 'kneel', P = q.P[free ? 'bowed1' : pose] || q.P.stand; if (free) q.an.override = P; else { q.an.override = null; q.an.guard = P; q.an.pose = P; } q.an.force = true; if (!free) q.an.replant(); q.pose = pose; };
  const hub = {
    scene, camera, clerk: c, anim: an, spots: SPOTS,
    get near() { return near; }, get mode() { return mode; },
    // into the room at the desk, as before; walking starts on the first press
    enter(at) {
      mode = 'desk'; want = 0; lean = 0; vel.set(0, 0, 0); near = null; if (wallF) wallF.visible = true; land.visible = false;   // its lamps cost every pixel of the room, and it cannot be seen from here svcOn = false; hub.castClear(); hub.stall(false); if (bowed) hub.bow(false);
      const sp = at && SPOTS.find(q => q.id === at);
      if (sp) { pos.set(sp.at[0], 0, sp.at[1]); facing = sp.face; mode = 'walk'; an.guard = WALK; an.look = null; }
      else { pos.set(0, 0, 0); facing = 0; an.guard = DESK; an.look = pageAt.clone(); }
      c.root.rotation.y = facing; an.replant(); an.force = true;
      wantCam(camPos, camAt); camera.position.copy(camPos); camera.lookAt(camAt);
    },
    lean(v) { want = v ? 1 : 0; if (v) { near = null; mode = 'book'; pos.set(0, 0, 0); facing = 0; c.root.rotation.y = 0; an.guard = DESK; an.look = pageAt.clone(); an.replant(); } else if (mode === 'book') mode = 'desk'; },
    // step off from the desk and walk
    walk(m, dt) {
      if (mode === 'book') return;
      const len = Math.min(1, m.length());
      if (mode === 'desk') { if (len < 0.2) return; mode = 'walk'; an.guard = WALK; an.look = null; an.force = true; }
      const sp = pos.x > xR ? 1.75 : 1.35, k = Math.min(1, dt * 10);   // a little brisker on the ring: it is a long one
      const ml = m.length() || 1; vel.x += (m.x / ml * sp * len - vel.x) * k; vel.z += (m.y / ml * sp * len - vel.z) * k;   // the stick's tilt once, not squared
      if (len < 0.08) { vel.multiplyScalar(Math.exp(-dt * 12)); }
      const nx = pos.x + vel.x * dt, nz = pos.z + vel.z * dt;
      if (free(nx, nz)) { pos.x = nx; pos.z = nz; } else if (free(nx, pos.z)) { pos.x = nx; vel.z = 0; } else if (free(pos.x, nz)) { pos.z = nz; vel.x = 0; } else vel.set(0, 0, 0);
      const spd = Math.hypot(vel.x, vel.z);
      if (spd > 0.15 || len > 0.3) { const f = spd > 0.15 ? Math.atan2(vel.x, vel.z) : Math.atan2(m.x, m.y);   /* pushed against a wall he still turns to it */ let d = f - facing; d = Math.atan2(Math.sin(d), Math.cos(d)); facing += d * Math.min(1, dt * 9); c.root.rotation.y = facing; }
      an.walk = an.walk || new THREE.Vector3(); an.walk.set(vel.x, 0, vel.z); an.speed = spd;
      // the nearest thing he is close to, and roughly facing
      near = null; let best = 0.85;
      for (const q of SPOTS) { if (q.hide?.()) continue; const d = Math.hypot(q.at[0] - pos.x, q.at[1] - pos.z); if (d < best) { best = d; near = q; } }
      // he glances at what is near, he does not crane at it: the point he looks at is kept at arm's length and near eye height
      if (near) { const L = near.look, dx = L.x - pos.x, dz = L.z - pos.z, d = Math.hypot(dx, dz) || 1, k = Math.max(d, 2.2) / d; lookAt.set(pos.x + dx * k, Math.min(1.9, Math.max(1.3, 1.62 + (L.y - 1.62) * 0.35)), pos.z + dz * k); an.look = lookAt; } else an.look = null;
    },
    // face the thing and stand still
    stop() { vel.set(0, 0, 0); an.speed = 0; an.walk?.set(0, 0, 0); },
    mark(id) { seen.add(id); },
    reseen(ids) { seen.clear(); for (const id of ids || []) seen.add(id); },
    // a line is being said or thought: who (a ring person's id, 'kael' for him aloud, null for his thoughts), and its words.
    // The speaker's mouth moves; the face is read from the line, or is the one they rest in. speak() with nothing clears it
    speak(who, text) {
      for (const q of people) { q.talk = false; q.face = null; }
      clerkTalk = who === 'kael'; clerkFace = text && (who === 'kael' || !who) ? faceFor(text) : null;
      const q = who && byWho.get(who); if (q) { q.talk = true; q.face = faceFor(text); }
    },
    // ---- the nights he remembers: who stands where (see ring.js), and what the set does
    async cast(list, base) {
      for (const e of list) {
        const q = await person(e.who), r = q.c.root;
        const x = e.x ?? base[0] + (e.dx || 0), z = e.z ?? (e.on === 'line' ? lineZ : base[1] + (e.dz || 0));
        r.position.set(x, 0, z); r.rotation.y = e.face === 'kael' ? Math.atan2(pos.x - x, pos.z - z) : FACE[e.face] ?? e.face ?? 0;
        setPose(q, e.pose || 'stand'); q.eyes = e.eyes || (e.face === 'kael' ? 'kael' : null); q.home = e.pose || 'stand';
        r.visible = true; q.on = true; q.an.replant(); q.an.update(0.016);
      }
    },
    castClear() { for (const q of people) { q.on = false; q.c.root.visible = false; q.talk = false; q.face = null; } talkAt = null; clerkFace = null; clerkTalk = false; },
    castPose(re, pose) { for (const q of people) if (q.on && re.test(q.who)) setPose(q, pose ?? q.home); },
    who(id) { return byWho.get(id); },
    // frame him with somebody (or nobody: back to the walking camera)
    talk(who) { const q = who && byWho.get(who); talkAt = q && q.on ? q.c.root.position : who === true ? pos : null; },
    face(f) { facing = f; c.root.rotation.y = f; an.replant(); },
    faceTo(who) { const q = byWho.get(who); if (q) hub.face(Math.atan2(q.c.root.position.x - pos.x, q.c.root.position.z - pos.z)); },
    bow(v) { bowed = v; an.guard = v ? { ...WALK, neck: [16, 0, 0], head: [18, 0, 0] } : WALK; an.force = true; },
    palm(v) { an.guard = v ? { ...WALK, spine: [4, 0, 0], R: { p: [-0.16, -0.06, 0.4], aim: n([0, 0.2, 1]), up: n([0, 1, -0.2]), pole: [-0.7, -0.5, 0] }, gripR: 0.02 } : WALK; an.force = true; },
    bell(k) { bellN = k; bellT = 0.001; },
    stall(open) { shutter.visible = !open; greens.visible = !!open; stall.lamp.intensity = open ? 5.5 : 0; },
    wheel(a, needle) { wheels[SEIZED].rotation.z = a; if (needle != null) land.needle.rotation.z = needle; },
    // through the door no clerk uses, and back
    go(where) { if (where === 'land') pos.set(Lx0 + 3.3, 0, -0.9); else pos.set(SVC_X, 0, -1.3); svcOn = where === 'land'; land.visible = svcOn; vel.set(0, 0, 0); facing = where === 'land' ? Math.PI / 2 : 0; c.root.rotation.y = facing; an.replant(); an.force = true; near = null; wantCam(camPos, camAt); camera.position.copy(camPos); camera.lookAt(camAt); },
    get inLand() { return svcOn; },
    place(x, z) { pos.set(x, 0, z); an.replant(); },
    seen: () => [...seen],
    resize() { camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth / innerHeight < 1 ? 50 : 34; camera.updateProjectionMatrix(); },
    update(dt) {
      t += dt; lean += (want - lean) * Math.min(1, dt * 2.2);
      if (mode === 'book' || mode === 'desk') {
        const e = lean * lean * (3 - 2 * lean), a = [[1.5, 1.52, 2.55], [-0.12, 1.28, 0.2]], b = book0;
        camera.position.set(a[0][0] + (b[0][0] - a[0][0]) * e + Math.sin(t * 0.21) * 0.035, a[0][1] + (b[0][1] - a[0][1]) * e + Math.sin(t * 0.33) * 0.015, a[0][2] + (b[0][2] - a[0][2]) * e);
        camAt.set(a[1][0] + (b[1][0] - a[1][0]) * e, a[1][1] + (b[1][1] - a[1][1]) * e, a[1][2] + (b[1][2] - a[1][2]) * e); camera.lookAt(camAt);
        camPos.copy(camera.position);
        glance -= dt; if (glance < -2.6) glance = 7 + Math.random() * 9;
        an.look = (glance < 0 ? away : pageAt);
      } else {
        wantCam(tmpP, tmpA); const k = Math.min(1, dt * 3.2);
        if (wallF) wallF.visible = !(pos.x > xR - 0.45 && pos.x < x0 + 0.8);   // in his doorway the wall beside it would hide him from both cameras
        camPos.lerp(tmpP, k); camAt.lerp(tmpA, k);
        camera.position.copy(camPos); camera.position.y += Math.sin(t * 0.33) * 0.01; camera.lookAt(camAt);
      }
      an.update(dt);
      c.expr?.update(dt, clerkFace || (bowed ? 'grief' : 'mask'), clerkTalk);
      for (const q of people) if (q.on) { q.c.expr?.update(dt, q.face || q.c.def.rest || 'mask', !!q.talk); q.an.look = ringEyes(q, t); q.an.update(dt); }
      if (bellT > 0) { bellT += dt; const k = Math.max(0, 1 - bellT / (1.4 + bellN * 0.6)); bell.rotation.z = Math.sin(bellT * 9) * 0.35 * k; if (k <= 0) { bellT = 0; bell.rotation.z = 0; } }
      ringFill.position.x = Math.max(x0 + 2, Math.min(pos.x, pos.x > Lx0 - 2 ? Lx1 : x1 - 2));
      const f = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 27.3) * 0.03 + Math.sin(t * 5.1) * 0.04;
      glow.intensity = 2.2 * f; key.intensity = 16 * f; flame.scale.y = 1.9 * (0.94 + (f - 1) * 1.5);
      const p = motes.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { p[i] += Math.sin(t * 0.4 + i) * dt * 0.01; p[i + 1] += dt * 0.012; if (p[i + 1] > 2.1) p[i + 1] = 0.9; }
      motes.geometry.attributes.position.needsUpdate = true;
    },
  };
  return hub;
}
