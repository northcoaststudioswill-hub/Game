/**
 * How the bridge comes down, who is on the other side, and what the plaza did not want to know. Data for
 * script.js, which takes all of it in (the shape of a beat is described there).
 *
 * The bridge went up forty-one years ago, the night of the crush at the stools: "until tempers cool". The nineteen
 * who died had come from the Low Water. Then nobody lowered it. Sixty-one people have lived since on the wind the
 * plaza breathes out, four parts in a hundred, and lost none of them to want; because over there, if you are short you
 * say so, and if you aren't you pass it.
 *
 * Flags: bridge 'down' · tally 'ate'|'asked' · low 'book'|'apart'|'asking' (are they in the sum, and on whose terms)
 *        names 'walk'|'letter', then 'said'|'sent' · engine 'low'|'heart' (works.js)
 * Everything can be left alone: each beat simply lapses, and the endings know how to say so.
 */
const LAST = 69; // the bridge can still be let down until then
const down = (S) => S.bridge === 'down';

export const LOW_BEATS = [
  {
    id: 'signal', day: 14, main: true, until: LAST, gain: { share: 1 }, place: 'canal', hours: [6, 21.5], label: 'Answer the light', title: 'The end of the west street',
    short: 'See who’s signalling over the canal', goal: 'Somebody is signalling from over the canal. Go to the far end of the west street, and look up.',
    scene: [
      ['-', 'The bridge stands on end, the way it always has. You’ve turned round here every working day for nine years. You’ve never thought of it as a bridge. It was where the street stopped.', 'Look up'],
      ['-', 'There’s a window, on the far side, right at the top. A flash. A flash. Then the window goes up, and there’s an elbow, and a head, and what looks like a soup ladle with a piece of mirror tied to it.', '…'],
      ['-', '“YOU LOOKED UP!” The voice comes over the water a bit after the mouth. “GRAN! THEY LOOKED UP!”', 'Wave'],
      { choose: [
        ['“Is the bridge broken?”', [['-', 'There’s some discussion. Another head comes out, in a cap. “It’s not broken,” it says. It doesn’t shout. You can hear it perfectly well. “It’s up. They said a week.”', '“When?”'], ['-', '“Forty-one years, come the plums.”', '…']], { signal: 'bridge' }],
        ['“How many of you are there?”', [['-', '“SIXTY-ONE!” And then, after some discussion, “AND A CAT!”', '…'], ['-', 'Sixty-one. You know every door in the city. You’ve got a round book with all of them in.', '…']], { signal: 'many' }],
        ['“Is there any post?”', [['-', 'Nobody says anything for a bit. Then the window goes down, and comes up again, and somebody holds out a drawer. A whole drawer, out of a chest. It’s full to the top. You can see the corners.', '…'], ['-', '“WE DIDN’T KNOW IF YOU WERE STILL COLLECTING.”', '…']], { signal: 'post' }],
      ] },
      ['-', 'You get out Anselm’s round book, and turn to the end. The last page is stuck down. It’s been stuck down very neatly. Underneath, in brown ink: <b>W. of canal, 19 doors. HELD.</b>', '…'],
      ['-', '“The key’s your side,” says the one in the cap. “The Watch had it. I’d not hurry. We never have.”', 'Go and ask the Watch'],
    ],
  },
  {
    id: 'order', day: 14, main: true, until: LAST, after: ['signal'], when: (S) => !S.missed?.signal, who: 'vesna', spot: 'watch', hours: [6, 21], label: 'Who keeps the key to the bridge?',
    short: 'Ask Vesna for the bridge key', goal: (S) => `The bridge is up by order of the Watch. Ask Vesna Hask about the key, at the Watch House, on the north side.`,
    scene: [
      ['vesna', 'Which bridge? …Oh. That’s on the third hook. I dust it.', 'Do you know what it’s for?'],
      ['vesna', 'It came with the building. There’s an order in a frame. “West bridge to be raised until tempers cool.” Signed by the Assessor. The old one. Nobody’s ever reported the tempers.', 'There are sixty-one people over there.'],
      ['-', 'Vesna Hask doesn’t move at all, for a while. It’s the kind of standing still that’s done with the whole back.', 'Wait'],
      { choose: [
        ['Give me the key, Vesna.', [['vesna', 'It isn’t mine to give. It’s an order. …It isn’t anybody’s, is it? He’s been dead twenty years. Here. It’s clean. I’ll say that for me.']], { bridgeBy: 'post' }, { trust: { vesna: 1 } }],
        ['Come and turn it with me.', [['vesna', 'In the uniform? …No. You’re right. It ought to be in the uniform. I’ll be along. You start; I’ll be the one behind you trying to look as if I’d given an order.']], { bridgeBy: 'watch' }, { trust: { vesna: 2 } }],
        ['Whose tempers were they?', [['vesna', 'I don’t know. I never asked. I’ve walked past that frame every day for nine years, with a cloth. …Take it. Quickly, before I think of a form.']], { bridgeBy: 'post', asking: 'whose' }, { trust: { vesna: 1 } }],
      ] },
      { do: 'give' },
    ],
  },
  {
    id: 'lower', day: 14, main: true, until: LAST, after: ['order'], when: (S) => !!S.bridgeBy, place: 'windlass', hours: [6, 21.8], label: 'Let the bridge down', title: 'The windlass',
    short: 'Let the bridge down', goal: 'You have the key. Let the bridge down, at the windlass by the end of the west street.',
    scene: [
      ['-', 'It’s stiff. Then it isn’t. Somebody, over there, has kept the other half of it greased.', 'Turn it'],
      (S) => (S.bridgeBy === 'watch' ? ['vesna', 'By order of the Watch. …I’ve always wanted to say that about something going down.', 'Turn it'] : null),
      { set: { bridge: 'down' } }, { do: 'bridge' },
    ],
  },
  {
    id: 'crossing', day: 14, main: true, until: LAST, after: ['lower'], when: down, who: 'marrow', spot: 'footing:0', cast: { jory: 'footing:1' }, hours: [5.5, 21.8], label: 'I’m sorry it took so long',
    short: 'Go over the bridge', goal: 'Nobody has set foot on the bridge yet. There’s somebody standing at the other end of it. Go across.',
    scene: [
      ['marrow', 'It went down nicely. I was more worried about the noise. …You walked on it, you know. You’re the first. Jory’s been going to be first for eleven years and now look.', '…'],
      ['jory', 'I don’t mind! I’m second! I’m going to be second in a MINUTE. I’m just getting ready.', '…'],
      ['marrow', 'Tench. I raised it. I may as well say so before anybody else does. I was nineteen, and they said a week.', 'How have you lived?'],
      ['marrow', 'There’s a pipe. Under the cut. Comes from your side. It’s what’s left over, when you’ve all been wound: the bit that leaks. Four parts in a hundred, your Records man would say, if he knew. We get a quarter turn a day each out of it. Mostly.', 'Sixty-one people? On a quarter turn?'],
      ['marrow', 'Sixty-one. It was sixty-four. Nobody’s gone short. They just got old. …You’ve gone a funny colour. Go and see Nettle. Down the steps, by the water. Follow the shouting.'],
      { trust: { marrow: 2, jory: 1 } },
    ],
  },
  {
    id: 'tally', day: 14, main: true, until: LAST, after: ['crossing'], when: down, who: 'nettle', spot: 'quay:0', cast: { dob: 'quay:1' }, hours: [5.5, 21], label: 'How do you share it out?',
    short: 'Ask Nettle how they manage', goal: 'Go down the long stair, over the canal, to the Fish Quay. Ask Nettle Achterby how sixty-one people live on a quarter turn.',
    scene: [
      ['nettle', 'Share what? Oh, the wind. Same as the soup. It’s over the arch there. Everyone thinks it’s about fish.', 'Read it'],
      ['-', 'It’s been painted, and painted over, and painted again a good many times. <b>IF YOU ARE SHORT SAY SO. IF YOU ARE NOT, HUSH AND PASS IT.</b>', 'And that works?'],
      ['nettle', 'No. It’s dreadful. You’ve got to stand up, in front of everyone you know, and say it. “I’m short.” Grown people cry. I’ve seen Osric Thole go round the block four times. And then you say it, and somebody passes you the bowl, and that’s that. You’d be amazed what you can live on, if nobody’s pretending.', '…'],
      ['dob', 'We tried a list, once. The one who wrote it was top.', '…'],
      ['nettle', 'So. What do you do, your side?'],
      { choose: [
        [(S) => (S.policy ? 'We had a vote.' : 'We’re going to have a vote.'), [['nettle', 'On what? …On WHO? Oh, my love. Sit down. Eat something.']], { tally: 'ate' }, { trust: { nettle: 1 }, stand: { share: 1 } }],
        ['Mostly we say we’re fine.', [['nettle', 'All of you? At the same time? …That must be exhausting.']], { tally: 'ate' }, { trust: { nettle: 2 }, stand: { share: 1 } }],
        ['I’m short.', [['-', 'You hadn’t known you were going to say it. It comes out very small. Nobody turns round. Somebody puts a bowl into your hands, and somebody else moves up.', '…'], ['nettle', 'There. That’s the hard bit done. You can live here now.']], { tally: 'asked' }, { trust: { nettle: 3, dob: 1 }, stand: { share: 2 }, energy: 0.3 }],
      ] },
      ['nettle', 'Now, if you’re stopping. Marrow Tench wants another pair of hands on that lock, and won’t say so, which is against the law. And somebody ought to go and shout at Osric Thole, in the foundry. Ask about the wheel. They’ll say it’s finished.'],
    ],
  },
  {
    id: 'nineteen', day: 50, eve: true, until: LAST, after: ['tally'], when: down, who: 'mina', spot: 'chapel:0', hours: [6.5, 19], label: 'Your clocks have stopped',
    short: 'See the chapel with nineteen clocks', goal: 'There’s a chapel at the top of the Low Water, at the end of Wash Lane, with nineteen clocks on the front. All of them have stopped.',
    scene: [
      ['mina', 'They haven’t stopped, dear. I stopped them. Ten past four. It’s when it was over.', 'When what was over?'],
      ['mina', 'There was a rumour, on your side, that the stools were closing. You’ll have heard about that.', 'Nineteen people didn’t get up.'],
      ['mina', 'Yes. They do always say the number. Has anybody ever told you whose they were?', '…'],
      ['-', 'Mina goes along the wall with a duster. They don’t have to read anything. “The baker. That’s my Hal; he went to see about a loaf. Old Pellow, and his girl, and the boy. The two who sang.” There’s a hook at the end with nothing on it.', 'They were all from here.'],
      ['mina', 'We’d the furthest to come. So we were at the back. And everybody was being so polite, and the back moved up.', '…'],
      ['mina', 'They brought them home over the bridge. And then they raised it. I don’t say one was because of the other. I’ve only ever said they were on the same evening. …You’re the first from over there to be told. I did wonder if you’d all known.'],
      { choose: [
        ['None of us knew.', [['mina', 'Somebody did, dear. Somebody had to do the paperwork.']], { nineteen: 'told' }, { trust: { mina: 2 } }],
        ['Casimir Vantreuil knows all their names.', [['mina', 'Does he? …Does he, now. He’ll have been about nine. I’d always thought that they’d thrown them away.']], { nineteen: 'casimir' }, { trust: { mina: 3 } }],
        ['Say nothing. Take a duster.', [['-', 'You do the bottom row. The Pellow boy’s has a mouse painted on it. Neither of you says anything until it’s finished.', '…'], ['mina', 'You didn’t lower your voice. Even when you weren’t talking. Come again.']], { nineteen: 'dusted' }, { trust: { mina: 4 }, hours: 0.5 }],
      ] },
    ],
  },
  {
    id: 'column', day: 50, eve: true, until: 69, after: ['tally'], when: down, who: 'ulric', spot: 'records:2', hours: [7, 20.5], label: 'Your sum stops at the canal',
    short: 'Have it out with Ulric', goal: 'Ulric Voss’s sum has never counted the people of the Low Water. They’re at the Hall of Records. Have it out with them.',
    scene: [
      ['ulric', 'It does. I had been wondering when you’d say so. I’ve been wondering since the bridge came down. I had rather hoped you’d shout.', 'Sixty-one people, Ulric.'],
      ['ulric', 'Four parts in the hundred. I had it down as “loss in transit”. For twenty-two years I’ve been recording a street full of people as a leak.', '…'],
      (S) => ['ulric', { list: 'If I write them in, they fall below the line. All sixty-one. I shall have counted them for the first time in order to leave them out.', shares: 'If I write them in, everyone’s share is smaller by a crumb. It’s a very exact crumb. People will want to know where it went.', need: 'If I write them in, Fen has sixty-one more. And not one of them has ever limped for anybody. They’d be last in every queue there is.' }[S.policy || 'list'] + ' I’ve got the pen here. I should like somebody else to be in the room.'],
      (S, C) => ({ choose: [
        ['Write them in.', [['-', 'It takes a long time. Ulric asks you how each one is spelled, and you find that you know.', '…'], ['ulric', '“Sixty-one.” There. It’s a worse sum. It’s the first one I’ve done that I’d call finished.']], { low: 'book' }, { trust: { ulric: 2, marrow: 2, mina: 1 } }],
        ['Leave them out of it. They’ve managed.', [['ulric', 'They have. It’s what we’ve always said about them. We’ve been saying it so long that we’d forgotten there was a “them”.', '…'], ['-', 'Ulric puts the cap back on the pen. It takes two goes.']], { low: 'apart' }, { trust: { marrow: -1 } }],
        ...(S.tally === 'asked' || C.trust('nettle') >= 3 ? [['Don’t write anything. Come over and eat with them.', [['ulric', 'I beg your pardon? In a — with a spoon?', 'If you’re short, say so.'], ['-', 'It takes Ulric Voss forty minutes, two bowls, and one walk round the block. Then they stand up on the Fish Quay, in front of everybody, and say, “I am rather short today,” in the voice of someone reading out a timetable.', '…'], ['ulric', 'They simply passed it. No one wrote it down. …Courier, I believe we could do this. I believe it only needs a bell, and a great many people being embarrassed at the same time.']], { low: 'asking' }, { trust: { ulric: 3, nettle: 2, marrow: 1, corra: 2 }, hours: 1 }]] : []),
      ] }),
    ],
    miss: { low: 'apart' },
  },
  {
    id: 'edge', day: 60, eve: true, until: 69, after: ['nineteen'], when: (S) => down(S) && !!S.nineteen, who: 'casimir', spot: 'canal:1', hours: [8, 19.5], label: 'Are you going over, my lord?',
    short: 'See what Casimir’s waiting for', goal: 'Casimir Vantreuil has been standing at the end of the west street since the morning, looking at the bridge.',
    scene: [
      ['casimir', 'I’m admiring the engineering.', 'You’ve been admiring it for three hours.'],
      ['casimir', 'It’s excellent engineering. …I was a child. One isn’t told. I had their names out of the newspaper; I used to say them, at night, in order, so that I shouldn’t forget. I thought that was all one could do for them. And I grew up, and I sat in his chair, and in the drawer there was the order for the bridge. It has the same date.', 'You knew where they came from.'],
      ['casimir', 'I knew that there was a drawer. I did not open it again. It’s remarkable, how long one can go on not opening a drawer.'],
      { choose: [
        ['Take my arm. We’ll go now.', [['casimir', 'There’ll be people. …Yes. There’ll be people, won’t there? That’s rather the point. Would you go on the side with the water?', '…'], ['-', 'He crosses it the way you’d cross ice. At the far end he stops, and looks at his feet, and seems surprised that they’re there.']], { names: 'walk' }, { trust: { casimir: 3 } }],
        ['Write to them. I’ll carry it.', [['casimir', 'You’d carry it? Yes. Of course you would. It’s nineteen names and one sentence. I’ve had the names for forty-one years. Give me a moment with the sentence.', '…'], ['-', 'It takes him an hour and a half. He seals it, and unseals it, and seals it.']], { names: 'letter' }, { trust: { casimir: 1 } }],
      ] },
    ],
  },
  {
    id: 'saying', day: 60, eve: true, until: 69, after: ['edge'], when: (S) => S.names === 'walk', who: 'casimir', spot: 'chapel:1', cast: { mina: 'chapel:0' }, hours: [6.5, 21], label: 'I’m here',
    short: 'Go and stand with Casimir', goal: 'Casimir has got as far as the Chapel of All Hours, at the end of Wash Lane. Go and stand with him.',
    scene: [
      ['mina', 'You’ll be the boy.', '…'],
      ['casimir', 'Yes. I’m so sorry. I don’t know how one begins.', '…'],
      ['mina', 'I always start with the baker.', '…'],
      ['casimir', 'Hal Sexton.', '…'],
      ['-', 'Mina puts a key in the first clock, and turns it, and it starts. It sounds very loud.', '…'],
      ['casimir', 'William Pellow. Ada Pellow. …Thomas Pellow. He was nine. I’ve always remembered it, because so was I.', '…'],
      ['-', 'Nobody helps him. It’s nineteen names and he doesn’t stop once. By the tenth there are people at the windows. By the fifteenth they’ve come down. By the end the whole wall is going, and none of it’s in step, and you have to raise your voice.', '…'],
      ['mina', 'There. …You’ve been carrying that a long way, and nobody to give it to. You’d better come in. It’s only tea.'],
      { set: { names: 'said' }, trust: { mina: 4, casimir: 4, marrow: 1 } },
    ],
  },
  {
    id: 'sent', day: 60, eve: true, until: 69, after: ['edge'], when: (S) => S.names === 'letter', who: 'mina', spot: 'chapel:0', hours: [6.5, 19], label: 'A letter, from over the bridge',
    short: 'Take Casimir’s letter to Mina', goal: 'Take Casimir’s letter to Mina Sexton, at the Chapel of All Hours, at the end of Wash Lane.',
    scene: [
      { do: 'give' },
      ['-', 'Mina reads it at arm’s length, and then without the glasses, and then again with them.', '…'],
      ['mina', 'He’s spelled them all right. Nobody ever spells Pellow right. …And then he says, “I ought to have opened the drawer.” That’s all. I don’t know what drawer. I expect it’s that sort of drawer.', '…'],
      ['-', 'Mina takes a key down from behind the big clock, and thinks, and winds one. The baker’s. Only that one.', '…'],
      ['mina', 'The rest can wait till he brings them himself. I’m not being hard. I’m only leaving him something to come for.'],
      { set: { names: 'sent' }, trust: { mina: 2, casimir: 1 } },
    ],
  },
  {
    id: 'moving', day: 90, eve: true, until: 94, when: (S) => down(S) && !S.missed?.crossing, who: 'marrow', spot: 'footing:0', hours: [6, 20.5], label: 'What are you all carrying?',
    short: 'Help Marrow with the chairs', goal: 'There are people on the west bridge with chairs on their heads. Marrow Tench is at the far end, directing.',
    scene: [
      (S) => ['marrow', { asking: 'Chairs. Your lot asked. Stood up on the plaza, at noon, some tall fellow with a ledger, and said, “We’re rather short of people.” So. We’re not short of people. We’re bringing them.', book: 'Chairs. If it’s the last ten days we’re not spending it looking at you through a window. We’re in the book now. We may as well be in the room.', apart: 'Chairs. Nobody asked us. I know. We’ve decided not to mind. Somebody’s got to go first, and it’s usually whoever’s got furthest to come.' }[S.low || 'apart'], 'The whole quarter?'],
      ['marrow', 'Everyone who wants. They can sleep where they like. They can sit where they like. Somebody on the plaza took one look at Dob and handed over a hat.', '…'],
      ['jory', 'It’s NOT the sea.', '…'],
      ['marrow', 'I’ll stop till last. Someone’s got to see to the lamps. …Leave it down, won’t you? After. If anybody asks. Leave it down.'],
      { set: { moved: 'yes' }, trust: { marrow: 2 }, all: 0.5 },
    ],
  },
];

/** The council of the thirtieth, once there are people at the back who weren't in the sum. */
export const LOW_COUNCIL = (S) => (down(S) && S.tally ? [
  ['-', 'There are six people at the back, by the railings, whom nobody on the steps knows. One of them has brought a stool. It’s got a rope handle, and it’s wet.', '…'],
  ['marrow', 'Don’t mind us. We only came to see where we are on it.', '…'],
  ['-', 'Ulric Voss turns over a page, and turns it back. You can hear the paper.', '…'],
  ['casimir', '…There isn’t a column.', '…'],
  ['marrow', 'No. Well. There’s a bridge now, if you want to come and count.'],
] : null);

/** Dusk at the stools on the eightieth day: one more thing that can be tried. */
export const LOW_NIGHT = (S, C) => (down(S) && C.trust('marrow') >= 2 && !C.c('marrow').stopped ? [['Ask the Low Water to sit down.', [
  ['-', 'They’re at the back. They’ve the furthest to come. You look at Marrow Tench, and Marrow Tench looks at the stools, and at the crowd, and at the stools.', '…'],
  ['marrow', 'Not twice. …Right. SIT DOWN, everybody.', '…'],
  ['-', 'And sixty-one people sit down on the ground. You can’t move up on somebody who’s sitting. The ones in front of them look round, and feel silly, and sit. It goes forward like a sheet settling.', '…'],
  ['nettle', 'Now then. I’ll start, shall I? I’m short.', '…'],
  ['-', 'It’s very quiet. Then somebody near the front, in a good hat, says it too.', '…'],
  ['vesna', '…That’s the first time in forty-one years anybody’s sat down here because they wanted to.', '…'],
], { night: 'held', sat: 'yes' }, { trust: { vesna: 2, marrow: 2, nettle: 2 }, all: 0.5 }]] : []);

export const LOW_LETTERS = {
  14: (S, C) => (S.corra && !down(S) ? null : down(S) ? ['Jory Tench', '“DEAR POST. THIS IS A LETTER. YOU CAN’T SEE THE LAMP FROM YOUR BED BECAUSE OF THE CHIMNEY SO I HAVE MOVED THE LAMP. LOOK UP. J.”'] : ['nobody', 'There’s no letter. There’s a small round light on the ceiling, going on, and off, and on.']),
};

/** [day, who (on the plaza), condition, what happened, otherwise]: see NEWS in script.js. */
export const LOW_NEWS_DAYS = [
  [27, 'tamsin', 'bridge:down', 'Tamsin has added nineteen doors to the round, and drawn a boat where the book had a full stop.', 'A light has been seen going on and off across the canal. Tamsin says it isn’t an emergency; it’s spelling something.'],
  [29, 'perrin', 'bridge:down', 'Perrin went to the Fish Quay to buy the lot, and came home with a bowl and no idea what they’d paid for it.'],
  [32, 'vesna', 'bridge:down', 'Somebody has hung the order for the west bridge the other way round. Vesna says it was like that when they found it.'],
  [37, 'corra', 'low:asking', 'Every noon a bell is rung on the plaza, and people stand about looking at their boots until one of them says it. Corra goes first. They say they’re used to it.'],
  [41, 'ione', 'bridge:down', 'Ione had an argument with Osric Thole that could be heard on both banks. They’ve arranged to have another on Thursday.'],
  [46, 'casimir', 'names:said', 'You can hear the chapel from the west street now. It strikes nineteen different fours. Casimir walks over on Mondays, with a duster.'],
  [51, 'bastien', 'bridge:down', 'Bastien and Jory have had a race over the bridge. They both say they won. They were running in opposite directions.'],
  [57, 'brann', 'engine:heart', 'Brann goes down at slack water to hold his hand against the tide wheel. He says it’s to check for wear.'],
  [59, 'rosamund', 'engine:low', 'Rosamund says the brightest street in the city is one nobody had ever told them was there.'],
  [65, 'fen', 'low:asking', 'Fen said “I’m short” at the noon bell, with a key in each hand, and eleven people took their coats off.'],
  [73, 'quill', 'bridge:down', 'Quill and Jory have finished counting the city. They got different answers and they’re very pleased with both.'],
  [91, 'dmitri', 'moved:yes', 'There are people from the Low Water asleep all round the Heartwell. Dmitri told them the one about the bishop. They laughed before the end, because nobody had warned them.'],
];

/** For the last page. */
export function lowEnding(S, C, apart = false) {
  const out = [], G = C.G, here = (k) => C.c(k) && !C.c(k).stopped;
  if (!down(S)) {
    if (S.raised === 'yes') out.push('The west bridge was up. You’d seen to that. On the last night there was a light over there, going on, and off, and on, and people on the plaza had stopped looking at it.');
    else if (G.day >= 24) out.push(S.signal ? 'The west bridge was still up. You had meant to go back. There was a window on the other side with a light in it, and on the last night it went on, and off, and on, and ' + (apart ? 'there was only you out to see it.' : 'everybody on the plaza agreed how pretty it was.') : 'At the end of the west street the bridge stood up on end, as it always had. On the last night there was a light over there, going on and off. Somebody said it was probably the wind.');
    return out;
  }
  const how = { asking: 'By then nobody could have told you which ones were from over the canal, except that they were the ones who said “I’m short” without going red.', book: 'Ulric read all the names that night, the whole book, and nobody noticed where the canal had been.', apart: 'They stood together, a little to one side, because nobody had quite got round to asking them to come in. Then Quill went and took Jory’s hand, and that was the edge gone.' }[S.low || 'apart'];
  out.push(apart ? 'The bridge was down. There were lamps lit along both sides of it, and nobody on it at all.' : `The Low Water came over the bridge at dusk, with chairs. ${how}`);
  if (S.engine === 'heart') out.push('Some of what turned the rings, at the end, was the tide. It had come sixty yards under a canal, from a wheel that everyone had been told was finished.');
  else if (S.engine === 'low') out.push(`Across the canal the tide wheel went on turning by itself, and the lamps burned all down the empty quay. ${here('marrow') ? 'Marrow said it was a waste. Marrow kept looking round at them.' : 'You could see them from the plaza, if you knew where to look, and by then everybody did.'}`);
  if (S.names === 'said') out.push('At ten past four in the afternoon nineteen clocks had struck, one after another, for some time. Casimir Vantreuil had stood under them with his hat off, among a great many people, very close together.');
  else if (S.nineteen) out.push(`Nineteen clocks on a chapel wall said ten past four. ${S.names === 'sent' ? 'One of them was going.' : 'You had been told whose they were. You’d never found anybody to tell.'}`);
  return out;
}
