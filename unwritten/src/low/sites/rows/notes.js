// His notes on the row-keepers, for the journal's "Small lives" (added the way the other levels' are).
import { LIVES, LIFE_NOTES } from '../../../world/lives.js';

const KINDS = [
  { id: 'dividers', name: 'Dividers', sub: 'along the Sleeping Rows', notes: ['div-first', 'div-gap', 'div-him', 'div-hush', 'div-night'] },
  { id: 'whisks', name: 'Whisks', sub: 'round the jars of the Sleeping Rows', notes: ['whisk-first', 'whisk-pile', 'whisk-him', 'whisk-hush', 'whisk-night'] },
];
const TEXT = {
  'div-first': 'A pair of dividers, two clay legs on a pin, walks the front of a row by itself: one point down, the other leg swung round over it, and down. Four to a jar, every time. At each jar it turns a point in and touches the block the jar stands on, and goes on.',
  'div-gap': 'It came to the place in the ninth row where there is no jar, and touched the block, and touched it again. It went back a jar and came up to it once more. The distance was right. It touched it again.',
  'div-him': 'I was standing in its way. It stopped, swung a leg round, and set the point down on my foot, very lightly. Then it went on round me, four to a jar.',
  'div-hush': 'When the rows go quiet the dividers stop where they are, both points on the ground, and do not lift one again until the hum is back.',
  'div-night': 'At night they stand on both points wherever the dark found them. In the morning they go on from there.',
  'whisk-first': 'A bundle of dry stalks tied round with cord, standing on its own ends. It goes round the foot of a jar a stroke at a time and sweeps the sand off the block, then shuffles along to the next. The sand is already coming back behind it.',
  'whisk-pile': 'I left the sand from the jar in a heap at its foot. The whisk of that row came along to it, and began on it, and it was gone sooner than I would have thought.',
  'whisk-him': 'I kept still by a row a while, and the whisk came off its jar and swept all the way round my feet, and went back.',
  'whisk-hush': 'I made a noise among the rows, and the whisks fell over, all of them, and lay on their sides until it had been quiet a good while.',
  'whisk-night': 'The whisks stand by their jars all night without moving. By the morning there is sand on every block again.',
};
let done = false;
export function registerNotes() { if (done) return; done = true; Object.assign(LIFE_NOTES, TEXT); for (const K of KINDS) if (!LIVES.some((o) => o.id === K.id)) LIVES.push(K); }
