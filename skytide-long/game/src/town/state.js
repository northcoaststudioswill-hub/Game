// WHAT THE TOWN KNOWS (Pip). The one place where it is written down what has happened; everybody else only asks. Saved with the save.
//   G.town.done(id)      a door's level is cleared:  'rigging' | 'scales' | 'lock' | 'clock' | 'sleepers'
//   G.town.k(id)         the same as a slide 0..1 over some four seconds, for light, water, wheels:  ask it every picture
//   G.town.clear(id)     it has just been cleared: event 'town:clear' { id, n }.  G.town.undo(id) for tests
//   G.town.found(id)     a thing has been found;  G.town.find(id, kind) finds it: event 'town:find' { id, kind, n, of }
//   G.town.met(id)       somebody has been spoken to;  G.town.meet(id): event 'town:meet' { id, times }
//   G.town.n             how many levels are cleared, 0..5.   G.town.hour  0 = early morning .. 1 = night; begins at .28, moves on a little with every level, slides
//   Tests and film:  ?town=rigging,lock  in the address clears those;  ?hour=.8  holds the hour.
export const DOORS = ['rigging', 'scales', 'lock', 'clock', 'sleepers'], HOURS = [.28, .40, .53, .66, .78, .90];
export default function createTownState(G) {
  const S = G.save.data, D = S.town ??= {}; for (const k of ['done', 'found', 'met']) D[k] ??= {}; D.of ??= {}; const q = G.params, K = Object.fromEntries(DOORS.map(d => [d, 0])); let hour = null; const hold = q.get('hour');
  const T = {
    done: id => !!D.done[id], k: id => K[id] ?? 0, get n() { return DOORS.filter(d => D.done[d]).length; }, get hour() { return hold != null ? +hold : hour ?? HOURS[T.n]; },
    clear(id) { if (!DOORS.includes(id) || D.done[id]) return false; D.done[id] = 1; G.save.write(); G.events.emit('town:clear', { id, n: T.n }); return true; }, undo(id) { delete D.done[id]; G.save.write(); },
    open: id => id === 'clock' ? T.n >= 2 : id === 'sleepers' ? T.n >= 3 : DOORS.includes(id),
    register(kind, n) { D.of[kind] = n; }, found: id => !!D.found[id], count: kind => Object.values(D.found).filter(k => k === kind).length, of: kind => D.of[kind] || 0,
    find(id, kind = 'thing') { if (D.found[id]) return false; D.found[id] = kind; G.save.write(); G.events.emit('town:find', { id, kind, n: T.count(kind), of: T.of(kind) }); return true; },
    met: id => D.met[id] || 0, meet(id) { D.met[id] = (D.met[id] || 0) + 1; G.save.write(); G.events.emit('town:meet', { id, times: D.met[id] }); return D.met[id]; },
    start() { if (globalThis.__PAGE === 'town') { Object.assign(S.settings.learned ??= {}, { move: true, jump: true, throw: true, slam: true }); S.settings.seenPrologue = true; }   /* whoever comes here has the first twenty minutes behind him: no lessons */
      for (const d of (q.get('town') || '').split(',')) if (DOORS.includes(d)) D.done[d] = 1; for (const d of DOORS) K[d] = D.done[d] ? 1 : 0; hour = HOURS[T.n]; },
    frame(dt) { for (const d of DOORS) { const to = D.done[d] ? 1 : 0; K[d] += Math.sign(to - K[d]) * Math.min(Math.abs(to - K[d]), dt / 4); } const h = HOURS[T.n]; hour = (hour ?? h) + (h - (hour ?? h)) * (1 - Math.exp(-dt * .5)); },
  };
  return T;
}
