// guns.js (voss): one ray per pellet against bodies, walls and ground. The same functions serve you, bots and guards.
import { G, emit, clamp, dist } from './state.js';
import { GUNS, isGun, everyone, hostile, nearPlayer, strike, timed } from './combat.js';
import { act } from './links.js';
import { collide, heightAt } from './world.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

const probe = { x: 0, z: 0 };
/** Distance along a ray to the first ground, rock or piece; len if clear. (dx,dy,dz) must be unit length. */
export function blocked(x, y, z, dx, dy, dz, len) {
  let best = len;
  for (let d = .4; d < len; d += .5) {
    const px = x + dx * d, py = y + dy * d, pz = z + dz * d, g = heightAt(px, pz); if (py < g) { best = d; break; } if (py > g + 3.2) continue;
    probe.x = px; probe.z = pz; collide(probe, .04); if (Math.abs(probe.x - px) + Math.abs(probe.z - pz) > .002) { best = d; break; }
  }
  return best;
}
export function sees(a, b, r = 60) { const d = dist(a, b); if (d > r) return false; if (d < 1.5) return true; if (act.sight) return !!act.sight(a.x, (a.y || 0) + 1.5, a.z, b.x, (b.y || 0) + 1.2, b.z); const ya = (a.y || 0) + 1.5, yb = (b.y || 0) + 1.2, L = Math.hypot(d, yb - ya); return blocked(a.x, ya, a.z, (b.x - a.x) / L, (yb - ya) / L, (b.z - a.z) / L, L - .4) >= L - .5; }

/** a shoots from (x,y,z) along unit (dx,dy,dz). Returns the actors hit. */
export function fire(a, gun, x, y, z, dx, dy, dz, spread, muzzle) {
  const g = GUNS[gun], tally = new Map(), near = nearPlayer(a, 70), yaw0 = Math.atan2(dx, dz), pit0 = Math.asin(clamp(dy, -1, 1)), m = muzzle || { x, y, z }; let ends = 0;
  for (let i = 0; i < g.pellets; i++) {
    const q = Math.random() * 6.283, s = spread * Math.sqrt(Math.random()), yw = yaw0 + Math.sin(q) * s, pt = pit0 + Math.cos(q) * s, h = Math.cos(pt), cx = Math.sin(yw) * h, cy = Math.sin(pt), cz = Math.cos(yw) * h;
    let len = blocked(x, y, z, cx, cy, cz, g.range), hit = null, head = false; const wall = act.pieceHit(x, y, z, x + cx * len, y + cy * len, z + cz * len), wp = wall ? wall.piece || wall : null; if (wall && wall.t !== undefined) len *= wall.t;
    for (const e of everyone()) { if (!hostile(a, e)) continue; const px = e.x - x, pz = e.z - z, k = (px * cx + pz * cz) / (h * h), wide = e.r + (e.parts ? 1 : .1); if (k < .2 || k > len || Math.hypot(px - cx * k, pz - cz * k) > wide) continue; const up = y + cy * k - (e.y || 0), tall = 1.95 * (e.size || 1); if (up < 0 || up > tall) continue; len = k; hit = e; head = up > tall * .8; }
    const ex = x + cx * len, ey = y + cy * len, ez = z + cz * len; if (near && (g.pellets === 1 || i % 2 === 0)) fx.tracer?.(m.x, m.y, m.z, ex, ey, ez, g.pellets === 1);
    if (hit) { const v = tally.get(hit) || { dmg: 0, head: false }; v.dmg += g.dmg * (head ? 1.8 : 1) * (len > g.fall ? Math.max(.35, 1 - (len - g.fall) / g.range) : 1); v.head ||= head; tally.set(hit, v); }
    else { if (wp && len < g.range - .3) act.damagePiece(a, wp, g.dmg * .12, gun); if (near && len < g.range - .1 && ends++ < 5) fx.chips?.(wp ? 'metal' : 'dust', ex, ey, ez, -cx, -cz, false, 0); }
  }
  if (nearPlayer(a, 130)) sfx(g.sfx, { x: a.x, z: a.z, far: true }); if (near) fx.muzzle?.(m.x, m.y, m.z, dx, dy, dz, gun);
  for (const [e, v] of tally) { strike({ x: a.x, z: a.z, src: a, kind: a.kind, weapon: 'none' }, e, { heavy: v.head || v.dmg > 45, poise: 14 + v.dmg * .5, stop: v.head ? .09 : g.stop }, v.dmg); if (a === G.player) emit('hitmark', { head: v.head, kill: e.dead, target: e }); }
  a.shotT = G.t; emit('shot', { by: a, x, z, gun }); return [...tally.keys()];
}
/** Gun in hand: 'ready' | 'wait' | 'empty' (press reload) | 'dry' (no ammo at all) */
export function gunState(a) { const w = a.weapon; if (!isGun(w)) return 'none'; a.mag ||= {}; if (a.act && !a.act.loose) return 'wait'; if (a.act?.name === 'reload' || G.t - (a.shotT ?? -9) < GUNS[w].gap) return 'wait'; return a.mag[w] > 0 ? 'ready' : (a.inv?.[GUNS[w].ammo] || 0) > 0 ? 'empty' : 'dry'; }
export function reload(a) {
  const w = a.weapon, g = GUNS[w]; if (!g) return false; a.mag ||= {}; const have = a.inv?.[g.ammo] || 0, need = g.mag - (a.mag[w] || 0); if (need <= 0 || have <= 0 || (a.act && !a.act.loose) || a.act?.name === 'reload') return false;
  if (nearPlayer(a, 25)) sfx('reload', { x: a.x, z: a.z, pitch: w === 'rifle' ? 1.15 : .9 });
  timed(a, 'reload', g.reload, { loose: true, end: () => { const n = Math.min(g.mag - (a.mag[w] || 0), a.inv?.[g.ammo] || 0); if (n > 0 && act.take(a, { [g.ammo]: n }) !== false) a.mag[w] = (a.mag[w] || 0) + n; } });
  if (a === G.player) emit('reload', { secs: g.reload }); return true;
}
/** Where the barrel is, near enough for a flash. */
export const muzzleOf = (a, yaw = a.yaw, pitch = 0) => { const s = Math.sin(yaw), c = Math.cos(yaw); return { x: a.x + s * .95 - c * .26, y: (a.y || 0) + 1.42 + Math.sin(pitch) * .9, z: a.z + c * .95 + s * .26 }; };
/** An NPC shoots at an actor; err is its aim error in radians. */
export function shootAt(a, b, err) {
  const w = a.weapon; if (gunState(a) !== 'ready') return false; const m = muzzleOf(a), ty = (b.y || 0) + 1.15, L = Math.hypot(b.x - m.x, ty - m.y, b.z - m.z) || 1;
  a.mag[w]--; fire(a, w, m.x, m.y, m.z, (b.x - m.x) / L, (ty - m.y) / L, (b.z - m.z) / L, GUNS[w].aim + err, m); timed(a, 'fire', .22, { loose: true }); return true;
}
