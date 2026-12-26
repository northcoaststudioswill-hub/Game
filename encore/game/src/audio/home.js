// THE WAY HOME, in sound (Dov). Every mended thing is one note, and the notes are the tune: things heal in time with the fiddle at the farm.
// Nothing healed in this eighth: no note. Many healed: the melody, its chord above and below it. So the shop plays its own waltz once, from the gallery down.
const CH = { G: [43, 59, 62, 67], G7: [43, 59, 62, 65], D7: [38, 60, 62, 66], C: [36, 60, 64, 67], Am: [45, 57, 60, 64] }, BARS = 'G G D7 D7 D7 D7 G G G G7 C C Am D7 G G G D7 G G'.split(' '), E = 60 / 92 / 2;
const TUNE = 'D5:2 G5:2 B5:2 | A5:1 G5:1 F#5:1 G5:1 D5:2 | C5:2 F#5:2 A5:2 | G5:1 F#5:1 E5:1 F#5:1 D5:2 | C5:2 D5:2 F#5:2 | A5:2 C6:2 A5:2 | B5:4 A5:1 B5:1 | G5:4 -:2 | D5:2 G5:2 B5:2 | D6:1 C6:1 B5:1 A5:1 G5:1 F5:1 | E5:2 G5:2 C6:2 | E6:3 D6:1 C6:2 | B5:1 C6:1 A5:2 E5:2 | F#5:1 G5:1 A5:2 F#5:2 | G5:2 B5:1 A5:1 F#5:2 | G5:4 -:2 | D5:6 | A5:4 F#5:2 | G5:6 | G5:6';
const AT = []; { const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; let t = 0; for (const w of TUNE.split(/[ |]+/)) { const [n, k] = w.split(':'); if (n !== '-') AT[t] = N[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.at(-1) + 1); t += +k; } }
export function createHome(G, ctx, foley) {
  let on = false, slot = 0, t0 = 0, n = 0, mats = {}, floor = 4, sum = 0; const STEPS = BARS.length * 6, log = [];
  return {
    log, start() { foley.tuneUp(); on = true; slot = -1; n = sum = 0; mats = {}; t0 = 0; log.length = 0; }, end() { if (!on) return; on = false; for (const [m, g] of [[43, .5], [55, .4], [62, .3], [71, .3], [79, .35]]) foley.note(m, g, 'china', .05 + (m - 43) * .006, 0); },
    mend(e) { n++; sum++; const m = e.mat || 'china'; mats[m] = (mats[m] || 0) + 1; floor = Math.max(0, Math.min(4, Math.round((e.pos?.y || 0) / 11 - .1))); },
    tick(start) {
      if (!on) return; if (start != null) t0 = start; else if (!t0) t0 = ctx.currentTime; const now = ctx.currentTime, k = Math.floor((now + .07 - t0) / E); if (slot < 0) slot = k; if (k <= slot) return; slot = k; const at = Math.max(0, t0 + k * E - now), s = ((k % STEPS) + STEPS) % STEPS, c = CH[BARS[s / 6 | 0]], got = n; if (!got) return; n = 0;
      const mat = Object.entries(mats).sort((a, b) => b[1] - a[1])[0][0]; mats = {}; const loud = Math.min(.62, .3 + Math.log2(got) * .065), low = floor < 2 ? -12 : 0, P = (s % 5 - 2) * .22; log.push([+(now + at).toFixed(3), got, floor, mat]);
      if (AT[s] != null) { foley.note(AT[s] + (floor === 4 ? 12 : 0), .5 * loud, mat, at, 0); if (got > 5) foley.note(AT[s] + (floor === 4 ? 0 : 12), .2 * loud, 'china', at + .004, .2); } else if (got > 1 || s % 2 === 0) foley.note(c[1 + s % 3] + 12, .24 * loud, mat, at, P);
      if (got > 3) foley.note(c[1 + (s + 1) % 3] + 12 + low, .2 * loud, mat, at + E * .5, -P); if (got > 12) foley.note(c[1 + (s + 2) % 3] + 24, .13 * loud, 'china', at + E * .25, P * 1.5); if (s % 6 === 0 && sum > 8) foley.note(c[0] + 12, .34 * loud, 'china', at, -.1); if (floor < 3 && s % 6 && s % 2 === 0) foley.note(c[2], .16 * loud, mat, at, -.3);
    },
  };
}
