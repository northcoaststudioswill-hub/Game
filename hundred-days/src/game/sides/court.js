/**
 * Days 1 to 30, and the promise made twice: how the three sides ask for her, the council and what follows it, and what
 * happens to somebody who has said yes in more than one room.
 */
import { FACE, SIDES, SIDE_NAME, all3, down } from './nodes.js';

const promised = (S, but) => SIDES.filter((s) => S.promised[s] && s !== but);
/** The end of a pitch: yes, not yet, no. */
const ANSWER = (side, yes, wait, no) => (S) => ({ choose: [
  ['I’m with you.', [...yes, promised(S, side).length ? ['-', 'You’ve already said that today, to somebody else. It came out just as easily. You notice that.'] : null].filter(Boolean), {}, { promise: side, stand: { [side]: 1 } }],
  ['Ask me on the thirtieth.', wait, {}, {}],
  ['No. Not with you.', no, {}, { stand: { [side]: -1 } }],
] });

export const COURT_BEATS = [
  {
    id: 'postkey', day: 6, main: true, until: 13, who: 'kesh', spot: 'gauge', hours: [6, 19], label: (S, C) => (C.life > 1 ? 'You’re looking at my key' : 'You wanted to give me something'),
    goal: (S, C) => (C.life > 1 ? 'Kesh Dunmore keeps looking at what’s on your back. They’re at the gauge, on the south side of the Heartwell.' : 'Kesh Dunmore has something of Anselm’s for you. They’re at the gauge, on the south side of the Heartwell.'),
    scene: [(S, C) => (C.life > 1 ? [
      ['kesh', 'That’s Anselm’s post-key. That’s his notch. It’s in my cupboard, that key, behind the good plates. I was going to give it to you this morning.', 'Look in the cupboard'],
      ['kesh', 'I have looked in the cupboard. There’s a long clean mark on the shelf, and no key. …I’ve been burgled by somebody I was about to give a present to.'],
      { choose: [
        ['You gave it to me. A while ago.', [['kesh', 'Did I? When?', 'Today.'], ['-', 'Kesh looks at you the way you’d look at a clock that had just struck thirteen: not cross, only counting back.', '…'], ['kesh', 'Well. I hope I said something sensible.', '“Low’s a question.”'], ['kesh', 'Ha! Yes. I was saving that.']], { keshTold: 'some' }, { trust: { kesh: 2 }, uncanny: 1 }],
        ['It must have been somebody else’s cupboard.', [['kesh', 'At my age one does start to wonder. You might have let me go on doing it in private.']], { keshTold: 'no' }, { trust: { kesh: -1 } }],
      ] },
    ] : [
      ['kesh', 'This came with Anselm’s things. It’s been behind my good plates for years. It’s a post-key. There used to be a clock on every corner, and the Post wound them all, going round.', 'It’s four foot long.'],
      ['kesh', 'They were tall clocks. …It’s got an edge on it, there. He said that was for string.', 'And was it?'],
      ['kesh', 'He never drew it on anybody. He did once hold it, outside The Slack Spring, in a way that people noticed. Low, like that. And everybody went home. Low’s a question, he said. High’s an answer. You want to be very sure what they asked.'],
      { choose: [
        ['Sling it on your back.', [['kesh', 'It suits you. I’m sorry to say so. …It’ll wind a person, too, if it comes to it. It’s the same square. He said he liked it that it did both.']], { key: 'worn' }, { trust: { kesh: 1 } }],
        ['I’d rather not need it.', [['kesh', 'So would anybody. Take it anyway. They’ll be reading out orders in the street before long, Ilse. I’d like you to have something longer than a pencil.']], { key: 'borne' }, { trust: { kesh: 1 } }],
      ] },
    ]), { do: 'arm' }],
    miss: { key: 'worn' }, missDo: 'arm', missToast: 'There’s a long parcel on your step, tied with red thread. It’s Anselm’s old post-key, from Kesh. “You never came, so it did. Low’s a question. High’s an answer. K.D.”',
  },
  /* ---------------------------------------------------------- the twenty-second: three rooms */
  {
    id: 'hearCasimir', day: 22, main: true, until: 29, who: 'casimir', spot: 'records:0', cast: { vesna: 'records:1' }, hours: [6, 20], label: 'You wanted a word?',
    goal: 'Casimir and the Watch would like a word, before the council sits. The Hall of Records.',
    scene: [
      ['casimir', 'You’d like to know what sort of person writes a list.', 'I would, rather.'],
      ['casimir', 'When I was nine there was a rumour that the stools were closing. Everybody came. Nobody pushed; people never believe that. There were simply too many people being polite in one place. Nineteen of them didn’t get up.', 'And a list stops that.'],
      ['casimir', 'A list means you know, when you wake, whether to come. The Mender first. The Watch. Whoever keeps the pipes from freezing. After that, as far as it goes. It’s cruel, and it’s quiet, and nobody is trodden on.', 'And past where it goes?'],
      ['casimir', '…There’s a ruled line. I’ve been trying to think of another word for it.'],
      ['vesna', 'I’ll tell you what I think, since he won’t. I think it ought to be the same for everybody. I’ve said so. And he said, who holds the door, while they’re all being the same? And that’s me. It’s always going to be me. So I’d like there to be a door.', 'What do you want from the Post?'],
      ['vesna', 'You know where everyone lives, and they open to you. I’d like the bad news to come from somebody they’d ask in.'],
      ANSWER('watch', [['vesna', 'Right. …Right. Good. I’d got ready for no. I’d polished it and everything.']], [['casimir', 'That’s fair. I should only like you to know that the thirtieth will come. They do.']], [['vesna', 'Fair enough. I’d not want to be with us either, some mornings.']]),
    ],
  },
  {
    id: 'hearUlric', day: 22, main: true, until: 29, who: 'ulric', spot: 'benches', cast: { corra: 'benches:1', dmitri: 'benches:2' }, hours: [6.5, 20], label: 'You wanted a word?',
    goal: 'Ulric Voss would like a word before the council sits, by the benches. They’ve brought two chairs and a number.',
    scene: [
      ['ulric', 'I’ve done the sum on all three. They’re all correct. I can’t tell you which is best. I can tell you how each of them fails.', 'Go on.'],
      ['ulric', 'The List fails whoever’s below the line, at once, and nobody else till the end. Need fails Fen. The same for everyone fails everyone, a little sooner each day.', 'That’s not much of a pitch.'],
      ['ulric', 'No. But it’s the only one of the three I could read out to the person it was about. I tried it on the others. I tried it in a mirror.', '…'],
      ['corra', 'I’m not on the List. I’ll save you looking.', '…'],
      (S) => (down(S) ? ['-', 'There’s a bowl on the bench between them, with a Low Water glaze. It’s going round. Nobody has said what it’s for. When it gets to you it’s still warm.', 'Pass it on'] : null),
      ['ulric', 'I can count it. I can’t carry it. And people don’t like being told they’re equal by somebody with a ledger. They’d take it from the Post.'],
      ANSWER('share', [['corra', 'You’re sure? You’ll get what I get. You’ve not seen what I get.', '…'], ['ulric', 'Thank you. I’ve entered you as “one”. It’s what everybody’s entered as.']], [['ulric', 'Eight days. I’ll put a query. I don’t mind a query. It’s an honest sort of mark.']], [['ulric', 'I see. I’d hoped the mirror was wrong.']]),
    ],
  },
  {
    id: 'hearFen', day: 22, main: true, until: 29, who: 'fen', spot: 'mender', hours: [6, 20], label: 'You wanted a word?',
    goal: 'Fen Dunmore would like a word before the council sits. They’ve underlined “quick”. The Mender’s, on the west side.',
    scene: [
      ['fen', 'Shares! Lists! I’ve got somebody in there whose spring holds two hours, and somebody out here with a spring like a bridge, and they’d like me to give them both the same.', 'What would you do?'],
      ['fen', 'Give me the tap. I’ll put the wind where it’s running out. That’s all mending is. Nobody stops. Not one.', 'And when there are two of them, and one turn?'],
      ['-', 'Fen wipes one hand, and then the other, and then the first one again.', 'Wait'],
      ['fen', 'Then I pick. Somebody’s going to be picking, courier, whichever way you vote. I’d just like it to be somebody who’s looking at them.', '…'],
      ['fen', 'And then I’d like to stop picking. There’s a thing out there the size of a house that isn’t well, and everyone’s arguing over how to share out the cough. Nobody’s had the lid off. I want the lid off.'],
      ANSWER('mend', [['fen', 'You are? Good. Hold this. No, that’s a foot. Hold it higher.']], [['fen', 'The thirtieth. Fine. People do keep breaking before the thirtieth, but fine.']], [['fen', 'Right. Well. The door’s open anyway. It’s that sort of door.']]),
    ],
  },
  /* ---------------------------------------------------------- the promise made twice */
  {
    id: 'double1', day: 40, main: true, until: 49, when: (S) => !!S.double && !S.found && !S.out, who: (S) => FACE[S.double], spot: (S) => ({ watch: 'watch:2', share: 'benches:3', mend: 'mender:2' }[S.double]), hours: [6, 21], label: 'Nobody saw me come',
    goal: (S, C) => `You let ${SIDE_NAME[S.double]} think you were still theirs. ${C.first(FACE[S.double])} would like to see you about it, quietly.`,
    scene: [
      (S) => ({
        watch: ['vesna', 'I don’t like this. I’m not built for it, I keep wanting to salute you. …He wants to know what they’re saying, over there. Only what they’re saying.', '…'],
        share: ['ulric', 'I have been asked to ask you for a page out of their book. I should like it noted that I was asked. I’m not made for this. I’ve been standing behind a bench as if it were a hedge.', '…'],
        mend: ['fen', 'You’re over there all day. You see what they’ve got put by. I’ve got nine people on the floor. How much have they got put by, courier?', '…'],
      }[S.double]),
      ['-', 'It’s a small thing. They’re always small. You could say it in one breath, and then nobody could ever put it back.'],
      (S) => ({ choose: [
        ['Tell them what they want.', [['-', 'It takes less than a minute. They thank you, and don’t quite look at you, and you walk back across the plaza with everyone saying good morning.', '…']], { told2: true }, { stand: { [S.double]: 2 } }],
        ['Not that. I’ll carry for you, I won’t spy.', [['-', 'There’s a pause while somebody works out what, in that case, you’re for.', '…']], { told2: false }, { stand: { [S.double]: -1 } }],
        ['I can’t keep this up. I shouldn’t have said it.', [['-', 'It’s a very short silence, and it’s still the longest one you’ve stood in all week. Then they nod. It’s better, said. It isn’t good.']], { double: null, owned2: true }, { stand: { [S.double]: -1 } }],
      ] }),
      (S) => (S.double ? ['-', 'On the way back you meet Tamsin Whitlock, who looks at you, and at where you’ve come from, and at you. “I only mention it,” says Tamsin, “but if I noticed, everybody will. By Lantern Night, I’d say.”'] : null),
    ],
    miss: { told2: false },
  },
  {
    id: 'double2', day: 50, main: true, only: true, when: (S) => !!S.double && !S.found && !S.out, who: (S) => FACE[S.side || S.double], spot: 'board', hours: [6, 19.5], label: 'You’re looking at me',
    goal: (S, C) => `Someone has written your name on the notice board, twice, side by side, and drawn an equals sign. ${C.first(FACE[S.side || S.double])} is standing in front of it.`,
    scene: [
      (S) => [FACE[S.side || S.double], { watch: 'I’ve been told by three people. I didn’t believe the first two. I sent the second one home for spreading it.', share: 'There are two entries for you. I have never in my life had two entries for one person. I’ve been trying all morning to make it a clerical error.', mend: 'I’ve got my hands full, all day. I trust people because I haven’t the time not to. And you’ve been… have you? Look at me. You have.' }[S.side || S.double]],
      (S) => { const a = S.side || S.double, b = S.double, both = [...new Set([a, b])]; return { choose: [
        ['Yes. I was both. I’d like to stop.', [
          ['-', 'You say it out loud, in front of the board, and so a fair part of the plaza hears it. Nobody shouts. Somebody turns a page of nothing.', '…'],
          [FACE[a], 'Then you’re with us, or you’re with them, or you’re with nobody. But it’s today, courier. And it’s one.'],
          { choose: [
            ...both.map((x) => [`I’m with ${SIDE_NAME[x]}.`, [['-', `So it’s ${SIDE_NAME[x]}. The other half of the plaza has stopped saying good morning.`]], { double: null, side: x, defected: x !== S.side }, { power: x, stand: { [x]: -1, [x === a ? b : a]: -4 } }]),
            ['Then with nobody.', [['-', 'You wipe both your names off, with your sleeve. It leaves a clean patch, about as wide as a person.']], { double: null, side: null }, { stand: { [a]: -2, [b]: -2 } }],
          ] },
        ], { found: 'yes' }, {}],
        ['Draw the key. Nobody calls you that.', [
          ['-', 'It’s in your hand before you’ve decided. People step back, politely, and leave a space the size of the thing you’ve just done. Two of them don’t step back.', '…'],
          { fight: { foes: [{ kind: { watch: 'watch', share: 'low', mend: 'hired' }[a], n: 2 }], place: 'board', can: { spare: true, yield: true, flee: true } },
            won: [['-', 'They sit down on the stones, one after the other. They’re all right. They look up at you as if you’d been somebody else all along, and they’d only just got the news.', '…']],
            lost: [['-', 'They take the key off you, and hold it a while, and give it back. That’s worse. “Go home, courier,” somebody says.', '…']],
            talk: [['-', 'Nobody lifts a hand. They only look at the key, and then at you, until it’s too heavy to hold up.', '…']] },
          [FACE[a], 'That’s that, then. You’re nobody’s. You’d better go.'],
        ], { found: 'yes', side: null, double: null, drew: true }, { stand: { [a]: -5, [b]: -4 } }],
      ] }; },
    ],
    miss: { found: 'yes', foundCold: true }, missDo: 'castOut',
    missToast: 'Your name was on the notice board all day, twice, with an equals sign between. You didn’t go and look. By the evening you were on nobody’s side, and nobody had told you.',
  },
];

/** The council's question. */
export const VOTES = (S, C) => ({ choose: [
  ['The List.', [['vesna', 'Right. …Right. I’ll want that in writing.', '…'], ['-', 'Fen has already gone. The door is still moving.', '…'], ['casimir', 'Thank you. It’ll be up by six. I’m so sorry. That isn’t what one says, is it, when one’s won?', '…']], { policy: 'list', vote: 'list' }, { trust: { casimir: 3, corra: -2 }, stand: { watch: 2, mend: -1, share: -1 } }],
  ['The same for everyone.', [['casimir', 'I hope very much that I’m wrong.', '…'], ['ulric', 'It’ll begin with the old. I’ll keep the count.', '…'], ['vesna', 'Then I’ll be first in the queue tomorrow, so they can all watch me get what they get.', '…']], { policy: 'shares', vote: 'shares' }, { trust: { vesna: 1, corra: 1, dmitri: 1 }, stand: { share: 2, watch: -1 } }],
  ['Give Fen the tap.', [['fen', 'Good. …Good. Oh, help.', '…'], ['casimir', 'You do realise what you’ve just handed them?', '…'], ['vesna', 'I’ll put someone on your door, Fen. Not to guard it. To make you sit down.', '…']], { policy: 'need', vote: 'need' }, { trust: { fen: 3, quill: 1, casimir: -1 }, stand: { mend: 2, watch: -1 } }],
  ['The Post carries for everybody. It doesn’t vote.', [['casimir', 'Then the chair must break it, and I am the chair. …The List. I’d hoped that somebody would stop me.', '…'], ['corra', 'You had a vote. I’ve never had one. I’d have liked to see what you did with it.', '…']], { policy: 'list', vote: 'none' }, { stand: { share: -1, mend: -1 } }],
  ...(all3(C) ? [['All three. At once. I can tell you how.', [
    ['-', 'Nobody says anything. It isn’t the sort of thing that has a procedure.', '…'],
    ['casimir', 'All… I’m sorry, courier. They’re three different answers.', 'They’re three parts of one.'],
    ['-', 'So you tell them. There are words that let go the third ring; they’re in a drawer, in the Hall behind you, and the Assessor and the Watch have to say them together. There’s a way for a whole city to live on one winding, if it’s sitting down and holding hands; they did it over the canal, for a night. And there’s a catch, behind the ring, worn down to a nub, that nobody can mend while it’s moving.', '…'],
    ['ulric', 'That’s… I’m trying to find what’s wrong with that. Give me a moment. I’ve nearly always found it by now.', '…'],
    ['fen', 'How do you know what’s behind the ring? Nobody’s been behind the ring.', 'I have. You were holding the lamp.'],
    ['vesna', 'I move we do what she says. I know I don’t get a vote. I’m moving it anyway.', '…'],
  ], { policy: 'shares', vote: 'all', out: 'council' }, { stand: { watch: 2, share: 2, mend: 2 }, uncanny: 3 }]] : []),
] });

/** On the steps, afterwards. */
export const AFTER_COUNCIL = (S, C) => {
  if (S.out) return [['casimir', 'Seventy days, then. It will need everybody. You’ll have noticed that none of us can stand each other.', 'You will.'], ['casimir', '…You say that as if it had already happened.']];
  const won = { list: 'watch', shares: 'share', need: 'mend' }[S.policy], voted = S.vote !== 'none', other = promised(S, voted ? won : null);
  const told = { watch: 'You told us yes. I’ll suppose you had to vote like that. I’ll suppose you’re still ours. You’d say, wouldn’t you?', share: 'You said yes to us, as well. I take it this is a… tactic. I don’t know much about tactics. I’ll wait to hear from you.', mend: 'You said you were with us. Then you still are, aren’t you? Good. Somebody on the inside. Good.' };
  const badge = ['-', { watch: 'Vesna gives you a grey band for your sleeve. It’s been ironed.', share: 'Ulric shakes your hand, and then, after a visible struggle, doesn’t write it down.', mend: 'Fen gives you an apron. There’s somebody else’s name in it, crossed out, and somebody else’s before that.' }[won], '…'];
  const out = [['-', 'It breaks up slowly. On the steps, afterwards, there are people waiting for you, and pretending they aren’t.', '…']], yes = [];
  if (voted) {
    out.push([FACE[won], { watch: 'I’ll say it plainly. You’ve voted for it. Voting’s the short part. Are you coming to help me do it?', share: 'It’s carried. I find I’d no plan for its being carried. …Would you stay? I can count them. I don’t know what one says to them.', mend: 'I’ve got the tap and I’ve got two hands and I’ve just worked out that’s not enough hands. Are you in? In, I mean. Sleeves up.' }[won]]);
    if (!other.length) yes.push(['I’m with you.', [badge], { side: won }, { stand: { [won]: 1 } }]);
    else {
      yes.push([`I’m with you. (Let ${SIDE_NAME[other[0]]} think what they like.)`, [badge, [FACE[other[0]], told[other[0]], 'Say nothing']], { side: won, double: other[0] }, { stand: { [won]: 1 } }]);
      yes.push([`I’m with you. I’ll go and tell ${other.map((x) => SIDE_NAME[x]).join(' and ')} so.`, [badge, ['-', `You do it then and there, across the steps, in front of everybody. It takes about four seconds. ${C.first(FACE[other[0]])} says, “Well. Thank you for coming over,” and means about half of it.`]], { side: won }, { stand: { [won]: 1, ...Object.fromEntries(other.map((x) => [x, -1])) } }]);
    }
  } else {
    out.push(['-', other.length ? 'You’ve told somebody yes, this week. You can see them working out whether you still mean it.' : 'They look at you, and at each other, and at the chair with the wobble.']);
    for (const x of other) yes.push([`I’m with ${SIDE_NAME[x]}. I’d said so.`, [[FACE[x], 'And then you didn’t vote for it. …Come on, then. You can explain it to me while you carry something.']], { side: x }, { power: x, stand: { [x]: -1 } }]);
  }
  out.push({ choose: [...yes, [voted ? 'I voted. That’s all it was.' : 'I’m the Post. I’m nobody’s, and I’ll carry for anyone.', [['-', 'There’s a sort of space round you, going home. It isn’t unfriendly. It’s the width of a person who might have been anywhere.']], { side: null }, { stand: Object.fromEntries(other.map((x) => [x, -1])) }]] });
  return out;
};
