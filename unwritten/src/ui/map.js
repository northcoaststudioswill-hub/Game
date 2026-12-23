// The map of the Low Country (low/plan.js): a page of ruled lines. Where he has not been and has not seen, that is
// all it is. Where he has, the land is on it in its beds, a line between one bed and the next (so the lines are its
// heights), with the roads, the places, the sounding posts, and himself.
//
//   LowMap(low)              what he has seen, kept (`unwritten.low.map`), and the drawing. low/posts.js makes one.
//     .look(dt, pos)         every frame: what he can see from where he stands, a little at a time
//     .seen(x, z)            0..1      .state(id)  0 not known, 1 seen from far off, 2 been to, 3 done
//     .draw(canvas, w, h, o) o: { me: {x, z, yaw}, route: [[x, z]...], pick }
//     .points()              the six places a post stands at, west to east: [{ id, x, z, name, post }]
//   MapPage(game)            the journal's page (journal.js): html(), bind(body)

import { style, esc } from './theme.js';
import { clamp, clamp01, lerp, smoothstep, noise2 } from '../core/math.js';
import { SITES, POSTS, ROADS, LAKE, FLAGS, TABLE, lineZ } from '../low/plan.js';
import { roadLine } from '../low/height.js';

const STORE = 'unwritten.low.map', X0 = 470, Z0 = -210, CELL = 12, N = 40, REACH = 168, FAR = 330;
const VIEW = { x0: 462, x1: 934, z0: -204, z1: 252 };               // what the page shows
const G = 4.8, GX = Math.ceil((VIEW.x1 - VIEW.x0) / G) + 1, GZ = Math.ceil((VIEW.z1 - VIEW.z0) / G) + 1, STEP = 1.7;
const BEDS = [[108, 78, 54], [176, 134, 78], [205, 179, 140], [193, 139, 116], [226, 211, 178], [190, 148, 88], [150, 98, 66], [214, 192, 156]];
export const WHERE = [
  { id: 'pit', far: 'The way back to the pit.', been: 'The road comes out here from behind the clay pit.', done: '' },
  { id: 'house', far: 'A great roof, where the roads meet.', been: 'Five roads run in under one roof. The floor is a picture of the country.', done: 'One place on the benches is still warm.', flag: 'lowClosed' },
  { id: 'rows', far: 'Low ground, with something set out on it in lines.', been: 'As they were set down, every one.', done: 'What there was to do here is done.', flag: FLAGS.rows, floor: 'lowFloorRows' },
  { id: 'town', far: 'Roofs, and light on water.', been: 'A town, and a lake where its streets are.', mid: [FLAGS.sluice, 'A town, with its streets standing clear of the water.'], done: 'What there was to do here is done.', flag: FLAGS.town, floor: 'lowFloorTown' },
  { id: 'kiln', far: 'A hill, with something built up the side of it.', been: 'Chamber above chamber, from the foot of the hill to its top.', done: 'What there was to do here is done.', flag: FLAGS.kiln, floor: 'lowFloorKiln' },
  { id: 'blank', far: 'Pale ground, and nothing on it.', been: 'The page they never wrote.', done: 'What there was to do here is done.', flag: FLAGS.blank, floor: 'lowFloorBlank' },
];
const TALL = { house: 9, rows: 2, town: 4, kiln: 9, blank: 1.5, pit: 5 };   // how much of each stands up to be seen
const at = (id) => (id === 'pit' ? { x: POSTS[0].x, z: POSTS[0].z } : SITES[id]);

export class LowMap {
  constructor(low) {
    this.low = low; this.m = new Uint8Array(N * N); this.far = {}; this._job = null; this._cell = -1; this._dirty = 0; this._base = null; this._raster = null; this.version = 0;
    try { const s = JSON.parse(localStorage.getItem(STORE) || 'null'); if (s && s.m) { const b = atob(s.m); for (let i = 0; i < b.length && i < N * N; i++) this.m[i] = b.charCodeAt(i); this.far = s.far || {}; } } catch (e) { /* none saved */ }
  }
  save() { this._dirty = 0; try { let b = ''; for (const v of this.m) b += String.fromCharCode(v); localStorage.setItem(STORE, JSON.stringify({ m: btoa(b), far: this.far })); } catch (e) { /* storage unavailable */ } }
  get flags() { const g = this.low.game; return g ? g.player.progress.flags : {}; }
  hAt(x, z) { return this.low.land.T.at(clamp(x, TABLE.x0 + 0.1, TABLE.x1 - 0.1), clamp(z, TABLE.z0 + 0.1, TABLE.z1 - 0.1)); }

  // ---------------------------------------------------------------- what he can see from where he stands
  _clear(ex, ey, ez, x, z, top) {
    const d = Math.hypot(x - ex, z - ez), n = Math.min(16, Math.ceil(d / 11)); for (let i = 1; i < n; i++) { const k = i / n; if (this.hAt(lerp(ex, x, k), lerp(ez, z, k)) > lerp(ey, top, k) + 0.15) return false; } return true;
  }
  look(dt, p) {
    const ci = Math.floor((p.x - X0) / CELL), cj = Math.floor((p.z - Z0) / CELL), c = cj * N + ci;
    if (!this._job && c !== this._cell && ci >= 0 && ci < N && cj >= 0 && cj < N) { this._cell = c; this._job = { i: 0, x: p.x, y: p.y + 2.4, z: p.z, ci, cj }; }
    const J = this._job;
    if (J) {
      const R = Math.ceil(REACH / CELL), W = 2 * R + 1, end = Math.min(W * W, J.i + 36);
      for (; J.i < end; J.i++) {
        const i = J.ci + (J.i % W) - R, j = J.cj + Math.floor(J.i / W) - R; if (i < 0 || j < 0 || i >= N || j >= N) continue; const k = j * N + i; if (this.m[k]) continue;
        const x = X0 + (i + 0.5) * CELL, z = Z0 + (j + 0.5) * CELL, d = Math.hypot(x - J.x, z - J.z); if (d > REACH) continue;
        if (d < CELL * 1.6 || this._clear(J.x, J.y, J.z, x, z, this.hAt(x, z) + 1.4)) { this.m[k] = 1; this._dirty = this._dirty || 1; this.version++; }
      }
      if (J.i >= W * W) {
        for (const w of WHERE) if (!this.far[w.id]) { const s = at(w.id), d = Math.hypot(s.x - J.x, s.z - J.z); if (d < 60 || (d < FAR && this._clear(J.x, J.y, J.z, s.x, s.z, this.hAt(s.x, s.z) + TALL[w.id]))) { this.far[w.id] = 1; this._dirty = this._dirty || 1; this.version++; } }
        this._job = null;
      }
    }
    if (this._dirty) { this._dirty += dt; if (this._dirty > 4 && !this._job) this.save(); }
  }
  seen(x, z) {
    const f = clamp((x - X0) / CELL - 0.5, 0, N - 1.001), g = clamp((z - Z0) / CELL - 0.5, 0, N - 1.001), i = Math.floor(f), j = Math.floor(g), u = f - i, v = g - j, m = this.m, k = j * N + i;
    const s = lerp(lerp(m[k], m[k + 1], u), lerp(m[k + N], m[k + N + 1], u), v); return smoothstep(0.34, 0.66, s + (noise2(x * 0.07, z * 0.07) - 0.5) * 0.34 * (s > 0 && s < 1 ? 1 : 0));
  }
  state(id) {
    const F = this.flags, w = WHERE.find((q) => q.id === id), J = this.low.game && this.low.game.menu && this.low.game.menu.journal;
    if (w.flag && F[w.flag]) return 3;
    if (id === 'pit' ? F[FLAGS.reached] : id === 'house' ? F[FLAGS.house] : J && J.visited.has('low' + id)) return 2;
    if (F['lowPost_' + id]) return 2; return this.far[id] ? 1 : 0;
  }
  points() { return WHERE.map((w) => { const p = POSTS.find((q) => q.id === w.id), s = at(w.id); return { id: w.id, x: s.x, z: s.z, name: p.name, post: p, awake: !!this.flags['lowPost_' + w.id], state: this.state(w.id) }; }).sort((a, b) => a.x - b.x); }

  // ---------------------------------------------------------------- the drawing
  /** The heights on the page's grid, and the lines between beds: worked out once, when the ground is all made. */
  _land() {
    if (this._base && (this._base.full || !this.low.land.T.full)) return this._base;
    const h = new Float32Array(GX * GZ), seg = []; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) h[j * GX + i] = this.hAt(VIEW.x0 + i * G, VIEW.z0 + j * G);
    for (let j = 0; j + 1 < GZ; j++) for (let i = 0; i + 1 < GX; i++) {
      const a = h[j * GX + i], b = h[j * GX + i + 1], c = h[(j + 1) * GX + i + 1], d = h[(j + 1) * GX + i], lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
      for (let L = Math.ceil(lo / STEP); L * STEP < hi; L++) {
        const v = L * STEP, P = []; const e = (p, q, x0, y0, x1, y1) => { if ((p < v) !== (q < v)) { const t = (v - p) / (q - p); P.push(i + lerp(x0, x1, t), j + lerp(y0, y1, t)); } };
        e(a, b, 0, 0, 1, 0); e(b, c, 1, 0, 1, 1); e(c, d, 1, 1, 0, 1); e(d, a, 0, 1, 0, 0);
        for (let k = 0; k + 3 < P.length; k += 4) seg.push(P[k], P[k + 1], P[k + 2], P[k + 3], ((L % 4) + 4) % 4 === 0 ? 1 : 0);
      }
    }
    return (this._base = { h, seg: new Float32Array(seg), full: this.low.land.T.full });
  }
  /** The beds' colours where he has seen them, two to a grid step. */
  _tint() {
    const B = this._land(); if (this._raster && this._raster.v === this.version && this._raster.b === B) return this._raster.c;
    const K = 2, w = (GX - 1) * K, h = (GZ - 1) * K, c = this._raster ? this._raster.c : document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), I = x.createImageData(w, h), D = I.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = VIEW.x0 + (i + 0.5) / K * G, Z = VIEW.z0 + (j + 0.5) / K * G, s = this.seen(X, Z), o = (j * w + i) * 4; if (s < 0.01) continue;
      const u = (i + 0.5) / K, v = (j + 0.5) / K, a = Math.floor(u), b = Math.floor(v), q = b * GX + a, y = lerp(lerp(B.h[q], B.h[q + 1], u - a), lerp(B.h[q + GX], B.h[q + GX + 1], u - a), v - b);
      const L = Math.floor(y / STEP), t = BEDS[((L % 8) + 8) % 8], page = Z < lineZ(X) - 4 + 3 * noise2(X * 0.05, 2) && X > 590 + 16 * noise2(Z * 0.05, 5) && X < 838 - 16 * noise2(Z * 0.05, 8) ? 1 : 0, k = 0.86 + 0.28 * clamp01((y + 86) / 34);
      D[o] = lerp(t[0], 232, page) * k; D[o + 1] = lerp(t[1], 224, page) * k; D[o + 2] = lerp(t[2], 204, page) * k; D[o + 3] = 255 * s * lerp(0.62, 0.5, page);
    }
    x.putImageData(I, 0, 0); this._raster = { v: this.version, b: B, c }; return c;
  }
  static fit(w, h) { const k = Math.min(w / (VIEW.x1 - VIEW.x0), h / (VIEW.z1 - VIEW.z0)); return { k, ox: (w - k * (VIEW.x1 - VIEW.x0)) / 2, oy: (h - k * (VIEW.z1 - VIEW.z0)) / 2, x: (x) => (x - VIEW.x0) * k + (w - k * (VIEW.x1 - VIEW.x0)) / 2, y: (z) => (z - VIEW.z0) * k + (h - k * (VIEW.z1 - VIEW.z0)) / 2 }; }
  draw(cv, w, h, o = {}) {
    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const c = cv.getContext('2d'), M = LowMap.fit(w, h), S = clamp(M.k / 1.05, 0.62, 1.9), T = this._tint(), B = this._base; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = 'round'; c.lineJoin = 'round';
    const line = (P, wd, col, dash) => { c.beginPath(); let on = false; for (const [x, z] of P) { if (this.seen(x, z) < 0.5) { on = false; continue; } if (on) c.lineTo(M.x(x), M.y(z)); else { c.moveTo(M.x(x), M.y(z)); on = true; } } c.lineWidth = wd; c.strokeStyle = col; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
    // the page: ruled, and nothing on it
    const gap = Math.max(5, 7 * S), dx = 7; c.lineWidth = 1; c.strokeStyle = 'rgba(244,232,207,0.13)'; c.beginPath();
    for (let y = gap; y < h - 1; y += gap) { let on = false; for (let x = 0; x < w; x += dx) { const X = VIEW.x0 + (x + dx / 2 - M.ox) / M.k, Z = VIEW.z0 + (y - M.oy) / M.k, clear = X < X0 || X > X0 + N * CELL || Z < Z0 || Z > Z0 + N * CELL || this.seen(X, Z) < 0.5; if (clear) { if (!on) c.moveTo(x, y); c.lineTo(Math.min(w, x + dx), y); } on = clear; } } c.stroke();
    // the land
    c.imageSmoothingEnabled = true; c.drawImage(T, M.ox, M.oy, (GX - 1) * G * M.k, (GZ - 1) * G * M.k);
    for (const thick of [0, 1]) {
      c.beginPath(); for (let i = 0; i < B.seg.length; i += 5) { if (B.seg[i + 4] !== thick) continue; const X = VIEW.x0 + B.seg[i] * G, Z = VIEW.z0 + B.seg[i + 1] * G; if (Z < lineZ(X) - 3 && X > 598 && X < 830) continue; if (this.seen(X, Z) < 0.55) continue; c.moveTo(M.x(X), M.y(Z)); c.lineTo(M.x(VIEW.x0 + B.seg[i + 2] * G), M.y(VIEW.z0 + B.seg[i + 3] * G)); }
      c.lineWidth = thick ? 1.1 : 0.6; c.strokeStyle = thick ? 'rgba(40,26,17,0.62)' : 'rgba(40,26,17,0.4)'; c.stroke();
    }
    // the lake, while there is one
    if (!this.flags[FLAGS.sluice]) { c.save(); c.beginPath(); let n = 0; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, r = LAKE.r * (0.94 + 0.08 * noise2(Math.cos(a) * 2 + 4, Math.sin(a) * 2)), x = LAKE.x + Math.cos(a) * r, z = LAKE.z + Math.sin(a) * r; if (this.seen(x, z) > 0.5) n++; c.lineTo(M.x(x), M.y(z)); } if (n > 16) { c.closePath(); c.fillStyle = 'rgba(66,122,120,0.66)'; c.fill(); c.clip(); c.beginPath(); for (let y = M.y(LAKE.z - LAKE.r); y < M.y(LAKE.z + LAKE.r); y += 5 * S) { c.moveTo(M.x(LAKE.x - LAKE.r), y); c.lineTo(M.x(LAKE.x + LAKE.r), y); } c.lineWidth = 0.7; c.strokeStyle = 'rgba(190,228,218,0.4)'; c.stroke(); } c.restore(); }
    // the roads: their bed, and the line down it
    for (const pass of [0, 1]) for (const R of ROADS) { const P = roadLine(R.id).map((q) => [q.x, q.z]), big = R.hw > 1.5; if (['long', 'kiln', 'rows', 'town', 'blank'].includes(R.id)) { if (R.id === 'long') P.push([SITES.house.x, SITES.house.z]); else P.unshift([SITES.house.x, SITES.house.z]); } line(P, (pass ? big ? 1.5 : 1.1 : big ? 4.2 : 3.2) * S, pass ? '#f7ecd2' : 'rgba(46,30,20,0.62)'); }
    if (o.route) { c.beginPath(); o.route.forEach(([x, z], i) => (i ? c.lineTo(M.x(x), M.y(z)) : c.moveTo(M.x(x), M.y(z)))); c.lineWidth = 6 * S; c.strokeStyle = 'rgba(242,197,107,0.3)'; c.stroke(); c.lineWidth = 2.2 * S; c.strokeStyle = '#ffe2a3'; c.stroke(); }
    for (const p of this.points()) { if (!p.state) continue; this._post(c, M, S, p, o.pick === p.id); this._glyph(c, M.x(p.x), M.y(p.z), S, p, o.pick === p.id); }
    // him
    if (o.me) { const x = M.x(o.me.x), y = M.y(o.me.z), a = Math.PI - o.me.yaw, r = 9 * S; if (x > 0 && x < w && y > 0 && y < h) { c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r * 1.5, 0, 7); c.fillStyle = 'rgba(20,15,11,0.5)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(255,226,163,0.7)'; c.stroke(); c.rotate(a); c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.66, r * 0.72); c.lineTo(0, r * 0.3); c.lineTo(-r * 0.66, r * 0.72); c.closePath(); c.fillStyle = '#ffe2a3'; c.fill(); c.restore(); } }
    return M;
  }
  _post(c, M, S, p, pick) {
    if (p.state < 2) return; const x = M.x(p.post.x), y = M.y(p.post.z), h = 11 * S, on = p.awake; c.lineWidth = 1.7 * S; c.strokeStyle = 'rgba(30,20,13,0.85)';
    const fork = () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * 0.42); c.moveTo(x - h * 0.17, y - h); c.lineTo(x - h * 0.17, y - h * 0.42); c.lineTo(x + h * 0.17, y - h * 0.42); c.lineTo(x + h * 0.17, y - h); c.stroke(); };
    c.lineWidth = 4 * S; fork(); if (on) { c.beginPath(); c.arc(x, y - h * 0.7, h * (pick ? 0.95 : 0.7), 0, 7); c.fillStyle = 'rgba(242,197,107,0.32)'; c.fill(); } c.lineWidth = 1.7 * S; c.strokeStyle = on ? '#ffe2a3' : 'rgba(244,232,207,0.62)'; fork();
  }
  _glyph(c, x, y, S, p, pick) {
    if (p.id === 'pit') return; const r = 11 * S, done = p.state === 3, been = p.state >= 2; c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r * 1.5, 0, 7); c.fillStyle = done ? 'rgba(60,38,18,0.94)' : been ? 'rgba(32,23,16,0.88)' : 'rgba(32,23,16,0.55)'; c.fill(); c.lineWidth = (pick ? 2 : 1.1) * S; c.strokeStyle = done || pick ? '#f2c56b' : been ? 'rgba(244,232,207,0.62)' : 'rgba(244,232,207,0.4)'; if (!been) c.setLineDash([2.5 * S, 2.5 * S]); c.stroke(); c.setLineDash([]);
    c.strokeStyle = c.fillStyle = done ? '#ffe2a3' : been ? '#f4e8cf' : 'rgba(244,232,207,0.55)'; c.lineWidth = 1.4 * S; c.beginPath(); const L = (...q) => { for (let i = 0; i < q.length; i += 2) (i ? c.lineTo : c.moveTo).call(c, q[i] * r, q[i + 1] * r); };
    if (p.id === 'house') { L(-1.0, 0.12, -0.24, -0.62, 0.24, -0.62, 1.0, 0.12); L(-0.6, 0.0, -0.6, 0.7); L(0.6, 0, 0.6, 0.7); L(-0.2, 0.1, -0.2, 0.7); L(0.2, 0.1, 0.2, 0.7); c.stroke(); }
    else if (p.id === 'rows') { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { c.moveTo((i * 0.58 + 0.17) * r, j * 0.52 * r); c.arc(i * 0.58 * r, j * 0.52 * r, 0.17 * r, 0, 7); } if (been) c.fill(); else c.stroke(); }
    else if (p.id === 'town') { L(-0.95, 0.05, -0.5, -0.42, -0.05, 0.05); L(0.0, -0.18, 0.45, -0.66, 0.92, -0.18); L(-1.0, 0.38, 1.0, 0.38); L(-0.62, 0.68, 0.62, 0.68); c.stroke(); }
    else if (p.id === 'kiln') { for (let i = 0; i < 4; i++) { const cx = (-0.75 + i * 0.5) * r, cy = (0.62 - i * 0.36) * r; c.moveTo(cx - 0.25 * r, cy); c.arc(cx, cy, 0.25 * r, Math.PI, 0); } L(-1.0, 0.62, -0.5, 0.62); L(-0.5, 0.26, 0, 0.26); L(0, -0.1, 0.5, -0.1); L(0.5, -0.46, 1.0, -0.46); c.stroke(); }
    else { c.rect(-0.66 * r, -0.72 * r, 1.32 * r, 1.44 * r); c.stroke(); if (done) { c.beginPath(); L(-0.42, 0.06, 0.42, 0.0); c.stroke(); } }
    c.restore();
  }
}

// ------------------------------------------------------------------ the page
const CSS = `
.lm { display: grid; grid-template-columns: minmax(0, 1fr) minmax(210px, 300px); gap: 24px; align-items: start; }
.lm-page { position: relative; overflow: hidden; border: 1px solid rgba(242,197,107,0.16); background: linear-gradient(180deg, rgba(20,15,11,0.5), rgba(20,15,11,0.28)); }
.lm-page canvas { display: block; }
.lm-pt { position: absolute; width: 46px; height: 46px; margin: -23px 0 0 -23px; padding: 0; border: 0; background: none; cursor: pointer; pointer-events: auto; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.lm-pt::before { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 1.5px solid transparent; transition: border-color .15s, transform .2s var(--uw-ease); transform: scale(.86); }
.lm-pt.pick::before { border-color: var(--uw-amber); transform: none; } .lm-pt.focus::before { box-shadow: 0 0 0 4px rgba(242,197,107,0.2); }
.lm-pt span { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); margin-top: -3px; white-space: nowrap; font: 400 14px/1.1 var(--uw-serif); color: var(--uw-ivory); text-shadow: 0 0 3px #140f0b, 0 0 6px #140f0b, 0 1px 2px #140f0b; }
.lm-pt.pick span { color: var(--uw-amber-hot); } .lm-pt.l span { left: 6px; transform: none; } .lm-pt.r span { left: auto; right: 6px; transform: none; }
.lm-d { min-height: 128px; } .lm-d h3 { margin: 0 0 6px; font: 400 25px/1.1 var(--uw-serif); letter-spacing: 0.03em; } .lm-d p { margin: 0 0 10px; font: 400 16px/1.5 var(--uw-serif); color: rgba(244,232,207,0.88); } .lm-d p.q { font-style: italic; font-size: 15px; color: var(--uw-ivory-dim); }
.lm-n { margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(242,197,107,0.14); font: italic 400 13.5px/1.45 var(--uw-serif); color: var(--uw-ivory-dim); }
@media (min-width: 1500px) { .lm-pt span { font-size: 19px; } .lm-d h3 { font-size: 33px; } .lm-d p { font-size: 20px; } .lm-d p.q, .lm-n { font-size: 17.5px; } }
@media (max-width: 700px) and (orientation: portrait) { .lm { grid-template-columns: 1fr; gap: 14px; } .lm-pt span { font-size: 12.5px; } }
@media (max-height: 430px) { .lm { grid-template-columns: auto minmax(180px, 1fr); gap: 18px; } .lm-pt span { font-size: 11.5px; } .lm-d h3 { font-size: 20px; } .lm-d p { font-size: 14px; margin-bottom: 7px; } .lm-n { font-size: 12px; margin-top: 8px; padding-top: 8px; } }
`;
let styled = false;
export function mapStyle() { if (!styled) { styled = true; style(CSS); } }

export class MapPage {
  constructor(game) { this.g = game; this.pick = null; this._pickAt = null; }
  get map() { return this.g.low && this.g.low.map; }
  get on() { return !!(this.map && this.g.player.progress.flags[FLAGS.reached]); }
  /** Whether it comes first in the journal: while he is out there. */
  get here() { const c = this.g.controller; return !!(this.on && c && this.g.low.inLow(c.pos.x, c.pos.z)); }
  sig() { const m = this.map; return m ? m.points().reduce((n, p) => n + p.state + (p.awake ? 1 : 0), 0) : 0; }
  html() {
    mapStyle(); const pts = this.map.points().filter((p) => p.state);
    return `<div class="lm"><div class="lm-page"><canvas></canvas>${pts.map((p) => `<button class="lm-pt sb-b" data-nav data-pt="${p.id}" aria-label="${esc(p.state > 1 ? p.name : 'Something seen from far off')}"><span>${p.state > 1 ? esc(p.name) : ''}</span></button>`).join('')}</div><div><div class="lm-d"></div><div class="lm-n">A forked mark is a sounding post; lit, it is awake.</div></div></div>`;
  }
  _text(p) {
    const w = WHERE.find((q) => q.id === p.id), F = this.map.flags, c = this.g.controller.pos, near = this.here && Math.hypot(c.x - p.x, c.z - p.z) < 40;
    if (p.state < 2) return `<h3>Not yet</h3><p>${esc(w.far)}</p><p class="q">You have only seen it from far off.</p>`;
    let h = `<h3>${esc(p.name)}</h3><p>${esc(w.mid && F[w.mid[0]] ? w.mid[1] : w.been)}</p>`; if (p.state === 3 && w.done) h += `<p>${esc(w.done)}</p>`;
    if (p.state === 3 && w.floor && !F[w.floor]) h += '<p>The floor of the Way-House may show it.</p>';
    h += `<p class="q">${p.awake ? 'The post here is awake.' : p.id === 'pit' ? 'A tall split post stands by the road. It has not been struck.' : 'The post here has not been struck.'}${near ? ' You are here.' : ''}</p>`; return h;
  }
  _select(id, body) {
    this.pick = id; const p = this.map.points().find((q) => q.id === id); if (!p) return; for (const b of body.querySelectorAll('.lm-pt')) b.classList.toggle('pick', b.dataset.pt === id); body.querySelector('.lm-d').innerHTML = this._text(p);
  }
  bind(body) {
    const page = body.querySelector('.lm-page'), cv = page && page.querySelector('canvas'); if (!cv) return; const c = this.g.controller, me = this.here ? { x: c.pos.x, z: c.pos.z, yaw: c.yaw } : null;
    const asp = (VIEW.x1 - VIEW.x0) / (VIEW.z1 - VIEW.z0), short = window.innerHeight <= 430, lay = () => {
      const W = short ? 1e4 : page.clientWidth || body.clientWidth, room = Math.max(190, (body.clientHeight || window.innerHeight * 0.7) - (short ? 6 : 28)), tall = window.innerWidth <= 700 && window.innerHeight > window.innerWidth;
      let w = W, h = w / asp; const cap = tall ? Math.max(room - 150, 240) : room; if (h > cap) { h = cap; if (short) w = h * asp; else w = Math.min(W, h * asp * 1.35); }
      w = Math.floor(w); h = Math.floor(h); page.style.height = h + 'px'; page.style.width = w + 'px'; const M = this.map.draw(cv, w, h, { me });
      for (const b of page.querySelectorAll('.lm-pt')) { const p = this.map.points().find((q) => q.id === b.dataset.pt), x = M.x(p.x), y = M.y(p.z); b.style.left = x + 'px'; b.style.top = y + 'px'; b.classList.toggle('l', x < 56); b.firstElementChild.style.left = x < 56 ? Math.max(6, 29 - x) + 'px' : ''; b.classList.toggle('r', x > w - 70); }
      this.size = [w, h];
    };
    lay(); const pts = this.map.points().filter((p) => p.state); if (!pts.length) return;
    const first = (me && pts.slice().sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0].id) || (pts.find((p) => p.id === this.pick) || pts[0]).id; this._select(first, body);
    const obs = new MutationObserver((L) => { for (const m of L) if (m.target.classList.contains('focus') && m.target.dataset.pt !== this.pick) this._select(m.target.dataset.pt, body); });
    for (const b of page.querySelectorAll('.lm-pt')) { obs.observe(b, { attributes: true, attributeFilter: ['class'] }); b.addEventListener('click', () => this._select(b.dataset.pt, body)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this._select(b.dataset.pt, body); }); }
    // the stick and the arrows start on the map itself, not on the row of tabs
    const menu = this.g.menu; queueMicrotask(() => { if (!cv.isConnected || !menu || !menu.nav) return; const i = menu.nav.findIndex((e) => e.dataset && e.dataset.pt === first); if (i >= 0) menu._setFocus(i, false); });
    let W0 = window.innerWidth, H0 = window.innerHeight; const re = () => { if (!cv.isConnected) { window.removeEventListener('resize', re); return; } if (window.innerWidth === W0 && window.innerHeight === H0) return; W0 = window.innerWidth; H0 = window.innerHeight; page.style.width = ''; lay(); }; window.addEventListener('resize', re);
  }
}
