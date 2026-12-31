// House boats. Owner: castellan. A house is one offset {x, y, z}: it moves and rises, it never turns.
// The truth about a piece is P.l, its place in the house. P.x P.y P.z are world coordinates for everybody to read,
// rewritten here after every move and by nobody else. Boxes aboard work the same way (B.on = plot, B.l).
// Order in a frame: water and lines push, houses move, everybody standing on one is carried exactly, then people walk.
import { G, W, clamp, emit, on } from './state.js';
import * as nav from './nav.js';
import { groundAt } from './world-ground.js';
import { deckAt as hotelAt } from './map.js';
import * as base from './base.js';

export const CELL = 3, TOP = 0.25;                           // a foundation's walking surface over the house origin
const FREE = 0.55, DRUM = 0.08, HALF = Math.PI / 2;          // origin over the water when afloat, over the sand when not
const GRAV = 9, MAXV = 7, EDGE = 186;
let tide = { at: () => -99, current: () => ({ x: 0, z: 0 }), phase: () => ({ name: 'low', left: 1e9, n: 0 }), land: null };
import('./tide.js').then((m) => { tide = { ...tide, ...m }; }).catch(() => {});

export const list = () => Object.values(W.houses ||= {});
export const houses = list;                                   // the name links.js can carry
export const house = (plot) => (W.houses ||= {})[plot] || null;
export const toWorld = (h, x, y, z) => ({ x: h.x + x, y: h.y + y, z: h.z + z });
export const toLocal = (h, x, y, z) => ({ x: x - h.x, y: y - h.y, z: z - h.z });
const cellKey = (x, z) => Math.round(x / CELL) + ',' + Math.round(z / CELL);
const live = (h) => h._cells || (rebuild(h.plot), h._cells);

/** The house whose deck lies under or over x,z, or null. */
export function houseAt(x, z) { for (const h of list()) { const b = live(h) && h._b; if (x < h.x + b.x0 || x > h.x + b.x1 || z < h.z + b.z0 || z > h.z + b.z1) continue; if (h._cells.has(cellKey(x - h.x, z - h.z))) return h; } return null; }
/** Height of the deck there, or -99. */
export function deckAt(x, z) { const h = houseAt(x, z); return h ? h.y + TOP : -99; }
/** World box round everything the house stands on. */
export function bounds(h) { live(h); const b = h._b; return { x0: h.x + b.x0, x1: h.x + b.x1, z0: h.z + b.z0, z1: h.z + b.z1, y0: h.y, y1: h.y + 3.5, y: h.y, cx: h.x + (b.x0 + b.x1) / 2, cz: h.z + (b.z0 + b.z1) / 2 }; }
/** In tonnes, more or less. A small scrap hut is about 6. */
export function mass(h) { live(h); return h._m; }
/** A shove from a line, the sea or a man, in kilonewtons for this frame. */
export function push(h, fx, fz) { h._fx = (h._fx || 0) + fx; h._fz = (h._fz || 0) + fz; }

/** Call after pieces of a house came or went. base.js does. */
export function rebuild(plot) {
  const h = house(plot); if (!h) return;
  const cells = new Set(), walls = [], b = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; let m = 1.5;
  for (const p of Object.values(W.pieces)) {
    if (p.plot !== +plot || !p.l) continue; m += (p.k === 'foundation' ? 1.1 : .45) * (1 + (p.tier || 0) * .8);
    if (p.k === 'foundation') { cells.add(cellKey(p.l.x, p.l.z)); b.x0 = Math.min(b.x0, p.l.x - 1.5); b.x1 = Math.max(b.x1, p.l.x + 1.5); b.z0 = Math.min(b.z0, p.l.z - 1.5); b.z1 = Math.max(b.z1, p.l.z + 1.5); }
    for (const s of base.solidsOf(p)) walls.push(s);
  }
  if (!cells.size) { h._cells = cells; h._b = { x0: 0, x1: 0, z0: 0, z1: 0 }; h._walls = []; h._m = 1; drop(h); return; }
  h._cells = cells; h._list = [...cells].map((k) => k.split(',').map((v) => v * CELL)); h._walls = walls; h._b = b; h._m = m; h.w = b.x1 - b.x0; h.d = b.z1 - b.z0;
  if (h.state === 'aground') { unroot(h); root(h); }
}
function drop(h) { unroot(h); if (W.houses[h.plot] === h) { delete W.houses[h.plot]; emit('houseLost', { h }); } }

// ---------- aground a house is part of the ground: its walls are nav solids and paths know them. Afloat it is on its own.
function root(h) { h._s = h._walls.map((s) => nav.addSolid({ x: h.x + s.x, z: h.z + s.z, ...(s.r ? { r: s.r } : { hx: s.hx, hz: s.hz, yaw: s.yaw }), y0: h.y + s.y0, y1: h.y + s.y1, ...(s.door ? { door: s.door } : {}), piece: s.piece })); nav.touch?.(h.x + (h._b.x0 + h._b.x1) / 2, h.z + (h._b.z0 + h._b.z1) / 2, Math.max(h.w, h.d) / 2 + 2); }
function unroot(h) { if (!h._s) return; h._s.forEach(nav.removeSolid); h._s = null; const b = h._b; if (b) nav.touch?.(h.x + (b.x0 + b.x1) / 2, h.z + (b.z0 + b.z1) / 2, Math.max(h.w || 3, h.d || 3) / 2 + 2); }
/** Keeps a body out of the walls of houses that float. nav.collide calls it through floors.push. */
export function pushOut(p, r = .45) {
  for (const h of list()) {
    if (h.state !== 'afloat' || !h._b) continue; const x = p.x - h.x, z = p.z - h.z, b = h._b; if (x < b.x0 - 1 || x > b.x1 + 1 || z < b.z0 - 1 || z > b.z1 + 1) continue; const y = (p.y ?? h.y) - h.y;
    for (let k = 0; k < 2; k++) for (const s of h._walls) {
      if (y > s.y1 - .1 || y + 1.7 < s.y0) continue; const dx = p.x - h.x - s.x, dz = p.z - h.z - s.z;
      if (s.r) { const d = Math.hypot(dx, dz), m = s.r + r; if (d < m) { const q = d || 1; p.x += dx / q * (m - d); p.z += dz / q * (m - d); } continue; }
      const odd = Math.abs(Math.sin(s.yaw || 0)) > .5, ex = (odd ? s.hz : s.hx) + r - Math.abs(dx), ez = (odd ? s.hx : s.hz) + r - Math.abs(dz); if (ex <= 0 || ez <= 0) continue;
      if (ex < ez) p.x += dx < 0 ? -ex : ex; else p.z += dz < 0 ? -ez : ez;
    }
  }
}

/** Writes world coordinates into everything aboard. */
function place(h) {
  h._p = [h.x, h.y, h.z];                                      // where everything aboard thinks the house is
  for (const p of Object.values(W.pieces)) if (p.plot === h.plot && p.l) { p.x = h.x + p.l.x; p.y = h.y + p.l.y; p.z = h.z + p.l.z; }
  for (const b of Object.values(W.boxes)) if (b.on === h.plot && b.l) { b.x = h.x + b.l.x; b.y = h.y + b.l.y; b.z = h.z + b.l.z; }
  for (const a of [G.player, ...G.enemies]) if (a?.bed && a.bed.on === h.plot) { const p = W.pieces[a.bed.id]; if (p) { a.bed.x = p.x; a.bed.z = p.z; } }
}
/** A box somebody dropped on a deck belongs to that deck until somebody takes it. */
export function stow(b) { const h = houseAt(b.x, b.z); if (h && Math.abs((b.y ?? h.y) - h.y - TOP) < 1.4) { b.on = h.plot; b.l = { x: b.x - h.x, y: TOP, z: b.z - h.z }; b.y = h.y + TOP; } return b; }

/** Off the deck again: somebody hauled it away or it went over the side. */
export function unstow(b) { b.on = null; delete b.l; return b; }

const under = (h, x, z) => { let g = -99; for (const [cx, cz] of h._list || []) for (const [a, b] of [[0, 0], [-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) g = Math.max(g, ground(x + cx + a, z + cz + b)); return g; };
const ground = (x, z) => Math.max(groundAt(x, z), hotelAt(x, z));                 // never nav.heightAt here: that one knows our own decks
/** Would the hull stand in rock, land or a building there? */
function stuck(h, x, z) {
  if (under(h, x, z) > h.y + .25) return true;
  for (const [cx, cz] of h._list || []) { const s = nav.solidAt(x + cx, z + cz, 1.45); if (s && !s.piece && !s.node && (s.y1 ?? ground(s.x, s.z) + 3) > h.y - DRUM) return true; }
  return false;
}

/** An empty raft for a plot at x,z. Pieces come from base.furnish or base.place. */
export function begin(plot, x, z, name = '') {
  const h = (W.houses ||= {})[plot] = { plot: +plot, name, x, y: 0, z, vx: 0, vz: 0, state: 'aground', w: 3, d: 3, look: +plot }; h._cells = new Set(['0,0']); h._list = [[0, 0]]; h._walls = []; h._b = { x0: -1.5, x1: 1.5, z0: -1.5, z1: 1.5 }; h._m = 2; h.y = ground(x, z) + DRUM; return h;
}
/** A furnished hut on drums. Returns the house. Eight shapes, so you can tell whose it is from far off. */
export function starter(plot, x, z, owner = {}, style = plot) {
  const h = begin(plot, x, z, owner.name || ''); base.furnish(h, owner, style); rebuild(plot); h.y = under(h, x, z) + DRUM; place(h); unroot(h); root(h); return h;
}

/** Puts a house on the ground somewhere else, everything aboard included. */
export function setDown(h, x, z) { live(h); unroot(h); h.x = x; h.z = z; h.state = 'afloat'; land(h); h._q = null; }
/** The nearest standing room aboard: what a line does with you at the end of the pull. */
export function board(a, h, at = a) {
  let best = null, bs = 1e9; for (const [cx, cz] of (live(h), h._list || [])) for (const [i, j] of [[0, 0], [.95, 0], [-.95, 0], [0, .95], [0, -.95]]) { const x = cx + i, z = cz + j; if (h._walls.some((s) => !s.door && (s.r ? Math.hypot(s.x - x, s.z - z) < s.r + .4 : Math.abs(s.x - x) < (Math.abs(Math.sin(s.yaw)) > .5 ? s.hz : s.hx) + .4 && Math.abs(s.z - z) < (Math.abs(Math.sin(s.yaw)) > .5 ? s.hx : s.hz) + .4))) continue; const roofed = base.roofAt(h, cx, cz) ? 3 : 0, d = Math.hypot(h.x + x - at.x, h.z + z - at.z) + roofed; if (d < bs) { bs = d; best = { x, z }; } }
  if (!best) return false; a.x = h.x + best.x; a.z = h.z + best.z; a.y = h.y + TOP; a._cx = a.x; a._cz = a.z; a.vy = 0; a.swim = false; if (a.deck !== h.plot) { a.deck = h.plot; emit('boarded', { actor: a, plot: h.plot }); } return true;
}
function lift(h) { h.state = 'afloat'; h._vy = .4; h._goal = null; unroot(h); emit('lifted', { h }); }
function land(h) {
  h._q ||= h._p; h.state = 'aground'; h.vx = h.vz = 0; h._vy = 0; h._goal = null; h.y = under(h, h.x, h.z) + DRUM; const b = bounds(h); flatten(b); place(h); root(h); emit('landed', { h });
}
/** Trunks, barrels and bushes under a house that comes down are gone until they grow back. */
function flatten(b) { for (const n of Object.values(W.nodes)) if (n.hp > 0 && n.x > b.x0 - .6 && n.x < b.x1 + .6 && n.z > b.z0 - .6 && n.z < b.z1 + .6) { n.hp = 0; n.hitT = 1; n.back = Date.now() + 8 * 60e3; } }

function move(h, dt) {
  const water = tide.at(h.x, h.z), bed = under(h, h.x, h.z), floats = water > bed + .35;
  if (h.state === 'aground') { h.vx = h.vz = 0; if (floats) lift(h); else { h._fx = h._fz = 0; return; } }
  // up and down: a soft spring towards the waterline, never through the ground
  const want = Math.max(water + FREE - Math.min(.36, (h.holes?.length || 0) * .09), bed + DRUM); h._vy = (h._vy || 0) + ((want - h.y) * 7 - (h._vy || 0) * 3.2) * dt; h._vy = clamp(h._vy, -4, 6); h.y += h._vy * dt; if (h.y < bed + DRUM) { h.y = bed + DRUM; h._vy = Math.max(0, h._vy); }
  // along: the current drags, lines and shoves pull, the hull resists
  const c = tide.current(h.x, h.z) || { x: 0, z: 0 }, m = mass(h), p = tide.phase(), depth = water - bed;
  if (p.name === 'ebb' && depth < 2.2) { if (!h._goal && tide.land) h._goal = tide.land(h.x, h.z, list().filter((o) => o !== h).map((o) => o._goal || o), Math.max(h.w, h.d) / 2); const g = h._goal; if (g) { c.x = clamp((g.x - h.x) * .9, -4, 4); c.z = clamp((g.z - h.z) * .9, -4, 4); } }
  const drag = .55 + (depth < .5 ? 2 : 0); h.vx += ((c.x - h.vx) * drag + (h._fx || 0) / m) * dt; h.vz += ((c.z - h.vz) * drag + (h._fz || 0) / m) * dt; h._fx = h._fz = 0;
  const v = Math.hypot(h.vx, h.vz); if (v > MAXV) { h.vx *= MAXV / v; h.vz *= MAXV / v; }
  const nx = h.x + h.vx * dt, nz = h.z + h.vz * dt;
  if (!stuck(h, nx, nz)) { h.x = nx; h.z = nz; } else if (stuck(h, h.x, h.z)) { h.x = nx; h.z = nz; }                       // already in it: let it work itself free
  else { const hit = v; if (!stuck(h, nx, h.z)) { h.x = nx; h.vz *= -.3; } else if (!stuck(h, h.x, nz)) { h.z = nz; h.vx *= -.3; } else { h.vx *= -.3; h.vz *= -.3; } if (hit > 2.4) knock(h, null, hit, nx, nz); }
  if (Math.abs(h.x) > EDGE) { h.x = Math.sign(h.x) * EDGE; h.vx *= -.4; } if (Math.abs(h.z) > EDGE) { h.z = Math.sign(h.z) * EDGE; h.vz *= -.4; }
  if (!floats && h.y <= bed + DRUM + .06 && Math.hypot(h.vx, h.vz) < 1.5) land(h);
}

// ---------- two hulls: cell against cell, so an L-shaped house has a real corner to catch
function meet(a, b) {
  if (a.state !== 'afloat' && b.state !== 'afloat') return; if (Math.abs(a.y - b.y) > 2.6) return; const A = bounds(a), B = bounds(b); if (A.x0 > B.x1 || B.x0 > A.x1 || A.z0 > B.z1 || B.z0 > A.z1) return;
  let px = 0, pz = 0, best = 0, at = null;
  for (const [ax, az] of a._list) for (const [bx, bz] of b._list) {
    const dx = b.x + bx - a.x - ax, dz = b.z + bz - a.z - az, ox = CELL - Math.abs(dx), oz = CELL - Math.abs(dz); if (ox <= 0 || oz <= 0) continue; const d = Math.min(ox, oz); if (d <= best) continue;
    best = d; at = { x: a.x + ax + dx / 2, z: a.z + az + dz / 2 }; if (ox < oz) { px = Math.sign(dx || 1) * ox; pz = 0; } else { px = 0; pz = Math.sign(dz || 1) * oz; }
  }
  if (!best) return; const fa = a.state === 'afloat' ? 1 / mass(a) : 0, fb = b.state === 'afloat' ? 1 / mass(b) : 0, f = fa + fb || 1, nx = Math.sign(px), nz = Math.sign(pz);
  a.x -= px * fa / f; a.z -= pz * fa / f; b.x += px * fb / f; b.z += pz * fb / f;
  const rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (rel <= 0) return; const j = 1.2 * rel / f; a.vx -= j * fa * nx; a.vz -= j * fa * nz; b.vx += j * fb * nx; b.vz += j * fb * nz;
  if (rel > .5) knock(a, b, rel, at.x, at.z);
}
const lastKnock = new Map(), BREAKS = { wall: 1, doorway: 1, door: 1, roof: 1 };             // never the crate: what you own is not lost to a bump
/** Hulls touched. Above a walking pace something breaks: the walls nearest the touch, on both sides, the heavier house less. */
function knock(a, b, speed, x, z) {
  const k = a.plot + '|' + (b?.plot ?? 'rock'); if (G.t - (lastKnock.get(k) ?? -9) < .7) return; lastKnock.set(k, G.t); emit('bump', { a, b, speed, x, z });
  if (speed < 2) return; const by = (h) => ({ id: 'house' + h.plot, plot: h.plot, name: h.name, bump: true });
  for (const [h, o] of [[a, b], [b, a]]) { if (!h) continue; const d = (Math.min(speed, 5.5) - 1.6) * 55 * (o ? clamp(mass(o) / mass(h), .4, 2.2) : 1), near = Object.values(W.pieces).filter((p) => p.plot === h.plot && BREAKS[p.k]).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z)).slice(0, 2); near.forEach((p, i) => base.damagePiece(o ? by(o) : null, p, d / (i + 1), 'hull')); }
}

export function init() {
  nav.floors.at = deckAt; nav.floors.push = pushOut; W.houses ||= {}; for (const h of list()) { rebuild(h.plot); place(h); }
}
/** Runs before anybody walks. */
export function update(dt) {
  dt = Math.min(dt, .1); const L = list(); if (!L.length) return; for (const h of L) { live(h); if (!h._p) place(h); }
  for (const h of L) if (W.houses[h.plot] === h) move(h, dt);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) meet(L[i], L[j]);
  const moved = new Map(); for (const h of L) { const [x, y, z] = h._q || h._p; h._q = null; if (h.x !== x || h.y !== y || h.z !== z) { if (h.state === 'aground' && h._s && (h.x !== h._p[0] || h.z !== h._p[2])) { unroot(h); place(h); root(h); } else place(h); moved.set(h.plot, [h.x - x, h.y - y, h.z - z]); } }   // measured from where the riders were left, so a shove from the hotel counts too
  for (const a of [G.player, ...G.enemies]) {
    if (!a || a.hidden && !a.deck) continue; const d = a.deck != null && moved.get(a.deck);
    if (d) { a.x += d[0]; a.y += d[1]; a.z += d[2]; if (a._cx !== undefined) { a._cx += d[0]; a._cz += d[2]; } }
    const h = houseAt(a.x, a.z), top = h ? h.y + TOP : 0, on = h && a.y > top - .75 && a.y < top + 1.6 ? h.plot : h && a.deck === h.plot && a.y > top - .75 && a.y < top + 4 ? h.plot : null;   // a jump on your own deck is still aboard
    if (on !== (a.deck ?? null)) { a.deck = on; if (on != null) emit('boarded', { actor: a, plot: on }); }
  }
}
const hooked = new Map(); on('lineBit', ({ line }) => { if (line.to?.box) hooked.set(line.to.box.id, line.by); });
on('boxMoved', ({ box }) => { if (W.pieces[box.id]) base.unmoor(box, hooked.get(box.id)); });
on('lineGot', ({ box }) => { box.float = false; stow(box); });                  // hauled in over the rail: it is cargo now
on('pieceGone', ({ piece }) => rebuild(piece.plot)); on('placed', ({ piece }) => rebuild(piece.plot)); on('door', ({ piece }) => piece && rebuild(piece.plot));
window.__house = { list, house, push, starter };
