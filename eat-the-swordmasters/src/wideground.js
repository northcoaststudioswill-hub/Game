// Places on the stair that change how you fight in them: pillars, pools, long grass, a river, a drop, high ground, things to break and
// things to ring. Blows always land exactly on their marks, whatever is standing there; what stands there stops bodies, and anything
// thrown. The shape of the ground itself is one more entry in LAND (roadsim.js), so everybody already knows how to walk on it.
//   post    in the way. Anybody who charges into it is sorry, and so is anybody thrown at it
//   pool    you are from the sea: a dash comes back twice as fast in one. Everybody else wades
//   grass   stand still in it and they lose you. Your first cut out of it is half as hard again. Cutting it cuts it
//   high    from up here you reach further
//   river   carries whoever is not holding on
//   vent    goes off, every so often, always in the same place. It is not on anybody's side
//   jar     cut it: pot scalds, lamp bursts, spool ties, sheaf falls the way you cut it
//   bell    cut it: everybody near forgets what they were doing. It takes a while to be ready again
// No DOM, and nothing in here asks for chance that is not the fight's own.
import { LAND, land, off } from './roadsim.js';
import { ARENA } from './sim.js';
import { Exact as Math } from './exact.js';
import { later } from './forge.js';
const DT = 1 / 60,
  hyp = Math.hypot,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  ang = (dx, dz) => Math.atan2(dx, dz),
  disc = (x, z, r) => ({ t: 'disc', x, z, r, a0: 0 }),
  oval = (o) => ({ kind: 'oval', x: 11, z: 7.6, wide: 1, wall: 1, ...o }),
  bar = (x, z, r, o) => ({ kind: 'bar', x, z, r, wide: 1, ...o }),
  P = (x, z, r = 0.75) => ({ k: 'post', x, z, r }),
  W = (x, z, r) => ({ k: 'pool', x, z, r }),
  G = (x, z, r) => ({ k: 'grass', x, z, r }),
  J = (w, x, z) => ({ k: 'jar', w, x, z, r: 0.5 }),
  B = (x, z, n = 0) => ({ k: 'bell', x, z, r: 0.55, n });
// floor by floor. haz: false if the floor's own trouble (HAZ in run.js) would be one thing too many here
export const PLACES = {
  // The Reed Flats
  w_grass: { f: 0, land: oval(), stuff: [G(-5.4, -1.6, 1.7), G(4.8, -2.8, 1.8), G(-1.2, 3.9, 1.6), G(6.6, 2.6, 1.5)], say: ['Long grass', 'Stand still in it and they lose you'] },
  w_dyke: { f: 0, land: bar(10.7, 2.9, 2.2), stuff: [], say: ['The dyke', 'Anybody small can be knocked off it'] },
  w_stakes: { f: 0, land: oval(), stuff: [P(-4.2, -1.9), P(4.2, -1.9), P(-2.9, 2.9), P(5.4, 3.1), P(0.4, -4.6)], say: ['Mooring posts', 'Let them run into one'] },
  w_pools: { f: 0, land: oval(), stuff: [W(-4.7, 0.4, 2.3), W(4.4, -1.8, 2.0), W(2.3, 4.2, 1.7)], say: ['Standing water', 'A dash comes back sooner in it. You are from there'] },
  w_sheaves: { f: 0, land: oval(), stuff: [J('sheaf', -3.6, -2.6), J('sheaf', 3.5, -2.9), J('sheaf', -5.8, 2.4), J('sheaf', 5.6, 1.9), G(0, -5.2, 1.4)], say: ['Sheaves', 'Cut one and it falls the way you cut it'] },
  // The Shell Abbey
  w_nave: { f: 1, land: oval(), stuff: [P(-5.2, -2.7, 0.85), P(0, -3.6, 0.85), P(5.2, -2.7, 0.85), P(-5.2, 2.7, 0.85), P(5.2, 2.7, 0.85)], haz: false, say: ['The nave', 'Pillars stop a charge, and anything thrown'] },
  w_scullery: { f: 1, land: oval(), stuff: [J('pot', -4.4, -1.7), J('pot', 3.6, -3.4), J('pot', 5.9, 1.8), J('pot', -3.1, 3.7)], haz: false, say: ['The scullery', 'Those are hot. Cut one when somebody is standing by it'] },
  w_well: { f: 1, land: oval({ hole: [2.5, 1.75], wall: 0 }), stuff: [], haz: false, say: ['The well', 'You can go over it if you do not stop. They cannot'] },
  w_bells: { f: 1, land: oval(), stuff: [B(-5.6, -1.5, 0), B(5.6, -1.5, 1), { k: 'high', x: 0, z: 3.4, r: 2.2 }], say: ['Two bells', 'Ring one, and everybody near forgets what they were doing'] },
  // The Thread Weir
  w_race: { f: 2, land: oval(), stuff: [{ k: 'river', z0: -1.35, z1: 1.35, v: 3.1 }, P(-7.4, 3.2, 0.6), P(7.2, -3.4, 0.6)], haz: false, say: ['The mill race', 'It goes that way. So will you, unless you dash'] },
  w_gap: { f: 2, land: oval({ hole: [1.55, 4.7], wall: 0 }), stuff: [], say: ['The gap', 'Across is quicker than round'] },
  w_spools: { f: 2, land: oval(), stuff: [J('spool', -4.6, -2.2), J('spool', 4.4, -2.4), J('spool', 0.2, 4.4), P(-7.2, 2.2, 0.7), P(7.0, 2.0, 0.7)], say: ['Spools', 'Cut one and it ties up whoever is near. Hurt one, hurt all'] },
  w_plank: { f: 2, land: bar(10.7, 3.1, 0.8), stuff: [{ k: 'high', x: -5.2, z: 0, r: 2.0 }, { k: 'high', x: 5.4, z: 0, r: 2.0 }], haz: false, say: ['The plank', 'You reach further from the high ends of it'] },
  // The Lantern Deep
  w_jars: { f: 3, land: oval(), stuff: [J('lamp', -4.8, -2.4), J('lamp', 0.4, -4.2), J('lamp', 5.2, -1.4), J('lamp', 3.0, 3.8), J('lamp', -4.4, 3.0)], haz: false, say: ['Jars of light', 'They burst. You will be fine'] },
  w_vents: { f: 3, land: oval(), stuff: [{ k: 'vent', x: -4.6, z: -1.6, r: 1.7, ph: 0 }, { k: 'vent', x: 4.7, z: -2.0, r: 1.7, ph: 1.6 }, { k: 'vent', x: 0.2, z: 3.4, r: 1.7, ph: 3.2 }], haz: false, say: ['The floor is breathing', 'Always in the same three places. It minds them more than you'] },
  w_ledge: { f: 3, land: bar(9.6, 5.4, 1.2), stuff: [{ k: 'high', x: 0, z: -1.0, r: 2.5 }], say: ['A ledge', 'High in the middle, and a long way down all round'] },
  w_shoal: { f: 3, land: oval(), stuff: [W(-5.0, -1.4, 2.0), W(4.9, 1.6, 2.1), P(0, -2.9, 0.9), P(-1.6, 3.2, 0.8), P(6.2, -3.2, 0.7)], haz: false, say: ['The shoal', 'Water to be quick in, and rocks to put between you'] },
}; // prettier-ignore
// ground that only ever belongs to one of the set pieces (wideset.js)
export const STAGES = {
  p_ferry: { land: bar(5.3, 3.0, 0.9), stuff: [] },
  p_wind: { land: oval(), stuff: [] },
  p_pot: { land: oval({ x: 10.2, z: 7.2, hole: [2.3, 1.65], wall: 0 }), stuff: [] },
  p_bells: { land: oval(), stuff: [B(-6.2, -2.4, 0), B(-2.1, -4.7, 1), B(2.1, -4.7, 2), B(6.2, -2.4, 3)] },
  p_chains: { land: oval(), stuff: [] },
  p_wicks: { land: oval(), stuff: [] },
  p_flight: { land: bar(10.7, 2.9, 0.6), stuff: [] },
};
for (const [k, q] of Object.entries({ ...PLACES, ...STAGES })) LAND[k] = q.land;
export const mine = (A) => !!(A && A.id && LAND[A.id] && LAND[A.id].wide);
const stuffOf = (id) => ((PLACES[id] || STAGES[id] || {}).stuff || []).map((q, i) => ({ ...q, i, t: 0 }));
// what kind of ground there is to be: an id from here, or nothing for the ordinary oval. Call before the fight begins
export function put(S, id) {
  if (id && LAND[id]) S.A = land(id);
  else plain(S);
}
export function plain(S) {
  if (mine(S.A)) S.A = { ...ARENA, kind: 'oval', k: 1, holes: [], t: 0 };
}
const STAGE = {
  ferry: 'p_ferry',
  wind: 'p_wind',
  soup: 'p_pot',
  vespers: 'p_bells',
  chains: 'p_chains',
  wicks: 'p_wicks',
  flight: 'p_flight',
};
// a set piece brings its ground with it, and an ordinary room does not keep it
export function before(S, goal) {
  const k = goal && STAGE[goal.k];
  if (k) S.A = land(k);
  else if (S.A.id && STAGES[S.A.id]) plain(S);
}
export function lay(S) {
  S.wst = mine(S.A) ? stuffOf(S.A.id) : [];
  S.whid = null;
  S.whidT = 0;
  if (S.A.id && mine(S.A)) S.A = land(S.A.id);
}
const inside = (q, x, z, more = 0) => hyp(x - q.x, z - q.z) < q.r + more;
const at = (S, k, x, z) => S.wst.find((q) => q.k === k && !q.gone && inside(q, x, z));
export const onHigh = (S) => !!at(S, 'high', S.p.x, S.p.z);
// who they think is where, when you have gone quiet in the grass
export const hidden = (S) => (S.whid && S.whidT > 0.42 ? S.whid : null);
export function reveal(S) {
  if (S.whid && S.whidT > 0.42) S.wamb = S.gt + 0.4;
  S.whid = null;
  S.whidT = 0;
}
// ---------------------------------------------------------------- once a step
export function step(S) {
  if (!S.wst.length) return;
  const p = S.p,
    fighting = S.state === 'fight';
  if (at(S, 'pool', p.x, p.z) && p.y < 0.6) {
    if (!p.wwet) S.emit('wwade', { x: p.x, z: p.z });
    p.wwet = 1;
    if (p.dashCd > 0) p.dashCd -= DT * 1.3;
  } else p.wwet = 0;
  // grass
  const g = at(S, 'grass', p.x, p.z);
  if (g && p.st !== 'atk' && p.st !== 'cast' && p.st !== 'hurt' && hyp(p.vx, p.vz) < 2.6 && p.st !== 'dash') {
    S.whidT += DT;
    if (!S.whid) S.whid = { x: p.x, z: p.z, vx: 0, vz: 0, r: p.r };
    if (S.whidT >= 0.42 && S.whidT - DT < 0.42) {
      // they remember roughly where you were
      const a = S.rnd() * Math.PI * 2;
      S.whid = { x: p.x + Math.sin(a) * 3.2, z: p.z + Math.cos(a) * 2.6, vx: 0, vz: 0, r: p.r };
      S.emit('whid', { x: p.x, z: p.z });
    }
  } else if (S.whid) reveal(S);
  for (const q of S.wst) {
    q.t += DT;
    if (q.gone) continue;
    if (q.k === 'pool') {
      for (const e of S.enemies)
        if (!e.d.float && !e.d.wade && !e.master && !e.kup && inside(q, e.x, e.z)) e.slow = Math.max(e.slow, 0.12);
    } else if (q.k === 'river' && fighting) {
      const on = (o) => o.z > q.z0 && o.z < q.z1 && !(o.y > 0.6);
      if (on(p) && p.st !== 'dash' && p.st !== 'dead' && !p.rooted)
        p.x += q.v * DT * (p.st === 'guard' ? 0.5 : p.st === 'atk' ? 0.7 : 1);
      for (const e of S.enemies)
        if (on(e) && !e.d.float && !e.kup && ['idle', 'stag', 'broken'].includes(e.st))
          e.x += q.v * DT * (e.d.heavy ? 0.45 : 0.85);
    } else if (q.k === 'vent' && fighting) {
      const T = 5.2,
        u = (q.t + q.ph) % T;
      if (u < DT && q.t > 1) {
        S.zones.push({ x: q.x, z: q.z, r: q.r, t: 0, T: 1.15, dmg: (11 + 2 * S.floor) * S.diff.dmg, all: 1, haz: 1 });
        S.emit('wvent', { x: q.x, z: q.z });
      }
    } else if (q.k === 'bell') q.rest = Math.max(0, (q.rest || 0) - DT);
  }
  for (const s of S.shots)
    if (!s.dead && !s.wave && !s.rally && !s.great)
      for (const q of S.wst)
        if (q.k === 'post' && inside(q, s.x, s.z, s.r * 0.5)) {
          s.dead = 1;
          S.emit('wtock', { x: s.x, z: s.z });
        }
}
// ---------------------------------------------------------------- everybody has moved: who is standing in a pillar?
export function solid(S, L) {
  if (!S.wst.length) return;
  for (const q of S.wst) {
    if (q.k !== 'post' && !(q.k === 'bell') && !(q.k === 'jar' && !q.gone)) continue;
    const R = q.k === 'post' ? q.r : q.r * 0.7;
    for (const o of L) {
      if (o.y > 0.6 || o.off || o.kup || (o.d && o.d.float && q.k !== 'post')) continue;
      const dx = o.x - q.x,
        dz = o.z - q.z,
        d = hyp(dx, dz) || 0.01,
        m = R + o.r * 0.8 - d;
      if (m <= 0) continue;
      o.x += (dx / d) * m;
      o.z += (dz / d) * m;
      if (!o.d) continue;
      // round it, not at it
      if (o.st === 'idle') {
        o.x += (-dz / d) * 0.035 * (o.side || 1);
        o.z += (dx / d) * 0.035 * (o.side || 1);
      }
      if (q.k !== 'post') continue;
      const fast = hyp(o.vx, o.vz);
      if (o.st === 'act' && o.atk && o.atk.s.charge && !o.wbonk) {
        o.wbonk = S.gt + 1;
        S.emit('wbonk', { e: o, x: q.x + (dx / d) * R, z: q.z + (dz / d) * R });
        o.post += o.postMax * (o.master || o.elite ? 0.3 : 0.7);
        o.postT = 2;
        if (o.post >= o.postMax) S.brk(o);
        else if (!o.master) Object.assign(o, { st: 'stag', stagT: 1.1, t: 0, atk: null, y: 0 });
      } else if (o.wfly > S.gt && fast > 3 && !o.wbonk) {
        o.wbonk = S.gt + 0.6;
        S.emit('wbonk', { e: o, x: q.x + (dx / d) * R, z: q.z + (dz / d) * R });
        S.emit('feat', { f: 'flung' });
        o.vx *= -0.3;
        o.vz *= -0.3;
        S.hurt(o, 16, 20, ang(dx, dz), 'self');
      }
    }
  }
  for (const o of L) if (o.wbonk && o.wbonk < S.gt) o.wbonk = 0;
}
// ---------------------------------------------------------------- your blade goes through things that are not people
export function cut(S, c, reach) {
  const p = S.p;
  if (S.whid) reveal(S);
  if (!S.wst.length || (p.did && p.did.wst)) return;
  for (const q of S.wst) {
    if (q.gone || (q.k !== 'jar' && q.k !== 'bell' && q.k !== 'grass')) continue;
    const dx = q.x - p.x,
      dz = q.z - p.z,
      d = hyp(dx, dz),
      in1 = d < q.r + 0.3;
    if (
      d - q.r > reach ||
      (!in1 && Math.abs(Math.atan2(Math.sin(ang(dx, dz) - p.a), Math.cos(ang(dx, dz) - p.a))) > c.a / 2 + 0.2)
    )
      continue;
    if (p.did) p.did.wst = 1;
    if (q.k === 'grass') {
      q.r -= c.heavy ? 0.55 : 0.32;
      S.emit('wmown', { x: q.x, z: q.z, r: q.r, i: q.i });
      if (q.r < 0.8) q.gone = 1;
    } else if (q.k === 'jar') crack(S, q, p.a);
    else ring(S, q);
  }
}
export function crack(S, q, a) {
  if (q.gone) return;
  q.gone = 1;
  S.stop = Math.max(S.stop, 0.06);
  S.emit('wcrack', { x: q.x, z: q.z, w: q.w, a, i: q.i });
  const k = 1 + S.floor * 0.32;
  if (q.w === 'pot') {
    later(S, disc(q.x, q.z, 2.7), 0.16, 26 * k, 22, 'wpot', { how: 'tech', fire: 1 });
  } else if (q.w === 'lamp') {
    later(S, disc(q.x, q.z, 3.0), 0.2, 34 * k, 36, 'wlamp', { how: 'tech' });
  } else if (q.w === 'sheaf') {
    later(S, { t: 'line', x: q.x, z: q.z, a0: a, len: 5.6, w: 1.9 }, 0.3, 20 * k, 46, 'wsheaf', { how: 'tech', a });
  } else if (q.w === 'spool') {
    const L = S.enemies.filter((e) => S.alive(e) && inside({ x: q.x, z: q.z, r: 3.6 }, e.x, e.z, e.r));
    for (const e of L) {
      e.tied = S.gt + 7;
      e.slow = 3;
      if (!e.master && !e.elite && e.st !== 'broken') Object.assign(e, { st: 'stag', stagT: 1.0, t: 0, atk: null, y: 0 });
    }
    S.emit('tied', { L });
  }
}
export function ring(S, q) {
  const G0 = S.goal;
  if (q.rest > 0) return;
  q.rest = G0 && G0.k === 'vespers' ? 0.9 : 6.5;
  S.stop = Math.max(S.stop, 0.05);
  S.emit('wrung', { x: q.x, z: q.z, n: q.n, i: q.i });
  if (G0 && G0.bell) G0.bell = { i: q.n, t: S.gt };
  else if (G0 && G0.k === 'vespers') G0.rung = q.n;
  for (const e of S.enemies.slice()) {
    if (!S.alive(e) || hyp(e.x - q.x, e.z - q.z) > 5.4 + e.r || e.asleep) continue;
    if (!e.master && !e.elite && e.st !== 'broken') Object.assign(e, { st: 'stag', stagT: 1.15, t: 0, atk: null, y: 0 });
    S.hurt(e, 7, e.master || e.elite ? 16 : 12, ang(e.x - q.x, e.z - q.z), 'self');
  }
}
export { clamp as _c, off as _o };
