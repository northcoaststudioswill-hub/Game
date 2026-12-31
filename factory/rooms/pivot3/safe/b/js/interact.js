// The use key: one thing at a time, the nearest one in front of you or in the middle of the picture. Owner: marchetti.
import { G, W, dist, angDiff, yawTo } from './state.js';
import { consume } from './input.js';
import * as base from './base.js';
import * as hud from './hud.js';
import * as bag from './bag.js';
import { rest } from './survive.js';
import * as line from './line.js';
import { itemName } from './items.js';

const left = (q) => { const h = base.hoursLeft?.(q.plot ?? q); return !Number.isFinite(h) ? 'keeps the place standing' : h <= 0 ? 'empty: the place is rotting' : `upkeep for ${h < 1 ? 'under an hour' : h < 48 ? Math.round(h) + ' hours' : Math.round(h / 24) + ' days'}`; };
const NAMES = { wall: 'wall', doorway: 'doorway', door: 'door', roof: 'roof' }, price = (need) => Object.entries(need).map(([i, n]) => `${n} ${itemName(i).toLowerCase()}`).join(', ');
const say = (r) => { if (typeof r === 'string') hud.toast?.(r); return r; };
function find(p) {
  let best = null, bs = 3.4; const look = (o, act, text, bias = 0) => { const y = yawTo(p, o), d = dist(p, o) + Math.min(Math.abs(angDiff(p.yaw, y)), Math.abs(angDiff(G.camYaw ?? p.yaw, y))) * 0.5 + bias; if (dist(p, o) < 3 && d < bs) { bs = d; best = { act, text, o }; } };
  for (const b of base.boxesNear(p.x, p.z, 3)) {
    const mine = b.plot === p.plot, bare = !Object.keys(b.inv || {}).length; if (bare && !mine) continue;                  // nothing in it, nothing to say
    look(b, () => bag.openBag(b), b.k === 'pack' ? `Search ${b.owner === p.id ? 'your pack' : b.name || 'the pack'}` : b.k === 'claim' ? (mine ? `Claim box, ${left(b)}` : `Open plot ${b.plot}'s claim box`) : b.k === 'hold' ? 'Open the hold crate' : b.plot && !mine ? `Open plot ${b.plot}'s crate` : 'Open the crate', -0.3);
  }
  const boom = p.inv.charge > 0, others = [];
  for (const q of base.piecesNear(p.x, p.z, 3)) {
    const key = q.plot === p.plot || p.inv[`tag:${q.plot}`];
    if (q.k === 'door') look(q, () => say(!key && boom ? base.plant(p, q) : base.openDoor(p, q)), key ? (q.open ? 'Close the door' : q.plot === p.plot ? 'Open your door' : `Open plot ${q.plot} with the key tag`) : boom ? `Plant a charge on plot ${q.plot}'s door` : `Locked. Plot ${q.plot}`);
    else if (q.k === 'wall' && !key && boom) others.push(q);
    else if (q.k === 'bed' && q.owner === p.id) look(q, () => { p.bed = { x: q.x, z: q.z }; if (say(rest(p)) === true) hud.toast?.('You slept. Time went by without you.'); }, 'Sleep here');
    else if (q.k === 'bench') look(q, () => bag.openBag(null), 'Use the workbench', 0.4);
  }
  const hook = p.deck != null && line.nearCut?.(p); if (hook) return { act: () => line.cut(hook, p), text: `Cut ${hook.by?.name ? hook.by.name + "'s" : 'the'} line`, o: hook.b };   // before anything else: they are pulling your house
  const hole = base.holeNear?.(p); if (hole) look(hole, () => say(base.patch(p)), hole.why ? `Patch the ${NAMES[hole.hole.k]}: ${hole.why.toLowerCase()}` : `Patch the ${NAMES[hole.hole.k]}, ${price(hole.need)}`, -0.2);
  for (const q of base.piecesNear(p.x, p.z, 1.4)) if (q.plot === p.plot && NAMES[q.k] && q.hp < q.maxHp * 0.85) { const need = base.mendCost(q); look(q, () => say(base.repair(p, q)), `Mend the ${NAMES[q.k]}, ${price(need)}`, 0.15); }
  if (!best) for (const q of others) look(q, () => say(base.plant(p, q)), `Plant a charge on plot ${q.plot}'s wall`);
  if (p.bed && !best && dist(p, p.bed) < 2) best = { act: () => { if (say(rest(p)) === true) hud.toast?.('You slept. Time went by without you.'); }, text: 'Sleep here' };
  return best;
}
let t = 0, cur = null;
export function update(dt) {
  if (G.mode !== 'play' || !G.player?.inv) { hud.prompt?.(''); return; }
  if ((t -= dt) < 0) { t = 0.1; cur = G.building ? null : find(G.player); hud.prompt?.(cur?.text || ''); }
  if (cur && consume('use')) { cur.act(); t = 0; }
}
