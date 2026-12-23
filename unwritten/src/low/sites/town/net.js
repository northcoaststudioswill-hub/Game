// The weights of a casting net: clay rings, sixteen to a net, each with a hole where its cord went. The nets are long
// gone and the weights are still being thrown. They come up together in a knot, go out in a circle over the water, come
// down in a ring of small splashes, and sink, and are drawn in again; then the knot goes on somewhere else.
//
// While the lake is up one of them works along the upper street, where he can wade: it comes to where he is, and
// throws round him, and draws in as far as his legs, and lets go. The other is out over the middle. When the lake goes
// they go with it. One lies in the wash-place, whose tank is still full, and the other where the last of the water left
// it, on the court's floor. By day they lie still. But when the gate has been put to rest (FLAGS.town) they are at it
// again each night, across a hand's depth of water.

import * as THREE from 'three';
import { clamp, clamp01, lerp, makeRng, smoothstep, TAU } from '../../../core/math.js';
import { C, COURT, PLOTS, A0, A1, at, edgeR, polar, yawAt } from './shape.js';
import { inPlot } from './build.js';
import { Blocks } from './mason.js';
import * as V from './voices.js';

const N = 16, T_UP = 0.85, T_OUT = 0.75, T_IN = 3.9, T_GO = 2.6, T_ALL = T_UP + T_OUT + T_IN + T_GO;

export class Net {
  constructor(site, group, mat, ground) {
    const B = new Blocks(); B.turned(0, 0, 0, [[0.05, -0.052], [0.105, -0.045], [0.128, 0], [0.105, 0.045], [0.05, 0.052], [0.038, 0], [0.05, -0.052]], 8, { h: 1.1, hs: 9, k: 0.95 });
    this.site = site; this.ground = ground; const m = this.mesh = new THREE.InstancedMesh(B.build(), mat, N * 2); m.name = 'low-town-net'; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; group.add(m);
    const bath = PLOTS.find((p) => p.id === 'bath'), [bx, bz] = inPlot(bath, 0.12, 1.12), [cx, cz] = at(-133, 10.4), r = this.rng = makeRng(616);
    const net = (i, x, z, rest) => ({ i, x, z, gx: x, gz: z, t: i * 3.1, R: i ? 2.7 : 1.9, floor: ground(x, z), rest, lie: 0, hit: true, off: Array.from({ length: N }, () => [r.range(-0.035, 0.035), r.range(0.86, 1.12), r() * TAU, r.range(0.8, 1.15)]) });
    const [ax, az] = at(-112, edgeR(1, -112) + 2.4), [ox, oz] = at(-100, 7);
    this.nets = [net(0, ax, az, { x: bx, z: bz, y: bath.y + 0.14, rx: 1.45, rz: 0.46, yaw: yawAt(bath.a) }), net(1, ox, oz, { x: cx, z: cz, y: COURT + 0.06, rx: 1.75, rz: 1.5, yaw: 0.4 })];
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this._at = new THREE.Vector3(); this.still = false; this.casts = 0; this._said = 0;
  }
  /** Where the knot goes next: along the street to him, if he is near it; or about the middle; or round the court. */
  _aim(Q, p, low) {
    const him = Math.hypot(p.x - C.x, p.z - C.z), r = this.rng;
    if (low) { const a = polar(Q.x, Q.z).a + 50 + 40 * r(), [x, z] = at(a, 9 + 2.6 * r()); Q.gx = x; Q.gz = z; }
    else if (Q.i) { const [x, z] = at(r() * 360, 3 + 10 * r()); Q.gx = x; Q.gz = z; }
    else {
      const from = polar(Q.x, Q.z).a, to = him < 52 ? polar(p.x, p.z).a : from + (r() - 0.5) * 60, a = clamp(from + clamp(to - from, -11, 11), A0 + 5, A1 - 5), lane = edgeR(1, a), wade = him < edgeR(0, a) - 0.9 && him > lane + 0.6 && Math.abs(to - from) < 7;
      const [x, z] = wade ? [p.x, p.z] : at(a, lane + 2.3); Q.gx = x; Q.gz = z;
    }
  }
  update(dt, ctx, L, keeper) {
    const low = L.state === 'low', night = ctx.night || 0, work = !low ? 1 : keeper.settled && night > 0.42 ? 1 : 0, p = ctx.pos, S = ctx.sound;
    if (low && !work && this.nets[0].lie >= 1 && this.nets[1].lie >= 1) { if (this.still) return; this.still = true; } else this.still = false;
    let k = 0;
    for (const Q of this.nets) {
      const falls = L.state === 'falling'; Q.lie = clamp01(Q.lie + (work && !(low && !Q.i) ? -dt / 2.5 : dt / (L.after < 90 && low ? 4 : 0.01))); if (falls) Q.lie = 0;
      const lie = Q.lie * Q.lie * (3 - 2 * Q.lie), t0 = Q.t; Q.t += dt; if (Q.t >= T_ALL) { Q.t -= T_ALL; Q.hit = false; this._aim(Q, p, low); }
      const t = Q.t, a = clamp01(t / T_UP), b = clamp01((t - T_UP) / T_OUT), c = clamp01((t - T_UP - T_OUT) / T_IN), go = clamp01((t - T_ALL + T_GO) / T_GO);
      // it is off to the next place while it is drawn in; as the lake goes, it is drawn away to the gate with the rest
      if (t > T_ALL - T_GO || t < T_UP * 0.6) { const v = Math.min(1, dt * 1.5); Q.x += (Q.gx - Q.x) * v; Q.z += (Q.gz - Q.z) * v; if (((t * 3) | 0) !== Q._g) { Q._g = (t * 3) | 0; Q.floor = this.ground(Q.x, Q.z); } }
      if (falls && L.t > 3) { const R = this.nets[1].rest; Q.x += (R.x - Q.x) * dt * 0.09; Q.z += (R.z - Q.z) * dt * 0.09; Q.floor = this.ground(Q.x, Q.z); }
      const top = L.level, deep = top - Q.floor, sh = low ? 0.5 : 1, R1 = Q.R * (low ? 0.8 : 1), near = Math.hypot(p.x - Q.x, p.z - Q.z), legs = near < R1 && p.y < top ? 0.42 : 0.24;
      const out = b * (2 - b), rad = b < 1 ? lerp(0.24, R1, out) : lerp(R1, legs, c * c * (3 - 2 * c)), hop = 4 * b * (1 - b) * 0.62 * sh;
      if (!Q.hit && t0 < T_UP + T_OUT && t >= T_UP + T_OUT && lie < 0.1) { Q.hit = true; this.casts++; const d = near; if (d < 40) { V.cast(S, this._at.set(Q.x, top, Q.z), 1.3 - d / 36); L.cast(Q.x, Q.z, R1); }
        if (d < 9 && this._said < (low ? 2 : 1)) { this._said = low ? 2 : 1; this.site.toast('The weights', low ? 'They have got up out of the wet, and are throwing themselves across what water is left.' : 'Clay rings, each with a hole worn in it where a cord went. They go out in a circle and come down all together, and are drawn in again. There is no net between them.', 7); } }
      for (let i = 0; i < N; i++, k++) {
        const o = Q.off[i], an = i / N * TAU + o[0] + (b >= 1 ? c * 0.5 : 0) + (falls ? L.t * 0.5 : 0), r = rad * o[1]; let x = Q.x + Math.cos(an) * r, z = Q.z + Math.sin(an) * r;
        const sink = Math.min(deep - 0.07, 0.16 + 1.5 * smoothstep(0, 0.7, c) * (0.8 + 0.3 * o[1])), rise = (1 - a) * Math.min(deep - 0.07, 0.75); let y = b <= 0 ? top - 0.02 - rise : b < 1 ? top + hop * o[3] : top - sink; if (go > 0) y = top - Math.min(deep - 0.07, lerp(sink, 0.75, go));
        // they will not lie on him: pushed aside by his legs
        { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) + 1e-4; if (d < 0.36) { x += dx / d * (0.36 - d); z += dz / d * (0.36 - d); } }
        const tip = b > 0 && b < 1 ? b * 7 + o[2] : 1.35 + 0.25 * Math.sin(t * 1.3 + o[2]);
        if (lie > 0) { const W = Q.rest, cy = Math.cos(W.yaw), sy = Math.sin(W.yaw), lx = Math.cos(an) * W.rx * o[1], lz = Math.sin(an) * W.rz * o[1]; x = lerp(x, W.x + lx * cy + lz * sy, lie); z = lerp(z, W.z - lx * sy + lz * cy, lie); y = lerp(y, W.y, lie); }
        this._e.set(lerp(tip, 0.08 * (o[1] - 1) * 8, lie), o[2] + an, 0); this._q.setFromEuler(this._e); this._p.set(x, y, z); this._s.setScalar(o[3]); this._m.compose(this._p, this._q, this._s); this.mesh.setMatrixAt(k, this._m);
      }
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
