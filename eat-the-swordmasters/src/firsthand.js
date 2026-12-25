// A hand on your back. Somebody who keeps falling is quietly given more time, and nobody says so. Rules only: no DOM, no clock.
//   carry   0 to 0.6, what we have learned about somebody over many rooms (led.first.carry). 0 for anybody who hardly ever falls
//   fell    how often they have gone down in this one room, and to this one person before today (remember, below)
// Together they make sim.firstH, 0 to 1, fixed before a fight begins and written on its tape (SIDE in replay.js). At 0 nothing at all is
// different, so no number in here is ever felt by somebody who is good at this. What it does is in sim.js, wherever firstH is read:
//   the glint is longer (and still lands exactly when it ends), a master's first wind-up of a string is longer, circles on the floor burn a
//   little longer, shots and rings travel slower, whoever has just hit you takes a breath, a broken stance stays broken for
//   longer, and a master who has been at it as often as you have is a little tired.
import { Exact as Math } from './exact.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const TOP = 0.6; // the most that is carried from one room to the next
// the first fall is anybody's, so it says little. It is the second and the third that say something. Unless the rooms before have already
// said it (carry): then the first is believed at once, and nobody has to fall three times to be helped
const FELL = [0, 0.17, 0.46, 0.7, 0.88, 1],
  DOUBT = 0.03;
export const help = (carry = 0, fell = 0) =>
  clamp((carry || 0) + FELL[clamp((fell | 0) + (fell > 0 && carry > DOUBT ? 1 : 0), 0, 5)], 0, 1);
// one master in particular (led.first.by). Whoever went home after four falls to the cook does not start again from nothing with her.
// m: what is remembered, 0 to 4, in falls. how: 'won' or 'left'. It goes down again one at a time, for as long as they are beaten well
export function remember(m, fell, how, hp = 1) {
  m = clamp(m | 0, 0, 4);
  if (how === 'left') return fell ? clamp(Math.max(m, fell), 0, 4) : m;
  return fell ? clamp(Math.max(m, fell), 0, 4) : hp > 0.5 ? Math.max(0, m - 1) : m;
}
// what a room said about somebody. fell: how often it took them; hp: how much of them was left when it was over; master: a long fight
// took: how much was taken from them in all, as a share of what they have. A room that was won and hurt says something too, before anybody falls
// pressed: hardhand.js. Whoever was being pressed on purpose has said that much less by it
export function learn(carry, fell, hp, master, took = 0, pressed = 0) {
  let c = clamp(+carry || 0, 0, TOP);
  const k = 1 - 0.8 * Math.min(1, pressed);
  if (fell) c += k * (0.05 + 0.06 * Math.min(4, fell - 1));
  else if (!master && took > 0.3 && pressed < 0.3) c += k * 0.2 * Math.min(0.7, took - 0.3);
  else if (!fell && hp > 0.6 && took < 0.5) c -= master ? 0.1 : 0.015; // an easy room says very little. A master beaten well says a lot
  return clamp(Math.round(c * 1000) / 1000, 0, TOP);
}
// how much longer, or slower, or shorter, each thing is with all the help there is. One table, so that it can be tuned in one place
export const GIVE = {
  glint: 0.34, // times 1 + this
  pre: 0.45, // the first wind-up of a master's string, times 1 + this
  zone: 0.5, // seconds, on top
  shot: 0.28, // times 1 - this
  breath: 0.9, // seconds before they begin again, after hitting you
  greed: 0.6, // seconds before a master answers somebody who will not stop cutting
  calm: 0.5, // seconds between one string and the next, always
  down: 1.4, // seconds a broken stance lasts, on top
  parry: 0.4, // the parry window, times 1 + this. On top of what each fall adds
  soft: 0.25, // of what a blow takes from you, off
  last: 0.25, // from this much help on, the blow that would have been the last one of a fight is not, once
  tired: 0.32, // of a master's health, off. A long fight is a lot of chances to be hit
};
// the first hunt of all, a room at a time. Nobody turns up before there has been a chance to understand the one before:
// one of them, two of them; somebody with a long reach; and then red, from somebody slow. After the first master it is anybody's
export const ROOMS = [
  [
    [['skit'], ['skit', 'skit']],
    [['spear'], ['skit', 'spear'], ['skit', 'skit']],
    [['shell'], ['skit', 'skit'], ['spear', 'skit']],
  ],
  [
    [
      ['jelly', 'skit'],
      ['skit', 'skit', 'jelly'],
    ],
    [['urchin'], ['clam', 'skit'], ['jelly', 'spear', 'skit']],
    [
      ['shell', 'skit'],
      ['urchin', 'jelly'],
      ['skit', 'spear', 'clam'],
    ],
  ],
];
