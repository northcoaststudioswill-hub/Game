/**
 * The Slack Spring: one long low room. Bar down the left, two booths down the right, a hearth at the
 * back with the good table by it, windows on the plaza. There has been no landlord for six years.
 */
import { F, tint } from '../city/kit.js';
import { cask, caskTable, sack } from '../city/props.js';
import { signBoard } from '../city/masonry.js';
import { Room } from './room.js';
import { fire } from './window.js';
import * as P from './parts.js';
import { KEYS } from '../cast.js';

const PI = Math.PI, X = 6, Z = 4.6, TOP = 3.15, WIN = [[-3.1, 0.95, 2.3, 1.45], [3.1, 0.95, 2.3, 1.45]];
const GREEN = '#33564a', OX = '#6d2f2f';
const BOTTLES = ['#8a3b2a', '#2f6a52', '#c98b2e', '#3f6d86', '#7d9a3a', '#6a3b5c', '#d9b04a', '#254f5e'];

export class Tavern extends Room {
  constructor(G, view) {
    super(G, {
      id: 'tavern', name: 'The Slack Spring', building: 'The Slack Spring', z: 0, seed: 41, X, Z, x0: -5.55, x1: 5.95, z0: -4.55, z1: 4.5, top: 2.62, camDist: 4.4,
      planes: [['n', 0, 0, 1, Z, 0.95], ['s', 0, 0, -1, Z, 0.4], ['w', 1, 0, 0, X, 0.75], ['e', -1, 0, 0, X, 0.4]],
      door: { x: 0, side: 's', look: { style: 'glazed', c: '#6d2f2a' } },
    });
    this.view = { at: [0, 1.75, 0.9], every: 14 };
    this.draw((k) => this._shell(k)); this.draw((k) => this._bar(k)); this.draw((k) => this._floor(k));
    this._parts();
    this.finish();
    this.onWall('s', view.panes(this.space, WIN, Z + 0.17)); this.beam = this.onWall('s', view.beams(this.space, WIN, Z + 0.1, { drop: 0.85, side: 0.3 }));
    this.flames = this.onWall('n', fire(this.space, 1.7, 0.13, -Z + 0.3, 0.95, 0.75));
    this.music = this.space.p(-1.35, -3.75, 1); // for whoever plays it
  }

  _shell(k) {
    P.floor(k, X, Z, F.plank, '#7a583e'); P.ceiling(k, X, Z, TOP, '#a58d62');
    P.beams(k, X, Z, TOP, 6, { c: '#4a3627', h: 0.26, w: 0.2 }); k.with({ chunk: 'top', cast: false }, () => { k.use(tint(F.wood, '#3f2d20')); for (const x of [-3.15, 3.35]) k.rbox(x, TOP - 0.36, 0, 0.24, 0.24, (Z + 1.5) * 2, 0.03, true); });
    const wallC = { c: '#bfa470', dadoC: GREEN };
    P.onWall(k, 's', X, Z, () => {
      const holes = [{ x: 0, y: 0, w: 1.1, h: 2.35, d: 0 }, ...WIN.map(([x, y, w, h]) => ({ x: -x, y, w, h, d: 0.2 }))]; P.plaster(k, X, TOP, holes, wallC); P.lobby(k, 2.35, '#3a2a1f');
      for (const [x, y, w, h] of WIN) { P.windowFrame(k, -x, y, w, h, [5, 3], '#2f5148', { sill: 0.3, curtain: OX }); P.candle(k, -x + 0.75, y, 0.12, 0.09); }
      k.with({ cast: false }, () => { k.at(-1.35, 1.62, 0.03, 0, () => { k.use(tint(F.wood, '#5b3d29')); k.rbox(0, 0, 0, 0.92, 1.12, 0.05, 0.015, true); k.use(tint(F.paint, '#252b29', { r: 0.95 })); k.card(0, 0, 0.028, 0.82, 1.02); k.use(F.pale); k.rbox(0, -0.58, 0.05, 0.6, 0.03, 0.08, 0.008, true); }); // the book, in chalk
        k.use(tint(F.paint, '#d8d5c6', { r: 1 })); const r = k.rng; k.card(-1.35, 2.04, 0.06, 0.52, 0.035); for (let i = 0; i < 9; i++) { const y = 1.93 - i * 0.085, w = r.range(0.2, 0.34); k.card(-1.69 + w / 2, y, 0.06, w, 0.018); for (let j = 0; j < 1 + (i * 5) % 6; j++) k.card(-1.2 + j * 0.03, y, 0.06, 0.007, 0.045); }
        k.use(F.cloth, '#48607a'); k.rbox(1.05, 1.35, 0.09, 0.26, 0.95, 0.12, 0.05, true); k.use(F.brass); for (const x of [0.92, 1.05, 1.18]) k.tube([[x, 1.88, 0.02], [x, 1.86, 0.09], [x, 1.92, 0.11]], 0.012, 5); });
    });
    P.onWall(k, 'n', X, Z, () => {
      P.plaster(k, X, TOP, [], wallC); k.at(1.7, 0, 0, 0, () => { P.hearth(k, 1.35, 1.0, TOP, { W: 2.5 }); P.logs(k); });
      // over the mantel: a clock that stopped, a stag beetle under glass, two candles
      k.with({ cast: false }, () => { k.at(1.7, 2.05, 0.56, 0, () => { k.use(F.engraved); k.ring(0.27, 0.035, 26, 6); k.use(F.dial); const q = (a) => [0.75 + Math.cos(a) * 0.243, 0.75 + Math.sin(a) * 0.243]; for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, b = (i + 1) / 24 * PI * 2; k.tri3([0, 0, 0.01], [Math.cos(a) * 0.255, Math.sin(a) * 0.255, 0.01], [Math.cos(b) * 0.255, Math.sin(b) * 0.255, 0.01], [[0.75, 0.75], q(a), q(b)]); } k.use(F.black); k.at(0, 0, 0.02, 0, () => k.box(0, 0.06, 0, 0.02, 0.15, 0.006, 'f'), 0, 0.5); k.at(0, 0, 0.024, 0, () => k.box(0, 0.09, 0, 0.012, 0.21, 0.006, 'f'), 0, -1.1); });
        P.candle(k, 0.75, 1.485, 0.52, 0.16); P.candle(k, 2.62, 1.485, 0.5, 0.1); P.flask(k, 2.35, 1.485, 0.5, 0.26, '#2f6a52', 0.04); P.mug(k, 1.15, 1.485, 0.55, { c: '#6f8a86' }); });
      // eighteen hooks and one more
      k.with({ cast: false }, () => { k.use(tint(F.wood, '#54402f')); for (const y of [1.98, 1.66, 1.34]) { k.rbox(-4.05, y, 0.04, 2.3, 0.09, 0.06, 0.012, true); k.use(F.brass); for (let i = 0; i < 7; i++) if (y !== 1.34 || i < 5) k.tube([[-5.04 + i * 0.33, y + 0.01, 0.06], [-5.04 + i * 0.33, y - 0.03, 0.11], [-5.04 + i * 0.33, y + 0.02, 0.12]], 0.009, 5); k.use(tint(F.wood, '#54402f')); } });
      // the corner where the music goes
      k.at(-1.35, 0, 0.85, 0, () => { k.use(tint(F.plank, '#6a4a34')); k.rbox(0, 0.1, 0, 1.9, 0.2, 1.5, 0.02); k.use(F.darkwood); k.fbox(0, 0.1, 0.75, 1.92, 0.14, 0.03, 0.01); k.use(tint(F.wood, '#54402f')); k.lathe([[0.2, 0.2], [0.05, 0.27], [0.04, 0.8], [0.22, 0.86]], 12); k.use(F.cloth, '#5b2b3c'); k.lathe([[0.34, 0.6], [0.3, 0.72], [0.27, 0.875], [0, 0.88]], 14); });
      k.with({ cast: false }, () => { k.use(F.cloth, '#5b2b3c'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.at(-1.35 + s * (0.98 - i * 0.1), 0.2, 0.06 + (i % 2) * 0.04, 0, () => k.lathe([[0.06, 0], [0.05, 1.2], [0.035, 1.5], [0.055, 2.2]], 7)); k.use(F.brass); k.tube([[-2.4, 2.42, 0.1], [-0.3, 2.42, 0.1]], 0.018, 6); k.use(F.cloth, '#6b3346'); for (let i = 0; i < 6; i++) k.at(-2.2 + i * 0.34, 2.4, 0.13, 0, () => k.extrude([[-0.18, 0.02], [0.18, 0.02], [0.13, -0.17], [0, -0.23], [-0.13, -0.17]].reverse(), -0.01, 0.01, { back: false })); });
    });
    P.onWall(k, 'e', X, Z, () => {
      P.plaster(k, Z, TOP, [], wallC); // pictures over the booths: x runs toward the door
      k.with({ cast: false }, () => { for (const [x, y, w, h, cell] of [[-2.4, 1.98, 0.62, 0.5, 1], [0.45, 2.0, 0.5, 0.64, 6], [2.95, 1.85, 0.75, 0.56, 9]]) { k.use(F.oldbrass); k.rbox(x, y, 0.02, w + 0.1, h + 0.1, 0.04, 0.014, true); k.use(F.paper); const u = (cell % 4) / 4, v = 1 - ((cell >> 2) + 1) / 4; k.card(x, y, 0.042, w, h, [u + 0.01, v + 0.01, u + 0.24, v + 0.24]); }
        k.use(F.brass); for (const x of [-1.0, 1.85]) { k.tube([[x, 1.75, 0.02], [x, 1.7, 0.14], [x, 1.82, 0.17]], 0.013, 6, { smooth: 2 }); P.candle(k, x, 1.82, 0.17, 0.09); k.use(F.brass); } });
    });
    P.onWall(k, 'w', X, Z, () => P.plaster(k, Z, TOP, [], wallC));
    for (const [x, z] of [[-3.7, -2.4], [-3.7, 0.2], [0.2, 0.7], [4.7, -2.3], [4.7, 0.55], [3.6, 3.1]]) this.thing(x, z, 0, [[0, 2.1, 0, 0, 2.3, 0, 0.26]], () => P.hanging(k, 0, x < -3 ? 2.12 : x < 1 ? 2.26 : 2.02, 0, TOP, { c: x < -3 ? '#2f5148' : '#6d2f2a', s: x < -3 ? 0.85 : 1 }));
  }

  _bar(k) {
    const S = this.space, cx = -3.75, z0 = -2.75, z1 = 1.95, L = z1 - z0, mid = (z0 + z1) / 2;
    // the counter, its brass rail, its slabs of old oak
    k.at(cx, 0, mid, PI / 2, () => {
      k.use(tint(F.wood, GREEN, { r: 0.5 })); k.rbox(0, 0.52, 0, L, 1.04, 0.5, 0.02); const n = 7; for (let i = 0; i < n; i++) k.fbox(-L / 2 + (L * (i + 0.5)) / n, 0.56, 0.262, L / n - 0.13, 0.72, 0.03, 0.02);
      k.use(tint(F.wood, '#9a6a40', { r: 0.4 })); k.rbox(0, 1.075, 0.02, L + 0.16, 0.075, 0.68, 0.022, true); k.use(F.brass); k.tube([[-L / 2, 0.2, 0.42], [L / 2, 0.2, 0.42]], 0.024, 8); for (let i = 0; i <= 4; i++) { const x = -L / 2 + (L * i) / 4; k.tube([[x, 0.2, 0.42], [x, 0.2, 0.27]], 0.014, 5); k.ball(x, 0.2, 0.42, 0.034, 8); }
      const y = 1.113; // taps in a row, the honest jar, what people have left standing
      k.at(0.5, y, -0.05, 0, () => { k.use(F.copper); k.rbox(0, 0.13, 0, 0.86, 0.09, 0.1, 0.03, true); for (const x of [-0.36, 0.36]) k.lathe([[0.03, 0], [0.024, 0.1]].map(([a, b]) => [a, b]), 9); for (let i = 0; i < 4; i++) { const x = -0.3 + i * 0.2; k.use(F.brass); k.tube([[x, 0.13, 0.05], [x, 0.13, 0.13], [x, 0.06, 0.14]], 0.014, 7); k.use(tint(F.paint, ['#8a3b2a', '#e4d9bd', '#2f6a52', '#c98b2e'][i], { r: 0.25 })); k.at(x, 0.17, 0.03, 0, () => k.lathe([[0.012, 0], [0.024, 0.08], [0.02, 0.17], [0, 0.19]], 9), -0.12); } });
      k.at(-0.72, y, 0.08, 0, () => { k.use(tint(F.paint, '#9fb7ae', { r: 0.08 })); k.lathe([[0.07, 0], [0.085, 0.03], [0.085, 0.14], [0.06, 0.18], [0.065, 0.2]], 14); k.use(F.oldbrass); for (let i = 0; i < 9; i++) k.cyl(k.rng.range(-0.045, 0.045), 0.012 + i * 0.007, k.rng.range(-0.045, 0.045), 0.02, 0.02, 0.006, 8); P.letter(k, 0, 0.085, 0.088, 0.09, 0.05, '#efe6d0', { lines: 2, pin: null, h: 0.06 }); });
      P.mug(k, -1.7, y, 0.16, { a: 1 }); P.mug(k, 1.55, y, 0.12, { a: 4, c: '#6f8a86' }); P.mug(k, 1.75, y, 0.02, { a: 2 }); P.plate(k, -1.35, y, 0.05, 0.12); k.use(tint(F.paint, '#b88a4c', { r: 0.9 })); k.rbox(-1.35, y + 0.05, 0.05, 0.13, 0.07, 0.08, 0.03, true); P.candle(k, 2.1, y, 0.1, 0.07); k.use(F.cloth, '#d8cfb6'); k.rbox(-0.2, y + 0.01, 0.12, 0.24, 0.02, 0.16, 0.008, true);
    });
    // behind it: shelves of bottles with a lamp behind them, casks on a stillage
    P.onWall(k, 'w', X, Z, () => {
      const at = -mid; k.use(tint(F.wood, '#4b3122')); k.rbox(at, 0.45, 0.16, L, 0.9, 0.3, 0.015); k.use(tint(F.wood, '#7a5033')); k.rbox(at, 0.915, 0.18, L + 0.06, 0.05, 0.37, 0.012, true);
      k.use(tint(F.paint, '#6b4d2c', { r: 0.6 })); k.with({ lit: 34, cast: false }, () => k.card(at, 1.65, 0.03, L - 0.1, 1.38)); k.use(tint(F.wood, '#54402f'));
      for (const y of [1.28, 1.62, 1.96]) k.rbox(at, y, 0.12, L - 0.04, 0.035, 0.2, 0.008, true); for (let i = 0; i <= 3; i++) k.rbox(at - L / 2 + (L * i) / 3, 1.64, 0.12, 0.07, 1.42, 0.22, 0.012, true); k.rbox(at, 2.38, 0.13, L + 0.12, 0.12, 0.28, 0.02, true);
      const r = k.rng; k.with({ cast: false }, () => { for (const [row, y] of [[0, 0.94], [1, 1.3], [2, 1.64], [3, 1.98]]) for (let i = 0; i < 27; i++) { const x = at - L / 2 + 0.14 + i * ((L - 0.24) / 27); if (Math.abs(((x - at + L / 2) / (L / 3)) % 1 - 0) < 0.06 || r.next() < 0.13) continue; P.flask(k, x + r.range(-0.015, 0.015), y, 0.13 + r.range(-0.02, 0.03), r.range(0.19, row === 3 ? 0.34 : 0.27), r.pick(BOTTLES), r.range(0.028, 0.042), r.next() < 0.6); } });
      signBoard(k, at, 2.68, 0.09, 2.5, 0, 0.34);
      for (const [q, x] of [-2.55, -3.25].entries()) k.at(x, 0.32, 0.42, 0, () => { k.use(tint(F.wood, '#54402f')); k.rbox(0, -0.2, 0.0, 0.6, 0.09, 0.5, 0.012, true); for (const s of [-0.24, 0.24]) k.rbox(s, -0.27, 0, 0.07, 0.12, 0.5, 0.01, true); k.at(0, 0.12, -0.34, 0, () => cask(k, 0.27, 0.66, q ? '#7a5236' : '#8a5f3c'), PI / 2); k.use(F.brass); k.tube([[0, -0.06, 0.32], [0, -0.06, 0.42], [0, -0.13, 0.43]], 0.016, 6); });
    });
    S.box(cx - 0.33, z0 - 0.08, cx + 0.36, z1 + 0.08); S.box(-6, z0 - 0.1, -5.62, z1 + 0.1); S.box(-6, 2.2, -5.25, 3.65);
    [-2.3, -1.35, -0.4, 0.6, 1.5].forEach((z, i) => this.seat('slack-bar' + i, 'slackbar', -2.98, z, -PI / 2, { kind: 'stand' }));
    k.with({ chunk: 'mid' }, () => { for (const z of [-1.85, 1.05]) k.at(-3.02, 0, z, 0.3, () => { k.use(F.iron); k.lathe([[0.16, 0], [0.16, 0.02], [0.03, 0.05], [0.025, 0.66], [0.1, 0.7]], 12); k.use(tint(F.cloth, OX, { r: 0.65 })); k.lathe([[0.16, 0.7], [0.175, 0.73], [0.16, 0.77], [0, 0.775]], 16); }); });
    for (const z of [-1.85, 1.05]) S.round(-3.02, z, 0.15);
  }

  _floor(k) {
    const S = this.space;
    // two booths against the east wall; the settles' high backs make a corner of each
    [-2.35, 0.5].forEach((z, b) => {
      const t = this.table(4.95, z); k.at(4.98, 0, z, 0, () => { P.plankTable(k, 1.75, 0.68, b ? '#7a5033' : '#86603f'); P.mug(k, -0.45, 0.77, 0.14, { a: 1 }); P.mug(k, 0.3, 0.77, -0.16, { a: 3, c: b ? '#a8563f' : null }); P.candle(k, 0.62, 0.77, 0.02, 0.08); if (b) { P.plate(k, -0.1, 0.77, -0.05); } else { k.use(tint(F.wood, '#d8c49a')); for (let i = 0; i < 5; i++) k.at(-0.12 + i * 0.05, 0.775, 0.02 - i * 0.02, i * 0.4, () => k.rbox(0, 0.006, 0, 0.045, 0.012, 0.025, 0.003)); } });
      S.box(4.1, z - 0.29, 6, z + 0.29);
      for (const s of [-1, 1]) {
        k.at(5.02, 0, z + s * 1.0, s < 0 ? 0 : PI, () => P.settle(k, 1.75, { c: GREEN, cushion: OX })); S.box(4.1, z + s * 1.0 - (s < 0 ? 0.36 : 0.12), 6, z + s * 1.0 + (s < 0 ? 0.12 : 0.36));
        for (const x of [4.6, 5.4]) this.seat(`slack-b${b}${s < 0 ? 'n' : 's'}${x}`, 'slackseat', x, z + s * 0.97, s < 0 ? 0 : PI, { y: 0.47, front: 0.34, table: t });
      }
    });
    const chairs = (t, cx, cz, list, id) => list.forEach(([a, style, c], i) => { const R = 0.93, x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R, yaw = Math.atan2(cx - x, cz - z); k.at(x, 0, z, yaw, () => P.chair(k, style, c)); S.round(x, z, 0.2); this.seat(`slack-${id}${i}`, 'slackseat', x, z, yaw, { y: style === 'arm' ? 0.47 : 0.465, front: 0.34, table: t }); });
    { const t = this.table(1.75, -1.55); k.at(1.75, 0, -1.55, 0, () => { P.roundTable(k, 0.44, '#86603f'); P.mug(k, 0.16, 0.77, 0.1); P.mug(k, -0.2, 0.77, 0.06, { a: 2 }); P.mug(k, 0.02, 0.77, -0.22, { a: 4, c: '#6f8a86' }); P.candle(k, -0.04, 0.77, 0.02, 0.06); }); S.round(1.75, -1.55, 0.42); chairs(t, 1.75, -1.55, [[-0.35, 'arm', '#54402f'], [0.95, 'ladder', '#8a5f3c'], [2.35, 'round', '#6a4a30'], [3.6, 'ladder', '#4f6d62']], 'fire'); }
    { const t = this.table(3.55, 3.2); k.at(3.55, 0, 3.2, 0, () => { P.roundTable(k, 0.42, '#7a5033'); P.mug(k, 0.1, 0.77, 0.14, { a: 5 }); P.flask(k, -0.08, 0.77, -0.08, 0.24, '#2f6a52', 0.036); }); S.round(3.55, 3.2, 0.4); chairs(t, 3.55, 3.2, [[-0.15, 'round', '#7a5033'], [2.05, 'ladder', '#a8683c'], [3.6, 'ladder', '#6a4a30']], 'east'); }
    { const t = this.table(-2.7, 3.35); k.at(-2.7, 0, 3.35, 0, () => { P.roundTable(k, 0.4, '#86603f'); P.mug(k, 0.1, 0.77, 0.04, { a: 1 }); }); S.round(-2.7, 3.35, 0.38); chairs(t, -2.7, 3.35, [[0.2, 'ladder', '#6a4a30'], [3.0, 'round', '#8a5f3c']], 'west'); }
    // posts holding up the low beams
    for (const [x, z] of [[3.35, -0.92], [-3.15, -3.3], [3.35, 1.95]]) { this.thing(x, z, 0, [[0, 0, 0, 0, 2.9, 0, 0.1]], () => { k.use(tint(F.wood, '#4a3627')); k.rbox(0, 1.45, 0, 0.17, 2.9, 0.17, 0.025); for (const s of [-1, 1]) k.at(0, 2.5, 0, 0, () => k.tube([[0, -0.12, 0], [0, 0.32, s * 0.42]], 0.05, 6)); k.use(F.brass); k.tube([[0.09, 1.72, 0], [0.15, 1.7, 0], [0.16, 1.76, 0]], 0.01, 5); }); S.round(x, z, 0.12, false); }
    k.with({ cast: false }, () => { k.use(F.cloth, '#5d3a36'); k.at(1.75, 0.008, -3.15, 0, () => k.box(0, 0, 0, 2.0, 0.014, 0.75, 'tlrf')); });
    k.at(3.35, 0, -4.05, 0.4, () => { k.use(tint(F.cloth, '#a77f4c')); k.lathe([[0.2, 0], [0.24, 0.3], [0.25, 0.32], [0.22, 0.3], [0.2, 0.1], [0, 0.1]], 12); k.use(tint(F.wood, '#7a5a3e')); for (let i = 0; i < 6; i++) k.at(-0.08 + (i % 3) * 0.08, 0.28 + (i > 2 ? 0.08 : 0), 0, 0.2 * i, () => k.tube([[0, 0, -0.2], [0, 0.03, 0.2]], 0.036, 6, { caps: true })); }); S.round(3.35, -4.05, 0.25);
    S.box(-2.35, -4.6, -0.35, -3.0); S.box(0.35, -4.6, 3.05, -3.75);
    // the middle of the floor: a barrel to stand round on an old carpet, a smaller one nearer the door, a runner worn to the thread
    this.rings = [this.circle(-0.55, 0.2, 5, 0.98, 0.7), this.circle(1.75, 1.75, 3, 0.86, 0.3)];
    k.at(-0.55, 0, 0.2, 0.4, () => caskTable(k)); S.round(-0.55, 0.2, 0.32); k.at(1.75, 0, 1.75, 2, () => { cask(k, 0.25, 0.92, '#6f4d34'); k.use(tint(F.wood, '#8a5f3c')); k.at(0, 0.92, 0, 0, () => k.lathe([[0.3, 0], [0.31, 0.015], [0.3, 0.035], [0, 0.035]], 18)); P.mug(k, 0.1, 0.955, 0.08, { a: 2 }); P.mug(k, -0.12, 0.955, -0.04, { a: 5, c: '#a8563f' }); }); S.round(1.75, 1.75, 0.28);
    P.rug(k, -0.55, 0.2, 3.1, 2.5, 0.08, ['#5d2f33', '#b08a52', '#2f4a48']); P.rug(k, 0, 3.05, 0.95, 2.3, 0, ['#4b4a3c', '#8a7a58', '#4b4a3c']); P.rug(k, 1.75, -1.55, 2.6, 2.3, -0.1, ['#3f4f4a', '#a8905e', '#5d2f33'], 0.002);
    for (const [x, z, r] of [[-5.35, 2.65, 0.29], [-5.4, 3.3, 0.26]]) k.at(x, 0, z, x, () => cask(k, r, 0.78, '#7a5236')); for (const [x, z, a] of [[1.55, 4.2, 0], [1.95, 4.28, 1.3]]) k.at(x, 0, z, a, () => sack(k, 0.95)); S.round(1.75, 4.25, 0.32);
    S.waypoints([[0, 3.7], [0, 2.4], [-1.6, 2.4], [1.6, 2.3], [-1.7, 0.3], [-1.75, -1.3], [-1.6, -2.5], [0.55, -0.75], [0.1, -2.5], [1.2, 0.7], [2.8, 0.7], [3.1, -0.1], [3.0, -2.35], [3.3, -3.2], [0.75, 1.5], [2.75, 1.55], [3.8, 2.25], [-3.4, 2.4], [-4.75, 2.05], [-4.8, 0], [-4.8, -2], [-4.6, -3.4], [-3, -3.9], [3.7, 0.5], [3.7, -2.35], [0.4, 3.0], [2.2, 3.6]]);
    // the corner by the hearth is kept for whoever has something to say (script.js spots 'slack:n')
    const by = (id) => this.stations.find((s) => s.id === id);
    this.spots = [by('slack-fire1'), by('slack-fire2'), by('slack-fire3'), { pos: S.p(0.35, -2.2), yaw: 1.05, occupant: null }, { pos: S.p(0.35, -0.75), yaw: 1.9, occupant: null }, { pos: S.p(3.2, -1.75), yaw: -1.5, occupant: null }, by('slack-bar3')];
  }

  /** The mugs, the bets that are off, the music box. */
  _parts() {
    const at = (i) => [-5.04 + (i % 7) * 0.33, 1.98 - Math.floor(i / 7) * 0.32], COL = ['#8d8f8c', '#a8563f', '#6f8a86', '#c98b2e', '#5d7a5a', '#48607a', '#d8cfb6'];
    this.keys = KEYS;
    this.keys.forEach((key, i) => { for (const over of [false, true]) this.parts.add(`${key}${over ? '-' : '+'}`, (k) => k.at(0, 0, -Z, 0, () => { const [x, y] = at(i); P.mug(k, x, y - 0.135, 0.12, { c: COL[(i * 5) % 7], a: over ? 1.2 : -1.2, over, s: 1.05 }); })); });
    this.parts.add('mine', (k) => k.at(0, 0, -Z, 0, () => { const [x, y] = at(18); P.mug(k, x, y - 0.135, 0.12, { c: '#2f6f74', a: -1.2, s: 1.05 }); }));
    this.parts.add('box', (k) => k.at(-1.35, 0.885, -3.75, 0.25, () => { k.use(tint(F.wood, '#6a3a2a', { r: 0.4 })); k.rbox(0, 0.06, 0, 0.26, 0.12, 0.18, 0.012); k.at(0, 0.12, -0.09, 0, () => { k.rbox(0, 0.08, 0.0, 0.26, 0.16, 0.02, 0.008, true); k.use(F.brass); k.at(0, 0.08, 0.012, 0, () => k.ring(0.05, 0.006, 16, 5)); }, -0.25); k.use(F.brass); k.at(-0.02, 0.135, 0.01, 0, () => k.lathe([[0.03, -0.08], [0.03, 0.08], [0, 0.08]], 12), 0, PI / 2); k.tube([[0.13, 0.06, 0], [0.18, 0.06, 0], [0.18, 0.09, 0]], 0.007, 5); k.use(F.porcelain); k.ball(0.07, 0.17, 0.03, 0.018, 8); k.use(tint(F.cloth, '#a8563f')); k.at(0.07, 0.125, 0.03, 0, () => k.lathe([[0.03, 0], [0.012, 0.035]], 8)); }));
    this.parts.add('card', (k) => k.at(-1.35, 0.88, -3.68, 0, () => k.at(0, 0.045, 0, 0, () => P.letter(k, 0, 0, 0, 0.13, 0.02, '#efe6d0', { lines: 2, pin: null, h: 0.085 }), -0.3)));
  }
  refresh() {
    const G = this.G, C = G.campaign, ids = this.keys.map((k) => k + (C.c(k)?.stopped ? '-' : '+'));
    if (this.mine) ids.push('mine'); ids.push(G.projects.musicOn ? 'box' : 'card'); this.parts.show(ids);
  }
  get mine() { return this.G.campaign.friends(3) >= 6; }

  /** hour, day 0..1 (light outside), dark 0..1, reserve. */
  mood({ hour, dark, day, reserve }) {
    const open = hour > 15.3 || hour < 1.2 || this.G.weather.raining ? 1 : 0, gone = Math.max(0.35, Math.min(1, reserve * 1.6 + 0.25)), lamp = open * (0.55 + 0.45 * dark) * gone;
    return {
      glow: lamp, fire: open ? 1 : 0.22, exposure: 1.12 + 0.25 * dark * (1 - lamp), hemi: ['#c4b8a4', '#80634a', 0.2 + 0.85 * day + 0.85 * lamp], env: 0.1 + 0.3 * day + 0.12 * lamp, beam: day,
      lights: [
        { p: [0.2, 2.3, 0.55], c: '#ffc284', i: 1 + 18 * lamp, r: 12 }, { p: [1.7, 0.75, -3.35], c: '#ff9850', i: open ? 8 : 2, r: 8, flick: 1 },
        ...(day * 1.2 > lamp ? [{ p: [0, 1.9, 3.5], c: 'day', i: 15 * day, r: 11 }] : [{ p: [4.7, 1.72, -1], c: '#ffb060', i: 11 * lamp, r: 7 }]), { p: [-4.7, 1.9, -0.9], c: '#ffbe74', i: 2 + 10 * lamp, r: 7 }, { p: [3.6, 1.8, 3.0], c: '#ffb060', i: 8 * lamp, r: 6 },
      ],
    };
  }
}
