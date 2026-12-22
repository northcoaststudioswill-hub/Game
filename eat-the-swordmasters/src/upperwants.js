// What the people from above the chair ask you for, once they live on the shore, and what it leads to. Same shape as wants.js, which adds these.
const met = (k) => (c) => c.ended && ((c.led.upper || {}).up || 0) > 0 && ((c.led.m[k] || {}).ate || 0) + ((c.led.m[k] || {}).spared || 0) > 0; // prettier-ignore
export const UPWANTS = [
  {
    id: 'smash', lv: 2, who: 'clay', open: 'wear:saucer',
    t: 'Cut three of Uncle Slip’s pots in one fight', key: 'most_smash', n: 3,
    can: met('clay'),
    ask: [
      'I keep all of them. That is my trouble. I look at one and I think, well, it is nearly a jug.',
      'If somebody were to go through them with a sword I could not very well keep those.',
      'Three. Do not tell me which three.',
    ],
    after: ['Three of them.', '*He has got the bits. He is looking at how they would go together.*', 'No. No, you are right. Here. It is the only one that came out flat.'],
  },
  {
    id: 'punctual', lv: 2, who: 'clock', open: 'shore:sundial',
    t: 'Parry six times in one fight with Half Past', key: 'most_punctual', n: 6,
    can: met('clock'),
    ask: [
      'I am always exactly when I say I am. Do you know how many people have been there?',
      'She used to be. She would put her cup down just as I struck.',
      'Six times. I shall not count them for you. I shall be busy being on time.',
    ],
    after: ['Six.', '*There is a tick, and then a gap, and then rather a warm one.*', 'I have brought something for the beach. It is wrong at night. I find that I do not mind.'],
  },
  {
    id: 'timber', lv: 2, who: 'grower', open: 'wear:daisy',
    t: 'Cut something tall down on two people at once', key: 'most_timber', n: 2,
    can: met('grower'),
    ask: [
      'They do get very big. I do not like to say anything to them about it.',
      'If one had to come down, I would want it to be some use to somebody.',
      'On two people. So that it was not on purpose.',
    ],
    after: ['Both at once. Well.', 'It would have been so pleased. It never thought it would amount to anything.', '*He has saved you the top of it.*'],
  },
  {
    id: 'goodcry', lv: 2, who: 'onion', open: 'shore:washing',
    t: 'Keep at Many Coats until he has cried seven times in one fight', key: 'most_goodcry', n: 7,
    can: met('onion'),
    ask: [
      'People stop, you see. They get to the first one and they say, oh, I am sorry, and they stop.',
      'I have never once got to the end of it.',
      'You are not the sort who stops. I mean that kindly. *It has already started.*',
    ],
    after: ['Seven. I counted. I have never got past three.', '*He is looking about him as though somebody has cleaned the windows.*', 'There is rather a lot of washing.'],
  },
  {
    id: 'unfallen', lv: 3, who: 'joiner', open: 'wear:belt',
    t: 'Go from behind the chair to the top of the stair without falling once', key: 'feat_unfallen', n: 1,
    can: met('joiner'),
    ask: [
      'I go over it at night. Every one of them. Whether it is level. Whether it gives.',
      'I would like to know that a person could go right up it and not come down.',
      'Only once. Then I could leave it alone. *He could not.*',
    ],
    after: ['Not once.', '*He gets the pencil out. He puts it away again. He sits with that for some time.*', 'Then it holds. Here. I am not going to be needing both.'],
  },
]; // prettier-ignore
export const UPWEAR = {
  saucer: { name: 'A saucer', desc: 'It goes with a cup. He is still working on the cup.' },
  daisy: { name: 'A flower, for a buttonhole', desc: 'You have no buttons. It has made its own arrangements.' },
  belt: {
    name: 'A tool belt',
    desc: 'There is a loop for a hammer. There is nothing in the loop. He would like you to keep it that way.',
  },
};
export const UPPLACES = {
  sundial: { name: 'A sundial', desc: 'She checks it against herself every noon. So far they have both been polite about it.' },
  washing: { name: 'A washing line', desc: 'Four coats. They are all his, and they are all nearly dry.' },
};
// one thing that happened, into the record of the hunt it happened in. S: the fight. Counts start again with each one
export function heed(d, add, v, S) {
  if (!S || !S.up) return false;
  const c = S.up.c || (S.up.c = { pots: 0, par: 0, tears: 0 }),
    to = (k, n) => (add(d, k, n), true);
  if (v.k === 'upcrack' && v.cut) return to('most_smash', ++c.pots);
  if (v.k === 'uptear') return to('most_goodcry', ++c.tears);
  if (v.k === 'upthud' && v.n) return to('most_timber', v.n);
  if (v.k === 'parry' && S.enemies.some((e) => e.k === 'clock' && e.st !== 'dead')) return to('most_punctual', ++c.par);
  return false;
}
