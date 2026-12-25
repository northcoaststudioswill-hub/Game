/**
 * One floor of the Great Regulator: a tall square room (rooms/room.js) with things to stand on at any height. Ledges stay
 * where they are; pieces are moved by the hall's own machine (halls.js), and take her along. Both are `routes.stopped` to the
 * mover, which knows how to leap at them, catch their edges and stand on them whatever they do.
 *
 * Everything in here is still. What is wound gets its colour back for as long as it runs (`warm`, still/glsl.js).
 */
import * as THREE from 'three';
import { Room } from '../rooms/room.js';
import * as P from '../rooms/parts.js';
import { Kit, F, tint } from '../city/kit.js';
import { FIXED_ID } from '../city/lens.js';
import { drawClimb } from '../move/routes.js';

export const PI = Math.PI, S = 6, H = 12.4, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (t) => t * t * (3 - 2 * t);
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ZERO = V();
const BRICK = '#8f7a68', PALE = '#a79a86', WOOD = tint(F.wood, '#7d6046'), DARK = tint(F.wood, '#4d3a2b', { r: 0.8 });
/** The south windows: [across, up, wide, high]. */
export const WIN = [[-3.4, 1.5, 1.6, 3.4], [3.4, 1.5, 1.6, 3.4], [-3.4, 7.2, 1.6, 3.4], [3.4, 7.2, 1.6, 3.4]];

export class Hall extends Room {
  /** def: { id, name, n (which floor, from 0), up (metres over the street, for the view), windows } */
  constructor(T, def) {
    const D = T.kiosk; super(T.G, { X: S, Z: S, x0: -S + 0.35, x1: S - 0.35, z0: -S + 0.35, z1: S - 0.35, top: H - 0.35, camDist: 5.8, z: 1400 + 200 * def.n, seed: 71 + def.n,
      planes: [['n', 0, 0, 1, S, 0.1, 0], ['s', 0, 0, -1, S, 0.1, 0], ['w', 1, 0, 0, S, 0.1, 0], ['e', -1, 0, 0, S, 0.1, 0]] /* the lens stays in */, door: { x: 0, side: 's', look: { style: 'plank', c: '#5a5148' } }, house: D, ...def });
    this.space.inner = this.space.p(def.n < 2 ? 1.3 : 0, 3.4); // (not in front of what there is to see)
    this.T = T; this.hall = true; this.n = def.n; this.ledges = []; this.pieces = []; this.winders = []; this.climbs = []; this.bars = []; this.run = 0; this.warm = 0; this.faders = 0; this.heat = V(0, 4, 0); this.space.climb = true;
    this.view = { at: [0, def.up || 8, 7], up: def.up || 8, wide: 1.4, every: 90, tilt: -0.28 };
    this.draw((k) => this._shell(k)); this.draw((k) => this.build(k)); this.finish();
    if (def.windows !== false) this.onWall('s', T.G.rooms.view.panes(this.space, WIN, S + 0.17));
    this.group.updateMatrixWorld(true);
  }
  /** World from the room's own numbers. */
  w(x, y, z) { return V(this.space.o.x + x, y, this.space.o.z + z); }

  /* ------------------------------------------------------------ what doesn't move */

  _shell(k) {
    P.floor(k, S, S, F.plank, '#6e5a48');
    const holes = this.def.windows === false ? [] : WIN.map(([x, y, w, h]) => ({ x: -x, y, w, h, d: 0.2 })), low = this.n === 0 ? [{ x: 0, y: 0, w: 1.1, h: 2.35, d: 0 }] : [];
    for (const side of ['n', 's', 'w', 'e']) P.onWall(k, side, S, S, () => {
      P.plaster(k, S, H, side === 's' ? [...low, ...holes] : [], { c: BRICK, dado: 0, fin: F.brick });
      k.with({ cast: false }, () => {
        k.use(tint(F.stone, PALE)); for (const x of [-S + 0.25, S - 0.25]) k.box(x, H / 2, 0.1, 0.5, H, 0.2, 'flr'); // the corners, and a course at every stage
        for (const y of [0.18, 5.9, H - 0.3]) k.rbox(0, y, 0.09, S * 2, 0.36, 0.2, 0.03);
        k.use(F.iron); for (const x of [-2, 2]) for (const y of [3.2, 9.2]) if (side !== 's') { k.at(x, y, 0.03, 0, () => { k.rbox(0, 0, 0, 0.62, 0.09, 0.05, 0.01); k.rbox(0, 0, 0, 0.09, 0.62, 0.05, 0.01); }, 0, PI / 4); }
      });
      if (side === 's') { if (this.n === 0) P.lobby(k, 2.35, '#4d443b'); for (const [x, y, w, h] of this.def.windows === false ? [] : WIN) P.windowFrame(k, -x, y, w, h, [2, 5], '#8d8473', { sill: 0.3 }); }
    });
    // what a clock keeps against its walls: dead wheels, the winders' tallies, oil, rope
    k.with({ cast: false }, () => { const r = k.rng, put = (side, x, y, fn) => P.onWall(k, side, S, S, () => k.at(x, y, 0.14, 0, () => fn(k)));
      for (const [side, x, y, R, n, f] of [['w', 2.6, 9.3, 1.5, 34, F.oldbrass], ['w', 0.55, 10.4, 0.7, 16, F.iron], ['e', -3.6, 9.6, 1.2, 28, F.gun], ['e', -1.9, 10.5, 0.62, 15, F.oldbrass], ['n', 4.4, 10.3, 0.95, 22, F.gun]]) if ((n + this.n) % 3) put(side, x, y, () => { k.use(f); k.gear(R, n, 0.12, { spokes: 5 }); });
      for (const [side, x] of [['e', 4.4], ['w', -4.6], ['n', -4.9]]) put(side, x + r.range(-0.2, 0.2), 0, () => { k.use(tint(F.wood, '#6d5641')); k.rbox(0, 1.45, 0.0, 1.3, 0.05, 0.3, 0.01, true); k.use(F.iron); for (const q of [-0.5, 0.5]) k.rbox(q, 1.34, 0, 0.04, 0.18, 0.24, 0.006); for (let i = 0; i < 4; i++) { k.use(tint(i % 2 ? F.copper : F.steel, i % 2 ? '#9a6a48' : '#8b8f92')); const w = r.range(0.05, 0.09), h = r.range(0.14, 0.26); k.at(-0.45 + i * 0.3, 1.48, 0.02, 0, () => k.lathe([[w, 0], [w, h * 0.7], [w * 0.35, h * 0.85], [w * 0.35, h], [0, h]], 12)); } });
      for (const [side, x] of [['w', -1.2], ['e', 1.4]]) put(side, x, 1.75, () => { k.use(tint(F.paint, '#2c3431', { r: 0.9 })); k.rbox(0, 0, -0.06, 1.5, 1.0, 0.04, 0.01); k.use(tint(F.paint, '#d8d2c2', { r: 1 })); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if (r.next() < 0.8) k.at(-0.6 + i * 0.15, 0.33 - j * 0.22, -0.035, 0, () => k.box(0, 0, 0, 0.014, 0.13, 0.004, 'f'), 0, i % 5 === 4 ? 1.0 : r.range(-0.1, 0.1)); });
      k.use(tint(F.cloth, '#8d7a58')); for (const [x, z] of [[-5.5, 5.2], [5.4, 5.3]]) for (let i = 0; i < 5; i++) k.at(x, 0.05 + i * 0.075, z, i, () => k.ring(0.32 - (i % 2) * 0.03, 0.042, 18, 6), PI / 2);
    });
    // overhead: joists, and the way up
    P.ceiling(k, S, S, H, '#6b5d4e'); P.beams(k, S, S, H, 7, { c: '#4a3a2d', w: 0.26, h: 0.34 });
  }
  /** A floor of boards at height y, on brackets: [x0, z0, x1, z1]. */
  ledge(k, x0, z0, x1, z1, y, { rail = null, legs = true } = {}) {
    const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    k.with({ prop: FIXED_ID }, () => k.at(x, y, z, 0, () => {
      k.use(WOOD); const long = w > d, n = Math.max(2, Math.round((long ? d : w) / 0.36)); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * (long ? d : w), c = i % 2 ? '#7d6046' : '#87694d'; k.use(tint(F.wood, c)); if (long) k.rbox(0, -0.05, t, w, 0.1, d / n - 0.015, 0.012, true); else k.rbox(t, -0.05, 0, w / n - 0.015, 0.1, d, 0.012, true); }
      k.use(DARK); for (const s of [-1, 1]) { if (long) k.rbox(0, -0.18, s * (d / 2 - 0.1), w, 0.17, 0.14, 0.015); else k.rbox(s * (w / 2 - 0.1), -0.18, 0, 0.14, 0.17, d, 0.015); }
      if (legs) { k.use(F.iron); const m = Math.max(1, Math.round((long ? w : d) / 2.2)); for (let i = 0; i <= m; i++) { const t = (i / m - 0.5) * ((long ? w : d) - 0.4); k.at(long ? t : 0, -0.26, long ? 0 : t, 0, () => { const out = long ? [0, 0, Math.sign(z || 1) * d / 2] : [Math.sign(x || 1) * w / 2, 0, 0], from = long ? [0, 0, -Math.sign(z || 1) * (d / 2 - 0.15)] : [-Math.sign(x || 1) * (w / 2 - 0.15), 0, 0]; k.tube([from, [out[0], -0.9, out[2]]], 0.035, 6); }); } }
      if (rail) { k.use(F.iron); for (const [a, b] of rail) { const p = [a[0] - x, 0, a[1] - z], q = [b[0] - x, 0, b[1] - z], L = Math.hypot(q[0] - p[0], q[2] - p[2]), c = Math.max(1, Math.round(L / 1.1)); for (const h of [0.5, 0.95]) k.tube([[p[0], h, p[2]], [q[0], h, q[2]]], 0.022, 6); for (let i = 0; i <= c; i++) { const t = i / c, u = p[0] + (q[0] - p[0]) * t, v = p[2] + (q[2] - p[2]) * t; k.tube([[u, 0, v], [u, 0.97, v]], 0.022, 6); } } }
    }));
    return this._stand(x, y, z, w / 2, d / 2);
  }
  /** Something to stand on, as the mover asks for it. */
  _stand(x, y, z, hw, hd, there = null) {
    const o = { id: `${this.id}:${this.ledges.length}`, pos: this.w(x, y, z), half: { x: hw, y: 0, z: hd }, yaw: 0, taken: () => this.T.hall === this && (!there || there()), wake: () => {} }; this.ledges.push(o); return o;
  }
  /** A ladder up a wall, from (x, y0, z); yaw: which way she faces on it. */
  ladder(k, x, z, y0, y1, yaw) {
    const c = { id: `${this.id}:up`, kind: 'ladder', pts: [this.w(x, y0, z), this.w(x, y1, z)], yaw }, o = this.space.o; this.climbs.push(c); k.at(-o.x, 0, -o.z, 0, () => drawClimb(k, c)); this.trap(k, x - Math.sin(yaw) * 0.4, z - Math.cos(yaw) * 0.4); }
  /** The hole in the ceiling: light falls through it. */
  trap(k, x, z) { k.with({ chunk: 'top', cast: false }, () => { k.use(F.iron); k.at(x, H - 0.36, z, 0, () => { for (const s of [-1, 1]) { k.rbox(s * 0.62, 0, 0, 0.12, 0.16, 1.4, 0.02, true); k.rbox(0, 0, s * 0.62, 1.4, 0.16, 0.12, 0.02, true); } }); k.use(tint(F.paint, '#fff3d8')); k.with({ lit: 255, glow: P.LAMP }, () => k.box(x, H - 0.3, z, 1.14, 0.02, 1.14, 'b')); }); this.hole = [x, z]; }
  /** Where a key goes in: a square of brass in an iron post. */
  winder(k, x, y, z, yaw, o = {}) {
    k.with({ prop: FIXED_ID }, () => k.at(x, y, z, yaw, () => {
      k.use(F.iron); k.lathe([[0.24, 0], [0.22, 0.06], [0.1, 0.12], [0.085, 0.86], [0.16, 0.94], [0.16, 1.02], [0, 1.02]], 14); k.at(0, 0.98, 0.0, 0, () => { k.use(F.oldbrass); k.lathe([[0.2, -0.05], [0.24, 0], [0.2, 0.05], [0.09, 0.07], [0.09, 0.16], [0, 0.16]], 20); k.use(F.brass); k.rbox(0, 0.2, 0, 0.075, 0.12, 0.075, 0.008, true); }, PI / 2 - 0.5);
    })); const w = { pos: this.w(x, y, z), ...o }; this.winders.push(w); return w;
  }

  /* ------------------------------------------------------------ what does */

  /** A part of the machine, drawn round its own middle; hw, hd: how much of its top she can stand on (its origin is that top). */
  piece(fn, hw = 0, hd = 0, there = null, body = null) { // body: [r, below, above]: what of it can come between the lens and her, and then fades like a lamp post (World.updateFades)
    const W = this.G.world, id = (body && this.T.fades[this.faders++]) || 0, k = new Kit(), g = new THREE.Group(); k.rng = this.space.rng; k.chunk = 'p'; k.glow = P.LAMP; k.cast = true; k.prop = id; fn(k); k.flush(g, this.G.world.mat); this.group.add(g); g.matrixAutoUpdate = true; for (const m of g.children) { m.matrixAutoUpdate = false; m.updateMatrix(); }
    const q = { g, hw, hd, body, prop: id || null, d: V(), stand: hw ? this._stand(0, -50, 0, hw, hd, there) : null }; if (q.stand) q.stand.moves = true; this.pieces.push(q); return q;
  }
  /** Put it somewhere. What it has moved by is kept for whoever stands on it. */
  move(q, x, y, z, turn = 0) { const g = q.g.position, o = this.space.o; q.d.set(o.x + x - g.x, y - g.y, o.z + z - g.z); g.set(o.x + x, y, o.z + z); q.g.rotation.z = turn; if (q.stand) { q.was = q.was || V(); q.was.copy(q.stand.pos); q.stand.pos.copy(g); } }
  /** Where the things are that may have to fade: one set of eight for the whole tower, lent to whichever floor she's on. */
  lend() { const P = this.G.world.props; for (const q of this.pieces) if (q.prop) { const p = P[q.prop], c = p.caps[0], g = q.g.position; c.ax = p.x = g.x; c.az = p.z = g.z; c.ay = g.y - q.body[1]; c.ey = q.body[1] + q.body[2]; c.r = p.reach = q.body[0]; } }
  /** She goes where it goes. */
  carry() {
    const P0 = this.G.player, M = P0.move, p = P0.body.pos, act = M.mode === 'act', T = this._drift ||= V(); let on = null;
    if ((!M.mode || act || this._acting) && !(act && M.act.rides)) for (const q of this.pieces) if (q.stand && q.was) { const e = this._acting === q ? T : ZERO; if (Math.abs(p.x + e.x - q.was.x) <= q.hw + 0.05 && Math.abs(p.z + e.z - q.was.z) <= q.hd + 0.05 && Math.abs(p.y + e.y - q.was.y) < 0.3 && q.stand.taken()) on = q; }
    // a landing or a roll is worked out from where it began: so it is told, every frame, how far that has gone since
    if (on && on.d.lengthSq() < 0.5) { if (this._acting !== on) T.set(0, 0, 0); T.add(on.d); const add = act || this._acting === on ? T : on.d; p.add(add); M.last?.copy(p); P0.env.surfaceY = p.y; if (act) this._acting = on; else { this._acting = null; T.set(0, 0, 0); } } else { this._acting = null; T.set(0, 0, 0); }
    this.on = on;
    // what is heavy and beside her moves her aside
    for (const q of this.pieces) if (q.bulk && p.y < q.g.position.y - 0.5 && p.y + 1.5 > q.g.position.y - q.bulk[1]) { const dx = p.x - q.g.position.x, dz = p.z - q.g.position.z, d = Math.hypot(dx, dz) || 1e-3, R = q.bulk[0]; if (d < R) { p.x += dx / d * (R - d) * 0.3; p.z += dz / d * (R - d) * 0.3; } }
  }

  /* ------------------------------------------------------------ being a room */

  finish() {
    const M = this.G.world.mat, g = this.group; this.k.flush(g, M); this.k = null;
    this.walls = [...new Set(this.space.planes.map((w) => w.key))].map((key) => ({ key, planes: this.space.planes.filter((w) => w.key === key), list: g.children.filter((m) => m.name === 'solid:' + key || m.name === 'fade:' + key) }));
    this.space.waypoints([[0, 4.6], [0, 0], [-3.5, 3], [3.5, 3], [-3.5, -1], [3.5, -1]]);
  }
  refresh() {}
  update(dt) { void dt; }
  /** Grey daylight, and whatever the machine gives. */
  mood({ day, dark }) {
    const w = this.warm, o = this.lamp || [0, 6, 0]; return { glow: 0.35 + 0.65 * w, fire: 0, exposure: 1.16 + 0.2 * dark, beam: 0, env: 0.14 + 0.2 * day + 0.12 * w, hemi: ['#b9bdc4', '#6f6a63', 0.62 + 0.75 * day + 0.25 * w],
      lights: [{ p: o, c: '#ffc27a', i: 3 + 30 * w, r: 14 }, { p: [0, 9.5, 3.6], c: 'day', i: 14 + 16 * day, r: 15 }, { p: [0, 3.2, 3.6], c: 'day', i: 8 + 12 * day, r: 12 }, ...(this.hole ? [{ p: [this.hole[0], H - 1.1, this.hole[1]], c: '#ffe2ae', i: 9, r: 6 }] : [])] };
  }

  /* ------------------------------------------------------------ to be filled in */

  build() {}
  /** Every frame, dt 0 when nothing should go. */
  tick() {}
  /** The key has been turned in winder w. */
  wind() {}
  reset() { this.run = 0; this.tick(0); for (const q of this.pieces) q.d.set(0, 0, 0); }
}
