/** "Story": the fight plays itself, briefly and well, and only asks at the end. Works the same controls a player has. */
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export class Auto {
  constructor(F) { this.F = F; this.t = 0; }
  drive(H) {
    const F = this.F, I = F.ilse, T = F.target; H.strike = H.guard = false; H.m = 0; H.run = false; if (!T?.live || I.s === 'draw') return;
    const to = Math.atan2(T.pos.x - I.pos.x, T.pos.z - I.pos.z), d = F.reach(T), by = F.foes.find((f) => f.live && f.s === 'attack' && f.t < f.tEnd && f.t > f.tHit - 0.16);
    if (by && ['move', 'strike'].includes(I.s) && this.did !== by.a) { this.did = by.a; if (by.a.parry) H.q.parry = 0.1; else { H.m = 1; H.yaw = to + 1.5; H.q.dodge = 0.1; } return; } if (!by) this.did = null;
    if (T.kind === 'patient' && T.s === 'stance' && T.seen) T.brittle = 2; // it has seen enough of these
    if (F.foes.filter((f) => f.kind === 'file' && f.live).length > 1) { H.strike = I.s !== 'charge' || I.full < 0.7 || F.reach(T) > 1.9; H.q.strike = H.strike ? 0.1 : 0; return; }
    if (d > 1.6) { H.m = 1; H.yaw = to; H.run = d > 3.5; } else if (T.opened || T.s !== 'attack') { H.q.strike = 0.1; } H.yaw = Math.abs(wrap(H.yaw - to)) < 2 ? H.yaw : to;
  }
}
