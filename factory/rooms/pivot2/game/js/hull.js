// hull.js: the LAST CALL, a car ferry that has been somebody's whole street for years. Owner: abara. Drawing only: solids are in map.js.
//   init()  setRamp(0..1)  setHorn(on)  update(dt)      everything hangs in G.boat, in PIVOT.md's coordinates
import * as THREE from 'three';
import { G } from './state.js';
import { Kit, kitMaterial, seedKit, R, pick } from './kit.js';
import { addGlow } from './sky.js';

const DECK = 2, BAYS = [[9, 9, 14], [-9, 9, 7], [-9, 21, 9], [9, 21, 3], [-9, 33, 21], [9, 33, 11], [-9, 45, 16], [9, 45, 28]], GAPS = [27, 51];
const WHITE = '#e6e0cd', TEAL = '#3f8f90', RED = '#c9482e', DARK = '#262d31', STEEL = '#8a9498', HAZ = '#d9ac22', BULB = '#ffb35c';
export const boat = () => { if (!G.boat) { G.boat = new THREE.Group(); G.boat.name = 'boat'; } if (!G.boat.parent) G.scene.add(G.boat); return G.boat; };
let mat = null, ramp = null, rampK = 1, want = 1, horn = false, hornLamps = [], puff = null, t = 0;
const mesh = (k, name, parent, cast = true) => { const g = k.geometry(false); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
const box = (k, x, y, z, w, h, d, col, glow = 0) => { k.paint(col, glow); const X = w / 2, Y = h / 2, Z = d / 2, p = (a, b, c) => [x + a * X, y + b * Y, z + c * Z]; k.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)); k.quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)); k.quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)); k.quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)); k.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)); k.quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)); };
const flat = (k, name, x, z, w, d, y, tint = '#ffffff', turn = 0) => { const X = w / 2, Z = d / 2, c = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]]; k.pq(name, c[turn % 4], c[(1 + turn) % 4], c[(2 + turn) % 4], c[(3 + turn) % 4], tint); };
const wallX = (k, name, x, z0, z1, y0, y1, out, tint, lit = 0) => out > 0 ? k.pq(name, [x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], tint, lit) : k.pq(name, [x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], tint, lit);
const wallZ = (k, name, z, x0, x1, y0, y1, out, tint, lit = 0) => out > 0 ? k.pq(name, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], tint, lit) : k.pq(name, [x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], tint, lit);

function shell(B) {
  const k = new Kit(); seedKit(3);
  // sides: rust below, white above, one teal band, patched where somebody ran out of the right paint
  const side = (s) => { for (let i = 0; i < 22; i++) { const z0 = i * 3, z1 = z0 + 3, x = s * 15, bow = z0 < 9 ? (9 - z0) / 9 : 0; k.pq('rust', ...(s > 0 ? [[x - bow * 1.4, -1.6, z1], [x - bow * 1.8, -1.6, z0], [x, .35, z0], [x, .35, z1]] : [[x + bow * 1.8, -1.6, z0], [x + bow * 1.4, -1.6, z1], [x, .35, z1], [x, .35, z0]]), '#a88f84'); wallX(k, i % 7 === 3 ? 'rust' : 'plate', x, z0, z1, .35, 2, s, i % 7 === 3 ? '#ffffff' : '#fff6e6'); const gap = GAPS.some(g => Math.abs(g - (z0 + 1.5)) < 1.6); if (!gap) { wallX(k, 'stripe_b', x, z0, z1, 2, 3, s, '#ffffff'); wallX(k, 'plate', s * 14.8, z0, z1, 2, 3, -s, '#efe9dc'); box(k, s * 14.9, 3.05, z0 + 1.5, .34, .12, 3, WHITE); } } };
  side(1); side(-1);
  // stern: flat, with the name; bow: two cheeks either side of the ramp
  for (let i = 0; i < 10; i++) { const x0 = -15 + i * 3; wallZ(k, 'rust', 66, x0, x0 + 3, -1.6, .35, 1, '#a88f84'); wallZ(k, 'plate', 66, x0, x0 + 3, .35, 3, 1, '#fff6e6'); wallZ(k, 'plate', 65.8, x0, x0 + 3, 2, 3, -1, '#efe9dc'); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = s * (4.8 + i * 3.4), b = s * (4.8 + (i + 1) * 3.4), x0 = Math.min(a, b), x1 = Math.max(a, b); wallZ(k, 'rust', 0, x0, x1, -1.6, .35, -1, '#a88f84'); wallZ(k, i === 1 ? 'caravan' : 'plate', 0, x0, x1, .35, 3.4, -1, '#fff6e6'); wallZ(k, 'plate', .2, x0, x1, 2, 3.4, 1, '#efe9dc'); box(k, (x0 + x1) / 2, 3.46, .1, 3.4, .12, .36, WHITE); }
  wallZ(k, 'armour', 0, -4.8, 4.8, -1.6, 2, -1, '#9aa4a4');
  const hole = (x, y, z, ax, on) => { k.paint('#20272b'); ax ? k.strut([x, y, z], [x + ax * .07, y, z], .34, .34, 12) : k.strut([x, y, z], [x, y, z - .07], .34, .34, 12); k.paint(on ? '#ffc070' : '#2c3a40', on ? 2.6 : 0); ax ? k.strut([x, y, z], [x + ax * .09, y, z], .25, .25, 12) : k.strut([x, y, z], [x, y, z - .09], .25, .25, 12); k.glow = [0, 0, 0]; }; // somebody is awake below
  for (const s of [-1, 1]) { for (let i = 0; i < 14; i++) hole(s * 15, 1.2, 5 + i * 4.4, s, i % 5 !== 3); for (const x of [6.4, 9.6, 12.8]) hole(s * x, 1.35, 0, 0, x !== 12.8 || s > 0); k.paint('#33413f').strut([s * 5.4, 3.5, 0], [s * 5.4, 4.5, -.5], .07, .06, 6); k.paint('#ffe6bd', 5).strut([s * 5.4, 4.5, -.5], [s * 5.3, 4.36, -.72], .12, .24, 10); k.glow = [0, 0, 0]; }
  mesh(k, 'shell', B);
}
function deck(B) {
  const k = new Kit(); seedKit(11);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 22; j++) { const x = -13.5 + i * 3, z = 1.5 + j * 3; flat(k, 'floor', x, z, 3, 3, DECK, pick(['#c2c8c4', '#b3bab6', '#cfd2ca', '#bdb3a6']), (i + j) % 4); }
  const stripe = (x, z, w, d, col = HAZ) => { k.paint(col); const y = DECK + .012, X = w / 2, Z = d / 2; k.quad([x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]); };
  for (const [x, z, n] of BAYS) { const s = Math.sign(x); for (const q of [-1, 1]) { for (let i = 0; i < 6; i++) if (R() > .12) stripe(x - 4.5 + i * 1.5 + .75, z + q * 4.55, 1.38, .13); for (let i = 0; i < 6; i++) if (R() > .12) stripe(x + q * 4.55, z - 4.5 + i * 1.5 + .75, .13, 1.38); }
    if (n <= 16) flat(k, String(n), x - s * 5.55, z, 1.1, 2.0, DECK + .014, '#ffffff', 0); else { k.paint('#f0ead8'); digits(k, n, x - s * 5.55, z, 1.5); } }
  for (let z = 4; z < 47; z += 6) { k.paint('#e8e2cc'); for (const s of [-1, 1]) { const y = DECK + .012, a = z, b = z + 2.2; k.quad([s * .0 - .09, y, b], [s * .0 + .09, y, b], [.09, y, a], [-.09, y, a]); break; } } // a lane line nobody follows
  flat(k, 'hazard', 0, 1.0, 9, 1.6, DECK + .016);
  // along the rails: benches, lockers, vents, lifebuoys, cable reels. Outside the clear area, so nobody trips
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const z = 4 + i * 4.2, x = s * 14.2; if (GAPS.some(g => Math.abs(g - z) < 2.6)) { box(k, s * 14.9, 3.6, z < 40 ? 25.4 : 49.4, .14, 3.2, .14, HAZ); continue; } const q = i % 5;
    if (q === 0) { k.pbox(.9, .7, 1.7, { x: 'plate', z: 'plate', y: 'hazard' }, { x, y: DECK + .35, z, tint: '#fff1dc' }); } else if (q === 1) { for (const e of [-.7, .7]) box(k, x, DECK + .22, z + e, .5, .44, .08, STEEL); for (let u = 0; u < 3; u++) box(k, x - .2 + u * .2, DECK + .47, z, .15, .05, 1.8, u % 2 ? '#d47f66' : WHITE); } else if (q === 2) { k.paint(STEEL).strut([x, DECK, z], [x, DECK + 1.1, z], .16, .16, 9); k.paint(WHITE).strut([x, DECK + 1.1, z], [x - s * .35, DECK + 1.35, z], .24, .3, 9); k.paint(DARK).strut([x - s * .35, DECK + 1.35, z], [x - s * .37, DECK + 1.36, z], .25, .25, 9); } else if (q === 3) ring(k, s * 14.74, DECK + .62, z, s); else { k.paint('#7a4a30').strut([x, DECK + .45, z - .3], [x, DECK + .45, z + .3], .45, .45, 12); k.paint('#3a3f42').strut([x, DECK + .45, z - .24], [x, DECK + .45, z + .24], .5, .5, 12); } }
  mesh(k, 'deck', B);
}
function ring(k, x, y, z, s) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; k.paint(i % 3 ? '#e8e2d2' : RED).strut([x, y + Math.cos(a) * .32, z + Math.sin(a) * .32], [x, y + Math.cos(b) * .32, z + Math.sin(b) * .32], .075, .075, 6); } }
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgcde', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function digits(k, n, x, z, h) { const w = h * .5, t = h * .17, y = DECK + .014, P = { a: [0, -h / 2, w, t], d: [0, h / 2, w, t], g: [0, 0, w, t], f: [-w / 2, -h / 4, t, h * .42], b: [w / 2, -h / 4, t, h * .42], e: [-w / 2, h / 4, t, h * .42], c: [w / 2, h / 4, t, h * .42] }; [...String(n)].forEach((c, i, l) => { const X = x + (i - (l.length - 1) / 2) * w * 1.7; for (const q of SEG[c]) { const [a, b, sw, sd] = P[q]; k.quad([X + a - sw / 2, y, z + b + sd / 2], [X + a + sw / 2, y, z + b + sd / 2], [X + a + sw / 2, y, z + b - sd / 2], [X + a - sw / 2, y, z + b - sd / 2]); } }); }

function bridge(B) { // wheelhouse, stairs, funnels, mast
  const k = new Kit(); seedKit(21); const F = 5.2, T = 8.4;
  for (let i = 0; i < 4; i++) { const x0 = -6 + i * 3; wallZ(k, i === 1 || i === 2 ? 'armour' : 'alloy_wall', 54, x0, x0 + 3, DECK, F, -1, '#efe6d6'); wallZ(k, 'alloy_wall', 63, x0, x0 + 3, DECK, F, 1, '#efe6d6'); } for (let i = 0; i < 3; i++) for (const s of [-1, 1]) wallX(k, i === 1 ? 'alloy_door' : 'alloy_wall', s * 6, 54 + i * 3, 57 + i * 3, DECK, F, s, '#efe6d6');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) flat(k, 'tile', -4.5 + i * 3, 55.5 + j * 3, 3, 3, F, '#d8d2c4', i + j);
  // the room itself: parapet, a band of glass, a flat roof with too much on it
  const wall = (put, a, b) => { put('plate', a, b, F, F + 1); put('glasspane', a, b, F + 1, F + 2.35, .9); put('stripe_b', a, b, F + 2.35, T); };
  for (const [x0, x1] of [[-6, -3.75], [-3.75, -1.5], [1.5, 3.75], [3.75, 6]]) { wall((n, a, b, c, d, l) => { wallZ(k, n, 54, a, b, c, d, -1, '#fff6e6', l); if (n !== 'glasspane') wallZ(k, n, 54.2, a, b, c, d, 1, '#d8cfc0', l); }, x0, x1); wall((n, a, b, c, d, l) => { wallZ(k, n, 63, a, b, c, d, 1, '#fff6e6', l); if (n !== 'glasspane') wallZ(k, n, 62.8, a, b, c, d, -1, '#d8cfc0', l); }, x0, x1); }
  wallZ(k, 'hotel', 53.9, -1.5, 1.5, F + 2.4, F + 3.15, -1); box(k, 0, F + 2.8, 54.1, 3, .8, .3, DARK); wall((n, a, b, c, d, l) => { wallZ(k, n, 63, a, b, c, d, 1, '#fff6e6', l); if (n !== 'glasspane') wallZ(k, n, 62.8, a, b, c, d, -1, '#d8cfc0', l); }, -1.5, 1.5);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) wall((n, a, b, c, d, l) => { wallX(k, n, s * 6, a, b, c, d, s, '#fff6e6', l); if (n !== 'glasspane') wallX(k, n, s * 5.8, a, b, c, d, -s, '#d8cfc0', l); }, 54 + i * 2.25, 56.25 + i * 2.25);
  k.pbox(13, .3, 10, { x: 'rust', z: 'rust', y: 'roof', u: 'plank' }, { x: 0, y: T + .15, z: 58.5, n: [4, 1, 3] });
  // console, wheel, the cord
  k.pbox(3.4, .95, .8, { x: 'plate', z: 'alloy_door', y: 'hazard' }, { x: 0, y: F + .48, z: 61.9, n: [2, 1, 1], tint: '#efe6d6' }); box(k, -1, F + 1.02, 61.8, .7, .14, .5, DARK); box(k, -1, F + 1.1, 61.78, .56, .03, .36, '#8ff0ea', 1.6); box(k, 1, F + 1.02, 61.8, .7, .14, .5, DARK); box(k, 1, F + 1.1, 61.78, .56, .03, .36, '#ff8a3a', 1.6); ring2(k, 0, F + 1.25, 61.4, .5); box(k, 0, T - .1, 60, .3, .2, .3, STEEL); k.paint(RED).strut([0, T - .1, 60], [0, F + 1.75, 60], .025, .025, 6); k.paint(HAZ).strut([-.22, F + 1.7, 60], [.22, F + 1.7, 60], .045, .045, 8);
  // stairs
  const N = 12; for (let i = 0; i < N; i++) { const z = 48 + (i + .5) * .5, y = DECK + (i + 1) * 3.2 / N; box(k, 0, y - .06, z, 6, .12, .5, '#7c8686'); box(k, 0, y - .06, z - .25, 6, .13, .05, HAZ); } for (const s of [-1, 1]) { k.paint(WHITE).strut([s * 3.05, DECK - .1, 47.9], [s * 3.05, F, 54], .14, .14, 4); k.paint(STEEL).strut([s * 3.05, DECK + 1, 48], [s * 3.05, F + 1, 54], .045, .045, 6); for (let i = 0; i < 5; i++) { const q = i / 4; k.strut([s * 3.05, DECK + 3.2 * q, 48 + 6 * q], [s * 3.05, DECK + 1 + 3.2 * q, 48 + 6 * q], .035, .035, 5); } }
  // funnels: two, one dead, wearing the company stripes
  for (const s of [-1, 1]) { k.paint(WHITE).strut([s * 9.6, DECK, 60], [s * 9.6, 7.4, 60.5], 1.15, 1.05, 14); k.paint(s > 0 ? RED : TEAL).strut([s * 9.6, 7.4, 60.5], [s * 9.6, 9, 60.65], 1.06, 1.02, 14); k.paint('#1b2023').strut([s * 9.6, 9, 60.65], [s * 9.6, 9.9, 60.75], 1.03, 1, 14); k.paint(STEEL).strut([s * 9.6 + .9, DECK, 59.4], [s * 9.6 + .8, 10.6, 60.4], .12, .1, 7); }
  k.pbox(3.4, 2.4, 3.2, { x: 'alloy_wall', z: 'alloy_door', y: 'roof' }, { x: 9.6, y: DECK + 1.2, z: 55.6 }); k.pbox(3.4, 2.4, 3.2, { x: 'caravan', z: 'stripe_a', y: 'roof' }, { x: -9.6, y: DECK + 1.2, z: 55.6 });
  // mast, dish, radar bar, the horn pair
  k.xf(); k.girder([0, T + .3, 59.5], [0, T + 6.4, 59.5], .55, WHITE, 5); box(k, 0, T + 6.6, 59.5, .24, .24, .24, '#ff4a2a', 6); box(k, 0, T + 4.4, 59.5, 2.8, .1, .1, STEEL); k.paint('#d8d2c2').xf(3.6, T + 1.1, 59.5, 38, 200).loft([[0, .15, .15], [.18, .8, .8], [.34, 1.1, 1.1]], 14, { cap: 0 }); k.xf(); for (const s of [-1, 1]) { k.paint(HAZ).strut([s * .55, T + .75, 56.2], [s * .55, T + .85, 54.7], .1, .34, 12); box(k, s * .55, T + .5, 56, .14, .5, .14, DARK); }
  mesh(k, 'bridge', B);
}
function ring2(k, x, y, z, r) { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, b = (i + 1) / 16 * 6.283; k.paint('#8a5a38').strut([x + Math.sin(a) * r, y + Math.cos(a) * r, z], [x + Math.sin(b) * r, y + Math.cos(b) * r, z], .035, .035, 6); if (i % 2 === 0) k.strut([x, y, z], [x + Math.sin(a) * r * 1.2, y + Math.cos(a) * r * 1.2, z], .02, .02, 5); } }

function lights(B) { // bulbs on wires from the wheelhouse to the bow, and the big red name
  const k = new Kit(); seedKit(31); const posts = [];
  for (const z of [1.2, 15, 27.2, 39, 50]) for (const s of [-1, 1]) { const x = s * 14.35, lean = (R() - .5) * .3; k.paint('#4a585a').strut([x, DECK, z], [x + lean, 7.2, z], .11, .07, 8); k.strut([x + lean, 7.2, z], [x + lean - s * 1.3, 7.7, z], .05, .04, 6); k.paint('#2c5a50').strut([x + lean - s * 1.3, 7.72, z], [x + lean - s * 1.3, 7.48, z], .08, .34, 10); const on = R() > .2; k.paint(on ? '#ffd9a0' : '#6c6a62', on ? 7 : 0).strut([x + lean - s * 1.3, 7.5, z], [x + lean - s * 1.3, 7.42, z], .2, .16, 9); posts.push([x + lean, 7.1, z, s, on]); if (on) addGlow({ x: x - s * 1.5, y: 6.6, z, i: 20, color: '#ffa650', root: B }); }
  const wire = (a, b, sag, n = 16) => { let o = null; for (let i = 0; i <= n; i++) { const t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; if (o) k.paint('#1c2224').strut(o, p, .013, .013, 3); if (i % 2) { const dead = R() < .16; k.paint(dead ? '#5c5a54' : BULB, dead ? 0 : 7).strut([p[0], p[1] - .03, p[2]], [p[0], p[1] - .17, p[2]], .045, .06, 6); } o = p; } };
  for (const s of [0, 1]) for (let i = s; i + 2 < posts.length; i += 2) wire(posts[i], posts[i + 2], 1.1, 14); wire(posts[8], [-5.8, 8.6, 54.3], .6, 8); wire(posts[9], [5.8, 8.6, 54.3], .6, 8); wire(posts[2], posts[3], 1.7, 26); wire(posts[6], posts[7], 1.7, 26);
  // the name, in tubes, above the bow where everybody runs under it
  for (const s of [-1, 1]) { k.paint('#7d8688'); k.xf(); k.girder([s * 6.2, DECK, .9], [s * 6.2, 11.7, .9], .5, '#8b8f86', 9); } k.girder([-6.4, 11.5, .9], [6.4, 11.5, .9], .5, '#8b8f86', 9); tubes(k, 'LAST CALL', 0, 9.7, .52, .34, -1); tubes(k, 'LAST CALL', 0, 8.95, 53.9, .3, -1);
  mesh(k, 'lights', B, false); addGlow({ x: 0, y: 8, z: -.8, i: 26, color: '#ff4a2a', root: B }); addGlow({ x: 0, y: 7.2, z: 57, i: 8, color: '#ffb070', root: B });
}
const FONT = { L: '#    ,#    ,#    ,#    ,#    ,#    ,#####', A: ' ### ,#   #,#   #,#####,#   #,#   #,#   #', S: ' ####,#    ,#    , ### ,    #,    #,#### ', T: '#####,  #  ,  #  ,  #  ,  #  ,  #  ,  #  ', C: ' ### ,#   #,#    ,#    ,#    ,#   #, ### ', ' ': '     ,     ,     ,     ,     ,     ,     ' };
export function tubes(k, text, cx, cy, z, s, face = -1, col = '#ff3a16', dead = []) { const W = text.length * 6 - 1; [...text].forEach((c, i) => { const f = FONT[c].split(','), on = !dead.includes(i); f.forEach((row, y) => { for (let x = 0; x < 5; x++) if (row[x] === '#') { let n = 1; while (row[x + n] === '#') n++; const X = (i * 6 + x + n / 2 - W / 2) * s; box(k, cx + (face < 0 ? -X : X), cy + (3 - y) * s, z, s * n * .98, s * .7, s * .5, on ? col : '#7a3a30', on ? 1.7 : 0); x += n; } }); }); }

let leaf = null;
function gate(B) { // the ramp: hinge at z 0, y 2. Two leaves: the outer one folds in over the deck, so the light still gets out over the top
  const L = 5.06, side = (k, z0) => { for (const s of [-1, 1]) { for (let j = 0; j < 4; j++) box(k, s * 3.9, .035, z0 - .6 - j * 1.2, .5, .05, .16, HAZ); box(k, s * 4.45, .16, z0 - L / 2, .12, .34, L, HAZ); } };
  const k = new Kit(); seedKit(41); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) flat(k, 'floor', -3 + i * 3, -L / 4 - j * L / 2, 3, L / 2, .02, '#b8beb8', i + j); k.pbox(9, .22, L, { x: 'hazard', z: 'hazard', y: '', u: '' }, { x: 0, y: -.1, z: -L / 2, n: [3, 1, 2], skip: 'tu' }); side(k, 0);
  // the underside, which is the last thing you see of her if you were slow
  const u = (name, x0, x1, z0, z1, crop, tint = '#ffffff', lit = .3, K = k) => K.pq(name, [x1, -.22, z0], [x0, -.22, z0], [x0, -.22, z1], [x1, -.22, z1], tint, lit, crop); for (let i = 0; i < 3; i++) { u('stripe_a', -4.5 + i * 3, -1.5 + i * 3, 0, -1.5); u('stripe_a', -4.5 + i * 3, -1.5 + i * 3, -3.5, -L); } u('funfair', -4.5, 4.5, -1.5, -3.5, [.36, .22, .84, .66], '#ffffff', 1);
  for (let i = 0; i < 19; i++) for (const z of [-1.42, -3.58]) { const on = R() > .16; k.paint(on ? '#ffc070' : '#5c5a54', on ? 5 : 0).strut([-4.32 + i * .48, -.22, z], [-4.32 + i * .48, -.32, z], .07, .055, 7); } k.glow = [0, 0, 0];
  ramp = new THREE.Group(); ramp.position.set(0, 2, 0); B.add(ramp); mesh(k, 'ramp', ramp); ramp.rotation.x = -.149;
  const o = new Kit(); seedKit(43); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) flat(o, 'floor', -3 + i * 3, -L / 4 - j * L / 2, 3, L / 2, .02, '#b8beb8', i + j + 1); o.pbox(9, .22, L, { x: 'hazard', z: 'hazard', y: '', u: '' }, { x: 0, y: -.1, z: -L / 2, n: [3, 1, 2], skip: 'tu' }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) u('plate', -4.5 + i * 3, -1.5 + i * 3, -j * L / 2, -(j + 1) * L / 2, undefined, '#d8a48c', .12, o); side(o, 0); flat(o, 'arrow', 0, -L * .5, 2.4, 2.4, .035, '#ffffff', 1);
  leaf = new THREE.Group(); leaf.position.z = -L; ramp.add(leaf); mesh(o, 'leaf', leaf);
}
export function init() {
  const B = boat(); mat = kitMaterial(); for (const f of [shell, deck, bridge, lights, gate]) { try { f(B); } catch (e) { console.error('hull ' + f.name, e); } }
  const pg = new THREE.SphereGeometry(1, 7, 5); puff = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#c8b4a4', roughness: 1, transparent: true, opacity: .32, depthWrite: false }), 26); puff.frustumCulled = false; B.add(puff); setRamp(1);
}
/** 1 = down on the beach, 0 = shut */
export function setRamp(k) { want = Math.max(0, Math.min(1, +k || 0)); }
let hornT = 0; export function setHorn(on) { hornT = on ? 2.6 : 0; }
const M4 = new THREE.Matrix4();
export function update(dt) {
  if (!ramp) return; t += dt; rampK += Math.sign(want - rampK) * Math.min(Math.abs(want - rampK), dt * 1.4); const e = rampK * rampK * (3 - 2 * rampK); ramp.rotation.x = 1.42 + (-.149 - 1.42) * e; leaf.rotation.x = 1.5 * (1 - e);
  hornT = Math.max(0, hornT - dt); horn = hornT > 0;
  for (let i = 18; i < 26; i++) { const q = (t * .9 + i / 8) % 1, a = Math.min(1, hornT * 2), s = (.15 + q * 1.5) * a + .0001; M4.makeScale(s, s * .8, s); M4.setPosition((i % 2 ? .55 : -.55) + Math.sin(i * 3) * q * .8, 9.3 + q * 1.4, 54.4 - q * 4.5); puff.setMatrixAt(i, M4); } // the horn blows white
  for (let i = 0; i < 18; i++) { const p = (t * .11 + i / 18) % 1, big = horn ? 1.7 : 1, s = (.35 + p * 2.6) * big; M4.makeScale(s, s * .8, s); M4.setPosition(9.6 + p * 5 + Math.sin(i * 2.1 + t * .3) * .5 * p, 10 + p * 9, 60.7 + p * 7 + Math.cos(i * 1.7) * .6 * p); puff.setMatrixAt(i, M4); } puff.instanceMatrix.needsUpdate = true; // the live funnel
}
