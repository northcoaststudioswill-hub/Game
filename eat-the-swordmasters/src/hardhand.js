// The other hand. firsthand.js is for somebody who keeps falling; this is for somebody who does not. Word goes up the stair ahead of
// you, and whoever is up there takes you a little more seriously: they do more of what they can do, not the same thing harder.
//   hardW   0 to TOP, how much of a name you have (led.hardW). A master beaten well raises it, a fall lowers it. A save without it starts
//           at nothing and has it back within a hunt or two
//   hardH   the same, how much of that is in this one fight (sim.hardH). Fixed before it begins and written on its tape (SIDE in replay.js)
// At 0, or with no hardH at all, nothing is different: practice, trials, duels, the coast, the rush, under the step and being Pell have
// none. Nobody is hit harder for any of it, no glint is shorter and no mark is smaller. One table, PRESS, and every use of it is below.
import { SEATS } from './data.js';
import { Exact as Math } from './exact.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const TOP = 1.5; // 1 is a good name. The rest is for whoever has been up the stair many times and still does not fall
export const PRESS = {
  haste: 0.85, // of the wait between one string and the next, off
  join: 0.75, // chance that a master in their second lesson goes from one string straight into another
  third: 0.5, // from this much on there is a third lesson, for whoever only ever needed two. In it they nearly always do
  last: 0.33, // and it begins when they have this much left
  early: 0.3, // of their health sooner, the second lesson begins
  hp: 0.65, // more health for a master, so that there is time to see what they have
  low: 0.4, // and more on top for whoever is on the first floor, which you came up from long ago. None of it by the fourth
  post: 0.55, // and a steadier stance
  flinch: 2, // cuts fewer before somebody small stops flinching and swings back
  same: 3, // times the same answer works on a master in a row. Then the next string has one more in it, and it is the other colour
  room: 1.4, // more in each wave: a cost, as in run.js. Five of them at most, where it was four
};
// ------------------------------------------------------------ what is remembered
// fell: how often it took them. took: how much it took from them in all, as a share of what they have. master: a long fight, which is the
// only sort that says much. hunts: how many they have been on. carry: firsthand.js. down: how often they have fallen on this hunt. Nobody makes
// a name while they are being helped, or on a day like that
export function word(w, fell, took, master, hunts = 0, carry = 0, down = 0) {
  let v = clamp(+w || 0, 0, TOP);
  // so that it settles where somebody falls about once a hunt, and stays at nothing for whoever does already
  if (fell) v -= 0.3 * Math.min(2, fell);
  else if (carry < 0.05 && !down) v += (master ? 0.2 : 0.012) * clamp(0.9 - took, 0, 1);
  // nobody has a name after one hunt
  return Math.round(clamp(v, 0, Math.min(TOP, 0.45 + 0.2 * hunts)) * 1000) / 1000;
}
// how much of it there is in a fight. fell: in this room. carry: firsthand.js, and whoever is being helped is not also being pressed.
// tide: a high one is asking enough by itself
export function press(w, diff, fell = 0, carry = 0, tide = 0) {
  if (diff === 'tide') return 0; // for the story
  const v = clamp(+w || 0, 0, TOP) * (1 - 0.045 * (tide || 0)) - 1.5 * (carry || 0);
  // the trench does not wait to be told who you are
  return Math.round(clamp(Math.max(v, diff === 'abyss' ? 0.3 : 0) * (fell > 1 ? 0 : fell ? 0.5 : 1), 0, TOP) * 1000) / 1000;
}

// ------------------------------------------------------------ in the fight. Every one of them is nothing at all without hardH
const on = (S, e) => S.hardH > 0 && (!e || (e.master && !e.guest)),
  // the nine of the stair. Whoever lives above the chair has three lessons already, and ways of their own
  nine = (S, e) => on(S, e) && SEATS.some((s) => s.includes(e.k));
export function meet(S, e) {
  if (!nine(S, e)) return;
  // whoever keeps this far off is a long time catching as it is
  const far = e.d.keep > 5 ? 0.5 : 1,
    h = Math.min(1.2, S.hardH); // past that it is only what they do, and not how long they last
  e.hp = e.max *= 1 + h * far * (PRESS.hp + PRESS.low * Math.max(0, 1 - S.floor / 3));
  e.postMax *= 1 + PRESS.post * h;
}
export const sooner = (S) => (S.hardH > 0 ? PRESS.early * Math.min(1, S.hardH) : 0);
const deeper = (S, e) => nine(S, e) && S.hardH >= PRESS.third && e.k !== 'first';
export const third = (S, e) => deeper(S, e) && e.phase === 2 && e.hp < e.max * PRESS.last;
// seconds until the next string
export function wait(S, e, c) {
  if (!on(S) || e.hunter) return c;
  return c * (1 - Math.min(0.92, PRESS.haste * S.hardH));
}
// how many cuts it takes for somebody small to stop flinching
export const flinch = (S) => (S.hardH > 0 ? Math.max(2, 4 - Math.round(PRESS.flinch * S.hardH)) : 4);
export const turns = (S) => (S.hardH >= 0.4 ? 1 : 0);
// how you answered: 'parry', 'dash', or null for not at all
export function answered(S, e, how) {
  if (!e || !nine(S, e) || (how && e.st !== 'act')) return;
  e.hardN = how && how === e.hardK ? e.hardN + 1 : how ? 1 : 0;
  e.hardK = how;
}
const disc = (r) => ({ t: 'disc', r }),
  arc = (r, a) => ({ t: 'arc', r, a }),
  line = (len, w) => ({ t: 'line', len, w });
// one more, for whoever has only one answer. Slower to come than anything else in the string, and a long rest after it
function more(e) {
  const d = e.d,
    far = d.keep >= 5;
  if (e.hardK === 'parry')
    return far
      ? { pre: 0.52, shape: line(10, 1.5), red: 1, dmg: 15, rec: 1.05, hard: 1 }
      : {
          pre: 0.46,
          shape: disc(2.7 + d.r * 0.4),
          red: 1,
          dmg: 16,
          rec: 1.05,
          hard: 1,
          ...(d.speed ? { lunge: 2.4 } : { leap: 4.6 }),
        };
  return far
    ? { pre: 0.42, shape: line(10, 1.4), dmg: 13, rec: 1.0, hard: 1 }
    : { pre: 0.36, shape: arc(4.2, 3), dmg: 14, rec: 1.0, hard: 1, lunge: d.speed ? 2.4 : 0 };
}
const ODD = ['open', 'need', 'pull', 'feint', 'up', 'dust', 'light'],
  whole = (s) => !s.opener && !s.enter && !s.greed && !s.steps.some((q) => ODD.some((k) => q[k])),
  // a short breath between them, so that it can be seen that there is more
  tie = (str, L) => ({ ...str, steps: [...str.steps.slice(0, -1), { ...str.steps[str.steps.length - 1], rec: 0.26 }, ...L] });
// a master is about to begin this string. It may be longer than it was
export function string(S, e, str) {
  if (!nine(S, e) || !whole(str)) return str;
  if (e.phase > 1 && str.steps.length < 4 && S.rnd() < (deeper(S, e) && e.phase > 2 ? 0.9 : PRESS.join * S.hardH)) {
    const L = e.d.strings.filter((s) => s !== str && s.steps.length < 4 && whole(s) && S.may(e, s));
    if (L.length) str = tie(str, L[Math.floor(S.rnd() * L.length)].steps);
  }
  if (e.hardN >= PRESS.same) {
    e.hardN = 0;
    S.emit('hardseen', { e, how: e.hardK });
    str = tie(str, [more(e)]);
  }
  return str;
}
