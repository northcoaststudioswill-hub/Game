// What stands in and round the dry bed (ground.js): the walls on its bends, the dry falls at its head with the hollow
// under its lip and the two blocks he climbs out by, boulders where the water left them, the clay pan at its end.
// Builders are generators (forms.js steps them a few milliseconds a frame). B: see forms.js.

import { lerp, clamp, clamp01, smoothstep, makeRng, noise2, fbm2, TAU } from '../../core/math.js';
import { face, mass, boulder, chain } from './rock.js';
import { washLine, wallOut, footY, LIP, TOP } from './ground.js';
import { landField } from '../height.js';
import { WASH } from './plan.js';
import { ROW } from '../../world/strata.js';
import { prism } from '../../world/sedgen.js';

/** The land beside the bed, as it was before the water. */
const land = (x, z) => landField(x, z);

/** The walls between samples i0 and i1 of the bed's line: where a side stands steeper than a slope, its face. */
export function* walls(B, i0, i1) {
  const L = washLine();
  for (const side of [0, 1]) {
    const sg = side ? 1 : -1; let run = [];
    const flush = function* () {
      if (run.length > 2) {
        B.stone.push(face(B.strata, run, { amp: 0.26, erosion: 0.34, fracture: 0.3, minBed: 0.42, batter: 0.3, seed: 31 + i0 + side, back: [0.55, 1.3, 3.1], capY: (x, z, b) => land(x, z) + (b > 2 ? -0.06 : 0.05 * (1 - b / 2)) }));
        chain(B.C, run, { th: TOP, pad: 0.3, step: 2, walkable: true, climbable: true, lift: 0.02, tag: 'low-wash', camera: false });
        yield;
        // (what has come off it lies at its foot, inside the bed but never across it)
        for (let k = 3; k < run.length - 3; k += 4 + (k * 7 % 5)) { const p = run[k], r = 0.28 + 0.5 * noise2(k * 1.9, side + i0); if (p.top - p.bot < 1.8) continue; const x = p.x + p.nx * (0.5 + r), z = p.z + p.nz * (0.5 + r); B.stone.push(boulder(B.strata, x, B.y(x, z), z, r, 40 + k + side * 9)); if (r > 0.42) B.C.addCylinder({ x, z, r: r * 0.95, y0: p.bot - 1, y1: B.y(x, z) + r * 1.15, climbable: false, tag: 'low-wash' }); }
        yield;
      }
      run = [];
    };
    for (let i = Math.max(1, i0); i < Math.min(L.length - 1, i1); i++) {
      const a = L[i], cut = a.cut[side], o = a.hw + wallOut(cut), nx = -a.tz * sg, nz = a.tx * sg, x = a.x + nx * o, z = a.z + nz * o, top = land(x, z), bot = footY(a.floor, top, cut), h = top - bot;
      if (h > 0.45 && a.dep > 0.9) {
        // (each end of a run is turned into the bank, so it has no edge to see behind)
        if (!run.length) run.push({ x: x + nx * 1.2, z: z + nz * 1.2, nx: -nx, nz: -nz, top: top + 0.02, bot: top - 0.5 });
        const last = run[run.length - 1]; if (Math.hypot(last.x - x, last.z - z) < 0.5) continue;
        run.push({ x, z, nx: -nx, nz: -nz, top: top + 0.03, bot: bot - 0.5 }); run.e = { x: x + nx * 1.2, z: z + nz * 1.2, nx: -nx, nz: -nz, top: top + 0.02, bot: top - 0.5 };
      } else { if (run.e) run.push(run.e); yield* flush(); }
    }
    if (run.e) run.push(run.e); yield* flush();
  }
}

/** The falls: their walls round the pool, the hollow under the lip, the lip, and the blocks he climbs. */
export const FALLS = (() => { let c = null; return () => {
  if (c) return c; const a = washLine()[0], bx = -a.tx, bz = -a.tz;                       // b: back, up the way the water came
  const at = (al, la) => [a.x + bx * al - a.tz * la, a.z + bz * al + a.tx * la];
  return (c = { ...a, bx, bz, at, top: land(...at(8, 0)), cup: at(LIP.a0 + 0.15, 0.3) });
}; })();
export function* falls(B) {
  const F = FALLS(), L = washLine(), { hw } = F, R = hw + 0.3, pts = [];
  const push = (x, z, nx, nz, over) => pts.push({ x, z, nx, nz, top: (over ?? land(x, z)) + 0.03, bot: F.floor - 0.5 });
  // round from one side of the bed to the other, in at the hollow and out again
  const aw = Math.asin((LIP.w) / R), arc = (a0, a1, n) => { for (let i = 0; i <= n; i++) { const t = lerp(a0, a1, i / n), [x, z] = F.at(Math.cos(t) * R, Math.sin(t) * R), [cx, cz] = F.at(0, 0); push(x, z, (cx - x) / R, (cz - z) / R); } };
  // (its ends run on down the bed a little, past where the bed's own walls begin)
  const on = (al, la) => { const [x, z] = F.at(al, la); push(x, z, F.tz * Math.sign(la), -F.tx * Math.sign(la)); };
  on(-2.8, -R + 0.42); on(-1.4, -R + 0.12);
  arc(-Math.PI / 2, -aw, 11);
  for (let i = 1; i <= 5; i++) { const al = lerp(Math.cos(aw) * R, LIP.a1, i / 5), [x, z] = F.at(al, -LIP.w); push(x, z, -F.tz, F.tx, F.floor + LIP.roof + 0.5); }
  for (let i = 1; i < 7; i++) { const la = lerp(-LIP.w, LIP.w, i / 7), [x, z] = F.at(LIP.a1 + 0.5 * Math.sin(i / 7 * Math.PI), la); push(x, z, F.tx, F.tz, F.floor + LIP.roof + 0.5); }
  for (let i = 5; i >= 1; i--) { const al = lerp(Math.cos(aw) * R, LIP.a1, i / 5), [x, z] = F.at(al, LIP.w); push(x, z, F.tz, -F.tx, F.floor + LIP.roof + 0.5); }
  arc(aw, Math.PI / 2, 11); on(-1.4, R - 0.12); on(-2.8, R - 0.42);
  const inHollow = (p) => p.top < F.floor + LIP.roof + 1;
  B.stone.push(face(B.strata, pts, { amp: 0.26, erosion: 0.3, fracture: 0.3, minBed: 0.42, batter: 0.2, seed: 77, back: [0.5, 1.3, 3.1], capY: (x, z, b, p) => (inHollow(p) ? p.top : land(x, z) + (b > 2 ? -0.06 : 0.04)) }));
  if (B.C) for (const c of [pts.slice(0, 15), pts.slice(13, 19), pts.slice(18, 25), pts.slice(24, 31), pts.slice(29)]) chain(B.C, c, { th: inHollow(c[2]) ? 1.7 : TOP, pad: 0.2, step: 2, walkable: !inHollow(c[2]), climbable: !inHollow(c[2]), tag: 'low-falls' });
  yield;
  // the lip: a thick bed the water ran over, worn into a groove where it left it
  const at = F.at, o = [[LIP.a1 + 2.6, -LIP.w - 2.5], [R * 0.93, -LIP.w - 2.2], [LIP.a0 - 0.6, -LIP.w + 0.5], [LIP.a0 - 1.0, 0], [LIP.a0 - 0.5, LIP.w - 0.4], [R * 0.93, LIP.w + 2.2], [LIP.a1 + 2.6, LIP.w + 2.5]].map(([a, l]) => at(a, l));
  const groove = (x, z) => { const la = (x - F.x) * -F.tz + (z - F.z) * F.tx, al = (x - F.x) * F.bx + (z - F.z) * F.bz; return land(x, z) + 0.06 - 0.4 * Math.exp(-(la * la) / 0.8) * smoothstep(LIP.a1 + 0.6, LIP.a0 + 0.8, al); };
  B.stone.push(mass(B.strata, { poly: o, ease: 0, y0: F.floor + LIP.roof, top: groove, seg: 0.7, under: true, belly: 0.1, dome: 0, rings: 5, amp: 0.24, erosion: 0.24, fracture: 0.3, minBed: 0.4, inset: (v) => 0.7 * (1 - smoothstep(0, 0.45, v)), seed: 78 }));
  if (B.C) { const [x, z] = at((LIP.a0 + LIP.a1) / 2 + 1.05, 0); B.C.addBox({ x, z, hx: LIP.w + 2.4, hz: (LIP.a1 - LIP.a0) / 2 + 1.55, yaw: Math.atan2(F.bx, F.bz), y0: F.floor + LIP.roof, y1: land(x, z) + 0.02, walkable: true, climbable: false, tag: 'low-falls' }); }
  yield;
  // two blocks against the wall on the sunny side: up, and up, and out
  const top = land(...at(1.5, R + 0.8)), H = top - F.floor;
  for (const [k, al, la, hx, hz] of [[1, 0.6, R - 1.7, 1.9, 2.1], [2, 2.2, R - 0.55, 1.7, 1.25]]) {
    const [x, z] = at(al, la), y1 = F.floor + 0.1 + (H - 0.1) * k / 3, yaw = Math.atan2(F.bx, F.bz), c = Math.cos(yaw), s = Math.sin(yaw), q = [[-hz, -hx], [hz, -hx], [hz, hx], [-hz, hx]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]);
    B.stone.push(mass(B.strata, { poly: q, ease: 0, y0: F.floor - 0.5, top: y1 - 0.05, seg: 0.8, amp: 0.1, erosion: 0.1, fracture: 0.16, minBed: 0.4, dome: 0.05, seed: 80 + k }));
    if (B.C) B.C.addBox({ x, z, hx: hz, hz: hx, yaw, y0: F.floor - 1, y1, walkable: true, climbable: true, tag: 'low-falls-step' });
    yield;
  }
  if (B.far) return;
  // and what fell from the lip, long before: round the pool, clear of the way in
  for (const [al, la, r, s] of [[3.6, -4.3, 1.1, 90], [1.9, -5.4, 0.7, 91], [4.9, -3.4, 0.55, 92], [-0.8, -5.7, 0.5, 93], [4.7, 3.0, 0.5, 95]]) { const [x, z] = at(al, la), y = B.y(x, z); B.stone.push(boulder(B.strata, x, y, z, r, s)); B.C.addCylinder({ x, z, r: r * 0.98, y0: y - 1, y1: y + r * 1.2, climbable: false, tag: 'low-falls' }); }
  yield; void L;
}

/** The pan: what the last water left, dried into plates that have curled at their edges. */
export function* pan(B) {
  const { x: X, z: Z, r: R } = WASH.pan, g = makeRng(4411), cells = [], N = 74;
  for (let i = 0; i < N; i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / N) * R; cells.push([X + Math.cos(a) * q + g.range(-0.5, 0.5), Z + Math.sin(a) * q * 0.82 + g.range(-0.5, 0.5)]); }
  let c = 0;
  for (let i = 0; i < N; i++) {
    const [x, z] = cells[i], d = Math.hypot(x - X, (z - Z) / 0.82) / R, poly = cellPoly(cells, i, 0.03 + 0.05 * d, 1.6); if (!poly || poly.length < 3) continue;
    if (g() < 0.5 * smoothstep(0.55, 1, d)) continue;
    const y = B.y(x, z), up = 0.03 + 0.05 * g(); let far = 0.1; for (const p of poly) far = Math.max(far, Math.hypot(p[0] - x, p[1] - z));
    B.floor.push(prism(B.strata, { row: ROW.STONE, outline: poly, y0: y - 0.12, top: (px, pz) => B.y(px, pz) + 0.02 + up * Math.pow(Math.hypot(px - x, pz - z) / far, 2), rowH: 0.3, maxSeg: 2, amp: 0.006, erosion: 0.012, seed: 4400 + i, chamfer: 0.02, coord: () => -3.2 + 0.3 * noise2(i, 2), capCoord: () => -3.05 + 0.4 * noise2(i, 5), capLift: -up * 0.8, capRings: 1 }));
    if (++c % 9 === 0) yield;
  }
}
/** Point i's own cell among pts (every point nearer it than any other), `gap` back from its neighbours, no further than lim. */
export function cellPoly(pts, i, gap, lim, gapOf = null) {
  const [x, z] = pts[i]; let P = [];
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; P.push([x + Math.cos(a) * lim, z + Math.sin(a) * lim]); }
  for (let j = 0; j < pts.length && P.length; j++) {
    if (j === i) continue; const dx = pts[j][0] - x, dz = pts[j][1] - z, l = Math.hypot(dx, dz); if (l > lim * 2.2) continue;
    const nx = dx / l, nz = dz / l, m = l / 2 - (gapOf ? gapOf(i, j) : gap), Q = [];
    for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], da = (a[0] - x) * nx + (a[1] - z) * nz - m, db = (b[0] - x) * nx + (b[1] - z) * nz - m; if (da <= 0) Q.push(a); if ((da < 0) !== (db < 0)) { const t = da / (da - db); Q.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } }
    P = Q;
  }
  return P.length > 2 ? P : null;
}
void clamp; void clamp01; void fbm2;
