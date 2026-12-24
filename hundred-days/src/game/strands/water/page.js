/**
 * The blank page (Hollis, Ulric). Hollis has asked the Records for one line: when they were first wound, and that somebody was there. Ulric keeps the
 * register. The line is there. There is nothing on it. Ulric can't tell a lie, and can't tell Hollis; so everything Ulric says about it is exactly true.
 *
 * S.line: 'copied' (a certified copy of nothing) | 'forged' | 'told' | 'present'
 */
import { certified, easelPage, inkLamp, registerOpen, table } from './props.js';

const AT = 'records'; // the steps of the Hall: they face south-east, on to the plaza
const D = Math.SQRT1_2, out = (a, b = 0) => [a * D - b * D, a * D + b * D]; // a metres out from the door, b along the front, in the world

export default {
  id: 'page', name: 'The blank page', who: ['hollis', 'ulric'],
  hint: [
    { from: 'dmitri', day: [2, 5], line: 'Hollis is off to the Records on the sixth, to ask for their own page. I said, what’s on it? They said, me. I said, then you’ve read it.' },
    { from: 'vesna', day: [22, 29], line: 'There’s a light at the Records, after hours. It’s only Ulric, on the steps, with a big book and a pen. I’ve been round three times. They haven’t written anything.' },
  ],
  moments: [
    {
      id: 'form', day: 6, hours: [10, 12], where: 'on the steps of the Hall of Records', at: AT,
      cast: { ulric: out(-0.1, -1.15), hollis: out(1.35, -0.95) },
      play: [
        { turn: 'hollis', at: 'ulric' }, { turn: 'ulric', at: 'hollis' }, { clip: 'hollis', name: 'talk', hold: 4 }, { say: 'hollis', text: 'One line, Ulric! That I was wound, and somebody was there. I only want a copy.' }, { say: 'ulric', text: 'There is a form.' },
        { clip: 'hollis', name: 'exchange', hold: 1.8 }, { say: 'hollis', text: 'I’ve done the form.' }, { clip: 'ulric', name: 'read', hold: 3 }, { wait: 1.2 }, { say: 'ulric', text: 'You’ve filled in “Purpose” with a sonnet.' }, { say: 'hollis', text: 'It’s a small box.' }, { wait: 0.8 }, { say: 'ulric', text: 'I’ll see what there is.' }, { clip: 'ulric', name: 'nod' },
      ],
      seen: 'Hollis asked the Records for a copy of one line: that they were wound, and that somebody was there. Ulric said there was a form.',
    },
    {
      id: 'ruled', day: 10, hours: [14.5, 16.5], where: 'on the steps of the Hall of Records', at: AT,
      cast: { ulric: out(-0.1, -1.15), hollis: out(1.35, -0.95) },
      play: [
        { turn: 'hollis', at: 'ulric' }, { turn: 'ulric', at: 'hollis' }, { clip: 'ulric', name: 'behind', hold: true }, { say: 'hollis', text: 'Well? Is it there? Is there a line?' }, { say: 'ulric', text: 'There is a line.' }, { say: 'hollis', text: 'What’s it like?' }, { wait: 0.9 }, { say: 'ulric', text: 'It’s extremely well ruled.' },
        { say: 'hollis', text: 'You’re not telling me something.' }, { wait: 0.9 }, { say: 'ulric', text: 'I’m telling you everything that’s written on it.' }, { clip: 'hollis', name: 'celebrate', hold: 1.8 }, { say: 'hollis', text: 'Splendid! Then I’ll wait for the rest.' }, { go: 'hollis', to: out(6, 3) }, { clip: 'ulric', name: 'chin', hold: 3.4 },
      ],
      seen: 'Hollis asked what was on the line. Ulric said that it was extremely well ruled, and looked as if they had toothache.',
    },
    {
      id: 'ink', day: 30, hours: [20, 21.3], where: 'on the steps of the Hall of Records', at: AT,
      cast: { ulric: out(-0.1, -1.15) }, props: { table: [table, out(0.65, -1.15), 45, { block: 0.55 }], book: [registerOpen, [out(0.65, -1.15)[0], 0.74, out(0.65, -1.15)[1]], 225], lamp: [inkLamp, [out(0.6, -1.57)[0], 0.74, out(0.6, -1.57)[1]], 0] },
      play: [
        { turn: 'ulric', at: out(3, -1.15) }, { clip: 'ulric', name: 'accounts', hold: true }, { say: 'ulric', text: '“Hollis Quarry. Wound…”' }, { wait: 1.8 }, { say: 'ulric', text: 'Well, yes. Evidently.' }, { wait: 1.4 },
        { say: 'ulric', text: 'Twenty-two years. I have never written down a thing that I didn’t know.' }, { hinge: true }, { say: 'ulric', text: '“I certify that this is a true copy.” …It is. It’s perfectly true.' }, { sound: 'uiWood' }, { wait: 1 },
      ],
      hinge: {
        label: 'Look over Ulric’s shoulder', pos: 'ulric',
        scene: (T) => [
          ['-', 'It’s the register of first windings. Everybody’s in it: the day, the weather, who held the lamp. Hollis Quarry has a name, and a line. The line is empty.'],
          ['ulric', 'Somebody forgot. That’s all. One could look at the next name down and never notice. I have told them how well it’s ruled.'],
          { choose: [
            ['Write something. They’d never know.', [['ulric', 'I should know. …I’ve a good plain hand. It’s never been asked to do this.']], { line: 'forged' }, { trust: { ulric: 1 } }],
            ['Tell them that it’s empty.', [['ulric', 'Out loud? With them there? …Yes. I see that they’d have to be.']], { line: 'told' }, { trust: { ulric: 1, hollis: 1 } }],
            ...(T.knows('page.copy') ? [['Put today’s date.', [['ulric', 'But they weren’t wound today. They were only here. They came at ten, and they were insufferable. …Oh. Oh, I see. I could swear to that.']], { line: 'present' }, { trust: { ulric: 2, hollis: 1 } }]] : []),
          ] },
        ],
        then: (T) => (T.S.line === 'copied' ? null : [{ clip: 'ulric', name: 'accounts', hold: 4 }, { sound: 'paper' }, ...(T.S.line === 'forged' ? [{ clip: 'ulric', name: 'blowHands', hold: 3 }] : [{ clip: 'ulric', name: 'nod' }])]),
      },
      seen: (T) => ({ forged: 'Hollis’s line in the register was empty. I told Ulric to write something, and Ulric did.', told: 'Hollis’s line in the register is empty. Ulric’s going to tell them so.', present: 'Hollis’s line in the register was empty. So we put today’s date.' }[T.S.line] || 'Ulric was sitting on the steps at night with the register open, not writing anything. It took some time.'),
      missed: { state: { line: 'copied' } },
    },
    {
      id: 'copy', day: 40, hours: [18.2, 20.2], where: 'on the steps of the Hall of Records', at: AT,
      cast: (T) => (T.S.line === 'copied' ? { hollis: out(1.7, -0.9), ulric: out(-0.3, -1.6) } : { ulric: out(-0.1, -1.15), hollis: out(1.35, -0.95) }),
      play: (T) => ({
        copied: [
          { turn: 'ulric', at: 'hollis' }, { clip: 'ulric', name: 'behind', hold: true }, { turn: 'hollis', at: out(6, 1.1) }, { clip: 'hollis', name: 'readLetter', hold: true }, { say: 'hollis', text: '“I certify that this is a true copy.”' }, { wait: 1.6 }, { say: 'hollis', text: 'It’s blank on the back as well.' }, { wait: 2 },
          { say: 'hollis', text: 'They did say it was well ruled.' }, { wait: 0.6 }, { go: 'hollis', to: out(7, 2.5) }, { say: 'ulric', text: 'I might have said something.', low: true },
        ],
        forged: [
          { turn: 'ulric', at: 'hollis' }, { clip: 'ulric', name: 'behind', hold: true }, { turn: 'hollis', at: 'ulric' }, { clip: 'hollis', name: 'readLetter', hold: 5 }, { say: 'hollis', text: '“A Tuesday. Wet. Looked surprised.”' }, { wait: 1.6 }, { say: 'hollis', text: 'Ulric. The ink’s wet.' }, { wait: 1 },
          { say: 'ulric', text: 'It was a wet Tuesday.' }, { wait: 2.2 }, { clip: 'hollis', name: 'heartfelt', hold: 3 }, { say: 'hollis', text: 'Yes. So it was. I remember it perfectly.' }, { clip: 'ulric', name: 'nod' },
        ],
        told: [
          { turn: 'ulric', at: 'hollis' }, { turn: 'hollis', at: 'ulric' }, { say: 'ulric', text: 'There’s nothing on it. There never was. I’m so sorry.' }, { wait: 1 }, { say: 'hollis', text: 'Nothing at all?' }, { say: 'ulric', text: 'It’s very well ruled.' }, { wait: 1.4 }, { clip: 'hollis', name: 'readLetter', hold: 3.4 },
          { say: 'hollis', text: 'A clean page. With my name at the top.' }, { wait: 0.8 }, { clip: 'hollis', name: 'celebrate', hold: 2 }, { say: 'hollis', text: 'Ulric, do you know what people would GIVE?', loud: true },
        ],
        present: [
          { turn: 'ulric', at: 'hollis' }, { turn: 'hollis', at: 'ulric' }, { clip: 'ulric', name: 'readAloud', hold: 9 }, { say: 'ulric', text: '“Hollis Quarry. Day thirty. Present.”' }, { say: 'hollis', text: 'What’s this?' }, { say: 'ulric', text: 'A register. One takes it. “Day thirty-one. Present. Talking.” There are ten of them.' }, { wait: 1.6 },
          { clip: 'hollis', name: 'heartfelt', hold: 3 }, { say: 'hollis', text: '…Yes. That was me. I was there.' }, { wait: 0.8 }, { say: 'ulric', text: 'I know. I looked up.' },
        ],
      }[T.S.line] || []),
      seen: (T) => ({ forged: 'The register says that Hollis was wound on a wet Tuesday, and looked surprised. The ink wasn’t dry. Hollis said they remembered it perfectly.', told: 'Ulric told Hollis there was nothing on the page. Hollis looked at it for a bit, and then asked for a pen.', present: 'Ulric has been taking the register every morning. There’s one name in it. Hollis was there.' }[T.S.line] || 'Hollis has had an answer from the Records. It’s a true copy of an empty line. It’s been stamped.'),
    },
    {
      id: 'last', day: 90, hours: [8, 10], where: 'on the steps of the Hall of Records', at: AT,
      cast: { ulric: out(-0.1, -1.15), hollis: out(1.35, -0.95) },
      play: (T) => [{ turn: 'ulric', at: 'hollis' }, { turn: 'hollis', at: 'ulric' }, ...({
        copied: [{ clip: 'hollis', name: 'readAloud', hold: 4 }, { say: 'hollis', text: 'I’ve put it at the back. After the index.' }, { wait: 1 }, { say: 'ulric', text: 'I ought to have said something.' }, { say: 'hollis', text: 'You did. You stamped it.' }, { wait: 1.4 }, { clip: 'ulric', name: 'nod' }],
        forged: [{ say: 'ulric', text: 'Hollis. About that Tuesday.' }, { say: 'hollis', text: 'Don’t you dare.' }, { wait: 1.8 }, { say: 'hollis', text: 'It’s the best thing you’ve ever written.' }, { say: 'ulric', text: 'It’s the only thing.' }, { clip: 'hollis', name: 'laugh', hold: 2.4 }],
        told: [{ clip: 'hollis', name: 'readAloud', hold: 5 }, { say: 'hollis', text: '“Nobody wrote this down.” That’s how it starts. Is it any good?' }, { wait: 1.2 }, { say: 'ulric', text: 'It’s accurate.' }, { wait: 0.6 }, { say: 'hollis', text: 'From you, that’s a sonnet.' }, { clip: 'ulric', name: 'nod' }],
        present: [{ clip: 'ulric', name: 'accounts', hold: 9 }, { say: 'ulric', text: 'Hollis Quarry?' }, { say: 'hollis', text: 'Here!', loud: true }, { say: 'ulric', text: '…Present.' }, { say: 'hollis', text: 'You needn’t call it out. I’m the only one on it.' }, { wait: 0.6 }, { say: 'ulric', text: 'That’s why I like to be careful.' }],
      }[T.S.line] || [])],
      seen: (T) => ({ forged: 'Ulric tried to own up about the Tuesday. Hollis wouldn’t have it.', told: 'Hollis has filled in the empty page, and both the margins. Ulric says that it’s accurate.', present: 'Ulric called the register, and Hollis said “Here!” It’s every morning, now.' }[T.S.line] || 'Hollis has bound the empty page into the back of the book, after the index.'),
    },
  ],
  end: (T) => ({ copied: 'left' }[T.S.line] || T.S.line || 'left'),
  ends: {
    left: { line: 'Hollis has had their page from the Records. It’s a true copy of nothing at all, and it’s been stamped to say so.', epilogue: 'At the back of the Book of First Memories, after the index, there was one empty page, with a stamp on it to show that it was correct.' },
    forged: { line: 'It’s down in the register that Hollis Quarry was wound on a wet Tuesday, and looked surprised. It took two days to dry.', epilogue: 'There’s one line in the register that Ulric Voss made up. Hollis knew. Neither of them ever said so.' },
    told: { line: 'Hollis asked for their page, and was given an empty one with their name at the top, and hasn’t stopped since.', epilogue: 'Hollis Quarry’s own first memory took up one page and both margins. It began, “Nobody wrote this down.”' },
    lost: { line: 'There’s nobody to argue with at the Hall of Records this morning.', epilogue: 'Hollis Quarry’s line in the register had been ruled again, very straight, by whoever was left to do it.' },
    present: { line: 'Ulric Voss is taking a register every morning. There’s one name on it.', epilogue: 'The last entry in Ulric’s register is for the hundredth day. “Hollis Quarry. Present. Talking.”' },
  },
  after: (T) => { const L = T.S.line; if (!L || T.G.day <= 40) return; T.leave('page', L === 'copied' ? certified : easelPage(L, T.G.day), 'records', Math.PI / 4 - 0.25, { pos: out(-0.5, 2.3), block: 0.3 }); },
};
