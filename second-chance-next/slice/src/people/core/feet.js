/* FIGURES: feet that find the ground, and hands that find the thing.
   Nothing here slides. A foot that is down stays exactly where it is in the world until its turn comes, then swings to where the body will be.
   Going somewhere, the turns come from a clock whose rate is the step length people really use at that speed. Standing, a foot moves when the
   body has left it behind: that is what turning on the spot, being pushed, and settling out of a run all look like, and nobody had to draw them. */
import { J, aim, yawPitch, slerpTo } from './skeleton.js';
const { sin, cos, max, min, sqrt, abs, PI, floor } = Math, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => a - 2 * PI * Math.round(a / (2 * PI)), lerp = (a, b, t) => a + (b - a) * t;
const TH = [J.thL, J.thR], SHN = [J.shnL, J.shnR], FT = [J.ftL, J.ftR], TO = [J.toL, J.toR], SHO = [J.shL, J.shR], EL = [J.elL, J.elR], HA = [J.haL, J.haR];
export const cadence = v => v < 2.6 ? 1.45 + 0.62 * v : min(3.4, 3.06 + 0.15 * (v - 2.6)), duty = v => lerp(0.61, 0.25, sm((v - 2) / 1.8));
/* the working numbers of a step, kept in one place so that passing them about makes no garbage */
const DT = 0, SY = 1, CY = 2, PT = 3, PD = 4, RUN = 5, FWD = 6, GO = 7, WIDE = 8, U = 9, GX = 10, GY = 11, GZ = 12;
const lift = f => { f.on = false; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyaw = f.yaw; f.fpitch = f.pitch; }, away = f => sqrt((f.x - f.hx) ** 2 + (f.z - f.hz) ** 2), turned = f => { const d = f.yaw - f.hyaw; return abs(d - 2 * PI * Math.round(d / (2 * PI))); };
const blend = (q, a, t) => { let d = q[0] * a[0] + q[1] * a[1] + q[2] * a[2] + q[3] * a[3]; const u = 1 - t, w = d < 0 ? -t : t; d = 0; for (let i = 0; i < 4; i++) { q[i] = a[i] * u + q[i] * w; d += q[i] * q[i]; } d = sqrt(d) || 1; for (let i = 0; i < 4; i++) q[i] /= d; };
const foot = i => ({ i, d: i ? -1 : 1, on: true, new: true, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, u: 1, fx: 0, fy: 0, fz: 0, fyaw: 0, fpitch: 0, hx: 0, hy: 0, hz: 0, hyaw: 0, air: false, dur: 0.25, toe: 0, ax: 0, ay: 0, az: 0, px: 0, py: 0, pz: 0, q: new Float32Array(4), pq: new Float32Array(4), held: 0 });

export class Feet {
  constructor(S) { this.S = S; this.f = [foot(0), foot(1)]; this.phase = 0; this.mode = ''; this.mix = 1; this.drop = 0; this.dropV = 0; this.n = new Float64Array(16); this.came = 0; }
  /* start again from wherever the pose has them: he was put here, he did not walk */
  reset() { this.f[0].new = this.f[1].new = true; this.mix = 1; this.drop = this.dropV = 0; this.mode = ''; }
  /* M: the body in the world. c: what the pose was told. legs: how this pose uses them. gnd(x, z, y): the floor, or null. Returns 1 for each foot that has just come down (bit 0 left, bit 1 right) */
  step(M, c, def, dt, gnd) {
    this.M = M; this.c = c; this.def = def; this.gnd = gnd; this.came = 0; const n = this.n; n[DT] = dt; n[SY] = sin(M.yaw); n[CY] = cos(M.yaw);
    const mode = def.legs === 'gait' && c.v < 0.12 ? 'stand' : def.legs; if (mode !== this.mode) this.change(mode); this.mix = min(1, this.mix + dt / (def.quick ? 0.09 : 0.14));
    this.home(0); this.home(1); if (mode === 'gait') { this.clock(); this.gait(0); this.gait(1); } else if (mode === 'stand') { this.stand(0); this.stand(1); }
    this.ankle(0); this.ankle(1); this.hips(); this.leg(0); this.leg(1); return this.came;
  }
  change(mode) {
    if (this.mode) { this.mix = 0; for (const f of this.f) { f.px = f.ax; f.py = f.ay; f.pz = f.az; f.pq.set(f.q); } }
    /* the foot that is behind goes first */
    if (mode === 'gait' && (this.mode === 'stand' || !this.mode)) { const D = duty(this.c.v); this.phase = (this.behind(0) > this.behind(1) ? D : 0.5 + D) % 1; } this.mode = mode;
  }
  /* where the pose itself puts this foot */
  home(i) {
    const S = this.S, M = this.M, c = this.c, n = this.n, f = this.f[i], t = TO[i] * 3, a = FT[i] * 4, q = S.q, lx = S.p[t], lz = S.p[t + 2]; f.hx = M.x + lx * n[CY] + lz * n[SY]; f.hz = M.z - lx * n[SY] + lz * n[CY]; f.hyaw = M.yaw + Math.atan2(2 * (q[a] * q[a + 2] + q[a + 3] * q[a + 1]), 1 - 2 * (q[a] * q[a] + q[a + 1] * q[a + 1])); n[GX] = f.hx; n[GZ] = f.hz; this.floor(); f.hy = n[GY]; f.air = S.p[FT[i] * 3 + 1] > 0.2 * S.k;
    if (f.new) { f.new = false; f.x = f.hx; f.y = f.hy; f.z = f.hz; f.yaw = f.hyaw; f.pitch = 0; f.on = true; f.u = 1; } if (c.tread) { const dx = c.wx * n[DT], dz = c.wz * n[DT]; f.x -= dx; f.z -= dz; f.fx -= dx; f.fz -= dz; }
  }
  /* the floor under GX, GZ, if it is one he could be standing on */
  floor() { const n = this.n, y = this.M.y; n[GY] = y; if (!this.gnd) return; const g = this.gnd(n[GX], n[GZ], y); if (g > y - 0.6 && g < y + 0.45) n[GY] = g; }
  /* whose turn it is */
  clock() {
    const c = this.c, n = this.n, k = this.S.k, small = this.def.small, v = c.v, T = 2 / (cadence(v) * (small ? 1.5 : 1)) * (k < 1 ? sqrt(k) : 1), D = small ? 0.7 : duty(v), run = sm((v - 2.4) / 1.4);
    n[PT] = T; n[PD] = D; n[RUN] = run; n[FWD] = max(0, cos(c.rel)); n[GO] = (v * D * T * 0.44 + 0.02 * k) / (v || 1); n[WIDE] = (0.075 - 0.03 * run) * k; this.phase = (this.phase + n[DT] / T) % 1;
  }
  gait(i) {
    const f = this.f[i], n = this.n, p = (this.phase + (i ? 0.5 : 0)) % 1, D = n[PD];
    if (p < D) { if (!f.on) { f.on = true; f.u = 1; this.came |= 1 << i; } n[U] = p / D; this.stance(f); } else { if (f.on) lift(f); n[U] = (p - D) / (1 - D); this.swing(f); }
  }
  stance(f) { const n = this.n, s = n[U], r = n[RUN], off = (s > 0.55 ? 0.85 * ((s - 0.55) / 0.45) ** 1.4 : 0) * (1 - r) + (s > 0.42 ? 1.05 * ((s - 0.42) / 0.58) ** 1.25 : 0) * r; f.pitch = off > 0 ? off * n[FWD] : -(0.34 - 0.24 * r) * max(0, 1 - s / 0.16) * n[FWD]; f.toe = -max(0, f.pitch) * 0.9; }
  swing(f) {
    const n = this.n, M = this.M, c = this.c, k = this.S.k, u = n[U], r = n[RUN], left = (1 - u) * (1 - n[PD]) * n[PT] + n[GO]; n[GX] = M.x + c.wx * left + n[CY] * f.d * n[WIDE] + n[SY] * 0.05 * k; n[GZ] = M.z + c.wz * left - n[SY] * f.d * n[WIDE] + n[CY] * 0.05 * k; this.floor();
    const su = u * u * (3 - 2 * u), e = su * 0.75 + u * 0.25, ty = n[GY]; f.x = f.fx + (n[GX] - f.fx) * e; f.z = f.fz + (n[GZ] - f.fz) * e; f.y = f.fy + (ty - f.fy) * su + ((0.045 + 0.255 * r) * sin(PI * u ** (0.8 - 0.08 * r)) + max(0, ty - f.fy) * 0.6 * sin(PI * u)) * k; f.u = u; this.point(f, su);
  }
  point(f, su) {
    const n = this.n, c = this.c, u = n[U], r = n[RUN], rel = c.rel, face = this.M.yaw + (rel > 1.75 || rel < -1.75 ? 0 : max(-0.9, min(0.9, rel)) * 0.55) + f.d * 0.09, d = face - f.fyaw; f.yaw = f.fyaw + (d - 2 * PI * Math.round(d / (2 * PI))) * su; let a = min(1, u * 1.35), b = max(0, min(1, (u - 0.55) / 0.45)); a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    f.pitch = (f.fpitch * (1 - a) + (0.25 + 0.5 * r) * sin(PI * min(1, u * 1.15)) * (1 - u) - (0.34 - 0.24 * r) * b) * (0.4 + 0.6 * n[FWD]); f.toe = -max(0, f.pitch) * 0.5 * (1 - u);
  }
  stand(i) {
    const f = this.f[i], o = this.f[1 - i], S = this.S, k = S.k, dt = this.n[DT]; if (f.air) { const t = TO[i] * 3; f.x = f.hx; f.y = this.M.y + S.p[t + 1] - 0.025 * k; f.z = f.hz; f.yaw = f.hyaw; f.pitch = 0; lift(f); f.u = 0; return; }
    if (f.on) { const q = 1 - min(1, dt * 14); f.pitch *= q; f.toe *= q; if (this.left_behind(f, o)) { lift(f); f.u = 0; } } if (!f.on) this.shuffle(f, i);
  }
  /* the body has gone too far from this foot, further than from the other */
  left_behind(f, o) { const k = this.S.k, quick = this.def.quick || this.c.v > 0.5, e = away(f), w = turned(f), oe = o.on ? away(o) + turned(o) * 0.15 : 0; f.dur = quick ? 0.13 : 0.2 + min(0.12, e * 0.25); return (e > (quick ? 0.07 : 0.1) * k || w > 0.42) && (o.on || e > 0.45 * k) && (e + w * 0.15 >= oe || !o.on); }
  shuffle(f, i) {
    f.u = min(1, f.u + this.n[DT] / f.dur); const k = this.S.k, u = f.u, e = u * u * (3 - 2 * u), dx = f.fx - f.hx, dz = f.fz - f.hz, d = f.hyaw - f.fyaw; f.x = f.hx + dx * (1 - e); f.z = f.hz + dz * (1 - e); f.y = f.fy + (f.hy - f.fy) * e + (0.02 + min(0.09, sqrt(dx * dx + dz * dz) * 0.2) + max(0, f.hy - f.fy) * 0.5) * sin(PI * u) * k; f.yaw = f.fyaw + (d - 2 * PI * Math.round(d / (2 * PI))) * e;
    f.pitch = f.fpitch * max(0, 1 - u * 1.6) + 0.28 * sin(PI * u) * (1 - u); f.toe = -max(0, f.pitch) * 0.6; if (u >= 1) { f.on = true; f.x = f.hx; f.z = f.hz; f.y = f.hy; this.came |= 1 << i; }
  }
  /* this ankle, in the figure's own space, and the turn of the foot */
  ankle(i) { const f = this.f[i], m = this.mode; if (m === 'free' || (m === 'stand' && f.air)) this.loose(f, i); else if (m === 'rungs') this.rung(f, i); else this.planted(f); if (this.mix < 1) { const m2 = this.mix, t = m2 * m2 * (3 - 2 * m2); f.ax = f.px + (f.ax - f.px) * t; f.ay = f.py + (f.ay - f.py) * t; f.az = f.pz + (f.az - f.pz) * t; blend(f.q, f.pq, t); } }
  loose(f, i) { const S = this.S, M = this.M, n = this.n, k = S.k, a = FT[i] * 3, o = FT[i] * 4; f.ax = S.p[a]; f.ay = S.p[a + 1]; f.az = S.p[a + 2]; for (let j = 0; j < 4; j++) f.q[j] = S.q[o + j]; const w = this.lowest(f); if (w < 0) f.ay -= w; if (this.mode !== 'free') return; const t = TO[i] * 3; f.x = M.x + S.p[t] * n[CY] + S.p[t + 2] * n[SY]; f.z = M.z - S.p[t] * n[SY] + S.p[t + 2] * n[CY]; f.y = max(M.y, M.y + S.p[t + 1] - 0.025 * k); f.yaw = f.hyaw; f.pitch = 0; lift(f); f.on = f.y < M.y + 0.05; f.u = 0; f.dur = 0.16; }
  rung(f, i) { const c = this.c, k = this.S.k, x = c.y / 2 - (i ? 0 : 0.5), r = stair(x) * 2 + (i ? 0 : 1), m = moving(x); f.ax = f.d * 0.1 * k; f.ay = (r - c.y) * c.gap + 0.085 * k; f.az = c.reach - 0.1 * k - m * 0.07; yawPitch(f.q, 0, f.d * 0.1, 0.12 + m * 0.35); f.toe = -0.15; }
  planted(f) {
    const n = this.n, M = this.M, k = this.S.k, p = f.pitch, wx = f.x - M.x, wz = f.z - M.z, d = f.yaw - M.yaw, yl = d - 2 * PI * Math.round(d / (2 * PI)), sp = sin(p), cp = cos(p); let z, y;
    if (p >= 0) { y = 0.025 + 0.035 * cp + 0.12 * sp; z = 0.035 * sp - 0.12 * cp; } else { /* on his heel, .06 behind the ankle */ y = 0.06 * cp - 0.06 * sp; z = -0.18 + 0.06 * (sp + cp); }
    f.ax = wx * n[CY] - wz * n[SY] + sin(yl) * z * k; f.ay = f.y - M.y + y * k; f.az = wx * n[SY] + wz * n[CY] + cos(yl) * z * k; yawPitch(f.q, 0, yl, p);
  }
  /* hips come down until both legs reach */
  hips() {
    const n = this.n, S = this.S, k = S.k, c = this.c, len = 0.9985 * S.leg * k; let want = 0; if (this.mode !== 'free') for (let i = 0; i < 2; i++) { const f = this.f[i]; if (!f.on && this.mode === 'gait' && (f.u < 0.8 || c.v > 2.6)) continue; const t = TH[i] * 3, hx = f.ax - S.p[t], hz = f.az - S.p[t + 2], h2 = hx * hx + hz * hz; if (h2 < len * len * 0.98) want = min(want, f.ay + sqrt(len * len - h2) - S.p[t + 1]); }
    want = max(want, -0.42 * k); const y = 26, dt = n[DT], x = this.drop - want, j1 = this.dropV + x * y, e = Math.exp(-y * dt); this.dropV = e * (this.dropV - j1 * y * dt); this.drop = want + e * (x + j1 * dt); if (this.drop > -1e-4 && want === 0) this.drop = 0; if (this.drop) for (let i = 1; i < S.p.length; i += 3) S.p[i] += this.drop;
  }
  leg(i) { const f = this.f[i], S = this.S, h = this.knee(i, f), g = S.to; g[0] = f.ax; g[1] = f.ay; g[2] = f.az; g[3] = h[0]; g[4] = h[1]; g[5] = h[2]; S.solve(TH[i], SHN[i], FT[i], 1); S.q.set(f.q, FT[i] * 4); if (this.mode !== 'free' && !(this.mode === 'stand' && f.air)) { const e = TO[i] * 4, l = S.l; l[e] = sin(f.toe * 0.5); l[e + 1] = l[e + 2] = 0; l[e + 3] = cos(f.toe * 0.5); } S.hang(TO[i]); }
  /* which way this knee points: where the pose bent it, or between the hips and the foot */
  knee(i, f) { const S = this.S, t = TH[i] * 4, q = S.q, zx = 2 * (q[t] * q[t + 2] + q[t + 3] * q[t + 1]), zy = 2 * (q[t + 1] * q[t + 2] - q[t + 3] * q[t]), zz = 1 - 2 * (q[t] * q[t] + q[t + 1] * q[t + 1]); if (this.mode === 'free') { KN[0] = zx; KN[1] = zy; KN[2] = zz; return KN; } const fx = 2 * (f.q[0] * f.q[2] + f.q[3] * f.q[1]), fz = 1 - 2 * (f.q[0] * f.q[0] + f.q[1] * f.q[1]); KN[0] = zx * 0.5 + fx * 0.6 + f.d * 0.05; KN[1] = 0.35; KN[2] = max(0.2, zz * 0.5 + fz * 0.6); return KN; }
  behind(i) { const f = this.f[i], M = this.M; return -((f.x - M.x) * this.n[SY] + (f.z - M.z) * this.n[CY]); }
  /* how far the sole of this foot is under the floor, less than 0 if it is */
  lowest(f) { const q = f.q, k = this.S.k, ux = 2 * (q[0] * q[1] + q[3] * q[2]), uy = 1 - 2 * (q[0] * q[0] + q[2] * q[2]), uz = 2 * (q[1] * q[2] - q[3] * q[0]); return f.ay + min(-0.06 * uy - 0.07 * uz, -0.06 * uy + 0.18 * uz) * k; }
}
const KN = [0, 0, 1], stair = x => floor(x) + sm((x - floor(x)) / 0.42), moving = x => { const t = (x - floor(x)) / 0.42; return t < 1 ? sin(PI * t) : 0; };

/* hands on a ladder, and hands on anything: figure.touch('R', { x, y, z }) */
export class Hands {
  constructor(S) { this.S = S; this.h = [0, 1].map(i => ({ d: i ? -1 : 1, w: 0, want: 0, x: 0, y: 0, z: 0, palm: null, rate: 9 })); this.q = new Float32Array(4); }
  touch(i, at, o) { const h = this.h[i]; if (!at) { h.want = 0; return; } if (h.w < 0.02) { h.x = at.x; h.y = at.y; h.z = at.z; } h.at = at; h.want = o && o.weight !== undefined ? o.weight : 1; h.rate = o && o.over ? 3 / o.over : 9; h.palm = o && o.palm || null; }
  step(M, c, def, dt) {
    const S = this.S, k = S.k, sy = sin(M.yaw), cy = cos(M.yaw), climb = def.legs === 'rungs';
    for (let i = 0; i < 2; i++) {
      const h = this.h[i], n = HA[i], d = h.d; let x, y, z, w;
      if (climb) { const r = stair(c.y / 2 - (i ? 0.5 : 0)) * 2 + (i ? 1 : 0) + 5, m = moving(c.y / 2 - (i ? 0.5 : 0)); x = d * 0.19 * k; y = (r - c.y) * c.gap - 0.07 * k; z = c.reach - 0.045 * k - m * 0.1; w = c.on; this.grab(i, x, y, z, w, -d * 0.6, 0.75, -0.25); const q = this.q; aim(q, 0, 0, -1, 0.12, -d, 0, 0.1); slerpTo(S.q, n * 4, q[0], q[1], q[2], q[3], w); S.run(n + 1, n + 11); continue; }
      h.w += (h.want - h.w) * (1 - Math.exp(-h.rate * dt)); if (h.w < 0.01) continue; const a = h.at; h.x += (a.x - h.x) * min(1, dt * 20); h.y += (a.y - h.y) * min(1, dt * 20); h.z += (a.z - h.z) * min(1, dt * 20); const wx = h.x - M.x, wz = h.z - M.z; x = wx * cy - wz * sy; z = wx * sy + wz * cy; y = h.y - M.y; this.grab(i, x, y, z, h.w, -d * 0.45, 0.6, 0.65);
      if (h.palm) { const p = h.palm, q = this.q, px = p.x * cy - p.z * sy, pz = p.x * sy + p.z * cy; /* the palm looks along p; the fingers stay as near up as they can */ aim(q, 0, 0, -1, 0, pz * -d, 0, px * d); slerpTo(S.q, n * 4, q[0], q[1], q[2], q[3], h.w); } S.run(n + 1, n + 11);
    }
  }
  /* wrist to a point, by so much */
  grab(i, x, y, z, w, hx, hy, hz) { const S = this.S, n = HA[i] * 3, x0 = S.p[n], y0 = S.p[n + 1], z0 = S.p[n + 2]; const gx = lerp(x0, x, w), gy = lerp(y0, y, w), gz = lerp(z0, z, w); const g = S.to; g[0] = gx; g[1] = gy; g[2] = gz; g[3] = hx; g[4] = hy; g[5] = hz; S.solve(SHO[i], EL[i], HA[i], -1); /* the hand keeps its bend on the forearm */ S.hang(HA[i]); }
}
