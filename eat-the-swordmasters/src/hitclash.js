// Two heavy blows meeting. It is the only thing in hit*.js that is a rule, and it is worth nothing (test/hit.mjs, 'duels').
//
// When your heavy cut arrives in somebody in the tenth of a second before their gold one arrives in you, the blades catch, and everything
// else holds still for a moment. A ring closes on the place. One press of cut or guard as it closes, and the two blows undo each other:
// theirs does not land, and neither does yours. Too soon, too late or not at all, and it is exactly as if this file were not here: both
// land, as they always did. Only the first press counts, so pressing over and over is the same as pressing too soon.
//
// Only where sim.hitduels is set (main.js does, when unfold.js says so; the ring and its trials never do), and it is written down with the
// rest of how a fight began (SIDE in replay.js), so a fight from before this plays back as it was.
import { Exact as Math } from './exact.js';
export const DUEL = {
  T: 0.62, // how long it holds, and
  at: 0.44, // when the ring closes
  win: 0.065, // as much as this too soon or too late
  near: 0.1, // how soon theirs would have landed
};
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// is this one? c: your cut, e: whoever it has just reached
export function catches(S, e, c) {
  const p = S.p,
    A = e.atk;
  if (!S.hitduels || S.hitduel || p.did.hitduel || S.bare || !c.heavy || c.vault || c.late || c.call || c.multi) return false;
  if (!A || !A.shape || A.res || A.s.red || A.s.echo || A.s.feint || e.y > 0.3) return false;
  if (!(e.master || e.d.heavy || e.elite || A.s.dmg * e.dmgK >= 14)) return false;
  if (p.t > c.pre + c.act - 0.04) return false; // there would be no time left to land it in, afterwards
  if (!(e.st === 'glint' && S.glint - e.t <= DUEL.near)) return false;
  const a = Math.atan2(p.x - e.x, p.z - e.z);
  if (Math.abs(wrap(a - e.a)) > 1.2 || !S.inShape(A.shape, p.x, p.z, p.r)) return false;
  p.did.hitduel = 1;
  S.hitduel = { e, t: 0, how: null };
  S.emit('hitlock', { e, a: a + Math.PI, x: (p.x + e.x) / 2, z: (p.z + e.z) / 2 });
  return true;
}
// instead of a step, while it lasts. Nobody else moves
export function hold(S, inp, dt) {
  const D = S.hitduel,
    p = S.p,
    e = D.e;
  D.t += dt;
  // whatever is pressed now is about this, and does not wait for afterwards
  p.buf = null;
  if (!D.how && (inp.atk || inp.guardP))
    D.how =
      Math.abs(D.t - DUEL.at) <= DUEL.win * (S.assist || 1) * (S.diff.parry || 1) + 1e-6
        ? 'won'
        : D.t < DUEL.at
          ? 'soon'
          : 'late';
  if (D.how !== 'won' && D.t < DUEL.T) return;
  S.hitduel = null;
  if (D.how === 'won') {
    // neither
    p.hits.add(e);
    if (e.atk) e.atk.hitoff = 1;
    p.vx = p.vz = 0;
  }
  S.stop = Math.max(S.stop, 0.05);
  S.emit('hitdone', { e, how: D.how, won: D.how === 'won' ? 1 : 0, a: Math.atan2(e.x - p.x, e.z - p.z) });
}
