/**
 * Two tables. Casimir Vantreuil and Auberon Penwick used to be friends. Now they dine alone, out on the pavement if it's fine, on
 * either side of the north street; each of them at a table laid for two, because the other one can see. Each believes that the other has company.
 *
 * S: table 'one' | 'guest' | 'apart'
 */
import { bareC, bareP, chairC, chairP, colonel, crateTwo, shawl, tableC, tableC1, tableP, tableP1 } from './props.js';

// the mouth of the north street: Casimir to the west of it, before Lantern House; Auberon to the east. (Near enough together to be in one picture on an upright phone.)
const MID = [0, -12.4], T1 = [-2.1, 0], T2 = [2.1, -0.1];
const CORNER = [-5.2, -12.7]; // beside the crates
const at = (T, dx, dz = 0) => [T[0] + dx, T[1] + dz];
const cas = (o) => ({ at: at(T1, -0.86), sit: 0.47, face: 90, ...o }), pen = (o) => ({ at: at(T2, 0.86), sit: 0.46, face: -90, ...o });
const set = (o) => ({ tc: [tableC, T1], c1: [chairC, at(T1, -0.86), 90], tp: [tableP, T2], p1: [chairP, at(T2, 0.86), -90], ...o });
const toast = (k) => ({ clip: k, name: 'drink', on: true, t: 4.4 });

export default {
  id: 'table', name: 'Two tables', who: ['casimir', 'penwick'],
  hint: [
    { from: 'vesna', day: [2, 5], of: 'two', line: 'There’s two tables out at the end of the north street of an evening, one either side, each laid for two. I’ve never seen who the other two are. It isn’t an offence. I looked.' },
    { from: 'ulric', day: [15, 29], of: 'colonel', line: 'The Lord Assessor dines with a Colonel now. There is no Colonel in the register. I’ve been through it twice. I haven’t raised it.' },
    { from: 'corra', day: [31, 39], of: 'chair', line: 'You want to see those two, either side of the street here, about supper time. It’s like watching two people wave at a mirror.' },
  ],
  moments: [
    {
      id: 'two', day: 6, hours: [18.6, 20.4], where: 'the end of the north street', at: MID, say: 'dining',
      cast: { casimir: cas(), penwick: pen() }, props: set({ c2: [chairC, at(T1, 0.86), -90], p2: [chairP, at(T2, -0.86), 90] }),
      play: [
        { say: 'casimir', text: 'Quite so. Quite so. More soup?' }, { look: 'casimir', at: 'penwick', eyes: true }, { say: 'casimir', text: 'Penwick has someone in again.', low: true }, { wait: 0.8 }, { look: 'penwick', at: 'casimir', eyes: true }, { say: 'penwick', text: 'He’s got company. He’s always got company. Laugh, would you? I’ll laugh.', low: true },
        { clip: 'penwick', name: 'laugh', on: true, t: 1.9 }, { say: 'penwick', text: 'Ha ha!', loud: true }, { wait: 0.4 }, { clip: 'casimir', name: 'laugh', on: true, t: 2.4 }, { say: 'casimir', text: 'HA ha ha!', loud: true }, { wait: 0.4 }, { clip: 'penwick', name: 'laugh', on: true, t: 3 }, { say: 'penwick', text: 'Oh, ha ha HA!', loud: true }, { wait: 1 }, [toast('casimir'), toast('penwick')], { wait: 3 },
      ],
      seen: 'Casimir and Auberon Penwick were each dining with nobody, on either side of the north street, and laughing at it.',
    },
    {
      id: 'colonel', day: 30, hours: [20.3, 22], where: 'the end of the north street', at: MID, say: 'dining',
      cast: { casimir: cas(), penwick: pen() }, props: set({ colonel: [colonel, at(T1, 0.86), -90], shawl: [shawl, at(T2, -0.86), 90] }),
      play: [
        { say: 'casimir', text: 'Good evening, Penwick! You’ll remember the Colonel!', loud: true }, { clip: 'casimir', name: 'wave', on: true }, { wait: 0.4 }, { say: 'penwick', text: 'Colonel! You’re looking well!', loud: true }, { clip: 'penwick', name: 'wave', on: true }, { wait: 0.8 }, { say: 'casimir', text: 'As is your friend! …I don’t believe they’ve moved all evening.' }, { wait: 0.6 },
        { look: 'penwick', at: 'shawl', eyes: true }, { say: 'penwick', text: 'I don’t know any colonel.', low: true }, { wait: 0.7 }, { look: 'casimir', at: 'colonel', eyes: true }, { say: 'casimir', text: 'I don’t know any colonel.', low: true }, { wait: 1.2 },
      ],
      seen: 'Casimir introduced Auberon to the Colonel. The Colonel’s a coat on a broom. Auberon’s friend is a shawl.',
    },
    {
      id: 'chair', day: 40, hours: [20.2, 21.8], where: 'the end of the north street', at: MID, max: 170, say: 'dining',
      cast: { casimir: cas(), penwick: pen() }, props: set({ colonel: [colonel, at(T1, 0.86), -90, { lift: [0, 0.28, 0.42] }], shawl: [shawl, at(T2, -0.86), 90], bare: [chairC] }),
      play: [
        { say: 'casimir', text: 'You’re very quiet tonight, Colonel.' }, { wait: 0.8 }, { say: 'penwick', text: 'He does so hold a table. Look at him.', low: true }, { wait: 0.6 }, { look: 'casimir', at: 'penwick', eyes: true }, { say: 'casimir', text: 'One wouldn’t like them to think that one was alone.', low: true }, { wait: 2 },
        [toast('casimir'), toast('penwick')], { wait: 4 },
      ],
      hinge: {
        from: 6, label: 'Is this chair taken?', pos: 'colonel', with: 'casimir',
        scene: [
          ['casimir', 'By the Colonel. By … It’s a coat, courier. One lays for two because Penwick can see. Penwick has company every night of the week, and one doesn’t care to be pitied across a public street.'],
          { choose: [
            ['Then they won’t miss this.', [['-', 'You pick up the chair, with the Colonel in it.', '…'], ['casimir', 'Courier? Courier, that’s one of a set.']], { table: 'one' }, { trust: { casimir: 1, penwick: 2 } }],
            ['I’ll sit with you, if you like.', [['casimir', 'Would you? It’s cold, I’m afraid. It’s always cold by the time I’ve stopped talking.']], { table: 'guest' }, { trust: { casimir: 2 } }],
            ['Good night, my lord. Good night, Colonel.', [], { table: 'apart' }],
          ] },
        ],
        then: (T) => (T.S.table === 'one' ? [
          { put: 'colonel', in: 'ilse' }, { wait: 0.8 }, { go: 'casimir', to: at(T1, 0.9, 1.0), on: true }, { say: 'casimir', text: 'One of a SET!', loud: true }, { until: (T, r) => { const c = r.c('casimir'), P = T.G.player.pos; if (c && c.state === 'station' && c.pos.distanceTo(P) > 3.4 && r.has('casimir')) r._start('casimir', { pos: c.pos.clone().lerp(P, 1 - 2 / c.pos.distanceTo(P)), yaw: 0 }); return T.near('ilse', [MID[0] + T2[0] - 1, MID[1] + T2[1]], 1.7); }, max: 45 },
          { put: 'shawl', at: at(T2, 0.1, -1.0), yaw: 0 }, { put: 'colonel', at: at(T2, -0.9), yaw: 90 }, { stop: 'penwick' }, { look: 'penwick', at: 'you' }, { say: 'penwick', text: 'Oh! Is it for me?' }, { go: 'casimir', to: at(T2, -1.15, 0.75), face: 'penwick' }, { say: 'casimir', text: 'It’s one of a set.' }, { wait: 0.5 }, { say: 'penwick', text: 'Then you’d better sit on it.' }, { wait: 0.8 },
          { swap: 'colonel', to: 'bare' }, { go: 'casimir', to: at(T2, -0.86), sit: 0.47, face: 90 }, { wait: 0.8 }, { say: 'casimir', text: '…Is that soup?' },
        ] : T.S.table === 'guest' ? [{ clip: 'casimir', name: 'talk', on: true, t: 6 }, { say: 'casimir', text: 'The fish is quite good. I say that every night, and nobody’s ever contradicted me.' }, { wait: 0.8 }, { look: 'penwick', at: 'casimir', eyes: true }, { say: 'penwick', text: 'Two guests! …He’s so good with people.', low: true }, { wait: 1 }]
          : [{ say: 'casimir', text: 'He’s a good sort, the Post, Colonel. Never stays.' }]),
      },
      seen: (T) => ({ one: 'I carried the Colonel across the street to Auberon Penwick’s table, and Casimir came after his chair, and stopped to supper.', guest: 'I sat with Casimir and the Colonel. The soup was cold. Auberon Penwick thought that we were a party.' }[T.S.table] || 'Casimir lays for two because Auberon can see. I think Auberon does it because Casimir can.'),
      missed: { state: { table: 'apart' } },
    },
    {
      id: 'after', day: 60, hours: [19.2, 21.2], where: 'the end of the north street', at: (T) => (T?.S?.table === 'one' ? CORNER : MID), say: 'dining',
      cast: (T) => (T.S.table === 'one' ? { casimir: { at: [-0.86, 0], sit: 0.47, face: 90 }, penwick: { at: [0.86, 0], sit: 0.46, face: -90 }, corra: { at: [1.35, -1.55], maybe: true } } : { casimir: cas(), penwick: pen() }),
      props: (T) => (T.S.table === 'one' ? { tc: [tableC, [0, 0]], c1: [chairC, [-0.86, 0], 90], p1: [chairP, [0.86, 0], -90], crate2: [crateTwo, [0, -0.85]] } : T.S.table === 'guest' ? set({ c2: [chairC, at(T1, 0.86), -90], p2: [chairP, at(T2, -0.86), 90] }) : set({ c2: [colonel, at(T1, 0.86), -90, { lift: [0, 0.28, 0.42] }], p2: [shawl, at(T2, -0.86), 90, { lift: [0, 0.28, 0.42] }], tc1: [tableC1], tp1: [tableP1] })),
      play: (T) => (T.S.table === 'one' ? (T.here('corra') ? [
        { go: 'corra', to: [0.35, -1.25], face: 'penwick' }, { say: 'corra', text: 'You can’t put that there. That’s my front room.' }, { look: 'casimir', at: 'corra', eyes: true }, { wait: 0.8 }, { say: 'penwick', text: 'Oh! How rude of us. Might we be asked in?' }, { wait: 1.2 }, { say: 'corra', text: '…Nobody’s ever wanted asking.' }, { go: 'corra', to: [0, -0.86], sit: 0.44, face: 0 }, { say: 'corra', text: 'Go on, then. Mind the good crate.' }, { say: 'casimir', text: 'Soup?' },
      ] : [{ say: 'casimir', text: 'Neither of us would be the guest, you see. So we’ve met in the middle.' }, { say: 'penwick', text: 'He’s brought the wrong spoons.' }])
        : T.S.table === 'guest' ? [{ say: 'casimir', text: 'The courier said that they might look in.' }, { wait: 0.8 }, { say: 'penwick', text: 'He’s expecting somebody. How nice.', low: true }, { wait: 0.8 }, { look: 'penwick', at: 'p2', eyes: true }, { say: 'penwick', text: 'I might leave it. In case.', low: true }, { wait: 1.5 }]
          : [
            { look: 'penwick', at: 'casimir', eyes: true }, { say: 'penwick', text: 'He’s by himself tonight. I’ll put mine away. It’s only kind.', low: true }, { wait: 0.4 }, { look: 'casimir', at: 'penwick', eyes: true }, { say: 'casimir', text: 'Penwick’s alone. One mustn’t rub it in.', low: true }, { stop: 'casimir', on: true }, { stop: 'penwick' },
            [{ go: 'casimir', to: at(T1, 0.3, 0.85), face: 'c2' }, { go: 'penwick', to: at(T2, -0.3, 0.85), face: 'p2' }], { put: 'c2', in: 'casimir' }, { put: 'p2', in: 'penwick' }, { wait: 0.6 }, { swap: 'tc', to: 'tc1' }, { swap: 'tp', to: 'tp1' }, [{ go: 'casimir', to: at(T1, -2.6, 0.6) }, { go: 'penwick', to: at(T2, 2.6, 0.8) }],
          ]),
      seen: (T) => ({ one: 'Casimir and Auberon have one table now. It’s on Corra’s corner. They had to be asked in.', guest: 'Casimir and Auberon have each laid a place for me. They’ve each noticed the other’s.' }[T.S.table] || 'Casimir and Auberon each took the second chair in, the same evening, so that the other shouldn’t feel it.'),
    },
  ],
  end: (T) => (['one', 'guest'].includes(T.S.table) ? T.S.table : 'left'),
  ends: {
    left: { line: 'The two tables by the north street are laid for one now. They’re both being very tactful about it.', epilogue: 'Either side of the north street, two people dined alone to the end, each out of consideration for the other.' },
    guest: { line: 'There’s a place laid for the Post on either side of the north street. You can only disappoint one of them at a time.', epilogue: 'There were two places laid for you by the north street, every night. You were seen at both. You were late for both.' },
    one: { line: 'The Lord Assessor’s been seen carrying soup across the north street. He didn’t spill any. He was being watched for it.', epilogue: 'There was one table by the north street, evenings, and it was generally a chair short.' },
  },
  lost: { line: 'There’s only one table out by the north street now. It’s still laid for two.', epilogue: 'There was one table out by the north street, laid for two, to the end.' },
  after: (T) => {
    const S = T.S, day = T.G.day, Q = Math.PI / 2, L = 'Lantern House', P = 'Copperleaf'; if (day < 6) return;
    if (S.table === 'one' && (day > 60 || T.G.strands.D.m['table.after'])) { // one table, on Corra's corner, and it stays out
      T.leave('tc', tableC, CORNER, 0, { block: 0.5 }); T.leave('c1', chairC, CORNER, Q, { pos: [-0.86, 0] }); T.leave('p1', chairP, CORNER, -Q, { pos: [0.86, 0] }); T.leave('crate2', crateTwo, CORNER, 0, { pos: [0, -0.85] });
      if (T.here('casimir')) T.habit('casimir', [18.5, 20], CORNER, { pos: [-0.86, 0], seat: 0.47, face: Q, clip: 'sit' }); if (T.here('penwick')) T.habit('penwick', [18.5, 20], CORNER, { pos: [0.86, 0], seat: 0.46, face: -Q, clip: 'sit' }); return;
    }
    // by day they stand against the two houses, with whatever chairs there still are
    const end = T.out(), solo = end === 'left', col = day >= 30 && S.table !== 'guest';
    T.leave('tc', bareC, [L, -2.5, 1.35], 0, { block: 0.5 }); T.leave('c1', chairC, [L, -3.36, 1.35], Q); if (!solo) T.leave('c2', col ? colonel : chairC, [L, -1.64, 1.35], -Q);
    T.leave('tp', bareP, [P, 2.5, 1.35], 0, { block: 0.5 }); T.leave('p1', chairP, [P, 3.36, 1.35], -Q); if (!solo) T.leave('p2', col ? shawl : chairP, [P, 1.64, 1.35], Q);
  },
};
