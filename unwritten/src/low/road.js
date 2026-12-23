// The Makers' roads across the Low Country: beds of flags, sand over them in drifts, a squared marker post every so
// often, leaning or broken off; and the bar across the way in, on the road round the Clay Pits' north side.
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
    const { strata, mats, collision: C } = this.world, r = makeRng(S.seed), T = (x, z) => this.low.land.groundAt(x, z), floor = [], stone = [], hw = S.R.hw, main = hw > 2;
    // the flags: courses across the road, laid broken-jointed, whole patches of them gone under the sand
    for (let s = S.s0; s < S.s1; s += 0.92) {
      const q = along(S.P, s), kept = noise2(q.x * 0.11 + 3, q.z * 0.11 - 8);
      if (kept < (main ? 0.36 : 0.48)) continue;
      const n = Math.max(2, Math.round(hw * 2 / 0.95)), sh = (Math.round(s / 0.92) & 1) * 0.45;
      for (let i = 0; i < n; i++) {
        const p = -hw + (i + 0.5) * (2 * hw / n) + sh - 0.22; if (Math.abs(p) > hw || r() < 0.12 + 0.75 * smoothstep(0.56, 0.36, kept)) continue;
        const x = q.x + q.uz * p, z = q.z - q.ux * p, y = T(x, z), sunk = r.range(-0.02, 0.05), w = hw / n * r.range(0.8, 0.96), l = r.range(0.36, 0.44);
        floor.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, w, l, Math.atan2(q.ux, q.uz) + r.range(-0.06, 0.06)), y0: y - 0.1, y1: y + 0.03 + sunk, rowH: 0.2, maxSeg: 1.2, amp: 0.008, erosion: 0.02, seed: S.seed + i, chamfer: 0.03, coord: (v) => v.y * 3 + s * 0.31 + i, capCoord: (v) => (v.x * q.ux + v.z * q.uz) * 0.35 + s * 0.31 + i * 2.7 }));
      }
    }
    if (S.i % 1 === 0) {
      const sd = S.i % 2 ? 1 : -1, q = along(S.P, (S.s0 + S.s1) / 2), x = q.x + q.uz * sd * (hw + 1.1), z = q.z - q.ux * sd * (hw + 1.1), y = T(x, z), broke = r() < 0.3, h = broke ? r.range(0.4, 0.9) : r.range(1.9, 2.4), R0 = main ? 0.3 : 0.24;
      const lx = broke ? 0 : r.range(-0.07, 0.07), lz = broke ? 0 : r.range(-0.07, 0.07);
      stone.push(butte(strata, { row: ROW.ARCH, x, z, y0: y - 0.8, height: h + 0.8, radius: R0, yaw: Math.atan2(q.ux, q.uz), seed: S.seed + 9, rowH: 0.12, segs: 10, amp: 0.024, erosion: broke ? 0.08 : 0.04, fracture: broke ? 0.2 : 0.06, lobes: 0, leanX: lx, leanZ: lz, profile: [[0, 1.12], [0.86, 1.0], [0.9, 1.12], [1, 0.9]], coord: (p) => p.y * 0.55 + S.i, minBed: 0.03, fullH: true }));
      C.addCylinder({ x: x + lx * h * 0.5, z: z + lz * h * 0.5, r: R0 + 0.04, y0: y - 1, y1: y + h, climbable: false, walkable: false, tag: 'low-post' });
    }
    const g = S.mesh = new THREE.Group(); g.name = 'low-road'; this.group.add(g);
    if (floor.length) { const m = new THREE.Mesh(mergeSed(floor), mats.floor); m.receiveShadow = true; g.add(m); }
    if (stone.length) { const m = new THREE.Mesh(mergeSed(stone), mats.arch); m.castShadow = m.receiveShadow = true; g.add(m); }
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
