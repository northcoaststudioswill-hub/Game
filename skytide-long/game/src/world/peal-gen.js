// Route generator for The Peal. Pure maths, no scene: every step is drawn from what METRICS says Tolly can do from the step before. Owned by Juno.
import { rng } from './kit.js';
import { METRICS as M } from '../player/metrics.js';
const TAU = Math.PI * 2;
export const BANDS = [
  { name: 'Low bells', mix: { gong: 6, plate: 4 } },
  { name: 'Drifters', mix: { drifter: 5, gong: 3, plate: 3 } },
  { name: 'Warm vents', mix: { vent: 3, gong: 4, plate: 3, spring: 1 } },
  { name: 'Brittle reef', mix: { crumble: 5, gong: 4, drifter: 1 } },
  { name: 'Moorings', mix: { slider: 4, gong: 4, spring: 2 } },
  { name: 'Above the sky', mix: { gong: 5, drifter: 3, crumble: 3, slider: 2, vent: 2, spring: 2 } },
];
export const bandOf = h => Math.floor(Math.max(0, h) / 50);
export const HANG = { gong: 1, drifter: 1 };                  // things you ring; everything else you stand on
const LIFT = { vent: 9.5, spring: 5.6 };                      // extra height some footholds throw you
// [horizontal min, max, vertical min, max] from one piece to the next. Vertical is to the top of a plate or the centre of a ringable.
export function span(a, b, hard = 0) {
  const hang = !!HANG[b.type], k = 1 + hard * .12;
  if (HANG[a.type]) return hang ? [3.8, 6.2 * k, 3, 4.8 * k] : [3.6, 5.2, -.2, 1.5];
  if (LIFT[a.type]) return hang ? [3.5, 5.2, LIFT[a.type] - .5, LIFT[a.type] + 1.8] : [3.6, 5, LIFT[a.type] - 4, LIFT[a.type] - 2.4];
  return hang ? [3.6, 5.6 * k, 3.6, 5.6] : [4, 5.4, 1.5, 2.4];
}
// The promise the generator makes, checked again by tools/test-peal.mjs for thousands of steps. Uses reach, not the generator's own ranges.
export function reachable(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, h = Math.hypot(dx, dz), dy = b.y - a.y, slide = (a.slide || 0) + (b.slide || 0);
  const feet = HANG[a.type] ? a.y - 2 + M.ringHeight : a.y + (LIFT[a.type] || M.jumpHeight);      // worst case: rung from straight below
  if (HANG[b.type]) return Math.hypot(h + slide, b.y - (feet + .75)) < M.zipRange - .8;           // one jump or launch, then one throw
  return b.y < feet - .2 && h + slide - (a.r || 0) - (b.r || 0) < (HANG[a.type] ? 6 : M.easyGap); // no air jump needed: that stays yours as a spare
}
export function createRoute(seed) {
  const R = rng(seed), nodes = [{ i: 0, type: 'rest', x: 9, y: .4, z: 0, r: 3.4, a: 0, band: 0 }]; let dir = R() < .5 ? 1 : -1, last = '', run = 0, bandDone = 0;
  const pick = mix => { let t = 0; for (const k in mix) t += mix[k]; let v = R() * t; for (const k in mix) if ((v -= mix[k]) <= 0) return k; return 'gong'; };
  function next() {
    const p = nodes.at(-1), h = p.y, band = bandOf(h), n = Math.floor(h / 50), B = BANDS[Math.min(band, BANDS.length - 1)], hard = Math.min(1, h / 400); let type;
    if (n > bandDone) { type = 'rest'; bandDone = n; dir = R() < .5 ? dir : -dir; }
    else { do type = pick(B.mix); while ((type === last && (type === 'vent' || type === 'spring' || (run >= (HANG[type] ? 4 : 2)))) || (p.type === 'rest' && type === 'vent')); }
    const b = { i: nodes.length, type, band }; if (type === 'rest') b.r = 3.2; else if (type === 'plate') b.r = 1.9 - hard * .4; else if (type === 'crumble') b.r = 1.8; else if (type === 'vent') b.r = 2.2; else if (type === 'spring') b.r = 1.6; else if (type === 'slider') { b.r = 1.7; b.slide = 1.1; b.ph = R() * TAU; }
    const s = span(p, b, hard), hor = s[0] + (s[1] - s[0]) * R() + (HANG[type] ? 0 : Math.max(0, b.r - 2) * .7), dy = s[2] + (s[3] - s[2]) * R(), rad = Math.min(10.5, Math.max(7.6, Math.hypot(p.x, p.z) + (R() - .5) * 2.4)), r0 = Math.hypot(p.x, p.z);
    const c = Math.min(1, Math.max(-1, (r0 * r0 + rad * rad - hor * hor) / (2 * r0 * rad))); b.a = p.a + dir * Math.acos(c);          // the angle that puts it exactly `hor` away
    b.x = Math.cos(b.a) * rad; b.z = Math.sin(b.a) * rad; b.y = p.y + dy; run = type === last ? run + 1 : 1; last = type; nodes.push(b); return b;
  }
  return { nodes, upTo(h) { const out = []; while (nodes.at(-1).y < h) out.push(next()); return out; } };
}
