// Event-driven: every death time comes from the starting hp, so nothing accumulates per tick.
// Log times are hours from the start of this call.
const EPS = 1e-9; // hours; absorbs float residue when one span is split into several calls

export function simulateOffline(base, hours) {
  const span = Math.max(0, hours || 0);
  const { stock, upkeepPerHour: upkeep } = base;
  const dryAt = stock > 0 ? (upkeep > 0 ? stock / upkeep : Infinity) : 0;
  const isDry = dryAt <= span + EPS;
  const decayTime = isDry ? Math.max(0, span - dryAt) : 0;

  const alive = new Map(base.structures.map(s => [s.id, s]));
  const supportsLeft = new Map(); // id -> living supporters
  const dependents = new Map();   // id -> ids it holds up
  for (const s of alive.values()) {
    const living = [...new Set(s.supportedBy ?? [])].filter(id => alive.has(id));
    supportsLeft.set(s.id, living.length);
    for (const id of living) {
      if (!dependents.has(id)) dependents.set(id, []);
      dependents.get(id).push(s.id);
    }
  }

  const log = [];
  const destroy = (t, ids, cause) => {
    const fallen = [];
    for (const id of ids) {
      if (alive.delete(id)) { log.push({ t, id, cause }); fallen.push(id); }
    }
    for (let i = 0; i < fallen.length; i++) {
      for (const dep of dependents.get(fallen[i]) ?? []) {
        const left = supportsLeft.get(dep) - 1;
        supportsLeft.set(dep, left);
        if (left === 0 && alive.delete(dep)) {
          log.push({ t, id: dep, cause: 'collapse' });
          fallen.push(dep);
        }
      }
    }
  };

  // Already invalid on arrival: dead, or resting only on things that are gone.
  const all = [...alive.values()];
  destroy(0, all.filter(s => s.hp <= 0).map(s => s.id), 'decay');
  destroy(0, all.filter(s => s.supportedBy?.length && supportsLeft.get(s.id) === 0).map(s => s.id), 'collapse');

  if (isDry) {
    const deaths = [...alive.values()]
      .filter(s => s.decayPerHour > 0)
      .map(s => ({ id: s.id, ttl: s.hp / s.decayPerHour }))
      .filter(d => d.ttl <= decayTime + EPS)
      .sort((a, b) => a.ttl - b.ttl);
    for (let i = 0; i < deaths.length;) {
      const { ttl } = deaths[i];
      const together = [];
      while (i < deaths.length && deaths[i].ttl <= ttl + EPS) together.push(deaths[i++].id);
      destroy(Math.min(span, dryAt + ttl), together, 'decay');
    }
  }

  return {
    ...base,
    stock: isDry ? 0 : stock - upkeep * span,
    structures: [...alive.values()].map(s => ({
      ...s,
      hp: s.hp - s.decayPerHour * decayTime,
      supportedBy: [...(s.supportedBy ?? [])],
    })),
    log,
  };
}
