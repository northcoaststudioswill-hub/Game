// The Makers' roads across the Low Country: beds of worn flags, sand over them in drifts and banked at their edges, two
// ruts down the middle from everything that was ever drawn along them, a marker post every so often, leaning or broken
// off (a length of road is one mesh: ground/mat.js road); and the bar across the way in, on the road round the Clay Pits' north side.
//
// The bar: a beam of fired clay on a pivot between two posts. He can lift it, but there is nothing to hold it up:
// the hole in the post where a peg went is empty, and it comes down again. The peg is the one he knocked out of the
// cut stair's foot (pits/level/door.js, the flag pitsStair). With that done it goes up and stays (the flag lowBar).

import * as THREE from 'three';
import { TAU, lerp, clamp, clamp01, smoothstep, makeRng, noise2, easeInOutSine } from '../core/math.js';
import { ROW, mergeSed } from '../world/strata.js';
import { prism, rect, butte } from '../world/sedgen.js';
import { ROADS, FLAGS, WAY_IN } from './plan.js';
import { roadLine } from './height.js';
import { Geo } from './forms/rock.js';
import { stone } from './ground/traces.js';
import { rowed } from './wild/mats.js';
import { J, WAY_ON_PATH } from '../pits/level/field.js';

const SEG = 24, SHOW = 78, HIDE = 92;

export class Roads {
  constructor(low) {
    this.low = low; this.world = low.world; this.group = new THREE.Group(); this.group.name = 'low-roads'; low.group.add(this.group);
    this.segs = null; this.barT = 0; this.bar = null; this.open = false; this._lift = 0; this._try = 0;
    this._buildBar();
  }
  // ---------------------------------------------------------------- the bar at the pit
  _buildBar() {
    const { strata, mats, collision: C } = this.world, a = J, b = WAY_ON_PATH[1], L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
    const s = WAY_IN.bar, x = a.x + ux * s, z = a.z + uz * s, y = C.terrain(x, z), yaw = Math.atan2(ux, uz), HW = 2.5;
    const at = (p, q = 0) => [x + uz * p + ux * q, z - ux * p + uz * q], g = new THREE.Group(); g.name = 'low-bar'; this.barGroup = g; this.group.add(g);
    const geos = [];
    for (const sd of [-1, 1]) {
      const [px, pz] = at(sd * HW), py = C.terrain(px, pz);
      geos.push(prism(strata, { row: ROW.ARCH, outline: rect(px, pz, 0.27, 0.3, yaw), y0: py - 0.8, y1: y + 1.75, rowH: 0.1, maxSeg: 0.3, amp: 0.024, erosion: 0.035, fracture: 0.05, seed: 7001 + sd, coord: (p) => (p.y - y) * 0.55 + 1.7, scale: (v) => 1 - 0.06 * smoothstep(0.88, 1, v) }));
      C.addBox({ x: px, z: pz, hx: 0.3, hz: 0.32, yaw, y0: py - 1, y1: y + 1.75, climbable: false, tag: 'low-bar' });
    }
    const m = new THREE.Mesh(mergeSed(geos), mats.arch); m.castShadow = m.receiveShadow = true; g.add(m);
    // the beam, in its own group so it turns on the far post
    const arm = this.bar = new THREE.Group(), [hx, hz] = at(-HW + 0.05); arm.position.set(hx, y + 1.12, hz); arm.rotation.y = yaw - Math.PI / 2 + Math.PI; g.add(arm);
    const beam = new THREE.Mesh(prism(strata, { row: ROW.ARCH, outline: rect(0, HW - 0.05, 0.13, HW + 0.32, 0), y0: -0.14, y1: 0.14, rowH: 0.07, maxSeg: 0.3, amp: 0.012, erosion: 0.02, seed: 7010, coord: (p) => p.y * 1.1 + 6.2 }), mats.arch);
    beam.castShadow = beam.receiveShadow = true; arm.add(beam);
    // (the beam's length must run from the pivot across the road: +p)
    { const v = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), arm.rotation.y); if (v.x * uz + v.z * -ux < 0) arm.rotation.y += Math.PI; }
    const weight = new THREE.Mesh(prism(strata, { row: ROW.STONE, outline: rect(0, -0.62, 0.24, 0.26, 0), y0: -0.3, y1: 0.24, rowH: 0.1, maxSeg: 0.3, amp: 0.02, erosion: 0.03, seed: 7012 }), mats.stone); weight.castShadow = true; arm.add(weight);
    this.barShape = C.addBox({ x, z, hx: HW, hz: 0.28, yaw, y0: y - 2, y1: y + 6, walkable: false, climbable: false, blocksCamera: false, tag: 'low-bar' });
    this.barAt = new THREE.Vector3(x - ux * 0.5, y + 1.1, z - uz * 0.5); this._pegAt = at(-HW, -0.3);
    const peg = this.peg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.42, 9), new THREE.MeshStandardMaterial({ color: 0xb98a66, roughness: 0.85 })); peg.rotation.set(Math.PI / 2, 0, 0); peg.rotation.z = -yaw; peg.position.set(this._pegAt[0], y + 1.5, this._pegAt[1]); peg.visible = false; g.add(peg);
  }
  register(I, game) {
    this.game = game; const F = game.player.progress.flags;
    this.item = I.add({ id: 'low-bar', position: this.barAt, radius: 2.0, prompt: 'Lift the bar', onInteract: () => {
      if (this.open) return;
      const peg = !!game.player.progress.flags.pitsStair;
      game.controller.startInteract(this.barAt, 1.2, () => {
        if (peg) { this.openBar(false); return; }
        this._try = 1; this._knock(0.5);
        game.hud.toast('The bar', 'It turns, heavy, and comes down again as soon as you let go. There is a hole in the post where a peg went through to hold it up. The hole is empty.', 7);
      });
    } });
    if (F[FLAGS.bar]) this.openBar(true);
  }
  _knock(g) { const S = this.game && this.game.sound; if (!S || !S.ready) return; const o = S._out(this.barAt, g); if (!o) return; S._noise(o, { dur: 0.5, type: 'bandpass', freq: 380, q: 0.9, gain: 0.2, attack: 0.05, sweep: 0.7 }); S._noise(o, { t: 0.75, dur: 0.06, type: 'lowpass', freq: 600, q: 0.8, gain: 0.4, brown: true }); S._tone(o, { t: 0.75, freq: 96, dur: 0.25, gain: 0.25, glide: 0.8 }); }
  openBar(silent) {
    if (this.open) return; this.open = true; this.barShape.solid = false; this.item.enabled = false; this.peg.visible = true;
    if (silent) { this._lift = 1; return; }
    this._knock(1); this.game.player.setFlag(FLAGS.bar); this.game.journalNew = true;
    this.game.hud.toast('The road on', 'The peg from the foot of the stair goes into the post as if it had been cut for it, and the bar stays up. The road goes on round the edge of the pit, east.', 8);
  }

  // ---------------------------------------------------------------- the flags and the posts
  _plan() {
    this.segs = [];
    for (const R of ROADS) {
      const P = roadLine(R.id), len = P[P.length - 1].s, n = Math.max(1, Math.round(len / SEG));
      for (let k = 0; k < n; k++) { const s0 = len * k / n, s1 = len * (k + 1) / n, m = along(P, (s0 + s1) / 2); this.segs.push({ R, P, s0, s1, x: m.x, z: m.z, i: k, mesh: null, on: false, seed: 7100 + this.segs.length * 31 }); }
    }
  }
  _build(S) {
    const { strata, collision: C } = this.world, r = makeRng(S.seed), T = (x, z) => this.low.land.groundAt(x, z), hw = S.R.hw, main = hw > 2, F = new Geo(), sand = new Geo(), geos = [];
    const at = (q, p, a = 0) => [q.x + q.uz * p + q.ux * a, q.z - q.ux * p + q.uz * a], rut = (s, sd) => sd * 0.68 + 0.16 * (noise2(s * 0.07, 3 + sd) - 0.5) + (main ? 0 : -sd * 0.08);
    // the flags: courses across the road, laid broken-jointed, whole patches of them gone under the sand. Each is worn: its
    // corners round, its edges down, a groove in it where it lies under one of the two lines the loads went along
    for (let s = S.s0; s < S.s1; s += 0.92) {
      const q = along(S.P, s), kept = noise2(q.x * 0.11 + 3, q.z * 0.11 - 8);
      if (kept < (main ? 0.36 : 0.48)) continue;
      const n = Math.max(2, Math.round(hw * 2 / 0.95)), sh = (Math.round(s / 0.92) & 1) * 0.45;
      for (let i = 0; i < n; i++) {
        const p = -hw + (i + 0.5) * (2 * hw / n) + sh - 0.22, gone = r() < 0.12 + 0.75 * smoothstep(0.56, 0.36, kept), w = hw / n * r.range(0.86, 0.98), l = r.range(0.4, 0.455), skew = r.range(-0.05, 0.05), up = r.range(-0.012, 0.034), tp = r.range(-0.05, 0.05), ta = r.range(-0.05, 0.05), split = r() < 0.16 ? r.range(-0.35, 0.35) * w : null; if (Math.abs(p) > hw || gone) continue;
        const lay = s * 0.31 + i * 2.7, parts = split === null ? [[-w, w, 0]] : [[-w, split - 0.018, r.range(-0.05, 0.05)], [split + 0.018, w, r.range(-0.06, 0.06)]];
        for (const [a, b, k] of parts) this._flag(F, q, at, p, a, b, l, skew, (u, v) => up + tp * u + (ta + k * 0.6) * v + k * (u - (a + b) / 2), (x, z) => T(x, z), [rut(s, -1) - p, rut(s, 1) - p], (v) => rowed(ROW.FLOOR, lay + v * 0.35), r);
      }
    }
    if (F.i.length) geos.push(F.done());
    // the sand over it: banked along its edges, lying across it in drifts deep enough to take the flags under, trodden down
    // along the two ruts
    { const ps = [-hw - 1.3, -hw - 0.55, -hw - 0.1, -hw * 0.72, -0.98, -0.68, -0.38, 0, 0.38, 0.68, 0.98, hw * 0.72, hw + 0.1, hw + 0.55, hw + 1.3], N = Math.ceil((S.s1 - S.s0) / 0.62); let prev = null;
      for (let k = 0; k <= N; k++) {
        const s = lerp(S.s0, S.s1, k / N), q = along(S.P, s), L = [], big = smoothstep(0.42, 0.72, noise2(s * 0.12, S.R.hw * 9 + S.P.length)), way = noise2(s * 0.05, 7);
        for (const p of ps) {
          const e = Math.abs(p), [x, z] = at(q, p), rd = Math.min(Math.abs(p - rut(s, -1)), Math.abs(p - rut(s, 1))), slant = noise2(s * 0.19 + p * 0.55, 11 + hw), fl = noise2(x * 0.7, z * 0.7);
          const edge = smoothstep(hw * 0.55, hw + 0.05, e) * smoothstep(hw + 1.3, hw + 0.4, e), h = e > hw + 1 ? -0.05 : -0.045 + 0.085 * edge * (0.4 + fl) + 0.13 * big * smoothstep(0.32, 0.62, slant) * (0.7 + 0.3 * way) - 0.055 * smoothstep(0.3, 0.05, rd) * (1 - edge * 0.5);
          const y = T(x, z) + h; L.push(sand.v(x, y, z, rowed(ROW.STONE, y + strata.warp(x, y, z)), 0.84 - 0.2 * smoothstep(0.26, 0.05, rd), 2 + 0.8 * smoothstep(0.0, 0.075, h)));
        }
        if (prev) for (let i = 0; i + 1 < L.length; i++) sand.i.push(prev[i], L[i], prev[i + 1], prev[i + 1], L[i], L[i + 1]); prev = L;
      }
      const g = sand.done(); if (g.attributes.normal.getY(8) < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } g.computeVertexNormals(); } geos.push(g); }
    // what is left of its kerb: stones on edge, leaning out, a few metres of them and then none
    { const K = new Geo(); for (const sd of [-1, 1]) for (let s = S.s0; s < S.s1; s += 0.66) { const k = noise2(s * 0.1 + sd * 20, S.R.pts.length + 2); if (k < 0.52 || r() < 0.2) continue; const q = along(S.P, s), [x, z] = at(q, sd * (hw + 0.13 + r() * 0.06)); stone(K, strata, x, T(x, z) + 0.02 - 0.08 * smoothstep(0.62, 0.52, k), z, 0.3, 0.115, 0.075, Math.atan2(-q.uz, q.ux) + r.range(-0.09, 0.09), r.range(-0.08, 0.08), 0.6 + (r() < 0.2 ? 1.2 : 0), r); } if (K.i.length) geos.push(K.done()); }
    let f0 = 0; for (const g of geos) f0 += g.index.count;
    {
      const sd = S.i % 2 ? 1 : -1, q = along(S.P, (S.s0 + S.s1) / 2), x = q.x + q.uz * sd * (hw + 1.1), z = q.z - q.ux * sd * (hw + 1.1), y = T(x, z), broke = r() < 0.3, h = broke ? r.range(0.4, 0.9) : r.range(1.9, 2.4), R0 = main ? 0.3 : 0.24;
      const lx = broke ? 0 : r.range(-0.07, 0.07), lz = broke ? 0 : r.range(-0.07, 0.07);
      const g = butte(strata, { row: ROW.ARCH, x, z, y0: y - 0.8, height: h + 0.8, radius: R0, yaw: Math.atan2(q.ux, q.uz), seed: S.seed + 9, rowH: 0.12, segs: 10, amp: 0.024, erosion: broke ? 0.08 : 0.04, fracture: broke ? 0.2 : 0.06, lobes: 0, leanX: lx, leanZ: lz, profile: [[0, 1.12], [0.86, 1.0], [0.9, 1.12], [1, 0.9]], coord: (p) => p.y * 0.55 + S.i, minBed: 0.03, fullH: true }), a = g.attributes.aSed; for (let i = 0; i < a.count; i++) a.setX(i, rowed(ROW.ARCH, a.getX(i))); geos.push(g);
      C.addCylinder({ x: x + lx * h * 0.5, z: z + lz * h * 0.5, r: R0 + 0.04, y0: y - 1, y1: y + h, climbable: false, walkable: false, tag: 'low-post' });
      // its foot: sand banked up it from the west and trailing off east; the stones that wedged it; if it broke, the rest of it
      const K = new Geo(), n = 12, L = []; for (let i = 0; i < n; i++) { const e = i / n * TAU, c = Math.cos(e), v = Math.sin(e), t = Math.max(0, c); L.push([[R0 * 0.6, 0.2 - 0.05 * v * v], [R0 + 0.16 + t * 0.35, 0.1], [R0 + 0.55 + t * 1.5, -0.05]].map(([d, u]) => { const X = x + c * d, Z = z + v * d * (1 - 0.3 * t), Y = T(X, Z) + u; return K.v(X, Y, Z, rowed(ROW.STONE, Y + strata.warp(X, Y, Z)), 0.82, u < 0 ? 2 : 2.6); })); }
      for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; for (let m = 0; m < 2; m++) K.i.push(a[m], b[m], a[m + 1], b[m], b[m + 1], a[m + 1]); }
      for (let i = 0; i < 4; i++) { const e = r() * TAU, d = R0 + 0.14, X = x + Math.cos(e) * d, Z = z + Math.sin(e) * d; stone(K, strata, X, T(X, Z) + 0.07, Z, 0.13, 0.09, 0.08, e, r.range(-0.3, 0.3), 0.5, r); }
      if (broke) { let e = 0.6 + r() * 1.2, d = R0 + 0.75; for (let i = 0; i < 2; i++) { const X = x + Math.cos(e) * d, Z = z + Math.sin(e) * d; stone(K, strata, X, T(X, Z) + 0.12, Z, 0.42 - i * 0.12, R0 * 0.72, R0 * 0.74, -e + 0.25 * i, 0.06, 3 + S.i, r, ROW.ARCH); d += 0.95; } }
      geos.push(K.done());
    }
    const m = S.mesh = new THREE.Mesh(mergeSed(geos), this.low.land.mats.road), all = m.geometry.index.count; m.name = 'low-road'; m.castShadow = m.receiveShadow = true; this.group.add(m);
    // (only the post is worth its shadow)
    m.onBeforeShadow = () => m.geometry.setDrawRange(f0, all - f0); m.onAfterShadow = () => m.geometry.setDrawRange(0, all);
  }
  /** One flag, or a piece of one: from a to b across (metres from its middle at p), l its half length along the road.
   *  lie(u, v): how it lies, u across and v along; ruts: where across it the two lines of wear come. */
  _flag(G, q, at, p, a, b, l, skew, lie, T, ruts, lay, r) {
    const c = Math.min(0.075, (b - a) * 0.3), U = [[a, 1], [a + c, 0]]; for (const g of ruts) if (g - 0.17 > a + c && g + 0.17 < b - c) U.push([g - 0.15, 0], [g, 2], [g + 0.15, 0]); U.push([b - c, 0], [b, 1]);
    const top = [], y0 = T(...at(q, p)) + 0.028, put = (u, v, d, cav) => { const [x, z] = at(q, p + u + skew * v, v); return G.v(x, y0 * 0.5 + (T(x, z) + 0.028) * 0.5 + lie(u, v) - d, z, lay(v), cav, 0.46); };
    for (const [u, k] of U) { const e = k === 1 ? l - 0.085 - 0.05 * r() : l - 0.02 * r(), d = k === 1 ? 0.016 : k === 2 ? 0.034 : 0, cv = k === 1 ? 0.72 : k === 2 ? 0.62 : 0.94; top.push([put(u, -e, d + 0.01, cv - 0.12), put(u, -e + 0.1, d, cv), put(u, e - 0.1, d, cv), put(u, e, d + 0.01, cv - 0.12)]); }
    for (let i = 0; i + 1 < top.length; i++) for (let k = 0; k < 3; k++) G.i.push(top[i][k], top[i][k + 1], top[i + 1][k], top[i + 1][k], top[i][k + 1], top[i + 1][k + 1]);
    // its sides, down into the ground
    const rim = [...top.map((t) => t[0]), ...[...top].reverse().map((t) => t[3])], P = G.p, lo = [], hi = []; for (const o of rim) { const x = P[o * 3], y = P[o * 3 + 1], z = P[o * 3 + 2]; hi.push(G.v(x, y, z, G.s[o * 3], 0.6)); lo.push(G.v(x, y - 0.12, z, G.s[o * 3], 0.36)); }
    for (let i = 0; i < rim.length; i++) { const j = (i + 1) % rim.length; G.i.push(hi[i], hi[j], lo[i], lo[i], hi[j], lo[j]); }
  }
  _see(x, z, all) {
    if (!this.segs) this._plan();
    let built = 0;
    for (const S of this.segs) {
      const d = Math.hypot(S.x - x, S.z - z) - SEG / 2, on = d < SHOW || (S.on && d < HIDE);
      if (on && !S.mesh) { if (built && !all) continue; this._build(S); built++; }
      if (S.mesh && S.on !== on) { S.on = on; S.mesh.visible = on; }
    }
  }
  ready(x, z) { this._see(x, z, true); }
  update(dt, ctx) {
    const p = ctx.pos;
    { const near = Math.hypot(p.x - this.barAt.x, p.z - this.barAt.z) < 70; if (this.barGroup.visible !== near) this.barGroup.visible = near;
      if (near) {
        this._lift = clamp(this._lift + (this.open ? dt * 0.7 : 0), 0, 1); let k = easeInOutSine(this._lift);
        if (this._try > 0) { this._try = Math.max(0, this._try - dt * 0.9); k = 0.22 * Math.sin(Math.PI * (1 - this._try)); }
        this.bar.rotation.order = 'YXZ'; this.bar.rotation.x = -k * 1.32;
      } }
    if (p.x > 400 && this.low.land.T.full) this._see(p.x, p.z, false);
  }
}
/** The point s metres along a road's line, and its heading. */
export function along(P, s) {
  let i = 0; while (i < P.length - 2 && P[i + 1].s < s) i++;
  const a = P[i], b = P[i + 1], L = b.s - a.s || 1, t = clamp01((s - a.s) / L), h = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), y: lerp(a.y, b.y, t), ux: (b.x - a.x) / h, uz: (b.z - a.z) / h };
}
void TAU;
