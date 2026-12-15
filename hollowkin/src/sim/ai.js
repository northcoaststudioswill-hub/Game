// Utility AI + generator-based task execution.
// Every few seconds a creature scores all options (needs, work, social, curiosity, threats)
// against its own state, traits, skills, relationships and chorus membership. The winner becomes
// a task: a generator that physically walks, digs, carries, grows and communes in the world.
// Tasks release their reservations in `finally`, so interruption is always clean.
import { stepBody, faceToward, moveSpeed, efficiency, gainXp, capacity, remember, relation, maturity } from './creature.js';
import { findWorkSpot, nextPointInReach, pointPending, refreshDesignation, shapeCenter } from './jobs.js';
import { STRUCT_DEFS, missingMaterial, materialsComplete } from './structures.js';
import { resonanceCompat } from './genome.js';
import { learn, beliefOf } from './collective.js';
import { dist3, dist2 } from '../core/util.js';
import { RES, MAT } from '../config.js';
import { callOpen, GATHER_RANGE } from './ending.js';

const EDIBLE = { nectar: 0.55, fungus: 0.3, marrow: 0.18 };

// ---------------------------------------------------------------- movement
function* goTo(sim, c, target, arrive = 0.8, label) {
  let path = sim.nav.findPath(c.pos, target);
  if (!path) { c.stuck++; return false; }
  let i = 0, stuckT = 0, repaths = 0, lastD = 1e9, climbT = 0, climbStuck = 0, lastCD = 1e9, elapsed = 0;
  let bestProg = -1e9, noProg = 0; // progress along the path over a window, which jitter can't fake
  const budget = () => 8 + path.length * 1.2;
  if (label) c.taskLabel = label;
  while (true) {
    const dt = sim.dt;
    elapsed += dt;
    if (elapsed > budget()) { c.stuck++; return false; }
    const last = path.length - 1;
    while (i < last && dist2(c.pos, path[i]) < 0.6 && Math.abs(c.pos.y - path[i].y) < 1.3) i++;
    // lookahead: aim between this waypoint and the next for smoother curves
    let tx = path[i].x, tz = path[i].z;
    if (i < last) { tx = tx * 0.65 + path[i + 1].x * 0.35; tz = tz * 0.65 + path[i + 1].z * 0.35; }
    const dTarget = Math.hypot(c.pos.x - target.x, (c.pos.y - target.y) * 0.6, c.pos.z - target.z);
    if (dTarget < arrive || (i === last && dist2(c.pos, path[last]) < 0.8)) {
      c.vel.x *= 0.5; c.vel.z *= 0.5;
      return true;
    }
    if (i === last && dist2(path[last], target) < 1.6) { tx = target.x; tz = target.z; }
    c.activity = c.carrying.length ? 'carry' : 'walk';
    const sp = moveSpeed(c) * (c.urgent ? 1.35 : 1);
    const wp = path[i];
    if (climbT > 0 || (stuckT > 0.35 && wp.y - c.pos.y > 0.35)) {
      // scramble: the nav graph validated this ledge, so climb it directly with all six limbs
      climbT = climbT > 0 ? climbT - dt : 1.4;
      c.activity = 'climb';
      const dx = wp.x - c.pos.x, dy = wp.y - c.pos.y, dz = wp.z - c.pos.z, l = Math.hypot(dx, dy, dz);
      if (l > 0.05) {
        const st = Math.min(l, sp * 0.55 * dt);
        c.pos.x += dx / l * st; c.pos.y += dy / l * st; c.pos.z += dz / l * st;
        faceToward(c, wp.x, wp.z, dt, 5);
        c.vel.x = dx / l * sp * 0.4; c.vel.z = dz / l * sp * 0.4;
      }
      if (l < 0.3 && i < last) { i++; lastCD = 1e9; }
      else if (l > lastCD - 0.01) climbStuck += dt; else climbStuck = 0;
      lastCD = l;
      stuckT = 0;
      if (climbStuck > 1.5) { // cannot scramble here either: re-plan
        climbT = 0; climbStuck = 0; lastCD = 1e9;
        if (++repaths > 3) { c.stuck++; return false; }
        path = sim.nav.findPath(c.pos, target); i = 0; elapsed = 0;
        if (!path) { c.stuck++; return false; }
      }
      yield;
      continue;
    }
    stepBody(sim, c, tx - c.pos.x, tz - c.pos.z, sp, dt, 0.26);
    const d = Math.hypot(c.pos.x - tx, c.pos.z - tz);
    if (d > lastD - 0.02 * dt * 30) stuckT += dt; else stuckT = Math.max(0, stuckT - dt);
    lastD = d;
    const prog = i * 4 - dist2(c.pos, path[i]);
    if (prog > bestProg + 0.25) { bestProg = prog; noProg = 0; } else noProg += dt;
    if (noProg > 3 && !(i === last && dist2(c.pos, path[last]) < 1.4)) {
      // pacing on the spot (a lip, a crowd, a rut the steering can't leave): scramble to the waypoint
      noProg = 0; bestProg = prog; climbT = 1.4; stuckT = 0;
      yield; continue;
    }
    if (stuckT > 1.2 && i === last && dist2(c.pos, path[last]) < 1.4) return true; // close enough: wall or crowd in the way
    if (stuckT > 2.2) {
      stuckT = 0; lastD = 1e9;
      if (++repaths > 3) { c.stuck++; return false; }
      path = sim.nav.findPath(c.pos, target);
      if (!path) { c.stuck++; return false; }
      i = 0; elapsed = 0;
    }
    yield;
  }
}

function* act(sim, c, activity, seconds, point, onTick) {
  let t = 0;
  c.activity = activity; c.actPoint = point || null;
  while (t < seconds) {
    const dt = sim.dt; t += dt;
    c.activity = activity;
    if (point) faceToward(c, point.x, point.z, dt);
    stepBody(sim, c, 0, 0, 0, dt);
    if (onTick && onTick(dt, t) === false) break;
    yield;
  }
  c.actPoint = null;
}

function* wait(sim, c, seconds) { yield* act(sim, c, 'idle', seconds); }

// ---------------------------------------------------------------- tasks
function* eatTask(sim, c, src) {
  try {
    c.urgent = c.needs.charge < 0.2;
    const ok = yield* goTo(sim, c, src.pos, src.reach || 1.6, 'Seeking charge');
    if (!ok) return;
    const avail = src.take();
    if (!avail) { remember(sim, c, 'I went to feed and found nothing.', 'need', 0.6); return; }
    yield* act(sim, c, 'feed', 2.6, src.pos, (dt) => { c.needs.charge = Math.min(1, c.needs.charge + dt * avail / 2.6); });
    if (avail >= 0.5 && !c._firstNectar) { c._firstNectar = true; remember(sim, c, 'Nectar. The body sang for a long while afterward.', 'need', 1.2); }
  } finally { c.urgent = false; }
}

function* drinkTask(sim, c, pool) {
  const ok = yield* goTo(sim, c, pool.edge, 1.2, 'Seeking a seep');
  if (!ok) { c.blacklist['pool' + pool._i] = sim.time + 40; return; } // try another seep next time
  yield* act(sim, c, 'drink', 4.5, pool.center, (dt) => { c.needs.saturation = Math.min(1, c.needs.saturation + dt * 0.22); return c.needs.saturation < 0.99; });
}

function* mendTask(sim, c, cocoon) {
  if (cocoon) {
    cocoon.occupant = c.id;
    try {
      const ok = yield* goTo(sim, c, cocoon, 1.2, 'Going to a mending cocoon');
      if (!ok) return;
      sim.events.emit('cocoonEnter', { c, s: cocoon });
      yield* act(sim, c, 'regen', 45, cocoon, (dt) => {
        c.needs.integrity = Math.min(1, c.needs.integrity + dt * 0.035 * (0.4 + cocoon.vitality * 0.6));
        if (c.injuries.length && c.needs.integrity > 0.8) { c.injuries = c.injuries.filter((j) => j.severity > 0.9); }
        return c.needs.integrity < 0.97;
      });
      if (c.needs.integrity > 0.95) remember(sim, c, 'The cocoon closed over me. I came out whole.', 'need', 0.8);
    } finally { if (cocoon.occupant === c.id) cocoon.occupant = null; }
  } else {
    c.taskLabel = 'Regenerating';
    yield* act(sim, c, 'regen', 14, null, (dt) => { c.needs.integrity = Math.min(1, c.needs.integrity + dt * 0.008); });
  }
}

function* communeTask(sim, c, partner) {
  c.taskLabel = partner.name ? `Communing with ${partner.name}` : 'Resting in the chorus';
  const ppos = partner.pos || partner;
  const ok = yield* goTo(sim, c, ppos, 1.9, c.taskLabel);
  if (!ok) return;
  c.focusId = partner.id ?? null;
  const compat = partner.genome ? resonanceCompat(c.genome, partner.genome) : 0.5;
  try {
    yield* act(sim, c, 'commune', 5.5, ppos, (dt) => {
      const boost = (partner.traits?.includes('resonant') ? 1.5 : 1);
      c.needs.coherence = Math.min(1, c.needs.coherence + dt * 0.07 * boost * (0.6 + compat * 0.4 + 0.4));
      if (partner.genome) {
        partner.needs.coherence = Math.min(1, partner.needs.coherence + dt * 0.03 * (c.traits.includes('resonant') ? 1.5 : 1));
        partner.lookPoint = c.pos; partner.emote = 'commune'; partner.emoteT = 0.5;
        const r = relation(c, partner.id), r2 = relation(partner, c.id);
        r.res = Math.max(-1, Math.min(1, r.res + dt * 0.02 * compat)); r2.res = Math.max(-1, Math.min(1, r2.res + dt * 0.02 * compat));
        if (compat < -0.3) c.needs.coherence = Math.max(0, c.needs.coherence - dt * 0.05); // dissonant contact disturbs
      }
      return true;
    });
    c.stats.communed++;
    if (partner.genome) {
      const r = relation(c, partner.id);
      if (compat > 0.5 && !r.noted && r.res > 0.4) { r.noted = true; remember(sim, c, `${partner.name}'s pattern settles mine. I keep returning to it.`, 'bond', 1.6); sim.chronicle(`${c.name} and ${partner.name} have become resonant: their neural patterns stabilise one another.`, 'bond', [c.id, partner.id]); }
      if (compat < -0.4 && !r.notedBad) { r.notedBad = true; remember(sim, c, `Touching ${partner.name}'s mind brings back things I do not want.`, 'bond', 1.4); }
    }
  } finally { c.focusId = null; }
}

function* digTask(sim, c, d) {
  let worked = 0;
  try {
    for (let attempt = 0; attempt < 6 && worked < 70; attempt++) {
      refreshDesignation(d, sim.field);
      if (d.done) return;
      const spot = findWorkSpot(sim, c, d);
      if (!spot) { c.blacklist[`des${d.id}`] = sim.time + 12; return; }
      d.reserved.set(c.id, spot.point);
      const end = spot.path[spot.path.length - 1];
      const ok = yield* goTo(sim, c, end, 0.5, d.owner ? 'Digging its own way' : 'Excavating');
      if (!ok) { d.reserved.delete(c.id); continue; }
      let p = spot.point;
      while (p && worked < 70) {
        d.reserved.set(c.id, p);
        c.activity = 'dig'; c.actPoint = p;
        faceToward(c, p.x, p.z, sim.dt, 4);
        stepBody(sim, c, 0, 0, 0, sim.dt);
        sim.dig(c, p, 1.0, sim.dt * 2.6 * efficiency(c, 'dig') * syncBonus(sim, c));
        worked += sim.dt;
        if (sim.field.sample(p.x, p.y, p.z) <= 0) p = nextPointInReach(sim, c, d);
        yield;
      }
      c.actPoint = null;
    }
  } finally { d.reserved.delete(c.id); c.actPoint = null; }
}

function* fillTask(sim, c, d) {
  try {
    if (!c.carrying.some((t) => t === 'grit')) {
      const hm = sim.heartmound;
      if (!(hm.store.grit > 0)) return;
      const ok = yield* goTo(sim, c, hm, 2.0, 'Fetching grit to seal');
      if (!ok) return;
      const n = Math.min(capacity(c), hm.store.grit || 0);
      if (!n) return;
      hm.store.grit -= n; for (let i = 0; i < n; i++) c.carrying.push('grit');
      yield* act(sim, c, 'gather', 0.8, hm);
    }
    for (let attempt = 0; attempt < 4 && c.carrying.includes('grit'); attempt++) {
      refreshDesignation(d, sim.field);
      if (d.done) return;
      const spot = findWorkSpot(sim, c, d, 2.3);
      if (!spot) { c.blacklist[`des${d.id}`] = sim.time + 12; return; }
      d.reserved.set(c.id, spot.point);
      const ok = yield* goTo(sim, c, spot.path[spot.path.length - 1], 0.5, 'Sealing a passage');
      if (!ok) continue;
      let p = spot.point;
      while (p && c.carrying.includes('grit')) {
        c.activity = 'build'; c.actPoint = p;
        faceToward(c, p.x, p.z, sim.dt, 4);
        stepBody(sim, c, 0, 0, 0, sim.dt);
        sim.secrete(c, p, 0.9, sim.dt * 2.2 * efficiency(c, 'weave'));
        if (sim.field.sample(p.x, p.y, p.z) > 0.2) p = nextPointInReach(sim, c, d, 2.3);
        yield;
      }
    }
  } finally { d.reserved.delete(c.id); c.actPoint = null; }
}

function* haulTask(sim, c, item) {
  item.reservedBy = c.id;
  const extra = [];
  try {
    // spoil lying in a hollow with no walk home is a trap, not a chore: a kin that drops in for it
    // can't carry it (or itself) back out
    const nav = sim.nav, from = nav.nearest(item.x, item.y + 0.3, item.z, 2), home = nav.nearest(sim.heartmound.x, sim.heartmound.y + 0.3, sim.heartmound.z, 3);
    if (from >= 0 && home >= 0 && nav.connectivity(from, home) !== 0 && !nav.pathBetween(from, home, 6000)) { item.shunUntil = sim.time + 300; return; }
    if (from >= 0 && home >= 0 && nav.connectivity(from, home) === 0) { item.shunUntil = sim.time + 300; return; }
    const ok = yield* goTo(sim, c, item, 1.0, `Collecting ${RES[item.type].name.toLowerCase()}`);
    // an item one kin couldn't reach, the rest of the colony leaves alone for a while (spoil dug out
    // beyond a drop can number in the dozens, and failing at each in turn starves the haulers)
    if (!ok && sim.items.includes(item)) item.shunUntil = sim.time + 240;
    if (!ok || !sim.items.includes(item)) return;
    yield* act(sim, c, 'gather', 0.7, item);
    sim.pickUp(c, item);
    // fill the sac with nearby loose items going the same way
    const cap = capacity(c);
    for (const it of sim.items) {
      if (c.carrying.length >= cap) break;
      if (it.reservedBy && it.reservedBy !== c.id) continue;
      if (dist3(it, c.pos) < 2.6) { it.reservedBy = c.id; extra.push(it); }
    }
    for (const it of extra) {
      if (!sim.items.includes(it)) continue;
      const ok2 = yield* goTo(sim, c, it, 1.0);
      if (!ok2) break;
      yield* act(sim, c, 'gather', 0.5, it);
      sim.pickUp(c, it);
    }
    yield* deliverCarried(sim, c);
  } finally {
    if (item.reservedBy === c.id) item.reservedBy = null;
    for (const it of extra) if (it.reservedBy === c.id) it.reservedBy = null;
    if (c.carrying.length) sim.dropAll(c);
  }
}

// Deliver whatever the creature carries to the most useful destination(s).
function* deliverCarried(sim, c) {
  let guard = 0;
  while (c.carrying.length && guard++ < 4) {
    const type = c.carrying[0];
    const dest = sim.bestDestination(type, c);
    const ok = yield* goTo(sim, c, dest, (STRUCT_DEFS[dest.type]?.radius || 1) + 1.1, `Carrying ${RES[type].name.toLowerCase()} to the ${STRUCT_DEFS[dest.type].name}`);
    if (!ok) return;
    yield* act(sim, c, 'build', 0.9, dest);
    const n = sim.deliver(c, dest);
    c.stats.hauled += n; gainXp(c, 'haul', n * 0.6);
  }
}

function* supplyTask(sim, c, target, type) {
  const hm = sim.heartmound;
  target.incoming = target.incoming || {};
  const want = Math.min(capacity(c), target.kind === 'site' ? (missingMaterial(target)[type] || 0) - (target.incoming[type] || 0) : 3);
  if (want <= 0) return;
  target.incoming[type] = (target.incoming[type] || 0) + want;
  try {
    const ok = yield* goTo(sim, c, hm, 2.1, `Drawing ${RES[type].name.toLowerCase()} from the Heartmound`);
    if (!ok) return;
    const n = Math.min(want, hm.store[type] || 0);
    if (!n) return;
    hm.store[type] -= n;
    for (let i = 0; i < n; i++) c.carrying.push(type);
    yield* act(sim, c, 'gather', 0.8, hm);
    const def = STRUCT_DEFS[target.type];
    const ok2 = yield* goTo(sim, c, target, def.radius + 1.1, `Carrying ${RES[type].name.toLowerCase()} to the ${def.name}`);
    if (!ok2) return;
    yield* act(sim, c, 'build', 1.0, target);
    const d = sim.deliver(c, target);
    c.stats.hauled += d; gainXp(c, 'haul', d * 0.6);
    if (c.carrying.length) yield* deliverCarried(sim, c);
  } finally {
    target.incoming[type] = Math.max(0, (target.incoming[type] || 0) - want);
    if (c.carrying.length) sim.dropAll(c);
  }
}

function* growTask(sim, c, s) {
  const def = STRUCT_DEFS[s.type];
  s.growers = s.growers || {};
  s.growers[c.id] = true;
  try {
    const ok = yield* goTo(sim, c, s, def.radius + 1.0, `Cultivating the ${def.name}`);
    if (!ok) return;
    if (!s.builtBy.includes(c.id)) s.builtBy.push(c.id);
    yield* act(sim, c, 'build', 30, s, (dt) => {
      if (s.state === 'mature') return false;
      s.growth = Math.min(1, s.growth + dt * efficiency(c, 'weave') * syncBonus(sim, c) / def.growWork);
      gainXp(c, 'weave', dt * 0.15); c.stats.grown += dt;
      if (s.growth >= 1) sim.matureStructure(s);
      return true;
    });
  } finally { delete s.growers[c.id]; }
}

function* tendTask(sim, c, s) {
  const def = STRUCT_DEFS[s.type];
  const ok = yield* goTo(sim, c, s, def.radius + 1.0, `Tending the ${def.name}`);
  if (!ok) return;
  yield* act(sim, c, 'build', 8, s, (dt) => { s.vitality = Math.min(1, s.vitality + dt * 0.1 * efficiency(c, 'tend')); gainXp(c, 'tend', dt * 0.12); return s.vitality < 1; });
}

function* gatherTask(sim, c, fl) {
  fl.reservedBy = c.id;
  try {
    const ok = yield* goTo(sim, c, fl, 1.5, 'Harvesting lantern mat');
    if (!ok) return;
    yield* act(sim, c, 'gather', 2.2, fl);
    if (fl.amount >= 1) {
      fl.amount -= 1; fl.regrow = 0;
      c.carrying.push('fungus');
      sim.events.emit('harvest', { c, fl });
      gainXp(c, 'tend', 0.5);
    }
    yield* deliverCarried(sim, c);
  } finally { if (fl.reservedBy === c.id) fl.reservedBy = null; if (c.carrying.length) sim.dropAll(c); }
}

// Cultivating: lantern mat feeds on lumen. A kin carries a crystal from the stores to a grazed
// patch and works it into the mat, which then regrows its lost growth at once and keeps regrowing
// quickly for a while. This is what the colony's lumen surplus is for once the Maws run short.
function* cultivateTask(sim, c, fl) {
  const hm = sim.heartmound;
  fl.reservedBy = c.id;
  try {
    const ok = yield* goTo(sim, c, hm, 2.1, 'Drawing lumen from the Heartmound');
    if (!ok) { c.blacklist.cult = sim.time + 30; return; }
    if ((hm.store.lumen || 0) < 1) return;
    hm.store.lumen -= 1; c.carrying.push('lumen');
    yield* act(sim, c, 'gather', 0.8, hm);
    const ok2 = yield* goTo(sim, c, fl, 1.5, 'Carrying lumen to the lantern mat');
    if (!ok2) { c.blacklist.cult = sim.time + 30; return; }
    yield* act(sim, c, 'build', 4, fl);
    const i = c.carrying.indexOf('lumen'); if (i < 0) return;
    c.carrying.splice(i, 1);
    fl.amount = Math.min(fl.max, fl.amount + 3); fl.regrow = 0; fl.fedUntil = sim.time + 480;
    if (fl.amount >= fl.max) sim.spreadFlora(fl); // a well-fed patch sends out a runner at once
    sim.stats.cultivated = (sim.stats.cultivated || 0) + 1;
    if (sim.stats.cultivated === 1) sim.chronicle(`${c.name} fed a crystal of lumen to a grazed patch of lantern mat, and it swelled back. The chorus has learned to grow its food.`, 'discovery', [c.id], fl);
    gainXp(c, 'tend', 0.8);
    sim.events.emit('harvest', { c, fl });
  } finally { if (fl.reservedBy === c.id) fl.reservedBy = null; if (c.carrying.length) sim.dropAll(c); }
}

function* seedTask(sim, c, s) {
  if (!s.seeders.includes(c.id)) s.seeders.push(c.id);
  try {
    const ok = yield* goTo(sim, c, s, 1.9, 'Answering the brood membrane');
    if (!ok) return;
    let t = 0;
    yield* act(sim, c, 'commune', 35, s, (dt) => {
      t += dt;
      const present = s.seeders.map((id) => sim.byId(id)).filter((o) => o && o.alive && dist2(o.pos, s) < 2.8);
      if (present.length >= 2 && !s.seeded) {
        s.seeded = true; s.gestation = 0; s.parents = present.slice(0, 2).map((o) => o.id); s.wantsSeed = false;
        const [a, b] = present;
        sim.chronicle(`${a.name} and ${b.name} poured themselves into the brood membrane. Something has begun to grow.`, 'birth', [a.id, b.id]);
        for (const o of present) remember(sim, o, `I gave part of my pattern to the brood, beside ${o === a ? b.name : a.name}.`, 'birth', 2);
        return false;
      }
      return !s.seeded;
    });
  } finally { s.seeders = s.seeders.filter((id) => id !== c.id || s.seeded); }
}

function* interpretTask(sim, c) {
  const sp = sim.signalStand;
  const ok = yield* goTo(sim, c, sp, 2.5, 'Listening to the Sleeper');
  if (!ok) return;
  yield* act(sim, c, 'interpret', 14, sim.layout.signal, (dt) => {
    const e = efficiency(c, 'interpret') * (c.traits.includes('deepListener') ? 1.5 : 1);
    // many listeners hear more, but not proportionally more: they mostly hear the same thing
    const listeners = sim.creatures.reduce((n, o) => n + (o.alive && o.activity === 'interpret' ? 1 : 0), 0) || 1;
    sim.insight += dt * 0.025 * e / Math.sqrt(listeners);
    sim.onInsight(c); // a listener interrupted mid-session still counts what it understood
    gainXp(c, 'interpret', dt * 0.2);
    c.exposure.signal += dt * 0.01;
    c.belief.call += dt * 0.004; c.belief.self += dt * 0.006;
    return true;
  });
  sim.onInsight(c);
}

function* answerTask(sim, c) {
  const sp = sim.signalStand;
  const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 3;
  const spot = { x: sp.x + Math.cos(a) * r, y: sp.y, z: sp.z + Math.sin(a) * r };
  let ok = yield* goTo(sim, c, spot, 1.2, 'Gathering before the Sleeper');
  if (!ok) ok = yield* goTo(sim, c, sp, 3, 'Gathering before the Sleeper');
  if (!ok) return;
  c.taskLabel = 'Answering the Sleeper';
  // hold the vigil until the body truly needs something
  yield* act(sim, c, 'commune', 70, sim.layout.signal, (dt) => {
    c.lookPoint = sim.layout.signal; c.emote = 'commune'; c.emoteT = 0.3;
    c.needs.coherence = Math.min(1, c.needs.coherence + dt * 0.01);
    return c.needs.charge > 0.18 && c.needs.saturation > 0.18 && c.needs.integrity > 0.25;
  });
}

function* exploreTask(sim, c, purpose = 'explore') {
  const target = sim.pickExploreTarget(c, purpose);
  if (!target) { yield* wait(sim, c, 3); return; }
  const ok = yield* goTo(sim, c, target, 1.0, purpose === 'signal' ? 'Following the Signal' : purpose === 'echo' ? 'Visiting a place it remembers' : 'Exploring');
  if (!ok) return;
  yield* act(sim, c, 'idle', 3 + Math.random() * 3, null, () => { c.lookPoint = sim.layout.signal; return true; });
  c.lookPoint = null;
}

function* idleTask(sim, c) {
  c.taskLabel = 'Idling near the Heartmound';
  const hm = sim.heartmound;
  if (dist2(c.pos, hm) > 7) { const ok = yield* goTo(sim, c, hm, 4, 'Returning to the Heartmound'); if (!ok) { yield* wait(sim, c, 2); return; } }
  const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 3;
  const tgt = { x: hm.x + Math.cos(a) * r, y: hm.y, z: hm.z + Math.sin(a) * r };
  yield* goTo(sim, c, tgt, 0.8, 'Idling near the Heartmound');
  yield* act(sim, c, 'idle', 2 + Math.random() * 4);
}

function* fightTask(sim, c, threat) {
  c.urgent = true;
  try {
    let best = 1e9, sinceCloser = 0;
    for (let t = 0; t < 30 && threat.alive; ) {
      // badly hurt: break off and let the next decision choose to flee or mend
      if (c.needs.integrity < 0.3) { c.blacklist['fight' + threat.id] = sim.time + 15; c.nextThink = sim.time; return; }
      const d = dist3(c.pos, threat.pos);
      // charging straight at it: if it stops getting closer (a wall, or it's in the rock), give up
      if (d < best - 0.25) { best = d; sinceCloser = 0; } else if (d > 2.0) sinceCloser += sim.dt;
      if (sinceCloser > 3) { c.blacklist['fight' + threat.id] = sim.time + 20; return; }
      if (d > 2.0) {
        c.taskLabel = 'Confronting a gnawer';
        c.activity = 'run';
        stepBody(sim, c, threat.pos.x - c.pos.x, threat.pos.z - c.pos.z, moveSpeed(c) * 1.3, sim.dt);
      } else {
        c.activity = 'fight'; c.actPoint = threat.pos;
        faceToward(c, threat.pos.x, threat.pos.z, sim.dt, 6);
        stepBody(sim, c, 0, 0, 0, sim.dt);
        c.attackT = (c.attackT || 0) + sim.dt;
        if (c.attackT > 0.9) { c.attackT = 0; sim.damageThreat(threat, 0.16 * efficiency(c, 'guard') * (c.genome.morph === 'delver' ? 1.4 : 1), c); gainXp(c, 'guard', 0.6); }
      }
      t += sim.dt;
      yield;
    }
  } finally { c.urgent = false; c.actPoint = null; }
}

function* fleeTask(sim, c) {
  c.urgent = true;
  try { yield* goTo(sim, c, sim.heartmound, 2.5, 'Fleeing to the Heartmound'); yield* act(sim, c, 'idle', 3); }
  finally { c.urgent = false; }
}

const syncBonus = (sim, c) => (c.inChorus ? 1 + 0.25 * (sim.collective?.sync || 0) : 0.9);

// ---------------------------------------------------------------- decision making
function knowsAbout(sim, c, pos) {
  // isolated kin only notice work they can perceive directly
  return c.inChorus || dist3(c.pos, pos) < 12;
}

export function gatherOptions(sim, c) {
  const opts = [];
  const n = c.needs;
  const prio = sim.priorities;
  const unbound = c.unboundUntil > sim.time;
  const workMul = unbound ? 0.15 : 1;
  const distF = (p) => 1 / (1 + dist3(c.pos, p) / 30);
  const black = (k) => (c.blacklist[k] || 0) > sim.time;
  const maturityF = maturity(c, sim);

  // --- threats: emergency reassignment
  const threat0 = sim.nearestThreat(c.pos, 14);
  // a gnawer boring through distant rock can't be reached and isn't biting anyone yet —
  // but one at the mouth of its bore, close by or biting, always counts
  const close = threat0 && (dist3(threat0.pos, c.pos) < 3 || threat0.state === 'attack');
  const threat = threat0 && (close || (sim.field.sample(threat0.pos.x, threat0.pos.y, threat0.pos.z) < 0.4 && !black('fight' + threat0.id))) ? threat0 : null;
  if (threat) {
    const brave = (c.genome.morph === 'delver' ? 1.3 : 0.8) * (c.traits.includes('skittish') ? 0.3 : 1) * (c.needs.integrity > 0.4 ? 1 : 0.3) * maturityF;
    opts.push({ key: 'fight' + threat.id, label: 'Defend', score: 1.1 * brave + prio.guard * 0.1, run: () => fightTask(sim, c, threat) });
    opts.push({ key: 'flee', label: 'Flee', score: 1.0 * (1.6 - brave), run: () => fleeTask(sim, c) });
  }
  // --- needs
  const hungerT = c.traits.includes('voracious') ? 0.15 : 0;
  const eat = sim.findFood(c);
  if (eat) opts.push({ key: 'eat', label: 'Feed', score: Math.pow(1 - n.charge + hungerT, 2) * 1.7 + (n.charge < 0.25 ? 0.9 : n.charge < 0.38 ? 0.45 : 0) - 0.05, run: () => eatTask(sim, c, eat) });
  const pool = sim.nearestPool(c);
  if (pool) opts.push({ key: 'drink', label: 'Saturate', score: Math.pow(1 - n.saturation, 2) * 1.5 + (n.saturation < 0.22 ? 0.8 : 0) - 0.05, run: () => drinkTask(sim, c, pool) });
  const cocoon = sim.structures.find((s) => s.type === 'cocoon' && s.state === 'mature' && (s.occupant == null || s.occupant === c.id));
  opts.push({ key: 'mend', label: 'Regenerate', score: (Math.pow(1 - n.integrity, 2) * 1.6 + (n.integrity < 0.35 ? 0.7 : 0) + (cocoon ? 0.1 : -0.1)) * (close ? 0.2 : 1), run: () => mendTask(sim, c, cocoon) }); // no regenerating mid-bite
  // --- social: seek a resonant mind, or the chorus
  const partner = sim.bestCommunePartner(c);
  const cohNeed = Math.pow(1 - n.coherence, 2) * 1.3 + (n.coherence < 0.3 ? 0.4 : 0);
  if (partner) {
    const r = c.relations[partner.id];
    const pull = r && r.res > 0.4 ? 0.15 : 0;
    opts.push({ key: 'commune' + partner.id, label: 'Commune', score: cohNeed + pull - (unbound ? 0.5 : 0) + (beliefOf(c).key === 'self' ? 0.08 : 0), run: () => communeTask(sim, c, partner) });
  } else if (!c.inChorus) {
    opts.push({ key: 'rejoin', label: 'Seek the chorus', score: cohNeed, run: () => communeTask(sim, c, sim.heartmound) });
  }

  // --- work
  if (maturityF > 0.35) {
    for (const d of sim.designations) {
      if (d.done || black(`des${d.id}`)) continue;
      if (d.owner && d.owner !== c.id) continue;
      const ctr = shapeCenter(d);
      if (!d.owner && !knowsAbout(sim, c, ctr)) continue;
      const crowd = d.reserved.size >= Math.max(2, Math.ceil(d.remaining / 40)) && !d.reserved.has(c.id) ? 0.4 : 1;
      if (d.kind === 'dig') opts.push({ key: 'dig' + d.id, label: 'Excavate', score: (d.owner ? 0.9 : workMul * (0.3 + 0.12 * prio.dig + 0.05 * d.priority)) * efficiency(c, 'dig') * distF(ctr) * crowd + workBias(c, 'dig'), run: () => digTask(sim, c, d) });
      if (d.kind === 'fill' && sim.heartmound.store.grit > 0) opts.push({ key: 'fill' + d.id, label: 'Seal', score: workMul * (0.3 + 0.12 * prio.build) * efficiency(c, 'weave') * distF(ctr) * crowd, run: () => fillTask(sim, c, d) });
    }
    // hauling loose items
    let bestItem = null, bd = 1e9;
    // grit is only worth fetching while the stores or an open site are short of it
    const gritWanted = (sim.heartmound.store.grit || 0) < 30 || sim.structures.some((st) => st.state === 'site' && (missingMaterial(st).grit || 0) > 0);
    for (const it of sim.items) { if (it.reservedBy || black('item' + it.id) || (it.shunUntil || 0) > sim.time || (it.type === 'grit' && !gritWanted)) continue; const d = dist3(c.pos, it); if (d < bd && knowsAbout(sim, c, it)) { bd = d; bestItem = it; } }
    // hauling stone while the stores are empty is how a colony starves with flora all around it
    const famine = sim.foodStock() < sim.livingCount() * 0.5 && bestItem && !/^(fungus|nectar|marrow)$/.test(bestItem.type) ? 0.45 : 1;
    if (bestItem) opts.push({ key: 'haul' + bestItem.id, label: 'Haul', score: workMul * (0.32 + 0.12 * prio.haul) * efficiency(c, 'haul') * famine * (1 / (1 + bd / 25)) + (c.traits.includes('hoarder') ? 0.15 : 0) + workBias(c, 'haul'), run: () => haulTask(sim, c, bestItem) });
    // structures
    for (const s of sim.structures) {
      if (black('s' + s.id) || !knowsAbout(sim, c, s)) continue;
      const def = STRUCT_DEFS[s.type];
      if (s.state === 'site') {
        const miss = missingMaterial(s);
        for (const type in miss) {
          const pending = miss[type] - ((s.incoming || {})[type] || 0);
          if (pending > 0 && (sim.heartmound.store[type] || 0) > 0) opts.push({ key: `sup${s.id}${type}`, label: 'Supply', score: workMul * (0.34 + 0.12 * prio.build) * efficiency(c, 'haul') * distF(s) + workBias(c, 'haul'), run: () => supplyTask(sim, c, s, type) });
        }
        if (materialsComplete(s)) {
          const nGrow = Object.keys(s.growers || {}).length;
          opts.push({ key: 'grow' + s.id, label: 'Cultivate', score: workMul * (0.36 + 0.12 * prio.build) * efficiency(c, 'weave') * distF(s) * (nGrow >= 2 ? 0.4 : 1) + workBias(c, 'weave'), run: () => growTask(sim, c, s) });
        }
      } else if (s.state === 'mature' && s.type !== 'heartmound') {
        if (s.vitality < 0.6) opts.push({ key: 'tend' + s.id, label: 'Tend', score: workMul * (0.25 + 0.12 * prio.tend) * (1.2 - s.vitality) * efficiency(c, 'tend') * distF(s) + workBias(c, 'tend'), run: () => tendTask(sim, c, s) });
        if (s.type === 'maw' && ((s.store.marrow || 0) + (s.store.fungus || 0)) < 3) {
          const fuel = (sim.heartmound.store.marrow || 0) > 0 ? 'marrow' : (sim.heartmound.store.fungus || 0) > 2 ? 'fungus' : null;
          if (fuel) opts.push({ key: 'fuel' + s.id, label: 'Feed the Maw', score: workMul * (0.3 + 0.12 * prio.tend) * efficiency(c, 'haul') * distF(s), run: () => supplyTask(sim, c, s, fuel) });
        }
        if (s.type === 'brood' && !s.seeded && (s.store.nectar || 0) < def.storeCap) {
          const nect = (sim.heartmound.store.nectar || 0) > 0;
          if (nect) opts.push({ key: 'bfeed' + s.id, label: 'Feed the brood', score: workMul * (0.28 + 0.1 * prio.tend) * distF(s), run: () => supplyTask(sim, c, s, 'nectar') });
        }
        if (s.type === 'brood' && s.wantsSeed && !s.seeded && maturityF >= 1 && (s.seeders.length < 2 || s.seeders.includes(c.id))) {
          // genetic exchange is drawn to resonant pairs
          const partnerSeeding = s.seeders.map((id) => sim.byId(id)).find((o) => o && o !== c);
          const resB = partnerSeeding ? Math.max(0, relation(c, partnerSeeding.id).res) * 0.4 : 0;
          opts.push({ key: 'seed' + s.id, label: 'Seed the brood', score: workMul * (0.5 + resB) + (c.needs.coherence > 0.5 ? 0.1 : 0), run: () => seedTask(sim, c, s) });
        }
      }
    }
    // nectar from the maw to the heartmound (so everyone can feed)
    const mawWithNectar = sim.structures.find((s) => s.type === 'maw' && (s.store.nectar || 0) >= 2);
    if (mawWithNectar && !black('nect')) opts.push({ key: 'nectar', label: 'Haul nectar', score: workMul * (0.22 + 0.1 * prio.haul) * efficiency(c, 'haul') * distF(mawWithNectar), run: () => nectarRun(sim, c, mawWithNectar) });
    // harvest flora when stores of food are low
    const food = (sim.heartmound.store.fungus || 0) + (sim.heartmound.store.nectar || 0) * 2 + (sim.heartmound.store.marrow || 0);
    // (thresholds scale with the colony: eight in the stores is plenty for six kin, nothing for sixteen)
    const pop = sim.livingCount();
    if (food < Math.max(8, pop * 1.5)) {
      const fl = sim.nearestFlora(c);
      if (fl) opts.push({ key: 'gather' + fl.id, label: 'Harvest', score: workMul * (0.3 + 0.1 * prio.gather) * efficiency(c, 'tend') * distF(fl) * (food < Math.max(3, pop * 0.5) ? 1.6 : 1), run: () => gatherTask(sim, c, fl) });
    }
    // a grazed patch near home and lumen in the stores: grow food instead of only taking it, whenever
    // the colony holds less than a few meals per kin
    // a full colony keeps its lumen for swelling the Heartmound once it has enough to eat, or it
    // feeds every crystal to the mat and never grows past its cap
    const atCap = pop >= sim.popCap;
    const foodGoal = pop * (atCap ? 2.5 : (sim.heartmound.store.lumen || 0) > 20 ? 5 : 3);
    if ((sim.heartmound.store.lumen || 0) >= 1 && !black('cult') && sim.foodStock() < foodGoal) {
      let bf = null, bd = 1e9;
      const from = sim.nav.nearest(c.pos.x, c.pos.y, c.pos.z, 2);
      for (const f of sim.flora) {
        // any patch missing at least one bite can be fed (most patches only hold two)
        if (f.reservedBy || f.amount > f.max - 1) continue;
        const dh = dist3(f, sim.heartmound); if (dh > 30) continue;
        if (!sim.canReach(from, f)) continue;
        const d = dh + dist3(f, c.pos) * 0.5; if (d < bd) { bd = d; bf = f; }
      }
      if (bf) opts.push({ key: 'cult' + bf.id, label: 'Cultivate', score: workMul * (0.26 + 0.1 * prio.tend) * efficiency(c, 'tend') * distF(bf) * (food < 3 ? 1.5 : 1) + workBias(c, 'tend'), run: () => cultivateTask(sim, c, bf) });
    }
    if (sim.colonyKnowledge.includes('sleeper') || c.knowledge.includes('sleeper')) {
      // the Sleeper is a long walk from the stores and seeps: only a kin with a full belly sets out
      const farFromFood = Math.max(0.15, Math.min(1, (Math.min(n.charge, n.saturation) - 0.3) / 0.3));
      opts.push({ key: 'interpret', label: 'Interpret', score: (0.18 + 0.08 * prio.interpret) * efficiency(c, 'interpret') * (c.traits.includes('deepListener') ? 1.4 : 1) * (unbound ? 2 : 1) * (beliefOf(c).key === 'warning' ? 0.3 : 1) * farFromFood * (sim.flags.ending ? 0.5 : 1), run: () => interpretTask(sim, c) });
    }
  }
  // --- the call: with a spire beside the Sleeper, linked kin are drawn to answer it together
  if (c.unboundUntil <= sim.time && callOpen(sim) && (c.knowledge.includes('sleeper') || sim.colonyKnowledge.includes('sleeper'))) {
    const near = dist3(c.pos, sim.signalStand) < GATHER_RANGE;
    const bel = beliefOf(c);
    // the call grows stronger with every voice already answering it
    const voices = sim.creatures.filter((o) => o !== c && o.alive && o.task?.key === 'answer').length;
    opts.push({ key: 'answer', label: 'Answer the Sleeper', score: (0.55 + c.needs.coherence * 0.35 + voices * 0.18 + (bel.key === 'call' ? 0.2 : bel.key === 'warning' ? -0.3 : 0)) * (near ? 1.3 : 1) * (sim.priorities.interpret + 1) / 3, run: () => answerTask(sim, c) });
  }
  // --- curiosity, independence, the Signal
  const b = beliefOf(c);
  if (c.compelledUntil > sim.time) opts.push({ key: 'compelled', label: 'Drawn to the Signal', score: 1.45, run: () => exploreTask(sim, c, 'signal') });
  if (c.echoTarget && c.echoUntil > sim.time) opts.push({ key: 'echo', label: 'Following an echo', score: 0.75, run: () => exploreTask(sim, c, 'echo') });
  if (unbound && !sim.designations.some((d) => d.owner === c.id && !d.done)) opts.push({ key: 'ownway', label: 'Dig its own way', score: 0.8, run: () => { sim.unboundDig(c); return wait(sim, c, 0.5); } });
  opts.push({ key: 'explore', label: 'Explore', score: 0.1 + c.drift * 0.45 + (c.traits.includes('restless') ? 0.14 : 0) - (c.traits.includes('skittish') ? 0.08 : 0) + (b.key === 'call' ? 0.06 : 0), run: () => exploreTask(sim, c, b.key === 'call' && Math.random() < 0.5 ? 'signal' : 'explore') });
  opts.push({ key: 'idle', label: 'Idle', score: 0.12, run: () => idleTask(sim, c) });
  return opts;
}

function* nectarRun(sim, c, maw) {
  try {
    const ok = yield* goTo(sim, c, maw, 2.4, 'Collecting nectar from the Maw');
    if (!ok) { c.blacklist.nect = sim.time + 15; return; }
    const n = Math.min(capacity(c), maw.store.nectar || 0);
    if (!n) return;
    maw.store.nectar -= n; for (let i = 0; i < n; i++) c.carrying.push('nectar');
    yield* act(sim, c, 'feed', 1.0, maw);
    yield* deliverCarried(sim, c);
  } finally { if (c.carrying.length) sim.dropAll(c); }
}

// personal preferences: kin like work they are good at, and work near resonant partners
function workBias(c, skill) {
  let b = 0;
  const top = Object.entries(c.skills).sort((a, b2) => b2[1] - a[1])[0][0];
  if (top === skill) b += 0.05;
  if (c.prefer === skill) b += 0.08;
  return b;
}

export function updateAI(sim, c, dt) {
  if (!c.alive) return;
  if (c.controlled) return;
  c.blacklist = c.blacklist || {};
  if (sim.time >= c.nextThink) {
    c.nextThink = sim.time + 1.5 + Math.random() * 1.2;
    // walled in (by a tremor, a sealing, or someone else's digging)? then dig free, before anything else
    const recovering = c.task?.key === 'escape' || c.task?.key === 'unstick';
    // cut off from water: every seep has failed it recently while it needs one. It has stopped trying
    // to walk anywhere, so the stuck counter would never rise: force a fresh walled-in check
    const needy = c.needs.saturation < 0.3 || c.needs.charge < 0.3;
    const cutOff = needy && sim.pools.length > 0 && sim.pools.every((p, i) => (c.blacklist['pool' + i] || 0) > sim.time);
    if (cutOff && !recovering) c.stuck = Math.max(c.stuck || 0, (c.stuckChecked || 0) + 3);
    if (!recovering && !c.controlled) {
      const off = sim.nav.nearest(c.pos.x, c.pos.y, c.pos.z, 2) < 0;
      if (off || isWalledIn(sim, c)) {
        if (c.taskGen) { try { c.taskGen.return(); } catch (e) { /* ignore */ } }
        c.task = off ? { key: 'unstick', label: 'Finding footing', score: 9, started: sim.time } : { key: 'escape', label: 'Digging free', score: 9, started: sim.time };
        c.taskGen = off ? unstickTask(sim, c) : escapeTask(sim, c);
        c.decision = [[c.task.label, 9]];
      } else if (cutOff && c.task?.key !== 'home') {
        // not walled in, so home is reachable: go there, then try the seeps again from known ground
        if (c.taskGen) { try { c.taskGen.return(); } catch (e) { /* ignore */ } }
        c.task = { key: 'home', label: 'Heading home', score: 8, started: sim.time };
        c.taskGen = homeTask(sim, c); c.decision = [[c.task.label, 8]];
      }
    }
    const opts = c.task?.key === 'escape' || c.task?.key === 'unstick' ? [] : gatherOptions(sim, c).filter((o) => !((c.blacklist[o.key] || 0) > sim.time) || o.key === 'idle');
    if (!opts.length) { /* keep digging free */ } else {
    // small personal noise keeps the colony from moving in lockstep
    for (const o of opts) o.score += (Math.random() - 0.5) * 0.04;
    opts.sort((a, b) => b.score - a.score);
    const best = opts[0];
    const cur = c.task;
    const switchMargin = cur ? 0.28 : -1;
    if (!cur || (best.key !== cur.key && best.score > cur.score + switchMargin)) {
      if (c.taskGen) { try { c.taskGen.return(); } catch (e) { /* ignore */ } }
      c.task = { key: best.key, label: best.label, score: best.score, started: sim.time };
      c.taskGen = best.run();
      c.decision = opts.slice(0, 4).map((o) => [o.label, +o.score.toFixed(2)]);
      sim.stats.decisions = (sim.stats.decisions || 0) + 1;
    } else if (cur && best.key === cur.key) cur.score = best.score;
    }
  }
  if (c.taskGen) {
    let r;
    const stuck0 = c.stuck;
    try { r = c.taskGen.next(); } catch (e) { console.error('task error', c.task?.key, e); r = { done: true }; }
    if (r.done) {
      // a task that ended because its target could not be reached is not retried for a while
      if (c.stuck > stuck0 && c.task) c.blacklist[c.task.key] = sim.time + 10 + Math.random() * 5;
      c.taskGen = null; c.task = null; c.nextThink = Math.min(c.nextThink, sim.time + 0.2); c.activity = 'idle';
    }
  } else {
    stepBody(sim, c, 0, 0, 0, dt);
  }
}

// A kin is walled in when its patch of walkable ground no longer connects to the Heartmound's.
function* homeTask(sim, c) {
  yield* goTo(sim, c, sim.heartmound, 2.6, 'Heading home');
  sim.pools.forEach((p, i) => { delete c.blacklist['pool' + i]; });
  delete c.blacklist.drink; delete c.blacklist.eat;
  c.nextThink = sim.time;
}

function isWalledIn(sim, c) {
  if (c.controlled || !c.alive) return false;
  const nav = sim.nav, hm = sim.heartmound;
  const s = nav.nearest(c.pos.x, c.pos.y, c.pos.z, 2), t = nav.nearest(hm.x, hm.y + 0.3, hm.z, 3);
  if (s < 0 || t < 0) return false; // mid-climb or off the graph: ordinary stuck handling covers it
  let conn = nav.connectivity(s, t);
  // labels are stale while terrain changes; a kin that keeps failing to find paths earns a fresh look
  if (c.stuck >= (c.stuckChecked || 0) + 3) {
    c.stuckChecked = c.stuck;
    if (conn === 1) { nav.labelComponents(); conn = nav.connectivity(s, t); }
    // the labels treat every edge as two-way, but a few (diagonals past a corner) only work one way;
    // a kin that keeps failing asks the pathfinder itself whether it can still get home
    if (conn !== 0 && !nav.pathBetween(s, t, 12000)) return true;
  }
  return conn === 0;
}
// Nearest walkable footing (within `range`) whose component contains the Heartmound.
function homeFooting(sim, c, range = 12) {
  const nav = sim.nav, hm = sim.heartmound;
  const t = nav.nearest(hm.x, hm.y + 0.3, hm.z, 3);
  if (t < 0) return null;
  if (nav.compVersion !== nav.version) nav.labelComponents();
  const bx = Math.floor(c.pos.x), by = Math.floor(c.pos.y), bz = Math.floor(c.pos.z);
  const cands = [];
  for (let dz = -range; dz <= range; dz++) for (let dy = -3; dy <= range; dy++) for (let dx = -range; dx <= range; dx++) {
    const x = bx + dx, y = by + dy, z = bz + dz;
    if (x < 0 || y < 0 || z < 0 || x >= nav.W || y >= nav.H || z >= nav.D) continue;
    const id = nav.id(x, y, z);
    if (Number.isNaN(nav.h[id])) continue;
    const d = Math.hypot(x + 0.5 - c.pos.x, nav.h[id] - c.pos.y, z + 0.5 - c.pos.z);
    if (d >= range || nav.connectivity(id, t) !== 2) continue;
    cands.push([d, id]);
  }
  cands.sort((a, b) => a[0] - b[0]);
  // the labels can call a hollow "connected" when its only way out is a one-way edge, so the nearest
  // labelled footing may be the very spot the kin is stuck on: ask the pathfinder before trusting one
  const here = nav.nearest(c.pos.x, c.pos.y, c.pos.z, 2);
  let checks = 0;
  for (const [d, id] of cands) {
    if (d < 1.2 && here >= 0) continue;
    if (++checks > 10) break;
    if (nav.pathBetween(id, t, 8000)) return nav.pos(id);
  }
  return null;
}

// Walled in, or fallen somewhere the walk graph can't lead out of. Six limbs and a pair of rasps:
// scale the rock to the nearest footing that leads home, cutting through whatever is in the way.
// Too far for that, dig toward it (or toward the Heartmound) and try again.
function* escapeTask(sim, c) {
  const hm = sim.heartmound;
  sim.stats.escapes = (sim.stats.escapes || 0) + 1;
  const foot = homeFooting(sim, c);
  if (foot) {
    remember(sim, c, 'I fell where the others could not follow. I climbed back to them on my own.', 'hardship', 0.8);
    c.taskLabel = 'Scaling the rock toward home';
    const from = { x: c.pos.x, y: c.pos.y, z: c.pos.z };
    let t = 0;
    while (t < 25) {
      t += sim.dt;
      const dx = foot.x - c.pos.x, dy = foot.y - c.pos.y, dz = foot.z - c.pos.z, l = Math.hypot(dx, dy, dz);
      if (l < 0.3) break;
      const p = { x: c.pos.x + dx / l * 0.7, y: c.pos.y + 0.45 + dy / l * 0.7, z: c.pos.z + dz / l * 0.7 };
      // clear the way ahead of the body if the climb runs into rock
      if (sim.field.sample(p.x, p.y, p.z) > -0.1) { c.activity = 'dig'; c.actPoint = p; sim.dig(c, p, 0.75, sim.dt * 3 * efficiency(c, 'dig')); }
      else c.activity = 'climb';
      const st = Math.min(l, moveSpeed(c) * 0.5 * sim.dt);
      c.pos.x += dx / l * st; c.pos.y += dy / l * st; c.pos.z += dz / l * st;
      c.vel.x = c.vel.z = 0;
      faceToward(c, foot.x, foot.z, sim.dt, 4);
      yield;
    }
    c.stuck = 0; c.actPoint = null;
    if (dist3(c.pos, foot) < 0.6) resinRamp(sim, c, from, foot);
    return;
  }
  remember(sim, c, 'The way home was gone. I opened a new one with my rasps.', 'hardship', 0.8);
  c.taskLabel = 'Digging its way home';
  const goal = homeFooting(sim, c, 20) || hm;
  let t = 0;
  while (t < 30) {
    t += sim.dt;
    // every couple of seconds: is there a real walk home from here yet? (not the labels, which lied)
    if (t > 1 && Math.floor(t / 2) !== Math.floor((t - sim.dt) / 2)) {
      const s = sim.nav.nearest(c.pos.x, c.pos.y, c.pos.z, 2), h = sim.nav.nearest(hm.x, hm.y + 0.3, hm.z, 3);
      if (s >= 0 && h >= 0 && sim.nav.pathBetween(s, h, 8000)) { c.stuck = 0; c.actPoint = null; return; }
    }
    const dx = goal.x - c.pos.x, dz = goal.z - c.pos.z, l = Math.hypot(dx, dz) || 1;
    const rise = Math.max(-0.35, Math.min(0.55, (goal.y - c.pos.y) * 0.25));
    const p = { x: c.pos.x + dx / l * 0.95, y: c.pos.y + 0.5 + rise, z: c.pos.z + dz / l * 0.95 };
    c.activity = 'dig'; c.actPoint = p;
    faceToward(c, p.x, p.z, sim.dt, 4);
    sim.dig(c, p, 0.95, sim.dt * 2.6 * efficiency(c, 'dig'));
    stepBody(sim, c, dx, dz, moveSpeed(c) * 0.45, sim.dt, 0.26);
    yield;
  }
}

// Having climbed out of a hollow the walk graph couldn't leave, the kin secretes a resin ramp
// behind it from its own body, so nobody else is trapped there. The ramp runs back into the hollow
// far enough to stay climbable, and fills only below the walking surface.
function resinRamp(sim, c, low, high) {
  const dh = high.y - low.y;
  if (dh < 0.7 || dh > 6) return;
  if ((sim.flags.lastRamp || {})[Math.round(high.x) + ',' + Math.round(high.z)] > sim.time - 120) return;
  const hx = low.x - high.x, hz = low.z - high.z, hl = Math.hypot(hx, hz);
  const ux = hl > 0.2 ? hx / hl : Math.cos(c.yaw || 0), uz = hl > 0.2 ? hz / hl : Math.sin(c.yaw || 0);
  const run = Math.max(hl, dh / 0.6);
  for (let d = 0; d <= run; d += 0.35) {
    const y = high.y - dh * (d / run);
    sim.field.modifySphere(high.x + ux * d, y - 0.6, high.z + uz * d, 0.75, 'deposit', Infinity, MAT.RESIN);
  }
  (sim.flags.lastRamp || (sim.flags.lastRamp = {}))[Math.round(high.x) + ',' + Math.round(high.z)] = sim.time;
  sim.stats.rescueRamps = (sim.stats.rescueRamps || 0) + 1;
  if (sim.stats.rescueRamps === 1) sim.chronicle(`${c.name} climbed out of a hollow nobody could leave, and secreted a ramp of resin behind it so no one else would be trapped there.`, 'growth', [c.id], high);
}

// Off the walk graph (wedged on a ledge or in a freshly cut, uneven hollow): scramble to the
// nearest walkable footing; if there is none nearby, dig free.
function* unstickTask(sim, c) {
  const nav = sim.nav;
  const id = nav.nearest(c.pos.x, c.pos.y, c.pos.z, 4);
  if (id < 0) { yield* escapeTask(sim, c); return; }
  const p = nav.pos(id);
  let t = 0;
  while (t < 5) {
    t += sim.dt;
    const dx = p.x - c.pos.x, dy = p.y - c.pos.y, dz = p.z - c.pos.z, l = Math.hypot(dx, dy, dz);
    if (l < 0.25) break;
    const st = Math.min(l, moveSpeed(c) * 0.6 * sim.dt);
    c.pos.x += dx / l * st; c.pos.y += dy / l * st; c.pos.z += dz / l * st;
    c.vel.x = c.vel.z = 0; c.activity = 'climb';
    faceToward(c, p.x, p.z, sim.dt, 5);
    yield;
  }
  c.stuck = 0;
}

export function releaseTask(c) {
  if (c.taskGen) { try { c.taskGen.return(); } catch (e) { /* ignore */ } }
  c.taskGen = null; c.task = null; c.actPoint = null;
}

export { learn };
