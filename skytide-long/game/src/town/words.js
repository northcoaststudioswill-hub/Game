// WHAT THEY WANT AND WHAT THEY SAY (Noor). Pure words, no three.js, nothing here moves anybody. people.js (Bo) asks talk() and draws the bubble.
//   Always two short sentences, one bubble each or one under the other. Nobody explains the game, nobody gives orders: each of them wants something, and it is seldom said.
//
// ---- WHO IS MISSING. THE ONE PLACE. Granny Toll, by Pip's word of 31 December; the client has not confirmed her himself. She is not dead and nobody says so: they wait.
//   who = as they say it to him, in the middle of a sentence; name = as it stands on a letter. story/words.js reads the same.
//   TO TAKE HER BACK: { who: 'the bell ringer', name: 'the bell ringer', she: 'she', her: 'her', night: null }, and nobody has a grandmother any more. who: null = nobody is missed: every line and letter that needs her is left out by itself.
export const MISSED = { who: 'your gran', name: 'Granny Toll', she: 'she', her: 'her',
  // Nod says it when all five doors are done
  night: ['Something rings at night, high up.', 'I feel it in my teeth. I know that hand.'] };

// the clock stands at this time until 'clock' is done: IDA's hands on the tower, please, show the same
export const CLOCK = { stopped: [8, 10], after: [8, 11] };

// first, second = the first and second time one comes. more = after that, in turns. after = once, the next time one comes, when that has happened.
// odd = the line nobody expects: once, on: 'stay' (stood beside them for 8 s and did nothing) or 'above' (came down to them out of the air); until = not any more once that is done
// always = quiet lines that stay true whatever happens.
// gone = from when on such a line would be false: { second: ['rigging'] } means she says it no more once that is done. later = a quiet line that stays true when much has changed
// keys of after: the five doors rigging, scales, lock, clock, sleepers; all = all five; song = the evening song; letters1, letters5, letters10; spoons0 .. spoons5 = as many of the five he has brought home with Finch
//   THE MASTS AT THE DOORS (Pip's signs.js): a flag flies as long as somebody is still out, hangs when he is home, is furled when the door is shut or nothing lies behind it yet. market = Finch is home and Ounce is not; pier = the other way round; both = both home, no flag flies any more (as soon as a third door has a level, 'both' needs a new condition, below in talk)
//   lamp = the pale lantern burns on Finch's mast, the Rigging by night is open: G.town.find('lamp', 'night'); scarf = he has been up there by night and all lamps burn: G.town.find('scarf', 'night'). From then on 'lamp' is over
export const PEOPLE = {
  hermit: { name: 'The Hermit', wants: 'Bru to say good morning to him',
    first: ["Careful, that's my house on Bru's roof.", 'Is she still cross with me?'],
    second: ['I said good morning to her today.', 'I said it very quietly. From here.'],
    more: [], always: [['I owe {who} a bell.', 'Nobody will tell me where to bring it.']], gone: { first: ['all'], second: ['all'] },
    after: { rigging: ["Bru's brother shook my claw.", 'He counted his fingers afterwards.'], scales: ['The basket goes up by itself now.', 'I offered to help. Nobody screamed.'], all: ['Bru gave me a loaf this morning.', "I'm not eating it. I'm looking at it."] },
    odd: { on: 'stay', say: ["That bell wasn't even comfortable.", 'It was just the first thing that fitted.'] } },
  bru: { name: 'Bru', wants: 'her brother back at the table',
    first: ["There's a ship on my chimney.", 'So today everything tastes of ship.'],
    second: ["I bake two buns. One's for my brother.", "His flag's still up, out on the long pier."],
    more: [['Finch went up a mast for a better look.', "He's still looking, I suppose."]], always: [['{Who} always comes for the crusts.', "I've got a whole sack of them now."]], gone: { second: ['rigging'], more: ['rigging'] },
    after: { rigging: ["Finch is home! He's had eleven buns.", "Now he's asking what's for dinner."], lock: ['My flour comes by boat again.', 'It gets a bit wet. I call it dough.'],
      spoons0: ['He came home without my spoons.', "We're having soup. With our hands."], spoons1: ["One spoon. That's a start.", 'We eat in turns.'], spoons2: ['Two! Now we can both eat.', 'He talks with his mouth full.'], spoons3: ["Three. That one's for you.", "Sit down. The soup's getting cold."], spoons4: ['Four. The crab could have that one.', 'I said could.'], spoons5: ["All five! That one is {who}'s.", 'It goes where she sits. Nobody touches it.'], all: ['I gave the crab a loaf.', "Don't tell anyone I was nice."], scales: ["Ounce is back. I've hidden the small buns.", 'She weighs them, you know.'], lamp: ["He's stopped eating. Finch! Stopped!", 'He just looks out of my window.'] },
    odd: { on: 'above', say: ['Not you as well!', 'Does nobody use the door any more?'] } },
  pim: { name: 'Pim', wants: 'somebody who runs with him and does not let him win',
    first: ["See the flag behind the market? Come on!", 'Last one there is a bun!'],      // he runs right past that door (pim.js)
    second: ['I can go all round town on the roofs.', "Nobody believes me. Bet you can't."],
    more: [['I saw your foot touch the street.', "That doesn't count."]], calm: [['Nobody rings us to bed any more.', "So it's never bedtime. Ha!"]], always: [["I'm not allowed to ask about {who}.", "So I'm not asking."]], gone: { first: ['scales'], calm: ['clock'] },
    after: { scales: ["I'm going up in the basket nineteen times.", 'Eighteen, if I get sick.'], clock: ['The clock says I have to go to bed.', 'I liked it better broken.'], all: ["You're nearly as fast as me.", "I don't say that to everyone."] },
    odd: { on: 'stay', say: ['When we all fell up, I shut my eyes.', "So don't ask me what it was like."] } },
  odd: { name: 'Odd', wants: 'the clock to go, and is afraid of it',
    first: ["It's ten past eight.", "It's been ten past eight for ages."],
    second: ["At least I'm never late any more.", 'Come back at ten past eight.'],
    more: [['Every clock in town has stopped.', "It's the first time they've agreed."]], always: [['{Who} always rang a bit late.', "I'd give a lot for a bit late."]], gone: { first: ['clock'], second: ['clock'], more: ['clock'] }, later: ['Is it still going? Do look.', "I can't. It might stop."],
    after: { clock: ["It's eleven minutes past eight!", "I've waited so long to say that."], sleepers: ['The whales sing at nine, every night.', 'At last, somebody punctual.'], all: ["I'm late! I'm actually late!", "Isn't it wonderful?"] },
    odd: { on: 'stay', until: 'clock', say: ['I know how to mend it. I always have.', 'But if it moves, it really happened.'] } },
  marl: { name: 'Marl', wants: 'to sail, but not over somebody asleep',
    first: ["Where a flag flies, somebody's still out.", "Finch's is out there, on the long pier."],
    second: ['Shh. Hold your clapper still.', 'There are whales asleep out there.'],
    more: [['I could sail. I have got arms.', "But you don't row over someone's face."]], always: [['{Who} still owes me for the ferry.', 'Good. Then {she} has to come back.']], gone: { first: ['rigging'], second: ['sleepers'], more: ['sleepers'] },
    after: { lock: ["There's water in the canal again.", 'I went round twice, to show off.'], scales: ['Ounce wants to weigh my boat.', "With me in it. We're not speaking."], sleepers: ["They're awake! One of them waved.", 'My hat is somewhere in the harbour.'], all: ["I'll row you anywhere, for nothing.", 'Well. For a bun.'],
      market: ["Finch's flag is down. Good.", "Ounce's still flies, behind the market."], pier: ["Ounce's flag is down. Good.", "Finch's still flies, on the long pier."], both: ['No flags up tonight. Everyone is in.', 'Everyone but {who}.'] },
    odd: { on: 'stay', until: 'sleepers', say: ['Listen. That one hums in its sleep.', 'So did my mum.'] } },
  quill: { name: 'Quill', wants: 'to have something to bring to somebody',
    first: ['I had ten letters. Then I had wind.', 'Now I have a very light bag.'],
    second: ['Letters always land on roofs.', 'I never read them. Number four made me cry.'],
    more: [["Ounce's flag is up, behind the market.", "No post for her. She's busy sitting."]], always: [["I'm keeping three parcels for {who}.", "One is socks. She'll want those."]], gone: { first: ['letters10'], second: ['letters10'], more: ['scales'] },
    after: { letters1: ["You found one! It's hardly chewed.", 'Now I can look at people again.'], letters5: ['Five! My bag is getting heavy.', "I'd forgotten how nice that is."], letters10: ["That's all ten. I've got no post left.", 'Would you write me one?'], scales: ['The basket goes right up to the gardens.', 'My knees say thank you.'], all: ["Everyone's writing again.", "It's mostly recipes and complaints."] },
    odd: { on: 'stay', until: 'letters10', say: ["There's one with no name on it.", "I've carried it for years. Maybe it's me."] } },
  nod: { name: 'Nod', wants: 'to feel the tower ring once more',
    first: ["No need to shout. I'm deaf.", "Ring, and I'll put my hand on it."],
    second: ["That's {who}'s bell. A bit flat.", 'Leave it. {She} likes it flat.'],
    more: [['The tower is too quiet.', 'My feet are bored.']], gone: { more: ['clock', 'song'] },
    after: { clock: ['The clock is striking again.', 'I can feel it here, in my elbow.'], song: ['That was the evening song.', '{Who} gets the end wrong, too.'], all: MISSED.night || ["It's a loud town again.", 'My feet are very happy.'] },
    odd: { on: 'stay', say: ['I still remember one sound.', 'My name, shouted. It was dinner time.'] } },
  // home from the Rigging, at his sister's table. Only there once 'rigging' is done
  finch: { name: 'Finch', wants: 'to be shouted at by his sister, then he is home',
    first: ["I've been up a mast for ages.", 'Does the ground always stay this still?'],
    second: ["She hasn't shouted at me once.", "I'm getting worried."],
    more: [], always: [['I still duck when a bell rings.', "Up there, that's when the beam comes."]],
    after: { spoons5: ["She's got all her spoons back.", "I'll have to take the ladle."], clock: ["The clock's going. I'm late for dinner.", "I've missed being late for dinner."], all: ['Bru said good morning to the crab.', 'Out loud! I dropped my bun.'], lamp: ["That's my lamp out there. It's lit.", 'I put it out. I always put it out.'], scarf: ['Far out, it blinked. Twice.', 'We all saw it. Then Bru passed the bread.'] },
    odd: { on: 'stay', say: ['It was lovely up there, you know.', "That's what I'm not telling her."] } },
  // home from the Scales, the weigher of the market. Only there once 'scales' is done
  ounce: { name: 'Ounce', wants: 'somebody to ask what she weighs',
    first: ["I weigh one bell. I've written it down.", "Nobody asked, so I'm telling everyone."],
    second: ['This is a stool.', "There's nothing on the other end. I checked."],
    more: [], always: [['I weighed {who} once, in that bell.', '{She} said it was all bell.']],
    after: { sleepers: ['I tried to weigh a whale.', "We agreed on 'a lot'."], all: ["I've checked my list. Everyone's back.", 'Everyone but {who}.'] },
    odd: { on: 'stay', say: ['You look heavy today.', 'Not on the scales. The other way.'] } },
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

// Ounce on the evening she comes home (Pip's scene): sees = beside him, the basket goes up without anybody; top = up there, in it, stiff, and then she notices. After that she sits on her stool, talk('ounce', ...)
export const WEIGHED = { sees: ["That pan's going up.", "Who's holding it?"], top: ["Nobody's holding it!", "I'm just having a ride."] };

// behind a door, as long as no level stands there: the honest sentence. One for all five, or { rigging: '...', ... }
export const BEYOND = "There's no level here yet. Go back: the town thinks you've done it.";

// before a door that is shut (event 'town:shut' { id }): one sentence, and it says when. open = plan.DOORS[..].open
export const shut = (id, open) => ({ clock: 'Odd', sleepers: 'Marl' }[id] || 'Nod') + ' says: not till ' + ['one is', 'one is', 'two are', 'three are', 'four are'][open] + ' home.';

// two of them to each other, when he is near enough to hear and has not come to either: [who, sentence]. Not a word of it is for him
export const BETWEEN = [
  { at: ['bru', 'hermit'], say: [['hermit', 'Good morning.'], ['bru', 'Did somebody hear a crab?'], ['hermit', 'No.']], until: 'all' },
  { at: ['odd', 'pim'], say: [['pim', 'What time is it?'], ['odd', 'Ten past eight.'], ['pim', 'You said that yesterday!']], until: 'clock' },
  { at: ['bru', 'finch'], say: [['bru', "You're thin."], ['finch', 'I had five spoons and no soup.'], ['bru', 'Sit.']] },
  { at: ['quill', 'nod'], say: [['quill', 'Morning, Nod!'], ['nod', "You've got new boots."], ['quill', 'How does he DO that?']] },
];

// ---- ten letters, one line each. Three of them answer each other, nobody says so
const HER = '{name}';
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
  { n: 10, from: HER, to: 'Tolly', text: "If it ever gets too quiet, ring. I'll hear you." },
];

// ---- how it is asked: talk('bru', stateOf(G), 'come'). Everything below is machinery
export { DOORS } from './state.js'; import { DOORS } from './state.js';
// what state.js (Pip) knows, in the shape talk() reads. What they have said already lies in the save beside it. Letters are found as kind 'letter', spoons as kind 'spoon', the evening song as id 'song'. Spoons only count once Finch is home, and stand first, so that he is the greater news
export function stateOf(G) { const T = G.town, D = G.save.data.town ??= {}, n = T.count('letter'); return { done: [...(T.done('rigging') ? ['spoons' + Math.min(5, T.count('spoon'))] : []), ...DOORS.filter(T.done), ...[1, 5, 10].filter(k => n >= k).map(k => 'letters' + k), ...['song', 'lamp', 'scarf'].filter(T.found)], heard: D.heard ??= {}, turn: D.turn ??= {} }; }
const up = s => s[0].toUpperCase() + s.slice(1);
// puts the missing one into a sentence; null if the sentence needs her and there is nobody
export function fill(s) { if (!/\{(who|name|she|her)\}/i.test(s)) return s; if (!MISSED.who) return null; return s.replace(/\{(\w+)\}/g, (_, k) => k[0] === k[0].toUpperCase() ? up(MISSED[k.toLowerCase()]) : MISSED[k]); }
const both = l => { const r = l?.map(fill); return r && !r.includes(null) ? r : null; };
// the letters as they are shown. A letter from or to her without her is left out
export const letters = () => LETTERS.map(l => ({ ...l, from: fill(l.from), to: fill(l.to), text: fill(l.text) })).filter(l => l.from && l.to && l.text);
// talk('bru', state, how) -> { key, say: [a, b] }     state = { done: ['rigging', 'song', 'letters5', ...], heard: { bru: ['first', ...] } }   plain data, goes into the save as it is, and is written on here
//   how = 'come' (he has just walked up), 'stay', 'above'. For 'stay' and 'above' it is null when there is nothing odd to say: then nothing happens
export function talk(id, state, how = 'come') {
  const P = PEOPLE[id]; if (!P) return null; const done = new Set(state.done || []), H = (state.heard ||= {})[id] ||= []; if (DOORS.every(d => done.has(d))) done.add('all');
  const now = [done.has('rigging') && !done.has('scales') && 'market', done.has('scales') && !done.has('rigging') && 'pier', done.has('rigging') && done.has('scales') && !done.has('all') && 'both'].filter(Boolean); for (const k of now) done.add(k);
  if (done.has('scarf')) done.delete('lamp'); const gone = k => P.gone?.[k]?.some(d => done.has(d)), say = (key, l) => { l = both(l); if (!H.includes(key)) H.push(key); return l && { key, say: l }; };
  if (how !== 'come') { const o = P.odd; return o.on === how && H.includes('first') && !H.includes('odd') && !done.has(o.until) ? say('odd', o.say) : null; }
  if (!H.includes('first')) { H.push('first'); if (!gone('first')) return say('first', P.first); }
  // what has changed goes before everything else, the newest first, 'all' last of all. Five letters found: 'the first one' is no news any more
  const order = [...(state.done || []), ...now, 'all'], news = Object.keys(P.after).filter(k => done.has(k) && !H.includes(k)).sort((a, b) => (a === 'all') - (b === 'all') || order.lastIndexOf(b) - order.lastIndexOf(a));
  for (const k of news) { if (H.includes(k)) continue; const c = k.match(/^(letters|spoons)(\d+)$/); if (c) for (const o in P.after) if (o.startsWith(c[1]) && +o.slice(c[1].length) < +c[2] && !H.includes(o)) H.push(o); const r = say(k, P.after[k]); if (r) return r; }
  if (!H.includes('second')) { H.push('second'); const r = gone('second') ? null : say('second', P.second); if (r) return r; }
  // after that in turns: whatever is still true
  const told = Object.keys(P.after).filter(k => done.has(k) && both(P.after[k])).slice(-1).map(k => P.after[k]), pool = [gone('second') ? null : P.second, ...(gone('more') ? [] : P.more), ...(P.calm && !gone('calm') ? P.calm : []), ...(P.always || []), P.later && gone('second') ? P.later : told[0]].map(both).filter(Boolean);
  const T = state.turn ||= {}, n = T[id] = ((T[id] ?? 0) + 1) % (pool.length || 1); return { key: 'more' + n, say: pool[n] || both(P.first) };
}
