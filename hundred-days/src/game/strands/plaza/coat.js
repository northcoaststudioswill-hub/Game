/**
 * The good coat. There were two of them and one good coat, so they went to school on alternate days. It hangs by the one front door
 * at Weller House, on whichever hook belongs to the other one. Neither of them will wear it, and neither will say why; but each of
 * them has been putting notes in it, and each has been brought up not to look in somebody else's pocket.
 *
 * S: pockets 'crossed' | 'told' | 'left' · coat 'cut' | 'buttoned'
 */
import { coat, coatFull, coatFolded, coatOn, coatTwo, halfButtons, halfHoles, pegs, shears, stool } from './props.js';

const DOOR = ['Weller House', 0, 0], L = -1.18, R = 1.18, HOOK = 1.93, on = (x) => [x, HOOK, 0.15];
const rap = [{ sound: 'stepWood', at: [0, 0.3], rate: 1.5, wait: 0.22 }, { sound: 'stepWood', at: [0, 0.3], rate: 1.6, wait: 0.4 }];
const boot = { sound: 'fThud', at: [0.5, 0.2], gain: 0.7, wait: 0.5 };
/** Hung up out of somebody's arms; `what` is how it looks on the hook. */
const hang = (who, x, fold = 'fold', what = 'coat') => [{ go: who, to: [x * 1.02, 0.98], face: 180 }, { clip: who, name: 'stHook', on: true }, { wait: 0.6 }, { hide: fold }, { put: what, at: on(x) }, { wait: 0.7 }];
const unhook = (who, x, fold = 'fold', what = 'coat') => [{ go: who, to: [x * 1.02, 0.98], face: 180 }, { clip: who, name: 'stHook', on: true }, { wait: 0.6 }, { hide: what }, { wait: 0.7 }, { put: fold, in: who }];
/** Two people in one coat: straight ahead, or on the spot for t seconds, Lunet on the left. They'd shuffle round each other if they were let. */
const inStep = (to, t = 0) => {
  let run = null, left = 0, goal = null;
  return { until: (T, r) => {
    const a = r.c('rosamund'), b = r.c('lunet'); if (!a || !b || !r.has('lunet') || !r.has('rosamund')) return true;
    if (run !== r) { run = r; left = t; goal = to ? r.X.offset(r.B, to) : null; for (const c of [a, b]) { c.path = []; c.state = 'station'; c.body.play(goal ? 'walk' : 'idle', { fade: 0.25 }); } }
    let over; if (goal) { const dx = goal.x - a.pos.x, dz = goal.z - a.pos.z, d = Math.hypot(dx, dz), k = Math.min(d, r.dt * 0.95), y = Math.atan2(dx, dz); if (d > 0.05) { a.pos.x += dx / d * k; a.pos.z += dz / d * k; a.body.yaw += Math.atan2(Math.sin(y - a.body.yaw), Math.cos(y - a.body.yaw)) * Math.min(1, r.dt * 5); } over = d < 0.08; } else over = (left -= r.dt) <= 0;
    b.state = 'station'; b.path = []; const y = a.body.yaw; b.body.pos.set(a.pos.x + Math.cos(y) * 0.34, a.pos.y, a.pos.z - Math.sin(y) * 0.34); b.body.yaw = y;
    if (over) { run = null; if (goal) for (const c of [a, b]) c.body.play('idle', { fade: 0.3 }); } return over;
  }, max: t + 9 };
};
/** They still aren't speaking (`envelope`, script.js): it all has to go by way of the courier. */
const cold = (T) => T.C.S.sallow !== 'made', told = (who, plain, by) => [{ look: who, at: 'you', if: cold }, { say: who, text: (T) => (T && cold(T) ? by : plain) }];
const crossed = (T) => T.S.pockets === 'crossed';

export default {
  id: 'coat', name: 'The good coat', who: ['lunet', 'rosamund'],
  hint: [
    { from: 'odile', day: [3, 9], of: 'hook', line: 'There’s one good coat at Weller House, and two people not wearing it. Round about the time the lamps go on. I’ve stopped looking.' },
    { from: 'tamsin', day: [22, 29], of: 'boot', line: 'I live upstairs from the Sallows. You want to be on our step at seven in the morning. It’s better than the theatre and it’s all boots.' },
    { from: 'odile', day: [40, 59], of: 'pockets', line: 'Lunet’s borrowed my big shears. The sixtieth, they want them for, after dinner. I didn’t care for the way they asked.' },
    { from: 'vesna', day: [82, 89], of: 'door', when: (T) => T.S.coat === 'cut', line: 'Rosamund came on shift in half a coat. I’ve written “half a coat”. They’ll be on that step at seven in the morning, the pair of them, being fair.' },
  ],
  moments: [
    {
      id: 'hook', day: 10, hours: [17, 18.4], at: DOOR, say: 'hanging something up',
      cast: { lunet: [0.1, 2.0], rosamund: 'in' }, props: { fold: [coatFolded, 'lunet'], coat: [coat] },
      play: [
        ...hang('lunet', R), { look: 'lunet', at: 'you' }, { say: 'lunet', text: 'There. Nobody saw that.' }, ...rap,
        { go: 'lunet', to: [-3.75, 2.7], run: true, face: 'coat' }, { clip: 'lunet', name: 'crouch', on: true, hold: 13 }, { out: 'rosamund', to: [0.7, 1.5] }, { look: 'rosamund', at: 'coat' }, { say: 'rosamund', text: 'It’s got a new collar.' },
        ...unhook('rosamund', R), { say: 'rosamund', text: 'No. Somebody ought to be wearing that.' }, ...hang('rosamund', L), { go: 'rosamund', to: [5.5, 5], on: true }, { wait: 1 },
        { go: 'lunet', to: [L - 0.3, 1.25], face: 'coat' }, { say: 'lunet', text: 'Stubborn. It’s like living next door to a gatepost.' },
      ],
      seen: 'Lunet hung the good coat on Rosamund’s hook, and knocked, and ran. Rosamund hung it back on Lunet’s. It’s the same front door.',
    },
    {
      id: 'boot', day: 30, hours: [7, 8.6], at: DOOR, say: 'listening for something',
      cast: { lunet: { at: [-2.0, 1.15], sit: 0.46, clip: 'darn', face: 30 }, rosamund: [2.6, 4.6] }, props: { coat: [coatFull, on(R)], fold: [coatFolded], stool: [stool, [-2.0, 1.15]] },
      play: [
        { go: 'rosamund', to: [1.3, 1.3], face: 'coat' }, { say: 'rosamund', text: 'It’s been lined. In red.' }, ...unhook('rosamund', R), { say: 'rosamund', text: 'It’s only frost.' }, ...hang('rosamund', L), { in: 'rosamund' },
        { clip: 'lunet', name: 'stNeedle', on: true, hold: 9 }, { wait: 0.6 }, boot, { say: 'lunet', text: 'One.' }, { wait: 2.2 }, { say: 'lunet', text: '…Come on.' }, { wait: 0.6 }, boot, { say: 'lunet', text: 'Two. Thank you.' }, { clip: 'lunet', name: 'darn', hold: true },
      ],
      seen: 'Rosamund came home, and hung the good coat back, and went in. Lunet held the needle until the second boot.',
    },
    {
      id: 'pockets', day: 60, hours: [14.8, 16.6], at: DOOR, say: 'having it out with a coat',
      cast: { lunet: [-0.75, 1.75], rosamund: [0.9, 1.7] }, props: { coat: [coatFull, on(L)], shears: [shears, 'lunet', { hand: 'R' }], worn: [coatOn], fold: [coatFolded] },
      play: [
        { look: 'lunet', at: 'coat' }, { say: 'lunet', text: 'Eleven times I’ve mended that. It’s been worn by a hook.' }, { look: 'rosamund', at: 'coat' }, { say: 'rosamund', text: 'Give it to the hook, then.' },
        { say: 'lunet', text: 'I’ll give it to both of us, if I have to.' }, { over: 'rosamund', name: 'folded' }, { wait: 2 },
      ],
      hinge: {
        from: 4, label: 'Take down the good coat', pos: [L + 0.35, 1.45], r: 2.6, title: 'The good coat', with: 'lunet',
        scene: [
          ['-', 'It’s heavier than it looks. It’s full of paper. In the left pocket it’s all Lunet’s hand: “Collar done. Wear it.” “Lined it. WEAR IT.” In the right it’s all Rosamund’s. “You feel the cold more. You always did.”', 'Haven’t you read these?'],
          ['lunet', 'When we shared it, for school, the left was mine and the right was Rosamund’s. You don’t go in somebody’s pocket.', '…'],
          ['rosamund', 'Certainly not.'],
          { choose: [
            ['Move the letters across.', [['-', 'It’s about nine inches. It’s the shortest round you’ve ever done.']], { pockets: 'crossed' }, { trust: { lunet: 2, rosamund: 2 } }],
            ['Look in the other pocket. Both of you.', [['lunet', 'I couldn’t.', '…'], ['rosamund', 'Well, quite.']], { pockets: 'told' }],
            ['Hang it up again.', [], { pockets: 'left' }],
          ] },
        ],
        then: (T) => (crossed(T) ? [
          [{ clip: 'rosamund', name: 'readLetter', t: 3.4 }, { clip: 'lunet', name: 'readLetter', t: 3.4 }], { say: 'lunet', text: '“You always did.” I do not.' }, ...unhook('rosamund', L), { hide: 'fold' }, { wear: 'worn', on: 'rosamund' }, { say: 'rosamund', text: 'Alternate days.' }, { say: 'lunet', text: 'I’ll have Mondays.' }, { go: 'rosamund', to: [4.5, 4.5] },
        ] : [{ look: 'lunet', at: 'coat' }, { say: 'lunet', text: T.S.pockets === 'told' ? 'It’d be like reading somebody’s face.' : 'Well. Nobody could say I hadn’t tried.' }, { in: 'lunet' }]),
      },
      seen: (T) => (crossed(T) ? 'There were letters in the coat. I moved them from the left pocket to the right, and from the right pocket to the left.' : 'The good coat’s full of notes, one pocket each. Neither of them will look in the other’s pocket.'),
      missed: { state: { pockets: 'left' } },
    },
    {
      id: 'shears', day: 80, hours: [7.5, 9.5], at: DOOR, say: 'busy with a coat',
      cast: (T) => (crossed(T) ? { rosamund: [3.2, 4.2], lunet: [-0.9, 1.5] } : { lunet: { at: [-2.0, 1.15], sit: 0.46, clip: 'stSnip', face: 30 }, rosamund: [2.8, 4.6] }),
      props: (T) => (crossed(T) ? { worn: [coatOn, null], coat: [coat], fold: [coatFolded] } : { fold: [coatFolded, 'lunet'], stool: [stool, [-2.0, 1.15]], halfA: [halfButtons], halfB: [halfHoles] }),
      play: (T) => (crossed(T) ? [
        { wear: 'worn', on: 'rosamund' }, { go: 'rosamund', to: [0.2, 1.6], face: 'lunet' }, { say: 'rosamund', text: 'It’s warm. I’ve been running.' }, { hide: 'worn' }, { put: 'fold', in: 'rosamund' }, { wait: 0.4 }, { put: 'fold', in: 'lunet' }, { clip: 'lunet', name: 'nod' }, { say: 'lunet', text: 'There’s something in the pocket.' },
        { say: 'rosamund', text: 'It’s a peppermint. It’s for the noon.' }, { hide: 'fold' }, { wear: 'worn', on: 'lunet' }, { in: 'rosamund' }, boot, { wait: 0.3 }, boot, { say: 'lunet', text: 'Two!' },
      ] : [
        { say: 'lunet', text: 'Share and share alike.' }, { wait: 1.6 }, { stop: 'lunet' }, ...hang('lunet', L, 'fold', 'halfA'), { put: 'halfB', at: on(R) }, { go: 'rosamund', to: [1.2, 1.35], face: 'halfB' }, ...told('rosamund', 'Which half’s this?', 'Ask them which half this is.'), ...told('lunet', 'The half with the buttonholes.', 'Tell them it’s the half with the buttonholes.'),
        ...told('rosamund', 'And you’ve got…', 'Ask them what they’ve got.'), { say: 'lunet', text: 'The buttons.' }, { wait: 1.4 }, ...told('rosamund', 'It’s very fair.', 'Tell them it’s very fair.'), { in: 'rosamund' },
      ]),
      seen: (T) => (crossed(T) ? 'Rosamund brought the coat home warm, and Lunet put it on. There was a peppermint in the pocket.' : 'Lunet has cut the good coat in two, down the back. Lunet has the half with the buttons. Rosamund has the half with the buttonholes.'),
      saw: { state: (T) => (crossed(T) ? {} : { coat: 'cut' }) }, missed: { state: (T) => (crossed(T) ? {} : { coat: 'cut' }) },
    },
    {
      id: 'door', day: 90, hours: [7, 9], at: DOOR, when: (T) => T.S.coat === 'cut', say: 'being fair about a coat',
      cast: { lunet: [-0.55, 1.6], rosamund: [0.55, 1.6] }, props: { halfA: [halfButtons, on(L)], halfB: [halfHoles, on(R)], two: [coatTwo] },
      play: [
        { over: 'lunet', name: 'huddle' }, { over: 'rosamund', name: 'huddle' }, ...told('rosamund', 'After you.', 'Tell them, after them.'), ...told('lunet', 'No, no. I’m not cold.', 'Tell them I’m not cold.'), { say: 'rosamund', text: 'Nor am I.' }, { clip: 'lunet', name: 'blowHands' }, { wait: 2 },
        [{ in: 'lunet' }, { wait: 1 }], { in: 'rosamund' },
      ],
      hinge: {
        from: 8, label: 'Take down both halves', pos: [0, 1.3], title: 'Half a coat each', with: 'rosamund',
        scene: [
          ['-', 'One half has all the buttons. The other half has all the buttonholes. It must have been very hard to miss.'],
          { choose: [
            ['Stand closer. No. Closer than that.', [['-', 'You do it up yourself, from the bottom. It takes five buttons to make one coat, and there are two people in it, looking straight ahead.']], { coat: 'buttoned' }, { trust: { lunet: 2, rosamund: 2 } }],
            ['Hang them up again.', []],
          ] },
        ],
        then: (T) => (T.S.coat === 'buttoned' ? [
          { hide: 'halfA' }, { hide: 'halfB' }, [{ go: 'lunet', to: [0.5, 1.75], face: 0 }, { go: 'rosamund', to: [-0.1, 1.75], face: 0 }], { do: (T, r) => r.wear('two', 'rosamund', 'chest', [0.17, 0, -0.01]) }, inStep(null, 1.1), { say: 'lunet', text: 'Left.', on: true }, inStep(null, 1.4), inStep([2.9, 2.2]), { say: 'rosamund', text: 'That IS my left.', on: true }, inStep(null, 1.9), inStep([5.6, 3.0]),
        ] : [{ say: 'rosamund', text: 'It was a kind thought.' }, [{ in: 'lunet' }, { wait: 1 }], { in: 'rosamund' }]),
      },
      seen: (T) => (T.S.coat === 'buttoned' ? 'I buttoned the two halves together, with a Sallow in each.' : 'They each offered the other half a coat, and they were both very cold.'),
      missed: { state: {} },
    },
  ],
  settle: (T, id) => id === 'shears' && crossed(T),
  end: (T) => (T.S.coat === 'buttoned' ? 'buttoned' : crossed(T) ? 'worn' : 'left'),
  ends: {
    left: { line: 'There’s half a good coat on each hook at Weller House. Everyone agrees that it’s very fair.', epilogue: 'At Weller House there were two hooks by the door, and half a coat on each.' },
    worn: { line: 'The good coat’s been seen going out at night on Rosamund, and out at noon on Lunet. Nobody’s seen it on a hook.', epilogue: 'The good coat went out every night and came home every morning, and there was always something in the pocket.' },
    buttoned: { line: 'Two people have been seen crossing the plaza in one coat, arguing about which foot.', epilogue: 'That winter the Sallows went about in one coat, done up between them, and out of step.' },
  },
  lost: { line: 'The good coat’s still on its hook at Weller House. Nobody’s sent it back.', epilogue: 'There was a good coat on a hook at Weller House, and nobody left to send it back to.' },
  after: (T) => {
    T.leave('pegs', pegs, DOOR); const day = T.G.day, S = T.S, odd = day % 2 || (day === 30 && !T.G.strands.D.m['coat.boot']);
    if (S.coat === 'buttoned') T.leave('two', coatTwo, DOOR, 0, { pos: [R, 1.8, 0.24] });
    else if (S.coat === 'cut') { T.leave('halfA', halfButtons, DOOR, 0, { pos: on(L) }); T.leave('halfB', halfHoles, DOOR, 0, { pos: on(R) }); }
    else if (crossed(T)) { const who = odd ? 'lunet' : 'rosamund'; if (T.here(who)) T.wear('worn', who, coatOn); else T.leave('coat', coat, DOOR, 0, { pos: on(L) }); }
    else T.leave('coat', day < 10 ? coat : coatFull, DOOR, 0, { pos: on(day > 10 && odd ? R : L) }); // to and fro
  },
};
