/**
 * The Same Share: one long table, made of everybody's doors, bent round the Heartwell; baskets on lines from house to house, rugs
 * on the stones, a chalk tally by every door, and every door standing open. Yellow, cream and leaf green, and nothing quite matches.
 * At the end the jars are empty, half the lanterns are out, and there are more chairs than people who can get up from them.
 */
import * as THREE from 'three';
import { F, tint } from '../../city/kit.js';
import { BELL, TABLE, facing, inStreet, polar } from '../layout.js';
import { C, E, PI, basket, benches, cloth, hang, lamp, paint, patch, rope, sail, SWEPT, tally, timber, wood } from './shapes.js';

const D = PI / 180, DOORS = ['#5f8a4e', '#c9a04a', '#6b4a7a', '#4f7f8a', '#a8683a', '#d8c89a', '#3f6b5c', '#b98a2f', '#8a5a3a', '#7a9aa6'], CLOTHS = [C.sun, C.cream, C.leaf, '#cf9f3c', C.cream, C.sun];
const cyl = (k, x, y, z, r0, r1, h, n = 8) => k.at(x, y, z, 0, () => k.lathe([[r0, 0], [r1, h], [0, h]], n));

/** What is on it: k is at the table's own spot, x along it. */
function laid(k, i, poor) {
  const put = (x, z, fn) => k.at(x, TABLE.y, z, i * 1.7 + x * 5, fn), bowl = (x, z) => put(x, z, () => { k.use(paint(['#e9e1cf', '#5f8a78', '#c99a3a'][Math.abs(Math.round(x * 7 + i)) % 3], 0.35)); k.lathe([[0.05, 0], [0.11, 0.06], [0.1, 0.055], [0, 0.03]], 9); });
  k.with({ cast: false }, () => {
    bowl(-0.42, 0.2); bowl(0.3, 0.22); bowl(-0.1, -0.22); bowl(0.55, -0.2);
    if (i % 2 === 0) put(0.08, 0.02, () => { if (poor) { k.use(tint(F.glass, '#a9bcb8', { r: 0.1 })); k.lathe([[0.06, 0], [0.065, 0.16], [0.045, 0.19], [0.05, 0.21]], 8); } else { k.use(tint(F.paint, '#c98a3a', { r: 0.8 })); k.ball(0, 0.05, 0, 0.11, 8, 0.65); k.ball(0.17, 0.045, 0.05, 0.1, 8, 0.65); k.ball(0.07, 0.13, 0.02, 0.09, 8, 0.65); } });
    else put(0.05, 0.0, () => { k.use(tint(F.brass, '#c89b52')); k.lathe([[0.1, 0], [0.14, 0.1], [0.13, 0.22], [0.05, 0.26], [0, 0.26]], 9); });
    if (i % 3 === 1) put(-0.3, -0.05, () => { k.use(paint('#d7b13d', 0.5)); for (const [x, z] of [[0, 0], [0.09, 0.03], [0.04, 0.1]]) k.ball(x, 0.04, z, 0.05, 6); });
  });
}
function table(k, T, poor) {
  const n = 10, a0 = TABLE.a0 * D, a1 = TABLE.a1 * D, step = (a1 - a0) / n, L = step * TABLE.r;
  for (let i = 0; i < n; i++) {
    const a = a0 + step * (i + 0.5), x = Math.cos(a) * TABLE.r, z = Math.sin(a) * TABLE.r, yaw = Math.atan2(-Math.cos(a), -Math.sin(a)), y = TABLE.y + (i % 2 ? 0.0 : 0.012);
    k.at(x, 0, z, yaw, () => {
      const c = DOORS[i % DOORS.length], w = L + 0.1; // a door, with its panels and its knob still on
      k.use(tint(F.plank, c, { r: 0.6 })); k.box(0, y - 0.03, 0, w, 0.05, TABLE.w, 'lrtbfk'); k.with({ cast: false }, () => { k.use(tint(F.wood, c, { r: 0.6 })); for (const s of [-1, 1]) k.box(s * w * 0.24, y - 0.001, 0, w * 0.36, 0.012, TABLE.w * 0.62, 'lrtfk'); k.use(F.brass); k.ball(w * 0.44, y + 0.02, 0.02, 0.035, 6); });
      for (const s of [-1, 1]) k.at(s * (w / 2 - 0.16), 0, 0, 0, () => { const f = wood('#a87c4a', 0.85); for (const q of [-1, 1]) timber(k, [0, 0, q * 0.4], [0, y - 0.05, q * 0.1], 0.05, f); k.with({ cast: false }, () => timber(k, [0, 0.3, -0.3], [0, 0.3, 0.3], 0.035, f)); });
      if (i % 2 === 0 || i === n - 1) { // a cloth across it, over both edges
        const cw = 0.86, col = CLOTHS[(i >> 1) % CLOTHS.length], u = y + 0.008; k.use(cloth(col)); k.with({ cast: false }, () => { k.quad([-cw / 2, u, TABLE.w / 2 + 0.012], [cw / 2, u, TABLE.w / 2 + 0.012], [cw / 2, u, -TABLE.w / 2 - 0.012], [-cw / 2, u, -TABLE.w / 2 - 0.012]); for (const s of [1, -1]) { hang(k, 0, u, s * (TABLE.w / 2 + 0.014), 0, cw, 0.34 + (i % 3) * 0.05, col, { n: 1, sway: 0.35, bottom: col === C.cream ? C.sun : C.cream }); } });
      }
      laid(k, i, poor);
    });
  }
  // seats that don't match: a crate, a stool, half a bench, a chair somebody carried down four floors
  for (let i = 0; i < TABLE.seats; i++) {
    const p = T.rule.place(`seat:${i}`); k.at(p.pos.x, 0, p.pos.z, p.yaw, () => {
      const kind = (i * 5) % 4; if (kind === 0) { k.use(tint(F.wood, '#b08a56')); k.box(0, 0.23, 0, 0.42, 0.42, 0.36, 'lrtfk'); k.use(cloth(CLOTHS[i % 6])); k.with({ cast: false }, () => k.box(0, 0.45, 0, 0.36, 0.03, 0.32, 'lrtfk')); }
      else if (kind === 1) { k.use(wood('#8f6238')); k.at(0, 0.42, 0, 0, () => k.lathe([[0.19, 0], [0.2, 0.02], [0.19, 0.045], [0, 0.045]], 11)); for (let q = 0; q < 3; q++) { const a = q * 2.1; k.tube([[Math.cos(a) * 0.1, 0.42, Math.sin(a) * 0.1], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2]], 0.022, 4); } }
      else { const f = tint(F.paint, ['#cfa545', '#6f8f5a', '#7a5a8a', '#e3d6b4'][(i >> 1) % 4], { r: 0.6 }); k.use(f); k.box(0, 0.445, 0, 0.42, 0.04, 0.4, 'lrtbfk'); for (const x of [-0.18, 0.18]) { k.box(x, 0.21, 0.16, 0.04, 0.43, 0.04, 'lrfk'); k.box(x, 0.47, -0.18, 0.04, 0.94, 0.04, 'lrtfk'); } k.with({ cast: false }, () => { for (const y of [0.66, 0.84]) k.box(0, y, -0.18, 0.34, 0.09, 0.025, 'tbfk'); }); if (kind === 3) hang(k, 0, 0.92, -0.2, 0, 0.36, 0.42, CLOTHS[(i + 2) % 6], { n: 1, sway: 0.2 }); }
    });
  }
}
const lineOf = (k, a, b, sag, fn, n = 7) => { const p = rope(k, a, b, sag, '#cbb98f', 0.014, n); p.forEach((q, i) => { if (i && i < n) fn(q, i); }); };
/** A rug on the stones: borders, and a row of diamonds. */
const rugCloth = (c) => tint(F.cloth, c, { r: SWEPT });
function rug(k, x, z, yaw, w, d, [a, b, c]) {
  k.with({ cast: false }, () => k.at(x, 0, z, yaw, () => { const q = (hw, hd, y, col) => { k.use(rugCloth(col)); k.quad([-hw, y, hd], [hw, y, hd], [hw, y, -hd], [-hw, y, -hd], null, [0, 1, 0]); }; q(w / 2, d / 2, 0.013, a); q(w / 2 - 0.12, d / 2 - 0.12, 0.019, b); q(w / 2 - 0.2, d / 2 - 0.2, 0.025, a); const n = Math.max(1, Math.round(d / 0.95)); for (let i = 0; i < n; i++) { const m = -d / 2 + d * (i + 0.5) / n, h = d / n * 0.38, g = w * 0.27; k.use(rugCloth(c)); k.quad([0, 0.031, m + h], [g, 0.031, m], [0, 0.031, m - h], [-g, 0.031, m], null, [0, 1, 0]); k.use(rugCloth(b)); k.quad([0, 0.036, m + h * 0.5], [g * 0.5, 0.036, m], [0, 0.036, m - h * 0.5], [-g * 0.5, 0.036, m], null, [0, 1, 0]); } k.use(rugCloth(C.cream)); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = -w / 2 + w * (i + 0.5) / 7; k.quad([u - 0.02, 0.013, s * (d / 2 + (s > 0 ? 0.1 : 0))], [u + 0.02, 0.013, s * (d / 2 + (s > 0 ? 0.1 : 0))], [u + 0.02, 0.013, s * (d / 2 + (s > 0 ? 0 : 0.1))], [u - 0.02, 0.013, s * (d / 2 + (s > 0 ? 0 : 0.1))], null, [0, 1, 0]); } }));
}
export function bell(k) {
  const f = wood('#a87a45', 0.7); for (const s of [-1, 1]) { timber(k, [s * 0.42, 0, -0.3], [s * 0.1, 2.75, 0], 0.075, f); timber(k, [s * 0.42, 0, 0.3], [s * 0.1, 2.75, 0], 0.075, f); } timber(k, [-0.3, 2.62, 0], [0.3, 2.62, 0], 0.09, f); k.with({ cast: false }, () => { for (const s of [-1, 1]) timber(k, [s * 0.36, 0.55, -0.24], [s * 0.36, 0.55, 0.24], 0.045, f); });
  k.use(F.brass); k.at(0, 1.9, 0, 0, () => k.lathe([[0.3, 0], [0.27, 0.06], [0.19, 0.24], [0.15, 0.42], [0.06, 0.52], [0, 0.54]], 14)); k.use(tint(F.brass, '#7d5f2e')); k.at(0, 1.9, 0, 0, () => k.with({ cast: false }, () => k.lathe([[0, 0.3], [0.14, 0.28], [0.28, 0.0]], 12))); k.use(F.iron); k.with({ cast: false }, () => { k.ball(0, 1.86, 0, 0.05, 6); k.tube([[0, 2.44, 0], [0, 2.6, 0]], 0.03, 5); }); rope(k, [0, 1.84, 0], [0.02, 0.95, 0.04], 0, '#e8d9ae', 0.014, 2); k.with({ cast: false }, () => { k.use(cloth(C.sun)); k.ball(0.02, 0.92, 0.04, 0.04, 6); });
}

export function share(T, { stage, last, few }) {
  const { W } = T, out = [], poor = stage >= 3 && !last, B = Object.fromEntries(W.buildings.map((b) => [b.name || b.id, b])), at = (b, lx, y, lz) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.pos.x + c * lx + s * lz, y, b.pos.z - s * lx + c * lz]; };
  const tl = polar((TABLE.a0 + TABLE.a1) / 2, TABLE.r);
  if (stage === 1) { // the first evening: one door on two trestles by the stools, a line with a basket on it, a tally begun
    const p = polar(13, 10.05), y = facing(p); out.push({ id: 's1:table', x: p.x, z: p.z, reach: 1.5, solid: [[-0.45, 0], [0.45, 0], [0, 0]].map(([x]) => [p.x + Math.cos(y) * x, p.z - Math.sin(y) * x, 0.45]), low: [[p.x, p.z, y, 0.7, 0.42, 0.76]], draw: (k) => k.at(p.x, 0, p.z, y, () => { k.use(tint(F.plank, DOORS[0], { r: 0.6 })); k.box(0, 0.73, 0, 1.5, 0.05, 0.84, 'lrtbfk'); for (const s of [-1, 1]) for (const q of [-1, 1]) timber(k, [s * 0.55, 0, q * 0.4], [s * 0.55, 0.71, q * 0.1], 0.05, wood('#a87c4a')); laid(k, 0, false); hang(k, 0.1, 0.765, 0.43, 0, 0.8, 0.35, C.sun, { n: 1, sway: 0.3 }); }) });
    out.push({ id: 's1:tally', x: 12, z: 12, reach: 3, draw: (k) => { for (const n of ['Rookery Row', 'Tallow House', 'Sundial House']) { const b = B[n]; k.at(b.pos.x, 0, b.pos.z, b.yaw, () => tally(k, 0.86, 1.5, 0.14, 4)); } } }); return out;
  }

  /* ---------------- the table ---------------- */
  { const n = 26, solid = [], low = []; for (let i = 0; i <= n; i++) { const p = polar(TABLE.a0 + (TABLE.a1 - TABLE.a0) * i / n, TABLE.r); solid.push([p.x, p.z, 0.44]); } for (let i = 0; i < 20; i++) { const a = TABLE.a0 + (TABLE.a1 - TABLE.a0) * (i + 0.5) / 20, p = polar(a, TABLE.r); low.push([p.x, p.z, facing(p), 0.34, TABLE.w / 2, TABLE.y]); }
    out.push({ id: `table${poor ? ':3' : ''}`, x: tl.x, z: tl.z, reach: 6.2, solid, low, draw: (k, T2) => table(k, T2, poor) }); }
  { const p = polar(BELL.a, BELL.r); out.push({ id: 'bell', x: p.x, z: p.z, reach: 0.8, solid: [[p.x, p.z, 0.42]], draw: (k, T2) => T2.prop([[p.x, 0, p.z, p.x, 2.7, p.z, 0.3]], () => k.at(p.x, 0, p.z, facing(p, { x: 13.3, z: 2 }), () => bell(k))) }); }

  /* ---------------- rugs ---------------- */
  out.push({ id: 'rugs', x: 0, z: 0, reach: 12, draw: (k) => {
    const P = [[C.sun, C.cream, C.leaf], ['#7f9a4f', C.cream, C.sun], ['#d8963a', C.cream, '#6b4a6f'], [C.cream, C.sun, '#7f9a4f']], put = (a, r, w, d, i) => { const p = polar(a, r); rug(k, p.x, p.z, facing(p), w, d, P[i]); };
    rug(k, 13.0, 0.35, E + 0.12, 1.5, 2.9, P[0]); rug(k, 9.3, -1.35, E + 0.18, 1.45, 2.5, P[1]); // from her door to the Heartwell
    for (const n of ['west', 'south', 'north', 'east']) { const p = inStreet(n, 19.6, 0.2), q = inStreet(n, 24.4, -0.7); rug(k, p.x, p.z, Math.atan2(p.x, p.z) + 0.06, 1.7, 3.0, P[n.length % 4]); rug(k, q.x, q.z, Math.atan2(p.x, p.z) - 0.1, 1.5, 2.6, P[(n.length + 2) % 4]); } put(-38, 10.6, 1.5, 2.3, 2); put(112, 10.3, 1.5, 2.4, 0); put(158, 10.5, 1.6, 2.4, 1); put(-140, 10.4, 1.6, 2.4, 2); put(-104, 10.6, 1.5, 2.3, 0); put(-168, 10.6, 1.5, 2.4, 3);
  } });

  /* ---------------- overhead: baskets, cloths and lanterns ---------------- */
  out.push({ id: `lines${poor ? ':3' : ''}`, x: 0, z: 0, reach: 17, draw: (k, T2) => {
    const L = (deg, r, y) => polar(deg, r, y).toArray(), F2 = [C.sun, C.cream, C.leaf, '#cf9f3c', C.cream], run = (a, b, sag, n, kind) => { const mid = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t) - 0.3, a[2] + (b[2] - a[2]) * t], caps = [0, 0.25, 0.5, 0.75].map((t) => [...mid(t), ...mid(t + 0.25), 0.3]); caps.over = true; T2.prop(caps, () => lineOf(k, a, b, sag, (p, i) => {
      if ((i + kind) % 3 === 0) basket(k, p[0], p[1] - 0.47, p[2], 1.05, F2[i % 5]); else if ((i + kind) % 3 === 1) { if (!poor || i % 2) lamp(k, p[0], p[1] - 0.2, p[2], 1.1, '#ffc768'); } else hang(k, p[0], p[1], p[2], Math.atan2(b[0] - a[0], b[2] - a[2]) + E, 0.5, 0.62, F2[(i * 3 + kind) % 5], { n: 2, sway: 1 });
    }, n)); };
    // from the lamps round the Heartwell to the lamps by the houses, and from house to house over the mouths of the streets
    run(L(0, 7.45, 3.5), L(-15, 15.6, 3.9), 0.55, 8, 0); run(L(-45, 7.45, 3.5), L(-45, 15.6, 3.9), 0.6, 8, 1); run(L(0, 7.45, 3.5), L(15, 15.6, 3.9), 0.5, 8, 2); run(L(-45, 7.45, 3.5), L(-15, 15.6, 3.9), 0.6, 8, 2);
    run(L(180, 7.45, 3.5), L(165, 15.6, 3.9), 0.55, 8, 0); if (!few) { run(L(180, 7.45, 3.5), L(-165, 15.6, 3.9), 0.55, 8, 1); run(L(-90, 7.45, 3.5), L(-105, 15.6, 3.9), 0.55, 8, 2); } run(L(-135, 7.45, 3.5), L(-135, 15.6, 3.9), 0.6, 8, 0); run(L(-90, 7.45, 3.5), L(-75, 15.6, 3.9), 0.55, 8, 1);
    if (!few) for (const n of ['west', 'south', 'north', 'east']) for (const [d, y, q] of n === 'east' ? [[22, 4.6, 1], [30, 4.9, 2]] : [[19.5, 4.3, 1], [28.5, 4.6, 0], [32.5, 5.2, 2], [39.5, 4.9, 1]]) { const a = inStreet(n, d, -3.25, y), b = inStreet(n, d + 1.1, 3.25, y + 0.2); run(a.toArray(), b.toArray(), 0.42, 5, q); }
    // and sheets sewn together, yellow and cream, for a bit of shade
    if (!few) for (const n of ['west', 'south', 'north', 'east']) for (const [d, y] of n === 'east' || n === 'north' ? [[25.2, 5.4]] : [[25.2, 5.4], [35, 5.9]]) { const m = [-3, 0].map((l) => { const a = inStreet(n, d + 0.95, l, y + 0.2), b = inStreet(n, d + 0.95, l + 3, y + 0.2); return [...a.toArray(), ...b.toArray(), 0.9]; }); m.over = true; T2.prop(m, () => { for (let i = 0; i < 4; i++) { const p = (q, l, h) => inStreet(n, d + q, l, h).toArray(), l0 = -3.2 + i * 1.6; sail(k, p(0, l0, y - 0.5), p(0, l0 + 1.6, y - 0.5), p(1.9, l0 + 1.6, y + 0.9), p(1.9, l0, y + 0.9), 0.12, i % 2 ? C.cream : C.sun, 2, 2); } }); }
  } });

  // from the seventieth: a blanket over every bench, for whoever stops there at four o'clock
  if (poor) out.push({ id: 'blankets:3', x: 0, z: 0, reach: 9, draw: (k) => benches(k, W, (i) => { const c = [C.sun, '#7f8fa6', C.cream, C.leaf, '#a8683a', C.cream, '#6b4a6f', C.sun][i], x = i % 2 ? 0.36 : -0.3; k.with({ cast: false }, () => { k.use(cloth(c)); k.quad([x - 0.42, 0.49, 0.24], [x + 0.42, 0.49, 0.24], [x + 0.4, 0.49, -0.24], [x - 0.4, 0.49, -0.24]); k.quad([x - 0.4, 0.49, -0.24], [x + 0.4, 0.49, -0.24], [x + 0.4, 0.93, -0.33], [x - 0.4, 0.93, -0.33]); }); hang(k, x, 0.49, 0.245, 0, 0.84, 0.34, c, { n: 1, sway: 0.2, bottom: C.cream }); hang(k, x, 0.935, -0.385, 0, 0.8, 0.5, c, { n: 1, sway: 0.2 }); }) });

  /* ---------------- the doors ---------------- */
  out.push({ id: `doors${stage}`, x: 0, z: 0, reach: 18, draw: (k) => { for (const b of W.buildings) {
    if (!b.door && b.type !== 'scenery') continue; const plaza = b.type !== 'scenery'; if (!plaza && !['s13', 's14', 's16', 's17', 's19', 's20', 's21', 's23', 's26', 's27'].includes(b.id)) continue;
    k.at(b.pos.x, 0, b.pos.z, b.yaw, () => { tally(k, plaza ? 0.88 : 0.8, 1.72, 0.12, stage >= 3 ? 14 : 9, 0.2); if (plaza) { k.use(cloth(C.sun)); hang(k, -0.98, 2.15, 0.16, 0, 0.17, 0.9, C.sun, { n: 2, tail: 'swallow', sway: 0.6 }); k.with({ cast: false }, () => { k.at(1.15, 0, 0.72, 0.3, () => { k.use(tint(F.plank, '#b98a4c')); k.lathe([[0.17, 0], [0.24, 0.24], [0.25, 0.27], [0.21, 0.25]], 10); if (!poor) { k.use(paint(['#d7b13d', '#8fa551', '#c9803a'][b.id.length + (b.pos.x > 0 ? 1 : 0)] || '#d7b13d')); for (let i = 0; i < 5; i++) k.ball(Math.cos(i * 1.3) * 0.11, 0.26, Math.sin(i * 1.3) * 0.11, 0.075, 6); } }); }); } });
  } } });

  out.push({ id: 'bank', x: -42.6, z: 1.9, reach: 1.6, solid: [[-42.2, -2.1, 0.42], [-42.9, -2.1, 0.42]], draw: (k) => { rug(k, -40.2, 0.35, E, 1.6, 3.0, [C.sun, C.cream, C.leaf]); rug(k, -44.0, -0.2, E + 0.1, 1.5, 2.4, ['#d8963a', C.cream, '#6b4a6f']); k.at(-42.55, 0, -2.1, 0, () => { k.use(tint(F.plank, DOORS[2], { r: 0.6 })); k.box(0, 0.73, 0, 1.4, 0.05, 0.72, 'lrtbfk'); for (const s of [-1, 1]) for (const q of [-1, 1]) timber(k, [s * 0.5, 0, q * 0.32], [s * 0.5, 0.7, q * 0.1], 0.05, wood('#a87c4a')); laid(k, 1, poor); hang(k, 0, 0.765, 0.37, 0, 0.9, 0.38, C.sun, { n: 1, sway: 0.3, bottom: C.cream }); }); } });

  /* ---------------- over the canal ---------------- */
  out.push({ id: 'west:foot', west: true, x: -60, z: 0, reach: 5, solid: [[-59.2, -4.6, 0.45], [-59.9, -4.6, 0.45], [-60.6, -4.6, 0.45]], draw: (k, T2) => {
    k.at(-59.9, 0, -4.6, 0, () => { for (const s of [-1, 1]) k.at(s * 0.62, 0, 0, 0, () => { k.use(tint(F.plank, DOORS[s > 0 ? 3 : 1], { r: 0.6 })); k.box(0, 0.73, 0, 1.24, 0.05, 0.84, 'lrtbfk'); for (const q of [-1, 1]) timber(k, [0.4 * s, 0, q * 0.36], [0.4 * s, 0.7, q * 0.1], 0.05, wood('#a87c4a')); laid(k, s > 0 ? 1 : 2, poor); }); hang(k, 0, 0.765, 0.43, 0, 0.9, 0.38, C.sun, { n: 1, sway: 0.3, bottom: C.cream }); });
    const post = (x, z) => T2.prop([[x, 0, z, x, 3.7, z, 0.1]], () => { timber(k, [x, 0, z], [x, 3.7, z], 0.1, wood('#a87c4a')); }); for (const [x, z] of [[-57.1, -2.5], [-57.1, 2.5], [-62.6, 3.6], [-62.6, -3.4]]) post(x, z);
    const run = (a, b, q) => lineOf(k, a, b, 0.4, (p, i) => { if ((i + q) % 3 === 0) basket(k, p[0], p[1] - 0.47, p[2], 1.05, C.sun); else if ((i + q) % 3 === 1) lamp(k, p[0], p[1] - 0.2, p[2], 1.1, '#ffc768'); else hang(k, p[0], p[1], p[2], Math.atan2(b[0] - a[0], b[2] - a[2]) + E, 0.5, 0.6, i % 2 ? C.leaf : C.cream, { n: 2 }); }, 6); run([-57.1, 3.65, -2.5], [-57.1, 3.65, 2.5], 0); run([-57.1, 3.65, 2.5], [-62.6, 3.65, 3.6], 1); run([-57.1, 3.65, -2.5], [-62.6, 3.65, -3.4], 2);
    rug(k, -59.4, 0.3, E, 1.6, 3.2, [C.sun, C.cream, C.leaf]);
  } });
  void THREE; void patch; return out;
}
