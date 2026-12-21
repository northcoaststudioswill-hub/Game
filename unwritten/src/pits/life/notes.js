// His notes on what lives in the Clay Pits, for the journal's "Small lives" page (world/lives.js). Earned the same
// way as the others: by watching something happen near him (PitsLife._note).
//
// MERGE: these are added to lives.js's LIVES and LIFE_NOTES when this module loads (as the Descent's and
// Ahn-Meru's are), so lives.js itself is untouched; fold them into lives.js when the parts come together.
//
// Never said in them: who dug here last, why the pit went quiet, whether any Maker is left, where anyone went.

import { LIVES, LIFE_NOTES } from '../../world/lives.js';

export const PITS_LIVES = [
  { id: 'bobs', name: 'Plumb bobs', sub: 'on the faces of the Clay Pits', notes: ['bob-first', 'bob-true', 'bob-up', 'bob-swing', 'bob-him', 'bob-gust', 'bob-sound', 'bob-night', 'bob-churn'] },
  { id: 'ladles', name: 'Ladles', sub: 'at the bottom of the Clay Pits', notes: ['ladle-first', 'ladle-dip', 'ladle-pour', 'ladle-heat', 'ladle-him', 'ladle-shy', 'ladle-spill', 'ladle-night', 'ladle-vane', 'ladle-mill'] },
  { id: 'mill', name: 'The pug-mill', sub: 'on the pit floor', notes: ['mill-work', 'mill-stack', 'mill-soak', 'mill-first', 'mill-cut', 'mill-cover', 'mill-jumped', 'mill-water', 'mill-clogged', 'mill-drawn', 'mill-free', 'mill-kneaded', 'mill-swallow', 'mill-drink', 'mill-settled'] },
];

export const PITS_NOTES = {
  'bob-first': 'Down the face from the bench above, on a cord, a little weight of fired clay hangs a hand off the clay, quite still: turned, with a point at the bottom and a glazed band. A plumb bob. The faces here were cut true by them.',
  'bob-true': 'They work along the faces. One hangs a while, still, then winds its cord up, rolls itself along the lip a little way, lets itself down again, and hangs. If the face is out there, it knocks once against the clay.',
  'bob-up': 'Walk along the bench under them and each one winds itself up out of your way as you come, and lets itself down again behind you.',
  'bob-swing': 'I went by one too close and set it swinging. It swung out wide and back, knocked twice on the face, tock, tock, and came to rest hanging true again.',
  'bob-him': 'I kept still by the face a while, and one came along the lip above me and let itself down beside me, and swung, and settled, and hung there by me as long as I stood. Seeing whether I stand true.',
  'bob-gust': 'A gust came down into the pit and every bob on the face swung out the same way at once, and came back, and knocked, and was still, one after another down the face.',
  'bob-sound': 'Over the water at the bottom the bobs let themselves down until the point goes in, plop, and hang there a moment, and draw up, and move along, and do it again. Sounding it. The water is not deep anywhere I have seen.',
  'bob-night': 'At night they let their cords right out and rest their points on the bench below, all of them, hanging quite still. Over the water they go on sounding it all night, one plop and then a long while and another.',
  'bob-churn': 'When the water jumped, the bobs sounding it drew up all together out of it and hung high and still until it was flat again.',
  'ladle-first': 'A ladle of fired clay, a round bowl on a long straight handle, going along the bench by itself: it pushes with the end of its handle behind it, and slides along on the round of its bowl, a shove at a time.',
  'ladle-dip': 'It went down the ramp to the water and tipped its bowl in, and came back full, slowly, careful at every shove not to spill.',
  'ladle-pour': 'Where the clay has dried and cracked on the bench, a ladle comes and pours its water over it, and the clay goes dark, and the cracks close, and it goes back for more.',
  'ladle-heat': 'In the heat of the day they go back and forth from the water all day long, and the clay dries behind them as fast as they wet it. Slaking it: it will not take a shape dry.',
  'ladle-him': 'I stood still on the dry clay a while, and a ladle came all the way up from the water to me and poured it over my feet, and went back down for more.',
  'ladle-shy': 'Come at one quickly and it turns over on its bowl and lies still, the handle out flat, like a dropped spoon, until you are gone.',
  'ladle-spill': 'I came at one that was full, and it turned over and its water went all over the clay. It lay there a long time before it went back down for more.',
  'ladle-night': 'At night they lie along the edge of the water with their bowls in it, side by side, full and waiting, until it is light enough to work.',
  'ladle-vane': 'In a gust an empty ladle turns on its bowl until its handle points down the wind, and stays that way, like a vane, until the gust drops.',
  'ladle-mill': 'A ladle came down onto the floor and poured its water over a column of clay the mill had left lying there, to keep it wet until the mill came back for it.',
  'mill-work': 'On the floor of the pit a squat barrel of fired clay goes about over the wet clay by itself, a crank turning on its top, a knock inside it at every turn. Now and then it stops and pushes a column of clay out of a mouth in its side, and leaves it lying, and later comes round to it and takes it in again. A pug-mill.',
  'mill-stack': 'At the foot of the stair the columns it made are stacked across the way up, higher than I can reach, close as a wall. Ready to be carried up to the pit-head. Nothing has come for them.',
  'mill-soak': 'At night it goes into the water and sits there, the crank going round very slowly, soaking. In the morning it comes out to work.',
  'mill-first': 'When I came down onto the floor the crank on its top stopped, and it turned the mouth in its side to me, and came at me over the wet clay. It takes me for clay.',
  'mill-cut': 'When its crank stopped dead and the mouth glinted, I struck as the clay came out at me, and cut the column off clean at its head. The stub stuck fast in the mouth, and the whole barrel shuddered and choked.',
  'mill-cover': 'The column it pushed at me went into one of its own lying on the floor between us, and stopped there.',
  'mill-jumped': 'It rocked back and dropped, and a ring went out over the wet floor from it, fast. I jumped as it came to me and it went on under my feet.',
  'mill-water': 'In the water it is quicker, and when it slaps the floor there the ring goes twice as far, and then another after it.',
  'mill-clogged': 'It coughed up a gout of slip and threw it, and it came down on my feet and clogged them, and I could hardly run until I threw myself out of it.',
  'mill-drawn': 'It squatted down and the clay round its foot ran in toward it in rings, and me with it: it had me by the legs, sunk in the clay, drawing me in.',
  'mill-free': 'Held in the clay by its foot I watched the crank go round, and when its arm came round to me the clay gave for a moment, and I pulled free just then.',
  'mill-kneaded': 'It drew me right in against its side and turned once round with me, the whole barrel, and threw me off.',
  'mill-swallow': 'It went over a column it had left lying and took it back in, all of it, the knocking going quick, and stood still a moment after.',
  'mill-drink': 'Out of the water it dried pale, and slowed, and at last turned away from me and went back into the water and sat in it, drinking, before it came on again.',
  'mill-settled': 'Its knocking went slower. It went to the stack at the stair and took it in, piece by piece, and turned, and pushed out one last column, long and even, and laid it on the floor by the way up. Then the crank stopped. It has not moved since.',
};

let done = false;
/** Puts the Clay Pits' notes into the journal (once). */
export function registerNotes() {
  if (done) return; done = true;
  Object.assign(LIFE_NOTES, PITS_NOTES);
  for (const K of PITS_LIVES) if (!LIVES.some((o) => o.id === K.id)) LIVES.push(K);
}
