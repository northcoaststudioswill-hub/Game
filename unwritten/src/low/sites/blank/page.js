// The page itself: the sheet, what is ruled on it, and what has been rubbed out of it.
//
// The sheet is paper-coloured ground: one mesh, big flat pieces where the page is level and a skin over the land where
// it runs out at the edges. Its shader draws what was ruled before anything else was: a fan of lines to one vanishing
// point behind the far middle, crossed by lines that crowd toward it, a double margin round the sheet, the island
// squared up in cells for a figure to be enlarged on.
//
// Over that is the paper's own surface: the mould's lines, the sheets it was joined from and the pins that held them,
// what kneeling and leaning on it did (wear.js), and the country's own colours, tried in washes along its margin. Its
// edge where it meets the cliffs is a sheet's edge: torn thin, lifting between the stones that hold it down.
//
// What is rubbed out is really out: the sheet is what he stands on (Sheet, a walkable shape), and it is cut, its cut edge
// hatched dark and fading to nothing on the way down. The rub and the ring are always out; the island's cells go out
// and come back while the Draft that keeps it corrects them (rub, mend). `last` is where he last stood safely: a fall
// puts him back there, on the near side, and that is all it does.

import * as THREE from 'three';
import { clamp01, noise2, smoothstep } from '../../../core/math.js';
import { PATCH, LEVEL, DEEP, HANG, ISLE, CELL, VP, F, isCell, cellPos, inPage, rim, weights } from './plan.js';
import { CylinderShape } from '../../../physics/colliders.js';
import { HATCH } from './drawing.js';
import { wear, WT, WX, WZ } from './wear.js';

const N = ISLE.n * 2 + 1, { x0: X0, z0: Z0, st: ST, nx: NX, nz: NZ } = PATCH;
/** The sheet as he stands on it: everywhere it is flat and not rubbed out. Nothing to walk into; the camera keeps above it. */
class Sheet extends CylinderShape {
  constructor(page) { super({ x: X0 + (NX - 1) * ST / 2, z: Z0 + (NZ - 1) * ST / 2, r: Math.hypot(NX - 1, NZ - 1) * ST / 2, y0: LEVEL - 0.6, y1: LEVEL, solid: false, climbable: false, tag: 'blank-page' }); this.page = page; }
  sd(x, z) { return this.page.flat(x, z) ? -(this.page.foot(x, z) + HANG) : 1; }
}
const RATE = 1.9;                       // a cell goes out, or comes back, in about half a second

export class Page {
  constructor(site) {
    this.site = site; this.low = site.low; this.cells = [];
    for (let j = -ISLE.n; j <= ISLE.n; j++) for (let i = -ISLE.n; i <= ISLE.n; i++) this.cells.push({ i, j, on: isCell(i, j), want: 0, gap: 0, down: false, warn: 0, warnTo: 0, mark: 0 });
    this.data = new Uint8Array(N * N * 4); this.last = new THREE.Vector3(); this.hasLast = false; this.shut = 0; this.shutTo = 0; this.falls = 0; this._dirty = true;
  }
  cell(i, j) { return Math.abs(i) > ISLE.n || Math.abs(j) > ISLE.n ? null : this.cells[(j + ISLE.n) * N + i + ISLE.n]; }

  *build(group, U) {
    this.low.land.ensure(); this.low.world.collision.add(this.shape = new Sheet(this));
    const G = this.low.land.patches.find((p) => p.id === 'blank-page').G;
    // ---- the masks the sheet is cut and lined by: metres from what is rubbed out (open, shut), metres in from the edge
    const M = new Uint8Array(NX * NZ * 4), enc = (d) => Math.round(clamp01((d + 3) / 6) * 255), PG = new Float32Array(NX * NZ);
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) { const o = j * NX + i, p = inPage(X0 + i * ST, Z0 + j * ST), e = Math.min(p.s, p.o); PG[o] = e; M[o * 4] = enc(F.gap[o]); M[o * 4 + 1] = enc(F.shut[o]); M[o * 4 + 2] = enc(e); M[o * 4 + 3] = 255; }
      if (j % 12 === 11) yield;
    }
    const tex = (d, w, h, f) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = f; t.needsUpdate = true; return t; };
    this.mask = tex(M, NX, NZ, THREE.LinearFilter); this.cellTex = tex(this.data, N, N, THREE.NearestFilter);
    this.U = { uNoise: U.uNoise, uMask: { value: this.mask }, uCells: { value: this.cellTex }, uShut: { value: 0 }, uBoil: U.uBoil, uGust: U.uGust, uT: U.uT };
    yield;
    const wr = tex(yield* wear(), WX, WZ, THREE.LinearFilter); wr.generateMipmaps = true; wr.minFilter = THREE.LinearMipmapLinearFilter; wr.anisotropy = 4; this.U.uWear = { value: wr }; yield;
    // ---- the sheet
    const paper = (o) => PG[o] > -0.9, flat = (o) => F.flat[o] >= 1, gone = (o) => Math.max(F.gap[o], F.gap[o + 1], F.gap[o + NX], F.gap[o + NX + 1]) < -1 && Math.max(F.shut[o], F.shut[o + 1], F.shut[o + NX], F.shut[o + NX + 1]) < -1;
    const kind = new Uint8Array((NX - 1) * (NZ - 1)), pos = [], idx = [];
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const o = j * NX + i; if (!(paper(o) || paper(o + 1) || paper(o + NX) || paper(o + NX + 1)) || gone(o)) continue;
      kind[j * (NX - 1) + i] = flat(o) && flat(o + 1) && flat(o + NX) && flat(o + NX + 1) ? 1 : 2;
    }
    yield;
    const vert = new Map(), V = (i, j) => { const k = j * NX + i; let v = vert.get(k); if (v === undefined) { v = pos.length / 3; pos.push(X0 + i * ST, (F.flat[k] >= 1 ? LEVEL : G.h[k]) + 0.022, Z0 + j * ST); vert.set(k, v); } return v; };
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const k = kind[j * (NX - 1) + i];
      if (k === 2) { const a = V(i, j), b = V(i + 1, j), c = V(i, j + 1), d = V(i + 1, j + 1); if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b); }
      else if (k === 1) {
        let w = 1; while (i + w < NX - 1 && w < 60 && kind[j * (NX - 1) + i + w] === 1) w++;
        let h = 1; scan: while (j + h < NZ - 1 && h < 60) { for (let q = 0; q < w; q++) if (kind[(j + h) * (NX - 1) + i + q] !== 1) break scan; h++; }
        for (let r = 0; r < h; r++) kind.fill(3, (j + r) * (NX - 1) + i, (j + r) * (NX - 1) + i + w);
        const e = 0.012, x0 = X0 + i * ST - e, x1 = X0 + (i + w) * ST + e, z0 = Z0 + j * ST - e, z1 = Z0 + (j + h) * ST + e, v = pos.length / 3, y = LEVEL + 0.022;
        pos.push(x0, y, z0, x1, y, z0, x0, y, z1, x1, y, z1); idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
      }
    }
    yield;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    this.sheet = new THREE.Mesh(g, this._paper()); this.sheet.name = 'blank-page'; this.sheet.receiveShadow = true; group.add(this.sheet);
    yield;
    this.lift = new THREE.Mesh(yield* this._rim(G), this._paper(true)); this.lift.name = 'blank-rim'; this.lift.receiveShadow = this.lift.castShadow = true; group.add(this.lift);
    yield;
    // ---- what is under it: the cut edges, and the pale nothing they go down to
    this.wallMat = this._cut();
    this.walls = new THREE.Mesh(this._edges(F.gap), this.wallMat); this.walls.name = 'blank-edges'; group.add(this.walls);
    yield;
    const w = 88, fl = new THREE.PlaneGeometry(98, w).rotateX(-Math.PI / 2); fl.translate(705.4, LEVEL - DEEP * 0.78, -137);
    this.floor = new THREE.Mesh(fl, this.wallMat); this.floor.name = 'blank-under'; group.add(this.floor);
    // the cells' own cut edges: one plane a side, placed as they go
    const q = new THREE.PlaneGeometry(CELL, DEEP).translate(0, -DEEP / 2, 0);
    this.cuts = new THREE.InstancedMesh(q, this.wallMat, 120); this.cuts.name = 'blank-cuts'; this.cuts.count = 0; this.cuts.frustumCulled = false; group.add(this.cuts);
    this.ready = true;
  }

  /** The sheet's own edge, where it lifts: four rows round it, the outer two curled up and back between the weights. */
  *_rim(G) {
    const R = rim(), W = weights(), pos = [], up = [], idx = [], gy = (x, z) => { const u = Math.min(NX - 1.001, Math.max(0, (x - X0) / ST)), v = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / ST)), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * NX + i, h = (k) => (F.flat[k] >= 1 ? LEVEL : G.h[k]); return (h(o) * (1 - a) + h(o + 1) * a) * (1 - b) + (h(o + NX) * (1 - a) + h(o + NX + 1) * a) * b; };
    R.forEach((q, n) => {
      let d = 9; for (const w of W) d = Math.min(d, Math.abs(w.l - q.l)); const wob = noise2(q.l * 0.9, 3) - 0.5, tear = (noise2(q.l * 2.7, 8) - 0.5) * 0.34, c = smoothstep(0.35, 3.0, d) * (0.45 + 0.75 * noise2(q.l * 0.17, 1)) * smoothstep(0, 4, q.l) * smoothstep(0, 4, R[R.length - 1].l - q.l);
      for (const [i, h, l] of [[1.35, 0.012, 0], [0.8, 0.05, 0.1], [0.32 + tear * 0.4, 0.22, 0.45], [0.05 + tear + 0.2 * c, 0.46 + 0.2 * wob, 1]]) { const x = q.x + q.nx * i, z = q.z + q.nz * i; pos.push(x, Math.max(gy(x, z), l ? gy(q.x + q.nx * 0.8, q.z + q.nz * 0.8) - 0.12 : -1e3) + 0.03 + h * c, z); up.push(l * c, i); }
      if (n) for (let k = 0; k < 3; k++) { const a = n * 4 - 4 + k, b = a + 4; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    });
    yield; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aUp', new THREE.Float32BufferAttribute(up, 2)); g.setIndex(idx); g.computeVertexNormals(); { const N = g.attributes.normal; if (N.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); } } g.computeBoundingSphere(); return g;
  }

  /** The cut edge round everything rubbed out for good: the line where `f` crosses 0, let down. */
  _edges(f) {
    const pos = [], nor = [], idx = [], P = (i, j, k, l) => { const a = f[j * NX + i], b = f[l * NX + k], t = a / (a - b); return [X0 + (i + (k - i) * t) * ST, Z0 + (j + (l - j) * t) * ST]; };
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const o = j * NX + i, a = f[o] > 0, b = f[o + 1] > 0, c = f[o + NX] > 0, d = f[o + NX + 1] > 0; if (a === b && b === c && c === d) continue;
      const X = []; if (a !== b) X.push(P(i, j, i + 1, j)); if (b !== d) X.push(P(i + 1, j, i + 1, j + 1)); if (d !== c) X.push(P(i, j + 1, i + 1, j + 1)); if (c !== a) X.push(P(i, j, i, j + 1));
      for (let q = 0; q + 1 < X.length; q += 2) {
        const [x0, z0] = X[q], [x1, z1] = X[q + 1], gx = f[o + 1] - f[o] + f[o + NX + 1] - f[o + NX], gz = f[o + NX] - f[o] + f[o + NX + 1] - f[o + 1], gl = Math.hypot(gx, gz) || 1, v = pos.length / 3;
        pos.push(x0, LEVEL + 0.02, z0, x1, LEVEL + 0.02, z1, x0, LEVEL - DEEP, z0, x1, LEVEL - DEEP, z1); for (let n = 0; n < 4; n++) nor.push(-gx / gl, 0, -gz / gl);
        idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g;
  }

  // ---------------------------------------------------------------- shading
  _paper(edge = false) {
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: edge ? THREE.DoubleSide : THREE.FrontSide }), f = (v) => v.toFixed(4);
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vPW; ${edge ? 'attribute vec2 aUp; varying vec2 vUp; uniform float uGust, uT;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvPW = position; ${edge ? 'vUp = aUp; transformed.y += aUp.x * (sin(uT * 2.1 + (position.x + position.z) * 0.55) * (0.02 + 0.09 * uGust) + sin(uT * 9.0 + (position.x - position.z) * 1.9) * 0.035 * uGust + 0.12 * uGust);' : ''}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        ${edge ? 'varying vec2 vUp;' : ''} uniform sampler2D uWear; uniform sampler2D uNoise, uMask, uCells; uniform float uShut, uBoil; varying vec3 vPW; ${HATCH}
        // a ruled line where c is whole, w metres wide where c runs k to the metre
        float ruled(float c, float k, float w) { float d = abs(fract(c + 0.5) - 0.5) / k, f = fwidth(c) / k; return (1.0 - smoothstep(w * 0.5, w * 0.5 + f, d)) * min(1.0, w / f) * (1.0 - smoothstep(0.25, 0.8, fwidth(c))); }
        vec4 cellAt(vec2 q) { return texture2D(uCells, (floor(q) + 0.5) / ${f(N)}); }`)
        .replace('#include <color_fragment>', `
        vec2 p = vPW.xz; vec3 n1 = texture2D(uNoise, p * 0.043).rgb, n2 = texture2D(uNoise, p * 0.37).rgb, n3 = texture2D(uNoise, p * 2.3).rgb;
        vec3 mk = texture2D(uMask, (p - vec2(${f(X0)}, ${f(Z0)})) / ${f(ST)} / vec2(${f(NX)}, ${f(NZ)}) + 0.5 / vec2(${f(NX)}, ${f(NZ)})).rgb * 6.0 - 3.0;
        float rag = (n2.r - 0.5) * 0.3 + (n3.g - 0.5) * 0.1, gap = mix(mk.r, mk.g, uShut) + rag * 0.6, edge = mk.b + rag * 0.7 + (n1.g - 0.5) * 0.4;
        ${edge ? 'edge = max(edge, 0.05 + vUp.y);' : ''} if (gap < 0.0 || edge < 0.0) discard;
        // the island's cells: out, or going (a rub that spreads in from one side), or about to
        vec2 q = (p - vec2(${f(ISLE.x)}, ${f(ISLE.z)})) / ${f(CELL)} + ${f(N / 2)}; vec4 ce = vec4(0.0); float cr = 9.0; float isle = length(p - vec2(${f(ISLE.x)}, ${f(ISLE.z)}));
        if (isle < ${f(ISLE.r + 2)}) { ce = cellAt(q); vec2 u = fract(q); cr = min(min(u.x, 1.0 - u.x), min(u.y, 1.0 - u.y)) * ${f(CELL)};
          if (ce.r > 0.996 || ce.r > 0.004 && (u.x * 0.5 + u.y * 0.3 + n2.r * 0.55) < ce.r * 1.45) discard; }
        vec3 col = vec3(0.90, 0.875, 0.81) * (0.95 + 0.1 * n1.r) * (0.965 + 0.07 * n3.r);
        col = mix(col, vec3(0.72, 0.64, 0.52), 0.28 * smoothstep(0.52, 0.72, n1.b) + 0.2 * (1.0 - smoothstep(0.0, 2.2, edge)));       // foxed, and toned at its edges
        // the paper itself: joined from sheets, each its own tone, a lap where they meet and a pin at the corners; the mould's lines
        vec4 wr = texture2D(uWear, (p - vec2(${f(X0)}, ${f(Z0)})) / vec2(${f(WX * WT)}, ${f(WZ * WT)})); float dc = length(vViewPosition);
        vec2 sh = vec2(p.x / 7.6, p.y / 5.4); sh.x += 0.37 * floor(sh.y); vec2 si = floor(sh), sf = fract(sh); float st = fract(sin(dot(si, vec2(12.9, 78.2))) * 437.5);
        col *= 0.955 + 0.075 * st; col = mix(col, col * vec3(0.985, 0.95, 0.88), step(0.72, st) * 0.8);
        vec2 sm2 = vec2(min(sf.x, 1.0 - sf.x) * 7.6, min(sf.y, 1.0 - sf.y) * 5.4); float seam = (sf.y > 0.5 ? smoothstep(0.02 + fwidth(p.y), 0.0, sm2.y) : 0.0) + (sf.x > 0.5 ? smoothstep(0.02 + fwidth(p.x), 0.0, sm2.x) : 0.0);
        col *= 1.0 - 0.17 * min(1.0, seam) * (1.0 - smoothstep(25.0, 70.0, dc)) - 0.05 * (1.0 - smoothstep(0.0, 0.16, min(sf.x > 0.5 ? 9.0 : sm2.x, sf.y > 0.5 ? 9.0 : sm2.y)));
        float nearK = 1.0 - smoothstep(7.0, 22.0, dc), pin = length(sm2 - vec2(0.16)); col = mix(col, vec3(0.36, 0.25, 0.18), nearK * 0.85 * (1.0 - smoothstep(0.018, 0.03, pin)) + nearK * 0.22 * (1.0 - smoothstep(0.02, 0.12, pin)));
        float laid = sin(p.x * 78.0 + n2.g * 2.2) * (1.0 - smoothstep(0.35, 1.3, fwidth(p.x) * 78.0)), tooth = texture2D(uNoise, p * 9.7).g - 0.5;
        col *= 1.0 + 0.034 * laid * (0.5 + n2.r) + tooth * 0.2 * (1.0 - smoothstep(2.0, 9.0, dc)); col *= 1.0 - 0.055 * ruled(p.y * 1.12, 1.12, 0.03) * (1.0 - smoothstep(6.0, 20.0, dc));
        // worked on: gone over and paler, the tooth down; leaned on, and darker with it
        col = mix(col, vec3(0.97, 0.955, 0.91), wr.g * 0.8); col = mix(col, vec3(0.60, 0.50, 0.375), wr.b * (0.5 + 0.45 * n2.b));
        float gr = smoothstep(0.12, 0.75, wr.r + (n3.b - 0.5) * 0.36 + tooth * 0.3) * (0.4 + 0.6 * hStroke((p.x * 0.6 + p.y) * 3.1 + n2.g * 1.4, 0.55)); col = mix(col, vec3(0.36, 0.34, 0.33), gr * 0.62);
        // the country's colours, tried along the margin: bands laid in from the edge, wet edge to dry, each to a pencil line
        float bd = min(min(p.x - ${f(X0 + 5)}, ${f(PATCH.x1 - 5)} - p.x), p.y - ${f(Z0 + 4.5)}) + (n1.r - 0.5) * 2.2 + (n1.b - 0.5) * 1.4, g = 0.0;
        if (bd < 5.2 && p.y < -92.0) { float bk = clamp(bd, 0.0, 5.2) / 0.74, bi = floor(bk), bf = fract(bk), h1 = fract(bi * 0.618 + 0.1), al = (p.x + p.y) * 0.11 + (p.x - p.y) * 0.06 + bi * 2.7, there = smoothstep(0.42, 0.5, texture2D(uNoise, vec2(al * 0.31, bi * 0.137 + 0.31)).r + 0.30 - bd * 0.075);
          vec3 wc = h1 < 0.2 ? vec3(0.79, 0.47, 0.34) : h1 < 0.4 ? vec3(0.86, 0.70, 0.47) : h1 < 0.6 ? vec3(0.50, 0.65, 0.60) : h1 < 0.8 ? vec3(0.87, 0.66, 0.58) : vec3(0.68, 0.36, 0.26);
          float wet = 0.42 + 0.35 * smoothstep(0.72, 0.97, bf) + 0.25 * (n2.r - 0.3), run = smoothstep(0.03, 0.07, bf) * smoothstep(1.0, 0.97, bf);
          col = mix(col, col * wc * 1.16, there * run * wet * (1.0 - 0.62 * smoothstep(0.6, 4.6, bd)) * 1.15); g = max(g, (1.0 - smoothstep(0.02, 0.03 + fwidth(bk) * 0.74, min(bf, 1.0 - bf) * 0.74)) * 0.5 * (1.0 - smoothstep(3.6, 5.2, bd)) * smoothstep(0.0, 0.3, bd)); }
        // ruled before anything was drawn
        vec2 v = p - vec2(${f(VP.x)}, ${f(VP.z)}); float dv = length(v), far = smoothstep(14.0, 40.0, dv);
        g = max(g, ruled(atan(v.x, v.y) * 17.0, 17.0 / dv, 0.03) * far * 0.8);
        float tr = 2100.0 / max(v.y, 1.0); g = max(g, ruled(tr, tr / max(v.y, 1.0), 0.025) * far * 0.6);
        // the margin round the sheet: two lines, and a red tick where the ruling crosses them
        float mg = min(min(p.x - ${f(X0 + 9)}, ${f(X0 + (NX - 1) * ST - 9)} - p.x), p.y - ${f(Z0 + 8.6)});
        g = max(g, (1.0 - smoothstep(0.02, 0.02 + fwidth(mg), abs(mg))) * 0.85); g = max(g, (1.0 - smoothstep(0.012, 0.012 + fwidth(mg), abs(mg - 0.32))) * 0.6);
        // the island, squared up; the cells he should be out of are smudged first, the ones to be walled are pressed in
        float sq = isle < ${f(ISLE.r)} ? (1.0 - smoothstep(0.014, 0.014 + fwidth(cr), cr)) * 0.75 : 0.0; g = max(g, sq);
        g *= 0.62 + 0.5 * n2.b; g *= 1.0 - 0.7 * wr.g;
        float sm = ce.g * smoothstep(0.0, 0.5, cr + (n2.r - 0.5) * 0.7) * (0.55 + 0.45 * hStroke((p.x + p.y) * 1.6 + n2.g * 1.6 + uBoil * 0.37 * step(0.3, ce.g), 0.5));
        col = mix(col, vec3(0.42, 0.385, 0.35), sm * 0.72); g = max(g, ce.g * (1.0 - smoothstep(0.05, 0.08, abs(cr - 0.16))) * 0.8);
        // the lip of what is out: a dark line, and the hatching that runs up to it
        float lip = min(gap, ce.r > 0.004 ? 9.0 : 9.0); vec2 qn = vec2(0.0);
        if (isle < ${f(ISLE.r + 2)}) { vec2 u = fract(q); vec2 dn = min(u, 1.0 - u) * ${f(CELL)}; vec2 sd = sign(u - 0.5);
          if (cellAt(q + vec2(sd.x, 0.0)).r > 0.5) lip = min(lip, dn.x + rag * 0.3); if (cellAt(q + vec2(0.0, sd.y)).r > 0.5) lip = min(lip, dn.y + rag * 0.3); }
        g = max(g, (1.0 - smoothstep(0.035, 0.05 + fwidth(gap), lip)) * 0.95);
        g = max(g, hStroke((p.x - p.y) * 2.3 + n2.b * 0.8, 0.26) * (1.0 - smoothstep(0.1, 0.45 + n2.g * 0.7, lip)) * 0.6);
        col = mix(col, vec3(0.6, 0.55, 0.49), 0.55 * (1.0 - smoothstep(0.0, 1.5, lip)));
        diffuseColor.rgb = mix(col, vec3(0.15, 0.125, 0.105), clamp(g, 0.0, 1.0) * 0.8);`);
    };
    m.customProgramCacheKey = () => 'blank-page' + edge; return m;
  }
  _cut() {
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), f = (v) => v.toFixed(4);
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uNoise = this.U.uNoise;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;').replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vPW = (instanceMatrix * vec4(position, 1.0)).xyz;
        #else
          vPW = position;
        #endif`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uNoise; varying vec3 vPW; ${HATCH}`)
        .replace('#include <color_fragment>', `
        float dn = ${f(LEVEL)} - vPW.y; vec3 n = texture2D(uNoise, vec2(vPW.x + vPW.z, vPW.y) * 0.19).rgb;
        float k = 1.0 - smoothstep(0.2, 4.6 + n.r * 2.0, dn);
        vec3 none = vec3(0.60, 0.555, 0.475), col = mix(none, vec3(0.36, 0.315, 0.27), k * k);
        float g = hStroke((vPW.x + vPW.z) * 4.6 + vPW.y * 0.4 + n.g * 0.25, 0.26) * k; g = max(g, hStroke((vPW.x + vPW.z) * 2.6 + vPW.y * 3.6 + n.b * 0.25, 0.22) * k * k);
        g = max(g, 1.0 - smoothstep(0.03, 0.09, dn));
        diffuseColor.rgb = mix(col, vec3(0.13, 0.11, 0.095), g * 0.7);`);
      // no light reaches it but the sky's: flat from any side
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
    };
    m.customProgramCacheKey = () => 'blank-cut'; return m;
  }

  // ---------------------------------------------------------------- the island's cells
  /** Rubs a cell out (true) or draws it back. A cell coming back takes his weight at once. */
  rub(i, j, out) { const c = this.cell(i, j); if (!c || !c.on) return; c.want = out ? 1 : 0; if (!out && c.down) { c.down = false; this._cutDirty = true; } }
  /** 0..1: how plainly a cell is being smudged before it goes. */
  warn(i, j, k) { const c = this.cell(i, j); if (c && c.on) c.warnTo = k; }
  out(i, j) { const c = this.cell(i, j); return !c || !c.on || c.want > 0 || c.down; }
  whole(now = false) { for (const c of this.cells) { c.warnTo = 0; if (now) { c.gap = c.want = c.warn = 0; } c.want = 0; c.down = false; } this._cutDirty = true; this._dirty = true; }
  /** The ring closes on the south side: a way out on foot. At once, or drawn in. */
  close(now) {
    if (this.shutTo) return; this.shutTo = 1; if (now) this.shut = 1;
    if (this.walls) { this.walls.geometry.dispose(); this.walls.geometry = this._edges(F.shut); }
  }

  // ---------------------------------------------------------------- every frame
  update(dt) {
    if (!this.ready) return; let dirty = this._dirty; this._dirty = false;
    if (this.shut < this.shutTo) this.shut = Math.min(1, this.shut + dt * 0.3);
    this.U.uShut.value = smoothstep(0, 1, this.shut);
    for (const c of this.cells) {
      if (!c.on) continue; const w = c.warn + Math.sign(c.warnTo - c.warn) * Math.min(Math.abs(c.warnTo - c.warn), dt * (c.warnTo ? 2.2 : 4)), g = c.gap + Math.sign(c.want - c.gap) * Math.min(Math.abs(c.want - c.gap), dt * RATE);
      if (w === c.warn && g === c.gap) continue; c.warn = w; c.gap = g; dirty = true;
      if (c.want && g > 0.55 && !c.down) { c.down = true; this._cutDirty = true; }
    }
    if (dirty) { this.cells.forEach((c, k) => { this.data[k * 4] = Math.round(c.gap * 255); this.data[k * 4 + 1] = Math.round(c.warn * 255); }); this.cellTex.needsUpdate = true; }
    if (this._cutDirty) { this._cutDirty = false; this._place(); }
  }
  _place() {
    const M = _m; let n = 0;
    for (const c of this.cells) {
      if (!c.down) continue; const p = cellPos(c.i, c.j);
      for (let s = 0; s < 4 && n < 120; s++) {
        const dx = [1, 0, -1, 0][s], dz = [0, 1, 0, -1][s], q = this.cell(c.i + dx, c.j + dz); if (q && q.down) continue;
        M.makeRotationY(dx ? Math.PI / 2 : 0); M.setPosition(p.x + dx * CELL / 2, LEVEL + 0.02, p.z + dz * CELL / 2); this.cuts.setMatrixAt(n++, M);
      }
    }
    this.cuts.count = n; this.cuts.instanceMatrix.needsUpdate = true;
  }

  /** Is (x, z) on the flat of the sheet? */
  flat(x, z) { const i = Math.floor((x - X0) / ST), j = Math.floor((z - Z0) / ST); if (i < 0 || j < 0 || i >= NX - 1 || j >= NZ - 1) return false; const o = j * NX + i, f = F.flat; return Math.max(f[o], f[o + 1], f[o + NX], f[o + NX + 1]) >= 1; }
  _sd(x, z) { const u = (x - X0) / ST, v = (z - Z0) / ST; if (!(u >= 0 && v >= 0 && u < NX - 1 && v < NZ - 1)) return 3; const i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * NX + i, f = this.shutTo ? F.shut : F.gap; return (f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + NX] * (1 - a) + f[o + NX + 1] * a) * b; }
  _near(x, z, d, soon) {
    if (Math.abs(x - ISLE.x) > ISLE.r + 1 || Math.abs(z - ISLE.z) > ISLE.r + 1) return d; const ci = Math.round((x - ISLE.x) / CELL), cj = Math.round((z - ISLE.z) / CELL);
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const c = this.cell(ci + a, cj + b); if (!c || !(c.down || (soon && (c.want || c.warnTo > 0.5)))) continue; d = Math.min(d, Math.max(Math.abs(x - ISLE.x - c.i * CELL), Math.abs(z - ISLE.z - c.j * CELL)) - CELL / 2); }
    return d;
  }
  /** Metres of sheet to spare round (x, z), below 0 where it is out: as it is now; and with what is about to go. */
  foot(x, z) { return this._near(x, z, this._sd(x, z), false); }
  solid(x, z) { return this._near(x, z, this._sd(x, z), true); }
  /** Keeps `last`; true once he has gone in. */
  fallen(c) {
    const p = c.pos;
    if (c.grounded && c.state === 'ground' && Math.abs(p.y - LEVEL) < 0.6 && this.solid(p.x, p.z) > 0.55) { this.last.set(p.x, LEVEL, p.z); this.hasLast = true; }
    return p.y < LEVEL - 2.3 && this.flat(p.x, p.z);
  }
}
const _m = new THREE.Matrix4();
