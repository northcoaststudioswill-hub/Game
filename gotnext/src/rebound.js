// GOT NEXT — 0.49: rebounding depth. Rebounders READ THE MISS off the shooter's hand while the shot is up (short comes back
// out, long goes over to the far side, longer off longer shots), and a smart guard hangs back for the long one on a three.
// At the ball: a well-timed jump (high when he gets it) beats a mistimed one; a stronger man right on him can RIP the board
// away; an offensive man in the air in traffic who can't hold it KEEPS IT ALIVE (taps it up to himself). Not in arcade.
'use strict';
// where a miss is going: a good rebounder reads it off the shooter's hand. Short (front rim) comes back out toward the shooter,
// long (back iron) goes over to the far side, low; one that is about right but missed spreads out in front of the rim.
// The spots are fitted to where real misses from the wing come down (tests/reb49.mjs: 90 misses by kind).
function rebZones() { const B = MT.B, sl = Math.hypot(B.sx || 0, B.sz || 1) || 1, ux = (B.sx || 0) / sl, uz = (B.sz || 1) / sl, R = clamp(1.0 + (sl - 2) * 0.32, 1.1, 3.6);
  return { sl, short: [ux * R * 1.25, Math.max(0.6, uz * R * 1.2)], long: [-ux * R * 0.72, Math.max(0.3, uz * R * 0.42)], mid: [ux * R * 0.05, 0.6 + R * 0.85] }; }
function rebRead(p) { if (MT.arcade) return 0; return clamp(nAtt(p, 'reb') * 0.6 + nAtt(p, 'iq') * 0.3 + (p.aiLvl === undefined ? 0.5 : p.aiLvl) * 0.4 - 0.2, 0, 1); }
function rebSpot(p, naive) {
  const k = rebRead(p), B = MT.B; if (k <= 0) return naive; const Z = rebZones(), e = B.err || 0, s = e < -0.1 ? Z.short : e > 0.1 ? Z.long : Z.mid;
  return [lerp(naive[0], s[0], k), lerp(naive[1], s[1], k)];
}
// on a three by his side: the best-reading man not chasing it sits at the long-rebound spot (the top of the key side)
function rebLongMan(p) { const B = MT.B; if (MT.arcade || B.kind !== 'three' || !B.shooter || B.shooter.team !== p.team || B.shooter === p || rebRead(p) < 0.45) return null; const sl = Math.hypot(B.sx, B.sz) || 1; return [B.sx / sl * 4.6, Math.max(2.5, B.sz / sl * 4.6)]; }
// a board in traffic: a stronger man right on him rips it away
function rebRip(best) {
  const M_ = MT; if (M_.arcade || M_.practice || M_.drill) return null; let rv = null, rd = 0.8;
  for (const o of M_.P) { if (o.team === best.team || (o.st !== 'free' && o.st !== 'jump')) continue; const d = dist(o, best); if (d < rd) { rd = d; rv = o; } }
  if (!rv) return null; const r = (cMass(rv) + nAtt(rv, 'reb') * 0.5) / (cMass(best) + nAtt(best, 'reb') * 0.5 + nAtt(best, 'handle') * 0.15);
  if (Math.random() > clamp((r - 0.92) * 0.7, 0, 0.3)) return null;
  floatTxt(rv, 'RIPPED IT AWAY', '#7de3ff'); floatTxt(best, 'OFF YOUR HANDS', '#ff8a1f'); sfxM('bump'); if (typeof cWin === 'function') cWin(rv, best, 'boardrip', true); return rv;
}
// up in traffic on the offensive glass, can't hold it: tap it up to himself
function rebAlive(best) {
  const M_ = MT, B = M_.B; if (M_.arcade || !B.shooter || best.team !== B.shooter.team || dHoop(best) > 2.4 || Math.random() > 0.25 + nAtt(best, 'reb') * 0.3) return false;
  const l = dHoop(best) || 1; B.vel.set(-best.x / l * 0.7, 3.3, -best.z / l * 0.7); B.t = 0; B.tipped = true; floatTxt(best, 'KEPT IT ALIVE', '#fff'); sfxM('bounce'); best.stats.alive = (best.stats.alive || 0) + 1; return true;
}
// how well timed his jump is when he gets there: high in it beats on the way up or down
function rebJump(p) { return p.st === 'jump' ? 0.12 + 0.3 * clamp(p.y / 0.55, 0, 1) : 0; }
