// Pet content: breeds (proportions, ears, tails, coats, markings, typical temperament), personality traits,
// bond levels and the tricks they unlock, and the little accessories pets can wear.

// legK/lenK/brK/headK/snoutK scale the base cat or dog; coats are [coat, belly, accent] glazes.
export const BREEDS = {
  dog: {
    mutt: { name: 'Village dog', w: 3, size: [0.9, 1.3], ears: ['floppy', 'perky', 'fold'], tail: ['wag', 'wag', 'curl'], pattern: ['solid', 'socks', 'patch', 'mask'],
      coats: [['honey', 'cream', 'charcoal'], ['cream', 'white', 'clay'], ['clay', 'bone', 'charcoal'], ['charcoal', 'cream', 'ink'], ['rust', 'cream', 'charcoal'], ['bone', 'white', 'clay'], ['sand', 'white', 'rust']], traits: [] },
    shiba: { name: 'Shiba Inu', w: 2.5, size: [0.95, 1.05], legK: 0.95, lenK: 0.92, brK: 1.02, headK: 1.05, snoutK: 0.85, ears: ['shiba'], tail: ['curlOver'], pattern: ['urajiro'], brows: true,
      coats: [['rust', 'cream', 'ink'], ['honey', 'cream', 'ink'], ['ink', 'cream', 'honey'], ['bone', 'white', 'clay'], ['clay', 'cream', 'charcoal']], traits: ['independent', 'brave', 'vocal', 'curious'] },
    corgi: { name: 'Corgi', w: 2.5, size: [0.95, 1.05], legK: 0.48, lenK: 1.32, brK: 1.12, headK: 1.06, snoutK: 0.95, ears: ['corgi'], tail: ['fluff'], pattern: ['corgi'],
      coats: [['honey', 'white', 'rust'], ['rust', 'white', 'honey'], ['ink', 'white', 'honey'], ['sand', 'white', 'honey']], traits: ['playful', 'greedy', 'social', 'vocal'] },
    retriever: { name: 'Golden retriever', w: 1.5, size: [1.2, 1.35], legK: 1.08, lenK: 1.08, brK: 1.08, snoutK: 1.1, ears: ['floppy'], tail: ['feather'], pattern: ['solid', 'chest'],
      coats: [['honey', 'butter', 'rust'], ['butter', 'cream', 'honey'], ['clay', 'sand', 'rust']], traits: ['loyal', 'playful', 'social', 'cuddly'] },
    beagle: { name: 'Beagle', w: 1.5, size: [0.95, 1.05], legK: 0.92, lenK: 1.0, snoutK: 1.05, ears: ['long'], tail: ['flag'], pattern: ['saddle'],
      coats: [['honey', 'white', 'ink'], ['clay', 'white', 'charcoal']], traits: ['curious', 'vocal', 'greedy', 'playful'] },
  },
  cat: {
    tabby: { name: 'Village cat', w: 3, size: [0.9, 1.1], ears: ['pointy'], tail: ['long'], pattern: ['solid', 'socks', 'patch', 'tabby', 'tabby'],
      coats: [['ink', 'white', 'charcoal'], ['charcoal', 'bone', 'ink'], ['honey', 'cream', 'rust'], ['cream', 'white', 'honey'], ['slate', 'bone', 'charcoal'], ['white', 'white', 'bone'], ['clay', 'cream', 'rust']], traits: [] },
    maineCoon: { name: 'Maine Coon', w: 2.5, size: [1.3, 1.45], legK: 1.08, lenK: 1.12, brK: 1.18, headK: 1.05, ears: ['lynx'], tail: ['plume'], pattern: ['tabby'], ruff: true,
      coats: [['clay', 'cream', 'charcoal'], ['slate', 'bone', 'charcoal'], ['honey', 'cream', 'rust'], ['charcoal', 'stone', 'ink'], ['cream', 'white', 'honey']], traits: ['cuddly', 'social', 'lazy', 'brave'] },
    siamese: { name: 'Siamese', w: 1.5, size: [0.9, 1.0], legK: 1.08, lenK: 1.02, brK: 0.92, headK: 0.95, ears: ['big'], tail: ['long'], pattern: ['points'], eyes: '#3E7FB8',
      coats: [['cream', 'white', 'charcoal'], ['bone', 'white', 'clay'], ['cream', 'white', 'slate']], traits: ['vocal', 'cuddly', 'mischievous', 'curious'] },
    tuxedo: { name: 'Tuxedo cat', w: 1.5, size: [0.95, 1.1], ears: ['pointy'], tail: ['long'], pattern: ['tux'],
      coats: [['ink', 'white', 'ink'], ['charcoal', 'white', 'ink']], traits: ['mischievous', 'playful', 'curious'] },
    calico: { name: 'Calico', w: 1.5, size: [0.9, 1.05], ears: ['pointy'], tail: ['long'], pattern: ['calico'],
      coats: [['white', 'white', 'honey'], ['cream', 'white', 'rust']], traits: ['independent', 'brave', 'mischievous'] },
  },
};

// Personality: two traits per pet. Each nudges behaviour weights (see Pets.weights).
export const TRAITS = {
  playful: { name: 'Playful', icon: '🎾', desc: 'Always up for a game; brings you toys and gets the zoomies.' },
  lazy: { name: 'Lazy', icon: '💤', desc: 'Naps whenever it can, sleeps in, and trots rather than runs.' },
  curious: { name: 'Curious', icon: '🔍', desc: 'Wanders off to sniff things out – and finds more of them.' },
  loyal: { name: 'Loyal', icon: '🫶', desc: 'Sticks right by your side and waits at the door for you.' },
  independent: { name: 'Independent', icon: '🧭', desc: 'Goes its own way and comes back when it pleases. Bonds slowly, but deeply.' },
  cuddly: { name: 'Cuddly', icon: '🧸', desc: 'Lives for a fuss. Petting and brushing mean the world to it.' },
  brave: { name: 'Brave', icon: '🦁', desc: 'Stands up to wildlife and isn\'t bothered by storms or strangers.' },
  timid: { name: 'Timid', icon: '🫣', desc: 'Shy of strangers and thunder; warms up slowly, then adores you.' },
  mischievous: { name: 'Mischievous', icon: '😼', desc: 'Up to something. Steals, hides and pounces on your feet.' },
  greedy: { name: 'Foodie', icon: '🍖', desc: 'Begs at every meal and loves treats a little too much.' },
  social: { name: 'Social', icon: '👋', desc: 'Loves residents, travellers and other animals.' },
  vocal: { name: 'Chatty', icon: '💬', desc: 'Has a lot to say about everything.' },
};
export const TRAIT_KEYS = Object.keys(TRAITS);
export const CLASHES = [['lazy', 'playful'], ['loyal', 'independent'], ['brave', 'timid'], ['cuddly', 'independent']];

// Bond levels: points from daily care, play, walks, tricks and gifts.
export const BOND = [
  { at: 0, name: 'Getting to know you' }, { at: 12, name: 'Friends' }, { at: 35, name: 'Buddies' },
  { at: 70, name: 'Close friends' }, { at: 120, name: 'Best friends' }, { at: 190, name: 'Inseparable' },
];
export const bondLevel = (pts) => { let l = 0; for (let i = 0; i < BOND.length; i++) if (pts >= BOND[i].at) l = i; return l; };

// Tricks unlock with bond; success depends on mood and practice.
export const TRICKS = {
  sit: { name: 'Sit', lv: 1, state: 'sit', both: true },
  paw: { name: 'High paw', lv: 2, state: 'paw', both: true },
  spin: { name: 'Spin', lv: 2, state: 'spin', both: true },
  speak: { name: 'Speak', lv: 3, state: 'speak', both: true },
  roll: { name: 'Roll over', lv: 3, state: 'roll', both: true },
  beg: { name: 'Beg', lv: 4, state: 'beg', kind: 'dog' },
  dead: { name: 'Play dead', lv: 4, state: 'dead', kind: 'dog' },
  loaf: { name: 'Loaf', lv: 4, state: 'loaf', kind: 'cat' },
  boop: { name: 'Boop', lv: 4, state: 'boop', kind: 'cat' },
  dance: { name: 'Dance', lv: 5, state: 'dance', both: true },
};

// Wearables unlocked by bond level.
export const PET_ACC = [
  { id: null, name: 'Just the collar', lv: 0 }, { id: 'bell', name: 'Brass bell', lv: 1 }, { id: 'bandana', name: 'Bandana', lv: 2 },
  { id: 'bow', name: 'Ribbon bow', lv: 2 }, { id: 'flower', name: 'Flower crown', lv: 3 }, { id: 'hat', name: 'Tiny explorer hat', lv: 4 }, { id: 'scarf', name: 'Knitted scarf', lv: 5 },
];
export const COLLARS = ['terracotta', 'teal', 'mustard', 'plum', 'coral', 'midnight', 'moss', 'rose'];
