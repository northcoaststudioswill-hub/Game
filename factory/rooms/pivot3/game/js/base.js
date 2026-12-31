// Building, locks, storage, raiding, dropped packs. Owner: castellan.
// Every change to W.pieces and W.boxes happens in this file, through one function per action, and the player and
// the bots call the same ones. Every piece belongs to a house: P.l is its place in that house and never changes;
// P.x P.y P.z are where that is in the world right now, and only house.js writes them.
import { G, W, nid, now, clamp, dist, emit, on, note } from './state.js';
import { heightAt } from './nav.js';
import * as nav from './nav.js';
import { house, houseAt, deckAt, begin, stow, rebuild, toWorld } from './house.js';
import { give, take, has } from './actions.js';
import { itemName } from './items.js';
import { PIECE, SIEGE, siege } from './economy.js';
import { hoursLeft as lasts } from './away.js';
import * as boxes from './boxes.js';

export const CELL = 3, FLOOR = 0.25, REACH = 4.2, MAX_DECK = 12;
const HOUR = 3600e3, HALF = Math.PI / 2;
/** need, up, hp come from economy.js. at: 'cell' | 'edge' | 'hole' (in a doorway) | 'free' */
export const PIECES = {
  foundation: { name: 'Foundation', at: 'cell' }, wall: { name: 'Wall', at: 'edge' }, doorway: { name: 'Doorway', at: 'edge' }, door: { name: 'Door', at: 'hole' }, roof: { name: 'Roof', at: 'cell' },
  box: { name: 'Claim box', at: 'free', r: .5 }, crate: { name: 'Storage crate', at: 'free', r: .6 }, bed: { name: 'Sleeping bag', at: 'free', r: 0 }, bench: { name: 'Workbench', at: 'free', r: .8 }, light: { name: 'Floodlight', at: 'free', r: .2 },
};
for (const k in PIECES) Object.assign(PIECES[k], PIECE[k]);       // every number is Fitzgerald's
export const TIERS = ['scrap', 'alloy', 'armour'];
const { BLAST, BLAST_R, FUSE } = SIEGE;

// ---------- grid, in house space
const mod4 = (r) => ((Math.round(r || 0) % 4) + 4) % 4;
const cellOf = (v) => Math.round(v / CELL);
/** Puts any local x,z,r onto the grid the way this kind sits on it. */
function fix(k, x, z, r = 0) {
  const at = PIECES[k].at; r = mod4(r);
  if (at === 'cell') return { x: cellOf(x) * CELL, z: cellOf(z) * CELL, r };
  if (at === 'free') return { x: Math.round(x * 2) / 2, z: Math.round(z * 2) / 2, r };
  return r & 1 ? { x: (Math.floor(x / CELL) + .5) * CELL, z: cellOf(z) * CELL, r } : { x: cellOf(x) * CELL, z: (Math.floor(z / CELL) + .5) * CELL, r };
}
const same = (a, b) => Math.abs(a.x - b.x) < .4 && Math.abs(a.z - b.z) < .4;
const isEdge = (k) => k === 'wall' || k === 'doorway';
const all = () => Object.values(W.pieces);
const of = (h) => (h ? all().filter((p) => p.plot === h.plot && p.l) : []);
const cellPiece = (h, k, x, z) => of(h).find((p) => p.k === k && same(p.l, { x, z }));
const edgePiece = (h, x, z) => of(h).find((p) => isEdge(p.k) && same(p.l, { x, z }));
const edgeCells = (x, z, r) => (mod4(r) & 1 ? [[x - 1.5, z], [x + 1.5, z]] : [[x, z - 1.5], [x, z + 1.5]]);
const cellEdges = (x, z) => [[x, z - 1.5], [x, z + 1.5], [x - 1.5, z], [x + 1.5, z]];
const around = (x, z) => [[x - CELL, z], [x + CELL, z], [x, z - CELL], [x, z + CELL]];
const floorUnder = (h, x, z) => cellPiece(h, 'foundation', cellOf(x) * CELL, cellOf(z) * CELL);
const heightOf = (k) => (k === 'foundation' ? 0 : k === 'roof' ? FLOOR + 3 : FLOOR);                // local y of every kind: one storey, one deck

export const floorAt = deckAt;
export const roofAt = (h, x, z) => !!cellPiece(h, 'roof', x, z);
export const sheltered = (a) => { const h = houseAt(a.x, a.z); return !!h && !!cellPiece(h, 'roof', cellOf(a.x - h.x) * CELL, cellOf(a.z - h.z) * CELL); };

// ---------- finding things ----------
export const plotPieces = (plot) => all().filter((p) => p.plot === plot);
export const piecesNear = (x, z, r) => all().filter((p) => Math.abs(p.x - x) < r + 1.5 && Math.abs(p.z - z) < r + 1.5 && Math.hypot(p.x - x, p.z - z) < r + 1.5).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
export const boxesNear = (x, z, r) => Object.values(W.boxes).filter((b) => Math.hypot(b.x - x, b.z - z) < r).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
/** The claim box of the house at this spot, or null. */
export const claimAt = (x, z) => of(houseAt(x, z)).find((p) => p.k === 'box') || null;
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
/** Where a piece of this kind would go if the actor placed it now, in world coordinates. You build on your own house and nowhere else. */
export function snap(actor, k, yaw = actor.yaw, turn = 0, look = null) {
  const h = house(actor.plot), at = PIECES[k].at, d = at === 'cell' ? 2.8 : at === 'free' ? 2 : 2.4, wx = look ? look.x : actor.x + Math.sin(yaw) * d, wz = look ? look.z : actor.z + Math.cos(yaw) * d;
  if (!h) return { x: wx, y: heightAt(wx, wz) + .3, z: wz, r: 0 };                                    // no house left: a new raft starts here
  const tx = wx - h.x, tz = wz - h.z, me = { x: actor.x - h.x, z: actor.z - h.z }, own = of(h).filter((p) => p.k === 'foundation'), out = (o, r = 0) => ({ ...toWorld(h, o.x, heightOf(k), o.z), r: o.r ?? r });
  const nearest = (list, bad) => list.map((o) => ({ o, s: Math.hypot(o.x - tx, o.z - tz) + (bad(o) ? 6 : 0) })).sort((u, v) => u.s - v.s)[0]?.o;
  if (k === 'roof') return out(nearest(own.map((p) => ({ x: p.l.x, z: p.l.z })), (o) => cellPiece(h, 'roof', o.x, o.z)));
  if (k === 'foundation') return out(nearest(own.flatMap((p) => around(p.l.x, p.l.z)).filter(([x, z]) => !cellPiece(h, k, x, z)).map(([x, z]) => ({ x, z })), () => 0));
  if (at === 'free') {
    const r = mod4(Math.round(yaw / HALF) + 2 + turn), taken = (o) => of(h).some((p) => PIECES[p.k].at === 'free' && Math.hypot(p.l.x - o.x, p.l.z - o.z) < 1.1) || Math.hypot(o.x - me.x, o.z - me.z) < .5;
    return out(nearest(own.flatMap((p) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ x: p.l.x + x, z: p.l.z + z }))), taken), r);
  }
  if (at === 'hole') {
    const w = nearest(of(h).filter((p) => p.k === 'doorway' && !of(h).some((q) => q.k === 'door' && same(q.l, p.l))).map((p) => ({ x: p.l.x, z: p.l.z, r: p.r })), () => 0);
    if (w) return out({ ...w, r: mod4(w.r + (turn & 1 ? 2 : 0)) });
  }
  const e = nearest(own.flatMap((p) => cellEdges(p.l.x, p.l.z)).map(([x, z]) => ({ x, z, r: Math.abs(x / CELL - Math.round(x / CELL)) > .2 ? 1 : 0 })), (o) => edgePiece(h, o.x, o.z));
  const inside = e.r & 1 ? me.x > e.x : me.z > e.z; return out({ ...e, r: mod4(e.r + (inside ? 2 : 0) + (turn & 1 ? 2 : 0)) });
}
const words = (need, inv) => Object.entries(need).filter(([i, n]) => (inv[i] || 0) < n).map(([i, n]) => `${n - (inv[i] || 0)} more ${itemName(i).toLowerCase()}`).join(', ');
/** true, or a short reason. World coordinates in. */
export function canPlace(actor, k, x, z, r = 0) {
  const c = PIECES[k]; if (!c) return 'No such piece'; if (actor.swim) return 'Not while you are swimming'; if (Math.hypot(actor.x - x, actor.z - z) > REACH + 3) return 'Too far away';
  const h = house(actor.plot), pay = () => (k === 'bed' && has(actor, { bag: 1 }) || has(actor, c.need) ? true : `Needs ${words(c.need, actor.inv)}`);
  if (!h) { if (k !== 'foundation') return 'You have no house. Lay a new deck'; if (houseAt(x, z) || nav.solidAt(x, z, 1.6)) return 'Something is in the way'; return pay(); }
  const f = fix(k, x - h.x, z - h.z, r), wx = h.x + f.x, wz = h.z + f.z;
  if (c.at === 'cell' && cellPiece(h, k, f.x, f.z) || isEdge(k) && edgePiece(h, f.x, f.z)) return 'Already built';
  if (k === 'foundation') {
    if (!around(f.x, f.z).some(([a, b]) => cellPiece(h, k, a, b))) return 'Build it onto your deck'; if (of(h).filter((p) => p.k === k).length >= MAX_DECK) return 'Any bigger and she will not float';
    const o = houseAt(wx, wz); if (o && o !== h) return `That is plot ${o.plot}'s house`; const s = nav.solidAt(wx, wz, 1.2); if (h.state === 'aground' && s && !s.piece) return 'Something is in the way';
  } else if (isEdge(k)) { if (!edgeCells(f.x, f.z, f.r).some(([a, b]) => cellPiece(h, 'foundation', a, b))) return 'Needs a deck under it'; }
  else if (k === 'door') { if (!of(h).some((p) => p.k === 'doorway' && same(p.l, f))) return 'Needs a doorway'; if (of(h).some((p) => p.k === 'door' && same(p.l, f))) return 'Already has a door'; }
  else if (k === 'roof') { if (!roofHeld(h, f.x, f.z)) return 'Needs a wall under it'; }
  else {
    if (!floorUnder(h, f.x, f.z)) return 'Put it on your deck'; if (of(h).some((p) => PIECES[p.k].at === 'free' && Math.hypot(p.l.x - f.x, p.l.z - f.z) < 1.1)) return 'Something is standing there';
    if (k === 'box' && of(h).some((p) => p.k === 'box')) return 'You have a claim box';
  }
  return pay();
}
const roofHeld = (h, x, z) => cellEdges(x, z).some(([a, b]) => edgePiece(h, a, b)) || around(x, z).some(([a, b]) => cellPiece(h, 'roof', a, b) && cellEdges(a, b).some(([c, d]) => edgePiece(h, c, d)));

/** Builds it. Returns the piece, or the reason it can't be built. */
export function place(actor, k, x, z, r = 0) {
  const ok = canPlace(actor, k, x, z, r); if (ok !== true) return ok;
  take(actor, k === 'bed' && has(actor, { bag: 1 }) ? { bag: 1 } : PIECES[k].need);
  const h = house(actor.plot) || begin(actor.plot, x, z, actor.name), p = add(h, k, x - h.x, z - h.z, r, 0, actor); rebuild(h.plot); emit('placed', { actor, piece: p }); return p;
}
/** Puts a piece into a house, free. Local coordinates. */
function add(h, k, x, z, r, tier, owner = {}) {
  const f = fix(k, x, z, r), c = PIECES[k], t = c.up ? tier : 0, y = heightOf(k), p = { id: nid('p'), k, tier: t, l: { x: f.x, y, z: f.z }, ...toWorld(h, f.x, y, f.z), r: f.r, hp: c.hp[t], maxHp: c.hp[t], owner: owner.id, plot: h.plot, open: false, at: now() };
  if (h.holes) h.holes = h.holes.filter((o) => !same(o, f) || !(o.k === k || isEdge(o.k) && isEdge(k)));
  W.pieces[p.id] = p; if (k === 'bed') { for (const q of of(h)) if (q.k === 'bed' && q !== p && q.owner === p.owner) delete W.pieces[q.id]; owner.bed = { x: p.x, z: p.z, id: p.id, on: h.plot }; }
  if (k === 'box' || k === 'crate') W.boxes[p.id] = { id: p.id, k: k === 'box' ? 'claim' : 'crate', x: p.x, y: p.y, z: p.z, l: { ...p.l }, on: h.plot, inv: {}, owner: owner.id, plot: h.plot, name: k === 'box' ? 'Claim box' : 'Storage crate', t: now() };
  return p;
}

export function canUpgrade(actor, p) {
  const c = PIECES[p?.k], need = c?.up?.[p.tier]; if (!need) return 'As strong as it gets';
  if (p.plot !== actor.plot) return `Belongs to plot ${p.plot}`; if (dist(actor, p) > REACH + 1) return 'Too far away';
  return has(actor, need) ? true : `Needs ${words(need, actor.inv)}`;
}
export function upgrade(actor, p) {
  const ok = canUpgrade(actor, p); if (ok !== true) return ok; const c = PIECES[p.k], part = p.hp / p.maxHp;
  take(actor, c.up[p.tier]); p.tier++; p.maxHp = c.hp[p.tier]; p.hp = Math.max(p.maxHp * part, p.maxHp * .5); emit('upgraded', { actor, piece: p }); return p;
}
export const mendCost = (p) => { const c = PIECES[p.k], base = p.tier ? c.up[p.tier - 1] : c.need, k = (1 - p.hp / p.maxHp) * .5; return Object.fromEntries(Object.entries(base).map(([i, n]) => [i, Math.max(1, Math.ceil(n * k))])); };
export function repair(actor, p) {
  if (!p || p.hp >= p.maxHp - 1) return 'Nothing to mend'; if (p.plot !== actor.plot) return `Belongs to plot ${p.plot}`; if (dist(actor, p) > REACH + 1) return 'Too far away';
  if (now() - (p.hurtAt || 0) < 8000) return 'It was just hit. Wait';
  const need = mendCost(p); if (!take(actor, need)) return `Needs ${words(need, actor.inv)}`; p.hp = p.maxHp; emit('repaired', { actor, piece: p }); return p;
}
export function takeDown(actor, p) {                         // your own piece, half back
  if (!p || p.plot !== actor.plot) return 'Not yours'; if (dist(actor, p) > REACH + 1) return 'Too far away';
  give(actor, Object.fromEntries(Object.entries(PIECES[p.k].need).map(([i, n]) => [i, Math.floor(n / 2)]).filter(([, n]) => n))); gone(p, actor, true); return true;
}
/** The nearest hole in the actor's own house, as {hole, x, z, need, why}, or null. */
export function holeNear(actor, r = 2.4) {
  const h = house(actor.plot); if (!h?.holes?.length || actor.deck !== h.plot) return null; let b = null, bd = r; for (const o of h.holes) { const d = Math.hypot(h.x + o.x - actor.x, h.z + o.z - actor.z) - (o.k === 'roof' ? .8 : 0); if (d < bd) { bd = d; b = o; } }
  return b && { hole: b, x: h.x + b.x, z: h.z + b.z, need: PIECES[b.k].need, why: has(actor, PIECES[b.k].need) ? '' : `Needs ${words(PIECES[b.k].need, actor.inv)}` };
}
/** Puts back what was knocked out. */
export function patch(actor) { const q = holeNear(actor); return !q ? 'Nothing to patch here' : q.why || place(actor, q.hole.k, q.x, q.z, q.hole.r); }

// ---------- breaking ----------
/** One blow. tool: an item id, 'gun' or 'blast'. Returns true when the piece falls. */
export function damagePiece(actor, p, dmg, tool = 'rock') {
  if (!p || !W.pieces[p.id]) return true;
  const d = dmg * siege(tool, p.tier || 0);
  p.hp -= d; p.hurtAt = now(); emit('pieceHit', { piece: p, by: actor, dmg: d, tool });
  if (actor && !actor.bump && actor.plot !== p.plot) alarm(p, actor);      // a knock is not a raid
  if (p.hp > 0) return false; gone(p, actor); return true;
}
const alarms = new Map();
function alarm(p, by) { const k = p.plot + '|' + by.id, t = now(); if (t - (alarms.get(k) || 0) > 120e3) emit('raid', { plot: p.plot, by, piece: p }); alarms.set(k, t); }
function gone(p, by, tidy = false) {
  delete W.pieces[p.id]; const h = house(p.plot);
  if (h && !tidy && (isEdge(p.k) || p.k === 'door' || p.k === 'roof')) (h.holes ||= []).push({ k: p.k, x: p.l.x, z: p.l.z, r: p.r });      // she remembers what was there, and sits lower until it is back
  const b = W.boxes[p.id]; if (b) { delete W.boxes[p.id]; if (Object.keys(b.inv).length) drop(b.x, b.z, b.inv, { name: b.name, plot: b.plot, owner: b.owner, y: b.y }); }
  emit('pieceGone', { piece: p, by });
  if (h) for (const q of of(h)) if (W.pieces[q.id] && !stands(h, q)) gone(q, by);        // what it held up comes down with it
}
/** Time took it: down it comes, with whatever it held up. */
export function collapse(p) { if (W.pieces[p.id]) gone(p, null); }
function stands(h, q) {
  const l = q.l; if (q.k === 'foundation') return true;
  if (isEdge(q.k)) return edgeCells(l.x, l.z, q.r).some(([a, b]) => cellPiece(h, 'foundation', a, b));
  if (q.k === 'door') return of(h).some((p) => p.k === 'doorway' && same(p.l, l));
  if (q.k === 'roof') return roofHeld(h, l.x, l.z);
  return !!floorUnder(h, l.x, l.z);
}
const fuses = [];
/** Sticks a breaching charge to a piece. Six seconds, everybody hears it. */
export function plant(actor, p) {
  if (!p || !W.pieces[p.id]) return 'Nothing to stick it to'; if (dist(actor, p) > REACH) return 'Too far away';
  if (!take(actor, { charge: 1 })) return 'No breaching charge';
  const dx = actor.x - p.x, dz = actor.z - p.z, d = Math.hypot(dx, dz) || 1, c = { by: actor, piece: p.id, x: p.x + dx / d * .3, y: (p.y || 0) + 1.2, z: p.z + dz / d * .3, left: FUSE, beep: 0, on: p.plot };
  Object.assign(c, { px: p.x, py: p.y, pz: p.z }); fuses.push(c); emit('planted', c); if (actor.plot !== p.plot) alarm(p, actor); return c;
}
function boom(c) {
  const at = W.pieces[c.piece]; if (at) { c.x += at.x - c.px; c.y += at.y - c.py; c.z += at.z - c.pz; }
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
const idle = new Map();                                      // open door -> seconds nobody stood near it
function setOpen(p, open) { p.open = open; idle.delete(p.id); rebuild(p.plot); }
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
/** A line tore a crate off somebody's deck: the furniture goes, the box and everything in it is loose cargo from here on. */
export function unmoor(b, by) {
  const p = W.pieces[b.id]; if (!p) return; delete W.pieces[p.id]; const plot = p.plot; Object.assign(b, { k: 'hold', name: 'Crate', plot: 0, owner: null, on: null, float: true, t: now() }); delete b.l;
  emit('pieceGone', { piece: p, by }); if (by && by.plot !== plot) alarm(p, by); emit('unmoored', { box: b, plot, by });
}
/** Puts a container down: on a deck it rides along, in deep water it floats, else it lies on the ground. info: {k, name, plot, owner} */
export function drop(x, z, inv, info = {}) {
  const b = { id: nid('b'), k: info.k || 'pack', x, y: info.y ?? heightAt(x, z), z, inv: { ...inv }, owner: info.owner || '', plot: info.plot || 0, name: info.name || 'Pack', t: now() };
  stow(b); if (b.on == null) { const w = G.waterAt?.(x, z) ?? -99, g = heightAt(x, z); if (w > g + .7) { b.float = true; b.y = w; } else b.y = g; } W.boxes[b.id] = b; emit('dropped', { box: b }); return b;
}
/** Everything carried, plus the key tag, in one pack where the actor stands. Call once per death. */
export function die(actor, by, how = '') {
  const inv = {}; for (const [i, n] of Object.entries(actor.inv || {})) if (n > 0 && i !== 'rock' && i !== 'line') inv[i] = n;
  if (actor.plot) inv['tag:' + actor.plot] = 1;
  actor.inv = { line: 1, rock: 1 }; actor.hot = ['line', 'rock', null, null, null, null]; actor.weapon = 'line';
  const box = Object.keys(inv).length ? drop(actor.x, actor.z, inv, { name: actor.name || 'Somebody', plot: actor.plot || 0, owner: actor.id, y: actor.deck != null ? actor.y : undefined }) : null;
  emit('died', { actor, by, how, box }); return box;
}

// ---------- solids, in house space. house.js turns them into walls people bump into; pieces.js draws whatever is in W ----------
export function solidsOf(p) {
  const { x, z } = p.l, yaw = p.r * HALF, c = Math.cos(yaw), s = Math.sin(yaw), b = { x, z, yaw, y0: p.l.y, y1: p.l.y + EXT[p.k][1], piece: p.id };
  if (p.k === 'wall') return [{ ...b, hx: 1.5, hz: .16 }];
  if (p.k === 'doorway') return [-1.21, 1.21].map((o) => ({ ...b, x: x + c * o, z: z - s * o, hx: .29, hz: .16 }));   // a touch wider than it looks: a body on a 1 m walking grid must fit
  if (p.k === 'door') return p.open ? [] : [{ ...b, hx: .75, hz: .12, door: p.id }];                                    // door: paths may ask for it to be opened
  return PIECES[p.k].r ? [{ ...b, r: PIECES[p.k].r }] : [];
}
/** save.js calls it after loading. */
export function redraw() { for (const plot in W.houses || {}) rebuild(plot); }

// ---------- eight houses. rooms and open decks are cells; `door` is the edge of a room: [x, z, side] side 0 south 1 east 2 north 3 west ----------
const SHAPES = [
  { rooms: [[0, 0]], open: [[0, -1], [1, -1], [1, 0]], doors: [[0, 0, 2]] },                           // yours: one closed room, three open planks to stand, aim and land on. The porch faces north, away from the wave
  { rooms: [[0, 0], [0, -1]], open: [[0, 1], [-1, 1], [-1, 0]], doors: [[0, 0, 0], [0, -1, 0]] },
  { rooms: [[0, 0], [1, 0]], open: [[0, 1], [1, 1]], doors: [[0, 0, 0]] },
  { rooms: [[0, 0]], open: [[0, 1], [0, -1], [1, 0]], doors: [[0, 0, 0], [0, 0, 1]] },
  { rooms: [[0, 0], [0, -1], [1, -1]], open: [[1, 0], [1, 1], [0, 1]], doors: [[0, 0, 1]] },
  { rooms: [[0, 0]], open: [[-1, 0], [1, 0], [0, 1]], doors: [[0, 0, 0]] },
  { rooms: [[0, 0], [1, 0], [0, -1], [1, -1]], open: [[0, 1], [1, 1]], doors: [[0, 0, 0]] },
  { rooms: [[0, 0], [0, -1]], open: [[1, -1], [1, 0], [-1, 0]], doors: [[0, -1, 1], [0, 0, 3]] },
];
const SIDE = [[0, 1, 0], [1, 0, 1], [0, -1, 0], [-1, 0, 1]];
/** The whole house as steps in building order, in house space: [{k, x, z, r, plot}] */
function planOf(plot, style) {
  const S = SHAPES[((style % 8) + 8) % 8], room = new Set(S.rooms.map(String)), out = [], done = new Set(), put = (k, x, z, r = 0) => out.push({ k, x, z, r, plot }), doors = new Set(S.doors.map(String));
  for (const [i, j] of [...S.rooms, ...S.open]) put('foundation', i * CELL, j * CELL);
  for (const [i, j] of S.rooms) SIDE.forEach(([a, b, odd], q) => {
    const x = i * CELL + a * 1.5, z = j * CELL + b * 1.5, key = x + '|' + z, door = doors.has([i, j, q].join()); if (done.has(key) || room.has([i + a, j + b].join()) && !door) return; done.add(key); put(door ? 'doorway' : 'wall', x, z, odd); if (door) put('door', x, z, odd);
  });
  for (const [i, j] of S.rooms) put('roof', i * CELL, j * CELL);
  const [ri, rj] = S.rooms[S.rooms.length - 1], many = S.rooms.length > 1; const back = S.doors[0][2] === 2 ? 1 : -1; put('box', ri * CELL - 1, rj * CELL + back); put('crate', ri * CELL + 1, rj * CELL + back); put('bed', -1, many ? 0 : -.5 * back);
  const [oi, oj] = S.open[0]; put('light', oi * CELL - 1, oj * CELL + (oj < 0 ? -1 : 1));
  if (plot !== 14) { const [ci, cj] = S.open[S.open.length - 1]; put('crate', ci * CELL + 1, cj * CELL + 1); }          // a second one out on deck: boarding pays at once
  return out;
}
/** Fills a new house for somebody, free. house.starter calls it. */
export function furnish(h, owner = {}, style = 0, tier = 0) { h.style = style; const o = { id: owner.id ?? 'plot' + h.plot, name: owner.name }; for (const s of planOf(h.plot, style)) add(h, s.k, s.x, s.z, s.r, tier, owner.id ? owner : o); stock(h); }
/** What is in the crates on the first morning: enough for you to start, enough in theirs to be worth a line. */
const STOCK = [                                              // behind the door: worth the door
  { hatchet: 1, metal: 40, scrap: 22, powder: 12 }, { pipegun: 1, shell: 8, stone: 60 }, { alloy: 22, metal: 60, scrap: 26 }, { hatchet: 1, meat: 4, powder: 20, alloy: 12 }, { pipegun: 1, shell: 10, ration: 2 }, { alloy: 18, charge: 1, powder: 18 }, { pick: 1, alloy: 14, shell: 6, fibre: 30 },
], DECK = [{ scrap: 9, ration: 1 }, { shell: 4, bandage: 1 }, { scrap: 7, bandage: 1, fibre: 14 }, { ration: 1, shell: 3 }, { scrap: 11, wood: 30 }, { bandage: 2, scrap: 6 }, { powder: 6, ration: 1 }];
function stock(h) { let n = 0; for (const b of Object.values(W.boxes)) if (b.on === h.plot && b.plot === h.plot) Object.assign(b.inv, b.k === 'claim' ? { wood: 80 } : h.plot === 14 ? { wood: 40, ration: 1, scrap: 5 } : (n++ ? DECK : STOCK)[h.plot % 7]); }
const built = (h, s) => of(h).some((p) => p.k === s.k && Math.abs(p.l.x - s.x) < .6 && Math.abs(p.l.z - s.z) < .6);
/** What a house still lacks, as steps for place(): world coordinates of this moment. */
export const blueprint = (plot, style) => planOf(+plot, style ?? house(plot)?.style ?? +plot);
export function nextStep(plan) { const h = plan.length && house(plan[0].plot); if (!h) return plan[0] || null; const s = plan.find((q) => !built(h, q)); return s ? { ...s, x: h.x + s.x, z: h.z + s.z } : null; }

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
  const floor = heightAt(a.x, a.z), along = (a.x - cx) * ux + (a.z - cz) * uz;                      // along: how far the camera stands behind you
  const t = dy < -.02 ? (cy - floor) / -dy * flat : 1e3, d = t < along + 5.2 ? Math.max(t, along + 1.1) : along + 2.4;     // looking at the sky means an arm's length ahead
  return { x: cx + ux * d, z: cz + uz * d };
}
/** After a piece goes up: stay on this kind while there is a place for another, else move on to what the house lacks. */
function nextKind(a, k) {
  const h = house(a.plot), P = of(h), n = (q) => P.filter((p) => p.k === q), roofs = n('roof').length, edges = n('foundation').flatMap((f) => cellEdges(f.l.x, f.l.z)), outer = edges.filter(([x, z]) => edges.filter(([u, v]) => same({ x, z }, { x: u, z: v })).length === 1), open = outer.some(([x, z]) => !edgePiece(h, x, z));
  const bare = n('doorway').some((d) => !P.some((q) => q.k === 'door' && same(q.l, d.l))), unroofed = n('foundation').some((f) => !cellPiece(h, 'roof', f.l.x, f.l.z) && roofHeld(h, f.l.x, f.l.z)), rest = () => (bare ? 'door' : unroofed && !roofs ? 'roof' : !n('box').length ? 'box' : !n('crate').length ? 'crate' : k);
  return k === 'wall' && !open || k === 'door' && !bare || k === 'roof' && !unroofed || k === 'box' ? rest() : k === 'doorway' ? 'door' : k;
}
/** What B should offer first. */
function firstWant(a) { const h = house(a.plot), n = (k) => of(h).filter((p) => p.k === k).length; return !n('foundation') ? 'foundation' : !n('doorway') ? 'doorway' : n('wall') < 3 ? 'wall' : !n('door') ? 'door' : !n('roof') ? 'roof' : !n('box') ? 'box' : n('foundation') < 3 ? 'foundation' : 'wall'; }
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
  for (let i = fuses.length - 1; i >= 0; i--) { const c = fuses[i]; c.left -= dt; const q = W.pieces[c.piece]; if (q) { c.x += q.x - c.px; c.y += q.y - c.py; c.z += q.z - c.pz; c.px = q.x; c.py = q.y; c.pz = q.z; } if ((c.beep -= dt) < 0) { c.beep = c.left > 2 ? .6 : .18; emit('beep', c); } if (c.left <= 0) { fuses.splice(i, 1); boom(c); } }
  if ((tick += dt) < .5) return; const span = tick; tick = 0;
  const bodies = [G.player, ...G.enemies];
  for (const p of all()) if (p.k === 'door' && p.open) { const q = bodies.some((a) => a && !a.dead && Math.abs(a.x - p.x) + Math.abs(a.z - p.z) < 3.2) ? 0 : (idle.get(p.id) || 0) + span; idle.set(p.id, q); if (q > 2.5) { setOpen(p, false); emit('door', { piece: p }); } }
  const t = now(); for (const b of Object.values(W.boxes)) if (b.k === 'pack' && t - b.t > 25 * 60e3) { delete W.boxes[b.id]; }
}
export async function init() {
  boxes.init();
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
  on('unmoored', ({ plot, by }) => { if (yours({ plot }) && by !== G.player) tell(`${who(by)}, hooked your crate off the deck`); });
  on('rotted', ({ piece }) => { if (yours(piece)) tell(`Your ${PIECES[piece.k].name.toLowerCase()} rotted through. Feed the claim box`); });
}
export { HOUR };
