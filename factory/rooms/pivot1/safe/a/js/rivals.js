// The seven other houses. Same body, same rules, same actions as you; only the head is different. Owner: marchetti.
// Each has one job at a time: strip a building, wear what falls, grow legs, pick a fight, run home, mend.
import { G, W, CAP, clamp, dist, angDiff, yawTo, on, emit, note } from './state.js';
import { HOMES, inBuilding, cellPos, cellHit, ROOM } from './town.js';
import { settle as bare, makeRoom, grab, wear, worn, lit, mend, raiseLegs, LEGS, looseNear, trunksNear, buildingsNear, freeSocket } from './actions.js';
import { MOVES, T, attack, timed, stepAct, locomote, settle, breathe, weight, hostile, houses, nearPlayer, felled } from './combat.js';
import { launch } from './hurl.js';
import { sfx } from './audio.js';

const rnd = (a, b) => a + Math.random() * (b - a);
/** fight: picks fights. skill: dodges and punishes. brave: how dark it lets itself get. greedy: goes for the best dressed. grudge: how long it remembers. */
export const CAST = [
  { no: 3, name: 'Dagny', fight: 0.15, skill: 0.55, brave: 0.7, greedy: 0.1, grudge: 60, sign: '#7fe0c0', start: ['bed', 'kitchen', 'bed'] },
  { no: 7, name: 'Marlo', fight: 0.7, skill: 0.4, brave: 0.3, greedy: 0.9, grudge: 40, sign: '#ff5a3c', start: ['sign', 'bed', 'vault'] },
  { no: 9, name: 'Osk', fight: 0.3, skill: 0.5, brave: 0.9, greedy: 0.3, grudge: 200, sign: '#ffb43c', start: ['tank', 'boiler', 'bed', 'bed'] },
  { no: 11, name: 'Pim', fight: 0.1, skill: 0.35, brave: 0.2, greedy: 0.6, grudge: 30, sign: '#ffe27a', start: ['bed'] },
  { no: 16, name: 'Teodora', fight: 0.6, skill: 0.8, brave: 0.75, greedy: 0.6, grudge: 120, sign: '#b58cff', start: ['bed', 'bed', 'sign', 'vault'] },
  { no: 21, name: 'Hask', fight: 0.9, skill: 0.65, brave: 0.95, greedy: 0.7, grudge: 300, sign: '#38b6ff', start: ['boiler', 'sign', 'tank'] },
  { no: 28, name: 'Bettina', fight: 0.2, skill: 0.4, brave: 0.5, greedy: 0.3, grudge: 90, sign: '#ff8fc0', start: ['bed', 'kitchen', 'bed', 'bed'] },
];
function dress(b, types) { for (const t of types) { const s = freeSocket(b, t); if (s) { b.rooms[s] = makeRoom(t, b.name); } } }
export function init() {
  G.bots = CAST.map((c) => { const h = HOMES.find((q) => q.no === c.no), b = { id: 'h' + c.no, kind: 'house', bot: true, name: c.name, no: c.no, team: 'h' + c.no, r: 0.9, x: h.x, z: h.z, y: 0, yaw: rnd(-3, 3), home: { x: h.x, z: h.z }, cast: c, sign: c.sign, seed: Math.random(), pose: 'idle', p: 0, vx: 0, vz: 0, kx: 0, kz: 0, cool: rnd(0, 2), think: rnd(0, 3), job: null, foe: null, grudges: {} };
    bare(b, { oil: 100 }); dress(b, c.start); b.stirred = (by) => { if (by && by !== b && by.id) { b.grudges[by.id] = G.t; if (!b.foe || by === G.player) engage(b, by); } }; return b; });
  on('tornOff', ({ from, by }) => { if (from.grudges && by) from.grudges[by.id] = G.t + 60; });
}
const angry = (b, o) => b.grudges[o.id] !== undefined && G.t - b.grudges[o.id] < b.cast.grudge;
function engage(b, o) { if (b.dead || o.dead) return; if (b.foe !== o) { b.foe = o; b.foeT = G.t; b.cool = rnd(0.2, 0.7); emit('sizedUp', { house: b, foe: o }); if (nearPlayer(b, 40)) sfx('groan', { x: b.x, z: b.z }); } }
/** Would it start something with o? Nobody bothers a newcomer who has nothing worth taking. */
function wants(b, o) {
  if (!hostile(b, o) || o.boss) return false; if (angry(b, o)) return true; if (o === G.player && ((G.flags.step ?? 0) < 4 || G.mode !== 'play' || G.t < (o.safeUntil || 0))) return false;
  const gain = lit(o) - lit(b) * 0.5 + b.cast.greedy * 3, c = b.cast.fight; return b.hp > 60 && worn(b).length > 1 && worn(o).length > 0 && gain > 0 && Math.random() < c * 0.55;
}

// ---- walking. Whiskers against the bounding boxes of buildings; good enough for something this big
function walk(b, x, z, dt, speed = T.run, face = null) {
  const want = Math.atan2(x - b.x, z - b.z), ahead = Math.min(2.4, Math.hypot(x - b.x, z - b.z)); let go = want; const goal = inBuilding(x, z, 0.4);
  for (const off of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2.1, -2.1]) { const a = want + off * (b.side || 1), h = inBuilding(b.x + Math.sin(a) * ahead, b.z + Math.cos(a) * ahead, 0.8); if (!h || h === goal) { go = a; break; } }
  b.heading = b.heading === undefined ? go : b.heading + clamp(angDiff(b.heading, go), -2.6 * dt, 2.6 * dt); const s = speed / (1 + weight(b) * T.mass) * (1 + b.legs * 0.09) * (b.held ? 0.85 : 1);
  b.sp = (b.sp || 0) + (s - (b.sp || 0)) * Math.min(1, dt * 2.6); b.yaw += clamp(angDiff(b.yaw, face ?? b.heading), -2.6 * dt, 2.6 * dt); locomote(b, Math.sin(b.heading) * b.sp, Math.cos(b.heading) * b.sp, dt);
  if (Math.hypot(b.x - (b.lx ?? b.x), b.z - (b.lz ?? b.z)) < 0.25 * dt) { b.jam = (b.jam || 0) + dt; if (b.jam > 1.2) { b.side = -(b.side || 1); b.heading += rnd(1, 2.4) * b.side; b.jam = 0; b.jams = (b.jams || 0) + 1; } } else b.jam = 0; b.lx = b.x; b.lz = b.z; return Math.hypot(x - b.x, z - b.z);
}
const stand = (b, dt, face) => { b.sp = 0; if (face !== undefined) b.yaw += clamp(angDiff(b.yaw, face), -2.6 * dt, 2.6 * dt); locomote(b, 0, 0, dt); };
const swing = (b, name, o = {}) => { const mv = MOVES[name], pose = name === 'swing' ? 'heavy' : name; b.stam = Math.max(0, b.stam - mv.cost); if (nearPlayer(b, 30)) sfx('tell', { x: b.x, z: b.z }); attack(b, pose, mv, { w: Math.max(mv.w * 1.5, mv.heavy ? 1 : 0.55), track: 1.7, dmg: b.foe === G.player ? 0.72 : 0.9, ...o }); };
const hands = (b, thenWear) => attack(b, 'grab', MOVES.grab, { onLand: () => { const r = grab(b); if (typeof r === 'string') { b.miss = (b.miss || 0) + 1; return; } b.miss = 0; if (nearPlayer(b, 40)) sfx('grab', { x: b.x, z: b.z }); if (thenWear) b.wearNow = true; } });
const putOn = (b) => timed(b, 'wear', T.wearTime, { phased: T.wearAt, step: (c) => { if (c.done || c.t < T.wearTime * T.wearAt) return; c.done = true; const r = wear(b); if (typeof r === 'string') b.held = null; else if (nearPlayer(b, 40)) sfx('worn', { x: b.x, z: b.z }); b.wearNow = false; } });

// ---- fighting
function fight(b, dt) {
  const o = b.foe, d = dist(b, o), c = b.cast, face = yawTo(b, o); b.cool -= dt;
  if (o.dead || d > 34 || G.t - b.foeT > 75 && !angry(b, o)) { b.foe = null; return; } if (o === G.player && G.mode !== 'play') return stand(b, dt, face);
  const bright = lit(b); if (bright < 1 && b.hp < 100 * (1 - c.brave) + 12) { b.foe = null; b.job = { k: 'home', t: G.t }; b.scared = G.t + 25; return; }
  // somebody big is winding up at me: lurch, if I am any good
  const w = o.act; if (w?.type === 'atk' && w.phase === 0 && d < 4.2 && b.stam > 30 && w !== b.saw) { b.saw = w; if (Math.random() < c.skill * (w.mv.heavy ? 0.8 : 0.35)) { const s = Math.random() < 0.5 ? 1 : -1; b.stam -= T.dash.cost; if (nearPlayer(b, 40)) sfx('lurch', { x: b.x, z: b.z }); return timed(b, 'dash', T.dash.dur, { ...T.dash, dir: face + s * rnd(1.3, 2.2) }); } }
  if (o.down && worn(o).length && !b.held && d < 5) { if (d > 2.5) return void walk(b, o.x, o.z, dt, T.stride); b.yaw = face; return hands(b, true); }
  if (b.held) { if (b.wearNow || d < 3.2) return putOn(b); if (d > 5 && d < 17 && b.cool <= 0 && Math.abs(angDiff(b.yaw, face)) < 0.3) { b.cool = rnd(1.4, 2.6); return attack(b, 'hurl', MOVES.hurl, { w: MOVES.hurl.w * 1.6, track: 2, onStrike: () => { const l = launch(b, { x: o.x + (o.vx || 0) * 0.35, y: (o.y || 0) + (o.hip || 2) + 0.5, z: o.z + (o.vz || 0) * 0.35 }, b.yaw); if (l && nearPlayer(b, 60)) sfx('hurl', { x: b.x, z: b.z }); } }); } }
  if (d > 7 && !b.held && c.skill > 0.45 && b.cool < 0) { const l = looseNear(b.x, b.z, 2.6).find((q) => !q.fly); if (l) { b.yaw = yawTo(b, l); return hands(b, false); } }
  if (d > 2.9) return void walk(b, o.x, o.z, dt, d > 6 ? T.stride : T.run);
  if (b.cool > 0 || b.stam < 18) { const side = (b.seed > 0.5 ? 1 : -1) * 1.45, a = face + side + (d < 2.3 ? side * 0.6 : 0); return void walk(b, b.x + Math.sin(a) * 3, b.z + Math.cos(a) * 3, dt, T.run * 0.55, face); }
  b.yaw = face; const heavy = Math.random() < (o.down ? 0.7 : 0.3) && b.stam > 40; if (heavy) { swing(b, 'heavy'); b.cool = rnd(1.0, 2.0) - c.skill * 0.5; }
  else { swing(b, 'light1'); b.next = Math.random() < 0.35 + c.skill * 0.4 ? 'light2' : null; b.cool = rnd(0.7, 1.7) - c.skill * 0.4; }
}

// ---- living
const JOBS = {
  strip(b, j, dt) {                                                          // pick a room out of a building and take it home on your body
    const l = looseNear(b.x, b.z, 9).filter((q) => !q.fly && q.thing.k === 'room' && q.thing.hp > 15).sort((p, q) => dist(b, p) - dist(b, q))[0];
    if (j.wreck) { if (b.held) putOn(b); if (b.steel >= (LEGS[b.legs]?.steel || 0)) return true; } else { if (b.held) { putOn(b); return false; } if (worn(b).length >= CAP[b.legs] && !(l && l.thing.maxHp > 100)) return true; }
    if (l && !j.wreck) { const d = dist(b, l); if (d > 2.2) { walk(b, l.x, l.z, dt, T.run); if (G.t - j.t > 40) return true; } else { b.yaw = yawTo(b, l); if ((b.miss || 0) > 3) { b.miss = 0; l.thing.hp = 10; return true; } hands(b, true); } return false; }
    const B = W.buildings[j.b]; if (!B || B.awake || !Object.keys(B.cells).length || G.t - j.t > 90) return true; const c = Math.cos(B.yaw), s = Math.sin(B.yaw), off = B.d * 0.4 + 1.7, side = j.side ||= Math.random() < 0.5 ? 1 : -1, lx = j.lx ??= rnd(-0.35, 0.35) * B.w, x = B.x + lx * c + off * side * s, z = B.z - lx * s + off * side * c;
    if (!j.at && walk(b, x, z, dt) > 0.7) return false; j.at = true; const face = Math.atan2(B.x + lx * c - b.x, B.z - lx * s - b.z); b.aimY = (b.hip || 2) + (j.up ??= rnd(-0.5, 1.2)); const h = cellHit(b.x, b.z, face, 2.6, 0.7, b.aimY); if (!h) return true;
    stand(b, dt, face); if (Math.abs(angDiff(b.yaw, face)) < 0.2 && (j.wait = (j.wait ?? 0) - dt) <= 0) { swing(b, Math.random() < 0.3 ? 'heavy' : 'light1', { track: 0 }); j.wait = rnd(0.5, 1.4); } return false;
  },
  timber(b, j, dt) { const t = trunksNear(b.x, b.z, 30).sort((p, q) => dist(b, p) - dist(b, q))[0]; if (!t || G.t - j.t > 40 || b.timber >= (LEGS[b.legs]?.timber || 8) + 4) return true; walk(b, t.x + (t.x - b.x), t.z + (t.z - b.z), dt); return false; },      // walking through them is enough
  home(b, j, dt) { const d = walk(b, b.home.x, b.home.z, dt, b.scared > G.t ? T.stride : T.run); if (d < 1.5 || G.t - j.t > 50) { b.job = { k: 'rest', t: G.t }; } return false; },
  rest(b, j, dt) { stand(b, dt); if (b.timber < 4 && worn(b).some((s) => b.rooms[s].hp < 25)) b.timber += dt; if ((j.w = (j.w ?? 1.5) - dt) <= 0) { j.w = 1.6; if (mend(b) !== true) return true; } return G.t - j.t > 14; },
  roam(b, j, dt) { return walk(b, j.x, j.z, dt) < 2.2 || G.t - j.t > 30; },
  oil(b, j, dt) { b.oil = Math.min(100, b.oil + dt * 8); stand(b, dt); return b.oil > 90; },
};
function choose(b) {
  const L = LEGS[b.legs]; if (L && b.timber >= L.timber && b.steel >= L.steel && b.legs <= (G.player.legs || 0)) { raiseLegs(b); if (nearPlayer(b, 50)) sfx('legs', { x: b.x, z: b.z }); }
  if (b.oil < 12) return { k: 'oil' }; if (b.hp < 60 || worn(b).some((s) => b.rooms[s].hp < b.rooms[s].maxHp * 0.35) && b.timber >= 4) return { k: 'home' };
  const ahead = worn(b).length > worn(G.player).length + 2 + b.cast.greedy * 2;                       // they grow with you, the greedy ones a little faster
  if (!ahead && worn(b).length < CAP[b.legs] || (!ahead && L && b.steel < L.steel && Math.random() < 0.6)) { const near = buildingsNear(b.x, b.z, 34).filter((q) => q.kind !== 'hotel' && Object.keys(q.cells).length > q.total * 0.15).sort((p, q) => dist(b, p) + Math.random() * 14 - dist(b, q) - Math.random() * 14)[0]; if (near) return { k: 'strip', b: near.id, wreck: worn(b).length >= CAP[b.legs] }; }
  if (L && b.timber < L.timber && Math.random() < 0.7) return { k: 'timber' }; const R = 26, a = rnd(0, 6.28); return { k: 'roam', x: clamp(b.home.x + Math.sin(a) * R, -84, 84), z: clamp(b.home.z + Math.cos(a) * R, -84, 84) };
}
function back(b) { const c = b.cast; b.x = b.home.x + rnd(-2, 2); b.z = b.home.z + rnd(-2, 2); bare(b, { oil: 100, timber: b.timber, steel: b.steel }); dress(b, c.start.slice(0, 2)); Object.assign(b, { act: null, job: null, foe: null, pose: 'idle', p: 0, kx: 0, kz: 0, y: 0, fade: undefined, stirredAt: 0 }); }

export function update(dt) {
  for (const b of G.bots) {
    if (b.dead) { b.deadT = (b.deadT || 0) + dt; b.p = Math.min(1, b.deadT / 1.8); settle(b, dt); if (b.deadT > 45 && dist(b.home, G.player) > 18) back(b); continue; }
    b.state = b.foe ? 'fight' : 'calm'; if (b.act) { stepAct(b, dt); if (!b.act && b.next && b.foe && !b.foe.dead && dist(b, b.foe) < 3.2) { const n = b.next; b.next = null; swing(b, n); } }
    else if (b.foe) fight(b, dt);
    else {
      if ((b.think -= dt) < 0) { b.think = rnd(1.2, 2.6); if (!(b.scared > G.t)) { const o = houses().filter((q) => q !== b && !q.dead && dist(q, b) < 24 && wants(b, q)).sort((p, q) => dist(p, b) - dist(q, b))[0]; if (o) { engage(b, o); continue; } } }
      if (!b.job) { b.job = choose(b); b.job.t = G.t; } if (JOBS[b.job.k](b, b.job, dt)) b.job = null;
    }
    breathe(b, dt); settle(b, dt);
  }
}
export { ROOM, felled, cellPos };
