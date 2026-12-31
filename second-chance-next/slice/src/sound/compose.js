/* SOUND: what the band plays next. One bar at a time, from the song (score.js), the scene and a little chance; never the same bar twice in the same way.
   Pure: it writes notes in a list and touches nothing else, so a test can read a whole hour of it in a moment.
     compose(bar, S, rng, put)
       bar   bars since this arrangement began
       S     what the band is told: { arr, form (which bar of the song we are at), quiet (seconds since anything happened), tension 0..1, up (men standing), dark, hurt, last, choosing, nell, since (bars), stop }
       put(beat in the bar, instrument, pitch, beats, how loud 0..1, extra)
     ARR   every arrangement: { bpm, beats in a bar, per: bars of it to one bar of the song } */
import { SONG, TURN, TUNE, SAY, COMP, JUMP, WALTZ, HIS_WALTZ } from './score.js';
export const ARR = {
  before: { bpm: 144, beats: 4, per: 2 }, held: { bpm: 144, beats: 4, per: 2 }, alley: { bpm: 144, beats: 4, per: 2 }, shot: { bpm: 60, beats: 4, per: 1 }, terms: { bpm: 60, beats: 4, per: 1 },
  street: { bpm: 72, beats: 4, per: 1 }, roof: { bpm: 72, beats: 4, per: 1 }, ledge: { bpm: 60, beats: 4, per: 1 }, otis: { bpm: 66, beats: 4, per: 1 }, iggy: { bpm: 92, beats: 4, per: 1 }, teddy: { bpm: 108, beats: 3, per: 1 }, fight: { bpm: 144, beats: 4, per: 2 }, end: { bpm: 56, beats: 4, per: 1 }
};
const S16 = i => ((i % 16) + 16) % 16;
export const chordAt = (form, half) => S16(form) === 14 && half ? TURN : SONG[S16(form)];
/* the bass in two: a root to stand on, something to lean on, and a way into the next bar */
function two(form, put, rng, g = 1, busy = .5) {
  const c = chordAt(form), n = chordAt(form + 1), late = () => rng.range(-.006, .014); put(late(), 'bass', c.r, 1.75, .8 * g);
  if (S16(form) === 14) { put(2 + late(), 'bass', TURN.r, 1.7, .76 * g); return; }
  if (rng.next() < .86) put(2 + late(), 'bass', c.f, rng.next() < .5 ? 1.5 : 1, .66 * g);
  if (rng.next() < busy) { const way = n.r + (n.r < 34 ? 1 : rng.next() < .6 ? -1 : 2); put(rng.next() < .4 ? 3 : 3.66, 'bass', way, .5, .5 * g); } else if (rng.next() < .16) { put(3, 'bass', c.r + 12, .3, .42 * g); put(3.33, 'bass', c.f, .3, .4 * g); put(3.66, 'bass', c.r, .3, .44 * g); }
}
/* and walking, four in a bar, never standing still and never leaping about */
let at = 36, going = 1;
function walk(form, half, put, rng, g = 1) {
  const c = chordAt(form, half), n = half ? chordAt(form + 1) : chordAt(form, 1); let m = half ? at : c.r < 31 ? c.r + 12 : c.r;
  for (let k = 0; k < 4; k++) {
    if (k === 3) m = n.r + (n.r < 30 ? 12 : 0) + (at > n.r ? 1 : -1); else if (k || half) { let best = m, d = 99; for (let q = 29; q < 53; q++) { if (q === m || !c.s.includes(q % 12)) continue; const far = Math.abs(q - m), w = far + ((q - m) * going > 0 ? 0 : 3.5) + (far > 5 ? 6 : 0) + rng.next() * 2.4; if (w < d) { d = w; best = q; } } m = best; }
    if (m > 47) going = -1; if (m < 32) going = 1; put(k + rng.range(-.012, .012), 'bass', m, .92, (k === 0 ? .9 : k === 2 ? .84 : .76) * g); at = m;
  }
}
/* brushes: he never stops stirring; a tap on two and four, the foot with it, and now and then he skips */
function brush(put, rng, g = 1, busy = .3) {
  for (let q = 0; q < 4; q++) { put(q, 'stir', q % 2, 1.06, (q % 2 ? .62 : .46) * g); if (q % 2) { put(q + rng.range(0, .012), 'tap', 0, .4, rng.range(.26, .38) * g); put(q, 'foot', 0, .3, .34 * g); } if (rng.next() < busy * (q % 2 ? 1 : .5)) put(q + .66 + rng.range(-.01, .02), 'tap', 0, .3, rng.range(.12, .24) * g); }
  if (rng.next() < .5) put(0, 'kick', 0, .4, .22 * g);
}
/* the same hands, twice as fast */
function quick(bar, put, rng, g, heat) {
  const fill = bar % 4 === 3 && rng.next() < .4 + heat * .5; for (let q = 0; q < 4; q++) { const T = fill && q >= 2; if (!T) { put(q, heat > .6 ? 'ride_hard' : 'ride', 0, 1.6, (q % 2 ? .5 : .4) * g); if (q % 2 || rng.next() < heat * .3) put(q + .64, 'ride', 0, 1, .34 * g); put(q, 'stir', q % 2, .56, (q % 2 ? .6 : .4) * g); } if (q % 2) { put(q, 'foot', 0, .3, .46 * g); if (!T) put(q + .004, 'slap', 0, .4, rng.range(.2, .32) * g * (.7 + heat * .6)); } if (rng.next() < .16 + heat * .22) put(q + .64, 'tap', 0, .3, rng.range(.3, .5) * g); }
  const K = bar % 2 ? [0, 2.64] : [0, 1.64, 3.64]; for (const k of K) if (rng.next() < .45 + heat * .5) put(k, 'kick', 0, .4, (.34 + .3 * heat) * g);
  if (fill) { const F = rng.next() < .5 ? [2, 2.33, 2.66, 3, 3.33, 3.66] : [2, 2.64, 3, 3.64]; F.forEach((t, i) => put(t, i > F.length - 3 || i % 3 === 2 ? 'tom_hard' : 'slap', 0, .6, (.34 + .07 * i) * g)); } if (bar % 16 === 0 && bar && heat > .3) put(0, 'crash', 0, 3, .34 * g);
}
function chord(put, t, c, d, g, rng, inst = 'piano', drop = 0) { for (let j = 0; j < c.v.length - drop; j++) put(t + .012 * j + rng.range(0, .012), inst, c.v[j], d, g * (j === c.v.length - 1 - drop ? 1 : .8), (j - 1.5) * .16); }
function comp(form, put, rng, g = 1) { const c = chordAt(form); if (S16(form) === 14) { chord(put, 0, c, 1.7, .44 * g, rng); chord(put, 2, TURN, 1.6, .44 * g, rng); return; } const P = COMP[rng.int(COMP.length)]; for (const [t, d, v] of P) chord(put, t, c, d, v * g, rng, 'piano', rng.next() < .2 ? 1 : 0); }
/* a line of a tune that falls in this bar. up: how many semitones; hold: the notes are laid back a little, never the same twice */
function line(list, from, beats, put, inst, rng, g = 1, up = 0, k = 1) { for (let i = 0; i < list.length; i++) { const n = list[i], t = n[0] * k - from; if (t >= -.001 && t < beats - .001) put(t + rng.range(.01, .05), inst, n[1] + up, n[2] * k, n[3] * g * rng.range(.92, 1.06)); } }
const picks = [0, 0, 0, 0]; /* which answer, chosen as each four bars begin */
function say(form, put, inst, rng, g, up, beats = 4, k = 1, half = 0) { const four = S16(form) >> 2, list = SAY[four]; if (S16(form) % 4 === 0 && !half) { let p = rng.int(list.length); if (p === picks[four]) p = (p + 1) % list.length; picks[four] = p; } line(list[picks[four] % list.length], (S16(form) % 4) * 4 * k + half * beats, beats, put, inst, rng, g, up, k); }
/* the piano, in the hole the tune leaves */
function answer(form, put, rng, g) { const i = S16(form); if (i !== 1 && i !== 2 && i !== 9 && i !== 11 && i !== 15) return; if (rng.next() < .45) return; const c = chordAt(form); let m = 76 + rng.int(6); for (let k = 0, t = i === 2 ? 0 : 2; k < 3 + rng.int(2) && t < 3.9; k++, t += k % 2 ? .66 : .34) { while (!c.s.includes(m % 12)) m--; put(t, 'piano', m, k === 2 ? 1.2 : .5, rng.range(.26, .36) * g); m += rng.next() < .65 ? -2 : 3; } }

export function compose(bar, S, rng, put) {
  const A = ARR[S.arr], f = S.form, half = A.per === 2 ? bar % 2 : 0;
  switch (S.arr) {
    /* the night before anything had gone wrong: everybody, and quick */
    case 'before': { walk(f, half, put, rng, .95); quick(bar, put, rng, .92, .45); const J = JUMP[rng.int(JUMP.length)]; for (const [t, d, v] of J) chord(put, t, chordAt(f, half), d, v * .8, rng, v > .54 ? 'piano_hard' : 'piano'); line(TUNE, S16(f) * 4 + half * 2, 2, (t, i, m, d, v, e) => put(t * 2, i, m, d * 2, v, e), 'horn_hard', rng, 1.05); break; }
    /* somebody has hold of him: the same bar, over and over, until he is out of it */
    case 'held': { for (let q = 0; q < 4; q++) { put(q, 'bass', 24 + (q === 3 ? 1 : 12), .5, .8); put(q + .64, 'tom', 0, .5, .34 + S.tension * .3); } chord(put, .64, SONG[6], .3, .6, rng, 'piano_hard'); if (bar % 2) chord(put, 2.64, SONG[3], .3, .6, rng, 'piano_hard'); put(1, 'slap', 0, .4, .4); put(3, 'slap', 0, .4, .5); break; }
    /* off the street, out of the wind, and she is telling him the one about the goat */
    case 'alley': walk(f, half, put, rng, .8); for (let q = 0; q < 4; q++) { put(q, 'stir', q % 2, .56, (q % 2 ? .6 : .4)); if (q % 2) put(q, 'foot', 0, .3, .36); if (q === 3 && rng.next() < .5) put(q + .64, 'tap', 0, .3, .26); } if (bar % 4 === 2) chord(put, 1.64, chordAt(f, half), .5, .4, rng); break;
    /* everybody but the bass has stopped */
    case 'shot': if (bar < 3) { put(0, 'bass', 36, 3.6, .8 - bar * .16); if (bar < 2) put(2, 'bass', 24, 1.8, .5 - bar * .1); } break;
    /* being written down */
    case 'terms': { const low = [36, 36, 35, 36, 32, 32, 31, 31][bar % 8]; put(0, 'bass', low, 2.8, .62); if (bar % 2 && !S.choosing) put(2.5, 'bass', low + (bar % 4 === 1 ? 7 : 6), .8, .36); if (bar % 4 === 3 && !S.choosing) { put(1, 'piano', 85, .3, .3); put(1.5, 'piano', 84, 1.4, .26); } break; }
    case 'street': case 'roof': {
      const q = S.quiet, roof = S.arr === 'roof', ch = Math.floor(f / 16) % 4, thin = q < 80 ? 0 : q < 110 ? 1 : q < 140 ? 2 : q < 175 ? 3 : 4;
      if (thin === 4) { if (bar % 4 === 0) put(0, 'bass', chordAt(f).r, 3, .4); break; }                     // nobody left but him, one note in four bars, and the rain
      two(f, put, rng, roof ? .74 : .92, thin > 1 ? .2 : .5); if (!roof && thin < 3) brush(put, rng, S.since < 1 ? .7 : 1 - thin * .15, .3); else if (roof) for (const b of [1, 3]) put(b, 'foot', 0, .3, .2);
      if (thin < 2 && (S.since > 1 || !S.title)) comp(f, put, rng, roof ? .7 : ch === 1 ? .7 : .95);
      if (S.nell || thin || S.since < (S.title ? 0 : 2)) break;                                              // he does not play while she is talking
      if (ch === 0) { line(TUNE, S16(f) * 4, 4, put, 'horn', rng, roof ? .8 : 1); answer(f, put, rng, .9); } else if (ch === 1) say(f, put, 'piano', rng, .92, 0); else if (ch === 2) { if (S16(f) % 8 < 5) say(f, put, 'horn', rng, roof ? .74 : .94, 0); else answer(f, put, rng, 1); } else if (rng.next() < .5) answer(f, put, rng, .8);
      break;
    }
    case 'ledge': if (bar % 2 === 0) put(0, 'bass', bar % 4 ? 37 : 36, 5, .5); if (bar % 4 === 3) put(2, 'piano', 79, 3, .22); break;   // nowhere to put your feet
    /* he has thread. The piano does the washing up */
    case 'otis': if (S.choosing) { if (bar % 2 === 0) put(0, 'bass', chordAt(f + 8).r, 3.4, .44); break; } two(f + 8, put, rng, .62, .2); chord(put, rng.next() < .3 ? .66 : 0, chordAt(f + 8), 3, .34, rng); if (Math.floor(bar / 4) % 2 === 1) say(f + 8, put, 'piano', rng, .56, 12 * (rng.next() < 0)); break;
    /* he cannot keep his hands still. When they stop, so does everybody */
    case 'iggy': { if (S.still) { if (bar % 2 === 0) put(0, 'bass', 36, 3, .42); break; } const c = chordAt(f); put(0, 'bass', c.r, .5, .6); put(.66, 'bass', c.r + 12, .24, .36); put(2, 'bass', c.f, .5, .5); if (rng.next() < .5) put(3.66, 'bass', c.r + 6, .24, .36); if (S.choosing) break; for (let q = 0; q < 4; q++) { put(q + .5, 'tap', 0, .3, rng.range(.14, .3)); if (rng.next() < .4) put(q + .75, 'tap', 0, .2, .14); } if (bar % 2) for (const [t, d, v] of JUMP[rng.int(5)]) chord(put, t, c, d * .7, v * .56, rng, 'piano', 1); break; }
    /* a man who is always polite. It never gets louder */
    case 'teddy': { const c = WALTZ[bar % 16]; put(0, 'bass', c.r, .9, .62); if (S.stop) put(2.5, 'rim', 0, .3, .3); if (S.choosing) break; for (const b of [1, 2]) for (let j = 0; j < 3; j++) put(b + .008 * j, 'piano', c.v[j], .42, b === 1 ? .32 : .26, (j - 1) * .2); if (bar % 16 >= 8) line(HIS_WALTZ, (bar % 8) * 3, 3, put, 'piano', rng, 1.05); if (bar % 4 === 3) put(2, 'foot', 0, .3, .2); break; }
    case 'fight': {
      if (S.last) { if (bar % 2 === 0) put(0, 'bass', 36, 5, .56); break; }                                   // his hands are up. The band waits to hear what he says
      const heat = Math.min(1, .25 + S.tension * .75), c = chordAt(f, half);
      if (S.dark) { for (let q = 0; q < 4; q++) { put(q, 'bass', q % 2 ? 37 : 36, .4, .56 + (q ? 0 : .14)); if (q % 2) put(q, 'foot', 0, .3, .4); } if (bar % 2 === 0) { put(0, 'tom', 0, .8, .4); put(.33, 'tom', 0, .8, .24); } if (bar % 4 === 1) put(2.64, 'rim', 0, .3, .26); break; }
      if (S.hurt) { put(0, 'bass', c.r, 1.8, .8); put(2, 'bass', c.r + 1, 1.8, .7); put(0, 'tom', 0, .8, .5); put(.36, 'tom', 0, .8, .32); put(2, 'tom', 0, .8, .44); put(2.36, 'tom', 0, .8, .28); if (bar % 2 === 0) for (const m of [36, 37]) put(0, 'piano', m, 4, .4); break; }
      walk(f, half, put, rng, 1); quick(bar, put, rng, .95, heat);
      if (S.up <= 1) line(TUNE, S16(f) * 4 + half * 2, 2, (t, i, m, d, v) => put(t * 2, i, m, d * 2, v), 'horn_hard', rng, 1.06); else if (bar % 4 === 3) { chord(put, 2, c, .4, .6, rng, 'piano_hard'); chord(put, 3.64, chordAt(f + 1), .3, .6, rng, 'piano_hard'); put(3.64, 'horn_hard', 66, .5, .5); }
      if (bar % 2 === 0) for (const [t, d, v] of JUMP[rng.int(5)]) for (const m of [c.r + (c.r < 34 ? 12 : 0), c.v[0], c.v[1]]) put(t, 'piano_hard', m, d, v * (.6 + heat * .3), -.3); break;
    }
    /* his tune, and it stops where it always stops */
    case 'end': if (bar % 2 === 0) put(0, 'bass', [36, 32, 29, 31][(bar >> 1) % 4], 6, .5); if (bar === 1) { put(1, 'horn', 72, 1.5, .5); put(2.66, 'horn', 70, 1.1, .46); } if (bar === 2) { put(0, 'horn', 67, 2.6, .52); } if (bar === 3) { put(1.66, 'horn', 63, .9, .44); put(2.66, 'horn', 65, 3.6, .46); } break;
  }
}
/* Nell's clarinet: a few quick notes in whatever chord is going by, always the last word */
export function reply(c, rng, put, t0, up = true) { let m = up ? 67 + rng.int(6) : 77 + rng.int(4), n = 3 + rng.int(3), t = t0; const dir = up ? 1 : -1; for (let i = 0; i < n; i++) { while (!c.s.includes(((m % 12) + 12) % 12)) m += dir; const last = i === n - 1; put(t, 'clar', m, last ? 1 : .3, last ? .5 : .38 + .04 * i); t += i % 2 ? .66 : .34; m += dir * (1 + rng.int(3)); if (i === n - 2) m -= dir * 5; } }
