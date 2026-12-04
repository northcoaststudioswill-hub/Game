// ---------- footwork & fakes (0.50) ----------
// Who bites on a fake is a read, not a coin: the defender's discipline, how much he respects your shot from there, how hard
// he is running at you, how close he is, and how many times you have shown it already. Off the fake: the jab, the pivot and
// the step-through.
const FOOT = { jabT: 0.14, pivotR: 0.45, pivotV: 1.2 };
function fakeRating(p) { const d = dHoop(p); return beyondArc(p.x, p.z) ? 'three' : d > 2.6 ? 'mid' : 'close'; }
// the chance he leaves his feet. Also says why not, so the game can show it
function fakeBite(p, o, od, was) {
  if (!o || o.user) return { ch: 0 };
  if (od > 2.3) return { ch: 0, why: 'far' };
  const r = nAtt(p, fakeRating(p)), resp = clamp(0.3 + r * 1.3, 0.25, 1.25);      /* nobody jumps at a fake from a man who can't shoot it */
  const run = ((o.vx || 0) * (p.x - o.x) + (o.vz || 0) * (p.z - o.z)) / (od || 1);
  const disc = 0.3 + (1 - (o.aiLvl || 0.5)) * 0.3 - nAtt(o, 'perd') * 0.22 - (att(o, 'iq') - 60) * 0.004;
  let ch = disc + nAtt(p, 'iq') * 0.15 + (run > 1.6 ? clamp((run - 1.6) * 0.14, 0, 0.3) : 0);      /* flying at you, he can't stop */
  ch *= resp * clamp((2.3 - od) / 0.7, 0, 1);
  ch *= Math.pow(0.55, p.fakeN || 0);      /* the second one in a row, he has seen it */
  if (o.ai && o.ai.bitAt && MT.time - o.ai.bitAt < 6) ch *= 0.4;
  ch *= was === 'hold' ? 1.1 : was === 'dead' ? 0.8 : 1;      /* triple threat sells it; a dead ball, he knows you can't go */
  if (MT.clock < 3) ch += 0.15;
  return { ch: clamp(ch, 0.02, 0.8), run, r, why: r < 0.22 ? 'nonshooter' : (p.fakeN || 0) >= 2 ? 'seen' : '' };
}
function fakeResolve(p, was) {
  p.fakeN = (MT.time - (p.fakeLast || -9) < 5 ? (p.fakeN || 0) + 1 : 0); p.fakeLast = MT.time; p.fakeWas = was;
  let o = null, od = 2.4; for (const q of MT.P) { if (q.team === p.team || q.st !== 'free') continue; const d = dist(q, p); if (d < od) { od = d; o = q; } }
  if (o && o.user && typeof vipFakeSeen === 'function') vipFakeSeen(o, p); if (!o || o.user) return null;
  const b = fakeBite(p, o, od, was);
  if (Math.random() < b.ch) {
    o.ai.bitAt = MT.time; o.ai.bitBy = p; startJump(o); o.ai.react = 0.9;
    floatTxt(o, b.run > 2.2 ? 'FLEW BY' : 'BIT ON IT', '#f2c14e'); addBrav(p, 0.06);
    if (b.run > 2.2 && o.lunge) { o.lunge[0] *= 1.35; o.lunge[1] *= 1.35; }      /* the closeout carries him past */
    return o;
  }
  if (p.user && od < 1.8 && b.why && b.why !== 'far') floatTxt(o, b.why === 'nonshooter' ? 'NOT BUYING IT' : 'SEEN IT', '#7de3ff');
  return null;
}
// a defender who bit on p's fake, still recovering
function fakeVictim(p, win) { for (const o of MT.P) if (o.team !== p.team && o.ai && o.ai.bitBy === p && MT.time - (o.ai.bitAt || -9) < (win || 1.0) && dist(o, p) < 2.6) return o; return null; }
// he left his feet, you went by him: no recovering from that
function fakeBurn(p) {
  const o = fakeVictim(p, 1.1); if (!o || o.ai.burnt === o.ai.bitAt) return;
  o.ai.burnt = o.ai.bitAt; o.slowT = Math.max(o.slowT || 0, 0.75); floatTxt(p, 'UP FAKE, GONE', '#3dffa0'); addBrav(p, 0.05);
}
// ---------- the jab step (triple threat) ----------
// a quick stab of the stick from triple threat is a jab, not a dribble. A man who fears your first step gives ground
function footHold(p, dt, push) {
  if (!p.user) return push > 0.25 || p.st === 'move';
  if (p.st === 'move' || p.in.sprint && push > 0.25) { p.jabT = 0; fakeBurn(p); return true; }
  if (push > 0.25) { p.jabT = (p.jabT || 0) + dt; p.jabDx = p.in.dx; p.jabDz = p.in.dz; if (p.jabT > FOOT.jabT) { p.jabT = 0; fakeBurn(p); return true; } return false; }
  if (p.jabT > 0) { const t = p.jabT; p.jabT = 0; if (t > 0.02 && p.st === 'free') doJab(p, p.jabDx, p.jabDz); }
  return false;
}
function jabGive(p, o) {
  // the threat of the drive: his first step against the defender's feet
  const thr = (nAtt(p, 'handle') + nAtt(p, 'speed') + nAtt(p, 'accel')) / 3 - (nAtt(o, 'speed') + nAtt(o, 'perd')) / 2 * 0.8;
  return clamp(0.45 + thr * 1.2 + (1 - (o.aiLvl || 0.5)) * 0.15, 0.05, 0.9) * Math.pow(0.6, p.jabN || 0);
}
function doJab(p, dx, dz) {
  const fx = Math.sin(p.face), fz = Math.cos(p.face), l = Math.hypot(dx, dz) || 1;
  p.jabF = { at: MT.time, s: Math.sign((dx * -fz + dz * fx) / l) || 1 }; sfxM('step');
  p.jabN = MT.time - (p.jabLast || -9) < 4 ? (p.jabN || 0) + 1 : 0; p.jabLast = MT.time;
  const [o, od] = nearestOpp(p); if (!o || od > 2.2 || o.st !== 'free') return;
  if (o.user) { o.jabSeen = MT.time; return; }
  if (Math.random() < jabGive(p, o)) {
    const ax = o.x - p.x, az = o.z - p.z, al = Math.hypot(ax, az) || 1; o.vx += ax / al * 1.5; o.vz += az / al * 1.5;
    o.jabGive = { t: MT.time + 1.0, g: 0.4 }; floatTxt(o, 'GAVE GROUND', '#f2c14e'); addBrav(p, 0.03);
  } else if (p.jabN >= 1) floatTxt(o, 'NOT BUYING IT', '#7de3ff');
}
// on-ball gap: a man who just gave ground stays off you for a second
function jabGap(o, gap) { return o.jabGive && MT.time < o.jabGive.t ? gap + o.jabGive.g : gap; }
// ---------- the pivot and the step-through (dead ball) ----------
// picked up, the pivot foot stays down but the other one can step: a little room to work, around where you stopped
function footDead(p, dt) {
  if (!p.pivotAt) p.pivotAt = { x: p.x, z: p.z };
  const push = Math.hypot(p.in.dx, p.in.dz);
  // the step-through: he bit on the fake and is still up, step past him toward the rim
  if (push > 0.6 && p.fakeAt !== undefined && MT.time - p.fakeAt < 1.1 && p.st === 'free') {
    const o = fakeVictim(p, 1.2), d = dHoop(p) || 1, tw = (p.in.dx * -p.x + p.in.dz * -p.z) / (push * d);
    if (o && (o.y > 0.05 || o.st === 'jump') && dist(o, p) < 1.9 && tw > 0.4 && d < 7) {
      p.vx = p.in.dx / push * 1.5; p.vz = p.in.dz / push * 1.5;
      if (startHop(p, d < 4.5 ? 'finish' : 'shot', 'btn')) { floatTxt(p, 'STEP THROUGH', '#3dffa0'); o.ai.burnt = o.ai.bitAt; o.slowT = Math.max(o.slowT || 0, 0.5); return; }
    }
  }
  if (!p.user || push < 0.3) return;
  const v = FOOT.pivotV * Math.min(1, push); let nx = p.x + p.in.dx / push * v * dt, nz = p.z + p.in.dz / push * v * dt;
  const ox = nx - p.pivotAt.x, oz = nz - p.pivotAt.z, ol = Math.hypot(ox, oz);
  if (ol > FOOT.pivotR) { nx = p.pivotAt.x + ox / ol * FOOT.pivotR; nz = p.pivotAt.z + oz / ol * FOOT.pivotR; }
  p.vx = (nx - p.x) / dt; p.vz = (nz - p.z) / dt;
}
// ---------- the AI ----------
// a shooter pumps a man flying at him; then goes by the one who bit
function footAI(p, a, d, o, od, open, L) {
  const v = fakeVictim(p, 0.9);
  if (v && p.live !== 'dead' && a.mode !== 'drive' && d > 2.4) { a.mode = 'drive'; fakeBurn(p); aiGo(p, 0, 0.6, true); a.tick = 0.4; return true; }
  if (!o || open || d > 7.6 || MT.arcade) return false;
  const run = ((o.vx || 0) * (p.x - o.x) + (o.vz || 0) * (p.z - o.z)) / (od || 1), r = nAtt(p, fakeRating(p));
  if (run > 1.8 && od < 2.3 && od > 0.8 && r > 0.4 && Math.random() < (0.25 + L * 0.35) * (typeof vipFakeMul === 'function' ? vipFakeMul(o) : 1) * (MT.time - (p.fakeLast || -9) < 4 ? 0.2 : 1)) { startFake(p); a.tick = 0.3; return true; }
  if (Math.random() < (0.02 + L * 0.02 + px(p, 'brav') * 0.2) * (r > 0.3 ? 1 : 0.4) * (typeof vipFakeMul === 'function' ? vipFakeMul(o) : 1)) { startFake(p); a.tick = 0.3; return true; }
  return false;
}
