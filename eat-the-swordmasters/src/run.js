// The shape of a run: what is in each room, which ways lead on, and what they give you. Shared by the game and the bots.
import { SEATS, DEEP, DIFFS, MASTERS, HEARD, TERMS, EARLY, HUNTER } from './data.js';
import { SPECIAL } from './goals.js';
import { known, visitor, later } from './strangers.js';
import { WDOORS, pieceAt, isPiece, errandDoor, groundFor, hazFor, folk, rivalAt, rooms } from './widerun.js';
import { put } from './wideground.js';
import { enterPiece } from './wideset.js';
import { isRival, lines as rivalLines } from './widerivals.js';
import { collector } from './wideerrands.js';
import { waveFor, isPassing } from './pacefolk.js'; // people who live a long way from here
import { help, GIVE, ROOMS as FIRST } from './firsthand.js';
import { press, PRESS } from './hardhand.js';
export { ROOMS, rooms, isPiece, isErrand } from './widerun.js'; // rooms(run) says how many there are on a floor. ROOMS is only how many there used to be
const ROOMS0 = 3,
  COST = {
    skit: 1,
    spear: 1.3,
    jelly: 1,
    eel: 1.6,
    bell: 1.7,
    shell: 2.2,
    clam: 1.1,
    urchin: 1.9,
    nurse: 1.5,
    huff: 1.1,
    angler: 1.6,
    doze: 1.4,
    cask: 1.4,
    pod: 1.4,
    crock: 1.7,
    ladle: 1.4,
    drum: 1.3,
    stitch: 1.5,
    kite: 1.3,
    snuff: 1.4,
    pane: 1.7,
  };
export const POOL = [
  ['skit', 'skit', 'spear', 'clam', 'huff'],
  ['skit', 'spear', 'jelly', 'shell', 'clam', 'urchin', 'huff'],
  ['skit', 'spear', 'jelly', 'eel', 'eel', 'bell', 'nurse', 'angler'],
  ['spear', 'jelly', 'eel', 'bell', 'shell', 'urchin', 'nurse', 'clam', 'angler', 'huff'],
];
export const TRAITS = { kindled: 'Kindled', echoing: 'Echoing', tidal: 'Tidal' };
export const DOORS = {
  hunt: { name: 'Follow the noise', gives: 'Grow something', desc: 'An ordinary fight.' },
  elite: { name: 'Follow the silence', gives: 'Grow something deep', desc: 'Something here is stronger than it should be.' },
  whet: { name: 'The whetstone', gives: 'Your blade cuts 12% harder', desc: 'A fight over a good stone.' },
  shell: { name: 'The nursery', gives: '+20 maximum health', desc: 'A fight among the eggs.' },
  stranger: { name: 'Someone is sitting there', gives: 'Hard to say', desc: 'They have not seen you yet.' },
  pool: { name: 'A quiet pool', gives: 'Heal most wounds, one art charge', desc: 'Nobody is there. You rest.' },
  ...WDOORS, // set pieces and errands, on a longer climb: widerun.js
  ...SPECIAL, // one kind of room each; only after a first ending (run.after)
};
// hard: how much more there is in each (hardhand.js)
export function waves(rnd, floor, room, door, more = [], hard = 0) {
  const P = POOL[floor].concat(more, more), // whoever is new turns up more than their share
    n = room === 0 ? 2 : 3,
    W = [];
  for (let j = 0; j < n; j++) {
    let b = 2 + floor * 0.75 + room * 0.35 + j * 0.45 + hard;
    const w = [];
    while (b >= 0.9 && w.length < (hard > 0.8 ? 5 : 4)) {
      const c = P.filter(
        (k) =>
          COST[k] <= b + 0.25 &&
          !(k === 'nurse' && (!w.length || w.includes('nurse'))) &&
          // the first room of all is for learning, and a Huff needs somebody to go off next to
          !(k === 'huff' && (!w.length || (!floor && !room))) &&
          !(['drum', 'doze', 'ladle'].includes(k) && (w.includes(k) || (k === 'drum' && !w.length))) &&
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
    const c = P.filter((k) => !['bell', 'nurse', 'jelly', 'huff', 'drum', 'doze', 'pod', 'kite', 'ladle'].includes(k)),
      k = c[(rnd() * c.length) | 0],
      t = Object.keys(TRAITS)[(rnd() * 3) | 0];
    W[n - 1] = [k + ':' + t, 'skit'].slice(0, floor ? 2 : 1);
    W.splice(1, n - 2);
  }
  return W;
}
// on a long floor the last stop before a master is for getting ready: rest, sharpen, or somebody to talk to
function landingOffers(rnd, run) {
  const shy = run.shy || [],
    a = ['whet', 'shell'].filter((k) => !shy.includes(k)),
    o = [];
  if (!run.pooled && !shy.includes('pool')) o.push('pool');
  if (!run.metNow && known(run).length && !shy.includes('stranger')) a.push('stranger');
  const er = errandDoor(rnd, run);
  if (er) o.push(er);
  while (o.length < 3 && a.length) o.push(a.splice((rnd() * a.length) | 0, 1)[0]);
  run.shut = run.tide >= 3 ? [1, 2] : [];
  return o.length ? o : ['hunt'];
}
export function offers(rnd, run) {
  const pc = pieceAt(run); // whatever is in the middle of the floor is not a question
  if (pc) return ['p_' + pc];
  if (run.wide && rooms(run) > 4 && run.room === rooms(run) - 1 && run.floor < 4) return landingOffers(rnd, run);
  const shy = run.shy || [], // what this player has not been shown yet (unfold.js)
    a = ['hunt', 'elite', 'whet', 'shell'].filter((k) => !shy.includes(k));
  if (!run.pooled && !shy.includes('pool')) a.push('pool');
  if (!run.metNow && known(run).length && !shy.includes('stranger')) a.push('stranger');
  const o = [rnd() < 0.5 || shy.includes('elite') ? 'hunt' : 'elite'];
  const r = a.filter((x) => x !== o[0]);
  if ((run.seek || []).length && r.includes('stranger')) o.push(...r.splice(r.indexOf('stranger'), 1));
  // a way they have never been offered is always one of them, the first time
  if (r.includes(run.first)) o.push(...r.splice(r.indexOf(run.first), 1));
  while (o.length < 3 && r.length) o.push(r.splice((rnd() * r.length) | 0, 1)[0]);
  // after a first ending the last way is usually somewhere you have not been this hunt
  const s = run.after && !shy.includes('special') ? Object.keys(SPECIAL).filter((k) => !(run.spec || []).includes(k)) : [];
  // and one that nobody has ever opened goes before the others (run.pacenew: ways on you have never taken, which main.js keeps)
  const s1 = s.filter((k) => (run.pacenew || []).includes(k)),
    s2 = s1.length ? s1 : s;
  if (s.length && (s1.length || rnd() < 0.8)) o[2] = s2[(rnd() * s2.length) | 0];
  // a door that is shut keeps what is behind it to itself. The first is always open
  if (run.first === 'special' && s.length && o.length > 2) o[2] = s2[(rnd() * s2.length) | 0];
  // and now and then a stop where nobody fights and something is decided
  const er = run.first !== o[1] && o.length > 1 ? errandDoor(rnd, run) : null;
  if (er) o[1] = er;
  run.shut = run.tide >= 3 ? [1, 2] : [];
  return o;
}
export function claim(sim, door, shut) {
  const p = sim.p;
  if (shut) p.meter = Math.min(sim.meterCap, p.meter + 1);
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
// each time you fall in a room, it hits a little less hard the next time, and there is a little longer to parry it. Nobody says so
// carry: what earlier rooms have said about whoever this is (firsthand.js)
// hard: how much of a name they have (hardhand.js), or nothing where it has no business
export function ease(sim, fell = 0, parry = 1, carry = 0, hard = null, tide = 0) {
  sim.firstH = help(carry, fell) * (sim.diff === DIFFS.abyss ? 0.5 : 1); // whoever chose the trench chose it
  // and past five there is no bottom to it, so that nobody is ever stuck behind one door
  sim.mercy = Math.max(0.2, 1 - Math.min(0.6, 0.15 * fell) - GIVE.soft * sim.firstH - 0.03 * Math.max(0, fell - 5));
  sim.hardH = hard == null ? 0 : press(hard, diffOf(sim), fell, carry, tide);
  sim.assist = widen(sim, fell, parry);
}
const diffOf = (sim) => Object.keys(DIFFS).find((k) => DIFFS[k] === sim.diff) || 'swim';
export const widen = (sim, fell = 0, parry = 1) => parry * (1 + Math.min(0.6, 0.12 * fell) + GIVE.parry * (sim.firstH || 0));
export const HAZ = [null, 'shells', 'threads', 'lamps'];

// one master per seat; prefer someone the player has not met yet
export function seat(rnd, known = {}) {
  return SEATS.map((s) => {
    const n = s.filter((k) => !known[k]);
    const L = n.length && n.length < s.length ? n : s;
    return L[(rnd() * L.length) | 0];
  });
}
// mem: who they remember you as (led.tide.met)
export const stranger = (rnd, run, mem) => visitor(rnd, run, mem);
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
  if (typeof fx === 'function') return fx(sim, run, rnd);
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
    default:
      return later(sim, run, fx, rnd);
  }
  return null;
}

// ---- what they know about you
// Everything here is worked out from the run itself (who sits where, who you ate, who you spared), so it is the same after a
// reload and the same for a bot. Each result is promised in HEARD or TERMS before it happens.
//   with   they refuse to fight alone. Beating a companion shakes the master's stance
//   tell   you were told how they start: your first two parries break their stance outright
//   parry  clean parries count for more all fight
//   open   a different first move        gift   your first cut does eight times the harm and half breaks their stance
//   call   somebody turns up at the second lesson: spare hands, the Hand itself, or a friend
//   hp     a limp, or a full stomach      plain  neither side uses its tricks
export function did(run, k) {
  return (run.eaten || []).includes(k) ? 'ate' : (run.spared || []).includes(k) ? 'spared' : null;
}
export function bond(run, f = run.floor) {
  const S = run.seats || [],
    k = S[f],
    pv = S[f - 1],
    d = pv && did(run, pv),
    ate = d === 'ate';
  if (k === 'first') {
    const B = { id: ate ? 'steps' : 'friends', allies: (run.spared || []).slice() };
    if (ate) B.open = MASTERS[pv].strings[MASTERS[pv].strings.length - 1];
    return B;
  }
  if (!d) return null;
  const said = (run.terms || {})[k];
  if (k === 'abbot') {
    if (ate) return { id: 'novices', with: ['clam', 'clam'] };
    return pv === 'toad' ? { id: 'judged', parry: 3 } : { id: 'told', open: 'first', tell: 2 };
  }
  if (k === 'cook') {
    if (ate) return { id: 'pot', open: 'opener' };
    return said === 'no'
      ? { id: 'refused', open: 'opener', post: 0.75 }
      : { id: 'supper', terms: 1, hp: said ? 1.08 : 1, feed: said === 'yes' };
  }
  if (k === 'thread') {
    if (ate) return (run.came || {})[k] ? { id: 'limp', hp: 0.85 } : { id: 'early', early: 1 };
    return { id: 'gift', gift: 1 };
  }
  if (k === 'puppet') {
    if (ate) return { id: 'hands', call: 'hands' };
    return (run.came || {})[k] ? { id: 'limp', hp: 0.85 } : { id: 'early', early: 1 };
  }
  if (k === 'lamp' || k === 'moth') {
    if (pv === 'puppet') return ate ? { id: 'hand', call: 'hand' } : { id: 'walkon', call: 'walkon' };
    if (ate) return { id: 'half', with: ['half'] };
    return said === 'yes' ? { id: 'plain', terms: 1, plain: 1, hp: 0.92 } : { id: 'show', terms: 1 };
  }
  return null;
}
// what they say as you walk in. past: the led store's record of earlier hunts
export function heard(run, past = {}) {
  const S = run.seats || [],
    k = S[run.floor],
    pv = S[run.floor - 1],
    H = HEARD[k],
    d = pv && did(run, pv);
  if (H && H.past && !run.floor) {
    const me = past[k],
      other = SEATS[0].find((q) => q !== k),
      o = past[other];
    if (me && me.ate + me.spared) return H.past[me.ate > me.spared ? 'ate' : 'spared'];
    if (o && o.ate + o.spared) return H.past[other];
  }
  if (!H || !d) return MASTERS[k].intro;
  if (H.met && (run.came || {})[k]) return H.met;
  return (H[pv] && H[pv][d]) || H[d] || MASTERS[k].intro;
}
export const terms = (run) => {
  const k = (run.seats || [])[run.floor],
    B = bond(run);
  return B && B.terms && !run.rush && !(run.terms || {})[k] ? TERMS[k] : null;
};
// Pell turns up once a hunt. mem is what it remembers: { n: meetings it has lost, how: what beat it last time }
export function hunt(rnd, mem = {}) {
  const n = mem.n || 0;
  return { f: n ? (rnd() * 4) | 0 : 1, n: n + 1, how: mem.how || null };
}
// the fights in the room you are standing in, including anyone who has come looking for you
export function room(rnd, run) {
  // somebody's first hunt goes a little at a time (firsthand.js)
  const F1 = run.firstW && run.door === 'hunt' && !run.rush && (FIRST[run.floor] || [])[run.room];
  if (F1) return F1.map((w) => w.slice());
  const all = rooms(run),
    // however many rooms there are, the first is the easiest and the last is the hardest, and neither is harder than it was
    W = waves(
      rnd,
      run.floor,
      all > ROOMS0 ? (run.room * (ROOMS0 - 1)) / (all - 1) : run.room,
      run.door,
      folk(run),
      PRESS.room * (run.hardH || 0),
    ),
    k = (run.seats || [])[run.floor],
    B = bond(run),
    H = run.hunt,
    shy = run.shy || [];
  const due = !run.rush && collector(run);
  if (due && run.room < 2 && run.door !== 'elite') return [W[0], due];
  if (run.room < 1 || run.rush) return W;
  if (B && B.early && EARLY[k] && !shy.includes('early')) return [W[0], ['@' + k]];
  if (H && !H.done && !shy.includes('pell') && run.floor >= H.f && run.door !== 'elite') return [W[0], ['@pell']];
  const ps = !shy.includes('pacefolk') && waveFor(run);
  if (ps) return [ps.crowd || W[0], ['@' + ps.k]];
  const rv = rivalAt(run);
  if (rv) return [W[0], [rv]];
  return W;
}
// the words for a guest, before and after
export function guestLines(run, e) {
  if (isRival(e.k)) return rivalLines(run, e.k, ((run.wide || {}).mem || {})[e.k], (run.wide || {}).fell);
  if (!e.hunter) return EARLY[e.k];
  const H = run.hunt,
    M = HUNTER.meet[H.n - 1] || HUNTER.after[(H.n - HUNTER.meet.length - 1) % HUNTER.after.length];
  return {
    ...M,
    intro: H.fell
      ? [HUNTER.again[(H.fell - 1) % HUNTER.again.length]]
      : H.how
        ? [M.intro[0], HUNTER.learned[H.how], M.intro[1]]
        : M.intro,
  };
}
// call when a guest has been beaten. Returns the hunter's new memory, if it was the hunter
export function beaten(run, e, how) {
  if (isRival(e.k)) {
    const w = run.wide || {};
    (w.riv || []).forEach((r) => r.id === e.k && (r.done = 1));
    w.rivF = run.floor;
    w.fell = 0;
    return null;
  }
  if (isPassing(e.k)) return null;
  if (!e.hunter) {
    run.came = { ...(run.came || {}), [e.k]: 1 };
    return null;
  }
  run.hunt.done = 1;
  return { n: run.hunt.n, how };
}
// walks into the room you are standing at the door of, on whatever ground it has. bend: what a way of setting out does to a wave
export function enterRoom(sim, run, rnd, bend = (r, w) => w) {
  if (run.wide) sim.wriv = run.wide.mem;
  if (isPiece(run.door)) return enterPiece(sim, run, rnd);
  const g = groundFor(run, rnd);
  put(sim, g);
  sim.hunter = run.hunt;
  sim.startWaves(bend(run, room(rnd, run)), run.floor, hazFor(g, HAZ[run.floor]));
  return { ground: g };
}
