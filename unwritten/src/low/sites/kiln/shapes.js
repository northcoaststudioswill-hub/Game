// The kiln's own colliders. A chamber is an oval hall under a back he can walk over, and the game's shapes
// (physics/colliders.js) are boxes and round things; these are the same kind of shape, answering the same questions
// (sd, top), for ovals: a wall with doors in it, a chamber's back, a floor cut to an oval.

import { CylinderShape } from '../../../physics/colliders.js';
import { clamp01 } from '../../../core/math.js';
import { UX, UZ, wx, wz, profH } from './plan.js';

const _g = { s: 0, p: 0 };
/** Signed distance from the oval a, b round 0 at (s, p), its gradient in _g. */
function ell(s, p, a, b) {
  const k0 = Math.hypot(s / a, p / b), k1 = Math.hypot(s / (a * a), p / (b * b));
  if (k1 < 1e-7) { _g.s = 1; _g.p = 0; return -Math.min(a, b); }
  const gs = s / (a * a) / k1, gp = p / (b * b) / k1; _g.s = gs; _g.p = gp;
  return k0 < 0.4 ? (k0 - 1) * Math.min(a, b) : k0 * (k0 - 1) / k1;
}
class Local extends CylinderShape {
  constructor(o) { super({ ...o, x: wx(o.s, o.p || 0), z: wz(o.s, o.p || 0), r: o.r }); this.ls = o.s; this.lp = o.p || 0; }
  out(gs, gp) { this.gx = gs * UX - gp * UZ; this.gz = gs * UZ + gp * UX; }
  sd(x, z) { const dx = x - this.x, dz = z - this.z; return this.local(dx * UX + dz * UZ, -dx * UZ + dz * UX); }
}

/** A chamber's wall: the oval ring between C's outside line and `t` in from it, y0 to y1, with gaps: [{ th, w }]. */
export class OvalWall extends Local {
  constructor(C, y0, y1, gaps = [], o = {}) {
    super({ s: C.s, r: Math.max(C.a, C.b), y0, y1, walkable: false, climbable: false, ...o });
    this.a = C.a; this.b = C.b; this.t = o.t || C.t;
    // each gap as a slot out from the middle: its direction and half width
    this.gaps = gaps.map((g) => { const ds = Math.cos(g.th) * C.a, dp = Math.sin(g.th) * C.b, l = Math.hypot(ds, dp); return { s: ds / l, p: dp / l, h: g.w / 2 }; });
  }
  local(s, p) {
    const o = ell(s, p, this.a, this.b), os = _g.s, op = _g.p, i = -ell(s, p, this.a - this.t, this.b - this.t), is = -_g.s, ip = -_g.p;
    let d = o, gs = os, gp = op; if (i > o) { d = i; gs = is; gp = ip; }
    for (const g of this.gaps) {
      const along = s * g.s + p * g.p; if (along < 0) continue;
      const side = -s * g.p + p * g.s, e = g.h - Math.abs(side);           // metres clear of the jamb, inside the slot
      if (e > d) { d = e; const k = side < 0 ? 1 : -1; gs = -g.p * k; gp = g.s * k; }   // (pushed to the slot's middle)
    }
    this.out(gs, gp); return d;
  }
}

/** A flat oval: a floor (cut: [{ s: 1 | -1, at }] keeps only the side of s = at (from its middle) it points away from). */
export class OvalFloor extends Local {
  constructor(C, y0, y1, o = {}) { super({ s: C.s, r: Math.max(C.a, C.b), y0, y1, ...o }); this.a = C.a - (o.in || 0); this.b = C.b - (o.in || 0); this.cut = o.cut || null; }
  local(s, p) {
    let d = ell(s, p, this.a, this.b), gs = _g.s, gp = _g.p;
    if (this.cut) for (const c of this.cut) { const e = c.s * (s - c.at); if (e > d) { d = e; gs = c.s; gp = 0; } }
    this.out(gs, gp); return d;
  }
}

/** A chamber's back: he walks over it. (Its y0 is as low as his head cannot reach from the floor: anything that gets
 *  under its low edge from outside is put out again, not let in.) It keeps him off its low end (the west, toward the chamber below) unless he
 *  comes from above: `mind(y, s, p)` every frame. cut as OvalFloor; side: { p: 1 | -1, at }; hole: 0..1 of the oval, open. */
export class Back extends Local {
  constructor(C, o = {}) {
    super({ s: C.s, r: Math.max(C.a, C.b), y0: C.f + C.H * 0.62, y1: C.f + C.H, climbable: false, ...o });
    this.C = C; this.a = C.a * 0.97; this.b = C.b * 0.97; this.cut = o.cut || null; this.side = o.side || null; this.hole = o.hole || 0;
    this.shut = o.shut === false ? -1e9 : -C.a * 0.77; this.west = this.shut;
  }
  local(s, p) {
    let d = ell(s, p, this.a, this.b), gs = _g.s, gp = _g.p;
    const w = this.west - s; if (w > d) { d = w; gs = -1; gp = 0; }
    if (this.cut) for (const c of this.cut) { const e = c.s * (s - c.at); if (e > d) { d = e; gs = c.s; gp = 0; } }
    if (this.side) { const c = this.side, e = c.p * (p - c.at); if (e > d) { d = e; gs = 0; gp = c.p; } }
    if (this.hole) { const e = -ell(s, p, this.C.a * this.hole, this.C.b * this.hole); if (e > d) { d = e; gs = -_g.s; gp = -_g.p; } }
    this.out(gs, gp); return d;
  }
  top(x, z) {
    const dx = x - this.x, dz = z - this.z, s = dx * UX + dz * UZ, p = -dx * UZ + dz * UX, C = this.C;
    return C.f + C.H * profH(clamp01(Math.hypot(s / C.a, p / C.b)));
  }
  /** The top answers the highest point for y1; he is over the low end only when he came down from above. */
  mind(pos) {
    const C = this.C; if (this.shut < -1e8) return;
    if (pos.y > C.f + C.H * 0.6) this.west = -1e9;
    else if (this.west < -1e8) { const w = this.west; this.west = -1e9; const d = this.sd(pos.x, pos.z); this.west = d > 0.45 ? this.shut : w; }
  }
}
