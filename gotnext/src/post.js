// ---------- the post game (0.51) ----------
// The move is only as good as the read: a man leaning on your back gets spun off, a man giving you room gets the turnaround,
// a shorter man gets the hook over the top. Help comes by logic (a dominant post, a help man whose own man can't hurt him),
// and a good post man kicks it out of the double. Facing up from the block, a slower man gets beat off the dribble.
// the man on your back (toward the rim from you), and what he is giving you
function postRead(p) {
  const d = dHoop(p) || 1, hx = -p.x / d, hz = -p.z / d; let o = null, od = 1.6;
  for (const q of MT.P) { if (q.team === p.team || q.st === 'stagger') continue; const rx = q.x - p.x, rz = q.z - p.z, rl = Math.hypot(rx, rz); if (rl < od && (rx * hx + rz * hz) > rl * 0.3) { od = rl; o = q; } }
  if (!o) return { k: 'open', o: null, od: 9 };
  const hd = p.H - o.H;
  if (od > 1.05) return { k: 'off', o, od, hd };      /* sitting off you: room to turn and shoot */
  const leaning = MT.time - (p.postAt || -9) < 0.6 && nAtt(o, 'str') >= nAtt(p, 'str') - 0.05;      /* you backed into him and he held: all his weight is on you */
  if (leaning) return { k: 'lean', o, od, hd };
  if (hd > 0.07) return { k: 'short', o, od, hd };      /* you are over him */
  return { k: 'tight', o, od, hd };
}
const POST_TXT = { 'drop:lean': 'HE WAS LEANING', 'turn:off': 'ALL THE ROOM', 'hook:short': 'OVER THE TOP', 'hook:tall': 'INTO HIS LENGTH', 'drop:off': 'HE WAS WAITING' };
// the move against the read: a contest multiplier, kept on him for the shot or finish that follows
function postMark(p, mv) {
  if (MT.arcade) return 1; const r = postRead(p); let m = 1, key = '';
  if (mv === 'drop') { if (r.k === 'lean') { m = 0.55; key = 'drop:lean'; if (r.o) { r.o.slowT = Math.max(r.o.slowT || 0, 0.35); } } else if (r.k === 'off') { m = 1.2; key = 'drop:off'; } }
  else if (mv === 'hook') { if (r.k === 'short' || (r.hd || 0) > 0.07) { m = 0.65; key = 'hook:short'; } else if ((r.hd || 0) < -0.07) { m = 1.25; key = 'hook:tall'; } }
  else if (mv === 'turn') { if (r.k === 'off' || r.k === 'open') { m = 0.65; key = 'turn:off'; } else if (r.k === 'tight') m = 1.1; }
  p.postC = { m, at: MT.time, mv, k: r.k };
  if (key && (p.user || Math.random() < 0.4)) floatTxt(p, POST_TXT[key], m < 1 ? '#7de3ff' : '#ff8a1f');
  return m;
}
function postC(p) { return p.postC && MT.time - p.postC.at < 1.6 ? p.postC.m : 1; }
// how much a post man scares the defense: his inside game against the man on him
function postThreat(h) { const r = postRead(h), o = r.o; return (nAtt(h, 'close') + nAtt(h, 'str')) / 2 - (o ? (nAtt(o, 'intd') + nAtt(o, 'str')) / 2 : 0) + clamp((3.6 - dHoop(h)) * 0.08, 0, 0.15); }
// should this defender leave his man to double the post? Only on a real threat, only if his own man can't punish it
function postDouble(p, h, m) {
  if (MT.arcade || !h || !h.post || h.team === p.team || m === h) return false;
  if (dHoop(h) > 4.2 || dist(p, h) > 6.5 || postThreat(h) < 0.1) return false;
  const shooter = beyondArc(m.x, m.z) ? nAtt(m, 'three') : nAtt(m, 'mid') * 0.8;
  if (shooter > 0.55 && defRead(p) > 0.2) return false;      /* his man can shoot it: stay home */
  return defRead(p) > 0.15 || (p.aiLvl || 0.5) > 0.45;
}
// the double: come from his blind side (between the post man and your own man), hands up
function postDoubleSpot(p, h, m) {
  const dx = m.x - h.x, dz = m.z - h.z, dl = Math.hypot(dx, dz) || 1, hd = dHoop(h) || 1;
  if (!p.ai.dbl || MT.time - p.ai.dbl > 4) { p.ai.dbl = MT.time; floatTxt(p, 'DOUBLE TEAM', '#ff8a1f'); }
  p.handsUp = true; return [h.x + dx / dl * 0.85 - h.x / hd * 0.3, h.z + dz / dl * 0.85 - h.z / hd * 0.3];
}
// the double came: who it left open
function postKickTarget(p) {
  const near = MT.P.filter(q => q.team !== p.team && q.st !== 'stagger' && dist(q, p) < 1.9);
  if (near.length < 2) return null;
  let best = null, bo = 1.8; for (const q of MT.P) { if (q.team !== p.team || q === p || q.st !== 'free') continue; const od = nearestOpp(q)[1]; if (od > bo && passLane(p, q)) { bo = od; best = q; } }
  return best;
}
// ---------- the face-up ----------
function postFaceUp(p) {
  const [o, od] = nearestOpp(p); p.faceUp = { at: MT.time, o: od < 2 ? o : null }; p.face = Math.atan2(-p.x, -p.z); p.vx = p.vz = 0;
  if (o && od < 2 && !o.user && od > 1.15) floatTxt(p, 'FACED UP: ROOM', '#7de3ff');
}
// facing up a slower man, the first step off the dribble beats him
function postStep(p) {
  const f = p.faceUp; if (!f || MT.time - f.at > 1.1) { p.faceUp = null; return; }
  const o = f.o; if (!o || o.user) return; const sp = Math.hypot(p.vx, p.vz); if (sp < 2.6) return;
  p.faceUp = null; const edge = (nAtt(p, 'speed') + nAtt(p, 'handle') + nAtt(p, 'accel')) / 3 - (nAtt(o, 'speed') + nAtt(o, 'perd')) / 2;
  if (edge > 0.08 || Math.random() < clamp(0.25 + edge * 2, 0.05, 0.6)) { o.slowT = Math.max(o.slowT || 0, 0.45); floatTxt(p, 'FACE UP, GONE', '#3dffa0'); addBrav(p, 0.04); }
}
// ---------- the AI post man ----------
// at the end of the back-down, the move the read calls for
function postAIMove(p, d2) {
  const r = postRead(p), ox = r.o ? r.o.x - p.x : 0, side = ox > 0 ? -1 : 1;
  if (r.k === 'off' && nAtt(p, 'mid') > 0.3) { postMark(p, 'turn'); p.face = Math.atan2(-p.x, -p.z); startShot(p, 'ai', false, { jumper: true }); return; }
  if (d2 < 3.6 && r.k !== 'short') { postMark(p, 'drop'); dropStep(p, side); return; }
  postMark(p, 'hook'); p.face = Math.atan2(-p.x, -p.z); startShot(p, 'ai', true);
}
