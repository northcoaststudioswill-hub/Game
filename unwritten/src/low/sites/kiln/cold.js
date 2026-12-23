// The kiln gone out. What the fire did in it the wind does now: when a gust comes over the hill it goes in at the mouth
// and up through the chambers, and each of them sounds as it passes, from the lowest and deepest to the stack, and breathes a
// little ash from its stoke-holes. (By night the glass that ran on the brick holds some light: fired.js uCold.)

import * as THREE from 'three';
import { smoothstep } from '../../../core/math.js';
import { CH, STOKES, STACK, BROW, profH, toS, toP, wx, wz } from './plan.js';
import { COLD } from './fired.js';
import { flueNote } from './voices.js';

const STEP = 0.62;
export class Cold {
  constructor(site) { this.site = site; this.run = -1; this.n = 0; this.armed = true; this.times = 0; this._v = new THREE.Vector3(); this.told = false; }
  update(dt, ctx) {
    const H = this.site.heat, W = this.site.low.wild, g = W ? W.gust : 0, night = ctx.night || 0, out = H.out ? smoothstep(20, 50, H.outT) : 0;
    COLD.uCold.value = out * smoothstep(0.25, 0.9, night);
    if (H.out && H.outT < 60 && H.outT > 0) return; if (!H.out) return;
    if (g > 0.6 && this.armed) { this.armed = false; this.run = 0; this.n = 0; this.k = 0.5 + 0.5 * g; this.times++; } else if (g < 0.25) this.armed = true;
    if (this.run < 0) return; this.run += dt; const S = ctx.sound, P = this.site.stoker.puffs;
    while (this.run >= 0 && this.run > this.n * STEP) {
      const i = this.n++; if (i > 6) { this.run = -1; const s = toS(ctx.pos.x, ctx.pos.z), p = toP(ctx.pos.x, ctx.pos.z); if (!this.told && s > -10 && s < 112 && Math.abs(p) < 24) { this.told = true; this.site.toast('The wind in it', '<i>It goes in at the mouth and up through the chambers, one after another, the way the fire did.</i>', 6); } break; }
      const C = CH[i], v = C ? this._v.set(wx(C.s, 0), C.f + 3, wz(C.s, 0)) : this._v.set(wx(STACK.s, 0), BROW + 12, wz(STACK.s, 0)); if (S) flueNote(S, v, i, this.k * (0.7 + 0.3 * night));
      if (C && P) for (const q of STOKES[i] || []) P.spawn(wx(C.s + q[0], q[1]), C.f + C.H * profH(Math.hypot(q[0] / C.a, q[1] / C.b)) + 0.4, wz(C.s + q[0], q[1]), 7, 1.1, 1.1, -0.2, 2.2);
    }
  }
}
