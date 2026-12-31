// The use key: one thing at a time, the nearest one in front of you or in the middle of the picture. Owner: marchetti.
import { G, W, dist, angDiff, yawTo } from './state.js';
import { consume } from './input.js';
import * as base from './base.js';
import * as hud from './hud.js';
import * as bag from './bag.js';
import { canWait, wait } from './tripclock.js';
import { rest } from './survive.js';
import { inReach, throwRope, update as pullLines } from './rope.js';
let V = {}; import('./voyage.js').then((m) => { V = m; }).catch(() => {});

const left = (q) => { const h = base.hoursLeft?.(q.plot ?? q); return !Number.isFinite(h) ? 'keeps the place standing' : h <= 0 ? 'empty: the place is rotting' : `upkeep for ${h < 1 ? 'under an hour' : h < 48 ? Math.round(h) + ' hours' : Math.round(h / 24) + ' days'}`; };
const say = (r) => { if (typeof r === 'string') hud.toast?.(r); return r; };
function find(p) {
  const over = inReach(p); if (over) return { act: () => say(throwRope(p, over)), text: `Throw ${over.name} a rope`, o: over };
  if (canWait()) { const look0 = Object.values(W.boxes).some((b) => dist(b, p) < 3) ; if (!look0) return { act: () => say(wait()), text: 'Wait for the boat', o: p }; }
  const C = V.CORD; if (C && dist(p, C) < 2.4) { const by = G.trip?.captain !== false; return { act: () => say(V.pullHorn(p)), text: by ? 'The cord. The Captain says no' : 'Pull the horn', o: C }; }
  let best = null, bs = 3.4; const look = (o, act, text, bias = 0) => { const y = yawTo(p, o), d = dist(p, o) + Math.min(Math.abs(angDiff(p.yaw, y)), Math.abs(angDiff(G.camYaw ?? p.yaw, y))) * 0.5 + bias; if (dist(p, o) < 3 && d < bs) { bs = d; best = { act, text, o }; } };
  for (const b of base.boxesNear(p.x, p.z, 3)) {
    const mine = b.plot === p.plot, bare = !Object.keys(b.inv || {}).length; if (bare && !mine) continue;                  // nothing in it, nothing to say
    look(b, () => bag.openBag(b), b.k === 'pack' ? `Search ${b.owner === p.id ? 'your pack' : b.name || 'the pack'}` : b.k === 'claim' ? (mine ? `Claim box, ${left(b)}` : `Open bay ${b.plot}'s claim box`) : b.k === 'hold' ? 'Open the hold crate' : b.plot && !mine ? `Open bay ${b.plot}'s crate` : 'Open the crate', -0.3);
  }
  const boom = p.inv.charge > 0, others = [];
  for (const q of base.piecesNear(p.x, p.z, 3)) {
    const key = q.plot === p.plot || p.inv[`tag:${q.plot}`];
    if (q.k === 'door') look(q, () => say(!key && boom ? base.plant(p, q) : base.openDoor(p, q)), key ? (q.open ? 'Close the door' : q.plot === p.plot ? 'Open your door' : `Open bay ${q.plot} with the key tag`) : boom ? `Plant a charge on bay ${q.plot}'s door` : `Locked. Plot ${q.plot}`);
    else if (q.k === 'wall' && !key && boom) others.push(q);
    else if (q.k === 'bed' && q.owner === p.id) look(q, () => { p.bed = { x: q.x, z: q.z }; if (say(rest(p)) === true) hud.toast?.('You slept. Time went by without you.'); }, 'Sleep here');
    else if (q.k === 'bench') look(q, () => bag.openBag(null), 'Use the workbench', 0.4);
  }
  if (!best) for (const q of others) look(q, () => say(base.plant(p, q)), `Plant a charge on bay ${q.plot}'s wall`);
  if (p.bed && !best && dist(p, p.bed) < 2) best = { act: () => { if (say(rest(p)) === true) hud.toast?.('You slept. Time went by without you.'); }, text: 'Sleep here' };
  return best;
}
let t = 0, cur = null;
export function update(dt) {
  pullLines(dt);
  if (G.mode !== 'play' || !G.player?.inv) { hud.prompt?.(''); return; }
  if ((t -= dt) < 0) { t = 0.1; cur = G.building ? null : find(G.player); hud.prompt?.(cur?.text || ''); }
  if (cur && consume('use')) { cur.act(); t = 0; }
}
