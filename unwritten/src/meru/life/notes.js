// His notes on what lives in Ahn-Meru, for the journal's "Small lives" page (world/lives.js). Earned the same way
// as the others: by watching something happen near him (MeruLife._note).
//
// MERGE: these are added to lives.js's LIVES and LIFE_NOTES when this module loads (as the Descent's are), so
// lives.js itself is untouched; fold them into lives.js when the parts come together.
//
// Never said in them: what quieted the hollow, who the walkers were, whether any Maker is left.

import { LIVES, LIFE_NOTES } from '../../world/lives.js';

export const MERU_LIVES = [
  { id: 'cones', name: 'Witness cones', sub: 'about the domes of Ahn-Meru', notes: ['cone-first', 'cone-three', 'cone-sun', 'cone-fire', 'cone-slump', 'cone-dawn', 'cone-shy', 'cone-fall', 'cone-arm', 'cone-gust'] },
  { id: 'stilts', name: 'Stilts', sub: 'under the fallen spire and the caved domes', notes: ['stilt-first', 'stilt-hide', 'stilt-flat', 'stilt-under', 'stilt-top', 'stilt-cone', 'stilt-gust'] },
  { id: 'setter', name: 'The Setter', sub: 'on the spire floor', notes: ['setter-first', 'setter-rows', 'setter-dusk', 'setter-cover', 'setter-lifted', 'setter-free', 'setter-set', 'setter-turned', 'setter-mend', 'setter-settled'] },
];

export const MERU_NOTES = {
  'cone-first': 'Three little cones of pale clay standing in a row, a hand high, slender, each leaning the same way. One of them rocked itself along on the rim of its foot, the way you walk a bottle across a table, and took its place again at the end of the row.',
  'cone-three': 'They go about in threes and stand in a row of three, side by side, close but not touching. Each has a mark stamped low on its face, a different one for each of the three.',
  'cone-sun': 'In the heat of the day the three were out on the sunny side of the stones, facing the sun, bowed to it at the waist. Later I found them a little further round. They follow it.',
  'cone-fire': 'After dark the three came in and stood in a row by the fire, a little way off, facing it, and bowed to it, lower and lower as the night went on.',
  'cone-slump': 'At night with no fire near they stand in their shelter, and slump. By the middle of the night their tips are nearly on the ground. Now and then one gives a small dry ping, the heat going out of it.',
  'cone-dawn': 'In the morning sun they straighten, so slowly I could not see it happen, only that they had. Then off they went, rocking, out into the light.',
  'cone-shy': 'Come near and they stiffen, straight up, and edge away from you all together without breaking their row.',
  'cone-fall': 'I came at them too quickly and they toppled, all three, and lay on their sides like dropped pegs. They did not get up until I had gone a good way off.',
  'cone-arm': 'I held the arm up, lit, and kept still. The cones nearest me turned round to it and bowed, the way they bow to a fire.',
  'cone-gust': 'A hard gust came across the hollow and every cone bowed down-wind with it at once, like grass, and came back up as it dropped.',
  'stilt-first': 'Something small went over the floor on three points, tick-tick-tick, and stopped. A three-armed star of fired clay, a point under each arm and one above: a kiln stilt, the kind ware is stood on to fire. This one stands on its own.',
  'stilt-hide': 'Come near a stilt and it dashes in under the nearest thing that leans, a shell or the fallen spire, and keeps still there with its points out.',
  'stilt-flat': 'With nothing to get under, a stilt presses itself flat to the floor and keeps still, and comes up again when you are gone.',
  'stilt-under': 'In the heat of the day the stilts are all in under things, in rows, out of the sun. Stand under things: it is what a stilt is for.',
  'stilt-top': 'After dark the stilts go in under the flank of the fallen spire top where its curve comes down to the floor, side by side, and stay there all night. Holding it up.',
  'stilt-cone': 'In the night a cone had slumped nearly over, and a stilt came across the floor and stood in under its tip, propping it. In the morning, when the cone had straightened, the stilt went away.',
  'stilt-gust': 'A hard gust caught a stilt out in the open and turned it over and over on its points down the floor, a little clatter at each turn, until it found its feet again.',
  'setter-first': 'On the spire floor a tall frame of fired clay stands on three feet, two long arms ending in flat peels, a stopper with a spyhole for a head. When I came down it turned the spyhole on me, and came, and tried to lift me on its peels like a piece of ware.',
  'setter-rows': 'All round the spire\'s foot it has set what it found in neat curved rows: pieces of the domes\' shells stood on their edges, squared stones, each on a stilt, close but not touching. The way a kiln is set before the firing. It goes on bringing more.',
  'setter-dusk': 'At dusk it stops work and stands at the spire\'s foot facing its rows, peels down, quite still, as if it were waiting for the kiln to be lit.',
  'setter-cover': 'Its peel came round at me and caught on a piece of its own row instead, and knocked it down, and it stopped. It will not reach through its own work.',
  'setter-lifted': 'It ran its peels in under me along the floor and lifted me up off my feet, and carried me toward its row.',
  'setter-free': 'Held up on its peels I felt them shift under me, and I moved just then, and slid off them and down.',
  'setter-set': 'It carried me to a gap in its row and set me down there, hard, and stood back to look at me in my place.',
  'setter-turned': 'I met its peel with a blow just as it came round, and it rang off my arm and went back the way it came, and the whole frame staggered.',
  'setter-mend': 'A piece of its row went over, and it left off coming at me and went and stood it up again on its stilt, carefully, before it turned back to me.',
  'setter-settled': 'It took up a last piece and set it at the end of its row, and stood back in front of the row with its peels down, and has not moved since. The rows are finished. Nothing will come to fire them. It stands there all the same.',
};

let done = false;
/** Puts Ahn-Meru's notes into the journal (once). */
export function registerNotes() {
  if (done) return; done = true;
  Object.assign(LIFE_NOTES, MERU_NOTES);
  for (const K of MERU_LIVES) if (!LIVES.some((o) => o.id === K.id)) LIVES.push(K);
}
