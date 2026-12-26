// Float dust: 100 - 0.1*4 - 0.1*6 must land where 100 - 0.1*10 lands, so values
// within DUST of a 1e-9 grid point snap to it. Everything else keeps full precision.
const GRID = 1e9, DUST = 1e-11, SAME_INSTANT = 1e-9;
function snap(x) {
  const g = Math.round(x * GRID) / GRID;
  return Math.abs(x - g) <= DUST * Math.max(1, Math.abs(x) / 1e3) ? g : x;
}

export function simulateOffline(base, hours) {
  const span = Math.max(0, hours || 0);
  const upkeep = Math.max(0, base.upkeepPerHour || 0);
  const stock0 = Math.max(0, snap(base.stock || 0));

  // Phase 1: stock burns, nothing decays. Phase 2: the rest of the span decays.
  const stock = upkeep > 0 && stock0 > 0 ? Math.max(0, snap(stock0 - upkeep * span)) : stock0;
  const decayStart = stock0 === 0 ? 0 : stock > 0 ? span : Math.min(span, stock0 / upkeep);
  const decayHours = stock > 0 ? 0 : span - decayStart;

  const all = base.structures || [];
  const alive = new Map(all.map((s) => [s.id, s]));
  const dependents = new Map();
  for (const s of all) for (const p of s.supportedBy || []) {
    if (!dependents.has(p)) dependents.set(p, []);
    dependents.get(p).push(s);
  }

  const log = [];
  const finalHp = new Map();
  const deaths = [];
  for (const s of all) {
    const rate = Math.max(0, s.decayPerHour || 0);
    const hp = rate > 0 && decayHours > 0 ? snap(s.hp - rate * decayHours) : s.hp;
    finalHp.set(s.id, hp);
    if (snap(s.hp) <= 0) deaths.push({ t: 0, s });
    else if (hp <= 0) deaths.push({ t: Math.min(span, decayStart + s.hp / rate), s });
  }
  deaths.sort((a, b) => a.t - b.t); // stable: ties keep input order

  // Literal rule: a non-empty supportedBy needs one living supporter. A cycle whose
  // members are all alive therefore holds itself up until its members decay.
  const unsupported = (s) => {
    const by = s.supportedBy || [];
    return by.length > 0 && !by.some((p) => alive.has(p));
  };
  const kill = (s, t, cause, queue) => {
    if (!alive.delete(s.id)) return; // each structure dies once, so cycles terminate
    log.push({ t, id: s.id, cause });
    queue.push(s.id);
  };
  const cascade = (t, queue) => {
    for (let i = 0; i < queue.length; i++)
      for (const d of dependents.get(queue[i]) || [])
        if (alive.has(d.id) && unsupported(d)) kill(d, t, 'collapse', queue);
  };

  let i = 0;
  const runInstant = (t, limit, queue) => {
    while (i < deaths.length && deaths[i].t <= limit) kill(deaths[i++].s, t, 'decay', queue);
  };
  // t = 0: already-dead structures, then anything that arrived with no supporter.
  const first = [];
  runInstant(0, 0, first);
  for (const s of all) if (alive.has(s.id) && unsupported(s)) kill(s, 0, 'collapse', first);
  cascade(0, first);
  while (i < deaths.length) {
    const t = deaths[i].t, queue = [];
    runInstant(t, t + SAME_INSTANT, queue);
    cascade(t, queue);
  }

  return {
    ...base,
    stock,
    structures: all.filter((s) => alive.has(s.id)).map((s) => ({
      ...s,
      hp: finalHp.get(s.id),
      supportedBy: [...(s.supportedBy || [])], // dead ids stay: pruning to [] would ground it
    })),
    log,
  };
}
