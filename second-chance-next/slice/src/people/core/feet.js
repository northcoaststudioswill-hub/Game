/* FIGURES: feet that find the ground, and hands that find the thing.
   Nothing here slides. A foot that is down stays exactly where it is in the world until its turn comes, then swings to where the body will be.
   Going somewhere, the turns come from a clock whose rate is the step length people really use at that speed. Standing, a foot moves when the
   body has left it behind: that is what turning on the spot, being pushed, and settling out of a run all look like, and nobody had to draw them. */
import { J, reach, aim, yawPitch, slerpTo } from './skeleton.js';
const { sin, cos, max, min, sqrt, abs, PI, floor } = Math, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => a - 2 * PI * Math.round(a / (2 * PI)), lerp = (a, b, t) => a + (b - a) * t;
const TH = [J.thL, J.thR], SHN = [J.shnL, J.shnR], FT = [J.ftL, J.ftR], TO = [J.toL, J.toR], SHO = [J.shL, J.shR], EL = [J.elL, J.elR], HA = [J.haL, J.haR];
export const cadence = v => v < 2.6 ? 1.45 + 0.62 * v : min(3.4, 3.06 + 0.15 * (v - 2.6)), duty = v => lerp(0.61, 0.25, sm((v - 2) / 1.8));
const foot = i => ({ i, d: i ? -1 : 1, on: true, new: true, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, u: 1, fx: 0, fy: 0, fz: 0, fyaw: 0, fpitch: 0, hx: 0, hy: 0, hz: 0, hyaw: 0, air: false, dur: 0.25, toe: 0, ax: 0, ay: 0, az: 0, px: 0, py: 0, pz: 0, q: new Float32Array(4), pq: new Float32Array(4), held: 0 });

export class Feet {
  constructor(S) { this.S = S; this.f = [foot(0), foot(1)]; this.phase = 0; this.mode = ''; this.mix = 1; this.drop = 0; this.dropV = 0; this.side = 1; this.down = [false, false]; }
  /* start again from wherever the pose has them: he was put here, he did not walk */
  reset() { this.f[0].new = this.f[1].new = true; this.mix = 1; this.drop = this.dropV = 0; this.mode = ''; }
  /* M: the body in the world. c: what the pose was told. legs: how this pose uses them. gnd(x, z, y): the floor, or null. Returns 1 for each foot that has just come down (bit 0 left, bit 1 right) */
  step(M, c, def, dt, gnd) {
    const S = this.S, k = S.k, L = this.f, legs = def.legs, sy = sin(M.yaw), cy = cos(M.yaw); let came = 0; this.sy = sy; this.cy = cy; this.M = M;
    const mode = legs === 'gait' && c.v < 0.12 ? 'stand' : legs; if (mode !== this.mode) { if (this.mode) { this.mix = 0; for (const f of L) { f.px = f.ax; f.py = f.ay; f.pz = f.az; f.pq.set(f.q); } } if (mode === 'gait') { /* the foot that is behind goes first */ const a = this.behind(0), b = this.behind(1); if (this.mode === 'stand' || !this.mode) this.phase = a > b ? duty(c.v) : 0.5 + duty(c.v); this.phase %= 1; } this.mode = mode; } this.mix = min(1, this.mix + dt / (def.quick ? 0.09 : 0.14));
    const vx = c.wx, vz = c.wz, v = c.v;
    /* where the pose itself puts them */
    for (let i = 0; i < 2; i++) { const f = L[i], t = TO[i] * 3, a = FT[i] * 4, q = S.q, lx = S.p[t], lz = S.p[t + 2]; f.hx = M.x + lx * cy + lz * sy; f.hz = M.z - lx * sy + lz * cy; const fx = 2 * (q[a] * q[a + 2] + q[a + 3] * q[a + 1]), fz = 1 - 2 * (q[a] * q[a] + q[a + 1] * q[a + 1]); f.hyaw = M.yaw + Math.atan2(fx, fz); f.hy = floorAt(gnd, f.hx, f.hz, M.y); f.air = S.p[FT[i] * 3 + 1] > 0.2 * k;
      if (f.new) { f.new = false; f.x = f.hx; f.y = f.hy; f.z = f.hz; f.yaw = f.hyaw; f.pitch = 0; f.on = true; f.u = 1; } if (c.tread) { f.x -= vx * dt; f.z -= vz * dt; f.fx -= vx * dt; f.fz -= vz * dt; } }
    if (mode === 'gait') {
      const T = 2 / (cadence(v) * (def.small ? 1.5 : 1)) * (k < 1 ? sqrt(k) : 1), D = def.small ? 0.7 : duty(v), run = sm((v - 2.4) / 1.4), fwd = max(0, cos(c.rel)), nx = vx / (v || 1), nz = vz / (v || 1), go = v * D * T, wide = lerp(0.075, 0.045, run) * k; this.phase = (this.phase + dt / T) % 1;
      for (let i = 0; i < 2; i++) {
        const f = L[i], p = (this.phase + (i ? 0.5 : 0)) % 1, face = M.yaw + (abs(c.rel) > 1.75 ? 0 : cl(c.rel, -0.9, 0.9) * 0.55) + f.d * 0.09;
        if (p < D) {
          if (!f.on) { f.on = true; f.u = 1; came |= 1 << i; } const s = p / D, off = lerp(s > 0.55 ? 0.85 * ((s - 0.55) / 0.45) ** 1.4 : 0, s > 0.42 ? 1.05 * ((s - 0.42) / 0.58) ** 1.25 : 0, run); f.pitch = off > 0 ? off * fwd : -lerp(0.34, 0.1, run) * max(0, 1 - s / 0.16) * fwd; f.toe = -max(0, f.pitch) * 0.9;
        } else {
          const u = (p - D) / (1 - D); if (f.on) { f.on = false; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyaw = f.yaw; f.fpitch = f.pitch; } const left = (1 - u) * (1 - D) * T, tx = M.x + vx * left + nx * (go * 0.44 + 0.02 * k) + cy * f.d * wide + sy * 0.05 * k, tz = M.z + vz * left + nz * (go * 0.44 + 0.02 * k) - sy * f.d * wide + cy * 0.05 * k, ty = floorAt(gnd, tx, tz, M.y), e = sm(u) * 0.75 + u * 0.25;
          f.x = lerp(f.fx, tx, e); f.z = lerp(f.fz, tz, e); f.y = lerp(f.fy, ty, sm(u)) + (lerp(0.045, 0.30, run) * sin(PI * u ** lerp(0.8, 0.72, run)) + max(0, ty - f.fy) * 0.6 * sin(PI * u)) * k; f.yaw = f.fyaw + wrap(face - f.fyaw) * sm(u);
          f.pitch = (f.fpitch * (1 - sm(u * 1.35)) + lerp(0.25, 0.75, run) * sin(PI * min(1, u * 1.15)) * (1 - u) - lerp(0.34, 0.1, run) * sm((u - 0.55) / 0.45)) * lerp(0.4, 1, fwd); f.toe = -max(0, f.pitch) * 0.5 * (1 - u); f.u = u;
        }
      }
    } else if (mode === 'stand') {
      const quick = def.quick || v > 0.5, far = (quick ? 0.07 : 0.1) * k;
      for (let i = 0; i < 2; i++) {
        const f = L[i], o = L[1 - i]; if (f.air) { f.on = false; f.u = 0; const t = TO[i] * 3; f.fx = f.x = f.hx; f.fy = f.y = M.y + S.p[t + 1] - 0.025 * k; f.fz = f.z = f.hz; f.fyaw = f.yaw = f.hyaw; f.fpitch = f.pitch = 0; continue; }
        if (f.on) { f.pitch *= 1 - min(1, dt * 14); f.toe *= 1 - min(1, dt * 14); const e = sqrt((f.x - f.hx) ** 2 + (f.z - f.hz) ** 2), oe = o.on ? sqrt((o.x - o.hx) ** 2 + (o.z - o.hz) ** 2) + abs(wrap(o.yaw - o.hyaw)) * 0.15 : 0, w = abs(wrap(f.yaw - f.hyaw)); if ((e > far || w > 0.42) && (o.on || e > 0.45 * k) && (e + w * 0.15 >= oe || !o.on)) { f.on = false; f.u = 0; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyaw = f.yaw; f.fpitch = f.pitch; f.dur = quick ? 0.13 : 0.2 + min(0.12, e * 0.25); } }
        if (!f.on) { f.u = min(1, f.u + dt / f.dur); const u = f.u, e = sm(u), far2 = sqrt((f.fx - f.hx) ** 2 + (f.fz - f.hz) ** 2); f.x = lerp(f.fx, f.hx, e); f.z = lerp(f.fz, f.hz, e); f.y = lerp(f.fy, f.hy, e) + (0.02 + min(0.09, far2 * 0.2) + max(0, f.hy - f.fy) * 0.5) * sin(PI * u) * k; f.yaw = f.fyaw + wrap(f.hyaw - f.fyaw) * e; f.pitch = lerp(f.fpitch, 0, sm(u * 1.6)) + 0.28 * sin(PI * u) * (1 - u); f.toe = -max(0, f.pitch) * 0.6; if (u >= 1) { f.on = true; f.x = f.hx; f.z = f.hz; f.y = f.hy; came |= 1 << i; } }
      }
    }
    /* each ankle, in the figure's own space, and the turn of the foot */
    for (let i = 0; i < 2; i++) {
      const f = L[i], a = FT[i] * 3, o = FT[i] * 4;
      if (mode === 'free' || (mode === 'stand' && f.air)) { f.ax = S.p[a]; f.ay = S.p[a + 1]; f.az = S.p[a + 2]; for (let n = 0; n < 4; n++) f.q[n] = S.q[o + n]; const w = this.lowest(f); if (w < 0) f.ay -= w; if (mode === 'free') { const t = TO[i] * 3; f.x = f.fx = M.x + S.p[t] * cy + S.p[t + 2] * sy; f.z = f.fz = M.z - S.p[t] * sy + S.p[t + 2] * cy; f.y = f.fy = max(M.y, M.y + S.p[t + 1] - 0.025 * k); f.yaw = f.fyaw = f.hyaw; f.fpitch = f.pitch = 0; f.on = f.y < M.y + 0.05; f.u = 0; f.dur = 0.16; } }
      else if (mode === 'rungs') { const g = c.gap, r = stair(c.y / 2 - (i ? 0 : 0.5)) * 2 + (i ? 0 : 1), m = moving(c.y / 2 - (i ? 0 : 0.5)); f.ax = f.d * 0.1 * k; f.ay = (r - c.y) * g + 0.085 * k; f.az = c.reach - 0.1 * k - m * 0.07; yawPitch(f.q, 0, f.d * 0.1, 0.12 + m * 0.35); f.toe = -0.15; }
      else {
        const p = f.pitch, wx = f.x - M.x, wz = f.z - M.z, yl = wrap(f.yaw - M.yaw), lx = wx * cy - wz * sy, lz = wx * sy + wz * cy, ly = f.y - M.y, s1 = sin(yl), c1 = cos(yl), sp = sin(p), cp = cos(p); let z, y;
        if (p >= 0) { y = 0.025 + 0.035 * cp + 0.12 * sp; z = 0.035 * sp - 0.12 * cp; } else { /* on his heel, .06 behind the ankle */ y = 0.06 * cp - 0.06 * sp; z = -0.18 + 0.06 * (sp + cp); }
        f.ax = lx + s1 * z * k; f.ay = ly + y * k; f.az = lz + c1 * z * k; yawPitch(f.q, 0, yl, p);
      }
      if (this.mix < 1) { const t = sm(this.mix); f.ax = lerp(f.px, f.ax, t); f.ay = lerp(f.py, f.ay, t); f.az = lerp(f.pz, f.az, t); const q = f.q, x = q[0], y = q[1], z = q[2], w = q[3]; q.set(f.pq); slerpTo(q, 0, x, y, z, w, t); }
    }
    /* hips come down until both legs reach */
    let want = 0; if (mode !== 'free') for (let i = 0; i < 2; i++) { const f = L[i]; if (!f.on && mode === 'gait' && (f.u < 0.8 || c.v > 2.6)) continue; const t = TH[i] * 3, hx = f.ax - S.p[t], hz = f.az - S.p[t + 2], len = (0.86 * 0.9985) * k * (S.legs || 1), h2 = hx * hx + hz * hz; if (h2 < len * len * 0.98) want = min(want, f.ay + sqrt(len * len - h2) - S.p[t + 1]); }
    want = max(want, -0.42 * k); { const y = 26, j1 = this.dropV + (this.drop - want) * y, e = Math.exp(-y * dt); this.dropV = e * (this.dropV - j1 * y * dt); this.drop = want + e * (this.drop - want + j1 * dt); } if (this.drop > -1e-4 && want === 0) this.drop = 0;
    if (this.drop) for (let i = 1; i < S.p.length; i += 3) S.p[i] += this.drop;
    for (let i = 0; i < 2; i++) { const f = L[i], n = FT[i] * 4, h = this.knee(i, f); reach(S, TH[i], SHN[i], FT[i], f.ax, f.ay, f.az, h[0], h[1], h[2], 1); S.q.set(f.q, n); const e = TO[i] * 4, tq = S.l; if (mode !== 'free' && !(mode === 'stand' && f.air)) { yawPitch(tq, e, 0, f.toe); } S.hang(TO[i]); }
    return came;
  }
  /* which way this knee points: where the pose bent it, or between the hips and the foot */
  knee(i, f) { const S = this.S, t = TH[i] * 4, q = S.q, zx = 2 * (q[t] * q[t + 2] + q[t + 3] * q[t + 1]), zy = 2 * (q[t + 1] * q[t + 2] - q[t + 3] * q[t]), zz = 1 - 2 * (q[t] * q[t] + q[t + 1] * q[t + 1]); if (this.mode === 'free') { KN[0] = zx; KN[1] = zy; KN[2] = zz; return KN; } const fx = 2 * (f.q[0] * f.q[2] + f.q[3] * f.q[1]), fz = 1 - 2 * (f.q[0] * f.q[0] + f.q[1] * f.q[1]); KN[0] = zx * 0.5 + fx * 0.6 + f.d * 0.05; KN[1] = 0.35; KN[2] = max(0.2, zz * 0.5 + fz * 0.6); return KN; }
  behind(i) { const f = this.f[i], M = this.M; return -((f.x - M.x) * this.sy + (f.z - M.z) * this.cy); }
  /* how far the sole of this foot is under the floor, less than 0 if it is */
  lowest(f) { const q = f.q, k = this.S.k, ux = 2 * (q[0] * q[1] + q[3] * q[2]), uy = 1 - 2 * (q[0] * q[0] + q[2] * q[2]), uz = 2 * (q[1] * q[2] - q[3] * q[0]); return f.ay + min(-0.06 * uy - 0.07 * uz, -0.06 * uy + 0.18 * uz) * k; }
}
const KN = [0, 0, 1], stair = x => floor(x) + sm((x - floor(x)) / 0.42), moving = x => { const t = (x - floor(x)) / 0.42; return t < 1 ? sin(PI * t) : 0; };
function floorAt(gnd, x, z, y) { if (!gnd) return y; const g = gnd(x, z, y); return g > y - 0.6 && g < y + 0.45 ? g : y; }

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
  grab(i, x, y, z, w, hx, hy, hz) { const S = this.S, n = HA[i] * 3, x0 = S.p[n], y0 = S.p[n + 1], z0 = S.p[n + 2]; const gx = lerp(x0, x, w), gy = lerp(y0, y, w), gz = lerp(z0, z, w); reach(S, SHO[i], EL[i], HA[i], gx, gy, gz, hx, hy, hz, -1); /* the hand keeps its bend on the forearm */ S.hang(HA[i]); }
}
