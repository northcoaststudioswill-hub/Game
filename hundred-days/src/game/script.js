/**
 * The campaign as data: chapters, played days, scenes, the letters under the door, what happened to
 * people while the days went by, and the endings. campaign.js runs it.
 *
 * A beat   { id, day, main, eve, who, spot, hours, goal, label, scene, after, when, until, test, miss }
 *   who      whose conversation it is (a cast key, or a function of S); they wait at `spot` meanwhile
 *   place    instead of who: a spot in the world with a prompt
 *   test     instead of a scene: done when this is true
 *   after    beats that must be finished (or missed) first
 *   until    the last day it can still be done; by default, the day before the next played day
 *   goal     what to do and where. The hour it opens or closes is added when it matters (campaign.js
 *            goalOf), unless the words already say it (`timed`)
 *   soon     what is said of it to someone deciding whether to wait for `hours` to begin
 *   miss     what becomes true if it never was
 *   spots    'gauge', 'mender:1' … are places on the plaza (campaign.js spot); 'slack:n' and 'ward:n' are indoors (rooms/)
 * A scene is a list of nodes
 *   'text' or [speaker, 'text', button]   someone speaks (the default speaker is `who`)
 *   ['-', 'text', button]                 narration
 *   { choose: [[label, reply nodes, flags, effects], ...] }
 *   (S, C) => node(s)                     decided when it is reached
 */
import { LOW_BEATS, LOW_COUNCIL, LOW_LETTERS, LOW_NEWS_DAYS, LOW_NIGHT, lowEnding } from './quarter/story.js';
import { LOW_CAST } from './quarter/people.js';
import { AFTER_COUNCIL, SIDE_BEATS, SIDE_EFFECTS, SIDE_NEWS, SIDE_NIGHT, VOTES, nightOf, sideEnding, sideLetter } from './sides/index.js';

export const CHAPTERS = [
  { n: 1, from: 1, name: 'The Last Parcel', goal: 'Find out what a courier is for, with a hundred days left.' },
  { n: 2, from: 6, name: 'Small Repairs', goal: 'Mend what can be mended: the Mender’s stores, the lamps, an old machine.' },
  { n: 3, from: 22, name: 'Whose Side', goal: 'There isn’t enough wind. Decide who it goes to, and who you stand with.' },
  { n: 4, from: 40, name: 'Halfway', goal: 'Learn why the Heartwell is running down.' },
  { n: 5, from: 54, name: 'The Long Quiet', goal: 'Get enough hands on the winder, while there are hands.' },
  { n: 6, from: 86, name: 'Last Post', goal: 'Carry what people still have to say.' },
];
export const chapterOf = (day) => CHAPTERS.filter((c) => day >= c.from).pop();

/** The days worth playing. The rest can be lived one at a time, or allowed to go by. */
export const DAYS = {
  1: { dawn: '' }, // (from the second life on: loop/words.js)
  2: { next: 'the queue', dawn: 'There’s a notice on the board: the stools open at six, first come, first wound. It’s ten to six. There are forty people in the queue, all pretending to have been passing.' },
  6: { next: 'a note from the Mender', dawn: 'A note under the door, in careful round letters. “Fen says do you know anyone with oil. Fen doesn’t say please when Fen’s busy. Please. Quill Dunmore.”<br><br>And you are being followed. Whoever it is has been behind you since Tuesday, and isn’t very good at it.' },
  10: { next: 'the first winding', dawn: 'The tenth day. The first winding since the needle dropped. Nobody has said anything about it, but everyone has got their good coat out.' },
  14: { next: 'a hard frost', dawn: (S) => `Frost on the inside of the window. The Heartwell used to keep that off.<br><br>There’s nobody on the crates by the north street this morning. There’s always somebody on the crates.${S.bridge === 'down' ? '' : '<br><br>There’s a light on your ceiling, though. It goes on, and off, and on. Somebody a long way off has got hold of the sun and is pointing it at you, from the end of the west street, over the canal.'}` },
  22: { next: 'the order', dawn: 'The Watch read out an order at six. From today it’s one share each at the stools, and no more. On the thirtieth the council will settle whose share comes first.<br><br>All across the plaza, people stop talking just before you get there. Three of them have asked for a word.' },
  30: { next: 'the council', dawn: 'The thirtieth. The winding is at noon. The council sits at one, and there’s a chair with your name on it. It’s spelled wrong.' },
  40: { next: 'what it costs', dawn: (S) => `${{ list: 'The List has been up for ten days. People read it the way you’d press a bruise. This morning there are ropes across three of the streets, and a sentry at each, and all of it’s been painted.', shares: 'Ten days of equal shares. In the mornings everyone looks well. By mid-afternoon you can tell who’s old, and who’s small. This morning there are a good many houses without a door on. They’ve made a table out of them.', need: 'Ten days with Fen’s hand on the tap. You’ve never seen so many people limping. Some of them change legs. This morning there’s a thing like a gallows for giants, standing over the Heartwell. It’s to get the lid off.' }[S.policy || 'list']}<br><br>There’s a letter from Hollis Quarry, too, written up the margins. The gist is COME AT ONCE.` },
  50: { next: 'Lantern Night', dawn: 'Halfway. Somebody has been up all night stringing paper lanterns along the shopfronts, and they aren’t straight, and nobody will hear a word against them.<br><br>Kesh Dunmore said the fiftieth, for the parcel. It’s the fiftieth.' },
  60: { next: 'something that won’t wait', dawn: (S) => (S.truth === 'hushed' ? 'There’s hammering from the north side of the Heartwell, early, with long gaps in it. It’s the sound of a man hoping not to be asked.' : 'There’s hammering from the north side of the Heartwell. It started before light. By the time you have your boots on, somebody has taken him a chair, and somebody else a lamp.') + '<br><br>Winding at noon. You can hear the gaps between the ticks now, if you’re not careful.' },
  70: { next: 'a bad morning', dawn: (S, C) => (S.lost ? `${C.name(S.lost)} didn’t wake this morning. The Watch went round at six, and again at seven, and then they sent for you.` : 'Someone’s hammering on your door. It’s Quill Dunmore, in slippers, with a key too big for one hand.') },
  80: { next: 'trouble at the stools', dawn: (S, C) => `${C.turned ? 'The needle went up on the winder, and everyone cheered, and since then they’ve had to watch it come down a second time.<br><br>' : ''}Somebody has written across the notice board, over all the other notices, in very neat capitals: WHO IS IT FOR.<br><br>Winding at noon. You’re wanted at the stools by dusk.` },
  90: { next: 'the last collection', dawn: (S, C) => `You write the notice yourself, and pin it up yourself.<br><br><b>THE COMMONS POST. LAST COLLECTION. NO STAMPS REQUIRED. EVERYTHING WILL ARRIVE.</b><br><br>By the time you’ve put the hammer away there are people standing behind you, not quite in a queue.<br><br>${C.turned ? 'It was going to be the last winding there’d ever be. Now it’s only the last one anybody had planned for.' : 'It’s the ninetieth day, and the last winding there’ll be.'} Noon, as ever.` },
  96: { next: 'the last word on it', dawn: 'It’s a beautiful day. Everyone seems slightly offended by it.' },
  100: { next: 'the hundredth day', dawn: '' },
};
export const CAMPAIGN_DAYS = Object.keys(DAYS).map(Number);

export const COLD_OPEN = ['The Commons Post', 'Day 1 · seven in the morning', 'The Post closed last night, for good. There was one parcel left, at the back of the top shelf.<br><br>It says <b>Kesh Dunmore, at the Heartwell</b>, and across it, in red: <b>HELD. INSUFFICIENT POSTAGE.</b> The stamp is forty-one years old.<br><br>You’re Ilse Varrow. You’ve never lost a letter, and you’re not going to start with somebody else’s.', 'One more, then'];
export const NEEDLE = ['The needle', 'The first day', 'The needle on the Heartwell has sat at FULL since before you were born.<br><br>It drops. It goes past a thousand, past five hundred, without a sound, and stops with a click that you feel in your teeth. The dial is marked in days. Nobody had ever needed to know that.<br><br><b>One hundred.</b>', 'Look round'];

const three = (S) => S.policy || 'list';

export const BEATS = [
  /* ------------------------------------------------------------ I. The Last Parcel */
  {
    id: 'parcel', day: 1, main: true, until: 3, missToast: 'The needle on the Heartwell has dropped to a hundred. You heard about it from three people before you’d got your boots on. There’s still a parcel on your shelf.', who: 'kesh', spot: 'gauge', hours: [6, 20], label: 'Parcel for Kesh Dunmore?',
    short: 'Take the parcel to Kesh', goal: 'Take the last parcel to Kesh Dunmore, at the Heartwell in the middle of the plaza.',
    scene: [
      { do: 'give' },
      ['kesh', 'For me? Nobody sends me anything. Forty-one years late! How much was owing on it?', 'A ha’penny.'],
      ['kesh', 'A ha’penny. …I know this writing. No, I’ll not open it this minute. It’s been right for a very long time, that letter, and it can stay right until —', 'Until?'],
      ['-', 'Behind you, the Heartwell misses a beat.', 'Turn round'],
      { do: 'needle' },
    ],
  },
  {
    id: 'keep', day: 1, main: true, until: 3, when: (S) => !S.missed?.parcel, after: ['parcel'], who: 'kesh', spot: 'gauge', hours: [6, 20], label: 'What happens now?',
    short: 'Ask Kesh what happens now', goal: 'Ask Kesh Dunmore what happens now.',
    scene: [
      ['kesh', 'Fourteen seconds to the turn. It’s been slow for years. I told myself it was me.', 'Who are those people, by Quill?'],
      ['kesh', 'What people? …Oh. They’ve no colour. That’s OUT there, that is, that’s on the hills. It’s never been let in.'],
      (S, C) => (C.life > 1 ? { choose: [
        ['Draw the key.', [['kesh', 'Here, take my — where’s my stick? That’s my stick! It was by my chair!', 'You gave it to me. A while ago.'], ['kesh', 'Did I? When?', 'Today.'], ['-', 'Kesh looks at you the way you’d look at a clock that had just struck thirteen: not cross, only counting back.']], { keshTold: 'some' }, { trust: { kesh: 2 }, uncanny: 1 }],
        ['Draw the key, and say nothing.', [['kesh', 'Here, take my stick. …Where’s my stick? At my age one does start to wonder. GO ON, then!']], { keshTold: 'no' }, {}],
      ] } : null),
      (S, C) => (C.life > 1 ? null : ['kesh', 'Here. Take my stick.', 'It’s four foot of iron.']),
      (S, C) => (C.life > 1 ? null : ['kesh', 'It’s Anselm’s post-key. The Post used to wind the corner clocks with it. It’s got an edge on it, there. He said that was for string. Go ON!', 'Run']),
      { do: 'arm' }, { do: 'go' },
    ],
    missDo: 'arm',
  },
  {
    id: 'first', day: 1, main: true, only: true, after: ['keep'], skip: (S, C) => !C.G.action.enabled || C.G.day > 1, test: (S, C) => !C.G.action.strays || !!C.G.action.strays.S.first,
    short: 'Keep it off Quill', goal: 'Get to Quill before they do.', pos: (S, C) => C.G.action.strays?.cur?.pos || C.c('quill')?.pos,
  },
  {
    id: 'count', day: 1, main: true, teach: true, until: 3, after: ['keep'], who: 'quill', spot: 'gauge', hours: [6, 19.5], label: 'Are you all right?', when: (S, C) => !!S.done.first || !!S.missed?.first || C.G.day > 1,
    short: 'See to Quill', goal: 'See if Quill Dunmore’s all right. They’re by the gauge, on the south side of the Heartwell.',
    scene: [
      ['quill', 'I was only counting. It says a hundred. I’ve looked four times and it keeps on saying it. And then there was a QUEUE.', 'It’s gone now.'],
      ['quill', 'Everybody’s being very calm at me. Are you being calm at me?'],
      { choose: [
        ['I’m being calm at myself.', [['quill', 'Oh. Is it working?', 'Not very.']], { count: 'honest' }, { trust: { quill: 1 } }],
        ['It’ll be all right.', [['quill', 'That’s the voice. That’s the one everybody’s doing.']], { count: 'voice' }],
        ['A hundred’s a lot, if you say them one at a time.', [['-', 'Quill tries it, under their breath. You get as far as eleven together.', '…'], ['quill', '…It is, actually.']], { count: 'said' }, { trust: { quill: 1 } }],
      ] },
      ['quill', 'You’ve still got the bag on. There’s people who’ve been holding envelopes since breakfast, and looking at their shoes. You could ask them. I would, if I’d got a bag.'],
      { do: 'gauge' },
    ],
  },
  {
    id: 'round', day: 1, main: true, until: 3, after: ['count'],
    short: (S, C) => (C.G.courier.carrying().length ? 'Hand over your first parcel' : 'Find someone with something to send'), goal: (S, C) => (C.G.courier.carrying().length ? 'Hand over your first parcel. Follow the arrow.' : 'Find someone with an envelope over their head, and take what they’re sending.'),
    pos: (S, C) => C.parcelPos(), test: (S, C) => C.G.courier.delivered > 0,
    done: 'One parcel. It’s a start.',
  },
  {
    id: 'blown', day: 1, main: true, teach: true, after: ['round'], skip: (S, C) => !C.G.action.enabled || C.G.day > 1 || C.G.hour > 18 || !C.G.action.blown?.next,
    short: 'Fetch the letter off the wall', goal: 'There’s a letter caught on the front of The Slack Spring, over the door. Run at the wall and jump, and keep pushing.',
    pos: (S, C) => C.G.action.blown?.next?.pos, test: (S, C) => !C.G.action.blown || !!C.G.action.blown.S.first,
  },
  {
    id: 'steps', day: 1, main: true, knock: true, after: ['blown'], who: 'rosamund', spot: 'home', hours: [17.5, 23], label: 'Are you looking for someone?', soon: 'the night watch comes round',
    short: 'Go home. Someone’s trying the doors', goal: 'It’s getting dark. Somebody’s going along Rookery Row, trying all the door handles. Go home, and see who.',
    scene: [
      ['rosamund', 'Only the handles. It’s what I do. Nine years, and tonight’s the first night they’ve all been unlocked.', 'All of them?'],
      ['rosamund', 'All the way from the tavern. And the curtains open. I think they’d like somebody to look in. …Yours was locked.'],
      { choose: [
        ['Force of habit.', [['rosamund', 'It’s a good habit. I’ll still try it, if you don’t mind. Going past.']], { door: 'locked' }, { trust: { rosamund: 1 } }],
        ['I’ll leave it open.', [['rosamund', 'Then there’s one I needn’t try. …I’ll try it anyway.']], { door: 'open' }, { trust: { rosamund: 1 } }],
      ] },
      ['-', 'They go off along the east street. You can hear the handles, one after another, all the way down.', 'Listen'],
    ],
  },
  { id: 'table', day: 2, main: true, teach: true, only: true, over: 12, short: 'Look in the sack at home', goal: 'There’s a flour sack on your step, with POST chalked on it. See what’s in it, at the sorting table by your door.', pos: (S, C) => C.G.rooms.home.deskAt, test: (S, C) => !!C.G.courier.told.table },
  {
    id: 'queue', day: 2, main: true, who: 'vesna', spot: 'stools', hours: [6, 18], label: 'Trouble, Sergeant?',
    short: 'Help Vesna with the queue', goal: 'Vesna Hask of the Watch can’t settle the queue, at the stools round the Heartwell. Lend a hand.',
    scene: [
      ['vesna', 'Post. Good. You’re neutral. Those two got here at the same moment. I know they did, I was watching. They’ve each said “after you” four times and it’s getting ugly.', 'What do they want?'],
      ['vesna', 'The last stool. One’s got a stick, one’s got a shift to start. Go on. You settle it, they’ll both be cross with me otherwise.'],
      (S, C) => ({ choose: [
        ['Toss a coin.', [['vesna', 'Toss a… all right. …It worked. I’m writing that down. I’m not writing down that it was a coin.']], { queue: 'coin' }],
        ['Half a turn each.', [['vesna', 'Half each. They’re both cross. I suppose that’s how you know it’s fair.']], { queue: 'half' }, { trust: { vesna: 1 } }],
        ['Which of them is worse off?', [['vesna', 'The one with the stick. …I’d have asked who was first. I’ll remember that you didn’t.']], { queue: 'need' }, { trust: { vesna: 1 } }],
        ...(C.life > 1 ? [['Give the stick a chair, and the shift a note for the foreman.', [['-', 'It takes four seconds. They both go away pleased. It’s taken you some time to arrive at.', '…'], ['vesna', 'How did you know about the foreman? He never said a foreman. …Never mind. I’m writing that down. I’m going to write it down twice.']], { queue: 'known' }, { trust: { vesna: 2 }, uncanny: 1 }]] : []),
      ] }),
      ['vesna', 'Here’s my real trouble. Eight stools, and the keepers have gone home to sit with their families. That crank on the east side feeds the stools. Somebody’s got to turn it.', 'Is it hard?'],
      ['vesna', 'It’s all in the timing. You’ll get the hang of it or you’ll get a blister.'],
    ],
  },
  { id: 'crank', day: 2, main: true, teach: true, after: ['queue'], place: 'crank', short: 'Take a turn at the crank', goal: 'Take a shift at the public crank, on the east side of the Heartwell.', test: (S, C) => !C.G.action.enabled || C.G.action.rhythm.shifts > 0, done: 'Forty people go home ticking. Nobody thanks you. One of them nods.' },
  {
    id: 'king', day: 2, eve: true, until: 5, after: ['crank'], who: 'dmitri', spot: 'benches', hours: [6.5, 17.5], label: 'Have you lost something?',
    short: 'See what Dmitri has lost', goal: 'Dmitri Lattimer is looking under a bench, by the Heartwell.',
    scene: [
      ['dmitri', 'My king. Two black draughts, one on top of the other. I’ve got Kesh beaten in four moves, and the king’s gone for a walk.', 'Where did you last see it?'],
      ['dmitri', 'Kesh was looking at it. Then Kesh was looking at the sky. …I’m not saying anything. I’m only ninety. Would you ask? People can’t lie to a uniform.', 'I haven’t got a uniform.'],
      ['dmitri', 'You’ve got a bag. It’s the same thing, with a strap.'],
    ],
  },
  {
    id: 'king2', day: 2, eve: true, until: 5, after: ['king'], when: (S) => !S.missed?.king, who: 'kesh', spot: 'gauge', hours: [6.5, 19], label: 'Would you turn out your pockets?',
    short: 'Ask Kesh about the missing king', goal: 'Ask Kesh Dunmore about the missing king. They’re at the gauge.',
    scene: [
      ['kesh', 'I beg your pardon?', 'Dmitri’s short of a king.'],
      ['kesh', 'How careless of Dmitri.', 'Wait'],
      ['-', 'You wait. It’s most of what couriers do. After a while Kesh looks down at their left pocket, as if somebody else had put it there.', 'Hold out your hand'],
      ['kesh', 'I’ve been losing to Dmitri Lattimer for sixty years. I thought, not this week. …I’d have given it back. On the ninety-ninth.'],
      { choose: [
        ['I’ll say it was under the bench.', [['kesh', 'You’d perjure yourself, for a draught? Anselm would be ashamed. …Thank you.']], { king: 'bench' }, { trust: { kesh: 1 } }],
        ['I’ll say where it was.', [['kesh', 'Good. Dmitri will be unbearable. It’ll do them the world of good.']], { king: 'pocket' }, { trust: { dmitri: 1 } }],
        ['Give it to me tomorrow. I’m slow.', [['kesh', 'By tomorrow I’ll have found a way out of it. …I’ll have found something.']], { king: 'slow' }, { trust: { kesh: 1 } }],
      ] },
    ],
  },
  {
    id: 'spring', day: 2, eve: true, who: 'dmitri', spot: 'slack:0', cast: { perrin: 'slack:1', odile: 'slack:2', brann: 'slack:3' }, hours: [17.5, 22], label: 'Evening, Dmitri', soon: 'The Slack Spring fills up',
    short: 'Join them at The Slack Spring', goal: 'They’re talking about the hundred days in The Slack Spring this evening, at the table by the fire.',
    scene: [
      (S) => (S.king ? ['dmitri', { bench: 'And the king’s back! Under the bench, says the Post, with a perfectly straight face. I looked under the bench. I looked there twice. I’ve never been so fond of anyone.', pocket: 'The king’s back! It was in the left pocket! It’s always the left pocket. I haven’t been this happy since the needle dropped.', slow: 'No king yet. The Post is “looking into it”. I’ve put a cup over the board, so nobody breathes on it.' }[S.king], '…'] : null),
      ['dmitri', 'Here’s the Post! Settle something. I’m running a book on the last day. Perrin’s got a shilling on the ninety-ninth.', 'Why the ninety-ninth?'],
      ['perrin', 'Everything’s always a bit less than it says on the tin, friend. Professional knowledge.', 'And you, Odile?'],
      ['odile', 'I’ve put nothing on it. Who’d pay out?'],
      ['dmitri', 'You see what I’m working with. So. A hundred days. What’s the Post going to do with them?'],
      (S, C) => ({ choose: [
        ['Deliver the letters.', [['dmitri', 'Hark at that. The end of the world, and somebody’ll have to sign for it.']], { vow: 'carry' }],
        ['Find someone who can mend it.', [['brann', 'It was mended once. …That’s all. Drink up.']], { vow: 'mend' }, { trust: { brann: 1 } }],
        ['I don’t know yet.', [['dmitri', 'Good. Never trust anyone with a plan in the first week.']], { vow: 'unsure' }, { trust: { dmitri: 1 } }],
        ...(C.life > 1 ? [['Something else, this time.', [['dmitri', 'This time? How many ends of the world have you been to?', '…'], ['-', 'It gets a laugh. It’s a good laugh, and it’s nearly the same length as the last one. You’d forgotten that Ione snorts.']], { vow: 'again' }, { trust: { dmitri: 1, ione: 1 }, uncanny: 1 }]] : []),
      ] }),
    ],
  },
  { id: 'whistle', day: 6, main: true, teach: true, only: true, over: 11, short: 'Take your whistle off its hook', goal: 'There’s a note on this morning’s sack about your whistle. It’s on its hook, by the door of your room.', pos: (S, C) => C.G.rooms.home.hookAt, test: (S, C) => C.G.courier.gains.has('whistle') },
  {
    id: 'tamsin', day: 6, main: true, who: 'tamsin', spot: 'home', hours: [6, 18], label: 'Are you following me?',
    short: 'Talk to whoever’s following you', goal: 'Have a word with whoever’s been following you. They’re outside your door.',
    scene: [
      ['tamsin', 'I wasn’t following you. I was going the same way at the same speed.', 'For two days?'],
      ['tamsin', 'I want a job. I know there isn’t one. I know how many days there are; people keep doing the sum at me. I could take the north side. You hate the north side. You always leave it till last.'],
      { choose: [
        ['Read me this address.', [['tamsin', 'Copperleaf, second door, knock twice, they’re shy. …Is that a yes? That was a yes. I’m going to need a bag.']], { tamsin: 'hired' }, { trust: { tamsin: 3 } }],
        ['Go and enjoy yourself, Tamsin.', [['tamsin', 'Everybody says that. Nobody ever says how.']], { tamsin: 'no' }],
      ] },
    ],
    miss: { tamsin: 'no' },
  },
  {
    id: 'seat', day: 10, main: true, until: 21, after: ['winding10'], who: 'casimir', spot: 'records:0', hours: [6.5, 20], label: 'You wanted a word, my lord?',
    short: 'Talk to the Lord Assessor', goal: 'The Lord Assessor would like a word, outside the Hall of Records.',
    scene: [
      ['casimir', 'Courier. I closed the Post on Monday. On Tuesday I received eleven letters complaining about it. You delivered them.', 'They had stamps on.'],
      ['casimir', 'There’s a difficulty. The Council of Winding sits on the thirtieth, and the Post has a chair. It has had one for two centuries. It’s been empty since your postmaster stopped, and nobody noticed, which tells you something about councils.', 'What does it decide?'],
      ['casimir', 'Who is wound, and who isn’t, and in what order. I had hoped to have thought of a nicer way to put it by the thirtieth.'],
      (S, C) => ({ choose: [
        ['Then I’ll sit in it.', [['casimir', 'I was rather hoping you’d refuse. It would have been simpler. Thank you for not being simple.']], { seat: 'taken' }, { trust: { casimir: 1 }, stand: { watch: 1 } }],
        ['I carry things. I don’t decide them.', [['casimir', 'Yes. I used to say that I only signed them. …The chair will be there. It’s the one with the wobble.']], { seat: 'refused' }],
        ...(C.life > 1 ? [['There’s no nicer way to put it, my lord. You look for one until the hundredth day.', [['casimir', 'I beg your pardon? …I was going to say that I’d keep looking. I hadn’t said it. I’m quite sure that I hadn’t said it.']], { seat: 'taken' }, { trust: { casimir: 1 }, uncanny: 2 }]] : []),
      ] }),
    ],
  },

  {
    id: 'dare', day: 10, eve: true, until: 13, after: ['seat'], who: 'bastien', spot: 'board', hours: [6.5, 18], label: 'You’ve been waiting to ask me something',
    short: 'See what’s keeping Bastien', goal: 'Bastien Rook is at the notice board, by The Slack Spring, tying and untying their boots.',
    scene: [
      ['bastien', 'Is it true a courier can outrun the evening bell? Tamsin says it’s just a saying. I said it’s only a saying if nobody’s checked.', 'Who wants to know?'],
      ['bastien', 'Me. I’m the fastest person on the plaza. I’ve never raced anyone. It’s been pointed out to me that those two things are connected.'],
      { choose: [
        ['To the north street, then.', [['bastien', 'On “go”. I say “go”. I’ve been practising saying it.']], { dare: 'ran' }],
        ['Couriers don’t race.', [['bastien', 'That’s what somebody slow would say. …All right. I’ll just run along next to you one day, and we’ll both know.']], { dare: 'no' }],
      ] },
      (S) => (S.dare === 'ran' ? { do: 'race', to: 2 } : null),
    ],
  },

  /* ------------------------------------------------------------ II. Small Repairs */
  {
    id: 'oil', day: 6, main: true, until: 21, who: 'fen', spot: 'mender', hours: [6, 20], label: 'Quill says you need oil',
    short: 'Ask Fen about the oil', goal: 'Fen Dunmore needs oil. Ask at the Mender’s, on the west side.', skip: (S, C) => C.G.projects.mender.stage > 0,
    scene: [
      ['fen', 'Don’t tread on that. That’s someone’s ankle. Oil, yes. Did Quill say please? They always put please.', 'Who’s it for?'],
      ['fen', 'People are running down. Two, yesterday. They’re not ill, they’re just at the end of a short winding. With oil I’d have them on their feet in ten minutes. Without it I’d be winding them dry, and you don’t want to hear that.', 'Where do I get it?'],
      ['fen', 'The merchants. Three flasks would do me. They’ll each say they haven’t any, and then they’ll look at the shelf.'],
      { do: 'startMender' },
    ],
  },
  { id: 'oil2', day: 6, main: true, until: 21, after: ['oil'], short: (S, C) => { const M = C.G.projects.mender, n = M.carry + M.delivered; return M.carry && n >= 3 ? 'Take the oil to Fen' : `Collect clock oil, ${n} of 3`; }, goal: (S, C) => (C.G.projects.mender.carry && C.G.projects.mender.carry + C.G.projects.mender.delivered >= 3 ? 'Take the clock oil to Fen, at the Mender’s.' : `Ask the three merchants for clock oil: Odile, Perrin and Lunet, at the stalls on the south side (${C.G.projects.mender.carry + C.G.projects.mender.delivered} of 3).`), pos: (S, C) => C.oilPos(), test: (S, C) => C.G.projects.menderOpen, done: 'The Mender’s lamp stays lit all night. It can be seen from your window.', gain: { mend: 1 } },
  { id: 'crate', day: 6, eve: true, until: 21, short: 'Look in the crate at home', goal: 'The Hall of Records has sent you a crate. It’s by the sorting table, in your room. See what’s in it.', pos: (S, C) => C.G.rooms.home.deskAt, test: (S, C) => !!C.G.courier.dead.S.opened },
  {
    id: 'lamps', day: 6, eve: true, who: 'rosamund', spot: 'post', hours: [18.6, 20.4], label: 'You’re short of a lamp or two',
    short: 'Run the lamps for Rosamund', goal: 'Rosamund, of the night watch, is short of a runner. The Watch House, on the north side.', soon: 'the night watch lights the lamps', skip: (S, C) => C.G.action.lamprun.stats.nights > 0,
    scene: [
      ['rosamund', 'Thirty-two lamps, and three of them guttering, and one of me. They’ll take a flame if you catch them before they’re cold. I can’t run. I’ve got the boots for standing.', 'I’ve got the other sort.'],
      ['rosamund', 'I thought you might. It burns down as you go, mind. Each one you light gives you a bit back. People are like that too, I’ve found, but slower.'],
    ],
  },
  { id: 'lamps2', day: 6, eve: true, after: ['lamps'], place: 'post', hours: [18.6, 20.4], short: 'Run the lamps before half past eight', goal: 'Take a flame from Rosamund and run it round the lamps, before half past eight.', timed: true, test: (S, C) => !C.G.action.enabled || C.G.action.lamprun.stats.nights > 0 },
  { id: 'winding10', day: 10, main: true, only: true, place: 'heart', hours: [11.7, 12.6], fetch: { who: 'quill', at: 11.2, again: 12.12, hour: 11.9, to: 'heart:2', line: 'There you are! It’s the winding. It’s the first one since the needle, and everyone’s going, and you’re not there. I’ve been to your door. I’ve been to your door twice.', yes: 'Go with Quill, to the Heartwell', no: 'You go on. I’ll follow' }, timed: true, soon: 'the winding', short: (S, C) => (C.G.hour < 11.65 ? 'Be at the winding by noon' : 'Stand with them for the winding'), goal: (S, C) => (C.G.hour < 11.65 ? 'The winding is at noon, at the Heartwell. The morning is yours.' : 'Stand with the others at the Heartwell for the winding.'), test: (S, C) => C.atWinding(), over: 12.6, done: 'The keepers heave. From a bench, quietly, Kesh calls the time. The whole crew pretends not to be following.' },
  {
    id: 'brann', day: 10, main: true, until: 39, after: ['winding10'], who: 'brann', spot: 'north', hours: [12.5, 21], label: 'You didn’t go in with the others',
    short: 'Ask Brann what he’s looking at', goal: (S, C) => (C.G.day === 10 ? 'Brann stayed behind when the others left, on the north side of the Heartwell. See what he’s looking at.' : 'Ask Brann what he was looking at. He’s on the north side of the Heartwell, in the afternoons.'), skip: (S, C) => C.G.quest.stage > 0,
    scene: [
      ['brann', 'Don’t lean on that. …You watched it, did you? The winding. What did you see?'],
      { choose: [
        ['People standing close together.', [['brann', 'Aye. It’s good for that.']], { saw: 'people' }],
        ['The needle didn’t move.', [['brann', '…No. It didn’t, did it.']], { saw: 'needle' }, { trust: { brann: 1 } }],
      ] },
      ['brann', 'There was another winder, before my time. Just about. On this side. Eight handles. The whole plaza turned it and Kesh called the time. They took it out when the third ring went in. Safer, they said.', 'Could you build it again?'],
      ['brann', 'I’ve got the shape of it in my head. I’d want spring steel, the big gaskets, the old drawings, and a proper winding key. There’s people who have them. They’ll not say so to me. I owe half of them a spanner.', 'They might say so to me.'],
      ['brann', 'They might. You’ve a face like a receipt.'],
      { do: 'startWinder' },
    ],
  },
  { id: 'fall', day: 14, main: true, only: true, stage: { corra: 'crates' }, short: (S, C) => (S.fell === 14 ? 'Wind Corra before the cart comes' : 'Look for Corra by the crates'), goal: (S, C) => (S.fell === 14 ? 'Corra has run down. Hold their key and wind them, before the Watch’s cart comes.' : 'Nobody has seen Corra Brindle this morning. Look by the crates, where the north street begins.'), pos: (S, C) => C.c('corra').pos, test: (S, C) => C.corraSettled(), skip: (S) => !!S.corra, miss: { corra: 'cart' } },
  {
    id: 'corra', day: 14, main: true, after: ['fall'], when: (S) => S.corra === 'you', who: 'corra', spot: 'crates', hours: [6, 22], label: 'Are you all right?',
    short: 'See how Corra is', goal: 'See how Corra is. They’re back on the crates, by the north street.',
    scene: [
      ['corra', 'Don’t. Don’t say anything nice.', 'You’d run down.'],
      ['corra', 'I do it every day. Round about noon. I just usually do it sitting, so it looks like a nap. It was early today. That’s the frost.', 'Every day?'],
      ['corra', 'Six years. You find a corner and you wait for someone to trip on you. You lot’ll get used to it. …When it’s someone in a good hat, have a look how fast they come.'],
      { choose: [
        ['I’ll come by at noon tomorrow.', [['corra', 'What for? …Suit yourself. I might not be in.']], { noon: 'yes' }, { trust: { corra: 2 } }],
        ['You should let Fen look at you.', [['corra', 'Fen’s got a queue. I’ve got a crate. …I’ll think about it.']], {}, { trust: { corra: 1 } }],
      ] },
    ],
  },
  {
    id: 'cart', day: 14, main: true, after: ['fall'], when: (S) => S.corra === 'cart', who: 'vesna', spot: 'watch', hours: [6, 22], label: 'Is Corra here?',
    short: 'Ask the Watch about Corra', goal: 'The Watch’s cart has taken Corra. Ask at the Watch House, on the north side.',
    scene: [
      ['vesna', 'Inside, by the stove. Warmest room in the city. Everyone assumes it’s a cell.', 'Will they be all right?'],
      ['vesna', 'This time. I’ve one cart, and two people to pull it, and there were fourteen yesterday. By the seventieth… I won’t give you the number. Ulric has it. They looked quite ill, telling me.'],
      ['vesna', 'I’d take it as a kindness if you were quicker than us, courier. I don’t say that to be modest. It’s a horrible cart.'],
    ],
  },
  {
    id: 'envelope', day: 14, eve: true, until: 29, who: 'lunet', spot: 'home', hours: [6, 18], label: 'Were you waiting for me?',
    short: 'See what Lunet wants', goal: 'See what Lunet Sallow wants. They’re outside your door.',
    scene: [
      ['lunet', 'It’s a letter. It’s for Rosamund. On nights. We share a wall. I could shout it, that isn’t the point. Don’t shake it.', 'It weighs nothing at all.'],
      ['lunet', 'Well, it’s sealed. It’s all in there. Just give it to them, would you? They’re up by half past three. I’ll be… hemming. Somewhere.'],
      { set: { envelope: 'held' } },
    ],
  },
  {
    id: 'envelope2', day: 14, eve: true, until: 29, after: ['envelope'], when: (S) => S.envelope === 'held', who: 'rosamund', spot: 'slack:6', hours: [15.5, 20.5], label: 'A letter. From next door', soon: 'Rosamund gets up',
    short: 'Take Lunet’s letter to Rosamund', goal: 'Take Lunet’s letter to Rosamund. They work nights: find them at the bar in The Slack Spring, once they’re up.',
    scene: [
      { do: 'give' },
      ['rosamund', 'From Lunet? My Lunet?', 'Your Lunet.'],
      ['-', 'Rosamund opens it. Looks inside. Turns it upside down and gives it a shake. Nothing falls out.', 'Wait'],
      ['rosamund', 'There’s nothing in it.'],
      { choose: [
        ['They didn’t know how to start.', [['rosamund', 'No. They never did. I always had to start everything. …I suppose I’d better start this, then.']], { sallow: 'made' }, { trust: { rosamund: 2, lunet: 2 } }],
        ['It’s an envelope. It’s somewhere to put something.', [['rosamund', 'You’ve been a courier too long. …It is, though, isn’t it? There’s room in it. Have you got a pencil?']], { sallow: 'made' }, { trust: { rosamund: 2, lunet: 2 } }],
        ['I only carry them.', [['rosamund', 'Yes. Well. Thank you for bringing it all this way.']], { sallow: 'cold' }],
      ] },
    ],
    miss: { sallow: 'cold' },
  },

  /* ------------------------------------------------------------ III. Fair Shares */
  {
    id: 'shadow', day: 14, eve: true, until: 21, who: 'ulric', spot: 'records:2', hours: [17.5, 21.4], label: 'Where do eighteen parts go?', when: (S, C) => C.G.action.enabled && !C.c('ulric').stopped && !C.c('penwick').stopped,
    short: 'Ask Ulric about the casks', goal: 'Ulric Voss has noticed some casks, and would rather not be the one who noticed. The Hall of Records.',
    scene: [
      ['ulric', 'I couldn’t say. What I can say is that Auberon Penwick buys oil by the cask, for one pair of knees, and fetches it home after dark by the longest way there is.', 'You want him followed.'],
      ['ulric', 'I want nothing of the kind. I’m an assessor. I observed, aloud, near a courier, that people who are afraid of being followed never look up.'],
      { do: 'high', id: 'shadow' },
    ],
  },
  {
    id: 'grating', day: 22, main: true, until: 29, place: 'copperleaf', hours: [6, 21], label: 'Listen at the cellar grating', short: 'Listen under Copperleaf', goal: 'Ulric’s map: something is drawing wind under Copperleaf, on the north side. Go and listen.', miss: { line: 'lost' }, title: 'Copperleaf',
    scene: [
      ['-', 'There’s a pipe going in by the cellar. It’s new brass, and somebody has painted it to look like old iron. You put your ear to it. Ticking: slow, and even, and looked after.<br><br>Behind you, someone says “Oh.”', 'Turn round'],
    ],
  },
  {
    id: 'elspeth', day: 22, main: true, until: 29, after: ['grating'], when: (S) => !S.missed?.grating, who: 'penwick', spot: 'copperleaf:1', hours: [6, 22], label: 'What’s in the cellar?',
    short: 'Ask Auberon about the cellar', goal: 'Ask Auberon Penwick, behind you at Copperleaf, what’s in the cellar.',
    scene: [
      ['penwick', 'It’s you. I’d been hoping that when it came it would be someone I disliked.', 'What’s in the cellar?'],
      (S) => (S.shadow === 'seen' ? ['penwick', 'You saw the casks, that night. I bought a padlock. I’ve been sitting here with the key in my hand, wondering whom I thought I was locking in.', 'Tell me'] : S.shadow === 'unseen' ? ['penwick', 'You don’t look surprised. …The chimney. Oh, my dear. How much did you hear?', '“I think it’s going to pick up”'] : null),
      ['penwick', 'Elspeth. We’ve been married thirty years. She ran down four winters ago, and the Mender of the day said the spring was gone. I said gone isn’t the same as stopped. And I had a pipe put in.', 'Does she wake?'],
      ['penwick', 'No. But she’s warm. I read to her. …It’s eighteen parts in the hundred, isn’t it? I worked it out. I worked it out, and then I went on reading.'],
      (S, C) => ({ choose: [
        ['I won’t say anything.', [['penwick', 'Why not? …No, don’t tell me. I’d only remember it.']], { line: 'kept' }, { trust: { penwick: 2 } }],
        ['The council has to know.', [['penwick', 'Yes. I expect it does. Could it be tomorrow? Could it… no. That’s what I’ve been saying for four years.']], { line: 'told' }, { trust: { penwick: -1, ulric: 2, vesna: 1 } }],
        ...(C.trust('penwick') >= 4 || S.shadow === 'unseen' ? [['What would Elspeth say?', [['penwick', 'She’d say… she’d say, “Auberon, how long is the queue?”', 'Sit down on the step with them'], ['penwick', 'Give me a few days. I’ll do it. I should like to be the one who does it.']], { line: 'given' }, { trust: { penwick: 3 } }]] : []),
      ] }),
    ],
    miss: { line: 'kept' },
  },
  {
    id: 'council', day: 30, main: true, only: true, who: 'casimir', spot: 'records:0', cast: { vesna: 'records:1', ulric: 'records:2', fen: 'records:3' }, hours: [12.6, 20], label: 'Take the Post’s chair', soon: 'the council', timed: true,
    short: (S, C) => (C.G.hour < 12.5 ? 'Winding at noon, then the council' : 'Take your chair at the council'), goal: (S, C) => (C.G.hour < 12.5 ? 'Winding at noon. The council sits after it, on the steps of the Hall of Records.' : 'Take the Post’s chair at the council, on the steps of the Hall of Records, before they give up on you.'),
    scene: [
      ['casimir', 'We are five, and that’s a quorum, and somebody has given the Post the chair with the wobble. I apologise.', 'I’ve sat on worse.'],
      ['casimir', 'Three motions. I move the List: the people the city can’t run without, first; and the rest, as far as the wind goes.'],
      ['ulric', 'The same for everyone. I’ve seen the figures. It’s the only one of the three that I could read out to the person it was about.', '…'],
      ['fen', 'Need. Give me the tap. I’m due back in ten minutes.', '…'],
      LOW_COUNCIL,
      ['casimir', 'Then it’s one, and one, and one. And the Post.'],
      VOTES,
      AFTER_COUNCIL,
    ],
    miss: { policy: 'list', vote: 'absent' }, missToast: 'The council sat without you. The List was carried by one vote. The chair with the wobble was empty.',
  },
  {
    id: 'costList', day: 40, until: 49, main: true, when: (S) => three(S) === 'list', who: 'quill', spot: 'rule~numbers', hours: [6, 20], label: 'What are you looking for?',
    short: 'See what Quill is reading', goal: 'There’s a board by the stools now, with seventeen numbers on it. Quill Dunmore has been standing in front of it since it got light.',
    scene: [
      ['quill', 'I found where I’m not. It goes up to seventeen and then there’s a line. I thought I’d be under the line. But there isn’t an under. It just stops.', 'I’m sorry, Quill.'],
      ['quill', 'You’re nine. It says “Post”. What do you have to do, to be nine?'],
      { choose: [
        ['Take mine.', [['quill', 'Is that allowed? …I’ll be really careful with it.']], { place: 'given' }, { trust: { quill: 4, fen: 2, kesh: 1 } }],
        ['I’ll bring you a turn each morning.', [['quill', 'You’ll run out sooner. I’ve done it on paper. …All right. Yes please.']], { place: 'shared' }, { trust: { quill: 3 } }],
        ['It isn’t fair. It’s the best we’ve got.', [['quill', 'You sounded like Casimir, then. He always sounds sad as well.']], { place: 'kept' }],
      ] },
    ],
    miss: { place: 'kept' },
  },
  {
    id: 'costShares', day: 40, until: 49, main: true, when: (S) => three(S) === 'shares', who: 'dmitri', spot: 'rule~seat.1', hours: [6, 20], label: 'You’ve been sitting there a while',
    short: 'See if Dmitri’s all right', goal: 'Dmitri Lattimer is at the long table, and has been since yesterday’s supper. See if they’re all right.',
    scene: [
      ['dmitri', 'Don’t get up. I can’t. I’ve had my share, same as the sergeant’s. It turns out the sergeant isn’t ninety.', 'How long have you been here?'],
      ['dmitri', 'I get as far as this, and then I have a sit-down till tomorrow. It’s not so bad. They lay a place round me.'],
      { choose: [
        ['Have some of mine.', [['dmitri', 'No, no. Equal is equal. …Is it? …Well. Just enough to get me to the end of the one about the bishop.']], { place: 'given' }, { trust: { dmitri: 4 }, energy: -0.2 }],
        ['Tell me the one about the bishop.', [['-', 'It takes an hour. It’s terrible. Dmitri runs slower and slower, and gets to the end, and you laugh, and it isn’t to be kind.', '…'], ['dmitri', 'There. I’d been saving that. Go on, off you go. You’ve got doors.']], { place: 'sat' }, { trust: { dmitri: 3 }, hours: 1 }],
        ['I’ll have a word with Vesna.', [['dmitri', 'Don’t you dare. Vesna hasn’t bent a rule in nine years. If they start now they’ll fall over.']], { place: 'kept' }],
      ] },
    ],
    miss: { place: 'kept' },
  },
  {
    id: 'costNeed', day: 40, until: 49, main: true, when: (S) => three(S) === 'need', who: 'perrin', spot: 'mender:1', hours: [6, 20], label: 'Wasn’t it the other leg yesterday?',
    short: 'See what’s wrong at the Mender’s', goal: 'Something’s going on in the queue at the Mender’s, on the west side. Perrin’s in the middle of it.',
    scene: [
      ['perrin', 'Friend! Don’t look at the leg. …Is it? So it is. There’s somebody ahead of me who’s limping with both.', 'Fen’s been up for two nights.'],
      ['perrin', 'I know. I know that. I’m frightened, friend. There. No charge.'],
      { choose: [
        ['Fen needs somebody to run this queue. Loudly.', [['perrin', '…Roll up. Roll up! Worst first! You, sir, on the good legs, home! …Oh, I could do this. I could do this very well.']], { place: 'given' }, { trust: { perrin: 4, fen: 2 } }],
        ['I didn’t see anything.', [['perrin', 'You’re a gentleman, friend. You know what I mean.']], { place: 'kept' }, { trust: { perrin: 1 } }],
        ['Go home, Perrin.', [['perrin', 'Yes. Yes, all right. On both legs.']], { place: 'sent' }, { trust: { perrin: -1, fen: 1 } }],
      ] },
    ],
    miss: { place: 'kept' },
  },
  {
    id: 'notice', day: 40, eve: true, until: 49, who: 'vesna', spot: 'watch', hours: [17.4, 21.4], label: 'That’s a lot of oil for one wheel', when: (S, C) => C.G.action.enabled && !C.c('vesna').stopped && !C.c('corra').stopped, soon: 'Vesna has an order to serve',
    short: 'Ask Vesna about the cart', goal: 'Vesna is outside the Watch House, oiling a cart that isn’t going anywhere yet. See why.',
    scene: [
      ['vesna', 'I’ve a paper to serve on Corra Brindle. No sleeping on public roofs. Behind Gearwright Hall, up on the leads, by a flue. It’s signed and everything.', 'It’s warm there.'],
      ['vesna', 'It’s the only place that is. …I’m going round by the street, with the cart, and a ladder. The cart’s got a bad wheel. I’d say it’ll be a minute and a half. I’m telling you that for no reason.', 'Go over the tops'],
      { do: 'high', id: 'notice' },
    ],
  },
  {
    id: 'lineTold', day: 40, until: 49, eve: true, when: (S) => S.line === 'told', who: 'penwick', spot: 'benches', hours: [6, 20], label: 'I heard they closed the pipe',
    short: 'Sit with Auberon', goal: 'Auberon Penwick is out by the benches, and nobody will sit near them. You could.',
    scene: [
      ['penwick', 'They were very decent. Sergeant Hask took their cap off. Fen held her hand, and I held the other one, and then it was just… two hands.', 'I’m sorry.'],
      ['penwick', 'I’d like to write a letter. The trouble is, all my letters were to the same address.'],
      { choose: [
        ['Write it. I’ll take it to the Heartwell.', [['penwick', 'Yes. It’s got most of her, hasn’t it? …Yes. I’ll put “care of”.']], {}, { trust: { penwick: 3 } }],
        ['Write it. I’ll keep it in the bag.', [['penwick', 'With the others? So it’s got company. …Thank you. I’m still a little angry with you. I thought I should say.']], {}, { trust: { penwick: 3 } }],
      ] },
    ],
  },
  {
    id: 'lineGiven', day: 40, until: 49, eve: true, when: (S) => S.line === 'given', who: 'penwick', spot: 'mender:1', hours: [6, 20], label: 'Those are heavy casks',
    short: 'See why Auberon has a wheelbarrow', goal: 'Auberon Penwick is outside the Mender’s, on the west side, with a wheelbarrow. Go and see.',
    scene: [
      ['penwick', 'It’s done. I did it myself, at six, with the window open. There are forty people in these. I counted it in people. I’d never thought to count it in people.', 'How are you?'],
      ['penwick', 'I’ve been awake since six. I don’t know what one does with a morning.'],
      { choose: [
        ['Come and carry something.', [['penwick', 'I’ve never carried anything. Is there a knack to it?', 'You pick it up. You don’t put it down.'], ['penwick', 'Good heavens. Is that all?']], { penwickHelps: 'yes' }, { trust: { penwick: 3 } }],
        ['Nothing, for a bit.', [['penwick', 'Nothing. Yes. I believe I could manage nothing. Would you sit here while I start?']], {}, { trust: { penwick: 2 }, hours: 0.5 }],
      ] },
    ],
  },
  {
    id: 'lineKept', day: 40, until: 49, eve: true, when: (S) => S.line === 'kept' && !S.missed?.grating, who: 'ulric', spot: 'records:2', hours: [6, 20], label: 'You sent for me?',
    short: 'See Ulric. Bring nothing', goal: 'Ulric Voss would like to see you at the Hall of Records. Bring nothing.',
    scene: [
      ['ulric', 'I’ve found my eighteen parts. I’ve also found that you were at that house on the twenty-sixth, for twenty minutes. I’m not the Watch. I should simply like to know whether the Post knew.'],
      { choose: [
        ['I knew.', [['ulric', 'Thank you. I’d got as far as writing “unknown”, and I dislike writing things that aren’t so. I’ll have to think what one does with a true thing.']], { owned: true }, { trust: { ulric: 2 } }],
        ['She’s somebody’s wife, Ulric.', [['ulric', 'Yes. It’s very hard to put that in a column. I’ve tried it in three.']], { owned: true }, { trust: { ulric: 2 } }],
        ['No.', [['ulric', 'I see. Then I’ll put “no”.']], { owned: false }, { trust: { ulric: -2 } }],
      ] },
    ],
  },
  { id: 'winding40', day: 40, main: true, only: true, place: 'heart', fetch: { who: 'quill', at: 11.4, again: 12.15, hour: 11.9, to: 'heart:2', line: 'It’s nearly noon. You’re not going to miss it, are you? Everybody looks round for who’s not there, and then nobody says.', yes: 'Go with Quill, to the Heartwell', no: 'You go. Save me a place' }, short: 'Be at the winding by noon', goal: 'Stand with the others at the Heartwell for the winding, at noon.', hours: [11.7, 12.6], timed: true, soon: 'the winding', test: (S, C) => C.atWinding(), over: 12.6, done: 'The keepers heave, and the needle stays exactly where it is, and everyone agrees that it moved.' },

  /* ------------------------------------------------------------ IV. Halfway */
  {
    id: 'beacons', day: 60, eve: true, until: 69, who: 'rosamund', spot: 'post', hours: [18.6, 21.2], label: 'You keep looking up', when: (S, C) => C.G.action.enabled && !C.c('rosamund').stopped, soon: 'the night watch, and the dark street',
    short: 'Help Rosamund with three lamps', goal: 'Three lamps are out on the north street, and Rosamund has roped it off. She’s at the Watch House, looking at the roofs.',
    scene: [
      ['rosamund', 'North street’s shut. I’ve put a rope across it. It’s too dark to walk down, and you can’t see to mend a lamp when there’s no lamp to see by.', 'And the roofs?'],
      ['rosamund', 'There were four up there once. Lantern House, the Mender, Tallow, Sundial. Still on their hooks. I can’t get to them. I’ve got the boots for standing.', 'Give me the flame'],
      { do: 'high', id: 'beacons' },
    ],
  },
  {
    id: 'drawing', day: 40, main: true, until: 49, who: 'hollis', spot: 'records:1', hours: [6, 18], label: 'I came at once',
    short: 'See what Hollis has found', goal: 'Hollis Quarry has found something. The Hall of Records, AT ONCE.',
    scene: [
      ['hollis', 'It’s the old drawings! No, the other way up. Here’s the crank, here’s the shaft. And where the one joins on to the other: nothing! So I crawled underneath and looked at the real one. Courier, it stops a hand’s breadth short. It isn’t joined on to anything.', 'Then every winding…'],
      ['hollis', 'Every tenth day, for as long as anybody can remember, they’ve been turning a handle in the air. …Nobody’s been behind that ring but Brann.'],
    ],
  },
  {
    id: 'evasion', day: 40, main: true, until: 49, after: ['drawing'], who: 'brann', spot: 'workshop', hours: [6, 21], label: 'The winding shaft isn’t joined on',
    short: 'Ask Brann about the shaft', goal: 'Ask Brann about the winding shaft. He’s at Gearwright Hall, on the south-east side.',
    scene: [
      ['-', 'He puts the file down very carefully, as if it might go off.', 'Wait'],
      ['brann', 'Who’s been under there?', 'Did you know, Brann?'],
      ['brann', 'It’s old work. Old work’s full of gaps. …Kesh was the keeper. You ask Kesh.', 'Ask Kesh'],
      ['-', 'Kesh is on a bench across the way, with a parcel they haven’t opened. They’ve heard. “Not today,” says Kesh. “I know who sent it, and I can count. Come on the fiftieth. I’ll have my good glasses, and I’ll have worked myself up to it.”'],
    ],
  },
  {
    id: 'letter', day: 50, main: true, only: true, who: 'kesh', spot: 'benches', hours: [6, 20], label: 'It’s the fiftieth',
    short: 'Open the parcel with Kesh', goal: 'Kesh is ready to open the parcel, by the benches.',
    scene: [
      ['kesh', 'You read it. There’s nothing wrong with my eyes. It’s the rest of me.', 'Open the letter'],
      ['-', '“Kesh. By the time you have this they’ll have retired you, with a cake. I haven’t the nerve to say it across a bench, so I’m sending it by post.<br><br>After the trouble at the stools the Assessor wants no more crowds. The third ring’s to do the work. Only it doesn’t. All it does is keep the needle still. They had us take the clutch out of the winding shaft, and leave the handles on so nobody would ask.', 'Read on'],
      ['-', 'Your crew’s been turning nothing since the autumn. They’re the best crew I ever saw.<br><br>It’ll run on what was put in. I’ve done the sum. It’s forty years or so. I thought by then somebody would have said something.<br><br>The boy did the fine work. He doesn’t know what it was for. Don’t let them put it on the boy.<br><br>O. Hale.<br><br>P.S. I kept the clutch. It’s in with this. Mind your toes.”', 'Fold it up'],
      ['kesh', '…Read me the bit about the crew again.', '“They’re the best crew I ever saw.”'],
      ['kesh', 'Perfect time, we were. Over nothing at all.', '…'],
      ['-', 'Kesh laughs, once. It sounds like a cough that’s changed its mind.', '…'],
      (S) => ['kesh', `A ha’penny. If one person in that office had had a ha’penny in their pocket. …Take this lump of iron to Brann. ${S.done.evasion ? 'He’ll have been sat in there for ten days thinking you’re the Watch.' : 'He was the boy. He’ll know what it is before it’s out of the bag.'}`],
      { set: { clutch: true } },
    ],
    miss: { clutch: true },
  },
  {
    id: 'confession', day: 50, main: true, only: true, after: ['letter'], when: (S) => !S.missed?.letter, who: 'brann', spot: 'workshop', hours: [6, 22], label: 'This is yours, I think',
    short: 'Take the clutch to Brann', goal: 'Take the clutch to Brann, at Gearwright Hall, on the south-east side.',
    scene: [
      { do: 'give' },
      ['brann', '“Don’t put it on the boy.” …I was fourteen. He said fetch it out, and I fetched it out, and I filed the ends so you’d never know there’d been anything there. I was proud of that. I showed my mum.', 'You didn’t know.'],
      ['brann', 'I worked it out when I was twenty. …It’ll go back in. It’s a morning’s work. It’s been a morning’s work for forty years. They’ll want to know where it’s been, though. And it’s the lanterns tonight. Everybody’ll be stood there.'],
      (S, C) => ({ choose: [
        ['You should tell them, Brann.', C.trust('brann') >= 4 ? [['brann', '…Will you stand where I can see you?', 'I will.'], ['brann', 'Then I’ll do it. I’ll be sick first. But I’ll do it.']] : [['brann', 'I can’t. I’d get as far as “I”. You do it, if it’s to be done. Leave my name in.']], { plan: C.trust('brann') >= 4 ? 'brann' : 'ilse' }, { trust: { brann: 2 } }],
        ['I’ll tell them for you.', [['brann', 'You’d do that? …Then leave my name in. Don’t you go leaving it out to be kind.']], { plan: 'ilse' }, { trust: { brann: 2 } }],
        ['Just put it back. Nobody needs to know.', [['brann', 'They’d never… no. They never would, would they? …Aye. All right.']], { plan: 'hush' }, { trust: { brann: 1 } }],
      ] }),
    ],
    miss: { plan: 'hush' },
  },
  {
    id: 'lanterns', day: 50, main: true, only: true, who: 'brann', spot: 'north', cast: { kesh: 'north:1', quill: 'north:2', casimir: 'north:3' }, hours: [20, 23.6], timed: true, soon: 'the lanterns',
    label: (S) => ({ brann: 'Go on, Brann. I’m here', ilse: 'Stand up on the step, and tell them', hush: 'Stand with Brann' }[S.plan || 'hush']),
    short: (S, C) => (C.G.hour < 20 ? 'Lantern Night, after half past eight' : 'Go and stand with Brann'), goal: (S, C) => (C.G.hour < 20 ? 'Lantern Night. The plaza gathers at the Heartwell after half past eight.' : 'Brann is on the north side of the Heartwell, holding a lantern he hasn’t lit.'),
    scene: [(S) => (S.plan === 'brann' ? [
      ['brann', 'I’m… hello. It’s Brann. From the workshop.', '…'],
      ['brann', 'There’s a part of this that’s been missing for forty-one years, and I’m the one who took it out.', '…'],
      ['-', 'Nobody says anything. Somebody’s lantern goes up on its own, with nobody watching it.', '…'],
      ['brann', 'I was told to. I was fourteen. And then I was thirty, and nobody was telling me anything, and I still didn’t say.', '…'],
      ['kesh', 'Louder, Brann.', '…'],
      ['brann', 'IT WASN’T JOINED ON! The winding! It hasn’t been joined on! …But I’ve got the part here, and it can be.', '…'],
      ['casimir', 'It was my father’s order.', '…'],
      ['quill', 'So if it’s joined on, it works?', '…'],
      ['brann', 'If there’s enough hands on it. Aye. It works.'],
      { set: { truth: 'brann' }, trust: { brann: 3, kesh: 1, casimir: 1, quill: 1 }, all: 1 },
    ] : S.plan === 'ilse' ? [
      ['-', 'You’ve never made a speech. You do it the way you’d read out an address. The shaft. The clutch. The forty-one years. Hale’s name, and the old Assessor’s, and Brann’s.', '…'],
      ['casimir', 'It was my father’s order. I found the entry. I had been hoping somebody else would.', '…'],
      ['-', 'There’s a silence that could go either way. Then Kesh Dunmore starts, slowly, to clap, in perfect time.', '…'],
      ['quill', 'So if it’s joined on, it works?', '…'],
      ['brann', 'If there’s enough hands on it.'],
      { set: { truth: 'told' }, trust: { brann: 2, kesh: 1, quill: 1 }, all: 1 },
    ] : [
      ['brann', 'They look happy. Look at them. Holding hands like it’s done them some good.'],
      { choose: [
        ['Tell them. Now. All of it.', [['-', 'You get up on the step before you can think about it. The shaft. The clutch. The forty-one years. When you say Brann’s name he takes his hat off, and stands there holding it.', '…'], ['kesh', 'Well? You’ve all got hands, haven’t you?', '…'], ['quill', 'So if it’s joined on, it works?', '…'], ['brann', 'If there’s enough of them. Aye.']], { truth: 'told' }, { trust: { brann: 1, kesh: 1, quill: 1 }, all: 1 }],
        ['Say nothing. Light the lantern.', [['brann', '…Aye. It’s a nice night. I’ll put it in quietly. Nobody’ll know it was ever out.', '…'], ['-', 'His lantern goes up a little crooked. He watches it for longer than anyone watches theirs.']], { truth: 'hushed' }],
      ] },
    ])],
    miss: { truth: 'hushed' },
  },

  /* ------------------------------------------------------------ V. The Long Quiet */
  {
    id: 'clutch', day: 60, main: true, until: 99, who: 'brann', spot: 'north', hours: [6, 21], label: 'Is it in?', skip: (S, C) => C.G.quest.stage >= 4,
    short: 'See how Brann is getting on', goal: 'See how Brann is getting on, on the north side of the Heartwell.',
    scene: [
      ['brann', 'It’s in. Four bolts. I put it in, and took it out, and put it in again. So I’d have done it once for him and once for me.', 'Then it works.'],
      (S, C) => ['brann', C.G.quest.stage >= 2 ? 'The clutch works. The winder’s built, and it turns. What it wants is people. Eight handles, two to a handle.' : `The clutch works. But I’ve no winder to put on it till I’ve got ${C.missingParts()}.`, 'How many people?'],
      ['brann', 'Six’ll shift it. More’s better. But it has to be folk who’ll pull together, so it has to be folk who’ve been asked. I’m no good at asking.'],
      { do: 'startWinder' },
    ],
  },
  { id: 'crew', day: 60, main: true, until: 99, after: ['clutch'], short: (S, C) => `Ask for hands, ${S.pledged.length} of 6`, goal: (S, C) => `Ask people who trust you to take hold of the hand-winder: ${S.pledged.length} ${S.pledged.length === 1 ? 'has' : 'have'} said yes. It needs six.`, test: (S, C) => S.pledged.length >= 6 || C.G.quest.stage >= 4, skip: (S, C) => C.G.quest.stage >= 4, done: 'Six pairs of hands, and all of them asked. Brann has written the names on the handles in chalk. There’s room for a good many more.' },
  { id: 'turn', day: 60, main: true, until: 100, place: 'winder', short: (S, C) => C.turnGoal(true), goal: (S, C) => C.turnGoal(), idle: (S, C) => (C.G.day === 100 ? C.G.quest.stage < 2 || C.G.hour < 17 || C.nightIn : C.G.quest.stage >= 2 && !(C.G.events.isRitualDay(C.G.day) && C.G.hour < 12.6)), test: (S, C) => C.G.quest.stage >= 4, skip: (S, C) => C.G.quest.stage >= 4 },
  {
    id: 'pencil', day: 70, main: true, who: 'kesh', spot: 'benches', hours: [6, 20], label: 'Something to carry?', when: (S, C) => !C.c('kesh').stopped && !C.c('fen').stopped,
    short: 'See what Kesh wants carried', goal: 'Kesh has a letter that needs carrying. They’re by the benches.',
    scene: [
      ['kesh', 'This is for Fen. I want it carried. I don’t want it discussed. It says don’t wind me any more. Politely.', '…'],
      ['kesh', 'I’m ninety-one. I’ve got my sentence very nearly finished, and every time I reach for the last word, somebody winds me back to the middle.', 'Fen will say it’s too soon.'],
      ['kesh', 'Of course it’s too soon. It’s always too soon. That’s not the same as not being mine to say.'],
      { set: { kesh: 'unsent' } },
    ],
  },
  {
    id: 'forFen', day: 70, main: true, until: 79, after: ['pencil'], when: (S) => S.kesh === 'unsent', who: 'fen', spot: 'ward:3', hours: [6, 21], label: 'I’ve something from Kesh',
    short: 'Take Kesh’s letter to Fen', goal: 'Take Kesh’s letter to Fen, inside the Mender’s, on the west side.',
    scene: [
      ['fen', 'From Kesh? Is it the stairs? Is it the hip? Give me one minute, I’ll get my —'],
      (S, C) => ({ choose: [
        ['Hand over the letter.', [['-', 'Fen reads it standing up. Then sitting down.', '…'], ['fen', 'No. No. I can wind them in their sleep. I’ve done it.', '…'], ['fen', '…It’s in pencil. They wrote it in pencil, so I could rub it out. They knew I’d want to.', '…'], ['fen', 'Tell them I’ll come round after the evening patients. Tell them I’m not bringing the key.']], { kesh: 'rest' }, { trust: { kesh: 2, fen: 1 } }],
        ...(C.trust('fen') >= 5 ? [['Come and sit with Kesh. Now. Leave the key.', [['fen', 'I’ve got four people waiting.', 'They’ll wait.'], ['-', 'You walk Fen across the plaza. It’s eighty steps. Fen starts to turn back at thirty, and at fifty, and doesn’t.', '…'], ['-', 'You don’t hear what’s said. It takes a long time, and there’s some shouting, all of it Fen’s. At the end they’re both looking at a small diary.', '…'], ['fen', 'After the ninetieth. They want to call the last winding. After that, it’s theirs. …I said all right. I said it out loud.']], { kesh: 'talk' }, { trust: { kesh: 3, fen: 3, quill: 1 }, hours: 1 }]] : []),
        ['Keep winding them, Fen. Kesh is just frightened.', [['fen', 'You think so? You do think so. …Oh, thank you. I needed someone to say that.', '…'], ['-', 'You still have the letter. It weighs about what a letter weighs.']], { kesh: 'wound' }, { trust: { fen: 2, kesh: -3 } }],
      ] }),
    ],
  },
  {
    id: 'box', day: 70, main: true, when: (S) => !!S.lost, who: 'vesna', spot: 'watch', hours: [6, 21], label: 'You sent for me',
    short: 'See Vesna at the Watch House', goal: 'Vesna Hask is waiting for you outside the Watch House, on the north side.',
    scene: [
      (S, C) => ['vesna', `${C.name(S.lost)}. In the night. There wasn’t anything to be done. I keep saying that to people. It’s true and I don’t like how easy it’s got.`, '…'],
      (S, C) => ['vesna', { corra: 'In a doorway, on the north street. They’d folded their coat. It was my name on the order. I did it with my left hand, and it still looks like mine.', ulric: 'At the desk. There were nine full jars, with their own name on. They’d put a note, “remainder”. I’ve been trying to be angry with them all morning.', fen: 'Standing up. Between one bed and the next. They’d got somebody else’s key in their hand. It had been days, Quill says. Quill had told everybody.' }[S.lost] || { list: 'Not on the List. I’d been giving them the end of mine. I was on nights this week.', kept: 'Ulric came by. They said there’d been wind enough. Eighteen parts in the hundred. They said it to the wall.', mender: 'The Mender’s was shut. Fen’s never had the oil to open it at night.', shares: 'They’d had their share. Everybody’d had their share.' }[three(S) === 'list' ? 'list' : ['kept', 'lost'].includes(S.line) ? 'kept' : S.menderShut ? 'mender' : 'shares'], '…'],
      ['vesna', 'There’s a box. There’s always a box. Everything in it’s got somebody’s name on. I’d take them round myself, but they’ll see the uniform and think it’s about something.', 'It is about something.'],
      ['vesna', 'Yes. Well. That’s why I sent for you.'],
    ],
  },
  { id: 'effects', day: 70, main: true, until: 79, after: ['box'], when: (S) => !!S.lost && !S.missed?.box, short: (S, C) => `Take ${C.first(S.lost)}’s things to ${C.first(C.effectsLeft()[0])}`, goal: (S, C) => `Take what ${C.first(S.lost)} left to ${C.effectsLeft().map((k) => C.first(k)).join(' and ')}.`, pos: (S, C) => C.c(C.effectsLeft()[0])?.pos, test: (S, C) => !C.effectsLeft().length },
  {
    id: 'mender', day: 70, main: true, when: (S) => !S.lost && S.fenRests === undefined && !S.out, who: 'quill', spot: 'ward:1', cast: { fen: 'ward:0' }, hours: [6, 20], label: 'What’s happened?',
    short: 'Go to Quill. Now', goal: 'Quill needs you inside the Mender’s, on the west side. Now.',
    scene: [
      ['quill', 'It’s Fen. They sat down and they didn’t get up. I’ve got the key. I’ve never done it on someone I’m related to.', 'Quarter turns.'],
      ['quill', 'And hum if I’m nervous. I know. …Will you hold their other hand? I don’t know if it’s supposed to help them or me.', '…'],
      ['-', 'Nineteen turns. Quill hums the whole way, one note, slightly flat. At fourteen Fen says “sorry” to nobody in the room.', '…'],
      ['fen', 'What time is it? Who’s on the — why are you all standing there?'],
      { choose: [
        ['Shut the back room at night, Fen.', [['fen', 'And if someone comes?', '…'], ['quill', 'Then there’s me.', '…'], ['fen', '…Then there’s you. All right. Nights. Just nights.']], { rests: true }, { trust: { quill: 3, fen: 1 } }],
        ['There are nine people outside.', [['fen', 'Nine. Right. Pass me that. No, the other one. …Thank you, Quill. Go to bed.', '…'], ['-', 'Quill doesn’t go to bed. Quill sits by the door and holds the key.']], { rests: false }, { trust: { fen: 1 } }],
      ] },
    ],
  },
  {
    id: 'night', day: 80, crowd: 'stools', main: true, only: true, fetch: { who: 'bastien', at: 19.6, hour: 19.7, to: 'stools:5', line: 'Vesna says NOW. Vesna doesn’t say now. There’s hundreds of them, and nobody’s talking. Come on. Come ON.', yes: 'Run', no: 'Tell Vesna I can’t' }, who: 'vesna', spot: 'stools', cast: { perrin: 'stools:2', bastien: 'stools:3', ione: 'stools:4', quill: 'stools:1' }, hours: [17.5, 23], label: 'I’m here', timed: true, soon: 'dusk, at the stools',
    short: (S, C) => (C.G.hour < 17.5 ? 'Be at the stools by dusk' : 'Stand with Vesna'), goal: (S, C) => (C.G.hour < 17.5 ? 'Vesna wants you at the stools by dusk. Winding at noon.' : 'There’s a crowd at the stools. Stand with Vesna.'),
    scene: [
      ['vesna', 'Get behind me, courier. …No. All right. Beside me.', '…'],
      (S, C) => ['-', `There are more people than you’ve ever seen on the plaza after dark, and they’ve stopped talking. The needle is at ${Math.round(C.G.reserveNow() * 100)}${C.turned ? ', and it was higher yesterday' : ''}.`, '…'],
      ['ione', 'We only want to see the tap. Just see it. That it’s still running.', '…'],
      ['vesna', 'I believe them. That’s what frightens me. “Nobody pushed.” That’s what he always says about it.'],
      (S, C) => ({ choose: [
        ['Call the count.', C.friends(4) >= 8 || C.G.quest.stage >= 4 ? [['quill', 'One.', '…'], ['-', 'It’s a small voice and it’s on the beat. You say two. Vesna says three. By nine the whole plaza is counting, and you can’t count and push. By sixty they’re swaying a bit. By a hundred, some of them have gone home to bed.', '…'], ['vesna', '…I’d have used the staff. I had it in both hands.']] : [['quill', 'One.', '…'], ['-', 'You say two. Vesna says three. Nobody knows you well enough to say four.', '…'], ['-', 'It’s nobody’s fault. The back moves up, and the front has nowhere to go. It lasts about a minute.']], { night: C.friends(4) >= 8 || C.G.quest.stage >= 4 ? 'held' : 'broken' }, { trust: { quill: 1, vesna: 1 } }],
        ['Say their names.', C.friends(3) >= 12 ? [['-', 'You start on the left. You’ve carried something to nearly all of them. Ione. Bastien. Perrin. You ask Perrin about the spoon. Every name you say takes one step back, and turns into somebody.', '…'], ['vesna', 'You just… said hello to them.', 'It’s most of the job.']] : [['-', 'You start on the left. You get four names in, and then there’s a face you don’t know, and another, and a boy who asks how come you know her and not him.', '…'], ['-', 'The back moves up. It lasts about a minute.']], { night: C.friends(3) >= 12 ? 'held' : 'broken' }, { trust: { vesna: 1 } }],
        ['Move aside, Vesna. Let them see.', three(S) === 'shares' ? [['-', 'Vesna looks at you. Then the staff goes down on the stones, and Vesna steps to one side.', '…'], ['-', 'They come forward. They look at the tap. They’ve had the same as each other for fifty days, and it’s a habit by now. Somebody says “after you”.', '…'], ['vesna', 'I’m going to have to sit down.']] : [['-', 'Vesna steps to one side. They come forward to look, and there’s only room for some of them to see, and nobody pushes.', '…'], ['-', 'It lasts about a minute.']], { night: three(S) === 'shares' ? 'held' : 'broken' }],
        ...LOW_NIGHT(S, C), ...SIDE_NIGHT(S, C),
      ] }),
      (S) => (S.night === 'broken' ? ['vesna', 'Two stools. One wrist. Nobody stopped. I’ll write “nobody stopped”. …Go home, courier.'] : ['vesna', 'Go home, courier. I’ll stand here a bit. I’d like to look at it being empty.']),
    ],
    miss: { night: 'broken' }, missToast: 'There was a crush at the stools last night. Two stools broken, and somebody’s wrist. Vesna had been expecting you.',
  },

  /* ------------------------------------------------------------ VI. Last Post */
  { id: 'collect', day: 90, main: true, until: 98, short: (S, C) => { const n = Object.keys(S.last).length; return n < 3 ? `Collect the last post, ${n} of 3` : 'Collect the last post'; }, goal: (S, C) => `The last collection: ask people if they’ve anything to send (${Object.keys(S.last).length} so far; three is a round).`, test: (S) => Object.keys(S.last).length >= 3, done: 'Three letters. It’s a round. There’s room in the bag for as many as you like.' },
  { id: 'deliver', day: 90, main: true, until: 100, after: ['collect'], when: (S) => !S.missed?.collect, short: (S, C) => { const n = C.lastHeld(); return n.length ? `Take ${C.first(C.lastTo(n[0]))} the last post` : 'Deliver the last post'; }, goal: (S, C) => { const n = C.lastHeld(); return `Deliver the last post: ${n.length} still in the bag. ${n.length ? `Next, ${C.first(C.lastTo(n[0]))}.` : ''}`; }, pos: (S, C) => { const n = C.lastHeld()[0]; return n && C.whereabouts(C.lastTo(n)); }, test: (S, C) => Object.keys(S.last).length > 0 && !C.lastHeld().length, done: 'The bag’s empty. You’d forgotten how light it is.' },
  {
    id: 'clock', day: 90, eve: true, until: 95, who: 'ione', spot: 'board', hours: [17.4, 21.4], label: 'What are you listening for?', when: (S, C) => C.G.action.enabled && !C.c('ione').stopped, soon: 'a gale, by the look of it',
    short: 'Fetch Ione in from the wind', goal: 'It’s blowing hard. Ione Gearing is out in it by the notice board, with one ear to the wind.',
    scene: [
      ['ione', 'Nothing. It should have gone eight. The big hand on Clockmaker Court’s iced up at twenty to, and it’s got twelve days of hours behind it, pushing.', 'Can it be freed?'],
      ['ione', 'You’d lean on it. That’s all. Out over the front, in that. I’d have gone last year, whistling. …Look at them. I can’t even do up my coat.', 'I’ve got gloves'],
      ['ione', 'Then keep low when it blows, and go when it doesn’t. And if she strikes, count. I’d like to know if she’s flat.'],
      { do: 'high', id: 'clock' },
    ],
  },
  { id: 'winding90', day: 90, main: true, only: true, place: 'heart', fetch: { who: 'quill', at: 11.4, again: 12.15, hour: 11.9, to: 'heart:2', line: 'It’s the ninetieth. It’s the last one there is. I’ve got your place, I’m standing in it, only I’ve had to come and find you. So now there’s nobody in either.', yes: 'Go with Quill, to the Heartwell', no: 'You go. Save me a place' }, hours: [11.7, 12.6], timed: true, soon: 'the winding', short: 'Be at the last winding by noon', goal: 'Stand with the others at the Heartwell for the ninetieth winding, at noon.', test: (S, C) => C.atWinding(), over: 12.6, done: (S, C) => (S.kesh === 'talk' && !C.c('kesh').stopped ? 'Kesh stands up to call it. Forty turns. The last word of it hangs there for a moment, finished.' : C.c('kesh').stopped ? 'Quill calls it. Forty turns, in a clear small voice, and not one of them late.' : 'Forty turns. Nobody wants to be the first to let go.') },
  {
    id: 'reckoning', day: 96, main: true, who: 'casimir', spot: 'board', hours: [6, 21], label: 'You’re without a coat, my lord',
    short: 'Ask Casimir why he’s in shirtsleeves', goal: 'Casimir Vantreuil is at the notice board, by The Slack Spring, in his shirtsleeves. Ask him why.',
    scene: [
      (S) => ['casimir', { list: 'I’ve taken it down. The List. With four days to go, I know. It worked, you see. Nobody was trodden on. I used to lie awake being grateful for how quiet it was. …It was very quiet, courier.', shares: 'I owe you an apology with a number in it. The number is nought. I’ve counted, every morning for sixty-six days, how many people were crushed. I’d no other plan, you know. If you’d been wrong I had nothing.', need: 'I went and sat in the Mender’s queue. I wanted to hear how they chose. Do you know what Fen does? They ask you your name, and then they ask how you slept. That’s all. That was the whole of the thing I thought couldn’t be done.' }[three(S)]],
      { choose: [
        ['You were trying to keep people safe.', [['casimir', 'I was trying to keep people still. I’ve only lately noticed there’s a difference. …Thank you, though.']], { casimir: 'thanked' }, { trust: { casimir: 2 } }],
        ['You could have asked them.', [['casimir', 'Yes. I’ve been standing here thinking exactly that. It would have taken one afternoon and a bell.']], { casimir: 'told' }, { trust: { casimir: 1 } }],
        ['You live in Corra Brindle’s house.', [['casimir', '…Yes. I do. I’ve known it for years, in the way one knows about a noise. …Would you excuse me? I have to find a pen.']], { casimir: 'house' }, { trust: { casimir: 1, corra: 1 } }],
      ] },
    ],
  },
  {
    id: 'satchel', day: 100, main: true, who: 'tamsin', spot: 'home', hours: [6, 18.5], label: 'You’re early', when: (S, C) => !C.c('tamsin').stopped && S.shared !== 'round' /* it’s full */,
    short: 'See what Tamsin wants', goal: 'See what Tamsin wants. They’re outside your door.',
    scene: [
      (S) => ['tamsin', S.tamsin === 'hired' ? 'I’ve done the north side. I’ve done the south side. I did it in the night, so you could have the morning.' : 'I know you said no. I’m not asking. I just thought, today’s today, and somebody ought to sweep your step.', 'What do you want to do with it?'],
      ['tamsin', 'With today? The round. What else would I do?'],
      { choose: [
        ['Then you’ll need this.', [['-', 'You take off the satchel. The strap has worn a groove in your coat, and it’s a strange thing to feel the air there.', '…'], ['tamsin', 'It’s heavy. …It’s empty. Why’s it heavy?', 'You get used to it.']], { heir: 'tamsin' }, { trust: { tamsin: 4 } }],
        ['We’ll do it together.', [['tamsin', 'You take the west, I’ll take the east, last one back’s a parcel. …Can we go slowly, though? Just this once?']], { heir: 'both' }, { trust: { tamsin: 4 } }],
        ['Spend it with somebody, Tamsin.', [['tamsin', 'I am. I’m spending it with everybody. That’s what it’s for.']], { heir: 'none' }, { trust: { tamsin: 1 } }],
      ] },
    ],
  },
  {
    id: 'lastorders', day: 96, eve: true, when: (S) => !nightOf(S) && S.shut !== 'yes', who: (S, C) => C.firstOf('dmitri', 'odile', 'perrin', 'rosamund', 'vesna'), spot: 'slack:0', cast: { perrin: 'slack:1', odile: 'slack:2', brann: 'slack:3', ione: 'slack:4', penwick: 'slack:5' }, hours: [16.5, 23], label: 'Is it always this loud?', soon: 'everyone’s at The Slack Spring',
    short: 'Go to The Slack Spring', goal: 'Everybody’s at The Slack Spring tonight. Go and find somebody to stand with on the hundredth.',
    scene: [
      (S, C) => [C.firstOf('dmitri', 'odile', 'perrin', 'rosamund', 'vesna'), 'We’re settling up the book. Turns out everyone put their money on “longer”. Every last one of them. It’s a terrible market, there’s nobody to take it off.', '…'],
      (S, C) => { const b = C.G.rooms.S.bet; return b && [C.firstOf('dmitri', 'odile', 'perrin', 'rosamund', 'vesna'), b.on === 'longer' ? `First one on it was the Post, mind. Day ${b.day}. ${b.day < 60 ? 'There wasn’t even a column.' : 'Well. First one to write it neatly.'}` : `There was a ha’penny on the hundredth, from the Post. Day ${b.day}. Somebody’s rubbed it out and moved it over. Nobody’s owning up.`, '…']; },
      (S, C) => [C.firstOf('dmitri', 'odile', 'perrin', 'rosamund', 'vesna'), 'So. The hundredth. You’ll be standing with somebody. Who’s it to be?'],
      (S, C) => ({ choose: [...C.closest(4).map((k) => [C.name(k), [['-', `You say ${C.first(k)}’s name, and nobody is surprised, and somebody buys you a drink.`]], { with: k }, { trust: { [k]: 1 } }]), ['Whoever’s on their own.', [['-', 'Somebody buys you a drink. Then somebody else does.']], { with: 'anyone' }]] }),
    ],
  },
  {
    id: 'vigil', day: 100, main: true, only: true, when: (S) => !S.out && !nightOf(S), who: (S, C) => C.vigilWith(), spot: 'gauge', hours: [19.2, 23.98], label: 'May I stand here?', timed: true, soon: 'the last evening',
    short: (S, C) => (C.G.hour < 19 ? 'Be at the Heartwell by nightfall' : `Stand with ${C.first(C.vigilWith())}`), goal: (S, C) => (C.G.hour < 19 ? 'The hundredth day. It’s yours. Be at the Heartwell by nightfall.' : `Stand with ${C.first(C.vigilWith())} at the Heartwell.`), pos: (S, C) => (C.G.hour < 19 ? null : C.c(C.vigilWith()).pos),
    scene: [(S, C) => [C.vigilWith(), VIGIL[C.vigilWith()], '…'], ['-', 'You stand there. The rings go round.']],
  },
  { id: 'midnight', day: 100, main: true, only: true, after: ['vigil'], when: (S) => !nightOf(S), place: 'gauge:2', hours: [19.2, 23.8], timed: true, label: 'Stay until midnight', short: (S, C) => (C.G.quest.stage === 3 ? 'Turn the winder, or stay' : 'Stay until midnight'), goal: (S, C) => (C.G.quest.stage === 3 ? 'The winder is ready, and everyone is here. Turn it, or stay with them until midnight.' : 'Stay with them until midnight.'), title: 'The hundredth night', scene: [['-', 'Nobody goes home. Somebody has brought blankets, and somebody else is telling the one about the bishop. The gaps between the ticks are long enough to hold a conversation in, and people do.', 'Stay'], { do: 'midnight' }] },
];

BEATS.push(...SIDE_BEATS, ...LOW_BEATS); // the bridge over the canal, and who is on the other side of it (quarter/story.js)

/** What each of them says on the last night. */
export const VIGIL = {
  brann: 'Listen to that. Every cog I ever cursed. …I’m glad it’s you. You don’t fidget.',
  ione: 'My hands have stopped shaking. Isn’t that something? Look. Steady as you like. Tonight of all nights.',
  fen: 'I’ve left the key at home. Did you ever see me without it? I keep patting my pocket.',
  odile: 'If you tell anybody I held your arm I’ll send you a bill.',
  perrin: 'I had a line for this, friend. It was a very good line. I think I’ll just stand here.',
  lunet: 'Six stitches to the turn. Five. I brought my needle. Silly, isn’t it? I thought I might as well do your cuff.',
  hollis: 'I’m not writing it down. I want you to notice that. I haven’t even got a pencil.',
  ulric: 'I know to the minute how long it is till midnight. …I’ve decided not to say.',
  vesna: 'Everyone’s here. I’ve counted. I count when I’m happy too, it turns out. I’d never had the chance to find out.',
  rosamund: 'I’ve seen nine years of nights. This is the best one. Don’t tell the others.',
  dmitri: 'Now, stand where I can see your face. There’s this bishop.',
  kesh: 'Count with me. You needn’t say it out loud. …There. You’ve got it. You’ve always had it.',
  bastien: 'I thought I’d want to be somewhere else. I don’t. That’s so annoying.',
  quill: 'I’m scared. I’m saying it out loud. …Oh. You are as well? Good. That’s two. That’s even.',
  tamsin: 'I’ve done the round. Everything’s delivered. I wanted to tell you that. Everything’s delivered.',
  casimir: 'So many people. So close together. …Would you mind if I held on to your sleeve? Thank you. No, I’m quite all right.',
  penwick: 'Elspeth would have liked your scarf. She’d have said so, too. She’d have crossed the whole plaza to say so.',
  corra: 'I’m in the middle. Have you noticed? I’m standing right in the middle.',
  ...Object.fromEntries(Object.entries(LOW_CAST).map(([k, p]) => [k, p.vigil])),
};

/** What someone left behind, and to whom. The one who is lost on day 72 is one of these. */
export const EFFECTS = {
  dmitri: { hollis: ['a page of jokes, with a note', 'It’s the punchlines. Just the punchlines. All year they’d never tell me how they — oh, that one’s awful. That one’s wonderful.'], ione: ['a brass hook', 'It’s off the shelf. It says, “It never fell down. I checked daily.” …I’m going to put up another one. I’m going to put up a lot of shelves.'] },
  perrin: { tamsin: ['a spoon', 'The first spoon? THE spoon? …“Sell it, buy two.” I’m never going to sell it. They’d be furious.'], odile: ['a price ticket', 'It says “Not for sale.” That’s the only thing on that stall that ever was honest. …Go away, courier. I’ve something in my eye and I’m charging it for rent.'] },
  lunet: { rosamund: ['an umbrella', '…It’s dry. They kept it dry. Six years. Give me a moment. No, don’t go. Just look at something else.'], bastien: ['a pair of trousers with leather knees', 'They did the knees already. For next time. They knew there’d be a next time.'] },
  bastien: { quill: ['a pencil', 'For the last lamp. I told them to take one. They’d sharpened it both ends, so there’d be some left to bring back.'], vesna: ['a very bad drawing of a sergeant', 'I’m smiling, in it. I never smiled at them. I walked them home nine times. I thought there’d be a tenth and I’d say.'] },
};
export const LOSABLE = Object.keys(EFFECTS);
Object.assign(EFFECTS, SIDE_EFFECTS);

/** Under the door, on the evenings of played days. [from, text]. */
export const LETTERS = {
  1: () => ['Kesh Dunmore', '“You did not lose it. I thought someone should put that in writing. K.D.”'],
  2: (S) => ['the Watch', { coin: '“Received from the Post: one coin, returned herewith. It has settled three more since. V. Hask, Sgt.”', half: '“For the record, the half-turn has been adopted. Nobody likes it. V. Hask, Sgt.”', need: '“The one with the stick came back to thank you. I said you’d gone. I should have asked their name. V. Hask, Sgt.”' }[S.queue] || '“Forty this morning. If you’re passing tomorrow, pass slowly. V. Hask, Sgt.”'],
  6: (S) => ['Tamsin Whitlock', S.tamsin === 'hired' ? '“DAY ONE. 6 doors. 0 lost. 1 dog (friendly). Is there a form?”' : '“This isn’t a letter, it’s just to show I can find your door.”'],
  7: (S, C) => ['Quill Dunmore', C.G.projects.menderOpen ? '“Fen slept for four hours. I counted. Thank you for the oil.”' : '“Fen didn’t say anything about the oil. I could tell by how.”'],
  10: (S, C) => ['nobody, by the look of it', C.G.quest.stage >= 1 ? 'A drawing, on the back of a bill, of eight handles and a great many stick people. One of them has a scarf.' : 'A programme from the winding. On the back someone has written, “Did you see it move? I didn’t like to say.”'],
  14: (S) => (S.corra === 'you' ? ['the crates', 'No letter. A single cog, polished. It isn’t worth anything. Somebody has polished it for a long time.'] : ['Rosamund Sallow', '“I walked Corra home from the Watch House. They don’t have one. We went round twice while I thought what to say. R.S., Nights.”']),
  15: (S) => (S.sallow === 'made' ? ['Lunet Sallow', '“There’s been a knock on the wall. I don’t know what one does. I’ve knocked back. L.”'] : ['Lunet Sallow', '“Did they say anything? You needn’t answer. L.”']),
  23: () => ['the Council of Winding', '“Members are reminded that the thirtieth is a formal sitting, and that the Post’s chair has a wobble. C.V.”'],
  22: (S) => (S.missed?.grating || !S.line ? ['Ulric Voss', '“I trust the map arrived. I’m not asking whether you went. I am merely noting that I haven’t asked. U.V.”'] : S.line === 'given' ? ['Auberon Penwick', '“Tuesday, I think. I’ve told her. She took it very well. A.P.”'] : S.line === 'told' ? ['the Watch', '“We’ll be gentle. V. Hask.” It isn’t signed Sergeant.'] : ['Auberon Penwick', 'An empty envelope with your name on it. They must have sat for a long time over it. The pen has rested in one place and made a blot.']),
  30: (S) => (!S.policy ? ['Casimir Vantreuil', '“We waited until it was dark. The chair is still out, if you’re quick. C.V.”'] : { list: ['Kesh Dunmore', '“I’m on it, I see. So are you. Look who isn’t. K.D.”'], shares: ['Casimir Vantreuil', '“I’ve asked for an extra cart to be made ready, and I hope to be laughed at for it. C.V.”'], need: ['Fen Dunmore', '“what have you done” And, under it, in a different pencil: “sorry. thank you. sorry.”'] }[three(S)]),
  40: (S) => ({ given: ['someone', { list: '“I practised being number nine today. I stood up straighter. Quill.”', shares: '“The bishop sends regards. D.L.”', need: '“Friend! Forty-one seen before supper! Worst first! I’m hoarse! P.F.”' }[three(S)]], shared: ['Quill Dunmore', '“I’ve done you a chart of when to sit down.”'], sat: ['Dmitri Lattimer', '“You laughed at the wrong bit. It was better. I’ve changed it. D.L.”'] }[S.place] || ['nobody', 'There’s nothing under the door tonight. You look twice.']),
  41: (S) => (S.line === 'given' ? ['Fen Dunmore', '“Forty people. FORTY. Who IS this Penwick? F.”'] : S.line === 'told' ? ['Auberon Penwick', '“I slept in the other room. One gets used to a sound. A.P.”'] : ['Corra Brindle', '“They say there’s a pipe going somewhere it shouldn’t. I’m only telling you what they say. C.B.”']),
  44: () => ['Hollis Quarry', '“I’ve told no one. I’ve told Ulric. Ulric doesn’t count. That’s a joke, tell Ulric. H.Q.”'],
  47: (S) => ['Brann Okafor-Hale', { brann: '“I’ve written it out. It’s four lines. How do you say four lines? B.”', ilse: '“Say my name clear. It’s got a hyphen. B.”', hush: '“Best this way. B.” It’s been folded and unfolded a good many times.' }[S.plan] || '“Shop’s shut. B.”'],
  50: (S) => (S.truth === 'hushed' ? ['Kesh Dunmore', '“I waited for one of you to say it. So did the other one. K.D.”'] : ['everyone, apparently', 'Eleven notes. They say “What time?” and “Do I need gloves?” and “I can’t lift much but I’m heavy.” One just says “FINALLY,” and has a jam stain on it.']),
  57: (S) => ['Ione Gearing', S.pledged.length >= 4 ? '“I’ve sanded the handles. You’d have had splinters. I.G.”' : '“Nobody likes to be first. Somebody has to go and stand there looking daft. I’ve found that’s usually you. I.G.”'],
  60: (S, C) => (C.G.quest.stage >= 4 ? ['Ulric Voss', '“Please find enclosed the revised figure. Please find enclosed also a biscuit. I’m not myself. U.V.”'] : ['Brann Okafor-Hale', '“There’s another winding on the seventieth. It’ll keep. I’ll oil it. B.”']),
  70: (S) => ({ rest: ['Fen Dunmore', '“I didn’t bring the key. We had supper. They told me I hold a fork like a spanner. F.”'], talk: ['Kesh Dunmore', '“I’ve a date in my diary. You’ve no idea how it bucks one up. K.D.”'], wound: ['Fen Dunmore', '“Wound them at nine. They looked at the wall. You’re right though. You are right. F.”'] }[S.kesh] || ['Kesh Dunmore', '“I notice Fen hasn’t mentioned a letter. I expect it’s in the post. K.D.”']),
  71: (S, C) => (S.lost ? ['the Watch', '“I put your name in the book next to theirs. Under ‘delivered by’. V. Hask.”'] : ['Quill Dunmore', S.rests ? '“Fen is asleep and I’m in charge and nothing has happened. This is what it’s like being a grown-up. It’s very quiet.”' : '“Fen went back to work. I’m keeping the key in my slipper.”']),
  80: (S) => (S.night === 'held' ? ['Casimir Vantreuil', '“I had my coat on. C.V.”'] : ['Bastien Rook', '“I threw the cap. I didn’t throw the other thing. I wanted you to know which.”']),
  90: (S) => ['Tamsin Whitlock', `“Letters taken in: ${Object.keys(S.last).length}. I kept the tally on your door, hope that’s all right, it’s chalk.”`],
  91: (S, C) => (S.kesh === 'talk' ? ['Kesh Dunmore', '“Full stop. K.D.”'] : C.turned ? ['the notice board', 'Somebody has copied it out for you: “Next winding: day one hundred and ten, all being well. Bring gloves.”'] : ['the notice board', 'Somebody has copied it out for you: “There will be no further windings. Thank you all for coming.”']),
  96: (S) => (S.casimir === 'house' ? ['Corra Brindle', '“Someone’s been to see me about a chair. What did you DO? C.B.”'] : ['Casimir Vantreuil', '“I have no coat, no list, and a cold. I feel remarkably well. C.V.”']),
  99: () => ['the Commons Post', 'You wrote this one yourself. You can’t remember when. “One more, then.”'],
};
{ const was = LETTERS[14]; LETTERS[14] = (S, C) => LOW_LETTERS[14](S, C) || was(S, C); }
/** A side's own letter comes before the plaza's. */
for (const d of [30, 50, 60, 70, 90]) { const was = LETTERS[d]; LETTERS[d] = (S, C) => sideLetter(S, C, d) || was(S, C); }

/** What became of people while you weren't looking. [day, who, condition, text, otherwise] */
export const NEWS = [
  [3, 'perrin', '', 'Perrin sold out of candles, and put up a sign saying so, and sold the sign.'],
  [5, 'bastien', '', 'Bastien got as far as the east lamp. Vesna walked them home the long way.'],
  [7, 'dmitri', '', 'Dmitri’s book on the last day is up to nineteen shillings. Nobody will bet under a hundred.'],
  [8, 'ione', '', 'Ione put a rail up by the stools, for people to lean on. It’s dead level. They check it each morning.'],
  [9, 'corra', '', 'Somebody left oil by the crates again. Corra has asked everyone. Everyone has denied it, Odile loudest.'],
  [12, 'hollis', '', 'Hollis lost chapter nine and found it in a bread oven. It’s now a shorter chapter.'],
  [13, 'tamsin', 'tamsin:hired', 'Tamsin did the north side alone, in the wet, and lost nothing. They’d like that written down.', 'Tamsin has been carrying things for people on the north side. No one asked them to.'],
  [15, 'corra', 'noon:yes', 'You went back to the crates at noon, as you’d said you would. Corra was in. They’d tidied.'],
  [16, 'fen', 'mender', 'The Mender’s back room took in nine people. Nine people walked home.', 'The Watch cart went out eleven times. It’s only meant for ten.'],
  [17, 'vesna', 'corra:you', 'The Watch has started sending the cart to the crates first. Vesna says it’s on the way. It isn’t.', 'Corra has moved the crates further back, out of the way of the cart.'],
  [20, 'kesh', '', 'At the twentieth winding Kesh called the time from the bench. This time the keepers didn’t pretend.'],
  [21, 'lunet', 'sallow:made', 'Two cups have been seen on the step at Weller House. Lunet says they’re both theirs.', 'Lunet has taken up embroidering very small umbrellas.'],
  [24, 'ulric', '', 'Ulric recounted the wind and got the same answer. They’ve asked Hollis to check it. Hollis got a poem.'],
  [25, 'ione', 'story:spanner', 'Ione hung a bell over The Slack Spring. It’s slightly flat. Ione says so before anyone else can.', 'Ione dropped a tray of rivets in the street. Eleven people stopped to help. Ione thanked them and went home early.'],
  [28, 'penwick', 'music', 'The music box has been wound so often that the tavern’s taken to closing late. Penwick listens from across the road.', 'Penwick has been seen pacing Copperleaf’s garden at night, with a book.'],
  [33, 'odile', 'policy:list', 'Odile has put a second set of prices on the stall, for people below the line. They’re all nought.', 'Odile has been weighing out short measures of nothing and calling it change.'],
  [34, 'vesna', 'policy:list', 'Vesna turned away nine people at the stools and learned all their names.', 'Vesna stood in the queue, in uniform, for an hour and ten minutes, and took what everyone took.'],
  [38, 'bastien', 'story:edge', 'Bastien has been giving tours of the last lamp. There’s nothing there. It’s very popular.', 'Bastien went to the last lamp on their own and stood there until Vesna came.'],
  [39, 'rosamund', 'sallow:made', 'Rosamund traded two hours of the night with Vesna, so as to be home for breakfast.', 'Rosamund walked the round twice, because it was warmer than stopping.'],
  [42, 'quill', 'policy:need', 'Quill has been put in charge of the Mender’s keys, and wears all of them. You can hear them coming.', 'Quill has counted every cobble as far as the tavern. It’s two thousand and eleven. One’s loose.'],
  [43, 'penwick', 'penwickHelps:yes', 'Penwick carried parcels with you for a morning, and got four of the doors right. They’ve asked if there’s a certificate.'],
  [45, 'perrin', 'line:any', 'Perrin sent back what Penwick paid for the oil. It came in a sock.', 'Perrin sold Penwick another cask, and didn’t sleep, and sold a mattress in the morning.'],
  [48, 'lunet', '', 'Lunet has sewn thirty-one lanterns. Eighteen of them have names in.'],
  [52, 'casimir', 'truth:any', 'Casimir took down his father’s plaque with a butter knife. There’s a pale square on the wall. People stop and read it.', 'Someone’s been cleaning the third ring’s plaque at night. Brann’s hands smell of brass polish.'],
  [53, 'hollis', '', 'Hollis read aloud at The Slack Spring. It was meant to be ten minutes. The candles went out and nobody left.'],
  [55, 'dmitri', '', 'Dmitri has started telling the bishop one in instalments, so that people will have to come back.'],
  [58, 'tamsin', '', 'Tamsin knocked on forty doors to see who’d answer. Thirty-eight did. They sat with the other two.'],
  [61, 'ulric', 'turned', 'Ulric corrected the figure on the notice board, in ink, and stood next to it all afternoon in case of questions.', 'Ulric has stopped putting the figure on the board. People come and read the space.'],
  [63, 'corra', 'story:lantern', 'Corra had tea at Lantern House. Twice. They won’t say how it was. They’ve started wearing a clean collar.', 'Corra has been sitting up with people who’ve nobody. There’s a second crate now, and a third.'],
  [64, 'brann', 'truth:hushed', 'Brann hasn’t opened the workshop since Tuesday. He says it’s his back.', 'Someone’s chalked “BEST CREW” on the workshop door. Brann has oiled the hinge and left the chalk.'],
  [68, 'fen', 'kesh:rest', 'Fen took a whole evening off. They sat on Kesh’s bench. They didn’t mend anything.', 'Fen worked through two nights. Quill has started hiding the lamp oil at ten.'],
  [70, 'rosamund', '', 'Nine lamps left on the north street. Rosamund says goodnight to the others too.'],
  [74, 'bastien', '', 'Bastien ran messages for the Watch, unpaid. They went to the last lamp and back each time, and each time came back.'],
  [76, 'odile', '', 'Odile’s stall has no prices on it at all. A few people have been quite upset.'],
  [78, 'ione', '', 'Ione held the hammer in both hands and hung one last bell, by the crates, where there’s never been one.'],
  [82, 'vesna', 'night:held', 'Vesna has hung up the staff. It’s behind the Watch House door, with a coat on it.', 'The Watch mended the two broken stools. Half the crowd turned up to hold things.'],
  [83, 'penwick', '', 'Penwick opened Copperleaf and let people take the chairs. Every street corner has a gilt chair now.'],
  [85, 'hollis', 'story:memories', 'Hollis left the Book of First Memories open on the lectern. There’s a queue.', 'Hollis wrote the last page, and then sat there with the pen up, like someone waiting for a bus.'],
  [87, 'lunet', '', 'Lunet ran out of thread and went round asking people for theirs. It took all day. They got a lot of buttons, too.'],
  [89, 'perrin', '', 'Perrin’s stall is empty. They’re minding it anyway, in case someone would like to look.'],
  [92, 'quill', '', 'Quill went to every house and told the people in it how many of them there were.'],
  [93, 'dmitri', 'strand:bishop.hat', 'Dmitri has told the one about the bishop nineteen times since the seventieth. Everybody does the last line. They all bring a hat.', 'Dmitri finished the one about the bishop. There was a silence, and then somebody at the back got it.'],
  [94, 'rosamund', '', 'Rosamund slept through a night. The whole street kept quiet for it.'],
  [96, 'brann', '', 'Brann has put every tool on the plaza back where it came from. It took him two days. He owed eleven spanners.'],
  [97, 'casimir', '', 'Casimir wound his forty clocks and gave them away. None of them agree. You can hear them all over the city, not agreeing.'],
  [98, 'corra', '', 'Corra walked across the middle of the plaza, sat down on the best bench, and was asked to budge up.'],
];

NEWS.push(...LOW_NEWS_DAYS, ...SIDE_NEWS); NEWS.sort((a, b) => a[0] - b[0]);

/** How the days between can be spent. */
export const STANCES = [
  { id: 'carry', label: 'Carry the post', text: 'You’ll walk the round, and see people.', did: (n) => `You carried ${n} parcel${n === 1 ? '' : 's'}.` },
  { id: 'mend', label: 'Sit with the ones who run down', from: 14, text: 'You’ll lend your turns to whoever needs one. Nobody will stop while you’re there.', did: (n) => (n ? `You lent your wind to ${n} ${n === 1 ? 'person' : 'people'} who had run down, and walked them home.` : 'You sat with people. Nobody ran down. It was good to have been there in case.') },
  { id: 'lamps', label: 'Keep the lamps', from: 6, text: 'You’ll go round with Rosamund and a can of oil. The streets will stay lit.', did: (n) => (n ? `You kept ${n} lamp${n === 1 ? '' : 's'} burning that would have gone out.` : 'You walked the lamps with Rosamund. None of them needed you yet. Rosamund was glad of the company.') },
  { id: 'own', label: 'Keep to yourself', text: 'You’ll stay in, mostly. Somebody may knock.', did: () => 'You kept to yourself. Twice somebody knocked, and by the time you’d got to the door they’d thought better of it.' },
];

/* ------------------------------------------------------------ endings */

/** How many pairs of hands at the winder make it the city's, not just the courier's. */
export const MANY = 12;
/** The last page: a title and a few paragraphs, from what was done and what wasn't. */
export function ending(S, C) {
  const G = C.G, turned = G.quest.stage >= 4, days = Math.round(G.reserveNow() * 100), hands = G.quest.helpers || 0;
  const known = G.citizens.filter((c) => c.trust >= 3).length, gone = G.events.stopped.length, sac = !!G.sacrifice, chose = ['rest', 'talk'].includes(S.kesh) && C.c('kesh').stopped;
  const lost = gone - (chose ? 1 : 0);
  const helped = (G.events.helped || 0) + (S.helped || 0), carried = G.courier.delivered + (S.carried || 0), lastPost = Object.values(S.last).filter((v) => v === 'sent').length;
  const here = (k) => !C.c(k).stopped;
  const out = [], side = sac ? null : sideEnding(S, C, days, turned);
  const own = (G.strands?.endings() || []).slice(0, 5).join(' '); // days of their own: hers first (strands/)
  if (side?.out) { if (own) side.paras.splice(-2, 0, own); return side; }
  let title, id;
  if (side) { id = side.id; title = side.title; out.push(...side.paras); }
  else if (turned && hands >= MANY && S.truth !== 'hushed') { id = 'hands'; title = 'Many hands'; out.push(`Midnight came, and the Heartwell didn’t stop. ${days} more days, said the needle. It was joined on now. In the morning ${here('kesh') ? 'Kesh' : 'Quill'} stood on the step and called one, and people put down whatever they were holding and came. They’ve done it every tenth day since. It adds a little less than it takes. Ulric has shown them the sum. They keep coming.`); }
  else if (turned && hands >= 1) { id = 'days'; title = 'A few more days'; out.push(`Midnight came, and the Heartwell didn’t stop. You had won it ${days} more day${days === 1 ? '' : 's'}, you and ${hands === 1 ? 'one other pair' : `${hands} other pairs`} of hands.${S.truth === 'hushed' ? ' Nobody ever learned why the winding worked, that once, when it never had before. Brann sat up all night in the workshop with the light on.' : ''} It wasn’t for ever. It was long enough for people to say the second thing, the one that comes after goodbye.`); }
  else if (sac) { id = 'spring'; title = 'One more, then'; }
  else if (known <= 3 && G.courier.delivered < 12) { id = 'nobody'; title = 'Return to sender'; out.push('The Heartwell stopped at midnight. You were a courier, and there was still a shelf of things that nobody had asked you to carry, because you hadn’t asked. People stood on the plaza a long way apart from each other. It was very orderly.'); }
  else if (three(S) === 'list') { id = 'list'; title = 'The List'; out.push('The Heartwell stopped at midnight. The List had held to the end: nobody was trodden on. The people above the line stood in good order, wound tight, with a great deal of room around them. It was the room that everybody noticed.'); }
  else if (three(S) === 'shares') { id = 'shares'; title = 'The same for everyone'; out.push('The Heartwell stopped at midnight, and because they had all had the same, for seventy days, they all slowed together. Nobody was first and nobody was left. Vesna had saved nothing back. When somebody checked, there was a tally in the Watch book, one mark for each person each day, and Vesna’s column was exactly as long as the rest.'); }
  else { id = 'need'; title = 'Whoever needs it'; out.push('The Heartwell stopped at midnight. The Mender’s book had four hundred and six names in it, and what each one had needed, and beside nearly all of them, in Fen’s handwriting, “went home”. For seventy days the wind had gone wherever it was running out. By the end that was everywhere, and Fen was allowed to sit down.'); }
  if (sac) out.push(`You gave it your own wind, all of it, the way you’d hand over a parcel. They say the core lit up like noon.${days ? ` It ran for ${days} days on that and the rest.` : ''} ${S.heir === 'tamsin' || S.heir === 'both' || S.tamsin === 'hired' ? 'In the morning Tamsin picked up the satchel from where it lay, and looked at who had been carrying it for a long time, and then did the round.' : 'Somebody put your satchel on the shelf at the Post, at the back, at the top.'}`);
  else if (side?.apart) { /* (she was somewhere else) */ }
  else if (S.with && S.with !== 'anyone' && here(S.with)) out.push(`You were standing with ${C.name(S.with)}. ${C.first(S.with)} was holding your sleeve, or you were holding theirs.`.replace(/theirs/, S.with === 'brann' || S.with === 'casimir' ? 'his' : 'theirs'));
  else if (G.atVigil) out.push('You were there, in among them, when it struck.');

  // the dilemma, in retrospect
  if (S.line === 'given') out.push(`Forty people got up and walked on what was in Penwick’s casks.${here('penwick') ? ' Penwick knows most of their names, now, and sends them cards.' : ''}`);
  else if (S.line === 'kept' && S.owned === false) out.push('In Ulric’s ledger, beside eighteen parts in a hundred, there is a neat “no”. You never saw it. It’s the only untrue thing in the book.');
  else if (S.line === 'kept') out.push('Under Copperleaf, someone read aloud to someone until midnight, on wind that eighteen other people could have used. You knew. You’ve gone on not knowing whether that was kindness.');
  else if (S.line === 'lost') out.push('Ulric never did find the eighteen parts in a hundred. There was a map with one cellar shaded in. It was still in your bag.');
  else if (S.line === 'told') out.push(`They buried Elspeth Penwick with her list of things that Auberon had lost. ${here('penwick') ? 'Penwick added one more line to it, and forgave you on a Thursday, quite suddenly, over soup.' : ''}`);
  out.push(...lowEnding(S, C, ['home', 'round', 'knock'].includes(nightOf(S))));
  if (S.kesh === 'rest') out.push('Kesh Dunmore finished the sentence. “I’ll have the window seat.” Quill was there, and says it wasn’t frightening, and Fen had not brought the key.');
  else if (S.kesh === 'talk' && chose) out.push('Kesh Dunmore called the last winding, on the ninetieth day, forty turns and not one of them late. The next evening, on the bench, with a grandchild on either side, Kesh got to the end of what they were saying.');
  else if (S.kesh === 'wound') out.push('Fen wound Kesh every night at nine, to the end, for love. Kesh never got to the last word. There was a letter about it, in pencil. You have it still.');
  else if (S.kesh === 'unsent') out.push('There was a letter for Fen, in pencil, that never got there. In all your years it’s the only one.');
  for (const l of S.losses) if (l.why && !l.still) out.push(`${C.name(l.key)} ${l.why}.`);
  if (S.lost) out.push(`${C.name(S.lost)} wasn’t there to see it. ${lost > 1 ? `${lost - 1 === 1 ? 'One other' : `${lost - 1} others`} from the plaza had stopped before the end. ` : ''}${lost > 1 ? 'Their names were' : 'Their name was'} read out first.`);
  else if (lost > 0) out.push(`${lost === 1 ? 'One person' : `${lost} people`} from the plaza had stopped before the end. ${lost > 1 ? 'Their names were' : 'Their name was'} read out first.`);
  else out.push(`Of the plaza, nobody ${chose ? 'else ' : ''}was missing. Vesna counted twice.`);

  // people
  const bits = [];
  if (S.tamsin === 'hired' || S.heir === 'tamsin' || S.heir === 'both') bits.push('Tamsin Whitlock blew Anselm’s whistle outside your door at six the next morning. It was very loud.');
  if (S.sallow === 'made' && here('lunet') && here('rosamund')) bits.push('At Weller House they knocked a door through the wall. It took an afternoon. They’d have done it years ago if either of them had mentioned it.');
  if (S.last.casimir === 'sent' && here('corra')) bits.push('Corra Brindle sat in every chair in Lantern House, one after the other, and then opened a window.');
  if (S.last.dmitri === 'sent') bits.push('The best page in the Book of First Memories is one line long.');
  if (S.last.perrin === 'sent' && here('odile')) bits.push('Odile Ember and Perrin Fallow are still haggling.');
  if (G.projects.menderOpen) bits.push('The Mender never closed its door.');
  if (G.projects.musicOn) bits.push('The music box played at The Slack Spring, and people danced to it, badly.');
  bits.push(...G.courier.ending(), ...G.stories.endings().slice(0, 4));
  if (S.clock === 'struck') bits.push(`The clock on Clockmaker Court struck midnight, and everybody heard it.${here('ione') ? ' Ione says it’s a hair sharp. Ione says that’s all right.' : ''}`);
  else if (S.clock === 'stuck') bits.push('On Clockmaker Court it was still twenty to nine.');
  if (S.beacons === 'all') bits.push('There were four lights on the roofs, and somebody had been up to trim them.');
  if ((G.high?.S.plates.length || 0) >= 9) bits.push('If you stood on the ridge of Rookery Row, with the wind right, you could hear nine brass plates, not quite together.');
  if (bits.length) out.push(bits.join(' '));
  if (own) out.push(own);
  const vow = { carry: 'You’d told Dmitri you would deliver the letters.', mend: 'You’d told Dmitri you would find someone who could mend it.', unsure: 'You’d told Dmitri you didn’t know what you’d do with a hundred days.', again: 'You’d told Dmitri you would do something else, this time.' }[S.vow];
  out.push(`${vow ? `${vow} ` : ''}You carried ${carried} parcel${carried === 1 ? '' : 's'}${helped ? `, gave away a turn of your own wind ${helped === 1 ? 'once' : `${helped} times`}` : ''}${lastPost ? `, and brought in the last post, ${lastPost} letter${lastPost === 1 ? '' : 's'}, all of ${lastPost === 1 ? 'it' : 'them'} delivered` : ''}. ${id === 'nobody' ? 'You never lost one. You never asked what was in one, either.' : 'You never lost one.'}${S.kesh === 'unsent' ? ' You only kept it.' : ''}`);
  return { id, title, paras: out, own, lead: side ? side.paras.length : 2 };
}
