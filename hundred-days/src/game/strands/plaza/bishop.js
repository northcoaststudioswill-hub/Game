/**
 * The one about the bishop. Dmitri did it for a living, Fridays, and ran down on the stage in the middle of it. Everybody thought it was
 * the act. Nobody has heard the end. Dmitri has eleven other endings to give people who ask, and they're all about fish.
 *
 * What happened (Kesh knows; Kesh wound them, after they'd all gone home): the bishop gets up to tell them the meaning of it all, puts one
 * finger up, and stops. Somebody at table three had hung his hat on the finger. Dmitri came round, looked at it, and said, "Whose hat is
 * this?" It's the only time but one that Kesh has ever laughed. He came back for it the next Friday, and stayed forty years.
 *
 * S: tickets 'out' | 'kept' · show 'hat' | 'told' | 'clapped' | 'alone'
 */
import { bill, box, hatChair, hatFinger, hatNail, mitre, round, seatA, seatB, stool } from './props.js';

const PITCH = [-0.6, 13.6], BOX = [-1.9, 1.5], CHAIR = [-0.35, 0.35];
/** Up on the box, near enough. */
const up = { do: (T, r) => { const c = r.c('dmitri'); if (c) c.env.surfaceY = 0.28; } };
const stopped = [{ clip: 'dmitri', name: 'talk', on: true, t: 3.6 }, { say: 'dmitri', text: 'So there’s this bishop. He gets up to tell them the meaning of it all.', loud: true }, { clip: 'dmitri', name: 'stSermon', on: true, freeze: 3, hold: true }, { say: 'dmitri', text: 'Up goes one finger. “The meaning of it all,” he says, “is —”' }];
const wake = { do: (T, r) => { const c = r.c('dmitri'); if (c) { c.body.anim.base.speed = 1; c.body.play('stFinger', { fade: 0.3 }); } } };
const wind = [{ go: 'kesh', to: [-1.15, 0.95], face: 'dmitri' }, { clip: 'kesh', name: 'windClock', on: true, t: 3.2 }, { sound: 'ratchet', at: 'dmitri', wait: 0.7 }, { say: 'kesh', text: 'Four. Five. And over.' }, { sound: 'ratchet', at: 'dmitri', wait: 0.5 }, wake];
const crowd = (T) => T.S.tickets === 'out';
const CROWD = { ione: [0.9, 0.95, 'ione'], perrin: [0.95, -0.35], hollis: [0.1, -0.95], fen: [1.9, 0.5], lunet: [1.75, -0.75], tamsin: [0.75, -1.75] };
const everyone = (o) => Object.keys(CROWD).map((k, i) => ({ ...o(k, i), on: true }));

/** What Kesh has never said. */
const tells = [{ say: 'kesh', text: 'That isn’t how it ends. There was a hat on that finger, the night they stopped.' }, { wait: 0.4 }, { say: 'kesh', text: 'They came round, and they said the best thing I ever heard. I’ve never told them so.' }];
const home = [{ say: 'dmitri', text: 'How was it?' }];
const alone = [...wind, { stop: 'dmitri' }, ...home, { say: 'kesh', text: 'Full house.' }, { say: 'dmitri', text: 'There were two of you. One of you was a hat.' }, { say: 'kesh', text: 'It felt full.' }];
const clapped = [...everyone((k) => ({ clip: k, name: 'clap', t: 4.6 })), { wait: 3.4 }, ...Object.keys(CROWD).map((k, i) => ({ go: k, to: [i * 0.9 - 1.9, -3.4 - (i % 2) * 0.8], on: true })), { wait: 1 }, ...wind, { stop: 'dmitri' }, ...home, { say: 'kesh', text: 'They loved it. You stopped.' }, { say: 'dmitri', text: 'Again?' }, { go: 'kesh', to: 'you', short: 1.4 }, { say: 'kesh', text: 'There was a hat on that finger, the first time.' }, { wait: 0.4 }, { say: 'kesh', text: 'It’s better with the hat. I’ve never told them.' }];

export default {
  id: 'bishop', name: 'The one about the bishop', who: ['dmitri', 'kesh'],
  hint: [
    { from: 'hollis', day: [6, 9], of: 'chair', line: 'Dmitri Lattimer’s been talking to a hat. On a chair, by the draughts board, after dinner. I asked. I was told that it was a rehearsal, and it wasn’t my turn.' },
    { from: 'quill', day: [40, 59], of: 'bill', line: 'Dmitri asked me how you spell “only”. For “one night only”. They’re putting it up on the sixtieth, in the morning. I said, why only one?' },
    { from: 'perrin', day: [60, 69], of: 'show', line: 'The bishop, friend! The whole bishop! The seventieth, by The Slack Spring, half past eight or so. I’ve been asked to bring a spoon. In a professional capacity.' },
  ],
  moments: [
    {
      id: 'chair', day: 10, hours: [13.4, 16.4], where: 'by the draughts board', at: [-9.2, 6.8], say: 'rehearsing',
      cast: { dmitri: { at: [-1.2, 0.8], face: CHAIR }, kesh: [1.7, -0.7] }, props: { seat: [hatChair, CHAIR, -62] },
      play: [
        { clip: 'dmitri', name: 'stSermon', on: true, freeze: 3, hold: true }, { go: 'kesh', to: [1.1, -0.3], face: 'dmitri', on: true }, { say: 'dmitri', text: 'So the bishop puts up one finger. “The meaning of it all,” he says, “is —”' }, { wait: 2.6 },
        { say: 'kesh', text: 'Well?' }, { do: (T, r) => { const c = r.c('dmitri'); if (c) c.body.anim.base.speed = 1; } }, { stop: 'dmitri' }, { say: 'dmitri', text: 'That’s where I stop.' }, { say: 'kesh', text: 'It’s where you’ve always stopped.' }, { look: 'dmitri', at: 'seat' }, { say: 'dmitri', text: 'You never minded, did you?' },
      ],
      saw: { do: (T) => T.G.bond(T.C.c('dmitri'), 1, 'moment', true) },
      seen: 'Dmitri told the one about the bishop to a chair with a hat on it. They got as far as the finger.',
    },
    {
      id: 'fish', day: 50, hours: [17.4, 19.5], where: 'outside The Slack Spring', at: PITCH, say: 'trying out endings',
      cast: { dmitri: { at: [-0.55, 0.75], sit: 0.46, face: 120 }, kesh: { at: [0.35, 0.95], sit: 0.46, face: 150 } }, props: { seat: [hatChair, [0.4, -0.7], -30], a: [seatB, [-0.55, 0.75], 120], b: [seatA, [0.35, 0.95], 150] },
      play: [
        { say: 'dmitri', text: '“The meaning of it all is a fish.”' }, { clip: 'kesh', name: 'no', on: true }, { say: 'kesh', text: 'No.' }, { say: 'dmitri', text: '“Is a bigger fish.”' }, { say: 'kesh', text: 'I was there, you know. That night. I know how it ends.' }, { look: 'dmitri', at: 'kesh' }, { wait: 1 }, { say: 'dmitri', text: 'Don’t you dare.' },
      ],
      saw: { do: (T) => T.G.bond(T.C.c('dmitri'), 1, 'moment', true) },
      seen: 'Dmitri has eleven endings to the one about the bishop. They’re all fish. Kesh says there’s a real one.',
    },
    {
      id: 'bill', day: 60, hours: [9.2, 10.8], where: 'the notice board', at: 'board', say: 'putting up a bill',
      cast: { dmitri: [0.15, 0.2], kesh: [1.25, 0.75] }, props: { bill: [bill, 'dmitri', { hand: 'B', lift: [0, 1.0, 0.36] }] },
      play: [
        { say: 'dmitri', text: 'There. “All of it”, it says.' }, { say: 'kesh', text: 'I can read. Who’s coming?' }, { say: 'dmitri', text: 'I’ve told the chair.' }, { wait: 2 },
      ],
      hinge: {
        from: 3, label: 'Take the tickets', pos: 'dmitri',
        scene: [
          ['dmitri', 'Eight. I drew them. That’s meant to be a bishop. …I can’t go round asking, courier. If you ask people, they might come. And then they’d be there.', '…'],
          ['kesh', 'That’s generally thought to be the idea.'],
          { choose: [
            ['I’ll take them round.', [['dmitri', 'Not for the front chair. That one’s taken.']], { tickets: 'out' }, { trust: { dmitri: 2, kesh: 1 } }],
            ['Can’t you just tell me how it ends?', [['dmitri', 'It’s a fish. It’s always been a fish. …Go on. You’ve got doors.']], { tickets: 'kept' }],
          ] },
        ],
        then: (T) => (crowd(T) ? [{ look: 'dmitri', at: 'kesh' }, { say: 'dmitri', text: 'What have I done?' }, { say: 'kesh', text: 'You’ve got ten days. Do up your collar.' }] : [{ say: 'kesh', text: 'I’ll come. I’ll bring my own chair.' }]),
      },
      seen: (T) => (crowd(T) ? 'I took eight tickets round for Dmitri. The front chair’s taken.' : 'Dmitri has put up a bill for the bishop. All of it, it says. They haven’t asked anybody.'),
      missed: { state: { tickets: 'kept' } },
    },
    {
      id: 'show', day: 70, hours: [20.6, 21.8], where: 'outside The Slack Spring', at: PITCH, max: 170, say: 'at the show',
      cast: (T) => ({ dmitri: { at: BOX, face: CHAIR }, kesh: crowd(T) ? { at: [-0.2, 1.9], face: BOX } : { at: [0.75, 0.75], sit: 0.46, face: BOX }, ...(crowd(T) ? Object.fromEntries(Object.entries(CROWD).map(([k, p]) => [k, { at: [p[0], p[1]], sit: 0.46, face: BOX, maybe: true }])) : {}) }),
      props: (T) => ({ box: [box, BOX, -58], seat: [hatChair, CHAIR, -62], bare: [round, null, -62], mitre: [mitre], hat: [hatFinger], ...(crowd(T) ? Object.fromEntries(Object.entries(CROWD).map(([k, p], i) => [`s${i}`, [[seatA, stool, seatB][i % 3], [p[0], p[1]], -62]])) : { s0: [seatA, [0.75, 0.75], -62] }) }),
      play: (T) => [
        up, { do: (T, r) => r.wear('mitre', 'dmitri', 'head', [0, 0.1, 0]) }, ...(crowd(T) ? [{ sound: 'mug', at: 'perrin', rate: 1.7, wait: 0.25 }, { sound: 'mug', at: 'perrin', rate: 1.7, wait: 0.6 }] : []), ...stopped, { sound: 'fSpring', at: 'dmitri', gain: 0.3 }, { wait: 1.6 },
        ...(crowd(T) ? [...everyone((k, i) => ({ clip: k, name: i % 2 ? 'laugh' : 'clap', t: 2.6 })), { wait: 1.2 }, { say: 'ione', text: 'Oh, that’s good.' }, { say: 'perrin', text: 'Very still, friend.' }, { say: 'kesh', text: 'That isn’t the act.' }, { wait: 2 }] : [{ wait: 1.2 }, ...alone]),
        ...(crowd(T) ? clapped : []),
      ],
      hinge: {
        when: crowd, from: 20, label: 'Go up to Dmitri', pos: 'dmitri', wait: 30, title: 'The one about the bishop', with: null,
        scene: (T) => [
          ['-', 'One finger up, and not a tick out of them. Everybody’s leaning in.'],
          { choose: [
            ...(T.knows('bishop=told') || T.knows('bishop=clapped') ? [['Hang the hat on the finger.', [['-', 'It might have been made for it.']], { show: 'hat' }, { trust: { dmitri: 3, kesh: 2 } }]] : []),
            ['Let Kesh through, with the key.', [], { show: 'told' }, { trust: { dmitri: 1 } }],
            ['Wait. Let them have their hand.', [], { show: 'clapped' }],
          ] },
        ],
        then: (T) => (T.S.show === 'hat' ? [
          { swap: 'seat', to: 'bare' }, { wear: 'hat', on: 'dmitri', bone: 'hand_R' }, { wait: 1.2 }, { say: 'hollis', text: 'Is that yours?' }, { say: 'fen', text: 'I thought it was yours.' }, ...wind, { wait: 0.6 },
          { say: 'dmitri', text: '…Whose hat is this?' }, { wait: 1.5 }, { clip: 'kesh', name: 'laugh', on: true, t: 6 }, { wait: 1.3 }, ...everyone((k, i) => ({ clip: k, name: 'laugh', t: 4.2 + (i % 3) * 0.5 })), { wait: 2.4 },
          { say: 'hollis', text: 'But what was it? The meaning?' }, { say: 'dmitri', text: 'Nobody asked. They’d all got talking.' }, { wait: 0.6 }, { stop: 'dmitri' }, { say: 'dmitri', text: 'He only came back for his hat, you know. He stayed forty years.', low: true },
        ] : T.S.show === 'told' ? [
          ...wind, { wait: 0.8 }, { say: 'dmitri', text: '“— a fish.”' }, { wait: 2 }, { clip: 'ione', name: 'clap', on: true, t: 1.8 }, { wait: 1.6 }, { stop: 'dmitri' }, { go: 'kesh', to: 'you', short: 1.3 }, ...tells,
        ] : clapped),
      },
      seen: (T) => ({ hat: '“Whose hat is this?” I was there. I hung it on the finger myself.', told: 'Dmitri told the one about the bishop. It was a fish. Kesh says that isn’t how it ends: that night, there was a hat on the finger.', clapped: 'Dmitri stopped in the middle, and got the biggest hand of their life. Kesh says that there was a hat on the finger, the first time.' }[T.S.show] || 'Dmitri told the bishop one to Kesh and a hat, and stopped in the usual place.'),
      saw: { state: (T) => ({ show: crowd(T) ? 'clapped' : 'alone' }) }, missed: { state: (T) => ({ show: crowd(T) ? 'clapped' : 'alone' }) },
    },
  ],
  end: (T) => (T.S.show === 'hat' ? 'hat' : T.S.show === 'told' ? 'told' : T.S.show === 'clapped' ? 'clapped' : 'left'),
  ends: {
    left: { line: 'Dmitri played one night only, outside The Slack Spring. There were two chairs, and one of them was a hat.', epilogue: 'The one about the bishop was played once more, to two chairs. It stopped where it always stops.' },
    told: { line: 'Dmitri finished the one about the bishop. It was a fish. People were very kind about it.', epilogue: 'The one about the bishop turned out to be about a fish. Dmitri said it lost something in the telling.' },
    clapped: { line: 'They’re still talking about Dmitri’s bishop. Nobody can work out how it was done.', epilogue: 'Dmitri Lattimer got the biggest hand of their life, twice, for stopping.' },
    hat: { line: 'You can’t pick up a hat on the plaza this morning without somebody asking whose it is.', epilogue: 'If you asked anybody that winter what the meaning of it all was, they said “Whose hat is this?”, and then they told you the rest.' },
  },
  lost: { line: 'There’s a chair outside The Slack Spring, with a hat on it. Nobody likes to move it.', epilogue: 'Nobody ever did hear the end of the one about the bishop.' },
  after: (T) => {
    const d = T.G.day; if (T.S.show === 'hat') { T.leave('hat', hatNail, ['The Slack Spring', 1.35, 0], 0, { pos: [1.35, 1.75, 0.05] }); return; }
    if (d >= 61 && d <= 71 && T.here('dmitri')) { const b = T.G.world.noticeBoard, s = Math.sin(b.yaw), c = Math.cos(b.yaw); T.leave('bill', bill, [b.pos.x + s * 0.05 + c * 0.3, 1.5, b.pos.z + c * 0.05 - s * 0.3], b.yaw); }
    // the last rehearsal, on the spot (and so neither of them is late for it, at their pace)
    if (d === 70 && !T.S.show) { if (T.here('dmitri')) T.habit('dmitri', [15, 20.6], [-2.3, 14.0], { face: [-1.3, 15.4], clip: 'stFinger' }); if (T.here('kesh')) T.habit('kesh', [15, 20.6], [-1.3, 15.4], { face: [-2.3, 14.0] }); }
    if (T.S.show === 'alone') { T.leave('seat', hatChair, PITCH, -62 * Math.PI / 180, { pos: CHAIR, block: 0.3 }); T.leave('s0', seatA, PITCH, -62 * Math.PI / 180, { pos: [0.75, 0.75], block: 0.3 }); }
  },
};
