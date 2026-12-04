// The chorus: a physically represented neural network. Links form between kin within
// communication range and through hubs (the Heartmound, Neural Spires). The component that
// contains the Heartmound is the chorus. Knowledge, beliefs and disturbances travel along it;
// isolated kin keep their own information, drift toward individuality, and may diverge.
import { STRUCT_DEFS } from './structures.js';
import { remember } from './creature.js';

export const LINK_RANGE = 7.5;

export function updateCollective(sim, dt) {
  const kin = sim.creatures.filter((c) => c.alive);
  const hubs = sim.structures.filter((s) => s.state === 'mature' && STRUCT_DEFS[s.type].hubRange && (s.type === 'heartmound' || s.vitality > 0.02));
  const nodes = [...kin.map((c) => ({ kind: 'c', ref: c, x: c.pos.x, y: c.pos.y, z: c.pos.z, r: LINK_RANGE * (c.unboundUntil > sim.time ? 0 : 1) })),
                 ...hubs.map((s) => ({ kind: 's', ref: s, x: s.x, y: s.y, z: s.z, r: STRUCT_DEFS[s.type].hubRange * (0.5 + 0.5 * s.vitality) }))];
  // once answered, the Sleeper itself carries the chorus through the deep rock around it
  if (sim.flags.ending === 'answer') nodes.push({ kind: 's', ref: { type: 'sleeper' }, x: sim.signalStand.x, y: sim.signalStand.y, z: sim.signalStand.z, r: 16 });
  const N = nodes.length;
  const parent = nodes.map((_, i) => i);
  const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const links = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const a = nodes[i], b = nodes[j];
    if (a.r <= 0 || b.r <= 0) continue;
    const range = a.kind === 'c' && b.kind === 'c' ? LINK_RANGE : Math.max(a.r, b.r);
    const d = Math.hypot(a.x - b.x, (a.y - b.y) * 1.3, a.z - b.z);
    if (d > range) continue;
    // rock dampens the link: thick stone between nodes weakens resonance
    const mid = sim.field.sample((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.6, (a.z + b.z) / 2);
    if (mid > 2.5 && d > 4) continue;
    parent[find(i)] = find(j);
    links.push([a, b, 1 - d / range]);
  }
  const heart = nodes.findIndex((n) => n.kind === 's' && n.ref.type === 'heartmound');
  const root = heart >= 0 ? find(heart) : -1;
  let sum = 0, members = 0, driftSum = 0;
  const degree = new Map();
  for (const [a, b] of links) { degree.set(a.ref, (degree.get(a.ref) || 0) + 1); degree.set(b.ref, (degree.get(b.ref) || 0) + 1); }
  const groups = new Map();
  for (let i = 0; i < N; i++) if (nodes[i].kind === 's') nodes[i].ref.linked = root >= 0 && find(i) === root;
  for (let i = 0; i < N; i++) {
    if (nodes[i].kind !== 'c') continue;
    const c = nodes[i].ref;
    const was = c.inChorus;
    c.inChorus = root >= 0 && find(i) === root;
    const g = find(i); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(c);
    const deg = degree.get(c) || 0;
    const steady = c.traits.includes('steadfast') ? 0.5 : 1;
    if (c.inChorus) {
      c.needs.coherence = Math.min(1, c.needs.coherence + dt * (0.006 + 0.004 * Math.min(4, deg)));
      c.drift = Math.max(0, c.drift - dt * 0.0015);
    } else {
      c.needs.coherence = Math.max(0, c.needs.coherence - dt * (1 / 170) * steady);
    }
    // individuation grows while coherence is low; restless kin drift faster
    if (c.needs.coherence < 0.35) c.drift = Math.min(1, c.drift + dt * 0.0025 * (c.traits.includes('restless') ? 2 : 1));
    if (was && !c.inChorus && sim.time > 5) { remember(sim, c, 'The chorus fell silent around me.', 'chorus', 1.5); sim.events.emit('chorusLeave', c); }
    if (!was && c.inChorus) { mergeKnowledge(sim, c); sim.events.emit('chorusJoin', c); }
    if (c.inChorus) { sum += c.needs.coherence; members++; }
    driftSum += c.drift;
  }
  const alive = kin.length || 1;
  sim.collective = {
    links, members, total: kin.length, groups: groups.size,
    sync: (sum / alive) * (1 - (driftSum / alive) * 0.5),
    nodes: nodes.length,
  };
  // collective learning: chorus members slowly converge toward the chorus's best skills
  if (members > 1) {
    const chorus = kin.filter((c) => c.inChorus);
    for (const sk of ['dig', 'haul', 'weave', 'tend', 'guard', 'interpret']) {
      const best = Math.max(...chorus.map((c) => c.skills[sk] + c.xp[sk] / (6 + c.skills[sk] * 4)));
      for (const c of chorus) if (c.skills[sk] < best - 1) c.xp[sk] += dt * 0.02 * sim.collective.sync;
    }
    // beliefs converge in the chorus; isolated kin keep their own interpretations
    const avg = { call: 0, warning: 0, self: 0 };
    for (const c of chorus) for (const k in avg) avg[k] += c.belief[k] / chorus.length;
    const pull = dt * 0.01 * sim.collective.sync;
    for (const c of chorus) for (const k in avg) c.belief[k] += (avg[k] - c.belief[k]) * pull;
  }
}

// Learn a fact. Chorus members share it instantly; isolated kin keep it until they reconnect.
export function learn(sim, c, fact, text) {
  if (c.knowledge.includes(fact)) return false;
  c.knowledge.push(fact);
  if (text) remember(sim, c, text, 'discovery', 2);
  if (c.inChorus) {
    for (const o of sim.creatures) if (o !== c && o.alive && o.inChorus && !o.knowledge.includes(fact)) {
      o.knowledge.push(fact);
      if (text) remember(sim, o, `Through the chorus: ${c.name} — ${text.charAt(0).toLowerCase() + text.slice(1)}`, 'shared', 1);
    }
    if (!sim.colonyKnowledge.includes(fact)) sim.colonyKnowledge.push(fact);
  }
  return true;
}

function mergeKnowledge(sim, c) {
  for (const f of sim.colonyKnowledge) if (!c.knowledge.includes(f)) c.knowledge.push(f);
  for (const f of c.knowledge) if (!sim.colonyKnowledge.includes(f)) {
    sim.colonyKnowledge.push(f);
    for (const o of sim.creatures) if (o.alive && o.inChorus && !o.knowledge.includes(f)) o.knowledge.push(f);
    sim.chronicle(`${c.name} returned to the chorus carrying something only it had seen.`, 'chorus', [c.id]);
  }
}

export function beliefOf(c) {
  const b = c.belief; let k = 'call', v = b.call;
  if (b.warning > v) { k = 'warning'; v = b.warning; }
  if (b.self > v) { k = 'self'; v = b.self; }
  if (v < 0.4) return { key: 'unsure', text: 'Uncertain what the Signal is' };
  return { key: k, text: { call: 'Believes the Signal is calling the kin', warning: 'Believes the Signal is a warning', self: 'Believes the Signal is the kin\'s own voice, returning' }[k] };
}
