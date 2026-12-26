// The three friends (Esme). One habit each, always true, so that one can foresee it and shout at it. They get exactly what a thumb gets.
//   never: never lets go, never climbs.   coin: looks after every coin; up there he always wants one more.   copy: does what somebody else has just done.
import { P } from './rule.js';
const H = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function bot(S, q) {
  const L = S.lad, m = q.mem, o = { x: 0, z: 0, hold: false, act: false }, rider = S.seats.find(s => s.s >= 0 && s !== q), go = (x, z, k = 1) => { const dx = x - q.x, dz = z - q.z, d = H(dx, dz) || 1; if (d > .2) { o.x = dx / d * k; o.z = dz / d * k; } return d; }, nearest = f => S.coins.filter(f).sort((a, b) => H(a.x - q.x, a.z - q.z) - H(b.x - q.x, b.z - q.z))[0];
  if (q.st === 'climb') { if (q.took > 0) return o;
    const gold = S.windows.filter(w => w.gold && Math.abs(w.x - L.x) < 4.2).sort((a, b) => b.gold - a.gold)[0], want = q.trait === 'coin' ? 12 : 8, w = S.near(q); if (w && (m.look = (m.look || 0) + P.dt) > .5) { o.act = true; m.look = 0; }
    else if (q.sack >= want || !gold || H(...L.a) > .32) o.z = 1; else { const dy = gold.y - 1.1 - q.y; o.z = dy > .4 ? -1 : dy < -.6 ? 1 : 0; if (Math.abs(dy) < 1) o.x = clamp((gold.x - q.x) * .5, -.8, .8); } return o;
  }
  if (q.st !== 'walk') return o;
  if (q.trait === 'copy') { const other = S.seats.some(s => s !== q && s.st === 'walk' && !s.hold && s.held > 1); m.see = other && S.coins.length ? (m.see || 0) + P.dt : 0; if (m.see > .9) m.copy = 2.2; m.copy = (m.copy || 0) - P.dt; }
  let c = null; if (L.down > 0) c = nearest(c => c.y < 2); else if (q.trait !== 'never') { const see = nearest(c => c.y < 2 && c.t > .35); if (see && (q.trait === 'coin' || m.copy > 0 || !rider)) c = see; }
  const sx = L.x + Math.sin(q.i * 1.57 + .7) * 1.1, sz = Math.max(P.wall + .6, L.z + Math.cos(q.i * 1.57 + .7) * 1.1);
  if (c) { go(c.x, c.z); return o; } if (L.down > 0) { go(sx, sz); return o; } if (H(q.x - L.x, q.z - L.z) > 1.5) { go(sx, sz); return o; }
  // nobody climbs? after a moment somebody has to
  m.idle = rider ? 0 : (m.idle || 0) + P.dt; const wait = q.trait === 'copy' ? 1.6 : q.trait === 'coin' ? 5 : 1e9; if (m.idle > wait && S.seats.some(s => s.hold && s !== q) && S.windows.some(w => w.gold && Math.abs(w.x - L.x) < 4)) { o.act = true; m.idle = 0; return o; }
  o.hold = true; if (!rider) { const w = S.windows.filter(w => w.gold).sort((a, b) => (Math.abs(a.x - L.x) - a.gold) - (Math.abs(b.x - L.x) - b.gold))[0]; if (w && Math.abs(w.x - L.x) > 1.6) o.x = Math.sign(w.x - L.x); return o; }
  // hold it, and lean him towards the gold: a quarter of a second late, like anybody
  const G = S.G || 1, I = S.I || 1, w = S.windows.filter(w => w.gold && Math.abs(w.y - 1.1 - rider.y) < 2.4 && Math.abs(w.x - L.x) < 3.4).sort((a, b) => Math.abs(a.x - rider.x) - Math.abs(b.x - rider.x))[0], tx = w && rider.s > 4 ? clamp((w.x - L.x) / rider.s, -.13, .13) * .7 : 0, n = Math.max(1, L.holders);
  const e = [[0, tx], [1, -.03]].map(([j, t]) => -(G * L.a[j] + (G * .5 + 900) * (L.a[j] - t) + Math.sqrt(I * (G + 900)) * .8 * L.w[j]) / (n * P.F * P.hand)); (m.q ??= []).push(e); const v = m.q.length > 14 ? m.q.shift() : [0, 0], k = Math.max(1, H(...v)); o.x = v[0] / k; o.z = v[1] / k; return o;
}
