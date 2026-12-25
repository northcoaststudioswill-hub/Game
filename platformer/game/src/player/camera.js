// Follow camera. Yaw convention matches the player: forward = (sin yaw, 0, cos yaw). Owned by Juno.
import * as THREE from 'three';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), V = () => new THREE.Vector3();
const DIST = 9.2, PITCH = .35, EYE = 1.35, SKIN = .32;
export default function create(G) {
  const look = V(), lead = V(), dir = V(), tmp = V(), off = V(), right = V(), up = V(), fp = V(), fl = V(), camPos = V(), camLook = V();
  let yaw = Math.PI, pitch = PITCH, dist = DIST, room = DIST, idle = 9, baseY = 0, lookY = 0, trauma = 0, traumaT = .3, fovKick = 0, fov = 62, foc = null, fw = 0, pk = 0, zone = null, orbit = 0, occl = 0;
  const skip = m => m.userData.camIgnore || m.userData.ghost;
  const cam = {
    get yaw() { return yaw; }, set yaw(v) { yaw = wrap(v); }, get pitch() { return pitch; }, set pitch(v) { pitch = v; }, baseDist: DIST,
    snap() { const p = G.player; yaw = p.yaw; pitch = PITCH; baseY = lookY = p.pos.y; lead.set(0, 0, 0); look.copy(p.pos); room = dist = cam.baseDist; idle = 9; trauma = 0; foc = null; fw = 0; pk = 0; cam.frame(0, 1 / 60); },
    shake(a = .3, t = .3) { trauma = Math.min(1, Math.max(trauma, a)); traumaT = t; },
    kick(f = 5) { fovKick = Math.max(fovKick, f); },
    // cinematic: look at pos from `dist` away, `height` above it, for `time` seconds (0 = until release()). yaw = view direction, default current.
    focus({ pos, dist: d = 12, height = 4, time = 2, yaw: y = yaw, ease = 3 }) { foc = { pos, d, height, left: time || Infinity, y, ease }; },
    release() { foc = null; },
    levelStart() { foc = null; fw = 0; zone = null; },
    frame(dt, real) {
      const p = G.player, st = G.game.state; if (st === 'paused') return; const e = r => 1 - Math.exp(-r * real);
      const drawY = p.pos.y + (p.visualOffset || 0);
      if (st === 'title') { orbit += real * .07; yaw = wrap((G.game.level?.spawn?.yaw ?? Math.PI) + Math.sin(orbit) * .5); pitch = .16; }
      // ---- turning
      const I = G.input, man = Math.abs(I.look.x) + Math.abs(I.look.y) > 1e-4, ctl = st === 'playing' || st === 'dead' || st === 'clear';
      if (man && ctl) { yaw = wrap(yaw - I.look.x); pk += I.look.y; idle = 0; } else idle += real;
      const sp = Math.hypot(p.vel.x, p.vel.z), swim = p.state === 'swim';
      zone = null; for (const z of G.game.level?.cameraZones || []) if (z.min && p.pos.x > z.min.x && p.pos.x < z.max.x && p.pos.y > z.min.y && p.pos.y < z.max.y && p.pos.z > z.min.z && p.pos.z < z.max.z) { zone = z; break; }
      if (zone?.yaw != null) { if (idle > 1) yaw = wrap(yaw + wrap(zone.yaw - yaw) * e(1.6)); }
      else if (idle > .9 && sp > 2 && ctl && !['zip', 'wall', 'hurt', 'dead', 'cine'].includes(p.state)) {   // ease round behind the run; running at the camera leaves it alone
        const err = wrap(Math.atan2(p.vel.x, p.vel.z) - yaw), a = Math.abs(err), w = a < 2.3 ? Math.sin(Math.min(a, Math.PI / 2)) : clamp((2.9 - a) / .6, 0, 1), air = p.grounded ? 1 : p.chain ? .35 : .6;
        yaw = wrap(yaw + Math.sign(err) * Math.min(a, w * .95 * Math.min(1, sp / 9) * air * clamp((idle - .9) * 1.5, 0, 1) * real));
      }
      // ---- height: ignore ordinary jumps, follow real climbs and falls
      const under = p.grounded || p.state === 'swim' || p.state === 'wall';
      if (under) baseY = drawY; else if (drawY < baseY - .4) baseY = drawY + .4; else if (drawY > baseY + 3) baseY = drawY - 3;
      lookY += (baseY - lookY) * e(!under && p.vel.y < -8 ? 14 : 7);
      const high = clamp((drawY - lookY - 1.6) / 4, 0, 1), rising = p.vel.y > 6 && !p.grounded, falling = p.vel.y < -12 && !p.grounded;
      const want = (zone?.pitch ?? PITCH) + (falling ? .2 : 0) - (rising ? .1 + high * .16 : 0);
      if (idle > 2.2) pk *= Math.exp(-1.1 * real * Math.min(1, sp / 6)); pk = clamp(pk, -.95 - PITCH + .3, 1.2 - PITCH);
      if (st !== 'title') pitch += (clamp(want + pk, -.65, 1.25) - pitch) * e(man ? 30 : 3.2);
      // ---- where to look
      tmp.set(p.vel.x, 0, p.vel.z); if (sp > 15) tmp.multiplyScalar(15 / sp); tmp.multiplyScalar(.13);
      const t = p.aimTarget; if (t?.active && st === 'playing') { off.copy(t.pos).sub(p.pos); off.y = 0; tmp.addScaledVector(off, .1); }
      lead.lerp(tmp, e(2.6)); look.x += (p.pos.x - look.x) * e(p.state === 'zip' ? 16 : 24); look.z += (p.pos.z - look.z) * e(p.state === 'zip' ? 16 : 24);
      camLook.set(look.x + lead.x, lookY + EYE + (drawY - lookY) * .32, look.z + lead.z);
      // ---- arm, shortened by walls
      const base = (zone?.dist ?? cam.baseDist) * (st === 'title' ? .8 : 1) * (1 + clamp((sp - 11) / 40, 0, .15) + (swim ? .15 : 0)) * (pitch < 0 ? 1 + pitch * .55 : 1); dist += (base - dist) * e(3);
      const cp = Math.cos(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw); dir.set(-sy * cp, Math.sin(pitch), -cy * cp); right.set(-cy, 0, sy); up.crossVectors(right, dir).multiplyScalar(-1);
      let free = dist;
      tmp.set(p.pos.x, camLook.y, p.pos.z); off.copy(camLook).sub(tmp); const ol = off.length(); if (ol > .05) { const g = G.physics.raycast(tmp, off, ol + .3, skip); if (g) camLook.copy(tmp).addScaledVector(off.normalize(), Math.max(0, g.distance - .3)); }
      let blocked = 0; for (let i = 0; i < 5; i++) { const a = i === 1 ? SKIN : i === 2 ? -SKIN : 0, b = i === 3 ? SKIN : i === 4 ? -SKIN : 0; tmp.copy(camLook).addScaledVector(right, a).addScaledVector(up, b); const g = G.physics.raycast(tmp, dir, dist + SKIN, skip); if (g) { const d = Math.max(.9, g.distance - SKIN); if (i === 0) { free = Math.min(free, d); blocked = 1; } else if (d > 1.2) free = Math.min(free, d); } }
      room = free < room ? room + (free - room) * e(blocked ? 60 : 18) : room + (free - room) * e(3.5); if (blocked) room = Math.min(room, free);
      camPos.copy(camLook).addScaledVector(dir, room);
      // ---- cinematic blend
      if (foc) { foc.left -= real; if (foc.left <= 0) foc = null; else { fl.copy(foc.pos); fp.set(fl.x - Math.sin(foc.y) * foc.d, fl.y + foc.height, fl.z - Math.cos(foc.y) * foc.d); tmp.copy(fp).sub(fl); const l = tmp.length(), g = G.physics.raycast(fl, tmp, l, m => skip(m) || false); if (g && g.distance > 3) fp.copy(fl).addScaledVector(tmp.normalize(), g.distance - .4); } }
      fw = clamp(fw + (foc ? 1 : -1) * real * 1.1, 0, 1); if (fw > 0) { const k = fw * fw * (3 - 2 * fw); camPos.lerp(fp, k); camLook.lerp(fl, k); }
      const c = G.camera; c.position.copy(camPos); c.up.set(0, 1, 0); c.lookAt(camLook);
      // ---- shake and speed
      if (trauma > 0) { const s = trauma * trauma * (G.save.data.settings.shake ?? 1), n = G.time.real * 34; c.rotateX(Math.sin(n * 1.13) * Math.cos(n * .41) * s * .055); c.rotateY(Math.sin(n * .97 + 2) * Math.cos(n * .53) * s * .055); c.rotateZ(Math.sin(n * .83 + 4) * s * .045); trauma = Math.max(0, trauma - real / Math.max(.08, traumaT) * .7); }
      fovKick *= Math.exp(-7 * real); const portrait = G.camera.aspect < 1 ? 14 : 0, wantF = (zone?.fov ?? 62) + portrait + clamp((sp - 10) * .7, 0, 7); fov += (wantF - fov) * e(4); const f = fov + fovKick; if (Math.abs(f - c.fov) > .01) { c.fov = f; c.updateProjectionMatrix(); }
      c.updateMatrixWorld();
    },
  };
  return cam;
}
