// The three friends as people (Kit, begun by Esme). One habit each, always true, so that one can foresee it, shout at it, and be saved by it. They get exactly what a thumb gets; all they remember is q.mem.
//   never: never lets go. Not for gold, not when it falls. He never climbs either. When everybody else has run off, he is the one who is still there.
//   coin:  sees every coin that falls, and goes. Up there he always wants ONE more.
//   copy:  does what somebody has just done. You run after a coin, he runs after you. You climb, he climbs behind you. You pull, he pulls the same way, a third of a second later. So a good hand counts twice, and a bad one, too.
// Between 'I could' and 'I go' lie .55 s, always (GIL): q.wish 0..1 and q.at {x, y, z} say what he is looking at, so there is time to shout.
import { P } from './rule.js';
import { solve, T } from './hand/hold.js';
export const B = { wait: .55, late: { never: .2, coin: .28, copy: .25 }, sway: { never: .05, coin: .14, copy: .08 }, pole: { never: .95, coin: .8, copy: .8 }, want: { coin: 9, copy: 6 }, dare: { coin: .16, copy: .1 }, freeze: .17, ape: .3, dawn: 22, lies: 5, bored: { coin: 2.6, copy: 1.5 }, weight: 1, far: 7.5, next: 2.6, along: 1.5 };
const H = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function bot(S, q) {
  const L = S.lad, m = q.mem, dt = P.dt, o = { x: 0, z: 0, hold: false, act: false }, tr = B.late[q.trait] ? q.trait : 'copy', rider = S.seats.find(s => s.s >= 0 && s !== q);
  const go = (x, z) => { const dx = x - q.x, dz = z - q.z, d = H(dx, dz) || 1; if (d > .2) { o.x = dx / d; o.z = dz / d; } return d; }, coin = r => { let c = null, cd = r; for (const k of S.coins) if (k.y < 2 && !k.gone && k.t < 12) { const d = H(k.x - q.x, k.z - q.z); if (d < cd) { cd = d; c = k; } } return c; };
  // ---- what have the others just done? copy keeps the last deed he saw; everybody hears a shout
  for (let i = m.ev ?? S.ev.length; i < S.ev.length; i++) { const e = S.ev[i]; if (e.seat === q.i) continue; if (e.n === 'climb') m.last = e.seat; if (tr === 'copy' && (e.n === 'letgo' || (e.n === 'climb' && S.seats[e.seat].trait === 'me'))) { m.deed = e.n === 'climb' ? 1 : 2; m.deedT = 0; m.of = e.seat; } if (e.n === 'shout') m.heard = 2.5; if (e.n === 'crash') m.deed = 0; } m.ev = S.ev.length; m.deedT = (m.deedT || 0) + dt; m.heard = (m.heard || 0) - dt; if (m.deedT > 2.5) m.deed = 0;
  if (q.st !== 'walk') m.goal = 0; if (q.st !== 'walk' && q.st !== 'climb') { q.wish = 0; return o; }
  if (q.st === 'climb') return up();
  // ---- dawn. The sack is not full, and the fullest pocket goes to jail for it: whoever has that pocket gets a bad conscience, looks at the coin, looks up, and stays. Nobody holds better than he does then
  const late = S.goal && !S.full && !S.over && S.pot < S.goal && S.left < B.dawn, sorry = q.sorry = !!late && q.pocket > 0 && S.seats.every(s => s === q || s.pocket <= q.pocket);
  // ---- a wish, half a second of looking at it, and then he goes. goal 1 = a coin, 2 = up the ladder
  const near = H(q.x - L.x, q.z - L.z) < 1.8, c = coin(m.goal === 1 && m.purse !== q.pocket ? B.next : B.far); let wish = 0;   // one coin, then back, unless the next lies at his feet
  if (L.down <= 0 && !m.goal && near) { m.idle = rider ? 0 : (m.idle || 0) + dt;
    if (tr === 'coin' && c) wish = 1; else if (tr === 'copy' && m.deed === 2 && rider && !(m.heard > 0)) wish = 1; else if (tr === 'copy' && m.deed === 1 && hands(1) && gold()) wish = 2;
    else if (tr !== 'never' && !rider && m.idle > B.bored[tr] + (m.mine ? 1.8 : 0) && hands(1) && gold()) wish = 2; }
  if (wish && wish === m.wish) m.w = (m.w || 0) + dt; else { m.wish = wish; m.w = 0; } if (sorry && wish === 1) { m.w = Math.min(m.w, B.wait * (.45 + .4 * Math.sin(S.t * 2.6))); if (m.w < 0) m.w = 0; } q.wish = wish ? Math.min(1, m.w / B.wait) : 0; { const w = c || S.seats[m.of ?? 0]; q.at = wish === 1 ? { x: w.x, y: w.y, z: w.z } : wish === 2 ? { x: L.x, y: 9, z: 0 } : null; }
  if (wish && m.w >= B.wait) { if (wish === 2) { o.act = true; m.idle = 0; m.deed = 0; m.mine = 1; m.wish = m.w = 0; return o; } m.goal = 1; m.deed = 0; m.gone = 0; m.purse = q.pocket; }
  if (m.goal === 1) { m.gone += dt; const f = tr === 'copy' && !c && m.gone < B.along ? S.seats[m.of ?? 0] : null;   // no coin left for him? then he runs along behind the other one, that is what one does
    if ((!c && !f) || (m.heard > 0 && tr === 'copy')) m.goal = 0; else { go((c || f).x, (c || f).z); return o; } }
  if (L.down > 0) { const k = tr === 'never' ? null : coin(tr === 'coin' ? B.lies : 9); if (k) go(k.x, k.z); else back(); return o; } if (!near) { back(); return o; }
  o.hold = true; if (m.last !== undefined && m.last !== q.i && rider) m.mine = 0;
  if (!rider) { const w = best(3.2); o.x = w ? clamp((w.x - Math.sign(w.x - L.x) * .5 - L.x) * .6, -.7, .7) : 0; if (w && Math.abs(w.x - L.x) < .9) o.x = 0; return o; }
  return hold();

  function back() { const a = q.i * 1.57 + .7; go(L.x + Math.sin(a) * 1.1, Math.max(P.wall + .6, L.z + Math.cos(a) * 1.1)); }
  function hands(n) { let k = 0; for (const s of S.seats) if (s !== q && s.hold) k++; return k >= n; }
  function gold() { return S.windows.some(w => w.gold && Math.abs(w.x - L.x) < 3.4); }
  function best(k, y = 9) { let b = null, bd = 1e9; for (const w of S.windows) if (w.gold) { const d = Math.abs(w.x - L.x) * k + Math.abs(w.y - y) - w.gold; if (d < bd) { bd = d; b = w; } } return b; }
  // ---- holding: run under the lean and bring him to the gold. Eyes, then feet, each a little late, each a little off, as people are
  function hold() {
    const me = S.seats.find(s => s.trait === 'me' && s.hold); let v;
    { const w = best(1.6, rider.y + 1.1), to = rider.took ? L.x + L.l * L.a[0] : w && Math.abs(w.x - L.x) < 6 && rider.s > 2 ? w.x + Math.sign(L.x - w.x) * .5 : L.x; v = solve(L, to, B.pole[tr], P.g, T.run); if (tr === 'copy' && me) v += ((me.px || 0) - v) * B.ape; }
    v += (q.sorry ? .2 : 1) * B.sway[tr] * Math.sin(S.t * (.9 + q.i * .23) + q.i * 2.1); (m.q ??= []).push(v); o.x = clamp(m.q.length > B.late[tr] / dt ? m.q.shift() : 0, -1, 1); return o;
  }
  // ---- up there
  function up() {
    q.wish = 0; if (q.took > 0) return o; const A = H(...L.a), w = S.near(q), need = S.goal ? S.goal - S.pot : 99, want = need > 0 && S.left < B.dawn + 10 ? Math.min(B.want[tr], Math.max(1, need)) : S.left < 7 && q.sack ? 1 : B.want[tr];   // towards dawn: down with what is still missing
    if (A > .32) { o.z = -1; if (L.lost && A > (tr === 'coin' ? 1 : .72)) o.act = (m.tick = !m.tick); return o; }
    if (A > .07 && !L.lost) o.x = clamp(-(L.a[0] * 4 + L.w[0] * 3) * B.weight, -1, 1);   // he feels it going and leans the other way
    if (A > B.freeze) { m.look = 0; return o; }   // it leans: he clings and does not breathe
    if (w && q.sack < want) { if (A > B.dare[tr]) return o; m.look = (m.look || 0) + dt; if (m.look > .45) { o.act = true; m.look = 0; } return o; } m.look = 0;
    const g = q.sack < want ? S.windows.filter(w => w.gold && Math.abs(w.x - L.x) < 4.2).sort((a, b) => (tr === 'coin' ? b.gold - a.gold : Math.abs(a.y - q.y) - Math.abs(b.y - q.y)))[0] : null; if (!g) { o.z = 1; return o; }
    const dy = g.y - 1.1 - q.y; o.z = dy > .4 ? -1 : dy < -.6 ? 1 : 0; if (Math.abs(dy) < 1) o.x = clamp((g.x - q.x) * .5, -.8, .8); return o;
  }
}
