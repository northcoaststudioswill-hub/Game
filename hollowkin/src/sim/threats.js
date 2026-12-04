// Gnawers: an underground organism that bores through rock. When they emerge they physically
// carve new tunnels (real terrain changes), steal stored material and bite kin.
// A gnawer that is fed instead of fought can become docile — the hostile organism that cooperates.
import { dist3 } from '../core/util.js';
import { MAT } from '../config.js';
import { remember } from './creature.js';

let NEXT_T = 1;
export const setNextThreatId = (n) => { NEXT_T = n; };
export const getNextThreatId = () => NEXT_T;

export function makeGnawer(pos, heading = 0) {
  return { id: NEXT_T++, kind: 'gnawer', pos: { ...pos }, heading, hp: 1, alive: true, target: null, biteT: 0, state: 'burrow', burrowT: 0, fed: 0, docile: false, deathT: 0, carrying: null };
}

// The loose rock a gnawer bores through settles back behind it, so raids don't leave permanent
// tunnel networks under the colony. The bore stays open while the gnawer (or a kin) is in it.
const SLUMP_AFTER = 6;
function slumpTrail(sim, t) {
  if (!t.trail || !t.trail.length) return;
  while (t.trail.length) {
    const p = t.trail[0];
    if (sim.time - p.t < SLUMP_AFTER && t.alive) break;
    if (dist3(p, t.pos) < 2.2 && t.alive) break;
    t.trail.shift();
    if (sim.creatures.some((c) => c.alive && dist3(c.pos, p) < 1.8)) continue; // someone is in it: it stays open
    // don't seal a bore mouth onto a cavern floor the kin already use
    if (sim.field.sample(p.x, p.y + 1.6, p.z) < -0.8 && sim.field.sample(p.x, p.y - 1.6, p.z) < -0.8) continue;
    sim.field.modifySphere(p.x, p.y, p.z, 0.8, 'deposit', Infinity, MAT.STONE);
  }
}

const ignored = (sim, t, ref) => t.ignore && t.ignore.ref === ref && t.ignore.until > sim.time;

export function updateThreat(sim, t, dt) {
  slumpTrail(sim, t);
  if (!t.alive) { t.deathT += dt; return; }
  const f = sim.field;
  // choose target: docile gnawers wander the fungus; hostile ones hunt stores then kin
  if (!t.target || Math.random() < dt * 0.3) {
    if (t.docile) {
      const fl = sim.flora[Math.floor(Math.random() * sim.flora.length)];
      t.target = fl ? { pos: { x: fl.x, y: fl.y, z: fl.z }, kind: 'flora', ref: fl } : null;
    } else {
      let best = null, bd = 1e9;
      for (const it of sim.items) { if (ignored(sim, t, it)) continue; const d = dist3(it, t.pos); if (d < bd && d < 18) { bd = d; best = { pos: it, kind: 'item', ref: it }; } }
      for (const c of sim.creatures) { if (!c.alive || ignored(sim, t, c) || spent(c)) continue; const d = dist3(c.pos, t.pos) * 1.2; if (d < bd) { bd = d; best = { pos: c.pos, kind: 'kin', ref: c }; } }
      const hm = sim.heartmound; const dh = dist3(hm, t.pos) * 1.4;
      if (dh < bd && !ignored(sim, t, hm) && Object.values(hm.store).some((v) => v > 0)) best = { pos: hm, kind: 'store', ref: hm };
      t.target = best;
    }
  }
  if (!t.target) return;
  const tp = t.target.pos;
  const dx = tp.x - t.pos.x, dy = (tp.y + 0.4) - t.pos.y, dz = tp.z - t.pos.z;
  const d = Math.hypot(dx, dy, dz);
  t.heading = Math.atan2(dx, dz);
  // hysteresis: a burrowing gnawer stays in its bore until it is well out into open space.
  // (Without it, each fresh bore read as open space, crawling snapped it to the floor of its own
  // tunnel, and it sank a little with every cycle — eventually through the bottom of the world.)
  const here = f.sample(t.pos.x, t.pos.y, t.pos.z);
  // crawling but getting no closer (target up a ledge, across a gap): give up on it for a while
  if (t.lastTarget !== t.target) { t.lastTarget = t.target; t.bestD = 1e9; t.noGain = 0; }
  if (d < t.bestD - 0.2) { t.bestD = d; t.noGain = 0; } else t.noGain += dt;
  // stuck below its target (a pit, a ledge): bore up to it, since the bore slumps shut behind it.
  // Otherwise it can't get there: give up on that target for a while.
  if (t.noGain > 5 && d > 1.1) {
    t.noGain = 0; t.bestD = d;
    if (dy > 1.2) t.boreT = 6;
    else { t.ignore = { ref: t.target.ref, until: sim.time + 30 }; t.target = null; return; }
  }
  if (t.boreT > 0) t.boreT -= dt;
  const inRock = here > (t.state === 'burrow' ? -1.1 : -0.5) || t.pos.y < 2 || t.boreT > 0;
  const sp = inRock ? 1.1 : 2.6;
  if (d > 1.1) {
    const nx = t.pos.x + (dx / d) * sp * dt, ny = t.pos.y + (dy / d) * sp * dt, nz = t.pos.z + (dz / d) * sp * dt;
    if (inRock) {
      // bore: genuinely carve the passage it travels through
      t.burrowT += dt;
      if (t.burrowT > 0.15) {
        t.burrowT = 0;
        // only rock that was solid before is "its" bore; it slumps shut once the gnawer has passed
        // carve only where the bore's leading edge is rock: moving through open space digs nothing
        const wasRock = f.sample(nx + (dx / d) * 0.7, ny + (dy / d) * 0.7, nz + (dz / d) * 0.7) > 0.3;
        if (wasRock) {
          sim.field.modifySphere(nx, ny, nz, 0.85, 'carve', Infinity, 0, { maxHardness: 5 });
          (t.trail || (t.trail = [])).push({ x: nx, y: ny, z: nz, t: sim.time });
        }
      }
      t.pos.x = nx; t.pos.y = Math.max(2, ny); t.pos.z = nz;
    } else {
      t.pos.x = nx; t.pos.z = nz;
      const g = f.groundBelow(nx, t.pos.y + 1.2, nz, 3);
      t.pos.y = isNaN(g) ? t.pos.y + (dy / d) * sp * dt : g + 0.35;
    }
    t.state = inRock ? 'burrow' : 'crawl';
  } else {
    t.state = 'attack';
    t.biteT += dt;
    if (t.biteT > 1.1) {
      t.biteT = 0;
      if (t.target.kind === 'kin') {
        const c = t.target.ref;
        if (t.docile) return;
        sim.injure(c, 0.12, 'gnawer');
        remember(sim, c, 'A gnawer\'s ring of teeth closed on my leg.', 'harm', 1.5);
        // gnawers come for the stores, not for kills: after a few bites it lets this kin go
        t.bites = t.biteId === c.id ? (t.bites || 0) + 1 : 1; t.biteId = c.id;
        if (t.bites >= 5 || spent(c)) { t.bites = 0; t.ignore = { ref: c, until: sim.time + 40 }; t.target = null; }
      } else if (t.target.kind === 'item') {
        sim.removeItem(t.target.ref); t.fed++; t.target = null;
      } else if (t.target.kind === 'store') {
        const hm = t.target.ref; const k = Object.keys(hm.store).find((key) => hm.store[key] > 0);
        if (k) { hm.store[k]--; t.fed++; sim.events.emit('storeStolen', { type: k }); }
        t.target = null;
      } else if (t.target.kind === 'flora') {
        t.target = null;
      }
      if (!t.docile && t.fed >= 5) {
        t.docile = true; t.target = null;
        sim.chronicle('A sated gnawer stopped biting. It now drifts among the lantern mat, ignoring the kin — and the kin have begun to ignore it.', 'mystery');
      }
    }
  }
}

// a badly hurt kin that isn't fighting back is no longer worth a gnawer's time: they raid for the
// stores, so a raid maims rather than wiping out kin already weakened by hunger or earlier bites
function spent(c) { return c.needs.integrity < 0.35 && c.activity !== 'fight'; }

export function damageThreat(sim, t, amt, by) {
  if (!t.alive || t.docile) return;
  t.hp -= amt;
  sim.events.emit('threatHit', { t, by });
  if (t.hp <= 0) {
    t.alive = false;
    by.stats.fights++;
    remember(sim, by, 'I broke a gnawer apart. Its shell was full of our stolen material.', 'fight', 1.6);
    sim.chronicle(`${by.name} killed a gnawer near the colony.`, 'fight', [by.id]);
    for (let i = 0; i < Math.min(3, t.fed); i++) sim.spawnItem('marrow', t.pos);
    sim.spawnItem('marrow', t.pos);
  }
}
