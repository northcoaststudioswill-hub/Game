/* MINUTE: writing. One hand for two things: a name chalked on the road at somebody's feet, and a line in Mr. Tally's book.
   Letters are strokes on a grid 4 wide and 6 high, "xy xy xy|xy xy". The strokes come out in the order they are written, so writing can be watched. */
import * as THREE from 'three';
const G = {
  A: '00 26 40|12 32', B: '00 06 36 45 44 33 03|33 42 41 30 00', C: '45 36 16 05 01 10 30 41', D: '06 26 44 42 20 00 06', E: '46 06 00 40|03 33', F: '46 06 00|03 33', G: '45 36 16 05 01 10 30 41 43 23', H: '06 00|46 40|03 43', I: '26 20', J: '46 41 30 10 01', K: '06 00|46 03 40', L: '06 00 40', M: '00 06 23 46 40',
  N: '00 06 40 46', O: '16 05 01 10 30 41 45 36 16', P: '00 06 36 45 44 33 03', Q: '16 05 01 10 30 41 45 36 16|22 40', R: '00 06 36 45 44 33 03|23 40', S: '45 36 16 05 04 13 33 42 41 30 10 01', T: '06 46|26 20', U: '06 01 10 30 41 46', V: '06 20 46', W: '06 10 23 30 46', X: '06 40|46 00', Y: '06 23 46|23 20', Z: '06 46 00 40',
  0: '16 05 01 10 30 41 45 36 16', 1: '15 26 20', 2: '05 16 36 45 44 00 40', 3: '06 46 23 42 41 30 10 01', 4: '30 36 02 42', 5: '46 06 03 33 42 41 30 10 01', 6: '36 05 01 10 30 41 42 33 13 02', 7: '06 46 10', 8: '13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33', 9: '10 41 45 36 16 05 04 13 33 44', '.': '20 21', ',': '21 10', "'": '26 25', ':': '24 23|21 20', '-': '13 33', '?': '05 16 36 45 44 23 22|20 21'
}, THIN = { I: 1, '.': 1, ',': 1, "'": 1, ':': 1, 1: 1 };
const step = c => c === ' ' ? 3.2 : THIN[c] ? 3 : 5.4, wide = s => { let w = 0; for (const c of s) w += step(c); return w - 1.4; };
/* break a sentence into lines of about so many grid units */
export function wrap(text, max) { const out = []; let l = ''; for (const w of text.split(' ')) { const t = l ? l + ' ' + w : w; if (l && wide(t) > max) { out.push(l); l = w; } else l = t; } if (l) out.push(l); return out; }
/* { geometry, strokes: [{ x, y, x2, y2, end }], w, h }: flat, x to the right, y up the page, 0,0 at the middle (chalk) or the top left (ink).
   size: height of a letter in metres; tall: letters stretched up the page, as they are painted on roads; pen: how thick */
export function write(lines, { size = 0.2, tall = 1, pen = 0.02, middle = true, lead = 9.4, shake = 0.16, seed = 7 } = {}) {
  const k = size / 6, P = [], I = [], strokes = [], W = Math.max(...lines.map(wide)), H = (lines.length - 1) * lead + 6; let r = seed; const j = () => { r = Math.imul(r ^ r >>> 13, 1274126177) + 12345 >>> 0; return ((r >>> 8) % 1000 / 1000 - 0.5) * shake; };
  lines.forEach((s, n) => { let x0 = middle ? -wide(s) / 2 : 0; const y0 = middle ? H / 2 - 6 - n * lead : -6 - n * lead; for (const c of s.toUpperCase()) { const g = G[c]; if (g) for (const part of g.split('|')) { let a = null; const thin = THIN[c] ? -1.2 : 0; for (const q of part.split(' ')) { const b = [(x0 + thin + +q[0] + j()) * k, (y0 + +q[1] + j()) * k * tall]; if (a) line(a, b); a = b; } } x0 += step(c); } });
  function line(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6, ux = dx / l * pen * 0.42, uy = dy / l * pen * 0.42, nx = -dy / l * pen / 2, ny = dx / l * pen / 2, o = P.length / 3, w = 1 + j(), v = 1 + j(); P.push(a[0] - ux + nx * w, a[1] - uy + ny * w, 0, a[0] - ux - nx * w, a[1] - uy - ny * w, 0, b[0] + ux - nx * v, b[1] + uy - ny * v, 0, b[0] + ux + nx * v, b[1] + uy + ny * v, 0); I.push(o, o + 1, o + 2, o, o + 2, o + 3); strokes.push({ x: a[0], y: a[1], x2: b[0], y2: b[1], end: I.length }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => i % 3 === 2 ? 1 : 0), 3)); g.setIndex(I); return { geometry: g, strokes, w: W * k, h: H * k * tall };
}
export const letters = Object.keys(G);
