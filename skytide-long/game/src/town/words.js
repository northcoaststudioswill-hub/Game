// WHAT THEY WANT AND WHAT THEY SAY (Noor). Pure words, no three.js, nothing here moves anybody. people.js (Bo) asks talk() and draws the bubble.
//   Always two short sentences, one bubble each or one under the other. Nobody explains the game, nobody gives orders: each of them wants something, and it is seldom said.
//
// ---- WHO IS MISSING. THE ONE PLACE. Nobody has decided yet who it is: change these lines and every sentence and letter follows.
//   who = as it stands in the middle of a sentence. who: null = nobody is missed: every line and letter that needs her is left out by itself.
//   Somebody with a name goes in just the same: { who: 'Somebody Else', she: 'he', her: 'him' }
export const MISSED = { who: 'the bell ringer', she: 'she', her: 'her',
  // what Nod says when all five doors are done, if the story ever wants a ring in the night: ['Something rings at night, high up.', 'I feel it in my teeth. I know that hand.']. Not decided, so null: then he is simply glad
  night: null };

// the clock stands at this time until 'clock' is done: IDA's hands on the tower, please, show the same
export const CLOCK = { stopped: [8, 10], after: [8, 11] };

// first, second = the first and second time one comes. more = after that, in turns. after = once, the next time one comes, when that has happened.
// odd = the line nobody expects: once, on: 'stay' (stood beside them for 8 s and did nothing) or 'above' (came down to them out of the air); until = not any more once that is done
// gone = from when on such a line would be false: { second: ['rigging'] } means she says it no more once that is done. later = a quiet line that stays true when much has changed
// keys of after: the five doors rigging, scales, lock, clock, sleepers; all = all five; song = the evening song; letters1, letters5, letters10
export const PEOPLE = {
  hermit: { name: 'The Hermit', wants: 'Bru to say good morning to him',
    first: ["Careful, that's my house on Bru's roof.", 'Is she still cross with me?'],
    second: ['I said good morning to her today.', 'I said it very quietly. From here.'],
    more: [['I owe {who} a bell.', 'Nobody will tell me where to bring it.']], gone: { first: ['all'], second: ['all'] },
    after: { rigging: ["Bru's brother shook my claw.", 'He counted his fingers afterwards.'], scales: ['I helped them pull the basket up.', 'Nobody screamed. It was a good day.'], all: ['Bru gave me a loaf this morning.', "I'm not eating it. I'm looking at it."] },
    odd: { on: 'stay', say: ["That bell wasn't even comfortable.", 'It was just the first thing that fitted.'] } },
  bru: { name: 'Bru', wants: 'her brother back at the table',
    first: ["There's a ship on my chimney.", 'So today everything tastes of ship.'],
    second: ['I bake two buns every morning.', "One is for my brother. He's just late."],
    more: [['{Who} always came for the crusts.', "I've got a whole sack of crusts now."]], gone: { second: ['rigging'] },
    after: { rigging: ["Finch is home! He's had eleven buns.", "Now he's asking what's for dinner."], lock: ['My flour comes by boat again.', 'It gets a bit wet. I call it dough.'], all: ['I gave the crab a loaf.', "Don't tell anyone I was nice."] },
    odd: { on: 'above', say: ['Not you as well!', 'Does nobody use the door any more?'] } },
  pim: { name: 'Pim', wants: 'somebody who runs with him and does not let him win',
    first: ['I can go all round town on the roofs.', "Nobody believes me. Bet you can't."],
    second: ['I saw your foot touch the street.', "That doesn't count."],
    more: [['{Who} used to ring us to bed.', "So now it's never bedtime. Ha!"]], gone: { more: ['clock'] },
    after: { scales: ['I went up in the basket nineteen times.', 'Then I was sick. Eighteen is best.'], clock: ['The clock says I have to go to bed.', 'I liked it better broken.'], all: ["You're nearly as fast as me.", "I don't say that to everyone."] },
    odd: { on: 'stay', say: ['When we all fell up, I shut my eyes.', "So don't ask me what it was like."] } },
  odd: { name: 'Odd', wants: 'the clock to go, and is afraid of it',
    first: ["It's ten past eight.", "It's been ten past eight for ages."],
    second: ["At least I'm never late any more.", 'Come back at ten past eight.'],
    more: [['Every clock in town has stopped.', "It's the first time they've agreed."]], gone: { first: ['clock'], second: ['clock'], more: ['clock'] }, later: ['Is it still going? Do look.', "I can't. It might stop."],
    after: { clock: ["It's eleven minutes past eight!", "I've waited so long to say that."], sleepers: ['The whales sing at nine, every night.', 'At last, somebody punctual.'], all: ["I'm late! I'm actually late!", "Isn't it wonderful?"] },
    odd: { on: 'stay', until: 'clock', say: ['I know how to mend it. I always have.', 'But if it moves, it really happened.'] } },
  marl: { name: 'Marl', wants: 'to sail, but not over somebody asleep',
    first: ['Shh. Hold your clapper still.', 'There are whales asleep out there.'],
    second: ['I could sail. I have got arms.', "But you don't row over someone's face."],
    more: [['{Who} never paid me. Not once.', "I'd row {her} for nothing now."]], gone: { first: ['sleepers'], second: ['sleepers'] },
    after: { lock: ["There's water in the canal again.", 'I went round twice, to show off.'], sleepers: ["They're awake! One of them waved.", 'My hat is somewhere in the harbour.'], all: ["I'll row you anywhere, for nothing.", 'Well. For a bun.'] },
    odd: { on: 'stay', until: 'sleepers', say: ['Listen. That one hums in its sleep.', 'So did my mum.'] } },
  quill: { name: 'Quill', wants: 'to have something to bring to somebody',
    first: ['I had ten letters. Then I had wind.', 'Now I have a very light bag.'],
    second: ['Letters always land on roofs.', 'I never read them. Number four made me cry.'],
    more: [['{Who} has three parcels here.', 'I shake them sometimes. One is socks.']], gone: { first: ['letters10'], second: ['letters10'] },
    after: { letters1: ["You found one! It's hardly chewed.", 'Now I can look at people again.'], letters5: ['Five! My bag is getting heavy.', "I'd forgotten how nice that is."], letters10: ["That's all ten. I've got no post left.", 'Would you write me one?'], scales: ['The basket goes right up to the gardens.', 'My knees say thank you.'], all: ["Everyone's writing again.", "It's mostly recipes and complaints."] },
    odd: { on: 'stay', until: 'letters10', say: ["There's one with no name on it.", "I've carried it for years. Maybe it's me."] } },
  nod: { name: 'Nod', wants: 'to feel the tower ring once more',
    first: ["No need to shout. I'm deaf.", "Ring, and I'll put my hand on it."],
    second: ['Your bell is a bit flat on the left.', "Leave it. That's how I know it's you."],
    more: [['The tower is too quiet.', 'My feet are bored.']], gone: { more: ['clock', 'song'] },
    after: { clock: ['The clock is striking again.', 'I can feel it here, in my elbow.'], song: ['That was the evening song.', '{Who} got the end wrong, too.'], all: MISSED.night || ["It's a loud town again.", 'My feet are very happy.'] },
    odd: { on: 'stay', say: ['I still remember one sound.', 'My name, shouted. It was dinner time.'] } },
};

// the three small ones who hide: said when they are found
export const SMALL = [['You only found me because I giggled.', 'That was not a giggle.'], ["I'm not hiding. I live in this pot.", 'Go away, please.'], ["Shh! I'm hiding from Pim.", 'Since Tuesday.']];

// Pim's way (pim.js): from the bollard, before the hole in the garden wall, out of it again, and in the den, when the bell is off
export const HOLE = {
  call: ['Hey! Over here!'],
  before: ["I've got a short cut.", "It's only for thin people."],
  fat: ["You're too fat with that thing on.", 'Leave it outside. The crab promised.'],
  through: ['See? There IS somebody in there.', 'The others said it was just a bell.'],
};

// behind a door, as long as no level stands there: the honest sentence. One for all five, or { rigging: '...', ... }
export const BEYOND = "There's no level here yet. Go back: the town thinks you've done it.";

// two of them to each other, when he is near enough to hear and has not come to either: [who, sentence]. Not a word of it is for him
export const BETWEEN = [
  { at: ['bru', 'hermit'], say: [['hermit', 'Good morning.'], ['bru', 'Did somebody hear a crab?'], ['hermit', 'No.']], until: 'all' },
  { at: ['odd', 'pim'], say: [['pim', 'What time is it?'], ['odd', 'Ten past eight.'], ['pim', 'You said that yesterday!']], until: 'clock' },
  { at: ['quill', 'nod'], say: [['quill', 'Morning, Nod!'], ['nod', "You've got new boots."], ['quill', 'How does he DO that?']] },
];

// ---- ten letters, one line each. Three of them answer each other, nobody says so
const HER = '{who}';
export const LETTERS = [
  { n: 1, from: 'Bru', to: 'Finch', text: "Come home. I'm not cross about the spoons any more." },
  { n: 2, from: 'Pim', to: 'whoever finds this', text: 'I can write now. That is all.' },
  { n: 3, from: 'Odd', to: HER, text: 'You rang four minutes late last night. I noticed.' },
  { n: 4, from: HER, to: 'Nod', text: 'I ring a bit harder on your side of the street.' },
  { n: 5, from: 'Marl', to: 'the whales', text: "No hurry. I'm only the ferry." },
  { n: 6, from: HER, to: 'Odd', text: 'I know. I wanted the evening to be longer.' },
  { n: 7, from: 'a crab', to: 'anyone with a house', text: 'Wanted: something round, roomy and quiet.' },
  { n: 8, from: HER, to: 'Bru', text: "I don't eat the crusts. The fish do. Please don't stop." },
  { n: 9, from: 'Quill', to: 'Quill', text: "Dear Quill, you've got post. Yours, Quill." },
  { n: 10, from: HER, to: 'whoever needs it', text: "If it ever gets too quiet, ring. I'll hear you." },
];

// ---- how it is asked: talk('bru', stateOf(G), 'come'). Everything below is machinery
export { DOORS } from './state.js'; import { DOORS } from './state.js';
// what state.js (Pip) knows, in the shape talk() reads. What they have said already lies in the save beside it. Letters are found as kind 'letter', the evening song as id 'song'
export function stateOf(G) { const T = G.town, D = G.save.data.town ??= {}, n = T.count('letter'); return { done: [...DOORS.filter(T.done), ...[1, 5, 10].filter(k => n >= k).map(k => 'letters' + k), ...(T.found('song') ? ['song'] : [])], heard: D.heard ??= {}, turn: D.turn ??= {} }; }
const up = s => s[0].toUpperCase() + s.slice(1);
// puts the missing one into a sentence; null if the sentence needs her and there is nobody
export function fill(s) { if (!/\{(who|she|her)\}/i.test(s)) return s; if (!MISSED.who) return null; return s.replace(/\{(\w+)\}/g, (_, k) => k[0] === k[0].toUpperCase() ? up(MISSED[k.toLowerCase()]) : MISSED[k]); }
const both = l => { const r = l?.map(fill); return r && !r.includes(null) ? r : null; };
// the letters as they are shown. A letter from or to her without her is left out
export const letters = () => LETTERS.map(l => ({ ...l, from: fill(l.from), to: fill(l.to), text: fill(l.text) })).filter(l => l.from && l.to && l.text);
// talk('bru', state, how) -> { key, say: [a, b] }     state = { done: ['rigging', 'song', 'letters5', ...], heard: { bru: ['first', ...] } }   plain data, goes into the save as it is, and is written on here
//   how = 'come' (he has just walked up), 'stay', 'above'. For 'stay' and 'above' it is null when there is nothing odd to say: then nothing happens
export function talk(id, state, how = 'come') {
  const P = PEOPLE[id]; if (!P) return null; const done = new Set(state.done || []), H = (state.heard ||= {})[id] ||= []; if (DOORS.every(d => done.has(d))) done.add('all');
  const gone = k => P.gone?.[k]?.some(d => done.has(d)), say = (key, l) => { l = both(l); if (!H.includes(key)) H.push(key); return l && { key, say: l }; };
  if (how !== 'come') { const o = P.odd; return o.on === how && H.includes('first') && !H.includes('odd') && !done.has(o.until) ? say('odd', o.say) : null; }
  if (!H.includes('first')) { H.push('first'); if (!gone('first')) return say('first', P.first); }
  // what has changed goes before everything else, the newest first, 'all' last of all. Five letters found: 'the first one' is no news any more
  const order = [...(state.done || []), 'all'], news = Object.keys(P.after).filter(k => done.has(k) && !H.includes(k)).sort((a, b) => (a === 'all') - (b === 'all') || order.lastIndexOf(b) - order.lastIndexOf(a));
  for (const k of news) { if (H.includes(k)) continue; if (k.startsWith('letters')) for (const o of ['letters1', 'letters5', 'letters10']) if (+o.slice(7) < +k.slice(7) && !H.includes(o)) H.push(o); const r = say(k, P.after[k]); if (r) return r; }
  if (!H.includes('second')) { H.push('second'); if (!gone('second')) return say('second', P.second); }
  // after that in turns: whatever is still true
  const told = Object.keys(P.after).filter(k => done.has(k)).slice(-1).map(k => P.after[k]), pool = [gone('second') ? null : P.second, ...(gone('more') ? [] : P.more), P.later && gone('second') ? P.later : told[0]].map(both).filter(Boolean);
  const T = state.turn ||= {}, n = T[id] = ((T[id] ?? 0) + 1) % (pool.length || 1); return { key: 'more' + n, say: pool[n] || both(P.first) };
}
