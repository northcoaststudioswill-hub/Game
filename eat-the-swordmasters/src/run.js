// The shape of a run: what is in each room, which ways lead on, and what they give you. Shared by the game and the bots.
import { FLOORS, SEATS, DEEP, STRANGERS } from './data.js';
export const ROOMS = 3; // fights per floor before the master
const COST = { skit: 1, spear: 1.3, jelly: 1, eel: 1.6, bell: 1.7, shell: 2.2, clam: 1.1, urchin: 1.9, nurse: 1.5 };
const POOL = [
  ['skit', 'skit', 'spear', 'clam'],
  ['skit', 'spear', 'jelly', 'shell', 'clam', 'urchin'],
  ['skit', 'spear', 'jelly', 'eel', 'eel', 'bell', 'nurse'],
  ['spear', 'jelly', 'eel', 'bell', 'shell', 'urchin', 'nurse', 'clam'],
];
export const TRAITS = { kindled: 'Kindled', echoing: 'Echoing', tidal: 'Tidal' };
export const DOORS = {
  hunt: { name: 'Follow the noise', gives: 'A mutation', desc: 'An ordinary fight.' },
  elite: { name: 'Follow the silence', gives: 'A deep mutation', desc: 'Something here is stronger than it should be.' },
  whet: { name: 'The whetstone', gives: 'Your blade cuts 12% harder', desc: 'A fight over a good stone.' },
  shell: { name: 'The nursery', gives: '+20 maximum health', desc: 'A fight among the eggs.' },
  stranger: { name: 'Someone is sitting there', gives: 'Hard to say', desc: 'They have not seen you yet.' },
  pool: { name: 'A quiet pool', gives: 'Heal most wounds, one art charge', desc: 'Nobody is there. You rest.' },
};
export function waves(rnd, floor, room, door) {
  const P = POOL[floor],
    n = room === 0 ? 2 : 3,
    W = [];
  for (let j = 0; j < n; j++) {
    let b = 2 + floor * 0.75 + room * 0.35 + j * 0.45;
    const w = [];
    while (b >= 0.9 && w.length < 4) {
      const c = P.filter(
        (k) =>
          COST[k] <= b + 0.25 &&
          !(k === 'nurse' && (!w.length || w.includes('nurse'))) &&
          !(w.filter((q) => q === k).length >= 2),
      );
      if (!c.length) break;
      const k = c[(rnd() * c.length) | 0];
      w.push(k);
      b -= COST[k];
    }
    W.push(w);
  }
  if (door === 'elite') {
    const c = P.filter((k) => !['bell', 'nurse', 'jelly'].includes(k)),
      k = c[(rnd() * c.length) | 0],
      t = Object.keys(TRAITS)[(rnd() * 3) | 0];
    W[n - 1] = [k + ':' + t, 'skit'].slice(0, floor ? 2 : 1);
    W.splice(1, n - 2);
  }
  return W;
}
export function offers(rnd, run) {
  const a = ['hunt', 'elite', 'whet', 'shell'];
  if (!run.pooled) a.push('pool');
  if (!run.metNow && (run.met || []).length < STRANGERS.length) a.push('stranger');
  const o = [rnd() < 0.5 ? 'hunt' : 'elite'];
  const r = a.filter((x) => x !== o[0]);
  while (o.length < 3) o.push(r.splice((rnd() * r.length) | 0, 1)[0]);
  return o;
}
export function claim(sim, door) {
  const p = sim.p;
  if (door === 'whet') p.whet = (p.whet || 0) + 1;
  if (door === 'shell') {
    p.max += 20;
    p.hp += 20;
  }
  if (door === 'pool') {
    sim.heal(p.max * 0.7);
    p.meter = Math.min(sim.meterCap, p.meter + 1);
  }
}
export const HAZ = [null, 'shells', 'threads', 'lamps'];

// one master per seat; prefer someone the player has not met yet
export function seat(rnd, known = {}) {
  return SEATS.map((s) => {
    const n = s.filter((k) => !known[k]);
    const L = n.length && n.length < s.length ? n : s;
    return L[(rnd() * L.length) | 0];
  });
}
export function stranger(rnd, run) {
  const L = STRANGERS.filter((s) => !(run.met || []).includes(s.id));
  return L[(rnd() * L.length) | 0];
}
// resolves a choice; returns an extra line of text when the outcome was not known in advance
export function resolve(sim, run, fx, rnd) {
  const p = sim.p,
    hurt = (n) => {
      p.hp = Math.max(1, p.hp - n);
    },
    big = (n) => {
      p.max = Math.max(40, p.max + n);
      p.hp = Math.min(p.max, p.hp + Math.max(0, n));
    };
  switch (fx) {
    case 'teach':
      hurt(20);
      run.student = 'taught';
      break;
    case 'eatstudent':
      big(15);
      p.ate++;
      run.student = 'eaten';
      break;
    case 'trade': {
      big(-30);
      const L = DEEP.filter((m) => !p.mut[m.id]);
      if (L.length) {
        const m = L[(rnd() * L.length) | 0];
        p.mut[m.id] = 1;
        return `You now have ${m.name}. ${m.desc}`;
      }
      break;
    }
    case 'heal25':
      sim.heal(25);
      break;
    case 'rob':
      p.whet += 2;
      p.curse = (p.curse || 0) + 1;
      break;
    case 'full':
      sim.heal(999);
      break;
    case 'bet':
      if (rnd() < 0.5) {
        big(35);
        return 'A pearl. The snapper looks at you with real admiration, and one eye.';
      }
      hurt(35);
      return 'It is the eye. It is very angry about the light.';
    case 'charge':
      p.meter = Math.min(sim.meterCap, p.meter + 1);
      break;
    case 'whet':
      p.whet++;
      break;
    case 'max20':
      big(20);
      break;
    case 'yes':
      big(10);
      sim.heal(999);
      break;
    case 'no':
      p.whet++;
      hurt(25);
      break;
    case 'hearts':
      p.mut.hearts = 1;
      break;
    case 'long':
      p.mut.long = 1;
      break;
  }
  return null;
}
