// pieces.js (hollis): draws W.pieces and nothing else. Prefab colony panels on a 3 m grid, three tiers, all instanced.
// Tier 0 scrap: patched sheet and pallets. Tier 1 alloy: clean cream modules with a coloured stripe. Tier 2 armour: ribbed plate with hazard trim.
// Origin at ground level, wall spans x, r is quarter turns. Doors slide. Wear shows as torn, tilted sheets below a third of hp.
import * as THREE from 'three';
import * as S from './state.js';
import { Builder } from './models-rig.js';
import { define, Item, has } from './batch.js';
import { pieceBuilder, infillHD, extrasHD, reseed } from './pieces-hd.js';
import * as atlas from './atlas.js';

// which cell of the painted atlas goes on which side of a piece (abara)
const TN = ['scrap', 'alloy', 'armour'], SKIN = { wall: t => ({ z: TN[t] + '_wall', x: 'plate', y: 'plate' }), door: t => ({ z: TN[t] + '_door', x: 'plate', y: 'plate' }), doorway: t => ({ z: ['scrap_wall', 'alloy_wall', 'armour_wall'][t], x: 'plate', y: 'plate' }), foundation: t => ({ y: ['plank', 'floor', 'floor'][t], x: 'rust', z: 'rust' }), roof: t => ({ y: ['roof', 'alloy', 'armour'][t], x: 'rust', z: 'rust' }) };

const G = S.G, V = new Map(), HZ = ['#d9a62a', '#23292b'];
const T = [{ frame: '#7c5a3e', pan: ['#8d6a4c', '#6f8f90', '#a08a68'], trim: '#57483a' }, { frame: '#6f7c80', pan: ['#e6dfcb', '#dcd5c1', '#e6dfcb'], trim: '#3f9aa3' }, { frame: '#3f4b50', pan: ['#7f8c90', '#73807f', '#7f8c90'], trim: '#d9a62a' }];
let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const stripes = (B, x, y, z, w, h, n) => { for (let i = 0; i < n; i++) B.paint(HZ[i % 2]).xf(x + (i + .5 - n / 2) * w / n, y, z).box(w / n, h, .03, 1, 1, 0); };
const slab = (B, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => B.xf(x, y, z, rx, ry, rz).box(w, h, d, 1, 1, .03);
/** one infill panel between x0..x1, y0..y1 */
function infill(B, t, x0, x1, y0, y1, wear) {
  if (B.hd) return infillHD(B, T[t], t, x0, x1, y0, y1, wear);
  const c = T[t], w = x1 - x0, h = y1 - y0, x = (x0 + x1) / 2, y = (y0 + y1) / 2;
  if (t === 0) { const n = Math.max(1, Math.round(w / .75)); for (let i = 0; i < n; i++) { if (wear && i % 3 === 1) continue; const k = (R() - .5) * (wear ? 16 : 5); B.paint(c.pan[Math.floor(R() * 3)]); slab(B, w / n + .06, h * (.94 + R() * .08), .07, x0 + (i + .5) * w / n, y, (i % 2) * .05 - .02, 0, 0, k * .5); } B.paint(c.trim); slab(B, w, .12, .06, x, y0 + h * .3, .1, 0, 0, 3); slab(B, w, .12, .06, x, y0 + h * .3, -.09, 0, 0, -2); }
  else if (t === 1) { B.paint(c.pan[0]); slab(B, w, wear ? h * .62 : h, .16, x, wear ? y0 + h * .31 : y, 0); B.paint(c.trim); for (const s of [1, -1]) slab(B, w, .13, .02, x, y0 + h * .3, s * .09); if (wear) { B.paint(c.pan[1]); slab(B, w * .7, h * .34, .1, x + .2, y0 + h * .72, .25, 24, 6, 9); B.paint('#23292b'); slab(B, w * .9, .06, .06, x, y0 + h * .78, 0, 0, 0, -4); } else { B.paint('#c9c2ae'); for (const s of [1, -1]) slab(B, .03, h * .96, .02, x, y, s * .085); } }
  else { B.paint(c.pan[0]); slab(B, w, h, .2, x, y, 0); const n = Math.max(1, Math.round(w / .5)); for (let i = 0; i < n; i++) { if (wear && i % 2) continue; B.paint(c.pan[1]); for (const s of [1, -1]) slab(B, .2, h * .92, .1, x0 + (i + .5) * w / n, y, s * .13, wear ? 4 : 0); } B.paint('#23292b'); for (const s of [1, -1]) slab(B, w, .08, .07, x, y0 + h * .55, s * .16); }
}
const posts = (B, t, h = 3) => { B.paint(T[t].frame); for (const x of [-1.42, 1.42]) slab(B, .16, h, t === 2 ? .32 : .24, x, h / 2, 0); slab(B, 3, .14, t === 2 ? .34 : .26, 0, .07, 0); slab(B, 3, .14, t === 2 ? .34 : .26, 0, h - .07, 0); };
const MAKE = {
  foundation(B, t) { const c = T[t]; B.paint(c.frame); slab(B, 3, .2, 3, 0, .1, 0); for (const x of [-1.25, 1.25]) for (const z of [-1.25, 1.25]) slab(B, .3, 1.6, .3, x, -.75, z); if (t === 0) { for (let i = 0; i < 5; i++) { B.paint(c.pan[i % 3]); slab(B, 2.96, .06, .52, 0, .21 + (i % 2) * .015, -1.2 + i * .6); } } else { B.paint(t === 1 ? '#d2cbb8' : '#69767a'); for (const x of [-.74, .74]) for (const z of [-.74, .74]) slab(B, 1.44, .05, 1.44, x, .225, z); if (t === 2) { stripes(B, 0, .1, 1.505, 2.9, .13, 10); stripes(B, 0, .1, -1.505, 2.9, .13, 10); } } },
  wall(B, t, wear) { posts(B, t); infill(B, t, -1.34, 1.34, .14, 2.86, wear); if (t === 2) { stripes(B, 0, .3, .2, 2.6, .12, 10); stripes(B, 0, .3, -.2, 2.6, .12, 10); } },
  doorway(B, t, wear) { posts(B, t); B.paint(T[t].frame); for (const x of [-.68, .68]) slab(B, .12, 2.3, .28, x, 1.2, 0); slab(B, 1.5, .14, .3, 0, 2.36, 0); infill(B, t, -1.34, -.74, .14, 2.86, wear); infill(B, t, .74, 1.34, .14, 2.86, 0); infill(B, t, -.68, .68, 2.42, 2.86, 0); if (t) { B.paint(t === 1 ? '#3f9aa3' : '#d9a62a'); for (const s of [1, -1]) slab(B, 1.36, .06, .03, 0, 2.36, s * .16); } },
  door(B, t, wear) { const c = T[t]; B.paint(t === 0 ? '#8d6a4c' : t === 1 ? '#3f9aa3' : '#73807f'); slab(B, 1.26, 2.2, t === 2 ? .16 : .1, 0, 1.22, 0, 0, 0, wear ? 2.5 : 0); for (const s of [1, -1]) { B.paint(c.frame); for (const y of [.5, 1.2, 2.0]) slab(B, 1.16, .09, .04, 0, y, s * (t === 2 ? .1 : .07), 0, 0, t ? 0 : y * 4 - 5); if (t === 0) { B.paint('#a08a68'); slab(B, .5, .5, .03, -.2, 1.6, s * .075, 0, 0, 12); } else { B.paint('#23292b'); slab(B, .5, .34, .03, 0, 1.68, s * (t === 2 ? .1 : .07)); } B.paint('#23292b'); slab(B, .22, .28, .07, .44, 1.1, s * (t === 2 ? .12 : .09)); B.paint('#ffd27a', 1.2); slab(B, .08, .08, .02, .44, 1.16, s * (t === 2 ? .165 : .135)); } if (t === 2) { stripes(B, 0, .28, .1, 1.2, .14, 6); stripes(B, 0, .28, -.1, 1.2, .14, 6); } },
  roof(B, t, wear) { const c = T[t]; B.paint(c.frame); for (const x of [-1.42, 0, 1.42]) slab(B, .14, .16, 3, x, .08, 0); if (t === 0) for (let i = 0; i < 5; i++) { if (wear && i === 2) continue; B.paint(c.pan[i % 3]); slab(B, 3.04, .06, .66, 0, .19 + (i % 2) * .03, -1.2 + i * .6, 3, (R() - .5) * 4, 0); } else { B.paint(t === 1 ? '#e6dfcb' : '#7f8c90'); for (const x of [-.75, .75]) { if (wear && x > 0) continue; slab(B, 1.46, .1, 2.98, x, .2, 0); } B.paint(t === 1 ? '#22425f' : '#5f6c70'); slab(B, 1.1, .04, 2.2, -.75, .27, 0, 2); B.paint(c.trim); slab(B, 3, .08, .05, 0, .2, 1.5); slab(B, 3, .08, .05, 0, .2, -1.5); } },
  box(B) { B.paint('#6f7c80'); slab(B, 1, 1.1, .6, 0, .6, 0); B.paint('#e6dfcb'); slab(B, .86, .5, .05, 0, .82, .3); B.paint('#23292b'); slab(B, .5, .3, .03, -.12, .84, .335); B.paint('#8ff0ea', .9); slab(B, .42, .2, .02, -.12, .85, .35); B.paint('#d9a62a'); slab(B, .12, .12, .05, .3, .84, .34); stripes(B, 0, .4, .305, .94, .1, 6); B.paint('#6f7c80').xf().strut([.35, 1.1, -.1], [.35, 2.3, -.1], .03, .015, 5); B.xf(.35, 1.9, -.1, 50).loft([[0, .03, .03], [.12, .24, .24]], 9); },
  crate(B) { B.paint('#3f9aa3'); slab(B, 1.2, .56, .72, 0, .3, 0); B.paint('#e6dfcb'); slab(B, 1.26, .16, .78, 0, .65, 0); B.paint('#23292b'); for (const x of [-.4, .4]) slab(B, .1, .74, .8, x, .37, 0); B.paint('#d9a62a'); slab(B, .2, .16, .04, 0, .56, .39); },
  bed(B) { B.paint('#6f7c80'); slab(B, .95, .12, 2.1, 0, .16, 0); for (const z of [-.95, .95]) slab(B, .95, .3, .08, 0, .15, z); B.paint('#c8604f').xf(0, .32, .12, 90).loft([[-.95, .4, .13], [.7, .42, .15]], 9); B.paint('#efe6cf').xf(0, .36, -.75).box(.6, .16, .36, .8, .8, .3); B.paint('#efe6cf'); slab(B, .82, .04, .16, 0, .47, -.3); },
  bench(B) { B.paint('#6f7c80'); slab(B, 1.7, .8, .7, 0, .42, 0); B.paint('#c9c2ae'); slab(B, 1.9, .1, .86, 0, .87, 0); B.paint('#23292b'); slab(B, .72, .7, .24, -.5, 1.28, -.26); B.paint('#8ff0ea', .9); slab(B, .56, .38, .02, -.5, 1.34, -.13); B.paint('#d9a62a'); slab(B, .2, .5, .2, .55, 1.14, -.2); B.xf().strut([.55, 1.38, -.2], [.5, 1.66, .1], .06, .05, 6); B.paint('#23292b').strut([.5, 1.66, .1], [.5, 1.2, .16], .045, .02, 6); stripes(B, 0, .7, .36, 1.6, .1, 8); },
  light(B) { B.paint('#6f7c80'); slab(B, .5, .1, .5, 0, .05, 0); B.xf().strut([0, 0, 0], [0, 2, 0], .05, .04, 6); B.paint('#23292b').xf(0, 2.08, 0).loft([[-.05, .2, .2], [.05, .24, .24]], 9); B.paint('#ffe0a0', 1.9).loft([[.05, .17, .17], [.24, .15, .15]], 9); B.paint('#23292b').loft([[.24, .22, .22], [.32, .1, .1]], 9); },
};
const FAR = { foundation: [3, .25, 3, .1], wall: [3, 3, .2, 1.5], roof: [3, .22, 3, .12], door: [1.26, 2.2, .1, 1.22] }, colorOf = t => t === 0 ? '#86694e' : t === 1 ? '#dcd5c1' : '#76838a';
function far(k, t) { const B = new Builder(); if (k === 'doorway') { B.paint(colorOf(t)); for (const x of [-1.08, 1.08]) slab(B, .84, 3, .2, x, 1.5, 0); slab(B, 1.4, .6, .2, 0, 2.7, 0); } else { const f = FAR[k]; if (!f) return null; B.paint(k === 'door' ? (t === 1 ? '#3f9aa3' : '#7c6a58') : colorOf(t)).xf(0, f[3], 0).box(f[0], f[1], f[2], 1, 1, 0); } return B.geometry(false); }
const TIERED = { foundation: 1, wall: 1, doorway: 1, door: 1, roof: 1 };
function key(p) { const k = MAKE[p.k] ? p.k : 'crate', t = TIERED[k] ? S.clamp(p.tier | 0, 0, 2) : 0, w = TIERED[k] && k !== 'foundation' && p.hp < (p.maxHp || 1) * .36 ? 1 : 0, id = 'pc_' + k + t + w; if (!has(id)) { define(id, () => { sd = 5 + t * 7 + w; const B = new Builder(); B.jit = .05; MAKE[k](B, t, w); const g = B.geometry(false); return SKIN[k] ? atlas.dress(g, SKIN[k](t)) : g; }, far(k, t), { range: k === 'bed' || k === 'crate' || k === 'bench' ? 45 : k === 'door' ? 70 : 130, lod: 26, hdAt: .55, hd: () => { sd = 5 + t * 7 + w; reseed(t * 7 + w * 3); const B = pieceBuilder(t); MAKE[k](B, t, w); extrasHD(B, k, t); return B.geometry(false, 32); } }); } return id; }

export function init() { for (const k in MAKE) for (let t = 0; t < (TIERED[k] ? 3 : 1); t++) for (const hp of [1, 0]) key({ k, tier: t, hp, maxHp: 1 }); }
const all = () => S.W?.pieces || G.W?.pieces || G.pieces || {}, yawOf = r => (r || 0) * Math.PI / 2;
export function update(dt) {
  const L = all();
  for (const id in L) { const p = L[id]; let v = V.get(id); if (!v) { v = { it: new Item(key(p), p.x, p.y, p.z, yawOf(p.r)), slide: p.open ? 1 : 0, pop: G.mode === 'play' ? 1 : 0, hp: p.hp, sh: 0 }; V.set(id, v); }
    v.it.use(key(p)); const it = v.it, yaw = yawOf(p.r); if (p.hp < v.hp - .01) v.sh = .3; v.hp = p.hp;
    const want = p.k === 'door' && p.open ? 1 : 0; let moved = it.bx !== p.x || it.by !== p.y || it.bz !== p.z || it.yaw !== yaw; if (v.slide !== want) { v.slide += Math.sign(want - v.slide) * Math.min(Math.abs(want - v.slide), dt * 3.6); moved = true; }
    if (v.pop > 0) { v.pop = Math.max(0, v.pop - dt * 5); moved = true; } if (v.sh > 0) { v.sh -= dt; moved = true; }
    if (moved) { it.bx = p.x; it.by = p.y; it.bz = p.z; const e = v.slide * v.slide * (3 - 2 * v.slide) * 1.24, k = v.sh > 0 ? Math.sin(v.sh * 70) * v.sh * .12 : 0; it.move(p.x + Math.cos(yaw) * e + Math.sin(yaw) * k, p.y, p.z - Math.sin(yaw) * e + Math.cos(yaw) * k, yaw); it.sx = it.sy = it.sz = 1 + Math.sin(v.pop * 3.14) * .09; } }
  for (const [id, v] of V) if (!L[id]) { v.it.remove(); V.delete(id); }
}
/** placement ghost: g.set(k, tier, x, y, z, r, ok) each frame, g.hide() when done */
export function makeGhost() {
  const m = [0, 1].map(i => new THREE.MeshBasicMaterial({ color: i ? '#ff5a4a' : '#7fe8ff', transparent: true, opacity: .42, depthWrite: false })), mesh = new THREE.Mesh(new THREE.BufferGeometry(), m[0]), geos = {}; mesh.visible = false; mesh.frustumCulled = false; mesh.renderOrder = 4; G.scene.add(mesh);
  return { set(k, tier, x, y, z, r, ok) { const id = k + (tier | 0); geos[id] ||= (() => { sd = 5; const B = new Builder(); (MAKE[k] || MAKE.crate)(B, tier | 0, 0); return B.geometry(false); })(); mesh.geometry = geos[id]; mesh.material = m[ok ? 0 : 1]; mesh.position.set(x, y, z); mesh.rotation.y = yawOf(r); mesh.scale.setScalar(1.01); mesh.visible = true; }, hide() { mesh.visible = false; } };
}
