// The galleon's lift, walked: from the beginning of the loading stage to the gallery, three kinds of hand, twelve moments of the lift.   NODE=1 node tools/moss-lift2.mjs   (Moss)
import { openGame } from './lib.mjs'; const g = await openGame({ level: 'wrecks', q: 'low' }); console.log(await g.eval(() => {
  const P = G.player, V = G.THREE.Vector3, out = [], CX = 82.5, CZ = 7.2; const toStick = (wx, wz) => { const y = G.cam.yaw, s = Math.sin(y), c = Math.cos(y); return { x: -c * wx + s * wz, y: s * wx + c * wz }; };
  const to = (x, z, r) => { const dx = x - P.pos.x, dz = z - P.pos.z, l = Math.hypot(dx, dz); return l < r ? { x: 0, y: 0 } : toStick(dx / l, dz / l); };
  const HANDS = { 'walks to the middle, then stands': () => ({ move: to(CX, CZ, .8) }), 'stops at the near edge': () => ({ move: to(80.8, 3.2, .6) }), 'walks to the middle and hops now and then': t => ({ move: to(CX, CZ, .8), jump: t % 1.7 > 1.55 }), 'runs through to the far end': () => ({ move: to(82, 11, .7) }) };
  for (const [n, f] of Object.entries(HANDS)) { let up = 0, sum = 0, lost = 0; const T = [];
    for (let k = 0; k < 12; k++) { P.teleport(new V(80, 45.8, 1.6), 0); P.health = 4; G.cam.snap?.(); G.test.run(.01 + k * 6.4 / 12, {}); let done = 0, low = 99; for (let t = 0; t < 25; t += .1) { G.test.run(.1, f(t)); low = Math.min(low, P.pos.y); if (P.pos.y > 57 && P.grounded) { done = t; break; } if (low < 44) break; } if (done) { up++; T.push(done); } if (low < 44) lost++; }
    out.push(n.padEnd(44) + ` up ${up} of 12, middle time ${T.length ? T.sort((a, b) => a - b)[T.length >> 1].toFixed(1) : '-'} s, longest ${T.length ? T.at(-1).toFixed(1) : '-'}, off the stage ${lost}`); }
  return out.join('\n'); })); await g.close(); process.exit(0);
