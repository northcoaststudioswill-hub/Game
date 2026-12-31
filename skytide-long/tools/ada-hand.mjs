// How long from the press to the deed, in frames of 1/60 s, through the real pad path. Tonight:  node tools/ada-hand.mjs     The version before:  ONE=/abs/skytide.html node tools/ada-hand.mjs
import { openGame } from './lib.mjs'; const g = await openGame({ level: 'mesas', q: 'low', w: 320, h: 180 }), p = g.page; await g.run(.5);
const r = await g.eval(() => {
  const PAD = { connected: true, id: 'x', mapping: 'standard', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [PAD]; const set = (i, on) => { PAD.buttons[i].pressed = on; PAD.buttons[i].value = +on; }, P = G.player, f = () => G.test.run(1 / 60, null), out = {}, rest = s => { set(0, false); set(1, false); set(2, false); PAD.axes[0] = PAD.axes[1] = 0; for (let i = 0; i < s * 60; i++) f(); };
  const frames = (go, max = 120) => { for (let i = 1; i <= max; i++) { f(); if (go()) return i; } return -1; };
  G.game.setState('playing'); G.cam.cinematic = null; rest(5); const home = P.pos.clone(), yaw = P.yaw, back = () => { rest(.2); P.teleport(home, yaw); G.cam.snap?.(); rest(.8); };
  const many = (n, fn) => { const l = []; for (let i = 0; i < n; i++) { back(); l.push(fn(i)); } return l; };
  out.state0 = G.game.state; out.jump = many(6, () => { set(0, true); return frames(() => P.vel.y > 1); });
  out.jumpHeight = many(3, () => { set(0, true); let m = 0; for (let i = 0; i < 60; i++) { f(); m = Math.max(m, P.pos.y - home.y); } return +m.toFixed(3); });
  out.throw = many(6, () => { set(2, true); return frames(() => P.clapper.state !== 'home'); }); out.throwBack = many(3, () => { set(2, true); f(); f(); f(); set(2, false); return frames(() => P.clapper.state === 'home'); });
  out.slam = many(4, () => { set(0, true); for (let i = 0; i < 16; i++) f(); set(0, false); set(1, true); return frames(() => P.state === 'slam'); });
  out.stick = many(4, () => { PAD.axes[1] = -1; return frames(() => P.speed > .5); }); out.full = many(4, () => { PAD.axes[1] = -1; let top = 0; for (let i = 0; i < 90; i++) { f(); top = Math.max(top, P.speed); } return +top.toFixed(3); }); out.to90 = many(3, () => { PAD.axes[1] = -1; return frames(() => P.speed > .9 * out.full[0]); });
  out.half = many(2, () => { PAD.axes[1] = -.5; for (let i = 0; i < 90; i++) f(); return +P.speed.toFixed(3); });
  // three presses in quick order: is any lost?
  out.mash = many(3, () => { let j = 0, was = false; const off = G.events.on('player:jump', () => j++); for (let k = 0; k < 2; k++) { set(0, true); for (let i = 0; i < 4; i++) f(); set(0, false); for (let i = 0; i < 8; i++) f(); } off?.(); return j; });
  // after the pause: how long until the first press counts
  out.afterPause = many(3, () => { G.game.setState('paused'); f(); f(); G.game.setState('playing'); set(0, true); return frames(() => P.vel.y > 1); }); out.afterPause1 = many(3, () => { G.game.setState('paused'); f(); f(); G.game.setState('playing'); f(); set(0, true); return frames(() => P.vel.y > 1); });
  out.afterScene = many(3, () => { G.game.setState('cutscene'); f(); f(); G.game.setState('playing'); set(0, true); return frames(() => P.vel.y > 1); });
  out.errors = G.errors.slice(0, 2); return out; });
for (const k in r) console.log(k.padEnd(12), JSON.stringify(r[k])); await g.close();
// for the gate: the hand the client loves (05:05), to the frame. afterPause -1 is meant: the press that answers the pause is used up
const WANT = { jump: 1, throw: 1, slam: 1, stick: 1, jumpHeight: 3.061, full: 9.5, to90: 5, half: 4.141, mash: 2, throwBack: 82, afterPause: -1, afterPause1: 1, afterScene: 1 }; const off = Object.entries(WANT).filter(([k, v]) => !r[k]?.length || r[k].some(x => Math.abs(x - v) > .002)).map(([k, v]) => `${k} ${JSON.stringify(r[k])} instead of ${v}`);
if (r.errors.length) off.push(JSON.stringify(r.errors)); console.log(off.length ? 'FAIL the hand has changed: ' + off.join('; ') : 'ok   the hand is the one of 05:05'); process.exit(off.length ? 1 : 0);
