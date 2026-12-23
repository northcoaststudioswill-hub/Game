// The lines: a mason's cord on its pegs, set out for a wall that was not begun.
//
// What they are (canon): the Makers set a wall out with a cord drawn tight between fired pegs, and built to it. Woken, a
// line does the one thing it was for: it keeps itself straight. Two are left out, with nothing built to either.
//
//  - He comes up to one and it makes way for him: the nearest peg leans back, pulls itself out, hops aside and knocks
//    itself in again, and the next after it, and the next, all along, until the line is straight where it is now.
//  - When he has gone on it goes back, a peg at a time from the far end, to where it was set out.
//  - He stands still at the end of it, looking along it, and it draws itself tight.
//  - A gust bellies the cord. In the dust and at night the pegs go down to their caps, and the glaze on them keeps a little light.
//
// Two draws and a shadow: the pegs of both, and the cords.

import * as THREE from 'three';
import { clamp01, smoothstep, lerp } from '../../core/math.js';
import { ROW, mergeSed } from '../../world/strata.js';
import { LINES } from './plan.js';
import { bed, part } from '../wild/shapes.js';
import { movingMat, rowed } from '../wild/mats.js';
import { WIND } from '../wild/plan.js';

const N = 8, SEG = 6, SEE = 62, TOP = 0.47, HOP = 0.7, ASIDE = 1.45, MOST = 3;

function pegGeo(st) {
  const L = (p) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 7), teal = bed(st, ROW.ARCH, 'turquoise'), red = bed(st, ROW.ARCH, 'terracotta');
  return mergeSed([part(L([[0.006, -0.3], [0.034, -0.12], [0.05, 0.3], [0.044, 0.42], [0.03, 0.45], [0.03, 0.49]]), ROW.ARCH, (x, y) => (y > 0.33 ? red : 2.2 + y * 0.7), (x, y) => (y < 0.05 ? 0.6 : 0.92)), part(L([[0.03, 0.485], [0.062, 0.5], [0.066, 0.53], [0.04, 0.565], [0, 0.57]]), ROW.ARCH, (x, y) => (y < 0.535 ? teal : red), 0.98)]);
}
export class Lines {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.list = []; this.time = 0; }
  *build(group) {
    const W = this.low.world;
    for (const [ax, az, bx, bz] of LINES) {
      const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, L = { ax, az, ux, uz, nx: -uz, nz: ux, l, d: 1e9, goal: 0, away: 0, still: 0, taut: 0, down: 0, pegs: [] };
      for (let i = 0; i < N; i++) L.pegs.push({ s: l * i / (N - 1), off: 0, from: 0, to: 0, t: 9, wait: -1, hit: true, lean: 0.05 * Math.sin(i * 2.7), x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 }); this.list.push(L);
    }
    this.im = new THREE.InstancedMesh(pegGeo(W.strata), movingMat(W.shared, { glow: 0.5, dust: 0.3 }), N * LINES.length); this.im.name = 'low-pegs'; this.im.castShadow = this.im.receiveShadow = true;
    const n = LINES.length * (N - 1) * (SEG + 1), g = this.cg = new THREE.BufferGeometry(), I = [], sed = new Float32Array(n * 6), c = bed(W.strata, ROW.STONE, 'cream'); for (let k = 0; k < n * 2; k++) { sed[k * 3] = rowed(ROW.STONE, c); sed[k * 3 + 1] = 0.9; }
    this.cp = new Float32Array(n * 6); const N3 = new Float32Array(n * 6); for (let k = 0; k < n * 2; k++) N3[k * 3 + 1] = 1; for (let s = 0; s < LINES.length * (N - 1); s++) for (let k = 0; k < SEG; k++) { const o = (s * (SEG + 1) + k) * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.cp, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(N3, 3)); g.setAttribute('aSed', new THREE.BufferAttribute(sed, 3)); g.setIndex(I);
    this.cord = new THREE.Mesh(g, movingMat(W.shared, { side: THREE.DoubleSide })); this.cord.name = 'low-cord'; this.cord.receiveShadow = true;
    for (const m of [this.im, this.cord]) { m.frustumCulled = false; m.visible = false; group.add(m); } this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._e = new THREE.Euler(); yield;
  }
  /** The line sets off for `goal` metres aside of where it was set out: the pegs one after another, from peg i0. */
  _send(L, goal, i0, gap) { L.goal = goal; for (let i = 0; i < N; i++) { const p = L.pegs[i]; if (Math.abs((p.t < HOP ? p.to : p.off) - goal) > 0.05) p.wait = Math.abs(i - i0) * gap; } }
  update(dt, ctx, w) {
    const p = ctx.pos; this.time += dt; let any = false;
    for (const L of this.list) { L.d = Math.hypot(p.x - L.ax - L.ux * L.l / 2, p.z - L.az - L.uz * L.l / 2) - L.l / 2; if (L.d < SEE) any = true; }
    if (this.im.visible !== any) this.im.visible = this.cord.visible = any; if (!any) return;
    let k = 0, c = 0; for (const L of this.list) { this._line(L, dt, p, ctx, w); for (let i = 0; i < N; i++) this._peg(L, L.pegs[i], i, k++, dt, ctx, w); for (let i = 0; i < N - 1; i++) c = this._span(L, i, c, p, w); }
    this.im.instanceMatrix.needsUpdate = true; this.cg.attributes.position.needsUpdate = true;
  }
  _line(L, dt, p, ctx, w) {
    const rx = p.x - L.ax, rz = p.z - L.az, s = rx * L.ux + rz * L.uz, o = rx * L.nx + rz * L.nz, i0 = Math.max(0, Math.min(N - 1, Math.round(s / L.l * (N - 1)))), low = w.dust > 0.25 || w.night > 0.6;
    L.down += ((low ? 1 : 0) - L.down) * Math.min(1, dt * 0.9); const near = s > -0.9 && s < L.l + 0.9, gap = o - L.goal;
    if (L.d < 16) w.note('line-first', p.x, p.z, 30);
    if (near && Math.abs(gap) < 1.0 && L.down < 0.3 && Math.abs(p.y - L.pegs[i0].y) < 2) {
      let g = L.goal + (gap > 0 ? -ASIDE : ASIDE); if (Math.abs(g) > MOST) g = L.goal + (gap > 0 ? ASIDE + 0.4 : -ASIDE - 0.4);        // (as far as it will go: the other way, past him)
      this._send(L, g, i0, 0.12); L.away = 0; w.note('line-aside', p.x, p.z, 12);
    }
    L.away = Math.abs(o - L.goal) < 5 && s > -5 && s < L.l + 5 ? 0 : L.away + dt; if (L.goal !== 0 && L.away > 3) { L.away = 0; this._send(L, 0, s > L.l / 2 ? 0 : N - 1, 0.34); }
    // at the end of it, in line, not moving: it draws tight
    const end = s < -0.5 ? -s : s - L.l, at = end > 0.5 && end < 3.4 && Math.abs(gap) < 0.6 && L.pegs.every((q) => q.wait < 0 && q.t > HOP); L.still = at && w.still > 0.8 && !low ? L.still + dt : 0;
    L.taut += ((L.still > 0.2 ? 1 : 0) - L.taut) * Math.min(1, dt * (L.still > 0.2 ? 1.6 : 0.7)); if (L.still > 1.7 && !L.sung) { L.sung = true; this._sing(ctx.sound, L.pegs[s < 0 ? 0 : N - 1]); w.note('line-true', p.x, p.z, 8); w.toastOnce('lowLine', 'Straight', 'Eight pegs and a cord, and no wall. From the end of it there is only the one peg.', 6); for (const q of L.pegs) w.puffs.spawn(q.x, q.y + 0.4, q.z, 1, 0.16, 0, 0, 0.9); } if (L.still === 0) L.sung = false;
  }
  _peg(L, q, i, k, dt, ctx, w) {
    if (q.wait >= 0 && (q.wait -= dt) < 0) { q.from = q.off; q.to = L.goal; q.t = 0; q.hit = false; }
    let up = 0, tilt = 0; if (q.t < HOP + 0.4) {
      q.t += dt; const t = q.t / HOP, dir = Math.sign(q.to - q.from) || 1;
      // it leans away from where it is going, comes out, over, and knocks itself in
      const back = smoothstep(0, 0.2, t) * (1 - smoothstep(0.26, 0.42, t)), fly = clamp01((t - 0.26) / 0.56); q.off = lerp(q.from, q.to, fly * fly * (3 - 2 * fly)); up = 0.1 * back + 0.52 * Math.sin(Math.PI * fly) * (t > 0.26 && t < 0.82 ? 1 : 0) + (t > 0.78 && t < 1 ? 0.12 * (1 - smoothstep(0.9, 1, t)) : 0); tilt = dir * (-0.42 * back + 0.5 * Math.sin(Math.PI * Math.min(1, fly * 1.1)) * (t < 0.86 ? 1 : 0));
      if (t >= 1) { up = -0.045 * Math.exp(-(q.t - HOP) * 9) * Math.cos((q.t - HOP) * 30); if (!q.hit) { q.hit = true; q.off = q.to; w.puffs.spawn(q.x, q.y + 0.04, q.z, 3, 0.4, 0, 0, 0.7); this._knock(ctx.sound, q, i); } }
    }
    const x = L.ax + L.ux * q.s + L.nx * q.off, z = L.az + L.uz * q.s + L.nz * q.off, y = this.low.land.groundAt(x, z), ln = q.lean * (1 - L.taut) + 0.05 * w.gust * Math.sin(this.time * 7 + i), sink = 0.36 * L.down; q.x = x; q.y = y; q.z = z;
    this._e.set(L.nz * (tilt + ln), 0, -L.nx * (tilt + ln)); this._q.setFromEuler(this._e); this.im.setMatrixAt(k, this._m.compose(this._v.set(x, y + up - sink, z), this._q, this._s)); this._v.set(0, TOP, 0).applyQuaternion(this._q); q.tx = x + this._v.x; q.ty = y + up - sink + this._v.y; q.tz = z + this._v.z;
  }
  _span(L, i, c, p, w) {
    const a = L.pegs[i], b = L.pegs[i + 1], P = this.cp, sag = (0.075 + 0.06 * Math.abs(a.off - b.off)) * (1 - L.taut) + 0.004, T = this.low.land, bel = (0.1 * w.blow + 0.3 * w.gust * (0.8 + 0.2 * Math.sin(this.time * 9 + i))) * (1 - L.taut) * (1 - L.down), hum = L.taut * 0.02 * Math.exp(-Math.max(0, L.still - 1.7) * 1.4) * (L.still > 1.7 ? Math.sin(this.time * 60) : 0), h = 0.007;
    for (let k = 0; k <= SEG; k++) {
      const t = k / SEG, m = 4 * t * (1 - t); let x = lerp(a.tx, b.tx, t) + WIND.x * bel * m, z = lerp(a.tz, b.tz, t) + WIND.z * bel * m, y = lerp(a.ty, b.ty, t) - sag * m + (hum + bel * 0.2) * m; const d = Math.hypot(p.x - x, p.z - z); if (d < 0.5 && Math.abs(p.y - y) < 1) y = lerp(Math.min(y, p.y + 0.03), y, smoothstep(0.12, 0.5, d));
      const g = T.groundAt(x, z) + 0.012; if (y < g) y = g; P[c] = x; P[c + 1] = y - h; P[c + 2] = z; P[c + 3] = x + L.nx * h * 1.2; P[c + 4] = y + h; P[c + 5] = z + L.nz * h * 1.2; c += 6;
    } return c;
  }
  _knock(S, q, i) { if (!S || !S.ready) return; const o = S._out(q, 0.42); if (!o) return; S._noise(o, { dur: 0.012, type: 'bandpass', freq: 1700, q: 2, gain: 0.16, attack: 0.0006 }); S._tone(o, { freq: 392 * [1, 1.122, 1.26, 1.335, 1.498, 1.682, 1.888, 2][i], dur: 0.12, gain: 0.05, attack: 0.001, glide: 0.94 }); S._tone(o, { freq: 120, dur: 0.07, gain: 0.12, attack: 0.001, glide: 0.7 }); }
  _sing(S, q) { if (!S || !S.ready) return; const o = S._out(q, 0.8); if (!o) return; for (const [f, g, d] of [[146.8, 0.1, 2.6], [293.7, 0.05, 1.9], [440.5, 0.025, 1.2], [588, 0.012, 0.8]]) S._tone(o, { freq: f, dur: d, gain: g, attack: 0.004 }); }
  probe() { return this.list.map((L) => ({ goal: L.goal, off: L.pegs.map((q) => +q.off.toFixed(2)), taut: +L.taut.toFixed(2), down: +L.down.toFixed(2), sung: !!L.sung })); }
}

