// Creature simulation state and body physics. Shared by autonomous AI and player control:
// a controlled creature is the same body with input steering instead of the planner.
import { MORPHS } from './genome.js';
import { clamp, angleDiff } from '../core/util.js';

let NEXT_ID = 1;
export const setNextCreatureId = (n) => { NEXT_ID = n; };
export const getNextCreatureId = () => NEXT_ID;

export const NEEDS = {
  charge:     { name: 'Metabolic charge', short: 'Charge', desc: 'Chemical energy, drawn from nectar, lantern mat or raw marrow.' },
  saturation: { name: 'Membrane saturation', short: 'Saturation', desc: 'Fluid balance of the lumen-sac and veil membranes; replenished at seeps.' },
  coherence:  { name: 'Neural coherence', short: 'Coherence', desc: 'Connection to the chorus. Fades in isolation.' },
  integrity:  { name: 'Regenerative stability', short: 'Integrity', desc: 'Shell and tissue integrity. Restored by rest and mending cocoons.' },
};

export function createCreature(sim, genome, name, pos, opts = {}) {
  const c = {
    id: opts.id ?? NEXT_ID++,
    name, genome,
    born: opts.born ?? sim.time,
    generation: opts.generation ?? 0,
    parents: opts.parents ?? [],
    pos: { x: pos.x, y: pos.y, z: pos.z },
    vel: { x: 0, y: 0, z: 0 },
    heading: opts.heading ?? 0,
    grounded: true,
    needs: { charge: 0.75, saturation: 0.8, coherence: 0.7, integrity: 1, ...(opts.needs || {}) },
    traits: opts.traits ?? [],
    skills: { dig: 1, haul: 1, weave: 1, tend: 1, guard: 1, interpret: 1, ...(opts.skills || {}) },
    xp: { dig: 0, haul: 0, weave: 0, tend: 0, guard: 0, interpret: 0 },
    relations: {},       // otherId -> { res, tether, notes }
    memories: [],        // {t, text, kind, weight}
    knowledge: opts.knowledge ?? [], // facts known (shared through the chorus)
    belief: { call: 0.33, warning: 0.33, self: 0.34 },
    drift: 0,            // individuation 0..1
    unboundUntil: 0,
    compelledUntil: 0,
    injuries: [],        // {part, severity, t}
    lostLeg: -1,
    carrying: [],
    alive: true, deathTime: 0, cause: null,
    controlled: false,
    activity: 'idle', activityT: 0, actPoint: null, lookPoint: null, focusId: null,
    taskLabel: 'Awakening', task: null, taskGen: null,
    inChorus: true,
    stats: { dug: 0, hauled: 0, grown: 0, communed: 0, fights: 0, distance: 0 },
    restUntil: 0, stuck: 0, nextThink: 0, scale: opts.scale ?? 1,
    exposure: { lumen: 0, signal: 0 },
    hurtT: 0, emote: null, emoteT: 0,
  };
  return c;
}

export function capacity(c) { return Math.max(1, Math.round((c.genome.morph === 'bearer' ? 4 : 2) * c.genome.sac * (c.scale < 0.8 ? 0.5 : 1))); }
export function maturity(c, sim) { return clamp((sim.time - c.born) / 150 + (c.generation === 0 ? 1 : 0), 0, 1); }

export function efficiency(c, skill) {
  const aff = MORPHS[c.genome.morph].affinity[skill] ?? 1;
  let e = aff * (0.65 + 0.07 * c.skills[skill]);
  if (skill === 'dig' && c.traits.includes('tunnelborn')) e *= 1.3;
  if (skill === 'dig' && c.traits.includes('voracious')) e *= 1.15;
  if (c.needs.saturation < 0.2) e *= 0.7;
  if (c.needs.charge < 0.15) e *= 0.6;
  if (c.needs.integrity < 0.3) e *= 0.7;
  return e;
}

export function gainXp(c, skill, amt) {
  c.xp[skill] += amt;
  const need = 6 + c.skills[skill] * 4;
  if (c.xp[skill] >= need && c.skills[skill] < 10) { c.xp[skill] -= need; c.skills[skill]++; return true; }
  return false;
}

export function moveSpeed(c) {
  let s = 2.3 * (0.85 + c.genome.legLen * 0.2) * c.genome.gaitPhase;
  if (c.needs.integrity < 0.3) s *= 0.6;
  if (c.needs.charge < 0.12) s *= 0.7;
  if (c.lostLeg >= 0) s *= 0.8;
  if (c.carrying.length) s *= 0.9;
  return s * (0.6 + 0.4 * Math.min(1, c.scale));
}

export function remember(sim, c, text, kind = 'event', weight = 1) {
  c.memories.push({ t: sim.time, text, kind, weight });
  if (c.memories.length > 40) {
    // forget the least weighty old memory, never the strongest
    let wi = 0, ww = 1e9;
    for (let i = 0; i < c.memories.length - 10; i++) if (c.memories[i].weight < ww) { ww = c.memories[i].weight; wi = i; }
    c.memories.splice(wi, 1);
  }
}

export function relation(c, otherId) {
  if (!c.relations[otherId]) c.relations[otherId] = { res: 0, tether: false, shared: 0 };
  return c.relations[otherId];
}
export function relationKind(r) {
  if (!r) return 'Unattuned';
  if (r.tether) return r.res > 0.3 ? 'Tethered · Resonant' : 'Tethered';
  if (r.res > 0.55) return 'Resonant';
  if (r.res > 0.2) return 'Attuned';
  if (r.res < -0.45) return 'Dissonant';
  if (r.res < -0.15) return 'Jarring';
  return 'Unattuned';
}

// --- Body physics on the density field (used for AI and player alike) ---
const tmpG = { x: 0, y: 0, z: 0 };
export function stepBody(sim, c, wishX, wishZ, speed, dt, clearance = 0.38) {
  const f = sim.field;
  const acc = 9, dec = 7;
  const wl = Math.hypot(wishX, wishZ);
  const tx = wl > 1e-3 ? (wishX / wl) * speed * Math.min(1, wl) : 0;
  const tz = wl > 1e-3 ? (wishZ / wl) * speed * Math.min(1, wl) : 0;
  const rate = wl > 1e-3 ? acc : dec;
  c.vel.x += (tx - c.vel.x) * Math.min(1, rate * dt);
  c.vel.z += (tz - c.vel.z) * Math.min(1, rate * dt);
  // turning: heading follows velocity with a limited turn rate (bodies pivot, they don't snap)
  const sp = Math.hypot(c.vel.x, c.vel.z);
  if (sp > 0.15) {
    const target = Math.atan2(c.vel.x, c.vel.z);
    const d = angleDiff(c.heading, target);
    const turn = Math.sign(d) * Math.min(Math.abs(d), 4.2 * dt);
    c.heading += turn;
    // moving sideways is slower than forward
    const align = Math.cos(d);
    if (align < 0.3) { c.vel.x *= 0.92; c.vel.z *= 0.92; }
  }
  const ox = c.pos.x, oz = c.pos.z, oy = c.pos.y;
  let nx = ox + c.vel.x * dt, nz = oz + c.vel.z * dt;
  // ground: probe from above the step height
  let g = f.groundBelow(nx, oy + 1.25, nz, 3.5);
  const blocked = isNaN(g) ? false : g - oy > 1.2;
  if (blocked) { nx = ox; nz = oz; c.vel.x *= 0.2; c.vel.z *= 0.2; g = f.groundBelow(ox, oy + 1.25, oz, 3.5); }
  // wall / ceiling push-out using the density gradient
  // (only the horizontal component of the gradient pushes; floors and ceilings never shove sideways)
  const px = nx, pz = nz;
  for (let it = 0; it < 2; it++) {
    const by = (isNaN(g) ? oy : g) + 0.6;
    const s = -f.sdf(nx, by, nz); // distance to rock (density is positive inside rock)
    if (s < clearance) {
      f.gradient(nx, by, nz, tmpG);
      // walls push, walkable ground does not: a rising slope ahead or beside the body is a floor
      // to climb (nav calls ground walkable from an upward normal of 0.3), not a wall to bounce off
      const up = -tmpG.y;
      const push = (clearance - s) * 0.7 * (up > 0 ? clamp(1 - up / 0.6, 0, 1) : 1);
      nx -= tmpG.x * push; nz -= tmpG.z * push;
    }
  }
  // the push keeps bodies off walls; it must never carry them downhill. A steep ramp beside the
  // path reads as a wall, and small pushes each frame used to slide kin off ledges they were
  // climbing. If the push lands on lower ground than where the body was stepping, keep the step.
  if ((nx !== px || nz !== pz) && !isNaN(g)) {
    const gq = f.groundBelow(nx, oy + 1.25, nz, 3.5);
    if (isNaN(gq) || gq < g - 0.03) { nx = px; nz = pz; }
  }
  if (f.sample(nx, (isNaN(g) ? oy : g) + 0.5, nz) > 0.5) { nx = ox; nz = oz; } // never tunnel into rock
  c.pos.x = clamp(nx, 1, sim.W - 1); c.pos.z = clamp(nz, 1, sim.D - 1);
  g = f.groundBelow(c.pos.x, oy + 1.25, c.pos.z, 3.5);
  if (!isNaN(g)) {
    if (!c.grounded && c.vel.y < -6) fallDamage(sim, c, -c.vel.y);
    c.pos.y = g > oy ? oy + (g - oy) * Math.min(1, 14 * dt) : Math.max(g, oy - 6 * dt);
    c.grounded = Math.abs(c.pos.y - g) < 0.2; c.vel.y = 0;
  } else {
    c.vel.y = Math.max(-18, c.vel.y - 18 * dt);
    c.pos.y += c.vel.y * dt; c.grounded = false;
    if (f.sample(c.pos.x, c.pos.y, c.pos.z) > 0) { // landed inside: pop up
      const up = f.groundBelow(c.pos.x, c.pos.y + 2, c.pos.z, 2.5); if (!isNaN(up)) c.pos.y = up;
      if (c.vel.y < -6) fallDamage(sim, c, -c.vel.y);
      c.vel.y = 0; c.grounded = true;
    }
  }
  c.stats.distance += Math.hypot(c.pos.x - ox, c.pos.z - oz);
  return Math.hypot(c.pos.x - ox, c.pos.z - oz);
}

function fallDamage(sim, c, v) {
  const dmg = (v - 6) * 0.03 * (c.traits.includes('thinShell') ? 1.5 : 1);
  if (dmg > 0.01) sim.injure(c, dmg, 'fall');
}

export function faceToward(c, x, z, dt, rate = 3) {
  const target = Math.atan2(x - c.pos.x, z - c.pos.z);
  const d = angleDiff(c.heading, target);
  c.heading += Math.sign(d) * Math.min(Math.abs(d), rate * dt);
  return Math.abs(d);
}
