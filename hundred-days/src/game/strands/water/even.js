/**
 * Even numbers (Quill, Jory). Two people who count, on two sides of a canal, sending each other numbers by lamp. Each has worked out that the other
 * must be somebody old and very clever. On the sixtieth each goes to meet the other; they pass on the bridge, ask each other the way, and wait at the
 * wrong ends of it with their backs turned.
 *
 * S.aged: Quill has asked how old it is · S.met: 'no' | 'yes' | 'aged'
 */
import { cap, cushion, glow, ladle, ledgerDown, lampDown, patch, sum } from './props.js';

const LAMP = ['lantern', 'quill', 0, { hand: 'L', over: 'carryLantern' }], LADLE = [ladle, 'jory', 0, { hand: 'R' }];
const beams = (n, on = 0.42, off = 0.3) => Array.from({ length: n }, () => [{ show: 'light' }, { show: 'patch' }, { wait: on }, { hide: 'light' }, { hide: 'patch' }, { wait: off }]).flat();
const WINDOW = [-63.35, 6.95, 2.9]; // Jory's, at the top of the tollhouse: it can be seen over the bridge when the bridge is up
const WEST = [-14, 1.5]; // that way, from either end
const E = [-44.8, 0.5], W = [-57.6, -0.5]; // the two ends of the bridge

export default {
  id: 'even', name: 'Even numbers', who: ['quill', 'jory'],
  hint: [
    { from: 'tamsin', day: [14, 21], line: 'There’s a light goes on and off past the west street, evenings. Quill goes and stands at the end and answers it. Quill says it isn’t playing. It’s correspondence.' },
    { from: 'marrow', day: [51, 59], of: 'cross', line: 'Jory’s to meet somebody on the bridge, on the sixtieth, about five. Somebody very old, I’m told, and very good at sums. I’ve been asked to stop indoors.' },
  ],
  moments: [
    {
      id: 'lamp', day: 22, hours: [19, 21], where: 'at the end of the west street', at: 'canal',
      cast: { quill: [-0.2, 0.9] }, props: { light: [glow, null], patch: [patch, null], lamp: LAMP },
      play: [
        { put: 'light', at: WINDOW.map((v, i) => v - [-45.1, 0, 0.7][i]) }, { put: 'patch', at: [-0.1, 0.05, -0.7] }, { hide: 'light' }, { hide: 'patch' }, { turn: 'quill', at: WEST }, ...beams(4), { say: 'quill', text: 'Four long, no middle, nine. That’s four hundred and nine.' }, { wait: 0.8 },
        { say: 'quill', text: 'They’ve got more than me.' }, { clip: 'quill', name: 'wave', hold: 2.4 }, ...beams(2),
        { sound: 'pipe', at: [-0.6, 0.4], gain: 0.4, rate: 0.85 }, { wait: 0.34 }, { sound: 'pipe', at: [-0.6, 0.4], gain: 0.4, rate: 0.85 }, { wait: 1 }, { say: 'quill', text: 'And somebody’s knocking, underneath. It isn’t their turn.' },
        { wait: 0.6 }, { say: 'quill', text: 'I think it’s a keeper. Nobody’s that neat who isn’t old.' }, { wait: 0.8 }, { hinge: true },
        { say: 'quill', text: 'Goodnight, keeper.' }, ...beams(2),
      ],
      hinge: {
        when: (T) => T.knows('even.cross'), label: 'Quill. Ask it how old it is', pos: 'quill',
        scene: [
          ['quill', 'You can’t ask people that. It’s rude. …It is a number, though.'],
          { choose: [
            ['It’s only fair. You tell it yours.', [['quill', 'I don’t want it to know. It’ll stop doing the long ones. …All right. I’ll ask quietly.']], { aged: true }, { trust: { quill: 1 } }],
            ['No. Let it be a keeper.', [['quill', 'It’s nice having a keeper.']]],
          ] },
        ],
        then: (T) => (T.S.aged ? [
          { turn: 'quill', at: WEST }, { clip: 'quill', name: 'wave', hold: 2 }, { wait: 1.2 }, ...beams(11, 0.17, 0.17), { wait: 0.5 },
          { say: 'quill', text: 'Ten. Eleven.' }, { wait: 1.6 }, { say: 'quill', text: 'I’m eleven.' }, { wait: 1.2 }, { clip: 'quill', name: 'celebrate', hold: 2.4 }, { say: 'quill', text: 'It isn’t a keeper! It’s a ME!', loud: true }, ...beams(4),
        ] : null),
      },
      seen: (T) => (T.S.aged ? 'Quill asked the light over the canal how old it was. It was eleven. So is Quill.' : 'Quill was at the end of the west street with a lantern, sending somebody a number over the canal. Somebody sent one back.'),
    },
    {
      id: 'hat', day: 50, hours: [14.5, 15.6], where: 'at Bridge Foot, over the canal', at: [-59.6, -1.2], when: (T) => T.low && T.here('jory') && T.here('quill'),
      cast: { jory: [0, 0], marrow: [-2.4, 2.4] }, props: (T) => (T.S.aged ? {} : { cap: [cap, null] }),
      play: (T) => (T.S.aged ? [
        { clip: 'jory', name: 'celebrate', hold: 2 }, { say: 'jory', text: 'They’re ELEVEN, Gran! There’s been another one! This whole time!', loud: true }, { go: 'marrow', to: [-1.1, 0.7], face: 'jory' },
        { say: 'marrow', text: 'Another what?' }, { say: 'jory', text: 'Another ME!', loud: true }, { wait: 0.6 }, { clip: 'marrow', name: 'nod' }, { say: 'marrow', text: 'I’ll tell Nettle. We’ll need a bigger pot.' },
      ] : [
        { wear: 'cap', on: 'jory', bone: 'head', at: [0, 0.13, 0.01] }, { over: 'jory', name: 'behind' }, { go: 'jory', to: [1.6, 0.4], over: 'behind' }, { say: 'jory', text: 'Good evening. I believe we’ve corresponded.' }, { go: 'jory', to: [0, 0], face: [1.6, 0.4], over: 'behind' },
        { say: 'jory', text: 'Good EVENING. How’s the knee?' }, { go: 'marrow', to: [-1.1, 0.7], face: 'jory' }, { say: 'marrow', text: 'What are you doing?' }, { turn: 'jory', at: 'marrow' },
        { say: 'jory', text: 'Being sixty. I’ve ten days to get it right. They’re very old.' }, { wait: 0.6 }, { say: 'marrow', text: 'I’ve been at it a year. I’ve not got the hang of it either.' },
      ]),
      seen: (T) => (T.S.aged ? 'Jory has found out that there’s another person of eleven. They’d been the only one for miles.' : 'Jory was walking up and down by the bridge, practising being sixty. It’s for somebody they’re going to meet, on the sixtieth.'),
    },
    {
      id: 'cross', day: 60, hours: [16.6, 18.6], where: 'on the west bridge', at: [-51.2, 0], when: (T) => T.low && T.here('jory') && T.here('quill'),
      cast: { quill: [E[0] + 51.2, E[1]], jory: [W[0] + 51.2, W[1]] }, props: { lamp: LAMP, ladle: LADLE },
      play: (T) => (T.S.aged ? [
        { all: [{ go: 'quill', to: [1.1, 0.3] }, { go: 'jory', to: [-1.1, -0.3] }] }, { wait: 0.8 },
        { say: 'quill', text: 'Eleven?' }, { wait: 0.4 }, { say: 'jory', text: 'ELEVEN!', loud: true }, { wait: 1 }, { say: 'quill', text: 'That’s twenty-two.' }, { say: 'jory', text: 'What is?' }, { say: 'quill', text: 'We are.' },
        { wait: 0.8 }, { say: 'quill', text: 'That’s EVEN.' }, { all: [{ clip: 'quill', name: 'laugh', hold: 2.6 }, { clip: 'jory', name: 'celebrate', hold: 2.6 }] }, { do: (Q) => { Q.S.met = 'aged'; } },
        { all: [{ go: 'quill', to: [0.35, 1.05], face: [0.35, 4] }, { go: 'jory', to: [-0.5, 1.05], face: [-0.5, 4] }] }, { say: 'jory', text: 'Do you do fish as well, or only buildings?' },
      ] : [
        { all: [{ go: 'quill', to: [0.75, 0.4], face: 'jory' }, { go: 'jory', to: [-0.75, -0.4], face: 'quill' }] },
        { say: 'quill', text: 'Excuse me. Have you seen a keeper? They’d be old. They’d have a lamp.' }, { clip: 'jory', name: 'no' }, { say: 'jory', text: 'No. Have you seen somebody clever, with a lantern? Bad knee.' }, { clip: 'quill', name: 'no' },
        { say: 'quill', text: 'No. Sorry.' }, { say: 'jory', text: 'Sorry.' }, { all: [{ go: 'quill', to: [-5.6, 0.75], face: [-12, 1] }, { go: 'jory', to: [5.4, -0.75], face: [12, -1] }] }, { wait: 1.5 }, { all: [{ clip: 'quill', name: 'shade', hold: 3 }, { clip: 'jory', name: 'rockHeels', hold: 3 }] },
        { hinge: true }, // each at the wrong end of it, looking out, with their backs to each other
        { say: 'quill', text: 'I expect they saw it was only me.' }, { wait: 1 }, { say: 'jory', text: 'It’ll have been the knee.' }, { wait: 0.8 },
        { all: [{ go: 'quill', to: [-0.7, 0.4], face: 'jory' }, { go: 'jory', to: [0.7, -0.4], face: 'quill' }] }, { say: 'jory', text: 'Any luck?' }, { say: 'quill', text: 'No. You?' }, { say: 'jory', text: 'No.' }, { wait: 0.8 }, { say: 'quill', text: 'Goodnight, then.' }, { say: 'jory', text: 'Goodnight.' },
        { all: [{ go: 'quill', to: [6.6, 0.4] }, { go: 'jory', to: [-6.6, -0.4] }] },
      ]),
      hinge: {
        when: (T) => !T.S.aged, label: 'Turn them both round', pos: [0, 0], r: 3.4,
        scene: [
          ['-', 'There’s somebody at each end of the bridge, looking the wrong way. One of them has a lantern. The other has a soup ladle with a mirror tied to it.'],
          { choose: [
            ['“Quill. What does your keeper do hundreds with?”', [['quill', 'Long ones. You hold the light up, and you count two. Why?', '“Show me.”']], { met: 'yes' }, { trust: { quill: 2, jory: 2 } }],
            ['“Jory. Do your number.”', [['jory', 'What, now? There’s nobody there. …All right. It’s very good exercise.']], { met: 'yes', first: 'jory' }, { trust: { quill: 2, jory: 2 } }],
            ['Say nothing. They’ll look round.', [['-', 'They’re both very good at waiting.']], { passed: true }],
          ] },
        ],
        then: (T) => (T.S.met !== 'yes' ? null : [
          ...(T.S.first === 'jory' ? [{ clip: 'jory', name: 'wave', hold: 2 }] : [{ clip: 'quill', name: 'wave', hold: 2 }]), { all: [{ turn: 'quill', at: 'jory' }, { turn: 'jory', at: 'quill' }] }, { wait: 1.6 },
          { all: [{ go: 'quill', to: [-0.6, 0.2], run: true, face: 'jory' }, { go: 'jory', to: [0.6, -0.2], run: true, face: 'quill' }] }, { wait: 0.5 },
          { say: 'quill', text: 'You’re not old.' }, { say: 'jory', text: 'YOU’RE not!', loud: true }, { wait: 0.4 }, { say: 'quill', text: 'I’m eleven.' }, { say: 'jory', text: 'I’M eleven!', loud: true }, { wait: 1.4 }, { say: 'quill', text: 'That’s twenty-two. …That’s EVEN.' },
          { all: [{ clip: 'quill', name: 'laugh', hold: 2.6 }, { clip: 'jory', name: 'celebrate', hold: 2.6 }] },
        ]),
      },
      seen: (T) => ({ aged: 'Quill and Jory met in the middle of the bridge. Eleven and eleven is twenty-two.', yes: 'Quill and Jory had each come to the bridge to meet somebody old, and gone straight past each other. I turned them round.' }[T.S.met] || 'Quill and Jory passed on the bridge, each looking for the other, and asked each other the way. They were very polite about it.'),
      missed: { state: (T) => (T.S.aged ? { met: 'aged' } : { passed: true }) },
    },
    {
      id: 'sum', day: 70, hours: [14.7, 16.2], at: (T) => (T.low ? [-51.2, 0] : 'canal'), when: (T) => T.here('quill') && (!T.low || T.here('jory')),
      cast: (T) => (T.low && T.S.met ? { quill: [0.35, 1.05], jory: [-0.5, 1.05] } : { quill: T.low ? [5.6, 0.5] : [-0.2, 0.9] }),
      props: (T) => (T.low && T.S.met ? {} : { light: [glow, null], patch: [patch, null], lamp: LAMP }),
      play: (T) => (T.low && T.S.met ? [
        { turn: 'quill', at: [0.35, 5] }, { turn: 'jory', at: [-0.5, 5] }, { say: 'quill', text: 'I make it four hundred and sixty-one. People. Both sides.' }, { say: 'jory', text: 'I make it four hundred and sixty-two.' }, { turn: 'quill', at: 'jory' }, { wait: 0.7 },
        { say: 'quill', text: 'You’ve counted the cat.' }, { turn: 'jory', at: 'quill' }, { say: 'jory', text: 'You HAVEN’T counted the CAT?', loud: true }, { wait: 1.6 }, { say: 'quill', text: 'It’s even, with the cat.' }, { wait: 0.8 }, { say: 'jory', text: 'Course it is.' },
      ] : [
        { put: 'light', at: WINDOW.map((v, i) => v - (T.low ? [-51.2, 0, 0] : [-45.1, 0, 0.7])[i]) }, { put: 'patch', at: T.low ? [4.6, 0.05, 0.9] : [-0.1, 0.05, -0.7] }, { hide: 'light' }, { hide: 'patch' }, { turn: 'quill', at: WEST }, { show: 'light' }, { show: 'patch' }, { wait: 1.2 }, { hide: 'light' }, { hide: 'patch' }, { wait: 0.6 }, { say: 'quill', text: 'One. It’s stopped doing the long ones. It only does one.' },
        { clip: 'quill', name: 'wave', hold: 2 }, { wait: 0.6 }, { say: 'quill', text: 'So I do one back.' }, { show: 'light' }, { show: 'patch' }, { wait: 1.4 }, { hide: 'light' }, { hide: 'patch' }, { wait: 0.8 }, { say: 'quill', text: 'That’s two. That’s even, if you don’t press it.' },
      ]),
      seen: (T) => (T.S.met ? 'Quill and Jory have finished counting everybody. They were out by a cat.' : 'The light over the canal doesn’t send numbers any more. It goes on once, and Quill does one back.'),
    },
  ],
  end: (T) => (T.S.met === 'aged' ? 'eleven' : T.S.met === 'yes' ? 'met' : T.S.passed ? 'left' : 'far'),
  ends: {
    left: { line: 'Quill went to meet somebody on the west bridge, and says that nobody came. Jory went to meet somebody on the west bridge, and says the same.', epilogue: 'Every night until the last there was a lamp at either end of the west bridge, and each had been left there for somebody at the other.' },
    met: { line: 'Quill has stopped carrying the stone. It was for making things come out even.', epilogue: 'The count of the city, when Quill and Jory had finished, was even. They’d agreed about the cat.' },
    eleven: { line: 'Somebody has chalked a sum on the west bridge. It’s eleven and eleven. It’s right.', epilogue: 'There was a sum chalked on the west bridge, eleven and eleven, and it had been gone over so often that the rain had given up on it.' },
    lost: { line: 'There’s only the one lamp on the west bridge tonight.', epilogue: 'One lamp went on doing the count, by the west bridge. It always came out odd, and somebody always added a stone.' },
    far: { line: null, rare: 'the bridge is up', epilogue: (T) => (T.S.aged ? 'Every night, a little after seven, two lamps said “eleven” to each other over the canal, and one of them did the sum.' : 'Quill sent a number over the canal every night, and somebody sent one back. They never found out that they were the same age.') },
  },
  after: (T) => {
    const { S } = T;
    if (S.met) {
      T.leave('sum', sum, [-46.93, 0.62, 2.0], -Math.PI / 2); T.leave('cushion', cushion, [-51.4, 1.35], 0.2); T.leave('book', ledgerDown, [-50.6, 1.4], 0.5);
      T.habit('quill', [18.4, 19.8], [-50.85, 1.05], { face: [-50.85, 5], clip: 'leanRail' }); T.habit('jory', [18.4, 19.8], [-51.7, 1.05], { face: [-51.7, 5], clip: 'leanRail' });
    } else if (S.passed) { T.leave('lampE', lampDown, [-46.6, -1.35], 0); if (T.low) T.leave('lampW', lampDown, [-55.9, 1.3], 1); }
  },
};
