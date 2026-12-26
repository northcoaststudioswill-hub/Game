// props.js: still things. Each is a leaning, tapering block (exactly the caster shade.js knows) painted face by face,
// lit from the sun's real bearing, and repainted as the sun walks round.
import { TAU, clamp, lerp, rng, noise, canvas, dab, inkLine, mix, tracePoly } from './brush.js';
import { YS, ZS, hueAt } from './ground.js';
import { footprint } from './shade.js';
export const PS = 58; // baked px per metre
const MAT = { // [sunlit colours], [dark-side colours], weathering
  hull: [['#e2c294', '#f0dcb0', '#c98a58', '#d8ab78', '#a8bfae'], ['#2c2a58', '#3c2f66', '#1c2048', '#54305a', '#234a60'], 'plate'],
  rib: [['#f6ead0', '#fffaf0', '#dcc69c', '#e8d4ac'], ['#4a4680', '#5e5a98', '#33305f', '#6a74ae'], 'bone'],
  slab: [['#e6d2a8', '#f4e6c6', '#c8ac7c', '#d8bc90'], ['#3b2f66', '#4d3c7c', '#282050', '#3a4a80'], 'rock'],
  mast: [['#d89a6a', '#ecc090', '#a86440', '#e4d0a8'], ['#3a2048', '#522c56', '#261638', '#70384e'], 'plate'],
  dish: [['#f0e4c4', '#fffbe8', '#cbb890', '#a8d0c4'], ['#22406a', '#305a84', '#162c50', '#4a86a0'], 'plate'],
  screen: [['#efd9ae', '#fbeed0', '#d4b27c', '#c08a5c'], ['#43366e', '#584886', '#2c2454', '#6c4470'], 'cloth'],
  awning: [['#f0a878', '#f8cfa0', '#d87850', '#e8bc90'], ['#6a2c4c', '#8a3850', '#481e3e', '#a85058'], 'cloth'],
  locker: [['#c8a070', '#e4c498', '#98704a', '#a8bfae'], ['#2c2450', '#40346a', '#1c1838', '#30506a'], 'crate'],
  cairn: [['#e6d6b2', '#f8ecd0', '#c4ab80'], ['#3e3a72', '#544e90', '#2a2654'], 'rock'],
};
const JAG = { hull: .3, slab: .2, rib: .05, mast: .04, dish: .06, cairn: .1, screen: .1, awning: .05, locker: .02 };
function bake(p, ang, sh, worn) {
  const kind = MAT[p.kind || p.type] ? p.kind || p.type : 'slab', [sun, dark, skin] = MAT[kind], h = p.h, z0 = p.z0 || 0, ts = p.ts ?? 1, seed = Math.abs(Math.floor(p.x * 13.7 + p.y * 71.3)) + 1, R = rng(seed);
  const F = footprint(p).map(([x, y]) => [x - p.x, y - p.y]), T = F.map(([x, y]) => [x * ts + (p.lx || 0), y * ts + (p.ly || 0)]), P = (x, y, z) => [x * PS, (y * YS - z * ZS) * PS], H = hueAt(p.x, p.y), jag = (JAG[kind] || .1) * Math.min(1.6, h * .3) * (1 + worn * 2);
  const all = [...F.map(([x, y]) => P(x, y, z0)), ...T.map(([x, y]) => P(x, y, h)), ...(z0 ? F.map(([x, y]) => P(x, y, 0)) : [])], xs = all.map(q => q[0]), ys = all.map(q => q[1]), m = 26, x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m, c = canvas(Math.max(...xs) - x0 + m, Math.max(...ys) - y0 + m), g = c.getContext('2d'); g.translate(-x0, -y0);
  const L = [-Math.cos(ang), -Math.sin(ang)], n = F.length, faces = [];
  for (let i = 0; i < n; i++) { const a = F[i], b = F[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1; faces.push({ i, a, b, A: T[i], B: T[(i + 1) % n], n: [ey / l, -ex / l], l, y: a[1] + b[1] }); }
  const jz = (i, t) => { const w = Math.min(t, 1 - t) * 2; return h - jag * noise(i * 9 + t * F.length * 1.7 + seed, seed * .37, 5) * (n > 6 ? .4 : .35 + w * .9); };
  const topEdge = f => { const o = [], k = n > 6 ? 2 : Math.max(3, Math.ceil(f.l * 2.2)); for (let j = 0; j <= k; j++) { const t = j / k, z = (j === 0 || j === k) ? h - jag * .3 * noise((j === 0 ? f.i : (f.i + 1) % n) * 3.1, seed, 6) : jz(f.i, t); o.push(P(lerp(f.A[0], f.B[0], t), lerp(f.A[1], f.B[1], t), z)); } return o; };
  const posts = () => { for (const [x, y] of F) { const a = P(x * .94, y * .94, 0), b = P(x * .94, y * .94, h); inkLine(g, [a, b], 9, '#120f26', R, 0); inkLine(g, [[a[0], a[1]], [b[0], b[1]]], 5, mix(sun[2], dark[1], sh), R, 0); } };
  if (z0) posts();
  // dust and rubble heaped against the foot, so nothing merely sits on the page
  if (!z0) for (const f of faces) { const lit = clamp(f.n[0] * L[0] + f.n[1] * L[1]) * (1 - sh); for (let k = 0; k < f.l * 7; k++) { const t = R(), q = P(lerp(f.a[0], f.b[0], t) + f.n[0] * R() * .3, lerp(f.a[1], f.b[1], t) + f.n[1] * R() * .3, 0); dab(g, lit > .1 ? ['#f3e6c8', '#d9c196', '#b99c6e'][k % 3] : H.p[k % 4], q[0], q[1], 20 + R() * 26, 6 + R() * 8, (R() - .5) * .4, .8, k); } }
  for (const f of faces.filter(f => f.n[1] > -.05).sort((a, b) => a.y - b.y)) {
    const facing = f.n[0] * L[0] + f.n[1] * L[1], lit = clamp(facing * 1.15 + .04) * (1 - sh), top = topEdge(f), a = P(...f.a, z0), b = P(...f.b, z0), poly = [...top, b, a], q = (u, v) => { const x = lerp(lerp(f.a[0], f.A[0], v), lerp(f.b[0], f.B[0], v), u), y = lerp(lerp(f.a[1], f.A[1], v), lerp(f.b[1], f.B[1], v), u); return P(x, y, lerp(z0, h, v)); };
    const vert = Math.atan2(q(.5, 1)[1] - q(.5, 0)[1], q(.5, 1)[0] - q(.5, 0)[0]), across = Math.atan2(b[1] - a[1], b[0] - a[0]), along = skin === 'plate' || skin === 'crate';
    g.save(); tracePoly(g, poly); g.fillStyle = mix(dark[0], sun[0], lit); g.fill(); g.clip();
    const area = Math.hypot(b[0] - a[0], b[1] - a[1]) * (h - z0) * PS * ZS, N = Math.min(520, 16 + area / 95);
    for (let k = 0; k < N; k++) {
      const u = R(), v = R(), [x, y] = q(u, v), early = k < N * .35, warm = clamp(lit + (R() - .5) * .22 + (v - .5) * .16 * (lit > .1 ? 1 : 0)); let col = mix(dark[Math.floor(R() * dark.length)], sun[Math.floor(R() * R() * 1.3 * sun.length) % sun.length], warm);
      if (lit < .25 && v < .4 && R() < .5) col = mix(col, H.p[3], .55); if (lit < .2 && v > .8 && R() < .3) col = mix(col, '#8f8ad0', .5); if (sh < .5 && lit < .15 && v < .22 && R() < .35) col = mix(col, '#c98a6a', .45); // light bounced off the salt
      dab(g, worn > .3 && R() < worn * .6 ? mix(col, '#fbf1da', .5) : col, x, y, early ? 40 + R() * 50 : 14 + R() * 30, early ? 14 + R() * 12 : 3 + R() * 8, (along ? across : vert) + (R() - .5) * (skin === 'rock' ? 1.1 : .28), early ? .85 : .75, k);
    }
    detail(g, q, f, skin, lit, R, sun, dark, H, h - z0, p, kind);
    g.restore();
    if (lit > .2) inkLine(g, top.map(([x, y]) => [x, y + 2.5]), 5, '#fffaf0', R, .3); else inkLine(g, top.map(([x, y]) => [x, y + 2]), 3, mix('#8f94d8', '#f2c79a', 1 - sh), R, .35);
    inkLine(g, top, 2.6, '#1a1430', R, .22); inkLine(g, [a, top[0]], 3, '#1a1430', R, .16); inkLine(g, [b, top[top.length - 1]], 3, '#1a1430', R, .16); inkLine(g, [a, b], 3.4, '#120f26', R, .2);
  }
  const tp = faces.flatMap(f => topEdge(f).slice(0, -1)); g.save(); tracePoly(g, tp); const tl = .62 * (1 - sh); g.fillStyle = mix(dark[1], sun[1], tl); g.fill(); g.clip();
  const bx = tp.map(q => q[0]), by = tp.map(q => q[1]), X0 = Math.min(...bx), X1 = Math.max(...bx), Y0 = Math.min(...by), Y1 = Math.max(...by), rot = p.rot || 0;
  for (let k = 0; k < Math.min(260, 12 + (X1 - X0) * (Y1 - Y0) / 70); k++) dab(g, mix(mix(dark[k % 3], sun[k % 2], clamp(tl + (R() - .5) * .16)), k % 9 ? sun[1] : sun[2], k % 9 ? tl * .5 : .5), lerp(X0, X1, R()), lerp(Y0, Y1, R()), 16 + R() * 34, 4 + R() * 9, skin === 'cloth' ? rot + (R() - .5) * .3 : rot + (R() - .5) * .8, .85, k);
  if (kind === 'awning') for (let k = 1; k < 5; k++) { const u = k / 5, a = P(lerp(T[0][0], T[1][0], u), lerp(T[0][1], T[1][1], u), h), b = P(lerp(T[3][0], T[2][0], u), lerp(T[3][1], T[2][1], u), h); inkLine(g, [a, b], 2.4, 'rgba(40,14,36,.75)', R, .2); inkLine(g, [[a[0] + 3, a[1]], [b[0] + 3, b[1]]], 2, mix('#ffe6c0', '#c07a80', sh), R, .4); }
  g.restore(); inkLine(g, [...tp, tp[0]], 2.2, '#1a1430', R, .3);
  return { c, x: x0, y: y0 };
}
function detail(g, q, f, skin, lit, R, sun, dark, H, h, p, kind) {
  const line = (u0, v0, u1, v1, w, col, br = .2) => inkLine(g, [q(u0, v0), q((u0 + u1) / 2 + (R() - .5) * .01, (v0 + v1) / 2), q(u1, v1)], w, col, R, br), ink = '#17122c', hi = lit > .2 ? '#fffaf0' : '#7f86cc';
  if (skin === 'plate') {
    const rows = Math.max(1, Math.round(h / 1.1)), cols = Math.max(1, Math.round(f.l / 1.5));
    for (let r = 1; r < rows; r++) { line(0, r / rows, 1, r / rows, 3, ink); line(0, r / rows - .012, 1, r / rows - .012, 1.8, hi, .4); }
    for (let r = 0; r < rows; r++) for (let c = 1; c <= cols; c++) { const u = (c + (r % 2) * .5) / (cols + .5); if (u < .98) line(u, r / rows, u, (r + 1) / rows, 2.2, ink); for (let k = 0; k < 4; k++) { const s = q(u - .02, (r + .15 + k * .22) / rows); g.fillStyle = ink; g.fillRect(s[0], s[1], 2.4, 2.4); g.fillStyle = hi; g.fillRect(s[0] - 1, s[1] - 1, 1.4, 1.4); } }
    for (let k = 0; k < f.l * 3; k++) { const u = R(), v = .3 + R() * .7, s = q(u, v), L = 20 + R() * 60; dab(g, lit > .2 ? '#a8542c' : '#5a2440', s[0], s[1] + L / 2, L, 3 + R() * 7, Math.PI / 2, .5, k); } // rust tears
    if (kind === 'hull' && f.l > 3) { const n = Math.floor(f.l / 2.1); for (let k = 0; k < n; k++) { const [x, y] = q((k + .6) / n, .58), r = 11; g.save(); g.translate(x, y); g.scale(Math.max(.35, Math.abs(f.n[1])), 1); g.fillStyle = ink; g.beginPath(); g.arc(0, 0, r + 4, 0, TAU); g.fill(); g.fillStyle = lit > .2 ? '#7fb0a8' : '#0a0c20'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = hi; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, r + 1, 3.6, 5.4); g.stroke(); g.restore(); } line(0, .84, 1, .84, 9, lit > .2 ? '#c8452a' : '#6a2440', .3); }
  } else if (skin === 'bone') for (let k = 0; k < 6; k++) { const u = .1 + R() * .8; line(u, R() * .3, u + (R() - .5) * .2, .5 + R() * .5, 1.8, k % 2 ? ink : hi, .4); }
  else if (skin === 'rock') { for (let k = 0; k < 2 + f.l * 1.4; k++) { let u = R(), v = R(); const pts = [q(u, v)]; for (let j = 0; j < 4; j++) { u += (R() - .5) * .3 / f.l * 1.6; v += (R() - .6) * .28; pts.push(q(clamp(u), clamp(v))); } inkLine(g, pts, 2.6, ink, R, .25); inkLine(g, pts.map(([x, y]) => [x + 2, y + 1.5]), 1.8, hi, R, .4); }
    if (lit < .25) for (let k = 0; k < f.l * 9; k++) { const s = q(R(), R() * R() * .5); dab(g, H.leaf[k % 3], s[0], s[1], 8 + R() * 12, 5 + R() * 5, R() * TAU, .8, k); } } // moss on the side that hides
  else if (skin === 'cloth') { const n = Math.max(2, Math.round(f.l / .8)); for (let k = 1; k < n; k++) { line(k / n, 0, k / n + .02, 1, 2.4, ink); for (let j = 0; j < 9; j++) { const s = q(k / n, (j + .5) / 9); inkLine(g, [[s[0] - 5, s[1] - 2], [s[0] + 5, s[1] + 2]], 1.8, hi, R, 0); } } line(0, .93, 1, .93, 5, mix(sun[2], dark[2], lit > .2 ? 0 : 1)); line(0, .06, 1, .06, 5, mix(sun[2], dark[2], lit > .2 ? 0 : 1)); for (const u of [.02, .98]) line(u, 0, u, 1, 8, mix('#c9a06a', '#2a2048', lit > .2 ? 0 : .8), 0);
    if (p.mine && f.l > 1) { const s = q(.5, .55); dab(g, lit > .2 ? '#f4502c' : '#b8302e', s[0], s[1], 58, 30, -.2, 1, 1); dab(g, lit > .2 ? '#f4502c' : '#d8402e', s[0], s[1] + 3, 44, 20, .9, .9, 2); } } // vermilion: yours
  else if (skin === 'crate') { for (const v of [.18, .82]) line(0, v, 1, v, 7, mix(sun[3], dark[3], lit > .2 ? 0 : 1), 0); for (const u of [.5]) line(u, 0, u, 1, 3, ink); const s = q(.5, .52); g.fillStyle = ink; g.fillRect(s[0] - 7, s[1] - 8, 14, 16); g.fillStyle = p.mine ? '#f4502c' : hi; g.fillRect(s[0] - 4, s[1] - 5, 8, 10); }
}
// ---- cache: repaint a few times a minute as the sun walks, one thing a frame ----
const cache = new Map(), TURN = 72; let budget = 0;
export const propsStart = n => { budget = n; if (cache.size > 160) { const old = [...cache].sort((a, b) => a[1].seen - b[1].seen); for (let i = 0; i < 40; i++) cache.delete(old[i][0]); } };
let clock = 0;
export function drawProp(g, p, ppm, project, ang, sh, key = p.id) {
  const b = Math.round(ang / TAU * TURN) % TURN, s = Math.round(sh * 2), w = p.max ? Math.round((1 - clamp(p.hp / p.max)) * 4) : 0, st = b * 100 + s * 10 + w; let e = cache.get(key); const moved = e && (e.px !== p.x || e.py !== p.y || e.rot !== p.rot);
  if (!e || moved || (e.st !== st && budget > 0)) { budget--; e = { ...bake(p, b / TURN * TAU, s / 2, w / 4), st, px: p.x, py: p.y, rot: p.rot }; cache.set(key, e); } e.seen = ++clock;
  const k = ppm / PS, [x, y] = project(p.x, p.y, 0); g.drawImage(e.c, x + e.x * k, y + e.y * k, e.c.width * k, e.c.height * k); return [x + e.x * k, y + e.y * k, e.c.width * k, e.c.height * k];
}
