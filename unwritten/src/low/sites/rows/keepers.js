// The row-keepers: what the Makers kept the rows straight and clean with, still at it.
//
//  - Dividers. Two legs of fired clay on a pin, set once to a quarter of the way from one jar to the next and never
//    let slip since. One goes along the front of a row the way dividers go: a point down, the other leg swung round
//    over it, four to a jar; and at every jar it turns a point in and touches the block the jar stands on. At the
//    place where there is no jar it touches, and touches again, goes back a jar, comes up to it once more, and in
//    the end turns round. Someone standing in its way is touched too, on the foot, once.
//  - Whisks. A bundle of dry stalks bound round with cord, standing on its own ends. One goes round the foot of a
//    jar a stroke at a time and sweeps the block, and goes on to the next. By the time it is at the end of its row
//    the sand is back at the beginning. Someone keeping still is swept round as well.
//
// Neither minds him. When the rows hush they stop where they are: the dividers on both points, the whisks over on
// their sides. At night they stand.   Two instanced meshes. All of them live in polar places about F (field.js).

import * as THREE from 'three';
import { TAU, makeRng, clamp01, smoothstep } from '../../../core/math.js';
import { ROWS, STEP, FAULTS, polar, toField, jarAt } from './field.js';
import { stepTick, whiskStroke } from './voices.js';

const SPAN = STEP / 4, SEEN = 46;
const paint = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(p.getX(i), p.getY(i), p.getZ(i), k); c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
function join(list) {
  const P = [], N = [], C = [], I = []; let o = 0;
  for (const g of list) { const n = g.attributes.position.count; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); C.push(...g.attributes.color.array); if (g.index) for (const v of g.index.array) I.push(v + o); else for (let i = 0; i < n; i++) I.push(i + o); o += n; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** Two legs, points at x -SPAN/2 and +SPAN/2 on the ground, joined at a glazed pin. */
function dividers() {
  const H = 0.66, clay = new THREE.Color('#b9714f'), pale = new THREE.Color('#dcc79c'), teal = new THREE.Color('#3f8b86'), dark = new THREE.Color('#4a3428'), L = [];
  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([[s * SPAN / 2, 0, 0], [s * SPAN * 0.47, 0.16, 0], [s * SPAN * 0.36, 0.36, 0], [s * 0.035, H - 0.06, s * 0.014], [s * -0.01, H, s * 0.016]].map((p) => new THREE.Vector3(...p)));
    const g = new THREE.TubeGeometry(curve, 9, 1, 6), p = g.attributes.position, c = new THREE.Vector3();
    for (let j = 0; j <= 9; j++) { curve.getPointAt(j / 9, c); const r = 0.004 + 0.026 * smoothstep(0, 0.35, j / 9); for (let i = 0; i <= 6; i++) { const o = j * 7 + i; p.setXYZ(o, c.x + (p.getX(o) - c.x) * r, c.y + (p.getY(o) - c.y) * r, c.z + (p.getZ(o) - c.z) * r * 0.7); } }
    g.computeVertexNormals(); L.push(paint(g, (x, y, z, k) => { k.copy(clay).lerp(dark, smoothstep(0.07, 0, y)); if (Math.abs(y - 0.44) < 0.03) k.copy(pale); }));
  }
  const pin = new THREE.CylinderGeometry(0.052, 0.052, 0.085, 12).rotateX(Math.PI / 2).translate(0, H - 0.015, 0); L.push(paint(pin, (x, y, z, k) => k.copy(Math.hypot(x, y - H + 0.015) < 0.03 ? pale : teal)));
  // the bow that holds the span: an arc between the legs, notched
  const bow = new THREE.TorusGeometry(0.2, 0.009, 5, 10, 1.7).rotateZ(Math.PI / 2 + 0.72 + 0.0).translate(0, 0.34, 0); bow.rotateY(0); L.push(paint(bow, (x, y, z, k) => k.copy(teal).lerp(dark, (Math.floor(x * 70) & 1) * 0.35)));
  return join(L);
}
function whisk() {
  const straw = new THREE.Color('#d9b876'), tip = new THREE.Color('#8d6a3f'), cord = new THREE.Color('#8c4a34'), L = [], r = makeRng(9);
  for (let i = 0; i < 17; i++) {
    const a = i / 17 * TAU * 2.62, q = Math.sqrt((i + 0.5) / 17), bx = Math.cos(a) * q * 0.105, bz = Math.sin(a) * q * 0.105, h = 0.36 + r() * 0.06;
    const g = new THREE.CylinderGeometry(0.008, 0.013, 1, 4, 3), p = g.attributes.position;
    for (let v = 0; v < p.count; v++) { const y = p.getY(v) + 0.5, k = y < 0.55 ? 1 - smoothstep(0, 0.55, y) * 0.72 : 0.28 + (y - 0.55) * 0.5; p.setXYZ(v, p.getX(v) + bx * k, y * h, p.getZ(v) + bz * k); }
    g.computeVertexNormals(); L.push(paint(g, (x, y, z, k) => k.copy(tip).lerp(straw, smoothstep(0, 0.1, y)).multiplyScalar(0.85 + 0.3 * ((i * 7) % 5) / 5)));
  }
  for (const y of [0.185, 0.215]) L.push(paint(new THREE.TorusGeometry(0.043, 0.011, 5, 10).rotateX(Math.PI / 2).translate(0, y, 0), (a, b, c, k) => k.copy(cord)));
  return join(L);
}

const ease = (u) => u * u * (3 - 2 * u);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _f = { R: 0, a: 0 }, _p = new THREE.Vector3();

export class Keepers {
  constructor(site) {
    this.site = site; const r = this.rng = makeRng(42), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
    const gap = FAULTS.find((f) => f.kind === 'gap'), sand = FAULTS.find((f) => f.kind === 'sand');
    this.div = [[gap.row, gap.k - 9, 1], [1, 4, 1], [5, 20, -1], [10, 18, 1]].map(([row, k, dir], i) => ({ i, row, m: k * 4, dir, t: 0, st: 'wait', wait: 0.4 + r() * 2, tries: 0, plant: 0, phi: 0, lift: 0, from: 0, to: 0, touch: 0, held: 0, seen: false }));
    this.wh = [[sand.row, sand.k + 2], [0, 5], [1, 13], [3, 9], [4, 22], [5, 6], [6, 30], [8, 25], [9, 12]].map(([row, k], i) => ({ i, row, k, dir: i & 1 ? 1 : -1, th: r() * 5, st: 'sweep', t: r(), swept: 0, x: 0, z: 0, y: 0, yaw: 0, lean: 0, fall: 0, hush: r() * 1.5, him: 0, seen: false }));
    this.dm = new THREE.InstancedMesh(dividers(), mat, this.div.length); this.wm = new THREE.InstancedMesh(whisk(), mat, this.wh.length);
    this.dm.name = 'rows-dividers'; this.wm.name = 'rows-whisks';
    for (const im of [this.dm, this.wm]) { im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.castShadow = true; im.frustumCulled = false; site.near.add(im); }
    for (const d of this.div) { const a = this._pt(d.row, d.m, _p), x = a.x, z = a.z, b = this._pt(d.row, d.m - d.dir, _p); d.phi = Math.atan2(-(b.z - z), b.x - x); this._drawDiv(d); }
    for (const w of this.wh) { this._ring(w); this._drawWh(w); }
    this.still = 0; this.pile = null; this.onNote = null;
  }
  /** Point m on the line a row's dividers walk: a quarter of a jar's place each. */
  _pt(row, m, out) { const r = ROWS[row], p = polar(r.R - 0.83, r.a0 + m * r.da / 4); out.set(p.x, 0, p.z); return out; }
  _note(id, x, z, r) { if (this.onNote) this.onNote(id, x, z, r); }

  update(dt, ctx, hush, quiet) {
    const p = ctx.pos, c = ctx.c, night = ctx.night > 0.6; this.still = c.state === 'ground' && c.speed < 0.15 ? this.still + dt : 0;
    toField(p.x, p.z, _f); const hr = _f.R, ha = _f.a; let dd = false, wd = false;
    for (const d of this.div) {
      this._pt(d.row, d.m, _v2); const far = Math.hypot(p.x - _v2.x, p.z - _v2.z); d.d = far; if (far > SEEN && d.seen) continue; d.seen = true;
      this._div(d, dt, p, far, hush, night, ctx.sound); this._drawDiv(d); dd = true;
    }
    for (const w of this.wh) { const far = Math.hypot(p.x - w.x, p.z - w.z); if (far > SEEN && w.seen) continue; w.seen = true; this._wh(w, dt, p, far, hr, ha, hush, night, ctx.sound); this._drawWh(w); wd = true; }
    if (dd) this.dm.instanceMatrix.needsUpdate = true; if (wd) this.wm.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------- the dividers
  _div(d, dt, p, far, hush, night, S) {
    const r = ROWS[d.row], last = (r.n - 1) * 4;
    if (d.st === 'swing') {
      d.t += dt / 1.15; const u = clamp01(d.t), e = ease(clamp01((u - 0.12) / 0.8));
      d.phi = d.from + (d.to - d.from) * e; d.lift = 0.2 * Math.sin(Math.PI * clamp01((u - 0.1) / 0.85)) - 0.035 * Math.sin(Math.PI * clamp01(u / 0.14)) * (u < 0.14 ? 1 : 0);
      if (d.t >= 1) { d.st = 'wait'; d.lift = 0; d.t = 0; d.m += d.dir; d.phi = d.to + Math.PI; this._pt(d.row, d.m, _v2); stepTick(S, this._at(_v2)); d.wait = 0.12 + this.rng() * 0.12; if (d.m % 4 === 0) { d.touch = 1; d.wait = 0.45; } }
      return;
    }
    if (d.st === 'touch') {      // round to face the jar, the point let down on its block, and back
      d.t += dt / 1.9; const u = clamp01(d.t), k = ease(clamp01(u / 0.3)) * (1 - ease(clamp01((u - 0.68) / 0.32)));
      d.phi = d.from + (d.to - d.from) * k; d.lift = 0.16 * Math.sin(Math.PI * clamp01(u / 0.34)) + 0.12 * Math.sin(Math.PI * clamp01((u - 0.66) / 0.34)) + 0.05 * Math.max(0, Math.sin((u - 0.4) / 0.2 * Math.PI)) * (u > 0.4 && u < 0.6 ? 1 : 0);
      if (!d.told && u > 0.42) { d.told = 1; this._pt(d.row, d.m, _v2); stepTick(S, this._at(_v2), true); }
      if (d.t >= 1) { d.st = 'wait'; d.lift = 0; d.phi = d.from; d.wait = 0.4; d.t = 0; if (d.him) this._note('div-him', p.x, p.z, 3); d.him = 0; }
      return;
    }
    if (hush > 0.5 || night) { d.held = 0.6 + this.rng() * 2.2; if (far < 14) this._note(night ? 'div-night' : 'div-hush', p.x, p.z, 99); return; }
    if ((d.held -= dt) > 0) return;
    if ((d.wait -= dt) > 0) return;
    if (far < 13) this._note('div-first', p.x, p.z, 99);
    this._pt(d.row, d.m, _v2); const px = _v2.x, pz = _v2.z;
    const go = (to, him) => { d.st = 'touch'; d.t = 0; d.told = 0; d.from = d.phi; let q = to; while (q - d.from > Math.PI) q -= TAU; while (q - d.from < -Math.PI) q += TAU; d.to = q; d.him = him; };
    // he is standing in its way: a touch on the foot
    const hd = Math.hypot(p.x - px, p.z - pz);
    if (this.still > 0.8 && hd < 1.0 && !d.met) { d.met = 1; go(Math.atan2(-(p.z - pz), p.x - px), 1); return; }
    if (hd > 1.6) d.met = 0;
    if (d.touch) {
      d.touch = 0; const k = d.m / 4, f = FAULTS.find((q) => q.kind === 'gap'), a = r.a0 + k * r.da, out = Math.atan2(-Math.sin(a), Math.cos(a)); go(out, 0);
      if (d.row === f.row && k === f.k && !this.site.filled) { d.tries = (d.tries || 0) + 1; d.atGap = 1; if (far < 12) this._note('div-gap', p.x, p.z, 99); }
      return;
    }
    if (d.atGap) { d.atGap = 0; if (d.tries % 5 === 0) d.dir = -d.dir; else { d.back = 4; d.dir = -d.dir; } }
    else if (d.back) { if (--d.back === 0) d.dir = -d.dir; }
    let nx = d.m + d.dir; if (nx < 0 || nx > last) { d.dir = -d.dir; nx = d.m + d.dir; }
    if (hd < 0.9 && Math.hypot(p.x - this._pt(d.row, nx, _p).x, p.z - _p.z) < 0.5) { d.wait = 0.5; return; }       // his feet are where the point would go
    this._pt(d.row, nx, _p); d.from = d.phi; const to = Math.atan2(-(_p.z - pz), _p.x - px); let q = to; while (q - d.from > Math.PI) q -= TAU; while (q - d.from < -Math.PI) q += TAU;
    // always round by the open side, away from the jars
    const side = Math.atan2(Math.sin(r.a0 + d.m * r.da / 4), -Math.cos(r.a0 + d.m * r.da / 4)), mid = (d.from + q) / 2; if (Math.cos(mid - side) < 0 && Math.abs(q - d.from) > 0.4) q += q > d.from ? -TAU : TAU;
    d.to = q; d.st = 'swing'; d.t = 0;
  }
  _at(v) { return _p.set(v.x, this.site.y(v.x, v.z), v.z); }
  _drawDiv(d) {
    // the planted point is the leg at x -SPAN/2; the other is out along phi, raised by lift
    this._pt(d.row, d.m, _v2); const y = this.site.y(_v2.x, _v2.z), ox = _v2.x + Math.cos(d.phi) * SPAN, oz = _v2.z - Math.sin(d.phi) * SPAN;
    const slope = d.st === 'touch' ? 0 : Math.atan2(this.site.y(ox, oz) - y, SPAN) * (d.lift > 0.01 ? 0.5 : 1);
    _q.setFromEuler(_e.set(0, d.phi, 0)); _q2.setFromEuler(_e.set(0, 0, d.lift * 1.6 + slope)); _q.multiply(_q2); _v.set(SPAN / 2, 0, 0).applyQuaternion(_q); _v.x += _v2.x; _v.y += y; _v.z += _v2.z;
    this.dm.setMatrixAt(d.i, _m.compose(_v, _q, _s));
  }

  // ---------------------------------------------------------------- the whisks
  /** On the block round its jar, at angle th. */
  _ring(w) { const j = jarAt(w.row, w.k), R = 0.47; w.x = j.x + Math.cos(w.th) * R; w.z = j.z + Math.sin(w.th) * R; w.y = (j.top ?? j.y) - 0.005; w.yaw = -w.th; }
  _wh(w, dt, p, far, hr, ha, hush, night, S) {
    if (hush > 0.5) w.hush = 1.2 + this.rng() * 2.6;
    const down = hush > 0.5 || (w.hush > 0.7); w.hush = Math.max(0, w.hush - dt);
    w.fv = (w.fv || 0) + ((down ? 1 : 0) - w.fall) * dt * (down ? 60 : 26) - (w.fv || 0) * dt * (down ? 7 : 9); w.fall = Math.max(0, Math.min(1.04, w.fall + w.fv * dt)); if (w.fall >= 1.04) w.fv = -w.fv * 0.3;
    if (down) { if (far < 10 && hush > 0.5) this._note('whisk-hush', p.x, p.z, 99); return; }
    if (w.hush > 0 || night) { w.lean *= Math.exp(-dt * 4); if (night && far < 9) this._note('whisk-night', p.x, p.z, 99); return; }
    if (far < 11) this._note('whisk-first', p.x, p.z, 99);
    const r = ROWS[w.row];
    // someone keeping still by its row: round him
    if (w.st === 'sweep' && this.still > 2.5 && far < 7 && hr > r.R - 2.4 && hr < r.R + 0.3 && !w.done && !this.wh.some((q) => q.st === 'him')) { w.st = 'him'; w.k0 = w.k; w.th = Math.atan2(w.z - p.z, w.x - p.x); w.swept = 0; }
    if (this.still === 0) w.done = 0;
    if (w.st === 'him') {
      if (this.still < 0.1 || w.swept > TAU * 1.15) { w.done = 1; w.st = 'go'; if (w.swept > TAU) this._note('whisk-him', p.x, p.z, 4); return; }
      const tx = p.x + Math.cos(w.th) * 0.55, tz = p.z + Math.sin(w.th) * 0.55, l = Math.hypot(tx - w.x, tz - w.z);
      if (l > 0.12) { this._shuffle(w, tx, tz, l, dt, 0.8, S); return; }
      this._stroke(w, dt, S, 0.2); w.x = p.x + Math.cos(w.th) * 0.55; w.z = p.z + Math.sin(w.th) * 0.55; w.y = this._gy(w.x, w.z, r); w.yaw = -w.th; return;
    }
    if (w.st === 'go') {   // along the front of the row to its next jar
      const j = jarAt(w.row, w.k), tx = j.x + Math.cos(w.th) * 0.47, tz = j.z + Math.sin(w.th) * 0.47, l = Math.hypot(tx - w.x, tz - w.z);
      if (l < 0.08) { w.st = 'sweep'; w.swept = 0; w.t = 0; this._ring(w); return; }
      this._shuffle(w, tx, tz, l, dt, 0.55, S); return;
    }
    const pile = this.pile && this.pile.row === w.row && this.pile.k === w.k && this.pile.s > 0;
    this._stroke(w, dt, S, pile ? 0.12 : 0.16); this._ring(w);
    if (pile) { this.pile.s = Math.max(0, this.pile.s - dt / 26); if (this.pile.s < 0.7) this._note('whisk-pile', w.x, w.z, 9); }
    else if (w.swept > 2.7) { // only round the front of it, a half turn; then the next (or to the heap of sand, if there is one in this row)
      let k = w.k + w.dir; if (this.pile && this.pile.s > 0 && this.pile.row === w.row) k = w.k + Math.sign(this.pile.k - w.k);
      if (k < 0 || k >= r.n || (this.site.isGap(w.row, k) && (k + w.dir < 0 || k + w.dir >= r.n))) { w.dir = -w.dir; k = w.k + w.dir; }
      w.k = k; const a = r.a0 + k * r.da; w.th = a + Math.PI + w.dir * -1.25; w.sd = w.dir; w.st = 'go';
    }
  }
  _gy(x, z, r) { toField(x, z, _f); return Math.abs(_f.R - r.R) < 0.58 ? r.y + 0.06 : this.site.y(x, z); }
  /** A stroke: drawn back, swept through, a rest; it moves round by `by` as it goes. */
  _stroke(w, dt, S, by) {
    w.t += dt / 0.72; const u = w.t % 1, g = u < 0.3 ? 0 : u < 0.62 ? ease((u - 0.3) / 0.32) : 1; if (!w.sd) w.sd = 1;
    if (w._u > u) w._g = 0; const dg = g - (w._g || 0); w._g = g; w._u = u; w.th += dg * by * w.sd; w.swept += dg * by; if (dg > 0 && !w.snd) { w.snd = 1; whiskStroke(S, _p.set(w.x, w.y, w.z)); } if (u < 0.3) w.snd = 0;
    const want = u < 0.3 ? -0.34 * ease(u / 0.3) : u < 0.62 ? -0.34 + 0.74 * g : 0.4 * (1 - ease((u - 0.62) / 0.38)); w.lean = want * w.sd;
  }
  _shuffle(w, tx, tz, l, dt, v, S) {
    w.t += dt * 2.6; const h = Math.max(0, Math.sin(w.t * Math.PI * 2)), q = Math.min(l, v * dt * (0.35 + 1.5 * h)); w.x += (tx - w.x) / l * q; w.z += (tz - w.z) / l * q; w.y = this._gy(w.x, w.z, ROWS[w.row]) + 0.018 * h;
    w.yaw = Math.atan2(tx - w.x, tz - w.z); w.lean = 0.13 * Math.sin(w.t * Math.PI * 2); if (h > 0.9 && !w.snd) { w.snd = 1; whiskStroke(S, _p.set(w.x, w.y, w.z)); } if (h < 0.1) w.snd = 0;
  }
  _drawWh(w) {
    _q.setFromEuler(_e.set(0, w.yaw, 0)); _q2.setFromEuler(_e.set(w.lean, 0, w.fall * 1.42)); _q.multiply(_q2);
    this.wm.setMatrixAt(w.i, _m.compose(_v.set(w.x, w.y + 0.08 * Math.min(1, w.fall), w.z), _q, _s));
  }
}
