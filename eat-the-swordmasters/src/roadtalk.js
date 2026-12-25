// Everything said along the coast. No DOM. The house voice: short, dry, and nobody remarks on anything.
import { MASTERS } from './data.js';
import { hello as before } from './pacefolk.js';
import { TALK, MOMENTS, GIFTS } from './shoretalk.js';
import { ROADGIFTS } from './roaddata.js';
import { NAG } from './longtalk.js';
import { ROADNAG } from './roadwants.js';
Object.assign(GIFTS, ROADGIFTS);
Object.assign(NAG, ROADNAG);

// ------------------------------------------------------------------ setting out
export const FIRST = [
  'Somebody has dragged a raft up the sand in the night. It has been built by several people, none with the right number of hands.',
  'The stair goes up. This goes along.',
  'Nobody knows what is along there. Everybody agrees that you should wear something.',
];
export const RAFT = {
  name: 'A raft',
  first: 'It was not there yesterday',
  again: 'It goes along. It does not go up',
  half: 'It is still packed',
};
// one line as you push off, for how things stand
export const OFF = [
  'You look back once. The shore is waving. It is mostly Little Marrow, and the washing.',
  'The water is very quiet this morning, as if it were trying to remember something.',
  'You have packed for one night. You have packed badly.',
];
// ------------------------------------------------------------------ what comes along behind
// by how many places away it is. It has not seen you yet, or it has
export const NEAR = {
  far: [
    'The sea is a long way out. It has gone to look for something.',
    'Behind you, the tide goes into every cave, one after another, and comes out again.',
    'Somebody a long way back is calling a name. It is not a name you have ever used.',
    'It has got as far as the last place. It is going through the drawers.',
  ],
  mid: [
    'It has found your footprints. It is putting its foot in each one.',
    'It has stopped to tidy up where you slept.',
    'You can hear it asking the gulls. The gulls are being no help at all.',
    'It has picked up a hat, in case the hat was yours.',
  ],
  near: [
    'It has come round the headland. It has both eyes open.',
    'It is one place behind you, holding a sandwich.',
    'It has seen somebody with too many arms. It is trying not to run.',
  ],
  here: [
    'It is here. It has wiped its feet.',
    'It is sitting beside you. It has not said anything. It keeps looking at how thin you are.',
    'It is here. It has brought your other scarf. You did not have another scarf.',
  ],
};
export const nearness = (g) => (g < 0.6 ? 'here' : g < 1.8 ? 'near' : g < 3.2 ? 'mid' : 'far');
// it has picked you up. {m} is whatever it is looking after
export const CARRIED = [
  ['“There,” it says. “There. I have got you.” It does have you. It is like being held by a very large cold hand with no bones in it.', '“We will just go back a little way,” it says. “Until you feel better.”'], // prettier-ignore
  ['It does not ask who hit you. It looks at them for some time, and then it goes round them.', 'You are carried past two places you have already been. They look different from lying down.'], // prettier-ignore
  ['“You were very brave,” it says, in the voice of somebody who was not watching.', 'It puts you down somewhere soft.'],
  ['You say that you can walk. “I know,” it says, and does not put you down.', 'You wake up tucked in, extremely tightly, under a wet flag.'], // prettier-ignore
  ['“This is what comes of going off,” it says.', 'It thinks about that. “I went off once,” it says. “I came back twice. I do not think I am allowed to stop.”'], // prettier-ignore
];
export const KEEPS = (name) => `It has put your ${name} somewhere safe. It will not say where. It pats itself.`;
export const KEEPSNONE = 'It looks for something of yours to put somewhere safe. You have nothing left that comes off.';
// ------------------------------------------------------------------ nobody about, and things on the sand
export const QUIET = [
  ['There is nobody here. There is a kettle, and it is warm.', 'You sit beside it until it is not.'],
  ['You practise being somebody who is only passing.', 'A crab watches you do it. It has been passing for eleven years.'],
  ['The sea has left a line of small stones, biggest to smallest.', 'You put one of them out of order. You think about it for the rest of the evening.'], // prettier-ignore
  ['You sleep. You dream about the shore, and the shore is asleep as well.', 'In the morning there is a second dent in the sand, much larger, next to yours.'], // prettier-ignore
  ['Somebody has written HELLO in very large letters, for somebody very far away.', 'You write it again underneath, smaller, for somebody nearer.'], // prettier-ignore
];
export const WASHED = {
  yours: (name) => [
    'There is a parcel on the sand. It has been done up with weed, by somebody with no fingers and a great deal of time.',
    `It is your ${name}. It has been washed, and folded.`,
  ],
  none: [
    ['There is a parcel on the sand. It is a jumper. It is knitted out of rope, and has nine arms.', 'You have eight. It is very nearly right.'], // prettier-ignore
    ['There is a jar on the sand. There is a label. FOR THE JOURNEY.', 'It is full of sea. You drink it, so as not to be rude.'],
    ['There is a sandwich on the sand. It has been cut into triangles.', 'You look round. There is only the sea, looking somewhere else.'], // prettier-ignore
  ],
};
// ------------------------------------------------------------------ people along the way
// c: { is(k) lives on the shore, ate(k), road, p, n journeys } fx(sim, run) does it. k: whose body. Traces have none
const heal = (n) => (S) => S.heal(n),
  whet = (n) => (S) => (S.p.whet += n),
  round = (n) => (S) => ((S.p.max += n), (S.p.hp += n)),
  charge = (S) => (S.p.meter = Math.min(S.meterCap, S.p.meter + 1)),
  back = (n) => (S, run) => (run.road.sea = Math.max(-2, run.road.sea - n));
export const MEET = [
  {
    id: 'reed',
    k: 'reed',
    if: (c) => c.is('reed'),
    name: 'Mother Reed, wading',
    text: ['She is up to her knee. She has walked here from the shore. She appears to have done it by not stopping.', '“I was not following you,” she says. “I was standing, and it went on.”'], // prettier-ignore
    opts: [
      {
        t: 'Stand with her',
        d: 'Heal 40.',
        fx: heal(40),
        then: 'You stand. The water goes past both of you, looking for somebody.',
      },
      { t: 'Ask what is behind you', d: 'The sea falls two places back.', fx: back(2), then: 'She turns round and looks at it, with one eye, for a long time. It remembers something it had to do elsewhere.' }, // prettier-ignore
    ],
  },
  {
    id: 'puppet',
    k: 'puppet',
    if: (c) => c.is('puppet'),
    name: 'Little Marrow, a long way from home',
    text: ['“Hello! I walked ALL THE WAY! I only fell down thirty times!”', '“Forty-one, dear,” says somebody above the clouds.'],
    opts: [
      { t: 'Fall down with him', d: '+20 maximum health.', fx: round(20), then: 'You fall down. He shows you how to do it properly. It is all in deciding to.' }, // prettier-ignore
      { t: 'Ask him to show you the foot', d: 'Your blade cuts 12% harder.', fx: whet(1), then: 'He puts it down. He puts it down so well that you both look at it, and then at the other one.' }, // prettier-ignore
    ],
  },
  {
    id: 'cook',
    k: 'cook',
    if: (c) => c.is('cook'),
    name: 'Auntie Salt, with a basket',
    text: ['“You went without lunch,” she says. She is soaked to the lid. “I am not here about you. I am here about the lunch.”'],
    opts: [
      { t: 'Eat it now', d: 'Heal fully.', fx: heal(999), then: 'She watches until it is gone. Then she watches the sea. “That one could do with feeding too,” she says.' }, // prettier-ignore
      { t: 'Put it down for whoever is behind you', d: 'The sea falls three places back. +10 maximum health.', fx: (S, r) => (back(3)(S, r), round(10)(S)), then: 'You leave it on a rock. When you look back, the sea is sitting next to it, reading the label.' }, // prettier-ignore
    ],
  },
  {
    id: 'toad',
    k: 'toad',
    if: (c) => c.is('toad'),
    name: 'Old Verdict, in the way',
    text: ['He is sitting across the whole path. He says that he set out before you were born, in order to be here now.', '“Two of you want the same thing,” he says. “You to go. It to have you back. I shall need to hear both sides.”'], // prettier-ignore
    opts: [
      { t: 'Give your side', d: 'Gain one art charge, and heal 25.', fx: (S) => (charge(S), S.heal(25)), then: 'You say that you live somewhere now. He writes it down. “Good,” he says. “That is nearly an argument.”' }, // prettier-ignore
      { t: 'Give the other side', d: '+15 maximum health.', fx: round(15), then: 'You say that it only noticed because there was a gap. It is quiet for a while. “Yes,” he says. “I thought you would be better at that one.”' }, // prettier-ignore
    ],
  },
  {
    id: 'lamp',
    k: 'lamp',
    if: (c) => c.is('lamp'),
    name: 'The Lantern Duelist, being a lighthouse',
    text: [
      '“Somebody ought to,” they say. They are standing on a rock with the lantern held up, turning, very slowly, on one toe.',
    ],
    opts: [
      { t: 'Take a turn', d: 'You hold one more art charge.', fx: (S) => (S.p.meterMax < 5 ? S.p.meterMax++ : S.p.whet++, charge(S)), then: 'You hold it up. Far out, something enormous stops, and looks at the light, and does not come any closer. It only looks.' }, // prettier-ignore
      { t: 'Ask them to put it out', d: 'The sea loses you. It falls four places back.', fx: back(4), then: 'It goes dark. You hear it go by, quite close, feeling along the rocks and saying “Excuse me” to each of them.' }, // prettier-ignore
    ],
  },
  {
    id: 'moth',
    k: 'moth',
    if: (c) => c.is('moth'),
    name: 'The Understudy, on tour',
    text: ['There is a stage made of two fish crates. She is playing the sea. She is also playing you.', '“I have not got the ending,” she says. “Which of them goes home?”'], // prettier-ignore
    opts: [
      { t: '“Neither.”', d: 'Your parry window is wider.', fx: (S) => ((S.p.perk = S.p.perk || {}), (S.p.perk.ear = (S.p.perk.ear || 0) + 1)), then: 'She plays it that way. They stand on either side of a very small beach, listening.' }, // prettier-ignore
      {
        t: '“Both.”',
        d: 'Heal 50.',
        fx: heal(50),
        then: '“You cannot have both,” she says. Then she stops, with one wing out. “Can you?”',
      },
    ],
  },
  {
    id: 'abbot',
    k: 'abbot',
    if: (c) => c.is('abbot'),
    name: 'The Abbot of Shells, with the door open',
    text: ['He is letting the wind go through him, and leaning a little, to get the low note.', '“It has been asking after you,” he says. “I said I had seen you. I am sorry. I am out of practice at lying. I was a monk.”'], // prettier-ignore
    opts: [
      { t: 'Hum with him', d: 'Heal 35 and gain an art charge.', fx: (S) => (S.heal(35), charge(S)), then: 'There is a second part. You did not know that you knew it.' }, // prettier-ignore
      { t: 'Borrow his shell for an hour', d: '+25 maximum health.', fx: round(25), then: 'It is enormous in there. Somebody has left a baker’s address on the wall.' }, // prettier-ignore
    ],
  },
  {
    id: 'thread',
    k: 'thread',
    if: (c) => c.is('thread'),
    name: 'The Twice-Born, each on a rock',
    text: ['They are on two rocks, forty yards apart, and each of them is holding one end of a string.', '“We are practising,” says the one on the left. It takes a while to reach the one on the right.'], // prettier-ignore
    opts: [
      { t: 'Pull the string', d: 'Your blade cuts 12% harder.', fx: whet(1), then: 'They both look up. They both wave. They are not at the same time, and nobody minds.' }, // prettier-ignore
      {
        t: 'Ask who let go first',
        d: 'Heal 40.',
        fx: heal(40),
        then: '“Nobody let go,” they say. “That is what the string is for.”',
      },
    ],
  },
  // where somebody would have been
  {
    id: 'gap',
    k: null,
    if: (c) => c.gone.length > 0,
    name: 'A place laid for somebody',
    text: (c) => [`There is a picnic for two, and a card with a name on it. The name is ${MASTERS[c.gone[0]].name}.`, 'The tea has gone cold. It is a good cup. You have a feeling that you used to take it with less milk.'], // prettier-ignore
    opts: [
      { t: 'Sit down, and be them for a while', d: 'Heal fully.', fx: heal(999), then: 'Something in you pours. It does it very well. You wait until dark, in case anybody comes.' }, // prettier-ignore
      { t: 'Write on the card', d: '+20 maximum health.', fx: round(20), then: 'You write: could not come. Then you write: sorry. Then you sign it, and it takes you a minute to think whose name.' }, // prettier-ignore
    ],
  },
  {
    id: 'postman',
    k: 'spear',
    if: () => true,
    name: 'A stilt with a bag',
    text: ['“I have a letter for Dear Sir,” it says. “Everybody I ask says it is not them.”'],
    opts: [
      { t: 'Say that it is you', d: 'Your blade cuts 24% harder. Everything hurts you 12% more.', fx: (S) => ((S.p.whet += 2), (S.p.curse = (S.p.curse || 0) + 1)), then: 'It says: I waited in on Tuesday. It says that forty times. You feel terrible, and rather sharp.' }, // prettier-ignore
      {
        t: 'Point along the coast',
        d: 'Gain an art charge. Heal 20.',
        fx: (S) => (charge(S), S.heal(20)),
        then: '“Oh, HIM,” says the stilt. “He never has any stamps.”',
      },
    ],
  },
  {
    id: 'lifeboat',
    k: 'clam',
    if: () => true,
    name: 'A snapper, keeping watch',
    text: ['“I watch the sea,” it says. “In case somebody is in trouble in it.”', '“And lately,” it says, “I have been thinking it is the other way about.”'], // prettier-ignore
    opts: [
      { t: 'Keep watch with it', d: 'The sea falls two places back. Heal 20.', fx: (S, r) => (back(2)(S, r), S.heal(20)), then: 'The sea notices that it is being looked at, and goes and stands behind an island.' }, // prettier-ignore
      { t: 'Ask what trouble', d: '+15 maximum health.', fx: round(15), then: '“It keeps coming in and looking round and going out again,” says the snapper. “You tell me.”' }, // prettier-ignore
    ],
  },
  {
    id: 'elder',
    k: 'elder',
    if: (c) => c.n > 0,
    name: 'Somebody your own shape',
    text: ['It is sitting at the edge with its back to you, the way you sit.', '“Has it asked you yet?” it says. “It asked me. I said I was busy.”'], // prettier-ignore
    opts: [
      { t: '“What did it say?”', d: 'Heal fully.', fx: heal(999), then: '“It said: all right. It said it would wait.” It looks at the water. “I ought to write.”' }, // prettier-ignore
      { t: '“Were you?”', d: 'Your blade cuts 12% harder. +10 maximum health.', fx: (S) => (whet(1)(S), round(10)(S)), then: 'It thinks about this until the tide turns. “No,” it says.' }, // prettier-ignore
    ],
  },
];
export function someone(rnd, run, c) {
  const L = MEET.filter((m) => !(run.met || []).includes('r_' + m.id) && m.if(c)),
    home = L.filter((m) => m.id in MASTERS),
    P = home.length && rnd() < 0.6 ? home : L.length ? L : MEET.filter((m) => m.if(c));
  return P[(rnd() * P.length) | 0];
}
// ------------------------------------------------------------------ what the masters out here have heard
// by whoever you met before them on this journey, and what you did. Then by what they remember of you
export const HEARDOUT = {
  horse: {
    pen: {
      ate: ['He used to write to me. “Come at once.” I came at once. It was always the wrong Tuesday.', 'There was nothing today. So I came to see why.'], // prettier-ignore
      spared: ['I had a letter! It says: “She starts with the left. Do be kind.”', 'It is about me. I have read it four times. Left, then.'], // prettier-ignore
    },
    house: {
      ate: [
        'There was a light I used to steer by. Upstairs, on the left.',
        'I went past where it was twice, just now, at speed.',
      ],
      spared: ['She says you left your scarf. She says it as if she had won something.', 'I have never left anything anywhere. I have only ever arrived.'], // prettier-ignore
    },
    past: {
      ate: ['I had a feeling I was needed inside something.', 'It was very dark, and I was there the whole time. Shall we?'],
      spared: ['You said Thursday! It is not Thursday. I thought I would be early.', 'Show me where you want me to stand.'],
    },
  },
  pen: {
    horse: {
      ate: ['One hears hooves, of an evening. One gets used to it. One puts it in a letter.', 'I have had to cross out a whole paragraph.'], // prettier-ignore
      spared: ['She galloped through here an hour ago, shouting that somebody had said Thursday.', 'I have never known her so punctual. Your serve.'], // prettier-ignore
    },
    house: {
      ate: ['There was a woman who wrote to say she had a room. Every spring. I never answered.', 'I was going to. I had the pen in my hand.'], // prettier-ignore
      spared: ['She writes that you had an egg. She writes three pages about the egg.', 'I should think you know what that means. I had to have it explained.'], // prettier-ignore
    },
    past: {
      ate: ['Dear Sir. Further to your eating me.', 'I note that I was not consulted. Yours, and so on. Shall we?'],
      spared: ['I had your letter. All of it. I have made some corrections, and I am keeping it.', 'Let us see if your backhand has improved.'], // prettier-ignore
    },
  },
  house: {
    horse: {
      ate: ['She never would come in. She would stop at the gate and say she was expected somewhere.', 'She was. It was here. I had done a carrot.'], // prettier-ignore
      spared: ['A horse came through my front room this morning, thanking me.', 'She did not break anything. She has never been in a house before. She was so careful it took her an hour.'], // prettier-ignore
    },
    pen: {
      ate: ['The postman says there is no more post from that side. Forty years I have been writing to that crab.', 'He never answered. But it was him not answering, you see.'], // prettier-ignore
      spared: ['He answered.', 'He wants to know what the egg was like. FORTY YEARS. Wipe your feet.'],
    },
    past: {
      ate: ['You have been here before. You left without paying, and you took the house.', 'I have had to start again from the doorstep.'], // prettier-ignore
      spared: ['Your scarf is on the hook. I have not moved it. I have dusted round it.', 'You will be wanting your usual.'],
    },
  },
  rest: {
    any: [
      [
        'There you are.',
        'Look at you. You have gone all to arms. Come on. Everybody is waiting. It is only me, but I am a great many.',
      ],
      ['There you are.', 'You came a long way to be found. I would have come to you. I was coming to you.'],
      ['There you are. You have been here before. You showed me something.', 'Show me again. I think I have been doing it. I would like to be sure.'], // prettier-ignore
    ],
    kept: 'I have your things. I kept them dry. You have no idea how difficult that was.',
    ate: (n) => `You have ${n} ${n === 1 ? 'person' : 'people'} in you. No, I am not cross. Were you warm enough?`,
    none: 'And you have not eaten anybody? All this way? You must be starving.',
  },
};
export function hello(k, run, led, o) {
  const H = HEARDOUT[k],
    m = (led.m || {})[k];
  if (k === 'rest') {
    const i = (led.road || {}).done ? 2 : run.road.taken ? 0 : 1,
      n = Object.keys(led.m || {}).filter((q) => (led.m[q] || {}).ate).length + 0,
      L = H.any[i].slice();
    if (run.road.kept.length) L.splice(1, i === 2 ? 0 : 1, H.kept);
    else if (i === 1) L[1] = n ? H.ate(n) : H.none;
    return L;
  }
  const me = before(led, k); // on the stair, once
  if (me) return me;
  if (o && H[o.k]) return H[o.k][o.how];
  if (m && m.ate + m.spared) return H.past[m.ate > m.spared ? 'ate' : 'spared'];
  return MASTERS[k].intro;
}
// said as it is beaten, a phase at a time
export const RESTPHASE = ['Come and sit in the middle', 'It is just along here. It is not far'];
// ------------------------------------------------------------------ the end of the road
export const END = {
  down: 'Oh. You are not lost. I had thought you were lost. I have been so quick.',
  name: 'The Rest of You',
  go: { t: 'Go in', d: 'It has kept your place.' },
  stay: { t: 'Stay out', d: 'You left the soup on.' },
  title: 'There and Back',
  cards: (went, again) => [
    ...(went
      ? [
          'You go in. It closes over your head, and it is exactly as you left it. There is nobody in it.',
          '“There,” it says. “Now you are all right.” You are. You stay until morning.',
          'In the morning you come out again. It had not known that you could do both.',
        ]
      : [
          'You stay where you are. So it goes. It goes a very long way out, further than anybody has ever seen.',
          'There are things down there that nobody has looked at in years. A kettle. A gate. All of your footprints, in order.',
          'Then, because of what it is, it comes back. It had not known that it could do both.',
        ]),
    'You show it again, so that it will remember. There. And back. It takes to it at once.',
    again
      ? 'It walks you home, as far as the rocks. It knows the way now. It only likes to be asked.'
      : 'It comes in to the shore twice a day now. It wipes its feet all the way up the sand. It never stays, and it has not once not come back.', // prettier-ignore
  ],
  after: (n) =>
    n ? 'It will be in again this evening.' : 'The sea comes in to the shore now, and goes out again. It leaves things.',
};
// ------------------------------------------------------------------ and on the stair
export const LODGING = { name: 'A room to let', gives: 'Heal everything, one art charge', desc: 'There is a house on the landing. It is out of breath.' }; // prettier-ignore
export const LODGED = [
  ['She has come up all those stairs, on those knees. “I was passing,” she says.', 'There is an egg. The towel has your name on it. She has guessed at the spelling.'], // prettier-ignore
  ['You sleep in a bed. You did not know that you folded.', 'In the morning she has turned the card in the window to face the stair, so that you will know where it is.'], // prettier-ignore
  ['“You will be wanting the back room,” she says. “It is quieter. It only has the one ghost.”', 'It is a very tidy ghost. It has left you half of the blanket.'], // prettier-ignore
  ['She will not hear of money. You had not thought of money.', 'You do the washing up. Somebody above you is walking up and down, sharpening something. She bangs on the ceiling with a broom.'], // prettier-ignore
];
export const POSTED = [
  ['There is a letter by the pool, under a stone. It is addressed to you, Care Of The Stair.', '“Dear You,” it says. “Elbow. Yours, and so on. P.S. How does one stop?”'], // prettier-ignore
  ['There is a letter by the pool. It has come up four floors by itself, one step at a time, on a gust.', '“I find I have nothing to report,” it says, for eleven pages.'], // prettier-ignore
  ['There is a letter by the pool. It has been answered already, by somebody else, in the margins, rather well.', 'You add a line at the bottom, and leave it for whoever is next.'], // prettier-ignore
];
// ------------------------------------------------------------------ on the shore, afterwards
// it comes in every other day. These are read out in order, one a visit
export const VISITS = [
  ['*It has come in as far as the rocks. It has not come any further. It is waiting to be noticed.*', 'I was passing.', '*It is the sea.*'], // prettier-ignore
  [
    'I went out. All the way. Then I thought of you, and I came back.',
    'And then I went out AGAIN.',
    '*It is extremely pleased.*',
  ],
  ['There is somebody sitting on your bottom step. With nine hats.', 'I know them. I have been looking for them as well.', '*It does not say how long.*'], // prettier-ignore
  ['Are you eating?', { ask: [['"Yes."', ['You are thin.', '*You are not thin. You have never been thin. You are mostly soup.*']], ['"Everybody."', ['Well. As long as it is hot.']]] }], // prettier-ignore
  ['I was not going to come today.', 'I thought, let them get on. I got as far as the horizon.', '*It looks at its feet, which are everywhere.*', 'It is further back than it is there. Have you noticed that?'], // prettier-ignore
  ['The one on one leg stands in me every morning. She has never once said thank you.', 'It is very restful.'],
  ['I had a dream that you were small, and I knew where you were.', '*It goes out a little way, and comes in again.*', 'I like this better. I get to see your face.'], // prettier-ignore
];
export const VISITSMALL = ['I will not stay.', 'I brought it back. I had only borrowed it.', 'You have moved the raft. I noticed. I did not say anything.', 'In. Out. You see? I have been practising.']; // prettier-ignore
export const LEFT = [
  ['Something the sea has left', 'It is a spoon. It is not one of ours. It is now.', 'heal'],
  ['Something the sea has left', 'It is half a letter. “Yours, always,” it says, and then the paper stops.', 'charge'],
  [
    'Something the sea has left',
    'It is a very smooth stone. It has been thinking about this one for nine hundred years.',
    'whet',
  ],
];

// what the people who already live there make of it
for (const [k, L] of Object.entries({
  reed: [
    'It asked me if I minded. The sea did. In a hundred years it had not once asked.',
    'I said that I would think about it. I let it stand there.',
  ],
  toad: ['I have found for both of you.', 'You may go. It may miss you. Costs to be shared.'],
  abbot: ['It knocked. It has been hitting me since I was nine, and this morning it knocked.', '*He is still holding the door.*'],
  cook: [
    'It had three bowls. It put the whole beach down each time and picked it up again.',
    'It wiped the spoon. SOMEBODY brought that up nicely.',
  ],
  thread: ['It went out this morning.', '2:It came back.', 'We held the string the whole time, in case. Neither end moved.'],
  puppet: ['The SEA came! It waved! It is ALL waves!', '2:Yes, dear. Wave back.'],
  lamp: [
    'It stopped at the edge of the light, and asked if it was for anybody.',
    'I said, for whoever is out there. It went out there, to see.',
  ],
  moth: [
    'It cried at the ending. There were rock pools in the front row.',
    'I have changed the ending. They both go home. It is not the same home. Nobody has noticed. I am a genius.',
  ],
  first: [
    'It came up and stood by the chair. It did not say anything about how long it had been.',
    '*It pulls at something on the arm of the chair.*',
    'I said that I had been busy. It said, I know. It said, you look well.',
  ],
}))
  // prettier-ignore
  if (TALK[k]) TALK[k].on.end.tide = L;
Object.assign(TALK, {
  horse: {
    here: 'Somebody has arrived, at speed, and is standing very still',
    steps: [
      ['I am here!', '*Nothing is happening.*', 'I am very early. It is quite all right. I shall wait here and be ready.'],
      ['Has anything happened?', 'No, no. I am not hoping. I am only asking in case it happened quietly.'],
      ['When I was small they told me: the cavalry will come.', 'I looked and looked. In the end I thought, well. It must be me.'], // prettier-ignore
      [
        'You have noticed the saddle.',
        { ask: [['"Who is it for?"', ['I had it made. In case.', 'I ordered it in a medium.'], 'saddle'], ['"What saddle?"', ['*She looks at you for some time.*', 'You are very kind. It squeaks, I know it does.']]] }, // prettier-ignore
      ],
      [
        'Somebody dropped a spoon this morning and I was THERE.',
        'I had it before it landed. Everybody clapped. It was the best day.',
      ],
      ['This came off. They say it is lucky. It has only ever been on me, so I could not tell you.', { gift: 'shoe' }],
      ['I used to be late for everything. There were battles that had been over for years.', 'I would gallop up, and there would be a field, and some cows.', 'I got to know the cows.'], // prettier-ignore
      ['The little wooden one asked if he could sit up here.', '*She says it as though it were nothing.*', 'He fell off. He fell off four times. We are going again tomorrow.'], // prettier-ignore
      ['I slept through something. An alarm. It was only the soup.', 'I have never slept through anything in my life.', '*She lies down, to see if she can do it again.*'], // prettier-ignore
      ['If there is ever nothing the matter,', '*she thinks about how to put it*', 'could I come then as well?'],
    ],
    small: ['Is it now?', 'I could be there in four seconds. Wherever it is.', 'I went to the end of the beach and back. Nothing to report.', 'Somebody sneezed. It was handled.', 'I am at ease. Look how at ease I am.'], // prettier-ignore
    cut: ['WHERE?', 'Oh. Practice. I had got as far as the rocks.'],
    on: {
      back: ['You ate me. I was in there and I could hear your heart, and I thought: hold on, I am coming.', 'It was only going. That is what they do. I did not know that they never stop.'], // prettier-ignore
      died: ['You were in trouble and I was HERE.', '*She has worn a groove in the sand, all the way round.*'],
      clean: ['Not hurt at all. Well! Good.', '*She unpacks the bandages. She packs them again.*', 'Good!'],
      ate: {
        pen: ['Nobody writes “come at once” now. I check the box anyway. On the way past.'],
        house: ['There was going to be a stable. She had measured me for it with a tea towel.'],
        any: ['I did not get there in time. It was forty feet away.', 'I was looking the other way. I was watching the road.'],
      },
      blade: { needle: ['That is a lance for somebody indoors.'] },
      end: {
        tide: [
          'You went to the very end and I was not sent for.',
          'So it went WELL? It went well. Then I am so glad that I was not there.',
        ],
      },
      full: ['There are so many people here that something is bound to happen.', 'I have a rota.'],
    },
  },
  pen: {
    here: 'Somebody has sent a letter ahead, to say that he will not be staying',
    steps: [
      ['Dear', '*He stops.*', 'I am afraid I have not done this out loud before. How does one start?'],
      [
        'I shall write it down for you. It is quicker.',
        '*It is not quicker. You sit there until lunch.*',
        '“Good morning,” it says.',
      ],
      [
        'You may have wondered whom I was playing.',
        'A gentleman on the other side of the hole. We never met. He had a very good second letter.',
        'One day it did not come back over. I assumed that he was thinking.',
      ],
      [
        'Forty years is a long time to think.',
        { ask: [['"Perhaps he moved."', ['*He takes his glass out, and polishes it, and puts it back in.*', 'Yes. Yes, I expect he had to move.'], 'moved'], ['"Perhaps it was lost."', ['In the post?', '*He is very quiet.*', 'It is what I tell people. I had not thought that it might be true.'], 'lost']] }, // prettier-ignore
      ],
      ['One of the reedlings has asked me to teach it to write. It has written “ELBOW”.', 'I have had it framed.'],
      ['I happen to have one left over. You need only lick it.', 'You will find that everything tastes of glue for a bit.', { gift: 'stamp' }], // prettier-ignore
      ['The large green gentleman and I have begun a game. I have served.', 'He says that he will let me know.', '*He could not be happier.*'], // prettier-ignore
      ['I have been answering the old ones. All of them. I found that I had some of his as well, that I had never opened.', 'I was afraid it would say that he had won.'], // prettier-ignore
      ['*There is one envelope that he keeps turning over.*', 'It does not say who won.', 'It says: are you there?'],
      ['I wrote back.', 'I put: yes.', 'I do not suppose that it matters where one sends it.'],
    ],
    small: ['Yours sincerely.', 'I have marked your last sentence. It was very nearly a sentence.', 'I am between letters.', 'Did you want something? You may put it in writing.', 'P.S. Good morning.'], // prettier-ignore
    cut: ['Out.', 'In. Just. I saw chalk.'],
    on: {
      back: ['With reference to my being eaten.', 'There were nine other people in there, and not one of them had any paper.'],
      died: ['I had a card printed. “Sorry to hear that you fell down.” I have ordered a ream.'],
      clean: ['A clean sheet. I have never had one. I always want to write on it.'],
      ate: {
        horse: ['I used to send for her when I was lonely. I put “emergency”. It was not a lie.'],
        house: ['She wrote to me every spring for forty years, and I have now read them all.', 'I had thought there would be more time to be embarrassed.'], // prettier-ignore
        toad: ['It was his turn.', 'I shall keep the board set up.'],
        any: ['I have written to them. Care of you.'],
      },
      blade: { wick: ['Kindly keep that away from the letters.'] },
      end: { tide: ['It came up the beach to me and it said “Are there any for me?”', 'I have never been asked that before by something that size. I wrote it one on the spot.'] }, // prettier-ignore
      full: ['It is quite impossible to write with all this talking.', '*He has moved his desk into the middle of it.*'],
    },
  },
  house: {
    here: 'There is a house here. There was not a house here',
    steps: [
      ['I have only stopped to let my legs rest.', 'If anybody wanted a room, I suppose there is one.'],
      ['*There is a card in the window. It says VACANCY. She has written underneath, smaller: no hurry.*'],
      ['People used to come for the week. Buckets. Sand in the beds.', 'Then the sea came up a bit and it was only the ones who had missed the boat.', 'I liked those best. They were so pleased to see a light on.'], // prettier-ignore
      [
        'They always say they will write.',
        { ask: [['"Did they?"', ['There was one. It said: thank you for the egg.', 'It is over the fireplace. Do not look at it, I shall be embarrassed.'], 'egg'], ['"I will write."', ['*The curtain moves.*', 'You live forty feet away.', 'You may put it through the door.'], 'willwrite']] }, // prettier-ignore
      ],
      ['Somebody came in the night. I heard the stairs. I did not say anything. In the morning there was a pair of sandals on the mat, side by side.', 'Nobody has the room at the back now. I leave the lamp on.'], // prettier-ignore
      ['You will want this. It is the good soap. I had been keeping it for a guest.', { gift: 'soap' }],
      ['I put my foot through the floor of the sea once.', 'I have been a bit careful where I tread, ever since. You had not noticed? You had to be stood right in the way.'], // prettier-ignore
      ['It is half past nine, and there are people talking in my front room, and somebody has put their feet on the chair.', 'I went and stood in the kitchen for a minute.'], // prettier-ignore
      ['*The card in the window says NO VACANCY.*', 'It is a mistake. I must have turned it round when I was dusting.', '*She does not turn it back.*'], // prettier-ignore
      ['I used to think that a full house was one where nobody left.', 'Off you go. Go on. Your scarf is on the hook.'],
    ],
    small: ['Mind the step. It is me.', 'There is hot water between six and ten past.', 'Shoes.', 'I am not looking out of the window. I am airing the curtain.', 'Will you be in for supper? I only ask.'], // prettier-ignore
    cut: ['Not near the glass.', 'If you want something to beat, there is a rug.'],
    on: {
      back: [
        'You ate the whole house. With the kettle on.',
        'I have been over you with a cloth, from the inside. You are welcome.',
      ],
      died: ['You will catch your death. You HAVE caught your death. Sit down.'],
      clean: ['Home, in one piece, and not a mark on you.', 'I have changed the sheets for nothing. Good.'],
      ate: {
        horse: ['I had cleared out the coal shed. I had put straw down.', 'I do not know what I am going to do with a carrot.'],
        pen: ['I went to the box this morning. I had my good shawl on.'],
        cook: ['That was a proper kitchen, that woman. I could have learned something. I was going to ask her in for a cup of something.'], // prettier-ignore
        any: ['I have stripped the bed. You can hear when a room is not going to be slept in.'],
      },
      blade: { penance: ['You could prop a door with that. You could prop several.'] },
      end: { tide: ['It knocked. The SEA. It said, was it too late to see a room.', 'It cannot get up the stairs, bless it. It has the ground floor. It has had it before.'] }, // prettier-ignore
      full: ['I have run out of eggs.', '*She has never in her life sounded so happy.*'],
    },
  },
  rest: {
    here: 'The tide is in',
    steps: VISITS,
    small: VISITSMALL,
    cut: ['Careful. You will have somebody’s eye out. I have such a lot of them.'],
    on: { back: ['We have been through this. You went in, and you came out.'], died: ['You fell down. I saw. I did not pick you up.', '*It is very proud of that.*'], clean: ['Not a scratch. I told everybody. I told Portugal.'].map((s) => s.replace('Portugal', 'the other side')), ate: { any: ['There is one fewer on the beach. I count, you know. I have nothing else to do with the evenings.'] }, blade: {}, end: {}, full: ['It is so noisy here. I can hear it from right out. It is how I find it.'] }, // prettier-ignore
  },
});
MOMENTS.push(
  {
    id: 'horse-puppet-1',
    who: ['horse', 'puppet'],
    lines: [['puppet', 'Is that a chair?'], ['horse', 'It is a saddle.'], ['puppet', 'Is it a chair that GOES?'], ['', 'She thinks about it. Nobody has ever put it so well.'], ['horse', 'Yes.']], // prettier-ignore
  },
  {
    id: 'horse-puppet-2',
    need: 'horse-puppet-1',
    who: ['puppet', 'horse'],
    lines: [['puppet', 'I am the cavalry!'], ['horse', 'I am the cavalry.'], ['puppet2', 'Hold on with your knees, dear.'], ['puppet', 'I have only got one good one!'], ['', 'They go the whole length of the beach. It is not very fast. Everybody stops to watch it go by.']], // prettier-ignore
  },
  {
    id: 'pen-house-1',
    who: ['house', 'pen'],
    lines: [['house', 'So you can talk, then.'], ['pen', 'Madam. I must apologise for the delay in replying.'], ['house', 'It was forty letters.'], ['pen', 'Forty-one. I counted the one with only the pressed flower in it.'], ['', 'All of her curtains close at once.']], // prettier-ignore
  },
  {
    id: 'pen-house-2',
    need: 'pen-house-1',
    who: ['pen', 'house'],
    lines: [['', 'He is on the doorstep. He is holding a letter. He has walked it round himself, and it has taken him all day, because he had to go sideways.'], ['house', 'You could have just said it.'], ['pen', 'I tried. It came out as “Good morning”.'], ['house', 'Good morning.']], // prettier-ignore
  },
  {
    id: 'house-cook-1',
    who: ['house', 'cook'],
    lines: [['cook', 'You have put sugar in that.'], ['house', 'I have put a LITTLE sugar in that.'], ['', 'There is a long silence. One of them is a pot, and one of them is a house, and they are both boiling.'], ['cook', 'Give me the spoon.'], ['cook', 'Hm.'], ['cook', 'What time is breakfast?']], // prettier-ignore
  },
  {
    id: 'toad-pen-1',
    who: ['toad', 'pen'],
    lines: [['', 'There is a small white stone between them. It has been there since Monday.'], ['pen', 'It is your move, I believe.'], ['toad', 'Mm.'], ['pen', 'Take all the time you need.'], ['', 'It is the kindest thing that either of them has ever been told.']], // prettier-ignore
  },
  {
    id: 'horse-reed-1',
    who: ['reed', 'horse'],
    lines: [['horse', 'How do you do it? The not going anywhere.'], ['reed', 'You pick a place.'], ['horse', 'And then?'], ['reed', 'That is all of it.'], ['', 'The horse picks a place. She stands in it for eleven seconds. She is trembling all over.'], ['reed', 'Good. Twelve tomorrow.']], // prettier-ignore
  },
);
