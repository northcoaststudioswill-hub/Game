/**
 * The twelve houses on the plaza, each with its own trade and silhouette, and the rows along the streets.
 *
 * A building is written in its own frame (front at z = 0 facing +z, door in the middle, body W wide and 9 m
 * deep behind it). It may lean out over the pavement above head height but never narrows the doorway:
 * the leaf swings out to 1.1 m. `ex` is the side that can be seen from a street (-1 left, 1 right, 0 none).
 */
import { F, tint, until, from } from './kit.js';
import { wall, windowIn, surround, flowerBox, quoins, run, CORNICE, COURSE, PLINTH, dentils, doorway, doorcase, gableX, gableZ, gableWall, hip, mansard, dormer, chimney, gutter, beam, timbers, corbels, balcony, awning, signBoard, bracket, lantern, ivy, fill } from './masonry.js';

const D = 9, DOOR = { x: 0, y: 0, w: 1.1, h: 2.35, d: 0 };
const win = (x, y, w, h, o) => ({ x, y, w, h, ...o });

/** Side and back walls of the body, with windows on the side that shows. */
function shell(k, W, H, fin, ex, { y0 = 0, st = {}, rows = [], backFin = fin, d0 = 0 } = {}) {
  for (const s of [-1, 1]) k.at(s * W / 2, 0, -(D + d0) / 2, s * Math.PI / 2, () => {
    const L = (D - d0) / 2, holes = ex === s || ex === 2 ? rows.flatMap((r) => (r.xs || [-2.4, 0.4, 2.8]).map((x) => win(x, r.y, r.w || 0.95, r.h || 1.5, { d: 0.16, rise: r.rise }))) : [];
    k.use(fin); wall(k, -L, y0, L, H, holes, 0); holes.forEach((o) => windowIn(k, o, { trim: 'stone', ...st }));
    if (ex === s || ex === 2) { quoins(k, -L, y0, H, -1, st.trimF || F.trim); if (y0 === 0) run(k, PLINTH, 0, -L, L, F.dark); }
  });
  k.at(0, 0, -D, Math.PI, () => { k.use(backFin); wall(k, -W / 2, y0, W / 2, H, []); });
}
const cap = (k, W, y, fin = F.lead, d0 = 0) => { k.use(fin); k.quad([-W / 2, y, d0], [W / 2, y, d0], [W / 2, y, -D], [-W / 2, y, -D]); };
/** Weather vane on a moving spindle. */
function vane(k, movers, x, y, z, kind = 'arrow') {
  k.use(F.iron); k.tube([[x, y, z], [x, y + 1.0, z]], 0.025, 6); for (const [a, b] of [[0.3, 0], [0, 0.3]]) k.tube([[x - a, y + 0.55, z - b], [x + a, y + 0.55, z + b]], 0.012, 4); k.use(F.brass); k.ball(x, y + 0.34, z, 0.08, 8);
  movers.add(k, [x, y + 1.0, z], 'vane', (q) => {
    q.use(F.oldbrass); q.tube([[-0.42, 0, 0], [0.4, 0, 0]], 0.016, 5); q.extrude([[0.36, -0.1], [0.62, 0], [0.36, 0.1]], -0.012, 0.012);
    if (kind === 'rook') q.extrude([[-0.44, 0.02], [-0.16, 0.08], [0.02, 0.05], [0.1, 0.14], [0.2, 0.2], [0.32, 0.17], [0.22, 0.27], [0.1, 0.27], [-0.04, 0.2], [-0.2, 0.2]].reverse(), -0.014, 0.014); else q.extrude([[-0.5, -0.12], [-0.28, 0], [-0.5, 0.12], [-0.6, 0]], -0.012, 0.012);
  });
}
function pipeRun(k, pts, r = 0.055, fin = F.copper) { k.use(fin); k.tube(pts, r, 8); k.with({ cast: false }, () => { for (const p of pts.slice(1, -1)) k.ball(p[0], p[1], p[2], r * 1.45, 8); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.1), vert = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]); for (let j = 1; j <= n; j++) { const t = j / (n + 1), c = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t); if (vert) k.cyl(c[0], c[1] - 0.04, c[2], r * 1.5, r * 1.5, 0.08, 8); else k.box(c[0], c[1], c[2], 0.07, r * 2.9, r * 2.9, 'lrtbf'); } } }); }

/* ---------------------------------------------------------------- the twelve */

export const HOUSES = {
  'Rookery Row'(k, { W, ex, movers }) {
    // the courier's lodging: a leaning timber tenement, each floor reaching further out than the last
    const cream = tint(F.plaster, '#c3b392'), X = W / 2, st = { frame: '#d8cbb0', trim: 'wood', trimF: F.timber, bars: [2, 4], sill: false };
    k.use(F.rubble); const g = [DOOR, win(-2.45, 0.95, 1.5, 1.35, { rise: 0.22 }), win(2.45, 0.95, 1.5, 1.35, { rise: 0.22 })]; wall(k, -X, 0, X, 3.15, g); g.slice(1).forEach((o) => windowIn(k, o, { frame: '#d8cbb0', bars: [3, 3], shutters: '#47646a', closes: 0.9 })); run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X, F.dark);
    shell(k, W, 9, F.rubble, ex, { rows: [{ y: 1, h: 1.3 }, { y: 4, h: 1.4 }, { y: 6.8, h: 1.3 }], st: { shutters: '#47646a' }, backFin: F.brick });
    const xs = [-X + 0.08, -2.5, -1.15, 1.15, 2.5, X - 0.08];
    [[3.15, 2.95, 0.38, ['\\', null, null, null, '/']], [6.1, 2.75, 0.72, ['/', 'x', null, 'x', '\\']]].forEach(([y, h, z, br], f) => {
      k.use(cream); const o = f ? [win(-1.83, y + 0.75, 0.95, 1.3), win(0, y + 0.7, 1.7, 1.4), win(1.83, y + 0.75, 0.95, 1.3)].slice(1, 2) : [win(-1.83, y + 0.75, 1.05, 1.45), win(0, y + 0.7, 1.7, 1.5), win(1.83, y + 0.75, 1.05, 1.45)];
      k.at(0, 0, z, 0, () => { k.use(cream); wall(k, -X, y, X, y + h, o); o.forEach((q, i) => windowIn(k, q, { ...st, bars: [q.w > 1.4 ? 4 : 2, 4], flowers: i === 1 || !f ? (f ? '#e9dfd0' : ['#d98f9a', '#e6d3c0']) : null })); timbers(k, xs, y, y + h, br); });
      k.use(F.darkwood); k.box(0, y + 0.06, z / 2, W, 0.14, z + 0.06, 'lrbf'); corbels(k, y, [-X + 0.1, -2.5, -1.15, 1.15, 2.5, X - 0.1], 0.36); k.use(cream); k.at(0, 0, 0, 0, () => k.box(0, y + h / 2, z / 2, W, h, z, 'lr'));
    });
    k.at(0, 0, 0.72, 0, () => { gableZ(k, W, D + 0.7, 8.85, 3.7, F.tile, { front: 0.42, wallF: cream, hole: win(0, 9.4, 1, 1.15) }); windowIn(k, win(0, 9.4, 1, 1.15), { ...st, bars: [2, 3] }); timbers(k, [-2.6, -0.75, 0.75, 2.6], 8.85, 10.15, ['/', null, '\\']);
      // rook holes under the ridge, a nest, and the hoist beam
      k.use(F.black); for (const x of [-0.45, 0, 0.45]) k.at(x, 11.2 - Math.abs(x) * 0.9, 0.012, 0, () => k.lathe([[0.12, 0], [0, 0.004]], 10), Math.PI / 2); k.use(F.timber); k.rbox(0, 11.95, 0.55, 0.18, 0.2, 1.5, 0.02, true); k.use(F.iron); k.tube([[0, 11.85, 1.15], [0, 11.3, 1.15]], 0.012, 4); });
    k.use(tint(F.wood, '#6d5a45')); for (let i = 0; i < 16; i++) { const a = i * 2.4; k.tube([[Math.cos(a) * 0.32, 12.75 + (i % 3) * 0.05, 0.6 + Math.sin(a) * 0.32], [Math.cos(a + 2) * 0.3, 12.8 + (i % 4) * 0.05, 0.6 + Math.sin(a + 2) * 0.3]], 0.022, 4); }
    chimney(k, -2.2, 10.2, -3.2, 2.9, { pots: 3, w: 0.9 }); chimney(k, 2.3, 10, -6, 2.4);
    doorway(k, { frame: F.timber, hall: '#a98d62' }); surround(k, { x: 0, y: 0, w: 1.42, h: 2.56 }, 0.2, 0, 0.06);
    const h = bracket(k, 1.05, 2.72, 0.6); lantern(k, h[0], h[1] - 0.55, h[2], 0.9);
    vane(k, movers, 0, 12.7, 0.6, 'rook');
    return { h: 13, door: { style: 'plank', c: '#3f7376' } };
  },

  'Gearwright Hall'(k, { W, ex, movers }) {
    const X = W / 2, br = tint(F.brick, '#93584a'), big = (x) => win(x, 0.75, 2.05, 2.55, { rise: 0.72, d: 0.26 }), up = (x) => win(x, 4.75, 1.15, 2.75, { rise: 0.5, d: 0.24 });
    const o = [DOOR, big(-2.32), big(2.32), up(-2.75), up(2.75)]; k.use(br); wall(k, -X, 0, X, 8.7, o);
    o.slice(1, 3).forEach((q) => windowIn(k, q, { frame: '#3f4a4d', bars: [4, 4], shop: true, cell: 0, lit: 0.95, trimF: F.stone, tw: 0.2 })); o.slice(3).forEach((q) => windowIn(k, q, { frame: '#3f4a4d', bars: [3, 5], trimF: F.stone, tw: 0.16 }));
    shell(k, W, 8.7, br, ex, { rows: [{ y: 1 }, { y: 4.8, h: 2 }] });
    for (const s of [-1, 1]) { k.use(br); k.rbox(s * (X - 0.32), 4.35, 0.1, 0.66, 8.7, 0.24, 0.02); k.use(F.stone); k.rbox(s * (X - 0.32), 0.45, 0.13, 0.78, 0.9, 0.34, 0.03); k.rbox(s * (X - 0.32), 8.7, 0.13, 0.8, 0.34, 0.36, 0.03, true); }
    run(k, PLINTH, 0, -X + 0.7, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X - 0.7, F.dark); run(k, COURSE, 4.2, -X + 0.6, X - 0.6, F.stone, 0, 1.3); run(k, CORNICE, 8.55, -X, X, F.stone);
    // stepped parapet with a round-headed centre
    k.use(br); k.extrude([[-X, 8.9], [X, 8.9], [X, 9.7], [2.5, 9.7], [2.5, 10.5], [1.55, 10.5], [1.55, 11.1], [0.8, 11.7], [0, 11.9], [-0.8, 11.7], [-1.55, 11.1], [-1.55, 10.5], [-2.5, 10.5], [-2.5, 9.7], [-X, 9.7]], -0.4, 0);
    k.use(F.slab); for (const [x, y, w] of [[-3.17, 9.74, 1.4], [3.17, 9.74, 1.4], [-2.02, 10.54, 1.05], [2.02, 10.54, 1.05]]) k.rbox(x, y, -0.2, w, 0.1, 0.55, 0.02, true); k.tube([[-1.6, 11.1, -0.2], [-0.8, 11.73, -0.2], [0, 11.94, -0.2], [0.8, 11.73, -0.2], [1.6, 11.1, -0.2]], 0.12, 7, { smooth: 2 });
    // the sign of the house: three meshing wheels in a dark recess
    k.use(F.stone); k.at(0, 6.55, 0.02, 0, () => k.ring(1.62, 0.13, 36, 6)); k.use(tint(F.paint, '#33302e', { r: 0.9 })); k.with({ cast: false }, () => k.at(0, 6.55, 0.02, 0, () => k.lathe([[1.62, 0], [0, 0.002]], 30), Math.PI / 2));
    const g0 = movers.gear(k, [-0.42, 6.4, 0.2], 0.9, 27, 0.13, F.brass, { spin: 0.22, spokes: 6 }); movers.gear(k, g0, 0.4, 12, 0.13, F.copper, { dir: 0.5, spokes: 4 }); movers.gear(k, g0, 0.5, 15, 0.1, F.oldbrass, { dir: -0.42, spokes: 5 });
    signBoard(k, 0, 3.72, 0.12, 4.4, 1, 0.55); for (const x of [-1.9, 1.9]) { const h = bracket(k, x * 1.65, 3.95, 0.75); lantern(k, h[0], h[1] - 0.58, h[2], 1.05); }
    gableX(k, W, D - 0.4, 8.9, 1.7, F.slate, { over: 0.05, side: 0 }); k.at(0, 10.1, -4.7, 0, () => { k.use(F.gun); k.box(0, 0.45, 0, 5.4, 0.9, 1.5, 'lrfk'); k.with({ lit: 200, cast: false }, () => { k.use(F.pane); for (let i = 0; i < 6; i++) k.card(-2.25 + i * 0.9, 0.5, 0.765, 0.76, 0.66, [0.02, 0.02, 0.48, 0.48]); }); gableX(k, 5.5, 1.5, 0.9, 0.5, F.verdigris, { over: 0.15 }); });
    for (const [x, z, h] of [[-2.5, -6.6, 5.6], [-1.3, -7.2, 4.6]]) { k.use(br); k.at(x, 9, z, 0, () => k.lathe([[0.52, 0], [0.4, h], [0.5, h + 0.08], [0.5, h + 0.34], [0.36, h + 0.36], [0.3, h - 0.2]], 12)); k.use(F.iron); for (const y of [2, 3.6]) k.at(x, 9 + y, z, 0, () => k.lathe([[0.49, 0], [0.49, 0.09]], 12)); k.smokes?.push(k.world(x, 9 + h + 0.4, z)); }
    pipeRun(k, [[1.35, 0.2, 0.1], [1.12, 0.2, 0.12], [1.12, 3.3, 0.12], [3.25, 3.3, 0.3], [3.25, 8.2, 0.3], [3.25, 8.2, 0.02]]); pipeRun(k, [[-1.12, 0.1, 0.12], [-1.12, 3.25, 0.12], [-3.3, 3.25, 0.3], [-3.3, 6.2, 0.3], [-3.3, 6.2, 0.02]], 0.04, F.verdigris);
    k.use(F.brass); k.at(1.12, 1.5, 0.22, 0, () => { k.ring(0.13, 0.018, 16, 6); for (let i = 0; i < 4; i++) k.at(0, 0, 0, 0, () => k.box(0.06, 0, 0, 0.13, 0.02, 0.02, 'tbfk'), 0, i * Math.PI / 2); k.tube([[0, 0, 0], [0, 0, -0.1]], 0.02, 6); });
    doorway(k, { frame: F.gun }); surround(k, { x: 0, y: 0, w: 1.42, h: 2.56 }, 0.26, 0, 0.09); k.fin = F.stone;
    return { h: 14, door: { style: 'iron', c: '#4d5b5e' } };
  },

  'Tallow House'(k, { W, ex }) {
    // the candle-maker: honey plaster under a scrolled gable, candles for finials and sign
    const X = W / 2, H = 6.5, fin = tint(F.plaster, '#bc9861'), pale = tint(F.paint, '#cfc3a8', { r: 0.8 }), st = { frame: '#ddd2bc', trimF: pale, bars: [2, 3], shutters: '#7c4f3a' };
    const o = [DOOR, win(-2.4, 0.8, 1.75, 1.75), win(2.4, 0.95, 1.0, 1.55), win(-2.4, 4.05, 1.0, 1.65), win(0, 4.05, 1.0, 1.65), win(2.4, 4.05, 1.0, 1.65)];
    k.use(fin); wall(k, -X, 0, X, H, o); windowIn(k, o[1], { frame: '#7c4f3a', bars: [4, 2], shop: true, cell: 1, trim: 'wood', trimF: tint(F.wood, '#7c4f3a'), tw: 0.14, boards: 0.72 }); windowIn(k, o[2], st); o.slice(3).forEach((q, i) => windowIn(k, q, { ...st, flowers: i === 1 ? ['#e8c15a', '#e9dcc0'] : null }));
    shell(k, W, H, fin, ex, { rows: [{ y: 1 }, { y: 4.1 }], st: { trimF: pale } });
    run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X, F.dark); run(k, COURSE, 3.35, -X, X, pale); run(k, COURSE, 6.35, -X, X, pale, 0, 1.3); quoins(k, -X, 0.6, 6.4, -1, pale); quoins(k, X, 0.6, 6.4, 1, pale);
    // scrolled gable
    const half = [[X, H], [X, H + 0.5], [X - 0.25, H + 0.95], [X - 0.95, H + 1.05], [X - 1.2, H + 1.4], [X - 1.25, H + 1.9], [X - 1.6, H + 2.4], [X - 2.2, H + 2.55], [X - 2.35, H + 3.1], [1.0, H + 3.75], [0.5, H + 4.05], [0, H + 4.15]], g = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
    k.use(fin); k.extrude(g, -0.38, 0); k.use(pale); k.tube(g.map(([x, y]) => [x, y + 0.02, -0.12]), 0.13, 7); k.at(0, H + 2.2, 0.02, 0, () => k.ring(0.52, 0.1, 24, 6)); k.use(F.pane); k.with({ lit: 230, cast: false }, () => k.at(0, H + 2.2, 0.015, 0, () => k.lathe([[0.5, 0], [0, 0.004]], 20, { uvs: [0.4, 0.4] }), Math.PI / 2));
    const candle = (x, y, z, s) => { k.use(tint(F.paint, '#f1e7cf', { r: 0.5 })); k.at(x, y, z, 0, () => { k.lathe([[0.13, 0], [0.12, 0.62], [0.09, 0.66], [0, 0.63]], 10); k.use(tint(F.paint, '#ffb24d', { r: 0.4 })); k.with({ lit: 255 }, () => k.lathe([[0, 0.66], [0.05, 0.74], [0.035, 0.85], [0, 0.98]], 7)); }, 0, 0, s); };
    for (const s of [-1, 1]) { k.use(pale); k.rbox(s * (X - 0.12), H + 0.62, -0.15, 0.42, 0.28, 0.42, 0.03, true); candle(s * (X - 0.12), H + 0.76, -0.15, 1.15); } candle(0, H + 4.22, -0.15, 1.5);
    const b = bracket(k, 1.35, 3.95, 1.05); k.use(F.brass); k.tube([[1.05, 3.55, b[2]], [1.65, 3.55, b[2]]], 0.02, 6); k.tube([[1.35, 3.92, b[2]], [1.35, 3.55, b[2]]], 0.012, 5); for (const [i, h] of [[-1, 0], [0, -0.1], [1, 0.05]]) candle(1.35 + i * 0.24, 2.98 + h, b[2], 0.62);
    gableX(k, W, D, H, 3.1, F.tile, { over: 0, side: 0.05 }); chimney(k, 2.4, 8.4, -6, 2.6, { pots: 2 });
    doorway(k, { frame: tint(F.wood, '#6b3f2d') }); doorcase(k, { fin: pale, pediment: false, y: 2.6 });
    awning(k, -2.4, 3.05, 2.3, 0.95, ['#d49b3c', '#efe4cc'], { life: until(0.62) });
    return { h: 11, door: { style: 'panel', c: '#8a4a30' } };
  },

  'The Slack Spring'(k, { W, ex }) {
    // the tavern: bottle-green front with two bow windows, timber above, mansard with dormers
    const X = W / 2, green = tint(F.wood, '#2f5444', { r: 0.42 }), cream = tint(F.plaster, '#c9b78e'), gold = tint(F.brass, '#c99a4a');
    shell(k, W, 6.3, tint(F.brick, '#9b5a44'), ex, { rows: [{ y: 1 }, { y: 4.1 }], st: { frame: '#e6dcc6' } });
    k.use(green); wall(k, -X, 0, X, 3.25, [DOOR, win(-2.35, 0.75, 2.1, 1.75, { d: 0 }), win(2.35, 0.75, 2.1, 1.75, { d: 0 })]);
    for (const s of [-1, 1]) {
      // bow window: five panes round a shallow curve
      const cx = s * 2.35, p = []; for (let i = 0; i <= 5; i++) { const t = i / 5 * 2 - 1; p.push([cx + t * 1.05, 0.02 + 0.3 * (1 - t * t)]); }
      for (let i = 0; i < 5; i++) {
        const [a, za] = p[i], [b, zb] = p[i + 1], n = [za - zb, 0, b - a], c = 0.5 + i * 0.1;
        k.with({ lit: 255, cast: false }, () => { k.use(F.shop); k.quad([a, 0.75, za], [b, 0.75, zb], [b, 2.5, zb], [a, 2.5, za], [[c, 0], [c + 0.1, 0], [c + 0.1, 0.5], [c, 0.5]], n); });
        k.use(green); k.quad([a, 0.05, za + 0.01], [b, 0.05, zb + 0.01], [b, 0.75, zb + 0.04], [a, 0.75, za + 0.04]); k.quad([a, 2.5, za], [b, 2.5, zb], [b, 2.78, zb + 0.05], [a, 2.78, za + 0.05]); k.quad([a, 2.78, za + 0.05], [b, 2.78, zb + 0.05], [b, 2.9, 0], [a, 2.9, 0]); k.quad([a, 0.75, za + 0.1], [b, 0.75, zb + 0.1], [b, 0.8, zb], [a, 0.8, za]); k.quad([a, 0.68, za + 0.1], [b, 0.68, zb + 0.1], [b, 0.75, zb + 0.1], [a, 0.75, za + 0.1]);
      }
      k.with({ cast: false }, () => { for (const [x, z] of p) k.tube([[x, 0.72, z + 0.01], [x, 2.55, z + 0.01]], 0.028, 5); for (const y of [1.2, 1.63, 2.06]) k.tube(p.map(([x, z]) => [x, y, z + 0.005]), 0.015, 4); k.use(gold); k.tube(p.map(([x, z]) => [x, 2.64, z + 0.05]), 0.022, 5); });
    }
    k.use(green); for (const x of [-X + 0.14, -1.05, 1.05, X - 0.14]) { k.rbox(x, 1.6, 0.06, 0.24, 3.1, 0.14, 0.02); k.use(gold); k.rbox(x, 2.96, 0.08, 0.3, 0.1, 0.2, 0.015, true); k.use(green); }
    k.use(green); k.mould([[0, 3.95], [0.34, 3.9], [0.34, 3.82], [0.14, 3.74], [0.1, 3.12], [0, 3.1]], -X, X); signBoard(k, 0, 3.46, 0.13, 3.7, 0, 0.5);
    k.at(0, 0, 0.12, 0, () => { const y = 3.9, o = [win(-2.45, 4.45, 1.15, 1.35), win(0, 4.4, 1.5, 1.42), win(2.45, 4.45, 1.15, 1.35)]; k.use(cream); wall(k, -X, y, X, 6.45, o); o.forEach((q, i) => windowIn(k, q, { frame: '#e9dfca', trim: 'wood', trimF: F.timber, bars: [i === 1 ? 4 : 2, 3], sill: false, lit: 0.9, flowers: ['#c8574a', '#e8d9c4'] })); timbers(k, [-X + 0.08, -1.45, 1.45, X - 0.08], y, 6.45, [null, null, null]); k.use(F.timber); for (const s of [-1, 1]) { beam(k, s * 3.72, 4.1, s * 3.15, 6.2, 0.13); beam(k, s * 1.5, 6.25, s * 1.8, 5.9, 0.13); } k.use(cream); k.box(0, 5.2, -0.06, W, 2.5, 0.12, 'lr'); });
    run(k, CORNICE, 6.4, -X, X, tint(F.wood, '#54402f'), 0.05, 0.8); mansard(k, W, D, 6.62, 2.5, 0.85, 0.7, F.tile); [-2.35, 0, 2.35].forEach((x) => dormer(k, x, 6.95, -0.02, { arch: true, w: 1.15, h: 1.15, wallF: green, roofF: F.lead, st: { frame: '#e9dfca', lit: 0.85 } }));
    chimney(k, -3.1, 8, -3, 3.4, { pots: 3, w: 0.95 }); chimney(k, 3.0, 8, -5.5, 2.8, { pots: 2 });
    // the slack spring itself: a mainspring that has lost its temper, hanging off a great iron arm
    const h = bracket(k, -1.35, 5.0, 1.45); k.use(gold); { const p = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * Math.PI * 9, sag = t * t; p.push([h[0] + Math.cos(a) * (0.27 + 0.12 * Math.sin(t * 3)), h[1] - 0.1 - t * 0.55 - sag * 0.62, h[2] + Math.sin(a) * (0.27 + 0.12 * Math.sin(t * 3))]); } p.push([p.at(-1)[0] + 0.1, p.at(-1)[1] - 0.16, p.at(-1)[2]]); k.tube(p, 0.03, 6); k.rbox(h[0], h[1] - 0.06, h[2], 0.6, 0.07, 0.6, 0.02, true); k.ball(p.at(-1)[0], p.at(-1)[1] - 0.05, p.at(-1)[2], 0.08, 8); }
    for (const x of [-0.98, 0.98]) { const q = bracket(k, x, 2.95, 0.55); lantern(k, q[0], q[1] - 0.56, q[2], 0.95); }
    doorway(k, { frame: green, hall: '#b98a4e' });
    return { h: 12.6, door: { style: 'glazed', c: '#6d2f2a' } };
  },

  'Weller House'(k, { W, ex }) {
    const X = W / 2, H = 6.5, fin = tint(F.plaster, '#98aaa9'), st = { frame: '#dcd4c3', bars: [2, 4], sash: true, shutters: '#48606d' };
    const o = [DOOR, win(-2.35, 0.95, 1.15, 1.75), win(2.35, 0.95, 1.15, 1.75), win(2.35, 4.05, 1.1, 1.65), win(0, 4.05, 1.0, 1.65)];
    k.use(fin); wall(k, -X, 0, X, H, o); o.slice(1).forEach((q, i) => windowIn(k, q, { ...st, hood: i < 2 }));
    shell(k, W, H, fin, ex, { rows: [{ y: 1 }, { y: 4.1 }] });
    // oriel over the pavement
    k.at(-2.35, 0, 0, 0, () => { const d = 0.7, w = 0.85, s = 0.5, y0 = 3.75, y1 = 6.25; k.use(F.trim); k.at(0, y0 - 0.55, 0, 0, () => k.lathe([[0.1, 0], [0.35, 0.18], [0.75, 0.4], [1.1, 0.55]], 8, { a0: 0, a1: Math.PI }), 0, 0, [1.15, 1, 0.62]); k.rbox(0, y0, d / 2, (w + s) * 1.9, 0.12, d + 0.06, 0.02, true);
      const faces = [[-w - s * 0.6, 0, -w + 0.2, d], [-w + 0.2, d, w - 0.2, d], [w - 0.2, d, w + s * 0.6, 0]]; for (const [xa, za, xb, zb] of faces) { const L = Math.hypot(xb - xa, zb - za); k.at((xa + xb) / 2, 0, (za + zb) / 2, -Math.atan2(zb - za, xb - xa), () => { k.use(F.white); const q = win(0, y0 + 0.65, L - 0.24, 1.5, { d: 0.08 }); wall(k, -L / 2, y0, L / 2, y1, [q]); windowIn(k, q, { frame: '#dcd4c3', trim: 'none', sill: false, bars: [L > 1 ? 3 : 2, 3], cell: 0, lit: 0.9 }); }); }
      k.use(F.verdigris); k.at(0, y1, 0, 0, () => k.lathe([[1.3, 0], [1.28, 0.08], [0.9, 0.34], [0.3, 0.6], [0, 0.66]], 10, { a0: 0, a1: Math.PI }), 0, 0, [1, 1, 0.68]); });
    run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X, F.dark); run(k, COURSE, 3.4, -1.0, X, F.trim); quoins(k, X, 0.6, 6.3, 1); quoins(k, -X, 0.6, 6.3, -1); run(k, CORNICE, 6.3, -X, X); dentils(k, 6.24, -X + 0.1, X - 0.1, 0.36, 0, F.trim, 0.1, 0.12, 0.15);
    hip(k, W, D, 6.75, 2.6, F.slate, {}); dormer(k, 0, 7.05, -0.35, { w: 1.2, h: 1.1, wallF: F.white, st: { frame: '#dcd4c3' } }); chimney(k, 2.6, 7.4, -4.5, 2.7, { pots: 3, w: 0.95 }); chimney(k, -2.8, 7.4, -4.5, 2.3); gutter(k, W + 0.5, 6.76, 0.42, { side: 1 });
    ivy(k, 0.9, 0.4, 3.9, 6.6, 150, 'wisteria'); ivy(k, 0.2, 2.7, 3.7, 3.7, 70, 'wisteria');
    doorway(k, { frame: F.white }); doorcase(k, { fin: F.trim, pediment: true, y: 2.6 });
    return { h: 10, door: { style: 'panel', c: '#2f4a5e' } };
  },

  'The Mender'(k, { W, ex }) {
    // half surgery, half workshop: chalk white and verdigris, a lens for an eye, a porcelain hand for a sign
    const X = W / 2, H = 6.9, fin = tint(F.plaster, '#c6c0b1'), vg = tint(F.paint, '#55877a', { r: 0.45, m: 0.15 }), st = { frame: '#4f7f73', trimF: F.white, bars: [2, 3] };
    const shopO = [win(-2.35, 0.7, 2.25, 2.0, { rise: 0.35 }), win(2.35, 0.7, 2.25, 2.0, { rise: 0.35 })], o = [DOOR, ...shopO, win(-2.65, 4.3, 1.0, 1.75, { rise: 0.5 }), win(2.65, 4.3, 1.0, 1.75, { rise: 0.5 })];
    k.use(fin); wall(k, -X, 0, X, H, o); shopO.forEach((q) => windowIn(k, q, { frame: '#4f7f73', bars: [4, 3], shop: true, cell: 1, lit: 0.95, trim: 'wood', trimF: vg, tw: 0.15 })); o.slice(3).forEach((q) => windowIn(k, q, st));
    shell(k, W, H, fin, ex, { rows: [{ y: 1 }, { y: 4.3 }], st });
    // the lens
    k.at(0, 5.2, 0, 0, () => { k.use(F.brass); k.ring(1.02, 0.13, 40, 8); k.use(vg); k.ring(1.24, 0.08, 40, 6); k.use(F.brass); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.ball(Math.cos(a) * 1.13, Math.sin(a) * 1.13, 0.05, 0.045, 6); } k.with({ lit: 90 }, () => k.at(0, 0, 0, 0, () => { k.use(tint(F.paint, '#5f8f8c', { r: 0.05 })); k.lathe([[1.0, 0.0], [0.86, 0.09], [0.62, 0.16]], 28); k.use(tint(F.paint, '#2f4f56', { r: 0.04 })); k.lathe([[0.62, 0.16], [0.4, 0.2], [0.24, 0.215]], 28); k.use(tint(F.paint, '#101c22', { r: 0.03 })); k.lathe([[0.24, 0.215], [0, 0.225]], 20); }, Math.PI / 2)); k.use(F.brass); k.at(0, 0, 0.165, 0, () => k.ring(0.63, 0.022, 32, 6)); for (let i = 0; i < 6; i++) k.at(0, 0, 0.1, 0, () => k.tube([[0.64, 0, 0.06], [1.0, 0, -0.08]], 0.018, 5), 0, i * Math.PI / 3); });
    run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X, F.dark); quoins(k, -X, 0.6, 6.7, -1, F.white); quoins(k, X, 0.6, 6.7, 1, F.white); run(k, CORNICE, 6.7, -X, X, F.white);
    // glass canopy on iron ribs
    k.use(vg); k.tube([[-X + 0.2, 3.5, 0.05], [X - 0.2, 3.5, 0.05]], 0.04, 6); k.tube([[-X + 0.2, 3.08, 0.92], [X - 0.2, 3.08, 0.92]], 0.045, 6); for (let i = 0; i <= 10; i++) { const x = -X + 0.2 + (i / 10) * (W - 0.4); k.tube([[x, 3.5, 0.03], [x, 3.46, 0.45], [x, 3.08, 0.92]], 0.018, 5, { smooth: 3 }); k.extrude([[x - 0.09, 3.06], [x, 2.88], [x + 0.09, 3.06]], 0.915, 0.93); } k.use(tint(F.glass, '#b9d3ca')); k.with({ cast: false }, () => { for (const [ya, za, yb, zb] of [[3.5, 0.03, 3.42, 0.5], [3.42, 0.5, 3.08, 0.92]]) { k.quad([-X + 0.2, yb, zb], [X - 0.2, yb, zb], [X - 0.2, ya, za], [-X + 0.2, ya, za]); k.quad([X - 0.2, yb - 0.01, zb], [-X + 0.2, yb - 0.01, zb], [-X + 0.2, ya - 0.01, za], [X - 0.2, ya - 0.01, za]); } });
    signBoard(k, 0, 3.86, 0.1, 3.3, 2, 0.5);
    // porcelain hand, brass at the knuckles
    const b = bracket(k, 1.75, 4.55, 1.2); k.at(b[0], b[1] - 0.12, b[2], Math.PI / 2, () => { k.use(F.brass); k.cyl(0, -0.16, 0, 0.12, 0.12, 0.2, 12); k.use(F.porcelain); k.rbox(0, -0.42, 0, 0.36, 0.42, 0.13, 0.05, true); [-0.135, -0.045, 0.045, 0.135].forEach((x, i) => { const l = [0.2, 0.24, 0.22, 0.17][i]; k.use(F.brass); k.ball(x, -0.65, 0, 0.042, 7); k.use(F.porcelain); k.tube([[x, -0.67, 0], [x, -0.67 - l * 0.55, 0.01]], 0.038, 7); k.use(F.brass); k.ball(x, -0.68 - l * 0.6, 0.01, 0.036, 7); k.use(F.porcelain); k.tube([[x, -0.7 - l * 0.6, 0.01], [x, -0.7 - l * 1.1, 0.03]], [0.034, 0.022], 7, { caps: true }); }); k.tube([[0.17, -0.34, 0], [0.27, -0.42, 0.03], [0.3, -0.55, 0.05]], [0.05, 0.042, 0.03], 7, { caps: true }); });
    mansard(k, W, D, 7.05, 2.3, 0.9, 0.8, F.verdigris); [-2.2, 2.2].forEach((x) => dormer(k, x, 7.35, -0.02, { arch: true, w: 1.25, h: 1.1, wallF: F.white, roofF: F.verdigris, st: { frame: '#4f7f73' } })); k.at(0, 7.3, 0.05, 0, () => { k.use(vg); k.with({ lit: 230 }, () => { k.use(F.pane); k.quad([-0.8, 0.05, 0.02], [0.8, 0.05, 0.02], [0.75, 1.5, -0.55], [-0.75, 1.5, -0.55], [[0.01, 0.01], [0.49, 0.01], [0.49, 0.49], [0.01, 0.49]]); }); k.use(vg); for (const x of [-0.8, -0.27, 0.27, 0.8]) k.tube([[x, 0.05, 0.03], [x * 0.94, 1.5, -0.54]], 0.03, 5); for (const [y, z] of [[0.05, 0.03], [0.78, -0.25], [1.5, -0.54]]) k.tube([[-0.8, y, z], [0.8, y, z]], 0.03, 5); });
    chimney(k, 3.0, 8.4, -4, 2.8, { fin: tint(F.brick, '#b9a48e'), pots: 2 }); doorway(k, { frame: vg, hall: '#cfd6c9' });
    return { h: 12, door: { style: 'glazed', c: '#d7d2c4' } };
  },

  'Clockmaker Court'(k, { W, ex, movers }) {
    const X = W / 2, H = 6.4, fin = tint(F.brick, '#a06e52'), st = { frame: '#eadfc8', bars: [2, 4], trimF: F.trim, sash: true };
    const o = [DOOR, win(-2.45, 0.85, 1.9, 1.85, { rise: 0.3 }), win(2.45, 0.85, 1.9, 1.85, { rise: 0.3 }), win(-2.75, 4.05, 1.0, 1.6), win(2.75, 4.05, 1.0, 1.6)];
    k.use(fin); wall(k, -X, 0, X, H, o); windowIn(k, o[1], { frame: '#6a4030', bars: [4, 3], shop: true, cell: 0, lit: 0.9, trimF: F.trim }); windowIn(k, o[2], { frame: '#6a4030', bars: [4, 3], shop: true, cell: 0, trimF: F.trim, boards: 0.55 }); o.slice(3).forEach((q) => windowIn(k, q, { ...st, shutters: '#3f5b50' }));
    shell(k, W, H, fin, ex, { rows: [{ y: 1 }, { y: 4.1 }], st });
    run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X, F.dark); run(k, COURSE, 3.4, -X, X, F.trim, 0, 1.3); quoins(k, -X, 0.6, 6.3, -1); quoins(k, X, 0.6, 6.3, 1); run(k, CORNICE, 6.25, -X, X);
    // clock bay
    k.at(0, 0, 0.18, 0, () => { const w = 3.3; k.use(tint(F.plaster, '#c7b691')); wall(k, -w / 2, 3.65, w / 2, 8.6, []); k.box(0, 6.1, -0.6, w, 4.95, 1.2, 'lr'); k.use(F.trim); for (const s of [-1, 1]) k.rbox(s * (w / 2 - 0.1), 6.1, 0.04, 0.26, 4.95, 0.16, 0.02); corbels(k, 3.66, [-1.4, 1.4], 0.18, F.trim); k.use(F.trim); k.rbox(0, 3.66, 0, w + 0.1, 0.16, 0.4, 0.02, true);
      k.at(0, 6.55, 0.04, 0, () => { k.use(F.engraved); k.ring(1.24, 0.13, 44, 8); k.use(F.dial); k.at(0, 0, 0.03, 0, () => { const n = 32; for (let i = 0; i < n; i++) { const a = (i / n) * 6.28318, b = ((i + 1) / n) * 6.28318, q = (t) => [0.75 + Math.cos(t) * 0.243, 0.75 + Math.sin(t) * 0.243]; k.with({ lit: 90 }, () => k.tri3([0, 0, 0], [Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0], [Math.cos(b) * 1.16, Math.sin(b) * 1.16, 0], [[0.75, 0.75], q(a), q(b)])); } }); });
      movers.hand(k, [0, 6.55, 0.12], 'hour'); movers.hand(k, [0, 6.55, 0.15], 'minute');
      // a brass sun and a slate moon, either side
      for (const s of [-1, 1]) { k.use(s < 0 ? F.brass : F.steel); k.at(s * 1.05, 4.6, 0.06, 0, () => { k.ball(0, 0, 0, 0.17, 10); for (let i = 0; i < 8; i++) k.at(0, 0, 0, 0, () => k.extrude([[0.2, -0.045], [0.34, 0], [0.2, 0.045]], -0.02, 0.02), 0, i * Math.PI / 4); }); }
      k.use(F.dark); k.at(0, 4.15, 0.02, 0, () => { k.use(tint(F.paint, '#3a332c')); fill(k, win(0, 0, 0.9, 0.95, { rise: 0.4 }), 0, [0, 0, 1, 1]); k.use(F.trim); surround(k, win(0, 0, 0.9, 0.95, { rise: 0.4 }), 0.1, 0, 0.06); // a little automaton with a hammer
        k.use(F.brass); k.lathe([[0.17, 0], [0.13, 0.25], [0.09, 0.42], [0.05, 0.46]], 10); k.use(F.porcelain); k.ball(0, 0.55, 0, 0.1, 10); k.use(F.copper); k.tube([[0.1, 0.38, 0.02], [0.24, 0.46, 0.08], [0.28, 0.62, 0.1]], 0.025, 6); k.rbox(0.28, 0.66, 0.1, 0.16, 0.07, 0.07, 0.01, true); });
      gableZ(k, w, 4, 8.6, 1.75, F.slate, { over: 0.3, front: 0.32, wallF: tint(F.plaster, '#c7b691') }); });
    gableX(k, W, D, 6.6, 3.0, F.slate, { over: 0.42, walls: fin }); vane(k, movers, 0, 10.4, 0); chimney(k, -2.9, 8.2, -4.5, 2.7); chimney(k, 2.9, 8.2, -4.5, 2.7, { pots: 3, w: 0.9 }); for (const s of [-1, 1]) k.at(s * 2.78, 0, 0, 0, () => gutter(k, 2.1, 6.6, 0.46, { side: s }));
    doorway(k, { frame: tint(F.wood, '#6a4030') }); doorcase(k, { pediment: false, y: 2.62, fin: F.trim });
    return { h: 11, door: { style: 'panel', c: '#355548' } };
  },

  'Hall of Records'(k, { W, ex }) {
    const X = W / 2, H = 8.2, fin = tint(F.stone, '#b5a78c'), col = tint(F.paint, '#bfb299', { r: 0.8 }), tall = (x) => win(x, 1.35, 1.25, 4.9, { rise: 0.62, d: 0.32 });
    const o = [DOOR, tall(-2.28), tall(2.28)]; k.use(fin); wall(k, -X, 0, X, H, o); o.slice(1).forEach((q) => windowIn(k, q, { frame: '#4a4356', bars: [3, 9], shop: true, cell: 2, lit: 0.8, trimF: col, tw: 0.16 }));
    shell(k, W, H, fin, ex, { rows: [{ y: 1.4, h: 4.6, w: 1.1, rise: 0.55, xs: [-2.7, 0, 2.7] }], st: { frame: '#4a4356', bars: [3, 8], trimF: col } });
    // four engaged columns on pedestals
    for (const x of [-3.42, -1.2, 1.2, 3.42]) { k.use(F.stone); k.rbox(x, 0.5, 0.2, 0.68, 1.0, 0.56, 0.03); k.use(col); k.at(x, 1.0, 0.2, 0, () => { k.lathe([[0.31, 0], [0.31, 0.1], [0.25, 0.16], [0.28, 0.24], [0.235, 0.3], [0.245, 2.2], [0.2, 5.75], [0.24, 5.85], [0.21, 5.92], [0.3, 6.1]], 16); k.rbox(0, 6.2, 0, 0.66, 0.2, 0.6, 0.03, true); k.use(F.brass); k.at(0, 5.86, 0, 0, () => k.lathe([[0.235, 0], [0.235, 0.05]], 14)); }); for (const s of [-1, 1]) k.at(x + s * 0.24, 7.0, 0.36, 0, () => k.ring(0.1, 0.045, 14, 6)); }
    run(k, [[0, 0.95], [0.5, 0.92], [0.5, 0.8], [0.34, 0.7], [0.34, 0.12], [0.44, 0.08], [0.44, 0], [0, 0]], 7.3, -X - 0.05, X + 0.05, col); dentils(k, 8.0, -X + 0.1, X - 0.1, 0.3, 0.34, col, 0.13, 0.13, 0.12); signBoard(k, 0, 7.72, 0.33, 3.9, 3, 0.42);
    // pediment: an open book in relief
    k.use(fin); k.extrude([[-X - 0.1, 8.25], [X + 0.1, 8.25], [0, 10.05]], -0.3, 0.12); k.use(col); for (const s of [-1, 1]) k.at(s * (X + 0.35) / 2, 9.2, 0.08, 0, () => k.rbox(0, 0, 0, Math.hypot(X + 0.35, 1.9), 0.2, 0.85, 0.03, true), 0, -s * Math.atan2(1.9, X + 0.35)); k.use(F.dial); k.with({ cast: false }, () => k.card(0, 8.95, 0.135, 1.5, 1.15, [0.53, 0.06, 0.97, 0.44]));
    cap(k, W, 8.24, F.lead, -0.3); run(k, COURSE, 8.2, -X, X, col);
    // drum and dome
    k.at(0, 8.2, -4.7, 0, () => { k.use(fin); k.lathe([[3.1, 0], [3.1, 0.5], [2.75, 0.55], [2.7, 2.3]], 28); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.at(Math.cos(a) * 2.72, 0.6, Math.sin(a) * 2.72, Math.PI / 2 - a, () => { if (i % 2) { k.use(F.shop); k.with({ lit: 220 }, () => fill(k, win(0, 0.1, 0.72, 1.35, { rise: 0.3 }), 0.03, [0.02, 0.02, 0.48, 0.48])); k.use(col); surround(k, win(0, 0.1, 0.72, 1.35, { rise: 0.3 }), 0.1, 0.02, 0.08); } else { k.use(col); k.rbox(0, 0.85, 0.05, 0.3, 1.7, 0.18, 0.02); } }); } k.use(col); k.lathe([[2.72, 2.25], [3.05, 2.35], [3.05, 2.5], [2.8, 2.55]], 28);
      k.use(F.verdigris); const p = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * 1.42; p.push([Math.cos(a) * 2.78, 2.55 + Math.sin(a) * 2.7]); } k.lathe(p, 32); k.use(tint(F.verdigris, '#4f7f70')); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.tube(p.map(([r, y]) => [Math.cos(a) * r * 1.005, y, Math.sin(a) * r * 1.005]), 0.045, 5); }
      k.at(0, 5.15, 0, 0, () => { k.use(col); k.lathe([[0.75, 0], [0.75, 0.16], [0.6, 0.2]], 12); k.use(tint(F.paint, '#ffd9a0', { r: 0.2 })); k.with({ lit: 200 }, () => k.lathe([[0.4, 0.2], [0.4, 1.15]], 8)); k.use(col); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.cyl(Math.cos(a) * 0.52, 0.18, Math.sin(a) * 0.52, 0.07, 0.06, 1.0, 7); } k.lathe([[0.7, 1.15], [0.72, 1.28], [0.6, 1.32]], 12); k.use(F.verdigris); k.lathe([[0.62, 1.3], [0.5, 1.6], [0.2, 1.88], [0.06, 1.98], [0.04, 2.5]], 14); k.use(F.brass); k.ball(0, 2.5, 0, 0.13, 10); }); });
    k.use(F.stone); k.rbox(0, 0.035, 0.42, 3.0, 0.07, 0.9, 0.02); doorway(k, { frame: tint(F.wood, '#4a3a4d'), hall: '#7d6a86' }); doorcase(k, { fin: col, pediment: true, y: 2.66 }); for (const x of [-0.98, 0.98]) lantern(k, x, 3.72, 0.32, 0.8, { fin: F.oldbrass });
    return { h: 15, door: { style: 'studded', c: '#5b4668' } };
  },

  'Lantern House'(k, { W, ex }) {
    const X = W / 2, H = 6.3, fin = tint(F.plaster, '#5f7590'), warm = tint(F.paint, '#cdbd9a', { r: 0.8 }), st = { frame: '#ecdcb8', trimF: warm, bars: [2, 3] };
    const o = [DOOR, win(-2.45, 0.9, 1.3, 1.7, { rise: 0.65 }), win(2.45, 0.9, 1.3, 1.7, { rise: 0.65 }), win(-2.45, 4.0, 1.15, 1.7, { rise: 0.57 }), win(0, 4.0, 1.15, 1.7, { rise: 0.57 }), win(2.45, 4.0, 1.15, 1.7, { rise: 0.57 })];
    k.use(fin); wall(k, -X, 0, X, H, o); o.slice(1).forEach((q, i) => windowIn(k, q, { ...st, lit: 0.95, flowers: i === 3 ? ['#e8b04a', '#d9774a'] : null }));
    shell(k, W, H, fin, ex, { rows: [{ y: 1 }, { y: 4.1 }], st });
    run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X, F.dark); run(k, COURSE, 3.42, -X, X, warm); run(k, CORNICE, 6.15, -X, X, warm); quoins(k, -X, 0.6, 6.2, -1, warm); quoins(k, X, 0.6, 6.2, 1, warm);
    // strings of paper lanterns across the whole front
    const cols = ['#e9a03c', '#d8663c', '#e8cf8a', '#c9584c', '#e6b85a'];
    for (const [y, sag, n, z] of [[6.0, 0.75, 9, 0.75], [3.6, 0.42, 9, 0.85]]) { const pt = (t) => [-X + 0.15 + t * (W - 0.3), y - sag * 4 * t * (1 - t), z]; k.use(F.iron); for (const s of [-1, 1]) k.tube([[s * (X - 0.15), y, 0.02], [s * (X - 0.15), y, z]], 0.022, 5); k.with({ sway: 6 }, () => { k.tube([0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map(pt), 0.009, 4); for (let i = 0; i < n; i++) { const p = pt((i + 0.5) / n), c = cols[(i * 3 + (y > 5 ? 1 : 0)) % 5], s = 0.75 + (i % 3) * 0.2; k.with({ life: i % 4 === 2 ? until(0.45) : i % 4 === 1 ? until(0.75) : 0 }, () => k.at(p[0], p[1] - 0.3 * s, p[2], 0, () => { k.use(F.darkwood); k.cyl(0, 0.24, 0, 0.07, 0.07, 0.04, 8); k.cyl(0, -0.2, 0, 0.05, 0.07, 0.03, 8); k.use(tint(F.paint, c, { r: 0.7 })); k.with({ lit: 255 }, () => k.lathe([[0.07, -0.18], [0.16, -0.1], [0.2, 0.02], [0.16, 0.15], [0.07, 0.24]], 9)); k.use(F.cloth, c); k.tube([[0, -0.2, 0], [0, -0.38, 0]], 0.012, 4); }, 0, 0, s)); } }); }
    hip(k, W, D, 6.6, 1.6, F.slate, { flat: 1.35 });
    // the lantern room
    k.at(0, 8.2, -D / 2, 0, () => { k.use(warm); k.lathe([[1.75, 0], [1.75, 0.35], [1.6, 0.42]], 8); k.use(F.pane); k.with({ lit: 255 }, () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2; k.quad([Math.cos(b) * 1.42, 0.4, Math.sin(b) * 1.42], [Math.cos(a) * 1.42, 0.4, Math.sin(a) * 1.42], [Math.cos(a) * 1.32, 2.5, Math.sin(a) * 1.32], [Math.cos(b) * 1.32, 2.5, Math.sin(b) * 1.32], [[0.3, 0.55], [0.45, 0.55], [0.45, 0.95], [0.3, 0.95]]); } }); k.use(F.brass); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2; k.tube([[Math.cos(a) * 1.44, 0.4, Math.sin(a) * 1.44], [Math.cos(a) * 1.34, 2.5, Math.sin(a) * 1.34]], 0.055, 6); for (const [r, y] of [[1.44, 0.42], [1.39, 1.45], [1.35, 2.48]]) k.tube([[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r]], 0.04, 5); } k.use(F.copper); k.lathe([[1.68, 2.44], [1.66, 2.56], [1.15, 3.0], [0.55, 3.6], [0.22, 4.4], [0.05, 4.7], [0.03, 5.3]], 16); k.use(F.brass); k.ball(0, 5.35, 0, 0.13, 10); k.with({ cast: false }, () => { k.use(F.iron); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, b = ((i + 1) / 16) * Math.PI * 2; k.tube([[Math.cos(a) * 1.95, 0.02, Math.sin(a) * 1.95], [Math.cos(a) * 1.95, 0.7, Math.sin(a) * 1.95], [Math.cos(b) * 1.95, 0.7, Math.sin(b) * 1.95]], 0.02, 4); } }); });
    chimney(k, 3.0, 7.0, -6.5, 2.4); const h = bracket(k, -1.1, 2.95, 0.7, F.brass); lantern(k, h[0], h[1] - 0.6, h[2], 1.15, { fin: F.brass, col: '#ffcf80' }); signBoard(k, 0, 3.05, 0.05, 1.9, 5, 0.3);
    doorway(k, { frame: warm, hall: '#c99a5c' }); surround(k, { x: 0, y: 0, w: 1.42, h: 2.56 }, 0.14, 0, 0.05);
    return { h: 13.5, door: { style: 'panel', c: '#33507a' } };
  },

  'Watch House'(k, { W, ex }) {
    const X = W / 2, H = 7.0, fin = tint(F.stone, '#818891'), rough = tint(F.rubble, '#6f767e'), pale = tint(F.paint, '#a5a9aa', { r: 0.85 }), slit = (x, y) => win(x, y, 0.72, 1.75, { rise: 0.36, d: 0.34 });
    const o = [DOOR, slit(-2.7, 1.05), slit(-1.45, 1.05), slit(-2.7, 4.3), slit(-1.2, 4.3), slit(0.2, 4.3)]; k.use(rough); wall(k, -X, 0, 1.2, 3.35, o); k.use(fin); wall(k, -X, 3.35, 1.2, H, o); // tower takes the right-hand side
    o.slice(1).forEach((q, i) => { windowIn(k, q, { frame: '#3a4046', bars: [2, 4], trimF: pale, tw: 0.14, lit: 0.9 }); if (i < 2) { k.use(F.iron); k.with({ cast: false }, () => { for (let j = -1; j <= 1; j++) k.tube([[q.x + j * 0.19, q.y, -0.06], [q.x + j * 0.19, q.y + q.h - 0.08 - Math.abs(j) * 0.1, -0.06]], 0.018, 5); for (const y of [0.5, 1.15]) k.box(q.x, q.y + y, -0.06, q.w, 0.035, 0.025, 'tbf'); }); } });
    shell(k, W, H, fin, ex, { rows: [{ y: 4.3, h: 1.6, w: 0.75, rise: 0.36, xs: [-0.6, 2] }], st: { frame: '#3a4046', trimF: pale } });
    run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, COURSE, 3.35, -X, 1.2, pale, 0, 1.4); run(k, CORNICE, 6.85, -X, 1.2, pale); k.use(fin); for (let i = 0; i < 5; i++) k.rbox(-X + 0.35 + i * 1.12, 7.7, -0.05, 0.62, 0.8, 0.4, 0.03); k.box(-1.3, 7.3, -0.05, 5, 0.14, 0.36, 'tf'); quoins(k, -X, 0.6, 6.8, -1, pale); cap(k, W, 7.25);
    // tower
    k.at(2.5, 0, -1.2, 0, () => { const w = 2.65, z = 1.42, q = [win(0.05, 1.05, 0.72, 1.75, { rise: 0.36, d: 0.34 }), win(0, 5.0, 0.72, 1.75, { rise: 0.36, d: 0.3 }), win(0, 8.4, 0.72, 1.6, { rise: 0.36, d: 0.3 })]; k.at(0, 0, z, 0, () => { k.use(rough); wall(k, -w / 2, 0, w / 2, 3.35, q.slice(0, 1)); k.use(fin); wall(k, -w / 2, 3.35, w / 2, 11, q.slice(1)); q.forEach((p) => windowIn(k, p, { frame: '#3a4046', bars: [2, 4], trimF: pale, tw: 0.14, lit: 0.9 })); for (const y of [3.35, 7.2, 10.8]) run(k, COURSE, y, -w / 2, w / 2, pale, 0, 1.4); quoins(k, -w / 2, 0.1, 10.8, -1, pale); quoins(k, w / 2, 0.1, 10.8, 1, pale); });
      k.use(fin); k.at(w / 2, 0, 0, Math.PI / 2, () => wall(k, -z, 0, z, 11, [])); k.at(-w / 2, 0, 0, -Math.PI / 2, () => wall(k, -z, 0, z, 11, [])); k.at(0, 0, -z, Math.PI, () => wall(k, -w / 2, 6, w / 2, 11, []));
      // gallery with the bell
      k.use(pale); k.rbox(0, 11.12, 0, w + 0.7, 0.26, z * 2 + 0.7, 0.03, true); k.use(F.iron); for (const s of [-1, 1]) for (const [a, b, c, d] of [[-1, s, 1, s], [s, -1, s, 1]]) { k.tube([[a * 1.6, 11.95, b * 1.7], [c * 1.6, 11.95, d * 1.7]], 0.03, 5); for (let i = 0; i <= 8; i++) { const t = i / 8 * 2 - 1, x = a === c ? a * 1.6 : t * 1.6, zz = b === d ? b * 1.7 : t * 1.7; k.box(x, 11.6, zz, 0.025, 0.7, 0.025, 'lrfk'); } }
      k.use(tint(F.wood, '#3f3530')); for (const a of [-1, 1]) for (const b of [-1, 1]) k.rbox(a * 1.0, 12.5, b * 1.05, 0.2, 2.6, 0.2, 0.02); k.use(F.oldbrass); k.at(0, 12.15, 0, 0, () => k.lathe([[0.62, 0], [0.55, 0.12], [0.42, 0.45], [0.36, 0.78], [0.2, 0.98], [0, 1.02]], 18)); k.use(F.iron); k.tube([[-1, 13.3, 0], [1, 13.3, 0]], 0.06, 6); k.ball(0, 12.1, 0, 0.12, 8);
      k.at(0, 13.75, -0.02, 0, () => { k.use(F.slate); const R = 1.75; const pts = [[-R, 0, R], [R, 0, R], [R, 0, -R], [-R, 0, -R]]; for (let i = 0; i < 4; i++) k.tri3(pts[i], pts[(i + 1) % 4], [0, 2.7, 0], [[0, 0], [3.4, 0], [1.7, 3]]); k.use(F.lead); for (const p of pts) k.tube([p, [0, 2.72, 0]], 0.06, 5); k.use(F.darkwood); k.quad(pts[3], pts[2], pts[1], pts[0]); k.use(F.iron); k.tube([[0, 2.6, 0], [0, 4.2, 0]], 0.03, 5); k.use(tint(F.cloth, '#7d2a2c')); k.with({ sway: 40 }, () => { const n = 5; for (const f of [0, 1]) for (let i = 0; i < n; i++) { const a = i * 0.2, b = a + 0.2, h = (x) => 0.32 * (1 - x * 0.7); const p = [[a, 3.8 - h(a), 0], [b, 3.8 - h(b), 0], [b, 3.8 + h(b), 0], [a, 3.8 + h(a), 0]]; k.quad(...(f ? p : p.reverse())); } }); }); });
    // oxblood banners with a brass eye
    for (const x of [-2.05, 0.95]) { k.use(F.iron); k.tube([[x - 0.42, 3.95, 0.16], [x + 0.42, 3.95, 0.16]], 0.022, 5); k.with({ life: until(0.8) }, () => { k.use(F.cloth, '#7d2a2c'); const n = 5; for (let i = 0; i < n; i++) k.with({ sway: 3 + i * 3 }, () => { const a = 3.95 - i * 0.27, b = a - 0.27, tip = i === n - 1 ? 0.18 : 0; k.quad([x - 0.38, b, 0.17], [x + 0.38, b, 0.17], [x + 0.38, a, 0.17], [x - 0.38, a, 0.17]); if (tip) { k.tri3([x - 0.38, b - 0.2, 0.17], [x, b, 0.17], [x - 0.38, b, 0.17]); k.tri3([x + 0.38, b, 0.17], [x, b, 0.17], [x + 0.38, b - 0.2, 0.17]); } }); k.use(F.brass); k.at(x, 3.35, 0.19, 0, () => { k.ring(0.17, 0.022, 18, 5); k.ball(0, 0, 0, 0.07, 8); }); }); }
    // the door bell and its pull
    const b = bracket(k, 0.98, 3.0, 0.42); k.use(F.brass); k.at(b[0], b[1] - 0.3, b[2], 0, () => k.lathe([[0.15, 0], [0.12, 0.06], [0.09, 0.18], [0, 0.24]], 12)); k.use(F.cloth, '#7d2a2c'); k.with({ sway: 8 }, () => k.tube([[b[0], b[1] - 0.3, b[2]], [b[0], 1.35, b[2]]], 0.014, 5)); k.use(F.brass); k.ball(b[0], 1.3, b[2], 0.04, 7);
    signBoard(k, -0.35, 2.98, 0.07, 1.95, 4, 0.34); const l = bracket(k, -0.98, 3.0, 0.6); lantern(k, l[0], l[1] - 0.57, l[2], 0.95, { col: '#ffd0a0' }); doorway(k, { frame: F.gun, hall: '#6d6660' }); chimney(k, -2.8, 7.2, -5.5, 2.8, { fin: tint(F.brick, '#7c6a62') });
    return { h: 16.5, door: { style: 'studded', c: '#5a262a' } };
  },

  Copperleaf(k, { W, ex }) {
    const X = W / 2, H = 8.4, fin = tint(F.brick, '#a87b62'), cu = tint(F.paint, '#6f9d8a', { r: 0.5, m: 0.35 }), st = { frame: '#ddd2bc', bars: [2, 4], sash: true };
    const o = [DOOR, win(-2.5, 0.95, 1.1, 1.75), win(2.5, 0.95, 1.1, 1.75), ...[-2.6, 2.6].flatMap((x) => [win(x, 4.0, 1.05, 1.55), win(x, 6.45, 1.05, 1.35)])]; k.use(fin); wall(k, -X, 0, X, H, o); o.slice(1).forEach((q, i) => windowIn(k, q, { ...st, shutters: i > 1 ? '#3d6158' : null, hood: i < 2 }));
    shell(k, W, H, fin, ex, { rows: [{ y: 1 }, { y: 4 }, { y: 6.5, h: 1.3 }], st });
    run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X, F.dark); run(k, COURSE, 3.45, -X, X); quoins(k, -X, 0.6, 8.2, -1); quoins(k, X, 0.6, 8.2, 1); run(k, CORNICE, 8.2, -X, X); dentils(k, 8.14, -X + 0.1, X - 0.1, 0.4);
    // two-storey oriel in green copper, crowned with a leaf-tiled cap
    const d = 0.72; k.use(cu); k.at(0, 2.88, 0, 0, () => k.lathe([[0.1, 0], [0.4, 0.2], [0.9, 0.42], [1.35, 0.56]], 10, { a0: 0, a1: Math.PI }), 0, 0, [1, 1, 0.55]);
    for (const [xa, za, xb, zb] of [[-1.35, 0, -0.8, d], [-0.8, d, 0.8, d], [0.8, d, 1.35, 0]]) { const Lw = Math.hypot(xb - xa, zb - za); k.at((xa + xb) / 2, 0, (za + zb) / 2, -Math.atan2(zb - za, xb - xa), () => { const q = [win(0, 4.0, Lw - 0.2, 1.6, { d: 0.08 }), win(0, 6.35, Lw - 0.2, 1.4, { d: 0.08 })]; k.use(cu); wall(k, -Lw / 2, 3.42, Lw / 2, 8.1, q); q.forEach((p) => windowIn(k, p, { frame: '#ddd2bc', trim: 'none', sill: false, bars: [Lw > 1.2 ? 3 : 2, 3], lit: 0.9 })); k.use(F.copper); for (const y of [3.85, 5.72, 6.2, 7.85]) k.box(0, y, 0.015, Lw, 0.06, 0.04, 'tbf'); if (Lw > 1.2) for (const y of [6.0]) for (let i = -2; i <= 2; i++) k.at(i * 0.28, y, 0.02, 0, () => k.extrude([[0, -0.12], [0.09, 0], [0, 0.13], [-0.09, 0]], 0, 0.03, { back: false })); }); }
    k.use(F.copper); k.at(0, 8.1, 0, 0, () => k.lathe([[1.5, 0], [1.48, 0.1], [1.2, 0.5], [0.9, 1.3], [0.35, 1.9], [0.08, 2.2], [0.04, 2.8]], 14), 0, 0, [1, 1, 0.75]); k.use(F.brass); k.ball(0, 10.95, 0, 0.12, 8);
    mansard(k, W, D, 8.62, 2.1, 0.8, 0.7, tint(F.slate, '#8a6a55')); for (const x of [-2.55, 2.55]) dormer(k, x, 8.9, -0.02, { arch: true, w: 1.15, h: 1.05, wallF: F.white, roofF: F.verdigris, st: { frame: '#ddd2bc' } });
    chimney(k, -3.1, 9.6, -5, 2.8, { pots: 3, w: 0.9 }); ivy(k, -4.1, 0.3, -1.3, 8.2, 190, 'copper'); ivy(k, 2.9, 0.2, 3.9, 4.5, 50, 'copper'); doorway(k, { frame: cu }); doorcase(k, { pediment: false, y: 2.55 });
    return { h: 12.4, door: { style: 'panel', c: '#8a5a3a' } };
  },

  'Sundial House'(k, { W, ex }) {
    const X = W / 2, H = 9.1, fin = tint(F.plaster, '#c08a4e'), st = { frame: '#e9ddc2', bars: [2, 3], shutters: '#54704e' };
    const loggia = [-2.88, -1.44, 0, 1.44, 2.88].map((x) => win(x, 7.05, 1.05, 1.5, { rise: 0.52, d: 1.0 }));
    const o = [DOOR, win(-2.5, 0.95, 1.05, 1.65), win(2.5, 0.95, 1.05, 1.65), win(-2.95, 4.2, 0.95, 1.55), win(2.95, 4.2, 0.95, 1.55)];
    k.use(fin); wall(k, -X, 0, X, H, [...o, ...loggia]); o.slice(1).forEach((q, i) => windowIn(k, q, { ...st, flowers: i < 2 ? '#d9604e' : null })); shell(k, W, H, fin, ex, { rows: [{ y: 1 }, { y: 4.2 }, { y: 7.1, h: 1.2 }], st });
    loggia.forEach((q, i) => { k.use(tint(F.plaster, '#8a6844')); fill(k, q, -0.99, [0, 0, 1, 1]); k.use(F.trim); surround(k, q, 0.1, 0, 0.05); if (i < 4) { k.at(q.x + 0.72, 7.05, 0.09, 0, () => k.lathe([[0.13, 0], [0.1, 0.12], [0.085, 0.9], [0.13, 1.0]], 10)); } k.with({ cast: false }, () => { for (let j = -1; j <= 1; j++) k.at(q.x + j * 0.3, 7.05, -0.1, 0, () => k.lathe([[0.05, 0], [0.08, 0.16], [0.04, 0.32], [0.07, 0.42]], 7)); k.box(q.x, 7.5, -0.1, 1.05, 0.08, 0.16, 'tbf'); }); if (i % 2 === 0) flowerBox(k, q.x, 7.52, -0.2, 0.7, ['#d9604e', '#e8d3a6']); });
    run(k, COURSE, 6.82, -X, X, F.trim, 0, 1.3); run(k, COURSE, 3.4, -X, X); run(k, PLINTH, 0, -X, -0.75, F.dark); run(k, PLINTH, 0, 0.75, X, F.dark); quoins(k, -X, 0.6, 6.8, -1); quoins(k, X, 0.6, 6.8, 1);
    // the dial, painted over the door, with a real gnomon
    k.use(F.dial); k.with({ cast: false }, () => k.card(0, 5.12, 0.014, 3.5, 2.9, [0.03, 0.03, 0.47, 0.47])); k.use(F.trim); surround(k, win(0, 3.67, 3.5, 2.9), 0.12, 0, 0.05); k.use(F.brass); k.extrude([[0, 0], [0.85, -0.95], [0, -0.9]].reverse(), -0.015, 0.015); k.at(0, 5.9, 0, -Math.PI / 2, () => k.extrude([[0, 0], [0.9, -0.75], [0, -0.62]].reverse(), -0.018, 0.018)); k.at(0, 5.9, 0.02, 0, () => { k.ball(0, 0, 0, 0.09, 8); });
    hip(k, W, D, 9.2, 1.7, F.tile, { over: 0.7 }); k.use(F.timber); k.with({ cast: false }, () => { for (let i = 0; i <= 14; i++) k.rbox(-X + 0.1 + (i / 14) * (W - 0.2), 9.04, 0.3, 0.1, 0.13, 0.6, 0.01, true); }); chimney(k, 2.6, 9.9, -5, 2.0, { fin: fin, pots: 2 }); gutter(k, W + 1.2, 9.12, 0.74, { down: false });
    ivy(k, 2.0, 0.2, 3.9, 3.4, 60, 'ivy'); doorway(k, { frame: tint(F.wood, '#54704e') }); doorcase(k, { pediment: false, y: 2.56 });
    return { h: 11.4, door: { style: 'plank', c: '#54704e' } };
  },
};

/* ---------------------------------------------------------------- the rows */

const WALLS = ['#cdb48d', '#b9a58a', '#b9937a', '#a7b0a1', '#d6c6a2', '#b98a6c', '#a3b1b3', '#bb9d6c'], BRICKS = ['#93584a', '#a06e52', '#94604e', '#b98f70'], WOODS = ['#3f5b50', '#7c4f3a', '#48606d', '#6d2f2a', '#54704e', '#5b4668'];
/** A plain house for the streets, no two quite alike. shop: ground floor window front. */
export function rowHouse(k, W, floors, { ex = 0, door = true, shop = false, roof = null, simple = false } = {}) {
  const was = k.lite; k.lite = true;
  const r = k.rng, X = W / 2, kind = r.pick(['plaster', 'plaster', 'brick', 'timber']), fin = kind === 'brick' ? tint(F.brick, r.pick(BRICKS)) : tint(F.plaster, r.pick(WALLS)), gf = kind === 'timber' ? F.rubble : fin, col = r.pick(WOODS), fh = 2.85, H = 3.25 + (floors - 1) * fh, z = kind === 'timber' ? 0.3 : 0;
  const n = r.int(2, 3) + (W > 7 ? 1 : 0), xs = Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * (W - 0.6)), arch = r.next() < 0.3 ? 0.3 : 0;
  const g = shop ? [win(-2.3, 0.7, 2.3, 1.95), win(2.3, 0.7, 2.3, 1.95)] : xs.filter((x) => !door || Math.abs(x) > 1.35).map((x) => win(x, 0.95, 1, 1.5, { rise: arch }));
  k.use(gf); wall(k, -X, 0, X, 3.25, door ? [DOOR, ...g] : g); const st = { frame: '#e6dcc8', bars: [2, simple ? 2 : 3], shutters: simple ? null : r.next() < 0.6 ? col : null, trim: kind === 'timber' ? 'wood' : simple ? 'none' : 'stone', trimF: kind === 'timber' ? F.timber : F.trim };
  g.forEach((q) => windowIn(k, q, shop ? { frame: col, bars: [4, 2], shop: true, trim: 'wood', trimF: tint(F.wood, col), tw: 0.14, boards: r.range(0.3, 0.9), lit: 0.8 } : { ...st, trim: st.trim, boards: r.next() < 0.25 ? r.range(0.4, 0.9) : 0 }));
  k.at(0, 0, z, 0, () => { for (let f = 1; f < floors; f++) { const y = 3.25 + (f - 1) * fh, o = xs.map((x) => win(x, y + 0.75, 1, 1.55, { rise: arch })); k.use(fin); wall(k, -X, y, X, y + fh, o); o.forEach((q) => windowIn(k, q, { ...st, sill: kind !== 'timber', flowers: !simple && r.next() < 0.22 ? r.pick(['#d98f9a', '#e8c15a', '#c8574a']) : null })); if (kind === 'timber') timbers(k, [-X + 0.08, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), X - 0.08], y, y + fh, xs.map((_, i) => null)); else if (!simple) run(k, COURSE, y - 0.05, -X, X); } if (z) { k.use(fin); k.box(0, (3.25 + H) / 2, -z / 2, W, H - 3.25, z, 'lr'); k.use(F.darkwood); k.box(0, 3.3, -z / 2, W, 0.14, z + 0.08, 'lrbf'); } });
  shell(k, W, H + 0.12, fin, ex, { rows: Array.from({ length: floors }, (_, f) => ({ y: 1 + f * fh, xs: [-2, 1.6] })), st: { trimF: st.trimF, shutters: null } });
  if (kind !== 'timber') { if (!simple) { run(k, PLINTH, 0, -X, door ? -0.75 : X, F.dark); if (door) run(k, PLINTH, 0, 0.75, X, F.dark); quoins(k, -X, 0.6, H, -1); quoins(k, X, 0.6, H, 1); } run(k, CORNICE, H - 0.15, -X, X, F.trim, 0, 0.85); }
  const R = roof || r.pick(['x', 'x', 'z', 'hip', 'man']), rf = r.next() < 0.55 ? F.slate : F.tile, h = r.range(2.3, 3.2);
  if (R === 'z') k.at(0, 0, z, 0, () => gableZ(k, W, D + z, H + 0.1, h + 0.6, rf, { wallF: fin })); else if (R === 'hip') hip(k, W, D, H + 0.15, h, rf); else if (R === 'man') { mansard(k, W, D, H + 0.2, 2.1, 0.8, 0.6, rf); if (!simple) for (const x of xs) dormer(k, x, H + 0.5, 0, { w: 1.05, h: 1.0, wallF: F.white, roofF: F.lead }); } else { gableX(k, W, D, H + 0.1, h, rf, { over: 0.35 + z, walls: fin }); if (!simple && r.next() < 0.6) dormer(k, xs[0], H + 0.35, -0.5, { w: 1.1, h: 1.05, wallF: fin, roofF: rf }); gutter(k, W, H + 0.1, 0.4 + z, { side: r.next() < 0.5 ? -1 : 1, down: !z }); }
  if (R === 'x') k.with({ cast: false }, () => { // the ends stand clear of the neighbours' roofs, and are looked at from them: a band at the eaves, a light in the gable, two under it
    const pane = (x, y, w, t) => { k.use(F.trim); k.card(x, y, 0.02, w + 0.26, t + 0.26); k.box(x, y - t / 2 - 0.1, 0.07, w + 0.4, 0.1, 0.14, 'lrtf'); k.with({ lit: x > 0 ? 220 : 90 }, () => { k.use(F.pane); k.card(x, y, 0.035, w, t, [0.51, 0.51, 0.99, 0.99]); }); k.use(F.paint, '#e6dcc8'); k.card(x, y, 0.05, 0.05, t); k.card(x, y + t * 0.1, 0.05, w, 0.045); };
    for (const e of [-1, 1]) k.at(e * X, 0, -D / 2, e * Math.PI / 2, () => { run(k, COURSE, H - 0.05, -D / 2, D / 2, F.trim); pane(0, H + h * 0.42, 0.8, 1.1); if (floors > 2 && !ex) for (const x of [-3, 3]) pane(x, H - 1.35, 0.85, 1.35); });
  });
  chimney(k, r.range(1.6, 3) * (r.next() < 0.5 ? -1 : 1), H + 0.6, -D / 2 + r.range(-1.2, 1.2), h + 0.7, { pots: r.int(1, 3), smoke: r.next() < 0.45 });
  if (shop) { const c = r.pick([['#b0523c', '#e9dcc4'], ['#3f6a76', '#e9dcc4'], ['#5d7a55', '#efe4cf'], ['#b88a3c', '#efe4cf']]); for (const s of [-1, 1]) awning(k, s * 2.3, 3.1, 2.6, 0.9, c, { life: until(r.range(0.35, 0.8)) }); }
  if (door) { doorway(k, { frame: tint(F.wood, col) }); surround(k, { x: 0, y: 0, w: 1.42, h: 2.56 }, 0.14, 0, 0.05); }
  if (!simple && r.next() < 0.35) ivy(k, X - 1.6, 0.1, X + 0.1, H * 0.8, 70, 'ivy', z);
  k.lite = was;
  return { h: H + h, door: { style: r.pick(['plank', 'panel']), c: col }, H };
}

/** Door leaf in its hinge frame: hinge on the y axis, leaf along +x, outside face +z. */
export function doorLeaf(q, { style, c }) {
  const w = 1.06, h = 2.31, wood = tint(F.wood, c, { r: 0.5 }), dark = tint(F.wood, c, { r: 0.55 }); q.use(style === 'plank' || style === 'studded' ? tint(F.plank, c, { r: 0.58 }) : style === 'iron' ? tint(F.paint, c, { r: 0.45, m: 0.5 }) : wood);
  q.rbox(w / 2, h / 2 + 0.01, 0, w, h, 0.055, 0.008, true);
  if (style === 'plank') { q.use(F.iron); for (const y of [0.4, 1.9]) { q.box(0.36, y, 0.034, 0.7, 0.07, 0.014, 'lrtbf'); q.ball(0.72, y, 0.036, 0.045, 7); } q.use(F.paint, '#e9d9b8'); q.at(0.53, 1.62, 0.03, 0, () => { q.use(F.brass); q.ring(0.09, 0.016, 14, 5); }); }
  if (style === 'studded') { q.use(F.iron); for (const y of [0.3, 1.15, 2.0]) { q.box(w / 2, y, 0.034, w, 0.09, 0.014, 'tbf'); for (let i = 0; i < 6; i++) q.ball(0.1 + i * 0.172, y, 0.042, 0.022, 5); } }
  const panel = (x, y, pw, ph) => { q.use(dark); q.rbox(x, y, 0.03, pw, ph, 0.03, 0.022, true); };
  if (style === 'panel') { for (const x of [0.3, 0.76]) { panel(x, 0.45, 0.34, 0.6); panel(x, 1.2, 0.34, 0.66); panel(x, 1.95, 0.34, 0.48); } q.use(F.brass); q.at(0.53, 1.55, 0.05, 0, () => q.ring(0.055, 0.012, 12, 5)); }
  if (style === 'iron') { q.use(F.steel); for (const y of [0.12, 0.8, 1.5, 2.2]) for (let i = 0; i < 7; i++) q.ball(0.08 + i * 0.15, y, 0.03, 0.016, 5); q.use(tint(F.paint, '#38464a', { r: 0.4, m: 0.5 })); for (const y of [0.46, 1.15, 1.85]) q.rbox(0.53, y, 0.026, 0.86, 0.5, 0.02, 0.01, true); }
  if (style === 'glazed') { panel(0.53, 0.45, 0.8, 0.62); q.with({ lit: 255 }, () => { q.use(F.pane); q.card(0.53, 1.5, 0.031, 0.8, 1.2, [0.02, 0.02, 0.48, 0.48]); }); q.use(dark); for (const x of [0.13, 0.53, 0.93]) q.box(x, 1.5, 0.036, 0.03, 1.2, 0.025, 'lrf'); for (const y of [0.9, 1.3, 1.7, 2.1]) q.box(0.53, y, 0.036, 0.8, 0.03, 0.025, 'tbf'); }
  q.use(F.brass); for (const s of [1, -1]) { q.at(0.95, 1.0, s * 0.028, 0, () => q.box(0, 0, 0, 0.07, 0.2, 0.012, 'lrtbfk')); q.ball(0.95, 1.02, s * 0.075, 0.036, 9); q.tube([[0.95, 1.02, s * 0.02], [0.95, 1.02, s * 0.07]], 0.014, 5); }
  q.box(0.53, 0.09, 0.034, 0.96, 0.14, 0.01, 'tf');
}
export { D as DEPTH, vane, pipeRun };
