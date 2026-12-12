// The vent stack, climbed: day thirty-one. Canon: the keeper's stair goes up it in three turns of twelve
// metres, with a platform at each turn; on the crown is a collar worn bright where the Assayers stand their
// boots to charge them, and a chain across the edge. A slate tag is wired to the rail of the first turn
// (CHECKED, a date, K.D.) and a gilt plate is riveted at the second (DRAWN FROM RISER NINE).
// How the platforms and the crown are built, and the valley seen from them, are ours.
import * as THREE from 'three';
import { makeMaterial, wearState } from '../render/materials.js';

export const STACK = { x: 70, z: -90, turn: 3.6, crown: 5.0, edge: 5.6 };   /* well outside the valley, like the keep */

const wear = wearState(); wear.uDirt.value = 0.3; wear.uSoot.value = 0.2; wear.uScratch.value = 0.3;
const M = {
  white: makeMaterial('plate', { color: '#eee9dc', rough: 0.5 }, wear),
  iron: makeMaterial('steel', { color: '#4b4a47', rough: 0.55 }, wear),
  deck: makeMaterial('steel', { color: '#6a6964', rough: 0.7 }, wear),
  gilt: makeMaterial('gilt', {}, wear),
  bronze: makeMaterial('bronze', { color: '#c9a064', rough: 0.25 }, wearState()),
  dark: makeMaterial('dark', {}, wear),
  rust: makeMaterial('steel', { color: '#a8482a', rough: 0.8 }, wear),
  slate: makeMaterial('plate', { color: '#3a3d42', rough: 0.9, clearcoat: 0 }, wear),
};
const box = (w, h, d, m, x, y, z, g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
function words(lines, o = {}) {
  const w = o.w || 1024, h = o.h || 288, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = o.bg || '#2d2a24'; g.fillRect(0, 0, w, h); g.fillStyle = o.ink || '#d4b06a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.border) { g.strokeStyle = o.ink || '#d4b06a'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); }
  lines.forEach(([t, px], i) => { g.font = `${o.style || '600'} ${px}px Georgia, serif`; g.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * (o.lh || 70)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// the valley from above: grass, the river, the island under him, his own fire across the ford
function valleyTex() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#56704a'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5000; i++) { const k = 0.8 + Math.random() * 0.4; g.fillStyle = `rgba(${70 * k | 0},${104 * k | 0},${52 * k | 0},0.5)`; g.beginPath(); g.arc(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 9, 0, 7); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(38,62,36,${0.5 + Math.random() * 0.4})`; const a = Math.random() * 7, r = 400 + Math.random() * 120; g.beginPath(); g.arc(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 5 + Math.random() * 10, 0, 7); g.fill(); }
  /* the river, and the island it parts round */
  g.strokeStyle = '#7f9aa6'; g.lineWidth = 64; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, 560); g.bezierCurveTo(300, 470, 700, 600, 1050, 500); g.stroke();
  g.strokeStyle = '#a9c0c8'; g.lineWidth = 10; g.beginPath(); g.moveTo(-20, 552); g.bezierCurveTo(300, 462, 700, 592, 1050, 492); g.stroke();
  g.fillStyle = '#6c8450'; g.beginPath(); g.ellipse(512, 524, 46, 26, 0.1, 0, 7); g.fill();
  /* our fire: a coal, west across the ford */
  const fr = g.createRadialGradient(404, 470, 1, 404, 470, 16); fr.addColorStop(0, 'rgba(255,196,110,1)'); fr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = fr; g.fillRect(380, 446, 48, 48);
  /* the dais across the river: a white banner */
  g.fillStyle = '#f2ede4'; g.fillRect(470, 610, 14, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function buildStackSet() {
  const group = new THREE.Group(); group.position.set(STACK.x, 0, STACK.z); group.visible = false;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshStandardMaterial({ map: valleyTex(), roughness: 1, metalness: 0 })); ground.rotation.x = -Math.PI / 2; group.add(ground);
  { const far = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), new THREE.MeshStandardMaterial({ color: '#4d6642', roughness: 1, metalness: 0 })); far.rotation.x = -Math.PI / 2; far.position.y = -0.4; ground.add(far); far.rotation.x = 0; far.position.set(0, 0, -0.4); }   /* out to the horizon, under the picture of the valley */
  // ---- a turn of the stair: a platform against the stack
  const turn = new THREE.Group(); group.add(turn);
  const SZ = -6.7, SR = 3.2;   /* the stack behind the platform */
  { const s = new THREE.Mesh(new THREE.CylinderGeometry(SR, SR, 90, 32, 1, true), M.white); s.position.set(0, -5, SZ); s.castShadow = s.receiveShadow = true; turn.add(s);
    for (let k = -4; k < 12; k++) { const b = new THREE.Mesh(new THREE.TorusGeometry(SR + 0.03, 0.09, 6, 40), M.gilt); b.rotation.x = Math.PI / 2; b.position.set(0, -0.6 + k * 2.6, SZ); turn.add(b); } }
  box(8.6, 0.24, 7.8, M.deck, 0, -0.12, 0.4, turn);
  for (let x = -3.9; x <= 3.9; x += 1.3) box(0.07, 0.03, 7.8, M.iron, x, 0.012, 0.4, turn);   /* the grating */
  for (const s of [-1, 1]) { box(0.3, 3.2, 0.3, M.iron, s * 4.0, -1.8, 4.0, turn); const br = box(0.16, 0.16, 9.5, M.iron, s * 3.0, -2.6, 0.2, turn); br.rotation.x = 0.5; }
  /* the rail: the south edge whole, the sides open where the stair comes on and goes off */
  const post = (x, z) => box(0.08, 1.05, 0.08, M.iron, x, 0.52, z, turn);
  for (let x = -4.2; x <= 4.21; x += 1.2) post(x, 4.2);
  box(8.5, 0.07, 0.07, M.iron, 0, 1.05, 4.2, turn); box(8.5, 0.05, 0.05, M.iron, 0, 0.55, 4.2, turn);
  for (const s of [-1, 1]) { for (const z of [4.2, 3.0, -2.2, -3.4]) post(s * 4.2, z); for (const [z0, z1] of [[3.0, 4.2], [-3.4, -2.2]]) { box(0.07, 0.07, z1 - z0, M.iron, s * 4.2, 1.05, (z0 + z1) / 2, turn); box(0.05, 0.05, z1 - z0, M.iron, s * 4.2, 0.55, (z0 + z1) / 2, turn); } }
  /* the keeper's stair: up on the east side, down on the west */
  for (let k = 0; k < 16; k++) { box(1.5, 0.08, 0.36, M.deck, 5.05, 0.25 * (k + 1), 2.4 - k * 0.36, turn); box(1.5, 0.08, 0.36, M.deck, -5.05, -0.25 * (k + 1), 2.4 - k * 0.36, turn); }
  for (const s of [-1, 1]) { const r = box(0.07, 0.07, 6.9, M.iron, s * 5.8, s * 2.0 + 1.05, -0.3, turn); r.rotation.x = s * 0.607; const st = box(0.1, 0.22, 6.9, M.iron, s * 5.8, s * 2.0 - 0.05, -0.3, turn); st.rotation.x = s * 0.607; }
  /* the tag (first turn) and the plate (second) */
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ map: words([['CHECKED', 74], ['K.D.', 86]], { w: 512, h: 340, bg: '#3a3d42', ink: '#dfe3e6', lh: 110, style: 'italic 500' }), roughness: 0.9, side: THREE.DoubleSide }));
  tag.position.set(-1.6, 0.86, 4.14); tag.rotation.set(0.12, Math.PI, 0.06); turn.add(tag);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), new THREE.MeshStandardMaterial({ map: words([['DRAWN FROM RISER NINE', 62]], { border: true }), metalness: 0.6, roughness: 0.45 }));
  plate.position.set(0, 1.62, SZ + SR + 0.02); turn.add(plate);
  // ---- the crown
  const crown = new THREE.Group(); group.add(crown);
  { const cap = new THREE.Mesh(new THREE.CylinderGeometry(STACK.edge + 0.25, 4.4, 1.6, 40), M.white); cap.position.y = -0.8; cap.castShadow = cap.receiveShadow = true; crown.add(cap);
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
  let live = false, lv = 1;
  return {
    group,
    /* 1, 2: the turns at twelve and twenty-four metres. 3: the crown, at thirty-six */
    level(n) { lv = n; turn.visible = n < 3; crown.visible = n === 3; ground.position.y = -12 * n; tag.visible = n === 1; plate.visible = n === 2; this.charged(false); },
    charged(on) { live = !!on; chain.visible = !live; },
    update(t) { glow.intensity = lv === 3 ? (live ? 8 + Math.sin(t * 9) * 2 : 2.5 + Math.sin(t * 2) * 0.8) : 0; },
  };
}
