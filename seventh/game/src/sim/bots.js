// THE BOTS: four people, told apart by their WALK. Same input as a hand, nothing else; one trait each, true all the time, so that one can foresee them, use them, and shout at them. Never wrong on purpose. (Lou; the law is Knox's, the tempers after Ada)
//   BRAVE  goes straight to the nose, stops dead, stands there a moment too long, pokes, and pokes again. When the snore stops he is the last to believe it.
//   COUNTS walks only straight lines and square corners, stops a beat at every coin (one. two. three.), fourteen, home. Then he stands in the door and looks at us. He never pokes twice at one spot.
//   COPY   walks in YOUR footsteps, half a second behind you. You stop, he stops. You poke, he pokes. You run, he runs, whether there is a reason or not.
//   mix    an average hand in the place of a human.
import { T, DT } from './rule.js';
export const KINDS = ['mix', 'brave', 'counts', 'copy'], TRAIT = {
  brave: { full: 34, late: .95, itch: 1.0, nerve: .02, r: 3.35, eye: 2.8 }, counts: { full: 14, late: .42, itch: 1.6, nerve: .05, r: 4.3, eye: 9 },
  copy: { full: 34, late: .75, itch: 0, nerve: 0, r: 3.6, eye: 2.5 }, mix: { full: 22, late: .4, itch: .42, nerve: .16, r: 3.6, eye: 4.6 },
};
const d0 = (p, c) => Math.hypot(p.x - c.x, p.z - c.z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), LAG = 30;
// lead: the seat COPY follows. A number, or a function that says it now (the hands know who is human); without it seat 0
// nobody can stand behind him any more: the half circle there is folded over to the front (Knox)
const front = a => { a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) > 1.6 ? Math.sign(a) * (3.2 - Math.abs(a)) : a; };
export function createBot(sim, i, kind = 'mix', seed = 1, lead = 0) {
  const S = sim.S, B = S.bear, K = TRAIT[kind]; let s = (seed + i * 31) * 6007 + 17; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  let a = kind === 'brave' ? (R() - .5) * .8 : R() * 6.28, home = false, react = 0, press = 0, think = 0, coin = null, seen = -99, wait = kind === 'brave' ? .15 : R() * 1.2, beat = 0, had = 0, axis = 0, stand = 0, again = 0, door = 0, spot = 0; const trail = [];
  const whom = () => { let l = typeof lead === 'function' ? lead() : lead; if (l === i || l == null || !S.P[l]) { l = -1; let b = -1e9; for (const q of S.P) if (q.i !== i && q.poked > b) { b = q.poked; l = q.i; } } return S.P[l]; };
  return () => {
    const p = S.P[i], o = { x: 0, z: 0, a: false }, panic = B.phase === 'tell' || B.phase === 'hunt', D = T.room.door; press -= DT; o.a = press > 0;
    const go = (x, z, k = 1) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > .2) { o.x = dx / d * k; o.z = dz / d * k; } return d; };
    // COUNTS: first the long side, then the short one, never a slanting line. Round the bear he goes by corners
    const square = (x, z, k = 1) => { const dx = x - p.x, dz = z - p.z, ax = Math.abs(dx), az = Math.abs(dz); if (Math.max(ax, az) < .2) return 0; if (!axis || (axis === 1 ? ax : az) < .14) axis = ax > az ? 1 : 2; if (axis === 1) o.x = Math.sign(dx) * k; else o.z = Math.sign(dz) * k; return ax + az; };
    const flee = () => { const inn = p.z < D - .2; go(inn ? 0 : p.x * .6, inn && Math.abs(p.x) > .5 ? D - 1.1 : D + 3); };
    if (p.hat) { const w = kind === 'copy' ? whom() : null; if (w ? S.t - w.poked < .7 && w.poked !== seen && S.t - w.poked > .4 : press < -1.4 && R() < DT * (kind === 'brave' ? 1.1 : kind === 'counts' ? .12 : .35)) { press = .1; if (w) seen = w.poked; } home = false; trail.length = 0; return o; }

    if (kind === 'copy') {
      const w = whom(); trail.push({ x: w.x, z: w.z, hat: w.hat > 0 || w.fly > 0, v: Math.hypot(w.vx, w.vz) }); if (trail.length > LAG) trail.shift(); const q = trail[0];
      // your fear is his fear, one beat later. He does not listen to the bear at all, except when you are already on his head
      react = panic ? react + DT : 0; if (panic && (react > K.late || (w.z > p.z + .6 && w.v !== 0 && react > .3)) ) { flee(); return o; } if (panic) return o; if (wait > 0) { wait -= DT; return o; }
      if (S.t - w.poked > .42 && S.t - w.poked < 1.4 && w.poked !== seen) { if (Math.hypot(p.x - B.x, p.z - B.z) < T.reach - .1) { press = .1; seen = w.poked; return o; } }
      if (S.left < 11 && p.coins) { flee(); return o; }
      if (q.hat) { if (go(B.x + Math.sin(front(a)) * K.r, B.z + Math.cos(front(a)) * K.r, .7) < .4) a += .9; return o; }   // you are up there, he stands below and looks for you
      const dw = d0(p, w), out = q.z > D - .4; if (out) { go(0, D + 2.6); if (p.z > D - .3) go(w.x + (w.x > 0 ? -1.2 : 1.2), D + 2); return o; } if (p.z > D - .5) { go(0, D - 1.6); return o; }
      if (dw < 2.7) { if ((think -= DT) < 0) { think = .2; coin = S.coins.filter(c => c.y < .5 && d0(p, c) < K.eye).sort((x, y) => d0(p, x) - d0(p, y))[0] || null; } if (coin && S.coins.includes(coin)) { go(coin.x, coin.z, .95); return o; } if (q.v < .5 && dw < 2.2) return o; }
      if (dw > 1.05) go(q.x, q.z, dw > 1.8 ? 1 : .85); return o;
    }

    react = panic ? react + DT : 0; if (panic) { if (kind === 'brave' && B.phase === 'tell' && react > .45 && react < .55 && d0(p, B) < T.reach) press = .1; /* it is only quiet, surely */ if (kind === 'counts' && p.coins > 3 && p.coins < 14 && coin && S.coins.includes(coin) && d0(coin, p) < 4.2 && react < 2.8) { go(coin.x, coin.z); return o; } /* thirteen is not fourteen */ if (react > K.late) flee(); return o; } if (wait > 0) { wait -= DT; return o; }
    const cap = Math.min(K.full, p.pants ? T.full : T.bare); if (p.coins >= cap) home = true; if (B.phase === 'sleep' && B.anger > B.limit - K.nerve && R() < DT * 1.3 && p.coins > 5) home = true; if (S.left < 13 - i && p.coins) home = true;
    if (kind === 'counts' && p.coins > had && had < 14) { beat = p.coins >= 14 ? .5 : .2; } had = p.coins; if (beat > 0) { beat -= DT; return o; }
    if (home) { if (p.z > D + .9) { home = false; door = kind === 'counts' ? 1.5 + R() * .8 : 0; wait = door ? 0 : kind === 'brave' ? .1 : .3 + R() * 1.4; a = kind === 'brave' ? (R() - .5) * 1.2 : R() * 6.28; axis = 0; } else if (kind === 'counts' && p.z < D - 1.2) { if (Math.abs(p.x) > .22) { if (p.z < 3.6 && Math.abs(p.x) < 3.4) o.z = 1; else o.x = -Math.sign(p.x); } else o.z = 1; } else flee(); return o; }
    // fourteen are home. He stands in the frame, plumb in the middle, and looks at us; if somebody comes he makes room, a little late
    if (door > 0) { door -= DT; const q = S.P.find(q => q !== p && !q.hat && q.z < D && q.z > D - 1.5 && q.vz > .8); if (q) go(1.5, D + 1.4); else if (Math.abs(p.x) > .2) go(0, D + .75, .8); else if (p.z > D + .95) o.z = -.7; return o; }
    if (p.z > D - .6) { go(0, D - 1.4); if (p.z < D + .5) go(p.x * .5, D - 2); return o; }
    if ((think -= DT) < 0) { think = .25 + R() * .3; coin = null; let bd = K.eye; for (const c of S.coins) { if (c.y > .5) continue; const d = d0(c, p) + (S.P.some(q => q !== p && d0(q, c) < d0(p, c) * .7) ? 2 : 0); if (d < bd) { bd = d; coin = c; } } if (kind === 'mix' && R() < .06) a += (R() - .5) * 2.4; } if (coin && !S.coins.includes(coin)) coin = null;
    const k = ((Math.round(Math.atan2(p.x, p.z) / .785) % 8) + 8) % 8, near = d0(p, B) < T.reach - .1;

    if (kind === 'brave') { // nose first. Straight, fast, halt. A long look. Poke. Poke.
      if (again > 0 && (again -= DT) <= 0) { press = .1; stand = (3.6 + R() * 3) * (B.wakes ? 1 : .5); spot++; a = clamp(-a + (R() - .5) * 1.3, -1.25, 1.25); return o; }
      if (stand > 0) { stand -= DT; if (coin && d0(coin, p) < 2.7 && again <= 0) go(coin.x, coin.z); return o; } if (again > 0) return o;
      const x = B.x + Math.sin(a) * K.r, z = B.z + Math.cos(a) * K.r; if (d0(p, { x, z }) > .45) { if (p.z < 1 && Math.abs(p.x) < 3.6) go(p.x > 0 ? 4.2 : -4.2, 2.5); else go(x, z); spot = spot | 0; return o; } if (press < -.6 && near && B.phase === 'sleep') { if (R() < DT * 2.6 * (S.t < 4 ? 6 : 1)) { press = .1; if (R() < .75) again = .95; else { stand = 2.8 + R() * 2.6; a = clamp(-a + (R() - .5) * 1.3, -1.25, 1.25); } } } return o;
    }
    let itch = K.itch * (1 - B.bored[k] * .85); if (B.anger > B.limit - .2) itch *= .35;
    if (kind === 'counts') { if (B.bored[k] > .25) itch = 0; if (coin) square(coin.x, coin.z, .92); else { const x = Math.sign(Math.sin(a)) * 3.75, z = 2.2 - (spot % 3) * 1.25; if (square(x, z, .8) < .3 && (B.bored[k] > .25 || R() < DT * .1)) { spot++; if (spot % 3 === 0) a += 3.14; } } if (coin && d0(coin, p) < 3) itch *= .35; }   // why poke while so much lies about?
    else if (coin) go(coin.x, coin.z); else { if (B.bored[k] > .6) a += DT * 1.6; go(B.x + Math.sin(front(a)) * K.r, B.z + Math.cos(front(a)) * K.r); }
    if (press < -.7 && near && B.phase === 'sleep' && R() < itch * DT) press = .1; return o;
  };
}
