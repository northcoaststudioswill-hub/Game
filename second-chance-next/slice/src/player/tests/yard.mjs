/* the yard, in Node: S is SCN, and a few short words for trying his body */
import { boot } from '../../../tests/lib/boot.mjs';
export function yard(at = 'yard', map = 'course', o) {
  const S = boot(null, o), g = S.game; g.world.load(map); g.layers.set('tonight'); g.player.place(at); g.cam.use('street'); g.loop.manual = true; const b = g.player.body, V = g.player.view, log = []; for (const n of ['player.land', 'player.over', 'player.climb', 'player.top', 'player.leap', 'player.skid', 'player.sprint', 'player.teeter', 'player.let_go', 'player.step_aside']) g.bus.on(n, (a, c) => log.push([n.slice(7), a, c]));
  return { S, g, b, V, log, one: (n = 1) => g.loop.step(n / 60, false), stick: (x, y) => g.input.sim('move', [x, y]), press(n) { g.input.sim(n, 1); g.loop.step(1 / 60, false); g.input.sim(n, 0); }, face(yaw) { V.yaw = yaw; }, at: () => [b.x, b.y, b.z], speed: () => Math.hypot(b.vx, b.vz), saw: n => log.some(l => l[0] === n), until(f, secs = 5) { for (let i = 0; i < secs * 60; i++) { if (f()) return i / 60; g.loop.step(1 / 60, false); } return -1; } };
}
