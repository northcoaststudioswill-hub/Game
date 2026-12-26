// props.js: still things. Each is a leaning, tapering block (exactly the caster shade.js knows) painted face by face,
// lit from the sun's real bearing, and repainted as the sun walks round.
import { TAU, clamp, lerp, rng, noise, canvas, dab, inkLine, mix, rgba, tracePoly } from './brush.js';
import { YS, ZS, hueAt } from './ground.js';
import { footprint } from './shade.js';
export const PS = 72; // baked px per metre
const PLATE = [['#e8d6b4', '#f6ecd2', '#cdb48a', '#b9c6bc', '#dcc098'], ['#2c2c60', '#3b3a78', '#1e2150', '#4a3568', '#24466a']];
const MAT = { // [sunlit colours], [dark-side colours], how it is made
  hull: [...PLATE, 'plate'], fin: [['#e8dcc0', '#fdf6e4', '#c8ba98', '#d8a070'], ['#342e66', '#463f84', '#231f4e', '#5c3562'], 'plate'],
  strut: [['#ded6c0', '#f8f2e0', '#b8b09a', '#d8a878'], ['#383c70', '#4c528c', '#262852', '#54365c'], 'bar'], pylon: [['#f0dfba', '#fbf2dc', '#d0b688', '#c2ccc0'], ['#352f68', '#484284', '#25204e', '#2e4c74'], 'plate'],
  slab: [['#e6d2a8', '#f4e6c6', '#c8ac7c', '#d8bc90'], ['#3b2f66', '#4d3c7c', '#282050', '#3a4a80'], 'rock'], mast: [['#e0d2b4', '#f8eed8', '#b8a888', '#e88a58'], ['#342c5e', '#483e7a', '#221c46', '#6c3450'], 'lattice'],
  dish: [['#f0e8d0', '#fffdf2', '#c8c0a8', '#a8ccc4'], ['#26406e', '#36588a', '#182c54', '#4e86a4'], 'plate'], panel: [['#28508c', '#3a72b8', '#1c3a70', '#5c98d0'], ['#141c4c', '#1e2c6a', '#0c1236', '#30508e'], 'cells'],
  tank: [['#eadcc0', '#fbf4e2', '#ccb894', '#b8c8c0'], ['#2c3468', '#3c4884', '#1e2450', '#4a3a70'], 'drum'], crate: [['#d8784a', '#ee9c6c', '#b05c34', '#e8c09a'], ['#50284e', '#6c3860', '#361c3e', '#3c3a72'], 'crate'],
  screen: [['#e8e0c8', '#ffffff', '#c4c4b4', '#f2cc80'], ['#44508e', '#5c6cb0', '#303a70', '#7888c4'], 'film'], awning: [['#f0b850', '#ffe49a', '#cc8a2c', '#fff4cc'], ['#6c4668', '#8c6078', '#4c3254', '#b0887c'], 'film'],
  locker: [['#e0a040', '#f4c468', '#b87c28', '#c4ccc0'], ['#4c3458', '#684a6a', '#342444', '#34507a'], 'crate'], cairn: [['#f0e6cc', '#ffffff', '#ccc0a0'], ['#4a5490', '#6070b0', '#343c70'], 'bar'],
};
const JAG = { hull: .34, fin: .16, slab: .22, strut: .1, screen: .03, awning: .02 };
function* bake(p, ang, sh, worn) {
  const kind = MAT[p.kind || p.type] ? p.kind || p.type : 'slab', [sun, dark, skin] = MAT[kind], h = p.h, z0 = p.z0 || 0, ts = p.ts ?? 1, seed = Math.abs(Math.floor(p.x * 13.7 + p.y * 71.3)) + 1, R = rng(seed);
  const F = footprint(p).map(([x, y]) => [x - p.x, y - p.y]), T = F.map(([x, y]) => [x * ts + (p.lx || 0), y * ts + (p.ly || 0)]), P = (x, y, z) => [x * PS, (y * YS - z * ZS) * PS], H = hueAt(p.x, p.y), jag = (JAG[kind] ?? .02) * Math.min(1.6, h * .3) * (1 + worn * 2);
  const all = [...F.map(([x, y]) => P(x, y, z0)), ...T.map(([x, y]) => P(x, y, h)), ...(z0 ? F.map(([x, y]) => P(x, y, 0)) : [])], xs = all.map(q => q[0]), ys = all.map(q => q[1]), m = 26, x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m, c = canvas(Math.max(...xs) - x0 + m, Math.max(...ys) - y0 + m), g = c.getContext('2d'); g.translate(-x0, -y0);
  const L = [-Math.cos(ang), -Math.sin(ang)], n = F.length, faces = []; if (skin === 'cells') g.lineCap = 'butt';
  for (let i = 0; i < n; i++) { const a = F[i], b = F[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1; faces.push({ i, a, b, A: T[i], B: T[(i + 1) % n], n: [ey / l, -ex / l], l, y: a[1] + b[1] }); }
  const jz = (i, t) => { const w = Math.min(t, 1 - t) * 2; return h - jag * noise(i * 9 + t * F.length * 1.7 + seed, seed * .37, 5) * (n > 6 ? .4 : .35 + w * .9); };
  const topEdge = f => { const o = [], k = n > 6 ? 2 : Math.max(3, Math.ceil(f.l * 2.2)); for (let j = 0; j <= k; j++) { const t = j / k, z = (j === 0 || j === k) ? h - jag * .3 * noise((j === 0 ? f.i : (f.i + 1) % n) * 3.1, seed, 6) : jz(f.i, t); o.push(P(lerp(f.A[0], f.B[0], t), lerp(f.A[1], f.B[1], t), z)); } return o; };
  const posts = () => { for (const [x, y] of F) { const a = P(x * .94, y * .94, 0), b = P(x * .94, y * .94, h); g.fillStyle = '#17122c'; g.fillRect(a[0] - 5, b[1], 10, a[1] - b[1] + 2); g.fillStyle = mix('#d8d4c4', '#5560a0', sh); g.fillRect(a[0] - 3, b[1], 6, a[1] - b[1]); dab(g, mix('#fffaf0', '#8f9ad8', sh), a[0] - 1.5, (a[1] + b[1]) / 2, a[1] - b[1], 3, Math.PI / 2, .8, 1); dab(g, '#17122c', a[0], a[1], 26, 9, 0, .7, 2); } };
  if (z0) posts();
  // dust and rubble heaped against the foot, so nothing merely sits on the page
  if (!z0) for (const f of faces) { yield; const lit = clamp(f.n[0] * L[0] + f.n[1] * L[1]) * (1 - sh); for (let k = 0; k < f.l * 7; k++) { const t = R(), q = P(lerp(f.a[0], f.b[0], t) + f.n[0] * R() * .3, lerp(f.a[1], f.b[1], t) + f.n[1] * R() * .3, 0); dab(g, lit > .1 ? ['#f3e6c8', '#d9c196', '#b99c6e'][k % 3] : H.p[k % 4], q[0], q[1], 20 + R() * 26, 6 + R() * 8, (R() - .5) * .4, .8, k); } }
  for (const f of faces.filter(f => f.n[1] > -.05).sort((a, b) => a.y - b.y)) {
    const facing = f.n[0] * L[0] + f.n[1] * L[1], lit = clamp(facing * 1.15 + .04) * (1 - sh), top = topEdge(f), a = P(...f.a, z0), b = P(...f.b, z0), poly = [...top, b, a], q = (u, v) => { const x = lerp(lerp(f.a[0], f.A[0], v), lerp(f.b[0], f.B[0], v), u), y = lerp(lerp(f.a[1], f.A[1], v), lerp(f.b[1], f.B[1], v), u); return P(x, y, lerp(z0, h, v)); };
    const vert = Math.atan2(q(.5, 1)[1] - q(.5, 0)[1], q(.5, 1)[0] - q(.5, 0)[0]), across = Math.atan2(b[1] - a[1], b[0] - a[0]), along = skin !== 'rock' && skin !== 'bar';
    g.save(); tracePoly(g, poly); g.fillStyle = mix(dark[0], sun[0], lit); g.fill(); g.clip();
    const area = Math.hypot(b[0] - a[0], b[1] - a[1]) * (h - z0) * PS * ZS, N = Math.min(520, 16 + area / 95);
    for (let k = 0; k < N; k++) { if (k % 40 === 39) yield;
      const u = R(), v = R(), [x, y] = q(u, v), early = k < N * .35, warm = clamp(lit + (R() - .5) * .22 + (v - .5) * .16 * (lit > .1 ? 1 : 0)); let col = mix(dark[Math.floor(R() * dark.length)], sun[Math.floor(R() * R() * 1.3 * sun.length) % sun.length], warm);
      if (lit < .25 && v < .4 && R() < .5) col = mix(col, H.p[3], .55); if (lit < .2 && v > .8 && R() < .3) col = mix(col, '#8f8ad0', .5); if (sh < .5 && lit < .15 && v < .22 && R() < .35) col = mix(col, '#c98a6a', .45); // light bounced off the salt
      dab(g, worn > .3 && R() < worn * .6 ? mix(col, '#fbf1da', .5) : col, x, y, early ? 40 + R() * 50 : 14 + R() * 30, early ? 14 + R() * 12 : 3 + R() * 8, (along ? across : vert) + (R() - .5) * (skin === 'rock' ? 1.1 : .28), early ? .85 : .75, k);
    }
    yield; detail(g, q, f, skin, lit, R, sun, dark, H, h - z0, p, kind);
    g.restore();
    if (lit > .2) inkLine(g, top.map(([x, y]) => [x, y + 2.5]), 5, '#fffaf0', R, .3); else inkLine(g, top.map(([x, y]) => [x, y + 2]), 3, mix('#8f94d8', '#f2c79a', 1 - sh), R, .35);
    inkLine(g, top, 2.6, '#1a1430', R, .22); inkLine(g, [a, top[0]], 3, '#1a1430', R, .16); inkLine(g, [b, top[top.length - 1]], 3, '#1a1430', R, .16); inkLine(g, [a, b], 3.4, '#120f26', R, .2);
  }
  const tp = faces.flatMap(f => topEdge(f).slice(0, -1)); g.save(); tracePoly(g, tp); const tl = .62 * (1 - sh); g.fillStyle = mix(dark[1], sun[1], tl); g.fill(); g.clip();
  const bx = tp.map(q => q[0]), by = tp.map(q => q[1]), X0 = Math.min(...bx), X1 = Math.max(...bx), Y0 = Math.min(...by), Y1 = Math.max(...by), rot = p.rot || 0;
  for (let k = 0; k < Math.min(260, 12 + (X1 - X0) * (Y1 - Y0) / 70); k++) dab(g, mix(mix(dark[k % 3], sun[k % 2], clamp(tl + (R() - .5) * .16)), k % 9 ? sun[1] : sun[2], k % 9 ? tl * .5 : .5), lerp(X0, X1, R()), lerp(Y0, Y1, R()), 16 + R() * 34, 4 + R() * 9, skin !== 'rock' ? rot + (R() - .5) * .3 : rot + (R() - .5) * .8, .85, k);
  if (kind === 'awning') for (let k = 1; k < 5; k++) { const u = k / 5, a = P(lerp(T[0][0], T[1][0], u), lerp(T[0][1], T[1][1], u), h), b = P(lerp(T[3][0], T[2][0], u), lerp(T[3][1], T[2][1], u), h); inkLine(g, [a, b], 2.4, 'rgba(40,14,36,.75)', R, .2); inkLine(g, [[a[0] + 3, a[1]], [b[0] + 3, b[1]]], 2, mix('#ffe6c0', '#c07a80', sh), R, .4); }
  g.restore(); inkLine(g, [...tp, tp[0]], 2.2, '#1a1430', R, .3);
  return { c, x: x0, y: y0 };
}
function detail(g, q, f, skin, lit, R, sun, dark, H, h, p, kind) {
  const line = (u0, v0, u1, v1, w, col, br = .2) => inkLine(g, [q(u0, v0), q((u0 + u1) / 2 + (R() - .5) * .006, (v0 + v1) / 2), q(u1, v1)], w, col, R, br), ink = '#17122c', on = lit > .2, hi = on ? '#fffaf0' : '#7f86cc', quad = (u0, v0, u1, v1) => { tracePoly(g, [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)]); };
  const back = q(1, 0)[0] < q(0, 0)[0], stencil = (txt, u, v, size, col) => { if (back) u = 1 - u; const a = q(u, v), b = q(u + (back ? -.1 : .1), v), c = q(u, v + .1), ux = (b[0] - a[0]) / (.1 * f.l), uy = (b[1] - a[1]) / (.1 * f.l), vx = (a[0] - c[0]) / (.1 * h), vy = (a[1] - c[1]) / (.1 * h); g.save(); g.transform(ux, uy, vx, vy, a[0], a[1]); g.scale(1 / PS, 1 / PS); g.font = `900 ${size}px "Arial Narrow", Impact, sans-serif`; g.fillStyle = col; g.fillText(txt, 0, 0); g.globalCompositeOperation = 'destination-out'; g.restore(); };
  const hazard = (v0, v1) => { const n = Math.max(3, Math.round(f.l / .3)); quad(0, v0, 1, v1); g.fillStyle = on ? '#f0c040' : '#8a6a60'; g.fill(); g.fillStyle = ink; for (let k = 0; k < n; k++) { tracePoly(g, [q(k / n, v0), q((k + .5) / n, v0), q((k + 1) / n, v1), q((k + .5) / n, v1)]); g.fill(); } };
  const tears = n => { for (let k = 0; k < n; k++) { const s = q(R(), .35 + R() * .65), L = 20 + R() * 60; dab(g, on ? '#a8542c' : '#5a2440', s[0], s[1] + L / 2, L, 3 + R() * 7, Math.PI / 2, .45, k); } };
  const screws = (u, v) => { const s = q(u, v); g.fillStyle = ink; g.fillRect(s[0] - 1.5, s[1] - 1.5, 3.4, 3.4); g.fillStyle = hi; g.fillRect(s[0] - 1.5, s[1] - 1.5, 1.6, 1.6); };
  if (skin === 'plate') {
    const rows = h > 3 ? 2 : 1, cols = Math.max(1, Math.round(f.l / 2.4));
    for (let r = 1; r < rows; r++) { line(0, .56, 1, .56, 3, ink); line(0, .545, 1, .545, 2, hi, .4); } for (let c = 1; c < cols; c++) { const u = c / cols + (R() - .5) * .04; line(u, 0, u, 1, 2.6, ink); line(u + .006, 0, u + .006, 1, 1.6, hi, .45); for (let k = 0; k < 7; k++) screws(u - .012, (k + .5) / 7); }
    for (let k = 0; k < f.l * .7; k++) { const u = R() * .86, v = .08 + R() * .7, w = .3 / f.l + R() * .5 / f.l, t = .1 + R() * .12; quad(u, v, u + w, v + t); g.fillStyle = rgba(on ? '#a08a68' : '#12123a', .35); g.fill(); line(u, v, u + w, v, 1.6, ink); line(u, v + t, u + w, v + t, 1.6, hi); line(u, v, u, v + t, 1.6, ink); line(u + w, v, u + w, v + t, 1.4, ink); } // access panels
    tears(f.l * 2.2);
    if (kind === 'hull' && f.l > 3 && h > 2.7) { const m = Math.floor(f.l / 2.6); for (let k = 0; k < m; k++) { const u = (k + .5) / m, w = .34 / f.l; quad(u - w, .66, u + w, .8); g.fillStyle = on ? '#5d8c90' : '#0a0c26'; g.fill(); line(u - w, .66, u + w, .66, 3, ink, 0); line(u - w, .8, u + w, .8, 3, ink, 0); line(u - w * .7, .775, u - w * .1, .775, 4, on ? '#e8fff8' : '#3a4a8c', 0); } quad(0, .5, 1, .54); g.fillStyle = on ? 'rgba(232,68,36,.85)' : 'rgba(150,40,62,.85)'; g.fill(); }
    if (kind === 'hull') for (let k = 0; k < 3; k++) { const u = R(), s = q(u, .96); for (let j = 0; j < 3; j++) inkLine(g, [s, [s[0] + (R() - .5) * 30, s[1] + 18 + R() * 30]], 2.4, j ? ink : '#c8452a', R, 0); } // torn cable
    if (kind === 'pylon' && f.l > .6) { hazard(.04, .13); if (!on) { quad(.4, .8, .6, .83); g.fillStyle = '#8fe6f0'; g.fill(); } } if (p.tag && f.l > .9) stencil(p.tag, .09, kind === 'pylon' ? .55 : .2, Math.min(kind === 'pylon' ? 24 : 62, f.l * 17), on ? 'rgba(60,40,60,.8)' : 'rgba(168,176,232,.72)');
  } else if (skin === 'bar') { for (let k = 1; k < Math.max(2, h * 1.6); k++) { const v = k / (h * 1.6); line(0, v, 1, v, 2, ink); screws(.3, v + .05); screws(.7, v + .05); } if (kind === 'cairn') { quad(0, .7, 1, .82); g.fillStyle = '#7ff0ea'; g.fill(); quad(0, .3, 1, .42); g.fillStyle = on ? '#f4502c' : '#b8303a'; g.fill(); } }
  else if (skin === 'lattice') { const m = Math.round(h / 1.3); for (let k = 0; k < m; k++) { const a = k / m, b = (k + 1) / m; tracePoly(g, [q(.24, a + .012), q(.76, a + .012), q(.5, a + (b - a) * .46)]); g.fillStyle = on ? '#8d7a68' : '#0e0c28'; g.fill(); tracePoly(g, [q(.24, b - .008), q(.76, b - .008), q(.5, a + (b - a) * .56)]); g.fill(); line(0, a, 1, a, 3, ink); if (k % 4 === 1) { quad(0, a, 1, b); g.fillStyle = on ? 'rgba(236,84,42,.72)' : 'rgba(140,38,64,.72)'; g.fill(); } } }
  else if (skin === 'cells') { const cu = Math.max(1, Math.round(f.l / .62)), cv = Math.max(1, Math.round(h / .72)); if (f.l > 1) { for (let a = 0; a < cu; a++) for (let b = 0; b < cv; b++) { const r = R(); if (r < .1) { quad(a / cu, b / cv, (a + 1) / cu, (b + 1) / cv); g.fillStyle = on ? '#8a7458' : '#0a0a22'; g.fill(); } else if (r < .42) { tracePoly(g, [q((a + .1) / cu, (b + .9) / cv), q((a + .6) / cu, (b + .9) / cv), q((a + .1) / cu, (b + .35) / cv)]); g.fillStyle = on ? 'rgba(214,240,250,.55)' : 'rgba(70,110,180,.35)'; g.fill(); } } for (let a = 0; a <= cu; a++) line(a / cu, 0, a / cu, 1, a % 4 ? 2 : 4, on ? '#e8e0cc' : '#6a78ac', .08); for (let b = 0; b <= cv; b++) line(0, b / cv, 1, b / cv, 2.4, on ? '#e8e0cc' : '#6a78ac', .08); } for (const v of [.02, .98]) line(0, v, 1, v, 8, on ? '#f4ecd8' : '#5c689c', 0); }
  else if (skin === 'drum') { for (const v of [.3, .62, .92]) { line(0, v, 1, v, 4, ink, 0); line(0, v + .012, 1, v + .012, 2, hi, 0); } if (f.i % 6 === 2) stencil(p.tag || '', .02, .4, 26, on ? 'rgba(60,40,60,.75)' : 'rgba(168,176,232,.7)'); quad(0, .7, 1, .78); g.fillStyle = on ? 'rgba(232,68,36,.8)' : 'rgba(140,40,62,.8)'; g.fill(); tears(1.4); }
  else if (skin === 'rock') { for (let k = 0; k < 2 + f.l * 1.4; k++) { let u = R(), v = R(); const pts = [q(u, v)]; for (let j = 0; j < 4; j++) { u += (R() - .5) * .3 / f.l * 1.6; v += (R() - .6) * .28; pts.push(q(clamp(u), clamp(v))); } inkLine(g, pts, 2.6, ink, R, .25); inkLine(g, pts.map(([x, y]) => [x + 2, y + 1.5]), 1.8, hi, R, .4); }
    for (let k = 1; k < 5; k++) line(0, k / 5 + (R() - .5) * .06, 1, k / 5 + (R() - .5) * .06, 5, rgba(on ? '#b98f5c' : '#241c4c', .5), .4); // strata
    if (lit < .25) for (let k = 0; k < f.l * 9; k++) { const s = q(R(), R() * R() * .5); dab(g, H.leaf[k % 3], s[0], s[1], 8 + R() * 12, 5 + R() * 5, R() * TAU, .8, k); } } // growth on the side that hides
  else if (skin === 'film') { // crumpled sun film stretched on a composite frame
    for (let k = 0; k < f.l * 9; k++) { const u = R(), v = R(), s = q(u, v), a = q(clamp(u + (R() - .5) * .3), clamp(v + (R() - .5) * .3)), b = q(clamp(u + (R() - .5) * .2), clamp(v + (R() - .5) * .3)); tracePoly(g, [s, a, b]); g.fillStyle = rgba(k % 2 ? hi : ink, on ? (k % 2 ? .5 : .1) : (k % 2 ? .16 : .22)); g.fill(); }
    if (f.l > 1) { for (const u of [.33, .67]) line(u, 0, u, 1, 5, on ? '#a8a090' : '#22264e', 0); for (const [a, b, c, d] of [[0, .03, 1, .03], [0, .97, 1, .97], [.015, 0, .015, 1], [.985, 0, .985, 1]]) { line(a, b, c, d, 11, ink, 0); line(a, b, c, d, 6, on ? '#d8d4c4' : '#5560a0', 0); } if (p.mine) { quad(.38, .34, .62, .66); g.fillStyle = on ? '#f4502c' : '#d83c30'; g.fill(); stencil('07', .415, .4, 34, '#fff2dc'); } } }
  else if (skin === 'crate') { const m = Math.max(3, Math.round(f.l * 3.2)); for (let k = 0; k < m; k++) { quad(k / m, .06, (k + .45) / m, .94); g.fillStyle = rgba(on ? '#7a3820' : '#150e2c', .32); g.fill(); line(k / m, .06, k / m, .94, 1.8, hi, .5); } for (const v of [.03, .97]) { line(0, v, 1, v, 9, ink, 0); line(0, v, 1, v, 5, on ? sun[3] : dark[3], 0); } tears(f.l * 2); if (p.tag && f.l > 2) { quad(.08, .3, .5, .72); g.fillStyle = rgba(on ? '#f6ecd6' : '#5a5a94', .8); g.fill(); stencil(p.tag, .1, .4, 40, on ? '#3a2438' : '#120f2c'); } if (kind === 'locker' && f.l > .8) { quad(.36, .4, .64, .66); g.fillStyle = ink; g.fill(); quad(.41, .47, .59, .59); g.fillStyle = p.mine ? '#ff6238' : '#7ff0ea'; g.fill(); } }
}
// ---- cache: repaint a few times a minute as the sun walks, one thing a frame ----
const cache = new Map(), jobs = new Map(), TURN = 60; let until = 0, clock = 0;
export const propsStart = ms => { until = performance.now() + ms; let px = 0; for (const e of cache.values()) px += e.c.width * e.c.height; if (px > 22e6) { const old = [...cache].sort((a, b) => a[1].seen - b[1].seen); for (const [k, e] of old) { if (px < 15e6 || clock - e.seen < 90) break; px -= e.c.width * e.c.height; e.c.width = 0; cache.delete(k); } } /* about 60 to 90 MB of painted walls, no more */ };
export function drawProp(g, p, ppm, project, ang, sh, key = p.id, onScreen = true) {
  const b = Math.round(ang / TAU * TURN) % TURN, s = Math.round(sh * 2), w = p.max ? Math.round((1 - clamp(p.hp / p.max)) * 4) : 0, st = b * 100 + s * 10 + w; let e = cache.get(key); const moved = e && (e.px !== p.x || e.py !== p.y || e.rot !== p.rot);
  if (!e || moved || e.st !== st || jobs.has(key)) { // a repaint is spread over as many frames as it needs; only something brand new on screen is worth a wait
    const now = !e || moved ? onScreen : false; let j = jobs.get(key);
    if (now || performance.now() < until) { if (!j || moved || j.want !== st && now) { j = { it: bake(p, b / TURN * TAU, s / 2, w / 4), want: st }; jobs.set(key, j); } for (;;) { const r = j.it.next(); if (r.done) { e = { ...r.value, st: j.want, px: p.x, py: p.y, rot: p.rot }; cache.set(key, e); jobs.delete(key); break; } if (!now && performance.now() > until) break; } }
  }
  if (!e) return; e.seen = ++clock; if (!onScreen) return; const k = ppm / PS, [x, y] = project(p.x, p.y, 0); g.drawImage(e.c, x + e.x * k, y + e.y * k, e.c.width * k, e.c.height * k);
}
