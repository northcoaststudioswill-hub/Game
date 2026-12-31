// The rope. Ramp up, water opening, somebody running: whoever stands at the bow can throw them a line. Owner: fitzgerald.
import { G, emit, dist, clamp, aboard } from './state.js';
export { aboard };
const pulls = [], REACH = 15;
/** Is this one worth a rope right now? They are ashore at the water's edge, the ramp is going, the gap is still small. */
export const castaway = (a) => !!a && !a.dead && !a.hidden && !a.roped && ['leaving', 'horn'].includes(G.trip?.phase) && (G.trip.ramp ?? 1) < 0.6 && !aboard(a) && a.z > -26 && Math.abs(a.x) < 12 && (G.trip.gap || 0) < 14;
/** Who this actor could haul in, nearest first, or null. */
export function inReach(by) { if (!by || by.dead || !aboard(by) || by.z > 9) return null; return [G.player, ...G.bots].filter((a) => a !== by && castaway(a) && Math.hypot(a.x - by.x, a.z - by.z) < REACH + 14).sort((p, q) => dist(p, by) - dist(q, by))[0] || null; }
export function throwRope(by, to) {
  if (!castaway(to) || !aboard(by)) return 'Too far';
  to.roped = true; pulls.push({ by, to, t: 0, x: to.x, z: to.z, y: to.y || 0 }); emit('rope', { actor: to, by }); return true;
}
/** Lines in the air, for whoever draws them: [{by, to, t 0..1}] */
export const lines = pulls;
export function update(dt) {
  for (let i = pulls.length - 1; i >= 0; i--) {
    const p = pulls[i], a = p.to; p.t += dt / 1.1; const k = clamp((p.t - 0.25) / 0.75), e = k * k * (3 - 2 * k), x1 = clamp(p.by.x + (p.x > p.by.x ? 1 : -1), -3.8, 3.8);
    a.x = p.x + (x1 - p.x) * e; a.z = p.z + (3.2 - p.z) * e; a.y = p.y + (2 - p.y) * e + Math.sin(e * Math.PI) * 1.6; a.vy = 0; a._cx = a.x; a._cz = a.z;
    if (p.t >= 1) { a.roped = false; pulls.splice(i, 1); if (G.trip.missed) G.trip.missed = G.trip.missed.filter((id) => id !== a.id); G.left?.delete(a.plot); emit('hauled', { actor: a, by: p.by }); }
  }
}
