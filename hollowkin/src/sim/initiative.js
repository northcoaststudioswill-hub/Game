// Colony initiative: the chorus pushes its own story forward when nobody else does.
// Everything it decides is an ordinary designation or structure site, so it shows up in the
// colony view, is worked by the same jobs, and can be cancelled by the player like any other.
//
//   Before the Sleeper is found: the kin most drawn to the Signal urges a tunnel toward it,
//                                one segment at a time.
//   Once the Sleeper is listening (insight step 4): the chorus's shared belief decides.
//       mostly "a call"    → it seeds a Neural Spire beside the Sleeper (toward the Answer)
//       mostly "a warning" → it starts sealing the passage to the Sleeper (toward the Silence)
//       divided            → it waits, and says so in the chronicle.
// A cancelled initiative makes the colony hold back for longer before trying again.
import { arcOpen, spireNearSleeper, ANSWER_RANGE } from './ending.js';
import { remember } from './creature.js';
import { STRUCT_DEFS } from './structures.js';
import { dist3, dist2 } from '../core/util.js';
import { MAT } from '../config.js';

export const FIRST_DELAY = 360, NEXT_DELAY = 240, CANCEL_DELAY = 600, STALL = 90;

const state = (sim) => sim.flags.init || (sim.flags.init = { next: FIRST_DELAY, desId: null, siteId: null, cancelled: false, divided: false, tunnels: 0, seals: 0 });

export function chorusLean(sim) {
  const chorus = sim.creatures.filter((c) => c.alive && c.inChorus);
  if (!chorus.length) return { lean: 0, n: 0 };
  let call = 0, warn = 0;
  for (const c of chorus) { call += c.belief.call; warn += c.belief.warning; }
  return { lean: (call - warn) / chorus.length, n: chorus.length };
}

// called once per simulated second from Sim.slowUpdate
export function updateInitiative(sim) {
  const st = state(sim);
  // the way to water is gone (rubble, a seal, a collapse): this runs alongside whatever else the
  // chorus is doing, and ahead of it, because thirst kills a whole colony within minutes
  if (sim.time - (st.waterCheck ?? -1e9) > 15 && sim.creatures.some((c) => c.alive)) {
    st.waterCheck = sim.time;
    const open = st.waterDes && sim.designations.some((d) => d.id === st.waterDes && !d.done);
    if (!open) { const plan = waterCut(sim); if (plan) reopenWater(sim, st, plan); }
  }
  if (st.cancelled) { st.cancelled = false; st.next = Math.max(st.next, sim.time + CANCEL_DELAY); }
  // one initiative at a time: wait for the current one to be finished
  if (st.desId != null) {
    const d = sim.designations.find((x) => x.id === st.desId && !x.done);
    if (d) {
      // a stalled initiative (unreachable remainder, lumpy floor) is dropped and re-planned
      // from wherever the colony can reach now, which is usually further along
      if (st.rem == null || d.remaining < st.rem) { st.rem = d.remaining; st.progressAt = sim.time; }
      if (sim.time - st.progressAt < STALL) return;
      st.desId = null; sim.cancelDesignation(d.id); st.cancelled = false;
      // a few out-of-reach scraps left over is a finished job, not a dead end
      if (d.remaining <= Math.max(4, d.total * 0.2)) { st.stalls = 0; st.next = sim.time + 5; st.rem = null; return; }
      if (d.ramp) { (st.badGaps || (st.badGaps = [])).push(d.ramp); st.tryTunnel = true; }
      if (d.from) (st.badStarts || (st.badStarts = [])).push(d.from);
      st.stalls = (st.stalls || 0) + 1;
      // three dead ends in a row: the chorus rests before trying again
      st.next = sim.time + (st.stalls % 3 === 0 ? 600 : 5);
      if (st.stalls % 3 === 0) sim.chronicle('The chorus has worn itself out on dead ends. It rests, and listens, before trying again.', 'chorus');
    } else { st.desId = null; st.stalls = 0; st.next = Math.max(st.next, sim.time + 30); }
    st.rem = null;
  }
  if (st.siteId != null) {
    const s = sim.structures.find((x) => x.id === st.siteId);
    if (s && s.state !== 'mature') {
      const prog = Object.values(s.have).reduce((a, b) => a + b, 0) + (s.growth || 0) * 10;
      if (st.siteProg == null || prog > st.siteProg) { st.siteProg = prog; st.siteAt = sim.time; }
      // a site that has gone nowhere for ten minutes stays for the kin to finish, but no longer
      // holds back everything else the chorus means to do
      if (sim.time - (st.siteAt || sim.time) < 600) {
        // a site short of a material the stores don't hold would wait forever: go and dig some
        if (sim.time >= st.next) supply(sim, st, s);
        return;
      }
    }
    st.siteProg = null;
    st.siteId = null;
  }
  if (sim.time < st.next) return;
  // a struggling colony has other things on its mind
  const living = sim.creatures.filter((c) => c.alive);
  // a gnawer loose near home comes first (one boring through distant rock doesn't count)
  if (!living.length || sim.threats.some((t) => t.alive && !t.docile && dist3(t.pos, sim.heartmound) < 12 && sim.field.sample(t.pos.x, t.pos.y, t.pos.z) < 0.4)) { st.why = 'gnawer'; return; }
  // too many mouths for the Maws: grow another (hunger is exactly when this matters, so it comes first)
  const allMaws = sim.structures.filter((x) => x.type === 'maw'), maws = allMaws.length;
  if (sim.time > 600 && living.length >= 4 && allMaws.every((x) => x.state === 'mature') && maws < Math.ceil(living.length / 4) && sim.foodStock() < living.length * 2) return seedMaw(sim, st, living, maws);
  // stores running dry with Maws to fill: cut marrow (Maw fuel, and food in a pinch)
  if (maws && sim.foodStock() < living.length && (sim.heartmound.store.marrow || 0) < 4 && sim.time - (st.noVein_marrow ?? -1e9) > 600 && sim.time - (st.lastMine ?? -1e9) > 90) return mine(sim, st, 'marrow');
  const fed = living.reduce((a, c) => a + Math.min(c.needs.charge, c.needs.saturation), 0) / living.length;
  if (fed < 0.5 || sim.alert > sim.time) { st.why = fed < 0.5 ? 'hungry' : 'alert'; st.next = sim.time + 30; return; }
  st.why = null;
  // a shrinking colony with no brood grows one before anything else
  if (living.length < 6 && living.length >= 2 && !sim.structures.some((x) => x.type === 'brood')) return seedBrood(sim, st, living);
  // a settled, well-fed colony grows one too: room to grow, food to spare, and twenty minutes of calm
  if (sim.time > 1200 && living.length >= 2 && living.length < sim.popCap && sim.foodStock() >= living.length * 2 && !sim.structures.some((x) => x.type === 'brood')) return seedBrood(sim, st, living, true);
  // a full colony with lumen to spare feeds it to the Heartmound, which swells to hold more kin
  if (living.length >= sim.popCap && (sim.flags.swell || 0) < 3 && (sim.heartmound.store.lumen || 0) >= SWELL_COST && sim.foodStock() >= living.length * 2) return swell(sim, st, living);
  // stone to spare and fresh, unpropped excavations: grow a buttress where the next tremor would land
  // (only from a surplus: grit for the next Maw or brood comes first, and a hungry colony has other work)
  if (sim.time > 900 && (sim.heartmound.store.grit || 0) >= 25 && sim.foodStock() >= living.length * 2) { const spot = buttressSpot(sim); if (spot) return seedButtress(sim, st, spot); }
  // after the ending the story is told: the colony only looks after itself
  if (sim.flags.ending) { st.next = sim.time + 60; return; }
  if (!standConnected(sim)) {
    // after a ramp has failed, try digging along the Signal's bearing before another ramp
    const gap = st.tryTunnel ? null : closestGap(sim, st.badGaps || []);
    st.tryTunnel = false;
    if (gap) return bridge(sim, st, gap);
    return tunnelTowardSignal(sim, st);
  }
  if (arcOpen(sim)) return decide(sim, st);
}

// What the open site still lacks that the Heartmound can't provide: dig for the first such material.
function supply(sim, st, s) {
  const cost = STRUCT_DEFS[s.type].cost;
  for (const type in cost) {
    const short = cost[type] - (s.have[type] || 0);
    if (short <= 0 || (sim.heartmound.store[type] || 0) >= short) continue;
    if (type === 'grit') return quarry(sim, st);
    if (MINE[type] != null) return mine(sim, st, type);
  }
  st.next = sim.time + 30;
}

const MINE = { lumen: MAT.LUMEN, marrow: MAT.MARROW, fungus: MAT.FUNGUS };

// Dig out the nearest reachable vein of a material (nearest by walking, so it is really reachable).
function mine(sim, st, type) {
  const mat = MINE[type], f = sim.field;
  let spot = null;
  sim.nav.search(sim.heartmound, (id, p) => {
    for (let a = 0; a < 8 && !spot; a++) for (const h of [0.5, 1.2, 1.9]) {
      const q = { x: p.x + Math.cos(a * Math.PI / 4) * 1.1, y: p.y + h, z: p.z + Math.sin(a * Math.PI / 4) * 1.1 };
      // cut into the wall beside the footing, never below it (mining downward digs pits that trap kin)
      if (f.sample(q.x, q.y, q.z) > 0 && f.materialAt(q.x, q.y, q.z) === mat) { spot = { x: q.x, y: p.y + 1.2, z: q.z }; break; }
    }
    return !!spot;
  }, 20000);
  if (!spot) {
    if (!st['toldNoVein_' + type]) sim.chronicle(`The chorus needs ${type === 'lumen' ? 'lumen crystal' : type} and knows of no vein it can reach.`, 'growth');
    st['noVein_' + type] = st['toldNoVein_' + type] = sim.time;
    st.next = sim.time + 120; return;
  }
  const d = sim.designate('dig', spot, null, 1.2, 3, true);
  if (!d) { st.next = sim.time + 60; return; }
  d.initiative = true; st.desId = d.id; st.rem = null; st.next = sim.time + 30; st.lastMine = sim.time;
  if (!st['mined_' + type]) { st['mined_' + type] = true; sim.chronicle(`The chorus went looking for ${type === 'lumen' ? 'lumen crystal' : type} and began to cut it from the vein.`, 'growth', [], spot); }
  sim.events.emit('initiative', { kind: 'mine', d });
}

function placeNearHome(sim, type) {
  const hm = sim.heartmound;
  let spot = null;
  sim.nav.search(hm, (id, p) => { const d = dist3(p, hm); if (d > 3.5 && d < 12 && sim.canPlace(type, p).ok) { spot = p; return true; } return false; }, 5000);
  return spot;
}

// Another Digesting Maw beside the Heartmound when the colony outgrows its food.
function seedMaw(sim, st, living, maws) {
  const spot = placeNearHome(sim, 'maw');
  if (!spot) { st.next = sim.time + 120; return; }
  const r = sim.placeStructure('maw', spot);
  if (!r.ok) { st.next = sim.time + 120; return; }
  r.s.initiative = true; st.siteId = r.s.id; st.next = sim.time + 20;
  sim.chronicle(maws ? `${living.length} mouths and ${maws === 1 ? 'one Maw' : maws + ' Maws'}: the chorus began growing another.` : 'The chorus began growing a Digesting Maw beside the Heartmound.', 'growth', [], spot);
  sim.events.emit('initiative', { kind: 'maw', s: r.s });
}

// The newest wide excavations are where tremors strike: find one no buttress (grown or growing) covers yet.
function buttressSpot(sim) {
  const all = sim.structures.filter((s) => s.type === 'buttress');
  if (all.length >= 8 || all.some((s) => s.state === 'site')) return null;
  const guard = STRUCT_DEFS.buttress.guard;
  const digs = sim.recentDigs.slice(-60).filter((q) => !all.some((s) => dist3(s, q) < guard));
  if (digs.length < 6) return null;
  // the excavation with the most unpropped digs around it
  let best = null, bn = 0;
  for (const q of digs) { const n = digs.reduce((a, o) => a + (dist3(o, q) < guard ? 1 : 0), 0); if (n > bn) { bn = n; best = q; } }
  if (!best || bn < 4) return null;
  let spot = null;
  sim.nav.search(best, (id, p) => { if (dist3(p, best) > 4) return false; if (sim.canPlace('buttress', p).ok) { spot = p; return true; } return false; }, 1500);
  return spot;
}
function seedButtress(sim, st, spot) {
  const r = sim.placeStructure('buttress', spot);
  if (!r.ok) { st.next = sim.time + 60; return; }
  r.s.initiative = true; st.siteId = r.s.id; st.next = sim.time + 20;
  if (!sim.flags.toldButtress) { sim.flags.toldButtress = true; sim.chronicle('The chorus remembered the tremors. It began to grow a resin buttress under the newest roof.', 'growth', [], spot); }
  sim.events.emit('initiative', { kind: 'buttress', s: r.s });
}

// No seep can be walked to from the Heartmound: the nearest one, and the footing on the home side
// closest to it (where a passage should start). Null while some seep is still reachable.
function waterCut(sim) {
  const nav = sim.nav, hm = sim.heartmound;
  const t = nav.nearest(hm.x, hm.y + 0.3, hm.z, 3);
  if (t < 0 || !sim.pools.length) return null;
  for (const p of sim.pools) { const e = nav.nearest(p.edge.x, p.edge.y, p.edge.z, 1); if (e >= 0 && nav.pathBetween(t, e, 12000)) return null; }
  const pool = sim.pools.reduce((a, p) => (dist3(p.edge, hm) < dist3(a.edge, hm) ? p : a));
  let from = null, bd = 1e9;
  nav.search(hm, (id, q) => { const d = dist3(q, pool.edge); if (d < bd) { bd = d; from = q; } return false; }, 6000);
  if (!from || bd > 30) return null;
  return { pool, from };
}
function reopenWater(sim, st, { pool, from }) {
  const a = { x: from.x, y: from.y + 1.1, z: from.z }, b = { x: pool.edge.x, y: pool.edge.y + 1.0, z: pool.edge.z };
  const d = sim.designate('dig', a, b, 1.25, 5, true);
  if (!d) return;
  d.initiative = true; st.waterDes = d.id;
  sim.chronicle('The way to the seep was closed. The chorus felt the thirst coming and began to cut a new passage to the water.', 'hardship', [], b);
  sim.events.emit('initiative', { kind: 'water', d });
}

const SWELL_COST = 30;
function swell(sim, st, living) {
  const hm = sim.heartmound;
  hm.store.lumen -= SWELL_COST;
  sim.flags.swell = (sim.flags.swell || 0) + 1;
  st.next = sim.time + 120;
  const lines = [
    `The colony poured ${SWELL_COST} lumen into the Heartmound. It swelled, and the hollow felt big enough for ${sim.popCap}.`,
    `The Heartmound drank the stored lumen and grew again. There is room now for ${sim.popCap}.`,
    `A third swelling. The Heartmound fills the hollow like a held breath; ${sim.popCap} kin can call it home.`,
  ];
  sim.chronicle(lines[Math.min(lines.length, sim.flags.swell) - 1], 'growth', [], hm);
  for (const c of living) remember(sim, c, 'The Heartmound grew. We made room for the ones not yet born.', 'growth', 0.8);
  sim.events.emit('initiative', { kind: 'swell', s: hm });
  sim.events.emit('swell', hm);
  sim.events.emit('shake', { x: hm.x, y: hm.y, z: hm.z, power: 0.35 });
}

// Grow a Brood Membrane beside the Heartmound, so the colony can bear new kin.
function seedBrood(sim, st, living, thriving = false) {
  const spot = placeNearHome(sim, 'brood');
  if (!spot) { st.next = sim.time + 120; return; }
  const r = sim.placeStructure('brood', spot);
  if (!r.ok) { st.next = sim.time + 120; return; }
  r.s.initiative = true; st.siteId = r.s.id; st.next = sim.time + 20;
  const c = living.reduce((a, b) => (b.belief.self > a.belief.self ? a : b));
  if (thriving) {
    sim.chronicle(`The stores are full and the hollow is quiet. ${c.name} began a Brood Membrane beside the Heartmound.`, 'growth', [c.id], spot);
    remember(sim, c, 'We have enough, for once. Enough to make room for someone new.', 'growth', 1.5);
  } else {
    sim.chronicle(`There are only ${living.length} of us now. ${c.name} began a Brood Membrane beside the Heartmound.`, 'growth', [c.id], spot);
    remember(sim, c, 'We are fewer every season. Someone has to begin again.', 'growth', 1.5);
  }
  sim.events.emit('initiative', { kind: 'brood', c, s: r.s });
}

// Grit comes only from digging: open a small chamber off the Heartmound's hollow to quarry it.
function quarry(sim, st) {
  const hm = sim.heartmound;
  const spots = [];
  sim.nav.search(hm, (id, p) => { const d = dist3(p, hm); if (d > 4 && d < 10) spots.push(p); return spots.length > 60; }, 3000);
  for (let k = 0; k < 8 && spots.length; k++) {
    const p = spots[Math.floor(sim.rng.next() * spots.length)];
    const dx = p.x - hm.x, dz = p.z - hm.z, l = Math.hypot(dx, dz) || 1;
    // centred well above the floor so the bowl's bottom stays level with it: a quarry, not a pit
    const ctr = { x: p.x + dx / l * 1.6, y: p.y + 1.5, z: p.z + dz / l * 1.6 };
    const d = sim.designate('dig', ctr, null, 1.6, 3, true);
    if (!d || d.remaining < 25) { if (d) sim.cancelDesignation(d.id); continue; }
    d.initiative = true; st.desId = d.id; st.rem = null; st.next = sim.time + 30;
    if (!st.quarried) { st.quarried = true; sim.chronicle('The chorus opened a quarry beside the Heartmound. Its secretion glands were running dry of grit.', 'growth', [], ctr); }
    sim.events.emit('initiative', { kind: 'quarry', d });
    return;
  }
  st.next = sim.time + 60;
}

// Is the Sleeper's standing ground walkable from the Heartmound? (fresh labels: this runs rarely)
function standConnected(sim) {
  const nav = sim.nav, hm = sim.heartmound, sp = sim.signalStand;
  const s = nav.nearest(hm.x, hm.y + 0.3, hm.z, 3), t = nav.nearest(sp.x, sp.y + 0.3, sp.z, 3);
  if (s < 0 || t < 0) return false;
  if (nav.compVersion !== nav.version) nav.labelComponents();
  return nav.connectivity(s, t) === 2;
}

// The closest pair of footings (≤ 6 m apart) between home ground and the Sleeper's ground.
function closestGap(sim, bad) {
  const nav = sim.nav, hm = sim.heartmound, sp = sim.signalStand;
  const s = nav.nearest(hm.x, hm.y + 0.3, hm.z, 3), t = nav.nearest(sp.x, sp.y + 0.3, sp.z, 3);
  if (s < 0 || t < 0) return null;
  const home = nav.comp[s], deep = nav.comp[t];
  let best = null, bd = 6;
  for (let i = 0; i < nav.h.length; i++) {
    if (nav.comp[i] !== deep || Number.isNaN(nav.h[i])) continue;
    const [x, y, z] = nav.xyz(i), hi = nav.h[i];
    for (let dz = -5; dz <= 5; dz++) for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const X = x + dx, Y = y + dy, Z = z + dz;
      if (X < 0 || Y < 0 || Z < 0 || X >= nav.W || Y >= nav.H || Z >= nav.D) continue;
      const j = nav.id(X, Y, Z);
      if (nav.comp[j] !== home || Number.isNaN(nav.h[j])) continue;
      const d = Math.hypot(dx, nav.h[j] - hi, dz);
      if (d >= bd) continue;
      const pd = nav.pos(i);
      if (bad.some((b) => dist3(b, pd) < 2.5)) continue; // a ramp here already failed
      bd = d; best = { home: nav.pos(j), deep: pd };
    }
  }
  return best;
}

// Cut a walkable ramp across a short gap: start far enough back on the higher side that the slope
// stays climbable for six limbs (≤ ~0.7).
function bridge(sim, st, gap) {
  const hi = gap.home.y >= gap.deep.y ? gap.home : gap.deep, lo = hi === gap.home ? gap.deep : gap.home;
  const h = Math.hypot(hi.x - lo.x, hi.z - lo.z) || 1, dh = hi.y - lo.y;
  const ux = (hi.x - lo.x) / h, uz = (hi.z - lo.z) / h;
  const back = Math.max(0, dh / 0.7 - h);
  const a = { x: hi.x + ux * back, y: hi.y + 1.0, z: hi.z + uz * back };
  const b = { x: lo.x - ux * 0.5, y: lo.y + 1.0, z: lo.z - uz * 0.5 };
  const d = sim.designate('dig', a, b, 1.2, 4, true);
  if (!d) { st.next = sim.time + 60; return; }
  const c = leader(sim, 'call');
  d.initiative = true; d.ramp = { x: gap.deep.x, y: gap.deep.y, z: gap.deep.z }; st.desId = d.id; st.rem = null; st.next = sim.time + 30;
  sim.chronicle(sim.flags.sleeper
    ? `${c ? c.name : 'The chorus'} marked a ramp down into the Sleeper's chamber, so that every kin could walk to it.`
    : `${c ? c.name : 'The chorus'} marked a ramp toward the Signal across a broken ledge.`, 'signal', c ? [c.id] : [], b);
  sim.events.emit('initiative', { kind: 'ramp', c, d });
}

function leader(sim, key) {
  let best = null, bv = -1e9;
  for (const c of sim.creatures) if (c.alive && c.inChorus && !c.controlled && c.belief[key] > bv) { bv = c.belief[key]; best = c; }
  return best;
}

function tunnelTowardSignal(sim, st) {
  const c = leader(sim, 'call');
  // curiosity outweighs mild unease; only a chorus clearly afraid of the Signal stops looking for it
  if (!c || c.belief.warning - c.belief.call > 0.25) { st.why = c ? 'afraid' : 'no chorus'; st.next = sim.time + 60; return; }
  const sig = sim.flags.sleeper ? sim.signalStand : sim.layout.signal;
  // reachable footings closest to where we're heading; a ledge that already led nowhere is skipped
  const bad = st.badStarts || [], cands = [];
  sim.nav.search(sim.heartmound, (id, p) => { if (!bad.some((q) => dist3(q, p) < 3)) cands.push(p); return false; }, 20000);
  cands.sort((p, q) => dist3(p, sig) - dist3(q, sig));
  for (let i = 0, tried = []; i < cands.length && tried.length < 4; i++) {
    const p = cands[i];
    if (tried.some((q) => dist3(q, p) < 3)) continue;
    tried.push(p);
    const d = tunnelFrom(sim, p, sig);
    if (!d) continue;
    // a line that is nearly all open air crosses a drop: kin can't reach the rest from here
    if (d.remaining < 12) { sim.cancelDesignation(d.id); bad.push(p); st.badStarts = bad; continue; }
    d.from = { x: p.x, y: p.y, z: p.z };
    d.initiative = true; st.desId = d.id; st.rem = null; st.tunnels++; st.next = sim.time + NEXT_DELAY;
    const b = d.b || d.a;
    sim.chronicle(st.tunnels === 1
      ? `${c.name} could not stop listening. It urged the chorus to dig toward the Signal, and the chorus agreed.`
      : `${c.name} urged the chorus deeper along the Signal's bearing.`, 'signal', [c.id], b);
    remember(sim, c, 'I asked the others to dig toward the Signal with me. They said yes.', 'signal', 1.2);
    sim.events.emit('initiative', { kind: 'tunnel', c, d });
    return;
  }
  // every approach led nowhere: forget them and listen for a while
  st.badStarts = []; st.next = sim.time + 120;
}

function tunnelFrom(sim, start, sig) {
  const h = dist2(start, sig);
  let a, b;
  if (h < 5) {
    // right above or below it, but the stone is in the way: bore straight at it until it shows
    const l3 = dist3(start, sig);
    if (l3 < 4.5) return null;
    const k = (l3 - 3.2) / l3;
    a = { x: start.x, y: start.y + 1.15, z: start.z };
    b = { x: start.x + (sig.x - start.x) * k, y: start.y + 1.15 + (sig.y - start.y - 1.15) * k, z: start.z + (sig.z - start.z) * k };
  } else {
    const len = Math.min(8, h - 3.5);
    const dx = (sig.x - start.x) / h, dz = (sig.z - start.z) / h;
    // follow the Signal down or up, but never steeper than a walkable ramp
    const slope = Math.max(-0.45, Math.min(0.45, (sig.y - start.y) / h));
    // the bore's floor runs at the walking floor (centre 1.15 up, radius 1.2), not a trench below it
    a = { x: start.x + dx * 0.6, y: start.y + 1.15, z: start.z + dz * 0.6 };
    b = { x: start.x + dx * len, y: start.y + 1.15 + slope * len, z: start.z + dz * len };
  }
  return sim.designate('dig', a, b, 1.2, 2, true);
}

function decide(sim, st) {
  const { lean } = chorusLean(sim);
  if (Math.abs(lean) < 0.12) {
    if (!st.divided) { st.divided = true; sim.chronicle('The chorus is divided about the Sleeper: some hear a call, some a warning. Nobody acts.', 'chorus'); }
    st.next = sim.time + 90; return;
  }
  st.divided = false;
  // once committed, only a clear change of heart switches course
  let way = lean > 0 ? 'answer' : 'silence';
  if (st.way && st.way !== way && Math.abs(lean) < 0.35) way = st.way;
  if (st.way && st.way !== way) sim.chronicle(way === 'answer' ? 'The chorus changed its mind: it will answer the Sleeper after all.' : 'The chorus changed its mind: the Sleeper must be sealed away.', 'chorus');
  st.way = way;
  return way === 'answer' ? seedSpire(sim, st) : sealSleeper(sim, st);
}

function seedSpire(sim, st) {
  if (spireNearSleeper(sim)) { st.next = sim.time + NEXT_DELAY; return; }
  // a spire already growing there counts too
  if (sim.structures.some((s) => s.type === 'spire' && s.state !== 'mature' && dist3(s, sim.signalStand) < ANSWER_RANGE)) { st.next = sim.time + 60; return; }
  const c = leader(sim, 'call');
  let spot = null;
  sim.nav.search(sim.signalStand, (id, p) => {
    const d = dist3(p, sim.signalStand);
    if (d < 2.5 || d > ANSWER_RANGE - 3) return false;
    if (sim.canPlace('spire', p).ok) { spot = p; return true; }
    return false;
  }, 4000);
  if (!spot) { st.next = sim.time + 120; return; }
  const r = sim.placeStructure('spire', spot);
  if (!r.ok) { st.next = sim.time + 120; return; }
  r.s.initiative = true; st.siteId = r.s.id; st.next = sim.time + NEXT_DELAY;
  sim.chronicle(`${c ? c.name : 'The chorus'} began a Neural Spire beside the Sleeper, so that every voice could carry to it.`, 'mystery', c ? [c.id] : [], spot);
  if (c) remember(sim, c, 'If we grow a spire beside it, the Sleeper will hear all of us at once.', 'mystery', 1.5);
  sim.events.emit('initiative', { kind: 'spire', c, s: r.s });
}

function sealSleeper(sim, st) {
  if ((sim.heartmound.store.grit || 0) < 3) return quarry(sim, st);
  const path = sim.nav.findPath(sim.heartmound, sim.signalStand);
  if (!path || path.length < 4) { st.next = sim.time + NEXT_DELAY; return; } // already cut off
  // seal a narrow point some way back from the Sleeper along the way there
  let acc = 0, pick = path[path.length - 1];
  for (let i = path.length - 1; i > 0; i--) {
    acc += dist3(path[i], path[i - 1]);
    pick = path[i - 1];
    if (acc > 7 && dist3(pick, sim.heartmound) > 6) break;
  }
  if (dist3(pick, sim.heartmound) < 6) { st.next = sim.time + NEXT_DELAY; return; }
  const c = leader(sim, 'warning');
  const d = sim.designate('fill', { x: pick.x, y: pick.y + 1.0, z: pick.z }, null, 1.7, 4, true);
  if (!d) { st.next = sim.time + 60; return; }
  d.initiative = true; st.desId = d.id; st.rem = null; st.seals++; st.next = sim.time + 60;
  sim.chronicle(st.seals === 1
    ? `${c ? c.name : 'The chorus'} could not bear the Sleeper's listening. The chorus began to seal the way to it.`
    : 'The chorus sealed another passage toward the Sleeper.', 'mystery', c ? [c.id] : [], pick);
  if (c) remember(sim, c, 'It is listening to us. We must close the stone over it.', 'mystery', 1.5);
  sim.events.emit('initiative', { kind: 'seal', c, d });
}
