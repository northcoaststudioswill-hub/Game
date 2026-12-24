/**
 * The label (Dob, Fen, and Tamsin for a minute). Fifteen years ago somebody stopped for good at the Mender's while Fen, who was in their first year, had gone to wash
 * their hands. They'd left a parcel. The label said who it was for. Fen threw it in the canal without opening it. Everything comes down there in the end:
 * Dob Farrow fished it out, and read the label, and has kept it dry ever since, because it had an address, and there wasn't a bridge. Now there is.
 *
 * S.parcel: 'back' (over the rail again, and out of the canal again) | 'open' | 'kept' (Dob has it, and it's expected)
 */
import { crateShop, hookParcel, netPole, parcel, shelfParcel, splash, towel, towelRail } from './props.js';

const RAIL = [-49.3, 1.25]; // on the bridge, the town half of it, looking down the canal

export default {
  id: 'label', name: 'The label', who: ['dob', 'fen'],
  hint: [
    { from: 'tamsin', day: [31, 39], line: 'There’s somebody over the canal, with a boat, who’s got a parcel. They walk it as far as the bridge and walk it back. A PARCEL. And they won’t say who it’s FOR.', when: (T) => T.low, of: 'bank' },
    { from: 'nettle', day: [24, 29], line: 'Dob’s got something on a hook that isn’t for sale. I asked whose it was. They went and checked the ropes. On a Tuesday!', of: 'ropes' },
  ],
  moments: [
    {
      id: 'ropes', day: 30, hours: [14.6, 16.4], where: 'at Bridge Foot, over the canal', at: [-57.4, 0.4], when: (T) => T.low && T.here('dob') && T.here('marrow'),
      cast: { dob: [-4.6, 1.6], marrow: [-1.0, 2.1] }, props: { parcel: [parcel, 'dob'] },
      play: [
        { turn: 'marrow', at: [0.8, 0] }, { go: 'dob', to: [0.7, -0.2], face: [9, -0.4] }, { wait: 1.8 }, { say: 'marrow', text: 'Where are you off to?' }, { say: 'dob', text: 'Checking the ropes.' }, { wait: 0.8 }, { say: 'marrow', text: 'There’s no ropes on a bridge.' }, { wait: 1.2 }, { say: 'dob', text: 'That’s what I’m checking.' },
        { wait: 2 }, { go: 'dob', to: [-3.6, 0.6], face: [-9, 1] }, { say: 'dob', text: 'Still none.' }, { go: 'dob', to: [-4.6, 4.2] },
      ],
      seen: 'Dob Farrow walked as far as the bridge, with a parcel, and looked at it, and walked back. They said they were checking the ropes.',
    },
    {
      id: 'bank', day: 40, hours: [6.3, 7.9], where: 'on the west bridge', at: [-46.2, 0.9], when: (T) => T.low && T.here('dob') && T.here('tamsin') && T.here('fen'),
      cast: { dob: [-8.0, -0.6], tamsin: [11, -0.6] }, props: { parcel: [parcel, 'dob'] },
      play: [
        { go: 'dob', to: [0.1, 0.1], face: [4, 0] }, { clip: 'dob', name: 'setDown', hold: 1.4 }, { put: 'parcel', at: [0.75, 0, 0.1], yaw: 20 }, { wait: 0.6 }, { all: [{ go: 'dob', to: [-10.6, 1.9], run: true, face: [0, 0] }, { go: 'tamsin', to: [1.7, 0.1], face: 'parcel' }] }, { say: 'tamsin', text: 'That’s a PARCEL.', loud: true }, { clip: 'tamsin', name: 'gather', hold: 1.6 },
        { put: 'parcel', in: 'tamsin', hand: 'B' }, { say: 'tamsin', text: '“For the young Mender. When they’ve dried their hands.”' }, { wait: 0.6 }, { say: 'tamsin', text: 'That’s an ADDRESS!', loud: true }, { go: 'tamsin', to: [18, -0.6], run: true }, { hide: 'parcel' }, { say: 'dob', text: 'I never saw a thing.', loud: true },
      ],
      seen: 'Dob got the parcel all the way over the bridge, and put it down, and ran. Tamsin found it. It’s for the young Mender, for when they’ve dried their hands.',
    },
    {
      id: 'rail', day: 40, hours: [17.4, 19.4], where: 'on the west bridge', at: RAIL, when: (T) => T.low && T.here('dob') && T.here('fen') && T.here('tamsin'),
      cast: { fen: [0, 0], dob: [-7.6, 2.0] }, props: { parcel: [parcel, 'fen'], towel: [towel, null], net: [netPole, [-7.2, 0, 2.2], 0], splash: [splash, [0, -2.42, 1.9], 0] },
      play: [
        { hide: 'splash' }, { hide: 'net' }, { turn: 'fen', at: [0, 6] }, { turn: 'dob', at: [0, 0] }, { wait: 1.4 }, { say: 'fen', text: '“When they’ve dried their hands.”' }, { wait: 1.4 }, { say: 'fen', text: 'I threw you in. I threw you in my first YEAR.' }, { wait: 0.8 }, { hinge: true },
        { clip: 'fen', name: 'exchange', hold: 0.7 }, { put: 'parcel', at: [0.1, 1.15, 0.75], yaw: 20, t: 0.4 }, { put: 'parcel', at: [0, -1.5, 1.9], yaw: 70, t: 0.75 }, { show: 'splash' }, { sound: 'splash' }, { wait: 0.6 }, { hide: 'splash' }, { clip: 'fen', name: 'rubHands', hold: 3 }, { say: 'fen', text: 'There.' }, { wait: 0.6 }, { all: [{ go: 'fen', to: [9, -1.2] }, { put: 'parcel', at: [-5.1, -1.5, 2.6], yaw: 230, t: 6 }] },
        { show: 'net' }, { clip: 'dob', name: 'gather', hold: 1.6 }, { put: 'parcel', at: [-7.2, 1.0, 2.3], yaw: 280, t: 1.2 }, { put: 'parcel', in: 'dob', hand: 'B' }, { hide: 'net' }, { wait: 1 }, { say: 'dob', text: 'Hello again.' },
      ],
      hinge: {
        label: 'Ask Fen what’s in it', pos: 'fen',
        scene: [
          ['fen', 'I don’t know. It came in a box of somebody’s things. I’d gone to wash my hands, and they’d stopped. I never opened it. I know what it says.'],
          { choose: [
            ['It’s addressed to you. Read it.', [['fen', 'You read it. No. You hold the string. Don’t LOOK like anything.']], { parcel: 'open' }, { trust: { fen: 2, dob: 1 } }],
            ['Somebody’s kept it dry, all that time. Ask them to go on.', [['fen', 'Who’d keep a thing like this? …Who, them? With the hat? How long have they been standing there?']], { parcel: 'kept' }, { trust: { dob: 2, fen: 1 } }],
            ['Let it go, then.', [['fen', 'Yes. Right. That’s what I came for.']], { parcel: 'back' }],
          ] },
        ],
        then: (T) => ({
          open: [
            { put: 'parcel', in: 'fen', hand: 'B' }, { wait: 0.6 }, { sound: 'cloth' }, { hide: 'parcel' }, { put: 'towel', in: 'fen' }, { wait: 0.8 }, { say: 'fen', text: 'It’s a towel.' }, { wait: 1.6 }, { say: 'fen', text: '“You’d only just gone. I could have called.”' }, { wait: 0.5 }, { say: 'fen', text: '“You’d been up two nights, and I’d had ever such a long go.”' }, { wait: 0.8 }, { say: 'fen', text: '“Dry between the fingers.”' }, { wait: 2 },
            { clip: 'fen', name: 'cry', hold: 2.4 }, { say: 'fen', text: 'Between the FINGERS!' }, { wait: 0.8 }, { turn: 'fen', at: 'dob' }, { say: 'dob', text: 'IS IT YOURS, THEN?', loud: true }, { say: 'fen', text: 'YES.', loud: true },
          ],
          kept: [
            { put: 'parcel', in: 'fen', hand: 'B' }, { go: 'fen', to: [-6.4, -0.9], face: 'dob' }, { go: 'dob', to: [-7.5, -0.4], face: 'fen' }, { say: 'fen', text: 'I’m not ready for it. Will you hold on to it?' }, { say: 'dob', text: 'Till when?' }, { say: 'fen', text: 'Till I come.' }, { wait: 1 }, { clip: 'fen', name: 'exchange', hold: 1.4 }, { put: 'parcel', in: 'dob', hand: 'B' }, { say: 'dob', text: 'Then it’s expected.' }, { wait: 1.4 },
            { say: 'dob', text: 'You’ve put my name on it.' }, { say: 'fen', text: '“Care of.” It’s so they’ll know who’s got it.' },
          ],
        }[T.S.parcel] || null),
      },
      seen: (T) => ({ open: 'Fen’s parcel was a towel, with a note. I’m not going to write down what it said. It was mostly about drying your hands.', kept: 'Fen wasn’t ready for the parcel, so Dob’s keeping it. Dob has never had a cargo that somebody was coming for.' }[T.S.parcel] || 'Fen dropped the parcel off the bridge, and went home. A little way down Dob Farrow got out the net.'),
      missed: { state: { parcel: 'back' } },
    },
    {
      id: 'hands', day: 90, hours: [6.4, 8], at: (T) => (T.S?.parcel === 'open' ? 'mender' : [-61.2, 3.2]), when: (T) => !!T.S.parcel && T.here(T.S.parcel === 'open' ? 'fen' : 'dob') && (T.S.parcel === 'open' || T.low),
      cast: (T) => (T.S.parcel === 'open' ? { fen: [0.2, 0.5] } : T.S.parcel === 'kept' ? { dob: [0, 0], nettle: [1.9, 0.3] } : { dob: [0, 0], mina: [1.8, 0.3] }),
      props: (T) => (T.S.parcel === 'open' ? {} : { shop: [crateShop(T.S.parcel === 'kept'), [0.85, 0, 0.15], 0, { block: 0.4 }] }),
      play: (T) => ({
        open: [{ turn: 'fen', at: [4, 0] }, { clip: 'fen', name: 'rubHands', hold: 4 }, { wait: 1.4 }, { say: 'fen', text: 'Seven. Eight.' }, { wait: 1.2 }, { say: 'fen', text: 'Between the fingers. All right. I AM.' }, { wait: 1.4 }, { clip: 'fen', name: 'nod' }, { say: 'fen', text: 'Next!', loud: true }],
        kept: [{ turn: 'dob', at: 'nettle' }, { turn: 'nettle', at: 'dob' }, { clip: 'nettle', name: 'point', hold: 2 }, { say: 'nettle', text: 'What d’you want for that one?' }, { say: 'dob', text: 'It isn’t for sale.' }, { say: 'nettle', text: 'Who’d buy it?' }, { wait: 0.8 }, { clip: 'dob', name: 'heartfelt', hold: 3 }, { say: 'dob', text: 'It’s EXPECTED.' }],
        back: [{ turn: 'dob', at: 'mina' }, { turn: 'mina', at: 'dob' }, { say: 'mina', text: 'Is that the same one, dear?' }, { say: 'dob', text: 'That’s twice. That’s not a parcel. That’s a cat.' }, { wait: 1.6 }, { say: 'dob', text: 'It’s dry inside. I’ve kept it dry inside.' }],
      }[T.S.parcel] || []),
      seen: (T) => ({ open: 'Fen washed their hands this morning, with nobody else in the room. They came out drying between the fingers.', kept: 'The quay’s gone, and Dob has brought the shop up to the bridge. It’s one crate, and one parcel, and it isn’t for sale. It’s expected.', back: 'Dob has got the parcel back. They say it isn’t a parcel, it’s a cat.' }[T.S.parcel]),
    },
  ],
  end: (T) => ({ back: 'left', open: 'open', kept: 'kept' }[T.S.parcel] || null),
  ends: {
    left: { line: 'Dob Farrow sent something over the bridge, with a label on. It’s come back, the usual way.', epilogue: 'Dob Farrow had a parcel that wouldn’t stay delivered. It was still dry, at the end, on its hook, and nobody had opened it.' },
    lost: { line: 'There’s a parcel on a hook in the Low Water, and it isn’t going anywhere now.', epilogue: 'There was a parcel on a hook, in the Low Water, with a label on, quite dry. It was to be kept till called for.' },
    open: { line: 'Fen Dunmore has started washing their hands by themselves, with the door shut. It takes some time. They do between the fingers.', epilogue: 'There was a towel by the Mender’s door. It had been fifteen years in the post, and it was always damp.' },
    kept: { line: 'Dob Farrow has got a cargo that’s expected at the other end. They’ve told everybody.', epilogue: (T) => (T.here('dob') && T.here('fen') ? 'On the last night Dob Farrow brought a parcel up from the canal, on foot, all the way. Fen still wasn’t ready. They didn’t open it together.' : 'On a hook in a boat there was a parcel, dry, with two names on the label.') },
  },
  after: (T) => {
    const p = T.S.parcel; if (p === 'open') T.leave('towel', towelRail, 'mender', 0, { pos: [-0.9, -1.5] });
    if (!T.low || !p || p === 'open') return; if (T.G.day >= 80) return void T.leave('shop', crateShop(p === 'kept'), [-60.35, 3.35], Math.PI / 2, { block: 0.4 }); // (the grey has the quay by then)
    if (p === 'kept') T.leave('shelf', shelfParcel, [-81.75, -1.7, -6.8], 0.15); else T.leave('hook', hookParcel, [-81.35, -0.75, -6.62], 0);
  },
};
