/**
 * Not from me. Odile was next in the queue at the assessor's on the day Corra lost the house; heard all of it; had an errand, and left.
 * It's the biggest debt in the book and it isn't written down. There's been a tin of oil by the crates every morning for six years.
 * Corra has always known who leaves it. Odile's left boot squeaks. It squeaked on the assessor's floor, too.
 *
 * S: debt 'said' | 'signed' | 'left'
 */
import { crateTwo, tin, tins, tinSigned } from './props.js';

const CRATES = [-3.4, -14.6], TIN = [0.72, 0.42], BY = [0.95, 0.85];
const corra = (over = 'chin') => ({ at: [0, 0], sit: 0.42, clip: 'sit', over, face: 14 });
/** That boot. */
const boot = (n = 3) => Array.from({ length: n }, () => ({ sound: 'squeak', at: 'odile', gain: 0.5, rate: 1.5, wait: 0.5 }));
const creep = (to, n, slow = 0.62) => [{ go: 'odile', to, slow, face: 'corra', on: true }, ...boot(n)];

export default {
  id: 'debt', name: 'Not from me', who: ['odile', 'corra'],
  hint: [
    { from: 'rosamund', day: [2, 5], of: 'tin', line: 'There’s somebody goes to the crates about half past six, when I’m coming off. On tiptoe, in very loud boots. I’ve put it down as a cat.' },
    { from: 'tamsin', day: [22, 29], of: 'thanks', line: 'Corra asked me what day Perrin’s stall would be busiest. I said the thirtieth, after the council, round three. They said, “Good. I want it heard.”' },
    { from: 'rosamund', day: [40, 69], of: 'errand', when: (T) => T.G.day >= 60, line: 'That cat with the boots has started stopping halfway. It stands there with a tin. I nearly said something. The seventieth’s a frost, by the look of it. Half past six.' },
  ],
  moments: [
    {
      id: 'tin', day: 6, hours: [6.4, 8], where: 'the crates, by the north street', at: CRATES, say: 'on an errand',
      cast: { corra: corra(), odile: [2.6, 3.6] }, props: { tin: [tin, 'odile', { hand: 'B' }] },
      play: [
        { over: 'odile', name: 'carryCloth' }, ...creep(BY, 6), { clip: 'odile', name: 'setDown', on: true }, { wait: 0.8 }, { put: 'tin', at: TIN }, { sound: 'mug', at: TIN, wait: 0.8 },
        { look: 'odile', at: 'you' }, { say: 'odile', text: 'It fell off the stall.' }, { wait: 0.7 }, { say: 'corra', text: 'Long way to fall.' }, { say: 'odile', text: 'I was never here.' }, [{ go: 'odile', to: [4.5, 6.5], run: true }], { over: 'corra', name: null }, { look: 'corra', at: 'tin' }, { say: 'corra', text: 'Regular as a clock, that leak.' },
      ],
      seen: 'Odile left a tin of oil by the crates, on tiptoe, in one squeaky boot. Corra had one eye open.',
    },
    {
      id: 'thanks', day: 30, hours: [15, 17], where: 'the stalls', at: [0, 11.4], say: 'at the stalls',
      cast: { corra: [0.1, -2.6], perrin: [-0.75, 0.35], odile: [2.1, 0.75] }, props: {},
      play: [
        { over: 'odile', name: 'folded' }, { go: 'corra', to: [-0.35, -0.75], face: 'perrin' }, { say: 'corra', text: 'Somebody’s been leaving me oil. Six years. I’ve worked it out. It’s you.', loud: true }, { look: 'odile', at: 'corra' }, { wait: 0.8 }, { look: 'perrin', at: 'odile' }, { wait: 0.9 }, { say: 'perrin', text: '…I never like to speak of it.' },
        { clip: 'odile', name: 'argue', on: true, t: 1.6 }, { say: 'odile', text: 'You never —' }, { look: 'corra', at: 'odile' }, { say: 'corra', text: 'There’s people who leave things. And there’s people who just leave.' }, { wait: 1.2 }, { go: 'corra', to: [-0.6, -6], on: true }, { wait: 0.8 }, { say: 'perrin', text: 'What did they mean by that?' }, { say: 'odile', text: 'Wastage.' },
      ],
      seen: 'Corra thanked Perrin for the oil, in front of everybody, looking at Odile. Perrin took the credit. Perrin would.',
    },
    {
      id: 'both', day: 50, hours: [6.2, 8], where: 'the crates, by the north street', at: CRATES, say: 'on an errand',
      cast: { corra: corra(), odile: [2.9, 3.4], perrin: [-2.6, 3.7] }, props: { tin: [tin, 'odile', { hand: 'B' }], bun: ['bun', 'perrin', { hand: 'R' }] },
      play: [
        { go: 'perrin', to: [-0.7, 1.25], slow: 0.6, face: 'corra', on: true }, ...creep([0.95, 1.15], 6), [{ look: 'odile', at: 'perrin' }, { look: 'perrin', at: 'odile' }], { wait: 0.7 },
        { say: 'odile', text: 'What’s that?' }, { say: 'perrin', text: 'It’s a bun. I’ve a reputation now. What’s THAT?' }, { say: 'odile', text: 'I’ve an errand.' }, { wait: 0.6 }, { say: 'corra', text: 'If you’re going to whisper, whisper louder. I’m missing bits.' }, { put: 'bun', at: [-0.45, 0.5] }, { put: 'tin', at: TIN }, [{ go: 'odile', to: [5.5, 6], run: true }, { go: 'perrin', to: [-3.6, 7], run: true }],
      ],
      seen: 'Odile and Perrin both crept up to the crates at dawn, and met. Corra got a tin and a bun.',
    },
    {
      id: 'errand', day: 70, hours: [6.5, 8.5], where: 'the crates, by the north street', at: CRATES, max: 150, say: 'on an errand',
      cast: { corra: corra(null), odile: [2.7, 3.5] }, props: { tin: [tin, 'odile', { hand: 'B' }], signed: [tinSigned], crate2: [crateTwo] },
      play: [
        ...creep([2.1, 2.7], 3), { wait: 0.6 }, { go: 'odile', to: [2.7, 3.5], slow: 0.8, face: 'corra' }, { say: 'odile', text: 'I had it all ready. I had it ready yesterday.' }, { wait: 2 },
        { put: 'tin', at: [2.4, 3.2] }, { go: 'odile', to: [4.4, 6.4] },
      ],
      hinge: {
        from: 8, label: 'Take the tin from Odile', pos: 'odile',
        scene: [
          ['odile', 'You take it. You’re going that way. …When they lost the house I was next in the queue. I heard all of it. And I had an errand, so I left.', 'What was the errand?'],
          ['odile', 'A gasket. It was a GASKET.'],
          { choose: [
            ['Go and tell them about the gasket.', [['odile', 'What would I say?', '“It was a gasket.”']], { debt: 'said' }, { trust: { odile: 2, corra: 1 } }],
            ['Put your name on it, then.', [['-', 'You lend them the pencil. It takes a good deal longer than a name ought to.']], { debt: 'signed' }, { trust: { odile: -1, corra: 1 } }],
            ['I’ll put it with the others.', [['odile', 'Good. Wastage. …Good.']], { debt: 'left' }, { trust: { odile: 1 } }],
          ] },
        ],
        then: (T) => (T.S.debt === 'said' ? [
          ...creep([0.7, 1.05], 6, 0.7), { wait: 1.5 }, { say: 'odile', text: 'I was behind you. At the assessor’s. I’d a gasket to fetch.' }, { wait: 1.6 }, { look: 'corra', at: 'odile' }, { say: 'corra', text: 'I know. I had my back to you. I heard you go.' }, { wait: 0.5 }, { say: 'corra', text: 'You’ve a squeaky left boot.' }, { wait: 1.4 },
          { say: 'corra', text: 'I’ve heard it every morning for six years.' }, { wait: 1.6 }, { say: 'odile', text: '…I could oil it.' }, { say: 'corra', text: 'Don’t you dare.' },
        ] : T.S.debt === 'signed' ? [
          { swap: 'tin', to: 'signed' }, { put: 'signed', in: 'odile' }, { go: 'odile', to: BY, slow: 0.7, face: 'corra' }, { put: 'signed', at: TIN }, { go: 'odile', to: [2.3, 2.4], face: 'corra' }, { look: 'corra', at: 'signed' }, { wait: 0.8 }, { say: 'corra', text: '“O. Ember.”' }, { wait: 0.8 }, { say: 'corra', text: 'I could have gone on not knowing for years. Now I’ll have to do something about it.' }, { say: 'odile', text: 'It’s only a name.' }, { say: 'corra', text: 'It’s a bill.' },
        ] : [{ put: 'tin', in: 'ilse' }, { go: 'odile', to: [4.4, 6.4], on: true }, { until: (T) => T.near('ilse', [-2.7, -14.1], 1.7), max: 14 }, { put: 'tin', at: TIN }, { say: 'corra', text: 'You’ve got quiet boots.' }]),
      },
      seen: (T) => ({ said: 'Odile told Corra about the gasket. Corra’s known all along. It’s the left boot.', signed: 'I got Odile to put their name on the tin. Corra read it as if it was a bill.' }[T.S.debt] || 'Odile was behind Corra in the queue, the day they lost the house, and left. It was a gasket. I put the tin with the others.'),
      missed: { state: { debt: 'left' } },
    },
    {
      id: 'even', day: 80, hours: [13, 15], where: 'the crates, by the north street', at: (T) => (T?.S?.debt === 'signed' ? [0, 11.4] : CRATES), say: 'sitting',
      cast: (T) => (T.S.debt === 'said' ? { corra: corra(null), odile: { at: [0.98, 0.12], sit: 0.44, clip: 'sit', face: 5 } } : T.S.debt === 'signed' ? { corra: [0.5, -0.7], odile: [1.4, 0.5] } : { corra: corra('holdKey'), odile: [3.2, 3.4] }),
      props: (T) => (T.S.debt === 'said' ? { crate2: [crateTwo, [0.98, 0.12]] } : { tin: [tin, T.S.debt === 'signed' ? 'corra' : null, { hand: 'B' }] }),
      play: (T) => (T.S.debt === 'said' ? [{ wait: 1.4 }, { say: 'odile', text: 'What are we doing?' }, { say: 'corra', text: 'Sitting.' }, { wait: 1.2 }, { say: 'odile', text: 'What do I do?' }, { say: 'corra', text: 'That’s it. You’re doing it.' }, { wait: 1.6 }, { say: 'odile', text: 'What does it come to?' }, { say: 'corra', text: 'It doesn’t.' }]
        : T.S.debt === 'signed' ? [{ go: 'corra', to: [0.55, -0.55], face: 'odile' }, { put: 'tin', at: [0.95, 0.05] }, { sound: 'mug', at: 'tin', wait: 0.7 }, { say: 'corra', text: 'That’s one. There’s two thousand and some to go. I’ve washed it.' }, { say: 'odile', text: 'You don’t owe me anything.' }, { say: 'corra', text: 'It’s got your name on.' }, { go: 'corra', to: [-1, -6], on: true }, { wait: 1 }, { say: 'odile', text: 'Worst debt I ever collected.' }]
          : [{ go: 'odile', to: [2.6, 2.6], slow: 0.6, face: 'corra', on: true }, ...boot(3), { wait: 1.6 }, { say: 'corra', text: 'I can hear you, you know. Standing there.' }, { wait: 2.2 }, { clip: 'odile', name: 'no' }, { go: 'odile', to: [6, 8], run: true }]),
      seen: (T) => ({ said: 'Odile and Corra sat on two crates, by the north street, not adding anything up.', signed: 'Corra has begun to pay Odile back, one washed tin at a time.' }[T.S.debt] || 'Odile got as far as the north street, and stood there, and had an errand.'),
    },
  ],
  end: (T) => (['said', 'signed'].includes(T.S.debt) ? T.S.debt : 'left'),
  ends: {
    left: { line: 'There’s still oil by the crates of a morning. Nobody’s ever seen who. Everybody’s heard who.', epilogue: 'Somebody left oil by the crates every morning, to the end. It wasn’t in anybody’s book.' },
    signed: { line: 'Corra’s paying Odile back, a washed tin at a time. Odile says it’s the worst debt they ever collected.', epilogue: 'Corra Brindle was paying Odile Ember back in washed tins. Neither of them ever quite forgave you for the pencil.' },
    said: { line: 'There’s a second crate by the north street, mornings, with Odile Ember on it. Neither of them says much.', epilogue: 'Most mornings there were two of them on the crates, and one squeaky boot.' },
  },
  lost: { line: 'There was no tin by the crates this morning. You’d never noticed it till it wasn’t there.', epilogue: 'There’s a row of empty tins by the crates. They’ve all been washed.' },
  after: (T) => {
    const d = T.G.day, S = T.S; if (d > 6 && S.debt !== 'signed') T.leave('tins', tins, CRATES, 0.3, { pos: [-0.95, 0.35], block: 0.25 });
    if (S.debt === 'said') { T.leave('crate2', crateTwo, CRATES, 0, { pos: [0.98, 0.12], block: 0.34 }); if (T.here('odile') && T.here('corra')) T.habit('odile', [6.4, 7.6], CRATES, { pos: [0.98, 0.12], seat: 0.44, face: 0.1 }); }
    if (S.debt === 'signed') T.leave('tins', tins, [3.4, 11.2], 2.6, { block: 0.22 });
  },
};
