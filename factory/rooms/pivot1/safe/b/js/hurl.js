// hurl.js (voss): things thrown by houses. A room, a trunk or a wheel cabin becomes a cannonball, hits whatever it meets, and then belongs to the sea again.
import { G, W, clamp, dist, yawTo, emit } from './state.js';
import { houses, hostile, strike, nearPlayer, hooks, weight } from './combat.js';
import { act } from './links.js';
import * as fx from './fx.js';
import { sfx } from './audio.js';

const air = []; const GRAV = 9.5;
const HEFT = { room: 1, trunk: .8, junk: .7 };
/** The house lets go. aim: {x, y, z} or null for straight ahead along yaw and pitch. Returns the loose record or null. */
export function launch(a, aim, yaw = a.yaw, pitch = .12) {
  const th = act.hurl(a, yaw); if (!th || typeof th === 'string') return null; const o = th.thing ? th : null;
  const x = a.x + Math.sin(yaw) * 1.1, z = a.z + Math.cos(yaw) * 1.1, y = a.y + (a.hip || 2) + 1.3, v = 15; let vx, vy, vz;
  if (aim) { const d = Math.hypot(aim.x - x, aim.z - z), t = Math.max(.18, d / v); vx = (aim.x - x) / t; vz = (aim.z - z) / t; vy = (aim.y - y) / t + GRAV * t / 2; } else { vx = Math.sin(yaw) * v * Math.cos(pitch); vz = Math.cos(yaw) * v * Math.cos(pitch); vy = Math.sin(pitch) * v + 1.2; }
  const l = o || { id: 'l' + Date.now().toString(36) + (Math.random() * 1e3 | 0), thing: th, rx: 0, ry: a.yaw, t: 0 }; Object.assign(l, { x, y, z, vx, vy, vz, fly: true }); W.loose[l.id] = l; air.push({ l, by: a, age: 0, hit: new Set() }); return l;
}
export function update(dt) {
  for (let i = air.length - 1; i >= 0; i--) {
    const f = air[i], l = f.l, th = l.thing || {}; f.age += dt; if (!W.loose[l.id]) { air.splice(i, 1); continue; }
    const n = Math.max(1, Math.ceil(Math.hypot(l.vx, l.vy, l.vz) * dt / .35)); let stop = false;
    for (let s = 0; s < n && !stop; s++) {
      const h = dt / n; l.vy -= GRAV * h; l.x += l.vx * h; l.y += l.vy * h; l.z += l.vz * h; l.rx = (l.rx || 0) + 7 * h; const dir = Math.atan2(l.vx, l.vz), heft = (HEFT[th.k] ?? .8) * (th.type === 'tank' ? 1.5 : 1), mv = { heavy: true, poise: 46 * heft, stop: .13 };
      for (const b of houses()) if (!b.boss && hostile(f.by, b) && !f.hit.has(b) && Math.hypot(b.x - l.x, b.z - l.z) < b.r + .45 && l.y > b.y + .4 && l.y < b.y + (b.hip || 2) + 2.6 + (b.boss ? 4 : 0)) { f.hit.add(b); if (strike({ x: l.x - l.vx, z: l.z - l.vz, src: f.by }, b, mv, 62 * heft, { x: l.x, y: l.y, z: l.z })) { stop = true; if (f.by === G.player) emit('hurlHit', { house: b }); break; } }
      if (stop) break; const c = f.by?.boss && f.age < .45 ? null : act.cellHit(l.x - Math.sin(dir) * .5, l.z - Math.cos(dir) * .5, dir, .75, .5, l.y);
      if (c) { const r = act.hitBuilding(c.b, c.key, 90 * heft, f.by, { heavy: true, dx: Math.sin(dir), dz: Math.cos(dir) }) || {}; hooks.building?.(c.b, c.key, 90 * heft, f.by); stop = true; if (nearPlayer(l, 60)) { fx.smash?.(l.x, l.y, l.z, Math.sin(dir), Math.cos(dir), true, !!r.broke, true); sfx(r.broke ? 'breakHeavy' : 'crunchHeavy', { x: l.x, z: l.z }); sfx('glass', { x: l.x, z: l.z }); } if (f.by === G.player) { hooks.stop(.1); fx.shake?.(clamp(.7 - dist(G.player, l) * .02)); emit('hurlHit', { building: c.b, broke: r.broke }); } }
      else if (l.y < Math.max(act.groundAt(l.x, l.z) + .3, G.water ?? .2)) { stop = true; if (nearPlayer(l, 60)) { fx.splash?.(l.x, l.z, 1.4, 1); sfx('splashBig', { x: l.x, z: l.z }); } }
    }
    if (stop || f.age > 5) { l.fly = false; l.vx *= -.12; l.vz *= -.12; l.vy = Math.max(.6, Math.abs(l.vy) * .15); l.still = false; air.splice(i, 1); }
  }
}
/** Anything else that throws (the hotel) hands us the loose record and a velocity. */
hooks.fly = (l, by, vx, vy, vz) => { Object.assign(l, { vx, vy, vz, fly: true }); W.loose[l.id] = l; air.push({ l, by, age: 0, hit: new Set() }); };
export const flying = () => air.length; export { weight, yawTo };
export function init() {}
