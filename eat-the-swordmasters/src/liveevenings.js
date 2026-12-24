// Evenings: now and then you come home and something is going on. Nobody has to join in. Words, and the rules for when; no DOM. liveshore.js stands
// everybody where they ought to be.
//   air    the hour and the weather it happens in, whatever they would have been      who   somebody it cannot happen without      n  how many are needed
//   say    q => lines, in the format of shoretalk.js moments, [who, text]. An { ask } is you. Lines for people who are not here are left out
//   left   what is still there next time you are home: a word liveshore.js knows how to build
import { hash } from './liverules.js';
const ask = (...L) => ({ ask: L });
// what each of them does with a birthday they had not known that they had
const BDAY = {
  reed: ['I do not have them.', '*She stands on the other leg, to make a wish.*'],
  toad: ['I should like some time to consider that.', '*He has blown the candle out. It was hours ago. He was only breathing.*'],
  abbot: ['I am three hundred and one, then.', '*From inside him comes a very small cheer, and a very small cake.*'],
  cook: ['Who made this? It is dry. Who MADE this?', '*She has some more, to be sure. She has to go and see to the fire.*'],
  thread: ['It is ours.', '2:We have half each.', 'You have the bigger half.', '2:It is YOUR birthday.'],
  puppet: ['MINE? Is it REALLY? How OLD am I?', '2:We never knew, dear. *There is a silence.* Say six.', 'I am SIX!'],
  lamp: ['*They lean over the candle. Neither of them likes to be the brighter one.*', 'It is only small. It is doing so well.'],
  moth: ['*She has a speech. It is not a long one.*', 'Thank you.', '*Everybody waits for the rest of it. That was it.*'],
  first: ['*It looks at the cake for a long time. It cuts it into as many pieces as there are people.*', '*It has counted itself. It has counted itself once.*'],
  horse: ['And I was HERE for it! I was here the whole TIME!'],
  pen: ['*Everybody has signed the card. He reads it. He reads it again.*', 'There is a spelling mistake in this. *He puts it inside his shell.* I shall never forgive you.'],
  house: ['You should not have. *There are lights on in every one of her windows.* You should not have!'],
  clay: ['*Somebody has made him a cup. It is dreadful.*', '*He turns it round, and round.* I would not change a thing.'],
  clock: ['At what TIME?', '*Somebody says, about now.*', '*She strikes. She had not known that she was going to.*'],
  grower: ['Is it that time of year?', '*He plants the candle.*'],
  onion: ['*You had all been quite sure how this would go.*', '*He laughs. He laughs until his top button comes off.*'],
  joiner: ['*It is a box. He opens it. There is nothing in it.*', 'It is empty. *He looks up.* It is finished, and it is EMPTY.'],
}; // prettier-ignore
const ROWS = [
  ['whose rock that is', 'the flat one', 'the other flat one', 'It is the crab’s. It has been trying to say.'],
  ['what you call that bird', 'a dipper', 'Geoffrey', 'It has gone. They are both quite sure that it went because of the other one.'],
  ['which way up the picture goes', 'that way', 'this way', 'You turn it on its side. It is a very good picture of a different beach.'],
  ['who was here first', 'the one', 'the other', 'The sea was. It comes up while you are saying so, and stands on everybody’s feet.'],
]; // prettier-ignore
export const EVENINGS = [
  {
    id: 'play', air: { h: 'dusk', w: 'clear' }, who: 'moth', n: 3, name: 'The theatre is open', left: 'seats',
    say: (q) => [
      ['', 'There are seats out. A line has been drawn in the sand, and on the other side of it is somewhere else.'],
      ['moth', 'Places. We open in one minute. *She sees you.* You are in it.'],
      ask(
        ['Be the sea', [['', 'You lie down and go in and out. It is a very long part. At the end of the second act somebody drowns in you.'], ['moth', 'Too much. *She is writing it down.* Do it exactly like that tomorrow.']]],
        ['Be the door', [['', 'You stand there with your arms out and are shut. In the last scene they all want to come through you at once.'], ['puppet', 'You are a very good DOOR! I forgot you were PEOPLE!']]],
        ['Sit at the front', [['', 'You sit down at the front. She looks at the empty line where you would have been, and she does all of it to that.']]],
      ),
      ['toad', 'Has it started?'],
      ['', 'It has been over for some time.'],
      ['onion', 'It was a COMEDY? *He is soaked.*'],
      ['clock', 'It ran eleven minutes over. I did not say anything. I was enjoying it.'],
      ['reed', 'The fighting was wrong. *She has not taken her eyes off it.* Is there more?'],
      ['', 'Nobody is sure that it has finished. Then somebody claps, with a great many arms.'],
      void q,
    ],
  },
  {
    id: 'supper', air: { h: 'night', w: 'clear' }, who: 'cook', n: 4, name: 'Everybody is sitting down', left: 'plates',
    say: (q) => [
      ['', 'It has gone dark, and there is one long cloth, and everybody is round it. There is a space.'],
      ['cook', 'You are late. It is hot. Sit.'],
      ask(
        ['Sit next to whoever has said least', [['', `It is ${q.name(q.quiet)}. You do not say anything either. Half way through, something is put on your plate, off theirs.`]]],
        ['Sit in the middle', [['', 'Everything goes past you. You pass it on. It is some time before you notice that you have been holding eight dishes and nobody has once had to reach.']]],
        ['Help to bring it out', [['cook', 'Not that one. That one is for show.'], ['', 'She gives you the ladle to hold. She does not say anything about it. The talking stops, for a moment, and goes on again.']]],
      ),
      ['first', '*It has pushed its bowl away. There is some in it.* I am going to see if I want it later.'],
      ['toad', 'I second that.'],
      ['', 'That was the soup. They have been on the pudding since eight.'],
      ['puppet', 'I ate a WHOLE one!'],
      ['puppet2', 'He held it, dear. He held it very well.'],
      ['', 'It goes on until the candles are only wicks. Somebody has fallen asleep against you. You find that you can do the washing up without moving.'],
    ],
  },
  {
    id: 'quarrel', air: { h: 'day', w: 'wind' }, n: 3, name: 'Two people are not speaking', left: null,
    say: (q) => {
      const [what, a, b, third] = ROWS[q.i % ROWS.length],
        [A, B] = q.two;
      return [
        ['', `They are standing with their backs to each other. It is about ${what}.`],
        [A, `It is ${a}.`],
        [B, `It is ${b}.`],
        ['', 'They both look at you.'],
        ask(
          [`“It is ${a}.”`, [[A, 'Thank you.'], [B, 'Well!'], ['', 'By the time that it is dark they have found something wrong with you, and they are getting on beautifully.']], 'sideA'],
          [`“It is ${b}.”`, [[B, 'THERE.'], [A, 'I see.'], ['', 'One of them does not speak to you until supper. Then they ask if you would like the crust.']], 'sideB'],
          ['“It is neither.”', [['', third], [A, 'Oh.'], [B, 'I was going to say that.'], [A, 'You were not!'], ['', 'It is a completely different quarrel. They are enjoying it a great deal more.']], 'sideC'],
        ),
      ];
    },
  },
  {
    id: 'birthday', air: { h: 'dusk', w: 'wind' }, n: 3, name: 'It is somebody’s birthday', left: 'candle',
    say: (q) => [
      ['', 'Somebody has found a small candle, and there is only one thing that you can do with one of those. There is a cake under it now.'],
      ['', 'Nobody knows whose birthday it is. They have all looked at each other, and now they are looking at you.'],
      ask(...q.three.map((k) => [`“It is ${q.name(k)}’s.”`, [...BDAY[k].map((l) => (l.startsWith('2:') ? [k + '2', l.slice(2)] : l[0] === '*' && l.slice(1).indexOf('*') === l.length - 2 ? ['', l.slice(1, -1)] : [k, l])), ['', 'It is written down, so that it will be the same day next year. Nobody has said which day that was.']], 'bday_' + k])),
    ],
  },
  {
    id: 'storm', air: { h: 'night', w: 'rain', storm: 1 }, n: 2, name: 'There is a storm coming in', left: 'wrack',
    say: (q) => [
      ['', 'It comes in sideways. The tents have gone up like birds, and everybody is holding on to something.'],
      ['horse', 'It is an EMERGENCY! *She is crying with joy.* It is a REAL one!'],
      ['joiner', 'Mine are holding. *He has his arms round four of them.* They are HOLDING!'],
      ask(
        ['Hold the fire', [['', 'You put yourself over the top of it, all of you, and you hiss. It is still alight in the morning. So are you, a bit.']], 'fire'],
        [q.here('lamp') ? 'Hold the light' : 'Hold the stair', q.here('lamp') ? [['lamp', 'I can manage. *They cannot.* Oh. Thank you. I have only ever been the one that does that.']] : [['', 'You take hold of the bottom of the stair, and you do not let go of it. It would not have gone anywhere. It is good for it to know.']], 'light'],
        ['Hold everybody', [['', 'You have eight arms. It is the first time that it has come out exactly right.'], ['', 'Nobody lets go, for quite a while after it has stopped.']], 'all'],
      ),
      ['abbot', 'It is only arriving. *He is humming it, as it comes.* I have known this one all my life.'],
      ['', 'By the morning the whole beach has been moved about a foot to the left. Everybody agrees that it is better.'],
    ],
  },
  {
    id: 'story', air: { h: 'night', w: 'fog' }, n: 3, name: 'Somebody is telling a story', left: null,
    say: (q) => [
      ['', 'You cannot see past the fire. Somebody has begun a story, and everybody has to do a bit.'],
      [q.any[0], 'There was a house at the bottom of the sea, and somebody knocked.'],
      [q.any[1], 'And whoever was in it said: who is there?'],
      [q.any[2], 'And nobody said anything. *It has gone very quiet.* So they opened it.'],
      ['', 'It has got round to you.'],
      ask(
        ['“It was you.”', [['', 'Somebody shrieks. It is a while before it can be worked out who.'], [q.any[0], 'I knew it was going to be that. I was only making the noise to be polite.']]],
        ['“It was the sea. It wanted to come in.”', [[q.any[1], 'But it was already'], ['', 'There is a pause, in which you can hear it. It is about twelve feet away. It has stopped to listen.']]],
        ['“They had left something on the stove.”', [['', 'Nobody had expected that. They talk about what it might have been until they are too hungry to be frightened.']]],
      ),
      ['toad', 'Who IS there?'],
      ['', 'He has only just got to that part. Everybody has to be frightened all over again.'],
    ],
  },
  {
    id: 'swim', air: { h: 'dawn', w: 'clear' }, n: 3, name: 'Everybody is going in', left: 'towels',
    say: (q) => [
      ['', 'Nobody has said anything about it. There is a row of clothes on the sand, and a row of people up to their middles.'],
      ['cook', 'It is FREEZING. Come in. It is lovely.'],
      ['onion', 'I have only ever been wet from this side!'],
      ask(
        ['Go right under', [['', 'You had forgotten. It is quite dark, and you can hear all of their feet. You stay down there and look up at them, one at a time.'], ['', 'When you come up, there is somebody wading out to look for you.']]],
        ['Let them hold on to you', [['puppet', 'I am SWIMMING! *He is on your head.*'], ['', 'By the end you have six of them. You go round the rock, very slowly, like a ferry.']]],
        ['Mind the clothes', [['', 'You sit there with nine coats and a lid. It is quite a responsibility. Everybody waves at you from the water, every single time that they come up.']]],
      ),
      ['reed', 'I shall just stand. *She is in up to the feathers. She has gone the furthest out of anybody.*'],
      ['abbot', 'It is hitting me, and I do not mind. *He laughs.* It is hitting me and I ASKED it to!'],
      ['clay', '*He had better not. He holds the towels. He has made some of them into cups.*'],
      ['', 'There is a fire, afterwards, and nobody can feel their feet. Some of them count theirs, to be sure.'],
    ],
  },
  {
    id: 'band', air: { h: 'dusk', w: 'rain' }, n: 4, name: 'There is a sort of music', left: null, tune: 1,
    say: (q) => [
      ['', 'It has been raining into the pans, and somebody noticed that it was nearly in time.'],
      ['cook', 'I have got the lids.'],
      ['clock', 'One. Two. Three. *She is trembling.* I am allowed to do this ALL NIGHT?'],
      ['thread', 'We do the string.', 1],
      ['abbot', 'Hm.'],
      ['', 'You are looked at.'],
      ask(
        [q.pins > 2 ? 'Wind the tin' : 'Play the spoons', q.pins > 2 ? [['', 'You wind it. There are holes in the tune, and every time that it comes to one, somebody puts something in.'], ['', 'It has never been the same twice, and it has never sounded so nearly right.']] : [['', 'You have eight spoons and no idea. By the second verse the idea has turned up.']], 'tune'],
        ['Hold one note', [['', 'It is a low one. You find it at the bottom of yourself. Everybody else goes up and down on it like people on a stair.']], 'note'],
        ['Dance', [['', 'You had not known that you could. It is all from the middle. The rain comes down and does not know where to land.'], ['moth', 'I am going to be sick with envy. Do not STOP.']], 'dance'],
      ),
      ['', 'Afterwards nobody can remember how it went. For weeks you hear people trying to, on their own, when they think that there is nobody about.'],
    ],
  },
  {
    id: 'race', air: { h: 'day', w: 'clear' }, n: 3, name: 'There is a race on', left: 'boats',
    say: (q) => {
      const w = q.i % 3,
        r = (i) => i === w ? [['', 'It wins. It does not know that it has. It goes on, over the horizon, and it is still winning.']] : [['', ['The walnut gets half way, and somebody inside it asks the way.', 'The shoe goes round and round. It is having a lovely time. It comes last, and gets the biggest cheer.', 'The cup fills up, very slowly, and goes down with its handle in the air. There is a silence. Hats are taken off.'][i]]]; // prettier-ignore
      return [
        ['', 'There are three boats on the water, each about as long as your eye: a walnut, a shoe, and a cup. Everybody has put a button on it.'],
        ['pen', 'I am the umpire. I have a flag. *He has written FLAG on a piece of paper.*'],
        ask(['The walnut', r(0)], ['The shoe', r(1)], ['The cup', r(2)]),
        ['horse', 'I got there first!'],
        ['pen', 'You were not in it.'],
        ['horse', 'I KNOW!'],
        ['', 'All the buttons are given back. Nobody has the ones that they started with. It takes until dark to do everybody up.'],
      ];
    },
  },
  {
    id: 'nothing', air: { h: 'night', w: 'clear' }, n: 5, late: 6, name: 'Nothing is happening', left: null,
    say: () => [
      ['', 'Everybody is lying on their backs. There is nothing on. Nobody has thought of anything.'],
      ask(
        ['Lie down as well', [['', 'You lie down. It takes some of you longer than others.']]],
        ['Ask what is going on', [['', '“Nothing,” somebody says. They say it as though it were a very good seat, and they had been keeping it for you.']]],
      ),
      ['', 'One of them says a number. After a bit somebody else says the next one. You all get as far as four hundred and nineteen.'],
      ['', 'Nobody knows what it was that you were counting.'],
    ],
  },
]; // prettier-ignore
// which it is tonight, if it is any. L: led.live, home: who lives here, day: on the shore. Everything once, in no particular order, and then nothing sooner than
// twelve visits after the last time
export function evening(L, home, day) {
  const E = L.eve;
  if (E.day === day) return EVENINGS.find((e) => e.id === EVENINGS[E.at | 0].id) || null;
  if (day - (E.day || -9) < 4) return null;
  const done = EVENINGS.filter((e) => E[e.id]).length,
    can = EVENINGS.filter((e) => home.length >= e.n && (!e.who || home.includes(e.who)) && done >= (e.late || 0) && (E[e.id] == null || (done >= 8 && day - E[e.id] >= 12))),
    nu = can.filter((e) => E[e.id] == null),
    M = nu.length ? nu : can;
  if (!M.length) return null;
  const e = M[Math.floor(hash(L.s, day, 'eve') * M.length)];
  E.day = day;
  E.at = EVENINGS.indexOf(e);
  return e;
} // prettier-ignore
// its lines, for whoever is here. c: { home, day, name(k), quiet, pins }
export function script(e, c) {
  const L = c.home.slice().sort((a, b) => hash(c.day, a) - hash(c.day, b)),
    q = { ...c, i: Math.floor(hash(c.day, e.id) * 12), any: [0, 1, 2].map((i) => L[i % L.length]), two: [L[0], L[1]], three: L.slice(0, 3), here: (k) => c.home.includes(k) }, // prettier-ignore
    there = (w) => !w || c.home.includes(w.replace(/2$/, '')),
    tidy = (M) =>
      M.filter(Boolean).flatMap((l) =>
        l.ask ? [{ ask: l.ask.map(([t, a, w]) => [t, tidy(a), w]) }] : there(l[0]) ? [{ w: l[0] || null, t: l[1] }] : [],
      );
  return tidy(e.say(q));
}
