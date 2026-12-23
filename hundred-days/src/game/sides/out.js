/**
 * The way out. In a life where she knows what each side knew, she can put it to the council whole: let go the ring, sit
 * the city down and pass one winding round it, and mend the catch while everything is stopped. It needs everybody, and
 * everybody can still be lost.
 *
 * Flags: out 'council' then 'done' · words 'said' · sat 'good'|'poor' · tooth 'cast' · quarrel 'mended'|'raw' · hands: who holds the lamp
 */
import { MORTAL, alive, down } from './nodes.js';

const out = (S) => !!S.out;
const NEW = 'That’s new. In all your lives you’ve never heard anybody say that.';

export const OUT_BEATS = [
  {
    id: 'o_words', day: 40, main: true, until: 59, when: out, who: (S, C) => C.firstOf('casimir', 'vesna'), spot: 'records:0', cast: { vesna: 'records:1' }, hours: [7, 21], label: 'Have you opened the drawer?',
    short: 'See who opened the drawer', goal: 'You told them there were words in a drawer. Somebody has had it out. The Hall of Records.',
    scene: [
      [null, 'It was there. It was exactly where you said, under two pages about polish. I’d been so hoping that you were mad.', 'Can you say it?'],
      [null, 'In here, yes. In a room. I’ve tried it in the bath. It’s that it has to be loud. It’s that they’ll all be there, all of them, that close, when it lets go.', '…'],
      ['vesna', 'I’ve got the other half. “It is not ours to hold.” I keep wanting to say “sir” at the end.'],
      { choose: [
        ['Say it now. Out here, on the steps.', [['-', 'It comes out in two different sizes. Somebody going past with a barrow looks round. “What isn’t?” they say.', '…'], ['-', NEW]], { words: 'said' }, { stand: { watch: 1 }, trust: { casimir: 2, vesna: 2 } }],
        ['You’ve said harder things. You just don’t remember.', [[null, 'Have I? …Were you there?', 'Every time.'], ['-', 'It’s a while before anybody speaks. Nobody asks how many times. They look at your scarf, and at your hands, as if there’d be a number on you somewhere.']], { words: 'told' }, { uncanny: 2, trust: { casimir: 3, vesna: 1 } }],
      ] },
    ],
  },
  {
    id: 'o_sit', day: 50, main: true, until: 59, when: out, who: (S, C) => (alive(C, 'nettle') ? 'nettle' : C.firstOf('ulric', 'corra', 'dmitri')), spot: 'heart:1', cast: { ulric: 'heart', corra: 'heart:3', dmitri: 'heart:4' }, hours: [6.5, 19.5], label: 'Everybody hold hands',
    short: 'Get them to hold hands', goal: 'You need a whole city to sit down and hold hands. So far there are nine of them, and they’re embarrassed. At the Heartwell.',
    scene: [
      (S, C) => [null, down(S) ? 'They’ve all sat down as if the ground was wet. Look at them. That one’s holding a sleeve. Oh, my loves. It’s HANDS.' : 'We have sat down. I should like it noted that we’ve sat down. What happens now? It’s only that there’s a draught.'],
      ['-', 'You give the first of them a turn, a whole one, and tell them what it’s for. Don’t run on it. Have it for a breath. Then it’s somebody else’s. It’ll come round.', 'Start it off'],
      { wind: { title: 'Pass it on', hint: 'Let it go when the ring closes on the still one. Don’t hang on to it.', bpm: 58, beats: 14, seed: 511 },
        good: [['-', 'It goes round nine people. Then somebody who’s been standing there with a bucket puts the bucket down. Then it’s going round thirty. You can see it go: a sort of straightening, one after another, like wind over grass.', '…'], ['dmitri', 'I had it! Did you see? I had it, and I gave it to that fellow! …Here it comes again!'], { set: { sat: 'good' }, stand: { share: 1 }, all: 1 }],
        poor: [['-', 'It gets as far as six. Then somebody closes their hand. They don’t mean to. They’ve just been cold for such a long time.', '…'], [null, 'It’s all right. It’s what everyone does, the first time. You’ve got to have it come back to you once. After that you’d never dream of it.'], { set: { sat: 'poor' }, stand: { share: 1 } }] },
    ],
  },
  {
    id: 'o_tooth', day: 60, main: true, until: 79, when: out, who: (S, C) => C.firstOf('ione', 'brann', 'osric'), spot: 'workshop:1', cast: { brann: 'workshop:2' }, hours: [6.5, 21], label: 'I need a thing like a tooth',
    short: 'Have a new catch made', goal: 'You know the shape of the catch. You’ve had your arm in there. Somebody has to make a new one. Gearwright Hall.',
    scene: [
      ['-', 'You draw it on the bench, in chalk, with your eyes shut, because that’s how you know it. It’s about as long as a thumb. You draw where it’s worn, and then you draw where it isn’t.', '…'],
      (S, C) => (alive(C, 'ione') ? ['ione', 'I’ve one good casting left in me. I’ve been keeping it for a bell.', 'It’s not a bell.'] : [null, 'I can file that. I filed the ends of the last thing so you’d never know that it had been there. I’d like to do one that people know about.', 'They’ll know.']),
      (S, C) => (alive(C, 'ione') ? ['ione', 'No. It’ll never make a sound, will it? That’s what it’s for. Forty years I’ve wanted to do a thing that rang, and it’s going to be one that stops where it’s put. …It’s better. Don’t tell anybody. It’s better.'] : null),
      { choose: [
        ['Hold the ladle with them.', [['-', 'It pours like light. It takes about as long as a breath, and then all there is to do is not to touch it. Everybody in the workshop stands round a small box of sand, not touching it.']], { tooth: 'held' }, { trust: { ione: 3, brann: 2 }, stand: { mend: 1 } }],
        ['Stand back, and let them work.', [['-', 'You’ve never seen those hands so steady. They only shake afterwards.']], { tooth: 'cast' }, { trust: { ione: 2, brann: 1 }, stand: { mend: 1 } }],
      ] },
    ],
    miss: { tooth: 'late' },
  },
  {
    id: 'o_quarrel', day: 70, main: true, until: 79, when: out, who: (S, C) => C.firstOf('fen', 'quill'), spot: 'gauge', cast: { vesna: 'gauge:1', ulric: 'gauge:3', casimir: 'gauge:4' }, hours: [13, 22], soon: 'they’ve all been asked to the gauge', label: 'I could hear you from the west street',
    short: 'Settle it, at the gauge', goal: 'They’ve fallen out. All of them, at once, at the gauge, on the south side of the Heartwell.',
    scene: [
      [null, 'I’m not having my patients sat on cold stone for an hour so that he can say a poem!', '…'],
      (S, C) => [C.firstOf('vesna', 'casimir'), 'If somebody gets up and runs, in the dark, when it’s all gone quiet, then it’s the stools again. I want ropes. I want one person in charge.', '…'],
      (S, C) => [C.firstOf('ulric', 'corra'), 'In charge of whom? It only works if nobody has it for longer than anybody else. That’s arithmetic. You can’t have a sergeant of it.', '…'],
      ['-', 'And they turn round, and look at you. They’ve got exactly the faces they had on the thirtieth. You’ve seen each of them be right. You’ve stood next to each of them, and seen what happened, when they were right by themselves.'],
      { choose: [
        ['Tell them what each of them gets wrong.', [['-', 'You tell them. You’re very clear. You’ve had a long time to think about it. There was a rope, and there was a crumb, and there was a room full of people who’d been told that it was only for an hour.', '…'], ['-', 'Nobody’s angry. They’re just rather white. They’ll do it. They’ll do it because they’re frightened of you.']], { quarrel: 'raw' }, { uncanny: 2, trust: { vesna: -1, ulric: -1, fen: -1 } }],
        ['Tell them what each of them gets right.', [
          ['-', 'That somebody has to give the word, and then stand there. That nobody can be let hang on to it. That you can’t go on for ever sharing out a cough. You say which of them told you so, and what they were holding at the time.', '…'],
          (S, C) => [C.firstOf('ulric', 'vesna'), 'I don’t recall saying that.', 'You were on a bench. You’d been giving your share away.'],
          (S, C) => [C.firstOf('vesna', 'fen'), '…That does sound like Ulric.', '…'], ['-', 'And somebody laughs. ' + NEW],
        ], { quarrel: 'mended' }, { uncanny: 1, all: 1, trust: { vesna: 2, ulric: 2, fen: 2, casimir: 1 } }],
      ] },
    ],
    miss: { quarrel: 'raw' },
  },
  {
    id: 'o_grey', day: 90, main: true, only: true, after: ['winding90'], when: out, who: (S, C) => C.firstOf('vesna', 'rosamund', 'casimir'), spot: 'post', cast: { rosamund: 'post:1' }, hours: [13, 22], label: 'It’s early', title: 'The north street',
    short: 'Go to the Watch House', goal: 'It’s coming in from every street at once. It’s never done that. The Watch House.',
    scene: [
      [null, 'It’s not creeping. It’s walking. It’s as though it had heard. Can it do that? You’d know. You’ve got that look on, like somebody who’s read the end.', 'I haven’t read this one.'],
      ['-', 'There’s something in front of it as tall as the lamps, and made of them, putting them out one at a time. There’s a square hole in its back.<br><br>And it’s true. This is as far as you’ve ever known anything about. There’s nothing in your head for tomorrow at all. ' + MORTAL],
      { choose: [
        ['Draw the key.', [{ fight: { foes: [{ kind: 'lamplighter' }], place: 'north', mortal: true, can: { flee: true } },
          won: [['-', 'It isn’t killed. It’s only wound. It straightens up, with the key still in its back, and looks at the lamp in its hand, and lights it; and goes off up the north street the right way round, one after another, till they’re all lit. The west street’s got Marrow’s people across it, sitting down, holding hands, singing something rude; and it’s stopped at their feet, like a tide that’s been told.', '…'], [null, 'It won’t cross them. It goes round anybody who’s standing by themselves, and it won’t cross them. …Well. That’s a wall, then. Who’d have thought it? A wall you can sit on.'], { set: { grey: 'held', lampman: 'wound' }, stand: { watch: 1, share: 1 }, all: 0.5 }],
          lost: [['-', 'They drag you out of it by the bag. It’s got the north street. It’s got as far as the crates. You’ll have to do it with what’s left.'], { set: { grey: 'in' } }],
          talk: [['-', 'You stand in the north street with the key across you, and one after another people come and stand beside you, and then somebody has the sense to sit down. It comes as far as their boots. It doesn’t cross them.'], { set: { grey: 'held' }, all: 0.5 }] }]],
        ['Get them all into the plaza. Hold hands across the street ends.', [['-', 'It feels silly for about a minute. Then the grey gets there. It comes as far as their boots, and it stops, like a tide that’s been told.']], { grey: 'held' }, { stand: { share: 1 }, all: 0.5 }],
      ] },
    ],
    miss: { grey: 'in' },
  },
  {
    id: 'o_lamp', day: 96, main: true, only: true, when: out, who: (S, C) => C.firstOf('quill', 'fen', 'brann'), spot: 'gauge', hours: [6, 21], label: 'Who goes in behind it?',
    short: 'Answer the last question', goal: 'The bolts are loose, and the catch is wrapped in a sock. There’s one question left. The south side of the Heartwell.',
    scene: [
      [null, 'There’s somebody to say the words, and somebody to start the hands off, and everyone else is the hands. And one person goes in behind, with the new one. It’s got to be somebody who won’t think about it. Who’d be the last person you’d ever want to lose?', 'That’s the wrong question.'],
      (S, C) => ({ choose: [
        ...['brann', 'ione', 'fen'].filter((k) => alive(C, k)).map((k) => [`${C.name(k)}.`, [[k, { brann: 'I took it out. …Not this. But I’ve been taking it out every night for forty-one years. I’d like to put something in.', ione: 'I made it. I’ll seat it. I’m not having anybody else tell me it’s flat.', fen: 'It’s a patient. It’s just a patient. It’ll want somebody to talk to it.' }[k]]], { lamp: k }, { trust: { [k]: 2 } }]),
        ['I will. I know where it is.', [['-', 'Nobody argues. You’d thought that they’d argue. Then Quill takes hold of the end of your scarf, and says that they’ll be on the other end of it.']], { lamp: 'ilse' }, { trust: { quill: 3 } }],
      ] }),
    ],
    miss: { lamp: 'ilse' },
  },
  {
    id: 'o_finale', day: 100, main: true, only: true, when: out, place: 'gauge:2', hours: [19.2, 23.8], timed: true, soon: 'the last evening', label: 'Give the word', title: 'The hundredth night',
    short: (S, C) => (C.G.hour < 19 ? 'Be at the Heartwell by nightfall' : 'Go to the gauge'), goal: (S, C) => (C.G.hour < 19 ? 'The hundredth day. It’s yours. Be at the Heartwell by nightfall. Everyone else will be.' : 'They’re all here, and they’re all sitting down. The gauge, on the south side of the Heartwell.'),
    scene: [
      ['-', 'You’ve never seen it from the front, with everyone’s faces up. They’re sitting on the stones in rows that aren’t straight, right back to the shops and up the steps, holding hands. Somebody’s brought a cat. Nobody’s in front of anybody. It’s so quiet that you can hear the gaps.', '…'],
      (S) => (S.lampman === 'wound' ? ['-', 'At the back, over all the hats, there’s somebody five yards tall with a light in each hand. It’s keeping very still. A child has been put on its foot, to see.', '…'] : null),
      ['-', 'The needle’s at nothing. There’s a hair of light behind it. You’ve seen that hair go out.', '…'],
      (S, C) => ['-', `${alive(C, 'casimir') ? 'Casimir Vantreuil' : 'Penwick, in the Assessor’s coat,'} stands up at the gauge. ${alive(C, 'vesna') ? 'Vesna Hask' : 'Tamsin, in the Watch’s cap,'} has a hand on the crank. They look at all those people. You can see the words go right out of their heads. They look at you.`],
      () => { const words = [['“By order of the Council.”', [['-', 'It rolls off round the plaza, and nothing happens at all. It’s what everybody’s always said. Try again.', '…'], () => ask]], ['“Until tempers cool.”', [['-', 'Somebody over the canal side laughs out loud. Nothing moves. Try again.', '…'], () => ask]], ['“It is not ours to hold.”', [['-', 'And they say it. Together, and loud enough. It’s a very plain sort of sentence. It goes out over four hundred people, and comes back off the shops.', '…'], ['-', 'The third ring lets go.', '…']], { words: 'loud' }]]; const ask = [['-', 'Give them the words.'], { choose: words }]; return ask; },
      ['-', 'It doesn’t fall. It just isn’t held any more. The needle swings down past nothing, to wherever it honestly is, and the light goes out, and the Heartwell stops.', '…'],
      ['-', 'There’s no sound. You hadn’t known how much sound there was. You feel everybody in the city begin to run down, all together, like a breath being let go. There’s one turn left. It’s in your hand.', 'Pass it on'],
      { wind: { title: 'Pass it on', hint: 'Have it for a breath. Then let it go.', bpm: 60, beats: 16, seed: 100 },
        good: [['-', 'It goes. You can’t see it but you can hear it: a small tick, going away from you along the front row, and up the steps, and round by the tavern, and somebody says “oh”, and somebody says “here you are”. And then it’s in your hand again. Then it’s gone again. Nobody’s hung on to it.', '…']],
        poor: [['-', 'It stops. Up by the crates. Somebody’s closed their hand. And you hear Corra Brindle’s voice, or somebody’s very like it, say in the dark, “It’s all right. It comes back. Look. I’ll go first.” And it goes on.', '…']] },
      (S, C) => ['-', `${S.lamp && S.lamp !== 'ilse' && alive(C, S.lamp) ? `${C.name(S.lamp)} has gone in behind the ring, with a lamp in their teeth. You can see the light moving about.` : 'You give Quill the end of your scarf, and lie down on your back, and go in behind the ring. It’s warm. You know it by heart.'} And that’s when somebody stands up.`.replace('their teeth', S.lamp === 'brann' ? 'his teeth' : 'their teeth'), 'Look round'],
      ['-', 'It’s come in through all those people without treading on anybody. It’s grey, from the boots up. It’s got a bag on, and a scarf that used to be some colour. It’s got your walk. It’s every one of you that ever let it stand; it’s tired, and it would like you to stop now. ' + MORTAL, 'Low’s a question'],
      { choose: [
        ['High’s an answer. Draw the key.', [{ fight: { foes: [{ kind: 'echo', level: 3 }], place: 'gauge:2', mortal: true, can: { spare: true } },
          won: [['-', 'You know what she’s going to do, because it’s what you’d do. In the end you’re standing there with the key at her chest, and there’s the square, where it goes. It winds a person, too. He said he liked it that it did both.', 'Quarter turns'], ['-', 'You hum. She looks at you. There’s a bit of coral in the scarf, just at the edge. Then there’s only a space, with your own breath in it, and a hand from the front row, held out to you, because it’s your turn.', '…']],
          lost: [['-', 'You’re on your back on the stones, and she’s got her hand out for yours. You give it to her. It’s all you’ve got left. And there’s something in it, small, going round. She has it for a breath. She looks at it. And she passes it on.', '…']],
          talk: [['-', 'You hold it low. It’s a question. And she thinks about it, and you know that face, you’ve shaved years off your life with that face. Then you turn the key round, and there’s the square, and you wind her. Quarter turns. You hum. There’s a bit of coral in the scarf, just at the edge. Then there’s only a space, and a hand held out to you, because it’s your turn.', '…']] }]],
        ['Sit down. Hold out your hand to her.', [['-', 'You move up. It’s what one does. She stands there with her bag on, a hundred days, and a hundred days, and a hundred days; and sits. Her hand’s like a railing in January. It comes round. You have it for a breath, and you give it to her. And she looks at it. And she passes it on.', '…'], ['-', 'When you look there’s nobody there. The stone’s warm.', '…']], { greyIlse: 'sat' }],
      ] },
      (S, C) => ['-', `Behind the ring there’s a click. It’s very small. It’s exactly the sound that you felt in your teeth, on the first morning, the other way round.<br><br>“That’s in,” says ${S.lamp === 'ilse' || !alive(C, S.lamp) ? 'Quill, down the scarf' : C.first(S.lamp)}. “That’s in, and it’s holding. WIND it.”`, 'Everybody up'],
      (S, C) => ['-', `They don’t let go of each other’s hands. That’s what makes it difficult. There are eight handles, and there are four hundred people on them, more or less, in a sort of tail. And it’s dark. And ${alive(C, 'kesh') ? 'Kesh Dunmore gets up on the step' : 'Quill gets up on the step, where Kesh used to'}, and says, “One.”`, 'Two'],
      { wind: { title: 'The Heartwell', hint: 'All of them, together. Turn when a ring closes on the still one.', bpm: 72, beats: 20, seed: 101 },
        good: [['-', 'It catches. You hear it. Everybody hears it. And it sings, not a tune, more like when you hum and don’t know that you’re doing it; and the light comes up from underneath, on all the faces, and it doesn’t stop coming up.', '…']],
        poor: [['-', 'It’s ragged. It’s dreadful. There’s somebody’s elbow in your ear, and the count’s in three different places. And it catches. It catches anyway. It was never a matter of being good at it. The light comes up from underneath, on all the faces.', '…']] },
      ['-', 'Somewhere up on Clockmaker Court it starts to strike. You count. You can’t help it. You’ve never once heard it get past eleven.', 'Twelve'],
      { set: { out: 'done' } }, { do: 'midnight' },
    ],
  },
];

export function outEnding(S, C, days, turned) {
  const here = (k) => alive(C, k), gone = S.losses.filter((l) => !l.still).map((l) => C.first(l.key)), back = S.losses.filter((l) => l.still).map((l) => C.first(l.key)); // the grey gives people back
  return { id: 'out', out: true, title: 'Day one hundred and one', paras: [
    'It’s light. It’s coming in at the window, on the crack in the ceiling, and it’s the wrong light. It’s later in the year than you’ve ever seen it.',
    'There’s no parcel on the shelf. There’s a key on the bed beside you, where you’d let go of it. It’s only a key. You lie there, and you wait to know what happens next, and you don’t.',
    `${gone.length ? `They aren’t all there. ${gone.join(' and ')} ${gone.length > 1 ? 'aren’t' : 'isn’t'} coming back; it goes on from here, and it goes on without them. Somebody has put out ${gone.length > 1 ? 'their cups' : 'a cup'} anyway.` : 'You’d counted them, last night, before you slept, and then Vesna counted them, and then Quill did. It’s everybody. It’s never been everybody.'} ${here('ulric') ? 'Ulric has been at the board since six with a piece of chalk, and hasn’t written anything. “I’ve no figure,” says Ulric, to anyone who’ll listen. “I haven’t the least idea.” You’ve never seen anyone so happy.' : ''}`,
    back.length ? `The grey’s gone back the way it came. It left people standing about, all down the west street, finishing what they’d been saying. ${back.slice(0, 3).join(' and ')} walked in for breakfast, and wanted to know why everybody was crying.` : 'The grey’s gone back the way it came, out past the last houses, and it’s left the streets very clean.',
    `The third ring’s leaning on The Slack Spring. ${here('casimir') ? 'Casimir’s given it to the children to roll.' : 'Somebody has hung washing on it.'} There’ll be a winding on the hundred and tenth, and Fen’s written who’s behind the ring that week, and there’s no list for the handles. You just turn up. If you’re short, you say so.`,
    `${here('kesh') ? 'Kesh Dunmore is on the bench, with their face in the sun. “You’ve done this before,” says Kesh, not opening their eyes. “I’ve done yesterday,” you say. “I’ve not done today.”' : 'You sit on Kesh’s bench for a while. It’s got a good view of nothing in particular.'}`,
    'And then there’s a knock. It’s Tamsin, with the bag. It’s full. People have been writing all night; nobody could think what else to do with themselves. The one on the top’s for you. It’s got tomorrow’s date on it.',
    'One more, then.',
  ] };
}
