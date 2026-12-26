// THE BOTS. One trait each, true all the time, so that one can foresee them, use them, and shout at them. They have the same input as a hand. (Knox; tempers after Lou and Ada)
import { T, DT } from './rule-new.js';
export const KINDS = ['mix', 'brave', 'counts', 'copy'], TRAIT = {
  brave: { full: 34, late: .55, itch: 1.0, nerve: .02, r: 3.2, eye: 6 },      // goes one closer than you, and once more
  counts: { full: 14, late: .22, itch: .16, nerve: .30, r: 4.1, eye: 8 },     // exactly fourteen, then home
  copy: { full: 22, late: .38, itch: .05, nerve: .16, r: 3.6, eye: 5 },       // does what somebody has just done
  mix: { full: 22, late: .34, itch: .42, nerve: .18, r: 3.6, eye: 5.5 },      // an average hand in the place of a human
};
export function createBot(sim, i, kind = 'mix', seed = 1) {
  const S = sim.S, B = S.bear, K = TRAIT[kind]; let s = (seed + i * 31) * 6007 + 17; const R = () => (s = s * 16807 % 2147483647) / 2147483647; let a = R() * 6.28, home = false, react = 0, press = 0, think = 0, coin = null, seen = -99, wait = R() * 1.2;
  return () => { const p = S.P[i], o = { x: 0, z: 0, a: false }, panic = B.phase === 'tell' || B.phase === 'hunt', go = (x, z, k = 1) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > .2) { o.x = dx / d * k; o.z = dz / d * k; } }; press -= DT; o.a = press > 0; if (p.hat) { if (press < -1.4 && R() < DT * (kind === 'brave' ? 1.1 : .35)) press = .1; return o; }
    react = panic ? react + DT : 0; const D = T.room.door, flee = () => { const inn = p.z < D - .2; go(inn ? 0 : p.x * .6, inn && Math.abs(p.x) > .5 ? D - 1.1 + Math.min(.8, Math.abs(p.x) * .0) : D + 3); };
    if (panic) { if (react > K.late) flee(); return o; } if (wait > 0) { wait -= DT; return o; }
    const cap = Math.min(K.full, p.pants ? T.full : T.bare); if (p.coins >= cap) home = true; if (B.phase === 'sleep' && B.anger > B.limit - K.nerve && R() < DT * 1.3 && p.coins > 5) home = true; if (S.left < 13 - i && p.coins) home = true;
    if (home) { if (p.z > D + .9) { home = false; wait = .3 + R() * 1.4; a = R() * 6.28; } else flee(); return o; } if (p.z > D - .6) { go(0, D - 1.4); if (p.z < D + .5) go(p.x * .5, D - 2); return o; }
    if ((think -= DT) < 0) { think = .25 + R() * .3; coin = null; let bd = K.eye; for (const c of S.coins) { if (c.y > .5) continue; const d = Math.hypot(c.x - p.x, c.z - p.z) + (S.P.some(q => q !== p && Math.hypot(q.x - c.x, q.z - c.z) < d0(p, c) * .7) ? 2 : 0); if (d < bd) { bd = d; coin = c; } } if (R() < .06) a += (R() - .5) * 2.4; } if (coin && !S.coins.includes(coin)) coin = null;
    const other = S.P.find(q => q !== p && S.t - q.poked < 1.1 && q.poked !== seen), k = ((Math.round(Math.atan2(p.x, p.z) / .785) % 8) + 8) % 8; let itch = K.itch * (1 - B.bored[k] * .85); if (B.anger > B.limit - .2 && kind !== 'brave') itch *= .35; if (kind === 'copy' && other && S.t - other.poked > .45) { itch = 14; }
    if (coin && !(kind === 'copy' && itch > 5)) go(coin.x, coin.z); else { if (B.bored[k] > .6) a += DT * 1.6; go(B.x + Math.sin(a) * K.r, B.z + Math.cos(a) * K.r); } if (press < -.7 && Math.hypot(p.x - B.x, p.z - B.z) < T.reach - .1 && B.phase === 'sleep' && R() < itch * DT) { press = .1; if (other) seen = other.poked; } return o; };
}
const d0 = (p, c) => Math.hypot(p.x - c.x, p.z - c.z);
