/**
 * What the district is made of: painted surface layers (one texture array shared by every wall, roof,
 * plank and pane), the paving, and the materials that read them.
 *
 * City vertices carry: uv in metres, aCol (sRGB tint), aMat = (layer, roughness, metalness, prop id or
 * mover id) and aFx = (window-light slot, light through it, sway, decline code). See kit.js.
 *
 * Decline codes: 0 always there, 1..127 disappears as the hundred days pass, 128..255 appears.
 */
import * as THREE from 'three';
import { STILL_VERT } from '../still/glsl.js';
import { lens, LENS_FRAG, FIXED_ID } from './lens.js';
import { makeRng } from '../../core/rng.js';

export const MAX_PROPS = 192, MAX_MOVERS = 40, MAX_GLOW = 32;

/** Texture layers. Colours are multipliers around NEUTRAL, so one brick layer serves every brick colour. */
export const L = { PAINT: 0, PLASTER: 1, ASHLAR: 2, RUBBLE: 3, BRICK: 4, PLANK: 5, WOOD: 6, SLATE: 7, TILE: 8, CLOTH: 9, ENGRAVED: 10, PANE: 11, SHOP: 12, SIGN: 13, PAPER: 14, DIAL: 15 };
const LAYERS = 16, S = 512;
// metres covered by one repeat (0: the uv is already 0..1 over the picture)
const TILE = [1.5, 3, 2.4, 2.2, 1.6, 1.6, 1.6, 2, 1.8, 0.6, 1, 0, 0, 0, 0, 0];
const BUMP = [0.2, 0.5, 1.4, 1.9, 1.3, 1.1, 0.6, 1.8, 2.2, 0.5, 1.1, 0, 0, 0, 0, 0]; // cm of relief
const WEATHER = [0, 1, 0.8, 0.8, 0.8, 0.3, 0.1, 0.35, 0.35, 0, 0, 0, 0, 0, 0, 0];
export const SIGNS = ['The Slack Spring', 'Gearwright Hall', 'The Mender', 'Hall of Records', 'Watch House', 'Lantern House', 'Closed by Order', 'Eastgate'];

const N = 188; // sRGB value that multiplies by about one
const grey = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;

/** Tileable value-noise field, four octaves, 0..1. */
function noiseField(size, cells, rng) {
  const out = new Float32Array(size * size);
  let amp = 0.5, tot = 0;
  for (let o = 0, c = cells; o < 4; o++, c *= 2, amp *= 0.55) {
    const g = new Float32Array(c * c); for (let i = 0; i < g.length; i++) g[i] = rng.next();
    tot += amp;
    const xi = new Int32Array(size), xf = new Float32Array(size);
    for (let i = 0; i < size; i++) { const f = (i * c) / size; xi[i] = f | 0; const u = f - xi[i]; xf[i] = u * u * (3 - 2 * u); }
    for (let y = 0; y < size; y++) {
      const a = xi[y] * c, b = ((xi[y] + 1) % c) * c, v = xf[y];
      for (let x = 0; x < size; x++) {
        const i = xi[x], j = (i + 1) % c, u = xf[x];
        const p = g[a + i] + (g[a + j] - g[a + i]) * u, q = g[b + i] + (g[b + j] - g[b + i]) * u;
        out[y * size + x] += amp * (p + (q - p) * v);
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}

function canvas(w, h = w) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return c.getContext('2d', { willReadFrequently: true });
}
/** Draw something at (x, y) and again wherever it wraps around the tile. */
function wrap(size, x, y, r, fn) {
  for (const ox of x < r ? [0, size] : x > size - r ? [0, -size] : [0]) for (const oy of y < r ? [0, size] : y > size - r ? [0, -size] : [0]) fn(x + ox, y + oy);
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

/* ---------------------------------------------------------------- painted layers */

/** Each painter gets the colour canvas, the height canvas (0 low, 255 high) and a rng; returns noise amounts [colour, height]. */
const PAINT = {
  [L.PAINT](g, h, r) {
    for (let i = 0; i < 260; i++) { g.fillStyle = grey(r.next() < 0.5 ? 150 : 225, 0.07); g.fillRect(r.next() * S, r.next() * S, 20 + r.next() * 90, 1 + r.next() * 2); }
    return [0.14, 0.3];
  },
  [L.PLASTER](g, h, r) {
    // limewash laid on with a wide brush, crossing strokes, warm over cool; a few hairline cracks
    g.lineCap = h.lineCap = 'round';
    for (let i = 0; i < 340; i++) {
      const x = r.next() * S, y = r.next() * S, l = r.range(26, 74), a = (r.next() < 0.6 ? 0.5 : -1.0) + r.range(-0.35, 0.35), w = r.range(5, 15), t = r.next(), light = r.next() < 0.55, bend = r.range(-9, 9), dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2;
      const col = light ? (t < 0.5 ? '236,226,204' : '222,224,220') : t < 0.5 ? '160,148,140' : '172,152,126';
      wrap(S, x, y, 60, (X, Y) => { for (let q = 0; q < 3; q++) { const o = (q - 1) * w * 0.34; for (const [c, st] of [[g, `rgba(${col},${0.075 + 0.05 * (q === 1)})`], [h, grey(light ? 205 : 80, 0.13)]]) { c.strokeStyle = st; c.lineWidth = w * (q === 1 ? 0.5 : 0.34); c.beginPath(); c.moveTo(X - dx - dy / l * o * 2, Y - dy + dx / l * o * 2); c.quadraticCurveTo(X + bend - dy / l * o * 2, Y - bend + dx / l * o * 2, X + dx - dy / l * o * 2, Y + dy + dx / l * o * 2); c.stroke(); } } });
    }
    for (let i = 0; i < 6; i++) {
      let x = r.range(40, S - 40), y = r.range(40, S - 40); g.strokeStyle = 'rgba(70,56,48,0.4)'; h.strokeStyle = grey(0, 0.7); g.lineWidth = h.lineWidth = 1.2; g.beginPath(); h.beginPath(); g.moveTo(x, y); h.moveTo(x, y);
      for (let k = 0; k < 7; k++) { x += r.range(-11, 11); y += r.range(4, 12); g.lineTo(x, y); h.lineTo(x, y); } g.stroke(); h.stroke();
    }
    return [0.07, 0.3];
  },
  [L.ASHLAR](g, h, r) {
    g.fillStyle = 'rgb(136,129,120)'; g.fillRect(0, 0, S, S); h.fillStyle = grey(70); h.fillRect(0, 0, S, S);
    const rows = 7, H = S / rows;
    for (let j = 0; j < rows; j++) {
      let x = (j % 2) * 55 + r.range(-12, 12); const x0 = x;
      while (x < x0 + S - 5) {
        let w = r.range(80, 140); if (x + w > x0 + S - 60) w = x0 + S - x;
        const v = N + r.range(-20, 16), t = r.range(-5, 5);
        for (const o of [0, -S, S]) {
          g.fillStyle = `rgb(${v + 4 + t},${v},${v - 5 - t})`; rr(g, x + o + 1.5, j * H + 1.5, w - 3, H - 3, 4);
          g.fillStyle = grey(240, 0.18); g.fillRect(x + o + 4, j * H + 2, w - 8, 3); g.fillStyle = grey(60, 0.16); g.fillRect(x + o + 4, j * H + H - 6, w - 8, 4);
          h.fillStyle = grey(140); rr(h, x + o + 2, j * H + 2, w - 4, H - 4, 5); h.fillStyle = grey(205 + t * 4); rr(h, x + o + 6, j * H + 6, w - 12, H - 12, 5);
        }
        x += w;
      }
    }
    return [0.2, 0.25];
  },
  [L.RUBBLE](g, h, r) {
    g.fillStyle = 'rgb(134,125,113)'; g.fillRect(0, 0, S, S); h.fillStyle = grey(60); h.fillRect(0, 0, S, S);
    const rows = 9, H = S / rows;
    for (let j = 0; j < rows; j++) {
      let x = r.range(-40, 0); const x0 = x;
      while (x < x0 + S - 5) {
        let w = r.range(40, 92); if (x + w > x0 + S - 34) w = x0 + S - x;
        const v = N + r.range(-26, 14), t = r.range(-9, 11), dy = r.range(-3, 3), hh = H - r.range(3, 7);
        for (const o of [0, S]) {
          const X = x + o + 2, Y = j * H + 2 + dy;
          g.fillStyle = `rgb(${v + 6 + t},${v},${v - 7 - t})`; rr(g, X, Y, w - 4, hh, 11); g.fillStyle = grey(245, 0.14); rr(g, X + 4, Y + 2, w - 14, hh * 0.35, 8);
          for (let q = 0; q < 12; q++) { const u = q / 11; h.fillStyle = grey(70 + 135 * Math.sqrt(u * (2 - u)) + t); rr(h, X + q, Y + q, w - 4 - q * 2, hh - q * 2, 11 - q * 0.5); } // a smooth shoulder: a few big steps show as rings under a lamp
        }
        x += w;
      }
    }
    return [0.2, 0.3];
  },
  [L.BRICK](g, h, r) {
    g.fillStyle = 'rgb(204,190,172)'; g.fillRect(0, 0, S, S); h.fillStyle = grey(50); h.fillRect(0, 0, S, S);
    const rows = 20, cols = 6, H = S / rows, W = S / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * W + (j % 2) * W / 2, y = j * H, v = N + r.range(-22, 12), t = r.range(-8, 8), burnt = r.next() < 0.06 ? 0.7 : 1;
      wrap(S, x, y, W, (X, Y) => {
        g.fillStyle = `rgb(${(v + 6 + t) * burnt},${(v - 2) * burnt},${(v - 4 - t) * burnt})`; rr(g, X + 2, Y + 2, W - 4, H - 4, 3);
        g.fillStyle = grey(250, 0.13); g.fillRect(X + 4, Y + 2.5, W - 9, 3); g.fillStyle = grey(30, 0.14); g.fillRect(X + 4, Y + H - 6, W - 9, 3);
        h.fillStyle = grey(190 + t); rr(h, X + 2, Y + 2, W - 4, H - 4, 3);
      });
    }
    return [0.13, 0.35];
  },
  [L.PLANK](g, h, r) { // vertical boards
    const n = 8, W = S / n;
    for (let i = 0; i < n; i++) {
      const v = N + r.range(-22, 14); g.fillStyle = `rgb(${v + 4},${v},${v - 5})`; g.fillRect(i * W, 0, W, S);
      grain(g, h, r, i * W, 0, W, S, true);
      const cut = r.range(0, S); g.fillStyle = grey(50, 0.8); g.fillRect(i * W, cut, W, 2.5); h.fillStyle = grey(20); h.fillRect(i * W, cut, W, 3);
      g.fillStyle = grey(40, 0.85); g.fillRect(i * W - 1.5, 0, 3.5, S); h.fillStyle = grey(0); h.fillRect(i * W - 2, 0, 4, S);
      g.fillStyle = grey(245, 0.13); g.fillRect(i * W + 2, 0, 2.5, S);
      for (const y of [cut + 9, cut - 9]) for (const x of [0.25, 0.75]) { g.fillStyle = grey(50, 0.7); g.beginPath(); g.arc(i * W + W * x, y, 2.2, 0, 7); g.fill(); }
    }
    return [0.14, 0.2];
  },
  [L.WOOD](g, h, r) { grain(g, h, r, 0, 0, S, S, false, 260); return [0.18, 0.2]; }, // grain along u
  [L.SLATE](g, h, r) {
    // graded slates with a slightly pointed lower edge; v grows up the slope
    const rows = 11, cols = 9, H = S / rows, W = S / cols;
    h.fillStyle = grey(60); h.fillRect(0, 0, S, S);
    for (let j = -1; j < rows + 1; j++) for (let i = -1; i < cols + 1; i++) {
      const q = makeRng(((j + rows) % rows) * 97 + ((i + cols) % cols) * 13 + 5), x = i * W + (((j + rows) % 2)) * W / 2, y = j * H, v = N + q.range(-34, 24), t = q.range(-9, 9), d = q.range(0, 5);
      const path = (c, o) => { c.beginPath(); c.moveTo(x + 1.5 + o, y - 4); c.lineTo(x + W - 1.5 - o, y - 4); c.lineTo(x + W - 1.5 - o, y + H * 0.82 + d - o); c.lineTo(x + W / 2, y + H + 3 + d - o); c.lineTo(x + 1.5 + o, y + H * 0.82 + d - o); c.closePath(); };
      g.save(); path(g, 0); g.shadowColor = 'rgba(20,20,30,0.8)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = `rgb(${v - 2 + t},${v},${v + 5 - t})`; g.fill(); g.restore();
      const gr = h.createLinearGradient(0, y, 0, y + H + 6); gr.addColorStop(0, grey(70)); gr.addColorStop(1, grey(225 + t * 2)); h.fillStyle = gr; path(h, 0); h.fill();
    }
    return [0.24, 0.2];
  },
  [L.TILE](g, h, r) {
    // half-round pantiles
    const rows = 7, cols = 9, H = S / rows, W = S / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * W, y = j * H, v = N + r.range(-26, 22), t = r.range(-10, 14), k = 0.5;
      const gr = g.createLinearGradient(x, 0, x + W, 0), hr = h.createLinearGradient(x, 0, x + W, 0);
      for (let s = 0; s <= 8; s++) { const u = s / 8, b = Math.sin(u * Math.PI); gr.addColorStop(u, `rgb(${(v + t) * (k + 0.5 * b)},${v * (k + 0.5 * b)},${(v - t) * (k + 0.5 * b)})`); hr.addColorStop(u, grey(20 + 200 * b)); }
      g.fillStyle = gr; g.fillRect(x, y, W + 0.5, H); h.fillStyle = hr; h.fillRect(x, y, W + 0.5, H);
      g.fillStyle = grey(20, 0.5); g.fillRect(x, y + H - 4, W, 4); g.fillStyle = grey(255, 0.12); g.fillRect(x + W * 0.25, y + H - 10, W * 0.5, 5);
      const lap = h.createLinearGradient(0, y, 0, y + H); lap.addColorStop(0, 'rgba(0,0,0,0.45)'); lap.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = lap; h.fillRect(x, y, W, H);
    }
    return [0.26, 0.15];
  },
  [L.CLOTH](g, h) {
    for (let i = 0; i < S; i += 8) { g.fillStyle = grey(140, 0.16); g.fillRect(i, 0, 3, S); g.fillRect(0, i, S, 3); h.fillStyle = grey(210, 0.35); h.fillRect(i, 0, 4, S); h.fillStyle = grey(30, 0.35); h.fillRect(0, i, S, 4); }
    return [0.08, 0.1];
  },
  [L.ENGRAVED](g, h, r) {
    // chased metal: a scrolling band between beaded borders, on a stippled field
    const cut = (fn, w) => { g.strokeStyle = 'rgba(52,34,14,0.75)'; g.lineWidth = w; fn(g); h.strokeStyle = grey(10); h.lineWidth = w + 1; fn(h); g.save(); g.translate(0, 1.6); g.strokeStyle = 'rgba(255,240,200,0.28)'; g.lineWidth = w * 0.5; fn(g); g.restore(); };
    for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(60,40,16,0.22)'; const x = r.next() * S, y = r.next() * S; g.fillRect(x, y, 2, 2); h.fillStyle = grey(60, 0.6); h.fillRect(x, y, 2, 2); }
    for (const y of [14, 30, 226, 242, 270, 286, 482, 498]) cut((c) => { c.beginPath(); c.moveTo(0, y); c.lineTo(S, y); c.stroke(); }, 2.5);
    for (const y of [22, 234, 278, 490]) for (let x = 8; x < S; x += 16) { g.fillStyle = 'rgba(255,244,214,0.5)'; g.beginPath(); g.arc(x, y - 0.8, 3.6, 0, 7); g.fill(); h.fillStyle = grey(250); h.beginPath(); h.arc(x, y, 4, 0, 7); h.fill(); }
    for (let i = 0; i < 4; i++) for (const o of [-S, 0, S]) {
      const x = i * 128 + 64 + o, up = i % 2 ? 1 : -1;
      cut((c) => { c.beginPath(); c.moveTo(x - 64, 128 + up * 50); c.bezierCurveTo(x - 30, 128 + up * 50, x - 30, 128 - up * 50, x + 8, 128 - up * 44); c.stroke(); }, 4);
      cut((c) => { c.beginPath(); for (let a = 0; a < 11; a += 0.25) c.lineTo(x + 8 + Math.cos(a * up - 1.57 * up) * (42 - a * 3.6), 128 + Math.sin(a * up - 1.57 * up) * (42 - a * 3.6) * 1); c.stroke(); }, 3.4);
      for (let k = 0; k < 4; k++) cut((c) => { c.beginPath(); c.ellipse(x - 40 + k * 7, 128 + up * (58 - k * 22), 12, 5, up * (0.5 + k * 0.5), 0, 7); c.stroke(); }, 2.2);
      // lower band: numerals and minute ticks
      cut((c) => { for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(x - 64 + k * 16, 292); c.lineTo(x - 64 + k * 16, k % 4 ? 304 : 316); c.stroke(); } }, 2);
      cut((c) => { c.beginPath(); c.moveTo(x - 64, 400); c.lineTo(x, 330); c.lineTo(x + 64, 400); c.lineTo(x, 470); c.closePath(); c.stroke(); c.beginPath(); c.arc(x, 400, 30, 0, 7); c.stroke(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * 8, 400 + Math.sin(a) * 8); c.lineTo(x + Math.cos(a) * 26, 400 + Math.sin(a) * 26); c.stroke(); } }, 2.8);
    }
    return [0.12, 0.1];
  },
  /** Window panes, 2 x 2 rooms. Alpha is how much lamplight comes through at night. */
  [L.PANE](g, h, r) {
    const c = S / 2;
    for (let k = 0; k < 4; k++) {
      const x = (k % 2) * c, y = (k >> 1) * c;
      g.save(); g.beginPath(); g.rect(x, y, c, c); g.clip(); h.save(); h.beginPath(); h.rect(x, y, c, c); h.clip();
      const gr = g.createLinearGradient(x, y, x + c * 0.7, y + c); gr.addColorStop(0, '#6f8596'); gr.addColorStop(0.35, '#38485a'); gr.addColorStop(0.36, '#2c3846'); gr.addColorStop(1, '#3d4a58');
      g.fillStyle = gr; g.fillRect(x, y, c, c);
      const gl = h.createRadialGradient(x + c * 0.5, y + c * 0.4, 10, x + c * 0.5, y + c * 0.5, c * 0.75); gl.addColorStop(0, grey(235)); gl.addColorStop(1, grey(120)); h.fillStyle = gl; h.fillRect(x, y, c, c);
      const cloth = (pts, col, fold) => { for (const [q, f] of [[g, col], [h, grey(205)]]) { q.fillStyle = f; q.beginPath(); pts.forEach(([a, b], i) => (i ? q.lineTo(x + a * c, y + b * c) : q.moveTo(x + a * c, y + b * c))); q.fill(); } for (const f of fold) { g.fillStyle = 'rgba(40,30,30,0.22)'; g.fillRect(x + f * c, y, c * 0.022, c); h.fillStyle = grey(110, 0.4); h.fillRect(x + f * c, y, c * 0.022, c); } };
      if (k === 0) { cloth([[0, 0], [0.3, 0], [0.24, 0.5], [0.1, 1], [0, 1]], '#b9a184', [0.06, 0.13]); cloth([[1, 0], [0.7, 0], [0.76, 0.5], [0.9, 1], [1, 1]], '#b9a184', [0.84, 0.92]); }
      if (k === 1) { cloth([[0, 0.5], [1, 0.5], [1, 1], [0, 1]], '#cfc8b8', [0.12, 0.3, 0.5, 0.7, 0.88]); g.fillStyle = '#a99'; h.fillStyle = grey(40); h.fillRect(x, y + c * 0.49, c, 5); }
      if (k === 2) { cloth([[0, 0], [1, 0], [1, 0.36], [0, 0.36]], '#8a6a58', [0.25, 0.5, 0.75]); for (const q of [g, h]) { q.fillStyle = q === g ? '#4d6b45' : grey(20); for (let i = 0; i < 16; i++) { q.beginPath(); q.ellipse(x + c * (0.5 + r.range(-0.14, 0.14)), y + c * (0.76 + r.range(-0.12, 0.05)), 14, 6, r.next() * 3, 0, 7); q.fill(); } q.fillStyle = q === g ? '#96583c' : grey(12); q.fillRect(x + c * 0.42, y + c * 0.82, c * 0.16, c * 0.18); } }
      if (k === 3) { cloth([[0, 0], [0.2, 0], [0.14, 1], [0, 1]], '#6d8a88', [0.05, 0.1]); cloth([[1, 0], [0.8, 0], [0.86, 1], [1, 1]], '#6d8a88', [0.88, 0.94]); for (const q of [g, h]) { q.fillStyle = q === g ? '#241d1a' : grey(30); q.fillRect(x + c * 0.3, y + c * 0.55, c * 0.4, 5); for (let i = 0; i < 11; i++) { q.fillStyle = q === g ? `hsl(${i * 47},30%,34%)` : grey(40 + (i % 3) * 20); q.fillRect(x + c * (0.31 + i * 0.034), y + c * (0.4 + (i % 4) * 0.02), c * 0.028, c * 0.15); } } }
      g.fillStyle = 'rgba(225,238,248,0.16)'; g.beginPath(); g.moveTo(x + c * 0.1, y + c); g.lineTo(x + c * 0.55, y); g.lineTo(x + c * 0.78, y); g.lineTo(x + c * 0.33, y + c); g.fill();
      g.restore(); h.restore();
    }
    return [0, 0];
  },
  /** Shop windows, 2 x 2: clocks and tools, jars and limbs, books, tankards. */
  [L.SHOP](g, h, r) {
    const c = S / 2;
    for (let k = 0; k < 4; k++) {
      const x = (k % 2) * c, y = (k >> 1) * c;
      g.save(); g.translate(x, y); h.save(); h.translate(x, y);
      const gr = g.createLinearGradient(0, 0, 0, c); gr.addColorStop(0, '#4a4038'); gr.addColorStop(1, '#2c2521'); g.fillStyle = gr; g.fillRect(0, 0, c, c);
      const gl = h.createLinearGradient(0, 0, 0, c); gl.addColorStop(0, grey(235)); gl.addColorStop(1, grey(120)); h.fillStyle = gl; h.fillRect(0, 0, c, c);
      const both = (col, lum, fn) => { g.fillStyle = col; fn(g); h.fillStyle = grey(lum); fn(h); };
      for (const sy of [0.36, 0.68, 0.97]) {
        const Y = sy * c;
        both('#8a6240', 60, (q) => q.fillRect(0, Y, c, 7));
        let X = 6;
        while (X < c - 26) {
          const w = r.range(16, 30), hh = r.range(30, 62), hue = r.range(0, 360);
          if (k === 0) { if (r.next() < 0.6) { both('#c79a4e', 120, (q) => { q.beginPath(); q.arc(X + w / 2, Y - w / 2 - 1, w / 2, 0, 7); q.fill(); }); both('#f0e6d0', 210, (q) => { q.beginPath(); q.arc(X + w / 2, Y - w / 2 - 1, w / 2 - 4, 0, 7); q.fill(); }); both('#2a211b', 20, (q) => { q.fillRect(X + w / 2 - 1, Y - w / 2 - 9, 2, 9); q.fillRect(X + w / 2, Y - w / 2 - 2, 7, 2); }); } else both('#7d6a58', 50, (q) => { q.fillRect(X + w / 2 - 2, Y - hh, 5, hh); q.fillRect(X + 2, Y - hh, w - 4, 10); }); }
          if (k === 1) { if (r.next() < 0.7) { both(`hsl(${r.pick([30, 95, 180, 12])},45%,52%)`, 190, (q) => { q.beginPath(); q.roundRect(X, Y - hh * 0.8, w * 0.8, hh * 0.8, 5); q.fill(); }); both('#d8ccb8', 100, (q) => q.fillRect(X + w * 0.2, Y - hh * 0.8 - 7, w * 0.4, 8)); both('#efe6d4', 210, (q) => q.fillRect(X + 2, Y - hh * 0.5, w * 0.8 - 4, 12)); } else both('#e9e2d6', 170, (q) => { q.beginPath(); q.roundRect(X + 3, Y - 58, 10, 58, 5); q.fill(); for (let f = 0; f < 4; f++) { q.beginPath(); q.roundRect(X + f * 5, Y - 72 + (f % 2) * 3, 4, 20, 2); q.fill(); } }); }
          if (k === 2) { both(`hsl(${hue},32%,38%)`, 70 + (hue % 60), (q) => q.fillRect(X, Y - hh, 9, hh)); both('#c9a24e', 90, (q) => q.fillRect(X, Y - hh + 8, 9, 3)); X += 10 - w - 3; }
          if (k === 3) { both(r.next() < 0.5 ? '#b98a4a' : '#8fa39a', 130, (q) => { q.beginPath(); q.roundRect(X, Y - 26, w * 0.7, 26, 4); q.fill(); }); g.strokeStyle = '#b98a4a'; g.lineWidth = 3; g.beginPath(); g.arc(X + w * 0.75, Y - 14, 7, -1.4, 1.4); g.stroke(); }
          X += w + 3;
        }
      }
      g.fillStyle = 'rgba(225,238,248,0.12)'; g.beginPath(); g.moveTo(0, c * 0.9); g.lineTo(c * 0.6, 0); g.lineTo(c * 0.85, 0); g.lineTo(c * 0.2, c); g.lineTo(0, c); g.fill();
      g.restore(); h.restore();
    }
    return [0, 0];
  },
  /** Painted boards, one row each. */
  [L.SIGN](g, h) {
    const H = S / 8, back = ['#23382e', '#3a2a20', '#dfe4dc', '#3b3448', '#4a1e22', '#2a3550', '#d8c9a8', '#4a4f57'], ink = ['#e8c67e', '#e2b568', '#2f5f58', '#e6cf9a', '#ead9b0', '#f3cf7a', '#8c2a20', '#e6d6b0'];
    SIGNS.forEach((t, i) => {
      const y = i * H; g.fillStyle = back[i]; g.fillRect(0, y, S, H);
      g.strokeStyle = ink[i]; g.lineWidth = 2.5; g.strokeRect(6, y + 6, S - 12, H - 12); g.lineWidth = 1; g.strokeRect(11, y + 11, S - 22, H - 22);
      g.fillStyle = ink[i]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 700 ${i === 6 ? 32 : 37}px Georgia, 'Times New Roman', serif`; g.fillText(i === 6 ? 'CLOSED · BY ORDER' : t, S / 2, y + H / 2 + 2, S - 60);
      for (const x of [26, S - 26]) { g.beginPath(); g.arc(x, y + H / 2, 6, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y + H / 2, 2.4, 0, 7); g.fill(); }
      h.fillStyle = grey(0); h.fillRect(0, y, S, H);
    });
    return [0.07, 0];
  },
  /** Notices and posters, 4 x 4. */
  [L.PAPER](g, h, r) {
    const c = S / 4, heads = ['LOST', 'WIND WELL', 'BALL', 'NOTICE', 'WANTED', 'OIL', 'CONCERT', 'BEWARE', 'TO LET', 'KEYS CUT', 'MARKET', 'BY ORDER', 'RATIONS', 'VIGIL', 'REPAIRS', 'HOPE'];
    for (let k = 0; k < 16; k++) {
      const x = (k % 4) * c, y = (k >> 2) * c; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, c, c); g.clip();
      const pal = [['#efe5cf', '#3a2a22'], ['#d9b25e', '#4a2018'], ['#c9d3c4', '#24403a'], ['#e6cfc0', '#7a2a22']][k % 4]; g.fillStyle = pal[0]; g.fillRect(0, 0, c, c);
      g.fillStyle = pal[1]; g.font = '700 19px Georgia, serif'; g.textAlign = 'center'; g.fillText(heads[k], c / 2, 24, c - 14); g.fillRect(12, 30, c - 24, 2);
      if (k % 3 === 0) { g.beginPath(); for (let a = 0; a < 24; a++) { const q = (a / 24) * Math.PI * 2, R = a % 2 ? 24 : 18; g.lineTo(c / 2 + Math.cos(q) * R, 66 + Math.sin(q) * R); } g.fill(); g.fillStyle = pal[0]; g.beginPath(); g.arc(c / 2, 66, 8, 0, 7); g.fill(); }
      else if (k % 3 === 1) { g.lineWidth = 3; g.strokeStyle = pal[1]; g.beginPath(); for (let a = 0; a < 18; a += 0.2) g.lineTo(c / 2 + Math.cos(a) * a * 1.4, 66 + Math.sin(a) * a * 1.4); g.stroke(); }
      else for (let l = 0; l < 4; l++) g.fillRect(16, 44 + l * 12, c - 32 - (l % 2) * 18, 4);
      for (let l = 0; l < 2; l++) g.fillRect(18, 104 + l * 9, c - 36 - l * 20, 3);
      g.fillStyle = 'rgba(80,60,40,0.12)'; g.fillRect(0, c * 0.49, c, 2); g.fillRect(c * 0.49, 0, 2, c);
      g.restore();
    }
    h.fillStyle = grey(0); h.fillRect(0, 0, S, S);
    return [0.14, 0];
  },
  /** Dials, 2 x 2: the reserve gauge, a town clock, a sundial, a carved open book. */
  [L.DIAL](g, h) {
    const c = S / 2; h.fillStyle = grey(150); h.fillRect(0, 0, S, S);
    const face = (x, y, col) => { g.save(); g.translate(x + c / 2, y + c / 2); g.fillStyle = col; g.fillRect(-c / 2, -c / 2, c, c); };
    face(0, 0, '#efe5cf'); // gauge
    for (let i = 0; i <= 50; i++) { const a = Math.PI * (0.75 + 1.5 * i / 50); g.save(); g.rotate(a); g.fillStyle = i < 10 ? '#a8321f' : '#2a211b'; const big = i % 5 === 0; g.fillRect(big ? 88 : 98, big ? -2.4 : -1.2, big ? 26 : 14, big ? 4.8 : 2.4); g.restore(); }
    g.strokeStyle = '#a8321f'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 117, Math.PI * 0.75, Math.PI * 1.05); g.stroke(); g.strokeStyle = '#2a211b'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 121, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
    g.fillStyle = '#2a211b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 25px Georgia, serif'; for (let i = 0; i <= 10; i += 2) { const a = Math.PI * (0.75 + 1.5 * i / 10); g.fillText(String(i * 10), Math.cos(a) * 68, Math.sin(a) * 68); }
    g.font = 'italic 700 17px Georgia, serif'; g.fillText('days of wind', 0, 88); g.restore();
    face(c, 0, '#ece1c8'); // clock
    g.strokeStyle = '#2a211b'; g.lineWidth = 3; for (const R of [120, 84]) { g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); }
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { g.save(); g.rotate((i / 12) * Math.PI * 2); g.fillStyle = '#2a211b'; g.font = '700 27px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, -101); g.restore(); });
    g.fillStyle = '#c79a4e'; for (let i = 0; i < 12; i++) { g.save(); g.rotate((i / 12) * Math.PI * 2); g.beginPath(); g.moveTo(0, -76); g.lineTo(9, -18); g.lineTo(-9, -18); g.fill(); g.restore(); } g.restore();
    face(0, c, '#d6a85c'); // sundial
    g.fillStyle = '#efdcb0'; g.beginPath(); g.arc(0, -40, 112, 0, Math.PI); g.fill(); g.strokeStyle = '#6a3524'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, -40, 82, 0, Math.PI); g.stroke();
    g.fillStyle = '#6a3524'; ['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'I', 'II', 'III', 'IV', 'V', 'VI'].forEach((t, i) => { const a = Math.PI - (i / 12) * Math.PI; g.save(); g.rotate(0); g.lineWidth = 1.6; g.beginPath(); g.moveTo(Math.cos(a) * 16, -40 + Math.sin(a) * 16); g.lineTo(Math.cos(a) * 82, -40 + Math.sin(a) * 82); g.stroke(); g.font = '700 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (i && i < 12) g.fillText(t, Math.cos(a) * 97, -40 + Math.sin(a) * 97); g.restore(); });
    g.beginPath(); for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, R = i % 2 ? 26 : 15; g.lineTo(Math.cos(a) * R, -84 + Math.sin(a) * R); } g.fill();
    g.font = 'italic 700 19px Georgia, serif'; g.textAlign = 'center'; g.fillText('I count only the bright hours', 0, 100, c - 24); g.restore();
    face(c, c, '#c9bda6'); // carved book
    g.strokeStyle = '#6c604e'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(s * 50, -78, s * 100, -52); g.lineTo(s * 100, 46); g.quadraticCurveTo(s * 50, 22, 0, 52); g.closePath(); g.fillStyle = '#e2d8c2'; g.fill(); g.stroke(); g.lineWidth = 2.6; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(s * 14, -30 + k * 15); g.quadraticCurveTo(s * 50, -50 + k * 15, s * 86, -34 + k * 15); g.stroke(); } g.lineWidth = 5; } g.restore();
    return [0.1, 0];
  },
};

function grain(g, h, r, x, y, w, ht, vertical, n = 34) {
  g.save(); h.save(); for (const c of [g, h]) { c.beginPath(); c.rect(x, y, w, ht); c.clip(); }
  for (let i = 0; i < n; i++) {
    const p = r.next(), a = r.range(0.1, 0.34), lw = r.range(0.6, 2.2), wob = r.range(-5, 5), dark = r.next() < 0.7;
    for (const c of [g, h]) {
      c.strokeStyle = c === g ? (dark ? `rgba(84,60,42,${a * 0.75})` : `rgba(240,225,200,${a * 0.5})`) : grey(dark ? 20 : 220, a); c.lineWidth = lw; c.beginPath();
      if (vertical) { const X = x + p * w; c.moveTo(X, y); c.bezierCurveTo(X + wob, y + ht * 0.33, X - wob, y + ht * 0.66, X, y + ht); } else { const Y = y + p * ht; c.moveTo(x, Y); c.bezierCurveTo(x + w * 0.33, Y + wob, x + w * 0.66, Y - wob, x + w, Y); }
      c.stroke();
    }
  }
  for (let i = 0; i < Math.ceil(n / 40); i++) { const X = x + w * r.range(0.25, 0.75), Y = y + ht * r.range(0.1, 0.9); for (let k = 4; k > 0; k--) { g.fillStyle = `rgba(56,32,18,${0.2})`; g.beginPath(); g.ellipse(X, Y, k * (vertical ? 1.8 : 3.6), k * (vertical ? 3.6 : 1.8), 0, 0, 7); g.fill(); } }
  g.restore(); h.restore();
}

/** Combine a colour canvas and a height canvas into RGBA bytes, mottled by the noise field. */
function bake(out, at, size, g, h, noise, [nc, nh]) {
  const a = g.getImageData(0, 0, size, size).data, b = h.getImageData(0, 0, size, size).data;
  for (let i = 0, p = at; i < size * size; i++, p += 4) {
    const n = (noise[i] - 0.5) * 2, k = 1 + n * nc, j = i * 4;
    const R = a[j] * k, G = a[j + 1] * k, B = a[j + 2] * k, A = b[j] + n * nh * 90;
    out[p] = R > 255 ? 255 : R; out[p + 1] = G > 255 ? 255 : G; out[p + 2] = B > 255 ? 255 : B; out[p + 3] = A < 0 ? 0 : A > 255 ? 255 : A;
  }
}
/** Paving needs one lookup per pixel: brightness, warmth and the slope of the stone, packed in four bytes. */
function bakePaving(out, at, size, g, h, noise, [nc, nh]) {
  const a = g.getImageData(0, 0, size, size).data, b = h.getImageData(0, 0, size, size).data, H = new Float32Array(size * size), M = size - 1;
  for (let i = 0; i < H.length; i++) H[i] = b[i * 4] + (noise[i] - 0.5) * nh * 180;
  for (let y = 0, i = 0, p = at; y < size; y++) for (let x = 0; x < size; x++, i++, p += 4) {
    const j = i * 4, k = 1 + (noise[i] - 0.5) * 2 * nc, L = (y * size), up = ((y + 1) & M) * size, dn = ((y - 1) & M) * size;
    out[p] = Math.min(255, a[j + 1] * k); out[p + 1] = Math.max(0, Math.min(255, 128 + (a[j] - a[j + 2]) * 2));
    out[p + 2] = Math.max(0, Math.min(255, 128 + (H[L + ((x - 1) & M)] - H[L + ((x + 1) & M)]) * 0.5)); out[p + 3] = Math.max(0, Math.min(255, 128 + (H[dn + x] - H[up + x]) * 0.5));
  }
}
function arrayTex(data, size, layers, colorSpace = THREE.SRGBColorSpace) {
  const t = new THREE.DataArrayTexture(data, size, size, layers);
  t.colorSpace = colorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

let surfaceMade = null, pavingMade = null; // painted once; the loading screen asks for them one at a time
export function surfaceTexture() { return (surfaceMade ||= paintSurfaces()); }
export function pavingTexture() { return (pavingMade ||= paintPaving()); }
function paintSurfaces() {
  const r = makeRng(77), noise = noiseField(S, 5, r), out = new Uint8Array(S * S * 4 * LAYERS);
  const g = canvas(S), h = canvas(S);
  for (let i = 0; i < LAYERS; i++) {
    for (const c of [g, h]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
    g.fillStyle = grey(N); g.fillRect(0, 0, S, S); h.fillStyle = grey(128); h.fillRect(0, 0, S, S);
    const amount = PAINT[i](g, h, makeRng(500 + i));
    // canvas rows run down, texture rows run up
    bake(out, i * S * S * 4, S, flip(g), flip(h), noise, amount);
  }
  return arrayTex(out, S, LAYERS);
}
let flipA = null;
function flip(c) {
  const s = c.canvas.width;
  if (!flipA || flipA.canvas.width !== s) flipA = canvas(s);
  flipA.setTransform(1, 0, 0, -1, 0, s); flipA.drawImage(c.canvas, 0, 0);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(flipA.canvas, 0, 0);
  return c;
}

/* ---------------------------------------------------------------- paving */

const PS = 1024, PAVE_M = 4; // pixels, metres
/** Three pavings, 4 m to a repeat: setts laid in arcs, setts in rows, and big worn flagstones. */
function paintPaving() {
  const r = makeRng(31), noise = noiseField(PS, 8, r), out = new Uint8Array(PS * PS * 4 * 3), g = canvas(PS), h = canvas(PS), m = PS / PAVE_M;
  const base = () => { for (const c of [g, h]) { c.setTransform(1, 0, 0, 1, 0, 0); c.shadowColor = 'transparent'; } g.fillStyle = '#6b6259'; g.fillRect(0, 0, PS, PS); h.fillStyle = grey(30); h.fillRect(0, 0, PS, PS); };
  const stone = (x, y, w, d, a) => {
    const v = 176 + r.gauss() * 17, t = r.gauss() * 5, bx = w / 2, by = d / 2, sk = r.range(-1, 1);
    wrap(PS, x, y, 40, (X, Y) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      for (const c of [g, h]) c.setTransform(ca, sa, -sa, ca, X, Y);
      g.fillStyle = `rgb(${v + 5 + t},${v},${v - 7 - t})`; rr(g, -bx, -by, w, d, 5);
      g.fillStyle = `rgba(255,246,230,0.16)`; rr(g, -bx + 3, -by + 2, w - 7, d * 0.42, 4);
      g.fillStyle = `rgba(48,38,34,0.13)`; rr(g, -bx + 1, by - 6, w - 2, 5, 3);
      for (let q = 0; q < 3; q++) { h.fillStyle = grey(110 + q * 50 + sk * 16); rr(h, -bx + q * 2.4, -by + q * 2.4, w - q * 4.8, d - q * 4.8, 6 - q); }
    });
  };
  base();
  { // arcs: four columns of segment paving
    const cols = 4, cw = PS / cols, step = PS / 34, R = cw * 0.72;
    for (let c = 0; c < cols; c++) for (let k = 0; k < 34; k++) {
      const half = Math.asin(cw / 2 / R), n = 9;
      for (let i = 0; i < n; i++) {
        const a = -half + ((i + 0.5) / n) * half * 2 + r.range(-0.008, 0.008);
        stone((c + 0.5) * cw + Math.sin(a) * R, (((k * step - Math.cos(a) * R + R) % PS) + PS) % PS, (2 * half * R) / n - 3.4 + r.range(-2, 1), step - 3.6 + r.range(-2, 1), a + r.range(-0.04, 0.04));
      }
    }
  }
  bakePaving(out, 0, PS, flip(g), flip(h), noise, [0.22, 0.3]);
  base();
  { const rows = 26, step = PS / rows; for (let j = 0; j < rows; j++) { let x = r.range(0, 30); const x0 = x; while (x < x0 + PS - 4) { let w = r.range(34, 60); if (x + w > x0 + PS - 28) w = x0 + PS - x; stone((x + w / 2) % PS, (j + 0.5) * step, w - 4, step - 4 + r.range(-2, 0), r.range(-0.02, 0.02)); x += w; } } }
  bakePaving(out, PS * PS * 4, PS, flip(g), flip(h), noise, [0.22, 0.3]);
  base();
  { const rows = 6, step = PS / rows; for (let j = 0; j < rows; j++) { let x = r.range(0, 120); const x0 = x; while (x < x0 + PS - 4) { let w = r.range(170, 300); if (x + w > x0 + PS - 130) w = x0 + PS - x; const v = 178 + r.range(-24, 14), t = r.range(-6, 6), X0 = x; for (const o of [0, -PS]) { g.fillStyle = `rgb(${v + 5 + t},${v},${v - 7})`; rr(g, X0 + o + 2, j * step + 2, w - 4, step - 4, 7); g.fillStyle = 'rgba(255,248,235,0.12)'; rr(g, X0 + o + 10, j * step + 8, w - 26, step * 0.4, 20); for (let q = 0; q < 3; q++) { h.fillStyle = grey(110 + q * 45); rr(h, X0 + o + 2 + q * 3, j * step + 2 + q * 3, w - 4 - q * 6, step - 4 - q * 6, 8); } } x += w; } } }
  bakePaving(out, PS * PS * 8, PS, flip(g), flip(h), noise, [0.24, 0.35]);
  return arrayTex(out, PS, 3, THREE.NoColorSpace);
}
export { canvas, noiseField };

/* ---------------------------------------------------------------- shaders */

/** Uniforms shared by every district material (one object, so one write reaches them all). */
export const shared = {
  uTime: { value: 0 }, uDecline: { value: 0 }, uWind: { value: 0.5 }, uAge: { value: 0 },
  uGlow: { value: new Float32Array(MAX_GLOW) }, uFade: { value: new Float32Array(MAX_PROPS).fill(1) },
  uMove: { value: Array.from({ length: MAX_MOVERS }, () => new THREE.Matrix4()) }, ...lens,
};
/** Desktop fades through the multisampling (a smooth ghost: whole quarters are flat, a little dither carries it between them); phones, without it, dither whole pixels. */
export const SOFT_FADE = !matchMedia('(pointer: coarse)').matches;
export const COVER = (v) => (SOFT_FADE ? `diffuseColor.a = ${v} > 0.995 ? 1.0 : clamp(${v} + 0.01 + (${DITHER} - 0.5) * 0.25 * smoothstep(0.02, 0.2, abs(${v} * 4.0 - floor(${v} * 4.0 + 0.5))), 0.0, 1.0);` : '');
export const DITHER = 'fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))';
const arr = (a) => `float[${a.length}](${a.map((x) => x.toFixed(4)).join(',')})`;

/** Decline and wind, shared by the lit pass and the shadow pass. */
const VERT_PARS = `
attribute vec4 aFx;
uniform float uTime, uDecline, uWind; ${STILL_VERT}
bool gone(float c) { return c > 127.5 ? uDecline < (c - 128.0) / 127.0 : c > 0.5 && uDecline >= (c - 1.0) / 126.0; }
vec3 breeze(vec3 p, float amount) {
  float clock = amount > 0.0 && stopped(p.xz) ? 41.0 : uTime; // a flag keeps the shape it had
  float t = clock * 1.7 + p.x * 0.55 + p.z * 0.4;
  float g = 0.65 + 0.35 * sin(clock * 0.37 + p.x * 0.09);
  return vec3(sin(t) + 0.45 * sin(t * 2.7 + p.y * 3.0), 0.3 * sin(t * 1.9 + p.x), cos(t * 0.83 + p.y)) * amount * uWind * g;
}`;
const VERT_END = `
  transformed += breeze(transformed, aFx.z * 0.0016);
  if (gone(aFx.w)) transformed = vec3(0.0, -50.0, 0.0);`;

/** The district's one material. fade: props can dither out; move: parts follow uMove (their prop id is the mover). */
export function cityMaterial(surf, { fade = false, move = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, alphaToCoverage: fade && SOFT_FADE });
  m.defines = { ...m.defines, LHD_TROD: '(abs(vRM.x - 0.9647) < 0.0016 ? 0.92 : 0.0)', ...(fade ? { CITY_FADE: '' } : {}), ...(move ? { CITY_MOVE: '' } : {}) };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, { uSurf: { value: surf } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aCol, aMat; ${VERT_PARS}
varying vec3 vCol; varying vec3 vCityUv; varying vec2 vRM; varying vec3 vCityPos; varying vec3 vCityN; varying float vLit;
uniform vec4 uGlow[${MAX_GLOW / 4}];
#ifdef CITY_FADE
uniform vec4 uFade[${MAX_PROPS / 4}]; varying float vFade;
#endif
#ifdef CITY_MOVE
uniform mat4 uMove[${MAX_MOVERS}];
#endif
const float TILE[${LAYERS}] = ${arr(TILE.map((t) => (t ? 1 / t : 1)))};`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
#ifdef CITY_MOVE
  mat4 mv = uMove[int(aMat.w + 0.5)]; objectNormal = mat3(mv) * objectNormal;
#endif
  vCityN = objectNormal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef CITY_MOVE
  transformed = (mv * vec4(transformed, 1.0)).xyz;
#endif
  ${VERT_END}
  vCol = pow(aCol.rgb, vec3(2.2)); vRM = aMat.yz / 255.0;
  int ly = int(aMat.x + 0.5); vCityUv = vec3(uv * TILE[ly], float(ly)); vCityPos = transformed;
  { int gi = int(aFx.x + 0.5); vLit = aFx.y / 255.0 * uGlow[gi / 4][gi % 4]; }
#ifdef CITY_FADE
  { int fi = int(aMat.w + 0.5); vFade = fi == ${FIXED_ID} ? 2.0 : uFade[fi / 4][fi % 4]; } // 2: point by point (lens.js)
#endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;
varying vec3 vCol; varying vec3 vCityUv; varying vec2 vRM; varying vec3 vCityPos; varying vec3 vCityN; varying float vLit;
uniform sampler2DArray uSurf; uniform float uAge;
#ifdef CITY_FADE
varying float vFade; float cityFade; ${LENS_FRAG}
#endif
const float BUMP[${LAYERS}] = ${arr(BUMP.map((b) => b / 100))};
const float WEATHER[${LAYERS}] = ${arr(WEATHER)};
float cityGrime;`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
#ifdef CITY_FADE
  cityFade = vFade > 1.5 ? lensFade(vCityPos) : vFade; ${SOFT_FADE ? 'if (cityFade < 0.01) discard;' : `if (cityFade < 0.995 && ${DITHER} >= cityFade) discard;`}
#endif`)
      .replace('#include <opaque_fragment>', `${fade ? COVER('cityFade') : ''}\n#include <opaque_fragment>`)
      .replace('#include <map_fragment>', `
  vec3 cuv = vec3(vCityUv.xy, floor(vCityUv.z + 0.5)); int cl = int(cuv.z);
  vec4 surf = texture(uSurf, cuv);
  vec3 col = vCol * surf.rgb * (vRM.y > 0.5 ? 2.0 : 2.25);
  // weathering: soot and damp creep up from the ground, rain streaks down from ledges, patches fade
  float wx = WEATHER[cl]; cityGrime = 0.0;
  if (wx > 0.0) {
    vec2 q = abs(vCityN.x) > abs(vCityN.z) ? vCityPos.zy : vCityPos.xy;
    float broad = texture(uSurf, vec3(q * vec2(0.047, 0.029), 1.0)).a, fine = texture(uSurf, vec3(q * vec2(0.9, 0.07), 1.0)).a;
    float low = 1.0 - smoothstep(0.0, 1.5 + broad * 1.5, vCityPos.y), run = smoothstep(0.52, 0.72, fine);
    cityGrime = wx * clamp(low * 0.8 + run * (0.2 + 0.16 * uAge) + (broad - 0.47) * (0.15 + 0.8 * uAge), 0.0, 1.0);
    vec3 dirt = mix(vec3(0.42, 0.37, 0.33), vec3(0.33, 0.36, 0.24), low * smoothstep(0.45, 0.6, broad));
    col *= mix(vec3(1.05, 1.0, 0.93), vec3(0.93, 0.985, 1.06), smoothstep(0.4, 0.6, broad)); // no wall is one colour
    vec2 qx = dFdx(q) / 1.6, qy = dFdy(q) / 1.6;
    if (cl == 1 && vCityPos.x < 400.0) { // where the plaster has let go, the bricks behind it: more of them every week
      float gap = broad * 0.6 + texture(uSurf, vec3(q * 0.21 + 0.37, 1.0)).a * 0.4 + low * 0.045, at = 0.6 - 0.03 * uAge, off = smoothstep(at, at + 0.008, gap);
      if (off > 0.0) { vec4 br = textureGrad(uSurf, vec3(q / 1.6, 4.0), qx, qy); col = mix(col * 0.72, mix(vec3(0.33, 0.135, 0.085), vCol, 0.25) * br.rgb * 2.0, smoothstep(at + 0.005, at + 0.016, gap)); surf.a = mix(surf.a, br.a * 0.8, off); }
    }
    col = mix(col, col * dirt * 1.3, cityGrime * (0.6 + 0.3 * uAge));
  }
  // metal loses its shine with the years: a brown bloom, thickest where nobody touches it
  float tarnish = vRM.y > 0.5 ? uAge * smoothstep(0.35, 0.65, texture(uSurf, vec3(vCityPos.xy * 0.31 + vCityPos.z * 0.23, 1.0)).a + uAge * 0.12) : 0.0;
  col = mix(col, vec3(dot(col, vec3(0.3, 0.6, 0.1))) * vec3(0.42, 0.36, 0.27), tarnish * 0.75);
  diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(vRM.x + (surf.a - 0.5) * 0.16 + cityGrime * 0.1 + tarnish * 0.35, 0.04, 1.0);`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;')
      .replace('#include <normal_fragment_maps>', `
  float bh = BUMP[cl];
  if (bh > 0.0 && dot(vViewPosition, vViewPosition) < 400.0) {
    vec2 dx = dFdx(cuv.xy), dy = dFdy(cuv.xy);
    float h0 = surf.a, hx = textureGrad(uSurf, vec3(cuv.xy + dx, cuv.z), dx, dy).a - h0, hy = textureGrad(uSurf, vec3(cuv.xy + dy, cuv.z), dx, dy).a - h0;
    vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
    float det = dot(sx, r1) * faceDirection;
    vec3 grad = sign(det) * (hx * r1 + hy * r2) * bh;
    normal = normalize(abs(det) * normal - grad);
  }`)
      .replace('#include <emissivemap_fragment>', `
  // lamplight behind the glass: brighter near the lamp, tinted by the curtains; plain paint is a lantern's own glass
  totalEmissiveRadiance += vLit * (cl == 0 ? vCol * vec3(2.3, 1.5, 0.9) : surf.a * surf.a * mix(vec3(1.0, 0.55, 0.2), surf.rgb * vec3(2.1, 1.2, 0.55), 0.55) * 1.15);`);
  };
  m.customProgramCacheKey = () => 'city' + fade + move;
  return m;
}

/** Shadow copies: same vertices, so what sways or is gone sways or is gone in the shadow too. */
export function cityDepthMaterial(move = false) {
  const m = new THREE.MeshDepthMaterial({ colorWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
${VERT_PARS}
${move ? `attribute vec4 aMat; uniform mat4 uMove[${MAX_MOVERS}];` : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  ${move ? 'transformed = (uMove[int(aMat.w + 0.5)] * vec4(transformed, 1.0)).xyz;' : ''}${VERT_END}`);
  };
  m.customProgramCacheKey = () => 'cityDepth' + move;
  return m;
}

/**
 * Paving. The pattern is laid out in the shader from the world position: flagstones round the Heartwell,
 * fans of setts, dark courses, a gutter, a kerbed pavement; avenues run to the four streets. Being one
 * plane there are no overlapping layers to shimmer, and mip levels follow the true footprint of a pixel.
 * `plan` is a map of the district: r wear, g moss, b damp, a contact shade. Rain and snow are laid on by the
 * shared surface code (look.js), which hooks into lights_physical_fragment: keep that include in every material here.
 */
export function groundMaterial(pave, plan, planSize) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 }); m.defines = { ...m.defines, LHD_TROD: 'trod' };
  const C = (h) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, { uPave: { value: pave }, uPlan: { value: plan } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCityPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCityPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;
varying vec3 vCityPos;
uniform sampler2DArray uPave; uniform sampler2D uPlan;
struct Pave { float layer; vec2 uv; vec2 gx; vec2 gy; vec3 tint; float edge; float low; vec2 U; vec2 V; };
Pave polar(vec2 p, vec2 px, vec2 py, float r, float layer, float rm, vec3 tint) {
  vec2 e = p / max(r, 0.01), t = vec2(-e.y, e.x); rm = 0.63662 * floor(rm / 0.63662 + 0.5); float k = rm / max(r, 0.01);
  return Pave(layer, vec2(atan(p.y, p.x) * rm, r), vec2(dot(px, t) * k, dot(px, e)), vec2(dot(py, t) * k, dot(py, e)), tint, 9.0, 0.0, t, e);
}
Pave flat2(vec2 p, vec2 px, vec2 py, float layer, vec3 tint, vec2 U, vec2 V) { return Pave(layer, p, px, py, tint, 9.0, 0.0, U, V); }
Pave paving(vec2 p) {
  vec2 px = dFdx(p), py = dFdy(p), X = vec2(1.0, 0.0), Y = vec2(0.0, 1.0); float r = length(p); vec2 q = abs(p); bool alongX = q.x > q.y;
  float along = max(q.x, q.y), lat = min(q.x, q.y); Pave P; float e;
  mat2 rot = alongX ? mat2(0.0, 1.0, 1.0, 0.0) : mat2(1.0); // x across the way, y along it
  vec2 across = alongX ? Y : X, way = alongX ? X : Y;
  if (r > 18.45) {
    if (lat < 3.7) {
      if (lat < 1.75) P = flat2(rot * p, rot * px, rot * py, 1.0, ${C('#998e82')}, across, way); else if (lat < 2.05) P = flat2(rot * p + 1.3, rot * px, rot * py, 1.0, ${C('#6d645d')}, across, way); else P = flat2((rot * p).yx + 0.7, (rot * px).yx, (rot * py).yx, 2.0, ${C('#968b78')}, way, across);
      P.edge = min(abs(lat - 1.75), abs(lat - 2.05)); P.low = 1.0 - smoothstep(0.0, 0.3, abs(lat - 1.9));
    } else P = flat2(p.yx, px.yx, py.yx, 1.0, mix(${C('#857b6e')}, ${C('#6f7352')}, smoothstep(50.0, 90.0, r)), Y, X);
    P.edge = min(P.edge, abs(r - 18.45)); return P;
  }
  if (lat < 1.28 && r > 5.4 && r < 18.45) {
    if (lat < 1.1) P = flat2((rot * p).yx + 0.35, (rot * px).yx, (rot * py).yx, 2.0, ${C('#a0937c')}, way, across); else P = flat2(rot * p, rot * px, rot * py, 1.0, ${C('#7a6258')}, across, way);
    P.edge = min(abs(lat - 1.1), abs(lat - 1.28)); return P;
  }
  if (r < 5.1) P = polar(p, px, py, r, 2.0, 4.2, ${C('#a89b83')});
  else if (r < 5.4) P = polar(p, px, py, r, 1.0, 5.2, ${C('#7a6258')});
  else if (r < 9.7) P = flat2(p, px, py, 0.0, ${C('#968a7e')}, X, Y);
  else if (r < 10.05) P = polar(p, px, py, r, 1.0, 9.9, ${C('#7a6258')});
  else if (r < 14.3) { const mat2 d = mat2(0.7071, 0.7071, -0.7071, 0.7071); P = flat2(d * p, d * px, d * py, 0.0, ${C('#8c8279')}, vec2(0.7071, -0.7071), vec2(0.7071, 0.7071)); }
  else if (r < 14.75) { P = polar(p, px, py, r, 1.0, 14.5, ${C('#6d645d')}); P.low = 1.0 - smoothstep(0.0, 0.3, abs(r - 14.52)); }
  else P = polar(p, px, py, r, 2.0, 16.5, r < 14.98 ? ${C('#b1a48c')} : ${C('#9b8f7b')});
  P.edge = min(min(min(abs(r - 5.1), abs(r - 5.4)), min(abs(r - 9.7), abs(r - 10.05))), min(min(abs(r - 14.3), abs(r - 14.75)), min(abs(r - 14.98), r > 5.4 ? abs(lat - 1.28) : 9.0)));
  return P;
}`)
      .replace('#include <map_fragment>', `
  vec2 pp = vCityPos.xz; Pave P = paving(pp);
  vec3 cuv = vec3(P.uv / ${PAVE_M.toFixed(1)}, P.layer); vec2 gx = P.gx / ${PAVE_M.toFixed(1)}, gy = P.gy / ${PAVE_M.toFixed(1)};
  vec4 px4 = textureGrad(uPave, cuv, gx, gy); float warm = (px4.g - 0.502) * 0.5;
  vec3 stone = pow(max(vec3(px4.r + warm * 0.42, px4.r, px4.r - warm * 0.58), 0.0), vec3(2.2));
  float foot = max(length(dFdx(pp)), length(dFdy(pp)));
  float seam = smoothstep(0.018 + foot * 0.5, 0.0, P.edge) * min(1.0, 0.03 / (0.02 + foot * 0.5));
  vec4 plan = texture2D(uPlan, pp / ${planSize.toFixed(1)} + 0.5);
  float joint = max(1.0 - smoothstep(0.42, 0.56, px4.r), seam);
  vec3 col = P.tint * stone * 2.2 * (0.58 + 0.78 * plan.r) * (1.0 - 0.45 * seam) * (1.0 - 0.28 * P.low);
  float moss = clamp((plan.g + P.low * 0.1) * 1.5 * (0.35 + joint) - 0.2, 0.0, 0.85);
  col = mix(col, vec3(0.105, 0.125, 0.045) * (0.5 + px4.r), moss);
  col *= (1.0 - 0.16 * plan.b) * plan.a;
  float trod = smoothstep(0.5, 0.64, plan.r + (px4.r - 0.5) * 0.16); // where feet keep the snow down
  diffuseColor.rgb = col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(0.93 - plan.r * 0.1 - plan.b * 0.1 + joint * 0.05, 0.3, 1.0);')
      .replace('#include <normal_fragment_maps>', `
  { vec2 sl = (px4.ba - 0.502) * 1.5; vec3 up = normalize(vec3(P.U.x * sl.x + P.V.x * sl.y, 1.0, P.U.y * sl.x + P.V.y * sl.y)); normal = normalize((viewMatrix * vec4(up, 0.0)).xyz); }`);
  };
  m.customProgramCacheKey = () => 'paving';
  return m;
}
