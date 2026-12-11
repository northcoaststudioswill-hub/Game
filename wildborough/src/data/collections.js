// Collections: seasonal furniture sets (sold on Borneo only in their season), the Starfall set (paid for with star
// fragments caught on meteor-shower nights) and enamel figurines from the capsule machine at the park.

// seasons: 0 Bloom, 1 Sunhigh, 2 Ember, 3 Mist
export const SETS = {
  bloom: { name: 'Blossom Morning', icon: '🌸', season: 0, pieces: ['blossomTree', 'petalLamp', 'wickerChair', 'birdcage'], blurb: 'Pink blossom, wicker and birdsong.' },
  sunhigh: { name: 'Seaside Summer', icon: '🏖️', season: 1, pieces: ['deckChair', 'palmPot', 'shellLamp', 'surfboard'], blurb: 'Stripes, shells and a board on the wall.' },
  ember: { name: 'Ember Hearth', icon: '🍂', season: 2, pieces: ['cosyRocker', 'pumpkinStack', 'leafRug', 'lanternString'], blurb: 'A rocking chair, lanterns and a pile of pumpkins.' },
  mist: { name: 'Mist & Snow', icon: '❄️', season: 3, pieces: ['starTree', 'woodStove', 'knitRug', 'snowGlobe'], blurb: 'A twinkling tree, a warm stove and a snow globe.' },
  star: { name: 'Starfall', icon: '🌠', season: null, pieces: ['starLamp', 'moonChair', 'constellationRug'], blurb: 'Made from star fragments caught on meteor-shower nights.' },
};
export const SET_IDS = Object.keys(SETS);

// Figurines: shape decides the little sculpt; c = [main, second, accent]; rarity sets the odds.
export const FIGURINES = [
  { id: 'hollis', name: 'Mayor Hollis', r: 'common', shape: 'person', c: ['midnight', 'bisque', 'terracotta'], hat: 'top' },
  { id: 'bettina', name: 'Bettina the baker', r: 'common', shape: 'person', c: ['blush', 'almond', 'cream'], hat: 'chef' },
  { id: 'oona', name: 'Oona the mechanic', r: 'common', shape: 'person', c: ['mustard', 'cocoa', 'rust'], hat: 'cap' },
  { id: 'rosalind', name: 'Rosalind the fisher', r: 'common', shape: 'person', c: ['sky', 'porcelain', 'teal'], hat: 'sun' },
  { id: 'kit', name: 'Kit the tinkerer', r: 'common', shape: 'person', c: ['coral', 'honeySkin', 'mint'], hat: 'beret' },
  { id: 'mossback', name: 'Mossback', r: 'common', shape: 'turtle', c: ['moss', 'sand', 'terracotta'] },
  { id: 'burrowling', name: 'Burrowling', r: 'common', shape: 'rabbit', c: ['clay', 'cream', 'rose'] },
  { id: 'teacup', name: 'Teacup Café cup', r: 'common', shape: 'cup', c: ['teal', 'cream', 'terracotta'] },
  { id: 'lighthouse', name: 'The lighthouse', r: 'rare', shape: 'tower', c: ['white', 'terracotta', 'brass'] },
  { id: 'spire', name: 'Singing Spire', r: 'rare', shape: 'spire', c: ['lilac', 'sky', '#9FF3E4'] },
  { id: 'glasshorn', name: 'Glasshorn', r: 'rare', shape: 'deer', c: ['ivory', 'sky', '#9FF3E4'] },
  { id: 'driftwing', name: 'Driftwing', r: 'rare', shape: 'bird', c: ['sky', 'white', 'coral'] },
  { id: 'tidewalker', name: 'Tidewalker', r: 'rare', shape: 'turtle', c: ['teal', 'sky', '#9FF3E4'] },
  { id: 'balloon', name: 'Valley balloon', r: 'rare', shape: 'balloon', c: ['coral', 'teal', 'cream'] },
  { id: 'marguerite', name: 'Golden Marguerite', r: 'golden', shape: 'person', c: ['gold', 'gold', 'gold'], hat: 'sun' },
  { id: 'lens', name: 'Golden Heart Lens', r: 'golden', shape: 'orb', c: ['gold', 'gold', '#9FF3E4'] },
];
export const RARITY = { common: { w: 70, name: 'Common', icon: '⚪' }, rare: { w: 25, name: 'Rare', icon: '🔷' }, golden: { w: 5, name: 'Golden', icon: '🌟' } };
export const CAPSULE_PRICE = 20, DUP_REFUND = 8;
