// Builds: what grows out of what (fusions), arts that fork, arts that answer each other, and swords that remember you.
// No DOM and no three.js, and nothing imported from sim.js, so bots play all of it. sim.js calls in here at a few named moments.
import * as W from './roadarts.js'; // the three arts from the coast
import * as Wd from './wideforge.js'; // the longer climb: five swords and what grows there
import * as Wg from './wideground.js';
import { WMAST, WFUSIONS } from './widedata.js';
import { MUTATIONS, DEEP, BLADES, TECHS } from './data.js';
import { Exact as Math } from './exact.js';
const DT = 1 / 60,
  TAU = Math.PI * 2,
  hyp = Math.hypot,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  ang = (dx, dz) => Math.atan2(dx, dz),
  wrap = (a) => {
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a;
  },
  near = (S, x, z, r) => S.enemies.filter((e) => S.alive(e) && hyp(e.x - x, e.z - z) < r + e.r),
  toward = (o, e) => ang(e.x - o.x, e.z - o.z);

// Ways to fight. Every mutation belongs to one, and the cards say which.
export const STYLES = {
  parry: 'Parrying',
  still: 'Standing still',
  dash: 'Slipping past',
  art: 'Arts',
  throw: 'Throwing',
  blood: 'Nearly dying',
  brood: 'Company',
  heavy: 'Breaking and eating',
};
// Two things you have grown, growing into each other.
export const FUSIONS = [
  { id: 'note', of: ['eye', 'reverb'], style: 'parry', col: 0x7de3ff, name: 'The Long Note', desc: 'A parry rings three times, each wider than the last, and shots break on it.' }, // prettier-ignore
  { id: 'word', of: ['streak', 'answer'], style: 'parry', col: 0xffe45c, name: 'The Last Word', desc: 'Every second parry, your next cut reaches everyone in the room, wherever they are.' }, // prettier-ignore
  { id: 'foregone', of: ['answer', 'memory'], style: 'parry', col: 0xffffff, name: 'Foregone', desc: 'Parry, and the cut that answers it has already happened. You may add another.' }, // prettier-ignore
  { id: 'red', of: ['eye', 'tongue'], style: 'parry', col: 0xff2f4e, name: 'Red Letter', desc: 'Parry a red attack and whoever sent it falls over.' }, // prettier-ignore
  { id: 'reef', of: ['root', 'crust'], style: 'still', col: 0xff8a6b, name: 'The Reef', desc: 'Stand still and coral closes over you. The next blow breaks on it, and it breaks back.' }, // prettier-ignore
  { id: 'grove', of: ['root', 'long'], style: 'still', col: 0x3fbf7a, name: 'The Kelp Forest', desc: 'While you are rooted, every cut also comes up under everyone in sight.' }, // prettier-ignore
  { id: 'breath', of: ['slack', 'spit'], style: 'still', col: 0x9fdcff, name: 'Held Breath', desc: 'Stand still and shells gather in the air around you. Move, and they all go.' }, // prettier-ignore
  { id: 'black', of: ['wake', 'gaff'], style: 'dash', col: 0x5b2a9d, name: 'Black Tide', desc: 'Dash back through your own ink and all of it goes off.' }, // prettier-ignore
  { id: 'nowhere', of: ['twodash', 'slip'], style: 'dash', col: 0xc9a0ff, name: 'Nowhere', desc: 'Two dashes in a row and nobody can find you. They go on fighting where you were. Your first cut ends it, badly for someone.' }, // prettier-ignore
  { id: 'skins', of: ['slick', 'husk'], style: 'dash', col: 0x9a5bff, name: 'Shed Skins', desc: 'The husks you leave stay standing, and cut when you cut.' }, // prettier-ignore
  { id: 'chorus', of: ['sac', 'rote'], style: 'art', col: 0xff9ad0, name: 'Chorus', desc: 'Every art goes off a second time, by itself, a moment later.' }, // prettier-ignore
  { id: 'reply', of: ['sac', 'reverb'], style: 'art', col: 0x7fe0cf, name: 'Call and Response', desc: 'Parry while you hold two charges and your art answers by itself, for nothing.' }, // prettier-ignore
  { id: 'habit', of: ['rote', 'law'], style: 'art', col: 0x7de3ff, name: 'Force of Habit', desc: 'After an art, your next three cuts each throw a crescent of tide.' }, // prettier-ignore
  { id: 'broad', of: ['spit', 'splinter'], style: 'throw', col: 0xffc93d, name: 'Broadside', desc: 'Whatever you throw, you throw three.' }, // prettier-ignore
  { id: 'shoal', of: ['spit', 'homesick'], style: 'throw', col: 0x7de3ff, name: 'The Shoal', desc: 'Nothing you throw is lost. It swims round you, and all of it goes when you parry or dash.' }, // prettier-ignore
  { id: 'table', of: ['knives', 'beak'], style: 'throw', col: 0xfff4dc, name: 'Table Manners', desc: 'For a while after you eat, every cut throws a knife.' }, // prettier-ignore
  { id: 'fever', of: ['hot', 'spite'], style: 'blood', col: 0xff5a3c, name: 'Fever', desc: 'Below half health nothing can make you flinch, and every cut burns them and feeds you.' }, // prettier-ignore
  { id: 'fourth', of: ['hearts', 'spite'], style: 'blood', col: 0xff3f6b, name: 'The Fourth Heart', desc: 'The other heart comes back every fight. When it starts, you cannot die for six seconds.' }, // prettier-ignore
  { id: 'bone', of: ['hot', 'famine'], style: 'blood', col: 0xf3e6d2, name: 'Skin and Bone', desc: 'With no charge left, an art costs 6 health instead.' }, // prettier-ignore
  { id: 'litter', of: ['brood', 'doting'], style: 'brood', col: 0xff9ad0, name: 'The Litter', desc: 'Your small things have found swords. They cut when you cut.' }, // prettier-ignore
  { id: 'fed', of: ['brood', 'beak'], style: 'brood', col: 0xffb596, name: 'Fed First', desc: 'Small things tear at anyone broken, and bring you some.' }, // prettier-ignore
  { id: 'off', of: ['brood', 'spit'], style: 'brood', col: 0xffd23d, name: 'Off You Go', desc: 'Your last cut throws a small thing at somebody. It holds on.' }, // prettier-ignore
  { id: 'eldest', of: ['brood', 'queen'], style: 'brood', col: 0xb07bff, name: 'The Eldest', desc: 'The big one stands up for you. Every few seconds it takes a blow that was yours, and minds.' }, // prettier-ignore
  { id: 'pool', of: ['barbs', 'under'], style: 'heavy', col: 0x2f8fd0, name: 'Whirlpool', desc: 'Your last cut leaves a hole in the water, turning, that drags them in.' }, // prettier-ignore
  { id: 'crack', of: ['brittle', 'barbs'], style: 'heavy', col: 0xffd6a0, name: 'Shell-Cracker', desc: 'When a stance breaks, everyone near it cracks too.' }, // prettier-ignore
  { id: 'whole', of: ['stomach', 'beak'], style: 'heavy', col: 0xff7a5c, name: 'Bottomless', desc: 'You can eat anyone under two fifths of their health, broken or not. Masters lose a bigger mouthful.' }, // prettier-ignore
  { id: 'big', of: ['stomach', 'hunger'], style: 'heavy', col: 0x7a3bd0, name: 'Too Big', desc: 'You grow with every meal, and your last cut shakes the floor.' }, // prettier-ignore
];
FUSIONS.push(...WFUSIONS); // widedata.js
export const FUSE = Object.fromEntries(FUSIONS.map((f) => [f.id, f]));
// looked up every time: growth.js adds some of its own after this file has been read, and so may anybody
const ALL = () => [...MUTATIONS, ...DEEP];
export const mutation = (id) => MUTATIONS.find((m) => m.id === id) || DEEP.find((m) => m.id === id);
export const kin = (id) => FUSIONS.filter((f) => f.of.includes(id));
// Something that has already grown into something else is spoken for, so what you fuse first is a choice.
export const spent = (p, id) => FUSIONS.some((f) => (p.fus || {})[f.id] && f.of.includes(id));
const leaning = (p, style) => ALL().filter((m) => p.mut[m.id] && m.style === style).length;
// The one thing this would grow into if you took it now, or null. When there are two, the way you already lean
// decides, and after that whichever you have seen less of (p.old).
export function completes(p, id) {
  if (p.mut[id]) return null;
  const L = FUSIONS.filter((f) => f.of.includes(id) && f.of.every((m) => m === id || (p.mut[m] && !spent(p, m))));
  return L.sort((a, b) => leaning(p, b.style) - leaning(p, a.style) || (p.old?.[a.id] || 0) - (p.old?.[b.id] || 0))[0] || null;
}
// Takes a mutation and says what grew out of it.
export function take(p, id) {
  const f = completes(p, id);
  p.mut[id] = 1;
  if (id === 'stomach') {
    p.max += 30;
    p.hp += 30;
  }
  if (!f) return null;
  p.fus[f.id] = 1;
  return f;
}
// what to call after anything else hands out a mutation (strangers, gifts, old saves). A list of what grew
export function fuse(p) {
  p.fus = p.fus || {};
  const L = [];
  for (const f of FUSIONS)
    if (!p.fus[f.id] && f.of.every((m) => p.mut[m] && !spent(p, m))) {
      p.fus[f.id] = 1;
      L.push(f);
    }
  return L;
}
// n cards. Something that goes with what you have turns up more often than chance, but never fills the hand.
// from: what may be offered (growth.js keeps some things back)
export function draft(rnd, p, deep = false, n = 3, from = deep ? DEEP : MUTATIONS) {
  const own = {};
  Object.keys(p.mut).forEach((m) => {
    const q = mutation(m);
    if (q && q.style) own[q.style] = (own[q.style] || 0) + 1;
  });
  const pool = from.filter((m) => !p.mut[m.id]),
    W = (m) => (completes(p, m.id) ? 1.5 : 1) * (own[m.style] ? 1.35 : 1),
    out = [];
  while (out.length < n && pool.length) {
    // three cards of one kind is not a choice
    const ok = pool.filter((m) => out.filter((o) => o.style && o.style === m.style).length < 2),
      L = ok.length ? ok : pool,
      tot = L.reduce((a, m) => a + W(m), 0);
    let r = rnd() * tot,
      i = 0;
    while (i < L.length - 1 && (r -= W(L[i])) > 0) i++;
    out.push(L[i]);
    pool.splice(pool.indexOf(L[i]), 1);
  }
  return out;
}

// ---- arts that grow. Use one often enough and it is ready to become one of two things.
export const RIPE = 5;
export const FORKS = {
  cut: [
    { id: 'back', name: 'The Drowned Cut, Returning', desc: 'The crescent turns round at the end and comes home through them.' },
    { id: 'three', name: 'Three Drowned Cuts', desc: 'Three smaller crescents, spread like fingers.' },
  ],
  reed: [
    { id: 'bed', name: 'Reed Bed', desc: 'Reeds come up all along the way you went.' },
    { id: 'twice', name: 'There and Back', desc: 'At the far end you turn round and do it again.' },
  ],
  toad: [
    { id: 'appeal', name: 'Appeal', desc: 'You bounce. Twice more, onto whoever is nearest.' },
    { id: 'heavy', name: 'Final Verdict', desc: 'The floor thinks about it for a moment, then agrees, twice as wide.' },
  ],
  abbot: [
    { id: 'stand', name: 'Standing Bell', desc: 'The bell stays where you rang it, and rings three times more.' },
    { id: 'jar', name: 'Bell Jar', desc: 'The bell closes over you. The next blow only rings it again.' },
  ],
  thread: [
    { id: 'third', name: 'Third Self', desc: 'Two of you turn up. They take it in turns.' },
    { id: 'better', name: 'Better Half', desc: 'The other you stops guessing. It cuts exactly when you cut.' },
  ],
  cook: [
    { id: 'over', name: 'Boil Over', desc: 'After five seconds the lid comes off.' },
    { id: 'simmer', name: 'Low Simmer', desc: 'It lasts twice as long and you drink the steam.' },
  ],
  puppet: [
    { id: 'tangle', name: 'Tangle', desc: 'Everyone you pull is tied together. Hurt one and the rest feel it.' },
    { id: 'cast', name: 'Cast Off', desc: 'You pull them in, and then you let go very hard.' },
  ],
  lamp: [
    { id: 'one', name: 'One Big Lantern', desc: 'All five in one. It is slow, and then it is enormous.' },
    { id: 'low', name: 'Candlelight', desc: 'They stay. For eight seconds they circle you and burn whatever comes close.' },
  ],
  moth: [
    { id: 'encore', name: 'Encore', desc: 'When the first one bursts, another gets up where you are standing.' },
    {
      id: 'trap',
      name: 'Trapdoor',
      desc: 'Use it again while they are watching the dust and you change places. This one is free.',
    },
  ],
};
Object.assign(FORKS, W.FORKS2);
export const forkOf = (p, id) => ((p.fork || {})[id] && (FORKS[id] || []).find((f) => f.id === p.fork[id])) || null;
export const artName = (p, id) => (forkOf(p, id) || TECHS[id]).name;
// the art that is ready to change, if there is one; a quiet pool ripens whichever you are holding
export const ripe = (p, now = false) =>
  [p.tech, ...p.techs].find((k) => FORKS[k] && !(p.fork || {})[k] && ((p.fed || {})[k] >= RIPE || (now && k === p.tech))) || null;
export const feed = (p, id, f) => ((p.fork = p.fork || {}), (p.fork[id] = f));

// ---- one art straight after another. Nobody tells you about these.
export const DUETS = [
  { id: 'cutreed', of: ['cut', 'reed'], name: 'Cut Reed', desc: 'The whole way across, crescents fall to either side.' },
  { id: 'cuttoad', of: ['cut', 'toad'], name: 'Overruled', desc: 'Where you land, the tide goes out in every direction.' },
  {
    id: 'exit',
    of: ['reed', 'moth'],
    name: 'Exit, Pursued',
    desc: 'You leave through them, and three of you stay behind to burst.',
  },
  { id: 'sides', of: ['reed', 'thread'], name: 'From Both Sides', desc: 'You cross from here. You cross from there.' },
  { id: 'sentence', of: ['toad', 'abbot'], name: 'Sentence', desc: 'The bell comes down with you on it. Everyone hears.' },
  { id: 'drop', of: ['toad', 'puppet'], name: 'The Drop', desc: 'Everyone goes up. Everyone comes down.' },
  {
    id: 'house',
    of: ['abbot', 'lamp'],
    name: 'Lighthouse',
    desc: 'The bell rings and the light goes out in all directions at once.',
  },
  { id: 'stew', of: ['cook', 'puppet'], name: 'Stew', desc: 'Pull them all in, and put the lid on.' },
  { id: 'flambe', of: ['cook', 'lamp'], name: 'Flambé', desc: 'Five fires, each where somebody is standing.' },
  { id: 'full', of: ['thread', 'moth'], name: 'Full House', desc: 'Every one of you is on stage.' },
];
DUETS.push(...W.DUETS2);
export const duetOf = (a, b) => DUETS.find((d) => a !== b && d.of.includes(a) && d.of.includes(b)) || null;

// ---- swords that remember you. on: 'dash' cut just after a dash, 'parry' just after a parry, 'hold' keep holding cut
const K = (pre, act, rec, r, a, dmg, step, o) => ({ pre, act, rec, r, a, dmg, step, ...o });
export const MAST = {
  drowned: {
    moves: [
      { id: 'undertow', on: 'dash', name: 'Undertow', desc: 'Cut out of a dash: a low cut all the way round.', c: K(0.05, 0.12, 0.24, 3.1, 6.2, 14, 0.8, { heavy: 1 }) }, // prettier-ignore
      { id: 'haul', on: 'parry', name: 'Haul', desc: 'Cut straight after a parry: haul them in by it.', c: K(0.07, 0.1, 0.24, 3.4, 2.2, 19, 1.2, { heavy: 1, post: 0.9, haul: 1 }) }, // prettier-ignore
    ],
    form: {
      name: 'Ebb and Flood',
      desc: 'Wait half a breath between cuts, until the blade pulls. The next one is a wave.',
      combo: [K(0.06, 0.09, 0.2, 2.5, 2.4, 9, 0.55), K(0.06, 0.09, 0.2, 2.5, 2.4, 9, 0.55, { flip: 1 }), K(0.12, 0.1, 0.26, 2.9, 2.9, 16, 0.9, { heavy: 1 })], // prettier-ignore
    },
    deeds: [
      { k: 'afterdash', n: 6, t: 'Cut someone in the moment after a dash' },
      { k: 'afterparry', n: 8, t: 'Cut whoever you just parried' },
      { k: 'master', n: 2, t: 'Beat a master with it' },
    ],
  },
  needle: {
    moves: [
      { id: 'cross', on: 'dash', name: 'Crossing', desc: 'Cut out of a dash: go straight through them and out the other side.', c: K(0.06, 0.16, 0.2, 3.4, 0.9, 16, 6, { heavy: 1, thrust: 1, thru: 1 }) }, // prettier-ignore
      { id: 'patience', on: 'hold', name: 'A Hundred Years', desc: 'Keep holding cut: draw back. The longer you wait, the further it goes.', c: K(0.05, 0.1, 0.32, 5, 0.6, 22, 0.6, { heavy: 1, thrust: 1, far: 4.5, more: 36 }) }, // prettier-ignore
    ],
    form: {
      name: 'Heron Walks Backwards',
      desc: 'Every thrust steps you out of reach. The fourth comes all the way back in.',
      combo: [
        K(0.05, 0.07, 0.17, 4.4, 0.6, 10, 0, { thrust: 1, back: 0.55 }),
        K(0.05, 0.07, 0.17, 4.4, 0.6, 10, 0, { thrust: 1, back: 0.55 }),
        K(0.05, 0.07, 0.17, 4.4, 0.6, 10, 0, { thrust: 1, back: 0.55 }),
        K(0.12, 0.12, 0.26, 4.6, 0.8, 30, 3.4, { thrust: 1, heavy: 1 }),
      ],
    },
    deeds: [
      { k: 'afterdash', n: 8, t: 'Cut someone in the moment after a dash' },
      { k: 'reach', n: 30, t: 'Cut someone from as far away as it goes' },
      { k: 'neat', n: 1, t: 'Beat a master and be hurt no more than twice' },
    ],
  },
  penance: {
    moves: [
      { id: 'shoulder', on: 'dash', name: 'Procession', desc: 'Cut out of a dash: walk through them. Nothing stops you, and nobody stays standing.', c: K(0.08, 0.16, 0.32, 2.7, 3.4, 18, 2.6, { heavy: 1, post: 1.3, shove: 1 }) }, // prettier-ignore
      { id: 'toll', on: 'hold', name: 'Toll', desc: 'Keep holding cut: lift it as high as it goes. It comes down on everyone near.', c: K(0.08, 0.1, 0.4, 3.2, 6.28, 25, 0.4, { heavy: 1, post: 0.9, far: 1.5, more: 34, slam: 1 }) }, // prettier-ignore
    ],
    form: {
      name: 'Vespers',
      desc: 'It does not stop. Each blow swings into the next one, faster, for as long as you keep up.',
      combo: [K(0.2, 0.11, 0.3, 3.1, 3, 15, 0.7, { heavy: 1, post: 0.8 }), K(0.2, 0.11, 0.3, 3.1, 3, 15, 0.7, { heavy: 1, post: 0.8, flip: 1 })], // prettier-ignore
    },
    deeds: [
      { k: 'break', n: 8, t: 'Break a stance' },
      { k: 'two', n: 12, t: 'Hit two of them with one blow' },
      { k: 'twice', n: 2, t: 'Break the same master twice in one fight' },
    ],
  },
  pair: {
    moves: [
      { id: 'crossed', on: 'dash', name: 'Crossed', desc: 'Cut out of a dash: both at once, from both sides.', c: K(0.03, 0.12, 0.17, 2.6, 3.8, 9, 1, { multi: 2, gain: 2 }) }, // prettier-ignore
      { id: 'scissors', on: 'parry', name: 'Scissors', desc: 'Cut straight after a parry: four cuts in the time of one.', c: K(0.04, 0.2, 0.2, 2.6, 2.4, 6.5, 1.6, { multi: 4, heavy: 1, gain: 1 }) }, // prettier-ignore
    ],
    form: {
      name: 'One Away',
      desc: 'The third cut throws the left one. It stays where it lands. Dash, and it comes home through them.',
      combo: [
        K(0.04, 0.07, 0.13, 2.3, 2.2, 8, 0.6, { gain: 2 }),
        K(0.03, 0.07, 0.13, 2.3, 2.2, 8, 0.6, { flip: 1, gain: 2 }),
        K(0.08, 0.08, 0.2, 2.4, 2.4, 11, 0.4, { gain: 2, away: 1 }),
      ],
    },
    deeds: [
      { k: 'afterdash', n: 8, t: 'Cut someone in the moment after a dash' },
      { k: 'chain', n: 14, t: 'Land all four cuts of the chain' },
      { k: 'arts', n: 4, t: 'Use three arts in one fight' },
    ],
  },
  wick: {
    moves: [
      { id: 'sparks', on: 'dash', name: 'Sparks', desc: 'Cut out of a dash: shake three flames off it.', c: K(0.05, 0.08, 0.2, 2.4, 2.4, 7, 0.4, { fan: 3 }) }, // prettier-ignore
      { id: 'blow', on: 'hold', name: 'Blow', desc: 'Keep holding cut: breathe in. Let go: breathe out, and it is all on fire.', c: K(0.06, 0.36, 0.26, 3.8, 1.3, 7, 0, { multi: 4, breath: 1, far: 1.2, more: 7 }) }, // prettier-ignore
    ],
    form: {
      name: 'Both Ends',
      desc: 'Every cut throws a flame, and each costs you a little health. Parries and kills give it back.',
      combo: [K(0.06, 0.08, 0.2, 2.35, 2.1, 7, 0.5, { shot: 6 }), K(0.06, 0.08, 0.2, 2.35, 2.1, 7, 0.5, { flip: 1, shot: 6 }), K(0.12, 0.1, 0.26, 2.6, 2.6, 10, 0.4, { heavy: 1, shot: 11 })], // prettier-ignore
    },
    deeds: [
      { k: 'flame', n: 30, t: 'Hit someone with its flame' },
      { k: 'clean', n: 4, t: 'Finish a fight without being hurt' },
      { k: 'double', n: 5, t: 'Put two of them out within a second' },
    ],
  },
  stub: {
    moves: [
      { id: 'shards', on: 'dash', name: 'Offcuts', desc: 'Cut out of a dash: snap a length off and throw the pieces.', c: K(0.05, 0.09, 0.2, 2.2, 2.4, 8, 0.4, { shards: 4 }) }, // prettier-ignore
      { id: 'keystone', on: 'parry', name: 'Keystone', desc: 'Cut straight after a parry: this one builds as it lands.', c: K(0.06, 0.1, 0.22, 2.6, 2.4, 14, 1.4, { heavy: 1, key: 1 }) }, // prettier-ignore
    ],
    form: {
      name: 'Finished',
      desc: 'It starts every fight whole and wears down as you cut. A parry makes it whole again.',
      combo: null,
    },
    deeds: [
      { k: 'full', n: 3, t: 'Build it to its whole length' },
      { k: 'afterparry', n: 8, t: 'Cut whoever you just parried' },
      { k: 'all', n: 3, t: 'Hit a master with all of it at once' },
    ],
  },
};
Object.assign(MAST, WMAST);
// everything one sword has to say about itself: how far you are, and the one thing it wants next
export function mastery(mast, k) {
  const M = MAST[k],
    m = (mast || {})[k] || {},
    lv = M ? clamp(m.lv | 0, 0, 3) : 0;
  if (!M) return null;
  return {
    lv,
    n: m.n | 0,
    form: lv > 2 && m.form ? 1 : 0,
    next: M.deeds[lv] || null,
    known: M.moves.slice(0, Math.min(2, lv)),
    second: lv > 2 ? M.form : null,
  };
}
// what a fight has shown the sword. Call with every event; returns the step just learned (1, 2, 3), or 0, or -1 for a little progress
export function study(mast, S, v) {
  const p = S.p,
    k = p.blade,
    M = MAST[k];
  if (!M) return 0;
  const m = mast[k] || (mast[k] = { lv: 0, n: 0 }),
    d = M.deeds[m.lv | 0];
  if (!d || v.k !== 'feat' || v.f !== d.k) return 0;
  m.n = (m.n | 0) + 1;
  if (m.n < d.n) return -1;
  m.n = 0;
  m.lv = (m.lv | 0) + 1;
  return m.lv;
}
// hands the sword you are carrying what it has taught you
export function arm(p, mast) {
  const q = mastery(mast, p.blade);
  p.know = q ? q.lv : 0;
  p.form = q ? q.form : 0;
  p.len = p.form ? 5 : 1;
}
const known = (p, on) => {
  const M = MAST[p.blade];
  return (M && M.moves.slice(0, Math.min(2, p.know || 0)).find((m) => m.on === on)) || null;
};
export const holds = (p) => known(p, 'hold');
// drawing back, and letting go
export function wind(S, inp, dir) {
  const p = S.p,
    m = holds(p),
    u = clamp((p.t - 0.12) / 0.75, 0, 1);
  const aim = inp.aim ?? dir ?? p.a,
    t = S.target(m && m.c.far > 2 ? 11 : 6, aim);
  p.a = t ? toward(p, t) : aim;
  if (u >= 1 && !p.drawn) {
    p.drawn = 1;
    S.emit('drawn', {});
  }
  if (inp.atkH && m) return;
  p.drawn = 0;
  if (!m || p.t < 0.12) {
    p.st = 'free';
    return;
  }
  const c = m.c;
  p.combo = 0;
  p.c = { ...c, r: c.r + c.far * u, dmg: c.dmg + c.more * u, step: c.slam || c.breath ? 0 : 0.6 + u, u, mv: 1 };
  p.step = p.c.step;
  p.st = 'atk';
  p.t = 0;
  p.hits = new Set();
  const step = p.step;
  swing(S, t);
  p.lastCut = true;
  p.step = c.slam || c.breath ? 0 : step;
  S.emit('move', { m: m.id, u });
  S.emit('swing', { n: 2, a: p.a, c: p.c });
}
export const combo = (p) => (p.form && MAST[p.blade] && MAST[p.blade].form.combo) || BLADES[p.blade].combo;

// ================================================================ in the fight
const feat = (S, f) => S.emit('feat', { f });
export function blank(S) {
  S.pals = [];
  S.mine = []; // things of yours that go off in a moment: { shape, t, T, dmg, post, how, k }
  S.eddies = [];
  S.fires = [];
  S.bells = [];
  S.away = null; // the left-hand sword, when it is not in your hand
  Object.assign(S.p, {
    did: {},
    drawn: 0,
    cutEnd: -9,
    stood: 0,
    rooted: 0,
    coral: 0,
    coralT: 0,
    gone: 0,
    goneT: 0,
    ghost: null,
    orbit: 0,
    breath: 0,
    breathT: 0,
    frenzy: 0,
    table: 0,
    habit: 0,
    rote: 0,
    ans: null,
    word: 0,
    wordN: 0,
    egg: 0,
    guardian: 0,
    replyT: 0,
    jar: 0,
    candle: 0,
    candleT: 0,
    heldT: 0,
    mom: 0,
    dashEnd: -9,
    parryAt: -9,
    dashN: 0,
    lastArt: null,
    bounce: 0,
    twice: 0,
    run: 0,
    len: S.p.form ? 5 : 1,
  });
  S.F = { hurt: 0, arts: 0, brk: 0, kill: -9, chain: 0 };
  W.blank2(S);
  Wd.blank3(S);
}
export function fresh(S) {
  const p = S.p;
  Wd.fresh3(S);
  if (p.fus.fourth) p.saved = 0;
  if (p.mut.brood) hatch(S, 0, 1);
  if (p.mut.queen) (hatch(S, 1, 1), hatch(S, 2, 1));
}
// ---- small things
export function hatch(S, i = 0, stay = 0, x, z) {
  const p = S.p,
    small = S.pals.filter((q) => !q.big),
    a = p.a + Math.PI + (i - 1) * 0.9;
  if (small.length >= (p.fus.off ? 5 : 4)) {
    small[0].t = 0;
    return null;
  }
  const q = { id: S.uid++, x: x ?? p.x + Math.sin(a) * 1.2, z: z ?? p.z + Math.cos(a) * 1.2, a: p.a, t: 0, life: stay ? 1e9 : 14, cd: 0.4 + i * 0.25, snap: 0, on: null, stay }; // prettier-ignore
  S.pals.push(q);
  S.emit('hatch', { x: q.x, z: q.z, q });
  if (p.mut.queen && !S.pals.some((o) => o.big) && S.pals.filter((o) => !o.on).length >= 3) {
    // three of them have an idea
    const L = S.pals.filter((o) => !o.on).slice(0, 3);
    S.pals = S.pals.filter((o) => !L.includes(o));
    const b = { id: S.uid++, x: L[0].x, z: L[0].z, a: p.a, t: 0, life: 1e9, cd: 0.6, snap: 0, on: null, big: 1 };
    S.pals.push(b);
    S.emit('pile', { x: b.x, z: b.z, q: b });
  }
  return q;
}
function snap(S, q, e, k = 1) {
  const p = S.p,
    br = p.fus.fed && e.st === 'broken' ? 3 : 1;
  q.snap = 0.22;
  q.a = toward(q, e);
  S.emit('snap', { x: q.x, z: q.z, a: q.a, big: q.big, sword: p.fus.litter });
  S.hurt(e, (q.big ? 11 : 4) * k * br, (q.big ? 11 : 3.5) * k, q.a, 'self');
  if (p.fus.fed && e.st === 'broken') S.heal(q.big ? 2 : 1);
}
function stepPals(S) {
  const p = S.p;
  for (const q of S.pals) {
    q.t += DT;
    q.cd -= DT;
    q.snap = Math.max(0, q.snap - DT);
    if (q.on) {
      if (!S.alive(q.on) || q.t > 5) {
        q.on = null;
        q.life = q.t + (q.stay ? 1e9 : 5);
        continue;
      }
      q.x = q.on.x + Math.sin(q.hang) * (q.on.r + 0.1);
      q.z = q.on.z + Math.cos(q.hang) * (q.on.r + 0.1);
      if (q.cd <= 0) {
        q.cd = 0.55;
        snap(S, q, q.on, 0.8);
      }
      continue;
    }
    let b = null,
      bd = 12;
    for (const e of S.enemies) {
      if (!S.alive(e)) continue;
      const d = hyp(e.x - q.x, e.z - q.z) - (e.st === 'broken' && p.fus.fed ? 4 : 0);
      if (d < bd) {
        bd = d;
        b = e;
      }
    }
    // the eldest keeps itself between you and whoever is winding up
    const i = S.pals.indexOf(q),
      g = b || { x: p.x - Math.sin(p.a + i) * 1.6, z: p.z - Math.cos(p.a + i) * 1.6, r: 0 },
      off = b ? b.r + (q.big ? 1 : 0.65) : 0.2,
      wa = b ? Math.sin(i * 2.4 + q.id) * 1.1 : 0,
      w = ang(g.x - q.x, g.z - q.z),
      gx = g.x - Math.sin(w + wa) * off,
      gz = g.z - Math.cos(w + wa) * off,
      d = hyp(gx - q.x, gz - q.z);
    if (d > 0.15) {
      const v = Math.min(d, (q.big ? 5 : 6.4) * DT);
      q.x += ((gx - q.x) / d) * v;
      q.z += ((gz - q.z) / d) * v;
      q.a = w;
    }
    if (b && q.cd <= 0 && hyp(b.x - q.x, b.z - q.z) < b.r + (q.big ? 1.5 : 1.1)) {
      q.cd = q.big ? 1.1 : 1.25;
      snap(S, q, b);
    }
    for (const o of S.pals)
      if (o !== q && !o.on) {
        const dx = q.x - o.x,
          dz = q.z - o.z,
          l = hyp(dx, dz) || 0.1;
        if (l < 0.6) {
          q.x += (dx / l) * 0.02;
          q.z += (dz / l) * 0.02;
        }
      }
  }
  S.pals = S.pals.filter((q) => q.t < q.life);
}
// ---- things you throw. Everything thrown goes through here, so whatever changes one changes all of them.
export function toss(S, o) {
  const p = S.p,
    n = p.fus.broad && !o.many ? 3 : 1;
  for (let i = 0; i < n; i++)
    S.shots.push({
      v: 13,

      own: 1,
      t: 0,
      r: 0.35,
      home: null,
      ...o,
      dmg: o.dmg * (n > 1 ? 0.6 : 1),
      post: (o.post ?? 6) * (n > 1 ? 0.6 : 1),
      a: o.a + (i - (n - 1) / 2) * 0.42,
    });
}
// an own shot has touched someone. True: it is not finished yet
export function land(S, s, e) {
  const p = S.p;
  if (s.flame) feat(S, 'flame');
  if (s.kid) {
    const q = hatch(S, 0, 0, s.x, s.z) || S.pals.find((o) => !o.on && !o.big);
    if (q) Object.assign(q, { on: e, t: 0, cd: 0.2, hang: toward(e, s) });
    return false;
  }
  if (s.burn) S.fires.push({ x: e.x, z: e.z, r: 1.7, t: 0, T: 2.6 });
  if (s.great) {
    S.mine.push({ shape: disc(s.x, s.z, 3.6), t: 0, T: 0.02, dmg: 46, post: 40, how: 'tech', k: 'lantern' });
    return false;
  }
  if (p.mut.homesick && !s.second) {
    s.second = 1;
    s.dmg *= 0.6;
    s.post *= 0.6;
    s.a += Math.PI + (S.rnd() - 0.5) * 1.2;
    s.home = e;
    s.no = S.gt + 0.32;
    S.emit('turn', { x: s.x, z: s.z });
    return true;
  }
  if (p.fus.shoal && p.orbit < 8) p.orbit++;
  return false;
}
function loose(S) {
  // everything circling you goes at once
  const p = S.p;
  for (const [k, dmg] of [
    ['orbit', 3.2],
    ['breath', 16],
  ]) {
    const n = p[k];
    if (!n) continue;
    p[k] = 0;
    for (let i = 0; i < n; i++) {
      const a = S.t * 2.6 + (i / n) * TAU,
        t = S.target();
      toss(S, { x: p.x + Math.sin(a) * 1.4, z: p.z + Math.cos(a) * 1.4, a: t ? toward(p, t) + (S.rnd() - 0.5) * 1.6 : a, v: 15, dmg, post: dmg * 0.7, home: t, many: k === 'orbit' ? 1 : 0, shell: 1 }); // prettier-ignore
    }
    S.emit('loose', { n });
  }
}
const disc = (x, z, r) => ({ t: 'disc', x, z, r, a0: 0 });
export const later = (S, shape, T, dmg, post, k, o) => S.mine.push({ shape, t: 0, T, dmg, post, how: 'self', k, ...o });

// ---- every step, before you move
export function tick(S, inp, moving) {
  const p = S.p,
    was = p.stood;
  Wd.tick3(S);
  for (const k of ['coralT', 'gone', 'goneT', 'frenzy', 'table', 'egg', 'guardian', 'replyT', 'jar', 'run'])
    p[k] = Math.max(0, p[k] - DT);
  p.heldT = inp.atkH ? p.heldT + DT : 0;
  if (p.ans && (p.ans.t -= DT) <= 0) p.ans = null;
  if (p.form && p.blade === 'drowned' && p.cutEnd > 0) {
    const w = S.gt - p.cutEnd;
    if (w >= 0.2 && w - DT < 0.2 && p.st !== 'guard') S.emit('ebb', {});
  }
  const still = !moving && p.st !== 'dash' && p.st !== 'hurt' && p.st !== 'reed' && p.st !== 'leap';
  p.stood = still ? p.stood + DT : 0;
  if (!still && was > 0.4) loose(S);
  const rooted = p.mut.root && p.stood > 0.35 ? 1 : 0;
  if (rooted && !p.rooted) S.emit('root', {});
  p.rooted = rooted;
  if (p.fus.reef && p.stood > 0.8 && !p.coral && p.coralT <= 0) {
    p.coral = 1;
    S.emit('coral', { up: 1 });
  }
  if (p.mut.slack && p.stood > 0.55) {
    for (const s of S.shots)
      if (!s.own && hyp(s.x - p.x, s.z - p.z) < 3.4) {
        s.x -= Math.sin(s.a) * s.v * DT * 0.94;
        s.z -= Math.cos(s.a) * s.v * DT * 0.94;
        s.held = 1;
      }
    for (const e of near(S, p.x, p.z, 3.4)) {
      e.slow = 0.2;
      if (e.st !== 'broken') {
        e.post += e.postMax * 0.08 * DT;
        e.postT = Math.max(e.postT, 0.4);
        if (e.post >= e.postMax) S.brk(e);
      }
    }
  } else
    for (const s of S.shots)
      if (s.held && !s.own) {
        // let go, and it is yours
        s.own = 1;
        s.home = s.e && S.alive(s.e) ? s.e : S.target();
        s.a = s.home ? toward(s, s.home) : s.a + Math.PI;
        s.dmg = 14;
        s.post = 12;
        s.v = 14;
        s.t = 0;
        s.back = 0;
      }
  if (p.fus.breath && p.stood > 0.55 && p.breath < 6 && S.enemies.length && (p.breathT -= DT) <= 0) {
    p.breathT = 0.42;
    p.breath++;
    S.emit('gather', {});
  }
  if (p.mut.famine && p.hp > p.max * 0.5) p.hp = Math.ceil(p.max * 0.5);
}
// ---- the cut you are about to make. Returns a move the sword has taught you, or null for the next in the chain
export function move(S) {
  const p = S.p,
    d = S.gt - p.dashEnd < 0.26 && known(p, 'dash'),
    q = S.gt - p.parryAt < 0.5 && known(p, 'parry');
  const m = q && p.parryAt > p.dashEnd ? q : d;
  if (!m) return null;
  p.dashEnd = p.parryAt = -9;
  S.emit('move', { m: m.id });
  return m.c;
}
export function swing(S, tg) {
  W.swing2(S, tg);
  // p.c has been chosen; bend it to whatever you have become
  const p = S.p,
    B = MAST[p.blade];
  let c = p.c;
  p.lastCut = p.combo === combo(p).length - 1;
  p.special = B && (c.mv || B.moves.some((m) => m.c === c)) ? 1 : 0;
  if (p.special) p.lastCut = !!c.heavy;
  if (p.form && p.blade === 'drowned' && !p.special) {
    const w = S.gt - (p.cutEnd ?? -9);
    if (w > 0.2 && w < 0.62) {
      c = {
        ...c,
        r: c.r + 0.7,
        a: Math.min(6, c.a + 0.5),
        dmg: c.dmg * 2.15,
        pre: c.pre + 0.03,
        heavy: 1,
        flood: 1,
        step: c.step + 0.5,
      };
      S.emit('flood', {});
    }
  }
  if (p.form && p.blade === 'penance' && !p.special) {
    p.mom = S.gt - (p.cutEnd ?? -9) < 0.55 ? Math.min(4, p.mom + 1) : 0;
    c = { ...c, pre: c.pre - 0.032 * p.mom, rec: c.rec - 0.045 * p.mom, dmg: c.dmg + p.mom * 1.1 };
  }
  if (p.blade === 'stub') c = stub(p, c);
  if (p.form && p.blade === 'pair' && S.away) c = { ...c, away: 0, dmg: c.dmg * 0.9 };
  if (p.ans && p.ans.e && S.alive(p.ans.e)) {
    // across the room, to whoever you parried
    const e = p.ans.e,
      d = hyp(e.x - p.x, e.z - p.z) - e.r;
    p.a = toward(p, e);
    c = { ...c, step: Math.max(c.step, clamp(d - 0.9, 0, 6)), back: 0, ans: 1 };
    p.step = clamp(d - (c.thrust ? 2.1 : 1.1), 0, 6);
    p.ans = null;
    S.emit('answer', { e });
  } else if (p.special) {
    const g = tg ? hyp(tg.x - p.x, tg.z - p.z) - tg.r - (c.thrust ? 2.1 : 1.1) : 9;
    p.step = c.thru ? c.step : clamp(g, 0, c.step);
  }
  if (c.back) p.step = -c.back;
  if (c.shove) p.inv = Math.max(p.inv, 0.24);
  if (p.word) {
    c = { ...c, word: 1, heavy: 1 };
    p.word = 0;
  }
  c = Wd.swing3(S, c, tg);
  p.c = c;
  p.did = {};
  if (p.table > 0) {
    const t = S.target(14, p.a);
    toss(S, { x: p.x, z: p.z, a: p.a + (S.rnd() - 0.5) * 0.6, v: 16, dmg: 6, post: 4, home: t, knife: 1 });
  }
  if (p.fus.litter)
    for (const q of S.pals) {
      const e = q.on || near(S, q.x, q.z, 1.4)[0];
      if (e) snap(S, q, e, 0.55);
    }
  if (p.self > 0 && (p.fork || {}).thread === 'better') {
    const t = S.target(7);
    if (t) {
      const a = toward(p, t);
      S.emit('selfcut', { x: t.x + Math.sin(a) * (t.r + 1.1), z: t.z + Math.cos(a) * (t.r + 1.1), a: a + Math.PI });
      S.hurt(t, 11, 7, a + Math.PI, 'self');
    }
  }
}
// the unfinished sword: a reach and a weight for every length on it
function stub(p, c) {
  const L = Math.floor(p.len + 1e-6),
    all = L >= 5 && c.heavy && !c.key && !p.form;
  if (all) return { ...c, r: 5, a: 4.4, dmg: 46, pre: 0.2, rec: 0.36, step: 1.2, all: 1 };
  return { ...c, r: c.r + 0.34 * L, dmg: c.dmg * (0.72 + 0.19 * L) };
}
export function build(S, n) {
  const p = S.p;
  if (p.blade !== 'stub') return;
  const was = Math.floor(p.len);
  p.len = clamp(p.len + n, 0, 5);
  const now = Math.floor(p.len);
  if (now === was) return;
  S.emit('length', { n: now, up: now > was });
  if (now === 5 && !p.form) feat(S, 'full');
}
export function reach(p, c) {
  return c.r * (p.mut.long ? 1.22 : 1) * (p.rooted ? 1.25 : 1) * (p.fus.big ? 1.08 : 1) * (p.whigh ? 1.2 : 1);
}
// the first moment of the cut that counts: whatever leaves the blade leaves now
export function edge(S, c) {
  Wd.edge3(S, c);
  const p = S.p,
    t = S.target(14, p.a),
    from = (d = 1) => ({ x: p.x + Math.sin(p.a) * d, z: p.z + Math.cos(p.a) * d });
  if (c.shot) {
    toss(S, { ...from(1.4), a: p.a, v: 15, dmg: c.shot * S.dmgK(), post: c.shot * 0.7, home: t, flame: 1 });
    S.emit('lampfire', {});
    if (p.form && p.blade === 'wick' && p.hp > 8) p.hp -= 1;
  }
  if (c.fan) {
    for (let i = 0; i < c.fan; i++)
      toss(S, { ...from(1), a: p.a + (i - 1) * 0.7, v: 14, dmg: 8, post: 6, home: t, flame: 1, many: 1 });
    S.emit('lampfire', {});
  }
  if (c.shards && p.len >= 1) {
    build(S, -1);
    for (let i = 0; i < c.shards; i++)
      toss(S, { ...from(1), a: p.a + (i - 1.5) * 0.3, v: 17, dmg: 8, post: 7, home: t, knife: 1, many: 1 });
    S.emit('lampfire', {});
  }
  if (c.away && !S.away && t) {
    S.away = { x: p.x, z: p.z, a: p.a, t: 0, st: 'out', e: t };
    S.emit('swing', { n: 1, a: p.a, c: { ...c, r: 1.6 }, thrown: 1 });
  }
  if (c.slam) S.emit('slam', { x: p.x, z: p.z, r: c.r });
  if (c.breath) S.emit('breath', { a: p.a, r: c.r });
  if (c.all) {
    p.len = 1;
    S.emit('length', { n: 1, up: false, all: 1 });
  }
  if (p.habit > 0) {
    p.habit--;
    S.shots.push({ ...from(1), a: p.a, v: 16, dmg: 9, post: 7, own: 1, wave: 1, t: 0, r: 1.05, hits: new Set(), small: 1 });
  }
  if (p.lastCut) {
    if (p.mut.spit) {
      if (p.fus.off) S.shots.push({ ...from(), a: p.a, v: 13, dmg: 6, post: 5, own: 1, t: 0, r: 0.4, home: t, kid: 1 });
      else toss(S, { ...from(), a: p.a, dmg: 11, post: 8, home: t, shell: 1 });
      S.emit('spit', {});
    }
    if (p.fus.big) {
      later(S, disc(p.x, p.z, 3.6), 0.02, 20, 16, 'quake');
    }
  }
  if (p.fus.skins)
    for (const h of S.husks) {
      const e = near(S, h.x, h.z, 2.1)[0];
      S.emit('skin', { x: h.x, z: h.z, a: e ? toward(h, e) : p.a });
      for (const q of near(S, h.x, h.z, 2.1)) S.hurt(q, 8, 5, toward(h, q), 'self');
    }
  if (p.rooted && p.fus.grove)
    near(S, p.x, p.z, 7.5)
      .slice(0, 4)
      .forEach((e) => {
        const far = hyp(e.x - p.x, e.z - p.z) > reach(p, c) + e.r;
        later(S, disc(e.x, e.z, 0.9), 0.16, c.dmg * (far ? 1.2 : 1), c.dmg * (far ? 0.5 : 0.25), 'kelp');
      });
  if (c.word)
    for (const e of S.enemies.slice())
      if (S.alive(e) && !p.hits.has(e)) {
        p.hits.add(e);
        S.emit('lastword', { x: e.x, z: e.z, a: toward(p, e) });
        S.hurt(e, c.dmg * S.dmgK() * 3.4, c.dmg, toward(p, e), 'heavy');
      }
}
// a cut has reached someone: how much harder it lands
export function bite(S, e, c) {
  return W.bite2(S) * Wd.bite3(S, e, c) * bite1(S, e, c);
}
function bite1(S, e, c) {
  const p = S.p;
  let k = 1;
  if (p.rooted) k *= 1.3;
  if (c.ans) k *= 2.3;
  if (c.word) k *= 3.4;
  if (p.frenzy > 0) k *= 1.4;
  if (p.mut.famine) k *= 1.25;
  if (p.decoy) k *= 1.5; // nobody guards against somebody they are not looking at
  if (p.gone > 0) {
    k *= 6;
    e.post += e.postMax * 0.25;
    p.gone = 0.02; // they see you a moment too late to turn it aside
    S.emit('found', { e });
  }
  return k;
}
export function struck(S, e, c) {
  const p = S.p,
    d = hyp(e.x - p.x, e.z - p.z) - e.r;
  if (p.rote) {
    p.rote = 0;
    S.gain(0.3);
  }
  if (p.mut.famine && !p.did.fed) {
    p.did.fed = 1;
    S.heal(1);
  }
  if (p.frenzy > 0) S.heal(2);
  if (p.fus.fever && p.hp < p.max * 0.5) {
    e.burn = 2;
    e.hotter = 1;
    if (!p.did.fever) S.heal(2);
    p.did.fever = 1;
  }
  if (c.breath) e.burn = Math.max(e.burn || 0, 1.5);
  if (p.lastCut && p.fus.pool && !p.did.pool) {
    p.did.pool = 1;
    if (S.eddies.length > 1) S.eddies.shift();
    S.eddies.push({ x: e.x, z: e.z, r: 3, t: 0, T: 2.6, n: 0 });
    S.emit('eddy', { x: e.x, z: e.z });
  }
  if (c.haul) {
    const w = toward(e, p),
      v = e.master ? 4 : 9;
    e.vx = Math.sin(w) * v;
    e.vz = Math.cos(w) * v;
  }
  if (c.shove && !e.master && S.alive(e) && e.st !== 'broken') {
    e.st = 'stag';
    e.t = 0;
    e.stagT = 0.8;
    e.atk = null;
    e.y = 0;
    e.vx = Math.sin(p.a) * 9;
    e.vz = Math.cos(p.a) * 9;
  }
  Wd.struck3(S, e, c);
  if (c.key) build(S, 1);
  if (p.form && p.blade === 'stub' && !p.did.wear) {
    p.did.wear = 1;
    build(S, -0.3);
  }
  // what the sword notices
  p.did.n = (p.did.n || 0) + 1;
  if (p.did.n === 2) feat(S, 'two');
  if (p.did.n === 1) {
    if (S.gt - p.dashEnd < 0.4 || p.did.afterdash) feat(S, 'afterdash');
    if (S.gt - p.parryAt < 0.7) feat(S, 'afterparry');
    if (d > c.r - 1.1) feat(S, 'reach');
    if (c.all && e.master) feat(S, 'all');
    S.F.chain = p.combo ? S.F.chain + 1 : 1;
    if (S.F.chain >= combo(p).length) {
      S.F.chain = 0;
      feat(S, 'chain');
    }
  }
}
// ---- any harm you do, before it is done. Returns the multiplier
export function deal(S, e, dmg, how) {
  let k = 1;
  if (e.tied > S.gt && !S.tying && how !== 'ink') {
    S.tying = 1;
    for (const o of S.enemies)
      if (o !== e && o.tied > S.gt && S.alive(o)) {
        S.emit('tug', { a: e, b: o });
        S.hurt(o, dmg * 0.45, dmg * 0.3, toward(e, o), 'self');
      }
    S.tying = 0;
  }
  return k;
}
export function broke(S, e) {
  const p = S.p;
  feat(S, 'break');
  Wd.broke3(S, e);
  if (e.master && !e.guest && ++S.F.brk === 2) feat(S, 'twice');
  if (p.mut.brood) hatch(S, 1, 0, e.x + 0.6, e.z + 0.6);
  if (p.fus.fed) hatch(S, 2, 0, e.x - 0.6, e.z + 0.6);
  if (p.fus.crack) {
    S.emit('crack', { x: e.x, z: e.z });
    if (e.master) S.hurt(e, 44, 0, p.a, 'self');
    for (const o of near(S, e.x, e.z, 4.6))
      if (o !== e && o.st !== 'broken') {
        o.post += o.postMax * 0.45;
        o.postT = 2;
        S.hurt(o, 24, 0, toward(e, o), 'tech');
      }
  }
}
export function ate(S, e) {
  const p = S.p;
  Wd.ate3(S, e);
  if (p.mut.queen) hatch(S, 1, 0, e.x, e.z);
  if (p.fus.table) p.table = 5;
  if (p.fus.whole && e.master) e.hp -= e.max * 0.1;
}
// who can be eaten right now
export const food = (S, e) =>
  !e.bit && (e.st === 'broken' || (S.p.fus.whole && !e.master && !e.elite && e.hp < e.max * 0.4 && S.alive(e)));
export function killed(S) {
  if (S.gt - S.F.kill < 1) feat(S, 'double');
  S.F.kill = S.gt;
  const p = S.p;
  if (p.form && p.blade === 'wick') S.heal(4);
}
export function finished(S, e) {
  if (e && e.master && !e.guest) {
    feat(S, 'master');
    if (S.F.hurt <= 2) feat(S, 'neat');
  }
  if (!S.F.hurt) feat(S, 'clean');
}
// ---- dashing
export function dash(S) {
  const p = S.p;
  p.gaff = new Set();
  Wd.dash3(S);
  loose(S);
  p.dashN = S.gt - p.dashEnd < 0.45 ? p.dashN + 1 : 1;
  if (p.fus.nowhere && p.dashN >= 2 && p.goneT <= 0) {
    p.dashN = 0;
    p.gone = 2;
    p.goneT = 4;
    p.ghost = { x: p.x, z: p.z, a: p.a, vx: 0, vz: 0, r: p.r, st: 'free' };
    S.emit('nowhere', { x: p.x, z: p.z });
  }
  if (S.away && S.away.st === 'stuck') call(S);
}
export function dashing(S) {
  const p = S.p;
  Wd.dashing3(S);
  if (p.mut.gaff)
    for (const e of near(S, p.x, p.z, 1.15))
      if (!p.gaff.has(e)) {
        p.gaff.add(e);
        S.hurt(e, 14 * S.dmgK(), 10, p.da, 'dash');
        S.gain(0.06);
      }
  if (p.fus.black && !p.did0 && S.inks.some((k) => k.age > 0.4 && hyp(k.x - p.x, k.z - p.z) < k.r + 0.3)) {
    p.did0 = 1;
    const got = new Map();
    S.inks.forEach((k, i) => {
      if (k.age <= 0.25) return;
      if (i % 2 === 0) S.emit('blot', { x: k.x, z: k.z });
      for (const e of near(S, k.x, k.z, 1.7)) {
        const n = got.get(e) || 0;
        if (n < 4) S.hurt(e, 13, 9, toward(k, e), n ? 'self' : 'tech');
        got.set(e, n + 1);
      }
    });
    S.inks = S.inks.filter((k) => k.age <= 0.25);
  }
}
export function dashed(S) {
  S.p.dashEnd = S.gt;
  S.p.did0 = 0;
  if (S.p.mut.slick) S.p.run = 1;
}
function call(S) {
  S.away.st = 'home';
  S.away.t = 0;
  S.away.hits = new Set();
  S.emit('called', {});
}
// ---- parrying. e: whose blow it was
export function parried(S, a, e) {
  const p = S.p,
    foe = e && S.alive(e) ? e : null;
  p.parryAt = S.gt;
  Wd.parried3(S, a, foe);
  W.parried2(S, foe);
  loose(S);
  build(S, p.form ? 5 : 1);
  if (p.form && p.blade === 'wick') S.heal(4);
  if (p.mut.eye) S.gain(0.2);
  if (p.mut.answer) p.ans = { e: foe || S.target(8), t: 0.75 };
  if (p.fus.word && ++p.wordN >= 2) {
    p.wordN = 0;
    p.word = 1;
    S.emit('wordup', {});
  }
  if (p.fus.note) [3.2, 4.7, 6.2].forEach((r, i) => later(S, disc(p.x, p.z, r), 0.01 + i * 0.32, 24, 16, 'note', { wipe: 1, i }));
  if (p.mut.doting) {
    if (p.egg <= 0) {
      p.egg = 5;
      hatch(S, 2);
    }
    for (const q of S.pals) {
      const b = q.on || near(S, q.x, q.z, 1.8)[0];
      if (b) snap(S, q, b, 1.4);
    }
  }
  if (p.fus.foregone && foe) {
    S.emit('foregone', { x: foe.x, z: foe.z, a });
    S.hurt(foe, 48 * S.dmgK(), 24, a, 'self');
  }
  if (p.fus.reply && p.replyT <= 0 && p.meter >= 2 && !(S.bond && S.bond.plain)) {
    p.replyT = 2;
    S.emit('tech', { id: p.tech, a: p.a, free: 1 });
    cast(S, p.tech, foe || S.target(14), { k: 1, ghost: 1 });
  }
}
// a red one, turned with the tongue
export function redParried(S, e) {
  if (!S.p.fus.red || !e || !S.alive(e) || e.st === 'broken') return;
  S.emit('redletter', { x: e.x, z: e.z });
  e.post += e.postMax;
  S.gain(0.5);
  if (e.post >= e.postMax) S.brk(e);
}
export function blocked(S, e, a) {
  const p = S.p;
  if (!p.mut.crust) return;
  S.emit('crust', { a });
  if (e && S.alive(e) && hyp(e.x - p.x, e.z - p.z) < 4 + e.r) S.hurt(e, 13, 13, a, 'self');
}
// ---- being hit. True: it never reached you
export function swallow(S, from, a) {
  const p = S.p;
  if (W.walls(S)) return true;
  if (p.jar > 0) {
    p.jar = 0;
    p.inv = Math.max(p.inv, 0.4);
    ring(S, p.x, p.z, 0.8);
    S.emit('jar', { x: p.x, z: p.z });
    return true;
  }
  if (p.coral) {
    p.coral = 0;
    p.coralT = 2.2;
    p.inv = Math.max(p.inv, 0.4);
    S.emit('coral', { up: 0, a });
    for (const e of near(S, p.x, p.z, 3.3)) S.hurt(e, 52, 42, toward(p, e), 'tech');
    return true;
  }
  if (p.fus.eldest && p.guardian <= 0) {
    const q = S.pals.find((o) => o.big);
    if (q && hyp(q.x - p.x, q.z - p.z) < 5) {
      p.guardian = 6;
      p.inv = Math.max(p.inv, 0.4);
      q.x = p.x + Math.sin(a) * 0.9;
      q.z = p.z + Math.cos(a) * 0.9;
      S.emit('eldest', { x: q.x, z: q.z });
      if (from && S.alive(from)) snap(S, q, from, 1.8);
      return true;
    }
  }
  return false;
}
export const steady = (p) => p.fus.fever && p.hp > 0 && p.hp < p.max * 0.5;
export function wounded(S, d, a) {
  const p = S.p;
  W.wounded2(S);
  Wd.wounded3(S, d, a);
  S.F.hurt++;
  S.F.chain = 0;
  p.mom = 0;
  if (!p.form) build(S, -1);
  if (p.mut.spite) {
    S.emit('spite', { x: p.x, z: p.z });
    S.gain(0.5);
    for (const e of near(S, p.x, p.z, 3.4)) S.hurt(e, 30, 26, toward(p, e), 'tech');
  }
}
export function lastHeart(S) {
  if (S.p.fus.fourth) S.p.frenzy = 6;
}
export const blood = (S) => (S.p.fus.bone && S.p.hp > 7) || Wd.cheap(S);

// ================================================================ arts
function ring(S, x, z, k = 1) {
  for (const e of near(S, x, z, 4.6)) {
    if (!e.master && S.alive(e) && e.st !== 'broken') Object.assign(e, { st: 'stag', stagT: 1, y: 0, t: 0, atk: null });
    S.hurt(e, 26 * k, 48 * k, ang(e.x - x, e.z - z), 'tech');
  }
  S.shots = S.shots.filter((s) => s.own);
  S.rings = [];
}
const crescent = (S, x, z, a, dmg, o) =>
  S.shots.push({ x: x + Math.sin(a), z: z + Math.cos(a), a, v: 15, dmg, post: dmg * 0.73, own: 1, wave: 1, t: 0, r: 1.25, hits: new Set(), ...o }); // prettier-ignore
function pull(S, reach, k, tie) {
  const p = S.p,
    L = near(S, p.x, p.z, reach);
  for (const e of L) {
    const tx = p.x + Math.sin(p.a) * (1.9 + e.r),
      tz = p.z + Math.cos(p.a) * (1.9 + e.r),
      m = e.master ? 0.35 : 0.9;
    e.x += (tx - e.x) * m;
    e.z += (tz - e.z) * m;
    if (tie) e.tied = S.gt + 5;
    if (!e.master && e.st !== 'broken') Object.assign(e, { st: 'stag', stagT: 1.3, t: 0, atk: null, y: 0 });
    S.hurt(e, 18 * k, (e.master ? 34 : 22) * k, p.a + Math.PI, 'tech');
  }
  return L;
}
export function slam(S, first) {
  const p = S.p,
    k = first ? 1 : 0.55;
  S.emit('slam', { x: p.x, z: p.z });
  for (const e of near(S, p.x, p.z, 3)) {
    if (!e.master && e.st !== 'broken') Object.assign(e, { st: 'stag', stagT: 0.9, t: 0, atk: null, y: 0 });
    S.hurt(e, 38 * k, 44 * k, toward(p, e), 'tech');
  }
  const f = (p.fork || {}).toad;
  if (f === 'heavy' && first) later(S, disc(p.x, p.z, 5), 0.6, 26, 30, 'quake', { how: 'tech' });
  if (p.duet === 'cuttoad') for (let i = 0; i < 6; i++) crescent(S, p.x, p.z, (i / 6) * TAU, 18);
  if (p.duet === 'sentence') {
    S.emit('tech', { id: 'abbot', a: 0, free: 1 });
    for (const e of S.enemies.slice()) if (S.alive(e)) S.hurt(e, 24, 44, toward(p, e), 'tech');
  }
  p.duet = null;
  if (f === 'appeal' && p.bounce > 0) {
    const L = S.enemies.filter((e) => S.alive(e) && hyp(e.x - p.x, e.z - p.z) < 9),
      t = L.sort((a, b) => hyp(b.x - p.x, b.z - p.z) - hyp(a.x - p.x, a.z - p.z))[0];
    if (t) {
      p.bounce--;
      jump(S, t, 0.3);
    }
  }
}
function jump(S, tg, T = 0.42) {
  const p = S.p;
  if (tg) p.a = toward(p, tg);
  const L = tg ? Math.max(0, hyp(tg.x - p.x, tg.z - p.z) - tg.r - 0.6) : 5;
  p.st = 'leap';
  p.t = 0;
  p.lp = { x0: p.x, z0: p.z, x1: p.x + Math.sin(p.a) * L, z1: p.z + Math.cos(p.a) * L, T };
  p.inv = 0.5;
}
export function thrust(S) {
  // the far end of a Reed Through Water
  const p = S.p;
  if (p.twice) {
    p.twice = 0;
    p.a += Math.PI;
    p.t = 0;
    p.hits = new Set();
    S.emit('tech', { id: 'reed', a: p.a, free: 1 });
    return true;
  }
  return false;
}
export function cast(S, id, tg, o = {}) {
  let k = o.k ?? 1;
  const p = S.p,
    g = o.ghost,
    f = (p.fork || {})[id],
    x = p.x,
    z = p.z;
  if (!g) {
    k *= Wd.small(S);
    p.fed = p.fed || {};
    p.fed[id] = (p.fed[id] || 0) + 1;
    if (++S.F.arts === 3) feat(S, 'arts');
    if (p.mut.rote) {
      p.recall = 1;
      p.rote = 1;
    }
    if (p.fus.habit) p.habit = 3;
    const L = p.lastArt,
      D = L && S.gt - L.t < 3 ? duetOf(L.id, id) : null;
    p.lastArt = D ? null : { id, t: S.gt };
    if (D) return duet(S, D.id, tg);
    if (p.fus.chorus) S.mine.push({ T: 0.55, t: 0, art: id, x, z });
  }
  const mid = tg || { x: x + Math.sin(p.a) * 4, z: z + Math.cos(p.a) * 4, r: 0 };
  switch (id) {
    case 'cut':
      if (f === 'three') for (const i of [-1, 0, 1]) crescent(S, x, z, p.a + i * 0.4, 18 * k, { r: 1 });
      else crescent(S, x, z, p.a, 30 * k, f === 'back' ? { turn: 0.55 } : null);
      break;
    case 'reed':
      if (f === 'bed')
        for (let i = 1; i < 6; i++)
          later(S, disc(x + Math.sin(p.a) * i * 1.5, z + Math.cos(p.a) * i * 1.5, 1.5), 0.35 + i * 0.07, 13 * k, 10 * k, 'reeds');
      if (g) later(S, { t: 'line', x, z, a0: p.a, len: 8.5, w: 2.4 }, 0.05, 36 * k, 28 * k, 'ghostreed', { how: 'tech' });
      else {
        p.st = 'reed';
        p.hits = new Set();
        p.twice = f === 'twice' ? 1 : 0;
      }
      break;
    case 'toad':
      if (g) later(S, disc(mid.x, mid.z, 3), 0.25, 34 * k, 38 * k, 'quake', { how: 'tech' });
      else {
        p.bounce = f === 'appeal' ? 2 : 0;
        jump(S, tg);
      }
      break;
    case 'kid':
      // the wrong way first. then the other one
      later(S, { t: 'arc', x, z, a0: p.a + Math.PI, r: 3.3, a: 2.6 }, 0.03, 18 * k, 16 * k, 'wrong');
      later(S, { t: 'arc', x, z, a0: p.a, r: 4.3, a: 2.7 }, 0.3, 44 * k, 42 * k, 'right', { how: 'tech' });
      break;
    case 'moth':
      if (g) S.husks.push({ x, z, a: p.a, t: 0 });
      else {
        p.decoy = { x, z, a: p.a, t: 0, vx: 0, vz: 0, r: p.r, st: 'free', again: f === 'encore' ? 1 : 0 };
        p.inv = Math.max(p.inv, 0.5);
      }
      break;
    case 'abbot':
      p.inv = Math.max(p.inv, 0.35);
      ring(S, x, z, k);
      if (f === 'stand' && !g) S.bells.push({ x, z, t: 0, n: 3 });
      if (f === 'jar' && !g) p.jar = 7;
      break;
    case 'thread':
      p.self = Math.max(p.self, 0) + (g ? 3 : f === 'better' ? 9 : 7);
      p.selfT = f === 'better' ? 99 : 0.2;
      break;
    case 'cook':
      p.boil = Math.max(p.boil || 0, 0) + (g ? 2 : f === 'simmer' ? 10 : 5);
      p.boilT = 0;
      p.lid = f === 'over' ? 1 : 0;
      break;
    case 'puppet':
      {
        const L = pull(S, 9, k, f === 'tangle');
        if (f === 'cast' && !g) later(S, disc(x + Math.sin(p.a) * 2.4, z + Math.cos(p.a) * 2.4, 2.8), 0.45, 24, 24, 'fling', { how: 'tech', away: 1, a: p.a }); // prettier-ignore
        if (f === 'tangle') S.emit('tied', { L });
      }
      break;
    case 'lamp':
      if (g) p.lamps += 2;
      else if (f === 'one') S.shots.push({ x, z, a: p.a, v: 7.5, dmg: 24, post: 20, own: 1, home: tg, t: 0, r: 0.8, great: 1 });
      else if (f === 'low') p.candle = 8;
      else {
        p.lamps = 5;
        p.lampT = 0.5;
      }
      break;
    default:
      W.cast2(S, id, tg, k, g, (q, K) => cast(S, q, tg, { k: K, ghost: g }));
  }
  if (!g && id !== 'joiner') p.uLast = id; // what One More would do again
}
// a free second press, while the stand-in is up
export function trapdoor(S) {
  const p = S.p,
    d = p.decoy;
  if (!d || p.tech !== 'moth' || (p.fork || {}).moth !== 'trap' || d.t < 0.25) return false;
  const x = p.x,
    z = p.z;
  p.x = d.x;
  p.z = d.z;
  p.inv = Math.max(p.inv, 0.45);
  p.decoy = null;
  S.emit('curtain', { x: d.x, z: d.z });
  S.emit('curtain', { x, z });
  later(S, disc(x, z, 3), 0.02, 30, 28, 'dust', { how: 'tech' });
  later(S, disc(d.x, d.z, 3), 0.02, 26, 24, 'dust', { how: 'tech' });
  return true;
}
function duet(S, id, tg) {
  const p = S.p,
    x = p.x,
    z = p.z,
    L = S.enemies.filter((e) => S.alive(e));
  S.emit('duet', { id });
  p.duet = id;
  if (W.duet2(S, id, tg, jump));
  else if (id === 'cutreed') {
    p.st = 'reed';
    p.hits = new Set();
    for (let i = 1; i < 5; i++)
      for (const s of [-1, 1])
        crescent(S, x + Math.sin(p.a) * i * 1.7, z + Math.cos(p.a) * i * 1.7, p.a + s * 1.57, 13, { small: 1, r: 1.05 });
  } else if (id === 'cuttoad' || id === 'sentence') jump(S, tg);
  else if (id === 'exit') {
    p.st = 'reed';
    p.hits = new Set();
    for (let i = 0; i < 3; i++)
      later(S, disc(x + Math.sin(p.a) * i * 3, z + Math.cos(p.a) * i * 3, 2.8), 0.5 + i * 0.16, 24, 20, 'dust', { how: 'tech' });
  } else if (id === 'sides') {
    p.st = 'reed';
    p.hits = new Set();
    p.twice = 1;
    p.self = Math.max(p.self, 5);
    p.selfT = Math.min(p.selfT, 0.3);
    later(S, { t: 'line', x: x + Math.sin(p.a) * 9, z: z + Math.cos(p.a) * 9, a0: p.a + Math.PI, len: 9, w: 2.4 }, 0.18, 34, 28, 'ghostreed', { how: 'tech' }); // prettier-ignore
  } else if (id === 'drop')
    for (const e of L) {
      if (!e.master && e.st !== 'broken') Object.assign(e, { st: 'stag', stagT: 1.2, t: 0, atk: null });
      later(S, disc(e.x, e.z, 1.2), 0.5, 46, 44, 'dropped', { how: 'tech' });
    }
  else if (id === 'house') {
    ring(S, x, z, 1);
    for (let i = 0; i < 10; i++)
      toss(S, { x, z, a: (i / 10) * TAU, v: 12, dmg: 10, post: 8, home: L.length ? L[i % L.length] : null, many: 1, flame: 1 });
  } else if (id === 'stew') {
    pull(S, 13, 1.6);
    p.boil = 5;
    p.boilT = 0;
    p.lid = 1;
    S.heal(12);
  } else if (id === 'flambe') {
    for (let i = 0; i < 5; i++) {
      const e = L.length ? L[i % L.length] : null,
        q = e || { x: x + Math.sin(i) * 4, z: z + Math.cos(i) * 4 },
        a = S.rnd() * TAU,
        r = i < L.length ? 0 : 1.6;
      later(S, disc(q.x + Math.sin(a) * r, q.z + Math.cos(a) * r, 2), 0.25 + i * 0.12, 17, 13, 'flambe', {
        how: 'tech',
        fire: 1,
      });
    }
  } else if (id === 'full') {
    p.decoy = { x, z, a: p.a, t: 0, vx: 0, vz: 0, r: p.r, st: 'free', again: 1 };
    p.self = 9;
    p.selfT = 0.1;
    p.crowd = 9;
    p.inv = Math.max(p.inv, 0.5);
  }
  if (!['cuttoad', 'sentence'].includes(id)) p.duet = null;
}
// how often the other you cuts
export const selfGap = (p) => ((p.fork || {}).thread === 'third' || p.crowd > 0 ? 0.36 : 0.62);
export function boiling(S, tickd) {
  const p = S.p;
  if (tickd && (p.fork || {}).cook === 'simmer' && near(S, p.x, p.z, 3).length) S.heal(1);
  if (p.boil <= 0 && p.lid) {
    p.lid = 0;
    later(S, disc(p.x, p.z, 4.6), 0.02, 40, 34, 'lid', { how: 'tech' });
  }
}
export function curtain(S, q) {
  const p = S.p;
  if (q.again) p.decoy = { x: p.x, z: p.z, a: p.a, t: 1, vx: 0, vz: 0, r: p.r, st: 'free' };
}

// ================================================================ things of yours in the room
export function field(S) {
  const p = S.p;
  W.field2(S);
  Wd.field3(S);
  stepPals(S);
  if (p.crowd > 0) p.crowd -= DT;
  for (const q of S.mine.slice()) {
    q.t += DT;
    if (q.t < q.T) continue;
    q.dead = 1;
    if (q.art) {
      if (S.state !== 'fight' || p.st === 'dead') continue;
      const w = [p.x, p.z, p.a],
        t = S.target(14);
      S.emit('chorus', { x: q.x, z: q.z, id: q.art });
      p.x = q.x;
      p.z = q.z;
      if (t) p.a = toward(p, t);
      cast(S, q.art, t, { k: 0.6, ghost: 1 });
      [p.x, p.z, p.a] = w;
      continue;
    }
    S.emit('mine', { x: q.shape.x, z: q.shape.z, shape: q.shape, what: q.k, i: q.i });
    for (const e of S.enemies.slice())
      if (S.alive(e) && S.inShape(q.shape, e.x, e.z, e.r * 1.6)) {
        const a = q.a ?? (q.shape.t === 'line' ? q.shape.a0 : toward(q.shape, e));
        S.hurt(e, q.dmg, q.post, a, q.how);
        if (q.away && !e.master) {
          e.vx = Math.sin(a) * 17;
          e.vz = Math.cos(a) * 17;
        }
      }
    if (q.wipe)
      for (const s of S.shots)
        if (!s.own && hyp(s.x - q.shape.x, s.z - q.shape.z) < q.shape.r) {
          s.dead = 1;
          S.emit('pop', { x: s.x, z: s.z });
        }
    if (q.fire) S.fires.push({ x: q.shape.x, z: q.shape.z, r: 1.6, t: 0, T: 2.4 });
  }
  S.mine = S.mine.filter((q) => !q.dead);
  for (const q of S.eddies) {
    q.t += DT;
    const go = Math.floor(q.t / 0.4) > q.n;
    if (go) q.n++;
    for (const e of near(S, q.x, q.z, q.r)) {
      const d = hyp(e.x - q.x, e.z - q.z),
        v = Math.min(d, (e.master ? 0.7 : e.d.heavy ? 1 : 3) * DT);
      if (d > 0.3) {
        e.x += ((q.x - e.x) / d) * v;
        e.z += ((q.z - e.z) / d) * v;
      }
      if (go) S.hurt(e, 8, 6, 0, 'self');
    }
  }
  S.eddies = S.eddies.filter((q) => q.t < q.T);
  for (const q of S.fires) {
    q.t += DT;
    for (const e of near(S, q.x, q.z, q.r)) e.burn = Math.max(e.burn || 0, 0.5);
  }
  S.fires = S.fires.filter((q) => q.t < q.T);
  for (const e of S.enemies)
    if (e.burn > 0) {
      e.burn -= DT;
      if ((e.burnT = (e.burnT || 0) - DT) <= 0) {
        e.burnT = 0.4;
        if (S.alive(e)) S.hurt(e, e.hotter ? 8 : 3, 1.5, 0, 'ink');
      }
    }
  for (const b of S.bells) {
    b.t += DT;
    if (b.t > 1.1 && b.n > 0) {
      b.t = 0;
      b.n--;
      S.emit('knell', { x: b.x, z: b.z });
      ring(S, b.x, b.z, 0.42);
      if (!b.n) b.dead = 1;
    }
  }
  S.bells = S.bells.filter((b) => !b.dead);
  if (p.candle > 0) {
    p.candle -= DT;
    p.candleT -= DT;
    for (const s of S.shots) if (!s.own && hyp(s.x - p.x, s.z - p.z) < 1.8) ((s.dead = 1), S.emit('pop', { x: s.x, z: s.z }));
    if (p.candleT <= 0) {
      p.candleT = 0.34;
      for (const e of near(S, p.x, p.z, 2.7)) S.hurt(e, 10, 8, toward(p, e), 'self');
    }
  }
  const A = S.away;
  if (A) {
    A.t += DT;
    if (A.st === 'out') {
      const g = A.e;
      if (S.alive(g)) A.a = toward(A, g);
      A.x += Math.sin(A.a) * 19 * DT;
      A.z += Math.cos(A.a) * 19 * DT;
      if (S.alive(g) && hyp(g.x - A.x, g.z - A.z) < g.r + 0.4) {
        S.hurt(g, 9, 7, A.a, 'shot');
        A.st = 'stuck';
      } else if (A.t > 0.45) A.st = 'stuck';
    } else if (A.st === 'stuck') {
      if (A.e && S.alive(A.e) && hyp(A.e.x - A.x, A.e.z - A.z) < A.e.r + 1.2) {
        A.x = A.e.x + Math.sin(A.a) * 0.2;
        A.z = A.e.z + Math.cos(A.a) * 0.2;
      }
      if (A.t > 4) call(S);
    } else {
      const w = toward(A, p),
        d = hyp(A.x - p.x, A.z - p.z);
      A.a = w;
      A.x += Math.sin(w) * 24 * DT;
      A.z += Math.cos(w) * 24 * DT;
      for (const e of near(S, A.x, A.z, 0.9))
        if (!A.hits.has(e)) {
          A.hits.add(e);
          S.hurt(e, 24, 18, w, 'tech');
        }
      if (d < 0.9 || A.t > 1.5) {
        S.away = null;
        S.gain(0.1);
        S.emit('home', {});
      }
    }
  }
}
export function mark(S) {
  const p = S.p,
    q = Wg.hidden(S);
  if (q) return q;
  return p.gone > 0 && p.ghost ? p.ghost : null;
}
// ---- saves
export function mend(p) {
  const only = (o, T) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => T(k, v)));
  p.fork = only(p.fork, (k, v) => Object.hasOwn(FORKS, k) && FORKS[k].some((f) => f.id === v));
  p.fed = only(p.fed, (k, v) => Object.hasOwn(TECHS, k) && Number.isFinite(v));
  p.fus = only(p.fus, (k) => Object.hasOwn(FUSE, k));
  fuse(p);
  return p;
}
export function mendMast(m) {
  const o = {};
  for (const k of Object.keys(BLADES)) {
    const q = m && typeof m === 'object' && m[k];
    if (q && typeof q === 'object') o[k] = { ...q, lv: clamp(q.lv | 0, 0, 3), n: Math.max(0, q.n | 0), form: q.form ? 1 : 0 };
  }
  return { ...(m && typeof m === 'object' && !Array.isArray(m) ? m : {}), ...o };
}

// ================================================================ in words, for the cards, the pause sheet, the shore and the larder
export const ON = { dash: 'Cut just after a dash', parry: 'Cut just after a parry', hold: 'Keep holding cut' };
const list = (L, and = 'and') => (L.length > 1 ? L.slice(0, -1).join(', ') + ` ${and} ` + L[L.length - 1] : L[0] || '');
// the small print on a mutation card: what it becomes now, or what it would go with
export function kinship(p, id) {
  const f = completes(p, id);
  if (f) return { f, with: mutation(f.of.find((m) => m !== id)).name };
  const L = kin(id)
    .map((q) => q.of.find((m) => m !== id))
    .filter((m) => !p.mut[m])
    .slice(0, 2); // two of them are a hint, and five are a list
  return {
    goes: list(
      [...new Set(L)].map((m) => mutation(m).name),
      'or',
    ),
  };
}
// one line about what a sword has taught you and wants next
export function tell(mast, k) {
  const q = mastery(mast, k);
  if (!q) return '';
  const got = [...q.known.map((m) => m.name), ...(q.second ? [q.second.name] : [])];
  return (
    (got.length ? `It has taught you ${list(got)}. ` : '') +
    (q.next ? `${q.next.t}${q.next.n > 1 ? `: ${q.n} of ${q.next.n}` : ''}.` : 'It has nothing left to teach.')
  );
}
