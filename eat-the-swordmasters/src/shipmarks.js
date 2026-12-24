// Marks: things worth having done. A table and one function. No DOM, so a bot that lives a whole life can see which ones it ever gets.
// Everything is read from what is already written down (deeds.js, the ledger), so somebody who has played for weeks has some already.
//   id  never change one: they are saved     name  what it is called     how  what you did, said afterwards and as a hint before
//   n   c => how far along: a number, or true. of: how many it takes (1 if left out)
//   hush 1: only its shape is shown until you have it. Everything past the first ending is hushed, and so are the silly ones
//   pic  which small drawing goes on it (main.js glyph)
// To add one: a line in MARKS. c is { all(k): a deed counted over a whole life and this hunt, led, run, ends }
import { MASTERS, SEATS, BLADES } from './data.js';
import { FINDS, WAYS } from './wants.js';
import { TRIALS, total } from './trials.js';
import * as D from './deeds.js';
import { PINS, SLATES, LIGHT } from './liverules.js';
const EIGHT = SEATS.slice(0, 4).flat(),
  keys = (o) => Object.keys(o || {}),
  sum = (c, L) => L.reduce((a, k) => a + (c.all(k) > 0 ? 1 : 0), 0),
  person = (c, k, w) => ((c.led.m || {})[k] || {})[w] || 0;
export const ROWS = [
  { id: 'sword', name: 'With the sword' },
  { id: 'mouth', name: 'With the mouth' },
  { id: 'people', name: 'With other people' },
  { id: 'stair', name: 'On the way up' },
  { id: 'other', name: 'Not on purpose' },
];
const UPENDS = ['end_more', 'end_landing', 'end_bottom'];
export const MARKS = [
  // ---- with the sword
  { id: 'doorman', row: 0, pic: 'shell', name: 'Doorman', how: 'Turn away five hundred blows.', of: 500, n: (c) => c.all('parry') },
  { id: 'streak', row: 0, pic: 'streak', name: 'Not today, thank you', how: 'Twelve parries, one after another.', of: 12, n: (c) => c.all('streak') },
  { id: 'streak2', row: 0, pic: 'streak', name: 'Nobody is even watching', how: 'Twenty-five parries, one after another.', of: 25, hush: 1, n: (c) => c.all('streak') },
  { id: 'slip', row: 0, pic: 'slip', name: 'Not at home', how: 'Be somewhere else a hundred times, at the last moment.', of: 100, n: (c) => c.all('slip') },
  { id: 'clean', row: 0, pic: 'eye', name: 'Not a mark on you', how: 'Beat a master and never be touched.', n: (c) => keys(MASTERS).some((k) => c.all('clean_' + k)) },
  { id: 'clean8', row: 0, pic: 'eye', name: 'You were hardly there', how: 'Never be touched by any of the eight.', of: 8, n: (c) => sum(c, EIGHT.map((k) => 'clean_' + k)) },
  { id: 'quick', row: 0, pic: 'twodash', name: 'Are you done already?', how: 'Beat a master inside half a minute.', n: (c) => c.all('feat_quick') },
  { id: 'thin', row: 0, pic: 'husk', name: 'It is not as bad as it looks', how: 'Beat a master with less than a fifth of you left.', n: (c) => c.all('feat_thin') },
  { id: 'hands', row: 0, pic: 'knives', name: 'What is that button for?', how: 'Beat a master and never parry.', n: (c) => c.all('feat_hands') },
  { id: 'rooted', row: 0, pic: 'under', name: 'Good posture', how: 'Clear ten rooms without a single dash.', of: 10, n: (c) => c.all('feat_rooted') },
  { id: 'stand', row: 0, pic: 'b_drowned', name: 'Umbrella stand', how: 'Own every sword there is.', of: keys(BLADES).length, n: (c) => keys(BLADES).filter((k) => (c.led.blades || []).includes(k)).length },
  // ---- with the mouth
  { id: 'first', row: 1, pic: 'beak', name: 'Table for one', how: 'Break somebody, and eat them standing up.', n: (c) => c.all('eat') },
  { id: 'breath', row: 1, pic: 'stomach', name: 'Do not talk with your mouth full', how: 'Eat four of them before you breathe out.', of: 4, n: (c) => c.all('most_breath') },
  { id: 'peckish', row: 1, pic: 'stomach', name: 'Still peckish', how: 'Eat a thousand things.', of: 1000, n: (c) => c.all('eat') },
  { id: 'eight', row: 1, pic: 'hunger', name: 'Eight courses', how: 'Eat every master who has a room.', of: 8, n: (c) => EIGHT.filter((k) => person(c, k, 'ate')).length },
  { id: 'huff', row: 1, pic: 'elite', name: 'Somebody else’s Huff', how: 'Pop one at exactly the right people.', n: (c) => c.all('feat_huff') },
  { id: 'tongue', row: 1, pic: 'tongue', name: 'Cat got it', how: 'Cut the judge’s tongue while it is out.', n: (c) => c.all('feat_tongue') },
  { id: 'fast', row: 1, pic: 'pool', name: 'Nothing for me, thank you', how: 'Beat a master past the first floor, having eaten nobody all hunt.', n: (c) => c.all('feat_fast') },
  { id: 'fuse', row: 1, pic: 'hearts', name: 'You contain several', how: 'Let ten different pairs of growths become something else.', of: 10, n: (c) => new Set([...keys(c.led.deeds), ...keys((c.run || {}).deeds)].filter((k) => k.startsWith('fuse_'))).size },
  // ---- with other people
  { id: 'full', row: 2, pic: 'pool', name: 'No vacancies', how: 'Spare every master who has a room.', of: 8, n: (c) => EIGHT.filter((k) => person(c, k, 'spared')).length },
  { id: 'all5', row: 2, pic: 'whet', name: 'Everybody got home', how: 'Go all the way up, and leave all of them breathing.', n: (c) => c.all('feat_spared') || c.all('end_school') },
  { id: 'patient', row: 2, pic: 'law', name: 'Let him finish', how: 'Beat Old Verdict without once cutting him short.', n: (c) => c.all('feat_patient') },
  { id: 'bow', row: 2, pic: 'eye', name: 'Encore', how: 'Let her bow. All the way down, and all the way up.', n: (c) => c.all('feat_bow') },
  { id: 'dark', row: 2, pic: 'brittle', name: 'Lights off, please', how: 'Fight one of them plain, because they asked.', n: (c) => c.all('feat_dark') || c.all('feat_undusted') },
  { id: 'pell', row: 2, pic: 'stranger', name: 'We must stop meeting like this', how: 'Send Pell home five times.', of: 5, n: (c) => (c.led.pell || {}).n || 0 },
  { id: 'mercy', row: 2, pic: 'under', name: 'After you', how: 'Have Pell off its feet, and wait until it gets up.', n: (c) => c.all('feat_mercy') },
  { id: 'talk', row: 2, pic: 'stranger', name: 'Small talk', how: 'Sit down with ten different strangers.', of: 10, n: (c) => new Set([...keys(c.led.deeds), ...keys((c.run || {}).deeds)].filter((k) => k.startsWith('met_'))).size },
  { id: 'taught', row: 2, pic: 'b_drowned', name: 'That is not how you hold it', how: 'Stop, and show something small how to use a sword.', n: (c) => c.all('feat_taught') },
  { id: 'kid', row: 2, pic: 'shell', name: 'They do not stay that size', how: 'Bring up a student, all the way.', hush: 1, n: (c) => ((c.led.kid || {}).past || []).length },
  { id: 'wants', row: 2, pic: 'memory', name: 'Easily pleased', how: 'Get twenty things that you wanted.', of: 20, n: (c) => keys((c.led.grow || {}).met).length },
  // ---- on the way up
  { id: 'chair', row: 3, pic: 'elite', name: 'It is only a chair', how: 'Get to the top of the stair.', n: (c) => keys(c.ends).length },
  { id: 'ends', row: 3, pic: 'splinter', name: 'It depends who you ask', how: 'Reach the top three different ways.', of: 3, n: (c) => ['eater', 'school', 'between'].filter((k) => c.ends[k]).length },
  { id: 'upper', row: 3, pic: 'under', name: 'Was that always there?', how: 'Move the chair.', hush: 1, n: (c) => c.all('upper') },
  { id: 'uptop', row: 3, pic: 'elite', name: 'Eight flights', how: 'Go as far up as there is any up.', hush: 1, n: (c) => sum(c, UPENDS) },
  { id: 'upends', row: 3, pic: 'splinter', name: 'It needed finishing', how: 'Finish the stair in all three ways.', of: 3, hush: 1, n: (c) => UPENDS.filter((k) => c.all(k)).length },
  { id: 'rivals', row: 2, pic: 'stranger', name: 'A small following', how: 'Beat each of the three who keep coming back.', of: 3, n: (c) => ['nettle', 'plank', 'bunting'].filter((k) => (((c.led.wide || {}).riv || {})[k] || {}).n).length },
  { id: 'fewfalls', row: 3, pic: 'slip', name: 'You must have a very good reason', how: 'Get to the top without falling once.', n: (c) => c.all('feat_unfallen') },
  { id: 'trench', row: 3, pic: 'hunger', name: 'It is quieter down there', how: 'Beat five masters in the trench.', of: 5, n: (c) => c.all('trench') },
  { id: 'ways', row: 3, pic: 'splinter', name: 'There is more than one way to leave a house', how: 'Get to the top three different ways of setting out.', of: 3, n: (c) => sum(c, keys(WAYS).map((k) => 'wonway_' + k)) },
  { id: 'sea', row: 3, pic: 'wake', name: 'Somebody should tidy this beach', how: 'Have the sea bring you everything it has.', of: FINDS.length, n: (c) => ((c.led.grow || {}).finds || []).length },
  { id: 'rush', row: 3, pic: 'stomach', name: 'Straight through, no pudding', how: 'Sit all five courses in one go.', hush: 1, n: (c) => c.all('rush') },
  { id: 'fastfood', row: 3, pic: 'twodash', name: 'To take away', how: 'Five courses in under a minute and a half.', hush: 1, n: (c) => c.led.rush > 0 && c.led.rush < 90 },
  { id: 'tide5', row: 3, pic: 'wake', name: 'Up to the neck', how: 'Climb at the fifth tide.', of: 5, hush: 1, n: (c) => (c.led.tide || {}).done || 0 },
  { id: 'tide11', row: 3, pic: 'wake', name: 'What neck?', how: 'Climb at the last tide.', of: 11, hush: 1, n: (c) => (c.led.tide || {}).done || 0 },
  { id: 'supper', row: 3, pic: 'hearts', name: 'You were expected', how: 'Go down instead of up.', hush: 1, n: (c) => !!c.ends.supper },
  { id: 'coast', row: 3, pic: 'long', name: 'The long way round', how: 'Follow the coast to where it stops.', hush: 1, n: (c) => !!c.ends.tide },
  { id: 'dry', row: 3, pic: 'long', name: 'On your own feet, all of them', how: 'Follow the coast and never be picked up.', hush: 1, n: (c) => c.all('feat_unlifted') },
  { id: 'slates', row: 3, pic: 'law', name: 'Shows its working', how: 'Leave thirty chalk marks on the slates by the ring.', of: 30, hush: 1, n: (c) => total((c.led.ring || {}).got) },
  { id: 'slates2', row: 3, pic: 'law', name: 'Somebody can do these', how: 'Get through every trial on the slates.', of: TRIALS.length, hush: 1, n: (c) => Object.values((c.led.ring || {}).got || {}).filter((m) => Array.isArray(m) && m[0]).length },
  { id: 'table', row: 3, pic: 'hunger', name: 'Is there any more?', how: 'Stay at the long table for ten courses.', of: 10, hush: 1, n: (c) => ((c.led.ring || {}).table || {}).best || 0 },
  { id: 'tune', row: 3, pic: 'memory', name: 'Now it is stuck in your head', how: 'Find every small thing that somebody hid.', of: PINS.length, n: (c) => PINS.filter((q) => ((c.led.live || {}).pins || {})[q.id]).length },
  { id: 'chalk', row: 3, pic: 'law', name: 'As requested', how: 'Do what it says on every slate that hangs on the stair.', of: SLATES.length, n: (c) => SLATES.filter((q) => ((c.led.live || {}).slate || {})[q.id]).length },
  { id: 'lamp', row: 3, pic: 'elite', name: 'So people know where we are', how: 'Put a light where a light would go.', hush: 1, n: (c) => (((c.led.live || {}).light || {}).i || 0) >= LIGHT.length },
  { id: 'evening', row: 2, pic: 'hearts', name: 'You never sit down', how: 'Stay for five different evenings.', of: 5, n: (c) => new Set(keys((c.led.live || {}).eve).map((k) => k.replace(/_\d+$/, ''))).size },
  { id: 'knock', row: 2, pic: 'long', name: 'Room for one more', how: 'Knock three times, and be let in.', hush: 1, n: (c) => ((c.led.pellrun || {}).n || 0) > 0 },
  { id: 'other', row: 3, pic: 'splinter', name: 'It looked different from in there', how: 'Go all the way up on somebody else’s one leg.', hush: 1, n: (c) => ((c.led.pellrun || {}).won || 0) > 0 },
  { id: 'rack', row: 0, pic: 'whet', name: 'Lost property', how: 'Catch thirty different blades, and give back what you can.', of: 30, hush: 1, n: (c) => keys((c.led.pellrun || {}).caught).length },
  // ---- not on purpose
  { id: 'died', row: 4, pic: 'pool', name: 'The tide takes you back', how: 'It always does.', n: (c) => c.all('died') },
  { id: 'regular', row: 4, pic: 'pool', name: 'The usual, is it?', how: 'Be taken back by the tide fifty times.', of: 50, hush: 1, n: (c) => c.all('died') },
  { id: 'early', row: 4, pic: 'shell', name: 'Early bird', how: 'Put your sword up too soon two hundred times.', of: 200, hush: 1, n: (c) => c.all('blocked') },
  { id: 'empty', row: 4, pic: 'husk', name: 'It was here a minute ago', how: 'Reach for an art that is not there, a hundred times.', of: 100, hush: 1, n: (c) => c.all('empty') },
  { id: 'ouch', row: 4, pic: 'brittle', name: 'Load-bearing face', how: 'Be hurt for twenty thousand, all told.', of: 20000, hush: 1, n: (c) => c.all('hurt') },
  { id: 'cuts', row: 4, pic: 'b_pair', name: 'Your arm must be tired', how: 'Cut ten thousand times. Which arm is between you and it.', of: 10000, hush: 1, n: (c) => c.all('cut') + c.all('heavy') },
  { id: 'hours', row: 4, pic: 'memory', name: 'There is a world outside', how: 'Spend ten hours in here. It is not a complaint.', of: 36000, hush: 1, n: (c) => ((c.led.ship || {}).t || 0) },
]; // prettier-ignore
export const MARK = Object.fromEntries(MARKS.map((m) => [m.id, m]));

// ------------------------------------------------------------ what is kept: led.ship
//   t: seconds played   at: when last   marks: { id: when }   show: the ones not yet looked at   seen: the version they last read about
export const blank = () => ({ v: 1, t: 0, at: 0, marks: {}, show: [], seen: '' });
export function mend(o) {
  const q = o && typeof o === 'object' && !Array.isArray(o) ? o : {},
    n = (v) => (Number.isFinite(v) ? Math.max(0, v) : 0),
    m = q.marks && typeof q.marks === 'object' && !Array.isArray(q.marks) ? q.marks : {};
  // an id this copy has never heard of is from a newer one, and stays
  return {
    ...blank(),
    ...q,
    t: n(q.t),
    at: n(q.at),
    marks: Object.fromEntries(Object.entries(m).filter(([, v]) => Number.isFinite(v))),
    show: (Array.isArray(q.show) ? q.show : []).filter((k) => typeof k === 'string'),
    seen: typeof q.seen === 'string' ? q.seen : '',
  };
}
// o: { led, run, ends }
export function context({ led, run, ends }) {
  const life = led.deeds || {},
    d = run && run.deeds && !run.over ? run.deeds : {};
  return {
    led,
    run,
    ends: ends || {},
    all: (k) => (D.isMax(k) ? Math.max(D.get(life, k), D.get(d, k)) : D.get(life, k) + D.get(d, k)),
  };
}
// how far along: [so far, how many it takes]
export function far(c, m) {
  let v = 0;
  try {
    v = m.n(c);
  } catch (e) {} // a record with a hole in it is no reason to fall over
  const of = m.of || 1;
  return [Math.min(of, v === true ? of : +v || 0), of];
}
// puts down whatever has been done and was not yet, and says which
export function check(S, c, now = 0) {
  const got = MARKS.filter((m) => S.marks[m.id] == null && (([a, b]) => a >= b)(far(c, m)));
  got.forEach((m) => (S.marks[m.id] = now));
  return got;
}
