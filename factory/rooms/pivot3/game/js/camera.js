// camera.js (voss): third person, lock-on framing, shake, wall pull-in by terrain. Hands off in 'title' and 'cine'.
import { G, clamp, damp, angDiff, yawTo, dist } from './state.js';
import { input } from './input.js';
import { heightAt } from './world.js';
import { hooks, focus, hostile } from './combat.js';
import { act } from './links.js';
import * as pad from './padfeel.js';
export const CROWD = { side: 1.3, up: .7, nearer: 1.4 };   // measured in test/holm.test.mjs: at 1.5 m you see 78% of them instead of 24%
export const cam = { yaw: Math.PI, pitch: .24, dist: 5.2, recentre: false, kick(p, keep = 0) { punch += p; cam.pitch -= p * keep; } };
hooks.kick = (v) => { punch += v; };
let crowd = 0, clearTo = 1, punch = 0, zoom = 0, lx = 0, ly = 1.5, lz = 0, d = 5.2, idle = 9, fresh = true, sideNow = .45;
export function init() {}
export function update(dt) {
  pad.update(dt);
  if (G.mode === 'title' || G.mode === 'cine') { fresh = true; return; }
  const p = G.player, c = G.camera, t = p.target, tall = G.camera.aspect < .8;
  const st = pad.look(dt), look = st.active || Math.abs(input.lookX) + Math.abs(input.lookY) > .5; idle = look ? 0 : idle + dt;
  if (t) {
    cam.yaw += angDiff(cam.yaw, yawTo(p, t) + (t.big ? 0 : tall ? .3 : .24)) * (1 - Math.exp(-7 * dt));
    cam.pitch = damp(cam.pitch, t.big ? (t.act?.name === 'topple' ? .42 : .16) : tall ? .56 : .42, 4, dt);
  } else {
    const sens = p.aiming ? .5 : focus.node ? .7 : 1; cam.yaw -= input.lookX * .0032 * sens; cam.pitch = clamp(cam.pitch + input.lookY * .0026 * sens, -.55, 1.1); cam.yaw += st.yaw; cam.pitch = clamp(cam.pitch + st.pitch, -.55, 1.1);
    if (cam.recentre) { const q = angDiff(cam.yaw, p.yaw); cam.yaw += q * (1 - Math.exp(-12 * dt)); if (Math.abs(q) < .03) cam.recentre = false; }
    else if (!p.aiming && !focus.node && idle > (G.touch ? .5 : 2.2) && p.pose === 'run') { const q = angDiff(cam.yaw, p.yaw); if (Math.abs(q) < 2.4) cam.yaw += q * (1 - Math.exp(-(G.touch ? 1.6 : .6) * dt)); }
  }
  G.camYaw = cam.yaw;
  let close = 0; if (!t && !p.aiming) for (const e of G.enemies) if (hostile(p, e) && !e.big && (e.foe === p || e.kind !== 'bot') && Math.abs(angDiff(cam.yaw, yawTo(p, e))) < 1.1) close = Math.max(close, clamp((5 - dist(p, e)) / 1.5)); crowd = damp(crowd, close, 5, dt);   // somebody at arm's length: step aside, up and in, so your own back does not hide them
  let want = cam.dist * (tall ? 1.15 : 1); if (t) want += t.big ? 5 : clamp(dist(p, t) * .12, 0, 1.4); else if (G.boss?.big) want += 3.5;
  const aim = p.aiming ? 1 : 0, work = !t && focus.node && focus.near ? 1 : 0; zoom = damp(zoom, aim, 14, dt); if (aim) want = tall ? 2.9 : 2.5; else if (work) want = tall ? 3.6 : 3.1;
  punch *= Math.exp(-dt * 13); const fov = (tall ? 72 : G.fov || 58) - zoom * (p.weapon === 'rifle' ? 22 : 12); if (Math.abs(c.fov - fov) > .05) { c.fov = fov; c.updateProjectionMatrix(); }
  const deck = p.deck != null, sea = deck && G.tide && G.tide !== 'low' && G.tide !== 'horn'; if (!aim && !t) want += sea ? 2.6 : deck ? 1 : p.swim ? 1.4 : 0; want -= CROWD.nearer * crowd; d = damp(d, want, aim ? 14 : 5, dt);
  // the point we look at sits over the player's shoulder and leans towards the target
  const k = t ? (t.big ? .35 : .28) : 0, h = 1.55 + (t?.big ? 1.6 : 0);
  const ax = p.x + (t ? (t.x - p.x) * k : 0), az = p.z + (t ? (t.z - p.z) * k : 0), ay = p.y + h;
  if (fresh) { lx = ax; ly = ay; lz = az; } const f = 1 - Math.exp(-(t ? 9 : 16) * dt); lx += (ax - lx) * f; ly += (ay - ly) * f; lz += (az - lz) * f;
  sideNow = damp(sideNow, (tall ? .1 : .45) + (aim ? (tall ? .5 : .55) : work ? (tall ? .5 : .45) : t ? (tall ? .5 : .75) : 0), aim ? 14 : 4, dt); const side = sideNow + CROWD.side * crowd * (tall ? .7 : 1), fl = Math.cos(cam.pitch) * d, s = Math.sin(cam.yaw), q = Math.cos(cam.yaw);
  const px = fresh ? p.x : lx + (p.x - lx) * .8, pz = fresh ? p.z : lz + (p.z - lz) * .8;
  let x = px - s * fl - q * side, z = pz - q * fl + s * side, y = p.y + 1.5 + CROWD.up * crowd + Math.sin(cam.pitch) * d;
  y = Math.max(y, heightAt(x, z) + .5); fresh = false;
  G.cut = { x: p.x, y: p.y + 1.2, z: p.z };                                                // pieces.js dissolves house walls between here and the camera
  const W0 = G.waterAt?.(x, z) ?? -99; if (y < W0 + (p.swim ? 1.7 : .5)) y = W0 + (p.swim ? 1.7 : .5);
  if (act.reach && !deck && !p.swim) { const hx = p.x - q * side * .5, hy = p.y + 1.6, hz = p.z + s * side * .5, r = act.reach(hx, hy, hz, x, y, z); clearTo = r < clearTo ? r : damp(clearTo, r, 6, dt); x = hx + (x - hx) * clearTo; y = hy + (y - hy) * clearTo; z = hz + (z - hz) * clearTo; }   // walls push the camera in at once and let it out gently
  const sh = G.shake * G.shake, n = performance.now() * .001;
  c.position.set(x + Math.sin(n * 71) * sh * .28, y + Math.sin(n * 83) * sh * .28, z + Math.sin(n * 67) * sh * .28);
  c.lookAt(lx - q * side, ly + CROWD.up * crowd, lz + s * side); c.rotateX(punch); c.rotation.z += Math.sin(n * 59) * sh * .03;
}
