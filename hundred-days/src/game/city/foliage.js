/**
 * Everything that grows: cards of painted leaves, all in one draw.
 *
 * aLeaf = (kind, drop, sway, fade id). Kinds: 0 leaves that turn and fall as the city ages, 1 ivy that
 * only dulls, 2 garden plants that wither, 3 leaves lying on the ground, 4 bare-season twigs.
 * `drop` (0..255) is how far through the hundred days that card goes, so a tree thins leaf by leaf.
 */
import * as THREE from 'three';
import { STILL_VERT } from '../still/glsl.js';
import { canvas, shared, SOFT_FADE, COVER, DITHER, MAX_PROPS } from './surfaces.js';
import { LENS_FRAG } from './lens.js';
import { makeRng } from '../../core/rng.js';
import { F } from './kit.js';

const CELL = 256, COLS = 4, ROWS = 2;
export const CARD = { LEAFA: 0, LEAFB: 1, IVY: 2, TUFT: 3, PETAL: 4, FALLEN: 5, WISTERIA: 6, TWIG: 7 };

function leafAtlas() {
  const g = canvas(CELL * COLS, CELL * ROWS), r = makeRng(9);
  const cell = (i, fn) => { g.save(); g.translate((i % COLS) * CELL, (i / COLS | 0) * CELL); g.beginPath(); g.rect(2, 2, CELL - 4, CELL - 4); g.clip(); fn(); g.restore(); };
  const leaf = (x, y, a, l, w, v) => { // pointed oval with a lit half and a vein
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = `rgb(${v},${v},${v * 0.92})`; g.beginPath(); g.moveTo(-l / 2, 0); g.bezierCurveTo(-l * 0.2, -w, l * 0.25, -w * 0.8, l / 2, 0); g.bezierCurveTo(l * 0.25, w * 0.8, -l * 0.2, w, -l / 2, 0); g.fill();
    g.fillStyle = 'rgba(255,255,235,0.3)'; g.beginPath(); g.moveTo(-l / 2, 0); g.bezierCurveTo(-l * 0.2, -w, l * 0.25, -w * 0.8, l / 2, 0); g.fill();
    g.strokeStyle = 'rgba(60,60,40,0.4)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-l / 2, 0); g.lineTo(l / 2, 0); g.stroke(); g.restore();
  };
  for (const [i, n] of [[0, 40], [1, 34]]) cell(i, () => {
    g.strokeStyle = '#6b5a48'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const a = r.next() * 6.3; g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 30, 128 + Math.cos(a + 0.3) * 88, 128 + Math.sin(a + 0.3) * 88); g.stroke(); }
    for (let k = 0; k < n; k++) { const a = r.next() * 6.3, d = Math.sqrt(r.next()) * 94; leaf(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, a + r.range(-0.9, 0.9), r.range(40, 58), r.range(12, 17), 130 + (k / n) * 90 + r.range(-14, 14)); }
  });
  cell(2, () => { for (let k = 0; k < 34; k++) { const a = r.next() * 6.3, d = Math.sqrt(r.next()) * 96, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, s = r.range(17, 26), v = 120 + (k / 34) * 90, q = r.range(-0.6, 0.6); g.save(); g.translate(x, y); g.rotate(q); g.fillStyle = `rgb(${v},${v},${v * 0.95})`; g.beginPath(); for (let p = 0; p <= 10; p++) { const t = -Math.PI / 2 + (p / 10) * Math.PI * 2, R = s * (p % 2 ? 0.55 : 1) * (p === 5 ? 0.6 : 1); g.lineTo(Math.cos(t) * R, Math.sin(t) * R); } g.fill(); g.strokeStyle = 'rgba(255,255,240,0.45)'; g.lineWidth = 1.3; for (const t of [-1.57, -0.5, -2.64]) { g.beginPath(); g.moveTo(0, s * 0.4); g.lineTo(Math.cos(t) * s * 0.8, Math.sin(t) * s * 0.8); g.stroke(); } g.restore(); } });
  cell(3, () => { for (let k = 0; k < 46; k++) { const x = 128 + r.gauss() * 40, lean = (x - 128) * 0.7 + r.range(-24, 24), h = r.range(110, 235), v = r.range(120, 225); g.strokeStyle = `rgb(${v},${v},${v * 0.9})`; g.lineWidth = r.range(5, 10); g.lineCap = 'round'; g.beginPath(); g.moveTo(128 + (x - 128) * 0.8, 254); g.quadraticCurveTo(x, 254 - h * 0.6, x + lean, 254 - h); g.stroke(); } });
  cell(4, () => { for (let k = 0; k < 15; k++) { const x = r.range(28, 228), y = r.range(28, 228), s = r.range(13, 21), n = 6, q = r.next() * 6; for (let p = 0; p < n; p++) { const a = q + (p / n) * Math.PI * 2, v = r.range(205, 250); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.62, s * 0.42, a, 0, 7); g.fill(); } g.fillStyle = '#e8c36a'; g.beginPath(); g.arc(x, y, s * 0.34, 0, 7); g.fill(); } });
  cell(5, () => { for (let k = 0; k < 17; k++) leaf(r.range(30, 226), r.range(30, 226), r.next() * 6.3, r.range(30, 48), r.range(9, 15), r.range(140, 230)); });
  cell(6, () => { for (let c = 0; c < 6; c++) { const x = 28 + c * 40, L = r.range(120, 230); for (let k = 0; k < 60; k++) { const t = r.next(), v = r.range(170, 250); g.fillStyle = `rgb(${v},${v * 0.96},${v})`; g.beginPath(); g.ellipse(x + r.gauss() * 13 * (1 - t), 8 + t * L, 7, 5, r.next() * 3, 0, 7); g.fill(); } } });
  cell(7, () => { const br = (x, y, a, l, w) => { if (l < 14) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.strokeStyle = '#8a7a68'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); for (const s of [-0.5, 0.35]) br(X, Y, a + s + r.range(-0.15, 0.15), l * 0.72, w * 0.68); }; br(128, 252, -1.57, 62, 9); });
  const t = new THREE.CanvasTexture(g.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const hex = (c) => { const v = new THREE.Color(c).getHex(THREE.SRGBColorSpace); return [v >> 16, (v >> 8) & 255, v & 255]; };
const UP = new THREE.Vector3(0, 1, 0);

export class Leaves {
  constructor(seed = 5) { this.r = makeRng(seed); this.pos = []; this.nrm = []; this.uv = []; this.col = []; this.leaf = []; this.idx = []; this.prop = 0; }
  /** One card: centre, right and up vectors (half sizes), shading normal. */
  card(c, rt, up, n, cell, col, { kind = 0, drop = 255, sway = 20, shade = 1, base = false } = {}) {
    const i0 = this.pos.length / 3, u0 = (cell % COLS) / COLS, v0 = 1 - ((cell / COLS | 0) + 1) / ROWS, e = 0.004, C = hex(col), flip = this.r.next() < 0.5;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      this.pos.push(c.x + rt.x * a + up.x * b, c.y + rt.y * a + up.y * b, c.z + rt.z * a + up.z * b); this.nrm.push(n.x * 127, n.y * 127, n.z * 127, 0);
      this.uv.push(u0 + ((flip ? 1 - a : 1 + a) / 2) * (1 / COLS - e * 2) + e, v0 + ((b + 1) / 2) * (1 / ROWS - e * 2) + e);
      this.col.push(C[0] * shade, C[1] * shade, C[2] * shade, 255); this.leaf.push(kind, drop, base && b < 0 ? 0 : sway, this.prop);
    }
    this.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  /**
   * A tree grown into the kit (trunk, boughs) and this (leaves). Returns fade capsules.
   * h: height of the first fork, spread: radius of the crown.
   */
  tree(k, x, z, { h = 2.3, spread = 1.75, cards = 330, greens = ['#6f8f45', '#5f8340', '#86994a'], bark = '#6a5646', y = 0.4 } = {}) {
    const r = this.r, tips = [], caps = [[x, y, z, x, h + 0.6, z, 0.2]], pipe = (p, ...a) => k.at(x, 0, z, 0, () => k.tube(p.map(([a0, b, c0]) => [a0 - x, b, c0 - z]), ...a));
    const was = k.m; k.m = new THREE.Matrix4(); k._frame(); // trees are placed in world coordinates, whatever frame is open
    k.use({ ...F.plaster, c: bark, r: 0.95 });
    const grow = (p, dir, len, rad, depth) => {
      const side = new THREE.Vector3(r.range(-1, 1), r.range(-0.2, 0.5), r.range(-1, 1)).multiplyScalar(len * 0.16), q = p.clone().addScaledVector(dir, len), mid = p.clone().lerp(q, 0.5).add(side);
      pipe([p.toArray(), mid.toArray(), q.toArray()], [rad, rad * 0.8, rad * 0.6], depth > 1 ? 8 : 4, { smooth: depth > 1 ? 3 : 0 });
      if (depth <= 0) { tips.push(q, mid); return; }
      const n = depth === 3 ? 5 : 3, a0 = r.next() * 6.3;
      for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2 + r.range(-0.3, 0.3), tilt = depth === 3 ? r.range(0.5, 0.85) : r.range(0.35, 0.8), t1 = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP).normalize(), t2 = new THREE.Vector3().crossVectors(dir, t1); const d = dir.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(t1, Math.cos(a) * Math.sin(tilt)).addScaledVector(t2, Math.sin(a) * Math.sin(tilt)); d.y += depth === 3 ? 0.1 + (i % 2) * 0.75 : 0.3; d.normalize(); grow(q, d, len * (depth === 3 ? spread / h * 0.62 : r.range(0.62, 0.8)), rad * 0.56, depth - 1); }
      if (depth < 3) tips.push(q);
    };
    // root flare, then up
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28 + 0.3; pipe([[x + Math.cos(a) * 0.36, y - 0.02, z + Math.sin(a) * 0.36], [x + Math.cos(a) * 0.16, y + 0.12, z + Math.sin(a) * 0.16], [x, y + 0.5, z]], [0.035, 0.075, 0.1], 5, { smooth: 2 }); }
    grow(new THREE.Vector3(x, y - 0.05, z), new THREE.Vector3(r.range(-0.07, 0.07), 1, r.range(-0.07, 0.07)).normalize(), h - y, 0.17, 3);
    k.m = was; k._frame();
    const c = new THREE.Vector3(); tips.forEach((t) => c.add(t)); c.multiplyScalar(1 / tips.length);
    const p = new THREE.Vector3(), out = new THREE.Vector3(), rt = new THREE.Vector3(), up = new THREE.Vector3(), nn = new THREE.Vector3(); let low = 99;
    for (let i = 0; i < cards; i++) {
      const t = tips[i % tips.length]; p.set(t.x + r.gauss() * 0.3, t.y + r.gauss() * 0.3, t.z + r.gauss() * 0.3);
      out.copy(p).sub(c); const d = out.length(), rel = Math.min(1, d / spread); out.normalize(); low = Math.min(low, p.y);
      nn.copy(out).multiplyScalar(0.9).add(new THREE.Vector3(r.range(-0.5, 0.5), 0.45 + r.range(-0.2, 0.4), r.range(-0.5, 0.5))).normalize();
      rt.crossVectors(nn, UP).normalize(); up.crossVectors(rt, nn); const a = r.next() * 6.3, s = r.range(0.3, 0.44), ca = Math.cos(a) * s, sa = Math.sin(a) * s;
      const R = rt.clone().multiplyScalar(ca).addScaledVector(up, sa), U = up.clone().multiplyScalar(ca).addScaledVector(rt, -sa);
      nn.copy(out); nn.y += 0.35; nn.normalize();
      // the crown thins from the outside in and from the top down
      const drop = 95 + (1 - rel) * 60 + r.range(-35, 65) - out.y * 14;
      this.card(p, R, U, nn, r.next() < 0.55 ? 0 : 1, r.pick(greens), { kind: 0, drop: Math.max(60, Math.min(228, drop)), sway: 14 + rel * 26, shade: 0.52 + 0.48 * rel * (0.72 + 0.28 * out.y) });
    }
    for (const [dx, dy, dz, s] of [[0, 0.1, 0, 0.72], [0.55, 0, 0.2, 0.55], [-0.5, 0, 0.35, 0.55], [0.1, 0, -0.58, 0.55], [0, 0.6, 0, 0.5]]) caps.push([c.x + dx * spread, c.y + dy * spread, c.z + dz * spread, c.x + dx * spread, c.y + dy * spread, c.z + dz * spread, s * spread]);
    // fine twigs at the ends, which is what is left in winter
    for (const t of tips) if (r.next() < 0.7) { out.copy(t).sub(c); out.y += 0.5; out.normalize(); rt.crossVectors(out, new THREE.Vector3(r.range(-1, 1), 0.2, r.range(-1, 1))).normalize(); const s = r.range(0.24, 0.36); this.card(t.clone().addScaledVector(out, s * 0.8), rt.clone().multiplyScalar(s), out.clone().multiplyScalar(s), out, CARD.TWIG, '#6a5646', { kind: 1, sway: 22 }); }
    // leaves on the ground around it, later
    for (let i = 0; i < 90; i++) { const a = r.next() * 6.3, d = 1.2 + Math.abs(r.gauss()) * 2.4; this.fallen(x + Math.cos(a) * d, z + Math.sin(a) * d); }
    return caps;
  }
  fallen(x, z, y = 0.012) { const a = this.r.next() * 6.3, s = this.r.range(0.2, 0.42), c = Math.cos(a) * s, d = Math.sin(a) * s; this.card(new THREE.Vector3(x, y + this.r.next() * 0.012, z), new THREE.Vector3(c, 0, d), new THREE.Vector3(d, 0, -c), UP, CARD.FALLEN, this.r.pick(['#b9782e', '#9c5426', '#c79a3c', '#83502c']), { kind: 3, drop: 70 + this.r.next() * 120, sway: 0 }); }
  /** Plants along a trough: green tufts with flowers over them. at: world point of its middle, yaw: facing. */
  trough(at, yaw, w, colour) {
    const r = this.r, n = Math.max(3, Math.round(w / 0.17)), rx = Math.cos(yaw), rz = -Math.sin(yaw), fw = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n - 0.5) * w, die = 110 + r.next() * 110, a = r.range(-0.7, 0.7);
      const p = new THREE.Vector3(at.x + rx * t, at.y + 0.1, at.z + rz * t), R = new THREE.Vector3(rx * Math.cos(a) + fw.x * Math.sin(a), 0, rz * Math.cos(a) + fw.z * Math.sin(a)).multiplyScalar(0.17), n1 = fw.clone().add(UP).normalize();
      this.card(p, R, new THREE.Vector3(fw.x * 0.05, 0.16, fw.z * 0.05), n1, CARD.TUFT, r.pick(['#6d8a4a', '#587a44', '#7f9450']), { kind: 2, drop: die + 25, sway: 8, base: true });
      this.card(p.clone().addScaledVector(fw, 0.06 + r.next() * 0.04).add(new THREE.Vector3(0, r.range(0, 0.09), 0)), R.clone().multiplyScalar(0.75), new THREE.Vector3(-fw.x * 0.06, 0.11, -fw.z * 0.06), n1, CARD.PETAL, typeof colour === 'string' ? colour : r.pick(colour), { kind: 2, drop: die, sway: 9 });
      if (r.next() < 0.5) this.card(p.clone().addScaledVector(fw, 0.12).add(new THREE.Vector3(0, -0.16, 0)), R.clone().multiplyScalar(0.7), new THREE.Vector3(0, 0.12, 0), n1, CARD.IVY, '#6d8a4a', { kind: 1, sway: 5 });
    }
  }
  tuft(x, y, z, s, col = '#6d8a4a', drop = 170, kind = 2) { for (let q = 0; q < 2; q++) { const a = this.r.next() * 3.1; this.card(new THREE.Vector3(x, y + s, z), new THREE.Vector3(Math.cos(a) * s, 0, Math.sin(a) * s), new THREE.Vector3(0, s, 0), UP, CARD.TUFT, col, { kind, drop, sway: 12, base: true }); } }
  bush(x, y, z, s, col = '#66824a', n = 16, flowers = null) { const r = this.r; for (let i = 0; i < n; i++) { const o = new THREE.Vector3(r.gauss(), Math.abs(r.gauss()) * 0.8, r.gauss()).normalize(), p = new THREE.Vector3(x, y + s * 0.35, z).addScaledVector(o, s * 0.6), rt = new THREE.Vector3().crossVectors(o, Math.abs(o.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : UP).normalize(), up = new THREE.Vector3().crossVectors(rt, o); this.card(p, rt.multiplyScalar(s * 0.55), up.multiplyScalar(s * 0.55), o, flowers && i % 4 === 0 ? CARD.PETAL : i % 2, flowers && i % 4 === 0 ? flowers : col, { kind: flowers && i % 4 === 0 ? 2 : 1, drop: 150 + r.next() * 60, sway: 9, shade: 0.65 + 0.35 * o.y }); } }
  /** Climber over a wall: put(x, y, out) gives world points. */
  climb(put, n, x0, y0, x1, y1, count, kind) {
    const r = this.r, right = put(1, 0, 0).sub(put(0, 0, 0)).normalize();
    for (let i = 0; i < count; i++) {
      const t = r.next(), y = y0 + (y1 - y0) * t, spread = 1 - 0.55 * t * t, x = (x0 + x1) / 2 + (r.next() - 0.5) * (x1 - x0) * spread + Math.sin(t * 7) * 0.2 * (x1 - x0), a = r.next() * 6.3, s = r.range(0.2, 0.34), wist = kind === 'wisteria' && r.next() < 0.4;
      const p = put(x, y, 0.05 + r.next() * 0.12), R = right.clone().multiplyScalar(Math.cos(a) * s).addScaledVector(UP, Math.sin(a) * s), U = UP.clone().multiplyScalar(Math.cos(a) * s).addScaledVector(right, -Math.sin(a) * s).addScaledVector(n, r.range(-0.07, 0.03)), nn = n.clone().addScaledVector(UP, 0.35).addScaledVector(right, r.range(-0.5, 0.5)).normalize();
      if (wist) this.card(p.addScaledVector(n, 0.12), right.clone().multiplyScalar(0.2), new THREE.Vector3(0, 0.26, 0), nn, CARD.WISTERIA, r.pick(['#a98fc4', '#8f7bb8', '#c0a9d2']), { kind: 2, drop: 90 + r.next() * 70, sway: 12 });
      else this.card(p, R, U, nn, CARD.IVY, kind === 'copper' ? r.pick(['#a8683c', '#8e5a38', '#7a7d44']) : r.pick(['#5d7a42', '#4c6b3b', '#718a4a']), { kind: kind === 'wisteria' ? 0 : 1, drop: 150 + r.next() * 70, sway: 7, shade: r.range(0.7, 1) });
    }
  }

  flush(parent) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.nrm), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2));
    g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(this.col), 4, true)); g.setAttribute('aLeaf', new THREE.BufferAttribute(new Uint8Array(this.leaf), 4)); g.setIndex(this.idx); g.computeBoundingSphere();
    const map = leafAtlas(), VP = `
attribute vec4 aCol, aLeaf; uniform float uAge, uTime, uWind; varying vec2 vLeafUv; ${STILL_VERT}`, VE = `
  vLeafUv = uv; float drop = aLeaf.y / 255.0; int kind = int(aLeaf.x + 0.5);
  float w = aLeaf.z * 0.0022 * uWind, tt = (w > 0.0 && stopped(position.xz) ? 41.0 : uTime) * 1.9 + position.x * 0.8 + position.z * 0.6;
  transformed += vec3(sin(tt) + 0.5 * sin(tt * 2.3 + position.y * 2.0), 0.4 * sin(tt * 1.7 + position.x * 3.0), cos(tt * 0.9 + position.y)) * w;
  bool gone = (kind == 0 || kind == 2) ? uAge >= drop : kind == 3 ? (uAge < drop || uAge > drop + 0.42) : false;
  if (gone) transformed = vec3(0.0, -50.0, 0.0);`;
    const m = new THREE.MeshStandardMaterial({ roughness: 0.82, side: THREE.DoubleSide, alphaToCoverage: SOFT_FADE });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, shared, { uLeaf: { value: map } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>${VP}
varying vec3 vCol, vAt; varying float vFade; uniform vec4 uFade[${MAX_PROPS / 4}];`).replace('#include <begin_vertex>', `#include <begin_vertex>${VE}
  vec3 c0 = pow(aCol.rgb, vec3(2.2)); float lum = dot(c0, vec3(0.3, 0.6, 0.1)) * 4.2, hue = fract(drop * 37.0);
  vec3 fall = mix(vec3(0.72, 0.42, 0.06), vec3(0.50, 0.10, 0.03), hue) * lum;
  if (kind == 0) c0 = mix(c0, fall, smoothstep(drop - 0.34, drop - 0.1, uAge));
  if (kind == 1) c0 = mix(c0, c0 * vec3(1.0, 0.72, 0.55), uAge * 0.7);
  if (kind == 2) c0 = mix(c0, vec3(0.20, 0.13, 0.06), smoothstep(drop - 0.2, drop, uAge) * 0.85);
  vCol = c0; vAt = transformed; { int fi = int(aLeaf.w + 0.5); vFade = fi == 0 ? 2.0 : uFade[fi / 4][fi % 4]; } // ivy and window boxes go point by point (lens.js)`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vCol, vAt; varying vec2 vLeafUv; varying float vFade; uniform sampler2D uLeaf; ${LENS_FRAG}`)
        .replace('#include <map_fragment>', `
  vec4 lf = texture2D(uLeaf, vLeafUv);
  vec2 td = fwidth(vLeafUv * vec2(${CELL * COLS}.0, ${CELL * ROWS}.0)); float mipl = max(0.0, log2(max(td.x, td.y)));
  if (lf.a * (1.0 + mipl * 0.3) < 0.45) discard; // smaller mips lose their edges: give some back
  float leafFade = vFade > 1.5 ? lensFade(vAt) : vFade; ${SOFT_FADE ? 'if (leafFade < 0.01) discard;' : `if (leafFade < 0.995 && ${DITHER} >= leafFade) discard;`}
  diffuseColor.rgb = vCol * lf.rgb * 1.75;`)
        .replace('#include <opaque_fragment>', `${COVER('leafFade')}\n#include <opaque_fragment>`)
        // the shading normal belongs to the whole crown, whichever side of a card is seen
        .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    const dm = new THREE.MeshDepthMaterial({ colorWrite: false, side: THREE.DoubleSide });
    dm.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, shared, { uLeaf: { value: map } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>${VP}`).replace('#include <begin_vertex>', `#include <begin_vertex>${VE}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLeafUv; uniform sampler2D uLeaf;').replace('#include <map_fragment>', 'if (texture2D(uLeaf, vLeafUv).a < 0.4) discard;');
    };
    const mesh = new THREE.Mesh(g, m); mesh.name = 'leaves'; mesh.renderOrder = 1; mesh.castShadow = mesh.receiveShadow = true; mesh.customDepthMaterial = dm; mesh.matrixAutoUpdate = false; mesh.frustumCulled = false;
    parent.add(mesh); this.mesh = mesh;
    for (const a of ['pos', 'nrm', 'uv', 'col', 'leaf', 'idx']) this[a] = [];
    return mesh;
  }
}
