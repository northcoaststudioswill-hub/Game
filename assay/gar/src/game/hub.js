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
import { lean as leanScene } from '../render/lean.js';
import { Audio } from './audio.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCharacter, buildCharacterAsync } from '../char/builder.js';
import { join } from '../char/crowd.js';
import { RING_CAST } from '../char/before.js';
import { posesFor, hipsUp } from './recall.js';
import { CLERK } from '../char/defs.js';
import { faceFor } from '../char/expression.js';
import { Animator } from '../anim/animator.js';
import { watcherTex } from '../world/before.js';
import { masonry } from '../world/surfaces.js';
import { nightMaterial, archTexture, floorMaterial, mirror, glowTexture, glow, paneTexture, shaftTexture, quad, plaster as limePlaster, carpetTexture, wood as waxed, grain } from '../world/spire.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); if (m.userData.grain) grain(b.geometry); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; return b; };
// The set is hundreds of small boxes. Drawn one by one they cost a draw call each, every frame, twice with shadows:
// once it is built, the still pieces that look alike are joined into one mesh per look.
const bake = (grp, keep = []) => {
  const by = new Map(), inv = new THREE.Matrix4(), rel = new THREE.Matrix4(); grp.updateWorldMatrix(true, true); inv.copy(grp.matrixWorld).invert();
  const held = (m) => { for (let q = m; q && q !== grp; q = q.parent) if (keep.includes(q) || q.visible === false) return true; return false; };
  grp.traverse(m => {
    if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.children.length || Array.isArray(m.material) || held(m)) return;
    const a = m.material; if (!a.isMeshStandardMaterial || a.map || a.transparent || a.side !== THREE.FrontSide || !m.geometry.index) return;
    const k = [a.color.getHex(), a.roughness, a.metalness, a.emissive.getHex(), m.castShadow, m.receiveShadow, a.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? '' : a.uuid].join('|');   // (stone, plaster and wood that is worked out in the shader is only joined to its own kind)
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
const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); if (m.userData.grain) grain(c.geometry); c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; return c; };

// The window: night over the lower rings. Painted, not lit.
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

// One bay of the ring's wall, door to door, from the floor to the gilt course: marble laid in slabs above the rail, panels
// below it, the dark that gathers under a ledge and along a floor, and a little lamp-smoke. (Canon: a white corridor. The
// slabs and the panels are OURS.)
const pic = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function bayTexture(px, bay, tall) {
  const t = pic(px, px, (g, W, H) => {
    let s = 77; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, X = (m) => m / bay * W, Y = (m) => H - m / tall * H;
    g.fillStyle = '#f2ece0'; g.fillRect(0, 0, W, H);
    const slab = (a, b, y0, y1) => { const x = X(a), y = Y(y1), w = X(b) - x, h = Y(y0) - y; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.fillStyle = `rgba(${rnd() < 0.5 ? '150,150,166' : '196,178,146'},${0.05 + rnd() * 0.12})`; g.fillRect(x, y, w, h);
      for (let k = 0; k < 5; k++) { let vx = x + rnd() * w, vy = y - 4; const lean = (rnd() - 0.4) * 1.7; g.strokeStyle = `rgba(112,112,128,${0.07 + rnd() * 0.2})`; g.lineWidth = Math.max(0.6, W / 1024 * (0.7 + rnd() * 2.6)); g.beginPath(); g.moveTo(vx, vy); while (vy < y + h + 8) { vy += h * 0.09; vx += h * 0.09 * (lean + (rnd() - 0.5) * 1.6); g.lineTo(vx, vy); } g.stroke(); }
      g.restore(); const e = Math.max(1, W / 512); g.fillStyle = 'rgba(70,64,60,.42)'; g.fillRect(x, y + h - e, w, e); g.fillRect(x + w - e, y, e, h); g.fillStyle = 'rgba(255,252,244,.6)'; g.fillRect(x, y, w, e); g.fillRect(x, y, e, h); };
    // three courses, the joints broken; a slab that runs off one side comes in at the other
    for (let r = 0; r < 3; r++) { const y0 = 0.98 + r * 0.74, y1 = Math.min(tall, y0 + 0.74), o = r % 2 ? 0.675 : 0; for (let k = -1; k < 3; k++) { const keep = s; slab(o + k * 1.35, o + (k + 1) * 1.35, y0, y1); if (k === -1 && o) { /* the same stone at both ends */ s = keep; } } }
    const panel = (a, b, y0, y1) => { const x = X(a), y = Y(y1), w = X(b) - x, h = Y(y0) - y, e = W / 170; g.fillStyle = 'rgba(92,84,76,.5)'; g.fillRect(x, y, w, h); g.fillStyle = '#fbf6ea'; g.fillRect(x + e * 0.5, y + e * 0.5, w - e * 0.5, h - e * 0.5); g.fillStyle = 'rgba(120,110,98,.75)'; g.fillRect(x + e * 1.4, y + e * 1.4, w - e * 2.4, h - e * 2.4); const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#d8d0c2'); q.addColorStop(0.3, '#ebe4d7'); q.addColorStop(1, '#efe8db'); g.fillStyle = q; g.fillRect(x + e * 2.4, y + e * 2.4, w - e * 3.9, h - e * 3.9); };
    panel(0.6, 0.92, 0.19, 0.88); panel(1.01, 1.69, 0.19, 0.46); panel(1.78, 2.1, 0.19, 0.88);
    const fade = (x, y, w, h, x2, y2, a, c = '52,44,44') => { const q = g.createLinearGradient(x, y, x2, y2); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x, y, w, h); };
    fade(0, 0, W, H * 0.12, 0, H * 0.12, 0.34); fade(0, Y(0.95), W, X(0.14), 0, Y(0.95) + X(0.14), 0.26); fade(0, H, W, -H * 0.1, 0, H * 0.9, 0.36, '64,52,42');   // under the course, under the rail, up from the floor
    fade(X(0.5), Y(2.5), X(0.12), Y(0) - Y(2.5), X(0.62), Y(2.5), 0.28); fade(X(bay - 0.5), Y(2.5), -X(0.12), Y(0) - Y(2.5), X(bay - 0.62), Y(2.5), 0.28);        // either side of the door
    { const q = g.createRadialGradient(X(0.82), Y(2.62), 0, X(0.82), Y(2.62), X(0.3)); q.addColorStop(0, 'rgba(40,36,38,.36)'); q.addColorStop(1, 'rgba(40,36,38,0)'); g.fillStyle = q; g.save(); g.translate(0, 0); g.fillRect(X(0.5), Y(3.1), X(0.64), Y(2.2) - Y(3.1)); g.restore(); }   // smoke over the lamp
  }); t.wrapS = THREE.RepeatWrapping; return t;
}
// a door's panel: beaten gilt, a raised border, and the Authority's sun
const doorTexture = () => pic(256, 232, (g, W, H) => {
  const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#f0cc78'); q.addColorStop(0.5, '#dcb258'); q.addColorStop(1, '#c0964a'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  let s = 5; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 420; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,226,150,.12)' : 'rgba(84,54,14,.12)'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 3 + rnd() * 6, 3 + rnd() * 5, 0, 0, 7); g.fill(); }
  const line = (fn, w) => { for (const [d, c] of [[1.6, 'rgba(74,46,10,.85)'], [-1.2, 'rgba(255,236,176,.9)'], [0, '#cda24c']]) { g.save(); g.translate(d, d); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); fn(); g.stroke(); g.restore(); } };
  line(() => g.rect(12, 12, W - 24, H - 24), 4); line(() => g.rect(22, 22, W - 44, H - 44), 1.6);
  const cx = W / 2, cy = H / 2; line(() => g.arc(cx, cy, 25, 0, 7), 4.5); line(() => { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 58 : 76; g.moveTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } }, 3.6);
  for (const [x, y] of [[32, 32], [W - 32, 32], [32, H - 32], [W - 32, H - 32]]) line(() => { g.moveTo(x + 4, y); g.arc(x, y, 4, 0, 7); }, 2.4);
  const v = g.createRadialGradient(cx, cy, H * 0.35, cx, cy, W * 0.72); v.addColorStop(0, 'rgba(60,36,8,0)'); v.addColorStop(1, 'rgba(60,36,8,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
});
// the vault over it: a rib at every door, coffers between
const vaultTexture = () => { const t = pic(256, 512, (g, W, H) => { g.fillStyle = '#d6cfc3'; g.fillRect(0, 0, W, H); const n = 6, h = H / n;
  for (let r = 0; r < n; r++) for (let k = 0; k < 2; k++) { const x = 26 + k * 106, y = r * h + 10, w = 98, d = h - 20; g.fillStyle = 'rgba(62,56,60,.6)'; g.fillRect(x, y, w, d); g.fillStyle = '#a9a39c'; g.fillRect(x + 6, y + 6, w - 8, d - 8); g.fillStyle = '#c4bdb2'; g.fillRect(x + 12, y + 12, w - 22, d - 22); g.fillStyle = '#c99e48'; g.beginPath(); g.arc(x + w / 2, y + d / 2, 6, 0, 7); g.fill(); }
  g.fillStyle = '#8f6d2c'; g.fillRect(0, 0, 16, H); g.fillStyle = '#d9b25a'; g.fillRect(3, 0, 9, H); }); t.wrapS = THREE.RepeatWrapping; return t; };

export function buildHub(renderer, opts = {}) {
  const scene = leanScene(new THREE.Scene());
  scene.background = new THREE.Color('#0b0908');
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.035;
  const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 60);

  const stone = std('#4b443d', { roughness: 0.9 }), plaster = limePlaster({ color: '#a49b8c' }), wood = waxed({ color: '#614735', rough: 0.55 }), dark = waxed({ color: '#3c2b21', rough: 0.5 });
  const brass = std('#b08a42', { roughness: 0.35, metalness: 0.9 }), paper = std('#e8dfc6', { roughness: 0.9 });
  const white = std('#e4ded2', { roughness: 0.8 }), gilt = std('#d9b25a', { roughness: 0.42, metalness: 0.3, emissive: '#2a1c06' }), marble = std('#d8d2c6', { roughness: 0.45 });
  const room = new THREE.Group(); scene.add(room);
  const zB = -2.3, xR = 2.6, doorZ = [-1.55, -0.55];
  // floor: flagstones in the room; the ring outside is pale stone
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), masonry({ color: '#6b6058', course: 0.62, block: 0.86, moss: 0, rough: 0.78 })); floor.geometry.rotateX(-Math.PI / 2); floor.position.set(0, 0, 0.3); floor.receiveShadow = true; room.add(floor);
  room.add(box(1.9, 0.012, 1.4, std('#2c2740', { roughness: 1 }), 0, 0.006, 0.2));
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.4), new THREE.MeshStandardMaterial({ map: carpetTexture(), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.0135, 0.2); rug.receiveShadow = true; room.add(rug); }
  // back wall with the tall window, left wall with the shelves, right wall with the door to the ring
  const wW = 0.95, wH = 2.5, wX = -0.95, wY = 0.75;
  room.add(box(5.2, 0.75, 0.3, plaster, 0, 0.375, zB));
  room.add(box(5.2, 1.4, 0.3, plaster, 0, wY + wH + 0.7, zB));
  room.add(box(2.6 + wX - wW / 2, wH, 0.3, plaster, (-2.6 + wX - wW / 2) / 2, wY + wH / 2, zB));
  room.add(box(2.6 - wX - wW / 2, wH, 0.3, plaster, (2.6 + wX + wW / 2) / 2, wY + wH / 2, zB));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(wW, wH), nightMaterial()); glass.position.set(wX, wY + wH / 2, zB - 0.05); room.add(glass);
  room.add(box(0.035, wH, 0.05, dark, wX, wY + wH / 2, zB + 0.1));
  for (const y of [0.33, 0.66]) room.add(box(wW, 0.035, 0.05, dark, wX, wY + wH * y, zB + 0.1));
  room.add(box(wW + 0.2, 0.06, 0.42, stone, wX, wY - 0.03, zB + 0.06));                                   // the sill
  room.add(box(0.3, 4.2, 5.2, plaster, -2.75, 2.1, 0.3));
  // panelling to the height of the sill, a casing to the window, beams (OURS: canon does not describe his room)
  { const zf = zB + 0.15, run = (a, b) => { const m = (a + b) / 2, w = b - a; room.add(box(w, 0.7, 0.025, wood, m, 0.35, zf + 0.012)); room.add(box(w, 0.055, 0.065, wood, m, 0.665, zf + 0.032)); room.add(box(w, 0.13, 0.045, wood, m, 0.065, zf + 0.022)); const n = Math.max(1, Math.round(w / 0.52)); for (let i = 0; i <= n; i++) room.add(box(0.075, 0.5, 0.045, wood, Math.min(b - 0.04, Math.max(a + 0.04, a + w * i / n)), 0.385, zf + 0.022)); };
    run(-2.6, 2.6);
    for (let i = 0; i <= 5; i++) room.add(box(0.045, 0.5, 0.075, wood, -2.578, 0.385, 0.2 + i * 0.52)); room.add(box(0.025, 0.7, 2.7, wood, -2.588, 0.35, 1.5)); room.add(box(0.065, 0.055, 2.7, wood, -2.568, 0.665, 1.5)); room.add(box(0.045, 0.13, 2.7, wood, -2.578, 0.065, 1.5));
    for (const sx of [-1, 1]) room.add(box(0.1, wH + 0.1, 0.05, wood, wX + sx * (wW / 2 + 0.05), wY + wH / 2 + 0.05, zf + 0.025)); room.add(box(wW + 0.36, 0.13, 0.07, wood, wX, wY + wH + 0.1, zf + 0.035)); room.add(box(wW + 0.44, 0.04, 0.11, wood, wX, wY + wH + 0.185, zf + 0.05));
    for (const [sz, h] of [[doorZ[0] - 0.05, 2.36], [doorZ[1] + 0.05, 2.36]]) room.add(box(0.05, h, 0.1, wood, xR - 0.025, h / 2, sz)); room.add(box(0.06, 0.12, doorZ[1] - doorZ[0] + 0.3, wood, xR - 0.03, 2.4, (doorZ[0] + doorZ[1]) / 2));
    for (const x of [-2.1, -1.05, 0, 1.05, 2.1]) room.add(box(0.17, 0.22, 5.1, dark, x, 3.6, 0.35)); room.add(box(5.2, 0.24, 0.16, dark, 0, 3.55, zf + 0.08)); room.add(box(5.2, 0.08, 5.2, plaster, 0, 3.76, 0.3)); }
  // the right wall, with the doorway out to the ring
  let wallF = null;
  { const d0 = doorZ[0], d1 = doorZ[1], zf = 2.9;
    room.add(box(0.3, 4.2, d0 - zB, plaster, xR + 0.15, 2.1, (zB + d0) / 2));
    wallF = box(0.3, 4.2, zf - d1, plaster, xR + 0.15, 2.1, (d1 + zf) / 2); room.add(wallF);
    room.add(box(0.3, 4.2 - 2.3, d1 - d0, plaster, xR + 0.15, 2.3 + (4.2 - 2.3) / 2, (d0 + d1) / 2));
    // his door, open onto the ring: gilt on the ring side, plain wood on his
    const leaf = box(0.06, 2.24, d1 - d0 - 0.04, wood, 0, 1.12, 0); leaf.position.set(xR + 0.02, 1.12, d0 + 0.02); leaf.geometry.translate(0, 0, (d1 - d0) / 2 - 0.02); leaf.rotation.y = 1.25; room.add(leaf); const L = d1 - d0 - 0.04; for (const sx of [-1, 1]) { for (const [y, h] of [[-0.62, 0.72], [0.36, 0.98]]) { const f = box(0.018, h, L - 0.26, dark, sx * 0.034, y, L / 2 - 0.02), g2 = box(0.022, h - 0.12, L - 0.38, wood, sx * 0.038, y, L / 2 - 0.02); leaf.add(f, g2); } const kn = cyl(0.028, 0.028, 0.06, brass, sx * 0.05, -0.1, L - 0.1); kn.rotation.z = Math.PI / 2; leaf.add(kn); } }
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
      if (rnd() < 0.5) { const zs = zB + 0.3 + b.geometry.parameters.depth / 2 + 0.001, k = rnd(); for (const v of k < 0.4 ? [0.78, 0.84] : k < 0.7 ? [0.2, 0.78] : [0.78]) { const q = box(w + 0.001, 0.007, 0.004, brass, x + w / 2 - Math.sin(lean) * h * (v - 0.5), y + 0.018 + h * v, zs); q.rotation.z = lean; room.add(q); } if (k > 0.55 && !lean) room.add(box(w * 0.72, h * 0.16, 0.004, std('#a08f70'), x + w / 2, y + 0.018 + h * 0.56, zs)); }
      x += w + 0.004;
    }
  }
  room.add(box(0.05, 2.5, 0.32, wood, 0.02, 1.25, zB + 0.3)); room.add(box(0.05, 2.5, 0.32, wood, 2.28, 1.25, zB + 0.3));
  // it stands on a cupboard, with a moulding over it and a back to it
  room.add(box(2.3, 2.5, 0.02, dark, 1.15, 1.25, zB + 0.16)); room.add(box(2.3, 0.46, 0.3, wood, 1.15, 0.29, zB + 0.3)); room.add(box(2.36, 0.08, 0.36, wood, 1.15, 0.04, zB + 0.3)); for (let i = 0; i < 4; i++) { room.add(box(0.5, 0.34, 0.02, dark, 0.32 + i * 0.555, 0.3, zB + 0.456)); room.add(box(0.44, 0.28, 0.025, wood, 0.32 + i * 0.555, 0.3, zB + 0.46)); room.add(box(0.03, 0.03, 0.03, brass, 0.32 + i * 0.555 + (i % 2 ? -0.17 : 0.17), 0.36, zB + 0.485)); }
  room.add(box(2.4, 0.06, 0.4, wood, 1.15, 2.5, zB + 0.32)); room.add(box(2.46, 0.05, 0.44, wood, 1.15, 2.555, zB + 0.33)); }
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
  const lampLight = new THREE.PointLight('#ffad5c', 2.6, 8, 1.6); lampLight.position.set(0.74, 1.3, 0.62); scene.add(lampLight);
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
  const bayMat = std('#ffffff', { map: bayTexture((opts.quality ?? 1) < 0.7 ? 512 : 1024, 2.7, 3.2), roughness: 0.62 }), leafMat = std('#ffffff', { map: doorTexture(), roughness: 0.42, metalness: 0.12, emissive: '#2a1c06' });
  const x0 = xR + 0.3, zF = 1.0, zc = (zB + zF) / 2, BAY = 2.7, D0 = 4.7, NDOOR = 10, x1 = D0 + NDOOR * BAY + 0.7;
  const small = (opts.quality ?? 1) < 0.7, REF = { x0, x1, wall: zB + 0.1, tall: 3.4, small }, ringFloor = floorMaterial(small ? 512 : 1024, REF), glowMap = glowTexture(), archMat = std('#ffffff', { map: archTexture(small ? 384 : 768), roughness: 0.8 });
  const doorX = (i) => D0 + i * BAY, lampX = (i) => doorX(i) + 0.82, winX = (i) => doorX(i) + 1.35;   // door, lamp, window, the next door's slate: nothing on top of anything
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - xR, zF - zB + 3.3), ringFloor); fl.rotation.x = -Math.PI / 2; fl.position.set((xR + x1) / 2, 0, zc + 1.65); fl.receiveShadow = true; ring.add(fl);
    { const p = fl.geometry.attributes.position, u = fl.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + fl.position.x) / 2.7, (p.getY(i) - fl.position.z) / 2.7); }
    const inlay = std('#a9a294', { roughness: 0.5 });
    for (const z of [zB + 0.42, zF - 0.3]) ring.add(box(x1 - x0, 0.003, 0.07, inlay, (x0 + x1) / 2, 0.003, z));
    ring.add(box(x1 - x0, 7.6, 0.2, white, (x0 + x1) / 2, 3.8, zB - 0.02));
    { const g = new THREE.PlaneGeometry(x1 - x0, 3.2), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setX(i, (p.getX(i) + (x0 + x1) / 2 - D0) / BAY); const m = new THREE.Mesh(g, bayMat); m.position.set((x0 + x1) / 2, 1.6, zB + 0.083); m.receiveShadow = true; ring.add(m); }
    ring.add(box(x1 - x0, 0.14, 0.24, gilt, (x0 + x1) / 2, 3.2, zB + 0.1));               // the gilt string course
    ring.add(box(x1 - x0, 0.05, 0.17, gilt, (x0 + x1) / 2, 3.095, zB + 0.1)); ring.add(box(x1 - x0, 0.06, 0.32, std('#cfc8bb'), (x0 + x1) / 2, 3.3, zB + 0.1));   // its moulding, and the ledge over it
    ring.add(box(x1 - x0, 0.05, 0.1, gilt, (x0 + x1) / 2, 0.98, zB + 0.07));              // a dado rail
    ring.add(box(x1 - x0, 0.08, 0.1, std('#cfc8bb'), (x0 + x1) / 2, 0.04, zB + 0.07));     // the skirting
    // over the course: arches going up into the dark, a rib between each on a gilt corbel
    { const g = new THREE.PlaneGeometry(x1 - x0, 4.27), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setX(i, (p.getX(i) + (x0 + x1) / 2 - D0) / BAY); const m = new THREE.Mesh(g, archMat); m.position.set((x0 + x1) / 2, 3.33 + 2.135, zB + 0.083); ring.add(m);
      const ribs = []; for (let i = 0; i < NDOOR; i++) { const x = doorX(i); { const g = new THREE.BoxGeometry(0.2, 4.0, 0.12, 1, 12, 1), y = g.attributes.position, C = [], a = new THREE.Color('#b9b2a6'), b = new THREE.Color('#0c0c14'), t = new THREE.Color(); for (let j = 0; j < y.count; j++) { t.copy(a).lerp(b, Math.min(1, (y.getY(j) + 2) / 4 * 1.25) ** 0.6); C.push(t.r, t.g, t.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.translate(x, 5.55, zB + 0.12); ribs.push(g); } ring.add(box(0.3, 0.07, 0.22, gilt, x, 3.52, zB + 0.17)); ring.add(box(0.24, 0.1, 0.18, std('#cfc8bb'), x, 3.44, zB + 0.15)); ring.add(box(0.14, 0.07, 0.12, gilt, x, 3.365, zB + 0.13)); } ring.add(new THREE.Mesh(mergeGeometries(ribs), std('#ffffff', { vertexColors: true }))); ribs.forEach(g => g.dispose()); }
    ring.add(box(0.3, 7.6, 7 - zB, white, x1 + 0.15, 3.8, (zB + 7) / 2));   // out to the camera, so there is no black past the end
    // the two end walls are the same wall turned: slabs and panels, the course, the arches. His own doorway falls where a bay's door would
    { const turned = (X, face, za, zb, y0, y1, mat, u) => { const s = face, g = new THREE.BufferGeometry(), a = face > 0 ? zb : za, b = face > 0 ? za : zb, v = (y) => mat === bayMat ? y / 3.2 : (y - 3.33) / 4.27; g.setAttribute('position', new THREE.Float32BufferAttribute([X, y0, a, X, y0, b, X, y1, b, X, y1, a], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([s, 0, 0, s, 0, 0, s, 0, 0, s, 0, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([u(a), v(y0), u(b), v(y0), u(b), v(y1), u(a), v(y1)], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
      const put = (par, gs, mat) => { const m = new THREE.Mesh(gs.length > 1 ? mergeGeometries(gs) : gs[0], mat); m.receiveShadow = true; par.add(m); };
      const e = x1 - 0.002, eu = (z) => (z + 0.9) / BAY, zz = (zB + 7) / 2, zl = 7 - zB; put(ring, [turned(e, -1, zB, 7, 0, 3.2, bayMat, eu)], bayMat); put(ring, [turned(e, -1, zB, 7, 3.33, 7.6, archMat, eu)], archMat);
      ring.add(box(0.16, 0.14, zl, gilt, e - 0.06, 3.2, zz)); ring.add(box(0.22, 0.06, zl, std('#cfc8bb'), e - 0.06, 3.3, zz)); for (const [a, b] of [[zB, -1.5], [-0.3, 7]]) { ring.add(box(0.07, 0.05, b - a, gilt, e - 0.02, 0.98, (a + b) / 2)); ring.add(box(0.07, 0.08, b - a, std('#cfc8bb'), e - 0.02, 0.04, (a + b) / 2)); }
      const h = xR + 0.303, hu = (z) => -(z + 1.05) / BAY, d0 = doorZ[0], d1 = doorZ[1]; put(ring, [turned(h, 1, zB, d0, 0, 3.2, bayMat, hu), turned(h, 1, d0, d1, 2.3, 3.2, bayMat, hu)], bayMat); put(wallF, [turned(h, 1, d1, 2.9, 0, 3.2, bayMat, hu).translate(-wallF.position.x, -wallF.position.y, -wallF.position.z)], bayMat);
      const G = [], add = (sx, sy, sz, x, y, z) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(x - wallF.position.x, y - wallF.position.y, z - wallF.position.z); G.push(g); }; add(0.14, 0.14, 2.9 - d1, h + 0.05, 3.2, (d1 + 2.9) / 2); add(0.06, 0.05, 2.9 - d1 - 0.1, h + 0.02, 0.98, (d1 + 3.0) / 2); add(0.07, 2.42, 0.1, h + 0.02, 1.21, d1 + 0.05); wallF.add(new THREE.Mesh(mergeGeometries(G), gilt)); G.forEach(g => g.dispose());
      ring.add(box(0.14, 0.14, d1 - zB, gilt, h + 0.05, 3.2, (d1 + zB) / 2)); ring.add(box(0.07, 2.42, 0.1, gilt, h + 0.02, 1.21, d0 - 0.05)); ring.add(box(0.07, 0.11, d1 - d0 + 0.2, gilt, h + 0.02, 2.4, (d0 + d1) / 2)); }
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
  // a lamp's glass: teal, paler where the flame stands in it
  const shadeMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), shade = () => { const g = new THREE.LatheGeometry([[0.03, 0], [0.055, 0.02], [0.074, 0.08], [0.074, 0.13], [0.06, 0.19], [0.045, 0.215]].map(([r, y]) => new THREE.Vector2(r, y)), 14), y = g.attributes.position, C = [], a = new THREE.Color('#2f9f98'), b = new THREE.Color('#d6fff6'), t = new THREE.Color(); for (let i = 0; i < y.count; i++) { const k = Math.exp(-(((y.getY(i) - 0.085) / 0.075) ** 2)); t.copy(a).lerp(b, k); C.push(t.r, t.g, t.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; };
  // gilt doors, a slate by each, a teal lamp between each, tall windows
  const nightMat = nightMaterial(), panes = [], halos = [], shades = [], falls = [], shafts = [];   // one night, seen from every window; and what is joined into one piece once the bays are laid out
  const tealLights = [], SLATES = { 0: ['ALDANE, M.', 'SECOND CLERK'], 2: ['DRAY, K.', 'ENGINEER · EAST MANIFOLD'] };
  const BELL_BAY = 3, STALL_BAY = 5, WATCH_BAY = 8, SVC_X = doorX(9) + 2.2;
  const leaves = [];
  for (let i = 0; i < NDOOR; i++) {
    const x = doorX(i);
    ring.add(box(1.0, 2.5, 0.06, gilt, x, 1.25, zB + 0.1)); ring.add(box(0.86, 2.36, 0.08, std('#e8e0cc', { roughness: 0.5 }), x, 1.2, zB + 0.12));
    for (const dy of [0.7, 1.7]) { ring.add(box(0.7, 0.64, 0.012, gilt, x, dy, zB + 0.166)); leaves.push(new THREE.PlaneGeometry(0.66, 0.6).translate(x, dy, zB + 0.1735)); }
    { const h = cyl(0.025, 0.025, 0.05, gilt, x + 0.33, 1.05, zB + 0.2); h.rotation.x = Math.PI / 2; ring.add(h); }
    if (i !== STALL_BAY + 1) { const sl = SLATES[i] ? words(SLATES[i], 0.36, 0.13) : new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.13), std('#24262a')); sl.position.set(x - 0.72, 1.62, zB + 0.185); ring.add(sl); ring.add(box(0.4, 0.17, 0.02, gilt, x - 0.72, 1.62, zB + 0.17)); }
    if (i === 2) ring.add(box(0.02, 0.025, 0.004, std('#1a1612'), x + 0.33, 1.05, zB + 0.24));   // a thumbprint of grease on the handle
    spur(x, zB + 0.2);
    // the lamp
    if (i !== STALL_BAY) { const lx = lampX(i), l = new THREE.Group(); l.position.set(lx, 1.95, zB + 0.16); ring.add(l);
      l.add(box(0.13, 0.34, 0.03, gilt, 0, -0.03, -0.03)); l.add(box(0.03, 0.03, 0.12, gilt, 0, -0.06, 0.03)); l.add(cyl(0.05, 0.025, 0.05, gilt, 0, -0.015, 0.09, 12)); l.add(cyl(0.012, 0.055, 0.05, gilt, 0, 0.235, 0.09, 12)); l.add(cyl(0.012, 0.012, 0.05, gilt, 0, 0.275, 0.09, 8));
      shades.push(shade().translate(lx, 1.95, zB + 0.25)); { const h = new THREE.PlaneGeometry(1.9, 1.9); h.translate(lx, 2.06, zB + 0.24); halos.push(h); const k = new THREE.PlaneGeometry(0.42, 0.52); k.translate(lx, 2.06, zB + 0.34); halos.push(k); }
      if (i % 3 === 1 || i === 9) { const pl = new THREE.PointLight('#4fd0c4', 2.0, 8, 1.6); pl.position.set(lx, 2.05, zB + 0.6); ring.add(pl); tealLights.push(pl); }
      spur(lx, zB + 0.2); }
    // the window, where the bay has one
    if (i !== BELL_BAY && i !== STALL_BAY && i !== WATCH_BAY && i !== 9) { const wx = winX(i);
      { const g = new THREE.PlaneGeometry(0.6, 2.5); g.translate(wx, 1.85, zB + 0.09); panes.push(g); }
      ring.add(box(0.84, 0.07, 0.2, std('#cfc8bb'), wx, 0.565, zB + 0.16)); ring.add(box(0.76, 0.03, 0.16, gilt, wx, 0.615, zB + 0.14)); ring.add(box(0.8, 0.07, 0.14, gilt, wx, 3.05, zB + 0.13));
      for (const sx of [-1, 1]) { ring.add(box(0.075, 2.5, 0.13, std('#cfc8bb'), wx + sx * 0.335, 1.85, zB + 0.13)); ring.add(box(0.02, 2.44, 0.1, gilt, wx + sx * 0.29, 1.84, zB + 0.13)); } ring.add(box(0.026, 2.44, 0.05, gilt, wx, 1.84, zB + 0.115)); for (const y of [1.42, 2.24]) ring.add(box(0.58, 0.02, 0.05, gilt, wx, y, zB + 0.112));
      falls.push(quad([wx - 0.24, 0.0085, zB + 0.35], [wx + 0.3, 0.0085, zB + 0.35], [wx + 0.95, 0.0085, zB + 2.75], [wx + 0.2, 0.0085, zB + 2.75])); shafts.push(quad([wx - 0.28, 3.0, zB + 0.16], [wx + 0.28, 3.0, zB + 0.16], [wx + 0.95, 0.02, zB + 2.6], [wx + 0.2, 0.02, zB + 2.6])); }
  }
  { const pn = new THREE.Mesh(mergeGeometries(leaves), leafMat); pn.receiveShadow = true; ring.add(pn); leaves.forEach(g => g.dispose()); }
  // the lamps' glass and their glow, the windows, the moon on the floor: one piece each
  const join1 = (gs, mat) => { const m = new THREE.Mesh(mergeGeometries(gs), mat); gs.forEach(g => g.dispose()); ring.add(m); return m; }, haloMat = glow(glowMap, '#3fc4b8', 0.42), aldaneLit = new THREE.Group();
  join1(panes, nightMat); join1(shades, shadeMat); join1(falls, glow(paneTexture(), '#7d9cf0', 0.2)).renderOrder = 2; join1(shafts, glow(shaftTexture(), '#7f9ce8', 0.085)).renderOrder = 4; join1(halos, haloMat).renderOrder = 3;
  // Maren Aldane's lamp shows under her door in the first two of the years he remembers; in the last it is out (canon), and it is out tonight
  ring.add(aldaneLit); { const x = doorX(0), s = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.018), new THREE.MeshBasicMaterial({ color: '#ffc478', toneMapped: false })); s.position.set(x, 0.013, zB + 0.166); const f = new THREE.Mesh(quad([x - 0.7, 0.0095, zB - 0.42], [x + 0.7, 0.0095, zB - 0.42], [x + 0.7, 0.0095, zB + 0.78], [x - 0.7, 0.0095, zB + 0.78]), glow(glowMap, '#ffb060', 0.5)); f.renderOrder = 2; aldaneLit.add(s, f); aldaneLit.visible = false; }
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
  { const crate = std('#9a8a6a', { roughness: 0.9 }), gap = std('#3a3024'), leaves = [];
    stall.add(box(1.5, 1.5, 0.06, std('#17130f'), 0, 1.65, 0.1));                                       // the dark of the hatch
    stall.add(box(1.62, 0.07, 0.14, wood, 0, 2.43, 0.14)); for (const sx of [-0.78, 0.78]) stall.add(box(0.07, 1.6, 0.14, wood, sx, 1.65, 0.14));
    stall.add(box(1.6, 0.9, 0.5, wood, 0, 0.45, 0.36)); stall.add(box(1.7, 0.05, 0.6, dark, 0, 0.92, 0.38));   // the counter
    for (const [cx, cz, ry] of [[-0.45, 0.4, 0.1], [0.2, 0.42, -0.06], [0.55, 0.36, 0.2]]) { const c = new THREE.Group(); c.position.set(cx, 1.05, cz); c.rotation.y = ry; stall.add(c); c.add(box(0.4, 0.18, 0.28, gap, 0, -0.01, 0)); for (const y of [-0.068, 0, 0.068]) { for (const sz of [-1, 1]) c.add(box(0.42, 0.056, 0.012, crate, 0, y, sz * 0.146)); for (const sx of [-1, 1]) c.add(box(0.012, 0.056, 0.29, crate, sx * 0.206, y, 0)); } for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.add(box(0.024, 0.2, 0.024, crate, sx * 0.19, 0, sz * 0.13));
      const f3 = words(['F3'], 0.16, 0.1, { bg: '#9a8a6a', fg: '#f2ecdc', s1: 0.7 }); f3.position.set(cx, 1.05, cz + 0.156); f3.rotation.y = ry; stall.add(f3);
      // what she sells (canon): chard, kale, and a thing the kitchens call sorrel. A crate of each, in leaf
      const kind = cx < 0 ? 0 : cx < 0.4 ? 1 : 2, [ln, wd, dk, lt, st] = [[0.21, 0.075, '#1f4a2a', '#4f8a3c', '#c0304a'], [0.17, 0.07, '#24483c', '#6a9a78', '#a8c09a'], [0.14, 0.034, '#3f7a2c', '#9ac852', '#b8d878']][kind], A = new THREE.Color(dk), B2 = new THREE.Color(lt), S2 = new THREE.Color(st), T = new THREE.Color();
      for (let k = 0; k < (kind === 2 ? 34 : 22); k++) { const g = new THREE.PlaneGeometry(1, 1, 4, 5), q = g.attributes.position, C = [], bend = 0.5 + rnd() * 0.9, tone = rnd() * 0.5;
        for (let i = 0; i < q.count; i++) { const u = q.getX(i) * 2, v = q.getY(i) + 0.5, w = wd * (v < 0.28 ? 0.14 : Math.sin(Math.min(1, (v - 0.2) / 0.8) * Math.PI) ** 0.6 + 0.06), fr = kind === 1 && v > 0.28 ? Math.sin(v * 26 + u * 9) * 0.012 * Math.abs(u) : 0, a = v * bend; q.setXYZ(i, u * w, Math.sin(a) / bend * ln * 1.0 - fr, (1 - Math.cos(a)) / bend * ln * 1.6 - Math.abs(u) * w * 0.35 + fr);
          T.copy(A).lerp(B2, Math.min(1, v * 0.7 + tone * 0.6)); if (Math.abs(u) < 0.2 || v < 0.25) T.lerp(S2, 0.85); C.push(T.r, T.g, T.b); }
        g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.rotateY(rnd() * 6.3); g.translate(cx + (rnd() - 0.5) * 0.3, 1.09 + rnd() * 0.03, cz + (rnd() - 0.5) * 0.18); g.computeVertexNormals(); leaves.push(g); } }
    { const m = new THREE.Mesh(mergeGeometries(leaves), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 })); m.castShadow = true; greens.add(m); leaves.forEach(g => g.dispose()); }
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
  // the service's own doors: planks, two iron straps, a ring to pull (OURS)
  const plankDoor = (par, X) => { const iron = std('#3c3c42', { metalness: 0.6, roughness: 0.5 }); for (let i = 0; i < 5; i++) par.add(box(0.162, 2.16, 0.05 + (i % 2) * 0.008, wood, X - 0.336 + i * 0.168, 1.08, zB + 0.12)); for (const sx of [-1, 1]) par.add(box(0.09, 2.2, 0.12, dark, X + sx * 0.465, 1.1, zB + 0.13)); par.add(box(1.02, 0.11, 0.14, dark, X, 2.2, zB + 0.13)); for (const y of [0.42, 1.68]) { par.add(box(0.74, 0.055, 0.015, iron, X - 0.04, y, zB + 0.157)); for (let i = 0; i < 4; i++) par.add(box(0.022, 0.022, 0.012, iron, X - 0.34 + i * 0.2, y, zB + 0.168)); } const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.009, 6, 18), iron); r.position.set(X + 0.29, 1.0, zB + 0.175); par.add(r); };
  // the service stair at the far end: a dark opening, steps going down. Beside it, a door no clerk uses
  ring.add(box(0.1, 2.4, 1.0, std('#14100c'), x1 - 0.02, 1.2, -0.9));
  { const g = new THREE.PlaneGeometry(1.0, 2.36); g.rotateY(-Math.PI / 2); g.translate(x1 - 0.075, 1.2, -0.9); ring.add(new THREE.Mesh(g, nightMaterial(true)));   // the stair goes down the outside of the Spire (canon): there is nothing past the door but the night
    for (const z of [-1.46, -0.34]) ring.add(box(0.16, 2.5, 0.12, gilt, x1 - 0.06, 1.25, z)); ring.add(box(0.18, 0.14, 1.36, gilt, x1 - 0.06, 2.5, -0.9)); ring.add(box(0.05, 0.05, 0.95, std('#2a2830'), x1 - 0.1, 0.95, -0.9)); for (const z of [-1.25, -0.9, -0.55]) ring.add(box(0.03, 0.95, 0.03, std('#2a2830'), x1 - 0.1, 0.475, z));
    const f = new THREE.Mesh(quad([x1 - 0.1, 0.0085, -1.35], [x1 - 0.1, 0.0085, -0.45], [x1 - 2.3, 0.0085, 0.1], [x1 - 2.3, 0.0085, -0.9]), glow(paneTexture([]), '#7d9cf0', 0.3)); f.renderOrder = 2; ring.add(f); }
  for (let i = 0; i < 4; i++) ring.add(box(0.35, 0.05, 0.9, std('#6a6258'), x1 - 0.25, -0.02 - i * 0.18, -0.9));
  plankDoor(ring, SVC_X); spur(SVC_X, zB + 0.2);

  // ---------------------------------------------------------------- behind the painted line: the service landing
  // Canon (bible v0.73): a door no clerk uses, a line painted across the floor, and on the far side the Spire's own
  // valves: twelve wheels on that landing, a gauge over each, the same foundry mark as Bank Seven. The stair goes
  // down the outside of the Spire from here. The layout is OURS.
  const land = new THREE.Group(); scene.add(land);
  const Lx0 = 40, Lx1 = 52.6, wheelX = (k) => 44.2 + k * 0.6, SEIZED = 3, wheels = [];
  { const lst = masonry({ color: '#5a5864', course: 0.36, block: 0.74, foot: -3.8, moss: 0.12 }), lfl = masonry({ color: '#5c5a64', course: 0.7, block: 1.0, moss: 0, rough: 0.6 }), iron = std('#8b8d96', { metalness: 0.4, roughness: 0.45 }), red = std('#b0382a', { metalness: 0.3, roughness: 0.45 }), glows = [];
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(Lx1 - Lx0, zF - zB + 3.3), lfl); fl.geometry.rotateX(-Math.PI / 2); fl.position.set((Lx0 + Lx1) / 2, 0, zc + 1.65); fl.receiveShadow = true; land.add(fl);
    land.add(box(Lx1 - Lx0, 7.6, 0.2, lst, (Lx0 + Lx1) / 2, 3.8, zB - 0.02)); land.add(box(0.3, 7.6, 7 - zB, lst, Lx0 - 0.15, 3.8, (zB + 7) / 2)); land.add(box(0.3, 7.6, 7 - zB, lst, Lx1 + 0.15, 3.8, (zB + 7) / 2));
    plankDoor(land, Lx0 + 0.95);          // the door back to the ring
    land.add(box(0.14, 0.004, zF - zB, std('#e8dcc0', { roughness: 0.7 }), Lx0 + 1.9, 0.004, zc)); land.add(box(0.05, 0.004, zF - zB, ochre, Lx0 + 2.0, 0.0045, zc));   // the line across
    land.add(box(Lx1 - 0.3 - (Lx0 + 2.0), 0.004, lw, ochre, (Lx1 - 0.3 + Lx0 + 2.0) / 2, 0.004, lineZ));
    land.add(cyl(0.06, 0.06, Lx1 - Lx0 - 4, iron, (wheelX(0) + wheelX(11)) / 2, 2.75, zB + 0.2, 10).rotateZ(Math.PI / 2));   // the main, overhead
    for (let k = 0; k < 12; k++) { const x = wheelX(k);
      for (const y of [0.05, 0.8, 1.5, 2.1, 2.62]) land.add(cyl(0.062, 0.062, 0.045, iron, x, y, zB + 0.2, 10));
      land.add(cyl(0.04, 0.04, 2.75, iron, x, 1.375, zB + 0.2, 10)); land.add(box(0.2, 0.26, 0.2, iron, x, 1.15, zB + 0.22));
      const w = new THREE.Group(); w.position.set(x, 1.15, zB + 0.37); land.add(w); wheels.push(w);
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 8, 24), k === SEIZED ? red : iron); t.castShadow = true; w.add(t);
      for (let q = 0; q < 2; q++) { const sp = box(0.24, 0.016, 0.014, k === SEIZED ? red : iron, 0, 0, 0); sp.rotation.z = q * Math.PI / 2; w.add(sp); }
      const g = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), std('#d8d0be', { roughness: 0.5 })); g.position.set(x, 1.72, zB + 0.25); land.add(g); { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.011, 6, 20), brass); rim.position.set(x, 1.72, zB + 0.25); land.add(rim); for (let a = 0; a < 7; a++) { const w = -2.1 + a * 0.7, tk = box(0.004, 0.012, 0.003, std('#1a1612'), x + Math.sin(w) * 0.047, 1.72 + Math.cos(w) * 0.047, zB + 0.252); tk.rotation.z = -w; land.add(tk); } }
      const nd = box(0.004, 0.05, 0.004, std('#1a1612'), x, 1.735, zB + 0.255); nd.rotation.z = k === SEIZED ? -0.9 : (rnd() - 0.5) * 0.5; land.add(nd); if (k === SEIZED) land.needle = nd; }
    for (const [x, on] of [[Lx0 + 3.0, 1], [48.4, 0], [Lx1 - 1.3, 1]]) { land.add(box(0.05, 0.22, 0.05, iron, x, 2.05, zB + 0.15));
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: on ? '#ffd9a0' : '#7a5a34', toneMapped: false })); g.position.set(x, 2.2, zB + 0.2); land.add(g);
      for (let a = 0; a < 6; a++) land.add(box(0.008, 0.2, 0.008, iron, x + Math.cos(a * 1.047) * 0.075, 2.2, zB + 0.2 + Math.sin(a * 1.047) * 0.075)); land.add(cyl(0.03, 0.1, 0.05, iron, x, 2.32, zB + 0.2, 12)); for (const y of [2.13, 2.27]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.005, 5, 16), iron); t.rotation.x = Math.PI / 2; t.position.set(x, y, zB + 0.2); land.add(t); }
      if (on) { const h = new THREE.PlaneGeometry(2.6, 2.6); h.translate(x, 2.2, zB + 0.3); glows.push(h); }
      if (on) { const pl = new THREE.PointLight('#ffb060', 8, 11, 1.4); pl.position.set(x, 2.2, zB + 0.6); land.add(pl); } }
    { const m = new THREE.Mesh(mergeGeometries(glows), glow(glowMap, '#ff9c48', 0.4)); m.renderOrder = 3; land.add(m); }
    // two more mains, high and low, on their brackets
    for (const [y, r] of [[3.05, 0.09], [0.16, 0.05]]) { land.add(cyl(r, r, Lx1 - Lx0 - 2.6, iron, (Lx0 + Lx1) / 2 + 0.9, y, zB + (y > 1 ? 0.22 : 0.34), 12).rotateZ(Math.PI / 2)); for (let x = Lx0 + 3; x < Lx1; x += 1.9) { const f = cyl(r * 1.3, r * 1.3, 0.05, iron, x, y, zB + (y > 1 ? 0.22 : 0.34), 12); f.rotation.z = Math.PI / 2; land.add(f); if (y > 1) land.add(box(0.05, 0.3, 0.2, iron, x + 0.3, y + 0.02, zB + 0.16)); } }
    { const g = new THREE.PlaneGeometry(1.2, 2.46); g.rotateY(-Math.PI / 2); g.translate(Lx1 - 0.075, 1.25, -0.9); land.add(new THREE.Mesh(g, nightMaterial(true))); for (const z of [-1.55, -0.25]) land.add(box(0.2, 2.6, 0.14, iron, Lx1 - 0.06, 1.3, z)); land.add(box(0.2, 0.16, 1.44, iron, Lx1 - 0.06, 2.6, -0.9)); const f = new THREE.Mesh(quad([Lx1 - 0.1, 0.0085, -1.45], [Lx1 - 0.1, 0.0085, -0.35], [Lx1 - 2.6, 0.0085, 0.3], [Lx1 - 2.6, 0.0085, -0.9]), glow(paneTexture([]), '#7d9cf0', 0.4)); f.renderOrder = 2; land.add(f); }
    land.add(box(0.1, 2.5, 1.2, std('#0c0e14'), Lx1 - 0.02, 1.25, -0.9)); for (let i = 0; i < 4; i++) land.add(box(0.4, 0.05, 1.1, std('#2a2830'), Lx1 - 0.3, -0.02 - i * 0.18, -0.9));
    const cold = new THREE.PointLight('#7a9ad8', 4.5, 8, 1.6); cold.position.set(Lx1 - 0.6, 1.4, -0.9); land.add(cold); }

  // the other side of the ring, and of the landing (OURS): only drawn when a close shot looks out from the wall side, so
  // there is a corridor behind a face and not the dark past the edge of the set
  const farZ = 2.45, far = new THREE.Group(), farL = new THREE.Group(); scene.add(far, farL);
  { const w = x1 - xR, m = (x1 + xR) / 2, pale = std('#cfc8bb'), teal = shadeMat;
    far.add(box(w, 7.6, 0.2, white, m, 3.8, farZ + 0.1)); far.add(box(w, 0.14, 0.14, gilt, m, 3.2, farZ - 0.04)); far.add(box(w, 0.05, 0.08, gilt, m, 0.98, farZ - 0.03)); far.add(box(w, 0.1, 0.08, pale, m, 0.05, farZ - 0.03));
    { const g = new THREE.PlaneGeometry(w, 3.2), uv = g.attributes.uv, p = g.attributes.position; g.rotateY(Math.PI); for (let i = 0; i < p.count; i++) uv.setX(i, (p.getX(i) + m - (xR + 2.2)) / BAY + 0.5); const pl = new THREE.Mesh(g, bayMat); pl.position.set(m, 1.6, farZ - 0.004); far.add(pl); }
    // a vault over it, where there was only the dark
    { const n = 12, P = [], U = [], N = [], I = [], za = zB + 0.08, zd = farZ, mid = (za + zd) / 2, hw = (zd - za) / 2; for (let j = 0; j <= n; j++) { const a = Math.PI * (0.12 + 0.76 * j / n), z = mid - Math.cos(a) / Math.cos(Math.PI * 0.12) * hw, y = 3.62 + (Math.sin(a) - Math.sin(Math.PI * 0.12)) * 0.95; for (const x of [xR, x1]) { P.push(x, y, z); N.push(0, -Math.sin(a), Math.cos(a)); U.push((x - D0) / BAY, j / n); } if (j) { const k = j * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); far.add(new THREE.Mesh(g, std('#ffffff', { map: vaultTexture(), roughness: 0.8 }))); }
    const sky = [], lamps = [];
    for (let x = xR + 2.2; x < x1 - 1; x += BAY) { const g = new THREE.PlaneGeometry(0.7, 2.1); g.rotateY(Math.PI); g.translate(x, 2.08, farZ - 0.02); sky.push(g); for (const y of [1.0, 3.14]) far.add(box(0.82, 0.05, 0.08, gilt, x, y, farZ - 0.04)); far.add(box(0.03, 2.1, 0.04, gilt, x, 2.08, farZ - 0.03));
      lamps.push(shade().translate(x + BAY / 2, 1.96, farZ - 0.12)); far.add(box(0.05, 0.26, 0.05, gilt, x + BAY / 2, 1.86, farZ - 0.06)); }
    far.add(new THREE.Mesh(mergeGeometries(sky), nightMat), new THREE.Mesh(mergeGeometries(lamps), teal)); [...sky, ...lamps].forEach(g => g.dispose());
    const ln = box(Lx1 - Lx0, 7.6, 0.2, std('#3a3840', { roughness: 0.92 }), (Lx0 + Lx1) / 2, 3.8, farZ + 0.1); farL.add(ln, box(Lx1 - Lx0, 0.1, 0.1, std('#4a4a50', { metalness: 0.7, roughness: 0.5 }), (Lx0 + Lx1) / 2, 2.6, farZ - 0.06));
    far.traverse(o => { o.castShadow = false; }); farL.traverse(o => { o.castShadow = false; }); }

  bake(scene, [wallF, land.needle, shutter, greens, bell, far, farL, ...wheels]); bake(far); far.visible = farL.visible = false; bake(shutter); { const v = greens.visible; greens.visible = true; bake(greens); greens.visible = v; }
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
  // the lamp's own glow in the air of the room, and the moon coming in
  const lampHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: '#ff9a44', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); lampHalo.position.set(0.74, 1.16, 0.62); lampHalo.scale.setScalar(1.1); scene.add(lampHalo);
  { const m = new THREE.Mesh(quad([wX - 0.44, wY + wH - 0.05, zB + 0.1], [wX + 0.44, wY + wH - 0.05, zB + 0.1], [wX + 1.35, 0.03, 0.75], [wX + 0.3, 0.03, 0.75]), glow(shaftTexture(), '#7f9ce8', 0.1)); m.renderOrder = 4; scene.add(m); }

  // boots on the ring's stone, his and whoever walks near him
  let bootAt = 0; const boot = (h, k) => { const now = performance.now(); if (h < 0.045 || k < 0.05 || now - bootAt < 90) return; bootAt = now; Audio.play('step', k); };
  // ---------------------------------------------------------------- the clerk
  const c = join(buildCharacter(CLERK, { quality: (opts.quality ?? 1) * 0.56 }));   // he is a hand high on the screen: full detail was 300,000 triangles for nothing. Dressed in layers: a little coarser, or the door takes too long to open
  c.root.position.set(0, 0, 0); scene.add(c.root);
  const blob = () => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.2, depthWrite: false })); b.rotation.x = -Math.PI / 2; b.position.y = 0.016; return b; };
  c.root.add(blob());   // the ring has no shadow light: a soft dark under the feet
  const an = new Animator(c, { scene });
  an.rig.ground = () => 0; an.onStep = (sd, x, z, h) => boot(h, 0.75);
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
  DESK.hips[1] = hipsUp(c, DESK) - 0.004; WALK.hips[1] = hipsUp(c, WALK);   // his own legs say how high he stands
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
    if (inR && shot) return frame(p, a);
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
  // How each of them stands, what they do with their hands, and what they do when nobody is speaking (OURS). A gesture is
  // laid over the stand by the animator's second stance, so it is passed into and out of, never cut to.
  const h = (p, aim, up, pole) => ({ p, aim: n(aim), up: n(up), pole });
  const lead = (P, sd, o = {}) => ({ ...P, hips: [sd * 0.026, -0.016, 0], hipRot: [0, -sd * 4, sd * 2.6], ...o, [sd > 0 ? 'fL' : 'fR']: { p: [sd * 0.14, 0.086, 0.07], yaw: sd * 15 } });
  const LOW = { R: h([-0.03, -0.45, 0.17], [0.7, -0.6, 0.2], [0, 0, -1], [-0.7, -0.3, -0.3]), L: h([0.05, -0.48, 0.15], [-0.6, -0.7, 0.2], [0, 0, -1], [0.7, -0.3, -0.3]), gripR: 0.55, gripL: 0.4 };   // one wrist held in front, low
  const GEST = {
    nod: { head: [12, 0, 0] }, tilt: { head: [0, 0, 9], neck: [0, 0, 3] }, bend: { spine: [12, 0, 0], neck: [6, 0, 0] },
    // finger and thumb to the collar
    collar: { R: h([-0.05, -0.03, 0.17], [0.5, 0.8, -0.1], [0, 0, -1], [-0.8, -0.6, 0.1]), gripR: 0.45, head: [0, 0, 4] },
    hip: { L: h([0.2, -0.34, 0.06], [-0.5, -0.75, 0.3], [-0.8, 0, 0.3], [0.9, -0.1, -0.35]), gripL: 0.5, spine: [2, 0, -3] },
    offer: { R: h([-0.17, -0.12, 0.34], [0.15, 0.1, 1], [0, 1, 0], [-0.8, -0.6, 0]), gripR: 0.18, spine: [6, 0, 0] },
    // both hands down on the counter, leaning in to be heard
    lean: { spine: [11, 0, 0], neck: [-3, 0, 0], R: h([-0.25, -0.2, 0.3], [0.1, -0.35, 1], [0, -1, -0.2], [-0.9, 0, -0.4]), L: h([0.25, -0.2, 0.3], [-0.1, -0.35, 1], [0, -1, -0.2], [0.9, 0, -0.4]), gripR: 0.1, gripL: 0.1 },
    // hands busy among the leaves, or folding the paper round them
    sort: { spine: [7, 0, 0], R: h([-0.12, -0.16, 0.34], [0.25, -0.35, 0.9], [0.3, -0.7, -0.3], [-0.8, -0.4, 0]), L: h([0.14, -0.18, 0.31], [-0.25, -0.35, 0.9], [-0.3, -0.7, -0.3], [0.8, -0.4, 0]), gripR: 0.55, gripL: 0.4 },
    wrap: { spine: [5, 0, 0], R: h([-0.05, -0.15, 0.3], [0.9, -0.1, 0.4], [0, 0.2, -1], [-0.8, -0.4, 0]), L: h([0.07, -0.18, 0.29], [-0.9, -0.1, 0.4], [0, 0.4, -1], [0.8, -0.4, 0]), gripR: 0.6, gripL: 0.55 },
    fist: { R: h([-0.21, -0.5, 0.08], [0.05, -1, 0.1], [1, 0, 0], [-0.4, 0, -0.9]), gripR: 1, L: h([0.2, -0.52, 0.05], [-0.05, -1, 0.1], [-1, 0, 0], [0.4, 0, -0.9]), gripL: 0.4 },
    wring: { R: h([-0.02, -0.4, 0.19], [0.9, -0.3, 0.1], [0, 0, -1], [-0.7, -0.3, -0.3]), L: h([0.04, -0.42, 0.17], [-0.9, -0.35, 0.1], [0, 0, -1], [0.7, -0.3, -0.3]), gripR: 0.85, gripL: 0.75 },
    // a hand up to settle the pad on the shoulder, or wiped down the thigh
    strapR: { L: h([-0.1, -0.02, 0.17], [-0.9, 0.35, -0.1], [0, -0.2, -1], [0.7, -0.6, 0.2]), gripL: 0.4 }, strapL: { R: h([0.1, -0.02, 0.18], [0.9, 0.35, -0.1], [0, -0.2, -1], [-0.7, -0.6, 0.2]), gripR: 0.4 },
    wipe: { R: h([-0.18, -0.47, 0.14], [0.05, -0.95, 0.35], [0.4, 0, -0.9], [-0.7, 0, -0.7]), gripR: 0.1 },
    behind: { R: h([-0.05, -0.4, -0.17], [0.8, -0.5, 0], [0, 0, -1], [-0.9, 0.1, -0.4]), L: h([0.06, -0.37, -0.18], [-0.8, -0.5, 0], [0, 0, -1], [0.9, 0.1, -0.4]), gripR: 0.5, gripL: 0.6, spine: [-1, 0, 0] },
    // his own: a cuff pulled straight; the hands turned over to be looked at
    cuff: { L: h([0.07, -0.31, 0.24], [-0.75, 0.1, 0.5], [0, -1, 0], [0.8, -0.5, 0]), R: h([-0.02, -0.3, 0.26], [0.9, 0, 0.1], [0, -1, 0], [-0.8, -0.5, 0]), gripL: 0.45, gripR: 0.6, head: [8, 0, 0] },
    palms: { L: h([0.11, -0.2, 0.31], [-0.15, 0.3, 1], [0, 1, -0.3], [0.8, -0.6, 0]), R: h([-0.11, -0.2, 0.31], [0.15, 0.3, 1], [0, 1, -0.3], [-0.8, -0.6, 0]), gripL: 0.16, gripR: 0.16, neck: [6, 0, 0], head: [14, 0, 0] },
    look2: { neck: [5, 0, 0], head: [12, 0, 0] },
  };
  const BIZ = { porter1: ['strapR', 'wring'], porter2: ['wipe', 'fist'], clerk4: ['cuff', 'nod'], sable: ['sort', 'hip', 'wipe'], kestrel: ['tilt', 'nod'], svc1: ['nod', 'tilt'], svc2: ['tilt', 'nod'], svc3: ['tilt', 'nod'] };
  // each one's own stand, and the few poses only they take
  const OWN = {
    porter1: (P) => { P.stand = lead(P.stand, 1, { spine: [9, 0, 0], neck: [7, 0, 0], head: [4, 0, 0], ...LOW }); },
    porter2: (P) => { P.stand = lead(P.stand, -1, { spine: [5, 0, 0], neck: [6, 0, 0], head: [6, 0, 0], R: h([-0.23, -0.49, 0.1], [0.15, -1, 0.15], [1, 0, 0], [-0.6, 0, -0.8]), L: h([0.24, -0.5, 0.06], [-0.15, -1, 0.15], [-1, 0, 0], [0.6, 0, -0.8]), gripR: 0.5, gripL: 0.55 });
      // canon: he "had put his hand flat on the floor to get down"
      P.kneel1 = { ...P.bowed1, hips: [0, P.bowed1.hips[1] + 0.01, 0.02], spine: [61, -8, 18], neck: [4, 0, 0], head: [10, 0, 0], R: h([-0.17, -0.22, 0.58], [0, -0.35, 1], [0, -0.85, 0.5], [-0.8, 0, -0.5]), gripR: 0.02, L: h([0.13, 0.02, 0.24], [-0.2, 0.75, 0.6], [0, -0.5, 0.85], [0.8, 0.2, -0.4]), gripL: 0.45 }; },
    clerk4: (P) => { P.clerk = { ...lead(P.clasp, 1), spine: [-2, 0, 0], neck: [-1, 0, 0], head: [-2, 0, 0], R: h([-0.035, -0.33, 0.21], [0.85, 0.1, 0.25], [0, -0.3, -1], [-0.8, -0.3, -0.2]), L: h([0.045, -0.35, 0.2], [-0.85, 0.05, 0.25], [0, -0.3, -1], [0.8, -0.3, -0.2]) }; },
    sable: (P) => { P.stand = lead(P.stand, -1, { spine: [3, 0, 2], L: h([0.25, -0.17, 0.3], [-0.15, -0.2, 1], [0, -1, -0.2], [0.9, 0, -0.3]), gripL: 0.15 }); },
    kestrel: (P) => { P.stand = lead(P.stand, -1, { ...GEST.hip }); P.palm = { ...P.stand, spine: [5, 0, 0], R: h([-0.41, -0.16, 0.19], [-0.15, 1, 0.12], [-0.9, 0.1, 0.35], [-0.7, -0.7, -0.1]), gripR: 0.02 }; P.ear2 = { ...P.palm, spine: [10, -10, 3], neck: [6, 0, 4], head: [5, 0, 10] }; },
    svc1: (P) => { P.stand = lead(P.stand, 1, { spine: [6, 0, 0], neck: [4, 0, 0] }); P.lay = { ...P.stand, spine: [5, 0, 5], R: h([-0.545, 0.05, 0.47], [0.05, 0.99, -0.02], [-0.96, 0.05, -0.25], [-0.5, -0.8, -0.2]), gripR: 0.03, L: h([0.22, -0.48, 0.08], [-0.1, -1, 0.15], [-1, 0, 0], [0.5, 0, -0.9]), gripL: 0.5 };
      P.work = { ...P.stand, hips: [0, -0.06, 0.02], spine: [18, 0, 0], neck: [4, 0, 0], head: [6, 0, 0], R: h([-0.13, -0.3, 0.42], [0.1, 0, 1], [0.7, 0, 0], [-0.8, -0.5, 0]), L: h([0.13, -0.3, 0.42], [-0.1, 0, 1], [-0.7, 0, 0], [0.8, -0.5, 0]), gripR: 0.95, gripL: 0.95, fR: { p: [-0.18, 0.086, -0.06], yaw: -14 }, fL: { p: [0.18, 0.086, 0.12], yaw: 12 } }; },
    svc2: (P) => { P.carry = { ...lead(P.stand, 1), spine: [-4, 0, 0], neck: [3, 0, 0], head: [2, 0, 3], R: h([-0.12, -0.35, 0.24], [0.45, 0.02, 0.9], [0.15, 1, 0], [-0.8, -0.3, -0.4]), L: h([0.12, -0.35, 0.24], [-0.45, 0.02, 0.9], [-0.15, 1, 0], [0.8, -0.3, -0.4]), gripR: 0.2, gripL: 0.2 }; },
    svc3: (P) => { P.stand = lead(P.stand, -1, { spine: [15, 0, 0], neck: [4, 0, 0], head: [-6, 0, 0], ...LOW }); P.trim = { ...P.stand, spine: [6, -6, 0], neck: [-6, 0, 0], head: [-14, 0, 0], L: h([0.13, 0.34, 0.34], [-0.05, 0.75, 0.65], [-0.6, -0.2, -0.2], [0.8, -0.3, 0]), gripL: 0.7, R: h([-0.2, -0.2, 0.26], [0.6, 0.2, 0.7], [0, 1, 0], [-0.8, -0.5, 0]), gripR: 0.6 };
      P.lower = { ...P.stand, spine: [12, 0, 0], L: h([0.1, -0.22, 0.3], [-0.3, 0.1, 1], [-0.6, 0, -0.2], [0.8, -0.5, 0]), gripL: 0.7, R: h([-0.09, -0.27, 0.26], [0.7, 0, 0.5], [0, 0.6, -0.6], [-0.8, -0.5, 0]), gripR: 0.6 }; },
  };
  // what they carry: her stack of plates; his wick snips
  const PROPS = {
    svc2: (c) => { const pts = [[0, 0], [0.06, 0], [0.075, 0.008], [0.115, 0.018], [0.115, 0.022], [0, 0.014]].map(([r, y]) => new THREE.Vector2(r, y)), gs = [];
      for (let i = 0; i < 9; i++) { const g = new THREE.LatheGeometry(pts, 22); g.translate(Math.sin(i * 2.3) * 0.003, i * 0.0105, Math.cos(i * 1.7) * 0.003); gs.push(g); }
      const m = new THREE.Mesh(mergeGeometries(gs), std('#e6decb', { roughness: 0.35, side: THREE.DoubleSide })); gs.forEach(g => g.dispose()); m.position.set(0, -0.315, 0.31); m.rotation.x = 0.07; m.castShadow = true; c.bones.chest.add(m); },
    svc3: (c) => { const gs = [-1, 1].map(k => { const g = new THREE.BoxGeometry(0.007, 0.007, 0.2); g.rotateY(k * 0.13); g.translate(0, 0, 0.07); return g; }), g2 = new THREE.BoxGeometry(0.03, 0.024, 0.045); g2.translate(0, 0.012, 0.13); gs.push(g2);
      const m = new THREE.Mesh(mergeGeometries(gs), brass); gs.forEach(g => g.dispose()); m.castShadow = true; c.sockets.gripL.add(m); },
  };
  // nobody here is a fighter: the guard's bounce through the knees is for the Assay
  const calm = (a, d) => { a.def = { ...d, move: { ...(d.move || {}), bounce: 0.2 } }; };
  calm(an, CLERK);
  async function person(who) {
    let q = byWho.get(who); if (q) return q;
    const pc = join(await buildCharacterAsync(RING_CAST[who], { quality: (opts.quality ?? 1) * 0.56 }, 30));
    scene.add(pc.root); pc.root.visible = false; pc.root.add(blob());
    const pa = new Animator(pc, { scene }); pa.rig.ground = () => 0; pa.onStep = (sd, x, z, h) => { if (pc.root.visible) boot(h, Math.max(0, 0.6 - Math.hypot(x - c.root.position.x, z - c.root.position.z) * 0.07)); }; if (pa.cape) pa.cape.wind?.set(0, 0, 0);
    calm(pa, pc.def); pa.gait = an.gait; pa.altRate = 3.4;
    pc.expr?.ready([pc.def.rest || 'mask']);
    const P = posesFor(pc); OWN[who]?.(P); PROPS[who]?.(pc);
    P.clerk = P.clerk || { ...P.clasp, spine: [1, 0, 0], head: [-1, 0, 0] }; P.bow = { ...P.clerk, neck: [16, 0, 0], head: [18, 0, 0] };
    P.palm = P.palm || { ...P.stand, spine: [4, 0, 0], R: h([-0.16, -0.08, 0.42], [0, 0.2, 1], [0, 1, -0.2], [-0.7, -0.5, 0]), gripR: 0.02 };
    // everybody on planted feet stands to the height of their own legs; a hand that is on something stays where it was
    for (const k in P) { const q = P[k]; if (!q?.fR || !q.fL || q.fR.p[1] !== 0.086 || q.fL.p[1] !== 0.086 || q.hips[1] < -0.03) continue; const y = hipsUp(pc, q), d = y - q.hips[1]; q.hips = [q.hips[0], y, q.hips[2] || 0];
      if (/^(lay|trim|lower|ear2)$/.test(k)) for (const sd of 'RL') q[sd] = { ...q[sd], p: [q[sd].p[0], q[sd].p[1] - d, q[sd].p[2]] }; }
    q = { who, c: pc, an: pa, P, on: false, dir: {}, dirT: 0, eye: new THREE.Vector3(), biz: 3 + Math.random() * 4 }; people.push(q); byWho.set(who, q); return q;
  }
  const setPose = (q, pose) => { const free = pose === 'kneel', P = (free ? q.P.kneel1 || q.P.bowed1 : q.P[pose]) || q.P.stand; if (q.on && q.an.held) { q.an.prev = q.an.held; q.an.fade = 0; q.an.fadeDur = 0.45; }   /* down to a knee, and up from it, not a cut */
    q.an.alt = null; if (free) q.an.override = P; else { q.an.override = null; q.an.guard = P; q.an.pose = P; } q.an.force = true; if (!free) q.an.replant(); q.pose = pose; };
  // ---------------------------------------------------------------- staging (OURS): each line can direct the people in it
  // A direction is a short track, "face 1.5:other": the first from the start of the line, the next at a second and a half.
  // f the face, g the gesture, look where the head goes, iris where only the eyes go ('-' nothing). turn, walk, pose: the body.
  const TRACKS = new Map(), track = (v) => { let r = TRACKS.get(v); if (!r) { r = String(v).split(' ').map(x => { const k = x.indexOf(':'); return k < 0 ? [0, x] : [+x.slice(0, k), x.slice(k + 1)]; }); TRACKS.set(v, r); } return r; };
  const at = (v, u) => { if (v == null) return null; const r = track(v); let o = null; for (const [t0, x] of r) if (t0 <= u) o = x; return o === '-' ? null : o; };
  const me = { who: 'k', c, an, dir: {}, dirT: 0, eye: new THREE.Vector3(), on: true, talk: false };
  const body = (w) => w === 'k' || w === 'kael' ? me : byWho.get(w);
  const yawOf = (q) => q === me ? facing : q.c.root.rotation.y;
  const _hd = new THREE.Vector3(), _ev = new THREE.Vector3(), _eq = new THREE.Quaternion(), _ee = new THREE.Euler(0, 0, 0, 'YXZ');
  const headOf = (q, out) => q.c.bones.head.getWorldPosition(out).setY(out.y + 0.07);
  // a place to look: a person ('k' or an id), the floor, up at the window, out along the ring, the lamp across it, the pipe, his own hands
  function place(q, m, out) {
    const r = q.c.root.position, a = yawOf(q), s = Math.sin(a), k = Math.cos(a), o = body(m);
    if (o) { headOf(o, out); out.z += 0.5; return out; }   // cheated a little to the open side, so the look can be seen
    if (m === 'floor') return out.set(r.x + s * 1.7, 0.45, r.z + k * 1.7);
    if (m === 'up') return out.set(r.x + s * 2, 2.9, r.z + k * 2);
    if (m === 'sky') return out.set(r.x + s * 3, 0.9, r.z + k * 3);
    if (m === 'away') return out.set(r.x + 5 * (s >= 0 ? -0.4 : 0.4), 1.5, r.z + 3);
    if (m === 'left') return out.set(r.x - 3, 1.45, r.z + 1.6); if (m === 'right') return out.set(r.x + 3, 1.45, r.z + 1.6);
    if (m === 'lamp') return out.set(r.x + s * 3, 1.72, r.z + k * 3);
    if (m === 'hands') return out.set(r.x + s * 0.75, 1.02, r.z + k * 0.75);
    if (m === 'crates') return out.set(stallX + 0.1, 1.0, zB + 0.55);
    if (m === 'pipe') return out.set(svcOn ? wheelX(SEIZED - 1) : riserX, 1.3, zB + 0.2);
    if (m === 'wheel') return out.set(wheelX(SEIZED), 1.15, zB + 0.37);
    if (m === 'wick') return out.set(Lx1 - 1.3, 2.05, zB + 0.2);
    if (m === 'line') return out.set(r.x + 2.0 * s, 0.25, lineZ);
    return null;
  }
  // the irises: toward a point, as far as the lids let them; with none, straight ahead
  function irises(q, p, dt) {
    let yx = 0, py = 0;
    if (p) { const b = q.c.bones.head; b.getWorldQuaternion(_eq).invert(); headOf(q, _ev); _ev.subVectors(p, _ev).applyQuaternion(_eq); yx = Math.max(-0.5, Math.min(0.5, Math.atan2(_ev.x, Math.max(0.05, _ev.z)))); py = Math.max(-0.4, Math.min(0.35, Math.atan2(_ev.y, Math.hypot(_ev.x, _ev.z)))); }
    const k = Math.min(1, dt * 16); q.ex = (q.ex || 0) + (yx - (q.ex || 0)) * k; q.ey = (q.ey || 0) + (py - (q.ey || 0)) * k;
    _ee.set(-q.ey, q.ex, 0); for (const e of q.c.eyes) e.quaternion.setFromEuler(_ee);
  }
  const wrapA = (d) => Math.atan2(Math.sin(d), Math.cos(d));
  // walk to a place, turn to a bearing, take a gesture: what a direction asks of the body, a frame at a time
  function carry(q, dt) {
    const r = q.c.root.position, u = t - q.dirT, d = q.dir; let sp = 0;
    if (q.to && u >= (q.toT || 0)) { const dx = q.to[0] - r.x, dz = q.to[1] - r.z, l = Math.hypot(dx, dz);
      if (l < 0.05) { q.to = null; } else { sp = Math.min(q.pace || 1.15, l * 3 + 0.25); const st = Math.min(l, sp * dt); r.x += dx / l * st; r.z += dz / l * st; turnBy(q, Math.atan2(dx, dz), dt * 7); q.an.walk = q.an.walk || new THREE.Vector3(); q.an.walk.set(dx / l * sp, 0, dz / l * sp); } }
    else if (q.turn != null && u >= (q.turnT || 0)) turnBy(q, q.turn, dt * 4.5);
    if (q === me && G_RING) { if (q.an.speed !== sp) { q.an.speed = sp; if (!sp) q.an.walk?.set(0, 0, 0); } } else if (q !== me) { q.an.speed = sp; if (!sp) q.an.walk?.set(0, 0, 0); }
    let g = at(d.g, u);
    if (q !== me && !d.g && !q.talk && !q.an.override && !sp) { q.biz -= dt; if (q.biz < 0) { const L = BIZ[q.who] || []; if (q.biz < -1.9) q.biz = 5 + Math.random() * 6; else { q.bizG = q.bizG || L[Math.floor(Math.random() * L.length)]; g = q.bizG; } } else q.bizG = null; }
    q.an.alt = g && !q.an.override ? GEST[g] || q.P?.[g] || null : null;
  }
  const turnBy = (q, a, k) => { const y = yawOf(q) + wrapA(a - yawOf(q)) * Math.min(1, k); q.c.root.rotation.y = y; if (q === me) facing = y; };
  // the landing has three lamps of its own; three of the ring's go out while he is on it (they do not reach). The number of lights
  // stays the same, so stepping over the line does not rebuild every material in the hub
  const lit = () => { land.visible = svcOn; for (let i = 0; i < 3; i++) tealLights[i].visible = !svcOn; };
  let G_RING = false;   // true while a night on the ring is playing: then he is directed too
  // ---- the shot: on one face, on two people, or on a thing. az is the bearing the camera stands at from it (degrees, 0 the open side)
  let shot = null, shotT = 0, cut = false; const aimAt = new THREE.Vector3();
  function frame(p, a) {
    const S = shot, tall = camera.aspect < 1, push = 1 - 0.05 * Math.min(1, (t - shotT) / 7); let az, d, fx = 0, y = 0;
    if (S.pt) { aimAt.set(...S.pt); az = S.az ?? 0; d = (S.d ?? 1.8) * push; y = S.up ?? 0.4; a.copy(aimAt); }
    else if (S.on === 'two' || S.on === 'wide') {
      let x0_ = pos.x, x1_ = pos.x, zz = pos.z, m = 1; for (const q of people) { const r = q.c.root.position; if (q.on && (S.on === 'wide' || Math.abs(r.x - pos.x) < 3.3)) { x0_ = Math.min(x0_, r.x); x1_ = Math.max(x1_, r.x); zz = Math.max(zz, r.z); m++; } }
      if (S.on === 'wide') { d = S.d ?? 4.3; if (tall) d = Math.max(d, 6.6 - zz); d = Math.min(6.6, Math.max(d, ((x1_ - x0_) / 2 + 0.55) / (Math.tan(camera.fov / 114.6) * camera.aspect) + 0.3));   /* far enough back that the one at each end is whole */ a.set(S.x ?? (x0_ + x1_) / 2, 1.0, zz - 0.3); y = 0.65; }
      else { d = Math.max(S.d ?? 2.3, (x1_ - x0_) * (tall ? 2.6 : 1.05) + 1.1); a.set((x0_ + x1_) / 2, 1.33 + Math.max(0, 2.2 - d) * 0.2, (zz + pos.z) / 2); y = 0.2; }
      az = S.az ?? 0; d *= push;
    } else {
      const q = body(S.on) || me, f = wrapA(q.turn ?? yawOf(q)) * 57.3; headOf(q, aimAt); a.copy(aimAt);
      az = S.az ?? (Math.abs(f) <= 40 ? f * 0.3 : Math.sign(f) * (Math.abs(f) - 46)); d = (S.d ?? 1.5) * push; y = S.up ?? 0.02; fx = Math.sin((f - az) / 57.3) * 0.1 * d;
      a.y -= 0.085 * d; if (tall) fx *= 0.4;
    }
    const r = az / 57.3, s = Math.sin(r), k = Math.cos(r); a.x += k * fx; a.z -= s * fx;
    p.set(a.x + s * d - k * fx * 0.6, a.y + y, a.z + k * d);
    const L = svcOn; p.x = Math.max((L ? Lx0 : xR + 0.3) + 0.3, Math.min((L ? Lx1 : x1) - 0.3, p.x)); p.z = Math.max(zB + 0.45, p.z);
  }
  const hub = {
    scene, camera, clerk: c, anim: an, spots: SPOTS,
    get near() { return near; }, get mode() { return mode; },
    // into the room at the desk, as before; walking starts on the first press
    enter(at) {
      mode = 'desk'; want = 0; lean = 0; vel.set(0, 0, 0); near = null; if (wallF) wallF.visible = true; svcOn = false; lit();   // the landing's lamps cost every pixel of the room, and it cannot be seen from here
       hub.castClear(); hub.stall(false); if (bowed) hub.bow(false);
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
    speak(who, text, dir) {
      if (!text) { for (const q of people) q.talk = false; clerkTalk = false; return; }   // the words are over: the mouth shuts, the face stays till the next line
      const k = who === 'kael' || !who, s = k ? me : byWho.get(who);
      for (const q of people) { q.talk = false; hub.direct(q.who, dir?.p?.[q.who] || (q === s ? dir : null), q === s ? faceFor(text) : null); }
      clerkTalk = who === 'kael'; hub.direct('k', dir?.k || (k ? dir : null), k ? faceFor(text) : null);
      if (!k && s) s.talk = true;
    },
    // direct one of them for this line; with nothing given they go back to the face they rest in, and keep looking where they looked
    direct(w, d, face) {
      const q = body(w); if (!q || !q.on) return; const old = q.dir; q.dirT = t;
      q.dir = { f: d?.f ?? face ?? null, g: d?.g ?? null, look: d && 'look' in d ? d.look : at(old.look, 1e9) ?? (old.look != null ? '-' : null), iris: d?.iris ?? null };
      if (d?.turn != null) { q.turn = d.turn * Math.PI / 180; q.turnT = d.turnT || 0; }
      if (d?.walk) { const b = hub.base || [0, 0]; q.to = [b[0] + d.walk[0], b[1] + d.walk[1]]; q.toT = d.walk[2] || 0; q.pace = d.pace; }
      if (d?.pose && q !== me) setPose(q, d.pose);
    },
    // while a night on the ring plays he is directed as well (his eyes are the Accredited's: front). base: where it is played
    era: 3,   // which of the three years he is remembering: her lamp is out in the last of them
    begin(base, era = 3) { hub.era = era; if (mode === 'desk') mode = 'walk'; an.guard = WALK; G_RING = true; hub.base = base; me.dir = {}; me.turn = null; me.to = null; me.on = true; },
    // cut to a shot, or let the camera go back to walking with him
    shot(s) { if (!s) { if (shot) { shot = null; cut = true; } return; } s = typeof s === 'string' ? { on: s } : s; const same = shot && shot.on === s.on && shot.az === s.az && shot.d === s.d && !s.pt; shot = s; if (!same) { cut = true; shotT = t; } },
    ungloved(v) { for (const m of c.meshes) if (/^hand/.test(m.name)) m.material = v ? c.mat.palm || c.mat.skin : c.mat.glove; },
    gone(id) { const q = byWho.get(id); if (q) { q.on = false; q.c.root.visible = false; } },
    // ---- the nights he remembers: who stands where (see ring.js), and what the set does
    async cast(list, base) {
      for (const e of list) {
        const q = await person(e.who), r = q.c.root;
        const x = e.x ?? base[0] + (e.dx || 0), z = e.z ?? (e.on === 'line' ? lineZ : base[1] + (e.dz || 0));
        r.position.set(x, 0, z); r.rotation.y = e.face === 'kael' ? Math.atan2(pos.x - x, pos.z - z) : FACE[e.face] ?? e.face ?? 0;
        q.on = false; setPose(q, e.pose || 'stand'); q.dir = { look: e.look ?? null }; q.dirT = t; q.turn = null; q.to = null; q.eyes = e.eyes || (e.face === 'kael' ? 'kael' : null); q.home = e.pose || 'stand';
        r.visible = true; q.on = true; q.an.prev = null; q.an.alt = null; q.an.altW = 0; q.an.speed = 0; q.an.replant(); q.an.update(0.016);
      }
    },
    castClear() { for (const q of people) { q.on = false; q.c.root.visible = false; q.talk = false; q.dir = {}; } hub.rest(); },
    rest() { G_RING = false; talkAt = null; clerkFace = null; clerkTalk = false; me.dir = {}; me.turn = null; me.to = null; an.alt = null; an.speed = 0; an.walk?.set(0, 0, 0); hub.ungloved(false); hub.shot(null); },
    castPose(re, pose) { for (const q of people) if (q.on && re.test(q.who)) setPose(q, pose ?? q.home); },
    who(id) { return byWho.get(id); },
    // frame him with somebody (or nobody: back to the walking camera)
    talk(who) { const q = who && byWho.get(who); talkAt = q && q.on ? q.c.root.position : who === true ? pos : null; },
    face(f) { facing = f; c.root.rotation.y = f; an.replant(); },
    faceTo(who) { const q = byWho.get(who); if (q) hub.face(Math.atan2(q.c.root.position.x - pos.x, q.c.root.position.z - pos.z)); },
    bow(v) { bowed = v; an.guard = v ? { ...WALK, neck: [16, 0, 0], head: [18, 0, 0] } : WALK; an.force = true; },
    behind(v) { an.guard = v ? { ...WALK, ...GEST.behind } : WALK; an.force = true; },
    palm(v) { an.guard = v ? { ...WALK, spine: [4, 0, 0], L: h([0.36, -0.12, 0.4], [0.1, 1, 0.12], [0.8, 0.1, 0.5], [0.7, -0.7, -0.1]), gripL: 0.02 } : WALK; an.force = true; },
    bell(k) { bellN = k; bellT = 0.001; },
    stall(open) { shutter.visible = !open; greens.visible = !!open; stall.lamp.intensity = open ? 5.5 : 0; },
    wheel(a, needle) { wheels[SEIZED].rotation.z = a; if (needle != null) land.needle.rotation.z = needle; },
    // through the door no clerk uses, and back
    go(where) { if (where === 'land') pos.set(Lx0 + 3.3, 0, -0.9); else pos.set(SVC_X, 0, -1.3); svcOn = where === 'land'; lit(); vel.set(0, 0, 0); facing = where === 'land' ? Math.PI / 2 : 0; c.root.rotation.y = facing; an.replant(); an.force = true; near = null; wantCam(camPos, camAt); camera.position.copy(camPos); camera.lookAt(camAt); },
    get inLand() { return svcOn; },
    place(x, z) { pos.set(x, 0, z); an.replant(); }, riserX, stallX,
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
        if (cut) { cut = false; camPos.copy(tmpP); camAt.copy(tmpA); } else { camPos.lerp(tmpP, shot ? k * 0.7 : k); camAt.lerp(tmpA, shot ? k * 0.7 : k); }
        camera.position.copy(camPos); camera.position.y += Math.sin(t * 0.33) * 0.01; camera.lookAt(camAt);
      }
      const fz = shot && camPos.z < farZ - 0.1; far.visible = !!fz && !svcOn; farL.visible = !!fz && !!svcOn;   /* (three draws whatever is not exactly false: a null here drew the far wall all night) */
      aldaneLit.visible = G_RING && hub.era < 3; haloMat.opacity = 0.42 + Math.sin(t * 1.7) * 0.02 + Math.sin(t * 4.3) * 0.012;
      if (pos.x > xR) { const U = ringFloor.userData.u.uWho.value; let n = 0; U[n++].set(pos.x, pos.z, headOf(me, _hd).y + 0.12, 2); for (const q of people) if (q.on && n < 4) { headOf(q, _hd); U[n++].set(_hd.x, _hd.z, _hd.y + 0.12, 1); } while (n < 4) U[n++].z = 0; }
      if (G_RING) { carry(me, dt); const u = t - me.dirT, l = at(me.dir.look, u); an.look = l ? place(me, l, me.eye) : null; }
      an.update(dt);
      if (G_RING) { const i = at(me.dir.iris, t - me.dirT); irises(me, i ? place(me, i, _hd) : an.look, dt); clerkFace = at(me.dir.f, t - me.dirT); } else irises(me, null, dt);
      c.expr?.update(dt, clerkFace || (bowed ? 'lowered' : 'mask'), clerkTalk);
      for (const q of people) if (q.on) {
        carry(q, dt); const u = t - q.dirT, l = q.dir.look != null ? at(q.dir.look, u) : null;
        q.an.look = q.dir.look != null ? (l ? place(q, l, q.eye) : null) : ringEyes(q, t);
        q.an.update(dt);
        const i = at(q.dir.iris, u); irises(q, i ? place(q, i, _hd) : q.an.look, dt);
        q.c.expr?.update(dt, at(q.dir.f, u) || q.c.def.rest || 'mask', !!q.talk);
      }
      if (bellT > 0) { bellT += dt; const k = Math.max(0, 1 - bellT / (1.4 + bellN * 0.6)); bell.rotation.z = Math.sin(bellT * 9) * 0.35 * k; if (k <= 0) { bellT = 0; bell.rotation.z = 0; } }
      // the one fill light goes with him; for a close shot it comes round to the camera's side of the face
      if (shot && shot.on !== 'wide' && !shot.pt) { const k = Math.min(1, dt * 6), dx = camPos.x - camAt.x, dz = camPos.z - camAt.z, l = Math.hypot(dx, dz) || 1; ringFill.position.x += (camAt.x + dx / l * 2.1 + dz / l * 1.1 - ringFill.position.x) * k; ringFill.position.z += (camAt.z + dz / l * 2.1 - dx / l * 1.1 - ringFill.position.z) * k; ringFill.position.y += (2.05 - ringFill.position.y) * k; ringFill.intensity += ((svcOn ? 7 : 6.5) - ringFill.intensity) * k; }
      else if (pos.x < xR && mode === 'walk') { ringFill.position.set(pos.x + 0.7, 1.95, Math.min(2.9, pos.z + 2.0)); ringFill.color.set('#ffc48c'); ringFill.intensity = 2.2; }   // in his room, away from the lamp: enough of its light come round to see his face by
      else { ringFill.position.set(Math.max(x0 + 1.4, Math.min(pos.x + 0.5, pos.x > Lx0 - 2 ? Lx1 : x1 - 1.6)), 2.7, 2.6); ringFill.color.set('#fff0dc'); ringFill.intensity = mode === 'walk' ? 5.0 : 3.4; }
      const f = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 27.3) * 0.03 + Math.sin(t * 5.1) * 0.04;
      lampLight.intensity = 2.6 * f; lampHalo.material.opacity = 0.5 * f; key.intensity = 16 * f; flame.scale.y = 1.9 * (0.94 + (f - 1) * 1.5);
      const p = motes.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { p[i] += Math.sin(t * 0.4 + i) * dt * 0.01; p[i + 1] += dt * 0.012; if (p[i + 1] > 2.1) p[i + 1] = 0.9; }
      motes.geometry.attributes.position.needsUpdate = true;
    },
  };
  mirror(renderer, ring, ringFloor, REF);   // the wall as the floor will show it: taken once
  return hub;
}
