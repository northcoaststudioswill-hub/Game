// camera.js (voss): low, behind, looking up. You are big because the camera is small. Hands off while G.mode is 'title' or 'cine'.
import { G, clamp, damp, angDiff, yawTo, dist } from './state.js';
import { input } from './input.js';
import { hooks, hostile, houses } from './combat.js';
import { act } from './links.js';
import * as pad from './padfeel.js';
export const CROWD = { side: 1.2, up: .75, nearer: 0 };
export const cam = { yaw: Math.PI, pitch: .1, dist: 7.6, recentre: false, kick(p, keep = 0) { punch += p; cam.pitch -= p * keep; } };
hooks.kick = (v) => { punch += v; };
let crowd = 0, clear = 1, punch = 0, lx = 0, ly = 3, lz = 0, d = 7.4, idle = 9, fresh = true, side = 1.9, look0 = 0, wall = 0, bob = 0;
const h0 = (p) => (p.hip || 2) + .6;
export function init() {}
export const snap = () => { fresh = true; };
export function update(dt) {
  pad.update(dt); if (G.mode === 'title' || G.mode === 'cine') { fresh = true; return; }
  const p = G.player, c = G.camera, t = p.target, tall = c.aspect < .8, st = pad.look(dt), look = st.active || Math.abs(input.lookX) + Math.abs(input.lookY) > .5; idle = look ? 0 : idle + dt;
  if (t) { cam.yaw += angDiff(cam.yaw, yawTo(p, t) + (t.boss ? .1 : .2)) * (1 - Math.exp(-5 * dt)); cam.pitch = damp(cam.pitch, t.boss ? -.16 : .12, 3, dt); }
  else {
    cam.yaw -= input.lookX * .003; cam.pitch = clamp(cam.pitch + input.lookY * .0024, -.55, .9); cam.yaw += st.yaw; cam.pitch = clamp(cam.pitch + st.pitch, -.55, .9);
    if (cam.recentre) { const q = angDiff(cam.yaw, p.yaw); cam.yaw += q * (1 - Math.exp(-9 * dt)); if (Math.abs(q) < .03) cam.recentre = false; } else if (idle > (G.touch ? .5 : 2.4) && (p.pose === 'run' || p.pose === 'walk')) { const q = angDiff(cam.yaw, p.yaw); if (Math.abs(q) < 2.3) cam.yaw += q * (1 - Math.exp(-(G.touch ? 1.4 : .5) * dt)); }
  }
  G.camYaw = cam.yaw; const tier = (p.hip || 2) - 2; let close = 0; if (!t) for (const e of houses()) if (hostile(p, e) && e.foe === p && Math.abs(angDiff(cam.yaw, yawTo(p, e))) < 1.1) close = Math.max(close, clamp((7 - dist(p, e)) / 2)); if ((look0 -= dt) < 0) { look0 = .15; wall = act.cellHit(p.x, p.z, cam.yaw, 4.2, .5, p.y + h0(p)) ? .75 : 0; } if (!t) close = Math.max(close, wall); crowd = damp(crowd, close, 3, dt);   // a rival or a wall at arm's length: step aside so your own roof does not hide it
  let want = (cam.dist + tier * 1.1 + Object.keys(p.rooms || {}).length * .12) * (tall ? 1.2 : 1); if (t) want += t.boss ? 5.5 : clamp(dist(p, t) * .16, 0, 2.2); want -= CROWD.nearer * crowd; d = damp(d, want, 3.5, dt);
  punch *= Math.exp(-dt * 11); const base = tall ? 72 : G.fov || 58, fov = base + clamp((Math.hypot(p.vx || 0, p.vz || 0) - 2.6) * 2.2, 0, 5); if (Math.abs(c.fov - fov) > .05) { c.fov = damp(c.fov, fov, 6, dt); c.updateProjectionMatrix(); }
  const h = (p.hip || 2) + 1.0 + (t?.boss ? 1.4 : 0), k = t ? .3 : 0, ax = p.x + (t ? (t.x - p.x) * k : 0), az = p.z + (t ? (t.z - p.z) * k : 0), ay = p.y + h, f = 1 - Math.exp(-(t ? 7 : 10) * dt); if (fresh) { lx = ax; ly = ay; lz = az; } lx += (ax - lx) * f; ly += (ay - ly) * f; lz += (az - lz) * f;
  side = damp(side, (tall ? .5 : 1.85) + (t ? .4 : 0), 3, dt); const sd = side + CROWD.side * crowd * (tall ? .6 : 1), fl = Math.cos(cam.pitch) * d, s = Math.sin(cam.yaw), q = Math.cos(cam.yaw), px = fresh ? p.x : lx + (p.x - lx) * .75, pz = fresh ? p.z : lz + (p.z - lz) * .75;
  let x = px - s * fl - q * sd, z = pz - q * fl + s * sd, y = ly + .55 + CROWD.up * crowd + Math.sin(cam.pitch) * d; const hx = p.x - q * sd * .4, hy = p.y + h, hz = p.z + s * sd * .4;
  if (act.reach) { const r = clamp(act.reach(hx, hy, hz, x, y, z), .25, 1); clear = r < clear ? r : damp(clear, r, 4, dt); x = hx + (x - hx) * clear; y = hy + (y - hy) * clear; z = hz + (z - hz) * clear; }
  y = Math.max(y, (G.water ?? .2) + .45, act.groundAt(x, z) + .5); fresh = false; bob += dt;
  const sh = G.shake * G.shake, n = performance.now() * .001; c.position.set(x + Math.sin(n * 57) * sh * .3, y + Math.sin(n * 71) * sh * .36, z + Math.sin(n * 49) * sh * .3); c.lookAt(lx - q * sd, ly + .2 + CROWD.up * crowd * .4 + Math.sin(bob * .7) * .015, lz + s * sd); c.rotateX(punch); c.rotation.z += Math.sin(n * 43) * sh * .035;
}
