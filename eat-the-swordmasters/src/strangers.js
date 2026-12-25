// People who come back. The seven strangers remember what you did (led.tide.met[id] = { n: times met, fx: [what you chose] }) and there
// are five more to meet once a first hunt is over. LATER[id] is a list of meetings after the first; each picks its words by what you
// chose before. Same shape and same voice as STRANGERS in data.js. No DOM.
import { STRANGERS, DEEP } from './data.js';
const o = (t, d, fx, then, clue) => ({ t, d, fx, then, clue });
const FLAT = 'A patch of flat ground';
// by: the last thing you chose, or '*' for anything
export const LATER = {
  student: [
    {
      teach: {
        name: 'Four reedlings, practising',
        text: [
          'It has three friends now. They are all making the cut. It is wrong in four different ways.',
          '“That is the one who showed me,” it says, and they all look at your feet.',
        ],
        opts: [
          o(
            'Correct them',
            'Lose 15 health. They come and stand with you against the next master.',
            'friends',
            'By morning it is wrong in only one way, and they are doing it together.',
          ),
          o('Tell them it is perfect', 'Heal fully.', 'full', 'They are unbearable for the rest of the day.'),
        ],
      },
      eatstudent: {
        name: FLAT,
        k: null,
        text: [
          'Somebody practised here for a long time. There are two small grooves, worn by feet.',
          'Your arm knows this place. It starts the cut by itself, wrong, and stops.',
        ],
        opts: [
          o(
            'Finish the cut',
            'Your blade cuts 12% harder. Lose 15 health.',
            'groove',
            'You do it until it is the way they did it.',
          ),
          o('Stand in the grooves', '+15 maximum health.', 'max15', 'They are a little too close together for you.'),
        ],
      },
      '*': {
        text: [
          'It is still making the cut. The cut has stopped being wrong. It does not seem happy about it.',
          '“Somebody went past once,” it says. “I thought they were going to say something.”',
        ],
        opts: [
          o('Say something', 'Heal 40.', 'heal40', 'You say: “Elbow.” It is the best day of its life.'),
          o(
            'Make the cut with it',
            'Your blade cuts 12% harder.',
            'whet',
            'You do it together a hundred times. Neither of you counts.',
          ),
        ],
      },
    },
    {
      groove: 'flat',
      max15: 'flat',
      flat: {
        name: FLAT,
        k: null,
        text: [
          'Somebody has left a bowl in the grooves. It is empty, and very clean.',
          'You look round for who it was. Nobody was here.',
        ],
        opts: [
          o(
            'Put something in it',
            'Lose 20 health.',
            'bowl',
            'When you look back, the bowl has been moved a little, the way you move a bowl to show that you have finished.',
            'bowl',
          ),
          o('Stand there a while', 'Heal 25.', 'heal25', 'Your arm makes the small mistake, and you let it.'),
        ],
      },
      '*': {
        name: 'A reedling with a hat on',
        text: [
          'It has a hat now, and a stick with string round the handle.',
          '“I teach,” it says. “Mostly I just go past people and say elbow.”',
        ],
        opts: [
          o('Take a lesson', 'Gain Quick Eye, or +20 maximum health if you have it.', 'eye', '“Elbow,” it says.'),
          o(
            'Ask who it teaches',
            'Heal fully.',
            'full',
            '“Anyone who practises. Nobody practises under the bottom step,” it says. “Knock, knock, knock. Then it stops, like it is listening.”',
            'student',
          ),
        ],
      },
    },
  ],
  collector: [
    {
      trade: {
        text: [
          'It has your roundness in a jar. It has been taking it for walks.',
          '“It misses you,” it says. “I would not say so if it were not true.”',
        ],
        opts: [
          o(
            'Take it back',
            '+30 maximum health. Lose 40 health.',
            'round',
            'It does not fit where it used to. You wear it slightly to the left.',
          ),
          o(
            'Let it stay',
            'Gain one art charge, and heal 25.',
            'chargeheal',
            '“It will be so pleased,” says the collector. The jar does look pleased.',
          ),
        ],
      },
      '*': {
        text: ['“Still round,” it says. “I have thought about it a great deal.”'],
        opts: [
          o(
            'Give it a little',
            'Lose 15 maximum health. Gain a deep mutation.',
            'trade15',
            'It holds the piece up to the light for a long time, and says thank you to it.',
          ),
          o(
            'Keep your shape',
            'Gain one art charge.',
            'charge',
            '“I knew you would say that,” it says. “I brought you something anyway.”',
          ),
        ],
      },
    },
    {
      '*': {
        name: 'A collector, letting things go',
        text: [
          'The jars are all open. It is tipping them out, one at a time, and writing down which way they went.',
          '“I wanted to have one of everything,” it says. “Then I found out about somebody who does.”',
        ],
        opts: [
          o(
            'Ask who',
            'Heal fully.',
            'full',
            '“Nobody has everything,” it says. “Everyone that anybody ever ate. It keeps their hats. It has never opened a single jar.”',
            'jars',
          ),
          o(
            'Take a jar',
            'Gain a deep mutation. It is not labelled.',
            'jar',
            'It wriggles. You swallow it before either of you can think.',
          ),
        ],
      },
    },
  ],
  grave: [
    {
      rob: {
        text: ['There is a sword in the grave again. A cheap one, from a shop. Somebody has polished that, too.'],
        opts: [
          o(
            'Put the edge back',
            'Your blade cuts 12% softer. Everything hurts you 12% less.',
            'amend',
            'It goes in easily. That is somehow better.',
          ),
          o(
            'Take this one as well',
            'Your blade cuts 12% harder.',
            'whet',
            'It bends. You take it anyway. You do not look round.',
          ),
        ],
      },
      '*': {
        name: 'A crab with a cloth',
        k: 'clam',
        text: ['Somebody is here this time. It has a cloth.', '“Oh,” it says. “You are the one who folds it.”'],
        opts: [
          o('Polish it together', 'Heal fully. +10 maximum health.', 'yes', 'It does the front and you do the back.'),
          o(
            'Ask whose it is',
            '+20 maximum health.',
            'max20',
            '“I do not know,” it says. “It was lying down, and I thought: not on its own.”',
          ),
        ],
      },
    },
    {
      '*': {
        name: 'Two swords standing in a grave',
        text: ['There are two of them now, side by side.', 'There is room for a third. Somebody has measured.'],
        opts: [
          o(
            'Stand yours there, to see',
            'Your blade cuts 12% harder.',
            'whet',
            'It looks right. You take it back quite quickly.',
          ),
          o(
            'Lie down there for a while',
            'Heal fully. Gain one art charge.',
            'fullcharge',
            'It is comfortable. Something knocks, a long way underneath. You decide that it is your heart.',
          ),
        ],
      },
    },
  ],
  gambler: [
    {
      bet: {
        text: ['“One cup has a pearl,” it says. “The other one also has a pearl. I have been thinking about how that went.”'],
        opts: [
          o('Lift one', '+20 maximum health.', 'max20', 'It is a pearl. It watches you not be surprised, and is not surprised.'),
          o(
            'Lift both',
            '+35 maximum health. Lose 35 health.',
            'both',
            'One pearl. One eye. “I forgot I had moved it,” it says, putting it back in.',
          ),
        ],
      },
      '*': {
        text: [
          '“You again,” it says. “Nobody ever plays.”',
          'It looks at the left cup when it says that. The left cup has moved.',
        ],
        opts: [
          o(
            'Lift the left cup',
            'Hard to say.',
            'cup',
            'There is nothing under it. The nothing has been waiting to go next.',
            'cups',
          ),
          o('Lift the right cup', 'Even odds: +35 maximum health, or lose 35 health.', 'bet', ''),
        ],
      },
    },
    {
      '*': {
        text: ['It has one cup now, and both its eyes.', '“I only ever wanted somebody to guess,” it says.'],
        opts: [
          o('Guess', '+20 maximum health.', 'max20', 'You guess. You are wrong. It is so pleased.'),
          o(
            'Let it guess',
            'Heal fully. Gain one art charge.',
            'fullcharge',
            'You hide something in one of your arms. It takes until evening. It has never had such a good time.',
          ),
        ],
      },
    },
  ],
  argument: [
    {
      '*': {
        name: 'Two barnacles, not speaking',
        text: [
          'One of them has moved two feet away and is facing the wall.',
          '“He will not talk to me,” says the other. “I was right, and I said so nicely.”',
        ],
        opts: [
          o(
            'Carry a message',
            'They come and argue at the next master.',
            'barnacles',
            'The message is: “Well?” The answer is: “Well what?” They are both crying.',
          ),
          o(
            'Sit between them',
            '+20 maximum health.',
            'max20',
            'You all look at the wall. After an hour it is quite a good wall.',
          ),
        ],
      },
    },
    {
      '*': {
        name: 'Two barnacles, listening',
        text: [
          'They are facing the same way. It is the only thing they have ever agreed on.',
          '“Under the stair,” says one. “Right under,” says the other.',
        ],
        opts: [
          o(
            'Listen',
            'Heal 40.',
            'heal40',
            'Three knocks, and a long wait. “It is rude not to answer,” says the first. “It is rude to knock,” says the second.',
            'barnacles',
          ),
          o(
            'Change the subject',
            'Your blade cuts 12% harder.',
            'whet',
            'You ask who hits first. They forget all about it. They are so happy.',
          ),
        ],
      },
    },
  ],
  elder: [
    {
      '*': {
        text: [
          'It is still facing the stair. You look where it is looking. It is not looking up.',
          '“Are you full yet?” it asks.',
        ],
        opts: [
          o(
            '“Is anybody?”',
            'Heal fully.',
            'full',
            '“Nobody is,” it says. And then it does turn round, to see if you heard.',
            'elder',
          ),
          o(
            '“No.”',
            'Your blade cuts 12% harder. Lose 25 health.',
            'no',
            '“You said it quicker last time,” it says. “That is something.”',
          ),
        ],
      },
    },
    {
      '*': {
        name: 'Someone your own shape, lying down',
        text: [
          'It has one side of its head against the bottom of the stair.',
          '“I came up out of there,” it says. “So did you. We do not talk about it, because we are never asked.”',
        ],
        opts: [
          o(
            'Ask',
            '+10 maximum health. Heal fully.',
            'yes',
            '“It knocks,” it says. “Then it is your turn. You know how to answer a thing like that. I only ever listened.”',
            'elder',
          ),
          o(
            'Lie down as well',
            'Heal fully. Gain one art charge.',
            'fullcharge',
            'There is a sound like somebody waiting. You both fall asleep to it.',
            'elder',
          ),
        ],
      },
    },
  ],
  quitter: [
    {
      hearts: {
        name: 'A stilt, gardening',
        text: ['“How is losing?” asks the stilt.', 'It has a garden now. It is bad at it. It is having a wonderful time.'],
        opts: [
          o(
            'Show it how you fall down',
            'Heal fully.',
            'full',
            '“Oh, that is very good,” it says. “You hardly tried to stop at all.”',
          ),
          o(
            'Dig',
            'Lose 15 health. +25 maximum health.',
            'dig',
            'You have the arms for it. You plant something. You do not know what it was.',
          ),
        ],
      },
      '*': {
        name: 'A stilt, gardening',
        text: ['It found the spear. It is holding up a tomato.'],
        opts: [
          o('Borrow the spear', 'Your blade cuts 12% harder.', 'whet', 'You hold the tomato while it looks for some string.'),
          o(
            'Leave the tomato up',
            '+20 maximum health.',
            'max20',
            'It gives you one that has fallen off. “It was fine,” it says.',
          ),
        ],
      },
    },
    {
      '*': {
        name: 'A stilt, on its way somewhere',
        text: ['“I was going to be a master,” it says, “and then a gardener. Now I think I am only somebody who gets up.”'],
        opts: [
          o(
            'Ask it to come along',
            'It helps you at the next master.',
            'stilt',
            '“I will be no use,” it says, putting its hat on.',
          ),
          o(
            'Learn how to get up',
            'Gain Three Hearts, or +25 maximum health if you have it.',
            'getup',
            '“One leg,” it says. “Then see.”',
          ),
        ],
      },
    },
  ],
  // ---- the new five have one more meeting each
  hand: [
    {
      '*': {
        text: [
          'It has come down for a sit again. It moves two fingers over to make room.',
          '“He is walking so well, dear,” it says. “I do not know what to do with myself.”',
        ],
        opts: [
          o(
            'Shake it',
            'It comes down on the next master, once, at the second lesson.',
            'shake',
            'It holds on for a moment longer than you are supposed to.',
          ),
          o(
            'Teach it to wave',
            'Heal fully. +10 maximum health.',
            'yes',
            'It is all wrist. It practises on you until you are out of sight, and then for a while after that.',
          ),
        ],
      },
    },
  ],
  baker: [
    {
      loaf: {
        text: ['“Did he like it?” asks the baker.', 'You tell him about the humming. He sits down on his flour.'],
        opts: [
          o('Have some bread', 'Heal fully. +10 maximum health.', 'yes', 'It is still warm. He has started to hum.'),
          o(
            'Take another loaf up',
            'For the next master. They will not fight you so hard.',
            'loaf',
            'He writes a name on it this time.',
          ),
        ],
      },
      '*': {
        text: ['“That was not for you,” says the baker. He is not cross. He has made two this time.'],
        opts: [
          o(
            'Take one up',
            'For the next master. They will not fight you so hard.',
            'loaf',
            'He watches you all the way up the stair, in case you stop.',
          ),
          o('Eat that one too', '+20 maximum health.', 'max20', 'He sighs, and writes down that he should make three.'),
        ],
      },
    },
  ],
  sandals: [
    {
      '*': {
        text: ['“Oh, it is you,” she says. “I have been thinking about your problem.”', 'She has made one enormous sandal.'],
        opts: [
          o('Try it on', 'You move first in every room.', 'sandals', 'You all fit. It is like being in a boat with yourself.'),
          o(
            'Ask after her best customer',
            '+20 maximum health.',
            'max20',
            '“Nobody came back,” she says. “It wanted to know if they came in pairs of one.”',
            'sandals',
          ),
        ],
      },
    },
  ],
  wave: [
    {
      '*': {
        text: [
          'It is a bigger wave now. It is waist high and has a bit of seaweed.',
          '“I found it!” it says. “It was everywhere!”',
        ],
        opts: [
          o('Take it with you', 'Once, it gets in the way of a killing blow.', 'wavelet', 'It holds on to your scarf.'),
          o(
            'Let it carry you a bit',
            'Heal fully. Gain one art charge.',
            'fullcharge',
            'It puts you down very gently in the wrong place, and is extremely sorry.',
          ),
        ],
      },
    },
  ],
  counter: [
    {
      '*': {
        text: [
          '“I went down and looked,” says the snail. “The extra one is at the very bottom. It is loose.”',
          '“I knocked on it, to be sure. Then I came away rather fast.”',
        ],
        opts: [
          o(
            'Ask why',
            '+20 maximum health.',
            'max20',
            '“Because nobody was in,” says the snail, “and it knocked back.”',
            'steps',
          ),
          o(
            'Tell it that it did very well',
            'Heal fully.',
            'full',
            'It has been counting your arms while you talked. It does not tell you what it got.',
            'steps',
          ),
        ],
      },
    },
  ],
};
export const NEWFIVE = [
  {
    id: 'hand',
    k: 'hand',
    name: 'A hand, resting',
    text: [
      'It has come down for a sit. It takes up most of the room.',
      '“I am not pulling anybody today, dear,” it says. “It is my day off.”',
    ],
    opts: [
      o(
        'Shake it',
        'It comes down on the next master, once, at the second lesson.',
        'shake',
        'It is very careful. You can feel it counting your arms.',
      ),
      o(
        'Ask if it gets lonely',
        'Heal fully.',
        'full',
        '“There is another one like me, dear. At the other end, under everything. I have never shaken it. Nobody is down there, and I have never once asked how it is.”',
        'hand',
      ),
    ],
  },
  {
    id: 'baker',
    k: 'baker',
    name: 'A baker, out of breath',
    text: [
      '“I used to be a novice, up there,” he says. “I spilled some oil once. Is it true that he hums?”',
      'He has a loaf with him that is meant for somebody.',
    ],
    opts: [
      o(
        'Take it up for him',
        'For the next master. They will not fight you so hard.',
        'loaf',
        'You carry it very high, so as not to eat it.',
      ),
      o(
        'Eat it',
        '+20 maximum health.',
        'max20',
        'It is the best bread you have ever had. You look up. He has watched the whole thing.',
      ),
    ],
  },
  {
    id: 'sandals',
    k: 'seller',
    name: 'Somebody selling sandals',
    text: ['They are all in pairs, side by side, very neat.', '“How many feet?” she says, and looks. “Ah.”'],
    opts: [
      o(
        'Buy four pairs',
        'Lose 20 health. You move first in every room.',
        'sandalsbuy',
        'You cannot hear yourself at all. You keep looking round to see if you are still there.',
      ),
      o(
        'Ask who the rest are for',
        'Heal 40.',
        'heal40',
        '“Nobody,” she says. “A pair a night, left at the edge of a pool. By morning they are gone. It is my best customer.”',
        'sandals',
      ),
    ],
  },
  {
    id: 'wave',
    k: 'wave',
    name: 'A wave, lost',
    text: [
      'It is about knee high. It has been going round and round this room since the tide went out.',
      '“Is it this way?” it says.',
    ],
    opts: [
      o(
        'Take it with you',
        'Once, it gets in the way of a killing blow.',
        'wavelet',
        'It goes along beside you and says hello to all the steps.',
      ),
      o(
        'Point it at the shore',
        'Heal fully.',
        'full',
        'It goes down the stair one step at a time, saying sorry to each of them.',
      ),
    ],
  },
  {
    id: 'counter',
    k: 'snail',
    name: 'Somebody counting the steps',
    text: [
      '“Four hundred and twelve,” says the snail. “That is from the top.”',
      '“From the bottom I keep getting four hundred and thirteen.”',
    ],
    opts: [
      o(
        'Help it count',
        'You miss the next room, and whatever was in it. Your blade cuts 24% harder.',
        'count',
        'Four hundred and thirteen. You both look at the bottom of the stair for a while, and then you both talk about something else.',
        'steps',
      ),
      o(
        'Say that it is four hundred and twelve',
        '+20 maximum health.',
        'max20',
        '“Thank you,” says the snail. It does not look as if it is going to sleep.',
      ),
    ],
  },
];
export const ALL = () => [...STRANGERS, ...NEWFIVE];
export const strangerById = (id) => ALL().find((s) => s.id === id);
// who they are this time. mem: led.tide.met
export function meeting(q, mem = {}) {
  const m = mem[q.id],
    L = LATER[q.id];
  if (!m || !m.n || !L) return { ...q, n: 1 };
  const n = Math.min(m.n - 1, L.length - 1),
    last = m.fx[m.fx.length - 1];
  let v = L[n][last];
  if (typeof v === 'string') v = L[n][v];
  v = v || L[n]['*'];
  return { ...q, ...v, k: v.k === undefined ? q.k : v.k, n: m.n + 1 };
}
export const known = (run) =>
  (run.after ? ALL() : STRANGERS).filter(
    (s) => !(run.met || []).includes(s.id) && (!s.lock || (run.open || []).includes(s.lock)),
  );
export function visitor(rnd, run, mem) {
  // some only turn up once somebody has wanted them to, and one you were asked to look for turns up sooner (growth.js)
  const L = known(run),
    sought = L.find((s) => (run.seek || []).includes(s.id)),
    // somebody you have met before is more likely to be looking for you
    // and somebody you have never met has been waiting longest of all
    W = L.map((s) => ((run.pacenew || []).includes('met_' + s.id) ? 5 : run.after && mem && mem[s.id] ? 1.6 : 1)),
    tot = W.reduce((a, b) => a + b, 0);
  if (sought) return meeting(sought, run.after ? mem : {});
  let r = rnd() * tot,
    i = 0;
  while (i < L.length - 1 && (r -= W[i]) > 0) i++;
  return meeting(L[i] || STRANGERS[0], run.after ? mem : {});
}
export function remember(mem, q, fx) {
  const m = mem[q.id] || { n: 0, fx: [] };
  mem[q.id] = { n: m.n + 1, fx: [...m.fx, fx].slice(-4) };
  return mem;
}
// outcomes that data.js does not have. Same contract as resolve() in run.js
export function later(sim, run, fx, rnd) {
  const p = sim.p,
    K = (p.perk = p.perk || {}),
    hurt = (n) => (p.hp = Math.max(1, p.hp - n)),
    big = (n) => {
      p.max = Math.max(40, p.max + n);
      p.hp = Math.min(p.max, p.hp + Math.max(0, n));
    },
    help = (w) => (run.help = [...(run.help || []), w]),
    charge = () => (p.meter = Math.min(sim.meterCap, p.meter + 1)),
    deep = () => {
      const L = DEEP.filter((m) => !p.mut[m.id]);
      if (!L.length) return (big(20), 'It was only a jar. +20 maximum health.');
      const m = L[(rnd() * L.length) | 0];
      p.mut[m.id] = 1;
      return `You now have ${m.name}. ${m.desc}`;
    };
  switch (fx) {
    case 'friends':
      hurt(15);
      help('reedling');
      break;
    case 'groove':
      hurt(15);
      p.whet++;
      break;
    case 'max15':
      big(15);
      break;
    case 'heal40':
      sim.heal(40);
      break;
    case 'bowl':
      hurt(20);
      run.bowl = 1;
      break;
    case 'eye':
      if (p.mut.eye) big(20);
      else p.mut.eye = 1;
      break;
    case 'getup':
      if (p.mut.hearts) big(25);
      else p.mut.hearts = 1;
      break;
    case 'round':
      hurt(40);
      p.max += 30;
      break;
    case 'chargeheal':
      charge();
      sim.heal(25);
      break;
    case 'fullcharge':
      charge();
      sim.heal(999);
      break;
    case 'trade15':
      big(-15);
      return deep();
    case 'jar':
      return deep();
    case 'amend':
      p.whet--;
      p.curse = (p.curse || 0) - 1;
      break;
    case 'both':
      big(35);
      hurt(35);
      break;
    case 'cup':
      big(10);
      charge();
      return 'You have one more art charge, and slightly more of you. You did not see it happen.';
    case 'barnacles':
      help('barnacle');
      break;
    case 'stilt':
      help('stilt');
      break;
    case 'dig':
      hurt(15);
      p.max += 25;
      break;
    case 'shake':
      help('hand');
      break;
    case 'loaf':
      run.loaf = 1;
      break;
    case 'sandalsbuy':
      hurt(20);
      K.sandals = 1;
      break;
    case 'sandals':
      K.sandals = 1;
      break;
    case 'wavelet':
      K.wave = 1;
      break;
    case 'count':
      p.whet += 2;
      run.skip = 1;
      break;
    // the table laid for four
    case 'pie_small':
      help('chick');
      break;
    case 'pie_old':
      run.tip = 1;
      break;
    case 'pie_me':
      big(25);
      sim.heal(999);
      break;
    case 'pie_nobody':
      run.plate = 1;
      break;
    // under the step
    case 'name':
      K.ear = (K.ear || 0) + 2;
      break;
    case 'scarf':
      big(20);
      sim.heal(999);
      break;
    case 'how':
      p.meter = sim.meterCap;
      break;
  }
  return null;
}
