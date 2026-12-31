// landmarks.js (tull): what you see from anywhere and walk towards. Grand Hotel, the wheel and its fair, caravans, roads, the freight ferry.
// All positions come from map.js. One merged mesh per place, all in batch.material(); the wheel's cabins are batch instances so they hang level.
import * as THREE from 'three';
import { G } from './state.js';
import { Builder } from './models-rig.js';
import { material, define, Item } from './batch.js';
import { groundAt, WATER } from './world-ground.js';
import { HOTEL, HY, BEAM, FAIR, VANS, ROADS, POI } from './map.js';
import { addSolid } from './nav.js';
import { addGlow } from './sky.js';
import * as atlas from './atlas.js';

const CREAM = '#e4dac0', CORAL = '#d47f66', TEAL = '#5f9f9b', DUSK = '#8d8a80', DARK = '#2b3236', CONC = '#b0a999', STEEL = '#7f898c', HAZ = '#d9ac22', LIT = '#ffcf87', RUST = '#8e5238', WINE = '#8b4a50';
let sd = 9001; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, E = new THREE.Euler();
let B, AU; const start = () => { B = new Builder(); B.jit = .05; AU = []; return B; };
const at = (x, y, z, yaw = 0, rx = 0, rz = 0) => { B.m.makeRotationFromEuler(E.set(rx, yaw, rz, 'YXZ')); B.m.setPosition(x, y, z); };
/** plain box, 10 triangles, 12 with its underside, centred at x,y,z in the current transform */
const bx = (w, h, d, x = 0, y = 0, z = 0, under = false) => { const X = w / 2, Y = h / 2, Z = d / 2, p = (a, b, c) => [x + a * X, y + b * Y, z + c * Z]; B.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)); B.quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)); B.quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)); B.quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)); B.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)); if (under) B.quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)); };
/** one painted quad from the atlas, corners as seen from its front: bottom left, bottom right, top right, top left */
const pq = (name, a, b, c, d, tint = '#ffffff') => { B.paint(tint); AU.push([B.p.length / 3, name]); B.quad(a, b, c, d); };
/** a painted board w x h, centre x,y, on the plane z, facing +z (or -z with back) */
const board = (name, w, h, x, y, z, back = false, tint) => { const s = back ? -1 : 1, X = w / 2 * s, Y = h / 2; pq(name, [x - X, y - Y, z], [x + X, y - Y, z], [x + X, y + Y, z], [x - X, y + Y, z], tint); };
const painted = g => { if (AU.length) { const o = new Float32Array(g.attributes.position.count * 2); for (const [i, n] of AU) { const [a, b, c, d] = atlas.uv(n); o.set([a, b, c, b, c, d, a, b, c, d, a, d], i * 2); } g.setAttribute('auv', new THREE.BufferAttribute(o, 2)); } return g; };
const done = (name, cast = true) => { const g = painted(B.geometry(false)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, material()); m.name = name; m.castShadow = cast; m.receiveShadow = true; (name === 'hotel' || name === 'tower' || name === 'hotelsign' ? building() : G.scene).add(m); return m; };
// the hotel is one thing that can leave: its meshes hang in a group whose origin is the hotel's middle at lobby level
let block = null; const building = () => { if (!block) { block = new THREE.Group(); block.name = 'grand'; block.userData.o = new THREE.Vector3(HOTEL.x, HY, HOTEL.z); G.scene.add(block); } return block; };
const inn = [], innGlow = g => { addGlow(g); inn.push([g, g.x, g.y, g.z]); return g; };
/** Whitcomb moves it: offset from where it was built, and how it leans (radians) */
export function hotelPose(x = 0, y = 0, z = 0, pitch = 0, roll = 0) { if (!block) return; const o = block.userData.o, q = new THREE.Vector3(-o.x, -o.y, -o.z).applyEuler(block.rotation.set(pitch, 0, roll)); block.position.set(o.x + x + q.x, o.y + y + q.y, o.z + z + q.z); for (const [g, gx, gy, gz] of inn) { g.x = gx + x; g.y = gy + y; g.z = gz + z; } block.userData.adrift = Math.abs(x) + Math.abs(y) + Math.abs(z) > .2; (block.userData.at ||= new THREE.Vector3()).set(o.x + x, o.y + y, o.z + z); block.updateMatrixWorld(true); }

// 5x7 letters, tubes that used to light up. Runs of cells become one bar.
const FONT = { G: ' ### ,#   #,#    ,#  ##,#   #,#   #, ### ', R: '#### ,#   #,#   #,#### ,# #  ,#  # ,#   #', A: ' ### ,#   #,#   #,#####,#   #,#   #,#   #', N: '#   #,##  #,# # #,#  ##,#   #,#   #,#   #', D: '#### ,#   #,#   #,#   #,#   #,#   #,#### ', H: '#   #,#   #,#   #,#####,#   #,#   #,#   #', O: ' ### ,#   #,#   #,#   #,#   #,#   #, ### ', T: '#####,  #  ,  #  ,  #  ,  #  ,  #  ,  #  ', E: '#####,#    ,#    ,#### ,#    ,#    ,#####', L: '#    ,#    ,#    ,#    ,#    ,#    ,#####' };
function letters(text, s, dead) {
  const W = text.length * 6 - 1; [...text].forEach((c, i) => { const f = FONT[c].split(','), lit = !dead.includes(i); B.paint(lit ? '#ffb27a' : '#a45a48', lit ? 1.5 : 0); f.forEach((row, y) => { for (let x = 0; x < 5; x++) if (row[x] === '#') { let n = 1; while (row[x + n] === '#') n++; bx(s * n, s * .96, s * .5, (i * 6 + x + n / 2 - W / 2) * s, (6.5 - y) * s, 0, true); x += n; } }); });
}

const WASH = ['#ffffff', '#f3e6d6', '#e4ece6', '#fff3da'], BILLS = ['poster', 'menu', 'noswim', 'vacancy']; // sun-faded differently from bay to bay
function hotel() {
  let bill = 0;
  const y0 = HY, h = HOTEL, x0 = h.decks[0].x0, x1 = h.decks[0].x1, cx = (x0 + x1) / 2, w = x1 - x0; start();
  // terraces: slab, retaining face with panels, chequered floor with tiles missing
  const tint = { lobby: [CREAM, CORAL], casino: [WINE, '#c9a86a'], rooms: [TEAL, CREAM], ballroom: ['#c9b78c', '#7d6a58'] };
  h.decks.forEach((d, i) => { const top = y0 + d.y, below = i ? y0 + h.decks[i - 1].y : y0 - 2.5, H = top - below; at(cx, 0, 0); B.paint(CONC); bx(w, H + .02, d.z1 - d.z0, 0, below + H / 2 - .03, (d.z0 + d.z1) / 2);
    const [a, b] = tint[d.id], n = 10, m = Math.round((d.z1 - d.z0) / 4), sx = w / n, sz = (d.z1 - d.z0) / m, q = .04, Y = top + .015; at(0, 0, 0); for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { if (R() < .1) continue; B.paint((j + k) % 2 ? a : b); const X = x0 + k * sx, Z = d.z0 + j * sz; B.quad([X + q, Y, Z + sz - q], [X + sx - q, Y, Z + sz - q], [X + sx - q, Y, Z + q], [X + q, Y, Z + q]); }
    if (i) { at(cx, 0, d.z1 + .02); for (let k = 0; k < 9; k++) { const X = -w / 2 + (k + .5) * w / 9, l = k === 2 || k === 6; if (l) { B.paint(DARK); bx(3.1, H * .56, .06, X, below + H * .42, 0); B.paint(LIT, .9); bx(2.6, H * .4, .08, X, below + H * .42, 0); } else board('facade', w / 9 - .1, H - .3, X, below + H / 2 - .15, .05, false, WASH[(k + i) % 4]); B.paint(CREAM); bx(.36, H, .22, X + w / 18, below + H / 2, 0); } B.paint(CORAL); bx(w, .34, .34, 0, top - .17, 0); } });
  for (const r of h.rails || []) { const L = r.z1 - r.z0, dy = r.y1 - r.y0, n = Math.round(L / 1.1); at(r.x, y0, 0); B.paint(TEAL); for (let i = 0; i <= n; i++) { const t = i / n; bx(.08, r.h, .08, 0, r.y1 - dy * t + r.h / 2, r.z0 + L * t); } B.paint(CREAM).strut([0, r.y1 + r.h, r.z0], [0, r.y0 + r.h, r.z1], .06, .06, 5); } // open side of each ramp (whitcomb's solids)
  for (const r of h.ramps) { const L = r.z1 - r.z0, dy = r.y1 - r.y0, len = Math.hypot(L, dy); at((r.x0 + r.x1) / 2, y0 + (r.y0 + r.y1) / 2 - .1, (r.z0 + r.z1) / 2, 0, Math.atan2(dy, L)); B.paint(DUSK); bx(r.x1 - r.x0, .24, len, 0, 0, 0, true); B.paint(HAZ); for (let i = 0; i < 9; i++) bx(r.x1 - r.x0 - .5, .05, .16, 0, .14, -len / 2 + (i + .5) * len / 9); }
  for (const q of h.walls) { const alongX = q.hx > q.hz, L = 2 * Math.max(q.hx, q.hz), T = 2 * Math.min(q.hx, q.hz), y = y0 + q.y; at(q.x, 0, q.z, alongX ? 0 : Math.PI / 2);
    if (q.k === 'desk') { B.paint('#6b4a36'); bx(L, q.h - .1, T, 0, y + q.h / 2 - .05, 0); B.paint(CREAM); bx(L + .3, .1, T + .4, 0, y + q.h, 0); continue; }
    if (q.k === 'parapet') { B.paint(CREAM); bx(L, .14, .3, 0, y + q.h - .07, 0); const n = Math.max(2, Math.round(L / .8)); B.paint(TEAL); for (let i = 0; i < n; i++) bx(.12, q.h - .14, .12, -L / 2 + (i + .5) * L / n, y + (q.h - .14) / 2, 0); continue; }
    B.paint(R() < .3 ? CONC : CREAM); bx(L, q.h, T, 0, y + q.h / 2, 0); B.paint(CORAL); bx(L + .08, .2, T + .14, 0, y + q.h + .1, 0); B.paint(TEAL); bx(L + .03, .5, T + .06, 0, y + .25, 0); if (L > 4 && q.h > 2.4) for (const s of [0, 1]) board(BILLS[bill++ % 4], q.h > 3.4 ? 2.1 : 1.35, q.h > 3.4 ? 2.1 : 1.35, (s ? -1 : 1) * L * .22, y + (q.h > 3.4 ? 2.05 : 1.75), (s ? -1 : 1) * (T / 2 + .04), !!s); }
  for (const c of h.columns) { at(c.x, y0 + c.y, c.z); B.paint(CREAM).loft([[0, c.r * 1.25, c.r * 1.25], [.3, c.r, c.r], [c.h - .3, c.r * .88, c.r * .88], [c.h, c.r * 1.25, c.r * 1.25]], 8, { cap: 2 }); }
  at(cx, 0, 0); B.paint(DUSK); for (const c of h.columns) if (c.z > -118) bx(.3, .3, 5.4, c.x - cx, y0 + c.y + c.h - .1, c.z - 1.6);
  at(cx, y0, -103); B.paint(CORAL); bx(9, .3, 4.2, 0, 4.75, 1.6, true); B.paint(LIT, 1.6); for (let i = 0; i < 9; i++) bx(.16, .1, .16, -4 + i, 4.56, 3.5, true); B.paint(CREAM); for (const s of [-1, 1]) { B.strut([s * 4.2, 0, 3.4], [s * 4.2, 4.7, 3.4], .12, .12, 6); addSolid({ x: cx + s * 4.2, z: -99.6, r: .2, y1: y0 + 4 }); }
  for (let i = 0; i < 6; i++) { at(x0 + 8.5 + i * 1.05, y0 + 4.5, -124.5); B.paint(i % 2 ? WINE : '#3c5a62'); bx(.8, 1.7, .6, 0, .85, 0); const l = i % 3 === 1; B.paint(l ? '#8ff0ea' : '#24343a', l ? 1.2 : 0); bx(.56, .5, .04, 0, 1.15, .31); }
  done('hotel');
  // the tower behind: eight bays, nine floors, half the glass gone, one corner fallen. This is the skyline.
  start(); const tz = -157, FL = 9, FH = 3.7, BAY = 8, TW = 38, ty = y0 + 9, bw = TW / BAY, top = 3 + FL * FH; at(cx, ty, tz); B.paint(CONC); bx(TW, 14, 9, 0, -4, 0);
  for (let f = 0; f <= FL; f++) { const W = TW - Math.max(0, f - 5) * 1.15 * bw; B.paint(f % 2 ? CREAM : '#d9ceb2'); bx(W, .42, 10.6, -(TW - W) / 2, 3 + f * FH, .5, true); }
  for (let f = 0; f < FL; f++) for (let b = 0; b < BAY; b++) { if (f > 5 && b >= BAY - Math.ceil((f - 5) * 1.15)) continue; const X = -TW / 2 + (b + .5) * bw, Y = 3 + f * FH, q = R(), lit = q < .07; if (lit || q > .8) { B.paint(lit ? LIT : '#1c2427', lit ? 1.5 : 0); bx(bw - .5, FH - .5, .2, X, Y + FH / 2, 3.9); } else board('facade', bw - .1, FH, X, Y + FH / 2, 4.02, false, WASH[(q * 40 | 0) % 4]); B.paint(q > .72 ? TEAL : q > .4 ? CORAL : CREAM); if (R() > .12) bx(bw - .3, 1, .14, X, Y + .7, 5.7); B.paint(CREAM); bx(.3, FH, 2, X - bw / 2 + .1, Y + FH / 2, 4.7); }
  B.paint('#cfc4a8'); for (const s of [-1, 1]) { const H = FL * FH * (s > 0 ? .62 : 1); bx(.7, H, 9.4, s * (TW / 2 - .1), 3 + H / 2, 0); } bx(TW, FL * FH * .62, .5, 0, 3 + FL * FH * .31, -4.4); bx(TW * .6, FL * FH * .38, .5, -TW * .2, 3 + FL * FH * .81, -4.4);
  B.paint(DUSK); for (let i = 0; i < 7; i++) B.strut([TW * .2 + i * .9, 3 + 6 * FH + R() * 3, R() * 6 - 3], [TW * .22 + i * 1.3, 5 + 7 * FH + R() * 6, R() * 6 - 3], .09, .05, 4);
  B.paint(STEEL); for (let i = 0; i < 5; i++) B.strut([-14 + i * 3.6, top, 3.6], [-14 + i * 3.6, top + 5.6, 3.6], .14, .12, 4); at(cx - 6.8, ty + top + .9, tz + 4); letters('GRAND', .54, [2]); done('tower'); addSolid({ x: cx, z: tz, hx: TW / 2, hz: 5, y1: y0 + 50 });
  start(); at(cx, y0 + 5.1, -101.6); letters('HOTEL', .3, [1]); done('hotelsign', false);
  innGlow({ x: cx, y: y0 + 4, z: -99, i: 16, color: '#ffb070' }); innGlow({ x: cx, y: y0 + 7.5, z: -119, i: 12, color: '#ff9a6a' }); innGlow({ x: cx, y: y0 + 16.5, z: -141, i: 14, color: '#ffc080' });
  // the monorail beam that fell across the rim
  start(); const b = BEAM, L = Math.hypot(b.bx - b.ax, b.bz - b.az); at((b.ax + b.bx) / 2, (b.ya + b.yb) / 2, (b.az + b.bz) / 2, Math.atan2(b.bx - b.ax, b.bz - b.az), Math.atan2(b.ya - b.yb, L)); B.paint(CONC); bx(2.4, .9, Math.hypot(L, b.ya - b.yb) + 1, 0, -.47, 0, true); B.paint(TEAL); for (const s of [-1, 1]) bx(.1, .5, L * .96, s * 1.25, -.3, 0); B.paint(HAZ); for (let i = 0; i < 9; i++) bx(1.6, .04, .3, 0, 0, -L * .45 + i * L * .11); done('beam');
}

const NC = 14; let wheel = null, turn = .3; const cabins = [];
function fair() {
  const w = FAIR.wheel, g = groundAt(w.x, w.z), cy = g + w.y; start();
  at(w.x, g, w.z); B.paint('#a9a08c'); bx(16, .5, 7, 0, .1, 0); B.paint(TEAL); for (const s of [-1, 1]) for (const z of [-2.3, 2.3]) B.strut([s * 5, 0, z * 1.25], [s * .25, w.y, z * .75], .42, .24, 6); B.paint(RUST); for (const z of [-2.4, 2.4]) B.strut([-3.3, 5.6, z], [3.3, 5.6, z], .16, .16, 5); B.paint(STEEL).strut([0, w.y, -2.5], [0, w.y, 2.5], .5, .5, 9);
  at(w.x + 7.4, g, w.z + 5.5, -.5); B.paint(CORAL); bx(2.2, 2.4, 2, 0, 1.2, 0); B.paint(CREAM); bx(2.9, .2, 2.7, 0, 2.5, 0, true); B.paint(DARK); bx(1.2, .8, .06, 0, 1.5, 1.01); addSolid({ x: w.x + 7.4, z: w.z + 5.5, hx: 1.1, hz: 1, yaw: -.5, y1: g + 2.6 });
  FAIR.booths.forEach((b, i) => { const y = groundAt(b.x, b.z), c = [CORAL, TEAL, '#d9b45a', WINE, TEAL][i % 5]; at(b.x, y, b.z, b.yaw); B.paint('#a5805a'); bx(4, 1.1, 2.6, 0, .5, 0); B.paint(DARK); bx(3.7, 1.3, .2, 0, 1.7, -1.2); for (const s of [-1, 1]) board(i % 2 ? 'stripe_b' : 'stripe_a', 2, 1.02, s, .52, 1.32); board(i % 2 ? 'poster' : 'menu', 1.2, 1.2, -.85, 1.7, -1.08); board(i % 2 ? 'menu' : 'poster', 1.2, 1.2, .85, 1.7, -1.08); for (const s of [-1, 1]) board('plank', 1.85, 1.25, s * .925, 1.7, -1.32, true); B.paint(CREAM); for (const s of [-1, 1]) for (const z of [-1.25, 1.25]) bx(.12, 2.5, .12, s * 1.9, 1.25, z); at(b.x, y + 2.75, b.z, b.yaw, .22); for (let k = 0; k < 6; k++) { if (i === 2 && k > 3) break; B.paint(k % 2 ? CREAM : c); bx(.76, .07, 3.4, -1.9 + k * .76, 0, .25, true); bx(.76, .3, .05, -1.9 + k * .76, -.16, 1.95, true); } });
  const c = FAIR.carousel, y = groundAt(c.x, c.z); at(c.x, y, c.z); B.paint('#a5805a').loft([[0, c.r, c.r], [.4, c.r, c.r], [.42, c.r * .96, c.r * .96]], 14, { cap: 2 }); B.paint('#d9b45a').loft([[.4, .5, .5], [3.6, .4, .4]], 8);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, X = c.x + Math.sin(a) * 2.6, Z = c.z + Math.cos(a) * 2.6, Y = y + 1.3 + (i % 3) * .25; at(X, y, Z); B.paint(STEEL).strut([0, .4, 0], [0, 3.5, 0], .05, .05, 4); if (i === 3) continue; at(X, Y, Z, a + 1.57); B.paint(i % 2 ? CREAM : CORAL); bx(.46, .5, 1.5); bx(.34, .3, 1, 0, .3, -.1); bx(.8, .1, .5, 0, 0, -.6); B.paint(TEAL); bx(.5, .22, .5, 0, .4, .45); } // little shuttles on poles
  at(c.x, y + 3.6, c.z, .3, .1, .16); B.paint(CORAL).loft([[0, c.r * 1.08, c.r * 1.08], [.35, c.r, c.r], [1.7, .3, .3], [2.3, .05, .05]], 14); B.paint(CREAM).loft([[-.35, c.r * 1.09, c.r * 1.09], [0, c.r * 1.1, c.r * 1.1]], 14, { cap: 0 });
  { const X = -92, Z = 28, Y = groundAt(X, Z), yaw = Math.PI / 4, W = 13; at(X, Y, Z, yaw); B.paint(STEEL); for (const s of [-1, 1]) for (const z of [-.5, .1]) B.strut([s * (W / 2 - .5), -.6, z - (z < 0 ? 1.3 : 0)], [s * (W / 2 - .5), 7.2, -.15], .13, .11, 5); B.paint(DARK); bx(W + .3, 3.55, .2, 0, 5.4, -.02, true); board('funfair', W, 3.25, 0, 5.4, .1); for (let i = 0; i < 4; i++) board('stripe_a', W / 4, 3.25, -W / 2 + (i + .5) * W / 4, 5.4, -.14, true); B.paint(CORAL); bx(W + .8, .22, .5, 0, 7.28, 0, true);
    for (const s of [-1, 1]) { const q = s * (W / 2 - .5); addSolid({ x: X + Math.cos(yaw) * q, z: Z - Math.sin(yaw) * q, r: .35, y1: Y + 7 }); } addGlow({ x: X + 2, y: Y + 4, z: Z + 2, i: 9, color: '#ffc070' }); }
  done('fair');
  start(); B.xf(); const pt = (i, r, z) => { const a = i / NC * 6.2832; return [Math.sin(a) * r, Math.cos(a) * r, z]; };
  for (const z of [-1.5, 1.5]) for (let i = 0; i < NC; i++) { if (z > 0 && i === 5) continue; B.paint(i % 2 ? CREAM : CORAL).strut(pt(i, w.r, z), pt(i + 1, w.r, z), .16, .16, 5); B.paint(STEEL).strut(pt(i, .9, z), pt(i, w.r, z), .09, .07, 4); B.paint(TEAL).strut(pt(i, w.r * .55, z), pt(i + 1, w.r * .55, z), .07, .07, 4); }
  for (let i = 0; i < NC; i++) { B.paint(STEEL).strut(pt(i, w.r, -1.5), pt(i, w.r, 1.5), .09, .09, 4); if (i % 3 === 0) { B.paint(LIT, 2.4); bx(.24, .24, .1, ...pt(i + .5, w.r, 1.7)); } } B.paint(CORAL).xf(0, 0, 0, 90).loft([[-1.9, 1, 1], [1.9, 1, 1]], 10);
  wheel = done('wheel'); wheel.position.set(w.x, cy, w.z);
  start(); B.xf(); B.paint(CREAM); bx(1.7, .95, 1.8, 0, -1.7, 0, true); B.paint('#ffffff'); bx(1.75, .16, 1.85, 0, -1.2, 0); B.paint(STEEL); for (const s of [-1, 1]) bx(.07, 1.3, .07, s * .75, -.6, 0); B.paint('#ffffff').xf(0, -.1, 0).loft([[-.15, 1.15, 1.15], [.05, 1.05, 1.05], [.4, .1, .1]], 8); define('cabin', B.geometry(false), null, { range: 400, lod: 90 });
  const col = [CORAL, TEAL, '#d9b45a', '#b9b4a4'].map(q => new THREE.Color(q)); for (let i = 0; i < NC; i++) if (i !== 5 && i !== 9) { const it = new Item('cabin', w.x, cy, w.z); it.tint = col[i % 4]; it.i = i; cabins.push(it); }
  const f = new Item('cabin', w.x + 4.6, g + 1.3, w.z + 9, .7); f.rx = .5; f.rz = 1.2; f.tint = col[1]; // the one that came down
  addGlow({ x: w.x, y: g + 5, z: w.z + 4, i: 14, color: '#ffb070' });
}
const SUNNED = ['#ffffff', '#cdece8', '#ffd8c8', '#ffefc0', '#e9e6dc'];
function vans() {
  start(); const cs = [CREAM, TEAL, CORAL, '#d9b45a', '#c9c3b1'], T = new THREE.Matrix4(), Q = new THREE.Matrix4();
  VANS.forEach((v, i) => { const y = groundAt(v.x, v.z), lean = (i % 3 - 1) * .05, lit = i % 4 === 1; at(v.x, y + .55, v.z, v.yaw, lean, lean); const m = B.m.clone();
    B.m.multiply(T.makeRotationZ(-Math.PI / 2)); B.paint('#d8d0ba').loft([[-3, 1, 1.2, -1.15], [-2.75, 1.12, 1.33, -1.15], [2.75, 1.12, 1.33, -1.15], [3, 1, 1.2, -1.15]], 8); B.m.copy(m);
    B.paint(cs[i % 5]); bx(5.6, 1.56, 2.56, 0, 1.08, 0); for (const s of [0, 1]) for (const e of [-1, 1]) board('caravan', 2.8, 1.56, e * 1.4, 1.08, (s ? -1 : 1) * 1.295, !!s, SUNNED[i % 5]); if (lit) { B.paint(LIT, 1.1); for (const s of [-1, 1]) bx(1.75, .42, .05, 1.4, 1.42, s * 1.31); } B.paint(lit ? LIT : '#2b3f45', lit ? 1.1 : 0); bx(.05, .6, 1.4, -2.93, 1.45, 0); board(['alloy_door', 'scrap_door'][i % 2], .84, 1.62, 0, 1.0, 1.33);
    for (const s of [-1, 1]) { B.m.copy(m).multiply(T.makeTranslation(-.4, -.2, s * 1.05)).multiply(Q.makeRotationX(Math.PI / 2)); B.paint('#23282a'); B.glow = [-1, 0, 0]; B.loft([[-.14, .38, .38], [.14, .38, .38]], 9); } B.m.copy(m); B.paint(STEEL).strut([3, .05, 0], [4.1, -.2, 0], .06, .05, 4); if (i % 2) { B.paint('#1c3350'); B.m.multiply(T.makeRotationZ(.2)); bx(1.6, .05, 1.4, -.2, 2.42, 0, true); } });
  done('vans'); for (const k of [1, 5]) addGlow({ x: VANS[k].x, y: groundAt(VANS[k].x, VANS[k].z) + 2.4, z: VANS[k].z + 1.8, i: 9 });
}
function roads() { // promenade slabs, a third of them gone or tipped
  start(); B.jit = .1; const a = .92, b = .98, q = .05;
  for (const r of ROADS) for (let i = 1; i < r.length; i++) { const [ax, az] = r[i - 1], [cx, cz] = r[i], L = Math.hypot(cx - ax, cz - az), n = Math.floor(L / 2.1), yaw = Math.atan2(cx - ax, cz - az), c = Math.cos(yaw), s = Math.sin(yaw);
    for (let k = 0; k < n; k++) for (const e of [-1, 1]) { if (R() < .3) continue; const t = (k + .5) / n, X = ax + (cx - ax) * t + c * e * .98, Z = az + (cz - az) * t - s * e * .98, y = groundAt(X, Z); if (y < WATER) continue; const gx = (groundAt(X + 1, Z) - groundAt(X - 1, Z)) / 2, gz = (groundAt(X, Z + 1) - groundAt(X, Z - 1)) / 2, tip = R() < .15 ? .12 : .02; at(X, y + .035, Z, yaw + (R() - .5) * .08, -Math.atan(gz * c + gx * s) + (R() - .5) * tip, Math.atan(gx * c - gz * s) + (R() - .5) * tip); B.paint(k % 5 === 0 && e > 0 ? '#d7ab8d' : R() < .5 ? '#bdb5a3' : '#aca491'); B.quad([-a, q, b], [a, q, b], [a, q, -b], [-a, q, -b]); B.quad([-a, -.1, b], [a, -.1, b], [a, q, b], [-a, q, b]); } }
  const post = (x, z, yaw, names, w = 1.1) => { const y = groundAt(x, z); if (y < WATER) return; at(x, y, z, yaw, 0, (R() - .5) * .14); B.paint(STEEL).strut([0, -.4, -.08], [0, .9 + names.length * w, -.08], .055, .05, 5); names.forEach((n, i) => { const Y = 1.35 + i * (w + .08); board(n, w, w, 0, Y, .03); B.paint(RUST); B.quad([w / 2, Y - w / 2, -.02], [-w / 2, Y - w / 2, -.02], [-w / 2, Y + w / 2, -.02], [w / 2, Y + w / 2, -.02]); }); };
  const toPad = (x, z) => Math.atan2(-(POI.pad.z - z), POI.pad.x - x); // the arrow points to the reader's right, so turn the board until that is the pad
  post(7, 128, .15, ['noswim']); post(-26, 118, .5, ['noswim', 'arrow']); post(52, 118, 0, ['noswim']); for (const [x, z] of [[18, 100], [-60, 60], [30, 20], [60, -60]]) post(x, z, toPad(x, z), ['arrow']);
  for (const k of ['camp1', 'camp2']) if (POI[k]) post(POI[k].x + 6, POI[k].z + 9, .3, ['vacancy', 'poster'], 1.3);
  done('roads', false);
  start(); const p = POI.pad, y = groundAt(p.x, p.z); at(p.x, y, p.z); B.paint('#a29b8a').loft([[-.6, 13.4, 13.4], [.06, 13, 13], [.07, 11.6, 11.6]], 24, { cap: 2 }); for (let i = 0; i < 24; i++) { at(p.x, y, p.z, i / 24 * 6.283); B.paint(i % 2 ? HAZ : DARK); bx(1.7, .03, 1, 0, .09, 12.2); if (i % 6 === 3) { B.paint(STEEL); bx(.3, 1.1, .3, 0, .5, 13.6); B.paint('#ffd9a0', 2.6); bx(.34, .2, .34, 0, 1.1, 13.6); } } B.paint(CREAM); at(p.x, y, p.z); pq('pad', [-7.4, .085, 7.4], [7.4, .085, 7.4], [7.4, .085, -7.4], [-7.4, .085, -7.4]); done('pad', false); addGlow({ x: p.x, y: y + 2, z: p.z, i: 10, color: '#ffd9a0' });
}

/** The freight ferry: a square-shouldered lifter that stands over the pad on four legs and lowers its hold. Origin = pad centre, on the ground. */
export function makeFerry() {
  const root = new THREE.Group(), sub = name => { const g = painted(B.geometry(false)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, material()); m.name = name; m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  start(); B.xf(); B.paint('#c9c3b1'); bx(10, 3, 17, 0, 9.2, 0, true); B.paint(CORAL); for (const s of [-1, 1]) bx(.12, .8, 17, s * 5.05, 9.9, 0); B.paint(DARK); bx(8.4, .4, 15, 0, 7.6, 0, true); B.paint('#b9b4a2'); bx(7.4, 1.8, 12, 0, 11.6, -1);
  B.paint('#c9c3b1').xf(0, 9.6, 10.2).box(5.4, 2.8, 4.4, .7, .6, .2); B.paint('#17262b').xf(0, 10.2, 11.6, -22).box(4, 1.2, 1.6, .85, .8, .2); B.paint('#8ff0ea', .9).xf(0, 8.9, 12.42).box(2.6, .14, .1); B.xf();
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const X = x * 7.4, Z = z * 6.4; B.paint(STEEL).xf(); B.strut([x * 4.8, 9.4, Z], [X, 9.8, Z], .7, .6, 6); B.paint('#a9a28f').xf(X, 8.6, Z).loft([[-1.9, 1.5, 1.5], [-1.2, 1.25, 1.25], [1.6, 1.45, 1.45], [2.3, 1, 1]], 10); B.paint(HAZ).loft([[.3, 1.42, 1.42], [.75, 1.46, 1.46]], 10, { cap: 0 }); B.paint('#0f1416').loft([[-1.95, 1.2, 1.2], [-1.9, 1.3, 1.3]], 10); B.paint(STEEL).xf().strut([x * 4.4, 8, z * 7.6], [x * 8.6, .5, z * 9.6], .34, .24, 6); B.paint(DARK).xf(x * 8.6, .25, z * 9.6).loft([[-.25, 1.1, 1.1], [.1, .9, .9], [.3, .4, .4]], 8); }
  B.xf(); for (let i = 0; i < 6; i++) { B.paint(i % 2 ? DARK : HAZ); bx(1, .5, .1, -2.5 + i, 8.1, 8.56); } B.paint(RUST); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) bx(.18, 2.7, .5, s * 5.06, 9.2, -7 + i * 3.4); B.paint('#ff6a3a', 3); bx(.3, .3, .3, 0, 12.8, -6); B.paint('#fff0d0', 2.2); for (const s of [-1, 1]) bx(.8, .1, 1.4, s * 3.2, 7.36, 0, true); sub('ferry');
  start(); B.xf(); B.paint(STEEL); bx(7.6, .3, 9, 0, 0, 0, true); B.paint(HAZ); for (const s of [-1, 1]) { bx(7.6, .06, .5, 0, .18, s * 4.2); bx(.5, .06, 8, s * 3.5, .18, 0); } B.paint(DARK); for (const x of [-1, 1]) for (const z of [-1, 1]) B.strut([x * 3.5, 0, z * 4.1], [x * 3.5, 7.4, z * 4.1], .07, .07, 5); const lift = sub('hold');
  const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying float v; varying vec3 n, e; void main(){ v = -position.y; vec4 m = modelViewMatrix * instanceMatrix * vec4(position, 1.); n = normalMatrix * normal; e = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform float k, t; varying float v; varying vec3 n, e; void main(){ float f = pow(abs(dot(normalize(n), normalize(e))), 1.6), q = clamp(v / 7., 0., 1.); vec3 c = mix(vec3(.75, .95, 1.), vec3(1., .5, .2), smoothstep(0., .6, q)); gl_FragColor = vec4(c * f * (1. - q) * (1.1 + .3 * sin(v * 9. - t * 50.)) * k, 1.); }' });
  const fg = new THREE.CylinderGeometry(1.15, .25, 7, 10, 1, true); fg.translate(0, -3.5, 0); const flames = new THREE.InstancedMesh(fg, fm, 4); flames.userData.free = true; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], i) => flames.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x * 7.4, 6.7, z * 6.4))); flames.frustumCulled = false; flames.visible = false; root.add(flames);
  let th = 0; const glow = addGlow({ x: 0, y: 0, z: 0, i: 0, color: '#ffd9a0' });
  const api = { root, setRamp(k) { const e = k * k * (3 - 2 * k); lift.position.y = 7.2 - e * 7; glow.x = root.position.x; glow.z = root.position.z; glow.y = root.position.y + 4.5; glow.i = root.visible ? 12 + 20 * th : 0; }, setThrust(k) { th += (k - th) * .12; fm.uniforms.k.value = th; fm.uniforms.t.value = G.t; flames.visible = th > .02; } }; api.setRamp(0); return api;
}

export function init() { for (const f of [roads, hotel, fair, vans]) { try { f(); } catch (e) { console.error('landmarks ' + f.name, e); } } }
export function update(dt) {
  if (!wheel) return; const w = FAIR.wheel; turn += dt * .035 * (1 + .6 * Math.sin((G.t || 0) * .4)); wheel.rotation.z = -turn;   // the sea wind still turns it
  for (const it of cabins) { const a = it.i / NC * 6.2832 + turn; it.x = w.x + Math.sin(a) * w.r; it.y = wheel.position.y + Math.cos(a) * w.r; it.z = w.z; it.rz = Math.sin((G.t || 0) * .9 + it.i * 2) * .05; it.dirty = true; }
}
