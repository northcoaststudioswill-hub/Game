// His notes on what lives down the Makers' stair, for the journal's "Small lives" page (world/lives.js).
// Earned the same way as the others: by watching something happen near him (DescentLife._note).
//
// MERGE: these are added to lives.js's LIVES and LIFE_NOTES when this module loads, so lives.js itself is
// untouched; fold them into lives.js when the parts come together.

import { LIVES, LIFE_NOTES } from '../../world/lives.js';

export const DESCENT_LIVES = [
  { id: 'cramps', name: 'Cramps', sub: "in the stair's parapets", notes: ['cramp-first', 'cramp-walk', 'cramp-seat', 'cramp-heat', 'cramp-hold', 'cramp-break', 'cramp-flat'] },
  { id: 'paces', name: 'Paces', sub: 'out on the low country', notes: ['pace-first', 'pace-line', 'pace-mark', 'pace-round', 'pace-fold', 'pace-dusk', 'pace-cross'] },
  { id: 'striker', name: 'The Striker', sub: 'in the round below the ruin row', notes: ['striker-first', 'striker-dusk', 'striker-listen', 'striker-turned', 'striker-settled'] },
];

export const DESCENT_NOTES = {
  'cramp-first': 'Across the joints along the top of the stair\'s parapet there are dark ties let into the stone, shaped like an hourglass, a hand long, one half in each block. One of them got up out of its socket and walked. A mason\'s cramp. It is for holding two stones together.',
  'cramp-walk': 'The loose ones walk along the top of the parapet corner by corner, swinging one end round and then the other, the way you walk a block too heavy to lift.',
  'cramp-seat': 'I came near a loose one and it hurried to an empty socket and dropped into it with a click, flush, one half in each stone. After that I could not tell it from the others.',
  'cramp-flat': 'One I came on had no empty socket near it. It pressed itself flat to the top of the wall and kept still, and did not move again until I had gone on down.',
  'cramp-heat': 'In the heat of the day the cramps along the parapet ease up a little out of their sockets and settle again, one after another down the wall, a dry creak running along it. The stones swell in the sun. They are keeping them together.',
  'cramp-hold': 'I came down hard on the stair, and the cramps in the parapet beside me creaked all together and grit ran out of their joints. They were holding.',
  'cramp-break': 'Where a stretch of the parapet has fallen, the loose ones come after dark and lie across the broken end of the wall, side by side, holding on to a joint that is not there any more. In the morning they go off along the wall again.',
  'pace-first': 'Out on the low country something walks end over end: two straight legs of fired clay pinned together at the top and opened a stride apart. It plants one foot and swings the whole of itself round on it, half a turn, and plants the other a stride on. A pace-frame. The Makers measured their ground with them.',
  'pace-line': 'They walk the same lines every day, from one marker stone to the next and back. Their feet have worn a row of small round dints into the ground, a stride apart and dead straight. Somebody\'s survey of the low country, still being kept.',
  'pace-mark': 'At the end of its line one stood open right over the marker stone, one foot either side of it, quite still, and then turned and went back the way it had come.',
  'pace-round': 'I stood on one\'s line. It came to a stride off me and stopped, and closed its legs together. When I did not move, it went round me: out to the side, along past me, and back onto its line on the far side, the way you get round a tree when you are measuring.',
  'pace-fold': 'Come at one quickly and it folds its legs together and lies down flat, and is only a stick on the ground until you have gone. Then it gets up, opens, and finds its line again.',
  'pace-dusk': 'At dusk they go back to their marker stones and stand there folded shut, leaning together in a sheaf, until it is light enough to measure again.',
  'pace-cross': 'Where two of their lines cross, two of them came to the crossing at once. One stood back folded while the other stepped it, and then the other way round.',
  'striker-first': 'In the round below the ruin row a long haft stands on its end with a heavy clay head across the top of it. It is the thing they struck the jars with, once each, at dusk. When I came in, it struck at me.',
  'striker-listen': 'It struck me, and stood still with its head bent toward me, listening. I gave it nothing to hear. It struck again, harder.',
  'striker-turned': 'I met its stroke with one of mine just as it came down, and the head went past me and into the ground, and the whole of it went over on its side.',
  'striker-dusk': 'At dusk it goes round the ring of stones at the edge of the round and strikes each one once, and bends to it after, the way they did. None of them gives it anything back.',
  'striker-settled': 'It came down at last on its own head, and the note it gave was clear and long, and it lay there listening to it. It has not got up. I think that was the first thing it has heard in a very long time.',
};

let done = false;
/** Puts the Descent's notes into the journal (once). */
export function registerNotes() {
  if (done) return; done = true;
  Object.assign(LIFE_NOTES, DESCENT_NOTES);
  for (const K of DESCENT_LIVES) if (!LIVES.some((o) => o.id === K.id)) LIVES.push(K);
}
