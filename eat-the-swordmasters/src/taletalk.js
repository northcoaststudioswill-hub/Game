// Every word of the shape of the game: what is told when a chapter turns, what is written in the sand, what might help somebody who is stuck,
// and where you were. Words only. tale.js decides when, talepeople.js has the stories of the people on the shore.
import { LIGHT } from './liverules.js';
import { MASTERS, FLOORS, ENEMIES } from './data.js';
import { FOES } from './below.js';
const low = (k) => MASTERS[k].name.replace(/^The /, 'the '),
  list = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || ''),
  N = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  num = (n) => N[n] ?? String(n),
  floor = (f) => (FLOORS[f] || FLOORS[0]).name.replace(/^The /, 'the ');

// ---------------------------------------------------------------- turning a page. [picture, line]; the pictures are in talescenes.js
export const PAGES = {
  student: () => [
    ['wake', 'You wake up with one arm out on the sand. It has been busy without you.'],
    ['read:SHE HAD A WHISTLE|SHE WENT UP FIRST', 'It is very good handwriting. You cannot write.'],
    ['stairs', 'The one you ate was going up to look for somebody.'],
    ['stairs', 'You could ask, up there. You would have to hit them first.'],
  ],
  chair: () => [
    ['read:UP|UP|UP', 'It is pressing harder.'],
    ['stairs', 'Everybody remembers the one with the whistle. Nobody saw her come down.'],
    ['chair', 'There is one floor left. There is a chair on it, and somebody has been in the chair for a long time.'],
  ],
  water: () => [
    ['nine', 'There were nine people in the one at the top. One of them could whistle.'],
    ['read:OH', 'You go down to the sand to write it, and your arm has already heard.'],
    ['tide', 'In the morning the word is gone, and so is a yard of beach.'],
    ['tide', 'You are still hungry.'],
  ],
  raft: () => [
    ['home', 'Everything that you ever left somewhere has come back with you. It takes up less room than you would think.'],
    ['scarf', 'One thing in it is not yours. It is a red scarf, and nobody has ever worn it.'],
    ['scarf', 'She was wearing one when you ate her. This is the other one.'],
  ],
  step: () => [
    ['stephat', 'There are two hats on the bottom step. That is as far up as they can come.'],
    ['stephat', '“I had a thing to say to her,” says the one with the cough. “I was going to say it at the door.”'],
    ['stephat', 'So she tells you. It is five words long. You say it back until she stops wincing.'],
  ],
  kid: (c) => {
    const L = c.kid.last || {},
      n = L.name || 'It';
    return L.way === 'eaten'
      ? [
          ['alone', 'Your arm makes its small mistake, and waits for somebody to copy it.'],
          ['alone', 'That is two students. The first one was nobody’s fault.'],
          ['read:', 'Your arm has nothing to say to you.'],
        ]
      : [
          ['follow', `${n} makes the cut wrong in a way that you have never seen before.`],
          ['follow', 'The one you ate has taught somebody, who has taught somebody. She would have been unbearable about it.'],
          ['read:GOOD ELBOW', 'You go down to tell her. She has heard.'],
        ];
  },
  night: (c) => {
    const n = c.home.length,
      reed = c.home.includes('reed');
    return [
      n >= 3
        ? ['crowd', 'They have all come down to look at the sand. There is nowhere to stand.']
        : ['wake', 'It has written so much that you have to walk along it.'],
      reed
        ? ['crowd', '“That is her terrible R,” says Mother Reed. She reads it out. She has to do it twice.']
        : ['crowd', 'Pell reads it out. It had only ever heard her write, from inside.'],
      ['read:SHE NEVER GOT THROUGH|THE DOOR. NOR DID I|YOU HAVE MORE ARMS', 'Nobody says anything. Then somebody very small asks: what door?'],
      ['stairs', 'Everybody looks up.'],
    ];
  },
  door: (c) => {
    const b = [
      c.road.done && 'a scarf that is not yours',
      c.step.done && 'five words',
      c.kid.last && c.kid.last.way !== 'eaten' && 'somebody who will want to know how it went',
    ].filter(Boolean);
    return [
      ['chair', 'The chair at the top has its back to something.'],
      ['door', 'It is not a large door. There is cold coming out from underneath.'],
      ['door', `You have ${list(b.length ? b : ['a sword', 'eight arms'])}. It is about the right amount.`],
    ];
  },
  after: (c) => [
    !c.above && ['door', 'You go up once more. You tie the scarf to the handle, and knock, and come down again, because there is soup.'],
    ['two', 'In the morning there are no sandals by the water. Two people have gone somewhere.'],
    ['wake', 'Your arm has slept all night. It is only an arm.'],
    ['yours', 'You find a stick. It takes you until lunch.'],
    ['yours', 'The sea comes up and reads it, and goes away, and comes back.'],
  ],
}; // prettier-ignore

// ---------------------------------------------------------------- the sand: [what is written, what it means]. Eighteen letters a line, two lines
const FLOORS_LEFT = (T) => [0, 1, 2, 3].filter((f) => !T.trace[f]);
export const SAND = {
  cont: () => [['GO ON'], 'You were part of the way along the coast. The raft is still packed.'],
  up: () => [['UP'], 'The stair is right there.'],
  ask: (c, T) => {
    const f = FLOORS_LEFT(T)[0] ?? 0;
    return [['SHE HAD A WHISTLE', 'ASK THEM'], c.traces ? `Go up as far as ${floor(f)}, and ask whoever is there.` : 'Go up. The first master will have seen her go by.']; // prettier-ignore
  },
  top: () => [['UP UP UP'], 'All the way up this time. There is somebody in the chair who would know.'],
  duel: () => [['IT IS READY'], 'Your student wants to fight you properly. Go and say yes.'],
  cold: () => [['IT IS COLD'], 'A reedling at the edge of the water has gone blue. Go up to it.'],
  under: () => [['UNDER'], 'The bottom step is open. Leave the sword, and go under.'],
  knock: () => [['ANSWER IT'], 'Somebody is knocking under the bottom step. Stand by it, and parry each knock. Three times.'],
  along: () => [['NOT UP', 'ALONG'], 'There is a raft. Something along the coast has been calling.'],
  listen: (c) => [['LISTEN'], `Something knocks under the bottom step. ${c.step.heard < 2 ? 'Pools have heard it, and people sitting on the stair. Stop for them.' : 'One more pool, or one more stranger, and you will know what it wants.'}`], // prettier-ignore
  teach: () => [['SHOW IT'], 'Go and show your student something, and then take it up with you.'],
  grow: () => [['TAKE IT WITH YOU'], 'Go up again. Your student is learning from everything you do.'],
  again: (c) => [['AGAIN'], c.tide.out ? 'Go up again. The pole by the stair says how high the water is.' : 'Go up again. Things turn up after somebody has been to the top.'], // prettier-ignore
  pell: (c) => [['ASK PELL'], c.pell.part >= 3 ? 'Pell would like to fight you once more, properly.' : 'Pell was there that night. It is by the water, and it is not passing.'],
  door: () => [['THE DOOR'], 'It is behind the chair. Up, past everybody, one more time.'],
  // yours, after it is over
  f_kid: (c) => [['STUDENT'], c.kid.st === 'asking' ? 'There is another reedling at the edge of the water.' : 'Your student would like to fight you properly. When you like.'],
  f_raft: () => [['RAFT'], 'You never did go along the coast. It has not gone anywhere.'],
  f_step: () => [['STEP'], 'The bottom step is still open. Somebody is still down there.'],
  f_arc: () => [['SOMEBODY', 'WANTS YOU'], 'Somebody on the beach has something to say that is not about the weather.'],
  f_bag: () => [['DO NOT FORGET'], 'You said that you would take something up.'],
  f_tide: (c) => [['HIGHER'], `The water has been as high as ${num(c.tide.done)}. It can come up to ${num(c.tide.best)}, if you like.`],
  f_school: () => [['NOBODY AT ALL'], 'You have never gone all the way up and left everybody breathing.'],
  f_eater: () => [['EVERYBODY'], 'You have never eaten all of them. You have thought about it.'],
  f_pell: () => [['PELL'], 'Pell is in. The door is open.'],
  f_light: (c) => ((q) => [q.mark.filter(Boolean), q.id === 'lit' ? 'The light is built. It wants lighting.' : `For the light. ${q.want}.`])(LIGHT.find((q) => q.id === c.light)),
  f_sit: (c) => [['SIT DOWN'], `Nothing needs doing. ${MASTERS[c.home[c.homes % c.home.length]].name} is in.`],
  f_none: () => [['HELLO'], 'Nothing needs doing. The stair is there if you want it.'],
}; // prettier-ignore

// with a hunt half done: where it is, and then the same thing in fewer words
export const HALF = {
  at: (c) => `You had got as far as ${floor(c.run.floor)}. It has kept your place.`,
  ask: ' Ask whoever is there.',
  top: ' Then all the way up.',
  listen: ' Stop for the pools.',
  grow: ' Take your student.',
  again: '',
  door: ' Then the door.',
};

// ---------------------------------------------------------------- for somebody who keeps being sent home by the same thing
export const HELP = {
  skit: 'It was a Reedling that got you. They cut twice. Do not put your guard down after the first.',
  spear: 'It was a Stilt that got you. It can only hit what is straight in front of it. Stand anywhere else.',
  jelly: 'It was a Lampling that got you. A parry sends the light back.',
  shell: 'It was a Barnacle that got you. When the ring is red, be outside it. It takes a long time to get up again.',
  eel: 'It was a Ribbon that got you. When it glints red, dash through it. When it is gold, it comes twice.',
  bell: 'It was a Toller that got you. The ring is gold. Parry it as it gets to you, or dash through it.',
  clam: 'It was a Snapper that got you. It comes up on the mark, exactly. Parry it, or have moved.',
  urchin: 'It was a Burr that got you. It only rolls in a straight line. Let it go by, and then cut it.',
  nurse: 'It was a Midwife that got you. She mends the others. See to her first.',
  huff: 'It was a Huff that got you. Cut it down a long way from you, and close to its friends.',
  angler: 'It was an Angler that got you. Its hook is gold. Parry it.',
  doze: 'It was a Dozer that got you. They are asleep until you wake them. You could see to everybody else first.',
  cask: 'It was a Tumbler that got you. Knock it back the way it came, and it goes through its friends.',
  pod: 'It was a Pod that got you. Cut it down and there are more of them. Eat it, and there are none.',
  pea: 'It was a Pea that got you. You need not tell anybody.',
  crock: 'It was a Lodger that got you. It lives in a pot. Break the pot with something heavy.',
  ladle: 'It was a Ladler that got you. What it throws is hot, and stays where it lands. Go over there and stop it.',
  drum: 'It was a Drummer that got you. The others keep time to it. Without it they are only noisy.',
  stitch: 'It was a Stitcher that got you. It sews three lines, one after another. Step across them, not along.',
  kite: 'It was a Kite that got you. You cannot reach it. Wait. It has to come down to hit you.',
  snuff: 'It was a Snuffer that got you. It is after what you are saving up. Spend it, and it has come for nothing.',
  pane: 'It was a Pane that got you. Whatever you throw, it throws back. Use the sword.',
  nettle: 'It was Nettle that got you. It remembers which sword you beat it with. Take another.',
  plank: 'It was Mr Plank that got you. When he measures you, parry it. He will only want to do the lid afterwards.',
  bunting: 'It was Bunting that got you. She puts flags up first. Gold, or red, in the order she means to do it.',
  top: 'It was a Top that got you. It goes straight across and comes back off the edge. Be somewhere else for both.',
  tock: 'It was a Tock that got you. When it ticks, everybody is waiting for it. Stop the ticking, or be ready for all of them.',
  daub: 'It was a Dauber that got you. Do not fight in the wet clay. You go further than you meant to.',
  pip: 'It was a Pip that got you. You need not tell anybody.',
  snip: 'It was Snips that got you. Two blades cross on you. There is room in the corners.',
  nod: 'It was a Nodder that got you. It turns slowly. Go round.',
  plumb: 'It was a Plumb that got you. It lands where you have just been. Do not go back.',
  draft: 'It was a Rough Draft that got you. You cannot cut a drawing. Wait until it hits you, and hit it then.',
  hinge: 'It was a Hinge that got you. It is waiting for you to jump. Walk up to it.',
  clay: 'It was Uncle Slip that got you. He is a different pot for every blow. Look at the pot.',
  clock: 'It was Half Past that got you. It only ever moves on the beat. So can you.',
  grower: 'It was the Under-Gardener that got you. Things come up where the blows land. Get behind one.',
  onion: 'It was Many Coats that got you. It gets smaller, and quicker, and sorrier. Save something for the last one.',
  joiner: 'It was the Joiner that got you. When you are sure that he has stopped, he does one more.',
  hop: 'It was Several that got you. Keep moving, and cut wide. Any one of them is nothing much.',
  brolly: 'It was a Brolly that got you. Cuts run off the front of it. Parry it, or get round the back.',
  splice: 'It was a Splice that got you. Cut the rope.',
  moor: 'It was a Mooring that got you. Once you are chained, cut the chain before anything else.',
  skim: 'It was a Skimmer that got you. Step out of the line.',
  bellow: 'It was a Bellows that got you. Parry it, and everybody else gets blown away and not you.',
  limp: 'It was a Limpet that got you. It is shut while you stand close. Step back, and it opens.',
  ditto: 'It was a Ditto that got you. It only does what you do. Do one thing, and be ready for it.',
  horse: 'It was the Cavalry that got you. Meet her as she arrives. Do not stand behind her.',
  pen: 'It was the Correspondent that got you. Whatever he sends, you can send back.',
  house: 'It was Mrs Vacancy that got you. Her feet come up on the mark, exactly. If the mat comes out for you, do not be on it.',
  rest: 'It was the sea that got you. It does not mean it. Let the red ones go by.',
  pell: 'It was Pell that got you. It hops. It always lands on the mark.',
  reed: 'It was Mother Reed that got you. She comes in straight lines, three at a time, and then stands still. That is when.',
  toad: 'It was Old Verdict that got you. He is slower than you think.',
  abbot: 'It was the Abbot that got you. After two slow ones there is a red one. Be somewhere else for it.',
  cook: 'It was Auntie Salt that got you. When she glints red, look at the floor. That is where the soup will be.',
  thread: 'It was the Twice-Born that got you. There are two of them. Watch the one that glints.',
  puppet:
    'It was Little Marrow that got you. The small marks are his. The big red ones are the hand, and you cannot parry a hand.',
  lamp: 'It was the Lantern Duelist that got you. The red marks are where the oil will land. There is always room between them.',
  moth: 'It was the Understudy that got you. Half of it is acting. Only the half that glints is real.',
  first: 'It was the one in the chair that got you. It fights with whoever it ate. So do you.',
  any: [
    'A pool on the way up mends you. So does eating. You can do both.',
    'Four parries in a row will open nearly anybody.',
    'You can come home with a hunt half done. It keeps.',
  ],
  post: 'The ring on the striped post goes down as well as up. Nobody will mention it.',
};

// ---------------------------------------------------------------- where you were, for somebody who has been away
export const WAS = (c, T, ch) => {
  const L = [],
    h = c.last,
    n = c.home.length;
  L.push(
    {
      bite: 'You ate a swordmaster. Now you know one cut, and you live at the bottom of a stair.',
      student: 'The one you ate was going up to find somebody who had a whistle. You had started asking after her.',
      chair: 'The one with the whistle went up, and did not come down. You had asked everybody but the one at the top.',
      water: 'You got to the top. The one with the whistle had been eaten, a long time ago.',
      night: 'There were two students, and a door that they never got through. Your arm writes about it at night.',
      door: 'There is a door behind the chair at the top. You were about to go and see.',
      after: 'You finished. You are allowed to come back and look at it.',
    }[ch.id],
  );
  if (h && h.how === 'won') L.push('The last time you went up, you went all the way.');
  else if (h && c.hunts) L.push(`The last time you went up, you got as far as ${floor(h.floor || 0)}${h.by && HELP[h.by] ? `, and ${who(h.by)} sent you home` : ''}.`);
  if (n) L.push(n === 1 ? `${MASTERS[c.home[0]].name} lives here now.` : `${cap(num(n))} people live here now. ${n > 3 ? 'You have not forgotten their names. You are going to check.' : `They are ${list(c.home.map(low))}.`}`); // prettier-ignore
  return L;
}; // prettier-ignore
const cap = (s) => s[0].toUpperCase() + s.slice(1),
  who = (k) => (MASTERS[k] ? low(k) : k === 'pell' ? 'Pell' : (ENEMIES[k] ? `${/^[AEIO]/.test(ENEMIES[k].name) ? 'an' : 'a'} ${ENEMIES[k].name}` : FOES[k] && FOES[k].epithet ? FOES[k].name : 'something')); // prettier-ignore

// ---------------------------------------------------------------- lines the last scene may use. f is what finale() gives
export const LAST = (f) =>
  [
    f.first === 'home' && 'The one who sat here for forty years told you that there was a draught. It was right about that.',
    f.pell === 'back' && '“Do you want me to go first?” says Pell, from your back. “I know about doors.”',
    f.brings.scarf && 'You put the other scarf on, over yours. It is for somebody shorter. It still smells of the packing.',
    f.words ? `“${f.words},” you say. You have been practising. It is mostly beak, but it is all there.` : 'You do not know what you are supposed to say. You say hello.',
    f.brings.pupil && f.kid && `A long way below, ${f.kid.name} is making the cut. You can tell from here that it is wrong.`,
    f.kind === 'fed' && !f.words && 'There are a good many people in you. For once they all want to know the same thing.',
  ].filter(Boolean).slice(0, 5); // prettier-ignore

// ---------------------------------------------------------------- when you get to the end of the stair before the stair does. One for each of the first three times
export const NOSTEP = [
  [
    'You go to go up, and there is nothing to go up.',
    'There is half of a step, and a pencil line where the rest of it is meant to be.',
    'A long way over your head somebody is hammering. It sounds as though it will be a day or so.',
  ],
  [
    'This flight was not here last time. You have just come up it. And then it stops.',
    'Somebody has left a cup of tea on the top step. It is still warm.',
  ],
  [
    'Another one, and it smells of sawdust.',
    'You can see the back of a chair from here. There are six steps between you and it. None of them are in yet.',
  ],
];
