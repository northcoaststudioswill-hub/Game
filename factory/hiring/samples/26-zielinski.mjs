// Offline settlement for a base. Closed form for decay, event-ordered cascade for collapse.
// Rules read literally: supporters are matched by id, a missing id counts as dead, and a
// support cycle holds itself up until one of its members decays.
const EPS = 1e-9; // hours; absorbs float drift so split runs agree with a single run

export function simulateOffline(base, hours) {
  const T = Math.max(0, Number(hours) || 0);
  const upkeep = Math.max(0, base.upkeepPerHour || 0);
  const stock0 = Math.max(0, base.stock || 0);

  // Sink first: when does the stock run dry?
  const dryAt = stock0 === 0 ? 0 : upkeep > 0 ? stock0 / upkeep : Infinity;
  const dry = dryAt <= T + EPS;
  const stock = dry ? 0 : upkeep > 0 ? stock0 - upkeep * T : stock0;
  const decayHours = dry ? Math.max(0, T - dryAt) : 0;

  const nodes = (base.structures || []).map((s) => {
    const rate = Math.max(0, s.decayPerHour || 0);
    let diesAt = Infinity;
    if (s.hp <= 0) diesAt = 0;
    else if (rate > 0 && dry) diesAt = dryAt + s.hp / rate;
    return { s, rate, diesAt, supports: [...(s.supportedBy || [])], alive: true };
  });

  const living = new Map(); // id -> number of living structures with that id
  const dependants = new Map(); // id -> nodes resting on it
  for (const n of nodes) {
    living.set(n.s.id, (living.get(n.s.id) || 0) + 1);
    for (const id of new Set(n.supports)) {
      if (!dependants.has(id)) dependants.set(id, []);
      dependants.get(id).push(n);
    }
  }

  const log = [];
  const unsupported = (n) =>
    n.supports.length > 0 && !n.supports.some((id) => (living.get(id) || 0) > 0);

  // Each node dies at most once, so cycles terminate.
  const kill = (n, t, cause, queue) => {
    n.alive = false;
    living.set(n.s.id, living.get(n.s.id) - 1);
    log.push({ t, id: n.s.id, cause });
    queue.push(n);
  };
  const cascade = (queue, t) => {
    for (let i = 0; i < queue.length; i++)
      for (const d of dependants.get(queue[i].s.id) || [])
        if (d.alive && unsupported(d)) kill(d, t, 'collapse', queue);
  };

  const deaths = nodes.filter((n) => n.diesAt <= T + EPS).sort((a, b) => a.diesAt - b.diesAt);

  // t = 0: already-dead structures go, then anything that arrives with nothing under it.
  let i = 0;
  const start = [];
  for (; i < deaths.length && deaths[i].diesAt <= 0; i++) kill(deaths[i], 0, 'decay', start);
  for (const n of nodes) if (n.alive && unsupported(n)) kill(n, 0, 'collapse', start);
  cascade(start, 0);

  while (i < deaths.length) {
    const at = deaths[i].diesAt;
    const t = Math.min(at, T);
    const queue = [];
    // Everything decaying at this instant falls before its collapses are resolved.
    for (; i < deaths.length && deaths[i].diesAt <= at + EPS; i++)
      if (deaths[i].alive) kill(deaths[i], t, 'decay', queue);
    cascade(queue, t);
  }

  const structures = nodes
    .filter((n) => n.alive)
    .map((n) => ({
      ...n.s,
      hp: n.rate > 0 && decayHours > 0 ? n.s.hp - n.rate * decayHours : n.s.hp,
      supportedBy: n.supports,
    }));

  return { ...base, stock, structures, log };
}
