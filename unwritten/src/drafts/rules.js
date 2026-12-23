// Lines ruled across the ground: a Draft's stroke that cannot be turned aside.
//
// The Makers ruled the blank before they drew on it (the perspective lines of the Margin, study.js). A
// Scrawl that has watched that long enough does it too: it goes down on its haunches, lays its worked hand
// flat on the ground with the dead one braced across it for a straightedge, rules a line across his way,
// faint at first, then presses it in black, and pushes it at him over the ground, the whole width at once.
// A line on the ground is not something a blow can turn: jump it as it comes, or dodge through it.
//
// Each rule: laid (faint construction, the warning) → pressed (heavy, hatched, the low rasp; it is decided) →
// sliding (it crosses the ground at him) → spent (it stays a moment where it stopped, fading).

import * as THREE from 'three';
import { cue } from './cues.js';

const MAX = 4, SEGS = 120, PTS = 9;
const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const BOIL = 12, clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
/** How far ahead of a Draft's middle the line is laid (m): its hands go there (motion.js). A bigger figure's hands come
 *  down further out (`at`): its line is drawn from there, and gives that lead back over its first metre and a half, so that
 *  what it reaches, and when, is the same for all of them. */
export const RULE_AT = 0.9;

export class Rules {
  constructor(D) {
    this.D = D; this.list = [];
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(MAX * SEGS * 6); this.col = new Float32Array(MAX * SEGS * 6);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    this.mesh = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.name = 'draft-rules';
    this._step = -1; this.ys = new Float32Array(PTS);
  }

  /** A line laid at the feet of Draft s, square to `yaw` (the way it will be pushed). */
  lay(s, yaw, o = {}) {
    if (this.list.length >= MAX) this.list.shift();
    const dx = Math.sin(yaw), dz = Math.cos(yaw);
    const E = (o.hw || 3.2) + 0.25;
    const r = {
      from: s, ox: s.pos.x + dx * RULE_AT, oz: s.pos.z + dz * RULE_AT, oy: s.pos.y, dx, dz, px: -dz, pz: dx,
      hw: o.hw || 3.2, speed: o.speed || 7, max: o.max || 10, dmg: o.dmg || 14, d: 0, prevD: 0, gap: (o.at || RULE_AT) - RULE_AT,
      phase: 'laid', t: 0, fade: 1, seed: (s.seed * 53 + this.D.time * 100) | 0, done: false, ys: null,
      a: -E, b: E, ink: 9,                             // how much of it is drawn yet (a hand ruling it: scrawl.js), and how far the black has run out along it
    };
    this.list.push(r); this._step = -1;
    return r;
  }
  press(r) { r.phase = 'pressed'; r.t = 0; r.ink = 0.5; r.b = r.hw + 0.25; r.a = -r.b; this._step = -1; }
  release(r) { r.phase = 'slide'; r.t = 0; if (r.from.dist < 20) cue(this.D.app.sound, 'ruling', r.from.pos, r.max / 10); }
  cancel(r) { if (r && r.phase !== 'spent') { r.phase = 'spent'; r.t = 0; } }
  clear() { this.list.length = 0; this.mesh.geometry.setDrawRange(0, 0); }

  update(dt) {
    if (!this.list.length) return;
    const D = this.D, A = D.app, c = A.controller;
    for (const r of this.list) {
      r.t += dt;
      if (r.phase === 'slide') {
        r.prevD = r.d; r.d = Math.min(r.max, r.d + r.speed * dt);
        // does it cross him this frame?
        if (!r.done) {
          const ex = c.pos.x - r.ox, ez = c.pos.z - r.oz, a = ex * r.dx + ez * r.dz, b = ex * r.px + ez * r.pz;
          if (Math.abs(b) < r.hw + 0.3 && a > r.prevD - 0.35 && a <= r.d + 0.35) {
            r.done = true;
            const W = D.world.collision, g = W.groundHeight(c.pos.x, c.pos.z, c.pos.y + 0.3);
            const airborne = (c.state === 'air' || c.state === 'climb' || (c.state === 'attack' && c.attackIndex === 4 && !c.plungeLanded)) && c.pos.y - g > 0.12;
            if (airborne) D.note('rule-jumped');
            else D.hurtPlayer(r.from, r.dmg, 6, { unparry: true });
          }
        }
        r.ink = 9; if (r.d >= r.max) { r.phase = 'spent'; r.t = 0; }
      } else if (r.phase === 'pressed') r.ink += dt * 20;
      else if (r.phase === 'spent') r.fade = Math.max(0, 1 - r.t / 1.6);
    }
    this.list = this.list.filter((r) => r.fade > 0);
    const step = Math.floor(D.time * BOIL);
    if (step !== this._step || this.list.some((r) => r.phase === 'slide' || r.ink < r.hw)) { this._step = step; this.draw(step); }
  }

  draw(step) {
    const P = this.pos, C = this.col, W = this.D.world.collision; let n = 0;
    const seg = (ax, ay, az, bx, by, bz, cr, cg, cb) => {
      if (n >= MAX * SEGS) return; const o = n * 6;
      P[o] = ax; P[o + 1] = ay; P[o + 2] = az; P[o + 3] = bx; P[o + 4] = by; P[o + 5] = bz;
      C[o] = C[o + 3] = cr; C[o + 1] = C[o + 4] = cg; C[o + 2] = C[o + 5] = cb; n++;
    };
    for (const r of this.list) {
      const heavy = r.phase !== 'laid', k = r.fade;
      const ink = heavy ? 0.018 : 0.11, cr = ink + (1 - k) * 0.25, cg = ink * 0.85 + (1 - k) * 0.23, cb = ink * 0.8 + (1 - k) * 0.21;
      const dd = r.d + r.gap * Math.max(0, 1 - r.d / 1.5), cx = r.ox + r.dx * dd, cz = r.oz + r.dz * dd;
      // the ground under it, sampled along its length on each redraw (twelve a second), never per frame per point
      if (!r.ys || r._yStep !== step) {
        r._yStep = step; r.ys = r.ys || new Float32Array(PTS);
        for (let i = 0; i < PTS; i++) { const u = (i / (PTS - 1) - 0.5) * 2 * r.hw; r.ys[i] = W.groundHeight(cx + r.px * u, cz + r.pz * u, r.oy + 1.5) + 0.035; }
      }
      const j = (i) => (hash(r.seed + step * 17 + i) - 0.5) * 0.03, E = r.hw + 0.25;
      const at = (u) => { const q = clamp((u / E * 0.5 + 0.5) * (PTS - 1), 0, PTS - 1.001), i = q | 0; return r.ys[i] + (r.ys[i + 1] - r.ys[i]) * (q - i); };
      // the line itself, ruled: overshooting both ends, drawn twice (three times once pressed); as much of it as the hand
      // has drawn, and black as far as it has been pressed
      for (let w = 0; w < (heavy ? 3 : 2); w++) {
        const off = (w - 1) * 0.018;
        for (let i = 0; i < PTS - 1; i++) {
          const u0 = Math.max(r.a, (i / (PTS - 1) - 0.5) * 2 * E), u1 = Math.min(r.b, ((i + 1) / (PTS - 1) - 0.5) * 2 * E); if (u1 - u0 < 1e-3) continue;
          const f = !heavy ? (r.b - r.a < r.hw * 2 && u0 < r.a + 1 ? -0.08 : w * 0.05) : Math.abs(u0 + u1) * 0.5 > r.ink ? 0.09 : 0; if (f && w && heavy) continue;
          seg(cx + r.px * u0 + r.dx * off + j(i + w * 40), at(u0), cz + r.pz * u0 + r.dz * off, cx + r.px * u1 + r.dx * off, at(u1), cz + r.pz * u1 + r.dz * off + j(i + w * 40 + 9), cr + f, cg + f, cb + f);
        }
      }
      // pressed: hatched across, short strokes leaning the way it will go; pushed, they stand up off the ground ahead of it
      if (heavy) for (let i = 0; i <= 22; i++) {
        const u = (i / 22 - 0.5) * 2 * r.hw; if (Math.abs(u) > r.ink) continue;
        const yi = at(u), l = 0.16 + 0.1 * hash(r.seed + i), x = cx + r.px * u, z = cz + r.pz * u, up = r.phase === 'slide' ? Math.min(1, r.t * 8) : r.phase === 'spent' ? Math.max(0, 1 - r.t * 4) : 0;
        seg(x - r.dx * l * 0.3 + j(i + 70), yi, z - r.dz * l * 0.3, x + r.dx * l + r.px * 0.06, yi + 0.02 * up, z + r.dz * l + r.pz * 0.06, cr, cg, cb);
        if (up > 0) { const v = u + 0.13, h = (0.14 + 0.12 * hash(r.seed + i + step * 3)) * up, x1 = cx + r.px * v, z1 = cz + r.pz * v; seg(x1, yi, z1, x1 + r.dx * (0.1 + h * 0.5) + r.px * 0.03, yi + h, z1 + r.dz * (0.1 + h * 0.5) + r.pz * 0.03, cr, cg, cb); }
      }
      // where it has been: faint ruled guides left behind every metre and a half
      for (let g = 1.5; g < r.d; g += 1.5) {
        const gx = r.ox + r.dx * g, gz = r.oz + r.dz * g, y = r.ys[PTS >> 1];
        seg(gx - r.px * r.hw * 0.8, y, gz - r.pz * r.hw * 0.8, gx + r.px * r.hw * 0.8, y, gz + r.pz * r.hw * 0.8, 0.28, 0.26, 0.24);
      }
    }
    this.mesh.geometry.setDrawRange(0, n * 2);
    this.mesh.geometry.attributes.position.needsUpdate = true;
    this.mesh.geometry.attributes.color.needsUpdate = true;
  }

  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
