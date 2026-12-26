// The eye (Ada). ONE picture for everybody. It does not guess: every seat that matters, the bear's head and the door are points that must lie inside the frame, and the nearest place from which that is true is solved for, not tried out. Slow to come nearer, quick to make room.
import * as THREE from 'three';
import { T } from '../sim/rule.js';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export default function create(G) {
  const cam = G.camera, D = T.room.door, r = new THREE.Vector3(), u = new THREE.Vector3(), f = new THREE.Vector3(), p = new THREE.Vector3(), at = new THREE.Vector3(), want = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let yaw = 0, side = 1, pitch = .72, first = true, trauma = 0, near = 0, star = -1, starT = 0, push = 0;
  G.events.on('caught', e => { star = e.i; starT = 2.2; trauma = 1; }); G.events.on('bear', e => { if (e.phase === 'hunt') trauma = .9; }); G.events.on('poke', () => { trauma = Math.min(1, trauma + .12); }); G.events.on('pop', () => { trauma = Math.min(1, trauma + .4); });
  const E = {
    get pitch() { return pitch; }, get yaw() { return yaw; }, shake(k = .4) { trauma = Math.min(1, trauma + k); }, snap() { first = true; }, margins: { l: .05, r: .05, t: .03, b: .065 },   // parts of the picture that belong to words and thumbs
    frame(dt, real) {
      const S = G.S, B = S.bear, asp = cam.aspect, tall = clamp((1.1 - asp) / .6), e = k => 1 - Math.exp(-k * real), ph = B.phase; cam.fov = 38 + tall * 14; pitch = .56 + tall * .24; starT -= real;
      // he hunts away from us: go round towards the side he is looking to, so that one sees his face and not his bottom. The hands turn with the eye (E.yaw)
      const away = (ph === 'hunt' || ph === 'wear') ? clamp(-Math.cos(B.yaw) * 1.6 + .3) : 0; if (away > .05 && Math.abs(Math.sin(B.yaw)) > .15) side = Math.sign(Math.sin(B.yaw)); const wall = side * B.x > 0 ? 1 - clamp((Math.abs(B.x) - 2) / 3) * .75 : 1;   /* the side wall would stand in the way */ yaw += (side * away * wall * (.45 - tall * .2) - yaw) * e(away ? 3.4 : 1.6);
      f.set(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); r.set(Math.cos(yaw), 0, -Math.sin(yaw)); u.crossVectors(r, f); const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * asp, up1 = G.seats.humans || tall < .5 ? 0 : .12, M = tall > .5 ? { l: .03, r: .03, t: .07 + up1, b: .16 } : { ...E.margins, t: E.margins.t + up1 }, X0 = th * (1 - 2 * M.l), X1 = th * (1 - 2 * M.r), Y1 = tv * (1 - 2 * M.t), Y0 = tv * (1 - 2 * M.b);
      let a = -1e9, b = -1e9, c = -1e9, d = -1e9; const add = (x, y, z) => { p.set(x, y, z); const X = p.dot(r), V = p.dot(u), Z = p.dot(f); a = Math.max(a, X - X1 * Z); b = Math.max(b, -X - X0 * Z); c = Math.max(c, V - Y1 * Z); d = Math.max(d, -V - Y0 * Z); };
      const close = ph === 'wear' || starT > 0 ? 1 : ph === 'tell' ? 1 : ph === 'sleep' ? .75 * clamp((B.anger - B.limit + .24) / .2) : 0; near += (close - near) * e(close <= near ? 2 : ph === 'sleep' ? 1.2 : 7);
      // the bear, and as much of him as there is; the door, always, with a step in front of it; everybody
      const up = ph === 'sleep' ? 3.9 : 5.4; add(B.x - 2.5, .2, B.z); add(B.x + 2.5, .2, B.z); add(B.x, up + (B.hat >= 0 ? 2 : 0), B.z); if (ph === 'hunt' || ph === 'wear') { const hx = B.x + Math.sin(B.yaw) * 3.1, hz = B.z + Math.cos(B.yaw) * 3.1; add(hx - .9, 1, hz); add(hx + .9, 1, hz); } const o = 1.9 - near * .5; add(-o, near * 1.1, D + .25); add(o, near * 1.1, D + .25); add(-o, 2.2, D); add(o, 2.2, D);
      for (const q of S.P) { if (q.hat) continue; const h = q.i === star || !near ? 0 : near * .35, x = q.x * (1 - h * .4 * (1 - tall)), z = Math.min(q.z, D + 3.4), y = q.y || 0; add(x - .75 - tall * .15, y, z + .4); add(x + .75 + tall * .15, y, z + .4); add(x, y + 1.9, z); }
      // x and y first, then the farther of the two depths, and the other one centred in what is left
      const zx = -(a + b) / (X0 + X1), zy = -(c + d) / (Y0 + Y1), z = Math.min(zx, zy, -(9 - near * 2)); let cx = (a + X1 * z - (b + X0 * z)) / 2, cy = (c + Y1 * z - (d + Y0 * z)) / 2;
      want.set(cx, cy, z); if (first) { at.copy(want); first = false; } const out = z < at.z; at.x += (want.x - at.x) * e(out ? 6 : 2.2); at.y += (want.y - at.y) * e(out ? 6 : 1.8); at.z += (want.z - at.z) * e(out ? 6 : 1.8);
      cam.position.set(0, 0, 0).addScaledVector(r, at.x).addScaledVector(u, at.y).addScaledVector(f, at.z); trauma = Math.max(0, trauma - real * 1.7, (G.stage?.extra?.shake || 0) * 1.2); const k = trauma * trauma * .22, t = G.time.real; cam.position.x += Math.sin(t * 67) * k; cam.position.y += Math.sin(t * 79 + 2) * k; cam.up.copy(Y); cam.lookAt(p.copy(cam.position).add(f)); cam.rotation.z += Math.sin(t * 53) * k * .05; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
  };
  E.ready = () => { first = true; E.frame(0, 1 / 60); }; return E;
}
