/**
 * One to copy. The tool plays it (`node tools/strands.cjs --play example`); it isn't in the game. Two people, two moments, one
 * thing she can do. The words are only there to be timed.
 */
import { F, tint } from '../city/kit.js';

/** Folded, over an arm or on a step. A maker builds with the kit, standing on y = 0. */
const coat = (k) => { k.use(tint(F.cloth, '#5b6f86')); k.rbox(0, 0.05, 0, 0.44, 0.1, 0.3, 0.04, true); k.rbox(0.03, 0.13, 0.01, 0.4, 0.08, 0.27, 0.04, true); k.use(tint(F.cloth, '#c9b48a')); k.rbox(0.03, 0.176, 0.06, 0.38, 0.02, 0.05, 0.008); };

export default {
  id: 'example', name: 'One to copy', who: ['lunet', 'rosamund'],
  hint: [{ from: 'ione', day: [2, 9], line: 'Lunet’s on that step with a coat, evenings. Don’t ask me.' }],
  moments: [
    {
      id: 'step', day: 10, hours: [17, 19.5], at: 'home:rosamund',
      cast: { lunet: [0.3, 1.9], rosamund: 'in' },
      props: { coat: [coat, 'lunet'] },
      play: [
        { say: 'lunet', text: 'I’m only putting this down.' },
        { go: 'lunet', to: [0.55, 0.95], face: 180 },
        { clip: 'lunet', name: 'gather', t: 1.1 }, { put: 'coat', at: [0.55, 0.45] },
        { say: 'lunet', text: 'It isn’t for anyone. It’s a step. Things go on steps.' },
        { sound: 'latch' }, { clip: 'lunet', name: 'knock', t: 1.6 },
        { go: 'lunet', to: [-3.5, 4], run: true },
        { out: 'rosamund', to: [0, 1.2] },
        { look: 'rosamund', at: 'coat' },
        { say: 'rosamund', text: 'Oh, for heaven’s sake.' },
        { put: 'coat', in: 'rosamund' },
        { in: 'rosamund' },
      ],
      seen: 'Lunet put the coat on Rosamund’s step, knocked, and ran.',
      missed: { state: { coat: 'in' } },
    },
    {
      id: 'back', day: 14, hours: [17, 20], at: [6.5, 7.5],
      cast: { lunet: [0, 0], rosamund: [1.4, 0.4] },
      props: { coat: [coat, 'rosamund'] },
      play: [
        { say: 'rosamund', text: 'This was on my step. Again.' },
        { say: 'lunet', text: 'What was?' },
        { look: 'rosamund', at: 'you' },
        { say: 'rosamund', text: 'Never mind.' },
        [{ go: 'rosamund', to: [6, 1] }, { go: 'lunet', to: [-6, 0] }],
      ],
      hinge: {
        from: 2, label: 'Say whose coat it is', pos: 'rosamund',
        scene: (T) => [
          ['rosamund', 'Yes, courier?'],
          { choose: [
            ['It’s from Lunet', [['rosamund', 'I know who it’s from. I’ve got a nose.']], { coat: 'worn' }, { trust: { lunet: 1, rosamund: 1 } }],
            ...(T.knows('example:left') ? [['It’ll only end up on the railings', [['rosamund', 'How would you know about the railings?']], { coat: 'worn' }]] : []),
            ['Nothing', [], { coat: 'back' }],
          ] },
        ],
        then: (T) => (T.S.coat === 'worn' ? [{ clip: 'rosamund', name: 'nod', on: true }, { say: 'rosamund', text: 'It’s a perfectly good coat.' }, { put: 'coat', in: 'lunet' }, { say: 'lunet', text: 'It is, isn’t it?' }] : [{ say: 'lunet', text: 'Good evening, then.' }]),
      },
      seen: (T) => (T.S.coat === 'worn' ? 'I told Rosamund whose coat it was. They knew.' : 'Rosamund brought the coat back, and neither of them would say so.'),
      missed: { state: { coat: 'back' } },
    },
  ],
  end: (T) => (T.S.coat === 'worn' ? 'worn' : 'left'),
  ends: {
    left: { line: 'There’s a coat on the railings outside Weller House. Nobody has claimed it.', epilogue: 'The coat was still on the railings.' },
    worn: { line: 'Rosamund Sallow has a coat on.', epilogue: 'There was one good coat, and they had it on alternate days.' },
  },
  lost: { line: 'There’s a coat on the railings, and nobody likes to move it.', epilogue: 'The coat was still on the railings.' },
  after: (T) => { if (T.out() === 'left') T.leave('coat', coat, ['Weller House', 1.2, 0.5]); },
};
