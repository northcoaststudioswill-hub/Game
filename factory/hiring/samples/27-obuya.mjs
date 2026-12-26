// Offline base simulation, solved event by event (no ticks), so it is split-invariant.
// Rules taken literally: a support cycle holds itself up until one member decays;
// supportedBy is never pruned, so a dead supporter still counts as a dead supporter.
const ZERO = 1e-9; // hp/stock at or below this is zero; also the "same instant" window
const snap = (x) => { // strip float dust so 4h+6h lands on the same number as 10h
  if (x <= ZERO) return 0;
  return x < 9e4 ? Math.round(x * 1e11) / 1e11 : x;
};

export function simulateOffline(base, hours) {
  const span = hours > 0 ? hours : 0;
  const upkeep = Math.max(0, base.upkeepPerHour || 0);
  const start = snap(base.stock);

  // Hours until stock is empty, then hours of decay inside this window.
  const emptyAt = start === 0 ? 0 : upkeep > 0 ? start / upkeep : Infinity;
  const decayHours = Math.max(0, span - emptyAt);
  const stock = upkeep > 0 && span > 0 ? snap(start - upkeep * span) : start;

  const all = (base.structures || []).map((s) => {
    const rate = s.decayPerHour || 0;
    const hp = snap(rate && decayHours ? s.hp - rate * decayHours : s.hp);
    const t = snap(s.hp) === 0 ? 0 : Math.min(span, emptyAt + s.hp / rate);
    return { src: s, id: s.id, hp, t, needs: [...(s.supportedBy || [])] };
  });

  const alive = new Map(all.map((s) => [s.id, s]));
  const holds = new Map(); // supporter id -> structures resting on it
  for (const s of all) for (const id of s.needs) {
    if (!holds.has(id)) holds.set(id, []);
    holds.get(id).push(s);
  }

  const log = [];
  const kill = (s, t, cause) => { alive.delete(s.id); log.push({ t, id: s.id, cause }); };
  const cascade = (suspects, t) => {
    const queue = [...suspects];
    for (let i = 0; i < queue.length; i++) {
      const s = queue[i];
      if (!alive.has(s.id) || !s.needs.length || s.needs.some((id) => alive.has(id))) continue;
      kill(s, t, 'collapse');
      queue.push(...(holds.get(s.id) || []));
    }
  };

  const dying = all.filter((s) => s.hp === 0).sort((a, b) => a.t - b.t);
  let i = 0;
  // t=0: anything already dead goes first, then anything already unsupported.
  const batch = (t) => {
    const hit = [];
    for (; i < dying.length && dying[i].t <= t + ZERO; i++) {
      if (alive.has(dying[i].id)) { kill(dying[i], t, 'decay'); hit.push(dying[i]); }
    }
    return hit;
  };
  batch(0);
  cascade(all, 0);
  while (i < dying.length) {
    const t = dying[i].t;
    cascade(batch(t).flatMap((s) => holds.get(s.id) || []), t);
  }

  const structures = all.filter((s) => alive.has(s.id))
    .map((s) => ({ ...s.src, hp: s.hp, supportedBy: s.needs }));
  return { ...base, stock, structures, log };
}
