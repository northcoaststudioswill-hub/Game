// The look of each place in the First Stratum: a colour grade, a valley haze and how "written" the
// land still is, blended by where he stands. Read by render/post.js. The choices follow WORLD.md:
//
//  - The valley is written land: fired clay and sediment under an afternoon sun. Shadows never go black
//    (clay never does); they take the teal of the listening jars' glaze, highlights the cream of slip.
//  - The Bright Door is where he was rebuilt, warm and close. The passage is cut through the first layer.
//  - The Clay Shelf is terracotta and kiln warmth. Ahn-Velu, the Hollow, is the Ouren's home: richer,
//    glazed, with a low mist that holds the sound. Rhu-Liri, the stream, is cooler and wet.
//  - The Makers' Walls are the past: dust, sepia, less colour. The Warm Stone is golden.
//  - Past the Mouth (the arch) is "the part we never wrote": colour drains, the light goes paper-pale,
//    and at the Edge, Where the Land Stops Listening, the lowlands below are blank, an unfinished
//    survey drawing. (The blank lowlands themselves are drawn by the post pass, from depth.)
//
// Each mood is a set of plain numbers; anything a mood leaves out comes from BASE.

import { PLACES } from './places.js';
import { smoothstep } from '../core/math.js';

export const BASE = {
  exp: 1.0,                     // exposure
  wb: [1.03, 1.0, 0.95],        // white balance (linear multipliers)
  sat: 1.08, con: 1.03,         // saturation, contrast (display space)
  lift: [0.026, 0.044, 0.05],   // shadow tint (the jars' teal)
  gain: [1.04, 1.0, 0.94],      // highlight tint (cream slip)
  haze: 1.0,                    // valley haze density
  hazeCol: [1.0, 0.92, 0.78],   // haze colour (lit by the sun)
  vig: 0.24,                    // vignette
  blank: 0.0,                   // how unwritten everything looks (0 written, 1 a blank page)
  shafts: 1.0,                  // sun shafts
};

export const MOODS = {
  chamber: { exp: 1.04, wb: [1.08, 1.0, 0.88], sat: 0.96, con: 1.04, lift: [0.034, 0.024, 0.014], gain: [1.05, 1.0, 0.92], haze: 0.0, vig: 0.42, shafts: 1.3 },
  passage: { exp: 0.98, wb: [1.06, 1.0, 0.9], sat: 0.9, con: 1.1, lift: [0.03, 0.022, 0.014], haze: 0.3, vig: 0.46 },
  terrace: { wb: [1.05, 1.0, 0.93], sat: 1.08 },
  shelf: { wb: [1.07, 0.99, 0.9], sat: 1.1, lift: [0.03, 0.022, 0.016], gain: [1.04, 0.99, 0.93], vig: 0.26 },
  basin: {},
  hollow: { sat: 1.13, wb: [1.0, 1.0, 0.97], lift: [0.01, 0.03, 0.034], gain: [1.03, 1.0, 0.95], haze: 1.35, hazeCol: [0.85, 0.83, 0.74] },
  bridge: { wb: [0.98, 1.0, 1.02], sat: 1.04, lift: [0.008, 0.028, 0.036], haze: 1.45, hazeCol: [0.82, 0.84, 0.8] },
  pool: { wb: [0.99, 1.0, 1.01], sat: 1.09, lift: [0.008, 0.03, 0.036], haze: 1.35, hazeCol: [0.83, 0.85, 0.8] },
  dais: { exp: 1.03, wb: [1.07, 1.0, 0.9], gain: [1.06, 1.0, 0.9], sat: 1.02 },
  ruins: { sat: 0.84, wb: [1.05, 1.0, 0.9], con: 1.02, lift: [0.03, 0.025, 0.018], haze: 1.6, hazeCol: [0.92, 0.82, 0.66] },
  chimneys: { wb: [0.99, 1.0, 1.01], con: 1.12, haze: 0.8 },
  arch: { sat: 0.9, con: 1.03, blank: 0.12, haze: 1.2 },
  study: { sat: 0.78, con: 0.97, blank: 0.2, haze: 1.3, hazeCol: [0.92, 0.9, 0.85] },
  stand: { sat: 0.77, con: 0.98, blank: 0.2, haze: 1.3, hazeCol: [0.92, 0.9, 0.85], vig: 0.22 },
  row: { exp: 1.03, sat: 0.74, con: 0.97, blank: 0.24, haze: 1.5, hazeCol: [0.92, 0.9, 0.85], vig: 0.2 },
  // the way out east: older dry stone, then the long warm haze of the low country opening up below
  gate: { sat: 0.94, wb: [1.04, 1.0, 0.92], con: 1.06, haze: 1.1, vig: 0.3 },
  kolu: { exp: 1.02, wb: [1.06, 1.0, 0.9], sat: 1.0, gain: [1.05, 1.0, 0.92], haze: 1.5, hazeCol: [0.96, 0.86, 0.7] },
  row18: { sat: 0.82, con: 1.04, lift: [0.012, 0.03, 0.036], haze: 1.4, hazeCol: [0.86, 0.86, 0.8], vig: 0.3 },
  waydown: { exp: 1.05, wb: [1.07, 1.0, 0.89], sat: 1.04, gain: [1.06, 1.0, 0.9], haze: 1.8, hazeCol: [0.98, 0.86, 0.7], vig: 0.16, shafts: 1.25 },
  overlook: { exp: 1.04, sat: 0.8, con: 0.98, blank: 0.18, haze: 1.4, hazeCol: [0.9, 0.88, 0.82], vig: 0.18 },
  // down the Makers' stair: the haze stands up round him as he goes down into it, warm; then banks of dry beds, close and
  // plain; the Round is walled in, and harder to look at
  stairmid: { exp: 1.04, wb: [1.06, 1.0, 0.9], sat: 1.02, gain: [1.05, 1.0, 0.91], haze: 1.8, hazeCol: [0.97, 0.86, 0.71], vig: 0.18, shafts: 1.2 },
  stairfoot: { exp: 1.01, wb: [1.06, 1.0, 0.91], sat: 1.0, gain: [1.05, 1.0, 0.92], haze: 1.5, hazeCol: [0.96, 0.86, 0.71], vig: 0.27 },
  domes: { wb: [1.04, 1.0, 0.93], sat: 0.9, con: 1.02, haze: 1.5, hazeCol: [0.93, 0.86, 0.73] },
  round: { wb: [1.05, 1.0, 0.9], sat: 0.92, con: 1.09, lift: [0.03, 0.028, 0.022], haze: 1.1, hazeCol: [0.94, 0.84, 0.68], vig: 0.32 },
  // Ahn-Meru: nothing there makes a sound, and the colour has gone quiet with it: pale, level, dust in the air and no
  // wind in it. The one household in its dome is still warm clay
  cleft: { wb: [1.01, 1.0, 0.97], sat: 0.88, con: 1.08, haze: 1.0, hazeCol: [0.9, 0.86, 0.78], vig: 0.36 },
  meru: { exp: 1.03, wb: [1.01, 1.0, 0.97], sat: 0.84, con: 1.0, lift: [0.03, 0.034, 0.034], gain: [1.02, 1.0, 0.97], haze: 1.5, hazeCol: [0.91, 0.89, 0.83], vig: 0.2, shafts: 0.8 },
  brann: { exp: 1.03, wb: [1.06, 1.0, 0.91], sat: 0.98, lift: [0.034, 0.026, 0.018], haze: 0.9, vig: 0.33, shafts: 1.2 },
  fallenspire: { sat: 0.8, con: 1.03, haze: 1.3 },
  spirefloor: { sat: 0.78, con: 1.06, haze: 1.3, vig: 0.27 },
  // the Clay Pits: raw clay, cut and never fired; the further down, the cooler and wetter
  pits: { wb: [1.05, 0.995, 0.92], sat: 1.02, con: 1.05, lift: [0.03, 0.026, 0.021], haze: 1.2, hazeCol: [0.94, 0.85, 0.73], vig: 0.22 },
  pithead: { exp: 1.02, wb: [1.06, 1.0, 0.91], sat: 1.04, haze: 1.4, vig: 0.18 },
  bench2: { sat: 1.03, con: 1.08, haze: 1.2, vig: 0.26 },
  pitstair: { con: 1.1, haze: 1.0, vig: 0.34 },
  pitfloor: { wb: [0.99, 1.0, 1.0], sat: 0.95, con: 1.05, lift: [0.012, 0.028, 0.034], haze: 1.45, hazeCol: [0.85, 0.85, 0.79], vig: 0.31 },
  // the Low Country (low/plan.js): wide, dry and high-skied; under the Way-House's roof it is shade and warm clay; the
  // Rows are kept cool and quiet, the town wet and green, the kiln's hill baked; and north, the page nobody wrote on
  low: { exp: 1.03, wb: [1.05, 1.0, 0.92], sat: 1.05, con: 1.06, gain: [1.05, 1.0, 0.92], haze: 0.3, hazeCol: [0.94, 0.85, 0.72], vig: 0.18, shafts: 1.15 },
  lowhouse: { exp: 1.16, wb: [1.07, 1.0, 0.89], sat: 1.06, con: 1.02, lift: [0.036, 0.03, 0.022], haze: 0.8, vig: 0.3, shafts: 1.5 },
  lowrows: { wb: [0.99, 1.0, 1.0], sat: 0.98, lift: [0.01, 0.034, 0.04], haze: 1.3, hazeCol: [0.86, 0.88, 0.82], vig: 0.24 },
  lowtown: { wb: [0.98, 1.0, 1.02], sat: 1.06, con: 1.06, lift: [0.008, 0.03, 0.038], haze: 1.4, hazeCol: [0.82, 0.86, 0.82], vig: 0.24 },
  lowkiln: { exp: 1.02, wb: [1.09, 0.99, 0.87], sat: 1.1, con: 1.08, lift: [0.034, 0.022, 0.014], gain: [1.06, 0.99, 0.9], haze: 1.0, hazeCol: [1.0, 0.84, 0.66], vig: 0.24 },
  lowblank: { exp: 1.05, sat: 0.74, con: 0.97, gain: [1.0, 1.0, 0.98], blank: 0.2, haze: 1.4, hazeCol: [0.92, 0.91, 0.86], vig: 0.16 },
  hod: { exp: 1.04, wb: [1.04, 1.0, 0.94], sat: 0.98, con: 1.05, haze: 0.6, hazeCol: [0.93, 0.87, 0.77], vig: 0.16 },
};

const KEYS = Object.keys(BASE);
const lerpInto = (o, m, k) => {
  for (const key of KEYS) {
    const v = m[key]; if (v === undefined) continue;
    if (Array.isArray(v)) for (let i = 0; i < v.length; i++) o[key][i] += (v[i] - o[key][i]) * k;
    else o[key] += (v - o[key]) * k;
  }
};
export const cloneMood = (m = BASE) => Object.fromEntries(KEYS.map((k) => [k, Array.isArray(m[k]) ? [...m[k]] : m[k]]));

// largest places first, so the most specific one is blended last and wins
const ORDER = PLACES.filter((p) => MOODS[p.id]).sort((a, b) => b.r - a.r);

/** The mood at (x, z), written into `out`. */
export function moodAt(x, z, out = cloneMood()) {
  for (const k of KEYS) { if (Array.isArray(BASE[k])) for (let i = 0; i < 3; i++) out[k][i] = BASE[k][i]; else out[k] = BASE[k]; }
  for (const p of ORDER) {
    const d = Math.hypot(x - p.x, z - p.z), w = 1 - smoothstep(p.r * 0.55, p.r * 1.15, d);
    if (w > 0) lerpInto(out, MOODS[p.id], w);
  }
  // the further north past the arch, the less of it was ever written
  out.blank += smoothstep(-34, -56, z) * 0.08;
  return out;
}

/** Eases `cur` toward `target` (rate per second). */
export function easeMood(cur, target, rate, dt) {
  const k = 1 - Math.exp(-rate * dt);
  lerpInto(cur, target, k);
  return cur;
}
