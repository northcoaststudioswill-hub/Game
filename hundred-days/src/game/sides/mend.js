/**
 * The Menders: the tap, and the lid off. They are right that a thing should be mended and not only shared, and wrong that
 * whoever mends can go without. Rival: Casimir Vantreuil, whose father's name is on the third ring.
 *
 * Flags: triage 'right'|'wrong' · vent 'clear'|'shut' · ring 'open'|'given'|'left'|'sold' · fenRests bool · tap 'post' (she has kept the key)
 *        behind 'good'|'hurt' · catch 'seen' · stopit 'stopped'|'kept'|'queue'
 */
import { ASK_OVER, MORTAL, alive, heart, on, reading, round } from './nodes.js';

const mend = on('mend'), opened = (S) => mend(S) && ['open', 'given'].includes(S.ring);

export const MEND_BEATS = [
  /* ---------------------------------------------------------- job: reading people */
  {
    id: 'm_triage', day: 40, main: true, until: 49, when: mend, who: 'quill', spot: 'rule~ward', hours: [6, 20.5], label: 'Where’s Fen?',
    short: 'Help Quill with the queue', goal: 'They’ve put cots out on the plaza, under an awning, and there’s a queue for them. Quill is holding it by themselves, with a piece of chalk.',
    scene: [
      ['quill', 'Fen’s got both hands in somebody. There’s one turn left till the four o’clock, and three people. I’m meant to say who’s worst, and I’m eleven. I don’t mind being eleven. I just don’t want to be eleven about this.', 'Budge up'],
      reading({ ask: 'A mason, who’s shouting. A seamstress with a limp. A porter who’s told everybody to go in front of him.', who: [
        { name: 'the mason', look: 'He’s furious. He’s got plenty to be furious with. He’s gone the colour of a good brick, and he’s tapping his foot in time.' },
        { name: 'the seamstress', look: 'It’s a real limp. It’s also an old one; there’s a lift in the shoe, worn down to match. She’s come about her eyes.' },
        { name: 'the porter', look: 'He’s leaning on the post. No: the post’s holding him up. He says, “After you,” to a woman who sat down some time ago. He says it again.' },
      ], then: (i) => (i === 2 ? [
        ['-', 'You get to him as his knees go. Quill’s got the key in before he’s down. Quarter turns. You hum. Quill says you’re flat, and doesn’t stop.', '…'],
        ['quill', 'It’s the ones who say “after you”. I’m writing that down. I’m going to write it on the wall.'],
        { set: { triage: 'right' }, stand: { mend: 1 }, trust: { quill: 2 } },
      ] : [
        ['-', 'You’ve got the key halfway round when the porter slides down the post. He does it very quietly. He’d told everybody to go first.', '…'],
        ['quill', 'I’ve got him. He’s only stopped a bit. I can do a bit. …It’s all right. I’d have picked that one too. He was the loudest.'],
        { set: { triage: 'wrong' }, trust: { quill: 1 } },
      ]) }),
    ],
    miss: { triage: 'wrong' },
  },
  /* ---------------------------------------------------------- job: carry */
  ...round({ id: 'm_oil', day: 40, main: true, until: 59, when: mend, hours: [6.5, 20.5], short: (k) => ({ ione: 'Take the warm oil to Ione', kesh: 'Take the other bottle to Kesh' }[k]), goal: (k) => ({ ione: 'Fen has given you two bottles of warm oil, wrapped in a sock. One’s for Ione Gearing’s hands. They’re at Gearwright Hall.', kesh: 'The other bottle’s for Kesh Dunmore, who’ll say they don’t want it. By the benches.' }[k]) }, [
    ['ione', 'workshop:1', 'From Fen. For the hands', [
      { do: 'give' },
      ['ione', 'I never told Fen about my hands.', 'You held the hammer in both of them.'],
      { choose: [
        ['Do them for her. Sit down.', [['-', 'It takes a while. They shake, and then they shake less. Neither of you says anything about it. There’s a whole row of Ione’s bells hanging over the bench, and one of them has started to hum.', '…'], ['ione', 'That’s D. …They don’t belong to anybody else, these hands. I forget that. Tell Fen I said it was the right sock.']], { oil1: 'sat' }, { trust: { ione: 3 }, stand: { mend: 1 }, hours: 0.3 }],
        ['Leave it on the bench.', [['ione', 'On the bench. Good. I’ll do it when I’ve finished this. …I’ll do it now.']], { oil1: 'left' }, { trust: { ione: 1 } }],
      ] },
    ], { main: false, eve: true }],
    ['kesh', 'benches:5', 'Fen sent you this', [
      { do: 'give' },
      ['kesh', 'Take it back. There’s somebody on a floor somewhere who needs it.', 'There’s always somebody on a floor.'],
      ['kesh', 'So there is. That’s what’s wrong with Fen’s way, you know. I don’t say it isn’t right. But there’s no bottom to it. You could pour a person in there and never hear the splash.', 'You mean Fen'],
      ['kesh', 'I mean anyone who’s good at it. …Give it here, then. I’ll put it on my knee, and I’ll say it helped, and you’ll tell Fen to sit down. That’s the trade.'],
      { set: { oil2: 'traded' }, trust: { kesh: 1 } },
    ], { main: false, eve: true }],
  ]),
  /* ---------------------------------------------------------- job: climbing */
  {
    id: 'm_vent', day: 50, main: true, until: 59, when: (S, C) => mend(S), who: (S, C) => C.firstOf('brann', 'ione'), spot: 'mender:2', hours: [6.5, 19], label: 'What are you listening to?',
    short: 'Listen at the Mender’s wall', goal: 'Something’s wheezing in the wall at the Mender’s, and somebody has their ear to it.',
    scene: [
      [null, 'That’s the vent for the whole back room. It’s blocked, so they’re all breathing what they breathed out yesterday. Somebody wants to go up on the roof and put an arm down it.', 'I’ve got an arm'],
      { climb: { at: [5, 0, -4.5], name: 'The vent', task: 'Climb to the vent on the Mender’s roof, and clear it.', label: 'Put your arm down the vent', limit: 110 },
        won: [['-', 'It’s a nest. It’s made of string and sawdust, and somebody’s glove. You move it to the next chimney, in one piece, in case. Under your feet a whole room breathes in.', 'Look round'], ['-', 'You can see right in under the gantry from up here. You can see that the third ring isn’t turning. The other two go round. The third one only shines.'], { set: { vent: 'clear' }, stand: { mend: 1 }, trust: { brann: 1, fen: 1 } }],
        lost: [['-', 'It takes too long. By the time you’ve got your arm down it, somebody underneath has broken a window instead. It does as well. It’s colder.'], { set: { vent: 'shut' } }] },
    ],
    miss: { vent: 'shut' },
  },
  /* ---------------------------------------------------------- the turning point. The rival */
  {
    id: 'm_ring', day: 60, main: true, only: true, fetch: { who: 'quill', at: 17.5, line: 'They’re all at the gauge, and Casimir’s got a SWORD. It’s a small one. It was in a stick. Fen’s shouting. Come and be there.' }, when: (S) => mend(S) && !S.was, who: 'fen', spot: 'gauge', cast: { brann: 'gauge:1', casimir: 'gauge:3', vesna: 'gauge:4' }, hours: [13, 22], soon: 'they mean to take the ring off', label: 'Are you going to do it?', title: 'The third ring',
    short: 'Go to the gantry this afternoon', goal: 'There’s a chain down from the gantry, with a hook on it. Fen and Brann mean to have the third ring off. Casimir means that they shan’t. The gauge, on the south side of the Heartwell, this afternoon.',
    scene: [
      ['fen', 'It’s a splint. Somebody put a splint on it forty years ago, and never came back to look. I want to look.', '…'],
      ['casimir', 'And if you take the splint off, and it falls? There are four hundred people standing round it. You’ll forgive me. I’ve seen four hundred people all want to be somewhere else.', '…'],
      ['brann', 'It’s four bolts. I put them in. I’d know them in the dark.', '…'],
      ['casimir', 'My father’s name is on that ring. I’ve brought two of the Watch, and this. I had lessons. I was told that I had a pretty wrist.'],
      ['-', 'It’s a stick with a blade in it. He’s holding it quite correctly. The end of it is going round and round, very slightly, like a bee.'],
      (S, C) => ({ choose: [
        ['Show him Hale’s letter. “It’s holding the needle, my lord. Nothing else.”', S.truth !== 'hushed' && C.trust('casimir') >= 2 ? [
          ['casimir', '“All it does is keep the needle still.” …He knew. He signed for it, and he knew, and he told me that it was a gift to the city. I polished it. When I was ten. As a treat.', '…'],
          ['-', 'He puts the blade back in the stick. It takes him three goes. Then he holds out his hand to Brann, for a spanner.', '…'],
          ['casimir', 'Which way does one turn it?'],
          { set: { ring: 'given' }, stand: { mend: 2, watch: 1 }, trust: { casimir: 3, brann: 1 } },
        ] : [
          ['casimir', 'I dare say. I can’t read that, with everybody looking. …You must see that I’d say the same if it were true.', 'He’s not going to move'],
          { choose: [
            ['Draw the key.', [{ fight: { foes: [{ kind: 'watch', n: 2 }], place: 'gauge:2', can: { spare: true, yield: true, flee: true } },
              won: [['-', 'They’re down, and they’re all right, and they’d both sooner have been at home. Casimir Vantreuil lifts his blade, and looks along it at you, and at the key. He opens his hand. It makes a small noise on the stones.', '…'], ['casimir', 'I yield. I believe one says that. I never got as far as that lesson.'], { set: { ring: 'open' }, stand: { mend: 1, watch: -3 }, trust: { casimir: -1 } }],
              lost: [['-', 'They sit on you, one on each side, apologetically. The ring stays on. Casimir stays too, all night, next to it, with his good coat over your shoulders. In the morning he goes and finds Brann himself, and asks what the bolts are for.'], { set: { ring: 'given' }, stand: { watch: -1 } }],
              talk: [['casimir', 'No. No, put it down, both of you. I’m not having anybody hurt over my father’s name. …Four bolts, you said. I’ll hold the lamp.'], { set: { ring: 'given' }, stand: { mend: 1 } }] }]],
            ['Leave it on. It’s holding.', [['fen', 'It’s holding the NEEDLE. …Fine. Fine! I’ll go and stick plasters on people, then. It’s what I’m for.']], { ring: 'left' }, { stand: { mend: -3, watch: 1 } }],
          ] },
        ], {}, {}],
        ['Draw the key.', [{ fight: { foes: [{ kind: 'watch', n: 2 }], place: 'gauge:2', can: { spare: true, yield: true, flee: true } },
          won: [['-', 'They’re down, and they’re all right, and they’d both sooner have been at home. Casimir Vantreuil lifts his blade, and looks along it at you, and at the key. He opens his hand. It makes a small noise on the stones.', '…'], ['casimir', 'I yield. I believe one says that. I never got as far as that lesson.'], { set: { ring: 'open' }, stand: { mend: 2, watch: -3 }, trust: { casimir: -2 } }],
          lost: [['-', 'They sit on you, one on each side, apologetically. The ring stays on. Casimir stays too, all night, next to it, with his good coat over your shoulders. In the morning he goes and finds Brann himself, and asks what the bolts are for.'], { set: { ring: 'given' }, stand: { watch: -1 } }],
          talk: [['casimir', 'No. No, put it down, both of you. I’m not having anybody hurt over my father’s name. …Four bolts, you said. I’ll hold the lamp.'], { set: { ring: 'given' }, stand: { mend: 1 } }] }], {}, {}],
        ['He’s right, Fen. You can’t gamble four hundred people.', [
          ['fen', 'I gamble them one at a time, every night, with nobody watching. That’s allowed. …You’re not with us, are you? You were just holding the lamp.'],
          { choose: [
            ['Give the tap to the Watch.', [['vesna', 'I’ll have it. I’ll need somebody to tell me who’s worst. …Fen? No. I’ll ask tomorrow.']], { side: 'watch', ring: 'sold', was: 'mend' }, { power: 'watch', stand: { watch: 3, mend: -5 } }],
            ['Share it out, the same for everyone, and let Fen sleep.', [['fen', 'Sleep. Is that what you think I’d do?']], { side: 'share', ring: 'sold', was: 'mend' }, { power: 'share', stand: { share: 3, mend: -4 } }],
            ['I’m with you. But not this.', [['fen', 'Then it’s plasters. Hand me that bag.']], { ring: 'left' }, { stand: { mend: -2, watch: 1 } }],
          ] },
        ], {}, {}],
      ] }),
      (S) => (S.side === 'mend' ? ['-', 'Fen’s hands are shaking. Fen looks at them as if they were a patient’s, and puts them in the apron, so as not to have to say what it is.'] : null),
      (S) => (S.side === 'mend' ? { warn: 'fen', text: 'They haven’t slept since the fifty-sixth. If nobody makes them stop, Fen won’t get up on the seventieth.', until: 69 } : null),
    ],
    miss: { ring: 'left' }, missDo: 'warnFen',
  },
  {
    id: 'm_fen', day: 60, main: true, until: 69, after: ['m_ring'], when: (S, C) => mend(S) && !!S.danger.fen && alive(C, 'fen'), who: 'fen', spot: 'ward:0', hours: [6, 23], label: 'When did you last sleep?',
    short: 'Make Fen sit down', goal: 'Fen hasn’t slept for days, and won’t see the seventieth like that. Make them sit down. Inside the Mender’s, on the west side.',
    scene: [
      ['fen', 'What’s today? Then no. I sat down on Tuesday. Pass me that. There’s a man over there with an arm.', 'There’s a man over there asleep, with an arm.'],
      ['fen', 'If I stop, somebody stops. You know that. You carry the letters.'],
      (S, C) => ({ choose: [
        ['Quill’s got the key. Quill’s good.', [['fen', 'Quill’s eleven.', 'Quill said “after you”, on the wall. In chalk. Go and look.'], ['-', 'Fen goes and looks. It’s in very neat capitals. Under it there’s a list of who came in today and what was done for them, and all of it’s right. Fen reads down to the bottom, and slides down the wall, and is asleep before they get to the floor. They’ve still got hold of your wrist. It’s a very particular grip, thumb under. You don’t get it off you till morning, and by then you’ve learned it.'], { teach: 'catch' }, { safe: 'fen' }], { fenRests: 'yes' }, { trust: { quill: 3, fen: 2 }, stand: { mend: 1 } }],
        ['Take the key out of their hand.', C.trust('fen') >= 3 ? [['-', 'It’s stuck to the palm. You have to do it a finger at a time. Fen watches you, and says nothing at all, and the last finger lets go by itself.', '…'], ['fen', 'I couldn’t put it down. I did try. I thought I’d have to be buried with it.'], { safe: 'fen' }, { choose: [
          ['Hang it up for Quill.', [['-', 'Fen’s asleep before it’s on the hook.']], {}, { trust: { quill: 2 } }],
          ['Put the string over your own head. “I’ve got them. Sleep.”', [['fen', 'You’ll have to pick.', 'I know.'], ['fen', 'It’s all right, once you get the way of it. Only you’ve got to tell somebody, when you’re…'], ['-', 'And that’s Fen asleep, half way through telling you something. You’ve a feeling that it was the important half.']], { tap: 'post' }, { stand: { mend: 2 }, trust: { quill: 1 }, energy: -0.1 }],
        ] }] : [['fen', 'Give that back. Give it BACK. I don’t know you well enough for that. …Sorry. No. I’m not sorry. I’ve a man with an arm.']], { fenRests: C.trust('fen') >= 3 ? 'yes' : 'no' }, { trust: { fen: 1 } }],
        ['There are nine people outside.', [['fen', 'Nine. Right. …Thank you for not fussing. Everybody fusses.']], { fenRests: 'no' }, { stand: { mend: 1 } }],
      ] }),
    ],
  },
  /* ---------------------------------------------------------- what only the Menders know */
  {
    id: 'm_behind', day: 70, main: true, until: 79, when: (S, C) => opened(S) && (alive(C, 'brann') || alive(C, 'ione')), who: (S, C) => C.firstOf('brann', 'ione'), spot: 'north', hours: [13, 21.5], soon: 'the ring comes off', label: 'Is somebody going behind it?', title: 'Behind the ring',
    short: 'Go in behind the third ring', goal: 'The bolts are out, and the ring’s on the hook. Somebody has to go in behind it while everyone else holds the rope. The north side of the Heartwell, after the winding.',
    scene: [
      (S, C) => (alive(C, 'brann') ? ['brann', 'I was thin, last time. I’ll have to go in sideways and think of nothing. If it slips while I’m in there, it’ll be quick. It’s two ton.', 'Then don’t let it slip.'] : ['ione', 'I’m going in. I can hold my hands still if I’m lying on them. If it slips it’ll be quick. It’s two ton.', 'Then don’t let it slip.']),
      (S, C) => ({ warn: C.firstOf('brann', 'ione'), text: 'If the ring slips while they’re behind it, that’s the end of them. Keep the beat, or call them out.', until: 79 }),
      (S, C) => { const who = C.firstOf('brann', 'ione'); return { choose: [
        ['Take the rope. Keep it up.', [{ wind: { title: 'Hold the ring', hint: 'Everybody pulls together. Miss too many, and it slips.', bpm: 66, beats: 16, seed: 701, pass: 0.4 },
          good: [
            ['-', `It holds. There’s a lamp moving about, behind the brass, and a good deal of breathing. Then ${C.first(who)} says, “Oh.” And then, “Come and look at this. Hold it, you lot. Courier. Put your arm in here.”`, 'Put your arm in'],
            ['-', 'You find it with your fingers. A thing like a tooth. It’s meant to have an edge, and hold what’s been wound. There isn’t an edge. It’s worn as smooth as a step.', '…'],
            [who, 'That’s the catch. That’s all that stops it running back. When the wind’s gone right down to nothing, that’ll slip, and the whole spring’ll go home, all at once, back where it started. You’d never mend it, not with it moving. It’d have your hand off. You’d have to stop the thing. On purpose. The whole Heartwell. And who’s going to stand still for that?'],
            { learn: 'mend.catch', line: 'Behind the third ring there’s a catch, worn smooth. When the wind runs right out it slips, and everything flies back to where it was wound from. It can’t be mended while the Heartwell’s moving. You’d have to stop it on purpose.' },
            (S2) => ({ safe: who }), { set: { behind: 'good', catch: 'seen' }, stand: { mend: 2 }, all: 0.5 },
          ],
          poor: [
            ['-', 'It’s nobody’s fault. Somebody’s boot goes, and somebody else’s, and then it’s two tons and a great many people holding a rope that isn’t holding anything.', '…'],
            ['-', `Behind the brass the lamp goes out. You hear ${C.first(who)} say something, quite clearly, in an ordinary voice. It’s “It’s only the catch.”`, '…'],
            { lose: who, why: 'went in behind the third ring, and it slipped' }, { set: { behind: 'hurt' }, stand: { mend: -1 } },
          ] }]],
        ['Come out of there. It isn’t worth you.', [['-', 'There’s a silence. Then a boot comes out, backwards, and the rest after it, covered in forty years of polish.', '…'], [who, 'I’d nearly got it. There’s something in there. It’s worn. …I’m not complaining. Nobody’s ever told me that before.'], { safe: who }], { behind: 'out' }, { stand: { mend: -1 }, trust: { [who]: 3 } }],
      ] }; },
    ],
    miss: { behind: 'out' },
  },
  /* ---------------------------------------------------------- the last ten days */
  {
    id: 'm_ward', day: 90, main: true, only: true, after: ['winding90'], when: mend, who: (S, C) => C.firstOf('fen', 'quill'), spot: 'mender', cast: { quill: 'mender:1' }, hours: [13, 22], label: 'Why are you carrying them all out?', title: 'The Mender’s',
    short: 'Help carry the cots out', goal: 'They’re carrying the last of the cots out of the Mender’s, to the awning on the plaza. The grey has got into the west side. Go and lend a hand.',
    scene: [
      [null, 'It came in under the back door. There were two in the end cots, and I turned round for a cloth. They’re just stopped, with their mouths open, as if they’d been going to say something. I’ve got eleven more in there, and it’s slow, and I’m slower.'],
      ['-', 'You can see down the passage from here. It’s tidy. It’s the tidiest you’ve ever seen it. And there’s somebody standing at the end, with their back to you, doing up an apron. Nobody’s doing up an apron. ' + MORTAL],
      { choose: [
        ['Draw the key. “Get them out behind me.”', [{ fight: { foes: [{ kind: 'grey', n: 2, level: 1 }], place: 'mender', mortal: true, can: { flee: true } },
          won: [['-', 'It comes apart like wet paper. It was only the shape of somebody. Behind you eleven cots go down the step, one, two, three, with Quill counting, and somebody in the last one says, “Is it breakfast?”', '…'], [null, 'Eleven. That’s all of them. I counted twice. Nobody’s ever stood in front of that door before. They’ve only ever come in at it.'], { set: { ward: 'held' }, stand: { mend: 2 }, all: 0.5 }],
          lost: [['-', 'You’re in a cot. Somebody’s carried you out in it. There are ten others, and one gap.'], { set: { ward: 'lost' } }],
          talk: [['-', 'You stand in the passage with the key held low, and it doesn’t come any further. It’s only waiting for somebody to stop. You don’t stop. It’s nearly morning when Quill says, “That’s eleven.”'], { set: { ward: 'held' }, stand: { mend: 2 } }] }]],
        ['Take the other end of a cot.', [['-', 'You get nine. It’s fast, at the end; it’s as if it had been being polite. The last two you can see quite well, through the door. One of them has her hand up, as if she’d know the answer.']], { ward: 'nine' }, { trust: { fen: 1, quill: 2 } }],
      ] },
    ],
    miss: { ward: 'lost' },
  },
  {
    id: 'm_stop', day: 96, main: true, only: true, when: mend, who: (S, C) => C.firstOf('fen', 'brann', 'quill'), spot: 'gauge', cast: { brann: 'gauge:1', quill: 'gauge:3' }, hours: [6, 21], label: 'You want to stop it',
    short: 'Decide it, at the gauge', goal: 'They’re standing under the gantry, not talking, with a bag of tools. There’s a thing that has to be decided. The south side of the Heartwell.',
    scene: [
      (S) => [null, S.catch === 'seen' ? 'You can’t mend a thing that’s running. I tell people that. I say, lie down, you’ll have to lie down for it. So. It lies down. An hour. We’d have the catch out, and a new one in. And for an hour there’s no wind, for anybody, anywhere. I’ve got nobody who can tell me what happens to them in that hour.' : 'There’s something worn in there, and we never got a proper look at it. We could stop the whole thing, and look. An hour. I’ve got nobody who can tell me what happens to four hundred people in that hour.', '…'],
      (S, C) => [C.firstOf('quill', 'brann', 'fen'), 'I’d hold somebody’s hand. If it was me. I don’t know if that’s medical.'],
      (S) => ({ choose: [
        S.tap === 'post' ? ['There’s a queue. I’ll see to that first.', [
          ['quill', 'You said “after you” just now. To the door.', 'Did I?'],
          ['quill', 'You said it twice. …I’m not saying anything. I’m only writing it down.'],
        ], { stopit: 'queue' }, { stand: { mend: 1 }, energy: -0.1 }] : null,
        ASK_OVER(S),
        ['Stop it, on the hundredth night. Mend it.', [[null, 'Yes. …Yes. I hoped you’d say no. I’ve got a whole speech for if you’d said no.']], { stopit: 'stopped' }, { stand: { mend: 1 } }],
        ['Leave it running. Leave the lid off, and let everyone look.', [[null, 'Just look at it?', 'Nobody ever has.'], ['-', 'So the ring comes right away, and is leaned against The Slack Spring. And people come, all day, and stand in front of the Heartwell with its coat off. They bring children. They point at things. Somebody asks what that bit does, and somebody else knows.']], { stopit: 'kept' }, { stand: { mend: 1 }, all: 1 }],
      ].filter(Boolean) }),
    ],
    miss: { stopit: 'kept' },
  },
  {
    id: 'm_end', day: 100, main: true, only: true, when: (S) => mend(S) && S.stopit !== 'queue', who: (S, C) => C.firstOf('fen', 'quill'), spot: 'mender', hours: [8, 18.8], label: 'Is there nobody in?',
    short: 'Look in at the Mender’s', goal: 'The Mender’s door is open, on the last morning, and there’s nobody waiting outside it.',
    scene: [
      [null, 'There’s no one in. I’ve been round all the beds. I’ve made them. I don’t know what one does.', 'Sit down'],
      { choose: [
        ['“Any clicking? Grinding?”', [[null, '…My feet hurt. My back hurts. There’s a sort of tick, here, when I’m frightened. Nobody’s ever asked me that.'], ['-', 'You listen to it for a while. It’s steady.']], { lastPatient: 'asked' }, { trust: { fen: 2, quill: 1 } }],
        ['Shut the door, and hang the key on the hook.', [['-', 'It’s a very small noise. The hook’s bright, where it’s never been used.']], { lastPatient: 'shut' }, { all: 0.5 }],
      ] },
    ],
  },
];

export function mendEnding(S, C, days, turned) {
  if (S.stopit === 'stopped') return { id: 'mend-broken', title: 'With the lid off', paras: [
    `At eleven, on the hundredth night, they stopped the Heartwell on purpose. It’s the bravest thing anybody ever did there. ${alive(C, 'brann') ? 'Brann went in with a lamp in his teeth.' : 'Ione went in, on their stomach, with a lamp in their teeth.'} And it was quiet, and dark, and all over the plaza people who’d been told it was only for an hour stood where they were, and waited, and ran down. Nobody had thought to tell them to sit. Nobody knew that there was a way to wait.`,
    `They very nearly had it. There was a hand on the catch at midnight. ${turned ? `There were ${days} days of wind still in it, won by hand, and no one awake to let them out.` : 'There was just no one left awake to hold the light.'} It was the right thing to mend. It only wanted everybody.`,
  ] };
  if (S.stopit === 'queue') return { id: 'mend-after', apart: true, title: 'After you', paras: [
    'You went first, as it turned out. It was about eleven. You’d been up for a month with the key, putting the wind wherever it was running out, and you’d told everyone who asked that you were fine. It’s what they all say. In anybody else you’d have spotted it from across a street.',
    `So you don’t know what the Heartwell did${turned ? `, or what became of the ${days} days that you’d all won it` : ''}. What you had was a cot, under the awning, with ${alive(C, 'fen') ? 'Fen’s' : 'somebody’s'} thumb on your wrist, and Quill humming, a bit flat, and a queue that went twice round the plaza. ${S.lastAfter === 'let' ? 'They’d each got a quarter turn that they swore they’d never miss. You let them. It’s much harder than doing it.' : 'You told them there were people worse off. They said yes, there always were, and to lie still.'}`,
    'The last thing you heard was four hundred people arguing about who was worst. They were doing it rather well. They hardly needed you at all.',
  ] };
  return { id: 'mend-open', title: 'Whoever needs it', paras: [
    `${turned ? `The Heartwell didn’t stop at midnight. It had ${days} more days, won by hand, and anybody could see where they were kept.` : 'The Heartwell stopped at midnight, with its coat off, and everybody watched it do it.'} You could see all the way in. It had been a mystery for four hundred years, and it turned out to be a lot of small wheels, doing their best, and one that was worn.`,
    `${alive(C, 'fen') ? 'Fen held its casing, at the end, the way you’d hold a wrist. “There,” said Fen. “There. You’ve done ever so well.”' : 'Quill held its casing, at the end, the way Fen would have. “There,” said Quill. “You can stop saying after you.”'} The Mender’s book had four hundred and six names in it, and beside nearly all of them, “went home”.`,
  ] };
}
