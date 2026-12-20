// Brann's door (meru/plan.js DOOR): the east doorway of the caved dome the rest is in, a round-headed opening in its
// shell, shut with a wall of kiln brick laid dry, course on course, and mudded over on the spire floor's side. One
// brick there stands proud of the mud. From the spire floor: pull it, and the wall slumps and falls in on the dome's
// floor in a heap he can walk over, for good (the flag meruDoor, saved like the game's other progress flags). From
// inside the dome nothing moves it: it is set against something on the far side.
//
// The frame (dressed jambs, the arch ring, the shell's wall over it) is built here too; level.js leaves the gap in
// the dome's ring wall for it.

import * as THREE from 'three';
import { lerp, clamp01, smoothstep, makeRng, easeInQuad } from '../../core/math.js';
import { ROW, mergeSed } from '../../world/strata.js';
import { prism, rect, sweep } from '../../world/sedgen.js';
import { REST, DOOR } from '../plan.js';
import { DOOR_O as O, DOOR_P as Pp, DOOR_HW as HW } from './ground.js';

export const DOOR_FLAG = 'meruDoor';
const Y = REST.y;
/** The doorway: the wall's depth (v, outward from its inner face), where the jambs spring the arch, the bricks. */
export const DW = { v0: -0.05, v1: 0.95, spring: 1.72, ring: 0.34, crown: 1.72 + HW, top: 4.1, brick: { l: 0.29, h: 0.088, d: 0.13, joint: 0.012 }, wythes: [0.36, 0.52] };
const at = (u, v) => [DOOR.x + Pp.x * u + O.x * v, DOOR.z + Pp.z * u + O.z * v];
const yaw = DOOR.yaw;

/** The frame: jambs, the arch ring, the wall over it, a worn sill. Returns { geos, boxes: [x, z, hx, hz, yaw, y0, y1] }. */
export function doorFrame(strata) {
  const geos = [], boxes = [], vm = (DW.v0 + DW.v1) / 2, vh = (DW.v1 - DW.v0) / 2;
  for (const s of [-1, 1]) {
    const [x, z] = at(s * (HW + 0.2), vm);
    geos.push(prism(strata, { outline: rect(x, z, 0.2, vh, yaw), y0: Y - 0.6, y1: Y + DW.spring + 0.02, rowH: 0.1, amp: 0.03, erosion: 0.03, seed: 4001 + s,
      scale: (v) => 1 + 0.06 * smoothstep(0.92, 1, v), coord: (p) => (p.y - Y) * 0.6 + 2.1 }));
    boxes.push([x, z, 0.2, vh + 0.02, yaw, Y - 1, Y + DW.top]);
  }
  // the arch: a ring of dressed voussoirs, half a circle over the opening
  const R = HW + DW.ring / 2, nu = 8;
  geos.push(sweep(strata, {
    row: ROW.ARCH, nu, nv: 22, ref: new THREE.Vector3(O.x, 0, O.z), amp: 0.02, erosion: 0.02, seed: 4003, axisFree: true,
    path: (t, o) => { const a = Math.PI * (1 - t), [x, z] = at(Math.cos(a) * R, vm); o.set(x, Y + DW.spring + Math.sin(a) * R, z); },
    radius: (t, th) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(th)) / vh, 4) + Math.pow(Math.abs(Math.sin(th)) / (DW.ring / 2), 4), 0.25),
    coord: (p, i) => Math.floor(i / nu) * 0.13 + 2.0,
  }));
  // the shell's wall over it, in narrow upright courses down onto the ring's back
  const n = 9, span = HW + DW.ring + 0.05;
  for (let k = 0; k < n; k++) {
    const u0 = -span + (k / n) * 2 * span, u1 = -span + ((k + 1) / n) * 2 * span, um = (u0 + u1) / 2;
    const ext = Y + DW.spring + Math.sqrt(Math.max(0, (HW + DW.ring) ** 2 - um * um)) - 0.06;
    const [x, z] = at(um, vm);
    geos.push(prism(strata, { outline: rect(x, z, (u1 - u0) / 2 + 0.01, vh - 0.02, yaw), y0: ext, y1: Y + DW.top - 0.25 * Math.abs(Math.sin(k * 2.1)), rowH: 0.25, maxSeg: 0.5, amp: 0.03, erosion: 0.04, seed: 4010 + k,
      coord: (p) => (p.y - Y) * 0.6 + 2.1 }));
  }
  // a worn sill under it, level with the floor
  { const [x, z] = at(0, vm); geos.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, HW + 0.1, vh, yaw), y0: Y - 0.3, y1: Y + 0.015, rowH: 0.05, amp: 0.01, erosion: 0.02, seed: 4020, capCoord: (p) => Math.abs((p.x - DOOR.x) * Pp.x + (p.z - DOOR.z) * Pp.z) * 1.1 + 0.4 })); }
  return { geos, boxes };
}

/** The bricks: where each lies in the wall, and where it comes to rest in the heap. */
function layBricks() {
  const B = DW.brick, out = [], rng = makeRng(4101), step = B.l + B.joint;
  let c = 0;
  for (let y = Y + B.h / 2 + 0.005; ; y += B.h + B.joint, c++) {
    const halfW = (y - Y - DW.spring > 0 ? Math.sqrt(Math.max(0, HW * HW - (y - Y - DW.spring) ** 2)) : HW) - 0.008;
    if (halfW < B.l * 0.3) break;
    for (const [wi, v] of DW.wythes.entries()) {
      const off = ((c + wi) & 1) ? step / 2 : 0;
      for (let u0 = -HW - off; u0 < HW; u0 += step) {
        // each brick in the course, cut where it meets the jambs or the arch
        const a = Math.max(u0, -halfW), b = Math.min(u0 + B.l, halfW);
        if (b - a < 0.07) continue;
        out.push({ u: (a + b) / 2, y, v, len: b - a, c, tint: rng.range(-1, 1) });
      }
    }
  }
  // the key brick: near the middle, outer course, standing proud of the mud
  let key = null, best = 1e9;
  for (const b of out) { if (b.v !== DW.wythes[1]) continue; const d = Math.abs(b.u - 0.12) + Math.abs(b.y - Y - 1.12) * 2; if (d < best && b.len > B.l * 0.9) { best = d; key = b; } }
  key.key = true; key.v += 0.13;
  // the heap: the top of the wall goes furthest in, onto the dome's floor
  const H = (u, v) => 0.44 * Math.max(0, 1 - (u / 1.45) ** 2) * (v > 0.35 ? Math.max(0, 1 - (v - 0.35) / 0.8) : Math.max(0, 1 - (0.35 - v) / 2.0));
  for (const b of out) {
    const k = (b.y - Y) / DW.crown;
    const v = 0.5 - k * 1.85 - rng.range(0, 0.35) + (rng() < 0.12 ? rng.range(0.4, 0.8) : 0), u = b.u * 0.95 + rng.range(-0.3, 0.3);
    b.to = { u, v, y: Y + B.h / 2 + rng() * Math.max(0, H(u, v) - B.h), ry: rng.range(-0.9, 0.9), rx: rng.range(-0.35, 0.35), rz: rng.range(-0.25, 0.25) };
    b.delay = (1 - k) * 0.45 + rng.range(0, 0.18);
  }
  return out;
}

/** The heap's colliders, once the wall is down: two ramps meeting over the threshold, low enough to walk over. */
export function heapRamps() {
  const top = Y + 0.42, inner = { v: -0.75, hz: 1.1 }, outer = { v: 0.75, hz: 0.4 };
  const [ix, iz] = at(0, inner.v), [ox, oz] = at(0, outer.v);
  return [
    { x: ix, z: iz, hx: 1.3, hz: inner.hz, yaw: Math.atan2(-O.x, -O.z), y0: Y - 0.5, y1: top, yEnd: Y + 0.02, walkable: true, climbable: false },
    { x: ox, z: oz, hx: 1.2, hz: outer.hz, yaw, y0: Y - 0.5, y1: top, yEnd: Y + 0.04, walkable: true, climbable: false },
  ];
}

export class BrannsDoor {
  constructor(strata, mats, C, group) {
    this.group = group; this.C = C; this.open = false; this.t = -1; this._v = new THREE.Vector3();
    const frame = doorFrame(strata);
    const fm = new THREE.Mesh(mergeSed(frame.geos), mats.arch); fm.name = 'meru-door-frame'; fm.castShadow = true; fm.receiveShadow = true; group.add(fm);
    for (const [x, z, hx, hz, yw, y0, y1] of frame.boxes) C.addBox({ x, z, hx, hz, yaw: yw, y0, y1, walkable: false, tag: 'meru' });
    // the bricks: one instanced box each, kiln-red, no two quite alike
    const B = DW.brick;
    this.bricks = layBricks();
    const g = new THREE.BoxGeometry(1, B.h, B.d);
    const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.93 });
    const im = new THREE.InstancedMesh(g, mat, this.bricks.length); im.name = 'meru-door-bricks'; im.castShadow = true; im.receiveShadow = true;
    const c = new THREE.Color();
    this.bricks.forEach((b, i) => { c.set(b.key ? '#b0694a' : '#97553a').offsetHSL(b.tint * 0.012, b.tint * 0.04, b.tint * 0.045); im.setColorAt(i, c); });
    group.add(im); this.im = im;
    // the mud over the spire side: a skin over the opening, broken round the key brick
    {
      const s = new THREE.Shape(), r = HW + 0.03, n = 18, rng = makeRng(4201), jit = () => rng.range(-0.025, 0.025);
      s.moveTo(-r, 0); s.lineTo(-r + jit(), DW.spring);
      for (let k = 1; k < n; k++) { const a = Math.PI * (1 - k / n); s.lineTo(Math.cos(a) * r + jit(), DW.spring + Math.sin(a) * r + jit()); }
      s.lineTo(r, DW.spring); s.lineTo(r, 0); s.lineTo(-r, 0);
      const key = this.bricks.find((b) => b.key), hole = new THREE.Path(), hr = 0.012;
      hole.moveTo(key.u - key.len / 2 - hr - 0.02, key.y - Y - B.h / 2 - hr); hole.lineTo(key.u + key.len / 2 + hr, key.y - Y - B.h / 2 - hr - 0.01);
      hole.lineTo(key.u + key.len / 2 + hr + 0.015, key.y - Y + B.h / 2 + hr); hole.lineTo(key.u - key.len / 2 - hr, key.y - Y + B.h / 2 + hr + 0.012); hole.lineTo(key.u - key.len / 2 - hr - 0.02, key.y - Y - B.h / 2 - hr);
      s.holes.push(hole);
      const sg = new THREE.ShapeGeometry(s, 4);
      const vOut = DW.wythes[1] + B.d / 2 + 0.018, P = sg.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const u = P.getX(i), y = P.getY(i), [x, z] = at(u, vOut + 0.006 * Math.sin(u * 17 + y * 11));
        P.setXYZ(i, x, Y + y, z);
      }
      sg.computeVertexNormals();
      // (face it out toward the spire floor)
      { const nr = sg.attributes.normal; if (nr.getX(0) * O.x + nr.getZ(0) * O.z < 0) { sg.index.array.reverse(); sg.computeVertexNormals(); } }
      this.mud = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: '#82654a', roughness: 1, transparent: true, opacity: 1 }));
      this.mud.name = 'meru-door-mud'; this.mud.receiveShadow = true; group.add(this.mud);
    }
    this._place(0);
    // shut: a wall across the doorway. Down: the heap's two ramps, to walk over
    this.shape = C.addBox({ x: at(0, 0.45)[0], z: at(0, 0.45)[1], hx: HW + 0.1, hz: 0.22, yaw, y0: Y - 1, y1: Y + DW.crown + 0.3, walkable: false, tag: 'meru-door' });
    this.ramps = heapRamps().map((o) => { const s = C.addBox({ ...o, tag: 'meru-door' }); s.solid = false; s.walkable = false; return s; });
  }

  /** Where the bricks are: k 0 the wall standing .. each brick's own fall, by time t since the pull. */
  _place(t) {
    const M = this._m || (this._m = new THREE.Matrix4()), Q = this._q || (this._q = new THREE.Quaternion()), E = this._e || (this._e = new THREE.Euler()), S = this._s || (this._s = new THREE.Vector3()), V = this._v;
    this.bricks.forEach((b, i) => {
      // the key brick comes straight out first
      let k = t < 0 ? 0 : clamp01((t - 0.35 - b.delay) / 0.55);
      if (b.key) k = t < 0 ? 0 : clamp01((t - 0.1) / 0.5);
      const e = easeInQuad(k), to = b.to;
      let u = lerp(b.u, to.u, e), v = lerp(b.v, to.v, e), y = lerp(b.y, to.y, e);
      // toppling in: up and over a little before it drops
      y += Math.sin(k * Math.PI) * 0.18 * (b.y - Y) / DW.crown;
      if (b.key) { v = lerp(b.v, b.v + 0.9, Math.min(1, k * 1.6)); y = lerp(b.y, Y + 0.05, smoothstep(0.4, 1, k)); u = b.u + 0.15 * k; }
      const [x, z] = at(u, v);
      E.set(to.rx * e + (b.key ? 0 : -1.2 * Math.sin(k * Math.PI) * (b.y - Y) / DW.crown), yaw + to.ry * e, to.rz * e, 'YXZ');
      Q.setFromEuler(E); S.set(b.len, 1, 1); V.set(x, y, z);
      M.compose(V, Q, S); this.im.setMatrixAt(i, M);
    });
    this.im.instanceMatrix.needsUpdate = true;
  }

  /** Down for good: the heap where it fell, walked over. */
  setOpen() { this.open = true; this.t = -1; this._place(99); this.mud.visible = false; this._shapeOpen(); }
  _shapeOpen() { const s = this.shape; s.solid = false; s.walkable = false; s.blocksCamera = false; for (const r of this.ramps) { r.solid = true; r.walkable = true; } }
  pull() { if (this.open) return false; this.open = true; this.t = 0; this._done = false; return true; }

  /** Returns 'slump' the frame the wall goes, 'down' the frame it has all landed, else null. */
  update(dt) {
    if (this.t < 0) return null;
    const t0 = this.t; this.t += dt; const t = this.t;
    this._place(t);
    this.mud.material.opacity = 1 - smoothstep(0.35, 0.9, t);
    if (t > 0.9) this.mud.visible = false;
    let ev = null;
    if (t0 < 0.4 && t >= 0.4) ev = 'slump';
    if (t >= 1.5) { this._shapeOpen(); this.t = -1; ev = 'down'; }
    return ev;
  }
}

