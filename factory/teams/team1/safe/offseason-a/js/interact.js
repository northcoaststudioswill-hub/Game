// The use key: one thing at a time, the nearest one in front of you. Owner: marchetti.
import { G, W, dist, angDiff, yawTo } from './state.js';
import { consume } from './input.js';
import * as base from './base.js';
import * as hud from './hud.js';
import * as bag from './bag.js';
import { rest } from './survive.js';

const left = (q) => { const h = base.hoursLeft?.(q.plot ?? q); return !Number.isFinite(h) ? 'keeps the place standing' : h <= 0 ? 'empty: the place is rotting' : `upkeep for ${h < 1 ? 'under an hour' : h < 48 ? Math.round(h) + ' hours' : Math.round(h / 24) + ' days'}`; };
const say = (r) => { if (typeof r === 'string') hud.toast?.(r); return r; };
function find(p) {
  let best = null, bs = 3.4; const look = (o, act, text, bias = 0) => { const d = dist(p, o) + Math.abs(angDiff(p.yaw, yawTo(p, o))) * 0.5 + bias; if (dist(p, o) < 3 && d < bs) { bs = d; best = { act, text, o }; } };
  for (const b of base.boxesNear(p.x, p.z, 3)) look(b, () => (bag.openBag(b)), b.k === 'pack' ? `Search ${b.name || 'the pack'}` : b.k === 'hold' ? 'Open the hold crate' : 'Open the crate', -0.3);
  for (const q of base.piecesNear(p.x, p.z, 3)) {
    if (q.k === 'door') look(q, () => say(base.openDoor(p, q)), q.plot === p.plot || p.inv?.[`tag:${q.plot}`] ? (q.open ? 'Close the door' : q.plot === p.plot ? 'Open your door' : `Open plot ${q.plot} with the key tag`) : `Locked. Plot ${q.plot}`);
    else if (q.k === 'bed' && q.owner === p.id) look(q, () => { p.bed = { x: q.x, z: q.z }; if (say(rest(p)) === true) hud.toast?.('You slept. Time went by without you.'); }, 'Sleep here');
    else if (q.k === 'box' && q.plot === p.plot) look(q, () => bag.openBag(q), `Claim box, ${left(q)}`);
    else if (q.k === 'bench') look(q, () => bag.openBag(null), 'Use the workbench', 0.4);
  }
  if (p.bed && !best && dist(p, p.bed) < 2) best = { act: () => { if (say(rest(p)) === true) hud.toast?.('You slept. Time went by without you.'); }, text: 'Sleep here' };
  return best;
}
let t = 0, cur = null;
export function update(dt) {
  if (G.mode !== 'play' || !G.player?.inv) { hud.prompt?.(''); return; }
  if ((t -= dt) < 0) { t = 0.1; cur = G.building ? null : find(G.player); hud.prompt?.(cur?.text || ''); }
  if (cur && consume('use')) { cur.act(); t = 0; }
}
