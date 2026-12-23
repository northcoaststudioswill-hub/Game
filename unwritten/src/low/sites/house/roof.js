// The Way-House's roof: a great low hill of slabs laid in courses, each course lapping the one below it, held up over
// the crossing. Its brim lifts over each road and comes down between them. Under it, the ceiling closes in courses the
// other way to the open eye over the hearth; timbers run from every pillar up to the eye's ring.

import * as THREE from 'three';
import { TAU, lerp, noise2, smoothstep } from '../../../core/math.js';
import { ROW, stratify, gridSurface, mergeSed } from '../../../world/strata.js';
import { revolve, sweep, superSection } from '../../../world/sedgen.js';
import { C, FY, EYE, EYE_Y, brimR, ceilY, thick, PILLARS, PILLAR_R } from './plan.js';

/** The layer coordinate at the middle of a bed of a colour in a row of the atlas (the n-th such bed). */
export function bedOf(strata, row, color, n = 0) { const c = strata.columns[row], L = c.beds.filter((b) => b.color === color), b = L[n % L.length]; return c.y0 + (b.a + b.b) / 2; }

const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** The slabs' clays, brim to eye: fired red, so the roof stands out from pale land and pale air a long way off. */
const CLAYS = ['terracotta', 'terracotta', 'rose', 'terracotta', 'ochre', 'terracotta', 'terracotta', 'turquoise', 'terracotta', 'rose', 'terracotta', 'ochre', 'terracotta', 'terracotta', 'rose'];
/** The slabs. NC courses, NU round; far: a plain one for the distance. */
export function roofTop(strata, NU = 132, NC = 15, far = false) {
  const lay = CLAYS.map((c, i) => bedOf(strata, ROW.ARCH, c, i)), per = far ? 2 : 4, rows = NC * per + (far ? 1 : 0), cols = NU, coords = new Float32Array((rows + 1) * cols), up = (a, t) => FY + ceilY(a, lerp(EYE, brimR(a), t)) + thick(t);
  const g = gridSurface(NU, rows, (u, v, p) => {
    const j = Math.round(v * rows), i = Math.round(u * NU) % NU, a = u * TAU, R = brimR(a);
    const k = Math.min(NC - 1, Math.floor(j / per)), q = j - k * per, slab = Math.floor((i + (k & 1) * 1.5) / 3) % Math.floor(NU / 3), h = far ? 0.5 : hash(slab, k);
    // q 0: under this course's edge; 1: its edge; 2: the same again (so the edge stays sharp); 3: where the next lies on it
    let t = 1 - k / NC, y; const t2 = 1 - (k + 1) / NC;
    if (far) { if (q === 1) y = up(a, t) + 0.16; else y = k ? up(a, t) : up(a, 1) - 0.42; if (j === rows) { t = 0; y = up(a, 0) + 0.1; } }
    else {
      const out = k ? (h - 0.5) * 0.012 : 0;
      if (q === 0) y = k ? up(a, t) - 0.05 : FY + ceilY(a, R);
      else if (q < 3) { t += out; y = up(a, t) + 0.13 + (h - 0.5) * 0.07; }
      else { t = t2; y = up(a, t2) + 0.02 + (h - 0.5) * 0.03; }
    }
    const r = lerp(EYE + 0.35, R, t);
    p.set(C.x + Math.cos(a) * r, y, C.z + Math.sin(a) * r);
coords[j * cols + i] = lay[Math.min(CLAYS.length - 1, Math.round(k * (CLAYS.length - 1) / (NC - 1)))] + (far ? 0 : (h - 0.5) * 0.024);
  }, { wrapU: true, flip: false, skip: far ? null : (u, v) => { const q = Math.floor(v * rows) % per; return q === 1; } });
  fix(g, 1);
  return stratify(g, strata, { row: ROW.ARCH, amp: 0, erosion: far ? 0 : 0.03, erosionFreq: 1.7, fullH: true, seed: 8101, coord: (p, i) => coords[i], pin: (p, n) => 0.4 + 0.6 * (1 - Math.abs(n.y)) });
}

/** The ceiling: corbelled courses closing in on the eye. */
export function ceiling(strata, NU = 90, NC = 11) {
  const per = 4, rows = NC * per - 1, cols = NU, coords = new Float32Array((rows + 1) * cols);
  const g = gridSurface(NU, rows, (u, v, p) => {
    const j = Math.round(v * rows), i = Math.round(u * NU) % NU, a = u * TAU, R = brimR(a), k = Math.floor(j / per), q = j - k * per;
    // each course: its under face, out to in, then the rise to the next
    const t0 = 1 - k / NC, t1 = 1 - (k + 1) / NC, t = q === 0 ? t0 : t1, r = lerp(EYE, R, t), y0 = ceilY(a, lerp(EYE, R, t0)), y1 = ceilY(a, r);
    const y = q === 0 ? y0 : q < 3 ? lerp(y0, y1, 0.3) : y1;
    p.set(C.x + Math.cos(a) * r, FY + y, C.z + Math.sin(a) * r); coords[j * cols + i] = 5.1 - k * 0.29 + (q === 3 ? 0.04 : 0);
  }, { wrapU: true, skip: (u, v) => Math.floor(v * rows) % per === 1 });
  fix(g, -1);
  return stratify(g, strata, { row: ROW.ARCH, amp: 0, erosion: 0.02, fullH: true, seed: 8102, coord: (p, i) => coords[i] });
}
/** Winding put right: the average normal up (1) or down (-1). */
function fix(g, s) { const n = g.attributes.normal; let q = 0; for (let i = 0; i < n.count; i++) q += n.getY(i); if (q * s < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); } }

/** The eye's ring: a drum of courses standing up out of the roof round the opening, its lip turned out. */
export function eyeRing(strata, far = false) {
  const P = far ? [[1.8, 9.5], [1.75, 12.3], [2.7, 12.45], [2.35, 10.7]] : [[2.02, 9.62], [1.78, 9.66], [1.72, 10.2], [1.72, 12.0], [1.8, 12.42], [2.1, 12.5], [2.62, 12.46], [2.74, 12.3], [2.7, 12.1], [2.36, 11.86], [2.3, 11.2], [2.42, 10.95], [2.6, 10.7]];
  return revolve(strata, { row: ROW.ARCH, x: C.x, z: C.z, nu: far ? 10 : 44, nv: far ? P.length - 1 : (P.length - 1) * 2, amp: far ? 0 : 0.03, erosion: far ? 0 : 0.025, seed: 8103, coord: (p) => (p.y - FY) * 0.62 + 1.3,
    profile: (v, o) => { const f = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i; o[0] = lerp(P[i][0], P[i + 1][0], t); o[1] = FY + lerp(P[i][1], P[i + 1][1], t); return o; } });
}

/** One pillar: a plinth, a shaft that draws in a little, a spreading head. Worn at the height of a hand on the road's side. */
export function pillar(strata, P, far = false) {
  const H = P.h + 0.12, prof = [[0, 0.98], [0.42, 0.95], [0.5, 0.76], [H * 0.55, 0.64], [H - 1.05, 0.62], [H - 0.72, 0.72], [H - 0.42, 0.95], [H - 0.18, 1.12], [H, 1.12]];
  const at = (y) => { let i = 0; while (i < prof.length - 2 && prof[i + 1][0] < y) i++; const a = prof[i], b = prof[i + 1]; return lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0])); };
  const n = far ? 3 : Math.round(H / 0.155), ys = far ? [0, 0.45, H - 0.9, H] : null, face = P.a + Math.PI;
  return revolve(strata, { row: ROW.ARCH, x: P.x, z: P.z, nu: far ? 6 : 15, nv: n, amp: far ? 0 : 0.034, erosion: far ? 0 : 0.035, seed: 8200 + P.i, coord: (p) => (p.y - FY) * 0.5 + 2.2 + P.i * 0.013,
    profile: (v, o) => { const y = far ? ys[Math.round(v * 3)] : v * H; o[0] = at(y); o[1] = FY - (y === 0 ? 0.25 : 0) + y; return o; } });
  void face;
}

/** The timbers: one from every pillar up to the eye's ring, and the plate that runs round over the pillars' heads. */
export function timbers(strata) {
  const out = [], up = new THREE.Vector3(0, 1, 0);
  for (const P of PILLARS) {
    const r1 = PILLAR_R + 0.7, r0 = EYE + 0.02, a = P.a, sag = (t) => FY + ceilY(a, lerp(r1, r0, t)) - 0.17;
    out.push(sweep(strata, { row: ROW.WOOD, ref: up, nu: 7, nv: 12, seed: 8300 + P.i, amp: 0.02, erosion: 0.02, axisFree: false, radius: (t, th) => lerp(0.19, 0.14, t) * superSection(th, 3), coord: (p) => p.y * 0.35 + P.i * 1.9,
      path: (t, o) => { const r = lerp(r1, r0, t); return o.set(C.x + Math.cos(a) * r, sag(t), C.z + Math.sin(a) * r); } }));
  }
  const ring = (r, w, dy, nv, sd) => out.push(sweep(strata, { row: ROW.WOOD, ref: up, nu: 6, nv, seed: sd, amp: 0.015, erosion: 0.015, axisFree: false, radius: (t, th) => w * superSection(th, 3), coord: (p) => Math.atan2(p.z - C.z, p.x - C.x) * 0.9 + 4 + sd,
    path: (t, o) => { const a = t * TAU, q = r; return o.set(C.x + Math.cos(a) * q, FY + ceilY(a, q) - dy, C.z + Math.sin(a) * q); } }));
  ring(PILLAR_R - 0.02, 0.15, 0.3, 84, 11); ring(5.6, 0.1, 0.27, 48, 12);
  return out;
}

/** What is seen of the house from across the country: the same roof and pillars, plainly. */
export function farHouse(strata) {
  return mergeSed([roofTop(strata, 60, 7, true), eyeRing(strata, true), ...PILLARS.map((P) => pillar(strata, P, true))]);
}
void noise2; void smoothstep; void EYE_Y;
