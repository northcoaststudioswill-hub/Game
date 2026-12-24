/**
 * Nobody thank Marrow (Marrow, Mina, Dob). Marrow Tench wound the bridge up at nineteen, on being told that it was for a week, and has greased it ever
 * since. The Low Water would like to say thank you, and is planning it, badly, in whispers, which stop when Marrow comes in. Marrow has heard "going up",
 * and "before they notice", and has drawn the only conclusion there is. So Marrow goes and sits in front of the bridge, with a bar.
 *
 * S.how: 'loud' (all at once, with a banner) | 'told' (Marrow was warned) | 'lean' (nobody said a word)
 */
import { banner, bannerRolled, beamCushion, eelCover, lampDown, lockBar } from './props.js';

const LANE = [-71.4, -12.6], LOCK = [-60.2, 6.6], BEAM = [-57.7, 7.9]; // the balance beam of the upper gates runs out over the lockside here

export default {
  id: 'thanks', name: 'Nobody thank Marrow', who: ['marrow', 'mina', 'dob'],
  hint: [
    { from: 'bastien', day: [25, 49], line: 'Jory’s got a secret. It’s about Marrow. I’m not meant to say that there is one, so that’s gone well.', when: (T) => T.low },
    { from: 'nettle', day: [51, 69], line: 'Seventieth, by the lock, about six. Everybody’s coming. It’s a surprise. Marrow’s hated it already and they don’t know what it is.', of: 'night' },
  ],
  moments: [
    {
      id: 'whisper', day: 30, hours: [17, 19], where: 'on Wash Lane, over the canal', at: LANE, when: (T) => T.low && T.here('marrow') && T.here('mina') && T.here('dob'),
      cast: { mina: [0.45, -0.2], dob: [-0.45, 0.2], marrow: [5.2, 0.1] },
      play: [
        { turn: 'mina', at: 'dob' }, { turn: 'dob', at: 'mina' }, { all: [{ clip: 'dob', name: 'whisper', hold: 5 }, { go: 'marrow', to: [1.7, 0.1], face: [0, 0] }] }, { say: 'dob', text: 'It’s got to go up at night. Before Marrow notices.', low: true }, { say: 'mina', text: 'Shh.', low: true }, { wait: 0.5 }, { say: 'marrow', text: 'What’s going up?' },
        { all: [{ turn: 'dob', at: [-4, -3] }, { turn: 'mina', at: [0, 4] }] }, { wait: 1.2 }, { say: 'dob', text: 'Rope. The price of rope.' }, { say: 'marrow', text: 'There aren’t any prices.' }, { say: 'mina', text: 'It’s the damp, dear.' }, { wait: 1.2 }, { go: 'marrow', to: [6.5, 0.4], face: [30, 12] }, { say: 'marrow', text: 'Not again, it isn’t.' },
      ],
      seen: 'Dob and Mina are putting something up, at night, before Marrow notices. Marrow noticed. Marrow went off and looked at the bridge.',
    },
    {
      id: 'sail', day: 50, hours: [16, 17.4], where: 'by the lock, over the canal', at: LOCK, when: (T) => T.low && T.here('marrow') && T.here('mina') && T.here('dob'),
      cast: { dob: [-0.9, 0], mina: [0.9, 0], marrow: [-2.6, -4.2] }, props: { roll: [banner, [0, 0, 0.1], 0] },
      play: [
        { turn: 'dob', at: [0, 4] }, { turn: 'mina', at: [0, 4] }, { say: 'dob', text: 'Where do we put it?' }, { say: 'mina', text: 'In the lock. Nobody looks in the lock.' }, { wait: 0.5 }, { say: 'dob', text: 'Marrow looks in the lock. It’s all Marrow DOES.' }, { go: 'marrow', to: [-1.6, -1.7], face: [0, 0] },
        { say: 'marrow', text: 'What’s that?' }, { all: [{ turn: 'dob', at: 'marrow' }, { turn: 'mina', at: 'marrow' }] }, { wait: 0.8 }, { say: 'dob', text: 'Sail.' }, { say: 'marrow', text: 'You’ve got a pole.' }, { wait: 0.7 }, { say: 'dob', text: 'It’s for morale.' }, { wait: 0.8 }, { go: 'marrow', to: [3.0, -4.4] },
      ],
      seen: 'Dob and Mina were trying to hide forty feet of canvas from Marrow, at the lock. It had letters on. Dob said it was a sail.',
    },
    {
      id: 'night', day: 70, hours: [17.6, 19.4], where: 'by the upper gates of the lock, over the canal', at: BEAM, when: (T) => T.low && T.here('marrow') && T.here('mina') && T.here('dob'),
      cast: { marrow: [0.55, -0.1], dob: [-6.1, -1.5], mina: [-5.0, -2.0], nettle: [-6.9, -0.7], osric: [-7.6, -1.6] }, props: { bar: [lockBar, [0.95, 0, 0.35], 12], roll: [bannerRolled, [-5.6, 0, -1.2], 17], up: [banner, null], lamp: [lampDown, [0.95, 0, -0.65]], lamp2: [lampDown, [-5.1, 0, -1.0]] },
      play: (T) => [
        { turn: 'marrow', at: [6, -7] }, { clip: 'marrow', name: 'folded', hold: true }, { say: 'marrow', text: 'It’s stopping down. I’ve brought a flask.' }, { wait: 1 }, { say: 'dob', text: 'They’ve gone and sat in front of it.', low: true }, { say: 'mina', text: 'Then we’ll do it there, dear.', low: true }, { say: 'dob', text: 'With a BANNER? At MARROW?', low: true }, { wait: 0.6 },
        ...({ filed: [{ sound: 'bell' }, { say: 'marrow', text: 'Listen. That bell’s come right. Something’s up.' }], heard: [{ sound: 'bell' }, { say: 'marrow', text: 'That’s our bell. Flat as a plate. Good.' }], nicked: [{ sound: 'bell' }, { say: 'marrow', text: 'That bell’s got a wasp in it. Something’s up.' }] }[T.G.strands?.D?.s?.tone?.bell] || []),
        { hinge: true },
        { put: 'up', at: [-3.0, 0, -0.9], yaw: 60 }, { hide: 'roll' }, { all: [{ go: 'dob', to: [-1.9, -1.4], run: true, face: 'marrow' }, { go: 'mina', to: [-1.7, 0.1], face: 'marrow' }, { go: 'nettle', to: [-2.6, 0.3], face: 'marrow' }, { go: 'osric', to: [-2.7, -0.7], face: 'marrow' }] }, { say: 'dob', text: 'THANK YOU, MARROW!', loud: true },
        { all: [{ clip: 'dob', name: 'celebrate', hold: 3 }, { clip: 'mina', name: 'clap', hold: 3 }, { clip: 'nettle', name: 'clap', hold: 3 }, { clip: 'osric', name: 'celebrate', hold: 3 }, { turn: 'marrow', at: 'dob' }] }, { over: 'marrow' }, { wait: 2.6 }, { in: 'marrow' }, { sound: 'latch', at: 'home:marrow' }, { wait: 1.6 }, { say: 'dob', text: 'They’ve locked it. It hasn’t got a lock.' }, { say: 'mina', text: 'Was it the spelling?' },
      ],
      hinge: {
        label: 'Sit down by Marrow', pos: 'marrow',
        scene: [
          ['marrow', 'They’ve been whispering since the thirtieth. “It’s going up. Don’t tell Marrow.” I was told a week, last time. I’ll not be told a week twice.'],
          ['-', 'Behind the lamp-post several people are being quiet. One of them has a banner.'],
          { choose: [
            ['Go and tell them: no banner, no thank-yous. Just lean on something.', [['mina', 'Not one word? But it rhymes. …I see, dear. I believe we could lean.']], { how: 'lean' }, { trust: { marrow: 2, mina: 1, dob: 1 } }],
            ['They want to thank you, Marrow.', [['marrow', 'Thank me? What, out LOUD?', '“With a banner.”'], ['marrow', 'Oh, no. No, no. Is that crate empty?']], { how: 'told' }, { trust: { marrow: 2 } }],
            ['Pass the flask.', [['-', 'It’s soup.']], { how: 'loud' }],
          ] },
        ],
        then: (T) => ({
          lean: [
            { hide: 'roll' }, { go: 'dob', to: [-0.62, 0.55], face: [6, 1] }, { say: 'marrow', text: 'What do you want?' }, { say: 'dob', text: 'Nothing.' }, { clip: 'dob', name: 'leanWall', hold: true }, { all: [{ go: 'mina', to: [-0.62, 1.35], face: [6, 1] }, { go: 'nettle', to: [-0.7, -0.5], face: [6, -1] }, { go: 'osric', to: [-0.7, -1.3], face: [6, -1] }] },
            { all: [{ clip: 'mina', name: 'leanWall', hold: true }, { clip: 'nettle', name: 'leanWall', hold: true }, { clip: 'osric', name: 'leanWall', hold: true }] }, { wait: 2 }, { say: 'marrow', text: 'What are you doing?' }, { wait: 0.6 }, { say: 'mina', text: 'Leaning, dear.' }, { sound: 'creak' }, { wait: 2.6 }, { say: 'marrow', text: 'It’s light tonight.' }, { wait: 2.4 }, { say: 'marrow', text: '…Well, don’t stop.' },
          ],
          told: [
            { go: 'marrow', to: [0.05, -2.15], run: true, face: [-1, 1] }, { clip: 'marrow', name: 'crouch', hold: true }, { put: 'up', at: [-3.0, 0, -0.9], yaw: 60 }, { hide: 'roll' }, { all: [{ go: 'dob', to: [-1.9, -0.9], face: [0.55, -0.1] }, { go: 'mina', to: [-1.7, 0.1], face: [0.55, -0.1] }, { go: 'nettle', to: [-2.6, 0.3], face: [0.55, -0.1] }, { go: 'osric', to: [-2.8, -0.6], face: [0.55, -0.1] }] },
            { say: 'dob', text: 'THANK YOU, M— …There’s nobody here.', loud: true }, { wait: 1 }, { say: 'marrow', text: 'Get on with it, then.', low: true }, { wait: 1 }, { all: [{ turn: 'dob', at: [-0.9, -1.3] }, { turn: 'mina', at: [-0.9, -1.3] }] }, { say: 'dob', text: 'Did that crate just…' }, { say: 'mina', text: 'Carry on, dear. It’s listening.' }, { all: [{ clip: 'mina', name: 'clap', hold: 2.4 }, { clip: 'nettle', name: 'clap', hold: 2.4 }, { clip: 'dob', name: 'doff', hold: 2 }] },
          ],
        }[T.S.how] || null),
      },
      seen: (T) => ({ lean: 'Everybody in the Low Water came and leaned on Marrow’s beam, and nobody said why.', told: 'I told Marrow that they were going to be thanked. So they thanked a crate instead. It said, “Get on with it.”' }[T.S.how] || 'They thanked Marrow, with a banner. Marrow went indoors, and bolted a door that hasn’t got a bolt.'),
      missed: { state: { how: 'loud' } },
    },
    {
      id: 'after', day: 80, hours: [14.7, 15.8], at: (T) => (T.S?.how === 'loud' ? [-74.6, -5.6] : BEAM), when: (T) => T.low && !!T.S.how && T.here('marrow') && T.here(T.S.how === 'loud' ? 'mina' : 'dob'),
      cast: (T) => (T.S.how === 'loud' ? { marrow: [-0.5, 0.2], mina: [1.8, 0.8] } : { marrow: [0.55, 0.2], dob: [-5.2, -3.2] }),
      play: (T) => ({
        loud: [{ turn: 'marrow', at: [-0.4, -3] }, { clip: 'marrow', name: 'drape', hold: 3 }, { say: 'marrow', text: 'It’s good canvas. I’ll say that for it.' }, { go: 'mina', to: [0.7, 0.4], face: 'marrow' }, { say: 'mina', text: 'We meant it kindly, dear.' }, { wait: 0.8 }, { turn: 'marrow', at: 'mina' }, { say: 'marrow', text: 'So did they. It was only for a week.' }, { wait: 2 }, { clip: 'mina', name: 'nod' }],
        lean: [{ turn: 'marrow', at: [6, 0] }, { clip: 'marrow', name: 'push', hold: 3 }, { go: 'dob', to: [-0.62, 0.9], face: [6, 1] }, { clip: 'dob', name: 'leanWall', hold: true }, { say: 'marrow', text: 'You again.' }, { say: 'dob', text: 'Just passing.' }, { wait: 2 }, { say: 'marrow', text: '…I’m short of a hand, Thursdays.' }, { wait: 1 }, { say: 'dob', text: 'There. That didn’t hurt.' }, { say: 'marrow', text: 'It did.' }],
        told: [{ go: 'dob', to: [-0.6, -1.0], face: 'marrow' }, { turn: 'marrow', at: 'dob' }, { say: 'marrow', text: 'I don’t know who you were all shouting at, the other night.' }, { say: 'dob', text: 'A crate.' }, { wait: 1.2 }, { say: 'marrow', text: 'Well. It was very touched.' }, { wait: 0.8 }, { say: 'marrow', text: 'It’s twenty-two steps, tell Mina. Not nineteen. In the rhyme.' }],
      }[T.S.how] || []),
      seen: (T) => ({ loud: 'Marrow has put the banner to use. They said it was good canvas.', lean: 'Marrow Tench said “I’m short” to somebody. It was about Thursdays, but they said it.', told: 'Marrow doesn’t know who everybody was thanking, but says that it was very touched.' }[T.S.how]),
    },
  ],
  end: (T) => ({ loud: 'left', lean: 'lean', told: 'told' }[T.S.how] || (T.C.S.raised === 'yes' ? 'up' : null)),
  ends: {
    left: { line: 'They thanked Marrow Tench, all at once, with a banner. Marrow hasn’t come out.', epilogue: 'Marrow Tench was thanked once, by everybody, and never got over it. It made a very good cover for the eels.' },
    lean: { line: 'Nobody has thanked Marrow. They’ve all been very careful about it.', epilogue: 'Nobody ever did thank Marrow Tench. They leaned. By the end there was a dip worn in the beam, about sixty people wide.' },
    told: { line: 'The Low Water had a surprise for Marrow Tench, and gave it to a crate.', epilogue: 'Marrow heard every word of it, from behind a crate, in the dark. They tell people that they were checking the ropes.' },
    lost: { line: 'The Low Water had been planning a surprise. It’s been put off.', epilogue: 'There was a banner, rolled up, behind a lamp-post in the Low Water. They’d got as far as arguing about the spelling.' },
    up: { line: null, rare: 'the bridge went up again', epilogue: 'Over the canal there was a banner, rolled up, that said THANK YOU, MARROW. They’d been waiting for the seventieth.' },
  },
  after: (T) => {
    const { S } = T; if (!T.low) return;
    if (S.how === 'loud') T.leave('cover', eelCover, [-74.35, -5.75], 0);
    if (S.how === 'lean') { T.leave('cushion', beamCushion, [-57.72, 0.56, 8.3], 0); T.habit('dob', [16.2, 17.6], [-58.32, 8.8], { face: [-50, 8.8], clip: 'leanWall' }); }
    if (S.how === 'told') T.leave('hung', banner, [-59.5, 5.9], 0.9);
  },
};
