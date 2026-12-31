/* FIGURES: fingers. A shape is fifteen numbers (poses.js); a hand eases from one to another, and a fist is always between where it was and closed */
import { J } from './skeleton.js'; import { SHAPES } from './poses.js';
const FIRST = [J.thuL, J.thuR];
export class Fingers {
  constructor() { this.cur = [SHAPES.relaxed.slice(), SHAPES.relaxed.slice()]; this.want = [null, null]; this.name = ['', '']; }
  /* a named shape for one hand (0 left, 1 right) that stays until it is taken back with '' */
  set(i, n) { if (n && !SHAPES[n]) throw new Error(`no hand shape "${n}". There are: ${Object.keys(SHAPES).join(' ')}`); this.name[i] = n || ''; }
  step(e, i, shape, grip, dt, t) {
    const c = this.cur[i], d = i ? -1 : 1, held = this.name[i] || shape, A = held ? SHAPES[held] : SHAPES.relaxed, B = held ? A : SHAPES.fist, g = held ? 0 : grip < 0.18 ? 0 : (grip - 0.18) / 0.82, q = 1 - Math.exp(-18 * dt), a = FIRST[i] * 3;
    for (let n = 0; n < 15; n++) c[n] += (A[n] + (B[n] - A[n]) * g - c[n]) * q;
    /* nobody's hand is quite still, unless he is afraid */
    const live = held === 'flat' || g > 0.5 ? 0 : 0.045; e[a] = c[1]; e[a + 1] = 0; e[a + 2] = -d * c[0]; e[a + 3] = c[1] * 0.4; e[a + 4] = 0; e[a + 5] = -d * c[2];
    for (let f = 0; f < 4; f++) { const o = a + 6 + f * 6, w = live * Math.sin(t * 0.8 + f * 0.7 + i * 2); e[o] = -c[5 + f * 3]; e[o + 1] = 0; e[o + 2] = -d * (c[3 + f * 3] + w); e[o + 3] = 0; e[o + 4] = 0; e[o + 5] = -d * (c[4 + f * 3] + w); }
  }
}
