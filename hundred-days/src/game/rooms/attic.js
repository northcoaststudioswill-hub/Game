/**
 * Ilse's room, under the ridge of Rookery Row: a bed under the slope, two chairs by the window over the
 * plaza, a whistle on its hook, a shelf for what people have given her, and the letters on the wall.
 */
import { F, tint } from '../city/kit.js';
import { wall } from '../city/masonry.js';
import { Room } from './room.js';
import * as P from './parts.js';

const PI = Math.PI, X = 2.95, Z = 2.85, KNEE = 1.15, RIDGE = 3.55, WIN = [[-0.1, 0.9, 1.9, 1.55]];
const SL = Math.hypot(X, RIDGE - KNEE), NX = (RIDGE - KNEE) / SL, NY = X / SL; // the slopes' normals: (+-NX, -NY)
/** Everything a story can end in, in the order the shelf is filled. */
export const KEEP = ['list', 'memories', 'dance', 'edge', 'bell', 'ledger', 'spanner', 'lantern'];

export class Attic extends Room {
  constructor(G, view) {
    super(G, {
      id: 'home', name: 'Ilse’s room', building: 'Rookery Row', z: -600, seed: 23, X, Z, x0: -2.35, x1: 2.35, z0: -2.8, z1: 2.75, top: 2.75, camDist: 3.1,
      planes: [['n', 0, 0, 1, Z, 0.35], ['s', 0, 0, -1, Z, 0.45], ['w', 1, 0, 0, X, 0.1, 0], ['e', -1, 0, 0, X, 0.1, 0], ['w', NX, -NY, 0, RIDGE * NY, 0.05, 0], ['e', -NX, -NY, 0, RIDGE * NY, 0.05, 0]] /* no stepping out through the roof */,
      door: { x: 1.0, side: 'n', look: { style: 'plank', c: '#3f7376' } },
    });
    this.view = { at: [0, 9.9, 1.3], up: 1.6, wide: 1.5, every: 7, tilt: -0.3 };
    this.draw((k) => this._shell(k)); this.draw((k) => this._things(k)); this._parts(); this.finish();
    this.onWall('s', view.panes(this.space, WIN, Z + 0.17)); this.beam = this.onWall('s', view.beams(this.space, WIN, Z + 0.1, { drop: 0.8, side: -0.2 }));
  }
  _shell(k) {
    P.floor(k, X, Z, F.plank, '#8a6a4c'); const cream = '#c6b591', E = Z + 1.5;
    for (const s of [-1, 1]) k.with({ chunk: s < 0 ? 'w' : 'e', cast: false }, () => {
      k.use(tint(F.wood, '#6b7f78', { r: 0.6 })); const x = s * X; if (s < 0) k.quad([x, 0, E], [x, 0, -E], [x, KNEE, -E], [x, KNEE, E]); else k.quad([x, 0, -E], [x, 0, E], [x, KNEE, E], [x, KNEE, -E]);
      for (let i = 0; i <= 8; i++) k.rbox(s * (X - 0.02), KNEE / 2, -Z + (i / 8) * 2 * Z, 0.04, KNEE, 0.07, 0.008); k.rbox(s * (X - 0.03), KNEE, 0, 0.09, 0.07, E * 2, 0.014, true);
      k.use(tint(F.plaster, cream)); const a = [s * X, KNEE, E], b = [s * X, KNEE, -E], c = [0, RIDGE, -E], d = [0, RIDGE, E]; if (s < 0) k.quad(a, b, c, d); else k.quad(b, a, d, c);
      k.use(tint(F.wood, '#5b4433', { r: 0.8 })); for (let i = 0; i < 5; i++) k.at(s * X / 2, (KNEE + RIDGE) / 2 - 0.05, -Z + 0.3 + i * (2 * Z - 0.6) / 4, 0, () => k.rbox(0, 0, 0, SL + 0.1, 0.15, 0.13, 0.018, true), 0, -s * Math.atan2(RIDGE - KNEE, X));
    });
    k.with({ chunk: 'top', cast: false }, () => { k.use(tint(F.wood, '#5b4433', { r: 0.8 })); k.rbox(0, RIDGE - 0.12, 0, 0.2, 0.24, E * 2, 0.02, true); k.rbox(0, 2.62, -1.0, 2.6, 0.14, 0.13, 0.02, true); });
    const gable = (holes, fin) => { k.use(fin); wall(k, -X - 0.1, 0, X + 0.1, KNEE, holes); const cut = holes.map((h) => ({ ...h, d: 0 })); // the triangle above, in strips clipped to the slope
      for (let j = 0; j < 12; j++) { const y0 = KNEE + ((RIDGE - KNEE) * j) / 12, y1 = KNEE + ((RIDGE - KNEE) * (j + 1)) / 12, h0 = X * (RIDGE - y0) / (RIDGE - KNEE), h1 = X * (RIDGE - y1) / (RIDGE - KNEE), q = cut.filter((h) => (y0 + y1) / 2 > h.y && (y0 + y1) / 2 < h.y + h.h)[0]; const strip = (a0, b0, a1, b1) => k.quad([a0, y0, 0], [b0, y0, 0], [b1, y1, 0], [a1, y1, 0], [[a0, y0], [b0, y0], [b1, y1], [a1, y1]]); if (!q) strip(-h0, h0, -h1, h1); else { const l = q.x - q.w / 2, r = q.x + q.w / 2; strip(-h0, l, -h1, l); strip(r, h0, r, h1); } } };
    const skirt = (runs) => { k.use(tint(F.wood, '#6b7f78', { r: 0.6 })); for (const [a, b] of runs) { k.fbox((a + b) / 2, 0.09, 0.02, b - a, 0.18, 0.035, 0.01); k.fbox((a + b) / 2, 1.0, 0.015, b - a, 0.06, 0.03, 0.01); } };
    const rows = 12, snap = (y) => KNEE + Math.round((y - KNEE) / ((RIDGE - KNEE) / rows)) * ((RIDGE - KNEE) / rows);
    P.onWall(k, 's', X, Z, () => k.with({ cast: false }, () => { const [x, y, w, h] = WIN[0]; gable([{ x: -x, y, w, h: snap(y + h) - y, d: 0 }], tint(F.plaster, cream)); P.windowFrame(k, -x, y, w, h, [3, 3], '#3f7376', { sill: 0.36, curtain: '#7a4f63' }); k.use(tint(F.plaster, '#a8987a')); for (const s of [-1, 1]) k.quad(...(s > 0 ? [[-x + w / 2, y, -0.2], [-x + w / 2, y, 0], [-x + w / 2, y + h, 0], [-x + w / 2, y + h, -0.2]] : [[-x - w / 2, y, 0], [-x - w / 2, y, -0.2], [-x - w / 2, y + h, -0.2], [-x - w / 2, y + h, 0]])); skirt([[-X, X]]);
      k.at(-x - 0.45, y, 0.14, 0, () => { k.use(tint(F.paint, '#b0633f', { r: 0.85 })); k.lathe([[0.055, 0], [0.075, 0.11], [0.085, 0.11], [0.085, 0.135], [0.07, 0.13]], 12); k.use(tint(F.cloth, '#6d8a4a')); for (let i = 0; i < 9; i++) { const a = i * 2.4; k.tube([[0, 0.12, 0], [Math.cos(a) * 0.05, 0.2 + (i % 3) * 0.02, Math.sin(a) * 0.05], [Math.cos(a) * 0.1, 0.18 + (i % 3) * 0.04, Math.sin(a) * 0.1]], [0.008, 0.014, 0.003], 4, { smooth: 2 }); } }); }));
    P.onWall(k, 'n', X, Z, () => k.with({ cast: false }, () => {
      const T = snap(2.35); gable([{ x: 1.0, y: 0, w: 1.1, h: T, d: 0 }], tint(F.plaster, cream)); k.at(1.0, 0, 0, 0, () => P.lobby(k, T, '#5b4433')); skirt([[-X, 0.3], [1.7, X]]);
      k.use(tint(F.wood, '#6a4a34')); k.rbox(1.95, 1.62, 0.02, 0.44, 0.12, 0.035, 0.012, true); k.use(F.brass); for (const x of [1.82, 2.08]) k.tube([[x, 1.63, 0.03], [x, 1.6, 0.1], [x, 1.66, 0.12]], 0.01, 5); // two hooks: a coat's, a whistle's
      k.use(F.cloth, '#5b4a63'); k.at(2.08, 0.72, 0.13, 0, () => k.lathe([[0.17, 0], [0.13, 0.35], [0.12, 0.72], [0.04, 0.9]], 9), 0, 0, [1, 1, 0.55]); k.use(tint(F.wood, '#8a6a48')); for (const y of [1.12, 2.02]) k.rbox(-0.75, y, 0.012, 1.95, 0.03, 0.02, 0.006, true);
    }));
  }
  _things(k) {
    const S = this.space;
    // the bed under the slope, head to the back wall
    k.at(-1.95, 0, -1.55, 0, () => {
      k.use(tint(F.wood, '#7a5236')); for (const z of [-1.0, 1.0]) { const h = z < 0 ? 1.0 : 0.66; k.rbox(0, h / 2 + 0.1, z, 1.0, h - 0.2, 0.05, 0.02); for (const x of [-0.5, 0.5]) { k.rbox(x, h / 2, z, 0.075, h, 0.075, 0.015); k.ball(x, h + 0.03, z, 0.045, 9); } } for (const x of [-0.48, 0.48]) k.rbox(x, 0.31, 0, 0.04, 0.16, 2.0, 0.01, true);
      k.use(tint(F.cloth, '#d8cfba')); k.rbox(0, 0.4, 0, 0.92, 0.16, 1.92, 0.05); k.rbox(0, 0.515, -0.72, 0.68, 0.12, 0.36, 0.05, true);
      const q = ['#2f6f74', '#6b3f63', '#c9b78e', '#48607a', '#a8563f', '#7f9a8d', '#d29a3e']; k.with({ cast: false }, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { k.use(F.cloth, q[(i * 3 + j * 5 + (i * j) % 2) % 7]); k.rbox(-0.392 + i * 0.196, 0.5 + (i === 0 || i === 4 ? -0.012 : 0), -0.32 + j * 0.215, 0.194, 0.045, 0.213, 0.014); } k.use(F.cloth, '#2f6f74'); k.rbox(0.5, 0.38, 0.2, 0.025, 0.24, 1.3, 0.01); k.use(F.cloth, '#e4dcc6'); k.rbox(0, 0.515, -0.46, 0.98, 0.035, 0.14, 0.012); });
    }); S.box(-2.95, -2.85, -1.42, -0.5); const bed = this.seat('ilse-bed', 'bed', -1.6, -1.2, PI / 2, { y: 0.5, front: 0.4 }); this.bed = bed;
    k.at(-1.2, 0, -2.55, 0, () => { k.use(tint(F.wood, '#8a6a48')); k.rbox(0, 0.24, 0, 0.36, 0.48, 0.34, 0.014); k.use(F.brass); k.ball(0, 0.34, 0.18, 0.016, 6); P.candle(k, 0.06, 0.48, 0.04, 0.09); P.book(k, -0.07, 0.48, -0.02, 0.4, [0.14, 0.03, 0.2], '#6b3f63'); }); S.box(-1.4, -2.85, -1.0, -2.36);
    // the kettle, the chair, the other chair
    k.at(-0.85, 0, 1.45, 0, () => { P.roundTable(k, 0.34, '#8a5f3c'); P.mug(k, 0.12, 0.77, 0.05, { c: '#2f6f74', a: 1 }); P.mug(k, -0.15, 0.77, 0.08, { c: '#d8cfb6', a: 3 }); P.plate(k, 0.0, 0.77, -0.16, 0.085); }); S.round(-0.85, 1.45, 0.32);
    k.at(-1.72, 0, 1.55, PI / 2 - 0.1, () => P.chair(k, 'arm', '#54402f')); S.round(-1.72, 1.55, 0.24); this.seat('ilse-chair', 'chair', -1.72, 1.55, PI / 2 - 0.1, { y: 0.47 }); k.at(0.02, 0, 1.55, -PI / 2 + 0.35, () => P.chair(k, 'ladder', '#8a5f3c')); S.round(0.02, 1.55, 0.2); this.seat('ilse-other', 'chair', 0.02, 1.55, -PI / 2 + 0.35);
    k.at(1.95, 0, 2.15, -2.35, () => P.ironStove(k, 2.6, { s: 0.74, bend: -0.12 })); P.kettle(k, 1.95, 0.6, 2.15, 0.85, '#8a9aa0'); S.round(1.95, 2.15, 0.34, false);
    // the shelf along the low wall
    k.at(2.55, 0, -0.1, -PI / 2, () => {
      k.use(tint(F.wood, '#8a6a48')); for (const y of [0.04, 0.5, 0.94]) k.rbox(0, y, 0, 2.5, 0.04, 0.34, 0.01, true); for (const x of [-1.25, 0, 1.25]) k.rbox(x, 0.48, 0, 0.04, 0.94, 0.34, 0.01); k.use(tint(F.wood, '#6d5238')); k.box(0, 0.48, -0.16, 2.5, 0.92, 0.012, 'f');
      const r = k.rng, col = ['#6d3038', '#2f5148', '#48607a', '#8a6a3a', '#5b2b3c', '#c9b78e']; let x = -1.18; while (x < -0.12) { const w = r.range(0.028, 0.06), h = r.range(0.2, 0.32); k.with({ cast: false }, () => { k.use(tint(F.cloth, r.pick(col), { r: 0.75 })); k.rbox(x + w / 2, 0.52 + h / 2, 0.02, w - 0.003, h, 0.2, 0.005); }); x += w; }
      for (const [q, w, h, c] of [[0.35, 0.4, 0.26, '#a98a5a'], [0.88, 0.5, 0.2, '#96704a']]) k.at(q, 0.06, 0.02, 0.05, () => { k.use(tint(F.cloth, c)); k.rbox(0, h / 2, 0, w, h, 0.26, 0.015); k.use(tint(F.cloth, '#6b4a30')); k.box(0, h / 2, 0, 0.02, h + 0.004, 0.264, 'tf'); k.box(0, h / 2, 0, w + 0.004, 0.02, 0.264, 'lrf'); }); // things that were never collected
      k.at(-0.7, 0.06, 0.02, 0, () => { k.use(tint(F.cloth, '#7a5236', { r: 0.6 })); k.rbox(0, 0.15, 0, 0.36, 0.3, 0.16, 0.03); k.rbox(0, 0.2, 0.08, 0.35, 0.16, 0.02, 0.01, true); k.use(F.brass); k.rbox(0, 0.13, 0.094, 0.05, 0.05, 0.01, 0.004, true); });
    }); S.box(2.3, -1.45, 2.95, 1.25); this.shelfAt = S.p(1.75, -0.1);
    k.with({ cast: false }, () => { const c = ['#2f6f74', '#c9b78e', '#6b3f63', '#c9b78e', '#48607a']; c.forEach((q, i) => { k.use(F.cloth, q); k.at(0.35, 0.006 + i * 0.003, 0.05, 0, () => k.lathe([[1.0 - i * 0.18, 0], [0.98 - i * 0.18, 0.008], [0, 0.008]], 28), 0, 0, [1, 1, 0.8]); }); });
    this.thing(-0.35, -0.95, 0, [[0, 2.0, 0, 0, 2.2, 0, 0.22]], () => P.hanging(k, 0, 2.05, 0, 2.6, { c: '#3f7376', s: 0.8 }));
    S.waypoints([[1.0, -1.9], [0.4, -1.2], [-0.8, -0.9], [-0.5, 0.2], [0.8, 0.4], [1.4, -0.4], [0.9, 1.6], [-0.4, 2.3], [-1.1, -0.1], [-0.4, -1.7], [1.6, -2.2]]);
    // the sorting table, under the letters: a slab of the old counter, with a vice at one end for mending
    k.at(-0.38, 0, -2.52, 0, () => {
      k.use(tint(F.wood, '#7a5236')); k.rbox(0, 0.8, 0, 1.12, 0.05, 0.52, 0.012, true); k.use(tint(F.wood, '#5b4433')); for (const x of [-0.5, 0.5]) for (const z of [-0.2, 0.2]) k.rbox(x, 0.39, z, 0.06, 0.78, 0.06, 0.01); k.rbox(0, 0.7, 0.22, 1.0, 0.11, 0.03, 0.008); k.use(F.brass); k.ball(-0.2, 0.7, 0.245, 0.016, 7); k.ball(0.2, 0.7, 0.245, 0.016, 7);
      k.use(F.cloth, '#2f5148'); k.box(-0.12, 0.828, 0.02, 0.8, 0.006, 0.42, 'tlrf'); k.use(tint(F.iron, '#3a4148')); k.at(0.44, 0.825, 0.1, 0, () => { k.rbox(0, 0.05, 0, 0.09, 0.1, 0.12, 0.01); k.rbox(0, 0.13, 0.03, 0.1, 0.07, 0.035, 0.006); k.rbox(0, 0.13, -0.03, 0.1, 0.07, 0.035, 0.006); k.tube([[0, 0.1, 0.05], [0, 0.1, 0.15]], 0.01, 7); k.tube([[-0.05, 0.1, 0.15], [0.05, 0.1, 0.15]], 0.006, 6); });
      k.use(F.brass); k.at(0.4, 0.826, -0.16, 0, () => { k.lathe([[0.05, 0], [0.05, 0.02], [0.012, 0.03], [0.012, 0.26], [0, 0.26]], 12); }); k.use(tint(F.paint, '#efe6d0')); k.at(0.4, 1.02, -0.16, 0, () => { k.use(F.oldbrass); k.rbox(0, 0.06, 0, 0.2, 0.012, 0.012, 0.003); for (const s of [-1, 1]) k.lathe([[0.001, 0], [0.04, 0.012]], 12); }); k.use(tint(F.cloth, '#a98a5a')); k.at(-0.46, 0.83, -0.14, 0, () => { for (let i = 0; i < 3; i++) k.at(0, 0.02 + i * 0.024, 0, i, () => k.ring(0.034, 0.013, 14, 6), PI / 2); }); // string, scales, a vice
    }); S.box(-0.96, -2.85, 0.2, -2.22); this.deskAt = S.p(-0.36, -1.8);
    this.wallAt = S.p(-1.02, -1.75); this.hookAt = S.p(1.85, -2.2); this.winAt = S.p(0.75, 2.2); this.stepAt = S.p(0.95, -1.5);
  }
  _parts() {
    const A = this.parts, shelf = (i, fn) => (k) => k.at(2.55, 0.96, -0.1, -PI / 2, () => k.at(-1.05 + i * 0.3, 0, 0.02 + (i % 2) * 0.05, 0, () => fn(k)));
    A.add('list', shelf(0, (k) => { k.use(tint(F.cloth, '#5b2b3c')); k.rbox(0, 0.03, 0, 0.12, 0.06, 0.1, 0.012); k.use(F.brass); k.at(0, 0.085, 0, 0, () => k.ring(0.026, 0.007, 18, 6)); k.rbox(0, 0.113, 0, 0.026, 0.012, 0.018, 0.004, true); }));
    A.add('memories', shelf(1, (k) => { P.book(k, 0, 0, 0, 0.2, [0.2, 0.05, 0.26], '#2f5148'); k.at(0, 0.052, 0, 0.35, () => { k.use(tint(F.cloth, '#c9a45c')); k.box(0.0, 0, 0.03, 0.014, 0.004, 0.24, 't'); }); }));
    A.add('dance', shelf(2, (k) => k.at(0, 0.11, 0, 0, () => { k.use(F.oldbrass); k.rbox(0, 0, 0, 0.18, 0.2, 0.02, 0.008, true); k.use(tint(F.paint, '#efe6d0')); k.card(0, 0, 0.012, 0.15, 0.17); k.use(tint(F.paint, '#8a6a4c')); for (const s of [-1, 1]) { k.extrude(s > 0 ? [[0, 0.0], [0.055, 0.045], [0.05, -0.005], [0.03, -0.045]] : [[0, 0], [-0.03, -0.045], [-0.05, -0.005], [-0.055, 0.045]], 0.012, 0.015); } k.use(F.black); k.box(0, 0, 0.017, 0.007, 0.07, 0.004, 'f'); }, -0.18)));
    A.add('edge', shelf(3, (k) => { k.use(tint(F.paint, '#7f8a90', { r: 0.4 })); k.at(0, 0.035, 0, 0.5, () => k.ball(0, 0, 0, 0.06, 14, 0.6), 0, 0, [1.3, 1, 1]); }));
    A.add('bell', shelf(4, (k) => { k.use(tint(F.cloth, '#a98a5a')); for (let i = 0; i < 4; i++) k.at(0, 0.014 + i * 0.022, 0, i, () => k.ring(0.075 - i * 0.004, 0.012, 20, 6), PI / 2); k.tube([[0.07, 0.08, 0], [0.12, 0.06, 0.05], [0.13, 0.012, 0.11]], 0.012, 6, { smooth: 3 }); for (let i = 0; i < 5; i++) k.tube([[0.13, 0.012, 0.11], [0.11 + i * 0.01, 0.006, 0.15]], 0.003, 3); }));
    A.add('ledger', shelf(5, (k) => k.at(0, 0.13, -0.03, 0, () => { k.use(tint(F.paint, '#e4d9bd', { r: 0.95 })); k.rbox(0, 0, 0, 0.19, 0.25, 0.004, 0.001, true); for (let i = 0; i < 8; i++) { k.use(tint(F.paint, '#4a3a30')); k.card(-0.01, 0.09 - i * 0.025, 0.004, 0.13, 0.005); k.use(tint(F.paint, '#a8321f')); k.at(-0.005, 0.09 - i * 0.025, 0.005, 0, () => k.card(0, 0, 0, 0.15, 0.004), 0, 0.05); } }, -0.12)));
    A.add('spanner', shelf(6, (k) => { k.use(tint(F.cloth, '#48607a')); k.rbox(0, 0.012, 0, 0.2, 0.024, 0.14, 0.01); k.use(F.brass); k.at(0, 0.036, 0, 0.5, () => k.tube([[-0.07, 0, 0], [0.05, 0, 0], [0.075, 0, 0]], [0.012, 0.009, 0.004], 9, { caps: true })); }));
    A.add('lantern', shelf(7, (k) => { P.plate(k, 0, 0, 0, 0.07); k.use(tint(F.paint, '#3f74a8', { r: 0.5 })); k.at(0, 0.024, 0, 0.7, () => k.extrude([[-0.035, -0.02], [0.03, -0.028], [0.04, 0.012], [-0.01, 0.03]], 0, 0.006), -PI / 2); }));
    A.add('penny', shelf(8, (k) => k.at(0, 0.09, 0, 0, () => { k.use(tint(F.cloth, '#a8321f')); k.tube([[0, 0.02, 0], [-0.04, -0.05, 0.02], [0, -0.085, 0.03], [0.05, -0.05, 0.02], [0, 0.02, 0]], 0.004, 5, { smooth: 4 }); k.use(F.copper); k.at(0, 0.02, 0.01, 0, () => k.ring(0.017, 0.007, 16, 5)); })));
    // this morning's post, on the table and under it
    const desk = (x, z, fn) => (k) => k.at(-0.38 + x, 0.832, -2.52 + z, 0, () => fn(k)), env = (k, y, a, c) => k.at(0, y, 0, a, () => { k.use(tint(F.paint, c, { r: 0.95 })); k.box(0, 0.004, 0, 0.2, 0.008, 0.13, 'tlrf'); k.use(tint(F.paint, '#a8321f')); k.box(0.07, 0.0085, -0.035, 0.028, 0.001, 0.034, 't'); k.use(tint(F.paint, '#4a3a30')); for (let i = 0; i < 3; i++) k.box(-0.03, 0.0085, -0.01 + i * 0.018, 0.09 - i * 0.02, 0.001, 0.004, 't'); });
    A.add('pl1', desk(-0.28, 0.08, (k) => env(k, 0, 0.2, '#efe6d0'))); A.add('pl2', desk(-0.25, 0.06, (k) => env(k, 0.009, -0.25, '#e2d3a8'))); A.add('pl3', desk(-0.02, 0.1, (k) => env(k, 0, 0.5, '#dfe0cc'))); A.add('pl4', desk(0.01, 0.09, (k) => env(k, 0.009, 0.05, '#ead2c0')));
    const box = (w, h, d, c, a) => (k) => k.at(0, 0, 0, a, () => { k.use(tint(F.cloth, c, { r: 0.85 })); k.rbox(0, h / 2, 0, w, h, d, 0.012, true); k.use(tint(F.cloth, '#6d4a24')); k.box(0.02, h / 2, 0, 0.012, h + 0.005, d + 0.005); k.box(0, h / 2, 0, w + 0.005, 0.012, d + 0.005); }); A.add('pp1', desk(-0.3, -0.12, box(0.24, 0.17, 0.18, '#b98f56', 0.15))); A.add('pp2', desk(0.0, -0.13, box(0.19, 0.22, 0.17, '#c9a56a', -0.2)));
    A.add('pw', (k) => k.at(-0.02, 0, -2.42, 0.1, () => { k.use(tint(F.wood, '#a57a48')); k.rbox(0, 0.2, 0, 0.42, 0.38, 0.3, 0.012, true); k.use(tint(F.wood, '#6d4a24')); for (const s of [-1, 1]) k.rbox(s * 0.19, 0.2, 0.15, 0.05, 0.39, 0.02, 0.004, true); }));
    A.add('pc', (k) => k.at(-0.62, 0, -2.38, -0.08, () => { k.use(tint(F.wood, '#6b7f78')); for (const [x, z, w, d] of [[0, 0.15, 0.46, 0.02], [0, -0.15, 0.46, 0.02], [0.22, 0, 0.02, 0.3], [-0.22, 0, 0.02, 0.3]]) k.rbox(x, 0.15, z, w, 0.3, d, 0.005, true); for (let i = 0; i < 9; i++) k.at(-0.17 + i * 0.042, 0.2 + ((i * 7) % 4) * 0.012, 0, 0, () => { k.use(tint(F.paint, ['#efe6d0', '#e2d3a8', '#dfe0cc'][i % 3], { r: 0.95 })); k.rbox(0, 0, 0, 0.012, 0.19, 0.24, 0.002, true); }, 0, -0.12); k.use(tint(F.paint, '#efe6d0')); k.at(0, 0.16, 0.162, 0, () => k.card(0, 0, 0, 0.28, 0.1)); k.use(tint(F.paint, '#4a3a30')); k.at(0, 0.16, 0.164, 0, () => { k.card(0, 0.018, 0, 0.2, 0.018); k.card(0, -0.018, 0, 0.14, 0.01); }); }));
    A.add('cog', shelf(-0.55, (k) => { k.use(F.brass); k.at(0, 0.06, 0, 0.3, () => k.gear(0.05, 14, 0.016, { spokes: 5 }), -0.3); }));
    this.hung.add('whistle', (k) => k.at(1.82, 1.52, -Z + 0.13, 0, () => { k.use(tint(F.cloth, '#6b3f63')); k.tube([[0, 0.12, 0], [-0.035, 0, 0], [0, -0.1, 0.01], [0.035, 0, 0], [0, 0.12, 0]], 0.005, 5, { smooth: 4 }); k.use(F.brass); k.at(0, -0.13, 0.01, 0, () => { k.lathe([[0.02, -0.03], [0.02, 0.03]], 12); k.rbox(0.03, 0.018, 0, 0.05, 0.02, 0.026, 0.004, true); }, PI / 2); }));
    A.add('envelope', (k) => k.at(0.95, 0.012, -1.5, 0.35, () => { k.use(tint(F.paint, '#efe6d0', { r: 0.95 })); k.box(0, 0, 0, 0.24, 0.008, 0.16, 'tlrf'); k.use(tint(F.paint, '#a8321f')); k.cyl(0, 0.004, 0.0, 0.017, 0.015, 0.006, 10); k.use(tint(F.paint, '#c9b893')); for (const s of [-1, 1]) k.at(s * 0.058, 0.0048, -0.036, 0, () => k.box(0, 0, 0, 0.135, 0.001, 0.003, 't'), 0, 0); }));
    const COL = ['#e9dcbf', '#efe6d0', '#dfe0cc', '#e6cfc0', '#e2d3a8'];
    for (let i = 0; i < 28; i++) this.hung.add('l' + i, (k) => k.at(-0.75, 0, -Z, 0, () => { const c = i % 7, r = Math.floor(i / 7), j = ((i * 37) % 11) / 11 - 0.5; P.letter(k, -0.84 + c * 0.28 + j * 0.05, 1.9 - r * 0.225 + ((i * 53) % 7 - 3) * 0.008, 0.026 + (i % 3) * 0.004, 0.17 + ((i * 29) % 5) * 0.008, j * 0.22, COL[(i * 3) % 5], { lines: 3 + (i % 3), pin: ['#8c3b2a', '#2f6f74', '#c98b2e'][i % 3], h: 0.17 + ((i * 17) % 4) * 0.012 }); }));
  }
  refresh() {
    const G = this.G, S = G.campaign.S, R = G.rooms, ids = G.stories.keepsakes.map((k) => k.id);
    if (S.corra === 'you' && G.day > 14) ids.push('cog'); if (G.day >= 100) ids.push('penny'); if (!['tamsin', 'both'].includes(S.heir) && !G.courier.gains.has('whistle')) ids.push('whistle');
    { const t = G.courier.table(), l = t.filter((j) => (j.size || 2) === 1).length, q = t.filter((j) => (j.size || 2) === 2).length; for (let i = 1; i <= Math.min(4, l); i++) ids.push('pl' + i); for (let i = 1; i <= Math.min(2, q); i++) ids.push('pp' + i); if (t.some((j) => j.size >= 4)) ids.push('pw'); if (G.day >= 6 && (!G.courier.dead.S.opened || G.courier.dead.left.length)) ids.push('pc'); }
    if (R.waiting()) ids.push('envelope'); for (let i = 0; i < Math.min(28, R.letters().length); i++) ids.push('l' + i);
    this.show(ids);
  }
  mood({ dark, day, reserve }) {
    const lamp = dark * 0.95 + 0.05;
    return {
      glow: lamp, fire: 0, exposure: 1.1 + 0.12 * dark, hemi: ['#c4b494', '#5a4434', 0.24 + 0.8 * day + 0.68 * lamp], env: 0.1 + 0.32 * day + 0.08 * lamp, beam: day,
      lights: [{ p: [-0.3, 2.25, -0.7], c: '#ffbe7c', i: 0.6 + 10 * lamp, r: 8 }, day > 0.25 ? { p: [-0.1, 1.7, 1.9], c: 'day', i: 10 * day, r: 8 } : { p: [1.7, 0.5, 1.75], c: '#ff8a3c', i: 2.4, r: 4, flick: 1 }, { p: [-1.2, 0.8, -2.3], c: '#ffb060', i: 2.6 * lamp, r: 4 }, { p: [1.7, 0.5, 1.75], c: '#ff8a3c', i: 2 + 1.5 * dark, r: 4, flick: 1 }],
    };
  }
}
