/**
 * Nobody's side: the Post, and what it is for when everyone has stopped talking to each other. And looking in on whoever
 * the city is being least careful of, which anybody can do.
 *
 * Flags: post1.. · corner 'clear'|'robbed' · table 'laid'|'refused' · step 'open'|'shut' · door 'held'|'lost' · noneEnd 'door'|'post'|'knock'
 *        shut 'yes' (no side will open to her: found out and not sorry, or asked by all three and went to none), then 'no'
 */
import { FACE, MORTAL, SIDES, SIDE_NAME, alive, heart, round } from './nodes.js';

const none = (S) => !S.side && !!S.vote && !S.out && !S.double, shut = (S) => none(S) && S.shut === 'yes', open = (S) => none(S) && S.shut !== 'yes';

export const NONE_BEATS = [
  ...round({ id: 'n_post', day: 40, main: true, until: 59, when: open, hours: [6.5, 20.5], short: (k) => ({ fen: 'Take Vesna’s note to Fen', ulric: 'Take Fen’s note to Ulric', vesna: 'Take Ulric’s note to Vesna' }[k]), goal: (k) => ({ fen: 'Vesna won’t be seen at the Mender’s, so there’s a note. It’s for Fen, on the west side.', ulric: 'Fen won’t set foot in the Hall of Records, so there’s a note. It’s for Ulric.', vesna: 'Ulric has crossed the plaza to avoid the Watch House, twice. There’s a note, for Vesna.' }[k]) }, [
    ['fen', 'mender:1', 'From the Watch', [
      { do: 'give' },
      ['fen', '“Are you eating? V.” …Is this a trick? Is it an order? What does it say on the back?', 'There isn’t anything on the back.'],
      ['fen', 'We’re not speaking. We had a shouting match on the steps, I called them a coat-stand. And they’ve… Give me your pencil. No. Tell them no. Tell them, “Nearly.”'],
      { set: { post1: 'yes' }, stand: { watch: 1, mend: 1 } },
    ]],
    ['ulric', 'records:2', 'From the Mender', [
      { do: 'give' },
      ['ulric', '“How many people have I lost? You’ll know. F.” Oh dear. Oh, no. I do know. It’s four.', 'What will you put?'],
      { choose: [
        ['Put four.', [['ulric', 'Yes. They’d know if it weren’t. …I shall put it on one side of the paper. On the other I’ll put the three hundred and eighty.']], { post2: 'true' }, { stand: { share: 1, mend: 1 }, trust: { ulric: 2 } }],
        ['Put “go to bed”.', [['ulric', 'That’s not a figure. …It’s an answer, though, isn’t it? I’ll put it down. I’ll put it down in ink.']], { post2: 'kind' }, { stand: { share: 1, mend: 1 }, trust: { fen: 2 } }],
      ] },
    ], { day: 50 }],
    ['vesna', 'watch', 'From the Records', [
      { do: 'give' },
      ['vesna', 'It’s a table of how many people have been hurt at the stools. By week. It’s all noughts. They’ve ruled a line under it, and they’ve written, “Well stood.”', '…'],
      ['vesna', 'Nobody’s ever sent me a nought before. …It’s a funny thing, courier. We’re none of us speaking. And I’ve never known so much about how everybody is.'],
      { set: { post3: 'yes' }, stand: { watch: 1, share: 1 } },
    ], { main: false, eve: true }],
  ]),
  {
    id: 'n_corner', day: 50, eve: true, until: 59, when: open, who: (S, C) => C.firstOf('rosamund', 'corra', 'vesna'), spot: 'post', hours: [6.5, 19.5], label: 'You’re walking people home',
    short: 'Stop the thief, after dark', goal: 'Somebody on the north street is being stopped after dark, and relieved of their share. They’d like it to be somebody who isn’t on a side who goes. By the Watch House.',
    scene: [
      [null, 'There’s a corner on the wrong side of the rope, where the lamp’s out. Two of them. They say it’s for the common good. They don’t say which common: the Watch says ask Ulric, and Ulric says ask Fen, and Fen says hold this. I thought, who’s nobody’s? And I thought of you. I mean it nicely.', 'Walk up there'],
      ['-', 'There’s an old man against the wall, with his coat undone, being talked to very reasonably. “It’s only what’s over,” someone’s saying. “You’ll not miss it till Thursday.”'],
      { choose: [
        ['Hold the key low. “Is that yours?”', [['-', 'It’s a question. They think about it. It’s dark, and you’ve walked straight up to them, and your scarf’s the only bright thing in the street. “It’s his,” says one, finally, as though you’d caught him out in a sum. They do his coat up for him.']], { corner: 'clear' }, { all: 0.5 }],
        ['Draw it. Say nothing.', [{ fight: { foes: [{ kind: 'cudgel', n: 2 }], place: 'north', can: { spare: true, yield: true, flee: true } },
          won: [['-', 'They’re sitting in the road with their hands where you can see them. The old man does his coat up. “I was going to let them have it,” he says. “I’d no idea there was anybody else about.”'], { set: { corner: 'clear' }, all: 0.5 }],
          lost: [['-', 'They go through your bag while you’re getting your breath. They don’t take the letters. They take the wind. “It’s only what’s over,” one of them says.'], { set: { corner: 'robbed' }, energy: -0.3 }],
          talk: [['-', 'They look at the key, and then up the street, and find that they’re late for something. The old man does his coat up.'], { set: { corner: 'clear' }, all: 0.5 }] }]],
      ] },
    ],
    miss: { corner: 'robbed' },
  },
  {
    id: 'n_table', day: 60, main: true, only: true, fetch: { who: 'tamsin', at: 19, line: 'There are three people at The Slack Spring who each think that they’re having supper with you. They’ve all seen each other. Nobody’s ordered.' }, when: (S) => open(S) && !S.was && S.order !== 'sold', who: (S, C) => C.firstOf('odile', 'dmitri', 'perrin'), spot: 'slack:0', hours: [15, 23], soon: 'three people have booked the same table', label: 'All three of them?', title: 'The Slack Spring',
    short: 'Supper with all three of them', goal: 'Vesna, Ulric and Fen have each sent word that they’d like you for supper at The Slack Spring. Separately. At the same time.',
    scene: [
      [null, 'I’ve got the Watch by the door, the ledger under the clock, and the Mender in the kitchen, seeing to the cook. They’ve all said “a table for two”. I’ve put out one table. I thought I’d see what you did.', 'Sit down at it'],
      (S, C) => ({ choose: [
        ...['watch', 'share', 'mend'].filter((x) => alive(C, FACE[x])).map((x) => [`Go over to ${C.first(FACE[x])}. “All right. I’m with you.”`, [[FACE[x], { watch: 'You are? Now? …I’ve ordered for one. I’ll have them bring another fork.', share: 'I had prepared eleven reasons. I’m on the first. …Oh. Thank you. I’ll keep the others.', mend: 'What? Yes. Good! Hold his head.' }[x]]], { side: x, table: 'joined' }, { power: x, stand: { [x]: 3, ...Object.fromEntries(['watch', 'share', 'mend'].filter((y) => y !== x).map((y) => [y, -2])) } }]),
        ['Call them all over. “It’s one table. Sit.”', ['watch', 'share', 'mend'].every((x) => C.stand(x) >= 0) ? [
          ['-', 'It’s the longest soup you’ve ever eaten. Nobody says anything until the bread.', '…'],
          ['vesna', 'You wrote “Nearly”.', '…'], ['fen', 'I was nearly eating. …You sent them a nought, I heard. Ulric. I didn’t know you did noughts.', '…'],
          ['ulric', 'I do them best of all. I’ve so little practice.', '…'],
          ['-', 'It doesn’t settle anything. They argue until the lamps are turned down. But they argue across the salt, and each of them has somebody else’s bread. You go home, and nobody’s asked you for anything.'],
          { set: { table: 'laid' }, stand: { watch: 1, share: 1, mend: 1 }, all: 1 },
        ] : [['-', 'They come, and they stand behind the chairs. Somebody says something about the thirtieth. Somebody else says something about a coat-stand. The soup’s still there when they’ve gone, three bowls, with a skin on.'], { set: { table: 'spoiled' } }], {}, {}],
        ['Eat your supper by yourself.', [['-', 'It’s good soup. You’re aware, from three directions, of being looked at the way you’d look at a letter that you’d sent, and that had come back.', '…'], [null, 'They’ve paid, and gone. All three. They held the door for each other. …I’d not go knocking on any of those tomorrow.']], { table: 'refused', shut: 'yes' }, { stand: { watch: -2, share: -2, mend: -2 } }],
      ] }),
    ],
    miss: { table: 'refused', shut: 'yes' }, missDo: 'shutOut', missToast: 'Three people waited for you at The Slack Spring last night, at three tables. They went home together. This morning nobody’s door is open to you.',
  },
  {
    id: 'n_back', day: 60, main: true, until: 79, when: (S, C) => shut(S) && (S.at.shut || 0) < C.G.day, who: (S, C) => C.firstOf('dmitri', 'odile', 'perrin'), spot: 'slack:0', hours: [8, 21.5], label: 'Is there any soup?', title: 'The Slack Spring',
    short: 'See if The Slack Spring’s open', goal: 'No door in the city opens when you knock. There’s always The Slack Spring.',
    scene: [
      [null, 'I’m not talking to you. I’ve been asked not to, by three different people. It’s the first thing they’ve agreed on since the thirtieth. You ought to be proud.', 'Is there anywhere I can sit?'],
      [null, 'Not where I’d have to see it. …There’s a hatch, round the back. Or there’s going and saying that you’re sorry. I’m told it’s very quick, and you feel sick for a week.'],
      { choose: [
        ['Go and say it. At all three doors.', [(S, C) => ['-', `It takes the whole afternoon. ${[['vesna', 'Vesna hears it standing up.'], ['ulric', 'Ulric writes it down, and gives you the paper.'], ['fen', 'Fen says “fine,” through a door.']].filter(([k]) => alive(C, k)).map(([, t]) => t).join(' ')} Nobody says that you’re forgiven. But there’s a chair, after that, at the end, in the draught.`]], { shut: 'no' }, { stand: { watch: 2, share: 2, mend: 2 } }],
        ['Go round to the hatch.', [['-', 'It’s good soup. You have it standing up, in the yard, with the bag on. You’ve still got a round. Nobody will hand you anything, so you take what’s been left out on steps, and you put it through slots, and you know every door in the city by the paint.']], { hatch: 'yes' }, { energy: 0.1 }],
      ] },
    ],
  },
  /* ---------------------------------------------------------- whoever isn't being looked after, in any life */
  {
    id: 'lookin', day: 60, main: true, until: 69, when: (S, C) => !!S.mark && !!S.danger[S.mark] && alive(C, S.mark) && !(S.side === 'watch' && S.mark === 'corra') && !(S.side === 'share' && S.mark === 'ulric') && !(S.side === 'mend' && S.mark === 'fen'), who: (S) => S.mark, spot: 'benches:4', hours: [6.5, 21], label: 'I was passing',
    short: (S, C) => `Look in on ${C.first(S.mark)}`, goal: (S, C) => `${C.first(S.mark)} has been seen sitting down a good deal, and won’t see the seventieth like that. Look in on them, by the benches.`,
    scene: [
      (S) => [S.mark, { dmitri: 'Don’t get up. I shan’t. I’ve told my legs a joke and I’m waiting for them to get it.', perrin: 'Friend. Sit. I’ve nothing to sell you. I’ve been trying to think of a price for that.', lunet: 'I’ve threaded this needle. It took me the whole morning. Would you look at it? I’m so proud of it. I can’t lift it.', bastien: 'I’m not tired. I’m resting on purpose. It’s training.', corra: 'You’ve got a passing sort of face on. You weren’t passing.' }[S.mark] || 'I’m perfectly all right. I’ve only sat down. …I sat down yesterday.', '…'],
      ['-', 'You listen. It’s the tick you’d know anywhere by now: quick, and light, with nothing behind it. There’s a week in it, perhaps. Not more, the way things are being shared out.'],
      (S) => ({ choose: [
        ['Come by every morning, and give them a turn of yours.', [['-', 'So that’s what you do. You don’t talk much. By the fourth day there’s a chair put out for you.'], { safe: S.mark }], { looked: 'gave' }, { trust: { [S.mark]: 4 }, energy: -0.3 }],
        [S.side ? `Tell ${SIDE_NAME[S.side]}. They’ll have to find it from somewhere.` : 'Tell everyone. Vesna, Ulric, Fen. Make them argue over it.', [['-', S.side && (S.standing[S.side] || 0) < 0 ? 'You tell them. They say they’ll make a note of it. You can see the note from where you’re standing. It’s quite a long note, and it’s got a good many names on it.' : 'You tell them, and you go on telling them, and you stand there. It’s remarkable what a person can find when somebody’s standing there.'], S.side && (S.standing[S.side] || 0) < 0 ? null : { safe: S.mark }].filter(Boolean), { looked: 'told' }, { trust: { [S.mark]: 2 } }],
        ['Sit with them a while. It’s all there is.', [['-', 'It’s a good bench. The light goes round. Neither of you says that you’ll see each other on the seventieth.']], { looked: 'sat' }, { trust: { [S.mark]: 3 }, hours: 0.5 }],
      ] }),
    ],
  },
  /* ---------------------------------------------------------- the last ten days */
  {
    id: 'n_step', day: 80, main: true, until: 89, when: none, who: 'tamsin', spot: 'home', hours: [6.5, 16.5], label: 'What’s all this on my step?',
    short: 'See who’s on your doorstep', goal: 'There are eleven people on your doorstep, and Tamsin is giving them numbers.',
    scene: [
      ['tamsin', 'They’re not on a list. They fell out with somebody. They’re not ill enough. So they’ve come to the Post. I said we’d keep them till called for. That’s right, isn’t it? That’s what it says on the shelf.', '“To be kept till called for.”'],
      ['tamsin', 'I know it’s only for parcels.'],
      { choose: [
        ['Open the door. Clear the big table.', [['-', 'It’s a small house. It was built for somebody who was never in. By the evening there’s a person on every stair, and somebody has found the good lamp, and there’s a smell of other people’s coats.', '…'], ['tamsin', 'I’ve labelled them. Only on the coat. …Only so they’d know they were addressed to somewhere.']], { step: 'open' }, { all: 1, trust: { tamsin: 3 } }],
        ['Find each of them somewhere. One by one.', [['-', 'It takes all day. You know every door in the city, and who’s behind it, and who’d say yes if they were asked by somebody holding a hat. Eleven doors. It’s a good round.']], { step: 'placed' }, { trust: { tamsin: 2 }, stand: { watch: 1, share: 1, mend: 1 } }],
        ['I’ve only the one bed, Tamsin.', [['tamsin', 'Right. Yes. I’ll walk them back.', '…'], ['-', 'Tamsin gives them all their numbers to keep. You don’t know why that’s the part you mind.']], { step: 'shut' }, { trust: { tamsin: -2 } }],
      ] },
    ],
    miss: { step: 'shut' },
  },
  {
    id: 'n_door', day: 90, main: true, only: true, after: ['winding90'], when: none, who: 'tamsin', spot: 'home', hours: [13, 22], label: 'Why are you whispering?', title: 'Rookery Row',
    short: 'Go to Tamsin, at your door', goal: 'The grey has got into the streets. Tamsin’s standing with their back against your front door.',
    scene: [
      ['tamsin', 'It’s at the end of the street. It’s got a bag on. It’s going to every house. It gets to the door, and it stops, and then that’s that one done. It’s doing it in ORDER. It’s doing my round.', '…'],
      (S) => ['-', `${{ open: 'There are eleven people behind that door, and a kettle.', placed: 'There’s somebody behind every one of those doors that you put there yourself.', shut: 'There are lights in some of those houses.' }[S.step] || 'There are lights in some of those houses.'} You can see it now. It’s got no face to speak of. It’s got a very good walk. ` + MORTAL],
      { choose: [
        ['Draw the key, and go and meet it.', [{ fight: { foes: [{ kind: 'grey', n: 2, level: 2 }], place: 'home', mortal: true, can: { flee: true } },
          won: [['-', 'It lets go of its bag, and there’s nothing in it. There’s nothing in any of it. The street’s only a street, with a lot of frost. Somebody opens a door, and says, “Was that the post?”', '…'], ['tamsin', 'It is now.'], { set: { door: 'held' }, all: 1 }],
          lost: [['-', 'You come to on your own stairs. Tamsin’s got the door shut, and a chair against it, and is sitting on the chair. “It’s gone round,” says Tamsin. “It did number six. I’m sorry. I couldn’t do number six.”'], { set: { door: 'lost' } }],
          talk: [['-', 'You meet it in the middle of the street, and you don’t get out of its way. You never have, for anybody, with a bag on. It stands there. It’s nearly light when you notice it’s only frost.'], { set: { door: 'held' }, all: 1 }] }]],
        ['Get everyone out of the back, and shut the street.', [['-', 'It takes until midnight. You leave the door on the latch. It would have felt wrong to lock it.']], { door: 'lost' }, { trust: { tamsin: 2 } }],
      ] },
    ],
    miss: { door: 'lost' },
  },
  {
    id: 'n_last', day: 96, main: true, only: true, when: none, who: 'tamsin', spot: 'crates', hours: [6, 21], label: 'What do we do with the last four days?',
    short: 'Help Tamsin sort the days', goal: 'Tamsin has turned out the bag, and sorted what’s left of the days into two piles. By the crates, on the north side.',
    scene: [
      (S) => ['tamsin', S.shut === 'yes' ? 'I’ve asked at every door if they’d have you in. They all said that I could come in. …We could do the round, right up to midnight, even so. Or we could open the old Post Office, and light the stove, and see if anybody comes. We can’t do both. I tried it with two bags.' : 'I’ve worked it out. We could do the whole round, every door, right up to midnight. Everybody would have had one more knock. Or we could stop. We could open the old Post Office, and light the stove, and be somewhere people could come. We can’t do both. I’ve tried it with two bags.'],
      (S) => ({ choose: [
        S.shut === 'yes' ? ['Do the round. Every door. I’ll knock, and I won’t wait.', [['tamsin', 'They won’t open. I’m only saying.', 'I know. Twice, so that they’ll know it isn’t the wind.'], ['tamsin', 'What’ll you say?', 'What I noticed on the way.']], { noneEnd: 'knock' }, { trust: { tamsin: 2 } }] :
        ['Do the round. Every door.', [['tamsin', 'Yes! I mean, yes. I’ll take the hill.', 'You hate the hill.'], ['tamsin', 'I know. That’s why.']], { noneEnd: 'post' }, { trust: { tamsin: 2 } }],
        ['Open the doors. Light the stove.', [['tamsin', 'It’ll need sweeping. It’ll need a sign.', 'What’ll you put?'], ['tamsin', '“Open.” …I might put “Come in”. In case they only read it.']], { noneEnd: 'door' }, { trust: { tamsin: 2 }, all: 1 }],
      ] }),
    ],
    miss: { noneEnd: 'post' },
  },
  {
    id: 'n_end', day: 100, main: true, only: true, when: none, place: 'board', hours: [8, 18.8], label: 'Take down your notice', title: 'The notice board',
    short: 'Read what’s on your notice', goal: 'Your notice is still up on the board, by The Slack Spring. There’s something written on it.',
    scene: [
      (S, C) => ['-', S.shut === 'yes' ? '<b>EVERYTHING WILL ARRIVE.</b> And underneath, in pencil, so small that you have to come right up to it: “Are you all right?” It isn’t signed. Somebody’s had a go at rubbing it out.' : `<b>EVERYTHING WILL ARRIVE.</b> And underneath, in pencil, in different hands: ${['“It did.”', alive(C, 'vesna') ? '“Confirmed. V. Hask, Sgt.”' : null, alive(C, 'ulric') ? '“Substantially. U.V.”' : null, alive(C, 'fen') ? '“left knee much better”' : null, S.table === 'laid' ? '“We should have soup again.”' : null].filter(Boolean).join(' ')}`],
      { choose: [
        ['Leave it up.', [['-', 'It isn’t in anybody’s way.']], { notice100: 'up' }, { all: 0.5 }],
        ['Fold it up, and put it in the bag.', [['-', 'It’s addressed to you, when you think about it. It’s the only thing in there that is.']], { notice100: 'kept' }, { all: 0.5 }],
      ] },
    ],
  },
];

export function noneEnding(S, C, days, turned) {
  if (S.noneEnd === 'knock') return { id: 'none-knock', apart: true, title: 'Knocked back', paras: [
    `${heart(turned, days)} You’d done every door in the city by then, and not one had opened. ${S.found ? 'You’d told two lots of people that you were theirs.' : 'You’d been asked to three tables, and gone to none.'} So you’d knocked, twice, and said who it was, and that there was nothing today, and whatever you had noticed on the way: a loose slate, a lamp that wanted oil, that it sounded as if next door had a cough. And then you’d gone on to the next.`,
    'It was nearly twelve when somebody knocked back. It was only twice, on the inside of a wall. It’s what one does, to say that one has heard. Then there was one over the road; and it went off down Rookery Row and round by the tavern, house after house, all of them behind a shut door. You stood in the middle of the street with your sore knuckles, and listened to it go the whole way round the city and come back.',
    'Nobody opened. It’s the best post you ever had.',
  ] };
  if (S.noneEnd === 'door') return { id: 'none-door', title: 'Come in', paras: [
    `${heart(turned, days, 'won by hand, by people who weren’t speaking to each other')} The old Post Office had its lamps lit and its doors propped open with a sack of string, and it was full. There were people on the counter. There were people in the pigeonholes, the small ones. ${S.step === 'open' ? 'Eleven of them had labels on.' : ''} Vesna’s lot were by the stove and Ulric’s lot were by the window and Fen’s lot were lying down, and by eleven you couldn’t have said which was which.`,
    S.found || S.shut ? 'You’d thought that nobody would come. You’d put out the one cup. They came because it was warm, and they stayed because it was full, and nobody said a word about any of it. It turned out that there was room.' : 'You’d never taken anybody’s side. You used to think that meant standing in the middle by yourself. It turned out that there was room.',
  ] };
  return { id: 'none-post', title: 'One more knock', paras: [
    `${heart(turned, days, 'won by hand, by people who weren’t speaking to each other')} You were on the hill at the time, between one door and the next. You had done all of them but four. At every one you’d knocked, and somebody had come, and you’d said, “Nothing today. I only wanted to see how you were.” It took a long time. Nobody would let you go.`,
    `${alive(C, 'tamsin') ? 'Tamsin did the last four, in the dark, by feel. They were all in.' : 'The last four had left a lamp in the window.'} ${S.table === 'laid' ? 'Vesna, Ulric and Fen were sitting on the same step, with one blanket.' : 'Nobody had made anything up with anybody. But everyone had heard, that night, from someone, how the others were.'}`,
  ] };
}
