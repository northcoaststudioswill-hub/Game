// The Keep, the last day of the Assay. Canon: Lucan Aurel holds it; his mother, the High Auditor, watches
// from the dais and does not get up; a House that is out of the Assay grounds its blade point-down at the
// edge of the keep, a ribbon on the hilt, and on the last day there are ten. The stone, the parapet and how
// the dais is laid out are ours.
import * as THREE from 'three';
import { makeMaterial, wearState } from '../render/materials.js';
import { masonry, timber, flag, bakeStill } from './surfaces.js';
import { watcherTexture, boardBars } from './props.js';
import { FADE } from './forest.js';

export const KEEP = { x: 0, z: -90, hw: 6.4, hd: 3.6 };   // well outside the valley, like the sealed room

const wear = wearState(); wear.uDirt.value = 0.35; wear.uSoot.value = 0.1; wear.uScratch.value = 0.3;
const M = {
  stone: masonry({ color: '#ddd6c6', course: 0.25, block: 0.46, moss: 0.3 }), wall: masonry({ color: '#cfc8b7', course: 0.5, block: 0.95, moss: 0.35, foot: -40 }),
  marble: masonry({ color: '#e6e0d2', course: 0.22, block: 1.5, moss: 0, rough: 0.6 }), cope: masonry({ color: '#ebe5d6', course: 9, block: 0.9, moss: 0.25 }),
  dark: makeMaterial('plate', { color: '#7d776a', rough: 0.95, clearcoat: 0 }, wear), slot: new THREE.MeshBasicMaterial({ color: '#15130f' }), tile: masonry({ color: '#64748f', course: 0.24, block: 0.3, moss: 0.2, foot: -40 }),
  gilt: makeMaterial('gilt', {}, wear),
  steel: makeMaterial('steel', { color: '#c8ccd2', rough: 0.35 }, wearState()),
  robe: makeMaterial('cloth', { color: '#f2ede4' }, wearState()),
  warden: makeMaterial('plate', { color: '#8c9096', rough: 0.6 }, wearState()),
  wood: timber({ color: '#6a5238' }),
};
// the floor: one picture of all of it. Marble flags, no two the same, worn pale where people walk; cracks, weather in the corners;
// and let into the middle in gilt, the sun of the Watcher that the last two are to fight on (canon: the keep's floor has its gold inlay)
function flags(W, D) {
  const PX = 1024, PY = 768, c = document.createElement('canvas'); c.width = PX; c.height = PY; const g = c.getContext('2d'), kx = PX / W, ky = PY / D;
  let s = 41; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#8d8778'; g.fillRect(0, 0, PX, PY);
  const vein = (x, y, w, h) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = `rgba(${r() < 0.5 ? '120,112,98' : '236,230,216'},${0.12 + r() * 0.2})`; g.lineWidth = 0.6 + r() * 1.2; for (let k = 0; k < 2; k++) { let vx = x + r() * w, vy = y; g.beginPath(); g.moveTo(vx, vy); while (vy < y + h) { vx += (r() - 0.45) * 14; vy += 4 + r() * 9; g.lineTo(vx, vy); } g.stroke(); } g.restore(); };
  const rh = 0.86 * ky; for (let y = 0, row = 0; y < PY; y += rh, row++) { let x = (row % 2) * -0.5 * kx; while (x < PX) { const w = (0.95 + r() * 0.6) * kx, k = 0.88 + r() * 0.15, q = r(); g.fillStyle = q < 0.14 ? `rgb(${168 * k | 0},${168 * k | 0},${166 * k | 0})` : `rgb(${206 * k | 0},${199 * k | 0},${182 * k | 0})`; g.fillRect(x + 1, y + 1, w - 2, rh - 2); g.fillStyle = 'rgba(255,250,236,.16)'; g.fillRect(x + 1, y + 1, w - 2, 1.4); vein(x + 2, y + 2, w - 4, rh - 4); if (r() < 0.12) { g.strokeStyle = 'rgba(52,46,36,.55)'; g.lineWidth = 1; let cx = x + r() * w, cy = y + 2; g.beginPath(); g.moveTo(cx, cy); for (let k2 = 0; k2 < 6; k2++) { cx += (r() - 0.5) * 16; cy += rh / 6; g.lineTo(cx, cy); } g.stroke(); } x += w; } }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(48,40,28,${r() * 0.09})`; g.fillRect(r() * PX, r() * PY, 1 + r() * 4, 1 + r() * 2); }
  const cx = PX / 2, cy = PY / 2 + 2.5 * ky, disc = (R, w) => { g.lineWidth = w * kx; g.beginPath(); g.ellipse(cx, cy, R * kx, R * ky, 0, 0, 7); g.stroke(); };   /* the middle of the fighting floor, not of the slab */
  const worn = g.createRadialGradient(cx, cy, 0, cx, cy, 4.6 * kx); worn.addColorStop(0, 'rgba(244,238,222,.3)'); worn.addColorStop(0.7, 'rgba(244,238,222,.14)'); worn.addColorStop(1, 'rgba(244,238,222,0)'); g.fillStyle = worn; g.fillRect(0, 0, PX, PY);
  g.strokeStyle = '#a87c30'; g.fillStyle = '#b3873a'; disc(2.75, 0.07); disc(2.55, 0.025); disc(1.0, 0.05);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, o = i % 2 ? 1.75 : 2.35, w = 0.055, P = (R, b) => [cx + Math.cos(b) * R * kx, cy + Math.sin(b) * R * ky]; g.beginPath(); g.moveTo(...P(1.14, a - w)); g.lineTo(...P(o, a)); g.lineTo(...P(1.14, a + w)); g.fill(); }
  g.beginPath(); g.moveTo(cx - 0.72 * kx, cy); g.quadraticCurveTo(cx, cy - 0.62 * ky, cx + 0.72 * kx, cy); g.quadraticCurveTo(cx, cy + 0.62 * ky, cx - 0.72 * kx, cy); g.lineWidth = 0.05 * kx; g.stroke(); g.beginPath(); g.ellipse(cx, cy, 0.2 * kx, 0.2 * ky, 0, 0, 7); g.fill();
  for (let i = 0; i < 420; i++) { const a = r() * 7, R = 0.9 + r() * 2; g.fillStyle = `rgba(196,188,170,${0.3 + r() * 0.4})`; g.fillRect(cx + Math.cos(a) * R * kx, cy + Math.sin(a) * R * ky, 1 + r() * 5, 1 + r() * 2); }   /* scuffed: it has been fought on */
  for (const [x, y, w, h] of [[0, 0, PX, 40], [0, PY - 46, PX, 46], [0, 0, 44, PY], [PX - 44, 0, 44, PY]]) { const v = w > h, q = v ? g.createLinearGradient(0, y ? PY : 0, 0, y ? y : h) : g.createLinearGradient(x ? PX : 0, 0, x ? x : w, 0); q.addColorStop(0, 'rgba(66,64,40,.5)'); q.addColorStop(1, 'rgba(66,64,40,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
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
  const still = new THREE.Group(); group.add(still);   /* all that never moves, joined at the end */
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, D * 2 + 5), new THREE.MeshStandardMaterial({ map: flags(W * 2, D * 2 + 5), roughness: 0.62, envMapIntensity: 0.6 })); top.rotation.x = -Math.PI / 2; top.position.set(0, 0, -2.5); top.receiveShadow = true; group.add(top);
  // the tower under it, so the edge is the edge of something
  box(W * 2 + 0.6, 30, D * 2 + 5.6, M.wall, 0, -15.02, -2.5, still);
  // the parapet: a low wall, merlons with a coping laid over each, and an arrow slit in every other one
  const merlon = (x, z, along, k) => { const w = along ? 0.8 : 0.5, d = along ? 0.5 : 0.8; box(w, 1.0, d, M.stone, x, 0.5, z, still); box(w + 0.12, 0.1, d + 0.12, M.cope, x, 1.05, z, still);
    if (k % 2) { const s = along ? 1 : 0; for (const o of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.42), M.slot); q.position.set(x + (s ? 0 : o * 0.252), 0.66, z + (s ? o * 0.252 : 0)); q.rotation.y = s ? (o < 0 ? Math.PI : 0) : o * Math.PI / 2; still.add(q); } } };
  { let k = 0; for (let x = -W + 0.5; x <= W - 0.4; x += 1.3) merlon(x, D + 0.1, true, k++); }
  box(W * 2, 0.45, 0.5, M.stone, 0, 0.22, D + 0.1, still); box(W * 2, 0.05, 0.58, M.cope, 0, 0.465, D + 0.1, still);
  for (const s of [-1, 1]) { let k = 0; for (let z = -D - 4; z <= D; z += 1.3) merlon(s * (W + 0.1), z, false, k++); box(0.5, 0.45, D * 2 + 5, M.stone, s * (W + 0.1), 0.22, -2.5, still); box(0.58, 0.05, D * 2 + 5, M.cope, s * (W + 0.1), 0.465, -2.5, still); }
  // canon: towers. One off each corner, capped in slate, the two behind the dais the taller; a pennant on each
  // A camera set low behind one of the two near towers would see nothing but slates, so their upper part is put away while it is in the way
  const pennants = [], caps = [];
  for (const [x, z, h] of [[-W - 1.5, D + 1.5, 1.9], [W + 1.5, D + 1.5, 1.9], [-W - 1.6, -D - 5.6, 5.4], [W + 1.6, -D - 5.6, 6.6]]) {
    const front = z > 0, cap = new THREE.Group(), foot = front ? 0.95 : h; group.add(cap); if (front) caps.push([cap, x, z]);
    const cy = (a, b, l, m, y, seg = 18, into = cap) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(a, b, l, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; into.add(c); return c; };
    cy(1.35, 1.6, 30 + foot, M.wall, foot - (30 + foot) / 2, 18, still); if (front) { cy(1.35, 1.35, h - foot, M.wall, (h + foot) / 2); cy(1.4, 1.4, 0.12, M.cope, foot - 0.04, 18, still); } cy(1.62, 1.4, 0.4, M.cope, h + 0.1); cy(1.55, 1.55, 0.55, M.stone, h + 0.55); cy(0.02, 1.85, 2.8, M.tile, h + 2.2, 14); cy(0.03, 0.03, 1.5, M.gilt, h + 4.1, 6);
    for (let k = 0; k < 3; k++) { const a = Math.atan2(-x, -z - 2.5) + (k - 1) * 0.9, q = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.75), M.slot); q.position.set(x + Math.sin(a) * 1.43, h - 0.95, z + Math.cos(a) * 1.43); q.rotation.y = a; cap.add(q); }
    bakeStill(cap);
    const pg = new THREE.PlaneGeometry(1.3, 0.42, 6, 1); pg.translate(0.65, 0, 0); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 - p.getX(i) / 1.5)); }
    const pn = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: '#f1ece0', side: THREE.DoubleSide, roughness: 0.85 })); pn.position.set(x, h + 4.5, z); pn.rotation.y = 0.5; cap.add(pn); pennants.push([pn, pg.attributes.position.array.slice()]);
  }
  // canon: braziers. An iron bowl on three legs at each end of the south wall, out of the way of the fight
  const fires = [], ironM = makeMaterial('steel', { color: '#3f3d3a', rough: 0.6 }, wear), flameM = new THREE.MeshBasicMaterial({ color: '#ffae4a', transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }), coalM = new THREE.MeshStandardMaterial({ color: '#2a1208', emissive: '#ff6a1c', emissiveIntensity: 1.8 });
  for (const x of [-W + 0.55, W - 0.55]) { const z = D - 0.55;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.16, 0.3, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#35322e', roughness: 0.6, metalness: 0.7, side: THREE.DoubleSide })); bowl.position.set(x, 1.0, z); bowl.castShadow = true; still.add(bowl); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 6, 20), M.gilt); rim.rotation.x = Math.PI / 2; rim.position.set(x, 1.15, z); still.add(rim);
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283, l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.05, 6), ironM); l.position.set(x + Math.cos(a) * 0.19, 0.5, z + Math.sin(a) * 0.19); l.rotation.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16); l.castShadow = true; still.add(l); }
    const coal = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 6), coalM); coal.scale.y = 0.32; coal.position.set(x, 1.08, z); still.add(coal);
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.13 - k * 0.018, 0.62 - k * 0.07, 7, 1, true), flameM); f.position.set(x + Math.cos(k * 2.4) * 0.11 * (k ? 1 : 0), 1.36, z + Math.sin(k * 2.4) * 0.11 * (k ? 1 : 0)); group.add(f); fires.push([f, k * 1.7 + x]); } }
  // the dais, north: three steps edged in gilt, a white runner down the middle of them, her chair, a canopy, a Warden either side
  for (let k = 0; k < 3; k++) { const w = 9 - k * 0.9, d = 3.4 - k * 0.5, z = -hd - 2.4 - k * 0.25; box(w, 0.22, d, M.marble, 0, 0.11 + k * 0.22, z, still); box(w + 0.05, 0.035, 0.05, M.gilt, 0, 0.21 + k * 0.22, z + d / 2 + 0.005, still); }
  { const cl = new THREE.MeshStandardMaterial({ color: '#efe9dc', roughness: 0.95 }), rw = 1.5, st = [0, 1, 2].map(k => -hd - 2.4 - k * 0.25 + (3.4 - k * 0.5) / 2);
    for (let k = 0; k < 3; k++) { const y = 0.22 * (k + 1), z1 = st[k], z0 = k < 2 ? st[k + 1] : -hd - 3.4; box(rw, 0.012, z1 - z0 + 0.02, cl, 0, y + 0.006, (z0 + z1) / 2, still); box(rw, 0.22, 0.012, cl, 0, y - 0.11, z1 + 0.032, still); for (const s of [-1, 1]) { box(0.05, 0.014, z1 - z0 + 0.02, M.gilt, s * (rw / 2 - 0.07), y + 0.008, (z0 + z1) / 2, still); box(0.05, 0.22, 0.014, M.gilt, s * (rw / 2 - 0.07), y - 0.11, z1 + 0.034, still); } }
    box(rw, 0.012, 1.5, cl, 0, 0.006, st[0] + 0.76, still); for (const s of [-1, 1]) box(0.05, 0.014, 1.5, M.gilt, s * (rw / 2 - 0.07), 0.008, st[0] + 0.76, still); box(rw, 0.014, 0.06, M.gilt, 0, 0.008, st[0] + 1.48, still); }
  const dy = 0.66, dz = -hd - 3.0;
  box(0.9, 0.1, 0.8, M.wood, 0, dy + 0.5, dz, group); box(0.9, 1.5, 0.1, M.wood, 0, dy + 1.2, dz - 0.4, group);
  for (const x of [-0.42, 0.42]) box(0.08, 0.5, 0.8, M.gilt, x, dy + 0.3, dz, group);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), M.gilt); sun.position.set(0, dy + 2.05, dz - 0.34); group.add(sun);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, l = i % 2 ? 0.13 : 0.2, r = new THREE.Mesh(new THREE.ConeGeometry(0.03, l, 4), M.gilt); r.scale.z = 0.3; r.position.set(Math.cos(a) * (0.27 + l / 2), dy + 2.05 + Math.sin(a) * (0.27 + l / 2), dz - 0.345); r.rotation.z = a - Math.PI / 2; still.add(r); }
  for (const x of [-0.42, 0.42]) { box(0.07, 1.62, 0.12, M.gilt, x, dy + 1.24, dz - 0.4, still); const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M.gilt); k.position.set(x, dy + 2.1, dz - 0.4); still.add(k); const h = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), M.gilt); h.position.set(x, dy + 0.57, dz + 0.4); still.add(h); }
  box(0.72, 0.05, 0.62, flag({ color: '#6d1f28' }), 0, dy + 0.565, dz + 0.02, still);
  const stand = [];   // the plain figures that stand in until the people themselves are called up
  const her = figure(M.robe, 1.0, true); her.position.set(0, dy + 0.5, dz + 0.02); group.add(her); stand.push(her);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 5, 16), M.gilt); crown.rotation.x = Math.PI / 2; crown.position.set(0, dy + 0.5 + 1.42, dz + 0.02); group.add(crown); stand.push(crown);
  for (const x of [-2.2, 2.2]) {
    const w = figure(M.warden, 1.18, false); w.position.set(x, dy, dz + 0.2); group.add(w); stand.push(w);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.6, 6), M.wood); shaft.position.set(x + (x < 0 ? 0.36 : -0.36), dy + 1.3, dz + 0.3); group.add(shaft); stand.push(shaft);
    const bl = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 4), M.steel); bl.scale.z = 0.25; bl.position.set(shaft.position.x, dy + 2.72, dz + 0.3); group.add(bl); stand.push(bl);
  }
  for (const x of [-4.2, 4.2]) { box(0.16, 3.4, 0.16, M.gilt, x, dy + 1.7, dz - 0.6, still); box(0.3, 0.18, 0.3, M.marble, x, dy + 0.09, dz - 0.6, still); }
  // the canopy: cloth, so it sags between its poles and hangs over the front in scallops with a gilt edge
  const clothM = flag({ color: '#f2ede4' });
  { const g = new THREE.PlaneGeometry(8.7, 2.4, 28, 6); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 4.35, v = p.getZ(i) / 1.2; p.setY(i, -0.2 * (1 - u * u) * (1 - v * v * 0.6) + Math.sin(u * 9 + v) * 0.012); } g.computeVertexNormals();
    const can = new THREE.Mesh(g, clothM); can.position.set(0, dy + 3.42, dz + 0.4); can.castShadow = can.receiveShadow = true; still.add(can); }
  const val = (() => { const n = 72, P = [], I = [], U = []; for (let i = 0; i <= n; i++) { const u = i / n, x = -4.35 + u * 8.7, sag = -0.075 * (1 - (u * 2 - 1) ** 2), drop = 0.3 + 0.16 * Math.abs(Math.sin(u * Math.PI * 9)); P.push(x, sag, 0, x, sag - drop, 0.015 * Math.sin(u * 60)); U.push(u, 1, u, 0); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  const valance = new THREE.Mesh(val, new THREE.MeshStandardMaterial({ color: '#f2ede4', roughness: 0.9, side: THREE.DoubleSide })); valance.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vV;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvV = uv;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vV;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat ge = 1.0 - smoothstep(0.1, 0.13, vV.y), gl = smoothstep(0.02, 0.0, abs(vV.y - 0.24)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.4, 0.11), max(ge, gl));'); };
  valance.position.set(0, dy + 3.44, dz + 1.6); valance.castShadow = true; group.add(valance); const val0 = val.attributes.position.array.slice();
  // the Watcher, on a cloth hung behind her chair (canon: gold sun, open eye, on white)
  { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshStandardMaterial({ map: watcherTexture(), roughness: 0.9, side: THREE.DoubleSide })); w.position.set(0, dy + 2.05, dz - 0.72); w.castShadow = true; group.add(w); box(2.8, 0.05, 0.05, M.gilt, 0, dy + 3.36, dz - 0.72, still); box(2.62, 0.05, 0.03, M.gilt, 0, dy + 0.76, dz - 0.72, still); for (const x of [-1.38, 1.38]) box(0.05, 2.75, 0.05, M.gilt, x, dy + 2.0, dz - 0.74, still); }
  // the Assayers' board on the last day (canon): two bars still in colour, Violet and the High Auditor's son, and ten gone grey
  const board = new THREE.Group(); board.position.set(-W + 0.75, 0, -1.6); board.rotation.y = Math.PI / 2 - 0.12; group.add(board);
  { const c = document.createElement('canvas'); c.width = 768; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#e9e0c8'; g.fillRect(0, 0, 768, 512); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,60,40,${Math.random() * 0.06})`; g.fillRect(Math.random() * 768, Math.random() * 512, 2 + Math.random() * 8, 1); } boardBars(g, { violet: 1, last: 2 });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    for (const x of [-0.98, 0.98]) box(0.1, 2.3, 0.1, M.wood, x, 1.15, 0, board); box(2.1, 1.32, 0.06, M.wood, 0, 1.55, 0, board); box(2.3, 0.07, 0.3, M.gilt, 0, 2.27, 0.03, board);
    const pp = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); pp.position.set(0, 1.55, 0.035); board.add(pp); bakeStill(board, [pp]); }
  // ten grounded blades along the south edge, a ribbon on each hilt: the Houses that are out
  const RIB = ['#2aa6a0', '#a8343a', '#3a6ac8', '#58b848', '#c85a9a', '#e8c25a', '#8a8a92', '#c8452e', '#4fb0d8', '#b88a3a'];
  const ribbons = [], blades = [], ground = new THREE.Group(); group.add(ground);
  RIB.forEach((col, i) => {
    const x = -hw + 0.9 + i * ((hw * 2 - 1.8) / 9), z = hd + 0.55, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set((Math.random() - 0.5) * 0.14, Math.random() * 3, (Math.random() - 0.5) * 0.14); ground.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.82, 0.008), M.steel); b.position.y = 0.41; b.castShadow = true; g.add(b);
    const gd = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.03), M.gilt); gd.position.y = 0.83; g.add(gd);
    const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 6), M.wood); gr.position.y = 0.93; g.add(gr);
    const rb = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.42), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.8 })); rb.position.set(0.03, 0.68, 0.02); g.add(rb); ribbons.push(rb);
  });
  bakeStill(ground, ribbons); blades.push(ground, board);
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
  // what is in it (the words: a column for each Assayer): a sheet, ruled, in the count's own hand, over a bundle of others
  { const c = document.createElement('canvas'); c.width = 512; c.height = 300; const q = c.getContext('2d'); q.fillStyle = '#ece2c8'; q.fillRect(0, 0, 512, 300); q.fillStyle = '#b08a3a'; q.fillRect(0, 34, 512, 4); for (let k = 1; k < 6; k++) q.fillRect(k * 85, 0, 2, 300);
    let sd = 11; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; for (let k = 0; k < 6; k++) { q.fillStyle = 'rgba(42,33,24,.9)'; q.fillRect(k * 85 + 14, 14, 56, 9); for (let y = 54; y < 280 - r() * 90; y += 22) { q.fillStyle = 'rgba(42,33,24,.7)'; for (let x = 0; x < 34 + r() * 22; x += 6) q.fillRect(k * 85 + 10 + x, y + r() * 3, 4, 6 + r() * 3); } } q.strokeStyle = '#8e1f1a'; q.lineWidth = 5; q.strokeRect(262, 50, 74, 48);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.27), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); p.rotation.set(-Math.PI / 2, 0, 0.07); p.position.set(-1.9, 0.446, -1.88); ng.add(p);
    for (let k = 0; k < 3; k++) { const b = box(0.48, 0.012, 0.29, paper, -1.9, 0.412 + k * 0.012, -1.89, ng); b.rotation.y = 0.12 - k * 0.06; } }
  // the crates: boards on a frame, rope handles, a wax seal over a ribbon; and the one for the victor, its lid off, the cloak folded in it with the gold to the outside
  const ribbon = flag({ color: '#f3efe6' }), wax = new THREE.MeshStandardMaterial({ color: '#8e1f1a', roughness: 0.45 }), lining = flag({ color: '#d2a544' });
  const crate = (w, h, d, x, z, ry, y = 0, open = false) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; ng.add(g); const n = 4, bh = h / n;
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) { box(w - 0.02, bh - 0.014, 0.025, M.wood, 0, bh * (k + 0.5), s * (d / 2 - 0.02), g); box(0.025, bh - 0.014, d - 0.04, M.wood, s * (w / 2 - 0.02), bh * (k + 0.5), 0, g); }
    box(w - 0.05, h - (open ? 0.2 : 0.03), d - 0.05, M.slot, 0, (h - (open ? 0.2 : 0.03)) / 2, 0, g);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.06, h + 0.01, 0.06, M.wood, a * (w / 2 - 0.02), h / 2, b * (d / 2 - 0.02), g);
    for (const s of [-1, 1]) { box(w + 0.02, 0.05, 0.02, M.wood, 0, h - 0.05, s * d / 2, g); box(w + 0.02, 0.05, 0.02, M.wood, 0, 0.05, s * d / 2, g); }
    if (!open) { for (let k = 0; k < 4; k++) box(w / 4 - 0.012, 0.025, d + 0.02, M.wood, (k - 1.5) * w / 4, h + 0.01, 0, g); box(0.07, 0.006, d + 0.05, ribbon, 0.08, h + 0.027, 0, g); box(0.07, h * 0.55, 0.006, ribbon, 0.08, h * 0.74, d / 2 + 0.025, g); const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.016, 12), wax); sl.position.set(0.08, h + 0.036, 0); g.add(sl); }
    return g; };
  crate(0.8, 0.6, 0.7, -4.85, -0.65, 0.06); crate(0.6, 0.45, 0.55, -4.8, -0.62, -0.22, 0.63);
  { const g = crate(0.74, 0.5, 0.6, -4.15, -0.1, -0.12, 0, true); for (let k = 0; k < 3; k++) { const c = box(0.6 - k * 0.03, 0.055, 0.46 - k * 0.02, k === 1 ? lining : M.robe, 0, 0.34 + k * 0.055, 0, g); c.rotation.y = k * 0.03; } box(0.62, 0.02, 0.05, lining, 0, 0.485, 0.17, g); for (const x of [-0.16, 0.16]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M.gilt); b.position.set(x, 0.5, 0.05); g.add(b); }
    const c = document.createElement('canvas'); c.width = 512; c.height = 112; const q = c.getContext('2d'); q.fillStyle = '#efe9da'; q.fillRect(0, 0, 512, 112); q.strokeStyle = '#a07a2c'; q.lineWidth = 7; q.strokeRect(8, 8, 496, 96); q.fillStyle = '#5a4216'; q.font = '700 50px Georgia, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('FOR THE VICTOR', 256, 59); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.114), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); pl.position.set(0, 0.27, 0.318); g.add(pl); const ld = box(0.76, 0.03, 0.6, M.wood, -0.47, 0.29, 0.05, g); ld.rotation.z = 1.28; }
  crate(0.62, 0.66, 0.6, 2.4, 1.5, 0.12);
  { const b = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.22, 0], [0.265, 0.2], [0.275, 0.36], [0.265, 0.52], [0.22, 0.72], [0.2, 0.7], [0, 0.69]].map(v => new THREE.Vector2(...v)), 16), M.wood); b.position.set(2.78, 0, 2.08); b.castShadow = true; ng.add(b); for (const [y, r] of [[0.1, 0.25], [0.24, 0.274], [0.48, 0.274], [0.62, 0.25]]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.035, 16, 1, true), M.steel); h.position.set(2.78, y, 2.08); ng.add(h); } }
  // their standard: a gold sun with an open eye
  { const x = 5.9, z = -0.2; box(0.06, 3.0, 0.06, M.gilt, x, 1.5, z, ng); const cl = box(0.02, 1.3, 0.8, M.robe, x, 2.25, z + 0.44, ng);
    const sn = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), M.gilt); sn.rotation.y = -Math.PI / 2; sn.position.set(x - 0.015, 2.35, z + 0.44); ng.add(sn);
    const ey = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), paper); ey.scale.y = 0.55; ey.rotation.y = -Math.PI / 2; ey.position.set(x - 0.02, 2.35, z + 0.44); ng.add(ey);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), M.dark); pu.rotation.y = -Math.PI / 2; pu.position.set(x - 0.025, 2.35, z + 0.44); ng.add(pu); }
  // two lamps on the dais posts
  const amber = glow('#ffd88a', 2.4);
  for (const x of [-4.2, 4.2]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), amber); l.position.set(x, dy + 2.5, dz - 0.3); ng.add(l); const pl = new THREE.PointLight('#ffd08a', 9, 14, 1.5); pl.position.set(x * 0.8, dy + 2.4, dz + 0.8); ng.add(pl); }
  bakeStill(ng); bakeStill(still);
  for (const o of [...group.children]) if (o.isMesh && !stand.includes(o) && o !== top && o !== sun && [M.wood, M.gilt].includes(o.material)) still.add(o);
  bakeStill(still);
  group.visible = false;
  // where the court is, in the world: her chair (the floor under it, and how high the seat is), and a post either side
  const court = { y: dy, seatH: 0.55, seat: [KEEP.x, KEEP.z + dz + 0.06], posts: [[KEEP.x - 2.2, KEEP.z + dz + 0.2], [KEEP.x + 2.2, KEEP.z + dz + 0.2]], real(on) { for (const o of stand) o.visible = !on; } };
  // night thirty: the lecterns and the rack are out, the chair is empty, and nothing is grounded at the edge yet
  const night = (on) => { ng.visible = !!on; for (const b of blades) b.visible = !on; if (on) for (const o of stand) o.visible = false; };
  return { group, floorY: 0, court, night, update(t) {
    { const c = FADE.uCamPos.value, f = FADE.uFocus.value; for (const [cap, x, z] of caps) { const tx = x + KEEP.x, tz = z + KEEP.z, ax = f.x - c.x, az = f.z - c.z, k = Math.max(0, Math.min(1, ((tx - c.x) * ax + (tz - c.z) * az) / (ax * ax + az * az + 1e-6))); cap.visible = Math.hypot(tx - c.x, tz - c.z) > 5.5 && Math.hypot(tx - c.x - ax * k, tz - c.z - az * k) > 2.4; } }
    for (const [f, ph] of fires) { f.scale.set(1, 0.85 + Math.sin(t * 11 + ph) * 0.22 + Math.sin(t * 27 + ph) * 0.1, 1); f.rotation.z = Math.sin(t * 5 + ph) * 0.16 + 0.1; }
    coalM.emissiveIntensity = 1.6 + Math.sin(t * 9) * 0.3;
    for (const [m, p0] of pennants) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 5 - p0[i * 3] * 4.2 + m.position.x) * 0.16 * p0[i * 3]); p.needsUpdate = true; }
    { const p = val.attributes.position; for (let i = 1; i < p.count; i += 2) p.setZ(i, val0[i * 3 + 2] + Math.sin(t * 2.1 + val0[i * 3] * 1.3) * 0.045 + Math.sin(t * 4.7 + val0[i * 3] * 3.1) * 0.015); p.needsUpdate = true; }
    ribbons.forEach((r, i) => { r.rotation.z = 0.25 + Math.sin(t * 2.2 + i) * 0.22; r.rotation.y = Math.sin(t * 1.3 + i * 2) * 0.5; }); } };
}
