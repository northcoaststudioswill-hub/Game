// Everything said above the chair. No DOM. The house voice: short, dry, and nobody remarks on anything.
//
// What it is all about, for whoever has to add to it. Before the first page of this game somebody slipped on the stair, in the dark, and
// drowned. She had a red scarf and she counted the steps out loud. Everybody up here knew her. None of them was ever a swordmaster;
// they made things for her. They are not cross. They would like to know whether she got down all right. And the one at the top put a
// step on, that night, at the bottom, and did not tell her. Nobody says so until they are asked.
import { MASTERS } from './data.js';
import { hello as before } from './pacefolk.js';
import { TALK, MOMENTS, GIFTS } from './shoretalk.js';
import { NAG } from './longtalk.js';
import { UPGIFTS } from './upperdata.js';
import { TELL } from './below.js';
Object.assign(GIFTS, UPGIFTS);
Object.assign(TELL, {
  clay: 'You tell it about a cup.',
  clock: 'You tell it about a minute.',
  grower: 'You tell it about a lettuce, by name.',
  onion: 'You tell it about crying. It asks where you do it.',
  joiner: 'You tell it about the step.',
});

// ------------------------------------------------------------------ on the shore, before anybody has said anything about it
export const DUST = {
  name: 'A little heap of dust',
  desc: ['It was not there yesterday', 'It is a bit bigger than it was', 'Somebody is still at it'],
  first: [
    'It has come down the stair by itself, one step at a time.',
    'You put a tentacle in it. It is sawdust.',
    'You listen. A long way up, further up than up goes, somebody is hammering.',
  ],
  again: ['Sawdust. There is more of it today. Somebody is getting on.'],
  // once you have been behind the chair
  known: ['Pine, mostly. He will have been up since four.'],
};
// ------------------------------------------------------------------ the chair
export const CHAIR = {
  name: 'The chair',
  text: {
    ate: ['There are scratches on the floor on either side of it, a long way older than you are.', 'Sawdust comes out from under it, goes past you, and starts off down the stair.'], // prettier-ignore
    spared: [
      '“It does not go with the floor,” it says. “I always thought that. I never got up to look.”',
      'There are scratches on either side of the chair. Sawdust comes out from under it, and starts off down the stair.',
    ],
  },
  move: { t: 'Move the chair', d: 'There is a draught behind it. You go on as you are, with everything you have.' },
  sit: { t: 'Leave it where it is', d: 'You have come up five floors. It has been a whole evening.' },
  // the walk through
  then: ['It is not heavy. It has little wheels. Nobody had mentioned the wheels.', 'Behind it there is another step. It is newer than the others.'], // prettier-ignore
  more: ['You put your shoulder to it. You have eight.', 'The next step is still there. You had not been sure that it would be.'],
};
// the short way, for somebody who has been right up
export const SHORT = {
  t: 'Go up by the chair',
  d: 'Start above it, on the sixth floor. You will have time to grow a few things.',
  say: ['You know where the back stairs are, now. They come out behind the chair.', 'You grow what you can on the way.'],
};
// ------------------------------------------------------------------ what each of them has heard
// by whoever you met last and what you did; then by what they remember of you
export const HEARDUP = {
  clay: {
    first: {
      ate: ['There used to be somebody sitting on the stair, down there. I sold it a bowl. It never brought it back.', 'It is you, is it? You have got its appetite on. It is too big for you.'], // prettier-ignore
      spared: ['There is somebody at the bottom of my stairs, without a chair, asking what day it is.', 'I gave it a cup. It held it with both hands. You may have the first go.'], // prettier-ignore
    },
    past: {
      ate: ['I came out a bit different this time. There is a bite in it.', 'I have left it in. Mind the floor.'],
      spared: [
        'You are still using the cup. Good. It is a terrible cup.',
        'I have done four hundred since. Do you want to see if any of them are you?',
      ],
    },
  },
  clock: {
    first: {
      ate: ['It is quiet downstairs. There was always somebody chewing. I had been setting myself by it.', 'I shall have to go by you. You are fast.'], // prettier-ignore
      spared: ['Somebody downstairs has got up out of a chair. I had that down for never.', 'I have put a small pencil mark. You may start. I shall say when.'], // prettier-ignore
    },
    past: {
      ate: ['I lost some time. I do not know how much. That is what it is like to lose it.', 'It is half past.'],
      spared: [
        'It has been twenty-five to for ages now. I have been telling everybody.',
        'Then it was half past again. It comes round. Did you know that it did that?',
      ],
    },
  },
  grower: {
    clay: {
      ate: ['He did my pots. He did every one of these. They have all got a thumb in.', 'I shall not be able to turn them round now. I shall see it every time.'], // prettier-ignore
      spared: ['He has sent up nine pots and a saucer. He says that you dented him.', 'He says it as if you had given him a medal. I have put a little less on, today.'], // prettier-ignore
    },
    clock: {
      ate: ['I used to water at half past. It was always half past. They have had a great deal of water.', 'It has stopped, down there. Something is coming up that I did not plant.'], // prettier-ignore
      spared: ['I am told it is twenty-five to. I hardly know what to do with it. I have been standing here holding it.', 'She says you wait very nicely. You will want to know where I start. Everybody does.'], // prettier-ignore
    },
    past: {
      ate: ['I kept growing. It is a thing that I do. It was rather warm.', 'Mind the lettuces. They remember you.'],
      spared: [
        'It has come up! Yours has. I have not told the others, they will only ask.',
        'Come and stand over here. Not there. There is somebody there.',
      ],
    },
  },
  onion: {
    clay: {
      ate: ['He gave me a jug once, for the tears. He said that it would be a shame to waste them.', '*He holds up a jug. He puts it down again. He cannot find where he put it down.*'], // prettier-ignore
      spared: ['He said not to be nervous. He said you only hit people when they are cross.', 'I am not cross. I am never cross. I have only got the one coat on. Two coats.'], // prettier-ignore
    },
    clock: {
      ate: ['She used to say: it will pass, dear, it is only half past.', 'And now it will not. Two of the little ones have come out to stand with me. I did not ask them.'], // prettier-ignore
      spared: ['She said that you sat with her for a whole MINUTE.', '*It is some time before he is able to go on.*', 'All right. I am ready. I start on the left, she will have told you that.'], // prettier-ignore
    },
    past: {
      ate: ['It was dark, and somebody was crying, and it was not me. I thought that I would never say that.', 'I came back up. I do. You only need to leave a bit.'], // prettier-ignore
      spared: [
        'You brought back my elbow. You LENT me your elbow. I have told everybody.',
        'I am not going to cry. Oh, now look.',
      ],
    },
  },
  joiner: {
    grower: {
      ate: [
        'He was going to do me a window box. For when it is done.',
        'I had left a gap for it. I expect I can put a step there.',
      ],
      spared: ['He sent you up with a bean in your hand. That is his way of telling me to have a rest.', 'I shall have a rest when it is done. Mind that one, it is not nailed down.'], // prettier-ignore
    },
    onion: {
      ate: [
        'It is very dry up here, this morning. I had wondered what that was.',
        'It is bad for the wood. It wants somebody crying near it.',
      ],
      spared: [
        'He came up to say that you were kind, and then he had to go down again.',
        'The third step is all warped. He sat on it. Mind out.',
      ],
    },
    past: {
      ate: ['There. You see? One goes in, and somebody has to carry on.', 'I had only got as far as the next one. Hold this. No. You are not here to hold things.'], // prettier-ignore
      spared: ['I did stop. I want you to know that. I stopped for nearly a week.', 'Then I heard somebody coming up. I only put the one on. So that you would have something to do.'], // prettier-ignore
    },
    // once somebody has told him
    told: [
      'Eight hundred and eleven. I say it out loud now, going down. So does everybody.',
      'This is only maintenance. Come on, then.',
    ],
  },
};
export function hello(k, run, led, o) {
  const H = HEARDUP[k],
    m = (led.m || {})[k],
    U = led.upper || {};
  if (k === 'joiner' && (U.ends || {}).bottom && m && m.spared) return H.told;
  const me = before(led, k); // on the stair, once
  if (me) return me;
  if (o && H[o.k] && H[o.k][o.how]) return H[o.k][o.how];
  if (m && m.ate + m.spared) return H.past[m.ate > m.spared ? 'ate' : 'spared'];
  return MASTERS[k].intro;
}
export const PHASE = {
  clay: ['He starts again from the lump'],
  clock: ['She has wound herself up'],
  grower: ['He has seen what you did to the bed'],
  onion: ['One coat off', 'And that one. There is not much of him left'],
  joiner: ['And one more', 'And one more, and one more'],
};
// ------------------------------------------------------------------ people on these stairs
// c: { is(k), ate(k), run, home, first: 'ate' | 'spared' | null } fx(sim, run). k: whose body
const heal = (n) => (S) => S.heal(n),
  whet = (n) => (S) => (S.p.whet += n),
  round = (n) => (S) => ((S.p.max += n), (S.p.hp += n)),
  charge = (S) => (S.p.meter = Math.min(S.meterCap, S.p.meter + 1)),
  hurt = (n) => (S) => (S.p.hp = Math.max(1, S.p.hp - n));
export const MEETUP = [
  {
    id: 'chairman',
    k: 'first',
    if: (c) => c.first === 'spared',
    name: 'The One Who Ate First, on the stairs',
    text: ['It has carried the chair up after you. It has had to stop on every landing.', '“I thought that I would like to see,” it says. “I brought something to sit on.”'], // prettier-ignore
    opts: [
      { t: 'Carry one side', d: 'It will be there at the next master’s second lesson.', fx: (S, r) => (r.upper.chair = 1), then: 'You take the heavy end. Both of you say that it is the heavy end. It is a very light chair.' }, // prettier-ignore
      { t: 'Sit down for a bit', d: 'Heal fully.', fx: heal(999), then: 'You sit in it. It is not comfortable. “No,” it says. “I never liked to say.”' }, // prettier-ignore
    ],
  },
  {
    id: 'cup',
    k: null,
    name: 'A cup, on a step, by itself',
    text: ['It is full. It is still hot. There is a second one next to it, and that one has dust in it.', 'Somebody has been doing this for a very long time.'], // prettier-ignore
    opts: [
      { t: 'Drink the hot one', d: 'Heal 60.', fx: heal(60), then: 'It is very strong, and there is no sugar in it. You had known that there would not be.' }, // prettier-ignore
      { t: 'Wash the other one', d: '+20 maximum health.', fx: round(20), then: 'You wipe it with the end of the scarf, and put it back the way it was, with the handle to the left. You could not say how you knew which side.' }, // prettier-ignore
    ],
  },
  {
    id: 'nails',
    k: 'skit',
    name: 'A reedling with a bag',
    text: ['“I am bringing the nails,” it says. “I was sent up with them when I was small.”', 'It is still small. It has come up seven floors. There are four nails.'], // prettier-ignore
    opts: [
      { t: 'Carry it the rest of the way', d: 'Your blade cuts 24% harder. Lose 25 health.', fx: (S) => (whet(2)(S), hurt(25)(S)), then: 'It holds on to your eyebrow. You do not have an eyebrow. “I can see the TOP,” it says. It cannot. There is not one yet.' }, // prettier-ignore
      { t: 'Ask who sent it', d: 'One art charge. Heal 30.', fx: (S) => (charge(S), heal(30)(S)), then: '“A lady with a red scarf,” it says. “She said, tell him I will not be a minute.”' }, // prettier-ignore
    ],
  },
  {
    id: 'pelldoor',
    k: 'pell',
    if: (c) => c.pell > 0,
    name: 'Pell, one step down',
    text: ['It has followed you all the way up. It will not come any further than this.', '“We used to come here,” it says, from inside. “I waited out here. She said that it was no place for a scabbard. All that glue.”'], // prettier-ignore
    opts: [
      { t: 'Leave it the sword to hold', d: 'Your blade cuts 24% harder.', fx: whet(2), then: 'It holds it for as long as it takes you to look away. When you look back it has sharpened it, and is studying the ceiling.' }, // prettier-ignore
      { t: 'Ask what she came up for', d: 'Heal fully.', fx: heal(999), then: '“To count,” it says. “She counted them. Out loud. Every day, up and down. He used to say it was as good as a drum.”' }, // prettier-ignore
    ],
  },
  {
    id: 'step',
    k: 'shell',
    name: 'Two barnacles, on different steps',
    text: ['“Tell him,” says one, “that this one is seven hundred and six.”', '“Tell HIM,” says the other, “that somebody has added one, and it is SEVEN.”'], // prettier-ignore
    opts: [
      { t: 'Seven hundred and six', d: '+25 maximum health.', fx: round(25), then: 'The first one has been waiting for somebody to say so since the spring. He goes rather quiet.' }, // prettier-ignore
      { t: 'Seven hundred and seven', d: 'Your blade cuts 12% harder. One art charge.', fx: (S) => (whet(1)(S), charge(S)), then: '“HA,” says the second one. Then he looks up the stair for a bit. “Why would anybody add one?” he says.' }, // prettier-ignore
    ],
  },
  {
    id: 'puppetup',
    k: 'puppet',
    if: (c) => c.is('puppet'),
    name: 'Little Marrow, very high up',
    text: ['“Hello! This is where my strings go! I have never been where my strings GO!”', '“Do not look up, dear,” says somebody, much nearer than usual.'], // prettier-ignore
    opts: [
      { t: 'Look up', d: 'Lose 20 health. Two art charges.', fx: (S) => (hurt(20)(S), charge(S), charge(S)), then: 'There is a hand. It is holding on to the banister. It is much more frightened of the height than he is.' }, // prettier-ignore
      { t: 'Do not look up', d: 'Heal 50.', fx: heal(50), then: '“Thank you, dear,” says somebody, after a moment. He waves at you, and then, separately, his hand waves.' }, // prettier-ignore
    ],
  },
  {
    id: 'plan',
    k: 'draft',
    name: 'A Rough Draft, waiting',
    text: ['“He said he would come back and do my face,” it says.', 'It has a pencil. It holds it out to you, end first.'],
    opts: [
      { t: 'Draw it a face', d: '+15 maximum health. Heal 40.', fx: (S) => (round(15)(S), heal(40)(S)), then: 'It is not a good face. It looks at itself in your sword from several sides. “It is ME,” it says.' }, // prettier-ignore
      { t: 'Give it yours to copy', d: 'Your blade cuts 24% harder.', fx: whet(2), then: 'It draws you. It has given you the right number of arms. Nobody ever does. It has drawn somebody standing just behind you, in a scarf.' }, // prettier-ignore
    ],
  },
];
export function someone(rnd, run, c) {
  const been = run.met || [],
    L = MEETUP.filter((m) => !been.includes('u_' + m.id) && (!m.if || m.if(c))),
    own = L.filter((m) => m.if), // somebody you know comes before somebody you do not
    P = own.length && rnd() < 0.62 ? own : L.length ? L : MEETUP.filter((m) => !m.if || m.if(c));
  return P[(rnd() * P.length) | 0];
}
export const QUIETUP = [
  ['There is a bench here, with a small brass plate on it. It says: FOR HER, WHEN SHE GETS TIRED.', 'It is an extremely good bench. You are the first to sit on it.'], // prettier-ignore
  ['Somebody has written numbers on the wall, one to a step, in chalk, all the way up.', 'At this one it says HAVE A REST. The writing is the same.'], // prettier-ignore
  [
    'There is a basin, and a towel, and a mirror at two heights.',
    'The low one is about right for you. You wonder who it was for.',
  ],
  ['You can hear the sea from up here. It is a very long way down. It is asking if you are warm enough.'],
];

// ================================================================== how it ends
export const COUNT = 'eight hundred and eleven',
  HERS = 'eight hundred and ten';
export const LAST = {
  name: 'The Joiner',
  down: 'No. No, leave it. That was the last nail.',
  more: { t: 'Eat', d: 'Somebody will have to carry on.' },
  landing: { t: 'Sit down', d: 'Tell him that it is finished.' },
  bottom: { t: 'Tell him', d: 'There was a step that she had not counted.' },
  shut: { t: 'Tell him', d: 'He asks if you ever heard her say the number. You did not. You would have to ask her.' },
};
// everybody who might be on the way: what they do when it is you coming down with a plank (D), when they are the ones coming up (U), when
// they are only listening to the hammer (M), and what is there if you ate them (G)
export const ALONG = {
  onion: {
    D: 'Many Coats says that he is not going to cry, and holds the door for the plank, and it takes a very long time to get past him.',
    U: 'Many Coats has put all of them back on, to look nice. He is through the first before he gets to the top of the bed.',
    M: 'Many Coats hears the hammer and says, there, that is all right, then. He goes on saying it.',
    G: 'There is a coat on the line. You had thought that you had eaten all of him.',
  },
  grower: {
    D: 'The Under-Gardener moves the lettuces out of your way, one at a time, by name. It is dark when you get out.',
    U: 'The Under-Gardener set off on Tuesday, so as to be there on time. He has brought the lettuces that were well enough.',
    M: 'The Under-Gardener looks up. He says that it will want something growing up it. He has gone to see what he has.',
    G: 'Nobody has watered anything. It has all come up regardless. There is something in it that turns to look at you.',
  },
  clay: {
    D: 'Uncle Slip stops the floor for you. It has never been stopped. Everybody on it falls over, very slowly.',
    U: 'Uncle Slip brings a cup for everybody. He has not counted. There is exactly the right number, and he will not talk about it.',
    M: 'Uncle Slip has started on another cup. He says that somebody up there will be wanting one.',
    G: 'The floor is still going round, with a cup on it. You watch it go by. You watch it go by again.',
  },
  clock: {
    D: 'Half Past asks what time you make it. You say that it is about time. She writes it down.',
    U: 'Half Past comes up last, and says that she is early, and has to go and stand in a corner until she gets used to it.',
    M: 'Half Past says that she can set herself by that. She has not been so happy since it was half past.',
    G: 'It is extremely quiet. You find that you are breathing in fours.',
  },
  first: {
    D: 'The One Who Ate First is sitting where the chair used to be. It gets up. It takes the other end.',
    U: 'The One Who Ate First brings the chair, and puts it down at the top, and does not sit in it. It is for whoever is tired.',
    M: 'The One Who Ate First hears it start up again, over its head. It had hoped. It goes and closes a door.',
    G: 'The chair is where you left it, to one side. It is facing the wall. You turn it round.',
  },
  lamp: {
    D: 'The Lantern Duelist goes in front, so that you can see your feet. All of them.',
    U: 'The Lantern Duelist walks up. Nobody had ever seen them use the stairs. They hold on to the rail.',
    M: 'The Lantern Duelist has hung the light a little higher up, in case you are working late.',
    G: 'You had forgotten how dark it was. Then you remember that you are the light, and it is not.',
  },
  moth: {
    D: 'The Understudy asks if this is the end. You say that it is the bit just before. “Oh, I LOVE the bit just before,” she says.',
    U: 'The Understudy makes an entrance. There are eight floors of it. She does not leave out any.',
    M: 'The Understudy has learned the hammer. She does it very well. She does not do it when you might hear.',
    G: 'There is one seat with the light still on it. Somebody has left a programme. It has your name in it, spelled right.',
  },
  thread: {
    GD: 'You put your end down to get your breath, by her loom, on the left of it. You wait to be told that it is their side.',
    D: 'The Twice-Born take an end each, and walk one behind the other. Neither of them looks round to check.',
    U: 'The Twice-Born come up side by side. The stair is only wide enough for one. They do it anyway.',
    M: 'The Twice-Born stop, and look at the ceiling, and then at each other. “Was that you?” they both say.',
    G: 'You put your end of the plank down, and look behind you. You had thought that somebody had the other one.',
  },
  puppet: {
    D: 'Little Marrow says that he is a carpenter now. He carries a nail, with both hands, the whole way to the bottom.',
    U: 'Little Marrow has come up every single step by himself. He has a bruise for each of them. He is naming them.',
    M: 'Little Marrow shouts up to ask if you want any help. You do not hear him. He tells everybody that you said later.',
    G: 'There is a small foot, on its own, on the third step. It has been pointing the right way all this time.',
  },
  abbot: {
    D: 'The Abbot hums, so that you will both put your feet down together. It is the hymn. You know it.',
    U: 'The Abbot is hit by the view. He says that he owes it nothing. He goes and stands in front of it for an hour.',
    M: 'The Abbot has got the novices to hum in time with it. You can feel it in the handle.',
    G: 'You hum the hymn going through. It is a big room for one of you.',
  },
  cook: {
    D: 'Auntie Salt says that nobody carries that on an empty stomach. You eat standing up. She lets you.',
    U: 'Auntie Salt has carried the pot up eight floors, full. There is not a drop on the stairs. She wants that noted.',
    M: 'Auntie Salt sends a bowl up at six o’clock. She does not say who it is for. It comes back empty, and washed.',
    G: 'The pot is cold. You put the lid on it properly. She could not stand it left like that.',
  },
  reed: {
    D: 'Mother Reed is standing where she always stands. She looks at the plank. “Weight in the back foot,” she says.',
    U: 'Mother Reed comes up in eleven strides. She puts the other foot down, at the top. It is the first time that anybody has seen it.',
    M: 'Mother Reed can feel it, through the one foot. She shifts to the other one. She thinks nobody saw.',
    G: 'There is one footprint. You put your own next to it, for the company.',
  },
  toad: {
    D: 'Old Verdict watches the plank go by. “Yes,” he says. You are at the bottom before you realise that it was a ruling.',
    U: 'Old Verdict has asked to have it brought to him. In the end six people carry him up. He thinks about it the whole way.',
    M: 'Old Verdict has begun a new case. It is about a noise. He expects to be some time.',
    G: 'His stone is still warm. Somebody small is sitting on it, trying to look as though it is making up its mind.',
  },
};
const FLOORSAY = {
  glass: ['grower', 'onion', 'The door has been left open. Things have started to come out of it, one leaf at a time.'],
  wheel: ['clay', 'clock', 'The floor is going round, with nobody on it.'],
  stair: ['first', null, 'There is a space where a chair was.'],
  deep: ['lamp', 'moth', 'There is a light on, over nothing in particular.'],
  weir: ['thread', 'puppet', 'All the string has been wound up, and put away in a drawer.'],
  abbey: ['abbot', 'cook', 'Somebody has swept.'],
  reeds: ['reed', 'toad', 'The reeds lean over to see what it is that you are carrying.'],
};
export const FLOORS8 = ['boards', 'glass', 'wheel', 'stair', 'deep', 'weir', 'abbey', 'reeds'];
const num = (n) => ['Nobody', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'][n] || String(n); // prettier-ignore
// The whole of an ending, as beats. Each is one card and one picture (upperscenes.js reads the same list). K is reckon() in upper.js
//   at    'top' | 'walk' | 'shore' | 'bottom' | 'under'   f  which floor   who  who is there   gone  whose things are there   act  what is happening
export function finale(id, K) {
  const B = [],
    say = (t, o) => B.push({ t, ...o }),
    here = (k) => K.home.includes(k),
    gone = (k) => K.gone.includes(k),
    M = { more: 'M', landing: 'U', bottom: 'D' }[id];
  // one card to a floor, and nobody is left out who was ever there
  const floor = (f) => {
    const [a, b, none] = FLOORSAY[f],
      L = [a, b].filter((k) => k && (here(k) || gone(k)));
    if (!L.length) return say(none, { at: 'walk', f, who: [], gone: [] });
    // whoever is alive has the first word
    L.sort((x, y) => here(y) - here(x));
    for (const k of L)
      say(ALONG[k][here(k) ? M : ALONG[k]['G' + M] ? 'G' + M : 'G'], {
        at: 'walk',
        f,
        who: here(k) ? [k] : [],
        gone: here(k) ? [] : [k],
      });
  };
  const all = K.home.length + K.coast.length;
  if (id === 'more') {
    say('You fold him up, and you put him away, and you do it neatly, because he would have.', { at: 'top', act: 'fold' });
    say('It is very quiet. There is a hammer. There is half a step.', { at: 'top', act: 'hammer' });
    say('A long way down, somebody has just started up. You can tell from the feet that they do not know how many there are.', { at: 'top', act: 'listen' }); // prettier-ignore
    say('You think: let them have one more day of it.', { at: 'top', act: 'nail' });
    for (const f of FLOORS8.slice(1)) floor(f);
    if (K.sea) say('The sea comes in as far as the bottom step, and puts its ear to it. It goes out again to tell somebody.', { at: 'shore', act: 'sea' }); // prettier-ignore
    if (K.kid) say(K.kid.how === 'here' ? `${K.kid.name} has sat down on the third step with its supper. It has worked out what the noise is. It is not going to tell anybody.` : `Somewhere, ${K.kid.name} stops in the middle of a cut, with its head on one side. It would know that swing anywhere.`, { at: 'shore', act: 'kid' }); // prettier-ignore
    say('You do the one after that. You had only meant to do the one.', { at: 'top', act: 'nail2' });
    say('You find that you have been counting. Out loud. It is as good as a drum.', { at: 'top', act: 'count' });
    say('You are very nearly finished.', { at: 'top', act: 'far' });
  } else if (id === 'landing') {
    say('You sit down on the top step. You pat the bit next to you.', { at: 'top', act: 'sit' });
    say('“It is not finished,” he says. You look at it. You look at him. You go on patting.', { at: 'top', act: 'pat' });
    say('He puts the hammer down. He has to think about how you do that. He opens the hand, and then he takes the hand away.', { at: 'top', act: 'down' }); // prettier-ignore
    say('It turns out that when nobody is building it you can hear the whole of it. It creaks, all the way down, like something letting go of its breath.', { at: 'top', act: 'quiet' }); // prettier-ignore
    if (all) {
      say(all > 3 ? 'Then there are feet. There are a great many feet.' : 'Then there are feet. Somebody has come to see why it has stopped.', { at: 'walk', f: 'reeds', who: [], gone: [], act: 'feet' }); // prettier-ignore
      for (const f of FLOORS8.slice(1).reverse()) floor(f);
    } else {
      say('You wait, to see if anybody comes up to find out why it has stopped.', { at: 'top', act: 'wait' });
      for (const f of FLOORS8.slice(1).reverse()) floor(f);
      say('Nobody comes. He had put out twelve cups. You both look at them.', { at: 'top', act: 'cups' });
      say('Then you fill all twelve. You have a lot of people in you. It is only polite.', { at: 'top', act: 'pour' });
    }
    if (K.coast.length) say({ horse: 'There is a crash. It is the Cavalry. She has arrived. She is ON TIME. She does not know where to put herself.', pen: 'A letter has come up by itself. “I regret that I cannot attend,” it says, and then the door opens, and it is him.', house: 'The top of the stair gets suddenly bigger, and has curtains. Mrs Vacancy says that she was passing.' }[K.coast[0]], { at: 'top', act: 'coast', who: K.coast }); // prettier-ignore
    if (K.kid) say(K.kid.how === 'here' ? `${K.kid.name} wants to know what is above this. You say that nothing is. It looks at the nothing for a long time. “I could reach that,” it says.` : `${K.kid.name} has come home for it. It is taller than you now. It has brought somebody small, and is showing them where to put their feet.`, { at: 'top', act: 'kid' }); // prettier-ignore
    if (K.under) say('There is one bowl more than there are people. Nobody has it on its knees, and is making it last.', { at: 'top', act: 'nobody' }); // prettier-ignore
    if (K.pell)
      say('Pell does not come out. The scabbard is on the end of the row, propped up, facing the view.', {
        at: 'top',
        act: 'pell',
      });
    say(all > 3 ? 'It gets dark. Nobody goes down. It had never been anywhere you could stay.' : all ? 'It gets dark. You ought to go down. You all sit there and talk about how you ought to go down.' : 'It gets dark. He falls asleep the way a rule does, all at once and very small. You put the scarf over him.', { at: 'top', act: 'dusk' }); // prettier-ignore
    say('In the morning there is still not another step. You check. He checks. It is a floor.', { at: 'top', act: 'dawn' });
  } else {
    say('You tell him that she slipped. You tell him what she told you: there was a step that she had not counted.', {
      at: 'top',
      act: 'tell',
    });
    say('He does not say anything. The bubble in him goes all the way over to one side.', { at: 'top', act: 'hear' });
    say(`“She always made it ${HERS},” he says. “I put one on. At the bottom. It was late, and it was wet, and I thought, she will be pleased.”`, { at: 'top', act: 'say' }); // prettier-ignore
    say('“I heard her go down. She was counting. And then I did not hear her come up.”', { at: 'top', act: 'say2' });
    say('So he had gone on putting them on, at the other end, where they could not do any harm. For somebody to come up.', {
      at: 'top',
      act: 'look',
    });
    say('There is one plank left. You pick up one end of it.', { at: 'top', act: 'lift' });
    for (const f of FLOORS8.slice(1)) floor(f);
    if (K.kid) say(K.kid.how === 'here' ? `${K.kid.name} runs on ahead, saying the numbers. It leaves out four hundred and six. It has never liked four hundred and six.` : `${K.kid.name} is waiting by the fire. It has heard you both coming for an hour. It has been doing the numbers with you, under its breath.`, { at: 'shore', act: 'kid' }); // prettier-ignore
    say('The bottom step is lying on its side, on a stone, the way you left it. She is sitting in the gap, next to nobody.', {
      at: 'bottom',
      act: 'meet',
    });
    say('He takes off his hat. He was not wearing a hat. He puts it back on.', { at: 'bottom', act: 'hat' });
    say(`“${COUNT[0].toUpperCase() + COUNT.slice(1)},” she says. “I got it in the end.”`, { at: 'bottom', act: 'number' });
    say(K.pell ? 'There is somebody hopping about at the back, who does not want to interrupt. You hold the sword out. She does not take it. She does up its collar. “You are looking very empty,” she tells the scabbard. “It suits you.”' : 'You hold the sword out to her. She looks at it, and at how you are holding it. “No,” she says. “You keep it. You are nearly doing it right.”', { at: 'bottom', act: 'sword' }); // prettier-ignore
    say('Then the two of you put the last one on. It goes at the very bottom, in the water, below where it starts.', {
      at: 'bottom',
      act: 'lay',
    });
    if (K.sea) say('The sea holds the other end. It has been told how important it is to keep still. You have never seen anybody try so hard.', { at: 'bottom', act: 'sea' }); // prettier-ignore
    say('It is for whatever is down there. So that the next one can just walk up, and nobody has to fall in.', {
      at: 'bottom',
      act: 'for',
    });
    say('He paints a number on it. You both watch until it is dry.', { at: 'bottom', act: 'paint' });
  }
  return B.map((b, i) => ({ who: [], gone: [], ...b, i, id }));
}
void num;
export const ENDTEXT = {
  more: { title: 'One More', sub: 'It is very nearly finished.' },
  landing: { title: 'The Landing', sub: 'There is a top to it now. People sit on it.' },
  bottom: { title: 'The First Step', sub: 'It goes all the way down.' },
};
// the last page. Every line is something that happened. {n} is worked out in upperplay.js
export const PAGE = {
  head: 'Here ends the stair',
  ate: 'You ate',
  spared: 'You let go',
  nobody: 'nobody',
  met: 'You had supper with nobody.',
  sea: 'You went to the end of the road, and you came back.',
  pell: (n) => (n >= 5 ? 'You put the sword in the scabbard once. It clicked.' : 'Pell would still like a word about the sword.'),
  kid: (q) => (q.how === 'here' ? `You are teaching ${q.name}.` : `You taught ${q.name}.`),
  fell: (n) =>
    n === 0
      ? 'You did not fall down.'
      : n === 1
        ? 'You fell down once, and got up once.'
        : `You fell down ${n} times, and got up ${n} times.`,
  steps: `${COUNT[0].toUpperCase() + COUNT.slice(1)} steps.`,
  steps2: 'Eight hundred and twelve steps.',
  // what it says about going on. By how many of the three you have seen
  left: {
    more: 'It is said that he once sat down, and that once he was told something. Both of those were on other evenings.',
    left1: ['It can end two other ways. One of them only needs you to sit down.', 'It can end two other ways. One of them needs somebody you have not met yet, and she is a long way down.'], // prettier-ignore
    left2: { more: 'There is one way that it has not ended. There was a hammer.', landing: 'There is one way that it has not ended. You would have to sit down.', bottom: 'There is one way that it has not ended. Somebody under the bottom step could tell you about it.' }, // prettier-ignore
    none: 'That is every way that it ends. You may go up as often as you like. It is a very good stair.',
  },
  next: {
    more: 'You can hear hammering from the shore. It is you.',
    landing: 'He lives on the shore now. He has a day off. He has built a shelf.',
    bottom: 'He lives on the shore now. So does the smell of fresh paint. The back stairs are open.',
  },
};

// ================================================================== at home, afterwards
Object.assign(NAG, {
  clay: ['It does not have to be today.', '*He is making a small pot of what you said that you would do.*'],
  clock: ['There was something you were going to do. I have it down for half past.'],
  grower: ['I do not like to ask twice. *He asks the lettuce to ask you.*'],
  onion: ['It is fine if you have not done it.', '*It is not fine.*'],
  joiner: ['Whenever you have a minute. I have measured it for you.'],
});
Object.assign(TALK, {
  clay: {
    here: 'Somebody has set up a wheel on the sand. The sand is going round',
    steps: [
      ['It is the wrong sort of sand.', 'It is quite the wrong sort of sand. Look at that. It has fallen down again.', '*He has never been so interested in anything.*'], // prettier-ignore
      ['You will have been wondering about the cups.', 'She dropped one a week. Same step. I used to hear it go.', 'I did her a stronger one. She put it down so carefully that she fell over it.'], // prettier-ignore
      ['I have done one for each of you. That is yours, with the eight handles.', 'It does not stand up. Neither do you, much.'],
      [
        'They all come out different.',
        { ask: [['"Is that bad?"', ['I used to think so. I had a shelf for the ones that were right.', 'There has never been anything on it.'], 'right'], ['"Which is the best one?"', ['*He thinks.*', 'The next one.', 'No. That is him upstairs, talking. The one you are drinking out of.'], 'best']] }, // prettier-ignore
      ],
      ['The lady with the pot came to look at my pots. She did not say anything. She picked one up and she took it.', 'I have been trying to work out if that was a compliment since Monday.'], // prettier-ignore
      ['Here. It is a second. They are all seconds.', { gift: 'cup' }],
      ['I left the dent in.', '*He turns round to show you. It is a very small dent. He has put a glaze on it.*', 'People ask about it.'], // prettier-ignore
      ['I made her a cup last night. I do it without thinking. I had put the handle on the left.', 'Then the little wooden one came and drank out of it. With the wrong hand. He did not spill a drop.'], // prettier-ignore
      [
        '*He has made two the same.*',
        'I do not know how I did that.',
        '*He looks at them for a long time. He puts his thumb in one.*',
        'There.',
      ],
      ['If you ever see her,', '*he is wiping his hands, for quite a time*', 'you could say that there is one here. It is not a hurry. They keep.'], // prettier-ignore
    ],
    small: ['Round it goes.', 'Mind, it is wet. It is all wet. That is the trouble with it here.', 'I have started again.', 'You have got a thumbprint on you. It suits you.', 'Hold this a minute. *It is a lump.*'], // prettier-ignore
    cut: ['Lovely clean edge. Could you do that again, but through this?', 'I felt that in the glaze.'],
    on: {
      back: ['It was damp, and somebody was humming, and there was a lot of elbow. I did some of my best work in there.'],
      died: ['You went a funny shape. I saw. *He pushes your side in a little with his thumb.* That is better.'],
      clean: ['Not a mark on you. *He seems a bit disappointed.*'],
      ate: {
        clock: ['I used to work to her. Round, tick. Round, tick. Now I only go round.'],
        cook: ['She had my good bowl.', 'No. I am glad that she had it.'],
        any: ['I have a cup here with nobody to put on the end of it.'],
      },
      blade: { stub: ['Now THAT is a sword. Leave it like that. Do not let anybody finish it.'] },
      end: {
        landing: [
          'So there is a top. I went up, and I put my hand on it. It is flat.',
          'I have never made anything flat in my life.',
        ],
        bottom: ['She had it in both hands. She said, it is still warm.', '*He has to go and see to something. There is nothing there. He sees to it for some time.*'], // prettier-ignore
        more: ['I hear that you have taken on the stair. I have done you a big one. It is for tea.'],
      },
      full: ['I have run out of clay. I have started on the beach.'],
    },
  },
  clock: {
    here: 'Somebody is standing on the sand with both hands straight down, waiting for it to be time',
    steps: [
      ['It is half past.', '*You both look at the sun, which does not appear to have been told.*', 'It is half past HERE.'],
      ['I was in a hall. It was a very good hall. People would come in and look at me, and then they would hurry.', 'I thought that I was doing it.'], // prettier-ignore
      [
        'She went by every day at half past. Seven hundred and nine, seven hundred and ten. You could have set anything by her.',
        'So I did.',
      ],
      [
        'Then one day it was half past, and nobody went by.',
        { ask: [['"What did you do?"', ['I waited. I am built for it.', 'I did not want to go on to the next bit without her.'], 'waited'], ['"What time is it really?"', ['*Both of her hands go up. They go down again.*', 'I have been afraid to look.'], 'really']] }, // prettier-ignore
      ],
      [
        'The one with the sun up its nose says that it is mostly morning here.',
        'I had not come across a mostly. I have written it down.',
      ],
      ['This winds something. I have never found out what. I thought it might be you.', { gift: 'key' }],
      ['Do you know, somebody asked me what time it was, and I said, does it matter?', '*She is holding on to the fence.*', 'I SAID that.'], // prettier-ignore
      ['The toad and I sat together. He is still on the first thing. I am still on half past.', 'It is the best company that I have ever had. Neither of us missed anything.'], // prettier-ignore
      ['*It is twenty to four. She is watching herself do it.*', 'I had no idea there was so much of it.'],
      ['It came round to half past again this morning. I thought that I should mind.', 'Some people went by. They were not counting. One of them waved.', 'I have put that in, as well.'], // prettier-ignore
    ],
    small: ['Tick.', 'You are just in time. For nothing. It is a figure of speech.', 'It will be later, later.', 'I have been fast all day. I think it is the air.', 'Shh. It is about to be now.'], // prettier-ignore
    cut: ['On the beat, dear. You were behind.', 'That was four seconds. You could have had five.'],
    on: {
      back: [
        'You ate me at half past, and it stayed half past in there. I kept telling them it was nearly supper. They were so pleased.',
      ],
      died: ['You stopped. *She has one hand on your forehead. It is the little hand.* You are going again. I can hear you.'],
      clean: ['No time lost at all. I do not know where to put it.'],
      ate: {
        clay: ['He went round. I went back and forth. We never did agree which it was doing.'],
        toad: ['He had nearly decided. He had ONE minute to go. I was keeping it for him.'],
        any: ['I have stopped, for them. Only one hand. I need the other.'],
      },
      blade: { pair: ['Two hands! At LAST, somebody sensible.'] },
      end: {
        landing: ['I looked at the top and it was a quarter past. It was a quarter past WHAT. It was wonderful.'],
        bottom: ['She went by. She was counting. She got to the end of it.', 'It was ten past six. I shall never not know that.'],
        more: ['I can go by the hammer. You are very regular. You ought to rest. I say it on the hour.'],
      },
      full: ['There are so many of you that somebody is always late. I am in heaven.'],
    },
  },
  grower: {
    here: 'A glasshouse has come down the beach in the night. It has left a trail',
    steps: [
      [
        'Is this the bottom? I set off a while ago.',
        'I have brought some of them. They have not been outside before. Do not clap.',
      ],
      ['*He is watering the beach.*', 'You never know.'],
      ['Nobody has ever told me that I was the gardener. They say, ask the gardener. I say, I am only the under-gardener.', 'We have all been waiting for him. He is a very quiet man.'], // prettier-ignore
      [
        'I have been under-gardener for two hundred years.',
        { ask: [['"There is nobody else."', ['*Both of his eyes come round to look at you.*', 'I have thought that. In the winter, mostly.', 'You will not tell the lettuces.'], 'nobody'], ['"What is he like?"', ['He leaves everything to me. He never says a word against it.', 'I think he must be very pleased.'], 'pleased']] }, // prettier-ignore
      ],
      ['Something has come up. There, look. By your foot. By your other foot.', 'I do not know what it is! I have not planted anything!', '*He has put a very small fence round it.*'], // prettier-ignore
      [
        'It is only a bean. You put it somewhere, and you go on standing near it. That is the whole of what I know.',
        { gift: 'bean' },
      ],
      ['The heron and I have been standing in the shallows. She says that she does it for the discipline.', 'I said that I was seeing whether she would take.'], // prettier-ignore
      ['She knew all of their names. The lettuces. She made them up. I had been calling them the lettuces.', 'I have kept on with it. That one is called Good Morning. She said it to that one first.'], // prettier-ignore
      ['*There is a new board on the side of the glasshouse. It says GARDENER. The paint is wet. He is standing in front of it.*', 'It is only to see how it looks.'], // prettier-ignore
      [
        'I have taken on somebody. A reedling. It has a bucket.',
        'I heard it tell the crab: I am only the under-gardener.',
        '*He has to go indoors for a bit.*',
      ],
    ],
    small: ['Mind him. He has only just come up.', 'I was going to be over there by now.', 'It wants rain. *He looks at the onion.*', 'That is a weed. That is also a weed. They are doing so well.', 'You are standing in the sun. No, stay there. You look as if you need it.'], // prettier-ignore
    cut: ['Just above the leaf. Then you get two.', 'If you must do that, there is a hedge.'],
    on: {
      back: ['I was only in there a season. I put in some spring greens. They ought to be coming through about now.'],
      died: ['You want cutting back, that is all. *He has brought the shears.* Oh. You have come up again by yourself.'],
      clean: ['Not a leaf out of place. You have been keeping out of the wind.'],
      ate: {
        onion: ['He was in the next bed to me for ninety years. He cried on everything. It has never looked so well.'],
        joiner: [
          'I had a creeper picked out, for his banister. It is getting on for forty feet. It has started to look for him.',
        ],
        any: ['I put something in, where they were. It is only cress. It is quick.'],
      },
      blade: { penance: ['You could dig with that. Would you?'] },
      end: {
        landing: [
          'A flat bit, facing south, and nobody has put anything on it.',
          '*He has already gone. You can see him. He is on the second step.*',
        ],
        bottom: ['She said good morning. To all of them. It took her until lunch.', 'I had them stood up straight.'],
        more: ['I have sent you up a window box. You will have to do the window.'],
      },
      full: ['I have had to put people in pots.'],
    },
  },
  onion: {
    here: 'Somebody has been crying on the beach. The tide is in further than it should be',
    steps: [
      ['It is the wind.', '*There is no wind.*', 'It is a different wind.'],
      ['Everybody has been so kind. The one with the ladle picked me up, and she looked at me, and she put me down again.', 'She said, no. Not this one. I have never been so', '*You wait. He does not get to the end of it.*'], // prettier-ignore
      ['I used to have nine coats. I give them to people. Somebody is always cold.', 'You had one. No. SHE had one. You have got the scarf that went with it.'], // prettier-ignore
      [
        'I try to think about something else. I think about buttons.',
        { ask: [['"Does it work?"', ['It does until I think about who did them up.'], 'buttons'], ['"You could just cry."', ['*He has never thought of that.*', 'What, on PURPOSE?'], 'purpose']] }, // prettier-ignore
      ],
      ['I cried on purpose. I went round behind the big rock and I had a proper one.', 'It only took ten minutes. I did not know what to do with the rest of the afternoon.'], // prettier-ignore
      ['I will not be needing this one. It is only a bit damp. It is quite a lot damp.', { gift: 'hanky' }],
      [
        'The Understudy asked me to do it in the third act. She cannot cry to order. I said, order?',
        'I did four nights. They had to put the front row in boots.',
      ],
      ['*He is laughing. It goes on for some time. There are tears all down him.*', 'It is the SAME ONES!', 'It was the same ones the whole time!'], // prettier-ignore
      [
        'Somebody asked me what was wrong, and I had a look, all the way in.',
        'There was not anything. It is only how I am finished off.',
      ],
      ['*He is sitting with somebody who is not from here, and who has not said why. He has not asked. He has lent them a coat.*', 'You do not have to do anything, you know. You only have to be damp near them.'], // prettier-ignore
    ],
    small: ['I am all right! I am all right.', 'It was a LOVELY day. That is the trouble.', 'You waved at me yesterday. I have been meaning to say.', 'Do not chop anything. It is not that. It is just the sound.', 'I have had a good one this morning. I feel eleven pounds lighter. I AM eleven pounds lighter.'], // prettier-ignore
    cut: ['Oh! It was so quick.', 'It was beautiful, and then it was over, like everything.'],
    on: {
      back: ['You ate me, and you cried, and I thought: well. At least it is being done properly.'],
      died: ['You were lying there and I put a coat on you. And then another coat. They could not find you for some time.'],
      clean: ['You are not hurt? You are not hurt AT ALL?', '*You will have to come back later.*'],
      ate: {
        grower: ['He used to say, a drop to the left, if you do not mind. He was so tactful.'],
        cook: ['She put me down again. She did not have to do that.'],
        any: [
          'I have done theirs as well as mine. I am getting through them. It is only that there were such a lot of them inside.',
        ],
      },
      blade: { needle: ['That is so THIN.'] },
      end: {
        landing: [
          'Everybody stayed. It got dark and everybody STAYED.',
          'I had brought nine coats. I only had to have one of them back.',
        ],
        bottom: ['She did up my top button. She said, you will catch your death.', 'I did not cry. I would like that written down. I did not cry until AFTER.'], // prettier-ignore
        more: ['Are you all right up there? On your own? I could come and be upset at the bottom, where you could hear it.'],
      },
      full: ['Who ARE all these people. *He is so happy that he has had to sit in a bucket.*'],
    },
  },
  joiner: {
    here: 'Somebody has put up a shelf. There is nothing on the beach to hang it from, and it is up',
    steps: [
      [
        'I am only stopping. I have left everything out.',
        '*He looks at the stair. He looks at it the way that you would look at a pan.*',
      ],
      ['That chair was one of mine. It is not a good chair. It was only meant to be somewhere to put the nails.', 'Then I turned round and there was somebody in it.'], // prettier-ignore
      ['I like to have the next one in my hand before I have finished the last one. Then there is not a gap.', '*He is holding a piece of wood. He does not appear to know that he is.*'], // prettier-ignore
      [
        'You sleep, do you? All of you? At once?',
        { ask: [['"You could try it."', ['*He lies down. He folds, and he folds. He is about the size of a loaf.*', 'What do I do now?', 'Nothing? For how LONG?'], 'sleep'], ['"What do you do at night?"', ['One more.', 'There is always light enough to do one more.'], 'night']] }, // prettier-ignore
      ],
      ['She counted. That was all that she did. She went up them, and down them, and she said the number.', 'You would be surprised how much of a thing it is, to have somebody say the number.'], // prettier-ignore
      ['You had better have this. It is flat, so that it does not roll away from you. I was always losing the other kind down the stairs.', { gift: 'pencil' }], // prettier-ignore
      ['I made a box today. Four sides and a bottom. I went to put on the next bit, and there was not a next bit.', 'It was a BOX. I have been sitting here looking at it.'], // prettier-ignore
      ['The little one with the wrong cut asked me to teach it to measure. It measured its foot. It measured my foot. It measured the sea.', 'It says that the sea is nineteen. I have written down nineteen.'], // prettier-ignore
      [
        'I woke up, and it was light. I had been asleep THE WHOLE TIME.',
        'And it was all still there. I went round and I checked. Somebody had even swept.',
      ],
      ['There is nothing wrong with that stair.', '*He is looking at it. He has not got anything in his hands.*', 'I was just thinking. There is nothing wrong with it.'], // prettier-ignore
    ],
    small: ['That wants a coaster.', 'I am not doing anything. *He is sanding a gull.*', 'Straight. *He has checked you with his head.* Near enough.', 'I shall be off in a minute. I shall just do this.', 'Who put this rock here? It is very good.'], // prettier-ignore
    cut: ['With the grain! WITH it!', 'Nice. Do you want that as a shelf?'],
    on: {
      back: ['There was a rib loose. I have seen to it. I put in another one while I was there.'],
      died: ['Went through one of mine, did you? *He has gone to look at every one of them.* It was not the step. I have checked. It was not the step.'], // prettier-ignore
      clean: ['All the way up and you did not so much as scuff it.'],
      ate: {
        grower: ['There is a box up there with a gap behind it. It was for him to put something in.'],
        clock: ['I shall not know when to stop, now.', '*He hears himself say it.*'],
        any: ['I am making something for them. It is a bench. I do not know who is going to tell me when it is long enough.'],
      },
      blade: { drowned: ['That is hers. *He straightens the guard with his thumb.* There. It had been bothering me.'] },
      end: {
        landing: ['It has been a week. I have not put anything on it. I have put a RAIL on it. That is not a step.'],
        bottom: ['She came up to look. She went all the way, out loud. She said: it is a lovely job.', `“${COUNT[0].toUpperCase() + COUNT.slice(1)},” she said.`], // prettier-ignore
        more: ['Somebody told me that you were doing it. You want to keep your elbow in.'],
      },
      full: ['It is going to want another bench.'],
    },
  },
});
// what the ones who already live there make of each way that it ended
for (const [k, L] of Object.entries({
  reed: { more: ['Somebody up there is hammering in time with my knee.', 'I have changed knees.'], landing: ['I put it down. The other one. There was a floor, and I thought, well.', 'I have taken it up again now. One should not get used to it.'], bottom: ['She stood next to me in the water. She had one shoe off.', 'I said, back foot. She said, I know, I KNOW. She was always like that.'] }, // prettier-ignore
  toad: { more: ['The noise has been going on for some time.', 'I am minded to allow it.'], landing: ['I have seen it. I find that it is the top.', 'Somebody may appeal. They will have to come up here.'], bottom: ['It was nobody’s fault. I have had that case since before I had the hat.', 'Case closed. You may all go home. *Nobody goes home. This is where they live.*'] }, // prettier-ignore
  abbot: { more: ['We have been putting a second part to it. The hammer is a little flat.'], landing: ['There was so much air up there that I had to hold on to somebody.', 'They held on to me back. It was very irregular.'], bottom: ['She knew the hymn. She has all the wrong words to it.', 'We have changed the words.'] }, // prettier-ignore
  cook: { more: ['You are not eating. I can hear that you are not eating. Six o’clock. SHARP.'], landing: ['Eight floors with a full pot, and somebody has the nerve to ask was there any pepper.'], bottom: ['Thin! A STICK! Under there all that time with nobody to cook for her.', 'He did his best. I have shown him about the salt.'] }, // prettier-ignore
  thread: { more: ['It goes: one. One. One.', '2:Somebody ought to do the other one.'], landing: ['We each had a side of the view.', '2:Mine had a boat in it.', 'Mine had you in it.'], bottom: ['She said, are there two of you, or is it me?', '2:We said, it is you. She laughed.', 'She has a cough. We have knitted it something.'] }, // prettier-ignore
  puppet: { more: ['I shouted up! I said WHO IS IT! And it went BANG!', '2:That is a yes, dear.'], landing: ['I can see my HAND from there! It is right THERE! It waved!', '2:I did not know that you could see me.'], bottom: ['I carried a NAIL! It is in the STAIR! It is my nail!', '2:He goes and visits it.'] }, // prettier-ignore
  lamp: { more: ['It is a very small light, from down here. It moves about a good deal. I have been keeping you company.'], landing: ['I left it at the top, on a hook. So that people will know where it is.', 'I have another one. They are very ordinary.'], bottom: ['She asked to hold it. She held it down over the edge, where it is dark.', 'She said: hello. Mind the step.'] }, // prettier-ignore
  moth: { more: ['A solitary figure! At the top of the stair! With a HAMMER!', 'I am already doing it. I do both parts.'], landing: ['The house was full. And there WAS a house. I took nine calls.', 'Eight of them were people asking if I had seen their coat.'], bottom: ['You brought back somebody from before the CURTAIN went up.', 'I shall never be able to follow it. I am going to follow it.'] }, // prettier-ignore
  first: { more: ['I know what that is like.', '*It does not say anything else. It moves over, so that there is room, in case.*'], landing: ['I was sitting nine floors too low. No. Three.', 'I had my back to it the whole time.'], bottom: ['I went and said that I was sorry about the nine of them.', 'She said that they had all been very well looked after, considering. She gave me something for my jaw.'] }, // prettier-ignore
  horse: { more: ['Is it an emergency? It SOUNDS like an emergency. It sounds like one all day.'], landing: ['I was asked to come at eight, and I came at EIGHT.'], bottom: ['Somebody fell in, a long time ago, and I did not hear about it until now.', 'She patted me. She said that I would have been in very good time.'] }, // prettier-ignore
  pen: { more: ['Dear Sir or Madam. Further to the banging.'], landing: ['I took notes. “It was flat,” I have put. “We sat on it.” I do not believe I can improve on that.'], bottom: ['She has asked me to write to some people for her. She has rather a lot of catching up to do.', 'I have ordered more paper.'] }, // prettier-ignore
  house: { more: ['Some of us are trying to sleep. *There is a towel out for you, on the rail.*'], landing: ['I had thirty in. THIRTY. There were people in the bath.'], bottom: ['I have a lady staying. In the back room. She has two eggs.', 'She has not said how long. I have not asked. I have dusted round her.'] }, // prettier-ignore
}))
  if (TALK[k]) for (const e in L) TALK[k].on.end[e] = L[e];
MOMENTS.push(
  { id: 'clay-cook-1', who: ['clay', 'cook'], lines: [['cook', 'Who made this?'], ['clay', 'I did.'], ['cook', 'It has a hole in it.'], ['clay', 'It has a HANDLE in it.'], ['', 'She turns it round. She puts a tentacle through it. There is a pause.'], ['cook', 'I will take nine.']] }, // prettier-ignore
  { id: 'clock-toad-1', who: ['clock', 'toad'], lines: [['clock', 'Have you decided?'], ['toad', 'Not yet.'], ['clock', 'No.'], ['', 'It gets dark. It gets light again.'], ['clock', 'I could sit here for ever.'], ['toad', 'I find in favour of that.']] }, // prettier-ignore
  { id: 'grower-reed-1', who: ['grower', 'reed'], lines: [['grower', 'May I?'], ['', 'He puts a very small fence round her foot.'], ['reed', 'What are you expecting to come up?'], ['grower', 'I never like to say.'], ['', 'She stands extremely still. She has never been anybody’s before.']] }, // prettier-ignore
  { id: 'onion-moth-1', who: ['onion', 'moth'], lines: [['moth', 'How do you do it? The real ones?'], ['onion', 'I just think about somebody going home.'], ['moth', 'Going home sad?'], ['onion', 'No, just going home.'], ['', 'They are both off. It is in the second act now.']] }, // prettier-ignore
  { id: 'clay-clock-1', who: ['clay', 'clock'], lines: [['clay', 'It is a wheel.'], ['clock', 'It is a face.'], ['clay', 'It goes round.'], ['clock', 'So do I.'], ['', 'They have been saying this to each other for two hundred years. It is how they say good morning.']] }, // prettier-ignore
  { id: 'joiner-first-1', who: ['joiner', 'first'], lines: [['joiner', 'You had my chair.'], ['first', 'I thought that it was a throne.'], ['joiner', 'It was for the nails.'], ['', 'It laughs. It has never done that before. Several people come out to see what has broken.'], ['first', 'All that TIME.']] }, // prettier-ignore
  { id: 'joiner-puppet-1', who: ['joiner', 'puppet'], lines: [['puppet', 'You are made of WOOD!'], ['joiner', 'So are you.'], ['puppet', 'Are you my DAD?'], ['', 'The Joiner looks at him, with his head very level.'], ['joiner', 'I could do you a better knee.'], ['puppet2', 'He would like that, dear. So would I.']] }, // prettier-ignore
  { id: 'onion-abbot-1', who: ['onion', 'abbot'], lines: [['abbot', 'I have been hit by the sea every day of my life.'], ['onion', 'That must have been awful.'], ['abbot', 'It was perfectly all right.'], ['', 'He thinks about it.'], ['abbot', 'It was awful.'], ['', 'He is lent a coat. It does not fit over the shell. He wears it as a hat.']] }, // prettier-ignore
  { id: 'joiner-grower-1', need: 'joiner-first-1', who: ['joiner', 'grower'], lines: [['grower', 'I had thought, something up the banister. A climber.'], ['joiner', 'How long does it take?'], ['grower', 'It does not finish.'], ['', 'He holds that up to the light, and looks along it.'], ['joiner', 'And that is all right, is it?'], ['grower', 'It is the whole idea.']] }, // prettier-ignore
);
// what he has put up on the beach since you were last here. One thing a visit, and then he only mends them
export const MADE = [
  ['A shelf', 'There is nothing to put on it. People have started bringing things'],
  ['A bench', 'It says FOR ANYBODY'],
  ['A gate', 'It does not keep anything in. It is only so that you can lean on it'],
  ['A very small step', 'It is for the reedlings, to see over'],
  ['A bird table', 'The gulls eat standing up. He has asked them to sit'],
  ['A box', 'Four sides and a bottom. It is finished. He has written FINISHED on it'],
];
