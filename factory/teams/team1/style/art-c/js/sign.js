// The colony's own signage: stamped enamel over steel, chipped to rust, and funfair bulbs. Owner: okafor.
// press() lights a signed-distance outline with everything stamped into it. Slow (tens of ms), so build once per size and reuse.
const N = (() => { const a = new Float32Array(65536); let s = 7; for (let i = 0; i < 65536; i++) a[i] = (s = s * 16807 % 2147483647) / 2147483647; return a; })();
const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, q = (a, b) => N[(a & 255) + (b & 255) * 256]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - k) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * k; };
export const rr = (x, y, l, t, r, b, c) => { const dx = Math.abs(x - (l + r) / 2) - (r - l) / 2 + c, dy = Math.abs(y - (t + b) / 2) - (b - t) / 2 + c; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - c; };
export const TEAL = [38, 116, 122], CREAM = [222, 224, 212], NAVY = [26, 50, 62], SUN = [232, 172, 44], RED = [206, 66, 38], STEEL = [104, 110, 112];
export function pressSign(w, h, { sdf = (x, y) => rr(x, y, 1, 1, w - 1, h - 1, 7), cut = () => {}, paint = () => TEAL, wear = .5, S = 2, bev = 4 } = {}) {
  const W = w * S | 0, H = h * S | 0, c = document.createElement('canvas'); c.width = W; c.height = H; const k = document.createElement('canvas'); k.width = W; k.height = H;
  const q = k.getContext('2d', { willReadFrequently: true }); q.scale(S, S); q.strokeStyle = q.fillStyle = '#fff'; cut(q); const cd = q.getImageData(0, 0, W, H).data, Z = new Float32Array(W * H), o = c.getContext('2d'), im = o.createImageData(W, H), b = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(1, Math.max(0, -sdf(x / S, y / S) / bev)), i = y * W + x; Z[i] = Math.sqrt(1 - (1 - e) * (1 - e)) * 5 - cd[i * 4 + 3] / 255 * 2.4 + ns(x * .06, y * .06) * .5; }
  const z = (x, y) => Z[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = sdf(x / S, y / S), al = Math.min(1, Math.max(0, .5 - d * S)); if (!al) continue; const i = y * W + x, nx = z(x - 1, y) - z(x + 1, y), ny = z(x, y - 1) - z(x, y + 1), l = 1 / Math.hypot(nx, ny, 1.5);
    const cv = (z(x - 5, y) + z(x + 5, y) + z(x, y - 5) + z(x, y + 5)) / 4 - Z[i], dirt = Math.min(1, Math.max(0, cv * .8)), edge = Math.max(0, 1 + d / 7);
    const rust = Math.min(1, Math.max(0, (ns(x * .045 + 3, y * .045) * .62 + ns(x * .21, y * .21) * .38 + edge * .26 - .98 + wear * .3) * 9)), run = Math.max(0, ns(x * .11, y * .012) - .62) * wear * 1.1;
    const lt = .42 + .8 * Math.max(0, (-nx * .4 - ny * .62 + 1) * l), sp = Math.pow(Math.max(0, (-nx * .36 - ny * .5 + 1.2) * l), 22) * (1 - rust) * 34; let [r, g, u] = paint(x / S, y / S); const g2 = .7 + .6 * ns(x * .3, y * .3);
    r = r * (1 - run) + 126 * run; g = g * (1 - run) + 66 * run; u = u * (1 - run) + 34 * run; r += (112 * g2 - r) * rust; g += (58 * g2 - g) * rust; u += (32 * g2 - u) * rust;
    const m = (1 - dirt * .7) * lt, j = i * 4; b[j] = r * m + sp; b[j + 1] = g * m + sp; b[j + 2] = u * m + sp; b[j + 3] = al * 255;
  }
  o.putImageData(im, 0, 0); return c;
}
export const screw = (q, x, y, r = 3) => { q.lineWidth = 1; q.beginPath(); q.arc(x, y, r, 0, 7); q.stroke(); q.beginPath(); q.moveTo(x - r * .7, y - r * .4); q.lineTo(x + r * .7, y + r * .4); q.stroke(); };
// bulbs: pre-drawn sprites, so a hundred of them cost a hundred drawImage calls and nothing else
const cache = {};
function bulb(col, r) {
  const key = col + r; if (cache[key]) return cache[key]; const c = document.createElement('canvas'), R = r * 4; c.width = c.height = R * 2; const q = c.getContext('2d'); q.translate(R, R);
  if (col === 'off') { q.fillStyle = '#0b1114'; q.beginPath(); q.arc(0, 0, r * 1.12, 0, 7); q.fill(); const g = q.createRadialGradient(-r * .3, -r * .4, 0, 0, 0, r); g.addColorStop(0, '#77807c'); g.addColorStop(.4, '#3b4446'); g.addColorStop(1, '#1b2326'); q.fillStyle = g; q.beginPath(); q.arc(0, 0, r * .92, 0, 7); q.fill(); }
  else { const rgb = { warm: '255,214,140', amber: '255,168,48', red: '255,74,38', cold: '150,214,255' }[col]; let g = q.createRadialGradient(0, 0, r * .4, 0, 0, R); g.addColorStop(0, `rgba(${rgb},.6)`); g.addColorStop(.35, `rgba(${rgb},.18)`); g.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = g; q.fillRect(-R, -R, R * 2, R * 2); g = q.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#fffdf4'); g.addColorStop(.45, `rgb(${rgb})`); g.addColorStop(1, `rgba(${rgb},.75)`); q.fillStyle = g; q.beginPath(); q.arc(0, 0, r, 0, 7); q.fill(); }
  return cache[key] = c;
}
export function drawBulb(c, x, y, r, col, k = 1) { const o = bulb('off', r * 2); c.drawImage(o, x - o.width / 4, y - o.height / 4, o.width / 2, o.height / 2); if (k > .02) { const s = bulb(col, r * 2); c.globalAlpha = Math.min(1, k); c.drawImage(s, x - s.width / 4, y - s.height / 4, s.width / 2, s.height / 2); c.globalAlpha = 1; } }
// a word as bulb positions: [{x,y,n}] inside w by h; n = index of the letter
export function bulbWord(word, w, h, gap, font = '900 100px "Arial Black",Impact,"Arial Narrow",sans-serif') {
  const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); q.font = font; let tw = 0; const ws = [...word].map(ch => { const m = q.measureText(ch).width + 5; tw += m; return m; });
  const sx = w / tw, sy = h / 76; c.width = w; c.height = h; const out = []; let x = 0;
  [...word].forEach((ch, n) => { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, h); q.setTransform(sx, 0, 0, sy, 0, 0); q.font = font; q.fillStyle = '#fff'; q.fillText(ch, x, 74); const d = q.getImageData(0, 0, w, h).data; for (let y = gap / 2; y < h; y += gap) for (let X = gap / 2; X < w; X += gap) if (d[((y | 0) * w + (X | 0)) * 4 + 3] > 120) out.push({ x: X, y, n }); x += ws[n]; });
  return out;
}
