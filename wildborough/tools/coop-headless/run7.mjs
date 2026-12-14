import { start } from './common.mjs';
const S = await start({}); const g = S.g, out = S.out;
g.state.hour = 10; const p1 = S.P(0), p2 = S.P(1);
// open meadow: put P1 facing north, P2 24 m east facing west (toward P1)
const x = 40, z = -80; S.place(0, x, z, 0); S.place(1, x + 24, z, -Math.PI / 2); S.step(90);
out('views ' + S.views() + ' p2 rig yaw ' + p2.rig.yaw.toFixed(2) + ' p1 rig yaw ' + p1.rig.yaw.toFixed(2));
S.stick(1, 0, -1); // hold "forward" the whole time, like a person walking toward their partner
let last = null, maxTurn = 0, mergedAt = -1;
for (let i = 0; i < 60 * 8; i++) {
  S.step(1);
  const h = Math.atan2(p2.vel.x, p2.vel.z);
  if (Math.hypot(p2.vel.x, p2.vel.z) > 1 && last !== null) { let dh = Math.abs(((h - last + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); if (dh > maxTurn) maxTurn = dh; }
  if (Math.hypot(p2.vel.x, p2.vel.z) > 1) last = h;
  if (mergedAt < 0 && g.views.controlRig(p2) === g.views.shared) mergedAt = i;
  if (Math.hypot(p2.pos.x - p1.pos.x, p2.pos.z - p1.pos.z) < 1.5) break;
}
out(`merged at frame ${mergedAt}, biggest one-frame heading change ${(maxTurn * 180 / Math.PI).toFixed(0)}°, end dist ${Math.hypot(p2.pos.x - p1.pos.x, p2.pos.z - p1.pos.z).toFixed(1)} p2 at ${p2.pos.x.toFixed(1)},${p2.pos.z.toFixed(1)}`);
