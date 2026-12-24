// The plumb (src/gameplay/plumb.js): RB strikes until it is his and throws it after; it hits what it is sent at and what it
// meets coming back, once each way; it sticks in a wall; comes home by itself if he goes too far or is set down elsewhere; and
// nothing else he does with that hand is left hanging by it.
export const name = 'plumb';

export default async ({ ev, assert }) => {
  await ev(() => { const g = __game; window.requestAnimationFrame = () => 0; const pad = window.PAD = { index: 0, id: 'Xbox (STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [pad]; g.enterSandbox(); g.sandboxDo('sb-time', 0.42); delete g.player.progress.flags.plumb;
    window.S = (t, o = {}) => g.simulate(t, o); window.tap = (i) => { pad.buttons[i] = { pressed: true, value: 1 }; for (let k = 0; k < 3; k++) { g.input._sim = false; g.step(1 / 60); } pad.buttons[i] = { pressed: false, value: 0 }; for (let k = 0; k < 3; k++) g.step(1 / 60); };
    g.teleportTo(-3, -30, Math.PI); S(1); });
  let r = await ev(() => { const g = __game, c = g.controller, o = {}; tap(5); o.before = c.state; S(1.2); g.plumb.give(); S(0.1); tap(5); o.after = [c.state, g.plumb.state]; S(0.5); o.out = g.plumb.state; tap(5); o.back = g.plumb.state; S(1.2); o.home = [g.plumb.state, g.plumb.caught, c.toss]; tap(2); o.x = c.state; S(1.2); return o; });
  assert(r.before === 'attack' && r.after[0] !== 'attack' && ['toss', 'out'].includes(r.after[1]) && ['out', 'down', 'in'].includes(r.out) && r.back === 'back' && r.home[0] === 'home' && r.home[1] === 1 && r.home[2] < 0 && r.x === 'attack', 'RB: ' + JSON.stringify(r));

  // a stand-in, four metres off, and another off to the side the return comes round by: hit on the way out, and both on the way back
  r = await ev(() => { const g = __game, c = g.controller; S(0.5); c.yaw = g.cam.yaw = Math.PI; g.cam.pitch = 0.1; S(0.3); const y = c.pos.y, mk = (dx, dz) => ({ x: c.pos.x + dx, z: c.pos.z + dz, y0: y, top: y + 1.7, bodyR: 0.3, alive: 1, state: 'standing', mode: 'stalk', group: g.group, attention: { enabled: false }, update() {}, hits: [], strike(p, dx, dz, w) { if (Math.hypot(p.x - this.x, p.z - this.z) > 0.8) return false; this.hits.push(+w.toFixed(2)); return true; } });
    const D = g.drafts.targets; const A = mk(0, -6), keep = g.cairns; g.cairns = [A]; Object.defineProperty(g.drafts, 'targets', { configurable: true, get: () => [] }); const o = {}; S(1 / 60, { press: ['plumb'] }); S(0.8); o.out = [...A.hits, g.plumb.state]; const s = g.plumb.side; S(1 / 60, { press: ['plumb'] }); const B = mk((s.x || 0) * 0.95, -3.2 + (s.z || 0) * 0.95); g.cairns.push(B); S(1.2); o.back = [A.hits.length, B.hits.length, g.plumb.state];
    g.player.setFlag('hodLaid', 1); A.hits.length = 0; S(1 / 60, { press: ['plumb'] }); S(0.8); S(1 / 60, { press: ['plumb'] }); S(1.2); o.heavy = [...A.hits]; g.cairns = keep; delete g.drafts.targets; void D; return o; });
  assert(r.out[0] > 1 && r.out[1] === 'in' && r.back.join() === '2,1,home' && r.heavy[1] > r.out[0], 'what it strikes: ' + JSON.stringify(r));

  // out of reach of him, set down elsewhere, and struck at from a dodge: never lost, never stuck in his hand
  r = await ev(() => { const g = __game, c = g.controller, o = {}; S(1 / 60, { press: ['plumb'] }); S(1); o.gone = g.plumb.state; g.teleportTo(6, -6, 0); S(0.2); o.home = g.plumb.state; S(1 / 60, { press: ['plumb'] }); S(0.06); S(1 / 60, { press: ['dodge'], moveY: 1 }); S(1.5); o.dodge = [g.plumb.state, c.toss]; if (g.plumb.state !== 'home') { S(1 / 60, { press: ['plumb'] }); S(1.4); } o.end = g.plumb.state; g.cam.pitch = -0.7; S(1 / 60, { press: ['plumb'] }); S(3); o.sky = g.plumb.state; o.fin = Number.isFinite(g.plumb.pos.y) && g.plumb.pos.y > c.pos.y - 30; return o; });
  assert(r.gone !== 'home' && r.home === 'home' && r.end === 'home' && r.dodge[1] < 0 && r.sky === 'down' && r.fin, 'losing it: ' + JSON.stringify(r));
};
