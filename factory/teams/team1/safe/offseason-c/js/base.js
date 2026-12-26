// Building, locks, storage, raiding, dropped packs. Owner: castellan.
// Every change to W.pieces and W.boxes happens in this file, through one function per action, and the player and
// the bots call the same ones. Drawn things and solids live in Maps beside W, never in it.
import { G, W, nid, now, clamp, dist, emit, on, note } from './state.js';
import { addSolid, removeSolid, heightAt } from './world.js';
import * as world from './world.js';
import * as nav from './nav.js';
import { give, take, has } from './actions.js';
import { itemName } from './items.js';
import { PIECE, SIEGE, siege } from './economy.js';
import { hoursLeft as lasts } from './away.js';
import * as boxes from './boxes.js';

export const CELL = 3, FLOOR = 0.25, CLAIM_R = 20, REACH = 4.2;
const HOUR = 3600e3, HALF = Math.PI / 2;
/** need, up, hp come from economy.js. at: 'cell' | 'edge' | 'hole' (in a doorway) | 'free' */
export const PIECES = {
  foundation: { name: 'Foundation', at: 'cell' }, wall: { name: 'Wall', at: 'edge' }, doorway: { name: 'Doorway', at: 'edge' }, door: { name: 'Door', at: 'hole' }, roof: { name: 'Roof', at: 'cell' },
  box: { name: 'Claim box', at: 'free', r: .5 }, crate: { name: 'Storage crate', at: 'free', r: .6 }, bed: { name: 'Sleeping bag', at: 'free', r: 0 }, bench: { name: 'Workbench', at: 'free', r: .8 }, light: { name: 'Floodlight', at: 'free', r: .2 },
};
for (const k in PIECES) Object.assign(PIECES[k], PIECE[k]);       // every number is Fitzgerald's
export const TIERS = ['scrap', 'alloy', 'armour'];
const { BLAST, BLAST_R, FUSE } = SIEGE;

// ---------- grid ----------
const mod4 = (r) => ((Math.round(r || 0) % 4) + 4) % 4;
const cellOf = (v) => Math.round(v / CELL);
const key = (x, z) => `${cellOf(x)},${cellOf(z)}`;
/** Puts any x,z,r onto the grid the way this kind sits on it. */
function fix(k, x, z, r = 0) {
  const at = PIECES[k].at; r = mod4(r);
  if (at === 'cell') return { x: cellOf(x) * CELL, z: cellOf(z) * CELL, r };
  if (at === 'free') return { x: Math.round(x * 2) / 2, z: Math.round(z * 2) / 2, r };
  return r & 1 ? { x: (Math.floor(x / CELL) + .5) * CELL, z: cellOf(z) * CELL, r } : { x: cellOf(x) * CELL, z: (Math.floor(z / CELL) + .5) * CELL, r };
}
const same = (a, b) => Math.abs(a.x - b.x) < .4 && Math.abs(a.z - b.z) < .4;
const isEdge = (k) => k === 'wall' || k === 'doorway';
const all = () => Object.values(W.pieces);
const cellPiece = (k, x, z) => all().find((p) => p.k === k && same(p, { x, z }));
const edgePiece = (x, z) => all().find((p) => isEdge(p.k) && same(p, { x, z }));
const edgeCells = (p) => (mod4(p.r) & 1 ? [[p.x - 1.5, p.z], [p.x + 1.5, p.z]] : [[p.x, p.z - 1.5], [p.x, p.z + 1.5]]);
const cellEdges = (x, z) => [[x, z - 1.5], [x, z + 1.5], [x - 1.5, z], [x + 1.5, z]];
const around = (x, z) => [[x - CELL, z], [x + CELL, z], [x, z - CELL], [x, z + CELL]];

const slabs = new Map();                                     // "i,j" -> top of the foundation there
export const floorAt = (x, z) => slabs.get(key(x, z)) ?? -99;
export const sheltered = (a) => !!cellPiece('roof', cellOf(a.x) * CELL, cellOf(a.z) * CELL);

function ground(x, z) {                                      // where a new foundation sits: level with its neighbour, or on the high corner
  for (const [nx, nz] of around(x, z)) { const p = cellPiece('foundation', nx, nz); if (p) return p.y; }
  return Math.max(...[[0, 0], [-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].map(([a, b]) => heightAt(x + a, z + b))) - .1;
}
const roughness = (x, z, y) => Math.max(...[[0, 0], [-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].map(([a, b]) => Math.abs(heightAt(x + a, z + b) - y)));

// ---------- finding things ----------
export const plotPieces = (plot) => all().filter((p) => p.plot === plot);
export const piecesNear = (x, z, r) => all().filter((p) => Math.abs(p.x - x) < r + 1.5 && Math.abs(p.z - z) < r + 1.5 && Math.hypot(p.x - x, p.z - z) < r + 1.5).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
export const boxesNear = (x, z, r) => Object.values(W.boxes).filter((b) => Math.hypot(b.x - x, b.z - z) < r).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
/** The claim box that rules this ground, or null. */
export const claimAt = (x, z) => all().filter((p) => p.k === 'box' && Math.hypot(p.x - x, p.z - z) < CLAIM_R).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] || null;
export const canOpen = (a, p) => a.plot === p.plot || (a.inv?.['tag:' + p.plot] || 0) > 0;

const EXT = { doorway: [1.5, 3, .14], foundation: [1.5, .25, 1.5], wall: [1.5, 3, .14], door: [.72, 2.3, .1], roof: [1.5, .2, 1.5], box: [.5, 1.1, .4], crate: [.7, .8, .5], bench: [1, 1, .5], light: [.2, 2.6, .2], bed: [.5, .15, .9] };
/** First solid piece on the line, as {piece, t (0..1), x, y, z}, or null. */
export function pieceHit(x0, y0, z0, x1, y1, z1) {
  let best = null;
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, L = Math.hypot(x1 - x0, z1 - z0) / 2 + 2.2;
  const test = (p, ox, hx, e, y) => {
    const c = Math.cos(p.r * HALF), s = Math.sin(p.r * HALF), px = p.x + ox * c, pz = p.z - ox * s;
    const lo = (x, z) => [(x - px) * c - (z - pz) * s, (x - px) * s + (z - pz) * c], [ax, az] = lo(x0, z0), [bx, bz] = lo(x1, z1);
    let t0 = 0, t1 = 1;
    for (const [a, b, mn, mxv] of [[ax, bx, -hx, hx], [y0 - y, y1 - y, 0, e[1]], [az, bz, -e[2], e[2]]]) {
      const d = b - a; if (Math.abs(d) < 1e-6) { if (a < mn || a > mxv) return; continue; }
      let u = (mn - a) / d, v = (mxv - a) / d; if (u > v) [u, v] = [v, u];
      t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return;
    }
    if (!best || t0 < best.t) best = { piece: p, t: t0, x: x0 + (x1 - x0) * t0, y: y0 + (y1 - y0) * t0, z: z0 + (z1 - z0) * t0 };
  };
  for (const p of all()) {
    if (Math.abs(p.x - mx) > L || Math.abs(p.z - mz) > L) continue;
    if (p.k === 'doorway') { for (const o of [-1.12, 1.12]) test(p, o, .38, EXT.wall, p.y); continue; }
    if (p.k === 'door' && p.open) continue;
    test(p, 0, EXT[p.k][0], EXT[p.k], p.y);
  }
  return best;
}

// ---------- placing ----------
/** Where a piece of this kind would go if the actor placed it now. */
export function snap(actor, k, yaw = actor.yaw, turn = 0, look = null) {
  const at = PIECES[k].at, fx = Math.sin(yaw), fz = Math.cos(yaw), d = at === 'cell' ? 2.8 : at === 'free' ? 2 : 2.4, tx = look ? look.x : actor.x + fx * d, tz = look ? look.z : actor.z + fz * d;
  const T = { x: tx, z: tz }, nearest = (list, bad) => list.map((o) => ({ o, s: Math.hypot(o.x - tx, o.z - tz) + (bad(o) ? 6 : 0) })).sort((u, v) => u.s - v.s)[0]?.o, own = all().filter((p) => p.k === 'foundation' && p.plot === actor.plot && dist(p, actor) < 8);
  if (k === 'roof' && own.length) { const f = nearest(own, (p) => cellPiece('roof', p.x, p.z)); return { x: f.x, z: f.z, r: 0, y: f.y + FLOOR + 3 }; }
  if (k === 'foundation' && own.length && cellPiece(k, cellOf(tx) * CELL, cellOf(tz) * CELL)) { const c = nearest(around(cellOf(tx) * CELL, cellOf(tz) * CELL).map(([x, z]) => ({ x, z })), (o) => cellPiece(k, o.x, o.z)); return { ...c, r: 0, y: ground(c.x, c.z) }; }
  if (at === 'cell') { const f = fix(k, tx, tz, 0); return { ...f, y: k === 'foundation' ? ground(f.x, f.z) : (cellPiece('foundation', f.x, f.z)?.y ?? ground(f.x, f.z)) + FLOOR + 3 }; }
  if (at === 'free') {
    const r = mod4(Math.round(yaw / HALF) + 2 + turn), taken = (o) => all().some((p) => PIECES[p.k].at === 'free' && dist(p, o) < 1.1) || Math.hypot(o.x - actor.x, o.z - actor.z) < .5;
    const c = nearest(own.filter((p) => dist(p, T) < 2.6 || k === 'box').flatMap((p) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ x: p.x + x, z: p.z + z }))), taken), f = c ? { ...c, r } : fix(k, tx, tz, r); return { ...f, y: Math.max(floorAt(f.x, f.z), heightAt(f.x, f.z)) };
  }
  if (at === 'hole') {
    const w = all().filter((p) => p.k === 'doorway' && !all().some((q) => q.k === 'door' && same(q, p)) && dist(p, T) < 5).sort((a, b) => dist(a, { x: tx, z: tz }) - dist(b, { x: tx, z: tz }))[0];
    if (w) return { x: w.x, y: w.y, z: w.z, r: mod4(w.r + (turn & 1 ? 2 : 0)) };
  }
  // the cell edge nearest to the point ahead, preferring edges that have a floor on one side
  const cx = cellOf(tx) * CELL, cz = cellOf(tz) * CELL; let best = null, bd = 1e9;
  for (const [x, z] of (own.length ? own.map((p) => [p.x, p.z]) : [[cx, cz], ...around(cx, cz)]).flatMap(([a, b]) => cellEdges(a, b))) {
    const odd = Math.abs(Math.round(x / CELL - .5) - (x / CELL - .5)) < .01, e = { x, z, r: odd ? 1 : 0 }, floor = edgeCells(e).some(([a, b]) => cellPiece('foundation', a, b));
    const s = Math.hypot(x - tx, z - tz) + (floor ? 0 : 2.5) + (edgePiece(x, z) ? 5 : 0); if (s < bd) { bd = s; best = e; }
  }
  const inside = best.r & 1 ? actor.x > best.x : actor.z > best.z;
  best.r = mod4(best.r + (inside ? 2 : 0) + (turn & 1 ? 2 : 0));
  const f = edgeCells(best).map(([a, b]) => cellPiece('foundation', a, b)).find(Boolean);
  return { ...best, y: f ? f.y + FLOOR : ground(cx, cz) + FLOOR };
}
const words = (need, inv) => Object.entries(need).filter(([i, n]) => (inv[i] || 0) < n).map(([i, n]) => `${n - (inv[i] || 0)} more ${itemName(i).toLowerCase()}`).join(', ');
/** true, or a short reason. */
export function canPlace(actor, k, x, z, r = 0) {
  const c = PIECES[k]; if (!c) return 'No such piece'; const f = fix(k, x, z, r);
  if (Math.hypot(actor.x - f.x, actor.z - f.z) > REACH + 3) return 'Too far away';
  const claim = claimAt(f.x, f.z); if (claim && claim.plot !== actor.plot) return `Claimed by plot ${claim.plot}`;
  if (c.at === 'cell' && cellPiece(k, f.x, f.z) || isEdge(k) && edgePiece(f.x, f.z)) return 'Already built';
  if (k === 'foundation') {
    const y = ground(f.x, f.z); if (roughness(f.x, f.z, y) > 1.5) return 'Ground is too steep';
    if (blocked(f.x, f.z, 1.1)) return 'Something is in the way';
    const other = around(f.x, f.z).map(([a, b]) => cellPiece('foundation', a, b)).find((p) => p && p.plot !== actor.plot); if (other) return `Built on by plot ${other.plot}`;
  } else if (isEdge(k)) {
    const on = edgeCells(f).map(([a, b]) => cellPiece('foundation', a, b)).filter(Boolean); if (!on.length) return 'Needs a foundation';
    if (!on.some((p) => p.plot === actor.plot)) return `Built on by plot ${on[0].plot}`;
  } else if (k === 'door') {
    const w = all().find((p) => p.k === 'doorway' && same(p, f)); if (!w) return 'Needs a doorway'; if (w.plot !== actor.plot) return `Built on by plot ${w.plot}`;
    if (all().some((p) => p.k === 'door' && same(p, f))) return 'Already has a door';
  } else if (k === 'roof') { if (!roofHeld(f.x, f.z)) return 'Needs a wall under it'; }
  else {
    if (all().some((p) => PIECES[p.k].at === 'free' && Math.hypot(p.x - f.x, p.z - f.z) < 1.1)) return 'Something is standing there';
    if (k === 'box' && all().some((p) => p.k === 'box' && p.plot === actor.plot)) return 'You have a claim box';
    if (k === 'box' && !cellPiece('foundation', cellOf(f.x) * CELL, cellOf(f.z) * CELL)) return 'Needs a foundation';
    if (k === 'box' && all().some((p) => p.k === 'box' && Math.hypot(p.x - f.x, p.z - f.z) < CLAIM_R * 1.6)) return 'Too close to another claim';
    if (floorAt(f.x, f.z) < -50 && blocked(f.x, f.z, .5)) return 'Something is in the way';
  }
  if (k === 'bed' && has(actor, { bag: 1 })) return true;
  return has(actor, c.need) ? true : `Needs ${words(c.need, actor.inv)}`;
}
function blocked(x, z, r) {                                  // would the world push somebody out of here?
  const p = { x, z }; world.collide(p, r); return Math.hypot(p.x - x, p.z - z) > .05;
}
const roofHeld = (x, z) => cellEdges(x, z).some(([a, b]) => edgePiece(a, b)) || around(x, z).some(([a, b]) => cellPiece('roof', a, b) && cellEdges(a, b).some(([c, d]) => edgePiece(c, d)));

/** Builds it. Returns the piece, or the reason it can't be built. */
export function place(actor, k, x, z, r = 0) {
  const ok = canPlace(actor, k, x, z, r); if (ok !== true) return ok;
  const f = fix(k, x, z, r), c = PIECES[k];
  take(actor, k === 'bed' && has(actor, { bag: 1 }) ? { bag: 1 } : c.need);
  const y = k === 'foundation' ? ground(f.x, f.z) : k === 'roof' ? (cellPiece('foundation', f.x, f.z)?.y ?? near(f.x, f.z)) + FLOOR + 3 : c.at === 'free' ? Math.max(floorAt(f.x, f.z), heightAt(f.x, f.z)) : k === 'door' ? all().find((p) => p.k === 'doorway' && same(p, f)).y : edgeCells(f).map(([a, b]) => cellPiece('foundation', a, b)).find(Boolean).y + FLOOR;
  const p = add({ k, tier: 0, x: f.x, y, z: f.z, r: f.r, hp: c.hp[0], maxHp: c.hp[0], owner: actor.id, plot: actor.plot, open: false, at: now() });
  if (k === 'bed') actor.bed = { x: p.x, z: p.z, id: p.id };
  if (k === 'box' || k === 'crate') W.boxes[p.id] = { id: p.id, k: k === 'box' ? 'claim' : 'crate', x: p.x, y: p.y, z: p.z, inv: {}, owner: actor.id, plot: actor.plot, name: k === 'box' ? 'Claim box' : 'Storage crate', t: now() };
  emit('placed', { actor, piece: p }); return p;
}
const near = (x, z) => around(x, z).map(([a, b]) => cellPiece('foundation', a, b)?.y).find((y) => y != null) ?? heightAt(x, z);
function add(p) { p.id = nid('p'); W.pieces[p.id] = p; mount(p); return p; }

export function canUpgrade(actor, p) {
  const c = PIECES[p?.k], need = c?.up?.[p.tier]; if (!need) return 'As strong as it gets';
  if (p.plot !== actor.plot) return `Belongs to plot ${p.plot}`; if (dist(actor, p) > REACH + 1) return 'Too far away';
  return has(actor, need) ? true : `Needs ${words(need, actor.inv)}`;
}
export function upgrade(actor, p) {
  const ok = canUpgrade(actor, p); if (ok !== true) return ok; const c = PIECES[p.k], part = p.hp / p.maxHp;
  take(actor, c.up[p.tier]); p.tier++; p.maxHp = c.hp[p.tier]; p.hp = Math.max(p.maxHp * part, p.maxHp * .5); emit('upgraded', { actor, piece: p }); return p;
}
const mendCost = (p) => { const c = PIECES[p.k], base = p.tier ? c.up[p.tier - 1] : c.need, k = (1 - p.hp / p.maxHp) * .5; return Object.fromEntries(Object.entries(base).map(([i, n]) => [i, Math.max(1, Math.ceil(n * k))])); };
export function repair(actor, p) {
  if (!p || p.hp >= p.maxHp - 1) return 'Nothing to mend'; if (p.plot !== actor.plot) return `Belongs to plot ${p.plot}`; if (dist(actor, p) > REACH + 1) return 'Too far away';
  if (now() - (p.hurtAt || 0) < 8000) return 'It was just hit. Wait';
  const need = mendCost(p); if (!take(actor, need)) return `Needs ${words(need, actor.inv)}`; p.hp = p.maxHp; emit('repaired', { actor, piece: p }); return p;
}
export function takeDown(actor, p) {                         // your own piece, half back
  if (!p || p.plot !== actor.plot) return 'Not yours'; if (dist(actor, p) > REACH + 1) return 'Too far away';
  give(actor, Object.fromEntries(Object.entries(PIECES[p.k].need).map(([i, n]) => [i, Math.floor(n / 2)]).filter(([, n]) => n))); gone(p, actor); return true;
}

// ---------- breaking ----------
/** One blow. tool: an item id, 'gun' or 'blast'. Returns true when the piece falls. */
export function damagePiece(actor, p, dmg, tool = 'rock') {
  if (!p || !W.pieces[p.id]) return true;
  const d = dmg * siege(tool, p.tier || 0);
  p.hp -= d; p.hurtAt = now(); emit('pieceHit', { piece: p, by: actor, dmg: d, tool });
  if (actor && actor.plot !== p.plot) alarm(p, actor);
  if (p.hp > 0) return false; gone(p, actor); return true;
}
const alarms = new Map();
function alarm(p, by) { const k = p.plot + '|' + by.id, t = now(); if (t - (alarms.get(k) || 0) > 120e3) emit('raid', { plot: p.plot, by, piece: p }); alarms.set(k, t); }
function gone(p, by) {
  delete W.pieces[p.id]; unmount(p);
  const b = W.boxes[p.id]; if (b) { delete W.boxes[p.id]; if (Object.keys(b.inv).length) drop(b.x, b.z, b.inv, { name: b.name, plot: b.plot, owner: b.owner }); }
  emit('pieceGone', { piece: p, by });
  for (const q of all()) if (!stands(q)) gone(q, by);        // what it held up comes down with it
}
/** Time took it: down it comes, with whatever it held up. */
export function collapse(p) { if (W.pieces[p.id]) gone(p, null); }
function stands(q) {
  if (!W.pieces[q.id]) return true;
  if (isEdge(q.k)) return edgeCells(q).some(([a, b]) => cellPiece('foundation', a, b));
  if (q.k === 'door') return all().some((p) => p.k === 'doorway' && same(p, q));
  if (q.k === 'roof') return roofHeld(q.x, q.z);
  if (PIECES[q.k].at === 'free' && q.y - heightAt(q.x, q.z) > .5) return floorAt(q.x, q.z) > -50;
  return true;
}
const fuses = [];
/** Sticks a breaching charge to a piece. Six seconds, everybody hears it. */
export function plant(actor, p) {
  if (!p || !W.pieces[p.id]) return 'Nothing to stick it to'; if (dist(actor, p) > REACH) return 'Too far away';
  if (!take(actor, { charge: 1 })) return 'No breaching charge';
  const dx = actor.x - p.x, dz = actor.z - p.z, d = Math.hypot(dx, dz) || 1, c = { by: actor, piece: p.id, x: p.x + dx / d * .3, y: (p.y || 0) + 1.2, z: p.z + dz / d * .3, left: FUSE, beep: 0 };
  fuses.push(c); emit('planted', c); if (actor.plot !== p.plot) alarm(p, actor); return c;
}
function boom(c) {
  emit('blast', { x: c.x, y: c.y, z: c.z, r: BLAST_R, dmg: 90, by: c.by });          // combat hurts bodies, fx and audio do the rest
  for (const p of piecesNear(c.x, c.z, BLAST_R)) { const d = Math.max(0, Math.hypot(p.x - c.x, p.z - c.z) - (p.id === c.piece ? 9 : 0)); if (d < BLAST_R) damagePiece(c.by, p, p.id === c.piece ? BLAST : BLAST * .45 * (1 - d / BLAST_R), 'blast'); }
}

// ---------- doors and keys ----------
/** Open or shut. Needs your own plot, or somebody's key tag. */
export function openDoor(actor, p) {
  if (!p || p.k !== 'door') return 'No door'; if (dist(actor, p) > REACH) return 'Too far away';
  if (!canOpen(actor, p)) { emit('locked', { actor, piece: p }); return `Locked. Plot ${p.plot}`; }
  setOpen(p, !p.open); if (actor.plot !== p.plot && p.open) { emit('keyed', { actor, piece: p }); alarm(p, actor); }
  emit('door', { actor, piece: p }); return p;
}
function setOpen(p, open) { p.open = open; const m = views.get(p.id); if (m) { m.idle = 0; resolid(p, m); } }
/** New lock on every door of yours. Every old tag with your number is dead metal. */
export function rekey(actor) {
  if (!plotPieces(actor.plot).some((p) => p.k === 'door')) return 'You have no door'; if (!take(actor, { metal: 10 })) return 'Needs 10 metal';
  const t = 'tag:' + actor.plot; for (const o of [G.player, ...G.enemies, ...Object.values(W.boxes)]) if (o?.inv?.[t]) delete o.inv[t];
  emit('rekeyed', { actor }); return true;
}

// ---------- containers ----------
/** Takes one item's whole stack, or everything. Returns what was taken. */
export function loot(actor, box, item) {
  const b = W.boxes[box?.id]; if (!b) return 'Somebody got there first'; if (dist(actor, b) > REACH) return 'Too far away';
  const got = item ? (b.inv[item] ? { [item]: b.inv[item] } : {}) : { ...b.inv }; if (!Object.keys(got).length) return 'Empty';
  for (const i in got) delete b.inv[i];
  const mine = 'tag:' + actor.plot, keep = { ...got }; delete keep[mine]; give(actor, keep);    // your own tag goes back round your neck, not in the bag
  if (!Object.keys(b.inv).length && (b.k === 'pack' || b.k === 'hold')) { delete W.boxes[b.id]; emit('boxGone', { box: b }); }
  if (b.plot && b.plot !== actor.plot && (b.k === 'crate' || b.k === 'claim')) alarm({ plot: b.plot, x: b.x, z: b.z }, actor);
  emit('looted', { actor, box: b, inv: got }); return got;
}
export function store(actor, box, item, n = Infinity) {
  const b = W.boxes[box?.id]; if (!b) return 'It is gone'; if (dist(actor, b) > REACH) return 'Too far away';
  n = Math.floor(Math.min(n, actor.inv[item] || 0)); if (n < 1) return 'You have none'; if (!take(actor, { [item]: n })) return 'You have none';
  b.inv[item] = (b.inv[item] || 0) + n; emit('stored', { actor, box: b, item, n }); return b;
}
/** Puts a container on the ground. info: {k, name, plot, owner} */
export function drop(x, z, inv, info = {}) {
  const b = { id: nid('b'), k: info.k || 'pack', x, y: heightAt(x, z), z, inv: { ...inv }, owner: info.owner || '', plot: info.plot || 0, name: info.name || 'Pack', t: now() };
  W.boxes[b.id] = b; emit('dropped', { box: b }); return b;
}
/** Everything carried, plus the key tag, in one pack where the actor stands. Call once per death. */
export function die(actor, by, how = '') {
  const inv = {}; for (const [i, n] of Object.entries(actor.inv || {})) if (n > 0 && i !== 'rock') inv[i] = n;
  if (actor.plot) inv['tag:' + actor.plot] = 1;
  actor.inv = { rock: 1 }; actor.hot = ['rock', null, null, null, null, null]; actor.weapon = 'rock';
  const box = Object.keys(inv).length ? drop(actor.x, actor.z, inv, { name: actor.name || 'Somebody', plot: actor.plot || 0, owner: actor.id }) : null;
  emit('died', { actor, by, how, box }); return box;
}

// ---------- solids (never saved). pieces.js draws whatever is in W ----------
const views = new Map();                                     // piece id -> {solids, idle}
function mount(p) {
  const m = { solids: [], idle: 0 }; views.set(p.id, m); if (p.k === 'foundation') { slabs.set(key(p.x, p.z), p.y + FLOOR); nav.touch?.(p.x, p.z, 2.5); } resolid(p, m);
}
function resolid(p, m) {
  m.solids.forEach(removeSolid); m.solids = []; const yaw = p.r * HALF, c = Math.cos(yaw), s = Math.sin(yaw), put = (o) => m.solids.push(addSolid({ y0: p.y, y1: p.y + EXT[p.k][1], ...o, piece: p.id }));
  if (p.k === 'wall') put({ x: p.x, z: p.z, hx: 1.5, hz: .16, yaw });
  else if (p.k === 'doorway') for (const o of [-1.21, 1.21]) put({ x: p.x + c * o, z: p.z - s * o, hx: .29, hz: .16, yaw });   // a touch wider than it looks: a body on a 1 m walking grid must fit
  else if (p.k === 'door') { if (!p.open) put({ x: p.x, z: p.z, hx: .75, hz: .12, yaw, door: p.id }); }   // door: paths may ask for it to be opened
  else if (PIECES[p.k].r) put({ x: p.x, z: p.z, r: PIECES[p.k].r });
}
function unmount(p) { const m = views.get(p.id); if (!m) return; m.solids.forEach(removeSolid); views.delete(p.id); if (p.k === 'foundation') { slabs.delete(key(p.x, p.z)); nav.touch?.(p.x, p.z, 2.5); } }
/** Rebuilds every solid and floor from W. save.js calls it after loading. */
export function redraw() {
  for (const m of views.values()) m.solids.forEach(removeSolid); views.clear(); slabs.clear();
  for (const p of all().sort((a, b) => (b.k === 'foundation') - (a.k === 'foundation'))) mount(p);
}

// ---------- a plan bots build from ----------
/** A hut round x,z facing r, in building order: [{k,x,z,r}]. size 1 = one room, 2 = two rooms with an inner door. */
export function blueprint(x, z, size = 1, r = 0) {
  const cx = cellOf(x) * CELL, cz = cellOf(z) * CELL, out = [], n = size > 1 ? 2 : 1;
  const T = (dx, dz) => { const c = [1, 0, -1, 0][r & 3], s = [0, 1, 0, -1][r & 3]; return { x: cx + dx * c + dz * s, z: cz - dx * s + dz * c }; };
  const put = (k, dx, dz, q = 0) => out.push({ k, ...T(dx, dz), r: mod4(q + r) });
  put('foundation', 0, 0); put('doorway', 0, 1.5, 0); put('wall', 1.5, 0, 1); put('wall', -1.5, 0, 1); if (n === 1) put('wall', 0, -1.5, 0); put('door', 0, 1.5, 0); put('roof', 0, 0);
  if (n === 1) { put('box', -1, -1); put('crate', 1, -1); } else put('crate', 1, 0);                    // never in front of the inner door
  if (n === 2) { put('foundation', 0, -CELL); put('wall', 1.5, -CELL, 1); put('wall', -1.5, -CELL, 1); put('wall', 0, -4.5, 0); put('doorway', 0, -1.5, 0); put('door', 0, -1.5, 0); put('roof', 0, -CELL); put('box', -1, -4); put('crate', 1, -4); }
  put('bed', -1, 0);
  return out;
}
const built = (s) => all().some((p) => p.k === s.k && Math.abs(p.x - s.x) < .6 && Math.abs(p.z - s.z) < .6);
/** The first step of a plan not standing yet, or null when the hut is whole. */
export const nextStep = (plan) => plan.find((s) => !built(s)) || null;
/** For a new world: puts a finished hut on the ground for somebody, free. */
export function found(actor, x, z, size = 1, r = 0, tier = 0) {
  for (const s of blueprint(x, z, size, r)) {
    if (built(s)) continue; const f = fix(s.k, s.x, s.z, s.r), c = PIECES[s.k];
    const base = s.k === 'foundation' ? ground(f.x, f.z) : (floorAt(f.x, f.z) > -50 ? floorAt(f.x, f.z) : edgeCells(f).map(([a, b]) => floorAt(a, b)).find((y) => y > -50) ?? heightAt(f.x, f.z)) + (s.k === 'roof' ? 3 : 0);
    const t = c.up ? tier : 0, p = add({ k: s.k, tier: t, x: f.x, y: base, z: f.z, r: f.r, hp: c.hp[t], maxHp: c.hp[t], owner: actor.id, plot: actor.plot, open: false, at: now() });
    if (s.k === 'bed') actor.bed = { x: p.x, z: p.z, id: p.id };
    if (s.k === 'box' || s.k === 'crate') W.boxes[p.id] = { id: p.id, k: s.k === 'box' ? 'claim' : 'crate', x: p.x, y: p.y, z: p.z, inv: {}, owner: actor.id, plot: actor.plot, name: s.k === 'box' ? 'Claim box' : 'Storage crate', t: now() };
  }
}

// ---------- what the use key does here ----------
/** The most useful thing in front of the actor: {label, act, piece?|box?} or null. act() returns a reason on failure. */
export function context(actor) {
  const fx = Math.sin(actor.yaw), fz = Math.cos(actor.yaw), score = (o) => { const dx = o.x - actor.x, dz = o.z - actor.z, d = Math.hypot(dx, dz); return d > 2.9 ? 99 : d - (d > .3 ? (dx * fx + dz * fz) / d : 0) * 1.2; };
  let best = null, bs = 2.6; const offer = (o, make, bias = 0) => { const s = score(o) + bias; if (s < bs) { bs = s; best = make; } };
  for (const p of piecesNear(actor.x, actor.z, 3)) {
    if (p.k === 'door') offer(p, () => ({ piece: p, label: canOpen(actor, p) ? (p.open ? 'Shut' : actor.plot === p.plot ? 'Open' : `Open with the tag, plot ${p.plot}`) : actor.inv.charge ? `Plant a charge on plot ${p.plot}` : `Locked. Plot ${p.plot}`, act: () => (canOpen(actor, p) || !actor.inv.charge ? openDoor(actor, p) : plant(actor, p)) }), -.3);
    else if (p.k === 'bed' && p.plot === actor.plot) offer(p, () => ({ piece: p, rest: true, label: 'Rest', act: () => emit('restAt', { actor, piece: p }) }));
    else if (p.k === 'bench') offer(p, () => ({ piece: p, bench: true, label: 'Workbench', act: () => emit('bench', { actor, piece: p }) }));
  }
  for (const b of boxesNear(actor.x, actor.z, 3)) offer(b, () => ({ box: b, label: b.k === 'pack' ? `${b.name}${b.plot && b.plot !== actor.plot ? `, plot ${b.plot}` : ''}` : b.k === 'claim' && b.plot === actor.plot ? 'Claim box, feed it' : b.name || 'Crate', act: () => (b.k === 'pack' ? loot(actor, b) : emit('openBox', { actor, box: b })) }), b.k === 'pack' ? -.4 : 0);
  return best ? best() : null;
}

// ---------- every frame ----------
let lastSlot = '', readyAt = 0, ghost = null, turn = 0, spotted = null, tick = 0, input = null, say = () => {};
export const BUILD_LIST = ['foundation', 'wall', 'doorway', 'door', 'roof', 'box', 'crate', 'bed', 'bench', 'light', 'upgrade', 'repair', 'takeDown', 'rekey'];
/** Hours before the claim box of a plot runs dry and things start to rot. */
export const hoursLeft = (plot = G.player.plot) => lasts(W, plot);
/** What the building bar should show: {kind, need, why, name}. why is '' when it would work. */
export let building = null;
/** Your piece under the crosshair, or failing that the one in front of you. */
function facing(a) {
  const e = G.camera?.matrixWorld?.elements; if (e) { const h = pieceHit(e[12] - e[8] * 1.5, e[13] - e[9] * 1.5, e[14] - e[10] * 1.5, e[12] - e[8] * 12, e[13] - e[9] * 12, e[14] - e[10] * 12); if (h && h.piece.plot === a.plot && dist(h.piece, a) < REACH + 1) return h.piece; }
  const yaw = G.camYaw ?? a.yaw, near = piecesNear(a.x, a.z, 3.4).filter((p) => p.plot === a.plot).map((p) => { const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz) || 1; return { p, s: d - (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d * 2 - (p.k === 'foundation' ? -1 : 0) }; });
  return near.sort((x, y) => x.s - y.s)[0]?.p;
}
export function setBuilding(k) { G.building = k || ''; if (!k) { ghost?.hide?.(); building = null; } }
/** The spot on the floor under the crosshair, kept within building reach. The ghost goes there, not to your nose. */
function lookSpot(a) {
  const c = G.camera, e = c?.matrixWorld?.elements; if (!e) return null; const dx = -e[8], dy = -e[9], dz = -e[10], cx = e[12], cy = e[13], cz = e[14], flat = Math.hypot(dx, dz) || 1e-3, ux = dx / flat, uz = dz / flat;
  const floor = Math.max(floorAt(a.x, a.z), heightAt(a.x, a.z)), along = (a.x - cx) * ux + (a.z - cz) * uz;                      // along: how far the camera stands behind you
  const t = dy < -.02 ? (cy - floor) / -dy * flat : 1e3, d = t < along + 5.2 ? Math.max(t, along + 1.1) : along + 2.4;     // looking at the sky means an arm's length ahead
  return { x: cx + ux * d, z: cz + uz * d };
}
const free = (a, k) => piecesNear(a.x, a.z, 8).filter((p) => p.plot === a.plot && p.k === k);
/** After a piece goes up: stay on this kind while there is a place for another, else move on to what the hut lacks. */
function nextKind(a, k) {
  const fs = free(a, 'foundation'), edges = fs.flatMap((f) => cellEdges(f.x, f.z)), outer = edges.filter(([x, z]) => edges.filter(([u, v]) => same({ x, z }, { x: u, z: v })).length === 1), open = outer.some(([x, z]) => !edgePiece(x, z));
  const bare = free(a, 'doorway').some((d) => !all().some((q) => q.k === 'door' && same(q, d))), unroofed = fs.some((f) => !cellPiece('roof', f.x, f.z)), mine = plotPieces(a.plot);
  const rest = () => (open ? 'wall' : bare ? 'door' : unroofed ? 'roof' : !mine.some((p) => p.k === 'box') ? 'box' : !mine.some((p) => p.k === 'crate') ? 'crate' : k);
  return k === 'doorway' ? rest() : k === 'wall' && !open || k === 'door' && !bare || k === 'roof' && !unroofed || k === 'box' ? rest() : k;
}
/** What B should offer first: the next thing this base is missing. */
function firstWant(a) { const near = piecesNear(a.x, a.z, 9).filter((p) => p.plot === a.plot), n = (k) => near.filter((p) => p.k === k).length; return !n('foundation') ? 'foundation' : !n('doorway') ? 'doorway' : n('wall') < 3 ? 'wall' : !n('door') ? 'door' : !n('roof') ? 'roof' : !n('box') ? 'box' : 'wall'; }
function buildMode() {
  const a = G.player; if (G.mode === 'play' && !a.dead && input.consume('build')) setBuilding(G.building ? '' : firstWant(a));
  const k = G.building; if (!k || G.mode !== 'play' || a.dead) { if (building) setBuilding(''); return; }
  const c = input.consume, step = c('next') ? 1 : c('prev') ? -1 : 0;
  if (step) { G.building = BUILD_LIST[(BUILD_LIST.indexOf(k) + step + BUILD_LIST.length) % BUILD_LIST.length]; emit('tick', {}); return; }
  if (c('turn')) turn++;
  // straight to the point, whatever piece is up (controller face buttons, or U, F, H on the keyboard)
  for (const [act, f] of [['upgrade', upgrade], ['takeDown', takeDown], ['repair', repair]]) if (c(act)) { const p = facing(a), r = p ? f(a, p) : 'Face a piece of yours'; if (typeof r === 'string') { say(r); emit('denied', {}); } return; }
  if (c('rekey')) { const r = rekey(a); say(r === true ? 'New locks on every door' : r); return; }
  if (k === 'rekey') {
    ghost?.hide?.(); const need = { metal: 10 }; building = { kind: k, name: 'New locks. Stolen tags stop working', need, why: has(a, need) ? '' : `Needs ${words(need, a.inv)}` };
    if (c('place')) { const r = rekey(a); say(r === true ? 'New locks on every door' : r); } return;
  }
  if (k === 'upgrade' || k === 'repair' || k === 'takeDown') {
    ghost?.hide?.(); const p = facing(a), f = { upgrade, repair, takeDown }[k], need = !p ? {} : k === 'upgrade' ? PIECES[p.k].up?.[p.tier] || {} : k === 'repair' ? mendCost(p) : {};
    const why = !p ? 'Face a piece of yours' : k === 'upgrade' ? (canUpgrade(a, p) === true ? '' : canUpgrade(a, p)) : k === 'repair' && p.hp >= p.maxHp - 1 ? 'Nothing to mend' : '';
    building = { kind: k, name: { upgrade: 'Upgrade', repair: 'Repair', takeDown: 'Take down' }[k] + (p ? ' ' + PIECES[p.k].name.toLowerCase() : ''), need, why, piece: p };
    if (c('place')) { const r = why || f(a, p); if (typeof r === 'string') { say(r); emit('denied', {}); } } return;
  }
  spotted = snap(a, k, G.camYaw ?? a.yaw, turn, lookSpot(a)); const ok = canPlace(a, k, spotted.x, spotted.z, spotted.r), why = ok === true ? '' : ok;
  ghost?.set?.(k, 0, spotted.x, spotted.y, spotted.z, spotted.r, !why);
  building = { kind: k, name: PIECES[k].name, need: PIECES[k].need, why };
  // a press places one; holding keeps placing as the ghost moves on, and never complains
  const H = input.input?.hold || {}, held = H.place || H.light, slot = k + spotted.x + ',' + spotted.z, tap = c('place'); if (!held) readyAt = G.t + .22;
  if (!tap && !(held && !why && slot !== lastSlot && G.t >= readyAt)) return;
  const r = place(a, k, spotted.x, spotted.z, spotted.r); readyAt = G.t + .16; if (typeof r === 'string') { if (tap) { say(r); emit('denied', {}); } return; }
  lastSlot = slot; const n = nextKind(a, k); if (n !== k) { G.building = n; readyAt = G.t + .4; emit('tick', {}); }       // a breath, so you see what comes next
}
export function update(dt) {
  boxes.update(dt);
  if (input) buildMode();
  for (let i = fuses.length - 1; i >= 0; i--) { const c = fuses[i]; c.left -= dt; if ((c.beep -= dt) < 0) { c.beep = c.left > 2 ? .6 : .18; emit('beep', c); } if (c.left <= 0) { fuses.splice(i, 1); boom(c); } }
  if ((tick += dt) < .5) return; const span = tick; tick = 0;
  const bodies = [G.player, ...G.enemies];
  for (const p of all()) if (p.k === 'door' && p.open) { const m = views.get(p.id); if (!m) continue; m.idle = bodies.some((a) => a && !a.dead && Math.abs(a.x - p.x) + Math.abs(a.z - p.z) < 3.2) ? 0 : m.idle + span; if (m.idle > 2.5) { setOpen(p, false); emit('door', { piece: p }); } }
  const t = now(); for (const b of Object.values(W.boxes)) if (b.k === 'pack' && t - b.t > 25 * 60e3) { delete W.boxes[b.id]; }
}
export async function init() {
  boxes.init(); if (world.floors) world.floors.at = floorAt;
  redraw();
  const [P, I, H] = await Promise.all(['./pieces.js', './input.js', './hud.js'].map((f) => import(f).catch(() => ({}))));
  ghost = P.makeGhost?.() || null; input = I.consume ? I : null;
  if (input && typeof document !== 'undefined') {
    addEventListener('wheel', (e) => { if (G.building && G.mode === 'play') I.press(e.deltaY > 0 ? 'next' : 'prev'); }, { passive: true });
    const K = { KeyU: 'upgrade', KeyF: 'repair', KeyV: 'takeDown' }; addEventListener('keydown', (e) => { if (G.building && !e.repeat && K[e.code]) I.press(K[e.code]); });
  } if (H.toast) say = H.toast;
  // what happens to your place reaches you wherever you are, and goes in the log
  const tell = (s) => { say(s); note(s); }, who = (a) => (a?.plot ? `${a.name}, plot ${a.plot}` : a?.name || 'Somebody'), yours = (p) => p?.plot === G.player?.plot;
  on('raid', ({ plot, by }) => { if (yours({ plot }) && by !== G.player) tell(`${who(by)}, is breaking into your place`); });
  on('keyed', ({ actor, piece }) => { if (yours(piece)) tell(`${who(actor)}, opened your door with your own key`); });
  on('looted', ({ actor, box }) => { if (actor !== G.player && yours(box) && box.k !== 'loot') tell(`${who(actor)}, ${box.k === 'pack' ? 'picked up your pack' : 'emptied your crate'}`); });
  on('pieceGone', ({ piece, by }) => { if (yours(piece) && by && by !== G.player && piece.k === 'door') tell('Your door is down'); });
  on('rotted', ({ piece }) => { if (yours(piece)) tell(`Your ${PIECES[piece.k].name.toLowerCase()} rotted through. Feed the claim box`); });
  on('used', ({ actor, item }) => {                                                           // a laid-out bag is a thing in the world
    if (item !== 'bag') return; for (const q of all()) if (q.k === 'bed' && q.owner === actor.id) gone(q, null);
    const p = add({ k: 'bed', tier: 0, x: actor.x, y: Math.max(floorAt(actor.x, actor.z), heightAt(actor.x, actor.z)), z: actor.z, r: mod4(Math.round(actor.yaw / HALF)), hp: 60, maxHp: 60, owner: actor.id, plot: actor.plot, open: false, at: now() });
    actor.bed = { x: p.x, z: p.z, id: p.id }; emit('placed', { actor, piece: p });
  });
}
export { HOUR };
