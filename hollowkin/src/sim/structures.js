// Living architecture. Structures are grown, not built: a site is seeded, fed material by
// carriers, then cultivated by weavers through visible growth stages until it functions.
// Mature structures need tending (vitality) and can mutate via storyteller events.

let NEXT_S = 1;
export const setNextStructId = (n) => { NEXT_S = n; };
export const getNextStructId = () => NEXT_S;

export const STRUCT_DEFS = {
  heartmound: {
    name: 'Heartmound', desc: 'The mound the kin woke beside. Stores material in its folds and anchors the chorus.',
    cost: {}, growWork: 0, hubRange: 11, radius: 1.8, builtin: true,
  },
  maw: {
    name: 'Digesting Maw', desc: 'A mineral-digesting organ. Fed marrow or lantern mat, it secretes nectar — the richest charge.',
    cost: { grit: 6, marrow: 2 }, growWork: 22, radius: 1.4, fuel: ['marrow', 'fungus'], storeCap: 10,
  },
  cocoon: {
    name: 'Mending Cocoon', desc: 'A regeneration chamber of woven membrane. Rapidly restores integrity to one occupant.',
    cost: { grit: 5, fungus: 3 }, growWork: 18, radius: 1.2,
  },
  spire: {
    name: 'Neural Spire', desc: 'A lumen-cored relay. Extends the chorus across distance and steadies coherence.',
    cost: { grit: 5, lumen: 4 }, growWork: 26, radius: 0.9, hubRange: 17,
  },
  brood: {
    name: 'Brood Membrane', desc: 'An incubation membrane. Two kin exchange genetic material into it; fed nectar, it gestates a new kin.',
    cost: { grit: 6, lumen: 2, marrow: 3 }, growWork: 30, radius: 1.3, storeCap: 6,
  },
  buttress: {
    name: 'Resin Buttress', desc: 'A pillar of secreted resin grown from floor to roof. It holds the rock: tremors cannot bring down a passage within six spans of it.',
    cost: { grit: 8 }, growWork: 14, radius: 0.6, guard: 6, inert: true,
  },
};

export function makeStructure(type, pos, opts = {}) {
  const def = STRUCT_DEFS[type];
  return {
    id: opts.id ?? NEXT_S++, type,
    x: pos.x, y: pos.y, z: pos.z,
    state: def.builtin ? 'mature' : 'site',
    need: { ...def.cost }, have: {},
    growth: def.builtin ? 1 : 0,
    vitality: 1,
    store: {}, digest: 0,
    occupant: null, gestation: 0, seeders: [], seeded: false,
    mutation: null, mutT: 0,
    created: opts.time ?? 0, builtBy: [],
  };
}

export function structureProgress(s) {
  const def = STRUCT_DEFS[s.type];
  if (s.state === 'mature') return 1;
  let need = 0, have = 0;
  for (const k in s.need) { need += s.need[k]; have += Math.min(s.need[k], s.have[k] || 0); }
  const mat = need ? have / need : 1;
  return mat * 0.35 + s.growth * 0.65 * (def.growWork ? 1 : 0);
}

export function missingMaterial(s) {
  const out = {};
  for (const k in s.need) { const m = s.need[k] - (s.have[k] || 0); if (m > 0) out[k] = m; }
  return out;
}
export function materialsComplete(s) { return Object.keys(missingMaterial(s)).length === 0; }

// Per-tick structure function. Returns nothing; mutates sim state.
export function updateStructure(sim, s, dt) {
  if (s.state !== 'mature') return;
  const def = STRUCT_DEFS[s.type];
  if (s.type !== 'heartmound' && !def.inert) s.vitality = Math.max(0, s.vitality - dt / (s.type === 'maw' ? 260 : 420));
  const alive = s.vitality > 0.02 || s.type === 'heartmound';
  if (s.type === 'maw' && alive) {
    const fuel = (s.store.marrow || 0) + (s.store.fungus || 0);
    if (fuel > 0 && (s.store.nectar || 0) < def.storeCap) {
      s.digest += dt / 14 * (0.5 + s.vitality * 0.5);
      if (s.digest >= 1) {
        s.digest = 0;
        if (s.store.marrow > 0) { s.store.marrow--; s.store.nectar = (s.store.nectar || 0) + 2; }
        else { s.store.fungus--; s.store.nectar = (s.store.nectar || 0) + 1; }
        sim.events.emit('structurePulse', { s, kind: 'digest' });
        sim.stats.nectarMade = (sim.stats.nectarMade || 0) + 1;
      }
    }
    if (s.mutation === 'lumenWeeping') {
      s.mutT += dt;
      if (s.mutT > 55) { s.mutT = 0; sim.spawnItem('lumen', { x: s.x + 1.2, y: s.y, z: s.z }); }
    }
  }
  if (s.type === 'cocoon' && s.occupant != null) {
    const c = sim.byId(s.occupant);
    if (!c || !c.alive || Math.hypot(c.pos.x - s.x, c.pos.z - s.z) > 2.2) s.occupant = null;
  }
  if (s.type === 'cocoon' && s.mutation === 'singing' && alive) {
    for (const c of sim.creatures) if (c.alive && Math.hypot(c.pos.x - s.x, c.pos.z - s.z) < 7) c.needs.coherence = Math.min(1, c.needs.coherence + dt * 0.01);
  }
  if (s.type === 'brood' && alive) {
    // a brood only conceives while the colony has food to spare: births follow the food, not the cap
    // and only once the last child has settled in: a colony that doubles in twenty minutes starves in the next twenty
    const n = sim.livingCount();
    const maws = sim.structures.filter((x) => x.type === 'maw' && x.state === 'mature').length;
    const settled = sim.time - (sim.lastBirth ?? -1e9) > 360;
    if (!s.seeded && (s.store.nectar || 0) >= def.storeCap && n < sim.popCap && settled && maws >= Math.ceil((n + 1) / 5) && sim.foodStock() >= n * 2.5) s.wantsSeed = true;
    else if (!s.seeded && s.wantsSeed && (sim.foodStock() < n * 1.5 || n >= sim.popCap)) s.wantsSeed = false;
    if (s.seeded) {
      s.gestation += dt / 80;
      if (s.gestation >= 1) { sim.birth(s); s.seeded = false; s.gestation = 0; s.seeders = []; s.store.nectar = 0; s.wantsSeed = false; }
    }
  }
}
