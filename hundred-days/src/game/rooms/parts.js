/** Furniture and fittings for the rooms, written with the city's kit and its one material. */
import * as THREE from 'three';
import { F, tint, Kit } from '../city/kit.js';
import { wall } from '../city/masonry.js';
import { coil } from '../city/props.js';

const PI = Math.PI, EXT = 1.5; // walls, floor and ceiling run on past the corners, for a camera that has stepped outside

/* ---------------------------------------------------------------- things that come and go */

/** Parts of one mesh that can be shown or not: letters on a wall, mugs turned over, sheets on beds. */
export class Parts {
  constructor(space) { this.k = new Kit(); this.k.rng = space.rng; this.k.chunk = 'dyn'; this.k.cast = false; this.k.glow = LAMP; this.o = space.o; this.at = new Map(); this.key = null; }
  add(id, fn) { const k = this.k, a = k.bins.get('dyn')?.ni || 0; k.at(this.o.x, 0, this.o.z, 0, () => fn(k)); this.at.set(id, [a, k.bins.get('dyn').ni]); }
  flush(group, mats) {
    const g = this.k.geometry(this.k.bins.get('dyn')); this.all = g.index.array; for (const [i, [x, y]] of this.at) this.at.set(i, [this.all.length - y, this.all.length - x]); /* the kit lists triangles last to first */ this.mesh = new THREE.Mesh(g, mats.plain);
    this.mesh.name = 'parts'; this.mesh.matrixAutoUpdate = false; this.mesh.receiveShadow = true; this.mesh.visible = false; group.add(this.mesh); this.k = null;
  }
  show(ids) {
    const key = ids.join(); if (key === this.key) return; this.key = key;
    const list = ids.map((i) => this.at.get(i)).filter(Boolean), out = new Uint32Array(list.reduce((s, [a, b]) => s + b - a, 0)); let n = 0;
    for (const [a, b] of list) { out.set(this.all.subarray(a, b), n); n += b - a; }
    this.mesh.geometry.setIndex(new THREE.BufferAttribute(out, 1)); this.mesh.visible = n > 0;
  }
}
export const LAMP = 31; // the light slot every lamp indoors shares: only one room is ever looked at

/* ---------------------------------------------------------------- the shell */

/** Run fn in the frame of an inside wall: x along it, +z into the room. side: 'n' back, 's' front (the door), 'w', 'e'. */
export function onWall(k, side, X, Z, fn) {
  const [x, z, a] = { n: [0, -Z, 0], s: [0, Z, PI], w: [-X, 0, PI / 2], e: [X, 0, -PI / 2] }[side];
  k.with({ chunk: side }, () => k.at(x, 0, z, a, fn));
}
export function floor(k, X, Z, fin = F.plank, c = '#6b4a34') {
  k.with({ chunk: 'mid', cast: false }, () => { k.use(fin, c); const x = X + EXT, z = Z + EXT; k.quad([-x, 0, z], [x, 0, z], [x, 0, -z], [-x, 0, -z], [[-x, -z], [x, -z], [x, z], [-x, z]].map(([a, b]) => [b, a])); });
}
export function ceiling(k, X, Z, y, c = '#a8946e') { k.with({ chunk: 'top', cast: false }, () => { k.use(F.plaster, c); const x = X + EXT, z = Z + EXT; k.quad([-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z], [[-x, -z], [x, -z], [x, z], [-x, z]]); }); }
/** A plastered wall over boarding, with holes; half its length L. */
export function plaster(k, L, h, holes, { c = '#c2ad86', dado = 1.05, dadoC = '#33564a', cap = F.darkwood, fin = F.plaster } = {}) {
  k.with({ cast: false }, () => {
    k.use(tint(fin, c)); wall(k, -L - EXT, 0, L + EXT, h, holes);
    if (!dado) return;
    const wood = tint(F.wood, dadoC, { r: 0.55 }), gaps = holes.filter((o) => o.y < dado).map((o) => [o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, o.y]).sort((a, b) => a[0] - b[0]);
    const runs = []; let x = -L - EXT; for (const [a, b] of gaps) { runs.push([x, a, dado]); x = b; } runs.push([x, L + EXT, dado]); for (const [a, b, y] of gaps) if (y > 0.3) runs.push([a, b, y - 0.1]);
    for (const [a, b, H] of runs) {
      const w = b - a; if (w < 0.05) continue; k.use(wood); k.box((a + b) / 2, H / 2, 0.012, w, H, 0.024, 'ftlr');
      const n = Math.max(1, Math.round(w / 0.62)); for (let i = 0; i <= n; i++) k.fbox(a + (w * i) / n, H / 2, 0.032, 0.075, H, 0.03, 0.008); k.fbox((a + b) / 2, H - 0.05, 0.035, w, 0.1, 0.035, 0.008);
      k.fbox((a + b) / 2, 0.08, 0.04, w, 0.16, 0.05, 0.012); if (H === dado) { k.use(cap); k.fbox((a + b) / 2, H + 0.02, 0.05, w, 0.05, 0.09, 0.012); }
    }
  });
}
export function beams(k, X, Z, y, n, { c = '#4a3627', w = 0.2, h = 0.24, along = 'x' } = {}) {
  k.with({ chunk: 'top', cast: false }, () => { k.use(tint(F.wood, c, { r: 0.8 })); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * 2; if (along === 'x') k.rbox(0, y - h / 2, t * Z, (X + EXT) * 2, h, w, 0.025, true); else k.rbox(t * X, y - h / 2, 0, w, h, (Z + EXT) * 2, 0.025, true); } });
}
/** The inside of an outside door: a frame, and a short dark lobby behind it. The leaf is the room's own. */
export function lobby(k, h = 2.35, c = '#4b3122') {
  k.with({ cast: false }, () => {
    const d = 1.5; k.use(tint(F.plaster, '#5d4c3c')); k.quad([-0.55, 0, 0], [-0.55, 0, -d], [-0.55, h, -d], [-0.55, h, 0]); k.quad([0.55, 0, -d], [0.55, 0, 0], [0.55, h, 0], [0.55, h, -d]); k.quad([-0.55, h, -d], [0.55, h, -d], [0.55, h, 0], [-0.55, h, 0]); k.use(F.black); k.quad([-0.55, 0, -d], [0.55, 0, -d], [0.55, h, -d], [-0.55, h, -d]);
    k.use(tint(F.wood, c)); for (const s of [-1, 1]) k.rbox(s * 0.62, h / 2 + 0.05, 0.03, 0.15, h + 0.1, 0.14, 0.018); k.rbox(0, h + 0.09, 0.03, 1.5, 0.2, 0.17, 0.02, true);
    k.use(F.cloth, '#5b4a39'); k.box(0, 0.008, 0.45, 0.9, 0.016, 0.5, 'lrtf');
  });
}
/** Frame and bars round a pane seen from inside; the glass itself is the View's. */
export function windowFrame(k, x, y, w, h, [nc, nr], c = '#e0d5bd', { sill = 0.24, d = 0.2, curtain = null } = {}) {
  k.with({ cast: false }, () => {
    k.use(tint(F.paint, c, { r: 0.6 })); const z = -d + 0.03; for (const s of [-1, 1]) { k.box(x + s * (w / 2 - 0.03), y + h / 2, z, 0.06, h, 0.06, 'lrf'); k.box(x, y + h / 2 + s * (h / 2 - 0.03), z, w, 0.06, 0.06, 'tbf'); }
    for (let i = 1; i < nc; i++) k.box(x - w / 2 + (w * i) / nc, y + h / 2, z, 0.032, h, 0.045, 'lrf'); for (let j = 1; j < nr; j++) k.box(x, y + (h * j) / nr, z - 0.004, w, 0.032, 0.04, 'tbf');
    for (const s of [-1, 1]) k.fbox(x + s * (w / 2 + 0.06), y + h / 2, 0.02, 0.12, h + 0.24, 0.05, 0.012); k.fbox(x, y + h + 0.07, 0.025, w + 0.28, 0.14, 0.06, 0.012); k.rbox(x, y - 0.03, sill / 2 - 0.05, w + 0.3, 0.06, sill + 0.1, 0.014, true);
    if (curtain) for (const s of [-1, 1]) { k.use(F.cloth, curtain); for (let i = 0; i < 4; i++) { const cx = x + s * (w / 2 + 0.14 - i * 0.075), r = 0.045; k.at(cx, y - 0.18, 0.1 + (i % 2) * 0.03, 0, () => k.lathe([[r * 1.25, 0], [r, h * 0.45], [r * 0.85, h * 0.6], [r, h + 0.3]], 7)); } }
    if (curtain) { k.use(F.brass); k.tube([[x - w / 2 - 0.3, y + h + 0.13, 0.12], [x + w / 2 + 0.3, y + h + 0.13, 0.12]], 0.014, 6); for (const s of [-1, 1]) k.ball(x + s * (w / 2 + 0.3), y + h + 0.13, 0.12, 0.03, 7); }
  });
}

/* ---------------------------------------------------------------- light and fire */

/** Oil lamp under an enamel shade, on a chain from the ceiling. y: the flame. */
export function hanging(k, x, y, z, top, { c = '#2f5148', s = 1 } = {}) {
  k.with({ cast: false, chunk: 'top' }, () => k.at(x, y, z, 0, () => {
    k.use(F.iron); k.tube([[0, 0.3 * s, 0], [0, top - y, 0]], 0.012, 5); k.use(tint(F.paint, c, { r: 0.35 })); k.lathe([[0.04, 0.3], [0.07, 0.27], [0.12, 0.2], [0.27, 0.1], [0.28, 0.085]].reverse().map(([a, b]) => [a * s, b * s]), 18); k.use(tint(F.paint, '#efe3c6', { r: 0.5 })); k.with({ lit: 120 }, () => k.lathe([[0.03, 0.2], [0.11, 0.18], [0.265, 0.085]].map(([a, b]) => [a * s, b * s]), 18));
    k.use(F.brass); k.lathe([[0.02, -0.12], [0.07, -0.11], [0.075, -0.07], [0.03, -0.05]].map(([a, b]) => [a * s, b * s]), 12); k.use(tint(F.paint, '#ffe2ae', { r: 0.4 })); k.with({ lit: 255 }, () => k.lathe([[0.02, -0.05], [0.055, 0.0], [0.045, 0.08], [0.02, 0.16]].map(([a, b]) => [a * s, b * s]), 10));
  }));
}
/** Candle in a saucer. */
export function candle(k, x, y, z, h = 0.11) { k.at(x, y, z, 0, () => { k.use(F.oldbrass); k.lathe([[0.06, 0], [0.065, 0.012], [0.02, 0.014], [0.018, 0.03]], 10); k.use(tint(F.paint, '#f1e7cf', { r: 0.5 })); k.lathe([[0.016, 0.02], [0.015, h], [0, h]], 8); k.use(tint(F.paint, '#ffd08a', { r: 0.4 })); k.with({ lit: 255, cast: false }, () => k.lathe([[0.002, h], [0.011, h + 0.02], [0.007, h + 0.042], [0, h + 0.062]], 6)); }); }
/** A stone fireplace with its breast, standing D out from the wall it is on. Opening w x h. */
export function hearth(k, w = 1.25, h = 1.0, top = 3.1, { D = 0.62, W = 2.3, breast = tint(F.brick, '#8f5a47') } = {}) {
  k.with({ cast: false }, () => {
    const s = (W - w) / 2; k.use(F.rubble); for (const q of [-1, 1]) k.box(q * (w / 2 + s / 2), (h + 0.35) / 2, D / 2, s, h + 0.35, D, 'lrf'); k.box(0, h + 0.175, D / 2, w, 0.35, D, 'fb');
    k.use(tint(F.brick, '#3b2a24', { r: 0.95 })); k.quad([-w / 2, 0, 0.05], [w / 2, 0, 0.05], [w / 2, h, 0.05], [-w / 2, h, 0.05]); k.quad([-w / 2, 0, D], [-w / 2, 0, 0.05], [-w / 2, h, 0.05], [-w / 2, h, D]); k.quad([w / 2, 0, 0.05], [w / 2, 0, D], [w / 2, h, D], [w / 2, h, 0.05]);
    k.use(F.slab); k.rbox(0, 0.04, D / 2 + 0.22, W + 0.1, 0.08, D + 0.45, 0.02); k.extrude([[-0.13, h - 0.02], [0.13, h - 0.02], [0.19, h + 0.3], [-0.19, h + 0.3]], D - 0.02, D + 0.05, { back: false });
    k.use(tint(F.wood, '#54402f')); k.rbox(0, h + 0.42, D / 2 + 0.06, W + 0.3, 0.13, D + 0.2, 0.025, true); for (const q of [-1, 1]) k.at(q * (W / 2 - 0.2), h + 0.36, D, PI / 2, () => k.extrude([[0, 0], [0, -0.3], [-0.06, -0.24], [-0.14, -0.06], [-0.14, 0]], -0.06, 0.06));
    k.use(breast); k.box(0, (h + 0.48 + top) / 2, D * 0.42, W * 0.86, top - h - 0.48, D * 0.84, 'lrf');
    k.use(F.iron); for (const q of [-0.32, 0.32]) { k.tube([[q, 0.1, 0.12], [q, 0.17, 0.2], [q, 0.17, D - 0.12]], 0.018, 6); k.tube([[q, 0.08, D - 0.12], [q, 0.36, D - 0.1]], 0.02, 6); k.use(F.brass); k.ball(q, 0.4, D - 0.1, 0.042, 9); k.use(F.iron); }
  });
}
/** Logs over embers, for a hearth in the same frame. */
export function logs(k, D = 0.62) {
  k.use(tint(F.wood, '#3a2a20', { r: 0.95 })); for (const [y, z, a, r] of [[0.23, 0.2, 0.06, 0.07], [0.23, 0.36, -0.08, 0.075], [0.35, 0.28, 0.14, 0.06]]) k.at(0, y, z, a, () => k.tube([[-0.38, 0, 0], [0.38, 0, 0]], r, 8, { caps: true }));
  k.with({ lit: 200, cast: false }, () => { k.use(tint(F.paint, '#e0582a', { r: 0.9 })); for (let i = 0; i < 16; i++) k.at(k.rng.range(-0.34, 0.34), 0.11 + k.rng.next() * 0.03, k.rng.range(0.14, D - 0.2), k.rng.next() * 6, () => k.rbox(0, 0, 0, 0.07, 0.045, 0.06, 0.015)); });
}
/** Round iron stove with a pipe. Door toward +z. */
export function ironStove(k, top, { s = 1, lit = true, bend = -0.4 } = {}) {
  k.use(tint(F.iron, '#38342f')); k.at(0, 0, 0, 0, () => { for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; k.tube([[Math.cos(a) * 0.2, 0.18, Math.sin(a) * 0.2], [Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28]], 0.024, 6); } k.lathe([[0.2, 0.15], [0.29, 0.2], [0.31, 0.45], [0.29, 0.72], [0.33, 0.75], [0.33, 0.79], [0, 0.8]], 18); k.rbox(0, 0.45, 0.29, 0.26, 0.26, 0.07, 0.02, true); k.use(F.brass); k.lathe([[0.315, 0.3], [0.322, 0.315], [0.315, 0.33]], 18); k.ball(0.1, 0.46, 0.34, 0.02, 7); }, 0, 0, s);
  k.with({ lit: lit ? 255 : 0, cast: false }, () => { k.use(lit ? tint(F.paint, '#ff8a3c') : F.black); for (let i = 0; i < 4; i++) k.box((-0.075 + i * 0.05) * s, 0.45 * s, 0.327 * s, 0.022 * s, 0.13 * s, 0.006, 'f'); });
  k.use(F.iron); k.with({ cast: false }, () => k.tube([[0, 0.78 * s, -0.08], [0, top - 0.55, -0.08], [0, top - 0.35, -0.12], [0, top - 0.3, bend]], 0.065 * s, 10, { smooth: 2 }));
}
export function kettle(k, x, y, z, s = 1, c = '#b06a45') { k.at(x, y, z, 0.6, () => { k.use(tint(F.copper, c)); k.lathe([[0.09, 0], [0.115, 0.03], [0.11, 0.11], [0.05, 0.15], [0.03, 0.155], [0.03, 0.17], [0, 0.18]], 16); k.tube([[0.1, 0.06, 0], [0.16, 0.1, 0], [0.18, 0.15, 0]], [0.022, 0.016, 0.012], 7, { smooth: 2 }); k.use(F.darkwood); k.tube([[-0.07, 0.14, 0], [-0.07, 0.23, 0], [0.06, 0.23, 0], [0.06, 0.14, 0]], 0.011, 6, { smooth: 3 }); }, 0, 0, s); }

/* ---------------------------------------------------------------- tables and chairs */

export function roundTable(k, r = 0.45, c = '#7f5636') { k.use(tint(F.wood, c)); k.lathe([[r - 0.02, 0.715], [r, 0.73], [r, 0.755], [r - 0.015, 0.77], [0, 0.77]], 26); k.use(tint(F.wood, '#54402f')); k.lathe([[0.05, 0.1], [0.075, 0.25], [0.045, 0.4], [0.08, 0.58], [0.05, 0.64], [0.2, 0.715]], 14); for (let i = 0; i < 3; i++) k.at(0, 0, 0, i * 2.094 + 0.4, () => k.tube([[0.03, 0.17, 0], [0.18, 0.12, 0], [0.31, 0.02, 0]], [0.036, 0.03, 0.026], 7, { smooth: 3 })); }
/** Chairs that never matched. Facing +z, seat at 0.46. */
export function chair(k, style, c = '#7a5033') {
  const w = tint(F.wood, c); k.use(w); const leg = (x, z, h, sp = 0.03) => k.tube([[x, h, z], [x * (1 + sp / Math.abs(x || 1)), 0, z + Math.sign(z) * sp]], [0.019, 0.015], 6);
  if (style === 'stool') { k.lathe([[0.17, 0.425], [0.185, 0.44], [0.175, 0.46], [0, 0.455]], 16); for (let i = 0; i < 3; i++) { const a = i * 2.1; k.tube([[Math.cos(a) * 0.1, 0.43, Math.sin(a) * 0.1], [Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19]], 0.018, 6); } return; }
  for (const x of [-0.17, 0.17]) { leg(x, 0.17, 0.44); if (style !== 'round') leg(x, -0.18, 0.44); }
  if (style === 'round') { // a bent hoop back
    k.lathe([[0.2, 0.42], [0.215, 0.44], [0.2, 0.465], [0, 0.46]], 18); for (const x of [-0.16, 0.16]) leg(x, -0.15, 0.43); k.tube([[-0.19, 0.44, -0.12], [-0.2, 0.7, -0.2], [-0.12, 0.92, -0.25], [0.12, 0.92, -0.25], [0.2, 0.7, -0.2], [0.19, 0.44, -0.12]], 0.015, 7, { smooth: 4 }); for (const x of [-0.09, 0, 0.09]) k.tube([[x, 0.45, -0.17], [x * 1.1, 0.92 - Math.abs(x) * 0.3, -0.25]], 0.008, 5);
  } else if (style === 'arm') { // a grand one, down on its luck
    k.use(tint(F.cloth, '#6d3038', { r: 0.8 })); k.rbox(0, 0.42, 0, 0.5, 0.1, 0.46, 0.035); k.at(0, 0.8, -0.23, 0, () => k.rbox(0, 0, 0, 0.44, 0.62, 0.08, 0.035, true), -0.12); k.use(w); for (const s of [-1, 1]) { k.tube([[s * 0.26, 0.4, 0.2], [s * 0.27, 0.62, 0.2], [s * 0.27, 0.66, 0.08], [s * 0.26, 0.67, -0.2]], 0.02, 7, { smooth: 2 }); k.tube([[s * 0.24, 0.36, -0.2], [s * 0.24, 1.14, -0.31]], 0.022, 6); } k.tube([[-0.24, 1.12, -0.3], [0, 1.2, -0.32], [0.24, 1.12, -0.3]], 0.024, 7, { smooth: 3 });
  } else { // ladder back, rush seat
    k.use(tint(F.cloth, '#a98a55')); k.rbox(0, 0.445, 0, 0.4, 0.035, 0.38, 0.014); k.use(w); for (const x of [-0.17, 0.17]) k.tube([[x, 0.42, -0.19], [x, 0.98, -0.25]], [0.019, 0.014], 6); for (const [y, z] of [[0.62, -0.212], [0.76, -0.227], [0.9, -0.241]]) k.rbox(0, y, z, 0.34, 0.055, 0.014, 0.006, true); for (const z of [0.17, -0.18]) k.tube([[-0.18, 0.2, z], [0.18, 0.2, z]], 0.01, 5);
  }
}
/** High-backed settle, w wide, facing +z; cushions of old leather. */
export function settle(k, w = 1.5, { c = '#33564a', cushion = '#6d2f2f', h = 1.28 } = {}) {
  const g = tint(F.wood, c, { r: 0.5 }); k.use(g); k.rbox(0, 0.2, 0, w, 0.4, 0.44, 0.015); k.at(0, 0.84, -0.27, 0, () => { k.rbox(0, 0, 0, w, h - 0.4, 0.05, 0.012); const n = Math.round(w / 0.5); for (let i = 0; i < n; i++) k.fbox(-w / 2 + (w * (i + 0.5)) / n, 0, 0.035, w / n - 0.09, h - 0.62, 0.02, 0.012); }, -0.06); k.use(F.darkwood); k.rbox(0, h + 0.02, -0.3, w + 0.04, 0.06, 0.11, 0.018, true);
  k.use(tint(F.cloth, cushion, { r: 0.62 })); const n = Math.round(w / 0.75); for (let i = 0; i < n; i++) { k.rbox(-w / 2 + (w * (i + 0.5)) / n, 0.43, 0.02, w / n - 0.02, 0.07, 0.42, 0.028); k.at(-w / 2 + (w * (i + 0.5)) / n, 0.72, -0.225, 0, () => k.rbox(0, 0, 0, w / n - 0.03, 0.42, 0.06, 0.028, true), -0.08); }
}
export function plankTable(k, w, d, c = '#7f5636') { k.use(tint(F.wood, c)); k.rbox(0, 0.745, 0, w, 0.05, d, 0.014, true); k.use(tint(F.wood, '#54402f')); for (const s of [-1, 1]) { k.rbox(s * (w / 2 - 0.2), 0.37, 0, 0.07, 0.7, d * 0.5, 0.015); k.rbox(s * (w / 2 - 0.2), 0.035, 0, 0.1, 0.07, d * 0.86, 0.02); } k.rbox(0, 0.2, 0, w - 0.4, 0.07, 0.045, 0.012, true); }

/** A worn carpet with a border, fringed at the ends. */
export function rug(k, x, z, w, d, a, [c, edge, mid], y = 0) {
  k.with({ cast: false, chunk: 'mid' }, () => k.at(x, y + 0.004, z, a, () => {
    const lay = (W, D, h, q) => { k.use(tint(F.cloth, q, { r: 1 })); k.quad([-W / 2, h, D / 2], [W / 2, h, D / 2], [W / 2, h, -D / 2], [-W / 2, h, -D / 2]); };
    lay(w, d, 0.004, c); lay(w - 0.16, d - 0.16, 0.007, edge); lay(w - 0.26, d - 0.26, 0.010, c); if (w > 1.5) { lay(w * 0.5, d * 0.5, 0.013, edge); lay(w * 0.5 - 0.08, d * 0.5 - 0.08, 0.016, mid); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.at(s * w * 0.36, 0.014, (i - 2) * d * 0.15, PI / 4, () => k.quad([-0.07, 0, 0.07], [0.07, 0, 0.07], [0.07, 0, -0.07], [-0.07, 0, -0.07])); }
    k.use(F.pale); const n = Math.round((w > d ? d : w) / 0.09), L = w > d; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * (L ? d : w); if (L) k.box(s * (w / 2 + 0.03), 0.004, t, 0.07, 0.004, 0.02, 't'); else k.box(t, 0.004, s * (d / 2 + 0.03), 0.02, 0.004, 0.07, 't'); }
  }));
}

/* ---------------------------------------------------------------- small things */

export function mug(k, x, y, z, { over = false, c = null, a = 0, s = 1 } = {}) { k.use(c ? tint(F.paint, c, { r: 0.35 }) : tint(F.steel, '#8d8f8c')); k.at(x, y + (over ? 0.105 * s : 0), z, a, () => { k.lathe([[0.04, 0], [0.037, 0.1], [0.043, 0.105], [0.035, 0.1], [0.033, 0.02], [0, 0.02]], 10); k.tube([[0.038, 0.085, 0], [0.074, 0.075, 0], [0.071, 0.03, 0], [0.038, 0.02, 0]], 0.007, 5, { smooth: 2 }); }, over ? PI : 0, 0, s); }
export function flask(k, x, y, z, h, c, r = 0.035, label = true) { k.at(x, y, z, 0, () => { k.use(tint(F.paint, c, { r: 0.12 })); k.with({ lit: 26 }, () => k.lathe([[r, 0], [r * 1.05, 0.015], [r * 1.05, h * 0.55], [r * 0.4, h * 0.72], [r * 0.4, h * 0.94]], 9)); k.use(F.pale); k.lathe([[r * 0.34, h * 0.92], [r * 0.34, h], [0, h]], 6); if (label) { k.use(tint(F.paint, '#efe6d0', { r: 0.9 })); k.lathe([[r * 1.09, h * 0.16], [r * 1.09, h * 0.42]], 5, { a0: 0.5, a1: 2.6 }); } }); }
export function plate(k, x, y, z, r = 0.1, c = '#d9d0bc') { k.use(tint(F.paint, c, { r: 0.3 })); k.at(x, y, z, 0, () => k.lathe([[r * 0.55, 0.004], [r, 0.018], [r * 0.96, 0.02], [r * 0.55, 0.01], [0, 0.01]], 16)); }
export function book(k, x, y, z, a, [w, h, d], c) { k.at(x, y, z, a, () => { k.use(tint(F.cloth, c, { r: 0.75 })); k.rbox(0, h / 2, 0, w, h, d, 0.004, true); k.use(tint(F.paint, '#e4d9bd', { r: 0.95 })); k.box(0.004, h / 2, 0.004, w - 0.002, h * 0.76, d - 0.002, 'rf'); }); }
/** A sheet with writing on it, flat against a wall (+z). */
export function letter(k, x, y, z, w, a, c = '#e9dcbf', { lines = 5, pin = '#8c3b2a', h = w * 1.3 } = {}) {
  k.at(x, y, z, 0, () => { k.use(tint(F.paint, c, { r: 0.95 })); k.card(0, 0, 0, w, h); k.use(tint(F.paint, '#4a3a30', { r: 1 })); for (let i = 0; i < lines; i++) { const L = w * (i === lines - 1 ? 0.4 : 0.62 + 0.14 * ((i * 7) % 3) / 2); k.card(-w * 0.39 + L / 2, h * (0.32 - i * 0.62 / lines), 0.002, L, h * 0.022); } if (pin) { k.use(tint(F.paint, pin, { r: 0.3 })); k.ball(0, h * 0.44, 0.006, 0.009, 7); } }, 0, a);
}
/** Porcelain arm (hand down) or leg, hanging from its joint at the origin. */
export function limb(k, kind, s = 1) {
  k.at(0, 0, 0, 0, () => {
    k.use(F.brass); k.ball(0, 0, 0, 0.042, 9); k.use(F.porcelain);
    if (kind === 'arm') { k.lathe([[0.03, -0.29], [0.045, -0.2], [0.05, -0.08], [0.035, -0.03]], 11); k.use(F.brass); k.ball(0, -0.32, 0, 0.034, 9); k.use(F.porcelain); k.lathe([[0.022, -0.58], [0.036, -0.46], [0.04, -0.38], [0.028, -0.34]], 11); k.use(F.brass); k.ball(0, -0.6, 0, 0.022, 7); k.use(F.porcelain); k.rbox(0, -0.655, 0, 0.065, 0.075, 0.028, 0.01, true); for (let i = 0; i < 4; i++) k.tube([[-0.024 + i * 0.016, -0.69, 0], [-0.026 + i * 0.017, -0.76 - (i === 1 || i === 2 ? 0.012 : 0), 0.012]], [0.0085, 0.006], 5, { caps: true }); }
    else { k.lathe([[0.046, -0.36], [0.068, -0.2], [0.07, -0.09], [0.04, -0.03]], 12); k.use(F.brass); k.ball(0, -0.4, 0, 0.045, 10); k.use(F.porcelain); k.lathe([[0.03, -0.77], [0.055, -0.58], [0.055, -0.49], [0.038, -0.43]], 12); k.use(F.brass); k.ball(0, -0.79, 0, 0.03, 8); k.use(F.porcelain); k.at(0, -0.835, 0.05, 0, () => k.rbox(0, 0, 0, 0.075, 0.06, 0.2, 0.025, true)); }
  }, 0, 0, s);
}
export { coil };
