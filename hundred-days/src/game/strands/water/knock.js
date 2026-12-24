/**
 * The knocking (Brann, Osric). There's a pipe that goes from Gearwright Hall, under the plaza and the canal, to the foundry in the Low Water. About nine
 * every night Brann knocks on his end of it, and it knocks back. He says that it's air. Osric, at the other end, says that it's eels. They have been
 * saying goodnight to each other for forty-one years. Then Brann, who can't leave a thing unmended, sees to the knock.
 *
 * S.pipe: 'packed' | 'kept' | 'told'
 */
import { clamp, pipeEnd, sacking, tied } from './props.js';

const HALL = [15.43, 8.58]; // by the wall, where the workshop and Rookery Row meet: it's Ilse's own street
const YARD = [-96.4, 13.3]; // the foundry yard, by the south wall
const PIPE = [0.17, 0.88], PIPE2 = [-0.8, 0.68]; // where the pipe comes up, from each
const OUT = -Math.PI * 0.625;
const knock = (n, gap = 0.34, o = {}) => Array.from({ length: n }, () => [{ sound: 'pipe', gain: o.gain || 0.5, rate: o.rate || 1 }, { wait: gap }]).flat();
const far = (n, gap) => knock(n, gap, { gain: 0.28, rate: 0.8 });

/** Once Brann knows, Osric comes to look at the other end. */
const both = (T) => T.S.pipe === 'told' && T.here('brann');

export default {
  id: 'knock', name: 'The knocking', who: ['brann', 'osric'],
  hint: [
    { from: 'ione', day: [6, 13], line: 'Brann talks to a pipe, of an evening, by the workshop wall. I don’t mean that he swears at it. He does that to all of them. I mean that he waits for it to answer.' },
    { from: 'nettle', day: [22, 29], line: 'Osric’s got eels in the pipe. Up at the foundry. They knock. I’ve been an eel person all my life, and I’ve never known one to knock.', of: 'eels' },
    { from: 'ione', day: [60, 69], line: 'Brann says he’s going to see to that knock in the wall, on the seventieth, after the winding. It’s been there as long as I have. I’ve half a mind to hide his spanner.', of: 'mend' },
  ],
  moments: [
    {
      id: 'air', day: 14, hours: [19, 21], where: 'by the wall of Gearwright Hall', at: HALL,
      cast: { brann: [0, 0] },
      play: [
        { turn: 'brann', at: PIPE }, { clip: 'brann', name: 'repair', hold: 2 }, ...knock(2), { wait: 1.6 }, ...far(2), { wait: 0.6 }, { say: 'brann', text: 'Air.' }, { wait: 1.4 }, ...knock(1), { wait: 0.3 }, ...knock(2, 0.22), { wait: 1.4 }, ...far(1), { wait: 0.3 }, ...far(2, 0.22), { wait: 0.9 },
        { say: 'brann', text: 'It’s only air. It’s very well-mannered air.' }, { wait: 0.8 }, { clip: 'brann', name: 'nod' }, { say: 'brann', text: 'Goodnight, then.' }, { wait: 0.6 }, ...far(2),
      ],
      seen: 'Brann knocked on a pipe by the workshop wall, and it knocked back. He says it’s air. He said goodnight to it.',
    },
    {
      id: 'eels', day: 30, hours: [15, 17], where: 'in the foundry yard, over the canal', at: YARD, when: (T) => T.low && T.here('osric'),
      cast: { osric: [0, 0], nettle: [1.1, -1.1] },
      play: [
        { turn: 'osric', at: PIPE2 }, { turn: 'nettle', at: 'osric' }, { clip: 'osric', name: 'leanWall', hold: 2 }, ...far(2), { say: 'osric', text: 'SHH.', loud: true }, { say: 'nettle', text: 'I never spoke.' }, ...far(2), { turn: 'osric', at: 'nettle' },
        { say: 'osric', text: 'EELS! THEY GET IN THE PIPE! THEY WANT LETTING OUT!', loud: true }, { say: 'nettle', text: 'For forty years?' }, { say: 'osric', text: 'THEY’RE NOT CLEVER!', loud: true }, { wait: 0.6 }, { turn: 'osric', at: PIPE2 }, { clip: 'osric', name: 'repair', hold: 1.8 }, ...knock(2), { wait: 0.6 },
        { say: 'osric', text: 'You’ve got to knock back. It’s only manners.' },
      ],
      seen: 'Osric Thole has a pipe that knocks, in the foundry yard. They say it’s eels. They knock back, for manners.',
    },
    {
      id: 'count', day: 60, hours: [19, 21], where: 'in the foundry yard, over the canal', at: YARD, when: (T) => T.low && T.here('osric') && T.here('brann'),
      cast: { osric: [0, 0] },
      play: [
        { turn: 'osric', at: PIPE2 }, { clip: 'osric', name: 'leanWall', hold: true }, ...far(6, 0.5), { say: 'osric', text: 'Thirty-six. Thirty-seven.' }, ...far(2, 0.8), { say: 'osric', text: 'Thirty-nine. …Forty.' }, ...far(1, 1.2), { wait: 1 }, { say: 'osric', text: 'Forty-one.' }, { wait: 2.4 },
        { say: 'osric', text: 'Now what’s an eel got to be sorry about?' }, { wait: 1.6 }, { clip: 'osric', name: 'repair', hold: 2.4 }, ...knock(1, 0.9), ...knock(1, 0.9), { say: 'osric', text: 'There. There.' },
      ],
      seen: 'The pipe in the foundry knocked forty-one times, slowly, and stopped. Osric counted. Then they knocked back twice, the way you’d pat somebody.',
      missed: { state: { counted: true } }, saw: { state: { counted: true } },
    },
    {
      id: 'mend', day: 70, hours: [12.7, 14.7], where: 'by the wall of Gearwright Hall', at: HALL, when: (T) => T.here('brann'),
      cast: { brann: [0, 0] }, props: { sack: [sacking, [-0.55, 0, 0.35], 23] },
      play: [
        { turn: 'brann', at: PIPE }, { clip: 'brann', name: 'inspect', hold: 3 }, { say: 'brann', text: 'Forty years, that’s wanted doing.' }, { wait: 1 }, { clip: 'brann', name: 'gather', hold: 2.4 }, { say: 'brann', text: 'Bit of packing. Never hear it again.' }, { hinge: true },
        { clip: 'brann', name: 'repair', hold: 4 }, { sound: 'cloth' }, { hide: 'sack' }, { wait: 0.6 }, { say: 'brann', text: 'There.' }, ...knock(2, 0.34, { gain: 0.14, rate: 0.6 }), { wait: 3 }, { say: 'brann', text: 'Can’t hear a thing.' }, { wait: 2.4 }, { say: 'brann', text: '…No.' },
      ],
      hinge: {
        label: 'Ask what’s wrong with the pipe', pos: 'brann',
        scene: (T) => [
          ['brann', 'It knocks. It’s kept me company, I’ll not say it hasn’t. But a knock’s a fault. …I told it something, the other week. Daft. And it knocked back. I’ve not liked to look at it since.'],
          { choose: [
            ['It isn’t broken, Brann.', [['brann', 'It’s been going forty years.', 'So have you.'], ['brann', '…I’ll oil it, then. I’ll just oil it.']], { pipe: 'kept' }, { trust: { brann: 1 } }],
            ...(T.saw('eels') || T.saw('count') || T.knows('knock.eels') || T.knows('knock.count') ? [['It’s Osric Thole. They think you’re eels.', [['-', 'He takes his hand off the pipe as though it had been somebody’s sleeve.', '…'], ['brann', 'Every night? …All of it? They’ve heard all of it?', '“They said, There, there.”']], { pipe: 'told' }, { trust: { brann: 2, ...(T.low ? { osric: 1 } : {}) } }]] : []),
            ['It does want doing.', [['brann', 'It does. Pass me that sacking.']], { pipe: 'packed' }],
          ] },
        ],
        then: (T) => (T.S.pipe && T.S.pipe !== 'packed' ? [
          { turn: 'brann', at: PIPE }, { hide: 'sack' }, { clip: 'brann', name: 'oiling', hold: 3 }, ...(T.S.pipe === 'told' ? [{ wait: 0.8 }, { say: 'brann', text: 'What do I say?' }, { wait: 1.6 }, { clip: 'brann', name: 'repair', hold: 1.6 }, ...knock(2)] : knock(2)), { wait: 1.8 }, ...far(2), { wait: 0.6 }, { say: 'brann', text: T.S.pipe === 'told' ? 'Morning, Osric.' : 'Air.' },
        ] : null),
      },
      seen: (T) => ({ kept: 'Brann was going to mend the knock in the pipe. He’s oiled it instead.', told: 'I told Brann who’s at the other end of the pipe. He said good morning to it.' }[T.S.pipe] || 'Brann has packed the pipe with sacking, so that it won’t knock. It works very well. He stood there for some time.'),
      missed: { state: { pipe: 'packed' } },
    },
    {
      id: 'speak', day: 70, hours: [15.4, 17.4], where: (T) => (both(T) ? 'by the wall of Gearwright Hall' : 'in the foundry yard, over the canal'), at: (T) => (both(T) ? HALL : YARD), when: (T) => T.low && T.here('osric') && !!T.S.pipe,
      cast: (T) => (both(T) ? { osric: [0, 0], brann: [0.42, -1.05] } : { osric: [0, 0] }),
      play: (T) => (both(T) ? [
        { turn: 'osric', at: [-5.5, -2.3] }, { turn: 'brann', at: [-5.1, -3.35] }, { clip: 'brann', name: 'folded', hold: true }, { clip: 'osric', name: 'folded', hold: true }, { wait: 4 }, { say: 'osric', text: 'WHAT?', loud: true }, { say: 'brann', text: 'I never said anything.' }, { wait: 0.8 }, { say: 'osric', text: 'NO. GOOD.', loud: true }, { wait: 3 },
        ...knock(2), { wait: 0.4 }, { say: 'osric', text: 'That was my elbow.' }, { wait: 0.8 }, { say: 'brann', text: 'I know.' }, { all: [{ clip: 'brann', name: 'nod' }, { clip: 'osric', name: 'laugh', hold: 2 }] },
      ] : T.S.pipe === 'kept' && T.here('brann') ? [
        { turn: 'osric', at: PIPE2 }, { clip: 'osric', name: 'leanWall', hold: true }, { say: 'osric', text: 'THEY’RE LATE, THE EELS.', loud: true }, { wait: 2 }, ...far(2), { say: 'osric', text: 'THERE they are.', loud: true }, { clip: 'osric', name: 'repair', hold: 1.6 }, ...knock(2), { wait: 0.6 }, { say: 'osric', text: 'I’d worry, you know. If they didn’t.' },
      ] : [
        { turn: 'osric', at: PIPE2 }, { clip: 'osric', name: 'repair', hold: 1.8 }, ...knock(2), { clip: 'osric', name: 'leanWall', hold: true }, { wait: 3 }, { say: 'osric', text: 'EH?', loud: true }, ...knock(2), { wait: 3 }, { say: 'osric', text: 'SPEAK UP.', loud: true }, { wait: 3 }, { say: 'osric', text: 'No. Don’t, then.' },
      ]),
      seen: (T) => ({ kept: 'Osric says that they’d worry if the eels didn’t knock.', told: 'Osric has come over the bridge to see where the eels live. They and Brann stood by the wall, not saying anything to each other. I’ve never seen two people enjoy it more.' }[T.S.pipe] || 'Osric knocked on the pipe, and waited, and told it to speak up.'),
    },
  ],
  end: (T) => (T.S.pipe === 'packed' || !T.S.pipe ? 'left' : T.S.pipe),
  ends: {
    left: { line: 'Brann has mended the knock in the wall at Gearwright Hall. It took ten minutes. It’s very quiet there now.', epilogue: (T) => (T.low ? 'Osric Thole knocked on a pipe every night until the end, and wondered where the eels had gone.' : 'Brann had mended the knock in the wall at Gearwright Hall. For some time after that somebody, somewhere, went on knocking.') },
    kept: { line: 'Brann hasn’t mended the knock in the wall at Gearwright Hall. He’s given it an oiling.', epilogue: (T) => (T.low ? 'Brann said that it was air, and Osric said that it was eels, and at nine o’clock every night the air said goodnight to the eels.' : 'At nine o’clock every night a pipe at Gearwright Hall said goodnight. Brann said it was air. You never did find out whose.') },
    lost: { line: 'Somebody knocked on a pipe last night, about nine, and waited.', epilogue: 'There was a knock in a pipe, about nine, every night until the end. There was only ever the one.' },
    told: { line: 'Osric Thole came over the bridge to say something to Brann. They were there all afternoon. Neither of them can remember what it was.', epilogue: 'Brann and Osric never did talk about it. They stood on either side of a canal, of an evening, and knocked.' },
  },
  after: (T) => {
    const P = T.S.pipe; T.leave('hall', pipeEnd, [15.6, 9.46], OUT); if (T.low) T.leave('yard', pipeEnd, [-97.2, 13.98], Math.PI); if (!P) return;
    if (P === 'packed') return void T.leave('clamp', clamp, [15.6, 9.46], OUT);
    T.leave('tied', tied, [15.6, 9.46], OUT); const say = (at) => (Q) => { Q.sound('pipe', at, { gain: 0.42 }); Q.G.later(330, () => Q.sound('pipe', at, { gain: 0.42 })); Q.G.later(1900, () => Q.sound('pipe', at, { gain: 0.22, rate: 0.8 })); Q.G.later(2230, () => Q.sound('pipe', at, { gain: 0.22, rate: 0.8 })); };
    for (const at of [HALL, YARD]) T.each({ hours: [20.5, 22.5], every: 26, near: 13, at }, say(at));
  },
};
