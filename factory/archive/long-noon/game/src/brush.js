// brush.js: the paintbox. Bristle strokes, tints, noise, material cloths. Nothing in this game is filled flat.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, k = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  return lerp(lerp(hash(i, j, k), hash(i + 1, j, k), u), lerp(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v);
}
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const memoMix = new Map();
export function mix(a, b, t) { // quantised, so tints can be cached
  t = Math.round(clamp(t) * 10) / 10; const k = a + b + t; let r = memoMix.get(k);
  if (!r) { const p = hex(a), q = hex(b); r = '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); memoMix.set(k, r); }
  return r;
}
export const rgba = (c, a) => { const p = hex(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };

// ---- bristle stamps: long strokes with split hairs, dry tails and paint ridges ----
const SW = 104, SH = 30, NS = 5;
let stamps = null; const tints = new Map();
function makeStamps() {
  stamps = [];
  for (let k = 0; k < NS; k++) {
    const c = canvas(SW, SH), g = c.getContext('2d'), R = rng(k * 77 + 5), dry = k / NS;
    const hairs = 36;
    for (let i = 0; i < hairs; i++) {
      const v = i / (hairs - 1), edge = Math.sin(v * Math.PI), y = 3 + v * (SH - 6), a0 = 4 + (1 - edge) * 22 * R() + R() * 8, a1 = SW - 4 - (1 - edge) * 30 * R() - R() * (14 + dry * 40);
      if (R() < dry * .22) continue;
      g.strokeStyle = `rgba(255,255,255,${.45 + R() * .5})`; g.lineWidth = .7 + R() * 1.3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(a0, y); g.quadraticCurveTo(SW / 2, y + Math.sin(k + v * 3) * 3, a1, y + (R() - .5) * 2); g.stroke();
    }
    g.globalCompositeOperation = 'destination-out'; // starved gaps
    for (let i = 0; i < 18 + dry * 40; i++) { g.strokeStyle = `rgba(0,0,0,${.3 + R() * .5})`; g.lineWidth = .5 + R(); const x = SW * (.3 + R() * .7), y = R() * SH, l = 8 + R() * 34; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (R() - .5)); g.stroke(); }
    stamps.push(c);
  }
}
function tint(color, k) {
  if (!stamps) makeStamps();
  const id = color + k; let c = tints.get(id);
  if (!c) {
    if (tints.size > 1600) tints.clear();
    c = canvas(SW, SH); const g = c.getContext('2d'); g.drawImage(stamps[k], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, SW, SH); tints.set(id, c);
  }
  return c;
}
// one stroke, centred on x,y
export function dab(g, color, x, y, len, wid, rot, alpha = 1, k = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), a = len / SW, b = wid / SH, t = g.getTransform ? null : null;
  g.save(); g.globalAlpha *= alpha; g.transform(c * a, s * a, -s * b, c * b, x, y); g.drawImage(tint(color, k % NS), -SW / 2, -SH / 2); g.restore();
}
// a loaded line: dark, uneven, broken where the brush lifted
export function inkLine(g, pts, w, color, R, broken = .1) {
  g.fillStyle = color;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); if (L < .5) continue;
    const n = Math.max(2, Math.ceil(L / 9)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, up = [], dn = [];
    for (let j = 0; j <= n; j++) { const t = j / n, q = w * (.35 + R() * .75) * (R() < broken ? .15 : 1), o = (R() - .5) * w * .5, x = lerp(x0, x1, t) + nx * o, y = lerp(y0, y1, t) + ny * o; up.push([x + nx * q / 2, y + ny * q / 2]); dn.push([x - nx * q / 2, y - ny * q / 2]); }
    g.beginPath(); up.concat(dn.reverse()).forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](p[0], p[1])); g.fill();
  }
}
export function tracePoly(g, pts) { g.beginPath(); for (let i = 0; i < pts.length; i++) g[i ? 'lineTo' : 'moveTo'](pts[i][0], pts[i][1]); g.closePath(); }

// ---- cloths: small painted swatches used as fills for figures, so every limb carries brushwork ----
const cloths = new Map();
export const CLOTH = 96;
export function cloth(colors, grain = 0, seed = 1) { // grain: 0 along the limb, 1 cross-hatched, 2 mottled
  const id = colors.join() + grain; let c = cloths.get(id);
  if (!c) {
    c = canvas(CLOTH, CLOTH); const g = c.getContext('2d'), R = rng(seed * 31 + colors.length); g.fillStyle = colors[0]; g.fillRect(0, 0, CLOTH, CLOTH);
    for (let i = 0; i < 130; i++) {
      const x = R() * CLOTH, y = R() * CLOTH, col = colors[Math.floor(R() * R() * colors.length * 1.6) % colors.length], rot = grain === 0 ? Math.PI / 2 + (R() - .5) * .35 : grain === 1 ? (R() < .5 ? .5 : 2.2) + (R() - .5) * .4 : R() * TAU;
      for (const ox of [-CLOTH, 0, CLOTH]) for (const oy of [-CLOTH, 0, CLOTH]) if (Math.abs(x + ox - 48) < 74 && Math.abs(y + oy - 48) < 74) dab(g, col, x + ox, y + oy, 20 + R() * 26, 4 + R() * 9, rot, .75, i);
    }
    cloths.set(id, c);
  }
  return c;
}
