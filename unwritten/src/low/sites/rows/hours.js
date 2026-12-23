// The hours the rows are worth coming back for.
//
//   first light   there is a breath over every mouth, and as the light comes to each row, near ones first, it gives its
//                 note once, very low, and its mouths take the colour. The rows that are silent stay so
//   last light    the stamps, all of them, look at F. For a little while the sun is low enough to be caught in them, and
//                 whoever stands just there has every one in the field at once; a step aside, and only some
//   night         the nearest of them come up and go down to the time of his breath, if he keeps still long enough
//
// And afterwards, when every row hums: a jar he brushes past answers him.

import { smoothstep, clamp01, damp } from '../../../core/math.js';
import { F, ROWS, NROWS, R0, DR, toField } from './field.js';
import { jarRing } from './voices.js';
import * as THREE from 'three';

const GAPT = 0.95, _p = new THREE.Vector3();
export class Hours {
  constructor(site) { this.site = site; this.mist = 0; this.dawn = -1; this.dawned = false; this.k = new Float32Array(NROWS); this.still = 0; this.br = 0; this.bph = 0; this.dusk = 0; this.at = 0; this.last = -1; this.wait = 0; this._f = { R: 0, a: 0 }; }
  update(dt, ctx, near) {
    const S = this.site, g = S.game, p = ctx.pos, c = ctx.c, ph = g.dayPhase ? g.dayPhase() : 0.4, x = ph > 0.5 ? ph - 1 : ph, night = ctx.night;
    // ---- first light
    this.mist = smoothstep(-0.03, 0.0, x) * smoothstep(0.1, 0.05, x) * (near < 45 ? 1 : 0); if (this.mist <= 0) this.dawned = false;
    if (this.mist > 0.6 && !this.dawned && near < 26 && !S.song.fin && !S.song.n && S.hush < 0.3) { this.dawned = true; this.dawn = 0; }
    if (this.dawn >= 0) {
      const t0 = this.dawn, t = this.dawn += dt; for (let i = 0; i < NROWS; i++) { const u = t - 0.5 - i * GAPT, on = S.rowOn[i]; this.k[i] = u > 0 ? on * (u < 0.9 ? smoothstep(0, 0.9, u) : Math.exp(-(u - 0.9) / 2.4)) : 0; if (t0 - 0.5 - i * GAPT <= 0 && u > 0 && on > 0.5) jarRing(S.S, this._near(i, p), i, 0.55, 1.7); }
      if (S.hush > 0.6 || S.song.fin) { this.dawn = -1; this.k.fill(0); }
      else if (t > 0.5 + NROWS * GAPT + 1) { if (t0 <= 0.5 + NROWS * GAPT + 1) S._once('dawn', 'First light', 'It came over the wall and down on to the rows, and as it got to each of them the row gave its note, once, very low, and was quiet.' + (S.done ? '' : ' Some of them had none to give.'), 8); if (t > 24) { this.dawn = -1; this.k.fill(0); } }
    }
    // ---- last light, from the one place
    const ho = Math.hypot(p.x - F.x, p.z - F.z); this.dusk = smoothstep(0.685, 0.735, ph) * smoothstep(0.825, 0.79, ph); S.uMe.value.set(p.x, p.z, this.dusk);
    if (this.dusk > 0.6 && ho < 1.6) { this.at += dt; if (this.at > 1.2) S._once('dusk', 'Where they look', 'The sun is low enough, and every stamp in the field has it at once, all thirteen rows. One step to the side and most of them go out. They were set to be seen from here.', 8); } else this.at = 0;
    // ---- the middle of the night
    this.still = c.speed < 0.12 && c.state !== 'air' && near < 5 ? this.still + dt : 0; this.br = damp(this.br, night > 0.6 && S.hush < 0.3 && this.still > 3.5 && !S.song.n && !S.song.fin ? 1 : 0, 0.5, dt); this.bph += dt * 1.45;
    if (this.br > 0.75 && this.still > 11) S._once('breath', 'Kept still', 'The nearest of them are coming up a little and going down again, slowly. It takes some while to notice that it is in time with your own breath.', 8);
    // ---- answered, afterwards
    this.wait -= dt; if (S.done && c.speed > 0.5 && c.speed < 5.6 && near < 1 && this.wait <= 0 && !S.song.n && !S.song.fin) {
      const f = toField(p.x, p.z, this._f), i = Math.round((f.R - R0) / DR); if (i >= 0 && i < NROWS) { const r = ROWS[i], k = Math.round((f.a - r.a0) / r.da); if (k >= 0 && k < r.n) { const id = r.first + k, J = S.jars; if (id !== this.last && Math.hypot(p.x - J.x[id], p.z - J.z[id]) < 0.96) { this.last = id; this.wait = 0.22; S.song.env[id] = Math.max(S.song.env[id], 0.85); S.song.wm[id] = 0.5; jarRing(S.S, _p.set(J.x[id], J.y[id] + J.h[id], J.z[id]), i, 0.3, 0.7); } } }
    }
  }
  /** The part of row i nearest him. */
  _near(i, p) { const f = toField(p.x, p.z, this._f), r = ROWS[i], a = Math.max(r.a0, Math.min(r.a1, f.a)); return _p.set(F.x + Math.cos(a) * r.R, r.y + 1.3, F.z + Math.sin(a) * r.R); }
  /** What the hour adds to a jar's own light. */
  add(i, q, id, p) {
    let g = this.k[i] * 0.55; if (this.br > 0.02) { const J = this.site.jars, d2 = (J.x[id] - p.x) ** 2 + (J.z[id] - p.z) ** 2; if (d2 < 64) g += this.br * 0.5 * (1 - d2 / 64) * (0.5 + 0.5 * Math.sin(this.bph)) ** 2; } return g;
  }
  /** At first light: what stands over its mouth. */
  breath(H, i, q, id, p, t) {
    const J = this.site.jars, d2 = (J.x[id] - p.x) ** 2 + (J.z[id] - p.z) ** 2; if (d2 > 900) return; const u = (t * 0.11 + ((id * 0.618) % 1)) % 1, a = this.mist * (1 - d2 / 900) * Math.sin(u * Math.PI) * 0.085;
    H.add(J.x[id] + 0.12 * Math.sin(t * 0.3 + id), J.y[id] + J.h[id] + 0.06 + 0.5 * u, J.z[id], 0.4 + 0.7 * u, a, 0.55 + 0.4 * clamp01(this.k[i]));
  }
}
