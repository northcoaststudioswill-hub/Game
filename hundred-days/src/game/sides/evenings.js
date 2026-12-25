/**
 * Two things. Whoever handed one side's city to another on the sixtieth is the only person who has been in both: `x_half` is
 * somebody from the side she left, who can see what is wrong with the new one and can't go and say so. And the hundredth
 * evening, for lives that don't spend it standing at the Heartwell with everybody else (`nightOf`, nodes.js): a walk of a minute,
 * a line at each stop.
 *
 *   home    the Watch's, when the order was hers: everybody is in, and she tries the handles       gate 'home'
 *   round   the Same Share's, when she carried it all: next door is always worse off                shared 'round'
 *   after   the Menders', when she kept the key: nobody has looked at who is holding it             stopit 'queue'
 *   walk    to and fro between the side she left and the side she took                              both 'yes'
 *   knock   nobody's, with every door shut                                                          noneEnd 'knock'
 *
 * Flags: was (the side she left) · ways 'carried'|'no' · both 'yes' · lastDoor 'own'|'knocked' · nextDoor 'laid'|'kept' · lastAfter 'let'|'not'
 */
import { FACE, SIDE_NAME, alive, heart, nightOf } from './nodes.js';

const EVE = [19.2, 23.8], on = (n) => (S) => nightOf(S) === n;
/** A stop on the way: one door, one page. */
const stop = (night, id, after, place, label, title, short, goal, scene) => ({ id, day: 100, main: true, only: true, timed: true, soon: 'the last evening', after, when: on(night), place, hours: EVE, label, title, short, goal, scene });
const before = (words) => (S, C) => (C.G.hour < 19 ? 'The hundredth day. It’s yours, until it gets dark.' : words);

/** What somebody can see from the far side of the plaza: by who is looking, and at whom. */
const SEES = {
  watch: { share: 'They’ve all sat down on the one side of that table. If there was ever a push they’d go over like a fence.', mend: 'There’s a man on that gantry with nobody holding the bottom of the ladder.' },
  share: { watch: 'There are seventeen numbers on that board. Nobody has asked the eighteenth if they’re short.', mend: 'It’s the same six people on those cots each evening. Nobody’s noticed. One would need to be keeping a list.' },
  mend: { watch: 'That sentry’s been on for nine hours. He’s not standing, he’s propped.', share: 'They all go down at four. All of them, together! Half of them want to have it at two. It isn’t hard!' },
};
const SHY = { watch: 'I’m not here. I’m on my way past.', share: 'I happened to be passing, with a ledger.', mend: 'I’m not stopping.' };
const CANT = { watch: 'I’d have to go over there, and say it, and they’d look at the hat.', share: 'It would take one sentence. We’re not on terms.', mend: 'No, I won’t tell them. They’ve got my tap. YOU gave them my tap.' };
/** The last evening: a message from the side she left, and the answer to it. */
const OVER = {
  watch: ['There’s a draught where your lot are standing. I’m only mentioning it. You might go and mention it.', 'There’s soup, and it’s hot, and I’m not to say who sent it. Tell them that nobody sent it.'],
  share: ['By my count there are eleven blankets on this side, and nine people. I thought that somebody might care to know. Somebody over there.', 'Did they? Would you say that we’ve a bench to spare? A whole bench. I’ve measured it.'],
  mend: ['Somebody over there’s got a cough. I can hear it from here. Tell them to sit down, and breathe out slowly. Go on.', 'Well, tell THEM there’s one on their side with his laces undone, in the dark, and — just tell them.'],
};
const left = (S, C) => C.firstOf(FACE[S.was], 'tamsin'), took = (S, C) => C.firstOf(FACE[S.side], 'quill');

export const EVENING_BEATS = [
  {
    id: 'x_half', day: 70, main: true, until: 89, when: (S, C) => !!S.was && !!S.side && S.was !== S.side && !S.out && alive(C, FACE[S.was]), who: (S) => FACE[S.was], spot: (S) => ({ watch: 'rule~numbers', share: 'rule~table.end', mend: 'rule~steps' }[S.side]), hours: [6.5, 20.5], label: 'Can I help you?',
    short: (S, C) => `See what ${C.first(FACE[S.was])} is looking at`, goal: (S, C) => `${C.name(FACE[S.was])} hasn’t spoken to you since the sixtieth, and has been standing about on the wrong side of the plaza all morning. ${{ watch: 'By the board with the numbers.', share: 'At the end of the long table.', mend: 'By the steps of the Heartwell.' }[S.side]}`,
    scene: [
      (S) => [null, `${SHY[S.was]} …${SEES[S.was]?.[S.side]}`, 'You could tell them.'],
      (S) => [null, CANT[S.was]],
      { choose: [
        ['I’ll take it over.', [
          (S, C) => ['-', `So you do. It’s forty yards. You say whose idea it was. ${alive(C, FACE[S.side]) ? C.first(FACE[S.side]) : 'Somebody'} says “Hm.” And then they do it.`, '…'],
          ['-', 'You take the “Hm” back. It’s the first thing that you’ve carried for this lot since the sixtieth. After that there’s something most days.'],
        ], { ways: 'carried' }, { all: 0.5 }],
        ['It isn’t your city any more.', [(S) => [null, { watch: 'No. I’d noticed. …I’ll stand over here, then, and not look.', share: 'No. I beg your pardon. It’s only that I’d got into the way of counting it.', mend: 'It’s not a CITY. It’s PEOPLE. …Oh, go away.' }[S.was]]], { ways: 'no' }, {}],
      ] },
      (S) => ({ stand: { [S.was]: S.ways === 'carried' ? 2 : -1 } }),
    ],
    miss: { ways: 'no' },
  },

  /* ---------------------------------------------------------- everybody in */
  stop('home', 'e_home1', undefined, 'records', 'Try the handle', 'The Hall of Records', 'Try the doors', before('Everybody’s in. You said so. Go round, and try the handles. The Hall of Records first.'),
    [['-', 'It’s locked. There’s a lamp, and the shadow of somebody with a book. The shadow stops reading. “We’re in!” it says. “We’re all in, thank you!”']]),
  stop('home', 'e_home2', ['e_home1'], 'tavern', 'Try the handle', 'The Slack Spring', 'Try The Slack Spring', 'Try the handle of The Slack Spring, on the south side.',
    [['-', 'It’s locked. You can see the chairs, up on the tables, with their legs in the air. You’d never seen that in your life. You’d always supposed that somebody did it.']]),
  stop('home', 'e_home3', ['e_home2'], 'gauge:2', 'That’s all of them', 'The Heartwell', 'Go back to the Heartwell', 'That’s every door but yours. The Heartwell’s on your way home.',
    [['-', 'There’s nobody here at all. It’s been swept. You can hear the rings, and the gaps, and forty clocks through forty walls.'],
      { choose: [
        ['Go home, and try your own.', [['-', 'It’s on the east side. It’s ten to twelve. You go the long way round.']], { lastDoor: 'own' }],
        ['Knock on somebody’s.', [['-', 'You pick the one with the most lamps. You can hear them all stop talking.']], { lastDoor: 'knocked' }],
      ] }, { do: 'midnight' }]),

  /* ---------------------------------------------------------- next door */
  stop('round', 'e_round1', undefined, 'records', 'Knock', 'The Hall of Records', 'Take it round', before('The last of the wind’s in your bag. Somebody must be short. Try the Hall of Records. Half of the north side is sleeping in there, since the grey had their houses.'),
    [(S, C) => ['-', alive(C, 'penwick') ? '“For us? Oh, my dear, no,” says Auberon Penwick. “I’m only sitting down. You want the Mender’s. They’ve been on their feet all week.”' : '“Not for us,” says somebody. “We’re only sitting down. You want the Mender’s. They’ve been on their feet all week.”']]),
  stop('round', 'e_round2', ['e_round1'], 'mender', 'Knock', 'The Mender’s', 'Try the Mender’s', 'Try the Mender’s, on the west side.',
    [(S, C) => ['-', alive(C, 'fen') ? 'Fen puts a hand on the bag, and takes it off again as if it were hot. “Me? I’m FINE. There’s a watchman out there been standing since Tuesday. Go and give it to them.”' : '“Me? I’m fine,” says Quill, who’s holding the door up, or the other way about. “Give it to the Watch. They’ve been standing since Tuesday.”']]),
  stop('round', 'e_round3', ['e_round2'], 'tavern', 'Knock', 'The Slack Spring', 'Try The Slack Spring', 'Try The Slack Spring, on the south side. The Watch have been in there since they lost their own house.',
    [(S, C) => ['-', alive(C, 'vesna') ? 'Vesna Hask looks at the bag, and straightens up, a bit at a time. “I’ve had mine. …I haven’t. But there’s somebody next door who —”' : 'Somebody in a cap looks at the bag, and straightens up, a bit at a time. “I’ve had mine. …I haven’t. But there’s somebody next door who —”', 'I’ve been next door.'],
      ['-', 'It’s twenty to twelve. It weighs just what it did when you set out.'],
      { choose: [
        ['Put it down on the long table, where they can see it.', [['-', 'You can see it from every window. You can see them all, looking at it.']], { nextDoor: 'laid' }],
        ['Try next door.', [['-', 'It’s the job.']], { nextDoor: 'kept' }],
      ] }, { do: 'midnight' }]),

  /* ---------------------------------------------------------- after you */
  {
    id: 'e_after', day: 100, main: true, only: true, timed: true, soon: 'the last evening', when: on('after'), who: (S, C) => C.firstOf('quill', 'fen', 'brann'), spot: 'rule~ward', hours: EVE, label: 'Who’s next?', title: 'The hundredth night',
    short: (S, C) => (C.G.hour < 19 ? 'Be at the awning by nightfall' : 'See to the queue'), goal: before('There’s a queue at the awning. You’ve got the key.'),
    scene: [
      ['-', 'It’s a good queue. It’s the best you’ve ever had. They’re all telling each other to go first.'],
      { choose: ['The mason, who’s shouting.', 'The seamstress, with the limp.', 'The porter. He’s gone quiet.'].map((t) => [t, [['-', 'Quarter turns. You hum. They go away pinker, and somebody else sits down, and you see to them. You see to the one after that.', '…'], ['-', '“After you,” you say, to a woman who went home some time ago. You say it again.', '…']]]) },
      [null, 'It’s the ones who say “after you”. It’s on the WALL. It’s been on the wall since the FORTIETH.', '…'],
      ['-', 'You’d thought that you were leaning on the post. It turns out that the post has been holding you up. Then there’s a cot, and it’s yours, and somebody has you by the wrist, with their thumb under.'],
      { choose: [
        ['Let them.', [['-', 'It’s only a quarter turn. Then it’s somebody else’s quarter turn. They’ve all got such cold hands, and they’re all being so careful.']], { lastAfter: 'let' }],
        ['“There are nine people outside.”', [(S, C) => ['-', `“There are four HUNDRED people outside,” says ${C.first(C.firstOf('fen', 'quill', 'brann'))}. “They’re outside because you’re in here. Lie DOWN.”`]], { lastAfter: 'not' }],
      ] }, { do: 'midnight' },
    ],
  },

  /* ---------------------------------------------------------- to save you the walk */
  {
    id: 'e_walk1', day: 100, main: true, only: true, timed: true, soon: 'the last evening', when: on('walk'), who: left, spot: 'north', hours: EVE, label: 'You’re all over here, then', title: 'The hundredth night',
    short: (S, C) => (C.G.hour < 19 ? 'Be at the Heartwell by nightfall' : `See ${C.first(left(S, C))}, on the north side`), goal: before('Everybody has come. They’re standing in two lots, with the Heartwell between them. Start with the ones you left. They’re on the north side.'),
    scene: [(S) => [null, OVER[S.was]?.[0] || 'Would you tell them there’s room over here?', 'I’ll tell them']],
  },
  {
    id: 'e_walk2', day: 100, main: true, only: true, timed: true, after: ['e_walk1'], when: on('walk'), who: took, spot: 'benches', hours: EVE, label: 'I’ve a message. From over there', title: 'The hundredth night',
    short: (S, C) => `Tell ${C.first(took(S, C))}`, goal: (S, C) => `Take it across to ${C.first(took(S, C))}, by the benches.`,
    scene: [(S) => [null, OVER[S.side]?.[1] || 'Did they? Tell them there’s room over here, as well.', 'I’ll tell them']],
  },
  {
    id: 'e_walk3', day: 100, main: true, only: true, timed: true, after: ['e_walk2'], when: on('walk'), who: left, spot: 'gauge:2', hours: EVE, label: 'I was just coming to tell you', title: 'The hundredth night',
    short: 'Take the answer back', goal: (S, C) => `Take the answer back to ${C.first(left(S, C))}.`,
    scene: [
      [null, 'I thought I’d save you the walk.', '…'],
      ['-', 'They’ve got a blanket under each arm. Behind them there’s somebody else, with a chair, and behind that there’s everybody. Nobody told them to. And over your shoulder you can hear the other lot, getting up.'],
      { choose: [
        ['Deliver it anyway.', [[null, 'I heard. It’s not a big plaza. …Go on. I’d like to have it from you.']], { walk: 'told' }],
        ['Get out of the way.', [['-', 'You stand by the gauge, with your mouth open, and an answer in it. They go by on both sides.']], { walk: 'let' }],
      ] }, { do: 'midnight' },
    ],
  },

  /* ---------------------------------------------------------- knocked back */
  stop('knock', 'e_knock1', undefined, 'tavern', 'Knock, twice', 'The Slack Spring', 'Do the round', before('Every door there is left. Knock, and don’t wait. The Slack Spring first, on the south side.'),
    [['-', 'The lamp behind the blind goes out. Somebody’s standing very still, on the other side. You tell the door that it’s only the Post, that there’s nothing today, and that the lamp on the corner wants oil.']]),
  stop('knock', 'e_knock2', ['e_knock1'], 'records', 'Knock, twice', 'The Hall of Records', 'Knock at the Hall of Records', 'Knock at the Hall of Records.',
    [['-', 'Nothing. Then a small scratching noise. Somebody is writing down the time. You tell the door that it’s got a slate loose, over the porch, and to mind it.']]),
  stop('knock', 'e_knock3', ['e_knock2'], 'mender', 'Knock, twice', 'The Mender’s', 'Knock at the Mender’s', 'Knock at the Mender’s, on the west side.',
    [['-', '“We’re shut,” says somebody. It’s never been shut. You say that you know. You say it sounds as if next door’s got a cough.']]),
  stop('knock', 'e_knock4', ['e_knock3'], 'home', 'Knock, twice', 'Rookery Row', 'Go home', 'That’s all of them. Go home, to Rookery Row.',
    [(S) => ['-', `${S.step === 'open' ? 'There’s only your own left, and that’s got eleven people behind it who’d open to anybody. You knock on it as well. It seems only fair.' : 'There’s only your own left. You knock on that as well. You couldn’t say why.'} And you’ve got your key out when you hear it.`, 'Listen'], ['-', 'Two knocks. It’s on the left, from the inside, low down on the wall.'], { do: 'midnight' }]),
];

/** The two cities, and what had become of the things in them. */
const JOIN = { 'share watch': 'Somebody had used the rope to mend the legs of the long table.', 'mend watch': 'They’d put the rope on the hoist, and the sentry boxes made two very good cupboards for bandages.', 'mend share': 'They’d pushed the cots up to the end of the long table, and in the dark you couldn’t tell who was ill and who was having supper.' };
export function bothEnding(S, C, days, turned) {
  return { id: 'both', apart: true, title: 'To save you the walk', paras: [
    `${heart(turned, days)} There’d been two cities, and you were the only one who’d lived in both. You knew where they each kept the cups. By then you’d have been hard put to it to find the join. ${JOIN[[S.was, S.side].sort().join(' ')] || ''}`,
    'You’d carried eleven messages across that plaza since it got dark, forty yards there and forty back. You never delivered the twelfth. They’d begun coming over with them by themselves. It’s the only time that you’ve been glad to be out of a job.',
    `${SIDE_NAME[S.was][0].toUpperCase()}${SIDE_NAME[S.was].slice(1)} never altogether forgave you for the sixtieth, and ${SIDE_NAME[S.side]} never altogether trusted you after it. They’d each of them kept you a seat.`,
  ] };
}
