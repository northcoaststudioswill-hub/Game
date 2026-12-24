/**
 * The window. The scribbled-out line on Bastien's list is "say sorry to Mum for the window". They kicked a ball through it, and said it was a
 * pigeon. She never said a word. She tacked a card over the hole, and she wrote something on the outside of it, where you'd only see it if
 * you'd come up a ladder to mend the glass. Then she stopped. Nobody's been up.
 *
 * It says: TOOK YOU LONG ENOUGH. MIND THE EDGES.   (She was right about both.)
 *
 * S: window 'mended' | 'post' | 'card' | 'broken'
 */
import { card, cardLoose, cardTurned, ladder, pane, paneIn, paneLean, paneNeat, shards } from './props.js';

const COURT = ['Clockmaker Court', 0, 0], SILL = [2.75, 4.85, 0.07], LAMP = [-15.1, -4.02], KERB = [-13.95, -3.7];
/** The fourth lamp, and everything round it. */
const HERE = LAMP, off = (p) => [p[0] - LAMP[0], p[1] - LAMP[1]], K = off(KERB), smash = (id) => [{ sound: 'fCrack', at: id, gain: 1.2 }, { sound: 'fCrumble', at: id, gain: 0.7 }];
const glass = { over: 'stPane', hand: 'B', lift: [0, 0.62, 0.4] };
/** Up the ladder, hand over hand, as far as the sill. */
const TOP = 3.15, climb = (who) => {
  let h = 0, run = null;
  return { until: (T, r) => {
    const c = r.c(who); if (!c || !r.has(who)) return true;
    if (run !== r) { run = r; h = 0; if (!r.up.has(c)) r.up.set(c, [c.env.floor, c.env.ground]); const n = { x: 0, y: 1, z: 0 }; c.env.floor = () => h; c.env.ground = () => ({ y: h, n: T.G.world.ground(0, 0).n || n }); c.body.overlay(null, 0.1); c.body.play('ladder', { fade: 0.25 }); }
    h = Math.min(TOP, h + r.dt * 1.15); const z = 1.53 - (h + 1.2) * 0.2276, p = r.X.offset(r.B, [2.75, h, z]); c.body.pos.copy(p); c.body.yaw = r.B.yaw + Math.PI;
    if (h < TOP) return false; c.body.play('stRung', { fade: 0.35 }); r.cast.get(who).clip = 'stRung'; return true;
  }, max: 8 };
};
const read = (T) => T.knows('window=mended') || T.knows('window=post');

export default {
  id: 'window', name: 'The window', who: ['bastien', 'tamsin'],
  hint: [
    { from: 'odile', day: [10, 13], of: 'one', line: 'Sold the Rook child a pane of glass. It’s to be fetched on the fourteenth, about nine. I said, “Will you walk?” They said, “Of course I’ll walk.” They were running.' },
    { from: 'odile', day: [15, 21], of: 'two', line: 'Another pane. The twenty-second, after dinner. I’ve wrapped it. I don’t know why. It’ll only be easier to sweep.' },
    { from: 'perrin', day: [40, 49], of: 'three', line: 'My last pane of glass, friend! There isn’t another in the city! I’ve let it go to Bastien, for the fiftieth. Don’t look at me like that. I’ve told them. I’ve told the glass.' },
  ],
  moments: [
    {
      id: 'one', day: 14, hours: [9, 11], where: 'the lamp by Clockmaker Court', at: HERE, say: 'carrying something',
      cast: { bastien: [7.5, 5.5], tamsin: [6.2, 6.8] }, props: { pane: [pane, 'bastien', glass], bits: [shards] },
      play: [
        { say: 'bastien', text: 'Mind out! It’s only glass!', loud: true, on: true }, { go: 'tamsin', to: [2.9, 2.2], on: true, face: 'bastien' }, { go: 'bastien', to: K, run: true, over: 'stPane' }, { over: 'bastien', name: null }, { clip: 'bastien', name: 'stumble', on: true }, { wait: 0.25 }, { put: 'bits', at: [K[0] - 0.55, K[1] - 0.7] }, { hide: 'pane' }, ...smash('bits'), { wait: 1.5 },
        { say: 'tamsin', text: 'That’s one.' }, { say: 'bastien', text: 'It was the kerb!' }, { say: 'tamsin', text: 'It’s always been there.' }, { say: 'bastien', text: 'Well, it should have SAID.' },
      ],
      seen: 'Bastien ran across the plaza with a pane of glass, as far as the kerb by the fourth lamp.',
    },
    {
      id: 'two', day: 22, hours: [15, 17], where: 'the lamp by Clockmaker Court', at: HERE, say: 'carrying something',
      cast: { bastien: [5.2, 3.6], tamsin: [3.6, 2.7] }, props: { pane: [pane, 'bastien', glass], bits: [shards] },
      play: [
        { say: 'tamsin', text: 'Glass! Mind the glass! Thank you!', loud: true, on: true }, { go: 'tamsin', to: [K[0] - 0.6, K[1] + 0.9], slow: 0.7, on: true, face: 'bastien' }, { go: 'bastien', to: [K[0] + 0.55, K[1] + 0.35], slow: 0.55, face: [K[0] - 1, K[1] - 1] }, { look: 'bastien', at: K, eyes: true }, { look: 'tamsin', at: K, eyes: true }, { wait: 1 }, { say: 'tamsin', text: 'Foot. Other foot.' }, { go: 'bastien', to: [K[0] - 0.35, K[1] - 0.45], slow: 0.45, face: 'tamsin' }, { wait: 0.4 }, { say: 'tamsin', text: 'That’s the kerb done.' },
        { put: 'pane', at: [K[0] - 0.9, K[1] - 0.95], yaw: 20 }, { clip: 'bastien', name: 'celebrate', on: true, t: 1.6 }, { say: 'bastien', text: 'WE DID THE —', on: true }, { wait: 0.7 }, { put: 'bits', at: [K[0] - 0.95, K[1] - 0.95] }, { hide: 'pane' }, ...smash('bits'), { wait: 1.8 }, { say: 'tamsin', text: 'That’s two.' }, { wait: 0.6 }, { look: 'tamsin', at: ['Clockmaker Court', ...SILL] }, { say: 'tamsin', text: 'What does that card say?' }, { say: 'bastien', text: 'It’s the maker’s name. I don’t look at it.' },
      ],
      seen: 'Bastien and Tamsin got the second pane over the kerb. Then Bastien put their arms up. There’s writing on the card in the window.',
    },
    {
      id: 'three', day: 50, hours: [13.5, 16], where: 'the lamp by Clockmaker Court', at: HERE, max: 170, say: 'sitting on the kerb',
      cast: { bastien: { at: [K[0] + 0.75, K[1] + 0.55], sit: 0.16, clip: 'sit', over: 'chin', face: 60 }, tamsin: [K[0] + 0.2, K[1] + 2.1] }, props: { pane: [pane, null, glass], lean: [paneLean, [0.4, 0.05], 82], bits: [shards] },
      play: [
        { over: 'tamsin', name: 'folded' }, { say: 'tamsin', text: 'I’ll take one end.' }, { say: 'bastien', text: 'It’s MY window. It was me that did it.' }, { wait: 0.5 }, { say: 'tamsin', text: 'It won’t walk.' }, { wait: 2 },
        { put: 'lean', at: [0.95, 0.1], yaw: 100, t: 0.7 }, { put: 'bits', at: [0.95, 0.2] }, { hide: 'lean' }, ...smash('bits'), { stop: 'bastien' }, { wait: 1.2 }, { say: 'tamsin', text: 'That’s three.' }, { say: 'bastien', text: 'I didn’t even DO anything.' }, { go: 'bastien', to: [5.5, -2.5] },
      ],
      hinge: {
        from: 5, label: 'Sit down on the kerb', pos: 'bastien',
        done: (T) => { const P = T.G.still?.people; if (P && !P.S.told.bastien) P.S.told.bastien = T.G.day; }, // with a window to see to, nobody goes and stands at the last lamp (still/people.js)
        scene: (T) => [
          ['bastien', 'I kicked a ball through it. I said it was a pigeon. She never told me off. She just put a card in the hole. And then she stopped, and I’d never said sorry. …It’s the last bit of glass there is.'],
          { choose: [
            ['You carry it. We’ll go in front.', [['tamsin', 'I’ll do the kerb. You do the lamp-post.']], { window: 'mended' }, { trust: { bastien: 2, tamsin: 2 } }],
            ['I’ll take it. I never drop anything.', [['bastien', 'No. You don’t, do you? …All right.']], { window: 'post' }, { trust: { bastien: 1 } }],
            ...(read(T) ? [['Leave the glass. Go up and read the card.', [['bastien', 'It’s only the maker’s name.', '…'], ['bastien', '…Isn’t it?']], { window: 'card' }, { trust: { bastien: 3, tamsin: 1 } }]] : []),
          ] },
        ],
        then: (T) => (T.S.window === 'mended' ? [
          { stop: 'bastien' }, { go: 'bastien', to: [1.05, 0.35], face: 'lean' }, { hide: 'lean' }, { put: 'pane', in: 'bastien' }, { go: 'tamsin', to: [K[0] - 0.7, K[1] - 0.5], face: 'bastien' }, { say: 'tamsin', text: 'Kerb.' }, { go: 'bastien', to: [K[0] - 0.1, K[1] - 1.0], slow: 0.5, face: 180 }, { say: 'tamsin', text: 'Arms DOWN.' }, [{ go: 'tamsin', to: [0.1, -3.4], slow: 0.75 }, { go: 'bastien', to: [0.9, -2.7], slow: 0.6 }], { say: 'bastien', text: 'I’m not even breathing.' },
        ] : T.S.window === 'post' ? [
          { hide: 'lean' }, { put: 'pane', in: 'ilse' }, { stop: 'bastien' }, { until: (T) => T.near('ilse', ['Clockmaker Court', 2.4, 1.3], 2.4), max: 40 }, { put: 'pane', at: [0.55, -4.9], yaw: 65 }, { go: 'bastien', to: [1.9, -3.2], face: 'pane' }, { say: 'bastien', text: 'You didn’t even look at your feet.' },
        ] : [{ stop: 'bastien' }, { go: 'bastien', to: [K[0] + 0.3, K[1] - 0.6], face: 180 }, { say: 'bastien', text: 'She’d have to have gone up a ladder.' }, { say: 'tamsin', text: 'My mum had a ladder.' }]),
      },
      seen: (T) => ({ mended: 'Bastien carried the last pane. Tamsin did the kerb, and I did the lamp-post.', post: 'I carried the last pane to Clockmaker Court for Bastien. It’s in one piece.', card: 'I told Bastien to leave the glass, and go up and read the card.' }[T.S.window] || 'The last pane slid down the lamp-post, all by itself, and broke. It was for the window at Clockmaker Court.'),
      missed: { state: { window: 'broken' } },
    },
    {
      id: 'card', day: 60, hours: [13, 14.8], where: 'outside Clockmaker Court', at: COURT, say: 'up a ladder',
      cast: (T) => (T.S.window === 'broken' ? { bastien: [2.6, 3.6], tamsin: [3.6, 3.2] } : T.S.window === 'post' ? { bastien: [2.2, 2.6], tamsin: [4.6, 3.4] } : { bastien: { at: [2.75, 1.35], face: 180 }, tamsin: { at: [3.5, 1.5], face: [2.75, 1.35] } }),
      props: (T) => ({ ...(T.S.window === 'broken' ? { card: [card, SILL] } : T.S.window === 'post' ? { neat: [paneNeat, SILL], loose: [cardLoose, 'tamsin', { hand: 'B', lift: [0, 1.08, 0.36] }] } : { card: [card, SILL], ladder: [ladder, [2.75, 0, 0]], glass: [paneIn], turned: [cardTurned] }) }),
      play: (T, up = [climb('bastien'), { go: 'tamsin', to: [2.75, 1.6], face: 180 }, { clip: 'tamsin', name: 'stFoot', on: true, t: 60 }]) => ({
        mended: [...up, { say: 'bastien', text: 'It isn’t the maker’s name. It’s Mum’s writing.', loud: true }, { say: 'tamsin', text: 'What does it say?' }, { wait: 0.7 }, { say: 'bastien', text: '“TOOK YOU LONG ENOUGH.”' }, { wait: 1.8 }, { say: 'bastien', text: '“MIND THE EDGES.”' }, { wait: 0.7 }, { say: 'bastien', text: '…I’ve just cut my finger.' }, { wait: 0.8 }, { swap: 'card', to: 'glass' }, { say: 'bastien', text: 'Sorry, Mum.', low: true }],
        card: [...up, { say: 'bastien', text: 'It isn’t the maker’s name. It’s Mum.', loud: true }, { wait: 0.6 }, { say: 'bastien', text: '“TOOK YOU LONG ENOUGH.”' }, { wait: 1.6 }, { say: 'bastien', text: 'She knew. She knew the whole TIME.' }, { say: 'tamsin', text: 'Shall I pass you the glass?' }, { say: 'bastien', text: 'No. It isn’t a hole. It’s a letter.' }, { wait: 0.6 }, { swap: 'card', to: 'turned' }, { say: 'bastien', text: 'You got a pencil?' }],
        post: [{ look: 'bastien', at: 'neat' }, { say: 'bastien', text: 'It’s really neat. You can’t even tell.' }, { go: 'tamsin', to: [3.1, 2.9], face: 'bastien' }, { say: 'tamsin', text: 'This was down behind it. It’s got writing on.' }, { put: 'loose', in: 'bastien' }, { wait: 1.2 }, { say: 'bastien', text: '“Took you long enough.”' }, { wait: 1.8 }, { say: 'bastien', text: 'It wasn’t me, though. Was it? It took the Post one afternoon.' }],
      }[T.S.window] || [{ look: 'tamsin', at: 'card' }, { say: 'tamsin', text: 'You could still just go up and look at it.' }, { say: 'bastien', text: 'I’m going to go and look at the last lamp.' }, { go: 'bastien', to: [8, 9], on: true }, { wait: 1 }, { go: 'tamsin', to: [2.75, 1.7], face: 180 }, { look: 'tamsin', at: 'card' }, { clip: 'tamsin', name: 'shade' }, { say: 'tamsin', text: 'There IS writing on it.' }]),
      seen: (T) => ({ mended: 'Bastien went up to mend the window. Their mum had written on the card: “Took you long enough. Mind the edges.”', card: 'Their mum had written on the card: “Took you long enough.” Bastien’s written back, and left it where it is.', post: 'Behind the glass I’d carried there was a card, from Bastien’s mum. “Took you long enough,” it said. It wasn’t to me.' }[T.S.window] || 'Tamsin says that there’s writing on the card in the window. You’d have to go up a ladder to read it.'),
    },
  ],
  end: (T) => (['mended', 'post', 'card'].includes(T.S.window) ? T.S.window : 'left'),
  ends: {
    left: { line: 'There’s still a card in the window at Clockmaker Court. Tamsin says that it says something.', epilogue: 'The window at Clockmaker Court was never mended. There was writing on the card, and nobody ever went up to read it.' },
    mended: { line: 'There’s new glass in at Clockmaker Court. It’s crooked. Bastien’s been bringing people to look.', epilogue: 'There was a new pane at Clockmaker Court, in crooked, and a card on the inside of it that said “Took you long enough”.' },
    post: { line: 'The window at Clockmaker Court’s been mended, very neatly, by the Post.', epilogue: 'The window at Clockmaker Court was the neatest on the plaza. Bastien Rook kept the card, and never told anyone who’d done it.' },
    card: { line: 'There’s still a card in the window at Clockmaker Court. It’s the other way round now, and somebody’s answered it.', epilogue: 'There was a card in a window at Clockmaker Court. One side said “Took you long enough”. The other side said “Sorry. B.”' },
  },
  lost: { line: 'There’s a card in the window at Clockmaker Court, where there ought to be glass. Tamsin’s stopped counting panes.', epilogue: 'The window at Clockmaker Court was never mended. There was writing on the card, and nobody ever went up to read it.' },
  after: (T) => {
    const k = T.out(), put = (id, m) => T.leave(id, m, COURT, 0, { pos: SILL }); if (k === 'mended') put('glass', paneIn); else if (k === 'post') put('neat', paneNeat); else if (k === 'card') put('turned', cardTurned); else put('card', card);
  },
};
