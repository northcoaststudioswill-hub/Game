// Landmarks and environmental storytelling at the Ford. Text on objects is canon and quoted exactly.
import * as THREE from 'three';
import { flame } from './flame.js';
import { makeMaterial, wearState } from '../render/materials.js';
import { height, RIVER, ISLE } from './terrain.js';
import { ISLAND, islandSolids } from './isle.js';
import { CAMP, FELLED, campSolids } from './campsite.js';
import { masonry, rock, canvas, timber, flag, bakeStill, oneShade } from './surfaces.js';

const wear = wearState(); wear.uDirt.value = 0.35; wear.uSoot.value = 0.25; wear.uScratch.value = 0.3;
const M = {
  iron: makeMaterial('steel', { color: '#4b4a47', rough: 0.55 }, wear),
  bronze: makeMaterial('bronze', { color: '#8e6235' }, wear),
  wood: timber({ color: '#857058' }),
  woodDark: timber({ color: '#62564a' }),
  ivory: flag({ color: '#e6dcc4' }),
  gilt: makeMaterial('gilt', {}, wear),
  stone: masonry({ color: '#a39c8a', course: 0.29, block: 0.5, moss: 0.75 }), found: rock({ color: '#9b9484' }),
  white: makeMaterial('plate', { color: '#eee9dc', rough: 0.5 }, wear),
  cut: timber({ color: '#cfa86e' }),
};
const UNSEEN = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
const HOUSE = { violet: '#4f3690', teal: '#23807a', amber: '#c9832a' };
const CANVAS = { violet: canvas({ color: '#d6caab', house: HOUSE.violet }), teal: canvas({ color: '#cfc9b4', house: HOUSE.teal }) };
// The Watcher: a gold sun with an open eye, on white cloth. The same cloth hangs over Ashgate Square.
export function watcherTexture(bg = '#f1ece0') {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); }
  g.translate(128, 128); g.fillStyle = '#c99a3a'; g.strokeStyle = '#c99a3a';
  for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * Math.PI * 2); g.beginPath(); g.moveTo(-9, -58); g.lineTo(0, i % 2 ? -92 : -104); g.lineTo(9, -58); g.fill(); g.restore(); }
  g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill();
  g.fillStyle = bg || '#f1ece0'; g.beginPath(); g.moveTo(-42, 0); g.quadraticCurveTo(0, -34, 42, 0); g.quadraticCurveTo(0, 34, -42, 0); g.fill();
  g.fillStyle = '#c99a3a'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill();
  g.fillStyle = '#2a2118'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function textTexture(lines, opts = {}) {
  const w = opts.w ?? 512, h = opts.h ?? 256;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = opts.bg ?? '#e9e0c8'; g.fillRect(0, 0, w, h);
  if (opts.grain) for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(80,60,40,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 8, 1); }
  g.fillStyle = opts.ink ?? '#2a2118'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let y = opts.top ?? h / 2 - ((lines.length - 1) * (opts.lh ?? 48)) / 2;
  for (const L of lines) {
    const [text, size = 34, font = 'Georgia, serif', weight = '600'] = Array.isArray(L) ? L : [L];
    g.font = `${weight} ${size}px ${font}`;
    if (opts.spacing) g.letterSpacing = opts.spacing;
    g.fillText(text, w / 2, y); y += opts.lh ?? 48;
  }
  if (opts.border) { g.strokeStyle = opts.ink ?? '#2a2118'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// stood on a slope, a thing leans with it: w and d are how far apart its corners are
const lean = (o, w, d) => { const { x, z } = o.position, c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y), h = (a, b) => height(x + c * a + s * b, z - s * a + c * b); o.rotation.order = 'YXZ'; o.rotation.x = -Math.atan((h(0, d / 2) - h(0, -d / 2)) / d); o.rotation.z = Math.atan((h(w / 2, 0) - h(-w / 2, 0)) / w); o.position.y = (h(0, d / 2) + h(0, -d / 2) + h(w / 2, 0) + h(-w / 2, 0)) / 4; return o; };
const place = (o, x, z, y = 0) => { o.position.set(x, height(x, z) + y, z); return o; };
const shadow = (o) => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

// The vent stack on Teal's island: one white chimney with gilt bands and the Watcher on its south face,
// an Authority vent, sealed, drawn from below (canon; the real one is thirty-six metres, this one is scaled to the slice).
function ventStack() {
  const g = new THREE.Group();
  const H = 14;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, H, 24, 1, true), M.white); body.position.y = H / 2; g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.95, 0.8, 24), M.white); cap.position.y = H + 0.2; g.add(cap);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.86, 24), makeMaterial('dark', {}, wear)); mouth.rotation.x = -Math.PI / 2; mouth.position.y = H + 0.61; g.add(mouth);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(1.2 - i * 0.04, 0.07, 6, 28), M.bronze); b.rotation.x = Math.PI / 2; b.position.y = 1 + i * 1.95; b.material = M.gilt; g.add(b); }
  { const w = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshStandardMaterial({ map: watcherTexture(null), transparent: true, metalness: 0.5, roughness: 0.4 })); w.position.set(0, 9.2, 1.03); w.rotation.x = -0.015; g.add(w); }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 1.2, 8), M.stone); base.position.y = 0.4; g.add(base);
  // the seal: a bronze collar with a lock-bar
  const seal = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.3, 0.3), M.bronze); seal.position.set(0, 2.4, 1.15); g.add(seal);
  // the plates
  const plate = (lines, y, w = 1.5, h = 0.42) => {
    const t = textTexture(lines, { bg: '#2d2a24', ink: '#d4b06a', w: 1024, h: 288, border: true, lh: 70, spacing: '3px' });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, metalness: 0.15, roughness: 0.6 }));
    m.position.set(0, y, 1.205 - (y - 1.6) * 0.02); g.add(m);
    { const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.14), M.bronze); b.position.set(0, y, m.position.z - 0.075); g.add(b); }   /* a back to it: the white of the stack came through the middle */
  };
  plate([['DRAWN FROM RISER NINE', 62]], 1.75);
  plate([['AUTHORITY VENT · SEALED BY THE COUNT', 38]], 1.25, 1.9, 0.36);
  // the keeper's stair (canon: it goes up the stack in three turns): treads round the white, a rail outside them, and four steps down off the plinth on the east side
  { const TURNS = 2.25, Y0 = 1.0, Y1 = H + 0.55, N = 52, ang = (t) => t * TURNS * Math.PI * 2, rad = (t) => 1.2 - 0.3 * t;
    const pos = [], nor = [], uvs = [], idx = []; const add = (geo, m) => { geo.applyMatrix4(m); const o = pos.length / 3; pos.push(...geo.attributes.position.array); nor.push(...geo.attributes.normal.array); uvs.push(...geo.attributes.uv.array); for (const i of geo.index.array) idx.push(i + o); };
    for (let k = 0; k < N; k++) { const t = k / N, a = ang(t), r = rad(t) + 0.42; add(new THREE.BoxGeometry(0.34, 0.05, 0.8), new THREE.Matrix4().makeRotationY(a + Math.PI / 2).setPosition(Math.cos(a) * r, Y0 + (Y1 - Y0) * t, -Math.sin(a) * r)); }
    for (let k = 0; k < 4; k++) add(new THREE.BoxGeometry(0.34, 0.25, 0.8), new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(2.05 + k * 0.34, 0.86 - k * 0.25, 0.25));
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); tg.setIndex(idx);
    g.add(new THREE.Mesh(tg, M.iron));
    class Helix extends THREE.Curve { constructor(up) { super(); this.up = up; } getPoint(t, v = new THREE.Vector3()) { const a = ang(t), r = rad(t) + 0.84; return v.set(Math.cos(a) * r, Y0 + (Y1 - Y0) * t + this.up, -Math.sin(a) * r); } }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new Helix(0.95), 120, 0.028, 5), M.iron)); g.add(new THREE.Mesh(new THREE.TubeGeometry(new Helix(-0.06), 120, 0.045, 5), M.iron)); }
  // heat shimmer and a thin plume would come from here
  g.userData.top = new THREE.Vector3(0, H + 0.7, 0);
  return bakeStill(shadow(g), []);
}

// The bars on the Assayers' board, twelve of them, longest first. Only the Houses the story places that day have a name
// beside them; the other colours and lengths are OURS.
const OTHERS = ['#c8452e', '#e8c25a', '#3a6ac8', '#58b848', '#c85a9a', '#e88a3a', '#8a8a92', '#40c8e8', '#a03a3a', '#d9d3c4', '#7a5a3a'];
export function boardBars(g, { violet = 11, teal = 0, last = 0 } = {}, title = true) {   // last: the other House still in it at the end; the ten that are out have gone grey
  let k = 0; g.textBaseline = 'alphabetic';
  if (title) { g.fillStyle = '#2a2118'; g.textAlign = 'center'; g.font = '700 34px Georgia, serif'; g.fillText('THE STANDING', 384, 56); }
  for (let i = 1; i <= 12; i++) { const y = 82 + (i - 1) * 28, nm = i === violet ? 'VIOLET' : i === teal ? 'TEAL' : null; g.fillStyle = nm ? HOUSE[nm.toLowerCase()] : i === last ? '#2f5fb8' : last ? '#b1aa9a' : OTHERS[k++ % OTHERS.length]; g.globalAlpha = 0.92; g.fillRect(150, y, 520 * (0.94 - (i - 1) * 0.065), 18); g.globalAlpha = 1;
    if (nm) { g.fillStyle = '#2a2118'; g.font = '700 22px Georgia, serif'; g.textAlign = 'right'; g.fillText(nm, 140, y + 16); } }
  g.fillStyle = '#2a2118'; g.textAlign = 'center'; g.font = 'italic 500 26px Georgia, serif'; g.fillText('Positions are provisional. Debts are not.', 384, 478);
}
// The ranking board at the camp.
function rankingBoard() {
  const g = new THREE.Group();
  for (const x of [-0.9, 0.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.3, 0.12), M.woodDark); p.position.set(x, 1.15, 0); g.add(p); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.25, 0.06), M.wood); board.position.set(0, 1.55, 0); g.add(board);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.06, 0.4), M.woodDark); roof.position.set(0, 2.25, 0.05); roof.rotation.x = 0.25; g.add(roof);
  // twelve bars, one a House, repainted from the air each dawn. Violet was eleventh on day three and fourth by
  // night twenty-eight; where it stands on these days is not fixed by the story (here: in the middle, provisional).
  const t = textTexture([['THE STANDING', 34, 'Georgia, serif', '700']], { w: 768, h: 512, grain: true, top: 44 }), blank = document.createElement('canvas'); blank.width = 768; blank.height = 512; blank.getContext('2d').drawImage(t.image, 0, 0);
  // painted again each dawn, as the words have it: { violet: place, teal: place }
  g.userData.paint = (at) => { const c = t.image.getContext('2d'); c.drawImage(blank, 0, 0); boardBars(c, at, false); t.needsUpdate = true; };
  g.userData.paint({ violet: 11, teal: 2 });
  const sheet = t;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.08), new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.9 }));
  paper.position.set(0, 1.55, 0.035); paper.rotation.z = 0.012; g.add(paper);
  for (const [x, y] of [[-0.78, 2.04], [0.78, 2.04], [-0.78, 1.06], [0.78, 1.06]]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), M.iron); n.position.set(x, y, 0.045); g.add(n); }
  return bakeStill(shadow(g), []);
}

function tent(house = 'violet', open = false) {   // open: one that can be looked into
  const g = new THREE.Group();
  const w = 1.3, L = 2.4, h = 1.35, NL = 6, NS = 4;
  // two slopes that sag a little between the ridge and the pegs, as canvas does
  const P = [], I = [];
  for (const sx of [-1, 1]) {
    const o = P.length / 3;
    for (let i = 0; i <= NL; i++) for (let j = 0; j <= NS; j++) {
      const u = i / NL, v = j / NS, sag = Math.sin(v * Math.PI) * (0.05 + 0.035 * Math.sin(u * Math.PI));
      P.push(sx * (w * v - sag * 0.72), h * (1 - v) - sag * 0.69 + (v === 0 ? -Math.sin(u * Math.PI) * 0.035 : 0), -L / 2 + u * L);
    }
    for (let i = 0; i < NL; i++) for (let j = 0; j < NS; j++) { const a = o + i * (NS + 1) + j, b = a + NS + 1; if (sx < 0) I.push(a, b, a + 1, b, b + 1, a + 1); else I.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  // the back wall, and the two door flaps at the front, tied back to leave the way in
  const o = P.length / 3;
  P.push(-w, 0, -L / 2, 0, h, -L / 2, w, 0, -L / 2,   -w, 0, L / 2, 0, h, L / 2, open ? -0.74 : -0.42, 0, L / 2 + (open ? 0.16 : 0.05),   w, 0, L / 2, 0, h, L / 2, open ? 0.74 : 0.42, 0, L / 2 + (open ? 0.16 : 0.05));
  I.push(o, o + 2, o + 1, o + 3, o + 4, o + 5, o + 6, o + 8, o + 7);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
  const cloth = new THREE.Mesh(geo, CANVAS[house] || CANVAS.violet), inner = new THREE.Mesh(geo, UNSEEN); inner.scale.setScalar(0.9); g.add(cloth, inner);   /* the shadow is thrown by a tent a little inside this one: cloth this thin striped itself */
  // the dark inside, seen through the door, and a groundsheet
  const dark = new THREE.MeshBasicMaterial({ color: '#17140f', side: THREE.DoubleSide });
  if (open) { const s = new THREE.Mesh(new THREE.BoxGeometry(w * 1.86, 0.03, L * 0.97), flag({ color: '#6d6350' })); s.position.y = 0.02; g.add(s); }
  else { const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute([-0.46, 0, L / 2 - 0.06, 0.46, 0, L / 2 - 0.06, 0, h * 0.96, L / 2 - 0.06], 3)); d.setIndex([0, 1, 2]); g.add(new THREE.Mesh(d, dark)); }
  // seams down the slopes, a hem along the ground
  const seam = flag({ color: '#a59a7c' }), slope = Math.atan2(h, w), sl = Math.hypot(w, h);
  for (const sx of [-1, 1]) {
    for (const z of [-L / 6, L / 6]) { const b = new THREE.Mesh(new THREE.BoxGeometry(sl * 0.98, 0.012, 0.035), seam); b.position.set(sx * (w / 2 - 0.045), h / 2 - 0.03, z); b.rotation.z = -sx * slope; g.add(b); }
    const hem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, L), seam); hem.position.set(sx * w, 0.025, 0); g.add(hem);
  }
  // ridge pole on two uprights
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, L + 0.4, 6), M.woodDark); pole.rotation.x = Math.PI / 2; pole.position.y = h; g.add(pole);
  if (open) for (const sx of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, Math.hypot(w, h) + 0.14, 6), M.woodDark); a.position.set(sx * w * 0.475, h * 0.525, L / 2 + 0.04); a.rotation.z = sx * Math.atan2(w, h); g.add(a); }   /* shears at the door, not a post in the middle of it */
  for (const z of open ? [-L / 2 - 0.02] : [-L / 2 - 0.02, L / 2 + 0.02]) { const up = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, h, 6), M.woodDark); up.position.set(0, h / 2, z); g.add(up); }
  // guy lines to pegs: one off each end of the ridge, one at each corner
  const rope = new THREE.MeshStandardMaterial({ color: '#cfc4a4', roughness: 0.9 });
  const line = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, A.distanceTo(B), 4), rope);
    m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(m);
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.01, 0.22, 5), M.woodDark); peg.position.set(b[0], 0.06, b[2]); peg.rotation.set((b[2] - a[2]) * 0.25, 0, -(b[0] - a[0]) * 0.25); g.add(peg); };
  for (const sz of [-1, 1]) { if (!open || sz < 0) line([0, h, sz * (L / 2 + 0.2)], [0, 0, sz * (L / 2 + 1.15)]); for (const sx of [-1, 1]) line([sx * w * 0.5, h * 0.5, sz * L / 2], [sx * (w + 0.55), 0, sz * (L / 2 + 0.45)]); }
  // the House's pennant on the ridge
  const pen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), flag({ color: HOUSE[house] })); pen.position.set(0.25, h + 0.5, L / 2 + 0.2); g.add(pen);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 5), M.woodDark); st.position.set(0, h + 0.3, L / 2 + 0.2); g.add(st);
  shadow(g); cloth.castShadow = false; return bakeStill(g, [pen]);
}
function fireRing() {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), M.found); s.position.set(Math.cos(a) * 0.45, 0.06, Math.sin(a) * 0.45); s.scale.y = 0.6; g.add(s); }
  // the wood: laid in the ring once there is some to lay (day three: nine stones and no ash, until he brings it)
  const logs = new THREE.Group(); g.add(logs);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), M.woodDark); l.rotation.set(Math.PI / 2, 0, i * 0.8); l.position.y = 0.06; logs.add(l); }
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 6), new THREE.MeshStandardMaterial({ color: '#3a1a0a', emissive: '#ff6a1a', emissiveIntensity: 1.6 })); ember.scale.y = 0.35; ember.position.y = 0.04; g.add(ember);
  const flames = new THREE.Group(); flames.visible = false; g.add(flames);
  g.userData.ember = ember; g.userData.logs = logs; g.userData.flames = flames;
  shadow(g); { const f = flame({ w: 0.86, h: 1.0 }); f.position.y = 0.03; flames.add(f); } return bakeStill(g, [logs, ember, flames]);
}
// Cut before the Assay began and stacked where the cadets would find it. They walked past it for three days.
function woodpile() {
  const g = new THREE.Group(), rnd = (i) => ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1;
  let i = 0;
  for (let row = 0; row < 4; row++) for (let k = 0; k < 6 - row; k++) {
    const r = 0.11 + rnd(i++) * 0.03, l = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.3, 8), rnd(i) > 0.5 ? M.wood : M.woodDark);
    l.rotation.z = Math.PI / 2; l.position.set((rnd(i++) - 0.5) * 0.12, r + row * 0.2, (k - (5 - row) / 2) * 0.25); g.add(l);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 10), M.ivory); cap.position.set(0.651 + l.position.x, l.position.y, l.position.z); cap.rotation.y = Math.PI / 2; cap.material = M.cut; g.add(cap);
  }
  // the armful he takes is gone from the top
  g.userData.top = g.children.slice(-6);
  return bakeStill(shadow(g), g.userData.top);
}
// A pump house. Dressed stone, a wheel, a gauge: the only thing in the valley built like home.
// Names are cut into the lintel, a row for every Assay; a few with a gold nail, most scored through.
function pumpHouse() {
  const g = new THREE.Group();
  const W = 2.2, D = 1.8, H = 2.0;
  for (const [x, z, w, d] of [[0, -D / 2, W, 0.24], [-W / 2, 0, 0.24, D], [W / 2, 0, 0.24, D], [-0.72, D / 2, 0.76, 0.24], [0.72, D / 2, 0.76, 0.24]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), M.stone); b.position.set(x, H / 2, z); g.add(b);
  }
  // the lintel over the door, cut with names
  const names = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#8a857a'; x.fillRect(0, 0, 1024, 160);
    for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(40,36,30,${Math.random() * 0.12})`; x.fillRect(Math.random() * 1024, Math.random() * 160, 2 + Math.random() * 5, 1 + Math.random() * 2); }
    const syl = ['al', 'dar', 'en', 'ves', 'or', 'mar', 'lun', 'hal', 'ash', 'by', 'tor', 'ne', 'cas', 'rel', 'vey', 'dun', 'io', 'sel'];
    let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    x.font = '600 15px Georgia, serif'; x.textBaseline = 'middle';
    for (let row = 0; row < 7; row++) { let px = 8; while (px < 1000) {
      const nm = syl[Math.floor(r() * syl.length)] + syl[Math.floor(r() * syl.length)], w = x.measureText(nm).width, y = 14 + row * 21;
      x.fillStyle = 'rgba(30,26,22,.85)'; x.fillText(nm.toUpperCase(), px, y);
      const v = r();
      if (v < 0.08) { x.fillStyle = '#e0b84a'; x.beginPath(); x.arc(px + w + 5, y, 3, 0, 7); x.fill(); }
      else if (v < 0.75) { x.strokeStyle = 'rgba(30,26,22,.9)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(px - 2, y + 1); x.lineTo(px + w + 2, y - 1); x.stroke(); }
      px += w + 16; } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const lin = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.42, 0.3), [M.stone, M.stone, M.stone, M.stone, new THREE.MeshStandardMaterial({ map: names, roughness: 0.95 }), M.stone]);
  lin.position.set(0, H + 0.08, D / 2); g.add(lin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, 0.18, D + 0.5), M.stone); roof.position.y = H + 0.38; g.add(roof);
  for (const [x, z, w, d] of [[0, -D / 2, W, 0.24], [-W / 2, 0, 0.24, D], [W / 2, 0, 0.24, D]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), M.stone); b.position.set(x, H + 0.15, z); g.add(b); }   /* the course the roof sits on: it hung in the air on three sides */
  // inside the door: the pipe out of the rock, the wheel, the gauge
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 10), M.bronze); pipe.position.set(0.35, 0.8, -0.25); g.add(pipe);
  const wheel = new THREE.Group(); wheel.position.set(0.35, 1.05, 0.0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 6, 22), M.iron); wheel.add(rim);
  for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), M.iron); sp.rotation.z = k * Math.PI / 3; wheel.add(sp); }
  g.add(wheel);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), M.white); gauge.rotation.x = Math.PI / 2; gauge.position.set(0.35, 1.5, -0.14); g.add(gauge);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.01), M.iron); needle.geometry.translate(0, 0.03, 0); needle.position.set(0.35, 1.5, -0.115); needle.rotation.z = 1.2; g.add(needle);
  // the spout outside, and a trough under it
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), M.bronze); spout.rotation.x = Math.PI / 2; spout.position.set(W / 2 + 0.1, 0.9, 0.3); spout.rotation.z = Math.PI / 2; g.add(spout);
  const trough = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.9), M.stone); trough.position.set(W / 2 + 0.45, 0.15, 0.3); g.add(trough);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.8), new THREE.MeshStandardMaterial({ color: '#6a8aa0', roughness: 0.15, metalness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.set(W / 2 + 0.45, 0.31, 0.3); water.visible = false; g.add(water);
  g.userData = { wheel, needle, water };
  return bakeStill(shadow(g), [wheel, needle, water]);
}
// Heirs pile stones for their dead and tie a House ribbon on; the early ones are scratched BALANCED.
function cairn(house = 'violet', scratched = true) {
  const g = new THREE.Group();
  let y = 0;
  for (let i = 0; i < 6; i++) { const s = 0.36 - i * 0.05; const r = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), M.found); r.scale.set(0.9 + Math.random() * 0.25, 0.5 + Math.random() * 0.12, 0.85 + Math.random() * 0.25); r.position.set((Math.random() - 0.5) * 0.08, y + s * 0.5, (Math.random() - 0.5) * 0.05); r.rotation.set((Math.random() - 0.5) * 0.25, i * 1.7, (Math.random() - 0.5) * 0.2); g.add(r); y += s * 0.8; }
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.7, 5), M.woodDark); stick.position.set(0.06, y + 0.2, scratched ? -0.16 : 0); stick.rotation.z = -0.12; g.add(stick);
  const geo = new THREE.PlaneGeometry(0.05, 0.42, 1, 6); geo.translate(0, -0.21, 0);
  const rib = new THREE.Mesh(geo, flag({ color: HOUSE[house] })); rib.position.set(0.03, y + 0.5, scratched ? -0.15 : 0.01); rib.rotation.z = 0.5; g.add(rib); g.userData.ribbon = rib;
  // BALANCED, cut in the top stone; somebody has gone at it with a knife and given up halfway (the words). A flat stone, tipped to be read
  if (scratched) { const top = new THREE.Group(); top.position.set(0, y + 0.03, 0.02); top.rotation.x = 0.5; g.add(top);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.09, 9), M.found); st.scale.z = 0.72; top.add(st);
    const c = document.createElement('canvas'); c.width = 512; c.height = 192; const q = c.getContext('2d'); q.font = '700 84px Georgia, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#2b2620'; q.fillText('BALANCED', 256, 99); q.fillStyle = '#f0ebdd'; q.fillText('BALANCED', 256, 95); q.strokeStyle = '#f0ebdd'; q.lineCap = 'round';
    for (let i = 0; i < 9; i++) { q.lineWidth = 3 + (i * 5 % 4); q.beginPath(); q.moveTo(30 + (i * 37 % 50), 60 + (i * 29 % 70)); q.lineTo(210 + (i * 53 % 70), 58 + (i * 41 % 76)); q.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const w = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.047; top.add(w); }
  return bakeStill(shadow(g), [rib]);
}
// A House's standard: a pole, a square of cloth, a gold boss. Lose it and the House is struck from the Assay.
function houseStandard(house) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.2, 6), M.woodDark); pole.position.y = 1.6; g.add(pole);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), M.gilt); boss.position.y = 3.26; g.add(boss);
  const geo = new THREE.PlaneGeometry(0.8, 0.8, 5, 5); geo.translate(0.42, 2.55, 0);
  const banner = new THREE.Mesh(geo, flag({ color: HOUSE[house] })); g.add(banner);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.86, 5), M.gilt); arm.rotation.z = Math.PI / 2; arm.position.set(0.42, 2.96, 0); g.add(arm);
  g.userData.banner = banner; g.userData.w = 0.8;
  return bakeStill(shadow(g), [banner]);
}
// The Watcher standard: white cloth, a gold sun with an open eye. Where the Assay is being watched.
function standard() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.4, 6), M.white); pole.position.y = 1.7; g.add(pole);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), M.gilt); fin.position.y = 3.5; g.add(fin);
  const geo = new THREE.PlaneGeometry(0.75, 1.15, 5, 8); geo.translate(0.4, 2.65, 0);
  const banner = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: watcherTexture(), roughness: 0.85, side: THREE.DoubleSide })); g.add(banner);
  const band = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.06), M.gilt); band.position.set(0.4, 2.1, 0.004); g.add(band);
  g.userData.banner = banner; g.userData.w = 0.75;
  return bakeStill(shadow(g), [banner]);
}
// A white-ribboned cache on a stump: the Assay's prizes come with a sentence attached.
function cache() {
  const g = new THREE.Group(), add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }, B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  add(new THREE.CylinderGeometry(0.42, 0.5, 0.5, 12), M.woodDark, 0, 0.25, 0); add(new THREE.CircleGeometry(0.415, 18), M.cut, 0, 0.503, 0).rotation.x = -Math.PI / 2;
  // a white crate with no lid: salve, bread, lamp oil, and anybody can see it (the words)
  add(B(0.7, 0.03, 0.46), M.white, 0, 0.52, 0); for (const s of [-1, 1]) { add(B(0.7, 0.22, 0.025), M.white, 0, 0.62, s * 0.22); add(B(0.025, 0.22, 0.42), M.white, s * 0.34, 0.62, 0); for (const z of [-0.225, 0.225]) add(B(0.045, 0.25, 0.045), M.gilt, s * 0.34, 0.63, z); }
  const crust = flag({ color: '#77624c' }), tin = flag({ color: '#cfd2cc' });
  for (const [x, z, r] of [[-0.19, 0.06, 0.3], [-0.17, -0.1, -0.2]]) { const l = add(new THREE.SphereGeometry(0.1, 12, 8), crust, x, 0.67, z, r); l.scale.set(1.25, 0.72, 0.75); }
  for (let i = 0; i < 3; i++) { add(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 14), tin, 0.03, 0.66 + (i === 2 ? 0.052 : 0), i === 1 ? -0.1 : 0.04); }
  for (const [x, z] of [[0.17, 0.09], [0.26, -0.03], [0.16, -0.11]]) flaskOf(g, x, 0.56, z);
  // the ribbon over it, tied, and the card
  const rib = flag({ color: '#f8f5ec' }), rim = 0.745;
  add(B(0.055, 0.006, 0.49), rib, 0, rim + 0.025, 0); add(B(0.74, 0.006, 0.055), rib, 0, rim + 0.02, 0); for (const s of [-1, 1]) { add(B(0.055, 0.25, 0.006), rib, 0, 0.64, s * 0.246); add(B(0.006, 0.25, 0.055), rib, s * 0.369, 0.64, 0); const k = add(new THREE.TorusGeometry(0.055, 0.014, 5, 14), rib, s * 0.055, rim + 0.05, 0); k.scale.y = 0.55; k.rotation.set(0.5, 0, s * 0.35); }
  const card = add(new THREE.PlaneGeometry(0.62, 0.27), new THREE.MeshStandardMaterial({ map: textTexture([['NOT TO BE OPENED BY CADETS.', 40, 'Georgia, serif', '700'], ['A result must be earned.', 38, 'Georgia, serif', 'italic 500']], { w: 760, h: 330, lh: 92, bg: '#f3eee0', grain: true, border: true }), roughness: 0.85, side: THREE.DoubleSide }), 0, 0.36, 0.475);
  card.rotation.x = -0.12;
  return bakeStill(shadow(g), []);
}
// a flask of lamp oil: brass-capped glass the colour of tea
const OIL = new THREE.MeshStandardMaterial({ color: '#9a6a22', roughness: 0.18, metalness: 0.05 });
function flaskOf(g, x, y, z) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.16, 10), OIL); b.position.set(x, y + 0.08, z); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.045, 8), OIL); n.position.set(x, y + 0.18, z); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 8), M.bronze); c.position.set(x, y + 0.212, z); g.add(b, n, c); return [b, n, c]; }
// a bedroll, made up: the pad, a blanket squared over it, the roll at its head
function bedroll(g, x, z, len = 1.7) { const pad = flag({ color: '#b5a888' }), wool = flag({ color: '#5a4a96' }), hem = flag({ color: '#cbb67a' }), add = (w, h, d, m, a, b, c) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(a, b, c); g.add(o); }; add(0.6, 0.06, len, pad, x, 0.065, z); add(0.64, 0.05, len * 0.68, wool, x, 0.1, z + len * 0.13); add(0.645, 0.052, 0.05, hem, x, 0.101, z - len * 0.19); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.5, 10), pad); r.rotation.z = Math.PI / 2; r.position.set(x, 0.17, z - len * 0.4); g.add(r); }
// what is in the two tents that can be looked into (the words)
function chestTent() {   // a campaign chest with a House crest on the lid; eleven changes of linen, a silver comb, a book of forms
  const g = new THREE.Group(), add = (geo, m, x, y, z, rx = 0, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); g.add(o); return o; }, B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  bedroll(g, -0.62, -0.1); bedroll(g, 0.66, -0.25, 1.5);
  const z = 0.3; add(B(0.62, 0.3, 0.4), M.wood, 0.02, 0.19, z); for (const x of [-0.27, 0.31]) for (const k of [-0.19, 0.19]) add(B(0.05, 0.32, 0.05), M.bronze, x, 0.19, z + k); add(B(0.65, 0.03, 0.43), M.gilt, 0.02, 0.34, z); add(B(0.09, 0.09, 0.02), M.gilt, 0.02, 0.24, z + 0.21);
  const linen = flag({ color: '#f1ecdf' }); for (let i = 0; i < 11; i++) add(B(0.25, 0.017, 0.29), linen, -0.12 + (i % 2) * 0.008, 0.352 + i * 0.018, z + (i % 3) * 0.004);   /* eleven */
  add(B(0.18, 0.035, 0.24), flag({ color: '#4a2320' }), 0.19, 0.37, z + 0.02, 0, 0.15); add(B(0.17, 0.028, 0.23), linen, 0.193, 0.371, z + 0.024, 0, 0.15);
  { const cm = new THREE.MeshStandardMaterial({ color: '#dfe3e8', metalness: 0.85, roughness: 0.25 }); add(B(0.11, 0.012, 0.018), cm, 0.18, 0.4, z + 0.03, 0, 0.5); for (let k = 0; k < 7; k++) { const a = -0.048 + k * 0.016; add(B(0.005, 0.008, 0.035), cm, 0.18 + a * Math.cos(0.5) + 0.022 * Math.sin(0.5), 0.4, z + 0.03 - a * Math.sin(0.5) + 0.022 * Math.cos(0.5), 0, 0.5); } }
  // the lid, up, and the crest on it
  const lid = new THREE.Group(); lid.position.set(0.02, 0.35, z - 0.21); lid.rotation.x = -0.24; g.add(lid); { const l = new THREE.Mesh(B(0.64, 0.42, 0.04), M.wood); l.position.y = 0.21; lid.add(l); for (const y of [0.02, 0.4]) { const b = new THREE.Mesh(B(0.66, 0.035, 0.05), M.gilt); b.position.y = y; lid.add(b); }
    const s = new THREE.Shape(); s.moveTo(-0.1, 0.11); s.lineTo(0.1, 0.11); s.lineTo(0.1, -0.01); s.quadraticCurveTo(0.08, -0.1, 0, -0.14); s.quadraticCurveTo(-0.08, -0.1, -0.1, -0.01); const f = new THREE.Mesh(new THREE.ShapeGeometry(s), M.gilt); f.position.set(0, 0.215, 0.023); f.scale.setScalar(1.18); lid.add(f); const v = new THREE.Mesh(new THREE.ShapeGeometry(s), flag({ color: HOUSE.violet })); v.position.set(0, 0.215, 0.026); lid.add(v); const o = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 18), M.gilt); o.position.set(0, 0.215, 0.028); lid.add(o); }
  return g;
}
function slateTent() {   // a slate propped on a bedroll, in a small child's hand, with a sun in the corner; and, the quartermaster's, everything squared
  const g = new THREE.Group(); bedroll(g, 0.02, -0.05); const add = (geo, m, x, y, z, rx = 0, ry = 0, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); p.add(o); return o; }, B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  for (let i = 0; i < 3; i++) add(B(0.42, 0.055, 0.3), flag({ color: i % 2 ? '#6b5ca6' : '#5a4a96' }), -0.68, 0.065 + i * 0.056, -0.3); for (let i = 0; i < 2; i++) add(B(0.3, 0.16, 0.24), M.wood, 0.72, 0.115 + i * 0.162, -0.45 + i * 0.01);
  const s = new THREE.Group(); s.position.set(0.02, 0.13, 0.32); s.rotation.x = -0.42; g.add(s); add(B(0.5, 0.36, 0.02), M.wood, 0, 0.18, 0, 0, 0, s); add(B(0.05, 0.24, 0.02), M.woodDark, 0, 0.11, -0.08, 0.5, 0, s);
  const c = document.createElement('canvas'); c.width = 640; c.height = 440; const q = c.getContext('2d'); q.fillStyle = '#26292c'; q.fillRect(0, 0, 640, 440); q.fillStyle = q.strokeStyle = '#e4e1d6'; q.lineWidth = 7; q.lineCap = 'round'; q.beginPath(); q.arc(560, 350, 30, 0, 6.4); q.stroke(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.2; q.beginPath(); q.moveTo(560 + Math.cos(a) * 42, 350 + Math.sin(a) * 42); q.lineTo(560 + Math.cos(a) * (58 + i % 3 * 6), 350 + Math.sin(a) * (58 + i % 3 * 6)); q.stroke(); }
  ['MOTHER SAYS YOU', 'ARE TO FINISH FIRST', 'OR NOT COME HOME.', 'BRING ME A', 'STANDARD.'].forEach((l, i) => { let x = 26 + (i * 13 % 9); [...l].forEach((ch, k) => { q.save(); q.translate(x, 74 + i * 80 + Math.sin(k * 2.3 + i) * 5); q.rotate(Math.sin(k * 3.1 + i * 2) * 0.09); q.font = `700 ${44 + (k * 7 + i * 3) % 9}px "Comic Sans MS", "Chalkboard SE", sans-serif`; q.fillText(ch, 0, 0); x += q.measureText(ch).width + 2; q.restore(); }); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; add(new THREE.PlaneGeometry(0.45, 0.31), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 0, 0.18, 0.0115, 0, 0, s);
  const boot = new THREE.Group(); { const pts = [[0.045, 0], [0.042, 0.1], [0.05, 0.2], [0.062, 0.3], [0.066, 0.31], [0.06, 0.32]].map(p => new THREE.Vector2(...p)); const up = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), M.white); up.position.y = 0.04; boot.add(up); const ft = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 9), M.white); ft.scale.set(0.9, 0.85, 2.1); ft.position.set(0, 0.052, 0.065); boot.add(ft); add(B(0.085, 0.022, 0.23), M.woodDark, 0, 0.011, 0.065, 0, 0, boot); add(B(0.07, 0.03, 0.06), M.woodDark, 0, 0.012, -0.03, 0, 0, boot); boot.position.set(0.62, 0.035, 0.86); boot.rotation.set(0, -0.6, 0); } g.add(boot);   /* set to dry by the pole */
  bakeStill(s, []); bakeStill(boot, []); g.userData = { slate: s, boot }; return g;
}
// The stores, under an oilcloth beside the woodpile: bread, rope, lamp oil. Twelve flasks on day three; nine by night twenty-eight
function stores() {
  const g = new THREE.Group(), less = new THREE.Group(), add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }, B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  for (const x of [-0.33, 0.31]) { add(B(0.58, 0.36, 0.42), M.wood, x, 0.2, -0.2); for (const y of [0.1, 0.3]) add(B(0.6, 0.05, 0.44), M.woodDark, x, y, -0.2); }
  add(B(1.3, 0.05, 0.4), M.wood, 0, 0.1, 0.22); for (const x of [-0.5, 0.5]) add(B(0.08, 0.08, 0.38), M.woodDark, x, 0.04, 0.22);
  for (let i = 0; i < 12; i++) flaskOf(i > 8 ? less : g, -0.08 + (i % 6) * 0.115, 0.125, 0.14 + (i / 6 | 0) * 0.13); g.add(less);
  const crust = flag({ color: '#77624c' }), rope = flag({ color: '#b39a66' }); for (let i = 0; i < 4; i++) { const l = add(new THREE.SphereGeometry(0.1, 12, 8), crust, -0.5 + (i % 2) * 0.19, 0.19, 0.14 + (i >> 1) * 0.14, i); l.scale.set(1.2, 0.72, 0.8); }
  for (let i = 0; i < 4; i++) { const r = add(new THREE.TorusGeometry(0.13 - i * 0.008, 0.022, 6, 20), rope, 0.42, 0.43 + i * 0.034, -0.16); r.rotation.x = Math.PI / 2; }
  // the oilcloth, turned back off the front of it
  const geo = new THREE.PlaneGeometry(1.3, 1.1, 18, 16); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position.array; for (let k = 0; k < p.length; k += 3) { const x = p[k], z = p[k + 2], ox = Math.max(0, Math.abs(x) - 0.47), oz = Math.max(0, Math.abs(z) - 0.29); p[k + 1] = Math.max(0.012, 0.42 - (ox + oz) * 1.7) + Math.sin(x * 11 + z * 6) * 0.01; } geo.computeVertexNormals(); const cl = add(geo, flag({ color: '#3c4a40' }), -0.16, 0, -0.24); cl.rotation.y = 0.05;
  g.userData.less = less; return bakeStill(shadow(g), [less]);
}
// his pack, set down: canvas, two straps, and half a loaf in the top of it wrapped in a lift ticket
function pack() {
  const g = new THREE.Group(), cloth = flag({ color: '#7a6a4c' }), strap = flag({ color: '#4a3626' }), add = (geo, m, x, y, z, rx = 0, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); g.add(o); return o; };
  const b = add(new THREE.CylinderGeometry(0.14, 0.18, 0.34, 12), cloth, 0, 0.17, 0); b.scale.z = 0.72; const m = add(new THREE.TorusGeometry(0.13, 0.026, 6, 18), cloth, 0, 0.34, 0, Math.PI / 2); m.scale.y = 0.75;
  for (const x of [-0.07, 0.07]) add(new THREE.BoxGeometry(0.03, 0.3, 0.012), strap, x, 0.17, 0.125, 0.1); add(new THREE.BoxGeometry(0.2, 0.1, 0.05), cloth, 0, 0.12, 0.14, 0.08);
  const l = add(new THREE.SphereGeometry(0.095, 12, 9), flag({ color: '#7e6850' }), 0.01, 0.4, 0.0, 0, 0.3); l.scale.set(1.15, 0.85, 0.75); const cr = add(new THREE.CircleGeometry(0.07, 12), flag({ color: '#e8d7ac' }), 0.092, 0.403, 0.012, 0, 1.87); cr.scale.set(0.72, 0.82, 1);
  const t = textTexture([['LIFT', 60, 'Georgia, serif', '700']], { w: 256, h: 160, bg: '#d9c99b', border: true, spacing: '6px' }); const tk = add(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 12, 1, true, -1.1, 2.4), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }), -0.015, 0.41, 0.0, 0, 0.1); tk.scale.z = 0.8;
  return bakeStill(shadow(g), []);
}

// the wood line: stumps with the cut still pale, a trunk half sawn into lengths, a short stack, chips where the saw stood
function felling() {
  const g = new THREE.Group(), bark = M.woodDark, rnd = (i) => ((Math.sin(i * 57.3) * 9871.7) % 1 + 1) % 1, chip = flag({ color: '#c9ad7c' });
  const put = (geo, m, x, z, y, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, height(x, z) + y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  FELLED.stumps.forEach(([x, z, r], i) => { const h = 0.3 + rnd(i) * 0.16;
    const s = put(new THREE.CylinderGeometry(r, r * 1.32, h + 0.2, 13), bark, x, z, h / 2 - 0.1); s.rotation.y = i; for (let k = 0; k < 4; k++) { const a = k * 1.57 + i, t = put(new THREE.ConeGeometry(r * 0.42, r * 1.5, 6), bark, x + Math.cos(a) * r * 1.15, z + Math.sin(a) * r * 1.15, 0.02); t.rotation.set(0, -a, 0); t.rotateZ(-1.25); }   /* the roots of it */
    put(new THREE.CircleGeometry(r * 0.985, 20), M.cut, x, z, h + 0.004, -Math.PI / 2, 0, i); const hinge = put(new THREE.BoxGeometry(r * 1.5, 0.07, 0.035), M.cut, x, z, h + 0.02); hinge.rotation.y = i * 1.3;   /* where the last of it tore */
    for (let k = 0; k < 9; k++) { const a = rnd(i * 9 + k) * 6.283, d = r * 1.3 + rnd(i * 7 + k * 3) * 0.7, c = put(new THREE.BoxGeometry(0.05 + rnd(k) * 0.05, 0.012, 0.035), chip, x + Math.cos(a) * d, z + Math.sin(a) * d, 0.012); c.rotation.y = a * 3; } });
  { const [x, z, r] = FELLED.trunk, at = (u) => [x + Math.cos(r) * u, z - Math.sin(r) * u]; let u = -3.1;
    [0.62, 0.6, 0.63, 0.61, 3.0].forEach((L, i) => { const [a, b] = at(u + L / 2), R = 0.25 - i * 0.014, roll = i < 4 ? (rnd(i + 3) - 0.5) * 0.24 : 0, o = put(new THREE.CylinderGeometry(R - (i === 4 ? 0.07 : 0.004), R, L, 12), bark, a, b + roll * 0.4, R * 0.86); o.rotation.set(0, r + roll, -Math.PI / 2, 'YXZ');
      for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry((s > 0 ? R - (i === 4 ? 0.07 : 0.004) : R) * 0.97, 16), M.cut); c.rotation.x = s > 0 ? -Math.PI / 2 : Math.PI / 2; c.position.y = s * (L / 2 + 0.003); o.add(c); }
      if (i === 4) for (const [q, s] of [[-0.7, 1], [0.2, -1], [0.9, 1]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 7), M.cut); c.position.set(-0.16, q, s * 0.1); c.rotation.z = 1.35; o.add(c); }   /* limbed */
      u += L + (i < 4 ? 0.07 : 0); });
    for (let k = 0; k < 26; k++) { const [a, b] = at(-3.2 + rnd(k) * 2.9), c = put(new THREE.BoxGeometry(0.06, 0.012, 0.04), chip, a + (rnd(k + 40) - 0.5) * 0.4, b + (rnd(k + 9) - 0.5) * 1.3, 0.012); c.rotation.y = k; } }
  { const [x, z, r] = FELLED.stack; let i = 0; for (let row = 0; row < 3; row++) for (let k = 0; k < 4 - row; k++) { const R = 0.12 + rnd(i++) * 0.02, w = (k - (3 - row) / 2) * 0.27, o = put(new THREE.CylinderGeometry(R, R, 1.0, 9), i % 3 ? M.wood : bark, x + Math.sin(r) * w, z + Math.cos(r) * w, R + row * 0.21); o.rotation.set(0, r, Math.PI / 2, 'YXZ'); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(R * 0.96, 12), M.cut); c.rotation.x = -s * Math.PI / 2; c.position.y = s * 0.503; o.add(c); } } }
  // the drowned tree: barkless, silver, its roots still on it
  { const [x, z, r] = FELLED.drift, silver = timber({ color: '#a9a294' }), t = new THREE.Group(); t.position.set(x, height(x, z) + 0.16, z); t.rotation.set(0, r, 0.03); g.add(t);
    const rod = (a, b, r0, r1) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, A.distanceTo(B), 9), silver); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); t.add(o); };
    rod([-1.7, 0.08, 0], [0.4, 0.05, 0.05], 0.24, 0.2); rod([0.38, 0.05, 0.05], [2.4, 0.18, -0.12], 0.2, 0.09); rod([0.7, 0.1, 0.02], [1.5, 0.75, 0.55], 0.08, 0.025); rod([1.5, 0.12, -0.04], [2.1, 0.7, -0.6], 0.06, 0.02); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + 0.3; rod([-1.6, 0.1, 0], [-2.0 - (k % 3) * 0.12, 0.14 + Math.sin(a) * 0.55, Math.cos(a) * 0.6], 0.085, 0.02); } }
  return bakeStill(shadow(g), []);
}

export function buildProps() {
  const group = new THREE.Group(), anim = [], blockers = [];
  const ix = ISLE.x, iz = ISLE.z;
  const vent = place(ventStack(), ix, iz); group.add(vent);
  const at = (o, [x, z, r = 0]) => { place(o, x, z); o.rotation.y = r; group.add(o); return o; }; blockers.push(...campSolids());
  const board = at(rankingBoard(), CAMP.board);
  const inside = [chestTent(), slateTent()]; CAMP.tents.forEach((t, i) => { const g = tent('violet', true); shadow(inside[i]); g.add(inside[i]); at(g, t); });
  for (const t of CAMP.behind) lean(at(tent(), t), 2.4, 2.2);
  const store = lean(at(stores(), CAMP.stores), 1.2, 0.8), bag = at(pack(), CAMP.pack);
  const fire = place(fireRing(), 3.3, 9.6); group.add(fire);
  group.add(felling()); for (const [x, z, r] of FELLED.stumps) blockers.push([x, z, r + 0.1, 1]);
  anim.push((t) => { const u = fire.userData; u.ember.material.emissiveIntensity = 1.4 + Math.sin(t * 9) * 0.3 + Math.sin(t * 23) * 0.15; });
  const wood = at(woodpile(), CAMP.wood);
  const pump = at(pumpHouse(), CAMP.pump);   // south-west of the fire, as the story has it
  let turn = 0, flow = 0;
  anim.push((t) => { const u = pump.userData; u.wheel.rotation.z = turn; u.needle.rotation.z = 1.2 - flow * 2.2; u.water.visible = flow > 0.6; });
  const c1 = at(cairn('violet', true), CAMP.cairns[0]);
  const c2 = at(cairn('violet', true), CAMP.cairns[1]); c2.scale.setScalar(0.8); c2.rotation.y = 0.5;
  const c3 = place(cairn('teal', false), 11.5, -8.6); c3.rotation.y = 2.4; group.add(c3);
  const vs = at(houseStandard('violet'), [...CAMP.stand, 2.6]);
  at(cache(), CAMP.cache);
  // the far bank: Teal's line under its standards, and the Watcher where the Assay is being watched
  const theirs = [];
  for (const [x, z, k] of [[-7, -10.5, 'teal'], [-1.5, -12, 'watch'], [4.5, -11.5, 'teal'], [9.5, -9.5, 'teal']]) {
    const s = place(k === 'watch' ? standard() : houseStandard(k), x, z); s.rotation.y = Math.PI + (x * 0.03); group.add(s); if (k === 'teal') theirs.push(s); blockers.push([x, z, 0.3]);
  }
  // what the days add (the counts are the words': two cairns, then six, then nine; one standard, then two, then Violet, Teal and
  // Amber). Where each stands is OURS. Hidden until the day that has them
  const later = [[-4.3, 4.2, 6], [-2.55, 3.0, 6], [-3.95, 2.9, 6], [-1.25, 3.4, 6], [-5.3, 3.5, 9], [-4.9, 2.5, 9], [-2.1, 2.3, 9]].map(([x, z, n], i) => { const c = place(cairn('violet', false), x, z); c.scale.setScalar(0.74 + (i * 7 % 4) * 0.07); c.rotation.y = i * 1.9; c.visible = false; group.add(c); return [c, n]; });
  const won = [['teal', 8.5, 10.7, 26], ['amber', 9.3, 10.1, 34]].map(([h, x, z, d]) => { const s = place(houseStandard(h), x, z); s.rotation.y = 2.5; s.visible = false; group.add(s); return [s, d]; });
  // Teal's island (canon: the old game's island map). The only pump house in the valley, a gas line off the vent stack
  // for their lamps, three tents, their standard at the east end, their dead behind the pump house, a patron's crate
  // not yet unhooked, and their board on the south bank facing the ford, so that we can read it. Laid out in isle.js.
  const isle = new THREE.Group(), L = ISLAND; group.add(isle);
  const on = (o, dx, dz, ry = 0) => { place(o, ix + dx, iz + dz); o.rotation.y = ry; isle.add(o); return o; };
  const box = (g, m, w, h, d, x, y, z, ry = 0, rx = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.set(rx, ry, 0); g.add(b); return b; };
  const rod = (g, m, r, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), m); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); g.add(c); return c; };
  for (const [x, z, r, low] of islandSolids()) blockers.push(low ? [ix + x, iz + z, r, 1] : [ix + x, iz + z, r]);
  const ipump = on(pumpHouse(), ...L.pump); ipump.userData.water.visible = false;
  // the gas line: out through the pump house wall and down into the rock, and up again at the foot of the stack with a wheel of its own (the words: "one wheel on it")
  { const g = new THREE.Group(); rod(g, M.bronze, 0.05, [-0.9, 0.62, 0.55], [-1.42, 0.62, 0.55]); rod(g, M.bronze, 0.05, [-1.42, 0.65, 0.55], [-1.42, -0.2, 0.55]); on(shadow(g), ...L.pump);
    const f = new THREE.Group(); rod(f, M.bronze, 0.06, [0, -0.2, 0], [0, 1.38, 0]); rod(f, M.bronze, 0.06, [0, 1.34, 0], [0, 1.34, -1.5]); for (const y of [0.3, 0.85, 1.34]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12), M.iron); c.position.y = y; f.add(c); }
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 20), M.iron); w.position.set(0, 0.85, 0.16); f.add(w); rod(f, M.iron, 0.016, [0, 0.85, 0], [0, 0.85, 0.17]); box(f, M.iron, 0.3, 0.02, 0.02, 0, 0.85, 0.16); box(f, M.iron, 0.02, 0.3, 0.02, 0, 0.85, 0.16);
    on(shadow(f), ...L.riser); }
  for (const t of L.tents) on(tent('teal'), ...t);
  const istd = on(houseStandard('teal'), ...L.stand, 2.2);
  { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13 + (i % 3) * 0.02, 0), M.found); r.position.set(Math.cos(a) * 0.16, 0.05, Math.sin(a) * 0.16); r.rotation.y = i; r.scale.y = 0.7; g.add(r); } on(shadow(g), ...L.stand); }   // the stones that hold it up: an empty socket in the ground, once it is gone
  for (const [x, z, ry, s] of L.cairns) on(cairn('teal', false), x, z, ry).scale.setScalar(s);
  { const cr = new THREE.Group(); box(cr, M.white, 0.8, 0.5, 0.6, 0, 0.27, 0); for (const x of [-0.41, 0.41]) for (const z of [-0.31, 0.31]) box(cr, M.gilt, 0.05, 0.56, 0.05, x, 0.28, z); for (const y of [0.03, 0.53]) box(cr, M.gilt, 0.86, 0.035, 0.66, 0, y, 0);
    rod(cr, M.gilt, 0.012, [0, 1.0, 0], [0, 9.5, 0]); for (const x of [-0.4, 0.4]) for (const z of [-0.3, 0.3]) rod(cr, M.gilt, 0.009, [x, 0.55, z], [0, 1.02, 0]);
    { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14), M.gilt); ring.position.y = 1.04; cr.add(ring); }
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.15), new THREE.MeshStandardMaterial({ map: textTexture([["PATRON'S CREDIT", 54, 'Georgia, serif', '700']], { w: 512, h: 154, bg: '#efe9da', ink: '#8a6a24', border: true, spacing: '3px' }), roughness: 0.6 })); pl.position.set(-0.02, 0.36, 0.305); cr.add(pl);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14), M.gilt); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0.18, 0.31); cr.add(sl); on(shadow(cr), ...L.crate, 0.3); }
  const tb = on(rankingBoard(), ...L.board); tb.userData.paint({ violet: 11, teal: 2 });
  // the captain's own board, by his tent: his cadets, one to forty, and the bottom three underlined
  { const g = new THREE.Group(); for (const x of [-0.48, 0.48]) box(g, M.woodDark, 0.07, 1.65, 0.07, x, 0.82, 0); box(g, M.wood, 1.05, 0.95, 0.04, 0, 1.12, 0);
    const c = document.createElement('canvas'); c.width = 512; c.height = 448; const x = c.getContext('2d'); x.fillStyle = '#e6dcc2'; x.fillRect(0, 0, 512, 448); x.fillStyle = '#23655f'; x.fillRect(0, 0, 512, 34);
    let sd = 5; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; x.fillStyle = '#2a2118'; x.font = '600 21px Georgia, serif'; x.textBaseline = 'middle';
    for (let i = 0; i < 40; i++) { const px = 16 + (i / 10 | 0) * 124, y = 62 + (i % 10) * 39; x.fillStyle = '#2a2118'; x.fillText(String(i + 1), px, y); x.fillStyle = 'rgba(42,33,24,.75)'; const w = 44 + r() * 34; for (let k = 0; k < w; k += 7) x.fillRect(px + 30 + k, y - 5 + r() * 4, 5, 7 + r() * 4); if (i > 36) { x.fillStyle = '#a02a20'; x.fillRect(px - 2, y + 13, 34 + w, 4); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.84), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); p.position.set(0, 1.12, 0.023); g.add(p); on(shadow(g), ...L.rank); }
  // their lamps: a shade on a post, lit off the stack
  const lampOn = new THREE.MeshStandardMaterial({ color: '#ffe090', emissive: '#ffcf70', emissiveIntensity: 2.4, roughness: 0.5 }), lamps = [];
  const shade = (g, y) => { const sh = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 12, 1, true), M.bronze); sh.position.y = y + 0.12; g.add(sh); };
  const glow = (g, y, r = 0.1) => { const gb = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), lampOn); gb.position.y = y; g.add(gb); return gb; };
  for (const [dx, dz] of L.lamps) { const g = new THREE.Group(), po = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 2.3, 7), M.iron); po.position.y = 1.15; g.add(po);
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.12, 8), M.found); ft.position.y = 0.05; g.add(ft); rod(g, M.bronze, 0.014, [0.05, 0, 0.02], [0.045, 2.2, 0.02]); shade(g, 2.3);
    const gb = glow(g, 2.3); on(shadow(g), dx, dz); gb.castShadow = false; lamps.push(gb); }
  // their cook-fire: an Assayer's lamp stood in a ring of stones with its shade off beside it, a pot over it, and two logs to sit on
  { const g = new THREE.Group(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), M.found); r.position.set(Math.cos(a) * 0.36, 0.05, Math.sin(a) * 0.36); r.scale.y = 0.65; r.rotation.y = i * 2; g.add(r); }
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 12), M.bronze); b.position.y = 0.08; g.add(b); const gb = glow(g, 0.23, 0.085);
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; rod(g, M.iron, 0.012, [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42], [0, 0.98, 0]); } rod(g, M.iron, 0.006, [0, 0.98, 0], [0, 0.72, 0]);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.2, 14), M.iron); pot.position.y = 0.56; g.add(pot); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 12, 1, true), M.bronze); sh.position.set(0.62, 0.08, 0.28); g.add(sh);
    for (const [x, z, a] of [[-0.95, 0.35, 0.35], [0.1, -1.0, 1.45]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.1, 9), M.woodDark); l.rotation.set(Math.PI / 2, 0, a); l.position.set(x, 0.11, z); g.add(l); }
    on(shadow(g), ...L.cook); gb.castShadow = false; }
  // on the nights he comes: the ones the tents do not hold, asleep where they lay down, boots beside them, all but one or two
  const asleep = new THREE.Group(); asleep.visible = false; isle.add(asleep);
  { const wool = [flag({ color: '#3c5c58' }), flag({ color: '#6b6455' }), flag({ color: '#2c6660' })], hair = ['#2a1c14', '#6b4a2a', '#b08a4a', '#1a1614'].map(c => flag({ color: c })), skin = flag({ color: '#c99a7c' }), mat = flag({ color: '#a79a7c' });
    L.beds.forEach(([x, z, ry], i) => { const g = new THREE.Group(), curl = i % 2 ? 1 : -1, bk = (c, v) => c * v;
      box(g, mat, 0.74, 0.035, 1.9, 0, 0.02, 0.05);
      // one body under a blanket: a long low mound, highest at the hip and the shoulder, the knees drawn up to one side
      { const geo = new THREE.PlaneGeometry(0.86, 1.5, 12, 18); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position.array; for (let k = 0; k < p.length; k += 3) { const u = p[k], v = p[k + 2], mid = curl * 0.12 * Math.sin((v + 0.75) * 2.2), w = 0.27 - Math.max(0, v) * 0.09, e = Math.max(0, 1 - ((u - mid) / w) ** 2), hi = 0.2 + 0.07 * Math.exp(-((v + 0.5) ** 2) / 0.03) + 0.06 * Math.exp(-((v - 0.05) ** 2) / 0.04) - Math.max(0, v - 0.3) * 0.12, end = Math.min(1, (0.75 - Math.abs(v)) * 7);
          p[k + 1] = 0.045 + Math.sqrt(e) * hi * Math.max(0.12, end) + Math.sin(u * 23 + v * 9 + i) * 0.008; } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, wool[i % 3]); m.position.z = 0.22; g.add(m); }
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 9), skin); hd.position.set(bk(curl, 0.03), 0.13, -0.66); hd.scale.set(0.9, 0.95, 1.12); g.add(hd);
      const hr = new THREE.Mesh(new THREE.SphereGeometry(0.112, 12, 9, 0, 6.283, 0, 1.75), hair[i % 4]); hr.position.set(bk(-curl, 0.012), 0.137, -0.69); hr.rotation.set(-0.75, 0, bk(curl, 0.75)); hr.scale.set(0.95, 1, 1.1); g.add(hr);
      const pil = box(g, wool[(i + 1) % 3], 0.42, 0.09, 0.24, 0, 0.05, -0.72); pil.rotation.y = 0.1 * curl;
      if (i % 4 !== 2) for (const k of [0, 1]) { const b = new THREE.Group(); b.position.set(bk(-curl, 0.52) + k * 0.13, 0, 0.62 + k * 0.05); b.rotation.y = 0.3 * curl + k * 0.25; const sf = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.26, 9), M.woodDark); sf.position.y = 0.17; b.add(sf); box(b, M.woodDark, 0.09, 0.07, 0.24, 0, 0.035, 0.06); g.add(b); }
      shadow(g); place(g, ix + x, iz + z); g.rotation.y = ry; asleep.add(g); });
    bakeStill(asleep, []); }
  const P = L.pump, lampL = [[-5.0, 1.0, 20], [4.9, 0.9, 20]].map(([dx, dz, I], i) => {
    const l = i ? new THREE.PointLight('#ffd890', 0, 15, 1.55) : { position: new THREE.Vector3(), userData: {}, intensity: 0 };   // the first is lent by the lightning (ford.js): no storm that night, and an unlit light costs as much as a lit one
    l.position.set(ix + dx, height(ix + dx, iz + dz) + 2.5, iz + dz); l.userData.I = I; if (i) isle.add(l); return l; });
  const island = {
    at: [ix, iz], lampAt: L.lamps.map(([dx, dz]) => [ix + dx, iz + dz]), stdAt: [ix + L.stand[0], iz + L.stand[1]], pumpAt: [ix + P[0], iz + P[1]],
    // the lamps: lit as they always are, or out for an hour; the light they throw is only paid for on the night he is there
    lent: lampL[0],
    lamps(lit, night = false) { lampOn.emissiveIntensity = lit ? 2.4 : 0; lampOn.color.set(lit ? '#ffe090' : '#3a3830'); for (const l of lampL) l.intensity = lit && night ? l.userData.I : 0; ipump.userData.needle.rotation.z = lit ? -0.6 : 0.9; },
    standard(v) { istd.visible = v; }, sleepers(v) { asleep.visible = v; }, breathe(k) { asleep.scale.y = 1 + 0.055 * k; asleep.position.y = -height(ix + L.stand[0], iz + L.stand[1]) * 0.055 * k; },
  };
  // cloth moves in the wind, from the pole out
  group.traverse(o => {
    const b = o.userData && o.userData.banner; if (!b) return; const W = o.userData.w, x0 = o.position.x, p0 = b.geometry.attributes.position.array.slice();
    let mn = Infinity; for (let i = 0; i < p0.length; i += 3) mn = Math.min(mn, p0[i]);
    anim.push((t) => { const p = b.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const u = (p0[i] - mn) / W; p[i + 2] = Math.sin(t * 2.2 + u * 4 + x0) * 0.09 * u; } b.geometry.attributes.position.needsUpdate = true; });
  });
  group.traverse(o => { const r = o.userData && o.userData.ribbon; if (r) { const ph = o.position.x; anim.push((t) => { r.rotation.z = 0.45 + Math.sin(t * 2.6 + ph) * 0.2; }); } });
  // day three: the ring cold, then lit; the wood taken; the pump made to draw
  bag.visible = false; inside[1].userData.boot.visible = false;
  let burn = 'kept', dark = false;
  const camp = {
    night(v) { dark = v; camp.fire(burn); },   /* a kept fire is embers by day, and burns low after dark */
    fire(state) { const u = fire.userData; burn = state; u.flames.scale.setScalar(state === 'lit' ? 1 : 0.72); u.ember.visible = state !== 'cold' && state !== 'laid'; u.logs.visible = state !== 'cold'; u.flames.visible = state === 'lit' || (state === 'kept' && dark); },
    // the camp as it is on a day: the board as painted that morning, the cairns, the standards taken. 0: as the fights have it
    day(d) { bag.visible = d === 3; if (d) store.userData.less.visible = d < 28; inside[1].userData.slate.visible = d < 28; inside[1].userData.boot.visible = d === 28;
      const n = d >= 49 ? 9 : d >= 26 ? 6 : 2; for (const [c, k] of later) c.visible = n >= k; for (const [s, k] of won) s.visible = d >= k; board.userData.paint(d >= 49 ? { violet: 1 } : d >= 28 ? { violet: 4 } : { violet: 11, teal: 2 }); },
    // on a day that is fought: only what stands clear of the fight. The board as it was painted that dawn, and the standards taken
    stands(d) { for (const [s, k] of won) s.visible = d >= k; board.userData.paint(d >= 49 ? { violet: 1 } : d >= 28 ? { violet: 4 } : { violet: 11, teal: 2 }); },
    theirs(v) { for (const s of theirs) s.visible = v; },   // Teal's standards on the far bank: gone once Teal has crossed over
    taken(h, v) { const w = won[h === 'teal' ? 0 : 1]; w[0].visible = v; return w[0].position; },   // a House's standard, planted in Violet's camp for the shot that says so
    woodTaken(v) { for (const l of wood.userData.top) l.visible = !v; },
    pump(t, f) { turn = t; flow = f; },
    fireAt: new THREE.Vector3(3.3, height(3.3, 9.6), 9.6), woodAt: [8.8, 6.4], pumpAt: [-6.4, 10.8],
  };
  // The rest of it never moves: joined across the whole valley, a mesh for each material. Left out: what is animated, lit, taken or put away
  const moves = [vent, istd, asleep, bag, store.userData.less, inside[1].userData.slate, inside[1].userData.boot, ...later.map(c => c[0]), ...won.map(s => s[0]), fire.userData.ember, fire.userData.logs, fire.userData.flames, ...wood.userData.top, ...[pump, ipump].flatMap(p => [p.userData.wheel, p.userData.needle, p.userData.water])];
  group.traverse(o => { const u = o.userData; if (u?.banner) moves.push(u.banner); if (u?.ribbon) moves.push(u.ribbon); });
  bakeStill(group, moves, true); oneShade(group, moves);
  return { group, vent, update: (t) => anim.forEach(f => f(t)), blockers, camp, island, ventTop: vent.localToWorld(vent.userData.top.clone()) };
}
