/**
 * The Same Share: Ulric's ledger and the Low Water's law. They are right that nobody goes above anybody, and wrong that
 * it's enough to be equal. Rival: Odile Ember, who weighs to the grain, and has been buying people's shares from them.
 *
 * Flags: bell 'said'|'quiet' · look 'right'|'wrong' · turnN 'good'|'poor' · store 'open'|'shut'|'joined' · crumb 'all'|'cut'|'post'|'sold'
 *        passing 'told' · lockmarrow 'fetched'|'lost' · shared 'passed'|'hungry'|'round' (crumb 'post': she takes it to them, and they leave it all to her)
 */
import { ASK_OVER, MORTAL, alive, down, heart, on, reading } from './nodes.js';

const share = on('share');

export const SHARE_BEATS = [
  {
    id: 's_bell', day: 40, main: true, until: 49, when: share, who: 'ulric', spot: 'rule~bell', cast: { corra: 'rule~seat.13', dmitri: 'rule~seat.15' }, hours: [6.5, 20.5], label: 'What’s the bell for?',
    short: 'Ask Ulric about the bell', goal: 'There’s a table forty feet long round the Heartwell, made of doors, with a bell on the end of it. Ulric is standing beside the bell, not ringing it.',
    scene: [
      (S) => ['ulric', down(S) ? 'They have a law, over the canal. “If you are short, say so.” I thought that we might try it here. At noon. With a bell. I’ve been standing here since noon yesterday.' : 'One rings it, and then anybody who’s short says that they’re short. That’s all of it. It’s not in any of the volumes. I’ve been standing here since noon yesterday.', 'And nobody’s said it?'],
      ['ulric', 'I haven’t rung it. I can’t ask them to say a thing that I can’t say. I’ve tried it at home. I get as far as “I”.'],
      { choose: [
        ['Take the bell, ring it, and say it. “I’m short.”', [
          ['-', 'It’s loud. All down the table the spoons stop. You say it in your ordinary voice, and it sounds like something you’ve dropped.', '…'],
          ['dmitri', 'Well, I am as well. If we’re all owning up. I’ve been short since I was wound; look at me.', '…'],
          ['corra', 'I’m not. I’ve got half a turn over. First time in my life. Who wants it?', '…'],
          ['ulric', '…I am rather short today. There. Good heavens. Is that all it is?'],
        ], { bell: 'said' }, { stand: { share: 2 }, trust: { ulric: 2, corra: 1 }, energy: 0.2 }],
        ['Ring it, and let somebody else begin.', [
          ['-', 'It’s loud. All down the table the spoons stop. Forty people look at their soup. You can hear them being fine.', '…'],
          ['corra', 'Oh, for pity’s sake. I’m short. I’ve been short six years. It doesn’t hurt.', '…'],
          ['-', 'Somebody passes something along. It’s a start. You notice that nobody’s looking at you.'],
        ], { bell: 'quiet' }, { trust: { corra: 1 } }],
      ] },
    ],
    miss: { bell: 'quiet' },
  },
  /* ---------------------------------------------------------- job: reading people */
  {
    id: 's_look', day: 40, eve: true, until: 49, after: ['s_bell'], when: share, who: 'corra', spot: 'rule~seat.4', hours: [6.5, 21], label: 'Who’s not saying?',
    short: 'Find who’s short, with Corra', goal: 'Somebody at the long table is short, and won’t say so. Corra says it takes one to know one.',
    scene: [
      ['corra', 'There’s three of them come and sat here since the bell. They all say they’re fine. Two of them are. I’ve half a turn in this jar. You look. They’ve got used to me looking.'],
      reading({ ask: 'A lamplighter, whistling. A woman doing up a child’s buttons. A big man off the coal carts, telling a story.', who: [
        { name: 'the lamplighter', look: 'He’s whistling the same four bars. He isn’t cold, and he isn’t tired. He just only knows four bars.' },
        { name: 'the woman with the buttons', look: 'She’s done that button up three times. Her hands get as far as the top one, and stop, and start again at the bottom. She’s smiling at the child the whole while.' },
        { name: 'the coal man', look: 'He’s loud, and he’s pink, and he’s got to the part with the horse. He’s sitting down because he’s got an audience.' },
      ], then: (i) => (i === 1 ? [
        ['-', 'You don’t say it. You sit down next to her, and hold out the jar, and look at something else. After a bit the weight goes out of your hand.', '…'],
        ['corra', 'See? You just made it so she wasn’t the only one looking at the wall. It’s the same with the cold. You don’t fight it off. You let it think you’ve stopped, and then you haven’t. …You’re all right at this.'], { teach: 'hush' },
        { set: { look: 'right' }, stand: { share: 1 }, trust: { corra: 2 } },
      ] : [
        ['-', 'They’re very nice about it. They take it, because you’ve asked, and because it’d be rude not to. It’s the woman with the buttons who gets up to go, and gets as far as the lamp.', '…'],
        ['corra', 'I’ve got her. I’ve got her, give me that key. …It’s all right. I looked at the wrong ones for years. It’s always whoever’s smiling at somebody else.'],
        { set: { look: 'wrong' }, trust: { corra: 1 } },
      ]) }),
    ],
    miss: { look: 'wrong' },
  },
  /* ---------------------------------------------------------- job: winding */
  {
    id: 's_turn', day: 50, eve: true, until: 59, when: share, who: (S, C) => C.firstOf('dmitri', 'ulric', 'corra'), spot: 'stools:2', hours: [6.5, 19.5], label: 'Is it always one person turning?',
    short: 'Give the keeper a hand', goal: 'The same share for everyone, and one tired keeper on the crank to make it. They’d like a hand at the stools.',
    scene: [
      [null, 'We all get the same out, and one poor soul puts it all in. That’s not equal. That’s just having a poor soul. So we’re taking turns. It’s your turn. It’s everyone’s. Get hold.', 'Take hold'],
      { wind: { title: 'Everyone’s turn', hint: 'There are six of you on it. Turn when a ring closes on the still one.', bpm: 74, beats: 14, seed: 505 },
        good: [['-', 'You get it going, and you don’t let it stop, and people step in and out of it as if it were a skipping rope. By the end you couldn’t say whose turn it was. The jars are all full to the same line.', '…'], ['corra', 'There’s one left over. There’s never been one left over.'], { set: { turnN: 'good' }, stand: { share: 1 }, all: 0.5 }],
        poor: [['-', 'It’s not a skipping rope. Everybody’s very sorry, and there are elbows. But the jars get filled, and they’re all as empty as each other.'], { set: { turnN: 'poor' }, trust: { dmitri: 1 } }] },
    ],
  },
  /* ---------------------------------------------------------- job: a fight. The rival */
  {
    id: 's_store', day: 50, main: true, until: 59, when: (S, C) => share(S) && alive(C, 'odile'), who: 'ulric', spot: 'records:2', hours: [6.5, 19], label: 'You’ve found something in the sum',
    short: 'Look at Ulric’s jars', goal: 'Ulric’s jars come out even, and the people who had them don’t. They’re at the Hall of Records.',
    scene: [
      ['ulric', 'Eleven people drew a full share this morning and had run down by two. I asked one what they’d done with it. They said that they’d sold it. I said, to whom? They said, “Somebody very fair.” There’s a store, behind the market stalls. I’ve been as far as the corner, twice.', 'Go round there'],
      ['-', 'It’s a neat green door, and it’s the only one in the city that isn’t propped open, or part of the table. There are two large people beside it. “Trade only,” one says.'],
      { choose: [
        ['Hold the key low. “I’ve a delivery for Odile.”', [['-', '“What sort?” “The sort you sign for.” And it turns out that nobody has ever got into trouble for letting the post through.']], { storeBy: 'post' }, { stand: { share: 1 } }],
        ['Draw it. “Open the door.”', [{ fight: { foes: [{ kind: 'cudgel', n: 2 }], place: 'board:2', can: { spare: true, yield: true, flee: true } },
          won: [['-', 'They sit down on either side of the door, where they’d been standing. One of them passes you the latch key. “Ember pays by the hour,” he says. “We’ll be wanting the whole hour, for this.”'], { set: { storeBy: 'key' } }],
          lost: [['-', 'They’re quite careful with you. They put you down on a sack. When you’ve got your wind back, the green door’s open, and Odile Ember is standing in it with her arms folded.'], { set: { storeBy: 'sack' } }],
          talk: [['-', 'They look at it. They look at each other. “It’s only by the hour,” one says, and holds the door for you.'], { set: { storeBy: 'key' } }] }]],
      ] },
      ['-', 'Inside it’s jars, on shelves, each with a ticket: a name, a weight, and what was paid. Two hundred turns. And Odile Ember, with folded arms.', 'You’re buying their wind.'],
      ['odile', 'Off people who’d sell it to somebody worse. They’d take two pence for a day of their life. So I pay four, and write the name on it, and when they’re on their knees I go round, and leave it on the step.', 'Who told you that you could?'],
      ['odile', 'Nobody! You gave them all the same and called it finished. Same’s not finished. Same’s where you START. Your lot can’t see who’s going under. I can. They come to me to do it.'],
      { choose: [
        ['Open the store. Give it all back today.', [['odile', 'They’ll be back here with it by Friday. …They will, you know. Take it. Take the tickets off first. They needn’t all know who else.']], { store: 'open' }, { stand: { share: 2 }, trust: { odile: -1 } }],
        ['Come and do it with us. In the daylight.', [['odile', 'With him? With the ledger? He doesn’t put a column for “too proud”. I’ve got a column for that. …He could use my column.', 'He’d be delighted.'], ['odile', 'He’ll dispute it. Good. I haven’t had a proper dispute since the bridge went up.']], { store: 'joined' }, { stand: { share: 2, watch: 1 }, trust: { odile: 3, ulric: 1 } }],
        ['Shut the door. I never saw it.', [['odile', 'Hm. I’ll put you down as paid up. Go on. You’re blocking trade.']], { store: 'shut' }, { stand: { share: -1 }, trust: { odile: 2 } }],
      ] },
    ],
    miss: { store: 'shut' },
  },
  /* ---------------------------------------------------------- the turning point */
  {
    id: 's_crumb', day: 60, main: true, only: true, fetch: { who: 'tamsin', at: 16.5, line: 'They’re going to vote, up at the Records. On the crumb. Ulric keeps saying they can’t start, because there’s a chair empty. It’s your chair. They’ll start in a minute anyway.' }, when: (S) => share(S) && !S.was, who: 'ulric', spot: 'records:2', cast: { vesna: 'records:1' }, hours: [6, 21], label: 'What does the crumb come to?', title: 'The Hall of Records',
    short: 'Be there when it’s cut', goal: 'The share is about to be cut again, and Ulric would like somebody else to be in the room. The Hall of Records.',
    scene: [
      ['ulric', 'I’ve divided it as finely as I can. There’s a size of share that a person can’t stand up on. I’d hoped we shouldn’t meet it until the nineties. We’ll meet it in ten days.', 'What can be done?'],
      (S) => ['ulric', down(S) ? 'There’s a motion. Four people have signed it. It says that the Low Water managed on the leak for forty-one years, and could again. One would only have to shut a pipe and call it even. Everyone on this side would stand till the end. I’ve checked. I hate it, and it’s correct.' : 'There’s a motion. Four people have signed it. It says that a share’s wasted on anybody who can’t get up on it. There are eleven of them. I’ve checked it. I hate it, and it’s correct.', '…'],
      ['vesna', 'If you carry it I’ll have to do it. I’d like to say now that I don’t want to find out whether I would.', '…'],
      ['-', 'Ulric has sat down. You’ve never seen Ulric sit down in the daytime. There’s a jar on the desk, a full one, with a ticket on it. “Voss.” It’s got yesterday’s date on, and there’s another behind it.'],
      function ask(S, C) { return { choose: [
        ['Everyone means everyone. We all get smaller.', [
          ['ulric', 'Yes. Thank you. I’d have liked it to be the other way, for about a minute, at four this morning. I’m glad that you weren’t there.'],
          { warn: 'ulric', text: 'They’ve been putting their own share back in the jar for days, and won’t say so. Ulric won’t see the seventieth on that.', until: 69 },
        ], { crumb: 'all' }, { stand: { share: 3 }, trust: { ulric: 2, marrow: 2, nettle: 1 } }],
        S.tried ? null : [down(S) ? 'Everyone. And whoever can’t come for it, I’ll take it to them.' : 'They can’t come for it. I’ll take it to them.', S.bell === 'said' && C.stand('share') >= 4 ? [
          ['ulric', 'To the door? All of them?', 'I know where they live.'],
          ['-', 'Ulric gets up, and unhooks the bell from the end of the table, and puts it in your bag, and does up the buckle.', '…'],
          ['ulric', 'Then it’s you who’ll be asking. They’d tell you. I believe they’d tell you anything. …It’s four hundred and six doors, courier. You’ll want to start at once.'],
          { set: { crumb: 'post' }, stand: { share: 2 }, trust: { ulric: 2 }, all: 0.5 },
          { warn: 'ulric', text: 'They’ve been putting their own share back in the jar for days, and won’t say so. Ulric won’t see the seventieth on that.', until: 69 },
        ] : [['ulric', S.bell === 'said' ? 'They wouldn’t open to you. I’m sorry. You’ve been seen on both sides of the table.' : 'They’d tell you that they were fine. You’ve never once said it yourself, you see. Not where they could hear.'], { set: { tried: 'bag' } }, ask], {}, {}],
        [down(S) ? 'Carry the motion. Shut the pipe.' : 'Carry the motion.', [
          ['ulric', 'I see. …I see. I’ll need it in writing. I’m sorry. I need everything in writing, it’s how I’ve got this far without having to notice anything.', '…'],
          (S2) => (down(S2) ? ['-', 'You go down with Vesna, and turn it off. It’s a small tap for a thing like that. Under the bridge you can hear somebody, a long way down the pipe, tap twice, as you’d knock at a door.'] : ['-', 'Vesna goes round to the eleven doors. You go with them. You’ve carried something to every one.']),
          { warn: 'ulric', text: 'They’ve been putting their own share back in the jar for days, and they’ve put the pen away. Ulric won’t see the seventieth like that.', until: 69 },
        ], { crumb: 'cut', low: down(S) ? 'apart' : S.low }, { stand: { share: -2, watch: 1 }, trust: { ulric: -3, marrow: -5, nettle: -4, jory: -2, corra: -2 } }],
        ['It’s failed, Ulric. It has to be somebody’s to decide.', [
          ['ulric', 'Yes. It fails. I told you that it would, on the twenty-second. I told you how. …I’d hoped that you would argue.'],
          { choose: [
            ['Give it to the Watch. They’ll hold it.', [['vesna', 'I’ll hold it. I’ll hold it as gently as I can. I’m not promising that’s gently.']], { side: 'watch', crumb: 'sold', was: 'share' }, { power: 'watch', stand: { watch: 3, share: -4 } }],
            ['Give it to Fen. Whoever’s going under, first.', [['ulric', 'Fen knows who that is. I’ve only ever known how many. …Tell them I’d like to come and watch. I’d stand at the back.']], { side: 'mend', crumb: 'sold', was: 'share' }, { power: 'mend', stand: { mend: 3, share: -3 } }],
          ] },
        ], {}, {}],
      ].filter(Boolean) }; },
    ],
    miss: { crumb: 'cut' }, missToast: 'You weren’t there, and the motion was carried by one. Somebody’s share was shut off last night, to keep the others even.',
  },
  {
    id: 's_ulric', day: 60, main: true, until: 69, after: ['s_crumb'], when: (S, C) => share(S) && !!S.danger.ulric && alive(C, 'ulric'), who: 'ulric', spot: 'benches:1', hours: [6, 22], label: 'You’re short, Ulric',
    short: 'Make Ulric say so', goal: 'Ulric is giving their share away, and won’t see the seventieth. Make them say so. They’re on a bench by the Heartwell, which isn’t like them.',
    scene: [
      ['ulric', 'I beg your pardon. I’m perfectly all right. I’m taking the air. Hollis recommended it.', 'There were three jars on your desk.'],
      ['ulric', 'I’m the one who does the dividing. It leaves a remainder. I simply thought that the remainder had better be me. You’d be surprised how tidy it is.'],
      (S) => ({ choose: [
        ['Say it. Out loud. It’s your bell.', S.bell === 'said' ? [['ulric', 'I said it once. I thought that would do.', 'It’s every day, Ulric.'], ['ulric', '…I’m short. I’m extremely short. I’m so tired, courier, I read a seven as a one.', '…'], ['-', 'Somebody on the next bench has heard. They don’t make anything of it. They get up, and undo their coat, and sit down next to Ulric Voss, and take their hand.'], { safe: 'ulric' }] : [['ulric', 'I can’t. I’ve never once heard you say it. Forgive me. I did listen for it.', 'Say it first'], ['-', 'So you do. It’s eleven at night, near enough, and there’s nobody there but a bench. You say it. And Ulric shuts both eyes, and says it back.'], { safe: 'ulric' }], { ulric: 'said' }, { stand: { share: 1 }, trust: { ulric: 4 }, energy: -0.1 }],
        ['Take mine. I’ll not argue.', [['ulric', 'That only moves it. It’ll be you on the bench.', 'Then you’ll come and find me.'], ['ulric', '…Yes. Yes, I should think I would. I’d walk right round the plaza. I’ll put it down as a loan.'], { safe: 'ulric' }], { ulric: 'lent' }, { trust: { ulric: 3 }, energy: -0.35 }],
        ['Leave them to it. It’s their sum.', [['ulric', 'Thank you. Everyone’s been so kind. It’s a relief to talk to somebody accurate.']], { ulric: 'left' }, {}],
      ] }),
    ],
  },
  /* ---------------------------------------------------------- what only the Low Water knows */
  {
    id: 's_pass', day: 70, main: true, until: 74, when: (S, C) => share(S) && down(S) && S.crumb !== 'cut' && alive(C, 'nettle'), who: 'nettle', spot: 'quay:0', cast: { marrow: 'quay:1' }, hours: [6, 21], label: 'What do you do when there’s none?',
    short: 'Ask Nettle about small shares', goal: 'Nettle Achterby says there’s a size of share under the smallest, and that they’ve lived on it. The Fish Quay, over the canal.',
    scene: [
      ['nettle', 'None? We’ve had none. The winter the pipe froze. Sit down. No, properly. Give me your hand.', 'What did you do?'],
      ['nettle', 'Sixty-four of us and nothing coming. Somebody had about a turn left. So we all sat down on this quay, in the dark, all in a line, and held on. And whoever had it had it for a breath, and gave it to the next one. Round and round.', 'One turn? For sixty-four people?'],
      ['marrow', 'You don’t need to run on it. You’re sitting down. You only need to not stop. A breath’s enough, if there’s another one coming.', '…'],
      ['nettle', 'All night. You can’t hang on to it, that’s the trick. The minute anybody hangs on to it, it stops with them. I had it four hundred times. I’ve never had so much of anything in my life.', '…'],
      ['-', 'Nettle’s hand is very warm. You notice there’s something in it, small, going round, like a bird. Then it’s in yours. It’s all you can do not to close your fingers.', 'Pass it on'],
      { learn: 'share.passing', line: 'A whole quarter lived a night on one turn: sat down, held hands, and passed it on every breath. Nobody hung on to it. A city could do it, if it had to stand still.' },
      { set: { passing: 'told' }, stand: { share: 1 }, trust: { nettle: 2, marrow: 1 } }, { teach: 'gaff' },
      ['marrow', 'I’ve told that to your side once. Forty years ago, across the water. I expect it was windy.', '…'],
      ['nettle', 'And if you’re ever holding on to something and it comes at you: don’t go away from it, sweetheart. Go past it.'],
    ],
  },
  /* ---------------------------------------------------------- the last ten days */
  {
    id: 's_marrow', day: 90, main: true, only: true, after: ['winding90'], when: (S, C) => share(S) && down(S) && alive(C, 'marrow'), who: (S, C) => (alive(C, 'jory') ? 'jory' : 'ulric'), spot: 'canal:1', hours: [13, 22], label: 'Where’s Marrow?', title: 'The west bridge',
    short: 'Fetch the small one back', goal: 'The grey has got across the quays. Everyone’s over the bridge but one. There’s somebody small at the end of the west street, looking at the other side.',
    scene: [
      [null, 'They said “somebody’s got to see to the lamps”. And I said, “There’s no one to see them, Gran.” And they said, “There’s you. You’ll look.” And I am looking. And there’s one lamp left.', '…'],
      { warn: 'marrow', text: 'Marrow is still at the lock, on the wrong side of the bridge, and the grey is on the steps. If nobody goes over tonight, they won’t be coming back.', until: 90 },
      ['-', 'You can see it from here. It’s quite quiet. It goes up the lock stairs a step at a time, like somebody who doesn’t want to wake the house. There are people standing in it. ' + MORTAL],
      { choose: [
        ['Draw the key, and go over.', [{ fight: { foes: [{ kind: 'grey', n: 2, level: 1 }], place: 'footing:0', mortal: true, can: { flee: true } },
          won: [
            ['marrow', 'I said I’d stop till last. I didn’t mean you to come and check. …Is that Dob’s coat it had on? No. Dob’s with you. Dob’s with you. It’s only what it does.', '…'],
            ['marrow', 'I greased it. In case anybody wants to come back over. You’ll leave it down?', 'It’s down.'],
            ['-', 'You go back across with Marrow Tench’s hand on your shoulder. It’s heavy as a door. At the far end somebody small has stopped being brave, all at once, and is being held on to.'],
            { safe: 'marrow' }, { set: { lockmarrow: 'fetched' }, stand: { share: 2 }, trust: { marrow: 4, jory: 4 } }],
          lost: [['-', 'You get as far as the middle. Marrow gets the rest of the way, and picks you up like a sack of coke, and says some things about the Post.'], { safe: 'marrow' }, { set: { lockmarrow: 'carried' } }],
          talk: [['-', 'You go over. It doesn’t touch you, if you don’t stop. Marrow’s at the gate with an oil can, and looks at you, and at the steps, and puts it down. “All right,” says Marrow. “All right. I only wanted somebody to come and say.”'], { safe: 'marrow' }, { set: { lockmarrow: 'fetched' }, stand: { share: 2 }, trust: { marrow: 4, jory: 4 } }] }]],
        ['Wave the lantern. Call them over.', [['-', 'You call. Jory does the lamp, with a ladle, the way they did for you: on, and off, and on. And over there the last light goes on, and off, and on. And then it’s only on. It’s still on in the morning, with somebody standing by it, grey, one hand on the gate.'], { lose: 'marrow', why: 'is standing at the lock, with one hand on the gate, beside a lamp that’s still going' }], { lockmarrow: 'lost' }, { trust: { jory: -2 } }],
      ] },
    ],
    miss: { lockmarrow: 'lost' }, missDo: 'loseMarrow',
  },
  {
    id: 's_last', day: 96, main: true, only: true, when: share, who: (S, C) => C.firstOf('ulric', 'corra', 'vesna'), spot: 'rule~table', cast: { corra: 'rule~seat.9' }, hours: [6, 21], label: 'How big is it?',
    short: 'Look at the last share', goal: 'The share for the last four days has been weighed. Somebody’s holding it up to the light, at the long table.',
    scene: [
      [null, 'It’s that. There. If you tilt it. It’s the same for everybody. You couldn’t slide a knife between them. And there isn’t a soul in the city who could stand up on it.', '…'],
      (S) => (S.store === 'shut' ? ['-', 'And that’s the hour that the green door opens, behind the market, and Odile’s two large friends come across the plaza with a handcart. They’ve been told to fetch the last of it to somewhere safe. They mean it kindly. They’ve brought four others.'] : S.store === 'joined' ? ['-', 'Odile Ember has brought her column. “Too proud: nineteen,” she says. “I’ve been round. They’ll all come, if you don’t call it anything.”', '…'] : null),
      (S) => (S.store === 'shut' ? { choose: [
        ['Draw the key.', [{ fight: { foes: [{ kind: 'cudgel', n: 3 }], place: 'stools', can: { spare: true, yield: true, flee: true } },
          won: [['-', 'They leave the cart. It’s a good cart. Somebody small gets up on it to see better.']], lost: [['-', 'They take half. They count it out. They’re scrupulous about it.'], { set: { halved: 'yes' } }], talk: [['-', 'They stop at the edge of the crowd, because there’s no way through it that isn’t somebody. They leave the cart.']] }]],
        ['Get on the cart, and ask them to sit down.', [['-', '“We’re working,” says one. “I know,” you say. “Sit down anyway.” And he looks round, and he’s the only one on the plaza still standing.']], {}, { stand: { share: 1 } }],
      ] } : null),
      (S) => ({ choose: [
        S.crumb === 'post' ? ['Put it in the bag. I’ll find whoever needs it.', [
          ['-', 'It’s the quickest vote there’s ever been. Somebody lifts the whole of it into your bag, and somebody else does up your coat. They look so relieved.', '…'],
          (S2, C) => [C.firstOf('corra', 'ulric', 'vesna'), 'You’ll never do it. …I don’t mean you’re slow. I mean I’ve met us.'],
        ], { shared: 'round' }, { stand: { share: 1 }, all: 0.5 }] : null,
        ASK_OVER(S),
        ['Don’t share it out. Pass it round.', [
          ['-', 'It takes a while to say. You get everybody to sit, first, which isn’t easy, and take hands, which is harder. Then somebody at the front has the whole of it, everything that’s left; and gasps; and gives it to the next one.', '…'],
          (S2, C) => [C.firstOf('corra', 'ulric', 'vesna'), S2.passing === 'told' ? 'Don’t hang on to it! That’s it. That’s right. You’ve had it. You’ll have it again. Let go.' : 'What do I do with it? …Oh. You just — oh. There’s more coming. There’s always more coming, isn’t there? If nobody stops.'],
        ], { shared: 'passed' }, { stand: { share: 3 }, all: 1 }],
        ['The same for everyone. A crumb each. That’s what we said.', [
          ['-', 'So that’s what’s done. It takes all day, and it’s weighed, and it’s fair. People take their crumb, and thank you, and carry it home very carefully in both hands.', '…'],
          (S2, C) => [C.firstOf('ulric', 'corra', 'vesna'), 'I’ve ticked them all. Every one. It’s a perfect column. …Courier, I don’t think that I can look at it.'],
        ], { shared: 'hungry' }, { stand: { share: -1 } }],
      ].filter(Boolean) }),
    ],
    miss: { shared: 'hungry', sharedAlone: true },
  },
  {
    id: 's_end', day: 100, main: true, only: true, when: (S) => share(S) && S.shared !== 'round', who: (S, C) => C.firstOf('ulric', 'corra', 'dmitri'), spot: 'rule~bell', hours: [8, 18.8], label: 'Are you short?',
    short: 'See who rang the bell', goal: 'Somebody has rung the bell, on the last morning, out of habit. The end of the long table.',
    scene: [
      [null, 'I rang it, and then I couldn’t think who for. I’m not short. I’m not anything. I just wanted to hear somebody ask.'],
      { choose: [
        ['I’m short.', [['-', 'It isn’t even noon. Nobody minds. Somebody undoes their coat.']], { lastBell: 'said' }, { all: 0.5, energy: 0.2 }],
        ['Sit down, and ask how they slept.', [['-', 'It takes most of the morning. They’d slept quite well.']], { lastBell: 'sat' }, { all: 0.5 }],
      ] },
    ],
  },
];

export function shareEnding(S, C, days, turned) {
  if (S.shared === 'passed') return { id: 'share-passed', title: 'Pass it on', paras: [
    `${turned ? `The Heartwell didn’t stop at midnight; there were ${days} days on it that had been won by hand. Nobody was looking.` : 'The Heartwell stopped at midnight, and for a while nobody noticed.'} They were sitting on the ground, all of them, in a line that went round the plaza and up the steps and in and out of The Slack Spring, holding hands, and the last turn in the city was going round. You had it for a breath. You had it, all told, about two hundred times.`,
    `${turned ? 'It was still going round when it got light.' : 'It got light. It was still going round. It can’t go round for ever; Ulric had done the sum. But nobody had been able to say, all night, who it stopped with.'} ${alive(C, 'ulric') ? 'Ulric had it four times running, by accident, and apologised.' : 'There was a space kept, between Corra and Dmitri, for somebody tall.'} ` + 'Then, in the middle of all that quiet, inside the Heartwell, something very small slipped. You felt it in your teeth.',
  ] };
  if (S.shared === 'round') return { id: 'share-round', apart: true, title: 'Next door', paras: [
    `${heart(turned, days)} You were on a doorstep at the time, with the last of the wind in your bag. You’d been to every door in the city. At every one of them somebody had looked at it, the way you’d look at the last cake on the plate, and said that they were all right, thank you, but that you might try next door.`,
    `They weren’t lying, much. They’d been taught to say when they were short, and they’d been taught to pass it on, and somewhere about the seventieth they’d learned to leave it all to you. ${S.nextDoor === 'laid' ? 'You put it down in the middle of the long table, in the end, and it sat there, ticking, with the chairs round it.' : 'It was still in the bag. It had been offered to four hundred people, and not one of them was the worse for it, or the better.'}`,
    'It was the kindest thing you’d ever carried. You couldn’t get anybody to sign for it.',
  ] };
  return { id: 'share-hungry', title: 'Exactly the same', paras: [
    `${heart(turned, days, 'won by hand, and nobody left standing to see the needle')} It had been shared out to the last grain. Everybody had a crumb. They sat at home with it, in both hands, each of them with exactly as much as the next, and nobody had enough to cross the street.`,
    'It was fair. You could have put a rule along it. In the morning the grey was the same depth in every street.',
  ] };
}
