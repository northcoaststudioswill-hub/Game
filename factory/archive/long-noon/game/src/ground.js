// ground.js: two complete paintings of the same land. Bleached, as the sun leaves it; and drowned, as it looks in the dark.
// paint.js cuts shadow-shaped windows from the first into the second.
import { TAU, rng, hash, noise, canvas, dab, inkLine, mix, rgba, clamp } from './brush.js';
export const BP = 56, YS = .7, ZS = .78, CH = 10; // baked px per metre, foreshortening of ground and height, chunk size in metres
const CELL = 2.5, SUN = ['#eadbb9', '#f3e8cf', '#e5d3ae', '#f0e2c4', '#dcc79f', '#f8f1de'];
export const DARK = {
  violet: { p: ['#2b2050', '#3a2a68', '#211a42', '#4b3486', '#191433'], a: ['#8a5cc4', '#d582dc'], leaf: ['#4a3a8c', '#7d62c8', '#b48cf0'] },
  ink: { p: ['#14284e', '#1c3868', '#0f1e3e', '#275085', '#0b1630'], a: ['#2f86ae', '#6fd0e2'], leaf: ['#1f5a80', '#3a94ac', '#8be0e0'] },
  green: { p: ['#10392f', '#184d3d', '#0c2c29', '#25694d', '#092124'], a: ['#46a86e', '#b4e07a'], leaf: ['#1f6a4a', '#46a060', '#a4d868'] },
  wine: { p: ['#3d1838', '#55204a', '#2c1130', '#702c58', '#200c26'], a: ['#c8507e', '#ff9f86'], leaf: ['#6c2a5c', '#b04678', '#f08a90'] },
};
const order = ['ink', 'violet', 'green', 'wine'];
export function hueAt(x, y) { // which colour the dark holds here. Slow fields, so a district has a mood.
  const n = noise(x / 19 + 7.3, y / 19 + 2.1, 3) * .7 + noise(x / 7, y / 7, 4) * .3;
  return DARK[n < .4 ? order[0] : n < .56 ? order[1] : n < .75 ? order[2] : order[3]];
}
const flow = (x, y) => (noise(x / 9, y / 9, 8) - .5) * 2.2 - .25;

function* eachCell(cx, cy, fn) {
  const a = Math.floor((cx * CH - 2.4) / CELL), b = Math.floor((cx * CH + CH + 2.4) / CELL), c = Math.floor((cy * CH - 2.4) / CELL), d = Math.floor((cy * CH + CH + 2.4) / CELL);
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { fn(i, j); yield; }
}
const crackOf = (i, j) => { // same crack on both paintings
  const R = rng(1 + Math.floor(hash(i, j, 21) * 1e6)); if (R() > .42) return null;
  let x = (i + R()) * CELL, y = (j + R()) * CELL, a = R() * TAU; const p = [[x, y]];
  for (let k = 0; k < 5; k++) { a += (R() - .5) * 1.5; x += Math.cos(a) * .42; y += Math.sin(a) * .42; p.push([x, y]); }
  return p;
};
function fern(g, x, y, s, R, cols, lit) { // a plant that only lives in the dark; in the sun its dry ghost
  const n = 4 + Math.floor(R() * 4);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.5 + (R() - .5) * .3, L = s * (.6 + R() * .5); let px = x, py = y, b = a;
    const c = cols[Math.min(cols.length - 1, Math.floor(R() * cols.length))];
    for (let k = 0; k < 6; k++) { const nx = px + Math.cos(b) * L / 6, ny = py + Math.sin(b) * L / 6; g.strokeStyle = c; g.lineWidth = Math.max(.6, s * .035 * (1 - k / 7)); g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
      if (k > 0) for (const side of [-1, 1]) dab(g, k > 3 && !lit ? cols[2] : c, nx + Math.cos(b + side) * L * .07, ny + Math.sin(b + side) * L * .07, L * .24 * (1 - k / 8), s * .075, b + side * .95, lit ? .5 : .95, k);
      px = nx; py = ny; b += (Math.cos(a) > 0 ? 1 : -1) * .17; }
  }
}
function* bake(cx, cy, dark) {
  const w = CH * BP, h = Math.round(CH * BP * YS), c = canvas(w, h), g = c.getContext('2d'), X = x => (x - cx * CH) * BP, Y = y => (y - cy * CH) * BP * YS;
  g.fillStyle = dark ? '#1b2246' : SUN[0]; g.fillRect(0, 0, w, h);
  yield* eachCell(cx, cy, (i, j) => { // body colour
    const R = rng(3 + Math.floor(hash(i, j, dark ? 5 : 6) * 1e6)), n = dark ? 19 : 11;
    for (let k = 0; k < n; k++) { const x = (i + R()) * CELL, y = (j + R()) * CELL, big = k < 5, a = flow(x, y) + (R() - .5) * .5, P = dark && hueAt(x, y).p;
      dab(g, dark ? P[Math.floor(R() * P.length)] : SUN[Math.floor(R() * SUN.length)], X(x), Y(y), BP * (big ? 2.3 : .5 + R() * 1.1), BP * (big ? .75 : .12 + R() * .28), a, dark ? .8 : big ? .5 : .55, k); }
  });
  yield* eachCell(cx, cy, (i, j) => { // cracks: dry seams in the light, faintly lit veins in the dark
    const p = crackOf(i, j); if (!p) return; const R = rng(i * 13 + j * 7 + 99), q = p.map(([x, y]) => [X(x), Y(y)]);
    if (dark) { inkLine(g, q, BP * .075, '#0a0d22', R); inkLine(g, q.map(([x, y]) => [x, y + 1]), BP * .025, hueAt(...p[0]).a[0], R, .4); }
    else { inkLine(g, q, BP * .05, '#a88c62', R, .3); inkLine(g, q.map(([x, y]) => [x + 1, y + 2]), BP * .035, '#fffaf0', R, .4); }
  });
  yield* eachCell(cx, cy, (i, j) => { // litter and life
    const R = rng(11 + Math.floor(hash(i, j, 33) * 1e6)), x = (i + R()) * CELL, y = (j + R()) * CELL, what = R(), H = hueAt(x, y), wet = noise(x / 5, y / 5, 12);
    if (wet > .6 && what < .6) { // seep: open water under the crust. In the sun, a salt ring.
      const r = BP * (.45 + R() * .7);
      for (let k = 0; k < 9; k++) dab(g, dark ? mix(H.p[4], '#04060f', .5) : '#fbf6e6', X(x) + (R() - .5) * r, Y(y) + (R() - .5) * r * .4, r * 1.7, r * .3, (R() - .5) * .2, dark ? .9 : .6, k);
      if (dark) for (let k = 0; k < 6; k++) dab(g, H.a[k & 1], X(x) + (R() - .5) * r * 1.2, Y(y) + (R() - .5) * r * .5, r * (.3 + R() * .6), 1.6, 0, .7, k);
      else for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; dab(g, '#cbb287', X(x) + Math.cos(a) * r, Y(y) + Math.sin(a) * r * .45, r * .42, 2.5, a + Math.PI / 2, .6, k); }
    } else if (what < .55) for (let k = 0; k < 1 + R() * 3; k++) fern(g, X(x + (R() - .5) * 1.6), Y(y + (R() - .5) * 1.6), BP * (.35 + R() * .5), R, dark ? H.leaf : ['#c9b081', '#d6c196', '#bda06f'], !dark);
    if (R() < .5) for (let k = 0; k < 4 + R() * 6; k++) { // stones, each a lump with a lit cap and a heavy foot
      const px = X(x + (R() - .5) * 2.4), py = Y(y + (R() - .5) * 2.2), r = BP * (.03 + R() * R() * .14);
      dab(g, dark ? '#080a1c' : '#9c8460', px, py + r * .4, r * 3, r * 1.5, 0, .75, k); dab(g, dark ? H.p[3] : '#d9c49b', px, py, r * 2.3, r * 1.5, -.1, 1, k); dab(g, dark ? H.a[0] : '#fffaf0', px - r * .2, py - r * .4, r * 1.4, r * .5, -.15, dark ? .5 : .95, k); }
    if (R() < .16) for (let k = 0; k < 5; k++) { const a = R() * TAU, L = BP * (.08 + R() * .2), px = X(x + (R() - .5)), py = Y(y + (R() - .5)); // glass slivers
      g.fillStyle = dark ? rgba(H.a[1], .85) : ['#bfe0d8', '#e9fbf6', '#93bdb8'][k % 3]; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L * .6); g.lineTo(px + Math.cos(a + .35) * L * .5, py + Math.sin(a + .35) * L * .35); g.fill(); }
    if (dark && R() < .45) for (let k = 0; k < 7; k++) { const px = X(x + (R() - .5) * 2.4), py = Y(y + (R() - .5) * 2.4), r = 1 + R() * 2; dab(g, H.a[0], px, py, r * 7, r * 4, 0, .3, k); g.fillStyle = H.a[1]; g.beginPath(); g.arc(px, py, r * .8, 0, TAU); g.fill(); } // spore lights
  });
  return c;
}
// ---- cache ----
const cache = new Map(); let tick = 0;
const jobs = new Map(), idOf = (cx, cy, dark) => cx + ',' + cy + (dark ? 'd' : 's');
function get(cx, cy, dark) { const e = cache.get(idOf(cx, cy, dark)); if (e) e.t = tick; return e ? e.c : null; }
function work(cx, cy, dark, until) { // paint on this chunk until the clock runs out. True when it is dry.
  const k = idOf(cx, cy, dark); let j = jobs.get(k); if (!j) { if (jobs.size > 6) jobs.delete(jobs.keys().next().value); jobs.set(k, j = bake(cx, cy, dark)); }
  for (;;) { const r = j.next(); if (r.done) { jobs.delete(k); cache.set(k, { c: r.value, t: tick }); return true; } if (performance.now() > until) return false; }
}
export function groundStart() { tick++; if (cache.size > 64) { const old = [...cache].sort((a, b) => a[1].t - b[1].t); for (let i = 0; i < 16; i++) cache.delete(old[i][0]); } }
export function drawGround(g, dark, view, boxes) { // boxes: where there is shade at all. The rest of the drowned painting needn't be drawn.
  // view: {x0,y0,x1,y1 metres, sx(x), sy(y) screen}
  const a = Math.floor(view.x0 / CH), b = Math.floor(view.x1 / CH), c = Math.floor(view.y0 / CH), d = Math.floor(view.y1 / CH);
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) {
    if (boxes && !boxes.some(q => q[0] < i * CH + CH && q[2] > i * CH && q[1] < j * CH + CH && q[3] > j * CH)) continue; const X0 = Math.round(view.sx(i * CH)), X1 = Math.round(view.sx(i * CH + CH)), Y0 = Math.round(view.sy(j * CH)), Y1 = Math.round(view.sy(j * CH + CH)), t = get(i, j, dark);
    if (t) g.drawImage(t, X0, Y0, X1 - X0, Y1 - Y0); else { g.fillStyle = dark ? '#1b2246' : SUN[0]; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
  }
}
export function warm(view) { // paint what is on screen now, then quietly the ring around it
  const a = Math.floor(view.x0 / CH) - 1, b = Math.floor(view.x1 / CH) + 1, c = Math.floor(view.y0 / CH) - 1, d = Math.floor(view.y1 / CH) + 1;
  const L = []; let miss = 0; for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const on = i > a && i < b && j > c && j < d; for (const k of [true, false]) if (!cache.has(i + ',' + j + (k ? 'd' : 's'))) { if (on) miss++; L.push([(on ? 0 : 1e4) + Math.hypot((i + .5) * CH - (view.x0 + view.x1) / 2, (j + .5) * CH - (view.y0 + view.y1) / 2), i, j, k]); } }
  if (!L.length) return; L.sort((p, q) => p[0] - q[0]); const until = performance.now() + (miss > 5 ? 1e9 : miss ? 7 : 1.6); // a jump (waking at a sump) repaints behind the cut; walking costs a sliver of each frame
  for (const [w, i, j, k] of L) { if (w >= 1e4 && miss > 5) break; if (!work(i, j, k, until)) break; }
}
