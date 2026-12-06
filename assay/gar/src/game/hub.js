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
import { buildCharacter } from '../char/builder.js';
import { CLERK } from '../char/defs.js';
import { Animator } from '../anim/animator.js';
import { watcherTex } from '../world/before.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; return b; };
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
  const white = std('#e4ded2', { roughness: 0.8 }), gilt = std('#c9a04a', { roughness: 0.3, metalness: 0.85 }), marble = std('#d8d2c6', { roughness: 0.45 });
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
  { const d0 = doorZ[0], d1 = doorZ[1], zf = 2.9;
    room.add(box(0.3, 4.2, d0 - zB, plaster, xR + 0.15, 2.1, (zB + d0) / 2));
    room.add(box(0.3, 4.2, zf - d1, plaster, xR + 0.15, 2.1, (d1 + zf) / 2));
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

  // ---------------------------------------------------------------- the fourth ring, outside his door
  const ring = new THREE.Group(); scene.add(ring);
  const x0 = xR + 0.3, x1 = 15.6, zF = -0.2, zc = (zB + zF) / 2;
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, zF - zB + 0.3), marble); fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, 0, zc + 0.15); fl.receiveShadow = true; ring.add(fl);
    for (let x = x0 + 0.6; x < x1; x += 1.2) ring.add(box(0.01, 0.003, zF - zB, std('#bdb6aa'), x, 0.002, zc));
    ring.add(box(x1 - x0, 4.2, 0.2, white, (x0 + x1) / 2, 2.1, zB - 0.02));
    ring.add(box(x1 - x0, 0.14, 0.24, gilt, (x0 + x1) / 2, 3.2, zB + 0.1));               // the gilt string course
    ring.add(box(x1 - x0, 0.08, 0.22, std('#cfc8bb'), (x0 + x1) / 2, 0.04, zB + 0.1));     // the skirting
    ring.add(box(0.3, 4.2, zF - zB + 0.3, white, x1 + 0.15, 2.1, zc + 0.15)); }
  // the ochre line: from the service stair to every lamp and every door, and nowhere else
  const ochre = std('#c48a2e', { roughness: 0.8 }), lineZ = -0.85, lw = 0.09;
  ring.add(box(x1 - 0.4 - (xR - 0.5), 0.004, lw, ochre, (x1 - 0.4 + xR - 0.5) / 2, 0.004, lineZ));
  const spur = (x, z1) => ring.add(box(lw, 0.004, Math.abs(z1 - lineZ), ochre, x, 0.004, (z1 + lineZ) / 2));
  // tall windows, gilt doors, a teal lamp between each
  const tealLights = [];
  const DOORS = [[4.7, 'aldane'], [8.6, 'dray'], [12.5, null]];
  for (const [x, who] of DOORS) {
    ring.add(box(1.0, 2.5, 0.06, gilt, x, 1.25, zB + 0.1)); ring.add(box(0.86, 2.36, 0.08, std('#e8e0cc', { roughness: 0.5 }), x, 1.2, zB + 0.12));
    for (const dy of [0.7, 1.7]) ring.add(box(0.66, 0.6, 0.02, gilt, x, dy, zB + 0.17));
    { const h = cyl(0.025, 0.025, 0.05, gilt, x + 0.33, 1.05, zB + 0.2); h.rotation.x = Math.PI / 2; ring.add(h); }
    if (who === 'aldane') { const lit = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.02), new THREE.MeshBasicMaterial({ color: '#ffcf8a', toneMapped: false })); lit.position.set(x, 0.012, zB + 0.2); lit.rotation.x = -Math.PI / 2; ring.add(lit); const l = new THREE.PointLight('#ffc070', 0.6, 1.6, 2); l.position.set(x, 0.1, zB + 0.35); ring.add(l); }
    if (who === 'dray') ring.add(box(0.02, 0.025, 0.004, std('#1a1612'), x + 0.33, 1.05, zB + 0.24));   // a thumbprint of grease on the handle
    spur(x, zB + 0.2);
  }
  for (const x of [6.65, 10.55, 14.3]) {
    const l = new THREE.Group(); l.position.set(x, 1.85, zB + 0.16); ring.add(l);
    l.add(box(0.06, 0.3, 0.06, gilt, 0, -0.1, 0)); const g = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.2, 12), new THREE.MeshBasicMaterial({ color: '#6fe0d4', toneMapped: false })); g.position.set(0, 0.12, 0.05); l.add(g);
    const pl = new THREE.PointLight('#4fd0c4', 3.2, 5.5, 1.6); pl.position.set(x, 1.95, zB + 0.5); ring.add(pl); tealLights.push(pl);
    spur(x, zB + 0.2);
  }
  for (const x of [3.6, 7.6, 11.5]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 2.6), new THREE.MeshBasicMaterial({ map: nightTexture(), toneMapped: false })); g.position.set(x, 1.85, zB + 0.09); ring.add(g);
    ring.add(box(0.94, 0.06, 0.12, gilt, x, 0.52, zB + 0.12)); ring.add(box(0.94, 0.06, 0.12, gilt, x, 3.17, zB + 0.12));
  }
  spur(xR + 0.2, -1.05);   // and to his door
  // an air riser beside the engineer's door, worn bright at the height of a hand (canon, the fourth ring); the
  // memory it opens is the one his hand flat on a pipe always brings back
  { const rm = std('#8a8478', { metalness: 0.6, roughness: 0.45 }); ring.add(cyl(0.07, 0.07, 3.2, rm, 9.4, 1.6, zB + 0.2, 14));
    ring.add(cyl(0.074, 0.074, 0.16, std('#d8d0be', { metalness: 0.8, roughness: 0.2 }), 9.4, 1.1, zB + 0.2, 14));
    for (const y of [0.3, 2.9]) ring.add(cyl(0.09, 0.09, 0.05, gilt, 9.4, y, zB + 0.2, 14)); }
  // the Watcher in gilt on the ring wall: the Authority's eye, the same one that was over Ashgate (OURS: that one hangs here)
  { const pl = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), new THREE.MeshStandardMaterial({ map: watcherTex('#e8e2d4', '#b08830'), roughness: 0.35, metalness: 0.5 })); pl.position.set(13.45, 1.75, zB + 0.13); ring.add(pl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.02, 8, 48), gilt); rim.position.copy(pl.position); ring.add(rim); }
  // the service stair at the far end: a dark opening, steps going down
  ring.add(box(0.1, 2.4, 1.0, std('#14100c'), x1 - 0.02, 1.2, -1.3));
  for (let i = 0; i < 4; i++) ring.add(box(0.35, 0.05, 0.9, std('#6a6258'), x1 - 0.25 - i * 0.0, -0.02 - i * 0.18, -1.3));

  // light: the lamp from the front, night through the window from behind
  const moon = new THREE.DirectionalLight('#8ea6dc', 1.5); moon.position.set(-1.6, 3.2, -3.4); moon.target.position.set(0, 1.1, 0.2);
  if (opts.shadows !== false) { moon.castShadow = true; const c = moon.shadow.camera; c.left = c.bottom = -3.2; c.right = c.top = 3.2; c.near = 0.5; c.far = 12; moon.shadow.mapSize.set(opts.shadow ?? 1024, opts.shadow ?? 1024); moon.shadow.bias = -0.0003; moon.shadow.normalBias = 0.02; }
  scene.add(moon, moon.target);
  const key = new THREE.SpotLight('#ffb068', 16, 6, 0.9, 0.7, 1.6); key.position.set(0.86, 1.36, 0.86); key.target.position.set(0, 1.5, 0.05); scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight('#2c3856', '#1c130d', 0.5));
  const ringFill = new THREE.PointLight('#cfd8e8', 1.2, 9, 1.5); ringFill.position.set(9, 3.4, -0.4); scene.add(ringFill);
  // dust in the lamplight
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#ffd9a8', size: 0.012, transparent: true, opacity: 0.5, depthWrite: false }));
  { const P = []; for (let i = 0; i < 70; i++) P.push(0.5 + (rnd() - 0.5) * 1.6, 0.9 + rnd() * 1.2, 0.5 + (rnd() - 0.5) * 1.4); motes.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
  scene.add(motes);

  // ---------------------------------------------------------------- the clerk
  const c = buildCharacter(CLERK, { quality: opts.quality ?? 1 });
  c.root.position.set(0, 0, 0); scene.add(c.root);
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
  // walking the ring: upright, hands clasped at the small of the back, as a clerk walks
  const WALK = { ...an.guard,
    hips: [0, -0.02, 0], hipRot: [0, 0, 0], spine: [-2, 0, 0], neck: [2, 0, 0], head: [2, 0, 0],
    R: { p: [-0.07, -0.42, -0.2], aim: n([0.6, -0.1, -0.3]), up: n([0, 0.2, -1]), pole: [-0.8, 0.0, -0.2] },
    L: { p: [0.07, -0.42, -0.21], aim: n([-0.6, -0.1, -0.3]), up: n([0, 0.2, -1]), pole: [0.8, 0.0, -0.2] },
    gripR: 0.4, gripL: 0.4,
    fR: { p: [-0.1, 0.086, 0.0], yaw: -6 }, fL: { p: [0.1, 0.086, 0.0], yaw: 6 } };
  an.guard = DESK; an.pose = DESK;
  const pageAt = new THREE.Vector3(-0.1, 1.16, 0.5), away = new THREE.Vector3(-0.95, 1.9, -2.4);
  an.look = pageAt.clone();

  // where he can walk: the room, the doorway, the ring; and what is in the way
  const inRoom = (x, z) => x > -2.3 && x < xR - 0.25 && z > zB + 0.35 && z < 2.5;
  const inDoor = (x, z) => x >= xR - 0.3 && x <= x0 + 0.3 && z > doorZ[0] + 0.22 && z < doorZ[1] - 0.22;
  const inRing = (x, z) => x > x0 - 0.05 && x < x1 - 0.35 && z > zB + 0.35 && z < zF - 0.05;
  const BLOCK = [[-0.5, 0.3, 0.5, 0.75], [0.62, 0.5, 0.86, 0.75], [-1.42, 0.33, -1.08, 0.67], [0.85, -2.25, 1.85, -1.65], [-2.3, -2.3, -1.95, 0.25]];
  const free = (x, z) => (inRoom(x, z) || inDoor(x, z) || inRing(x, z)) && !BLOCK.some(([a, b, c2, d]) => x > a - 0.22 && x < c2 + 0.22 && z > b - 0.22 && z < d + 0.22);
  // the things he can stop at: where he stands, which way he faces, what it is
  const SPOTS = [
    { id: 'desk', at: [0, 0.02], face: 0, label: 'The Count', verb: 'Open the ledger', look: pageAt },
    { id: 'tin', at: [-1.72, -1.05], face: -Math.PI / 2, label: 'The tin', verb: 'Remember', look: new THREE.Vector3(-2.4, 1.13, -1.05), memory: 'lastbell' },
    { id: 'drawing', at: [-1.2, -1.7], face: Math.PI, label: "Mosi's drawing", verb: 'Remember', look: drawing.position, memory: 'firstfire' },
    { id: 'lamp', at: [1.3, 0.62], face: -Math.PI / 2, label: 'The lamp', verb: 'Remember', look: new THREE.Vector3(0.74, 1.1, 0.62), memory: 'table' },
    { id: 'gloves', at: [1.35, -1.3], face: Math.PI, label: 'His gloves, palms up', verb: 'Remember', look: new THREE.Vector3(1.35, 0.79, -1.9), memory: 'nogloves' },
    { id: 'blade', at: [1.95, 1.55], face: Math.PI / 2, label: 'The blade with the hook', verb: 'Remember', look: new THREE.Vector3(xR, 1.43, 1.55), memory: 'seatknife' },
    { id: 'window', at: [7.6, -1.55], face: Math.PI, label: 'The window on the lower rings', verb: 'Remember', look: new THREE.Vector3(7.6, 1.5, zB), memory: 'theline' },
    { id: 'watcher', at: [13.45, -1.55], face: Math.PI, label: 'The Watcher, in gilt', verb: 'Remember', look: new THREE.Vector3(13.45, 1.75, zB), memory: 'liftzero' },
    { id: 'riser', at: [9.4, -1.5], face: Math.PI, label: 'The riser by the engineer\'s door', verb: 'Remember', look: new THREE.Vector3(9.4, 1.1, zB + 0.2), memory: 'serenline' },
    { id: 'aldane', at: [4.7, -1.45], face: Math.PI, label: 'Maren Aldane, Second Clerk', note: 'Her lamp is lit. It always is.', look: new THREE.Vector3(4.7, 1.4, zB) },
    { id: 'stair', at: [14.9, -1.3], face: Math.PI / 2, label: 'The service stair', note: 'The porters walk the line from here. A porter who steps off it loses a day of air.', look: new THREE.Vector3(15.6, 0.8, -1.3) },
  ];
  // camera: follows him, from the open side of the set; leans in to the book when it is open
  const book0 = [[0.95, 1.6, 1.75], [-0.1, 1.3, 0.3]];
  const camPos = new THREE.Vector3(1.3, 2.7, 4.4), camAt = new THREE.Vector3(0, 1.0, 0);
  const pos = c.root.position, vel = new THREE.Vector3();
  let facing = 0, mode = 'desk', lean = 0, want = 0, t = 0, glance = 6, near = null, seen = new Set(opts.seen || []);
  const wantCam = (p, a) => {
    if (mode === 'book' || mode === 'desk') { p.set(...(lean > 0.5 ? book0[0] : [1.5, 1.52, 2.55])); a.set(...(lean > 0.5 ? book0[1] : [-0.12, 1.28, 0.2])); return; }
    const inR = pos.x > xR - 0.2;
    const fx = inR ? pos.x : Math.max(-1.0, Math.min(1.4, pos.x * 0.6));
    p.set(fx + (inR ? 0 : 0.6), inR ? 2.3 : 2.75, inR ? 2.9 : Math.max(2.6, pos.z + 3.4));
    a.set(inR ? pos.x : fx * 0.8 + pos.x * 0.2, 1.05, inR ? -1.1 : Math.min(pos.z, 0.6) - 0.4);
  };
  const tmpP = new THREE.Vector3(), tmpA = new THREE.Vector3();
  const hub = {
    scene, camera, clerk: c, anim: an, spots: SPOTS,
    get near() { return near; }, get mode() { return mode; },
    // into the room at the desk, as before; walking starts on the first press
    enter(at) {
      mode = 'desk'; want = 0; lean = 0; vel.set(0, 0, 0); near = null;
      const sp = at && SPOTS.find(q => q.id === at);
      if (sp) { pos.set(sp.at[0], 0, sp.at[1]); facing = sp.face + Math.PI; mode = 'walk'; an.guard = WALK; an.look = null; }
      else { pos.set(0, 0, 0); facing = 0; an.guard = DESK; an.look = pageAt.clone(); }
      c.root.rotation.y = facing; an.replant(); an.force = true;
      wantCam(camPos, camAt); camera.position.copy(camPos); camera.lookAt(camAt);
    },
    lean(v) { want = v ? 1 : 0; if (v) { mode = 'book'; pos.set(0, 0, 0); facing = 0; c.root.rotation.y = 0; an.guard = DESK; an.look = pageAt.clone(); an.replant(); } else if (mode === 'book') mode = 'desk'; },
    // step off from the desk and walk
    walk(m, dt) {
      if (mode === 'book') return;
      const len = Math.min(1, m.length());
      if (mode === 'desk') { if (len < 0.2) return; mode = 'walk'; an.guard = WALK; an.look = null; an.force = true; }
      const sp = 1.45, k = Math.min(1, dt * 10);
      vel.x += (m.x * sp * len - vel.x) * k; vel.z += (m.y * sp * len - vel.z) * k;
      if (len < 0.08) { vel.multiplyScalar(Math.exp(-dt * 12)); }
      const nx = pos.x + vel.x * dt, nz = pos.z + vel.z * dt;
      if (free(nx, nz)) { pos.x = nx; pos.z = nz; } else if (free(nx, pos.z)) { pos.x = nx; vel.z = 0; } else if (free(pos.x, nz)) { pos.z = nz; vel.x = 0; } else vel.set(0, 0, 0);
      const spd = Math.hypot(vel.x, vel.z);
      if (spd > 0.15) { const f = Math.atan2(vel.x, vel.z); let d = f - facing; d = Math.atan2(Math.sin(d), Math.cos(d)); facing += d * Math.min(1, dt * 9); c.root.rotation.y = facing; }
      an.walk = an.walk || new THREE.Vector3(); an.walk.set(vel.x, 0, vel.z); an.speed = spd;
      // the nearest thing he is close to, and roughly facing
      near = null; let best = 0.85;
      for (const q of SPOTS) { const d = Math.hypot(q.at[0] - pos.x, q.at[1] - pos.z); if (d < best) { best = d; near = q; } }
      an.look = near ? near.look : null;
    },
    // face the thing and stand still
    stop() { vel.set(0, 0, 0); an.speed = 0; an.walk?.set(0, 0, 0); },
    mark(id) { seen.add(id); },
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
        camPos.lerp(tmpP, k); camAt.lerp(tmpA, k);
        camera.position.copy(camPos); camera.position.y += Math.sin(t * 0.33) * 0.01; camera.lookAt(camAt);
      }
      an.update(dt);
      const f = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 27.3) * 0.03 + Math.sin(t * 5.1) * 0.04;
      glow.intensity = 2.2 * f; key.intensity = 16 * f; flame.scale.y = 1.9 * (0.94 + (f - 1) * 1.5);
      const p = motes.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { p[i] += Math.sin(t * 0.4 + i) * dt * 0.01; p[i + 1] += dt * 0.012; if (p[i + 1] > 2.1) p[i + 1] = 0.9; }
      motes.geometry.attributes.position.needsUpdate = true;
    },
  };
  return hub;
}
