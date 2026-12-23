// node sound/make-list.mjs -> sound/list.json and sound/README.md: every recorded sound the game would like, with what to ask for.
// Change it here and run it; never edit either of them by hand. test/samples.mjs checks that the two agree, and that the game can reach every one.
//   id     the file: id.mp3, or id-1.mp3 to id-n.mp3 when there are variations. All of them sit in sound/
//   kind   music, loop, hit, voice, place
//   sec    how long to ask for.  loop: it goes round.  n: how many, all from the same prompt
//   db     how loud it should be when it leaves the game with everything at its default. samples.js measures each file and sees to it
//   pr     1 the game is poorer without it, 2 it should have it, 3 it would be nice
//   load   when it is fetched: start (before the first hunt), or a place, or somebody. Anything else is fetched the first time it is wanted
//   as     music only: the tunes of score.js that it stands for.  pair: the other version of the same tune.  bpm, key: what both must keep to
//   kbps   what to ask for, or to make of it afterwards. 1 and 2 together are about 25 MB like that
//   under  how much of the made-up sound is kept beneath, 0 to 1, so that the instant of contact stays exact
import fs from 'fs';
import { THEMES } from '../src/score.js';
import { BLADES } from '../src/data.js';
import '../src/roadscore.js';
import '../src/talescore.js';
const L = [],
  add = (id, kind, prompt, o = {}) => L.push({ id, kind, prompt: prompt.replace(/\s+/g, ' ').trim(), sec: 1, loop: false, n: 1, db: -18, kbps: kind === 'music' || kind === 'place' ? 96 : 64, use: '', pr: 2, load: null, ...o }); // prettier-ignore

// ---------------------------------------------------------------- the score
// Seven players on a beach, and nothing among them that could not have been washed up there: breath, gut, glass and wood. There is no metal in the band.
// So when metal does come in, it is because the swords are out, and the ear knows before the eye does.
const BAND = `Instrumental, no vocals. A small odd ensemble of seven players: bass clarinet, a wheezy hand-pumped reed organ, plucked baritone ukulele with
  gut strings, tuned drinking glasses struck with soft mallets, upright bass, a hand drum, and knocks on old boat wood. Recorded close and dry in a small wooden
  room, with breath, fingers and small imperfections left in. The phrases swell and draw back like a tide. Dry, tender and a little funny, never sentimental.
  Melody uses one recurring shape: a leap up of a fifth, then a hesitant walk back down by steps.`;
const STEEL =
  'Now metal joins them: struck sword blades that ring short and bright on the offbeats, a brushed snare, and a shaker of sand and shells.';
const QUIET =
  'Quiet version: no metal and no snare, sparse, half the players, the same tune at the same speed, a held breath before a fight.';
const FULL = `Full version, all seven players and a sharp edge. ${STEEL} Urgent and exact, with room left between the hits.`;
const LOOP =
  'Even level throughout, steady tempo with no rubato, starts at once on the first beat with no intro, no fade out and no final chord, so that it can repeat without a seam.';
const NOTE = ['C', 'C sharp', 'D', 'E flat', 'E', 'F', 'F sharp', 'G', 'A flat', 'A', 'B flat', 'B'],
  MODE = {
    dorian: 'dorian',
    mixo: 'mixolydian',
    minor: 'minor',
    lydian: 'lydian',
    major: 'major',
    phryg: 'phrygian',
    harm: 'harmonic minor',
    spice: 'phrygian dominant',
    bright: 'lydian dominant',
  };
const key = (t) => `${NOTE[THEMES[t].root % 12]} ${MODE[THEMES[t].mode]}`,
  time = (t) => (THEMES[t].bar === 12 || THEMES[t].bar === 18 ? 'in three, lilting' : 'in four');
const tune = (t, o, what) => {
  const b = { kind: 'music', loop: true, bpm: THEMES[t].bpm, key: key(t), as: [t, ...(o.as || [])] },
    P = (v) => `${BAND} ${what} ${v} ${THEMES[t].bpm} beats per minute, ${key(t)}, ${time(t)}. ${LOOP}`;
  if (o.pair) {
    add(`tune_${t}_quiet`, 'music', P(QUIET), { ...b, sec: 60, db: -30, use: `${o.use}, before it gets hot`, pr: o.prq ?? o.pr, load: o.load, pair: `tune_${t}_full` });
    add(`tune_${t}_full`, 'music', P(FULL), { ...b, sec: o.sec || 60, db: -26, use: `${o.use}, once it does`, pr: o.pr, load: o.load, pair: `tune_${t}_quiet` });
  } else add(`tune_${t}`, 'music', P(o.steel ? FULL : ''), { ...b, sec: o.sec || 60, db: o.steel ? -26 : -28, use: o.use, pr: o.pr, load: o.load });
}; // prettier-ignore
// places
tune(
  'title',
  { use: 'The title', pr: 1, load: 'start', sec: 60, as: ['tide', 'chapter'] },
  'Early morning on an empty beach. The glasses play the tune alone, then the bass clarinet answers underneath as if it had just woken up.',
);
tune(
  'shore',
  { use: 'Home', pr: 1, load: 'shore', sec: 72, as: ['shore2', 'half'] },
  'Home. An unhurried afternoon among friends who used to fight each other. The ukulele leads, somebody knocks along on a boat, and nobody is in a hurry to finish.',
);
tune(
  'shore3',
  { use: 'Home, near the end and after it', pr: 2, load: 'shore', as: ['night', 'back', 'soup', 'school', 'upopen'] },
  'Evening round a fire with everybody there. The same people as in the afternoon, warmer, playing a little too loud, with the reed organ holding them together.',
);
tune(
  'her',
  { use: 'She remembers', pr: 3, sec: 60, as: ['nine', 'alone'] },
  'Somebody who is not here any more. Glasses and a single bowed bass note, a great deal of space, the tune left unfinished each time.',
);
tune(
  'under',
  { use: 'Under the bottom step', pr: 2, load: 'under', as: ['nobody'] },
  'Under the water beneath a stair. The bass clarinet very low, slow knocks from the other side of the wood, one glass a long way off.',
);
tune(
  'kid',
  { use: 'Your student', pr: 2, load: 'kid', sec: 60 },
  'A very small student who has just been shown a sword cut and is doing it wrong with enormous confidence. Skipping ukulele, a squeaky high clarinet, one wrong note played proudly.',
);
// floors
const F = (t, use, o, what) => tune(t, { use, pair: 1, ...o }, what);
F(
  'reeds',
  'Floor 1, the Reed Flats',
  { pr: 1, load: 'reeds' },
  'Wading birds on a bright marsh. Quick pecking glasses over a wide-striding bass.',
);
F(
  'abbey',
  'Floor 2, the Shell Abbey',
  { pr: 1, load: 'abbey' },
  'A chapel built of seashells. The reed organ plays a wonky hymn and the hand drum walks down the aisle.',
);
F(
  'weir',
  'Floor 3, the Thread Weir',
  { pr: 1, load: 'weir' },
  'A loom the size of a mill. Interlocking plucked patterns that cross over and under each other without a stop.',
);
F(
  'deep',
  'Floor 4, the Lantern Deep',
  { pr: 1, load: 'deep' },
  'Dark warm water with small lights in it. Glasses drift out of step with each other above a slow bass.',
);
F(
  'stair',
  'Floor 5, the top',
  { pr: 1, load: 'stair' },
  'The last flight of a very long stair, all red. A climbing figure that never quite arrives, with a limp in it.',
);
F(
  'up1',
  'Floor 6',
  { pr: 3, load: 'up1' },
  'Above the top of the stair, where nobody has swept. Open, windy and too bright, with long gaps.',
);
F(
  'up2',
  'Floor 7',
  { pr: 3, load: 'up2' },
  'A house full of clocks that do not agree. Ticking wood, and a waltz that keeps correcting itself.',
);
F(
  'up3',
  'Floor 8',
  { pr: 3, load: 'up3' },
  'The inside of something enormous and asleep. Very low drum, breath in the reed organ, the tune in the bass.',
);
F(
  'coast',
  'The coast: the raft and the first stop',
  { pr: 2, prq: 3, load: 'coast', as: ['bank', 'cross'] },
  'Drifting along a coast on a raft made of doors. A rowing rhythm in the wood and bass, cheerful and slightly lost.',
);
F(
  'spit',
  'The coast: the windy spit',
  { pr: 3, load: 'coast' },
  'A strip of sand in a high wind. The clarinet is blown sideways and catches up.',
);
F(
  'ring',
  'The ring on the shore',
  { pr: 3, prq: 3, load: 'ring', as: ['other'] },
  'A friendly bout on the sand with everybody watching. Call and answer between ukulele and clarinet, with claps on wood.',
);
// masters
const M = (t, use, o, what) => tune(t, { use, pair: 1, pr: 2, prq: 3, load: t, ...o }, what);
M(
  'reed',
  'Mother Reed',
  { pr: 1, prq: 3 },
  'An old heron who has stood on one leg for a hundred years. Poised, dry, three quick steps and then perfect stillness. The clarinet leads.',
);
M(
  'toad',
  'Old Verdict',
  {},
  'An enormous toad who is also a judge. Extremely slow and heavy, bass clarinet at the bottom of its range, long pauses before each verdict.',
);
M(
  'abbot',
  'The Abbot of Shells',
  {},
  'A hermit crab abbot with a chapel on his back. A grave organ procession that begins, against its will, to roll downhill.',
);
M(
  'cook',
  'Auntie Salt',
  {},
  'A crab who has cooked in the same pot for forty years. Bustling and bossy, bubbling glasses, spoons on wood, never still.',
);
M(
  'thread',
  'The Twice-Born',
  {},
  'Two sisters in one coat who finish each other. Two ukuleles in canon, half a beat apart, that meet only at the end of each line.',
);
M(
  'puppet',
  'Little Marrow',
  {},
  'A small boy puppet, very proud, worked by a very large hand. A jerky toy march on top and something huge and gentle underneath.',
);
M(
  'lamp',
  'The Lantern Duelist',
  {},
  'A polite duel in the dark by lantern light. Glasses flicker in short bursts, the bass waits and lunges.',
);
M(
  'moth',
  'The Understudy',
  {},
  'A moth who has waited her whole life to go on. A theatrical tango with great swoops, a little overacted and truly heartfelt.',
);
M(
  'first',
  'The One Who Ate First',
  { pr: 1, prq: 3, sec: 72 },
  'The one at the top of the stair, which has eaten nine people and still has their voices in it. Every instrument crowds onto the tune at once, lonely and relentless.',
);
M(
  'pell',
  'Pell, a scabbard who hops',
  { as: ['pelllast'] },
  'An empty scabbard that hops after the sword it lost. A loping lopsided hop on wood and bass, stubborn, polite, a little heartbroken.',
);
M(
  'kidduel',
  'The fight with your student',
  { load: 'kid' },
  'A student, now grown, fights the one who taught it. The skipping tune of a child, played fast, clean and serious, with affection.',
);
M(
  'horse',
  'The Cavalry',
  { pr: 3, load: 'coast' },
  'A seahorse cavalry of one, always late. Galloping wood blocks and a breathless clarinet that enters a bar after everybody else.',
);
M(
  'pen',
  'The Correspondent',
  { pr: 3, load: 'coast' },
  'A crab who fights by post. Precise plucked figures like a typewriter, returned each time with a flourish, like a game with a net.',
);
M(
  'house',
  'Mrs Vacancy',
  { pr: 3, load: 'coast' },
  'A guest house on legs whose landlady is delighted to see you. A cosy parlour waltz with very heavy footsteps.',
);
M(
  'rest',
  'The sea itself',
  { pr: 3, load: 'coast' },
  'The whole sea, which does not mean any harm. Broad slow waves of organ and bass, with the glasses like light on top.',
);
M(
  'upm1',
  'The first master above',
  { pr: 3, load: 'up1' },
  'Somebody very old who has not been asked to fight in a long time, and is stiff, and is remembering. It starts creaking and ends dangerous.',
);
M(
  'upm2',
  'The second master above',
  { pr: 3, load: 'up1' },
  'Somebody very fast who never lands. Dry, running, whispering figures passed between glasses and ukulele.',
);
M(
  'upm3',
  'The third master above',
  { pr: 3, load: 'up2' },
  'Somebody precise to the point of cruelty. A machine of clock ticks and plucked notes in which one tooth of one wheel is missing.',
);
M(
  'upm4',
  'The fourth master above',
  { pr: 3, load: 'up2' },
  'Somebody large and kind who does not want to be doing this. A lullaby with a heavy tread.',
);
M(
  'upm5',
  'The fifth master above',
  { pr: 3, load: 'up3' },
  'Somebody hungry. A greedy bass figure that swallows the ends of the other players’ phrases.',
);
M(
  'uplast',
  'The last fight of all',
  { pr: 3, prq: 3, load: 'up3', sec: 72 },
  'The last fight, in front of a door. Every tune that came before is in it, passed from hand to hand, and for the first time the leap of a fifth is not followed by a step down.',
);
// stings: a phrase on top of whatever is going on
const sting = (k, sec, use, pr, what, o = {}) =>
  add(`sting_${k}`, 'music', `${BAND} A single short musical phrase, not a loop: ${what} It is over inside ${sec} seconds and rings out into silence.`, { sec, db: -22, use, pr, load: 'fight', ...o }); // prettier-ignore
sting('win', 3, 'A fight is over', 1, 'three glasses going up, and one dry knock on wood, like a hat being put back on.');
sting(
  'death',
  5,
  'You are sent home',
  1,
  'the bass clarinet walks down four steps and sits. Not tragic. A wave comes in behind it.',
);
sting('eat', 3, 'You have eaten a master', 1, 'a deep organ swallow, a small guilty pause, and then one satisfied low note.');
sting('spare', 4, 'You have let a master go', 1, 'the ukulele plays the rising fifth and this time lets it hang there, kindly.');
sting('floor', 3, 'The next floor', 1, 'a climbing figure on wood and bass, four steps up, and a door opening onto more air.');
sting('turn', 4, 'A chapter opens', 2, 'a page turns: glasses ask a question and the clarinet does not answer it.', {
  load: 'shore',
});
sting('shut', 5, 'A chapter closes', 2, 'the same question on the glasses, and now the clarinet answers it, gently.', {
  load: 'shore',
});
sting('sand', 3, 'Something has been written in the sand', 2, 'two soft plucked notes and a stick drawn through wet sand.', {
  load: 'shore',
});
sting(
  'whistle',
  3,
  'Somebody remembers the whistle',
  2,
  'four notes on a small wooden whistle, thin and brave, heard from another floor.',
  { load: 'fight' },
);
sting(
  'through',
  9,
  'Through the door',
  2,
  'the rising fifth, held by all seven players, and the walk home underneath it, finished for the first time.',
);
sting(
  'eater',
  8,
  'The ending where everybody was eaten',
  3,
  'every player on one low note, very full, and one glass on its own afterwards.',
);
sting(
  'school',
  8,
  'The ending where nobody was',
  3,
  'the players come in one by one until all seven are there, a little out of tune, very pleased.',
);
sting('supper', 8, 'The ending with soup', 3, 'spoons, a pot lid, and the tune played by people with their mouths full.');
sting('between', 8, 'The ending in between', 3, 'the tune with half of its notes missing, played as if that were how it went.');
sting(
  'andback',
  8,
  'Up, and back down',
  3,
  'the walk down the stair again, slower, with the reed organ breathing out at the bottom.',
);

// ---------------------------------------------------------------- swords
const DRY = 'Close, dry, single sound, no music, no voices, no echo.';
const hit = (id, n, sec, use, prompt, o = {}) => add(id, 'hit', `${prompt} ${DRY}`, { n, sec, use, load: 'fight', pr: 1, ...o });
// what the sword is. A hit is one of these, and one of the bodies further down, on the same frame
const CUT = {
  steel_light: [
    'A short light steel blade nicks through something soft and fast. Tiny bright tick at the front, almost no weight.',
    1,
    'pair',
  ],
  steel_mid: [
    'A one-handed steel sword cuts cleanly through wet reeds and lands. A hard sharp crack at the very start, a firm thump of weight inside it, a short steel ring.',
    1,
    'drowned',
  ],
  steel_heavy: [
    'A heavy steel sword chops deep and stops. A crack at the very start, a thick low thud, a short dark ring of the blade.',
    1,
    'heavier swords',
  ],
  thin: [
    'A long thin rapier punches a small exact hole. A needle-sharp click at the start, then a high thin singing of the blade.',
    1,
    'needle',
  ],
  iron: [
    'A huge slab of rough iron falls on something and goes through it. An enormous blunt crack at the start, very deep thud, a low iron groan.',
    1,
    'penance',
  ],
  fire: ['A burning blade strikes. A sharp crack at the start, a spit of flame, a short sizzle in wet flesh.', 1, 'wick'],
  rough: ['A broken stub of a sword is jammed in by hand. A dull ragged crunch, very close, with a scrape of rust.', 1, 'stub'],
  bone: ['A sword carved from bone strikes hard. A dry hollow clack, brittle, with no ring at all.', 3, 'a sword of bone'],
  wood: ['A heavy wooden practice sword lands squarely. A hard clean wooden crack and a round knock.', 3, 'a sword of wood'],
  glass: ['A thick glass blade strikes without breaking. A bright glassy clink, a cold clear ring.', 3, 'a sword of glass'],
  stone: ['A flint blade strikes. A hard stony chop with a crumble of grit after it.', 3, 'a sword of stone'],
  shell: ['A blade made of razor shell strikes. A crisp chalky snap with a small bright edge.', 3, 'a sword of shell'],
  water: [
    'A blade made of rushing water slaps through something. A hard wet smack at the start, a short hiss of spray.',
    3,
    'a sword of water',
  ],
  string: ['A taut wire used as a sword slices. A sharp zip and a plucked metallic twang.', 3, 'a sword of string'],
  paper: ['A blade of stiff folded paper slices. A fast crisp paper cut, very dry and surprisingly mean.', 3, 'a sword of paper'],
};
for (const [k, [p, pr, who]] of Object.entries(CUT))
  hit(`cut_${k}`, pr === 1 ? 6 : 5, 0.6, `Your cut lands, with ${BLADES[who] ? BLADES[who].name : who}`, p, {
    pr,
    db: k === 'iron' || k === 'steel_heavy' ? -15 : -17,
    under: 0.55,
    load: { steel_mid: 'start' }[k] || (pr === 1 ? 'fight' : null),
  });
hit(
  'hew_light',
  5,
  0.7,
  'Laid under a heavy blow by a light sword',
  'A fast finishing thrust drives home. A tight hard punch of impact with a leathery snap.',
  { db: -16, under: 0.6 },
);
hit(
  'hew_mid',
  5,
  0.8,
  'Laid under a heavy blow',
  'A full two-handed sword blow lands. A violent crack at the very start, a deep body-shaking thump, wet debris falling after it.',
  { db: -15, under: 0.6, load: 'start' },
);
hit(
  'hew_heavy',
  5,
  1,
  'Laid under a heavy blow by a heavy sword',
  'A colossal overhead blow lands and shakes the floorboards. A massive crack at the very start, huge low boom, splinters.',
  { db: -14, under: 0.6 },
);
// what it went into
const BODY = {
  reed: [
    'Something made of dry reeds and beak is struck. Snapping stalks, a light hollow rattle.',
    'Reedlings, Stilts, Mother Reed',
    1,
    'start',
  ],
  jelly: ['A big jellyfish is struck. A thick wet wobbling slap.', 'Lamplings, Ribbons, Midwives', 1],
  shell: [
    'A thick seashell is struck and cracks. Chalky clack with small chips flying.',
    'Barnacles, Snappers, Burrs, the Abbot',
    1,
  ],
  bell: ['A heavy iron pot is struck with a sword. A short dull clank, damped at once by hand.', 'Tollers, Auntie Salt', 1],
  wood: [
    'A hollow wooden puppet is struck. A dry round knock with a rattle of loose joints.',
    'Little Marrow, Pell, the post',
    1,
  ],
  string: ['A sword goes into tightly wound thread. Fibres popping, a low plucked thrum.', 'The Twice-Born', 2, 'thread'],
  glass: ['A glass lantern is struck and does not break. A clink, a slosh of oil inside.', 'The Lantern Duelist', 2, 'lamp'],
  flesh: ['A blade lands in something large, damp and rubbery. A deep fat smack.', 'Old Verdict, the One Who Ate First', 1],
  paper: [
    'A blade goes through layers of dusty wing and stage costume. A papery rip with a puff of dust.',
    'The Understudy, letters',
    2,
    'moth',
  ],
  puff: ['A swollen pufferfish is struck. A taut rubbery bop with a squeak of escaping air.', 'Huffs', 2],
};
for (const [k, [p, who, pr, load]] of Object.entries(BODY))
  hit(`body_${k}`, 5, 0.6, `Something is cut. The body: ${who}`, p, { pr, db: -19, under: 1, load: load || 'fight' });
// through the air
hit('swing_light', 5, 0.5, 'Your swing, with a light sword', 'A thin blade whips through empty air. Very fast, high and dry.', {
  db: -25,
});
hit(
  'swing_mid',
  6,
  0.5,
  'Your swing',
  'A one-handed sword swings through empty air. A quick clean whoosh with a hard front edge.',
  { db: -24, load: 'start' },
);
hit(
  'swing_heavy',
  5,
  0.8,
  'Your heavy swing',
  'A huge blade is hauled round through the air. A slow deep whoosh that gathers and passes close by.',
  { db: -22 },
);
hit(
  'swing_fire',
  4,
  0.6,
  'A swing with something burning',
  'A torch is swung fast through the air. A fluttering roar of flame passing close.',
  { db: -23, pr: 2 },
);
hit('swing_reedy', 4, 0.5, 'Something thin swings at you', 'A long thin beak or reed whips past. A light nasal swish.', {
  db: -26,
  pr: 2,
});
hit(
  'swing_wet',
  4,
  0.6,
  'Something soft swings at you',
  'A wet tentacle is flung through the air. A slippery fluttering whoosh.',
  { db: -26, pr: 2 },
);
hit(
  'swing_big',
  4,
  0.8,
  'Something large swings at you',
  'Something the size of a cart swings past. A slow heavy rush of air with a creak in it.',
  { db: -24, pr: 2 },
);
// answering
hit(
  'parry',
  6,
  1.2,
  'A parry. The game plays it a step higher each time in a row',
  'Two swords meet edge to edge and one is turned aside perfectly. A hard bright clang at the very start, then one pure clear ringing note that fades.',
  { db: -14, under: 0.6, load: 'start' },
);
hit(
  'ward',
  5,
  0.5,
  'A cut that did not go in',
  'A blade glances off a hard shell and skids. A flat tink and a scrape, no weight.',
  { db: -20, under: 0.6 },
);
hit(
  'block',
  5,
  0.5,
  'A guard held up too early',
  'A sword is blocked badly at the wrong moment. An ugly jarring clank and a rattle in the wrist.',
  { db: -19, under: 0.6 },
);
hit(
  'break',
  5,
  1.4,
  'Somebody’s stance breaks',
  'A fighter’s guard is smashed open. A huge splitting crack at the very start, a deep drop underneath, then pieces of armour and shell scattering on the floor.',
  { db: -12, under: 0.5, load: 'start' },
);
hit(
  'last',
  4,
  2,
  'The blow that ends a room',
  'One perfect sword cut that ends a fight. A single clean sharp stroke at the very start, then a long shimmering ring of the blade over silence.',
  { db: -13, under: 0.6, load: 'start' },
);
hit(
  'kill',
  5,
  0.9,
  'Something small is finished',
  'A small creature made of odds and ends falls apart. A wet crunch at the start, then three or four light bits dropping on sand.',
  { db: -17, under: 0.35, load: 'start' },
);
hit(
  'kboth',
  3,
  1.2,
  'You and your student land the same blow together',
  'Two swords, one large and one small, land at exactly the same moment. One big crack with a small bright echo of itself inside it.',
  { db: -14, under: 0.6, pr: 2, load: 'kid' },
);
// the edges of a fight
const fx = (id, n, sec, use, prompt, o = {}) => hit(id, n, sec, use, prompt, { under: 0, ...o });
fx(
  'glint',
  3,
  0.5,
  'Laid very quietly under the gold warning',
  'A tiny glint of light on a blade. Two clean high glass pings, rising.',
  { db: -24, under: 1, pr: 3 },
);
fx(
  'red',
  3,
  0.5,
  'Laid very quietly under the red warning',
  'A low rasping snarl of warning, like a saw drawn once across wood.',
  { db: -24, under: 1, pr: 3 },
);
hit(
  'hurt',
  5,
  0.8,
  'You are hit',
  'A large soft squid is hit hard. A deep blunt punch at the very start, a wet slosh, a tiny offended squeak.',
  { db: -14, under: 0.6, load: 'start' },
);
fx(
  'near',
  3,
  1.2,
  'That would have been the end of you',
  'Everything goes quiet: a blade passes a hair’s breadth away, a sharp intake of air, one slow heartbeat.',
  { db: -20, under: 0.4 },
);
fx(
  'flick',
  4,
  0.5,
  'The sword is shaken dry',
  'A wet sword is flicked clean with one snap of the wrist. A swish and a few drops on boards.',
  { db: -24 },
);
fx('clean', 3, 1.2, 'A fight without a scratch', 'A sword slides slowly into a well-oiled scabbard and clicks home.', {
  db: -21,
});
fx('charge', 3, 0.8, 'A technique is ready', 'A drop of water falls into a tuned glass. A small rising chime, expectant.', {
  db: -22,
});
fx(
  'empty',
  3,
  0.5,
  'You reached for a technique you do not have yet',
  'A dry sucker pops off a table. Two dull small clicks, disappointed.',
  { db: -23 },
);
fx(
  'heal',
  3,
  1,
  'You mend',
  'A warm bubble rises through thick liquid and settles. A soft contented gulp with a faint glass chime.',
  { db: -22 },
);
fx('shot', 4, 0.6, 'Something is thrown or fired at you', 'A creature spits a glowing blob. A quick wet pop and a flying hum.', {
  db: -21,
});
fx(
  'boom',
  4,
  1.2,
  'Something very heavy lands',
  'Something enormous drops onto a wooden deck. A deep boom at the very start, boards jumping, dust settling.',
  { db: -14, under: 0.5 },
);
fx(
  'slam',
  4,
  1,
  'A big one throws its weight down',
  'A huge soft body slams flat onto wet boards. A deep smack at the very start and a shudder.',
  { db: -15, under: 0.5 },
);
fx(
  'gong',
  3,
  4,
  'A master is announced; the gong at home',
  'An old cracked bronze gong is struck once with a padded beater. A dark swelling bloom, rough and slightly sour.',
  { db: -16, under: 0.3, load: 'shore' },
);
fx('burst', 4, 0.8, 'Something pops', 'A big sack of water bursts all at once. A tight pop at the start, a splash.', {
  db: -18,
  under: 0.4,
});
fx('reel', 3, 0.8, 'You are caught and pulled', 'A fishing line snaps tight and a wooden reel winds fast.', { db: -20 });
fx(
  'poised',
  3,
  0.8,
  'Somebody takes a stance',
  'A fighter goes still. A bare foot turns on sand, a blade is raised, one quiet ting.',
  { db: -23 },
);
fx(
  'feint',
  3,
  0.7,
  'All of the wind-up, and then nothing',
  'A big whoosh winds up and is stopped dead halfway, then a tiny smug click.',
  { db: -22, pr: 2 },
);

// ---------------------------------------------------------------- being a squid with swords
fx(
  'step',
  8,
  0.5,
  'Your own feet. Quiet, and always different',
  'One soft wet tentacle foot is put down and peels off again. Small, close, a little sticky.',
  { db: -34, load: 'start' },
);
fx(
  'dash',
  6,
  0.6,
  'A dash',
  'A slippery squid shoots itself across a wet floor. A quick squelch of push at the very start, then a slick rushing slide.',
  { db: -21, load: 'start' },
);
fx(
  'slip',
  4,
  0.7,
  'A blow goes through where you were',
  'A blade passes through empty air just after somebody has slid away. A soft airy shimmer, relieved.',
  { db: -22 },
);
fx(
  'stretch',
  4,
  0.8,
  'Growing, wearing and squeezing',
  'A thick slimy body stretches slowly and snaps back. Rubbery creak, wet ending.',
  { db: -22, pr: 2 },
);
fx(
  'eat',
  6,
  1,
  'Eating',
  'A large happy creature eats something whole with no manners at all. Fast wet chewing, a crunch, one deep swallow.',
  { db: -17, load: 'start' },
);
hit(
  'bite',
  5,
  0.9,
  'The bite that finishes somebody',
  'A big beak snaps shut on something. A hard clack at the very start, a crunch, a gulp.',
  { db: -14, under: 0.5, load: 'start' },
);
fx(
  'grow',
  3,
  1.8,
  'Something new on your body',
  'Something new grows out of a squid all at once. Wet stretching, small bubbles, a surprised pop at the end.',
  { db: -18 },
);
fx('tongue', 3, 0.7, 'A tongue is cut', 'A long sticky tongue is snipped. A rubbery snap and a wet recoil.', {
  db: -20,
  pr: 2,
  load: 'toad',
});
fx(
  'tread',
  5,
  1,
  'The big ones walking',
  'One footstep of something the size of a house, heard through a wooden floor. Very low, soft and close.',
  { db: -22 },
);
const TECH = {
  reed: ['Three impossibly fast thin cuts in a row, like reeds in a gust.', 'Mother Reed’s cut'],
  abbot: ['A cracked chapel bell under water is struck and pushes the sea outward.', 'the Abbot’s ring'],
  cook: ['A ladle of boiling soup is flung in a wide arc. Bubbling and a long hiss.', 'Auntie Salt’s ladle'],
  puppet: ['Wooden limbs are jerked up on strings, clattering, then a big soft drop.', 'Little Marrow’s hand'],
  lamp: ['Five small glass lights wink on one after another, each a little higher, fizzing.', 'the lanterns'],
  thread: ['A long taut thread is drawn through the air and sings between two notes.', 'the Twice-Born’s thread'],
  any: [
    'Somebody borrows a sword technique that is too large for them. A growling rush of air that rises and breaks.',
    'any other',
  ],
};
for (const [k, [p, who]] of Object.entries(TECH))
  fx(`tech_${k}`, 3, 1.2, `A technique: ${who}`, p, { db: -17, pr: k === 'any' || k === 'reed' ? 1 : 2, load: 'fight' });

// ---------------------------------------------------------------- everybody else in the room
const DIE = {
  skit: ['A tiny bad-tempered marsh creature with a sword is beaten. One short reedy squawk, indignant.', 'Reedling', 1],
  spear: ['A tall thin stilt-legged bird folds up. A long descending honk.', 'Stilt', 1],
  jelly: ['A glowing jellyfish goes out. A soft falling bubble of a sigh.', 'Lampling', 1],
  shell: ['A fat barnacle is prised off. A grumpy hollow grunt and a pop of suction.', 'Barnacle', 1],
  eel: ['A ribbon eel is cut short. A quick hissing whip and a small gurgle.', 'Ribbon', 2],
  bell: ['A creature shaped like a bell topples over. A muffled clonk and a groan from inside.', 'Toller', 2],
  clam: ['A clam that bites is defeated. A last peevish snap and a flat little raspberry.', 'Snapper', 2],
  urchin: ['A spiny sea urchin rolls to a stop. A rattle of spines and a squeak.', 'Burr', 2],
  nurse: ['A kindly octopus midwife gives up. A soft clucking tut and a sigh.', 'Midwife', 2],
  huff: ['A pufferfish deflates completely. A long embarrassed farting squeal that dwindles away.', 'Huff', 2],
  angler: ['An anglerfish is landed. A deep surprised gulp, and a small light going out with a tink.', 'Angler', 2],
  coast: [
    'A creature made of flotsam, rope and umbrella falls to bits. A squawk, a clatter, a flap.',
    'anybody along the coast',
    3,
  ],
};
for (const [k, [p, who, pr]] of Object.entries(DIE))
  fx(`die_${k}`, 3, 0.9, `${who}, finished`, `${p} A cartoon animal noise and not a human one.`, { db: -20, pr, load: 'fight' });
const FIN = {
  reed: ['Hundreds of dry reeds fall over one after another in a wave.', 'Mother Reed'],
  toad: ['A gigantic toad lets out one last enormous reluctant croak and sits down.', 'Old Verdict'],
  abbot: ['A chapel made of shell cracks in three places, each with a dying bell note, and tiny voices gasp.', 'the Abbot'],
  thread: ['Two threads wound together are pulled apart, both singing, and one stops.', 'the Twice-Born'],
  cook: ['A great iron pot tips over and all of the soup runs out, glugging, with the lid spinning last.', 'Auntie Salt'],
  puppet: [
    'All the strings of a puppet are cut. Wooden limbs fall in a heap, and far above somebody huge catches their breath.',
    'Little Marrow',
  ],
  lamp: ['A lantern is blown out in the deep. A soft thump of flame, sinking bubbles, and dark.', 'the Lantern Duelist'],
  moth: [
    'A big moth in a costume collapses beautifully on a stage. Wings, dust, curtain rope, one pair of hands clapping.',
    'the Understudy',
  ],
  first: ['Nine creatures breathe out at once inside one body, and then it is only one.', 'the One Who Ate First'],
  pell: ['An empty lacquered scabbard snaps open, clatters, rolls, and is still.', 'Pell'],
  other: ['A great weight is put down for good on old boards, with a long creak.', 'anybody else'],
};
for (const [k, [p, who]] of Object.entries(FIN))
  fx(`fin_${k}`, 2, 2.5, `The end of a fight with ${who}`, p, {
    db: -16,
    pr: k === 'reed' || k === 'other' ? 1 : 2,
    load: k === 'other' ? 'fight' : k,
  });
// their voices. Not one word among them
const VOICE = {
  reed: ['An elderly heron, female, precise and dry: clipped nasal beak sounds with long pauses', 1],
  toad: ['A gigantic old toad, male, ponderous: very low rumbling croaks that think before they arrive', 1],
  abbot: ['A gentle old hermit crab inside a stone chapel, male, hollow and soft, with an echo of its own', 1],
  cook: ['A bossy warm crab grandmother, female, quick and bubbling, always in the middle of something', 1],
  thread: ['Two sisters who talk in turns and overlap, light, female, quick, plucky and slightly metallic', 2],
  puppet: ['A small excitable boy puppet, very high, wooden, jerky and enormously proud', 1],
  puppet2: ['An immense kindly mother, female, unbelievably low and slow, heard from high above', 2],
  lamp: ['A polite shy creature that speaks in soft hollow glass tones, neither male nor female', 2],
  moth: ['A theatrical moth, female, breathy, swooping from a whisper to a flourish', 2],
  first: ['Nine voices, men and women, murmuring the same thing not quite together, low and tired', 1],
  pell: ['A talkative lacquered scabbard, male, wooden and tubular, hopping from thought to thought', 1],
  skit: ['A tiny reed creature, very fast, squeaky, eager to please', 1],
  jelly: ['A drifting jellyfish, female, slow, watery and vague', 3],
  clam: ['A grumpy clam, male, short snapping complaints', 3],
  shell: ['An old barnacle, male, hollow, creaking and suspicious', 3],
  spear: ['A tall nervous stilt bird, breathy and wavering', 3],
  elder: ['A very old sea creature, male, cracked, deep and amused', 3],
}; // prettier-ignore
for (const [k, [p, pr]] of Object.entries(VOICE))
  add(`voice_${k}`, 'voice', `${p}. Talking continuously in wordless nonsense babble, with the rise and fall of real sentences. An invented creature voice, not any language, no real words. Close and dry, no music, no background.`, { sec: 5, n: 3, db: -21, use: `${k} says something. Cut off when the line is over`, pr, load: ['skit', 'jelly', 'clam', 'shell', 'spear', 'elder'].includes(k) ? null : 'shore' }); // prettier-ignore

// ---------------------------------------------------------------- panels, and the shore
const ui = (id, n, sec, use, prompt, o = {}) => fx(id, n, sec, use, prompt, { db: -26, ...o });
ui('ui', 5, 0.5, 'Moving about a panel, and any small press', 'One light fingertip tap on a small dry piece of driftwood.', {
  load: 'start',
});
ui('ok', 3, 0.5, 'A choice is made', 'A smooth pebble is set down firmly on wood, with one quiet warm glass note.', {
  load: 'start',
  db: -24,
});
ui('page', 4, 0.7, 'A page of the story', 'One thick page of an old damp book is turned slowly.', { load: 'shore', pr: 1 });
ui('scratch', 4, 1, 'Writing in the sand', 'A stick writes one short word in wet sand. Three or four firm gritty strokes.', {
  load: 'shore',
  pr: 1,
});
ui(
  'leave',
  3,
  0.9,
  'Something is put down where you said you would leave it',
  'A small parcel is put down carefully on stone and patted once.',
  { pr: 2 },
);
ui(
  'found',
  3,
  1.3,
  'Something is found',
  'A small treasure is dug out of wet sand and wiped clean, with one bright ping of glass.',
  { db: -22 },
);
ui(
  'win',
  3,
  1.5,
  'A good thing has happened',
  'Four tuned drinking glasses are struck in a quick rising run by somebody pleased.',
  { db: -21 },
);
ui('knock', 5, 0.5, 'Knocking', 'One slow knock on a thick wooden step from underneath.', { db: -19, load: 'shore', pr: 1 });
ui('turn', 3, 0.7, 'Something is turned round', 'A heavy wooden wheel turns one notch and clunks into place.', { pr: 2 });
ui('lid', 4, 0.7, 'A lid', 'A small clay pot lid is lifted and set down again.', { pr: 2 });
ui('glow', 3, 1.4, 'A light comes on', 'A paper lantern is lit. A match, a small soft whump, a warm hum.', { pr: 2 });
ui('clap', 3, 1.2, 'One person, clapping', 'One single person claps slowly in a large empty theatre, three claps.', { pr: 2 });
ui(
  'blade',
  3,
  1.2,
  'A sword comes down out of the sky into the boards',
  'A sword falls from a height and sticks upright in a wooden floor, quivering.',
  { db: -18, pr: 2, load: 'first' },
);
ui('string', 5, 0.8, 'One string goes', 'One thick puppet string snaps and whips upward with a low twang.', {
  db: -20,
  pr: 2,
  load: 'puppet',
});
ui('guest', 3, 1.6, 'Somebody you know walks into a fight', 'Two confident knocks on a door, and it swings open with a creak.', {
  db: -19,
});
ui('left', 3, 0.8, 'And goes again', 'Somebody leaves in a hurry. A swish of cloth, light feet, gone.', { pr: 2 });
ui('hands', 2, 1.4, 'Hands reach in from above', 'Four huge wooden hands unfold high overhead. Creaking joints, ropes running.', {
  db: -19,
  pr: 2,
  load: 'puppet',
});
ui('hand', 2, 1.8, 'The big hand is coming', 'Something gigantic falls slowly from very high up. A long growing rush of air.', {
  db: -17,
  pr: 2,
  load: 'puppet',
});
ui(
  'walkon',
  2,
  1.4,
  'Somebody makes an entrance',
  'A stage door bangs, and one pair of grand footsteps walks on over hollow boards.',
  { db: -19, pr: 2 },
);
ui('ally', 3, 0.7, 'A friend lands a blow', 'A friendly sword joins in from the side. A bright quick clash.', { db: -18, pr: 2 });
ui('bow', 2, 1.2, 'A bow', 'A performer in a stiff costume bows deeply. Rustling cloth, a creaking floor.', {
  pr: 2,
  load: 'moth',
});
ui('flowers', 2, 1.4, 'Flowers are thrown', 'A few bunches of flowers land on a wooden stage, one after another.', {
  pr: 2,
  load: 'moth',
});
ui('curtain', 2, 2, 'The curtain', 'A heavy velvet stage curtain is hauled across on old wooden rings.', {
  db: -20,
  pr: 2,
  load: 'moth',
});
// the student: the same things as yours, a size smaller
const kid = (id, n, use, prompt, o = {}) => fx(id, n, 0.6, use, prompt, { db: -25, pr: 2, load: 'kid', ...o });
kid('kcut', 5, 'Your student swings', 'A very small wooden sword is swung with great effort. A thin toy swish.');
kid('khit', 5, 'And hits something', 'A small wooden sword bonks something. A light quick tock.', { db: -23, under: 0.5 });
kid('kparry', 4, 'And parries', 'A tiny sword turns a blade aside. A small high ping, surprised at itself.', {
  db: -22,
  under: 0.5,
});
kid('khop', 4, 'And hops', 'A tiny wet creature hops. A small sproingy squelch.');
kid(
  'kouch',
  4,
  'And is hit',
  'A tiny brave creature is knocked over and pretends it did not hurt. A short high squeak, not human.',
);
kid('kcall', 4, 'And calls you', 'A tiny eager creature calls out twice, rising. A chirp, not human and not a word.');
// the coast
const road = (id, n, sec, use, prompt, o = {}) =>
  fx(id, n, sec, `Coast: ${use}`, prompt, { db: -20, pr: 3, load: 'coast', ...o });
road('posted', 4, 0.6, 'a letter is sent at you', 'A stiff envelope is flung hard through the air, spinning.');
road('delivered', 3, 1, 'and arrives', 'A whole sack of post hits somebody at once. A thump and a flurry of paper.', { db: -17 });
road('lettercut', 4, 0.6, 'a letter is cut in two', 'A sword slits an envelope in mid-air. A crisp rip.');
road(
  'sank',
  3,
  1.4,
  'part of the floor goes',
  'A section of wooden raft gives way and is swallowed by the sea. Crack, gulp, bubbles.',
  { db: -17 },
);
road('flow', 2, 2, 'the tide comes in', 'A shallow sheet of water rushes in across flat sand.');
road('groan', 3, 1.6, 'the wreck leans', 'The timbers of a big old wreck groan as it leans over.');
road('gale', 2, 2.2, 'the wind gets up', 'One hard gust of sea wind arrives, whistles in rope, and holds.');
road('puffed', 3, 0.8, 'you are blown back', 'A big leather bellows blasts out one hard puff of air.');
road(
  'splash',
  4,
  1.2,
  'somebody goes overboard',
  'A person-sized creature falls into the sea. One big satisfying splash and drips.',
  { db: -17 },
);
road('chain', 3, 0.9, 'a chain runs out', 'A short length of wet anchor chain rattles out and pulls tight.');
road('snap', 3, 0.7, 'a rope is cut', 'A thick rope under great strain is cut and whips away.', { db: -18 });
road('inside', 2, 0.8, 'an umbrella goes inside out', 'A big umbrella is blown inside out with a whump and a twang of ribs.');
road('gasp', 3, 0.7, 'a bellows has to breathe', 'A leather creature that has held its breath too long gasps in air. Not human.');
road('shutup', 3, 0.5, 'a limpet shuts', 'A limpet clamps itself down on rock. A short hollow thunk of suction.');
road('aped', 3, 0.8, 'somebody copies you', 'A small bird mimics a sword swish and gets it nearly right, twice.');
road(
  'landfall',
  2,
  2.2,
  'the land arrives',
  'A raft the size of a house runs aground. A tremendous grinding crunch and everything on it falls over.',
  { db: -14 },
);
road('hooves', 3, 1.2, 'the Cavalry', 'One wet seahorse gallops past at full tilt on hard sand. Quick clopping, passing close.', {
  db: -18,
});
road(
  'whistling',
  2,
  0.8,
  'she whistles for it',
  'Somebody whistles sharply with two fingers for a horse, once, going up and then down.',
);
road('bugle', 2, 1.4, 'she is late', 'A dented bugle plays four notes of a charge, breathless and cracking on the last.', {
  db: -19,
});
road('door', 3, 0.8, 'a door slams', 'A heavy front door with a brass letterbox slams shut.', { db: -16, under: 0.4 });
road(
  'key',
  2,
  1.6,
  'a door that she does not ask about',
  'An old key turns twice in a stiff lock and a door opens on a quiet room.',
);

// ---------------------------------------------------------------- the air of every place. No music in any of it, and nothing that stands out: it goes round for ever
const air = (k, use, load, pr, prompt, o = {}) =>
  add(`air_${k}`, 'place', `${prompt} Continuous background ambience, even, seamless loop, nothing sudden, no music, no voices.`, { sec: 20, loop: true, db: -40, use, load, pr, ...o }); // prettier-ignore
air(
  'surf',
  'The shore, and most of the story',
  'start',
  1,
  'Small lazy waves coming in on a sheltered sandy beach on a warm evening, now and then a pebble rolling.',
);
air('reeds', 'Floor 1', 'reeds', 1, 'A wide reed marsh in a light breeze. Dry stalks rustling, faint insects, shallow water.');
air(
  'drips',
  'Floor 2, and under the step',
  'abbey',
  1,
  'The inside of a damp chapel made of seashells. Slow drips, a hollow hum of air.',
);
air(
  'creaks',
  'Floor 3',
  'weir',
  1,
  'The inside of a huge old wooden loom at rest. Slow creaks of beam and rope, a faint draught.',
);
air('bubbles', 'Floor 4', 'deep', 1, 'Deep warm water at night, heard from inside it. Low pressure, slow small bubbles.');
air('heights', 'Floor 5', 'stair', 1, 'Very high up on an open wooden stair. Thin steady wind and a far-off loose chain.');
air('boil', 'Auntie Salt’s kitchen', 'cook', 2, 'A very large iron pot of soup at a slow boil, close by.');
air('gulls', 'The coast', 'coast', 2, 'Open sea lapping at a raft, with gulls a long way off.');
air('wind', 'The spit', 'coast', 3, 'Strong steady wind across a bare spit of sand, grains hissing along the ground.');
air(
  'rope',
  'The wreck',
  'coast',
  3,
  'The hold of a wooden wreck in a gentle swell. Ropes stretching, water slapping the hull outside.',
);
air('clock', 'The guest house, and floor 7', 'coast', 3, 'A stuffy old parlour with one slow wooden clock ticking evenly.');
air('rain', 'With Pell', 'pell', 2, 'Soft steady rain heard from inside a small wooden box.');
air('snaps', 'By the fire', 'shore', 2, 'A small driftwood fire on a beach at night. Soft crackle, sea far behind.');
air('draught', 'Floor 6', 'up1', 3, 'Cold air moaning quietly under a very old door in a long empty corridor.');
air(
  'hollow',
  'Floor 8, and the last fight',
  'up3',
  3,
  'The inside of an enormous dark space. A very low hum, as if something as big as a hill were asleep.',
);

export const LIST = L;
// the twenty that would change the game most, in the order to make them
export const TOP = 'cut_steel_mid hew_mid parry tune_title tune_reeds_full tune_reeds_quiet tune_shore body_reed break last tune_first_full hurt bite kill swing_mid tune_reed_full eat voice_reed air_surf dash'.split(' '); // prettier-ignore
const rank = (q) => (TOP.includes(q.id) ? TOP.indexOf(q.id) : 100 * q.pr);
export const JSON_ = '[\n' + L.map((q) => JSON.stringify(q)).join(',\n') + '\n]\n';
const names = (q) => (q.n > 1 ? `\`${q.id}-1.mp3\` to \`${q.id}-${q.n}.mp3\`` : `\`${q.id}.mp3\``),
  item = (q, i) =>
    `${i === undefined ? '' : `**${i + 1}.** `}${names(q)}  \n${q.use}. ${q.sec} seconds${q.n > 1 ? `, ${q.n} different ones` : ''}${q.loop ? ', looped' : ''}.\n\n> ${q.prompt}\n`,
  KIND = { music: 'Music', hit: 'Sounds', voice: 'Voices', place: 'Backgrounds' },
  rest = (pr) =>
    Object.entries(KIND)
      .map(([k, t]) => [t, L.filter((q) => q.pr === pr && q.kind === k && !TOP.includes(q.id)).sort((a, b) => rank(a) - rank(b))])
      .filter(([, M]) => M.length)
      .map(([t, M]) => `### ${t}\n\n${M.map((q) => item(q)).join('\n')}`)
      .join('\n');
export const README = `# Your own recordings

The game makes all of its own music and sound, and it is finished like that. You do not need anything in this folder.

If you ever want real recordings in their place, make MP3 files with any sound generator, or with a microphone, and put them here.
Each one takes the place of one made-up sound. You can do one, or twenty, or all of them, in any order: whatever is missing stays as it is now.

## How

1. Pick a sound below, and paste its prompt into the generator.
2. Save it as an MP3 with exactly the name given, in this folder. Where it says 1 to 6, make six different ones from the same prompt, so that they do not repeat. One is enough to begin with.
3. Run \`node build.mjs\`. It says how many recordings it found, and puts them in \`dist/sound/\`.
4. Put the whole \`dist\` folder online, \`sound\` and all. A page opened straight from your disk is not allowed to read the files next to it, so there you will hear the made-up sounds.

You do not have to trim silence, match the volume, or make loops join up. The game does that.

## What to listen for

- **Hits** must be loud from the very start. Throw away any that build up to it.
- **Music** should have no singing, no slow beginning and no fade at the end.
- **A quiet and a full version** of one tune should sound like the same tune. The speed and key are in both prompts. The game changes from one to the other as the fight heats up.
- **Voices** should have no real words in them.
- MP3 at 96 kbps is plenty for music and backgrounds, and 64 for everything else. All of the first two groups together come to about ${Math.round(L.filter((q) => q.pr < 3).reduce((a, q) => a + (q.sec * q.n * q.kbps) / 8, 0) / 1024)} MB.

The gold and red warnings always keep the made-up sound on top, and sword hits keep some of it underneath, so that they are never late.

## The first 20: these make the biggest difference

${TOP.map((t, i) =>
  item(
    L.find((q) => q.id === t),
    i,
  ),
).join('\n')}
## Next

${rest(1)}
## After that

${rest(2)}
## If you are enjoying yourself

These would take the total well past what a phone wants to download, so choose.

${rest(3)}`;
if (process.argv[1] && process.argv[1].endsWith('make-list.mjs')) {
  fs.writeFileSync(new URL('list.json', import.meta.url), JSON_);
  fs.writeFileSync(new URL('README.md', import.meta.url), README);
  const KB = (f) => Math.round(L.filter(f).reduce((a, q) => a + q.sec * q.n * (q.kbps / 8), 0));
  console.log(
    L.length,
    'sounds,',
    L.reduce((a, q) => a + q.n, 0),
    'files. KB, at the rates in the list:',
  );
  for (const p of [1, 2, 3]) console.log('priority', p, ['music', 'hit', 'voice', 'place'].map((k) => `${k} ${KB((q) => q.pr === p && q.kind === k)}`).join(', '), '=', KB((q) => q.pr === p)); // prettier-ignore
  console.log('before the first hunt:', KB((q) => q.load === 'start'), ' longest effect prompt', Math.max(...L.filter((q) => q.kind !== 'music').map((q) => q.prompt.length)), ' longest music prompt', Math.max(...L.filter((q) => q.kind === 'music').map((q) => q.prompt.length))); // prettier-ignore
  const all = new Set(L.flatMap((q) => q.as || []));
  console.log(
    'tunes nobody has recorded:',
    Object.keys(THEMES)
      .filter((t) => !all.has(t))
      .join(' ') || 'none',
  );
}
