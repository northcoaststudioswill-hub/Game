// People who live a long way from this stair and have come to have a look at it: three from along the coast, four from a good deal
// further up than anybody has mentioned. Most of them turn up once in a room that is not theirs, before you have any idea where they
// come from, and go home again. Where they live, everything else about them is still waiting. Rules and words only, no DOM.
//
//   run.paceq   { L: [{ k, f, done }], seat: { k, f, done } or null }   who is on the stair this hunt, and the lowest floor they get to
//   led.pacemet { saw: { k: 1 }, met: { k: times fought }, beat: { k: 1 } }
// They are spelt '@horse' in a wave, as Pell and everybody else who walks in is. None of them says where they live. They only do not fit.
import { Exact as Math } from './exact.js';
const DT = 1 / 60,
  o1 = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
//   intro what they say walking in      again when you have fallen to them and come back      left as they go. The last of it is what it did for you
//   hello what they say when you get to where they live, if this is how you met               do  what they leave you with
export const PASSING = {
  horse: {
    intro: ['Was that all of them? Oh. I came such a long way.', 'You are still standing up. It had better be you, then.'],
    again: 'You got up. Good. I would have felt dreadful.',
    left: ['“If you are ever in trouble,” she says, and looks hopeful. She will be along at the next master’s.'],
    hello: ['It is you! I told everybody about you. There was only the sea, but I told it.', 'I am a good deal better at this on the flat. Watch.'],
    do: (S, run) => (run.help = [...(run.help || []), 'cavalry'].slice(-3)),
  },
  clay: {
    intro: ['I came down for a cup. I left it on a step, a good way up from here.', 'Is that it? No. That is a limpet. Hold still, you are nearly round.'],
    again: 'You have dried a funny shape. Never mind. Again.',
    left: ['You ask how far up he lives. He counts it on one hand, and then he needs the other hand.', 'He had the cup all along. +12 maximum health.'],
    hello: ['It is you. You have not brought the cup.', 'Do not mind the floor. It goes round. I ought to have said, but you would only have asked where.'],
    do: (S) => ((S.p.max += 12), (S.p.hp += 12)),
  },
  pen: {
    intro: ['You will not know me. I have written to you eleven times.', 'Stay over there. It is no good if you are standing next to it.'],
    again: 'Returned to sender. We shall try that again.',
    left: ['He goes at once, so that he can write and tell you that he has gone.', 'There was a stamp left over. One art charge.'],
    hello: ['It is you. You found the address.', 'Round that side, please. I have kept your place, and nine letters.'],
    do: (S) => (S.p.meter = Math.min(S.meterCap, S.p.meter + 1)),
  },
  clock: {
    intro: ['You are late. No. I am early. One of us is, and it will not be the stair.', 'Somebody went down past me, counting. I have come to see what she got to.'],
    again: 'It is still half past. There is plenty of time.',
    left: ['She listens to all three of your hearts. “Slow,” she says. “You are all slow, down here.”', 'She tells you when the next master starts. Two parries will break them.'],
    hello: ['There you are. I said half past, and it is.', 'I have not let anybody touch anything since. Please do not touch anything.'],
    do: (S, run) => (run.tip = 1),
  },
  house: {
    intro: ['I saw a light, and there is usually somebody who wants a room.', 'No? Then you are standing in my hall.'],
    again: 'You did not wipe your feet. I noticed on your way down.',
    left: ['She has left an egg on the step, and a card. The card says: sea view. Heal 40.'],
    hello: ['You got the card, then.', 'It is the same room. You can hear the sea from it. It has been asking after you.'],
    do: (S) => S.heal(40),
  },
  grower: {
    intro: ['Has anybody been watering this floor?', 'No. I thought not. It wants something digging into it.'],
    again: 'I have turned you over. You will do better facing that way.',
    left: ['He pushes something into the floor with his foot. He only has the one. “Wait there,” he tells it. +12 maximum health.'],
    hello: ['It is coming up nicely, that floor of yours. I look over the edge.', 'Mind the lettuces.'],
    do: (S) => ((S.p.max += 12), (S.p.hp += 12)),
  },
  // he is in somebody else’s chair, and she is only downstairs
  onion: {
    intro: ['I fell down the stairs. All of them. I am not crying about that.', 'There was a chair here. I expect it is somebody’s.'],
    again: 'Do not get up. It sets me off.',
    left: ['He goes, and comes back for his coat, and then for another coat'],
    hello: ['I went all the way back up. Do not ask me how many that is. I was crying.', 'It was the stairs. It was not you. It was a bit you.'],
    do: (S) => S.heal(999),
  },
}; // prettier-ignore
export const ORDER = ['horse', 'clay', 'pen', 'clock', 'house', 'grower'],
  LATE = ['horse', 'pen', 'house', 'clay', 'clock', 'grower', 'onion', 'joiner'];
// how many of them walk down in front of her
const CROWD = ['skit', 'skit', 'spear', 'skit', 'clam'];

export const blank = () => ({ v: 1, saw: {}, met: {}, beat: {} });
const only = (q) => Object.fromEntries(Object.entries(o1(q)).filter(([k, v]) => LATE.includes(k) && Number.isFinite(v)));
export const mend = (q) => ({ ...o1(q), v: 1, saw: only(o1(q).saw), met: only(o1(q).met), beat: only(o1(q).beat) });
// whoever you have met where they live has no need to come all this way
const known = (led, k) => {
  const m = o1(led.m)[k];
  return !!(m && m.ate + m.spared);
};
export const been = (led, k) => !!o1(o1(led.pacemet).beat)[k];

// who sets out for the stair when you do. homes: how often you have come home
export function plan(rnd, led, homes) {
  const L = homes < 1 ? [] : ORDER.filter((k) => !known(led, k) && !been(led, k)),
    q = { L: [], seat: null };
  if (L.length) q.L.push({ k: L[0], f: homes < 3 ? 1 : (rnd() * 2) | 0, done: 0 });
  // and another higher up, but only if there has been nothing else new for a while (run.pacedry, which main.js keeps)
  if (homes >= 3 && L.length > 1) q.L.push({ k: L[1], f: 2, dry: 1, done: 0 });
  // and once, when somebody has gone out for a minute
  if (homes >= 3 && !known(led, 'onion') && !been(led, 'onion')) q.seat = { k: 'onion', f: homes > 5 ? 1 : 2, done: 0 };
  return q;
}
export function mendQ(run) {
  const q = o1(run.paceq);
  if (!Array.isArray(q.L)) return void delete run.paceq;
  const fit = (r) => r && Object.hasOwn(PASSING, r.k || '') && Number.isFinite(r.f);
  run.paceq = { L: q.L.filter(fit), seat: fit(q.seat) ? q.seat : null };
}
// is one of them in this room? Gives the whole of it: she likes to have somebody to ride through on the way
export function waveFor(run) {
  const q = o1(run.paceq),
    r = (q.L || []).find((s) => !s.done && run.floor >= s.f && (!s.dry || run.pacedry));
  if (!r || run.room < 1 || run.rush || run.door === 'elite') return null;
  return { k: r.k, crowd: r.k === 'horse' ? CROWD.slice(0, 4 + Math.min(1, run.floor)) : null };
}
// and is one of them sitting where a master should be? Not if you have already lost to him twice: whoever lives there has come back
export function seatOf(run) {
  const s = o1(run.paceq).seat;
  return s && !s.done && run.floor >= s.f && run.floor < 4 && !run.rush && !run.below && !run.road && !run.upper && (run.fell || 0) < 2 ? s : null;
} // prettier-ignore
export const isPassing = (k) => Object.hasOwn(PASSING, k);
export const words = (run, k, fell = 0) => {
  const q = PASSING[k];
  return { intro: fell ? [q.again] : q.intro, left: q.left, pace: 1 };
};
// beaten: they go home, and leave something
export function gone(S, run, k) {
  const q = o1(run.paceq);
  for (const s of [...(q.L || []), q.seat]) if (s && s.k === k) s.done = 1;
  PASSING[k].do(S, run);
}
// where they live, the first time, if you have met before
export const hello = (led, k) => (isPassing(k) && been(led, k) && !known(led, k) ? PASSING[k].hello : null);

// ---------------------------------------------------------------- in the fight (sim.js calls this every step there is anybody still to come)
// She does not wait to be asked. A little way into it she goes straight through whoever is there, once for each of them, and again if she has to
export function step(S) {
  const w = S.waves[0];
  if (!w || w[0] !== '@horse') return;
  S.paceT = (S.paceT || 0) + DT;
  if (S.paceT < 4) return;
  S.paceT = 2.2;
  const p = S.p,
    L = S.enemies.filter((e) => S.alive(e)).slice(0, 5);
  L.forEach((e, i) => {
    // along the room, one way and then the other, and never through you
    const s = i % 2 ? -1 : 1,
      a = (s * Math.PI) / 2,
      shape = { t: 'line', x: -s * 13.5, z: e.z, a0: a, len: 27, w: 2.2 };
    S.mine.push({ shape, t: 0, T: 0.5 + i * 0.56, dmg: 400, post: 200, how: 'tech', k: 'hooves', a });
    S.emit('whistled', { shape, T: 0.5 + i * 0.56, first: !i });
  });
  void p;
  if (L.length) S.emit('paceride', {});
}
