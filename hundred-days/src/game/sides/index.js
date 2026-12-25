/**
 * Whose side she takes: everything the campaign needs of it, gathered for script.js. The words are in
 *   court.js  how she is asked, the council, promises made twice      watch.js, share.js, mend.js   the three sides
 *   none.js   nobody's side, and looking in on people                 out.js      the last life, and the way out of it
 *   evenings.js  between two sides, for whoever changed on the sixtieth, and the last evenings that aren't spent at the Heartwell
 *   lines.js  how people greet her for it
 * and play.js runs what scenes can ask for (fights, winding, climbing, warnings, losses).
 */
import { AFTER_COUNCIL, COURT_BEATS, VOTES } from './court.js';
import { WATCH_BEATS, watchEnding } from './watch.js';
import { SHARE_BEATS, shareEnding } from './share.js';
import { MEND_BEATS, mendEnding } from './mend.js';
import { NONE_BEATS, noneEnding } from './none.js';
import { OUT_BEATS, outEnding } from './out.js';
import { EVENING_BEATS, bothEnding } from './evenings.js';
import { SIDES, SIDE_NAME, alive, nightOf } from './nodes.js';

export { AFTER_COUNCIL, VOTES, nightOf };

const worst = (S) => SIDES.filter((s) => S.standing[s] <= -4).sort((a, b) => S.standing[a] - S.standing[b])[0];

const EXTRA = [
  /* ---------------------------------------------------------- people who have had enough of her */
  {
    id: 'threat', day: 70, main: true, until: 89, when: (S) => !!worst(S) && !S.out && !S.was && S.shut !== 'yes', place: 'home', hours: [6.2, 20], label: 'See who’s on your step', title: 'Rookery Row',
    short: 'See who’s on your doorstep', goal: (S) => `There are two people on your doorstep, and they aren’t in a queue. They’re from ${SIDE_NAME[worst(S)]}.`,
    scene: [
      (S) => ['-', { watch: '“We’re not here officially,” says the taller one. It’s a day’s work to get that sentence out of the Watch. “It’s only that you owe the city. You’ve had wind from us, and you sold us. We’d like it back.”', share: '“We don’t want trouble,” says one. “We just want what’s ours. You had a share, same as us, and then you went and told them. We’ll have the share back. That’s all. That’s equal.”', mend: '“There’s nobody hurt,” says one, wiping his hands. “Not here. There’s eleven hurt back there. You could have stopped it, and you went for a walk. We’ve come for a turn. For them. We’re not asking.”' }[worst(S)]],
      (S) => { const w = worst(S); return { choose: [
        ['Hold out your wrist. “Take it.”', [['-', 'They hadn’t expected that. They take it. They’re very careful. One of them says thank you, by mistake.']], { threat: 'paid' }, { stand: { [w]: 2 }, energy: -0.4 }],
        ['Draw the key.', [{ fight: { foes: [{ kind: { watch: 'watch', share: 'low', mend: 'mend' }[w], n: 2, level: 2 }], place: 'home', can: { spare: true, yield: true, flee: true } },
          won: [['-', 'They sit on your step, in the end, side by side, getting their breath. You make them some tea. You don’t know what else one does.'], { set: { threat: 'fought' } }],
          lost: [['-', 'They take what they came for, and shut your door behind them, so that you won’t get cold.'], { set: { threat: 'robbed' }, energy: -0.5 }],
          talk: [['-', 'They look at the key. One of them says it isn’t worth it, and the other says that isn’t the point, and they go on saying so all the way down the street.'], { set: { threat: 'fought' } }] }], {}, { stand: { [w]: -1 } }],
        ['“You’re right. I’m sorry.”', [['-', 'It’s not what they came for. They stand there with it. You can see them wondering who they’re supposed to give it to.']], { threat: 'sorry' }, { stand: { [w]: 1 } }],
      ] }; },
    ],
    miss: { threat: 'dodged' },
  },
  /* ---------------------------------------------------------- lives, and other people noticing */
  {
    id: 'l_column', day: 40, eve: true, until: 59, when: (S, C) => C.life > 1 && (S.uncanny || 0) >= 1 && !S.out && alive(C, 'ulric'), who: 'ulric', spot: 'records:4', hours: [7, 21], label: 'You’ve got a column for me',
    short: 'See Ulric’s new column', goal: 'Ulric Voss has begun a new column, and it’s got your name at the top. The Hall of Records.',
    scene: [
      ['ulric', '“Things the Post knew before they had happened.” I began it as a joke. I don’t make jokes; I thought I’d see. It’s on its second page.', 'Read it to me'],
      ['ulric', 'You step over a cobble the day before it comes loose. You ask people how it went, and it goes. You say goodbye to some of them as though… I’d rather not finish that line. I can account for it one way only, and it isn’t arithmetic.'],
      { choose: [
        ['I’ve done these hundred days before.', [["ulric", "How many times?", "Tell them"], (S, C) => ['-', `“${['', 'Once', 'Once', 'Twice', 'Three times', 'Four times', 'Five times'][C.life] || 'A good many'},” you say. Ulric writes it down. Then crosses it out, and tears off the page, and folds it up very small.`, '…'], ['ulric', 'And does the sum ever come out?', 'Not yet.'], ['ulric', '“Yet.” That’s… I’ve been looking for that word for forty days. Thank you. …Courier. When it does. Would you mind telling me? I shan’t know to ask.']], { ulricKnows: true }, { trust: { ulric: 4 }, uncanny: 1 }],
        ['I’ve got good ears. That’s all.', [['ulric', 'Yes. That will be it. I’ll put “good ears”. …I don’t believe you. I want you to know that I’ve put it anyway.']], { ulricKnows: false }, { trust: { ulric: 1 } }],
      ] },
    ],
  },
  {
    id: 'l_kesh', day: 14, eve: true, until: 39, when: (S, C) => C.life > 1 && !S.out && alive(C, 'kesh'), who: 'kesh', spot: 'benches:5', hours: [7, 21], label: 'Can I tell you something mad?',
    short: 'Find someone who’d listen', goal: 'There’s one person on the plaza who’d listen to all of it, and not interrupt. By the benches.',
    scene: [
      ['kesh', 'I’m ninety-one. I’d be glad of it.'],
      (S, C) => ['-', C.life > 2 ? 'You’ve told this before, on this bench. You’ve got better at it. You leave out more.' : 'You tell it badly. You start with the last night, and have to go back.', '…'],
      ['kesh', 'And at the end of it you wake up. And you’ve still got the key, and we’ve none of us got a notion. …It’s a runaway. That’s what that is. I’ve seen it on a small clock. The spring gets right down to nothing, and whatever’s meant to stop it doesn’t, and it all goes back. Bang. Back to where it was wound from.', 'And I don’t?'],
      ['kesh', 'You’ve got hold of the key. What’s on the key end doesn’t turn with the spring. …Oh, my dear. You poor thing. How do I do, at the end? No. Don’t say. Do I get to finish my sentence?'],
      { choose: [
        ['Tell the truth.', [(S, C) => ['-', 'You tell it straight, the way you’d give someone a letter. Kesh listens to it with their eyes shut.', '…'], ['kesh', 'Well. Then you’ll have to carry it for me, won’t you? You’ll be the only one who heard. …It’s the catch that wants looking at. Behind the ring. Nobody’s been behind that ring. Somebody would have to have the lid off.']], { keshTold: 'all' }, { trust: { kesh: 3 }, uncanny: 1 }],
        ['Yes. Every time.', [['kesh', 'You’re a kind girl, and a dreadful liar. Anselm was just the same. …It’s the catch, I should think. Behind the ring. You’d have to have the lid off.']], { keshTold: 'all' }, { trust: { kesh: 2 }, uncanny: 1 }],
      ] },
    ],
  },
];

export const SIDE_BEATS = [...COURT_BEATS, ...WATCH_BEATS, ...SHARE_BEATS, ...MEND_BEATS, ...NONE_BEATS, ...OUT_BEATS, ...EVENING_BEATS, ...EXTRA];

/** Dusk at the stools on the eightieth: what else can be tried, by who holds the stools and what's been learned. */
export const SIDE_NIGHT = (S, C) => [
  ...(S.side === 'share' && S.bell === 'said' && alive(C, 'corra') ? [['Ring the bell. Ask who’s short.', [
    ['-', 'You ring it. It’s a small bell, and it’s dark, and it’s the wrong time of day. They know what it means, though. It’s been every noon for forty days.', '…'],
    ['corra', 'I’m short! …Well? Come on. I’m not doing it on my own.', '…'],
    ['-', 'Somebody else says it. And somebody else. It goes back through the crowd like a dropped tray, and you can’t shove a person who’s just told you that. They stand there, passing things along.', '…'],
    ['vesna', 'I never had to do a thing. I just stood here. I’m short as well, as it happens.', '…'],
  ], { night: 'held', nightBy: 'bell' }, { stand: { share: 1 }, trust: { corra: 2, vesna: 1 }, all: 0.5 }]] : []),
  ...(S.side === 'mend' ? [['“Who’s worst?”', S.triage === 'right' || S.vent === 'clear' ? [
    ['-', 'You say it the way Fen says it, in that flat, quick voice, with your sleeves up. It stops them. They look at each other. They’d been one thing, and now they’re four hundred people, and some of them are holding somebody up.', '…'],
    ['quill', 'That one! By the lamp! He’s saying “after you”!', '…'], ['-', 'They pass him forward over their heads. Then somebody’s gran. By the time it’s done they’re a queue. Nobody could say when that happened.', '…'],
  ] : [['-', '“Me,” says somebody. “ME,” says somebody else. It was the wrong thing to ask people who’ve seen you guess. The back moves up. It lasts about a minute.', '…']], { night: S.triage === 'right' || S.vent === 'clear' ? 'held' : 'broken', nightBy: 'worst' }, { stand: { mend: 1 }, trust: { quill: 1 } }]] : []),
  ...(S.side === 'watch' && S.order === 'post' ? [['Say, “Home.”', [
    ['-', 'You only say the one word. Four hundred people turn round, all at once, like a page. You can hear them going off down four streets, in step; and then the doors.', '…'],
    ['vesna', 'Nine years I’ve wanted to see that. …They never looked at me. Did you notice? They looked at you.', '…'],
  ], { night: 'held', nightBy: 'home' }, { stand: { watch: 1 } }]] : S.side === 'watch' ? [[S.order === 'soft' ? 'Link arms with the Watch, and walk forward. Slowly.' : 'Give the order. “Go home.”', S.order === 'soft' ? [
    ['-', 'Eleven of you, in a row, with your arms through each other’s. You don’t push. You walk, very slowly, like people crossing ice. And what do you do, when somebody comes at you like that? You turn round. You find that you’re walking too.', '…'],
    ['vesna', 'We walked them home. We walked four hundred people home. …I’ve not let go of your arm. Sorry.', '…'],
  ] : [['-', 'There’s a voice for it. You hadn’t known you’d got it. It goes out over their heads, and there’s a silence. “Whose home?” somebody says. “You’ve put my mum out of hers.”', '…'], ['-', 'The back moves up. It lasts about a minute.', '…']], { night: S.order === 'soft' ? 'held' : 'broken', nightBy: 'watch' }, { stand: { watch: S.order === 'soft' ? 1 : -1 } }]] : []),
  ['Draw the key. Hold it high.', [
    ['-', 'It catches the light from the gauge. Everyone sees it. Everyone stops. You’ve never in your life heard four hundred people be so careful.', '…'],
    ['-', 'They go home. They go home backwards, some of them, so as not to take their eyes off you. A boy asks his father who that is. “That’s the Post,” his father says. “Don’t look.”', '…'],
  ], { night: 'held', nightBy: 'key', feared: 'yes' }, { stand: { watch: -1, share: -2, mend: -1 }, trust: { quill: -2, vesna: -1, corra: -1, dmitri: -1 } }],
];

/** What the people who can be lost on a side's account leave behind (as EFFECTS in script.js). */
export const SIDE_EFFECTS = {
  corra: { rosamund: ['a candle end', 'It’s mine. It’s the ones I’ve been lighting at the crates. They kept all the ends. There’s about forty. They’ve tied them up, like a bunch of flowers.'], odile: ['six empty tins, stacked', 'They’ve washed them. They’ve washed every one, and put them inside each other. …I’ll need a minute to check the count.'] },
  ulric: { hollis: ['page two hundred and six', 'It was in with their receipts. All this time. They’ve corrected a comma. They’ve CORRECTED a — it’s right, though. It’s better. Oh, you terrible ruler-shaped person. I’ll never win one again.'], casimir: ['a list, in alphabetical order', 'It’s everybody. It’s simply everybody. They’re at the end, and I’m just above, and there’s a note. “In case it’s of use.” …I gave him a whole department, and never once asked them to sit down.'] },
  fen: { quill: ['a very large key', 'It’s got string on. So it’ll go round my neck. They’d already done the string. It’s the right length for me. It’s not the right length for them.'], kesh: ['a note, in pencil', '“Tuesday: tell Kesh about the man with two left feet.” It’s a list. It’s all things they’d been saving up to tell me. There are eleven pages of it. …Read me one. Read me the feet.'] },
  brann: { ione: ['a spanner', 'It’s mine. I lent him that when I had my first hands. He’s cleaned it. He never cleaned a thing in his life that he meant to go on using.'], kesh: ['a drawing of eight people on a crank', '“BEST CREW.” He’s given us all our right hats. He’d have been fourteen. He was sweeping up. I didn’t know that he was looking.'] },
  ione: { brann: ['a small flat bell', 'They always said it was flat. It’s not. …It is. It’s a quarter tone flat, and I’m going to hang it over my own bench, and I’ll have words with anyone who says so.'], vesna: ['a length of clean rope', 'It’s for the bell. It’s spliced. There’s a mark on it, in red thread, for where my hand goes. So they’d seen. They’d seen that I polished it.'] },
  rosamund: { lunet: ['one glove', 'It’s the one I mended. They’ve worn it through again, in just the same place. …I heard the boots. On the ninetieth. I heard one. I’m still waiting for the other.'], vesna: ['a night-watch lantern, still warm', 'It’s against regulations, to leave one lit. I’ve amended the regulations.'] },
  marrow: { jory: ['a very old oil can', 'It’s nearly full. They must have just filled it. They said, “If it sticks, that’s my fault, and if it doesn’t, that’s yours.” It won’t stick. It won’t EVER.'], vesna: ['a receipt, for one bridge', '“Kept in good order, forty-one years. Returned.” It’s signed. There’s a space for me. I’ve been carrying it about. I don’t know what I’d put for the date.'] },
};

/** [day, who, condition, what happened, otherwise]: see NEWS in script.js. */
export const SIDE_NEWS = [
  [35, 'vesna', 'side:watch', 'You’ve been seen with the band on. Two people have stopped telling you things. One’s started.'],
  [35, 'ulric', 'side:share', 'You’ve been seen in the queue, with your jar, behind everybody and in front of nobody. Somebody let you go first. You had to have a word with them.'],
  [35, 'quill', 'side:mend', 'You’ve been seen with your sleeves up. People have started showing you things in the street. Elbows, mostly.'],
  [47, 'odile', 'slip1:lost', 'It’s been noticed that a good many people below the line are always out when the Watch calls. Odile has offered a prize for the first one to be in.'],
  [48, 'corra', 'bell:said', 'It’s every noon, now. They ring it, and somebody says it. Yesterday it was a man in a very good hat. He had to be held up afterwards. He’d enjoyed it.'],
  [55, 'perrin', 'stamp:ours', 'There are twenty-seven people on a List of seventeen. The Watch has counted them four times, and has decided to be tired.'],
  [56, 'odile', 'store:joined', 'Odile and Ulric can be heard disputing from the far side of the plaza. They’ve got a table for it.'],
  [63, 'vesna', 'order:soft', 'There’s an order hanging in the Watch House with nobody’s name on it. The Watch take their hats off going past.'],
  [64, 'vesna', 'order:post', 'At dusk there’s a sound that goes all round the plaza. It’s doors. Nobody has had to be told twice.'],
  [66, 'ulric', 'crumb:post', 'Nobody rings the bell now. You’ve got it. At noon they sit at the long table, and look up the street to see if you’re coming.'],
  [77, 'dmitri', 'order:post', 'Dmitri has been telling the one about the bishop through a letterbox, it being after dusk. He laughs, says Dmitri, but he won’t come out.'],
  [78, 'ulric', 'crumb:post', 'There was a full jar on a step this morning, with a ticket. “For the Post to give to somebody.” There’s one like it on most steps.'],
  [77, 'quill', 'tap:post', 'You’ve seen to two hundred and eleven people. Quill has them all written up. There’s a name that isn’t on it, and Quill has left a space.'],
  [64, 'marrow', 'raised:yes', 'The west bridge is up. In the evenings there’s a light over there, going on, and off, and on.'],
  [65, 'brann', 'ring:open', 'The third ring’s off its bolts. People go and look. You can see the dust where it’s been.'],
  [66, 'casimir', 'ring:given', 'Casimir has been seen in his shirtsleeves, holding a spanner by the wrong end, and being told.'],
  [67, 'dmitri', 'table:laid', 'There’s a table at The Slack Spring that’s always laid for four. Nobody’s been told to. Dmitri moves the salt.'],
  [84, 'quill', 'feared:yes', 'Children have been playing a game where one of them’s the Post. The rest have to stand very still.'],
];

export function sideLetter(S, C, day) {
  const s = S.side;
  if (S.out) return { 30: ['Ulric Voss', '“I’ve checked it. I can’t find what’s wrong with it. I’ve never been so uneasy. U.V.”'], 50: ['somebody small', '“I HAD it. I had it TWICE. Can we do it again.”'], 70: ['Vesna Hask', '“If it’s not a rope, and it’s not an order, what do I call it in the book? I’ve put ‘hands’. V.H.”'], 90: ['Quill Dunmore', '“How does it end? You needn’t say. I just thought I’d ask twice.”'] }[day] || null;
  return { 30: s && { watch: ['Vesna Hask', '“Seven sharp. Bring the band. I’ve put you down as ‘one of us’, and then I had to get up and walk about.”'], share: ['Ulric Voss', '“You left your hat. I have weighed it, out of habit. U.V.”'], mend: ['Fen Dunmore', '“tomorrow. early. bring biscuits. not for me. (for me)”'] }[s],
    50: S.found ? ['nobody', 'There’s nothing under the door. There’s a clean square on the mat, where people have been stopping, and deciding.'] : null,
    60: { post: ['the Watch', '“All in by ten past. I went round again, so as to have somebody to tell. V.H.”'], hard: ['Vesna Hask', '“It’s signed. I did it with my left hand. I don’t know who I thought that would fool.”'], soft: ['Casimir Vantreuil', '“I slept. I believe I had been waiting for someone to tell me no. C.V.”'], sold: ['the Watch', '“Property of the Watch: one band, grey. We’ve left it on the nail. V.H.”'] }[S.order] || { post: ['Ulric Voss', '“I have been to look at the hook where the bell was. It’s a very good hook. U.V.”'], all: ['Corra Brindle', '“You could’ve had more. You know that? I just wanted to be sure that you knew. C.B.”'], cut: ['nobody', 'It’s a bowl. It’s empty, and it’s been washed. It’s got a Low Water glaze.'] }[S.crumb] || { given: ['Casimir Vantreuil', '“I find it’s righty-tighty. Did everybody know this? C.V.”'], open: ['the Watch', '“Received: one sword-stick. It’s got a very pretty handle. I’ve put it with the umbrellas. V.H.”'] }[S.ring] || (S.shut === 'yes' ? ['nobody', 'There’s nothing under the door. There’s a clean square on the mat, where somebody stopped, and thought about it.'] : S.table === 'laid' ? ['The Slack Spring', '“Four soups, one table. Paid. We don’t know by who. They all say it was them.”'] : null), 70: S.tap === 'post' ? ['Quill Dunmore', '“You did 31 people today. I counted. You said ‘I’m fine’ 31 times as well.”'] : null }[day] || null;
}

/** The last page, by side. Null: script.js's own endings, for a life that came to nothing in particular. */
export function sideEnding(S, C, days, turned) {
  if (S.out === 'done') return outEnding(S, C, days, turned);
  if (S.both === 'yes') return bothEnding(S, C, days, turned);
  if (S.side === 'watch' && S.gate) return watchEnding(S, C, days, turned);
  if (S.side === 'share' && S.shared) return shareEnding(S, C, days, turned);
  if (S.side === 'mend' && S.stopit) return mendEnding(S, C, days, turned);
  if (!S.side && S.noneEnd && !S.out) return noneEnding(S, C, days, turned);
  return null;
}

/** What some answers come to, for the page of lives (G.loop.turn). Said when the flag is set. */
export const TURNED = {
  double: { watch: 'let the Watch think you were theirs', share: 'let the Same Share think you were theirs', mend: 'let the Menders think you were theirs' },
  found: { yes: 'were found out, on both sides at once' }, shut: { yes: 'had every door in the city shut on you', no: 'said sorry at all three doors' },
  stamp: { ours: 'had ten more places printed', turned: 'turned Perrin in' },
  raised: { yes: 'raised the west bridge again' }, corraHome: { post: 'took Corra home', place: 'gave Corra your place', none: 'moved Corra along' },
  store: { joined: 'got Odile and Ulric to one table', open: 'gave the jars back', shut: 'shut the green door again' }, ulric: { said: 'got Ulric to say it', lent: 'gave Ulric your share', left: 'left Ulric to the sum' },
  behind: { good: 'held the ring up', hurt: 'let the ring slip', out: 'called them out from behind it' }, tap: { post: 'took the key from Fen, and kept it' }, ways: { carried: 'went on carrying for the ones you’d left', no: 'left the others to it' },
  table: { laid: 'got all three to one table', joined: 'took a side over supper', refused: 'ate by yourself' }, step: { open: 'opened your own door', shut: 'had only the one bed' },
  west: { held: 'held the west street', lost: 'let Rosamund walk it alone', back: 'pulled the line back' }, lockmarrow: { fetched: 'fetched Marrow over', lost: 'waved a lantern at Marrow' }, ward: { held: 'held the Mender’s door' }, door: { held: 'met it in the street' },
  both: { yes: 'asked the others what they’d do' }, out: { council: 'asked for all three at once', done: 'gave the word' },
};
