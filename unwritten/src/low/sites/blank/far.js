// The Blank from across the country: a pale sheet on the brown land, the dark round of the ring on it, the drawings as
// a few strokes each. Two meshes. Hidden while the place itself shows.

import * as THREE from 'three';
import { clamp01, smoothstep, lerp } from '../../../core/math.js';
import { lineZ } from '../../plan.js';
import { PATCH, LEVEL, COLS, colX, COL_H, STAIR, HOUSE, HILL_OUT, ISLE, sdGap } from './plan.js';
import { figure, figureStone } from './figure.js';
import { Strokes, Wash, washMaterial, strokeMaterial, drawingUniforms, INK, PENCIL, PAPER, SHADE } from './drawing.js';

export function farPage(site, group) {
  const W = new Wash(), K = new Strokes(3), y0 = LEVEL, nx = 26, nz = 24, base = 0;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = lerp(PATCH.x0 + 5, PATCH.x1 - 5, i / nx), z = lerp(lineZ(x) - 0.5, PATCH.z0 + 4.5, j / nz), g = 1 - smoothstep(-1.5, 1.8, sdGap(x, z));
    W.vert(x, y0 + 0.1, z, 0, 1, 0, [lerp(0.90, 0.5, g), lerp(0.875, 0.45, g), lerp(0.81, 0.38, g)], 3);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i; W.i.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  for (const c of COLS.slice(0, 4)) for (const s of [-1, 1]) { const x = colX(c.z) + s * c.half; W.box(x, c.z, 0.42, 0.42, 0, y0, y0 + COL_H * clamp01(c.fin), PAPER, 3); K.line([x, y0, c.z], [x, y0 + COL_H, c.z], PENCIL, 0.06, { over: 0.5 }); }
  { const z = COLS[0].z, x = colX(z); W.box(x - 0.9, z, 3.4, 0.46, 0, y0 + COL_H, y0 + COL_H + 1.4, [0.7, 0.42, 0.3], 3); }
  { const S = STAIR, dx = Math.sin(S.yaw), dz = Math.cos(S.yaw); for (let k = 0; k < 5; k++) { const v = (k + 0.5) * S.drawn * S.going / 5, h = (k + 1) * S.drawn * S.rise / 5; W.box(S.x + dx * v, S.z + dz * v, S.hw, S.drawn * S.going / 10, S.yaw, y0, y0 + h, SHADE, 3); } const e = S.drawn * S.going + S.gap + S.pad; W.box(S.x + dx * e, S.z + dz * e, S.pad, S.pad, S.yaw, y0 + S.drawn * S.rise - 0.45, y0 + S.drawn * S.rise, PAPER, 3); W.box(S.x + dx * e, S.z + dz * e, 1, 1, S.yaw, y0 + 2, y0 + S.drawn * S.rise - 0.45, PAPER, 3); }
  { const H = HOUSE, nx1 = Math.sin(H.yaw), nz1 = Math.cos(H.yaw); W.box(H.x, H.z, H.hw * 0.9, 0.2, H.yaw, y0, y0 + H.h, PAPER, 3); const P = (u, v, w) => [H.x + nz1 * u - nx1 * w, y0 + v, H.z - nx1 * u - nz1 * w];
    for (const w of [0, H.depth]) for (const [a, b, c, d] of [[-1, 0, -1, 1], [1, 0, 1, 1], [-1, 1, 1, 1]]) K.line(P(a * H.hw, b * H.h, w), P(c * H.hw, d * H.h, w), INK, 0.06, { over: 0.8 }); for (const u of [-1, 1]) { K.line(P(u * H.hw, H.h, 0), P(u * H.hw, H.h, H.depth), PENCIL, 0.05); K.line(P(u * H.hw, H.h, H.depth / 2), P(0, H.h + 2.6, H.depth / 2), PENCIL, 0.05); } }
  { const H = HILL_OUT; for (const a of [0.95, 0.2, 1.75]) { const P = []; for (let i = 0; i <= 14; i++) { const u = -1 + 2 * i / 14; P.push([H.x + Math.cos(a) * u * H.rx + (1 - u * u) * 1.6, y0 + (1 - u * u) * H.h, H.z + Math.sin(a) * u * H.rz]); } K.path(P, INK, 0.09, 0.9); } }
  const U = site.farU = drawingUniforms(site.world, site.game ? site.game.sunDir : new THREE.Vector3(0, 1, 0)); U.uPx.value = 0.0021;
  const w = new THREE.Mesh(W.geometry(), washMaterial(U)); w.name = 'blank-far'; w.receiveShadow = false; const k = new THREE.Mesh(K.geometry(), strokeMaterial(U)); k.name = 'blank-far-ink'; k.renderOrder = 2; group.add(w, k);
}

/** Once it is finished it is there from everywhere. */
export function farFigure(site) { const m = new THREE.Mesh(figure(site.world.strata, ISLE.x, LEVEL, ISLE.z, 0, 0.42), figureStone(site.world, true)); m.name = 'blank-far-figure'; site.far.add(m); return m; }
