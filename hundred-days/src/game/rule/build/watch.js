/**
 * The Watch's city: blue and white, and dead straight. A painted walk to the stools with a rope down one side of it, a gate and a
 * box across three streets, long flags on whatever stands upright, seventeen numbers on a board, a gallery over the north street.
 * What is wrong with it comes on at the end: doors with boards across, slips on them, fewer numbers.
 */
import { F, tint } from '../../city/kit.js';
import { BOARD, KEPT, LINE, ROPE, STREET, WALK, inStreet, outward } from '../layout.js';
import { paper } from '../../city/props.js';
import { C, E, PI, hang, mast, number, paint, rope, stripe, timber, wood } from './shapes.js';

const BLUE = paint(C.blue, 0.45), WHITE = paint(C.white, 0.55), BOARDS = tint(F.plank, '#3f6aa8', { r: 0.6 });
/** Numbers on the board, in the Assessor's order. */
const SEVENTEEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
/** Row houses in the kept streets whose people are under the line: from day 70 their doors are shut for them. (Nobody the game knows lives there.) */
export const NAILED = ['s16', 's17', 's20', 's21', 's24', 's26'];

export function sentryBox(k) {
  for (let i = 0; i < 6; i++) { k.use(i % 2 ? WHITE : BLUE); const y = 0.1 + i * 0.35; k.box(0, y + 0.175, -0.42, 0.94, 0.35, 0.05, 'fk'); for (const s of [-1, 1]) k.box(s * 0.46, y + 0.175, -0.02, 0.05, 0.35, 0.84, 'lrf'); }
  k.use(WHITE); k.rbox(0, 0.05, 0, 1.06, 0.1, 1.0, 0.02); k.extrude([[-0.49, 1.78], [-0.3, 2.0], [0, 2.08], [0.3, 2.0], [0.49, 1.78], [0.49, 2.22], [-0.49, 2.22]], 0.36, 0.42);
  k.use(tint(F.slate, '#2d5596', { r: 0.5 })); const R = 0.64, p = [[-R, 2.2, R], [R, 2.2, R], [R, 2.2, -R], [-R, 2.2, -R]]; for (let i = 0; i < 4; i++) k.tri3(p[i], p[(i + 1) % 4], [0, 2.95, 0], [[0, 0], [1.2, 0], [0.6, 0.9]]); k.quad(p[3], p[2], p[1], p[0]);
  k.use(F.brass); k.with({ cast: false }, () => { k.tube([[0, 2.9, 0], [0, 3.7, 0]], 0.018, 4); k.ball(0, 3.73, 0, 0.05, 6); }); hang(k, 0.26, 3.68, 0, 0, 0.5, 0.3, C.blue, { band: null, n: 1, sway: 1.4 });
}
/** The rope and the gate across one street. The gate's own rope is drawn by itself (index.js), since it is lifted. */
function gate(name, still) {
  const o = outward(name), at = (d, l) => inStreet(name, d, l), P = [-2.72, -ROPE.post, ROPE.post], c = at(ROPE.d, 0), b = at(ROPE.d + 0.35, ROPE.box), solid = [], seg = (l0, l1) => { const n = Math.ceil((l1 - l0) / 0.4); for (let i = 0; i <= n; i++) { const q = at(ROPE.d, l0 + (l1 - l0) * i / n); solid.push([q.x, q.z, 0.12]); } };
  seg(-2.72, -ROPE.post); seg(ROPE.post, 1.6); solid.push([b.x, b.z, 0.58]);
  return { id: `gate:${name}`, x: c.x, z: c.z, reach: 3, still, solid, draw: (k, T) => {
    for (const l of P) { const q = at(ROPE.d, l), h = Math.abs(l) < 1 ? 1.28 : 1.1; T.prop([[q.x, 0, q.z, q.x, h, q.z, 0.09]], () => mast(k, q.x, q.z, h, C.blue, C.white, { r: 0.06, bands: 5, n: 8 })); }
    const r = (a, l) => { const p = at(ROPE.d, a), q = at(ROPE.d, l); for (const y of [0.98, 0.56]) rope(k, [p.x, y, p.z], [q.x, y, q.z], 0.09, y > 0.8 ? '#f0ead8' : '#3f6fb5', 0.026); }; r(-2.72, -ROPE.post); r(ROPE.post, 1.72);
    T.prop([[b.x, 0.4, b.z, b.x, 2.4, b.z, 0.55]], () => k.at(b.x, 0, b.z, o + PI, () => sentryBox(k)));
    // the painted line where one stops, and the two that lead to it
    { const p = at(ROPE.d - 1.5, -2.6), q = at(ROPE.d - 1.5, 2.6); stripe(k, p.x, p.z, q.x, q.z, 0.16, C.white); const p2 = at(ROPE.d - 1.72, -2.6), q2 = at(ROPE.d - 1.72, 2.6); stripe(k, p2.x, p2.z, q2.x, q2.z, 0.1, C.blue); }
  } };
}
/** Straight lines on the stones from a street to the middle. */
const avenue = (k, name, d0, d1) => { for (const s of [-1, 1]) { const a = inStreet(name, d0, s * 1.25), b = inStreet(name, d1, s * 1.25); stripe(k, a.x, a.z, b.x, b.z, 0.13, C.white); const c = inStreet(name, d0, s * 1.45), d = inStreet(name, d1, s * 1.45); stripe(k, c.x, c.z, d.x, d.z, 0.14, C.blue); } };

export function watch(T, { stage, order, post, few }) {
  const { W } = T, out = [], B = Object.fromEntries(W.buildings.map((b) => [b.name || b.id, b])), at = (b, lx, y, lz) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.pos.x + c * lx + s * lz, y, b.pos.z - s * lx + c * lz]; };
  const flag = (k, b, lx, top, h, w = 0.62) => { const p = at(b, lx, top, 0.34); k.at(p[0], 0, p[2], b.yaw, () => { k.use(F.brass); k.with({ cast: false }, () => { k.tube([[-w / 2 - 0.08, top + 0.02, 0], [w / 2 + 0.08, top + 0.02, 0]], 0.02, 4); k.tube([[0, top + 0.02, -0.36], [0, top + 0.02, 0.02]], 0.018, 4); }); }); hang(k, p[0], top, p[2], b.yaw, w, h, C.blue, { band: C.white, tail: 'swallow', bottom: C.white, n: 4 }); };

  if (stage === 1) { // the first evening: a chalk line, a rope on iron stakes, one flag
    out.push({ id: 'w1:line', x: 9, z: LINE.z, reach: 4, draw: (k) => { stripe(k, LINE.x0 - 0.4, LINE.z - 0.55, LINE.x1, LINE.z - 0.55, 0.08, '#f4f1e6'); stripe(k, LINE.x0 - 0.4, LINE.z + 0.55, LINE.x1, LINE.z + 0.55, 0.08, '#f4f1e6'); for (let i = 0; i < 9; i++) { const x = LINE.x0 + i * 0.95 - 0.47; stripe(k, x, LINE.z - 0.3, x, LINE.z + 0.3, 0.05, '#f4f1e6'); } } });
    out.push({ id: 'w1:rope', x: 0, z: -ROPE.d, reach: 3, draw: (k) => { for (const l of [-2.6, -ROPE.post, ROPE.post, 2.6]) { const q = inStreet('north', ROPE.d, l); k.use(F.iron); k.at(q.x, 0, q.z, 0, () => k.lathe([[0.2, 0], [0.2, 0.03], [0.03, 0.05], [0.022, 0.95], [0.04, 0.98], [0, 1.02]], 7)); } for (const s of [-1, 1]) { const a = inStreet('north', ROPE.d, s * 2.6), b = inStreet('north', ROPE.d, s * ROPE.post); rope(k, [a.x, 0.92, a.z], [b.x, 0.92, b.z], 0.12, '#e6dcc0', 0.022); } },
      solid: [-2.6, -2.15, -1.7, -1.25, -ROPE.post, ROPE.post, 1.25, 1.7, 2.15, 2.6].map((l) => { const q = inStreet('north', ROPE.d, l); return [q.x, q.z, 0.12]; }) });
    out.push({ id: 'w1:flag', x: 6.9, z: -16.5, reach: 3, y: 4, draw: (k) => { flag(k, B['Watch House'], -3.35, 6.4, 3.6); flag(k, B['Watch House'], 3.35, 6.4, 3.6); } });
    return out;
  }

  /* ---------------- the walk to the stools ---------------- */
  const posts = [0, 1, 2, 3, 4].map((i) => LINE.x0 + 0.2 + i * (LINE.x1 - LINE.x0 - 0.2) / 4);
  out.push({ id: 'lane', x: 9.2, z: LINE.rope, reach: 4, solid: Array.from({ length: 17 }, (_, i) => [posts[0] + i * (posts[4] - posts[0]) / 16, LINE.rope, 0.13]), draw: (k, T2) => {
    stripe(k, 5.1, LINE.z, 18.6, LINE.z, 1.12, C.blue, 0.013); for (const s of [-1, 1]) stripe(k, 5.1, LINE.z + s * 0.66, 18.6, LINE.z + s * 0.66, 0.15, C.white, 0.013);
    for (let i = 0; i < 9; i++) { const x = LINE.x0 - 0.47 + i * 0.95; stripe(k, x, LINE.z - 0.5, x, LINE.z + 0.5, 0.07, C.white, 0.02); }
    posts.forEach((x) => T2.prop([[x, 0, LINE.rope, x, 1.2, LINE.rope, 0.09]], () => mast(k, x, LINE.rope, 1.2, C.blue, C.white, { r: 0.062, bands: 5, n: 8 })));
    for (let i = 0; i < 4; i++) for (const y of [0.98, 0.58]) rope(k, [posts[i], y, LINE.rope], [posts[i + 1], y, LINE.rope], 0.1, y > 0.8 ? '#f0ead8' : '#3f6fb5', 0.026);
  } });
  out.push({ id: 'lines', x: 0, z: 0, reach: 12, draw: (k) => { avenue(k, 'west', 5.2, 45.5); avenue(k, 'south', 5.2, 44); avenue(k, 'north', 5.2, 44); } });

  /* ---------------- the board ---------------- */
  const yaw = Math.atan2(13.3 - BOARD.x, 2 - BOARD.z), seven = order === 'hard', bx = Math.cos(yaw), bz = -Math.sin(yaw);
  out.push({ id: `board:${stage}${seven ? 7 : ''}`, x: BOARD.x, z: BOARD.z, reach: 1.6, solid: [[BOARD.x + bx * 1.22, BOARD.z + bz * 1.22, 0.14], [BOARD.x - bx * 1.22, BOARD.z - bz * 1.22, 0.14]], draw: (k, T2) => T2.prop([[BOARD.x - bx, 2.9, BOARD.z - bz, BOARD.x + bx, 2.9, BOARD.z + bz, 0.8]], () => k.at(BOARD.x, 0, BOARD.z, yaw, () => {
    for (const s of [-1, 1]) k.at(s * 1.22, 0, 0, 0, () => mast(k, 0, 0, 4.15, C.blue, C.white, { r: 0.07, bands: 8, n: 8 }));
    k.use(BOARDS); k.box(0, 2.95, 0, 2.4, 1.9, 0.07, 'lrtbfk'); k.use(WHITE); for (const y of [2.0, 3.9]) k.box(0, y, 0.01, 2.56, 0.1, 0.12, 'lrtbf'); for (const s of [-1, 1]) k.box(s * 1.18, 2.95, 0.01, 0.1, 1.9, 0.11, 'lrf');
    k.use(tint(F.slate, '#2d5596', { r: 0.5 })); k.quad([-1.45, 3.95, 0.3], [1.45, 3.95, 0.3], [1.3, 4.22, 0], [-1.3, 4.22, 0]); k.quad([1.45, 3.95, -0.3], [-1.45, 3.95, -0.3], [-1.3, 4.22, 0], [1.3, 4.22, 0]);
    SEVENTEEN.forEach((n, i) => { const row = Math.floor(i / 6), col = i % 6, x = -0.93 + col * 0.372 + (row === 2 ? 0.186 : 0), y = 3.5 - row * 0.55, gone = seven && n > 7; k.use(paint(gone ? '#27508f' : '#f6f2e6', 0.4)); k.with({ cast: false }, () => k.box(x, y, 0.05, 0.31, 0.44, 0.03, 'lrtbf')); if (!gone) number(k, n, x, y, 0.068, 0.26, '#1d3f78', 0.2); });
  })) });

  /* ---------------- flags ---------------- */
  out.push({ id: 'flags', x: 0, z: 0, reach: 17, draw: (k, T2) => {
    for (const l of W.lamps) { const d = Math.hypot(l.x, l.z); if (d > 20 && (few || (Math.abs(l.z) < 3 && l.x > 0))) continue; // (the east street isn't kept, and hasn't any)
      const a = Math.atan2(l.x, l.z), street = d > 20, y = l.h - 0.35, w = street ? 0.6 : 0.52, h = street ? 2.0 : 1.75, tx = Math.cos(a), tz = -Math.sin(a), s = street ? (Math.abs(l.x) > Math.abs(l.z) ? (l.z < 0 ? -1 : 1) * Math.sign(-tz || 1) * -1 : 1) : 1;
      k.with({ prop: l.prop }, () => { k.use(F.brass); const cx = l.x + tx * s * (w / 2 + 0.12), cz = l.z + tz * s * (w / 2 + 0.12); k.with({ cast: false }, () => k.tube([[l.x, y, l.z], [l.x + tx * s * (w + 0.22), y, l.z + tz * s * (w + 0.22)]], 0.018, 4)); hang(k, cx, y, cz, a, w, h, C.blue, { band: C.white, tail: 'swallow', bottom: C.white, n: 3 }); }); }
    for (const n of ['Watch House', 'Lantern House', 'Hall of Records', 'Clockmaker Court', 'The Mender', 'Weller House', 'The Slack Spring', 'Tallow House', 'Gearwright Hall', 'Sundial House', 'Copperleaf']) T2.prop([-1, 1].map((s) => { const p = at(B[n], s * 3.4, 0, 0.36); return [p[0], 2.5, p[2], p[0], 5.8, p[2], 0.32]; }), () => { for (const s of [-1, 1]) flag(k, B[n], s * 3.4, 6.1, 3.9); });
    for (const n of KEPT) for (const d of few ? [29, 38] : [29, 33.5, 38, 42.4]) T2.prop([-1, 1].map((s) => { const p = inStreet(n, d, s * 2.72); return [p.x, 3, p.z, p.x, 5.2, p.z, 0.36]; }), () => { for (const s of [-1, 1]) { const p = inStreet(n, d, s * 2.72), a = outward(n); k.with({ cast: false }, () => { k.use(F.brass); const q = inStreet(n, d, s * 3.25), r = inStreet(n, d, s * 2.3); k.tube([[q.x, 5.3, q.z], [r.x, 5.3, r.z]], 0.022, 4); }); hang(k, p.x, 5.27, p.z, a, 0.74, 2.5, C.blue, { band: C.white, tail: 'swallow', bottom: C.white, n: 3 }); } });
  } });

  /* ---------------- the ropes ---------------- */
  for (const n of KEPT) out.push(gate(n, true));

  /* ---------------- the gallery over the north street ---------------- */
  { const L = B['Lantern House'], G = B['Watch House'], y = WALK.y, a = at(L, 3.7, y, 0.72), b = at(G, -3.7, y, 0.72), foot = at(L, -3.72, 0, 0.72), box = (h, x0, x1) => { const m = at(h, (x0 + x1) / 2, 0, 0.72); return [m[0], m[2], h.yaw, (x1 - x0) / 2, 0.52, y]; };
    out.push({ id: 'walk', x: 0, z: -17.6, reach: 5, y: 3, solid: [[a[0], a[2], 0.13], [b[0], b[2], 0.13]].filter(() => false), high: [box(L, -3.35, 3.9), box(G, -3.9, -2.05), [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2, 0, Math.abs(b[0] - a[0]) / 2 + 0.3, 0.52, y]],
      climbs: [{ id: 'gallery', kind: 'ladder', pts: [vec(at(L, -3.8, 0, 0.72)), vec(at(L, -3.8, y, 0.72))], yaw: L.yaw + E }, { id: 'gallery-up', kind: 'rungs', pts: [vec(at(G, -3.05, y + 0.05, 0.2)), vec(at(G, -3.05, 7.27, 0.2))], yaw: G.yaw + PI }],
      draw: (k, T2) => { void foot; const deck = (x0, x1, open) => { k.use(tint(F.plank, '#8fa5c0', { r: 0.8 })); k.box((x0 + x1) / 2, y - 0.05, 0.72, x1 - x0, 0.08, 1.04, 'lrtbfk'); k.use(BLUE); k.box((x0 + x1) / 2, y - 0.16, 1.24, x1 - x0, 0.22, 0.06, 'lrbfk'); k.use(WHITE); k.box((x0 + x1) / 2, y + 0.92, 1.22, x1 - x0, 0.07, 0.07, 'lrtbfk'); const n = Math.max(2, Math.round((x1 - x0) / 0.62)); for (let i = 0; i <= n; i++) { k.use(i % 2 ? WHITE : BLUE); k.box(x0 + (x1 - x0) * i / n, y + 0.46, 1.22, 0.05, 0.9, 0.05, 'lrfk'); } if (!open) for (let x = x0 + 0.5; x < x1; x += 2.4) timber(k, [x, y - 1.1, 0.05], [x, y - 0.1, 1.05], 0.09, WHITE); };
        k.at(L.pos.x, 0, L.pos.z, L.yaw, () => deck(-3.3, 3.75)); k.at(G.pos.x, 0, G.pos.z, G.yaw, () => deck(-3.75, -2.1));
        const w = Math.abs(b[0] - a[0]); const caps = [[a[0], y + 0.3, a[2], b[0], y + 0.3, b[2], 1.0]]; T2.prop(caps, () => { k.at((a[0] + b[0]) / 2, 0, a[2] - 0.72, 0, () => deck(-w / 2 - 0.1, w / 2 + 0.1, true)); hang(k, 0, y - 0.22, a[2] + 0.5, 0, 1.5, 0.0001, C.blue, { n: 1 }); });
        // a cloth over the parapet, with the hour glass of the Watch on it
        const veil = [[-0.8, y + 0.3, a[2] + 0.56, 0.8, y + 0.3, a[2] + 0.56, 1.15]]; T2.prop(veil, () => { hang(k, 0, y + 0.86, a[2] + 0.56, 0, 1.5, 1.05, C.blue, { bottom: C.white, n: 2, sway: 0.4 }); k.use(WHITE); k.with({ cast: false }, () => { for (const s of [1, -1]) k.tri3([0, y + 0.35, a[2] + 0.6], [s * 0.26, y + 0.35 + 0.4, a[2] + 0.6], [s * -0.26, y + 0.35 + 0.4, a[2] + 0.6], null); k.tri3([0, y + 0.35, a[2] + 0.6], [-0.26, y - 0.05, a[2] + 0.6], [0.26, y - 0.05, a[2] + 0.6]); k.tri3([0, y + 0.35, a[2] + 0.6], [0.26, y + 0.75, a[2] + 0.6], [-0.26, y + 0.75, a[2] + 0.6]); }); });
      } }); }

  /* ---------------- what it does to the houses ---------------- */
  if (stage >= 3 && !post) for (const n of NAILED) { const b = W.buildings.find((q) => q.id === n), p = at(b, 0, 1.2, 0.4); out.push({ id: `nailed:${n}`, x: p[0], z: p[2], reach: 1.2, y: 1, draw: (k) => k.at(b.pos.x, 0, b.pos.z, b.yaw, () => { for (const [y, r] of [[0.75, 0.16], [1.3, -0.12], [1.85, 0.08]]) k.at(0, y, 0.12, 0, () => { k.use(wood('#b99a6c', 0.9)); k.box(0, 0, 0, 1.5, 0.17, 0.045, 'lrtbf'); k.use(F.iron); k.with({ cast: false }, () => { for (const s of [-1, 1]) k.box(s * 0.66, 0, 0.026, 0.035, 0.035, 0.012, 'lrtbf'); }); }, 0, r); k.use(paint('#f6f2e6', 0.9)); k.with({ cast: false }, () => { k.at(0.08, 1.56, 0.16, 0, () => k.box(0, 0, 0, 0.3, 0.4, 0.004, 'f'), 0, -0.06); k.use(BLUE); k.at(0.08, 1.56, 0.163, 0, () => { k.box(0, 0.13, 0, 0.22, 0.05, 0.004, 'f'); }, 0, -0.06); }); }) }); }

  if (stage >= 3) out.push({ id: 'slips:3', x: 0, z: 0, reach: 30, draw: (k) => { for (const b of W.buildings) if (b.type === 'scenery' ? Math.abs(b.pos.x) < 4 || b.pos.x < 0 : ['Tallow House', 'Weller House', 'Clockmaker Court', 'Lantern House', 'Copperleaf'].includes(b.name)) k.at(b.pos.x, 0, b.pos.z, b.yaw, () => { for (let i = 0; i < 3; i++) paper(k, 0.92 + (i % 2) * 0.33, 1.42 + i * 0.3, 0.13, 0.27, (i - 1) * 0.07, 0, 3 + i * 2); }); } });

  /* ---------------- over the canal: the bridge's far end ---------------- */
  out.push({ id: 'west:bridge', west: true, x: -57, z: 0, reach: 4, solid: [[-57.2, -2.6, 0.55], [-57.0, 2.35, 0.12], [-58.7, 2.7, 0.12], [-59.6, -2.9, 0.12]], draw: (k, T2) => {
    T2.prop([[-57.2, 0.4, -2.6, -57.2, 2.4, -2.6, 0.55]], () => k.at(-57.2, 0, -2.6, -E, () => sentryBox(k)));
    for (const [x, z] of [[-57.0, 2.35], [-58.7, 2.7], [-59.6, -2.9]]) T2.prop([[x, 0, z, x, 4.2, z, 0.12]], () => { mast(k, x, z, 4.2, C.blue, C.white, { r: 0.065, bands: 8, n: 8 }); k.use(F.brass); k.with({ cast: false }, () => k.tube([[x, 4.0, z], [x, 4.0, z - Math.sign(z) * 0.86]], 0.02, 4)); hang(k, x, 3.98, z - Math.sign(z) * 0.46, E, 0.68, 2.3, C.blue, { band: C.white, tail: 'swallow', bottom: C.white, n: 3 }); });
    for (const s of [-1, 1]) { stripe(k, -56.6, s * 1.25, -63.6, s * 1.25, 0.13, C.white, 0.016); stripe(k, -56.6, s * 1.45, -63.6, s * 1.45, 0.14, C.blue, 0.016); }
  } });
  void STREET; return out;
}
import * as THREE from 'three';
const vec = (a) => new THREE.Vector3(...a);
