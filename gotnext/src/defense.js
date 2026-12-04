// GOT NEXT — 0.48: defensive stances by logic. The on-ball defender reads who he has and the moment, not just how far away
// he is: a shooter gets PRESSURE (up on him, a hand in his face), so does a loose handler (make him put it on the floor and take it)
// and anyone with the clock dying; a man who can't shoot, or a quicker man who can't really shoot, gets a SAG (a step off, take
// away the drive, give up the jumper); a picked-up dribble is DEAD: he swarms it, hands up, and the others deny every pass.
// On top of the stance he FORCES: on the wing to the sideline, in the middle to the weak hand. How much a defender plays it
// grows with his level and IQ; a bad one just stands where he stands. Not in arcade (RUCKUS).
'use strict';
const STANCE_TXT = { press: 'UP ON YOU', sag: 'GIVING YOU ROOM', dead: 'DEAD! DEAD!' }, FORCE_TXT = { side: 'FORCING YOU SIDELINE', weak: 'FORCING YOUR WEAK HAND' };
function defRead(p) { if (p.user) return 0; const L = p.aiLvl === undefined ? 0.5 : p.aiLvl; return clamp((L - 0.38) * 1.7 + (att(p, 'iq') - 60) / 100, 0, 1); }      /* SIDE COURT (0.42) hardly reads it, MAIN COURT half, KINGS all of it */
function defStance(p, m) {
  const M_ = MT; if (!m || M_.arcade || M_.practice) return null;
  const d = dHoop(m), arc = beyondArc(m.x, m.z), shot = att(m, 'three') + Math.min(3, m.hot || 0) * 4 + (m.fire ? 15 : 0), quick = att(m, 'speed') - att(p, 'speed');
  let k = 'contain';
  if (m.live === 'dead') k = 'dead';
  else if ((arc || d > 6.2) && shot >= 72) k = 'press';
  else if (M_.clock > 0 && M_.clock < 4) k = 'press';
  else if (att(m, 'handle') <= 48 && d > 4) k = 'press';
  else if ((arc && shot <= 52) || (quick >= 10 && shot < 68 && d > 3.5)) k = 'sag';
  if (typeof vipStance === 'function' && !(M_.clock > 0 && M_.clock < 4)) k = vipStance(p, m, k, arc || d > 6.2);      /* (0.60) the scouting report: vip2.js */
  // the force: which way you send him (+ = to his left as he faces the rim)
  let fk = '', fs = 0;
  if (k !== 'dead' && d > 3.2) {
    if (Math.abs(m.x) > 2.8) { fk = 'side'; const ml = Math.hypot(m.x, m.z) || 1, lx = -m.z / ml; fs = Math.sign(m.x) === Math.sign(lx) ? 1 : -1; }      /* to his sideline side: the defender shades the middle */
    else { fk = 'weak'; const lefty = m.rig && m.rig.prof && m.rig.prof.hand === 'L'; fs = lefty ? -1 : 1; }      /* to the weak hand: shade the strong one */
  }
  return { k, fk, fs };
}
// used by the AI defence (ball.js): adjust the gap and the spot, and say so to a user once in a while
function defApply(p, m, st, gap, tx, tz) {
  const r = defRead(p), a = p.ai; if (!st || r <= 0) return [gap, tx, tz];
  const g0 = gap;
  if (st.k === 'press') gap = lerp(gap, Math.min(gap, 0.78), r);
  else if (st.k === 'sag') gap = lerp(gap, Math.min(2.3, gap + 0.65), r);
  else if (st.k === 'dead') gap = lerp(gap, 0.55, Math.max(r, 0.5));
  const md = Math.hypot(m.x, m.z) || 1; if (gap !== g0) { tx += (-m.x / md) * (gap - g0); tz += (-m.z / md) * (gap - g0); }      /* more gap: further toward the rim */
  if (st.fk && !m.vipSide) { const w = 0.3 * r, lx = -m.z / md, lz = m.x / md; tx -= lx * st.fs * w; tz -= lz * st.fs * w; }      /* stand on the side you're taking away */
  if (m.user && M_ok()) { const key = st.k + st.fk; if (a.stK !== key) { a.stK = key; const txt = STANCE_TXT[st.k] || (r > 0.5 && FORCE_TXT[st.fk]); if (txt && MT.time - (a.stSaid || -9) > 5 && dist(p, m) < 3) { a.stSaid = MT.time; floatTxt(p, txt, st.k === 'dead' ? '#ff8a1f' : '#8d8d99'); } } }
  return [gap, tx, tz];
}
function M_ok() { return MT && MT.phase === 'live' && !MT.drill; }
// how a stance changes the rest: a pressing man reaches more, a sagging one hardly ever
function defStealMul(p) { const s = p.stance; if (!s) return 1; const m = s.k === 'press' ? 1.35 : s.k === 'sag' ? 0.45 : s.k === 'dead' ? 1.5 : 1; return 1 + (m - 1) * defRead(p); }
