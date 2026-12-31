// Everything a house can do to the world, once each. Player and bots call the same functions. Owner: marchetti.
// A string back means "no, because ...". Nothing here draws, sounds or moves a body.
import { G, W, CUBE, SOCKETS, CAP, HIPS, now, clamp, dist, angDiff, yawTo, emit, note, nid } from './state.js';
import { ROOM, makeRoom, cellPos, cellHit, looseNear, trunksNear, buildingsNear, inBuilding } from './town.js';
export { cellHit, looseNear, trunksNear, buildingsNear, cellPos, makeRoom } from './town.js';

const rnd = (a, b) => a + Math.random() * (b - a), HOTEL_WAKES = 16;
export const worn = (a) => SOCKETS.filter((s) => a.rooms[s]);
export const lit = (a) => SOCKETS.filter((s) => a.rooms[s]?.lit).length;
export const hipOf = (a) => HIPS[a.legs || 0];

/** What every house starts as: a bare hut. */
export function settle(a, o = {}) { Object.assign(a, { rooms: {}, held: null, legs: 0, oil: 70, timber: 0, steel: 0, hp: 100, maxHp: 100, stam: 100, maxStam: 100, dead: false, down: false, dark: false }, o); a.hip = hipOf(a); return a; }

// ---- things coming loose ----
export function loosen(thing, x, y, z, vx = 0, vy = 0, vz = 0) {
  const l = { id: nid('l'), x, y, z, vx, vy, vz, rx: 0, ry: rnd(0, 6.28), rz: 0, sx: rnd(-2, 2), sz: rnd(-2, 2), thing, t: G.t }; W.loose[l.id] = l;
  const all = Object.values(W.loose); if (all.length > 70) { const p = G.player, far = all.filter((q) => q !== l && !q.fly).sort((a, b) => dist(b, p) - dist(a, p))[0]; if (far) delete W.loose[far.id]; }
  return l;
}
const falling = [];                          // cells about to follow the one below them down: {b, key, at, by, dx, dz}
function release(b, key, by, dx = 0, dz = 0, push = 2.4) {
  const room = b.cells[key]; if (!room) return null; const q = cellPos(b, key); delete b.cells[key];
  room.hp = Math.max(8, room.hp); const l = loosen(room, q.x, q.y, q.z, dx * push + rnd(-0.5, 0.5), rnd(0.4, 1.6), dz * push + rnd(-0.5, 0.5));
  emit('cellOff', { b, key, loose: l, by });
  const up = `${q.i},${q.j + 1},${q.k}`; if (b.cells[up]) falling.push({ b, key: up, at: G.t + 0.16, by, dx, dz });
  const gone = 1 - Object.keys(b.cells).length / b.total; if (b.kind === 'hotel' && !b.woke && b.total - Object.keys(b.cells).length >= HOTEL_WAKES) { b.woke = true; note('The Grand Hotel stood up'); emit('hotelWakes', { b, by }); }
  if (gone > 0.98 && !b.flat) { b.flat = true; note(`${by?.name || 'The sea'} flattened ${b.name}`); emit('flattened', { b, by }); }
  return l;
}
export function hitBuilding(b, key, dmg, by, { dx = 0, dz = 0, heavy = false } = {}) {
  const room = b?.cells[key]; if (!room) return null;
  room.hp -= dmg; const broke = room.hp <= 0; if (broke) room.hp = room.maxHp * 0.7; else if (Math.random() < 0.35) room.lit = !room.lit;
  if (by) by.steel += broke ? 1 : 0;
  const loose = broke ? release(b, key, by, dx, dz, heavy ? 4.2 : 2.6) : null; emit('hitCell', { b, key, room, by, broke, loose, heavy }); return { room, broke, loose };
}
export function hitTrunk(t, dmg, by) { t.hp -= dmg; if (t.hp > 0) return { broke: false }; t.down = now(); t.fallYaw = by ? yawTo(by, t) : 0; if (by) by.timber += 3; emit('trunkDown', { trunk: t, by }); return { broke: true }; }
/** Rubble: smashing a loose room pays, and it is gone. */
export function smash(l, by) { const T = l.thing; delete W.loose[l.id]; if (by) { by.timber += 2; by.steel += T.type === 'vault' ? 8 : 2; if (T.type === 'boiler') by.oil = Math.min(100, by.oil + 20); } emit('smashed', { loose: l, by }); }

// ---- hitting a house ----
const FACE = { chest: 0, armR: -0.8, armL: 0.8, shoulderR: -1.3, shoulderL: 1.3, hipR: -1.7, hipL: 1.7, back: Math.PI, roof: 0.3, crown: 0.6 };   // where each room faces, radians from the front
/** The room nearest to where the blow lands takes it. Dark rooms stop half. Only a bare side lets the hut be hit. */
export function hitHouse(a, dmg, by, { heavy = false, x, z, y } = {}) {
  if (a.dead) return null; const from = x !== undefined ? { x, z } : by || a, ang = angDiff(a.yaw, yawTo(a, from));
  let s = null, bs = 1.25; for (const k of SOCKETS) { const r = a.rooms[k]; if (!r) continue; const d = Math.abs(angDiff(FACE[k], ang)) + (k === 'roof' || k === 'crown' ? (heavy ? -0.2 : 0.55) : 0); if (d < bs) { bs = d; s = k; } }
  const room = s && a.rooms[s], out = { socket: s, room, broke: false, core: 0 };
  if (room) { const soak = room.lit && !a.dark ? 1 : 0.5; room.hp -= dmg * soak; out.core = Math.round(dmg * (1 - soak)); if (room.hp < room.maxHp * 0.4) room.lit = false; if (room.hp <= 0) { out.broke = true; knock(a, s, by); } else emit('hitRoom', { house: a, socket: s, room, by }); }
  else out.core = dmg;
  a.hp -= out.core; if (a.hp <= 0) { a.hp = 0; fall(a, by); } return out;
}
function socketPos(a, s) { const h = a.hip || 2, y = { roof: 1.6, crown: 2.4, shoulderL: 1.1, shoulderR: 1.1, back: 0.5, chest: 0.5, hipL: -0.2, hipR: -0.2, armL: 0.4, armR: 0.4 }[s], f = a.yaw + FACE[s], r = s === 'roof' || s === 'crown' ? 0 : 1.1; return { x: a.x + Math.sin(f) * r, y: (a.y || 0) + h + y, z: a.z + Math.cos(f) * r }; }
/** Knocks a room off a house and leaves it in the water, hurt and dark. */
export function knock(a, s, by) {
  const room = a.rooms[s]; if (!room) return null; delete a.rooms[s]; room.hp = Math.max(room.hp, room.maxHp * 0.35); room.lit = false; room.from = a.name;
  const p = socketPos(a, s), dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz) || 1, l = loosen(room, p.x, p.y, p.z, dx / d * 3, 2.2, dz / d * 3); emit('roomOff', { house: a, socket: s, loose: l, by }); return l;
}
export function fall(a, by) {
  if (a.dead) return; a.dead = true; a.down = false; for (const s of worn(a)) knock(a, s, by); if (a.held) drop(a); if (by && by !== a) { by.timber += Math.floor(a.timber / 2); by.steel += Math.floor(a.steel / 2); by.felled = (by.felled || 0) + 1; }
  a.timber = Math.ceil(a.timber / 2); a.steel = Math.ceil(a.steel / 2); note(by && by !== a ? `${by.name}, number ${by.no}, brought down ${a.name}, number ${a.no}` : `${a.name}, number ${a.no}, went down`); emit('felled', { house: a, by });
}

// ---- hands ----
const REACH = 2.9;
/** What use would take right now, best first. Voss may show it; grab() takes it. */
export function reachable(a, yaw = a.yaw) {
  let best = null, bs = 3.4; const see = (x, z, kind, ref, bias = 0) => { const d = Math.hypot(x - a.x, z - a.z), s = d + Math.abs(angDiff(yaw, Math.atan2(x - a.x, z - a.z))) * 0.9 + bias; if (d < REACH && s < bs) { bs = s; best = { kind, ref, x, z }; } };
  for (const l of looseNear(a.x, a.z, REACH)) if (!l.fly) see(l.x, l.z, 'loose', l, -0.8);
  for (const e of [G.player, ...G.bots]) if (e && e !== a && !e.dead && (e.down || e.act?.name === 'stagger') && worn(e).length) see(e.x, e.z, 'house', e, -0.4);
  for (const t of trunksNear(a.x, a.z, REACH)) see(t.x, t.z, 'trunk', t, 0.5);
  if (!best) { const c = cellHit(a.x, a.z, yaw, 2.4, 0.6, (a.hip || 2) + 0.4); if (c && c.room.hp < c.room.maxHp * 0.45 * (c.b.kind === 'hotel' ? 0.8 : 1)) best = { kind: 'cell', ref: c, x: c.x, z: c.z }; }
  return best;
}
export function grab(a, yaw = a.yaw) {
  if (a.held) return 'Your hands are full'; const r = reachable(a, yaw); if (!r) return 'Nothing loose to grab. Hit something'; let thing = null;
  if (r.kind === 'loose') { thing = r.ref.thing; delete W.loose[r.ref.id]; }
  else if (r.kind === 'trunk') { r.ref.down = now(); r.ref.taken = true; thing = { id: r.ref.id, k: 'trunk', type: 'trunk', hp: 40, maxHp: 40, lit: false, from: '' }; emit('trunkDown', { trunk: r.ref, by: a, taken: true }); }
  else if (r.kind === 'cell') { const l = release(r.ref.b, r.ref.key, a); if (l) { thing = l.thing; thing.hp = Math.max(thing.hp, thing.maxHp * 0.7); delete W.loose[l.id]; } }
  else if (r.kind === 'house') { const e = r.ref, s = worn(e).sort((p, q) => e.rooms[q].hp - e.rooms[p].hp)[0]; thing = e.rooms[s]; delete e.rooms[s]; thing.from = e.name; emit('tornOff', { from: e, by: a, room: thing, socket: s }); note(`${a.name}, number ${a.no}, tore a ${ROOM[thing.type].name.toLowerCase()} off ${e.name}`); }
  if (!thing) return 'It slipped'; a.held = thing; emit('grabbed', { house: a, thing }); return thing;
}
const WANT = ['roof', 'chest', 'shoulderL', 'shoulderR', 'back', 'crown', 'hipL', 'hipR', 'armR', 'armL'];
export const freeSocket = (a, type) => (type === 'sign' ? ['armR', 'armL'] : []).concat(WANT).find((s) => !a.rooms[s] && (s !== 'crown' || a.rooms.roof)) || null;
export function wear(a, socket) {
  const T = a.held; if (!T) return 'Your hands are empty'; if (T.k !== 'room') return 'You can throw that, not wear it';
  if (!socket && worn(a).length >= CAP[a.legs]) { const worst = worn(a).sort((p, q) => a.rooms[p].hp - a.rooms[q].hp)[0]; if (a.rooms[worst].hp >= T.hp) return a.legs < 2 ? 'Your legs will not carry more. Raise them' : 'No room left on you'; knock(a, worst, a); socket = worst; }
  const s = socket || freeSocket(a, T.type); if (!s) return 'No room left on you'; if (a.rooms[s]) knock(a, s, a);
  a.rooms[s] = T; a.held = null; T.lit = !a.dark; if (T.type === 'boiler') a.oil = Math.min(100, a.oil + 40); emit('worn', { house: a, socket: s, room: T }); return s;
}
/** Leaves the hands. Voss flies the result (fly: true) and calls hitHouse, hitBuilding or smash where it lands. */
export function hurl(a, yaw = a.yaw, speed = 17, lift = 3) {
  const T = a.held; if (!T) return 'Your hands are empty'; a.held = null; const h = (a.y || 0) + (a.hip || 2) + 0.7, l = loosen(T, a.x + Math.sin(yaw) * 1.3, h, a.z + Math.cos(yaw) * 1.3, Math.sin(yaw) * speed, lift, Math.cos(yaw) * speed); l.fly = true; l.by = a.id; emit('hurled', { house: a, loose: l }); return l;
}
export function drop(a, s) { if (s) return knock(a, s, a); const T = a.held; if (!T) return null; a.held = null; return loosen(T, a.x + Math.sin(a.yaw) * 1.4, (a.hip || 2), a.z + Math.cos(a.yaw) * 1.4); }

// ---- keeping yourself ----
export const MEND = { timber: 4 }, LEGS = [{ timber: 18, steel: 14 }, { timber: 40, steel: 36 }];
export function mend(a) {
  const hurt = worn(a).filter((s) => a.rooms[s].hp < a.rooms[s].maxHp - 1 || !a.rooms[s].lit).sort((p, q) => a.rooms[p].hp / a.rooms[p].maxHp - a.rooms[q].hp / a.rooms[q].maxHp)[0], core = a.hp < a.maxHp * 0.7;
  if (!hurt && a.hp >= a.maxHp) return 'Nothing to mend'; if (a.timber < MEND.timber) return `Needs ${MEND.timber} timber. Knock down trunks`; a.timber -= MEND.timber;
  if (core || !hurt) a.hp = Math.min(a.maxHp, a.hp + 35); else { const r = a.rooms[hurt]; r.hp = Math.min(r.maxHp, r.hp + r.maxHp * 0.5); r.lit = !a.dark; } emit('mended', { house: a, socket: core ? null : hurt }); return true;
}
export function raiseLegs(a) {
  if (a.legs >= 2) return 'These are the longest legs there are'; const c = LEGS[a.legs]; if (a.timber < c.timber || a.steel < c.steel) return `Longer legs need ${c.timber} timber and ${c.steel} steel`;
  a.timber -= c.timber; a.steel -= c.steel; a.legs++; emit('legs', { house: a }); return true;                                  // hip follows in update
}

// ---- the world moving by itself ----
export function init() {}
let slow = 0;
export function update(dt) {
  for (let i = falling.length - 1; i >= 0; i--) { const f = falling[i]; if (G.t < f.at) continue; falling.splice(i, 1); const [x, j, z] = f.key.split(',').map(Number); if (!f.b.cells[f.key] || f.b.cells[`${x},${j - 1},${z}`]) continue; const r = f.b.cells[f.key]; r.hp = r.maxHp * 0.55; release(f.b, f.key, f.by, f.dx * 0.5, f.dz * 0.5, 1.6); }
  for (const id in W.loose) {
    const l = W.loose[id]; if (l.fly || l.still) continue; const floor = CUBE * 0.42, wet = l.y < G.water;
    l.vy -= (wet ? 3 : 11) * dt; const k = Math.exp(-(wet ? 3.2 : 0.3) * dt); l.vx *= k; l.vz *= k; if (wet) { l.vy *= k; l.sx *= k; l.sz *= k; }
    const was = l.y; l.x += l.vx * dt; l.y += l.vy * dt; l.z += l.vz * dt; l.rx += l.sx * dt; l.rz += l.sz * dt; if (was >= G.water && l.y < G.water) emit('splash', { x: l.x, z: l.z, v: Math.abs(l.vy), loose: l });
    if (l.y < floor) { l.y = floor; if (l.vy < -3) l.vy *= -0.18; else { l.vy = 0; const q = Math.PI / 2; l.rx += (Math.round(l.rx / q) * q - l.rx) * Math.min(1, dt * 6); l.rz += (Math.round(l.rz / q) * q - l.rz) * Math.min(1, dt * 6); if (Math.hypot(l.vx, l.vz) < 0.05 && Math.abs(l.rx / q - Math.round(l.rx / q)) < 0.02) l.still = true; } }
  }
  const all = [G.player, ...G.bots]; for (const a of all) if (a?.rooms) a.hip += (hipOf(a) - a.hip) * Math.min(1, dt * 1.5);
  if ((slow += dt) < 0.5) return; const s = slow; slow = 0;
  for (const a of all) {
    if (!a?.rooms || a.dead || (a === G.player && G.mode === 'title')) continue; const has = (t) => worn(a).filter((q) => a.rooms[q].type === t).length;
    a.oil = clamp(a.oil - s * (0.16 + 0.03 * worn(a).length) / (1 + has('boiler')), 0, 100); const dark = a.oil <= 0;                       // about eight minutes of light, longer with a boiler
    if (dark !== a.dark) { a.dark = dark; for (const q of worn(a)) a.rooms[q].lit = !dark && a.rooms[q].hp > a.rooms[q].maxHp * 0.4; emit(dark ? 'lightsOut' : 'lightsOn', { house: a }); }
    a.breath = 1 + 0.35 * has('boiler'); a.weight = worn(a).reduce((n, q) => n + (a.rooms[q].type === 'tank' ? 2 : 1), 0); a.punch = ['armL', 'armR'].reduce((n, q) => n + (a.rooms[q]?.type === 'sign' ? 0.35 : 0), 1);
    if (has('kitchen')) for (const q of worn(a)) { const r = a.rooms[q]; r.hp = Math.min(r.maxHp, r.hp + 0.7 * s * has('kitchen')); }
    if (!dark && a.hp < a.maxHp && G.t - (a.hurtAt ?? -99) > 12) a.hp = Math.min(a.maxHp, a.hp + 1.2 * s);
    // the tide: whatever hangs under water goes dark and rots; low rooms go first, so long legs are the cure
    for (const q of ['hipL', 'hipR', 'chest', 'back']) { const r = a.rooms[q]; if (r && socketPos(a, q).y - CUBE / 2 < G.water) { r.lit = false; r.hp -= 2.5 * s; if (r.hp <= 0) knock(a, q, null); } }
  }
  for (const id in W.trunks) { const t = W.trunks[id]; if (t.down && now() - t.down > 5 * 60e3 && dist(t, G.player) > 22) { t.down = false; t.taken = false; t.hp = 30; emit('trunkBack', { trunk: t }); } }
}
