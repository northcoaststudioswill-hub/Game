/**
 * The courier's map: the city as Ilse has drawn it, on one sheet of paper, with what has stopped laid over it in grey.
 *
 *   base    drawn once, when the satchel is first opened: streets, roofs in plan, the canal, the far landmarks, folds
 *   still   the Stillness, off the same field the game walks by (still/field.js), redrawn while its edge moves
 *
 * Both are in map space: `PX` pixels to the metre, x from X0 and z from Z0. mappage.js puts them on the screen and writes
 * the names, which have to stay the same size whatever the scale.
 */
import { makeRng } from '../../core/rng.js';
import { PADS, WATER } from '../quarter/plan.js';

export const X0 = -124, X1 = 92, Z0 = -88, Z1 = 90, PX = 12;
export const W = (X1 - X0) * PX, H = (Z1 - Z0) * PX;
const X = (x) => (x - X0) * PX, Z = (z) => (z - Z0) * PX;
const INK = '#3a291b', PAPER = '#ecdfc1';
export const SERIF = '"Cormorant Garamond","Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua","URW Palladio L","Liberation Serif",Georgia,serif';

/** A line as a hand draws it: nearly straight, and gone over twice. */
function rough(g, r, pts, { close = false, width = 1.6, wob = 1.1, twice = true, alpha = 0.85, colour = INK } = {}) {
  g.strokeStyle = colour; g.lineJoin = g.lineCap = 'round'; const P = close ? [...pts, pts[0]] : pts;
  for (let k = 0; k < (twice ? 2 : 1); k++) {
    g.globalAlpha = k ? alpha * 0.45 : alpha; g.lineWidth = k ? width * 0.7 : width; g.beginPath(); let first = true;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / 22)), ux = -(by - ay) / (L || 1), uy = (bx - ax) / (L || 1);
      for (let j = i === 1 ? 0 : 1; j <= n; j++) { const t = j / n, o = (r.next() - 0.5) * wob * (j && j < n ? 1.6 : 1); const x = ax + (bx - ax) * t + ux * o, y = ay + (by - ay) * t + uy * o; if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y); }
    }
    g.stroke();
  }
  g.globalAlpha = 1;
}
const shape = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
/** Ruled shading inside a shape. */
function hatch(g, r, pts, a, gap, { alpha = 0.3, colour = INK, width = 1 } = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, c = Math.cos(a), s = Math.sin(a);
  g.save(); shape(g, pts); g.clip(); g.globalAlpha = alpha; g.strokeStyle = colour; g.lineWidth = width; g.beginPath();
  for (let o = -R; o < R; o += gap) { const q = o + (r.next() - 0.5) * gap * 0.35; g.moveTo(cx - s * q - c * R, cy + c * q - s * R); g.lineTo(cx - s * q + c * R, cy + c * q + s * R); } g.stroke(); g.restore();
}

const TINT = { home: '#e3c795', workshop: '#cfae86', tavern: '#d9a980', mender: '#bcc7a0', archive: '#b9bfc0', watch: '#b3aeb0', scenery: '#ddcaa0' };
/** A house from above: two slopes and a ridge, the side away from the light ruled in. */
function house(g, r, s, tint, { faint = false, small = false } = {}) {
  const pt = (lx, lz) => [X(s.x + s.c * lx + s.s * lz), Z(s.z - s.s * lx + s.c * lz)], hw = s.hw - 0.12, d = s.depth, m = -d * 0.5, a = [pt(-hw, 0), pt(hw, 0), pt(hw, m), pt(-hw, m)], b = [pt(-hw, m), pt(hw, m), pt(hw, -d), pt(-hw, -d)], all = [a[0], a[1], b[2], b[3]];
  g.save(); g.globalAlpha = faint ? 0.1 : 0.2; g.fillStyle = '#4a3018'; shape(g, all.map(([x, y]) => [x + 5, y + 6])); g.fill(); g.restore();
  g.fillStyle = tint; g.globalAlpha = faint ? 0.55 : 1; shape(g, all); g.fill(); g.globalAlpha = 1;
  const light = s.s + s.c < 0, dark = light ? b : a, along = Math.atan2(-s.s, s.c); // the light is from the upper left, as on any map
  hatch(g, r, dark, along + Math.PI / 2, small ? 5 : 6.5, { alpha: faint ? 0.13 : 0.24 });
  if (faint) { rough(g, r, all, { close: true, width: 1.2, alpha: 0.4, twice: false }); rough(g, r, [a[3], a[2]], { width: 1, alpha: 0.3, twice: false }); return; }
  rough(g, r, all, { close: true, width: 2 }); rough(g, r, [a[3], a[2]], { width: 1.3, alpha: 0.7 });
  if (!small) { const c = pt(hw * (r.next() < 0.5 ? 0.62 : -0.62), m); g.fillStyle = '#b06a48'; g.fillRect(c[0] - 4.5, c[1] - 4.5, 9, 9); g.strokeStyle = INK; g.lineWidth = 1.3; g.strokeRect(c[0] - 4.5, c[1] - 4.5, 9, 9); }
}
function tree(g, r, x, y, R) {
  g.fillStyle = '#4a3018'; g.globalAlpha = 0.18; g.beginPath(); g.arc(x + 4, y + 5, R, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#b9b98a'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.5; g.globalAlpha = 0.75; g.beginPath(); const n = 9; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2; if (!i) g.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); else g.quadraticCurveTo(x + Math.cos(b - (Math.PI * 2) / n) * R * 1.28, y + Math.sin(b - (Math.PI * 2) / n) * R * 1.28, x + Math.cos(a) * R, y + Math.sin(a) * R); } g.stroke();
  g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 4; i++) { const a = r.next() * 7, q = R * 0.5 * r.next(); g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); g.lineTo(x + Math.cos(a) * q + 4, y + Math.sin(a) * q + 4); } g.stroke(); g.globalAlpha = 1;
}
/** Water: short strokes, thicker towards the banks. */
function waves(g, r, x0, y0, x1, y1) {
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = '#a5bfba'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.strokeStyle = '#4c6a6b'; g.lineWidth = 1.2; for (let y = y0 + 6; y < y1; y += 11) for (let x = x0 - r.next() * 40; x < x1; x += 34 + r.next() * 26) { g.globalAlpha = 0.28 + r.next() * 0.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - 4, x + 10, y); g.quadraticCurveTo(x + 15, y + 4, x + 20, y); g.stroke(); }
  g.globalAlpha = 0.35; const e = g.createLinearGradient(x0, 0, x1, 0); e.addColorStop(0, '#3f5c5e'); e.addColorStop(0.16, '#3f5c5e00'); e.addColorStop(0.84, '#3f5c5e00'); e.addColorStop(1, '#3f5c5e'); g.fillStyle = e; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore();
}

/** Things too far off to be in plan are drawn as they look from the plaza. */
const FAR = {
  observatory(g, r) { rough(g, r, [[-34, 26], [-34, -6], [34, -6], [34, 26]], { close: true, width: 2 }); g.beginPath(); g.arc(0, -6, 30, Math.PI, 0); g.fillStyle = '#b7c3b4'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = PAPER; g.beginPath(); g.moveTo(-5, -36); g.lineTo(8, -34); g.lineTo(9, -6); g.lineTo(-3, -6); g.fill(); g.stroke(); rough(g, r, [[2, -16], [26, -46]], { width: 5, wob: 0.4, twice: false }); },
  wheel(g, r) { g.strokeStyle = INK; g.lineWidth = 2; for (const R of [44, 37]) { g.beginPath(); g.arc(0, -14, R, 0, 7); g.stroke(); } g.lineWidth = 1.1; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.1; g.beginPath(); g.moveTo(0, -14); g.lineTo(Math.cos(a) * 44, -14 + Math.sin(a) * 44); g.stroke(); g.fillStyle = i % 3 ? '#c9a066' : '#a8604a'; g.fillRect(Math.cos(a) * 44 - 4, -14 + Math.sin(a) * 44, 8, 7); g.strokeRect(Math.cos(a) * 44 - 4, -14 + Math.sin(a) * 44, 8, 7); } rough(g, r, [[-24, 40], [0, -14], [24, 40]], { width: 2.4 }); },
  regulator(g, r) { const p = [[-17, 40], [-14, -44], [14, -44], [17, 40]]; g.fillStyle = '#d7c190'; shape(g, p); g.fill(); hatch(g, r, [[2, 40], [2, -44], [14, -44], [17, 40]], 1.57, 5); rough(g, r, p, { close: true, width: 2 }); g.fillStyle = '#8f9f98'; shape(g, [[-18, -44], [0, -76], [18, -44]]); g.fill(); rough(g, r, [[-18, -44], [0, -76], [18, -44]], { close: true, width: 2 }); g.fillStyle = '#f7efd9'; g.beginPath(); g.arc(0, -26, 11, 0, 7); g.fill(); g.lineWidth = 1.7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(0, -34); g.lineTo(0, -26); g.lineTo(6, -23); g.stroke(); },
  stacks(g, r) { for (const [x, h] of [[-26, 54], [0, 72], [24, 46]]) { const p = [[x - 7, 34], [x - 4.500, 34 - h], [x + 4.500, 34 - h], [x + 7, 34]]; g.fillStyle = '#c4866a'; shape(g, p); g.fill(); hatch(g, r, [[x, 34], [x, 34 - h], [x + 4.500, 34 - h], [x + 7, 34]], 0, 5); rough(g, r, p, { close: true, width: 1.8 }); g.strokeStyle = INK; g.globalAlpha = 0.5; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, 28 - h); g.bezierCurveTo(x + 16, 14 - h, x + 4, 4 - h, x + 24, -6 - h); g.stroke(); g.globalAlpha = 1; } },
};
export const LANDMARKS = { observatory: [-37, -66], wheel: [-31, 74], regulator: [21, -72], stacks: [78, 30] };

/** The whole sheet. low: has she ever been over the canal? */
export function drawBase(world, low) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), r = makeRng(4117), Q = world.quarter;
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  // the paper itself: foxing, fibres, a ring where a mug stood
  for (let i = 0; i < 90; i++) { const x = r.next() * W, y = r.next() * H, R = 40 + r.next() * 260, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r.next() < 0.5 ? '#d9bf8830' : '#fff7e028'); q.addColorStop(1, '#d9bf8800'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 1; for (let i = 0; i < 900; i++) { const x = r.next() * W, y = r.next() * H, a = r.next() * 7; g.globalAlpha = 0.05 + r.next() * 0.07; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.stroke(); } g.globalAlpha = 1;
  // the far city: roofs she has only seen from other roofs
  const near = (x, z, d) => Object.values(LANDMARKS).some(([a, b]) => Math.hypot(a - x, b - z) < d) || Math.hypot(x, z) < 49.5 || (x < -44 && x > -58) || (x < -56 && x > -113 && Math.abs(z - 4) < 34) || (Math.abs(x) < 4.500 && z < 0) || (Math.abs(x) < 4.500 && z > 0) || (Math.abs(z) < 4.500 && x > 0);
  for (let R = 52; R < 118; R += 10.5) { const n = Math.floor((R * 6.28) / 9.5); for (let i = 0; i < n; i++) { if (r.next() < 0.2) continue; const a = (i / n) * 6.2832 + r.next() * 0.03, x = Math.cos(a) * R + (r.next() - 0.5) * 2, z = Math.sin(a) * R + (r.next() - 0.5) * 2; if (x < X0 + 9 || x > X1 - 9 || z < Z0 + 8 || z > Z1 - 8 || near(x, z, 11)) continue; const y = a + 1.5708 + (r.next() - 0.5) * 0.2; house(g, r, { x, z, c: Math.cos(-y), s: Math.sin(-y), hw: 2.6 + r.next() * 1.6, depth: 5 + r.next() * 2.4 }, '#e6d5ae', { faint: true, small: true }); } }
  // the canal, all the way down the sheet
  waves(g, r, X(-55.6), 0, X(-47.3), H); for (const x of [-55.6, -47.3]) rough(g, r, [[X(x), 0], [X(x), H]], { width: 2.6 });
  // streets and the plaza
  g.fillStyle = '#f5ecd3'; for (const [x0, z0, x1, z1] of [[14, -2.9, 92, 2.9], [-47.3, -2.9, -14, 2.9], [-2.9, 14, 2.9, 90], [-2.9, -88, 2.9, -14]]) g.fillRect(X(x0), Z(z0), (x1 - x0) * PX, (z1 - z0) * PX);
  g.beginPath(); g.arc(X(0), Z(0), 17.4 * PX, 0, 7); g.fill();
  g.strokeStyle = '#a98c5a'; g.lineWidth = 1.1; g.globalAlpha = 0.5; for (const R of [6.2, 9.4, 12.6, 15.6]) { g.beginPath(); g.arc(X(0), Z(0), R * PX, 0, 7); g.stroke(); } for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.2832 + 0.087, k = i % 3 ? 12.6 : 6.2; g.beginPath(); g.moveTo(X(Math.cos(a) * k), Z(Math.sin(a) * k)); g.lineTo(X(Math.cos(a) * 17), Z(Math.sin(a) * 17)); g.stroke(); }
  for (let i = 0; i < 60; i++) { const s = [[1, 0], [-1, 0], [0, 1], [0, -1]][i % 4], d = 19 + (i >> 2) * 1.8, o = (i % 3 - 1) * 0.5; g.beginPath(); g.moveTo(X(s[0] * d - s[1] * (2.4 + o)), Z(s[1] * d - s[0] * (2.4 + o))); g.lineTo(X(s[0] * d + s[1] * (1 + o)), Z(s[1] * d + s[0] * (1 + o))); g.stroke(); } g.globalAlpha = 1;
  // the houses
  world.solids.forEach((s, i) => { const b = world.buildings.find((q) => q.name && q.pos && Math.hypot(q.pos.x - s.x, q.pos.z - s.z) < 1); house(g, r, s, s.back ? '#dcc99f' : i < 12 ? (b === world.buildings.find((q) => q.name === 'Rookery Row') ? '#e7b48f' : TINT[b?.type] || TINT.home) : ['#e0cb9c', '#d8bd8c', '#e2c9a4'][i % 3]); if (b) { const f = [X(b.door.outside.x), Z(b.door.outside.z)], q = [X(s.x), Z(s.z)]; g.strokeStyle = '#8c3b2a'; g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.moveTo(q[0] - s.c * 8, q[1] + s.s * 8); g.lineTo(q[0] + s.c * 8, q[1] - s.s * 8); g.stroke(); void f; } });
  // the plaza's furniture: trees, stalls and benches are where they are
  for (const o of world.obstacles) { const R = o.r || 0; if (Math.hypot(o.x, o.z) < 4 || o.x < -46) continue; if (R > 0.75) tree(g, r, X(o.x), Z(o.z), Math.min(22, R * PX * 1.05)); else if (o.bench) { g.fillStyle = '#9a7444'; g.beginPath(); g.arc(X(o.x), Z(o.z), 3.6, 0, 7); g.fill(); } }
  heart(g, r);
  // over the canal
  if (low) {
    g.fillStyle = '#f1e6ca'; for (const [u0, u1, z0, z1] of PADS) g.fillRect(X(-u1), Z(z0), (u1 - u0) * PX, (z1 - z0) * PX);
    for (const [u0, u1, z0, z1, k] of WATER) if (k !== 'canal' || u0 > 50) { waves(g, r, X(-u1), Z(z0), X(-u0), Z(z1)); rough(g, r, [[X(-u1), Z(z0)], [X(-u0), Z(z0)], [X(-u0), Z(z1)], [X(-u1), Z(z1)]], { close: true, width: 2.2 }); }
    for (const [u0, u1, z0, z1, , s] of PADS) if (s) { g.strokeStyle = INK; g.globalAlpha = 0.45; g.lineWidth = 1.2; const n = Math.round((s[0] === 'u' ? u1 - u0 : z1 - z0) / 0.6); for (let i = 1; i < n; i++) { g.beginPath(); if (s[0] === 'u') { const x = X(-(u0 + ((u1 - u0) * i) / n)); g.moveTo(x, Z(z0)); g.lineTo(x, Z(z1)); } else { const y = Z(z0 + ((z1 - z0) * i) / n); g.moveTo(X(-u1), y); g.lineTo(X(-u0), y); } g.stroke(); } g.globalAlpha = 1; }
    for (const s of Q.solids) { const deep = s.depth || 4, wide = s.hw || 2; if (wide < 1 || deep < 1) { if (!s.lift) continue; } if (s.lift) continue; house(g, r, { x: s.x, z: s.z, c: s.c ?? 1, s: s.s || 0, hw: wide, depth: deep }, '#d9c49a', { small: true }); }
  } else { g.fillStyle = '#ecdfc1b0'; g.fillRect(X(-113), Z(-34), 57 * PX, 72 * PX); g.strokeStyle = INK; g.globalAlpha = 0.28; g.setLineDash([10, 9]); g.lineWidth = 1.6; g.strokeRect(X(-108), Z(-26), 50 * PX, 58 * PX); g.setLineDash([]); g.globalAlpha = 1; }
  // the west bridge
  g.fillStyle = '#d8c194'; g.fillRect(X(-57.5), Z(-1.9), 12 * PX, 3.8 * PX); for (const z of [-1.9, 1.9]) rough(g, r, [[X(-57.5), Z(z)], [X(-45.5), Z(z)]], { width: 2.4 }); g.strokeStyle = INK; g.globalAlpha = 0.4; for (let x = -57; x < -45.6; x += 0.9) { g.beginPath(); g.moveTo(X(x), Z(-1.7)); g.lineTo(X(x), Z(1.7)); g.stroke(); } g.globalAlpha = 1;
  for (const k in FAR) { const [x, z] = LANDMARKS[k]; g.save(); g.translate(X(x), Z(z)); g.scale(1.35, 1.35); g.fillStyle = '#ecdfc1d8'; g.beginPath(); g.ellipse(0, 0, 56, 58, 0, 0, 7); g.fill(); FAR[k](g, r); g.restore(); }
  rose(g, r); title(g, r); mug(g, r); folds(g);
  return cv;
}
/** The Heartwell, as its own dial. */
function heart(g, r) {
  const x = X(0), y = Z(0); g.save(); g.translate(x, y); g.fillStyle = '#4a3018'; g.globalAlpha = 0.2; g.beginPath(); g.arc(5, 6, 44, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = '#c1934c'; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832, b = 0.085; for (const [q, R] of [[-b, 40], [-b * 0.8, 46], [b * 0.8, 46], [b, 40]]) g.lineTo(Math.cos(a + q) * R, Math.sin(a + q) * R); } g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke();
  g.fillStyle = '#f3dba0'; g.beginPath(); g.arc(0, 0, 31, 0, 7); g.fill(); g.stroke(); const q = g.createRadialGradient(0, 0, 2, 0, 0, 26); q.addColorStop(0, '#ffb64a'); q.addColorStop(1, '#ffb64a00'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill();
  g.lineWidth = 1.4; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832; g.beginPath(); g.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); g.lineTo(Math.cos(a) * 31, Math.sin(a) * 31); g.stroke(); } g.fillStyle = '#c1934c'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.stroke(); g.restore(); void r;
}
function rose(g, r) {
  const x = X(77), y = Z(70); g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 1.6; for (const R of [62, 56]) { g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); }
  for (let i = 0; i < 8; i++) { g.save(); g.rotate((i / 8) * 6.2832); const L = i % 2 ? 44 : 78; g.fillStyle = '#f7efd9'; shape(g, [[0, -L], [-9, -9], [0, 0]]); g.fill(); g.stroke(); g.fillStyle = i ? '#7a5a34' : '#a83d26'; shape(g, [[0, -L], [9, -9], [0, 0]]); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = INK; g.font = `600 34px ${SERIF}`; g.textAlign = 'center'; g.fillText('N', 0, -86); g.restore(); void r;
}
function title(g, r) {
  g.save(); g.translate(X(-119), Z(-83)); g.fillStyle = '#f3e8cd'; g.globalAlpha = 0.9; g.fillRect(0, 0, 640, 210); g.globalAlpha = 1; rough(g, r, [[0, 0], [640, 0], [640, 210], [0, 210]], { close: true, width: 2.4 }); rough(g, r, [[9, 9], [631, 9], [631, 201], [9, 201]], { close: true, width: 1, alpha: 0.5, twice: false });
  g.fillStyle = INK; g.textAlign = 'left'; g.font = `600 60px ${SERIF}`; g.fillText('Heartwell Plaza', 32, 78); g.font = `italic 500 36px ${SERIF}`; g.fillText('and as far round it as I walk', 34, 124); g.font = `italic 500 30px ${SERIF}`; g.globalAlpha = 0.75; g.fillText('I. Varrow, the Commons Post', 34, 172); g.globalAlpha = 1;
  g.translate(566, 142); g.rotate(-0.2); g.strokeStyle = '#8c3b2a'; g.fillStyle = '#8c3b2a'; g.globalAlpha = 0.6; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 47, 0, 7); g.stroke(); g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); g.font = `700 19px ${SERIF}`; g.textAlign = 'center'; g.fillText('POSTAGE', 0, -4); g.fillText('PAID', 0, 18); g.restore();
}
function mug(g, r) { g.save(); g.translate(X(66), Z(-62)); g.strokeStyle = '#7a4d22'; for (const [R, w, a] of [[78, 7, 0.13], [74, 2, 0.2], [82, 1.500, 0.16]]) { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.arc(0, 0, R, 0.5, 6.1); g.stroke(); } g.restore(); void r; }
/** Folded in four one way and in two the other, and carried about. */
function folds(g) {
  const line = (x0, y0, x1, y1, v) => { const n = 34, q = v ? g.createLinearGradient(x0 - n, 0, x0 + n, 0) : g.createLinearGradient(0, y0 - n, 0, y0 + n); q.addColorStop(0, '#6b451800'); q.addColorStop(0.44, '#6b451826'); q.addColorStop(0.5, '#6b451866'); q.addColorStop(0.53, '#fff9e8a0'); q.addColorStop(0.62, '#fff9e838'); q.addColorStop(1, '#fff9e800'); g.fillStyle = q; if (v) g.fillRect(x0 - n, 0, n * 2, H); else g.fillRect(0, y0 - n, W, n * 2); };
  for (const k of [0.25, 0.5, 0.75]) line(W * k, 0, W * k, H, true); line(0, H / 2, W, H / 2, false);
  for (const k of [0.25, 0.5, 0.75]) { const q = g.createRadialGradient(W * k, H / 2, 0, W * k, H / 2, 16); q.addColorStop(0, '#5a3c18b0'); q.addColorStop(1, '#5a3c1800'); g.fillStyle = q; g.fillRect(W * k - 16, H / 2 - 16, 32, 32); }
  // the panels take the light differently
  for (let i = 0; i < 8; i++) { g.fillStyle = (i + (i >> 2)) % 2 ? '#5a3c180d' : '#fffaea12'; g.fillRect((W / 4) * (i % 4), (H / 2) * (i >> 2), W / 4, H / 2); }
  const q = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.68); q.addColorStop(0, '#7a4d2200'); q.addColorStop(1, '#7a4d224a'); g.fillStyle = q; g.fillRect(0, 0, W, H);
}

/* ------------------------------------------------------------ what has stopped */

const STEP = 1, NX = Math.round((X1 - X0) / STEP) + 1, NZ = Math.round((Z1 - Z0) / STEP) + 1, K = 6;
export class Grey {
  constructor(field) {
    this.m = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) this.m[j * NX + i] = field.metres(X0 + i * STEP, Z0 + j * STEP);
    this.cv = document.createElement('canvas'); this.cv.width = (X1 - X0) * K; this.cv.height = (Z1 - Z0) * K; this.e = null;
    this.mask = document.createElement('canvas'); this.mask.width = NX; this.mask.height = NZ; this.img = this.mask.getContext('2d').createImageData(NX, NZ);
    // ruled the way a map rules the sea
    const p = document.createElement('canvas'); p.width = p.height = 128; const g = p.getContext('2d'), r = makeRng(77); g.fillStyle = '#8d9195'; g.fillRect(0, 0, 128, 128); g.lineWidth = 1; for (let y = 2; y < 128; y += 8) { g.strokeStyle = y % 16 === 2 ? '#74787dc0' : '#a7abaec0'; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(32, y - 2.500, 96, y + 2.500, 128, y); g.stroke(); } for (let i = 0; i < 160; i++) { g.fillStyle = r.next() < 0.5 ? '#ffffff16' : '#30343816'; g.fillRect(r.next() * 128, r.next() * 128, 2, 2); } this.pat = p;
  }
  /** Lines along a height, as pairs of points in canvas pixels. */
  contour(e) {
    const M = this.m, out = [], k = STEP * K, at = (a, b) => (e - a) / (b - a);
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const a = M[j * NX + i], b = M[j * NX + i + 1], c = M[(j + 1) * NX + i + 1], d = M[(j + 1) * NX + i], n = (a > e) + (b > e) * 2 + (c > e) * 4 + (d > e) * 8; if (!n || n === 15) continue;
      const T = [i + at(a, b), j], R = [i + 1, j + at(b, c)], B = [i + at(d, c), j + 1], L = [i, j + at(a, d)], s = { 1: [L, T], 2: [T, R], 3: [L, R], 4: [R, B], 5: [L, T, R, B], 6: [T, B], 7: [L, B], 8: [B, L], 9: [B, T], 10: [T, R, B, L], 11: [B, R], 12: [R, L], 13: [R, T], 14: [T, L] }[n];
      for (let q = 0; q < s.length; q += 2) out.push(s[q][0] * k, s[q][1] * k, s[q + 1][0] * k, s[q + 1][1] * k, (i >> 1) + (j >> 1));
    }
    return out;
  }
  _lines(g, L, every = 0) { g.beginPath(); for (let i = 0; i < L.length; i += 5) { if (every && L[i + 4] % every) continue; g.moveTo(L[i], L[i + 1]); g.lineTo(L[i + 2], L[i + 3]); } g.stroke(); }
  /** e: how far in it has come (metres). soon: where it will be in ten days. */
  draw(e, soon) {
    if (this.e === e && this.soon === soon) return this.cv; this.e = e; this.soon = soon;
    const D = this.img.data, M = this.m; for (let i = 0, q = 3; i < M.length; i++, q += 4) { const v = (M[i] - e) * 170 + 60; D[q] = v < 0 ? 0 : v > 236 ? 236 : v; }
    this.mask.getContext('2d').putImageData(this.img, 0, 0); const c = this.cv, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = true;
    g.drawImage(this.mask, -K / 2, -K / 2, NX * K, NZ * K); g.globalCompositeOperation = 'source-in'; g.fillStyle = g.createPattern(this.pat, 'repeat'); g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
    // its edge, and the lines inside it, closer and then further, like a shore
    g.strokeStyle = '#2f3236'; g.lineWidth = 2.200; this._lines(g, this.contour(e)); for (const [d, a, w] of [[1.300, 0.55, 1.300], [3, 0.36, 1.100], [5.400, 0.22, 1]]) { g.globalAlpha = a; g.lineWidth = w; this._lines(g, this.contour(e + d)); }
    if (soon !== null && soon < e - 0.6) { g.globalAlpha = 0.9; g.strokeStyle = '#5b2f24'; g.lineWidth = 1.900; this._lines(g, this.contour(soon), 2); } g.globalAlpha = 1; return c;
  }
  /** A place on the line where it says when: the nearest to (x, z). */
  spot(e, x, z) { const L = this.contour(e); let best = null, d = 1e9; for (let i = 0; i < L.length; i += 5) { const a = X0 + L[i] / K, b = Z0 + L[i + 1] / K, q = Math.hypot(a - x, b - z); if (q < d) { d = q; best = [a, b]; } } return best; }
}
