/**
 * What the Low Water looks like: tarred timber, wet brick, patched doors and salvaged glass, piled up round a
 * basin, with the works that keep it going in plain sight. Built with the same kit as the plaza (city/kit.js).
 *
 * Everything is placed in (u, z), as in plan.js: `at(u, z, yaw, fn, y)` builds fn in a frame standing there.
 * Things that move are returned by name (`T.parts`) for index.js and works.js to drive.
 */
import * as THREE from 'three';
import { F, tint, until, from } from '../city/kit.js';
import { wall, windowIn, doorway, surround, gableX, gableZ, hip, mansard, chimney, lantern, corbels, run, COURSE, awning, dormer, fill, beam } from '../city/masonry.js';
import { doorLeaf } from '../city/buildings.js';
import * as P from '../city/props.js';
import { LOW, HIGH, CANAL } from './plan.js';

const PI = Math.PI, E = PI / 2, S = 0, N = PI, W = -PI / 2; // which way a front looks
const win = (x, y, w, h, o) => ({ x, y, w, h, ...o });
const DOOR = { x: 0, y: 0, w: 1.1, h: 2.35, d: 0 };
export const ALWAYS = 30, FIRE = 29;
const TAR = tint(F.plank, '#4d4740', { r: 0.7 }), TARRED = tint(F.wood, '#2f2a27', { r: 0.62 }), WET = tint(F.rubble, '#7a7568'), BRICK = tint(F.brick, '#7d4a3c'), SOOT = tint(F.brick, '#5e4238'), DECK = tint(F.plank, '#6d5844'), RUST = tint(F.paint, '#7a4630', { r: 0.8, m: 0.3 }), GREEN = tint(F.paint, '#3f5e54', { r: 0.6 }), COPING = tint(F.slab, '#8b8272');
const PAINTS = ['#47646a', '#7d4a34', '#a5803c', '#5d5468', '#4f6b4a', '#8a3f38', '#3f5a66'];

export function buildTown(q) {
  const { k, movers } = q, r = k.rng, parts = {}, doors = [], lamps = [], blocks = [];
  const at = (u, z, yaw, fn, y = 0) => k.at(-u, y, z, yaw, fn);
  const ob = (u, z, rad, low) => q.obstacles.push({ x: -u, z, r: rad, bench: !!low });
  /** A wall face from a to b along u (looking S or N) or along z (looking E or W). */
  const face = (dir, c, a, b, y0, y1, fin, holes = []) => { const m = (a + b) / 2, L = (b - a) / 2; k.use(fin); const go = () => wall(k, -L, y0, L, y1, holes); if (dir === S || dir === N) at(m, c, dir, go); else at(c, m, dir, go); };
  const cope = (u0, u1, z0, z1, y, h = 0.16) => { k.use(COPING); k.rbox(-(u0 + u1) / 2, y - h / 2 + 0.02, (z0 + z1) / 2, u1 - u0, h, z1 - z0, 0.03, true); };
  const rail = (u0, z0, u1, z1, y, h = 0.92) => { const L = Math.hypot(u1 - u0, z1 - z0), n = Math.max(1, Math.round(L / 1.7)); k.use(F.iron); for (const t of [h, h * 0.52]) k.tube([[-u0, y + t, z0], [-u1, y + t, z1]], t === h ? 0.03 : 0.018, 5); for (let i = 0; i <= n; i++) { const t = i / n; k.at(-(u0 + (u1 - u0) * t), y, z0 + (z1 - z0) * t, 0, () => k.lathe([[0.07, 0], [0.05, 0.06], [0.032, 0.12], [0.028, h], [0.055, h + 0.03], [0, h + 0.09]], 6)); } };
  /** Treads up a slope from (a, ya) to (b, yb), along u or z, w wide. */
  const steps = (axis, a, b, ya, yb, c0, c1, fin) => {
    const n = Math.round(Math.abs(yb - ya) / 0.17), run_ = (b - a) / n, rise = (yb - ya) / n;
    for (let i = 0; i < n; i++) { const y = ya + rise * (i + 0.5), m = a + run_ * (i + 0.5), t = Math.abs(run_), h = 0.24; k.use(fin, i % 2 ? '#8a8070' : '#827868'); if (axis === 'u') k.rbox(-m, y - h / 2, (c0 + c1) / 2, t + 0.05, h, c1 - c0, 0.022); else k.rbox(-(c0 + c1) / 2, y - h / 2, m, c1 - c0, h, t + 0.05, 0.022); }
  };
  /** Something thin or hanging that fades when it comes between the camera and the courier. caps: capsules [u, y, z, u, y, z, r]. */
  const thing = (caps, fn) => k.with({ prop: q.prop(caps) }, fn);
  /** out: how far in front of a wall its light really stands, so that the wall itself isn't burnt. */
  const lamp = (u, z, y, h = 2.7, wallYaw = null, out = 0.9) => {
    if (wallYaw === null) { thing([[u, y, z, u, y + h, z, 0.09], [u - 0.34, y + h - 0.2, z, u - 0.34, y + h, z, 0.2]], () => at(u, z, 0, () => { k.use(F.iron); k.lathe([[0.16, 0], [0.16, 0.06], [0.08, 0.14], [0.05, 0.4], [0.042, h - 0.1]], 8); k.tube([[0, h - 0.1, 0], [0.06, h + 0.16, 0], [0.26, h + 0.2, 0], [0.34, h + 0.06, 0]], 0.026, 6, { smooth: 3 }); }, y)); ob(u, z, 0.16); }
    const p = wallYaw === null ? k.world(-u + 0.34, y + h - 0.42, z) : k.world(-u + Math.sin(wallYaw) * 0.5, y + h - 0.42, z + Math.cos(wallYaw) * 0.5);
    if (wallYaw !== null) at(u, z, wallYaw, () => { k.use(F.iron); k.tube([[0, h - 0.3, 0.02], [0, h + 0.1, 0.2], [0, h + 0.12, 0.5]], 0.022, 5, { smooth: 2 }); }, y);
    const i = lamps.length, slot = 12 + (i % 16); k.with({ glow: slot }, () => k.at(p.x, p.y, p.z, i, () => lantern(k, 0, 0, 0, 0.95, { col: '#ffd59a', fin: i % 3 ? F.iron : F.oldbrass })));
    lamps.push({ x: p.x, z: p.z, y, h, wall: wallYaw !== null, light: { x: p.x + (wallYaw === null ? 0 : Math.sin(wallYaw) * out), z: p.z + (wallYaw === null ? 0 : Math.cos(wallYaw) * out), h, lit: 1, bulb: { position: new THREE.Vector3(p.x, p.y + 0.3, p.z) } }, lit: 1, slot, phase: i * 1.7, death: 0.03 + ((i * 0.37) % 1) * 0.42 });
  };

  /**
   * A house. Front at z = 0 looking +z, body w wide and d deep behind it, its feet at `foot` (below the street where
   * the ground falls away). Upper floors may lean out. Returns what its door needs.
   */
  const house = (o) => {
    const was = k.lite; k.lite = true;
    const { w, d = 7, floors = 2, foot = 0, roof = 'x', rh = 2.4, door = true, shut = r.pick(PAINTS), lean = 0, sides = [], top = null, chim = 1, back = false } = o, fh = o.fh || 2.7, g0 = 2.95, X = w / 2, H = g0 + (floors - 1) * fh, gf = o.gf || WET, up = o.up || TAR, rf = o.rf || tint(F.slate, '#4b525c');
    k.glow = o.glow; const st = { frame: r.pick(['#8c7a5e', '#6d6a5c', '#a3916c']), bars: [2, 3], trim: 'wood', trimF: TARRED, sill: true, shutters: null };
    const n = Math.max(1, Math.round((w - 1) / 2.4)), xs = Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * (w - 0.7)), dx = o.dx || 0;
    const low = xs.filter((x) => !door || Math.abs(x - dx) > 1.25).map((x) => win(x, 0.95, 0.95, 1.25, { rise: o.arch || 0 }));
    k.use(gf); k.at(0, 0, 0, 0, () => wall(k, -X, 0, X, g0, door ? [{ ...DOOR, x: dx }, ...low] : low)); if (foot < 0) wall(k, -X, foot, X, 0);
    low.forEach((q2) => windowIn(k, q2, { ...st, trimF: F.timber, shutters: r.next() < 0.5 ? shut : null, boards: r.next() < 0.4 ? r.range(0.3, 0.95) : 0 }));
    for (let f = 1; f < floors; f++) {
      const y = g0 + (f - 1) * fh, z = lean * f, hs = xs.map((x) => win(x + r.range(-0.12, 0.12), y + 0.7, r.pick([0.8, 0.95, 1.2]), 1.3)); k.at(0, 0, z, 0, () => { k.use(up); wall(k, -X, y, X, y + fh, hs); hs.forEach((q2) => windowIn(k, q2, { ...st, lit: r.next() < 0.7 ? r.range(0.6, 1) : 0.1, shutters: r.next() < 0.35 ? shut : null, boards: r.next() < 0.3 ? r.range(0.2, 0.9) : 0 })); if (z) { k.use(up); k.box(0, y + fh / 2, -z / 2, w, fh, z, 'lr'); k.use(F.darkwood); k.box(0, y + 0.03, -lean / 2, w, 0.12, lean + 0.05, 'lrbf'); } });
      if (lean) corbels(k, y, [-X + 0.15, X - 0.15, ...(w > 5 ? [0] : [])], 0.3 + z * 0.6, TARRED);
      k.use(r.pick([TARRED, F.timber])); k.at(0, 0, z, 0, () => { for (const x of [-X + 0.07, X - 0.07]) k.box(x, y + fh / 2, 0.02, 0.14, fh, 0.08, 'lrf'); });
    }
    for (const s of [-1, 1]) k.at(s * X, 0, -d / 2, s * PI / 2, () => { const on = sides.includes(s), hs = on ? Array.from({ length: floors }, (_, f) => [-d * 0.24, d * 0.22].map((x) => win(x, 0.9 + (f ? g0 + (f - 1) * fh - 0.2 : 0), 0.85, 1.2))).flat() : []; k.use(gf); wall(k, -d / 2, foot, d / 2, g0, hs.filter((h) => h.y < g0 - 1)); k.use(up); wall(k, -d / 2, g0, d / 2, H, hs.filter((h) => h.y > g0 - 1)); hs.forEach((h) => windowIn(k, h, { ...st, trim: 'none' })); });
    k.at(0, 0, -d, PI, () => { const lo = back && foot < -2 ? [-X / 2, X / 2].map((x) => win(x, 0.7, 0.8, 1.15, { rise: 0.4 })) : []; k.use(gf); wall(k, -X, foot, X, g0, lo); lo.forEach((h) => windowIn(k, h, { ...st, trim: 'stone', trimF: COPING })); k.use(up); const hs = back ? Array.from({ length: floors - 1 }, (_, f) => xs.map((x) => win(x, H - 1.9 - f * fh, 0.9, 1.2))).flat() : []; wall(k, -X, g0, X, H, hs); hs.forEach((h) => windowIn(k, h, { ...st, trimF: F.timber, shutters: r.next() < 0.5 ? shut : null }));
      if (back) { run(k, COURSE, g0 - 0.1, -X, X, COPING, 0, 1.3); if (foot < -2) { run(k, COURSE, -0.12, -X, X, COPING); for (const x of [-X + 0.4, 0, X - 0.4]) { k.use(gf); k.extrude([[-0.34, foot], [0.34, foot], [0.3, 1.2], [0.24, 1.9], [-0.24, 1.9], [-0.3, 1.2]], 0, 0.34, { back: false }); } } } });
    k.at(0, 0, lean * (floors - 1), 0, () => { const D = d + lean * (floors - 1); if (roof === 'z') gableZ(k, w, D, H + 0.05, rh, rf, { wallF: up, over: 0.28 }); else if (roof === 'hip') hip(k, w, D, H + 0.1, rh, rf); else if (roof === 'man') mansard(k, w, D, H + 0.1, 1.9, 0.7, 0.5, rf); else gableX(k, w, D, H + 0.05, rh, rf, { walls: up, over: 0.3 }); });
    k.with({ cast: false }, () => { k.use(up); k.box(0, H + 0.05, -d / 2 + 0.01, w - 0.01, 0.16, d, 'lrfk'); }); // the roof sits on something
    for (let i = 0; i < chim; i++) chimney(k, r.range(-X + 0.8, X - 0.8), H + 0.4, -d / 2 + r.range(-0.8, 0.8), rh + r.range(0.6, 1.3), { pots: r.int(1, 3), smoke: i === 0, w: 0.5 });
    if (door) k.at(dx, 0, 0, 0, () => { doorway(k, { frame: tint(F.wood, shut) }); surround(k, { x: 0, y: 0, w: 1.42, h: 2.56 }, 0.12, 0, 0.05); });
    k.lite = was; k.glow = 0; return { H, look: { style: o.leaf || r.pick(['plank', 'plank', 'studded']), c: o.dc || shut } };
  };
  /** Stand one somewhere, solid to the camera. name: somebody lives here, and the door opens. */
  const put = (u, z, yaw, y, o) => {
    let L; at(u, z, yaw, () => { L = house(o); }, y); const x = -u;
    q.solids.push({ x, z, c: Math.cos(yaw), s: Math.sin(yaw), hw: o.w / 2, depth: o.d || 7, h: y + L.H + 1.6, y0: y + (o.foot || 0) });
    if (o.door === false) return;
    if (!o.name) { at(u, z, yaw, () => k.at((o.dx || 0) - 0.53, 0, -0.04, 0, () => doorLeaf(k, L.look)), y); return; }
    q.door(o.name, x, y, z, yaw, L.look, o.dx || 0);
  };

  /** Something to climb, drawn and written down (Quarter.climbs): a ladder or a drainpipe standing against a wall that looks `yaw`. */
  const climb = (kind, u, z, yaw, y0, y1) => {
    at(u, z, yaw, () => {
      if (kind === 'ladder') { k.use(F.iron); for (const e of [-0.2, 0.2]) k.tube([[e, 0, 0.13], [e, y1 - y0 + 0.75, 0.13], [e, y1 - y0 + 0.75, -0.2]], 0.022, 5); k.with({ cast: false }, () => { for (let i = 0; i < (y1 - y0) / 0.28; i++) k.box(0, 0.24 + i * 0.28, 0.13, 0.4, 0.028, 0.028, 'tbf'); }); }
      else { k.use(tint(F.lead, '#5a5f62')); k.tube([[0, 0.12, 0.16], [0, 0.3, 0.09], [0, y1 - y0, 0.09]], 0.055, 7); k.with({ cast: false }, () => { for (let y = 0.7; y < y1 - y0; y += 1.3) { k.box(0, y, 0.07, 0.2, 0.06, 0.15, 'lrtbf'); k.cyl(0, y + 0.4, 0.09, 0.075, 0.075, 0.07, 7); } }); }
    }, y0); q.climbs.push({ kind, x: -u, z, yaw, y0, y1 });
  };

  /* ---------------------------------------------------------------- the canal, and the bridge over it */
  k.chunk = 'front';
  for (const s of [-1, 1]) { // the city's bank, as it was: a stone rail either side of the bridge
    const m = s * 9.4; k.with({ cast: false }, () => at(47, m, E, () => { k.use(F.slab); k.rbox(0, 0.12, 0, 13.2, 0.24, 0.5, 0.03); k.rbox(0, 1.0, 0, 13.2, 0.16, 0.42, 0.04, true); for (let i = 0; i < 34; i++) k.at(-6.4 + i * 0.388, 0.24, 0, 0, () => k.lathe([[0.07, 0], [0.11, 0.2], [0.05, 0.46], [0.08, 0.68]], 6)); }));
    const w = k.world(-46.2, 0, s * 5.6); k.leaves.tree(k, w.x, w.z, { y: 0, h: 2.6, spread: 2.0, cards: 150 });
  }
  k.chunk = 'ends'; const cast0 = k.cast; k.cast = false;
  face(W, 47.3, -40, 40, -4, 0.03, WET); cope(46.9, 47.5, -40, 40, 0.1);
  face(E, 55.6, -40, 9.9, -4, 0, WET); face(E, 55.6, 13.7, 40, -4, 0, WET); cope(55.45, 55.95, -40, 9.9, 0.03); cope(55.45, 55.95, 13.7, 40, 0.03);
  for (const s of [-1, 1]) { // where the canal goes under the city
    face(s > 0 ? N : S, s * 36, 46, 57, -4, 3.4, BRICK, [win(0, -4, 7.4, 5.6, { rise: 2.6, d: 3 })]); cope(46, 57, s * 36 - 0.4, s * 36 + 0.4, 3.5, 0.3); k.use(F.black); at(51.5, s * 38.9, s > 0 ? N : S, () => k.card(0, -1, 0, 8, 6));
    at(51.4, s * 44, s > 0 ? N : S, () => house({ w: 10.6, floors: 2, door: false, up: BRICK, glow: 9, sides: [-1, 1] }), 3.4);
  }
  k.chunk = 'front'; k.cast = cast0;
  parts.bridge = [];
  for (const s of [-1, 1]) at(s < 0 ? 47.2 : 55.7, 0, s < 0 ? E : W, () => { // both ends alike: posts, a beam to haul from, chains
    k.cast = true;
    for (const e of [-1, 1]) { k.use(tint(F.stone, '#a39682')); k.rbox(e * 2.4, 1.3, 0.1, 0.8, 2.6, 0.8, 0.05); k.use(F.slab); k.rbox(e * 2.4, 2.66, 0.1, 1.0, 0.16, 1.0, 0.03, true); k.with({ glow: ALWAYS }, () => lantern(k, e * 2.4, 2.78, 0.1, 1.3)); k.use(TARRED); k.rbox(e * 1.95, 2.6, 0.1, 0.26, 5.2, 0.28, 0.03); }
    k.use(TARRED); k.rbox(0, 5.2, 0.1, 4.7, 0.32, 0.32, 0.03, true); k.use(F.oldbrass); k.at(2.4, 1.35, 0.56, 0, () => k.gear(0.4, 18, 0.08, { spokes: 4 }));
    parts.bridge.push(movers.add(k, [0, 0.0, -0.05], 'free', (m) => { // the leaf: hinged at its foot, reaching over the water
      m.use(DECK); m.box(0, 0.02, -2.12, 3.4, 0.14, 4.24, 'lrtbfk'); m.use(TARRED); for (const z of [0.4, 1.5, 2.6, 3.7]) m.box(0, -0.13, -z, 3.4, 0.16, 0.2, 'lrbfk'); for (const e of [-1, 1]) { m.rbox(e * 1.62, -0.05, -2.12, 0.16, 0.34, 4.26, 0.02, true); m.use(F.iron); m.tube([[e * 1.62, 0.95, -0.1], [e * 1.62, 0.95, -4.2]], 0.026, 5); for (const z of [0.15, 1.5, 2.85, 4.15]) m.tube([[e * 1.62, 0.1, -z], [e * 1.62, 0.95, -z]], 0.02, 4); m.use(TARRED); }
      m.use(F.iron); for (let i = 0; i < 4; i++) m.box(-1.2 + i * 0.8, 0.095, -2.1, 0.06, 0.02, 4.1, 'lrt');
    }));
    parts.bridge.at(-1).side = s;
    // the arm overhead that lifts it
    (parts.arms ||= []).push(movers.add(k, [0, 5.3, 0.1], 'free', (m) => { m.use(TARRED); for (const e of [-1, 1]) m.rbox(e * 1.62, 0, -1.2, 0.2, 0.24, 6.4, 0.03, true); m.use(tint(F.rubble, '#5d5a54')); m.rbox(0, -0.05, 1.8, 3.4, 0.6, 0.9, 0.05, true); m.use(F.iron); for (const e of [-1, 1]) m.ring(0.12, 0.03, 8, 4); }));
  });
  parts.bar = movers.add(k, [-46.4, 1.05, 2.35], 'free', (m) => { m.use(F.darkwood); m.rbox(0, 0, -2.3, 0.1, 0.16, 4.7, 0.02, true); m.use(tint(F.paint, '#a8412f')); for (let i = 0; i < 5; i++) m.rbox(0, 0, -0.5 - i * 0.9, 0.11, 0.17, 0.4, 0.02, true); });
  // the windlass on the city side, and the order nailed over it
  at(45.6, -2.35, 0, () => { k.use(tint(F.stone, '#9c907c')); k.rbox(0, 0.35, 0, 0.7, 0.7, 0.62, 0.04); k.use(F.iron); k.rbox(0, 0.95, 0, 0.5, 0.5, 0.36, 0.03); k.use(F.oldbrass); k.at(0, 1.0, 0.22, 0, () => k.gear(0.3, 14, 0.07, { spokes: 4 })); k.use(F.iron); k.tube([[0, 1.0, 0.24], [0, 1.0, 0.42], [0.34, 1.16, 0.42], [0.34, 1.16, 0.62]], 0.02, 5); }); ob(45.6, -2.45, 0.5);

  /* ---------------------------------------------------------------- Bridge Foot, the tollhouse, the Long Stair */
  put(64, 0.15, E, 0, { w: 8.9, d: 5.9, floors: 3, foot: LOW - 1.4, fh: 2.6, roof: 'hip', rh: 2.6, sides: [-1, 1], back: true, lean: 0.22, up: tint(F.plank, '#4a4038', { r: 0.7 }), gf: tint(F.stone, '#8d8270'), dx: 1.9, name: 'The Tollhouse', shut: '#8a3f38', glow: 1, chim: 2 });
  at(64, 0.15, E, () => { // the toll board, a hatch, and the lamp Jory signals with
    k.use(F.darkwood); k.rbox(-1.6, 2.5, 0.06, 2.2, 0.5, 0.07, 0.015, true); k.use(tint(F.paint, '#cdbb90', { r: 0.9 })); for (let i = 0; i < 9; i++) k.box(-2.4 + i * 0.2, 2.52 + (i % 3) * 0.04, 0.1, 0.11, 0.2 - (i % 2) * 0.05, 0.01, 'f'); k.use(F.oldbrass); k.at(-3.6, 5.0, 0.6, 0, () => { k.lathe([[0.16, -0.12], [0.2, 0.02], [0.17, 0.1], [0.06, 0.12]], 12); }, E); k.with({ glow: 11, lit: 255 }, () => { k.use(tint(F.paint, '#ffe0a8', { r: 0.2 })); k.at(-3.6, 5.0, 0.74, 0, () => k.lathe([[0.15, 0], [0, 0.03]], 12), E); });
  });
  steps('u', 64, 71.5, 0, LOW, -8.2, -4.7, F.slab);
  face(N, -4.7, 64, 71.5, LOW - 1, 0.55, WET); at(67.8, -4.6, 0, () => { }); k.use(COPING); k.rbox(-67.75, 0.6, -4.62, 7.5, 0.14, 0.32, 0.03);
  face(S, -8.2, 61.5, 92.5, LOW - 1, 0.7, WET, [...[74.3, 78.4, 82.4, 88.6].map((u) => win(77 - u, LOW, 2.6, 2.75, { rise: 1.1, d: 1.7 })), win(77 - 85.6, LOW, 1.86, 3.3, { d: 1.7 })]); face(S, -9.98, 84.6, 86.6, LOW, 1.65, WET);
  // the arches under the lane: the market's back rooms
  [74.3, 78.4, 82.4, 88.6].forEach((u, i) => { k.with({ glow: 12 + i, lit: 20 }, () => { k.use(tint(F.brick, '#6a4232')); at(u, -9.88, S, () => k.card(0, LOW + 1.3, 0, 2.7, 2.8)); });
    at(u, -9.6, S, () => { for (const y of [0.95, 1.6]) { k.use(F.darkwood); k.box(0, y, 0, 2.4, 0.06, 0.34, 'tbf'); for (let j = 0; j < 7; j++) { const w = r.range(0.14, 0.26), h = r.range(0.18, 0.42); k.use(r.pick([tint(F.paint, '#8a6a48'), tint(F.wood, '#6b4b34'), tint(F.paint, '#4f6a62'), F.oldbrass, tint(F.cloth, '#8d7a5a')])); k.box(-1.0 + j * 0.33, y + 0.03 + h / 2, 0, w, h, 0.22, 'lrtf'); } } P.cask(k, 0.28, 0.72, '#5d4634'); k.at(0.75, 0, 0.05, 0.2, () => P.crate(k, 0.6, 0.45, 0.4, '#7d6348')); }, LOW); });
  k.use(tint(F.tile, '#7a5044')); // a pentice over the quay, and the lane's edge above it
  for (const [a, b] of [[61.4, 84.55], [86.65, 92.6]]) { k.use(tint(F.tile, '#7a5044')); k.quad([-b, 0.62, -7.55], [-a, 0.62, -7.55], [-a, 1.75, -10.0], [-b, 1.75, -10.0]); k.use(TARRED); k.box(-(a + b) / 2, 0.6, -7.6, b - a, 0.14, 0.08, 'fbt'); } for (let i = 0; i < 13; i++) { const u = 72.2 + i * 1.66; if (Math.abs(u - 85.6) < 1.2) continue; k.tube([[-u, 0.55, -7.65], [-u, 0.0, -8.18]], 0.045, 4); }
  face(S, -10.0, 61.5, 93.5, 1.6, HIGH, WET); cope(62.9, 93.5, -10.15, -9.75, HIGH + 0.05); rail(63, -9.95, 84.4, -9.95, HIGH); rail(86.8, -9.95, 93.4, -9.95, HIGH);
  // Bridge Foot's edges
  rail(55.9, -8.4, 55.9, -1.95, 0); rail(55.9, 1.95, 55.9, 9.2, 0); face(S, -8.5, 55.6, 57.5, 0, 3, BRICK); face(S, -8.5, 61.5, 64, 0, 1.2, BRICK);
  put(56.6, -8.5, S, 0, { w: 1.9, d: 5.4, floors: 1, door: false, up: BRICK, gf: BRICK, roof: 'x', rh: 1.2, glow: 2, chim: 1 });
  steps('z', -8.5, -14, 0, HIGH, 57.5, 61.5, F.slab); face(W, 61.5, -14, -8.5, 0, HIGH, WET); face(E, 57.5, -14, -8.5, 0, HIGH + 0.4, WET); rail(61.6, -8.7, 61.6, -10.0, 1.6, 0.8);
  at(63.0, -9.2, 0, () => { k.use(COPING); k.box(0, 1.2, 0, 3, 0.1, 1.5, 't'); });
  lamp(63.6, 4.35, 0); lamp(56.8, -7.4, 0); lamp(63.4, -8.45, 0, 2.6, S);
  at(58.6, 6.6, 0.5, () => { P.crate(k, 0.7, 0.5, 0.55, '#6d5844'); k.at(0.05, 0.5, 0, 0.3, () => P.crate(k, 0.5, 0.36, 0.45, '#7d6348')); k.at(0.75, 0, 0.1, 0, () => P.cask(k, 0.26, 0.72, '#5d4634')); }); ob(58.3, 6.6, 0.75);

  /* ---------------------------------------------------------------- the lock */
  face(S, 9.9, 55.6, 69.7, -4.4, 0, WET); face(N, 13.7, 55.6, 69.7, -4.4, 0, WET); cope(55.5, 69.75, 9.3, 9.95, 0.03); cope(55.5, 69.75, 13.65, 14.3, 0.03);
  face(W, 69.7, 0.9, 9.9, -4.4, 0, WET); face(W, 69.7, 13.7, 16.4, -4.4, 0, WET);
  k.with({ cast: false }, () => { k.use(F.iron); for (const [z, d] of [[9.93, S], [13.67, N]]) for (let i = 0; i < 6; i++) at(63.2, z, d, () => k.box(0, -0.4 - i * 0.42, 0.05, 0.42, 0.035, 0.035, 'tbf')); });
  rail(69.8, 5.0, 69.8, 9.25, 0); rail(69.8, 14.5, 69.8, 16.4, 0); rail(57.9, 9.35, 56.3, 9.35, 0, 0.01);
  parts.gates = {};
  for (const [key, u, h] of [['upper', 57.6, 1.9], ['lower', 69.3, 4.1]]) parts.gates[key] = [-1, 1].map((s) => { // a pair of leaves that lean on each other, each with its long balance beam
    let m; at(u, s < 0 ? 9.95 : 13.65, 0, () => { m = movers.add(k, [0, 0, 0], 'free', (g) => { const L = 2.05; g.use(tint(F.plank, '#4c4a3f', { r: 0.62 })); g.box(0, -h / 2 + 0.12, -s * L / 2, 0.16, h, L, 'lrtfk'); g.use(TARRED); for (const y of [-0.05, -h * 0.5, -h + 0.25]) g.rbox(0, y, -s * L / 2, 0.24, 0.2, L, 0.02, true); g.use(F.iron); for (const y of [-0.05, -h * 0.5]) g.box(0, y, -s * 0.5, 0.27, 0.08, 1.0, 'lr'); g.use(TARRED); g.rbox(0, 0.42, s * 0.35, 0.26, 0.26, 4.2, 0.03, true); g.use(tint(F.paint, '#d8cdb0')); g.rbox(0, 0.42, s * 2.3, 0.28, 0.28, 0.42, 0.03, true); g.use(F.iron); g.box(0, 0.2, 0, 0.16, 0.5, 0.16, 'lrfk'); }); }); m.s = s; return m;
  });
  k.use(DECK); k.with({ cast: false }, () => { for (let i = 0; i < 6; i++) k.box(-56.55 - i * 0.24, 0.0, 11.8, 0.22, 0.07, 5.2, 'lrtfk'); }); k.use(TARRED); for (const u of [56.4, 57.85]) k.rbox(-u, -0.12, 11.8, 0.14, 0.2, 5.2, 0.02, true); rail(56.42, 9.4, 56.42, 14.2, 0.02); // the walk over the upper gates
  // the gear stands: a great wheel in an iron frame, a pinion, a crank, and an enamel plate
  parts.stands = {};
  for (const [key, u, R] of [['uppergate', 58.9, 0.72], ['upperpaddle', 61.6, 0.5], ['lowerpaddle', 65.6, 0.5], ['lowergate', 68.4, 0.72]]) {
    at(u, 8.55, N, () => { k.use(tint(F.stone, '#8b806f')); k.rbox(0, 0.1, 0, 1.5, 0.2, 0.7, 0.03); k.use(GREEN); for (const e of [-1, 1]) k.at(e * 0.62, 0.2, 0, 0, () => k.extrude([[-0.09, 0], [0.09, 0], [0.05, 1.5], [-0.05, 1.5]], -0.2, 0.2)); k.rbox(0, 1.66, 0, 1.4, 0.1, 0.36, 0.02, true); k.use(tint(F.paint, '#d9cfb8', { r: 0.4 })); k.rbox(0, 1.86, 0.02, 0.62, 0.26, 0.03, 0.01, true); k.use(tint(F.paint, key.includes('gate') ? '#8a3f38' : '#2f5668')); k.box(-0.2, 1.86, 0.04, 0.12, 0.14, 0.01, 'f'); k.box(0.08, 1.88, 0.04, 0.3, 0.05, 0.01, 'f'); k.box(0.05, 1.8, 0.04, 0.24, 0.03, 0.01, 'f');
      const G1 = movers.gear(k, [0.1, 0.95, 0.12], R, key.includes('gate') ? 30 : 20, 0.1, key.includes('gate') ? F.oldbrass : RUST, { spokes: 5, cast: true }), G2 = movers.gear(k, G1, R / 3, key.includes('gate') ? 10 : 7, 0.12, F.steel, { dir: PI * 0.86, spokes: 3, extra: (g) => { g.use(F.iron); g.tube([[0, 0, 0], [0, 0, 0.16], [0.26, 0, 0.16], [0.26, 0, 0.34]], 0.018, 5); } }); G1.kind = 'crank'; G1.turn = 0; parts.stands[key] = { G1, G2, u }; });
    ob(u, 8.6, 0.55); ob(u - 0.45, 8.6, 0.32); ob(u + 0.45, 8.6, 0.32);
  }
  lamp(64.6, 5.25, 0, 2.6, null); lamp(56.4, 15.2, 0);

  /* ---------------------------------------------------------------- the far lockside */
  put(59.4, 19.0, N, 0, { w: 7.2, d: 6.6, floors: 2, up: BRICK, gf: BRICK, roof: 'z', rh: 2.6, sides: [1], shut: '#4f6b4a', glow: 3 });
  put(66.6, 19.0, N, 0, { w: 6.8, d: 6.6, floors: 3, foot: LOW, up: TAR, roof: 'x', rh: 2.2, sides: [-1], lean: 0.18, shut: '#a5803c', glow: 4 });
  steps('u', 70, 77, 0, LOW, 16.45, 19.65, F.slab); face(N, 16.42, 69.7, 77, -4.4, 0.1, WET, []); k.use(COPING); k.rbox(-73.4, 0.12, 16.3, 7.3, 0.14, 0.3, 0.03);
  thing([[67.4, 0, 16, 67.4, 3.6, 16, 0.2], [67.4, 1, 16, 66.2, 3.3, 18.8, 0.2]], () => at(67.4, 16.0, 0.4, () => { // a jib crane
    k.use(tint(F.stone, '#857b6b')); k.lathe([[0.62, 0], [0.6, 0.26], [0.4, 0.32]], 14); k.use(TARRED); k.rbox(0, 1.9, 0, 0.3, 3.4, 0.3, 0.03); k.tube([[0, 0.9, 0], [0, 3.3, 3.0]], 0.11, 6); k.tube([[0, 3.5, 0], [0, 3.35, 3.0]], 0.05, 5); k.use(F.oldbrass); k.at(0.24, 1.2, 0, E, () => k.gear(0.34, 16, 0.07, { spokes: 4 })); k.use(F.iron); k.tube([[0, 3.3, 3.0], [0, 1.2, 3.0]], 0.014, 4); k.at(0, 1.1, 3.0, 0, () => k.ring(0.09, 0.022, 10, 5)); k.use(tint(F.cloth, '#7a6a50')); k.at(0, 0.5, 3.0, 0.4, () => P.sack(k, 1.1, '#8a7a5c')); })); ob(67.4, 16.0, 0.65);
  at(61.8, 17.6, 0, () => { P.cask(k, 0.32, 0.86, '#5d4634'); k.at(0.7, 0, 0.12, 0, () => P.cask(k, 0.32, 0.86, '#6d4e36')); k.at(0.34, 0.86, 0.1, 0, () => P.cask(k, 0.3, 0.8, '#54402f')); }); ob(61.45, 17.65, 0.75);

  /* ---------------------------------------------------------------- the basin and its quays */
  k.chunk = 'basin';
  face(S, 0.9, 69.7, 86, -4.6, LOW, WET); face(N, 16.25, 77, 86, -4.6, LOW, WET); face(E, 86, 0.9, 16.25, -4.6, LOW, WET);
  cope(70.1, 86.4, 0.62, 1.05, LOW + 0.04); cope(85.88, 86.32, 1.05, 16.1, LOW + 0.04); cope(77, 86.3, 16.12, 16.5, LOW + 0.04);
  k.use(F.iron); for (const [u, z] of [[73.5, 0.35], [78, 0.35], [82.6, 0.35], [86.6, 3.6], [86.6, 8], [86.6, 13.2], [79, 16.8], [83.6, 16.8]]) { at(u, z, 0, () => { k.lathe([[0.17, 0], [0.13, 0.06], [0.11, 0.3], [0.19, 0.36], [0.19, 0.42], [0.1, 0.47], [0, 0.47]], 10); }, LOW); ob(u, z, 0.2, true); } // bollards
  for (const [u, z, d] of [[75.6, 0.93, S], [86.02, 6, E], [81.5, 16.22, N]]) at(u, z, d, () => { k.use(F.iron); for (const e of [-0.2, 0.2]) k.tube([[e, LOW + 0.05, 0.06], [e, -4.3, 0.06]], 0.02, 4); for (let i = 0; i < 6; i++) k.box(0, LOW - 0.2 - i * 0.28, 0.06, 0.4, 0.03, 0.03, 'tf'); });
  // weed and tide marks along the walls
  k.with({ cast: false }, () => { k.use(tint(F.plaster, '#3c4a30')); for (const [d, c, a, b] of [[S, 0.93, 70, 86], [N, 16.22, 77, 86], [E, 85.97, 1, 16.2], [W, 69.73, 1, 9.8]]) { const m = (a + b) / 2, L = b - a; const go = () => k.box(0, -3.62, 0.015, L, 0.5, 0.03, 'f'); if (d === S || d === N) at(m, c, d, go); else at(c, m, d, go); } });
  q.sign = { u: 80.2, y: 0.24, z: -7.52, w: 6.6, h: 0.52 }; // what they live by, over the arches
  buildMarket(q, { k, at, ob, r, slot: (i) => 12 + ((lamps.length + i) % 16) }); lamp(76.4, -7.62, LOW, 2.7, S, 2.1); lamp(80.4, -7.62, LOW, 2.7, S, 2.1); lamp(84.15, -7.62, LOW, 2.7, S, 1.9); lamp(70.35, -1.6, LOW, 2.7, W);
  buildWheel(q, { k, at, ob, movers, parts, face });
  // boats
  parts.boats = {};
  const barge = (name, u, z, yaw, len, hull, trim, load) => { at(u, z, yaw, () => { parts.boats[name] = movers.add(k, [0, 0, 0], 'free', (b) => { b.lite = true; bargeLook(b, len, hull, trim, load, r); b.lite = false; }); }, -3.3); Object.assign(parts.boats[name], { u, z, yaw }); };
  barge('dob', 77.6, 2.5, E, 6.4, '#4b5f63', '#7a3a2c', 'home'); barge('coal', 84.4, 9.6, 0, 5.4, '#54483c', '#3f5a4c', 'coal');
  at(74, 14.6, 0.5, () => { parts.boats.skiff = movers.add(k, [0, 0, 0], 'free', (b) => { b.use(tint(F.plank, '#6d5a40')); b.lite = true; skiffLook(b); b.lite = false; }); }, -3.3); Object.assign(parts.boats.skiff, { u: 74, z: 14.6, yaw: 0.5 });
  barge('cargo', 51.5, 11.8, E, 5.6, '#6b4a34', '#35525e', 'crates');

  /* ---------------------------------------------------------------- west and south of the water */
  face(E, 92.5, -8.2, 4.2, LOW, 2.6, WET); face(E, 92.5, 14.2, 20.4, LOW, 1.4, WET);
  k.use(F.oldbrass); for (const z of [-6.4, -4.8, -3.2]) k.with({ cast: false }, () => { k.tube([[-92.42, LOW, z], [-92.42, 1.9, z], [-92.42, 1.9, z + 1.1]], 0.06, 6); }); // pipes up to the lane
  put(74.4, 19.65, N, LOW, { w: 5.4, d: 6, floors: 3, door: false, foot: -1, up: tint(F.plank, '#4a4a48'), roof: 'x', glow: 5, lean: 0.12, sides: [] }); // over the lock stair
  face(N, 20.35, 85.7, 92.6, LOW, LOW + 3.1, WET, [win(0.6, LOW, 1.7, 2.3, { rise: 0.8, d: 0.4 })]); cope(85.7, 92.6, 20.1, 20.6, LOW + 3.16); at(88.55, 20.72, N, () => { k.use(tint(F.plank, '#5a4634')); k.box(0, 1.15, 0, 1.8, 2.3, 0.06, 'f'); k.use(F.iron); for (const y of [0.4, 1.7]) k.box(0, y, 0.04, 1.7, 0.08, 0.02, 'tbf'); }, LOW); // the way out to the marsh, barred
  put(89.6, 21.2, N, LOW, { w: 5.6, d: 6, floors: 2, door: false, foot: -1, up: tint(F.plank, '#4f463c'), roof: 'z', rh: 2.4, glow: 4 });
  lamp(78.6, 19.9, LOW, 2.8, N); lamp(92.35, 10.2 - 11, LOW, 2.8, E); lamp(87.4, 15.4, LOW);
  buildFoundry(q, { k, at, ob, put, face, movers, parts, lamp, win, r });
  steps('z', -9.2, -3.2, HIGH, -0.1, 93.5, 97.5, F.slab); steps('z', -1.8, 4.2, -0.1, LOW, 93.5, 97.5, F.slab); cope(93.5, 97.5, -3.2, -1.8, -0.1, 0.3); face(W, 93.5, -10, 4.2, LOW, 2.6, WET); cope(92.35, 93.6, -10, 4.3, 2.7); rail(92.9, -9.9, 92.9, 4.2, 2.7);
  put(97.5, -2.9, E, -0.1, { w: 14.2, d: 6, floors: 2, foot: -3, up: TAR, roof: 'x', rh: 2.6, door: false, lean: 0.2, sides: [-1], shut: '#47646a', glow: 6, chim: 2 });
  at(96.9, 2.0, 0, () => { }); lamp(97.45, -2.5, -0.1, 2.7, E);

  // the backs of what lies further on: nobody goes there, but it isn't nothing
  for (const [u, z, y0, w, f, up] of [[104.5, -5.5, -1, 9, 3, TAR], [105.5, -15.5, HIGH, 9, 2, BRICK], [104.8, 20.6, LOW, 9, 3, BRICK], [104, -24.5, HIGH, 8, 3, tint(F.plaster, '#8d8270')], [96, 26.5, LOW, 9, 3, TAR], [86.5, 32, LOW, 9, 3, BRICK], [76, 31, LOW, 9, 2, tint(F.plaster, '#857a66')], [64.4, 30.5, 0, 9, 3, BRICK]]) put(u, z, u > 100 ? E : N, y0, { w, d: 7, floors: f, up, door: false, roof: r.pick(['x', 'z', 'hip']), foot: -2, glow: 1 + r.int(0, 9) });

  climb('ladder', 80.95, -8.2, S, LOW, 0.62); climb('ladder', 92.5, -2.0, E, LOW, 2.7); climb('ladder', 85.6 + 1.6, 20.2, N, LOW, LOW + 5.4); climb('ladder', 97.0 + 4.95, 5.2, E, LOW, LOW + 5.6);
  climb('pipe', 63.95, 4.35, E, 0, 7.6); climb('pipe', 69.6, -16.0 + 0.0, S, HIGH, HIGH + 5.6); climb('pipe', 83.2, -16.0, S, HIGH, HIGH + 5.6); climb('pipe', 76.55, -16.0, S, HIGH, HIGH + 5.6); climb('pipe', 63.0, 19.0, N, 0, 5.6); climb('pipe', 92.6, 14.3, N, LOW, LOW + 5.6);
  q.climbs.push({ kind: 'rope', x: -85.6, z: -9.0, yaw: S, y0: LOW, y1: HIGH }, { kind: 'roof', x: -73, z: -8.75, yaw: S, y0: 0.62, y1: 1.75, w: 23.1, note: 'pentice over the Fish Quay: walkable slope from the lane rail (HIGH) down to its eave' }, { kind: 'ledge', x: -56.6, z: -8.5, yaw: S, y0: 0, y1: 3.0, w: 1.9, note: 'shed roof at Bridge Foot, next to the Washers’ Stair wall (2.2)' });

  /* ---------------------------------------------------------------- Wash Lane and the chapel */
  k.chunk = 'lane';
  put(60.2, -17.4, S, HIGH, { w: 5.4, d: 6, floors: 2, roof: 'z', rh: 2.4, up: tint(F.plank, '#5a4c3e', { r: 0.72 }), shut: '#a5803c', glow: 7, sides: [-1, 1], lean: 0.15 });
  put(66.4, -16.0, S, HIGH, { w: 6.6, d: 7, floors: 3, roof: 'x', up: TAR, lean: 0.24, name: 'Eel House', shut: '#47646a', dx: -1.2, glow: 8, sides: [1] });
  put(73.2, -16.0, S, HIGH, { w: 6.8, d: 7, floors: 2, roof: 'z', rh: 3.2, up: BRICK, gf: BRICK, shut: '#7d4a34', glow: 9, dx: 1.4 });
  put(80.0, -16.0, S, HIGH, { w: 6.6, d: 7, floors: 3, roof: 'man', up: tint(F.plank, '#514438', { r: 0.7 }), lean: 0.2, name: 'Thole’s Lofts', shut: '#8a3f38', dx: 1.0, glow: 10, chim: 2 });
  put(86.7, -16.0, S, HIGH, { w: 6.6, d: 7, floors: 2, roof: 'x', rh: 2.8, up: BRICK, gf: WET, shut: '#5d5468', glow: 2, dx: -1.4, sides: [-1] });
  buildChapel(q, { k, at, ob, movers, parts, lamp });
  // washing: every line there is room for
  const lines = [[64.4, 6.9, 6.3], [69.6, 6.6, 6.2], [71.6, 8.4, 7.4], [76.4, 7.0, 6.4], [78.4, 8.6, 7.8], [83.6, 6.8, 6.3], [85.2, 8.2, 7.6], [89.6, 6.7, 6.2]];
  for (const [u, a, b] of lines) { thing([[u, HIGH, -10.05, u, b, -10.05, 0.07]], () => { k.use(TARRED); k.rbox(-u, HIGH + (b - HIGH) / 2 + 0.05, -10.05, 0.11, b - HIGH + 0.2, 0.11, 0.015); }); thing([[u, a - 0.75, -15.6, u + 0.3, b - 0.75, -10.4, 0.42]], () => P.laundry(k, [-u, a, -16], [-u - 0.3, b, -10.1], 0.3)); }
  thing([[60, 6.4, -14.8, 66.5, 6.2, -10.2, 0.45]], () => P.laundry(k, [-60, 7.4, -14.8], [-66.5, 6.8, -10.2], 0.4));
  for (const [u, z] of [[70.4, -14.9], [76.9, -14.9]]) washtub(k, at, ob, u, z);
  at(83.6, -15.2, 0, () => { P.firewood(k); }, HIGH); ob(83.6, -15.2, 0.55); at(90.2, -15.3, 0.3, () => { P.crate(k); k.at(-0.7, 0, 0.1, 0.5, () => P.crate(k, 0.5, 0.4, 0.4)); }, HIGH); ob(90.4, -15.3, 0.7);
  lamp(63.7, -15.7, HIGH, 2.7, S); lamp(70.0, -10.6, HIGH); lamp(76.6, -15.9, HIGH, 2.7, S); lamp(83.3, -15.9, HIGH, 2.7, S); lamp(91.2, -10.6, HIGH);
  buildLift(q, { k, at, ob, movers, parts });
  // seats
  const seat = (u, z, yaw, y, group, look = true) => { if (look) at(u, z, yaw, () => { k.use(DECK); k.rbox(0, 0.42, -0.04, 1.7, 0.07, 0.42, 0.012, true); k.use(tint(F.stone, '#7c7263')); for (const x of [-0.65, 0.65]) k.rbox(x, 0.2, -0.04, 0.26, 0.4, 0.36, 0.03); }, y); for (const x of [-0.42, 0.42]) q.seat(-u + Math.cos(yaw) * x, z - Math.sin(yaw) * x, yaw, y, group); for (const x of [-0.6, 0, 0.6]) q.obstacles.push({ x: -u + Math.cos(yaw) * x, z: z - Math.sin(yaw) * x, r: 0.26, bench: true }); };
  seat(87.0, 1.9 - 3.5, W, LOW, 'quayseat'); seat(91.9, 1.8, E, LOW, 'quayseat'); seat(81.2, 19.75, N, LOW, 'quayseat'); seat(63.45, 2.5, E, 0, 'quayseat'); seat(74.8, -10.6, N, HIGH, 'laneseat'); seat(88.9, -10.6, N, HIGH, 'laneseat'); q.crateSeat(80.9, -0.55, N, LOW, 'dobseat');
  at(80.9, -0.55, N, () => P.crate(k, 0.62, 0.45, 0.55, '#7d4a34'), LOW);
  k.chunk = null;
  // walls too thin for the height map, which the camera must stay on this side of
  const block = (u0, u1, z0, z1, y0, y1, lift = false) => q.solids.push({ x: -(u0 + u1) / 2, z: z1, c: 1, s: 0, hw: (u1 - u0) / 2, depth: z1 - z0, h: y1, y0, lift });
  block(70, 76.9, 16.15, 16.3, -4, 0.15); block(61.6, 92.5, -10, -8.4, LOW, 1.3, true); block(92.85, 93.2, -10, 4.2, LOW, 2.7); block(61.55, 62.9, -14, -10, 0, HIGH); block(64, 71.4, -4.62, -4.5, LOW, 0.6);
  // green things that never needed asking
  const L = k.leaves; for (const [u, z, y, s, f] of [[56.9, -8.2, 0, 0.4, '#e8c15a'], [92.0, -7.6, LOW, 0.35], [92.0, 3.6, LOW, 0.3], [70.6, 0.2, LOW, 0.3], [62.4, 18.6, 0, 0.35, '#d98f9a'], [98.2, -15.4, HIGH, 0.45, '#e9e0d4'], [78.4, -15.6, HIGH, 0.3, '#c8574a']]) L.bush(-u, y, z, s, '#5f7a4a', 14, f || null);
  for (let i = 0; i < 90; i++) { const u = r.range(56, 101), z = r.range(-16, 20), d = q.plan.room(-u, z); if (d > 0.03 && d < 0.4) L.tuft(-u, q.plan.floor(-u, z) - 0.01, z, r.range(0.05, 0.12), '#6f8450', 0, 1); }
  L.climb((x, y, z) => new THREE.Vector3(-69.98 - z, y, x), new THREE.Vector3(-1, 0, 0), 2.4, LOW + 0.1, 4.4, 2.6, 70, 'ivy');
  L.climb((x, y, z) => new THREE.Vector3(-92.47 + z, y, 4.2 - x), new THREE.Vector3(1, 0, 0), 0.2, LOW + 0.2, 3.6, 2.4, 80, 'ivy');
  lamp(101.95, 6.6, LOW, 3.4, E, 1.4); if (q.fireLamp) lamps.push(q.fireLamp); // last, so that the others keep their hours
  // the land the rest of it stands on: back yards and kitchen gardens that only the roofs can see
  k.with({ chunk: 'ends', cast: false }, () => {
    const lot = (u0, u1, z0, z1, y, c) => { k.use(tint(F.soil, c)); k.quad([-u1, y, z1], [-u0, y, z1], [-u0, y, z0], [-u1, y, z0], [[u1, z1], [u0, z1], [u0, z0], [u1, z0]]); };
    lot(55.9, 108, -40, -22.4, 0.24, '#5f6243'); lot(98.2, 108, -22.4, -15.5, 0.24, '#6a5c48'); lot(55.9, 70.2, 24.5, 40, -0.02, '#646045'); lot(70.2, 108, 22, 40, LOW - 0.03, '#5c6044'); lot(102, 108, -15.5, 22, LOW - 0.03, '#5a5040');
    for (const [d, c, a, b, y0, y1] of [[N, 39.9, 70, 108, LOW - 0.1, 0.5], [E, 107.8, -16, 40, LOW - 0.1, 0.5], [E, 70.1, 24.5, 40, LOW - 0.1, 0.3], [S, -39.9, 56, 108, 0, 1.3]]) face(d, c, a, b, y0, y1, WET);
    for (let i = 0; i < 9; i++) { const u = r.range(58, 106), n = i % 2; face(E, u, n ? -38 : 27, n ? -26 : 38, n ? 0.2 : u < 70 ? 0 : LOW, (n ? 0.2 : u < 70 ? 0 : LOW) + 1.3, i % 3 ? WET : BRICK); }
  });
  return Object.assign(parts, { doors, lamps });
}

/* -------------------------------------------------------------------- pieces */

function buildMarket(q, { k, at, ob, r, slot }) {
  const trades = ['eels', 'soup', 'salvage']; [74.3, 78.4, 82.4].forEach((u, i) => at(u, -7.2, S, () => { // stalls set out in front of the arches
    const t = trades[i], C = [['#48606d', '#b9ae92'], ['#8a7434', '#c9bb98'], ['#5d6b46', '#b9ae92']][i];
    k.use(tint(F.wood, '#5a4636')); for (const x of [-1.05, 1.05]) k.rbox(x, 1.15, 0.5, 0.08, 2.3, 0.08, 0.012); k.with({ cast: true, prop: q.prop([[u - 1, LOW + 2.35, -6.7, u + 1, LOW + 2.35, -6.7, 0.5]]) }, () => awning(k, 0, 2.6, 2.4, 1.3, C, { drop: 0.3, arms: false }));
    k.with({ glow: slot(i) }, () => { for (const x of [-0.95, 0.95]) lantern(k, x, 1.72, 1.22, 0.62, { col: '#ffd59a', fin: F.oldbrass }); }); k.use(F.iron); for (const x of [-0.95, 0.95]) k.tube([[x, 2.02, 1.22], [x, 2.28, 1.24]], 0.01, 4); // each stall's own light, at the front
    k.use(tint(F.paint, C[0], { r: 0.7 })); k.box(0, 0.44, 0.625, 1.9, 0.6, 0.02, 'lrtbf'); k.use(tint(F.paint, C[1], { r: 0.7 })); for (const x of [-0.62, 0, 0.62]) k.box(x, 0.44, 0.64, 0.5, 0.44, 0.02, 'lrtbf'); // painted panels
    k.use(tint(F.plank, '#7d6350')); k.box(0, 0.42, 0.32, 2.1, 0.84, 0.6, 'lrfk'); k.use(tint(F.wood, '#7d6348')); k.rbox(0, 0.87, 0.32, 2.3, 0.06, 0.74, 0.012, true);
    if (t === 'eels') { for (const x of [-0.75, -0.25, 0.3, 0.8]) k.at(x, 0.9, 0.34, r.range(-0.2, 0.2), () => { k.use(tint(F.wood, '#8a7252')); k.box(0, 0.05, 0, 0.42, 0.1, 0.5, 'lrfk'); k.use(tint(F.paint, '#d5dcdc', { r: 0.5 })); k.box(0, 0.09, 0, 0.4, 0.02, 0.48, 't'); k.use(tint(F.paint, x > 0 ? '#7a8790' : '#4d5a52', { r: 0.18, m: 0.3 })); for (let j = 0; j < 3; j++) k.tube([[-0.15 + j * 0.14, 0.12, -0.2], [-0.1 + j * 0.13, 0.13, 0], [-0.16 + j * 0.15, 0.12, 0.2]], [0.03, 0.035, 0.012], 6, { smooth: 2 }); }); k.use(F.iron); k.tube([[-1.05, 2.1, 0.5], [1.05, 2.1, 0.5]], 0.012, 4); k.use(tint(F.paint, '#6d7a80', { r: 0.2, m: 0.3 })); for (let j = 0; j < 7; j++) k.tube([[-0.9 + j * 0.3, 2.08, 0.5], [-0.88 + j * 0.3, 1.86, 0.52], [-0.9 + j * 0.3, 1.62, 0.5]], [0.01, 0.034, 0.01], 6, { smooth: 2 }); }
    if (t === 'soup') { k.use(F.copper); k.at(-0.4, 0.9, 0.3, 0, () => k.lathe([[0.2, 0], [0.3, 0.1], [0.31, 0.34], [0.33, 0.36], [0.29, 0.36], [0.27, 0.3], [0, 0.3]], 18)); k.use(tint(F.paint, '#b08a3c', { r: 0.4 })); k.at(-0.4, 1.19, 0.3, 0, () => k.lathe([[0.28, 0], [0, 0.005]], 14)); k.use(tint(F.paint, '#d8cbb0', { r: 0.4 })); for (let j = 0; j < 9; j++) k.at(0.2 + (j % 3) * 0.24, 0.9 + (j > 5 ? 0.07 : 0), 0.14 + ((j / 3) | 0) % 2 * 0.24, 0, () => k.lathe([[0.05, 0], [0.1, 0.07], [0.09, 0.07], [0, 0.03]], 10)); k.use(F.iron); k.at(-0.4, 0, 0.32, 0, () => { }); }
    if (t === 'salvage') { for (let j = 0; j < 14; j++) k.at(r.range(-1, 1), 0.92, r.range(0.05, 0.6), r.next() * 6, () => { k.use(r.pick([F.brass, F.copper, F.steel, F.oldbrass, RUST])); r.next() < 0.5 ? k.gear(r.range(0.05, 0.12), 10, 0.02, { spokes: 3 }) : P.keyShape(k, r.range(0.7, 1.2)); }, -PI / 2 + r.range(-0.2, 0.2)); k.use(tint(F.paint, '#3f7f86', { r: 0.1 })); for (let j = 0; j < 4; j++) k.at(-0.8 + j * 0.16, 0.9, 0.12, 0, () => k.lathe([[0.04, 0], [0.045, 0.14], [0.015, 0.2], [0.015, 0.25]], 8)); }
  }, LOW)); for (const u of [74.3, 78.4, 82.4]) { for (const x of [-0.8, 0, 0.8]) ob(u + x, -6.88, 0.45); }
  at(91.2, -7.4, 0.2, () => { P.cask(k, 0.3, 0.8, '#54402f'); k.at(0.62, 0, 0.1, 0, () => P.cask(k, 0.26, 0.6, '#6d4e36')); }, LOW); ob(90.9, -7.35, 0.6);
  at(72.6, -7.3, 0, () => { for (let i = 0; i < 3; i++) k.at(i * 0.1, i * 0.34, 0, i * 0.2, () => P.crate(k, 0.66, 0.32, 0.5, '#6d5844', { open: i === 2 })); }, LOW); ob(72.6, -7.3, 0.55);
  // nets drying, a heap of rope, eel traps
  at(90.6, -6.4, 0.3, () => { k.use(tint(F.cloth, '#6a5a42')); for (let i = 0; i < 4; i++) k.at(0, 0.05 + i * 0.07, 0, i, () => k.ring(0.34 - i * 0.04, 0.045, 18, 5), PI / 2); for (const [x, z] of [[-0.9, 0], [-0.9, 0.7]]) k.at(x, 0.16, z, 0.4, () => { k.use(tint(F.cloth, '#8a6f48')); k.lathe([[0.12, -0.35], [0.18, -0.1], [0.17, 0.2], [0.05, 0.4]], 9); }, 0, PI / 2); }, LOW); ob(90.9, -6.3, 0.85);
  k.with({ cast: false, sway: 6, prop: q.prop([[89.9, LOW + 1.2, -5.8, 89.9, LOW + 1.2, -3, 0.4]]) }, () => { k.use(tint(F.cloth, '#5a5140')); at(89.9, -4.4, W, () => { for (let i = 0; i <= 10; i++) k.tube([[-1.5 + i * 0.3, 1.9, 0], [-1.45 + i * 0.3, 0.55, 0.05]], 0.006, 3); for (let i = 0; i <= 5; i++) k.tube([[-1.5, 1.9 - i * 0.26, 0], [1.5, 1.9 - i * 0.26, 0.02]], 0.006, 3); }, LOW); }); k.use(TARRED); for (const z of [-5.95, -2.85]) { k.rbox(-89.9, LOW + 1, z, 0.09, 2, 0.09, 0.012); ob(89.9, z, 0.12); } for (const z of [-5.2, -4.4, -3.6]) ob(89.9, z, 0.18);
}

/** The tide engine: a wheel in the basin, its shaft over the quay, and the house that has forgotten what it is for. */
function buildWheel(q, { k, at, ob, movers, parts }) {
  const u = 81.2, z = 13.6, R = 3.0, y = -0.9;
  parts.wheel = at(u, z, 0, () => { parts.wheelM = movers.add(k, [0, 0, 0], 'free', (m) => {
    for (const d of [-0.62, 0.62]) { m.use(tint(F.wood, '#4e4236')); m.at(0, 0, d, 0, () => m.ring(R - 0.14, 0.09, 36, 5)); m.use(F.iron); m.at(0, 0, d, 0, () => m.ring(R * 0.62, 0.045, 28, 4)); for (let i = 0; i < 8; i++) { m.use(tint(F.wood, '#5b4b3a')); m.at(0, 0, d, 0, () => m.box(R / 2, 0, 0, R - 0.2, 0.15, 0.1, 'lrtbfk'), 0, (i / 8) * PI * 2); } }
    for (let i = 0; i < 16; i++) { m.use(tint(F.plank, i % 5 === 3 ? '#7d6348' : '#57493a')); m.at(0, 0, 0, 0, () => m.box(R - 0.32, 0, 0, 0.62, 0.07, 1.3, 'lrtbfk'), 0, (i / 16) * PI * 2 + 0.1); }
    m.use(F.iron); m.at(0, 0, 0, 0, () => m.lathe([[0.32, -0.75], [0.32, 0.75], [0.14, 0.8], [0.14, 6.4]], 12), PI / 2); m.at(0, 0, 6.0, 0, () => { m.use(F.oldbrass); m.gear(0.7, 24, 0.16, { spokes: 5 }); });
  }); }, y);
  // the trestle that carries it, one leg on the quay
  k.use(TARRED); for (const dz of [-1.15, 1.15]) for (const s of [-1, 1]) k.tube([[-u + s * 0.12, y - 0.1, z + dz], [-u + s * 1.5, -4.5, z + dz]], 0.13, 6); for (const dz of [-1.15, 1.15]) k.rbox(-u, y - 0.25, z + dz, 0.7, 0.24, 0.3, 0.02, true);
  for (const s of [-1, 1]) { k.rbox(-u + s * 0.7, LOW + 0.85, 16.75, 0.22, 1.75, 0.22, 0.02); ob(u + s * 0.7, 16.75, 0.2); } k.rbox(-u, y - 0.12, 16.75, 1.7, 0.2, 0.26, 0.02, true);
  // the engine house
  at(u, 20.2, N, () => { const X = 4.6, w0 = win(0, 1.0, 2.6, 2.3, { rise: 1.2, d: 0.4 }); k.use(SOOT); wall(k, -X, 0, X, 5.4, [win(-3.0, 0, 1.3, 2.4, { d: 0.4 }), w0, win(3.0, 1.0, 1.1, 1.6, { rise: 0.55 })]); k.use(F.black); k.box(-3.0, 1.2, -0.42, 1.3, 2.4, 0.04, 'f'); k.box(0, 2.1, -0.45, 2.8, 2.6, 0.04, 'f'); windowIn(k, win(3.0, 1.0, 1.1, 1.6, { rise: 0.55 }), { bars: [3, 4], trim: 'none' }); run(k, COURSE, 4.2, -X, X, F.slab); k.at(0, 0, -7, PI, () => { k.use(SOOT); wall(k, -X, 0, X, 5.4); }); for (const s of [-1, 1]) k.at(s * X, 0, -3.5, s * PI / 2, () => { k.use(SOOT); wall(k, -3.5, 0, 3.5, 5.4); }); gableX(k, 9.2, 7, 5.45, 2.2, tint(F.slate, '#4b525c'), { walls: SOOT }); k.use(F.iron); k.at(0, 2.2, -0.3, 0, () => k.gear(0.62, 20, 0.12, { spokes: 5 })); k.use(tint(F.wood, '#54402f')); k.at(-3, 0, -0.3, 0, () => k.box(-0.32, 1.2, 0, 0.62, 2.36, 0.06, 'f'));
    chimney(k, 3.2, 6.2, -4, 5.2, { w: 1.0, d: 1.0, pots: 1, fin: SOOT }); k.use(F.darkwood); k.rbox(0, 4.75, 0.05, 3.6, 0.46, 0.07, 0.015, true); k.use(tint(F.paint, '#c9b58a', { r: 0.9 })); for (let i = 0; i < 11; i++) if (i !== 4) k.box(-1.5 + i * 0.3, 4.75, 0.09, 0.16, 0.26 - (i % 3) * 0.04, 0.01, 'f');
  }, LOW); q.solids.push({ x: -u, z: 20.2, c: -1, s: 0, hw: 4.6, depth: 7, h: LOW + 6.4, y0: LOW });
  // the valve wheel on its pillar, where it is decided who the wind is for
  at(77.9, 18.6, W, () => { k.use(tint(F.stone, '#857b6b')); k.rbox(0, 0.2, 0, 0.6, 0.4, 0.6, 0.04); k.use(F.copper); k.lathe([[0.16, 0.4], [0.16, 0.95], [0.22, 1.0], [0.22, 1.06], [0, 1.08]], 12); k.tube([[0, 0.7, 0.1], [0, 0.7, 0.5], [0, 0.0, 0.62]], 0.07, 7, { smooth: 2 }); k.tube([[0.1, 0.8, 0], [0.6, 0.8, 0], [0.7, 0, 0]], 0.07, 7, { smooth: 2 }); parts.valve = movers.add(k, [0, 1.2, 0], 'free', (m) => { m.at(0, 0, 0, 0, () => { m.use(tint(F.paint, '#8a3f38', { r: 0.4 })); m.ring(0.3, 0.032, 22, 6); for (let i = 0; i < 4; i++) m.at(0, 0, 0, 0, () => m.tube([[0, 0, 0], [0.29, 0, 0]], 0.018, 5), 0, i * E); m.use(F.brass); m.ball(0, 0, 0, 0.06, 8); }, PI / 2); }); }, LOW); ob(77.9, 18.6, 0.42);
  q.wheelAt = { x: -u, z, y, R };
}

function buildFoundry(q, { k, at, ob, put, face, movers, parts, lamp }) {
  at(102, 9.2, E, () => { const X = 5.0, m0 = win(0.4, 0, 3.2, 3.6, { rise: 1.4, d: 0.7 }); // the pouring shed, its mouth open on the yard
    k.use(SOOT); wall(k, -X, 0, X, 5.6, [m0, win(-3.4, 1.4, 1.2, 1.8, { rise: 0.6 }), win(3.7, 1.4, 1.2, 1.8, { rise: 0.6 })]); for (const x of [-3.4, 3.7]) windowIn(k, win(x, 1.4, 1.2, 1.8, { rise: 0.6 }), { bars: [3, 4], trim: 'none', lit: 1 }); k.with({ glow: FIRE, lit: 255 }, () => { k.use(F.black); }); k.use(tint(F.brick, '#3a2a24')); k.quad([-2.1, 0, -4.55], [2.9, 0, -4.55], [2.9, 3.8, -4.55], [-2.1, 3.8, -4.55]); for (const s of [-1, 1]) k.at(0.4 + s * 2.4, 0, -2.6, -s * E, () => wall(k, -2, 0, 2, 3.8)); k.use(tint(F.plaster, '#3b342e')); k.quad([-2, 0.01, 0], [2.8, 0.01, 0], [2.8, 0.01, -4.6], [-2, 0.01, -4.6]); k.use(F.darkwood); k.quad([2.8, 3.8, 0], [-2, 3.8, 0], [-2, 3.8, -4.6], [2.8, 3.8, -4.6]);
    // the cupola: a brick throat with fire in it, and a ladle on a chain
    k.at(0.4, 0, -3.6, 0, () => { k.use(tint(F.brick, '#6d4434')); k.lathe([[1.0, 0], [0.95, 2.2], [0.6, 3.0], [0.55, 3.9]], 14); k.use(F.iron); for (const y of [0.4, 1.5, 2.2]) k.lathe([[1.0, y], [1.04, y + 0.03], [1.03, y + 0.12], [0.98, y + 0.15]], 14); k.with({ glow: FIRE, lit: 255 }, () => { k.use(tint(F.paint, '#ff8a3a', { r: 0.5 })); k.at(0, 0.75, 0.93, 0, () => k.lathe([[0.36, 0], [0, 0.12]], 14), E); k.box(0, 0.16, 1.5, 0.22, 0.04, 1.1, 't'); }); k.use(F.iron); k.at(0, 0.75, 0.97, 0, () => k.ring(0.4, 0.06, 18, 6)); });
    k.use(F.iron); k.tube([[-1.5, 3.4, -1.6], [2.3, 3.4, -1.6]], 0.06, 6); k.tube([[1.4, 3.4, -1.6], [1.4, 1.5, -1.6]], 0.014, 4); k.at(1.4, 0.95, -1.6, 0, () => { k.use(tint(F.iron, '#5a5048')); k.lathe([[0.2, 0], [0.3, 0.12], [0.32, 0.5], [0.28, 0.5], [0.26, 0.4], [0, 0.4]], 14); });
    run(k, COURSE, 4.5, -X, X, F.slab); for (const s of [-1, 1]) k.at(s * X, 0, -4, s * E, () => { k.use(SOOT); wall(k, -4, 0, 4, 5.6); }); k.at(0, 0, -8, PI, () => { k.use(SOOT); wall(k, -X, 0, X, 5.6); }); gableZ(k, 10, 8, 5.6, 2.8, tint(F.slate, '#454a52'), { wallF: SOOT, hole: win(0, 6.2, 1.2, 1.2) }); k.use(F.pane); k.with({ glow: FIRE, lit: 200 }, () => fill(k, win(0, 6.2, 1.2, 1.2), -0.02, [0.02, 0.02, 0.48, 0.48]));
    k.at(-2.6, 0, -5.4, 0, () => { k.use(SOOT); k.lathe([[1.3, 4], [1.15, 7], [0.85, 15], [1.1, 15.3], [1.1, 16], [0.8, 16.1]], 14); k.use(F.iron); for (const y of [8, 10.5, 13]) k.lathe([[1.12 - (y - 7) * 0.037, y], [1.2 - (y - 7) * 0.037, y + 0.04], [1.14 - (y - 7) * 0.037, y + 0.22]], 14); k.smokes.push(k.world(0, 16.4, 0)); });
  }, LOW); q.solids.push({ x: -102, z: 9.2, c: 0, s: 1, hw: 5, depth: 8, h: LOW + 7.6, y0: LOW });
  put(97.2, 14.3, N, LOW, { w: 9.4, d: 6, floors: 2, up: BRICK, gf: SOOT, roof: 'x', rh: 2.2, door: false, shut: '#3f5a66', glow: 11 });
  // the yard: moulds in sand, a bell that came out wrong, bars and coke
  at(98.8, 5.2, 0, () => { k.use(tint(F.wood, '#6a5442')); for (const x of [-0.75, 0.75]) k.rbox(x, 0.16, 0, 0.07, 0.32, 1.1, 0.01); for (const z of [-0.52, 0.52]) k.rbox(0, 0.16, z, 1.5, 0.32, 0.07, 0.01); k.use(tint(F.plaster, '#5b4a38')); k.box(0, 0.26, 0, 1.44, 0.02, 0.98, 't'); k.use(F.black); for (const x of [-0.4, 0.1, 0.5]) k.at(x, 0.275, x * 0.4, 0, () => k.gear(0.16, 9, 0.004, { spokes: 0 }), -E); }, LOW); ob(98.8, 5.2, 0.8);
  at(94.2, 12.9, 0.5, () => { k.use(tint(F.oldbrass, '#7d6240')); k.at(0, 0.42, 0, 0, () => k.lathe([[0.46, -0.42], [0.42, -0.36], [0.33, 0.0], [0.27, 0.34], [0.16, 0.46], [0, 0.48]], 20), 0.32, 0.2); }, LOW); ob(94.2, 12.9, 0.52);
  at(100.6, 13.2, 0, () => { k.use(tint(F.rubble, '#2f2c2b')); for (let i = 0; i < 44; i++) { const a = k.rng.next() * 6.3, d = Math.sqrt(k.rng.next()) * 0.85; k.at(Math.cos(a) * d, 0.42 * (1 - d) + 0.03, Math.sin(a) * d * 0.7, k.rng.next() * 6, () => k.rbox(0, 0, 0, 0.18, 0.13, 0.16, 0.03, true)); } }, LOW); ob(100.6, 13.2, 0.85);
  at(100.9, 6.0, 0, () => { k.use(tint(F.wood, '#54402f')); k.lathe([[0.3, 0], [0.28, 0.62]], 10); k.use(F.steel); k.rbox(0, 0.72, 0, 0.22, 0.18, 0.62, 0.03, true); k.at(0, 0.76, 0.42, 0, () => k.lathe([[0.075, -0.12], [0.02, 0.16]], 8), E); k.rbox(0, 0.84, 0, 0.27, 0.1, 0.5, 0.02, true); }, LOW); ob(100.9, 6.0, 0.4);
  lamp(93.0, 14.0, LOW, 2.8, N);
  // the furnace itself lights the yard, for as long as it burns
  const p = new THREE.Vector3(-99.4, LOW + 1.9, 8.8); q.fireLamp = { x: p.x, z: p.z, y: LOW, h: 1.6, wall: true, fire: true, light: { x: p.x, z: p.z, h: 1.6, lit: 1, bulb: { position: p } }, lit: 1, slot: FIRE, phase: 0, death: -1 };
}

function buildChapel(q, { k, at, ob, movers, parts, lamp }) { // the Chapel of All Hours: a small front under an old tower, and nineteen clocks
  const st = tint(F.stone, '#8f8674'); at(94.6, -16.0, S, () => {
    const X = 3.5, dr = { ...DOOR }; k.use(st); wall(k, -X, 0, X, 5.6 + 1.4, [dr, win(-2.2, 1.2, 0.8, 2.2, { rise: 0.4 }), win(2.2, 1.2, 0.8, 2.2, { rise: 0.4 })]); for (const x of [-2.2, 2.2]) windowIn(k, win(x, 1.2, 0.8, 2.2, { rise: 0.4 }), { bars: [2, 5], trim: 'none', lit: 0.9 });
    gableZ(k, 7, 5, 7.0, 2.8, tint(F.slate, '#4b525c'), { wallF: st, front: 0.25 }); k.at(0, 0, -5, PI, () => { k.use(st); wall(k, -X, 0, X, 7); }); for (const s of [-1, 1]) k.at(s * X, 0, -2.5, s * E, () => { k.use(st); wall(k, -2.5, 0, 2.5, 7); }); doorway(k, { frame: TARRED }); surround(k, dr, 0.2, 0, 0.09);
    clock(k, 0, 5.55, 0.07, 1.0, 5.72, movers); // one that goes, and round it the others, all stopped at the same minute
    const spots = [[-2.75, 5.2, 0.32], [-1.95, 5.95, 0.36], [-1.55, 4.35, 0.27], [-2.6, 4.2, 0.36], [2.7, 5.3, 0.34], [1.9, 6.0, 0.3], [1.6, 4.3, 0.3], [2.55, 4.25, 0.34], [-0.75, 3.55, 0.25], [0.05, 3.35, 0.3], [0.85, 3.6, 0.26], [-2.95, 3.0, 0.25], [2.95, 3.1, 0.27], [-1.15, 7.1, 0.3], [0, 7.35, 0.34], [1.15, 7.1, 0.28], [-1.35, 2.9, 0.22], [1.35, 2.85, 0.22], [0, 8.3, 0.3]];
    spots.forEach(([x, y, R]) => clock(k, x, y, 0.05, R, 0)); q.nineteen = spots.length;
  }, HIGH); q.solids.push({ x: -94.6, z: -16, c: 1, s: 0, hw: 3.5, depth: 6, h: HIGH + 8, y0: HIGH }); q.door('The Chapel of All Hours', -94.6, HIGH, -16, S, { style: 'studded', c: '#4a4038' }, 0);
  lamp(92.0, -15.95, HIGH, 2.9, S); lamp(97.3, -15.95, HIGH, 2.9, S);
  at(97.5, -11.4, W, () => { k.use(tint(F.wood, '#54402f')); k.rbox(0, 0.05, 0, 0.5, 0.1, 0.4, 0.02); k.lathe([[0.1, 0.1], [0.06, 0.4], [0.07, 0.9]], 8); k.rbox(0, 0.96, 0, 0.62, 0.06, 0.44, 0.012, true); k.use(F.brass); k.at(-0.12, 1.0, 0.02, 0, () => k.gear(0.1, 14, 0.02, { spokes: 4 }), -E); }, HIGH); ob(97.55, -11.4, 0.36);
}
/** A clock face on a wall: hands stopped at ten past four unless movers drives them. */
function clock(k, x, y, z, R, hour, movers) {
  k.at(x, y, z, 0, () => {
    k.use(R > 0.5 ? F.oldbrass : k.rng.pick([F.oldbrass, TARRED, RUST, GREEN])); k.with({ cast: false }, () => k.ring(R, R * 0.12, R > 0.5 ? 32 : 18, 5)); k.use(F.dial); k.with({ lit: R > 0.5 ? 200 : 60, glow: ALWAYS, cast: false }, () => { const q = (t) => [0.75 + Math.cos(t) * 0.24, 0.75 + Math.sin(t) * 0.24], n = R > 0.5 ? 24 : 14; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; k.tri3([0, 0, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(b) * R, Math.sin(b) * R, 0], [[0.75, 0.75], q(a), q(b)]); } });
    if (movers) { for (const w of ['hour', 'minute']) movers.add(k, [0, 0, 0.03], w, (m) => { m.use(F.black); const L = R * (w === 'hour' ? 0.5 : 0.8); m.box(0, L / 2 - 0.08, 0, 0.07 * R, L, 0.012, 'lrtf'); }, { cast: false }); } else k.stopped.push({ m: k.m.clone(), R }); // their hands are index.js's, in case somebody winds them
  });
}

/** Up from the Fish Quay to the lane: a cage on a rope, and a counterweight that has seen better days. */
function buildLift(q, { k, at, ob, movers, parts }) {
  const u = 85.6, z = -9.0; k.use(TARRED); for (const s of [-1, 1]) k.with({ prop: q.prop([[u - s * 0.95, LOW, z, u - s * 0.95, 6, z, 0.1]]) }, () => { k.rbox(-u + s * 0.95, 1.7, z, 0.16, 8.6, 0.16, 0.02); ob(u + s * 0.95, -7.9, 0.12); }); k.rbox(-u, 6.0, z, 2.3, 0.22, 0.26, 0.02, true); k.use(F.oldbrass); k.at(-u, 5.72, z, 0, () => k.gear(0.34, 16, 0.08, { spokes: 4 })); k.use(TARRED); k.tube([[-u, 6.0, z], [-u, 5.4, z - 1.4]], 0.07, 5);
  at(u, z, 0, () => { parts.cage = movers.add(k, [0, 0, 0], 'free', (m) => { m.use(DECK); m.rbox(0, -0.04, 0, 1.6, 0.09, 1.5, 0.012, true); m.use(F.iron); for (const x of [-0.75, 0.75]) for (const d of [-0.68, 0.68]) m.tube([[x, 0, d], [x, 1.05, d]], 0.022, 4); for (const x of [-0.75, 0.75]) m.tube([[x, 1.05, -0.68], [x, 1.05, 0.68]], 0.024, 5); m.tube([[-0.75, 1.0, 0], [0, 2.5, 0], [0.75, 1.0, 0]], 0.016, 4); m.at(0, 2.55, 0, 0, () => m.ring(0.07, 0.02, 8, 4)); m.use(tint(F.cloth, '#8a7a5c')); m.tube([[0, 2.6, 0], [0, 9, 0]], 0.02, 4); }); });
  k.use(TARRED); k.rbox(-u, LOW + 0.02, -8.0, 1.8, 0.06, 0.5, 0.01, true); q.lift = { x: -u, z, low: LOW, high: HIGH };
}
function washtub(k, at, ob, u, z) { at(u, z, 0, () => { k.use(tint(F.plank, '#7d6348')); k.lathe([[0.4, 0.3], [0.5, 0.78], [0.47, 0.78], [0.44, 0.62], [0, 0.62]], 16); k.use(F.iron); for (const y of [0.4, 0.68]) k.lathe([[0.42 + (y - 0.3) * 0.22, y], [0.435 + (y - 0.3) * 0.22, y + 0.03]], 16); k.use(tint(F.wood, '#54402f')); for (let i = 0; i < 3; i++) { const a = i * 2.1; k.tube([[Math.cos(a) * 0.3, 0.32, Math.sin(a) * 0.3], [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42]], 0.03, 5); } k.use(tint(F.paint, '#dfe6e4', { r: 0.6 })); for (let i = 0; i < 9; i++) k.ball(Math.cos(i * 2.4) * 0.26, 0.66, Math.sin(i * 2.4) * 0.26, 0.09, 6); k.use(F.cloth, '#c9bda2'); k.at(0.34, 0.8, 0.1, 0.4, () => k.box(0, -0.12, 0, 0.3, 0.34, 0.03, 'lrtfk')); }, HIGH); ob(u, z, 0.55); }

function bargeLook(b, len, hull, trim, load, r) {
  const L = len / 2; b.use(tint(F.plank, hull)); b.extrude([[-0.9, 0.62], [-0.62, -0.35], [0.62, -0.35], [0.9, 0.62]], -L, L); for (const s of [-1, 1]) b.at(0, 0, s * L, s > 0 ? 0 : PI, () => { b.tri3([-0.9, 0.62, 0], [0, -0.3, 0], [0, 0.72, 0.9]); b.tri3([0, -0.3, 0], [0.9, 0.62, 0], [0, 0.72, 0.9]); });
  b.use(tint(F.wood, trim)); for (const s of [-1, 1]) b.rbox(s * 0.9, 0.66, 0, 0.1, 0.12, len, 0.02, true); b.use(DECK); b.box(0, 0.5, 0, 1.7, 0.05, len, 't');
  if (load === 'home') { b.use(tint(F.wood, trim)); b.rbox(0, 1.05, -L * 0.42, 1.36, 1.0, len * 0.42, 0.05, true); b.use(tint(F.cloth, '#5d5a4c')); b.lathe([[0.8, 1.52], [0.6, 1.68], [0, 1.75]], 4, { a0: PI / 4, a1: PI / 4 + PI * 2 }); b.use(F.pane); b.with({ glow: 11, lit: 255 }, () => { for (const s of [-1, 1]) b.at(s * 0.69, 1.1, -L * 0.42, s * E, () => { b.card(-0.4, 0, 0.01, 0.34, 0.34, [0.02, 0.02, 0.48, 0.48]); b.card(0.4, 0, 0.01, 0.34, 0.34, [0.52, 0.02, 0.98, 0.48]); }); }); b.use(F.iron); b.cyl(0.3, 1.5, -L * 0.6, 0.07, 0.07, 0.9, 8); b.at(-0.35, 0.52, L * 0.3, 0, () => P.crate(b, 0.5, 0.35, 0.4)); b.at(0.3, 0.52, L * 0.55, 0.4, () => P.cask(b, 0.2, 0.5)); b.use(F.cloth, '#a5583a'); b.box(-0.3, 1.8, -L * 0.1, 0.5, 0.05, 0.3, 'lrtbfk'); }
  if (load === 'coal') { b.use(tint(F.rubble, '#2f2c2b')); for (let i = 0; i < 40; i++) b.at(r.range(-0.6, 0.6), 0.56 + r.next() * 0.3, r.range(-L * 0.8, L * 0.6), r.next() * 6, () => b.rbox(0, 0, 0, 0.24, 0.17, 0.22, 0.03, true)); }
  if (load === 'crates') for (let i = 0; i < 6; i++) b.at(-0.32 + (i % 2) * 0.62, 0.52 + (i > 3 ? 0.4 : 0), -L * 0.6 + ((i % 4) >> 1) * 0.8 + (i > 3 ? 0.3 : 0), i * 0.3, () => P.crate(b, 0.55, 0.4, 0.55, i % 2 ? '#96704a' : '#7d6348'));
}
function skiffLook(b) { b.extrude([[-0.55, 0.42], [-0.36, -0.12], [0.36, -0.12], [0.55, 0.42]], -1.1, 1.1); b.at(0, 0, 1.1, 0, () => { b.tri3([-0.55, 0.42, 0], [0, -0.1, 0], [0, 0.5, 0.7]); b.tri3([0, -0.1, 0], [0.55, 0.42, 0], [0, 0.5, 0.7]); }); b.use(tint(F.wood, '#8a6a48')); for (const z of [-0.5, 0.4]) b.box(0, 0.32, z, 1.0, 0.05, 0.24, 'tbfk'); b.use(F.pale); b.tube([[-0.5, 0.4, -0.9], [0.4, 0.5, 1.2]], 0.025, 5); }
