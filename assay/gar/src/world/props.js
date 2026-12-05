// Landmarks and environmental storytelling at the Ford. Text on objects is canon and quoted exactly.
import * as THREE from 'three';
import { makeMaterial, wearState } from '../render/materials.js';
import { height, RIVER } from './terrain.js';

const wear = wearState(); wear.uDirt.value = 0.35; wear.uSoot.value = 0.25; wear.uScratch.value = 0.3;
const M = {
  iron: makeMaterial('steel', { color: '#4b4a47', rough: 0.55 }, wear),
  bronze: makeMaterial('bronze', { color: '#8e6235' }, wear),
  wood: makeMaterial('leather', { color: '#5a4430', rough: 0.85 }, wear),
  woodDark: makeMaterial('leather', { color: '#3c2d20', rough: 0.9 }, wear),
  canvas: makeMaterial('cloth', { color: '#b9ae93', side: THREE.DoubleSide }, wear),
  ivory: makeMaterial('cloth', { color: '#e6dcc4', side: THREE.DoubleSide }, wear),
  gilt: makeMaterial('gilt', {}, wear),
  stone: makeMaterial('plate', { color: '#7b776c', rough: 0.9, clearcoat: 0 }, wear),
};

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
const place = (o, x, z, y = 0) => { o.position.set(x, height(x, z) + y, z); return o; };
const shadow = (o) => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

// The vent stack on Teal's island: an Authority vent, sealed, drawn from below.
function ventStack() {
  const g = new THREE.Group();
  const H = 14;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, H, 24, 1, true), M.iron); body.position.y = H / 2; g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.95, 0.8, 24), M.iron); cap.position.y = H + 0.2; g.add(cap);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.86, 24), makeMaterial('dark', {}, wear)); mouth.rotation.x = -Math.PI / 2; mouth.position.y = H + 0.61; g.add(mouth);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(1.2 - i * 0.04, 0.07, 6, 28), M.bronze); b.rotation.x = Math.PI / 2; b.position.y = 1 + i * 1.95; g.add(b); }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 1.2, 8), M.stone); base.position.y = 0.4; g.add(base);
  // the seal: a bronze collar with a lock-bar
  const seal = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.3, 0.3), M.bronze); seal.position.set(0, 2.4, 1.15); g.add(seal);
  // the plates
  const plate = (lines, y, w = 1.5, h = 0.42) => {
    const t = textTexture(lines, { bg: '#2d2a24', ink: '#d4b06a', w: 1024, h: 288, border: true, lh: 70, spacing: '3px' });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, metalness: 0.6, roughness: 0.45 }));
    m.position.set(0, y, 1.17 - (y - 1.6) * 0.0045); g.add(m);
  };
  plate([['DRAWN FROM RISER NINE', 62]], 1.75);
  plate([['AUTHORITY VENT · SEALED BY THE COUNT', 50]], 1.25, 1.9, 0.36);
  // heat shimmer and a thin plume would come from here
  g.userData.top = new THREE.Vector3(0, H + 0.7, 0);
  return shadow(g);
}

// The ranking board at the camp.
function rankingBoard() {
  const g = new THREE.Group();
  for (const x of [-0.9, 0.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.3, 0.12), M.woodDark); p.position.set(x, 1.15, 0); g.add(p); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.25, 0.06), M.wood); board.position.set(0, 1.55, 0); g.add(board);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.06, 0.4), M.woodDark); roof.position.set(0, 2.25, 0.05); roof.rotation.x = 0.25; g.add(roof);
  const sheet = textTexture([
    ['DAY NINETEEN', 40, 'Georgia, serif', '700'],
    ['· STANDING ·', 24],
    ['VIOLET ............ —', 30], ['TEAL ............... —', 30],
    ['', 10],
    ['Positions are provisional. Debts are not.', 28, 'Georgia, serif', 'italic 500'],
  ], { w: 768, h: 512, grain: true, lh: 62, top: 70 });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.08), new THREE.MeshStandardMaterial({ map: sheet, roughness: 0.9 }));
  paper.position.set(0, 1.55, 0.035); paper.rotation.z = 0.012; g.add(paper);
  for (const [x, y] of [[-0.78, 2.04], [0.78, 2.04], [-0.78, 1.06], [0.78, 1.06]]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), M.iron); n.position.set(x, y, 0.045); g.add(n); }
  return shadow(g);
}

function tent() {
  const g = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  const w = 1.3, L = 2.4, h = 1.35;
  const P = [-w, 0, -L / 2, 0, h, -L / 2, w, 0, -L / 2, -w, 0, L / 2, 0, h, L / 2, w, 0, L / 2];
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex([0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 0, 2, 1]);
  geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, M.canvas));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, L + 0.4, 6), M.woodDark); pole.rotation.x = Math.PI / 2; pole.position.y = h; g.add(pole);
  // House Violet's pennant on the ridge
  const pen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), makeMaterial('cloth', { color: '#4b2a70', side: THREE.DoubleSide }, wear)); pen.position.set(0.25, h + 0.5, L / 2 + 0.2); g.add(pen);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 5), M.woodDark); st.position.set(0, h + 0.3, L / 2 + 0.2); g.add(st);
  return shadow(g);
}
function fireRing() {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), M.stone); s.position.set(Math.cos(a) * 0.45, 0.06, Math.sin(a) * 0.45); s.scale.y = 0.6; g.add(s); }
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), M.woodDark); l.rotation.set(Math.PI / 2, 0, i * 0.8); l.position.y = 0.06; g.add(l); }
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 6), new THREE.MeshStandardMaterial({ color: '#3a1a0a', emissive: '#ff6a1a', emissiveIntensity: 1.6 })); ember.scale.y = 0.35; ember.position.y = 0.04; g.add(ember);
  g.userData.ember = ember;
  return shadow(g);
}
function cairn() {
  const g = new THREE.Group();
  let y = 0;
  for (let i = 0; i < 6; i++) { const s = 0.36 - i * 0.05; const r = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), M.stone); r.scale.y = 0.55; r.position.set((Math.random() - 0.5) * 0.06, y + s * 0.5, 0); r.rotation.y = i; g.add(r); y += s * 0.85; }
  return shadow(g);
}
// Watcher standards: ivory pennants with a gilt band, where the watching cadets stand.
function standard() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.2, 6), M.woodDark); pole.position.y = 1.6; g.add(pole);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), M.gilt); fin.position.y = 3.3; g.add(fin);
  const geo = new THREE.PlaneGeometry(0.55, 1.2, 4, 8); geo.translate(0.3, 2.45, 0);
  const banner = new THREE.Mesh(geo, M.ivory); g.add(banner);
  const band = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.08), M.gilt); band.position.set(0.3, 1.98, 0.004); g.add(band);
  g.userData.banner = banner;
  return shadow(g);
}
// A white-ribboned cache on a stump: the Assay's prizes come with a sentence attached.
function cache() {
  const g = new THREE.Group();
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.55, 12), M.woodDark); stump.position.y = 0.27; g.add(stump);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.4), M.wood); box.position.y = 0.7; g.add(box);
  const rib = makeMaterial('cloth', { color: '#f3efe6' }, wearState());
  for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.05), rib); b.rotation.y = r; b.position.y = 0.7; if (r) b.scale.x = 0.75; g.add(b); }
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.14), new THREE.MeshStandardMaterial({ map: textTexture([['A result must be earned.', 40, 'Georgia, serif', 'italic 500']], { w: 512, h: 200, grain: true }), side: THREE.DoubleSide }));
  tag.position.set(0.12, 0.62, 0.23); tag.rotation.set(-0.2, 0.2, 0.1); g.add(tag);
  return shadow(g);
}

export function buildProps() {
  const group = new THREE.Group(), anim = [], blockers = [];
  const ix = -26, iz = RIVER.center(-26);
  const vent = place(ventStack(), ix, iz); group.add(vent);
  const board = place(rankingBoard(), 6.2, 7.6); board.rotation.y = -0.5; group.add(board); blockers.push([6.2, 7.6, 1.0]);
  const t1 = place(tent(), 1.2, 12.2); t1.rotation.y = 0.3; group.add(t1); blockers.push([1.2, 12.2, 1.6]);
  const t2 = place(tent(), 5.6, 12.6); t2.rotation.y = -0.4; group.add(t2); blockers.push([5.6, 12.6, 1.6]);
  const fire = place(fireRing(), 3.3, 9.6); group.add(fire); anim.push((t) => { fire.userData.ember.material.emissiveIntensity = 1.4 + Math.sin(t * 9) * 0.3 + Math.sin(t * 23) * 0.15; });
  const c1 = place(cairn(), -3.2, 3.6); group.add(c1); blockers.push([-3.2, 3.6, 0.5]);
  const ca = place(cache(), -9.5, 6.5); group.add(ca); blockers.push([-9.5, 6.5, 0.6]);
  // the watchers' line on the far bank
  for (const [x, z] of [[-7, -10.5], [-1.5, -12], [4.5, -11.5], [9.5, -9.5]]) {
    const s = place(standard(), x, z); s.rotation.y = Math.PI + (x * 0.03); group.add(s); blockers.push([x, z, 0.3]);
    const b = s.userData.banner, p0 = b.geometry.attributes.position.array.slice();
    anim.push((t) => { const p = b.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const u = (p0[i] - 0.025) / 0.55; p[i + 2] = Math.sin(t * 2.2 + u * 4 + x) * 0.09 * u; } b.geometry.attributes.position.needsUpdate = true; });
  }
  return { group, update: (t) => anim.forEach(f => f(t)), blockers, ventTop: vent.localToWorld(vent.userData.top.clone()) };
}
