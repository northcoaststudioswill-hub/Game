// Handcrafted-looking procedural textures painted on canvases at startup.
import THREE from './three.js';
import { rng } from './util.js';

const cache = {};
let maxAniso = 4;
export function setAniso(a) { maxAniso = a; }

function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, repeat = true, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  t.needsUpdate = true;
  return t;
}
function noise(g, w, h, r, n, a, colors) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * r();
    g.fillStyle = colors[(r() * colors.length) | 0];
    const s = 1 + r() * 3;
    g.fillRect(r() * w, r() * h, s, s);
  }
  g.globalAlpha = 1;
}
function blotches(g, w, h, r, n, color, size, a) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = size * (0.3 + r());
    const k = (a * (0.4 + r() * 0.6)).toFixed(3);
    // wrapped at the edges, so a tile never shows its square
    for (const ox of [0, x < s ? w : x > w - s ? -w : NaN]) for (const oy of [0, y < s ? h : y > h - s ? -h : NaN]) {
      if (ox !== ox || oy !== oy) continue; const X = x + ox, Y = y + oy, gr = g.createRadialGradient(X, Y, 0, X, Y, s);
      gr.addColorStop(0, color.replace('A', k)); gr.addColorStop(1, color.replace('A', '0')); g.fillStyle = gr; g.fillRect(X - s, Y - s, s * 2, s * 2);
    }
  }
}
function crack(g, r, x, y, len, w) {
  g.strokeStyle = 'rgba(20,16,14,0.55)'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
  let a = r() * Math.PI * 2;
  for (let i = 0; i < len; i++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * 6; y += Math.sin(a) * 6; g.lineTo(x, y); }
  g.stroke();
}

// ---- painter's helpers. Everything wraps at the edges, so tiles join.
const wrap = (S, x, y, R, fn) => { for (const ox of [0, x < R ? S : x > S - R ? -S : 0]) for (const oy of [0, y < R ? S : y > S - R ? -S : 0]) { if ((ox === 0 && oy === 0) || ox || oy) fn(x + ox, y + oy); if (!oy) break; } };
// short dry-brush strokes in two tones: a hand-painted grain
function strokes(g, S, r, n, cols, a) {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, L = 14 + r() * 44, t = r() * 0.5 - 0.25; g.strokeStyle = cols[i % cols.length].replace('A', (a * (0.5 + r())).toFixed(3)); g.lineWidth = 4 + r() * 12; for (const o of x + L > S - 12 ? [0, -S] : [0]) { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + L / 2, y + t * L + 4, x + o + L, y + t * L * 2); g.stroke(); } }
}
// slab joints with a lit lower lip, so they read as grooves
function joints(g, S, step) {
  for (let k = 0; k < S; k += step) for (const v of [0, 1]) { const q = (o, w, col) => { g.fillStyle = col; if (v) g.fillRect(k + o, 0, w, S); else g.fillRect(0, k + o, S, w); };
    q(0, 3, 'rgba(82,66,84,0.62)'); q(3, 2, 'rgba(255,246,226,0.38)'); if (k === 0) { q(S - 2, 2, 'rgba(82,66,84,0.4)'); } }
}
function crackLit(g, r, x, y, len, w, col = 'rgba(66,48,66,0.5)') {
  const pts = [[x, y]]; let a = r() * 6.28; for (let i = 0; i < len; i++) { a += (r() - 0.5) * 1.3; x += Math.cos(a) * 8; y += Math.sin(a) * 8; pts.push([x, y]); }
  for (const [o, c2] of [[1.4, 'rgba(255,246,228,0.32)'], [0, col]]) { g.strokeStyle = c2; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo'](px + o, py + o)); g.stroke(); }
}
function pebbles(g, S, r, n, cols) {
  for (let i = 0; i < n; i++) { const s = 2 + r() * 5; wrap(S, r() * S, r() * S, 9, (x, y) => { g.fillStyle = 'rgba(70,36,50,0.3)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, s, s * 0.7, 0, 0, 7); g.fill(); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, 0, 0, 7); g.fill(); }); }
}
function tufts(g, S, r, n) {
  g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S; for (let k = 0; k < 6; k++) { g.strokeStyle = ['#7d9a4a', '#a0b858', '#5f8246'][k % 3]; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (k - 2.5) * 3, y - 7 - r() * 8); g.stroke(); } }
}
function ripples(g, S, r, dark, lit, n) {
  for (let i = 0; i < n; i++) { const y0 = (i + 0.5) * S / n; for (const [o, col, w] of [[0, dark, 5], [5, lit, 4]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let x = 0; x <= S; x += 16) { const y = y0 + o + Math.sin(x / S * Math.PI * 4 + i * 1.7) * 9 + Math.sin(x / S * Math.PI * 10 + i) * 3; g[x ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); } }
}

const TAU2 = Math.PI * 2;
const makers = {
  // poured slabs: a clean warm grey, each slab a shade apart, bevelled joints, a few hairline cracks. Dirt is
  // big and soft: small dark blots read as stains from the riding camera
  concrete() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(11);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = ['#c3b8a9', '#bcb1a4', '#c9beae', '#beb4a8'][y * 2 + x]; g.fillRect(x * 256, y * 256, 256, 256); }
    blotches(g, 512, 512, r, 12, 'rgba(120,106,112,A)', 150, 0.16);
    blotches(g, 512, 512, r, 12, 'rgba(240,228,206,A)', 130, 0.2);
    strokes(g, 512, r, 260, ['rgba(255,246,228,A)', 'rgba(120,104,110,A)'], 0.06);
    noise(g, 512, 512, r, 2600, 0.22, ['#94897f', '#ddd2c0', '#a99e92']);
    joints(g, 512, 256);
    for (let i = 0; i < 3; i++) crackLit(g, r, 40 + r() * 430, 40 + r() * 430, 7 + r() * 8, 1.3);
    return tex(c);
  },
  // street: cool blue-grey tarmac, pale aggregate, soft lanes of wear, tar-sealed cracks
  asphalt() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(12);
    g.fillStyle = '#716d80'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 12, 'rgba(66,60,84,A)', 170, 0.3);
    blotches(g, 512, 512, r, 10, 'rgba(150,146,162,A)', 140, 0.22);
    strokes(g, 512, r, 240, ['rgba(52,48,68,A)', 'rgba(170,166,184,A)'], 0.07);
    noise(g, 512, 512, r, 5200, 0.34, ['#4e4a5c', '#8f8b9e', '#a29eb0', '#5d596c']);
    g.lineCap = 'round'; g.lineJoin = 'round'; // tar snakes
    for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(48,44,60,0.7)'; g.lineWidth = 3.5; let x = r() * 512, y = r() * 512, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * 13; y += Math.sin(a) * 13; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 3; i++) crackLit(g, r, 40 + r() * 430, 40 + r() * 430, 7 + r() * 9, 1.4);
    return tex(c);
  },
  brick() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(13);
    g.fillStyle = '#7d5a56'; g.fillRect(0, 0, 512, 512);
    const bw = 64, rows = 18, bh = 512 / rows;
    for (let y = 0; y < rows; y++) for (let x = -1; x < 512 / bw + 1; x++) {
      const px = x * bw + (y % 2) * bw / 2 + 2, py = y * bh + 2, k = r();
      g.fillStyle = k < 0.07 ? '#8a4a58' : k > 0.93 ? '#d98a62' : `hsl(${9 + r() * 9},${48 + r() * 12}%,${44 + r() * 9}%)`;
      g.beginPath(); g.roundRect(px, py, bw - 4, bh - 4, 3); g.fill();
      g.fillStyle = 'rgba(255,220,190,0.22)'; g.fillRect(px + 2, py + 1, bw - 8, 2.5); g.fillStyle = 'rgba(50,16,40,0.24)'; g.fillRect(px + 2, py + bh - 8, bw - 8, 3);
    }
    noise(g, 512, 512, r, 2200, 0.2, ['#5a2c30', '#e0a080']);
    blotches(g, 512, 512, r, 8, 'rgba(60,30,60,A)', 150, 0.22);
    return tex(c);
  },
  farwin() { return farWindows(); },
  farwinNight() { return farWindows(true); },
  farwinPale() { return farWindows(false, true); }, // seaside blocks: pale walls, soft blue glass
  // radial falloff for light pools and halos
  lightpool() { const c = canvas(128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c, false); },
  facade() { return facade(14, ['#c9774a', '#b25d3d', '#8f4c3a'], '#3a2a2a'); },
  facade2() { return facade(15, ['#5e7f8c', '#4d6a78', '#6b8e93'], '#283840'); },
  facade3() { return facade(16, ['#d8b25a', '#c69a44', '#e0c070'], '#4a3a20'); },
  facade4() { return facade(17, ['#8a6a9c', '#76588a', '#9a7aac'], '#2d2238'); },
  metal() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(18);
    g.fillStyle = '#7a7d80'; g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      const gr = g.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, '#5b5e62'); gr.addColorStop(0.5, '#a3a7ab'); gr.addColorStop(1, '#5b5e62');
      g.fillStyle = gr; g.fillRect(x, 0, 16, 256);
    }
    blotches(g, 256, 256, r, 26, 'rgba(150,70,30,A)', 40, 0.55);
    noise(g, 256, 256, r, 3000, 0.4, ['#3c2a20', '#9a5a2a']);
    return tex(c);
  },
  rust() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(19);
    g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, 256, 256);
    blotches(g, 256, 256, r, 40, 'rgba(160,90,40,A)', 40, 0.6);
    blotches(g, 256, 256, r, 30, 'rgba(40,30,28,A)', 30, 0.5);
    noise(g, 256, 256, r, 5000, 0.5, ['#3a2216', '#c0702e', '#5a3a2a']);
    // rivets
    g.fillStyle = '#2a1d16';
    for (let y = 8; y < 256; y += 64) for (let x = 8; x < 256; x += 32) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    return tex(c);
  },
  wood() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(20);
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = `hsl(${28 + r() * 8},${40 + r() * 15}%,${38 + r() * 10}%)`; g.fillRect(0, y, 256, 32);
      g.strokeStyle = 'rgba(40,24,12,0.35)';
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, y + r() * 32); g.bezierCurveTo(80, y + r() * 32, 170, y + r() * 32, 256, y + r() * 32); g.stroke(); }
      g.fillStyle = '#2a1a10'; g.fillRect(0, y, 256, 2);
      g.beginPath(); g.arc(12, y + 16, 2, 0, 7); g.arc(244, y + 16, 2, 0, 7); g.fill();
    }
    return tex(c);
  },
  // skate plywood: four sheets a tile (u across the ramp, v up it), each a shade apart, with grain, the seams
  // and their screw rows, wheel marks running up the ride and a darker waxed band where the coping wears it
  plywood() {
    const S = 512, c = canvas(S), g = c.getContext('2d'), r = rng(21);
    for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
      const x0 = sx * 256, y0 = sy * 256;
      g.fillStyle = `hsl(${33 + r() * 5},${48 + r() * 10}%,${58 + r() * 7}%)`; g.fillRect(x0, y0, 256, 256);
      g.save(); g.beginPath(); g.rect(x0, y0, 256, 256); g.clip();
      for (let k = 0; k < 26; k++) { // grain: long, slightly wavy, along the sheet
        const x = x0 + r() * 256; g.strokeStyle = `rgba(${120 + r() * 40},${78 + r() * 20},40,${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 2;
        g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + r() * 16 - 8, y0 + 85, x + r() * 16 - 8, y0 + 170, x + r() * 10 - 5, y0 + 256); g.stroke();
      }
      for (let k = 0; k < 3; k++) { const x = x0 + 20 + r() * 216, y = y0 + 20 + r() * 216; g.fillStyle = 'rgba(110,70,35,0.22)'; g.beginPath(); g.ellipse(x, y, 4 + r() * 5, 10 + r() * 14, 0, 0, 7); g.fill(); } // knots
      g.restore();
    }
    noise(g, S, S, r, 9000, 0.12, ['#6b4a2a', '#f0d6a8', '#8a6a44']);
    // wheel marks: grey-black streaks up the ride, wrapping top to bottom
    for (let k = 0; k < 70; k++) {
      const x = r() * S, y = r() * S, L = 80 + r() * 320, w = 1 + r() * 4;
      g.fillStyle = `rgba(30,26,24,${0.04 + r() * 0.1})`; g.fillRect(x, y, w, L); if (y + L > S) g.fillRect(x, y - S, w, L);
    }
    // seams with a screw row either side
    g.fillStyle = 'rgba(40,26,16,0.75)'; g.fillRect(0, 0, S, 3); g.fillRect(0, 256, S, 3); g.fillRect(0, 0, 3, S); g.fillRect(256, 0, 3, S);
    g.fillStyle = 'rgba(255,240,210,0.25)'; g.fillRect(0, 3, S, 1); g.fillRect(0, 259, S, 1); g.fillRect(3, 0, 1, S); g.fillRect(259, 0, 1, S);
    for (let t = 16; t < S; t += 32) for (const e of [0, 256]) for (const o of [9, -7]) {
      for (const [px, py] of [[t, e + o], [e + o, t]]) { const x = (px + S) % S, y = (py + S) % S;
        g.fillStyle = '#4a4440'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x - 1, y - 1.5, 1.5, 1); }
    }
    return tex(c);
  },
  // grind rail: steel round the pipe (u goes round it, v along it), the top strip (u near 0) polished bright by
  // the boards and trucks, with long scratches down the polish and darker grime on the underside
  rail() {
    const W = 128, H = 128, c = canvas(W, H), g = c.getContext('2d'), r = rng(23);
    const gr = g.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, '#f2f5f8'); gr.addColorStop(0.12, '#c9d0d8'); gr.addColorStop(0.2, '#8c96a2'); gr.addColorStop(0.5, '#5d6570'); gr.addColorStop(0.8, '#8c96a2'); gr.addColorStop(0.88, '#c9d0d8'); gr.addColorStop(1, '#f2f5f8');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    noise(g, W, H, r, 1600, 0.25, ['#3a3f46', '#b8c0c8', '#6a5040']);
    for (let k = 0; k < 40; k++) { const x = (r() < 0.5 ? r() * 16 : W - r() * 16), y = r() * H; g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,66,74'},${0.15 + r() * 0.3})`; g.fillRect(x, y, 1, 20 + r() * 80); }
    blotches(g, W, H, r, 8, 'rgba(120,60,30,A)', 10, 0.35); // a little rust under the bolts
    return tex(c);
  },
  // ---- district grounds
  // old-town cobbles: offset rows of rounded setts with dark mortar and the odd mossy or missing stone
  cobble() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(31);
    g.fillStyle = '#544c5c'; g.fillRect(0, 0, 512, 512);
    const cols = ['#9a90a4', '#a99fa8', '#8b8396', '#b4a8a8', '#a096a4', '#948c8c'];
    const rows = 12, rh = 512 / rows;
    for (let j = 0; j < rows; j++) {
      const n = 8, w = 512 / n, off = (j % 2) * w / 2;
      for (let i = -1; i <= n; i++) {
        const x = i * w + off + 3, y = j * rh + 3, ww = w - 6, hh = rh - 6;
        g.fillStyle = cols[(r() * cols.length) | 0];
        if (r() < 0.04) g.fillStyle = '#3a3438'; // a sunk stone
        g.beginPath(); g.roundRect(x, y, ww, hh, 9); g.fill();
        const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, 'rgba(255,240,230,0.16)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)');
        g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, ww, hh, 9); g.fill();
      }
    }
    noise(g, 512, 512, r, 9000, 0.3, ['#3a3540', '#a79ca4', '#5d5560']);
    blotches(g, 512, 512, r, 14, 'rgba(70,96,48,A)', 46, 0.35);
    blotches(g, 512, 512, r, 16, 'rgba(20,16,22,A)', 60, 0.3);
    return tex(c);
  },
  // sidewalk: herringbone brick pavers in warm reds, with a worn pale path
  pavers() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(32);
    g.fillStyle = '#9c6a58'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(82,44,52,0.55)'; g.lineWidth = 3; for (let k = 0; k <= 512; k += 32) { g.strokeRect(-2, k, 516, 0.01); g.strokeRect(k, -2, 0.01, 516); }
    const cols = ['#b87c62', '#c48a6c', '#a86e5a', '#cc9a7e', '#9e6a60', '#c0866c'];
    const u = 32; // a brick is 2u x u; herringbone repeats every 4u
    for (let j = -2; j < 18; j++) for (let i = -2; i < 18; i++) {
      const k = ((i - j) % 4 + 4) % 4; let x = i * u, y = j * u, w, h;
      if (k === 0) { w = 2 * u; h = u; } else if (k === 2) { w = u; h = 2 * u; } else continue;
      g.fillStyle = cols[(r() * cols.length) | 0];
      g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
      g.fillStyle = 'rgba(255,230,210,0.10)'; g.fillRect(x + 1.5, y + 1.5, w - 3, 3);
    }
    noise(g, 512, 512, r, 8000, 0.3, ['#5a3a30', '#d8a080', '#7a4a3a']);
    blotches(g, 512, 512, r, 10, 'rgba(70,40,60,A)', 140, 0.2);
    blotches(g, 512, 512, r, 10, 'rgba(230,200,180,A)', 80, 0.14);
    return tex(c);
  },
  // skatepark slab: smooth pale concrete, saw-cut joints, grey wheel marks and wax stains
  skatecrete() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(33);
    g.fillStyle = '#d3cabd'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 12, 'rgba(140,124,130,A)', 150, 0.16);
    blotches(g, 512, 512, r, 12, 'rgba(250,240,220,A)', 130, 0.22);
    noise(g, 512, 512, r, 2600, 0.18, ['#9f978c', '#e6ddcc', '#b3aa9e']);
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { // wheel and truck marks: long shallow arcs
      g.strokeStyle = `rgba(40,36,44,${(0.05 + r() * 0.12).toFixed(3)})`; g.lineWidth = 1.5 + r() * 3;
      const x = r() * 512, y = r() * 512, a = r() * 6.3, len = 60 + r() * 220, bend = (r() - 0.5) * 120;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len / 2 + bend, y + Math.sin(a) * len / 2 - bend, x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
    }
    g.strokeStyle = 'rgba(60,54,50,0.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(255,250,240,0.18)'; g.lineWidth = 1; g.strokeRect(3, 3, 506, 506);
    for (let i = 0; i < 3; i++) crack(g, r, r() * 512, r() * 512, 8 + r() * 10, 1);
    return tex(c);
  },
  // flat-roof membrane: rolled tar-paper strips with lapped seams, patches, tar-sealed cracks, grit and
  // dried puddle rings
  rooftar() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(36);
    g.fillStyle = '#5c5660'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) { // strips
      g.fillStyle = `rgba(${r() < 0.5 ? '90,84,96' : '70,66,76'},0.5)`; g.fillRect(0, y, 512, 64);
      g.fillStyle = 'rgba(20,18,24,0.45)'; g.fillRect(0, y, 512, 3); g.fillStyle = 'rgba(160,150,165,0.18)'; g.fillRect(0, y + 3, 512, 2);
    }
    noise(g, 512, 512, r, 12000, 0.35, ['#3a3640', '#8a8290', '#6a6470', '#2a262e']);
    for (let i = 0; i < 9; i++) { // patches
      const w = 40 + r() * 90, h = 30 + r() * 50, x = r() * 512, y = r() * 512;
      g.fillStyle = r() < 0.5 ? 'rgba(46,42,52,0.6)' : 'rgba(110,104,112,0.45)'; g.fillRect(x, y, w, h);
      g.strokeStyle = 'rgba(20,18,24,0.5)'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
    }
    g.strokeStyle = 'rgba(18,16,20,0.75)'; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { g.lineWidth = 3 + r() * 3; crack(g, r, r() * 512, r() * 512, 6 + r() * 8, 1); }
    for (let i = 0; i < 6; i++) { // dried puddle rings
      const x = r() * 512, y = r() * 512, rad = 20 + r() * 40;
      g.strokeStyle = 'rgba(170,160,150,0.2)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, rad, rad * 0.7, r() * 3, 0, 7); g.stroke();
      g.fillStyle = 'rgba(40,36,44,0.18)'; g.beginPath(); g.ellipse(x, y, rad * 0.8, rad * 0.55, r() * 3, 0, 7); g.fill();
    }
    return tex(c);
  },
  // building-site gravel: packed grey-tan stones with tyre tracks pressed in
  gravel() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(34);
    g.fillStyle = '#a08c74'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 12, 'rgba(96,74,66,A)', 140, 0.25);
    blotches(g, 512, 512, r, 12, 'rgba(210,186,150,A)', 120, 0.3);
    const cols = ['#b8a68c', '#7e6c60', '#ccbca0', '#a08e76', '#8a7a70', '#dccfb2'];
    for (let i = 0; i < 2600; i++) {
      const x = r() * 512, y = r() * 512, s = 2 + r() * 5;
      g.fillStyle = 'rgba(30,24,18,0.35)'; g.beginPath(); g.ellipse(x + 1, y + 1.5, s, s * 0.8, r() * 3, 0, 7); g.fill();
      g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.ellipse(x, y, s, s * (0.6 + r() * 0.4), r() * 3, 0, 7); g.fill();
    }
    // two tyre tracks across the tile: darker bands with tread chevrons
    for (const y0 of [200, 262]) {
      g.fillStyle = 'rgba(50,40,30,0.14)'; g.fillRect(0, y0, 512, 26);
      g.strokeStyle = 'rgba(30,24,18,0.16)'; g.lineWidth = 2;
      for (let x = 0; x < 512; x += 16) { g.beginPath(); g.moveTo(x, y0 + 3); g.lineTo(x + 6, y0 + 13); g.lineTo(x, y0 + 23); g.stroke(); }
    }
    return tex(c);
  },
  // junkyard ground: oily packed dirt, rust stains, rainbow oil slicks and scattered bolts
  scrapdirt() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(35);
    g.fillStyle = '#86695a'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 14, 'rgba(62,42,52,A)', 140, 0.4);
    blotches(g, 512, 512, r, 24, 'rgba(150,80,36,A)', 60, 0.4);
    blotches(g, 512, 512, r, 14, 'rgba(120,110,90,A)', 70, 0.25);
    noise(g, 512, 512, r, 14000, 0.5, ['#2a221e', '#7a6450', '#8a4e2a', '#40362e']);
    for (let i = 0; i < 5; i++) { // oil slicks
      const x = r() * 512, y = r() * 512, s = 24 + r() * 36, gr = g.createRadialGradient(x, y, 0, x, y, s);
      gr.addColorStop(0, 'rgba(16,14,22,0.75)'); gr.addColorStop(0.55, 'rgba(60,40,110,0.35)'); gr.addColorStop(0.8, 'rgba(40,120,110,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); g.fill();
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? '#b8bccc' : '#c8823a'; g.beginPath(); g.arc(r() * 512, r() * 512, 1.5 + r() * 2, 0, 7); g.fill(); }
    for (let i = 0; i < 6; i++) crack(g, r, r() * 512, r() * 512, 6 + r() * 10, 1.2);
    return tex(c);
  },
  // ---- ground decals (transparent)
  manhole() {
    const c = canvas(128), g = c.getContext('2d');
    g.fillStyle = '#2a2830'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
    g.fillStyle = '#5a5662'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
    g.strokeStyle = '#34313a'; g.lineWidth = 4;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(64, 64, i * 14, 0, 7); g.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(64 + Math.cos(a) * 14, 64 + Math.sin(a) * 14); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); }
    g.fillStyle = '#1a181e'; for (const a of [0.6, 3.74]) { g.beginPath(); g.arc(64 + Math.cos(a) * 36, 64 + Math.sin(a) * 36, 4, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,240,220,0.25)'; g.lineWidth = 2; g.beginPath(); g.arc(64, 64, 57, 3.6, 5.2); g.stroke();
    return tex(c, false);
  },
  grate() {
    const c = canvas(128, 64), g = c.getContext('2d');
    g.fillStyle = '#2a2830'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#5a5662'; g.fillRect(4, 4, 120, 56);
    g.fillStyle = '#0e0c12'; for (let x = 12; x < 116; x += 13) g.fillRect(x, 10, 7, 44);
    return tex(c, false);
  },
  oilstain() {
    const c = canvas(128), g = c.getContext('2d'), r = rng(41);
    for (let i = 0; i < 7; i++) { const x = 40 + r() * 48, y = 40 + r() * 48, s = 14 + r() * 26, gr = g.createRadialGradient(x, y, 0, x, y, s);
      gr.addColorStop(0, 'rgba(12,10,16,0.7)'); gr.addColorStop(0.7, 'rgba(30,22,40,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    return tex(c, false);
  },
  // weeds pushing through at the foot of a wall: a strip of grass tufts and a few dandelions
  weeds() {
    const c = canvas(512, 64), g = c.getContext('2d'), r = rng(42);
    for (let i = 0; i < 260; i++) {
      const x = r() * 512, h = 10 + r() * 40 * (0.4 + 0.6 * Math.abs(Math.sin(x * 0.02))), lean = (r() - 0.5) * 14;
      g.strokeStyle = ['#4f7a34', '#6a9440', '#3c5e2a', '#86a650'][(r() * 4) | 0]; g.lineWidth = 1.5 + r() * 2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + lean * 0.3, 64 - h * 0.6, x + lean, 64 - h); g.stroke();
    }
    for (let i = 0; i < 9; i++) { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(r() * 512, 26 + r() * 22, 3, 0, 7); g.fill(); }
    return tex(c, true);
  },
  crosswalk() {
    const c = canvas(256, 128), g = c.getContext('2d'), r = rng(43);
    for (let x = 6; x < 256; x += 32) { g.fillStyle = 'rgba(238,232,220,0.9)'; g.fillRect(x, 4, 20, 120); }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${(r() * 0.6).toFixed(2)})`; const s = 2 + r() * 7; g.fillRect(r() * 256, r() * 128, s, s); }
    return tex(c, false);
  },
  dirt() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(22);
    g.fillStyle = '#a5805a'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 14, 'rgba(120,130,64,A)', 120, 0.4);
    blotches(g, 512, 512, r, 14, 'rgba(206,164,112,A)', 110, 0.35);
    strokes(g, 512, r, 260, ['rgba(90,58,44,A)', 'rgba(232,196,140,A)'], 0.09);
    pebbles(g, 512, r, 90, ['#c9a47c', '#8a6a50', '#d8bc94']);
    tufts(g, 512, r, 46);
    return tex(c);
  },
  // sandstone: bands of cream, orange and rust, wavy, with shadowed ledges and streaks down the face
  strata() {
    const S = 512, c = canvas(S), g = c.getContext('2d'), r = rng(54), cols = ['#d97a48', '#eda066', '#c8603e', '#f4bc84', '#b8503c', '#e08a52', '#f8d0a0', '#cc6a44'];
    let y = 0, k = 0; const edge = (y0, p) => { g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += 16) g.lineTo(x, y0 + Math.sin(x / S * TAU2 * 2 + p) * 5 + Math.sin(x / S * TAU2 * 5 + p * 2) * 2.5); g.lineTo(S, S); g.closePath(); };
    g.fillStyle = cols[0]; g.fillRect(0, 0, S, S);
    while (y < S - 20) { const p = r() * 6; g.fillStyle = 'rgba(110,40,60,0.45)'; edge(y, p); g.fill(); g.fillStyle = cols[k++ % cols.length]; edge(y + 5, p); g.fill(); g.fillStyle = 'rgba(255,236,200,0.35)'; edge(y + 5, p); g.save(); g.clip(); g.fillRect(0, y - 4, S, 14); g.restore(); y += 24 + r() * 44; }
    for (let i = 0; i < 60; i++) { const x = r() * S, yy = r() * S, L = 40 + r() * 140; g.fillStyle = i % 2 ? 'rgba(120,48,60,0.13)' : 'rgba(255,226,180,0.13)'; g.fillRect(x, yy, 3 + r() * 10, L); }
    strokes(g, S, r, 200, ['rgba(140,60,50,A)', 'rgba(255,220,170,A)'], 0.1);
    return tex(c);
  },
  // hill-town houses: one 7 x 5 m bay, a shuttered window with a flower box, limewash in four pastels
  villa() {
    const c = canvas(1024, 512), g = c.getContext('2d'), r = rng(55), ce = canvas(1024, 512), ge = ce.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, 1024, 512);
    const walls = ['#fbeedb', '#f7d8c0', '#f4e2ea', '#fdf4e4'], shut = ['#3f8a9a', '#5a8a5a', '#c8604a', '#4a6aa8'];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = i * 256, y = j * 256, w = walls[(i + j) % 4], s = shut[(i * 2 + j) % 4], lit = r() < 0.4;
      g.fillStyle = w; g.fillRect(x, y, 256, 256);
      g.fillStyle = 'rgba(150,110,130,0.35)'; g.fillRect(x + 86, y + 62, 92, 134); g.fillStyle = '#fffaf0'; g.fillRect(x + 78, y + 54, 100, 134);
      g.fillStyle = lit ? '#ffcf7a' : '#4a5a80'; g.fillRect(x + 88, y + 64, 80, 114); if (lit) { ge.fillStyle = '#ffcf7a'; ge.fillRect(x + 88, y + 64, 80, 114); }
      for (const [q, k] of [[g, '#fffaf0'], [ge, '#000']]) { q.fillStyle = k; q.fillRect(x + 125, y + 64, 6, 114); q.fillRect(x + 88, y + 112, 80, 5); }
      for (const o of [38, 178]) { g.fillStyle = s; g.fillRect(x + o, y + 56, 40, 130); g.fillStyle = 'rgba(0,0,30,0.2)'; for (let k = 0; k < 11; k++) g.fillRect(x + o + 4, y + 62 + k * 11, 32, 4); }
      g.fillStyle = '#b86a4a'; g.fillRect(x + 80, y + 188, 96, 14); for (let k = 0; k < 16; k++) { g.fillStyle = ['#ff6a8a', '#fff0d0', '#6aa850', '#ff9a50'][k % 4]; g.beginPath(); g.arc(x + 84 + k * 6, y + 184 - r() * 9, 6, 0, 7); g.fill(); } }
    blotches(g, 1024, 512, r, 14, 'rgba(210,160,150,A)', 160, 0.2);
    const t = tex(c); t.userData.glow = tex(ce); return t;
  },
  // beach: pale sand, wind ripples, shells
  sand() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(51);
    g.fillStyle = '#efd6a4'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 12, 'rgba(214,170,120,A)', 150, 0.32); blotches(g, 512, 512, r, 12, 'rgba(255,244,212,A)', 130, 0.4);
    ripples(g, 512, r, 'rgba(196,148,100,0.30)', 'rgba(255,246,218,0.5)', 11);
    noise(g, 512, 512, r, 3600, 0.3, ['#c99f6c', '#fff3d2', '#dcb884']);
    for (let i = 0; i < 16; i++) { g.fillStyle = ['#fff6ea', '#f3b8a4', '#d8c0d0'][(r() * 3) | 0]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 2, 2 + r(), r() * 3, 0, 7); g.fill(); }
    return tex(c);
  },
  // desert floor: baked orange earth, plates of dried mud, pebbles
  desert() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(52);
    g.fillStyle = '#e09a62'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 14, 'rgba(186,98,66,A)', 150, 0.35); blotches(g, 512, 512, r, 12, 'rgba(255,206,146,A)', 130, 0.4);
    strokes(g, 512, r, 300, ['rgba(158,82,60,A)', 'rgba(255,220,170,A)'], 0.09);
    for (let i = 0; i < 7; i++) crackLit(g, r, r() * 512, r() * 512, 8 + r() * 10, 1.6, 'rgba(140,66,52,0.5)');
    pebbles(g, 512, r, 110, ['#f2bd8a', '#b8694a', '#d88a5c', '#ffd8a8']);
    return tex(c);
  },
  // limewashed walls and warm flagstones for the hill
  stucco() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(53);
    g.fillStyle = '#f3e6d6'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 16, 'rgba(226,190,170,A)', 140, 0.3); blotches(g, 512, 512, r, 12, 'rgba(255,255,250,A)', 120, 0.5);
    strokes(g, 512, r, 420, ['rgba(214,184,168,A)', 'rgba(255,255,255,A)'], 0.13);
    return tex(c);
  },
  tile() { // glazed checker tile, each a shade apart, with a lit top edge
    const c = canvas(512), g = c.getContext('2d'), r = rng(23);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 ? `hsl(${38 + r() * 6},${42 + r() * 10}%,${84 + r() * 5}%)` : `hsl(${174 + r() * 8},${36 + r() * 10}%,${43 + r() * 6}%)`;
      g.fillRect(x * 64, y * 64, 64, 64); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 4); g.fillStyle = 'rgba(40,30,70,0.16)'; g.fillRect(x * 64 + 3, y * 64 + 56, 58, 5);
    }
    blotches(g, 512, 512, r, 10, 'rgba(120,96,110,A)', 130, 0.2);
    g.strokeStyle = 'rgba(70,56,80,0.4)'; g.lineWidth = 3;
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
    return tex(c);
  },
  hazard() {
    const c = canvas(128), g = c.getContext('2d');
    g.fillStyle = '#f2c230'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#1d1b1a';
    for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32 + 144, 128); g.lineTo(i * 32 + 128, 128); g.fill(); }
    return tex(c);
  },
  canal() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(24);
    g.fillStyle = '#b3b4a8'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 10, 'rgba(110,128,120,A)', 150, 0.25); strokes(g, 512, r, 200, ['rgba(236,234,216,A)', 'rgba(104,112,110,A)'], 0.08);
    noise(g, 512, 512, r, 2600, 0.25, ['#8b8e86', '#d0d1c4']);
    for (let i = 0; i < 26; i++) { // water streaks
      const x = r() * 512; const gr = g.createLinearGradient(x, 0, x, 512);
      gr.addColorStop(0, 'rgba(40,60,50,0.35)'); gr.addColorStop(1, 'rgba(40,60,50,0)');
      g.fillStyle = gr; g.fillRect(x, 0, 4 + r() * 10, 300 + r() * 200);
    }
    g.strokeStyle = 'rgba(40,40,36,0.4)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512);
    return tex(c);
  },
  grass() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(25);
    g.fillStyle = '#6fa04a'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 16, 'rgba(52,112,74,A)', 120, 0.45); blotches(g, 512, 512, r, 14, 'rgba(178,206,92,A)', 100, 0.4);
    g.lineCap = 'round';
    for (let i = 0; i < 1500; i++) { const x = r() * 512, y = r() * 512, h = 5 + r() * 9; g.strokeStyle = ['#4d8a48', '#8fbe58', '#a9d066', '#3f7a4c'][(r() * 4) | 0]; g.globalAlpha = 0.55; g.lineWidth = 1.5 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 5, y - h); g.stroke(); }
    g.globalAlpha = 1; for (let i = 0; i < 26; i++) { g.fillStyle = ['#fff3dc', '#ffd23f', '#ffb0d0'][(r() * 3) | 0]; g.beginPath(); g.arc(r() * 512, r() * 512, 2.2, 0, 7); g.fill(); }
    return tex(c);
  },
  car() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(26);
    const cols = ['#b8432f', '#2f6db8', '#d4b23a', '#3a8f55', '#7a4ab0'];
    for (let y = 0; y < 4; y++) {
      g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(0, y * 64, 256, 64);
      g.fillStyle = 'rgba(30,40,50,0.8)'; g.fillRect(40, y * 64 + 10, 70, 22); g.fillRect(130, y * 64 + 10, 70, 22);
      g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(50, y * 64 + 58, 12, 0, 7); g.arc(200, y * 64 + 58, 12, 0, 7); g.fill();
    }
    blotches(g, 256, 256, r, 40, 'rgba(120,60,30,A)', 30, 0.6);
    return tex(c);
  },
  crate() {
    const c = canvas(128), g = c.getContext('2d'), r = rng(27);
    g.fillStyle = '#a8743a'; g.fillRect(0, 0, 128, 128);
    noise(g, 128, 128, r, 1500, 0.3, ['#6e4a22', '#c08a4a']);
    g.strokeStyle = '#5a3a1a'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118);
    g.lineWidth = 8; g.beginPath(); g.moveTo(8, 8); g.lineTo(120, 120); g.stroke();
    return tex(c, false);
  },
  junkcrate() {
    const c = canvas(128), g = c.getContext('2d'), r = rng(28);
    g.fillStyle = '#4f6a7a'; g.fillRect(0, 0, 128, 128);
    blotches(g, 128, 128, r, 14, 'rgba(150,80,30,A)', 30, 0.7);
    g.strokeStyle = '#2a3a44'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120);
    g.fillStyle = '#f2c230'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('HEAVY', 64, 74);
    return tex(c, false);
  },
  cracked() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(29);
    g.fillStyle = '#8a8378'; g.fillRect(0, 0, 256, 256);
    noise(g, 256, 256, r, 4000, 0.4, ['#5a554e', '#b0a898']);
    g.lineWidth = 3;
    for (let i = 0; i < 14; i++) crack(g, r, 128, 128, 14 + r() * 10, 2.5);
    g.strokeStyle = '#f2c230'; g.lineWidth = 6; g.setLineDash([16, 10]); g.strokeRect(6, 6, 244, 244);
    return tex(c, false);
  },
  shutterPlain() { return SHUTTER(''); },
  shutter() { return SHUTTER('GALLERIA'); },
};

// a roller shutter, with a tag sprayed on it or not
function SHUTTER(tag) {
  const c = canvas(256), g = c.getContext('2d'), r = rng(30);
  for (let y = 0; y < 256; y += 12) {
    const gr = g.createLinearGradient(0, y, 0, y + 12);
    gr.addColorStop(0, '#9aa0a2'); gr.addColorStop(1, '#5d6264');
    g.fillStyle = gr; g.fillRect(0, y, 256, 12);
  }
  blotches(g, 256, 256, r, 20, 'rgba(140,70,30,A)', 30, 0.5);
  if (tag) graffitiTag(g, r, 128, 120, tag, 34, ['#ff4fa3', '#3ff2d6']);
  return tex(c, false);
}

// Distant tower windows: 8m x 8m tile, 4x4 windows, ~third of them lit warm.
// The top row is plain wall so roofs can sample a flat colour.
// night: the same windows (same seed), on a dark wall, with more of them lit
function farWindows(night = false, pale = false) {
  const c = canvas(256), g = c.getContext('2d'), r = rng(77);
  g.fillStyle = night ? '#221e36' : '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const roll = r(), lit = roll < (night ? 0.4 : 0.32), px = x * 64 + 14, py = y * 64 + 18, warm = r() < 0.5, dark = r() < 0.5;
    g.fillStyle = lit ? (warm ? '#ffd27a' : '#ffb35c') : night ? (dark ? '#18142a' : '#120f20') : pale ? (dark ? '#a9b8d4' : '#bccae0') : (dark ? '#4a4566' : '#3c3858');
    if (night && lit && roll > 0.35) g.fillStyle = '#9ad8ff'; // a few TVs
    g.fillRect(px, py, 36, 34);
  }
  g.fillStyle = night ? '#2a2440' : '#ffffff'; g.fillRect(0, 0, 256, 14);
  return tex(c);
}

function facade(seed, walls, trim) {
  const c = canvas(512), g = c.getContext('2d'), r = rng(seed);
  // glow map: black, with only the lit windows drawn (it becomes the facade's emissive map, so they bloom)
  const ce = canvas(512), ge = ce.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, 512, 512);
  // 4m x 4m per tile: two floors, two windows
  g.fillStyle = walls[0]; g.fillRect(0, 0, 512, 512);
  blotches(g, 512, 512, r, 30, 'rgba(40,30,30,A)', 80, 0.25);
  noise(g, 512, 512, r, 6000, 0.25, walls);
  for (let fy = 0; fy < 2; fy++) for (let fx = 0; fx < 2; fx++) {
    const x = fx * 256 + 64, y = fy * 256 + 50, w = 128, h = 150;
    g.fillStyle = trim; g.fillRect(x - 10, y - 10, w + 20, h + 26);
    const lit = r() < 0.35;
    const gr = g.createLinearGradient(0, y, 0, y + h);
    if (lit) { gr.addColorStop(0, '#ffd88a'); gr.addColorStop(1, '#f29a4a'); }
    else { gr.addColorStop(0, '#30405a'); gr.addColorStop(1, '#1c2436'); }
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    if (lit) { ge.fillStyle = gr; ge.fillRect(x, y, w, h); }
    g.fillStyle = trim; g.fillRect(x + w / 2 - 4, y, 8, h); g.fillRect(x, y + h / 2 - 4, w, 8);
    ge.fillStyle = '#000'; ge.fillRect(x + w / 2 - 4, y, 8, h); ge.fillRect(x, y + h / 2 - 4, w, 8);
    if (!lit && r() < 0.5) { g.fillStyle = 'rgba(200,220,255,0.15)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.6, y); g.lineTo(x + w * 0.8, y); g.lineTo(x + w * 0.2, y + h); g.fill(); }
    if (r() < 0.3) { g.fillStyle = 'rgba(30,20,18,0.85)'; g.fillRect(x, y, w, h * 0.4); ge.fillStyle = 'rgba(0,0,0,0.85)'; ge.fillRect(x, y, w, h * 0.4); } // blinds
  }
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 248, 512, 10); g.fillRect(0, 504, 512, 8);
  const t = tex(c); t.userData.glow = tex(ce);
  return t;
}

export function graffitiTag(g, r, cx, cy, text, size, cols) {
  g.save(); g.translate(cx, cy); g.rotate((r() - 0.5) * 0.25);
  g.font = `900 ${size}px "Arial Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = size * 0.35; g.strokeStyle = '#141018'; g.strokeText(text, 0, 0);
  const gr = g.createLinearGradient(0, -size / 2, 0, size / 2);
  gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]);
  g.lineWidth = size * 0.12; g.strokeStyle = '#fff'; g.strokeText(text, 0, 0);
  g.fillStyle = gr; g.fillText(text, 0, 0);
  // drips
  g.fillStyle = cols[1];
  for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * size * text.length * 0.5; g.fillRect(x, size * 0.3, 3, 6 + r() * size * 0.6); }
  g.restore();
}

const TAGS = ['KIP', 'MOXIE', 'BOUNCE', 'CLANK', 'SCRAP', 'BOING!', 'GUTTER', 'RAD', 'NO BOTS', 'ROLL ON'];
export function graffiti(seed) {
  const key = 'graf' + seed;
  if (cache[key]) return cache[key];
  const c = canvas(512, 256), g = c.getContext('2d'), r = rng(seed * 7 + 3);
  g.clearRect(0, 0, 512, 256);
  const pal = [['#ff4fa3', '#ffd23f'], ['#3ff2d6', '#2f6dff'], ['#b6ff3f', '#1fa84a'], ['#ff8a2f', '#ff2f4f'], ['#c77dff', '#3ff2d6']];
  // background splats
  for (let i = 0; i < 3; i++) { g.fillStyle = pal[(r() * 5) | 0][0] + '55'; g.beginPath(); g.ellipse(80 + r() * 350, 60 + r() * 140, 60 + r() * 60, 30 + r() * 40, r(), 0, 7); g.fill(); }
  graffitiTag(g, r, 256, 120, TAGS[seed % TAGS.length], 70 + r() * 20, pal[seed % pal.length]);
  if (r() < 0.6) graffitiTag(g, r, 100 + r() * 300, 210, TAGS[(seed + 3) % TAGS.length], 30, pal[(seed + 2) % pal.length]);
  const t = tex(c, false);
  cache[key] = t;
  return t;
}

export function signTexture(text, bg, fg, w = 512, h = 128, font = 'Impact') {
  const c = canvas(w, h), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  // shrink the type until the text fits inside the border
  let size = h * 0.55; g.font = `900 ${size}px ${font}, "Arial Black", sans-serif`;
  while (size > 10 && g.measureText(text).width > w - 40) { size *= 0.92; g.font = `900 ${size}px ${font}, "Arial Black", sans-serif`; }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 4);
  return tex(c, false);
}

export function gradientMap() {
  if (cache.grad) return cache.grad;
  const data = new Uint8Array([96, 150, 214, 255]);
  const t = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  cache.grad = t; return t;
}

export function get(name) {
  if (!cache[name]) cache[name] = makers[name]();
  return cache[name];
}
