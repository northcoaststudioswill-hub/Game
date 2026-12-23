// The big rock between the places (plan.js MARKS): each a generator that puts what it makes in B (forms.js), and its
// walls in B.C when it is built to be walked at. The same ones make the far versions, coarser (B.lod) and without
// their small things (B.far): so what he walks to is what he saw.

import { TAU, lerp, clamp, smoothstep, makeRng, noise2, fbm2, keyed } from '../../core/math.js';
import { along } from '../road.js';
import { roadLine, landField } from '../height.js';
import { MARKS, OUTCROPS } from './plan.js';
import { face, mass, boulder, chain, ringPts, evenLoop, oval, drift } from './rock.js';
import { cellPoly } from './wash.js';
import { BROW, browEdge, browTop, TOP } from './ground.js';

const pushRing = (B, poly, top, bot, o = {}) => { if (B.C) chain(B.C, ringPts(poly, o.n || 14, top, bot, o.grow || 0), { closed: true, step: 1, th: 1.3, ...o }); };
/** Sand lying against the foot of a mass on this outline. */
const sandAt = (B, poly, seed, o = {}) => { if (B.far) return; const g = drift(B.strata, ringPts(poly, o.n || 22, 0, 0, o.grow || 0), B.y, { closed: true, seed, ...o }); if (g) B.stone.push(g); };
/** Fallen blocks: [x, z, r, seed]; walls for the ones he would walk into. */
export function* fall(B, list) { let i = 0; for (const [x, z, r, s] of list) { const y = B.y(x, z); B.stone.push(boulder(B.strata, x, y, z, r, s)); if (r > 0.4) B.C.addCylinder({ x, z, r: r * 0.98, y0: y - 1, y1: y + r * 1.22, climbable: r > 0.9 && r < 1.7, tag: 'low-boulder' }); if (++i % 3 === 0) yield; } }

// ------------------------------------------------------------------ the arch over the long road
export const ARCH = (() => { let c = null; return () => {
  if (c) return c; const P = roadLine('long'); let s = 0; while (along(P, s).x < MARKS.arch.x) s += 0.5;
  const q = along(P, s), at = (p, a = 0) => [q.x + q.uz * p + q.ux * a, q.z - q.ux * p + q.uz * a];      // p across the road, a along it
  return (c = { ...q, at, leg: 10.4, h: 13.2 });
}; })();
export function* arch(B) {
  // a wall of rock with its middle fallen out: two ends of it, their beds stepping out over the gap, and the beds that
  // still reach across, thinnest where they will go next. Wide enough for the road and 4 m either side of it.
  const A = ARCH(), L = A.leg, ya = B.y(...A.at(-L)), yb = B.y(...A.at(L)), H = 10.4, yt = Math.max(ya, yb) + H;
  for (const [sg, len, y, h1, sd] of [[1, 18.5, yb, 5.2, 312], [-1, 11.5, ya, 3.4, 313]]) {
    const o = [], n = 7, p0 = 6.9; for (let i = 0; i <= n; i++) { const t = i / n; o.push(A.at(sg * (p0 + t * len), lerp(3.0, 1.5, t) * (0.9 + 0.25 * noise2(i * 1.3, sd)))); } for (let i = n; i >= 0; i--) { const t = i / n; o.push(A.at(sg * (p0 + t * len), -lerp(3.0, 1.5, t) * (0.9 + 0.25 * noise2(i * 1.7, sd + 4)))); }
    const pAt = (x, z) => sg * ((x - A.x) * A.uz - (z - A.z) * A.ux) - p0, top = (x, z) => { const q = clamp(pAt(x, z) / len, 0, 1); return q < 0.42 ? yt + 0.5 : y + lerp(H * 0.86, h1 * 0.5, (Math.floor(((q - 0.42) / 0.58) * 3.99) + 0.3) / 3.6) + 0.5 * noise2(q * 9, sd); };
    B.stone.push(mass(B.strata, { poly: o, ease: 1, y0: y - 1.6, top, seg: 1.0, lod: B.lod, amp: 0.34, erosion: 0.5, fracture: 0.4, seed: sd, dome: 0.1, minBed: B.far ? 2.4 : 0.6,
      inset: (v, q, c) => { const gap = Math.max(0, -(c.nx * A.uz - c.nz * A.ux) * sg), h = v * (c.top - c.bot) - 1.6; return -3.6 * gap * Math.pow(clamp(h / H, 0, 1), 2.6) + 0.55 * v; } }));
    if (B.C) for (const [q0, q1, w] of [[0.1, 5, 2.9], [5, 11, 2.5], [11, len, 1.9]]) { if (q0 >= len) continue; const e = Math.min(q1, len), [x, z] = A.at(sg * (p0 + (q0 + e) / 2)); B.C.addBox({ x, z, hx: (e - q0) / 2 + 0.05, hz: w, yaw: Math.atan2(A.ux, A.uz), y0: y - 3, y1: y + (q0 < 9 ? 9 : 3), walkable: false, climbable: false, tag: 'low-arch' }); }
    yield;
  }
  const o = []; for (let i = 0; i <= 9; i++) { const p = lerp(-10.2, 13.4, i / 9); o.push(A.at(p, 1.85 + 0.5 * Math.abs(p - 1) / 12 + 0.35 * (noise2(i * 1.9, 9) - 0.5))); } for (let i = 9; i >= 0; i--) { const p = lerp(-10.2, 13.4, i / 9); o.push(A.at(p, -1.85 - 0.5 * Math.abs(p - 1) / 12 + 0.35 * (noise2(i * 1.9, 19) - 0.5))); }
  B.stone.push(mass(B.strata, { poly: o, ease: 1, y0: yt - 0.5, top: (x, z) => { const p = (x - A.x) * A.uz - (z - A.z) * A.ux; return yt + 2.2 + 2.4 * smoothstep(-9, 6, p) - 1.7 * smoothstep(8.5, 9.5, p) + 0.5 * noise2(p * 0.3, 3); }, seg: 1.0, lod: B.lod, amp: 0.3, erosion: 0.3, fracture: 0.34, seed: 311, dome: 0.15, minBed: B.far ? 2.4 : 0.6, under: true, belly: -0.55 }));
  yield;
  if (B.far) return;
  yield* fall(B, [[...A.at(-7.6, 5.2), 0.8, 1], [...A.at(-9.6, 6.4), 1.3, 2], [...A.at(8.6, -5.4), 1.0, 3], [...A.at(11.6, -6.2), 1.6, 4], [...A.at(9.2, 6.0), 0.7, 5], [...A.at(14.5, 5.6), 1.1, 6], [...A.at(-12.4, -5.2), 0.9, 7], [...A.at(20, 4.2), 0.7, 8], [...A.at(-20.6, 1.5), 0.8, 9]]);
}

// ------------------------------------------------------------------ the fins
/** Across (east), along (south): their middles, length, thickness, height, lean east a metre up. The last leans far enough to rest on the next. */
export const FINS = [[-15.5, 2, 13, 2.3, 8.5, 0.12], [-9.4, -1.5, 19, 2.5, 13, 0.17], [-3.0, 1, 24, 2.7, 17.5, 0.2], [3.4, -1, 21, 2.5, 14.5, 0.23], [8.6, 0.5, 17, 2.4, 12.4, 0.36], [15.2, 1.5, 20, 3.4, 15.5, 0.05]];
const FY = 0.16;   // their line, turned a little off north
export const finAt = (u, v) => { const c = Math.cos(FY), s = Math.sin(FY); return [MARKS.fins.x + u * c + v * s, MARKS.fins.z - u * s + v * c]; };
export function* fins(B) {
  let i = 0;
  for (const [u, v, len, th, h, lean] of FINS) {
    const y = Math.min(B.y(...finAt(u, v - len / 2)), B.y(...finAt(u, v)), B.y(...finAt(u, v + len / 2))) - 0.8, o = [], n = 7, sd = 400 + i;
    for (let k = 0; k <= n; k++) { const t = k / n * 2 - 1; o.push(finAt(u + th / 2 * Math.sqrt(1 - 0.8 * t * t) + 0.4 * (noise2(k * 0.9, sd) - 0.5), v + t * len / 2)); } for (let k = n; k >= 0; k--) { const t = k / n * 2 - 1; o.push(finAt(u - th / 2 * Math.sqrt(1 - 0.8 * t * t) + 0.4 * (noise2(k * 0.9, sd + 7) - 0.5), v + t * len / 2)); }
    // highest a third of the way along, stepping down bed by bed to the south
    const top = (x, z) => { const w = ((z - MARKS.fins.z) * Math.cos(FY) + (x - MARKS.fins.x) * Math.sin(FY) - v) / (len / 2), e = Math.abs(w + 0.25); return y + 0.8 + h * (1 - 0.5 * Math.pow(clamp(e / 1.25, 0, 1), 2.2)) - 0.9 * Math.floor(3 * noise2(w * 2.2, sd * 0.7)) * 0.6; };
    const lx = lean * Math.cos(FY), lz = -lean * Math.sin(FY);
    B.stone.push(mass(B.strata, { poly: o, ease: 1, y0: y, top, seg: 1.15, lod: B.lod, lean: [lx, lz], amp: 0.22, erosion: 0.3, fracture: 0.26, minBed: B.far ? 3 : 0.8, inset: (q) => 0.62 * q * (th / 2.4) - 0.35 * Math.pow(1 - q, 6), seed: sd, dome: 0.25 })); sandAt(B, o, sd, { h: 0.55, w: 1.6, n: 34, grow: 0.12 });
    // (three heights of wall, each moved over with the lean)
    if (B.C) for (const [a, b] of [[0, 2.6], [2.6, 6], [6, h]]) { const m = (a + b) / 2 + 0.8; for (const [q0, q1, k] of [[-1, -0.5, 0.72], [-0.5, 0.5, 1], [0.5, 1, 0.72]]) { const [x, z] = finAt(u + lean * m, v + (q0 + q1) / 2 * len / 2); B.C.addBox({ x, z, hx: th / 2 * k * (1 - 0.12 * m / 6) + 0.12, hz: (q1 - q0) * len / 4 + 0.05, yaw: FY, y0: y + a, y1: y + 0.8 + b, walkable: false, climbable: false, tag: 'low-fin' }); } }
    i++; yield;
  }
  if (B.far) return;
  const F = (u, v, r, s) => [...finAt(u, v), r, s];
  yield* fall(B, [F(-12.6, 9.8, 0.9, 11), F(-6.2, 11.8, 1.2, 12), F(0.2, 12.6, 0.8, 13), F(-6.4, -11.5, 1.0, 14), F(6.4, 11.2, 0.6, 15), F(-18.4, -3.2, 0.8, 16), F(18.8, 8.0, 1.2, 17), F(18.6, -7.6, 0.9, 18), F(0.6, -13, 1.3, 19)]);
}

// ------------------------------------------------------------------ the slots
const SHUT = { '0-1': -0.5, '1-2': -0.5, '2-3': -0.5, '4-5': -0.5, '5-6': -0.5, '7-8': -0.5, '9-13': -0.4, '10-11': -0.4, '11-12': -0.4, '4-12': -0.3, '1-10': 0.95, '9-10': 1.1, '12-13': 1.1 };
const SEEDS = (() => { const A = [-92, -50, -12, 30, 68, 112, 150, 190, 232], R = [16, 15.4, 16.6, 15.6, 16.4, 15.4, 16.4, 15.6, 16.2], S = A.map((a, i) => [Math.cos(a / 57.2958) * R[i], Math.sin(a / 57.2958) * R[i]]); S.push([-6.6, -5.4], [5.6, -6.6], [7.2, 4.6], [-1, 8.8], [-8.6, 3.6], [0, 0.2]); for (let k = 0; k < 14; k++) S.push([Math.cos(k / 14 * TAU) * 26, Math.sin(k / 14 * TAU) * 26]); return S; })();
/** How tall each block stands: highest at the back (south), so the way in from the road looks over the front ones. */
const TALL = [5.4, 6.2, 7.6, 8.4, 9.6, 10.6, 8.8, 6.8, 5.6, 5.2, 6.6, 8.2, 7.8, 6.4];
let _blocks = null;
export const blocks = () => _blocks || (_blocks = TALL.map((h, i) => ({ h, poly: evenLoop(cellPoly(SEEDS, i, 1.3, 12, (a, b) => SHUT[a < b ? `${a}-${b}` : `${b}-${a}`] ?? 1.28), 16, 1).map(([x, z]) => [x + MARKS.slots.x, z + MARKS.slots.z]) })));
export function* slots(B) {
  let i = 0; const y0 = B.y(MARKS.slots.x, MARKS.slots.z);
  for (const K of blocks()) {
    const sd = 500 + i, inner = i > 8, [sx, sz] = SEEDS[i], lift = 0.9 * Math.floor(3 * noise2(i, 4)) / 3;
    const top = (x, z) => y0 + K.h + lift + 0.05 * ((x - MARKS.slots.x - sx) * 0.7 + (z - MARKS.slots.z - sz)) + 0.5 * (fbm2(x * 0.3, z * 0.3, 2) - 0.5) - 0.5 * Math.floor(2.99 * noise2(x * 0.13 + i, z * 0.13));
    // (the water that cut them ran round and round: hollowed at a man's height, drawn in again above)
    B.stone.push(mass(B.strata, { poly: K.poly, ease: 0, y0: y0 - 1.6, top, seg: 0.95, lod: Math.min(B.lod, 3.6), amp: 0.24, erosion: 0.26, fracture: 0.42, minBed: B.far ? 2.6 : 0.45, inset: (v, a) => { const h = v * (K.h + 1.6) - 1.6; return 0.34 * smoothstep(0.72, 0.1, h) * smoothstep(0.42, 0.6, noise2(a * 9, i * 3.1)) + 0.3 * Math.exp(-((h - 1.5 - 0.6 * Math.sin(a * TAU + i)) ** 2) / 0.9) + 0.55 * smoothstep(0.62, 1, v); }, seed: sd, dome: 0.5 }));
    pushRing(B, K.poly, y0 + K.h, y0 - 2, { n: 13, walkable: false, tag: 'low-slots', sink: 0.02 }); sandAt(B, K.poly, sd, inner ? { h: 0.3, w: 0.9, n: 18 } : { h: 0.62, w: 1.9, n: 26 });
    if (++i % 1 === 0) yield;
  }
  if (B.far) return;
  const M = MARKS.slots;
  yield* fall(B, [[M.x - 21.6, M.z - 3.4, 0.9, 21], [M.x + 15, M.z + 17.2, 1.1, 22], [M.x - 13, M.z - 17.8, 0.8, 23], [M.x + 20.4, M.z - 7.4, 0.7, 24], [M.x + 1.6, M.z + 12.9, 0.55, 25], [M.x - 10.9, M.z + 19, 1.0, 26]]);
}

// ------------------------------------------------------------------ the balanced rocks
/** u, v from the middle; the stem's height and width, the cap's width, how far it has slipped off its middle; seed. */
export const HOODS = [[-12, 5, 3.6, 1.0, 2.5, 0.5, 601], [-7, -10, 6.4, 1.25, 3.3, 0.7, 602], [12.5, -8, 5.0, 1.15, 2.9, -0.6, 604], [9.5, 11, 7.6, 1.45, 3.9, 0.5, 605]];
/** The broad one: a table he can climb, three beds up. */
export const SEAT = { u: 0.5, v: 1, r: 3.3, h: 5.1 };
export const hoodAt = (u, v) => [MARKS.hoods.x + u, MARKS.hoods.z + v];
export const seatY = () => landField(...hoodAt(SEAT.u, SEAT.v)) + SEAT.h;
export function* hoods(B) {
  for (const [u, v, h, r, R, off, s] of HOODS) {
    const [x, z] = hoodAt(u, v), y = B.y(x, z), cx = x + off * 0.8, cz = z + off * 0.5, ch = R * 0.95;
    B.stone.push(mass(B.strata, { poly: oval(x, z, r * 1.95, r * 1.7, s, s, 0.3, 8), ease: 0, y0: y - 0.8, top: y + h + 0.3, seg: 0.8, lod: Math.min(3, B.lod), inset: (q) => r * (1.05 * smoothstep(0, 0.5, q) - 0.3 * smoothstep(0.8, 1, q)), amp: 0.17, erosion: 0.24, fracture: 0.2, minBed: 0.45, freq: 0.4, dome: 0, seed: s }));
    B.stone.push(mass(B.strata, { poly: oval(cx, cz, R, R * 0.8, s * 1.7, s + 3, 0.34, 7), ease: 0, y0: y + h, top: (X, Z) => y + h + ch + 0.2 * (X - cx) * Math.sign(off) + 0.1 * (Z - cz), seg: 1.0, lod: Math.min(3, B.lod), under: true, belly: 0.15, inset: (q) => R * (0.3 * Math.pow(1 - clamp(q / 0.4, 0, 1), 1.5) + 0.2 * smoothstep(0.7, 1, q)), amp: 0.24, erosion: 0.3, fracture: 0.34, minBed: 0.5, dome: 0.2, seed: s + 20 }));
    if (B.C) { B.C.addCylinder({ x, z, r: r * 1.25, y0: y - 1, y1: y + h, walkable: false, climbable: false, tag: 'low-hood' }); B.C.addCylinder({ x: cx, z: cz, r: R * 0.9, y0: y + h, y1: y + h + ch, walkable: false, climbable: false, tag: 'low-hood' }); }
    yield;
  }
  // the broad one, and the beds that make its steps
  const [x, z] = hoodAt(SEAT.u, SEAT.v), y = landField(x, z), top = seatY();
  const T = oval(x, z, SEAT.r + 0.4, SEAT.r + 0.3, 0.4, 610, 0.14, 9);
  B.stone.push(mass(B.strata, { poly: T, y0: y - 0.8, top: top - 0.06, seg: 0.8, ease: 0, lod: B.lod, inset: (q) => 0.7 * smoothstep(0.75, 0.6, q) * smoothstep(0.05, 0.4, q), amp: 0.18, erosion: 0.14, fracture: 0.22, minBed: 0.5, dome: 0.03, rings: 4, seed: 610 }));
  if (B.C) for (const a of [0, 0.785, 1.571, 2.356]) B.C.addBox({ x, z, hx: SEAT.r, hz: SEAT.r * 0.42, yaw: a, y0: y - 1, y1: top, walkable: true, climbable: true, tag: 'low-seat' });
  yield;
  for (const [k, a, d, hx, hz] of [[1, 2.62, SEAT.r + 1.9, 1.7, 1.5], [2, 2.05, SEAT.r + 0.5, 1.5, 1.25]]) {
    const sx = x + Math.cos(a) * d, sz = z + Math.sin(a) * d, y1 = y + SEAT.h * k / 3, yaw = Math.PI / 2 - a, c = Math.cos(yaw), s = Math.sin(yaw), q = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([p, w]) => [sx + p * c + w * s, sz - p * s + w * c]);
    B.stone.push(mass(B.strata, { poly: q, ease: 1, y0: y - 1.2, top: y1 - 0.05, seg: 0.8, lod: B.lod, amp: 0.1, erosion: 0.08, fracture: 0.14, minBed: 0.5, dome: 0.04, seed: 612 + k }));
    if (B.C) B.C.addBox({ x: sx, z: sz, hx: hx - 0.08, hz: hz - 0.08, yaw, y0: y - 2, y1, walkable: true, climbable: true, tag: 'low-seat-step' });
  }
  yield;
  if (B.far) return;
  const H = (u, v, r, s) => [...hoodAt(u, v), r, s];
  yield* fall(B, [H(-15.2, 2.4, 0.8, 31), H(-3.8, -12.6, 1.0, 32), H(15.4, -4.6, 0.7, 33), H(5.6, 14.6, 1.2, 34), H(14, 9, 0.7, 35), H(2.4, -7.4, 0.6, 36), H(-7.6, 12.4, 1.1, 37)]);
}

// ------------------------------------------------------------------ the brow over the Sleeping Rows
export function* brow(B) {
  const pts = [], step = 0.95 * Math.min(2.6, B.lod), x0 = BROW.x - 25, x1 = BROW.x + 25;
  for (let x = x0; x <= x1; x += step) {
    const z = browEdge(x), base = landField(x, z), top = browTop(x, z, base) + 0.02, e = browEdge(x + 0.5) - browEdge(x - 0.5), l = Math.hypot(1, e), bot = base - 1.2; if (top - base < 0.4) continue;
    pts.push({ x, z, nx: e / l, nz: -1 / l, top, bot });
  }
  // (its ends turned back into the slope)
  for (const [p, i] of [[pts[0], 0], [pts[pts.length - 1], 1]]) { const q = { ...p, x: p.x + (i ? 1 : -1), z: p.z + 2.4, bot: p.top - 0.9 }; if (i) pts.push(q); else pts.unshift(q); }
  B.stone.push(face(B.strata, pts, { amp: 0.4, erosion: 0.6, fracture: 0.44, minBed: B.far ? 2.4 : 0.6, batter: 0.9, seed: 71, back: B.far ? [1.2, 9] : [0.6, 1.4, 3.1], capY: (x, z, b) => browTop(x, z, landField(x, z)) + (b > 2 ? -0.05 : 0.03) }));
  if (B.C) chain(B.C, pts, { th: TOP, pad: 0.25, step: 2, walkable: true, climbable: true, lift: 0, tag: 'low-brow' });
  yield;
  if (B.far) return;
  const r = makeRng(717), L = []; for (let i = 0; i < 11; i++) { const x = BROW.x + r.range(-19, 19); L.push([x, browEdge(x) - r.range(1.2, 6.5) , r.range(0.45, 1.35), 41 + i]); }
  yield* fall(B, L);
}

// ------------------------------------------------------------------ the towers
/** One tower: wide at the foot, its beds stepping in as it goes up. prof: [height 0..1, width]. */
function* tower(B, x, z, R, h, seed, { prof = [[0, 1.3], [0.1, 1.08], [0.45, 0.94], [0.8, 0.86], [1, 0.72]], lean = [0, 0], sx = 1, sz = 1, step = 0 } = {}) {
  const y = B.y(x, z), W = R * 1.3;
  B.stone.push(mass(B.strata, { poly: oval(x, z, W * sx, W * sz, seed, seed, 0.3, 11), ease: 0, y0: y - 1.5, top: (X, Z) => y + h + step * (Math.floor(noise2(X * 0.2, Z * 0.2) * 4) / 4 - 0.4), seg: B.far ? 1.5 : 1.25, lod: Math.min(3.4, B.lod), lean, amp: 0.5, erosion: 0.7, freq: 0.12, fracture: 0.5, minBed: B.far ? 3 : 0.85, dome: R * 0.1, rings: B.far ? 1 : 3, inset: (v) => W - R * keyed(prof, v), seed })); sandAt(B, oval(x, z, R * prof[0][1] * sx, R * prof[0][1] * sz, seed, seed, 0.3, 11), seed, { h: 0.7, w: 2.4, n: 26, grow: -0.15 });
  if (B.C) for (const [a, b] of [[-2, 3], [3, h * 0.5], [h * 0.5, h]]) B.C.addCylinder({ x: x + lean[0] * (a + b) / 2, z: z + lean[1] * (a + b) / 2, r: R * keyed(prof, clamp((Math.max(0, a) + 0.8) / h, 0, 1)) * Math.max(sx, sz), y0: y + a, y1: y + b, walkable: false, climbable: false, tag: 'low-tower' });
  yield;
}
export function* needle(B) {
  const { x, z } = MARKS.needle;
  yield* tower(B, x, z, 5.4, 27, 801, { prof: [[0, 1.3], [0.08, 1.12], [0.3, 0.86], [0.62, 0.62], [0.82, 0.66], [0.9, 0.5], [1, 0.3]], lean: [-0.04, 0.02] });
  yield* tower(B, x + 6.6, z - 5.4, 3.2, 12.5, 802, { prof: [[0, 1.3], [0.2, 1.05], [0.7, 0.8], [1, 0.45]] });
  if (B.far) return;
  yield* fall(B, [[x - 10.6, z - 2.4, 1.3, 51], [x - 6.4, z - 6.4, 0.9, 52], [x + 7.8, z + 4.2, 1.5, 53], [x + 3.4, z + 8.2, 0.8, 54], [x + 11, z - 1.2, 0.7, 55]]);
}
export function* pipes(B) {
  const { x, z } = MARKS.pipes;
  yield* tower(B, x - 5.6, z - 3.8, 3.7, 19, 811); yield* tower(B, x + 2.2, z - 7.0, 3.1, 14.5, 812); yield* tower(B, x + 4.8, z + 1.6, 4.0, 23, 813, { lean: [0.02, 0] }); yield* tower(B, x - 3.4, z + 6.2, 2.5, 9.5, 814);
  if (B.far) return;
  yield* fall(B, [[x + 10.4, z + 5.8, 1.2, 61], [x - 11.4, z + 1.2, 1.0, 62], [x + 0.4, z + 11, 0.9, 63], [x + 8.6, z - 8.4, 1.3, 64], [x - 0.6, z - 1.2, 0.8, 65], [x + 6, z + 9.6, 0.6, 66]]);
}
export function* table(B) {
  const { x, z } = MARKS.table;
  yield* tower(B, x + 1.5, z + 1.5, 10.6, 13, 821, { sx: 1.05, sz: 0.94, step: 1.4, prof: [[0, 1.26], [0.16, 1.1], [0.22, 0.98], [0.6, 0.92], [0.92, 0.95], [1, 0.9]] });
  if (B.far) return;
  yield* fall(B, [[x - 12.4, z - 3.6, 1.5, 71], [x - 9.8, z - 9.4, 1.1, 72], [x - 11, z + 7.6, 0.9, 73], [x + 0.4, z - 13.4, 1.4, 74], [x + 9.6, z - 11.2, 0.8, 75]]);
}
export function* prow(B) {
  const { x, z } = MARKS.prow, y = B.y(x, z), o = [[-5.6, -1.5], [-5.0, 5.5], [-2, 10.5], [2.2, 9.5], [5, 3], [4.4, -4], [1.6, -11], [-0.6, -13], [-3.4, -8]].map(([a, b]) => [x + a, z + b]);
  const top = (X, Z) => y + 9.4 - 0.36 * Math.max(0, Z - z + 4) + 0.9 * (fbm2(X * 0.12, Z * 0.12, 2) - 0.5);
  B.stone.push(mass(B.strata, { poly: o, ease: 1, y0: y - 1.6, top, seg: 1.1, lod: B.lod, amp: 0.4, erosion: 0.5, fracture: 0.4, minBed: B.far ? 2.4 : 0.7, inset: (v) => 1.5 * v - 0.6 * Math.pow(1 - v, 5) - 0.8 * smoothstep(0.75, 0.95, v), seed: 831, dome: 0.6 })); sandAt(B, o, 831, { h: 0.8, w: 2.6, n: 40, grow: 0.3 });
  pushRing(B, o, y + 8, y - 2, { n: 20, walkable: false, tag: 'low-prow' });
  yield;
  if (!B.far) yield* fall(B, [[x + 7.4, z - 2.6, 1.2, 81], [x + 6.2, z + 6.6, 0.9, 82], [x + 3.4, z - 11.4, 1.0, 83], [x - 4.6, z - 11.2, 0.7, 84]]);
}

// ------------------------------------------------------------------ low rock
export function* outcrop(B, i) {
  const [x, z, R, kind] = OUTCROPS[i], r = makeRng(900 + i * 17), yaw = r.range(0, TAU);
  if (kind === 'ledge') {
    // two or three beds, one back from the other, broken at the ends
    let k = 0; for (const [d, w, h] of [[0, 1, 0.8 + r.range(0, 0.5)], [0.42, 0.74, 1.6 + r.range(0, 0.9)]]) {
      const cx = x + Math.sin(yaw) * R * d * 0.8, cz = z + Math.cos(yaw) * R * d * 0.8, y = B.y(cx, cz), o = oval(cx, cz, R * w * 0.94, R * 0.44 * w, yaw, 900 + i + k, 0.3, 9), top = y + h;
      B.stone.push(mass(B.strata, { poly: o, ease: 0, y0: y - 1.1, top: (X, Z) => top + 0.04 * (X - cx), seg: 0.9, amp: 0.16, erosion: 0.24, fracture: 0.3, minBed: 0.3, dome: 0.08, seed: 930 + i + k, freq: 0.4 })); if (!k) sandAt(B, o, 930 + i, { h: 0.4, w: 1.5, n: 18 });
      chain(B.C, ringPts(o, 9, top + 0.03, y - 1.2), { closed: true, step: 1, th: Math.min(1.6, R * 0.36), walkable: true, climbable: true, camera: false, tag: 'low-outcrop' });
      const c = Math.cos(yaw), s = Math.sin(yaw); B.C.addBox({ x: cx, z: cz, hx: R * w * 0.6, hz: R * 0.2 * w, yaw: yaw, y0: y - 1.2, y1: top + 0.04, walkable: true, climbable: true, blocksCamera: false, tag: 'low-outcrop' }); void c; void s; k++; yield;
    }
    yield* fall(B, [[x + Math.cos(yaw) * R * 0.9, z - Math.sin(yaw) * R * 0.9 - 0.4, 0.5, 100 + i], [x - Math.sin(yaw) * R * 0.75, z - Math.cos(yaw) * R * 0.75, 0.36, 101 + i]]);
  } else if (kind === 'slabs') {
    // beds tipped up on end, side by side, leaning together
    const n = 3 + (i % 2), lean = 0.3 + 0.12 * r(); for (let k = 0; k < n; k++) {
      const d = (k - (n - 1) / 2) * R * 0.5, ax = Math.sin(yaw), az = Math.cos(yaw), cx = x + ax * d, cz = z + az * d, y = B.y(cx, cz), h = (1.5 + 2.4 * Math.sin((k + 1) / (n + 1) * Math.PI)) * (0.8 + r.range(0, 0.4)) * R / 3.4, w = R * (0.34 + r.range(0, 0.16)), o = [[-w, -0.36], [w * 0.8, -0.4], [w, 0.3], [-w * 0.86, 0.4]].map(([p, q]) => [cx + p * az + q * ax, cz - p * ax + q * az]);
      B.stone.push(mass(B.strata, { poly: o, ease: 1, y0: y - 1, top: (X, Z) => y + h * (1 - 0.24 * Math.abs((X - cx) * az - (Z - cz) * ax) / w), seg: 0.9, lean: [ax * lean, az * lean], amp: 0.09, erosion: 0.12, fracture: 0.12, minBed: 0.4, seed: 960 + i * 3 + k, dome: 0.05, freq: 0.7 }));
      B.C.addBox({ x: cx + ax * lean * 1.6, z: cz + az * lean * 1.6, hx: w + 0.05, hz: 0.5 + lean * 0.7, yaw, y0: y - 1, y1: y + h * 0.85, walkable: false, climbable: false, blocksCamera: h > 2.4, tag: 'low-outcrop' });
    }
    yield;
  } else {
    // a bed that has come apart along its joints
    const L = []; for (let k = 0; k < 6; k++) { const a = yaw + k * 2.4, d = R * Math.sqrt((k + 0.3) / 6.2) * 0.86; L.push([x + Math.cos(a) * d, z + Math.sin(a) * d, r.range(0.5, 1.15) * R / 3.4 * (k ? 1 : 1.5), 200 + i * 7 + k]); }
    yield* fall(B, L);
  }
}
