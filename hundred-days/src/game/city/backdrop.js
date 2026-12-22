/**
 * Where the plaza stops and the rest of the city goes on: the ends of the four streets, each closed for a
 * reason you can see, and the skyline behind them. Nobody walks here.
 *
 *   east   Eastgate, its iron gates shut            south  the Exchange steps, chained off
 *   west   the canal (quarter/)                     north  a street barricaded by order of the Watch
 */
import { F, tint, from } from './kit.js';
import { wall, windowIn, quoins, run, CORNICE, COURSE, PLINTH, surround, doorway, gableX, gableZ, hip, mansard, chimney, lantern, dentils, fill, dormer } from './masonry.js';
import { rowHouse } from './buildings.js';
import { backlot } from '../move/routes.js';
import { barricade, gardenWall, handcart, crate, cask, rubbish } from './props.js';

const PI = Math.PI, ALWAYS = 30; // light slot: burns every night
const win = (x, y, w, h, o) => ({ x, y, w, h, ...o });
/** House beside a street, front centre at (d, lat) of the street frame, facing across it; turn: extra yaw. */
const beside = (k, d, lat, turn, fn) => k.at(lat, 0, d, (lat < 0 ? PI / 2 : -PI / 2) + turn, fn);

/** Runs fn in a frame whose +z leads away from the plaza along street i (0 +x, 1 +z, 2 -x, 3 -z). */
export const street = (k, i, fn) => k.at(0, 0, 0, [PI / 2, 0, -PI / 2, PI][i], fn);

export function streetEnds(k, movers) {
  const r = k.rng; k.lite = true; k.cast = false; // nobody gets near enough to see these cast shadows
  street(k, 0, () => { // Eastgate
    const st = tint(F.stone, '#b8a688');
    k.at(0, 0, 47.4, PI, () => { // faces back to the plaza
      for (const s of [-1, 1]) k.at(s * 4.3, 0, -1.6, 0, () => { k.use(tint(F.rubble, '#a69579')); k.lathe([[2.15, 0], [2.05, 0.7], [1.9, 0.8], [1.8, 8.6]], 20); k.use(F.trim); for (const y of [3.4, 6.2]) k.lathe([[1.84, y], [1.98, y + 0.05], [1.98, y + 0.18], [1.82, y + 0.26]], 20); k.lathe([[1.8, 8.5], [2.2, 8.8], [2.2, 9.0]], 20); k.use(st); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(Math.cos(a) * 2.05, 9.35, Math.sin(a) * 2.05, PI / 2 - a, () => k.rbox(0, 0, 0, 0.7, 0.75, 0.32, 0.03)); } k.use(F.slate); k.lathe([[1.75, 9.1], [1.5, 9.5], [0.7, 12.2], [0, 14]], 16); k.use(F.brass); k.ball(0, 14.1, 0, 0.16, 8); for (const [a, y] of [[1.2, 4.2], [1.9, 7], [1.57, 1.4]]) k.at(Math.cos(a) * 1.8, y, Math.sin(a) * 1.8, PI / 2 - a, () => { k.use(F.black); fill(k, win(0, 0, 0.26, 1.2, { rise: 0.13 }), 0.04, [0, 0, 1, 1]); }); });
      k.use(st); const o = win(0, 0, 4.3, 5.2, { rise: 2.1, d: 2.6 }); wall(k, -2.7, 0, 2.7, 8.4, [o, win(-1.6, 6.0, 0.7, 1.4, { rise: 0.35 }), win(1.6, 6.0, 0.7, 1.4, { rise: 0.35 })]); for (const x of [-1.6, 1.6]) windowIn(k, win(x, 6.0, 0.7, 1.4, { rise: 0.35 }), { bars: [2, 3], lit: 0.9 }); k.use(F.trim); surround(k, o, 0.34, 0, 0.1); run(k, CORNICE, 8.3, -2.8, 2.8); k.use(st); for (let i = 0; i < 4; i++) k.rbox(-2.1 + i * 1.4, 9.05, -0.1, 0.75, 0.75, 0.4, 0.03);
      k.at(0, 6.75, 0.05, 0, () => { k.use(F.brass); k.ring(0.78, 0.09, 28, 6); k.use(F.dial); k.with({ lit: 160, glow: ALWAYS }, () => { const q = (t) => [0.75 + Math.cos(t) * 0.24, 0.75 + Math.sin(t) * 0.24]; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = (i + 1) / 24 * 6.2832; k.tri3([0, 0, 0.02], [Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0.02], [Math.cos(b) * 0.75, Math.sin(b) * 0.75, 0.02], [[0.75, 0.75], q(a), q(b)]); } }); });
      movers.hand(k, [0, 6.75, 0.1], 'hour'); movers.hand(k, [0, 6.75, 0.12], 'minute');
      // the gates: barred, with a wheel worked into each leaf
      for (const s of [-1, 1]) { k.use(F.iron); for (let i = 0; i <= 9; i++) { const x = s * (0.05 + i * 0.232), h = 3.1 + Math.sqrt(Math.max(0, 1 - (x / 2.15) ** 2)) * 1.6; k.tube([[x, 0.05, -1.2], [x, h, -1.2]], 0.026, 5); } for (const y of [0.35, 1.5, 3.0]) k.box(s * 1.08, y, -1.2, 2.1, 0.08, 0.05, 'tbfk'); k.at(s * 1.08, 2.25, -1.2, 0, () => { k.use(F.oldbrass); k.gear(0.55, 18, 0.05, { spokes: 5 }); }); } k.use(F.iron); k.at(0, 1.45, -1.12, 0, () => { for (let i = 0; i < 4; i++) k.at(-0.3 + i * 0.2, -Math.sin((i + 0.5) / 4 * PI) * 0.12, 0, 0, () => k.ring(0.09, 0.022, 10, 5), i % 2 ? PI / 2 : 0); }); k.use(F.brass); k.rbox(0, 1.18, -1.1, 0.2, 0.24, 0.08, 0.02, true);
      k.use(F.sign); k.card(0, 5.52, 0.16, 2.4, 0.38, [0.002, 1 - 7.98 / 8, 0.998, 1 - 7.02 / 8]); for (const s of [-1, 1]) k.with({ glow: ALWAYS }, () => lantern(k, s * 2.45, 3.4, 0.3, 1.2));
    });
    for (const s of [-1, 1]) { k.at(s * 3.35, 0, 45.6, PI / 2, () => gardenWall(k, 3.9, 2.4, F.rubble)); for (const [d, l] of [[56, 7], [64.5, 8]]) beside(k, d, s * l, 0, () => rowHouse(k, 7.8, r.int(2, 3), { door: false, simple: true })); }
    for (const [x, z] of [[-3.2, 53], [3.4, 60], [-3.4, 68]]) { const w = k.world(x, 0, z); k.leaves.tree(k, w.x, w.z, { y: 0, h: 3, spread: 2.3, cards: 150 }); }
  });
  street(k, 1, () => { // the Exchange steps
    k.use(tint(F.stone, '#bcae93')); for (let i = 0; i < 11; i++) { k.use(F.slab, i % 2 ? '#b9ac94' : '#b1a38b'); k.rbox(0, (i + 0.5) * 0.18, 47 + i * 0.5 + 6, 7.2, 0.18, 12, 0.02); }
    for (const s of [-1, 1]) { k.use(tint(F.stone, '#ab9d84')); k.box(s * 3.9, 1.3, 50, 0.6, 2.6, 7.2, 'lrfk'); k.use(F.slab); k.rbox(s * 3.9, 2.65, 50, 0.76, 0.14, 7.4, 0.03, true); k.use(tint(F.stone, '#bcae93')); k.rbox(s * 3.9, 1.5, 46.4, 0.95, 3.0, 0.95, 0.04); k.at(s * 3.9, 3.0, 46.4, 0, () => { k.use(F.slab); k.lathe([[0.5, 0], [0.52, 0.12], [0.2, 0.2], [0.16, 0.5], [0.42, 0.72], [0.5, 0.95], [0.4, 1.0]], 14); const w = k.world(0, 0.95, 0); k.leaves.bush(w.x, w.y, w.z, 0.5, '#6d8a4a', 20, '#c8574a'); }); }
    k.use(F.iron); for (const x of [-2.6, -0.87, 0.87, 2.6]) { k.at(x, 0, 46.7, 0, () => { k.lathe([[0.12, 0], [0.12, 0.06], [0.05, 0.12], [0.04, 0.85], [0.07, 0.9], [0.05, 1.0], [0, 1.02]], 10); }); } for (let i = 0; i < 3; i++) { const a = -2.6 + i * 1.73, p = []; for (let j = 0; j <= 10; j++) { const t = j / 10; p.push([a + 1.73 * t, 0.86 - 1.1 * t * (1 - t), 46.7]); } k.tube(p, 0.026, 5); } k.at(0, 0.62, 46.62, PI, () => { k.use(F.darkwood); k.rbox(0, 0, 0, 1.5, 0.34, 0.04, 0.01, true); k.use(F.sign); k.card(0, 0, 0.022, 1.42, 0.27, [0.002, 1 - 6.98 / 8, 0.998, 1 - 6.02 / 8]); });
    // the Exchange: a porch of columns under a green dome
    k.at(0, 1.98, 60, PI, () => { const st = tint(F.stone, '#c8b99b'), col = tint(F.paint, '#bfb299', { r: 0.85 }); k.use(st); const o = [win(-3.6, 0.9, 1.1, 3.2, { rise: 0.55 }), win(3.6, 0.9, 1.1, 3.2, { rise: 0.55 }), win(0, 0, 1.8, 3.8, { rise: 0.9 })]; wall(k, -5.5, 0, 5.5, 6.4, o); o.forEach((q, i) => windowIn(k, q, { bars: [3, 6], frame: i > 1 ? '#5b3a2c' : '#e6dcc8', sill: i < 2, lit: 0.8, trimF: col })); for (const s of [-1, 1]) k.at(s * 5.5, 0, -4, s * PI / 2, () => { k.use(st); wall(k, -4, 0, 4, 6.4); });
      for (const x of [-2.4, -1.35, 1.35, 2.4]) k.at(x, 0, 1.6, 0, () => { k.use(col); k.lathe([[0.36, 0], [0.36, 0.2], [0.27, 0.3], [0.26, 1.5], [0.22, 4.4], [0.32, 4.6], [0.34, 4.8]], 14); }); k.use(col); k.rbox(0, 5.05, 0.9, 6.0, 0.5, 2.0, 0.03, true); k.extrude([[-3.2, 5.3], [3.2, 5.3], [0, 6.7]], 0, 2.0); run(k, CORNICE, 6.2, -5.6, 5.6, col); dentils(k, 6.12, -5.4, 5.4, 0.45, 0, col);
      k.at(0, 6.5, -4.2, 0, () => { k.use(st); k.lathe([[3.6, 0], [3.5, 2.4]], 24); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.at(Math.cos(a) * 3.55, 0.4, Math.sin(a) * 3.55, PI / 2 - a, () => { k.use(F.pane); k.with({ lit: 200 }, () => fill(k, win(0, 0, 0.8, 1.6, { rise: 0.4 }), 0.05, [0.02, 0.52, 0.48, 0.98])); }); } k.use(col); k.lathe([[3.55, 2.35], [3.9, 2.5], [3.9, 2.7], [3.5, 2.75]], 24); k.use(F.verdigris); const p = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * 1.45; p.push([Math.cos(a) * 3.5, 2.75 + Math.sin(a) * 3.3]); } k.lathe(p, 28); k.use(F.brass); k.lathe([[0.45, 6.0], [0.4, 6.9], [0.1, 7.3], [0.04, 8.6]], 10); k.ball(0, 8.7, 0, 0.2, 8); });
    });
    for (const s of [-1, 1]) { beside(k, 48.2, s * 4.4, 0, () => rowHouse(k, 7.8, 3, { door: false, simple: true, roof: 'hip' })); beside(k, 57, s * 7.4, 0, () => rowHouse(k, 7.8, 2, { door: false, simple: true })); }
  });
  // the west street ends at the canal: quarter/town.js builds that bank, the bridge and what lies beyond
  street(k, 3, () => { // shut by the Watch; the way bends off to the right behind the boards
    k.at(0, 0, 46.7, PI, () => { barricade(k, 5.9); k.at(2.2, 0, 0.75, 0.6, () => rubbish(k)); }); k.at(-2.3, 0, 48.6, 0.8, () => handcart(k, 'coal')); k.at(1.6, 0, 49, 0.4, () => crate(k)); k.at(2.4, 0, 48.4, 0, () => cask(k));
    beside(k, 47.8, -3.5, 0.12, () => rowHouse(k, 7.8, 3, { door: true, simple: true, roof: 'z' })); beside(k, 55.8, -5.4, 0.34, () => rowHouse(k, 7.8, 4, { door: false, simple: true })); k.at(0.5, 0, 64.5, PI + 0.55, () => rowHouse(k, 8.4, 3, { simple: true, roof: 'man' })); k.at(-7.6, 0, 62, PI + 0.4, () => rowHouse(k, 7.8, 3, { simple: true, roof: 'x' }));
    // a house propped with scaffolding, half its roof gone
    beside(k, 47.9, 3.6, 0, () => { const br = tint(F.brick, '#94604e'); k.use(br); const o = [win(-2.4, 1, 1, 1.6), win(0, 1, 1, 1.6), win(2.4, 1, 1, 1.6), win(-2.4, 4.2, 1, 1.6), win(0, 4.2, 1, 1.6), win(2.4, 4.2, 1, 1.6)]; wall(k, -3.9, 0, 3.9, 6.6, o); o.forEach((q, i) => windowIn(k, q, { boards: i % 2 ? 0.01 : 0.2, lit: 0, trim: 'stone' })); k.use(br); k.extrude([[-3.9, 6.6], [3.9, 6.6], [3.9, 9.4], [3.1, 9.2], [2.4, 8.2], [1.5, 8.4], [0.6, 7.5], [-0.4, 7.7], [-1.4, 7.0], [-2.7, 7.2], [-3.9, 6.8]], -0.35, 0); k.at(-3.9, 0, -4.5, -PI / 2, () => { k.use(br); wall(k, -4.5, 0, 4.5, 6.6); }); k.at(3.9, 0, -4.5, PI / 2, () => { k.use(br); wall(k, -4.5, 0, 4.5, 9); });
      k.use(tint(F.wood, '#9c7a52')); for (const x of [-4, -2, 0, 2, 4]) for (const z of [0.35, 1.3]) k.tube([[x, 0, z], [x, 8.2, z]], 0.05, 6); for (const y of [2.6, 5.2, 7.6]) { for (const z of [0.35, 1.3]) k.tube([[-4.2, y, z], [4.2, y, z]], 0.045, 5); k.use(tint(F.plank, '#a5835a')); k.box(0, y + 0.07, 0.82, 8.3, 0.05, 0.9, 'tbf'); k.use(tint(F.wood, '#9c7a52')); } k.tube([[-4, 0.2, 1.34], [-2, 2.6, 1.34], [0, 5.2, 1.34], [2, 7.6, 1.34]], 0.04, 5); k.use(F.cloth, '#a89a80'); k.with({ sway: 18 }, () => { k.quad([-1.9, 5.3, 1.38], [1.9, 5.3, 1.38], [1.9, 7.5, 1.38], [-1.9, 7.5, 1.38]); k.quad([1.9, 5.3, 1.37], [-1.9, 5.3, 1.37], [-1.9, 7.5, 1.37], [1.9, 7.5, 1.37]); }); });
  });
  k.lite = false; k.cast = true;
}

/* ---------------------------------------------------------------- the skyline */

const TRIM = ['#cbbda2', '#d3c8b2', '#b3a58c', '#c4b7a6'], SHUT = ['#4f6b5a', '#6b4b3c', '#47606d', '#7d4a3c'];
const ROOFS = ['#5b6880', '#a5614a', '#6d747c', '#8a5a48'], BODY = ['#bfae92', '#b39b7c', '#a9a294', '#b0897a', '#9aa5a5'];

/** Roofs, landmarks and hills beyond the rows, written once into one far mesh. */
export function skyline(k, movers) {
  const r = k.rng, glow = 28, free = (x, z) => { if (backlot(x, z)) return false; if (x < -44 && x > -112 && Math.abs(z) < 33) return false; const a = Math.abs(x), b = Math.abs(z), R = Math.hypot(x, z); return R > 44 && !(x > -47.3 - 6 && x < -40 && b > 22) && Math.min(a, b) > 14 && !(R < 60 && Math.min(a, b) < 20); };
  k.with({ chunk: 'far', cast: false, glow }, () => {
    let n = 0; for (let t = 0; t < 900 && n < 150; t++) {
      const a = r.next() * PI * 2, R = 44 + Math.pow(r.next(), 0.8) * 58, x = Math.cos(a) * R, z = Math.sin(a) * R; if (!free(x, z)) continue; n++;
      const w = r.range(6, 11), d = r.range(7, 12), h = r.range(7, 12) + (R > 100 ? 3 : 0) + R * 0.02, rh = r.range(2.4, 4.6);
      k.at(x, 0, z, Math.round(a / 0.5) * 0.5 + r.range(-0.2, 0.2), () => {
        const body = tint(r.next() < 0.4 ? F.brick : F.plaster, r.pick(BODY)); k.use(body); const foot = x < -44 && Math.abs(z) < 48 ? -2.8 : 0; k.box(0, (h + foot) / 2, 0, w, h - foot, d, 'lrfk'); k.use(tint(r.next() < 0.5 ? F.slate : F.tile, r.pick(ROOFS)));
        const X = w / 2 + 0.3, Z = d / 2 + 0.3; k.quad([-X, h - 0.2, Z], [X, h - 0.2, Z], [X, h + rh, 0], [-X, h + rh, 0]); k.quad([X, h - 0.2, -Z], [-X, h - 0.2, -Z], [-X, h + rh, 0], [X, h + rh, 0]); r.pick(BODY); k.use(body); k.tri3([X - 0.3, h, d / 2], [X - 0.3, h, -d / 2], [X - 0.3, h + rh, 0]); k.tri3([-X + 0.3, h, -d / 2], [-X + 0.3, h, d / 2], [-X + 0.3, h + rh, 0]);
        k.use(F.brick, '#7a5a4c'); const stack = w * r.range(-0.35, 0.35); k.box(stack, h + rh * 0.8, d * 0.2, 0.9, 2.6, 0.8, 'lrtfk');
        // the sides somebody can see from the plaza's roofs: rows of windows, a course between the floors, a cornice, a plinth
        const e = k.m.elements, near = R < 65, bars = R < 55, st = r.pick(TRIM), fl = Math.max(2, Math.floor((h - 1) / 2.9)), sh = r.next() < 0.45 ? r.pick(SHUT) : null;
        for (let q = 0; q < 4; q++) {
          const yaw = q * PI / 2, nx = Math.sin(yaw), nz = Math.cos(yaw), wx = e[0] * nx + e[8] * nz, wz = e[2] * nx + e[10] * nz; if (wx * x + wz * z > R * (R < 78 ? 0.93 : 0.2)) continue; // turned away
          const W = q % 2 ? d : w, D = (q % 2 ? w : d) / 2, away = wx * x + wz * z > R * 0.45, m = away ? 2 : Math.max(2, Math.round((W - 1) / 2.1)); // fewer on the sides mostly turned away
          k.at(0, 0, 0, yaw, () => {
            k.use(tint(F.paint, st, { r: 0.9 })); k.box(0, h - 0.18, D + 0.08, W + 0.2, 0.3, 0.2, 'bf'); if (near) { k.card(0, h - 2.95, D + 0.015, W, 0.16); k.card(0, 0.5, D + 0.015, W, 1.0); }
            for (let f = 0; f < fl; f++) for (let i = 0; i < m; i++) {
              const xx = ((i + 0.5) / m - 0.5) * (W - 0.7), yy = h - 1.65 - f * 2.8, tall = f === fl - 1 ? 1.25 : 1.5; if (r.next() < 0.07) continue; // bricked up, against the tax on daylight
              if (near && !away) { k.use(tint(F.paint, st, { r: 0.9 })); k.card(xx, yy, D + 0.02, 1.16, tall + 0.3); if (sh && q % 2 === 0) { k.use(tint(F.plank, sh)); for (const s of [-1, 1]) k.card(xx + s * 0.78, yy, D + 0.03, 0.42, tall, [0, 0, 0.42, tall]); } }
              const c = r.int(0, 3), cu = (c % 2) * 0.5, cv = (c >> 1) * 0.5; k.use(F.pane); k.with({ lit: r.next() < 0.6 ? 235 : 0 }, () => k.card(xx, yy, D + 0.035, 0.86, tall, [cu + 0.01, cv + 0.01, cu + 0.49, cv + 0.49]));
              if (bars && !away) { k.use(tint(F.paint, st, { r: 0.9 })); k.card(xx, yy + 0.1, D + 0.05, 0.05, tall); k.card(xx, yy + tall * 0.12, D + 0.05, 0.86, 0.05); }
            }
          });
        }
        if (near) { k.use(tint(F.paint, '#a5583e', { r: 0.85 })); for (const s of [-0.22, 0.22]) k.box(stack + s, h + rh * 0.8 + 1.5, d * 0.2, 0.2, 0.42, 0.2, 'lrtfk'); }
      });
    }
    // trees between them, and garden walls, so that the ground isn't bare down there
    for (let t = 0, m = 0; t < 700 && m < 44; t++) {
      const a = r.next() * PI * 2, R = r.range(46, 96), x = Math.cos(a) * R, z = Math.sin(a) * R; if (!free(x, z)) continue; m++;
      const h = r.range(3.2, 6), c = r.pick(['#66743f', '#78713c', '#5b6a45', '#8a6a3a']);
      k.at(x, 0, z, t, () => { k.use(tint(F.plaster, c, { r: 1 })); for (let j = 0; j < 3; j++) { const q = j * 2.1 + t, o = j ? h * 0.2 : 0; k.ball(Math.cos(q) * o, h * (j ? 0.46 + 0.07 * j : 0.68), Math.sin(q) * o, h * (j ? 0.21 : 0.26), 8, 1.15); } k.use(F.timber); k.box(0, h * 0.2, 0, 0.3, h * 0.4, 0.3, 'lrfk'); if (m % 3 === 0) { k.use(tint(F.rubble, '#8d816e')); k.box(0, 0.8, 2.6, r.range(6, 12), 1.6, 0.3, 'lrtfk'); } });
    }
    const body = tint(F.stone, '#b9aa90'), pale = tint(F.paint, '#cbbda2', { r: 0.85 }), panes = (y, w, m, z, s = 1.6) => { k.use(F.pane); k.with({ lit: 255 }, () => { for (let f = 0; f < 4; f++) k.at(0, 0, 0, f * PI / 2, () => { for (let i = 0; i < m; i++) k.card((i - (m - 1) / 2) * w, y, z + 0.05, s * 0.6, s, [0.02, 0.02, 0.48, 0.48]); }); }); };
    // the Great Regulator: a clock tower north of the plaza, taller than anything
    k.at(21, 0, -74, 0.25, () => { k.use(body); k.box(0, 20, 0, 10, 40, 10, 'lrfk'); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.use(pale); k.box(a * 4.8, 22, b * 4.8, 1.8, 44, 1.8, 'lrfkt'); k.use(F.verdigris); k.at(a * 4.8, 44, b * 4.8, 0, () => k.lathe([[1.2, 0], [0.3, 4], [0, 6]], 6)); } for (const y of [14, 27, 39.6]) { k.use(pale); k.box(0, y, 0, 11, 0.9, 11, 'lrfktb'); }
      for (let f = 0; f < 4; f++) k.at(0, 33.2, 0, f * PI / 2, () => { k.use(F.brass); k.at(0, 0, 5.1, 0, () => k.ring(3.9, 0.35, 36, 6)); k.use(F.dial); k.with({ lit: 255 }, () => { const q = (t) => [0.75 + Math.cos(t) * 0.243, 0.75 + Math.sin(t) * 0.243]; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, b = (i + 1) / 28 * 6.2832; k.tri3([0, 0, 5.12], [Math.cos(a) * 3.8, Math.sin(a) * 3.8, 5.12], [Math.cos(b) * 3.8, Math.sin(b) * 3.8, 5.12], [[0.75, 0.75], q(a), q(b)]); } }); k.use(F.black); for (const [L, a, w] of [[2.2, -1.1, 0.4], [3.3, 2.4, 0.28]]) k.at(0, 0, 5.2, 0, () => k.box(0, L / 2, 0, w, L, 0.08, 'lrtf'), 0, a); }); panes(20.5, 2.4, 3, 5, 3); panes(8, 2.4, 3, 5, 3);
      k.use(pale); k.box(0, 43, 0, 7.6, 7, 7.6, 'lrfk'); panes(43.4, 2.2, 3, 3.8, 4.4); k.use(F.verdigris); k.lathe([[5.6, 46.4], [5.2, 47.4], [3.2, 51], [1.6, 54], [1.4, 57], [0.3, 62], [0, 66]], 12); k.use(F.brass); k.ball(0, 57, 0, 1.7, 12); });
    // the Observatory: a split dome with its telescope out
    k.at(-37, 0, -66, 0.3, () => { k.use(tint(F.brick, '#a8705a')); k.lathe([[8.2, 0], [7.8, 22]], 24); k.use(pale); for (const y of [8, 15, 21.5]) k.lathe([[8, y], [8.8, y + 0.4], [8.8, y + 1], [7.9, y + 1.3]], 24); k.use(F.verdigris); const p = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; p.push([Math.cos(a) * 7.6, 23 + Math.sin(a) * 7.8]); } k.lathe(p, 24, { a0: 1.75, a1: 1.75 + PI * 2 - 0.5 }); k.use(F.brass); k.tube([[0, 24, 0], [1.4, 32, 8.6]], [1.5, 1.1], 12, { caps: true }); k.lathe([[7.9, 22.6], [8.3, 23], [7.9, 23.4]], 24); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(Math.cos(a) * 7.95, 17.6, Math.sin(a) * 7.95, PI / 2 - a, () => { k.use(F.pane); k.with({ lit: 230 }, () => k.card(0, 0, 0.1, 1.6, 3, [0.02, 0.02, 0.48, 0.48])); }); } });
    // foundry stacks to the east, smoking while there is anything to burn
    [[80, 26, 44], [86, 33, 38], [77, 36, 50], [-60, -52, 34]].forEach(([x, z, h]) => k.at(x, 0, z, 0, () => { k.use(tint(F.brick, '#94604e')); k.lathe([[3, 0], [2.6, 4], [1.7, h], [2.2, h + 0.6], [2.2, h + 1.8], [1.5, h + 2]], 12); k.use(F.iron); for (let i = 1; i < 5; i++) k.lathe([[3 - i * 0.24, h * i / 5], [3.1 - i * 0.24, h * i / 5 + 0.5]], 12); k.smokes.push(k.world(0, h + 2.4, 0)); }));
    // spires, cupolas, a water tower
    [[52, -46, 40, '#6da08c'], [-73, 37, 46, '#b06a45'], [38, 66, 36, '#5b6880'], [-24, 88, 42, '#6da08c'], [92, -28, 46, '#5b6880'], [-94.6, -25, 44, '#6da08c']].forEach(([x, z, h, c], i) => k.at(x, 0, z, i, () => { k.use(i % 2 ? body : tint(F.brick, '#b0826a')); k.box(0, h * 0.3, 0, 6.5, h * 0.6, 6.5, 'lrfk'); k.use(pale); k.box(0, h * 0.6, 0, 7.4, 0.8, 7.4, 'lrfkt'); panes(h * 0.48, 2, 2, 3.25, 2.6); k.use(body); k.lathe([[2.9, h * 0.6], [2.7, h * 0.74]], 8); k.use(tint(F.verdigris, c)); k.lathe(i % 2 ? [[3.3, h * 0.74], [2.6, h * 0.82], [0.7, h * 0.9], [0.5, h * 0.95], [0.1, h * 1.1]] : [[3.3, h * 0.74], [3.2, h * 0.8], [2.2, h * 0.9], [0.8, h * 0.95], [0.7, h], [0, h * 1.12]], 8); }));
    // a viaduct striding across the west
    k.use(tint(F.stone, '#a89a82')); k.at(-122, 0, 6, 1.45, () => { for (let i = -7; i <= 7; i++) { k.at(i * 9, 0, 0, 0, () => { const o = win(0, 0, 6.6, 22, { rise: 3.3, d: 3 }); wall(k, -4.5, 0, 4.5, 25, [o]); }); } k.use(F.slab); k.box(0, 25.4, -1.5, 136, 1, 4, 'tfk'); });
    // hills: two folds, wooded below and bare above
    for (const [R, base, amp, c1, seed] of [[104, 7, 11, '#6f7d55', 1], [122, 16, 18, '#66727a', 5]]) { k.use(tint(F.plaster, c1, { r: 1 })); const n = 96, H = (i) => { const a = (i % n) / n * PI * 2; return base + amp * (0.5 + 0.28 * Math.sin(a * 3 + seed) + 0.22 * Math.sin(a * 7 + seed * 2) + 0.1 * Math.sin(a * 17 + seed)); }; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, p = (t, q, y) => [Math.cos(t) * q, y, Math.sin(t) * q]; k.quad(p(b, R, 0), p(a, R, 0), p(a, R + 22, H(i)), p(b, R + 22, H(i + 1))); } }
  });
  // the Great Wheel over the southern roofs: it still turns, slowly
  k.with({ chunk: 'far', cast: false }, () => k.at(-31, 0, 76, 0.35, () => { k.use(F.gun); for (const s of [-1, 1]) for (const z of [-2.2, 2.2]) k.tube([[s * 9, 0, z], [0, 27, z]], [0.9, 0.55], 6); k.use(F.brass); k.at(0, 27, 0, 0, () => k.lathe([[1.4, -3], [1.4, 3], [0, 3.2]], 14), PI / 2); }));
  k.at(-31, 27, 76, 0.35, () => movers.gear(k, [0, 0, 0], 12, 48, 1.2, F.oldbrass, { spin: 0.035, spokes: 8, rimW: 1.6, hub: 2.2 }));
}
