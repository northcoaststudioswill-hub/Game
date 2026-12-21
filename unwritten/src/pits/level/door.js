// The stair's board (pits/plan.js DOOR): at the stair's foot, on its landing, two dressed posts of the Makers' stone
// with a beam across their heads, and between them, standing in grooves, a slab of fired clay as tall as the beam:
// a sluice board, dropped across the stair's foot. A clay peg is driven through the post on the floor's side, across
// the board's edge, and holds it up. From the floor: knock the peg out, and the board goes down into its slot in the
// landing, grinding, until its top lies level with the clay; for good (the flag pitsStair, saved like the game's
// other progress flags). From the stair nothing moves it: it is held from the far side.

import * as THREE from 'three';
import { lerp, clamp01, smoothstep, easeInQuad, easeOutCubic } from '../../core/math.js';
import { ROW, mergeSed } from '../../world/strata.js';
import { prism, rect, sweep } from '../../world/sedgen.js';
import { FLOOR } from '../plan.js';
import { ST, SU, SV, stairXZ } from './field.js';

export const DOOR_FLAG = 'pitsStair';
const Y = FLOOR.y, A = ST.doorA, YAW = Math.atan2(-SV.z, SV.x);   // (rect's local x runs across the stair, its z along it)
/** The board and its frame: half width of the board (into the posts' grooves), its height, the posts, the beam. */
export const DW = { hw: ST.hw + 0.16, top: 3.78, t: 0.09, post: { p0: ST.hw, p1: ST.hw + 0.52, a: 0.3, h: 4.32 }, beam: { y0: 3.8, y1: 4.32, a: 0.27 }, sink: 3.77 };
const at = (a, p) => stairXZ(a, p);

/** The posts and the beam: { geos, boxes: [x, z, hx, hz, yaw, y0, y1] }. */
function frame(strata) {
  const geos = [], boxes = [], Pt = DW.post;
  for (const s of [-1, 1]) {
    const pm = s * (Pt.p0 + Pt.p1) / 2, hw = (Pt.p1 - Pt.p0) / 2, [x, z] = at(A, pm);
    geos.push(prism(strata, { row: ROW.ARCH, outline: rect(x, z, hw, Pt.a, YAW), y0: Y - 0.6, y1: Y + Pt.h, rowH: 0.12, maxSeg: 0.3, amp: 0.025, erosion: 0.03, fracture: 0.05, seed: 6001 + s,
      scale: (v) => 1 - 0.03 * smoothstep(0.9, 1, v), coord: (p) => (p.y - Y) * 0.55 + 1.7 }));
    boxes.push([x, z, hw + 0.02, Pt.a + 0.02, YAW, Y - 1, Y + Pt.h]);
  }
  { const [x, z] = at(A, 0), B = DW.beam;
    geos.push(prism(strata, { row: ROW.ARCH, outline: rect(x, z, Pt.p1 + 0.12, B.a, YAW), y0: Y + B.y0, y1: Y + B.y1, rowH: 0.1, maxSeg: 0.35, amp: 0.02, erosion: 0.03, seed: 6004,
      coord: (p) => (p.y - Y) * 0.55 + 1.7 }));
    boxes.push([x, z, Pt.p1 + 0.12, B.a, YAW, Y + B.y0, Y + B.y1]); }
  // a worn sill across the landing, the slot's lips
  { const [x, z] = at(A, 0);
    geos.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, Pt.p0, 0.32, YAW), y0: Y - 0.3, y1: Y + 0.012, rowH: 0.05, amp: 0.008, erosion: 0.02, seed: 6005,
      capCoord: (p) => Math.abs((p.x - x) * SV.x + (p.z - z) * SV.z) * 1.2 + 0.5 })); }
  return { geos, boxes };
}

/** The board itself (fired clay, in its own mesh: it moves): standing, its foot at the landing. */
function boardGeometry(strata) {
  const [x, z] = at(A, 0);
  return prism(strata, { row: ROW.ARCH, outline: rect(x, z, DW.hw, DW.t, YAW), y0: Y - 0.02, y1: Y + DW.top, rowH: 0.09, maxSeg: 0.3, amp: 0.012, erosion: 0.025, fracture: 0, seed: 6010,
    coord: (p) => (p.y - Y) * 0.9 + 6.1 + 0.08 * Math.sin((p.x * SV.x + p.z * SV.z) * 3.1) });
}
/** The peg: a short round of fired clay through the post on the floor's side, across the board's edge. */
const PEG = { p: -(ST.hw + 0.02), y: 1.08, len: 0.44, r: 0.075 };
function pegGeometry(strata) {
  const [x0, z0] = at(A - DW.t - 0.05, PEG.p), [x1, z1] = at(A - DW.t - 0.05 - PEG.len, PEG.p);
  return sweep(strata, { row: ROW.ARCH, nu: 8, nv: 3, ref: new THREE.Vector3(0, 1, 0), amp: 0.005, erosion: 0.01, seed: 6020,
    path: (t, o) => o.set(lerp(x0, x1, t), Y + PEG.y, lerp(z0, z1, t)), radius: (t) => PEG.r * (t > 0.85 ? 1.25 : 1), coord: (p, i) => 6.4 + (i % 8) * 0.01 });
}

export class StairBoard {
  /** strata, mats, C (collision), parent (THREE group): builds it standing. frameGeos are handed back to be merged. */
  constructor(strata, mats, C, parent) {
    const f = frame(strata);
    this.frameGeos = f.geos;
    for (const [x, z, hx, hz, yaw, y0, y1] of f.boxes) C.addBox({ x, z, hx, hz, yaw, y0, y1, walkable: false, climbable: false, tag: 'pits-door' });
    const [x, z] = at(A, 0);
    this.shape = C.addBox({ x, z, hx: DW.hw, hz: 0.16, yaw: YAW, y0: Y - 1, y1: Y + DW.beam.y0 + 0.05, walkable: false, climbable: false, tag: 'pits-door' });
    this.board = new THREE.Mesh(boardGeometry(strata), mats.arch); this.board.name = 'pits-board'; this.board.castShadow = true; this.board.receiveShadow = true;
    this.peg = new THREE.Mesh(pegGeometry(strata), mats.arch); this.peg.name = 'pits-peg'; this.peg.castShadow = false;
    parent.add(this.board, this.peg);
    // (the peg flies out along the stair, down toward the floor)
    this.pegOut = new THREE.Vector3(-SU.x, 0, -SU.z);
    this.t = -1; this.open = false;
  }
  /** Where the peg's head is (what he strikes). */
  pegHead() { const [x, z] = at(A - DW.t - 0.05 - PEG.len, PEG.p); return new THREE.Vector3(x, Y + PEG.y, z); }
  _shapeOpen() { const s = this.shape; s.solid = false; s.walkable = false; s.blocksCamera = false; }
  /** Starts it going: the peg out, then the board down. */
  knock() { if (this.open) return; this.open = true; this.t = 0; this._shapeOpen(); }
  /** Already down (a saved game): in its slot, the peg on the floor, nothing moving. */
  setOpen() { this.open = true; this.t = -1; this._shapeOpen(); this.board.position.y = -DW.sink; this._pegRest(); }
  _pegRest() { this.peg.position.set(this.pegOut.x * 1.2, -PEG.y + 0.08, this.pegOut.z * 1.2); }
  /** Advances it; returns 'down' the moment the board is home, 'peg' when the peg lands. */
  update(dt) {
    if (this.t < 0) return null;
    const t0 = this.t; this.t += dt; const t = this.t;
    let ev = null;
    // the peg: out of its hole, a short arc to the floor
    { const u = clamp01(t / 0.55), k = easeOutCubic(u);
      this.peg.position.set(this.pegOut.x * 1.2 * k, -PEG.y * easeInQuad(u) + 0.08 * u, this.pegOut.z * 1.2 * k);
      if (t0 < 0.55 && t >= 0.55) ev = 'peg'; }
    // the board: a moment's hold, a jolt, then down into its slot, slowing as the clay takes it
    const d0 = 0.45, d1 = 2.4;
    if (t > d0) {
      const u = clamp01((t - d0) / d1);
      this.board.position.y = -DW.sink * (u < 0.12 ? 0.04 * smoothstep(0, 0.12, u) : lerp(0.04, 1, easeOutCubic((u - 0.12) / 0.88)));
    }
    if (t0 < d0 + d1 && t >= d0 + d1) { this.board.position.y = -DW.sink; ev = 'down'; this.t = -1; }
    return ev;
  }
}

export { mergeSed };
