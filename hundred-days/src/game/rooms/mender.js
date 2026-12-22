/**
 * The Mender: half surgery, half workshop. A wall of small drawers on the left, a long bench under
 * hanging limbs at the back, a table in the middle for whoever is in pieces, three cots and a stove.
 * Before Fen has oil it is cold, sheeted and mostly shut; afterwards it is the warmest place open late.
 */
import { F, tint } from '../city/kit.js';
import { lectern, spareParts, crate } from '../city/props.js';
import { Room } from './room.js';
import * as P from './parts.js';
import { CLIPS } from '../../animation/clips.js';
import { expand } from '../../animation/pose.js';

const PI = Math.PI, X = 5.1, Z = 4.2, TOP = 3.35, WIN = [[-3.0, 0.95, 2.1, 1.6], [3.0, 0.95, 2.1, 1.6]];
/** Talking flat on one's back: the arms stay on the blanket. */
const flat = (h) => expand({ head: [-4, h, 0], 'upperArm_*': [-6, 0, 7], 'foreArm_*': [-16, 0, 0], 'hand_*': [0, 0, 8], face: 'neutral' });
CLIPS.murmur = { kind: 'social', loop: true, dur: 4, upper: true, talk: CLIPS.talk.talk, keys: [[0, 8], [2, 14], [4, 8]].map(([t, h]) => ({ t, s: flat(h), ease: 'inOut' })) };

const VG = '#55877a', TILE = '#6f9a8d';

export class Mender extends Room {
  constructor(G, view) {
    super(G, {
      id: 'mender', name: 'The Mender', building: 'The Mender', z: 600, seed: 17, X, Z, x0: -4.6, x1: 5.05, z0: -3.35, z1: 4.1, top: 2.95, camDist: 4.2,
      planes: [['n', 0, 0, 1, Z, 0.95], ['s', 0, 0, -1, Z, 0.4], ['w', 1, 0, 0, X, 0.6], ['e', -1, 0, 0, X, 0.4]],
      door: { x: 0, side: 's', look: { style: 'glazed', c: '#d7d2c4' } },
    });
    this.view = { at: [0, 1.75, 0.9], every: 14 };
    this.draw((k) => this._shell(k)); this.draw((k) => this._work(k)); this.draw((k) => this._ward(k));
    this._parts(); this.finish();
    this.onWall('s', view.panes(this.space, WIN, Z + 0.17)); this.beam = this.onWall('s', view.beams(this.space, WIN, Z + 0.1, { drop: 0.95, side: -0.25 }));
  }
  _shell(k) {
    P.floor(k, X, Z, F.plank, '#8b7a66'); P.ceiling(k, X, Z, TOP, '#c9c3b2'); P.beams(k, X, Z, TOP, 5, { c: '#8f8676', h: 0.2, w: 0.16 });
    const W = { c: '#c9c2ae', fin: F.paint, dadoC: TILE, dado: 1.15, cap: tint(F.paint, '#e2dac6', { r: 0.4 }) };
    P.onWall(k, 's', X, Z, () => { P.plaster(k, X, TOP, [{ x: 0, y: 0, w: 1.1, h: 2.35, d: 0 }, ...WIN.map(([x, y, w, h]) => ({ x: -x, y, w, h, d: 0.2 }))], W); P.lobby(k, 2.35, '#4f7f73'); for (const [x, y, w, h] of WIN) { P.windowFrame(k, -x, y, w, h, [4, 3], '#4f7f73', { sill: 0.32 }); }
      k.with({ cast: false }, () => { P.letter(k, -1.32, 1.72, 0.012, 0.34, -0.02, '#efe6d0', { lines: 7 }); P.letter(k, -1.36, 1.32, 0.03, 0.22, 0.05, '#d9b25e', { lines: 3, h: 0.2 }); k.use(F.brass); k.at(1.25, 1.95, 0.02, 0, () => { k.tube([[0, 0, 0], [0, 0.06, 0.12], [0, -0.02, 0.16]], 0.012, 5, { smooth: 2 }); k.lathe([[0.07, -0.13], [0.05, -0.08], [0.03, -0.03], [0, -0.02]], 12); }); k.use(F.cloth, '#d8cfb6'); k.rbox(1.3, 1.25, 0.08, 0.34, 0.9, 0.1, 0.045, true); }); });
    P.onWall(k, 'e', X, Z, () => { P.plaster(k, Z, TOP, [], W); k.with({ cast: false }, () => { // a chart of a hand, the rail for the curtains
      k.use(tint(F.paint, '#e6dbc0', { r: 0.9 })); k.card(-2.25, 2.1, 0.012, 0.75, 0.95); k.use(F.darkwood); for (const s of [-1, 1]) k.rbox(-2.25, 2.1 + s * 0.48, 0.02, 0.82, 0.035, 0.035, 0.01, true); k.at(-2.25, 2.62, 0.05, 0, () => P.limb(k, 'arm', 1.15)); k.use(tint(F.paint, '#5a4a3e')); for (const [x, y, w] of [[-1.98, 2.3, 0.16], [-2.5, 2.2, 0.14], [-1.99, 1.95, 0.14], [-2.52, 1.85, 0.12]]) { k.card(x, y, 0.014, w, 0.012); k.card(x, y - 0.03, 0.014, w * 0.7, 0.012); }
      k.use(F.brass); k.tube([[-0.1, 2.3, 0.05], [-0.1, 2.3, 2.05]], 0.016, 6); k.tube([[1.7, 2.3, 0.05], [1.7, 2.3, 2.05]], 0.016, 6); }); });
    // the drawers: every one a different size of nothing much
    P.onWall(k, 'w', X, Z, () => {
      P.plaster(k, Z, TOP, [], W); const n = 14, m = 11, L = 6.1, x0 = -2.25, H = 2.5, c = ['#7a5a3e', '#86654a', '#6f5038', '#7f6146']; k.use(tint(F.wood, '#54402f')); k.rbox(x0 + L / 2 - 0.55, H / 2 + 0.06, 0.18, L, H + 0.12, 0.36, 0.02); const r = k.rng;
      k.with({ cast: false }, () => { for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const w = L / n, h = (H - 0.12) / m, x = x0 - 0.55 + (i + 0.5) * w, y = 0.16 + (j + 0.5) * h, out = r.next() < 0.05 ? r.range(0.06, 0.16) : 0; k.use(tint(F.wood, r.pick(c), { r: 0.6 })); if (out) k.rbox(x, y, 0.37 + out / 2, w - 0.03, h - 0.03, out + 0.02, 0.006, true); else k.fbox(x, y, 0.365, w - 0.024, h - 0.024, 0.022, 0.007); k.use(tint(F.paint, '#e4d9bd', { r: 0.9 })); k.card(x, y + 0.045, 0.378 + out, w * 0.42, 0.036); k.use(F.brass); k.ball(x, y - 0.035, 0.392 + out, 0.017, 6); } });
      // a ladder on a rail
      k.use(F.brass); k.tube([[-2.7, 2.56, 0.44], [3.2, 2.56, 0.44]], 0.018, 7); k.use(tint(F.wood, '#9a7048')); for (const x of [1.95, 2.35]) k.tube([[x, 2.58, 0.46], [x, 0.0, 0.86]], 0.024, 7); for (let i = 1; i < 8; i++) k.tube([[1.95, i * 0.3, 0.86 - i * 0.047], [2.35, i * 0.3, 0.86 - i * 0.047]], 0.015, 6);
    });
    for (const [x, z] of [[-1.3, -0.35], [2.6, -2.2], [2.4, 1.6]]) this.thing(x, z, 0, [[0, 2.1, 0, 0, 2.35, 0, 0.28]], () => P.hanging(k, 0, x < 0 ? 2.05 : 2.2, 0, TOP, { c: VG, s: x < 0 ? 1.25 : 0.85 }));
  }
  _work(k) {
    const S = this.space;
    P.onWall(k, 'n', X, Z, () => {
      P.plaster(k, X, TOP, [], { c: '#c9c2ae', fin: F.paint, dadoC: TILE, dado: 1.15 });
      k.at(-1.95, 0, 0.42, 0, () => { // the bench
        k.use(tint(F.wood, '#8a6240')); k.rbox(0, 0.89, 0, 4.7, 0.075, 0.8, 0.018, true); k.use(tint(F.wood, '#54402f')); for (const x of [-2.2, -0.75, 0.75, 2.2]) k.rbox(x, 0.43, 0.28, 0.1, 0.86, 0.1, 0.014); k.rbox(0, 0.22, 0, 4.4, 0.04, 0.6, 0.01, true); k.rbox(0, 0.78, 0.33, 4.4, 0.13, 0.04, 0.012, true);
        k.use(F.iron); k.rbox(-1.1, 0.99, 0.3, 0.17, 0.13, 0.12, 0.014, true); k.rbox(-1.1, 0.99, 0.45, 0.17, 0.13, 0.05, 0.012, true); k.tube([[-1.2, 0.96, 0.56], [-1.0, 0.96, 0.56]], 0.009, 5); k.tube([[-1.1, 0.96, 0.3], [-1.1, 0.96, 0.56]], 0.016, 6);
        k.use(F.brass); k.at(-0.45, 0.945, 0.05, 0, () => k.gear(0.17, 22, 0.03, { spokes: 5 }), -PI / 2); k.use(F.steel); k.at(-0.22, 0.945, 0.17, 0, () => k.gear(0.075, 10, 0.045, { spokes: 0 }), -PI / 2); for (let i = 0; i < 6; i++) { k.use([F.steel, F.brass, F.copper][i % 3]); P.coil(k, 0.25 + i * 0.16, 0.93, 0.02 + (i % 2) * 0.14, 0.05 + i * 0.005, 0.1 + (i % 3) * 0.05, 5, 0.008); }
        k.at(1.45, 0.93, 0.05, 0.4, () => { k.use(F.cloth, '#d8cfb6'); k.box(0, 0.004, 0, 0.55, 0.01, 0.4, 'tlrf'); k.use(F.porcelain); k.rbox(0, 0.035, 0, 0.09, 0.04, 0.1, 0.012, true); for (let i = 0; i < 4; i++) k.tube([[-0.033 + i * 0.022, 0.03, 0.05], [-0.033 + i * 0.022, 0.05, 0.1], [-0.033 + i * 0.022, 0.025, 0.14]], 0.009, 5); k.use(F.brass); k.cyl(0, 0.015, -0.1, 0.03, 0.03, 0.05, 8); k.use(F.steel); for (let i = 0; i < 3; i++) k.at(0.16 + i * 0.03, 0.014, 0, 0.1, () => k.box(0, 0, 0, 0.008, 0.008, 0.18, 'tlrf')); });
        k.at(-1.85, 0.92, 0, 0.3, () => { k.use(tint(F.wood, '#6a4830')); k.rbox(0, 0.13, 0, 0.42, 0.26, 0.3, 0.012, true); k.use(F.black); k.card(0, 0.15, 0.152, 0.36, 0.17); k.use(F.steel); for (let i = 0; i < 5; i++) k.at(-0.13 + i * 0.065, 0.16, 0.156, 0, () => k.box(0, 0, 0, 0.01, 0.13, 0.008, 'f')); });
        k.use(tint(F.cloth, '#c9a85e')); k.box(0.2, 0.32, 0.02, 1.1, 0.16, 0.42, 'tlrf'); k.use(tint(F.wood, '#96704a')); k.rbox(0.2, 0.33, 0.25, 1.2, 0.2, 0.03, 0.01); for (const x of [-0.4, 0.8]) k.rbox(x, 0.33, 0, 0.03, 0.2, 0.52, 0.01); k.with({ cast: false }, () => { for (let i = 0; i < 6; i++) k.at(-0.2 + i * 0.17, 0.44, 0.02 + (i % 2) * 0.08, 0.6 * i, () => P.limb(k, i % 2 ? 'leg' : 'arm', 0.62), PI / 2 - 0.2); });
      });
      // the rail over it: arms, legs, springs by weight
      k.with({ cast: false }, () => { k.use(F.brass); k.tube([[-4.3, 2.55, 0.2], [0.5, 2.55, 0.2]], 0.02, 7); for (const x of [-4.2, -2.0, 0.4]) k.tube([[x, 2.55, 0.2], [x, 2.62, 0.02]], 0.014, 5);
        for (let i = 0; i < 13; i++) { const x = -4.05 + i * 0.35, kind = i % 3 === 2 ? 'spring' : i % 2 ? 'leg' : 'arm'; k.use(F.iron); k.tube([[x, 2.57, 0.2], [x, 2.5, 0.2]], 0.006, 4); if (kind === 'spring') { k.use(i % 2 ? F.brass : F.steel); P.coil(k, x, 1.95 + (i % 4) * 0.04, 0.2, 0.06, 0.52 - (i % 4) * 0.06, 8, 0.011); } else k.at(x, 2.46, 0.2, (i % 4) * 0.5 - 0.6, () => P.limb(k, kind, 0.92)); }
        k.use(tint(F.wood, '#6a4a34')); k.rbox(-1.95, 1.5, 0.09, 4.6, 0.035, 0.18, 0.008, true); const r = k.rng, col = ['#3f7f86', '#b5552e', '#c98b2e', '#e4d9bd', '#7d9a3a']; for (let i = 0; i < 21; i++) if (r.next() < 0.8) { const x = -4.15 + i * 0.215; if (i % 4 === 3) { k.use(tint(F.paint, '#d9d2c0', { r: 0.25 })); k.at(x, 1.518, 0.09, 0, () => k.lathe([[0.045, 0], [0.05, 0.02], [0.05, 0.1], [0.03, 0.115], [0, 0.12]], 10)); } else P.flask(k, x, 1.518, 0.09, r.range(0.14, 0.24), r.pick(col), r.range(0.026, 0.04)); } });
    });
    S.box(-4.6, -4.2, 0.45, -3.2);
    k.at(1.75, 0, -3.55, 0, () => { k.use(F.slab); k.rbox(0, 0.02, 0.1, 1.15, 0.04, 1.1, 0.012); }); S.round(1.75, -3.55, 0.5, false);
    // the table in the middle, and whoever is on it
    this.thing(-1.3, -0.35, 0.18, [[-0.6, 0.7, 0, 0.6, 0.7, 0, 0.4]], () => {
      k.use(tint(F.paint, '#e2dac6', { r: 0.35 })); k.rbox(0, 0.86, 0, 1.75, 0.07, 0.72, 0.03, true); k.use(F.brass); k.lathe([[0.3, 0], [0.3, 0.04], [0.09, 0.1], [0.07, 0.55], [0.16, 0.7], [0.24, 0.825]], 18); k.use(F.iron); k.at(0.34, 0.6, 0, PI / 2, () => k.ring(0.15, 0.014, 18, 6)); k.tube([[0.08, 0.6, 0], [0.34, 0.6, 0]], 0.014, 6);
      k.use(F.cloth, '#d8cfb6'); k.box(0, 0.9, 0, 1.5, 0.012, 0.66, 'tlrf');
      k.at(-0.08, 0.93, 0, 0, () => { k.use(F.porcelain); k.at(0, 0.1, 0, 0, () => k.lathe([[0.1, -0.26], [0.13, -0.16], [0.16, 0.02], [0.175, 0.14], [0.1, 0.24], [0.05, 0.27]], 16), 0, -PI / 2, [1, 1, 1.25]); k.use(F.brass); k.at(-0.02, 0.23, 0, 0, () => { k.ring(0.07, 0.012, 16, 5); k.gear(0.052, 12, 0.02, { spokes: 4 }); }, -PI / 2); k.ball(0.27, 0.1, 0.15, 0.034, 8); k.ball(0.27, 0.1, -0.15, 0.034, 8); });
      k.at(0.45, 0.94, 0.12, 1.45, () => P.limb(k, 'arm', 0.9), PI / 2); k.at(-0.5, 0.96, -0.14, -1.7, () => P.limb(k, 'leg', 0.8), PI / 2); k.use(F.steel); for (let i = 0; i < 4; i++) k.at(0.5 + i * 0.05, 0.915, -0.2, 0.05 * i, () => k.box(0, 0, 0, 0.012, 0.01, 0.17, 'tlrf'));
    });
    S.box(-2.25, -0.85, -0.35, 0.15);
    this.thing(1.0, 2.45, -2.4, [[0, 0.4, 0, 0, 1.0, 0, 0.35]], () => lectern(k)); S.round(1.0, 2.45, 0.34, false); this.bookAt = S.p(0.6, 2.05);
    k.at(0.75, 0, -2.6, 0.25, () => P.chair(k, 'arm', '#54402f')); S.round(0.75, -2.6, 0.24);
    k.at(-2.3, 0, 3.35, 2.6, () => P.chair(k, 'ladder', '#4f7f73')); S.round(-2.3, 3.35, 0.2); k.at(-3.2, 0, 3.55, PI, () => P.chair(k, 'round', '#8a5f3c')); S.round(-3.2, 3.55, 0.2);
    // what fills the floor of a place like this: a trolley, a bench to wait on, parts that came in this morning, mats where people stand
    this.thing(0.55, -0.55, 0.35, [[0, 0.5, 0, 0, 0.8, 0, 0.35]], () => { k.use(tint(F.paint, '#e2dac6', { r: 0.35 })); for (const y of [0.32, 0.8]) k.rbox(0, y, 0, 0.62, 0.03, 0.42, 0.012, true); k.use(F.brass); for (const x of [-0.28, 0.28]) for (const z of [-0.18, 0.18]) { k.tube([[x, 0.06, z], [x, 0.86, z]], 0.012, 6); k.ball(x, 0.04, z, 0.035, 8); } k.tube([[0.28, 0.86, -0.18], [0.36, 0.9, -0.18], [0.36, 0.9, 0.18], [0.28, 0.86, 0.18]], 0.012, 6, { smooth: 2 }); P.flask(k, -0.2, 0.815, -0.08, 0.2, '#3f7f86'); P.flask(k, -0.1, 0.815, -0.1, 0.16, '#c98b2e'); k.use(F.steel); for (let i = 0; i < 5; i++) k.box(0.02 + i * 0.045, 0.822, 0.06, 0.012, 0.01, 0.17, 'tlrf'); k.use(F.cloth, '#d8cfb6'); k.rbox(0.12, 0.37, 0, 0.3, 0.09, 0.26, 0.03); k.at(-0.17, 0.36, 0.02, 0.3, () => P.limb(k, 'arm', 0.5), PI / 2); }); S.round(0.55, -0.55, 0.33, false);
    k.at(3.05, 0, 3.72, PI, () => P.settle(k, 1.9, { c: '#4f7f73', cushion: '#7a6a4a', h: 1.0 })); S.box(2.0, 3.55, 4.1, 4.2); this.seat('mend-wait2', 'mendseat', 2.6, 3.68, PI, { y: 0.47 }); this.seat('mend-wait3', 'mendseat', 3.5, 3.68, PI, { y: 0.47 });
    k.at(-4.05, 0, 3.55, 0.35, () => spareParts(k)); k.at(-4.2, 0, 2.95, -0.2, () => crate(k, 0.44, 0.34, 0.4, '#a87f52')); S.round(-4.1, 3.3, 0.55);
    P.rug(k, -1.3, -0.2, 2.7, 2.0, 0.18, ['#5f7f74', '#d2c7a8', '#7a5a4c']); P.rug(k, 2.45, -0.5, 0.75, 4.6, 0, ['#7a4f3c', '#c0a874', '#7a4f3c']); P.rug(k, 0, 3.2, 1.1, 1.5, 0, ['#5a5a48', '#a59a74', '#5a5a48']);
    this.seat('mend-chair', 'mendseat', 0.75, -2.6, 0.25, { y: 0.47 }); this.seat('mend-wait0', 'mendseat', -2.3, 3.35, 2.6); this.seat('mend-wait1', 'mendseat', -3.2, 3.55, PI);
    this.seat('mend-bench0', 'mendbench', -2.6, -2.93, PI, { kind: 'stand' }); this.seat('mend-table', 'mendbench', -1.2, 0.5, PI + 0.18, { kind: 'stand' }); this.seat('mend-bench1', 'mendbench', -0.9, -2.93, PI, { kind: 'stand' });
  }
  _ward(k) {
    const S = this.space, zs = [-2.35, -0.55, 1.25];
    zs.forEach((z, i) => {
      k.at(4.02, 0, z, 0, () => { // iron cot, head to the wall
        k.use(tint(F.iron, '#5a5f5c')); for (const x of [-0.98, 0.98]) { const h = x > 0 ? 1.0 : 0.72; k.tube([[x, 0, -0.4], [x, h, -0.4], [x, h, 0.4], [x, 0, 0.4]], 0.02, 7); for (const q of [-0.2, 0, 0.2]) k.tube([[x, 0.4, q], [x, h, q]], 0.01, 5); k.use(F.brass); for (const q of [-0.4, 0.4]) k.ball(x, h + 0.03, q, 0.032, 8); k.use(tint(F.iron, '#5a5f5c')); } for (const q of [-0.38, 0.38]) k.rbox(0, 0.36, q, 1.94, 0.05, 0.03, 0.008, true);
        k.use(tint(F.cloth, '#d8d0bb')); k.rbox(0, 0.43, 0, 1.9, 0.13, 0.76, 0.05, true); k.rbox(0.72, 0.52, 0, 0.36, 0.1, 0.56, 0.045, true);
      });
      S.box(2.95, z - 0.45, 5.1, z + 0.45);
      const s = this.seat('cot' + i, 'cot', 3.93, z, -PI / 2, { kind: 'bed', y: 0.5 }); s.approach.copy(S.p(2.6, z));
      k.at(4.75, 0, z + 0.85, 0, () => { k.use(tint(F.wood, '#7a5a3e')); k.rbox(0, 0.28, 0, 0.4, 0.56, 0.36, 0.015); k.use(F.brass); k.ball(-0.21, 0.4, 0, 0.018, 6); P.mug(k, 0.02, 0.56, 0.05, { c: '#d8cfb6' }); if (i === 1) P.candle(k, -0.08, 0.56, -0.08, 0.08); });
    });
    S.box(4.5, -3.4, 5.1, 2.4);
    k.with({ cast: false }, () => { for (const z of [-1.45, 0.35]) { k.use(F.brass); k.tube([[2.9, 2.3, z], [5.1, 2.3, z]], 0.014, 6); k.use(F.cloth, '#a9b9ac'); for (let i = 0; i < 9; i++) k.at(4.98 - i * 0.085, 0.45, z + (i % 2) * 0.05 - 0.02, 0, () => k.lathe([[0.065, 0], [0.055, 1.2], [0.04, 1.84]], 6)); } });
    S.waypoints([[0, 3.3], [0, 2.4], [-1.6, 2.2], [-3.3, 2.6], [-3.3, 1.0], [-3.3, -1.0], [-3.2, -2.5], [-1.3, 0.9], [-1.6, -1.9], [0.2, -1.7], [0.3, 0.55], [1.45, -0.4], [1.2, 1.1], [2.4, 1.25], [2.4, -0.55], [2.4, -2.35], [1.4, -1.4], [1.9, 2.4], [3.6, 3.1], [0.4, -2.0]]);
    const by = (id) => this.stations.find((s) => s.id === id);
    // 'ward:n' in script.js: Fen's chair, beside it, across from it, the bench, the end of a cot
    this.spots = [by('mend-chair'), { pos: S.p(1.35, -1.75), yaw: -2.5, occupant: null }, { pos: S.p(0.15, -1.75), yaw: 2.5, occupant: null }, by('mend-bench0'), by('mend-bench1'), { pos: S.p(2.35, 0.4), yaw: 1.57, occupant: null }];
  }
  /** Sheets and shutters while it is shut; blankets, oil and a fire once it isn't. */
  _parts() {
    const zs = [-2.35, -0.55, 1.25], A = this.parts;
    A.add('shut', (k) => {
      k.use(F.cloth, '#a59d8c'); for (const z of [-2.35, -0.55]) k.at(4.02, 0, z, 0, () => { k.rbox(0, 0.5, 0, 2.02, 0.3, 0.9, 0.09); k.rbox(0.7, 0.66, 0, 0.5, 0.14, 0.62, 0.06); }); k.at(-1.3, 0, -0.35, 0.18, () => { k.rbox(0, 0.92, 0, 1.9, 0.2, 0.9, 0.07); k.rbox(-0.05, 1.05, 0, 0.7, 0.2, 0.5, 0.09); for (const s of [-1, 1]) k.box(0, 0.62, s * 0.455, 1.86, 0.5, 0.01, 'fk'); });
      k.use(F.plank, '#7f6448'); for (let i = 0; i < 5; i++) k.at(3.0, 1.06 + i * 0.35, Z - 0.09, 0, () => k.rbox(0, 0, 0, 2.5, 0.27, 0.03, 0.008, true), 0, (i % 2 ? 1 : -1) * 0.025);
      k.at(1.75, 0, -3.55, 0, () => P.ironStove(k, TOP, { lit: false })); k.at(2.35, 0, -3.3, 0, () => { k.use(F.iron); k.lathe([[0.14, 0], [0.17, 0.26], [0.18, 0.27]], 12); });
    });
    A.add('open', (k) => {
      const c = ['#a8563f', '#48707a', '#b58a3e']; zs.forEach((z, i) => k.at(4.02, 0, z, 0, () => { k.use(F.cloth, c[i]); k.rbox(-0.42, 0.485, 0, 1.08, 0.07, 0.86, 0.03); for (const s of [-1, 1]) k.rbox(-0.42, 0.4, s * 0.415, 1.06, 0.2, 0.03, 0.012); k.use(F.cloth, '#e4dcc6'); k.rbox(0.18, 0.525, 0, 0.16, 0.03, 0.86, 0.012); }));
      k.at(1.75, 0, -3.55, 0, () => P.ironStove(k, TOP, { lit: true })); P.kettle(k, 1.8, 0.8, -3.5, 1.05); for (let i = 0; i < 3; i++) P.flask(k, 0.12 + i * 0.12, 0.93, -3.72 + (i % 2) * 0.1, 0.27, '#c98b2e', 0.045); k.at(2.45, 0, -3.35, 0, () => { k.use(tint(F.wood, '#7a5a3e')); for (let i = 0; i < 7; i++) k.tube([[-0.2, 0.05 + Math.floor(i / 3) * 0.09, -0.12 + (i % 3) * 0.1 + (i > 5 ? 0.1 : 0)], [0.24, 0.05 + Math.floor(i / 3) * 0.09, -0.12 + (i % 3) * 0.1 + (i > 5 ? 0.1 : 0)]], 0.045, 7, { caps: true }); });
      P.candle(k, -3.0, 0.93, -3.6, 0.1);
    });
    this.hungOn = 's'; this.hung.add('names', (k) => k.at(0, 0, Z, PI, () => { for (let i = 0; i < 6; i++) P.letter(k, -3.0 - 1.35 + (i % 2) * 0.02, 1.75 - i * 0.1, 0.014 + i * 0.004, 0.24, (i % 3 - 1) * 0.07, i % 2 ? '#e9dcbf' : '#d9e0cf', { lines: 3, h: 0.13 }); }));
  }
  refresh() { const open = this.G.projects.menderOpen; this.show(open ? ['open', ...(this.G.rooms.S.ward.length > 2 ? ['names'] : [])] : ['shut']); }

  mood({ hour, dark, day, reserve }) {
    const open = this.G.projects.menderOpen, gone = Math.max(0.4, Math.min(1, reserve * 1.6 + 0.3)), lamp = open ? (0.3 + 0.7 * dark) * gone : 0.05 * dark;
    return {
      glow: lamp, fire: open ? 1 : 0, exposure: open ? 1.08 + 0.12 * dark : 1.2 + 0.35 * dark, hemi: [open ? '#cdc8b4' : '#8fa2b4', open ? '#5a4838' : '#353a42', 0.2 + (open ? 0.85 : 0.5) * day + 0.72 * lamp + (open ? 0 : 0.16 * dark)], env: 0.1 + 0.34 * day + 0.1 * lamp, beam: day * (open ? 1 : 0.8),
      lights: [
        { p: [-1.3, 2.35, -0.25], c: open ? '#ffc27e' : '#9fb6d8', i: open ? 1 + 17 * lamp : 1.5, r: 10 },
        ...(day * 1.2 > lamp || !open ? [{ p: [-2.6, 1.9, 3.1], c: 'day', i: 15 * day + (open ? 0 : 2.5 * dark), r: 10 }] : [{ p: [2.4, 2.1, 1.2], c: '#ffb868', i: 11 * lamp, r: 7 }]),
        { p: [1.75, 0.7, -2.95], c: '#ff8a3c', i: open ? 6 : 0, r: 6, flick: 1 }, { p: [2.7, 2.0, -2.0], c: '#ffb868', i: 10 * lamp, r: 7 }, { p: [-3.2, 2.0, -3.1], c: '#ffbe74', i: 5 * lamp, r: 5 },
      ],
    };
  }
}
