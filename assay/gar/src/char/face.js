// The drawn face. An anime-inspired face is a sculpted head with its features drawn on it: the
// eye shapes, the lash line, the brows and the line of the mouth are designed as shapes, per
// character, and laid on the skin. Two layers: the eye itself (white and gold-leaf iris, which
// slides with the gaze behind the lids), and over it the line work.
import * as THREE from 'three';
import { FACE } from './anatomy.js';

const D2R = Math.PI / 180;
// the face's drawn layer, per expression: 1024 square on a desk, 512 on a phone, where six named people painted at
// 1024 (a line layer and a mask for each face they wear) were enough to make the browser drop the page
let N = 1024;
export const setFaceRes = (n) => { N = n; };

const bez = (p0, c1, c2, p3, t) => {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p0[0] + b * c1[0] + c * c2[0] + d * p3[0], a * p0[1] + b * c1[1] + c * c2[1] + d * p3[1]];
};

// Eye geometry in head-local units, for one side (k = +1 is the character's left, +x).
export function eyeShape(f, k, yl = (y) => y) {
  const es = f.eyeSize ?? 1, W = 0.0185 * es, H = 0.0116 * es * Math.pow((f.lidOpen ?? 0.7) / 0.7, 0.8);
  const cx = k * FACE.eyeX * (f.eyeSpacing ?? 1), cy = yl(FACE.eyeY), tilt = (f.eyeTilt ?? 0) * D2R;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  // (u across from the inner corner to the outer, v up) to head-local x, y
  const at = (u, v) => { const X = u * W, Y = v * H; return [cx + k * (X * ct - Y * st), cy + X * st + Y * ct]; };
  const sharp = f.eyeSharp ?? 0.5;           // 0 round and open, 1 narrow and angular
  const up = [[-1, -0.2], [-0.62, 0.95 - sharp * 0.2], [0.15, 1.15 - sharp * 0.12], [1, 0.3 + sharp * 0.12]];
  const ll = f.lowLid ?? 1;                  // below 1 the lower lid rises (a squint)
  const lo = [[1, 0.3 + sharp * 0.12], [0.74, (-0.72 + sharp * 0.1) * ll], [-0.3, (-0.95 + sharp * 0.12) * ll], [-1, -0.2]];
  const upper = (t) => at(...bez(...up, t)), lower = (t) => at(...bez(...lo, t));
  const irisR = 0.0106 * es * ((f.irisSize ?? 0.55) / 0.55);
  return { W, H, cx, cy, k, at, upper, lower, irisR, iris: at(0.0, 0.13) };
}

// Paint the line layer and the eye-opening mask for a character, wearing expression x (see expression.js):
//   brow (lift), browIn (the inner ends: + worried, - hard), knit (drawn together), browL / browR (one side),
//   lid (how open, 0 shut), low (the lower lid: below 1 rises), smile (the corners), asym (one corner only),
//   open (the mouth, in head units), teeth ('top' | 'both'), wide, crease (between the brows), strain (under the eyes)
export function faceTextures(def, yl = (y) => y, x = {}) {
  const f = { ...def.face, lidOpen: (def.face.lidOpen ?? 0.7) * Math.max(0.02, x.lid ?? 1), lowLid: x.low ?? 1 };
  const shut = (x.lid ?? 1) < 0.12;
  const mk = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
  // the opening is a soft shape and is sampled at half the line work's size
  const line = mk(N), mask = mk(N / 2);
  const g = line.getContext('2d'), m = mask.getContext('2d'); m.scale(0.5, 0.5);
  const X = (x) => (x - FACE.x0) / FACE.span * N, Y = (y) => (1 - (y - FACE.y0) / FACE.span) * N, px = (v) => v / FACE.span * N;
  const path = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1])))); if (close) c.closePath(); };
  m.fillStyle = '#000'; m.fillRect(0, 0, N, N);
  const open0 = (def.face.lidOpen ?? 0.7);
  const skin = new THREE.Color(def.skin), ink = new THREE.Color(f.lashCol || '#1d1411');
  const shade = skin.clone().multiply(new THREE.Color(0.62, 0.4, 0.36));        // the skin's own shadow colour, for creases
  const css = (c, a = 1) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
  const cs = (c) => new THREE.Color(c).convertLinearToSRGB();   // THREE colours are linear; the canvas is sRGB
  const inkS = css(cs(ink)), shadeS = (a) => css(cs(shade), a);

  // blush: warmth in the cheeks, the nose and the ears is what stops skin reading as plastic
  for (const k of [-1, 1]) {
    const bx = X(k * 0.039), by = Y(yl(0.058)), r = px(0.024);
    const gr = g.createRadialGradient(bx, by, 0, bx, by, r);
    gr.addColorStop(0, 'rgba(226,104,84,0.14)'); gr.addColorStop(0.6, 'rgba(226,104,84,0.055)'); gr.addColorStop(1, 'rgba(226,104,84,0)');
    g.fillStyle = gr; g.fillRect(bx - r, by - r, r * 2, r * 2);
  }
  { const bx = X(0), by = Y(yl(FACE.noseY)), r = px(0.011); const gr = g.createRadialGradient(bx, by, 0, bx, by, r); gr.addColorStop(0, 'rgba(226,104,84,0.07)'); gr.addColorStop(1, 'rgba(226,104,84,0)'); g.fillStyle = gr; g.fillRect(bx - r, by - r, r * 2, r * 2); }

  for (const k of [-1, 1]) {
    const e = eyeShape(f, k, yl), n = 40;
    const U = [], L = [];
    for (let i = 0; i <= n; i++) { U.push(e.upper(i / n)); L.push(e.lower(i / n)); }
    if (shut) {
      // shut: the lid comes down to a single heavy line along where the lower lid was, curved down
      const e0 = eyeShape({ ...def.face, lidOpen: open0 }, k, yl), C = [];
      for (let i = 0; i <= n; i++) { const u = i / n, p = e0.at(-1 + 2 * u, -0.2 - 0.32 * Math.sin(Math.PI * u)); C.push(p); }
      g.lineCap = 'round'; g.lineJoin = 'round';
      path(g, C, false); g.strokeStyle = inkS; g.lineWidth = px(e0.H * 0.2 * (f.lash ?? 1)); g.stroke();
      const cr2 = []; for (let i = 3; i <= n - 6; i++) { const u = i / n; cr2.push(e0.at(-1 + 2 * u, 0.55 + 0.25 * Math.sin(Math.PI * u))); }
      path(g, cr2, false); g.strokeStyle = shadeS(0.55); g.lineWidth = px(e0.H * 0.07); g.stroke();
    }
    // the opening
    if (!shut) { path(m, [...U, ...L]); m.fillStyle = '#fff'; m.fill(); }
    if (!shut) {
    // the lid's shadow across the top of the eye: this is what seats the eye under the lid
    g.save(); path(g, [...U, ...L]); g.clip();
    const top = Y(e.cy + e.H), gr = g.createLinearGradient(0, top, 0, top + px(e.H * 1.15));
    gr.addColorStop(0, 'rgba(46,24,22,0.62)'); gr.addColorStop(0.45, 'rgba(60,30,28,0.3)'); gr.addColorStop(1, 'rgba(60,30,28,0)');
    g.fillStyle = gr; g.fillRect(X(e.cx) - px(e.W * 1.6), top - 4, px(e.W * 3.2), px(e.H * 1.4));
    // the corners fall into shade
    for (const u of [-1, 1]) { const c = e.at(u, 0.05), r = px(e.W * 0.55), cg = g.createRadialGradient(X(c[0]), Y(c[1]), 0, X(c[0]), Y(c[1]), r); cg.addColorStop(0, 'rgba(120,60,50,0.34)'); cg.addColorStop(1, 'rgba(120,60,50,0)'); g.fillStyle = cg; g.fillRect(X(c[0]) - r, Y(c[1]) - r, 2 * r, 2 * r); }
    g.restore();
    // the upper lash line: a designed shape, thin at the inner corner, heavy over the iris, winged
    const lash = f.lash ?? 1, th = (t) => e.H * (0.07 + 0.3 * Math.pow(Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.6), 1.3)) * lash;
    const outer = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = U[Math.max(0, i - 1)], b = U[Math.min(n, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      if (ny < 0) { nx = -nx; ny = -ny; }
      outer.push([U[i][0] + nx * th(t), U[i][1] + ny * th(t)]);
    }
    const wing = e.at(1.3, 0.62 + (f.eyeSharp ?? 0.5) * 0.1);
    path(g, [...U, e.at(1.06, 0.26), wing, ...outer.reverse()]); g.fillStyle = inkS; g.fill();
    // lower lid: a fine line under the outer half, and the faintest rim along the rest
    g.lineCap = 'round'; g.lineJoin = 'round';
    path(g, L.slice(0, Math.round(n * 0.46)), false); g.strokeStyle = css(cs(ink), 0.85); g.lineWidth = px(e.H * 0.09 * lash); g.stroke();
    path(g, L.slice(Math.round(n * 0.4)), false); g.strokeStyle = shadeS(0.5); g.lineWidth = px(e.H * 0.06); g.stroke();
    // the fold above the lid
    const cr = [];
    for (let i = Math.round(n * 0.1); i <= Math.round(n * 0.86); i++) { const t = i / n, q = bez([-1, 0.25], [-0.6, 1.5], [0.2, 1.62], [1.05, 0.78], t); cr.push(e.at(q[0], q[1])); }
    path(g, cr, false); g.strokeStyle = shadeS(0.6); g.lineWidth = px(e.H * 0.07); g.stroke();
    }
    // strain: short creases under the eye
    if (x.strain) for (const v of [-0.95, -1.35]) { const P2 = []; for (let i = 0; i <= 8; i++) { const u = -0.1 + 0.9 * i / 8; P2.push(e.at(u, v - 0.18 * Math.sin(Math.PI * i / 8))); } path(g, P2, false); g.strokeStyle = shadeS(0.45 * x.strain); g.lineWidth = px(e.H * 0.06); g.stroke(); }
    // brow: a brush stroke, heavy at the head, a point at the tail
    const asym = k > 0 ? (f.browAsym ?? 0) * 0.0005 : 0, lift = (f.brow ?? 0) + asym + (x.brow || 0) + (k > 0 ? x.browL || 0 : x.browR || 0);
    const bIn = x.browIn || 0, knit = x.knit || 0;
    const eb = eyeShape({ ...def.face, lidOpen: open0 }, k, yl);   // brows sit where the eye is at rest, not where the lid has gone
    const bw = (t) => (0.0054 * Math.pow(1 - t, 0.75) * Math.min(1, 0.45 + t * 5) + 0.0003) * (f.browThick ?? 1);
    const top2 = [], bot2 = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, xx = eb.cx + k * (-0.0195 + knit * 0.0026 * (1 - t) + t * 0.045) * (f.eyeSize ?? 1);
      const y = eb.cy + eb.H * 1.0 + 0.0082 + bIn * Math.pow(1 - t, 1.6) + (x.browOut || 0) * Math.pow(t, 1.4) + Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) * 0.0042 * (f.browArch ?? 1) * (x.arch ?? 1) + lift + (t - 0.4) * 0.004 * (f.browAngle ?? 1) - Math.max(0, t - 0.62) ** 2 * 0.03;
      top2.push([xx, y + bw(t) * 0.55]); bot2.push([xx, y - bw(t) * 0.45]);
    }
    path(g, [...top2, ...bot2.reverse()]); g.fillStyle = css(cs(new THREE.Color(f.browCol || def.hair.color).multiplyScalar(0.68))); g.fill();
    // the crease between drawn brows: one short line each side of the nose's bridge
    if (x.crease) { const cy0 = eb.cy + eb.H + 0.004 + bIn * 0.6, cx0 = k * 0.0052; path(g, [[cx0, cy0 - 0.0016], [cx0 + k * 0.0012, cy0 + 0.0048]], false); g.strokeStyle = shadeS(0.5 * x.crease); g.lineWidth = px(0.0008); g.lineCap = 'round'; g.stroke(); }
  }
  // the mouth: one line with weight in the middle; a short shadow under the lower lip. Open, it is a shape:
  // the dark inside, the teeth (the top row, or both rows clenched), the lip line over it.
  {
    const mw = 0.0168 * (f.mouth ?? 1) * (x.wide ?? 1), my = yl(FACE.mouthY), curve = (f.smile ?? 0.15) + (x.smile || 0), n = 28, op = x.open || 0, as = x.asym || 0;
    const cy = (u) => my + u * u * 0.0011 * curve * 4 + as * Math.max(0, u) ** 2 * 0.0042 - 0.0006 * Math.cos(u * Math.PI) * (1 - Math.abs(u));
    const lipC = css(cs(new THREE.Color(def.lip || '#a8705c').multiplyScalar(0.3)));
    if (op > 0.0004) {
      // the shape of the open mouth: a crescent (the lips parted), a grimace (wide, square, teeth together)
      // or a shout (taller than it is wide at the middle)
      const sh = x.shape || 'crescent';
      const T = sh === 'rect' ? (u) => 0.45 * (1 - u ** 6) : sh === 'oval' ? (u) => 0.34 * Math.pow(1 - u * u, 0.8) : (u) => 0.12 * (1 - u * u);
      const B = sh === 'rect' ? (u) => 0.55 * (1 - u ** 6) : sh === 'oval' ? (u) => 0.66 * Math.pow(1 - u * u, x.jaw ? 0.74 : 0.6) : (u) => Math.pow(1 - u * u, 0.7);
      const top = [], bot = [];
      for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, y = cy(u); top.push([u * mw, y + op * T(u)]); bot.push([u * mw, y - op * B(u)]); }
      const shape = [...top, ...bot.slice().reverse()];
      path(g, shape); g.fillStyle = 'rgba(40,14,12,0.95)'; g.fill();
      g.save(); path(g, shape); g.clip();
      if (op > 0.008) {   /* wide open, there is a tongue in it */
        const ty = my - op * 0.62, tg = g.createRadialGradient(X(0), Y(ty), 0, X(0), Y(ty), px(mw * 0.62)); tg.addColorStop(0, 'rgba(168,74,66,0.95)'); tg.addColorStop(0.65, 'rgba(140,56,52,0.8)'); tg.addColorStop(1, 'rgba(110,40,38,0)');
        g.save(); g.translate(X(0), Y(ty)); g.scale(1, op * 0.42 / (mw * 0.62)); g.translate(-X(0), -Y(ty)); g.fillStyle = tg; g.fillRect(X(-mw), Y(ty) - px(mw), px(mw * 2), px(mw * 2)); g.restore();
      }
      const tooth = 'rgba(236,226,210,0.97)', band = Math.min(op * (sh === 'rect' ? 0.5 : 0.3), 0.0026);
      const strip = (edge, dir) => { const P2 = []; for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n; P2.push([edge[i][0], edge[i][1]]); } for (let i = n; i >= 0; i--) { const u = -1 + 2 * i / n; P2.push([edge[i][0], edge[i][1] + dir * band * (1 - u ** 8)]); } path(g, P2); g.fillStyle = tooth; g.fill(); };
      if (x.teeth === 'top' || x.teeth === 'both') strip(top, -1);
      if (x.teeth === 'both') strip(bot, 1);
      if (x.teeth === 'both' && sh === 'rect') { const mid = []; for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n; mid.push([u * mw, cy(u) - op * 0.05]); } path(g, mid, false); g.strokeStyle = 'rgba(90,50,44,0.75)'; g.lineWidth = px(0.0006); g.stroke(); }
      g.restore();
      g.lineJoin = 'round'; path(g, top, false); g.strokeStyle = lipC; g.lineWidth = px(0.0011); g.stroke();
      path(g, bot, false); g.strokeStyle = shadeS(0.6); g.lineWidth = px(0.0008); g.stroke();
    } else {
      const top = [], bot = [];
      for (let i = 0; i <= n; i++) {
        const u = -1 + 2 * i / n, y = cy(u), w = 0.00055 * Math.pow(1 - u * u, 0.5) + 0.00012;
        top.push([u * mw, y + w]); bot.push([u * mw, y - w]);
      }
      path(g, [...top, ...bot.reverse()]); g.fillStyle = lipC; g.fill();
    }
    // the lips themselves: a little of their own colour, the upper in shade with its bow, the lower fuller and catching the light
    {
      const L0 = f.lips ?? 1, tint = cs(new THREE.Color(def.lip || '#a8705c')), up = [], dn = [], T = op * 0.3, B = op * 0.62;
      for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, e2 = Math.pow(1 - u * u, 0.8), y = cy(u); up.push([u * mw, y + T * e2 + 0.0043 * L0 * e2 * (1 - 0.24 * Math.exp(-((u / 0.13) ** 2)))]); dn.push([u * mw * 0.92, y - B * e2 - 0.0056 * L0 * Math.pow(1 - u * u, 0.9)]); }
      const midU = [], midD = []; for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, e2 = Math.pow(1 - u * u, 0.8), y = cy(u); midU.push([u * mw, y + T * e2]); midD.push([u * mw * 0.97, y - B * e2]); }
      const deep = tint.clone().multiply(new THREE.Color(0.8, 0.66, 0.66));
      g.save(); g.filter = `blur(${Math.max(0.6, px(0.0007))}px)`;
      path(g, [...up, ...midU.slice().reverse()]); g.fillStyle = css(deep, 0.5); g.fill(); path(g, [...dn, ...midD.slice().reverse()]); g.fillStyle = css(tint, 0.46); g.fill();
      g.filter = `blur(${Math.max(0.8, px(0.0011))}px)`; g.fillStyle = 'rgba(255,236,224,0.26)'; g.beginPath(); g.ellipse(X(0.0012), Y(my - B - 0.0029 * L0), px(mw * 0.36), px(0.00105 * L0), 0, 0, 7); g.fill();
      // the groove under the nose
      const gy = (my + yl(FACE.noseY)) / 2 - 0.0008; g.fillStyle = shadeS(0.2); g.beginPath(); g.ellipse(X(0), Y(gy), px(0.0016), px(0.0042), 0, 0, 7); g.fill(); g.restore();
    }
    const ly = my - 0.0105 - op * 0.8, lg = g.createRadialGradient(X(0), Y(ly), 0, X(0), Y(ly), px(0.0085));
    lg.addColorStop(0, shadeS(0.42)); lg.addColorStop(1, shadeS(0));
    g.save(); g.translate(X(0), Y(ly)); g.scale(1, 0.32); g.translate(-X(0), -Y(ly)); g.fillStyle = lg; g.fillRect(X(-0.01), Y(ly) - px(0.01), px(0.02), px(0.02)); g.restore();
    // the corners of the mouth: two small tucks, which is where its expression lives
    for (const k of [-1, 1]) {
      const ccx = X(k * mw * 1.02), ccy = Y(cy(k)), r = px(0.0019 * (1 + Math.abs(x.smile || 0) * 0.6)), cg = g.createRadialGradient(ccx, ccy, 0, ccx, ccy, r);
      cg.addColorStop(0, shadeS(0.7)); cg.addColorStop(1, shadeS(0)); g.fillStyle = cg; g.fillRect(ccx - r, ccy - r, 2 * r, 2 * r);
    }
  }
  // the years, drawn: a few lines where a face folds, and no more (age 0..1)
  if (f.age) {
    const A = f.age, ln = (pts, a, w) => { const n = pts.length - 1; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; g.beginPath(); g.moveTo(X(pts[i][0]), Y(pts[i][1])); g.lineTo(X(pts[i + 1][0]), Y(pts[i + 1][1])); g.strokeStyle = shadeS(a); g.lineWidth = px(w * (0.25 + 0.75 * Math.sin(Math.PI * t))); g.stroke(); } };
    const curve = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, m = 1 - t; return [m * m * a[0] + 2 * m * t * c[0] + t * t * b[0], m * m * a[1] + 2 * m * t * c[1] + t * t * b[1]]; });
    g.lineCap = 'round';
    for (const k of [-1, 1]) {
      const e = eyeShape({ ...def.face, lidOpen: open0 }, k, yl), my = yl(FACE.mouthY), ny = yl(FACE.noseY), mw = 0.0168 * (f.mouth ?? 1);
      // from the wing of the nose past the corner of the mouth
      ln(curve([k * 0.0115, ny - 0.001], [k * 0.021, ny - 0.009], [k * (mw + 0.0065), my - 0.003 - 0.004 * A]), 0.3 + 0.35 * A, 0.0013);
      // under the eye: the pouch, and a second line when he is old
      ln(curve(e.at(-0.75, -1.0), e.at(0.05, -2.0), e.at(0.85, -1.05)), 0.22 + 0.36 * A, 0.001);
      if (A > 0.6) ln(curve(e.at(-0.3, -1.75), e.at(0.3, -2.5), e.at(1.0, -1.6)), 0.3 * A, 0.0008);
      // the corner of the eye, from squinting at gauges
      const cr = A > 0.6 ? 3 : 2;
      for (let i = 0; i < cr; i++) { const d = (i - (cr - 1) / 2), p = e.at(1.38, 0.1 + d * 0.5), q = e.at(1.86, 0.0 + d * 1.15); ln(curve(p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.0008], q, 8), 0.24 + 0.3 * A, 0.0008); }
      // the corner of the mouth, let down a little
      if (A > 0.4) ln(curve([k * (mw + 0.001), my - 0.0015], [k * (mw + 0.0035), my - 0.006], [k * (mw + 0.0022), my - 0.0105], 8), 0.36 * A, 0.0009);
    }
    // the brow: one line, then two, then three
    for (let i = 0; i < Math.ceil(A * 3); i++) { const y = 0.1172 + i * 0.0046, w = 0.026 - i * 0.004, dx = (i % 2 ? 1 : -1) * 0.003; ln(curve([-w + dx, y - 0.0012], [dx, y + 0.0016], [w + dx, y - 0.0012], 18), 0.2 + 0.24 * A, 0.0009); }
  }
  // freckles: over the nose and the tops of the cheeks, the same ones every time
  if (f.freckles) {
    let r = 7919 + (def.hair.seed || 1) * 31; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, fc = cs(skin.clone().multiply(new THREE.Color(0.66, 0.42, 0.3)));
    for (let i = 0; i < 64; i++) {
      const u = (rnd() + rnd() + rnd()) / 1.5 - 1, x1 = u * 0.05, y1 = yl(0.0635 - Math.abs(u) * 0.003 + (rnd() + rnd() - 1) * 0.0125), s1 = 0.0006 + rnd() * 0.0008;
      g.beginPath(); g.ellipse(X(x1), Y(y1), px(s1), px(s1 * 0.85), 0, 0, 7); g.fillStyle = css(fc, (0.42 + 0.45 * rnd()) * f.freckles); g.fill();
    }
  }
  // an old cut, healed pale: [x0, y0, x1, y1] on the face
  if (f.cut) { const [a, b, c, d] = f.cut, pale = cs(skin.clone().lerp(new THREE.Color('#f4d8c8'), 0.55)); g.lineCap = 'round'; path(g, [[a, yl(b)], [(a + c) / 2 + 0.0008, (yl(b) + yl(d)) / 2], [c, yl(d)]], false); g.strokeStyle = shadeS(0.4); g.lineWidth = px(0.002); g.stroke(); g.strokeStyle = css(pale, 0.95); g.lineWidth = px(0.0012); g.stroke(); }
  // under the tip of the nose: one short drawn shadow, which is all an anime nose needs from the front
  {
    const ny = yl(FACE.noseY) - 0.0072, w = 0.0062 * (f.nose ?? 1) * (f.noseW ?? 1), pts = [];
    for (let i = 0; i <= 16; i++) { const u = -1 + 2 * i / 16; pts.push([u * w, ny - 0.0011 * (1 - u * u)]); }
    g.lineCap = 'round'; path(g, pts, false); g.strokeStyle = shadeS(0.5); g.lineWidth = px(0.0011); g.stroke();
  }
  // the nostrils: two small soft marks under the tip
  for (const k of [-1, 1]) {
    const nx = X(k * 0.0046 * (f.noseW ?? 1)), ny = Y(yl(FACE.noseY) - 0.0062), r = px(0.0026), ng = g.createRadialGradient(nx, ny, 0, nx, ny, r);
    ng.addColorStop(0, shadeS(0.75)); ng.addColorStop(1, shadeS(0)); g.save(); g.translate(nx, ny); g.scale(1, 0.6); g.translate(-nx, -ny); g.fillStyle = ng; g.fillRect(nx - r, ny - r, 2 * r, 2 * r); g.restore();
  }
  const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { line: tex(line, true), mask: tex(mask, false) };
}

// A patch of the head's surface over a rectangle of the face (head-local x0..x1, y0..y1),
// as a mesh in head-joint space. surf(x, y) gives the surface z and normal there, or null.
export function facePatch(rect, nx, ny, surf, s, uvOf, uv1Of, lift = 0.0004) {
  const [x0, y0, x1, y1] = rect, P = [], Nn = [], UV = [], UV1 = [], I = [], id = new Int32Array((nx + 1) * (ny + 1)).fill(-1);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + (x1 - x0) * i / nx, y = y0 + (y1 - y0) * j / ny, h = surf(x, y);
    if (!h) continue;
    id[j * (nx + 1) + i] = P.length / 3;
    P.push((x + h.n[0] * lift) * s, (y + h.n[1] * lift) * s, (h.z + h.n[2] * lift) * s); Nn.push(...h.n);
    UV.push(...uvOf(x, y)); if (uv1Of) UV1.push(...uv1Of(x, y));
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = id[j * (nx + 1) + i], b = id[j * (nx + 1) + i + 1], c = id[(j + 1) * (nx + 1) + i], d = id[(j + 1) * (nx + 1) + i + 1];
    if (a < 0 || b < 0 || c < 0 || d < 0) continue;
    I.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  if (uv1Of) g.setAttribute('uv1', new THREE.Float32BufferAttribute(UV1, 2));
  g.setAttribute('ao', new THREE.Float32BufferAttribute(new Array(P.length / 3).fill(1), 1));
  g.setIndex(I);
  return g;
}
export const faceUV = (x, y) => [(x - FACE.x0) / FACE.span, (y - FACE.y0) / FACE.span];
