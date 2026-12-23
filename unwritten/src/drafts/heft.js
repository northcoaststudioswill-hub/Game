// Weight, for the big made things he fights (striker.js, setter.js, mill.js): a few damped springs laid over the pose
// their own states put them in. A blow rocks them away from it, by as much as it was, and they come back past upright
// and settle; so does a landing, a stroke that ends, a stop. It is only ever drawn: where a stroke lands, where a blow
// connects and when are the state's own and are never moved by this.

const N = 4, W = [11, 10, 9, 17], Z = [0.24, 0.24, 0.3, 0.3];     // pitch, roll, twist, squash

export class Heft {
  constructor(soft = 1) { this.p = new Float32Array(N); this.v = new Float32Array(N); this.soft = soft; this.state = ''; this.tw = 0; }
  get pitch() { return this.p[0]; }
  get roll() { return this.p[1]; }
  get twist() { return this.p[2]; }
  get squash() { return this.p[3]; }
  /** A blow along (dx, dz) in the world on something facing `yaw`; `power` as the game counts it (a light one is 1); `side`: where on it, to its left (-1 .. 1). */
  blow(yaw, dx, dz, power, side = 0) {
    const l = Math.hypot(dx, dz) || 1, s = Math.sin(yaw), c = Math.cos(yaw), f = (dx * s + dz * c) / l, r = (dx * c - dz * s) / l, k = Math.min(2.4, 0.55 + 0.45 * power) * this.soft;
    this.add(0, f * 0.05 * k, f * 0.75 * k); this.add(1, -r * 0.05 * k, -r * 0.75 * k); this.add(2, -side * f * 0.04 * k, -side * f * 0.8 * k); this.add(3, 0.02 * k, 0.4 * k);
  }
  add(i, p, v) { this.p[i] += p; this.v[i] += v; const m = 0.3; if (this.p[i] > m) this.p[i] = m; else if (this.p[i] < -m) this.p[i] = -m; }
  /** True once, on the first frame of a new state. */
  changed(s) { if (s === this.state) return false; this.was = this.state; this.state = s; return true; }
  step(dt) {
    const n = dt > 0.02 ? 2 : 1, h = Math.min(dt, 0.05) / n;
    for (let q = 0; q < n; q++) for (let i = 0; i < N; i++) { this.v[i] += (-W[i] * W[i] * this.p[i] - 2 * Z[i] * W[i] * this.v[i]) * h; this.p[i] += this.v[i] * h; }
  }
}
