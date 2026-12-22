// Every word of the shape of the game: what is told when a chapter turns, what is written in the sand, what might help somebody who is stuck,
// and where you were. Words only. tale.js decides when, talepeople.js has the stories of the people on the shore.
import { MASTERS, FLOORS } from './data.js';
const low = (k) => MASTERS[k].name.replace(/^The /, 'the '),
  list = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || ''),
  N = ['nobody', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  num = (n) => N[n] ?? String(n),
  floor = (f) => (FLOORS[f] || FLOORS[0]).name.replace(/^The /, 'the ');

// ---------------------------------------------------------------- turning a page. [picture, line]; the pictures are in talescenes.js
export const PAGES = {
  student: () => [
    ['wake', 'You wake up on the sand with one arm out. It has been busy without you.'],
    ['read:SHE HAD A WHISTLE|SHE WENT UP FIRST', 'It is very good handwriting. You cannot write.'],
    ['stairs', 'So that is what she was doing here, the one you ate. She was going up to look for somebody.'],
    ['stairs', 'They will have seen her go by, up there. You could ask. You would have to hit them first.'],
  ],
  chair: () => [
    ['read:UP|UP|UP', 'Your arm has written the same word three times. It is pressing harder.'],
    ['stairs', 'Everybody up there remembers the one with the whistle. Not one of them saw her come down.'],
    ['chair', 'There is only one floor left, and there is a chair on it, and somebody has been in the chair for a long time.'],
  ],
  water: () => [
    ['nine', 'There were nine people in the one at the top. One of them could whistle, but only breathing in.'],
    ['read:OH', 'You go down to the sand to write it, and your arm has already heard.'],
    ['tide', 'In the morning the word is gone, and so is a yard of beach. The sea has come closer, to see what you will do.'],
    ['tide', 'You are still hungry. You had thought that was what the stair was for.'],
  ],
  raft: () => [
    ['home', 'It has all come back with you, everything that you ever left somewhere. It takes up less room than you would think.'],
    ['scarf', 'One thing in it is not yours. It is a scarf. It is red, and folded, and nobody has ever worn it.'],
    ['scarf', 'She was wearing one when you ate her. This is the other one. She was taking it to somebody.'],
  ],
  step: () => [
    ['stephat', 'In the morning there are two hats on the bottom step. That is as far up as they can come.'],
    ['stephat', '“I had a thing to say to her,” says the one with the cough. “I had it ready, all the way here. I was going to say it at the door.”'],
    ['stephat', 'It is no good saying it down here, so she tells you. It is five words long. You say it back until she stops wincing.'],
  ],
  kid: (c) => {
    const L = c.kid.last || {},
      n = L.name || 'It';
    return L.way === 'eaten'
      ? [
          ['alone', 'You practise by yourself. Your arm makes its small mistake, and waits for somebody to copy it.'],
          ['alone', 'That is two students. The first one was nobody’s fault.'],
          ['read:', 'You go and look at the sand. Your arm has nothing to say to you.'],
        ]
      : [
          ['follow', `${n} makes the cut wrong in a way that you have never seen before. Nobody showed it that.`],
          ['follow', 'So the one you ate has taught somebody, who has taught somebody. She would have been unbearable about it.'],
          ['read:GOOD ELBOW', 'You go down to the sand to tell her. She has heard.'],
        ];
  },
  night: (c) => {
    const n = c.home.length,
      reed = c.home.includes('reed');
    return [
      n >= 3
        ? ['crowd', 'They have all come down to look at the sand. It is not a good place for it. There is nowhere to stand.']
        : ['wake', 'It has written more than usual. It goes all the way down to the water, and you have to walk along it to read it.'],
      reed
        ? ['crowd', '“That is her hand,” says Mother Reed. “That is her terrible R.” She reads it out. She has to do it twice.']
        : ['crowd', 'Pell reads it out. It had never seen her writing. It has only ever heard it, from inside.'],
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
      ['chair', 'The chair at the top has its back to something. You had thought that was only how chairs were.'],
      ['door', 'There is a door behind it. It is not a large one. There is cold coming out from underneath.'],
      ['door', `You have ${list(b.length ? b : ['a sword', 'eight arms'])}. It is about the right amount.`],
    ];
  },
  after: (c) => [
    !c.above && ['door', 'You go up one more time. You tie the scarf to the handle, and you knock, and you come down again, because there is soup.'],
    ['two', 'In the morning there are no sandals by the water. Somebody has gone somewhere in them. Two people have.'],
    ['wake', 'Your arm has slept all night. It is only an arm. It is quite a good one.'],
    ['yours', 'You find a stick. It takes you until lunch, and the letters go in all directions.'],
    ['yours', 'The sea comes up and reads it, and goes away, and comes back to read it again.'],
  ],
}; // prettier-ignore

// ---------------------------------------------------------------- the sand: [what is written, what it means]. Eighteen letters a line, two lines
const FLOORS_LEFT = (T) => [0, 1, 2, 3].filter((f) => !T.trace[f]);
export const SAND = {
  cont: () => [['GO ON'], 'You were part of the way along the coast. The raft is still packed.'],
  up: () => [['UP'], 'That is all it says. The stair is right there.'],
  ask: (c, T) => {
    const f = FLOORS_LEFT(T)[0] ?? 0;
    return [['SHE HAD A WHISTLE', 'ASK THEM'], c.traces ? `Go up as far as ${floor(f)}, and ask whoever is there.` : 'Go up. The first master will have seen her go by.']; // prettier-ignore
  },
  top: () => [['UP UP UP'], 'All the way up this time. There is somebody in the chair who would know.'],
  duel: () => [['IT IS READY'], 'Your student wants to fight you properly. Go and say yes.'],
  cold: () => [['IT IS COLD'], 'There is a reedling at the edge of the water. It has gone blue. Go up to it.'],
  under: () => [['UNDER'], 'The bottom step is open. Leave the sword, and go under.'],
  knock: () => [['ANSWER IT'], 'Somebody is knocking under the bottom step. Stand by it, and parry each knock as it lands. Three times.'],
  along: () => [['NOT UP', 'ALONG'], 'There is a raft. It does not go up. It goes along, and something out there has been calling.'],
  listen: (c) => [['LISTEN'], `Something knocks under the bottom step. ${c.step.heard < 2 ? 'Pools have heard it, and people sitting on the stair. Stop for them.' : 'One more pool, or one more stranger, and you will know what it wants.'}`], // prettier-ignore
  teach: () => [['SHOW IT'], 'Your student has been watching the way that you do things. Go and show it something, and then take it up with you.'],
  grow: () => [['TAKE IT WITH YOU'], 'Go up again. Your student is learning from everything you do. Be careful what that is.'],
  again: (c) => [['AGAIN'], c.tide.out ? 'Go up again. The water is higher, and so are they. There is a pole by the stair, to say how high.' : 'Go up again. Things turn up after somebody has been to the top.'], // prettier-ignore
  pell: (c) => [['ASK PELL'], c.pell.part >= 3 ? 'Pell would like to fight you once more, properly.' : 'Pell was there that night. It is by the water, and it is not passing.'],
  door: () => [['THE DOOR'], 'It is behind the chair. Up, past everybody, one more time.'],
  // yours, after it is over
  f_kid: (c) => [['STUDENT'], c.kid.st === 'asking' ? 'There is another reedling at the edge of the water.' : 'Your student would like to fight you properly. When you like.'],
  f_raft: () => [['RAFT'], 'You never did go along the coast. It has not gone anywhere.'],
  f_step: () => [['STEP'], 'The bottom step is still open. Somebody is still down there.'],
  f_arc: () => [['SOMEBODY', 'WANTS YOU'], 'Somebody on the beach has something to say that is not about the weather.'],
  f_bag: () => [['DO NOT FORGET'], 'You said that you would take something up.'],
  f_tide: (c) => [['HIGHER'], `The water has been as high as ${num(c.tide.done)}. It can come up to ${num(c.tide.best)}, if you like.`],
  f_school: () => [['NOBODY AT ALL'], 'You have never gone all the way up and left everybody breathing. You could see what that is like.'],
  f_eater: () => [['EVERYBODY'], 'You have never eaten all of them. You do not have to. It is only that you have thought about it.'],
  f_pell: () => [['PELL'], 'Pell is in. The door is open.'],
  f_sit: (c) => [['SIT DOWN'], `There is nothing that needs doing. ${MASTERS[c.home[c.homes % c.home.length]].name} is in.`],
  f_none: () => [['HELLO'], 'There is nothing that needs doing. The stair is there if you want it.'],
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
  angler: 'It was an Angler that got you. Its hook is gold. If it lands, parry what comes next.',
  hop: 'It was Several that got you. Keep moving, and cut wide. Any one of them is nothing much.',
  brolly: 'It was a Brolly that got you. Cuts run off the front of it. Parry it, or get round the back.',
  splice: 'It was a Splice that got you. There are two of them, on a rope. Cut the rope.',
  moor: 'It was a Mooring that got you. Once you are chained, cut the chain before anything else.',
  skim: 'It was a Skimmer that got you. The stones come in a line. Step out of the line.',
  bellow: 'It was a Bellows that got you. Parry it, and everybody else gets blown away and not you.',
  limp: 'It was a Limpet that got you. It is shut while you stand close. Step back, and it opens.',
  ditto: 'It was a Ditto that got you. It only does what you do. Do one thing, and be ready for it.',
  horse: 'It was the Cavalry that got you. Meet her as she arrives. Do not stand behind her.',
  pen: 'It was the Correspondent that got you. Whatever he sends, you can send back.',
  house: 'It was Mrs Vacancy that got you. Her feet come up on the mark, exactly. If the mat comes out for you, do not be on it.',
  rest: 'It was the sea that got you. It does not mean it. Let the red ones go by.',
  pell: 'It was Pell that got you. It hops. It always lands on the mark.',
  reed: 'It was Mother Reed that got you. She comes in straight lines, three at a time, and then stands still. That is when.',
  toad: 'It was Old Verdict that got you. He is slower than you think. So is everybody who gets hit by him.',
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
  post: 'There is a striped post by the water with a ring on it. It goes down as well as up. Nobody will mention it.',
};

// ---------------------------------------------------------------- where you were, for somebody who has been away
export const WAS = (c, T, ch) => {
  const L = [],
    h = c.last,
    n = c.home.length;
  L.push(
    {
      bite: 'You ate a swordmaster. It was nobody’s fault. Now you know one cut, and you live by some water, at the bottom of a stair.',
      student: 'The one you ate was going up the stair to find somebody who had a whistle. You had started asking after her.',
      chair: 'The one with the whistle went up the stair, and did not come down. You had asked everybody but the one at the top.',
      water: 'You got to the top. The one with the whistle had been eaten, a long time ago, and it did not make you any less hungry.',
      night: 'You know nearly all of it now: the two students, the door they never got through, and your own arm, writing at night.',
      door: 'There is a door behind the chair at the top. You had been about to go and see.',
      after: 'You finished. You are allowed to come back and look at it.',
    }[ch.id],
  );
  if (h && h.how === 'won') L.push('The last time you went up, you went all the way.');
  else if (h && c.hunts) L.push(`The last time you went up, you got as far as ${floor(h.floor || 0)}${h.by && HELP[h.by] ? `, and ${who(h.by)} sent you home` : ''}.`);
  if (n) L.push(n === 1 ? `${MASTERS[c.home[0]].name} lives here now.` : `${cap(num(n))} people live here now. ${n > 3 ? 'You have not forgotten their names. You are going to check.' : `They are ${list(c.home.map(low))}.`}`); // prettier-ignore
  return L;
}; // prettier-ignore
const cap = (s) => s[0].toUpperCase() + s.slice(1),
  who = (k) => (MASTERS[k] ? low(k) : k === 'pell' ? 'Pell' : { skit: 'a Reedling', spear: 'a Stilt', jelly: 'a Lampling', shell: 'a Barnacle', eel: 'a Ribbon', bell: 'a Toller', clam: 'a Snapper', urchin: 'a Burr', nurse: 'a Midwife', huff: 'a Huff', angler: 'an Angler' }[k] || 'something'); // prettier-ignore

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
