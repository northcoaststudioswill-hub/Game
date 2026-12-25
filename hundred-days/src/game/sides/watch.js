/**
 * The Watch: the List, and the line under it. They are right that somebody has to hold a door, and wrong about what a
 * door is for. Rival: Perrin Fallow, last name above the line, who forges places on it for the people underneath.
 *
 * Flags: slips.. · forger 'named'|'passed' · stamp 'taken'|'left'|'ours' · order 'hard'|'soft'|'post'|'sold' · band 'kept'|'off'
 *        drawer 'read' · west 'held'|'walked'|'lost' · gate 'shut'|'open'|'home' (order 'post': she wrote it herself, and they do as it says)
 */
import { ASK_OVER, MORTAL, alive, down, heart, on, reading, round } from './nodes.js';

const watch = on('watch'), hard = (S) => watch(S) && S.order === 'hard';
/** Has she let anybody through who wasn't on it, or told a slip that nobody was in? */
const looked = (S) => S.slip1 === 'lost' || S.forger === 'passed' || S.stamp === 'ours';

export const WATCH_BEATS = [
  /* ---------------------------------------------------------- job: carry */
  ...round({ id: 'w_slip', day: 40, main: true, until: 49, when: watch, hours: [6.5, 20.5], short: (k) => ({ lunet: 'Take a slip to Lunet', dmitri: 'Take a slip to Dmitri', corra: 'Take a slip to Corra' }[k]), goal: (k) => ({ lunet: 'Vesna has given you three slips, folded once. One’s for Lunet Sallow, who has joined the end of the queue without a number.', dmitri: 'A slip from the Watch, for Dmitri Lattimer, on the bench they’ve named Tuesday.', corra: 'Another slip is for Corra Brindle, at the crates by the north street.' }[k]) }, [
    ['lunet', 'rule~line', 'Something from the Watch', [
      { do: 'give' },
      ['-', '“You are not at present on the List. You may apply.” Under it there’s a space for reasons. It’s about as long as your thumb.', '…'],
      ['lunet', 'I made the coat he’ll have been wearing when he wrote this.'],
      { choose: [
        ['I’m to wait for an answer.', [['lunet', 'Tell them the hem’s coming down at the back. Tell them I noticed.']], { slip1: 'stood' }, { stand: { watch: 1 }, trust: { lunet: -1 } }],
        ['I’m sorry, Lunet.', [['lunet', 'I know you are. You’ve got a face for it. I expect that’s why it’s you they send.']], { slip1: 'sorry' }, {}],
        ['Fold it up again. “You weren’t in.”', [['lunet', 'I wasn’t, was I? I was out all day. I’ll go and be out.']], { slip1: 'lost' }, { stand: { watch: -1 }, trust: { lunet: 2 } }],
      ] },
    ]],
    ['dmitri', 'benches:0', 'Something from the Watch', [
      { do: 'give' },
      ['dmitri', '“May apply.” I’ve had worse notices. I had one that said “also appeared”.', '…'],
      ['dmitri', 'What do I put for reasons? “Will be missed by draughts.” …Go on, you write it. You’ve got the hand.'],
      { choose: [
        ['Write: “Makes people laugh.”', [['dmitri', 'They’ll want evidence. …You’ve put it in ink. You daft girl. You’ve put it in ink.']], { slip2: 'wrote' }, { trust: { dmitri: 3 } }],
        ['They don’t read them, Dmitri.', [['dmitri', 'No. I didn’t think they would. But you came and said so, and sat down to do it. That’s a better class of notice altogether.']], { slip2: 'true' }, { trust: { dmitri: 1 } }],
      ] },
    ], { main: false, eve: true, until: 59 }],
    ['corra', 'crates', 'Something from the Watch', [
      { do: 'give' },
      ['corra', 'Six years I’ve been not on it. It’s nice to have it in writing. Is it stiff? It’ll do for the draught.', 'Vesna asked me to bring it.'],
      ['corra', 'And who’s wearing the band?'],
      { choose: [
        ['I am.', [['corra', 'Good. I can’t stand it when they say “the Watch”, as if it was weather.']], { slip3: 'owned' }, { stand: { watch: 1 } }],
        ['Take the band off to talk to her.', [['corra', 'Don’t do that. Put it back. I’d sooner know which one I’m talking to.']], { slip3: 'off' }, { trust: { corra: 1 } }],
      ] },
    ], { main: false, eve: true, until: 59 }],
  ]),
  /* ---------------------------------------------------------- job: reading people */
  {
    id: 'w_forger', day: 50, main: true, until: 59, when: watch, who: 'vesna', spot: 'rule~numbers', hours: [6.5, 17.5], label: 'You’ve one too many',
    short: 'Help Vesna count the queue', goal: 'There are seventeen numbers on the board by the stools, and eighteen people under it. Vesna would like your eyes.',
    scene: [
      ['vesna', 'Eighteen slips came through that rope this morning. Somebody’s printing them. They’re good. Ours smudge. I could turn everybody out and check. I’d sooner not turn anybody out.', 'Which ones aren’t you sure of?'],
      reading({ ask: 'Three of them. An old man with a stick, a woman with a basket, and a boy’s father holding a very small coat.', who: [
        { name: 'the man with the stick', look: 'His slip is soft with being taken out and looked at. He’s had it since the first morning, and he still doesn’t believe it.' },
        { name: 'the woman with the basket', look: 'She’s reading the poster about the by-laws, and moving her lips. She’s cross about the queue. Nobody’s cross about a queue who thinks they might be put out of it.' },
        { name: 'the man with the small coat', look: 'His slip is new, and flat, and he’s holding it by the edges so as not to smudge it. He’s looking at nobody at all. He’s doing it very hard. There’s printer’s ink on the coat’s cuff.' },
      ], then: (i) => (i === 2 ? [
        ['-', 'He knows before you get there. He holds it out to you. “It’s for her,” he says. “I’m not using it. I’m only standing here with it.”'],
        { choose: [
          ['Tell Vesna.', [['vesna', 'Right. …I’ll walk him home. I’ll walk him home myself, and I’ll go by the stools. If I happen to stop there I happen to stop there. Where did he get it?', '“Perrin Fallow,” he says. “They wouldn’t take any money. They were quite upset about it.”']], { forger: 'named' }, { stand: { watch: 2 } }],
          ['Give it back to him. “This one’s all right.”', [['vesna', 'You’re sure?', 'I’m sure.'], ['vesna', 'Then I must have miscounted. I do, at this time of day. …Who’s printing them, though? I’ve got to ask that out loud. I’ve got a witness.', '“Fallow,” he says, before you can stop him. He thinks he’s helping.']], { forger: 'passed' }, { stand: { watch: -1 }, trust: { vesna: 1 } }],
        ] },
      ] : [
        ['-', 'It isn’t. You’ve asked somebody, in front of forty people, whether they’ve a right to be wound, and they have, and now they always will have been asked.', '…'],
        ['vesna', 'It’s that one, then. With the coat. He’s crying. I’ll see to it. He says it’s Fallow, courier. He says Fallow wouldn’t take any money.'],
        { set: { forger: 'wrong' }, stand: { watch: -1 } },
      ]) }),
    ],
    miss: { forger: 'missed' },
  },
  /* ---------------------------------------------------------- job: climbing. The rival */
  {
    id: 'w_stamp', day: 50, eve: true, until: 59, after: ['w_forger'], when: (S, C) => watch(S) && !S.missed?.w_forger && alive(C, 'perrin'), who: 'vesna', spot: 'watch', hours: [6.5, 19], label: 'Where’s Perrin’s press?',
    short: 'Go to Perrin, for Vesna', goal: 'Vesna knows where Perrin is printing. She’d like it to be you who goes. The Watch House.',
    scene: [
      ['vesna', 'There’s a light on the leads at Copperleaf, by the big chimney. I can’t get a ladder up there without the whole street coming to hold it. Fallow’s seventeenth of seventeen, you know. And they’re up there making eighteens.', 'I’ll go'],
      { climb: { at: [10, -1.9, -4.9], name: 'The light', task: 'Climb to the light on Copperleaf’s roof before Perrin has packed up the press.', label: 'Put your head round the chimney', who: 'perrin', limit: 100 },
        won: [
          ['perrin', 'Friend! Mind the ink. …Is that a post-key? It’s much bigger from the front. I yield. I should like it known that I yielded before you’d got both feet on the roof.', 'Draw the key, or don’t'],
          { choose: [
            ['Hold it low. “Why, Perrin?”', [
              ['perrin', 'Because I got in. By one. There’s a woman I sold a cracked jug to, who’s under the line, and I’m on it, for “trade”. I’ve sold people things they didn’t need all my life. I thought I’d try the other thing. It’s awful, friend. You don’t sleep.', '…'],
              { choose: [
                ['Take the stamp. Leave Perrin.', [['perrin', 'You’ll say I’d gone? …You’re a terrible policeman. I mean that as a man of business.']], { stamp: 'taken' }, { trust: { perrin: 3 }, stand: { watch: 1 } }],
                ['Print me ten.', [['perrin', '…Friend. FRIEND. What name shall I put?', 'All different.']], { stamp: 'ours' }, { trust: { perrin: 4 }, stand: { watch: -1 } }],
                ['Come down to the Watch House.', [['perrin', 'Yes. I thought so. Would you carry the case? No? Then I’ll leave it. It’s a good case. …They’ll take me off it, won’t they? The List. Well. There’s a neatness to that.']], { stamp: 'turned', perrinOff: true }, { stand: { watch: 3 }, trust: { perrin: -2 } }],
              ] },
            ], {}, {}],
            ['Raise it. “Hand over the stamp.”', [
              ['perrin', 'Take it! Take it, it’s yours. …Do you know, I had two large friends coming up to help me carry. I’d have been so embarrassed if they’d got here first.', '…'],
              ['-', 'They’re a bit late. They’re waiting for you at the bottom of the ladder.'],
              { fight: { foes: [{ kind: 'cudgel', n: 2 }], place: 'copperleaf:2', can: { spare: true, yield: true, flee: true } },
                won: [['-', 'They weren’t paid for this. One of them says so, sitting down. You’ve got the stamp. It’s a potato. It’s a beautifully cut potato.']],
                lost: [['-', 'When you’ve got your breath back they’ve gone, and so has the stamp. They’ve put your scarf straight. It’s that sort of district.'], { set: { stamp: 'left' } }],
                talk: [['-', 'They look at the key, and at each other, and remember they’re wanted at home. You’ve got the stamp. It’s a potato. It’s a beautifully cut potato.']] },
            ], { stamp: 'taken' }, { stand: { watch: 1 }, trust: { perrin: -1 } }],
          ] },
        ],
        lost: [['-', 'It’s dark, up by the chimney, when you get there, and warm, and there’s a smell of ink. Somebody has left one slip, under a stone, made out to “The Post”. It says you may apply.'], { set: { stamp: 'left' } }] },
    ],
    miss: { stamp: 'left' },
  },
  /* ---------------------------------------------------------- the turning point */
  {
    id: 'w_order', day: 60, main: true, only: true, fetch: { who: 'tamsin', at: 16.5, line: 'Vesna’s been standing in the Watch House since this morning with a bit of paper. Vesna isn’t reading it. Vesna’s waiting for you to be there. I’d come now. I’d run.' }, when: (S) => watch(S) && !S.was, who: 'vesna', spot: 'watch', cast: { casimir: 'watch:1' }, hours: [6, 21], label: 'You’ve got a paper in your hand', title: 'The Watch House',
    short: 'Hear the order with Vesna', goal: 'Vesna has had an order, and wants you there while it’s read. The Watch House, on the north side.',
    scene: [
      ['casimir', 'It has to be seven, now, not seventeen. I’ve been over it with a ruler. I’m sorry. I’ve got so good at saying that.', '…'],
      (S) => ['casimir', down(S) ? 'And the bridge is to go up again. Until tempers cool. I know whose words those are. I looked for others, and I found that they’re the only ones there are for it.' : 'And the ropes are to stay across, day and night. We can’t wind who we can’t count.', '…'],
      ['vesna', 'I’ve got a pen. It’s the order I always thought I’d get, one day. I used to lie awake and wonder what I’d do. And here it is, and I still don’t know.', '…'],
      ['vesna', 'Corra Brindle’s asleep in my back office. This puts Corra out in the frost with a week to live. I’m just reading out what it says.'],
      function ask(S, C) { return { choose: [
        ['It’s an order. We’ll do it, and do it gently.', [
          ['vesna', '…Gently. Right. That’s what I’ll put.', 'Sign it'],
          { set: { order: 'hard' } }, { warn: 'corra', text: 'Out of the Watch House, and below a line of seven. Corra won’t see the seventieth unless somebody takes them in.', until: 69 },
          (S2) => (down(S2) ? [
            ['-', 'Marrow Tench is standing on the bridge when you get there, in the middle, with a lock-bar held across. “A week,” says Marrow. “You said a week, last time. I wound it up for you myself.”', 'Draw the key'],
            { fight: { foes: ['marrow'], place: 'canal', can: { spare: true, yield: true, flee: true } },
              won: [['-', 'Marrow sits down against the rail, and looks at the bar, and lets go of it. “All right,” says Marrow. “All right. I’m going home. I’d get off it, if I were you.” And walks back, over there, before it goes up. It goes up beautifully. They’ve kept it greased.'], { do: 'bridgeUp' }, { set: { raised: 'yes' }, stand: { share: -4 } }],
              lost: [['-', 'You’re on your back, looking at a very large sky. “It’s stopping down,” says Marrow, from somewhere up in it, and gives you a hand up. “You can tell them you tried.”'], { set: { raised: 'no' }, stand: { share: -3, watch: -1 } }],
              talk: [['-', 'You both stand there. It’s Marrow who moves, in the end, the wrong way, home, before it goes up. “I’d get off it, if I were you.” It goes up beautifully. They’ve kept it greased.'], { do: 'bridgeUp' }, { set: { raised: 'yes' }, stand: { share: -4 } }] },
          ] : null),
        ], {}, { stand: { watch: 2, share: -1, mend: -1 } }],
        ['Don’t sign it, Vesna.', [
          ['vesna', 'It’s an order.', 'So was the bridge.'],
          ['-', 'Vesna Hask puts the cap back on the pen. It’s a small click. You feel it in your teeth, like the day the needle dropped.', '…'],
          ['vesna', 'No, my lord. The Watch will hold the door, and Corra’s on the inside of it. And you’ll write it out again, and there won’t be a line on it, only an order to stand in. …I’ve never said that before. Is that how it goes?', '…'],
          ['casimir', '…I believe that’s exactly how it goes. I’ve waited a good many years for somebody to say it to me. I had begun to think I’d have to do it myself.'],
          { safe: 'corra' },
        ], { order: 'soft' }, { stand: { watch: 3, share: 1 }, trust: { vesna: 3, casimir: 1, corra: 2 } }],
        S.tried ? null : ['Give me the pen.', !looked(S) && C.stand('watch') >= 2 ? [
          ['casimir', 'It’s an Assessor’s pen. One has to… Yes. Of course. It drips.'],
          ['-', '“EVERYBODY HOME BY DUSK. THE WATCH WILL WALK YOU. THE POST KNOWS THE DOORS.” There isn’t a line on it. There isn’t a question in it, either.', '…'],
          ['casimir', 'I’ve never seen one with a verb in it.', '…'],
          ['vesna', 'Corra hasn’t got a door.', 'Then it’s yours.'],
          ['vesna', 'Mine. Yes, ma’am. …I don’t know why I said that.'],
          { set: { order: 'post' }, stand: { watch: 1 }, trust: { corra: 1 } }, { safe: 'corra' },
        ] : [['casimir', looked(S) ? 'I can’t. It has to be somebody who has never once looked the other way. Vesna has it written down that you did. …It’s to your credit, I think. It’s only that it’s written down.' : 'I can’t. It has to be somebody that they’d get out of the way for. I don’t believe that they’ve made up their minds about you.'], { set: { tried: 'pen' } }, ask], {}, {}],
        ['Take off the band. Read it out on the plaza.', [
          ['-', 'You read it the way you’d read an address. By the time you get to “seven” there’s nobody on the plaza who isn’t listening. By the time you get to “Corra Brindle” there’s nobody behind you on the steps.', '…'],
          { safe: 'corra' },
          ['casimir', 'That was given to you in confidence, courier.', 'It was about them.'],
          { choose: [
            ['Give the stools to Ulric. The same for everyone.', [['ulric', 'I’ve a form of words ready. I’ve had it since the thirtieth. I’m ashamed to say that I practised it.']], { side: 'share', order: 'sold', was: 'watch' }, { power: 'share', stand: { share: 3, watch: -5 } }],
            ['Give the tap to Fen. Whoever needs it.', [['fen', 'Now? I’ve only got — yes. Yes. Give it here. Has anyone seen my other hand?']], { side: 'mend', order: 'sold', was: 'watch' }, { power: 'mend', stand: { mend: 3, watch: -5 } }],
            ['Nobody’s. I’ve finished with sides.', [['-', 'You hang the band on the nail where the notices go. It’s there for days. Nobody likes to be the one to take it down.']], { side: null, order: 'sold' }, { stand: { watch: -4 } }],
          ] },
        ], { band: 'off' }, { trust: { vesna: 1, corra: 2 } }],
      ].filter(Boolean) }; },
    ],
    miss: { order: 'hard' }, missDo: 'markCorra', missToast: 'Vesna waited until dark, and signed it. It’s a List of seven now.<br><b>Corra Brindle is in danger.</b> They’ve been put out of the Watch House, and it’s freezing.',
  },
  {
    id: 'w_corra', day: 60, main: true, until: 69, after: ['w_order'], when: (S, C) => hard(S) && !!S.danger.corra && alive(C, 'corra'), who: 'corra', spot: 'crates', hours: [6, 22.5], label: 'You can’t stay out here',
    short: 'Find Corra somewhere warm', goal: 'Corra has been put out in the frost, and won’t see the seventieth like that. Find them somewhere. They’re at the crates, by the north street.',
    scene: [
      ['corra', 'I can, you know. It’s the starting that’s hard, and I started years ago.', 'You’ll stop, Corra.'],
      ['corra', 'Everyone’s going to stop. I’m only going to be punctual. …You’ve got the band on. Are you moving me along?'],
      { choose: [
        ['Come home with me. There’s a chair by the kettle.', [['corra', 'You’d lose your band.', 'Yes.'], ['-', 'Corra looks at the good crate for a bit, and pats it, the way you’d pat a dog that isn’t coming. Then they get up. They weigh nothing at all. They’ve brought their own cup. “You don’t fight it off, the cold,” says Corra, on the way. “You let it think you’ve stopped, and then you haven’t.”'], { teach: 'hush' }, { safe: 'corra' }], { corraHome: 'post' }, { stand: { watch: -2 }, trust: { corra: 4 } }],
        ['Have my place. I’m on the seven.', [['corra', 'And what’ll you run on?', 'Less.'], ['corra', '…I’ll take it. I’m going to say thank you, and you’re not going to make a face. Thank you. You made a face.'], { safe: 'corra' }], { corraHome: 'place' }, { stand: { watch: -1 }, trust: { corra: 4 }, energy: -0.3 }],
        ['Move along, Corra.', [['corra', 'There. That wasn’t so hard, was it? …No. I can see it was. Go on, then. I’ll go. I know where there’s a doorway.']], { corraHome: 'none' }, { stand: { watch: 1 }, trust: { corra: -4 } }],
      ] },
    ],
  },
  /* ---------------------------------------------------------- what only the Watch knows */
  {
    id: 'w_drawer', day: 70, main: true, until: 79, when: (S, C) => watch(S) && alive(C, 'casimir'), who: 'casimir', spot: 'records:0', cast: { vesna: 'records:1' }, hours: [7, 21], label: 'You’ve opened the drawer',
    short: 'See what Casimir has opened', goal: 'Casimir has opened a drawer at the Hall of Records that he’s been walking round for thirty years. He’d like a witness.',
    scene: [
      ['casimir', 'It sticks. I had always supposed that was why.', 'What’s in it?'],
      ['casimir', 'The order for the third ring. It’s two pages about polish. And then, at the foot, the words for taking it off again.', 'Read them to me'],
      ['-', '“To let go the ring: the Assessor at the gauge, and the Watch at the crank, and both to say, together, and loud enough to be heard by all present: <b>IT IS NOT OURS TO HOLD.</b>” And underneath, in pencil, in the same hand: “Not to be used.”', '…'],
      ['vesna', 'It’s a lock, and it’s got words for a key. My brother stood guard on that. He never knew he was half of how it opens.', '…'],
      ['casimir', 'You’ll see the difficulty. It lets go. That’s all it does. The needle would drop to wherever it honestly is, and the whole city would stand still. There’s nothing here about what one does next. I think that’s what frightened him.'],
      { learn: 'watch.ring', line: 'The third ring lets go if the Assessor and the Watch say together: “It is not ours to hold.” But then the whole city stands still, and somebody has to know what to do next.' },
      { set: { drawer: 'read' }, stand: { watch: 1 }, trust: { casimir: 2, vesna: 1 } },
      ['vesna', 'Put it back, my lord. …No. Leave it open. I’m tired of drawers.'],
    ],
  },
  /* ---------------------------------------------------------- the last ten days */
  {
    id: 'w_west', day: 90, main: true, only: true, after: ['winding90'], when: (S, C) => watch(S) && (alive(C, 'rosamund') || alive(C, 'vesna')), who: (S, C) => C.firstOf('rosamund', 'vesna'), spot: 'post', hours: [13, 22], label: 'That’s a lot of lanterns', title: 'The west street',
    short: 'Hold the line of lanterns', goal: 'The grey has got under the ropes. The Watch means to hold a line of lanterns across the west street tonight, and they’re short. The Watch House.',
    scene: [
      (S, C) => (alive(C, 'rosamund') ? [
        ['rosamund', 'It came up to the rope last night, and went under it. It’s made of lamps, I think, and benches, and a street’s worth of coats. It puts them out, one at a time, ever so gently. It’s doing my round, only backwards. I thought, if somebody walked behind it and lit them again, it’d have to wait.', 'Who’s walking it?'],
        ['rosamund', 'Me. I’ve done nine years of it. I’m only afraid of the dark, and it isn’t dark, is it? It’s grey.'],
        { warn: 'rosamund', text: 'Rosamund means to walk the grey line alone tonight. If nobody goes with them, or goes instead, they won’t come back.', until: 90 },
        { choose: [
          ['I’ll walk it. You keep the lamps behind me.', [['rosamund', 'It’s got a place in its back. A square one. I’ve seen it when it bends down. I think it was somebody’s job, once. I think it only wants winding.', MORTAL]], { west: 'mine' }, { trust: { rosamund: 2 } }],
          ['Nobody walks it. Pull the line back to the plaza.', [['rosamund', 'That’s nineteen houses.', 'They’re empty. You’re not.'], ['-', 'Rosamund stands there with a lantern in each hand. Then puts one out, to save the oil. By morning the west street is the colour of slate, and Rosamund Sallow is asleep in the Watch House, with both boots on.'], { safe: 'rosamund' }], { west: 'back' }, { stand: { watch: -1, share: 1 }, trust: { rosamund: 1 } }],
          ['It’s your round. I trust you with it.', [['rosamund', 'You always did have nice manners.'], ['-', 'The lanterns stay lit all night. Everybody says so. In the morning they’re still in a row, across the west street, burning. There’s somebody standing at the far end of it, grey, with one arm up, reaching to light the last.'], { lose: 'rosamund', why: 'is standing in the west street, with one arm up, reaching for the last lamp' }], { west: 'lost' }, { stand: { watch: 1 } }],
        ] },
      ] : [['vesna', 'There’s a thing out there as tall as the lamps, putting them out. There’s a square hole in its back. I’d be obliged if there were two of us.', MORTAL], { set: { west: 'mine' } }]),
      (S) => (S.west === 'mine' ? [
        { choose: [
          ['Draw the key, and go.', [{ fight: { foes: [{ kind: 'lamplighter' }], place: 'canal', mortal: true, can: { flee: true } },
            won: [['-', 'You get the key in, up between two bench slats, and turn it. It stops, bent over, with a lamp between its fingers. It thinks. And it lights it. It goes off along the west street the right way round, one after another, and somebody’s walking beside it, singing, a bit flat, so it’ll know that it isn’t on its own.', '…'], { safe: 'rosamund' }, { set: { west: 'held' }, stand: { watch: 2 } }],
            lost: [['-', 'You don’t remember getting back. Somebody carried you, and somebody sang. The line’s at the plaza now.'], { safe: 'rosamund' }, { set: { west: 'back' } }],
            talk: [['-', 'You walk it all night. It’s only walking. Whenever you stop you can hear your own spring, and behind you, one after another, all down the street, the lanterns. In the morning it’s exactly where it was.'], { safe: 'rosamund' }, { set: { west: 'held' }, stand: { watch: 2 } }] }]],
          ['Not tonight. Call them all in.', [['-', 'So you pull it back. It’s nineteen houses. They were empty. It’s only that you’d carried something to every one of them.'], { safe: 'rosamund' }], { west: 'back' }],
        ] },
      ] : null),
    ],
    miss: { west: 'back' },
  },
  {
    id: 'w_gate', day: 96, main: true, only: true, when: watch, who: (S, C) => C.firstOf('vesna', 'casimir'), spot: 'stools', cast: { casimir: 'stools:1' }, hours: [6, 21], label: 'What’s the rope for?',
    short: 'Say if the rope goes up', goal: 'The Watch has taken in the ropes from the streets. They’re on the ground at the stools, in one very neat coil. Somebody has to say whether it goes up.',
    scene: [
      (S, C) => [C.firstOf('casimir', 'vesna'), S.order === 'post' ? 'It’s only a question of the last night. We didn’t know what you’d like. I find that I’m rather looking forward to being told.' : S.order === 'hard' ? 'On the hundredth night there’s to be a rope round the Heartwell, and seven people inside it. They’ll have a little longer than the rest. Perhaps by hours. I find that I can’t remember what we were going to do with the hours.' : 'It’s only a question of the last night. People will want to stand close. All of them, all at once, in the dark. I’ve seen that. A rope would keep a space. I’m asking, this time. I’m not ordering.', '…'],
      (S, C) => [C.firstOf('vesna', 'casimir'), 'I’ll do what the Post says. You’re the only one of us who’s been in all the houses.'],
      (S) => ({ choose: [
        S.order === 'post' ? ['We won’t need it. Everybody home, with the door shut.', [
          (S2, C) => [C.firstOf('vesna', 'casimir'), 'On the last night? All of them? …They’ll go. That’s what bothers me. If it’s you that says it, they’ll just go.'],
        ], { gate: 'home' }, { stand: { watch: 1 } }] : null,
        ASK_OVER(S),
        ['Put it up. Hold the line to the end.', [(S, C) => (alive(C, 'vesna') && !['hard', 'post'].includes(S.order) ? [
          ['vesna', 'No. …I said I’d do what you said, and I meant it, and I’m not going to. I’ve got nothing left to hold it with, courier, but me. So you’ll have to come through me.', 'Hold the key low'],
          { choose: [
            ['Draw it.', [{ fight: { foes: ['vesna'], place: 'stools', can: { spare: true, yield: true, flee: true } },
              won: [['vesna', 'Good clean pull. You can tell a lot about a person. …Put your rope up. I’ll not be on either side of it.'], { set: { gate: 'shut', vesnaGone: true }, stand: { watch: -2 } }],
              lost: [['vesna', 'Stay down. Stay down, courier. There. I’ve wound that rope up, and I’m going to sit on it till the hundredth.'], { set: { gate: 'open' } }],
              talk: [['vesna', '…You’d really have done it. Put your rope up. I’ll not be on either side of it.'], { set: { gate: 'shut', vesnaGone: true }, stand: { watch: -2 } }] }]],
            ['Put the key away. “No. You’re right.”', [['vesna', 'I am? …Well. Mark the day.']], { gate: 'open' }, { stand: { watch: 1 }, trust: { vesna: 3 } }],
          ] },
        ] : [['-', 'It goes up. It’s good rope. All afternoon people come and look at it, and at which side of it they’re on.'], { set: { gate: 'shut' }, stand: { watch: 1, share: -2, mend: -1 } }])], {}, {}],
        ['Leave it down. Stand among them, and hold hands.', [
          (S, C) => [C.firstOf('casimir', 'vesna'), 'Hold… With whom?', 'Whoever’s next to you.'],
          (S, C) => [C.firstOf('vesna', 'casimir'), 'You can’t push somebody if you’re holding their hand. Nor can they. …It’s a line. It’s just a line with everybody in it.'],
        ], { gate: 'open' }, { stand: { watch: 1, share: 1, mend: 1 }, trust: { vesna: 2, casimir: 2 } }],
      ].filter(Boolean) }),
    ],
    miss: { gate: 'open', gateAlone: true },
  },
  {
    id: 'w_end', day: 100, main: true, only: true, when: watch, who: (S, C) => C.firstOf('casimir', 'vesna'), spot: 'records:0', hours: [8, 18.8], label: 'Is that the List?',
    short: 'See who’s at the List', goal: 'The List is still up, on the last morning. Somebody’s standing in front of it with a pen. The Hall of Records.',
    scene: [
      (S) => (S.gate === 'shut' ? [
        [null, 'I had thought that I should cross something out. I’ve been here since six. I find I’ve only room to add.', 'So add'],
      ] : [[null, 'I’m writing the others in. Underneath. There’s no line, now, so there isn’t an underneath. It’s only the bottom of the page. …I’ve run out of page. I’m going on to the wall.', 'Hold the ladder']]),
      { choose: [
        ['Write Corra’s name first.', [(S, C) => (alive(C, 'corra') ? ['-', 'It’s the first time it’s been written on anything by an Assessor since the house. Corra comes and looks at it. “You’ve spelled it right,” says Corra. “I’ll be blowed.”'] : ['-', 'It takes a long while to write, for five letters. Nobody says that it’s late.'])], { lastName: 'corra' }],
        ['Write “and everybody else”.', [['-', 'It isn’t how a list works. It’s how this one ends.']], { lastName: 'all' }],
      ] },
    ],
  },
];

/** What the last page says of a life on this side. */
export function watchEnding(S, C, days, turned) {
  const stop = heart(turned, days, 'won by hand, and the Watch wrote them on the board, and stood beside the number');
  if (S.gate === 'home') return { id: 'list-home', apart: true, title: 'Everybody in', paras: [
    `${heart(turned, days)} There was nobody there to see it. They were at home, all of them, with the door shut and a lamp lit, because you’d said so. Nobody was trodden on. Nobody was out in the cold. And in the whole of the city there was nobody standing next to anybody they hadn’t been standing next to all their life.`,
    `You’d tried every handle. ${alive(C, 'rosamund') ? 'Rosamund did that for nine years, hoping that somebody would ask them in, and' : 'It’s a long round, and'} you’d never understood it before. ${{ own: 'At ten to twelve you got as far as your own. It was locked. You’re very thorough.', knocked: 'At ten to twelve you knocked on one. They came at once. They stood up straight. They asked you if they’d done something wrong.' }[S.lastDoor] || 'By midnight there was only yours left to try, and there was nobody behind it.'}`,
    'You could see all the lamps from the Heartwell. There’s never been anywhere so safe. You’d have given a good deal to hear somebody say “after you”.',
  ] };
  if (S.gate === 'shut') return { id: 'list-gate', title: 'The rope', paras: [
    `${stop} There was a rope round it, and seven people inside, wound tight, in good order, with a great deal of room. You were one of them. You had a very good view. ${S.vesnaGone ? 'Vesna Hask wasn’t on either side of it. Vesna was out on the north street, trying the doors, telling whoever answered that it was all right.' : 'Vesna Hask stood at the knot with both hands on it, and didn’t look round.'}`,
    `Nobody pushed. That’s what you’d want people to know. All those people, and nobody pushed. They only looked at you. ${turned ? 'In the morning the rope was still up, and nobody could think what to say to anybody.' : 'You had three hours more than they did. You’ve never known three hours take so long.'}`,
  ] };
  return { id: 'list-line', title: 'The line held', paras: [
    `${stop} There wasn’t a rope. There was a line, all right: it went twice round the Heartwell and off up the north street, and it was everybody, holding hands, with the Watch spaced out along it like stitches. ${C.trust('casimir') >= 3 && alive(C, 'casimir') ? 'Casimir Vantreuil had hold of a stranger on either side. He said afterwards that he hadn’t been frightened. He said it twice.' : ''}`,
    `Vesna had wanted there to be a door. In the end there was, and it was open, and Vesna stood in it. ${S.order === 'soft' ? 'There’s an order in the frame at the Watch House with no signature. People ask what it is. “That’s the one I didn’t,” says Vesna.' : ''}`,
  ] };
}
