// Key art straight from the game, no HUD. node tools/keyart.mjs [name] [w] [h] [variant]
import { openGame } from './lib.mjs';
const [name = 'Vera-key', w = 1600, h = 900, v = '0'] = process.argv.slice(2), g = await openGame({ level: 'plain', q: 'high', w: +w, h: +h }); await g.eval(() => G.hunter?.sleep?.()); await g.run(+(process.env.WAIT || 26));
console.log(await g.eval(v => {
  document.getElementById('ui').style.display = 'none'; const T = G.THREE, W = G.foes.walkers[0].W, L = G.art.U.uSun.value, l = Math.hypot(L.x, L.z), sx = -L.x / l, sz = -L.z / l, d = 128, cx = W.pos.x + sx * d, cz = W.pos.z + sz * d, rx = -sz, rz = sx;   // stand where the walker covers the sun
  const at = (r, f) => ({ x: cx + rx * r - sx * f, z: cz + rz * r - sz * f }), ring = (p, r, k = 0) => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * 6.2832, q = r * (1 + .07 * Math.sin(a * 3 + k) + .04 * Math.sin(a * 5 + k * 2)); return { x: p.x + Math.cos(a) * q, z: p.z + Math.sin(a) * q }; });
  const P = at(0, 0); G.ground.raise(ring(at(17, 20), 4.4, 3), 12, .2); G.ground.raise(ring(at(27, 34), 7, 1), 7, .2); G.ground.raise(ring(at(-24, 40), 8, 5), 8, .2); G.ground.drop(ring(at(-13, 13), 6, 2), 5, .2); G.test.run(.6);
  const s = at(-4.5, -34), yaw = Math.atan2(-sx, -sz); G.player.teleport(new T.Vector3(s.x, G.ground.height(s.x, s.z) + .05, s.z), yaw); G.player.setCine?.(false); return [P, G.ground.height(P.x, P.z)].map(q => JSON.stringify(q)).join(); }, v));
// one long S towards the sun: the cut lies behind her, the coat opens in the carve
await g.eval(t0 => { const y = G.player.yaw; G.test.run(t0, t => { const a = y + .30 * Math.sin(t * 2.1 + .2); return { world: { x: Math.sin(a), z: Math.cos(a) } }; }); }, +(process.env.T || 3.1));
console.log(JSON.stringify(await g.state()));
await g.eval(V => { const p = G.player.pos, L = G.art.U.uSun.value, l = Math.hypot(L.x, L.z), fx = L.x / l, fz = L.z / l, c = G.camera; const o = +(V.o ?? .9), h = +(V.h ?? 1.15), D = +(V.d ?? 7.6); c.fov = 40; c.position.set(p.x - fx * D - fz * o, p.y + h, p.z - fz * D + fx * o); c.lookAt(p.x + fx * 30 - fz * (o - 3.6), p.y + 6.0, p.z + fz * 30 + fx * (o - 3.6)); c.updateProjectionMatrix(); c.updateMatrixWorld(); }, JSON.parse(process.env.CAM || '{}'));
console.log(await g.shot(name)); await g.close();
