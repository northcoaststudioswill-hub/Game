// What an actor does with things: gather, craft, eat, equip. Owner: marchetti.
// Player and bots call the same functions. A string back means "no, because ...".
import { G, W, now, dist, emit } from './state.js';
import { NODES, LOOT } from './map.js';
import { ITEMS, RECIPES, NODE, BITE, isHand, itemName } from './items.js';
import { heightAt } from './nav.js';
import { FOOD, REFILL, TABLES, roll, wear } from './economy.js';
import { place, snap } from './base.js';
export { place, canPlace, snap, upgrade, repair, damagePiece, openDoor, plant, loot, store, drop, die, piecesNear, boxesNear, pieceHit, claimAt } from './base.js';   // one front door for every action

// ---- inventory: one dictionary per actor ----
export const has = (a, need) => Object.entries(need).every(([k, n]) => (a.inv[k] || 0) >= n);
export function give(a, inv) {
  for (const k in inv) { const n = Math.floor(inv[k]); if (n > 0) { a.inv[k] = (a.inv[k] || 0) + n; if (isHand(k)) toHot(a, k); } }
  return inv;
}
export function take(a, need) {
  if (!has(a, need)) return false;
  for (const k in need) { a.inv[k] -= need[k]; if (a.inv[k] <= 0) { delete a.inv[k]; const i = a.hot.indexOf(k); if (i >= 0) a.hot[i] = null; if (a.weapon === k) a.weapon = a.hot.find((h) => h && isHand(h)) || 'none'; } }
  return true;
}
function toHot(a, k) { if (a.hot.includes(k)) return; const i = a.hot.findIndex((h) => !h); if (i >= 0) a.hot[i] = k; }
export function equip(a, item) {
  if (item !== 'none' && (!isHand(item) || !a.inv[item])) return 'You are not carrying that';
  a.weapon = item; emit('equipped', { actor: a, item }); return true;
}
/** Gives any actor what the inventory needs. Bots and the player both go through this once. */
export function kit(a, inv = { line: 1, rock: 1 }) { a.inv = {}; a.hot = [null, null, null, null, null, null]; a.food = 80; a.cold = 0; a.bed ||= null; give(a, inv); a.weapon = a.hot[0] || 'none'; return a; }

// ---- gathering ----
const RANGE = 4.5;
export function gather(a, n, { sweet = false, streak = 0 } = {}) {
  const T = NODE[n.kind]; if (!T || n.hp <= 0) return 'Nothing left here';
  if (dist(a, n) > RANGE) return 'Too far away';
  const bite = Math.min(n.hp, (T.tool[a.weapon] ?? BITE) * (sweet ? 1.5 : 1)), got = {}, bonus = sweet ? 1.25 + Math.min(streak, 5) * 0.08 : 1;
  n.hp -= bite; n.owe ||= {};
  for (const k in T.give) { const o = (n.owe[k] || 0) + T.give[k] * bite * bonus, w = Math.floor(o); n.owe[k] = o - w; if (w) got[k] = w; }
  if (n.hp <= 0) {
    n.hp = 0; n.back = now() + T.back * 60e3; n.fallYaw = Math.atan2(n.x - a.x, n.z - a.z);
    for (const [k, lo, hi, p] of T.spill || []) if (Math.random() < p) got[k] = (got[k] || 0) + lo + Math.floor(Math.random() * (hi - lo + 1));
    for (const k in T.last || {}) got[k] = (got[k] || 0) + T.last[k];
    emit('nodeGone', { actor: a, node: n });
  }
  give(a, got); emit('gathered', { actor: a, node: n, inv: got, sweet }); worn(a); return got;
}
/** One blow's wear on whatever is in the hand. Voss calls it for shots and hits too. */
export function worn(a, item = a.weapon) { const gone = wear(a, item); if (gone) { take(a, { [gone]: 1 }); emit('broke', { actor: a, item: gone }); } return gone; }
const cells = new Map(), CELL = 16, cell = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
export function nodesNear(x, z, r) {
  const out = [], c = Math.ceil(r / CELL), cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
  for (let i = -c; i <= c; i++) for (let j = -c; j <= c; j++) for (const n of cells.get(`${cx + i},${cz + j}`) || []) if (n.hp > 0 && Math.hypot(n.x - x, n.z - z) < r + n.r) out.push(n);
  return out;
}

// ---- crafting ----
export const benchNear = (a) => Object.values(W.pieces).some((p) => p.k === 'bench' && dist(p, a) < 4);
export function canCraft(a, item) {
  const r = RECIPES[item]; if (!r) return 'Nobody knows how to make that';
  if (r.bench && !benchNear(a)) return 'Needs a workbench';
  const short = Object.entries(r.need).filter(([k, n]) => (a.inv[k] || 0) < n).map(([k, n]) => `${n - (a.inv[k] || 0)} ${itemName(k)}`);
  return short.length ? `Needs ${short.join(' and ')} more` : true;
}
export function craft(a, item) {
  const ok = canCraft(a, item); if (ok !== true) return ok;
  const r = RECIPES[item], n = r.n || 1, first = !a.inv[item]; take(a, r.need); give(a, { [item]: n });
  if (first && isHand(item)) equip(a, item);
  emit('crafted', { actor: a, item, n }); return { [item]: n };
}

// ---- using things ----
export function use(a, item) {
  const I = ITEMS[item]; if (!I || !a.inv[item]) return 'You are not carrying that';
  if (isHand(item)) return equip(a, item);
  if (I.kind === 'food') { if (a.food > 96 && a.hp >= a.maxHp) return 'You are not hungry'; take(a, { [item]: 1 }); a.food = Math.min(100, a.food + (FOOD[item] ?? I.food)); a.hp = Math.min(a.maxHp, a.hp + I.hp); }
  else if (I.kind === 'care') { if (a.hp >= a.maxHp) return 'You are not hurt'; take(a, { [item]: 1 }); a.hp = Math.min(a.maxHp, a.hp + I.hp); }
  else if (I.kind === 'bag') { if (a.deck !== a.plot) return 'Lay it on your own deck, or the sea takes it'; const s = snap(a, 'bed'), r = place(a, 'bed', s.x, s.z, s.r); if (typeof r === 'string') return r; }
  else return 'That does nothing on its own';
  emit('used', { actor: a, item }); return true;
}

// ---- nodes on the ground. Data only: nodes.js draws W.nodes and makes them solid ----
const ALIAS = { stalk: 'trunk', rock: 'ore', ore: 'scrapore', bush: 'fibre' };          // map.js names -> what is drawn and paid out
export const nodes = [];
let checkT = 0;
export function init() {
  const old = W.nodes; W.nodes = {};
  for (const s of NODES) {
    const kind = ALIAS[s.kind] || s.kind, T = NODE[kind]; if (!T) continue; const was = old[s.id], k = s.s || s.scale || 1;
    const n = { id: s.id, kind, x: s.x, y: heightAt(s.x, s.z), z: s.z, r: T.r * k, h: T.h * k, hp: T.hp, maxHp: T.hp, back: 0, yaw: s.yaw || 0, scale: k };
    if (was) { n.hp = was.hp; n.back = was.back || 0; } W.nodes[n.id] = n;
    nodes.push(n); const c = cell(n.x, n.z); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(n);
  }
}
// Loot boxes: a fixed spot, a table, filled again REFILL after somebody emptied it and nobody is looking.
function stock(t) {
  for (const l of LOOT) {
    let b = W.boxes[l.id];
    if (!b) { b = W.boxes[l.id] = { id: l.id, k: 'loot', x: l.x, y: heightAt(l.x, l.z), z: l.z, yaw: l.yaw || 0, inv: roll(l.table), owner: null, plot: 0, name: 'Crate', t }; emit('boxMade', { box: b }); }
    else if (!Object.keys(b.inv).length) { b.empty ||= t; if (t - b.empty > REFILL && dist(b, G.player) > 40) { b.inv = roll(l.table); b.empty = 0; } }
  }
}
export function update(dt) {
  if ((checkT -= dt) > 0) return; checkT = 1; const t = now(); stock(t);
  for (const n of nodes) if (n.hp <= 0 && t > n.back && dist(n, G.player) > 25) { n.hp = n.maxHp; delete n.fallYaw; n.owe = {}; emit('nodeBack', { node: n }); }
}
