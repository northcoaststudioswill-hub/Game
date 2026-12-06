// The light of the Hollow's day. The Ouren's schedules already turn on a DAY-second clock (village.js):
// the dawn song at 0.00, chores, midday at the Mouth around 0.42, the evening song at 0.76, the
// gathering at 0.90. This module turns that same phase into the light, so their day is visible:
//
//   0.00 dawn        low warm sun in the east, long shadows, pale rose haze
//   0.40 midday      the slice's original afternoon look (high, cream-white sun)
//   0.76 evening     the sun goes down while Oru sings; amber, then rose
//   0.84 to 0.97     night: a cool, high moon; the jars' glaze glows; the hearths are lit
//
// Night is never black. Clay never goes black in this world, and the game must stay playable on a
// phone in sunlight: the moon is bright and the shadows stay teal.
//
// light(phase) returns plain numbers and colours; main.js applies them to the scene, the sky dome, the
// fog and the post grade.

import * as THREE from 'three';

const C = (h) => new THREE.Color(h);

// keyframes: [phase, values]. Colours as hex strings, angles in degrees.
//  az/el: the light's direction (sun by day, moon by night) · sun: its intensity · amb: hemisphere intensity
//  sunCol, hemiSky, hemiGround · zen/mid/hor: the sky dome · fog: fog colour · fogK: fog density multiplier
//  exp: exposure multiplier · wb: white balance multipliers · sat: saturation multiplier · glow: the jars' glaze glow
//  night: 0..1 (hearth lights, moths, the wave of light reads stronger)
const KEYS = [
  [0.00, { az: 60, el: 4, sun: 1.3, amb: 1.25, sunCol: '#ffc59a', hemiSky: '#d9c9c6', hemiGround: '#9a7a66', zen: '#7d98b3', mid: '#d9c3c0', hor: '#f2cfa8', fog: '#d9c4b2', fogK: 1.25, exp: 0.98, wb: [1.06, 0.98, 0.94], sat: 0.98, glow: 1.25, night: 0.25 }],
  [0.08, { az: 40, el: 18, sun: 2.1, amb: 1.6, sunCol: '#ffe0bd', hemiSky: '#d8d8cf', hemiGround: '#ad9278', zen: '#7eaab4', mid: '#c9d3c9', hor: '#ecd8bb', fog: '#dacfba', fogK: 1.1, exp: 1.0, wb: [1.04, 0.99, 0.95], sat: 1.0, glow: 1.0, night: 0 }],
  [0.40, { az: -45, el: 50, sun: 2.5, amb: 1.75, sunCol: '#fff0d1', hemiSky: '#d6ddd2', hemiGround: '#b59a7c', zen: '#7fb2b6', mid: '#bcd6cf', hor: '#e4dcc4', fog: '#d8d3bf', fogK: 1.0, exp: 1.0, wb: [1, 1, 1], sat: 1.0, glow: 1.0, night: 0 }],
  [0.66, { az: -78, el: 22, sun: 2.3, amb: 1.6, sunCol: '#ffdcae', hemiSky: '#d8d4c6', hemiGround: '#b39276', zen: '#7aa6b2', mid: '#cdd2c2', hor: '#efd6ae', fog: '#ddcfb4', fogK: 1.05, exp: 1.0, wb: [1.04, 0.99, 0.94], sat: 1.04, glow: 1.0, night: 0 }],
  [0.76, { az: -100, el: 5, sun: 1.5, amb: 1.25, sunCol: '#ffae78', hemiSky: '#cfb7b4', hemiGround: '#8e6c5c', zen: '#6f84a6', mid: '#d4aeaa', hor: '#f4bb8a', fog: '#d6b8a2', fogK: 1.2, exp: 0.98, wb: [1.11, 0.97, 0.88], sat: 1.1, glow: 1.3, night: 0.3 }],
  [0.80, { az: -108, el: 0, sun: 0.4, amb: 1.0, sunCol: '#ff9c78', hemiSky: '#a7a6ba', hemiGround: '#6e5c5a', zen: '#4c5f86', mid: '#9c90a6', hor: '#d79c86', fog: '#a99ca2', fogK: 1.25, exp: 0.95, wb: [1.02, 0.97, 1.0], sat: 0.95, glow: 1.7, night: 0.65 }],
  [0.84, { az: 150, el: 48, sun: 0.95, amb: 1.0, sunCol: '#b9cdf0', hemiSky: '#8ea2c2', hemiGround: '#5b5560', zen: '#26365a', mid: '#4b5e80', hor: '#7b85a0', fog: '#6e7a94', fogK: 1.15, exp: 0.96, wb: [0.95, 0.99, 1.07], sat: 0.84, glow: 2.2, night: 1 }],
  [0.96, { az: 120, el: 40, sun: 0.95, amb: 1.0, sunCol: '#b9cdf0', hemiSky: '#8ea2c2', hemiGround: '#5b5560', zen: '#26365a', mid: '#4b5e80', hor: '#7b85a0', fog: '#6e7a94', fogK: 1.15, exp: 0.96, wb: [0.95, 0.99, 1.07], sat: 0.84, glow: 2.2, night: 1 }],
  [0.985, { az: 75, el: 0, sun: 0.4, amb: 1.05, sunCol: '#e8a88a', hemiSky: '#b2a8b8', hemiGround: '#6e5c5a', zen: '#4d6088', mid: '#a597aa', hor: '#e0a888', fog: '#b0a0a2', fogK: 1.3, exp: 0.96, wb: [1.02, 0.97, 1.0], sat: 0.92, glow: 1.6, night: 0.6 }],
];
// colours parsed once
for (const [, k] of KEYS) for (const n of ['sunCol', 'hemiSky', 'hemiGround', 'zen', 'mid', 'hor', 'fog']) k[n] = C(k[n]);

const lerpA = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return a + d * t; };
const ease = (t) => t * t * (3 - 2 * t);

/** The light at a phase of the day (0..1), written into `out`. */
export function light(phase, out = blank()) {
  const p = ((phase % 1) + 1) % 1;
  let i = KEYS.length - 1;
  for (let j = 0; j < KEYS.length; j++) if (p >= KEYS[j][0]) i = j;
  const [p0, a] = KEYS[i], [p1r, b] = KEYS[(i + 1) % KEYS.length];
  const p1 = p1r <= p0 ? p1r + 1 : p1r;
  const t = ease(Math.min(1, Math.max(0, (p - p0) / (p1 - p0))));
  // the light swaps from sun to moon (and back) while it is dimmest: don't swing the direction across the sky
  const swap = (a.night < 0.5) !== (b.night < 0.5);
  out.az = swap ? (t < 0.5 ? a.az : b.az) : lerpA(a.az, b.az, t);
  out.el = swap ? (t < 0.5 ? a.el : b.el) : a.el + (b.el - a.el) * t;
  const dim = swap ? Math.abs(t - 0.5) * 2 : 1;                  // through the swap the light dips to nothing
  for (const n of ['amb', 'fogK', 'exp', 'sat', 'glow', 'night']) out[n] = a[n] + (b[n] - a[n]) * t;
  out.sun = (a.sun + (b.sun - a.sun) * t) * (swap ? ease(dim) : 1);
  for (const n of ['sunCol', 'hemiSky', 'hemiGround', 'zen', 'mid', 'hor', 'fog']) out[n].copy(a[n]).lerp(b[n], t);
  for (let k = 0; k < 3; k++) out.wb[k] = a.wb[k] + (b.wb[k] - a.wb[k]) * t;
  out.phase = p;
  return out;
}

export function blank() {
  return { az: 0, el: 45, sun: 2.5, amb: 1.75, fogK: 1, exp: 1, sat: 1, glow: 1, night: 0, wb: [1, 1, 1], phase: 0.4,
    sunCol: C('#fff'), hemiSky: C('#fff'), hemiGround: C('#fff'), zen: C('#fff'), mid: C('#fff'), hor: C('#fff'), fog: C('#fff') };
}

/** What the Ouren would call this part of the day (for the HUD and the sandbox). */
export function partOfDay(phase) {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.06 || p >= 0.985) return 'dawn';
  if (p < 0.3) return 'morning';
  if (p < 0.52) return 'midday';
  if (p < 0.72) return 'afternoon';
  if (p < 0.82) return 'evening';
  return 'night';
}
