// One camera for two. It never turns by itself, so up on the stick is always up the hill; it only comes closer, goes further, and lifts over roofs. Owned by Juno.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, UP = new THREE.Vector3(0, 1, 0);
export default function create(G) {
  const mid = V(), lead = V(), tmp = V(), f = V(), r = V(), u = V(), pos = V(), at = V(), look = V(), v = V(), sp = V(), q0 = V(); let yaw = Math.PI, pitch = .7, dist = 18, trauma = 0, foc = null, fw = 0, cov = 0, lookY = 0, kick = 0, orbit = 0, ease = 1;
  const skip = m => m.userData.camIgnore || m.userData.ghost || m.userData.trigger;
  const basis = () => { const c = Math.cos(pitch); f.set(Math.sin(yaw) * c, -Math.sin(pitch), Math.cos(yaw) * c); r.crossVectors(f, UP).normalize(); u.crossVectors(r, f); };
  // how far back must the lens be so that this point, seen from `at`, stays inside m of the picture?
  const need = (p, m) => { tmp.copy(p).sub(at); const th = Math.tan(G.camera.fov * .00872665), z = tmp.dot(f); return Math.max(Math.abs(tmp.dot(r)) / (m * th * G.camera.aspect), Math.abs(tmp.dot(u)) / (m * th)) - z; };
  const cam = {
    override: null, get yaw() { return yaw; }, set yaw(a) { yaw = a; }, get dist() { return dist; }, get cinematic() { return cam.override ? 'story' : foc ? 'focus' : null; },
    snap() { yaw = G.game.level?.camYaw ?? Math.PI; mid.copy(G.duo.mid); lookY = mid.y; lead.set(0, 0, 0); trauma = cov = fw = kick = 0; foc = null; pitch = .7; dist = 18; for (let i = 0; i < 40; i++) cam.frame(0, 1 / 20); }, shake(a = .3) { trauma = Math.min(1, Math.max(trauma, a)); }, focus({ pos: p, dist: d = 16, time = 2.5 }) { foc = { p: p.clone(), d, left: time || Infinity }; }, release() { foc = null; }, levelStart() { foc = null; fw = 0; cam.override = null; },
    frame(dt, real) {
      const st = G.game.state, c = G.camera, D = G.duo, a = D.a, b = D.b; if (st === 'paused') return;
      if (cam.override) { const o = cam.override; c.position.copy(o.pos); c.lookAt(o.look); if (o.fov && Math.abs(c.fov - o.fov) > .01) { c.fov = o.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); return; }
      const e = k => 1 - Math.exp(-k * real), S = D.swing, spd = Math.max(a.vel.length(), b.vel.length()), sw = S.on ? 1 : 0; const tallScreen = c.aspect < 1, small = Math.min(innerWidth, innerHeight) < 520, wantFov = tallScreen ? 62 : 46; if (Math.abs(c.fov - wantFov) > .01) { c.fov = wantFov; c.updateProjectionMatrix(); }
      if (st === 'title') { orbit += real; yaw = (G.game.level?.camYaw ?? Math.PI) + Math.sin(orbit * .05) * .3; } else yaw += ((G.game.level?.camYaw ?? Math.PI) - yaw) * e(2);
      // the middle of the two; while one is whipped round, the one who stands
      v.copy(D.mid); { const k = G.input.mate; if (k >= 0) v.lerp(D.both[1 - k].pos, .45); } if (sw) v.lerp(S.hub.pos, .8); mid.x += (v.x - mid.x) * e(sw ? 5 : 8); mid.z += (v.z - mid.z) * e(sw ? 5 : 8); const both = a.grounded && b.grounded; lookY += (v.y - lookY) * e(both ? 5 : v.y < lookY ? 7 : 3.2);
      v.copy(a.vel).add(b.vel).multiplyScalar(sw ? 0 : .5 * .3).setY(0); if (v.length() > 6) v.setLength(6); if (sw) v.copy(S.dir2).multiplyScalar(1.5 + 5.5 * S.c); lead.lerp(v, e(2.2)); at.set(mid.x + lead.x, lookY + 1.2, mid.z + lead.z); if (tallScreen) { at.z += dist * .13; at.y -= dist * .06; }   // thumbs lie on the lower third
      const calm = both && spd < 9 && G.duo.arm.length < 7 ? 1 : 0; ease += (calm - ease) * e(1.2); const wantP = .7 - ease * .07 + cov * .2; pitch += (wantP - pitch) * e(cov > .5 ? 3.5 : 1.4); basis();
      let d = 10.8 + (D.soar && D.sailing ? D.soar * 9 : 0) + Math.min(7, Math.max(0, spd - 6) * .3); for (const q of [a, b]) { q0.copy(q.pos); q0.y += q.tall * .5; d = Math.max(d, need(q0, .74)); } if (sw) for (let i = 0; i < 4; i++) { q0.set(S.hub.pos.x + Math.sin(i * 1.571) * (S.r + .8), S.hub.pos.y + S.y + 1, S.hub.pos.z + Math.cos(i * 1.571) * (S.r + .8)); d = Math.max(d, need(q0, .88)); q0.copy(S.target); q0.y += 1; d = Math.max(d, Math.min(22, need(q0, .94))); }
      if (small) d *= tallScreen ? .92 : .86; d = Math.min(d, a.sliding > 2 || b.sliding > 2 ? 15 : 60); dist += (d - dist) * e(d > dist ? 5.5 : 1.5); for (const q of [a, b]) { q0.copy(q.pos); q0.y += q.tall * .5; dist = Math.max(dist, Math.min(70, need(q0, .9))); }
      pos.copy(at).addScaledVector(f, -dist); look.copy(at);
      // a house between the lens and one of them: go up and look over it
      let hid = 0; for (const q of [a, b]) { sp.copy(q.pos); sp.y += q.tall * .7; tmp.copy(pos).sub(sp); const l = tmp.length(); if (G.physics.raycast(sp, tmp.divideScalar(l), l - .5, skip)) hid = 1; } cov += (hid - cov) * e(hid ? 6 : .8);
      if (foc) { foc.left -= real; if (foc.left <= 0) foc = null; else q0.copy(foc.p); } fw = clamp(fw + (foc ? 1 : -1) * real * 1.2, 0, 1); if (fw > 0 && foc) { const k = sm(fw); v.copy(q0).addScaledVector(f, -foc.d); pos.lerp(v, k); look.lerp(q0, k); }
      c.position.copy(pos); c.up.set(0, 1, 0); c.lookAt(look); if (trauma > 0) { const s = trauma * trauma * (G.save.data.settings.shake ?? 1), n = G.time.real * 34; c.rotateX(Math.sin(n * 1.1) * Math.cos(n * .4) * s * .03); c.rotateY(Math.sin(n + 2) * Math.cos(n * .5) * s * .03); trauma = Math.max(0, trauma - real * 2.4); } c.updateMatrixWorld();
    },
  };
  return cam;
}
