// The vent stack, climbed: day thirty-one. Canon: the keeper's stair goes up it in three turns of twelve
// metres, with a platform at each turn; on the crown is a collar worn bright where the Assayers stand their
// boots to charge them, and a chain across the edge. A slate tag is wired to the rail of the first turn
// (CHECKED, a date, K.D.) and a gilt plate is riveted at the second (DRAWN FROM RISER NINE).
// How the platforms and the crown are built is ours.
import * as THREE from 'three';
import { makeMaterial, wearState } from '../render/materials.js';
import { bakeStill } from './surfaces.js';
import { watcherTexture } from './props.js';

export const STACK = { x: 70, z: -90, turn: 3.6, crown: 5.0, edge: 5.6 };   /* well outside the valley, like the keep */

const wear = wearState(); wear.uDirt.value = 0.3; wear.uSoot.value = 0.2; wear.uScratch.value = 0.3;
const plain = wearState(); plain.uDirt.value = 0.35; plain.uSoot.value = 0.25; plain.uScratch.value = 0;
const M = {
  white: makeMaterial('plate', { color: '#eee9dc', rough: 0.5 }, wear),
  iron: makeMaterial('steel', { color: '#4b4a47', rough: 0.55 }, plain),
  deck: makeMaterial('steel', { color: '#6a6964', rough: 0.75 }, plain),
  gilt: makeMaterial('gilt', {}, wear),
  bronze: makeMaterial('bronze', { color: '#c9a064', rough: 0.25 }, wearState()),
  dark: makeMaterial('dark', {}, wear),
  rust: makeMaterial('steel', { color: '#a8482a', rough: 0.8 }, wear),
  slate: makeMaterial('plate', { color: '#3a3d42', rough: 0.9, clearcoat: 0 }, wear),
};
// what is underfoot: plates of trodden iron, riveted, rusted where the rain lies along the seams, worn pale by one pair of boots going
// from the stair to the stair every nine days (the words: CHECKED, K.D.). Painted once, when he first goes up.
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
function plates(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const stain = (g, x, y, r, rgb, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
const steel = ['#8b8a83', '#827f77', '#918d82', '#7a7a76'];
function deckTexture() { return plates(1024, 928, (g, W, H) => {   /* 8.6 by 7.8 metres */
  const m = W / 8.6, cols = 5, rows = 4, cw = W / cols, rh = H / rows;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const x = c * cw, y = r * rh; g.fillStyle = steel[Math.floor(rnd() * 4)]; g.fillRect(x, y, cw, rh);
    g.lineWidth = 2.2; for (let j = 0; j < 11; j++) for (let i = 0; i < 9; i++) { const u = x + 20 + i * (cw - 40) / 8, v = y + 20 + j * (rh - 40) / 10, d = (i + j) % 2 ? 1 : -1; g.strokeStyle = 'rgba(38,36,34,.34)'; g.beginPath(); g.moveTo(u - 5, v + 5 * d + 1.5); g.lineTo(u + 5, v - 5 * d + 1.5); g.stroke(); g.strokeStyle = 'rgba(232,226,208,.4)'; g.beginPath(); g.moveTo(u - 5, v + 5 * d); g.lineTo(u + 5, v - 5 * d); g.stroke(); } }
  for (let i = 0; i < 26; i++) stain(g, Math.round(rnd() * cols) * cw + rnd() * 20 - 10, rnd() * H, 18 + rnd() * 46, '128,66,30', 0.16 + rnd() * 0.2);
  for (let i = 0; i < 14; i++) stain(g, rnd() * W, rnd() * H, 26 + rnd() * 70, '34,30,28', 0.1 + rnd() * 0.12);
  const X = (x) => (x + 4.3) * m, Z = (z) => (z + 3.5) * m; g.lineCap = 'round';   /* the way he goes: off the one stair, by the rail, and on to the other */
  for (const [lw, a] of [[96, 0.09], [64, 0.1], [34, 0.12]]) { g.strokeStyle = `rgba(240,232,212,${a})`; g.lineWidth = lw; g.beginPath(); g.moveTo(X(-4.3), Z(2.3)); g.bezierCurveTo(X(-1.5), Z(2.9), X(1.5), Z(2.9), X(4.3), Z(2.2)); g.stroke(); }
  for (let c = 0; c <= cols; c++) { g.fillStyle = '#3b3835'; g.fillRect(c * cw - 3, 0, 6, H); } for (let r = 0; r <= rows; r++) { g.fillStyle = '#3b3835'; g.fillRect(0, r * rh - 3, W, 6); }
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) for (const [u, v] of [[11, 11], [cw - 11, 11], [11, rh - 11], [cw - 11, rh - 11], [cw / 2, 11], [cw / 2, rh - 11], [11, rh / 2], [cw - 11, rh / 2]]) { g.fillStyle = 'rgba(30,26,24,.55)'; g.beginPath(); g.arc(c * cw + u + 1, r * rh + v + 1.5, 5, 0, 7); g.fill(); g.fillStyle = '#b1aa99'; g.beginPath(); g.arc(c * cw + u, r * rh + v, 3.6, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(196,146,52,.8)'; g.lineWidth = 9; g.strokeRect(20, 20, W - 40, H - 40);   /* the count's gilt line round the edge of it, mostly walked off */
  g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 60; i++) { const s = rnd() < 0.5; g.fillStyle = 'rgba(128,124,114,.85)'; const t = rnd(); g.fillRect(s ? t * W : rnd() < 0.5 ? 12 : W - 28, s ? (rnd() < 0.5 ? 12 : H - 28) : t * H, 5 + rnd() * 16, 5 + rnd() * 16); }
}); }
function crownTexture() { return plates(1024, 1024, (g, W) => {   /* eleven metres across: cream plates in two rings about the mouth */
  const o = W / 2, m = W / 11.7; g.fillStyle = '#e4dccb'; g.fillRect(0, 0, W, W); g.translate(o, o);
  for (let k = 0; k < 16; k++) for (const [r0, r1] of [[1.7, 3.75], [3.75, 5.9]]) { g.fillStyle = ['rgba(120,106,82,.12)', 'rgba(255,250,236,.3)', 'rgba(150,140,120,.1)', 'rgba(120,106,82,.04)'][Math.floor(rnd() * 4)]; const a = (k + (r0 > 2 ? 0.5 : 0)) / 16 * 6.2832; g.beginPath(); g.arc(0, 0, r1 * m, a, a + 0.3927); g.arc(0, 0, r0 * m, a + 0.3927, a, true); g.fill(); }
  g.strokeStyle = 'rgba(82,72,58,.75)'; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, 3.75 * m, 0, 7); g.stroke();
  for (let k = 0; k < 16; k++) for (const [r0, r1, s] of [[1.7, 3.75, 0], [3.75, 5.9, 0.5]]) { const a = (k + s) / 16 * 6.2832, c = Math.cos(a), q = Math.sin(a); g.beginPath(); g.moveTo(c * r0 * m, q * r0 * m); g.lineTo(c * r1 * m, q * r1 * m); g.stroke();
    for (const r of [r0 + 0.25, (r0 + r1) / 2, r1 - 0.25]) for (const d of [-9, 9]) { const x = c * r * m - q * d, y = q * r * m + c * d; g.fillStyle = 'rgba(70,60,48,.5)'; g.beginPath(); g.arc(x + 1, y + 1, 3.6, 0, 7); g.fill(); g.fillStyle = '#c39b4e'; g.beginPath(); g.arc(x, y, 2.7, 0, 7); g.fill(); } }
  for (let i = 0; i < 40; i++) { const a = rnd() * 7, c = Math.cos(a), q = Math.sin(a); g.save(); g.rotate(a); const l = (0.5 + rnd() * 1.5) * m, y = g.createLinearGradient(1.75 * m, 0, 1.75 * m + l, 0); y.addColorStop(0, 'rgba(46,40,34,.34)'); y.addColorStop(1, 'rgba(46,40,34,0)'); g.fillStyle = y; g.fillRect(1.75 * m, -5 - rnd() * 8, l, 10 + rnd() * 14); g.restore(); }   /* soot, out of the mouth and away */
  for (let i = 0; i < 9; i++) { const a = rnd() * 7, r = (3.4 + rnd() * 2) * m; stain(g, Math.cos(a) * r, Math.sin(a) * r, 24 + rnd() * 40, '140,84,44', 0.14 + rnd() * 0.14); }
  for (const [r, a] of [[1.5, 0.2], [1.0, 0.24]]) stain(g, 0, 3.0 * m, r * m, '255,252,240', a);   /* and trodden clean about the collar */
}); }
// a cloth on a rail or a wall that moves in the wind: at = where it hangs from, down it hangs, and lifts most at its foot
function cloth(w, h, mat) { const g = new THREE.PlaneGeometry(w, h, 4, 5); g.translate(0, -h / 2, 0); const m = new THREE.Mesh(g, mat), p0 = g.attributes.position.array.slice(); m.castShadow = true;
  m.userData.blow = (t, k) => { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const v = -p0[i + 1] / h; p[i + 2] = p0[i + 2] + (Math.sin(t * 2.3 + v * 3 + p0[i] * 3 + k) * 0.07 + 0.05) * v; } g.attributes.position.needsUpdate = true; }; return m; }
const box = (w, h, d, m, x, y, z, g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
function words(lines, o = {}) {
  const w = o.w || 1024, h = o.h || 288, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = o.bg || '#2d2a24'; g.fillRect(0, 0, w, h); g.fillStyle = o.ink || '#d4b06a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.border) { g.strokeStyle = o.ink || '#d4b06a'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); }
  lines.forEach(([t, px], i) => { g.font = `${o.style || '600'} ${px}px Georgia, serif`; g.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * (o.lh || 70)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildStackSet() {
  const group = new THREE.Group(); group.position.set(STACK.x, 0, STACK.z); group.visible = false;
  // what is under it is the valley itself (ford.js, vista)
  // ---- a turn of the stair: a platform against the stack
  const turn = new THREE.Group(); group.add(turn);
  const SZ = -6.7, SR = 3.2;   /* the stack behind the platform */
  { const s = new THREE.Mesh(new THREE.CylinderGeometry(SR, SR, 90, 32, 1, true), M.white); s.position.set(0, -5, SZ); s.castShadow = s.receiveShadow = true; turn.add(s);
    for (let k = -4; k < 12; k++) { const b = new THREE.Mesh(new THREE.TorusGeometry(SR + 0.03, 0.09, 6, 40), M.gilt); b.rotation.x = Math.PI / 2; b.position.set(0, -0.6 + k * 2.6, SZ); turn.add(b); } }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 7.8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, metalness: 0.12 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.002, 0.4); floor.receiveShadow = true; turn.add(floor);
  box(8.6, 0.24, 7.8, M.deck, 0, -0.121, 0.4, turn); box(8.7, 0.3, 0.07, M.iron, 0, -0.12, 4.33, turn); box(8.7, 0.05, 0.09, M.gilt, 0, 0.02, 4.34, turn);
  for (const s of [-1, 1]) { box(0.3, 3.2, 0.3, M.iron, s * 4.0, -1.8, 4.0, turn); const br = box(0.16, 0.16, 9.5, M.iron, s * 3.0, -2.6, 0.2, turn); br.rotation.x = 0.5; }
  /* the rail: the south edge whole, the sides open where the stair comes on and goes off */
  const post = (x, z) => box(0.08, 1.05, 0.08, M.iron, x, 0.52, z, turn);
  for (let x = -4.2; x <= 4.21; x += 1.2) post(x, 4.2);
  box(8.5, 0.07, 0.07, M.iron, 0, 1.05, 4.2, turn); box(8.5, 0.05, 0.05, M.iron, 0, 0.55, 4.2, turn);
  for (const s of [-1, 1]) { for (const z of [4.2, 3.0, -2.2, -3.4]) post(s * 4.2, z); for (const [z0, z1] of [[3.0, 4.2], [-3.4, -2.2]]) { box(0.07, 0.07, z1 - z0, M.iron, s * 4.2, 1.05, (z0 + z1) / 2, turn); box(0.05, 0.05, z1 - z0, M.iron, s * 4.2, 0.55, (z0 + z1) / 2, turn); } }
  /* the keeper's stair: up on the east side, down on the west */
  for (let k = 0; k < 16; k++) { box(1.5, 0.08, 0.36, M.deck, 5.05, 0.25 * (k + 1), 2.4 - k * 0.36, turn); box(1.5, 0.08, 0.36, M.deck, -5.05, -0.25 * (k + 1), 2.4 - k * 0.36, turn); }
  for (const s of [-1, 1]) { const r = box(0.07, 0.07, 6.9, M.iron, s * 5.8, s * 2.0 + 1.05, -0.3, turn); r.rotation.x = s * 0.607; const st = box(0.1, 0.22, 6.9, M.iron, s * 5.8, s * 2.0 - 0.05, -0.3, turn); st.rotation.x = s * 0.607; }
  for (const s of [-1, 1]) for (let k = 0; k < 16; k += 3) box(0.05, 1.05, 0.05, M.iron, s * 5.8, s * 0.25 * (k + 1) + 0.5, 2.4 - k * 0.36, turn);
  /* the tag (first turn) and the plate (second) */
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ map: words([['CHECKED', 74], ['K.D.', 86]], { w: 512, h: 340, bg: '#3a3d42', ink: '#dfe3e6', lh: 110, style: 'italic 500' }), roughness: 0.9, side: THREE.DoubleSide }));
  tag.position.set(-1.6, 0.86, 4.14); tag.rotation.set(0.12, Math.PI, 0.06); turn.add(tag);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), new THREE.MeshStandardMaterial({ map: words([['DRAWN FROM RISER NINE', 62]], { border: true }), metalness: 0.6, roughness: 0.45 }));
  plate.position.set(0, 1.62, SZ + SR + 0.02); turn.add(plate);
  // ---- the crown
  const crown = new THREE.Group(); group.add(crown); const top = new THREE.Mesh(new THREE.CircleGeometry(STACK.edge + 0.2, 48), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0.05 }));
  { const cap = new THREE.Mesh(new THREE.CylinderGeometry(STACK.edge + 0.25, 4.4, 1.6, 40), M.white); cap.position.y = -0.8; cap.castShadow = cap.receiveShadow = true; crown.add(cap); top.rotation.x = -Math.PI / 2; top.position.y = 0.004; top.receiveShadow = true; crown.add(top);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.9, 60, 32, 1, true), M.white); s.position.y = -31.5; crown.add(s);
    for (let k = 0; k < 8; k++) { const b = new THREE.Mesh(new THREE.TorusGeometry(3.66, 0.1, 6, 40), M.gilt); b.rotation.x = Math.PI / 2; b.position.y = -2.4 - k * 2.6; crown.add(b); }
    const lip = new THREE.Mesh(new THREE.TorusGeometry(STACK.edge + 0.2, 0.09, 6, 48), M.gilt); lip.rotation.x = Math.PI / 2; lip.position.y = -0.02; crown.add(lip);
    /* the mouth: a grille over the dark */
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.7, 32), M.dark); mouth.rotation.x = -Math.PI / 2; mouth.position.y = 0.012; crown.add(mouth);
    for (let k = -3; k <= 3; k++) { const l = Math.sqrt(1.7 * 1.7 - (k * 0.48) ** 2) * 2; box(0.08, 0.05, l, M.iron, k * 0.48, 0.03, 0, crown); box(l, 0.05, 0.08, M.iron, 0, 0.03, k * 0.48, crown); }
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.07, 6, 36), M.iron); rim.rotation.x = Math.PI / 2; rim.position.y = 0.04; crown.add(rim); }
  /* the collar, worn bright where a hundred Assayers have stood their heels */
  const collar = new THREE.Group(); collar.position.set(0, 0, 3.0); crown.add(collar);
  { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.08, 28), M.iron); a.position.y = 0.04; a.receiveShadow = true; collar.add(a);
    const b = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 32), M.bronze); b.rotation.x = Math.PI / 2; b.position.y = 0.09; collar.add(b);
    for (const x of [-0.13, 0.13]) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), M.bronze); h.rotation.x = -Math.PI / 2; h.scale.y = 1.7; h.position.set(x, 0.083, 0); collar.add(h); } }
  /* the chain across the edge until the boots are live */
  const chain = new THREE.Group(); crown.add(chain);
  { const c = new THREE.Mesh(new THREE.TorusGeometry(STACK.crown + 0.3, 0.035, 5, 64), M.rust); c.rotation.x = Math.PI / 2; c.position.y = 0.78; chain.add(c);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; box(0.07, 0.8, 0.07, M.iron, Math.sin(a) * (STACK.crown + 0.3), 0.4, Math.cos(a) * (STACK.crown + 0.3), chain); } }
  const glow = new THREE.PointLight('#5fd0ff', 0, 16, 1.6); glow.position.set(0, 1.2, 3.0); crown.add(glow);
  bakeStill(turn, [tag, plate, floor]); bakeStill(crown, [chain, collar, top]); bakeStill(chain); bakeStill(collar);
  // What is on each turn, and whose it is (OURS). The first is Teal's: their cloth on the rail, and two pickets' things in the corners. The second is the dais's:
  // the Watcher's cloth down the face of the stack and the Warden's post. Up both of them, and out at the top, the one pipe. All of it is outside where they fight
  const own = {}, blows = []; for (const m of [floor, top]) m.material.map = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 1, height: 1 }));   /* a blank until then, so nothing is compiled again */
  function dress() {
    if (own.up) return; floor.material.map = deckTexture(); floor.material.needsUpdate = true; top.material.map = crownTexture(); top.material.needsUpdate = true;
    const mk = (geo, m, x, y, z, g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, flat = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    const wood = flat('#7d5a37', 0.85), dark = flat('#4d3623', 0.9), teal = new THREE.MeshStandardMaterial({ color: '#2f8d86', roughness: 0.85, side: THREE.DoubleSide }), wool = flat('#6d675a', 1), glass = new THREE.MeshStandardMaterial({ color: '#ffe3a6', emissive: '#ffcf7a', emissiveIntensity: 1.6, roughness: 0.4 });
    const up = own.up = new THREE.Group(), one = own.one = new THREE.Group(), two = own.two = new THREE.Group(), end = own.end = new THREE.Group(); turn.add(up, one, two); crown.add(end);
    { const px = 2.15, pz = SZ + 2.95; mk(new THREE.CylinderGeometry(0.21, 0.21, 40, 14), M.rust, px, 4, pz, up);   /* the riser: up the face of it, in clamps, with a wheel and a dial at the height of a man */
      for (let y = -12; y < 20; y += 2.6) { const c = mk(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 14), M.bronze, px, y + 0.9, pz, up); c.castShadow = false; box(0.5, 0.1, 0.36, M.iron, px - 0.12, y + 0.9, pz - 0.2, up); }
      const w = mk(new THREE.TorusGeometry(0.27, 0.03, 8, 24), M.bronze, px, 1.05, pz + 0.38, up); w.castShadow = false; for (const a of [0, 1.05, 2.1]) { const q = box(0.52, 0.025, 0.025, M.bronze, px, 1.05, pz + 0.38, up); q.rotation.z = a; } mk(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8), M.iron, px, 1.05, pz + 0.26, up).rotation.x = Math.PI / 2;
      mk(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20), M.bronze, px, 1.72, pz + 0.24, up).rotation.x = Math.PI / 2; const f = mk(new THREE.CircleGeometry(0.13, 20), flat('#efe6d0', 0.6), px, 1.72, pz + 0.285, up); f.castShadow = false; box(0.016, 0.11, 0.01, M.dark, px + 0.03, 1.75, pz + 0.295, up).rotation.z = -0.6; }
    for (const s of [-1, 1]) { mk(new THREE.CylinderGeometry(0.035, 0.05, 2.5, 8), M.iron, s * 4.05, 1.25, -3.3, up); mk(new THREE.SphereGeometry(0.15, 14, 10), glass, s * 4.05, 2.58, -3.3, up).castShadow = false; mk(new THREE.ConeGeometry(0.24, 0.16, 12), M.dark, s * 4.05, 2.78, -3.3, up); }   /* its own lamps, at the back corners */
    for (let k = -3; k <= 3; k++) box(0.09, 0.28, 0.2, M.iron, k * 1.3, -0.38, 4.22, up);   /* brackets under the front of it */
    // the first turn
    for (const [x, w] of [[-2.9, 1.1], [0.55, 1.1], [3.0, 1.0]]) { const c = cloth(w, 0.74, teal); c.position.set(x, 1.0, 4.27); one.add(c); blows.push([c, one, x]); }
    const crate = (x, z, r, s, g) => { const c = new THREE.Group(); box(s, s * 0.72, s * 0.8, wood, 0, s * 0.36, 0, c); for (const q of [-1, 1]) { box(s * 1.04, 0.05, s * 0.84, dark, 0, s * 0.36 + q * s * 0.27, 0, c); } c.position.set(x, 0, z); c.rotation.y = r; g.add(c); return c; };
    crate(-3.72, -2.75, 0.2, 0.66, one); crate(-3.05, -3.05, -0.25, 0.5, one); mk(new THREE.CylinderGeometry(0.13, 0.13, 0.72, 12), wool, -3.72, 0.6, -2.72, one).rotation.set(0, 0.2, Math.PI / 2); mk(new THREE.CylinderGeometry(0.135, 0.135, 0.06, 12), teal, -3.55, 0.6, -2.75, one).rotation.set(0, 0.2, Math.PI / 2);
    { const b = [3.55, -2.85]; mk(new THREE.CylinderGeometry(0.3, 0.2, 0.3, 12, 1, true), new THREE.MeshStandardMaterial({ color: '#35302c', roughness: 0.8, metalness: 0.4, side: THREE.DoubleSide }), b[0], 0.5, b[1], one); mk(new THREE.CylinderGeometry(0.27, 0.2, 0.08, 12), new THREE.MeshStandardMaterial({ color: '#5a2413', emissive: '#ff6a1e', emissiveIntensity: 0.9, roughness: 1 }), b[0], 0.56, b[1], one); for (const a of [0.4, 2.5, 4.6]) { const l = mk(new THREE.CylinderGeometry(0.022, 0.022, 0.55, 6), M.iron, b[0] + Math.sin(a) * 0.23, 0.25, b[1] + Math.cos(a) * 0.23, one); l.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); } }   /* their pot of coals, for the wind */
    for (const [x, l] of [[-2.35, 0.05], [-2.15, -0.04], [-1.98, 0.02]]) { const g = new THREE.Group(); mk(new THREE.CylinderGeometry(0.02, 0.022, 2.3, 6), wood, 0, 1.15, 0, g); mk(new THREE.ConeGeometry(0.045, 0.26, 6), M.white, 0, 2.42, 0, g); g.position.set(x, 0, -2.95); g.rotation.set(-0.2, 0, l); one.add(g); }   /* lances, stood against it */
    // the second
    const sun = new THREE.MeshStandardMaterial({ map: watcherTexture(), roughness: 0.85, side: THREE.DoubleSide }); { const c = cloth(1.35, 2.0, sun); c.position.set(-1.75, 4.3, SZ + 3.0); c.rotation.y = -0.5; two.add(c); blows.push([c, two, 1]); const r = mk(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), M.gilt, -1.75, 4.3, SZ + 3.02, two); r.rotation.set(0, -0.5, Math.PI / 2); }
    const white = new THREE.MeshStandardMaterial({ color: '#f1ece0', roughness: 0.85, side: THREE.DoubleSide }); for (const [x, w] of [[-2.9, 0.16], [-0.5, 0.16], [1.9, 0.16], [3.4, 0.16]]) { const c = cloth(w, 0.8, white); c.position.set(x, 1.06, 4.27); two.add(c); blows.push([c, two, x * 2]); }   /* white ribbon on the rail: nobody touches what is behind it */
    box(1.5, 0.07, 0.36, wood, -3.35, 0.46, -2.95, two); for (const x of [-3.95, -2.75]) box(0.07, 0.44, 0.32, dark, x, 0.22, -2.95, two); mk(new THREE.CylinderGeometry(0.06, 0.055, 0.12, 12), M.bronze, -3.1, 0.56, -2.93, two); box(0.3, 0.05, 0.22, flat('#8c2f2b', 0.8), -3.6, 0.52, -2.95, two).rotation.y = 0.3;   /* the Warden's bench, his cup, the count */
    { const c = new THREE.Group(); box(0.8, 0.42, 0.5, M.white, 0, 0.21, 0, c); box(0.84, 0.06, 0.54, M.gilt, 0, 0.42, 0, c); box(0.12, 0.16, 0.03, M.bronze, 0, 0.36, 0.26, c); c.position.set(3.5, 0, -2.8); c.rotation.y = -0.35; two.add(c); }
    // the crown: the riser comes up through it and bends into the collar, so it can be seen what the collar stands on
    { const c = new THREE.CatmullRomCurve3([[1.45, 0.02, 1.0], [1.55, 0.1, 1.6], [1.35, 0.1, 2.4], [0.5, 0.07, 2.96]].map(p => new THREE.Vector3(...p))); const p = mk(new THREE.TubeGeometry(c, 20, 0.075, 8), M.rust, 0, 0, 0, end); p.castShadow = false; for (const u of [0.35, 0.75]) { const q = c.getPoint(u); mk(new THREE.TorusGeometry(0.095, 0.03, 6, 14), M.bronze, q.x, q.y, q.z, end).rotation.y = u * 2.4 + 0.2; } }
    { const x = 3.5, z = -3.3; mk(new THREE.CylinderGeometry(0.03, 0.045, 2.6, 8), M.iron, x, 1.3, z, end); const c = cloth(0.62, 0.95, sun); c.position.set(x + 0.36, 2.55, z); end.add(c); blows.push([c, end, 2]); mk(new THREE.CylinderGeometry(0.014, 0.014, 0.7, 6), M.gilt, x + 0.34, 2.56, z, end).rotation.z = Math.PI / 2; mk(new THREE.SphereGeometry(0.07, 10, 8), M.gilt, x, 2.64, z, end); }
    for (const [g, keep] of [[up, []], [one, blows.map(b => b[0])], [two, blows.map(b => b[0])], [end, blows.map(b => b[0])]]) bakeStill(g, keep);
  }
  let live = false, lv = 1;
  return {
    group,
    /* 1, 2: the turns at twelve and twenty-four metres. 3: the crown, at thirty-six */
    level(n) { dress(); own.one.visible = n === 1; own.two.visible = n === 2; lv = n; turn.visible = n < 3; crown.visible = n === 3; tag.visible = n === 1; plate.visible = n === 2; this.charged(false); },
    /* how high it is underfoot: the platform flat, and the keeper's stair up the east side of it and down the west */
    step(x, z) { x -= STACK.x; z -= STACK.z; if (lv === 3 || Math.abs(x) < 4.32) return 0; const k = Math.max(0, Math.min(16, (2.6 - z) / 0.36)), up = Math.floor(k); return (x > 0 ? 1 : -1) * 0.25 * (up + Math.min(1, (k - up) * 2.2)); },
    charged(on) { live = !!on; chain.visible = !live; },
    update(t) { for (const [c, g, k] of blows) if (g.visible && g.parent.visible) c.userData.blow(t, k); glow.intensity = lv === 3 ? (live ? 8 + Math.sin(t * 9) * 2 : 2.5 + Math.sin(t * 2) * 0.8) : 0; },
  };
}
