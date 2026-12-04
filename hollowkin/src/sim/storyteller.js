// The storyteller reads the real simulation state and chooses events whose preconditions
// hold. Each event changes the world through the same systems the kin use (terrain carve /
// deposit, needs, memories, beliefs, structures, threats) — never an arbitrary penalty.
import { MAT } from '../config.js';
import { remember, relation } from './creature.js';
import { makeGnawer } from './threats.js';
import { learn } from './collective.js';
import { dist3 } from '../core/util.js';

// How well the colony could weather a raid now (0.3–1): fewer, wounded or hungry kin draw fewer.
function colonyStrength(sim) {
  const living = sim.creatures.filter((c) => c.alive);
  if (!living.length) return 0.3;
  const health = living.reduce((a, c) => a + Math.min(c.needs.integrity, c.needs.charge + 0.3), 0) / living.length;
  return Math.max(0.3, Math.min(1, (living.length / 6) * 0.6 + health * 0.6));
}

export const STORYTELLERS = {
  deep:       { name: 'The Deep', desc: 'Slow. Environmental mysteries, ancient discoveries, long quiet stretches.', pace: 1.25, w: { mystery: 1.6, hardship: 0.7, signal: 1.0, social: 0.9, growth: 1.0 } },
  hunger:     { name: 'The Hunger', desc: 'Predators, scarcity and collapse. Survival first.', pace: 0.85, w: { mystery: 0.6, hardship: 1.8, signal: 0.6, social: 0.8, growth: 0.7 } },
  signal:     { name: 'The Signal', desc: 'Neural abnormalities, transmissions, inherited memories.', pace: 1.0, w: { mystery: 1.0, hardship: 0.7, signal: 1.9, social: 1.2, growth: 0.8 } },
  architect:  { name: 'The Architect', desc: 'Growth, internal friction and unexpected breakthroughs.', pace: 1.0, w: { mystery: 0.8, hardship: 0.8, signal: 0.8, social: 1.5, growth: 1.7 } },
  unknowable: { name: 'The Unknowable', desc: 'Any of the above, in any order.', pace: 0.95, w: { mystery: 1, hardship: 1, signal: 1, social: 1, growth: 1 }, chaos: true },
};

// what each living structure can turn into (structures without an entry never mutate)
const MUTATIONS = {
  maw: ['lumenWeeping', 'The Digesting Maw has begun weeping lumen crystal from its seams. Nobody fed it lumen.'],
  cocoon: ['singing', 'The Mending Cocoon has started to hum. Kin near it feel more connected to the chorus.'],
  spire: ['fevered', 'The Neural Spire is running hot: its reach has grown, but kin near it dream of the Signal.'],
  brood: ['ancestral', 'The Brood Membrane has darkened. Whatever grows in it next will remember something.'],
  buttress: ['rooted', 'A Resin Buttress has sent threads of resin deep into the rock around it. The stone it holds reaches further than it should.'],
};

const EVENTS = {
  tremor: {
    cat: 'hardship', name: 'Tremor',
    can: (sim) => sim.stats.voxelsDug > 900 && sim.time > 240,
    weight: (sim) => 1 + Math.min(2, sim.stats.voxelsDug / 4000) + (sim.tension < 0.3 ? 0.5 : 0),
    fire(sim) {
      // the newest wide excavation is the least supported
      // the old rock around the seeps and the Heartmound is settled (and a collapse there would cut a
      // whole colony off its water or its stores at once): tremors strike the colony's newer reaches
      const lifeline = (q) => dist3(q, sim.heartmound) < 7 || sim.pools.some((pl) => dist3(q, pl.edge || pl) < 8);
      const pts = sim.recentDigs.slice(-60).filter((q) => !sim.shored(q) && !lifeline(q));
      if (!pts.length) return false;
      let p = null, floorY = NaN;
      for (let k = 0; k < 8 && isNaN(floorY); k++) { // pick a dig site that still has a floor under it
        p = pts[Math.floor(sim.rng.next() * pts.length)];
        floorY = sim.field.groundBelow(p.x, p.y + 1, p.z, 4);
      }
      if (isNaN(floorY)) return false;
      const ceiling = sim.field.raycast(p.x, p.y + 0.5, p.z, 0, 1, 0, 6);
      const top = ceiling ? ceiling.y : p.y + 2.5;
      const n = 2 + Math.floor(sim.rng.next() * 3);
      for (let i = 0; i < n; i++) {
        const ox = p.x + sim.rng.range(-1.6, 1.6), oz = p.z + sim.rng.range(-1.6, 1.6);
        // a heap a kin can scramble over or rasp through, not a wall that seals the passage
        sim.field.modifySphere(ox, floorY - 0.35, oz, sim.rng.range(0.9, 1.4), 'deposit', Infinity, MAT.STONE);
        // the ceiling that fell, unless the rock above is too thin: that would open a hole in the floor overhead
        if (sim.field.sample(ox, top + 2.2, oz) > 0.3) sim.field.modifySphere(ox, top + 0.5, oz, 0.8, 'carve', Infinity);
      }
      const hurt = [];
      for (const c of sim.creatures) if (c.alive && dist3(c.pos, p) < 3.2) { sim.injure(c, 0.25 + sim.rng.next() * 0.2, 'collapse'); hurt.push(c); remember(sim, c, 'The ceiling came down. Stone where there was air.', 'harm', 2); }
      sim.spawnItem('grit', { x: p.x, y: floorY + 0.5, z: p.z }); sim.spawnItem('grit', { x: p.x + 0.6, y: floorY + 0.5, z: p.z });
      sim.designate('dig', { x: p.x, y: floorY + 1.2, z: p.z }, null, 2.1, 4, true);
      sim.events.emit('shake', { x: p.x, y: p.y, z: p.z, power: 1 });
      sim.chronicle(`A tremor. Part of a new passage collapsed${hurt.length ? `, catching ${hurt.map((c) => c.name).join(' and ')}` : ''}. The kin marked the rubble to be cleared.`, 'hardship', hurt.map((c) => c.id), p);
      return true;
    },
  },
  seepBloom: {
    cat: 'growth', name: 'Seep Bloom',
    can: (sim) => sim.time > 200 && sim.flora.length < 30,
    weight: (sim) => 0.8 + (sim.foodStock() < 6 ? 1.2 : 0) + (sim.tension > 0.6 ? 0.8 : 0),
    fire(sim) {
      const pool = sim.pools[Math.floor(sim.rng.next() * sim.pools.length)];
      let made = 0;
      for (let i = 0; i < 8 && made < 4; i++) {
        const a = sim.rng.next() * Math.PI * 2, r = pool.r + 1 + sim.rng.next() * 3;
        if (sim.addFlora(pool.x + Math.cos(a) * r, pool.y + 2, pool.z + Math.sin(a) * r, 3)) made++;
      }
      if (!made) return false;
      for (const c of sim.creatures) if (c.alive) c.needs.saturation = Math.min(1, c.needs.saturation + 0.15);
      sim.chronicle(`Warm fluid welled up through the ${pool.name}. Lantern mat is spreading along its banks.`, 'growth', [], pool);
      return true;
    },
  },
  gnawers: {
    cat: 'hardship', name: 'Gnawers',
    // a breather after each raid (longer under the gentler storytellers), so raids don't chain
    can: (sim) => sim.time > 420 && sim.time - (sim.flags.lastRaid || -1e9) > 360 * (sim.storyteller.def?.pace || 1) && sim.threats.filter((t) => t.alive && !t.docile).length === 0,
    // full stores draw gnawers, but only up to a point: a thriving colony isn't punished without end
    weight: (sim) => (0.6 + Math.min(1.2, sim.storeTotal() / 25) + (sim.tension < 0.25 ? 0.8 : 0)) * colonyStrength(sim),
    fire(sim) {
      const hm = sim.heartmound;
      sim.flags.lastRaid = sim.time;
      // the raid is sized to the colony: a remnant of three faces one gnawer, not two
      const living = sim.livingCount(), n = living >= 9 ? 3 : living <= 3 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const a = sim.rng.next() * Math.PI * 2;
        // emerge from inside the rock wall, 14–18 units out, and bore inward
        const p = { x: hm.x + Math.cos(a) * 16, y: hm.y + 1 + sim.rng.range(-1, 2), z: hm.z + Math.sin(a) * 16 };
        p.x = Math.max(3, Math.min(sim.W - 3, p.x)); p.z = Math.max(3, Math.min(sim.D - 3, p.z));
        sim.threats.push(makeGnawer(p));
      }
      sim.alert = sim.time + 40;
      for (const c of sim.creatures) if (c.alive) c.nextThink = sim.time; // emergency reassignment
      sim.events.emit('shake', { x: hm.x, y: hm.y, z: hm.z, power: 0.4 });
      sim.chronicle(`Grinding in the walls. ${n} gnawers are boring toward the Heartmound's stores.`, 'hardship');
      return true;
    },
  },
  signalSurge: {
    cat: 'signal', name: 'Signal Surge',
    can: (sim) => sim.time > 300,
    weight: (sim) => 0.6 + (sim.collective?.sync || 0) * 1.2 + (sim.colonyKnowledge.includes('sleeper') ? 0.8 : 0),
    fire(sim) {
      const sync = sim.collective?.sync || 0;
      const affected = [], spared = [];
      const vision = sim.rng.pick([
        'a shaft of light falling from very far above',
        'a chamber of kin, motionless, in rows, older than the Heartmound',
        'its own body seen from outside, from the Signal\'s side of the rock',
        'a sound like the Heartmound, but enormous, and breathing',
      ]);
      for (const c of sim.creatures) {
        if (!c.alive) continue;
        const sens = c.traits.includes('deepListener') ? 2 : 1;
        if (c.inChorus) {
          // the price of synchronisation: the disturbance travels the whole network
          c.needs.coherence = Math.max(0, c.needs.coherence - 0.12 * sync * sens);
          remember(sim, c, `The chorus shook. Every one of us saw ${vision}.`, 'signal', 2.2);
          c.belief.call += 0.08 * sens; c.belief.self += 0.04;
          c.exposure.signal += 0.1;
          if (sens > 1 || sim.rng.next() < 0.15) { c.compelledUntil = sim.time + 50; affected.push(c); }
        } else {
          remember(sim, c, 'Something passed through the rock. Alone, I only felt a pressure — and a direction.', 'signal', 1.4);
          c.belief.warning += 0.12; spared.push(c);
        }
      }
      learn(sim, sim.creatures.find((c) => c.alive && c.inChorus) || sim.creatures[0], 'signalDirection', null);
      sim.events.emit('signalSurge', { power: 0.5 + sync });
      sim.chronicle(`The Signal surged. The synchronised chorus shared one vision — ${vision}.${affected.length ? ` ${affected.map((c) => c.name).join(', ')} walked off toward its source.` : ''}${spared.length ? ` ${spared.map((c) => c.name).join(', ')}, cut off from the chorus, felt only a warning.` : ''}`, 'signal', affected.map((c) => c.id));
      return true;
    },
  },
  severance: {
    cat: 'social', name: 'Severance',
    can: (sim) => sim.time > 360 && sim.creatures.some((c) => c.alive && c.drift > 0.35 && c.unboundUntil < sim.time),
    weight: (sim) => 0.5 + (1 - (sim.collective?.sync || 0)) * 1.5,
    fire(sim) {
      const cands = sim.creatures.filter((c) => c.alive && !c.controlled && c.drift > 0.35 && c.unboundUntil < sim.time).sort((a, b) => b.drift - a.drift);
      const c = cands[0]; if (!c) return false;
      c.unboundUntil = sim.time + 200;
      c.nextThink = sim.time;
      const why = c.belief.call > c.belief.warning ? 'it is certain the Signal is meant for it alone' : 'it no longer trusts what the chorus remembers';
      remember(sim, c, 'I closed myself to the chorus. My thoughts are my own now.', 'chorus', 2.5);
      for (const o of sim.creatures) if (o.alive && o !== c && o.inChorus) { relation(o, c.id).res -= 0.15; }
      sim.chronicle(`${c.name} has severed itself from the chorus — ${why}. It will dig its own way for a time.`, 'social', [c.id]);
      return true;
    },
  },
  deadEcho: {
    cat: 'signal', name: 'Echo of the Dead',
    can: (sim) => sim.deaths.some((d) => !d.echoed && sim.time - d.t > 60),
    weight: () => 1.6,
    fire(sim) {
      const d = sim.deaths.find((x) => !x.echoed && sim.time - x.t > 60);
      const host = sim.creatures.filter((c) => c.alive && c.inChorus).sort((a, b) => b.needs.coherence - a.needs.coherence)[0];
      if (!d || !host) return false;
      d.echoed = true;
      const mem = d.memories.length ? d.memories[Math.floor(sim.rng.next() * d.memories.length)].text : 'darkness, and the Heartmound\'s pulse';
      remember(sim, host, `A memory that is not mine: "${mem}" — ${d.name}'s, from before it died.`, 'echo', 3);
      // memory inheritance: part of the dead kin's skill passes into the host
      const top = Object.entries(d.skills).sort((a, b) => b[1] - a[1])[0];
      if (top && host.skills[top[0]] < top[1]) host.skills[top[0]] = Math.min(10, host.skills[top[0]] + Math.ceil((top[1] - host.skills[top[0]]) / 2));
      host.echoTarget = d.pos; host.echoUntil = sim.time + 120; host.nextThink = sim.time;
      sim.ghosts.push({ x: d.pos.x, y: d.pos.y + 0.8, z: d.pos.z, t: sim.time, name: d.name });
      sim.chronicle(`${d.name}'s memories have surfaced in the chorus. ${host.name} now remembers things only ${d.name} saw — and knows how it ${top ? `was skilled at ${top[0]}` : 'lived'}.`, 'signal', [host.id]);
      return true;
    },
  },
  mutation: {
    cat: 'growth', name: 'Structural Mutation',
    can: (sim) => sim.structures.some((s) => s.state === 'mature' && MUTATIONS[s.type] && !s.mutation && sim.time - s.matureAt > 120),
    weight: () => 0.9,
    fire(sim) {
      const s = sim.structures.find((x) => x.state === 'mature' && MUTATIONS[x.type] && !x.mutation && sim.time - x.matureAt > 120);
      if (!s) return false;
      const [m, text] = MUTATIONS[s.type];
      s.mutation = m;
      sim.chronicle(text, 'mystery', [], s);
      sim.events.emit('structurePulse', { s, kind: 'mutate' });
      return true;
    },
  },
  sleeperStirs: {
    cat: 'mystery', name: 'The Sleeper Stirs',
    can: (sim) => sim.colonyKnowledge.includes('sleeper') && sim.time - (sim.flags.sleeperStirred || -1e9) > 400,
    weight: () => 1.4,
    fire(sim) {
      sim.flags.sleeperStirred = sim.time;
      const sc = sim.layout.sleeperChamber.c;
      // memory crystal grows out of the chamber walls — real terrain deposition
      for (let i = 0; i < 4; i++) {
        const a = sim.rng.next() * Math.PI * 2;
        const dir = { x: Math.cos(a), y: sim.rng.range(-0.1, 0.5), z: Math.sin(a) };
        const hit = sim.field.raycast(sc[0], sc[1], sc[2], dir.x, dir.y, dir.z, 9);
        if (hit) sim.field.modifySphere(hit.x - dir.x * 0.3, hit.y - dir.y * 0.3, hit.z - dir.z * 0.3, 0.9, 'deposit', Infinity, MAT.MEMORY);
      }
      sim.flags.nextBirthEcho = true;
      sim.events.emit('signalSurge', { power: 1.2 });
      sim.events.emit('shake', { x: sc[0], y: sc[1], z: sc[2], power: 0.5 });
      sim.chronicle('The Sleeper turned over in the stone. Memory crystal has grown along the chamber walls where there was none.', 'mystery');
      return true;
    },
  },
  breakthrough: {
    cat: 'growth', name: 'Breakthrough',
    can: (sim) => sim.storeTotal() > 14 && sim.time > 300,
    weight: (sim) => 0.6 + (sim.tension > 0.5 ? 0.6 : 0),
    fire(sim) {
      const c = sim.creatures.filter((x) => x.alive).sort((a, b) => b.stats.dug + b.stats.hauled + b.stats.grown - (a.stats.dug + a.stats.hauled + a.stats.grown))[0];
      if (!c) return false;
      const sk = Object.entries(c.skills).sort((a, b) => b[1] - a[1])[0][0];
      c.skills[sk] = Math.min(10, c.skills[sk] + 2);
      remember(sim, c, `Something came clear in me. My ${sk} is not what it was.`, 'growth', 2);
      sim.chronicle(`A breakthrough: ${c.name}'s ${sk} has deepened. ${c.inChorus ? 'The chorus will slowly learn from it.' : 'Cut off from the chorus, it keeps the knack to itself.'}`, 'growth', [c.id]);
      return true;
    },
  },
};

export class Storyteller {
  constructor(sim, key) {
    this.sim = sim; this.key = key in STORYTELLERS ? key : 'deep';
    this.next = 210; // first event lands within the opening minutes
    this.history = [];
  }
  get def() { return STORYTELLERS[this.key]; }
  update(dt) {
    const sim = this.sim;
    // tension: recent hardship raises it, prosperity lowers it (drives event choice)
    sim.tension = Math.max(0, Math.min(1, sim.tension - dt * 0.002));
    if (sim.time < this.next) return;
    const ev = this.choose();
    let gap = (110 + this.sim.rng.next() * 90) * this.def.pace;
    if (ev) {
      const ok = EVENTS[ev].fire(sim);
      if (ok) {
        this.history.push({ t: sim.time, ev });
        sim.events.emit('storyEvent', { key: ev, name: EVENTS[ev].name, cat: EVENTS[ev].cat });
        if (EVENTS[ev].cat === 'hardship') sim.tension = Math.min(1, sim.tension + 0.4);
        else sim.tension = Math.max(0, sim.tension - 0.1);
      } else gap = 20;
    } else gap = 30;
    this.next = sim.time + gap;
  }
  choose() {
    const sim = this.sim, w = this.def.w;
    const cands = [];
    for (const [k, e] of Object.entries(EVENTS)) {
      if (!e.can(sim)) continue;
      const recent = this.history.slice(-3).filter((h) => h.ev === k).length;
      let wt = e.weight(sim) * (w[e.cat] || 1) / (1 + recent * 2);
      if (this.def.chaos) wt = 0.5 + sim.rng.next() * 1.5;
      cands.push([k, wt]);
    }
    if (!cands.length) return null;
    let tot = cands.reduce((a, b) => a + b[1], 0), r = sim.rng.next() * tot;
    for (const [k, wt] of cands) { r -= wt; if (r <= 0) return k; }
    return cands[cands.length - 1][0];
  }
  forceEvent(key) { if (EVENTS[key] && EVENTS[key].can(this.sim)) return EVENTS[key].fire(this.sim); return false; }
  serialize() { return { key: this.key, next: this.next, history: this.history }; }
  load(o) { this.key = o.key; this.next = o.next; this.history = o.history || []; }
}
export { EVENTS };
