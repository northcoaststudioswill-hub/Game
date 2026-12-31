/* The camera belongs to nobody and is lent. A rig is { enter(view), fixed(dt), view(out, alpha) }: it fills out.x y z (where the
   lens is), out.tx ty tz (what it looks at) and out.fov. cam.use(id, seconds) hands over: the picture travels from wherever it
   was to the new rig; 0 seconds is a cut. The horizon never tilts. Nothing else in the game moves the camera. */
import * as THREE from 'three';
const make = () => ({ x: 0, y: 2, z: 6, tx: 0, ty: 1, tz: 0, fov: 50 }), F = ['x', 'y', 'z', 'tx', 'ty', 'tz', 'fov'];
export function makeCam(game) {
  const rigs = new Map(), cur = make(), from = make(), to = make(), look = new THREE.Vector3(); let rig = null, t = 1, dur = 0, shake = 0, shakeT = 0; const stack = [];
  const copy = (a, b) => { for (let i = 0; i < 7; i++) a[F[i]] = b[F[i]]; };
  const C = {
    three: new THREE.PerspectiveCamera(50, 16 / 9, 0.08, 160), view: cur, id: '',
    register(id, r) { rigs.set(id, r); },
    /* put: remember the rig that was there, for back() */
    use(id, seconds = 0, put = false) { const r = rigs.get(id); if (!r) throw new Error('no camera rig called ' + id); if (put && C.id) stack.push(C.id); copy(from, cur); rig = r; C.id = id; dur = seconds; t = seconds > 0 ? 0 : 1; if (r.enter) r.enter(cur); game.bus.emit('cam.rig', id); },
    back(seconds = 0) { const id = stack.pop(); if (id) C.use(id, seconds); },
    shake(k) { if (game.settings.get('motion') !== 'less') shake = Math.min(1, Math.max(shake, k)); },
    /* the way the picture faces, flat on the ground: what "forward" on the stick means */
    yaw: () => Math.atan2(cur.tx - cur.x, cur.tz - cur.z),
    reset() { stack.length = 0; shake = 0; },
    fixed(dt) { if (t < 1 && dur > 0) t = Math.min(1, t + dt / dur); if (rig && rig.fixed) rig.fixed(dt); shake = Math.max(0, shake - dt * 2.4); shakeT += dt; },
    frame(alpha) {
      if (!rig) return; copy(to, cur); rig.view(to, alpha); const k = t * t * (3 - 2 * t); if (k >= 1) copy(cur, to); else for (let i = 0; i < 7; i++) { const f = F[i]; cur[f] = from[f] + (to[f] - from[f]) * k; }
      const c = C.three, s = shake * shake * 0.09; c.position.set(cur.x + Math.sin(shakeT * 61) * s, cur.y + Math.sin(shakeT * 47 + 1) * s, cur.z + Math.sin(shakeT * 53 + 2) * s); look.set(cur.tx, cur.ty, cur.tz); c.up.set(0, 1, 0); c.lookAt(look); if (c.fov !== cur.fov) { c.fov = cur.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
    }
  };
  /* two rigs everybody has: "fixed", a staged shot from data, and "orbit" for rooms */
  const shot = make(); let shotTo = null, st = 0, sd = 0; rigs.set('fixed', { fixed(dt) { st = Math.min(sd, st + dt); }, view(o) { copy(o, shot); if (shotTo) { const k = sd ? st / sd : 1, e = k * k * (3 - 2 * k); for (let i = 0; i < 7; i++) o[F[i]] += ((shotTo[F[i]] ?? o[F[i]]) - o[F[i]]) * e; } } });
  /* shot({ at: [x,y,z], look: [x,y,z], fov, to: { at, look, fov }, over }, blend seconds) */
  const flat = s => { const o = {}; if (s.at) { o.x = s.at[0]; o.y = s.at[1]; o.z = s.at[2]; } if (s.look) { o.tx = s.look[0]; o.ty = s.look[1]; o.tz = s.look[2]; } if (s.fov) o.fov = s.fov; return o; };
  C.shot = (s, seconds = 0) => { Object.assign(shot, { fov: 40 }, flat(s)); shotTo = s.to ? flat(s.to) : null; sd = s.over || 0; st = 0; C.use('fixed', seconds); };
  const orb = C.orbit = { yaw: 0.5, pitch: 0.18, dist: 5, x: 0, y: 1.1, z: 0, spin: 0, fov: 35 }; rigs.set('orbit', { fixed(dt) { orb.yaw += orb.spin * dt - game.input.lookX; orb.pitch = Math.max(-0.4, Math.min(1.4, orb.pitch + game.input.lookY)); orb.dist = Math.max(0.5, orb.dist - game.input.y * dt * 3); }, view(o) { const c = Math.cos(orb.pitch) * orb.dist; o.x = orb.x + Math.sin(orb.yaw) * c; o.z = orb.z + Math.cos(orb.yaw) * c; o.y = orb.y + Math.sin(orb.pitch) * orb.dist; o.tx = orb.x; o.ty = orb.y; o.tz = orb.z; o.fov = orb.fov; } });
  return C;
}
