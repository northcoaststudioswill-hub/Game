// nodes.js (hollis): draws W.nodes and nothing else. Reads kind, x, y, z, hp, maxHp and Voss's hitT, hitX, hitZ, sweet, fallYaw.
// Three states each: whole, hit (a bite out of it below 55%), broken (stump, rubble, burst drum). hp back above 0 = regrown.
import * as THREE from 'three';
import * as S from './state.js';
import { Builder } from './models-rig.js';
import { define, Item } from './batch.js';
import { groundAt } from './world-ground.js';
import { addSolid, removeSolid } from './world.js';
import * as atlas from './atlas.js';
import { stumpHD, boleHD, oreHD, barrelHD, fibreHD } from './nodes-hd.js';

const G = S.G, V = new Map(), CUT = 1.0, clamp = S.clamp; let sd = 3; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const B = (hex, soft = true) => { const b = new Builder(); b.jit = .1; b.paint(hex); const p = b.paint.bind(b); b.paint = (h, g = 0) => { p(h, g); if (soft && !g) b.glow = [-1, 0, 0]; return b; }; return b.paint(hex); };
const geo = b => b.geometry(false), hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 99991; h = Math.sin(h * 12.9898) * 43758.5453; return h - Math.floor(h); };

// Trunks: tall hollow growths, plated like a palm, with shelves and a crown of stiff fans. Fibrous inside, so a cut shows pale.
const bark = ['#94849c', '#7f979c'], leaf = ['#c8604f', '#d79a4a'];
function stump(v, bite) { const b = B(bark[v]); b.loft([[-.4, .74, .7], [.05, .6, .57], [.35, .46, .45], [CUT, .4, .4]], 8, { cap: 0 }); const bk = b.p.length / 3; for (let i = 0; i < 4; i++) { const a = i * 1.57 + v; b.xf().strut([Math.sin(a) * .34, .5, Math.cos(a) * .34], [Math.sin(a) * 1.05, -.25, Math.cos(a) * 1.05], .15, .06, 4); } b.paint('#efe0b4').xf(0, CUT, 0).loft([[-.02, .39, .39], [.02, .36, .36]], 8); if (bite) { for (let i = 0; i < 5; i++) { const a = i * 1.256; b.paint('#efe0b4').xf(Math.sin(a) * .36, .86 + (i % 2) * .1, Math.cos(a) * .36, 0, a * 57.3).box(.34, .3, .14, .8, .7, .3); b.paint('#b98a5a').xf(Math.sin(a) * .42, .84 + (i % 2) * .1, Math.cos(a) * .42, 0, a * 57.3).box(.2, .1, .06); } } return atlas.dress(geo(b), { x: 'bark', z: 'bark' }, { to: bk, tint: v ? [1.3, 1.5, 1.5] : [1.5, 1.32, 1.5] }); }
function bole(v) { // origin at the cut, so it topples about it
  const b = B(bark[v]), h = v ? 6.6 : 7.8, lean = v ? .5 : -.35, at = t => [lean * t * t, h * t]; const rings = []; for (let i = 0; i <= 6; i++) { const t = i / 6, [ox, y] = at(t); rings.push([y, .4 - .2 * t + (i % 2 ? .05 : 0), .4 - .2 * t + (i % 2 ? .05 : 0), ox, 0]); } b.loft(rings, 7); const barkTo = b.p.length / 3;
  for (const [t, r, a] of v ? [[.34, .7, 1], [.55, .55, 3.6]] : [[.28, .62, 2], [.46, .75, 5], [.66, .5, .6]]) { const [ox, y] = at(t); b.paint('#d9b98f').xf(ox + Math.sin(a) * .3, y, Math.cos(a) * .3, 8, a * 57.3).loft([[-.07, r * .5, r * .4, 0, .1], [.03, r, r * .8, 0, .2], [.09, r * .7, r * .5, 0, .15]], 7); }
  b.xf(); const [ox, y] = at(1), n = v ? 7 : 8; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + v, L = (v ? 1.9 : 2.3) * (.85 + (i % 3) * .13), up = v ? .75 : .4, w = .62; const p = (t, s) => { const d = L * t, W = w * Math.sin(Math.min(1, t * 1.25) * 2.6 + .3) * s; return [ox + Math.sin(a) * d + Math.cos(a) * W, y + up * Math.sin(t * 2.4) * 1.3 - t * t * .7, Math.cos(a) * d - Math.sin(a) * W]; }; for (let k = 0; k < 3; k++) { const t = k / 3, u = (k + 1) / 3; b.paint(k === 2 ? '#e8b878' : leaf[v]).quad(p(t, -1), p(t, 1), p(u, 1), p(u, -1)); b.paint(leaf[v]).quad(p(u, -1), p(u, 1), p(t, 1), p(t, -1)); } }
  b.paint('#efe0b4').xf(ox, y, 0).loft([[-.15, .3, .3], [.12, .34, .34], [.3, .1, .1]], 7); return atlas.dress(geo(b), { x: 'bark', z: 'bark' }, { to: barkTo, fold: h / 6, tint: v ? [1.3, 1.5, 1.5] : [1.5, 1.32, 1.5] });
}
function boleFar(v) { const b = B(bark[v]), h = v ? 6.6 : 7.8, lean = v ? .5 : -.35; b.loft([[-CUT - .3, .55, .55], [h, .2, .2, lean, 0]], 5, { cap: 0 }); b.paint(leaf[v]).xf(lean, h, 0).loft([[-.55, 2.1, 2.1], [.35, 1.2, 1.2], [.5, .2, .2]], 7); return geo(b); }

// Ore: dark basalt heads split by a bright seam. Scrap ore: a plug of melted hull.
function ore(k, st) { const seam = k ? '#aeb9bd' : '#d8864e', b = B(k ? '#5d6468' : '#5a5458'); sd = 11 + k * 5; b.jit = .16; const n = st === 2 ? 0 : 5; for (let i = 0; i < n; i++) { const a = i * 1.31, q = i ? .62 : 0, H = (i ? .75 + (i % 3) * .28 : 1.55) * (st === 1 && i % 2 === 0 ? .6 : 1); b.paint(k ? '#5d6468' : '#5a5458').xf(Math.sin(a) * q, 0, Math.cos(a) * q, Math.cos(a) * 16 * (i ? 1 : 0), i * 40, -Math.sin(a) * 16 * (i ? 1 : 0)).loft([[-.35, .62, .56], [H * .3, .58, .5], [H * .75, .4, .36], [H, .14, .16]], 6); b.paint(seam); b.glow = [.05, .03, .02]; for (let j = 0; j < (st ? 4 : 2); j++) { const c = j * 2.1 + i; b.xf(Math.sin(a) * q + Math.sin(c) * .4, .25 + H * .22 * j * .6 + .1, Math.cos(a) * q + Math.cos(c) * .36, R() * 50, c * 57.3, R() * 60).box(.3, .34, .2, .4, .4, .2); } }
  if (st) for (let i = 0; i < (st === 2 ? 9 : 5); i++) { const a = i * 2.4, q = .35 + i * .09, s = .16 + R() * .16; b.paint(i % 3 ? '#5a5458' : seam).xf(Math.sin(a) * q, s * .4, Math.cos(a) * q, R() * 90, R() * 90, 0).box(s * 1.5, s, s * 1.3, .7, .7, .25); } return geo(b); }
const oreFar = k => { const b = B(k ? '#5d6468' : '#5a5458'); b.loft([[-.3, 1.1, 1], [.5, .9, .8], [1.45, .2, .2]], 6); b.paint(k ? '#aeb9bd' : '#d8864e').xf(.3, .7, .5, 20, 30, 30).box(.5, .5, .4); return geo(b); };

// Barrels: holiday-colony drums with a painted band. Hit: caved in and leaking. Broken: a burst skirt.
function barrel(st) { const b = B('#4f9aa0', false); if (st < 2) { b.loft(st ? [[0, .42, .4], [.3, .44, .3, 0, -.05], [.62, .34, .42, .05, 0], [1.02, .4, .38, .06, .03]] : [[0, .4, .4], [.03, .43, .43], [.32, .42, .42], [.35, .45, .45], [.38, .42, .42], [.68, .42, .42], [.71, .45, .45], [.74, .42, .42], [1.05, .43, .43], [1.08, .39, .39]], 11); b.paint('#efe6cf').loft([[.45, .428, .428], [.62, .428, .428]], 11, { cap: 0 }); b.paint('#d9a62a').xf(0, .535, .425).box(.26, .13, .03); b.paint('#2c3437').xf(.16, 1.09, .1).loft([[0, .07, .07], [.05, .06, .06]], 7); if (st) b.paint('#d8864e').xf(.2, .5, .38, 0, 20).box(.22, .3, .06, .3, .6); }
  else { b.loft([[0, .46, .5], [.03, .48, .52], [.22, .5, .46]], 9, { cap: 1, rag: 0 }); for (let i = 0; i < 5; i++) { const a = i * 1.256; b.paint(i % 2 ? '#4f9aa0' : '#efe6cf').xf(Math.sin(a) * .62, .16, Math.cos(a) * .62, 60, a * 57.3).box(.36, .5, .03, .5, 1, .1); } } return geo(b); }
const barrelFar = () => { const b = B('#4f9aa0', false); b.loft([[0, .43, .43], [1.07, .42, .42]], 7); b.paint('#efe6cf').loft([[.45, .44, .44], [.62, .44, .44]], 7, { cap: 0 }); return geo(b); };
function fibre(st) { const b = B('#8fae5e'); const n = st ? 5 : 13; for (let i = 0; i < n; i++) { const a = i * 2.4, h = (st ? .16 : .75 + (i % 4) * .2), q = .1 + (i % 3) * .1, o = st ? .02 : .3; const x = Math.sin(a), z = Math.cos(a), W = .085, p = (t, s) => [x * (q + o * t * t) + z * W * s * (1 - t * .8), h * t, z * (q + o * t * t) - x * W * s * (1 - t * .8)]; b.paint(i % 3 ? '#8fae5e' : '#c9c27a'); for (const [t, u] of st ? [[0, 1]] : [[0, .5], [.5, 1]]) { b.quad(p(t, -1), p(t, 1), p(u, 1), p(u, -1)); b.quad(p(u, -1), p(u, 1), p(t, 1), p(t, -1)); } if (!st && i % 4 === 0) { b.paint('#f1e3bd').xf(x * (q + o), h, z * (q + o)).loft([[-.05, .02, .02], [.02, .07, .07], [.1, .02, .02]], 5); b.xf(); } } return geo(b); }

const KIND = { trunk: { h: 1.25, r: .45 }, ore: { h: .9, r: 1 }, scrapore: { h: .9, r: 1 }, barrel: { h: .7, r: .48 }, fibre: { h: .5, r: 0 } }, TINTS = ['#ffffff', '#f2ead8', '#dfe8ee', '#ffe9dc'].map(c => new THREE.Color(c));
export function init() {
  for (const v of [0, 1]) { define('stump' + v, () => stump(v, 0), null, { range: 60, hd: () => stumpHD(v, 0) }); define('stumpcut' + v, () => stump(v, 1), null, { range: 60, hd: () => stumpHD(v, 1) }); define('bole' + v, () => bole(v), () => boleFar(v), { range: 190, lod: 38, hd: () => boleHD(v) }); }
  for (const k of [0, 1]) { for (const st of [0, 1]) define('ore' + k + st, () => ore(k, st), () => oreFar(k), { range: 130, lod: 30, hd: () => oreHD(k, st) }); define('ore' + k + 2, () => ore(k, 2), null, { range: 40, shadow: false, hd: () => oreHD(k, 2) }); }
  define('barrel0', () => barrel(0), barrelFar, { range: 90, lod: 26, hd: () => barrelHD(0) }); define('barrel1', () => barrel(1), barrelFar, { range: 90, lod: 26, hd: () => barrelHD(1) }); define('barrel2', () => barrel(2), null, { range: 40, shadow: false, hd: () => barrelHD(2) });
  define('fibre0', () => fibre(0), null, { range: 55, lod: 14, hd: () => fibreHD(0) }); define('fibre2', () => fibre(1), null, { range: 25, shadow: false, hd: () => fibreHD(1) });
}
const all = () => S.W?.nodes || G.W?.nodes || G.nodes || {};
function make(n) { const q = hash(n.id), s = n.scale || (n.kind === 'trunk' ? .85 + q * .4 : .9 + q * .25), y = n.y ?? groundAt(n.x, n.z), yaw = n.yaw ?? q * 6.28, var2 = q > .5 ? 1 : 0, v = { n, s, y, yaw, var: var2, st: -1, fall: 0, a: null, b: null, solid: null }; const tint = TINTS[Math.floor(q * 97) % 4]; if (n.kind === 'trunk') { v.a = new Item('stump' + var2, n.x, y, n.z, yaw, s); v.b = new Item('bole' + var2, n.x, y + CUT * s, n.z, yaw, s); v.b.tint = v.a.tint = tint; } else { v.a = new Item(key(n.kind, 0), n.x, y, n.z, yaw, s); v.a.tint = n.kind === 'barrel' ? tint : TINTS[0]; } state(v, true); return v; }
const key = (k, st) => k === 'ore' ? 'ore0' + st : k === 'scrapore' ? 'ore1' + st : k === 'fibre' ? (st === 2 ? 'fibre2' : 'fibre0') : 'barrel' + st;
function state(v, first) {
  const n = v.n, st = n.hp <= 0 ? 2 : n.hp < (n.maxHp || 1) * .55 ? 1 : 0; if (st === v.st) return; const was = v.st; v.st = st;
  if (n.kind === 'trunk') { v.a.use((st === 1 ? 'stumpcut' : 'stump') + v.var); if (st === 2) { if (first) v.b.on = false; else v.fall = 1e-4; } else { v.fall = 0; v.b.on = true; v.b.rx = 0; v.b.sx = v.b.sy = v.b.sz = v.s; v.b.move(n.x, v.y + CUT * v.s, n.z, v.yaw); } }
  else v.a.use(key(n.kind, st));
  const r = (KIND[n.kind]?.r ?? .5) * v.s; if (st < 2 && !v.solid && r) v.solid = addSolid({ x: n.x, z: n.z, r }); if (st === 2 && v.solid) { removeSolid(v.solid); v.solid = null; }
  if (was === 2 && !first) v.grow = .01;
}
/** where to stand a sweet spot: on the bark at hitting height, on the side of (px, pz), a little to the left or right */
export function sweetFor(n, px, pz, side = 0) { const v = V.get(n.id), k = KIND[n.kind] || KIND.barrel, s = v?.s || 1, a = Math.atan2(px - n.x, pz - n.z) + side * .55, r = k.r * s * (n.kind === 'trunk' ? .98 : .92) + .05; return { x: n.x + Math.sin(a) * r, y: (v?.y ?? n.y ?? 0) + k.h + side * .22, z: n.z + Math.cos(a) * r }; }
export function update(dt) {
  const L = all(); for (const id in L) { const n = L[id]; let v = V.get(n.id); if (v && v.n !== n) v.n = n; if (!v) V.set(n.id, v = make(n)); else state(v); }
  for (const [id, v] of V) {
    const n = v.n; if (!L[id]) { v.a.remove(); v.b?.remove(); if (v.solid) removeSolid(v.solid); V.delete(id); continue; }
    const e = n.hitT || 0, it = v.b && v.st < 2 ? v.b : v.a; // hitT runs 1 to 0, combat.js owns it
    if (e > 0 && v.st < 2) { const w = Math.sin((1 - e) * 17) * e * e * (n.hitK || 1) * (v.b ? .04 : .12), c = Math.cos(v.yaw), s = Math.sin(v.yaw), hx = n.hitX || 0, hz = n.hitZ || 0; it.rx = (hx * s + hz * c) * w; it.rz = -(hx * c - hz * s) * w; it.dirty = true; v.rock = true; } else if (v.rock) { v.rock = false; it.rx = it.rz = 0; it.dirty = true; }
    if (v.fall) { v.fall += dt; const f = v.fall, b = v.b; b.yaw = n.fallYaw ?? v.yaw; b.rz = 0; const a = Math.min(1, f / 1.25); b.rx = 1.52 * a * a * a + (f > 1.25 ? Math.sin((f - 1.25) * 22) * .03 * Math.exp(-(f - 1.25) * 7) : 0); if (f > 2.2) { b.y = v.y + CUT * v.s - (f - 2.2) * 1.1; } if (f > 3.4) { b.on = false; v.fall = 0; } b.dirty = true; }
    if (v.grow) { v.grow = Math.min(1, v.grow + dt * .8); const k = v.s * (.3 + .7 * v.grow); for (const i of [v.a, v.b]) if (i) { i.sx = i.sy = i.sz = k; i.dirty = true; } if (v.b) v.b.y = v.y + CUT * k; if (v.grow >= 1) v.grow = 0; }
  }
}
