/**
 * A quarter tone. The bell on the Watch House was the last that Ione cast, and it's a quarter tone flat, and it's been flat every
 * morning and every evening for forty years. Three strokes of a file would true it, with a steady hand. Ione hasn't got one any more.
 * What nobody's noticed is that the Heartwell has been going flat, by itself, a little every day. By the fiftieth it's a quarter tone.
 *
 * S: bell 'filed' (true, and in tune with nothing) | 'heard' (never touched; the Heartwell has come down to it) | 'nicked' (the file slipped)
 */
import { dropped, littleBell, stool } from './props.js';

const PULL = [0.98, 1.0], WATCH = ['Watch House', 0, 0], TOP = ['Watch House', 2.5, 11.25, -1.2];
/** Three pulls of the bell, whether or not it's exactly six. */
const ring = (n = 2) => [{ clip: 'vesna', name: 'stBell', on: true, t: 1.75 * n }, { wait: 0.4 }, { do: (T) => T.G.sound.bell(n) }, { wait: 1.75 * n + 0.6 }];

/** Six o'clock. If it's nearly that, it's that; the bell rings itself (game.js). Late in the hour, Vesna is a little late. */
const six = { do: (T) => { const G = T.G; if (G.hour < 18 && G.hour > 16.4) G.hour = 17.998; else G.sound.bell(3); } };

export default {
  id: 'tone', name: 'A quarter tone', who: ['ione', 'vesna'],
  hint: [
    { from: 'brann', day: [6, 9], of: 'six', line: 'You want to watch Ione at six o’clock. When the bell goes. It’s like somebody treading on their foot, and then they say what a nice evening.' },
    { from: 'brann', day: [22, 29], of: 'file', line: 'Ione’s had my best file since Tuesday. Not for the shelves. They’re practising on a little bell, mornings, round your way, where they think I can’t hear.' },
    { from: 'brann', day: [40, 49], of: 'belfry', line: 'There’s stairs up to that bell, inside the Watch House. Ione’s asked me twice if they’re sound. The fiftieth, they’re thinking of. Before six. I said, “What for?” They said, “Dusting.”' },
  ],
  moments: [
    {
      id: 'six', day: 10, hours: [17.4, 18.6], where: 'under the bell, at the Watch House', at: WATCH, say: 'listening to a bell',
      cast: { vesna: { at: PULL, face: 180 }, ione: [-0.75, 2.5] }, props: {},
      play: [
        { wait: 1.2 }, { clip: 'vesna', name: 'stBell', on: true, t: 5 }, { wait: 0.4 }, six, { wait: 0.4 }, { clip: 'ione', name: 'fear', on: true, t: 1.2 }, { wait: 4.4 }, { look: 'vesna', at: 'ione' }, { say: 'vesna', text: 'There. Six. Clean as you like. …Something wrong with it?' },
        { say: 'ione', text: 'No. It’s a lovely pull.' }, { go: 'vesna', to: [3.4, 4.6], on: true }, { wait: 0.8 }, { look: 'ione', at: 'you' }, { say: 'ione', text: 'A quarter tone. Forty years. Twice a day.' },
      ],
      seen: 'Vesna rang six. Ione cast that bell, and it’s a quarter tone flat, and Ione stands under it and says nothing.',
    },
    {
      id: 'file', day: 30, hours: [9, 10.8], where: 'just along from Rookery Row', at: [13.0, 7.3], say: 'practising on a small bell',
      cast: { ione: { at: [-0.3, 0.75], sit: 0.46, clip: 'stWrist', face: [0.35, -0.1] }, vesna: { at: [-2.7, -0.7], maybe: true } }, props: { bell: [littleBell, [0.35, 0.05]], stool: [stool, [-0.3, 0.75]], file: [dropped] },
      play: [
        { say: 'ione', text: 'Three strokes. That’s all it wants. A child could do it.' }, { wait: 1.2 }, { sound: 'fParry', at: 'bell', gain: 0.25, rate: 1.3 }, { stop: 'ione' }, { put: 'file', at: [-0.95, 0.35] }, { sound: 'fClang', at: 'file', gain: 0.35, wait: 0.7 },
        { go: 'vesna', to: [-1.35, -0.05], face: 'file' }, { clip: 'vesna', name: 'gather', t: 1.2 }, { hide: 'file' }, { say: 'vesna', text: 'You dropped this.' }, { say: 'ione', text: 'I put it down.', if: (T) => !!T.C.c('vesna')?.doing?.strand }, { say: 'vesna', text: 'On my foot.' }, { wait: 0.8 }, { say: 'vesna', text: 'Cold morning. Everybody’s hands are bad.' },
      ],
      seen: 'Ione’s practising with a file, on a small bell. It wants three strokes. They dropped it on Vesna’s foot.',
    },
    {
      id: 'belfry', day: 50, hours: [16.8, 18.1], where: 'up with the bell, on the Watch House', at: TOP, near: 26, max: 150, say: 'up with the bell', arrive: 'You look out over the roofs for a while. When you look round, Ione’s there, on a stool, holding a file.',
      cast: { ione: { at: [0.1, 0, 1.18], sit: 0.42, clip: 'stWrist', face: 180 }, vesna: { at: [-1.52, -11.25, 2.2], face: 180, maybe: true } }, props: { stool: [stool, [0.1, 0, 1.18]], file: [dropped] },
      play: [
        { say: 'ione', text: 'Three strokes. Three.' }, { say: 'vesna', text: 'Ione’s up there with the bell. I haven’t seen them. There’d be a form.', if: (T) => T.G.player.pos.y < 6 }, { look: 'vesna', at: 'you', on: true }, { until: (T) => T.G.player.pos.y > 9 && T.near('ilse', TOP, 7), max: 32 }, { until: (T) => T.G.player.pos.y < 9, max: 40 }, // (it's a climb, and then there's a view)
        { stop: 'ione' }, { sound: 'fClang', at: 'ione', gain: 0.8 }, { put: 'file', at: [0.5, 0.02, 1.35] }, { do: (T) => { T.S.bell = 'nicked'; tune(T); } }, { say: 'ione', text: 'No. No, no, no.' }, { wait: 1 }, six, { wait: 5 }, { say: 'ione', text: '…It’s got a buzz on it.' },
      ],
      hinge: {
        from: 3, to: 4, wait: 45, label: 'Sit down by Ione', pos: 'ione', r: 2.6,
        scene: [
          ['ione', 'Mind the rail. I put that in. …Three strokes would do it. I’ve been up here since four, holding my own wrist.', '…'],
          ['ione', 'It goes at six, right in your ear. I’d like it to be right the once, while there’s somebody to ring it.'],
          { choose: [
            ['I’ll hold the wrist. You hold the file.', [['-', 'You do it between you. Three strokes. It’s a very small noise, for forty years.']], { bell: 'filed' }, { trust: { ione: 2 } }],
            ['It’s nearly six. Hear it once more first.', [['ione', 'From HERE? …Go on, then. Fingers in your ears. No. Don’t.']], { bell: 'heard' }, { trust: { ione: 2, vesna: 1 } }],
            ['Give me the file.', [['ione', 'No. If it’s going to be wrong it’s going to be me that’s wrong.']], { bell: 'nicked' }],
          ] },
        ],
        then: (T) => (T.S.bell === 'nicked' ? [{ stop: 'ione' }, { sound: 'fClang', at: 'ione', gain: 0.8 }, { put: 'file', at: [0.5, 0.02, 1.35] }, { do: tune }, { say: 'ione', text: 'No. No, no, no.' }, { wait: 0.6 }, six, { wait: 5 }, { say: 'ione', text: '…It’s got a buzz on it.' }] : [
          { do: tune }, { stop: 'ione' }, { wait: 1.6 }, six, { clip: 'ione', name: 'listen', on: true, t: 5 }, { wait: 5.2 },
          ...(T.S.bell === 'filed' ? [{ say: 'ione', text: 'That’s it. That’s a D. That’s the first time I’ve ever …' }, { wait: 1.2 }, { say: 'ione', text: 'What’s the matter with it?' }, { wait: 1.6 }, { say: 'ione', text: 'It’s the only one.' }]
            : [{ say: 'ione', text: '…That isn’t flat.' }, { wait: 1.4 }, { say: 'ione', text: 'It’s the same as her. Listen. She’s come down to it.' }, { wait: 0.8 }, { say: 'ione', text: 'The whole Heartwell’s come down to it.' }, { wait: 1 }, { clip: 'ione', name: 'laugh', on: true, t: 2.4 }, { say: 'ione', text: 'It never was flat. It was early.' }]),
        ]),
      },
      seen: (T) => ({ filed: 'I held Ione’s wrist, and we filed the bell true. It’s a perfect D. The Heartwell isn’t, any more.', heard: 'Ione never filed the bell. The Heartwell had come down a quarter tone to meet it. “It never was flat,” said Ione. “It was early.”' }[T.S.bell] || 'Ione went up to file the bell, and the file slipped. It’s got a buzz on it now.'),
      saw: { state: (T) => ({ bell: T.S.bell || 'nicked' }) }, missed: { state: (T) => ({ bell: T.S.bell || 'nicked' }) },
    },
    {
      id: 'dusk', day: 60, hours: [17.6, 18.6], where: 'under the bell, at the Watch House', at: WATCH, say: 'ringing the bell',
      cast: { vesna: { at: PULL, face: 180 }, ione: [-0.7, 2.3] }, props: {},
      play: (T) => [
        { wait: 1 }, { clip: 'vesna', name: 'stBell', on: true, t: 5 }, { wait: 0.4 }, six, { wait: 5.2 }, { look: 'vesna', at: 'ione' },
        ...(T.S.bell === 'heard' ? [{ clip: 'ione', name: 'nod', on: true }, { say: 'vesna', text: 'You’re smiling.' }, { say: 'ione', text: 'Am I? Do it again.' }, { say: 'vesna', text: 'It’s gone six. There’ll be a by-law.' }, { wait: 0.8 }, { look: 'vesna', at: 0 }, ...ring(1), { clip: 'ione', name: 'clap', on: true, t: 2.4 }, { wait: 2 }]
          : T.S.bell === 'filed' ? [{ say: 'vesna', text: 'It sounds different. It sounds as if it’s by itself.' }, { say: 'ione', text: 'It’s right.' }, { say: 'vesna', text: 'I know. Poor thing.' }]
            : [{ over: 'ione', name: 'folded' }, { say: 'vesna', text: 'It’s got a buzz on the end. Like a bee. I’ve reported it.' }, { say: 'ione', text: 'Who to?' }, { say: 'vesna', text: '…I was going to say, to you.' }]),
      ],
      seen: (T) => ({ heard: 'Vesna rang six. Ione asked for it again, and got it, against the by-laws.', filed: 'The bell’s right now. Vesna says it sounds as if it’s by itself.' }[T.S.bell] || 'The bell’s got a buzz on the end, like a bee. Vesna reported it to Ione.'),
    },
  ],
  end: (T) => ({ filed: 'filed', heard: 'heard' }[T.S.bell] || 'left'),
  ends: {
    left: { line: 'The bell’s got a buzz on the end of it. Ione goes in, at six, and shuts the door.', epilogue: 'The bell on the Watch House had a buzz on the end of it, like a bee. Ione Gearing never said whose fault it was.' },
    filed: { line: 'Ione’s bell is true at last. You can tell, because nothing else is.', epilogue: 'Ione Gearing’s bell was dead right, twice a day, all by itself.' },
    heard: { line: 'Twice a day the bell and the Heartwell say the same thing. Ione puts down whatever they’re doing, to hear it.', epilogue: 'It turned out that Ione Gearing’s bell had never been flat. It was early.' },
  },
  lost: { line: 'Six o’clock went by this morning. Nobody had the heart to say whether it was flat.', epilogue: 'The bell on the Watch House was a quarter tone flat, to the end. It was the only one who’d known to mind.' },
  after: tune,
};
/** How the bell sounds from here on (audio.js bell). */
function tune(T) { const S = T.G.sound; if (S) S.bellTune = { filed: { rate: 1.0293 }, nicked: { rate: 1, buzz: 1 } }[T.S.bell] || null; }
