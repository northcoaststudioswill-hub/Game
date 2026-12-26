// Everything the Contessa gives away. (Knox; bodies by Pip, G.chars.thing(id))
//   slot: where it is worn. Several on one head stack. s = how big a stand-in is. line = what the photograph says about whoever wears it.
export const SMALL = [
  { id: 'tophat', name: 'a top hat', slot: 'head', line: 'arrived with no hat and left as a gentleman' }, { id: 'sunhat', name: 'a sun hat', slot: 'head', line: 'has not seen the sun since two o\'clock' },
  { id: 'lampshade', name: 'a lampshade', slot: 'head', line: 'was the light of the party' }, { id: 'veil', name: 'a bridal veil', slot: 'head', line: 'may or may not be married now' },
  { id: 'tiara', name: 'a tiara', slot: 'head', line: 'will be addressed as Your Highness until further notice' }, { id: 'fez', name: 'a fez', slot: 'head', line: 'says it is a very old family fez' },
  { id: 'colander', name: 'a colander', slot: 'head', line: 'claims it is couture' }, { id: 'helmet', name: 'a racing helmet', slot: 'head', line: 'was ready for anything except the stairs' },
  { id: 'birdcage', name: 'a birdcage, occupied', slot: 'head', line: 'has made a friend. It sings' }, { id: 'cake', name: 'a cake', slot: 'head', line: 'is wearing dessert' },
  { id: 'monocle', name: 'a monocle', slot: 'face', line: 'sees everything, in one eye' }, { id: 'moustache', name: 'a moustache', slot: 'face', line: 'grew that in an afternoon' },
  { id: 'sunglasses', name: 'dark glasses', slot: 'face', line: 'does not want to be recognised' }, { id: 'divingmask', name: 'a diving mask', slot: 'face', line: 'planned to land in the harbour' },
  { id: 'boa', name: 'a feather boa', slot: 'neck', line: 'was last seen being fabulous' }, { id: 'pearls', name: 'pearls', slot: 'neck', line: 'clutched these all the way down' },
  { id: 'bowtie', name: 'a bow tie', slot: 'neck', line: 'is dressed for dinner. It is noon' }, { id: 'medal', name: 'a medal', slot: 'neck', line: 'was decorated for falling well' },
  { id: 'tuba', name: 'a tuba', slot: 'belly', line: 'went through a tuba. Or into one' }, { id: 'lifebelt', name: 'a lifebelt', slot: 'belly', line: 'is not taking any chances' },
  { id: 'tutu', name: 'a tutu', slot: 'belly', line: 'has always wanted to dance' }, { id: 'corset', name: 'a corset', slot: 'belly', line: 'cannot breathe, and looks magnificent' },
  { id: 'cape', name: 'a cape', slot: 'back', line: 'flew. The cape helped' }, { id: 'parasol', name: 'a parasol', slot: 'back', line: 'brought their own shade' },
  { id: 'fish', name: 'a fish', slot: 'hand', line: 'will explain the fish later' }, { id: 'candelabra', name: 'a candelabra', slot: 'hand', line: 'lit the way, mostly downwards' },
  { id: 'handbag', name: 'a handbag', slot: 'hand', line: 'has it all in the bag' }, { id: 'trophy', name: 'a trophy', slot: 'hand', line: 'won something. Nobody knows what' },
];
// load: 0..1 on the arm. drop: how far it hangs. Read out first, and they belong to both.
export const OURS = [
  { id: 'piano', name: 'a piano', load: 1, drop: 1.1, line: 'a grand piano. Neither of them plays' }, { id: 'venus', name: 'a marble Venus', load: .8, drop: .9, line: 'a marble Venus, slightly surprised' },
  { id: 'bicycle', name: 'a bicycle', load: .35, drop: .6, line: 'one bicycle, for two' }, { id: 'arch', name: 'a wedding arch', load: .5, drop: .7, line: 'the wedding arch. The wedding went on without it' },
  { id: 'boat', name: 'a rowing boat', load: .8, drop: .8, line: 'a rowing boat, two hundred metres from the sea' }, { id: 'bear', name: 'a bear', load: .5, drop: .8, line: 'the bear. He is one of us now' },
  { id: 'drum', name: 'a big drum', load: .45, drop: .7, line: 'the big drum, and with it the silence of the band' }, { id: 'bath', name: 'a bathtub', load: .8, drop: .8, line: 'a bathtub with the water still in it' },
  { id: 'sofa', name: 'a sofa', load: .7, drop: .7, line: 'a sofa. At last, somewhere to sit down' },
];
// Only on their day. (bodies: Pip)
export const DAILY = {
  wash: [{ id: 'nightcap', name: 'a nightcap', slot: 'head', line: 'was up very late or very early' }, { id: 'bloomers', name: 'bloomers', slot: 'head', line: 'says those are not theirs' }, { id: 'peg', name: 'a clothes peg', slot: 'face', line: 'could not smell a thing' }, { id: 'pillow', name: 'a pillow', slot: 'belly', line: 'landed softly all day' }, { id: 'bedsheet', name: 'a bedsheet', slot: 'back', line: 'was mistaken for a ghost, twice' }],
  wind: [{ id: 'windsock', name: 'a windsock', slot: 'back', line: 'always knew where the wind came from' }, { id: 'pinwheel', name: 'a pinwheel', slot: 'hand', line: 'made a small useful breeze' }, { id: 'kite', name: 'a kite', slot: 'back', line: 'was being flown by the kite' }],
  regatta: [{ id: 'sailorcap', name: 'a sailor\'s cap', slot: 'head', line: 'was addressed as Admiral by a seagull' }, { id: 'cup', name: 'the regatta cup', slot: 'head', line: 'won the regatta without a boat' }, { id: 'oar', name: 'an oar', slot: 'back', line: 'brought one oar and went in circles' }, { id: 'anchor', name: 'an anchor', slot: 'neck', line: 'wore an anchor and flew anyway' }],
  carnival: [{ id: 'jester', name: 'a jester\'s cap', slot: 'head', line: 'is the more sensible of the two' }, { id: 'bighead', name: 'an enormous paper head', slot: 'head', line: 'let it go to their head' }, { id: 'beak', name: 'a beak', slot: 'face', line: 'has been pecking at people' }, { id: 'ruff', name: 'a ruff', slot: 'neck', line: 'was served on a plate' }],
  rain: [{ id: 'umbrella', name: 'an umbrella', slot: 'hand', line: 'opened an umbrella after the rain' }, { id: 'souwester', name: 'a sou\'wester', slot: 'head', line: 'expects more weather' }, { id: 'duck', name: 'a rubber duck', slot: 'belly', line: 'is one with the duck' }],
};
export const THING = Object.fromEntries([...SMALL.map(q => [q.id, { ...q, kind: 'small' }]), ...OURS.map(q => [q.id, { ...q, kind: 'ours' }]), ...Object.values(DAILY).flat().map(q => [q.id, { ...q, kind: 'small' }])]);
