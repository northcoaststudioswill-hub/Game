/**
 * Guaranteed for life (Perrin, Nettle). Perrin once had a partner, who left because Perrin was never not selling. (That isn't Nettle, and nobody says a
 * word about it: the bridge has been up for forty-one years.) Perrin has bought a gross of spoons. The Low Water has sixty-one people, and about thirty
 * spoons, and doesn't want any more, because sharing one is how you find out about somebody. Osric only wants to know if Perrin's selling or staying.
 *
 * S.spoon: 'sold' (offered, at a price) | 'given' (put down without a word) | 'mine' (asked whose life, and answered)
 */
import { grossOfSpoons, soupPot, spoon, spoonJar } from './props.js';

const QUAY = [-78.4, -5.9]; // before Nettle's stall; she stands behind it, at z -7.55
const BACK = [0, -1.65], STALL = [5.17, 12.95], POT = [-0.95, -2.3]; // Perrin's own, on the plaza, and in front of it

export default {
  id: 'spoons', name: 'Guaranteed for life', who: ['perrin', 'nettle'],
  hint: [
    { from: 'odile', day: [22, 39], line: 'Perrin’s bought a gross of spoons. Nobody’s asked for a gross of spoons. I’d be worried, if I worried.' },
    { from: 'osric', day: [51, 59], line: 'THAT PERRIN OF YOURS. They’re coming back on the sixtieth, about three. WITH ONE SPOON. I said, what happened to the others? They went PINK.' },
  ],
  moments: [
    {
      id: 'market', day: 40, hours: [14.6, 16.6], where: 'at Nettle’s stall, on the Fish Quay', at: QUAY, when: (T) => T.low && T.here('nettle') && T.here('perrin'),
      cast: { nettle: BACK, perrin: [-0.7, 1.1] }, props: { gross: [grossOfSpoons, [0.75, 0, 0.75], -17, { block: 0.4 }] },
      play: [
        { turn: 'nettle', at: [0, 4] }, { turn: 'perrin', at: 'nettle' }, { clip: 'perrin', name: 'hawk', hold: 4 }, { say: 'perrin', text: 'Sixty-one people, friend, and thirty spoons! That’s not a shortage. That’s a MARKET!', loud: true }, { say: 'nettle', text: 'We share.' }, { say: 'perrin', text: 'Nobody shares a spoon!' },
        { wait: 0.6 }, { clip: 'nettle', name: 'exchange', hold: 1.6 }, { say: 'nettle', text: 'Eat that. You go first.' }, { clip: 'perrin', name: 'drink', hold: 5 }, { wait: 3.4 }, { say: 'perrin', text: '…What do I owe you?' }, { wait: 0.5 }, { say: 'nettle', text: 'The spoon back.' },
      ],
      seen: 'Perrin went over the canal to sell sixty-one people a spoon each. Nettle gave them soup, and wanted the spoon back.',
    },
    {
      id: 'penny', day: 50, hours: [14.6, 16.6], where: 'at Nettle’s stall, on the Fish Quay', at: QUAY, when: (T) => T.low && T.here('nettle') && T.here('perrin'),
      cast: { nettle: BACK, perrin: [-0.5, 1.0], osric: [2.4, 1.9] }, props: { gross: [grossOfSpoons, [0.75, 0, 0.75], -17, { block: 0.4 }] },
      play: [
        { turn: 'nettle', at: [0, 4] }, { turn: 'perrin', at: 'nettle' }, { clip: 'nettle', name: 'work', hold: true }, { clip: 'perrin', name: 'hawk', hold: true }, { say: 'perrin', text: 'Tuppence! …A penny! …Free!', loud: true }, { say: 'nettle', text: 'We’ve got a spoon, love.' }, { say: 'perrin', text: 'I’ll give YOU a penny!', loud: true }, { wait: 0.6 },
        { turn: 'osric', at: 'perrin' }, { say: 'osric', text: 'IS THAT ONE SELLING, OR STAYING?', loud: true }, { stop: 'perrin' }, { turn: 'perrin', at: 'osric' }, { say: 'perrin', text: 'Selling! Selling, friend. …What was the other one?' }, { wait: 1 }, { say: 'nettle', text: 'It’s eel.' },
      ],
      seen: 'Perrin’s spoons are down to less than nothing. Osric Thole wanted to know if Perrin was selling or staying.',
    },
    {
      id: 'whose', day: 60, hours: [14.6, 16.6], where: 'at Nettle’s stall, on the Fish Quay', at: QUAY, when: (T) => T.low && T.here('nettle') && T.here('perrin'),
      cast: { nettle: BACK, perrin: [-0.2, 2.6], osric: [3.1, 1.7] }, props: { spoon: [spoon, 'perrin', 0, { hand: 'R' }] },
      play: [
        { turn: 'nettle', at: [0, 4] }, { clip: 'nettle', name: 'work', hold: true }, { turn: 'perrin', at: 'nettle' }, { say: 'perrin', text: 'Friend! One owner, hardly bent, and at a price that — no.' }, { clip: 'perrin', name: 'no' }, { wait: 0.6 }, { say: 'perrin', text: 'Fine silver. Finest. No.' }, { hinge: true },
        { go: 'perrin', to: [-0.1, 0.35], face: 'nettle' }, { say: 'perrin', text: 'Tuppence! Guaranteed for life!', loud: true }, { stop: 'nettle' }, { wait: 0.5 }, { say: 'nettle', text: 'Whose?' }, { wait: 2 }, { say: 'perrin', text: 'It’s only a thing one says.' }, { say: 'nettle', text: 'Ah. No, then, love. We’ve got a spoon.' }, { wait: 0.8 }, { go: 'perrin', to: [6.5, 2.6] },
      ],
      hinge: {
        label: 'See what Perrin’s holding', pos: 'perrin',
        scene: (T) => [
          ['perrin', 'It’s the first one. Sold it, bought two. I bought it back, years ago; that’s not to be repeated. It isn’t stock, friend. It’s for Nettle. And every time I open my mouth there’s a price in it.'],
          { choose: [
            ['Then don’t open it. Just put it down.', [['perrin', 'What, with nothing on it? They’ll think I’ve died. …Hold my hat. No. I’ll need it.']], { spoon: 'given' }, { trust: { perrin: 1, nettle: 1 } }],
            ...(T.knows('spoons.whose') ? [['You’ll say it’s guaranteed for life. They’ll ask you whose.', [['perrin', 'Nobody’s ever asked me that.', '“They will.”'], ['perrin', '…I’d better have an answer, then. Hadn’t I?']], { spoon: 'mine' }, { trust: { perrin: 2, nettle: 2 } }]] : []),
            ['Do the patter. It’s what you’re good at.', [['perrin', 'It is! It IS what I’m good at. Stand back, friend.']], { spoon: 'sold' }],
          ] },
        ],
        then: (T) => ({
          given: [
            { go: 'perrin', to: [-0.1, 0.35], face: 'nettle' }, { wait: 0.6 }, { clip: 'perrin', name: 'setDown', hold: 1.4 }, { put: 'spoon', at: [-0.1, 0.92, -0.75], yaw: 23 }, { stop: 'nettle' }, { sound: 'mug', gain: 0.1 }, { wait: 2.4 }, { clip: 'nettle', name: 'exchange', hold: 1.6 }, { say: 'nettle', text: 'Eat.' }, { clip: 'perrin', name: 'drink', hold: 7 }, { wait: 1.4 },
            { say: 'osric', text: 'WELL?', loud: true }, { wait: 0.6 }, { say: 'nettle', text: 'STAYING.', loud: true },
          ],
          mine: [
            { go: 'perrin', to: [-0.1, 0.35], face: 'nettle' }, { stop: 'nettle' }, { say: 'perrin', text: 'It’s guaranteed for life.' }, { wait: 0.6 }, { say: 'nettle', text: 'Whose?' }, { wait: 2.2 }, { say: 'perrin', text: 'Mine. If that’s any use to you.' }, { wait: 2 }, { clip: 'nettle', name: 'exchange', hold: 1.6 }, { put: 'spoon', at: [-0.1, 0.92, -0.75], yaw: 23 }, { say: 'nettle', text: 'It’s eel. Sit down.' },
            { say: 'osric', text: 'WHAT DID THEY SAY?', loud: true }, { wait: 0.4 }, { say: 'nettle', text: 'NOTHING! EAT!', loud: true }, { clip: 'perrin', name: 'drink', hold: 4 },
          ],
        }[T.S.spoon] || null),
      },
      seen: (T) => ({ given: 'Perrin put a spoon down on Nettle’s counter without saying a word. It took them an hour.', mine: 'Perrin told Nettle that the spoon was guaranteed for life. Nettle asked whose. Perrin had an answer.' }[T.S.spoon] || 'Perrin tried to give Nettle a spoon, and it came out as tuppence. “Guaranteed for life,” said Perrin. “Whose?” said Nettle.'),
      missed: { state: { spoon: 'sold' } },
    },
    {
      id: 'eel', day: 96, hours: [12, 14], where: 'at Perrin’s stall, on the plaza', at: STALL, when: (T) => T.here('perrin') && !!T.S.spoon && (T.S.spoon === 'sold' || T.here('nettle')),
      cast: (T) => (T.S.spoon === 'sold' ? { perrin: [0, 0] } : { nettle: POT.map((v, i) => v + [0.3, 0.75][i]), perrin: POT.map((v, i) => v + [-1.15, 0.4][i]) }), props: (T) => (T.S.spoon === 'sold' ? {} : { pot: [soupPot, POT, 22, { block: 0.42 }] }),
      play: (T) => (T.S.spoon === 'sold' ? [
        { turn: 'perrin', at: [-3, -9] }, { clip: 'perrin', name: 'weigh', hold: 2 }, { say: 'perrin', text: 'Spoon, friend? Guaranteed for…' }, { wait: 1.6 }, { say: 'perrin', text: 'It’s a spoon.' }, { wait: 1 }, { clip: 'perrin', name: 'behind', hold: 4 }, { say: 'perrin', text: 'I’m not asking anything for it. I’m only telling you that it’s here.' },
      ] : [
        { turn: 'nettle', at: [-3, -9] }, { turn: 'perrin', at: [-3, -9] }, { clip: 'nettle', name: 'work', hold: true }, { clip: 'perrin', name: 'hawk', hold: true }, { say: 'perrin', text: 'EEL! Lovely eel! It’s only ever eel!', loud: true }, { say: 'nettle', text: 'You needn’t shout. It’s free.' }, { wait: 0.5 },
        { say: 'perrin', text: 'It’s FREE!', loud: true }, { wait: 0.8 }, { clip: 'perrin', name: 'heartfelt', hold: 3 }, { say: 'perrin', text: 'That’s the best line I’ve ever had.' }, { clip: 'nettle', name: 'laugh', hold: 2 },
      ]),
      seen: (T) => (T.S.spoon === 'sold' ? 'Perrin has one spoon left, and has stopped asking anything for it.' : 'Nettle has set up in front of Perrin’s stall, and Perrin was next to the pot, shouting that it was free. They’ve never had such a good line.'),
    },
  ],
  end: (T) => (!T.S.spoon ? null : T.S.spoon === 'sold' ? 'left' : T.S.spoon),
  ends: {
    left: { line: 'Perrin offered Nettle a spoon, over the canal, for tuppence. Nettle asked a question about the guarantee.', epilogue: 'Perrin Fallow kept one spoon back, at the end. If anybody asked what was wrong with it, Perrin said the guarantee.' },
    given: { line: 'Perrin Fallow has put a spoon on Nettle’s counter, and said nothing about it. People have been round to see if they’re ill.', epilogue: 'There were two spoons in Nettle’s pot, at the end. Nobody could say what the second one had cost, and Perrin said that was the whole idea.' },
    lost: { line: 'There’s a bowl out on the Fish Quay with a spoon in it, and nobody has liked to move it.', epilogue: 'There was always one bowl left out, on the Fish Quay, with a spoon in it. It was guaranteed for life.' },
    mine: { line: 'Perrin Fallow has guaranteed something for life, and been asked whose, and answered.', epilogue: 'Perrin Fallow was never not selling, except at one stall, with a pot on it, where they shouted the price all day long, and the price was nothing.' },
  },
  after: (T) => {
    const { S } = T; if (T.G.day > 96 && ['given', 'mine'].includes(S.spoon)) T.leave('pot', soupPot, [STALL[0] + POT[0], STALL[1] + POT[1]], 0.38, { block: 0.42 });
    if (T.low && ['given', 'mine'].includes(S.spoon)) { T.leave('jar', spoonJar, [-78.95, -1.7, -6.82], 0.3); if (T.G.day < 78) T.habit('perrin', [13, 15.4], [-76.85, -7.5], { face: [-77, 0], clip: 'hawk' }); }
  },
};
