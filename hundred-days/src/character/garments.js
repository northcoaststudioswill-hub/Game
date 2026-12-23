/**
 * The wardrobe: every garment, cut from the TorsoForm / limb forms and sewn into one Cloth.
 *
 * Coats, shirts and waistcoats are one continuous sheet with real armholes; a set-in sleeve starts
 * from exactly the points of that armhole and shares their skin weights, so the shoulder stays closed
 * whatever the arm does. Trims, collars, lapels, cuffs and pockets are pieces laid on that surface.
 */
import * as THREE from 'three';
import { TorsoForm, legForm, armForm, sstep, lerp, clamp, bell, curve } from './form.js';
import { Cloth, Surface, FAR, finish, shade, lined, band, patch, button, seatOn, wrinkle } from './tailor.js';
import { dn, rbox, sphere, cyl, torus, xf } from './geom.js';
import { METAL_COLORS } from './materials.js';
import { SCARF } from './rig.js';

const PI = Math.PI, TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// The armhole in surface coordinates (th, h) on the left; mirrored on the right.
const HOLE = { a: 1.59, A: 0.7, h0: -0.26, h1: 0.52 };
HOLE.h = (HOLE.h0 + HOLE.h1) / 2; HOLE.B = (HOLE.h1 - HOLE.h0) / 2;
const wrapPi = (a) => { a = ((a + PI) % TAU + TAU) % TAU - PI; return a; };
/** Distance from the armhole in armhole sizes: 1 on the seam, larger on the body. */
function holeNorm(th, h) { const t = Math.abs(wrapPi(th)); return Math.hypot((t - HOLE.a) / HOLE.A, (h - HOLE.h) / HOLE.B); }

export class Outfit {
  constructor(rig, dna, armR, legR) {
    this.rig = rig; this.dna = dna; this.M = rig.M; this.H = rig.M.H;
    this.C = new Cloth(rig);
    this.skin = TorsoForm.body(this.M);
    this.form = this.skin; // outermost layer so far
    this.arm = armR || armForm(this.M); this.leg = legR || legForm(this.M);
    this.relief = 0; // how far the outer layer's folds stand off its form
    this.hidden = new Set(); this.cloth = {}; this.skirt = null; this.layers = 0;
    this.seed = dna.seed % 97;
    this.wear = dna.condition.wear;
    this.metal = finish(METAL_COLORS[dna.finish.metal], 'brass');
    this.sleeveEnd = 0;
  }
  thick(bones, t) { for (const b of bones) this.cloth[b] = Math.max(this.cloth[b] || 0, t); }
  hide(...t) { t.forEach((x) => this.hidden.add(x)); }

  /* ---------------- weights ---------------- */

  spine(y) {
    const Y = this.M.Y, H = this.H, k1 = sstep(Y.spine1 - 0.03 * H, Y.spine1 + 0.025 * H, y), k2 = sstep(Y.spine2 - 0.03 * H, Y.spine2 + 0.03 * H, y), k3 = sstep(Y.chest - 0.035 * H, Y.chest + 0.03 * H, y);
    return ['hips', 1 - k1, 'spine1', k1 * (1 - k2), 'spine2', k1 * k2 * (1 - k3), 'chest', k1 * k2 * k3];
  }
  /** Torso cloth: spine by height, giving way to the arm round the armhole and the neck at the collar. */
  torsoW(th, h, y) {
    const w = this.spine(y);
    const t = wrapPi(th), sd = t > 0 ? 'L' : 'R', q = holeNorm(th, h);
    const f = 1 - sstep(0.9, 2.1, q);
    if (f > 0 && h > -1.2) {
      const up = sstep(-0.35, 0.4, h);
      const a = f * lerp(0.5, 0.42, up), c = f * lerp(0.08, 0.3, up), r = 1 - a - c;
      for (let i = 1; i < 8; i += 2) w[i] *= r;
      w.push('upperArm_' + sd, a, 'clav_' + sd, c);
    }
    if (h > 0.8) { const n = sstep(0.85, 1.1, h) * 0.35; for (let i = 1; i < w.length; i += 2) w[i] *= 1 - n; w.push('neck', n); }
    return w;
  }
  /** Skirts hang from eight sprung columns: hips at the waist, then the two nearest columns. */
  skirtW(th, y, top = 0) {
    const H = this.H, d = this.M.Y.hips - 0.01 * H - y; // below the column roots
    const free = sstep(top * H, (top + 0.045) * H, d), a = ((th % TAU) + TAU) % TAU, f = a / (PI / 4), c0 = Math.floor(f) % 8, c1 = (c0 + 1) % 8, u = f - Math.floor(f);
    const s = sstep(0.13 * 0.75 * H, 0.13 * 1.25 * H, d);
    const w = free < 1 ? this.spine(y).map((v, i) => (i % 2 ? v * (1 - free) : v)) : [];
    w.push(`sk${c0}a`, free * (1 - u) * (1 - s), `sk${c1}a`, free * u * (1 - s), `sk${c0}b`, free * (1 - u) * s, `sk${c1}b`, free * u * s);
    return w;
  }

  /* ---------------- the torso sheet ---------------- */

  /**
   * g: { form, fin, hem(th) -> h, neck(th) -> h, open(h) -> [left, right] | null, fold(th, h, y) -> m,
   *      skirt: hangs free below the hips, holes, cull(th, h), lining }
   * Returns { S: Surface, loops: {L, R}, g }.
   */
  torso(g) {
    const F = g.form, C = this.C, H = this.H, M = this.M, far = FAR();
    const hemOf = typeof g.hem === 'function' ? g.hem : () => g.hem;
    const neckOf = typeof g.neck === 'function' ? g.neck : () => g.neck ?? 1;
    const fold = g.fold || null, dir = V();
    const at = (th, h, out) => {
      F.point(th, h, out);
      if (fold) { const m = fold(wrapPi(th), h, out.y); if (m) { dir.set(out.x, 0, out.z - F.neck.z).normalize(); out.addScaledVector(dir, m); } }
      return out;
    };
    const free = M.Y.hips - 0.012 * H;
    const w = (th, h, p) => (g.skirt && p.y < free ? this.skirtW(th, p.y, g.skirtTop || 0) : this.torsoW(th, h, p.y));
    const S = new Surface(at, w);
    if (g.draw === false) return { S, g, F, hemOf, neckOf };
    const D = g.dense || 1;
    const nF = dn(7 * D, 2), nH = far ? 4 : 8, nB = dn(7 * D, 2), half = nF + nH + nB, N = half * 2;
    const holes = g.holes !== false;
    const low = Math.max(1, Math.round(((HOLE.h0 - Math.min(hemOf(0), hemOf(PI))) * F.K) / (H * (far ? 0.06 : 0.0195)) * (g.rows || 1)));
    const nHr = far ? 3 : 7, nT = far ? 2 : 6, R = low + nHr + nT;
    const thA = HOLE.a - HOLE.A, thB = HOLE.a + HOLE.A;
    const map = (i, j) => {
      const right = i > half, q = right ? N - i : i; // 0 at the front edge, half at the back
      // rows first need an angle for the hem line: use the unwarped one
      const u = q <= nF ? lerp(0, thA, q / nF) : q <= nF + nH ? lerp(thA, thB, (q - nF) / nH) : lerp(thB, PI, (q - nF - nH) / nB);
      const sg = right ? -1 : 1;
      const hem = hemOf(sg * u), top = neckOf(sg * u);
      let h = j <= low ? lerp(hem, HOLE.h0, j / low) : j <= low + nHr ? lerp(HOLE.h0, HOLE.h1, (j - low) / nHr) : lerp(HOLE.h1, top, (j - low - nHr) / nT);
      h = Math.min(h, top);
      let th = u;
      if (holes) {
        const dx = (th - HOLE.a) / HOLE.A, dy = (h - HOLE.h) / HOLE.B, s = Math.max(Math.abs(dx), Math.abs(dy));
        if (s > 0.01 && s < 2.2) { const k = lerp(s / Math.hypot(dx, dy), 1, sstep(1, 2.2, s)); th = HOLE.a + dx * k * HOLE.A; h = HOLE.h + dy * k * HOLE.B; }
      }
      if (g.open) { // squeeze the front columns back to the opening edge
        const o = g.open(h), e = right ? o[1] : o[0], A = Math.max(thA, e + 0.12);
        th = th < thA ? e + (th / thA) * (A - e) : Math.max(th, A);
      }
      return [right ? TAU - th : th, h];
    };
    const inHole = (i, j) => { const q = i >= half ? N - 1 - i : i; return holes && q >= nF && q < nF + nH && j >= low && j < low + nHr; };
    const cull = g.cull;
    const sh = this.C.sheet(N, R, (i, j, o) => {
      const [th, h] = map(i, j);
      at(th, h, o.p); o.w = w(th, h, o.p);
      if (g.lift && th < 0.35) o.p.addScaledVector(S.normal(th, h, V()), g.lift); // wrapped-over left front
      o.u = th * 0.09 * H; o.v = o.p.y + (h > 0 ? h * 0.02 : 0);
      const q = holeNorm(th, h);
      o.k = (holes ? lerp(0.72, 1, sstep(1, 1.35, q)) : 1) * (g.shade ? g.shade(wrapPi(th), h, o.p.y) : 1);
      if (g.paint) { const f = g.paint(wrapPi(th), h, o.p.y); if (f) o.f = f; }
    }, { closed: !g.open, fin: g.fin, skip: (i, j) => inHole(i, j) || (cull && [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => cull(...map(i + a, j + b)))) });
    const loops = {};
    if (holes) for (const sd of ['L', 'R']) {
      const L = [], c0 = nF, c1 = nF + nH, r0 = low, r1 = low + nHr, cell = (c, r) => (sd === 'L' ? [c, r] : [N - c, r]);
      const ring = [];
      for (let c = c0; c < c1; c++) ring.push(cell(c, r1)); // over the top, front to back
      for (let r = r1; r > r0; r--) ring.push(cell(c1, r));
      for (let c = c1; c > c0; c--) ring.push(cell(c, r0));
      for (let r = r0; r < r1; r++) ring.push(cell(c0, r));
      for (const [c, r] of ring) {
        const s = sh.get(c, r), [th, h] = map(c, r);
        const dx = (Math.abs(wrapPi(th)) - HOLE.a) / HOLE.A, dy = (h - HOLE.h) / HOLE.B;
        L.push({ p: s.p, w: s.w, a: Math.atan2(dy, -dx), th, h }); // a: 0 front, PI/2 top, PI back
      }
      loops[sd] = L;
    }
    return { S, loops, g, F, hemOf, neckOf };
  }

  /** Thickness and binding round an armhole without a sleeve. */
  bindHoles(T, fin, r = 0.0022) {
    for (const sd of ['L', 'R']) this.C.cord(T.loops[sd].map((q) => q.p), T.loops[sd].map((q) => q.w), r * this.H, fin, { closed: true });
  }

  /* ---------------- sleeves ---------------- */

  /**
   * s: { fin, ease, end: depth below the shoulder joint, bell, puff, from (skip above), fold }
   * Returns per side the Surface of the sleeve (a: angle round the arm, b: depth, negative down).
   */
  sleeves(T, s) {
    const M = this.M, H = this.H, C = this.C, U = M.upperArm, out = {};
    const end = s.end ?? U + M.foreArm * 0.985, far = FAR();
    const ease = s.ease ?? 0.004 * H, cap = Math.min(0.5 * U, end * 0.75);
    const nA = far ? 3 : 6, nD = Math.max(1, Math.round((end - cap) / (H * (far ? 0.06 : 0.0155))));
    for (const sd of ['L', 'R']) {
      const sx = sd === 'L' ? 1 : -1, ua = 'upperArm_' + sd, fa = 'foreArm_' + sd, cl = 'clav_' + sd;
      const J = V().setFromMatrixPosition(this.rig.bones[ua].matrixWorld);
      const rad = (d, a) => { // a: 0 front, PI/2 lateral
        const [w, z] = this.arm(d), t = d / (U + M.foreArm);
        let e = ease + (s.puff || 0) * bell(d, U * 0.42, U * 0.3) + (s.wide || 0) * sstep(U * 0.6, U + M.foreArm, d) + (s.bell || 0) * sstep(U * 0.9, U + M.foreArm, d) ** 1.5;
        if (s.gather) e -= (ease + (s.puff || 0)) * 0.45 * sstep(end - 0.045 * H, end, d);
        // cloth breaks into a few sharp folds in the crook of the elbow and lies smooth above it; gathers have their own
        const f = (d - U) / (0.0088 * H) + Math.sin(a) * 1.5, crook = Math.max(0, Math.cos(a)), crease = 0.0032 * H * (0.55 - Math.pow(Math.abs(Math.sin(f)), 0.6)) * bell(d, U, 0.021 * H) * crook + 0.0022 * H * bell(d, U + 0.004 * H, 0.016 * H) * Math.max(0, -Math.cos(a));
        const soft = 0.0005 * H * wrinkle(d * 1.6, a * 0.05, t, this.seed + (sx > 0 ? 0 : 4)) * sstep(0.1, 0.4, t) + 0.0011 * H * Math.sin(d / (0.012 * H) + a * 2.4 + this.seed) * bell(d, U + 0.1 * M.foreArm, 0.05 * H);
        const gat = (s.gather || s.puff ? 0.0015 * H * Math.sin(a * 11) * (s.gather ? sstep(end - 0.09 * H, end - 0.01 * H, d) : 0) : 0);
        const heavy = (s.bell || 0) ? 0.006 * H * Math.sin(a * 5 + 1) * sstep(U, U + M.foreArm, d) : 0;
        return [w + e + crease + soft + gat + heavy, z + e + crease + soft + gat + heavy];
      };
      const at = (a, b, o) => { const d = -b, [w, z] = rad(d, a), drop = (s.bell || 0) * sstep(U * 0.95, U + M.foreArm, d) * 0.35; return o.set(J.x + sx * Math.sin(a) * w, J.y - d, J.z + Math.cos(a) * z - (Math.cos(a) < 0 ? 0 : 0) - drop); };
      const elbow = 0.026 * H;
      const armW = (d) => { const k = sstep(U - elbow, U + elbow, d); return [ua, 1 - k, fa, k]; };
      const S = new Surface(at, (a, b) => armW(-b), sx);
      const L = T.loops[sd], n = L.length, p1 = V(), d0 = V(), d1 = V(), c0 = V();
      const uA = L.map((q) => q.a), crown = Math.max(...L.map((q) => q.p.y));
      const cut = s.from ?? 0;
      C.sheet(n, nA + nD, (i, j, o) => {
        const q = L[i % n], a = uA[i % n];
        const arcU = (i / n) * TAU * 0.03 * H;
        if (j <= nA) {
          const t = j / nA;
          // from the armhole outward, then down the arm: a set-in sleeve head
          at(a, -cap, p1);
          const up = Math.sin(a), top = Math.max(0, up), want = (this.arm(0)[0] + ease) * 1.02 + (s.puff || 0) * 0.9 + (s.pad || 0) * top, wantUp = crown - J.y + 0.0028 * H + (s.puff || 0) * 0.7;
          d0.copy(q.p).add(c0.set(sx * lerp(0.004, 0.020, 0.5 + 0.5 * up) * H, lerp(-0.030, 0.001, 0.5 + 0.5 * up) * H, Math.cos(a) * 0.006 * H));
          d1.copy(p1).y += cap * 0.62;
          const m = 1 - t, b0 = m * m * m, b1 = 3 * m * m * t, b2 = 3 * m * t * t, b3 = t * t * t;
          o.p.set(0, 0, 0).addScaledVector(q.p, b0).addScaledVector(d0, b1).addScaledVector(d1, b2).addScaledVector(p1, b3);
          c0.subVectors(o.p, J); const r = c0.length(), k = Math.min(1, t * 3.2) * sstep(-0.5, 0.35, up);
          const need = lerp(want, wantUp, Math.pow(Math.max(0, c0.y / r), 1.3));
          if (r < need) o.p.addScaledVector(c0.divideScalar(r), (need - r) * k);
          if (s.puff && !far) { const g = 1 + 0.05 * Math.sin(i * PI) * Math.sin(t * PI); o.p.sub(J).multiplyScalar(g).add(J); }
          const f = sstep(0, 0.8, t);
          o.w = q.w.map((v, k) => (k % 2 ? v * (1 - f) : v)).concat([ua, f]);
          o.k = lerp(0.7, 1, sstep(0, 0.25, t)); o.v = q.p.y - t * cap;
        } else {
          const d = lerp(cap, end, (j - nA) / nD);
          at(a, -d, o.p); o.w = armW(d); o.v = J.y - d;
          o.k = 1 - 0.18 * bell(d, U, 0.018 * H) * Math.max(0, Math.cos(a));
        }
        o.u = arcU;
      }, { closed: true, flip: sd === 'L', fin: s.fin, skip: (i, j) => j < nA + nD && (j <= nA ? 0 : lerp(cap, end, (j - nA) / nD)) < cut });
      // turned edge: the cloth has a thickness and an inside
      this.ring(S, -end, s.edge || s.fin, { r: 0.0016 * H });
      out[sd] = S;
      this.hide('clav_' + sd, 'shoulderCup_' + sd, 'shoulderBall_' + sd);
      if (end > U * 0.95) this.hide('upperArm_' + sd);
      if (end > U * 1.12) this.hide('elbow_' + sd);
      if (end > U + M.foreArm * 0.8) this.hide('foreArm_' + sd);
    }
    this.thick(['upperArm_L', 'upperArm_R'], ease + 0.002);
    if (end > U * 1.3) this.thick(['foreArm_L', 'foreArm_R'], ease + 0.002);
    this.sleeve = { S: out, end };
    return out;
  }
  /** A cord round a limb surface at height b: rolled hems and bindings. */
  ring(S, b, fin, { r, n = 20, lift = 0 } = {}) {
    n = dn(n, 7); const P = [], W = [], N = V();
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = S.at(a, b, V()); if (lift) p.addScaledVector(S.normal(a, b, N), lift); P.push(p); W.push(S.w(a, b, p)); }
    this.C.cord(P, W, r, fin, { closed: true, sides: 5 });
  }
  /** A cuff: a raised sleeve of cloth round a limb between two depths, with rolled edges. */
  cuff(S, b0, b1, fin, { lift = 0.004, flare = 0, n = 18, edge = null, slit = null } = {}) {
    const N = V(), far = FAR(); n = dn(n, 8);
    const prof = far ? [[0, 0.2], [0, 1], [1, 1], [1, 0.2]] : edge ? [[0.02, -0.3], [0, 0.6], [0.05, 1], [0.13, 1.06], [0.131, 1], [0.869, 1], [0.87, 1.06], [0.95, 1], [1, 0.6], [0.98, -0.5]] : [[0.02, -0.3], [0, 0.6], [0.05, 1], [0.95, 1], [1, 0.6], [0.98, -0.5]];
    this.C.sheet(n, prof.length - 1, (i, j, o) => {
      const a = (i / n) * TAU, [t, l] = prof[j], b = lerp(b1, b0, t);
      S.at(a, b, o.p); S.normal(a, b, N); o.p.addScaledVector(N, l * lift + (l > 0 ? flare * (1 - t) : 0));
      o.w = S.w(a, b, o.p); o.u = a * 0.022 * this.H; o.v = b; o.k = l < 0.3 ? 0.65 : 1;
      if (edge && !far && (t <= 0.13 || t >= 0.87) && l > 0.5) o.f = edge;
    }, { closed: true, fin, flip: S.sign < 0 });
    void slit;
  }

  /* ---------------- edges, collars ---------------- */

  /** Finish a front edge (or both): crisp facing with stitching. */
  frontEdges(T, width, fin, { from = null, to = 1, lift = 0.002, n = 34, lap = true } = {}) {
    const o = T.g.open, hem = from ?? T.hemOf(0) + 0.001;
    band(this.C, T.S, (t) => { const h = lerp(hem, to, t); return [o(h)[0], h]; }, width, n, fin, { side: -1, lift: lift + (lap && T.g.lift ? T.g.lift : 0) });
    band(this.C, T.S, (t) => { const h = lerp(hem, to, t); return [TAU - o(h)[1], h]; }, width, n, fin, { side: 1, lift });
  }
  hemBand(T, width, fin, { lift = 0.0028, n = 66 } = {}) {
    const o = T.g.open ? T.g.open(T.hemOf(0)) : null;
    const a0 = o ? o[0] : 0, a1 = o ? TAU - o[1] : TAU;
    band(this.C, T.S, (t) => { const a = lerp(a0, a1, t); return [a, T.hemOf(wrapPi(a)) + 0.002]; }, width, n, fin, { side: 1, lift, closed: !o, k: 0.98 });
  }

  /**
   * Collar round the neck. stand: height; fall: how far (in h) the outer leaf comes down at the back,
   * points: extra at the front. open: [left, right] angles.
   */
  collar(S, fin, { h0 = 0.96, stand = 0.02, fall = 0, points = 0, open = [0.06, 0.06], lean = 0.4, lift = 0.004, n = 30, edge = null, spread = 0, wide = 0 } = {}) {
    const H = this.H, M = this.M, far = FAR(); n = dn(n, 10);
    const rows = far ? (fall ? [[0, 0], [1, 0], [1, 1]] : [[0, 0], [1, 0]]) : fall ? [[0, 0], [0.55, 0], [0.95, 0], [1.06, 0.06], [1, 0.2], [1, 0.5], [1, 0.8], [1, 1], [1, 1.02]] : [[0, 0], [0.5, 0], [0.96, 0], [1, 0.02], [0.97, 0.05], [0.4, 0.05], [0.05, 0.05]];
    const base = V(), top = V(), leaf = V(), N = V(), nr = 0.0255 * H * M.neckK + 0.005 * H + wide;
    this.C.sheet(n, rows.length - 1, (i, j, o) => {
      const a = lerp(open[0], TAU - open[1], i / n), [s, l] = rows[j], c = Math.cos(a);
      S.at(a, h0, base);
      const w = S.w(a, h0, base);
      const front = Math.max(0, c);
      top.set(lerp(base.x, Math.sin(a) * nr, lean), base.y + stand * H * (1 - 0.25 * front * (1 - spread)), lerp(base.z, -0.004 * H + Math.cos(a) * nr * 1.02, lean));
      o.p.lerpVectors(base, top, Math.min(1, s));
      if (s > 1) o.p.y += (s - 1) * stand * H;
      if (!fall && l) { S.normal(a, h0, N); N.y = 0; N.normalize(); o.p.addScaledVector(N, l * 0.05 * H); }
      if (fall && l) {
        const reach = fall + points * Math.pow(front, 6);
        const hh = h0 - reach * Math.min(1, l);
        S.at(a, hh, leaf); S.normal(a, hh, N); leaf.addScaledVector(N, (l > 1 ? 0.0004 : lift + 0.003 * H * Math.sin(PI * Math.min(1, l))) );
        N.set(o.p.x, 0, o.p.z + 0.004 * H).normalize();
        const crest = sstep(0, 0.35, l);
        o.p.addScaledVector(N, 0.0045 * H * Math.min(1, l * 5)); o.p.lerp(leaf, crest * Math.min(1, 0.25 + l * 0.75));
      }
      const k = Math.min(1, s) * (1 - Math.min(1, l)) * 0.55;
      o.w = w.map((v, q) => (q % 2 ? v * (1 - k) : v)).concat(['neck', k]);
      o.u = a * 0.03 * H; o.v = (s + l * 2) * stand * H; o.k = l === 0 && fall ? 0.7 : 1;
      if (edge && !far && fall && l >= 0.8) o.f = edge;
    }, { fin });
  }

  /** Lapels: the front edge folded back on the chest, from the break point up to the collar. */
  lapels(T, fin, { from = -1.4, to = 0.9, width = 0.045, notch = 0.62, lift = 0.0035, peak = 0, edge = null } = {}) {
    const S = T.S, H = this.H, far = FAR(), n = far ? 5 : 14, nw = far ? 1 : 5, N = V();
    for (const sg of [1, -1]) {
      const e = (h) => { const o = T.g.open(h); return sg > 0 ? o[0] : TAU - o[1]; };
      this.C.sheet(n, nw + 1, (i, j, o) => {
        const t = i / n, h = lerp(from, to, t), u = Math.min(1, j / nw), rim = j > nw;
        let wd = width * H * Math.pow(Math.sin(Math.min(1, t / notch) * PI / 2), 0.8);
        if (t > notch) wd *= 1 - 0.62 * sstep(notch, 1, t) ;
        const hh = h + (peak ? peak * u * bell(t, notch, 0.12) : 0);
        const a = e(h) + sg * S.span(e(h), h, wd * u * (rim ? 1.01 : 1));
        S.at(a, hh, o.p); S.normal(a, hh, N);
        const roll = 0.0035 * H * Math.sin(PI * Math.min(1, u * 1.15)) * sstep(0, 0.3, t);
        o.p.addScaledVector(N, rim ? 0.0003 : lift * Math.min(1, t * 6) + (T.g.lift && sg > 0 ? T.g.lift : 0) + roll + (u === 0 ? -0.001 : 0));
        o.w = S.w(a, hh, o.p); o.u = u * wd; o.v = h * 0.09 * H; o.k = rim ? 0.6 : 0.94 + 0.08 * u;
        if (edge && !far && j >= nw) o.f = edge;
      }, { fin, flip: sg > 0 });
    }
  }

  /** Closed band round the body at height y: waistbands, belts, sashes. a0..a1 leaves it open. */
  waist(F, y0, y1, fin, { lift = 0.003, n = 40, range = null, tilt = 0, k = 1, fold = 0, w = null, bulge = 0, edge = null } = {}) {
    const far = FAR(); n = dn(n, 14);
    const m = far ? 2 : fold ? 9 : 4, N = V();
    const S = new Surface((a, h, o) => F.point(a, h, o), w || ((a, h, p) => this.spine(p.y)));
    const y = (a, t) => lerp(y0, y1, t) + tilt * Math.cos(a) + (fold ? 0 : 0);
    const at = (a, t, l, o) => { const h = F.hOf(y(a, t)); S.at(a, h, o); S.normal(a, h, N); return o.addScaledVector(N, l); };
    this.C.sheet(n, m + 2, (i, j, o) => {
      const a = range ? lerp(range[0], range[1], i / n) : (i / n) * TAU, t = clamp((j - 1) / m, 0, 1), rim = j === 0 || j === m + 2;
      const f = fold && !rim ? fold * Math.abs(Math.sin((t * 3.2 + Math.sin(a * 2 + 1) * 0.12) * PI)) : 0;
      at(a, t, rim ? -0.001 : lift + f + bulge * Math.sin(PI * t), o.p);
      o.w = S.w(a, 0, o.p); o.u = a * 0.075 * this.H; o.v = t * Math.abs(y1 - y0); o.k = (rim ? 0.6 : 1) * k * (fold ? 0.8 + 0.2 * f / fold : 1);
      if (edge && (j === 1 || j === m + 1)) o.f = edge;
    }, { closed: !range, fin });
    return { at, y, S, w: S.w };
  }
  /** Place a geometry (authored facing +Z, origin on the surface) at angle a, height y of a form. */
  pin(F, a, y, lift, geo, fin, w = null, tilt = 0) {
    const S = new Surface((q, h, o) => F.point(q, h, o), null), m = seatOn(S, a, F.hOf(y), lift);
    if (tilt !== null) { // keep upright: only turn about Y
      const p = V().setFromMatrixPosition(m), n = S.normal(a, F.hOf(y), V());
      m.makeRotationFromEuler(new THREE.Euler(tilt, Math.atan2(n.x, n.z), 0, 'YXZ')).setPosition(p);
    }
    this.C.solid(geo, fin, w || this.spine(y), m);
    return m;
  }
}

export { HOLE, holeNorm, wrapPi, V, TAU, PI, curve, TorsoForm, sstep, lerp, clamp, bell, shade, lined, finish, band, patch, button, seatOn, wrinkle, Surface, FAR, dn, rbox, sphere, cyl, torus, xf, SCARF, METAL_COLORS };

/** A strap lying on a form through a few (th, h) points: apron straps, satchel straps, baldrics. */
Outfit.prototype.strap = function (F, keys, half, fin, lift, { fold = 0, edge = null, stitch = false } = {}) {
  const S = new Surface((a, h, o) => F.point(a, h, o), (a, h, p) => this.torsoW(a, h, p.y)), far = FAR();
  const xs = keys.map((_, i) => i), A = curve(xs, keys.map((k) => k[0])), B = curve(xs, keys.map((k) => k[1])), n = far ? keys.length * 2 : keys.length * 5;
  const P = [], N = [], T = V();
  for (let i = 0; i <= n; i++) { const t = (i / n) * (keys.length - 1), a = A(t), h = B(t); const p = S.at(a, h, V()), m = S.normal(a, h, V(), 0.05); P.push(p); N.push(m); p.userData = S.w(a, h, p); }
  // a taut strap bridges hollows: relax the line, but never into the body
  for (let k = 0; k < 6; k++) for (let i = 1; i < n; i++) { T.addVectors(P[i - 1], P[i + 1]).multiplyScalar(0.5).sub(P[i]); const d = T.dot(N[i]); if (d > 0) P[i].addScaledVector(N[i], d * 0.8); }
  const prof = far ? [-1, 1] : fold ? [-1.02, -1, -0.6, -0.2, 0.2, 0.6, 1, 1.02] : [-1.03, -1, 0, 1, 1.03], L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
  const B2 = V(), thick = Math.max(0.0022, 0.0016 * this.H);
  this.C.sheet(n, prof.length - 1, (i, j, o) => {
    T.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize(); B2.crossVectors(N[i], T).normalize();
    const x = prof[j], rim = Math.abs(x) > 1;
    o.p.copy(P[i]).addScaledVector(B2, x * half).addScaledVector(N[i], (rim ? Math.min(0, lift) - 0.0005 : lift + this.relief + thick * 0.5) + (fold && !rim ? fold * Math.sin(j * 2.4 + i * 0.05) : 0));
    o.w = P[i].userData; o.u = L[i]; o.v = x * half; o.k = rim ? 0.6 : fold ? 0.88 + 0.12 * Math.sin(j * 2.4) : 1;
    if (edge && !far && Math.abs(x) >= 1) o.f = edge; void stitch;
  }, { fin });
};
/** A hanging end of cloth on the hip. */
Outfit.prototype.fall = function (F, a, y, len, wid, fin, trim, rot = 0) {
  const S = new Surface((q, h, o) => F.point(q, h, o), null), H = this.H, n = dn(8, 3), m = dn(10, 3), far = FAR(), N = V(), p0 = S.at(a, F.hOf(y), V()), nn = S.normal(a, F.hOf(y), N).clone(); nn.y = 0; nn.normalize();
  const side = V(nn.z, 0, -nn.x), r = rot * PI / 180;
  this.C.sheet(n, m, (i, j, o) => {
    const u = lerp(-0.5, 0.5, i / n), cutAt = far ? 0 : 1, t = cutAt && j <= 2 ? [1, 0.881, 0.879][j] : 1 - j / m, w = wid * lerp(0.35, 1, sstep(0, 0.6, t)), yy = y - len * t, d = Math.max(0, F.fw(Math.max(yy, F.ys[0])) - F.fw(y)) * Math.abs(nn.x) + Math.max(0, F.ff(Math.max(yy, F.ys[0])) - F.ff(y)) * Math.max(0, nn.z);
    o.p.copy(p0).addScaledVector(side, u * w + Math.sin(r) * len * t).addScaledVector(nn, d + (0.008 + 0.0035 * Math.cos(u * 14)) * H); o.p.y = yy;
    const th = Math.atan2(o.p.x, o.p.z); o.w = yy < this.M.Y.hips - 0.012 * H ? this.skirtW(th, yy) : this.spine(yy); o.u = u * w; o.v = yy; o.k = 0.88 + 0.12 * Math.cos(u * 14);
    if (t > 0.88 && trim) o.f = trim;
  }, { fin });
};
Outfit.prototype.brooch = function (S, a, h, r) {
  const m = seatOn(S, a, h, 0.004), w = S.w(a, h, V().setFromMatrixPosition(m));
  const g = sphere(r, 12, 6, { thetaLength: PI / 2 }); g.rotateX(PI / 2); g.scale(1, 1, 0.45); this.C.solid(g, this.metal, w, m);
};
