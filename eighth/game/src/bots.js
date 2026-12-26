// The three friends (Esme). One habit each, always true, so that one can foresee it and shout at it. They get exactly what a thumb gets.
//   never: never lets go, never climbs.   coin: looks after every coin; up there he always wants one more.   copy: does what somebody else has just done.
import { P } from './rule.js';
import { solve, T } from './hand/hold.js';
const H = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function bot(S, q) {
  const L = S.lad, m = q.mem, o = { x: 0, z: 0, hold: false, act: false }, rider = S.seats.find(s => s.s >= 0 && s !== q), go = (x, z, k = 1) => { const dx = x - q.x, dz = z - q.z, d = H(dx, dz) || 1; if (d > .2) { o.x = dx / d * k; o.z = dz / d * k; } return d; }, nearest = f => S.coins.filter(f).sort((a, b) => H(a.x - q.x, a.z - q.z) - H(b.x - q.x, b.z - q.z))[0];
  if (q.st === 'climb') { if (q.took > 0) return o;
    const gold = S.windows.filter(w => w.gold && Math.abs(w.x - L.x) < 4.2).sort((a, b) => b.gold - a.gold)[0], want = q.trait === 'coin' ? 12 : 8, w = S.near(q); if (w && (m.look = (m.look || 0) + P.dt) > .5) { o.act = true; m.look = 0; }
    else if (H(...L.a) > .32) { o.z = -1; o.act = L.lost && H(...L.a) > (q.trait === 'coin' ? 1 : .75); } else if (q.sack >= want || !gold) o.z = 1; else { const dy = gold.y - 1.1 - q.y; o.z = dy > .4 ? -1 : dy < -.6 ? 1 : 0; if (Math.abs(dy) < 1) o.x = clamp((gold.x - q.x) * .5, -.8, .8); } return o;
  }
  if (q.st !== 'walk') return o;
  if (q.trait === 'copy') { const other = S.seats.some(s => s !== q && s.st === 'walk' && !s.hold && s.held > 1); m.see = other && S.coins.length ? (m.see || 0) + P.dt : 0; if (m.see > .9) m.copy = 2.2; m.copy = (m.copy || 0) - P.dt; }
  let c = null; if (L.down > 0) c = nearest(c => c.y < 2); else if (q.trait !== 'never') { const see = nearest(c => c.y < 2 && c.t > .35); if (see && (q.trait === 'coin' || m.copy > 0 || !rider)) c = see; }
  const sx = L.x + Math.sin(q.i * 1.57 + .7) * 1.1, sz = Math.max(P.wall + .6, L.z + Math.cos(q.i * 1.57 + .7) * 1.1);
  if (c) { go(c.x, c.z); return o; } if (L.down > 0) { go(sx, sz); return o; } if (H(q.x - L.x, q.z - L.z) > 1.5) { go(sx, sz); return o; }
  // nobody climbs? after a moment somebody has to
  m.idle = rider ? 0 : (m.idle || 0) + P.dt; const wait = q.trait === 'copy' ? 1.6 : q.trait === 'coin' ? 5 : 1e9; if (m.idle > wait && S.seats.some(s => s.hold && s !== q) && S.windows.some(w => w.gold && Math.abs(w.x - L.x) < 4)) { o.act = true; m.idle = 0; return o; }
  o.hold = true; if (!rider) { const w = S.windows.filter(w => w.gold).sort((a, b) => (Math.abs(a.x - L.x) - a.gold) - (Math.abs(b.x - L.x) - b.gold))[0]; if (w && Math.abs(w.x - L.x) > 1.6) o.x = Math.sign(w.x - L.x); return o; }
  // hold it: run under the lean, and bring him to the gold. A quarter of a second late, like anybody. y = where the weight really is
  const w = S.windows.filter(w => w.gold && Math.abs(w.x - L.x) < 6).sort((a, b) => (Math.abs(a.y - 1.1 - rider.y) - a.gold) - (Math.abs(b.y - 1.1 - rider.y) - b.gold))[0], l = L.l, g = P.g, p = q.trait === 'never' ? .95 : .8, to = w && rider.s > 2 && !rider.took ? w.x + Math.sign(L.x - w.x) * .5 : rider.took ? L.x + l * L.a[0] : S.seats[0].hold ? L.x : L.x;
  const e = clamp(L.x + l * L.a[0] - to, -2.2, 2.2), jerk = -(p ** 4 * e + 4 * p ** 3 * (L.vx + l * L.w[0]) + 6 * p * p * g * L.a[0] + 4 * p * g * L.w[0]), a = g * L.a[0] - l / g * jerk; (m.q ??= []).push((L.vx + a * .3) / T.run); const v = m.q.length > 14 ? m.q.shift() : 0; o.x = clamp(v, -1, 1); return o;
}
