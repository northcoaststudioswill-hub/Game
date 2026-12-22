// Stops where nobody fights and something is decided that comes back later in the same hunt. Five of them, each at most once a hunt.
// What is owed is kept in run.wide.err and settled by dues(), at the start of a floor or at a master's door. No DOM.
import { MASTERS, SEATS, MUTATIONS, DEEP, BLADES } from './data.js';
import { completes, take, spent, fuse, STYLES } from './forge.js';
import * as D from './deeds.js';
const o = (t, d, go, then) => ({ t, d, go, then });
export const ERRANDS = {
  cloak: { name: 'The cloakroom', gives: 'A different sword, for the rest of the hunt', desc: 'Somebody is looking after a great many coats.', through: 'Coat hangers.' },
  loan: { name: 'Somebody with a ledger', gives: 'A great deal, now', desc: 'They have written your name down already.', through: 'A pen, and somebody counting under their breath.' },
  seed: { name: 'A pot with something in it', gives: 'It depends how you fight', desc: 'There is a note on it. The note is wet.', through: 'Something is growing. You can nearly hear it.' },
  signs: { name: 'Somebody is moving the signs', gives: 'You choose who is upstairs', desc: 'They are standing on a ladder, holding two arrows.', through: 'A hammer, and somebody saying “left a bit”.' },
  pawn: { name: 'Lost property', gives: 'Hand one thing in. Get more than that back', desc: 'There is a counter, and a bell on the counter.', through: 'Somebody is turning out their pockets.' },
}; // prettier-ignore
// which of them would be any use now
export function errandsOpen(run) {
  const w = run.wide,
    e = w.err || {},
    p = run.p || {},
    f = run.floor;
  return Object.keys(ERRANDS).filter((k) => {
    if (e[k]) return false;
    if (k === 'cloak') return (w.own || []).length > 1;
    if (k === 'loan' || k === 'seed') return f < 3;
    if (k === 'signs') return f < 3 && !((run.came || {})[(run.seats || [])[f + 1]] || 0);
    return Object.keys(p.mut || {}).filter((m) => !spent(p, m)).length > 1 && f < 3;
  });
}
const any = (rnd, L) => L[(rnd() * L.length) | 0];
const named = (id) => [...MUTATIONS, ...DEEP].find((m) => m.id === id);
const free = (run, p, T) =>
  T.filter((m) => !p.mut[m.id] && (!m.lock || (run.open || []).includes(m.lock)) && (!m.wide || run.wide.on.grow));
// one of them, ready to be asked. go() does it, and may give back one more line
export function errand(sim, run, id, rnd) {
  const p = sim.p,
    w = run.wide,
    E = (w.err = w.err || {}),
    f = run.floor;
  w.errF = f;
  if (id === 'cloak') {
    const L = (w.own || []).filter((k) => k !== p.blade && Object.hasOwn(BLADES, k)),
      two = [];
    while (two.length < 2 && L.length) two.push(L.splice((rnd() * L.length) | 0, 1)[0]);
    return {
      name: 'A lampling, minding the coats',
      k: 'jelly',
      text: ['“Yours is the damp one,” it says. “I hung it at the back, so that it would not upset the others.”', 'There are swords in the umbrella stand. Some of them are yours.'],
      opts: [
        ...two.map((k) => o(`Take ${BLADES[k].name}`, BLADES[k].desc, () => ((p.blade = run.blade = k), (E.cloak = 1), null), 'It gives you a ticket. The ticket is for a hat.')),
        o('Keep what you have', 'They have sharpened it. Your blade cuts 12% harder.', () => (p.whet++, (E.cloak = 1), null), '“It was in a state,” says the lampling. “I did not like to say.”'),
      ],
    };
  }
  if (id === 'loan')
    return {
      name: 'Somebody with a ledger',
      k: 'shell',
      text: ['“You are good for it,” it says. “Everybody is good for it. It is only a question of when.”'],
      opts: [
        o('Borrow a great deal', 'A deep mutation, now. On the next floor, somebody comes to collect.', () => {
          const L = free(run, p, DEEP);
          E.loan = { f: f + 1, k: 'big' };
          if (!L.length) return (p.whet++, 'It has nothing you have not got. It sharpens your sword, and writes that down.');
          const m = any(rnd, L);
          take(p, m.id);
          return `You now have ${m.name}. ${m.desc}`;
        }, '“Sign here,” it says. You do not have a name, so you sign theirs.'),
        o('Borrow a little', 'Heal fully, now. 20 less maximum health when you reach the next floor.', () => (sim.heal(999), (E.loan = { f: f + 1, k: 'small' }), null), '“Very sensible,” it says, and writes: sensible.'),
        o('Owe nothing', 'Gain one art charge.', () => ((p.meter = Math.min(sim.meterCap, p.meter + 1)), (E.loan = { f: 99, k: 'none' }), null), 'It turns to a clean page. It looks at the clean page for a long time.'),
      ],
    };
  if (id === 'seed')
    return {
      name: 'A pot with something in it',
      k: null,
      text: ['The note says: PLEASE LOOK AFTER THIS. Then it says something else, but it has run.', 'Whatever is in the pot is asleep. It is about the size of a thumb.'],
      opts: [
        o('Carry it', 'It grows by watching you. At the next master’s door it opens, and what it is depends on how you have been fighting.', () => ((E.seed = { f, d: { ...run.deeds } }), null), 'You tuck it in somewhere warm. It turns over.'),
        o('Water it and leave it', 'Heal 40.', () => (sim.heal(40), (E.seed = { f: 99 }), null), 'When you look back there are two leaves, and somebody has turned the note over.'),
      ],
    };
  if (id === 'signs') {
    const S = SEATS[f + 1],
      now = run.seats[f + 1];
    return {
      name: 'A stilt on a ladder',
      k: 'spear',
      text: ['“This one goes to one of them, and this one goes to the other,” it says. “Or the other way about. I do not suppose it matters to you?”'],
      opts: [
        ...S.map((k) => o(`“${MASTERS[k].name}.”`, k === now ? 'Where the sign points now. They put the kettle on: heal 30.' : 'Turn the arrow. Somebody else entirely.', () => {
          E.signs = 1;
          run.seats[f + 1] = k;
          if (k === now) sim.heal(30);
          return null;
        }, k === now ? '“Right you are,” it says. It hammers in the nail. It was already in.' : 'It moves the ladder. A long way up, two people look at each other, and one of them sits down.')),
        o('Take the sign with you', 'Your blade cuts 12% harder. Nobody will know which way is up.', () => ((E.signs = 1), p.whet++, (run.seats[f + 1] = any(rnd, S)), null), 'It is quite a good stick.'),
      ],
    };
  }
  // lost property
  const L = Object.keys(p.mut).filter((m) => named(m) && !spent(p, m)),
    two = [];
  while (two.length < 2 && L.length) two.push(L.splice((rnd() * L.length) | 0, 1)[0]);
  return {
    name: 'Somebody behind a counter',
    k: 'nurse',
    text: ['“Anything to hand in?” she says. “It does them good to be missed. They come back with friends.”'],
    opts: [
      ...two.map((m) => o(`Hand in ${named(m).name}`, 'You do without it until the next floor. Then it comes back, and it has not come alone.', () => {
        delete p.mut[m];
        if (m === 'stomach') ((p.max -= 30), (p.hp = Math.min(p.hp, p.max)));
        E.pawn = { f: f + 1, m };
        return null;
      }, 'She puts a label on it. It looks at you through the glass.')),
      o('Ask what there is', 'Something somebody else handed in. Everything hurts you 12% more.', () => {
        const F = free(run, p, MUTATIONS).filter((m) => completes(p, m.id) || true);
        E.pawn = { f: 99 };
        if (!F.length) return null;
        const m = any(rnd, F);
        take(p, m.id);
        p.curse = (p.curse || 0) + 1;
        return `You now have ${m.name}. ${m.desc}`;
      }, 'It does not quite fit. It says it is used to that.'),
    ],
  };
} // prettier-ignore
// ways of fighting, and what each of them counts as
const WATCHED = {
  parry: ['parry', 3],
  dash: ['slip', 3],
  art: ['tech', 6],
  blood: ['hurt', 0.5],
  heavy: ['eat', 5],
  still: ['block', 2],
};
// what comes back to you now. at: 'floor' (you have just arrived on one) or 'door' (a master's). Returns lines to show: [[title, line]]
export function dues(sim, run, at, rnd) {
  const w = run.wide,
    p = sim.p,
    out = [];
  if (!w || !w.err) return out;
  const E = w.err;
  if (at === 'floor' && E.loan && E.loan.f === run.floor && E.loan.k === 'small') {
    p.max = Math.max(40, p.max - 20);
    p.hp = Math.min(p.hp, p.max);
    E.loan = { f: 99, k: 'paid' };
    out.push(['Paid', '20 less maximum health. It has crossed out your name, quite kindly']);
  }
  if (at === 'floor' && E.pawn && E.pawn.m && E.pawn.f === run.floor) {
    const m = named(E.pawn.m),
      L = [m];
    const q = free(run, p, [...MUTATIONS, ...DEEP]).filter((k) => k.id !== m.id && k.style === m.style);
    if (q.length) L.push(any(rnd, q));
    L.forEach((k) => take(p, k.id));
    fuse(p);
    E.pawn = { f: 99 };
    out.push([L.length > 1 ? `${m.name}, and ${L[1].name}` : m.name, 'It was waiting for you at the top of the steps']);
    out.grown = L.map((k) => k.id);
  }
  if (at === 'door' && E.seed && E.seed.d && E.seed.f <= run.floor) {
    const was = E.seed.d,
      G = (k) => (D.get(run.deeds || {}, k) || 0) - (was[k] || 0),
      best = Object.entries(WATCHED).map(([s, [k, v]]) => [s, G(k) * v]).sort((a, b) => b[1] - a[1])[0][0]; // prettier-ignore
    let L = free(run, p, DEEP).filter((m) => m.style === best);
    if (!L.length) L = free(run, p, MUTATIONS).filter((m) => m.style === best);
    if (!L.length) L = free(run, p, DEEP);
    E.seed = { f: 99 };
    if (L.length) {
      const m = any(rnd, L);
      take(p, m.id);
      out.push([`It has opened: ${m.name}`, `It was watching. ${STYLES[best] || 'You'}, it thought`]);
      out.grown = [...(out.grown || []), m.id];
    }
  }
  return out;
}
// somebody has come to collect
export const collector = (run) => {
  const E = run.wide && run.wide.err && run.wide.err.loan;
  return E && E.k === 'big' && E.f === run.floor && !run.wide.paid
    ? [run.floor > 1 ? 'shell:tidal' : 'spear:echoing', 'skit']
    : null;
};
