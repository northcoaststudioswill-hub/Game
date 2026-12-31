// THE GREAT ROPE, AND OUNCE (Kit; Noor's words, Pip's figure). It hangs before the open front, from the gold floor down to the quay. In the lower loop lies everything the market owns; in the topmost pan sits Ounce, very still, and thinks she holds up the house.
//   She does not: what lies below is heavier than she is. He puts his bell in her place, then she dares to stand up; he calls it back, she shuts her eyes, it dips a finger's breadth, and stays.
//   Only the two of them TOGETHER with his bell are heavier than the market: as soon as both are in the pan they go home, slowly, down past every room he has set right, and the market's goods come up past them.
//   Whatever another rope of the house does for the first time, she feels in her seat, and calls.        events 'ounce:say' { line, pos }  'ounce:step' { step: 'bell' | 'up' | 'shut' | 'peek' | 'in' | 'home' }
import * as THREE from 'three'; import { rope } from './rope.js'; import { createOunce } from '../chars/ounce.js'; import { OUNCE, ounce } from '../story/words.js'; import { createBubble } from '../town/bubble.js';
export const GOODS = 5, HER = 3;
export function great(K, G, Q, { x, z, y0, y1, top, floors }) {
  const { pile, bx, cyl, ball, frame } = Q, V = THREE.Vector3, R = rope(K, G, { color: 0xf6ead2, reach: 0, top, k: 4.4, max: 5.2, pull: 1.6, items: [{ kind: 'pan', square: true, r: 2.6, at: [-x, z], home: y1, lo: y0 + .25, hi: y1, w: HER }, { kind: 'pan', square: true, r: 2.6, at: [x, z], home: y0 + .1, lo: y0 + .1, hi: y1 - .15, w: GOODS }] }), [H, L] = R.items;
  frame(top + .7, [-x - 3, z], [x + 3, z]); for (const s of [-1, 1]) K.beam([s * (x + 2.4), top + .7, z], [s * (x + 2.4), top - 2, z - 8.4], .4, .4, { mat: 'wood_dark', collide: false });
  // everything the market owns. Grey: crates, sacks, a wheel of cheese, a chair
  pile([[bx(1.7, 1.5, 1.5), 'wood', -1.4, .75, -1.2], [bx(1.5, 1.1, 1.4), 'wood_dark', .5, .55, -1.3], [bx(1.1, 1, 1.1), 'wood', -1.2, 2, -1.2], [bx(1.2, 1.2, 1.2), 'wood', 1.6, .6, .9], ...[[-1.5, 1.2, .7], [-.3, 1.4, .62], [.2, .4, .55]].map(([X, Z, r]) => [ball(r, 12).scale(1, 1.15, 1), 'white', X, r, Z]), [cyl(.6, .6, .45, 16), 'yellow', .5, 1.32, -1.3], [cyl(.35, .35, .5, 14), 'red', 1.6, 1.45, .9]], L.body);
  const o = createOunce(G), root = new THREE.Group(); root.add(o.group); K.root.add(root); const seat = new V(-x + .2, 0, z + 1.7), aside = new V(-x + 1.5, y1, z - 4), inn = new V(-x + 1.2, 0, z + .9), quay = new V(-x + 3.6, y0, z + 2.6), me = { pos: new V(), top: 1.8 }, p = new V(), from = new V(), to = new V();
  let st = 'hold', t = 0, k = 1, dip = 0, dipT = 0, say = null, face = 0, quiet = 0, next = null, asleep = 0; const said = [], line = l => { if (!l) return false; G.events.emit('ounce:say', { line: l, pos: me.pos }); return true; };
  const shout = key => { const l = ounce(key, said); if (!l || quiet > 0) { next = l || next; return; } quiet = 4.2; line(l); G.ui?.toast?.(Array.isArray(l) ? l.join(' ') : l, 3.6); };
  const hush = () => say?.close?.(), talk = l => { spoke = 5; try { say ??= createBubble(G, []); say.open(me, Array.isArray(l) ? l : [l], OUNCE.name); } catch { G.ui?.toast?.(Array.isArray(l) ? l.join(' ') : l, 3.2); } line(l); }, step = s => { st = s; t = 0; G.events.emit('ounce:step', { step: s }); }, walk = (a, b) => { from.copy(p); to.copy(a); k = 0; if (b != null) face = b; };
  const feel = () => { dipT = .5; o.startle?.(); }, top0 = w => OUNCE.top.find(q => q.when === w)?.say || [];
  let done = 0, light = false, told = false, spoke = 0;
  K.updaters.push((T, dt) => {
    if (!dt) return; const P = G.player, up = P.pos.y > y1 - 1 && P.pos.y < y1 + 9; t += dt; quiet -= dt; if (spoke > 0 && (spoke -= dt) <= 0) hush(); if (next && quiet <= 0) { const l = next; next = null; quiet = 4.2; line(l); G.ui?.toast?.(Array.isArray(l) ? l.join(' ') : l, 3.6); }
    // one rope: whatever he does further down she feels up here. First time each
    const n = floors().filter(r => r.moved).length; if (n > done) { done = n; feel(); shout(!light ? 'light' : n === 2 ? 'two' : n === 3 ? 'three' : ''); light = true; } if (T > 5 && !said.includes('ounce:in') && P.pos.z < 1) shout('in'); if (up && st === 'hold' && P.pos.z > z - 8.5) shout('near');
    // the pan is caught until she knows it holds
    dipT = Math.max(0, dipT - dt); dip += ((dipT > 0 || st === 'shut' && t > .35 && t < 1.1 ? .16 : 0) - dip) * Math.min(1, dt * 14); const free = st === 'free' || st === 'in' || st === 'ride' || st === 'home'; R.lock = !free; if (!free) H.y = y1 - dip; H.w = st === 'hold' || st === 'bell' || st === 'ride' ? HER : 0;
    if (st === 'hold' && !told && up && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 7) { told = true; talk(top0('sit')); }
    if (st === 'hold' && H.bell) { step('bell'); talk(top0('bell')); }
    if (st === 'bell') { if (!H.bell) step('hold'); else if (t > 2.2) { step('up'); walk(aside); } }
    if (st === 'up' && k >= 1 && t > 1.2 && !H.bell) { step('shut'); talk(top0('call')); }
    if (st === 'shut' && t > 2.6) { step('peek'); talk(top0('still')); }
    if (st === 'peek' && t > 3.4) step('free');
    if (st === 'free' && H.him && H.y > y1 - 1) { step('in'); walk(inn.setY(H.y)); } if (st === 'in' && k >= 1) step(H.him ? 'ride' : 'free'), st === 'free' && walk(aside); if (st === 'ride' && !H.him && H.y > y1 - 1.5) { step('free'); walk(aside); }
    if (st === 'ride' && H.y <= H.lo + .05) { step('home'); walk(quay); G.game.setCheckpoint(new V(0, y0 + .1, z + 2), Math.PI);   /* no bubble that wants to carry him up again */ G.events.emit('try:end', { move: 'scales' }); }
    if (st === 'home' && t > 3.2 && !asleep) { asleep = 1; G.events.emit('level:done', { id: 'scales' }); }
    k = Math.min(1, k + dt * 1.9); const e = k * k * (3 - 2 * k); if (st === 'hold' || st === 'bell') p.set(seat.x, H.y, seat.z); else if (st === 'ride' && k >= 1) p.set(inn.x, H.y, inn.z); else { p.lerpVectors(from, to, e); if (k < 1) p.y += Math.sin(e * Math.PI) * .9; }
    root.position.copy(p); me.pos.copy(p); const sits = st === 'hold' || st === 'bell', dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz), want = sits || st === 'ride' ? 0 : d < 14 ? Math.atan2(dx, dz) : 0; face += Math.atan2(Math.sin(want - face), Math.cos(want - face)) * Math.min(1, dt * 7); root.rotation.y = face;
    o.pose(st === 'hold' ? 'hold' : st === 'bell' ? t < 1.2 ? 'hold' : 'sit' : st === 'up' ? 'stand' : st === 'shut' ? 'shut' : st === 'peek' ? t < 1.2 ? 'peek' : 'cheer' : st === 'ride' ? 'ride' : st === 'home' ? 'cheer' : 'stand'); if (st === 'hold' && d < 26) o.look(Math.max(-1, Math.min(1, dx / 5)), P.pos.y < p.y - 3 ? -.8 : 0); else o.look(0, st === 'ride' ? -.5 : 0);
  });
  K.entity({ type: 'ounceframe', pos: [-x, y1, z] }); G.spawners.ounceframe = () => ({ object: new THREE.Group(), frame(dt, real) { o.frame(dt); say?.frame(real ?? dt); }, dispose() { say?.dispose?.(); o.dispose(); } });
  return { rope: R, get riding() { return st === 'ride' && H.y < y1 - 1.2 && H.y > y0 + 1.5; }, get who() { return st; }, ounce: o, pos: p, said };
}
