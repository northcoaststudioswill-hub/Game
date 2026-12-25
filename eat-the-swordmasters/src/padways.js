// Ready-made ways to hold a pad. b: the buttons of each action, the one that is talked about first. stick 1: the right one walks. cpOther, cpCross and cpHalf
// are in options.js. Every action is on every one of them, and no button is there twice: test/pads.mjs looks, and then wins a fight with each
import { DEFAULT } from './input.js';
export const WAYS = [
  { id: 'made', t: 'As made', say: 'The thumb that aims is the thumb that fights.', b: DEFAULT.pad },
  {
    id: 'shoulders', t: 'Shoulders', say: 'Cut and parry with your first fingers, and dash and art under them. Neither thumb leaves its stick.',
    b: { atk: [5, 2], guard: [4, 1], dash: [6, 0], tech: [7, 3], swap: [11], pause: [9], you: [8] },
  },
  {
    id: 'triggers', t: 'Triggers', say: 'The same the other way up: cut and parry are the two deep ones.',
    b: { atk: [7, 2], guard: [6, 1], dash: [5, 0], tech: [4, 3], swap: [11], pause: [9], you: [8] },
  },
  {
    id: 'left', t: 'Left-handed', say: 'All of it in a mirror. The right thumb walks and the left hand fights.', stick: 1, cpCross: 2,
    b: { atk: [6, 15], guard: [4, 14, 5], dash: [13], tech: [12], swap: [7, 10], pause: [9], you: [8] },
  },
  {
    id: 'onlyleft', t: 'Left half only', say: 'One hand, on the left. Press the stick in to dash. In menus the trigger is yes, the shoulder is no, and the cross turns the page.', cpOther: 2, cpCross: 2, cpHalf: 1,
    b: { atk: [6], guard: [4], dash: [10], tech: [12], swap: [13], pause: [8], you: [14] },
  },
  {
    id: 'onlyright', t: 'Right half only', say: 'One hand, on the right. The stick there walks: press it in to dash.', stick: 1, cpOther: 2,
    b: { atk: [7], guard: [5], dash: [11, 0], tech: [3], swap: [2], pause: [9], you: [1] },
  },
]; // prettier-ignore
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// which of them it is just now, if it is still one of them
export const wayOf = (b, o) =>
  WAYS.find(
    (w) =>
      Object.keys(w.b).every((k) => same(w.b[k], b[k])) &&
      ['stick', 'cpOther', 'cpCross', 'cpHalf'].every((k) => o[k] === (w[k] || 0)),
  );
