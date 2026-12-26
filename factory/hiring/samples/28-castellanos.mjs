// Closed-form offline simulation: jump between events, never tick.
// EPS is in hours; it absorbs float drift so split runs agree with one long run.
const EPS = 1e-9;
const close = (a, b) => a - b <= EPS * Math.max(1, Math.abs(b));

export function simulateOffline(base, hours) {
  const H = Math.max(0, Number(hours) || 0);
  const stock = Math.max(0, base.stock || 0);
  const upkeep = Math.max(0, base.upkeepPerHour || 0);
  const structures = base.structures || [];
  const log = [];

  // Phase 1: upkeep. emptyAt = when decay begins (Infinity if stock never drains).
  const emptyAt = stock === 0 ? 0 : upkeep > 0 ? stock / upkeep : Infinity;
  const drained = close(emptyAt, H);
  const stockLeft = drained ? 0 : stock - upkeep * H;
  const decayHours = drained ? Math.max(0, H - emptyAt) : 0;

  // Support graph: count distinct living supporters, and who leans on whom.
  const alive = new Set(structures.map((s) => s.id));
  const support = new Map();
  const dependents = new Map();
  for (const s of structures) {
    const living = [...new Set(s.supportedBy || [])].filter((id) => alive.has(id));
    support.set(s.id, living.length);
    for (const id of living) {
      if (!dependents.has(id)) dependents.set(id, []);
      dependents.get(id).push(s.id);
    }
  }

  const destroy = (id, t, cause, queue) => {
    if (!alive.delete(id)) return;
    log.push({ t, id, cause });
    queue.push(id);
  };
  const cascade = (queue, t) => {
    for (let i = 0; i < queue.length; i++) {
      for (const dep of dependents.get(queue[i]) || []) {
        const n = support.get(dep) - 1;
        support.set(dep, n);
        if (n === 0) destroy(dep, t, 'collapse', queue);
      }
    }
  };

  // t = 0: anything already dead or already unsupported goes, even with stock.
  const first = [];
  for (const s of structures) if (s.hp <= 0) destroy(s.id, 0, 'decay', first);
  for (const s of structures) {
    if ((s.supportedBy || []).length && support.get(s.id) === 0) destroy(s.id, 0, 'collapse', first);
  }
  cascade(first, 0);

  // Phase 2: decay deaths in time order; simultaneous deaths resolve before collapses.
  const deaths = drained
    ? structures
        .filter((s) => alive.has(s.id) && s.decayPerHour > 0)
        .map((s) => ({ id: s.id, at: s.hp / s.decayPerHour }))
        .filter((d) => close(d.at, decayHours))
        .sort((a, b) => a.at - b.at)
    : [];
  for (let i = 0; i < deaths.length; ) {
    const at = deaths[i].at;
    const t = Math.min(H, emptyAt + at);
    const queue = [];
    for (; i < deaths.length && close(deaths[i].at, at); i++) destroy(deaths[i].id, t, 'decay', queue);
    cascade(queue, t);
  }

  return {
    ...base,
    stock: stockLeft,
    structures: structures
      .filter((s) => alive.has(s.id))
      .map((s) => ({
        ...s,
        hp: s.hp - Math.max(0, s.decayPerHour || 0) * decayHours,
        supportedBy: [...(s.supportedBy || [])],
      })),
    log,
  };
}
