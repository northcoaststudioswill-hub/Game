// Aiming the ray arm (src/gameplay/aim.js): held up it is ready at once, the shot leaves within a couple of tenths and goes to
// what the mark is on, whichever way he is walking; held it gathers; fired too fast it has to vent; let go, it comes down.
export const name = 'aim';

export default async ({ ev, assert }) => {
  await ev(() => { const g = __game; window.requestAnimationFrame = () => 0; g.enterSandbox(); g.player.setFlag('ray'); g.input.lastDevice = 'gamepad'; g.drafts.calmUntil = 1e9;
    window.S = (t, o = {}) => { const n = Math.round(t * 60); for (let i = 0; i < n; i++) { g.input.lastDevice = 'gamepad'; g.simulate(1 / 60, { ...o }); o.press = null; } };
    // a stand-in six metres off and to one side of the way he faces
    const k = { x: -3, z: -50 }; g.teleportTo(k.x, k.z + 6, Math.PI); S(1); window.T = { x: k.x + 3.5, z: k.z, y0: g.controller.pos.y, top: g.controller.pos.y + 1.7, r: 0.3, alive: true, hits: [], state: 'standing', mark(p, k) { this.hits.push([2.2 + 1.8 * k]); } }; g.rayMarks.push(T);
    window.look = () => { const c = g.camera.position; for (let i = 0; i < 30; i++) { const w = Math.atan2(T.x - c.x, T.z - c.z); g.cam.yaw += Math.atan2(Math.sin(w - g.cam.yaw), Math.cos(w - g.cam.yaw)); g.cam.pitch = Math.atan2(c.y - (T.y0 + 1), Math.hypot(T.x - c.x, T.z - c.z)); S(1 / 60, { aim: true }); } }; });
  let r = await ev(() => { const g = __game, c = g.controller, o = {}; let t = 0; while (!(g.ray.ready && c.aim > 0.8) && t < 3) { S(1 / 60, { aim: true }); t += 1 / 60; } o.up = +t.toFixed(2); look(); o.at = g.aim.target === T; const n = g.aim.shots; t = 0; S(1 / 60, { aim: true, press: ['fire'], fireHeld: true }); while (g.aim.shots === n && t < 2) { S(1 / 60, { aim: true }); t += 1 / 60; } o.lead = +t.toFixed(2); o.hits = [...T.hits]; o.mark = document.querySelector('.uw-aim').classList.contains('on'); return o; });
  assert(r.up < 0.75 && r.lead < 0.25, `too slow to the hand: ${JSON.stringify(r)}`); assert(r.at && r.hits.length === 1 && r.mark, `the shot did not go to the mark: ${JSON.stringify(r)}`);

  // walking across, back and away, still turned to it
  r = await ev(() => { const g = __game, c = g.controller, o = []; for (const m of [[1, 0], [-1, 0], [0, -1]]) { T.hits.length = 0; const x = c.pos.x, z = c.pos.z; S(0.7, { aim: true, moveX: m[0], moveY: m[1] }); look(); S(0.1, { aim: true, moveX: m[0], moveY: m[1], press: ['fire'] }); S(0.25, { aim: true, moveX: m[0], moveY: m[1] }); const w = Math.atan2(T.x - c.pos.x, T.z - c.pos.z); o.push([+Math.hypot(c.pos.x - x, c.pos.z - z).toFixed(2), +Math.abs(Math.atan2(Math.sin(c.yaw - w), Math.cos(c.yaw - w))).toFixed(2), T.hits.length]); S(1.2, { aim: true }); } return o; });
  assert(r.every((q) => q[0] > 1 && q[1] < 0.35 && q[2] === 1), `walking while aiming: ${JSON.stringify(r)}`);

  // held, it gathers; and hits harder
  r = await ev(() => { const g = __game; T.hits.length = 0; look(); S(1 / 60, { aim: true, press: ['fire'], fireHeld: true }); S(1.4, { aim: true, fireHeld: true }); const tap = T.hits[0]; S(0.4, { aim: true }); return { tap, big: T.hits[1], n: T.hits.length }; });
  assert(r.n === 2 && r.big[0] > r.tap[0] + 1, `the gathered shot: ${JSON.stringify(r)}`);

  // as fast as he can: it heats, stops, and comes back
  r = await ev(() => { const g = __game, o = {}; S(3, { aim: true }); const n = g.aim.shots; let t = 0; while (!g.aim.hot && t < 8) { S(1 / 60, { aim: true, press: ['fire'] }); t += 1 / 60; } o.n = g.aim.shots - n; o.hot = g.aim.hot; const m = g.aim.shots; S(0.5, { aim: true, press: ['fire'] }); S(0.4, { aim: true, press: ['fire'] }); o.dry = g.aim.shots - m; S(3, { aim: true }); S(0.1, { aim: true, press: ['fire'] }); S(0.3, { aim: true }); o.back = g.aim.shots - m; S(0.6); o.down = !g.controller.armed; return o; });
  assert(r.n >= 4 && r.n <= 8 && r.hot && r.dry === 0 && r.back === 1 && r.down, `the heat: ${JSON.stringify(r)}`);

  // held up, strike is still strike; G / d-pad right leaves it up without holding
  r = await ev(() => { const g = __game, c = g.controller; S(0.6, { aim: true }); S(0.12, { aim: true, press: ['attack'] }); const a = c.state; S(1.2); S(0.1, { press: ['arm'] }); S(1); const up = c.armed; S(0.1, { press: ['arm'] }); S(0.3); return [a, up, c.armed]; });
  assert(r[0] === 'attack' && r[1] && !r[2], `the other buttons: ${r}`);
};
