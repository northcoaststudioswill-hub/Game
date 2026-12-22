/**
 * The painted decoration of one mask: lips, liner, freckles, age lines, guild and personal marks,
 * cracks and their repairs. Soft shading and blush are vertex colours (see face.js); only things with
 * an edge are painted here, so one modest canvas per face is enough.
 */
import * as THREE from 'three';
import { quality } from './materials.js';
import { makeRng } from '../core/rng.js';
import { PI, clamp, solveU, mouthY, lipUp, lipDn, seamY, jawY } from './headform.js';

const UM = 2.0; // the canvas covers this angle to either side; the rest of the head repeats its edge
const TOP = 1.7;
/** Head coordinates to canvas uv: most of the pixels go to the front. */
export function faceUV(u, Y) {
  const a = Math.min(1, Math.abs(u) / UM);
  return [0.5 + 0.5 * Math.sign(u) * (1.7 * a - 0.7 * a * a), clamp((Y + 1) / TOP, 0, 1)];
}
export const BLANK = [0.997, 0.003]; // an unused corner, kept white

/** Outline of an eye opening: angle -> [X offset, Y offset] for the +X side. */
export function eyeOutline(L, th) {
  const c = Math.cos(th), s = Math.sin(th);
  const y = s >= 0 ? L.eyeUp * Math.pow(s, 1.12) * (1 - 0.1 * c) : -L.eyeDn * Math.pow(-s, 1.1) * (1 + 0.12 * c);
  return [L.eyeW * c, y + L.tilt * L.eyeW * c];
}

export function paintFace(dna, L) {
  const S = quality.level === 'high' ? 768 : 512, K = S / 768;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d'), fin = dna.finish, r = makeRng(dna.seed + 5);
  const at = (u, Y) => { const [a, b] = faceUV(u, Y); return [a * S, (1 - b) * S]; };
  const P = (X, Y) => at(solveU(L, X, Y), Y);
  const line = (pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); };
  const rgb = (hex, a) => { const k = parseInt(hex.slice(1), 16); return `rgba(${k >> 16},${(k >> 8) & 255},${k & 255},${a})`; };
  const blob = (X, Y, rad, color, a) => {
    const [x, y] = P(X, Y), R = rad * S, g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, rgb(color, a)); g.addColorStop(0.5, rgb(color, a * 0.55)); g.addColorStop(1, rgb(color, 0));
    ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  };
  /** A brush stroke that swells and tapers. */
  const stroke = (pts, w, color) => {
    ctx.fillStyle = color; ctx.beginPath();
    const n = pts.length, L2 = [], R2 = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const h = w * K * 0.5 * (0.15 + 0.85 * Math.sin((PI * (i + 0.35)) / (n - 0.3)));
      L2.push([pts[i][0] - ((b[1] - a[1]) / l) * h, pts[i][1] + ((b[0] - a[0]) / l) * h]);
      R2.unshift([pts[i][0] + ((b[1] - a[1]) / l) * h, pts[i][1] - ((b[0] - a[0]) / l) * h]);
    }
    [...L2, ...R2].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    ctx.closePath(); ctx.fill();
  };

  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, S, S);
  // uneven glaze
  for (let i = 0; i < 26; i++) blob(r.range(-0.8, 0.8), r.range(-0.9, 0.6), 0.05 + r.next() * 0.09, r.chance(0.5) ? '#a08468' : '#8a94a0', 0.04 + dna.condition.wear * 0.07);

  // seams: mandible, and the joint where the mask meets the back plate
  for (const s of [-1, 1]) {
    const seam = [];
    for (let i = 0; i <= 24; i++) { const u = s * (1.5 - 0.72 * (i / 24)); seam.push(at(u, seamY(L, u))); }
    for (let i = 0; i < 24; i++) { line([seam[i], seam[i + 1]]); ctx.lineWidth = 2.4 * K; ctx.strokeStyle = `rgba(70,48,38,${0.6 * (1 - i / 24)})`; ctx.stroke(); }
    const joint = [];
    for (let i = 0; i <= 24; i++) joint.push(at(s * 1.82, -0.5 + (1.2 * i) / 24));
    line(joint); ctx.lineWidth = 3 * K; ctx.strokeStyle = 'rgba(60,42,34,.7)'; ctx.stroke();
  }

  // stubble and shaved scalp: a cool wash with pores
  const pores = (list, color, a, n) => {
    ctx.fillStyle = rgb(color, a);
    for (let i = 0; i < n; i++) { const [u, Y] = list(); const [x, y] = at(u, Y); ctx.fillRect(x, y, 1.6 * K, 2.4 * K); }
  };
  if (dna.hair.beard === 'stubble') {
    for (const s of [-1, 1]) for (const [X, Y, R] of [[0.12, -0.84, 0.1], [0.4, -0.74, 0.1], [0.62, -0.55, 0.09], [0.16, -0.5, 0.05]]) blob(s * X, Y, R, dna.hair.color, 0.3);
    pores(() => { for (;;) { const u = r.range(-1.3, 1.3), Y = r.range(-1, -0.4); if (Y > jawY(L, u) && (Y < seamY(L, u) - 0.02 || (Math.abs(u) < 0.36 && Y > L.my + 0.08 && Y < L.tipY - 0.12))) return [u, Y]; } }, dna.hair.color, 0.5, 900);
  }

  // lips
  {
    const lip = fin.lip, dark = '#' + new THREE.Color(lip).multiplyScalar(0.45).getHexString(), lite = '#' + new THREE.Color(lip).lerp(new THREE.Color('#fff'), 0.45).getHexString();
    const shape = (h, sg, k) => {
      const top = [], bot = [], n = 28;
      for (let i = 0; i <= n; i++) { const X = L.mw * 0.985 * (-1 + (2 * i) / n), m = mouthY(L, X); top.push(P(X, m + sg * h(L, X) * k)); bot.unshift(P(X, m - sg * 0.006)); }
      ctx.beginPath(); [...top, ...bot].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath();
    };
    ctx.save(); ctx.shadowColor = rgb(lip, 0.8); ctx.shadowBlur = 7 * K;
    ctx.fillStyle = rgb(lip, 0.82); shape(lipUp, 1, 1); ctx.fill(); ctx.fillStyle = rgb(lip, 0.74); shape(lipDn, -1, 1); ctx.fill();
    ctx.restore();
    ctx.save(); shape(lipUp, 1, 1); ctx.clip(); const [, y0] = P(0, L.my), [, y1] = P(0, L.my + 0.08);
    let g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgb(dark, 0.75)); g.addColorStop(0.7, rgb(dark, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, S, S); ctx.restore();
    ctx.save(); shape(lipDn, -1, 1); ctx.clip(); blob(0, L.my - 0.05 * L.lips, 0.05, lite, 0.5); ctx.restore();
    const m = []; for (let i = 0; i <= 24; i++) { const X = L.mw * 1.04 * (-1 + i / 12); m.push(P(X, mouthY(L, X))); }
    stroke(m, 6, 'rgba(45,14,14,.85)');
  }

  // eye shadow, liner, corner
  const shade = '#' + new THREE.Color(fin.paintColor).lerp(new THREE.Color('#4a2c2c'), 0.6).getHexString();
  for (const s of [-1, 1]) {
    const ring = (k, a0, a1, n = 20) => { const o = []; for (let i = 0; i <= n; i++) { const [dx, dy] = eyeOutline(L, a0 + ((a1 - a0) * i) / n); o.push(P(s * (L.ex + dx * k), L.ey + dy * k + (dy > 0 ? 0.004 : -0.004))); } return o; };
    blob(s * (L.ex + 0.04), L.ey + L.eyeUp * 0.95, 0.07, shade, 0.3 + 0.2 * L.f.lash);
    line(ring(1.03, -0.1, PI * 1.02)); ctx.strokeStyle = 'rgba(46,26,24,.75)'; ctx.lineWidth = (3 + 3.5 * L.f.lash) * K; ctx.lineJoin = 'round'; ctx.stroke();
    line(ring(1.03, PI, PI * 2)); ctx.strokeStyle = 'rgba(80,44,38,.35)'; ctx.lineWidth = 3 * K; ctx.stroke();
    // nostrils and wing creases
    const nw = 0.062 * L.f.noseWidth, ny = L.tipY - 0.085;
    const [nx, nyy] = P(s * nw, ny); ctx.fillStyle = 'rgba(48,20,18,.85)'; ctx.beginPath(); ctx.ellipse(nx, nyy, 8 * K * L.f.noseWidth, 5 * K, -s * 0.5, 0, PI * 2); ctx.fill();
    // age, drawn like the restrained brushwork on old dolls
    const ink = (a) => rgb('#5a3428', a), A = L.age;
    if (A > 0.4) {
      const a = (A - 0.4) * 1.5;
      for (let i = 0; i < 3; i++) stroke([0, 0.5, 1].map((t) => P(s * (L.ex + L.eyeW * (1.12 + 0.36 * t)), L.ey + 0.035 - i * 0.04 + t * (0.035 - i * 0.035))), 2.4, ink(0.5 * a));
      stroke([0, 0.33, 0.66, 1].map((t) => P(s * (0.17 * L.f.noseWidth + 0.13 * t + 0.03 * Math.sin(PI * t)), L.tipY - 0.03 - 0.22 * t)), 4, ink(0.55 * a));
      stroke([0, 0.5, 1].map((t) => P(s * (L.ex - 0.17 + 0.3 * t), L.ey - L.eyeDn - 0.045 - 0.02 * Math.sin(PI * t))), 2.6, ink(0.45 * a));
      for (let i = 0; i < 2; i++) stroke([0, 0.35, 0.7, 1].map((t) => P(s * 0.5 * t, L.browY + 0.17 + i * 0.085 + 0.015 * Math.sin(t * 5 + i))), 2.6, ink(0.4 * a));
    }
  }

  // marks of birth and life
  if (fin.marks === 'freckles') {
    for (let i = 0; i < 120; i++) { const X = clamp(r.gauss() * 0.3, -0.75, 0.75), Y = -0.2 + r.gauss() * 0.07 - Math.abs(X) * 0.02; const [x, y] = P(X, Y); ctx.fillStyle = `rgba(150,84,48,${0.25 + r.next() * 0.4})`; ctx.beginPath(); ctx.ellipse(x, y, (1.4 + r.next() * 2) * K, (1.2 + r.next() * 1.6) * K, 0, 0, PI * 2); ctx.fill(); }
  } else if (fin.marks === 'mole') {
    const [x, y] = P((dna.seed % 2 ? 1 : -1) * (L.mw + 0.1), L.my + 0.1); ctx.fillStyle = '#3a2220'; ctx.beginPath(); ctx.arc(x, y, 4 * K, 0, PI * 2); ctx.fill();
  }

  // painted marks
  const pc = fin.paintColor;
  if (fin.paint === 'rouge') for (const s of [-1, 1]) { blob(s * 0.52, -0.27, 0.065, fin.lip, 0.95); blob(s * 0.52, -0.27, 0.04, fin.lip, 0.5); }
  if (fin.paint === 'tears') for (const s of [-1, 1]) {
    const X = s * (L.ex + 0.02), y0 = L.ey - L.eyeDn - 0.05;
    const [x, a] = P(X, y0), [, b] = P(X, y0 - 0.16);
    ctx.fillStyle = rgb(pc, 0.92); ctx.beginPath(); ctx.moveTo(x, a); ctx.bezierCurveTo(x - 1 * K, a + (b - a) * 0.5, x - 11 * K, b - 10 * K, x, b); ctx.bezierCurveTo(x + 11 * K, b - 10 * K, x + 1 * K, a + (b - a) * 0.5, x, a); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(x - 2.5 * K, b - 12 * K, 1.8 * K, 4 * K, 0.2, 0, PI * 2); ctx.fill();
  }
  if (fin.paint === 'filigree') {
    ctx.strokeStyle = rgb(pc, 0.95); ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const curl = (X, Y, R, a0, a1, lw) => { const o = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = a0 + (a1 - a0) * t, q = R * (1 - 0.8 * t); o.push(P(s * (X + Math.cos(a) * q), Y + Math.sin(a) * q * 0.8)); } line(o); ctx.lineWidth = lw * K; ctx.stroke(); };
      const x0 = L.ex + L.eyeW;
      curl(x0 + 0.13, L.ey + 0.05, 0.11, PI, -PI * 1.2, 3); curl(x0 + 0.1, L.ey - 0.14, 0.09, PI * 0.8, PI * 3, 2.6); curl(x0 + 0.02, L.ey - 0.27, 0.06, PI * 0.6, -PI * 1.4, 2.2);
      for (let i = 0; i < 4; i++) { const [x, y] = P(s * (x0 - 0.02 - i * 0.07), L.ey - 0.22 - i * 0.014); ctx.fillStyle = rgb(pc, 0.95); ctx.beginPath(); ctx.arc(x, y, (3.4 - i * 0.6) * K, 0, PI * 2); ctx.fill(); }
    }
    const [cx, cy] = P(0, L.browY + 0.2); ctx.fillStyle = rgb(pc, 0.95); ctx.beginPath(); ctx.moveTo(cx, cy - 18 * K); ctx.quadraticCurveTo(cx, cy, cx + 9 * K, cy); ctx.quadraticCurveTo(cx, cy, cx, cy + 18 * K); ctx.quadraticCurveTo(cx, cy, cx - 9 * K, cy); ctx.quadraticCurveTo(cx, cy, cx, cy - 18 * K); ctx.fill();
  }
  if (fin.paint === 'soot') {
    const at2 = [[0.55, -0.3, 0.07], [-0.5, -0.42, 0.06], [0.1, -0.33, 0.035], [-0.62, 0.1, 0.06], [0.35, 0.45, 0.08], [0.3, -0.85, 0.06]];
    for (const [X, Y, R] of at2) if (r.chance(0.75)) blob(X, Y, R, '#2c2622', 0.4 + r.next() * 0.25);
    // a thumb wiped across one cheek
    for (let i = 0; i < 5; i++) stroke([0, 0.3, 0.6, 1].map((t) => P(0.34 + t * 0.34, -0.26 - i * 0.026 + t * 0.07)), 5, 'rgba(44,38,34,.28)');
  }
  if (fin.paint === 'guild') {
    ctx.fillStyle = rgb(pc, 0.9);
    const bar = (X0, X1, Y0, Y1) => { const o = []; for (let i = 0; i <= 10; i++) o.push(P(mix2(X0, X1, i / 10), Y1)); for (let i = 10; i >= 0; i--) o.push(P(mix2(X0, X1, i / 10), Y0)); ctx.beginPath(); o.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.fill(); };
    bar(-0.022, 0.022, L.my - 0.36, L.my - 0.15); // a stripe down the chin
    for (const s of [-1, 1]) { bar(s * 0.5, s * 0.68, -0.36, -0.335); bar(s * 0.52, s * 0.66, -0.31, -0.285); }
  }

  // cracks start at an edge or an old knock and branch; repairs follow them
  if (fin.cracks > 0.02) {
    const starts = [[0.86, 0.2, PI], [-0.8, -0.45, 0], [0.62, 0.5, -PI * 0.7], [-0.5, 0.52, -PI * 0.35], [0.5, -0.82, PI * 0.7], [-0.88, 0.05, 0]];
    const off = dna.seed % starts.length, n = Math.min(starts.length, Math.round(0.6 + fin.cracks * 4));
    const branch = (x, y, a, steps, w) => {
      const pts = [[x, y]];
      for (let i = 0; i < steps; i++) { a += r.range(-0.7, 0.7); x += Math.cos(a) * 13 * K; y -= Math.sin(a) * 11 * K; pts.push([x, y]); if (steps > 4 && r.chance(0.22)) branch(x, y, a + r.pick([-1, 1]) * r.range(0.6, 1.1), Math.floor(steps * 0.45), w * 0.7); }
      mend(pts, w);
    };
    const mend = (pts, w) => {
      const rep = fin.repairs;
      if (rep === 'gold' || rep === 'brass') {
        line(pts); ctx.lineJoin = 'round'; ctx.lineWidth = 7 * w * K; ctx.strokeStyle = rep === 'gold' ? '#a67a22' : '#7c5a26'; ctx.stroke();
        ctx.lineWidth = 4.4 * w * K; ctx.strokeStyle = rep === 'gold' ? '#f0c65a' : '#c6974a'; ctx.stroke();
        ctx.lineWidth = 1.5 * w * K; ctx.strokeStyle = 'rgba(255,246,205,.8)'; ctx.stroke();
      } else {
        line(pts); ctx.lineWidth = 6 * w * K; ctx.strokeStyle = 'rgba(120,90,70,.25)'; ctx.stroke(); ctx.lineWidth = 2 * w * K; ctx.strokeStyle = 'rgba(34,22,18,.9)'; ctx.stroke();
        if (rep === 'staples' && w > 0.8) for (let i = 1; i < pts.length; i += 2) {
          const [px, py] = pts[i], [qx, qy] = pts[i - 1], g = Math.atan2(py - qy, px - qx) + PI / 2, dx = Math.cos(g) * 9 * K, dy = Math.sin(g) * 9 * K;
          line([[px - dx, py - dy + 1.5 * K], [px + dx, py + dy + 1.5 * K]]); ctx.lineCap = 'round'; ctx.lineWidth = 4.6 * K; ctx.strokeStyle = 'rgba(30,24,22,.7)'; ctx.stroke();
          line([[px - dx, py - dy], [px + dx, py + dy]]); ctx.lineWidth = 3.4 * K; ctx.strokeStyle = '#8e9296'; ctx.stroke();
        }
      }
    };
    for (let k = 0; k < n; k++) { const [X, Y, a] = starts[(k + off) % starts.length]; const [x, y] = P(X, Y); branch(x, y, a + r.range(-0.4, 0.4), 5 + Math.round(fin.cracks * 9), 1); }
  }
  if (fin.marks === 'scar') { // an old knock through one brow, filled with darker slip
    const s = dna.seed % 2 ? 1 : -1; stroke([0, 0.3, 0.6, 1].map((t) => P(s * (L.ex + 0.02 + 0.09 * t), L.browY + 0.17 - 0.52 * t)), 7, 'rgba(120,64,50,.8)'); stroke([0, 0.3, 0.6, 1].map((t) => P(s * (L.ex + 0.028 + 0.09 * t), L.browY + 0.17 - 0.52 * t)), 2, 'rgba(255,235,220,.7)');
  }

  ctx.fillStyle = '#fff'; ctx.fillRect(S * 0.96, S * 0.97, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const mix2 = (a, b, t) => a + (b - a) * t;
