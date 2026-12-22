// Three people who keep turning up: Nettle, whom you stepped on once; Mr Plank, who has the box ready; and Bunting, who always says what
// she is about to do. Each remembers you (led.wide.riv[id]) and is somebody a little different the next time.
//   n     how often you have beaten them      kind  how often you were good to them about it      sword  what you did it with
//   died  how often you had died, the last time Mr Plank wrote it down
// Everything they say, what they fight with, and what they leave you with. No DOM.
import { FOES } from './below.js';
import { BLADES } from './data.js';
const arc = (r, a) => ({ t: 'arc', r, a }),
  line = (len, w) => ({ t: 'line', len, w }),
  disc = (r) => ({ t: 'disc', r }),
  o = (t, d, fx, then) => ({ t, d, fx, then });

// ---- Nettle fights the way it was beaten
const cuts = (r, a, dmg, n, gap, o1 = {}) =>
  Array.from({ length: n }, (_, i) => ({
    pre: i ? gap : 0.36,
    shape: arc(r, a),
    dmg,
    lunge: i ? 1.3 : 2.0,
    rec: i === n - 1 ? 0.8 : 0.04,
    flip: i % 2,
    ...o1,
  }));
const LEARNT = {
  drowned: [
    {
      range: 5.4,
      w: 1.6,
      steps: [
        ...cuts(3.0, 2.3, 11, 2, 0.16).map((s) => ({ ...s, rec: 0.04 })),
        { pre: 0.3, shape: arc(3.6, 3.0), dmg: 16, lunge: 1.8, rec: 0.9 },
      ],
    },
  ],
  needle: [
    {
      range: 8,
      w: 1.6,
      steps: [
        { pre: 0.36, shape: line(6.2, 0.9), dmg: 11, lunge: 0.6, rec: 0.04 },
        { pre: 0.16, shape: line(6.2, 0.9), dmg: 11, lunge: 0.6, rec: 0.04 },
        { pre: 0.34, shape: line(8.0, 1.0), dmg: 16, lunge: 1.8, rec: 0.9 },
      ],
    },
  ],
  penance: [
    {
      range: 5,
      w: 1.6,
      steps: [
        { pre: 0.62, shape: arc(3.7, 2.9), dmg: 18, lunge: 1.4, rec: 0.12 },
        { pre: 0.5, shape: disc(3.1), red: 1, dmg: 21, rec: 1.2 },
      ],
    },
  ],
  pair: [
    {
      range: 4.6,
      w: 1.6,
      steps: [
        ...cuts(2.5, 2.2, 8, 4, 0.1).map((s) => ({ ...s, rec: 0.02 })),
        { pre: 0.24, shape: arc(2.8, 4.6), dmg: 12, lunge: 1, rec: 0.9 },
      ],
    },
  ],
  wick: [
    {
      range: 9,
      w: 1.6,
      steps: [
        { pre: 0.36, shape: arc(2.8, 2.2), dmg: 10, lunge: 1.6, rec: 0.04 },
        { pre: 0.2, proj: { n: 3, speed: 8, spread: 0.7 }, dmg: 10, rec: 0.9 },
      ],
    },
  ],
  stub: [
    {
      range: 7,
      w: 1.6,
      steps: [
        { pre: 0.36, shape: arc(2.2, 2.2), dmg: 9, lunge: 1.4, rec: 0.04 },
        { pre: 0.2, shape: arc(3.1, 2.4), flip: 1, dmg: 11, lunge: 1, rec: 0.04 },
        { pre: 0.3, shape: arc(4.6, 2.8), dmg: 17, rec: 1.0 },
      ],
    },
  ],
  oar: [
    {
      range: 5.4,
      w: 1.6,
      steps: [
        { pre: 0.46, shape: arc(3.7, 3.4), dmg: 11, shove: 22, lunge: 1, rec: 0.1 },
        { pre: 0.4, shape: disc(2.6), leap: 1, red: 1, dmg: 17, rec: 1.0 },
      ],
    },
  ],
  clapper: [
    {
      range: 7,
      w: 1.6,
      steps: [
        { pre: 0.46, ring: { v: 6, max: 5.5 }, dmg: 11, rec: 0.1 },
        { pre: 0.3, ring: { v: 7, max: 6.5 }, dmg: 11, rec: 0.1 },
        { pre: 0.36, shape: line(6, 1.3), dmg: 16, rec: 1.0 },
      ],
    },
  ],
  reply: [
    {
      range: 6,
      w: 1.6,
      steps: [
        { feint: 1, pre: 0.5, show: arc(3.2, 2.2), rec: 0.05 },
        { pre: 0.2, shape: line(6, 0.8), dmg: 14, lunge: 1.8, rec: 0.9 },
      ],
    },
  ],
  question: [
    {
      range: 7.4,
      w: 1.6,
      steps: [
        { pre: 0.46, shape: line(7, 1.0), pull: 1, dmg: 8, rec: 0.7, recHit: 0.08 },
        { need: 1, pre: 0.26, shape: arc(3.0, 2.6), dmg: 13, rec: 0.9 },
      ],
    },
  ],
  after: [{ range: 7, w: 1.6, steps: [{ pre: 0.4, shape: line(9, 0.9), seam: 3, dmg: 11, rec: 1.1 }] }],
};
const NETTLE = {
  name: 'Nettle',
  epithet: 'You stepped on it once',
  hp: 270,
  post: 105,
  speed: 4.6,
  r: 0.5,
  keep: 2.8,
  cd: [0.45, 1.0],
  strings: [
    { range: 4.8, steps: cuts(2.7, 2.1, 11, 2, 0.24) },
    { range: 7, w: 0.8, steps: [{ pre: 0.42, shape: disc(2.1), leap: 1, dmg: 12, rec: 0.8 }] },
  ],
};
const PLANK = {
  name: 'Mr Plank',
  epithet: 'Has the box ready. There is no hurry',
  hp: 380,
  post: 150,
  speed: 2.7,
  r: 0.75,
  keep: 3.2,
  lid: 1,
  cd: [0.7, 1.3],
  strings: [
    { range: 5, steps: [{ pre: 0.5, shape: arc(3.5, 2.5), dmg: 14, lunge: 1.4, rec: 0.8 }] },
    // only measuring
    {
      range: 8.4,
      w: 1.1,
      steps: [
        { pre: 0.5, shape: line(7.8, 0.8), pull: 1, open: 1, dmg: 6, rec: 1.2, recHit: 0.1 },
        { need: 1, pre: 0.42, shape: disc(2.8), red: 1, dmg: 17, rec: 0.9 },
      ],
    },
    { range: 10, w: 0.8, steps: [{ pre: 0.6, shape: line(8.6, 1.9), charge: 1, red: 1, dmg: 16, rec: 1.1 }] },
    { n: 2, range: 11, steps: [{ pre: 0.5, proj: { n: 4, speed: 8.6, spread: 0.7 }, dmg: 9, rec: 0.8 }] },
    {
      n: 3,
      range: 6,
      w: 1.2,
      steps: [
        { pre: 0.46, shape: arc(3.5, 2.5), dmg: 13, lunge: 1.4, rec: 0.08 },
        { pre: 0.34, shape: arc(3.5, 2.5), flip: 1, dmg: 13, lunge: 1, rec: 0.08 },
        { pre: 0.5, ring: { v: 5.6, max: 7 }, dmg: 12, rec: 1.0 },
      ],
    },
  ],
};
// up go the flags, and then she does exactly that
const G = { pre: 0.16, shape: arc(3.6, 2.7), dmg: 13, lunge: 2.2, rec: 0.1 },
  G2 = { pre: 0.18, shape: line(7, 1.1), dmg: 13, lunge: 1.6, rec: 0.1 },
  R = { pre: 0.24, shape: disc(3.1), red: 1, dmg: 17, rec: 0.12 },
  say = (L, more = {}) => ({
    range: 9,
    w: 1.5,
    flags: L.map((s) => (s.red ? 1 : 0)),
    steps: L.map((s, i) => ({ ...s, pre: i ? s.pre : 0.55 + 0.32 * L.length, rec: i === L.length - 1 ? 1.2 : s.rec })),
    ...more,
  });
const BUNTING = {
  name: 'Bunting', epithet: 'Tells you first. It is only polite', hp: 330, post: 130, speed: 3.9, r: 0.6, keep: 3.8, cd: [0.6, 1.1],
  strings: [
    say([G, G2]),
    say([G, R]),
    { range: 7, w: 0.5, flags: [0], steps: [{ ...G2, pre: 0.6, rec: 0.8 }] },
    say([G2, G, R], { n: 2 }),
    say([R, G, G], { n: 2 }),
    say([G, R, G, G2], { n: 3 }),
    say([R, R, G, G], { n: 4 }),
    say([G, G, R, G2, G], { n: 5 }),
  ],
}; // prettier-ignore
Object.assign(FOES, { nettle: NETTLE, plank: PLANK, bunting: BUNTING });
// how they are this time. m: what they remember. Called by the sim as they walk in
export function shape(k, m = {}) {
  const n = (m.n || 0) + 1;
  if (k === 'nettle') return { ...NETTLE, strings: [...NETTLE.strings, ...(m.n && LEARNT[m.sword] ? LEARNT[m.sword] : [])], r: 0.5 + 0.035 * Math.min(5, m.n || 0) };
  void n;
  return FOES[k];
} // prettier-ignore

const swordName = (k) => ((BLADES[k] || BLADES.drowned).name || '').replace(/^The /, 'the ');
const LIKE = {
  drowned: 'The bent one, that everybody looks sad at.',
  needle: 'The long straight one.',
  penance: 'The heavy one, that sounds like a door.',
  pair: 'Both of the little ones.',
  wick: 'The hot one.',
  stub: 'The one that is not finished. I did not finish mine either.',
  oar: 'The wet one. I did not know you were allowed.',
  clapper: 'The one on the string. I hit myself twice.',
  reply: 'The thin one, that is always so polite.',
  question: 'The one that asks.',
  after: 'The one that has not happened yet.',
};
export const RIVALS = {
  nettle: {
    ink: 0x7ee04a,
    who: 'nettle',
    meet: [
      {
        intro: ['You stepped on me. On the way up. You will not remember.', 'I was quite small. I am still quite small.'],
        left: ['It lies on its back for a while, looking at where you cut it.', '“So that is how it goes,” it says.'],
        ask: {
          text: ['It holds up its sword to show you. It is a kitchen knife. It is holding it by the wrong end.'],
          opts: [
            o('Turn it round for it', 'Lose 15 health. It takes a while.', 'kind15', '“Oh,” it says. “That is much worse for you.”'),
            o('Eat its lunch', 'Heal 40.', 'mean40', 'It was a very small lunch. It watches you finish it, and nods, as if it had read about this.'),
          ],
        },
      },
      {
        intro: (m) => ['I went and got one like yours.', LIKE[m.sword] || LIKE.drowned],
        left: ['“You did it differently this time,” it says. “I was ready for last time.”', 'It has a notebook. It is mostly drawings of your feet.'],
        ask: {
          text: ['It has cut its own scarf off to look more like you. It is shivering.'],
          opts: [
            o('Give it the end of yours', 'Lose 15 maximum health.', 'kindmax', 'It puts it on over its eyes. It says it can see fine.'),
            o('Tell it to go home', 'Gain one art charge.', 'meancharge', '“I live on the stair,” it says. “This is it. This bit.”'),
          ],
        },
      },
      {
        intro: (m) => [`I have been doing it with ${swordName(m.sword)} in the evenings.`, 'I am not good. But I am good at being hit by it.'],
        left: ['It gets one arm through your guard, and stops, and looks at the arm.', '“Sorry,” it says. “I did not think that would work.”'],
        ask: {
          text: ['“Is there a trick to it?” it says. “When there are two of them, and you only have the one of you?”'],
          opts: [
            o('Show it', 'Your blade cuts 12% softer for the rest of this hunt.', 'kindwhet', 'You do it slowly. Then slower. By the end neither of you can remember how you usually do it.'),
            o('“No.”', 'Your blade cuts 12% harder.', 'meanwhet', '“I thought not,” it says. It writes that down too.'),
          ],
        },
      },
      {
        intro: ['Somebody stepped on me on the way here.', 'I thought: that is what I was like. From above, I mean.'],
        left: ['“I said it was all right,” it says. “They did not look down.”', 'It has got quite big. Neither of you says so.'],
        ask: {
          text: ['It has a sword behind its back. You can see both ends of it.'],
          opts: [
            o('Ask what that is', 'Heal 25.', 'kind0', '“Nothing,” it says. “It is not ready. It keeps being late.”'),
            o('Pretend not to have seen', 'Gain one art charge.', 'kindcharge', 'It is so relieved. It walks away backwards, so that you will not see it.'),
          ],
        },
      },
      {
        intro: ['This is the last time. I have worked it out.', 'I do not think I am cross any more. I looked for it, and it was not there.'],
        left: ['“I stepped over somebody,” it says. “On the way up. I looked down first.”', 'It bows. It has practised. It falls over a little.'],
        end: 'Nettle keeps a place for you on every stair from now on. Whenever you meet, it brings something to eat.',
      },
    ],
    after: [
      { intro: ['I was going to say good evening. I have brought the sword instead.', 'Good evening.'], left: ['“You are doing the thing with your elbow again,” it says.', 'It has brought you half of something. The other half is behind it, with a very small one it found.'] },
      { intro: ['I have a student. It stepped on me.', 'I was so proud.'], left: ['Its student has been watching from the stair. It has a notebook.', 'There is a drawing of the two of you. You both look taller.'] },
    ],
    again: ['It is all right. I fell over as well. Before you came.', 'Do you want me to do the first bit slower?'],
  },
  plank: {
    ink: 0xc99a5a,
    who: 'plank',
    meet: [
      {
        intro: (m, run) => ['Good evening. Do not get up.', deaths(run, m) ? `That is ${times(deaths(run, m))} now. I have it written down.` : 'You have not needed me yet. I only like to be early.'],
        left: ['He gets up, and dusts the box, and then himself.', '“Quite a stretch,” he says, winding in his tape. “In the arms.”'],
        ask: {
          text: ['“While I am here,” says Mr Plank. “Would you mind terribly if I measured you?”'],
          opts: [
            o('Hold out all your arms', '+15 maximum health.', 'kindup', 'He runs out of tape. He has never run out of tape. He goes round again.'),
            o('“Not today.”', 'Heal 30.', 'mean30', '“No,” he says. “Of course not. It never is.”'),
          ],
        },
      },
      {
        intro: (m, run) => ['I have brought the lid this time. You will like the lid.', deaths(run, m) > (m.died || 0) ? `And you have been to see me ${times(deaths(run, m) - (m.died || 0))} since. You did not knock.` : 'You have been keeping well. It is all right. I have other people.'],
        left: ['“I do not have other people,” he says.', 'He knocks on the box twice, for luck. Nobody knocks back. He seems pleased.'],
        ask: {
          text: ['“Would you want handles?” he says. “Most people do not think about it until afterwards.”'],
          opts: [
            o('“Eight.”', 'You hold one more art charge.', 'kindhold', 'He writes it down. He underlines it.'),
            o('“I will not be needing it.”', 'Your blade cuts 12% harder.', 'meanwhet', '“That is what the last gentleman said,” says Mr Plank, looking you up and down. “The one you had.”'),
          ],
        },
      },
      {
        intro: ['I have put a small window in.', 'I do not know why. You start with one thing.'],
        left: ['There is a cushion in the box. He sees you see it.', '“That was there,” he says.'],
        ask: {
          text: ['The box is a little short for you. It always has been. It is exactly the right size for him.'],
          opts: [
            o('Say so', 'Lose 20 health. It goes very quiet.', 'kind20', '“Yes,” says Mr Plank, after a while. “I did wonder when somebody would.”'),
            o('Say it is a lovely box', 'Heal 40.', 'kind40', 'He turns away to look at the hinges for a bit.'),
          ],
        },
      },
      {
        intro: ['I have been doing this for a hundred years and nobody has ever got in.', 'They are always up and about again. It is that sort of stair.'],
        left: ['“I used to be so worried I would not have it ready,” he says. “In case it was me.”', 'You both look at it. It is a very good box.'],
        ask: {
          text: ['“You could sit in it,” he says. “Just to see. I will sit in the other end.”'],
          opts: [
            o('Get in', 'Heal fully.', 'kindfull', 'It is quite comfortable. It creaks when either of you laughs, which turns out to be most of the time.'),
            o('“After you.”', '+20 maximum health.', 'kindmax20', 'He gets in, and folds his hands, and lies there. “Well,” he says. “That is not so bad.” He gets out again quite quickly.'),
          ],
        },
      },
      {
        intro: ['It floats.', 'I dropped it in the water, getting it round the corner. It floats. A hundred years. I never tried.'],
        left: ['He has put a mast on it. The lid makes a very good table.', '“I shall keep it on the stair, though,” says Mr Plank. “I like to be near things.”'],
        end: 'Once in every hunt from now on, when you ought to have died, you sit up in the box instead.',
      },
    ],
    after: [
      { intro: ['I have been fishing off it.', 'I caught somebody. I put him back. Shall we?'], left: ['“You have grown,” he says, not measuring.', 'He gives you a cushion. There were two, in the end.'] },
      { intro: ['Do not get up.', 'I only say it out of habit. Do get up. We are going to fight.'], left: ['He has painted a name on the end of the box. He has painted it out again. “It did not need one,” he says.', 'It smells of varnish, and a little of lunch.'] },
    ],
    again: ['There you are. I had only just sat down.', 'No charge. There never is.'],
  },
  bunting: {
    ink: 0xff4f6b,
    who: 'bunting',
    meet: [
      {
        intro: ['I shall tell you what I am going to do, and then I shall do it.', 'It is only polite. Gold, gold, red. Like that. Were you looking?'],
        left: ['She takes her flags down and folds them, in order.', '“You looked,” she says. “Most of them do not look.”'],
        ask: {
          text: ['“There used to be ships,” she says. “I told them about the rocks. I have not had a ship since the stair went up.”'],
          opts: [
            o('Wave back', 'Gain one art charge.', 'kindcharge', 'You have eight arms, and you say something long and terrible with all of them. She writes it down to answer later.'),
            o('Ask what is upstairs', 'She tells you how the next master starts: two parries will break them.', 'tip', '“Rocks,” she says. “But I can tell you which way up they are.”'),
          ],
        },
      },
      {
        intro: ['I have been told that I am easy to read.', 'I should hope so. That is what it is for.'],
        left: ['One of her flags is a tea towel. You had not noticed until now.', '“It means the same,” she says, a little fast.'],
        ask: {
          text: ['She holds up two you have not seen before, and waits, to see what you will do about it.'],
          opts: [
            o('Guess', 'Even odds: 30 more maximum health, or 20 less health.', 'guess', ''),
            o('Hold them for her', 'Heal 35.', 'kind35', 'You hold them. She walks away, and turns round, and reads them from over there. She does not tell you what they say.'),
          ],
        },
      },
      {
        intro: ['Four, today. I practised in the glass.', 'It is different, seeing it from the front. I ran into the wardrobe.'],
        left: ['“Nobody ever told me what they were going to do,” she says. “Not once. I used to think it was me.”', 'You put up an arm: gold. You wait. You give her a very gentle knock. She laughs until she has to sit down.'],
        ask: {
          text: ['A long way out there is a light. It might be a ship. It might be the lantern, on its night off.'],
          opts: [
            o('Help her signal', 'Lose 15 health. It is cold up there.', 'kind15', 'You are the mast. It takes most of the night. Nobody answers. She says that was a very good one.'),
            o('Tell her it is only the lantern', 'Your blade cuts 12% harder.', 'meanwhet', '“I know,” says Bunting. “They might be lonely, too.”'),
          ],
        },
      },
      {
        intro: ['It answered.', 'It was the lantern. It said: rocks. We have been talking about rocks for a week.'],
        left: ['She has a new flag. It has eight points. She will not say what it means.', 'It means you. You can tell by how she looks at the sky.'],
        ask: {
          text: ['“If I put this up,” she says, “they will all know you are coming. Would that be a help, or not?”'],
          opts: [
            o('“Put it up.”', 'The next master knows you are coming, and so do you: two parries will break them. +10 maximum health.', 'kindtip', 'It goes up. Somewhere above you, somebody sighs, and begins to stretch.'),
            o('“Keep it in your pocket.”', 'You hold one more art charge.', 'kindhold', 'She folds it very small. She pats the pocket.'),
          ],
        },
      },
      {
        intro: ['All five. Then I will be finished, and you may do what you like with me.', 'I should like it if we both did it at once.'],
        left: ['The last flag up is white. She looks at it as if it had got there by itself.', '“That one means: stop,” she says. “It also means: come in, the kettle is on. It is a very small book.”'],
        end: 'Bunting signals ahead for you from now on. On every hunt you know how the first master starts: two parries will break them.',
      },
    ],
    after: [
      { intro: ['There is a ship on Tuesday.', 'I have told them about you. I said: gold, gold, red, eight, eight, eight.'], left: ['“They said: what,” says Bunting. “I said: exactly.”', 'She gives you a flag. It is the tea towel. It still means the same.'] },
      { intro: ['You go first. Go on. Tell me what you are going to do.', '...', 'I did not get any of that. Never mind.'], left: ['She has taught the crabs to do “left”.', 'They only do left. It is a start.'] },
    ],
    again: ['I did say red.', 'Shall I hold them up for longer?'],
  },
}; // prettier-ignore
const num = [
  'no times',
  'once',
  'twice',
  'three times',
  'four times',
  'five times',
  'six times',
  'seven times',
  'eight times',
  'nine times',
];
const times = (n) => num[n] || `${n} times`;
const deaths = (run, m) => (m.all || 0) + ((run && run.deaths) || 0);
export const isRival = (k) => Object.hasOwn(RIVALS, k);
// what is said, this time. m: what they remember
export function lines(run, k, m = {}, fell = 0) {
  const R0 = RIVALS[k],
    n = m.n || 0,
    M = R0.meet[n] || R0.after[(n - R0.meet.length) % R0.after.length],
    say = (v) => (typeof v === 'function' ? v(m, run) : v);
  return { ...M, intro: fell ? [R0.again[(fell - 1) % R0.again.length]] : say(M.intro), left: say(M.left) };
}
// they have been beaten. kind: 1 or 0, once you have chosen
export function remember(m = {}, o = {}) {
  return { ...m, n: (m.n || 0) + (o.beaten ? 1 : 0), kind: (m.kind || 0) + (o.kind || 0), ...(o.sword ? { sword: o.sword } : {}), ...(o.died != null ? { died: o.died } : {}) };
} // prettier-ignore
// what a choice does. Returns [extra line or null, was it kind]
export function choose(sim, run, fx, rnd) {
  const p = sim.p,
    hurt = (n) => (p.hp = Math.max(1, p.hp - n)),
    big = (n) => ((p.max = Math.max(40, p.max + n)), (p.hp = Math.min(p.max, Math.max(1, p.hp + Math.max(0, n))))),
    charge = () => (p.meter = Math.min(sim.meterCap, p.meter + 1)),
    kind = fx.startsWith('kind') || fx === 'tip' ? 1 : 0;
  let more = null;
  switch (fx) {
    case 'kind15': hurt(15); break;
    case 'kind20': hurt(20); break;
    case 'kind0': sim.heal(25); break;
    case 'kind35': sim.heal(35); break;
    case 'kind40': case 'mean40': sim.heal(40); break;
    case 'mean30': sim.heal(30); break;
    case 'kindfull': sim.heal(999); break;
    case 'kindmax': big(-15); break;
    case 'kindup': big(15); break;
    case 'kindmax20': big(20); break;
    case 'kindwhet': p.whet--; break;
    case 'meanwhet': p.whet++; break;
    case 'kindcharge': case 'meancharge': charge(); break;
    case 'kindhold': if (p.meterMax < 6) p.meterMax++; charge(); break;
    case 'kindtip': big(10); // and
    // falls through
    case 'tip': run.tip = 1; break;
    case 'guess':
      if (rnd() < 0.5) (big(30), (more = '“Yes,” she says, astonished. “It does. It means exactly that.”'));
      else (hurt(20), (more = '“No,” says Bunting. She looks at the flags. “Although now I shall never see it as anything else.”'));
      break;
  }
  return [more, kind];
} // prettier-ignore
export function mendRivals(r) {
  const q = {};
  for (const k of Object.keys(RIVALS)) {
    const m = r && typeof r === 'object' && r[k];
    if (!m || typeof m !== 'object') continue;
    const n = (v) => (Number.isFinite(v) ? Math.max(0, v | 0) : 0);
    q[k] = {
      n: n(m.n),
      kind: n(m.kind),
      died: n(m.died),
      all: n(m.all),
      sword: Object.hasOwn(BLADES, m.sword) ? m.sword : 'drowned',
    };
  }
  return q;
}
