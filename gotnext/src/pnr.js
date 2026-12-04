// ---------- pick & roll reads (0.52) ----------
// The defense picks a coverage by logic when the screen is set, the handler reads it, and the screener pops or rolls by his shot.
//   DROP   the big sits back in the paint (a handler who can't shoot it): pull up, or the screener pops if he can shoot
//   HEDGE  the big jumps out at a shooter for a beat, then recovers: hit the roller behind it, or split it
//   OVER   the man on the ball fights over the top (a shooter, a slow big who can't hedge)
//   SWITCH they trade (similar sizes): hunt the mismatch: a big on the handler gets driven, a small on the screener gets posted
//   TRAP   both on the ball (a dangerous handler, a smart defense): the roller is 4 on 3, the short roll
const PNR_TXT = { drop: 'DROP', hedge: 'HEDGE', over: 'FIGHT OVER', sw: 'SWITCH IT', trap: 'TRAP' };
function pnrShot(p) { const d = dHoop(p); return beyondArc(p.x, p.z) ? nAtt(p, 'three') : d > 2.6 ? nAtt(p, 'mid') : nAtt(p, 'close'); }
function pnrCoverage(h, s, d, sd) {
  if (MT.arcade || !d || !sd || d.user || sd.user) return 'over';
  const L = ((d.aiLvl || 0.5) + (sd.aiLvl || 0.5)) / 2, shot = Math.max(nAtt(h, 'three') * (beyondArc(h.x, h.z) ? 1 : 0.6), nAtt(h, 'mid') * 0.9);
  const hd = Math.abs(d.H - sd.H), bigFeet = nAtt(sd, 'speed') + nAtt(sd, 'perd') * 0.5, star = (nAtt(h, 'handle') + shot + nAtt(h, 'layup')) / 3;
  if (star > 0.72 && L > 0.6 && MT.clock > 4) return 'trap';
  if (hd < 0.07 && nAtt(sd, 'perd') > 0.35) return 'sw';
  if (shot < 0.42) return 'drop';
  if (bigFeet > 0.7) return 'hedge';
  return 'over';
}
// the screen is planted: the defense makes its call
function pnrSet(s, h) {
  const d = MT.P.find(o => o.team !== s.team && o.man === h) || nearestOpp(h)[0], sd = MT.P.find(o => o.team !== s.team && o.man === s) || null;
  if (!d) return null;
  const k = pnrCoverage(h, s, d, sd); MT.pnr = { h, s, d, sd, k, at: MT.time };
  if ((h.user || s.user || d.user || (sd && sd.user)) && sd) floatTxt(sd, PNR_TXT[k], '#7de3ff');
  if (k === 'sw' && sd && !d.user && !sd.user) swapMen(d, sd);
  return MT.pnr;
}
function pnrNow(h) { const R = MT.pnr; return R && R.h === h && MT.time - R.at < 3.2 && MT.B.holder === h ? R : null; }
// screenHit asks: does this defender fight over or go under?
function pnrFight(o) { const R = MT.pnr; if (!R || R.d !== o || MT.time - R.at > 3) return null; return R.k === 'drop' ? false : R.k === 'over' || R.k === 'hedge' || R.k === 'trap' ? true : null; }
// where the screener's man goes (null: play as usual)
function pnrDef(p, m, h) {
  const R = MT.pnr; if (!R || MT.time - R.at > 3.2 || MT.B.holder !== R.h || h !== R.h) return null;
  if (p !== R.sd || m !== R.s) return null;
  const t = MT.time - R.at, hd = dHoop(h) || 1, ux = -h.x / hd, uz = -h.z / hd;
  if (R.k === 'drop') { const r = clamp(hd - 2.0, 1.4, 3.2); return [-ux * r, -uz * r]; }      /* the drop: in the paint, between him and the rim */
  if (R.k === 'hedge' && t < 0.9) { p.handsUp = true; return [h.x + ux * 0.9 - uz * 0.5, h.z + uz * 0.9 + ux * 0.5]; }      /* show hard, out on the ball */
  if (R.k === 'trap' && t < 2.2) { p.handsUp = true; return [h.x + ux * 0.7 + uz * 0.6, h.z + uz * 0.7 - ux * 0.6]; }      /* two on the ball */
  return null;
}
// ---------- the screener: pop or roll ----------
// a man who can shoot it pops against a drop (they left him) or a hedge he can't get behind; otherwise he rolls
function pnrPop(s) {
  const R = MT.pnr; if (MT.arcade || !R || R.s !== s) return false;
  const sh = nAtt(s, 'three'); if (sh < 0.45) return false;
  return R.k === 'drop' || (R.k === 'over' && sh > 0.6) || (R.k === 'sw' && s.H <= (R.d && R.d.H || 2) + 0.03);
}
function pnrPopSpot(s) { const l = Math.hypot(s.x, s.z) || 1, r = 7.1; return [s.x / l * r, Math.max(1.2, s.z / l * r)]; }
// ---------- the handler's read ----------
// the AI handler: called while the screen is up and just after
function pnrAI(p, a, d, L) {
  const R = pnrNow(p); if (!R || MT.arcade || p.st !== 'free') return false;
  const t = MT.time - R.at; if (a.pnrDone === R.at) return false;
  const s = R.s, sd = R.sd, ds = sd ? dist(sd, s) : 9, dd = R.d ? dist(R.d, p) : 9;
  // the roller behind a hedge or a trap: the pocket pass
  if ((R.k === 'hedge' || R.k === 'trap') && t > 0.35 && s.st === 'free' && ds > 1.6 && passLane(p, s) && Math.random() < 0.5 + L * 0.45) { a.pnrDone = R.at; floatTxt(p, R.k === 'trap' ? 'OUT OF THE TRAP' : 'BEHIND THE HEDGE', '#f2c14e'); doPass(p, s); return true; }
  // the drop: the pull-up in the space it gives (or hit the popper)
  if (R.k === 'drop' && t > 0.3) {
    if (MT.time - ((s.ai && s.ai.popAt) || -9) < 2.5 && ds > 2 && passLane(p, s) && Math.random() < 0.6) { a.pnrDone = R.at; floatTxt(s, 'POPPED', '#f2c14e'); doPass(p, s); return true; }
    if (sd && dist(sd, p) > 1.8 && dd > 1.2 && dHoop(p) < 7 && pnrShot(p) > 0.35) { a.pnrDone = R.at; floatTxt(p, 'PULL UP vs DROP', '#f2c14e'); startShot(p, 'ai'); return true; }
  }
  // the switch: hunt the mismatch
  if (R.k === 'sw' && t > 0.2) {
    const big = MT.P.find(o => o.team !== p.team && o.man === p);
    if (big && big.H - p.H > 0.06 && nAtt(p, 'speed') - nAtt(big, 'speed') > 0.1) { a.pnrDone = R.at; a.mode = 'drive'; aiGo(p, 0, 0.6, true); floatTxt(p, 'BIG ON AN ISLAND', '#f2c14e'); return true; }
    const sm = MT.P.find(o => o.team !== p.team && o.man === s);
    if (sm && s.H - sm.H > 0.06 && dHoop(s) < 5 && passLane(p, s) && Math.random() < 0.6) { a.pnrDone = R.at; s.ai.postT = 2.4; s.ai.kickSeen = false; floatTxt(s, 'SMALL ON ME', '#f2c14e'); doPass(p, s); return true; }
  }
  return false;
}
// the reject: his man jumps the screen early, so go away from it (before it is set)
function pnrReject(p, s) {
  const sc = s.ai && s.ai.scr; if (!sc || sc.h !== p || sc.ph !== 0 || !sc.side || MT.arcade) return false;
  const d = MT.P.find(o => o.team !== p.team && o.man === p); if (!d || dist(d, p) > 2) return false;
  const lat = (d.x - p.x) * sc.lx + (d.z - p.z) * sc.lz;      /* how far over to the screen side he already is */
  if (lat * sc.side < 0.45) return false;
  s.ai.scr = null; s.screen = false; d.slowT = Math.max(d.slowT || 0, 0.3); floatTxt(p, 'REJECTED IT', '#3dffa0'); addBrav(p, 0.04);
  return { x: p.x - sc.lx * sc.side * 2.5 - p.x / (dHoop(p) || 1) * 1.5, z: p.z - sc.lz * sc.side * 2.5 - p.z / (dHoop(p) || 1) * 1.5 };
}
// the split: the handler goes between the hedge and his man
function pnrSplit(p) {
  const R = pnrNow(p); if (!R || (R.k !== 'hedge' && R.k !== 'trap') || !R.sd || !R.d || R.split) return;
  const a = R.d, b = R.sd, ab = dist(a, b); if (ab < 0.9 || ab > 2.4 || Math.hypot(p.vx, p.vz) < 2.5) return;
  const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; if (Math.hypot(p.x - mx, p.z - mz) > 0.5) return;
  R.split = true; const ch = clamp(0.35 + (att(p, 'handle') - (att(a, 'steal') + att(b, 'steal')) / 2) * 0.01 + (ab - 1.2) * 0.3, 0.1, 0.85);
  if (Math.random() < ch) { a.slowT = Math.max(a.slowT || 0, 0.4); b.slowT = Math.max(b.slowT || 0, 0.4); floatTxt(p, 'SPLIT IT', '#3dffa0'); addBrav(p, 0.06); }
  else { const o = Math.random() < 0.5 ? a : b; if (o.st === 'free' && !o.user) startSteal(o); }
}
// the user handler: going away from a screen his man has jumped is a reject too; through a hedge, a split
function pnrUser(p) {
  if (!p.user || MT.arcade) return; pnrSplit(p);
  const s = MT.P.find(q => q.team === p.team && q !== p && q.ai && q.ai.scr && q.ai.scr.h === p && q.ai.scr.ph === 0 && q.ai.scr.side); if (!s) return;
  const sc = s.ai.scr, sp = Math.hypot(p.vx, p.vz); if (sp < 2.4 || (p.vx * sc.lx + p.vz * sc.lz) * sc.side > -sp * 0.5) return;
  pnrReject(p, s);
}
