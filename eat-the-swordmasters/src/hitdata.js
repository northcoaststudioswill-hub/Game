// What hits what, as tables. No DOM, no three.js: the picture (hitbody.js, hitsword.js, hitplay.js), the sounds and the tests all read it.
// Nothing here is a rule. A fight comes out the same with this file empty.

// ---- each sword does one kind of thing to whoever it meets
//   edge   along the cut, and they turn with it        point  straight through the middle, and they fold round it
//   blunt  it goes in, and they go up                  hook   towards you, and round
//   late   nothing, and then all of it                 chip   short, ugly, and bits come off
export const KIND = {
  drowned: 'edge', needle: 'point', penance: 'blunt', pair: 'edge', wick: 'burn', stub: 'chip',
  oar: 'blunt', clapper: 'blunt', reply: 'point', question: 'hook', after: 'late',
}; // prettier-ignore
// mark: which mark it leaves (batch.js). long, wide: how big. turn: how far they turn with it. push: how far they lean from it.
// up: how far off the floor. fold: how much the top comes forward over it
export const BLOW = {
  edge: { mark: 1, long: 0.62, turn: 1, push: 0.75, up: 0.12, fold: 0 },
  point: { mark: 4, long: 0.24, turn: 0.15, push: 0.7, up: 0, fold: 1 },
  blunt: { mark: 3, long: 0.62, turn: 0.35, push: 1.25, up: 1, fold: 0.2 },
  burn: { mark: 5, long: 0.4, turn: 0.7, push: 0.7, up: 0.2, fold: 0 },
  chip: { mark: 2, long: 0.5, turn: 0.55, push: 1, up: 0.25, fold: 0 },
  hook: { mark: 6, long: 0.55, turn: 1.5, push: -0.9, up: 0.1, fold: 0.3 },
  late: { mark: 1, long: 0.78, turn: 0.8, push: 0.8, up: 0.1, fold: 0 },
};
// ---- what bodies are made of, and how each of those takes it
//   crack: a cut on it is a crack    dent: a heavy blow stays in it    give: how far it moves before it comes back, and stiff: how fast
//   wob: how long it goes on for     in: what colour it is inside      bits: what falls off when there is nothing better to fall off
//   down: how it goes when it can no longer stand
export const STUFF = {
  shell: { crack: 1, give: 0.7, stiff: 15, wob: 0.34, in: 0xffd9c2, bits: 'shard', down: 'rock' },
  reed: { give: 1.15, stiff: 13, wob: 0.24, in: 0xfff1c4, bits: 'straw', down: 'fold' },
  jelly: { dent: 1, give: 1.1, stiff: 11, wob: 0.14, in: 0xd8fff6, bits: 'blob', down: 'melt' },
  flesh: { dent: 1, give: 1, stiff: 12, wob: 0.2, in: 0xff9fb4, bits: 'blob', down: 'melt' },
  bell: { dent: 1, give: 0.75, stiff: 17, wob: 0.12, in: 0x7a1d49, bits: 'scrap', down: 'coin' },
  glass: { crack: 1, give: 0.8, stiff: 19, wob: 0.3, in: 0xe4fbff, bits: 'sliver', down: 'shiver' },
  wood: { crack: 1, give: 0.85, stiff: 16, wob: 0.36, in: 0xffe0a8, bits: 'splinter', down: 'topple' },
  string: { tear: 1, give: 1.25, stiff: 10, wob: 0.18, in: 0xffc3dc, bits: 'thread', down: 'hang' },
  paper: { tear: 1, give: 1.35, stiff: 9, wob: 0.22, in: 0xfffaf0, bits: 'scrapof', down: 'flutter' },
  puff: { dent: 1, give: 1.3, stiff: 10, wob: 0.12, in: 0xfff6d8, bits: 'fluff', down: 'sag' },
};
// ---- who is what. w: 0 a feather, 1 a cupboard. tall: how high the middle of them is. way: what a heavy blow does with their feet
//   roll: over and up again     fall: flat, and up again     spin     float: blown back like a lamp on a string     plant: nothing moves those feet
//   air: how they carry themselves when nothing is happening (hitbody.js, AIRS)
const b = (m, w, tall, way, air) => ({ m, w, tall, way, air });
export const WHO = {
  skit: b('reed', 0.12, 0.95, 'roll', 'twitch'),
  spear: b('reed', 0.2, 1.7, 'fall', 'teeter'),
  jelly: b('jelly', 0.1, 1.4, 'float', 'drift'),
  shell: b('shell', 0.8, 0.9, 'plant', 'heave'),
  eel: b('jelly', 0.15, 0.95, 'spin', 'slink'),
  bell: b('bell', 0.4, 1.2, 'spin', 'toll'),
  clam: b('shell', 0.3, 0.5, 'roll', 'chatter'),
  urchin: b('shell', 0.7, 0.9, 'roll', 'heave'),
  nurse: b('jelly', 0.12, 1.5, 'float', 'drift'),
  huff: b('puff', 0.05, 0.85, 'float', 'pant'),
  angler: b('wood', 0.3, 1.05, 'fall', 'fidget'),
  half: b('string', 0.45, 1.7, 'spin', 'drift'),
  hop: b('reed', 0.02, 0.6, 'roll', 'twitch'),
  brolly: b('paper', 0.18, 1.0, 'float', 'teeter'),
  splice: b('string', 0.25, 0.95, 'spin', 'fidget'),
  moor: b('bell', 0.85, 1.0, 'plant', 'heave'),
  skim: b('jelly', 0.15, 0.8, 'spin', 'slink'),
  bellow: b('puff', 0.6, 0.9, 'plant', 'pant'),
  limp: b('shell', 0.55, 0.7, 'spin', 'chatter'),
  ditto: b('glass', 0.3, 1.1, 'spin', 'drift'),
  top: b('wood', 0.15, 0.9, 'spin', 'teeter'),
  tock: b('wood', 0.35, 1.2, 'fall', 'toll'),
  daub: b('wood', 0.3, 1.0, 'fall', 'fidget'),
  pip: b('puff', 0.02, 0.5, 'roll', 'twitch'),
  snip: b('bell', 0.2, 1.0, 'fall', 'chatter'),
  nod: b('reed', 0.7, 1.4, 'plant', 'toll'),
  plumb: b('bell', 0.35, 1.3, 'float', 'toll'),
  draft: b('paper', 0.1, 1.2, 'float', 'teeter'),
  hinge: b('wood', 0.7, 1.2, 'plant', 'heave'),
  doze: b('puff', 0.75, 0.9, 'plant', 'pant'),
  cask: b('wood', 0.45, 0.8, 'roll', 'fidget'),
  pod: b('reed', 0.2, 0.9, 'fall', 'chatter'),
  pea: b('reed', 0.01, 0.35, 'roll', 'twitch'),
  crock: b('shell', 0.6, 0.8, 'plant', 'chatter'),
  ladle: b('bell', 0.25, 1.2, 'fall', 'fidget'),
  drum: b('wood', 0.35, 0.95, 'roll', 'toll'),
  stitch: b('string', 0.15, 1.3, 'spin', 'teeter'),
  kite: b('paper', 0.05, 1.7, 'float', 'drift'),
  snuff: b('bell', 0.25, 1.1, 'fall', 'twitch'),
  pane: b('glass', 0.4, 1.2, 'fall', 'teeter'),
  hat: b('reed', 0.05, 1.2, 'float', 'drift'),
  guest: b('reed', 0.1, 1.2, 'float', 'drift'),
  second: b('glass', 0.5, 1.2, 'spin', 'drift'),
  snatch: b('paper', 0.1, 0.9, 'roll', 'twitch'),
  post: b('wood', 0.8, 1.3, 'plant', 'heave'),
  // the ones with names
  reed: b('reed', 0.55, 2.1, 'plant', 'heron'),
  toad: b('flesh', 1, 1.0, 'plant', 'pant'),
  abbot: b('shell', 1, 1.3, 'plant', 'heave'),
  thread: b('string', 0.55, 1.8, 'plant', 'drift'),
  cook: b('bell', 0.9, 1.2, 'plant', 'heave'),
  puppet: b('wood', 0.45, 1.5, 'plant', 'jerk'),
  lamp: b('glass', 0.55, 2.0, 'plant', 'drift'),
  moth: b('paper', 0.45, 1.9, 'plant', 'drift'),
  first: b('flesh', 0.75, 1.7, 'plant', 'slink'),
  pell: b('wood', 0.3, 1.0, 'plant', 'twitch'),
  nobody: b('reed', 0.75, 2.0, 'plant', 'drift'),
  horse: b('shell', 0.8, 1.7, 'plant', 'stamp'),
  pen: b('shell', 0.75, 1.5, 'plant', 'drift'),
  house: b('wood', 1, 2.4, 'plant', 'heave'),
  rest: b('jelly', 1, 1.6, 'plant', 'pant'),
  clay: b('jelly', 0.95, 1.4, 'plant', 'heave'),
  clock: b('bell', 0.6, 2.2, 'plant', 'toll'),
  grower: b('jelly', 0.95, 1.4, 'plant', 'slink'),
  onion: b('paper', 0.8, 1.5, 'plant', 'heave'),
  joiner: b('wood', 0.65, 2.3, 'plant', 'jerk'),
  nettle: b('reed', 0.3, 1.1, 'plant', 'twitch'),
  plank: b('wood', 0.6, 1.4, 'plant', 'toll'),
  bunting: b('puff', 0.35, 1.0, 'plant', 'fidget'),
  rival: b('flesh', 0.3, 1.1, 'plant', 'slink'),
  kid: b('flesh', 0.2, 0.9, 'plant', 'fidget'),
}; // prettier-ignore
const guess = {};
// anybody new is guessed from what the rules say about them, until there is a line above
export function who(k, d = {}, m) {
  return (
    WHO[k] ||
    guess[k] ||
    (guess[k] = b(
      m || 'flesh',
      d.heavy ? 0.8 : 0.25,
      0.8 + (d.r || 0.5) * 0.6,
      d.heavy ? 'plant' : 'fall',
      d.float ? 'drift' : 'fidget',
    ))
  );
}
// how hard a blow was, 0 to 1, from what the rules said about it
export const hardness = (v, c) => {
  const h = v.how === 'heavy' || v.how === 'tech';
  return Math.min(1, (h ? 0.62 : 0.26) + Math.min(0.38, (v.dmg || 0) / 90) + (c && c.slam ? 0.15 : 0));
};
// ---- the last blow, and why it was the last. In this order: the first that is true is the one you see
//   last: nobody else is left    edge: their back was to the water    parry: straight after you turned one aside
//   back: they were not looking at you    plain: none of that
export function reason(o) {
  return o.last ? 'last' : o.edge ? 'edge' : o.parry ? 'parry' : o.back ? 'back' : 'plain';
}
