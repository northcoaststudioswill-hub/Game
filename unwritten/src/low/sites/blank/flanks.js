// The two sides of the page, where the paper gives out and the bare ground goes on: brought there and put down, all of it.
//
//   DRYING (west)  where the sheets were made: a stone vat with the last of the pulp dried in it, the mould standing
//                  against it, three racks with the sheets still over their rails, a pile under a board and two stones;
//                  and five that blew off between there and the page, each put under a stone by somebody.
//   NEXT (east)    where the page was to go on: pegs and a cord round as much ground again, the first sheets of it down,
//                  their weights set out ready in a row, the paste gone hard in its tub with the brush standing in it.
//
// Nothing here says why they stopped. Two meshes for both (stone and sheets; wood), out of the Blank's own materials.
// Each is seen once, for a few words, as he comes up to it (`told`).

import * as THREE from 'three';
import { stratify, gridSurface, ROW } from '../../../world/strata.js';
import { prism, rect, circle, mergeSed, revolve } from '../../../world/sedgen.js';
import { bed } from '../../wild/shapes.js';
import { makeRng, noise2, lerp, smoothstep } from '../../../core/math.js';

export const VAT = { x: 618.5, z: -127.5, r: 1.25 };
/** The racks: middle, the way their rails run, and how each of their three sheets hangs (0 none, 1 whole, 2 slipped half off). */
export const RACKS = [{ x: 611, z: -133, yaw: 1.02, s: [1, 1, 2] }, { x: 607.4, z: -127.4, yaw: 1.1, s: [1, 0, 1] }, { x: 610.2, z: -120.4, yaw: 1.24, s: [2, 1, 1] }];
const PILE = { x: 622.6, z: -121.6, yaw: 0.35 };
const BLOWN = [[628.6, -126, 0.4], [635.2, -119.2, 1.9], [631.5, -134.6, 2.6], [642.4, -128.2, 0.9], [646.8, -121.6, 2.2]];
/** The ground set out in the east: corner, along (u) and across (v) in metres, yaw. */
export const NEXT = { x: 777, z: -141, u: 27, v: 19, yaw: -0.07 };
const at = (N, u, v) => { const c = Math.cos(N.yaw), s = Math.sin(N.yaw); return [N.x + u * c + v * s, N.z - u * s + v * c]; };
const TUB = at(NEXT, 9.6, 8.6), HALF = 1.62, SAG = 0.85;

export class Flanks {
  constructor(site) { this.site = site; this._t = 0; }
  *build() {
    const site = this.site, W = site.world, st = W.strata, C = W.collision, r = makeRng(5120), T = (x, z) => site.y(x, z), stone = [], wood = [];
    const cream = [bed(st, ROW.ARCH, 'bone'), bed(st, ROW.ARCH, 'cream', 1), bed(st, ROW.ARCH, 'bone', 1)], ochre = bed(st, ROW.ARCH, 'ochre'), glaze = bed(st, ROW.ARCH, 'turquoise');
    const M4 = () => new THREE.Matrix4(), solid = (x, z, R, y0, y1) => C.addCylinder({ x, z, r: R, y0: y0 - 1, y1, climbable: false, blocksCamera: false, tag: 'blank' });
    /** A stick of timber from a to b. */
    const stick = (a, b, r0, k = 0, r1 = r0 * 0.86) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), g = new THREE.CylinderGeometry(r1, r0, l, 7, 3, false).applyMatrix4(M4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(l)))).applyMatrix4(M4().makeTranslation((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)); wood.push(stratify(g, st, { row: ROW.WOOD, amp: 0.004, erosion: 0.004, coord: (p) => p.y * 0.09 + k })); };
    const plank = (x, y, z, hx, hy, hz, yaw, k = 0, tip = 0) => { wood.push(stratify(new THREE.BoxGeometry(hx * 2, hy * 2, hz * 2, 4, 1, 1).applyMatrix4(M4().makeRotationX(tip)).applyMatrix4(M4().makeRotationY(yaw)).applyMatrix4(M4().makeTranslation(x, y, z)), st, { row: ROW.WOOD, amp: 0.003, erosion: 0.004, coord: (p) => (p.y - y) * 0.3 + k })); };
    /** A sheet: fn(u, v, p), both its faces; k: which of the pale beds. */
    const sheet = (nu, nv, fn, k, both = true) => { for (const flip of both ? [false, true] : [true]) { const g = stratify(gridSurface(nu, nv, fn, { flip }), st, { row: ROW.ARCH, amp: 0, erosion: 0, coord: () => cream[k % 3] }), a = g.attributes.aSed; for (let i = 0; i < a.count; i++) a.setY(i, 0.97 - 0.12 * noise2(i * 0.37 + k, k * 2.1)); stone.push(g); } };
    const rock = (x, z, s, k, y = T(x, z)) => { stone.push(revolve(st, { x, z, nu: 11, nv: 6, amp: 0.05, erosion: 0.04, seed: 700 + k, profile: (v) => [Math.max(0.002, s * 1.2 * Math.sin(Math.PI * (0.08 + 0.92 * v)) ** 0.7), y - 0.06 + s * 0.86 * (0.5 - 0.5 * Math.cos(Math.PI * v))], coord: (p) => p.y * 2 + k * 0.41 })); };
    /** A sheet lying on the ground, one corner of it lifted. */
    const lying = (x, z, yaw, hx, hz, k, curl = 0.1, up = 0.03) => { const c = Math.cos(yaw), s = Math.sin(yaw); sheet(7, 6, (u, v, p) => { const a = (u * 2 - 1) * hx, b = (v * 2 - 1) * hz, X = x + a * c + b * s, Z = z - a * s + b * c, A = u * 2 - 1, B = v * 2 - 1, far = (k & 1 ? A : -A) * 0.6 + (k & 2 ? B : -B) * 0.8, e = smoothstep(0.35, 1.38, far) ** 1.6 + 0.16 * smoothstep(0.7, 1.4, -far); p.set(X, T(X, Z) + up + curl * e + 0.02 * noise2(X * 2.1 + k, Z * 2.1) * (curl > 0.03 ? 1 : 0), Z); }, k, curl > 0.03); };

    // ---- west: the vat, cut from one block; the pulp in it dried to a skin that has shrunk from the wall and cracked across
    { const { x, z, r: R } = VAT, y = T(x, z);
      stone.push(revolve(st, { x, z, nu: 30, nv: 14, amp: 0.02, erosion: 0.02, seed: 11, profile: (v) => (v < 0.55 ? [R * lerp(0.9, 1.04, v / 0.55), y - 0.3 + 1.0 * v / 0.55] : v < 0.65 ? [R * lerp(1.04, 0.86, (v - 0.55) / 0.1), y + 0.72] : [Math.max(0.01, R * lerp(0.85, 0, (v - 0.65) / 0.35)), y + lerp(0.62, 0.3, Math.min(1, (v - 0.65) / 0.1))]) })); yield;
      sheet(18, 3, (u, v, p) => { const a = u * 5.9 + 0.3, q = R * 0.8 * v * (0.93 + 0.1 * noise2(u * 9, 3)); p.set(x + Math.cos(a) * q, y + 0.36 + 0.09 * v * v * (0.4 + noise2(u * 14, 8)), z + Math.sin(a) * q); }, 1);
      C.addCylinder({ x, z, r: R * 1.02, y0: y - 1, y1: y + 0.72, climbable: false, blocksCamera: false, tag: 'blank' });
      // the band of glaze it was filled to
      stone.push(stratify(new THREE.TorusGeometry(R * 1.035, 0.022, 5, 30).applyMatrix4(M4().makeRotationX(Math.PI / 2)).applyMatrix4(M4().makeTranslation(x, y + 0.5, z)), st, { row: ROW.ARCH, amp: 0, erosion: 0, coord: () => glaze })); yield;
      // the mould, leaned on it: a frame, and the withies the water ran out through
      const mx = x + 1.42, mz = z + 0.62, yaw = 0.95, c = Math.cos(yaw), s = Math.sin(yaw), P = (u, v) => [mx + u * c - v * 0.42 * s, T(mx, mz) + 0.03 + v * 1.28, mz - u * s - v * 0.42 * c];
      for (const u of [-0.85, 0.85]) stick(P(u, 0), P(u, 1), 0.034, u); for (const v of [0.02, 0.98]) stick(P(-0.88, v), P(0.88, v), 0.034, v); for (let i = 1; i < 15; i++) stick(P(-0.85 + i * 0.1133, 0.03), P(-0.85 + i * 0.1133, 0.97), 0.007, i); for (const v of [0.35, 0.67]) stick(P(-0.85, v), P(0.85, v), 0.014, v);
      // the paddle it was stirred with, in the vat yet
      stick([x - 0.55, y + 0.3, z + 0.2], [x - 1.5, y + 1.72, z - 0.35], 0.026, 0.3); }
    yield;
    // the racks: two crossed pairs of legs and a rail, and the sheets put over the rail
    RACKS.forEach((K, q) => {
      const ux = Math.cos(K.yaw), uz = -Math.sin(K.yaw), nx = -uz, nz = ux, L = 2.75, top = T(K.x, K.z) + 1.92, P = (u, n, y) => [K.x + ux * u + nx * n, y, K.z + uz * u + nz * n];
      for (const e of [-1, 1]) { const u = e * (L - 0.25); for (const n of [-1, 1]) { const f = P(u, n * 0.62, 0); f[1] = T(f[0], f[2]) - 0.12; stick(f, P(u, -n * 0.1, top + 0.24), 0.05, q + n); } const g = P(u, 0, 0); solid(g[0], g[2], 0.34, T(g[0], g[2]), top + 0.1); stick(P(u, -0.36, T(g[0], g[2]) + 0.72), P(u, 0.36, T(g[0], g[2]) + 0.72), 0.026, q * 0.7); }
      stick(P(-L - 0.12, 0, top), P(L + 0.12, 0, top + 0.02), 0.045, q + 0.4);
      K.s.forEach((s, i) => { if (!s) return; const m = (i - 1) * 1.72, a = s === 2 ? HALF * 1.45 : HALF * (0.98 + 0.1 * r()), b = s === 2 ? 0.34 : HALF * (0.9 + 0.1 * r()), all = a + b, sd = r() * 9, w = 0.74, sn = i % 2 ? -1 : 1;
        // (v: along the sheet, over the rail at a; it hangs away from the rail a little, bellied, its foot curled)
        sheet(5, 15, (u, v, p) => { const t = v * all - a, d = Math.abs(t), side = t < 0 ? sn : -sn, over = Math.min(1, d / 0.09), drop = Math.max(0, d - 0.07), f = drop / 1.6, g = P(m + (u * 2 - 1) * w, side * (0.05 * over + 0.1 * f + 0.09 * Math.sin(f * 3) * noise2(u * 1.7 + sd, 2) + 0.22 * f * f * noise2(sd, u * 1.2)), top + 0.055 - 0.02 * over - drop); const gy = T(g[0], g[2]) + 0.02; if (g[1] < gy) { const k = gy - g[1]; g[1] = gy + 0.02 * Math.sin(k * 9); g[0] += nx * side * k * 0.9; g[2] += nz * side * k * 0.9; } p.set(g[0], g[1], g[2]); }, i + q); });
      // (the sheets stop him, as the rail does; he can go round either end)
      { const [x, , z] = P(0, 0, 0); C.addBox({ x, z, hx: L, hz: 0.2, yaw: K.yaw, y0: T(x, z) - 1, y1: top, climbable: false, walkable: false, blocksCamera: false, tag: 'blank' }); }
    }); yield;
    // the pile, a board on it, two stones on that
    { const { x, z, yaw } = PILE, y = T(x, z); for (const e of [-0.5, 0.5]) plank(x + Math.cos(yaw) * e, y + 0.04, z - Math.sin(yaw) * e, 0.05, 0.07, 0.72, yaw, 0.4);
      for (let i = 0; i < 9; i++) stone.push(prism(st, { outline: rect(x + (r() - 0.5) * 0.09, z + (r() - 0.5) * 0.09, 0.82, 0.62, yaw + (r() - 0.5) * 0.09), y0: y + 0.11 + i * 0.045, y1: y + 0.147 + i * 0.045, rowH: 0.05, maxSeg: 0.8, amp: 0, erosion: 0.012, seed: 40 + i, coord: () => cream[i % 3] }));
      plank(x, y + 0.545, z, 0.78, 0.022, 0.5, yaw + 0.05, 1.1); rock(x - 0.3, z + 0.1, 0.22, 1, y + 0.6); rock(x + 0.34, z - 0.06, 0.18, 2, y + 0.6);
      C.addBox({ x, z, hx: 0.82, hz: 0.62, yaw, y0: y - 1, y1: y + 0.57, climbable: false, blocksCamera: false, tag: 'blank' }); }
    // and those that blew off, on the way to the page
    BLOWN.forEach(([x, z, yaw], i) => { lying(x, z, yaw, 0.74, 1.0, i, 0.3); const ox = 0.25 * (r() - 0.5), oz = 0.4 * (r() - 0.5); rock(x + ox, z + oz, 0.2 + 0.05 * r(), 10 + i); }); yield;

    // ---- east: the pegs and the cord round it
    { const c = [[0, 0], [NEXT.u, 0], [NEXT.u, NEXT.v], [0, NEXT.v]], E = [];
      for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6.5); for (let k = 0; k < n; k++) E.push(at(NEXT, lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n))); }
      const H = E.map(([x, z], i) => { const y = T(x, z), l = 0.06 * Math.sin(i * 2.3); stick([x, y - 0.3, z], [x + l, y + 0.52, z + l * 0.6], 0.036, i, 0.045); return [x + l * 0.85, y + 0.43, z + l * 0.5]; });
      H.forEach((a, i) => { if (i === 8) return; const b = H[(i + 1) % H.length], P = []; for (let k = 0; k <= 5; k++) { const t = k / 5, x = lerp(a[0], b[0], t), z = lerp(a[2], b[2], t); P.push(new THREE.Vector3(x, Math.max(T(x, z) + 0.02, lerp(a[1], b[1], t) - 0.34 * t * (1 - t)), z)); } wood.push(stratify(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 7, 0.011, 4), st, { row: ROW.WOOD, amp: 0, erosion: 0, coord: () => 1.9 })); });
      // (one length of it has come off its peg, and lies)
      { const a = H[8], P = []; for (let k = 0; k <= 9; k++) { const t = k / 9, x = a[0] + 4.6 * t * Math.cos(2.4 + t), z = a[2] + 3.4 * t * Math.sin(2.2 + 1.7 * t); P.push(new THREE.Vector3(x, k ? T(x, z) + 0.03 : a[1], z)); } wood.push(stratify(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 20, 0.011, 4), st, { row: ROW.WOOD, amp: 0, erosion: 0, coord: () => 1.9 })); } }
    yield;
    // the first of it down, lapped a hand's breadth, along the side nearest the page: seven, and the eighth not pressed flat
    { let k = 0; for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2], [1, 2]]) { const [x, z] = at(NEXT, 1.75 + i * 2.75, 2.1 + j * 3.6); lying(x, z, NEXT.yaw + 0.012 * (k % 3 - 1), 1.45, 1.88, k, 0.014, 0.02 + 0.006 * ((i + j) & 1)); k++; if (k % 3 === 0) yield; }
      const [x, z] = at(NEXT, 7.4, 5.8); lying(x, z, NEXT.yaw + 0.09, 1.4, 1.85, 2, 0.42, 0.035); rock(...at(NEXT, 6.5, 4.6), 0.2, 31); solid(...at(NEXT, 6.5, 4.6), 0.2, T(x, z), T(x, z) + 0.17);
      // a roll of them, tied, and the board they knelt on
      const [rx, rz] = at(NEXT, 11.8, 5.4), y = T(rx, rz), yaw = 0.5, c = Math.cos(yaw), s = Math.sin(yaw); sheet(4, 40, (u, v, p) => { const a = v * TAU * 3.1, R = 0.2 - 0.036 * v * 3.1, l = (u * 2 - 1) * 1.4 + 0.05 * Math.sin(v * 7); p.set(rx + c * l + s * Math.cos(a) * R, y + 0.2 + Math.sin(a) * R, rz - s * l + c * Math.cos(a) * R); }, 0);
      for (const e of [-0.7, 0.6]) stone.push(stratify(new THREE.TorusGeometry(0.212, 0.016, 5, 16).applyMatrix4(M4().makeRotationY(Math.PI / 2 + yaw)).applyMatrix4(M4().makeTranslation(rx + c * e, y + 0.2, rz - s * e)), st, { row: ROW.ARCH, amp: 0, erosion: 0, coord: () => ochre }));
      C.addBox({ x: rx, z: rz, hx: 1.4, hz: 0.2, yaw, y0: y - 1, y1: y + 0.38, climbable: false, blocksCamera: false, tag: 'blank' });
      const [bx, bz] = at(NEXT, 9.0, 7.4), by = T(bx, bz); plank(bx, by + 0.1, bz, 0.42, 0.018, 0.2, 0.2, 0.6); for (const e of [-0.3, 0.3]) plank(bx + e, by + 0.04, bz - e * 0.2, 0.03, 0.045, 0.18, 0.2, 0.3); }
    // the tub of paste, and the brush in it
    { const [x, z] = TUB, y = T(x, z), R = 0.33; stone.push(revolve(st, { x, z, nu: 20, nv: 9, amp: 0.004, erosion: 0.006, seed: 21, profile: (v) => (v < 0.6 ? [R * (0.78 + 0.22 * Math.sin(v / 0.6 * 1.57)), y - 0.04 + 0.44 * v / 0.6] : v < 0.7 ? [R * 0.88, y + 0.39] : [Math.max(0.002, R * 0.86 * (1 - (v - 0.7) / 0.3)), y + 0.3 + 0.04 * (v - 0.7)]), coord: (p) => (p.y > y + 0.28 && Math.hypot(p.x - x, p.z - z) < R * 0.87 ? cream[0] : 1.2 + p.y * 1.4) }));
      stick([x + 0.05, y + 0.27, z], [x + 0.32, y + 1.12, z - 0.16], 0.022, 0.2); plank(x + 0.06, y + 0.36, z - 0.01, 0.12, 0.09, 0.035, 0.5, bed(st, ROW.WOOD, 'ochre')); solid(x, z, R, y, y + 0.42); }
    // the weights for it, brought and set in a row along the far cord, biggest first
    for (let i = 0; i < 11; i++) { const [x, z] = at(NEXT, 14 + i * 1.02, NEXT.v - 1.1 + 0.1 * Math.sin(i * 2)), s = 0.36 - i * 0.014, y = T(x, z); if (i % 3 === 1) stone.push(prism(st, { outline: rect(x, z, s * 1.1, s * 0.74, 0.1 * Math.sin(i * 3)), y0: y - 0.12, y1: y + s * 0.8, rowH: 0.12, maxSeg: 0.4, amp: 0.03, erosion: 0.03, seed: 740 + i })); else rock(x, z, s, 40 + i); solid(x, z, s, y, y + s * 0.8); if (i % 4 === 3) yield; }
    void circle;
    site.mesh(mergeSed(stone), W.mats.arch, { name: 'blank-flank-stone' }); yield; site.mesh(mergeSed(wood), W.mats.wood, { name: 'blank-flank-wood' }); yield;
  }
  /** Told once each, as he comes up to them. */
  update(dt, p) {
    if ((this._t -= dt) > 0) return; this._t = 0.4; const S = this.site;
    if (!S.has('lowBlankVat') && Math.hypot(p.x - VAT.x, p.z - VAT.z) < 4.3 && S.flag('lowBlankVat')) S.toast('Where the sheets were made', 'A vat, with the last of the pulp dried in it, and the mould leaned where it could drip. The sheets on the racks are dry. They have been dry a long time. Nobody came to take them down.', 8);
    if (!S.has('lowBlankNext') && Math.hypot(p.x - TUB[0], p.z - TUB[1]) < 4.2 && S.flag('lowBlankNext')) S.toast('Room for more', 'Pegs and a cord, round as much ground again as the page has. A few sheets are down. The stones for the rest are set out ready, and the paste has gone hard with the brush standing in it.', 8);
  }
}
const TAU = Math.PI * 2;
