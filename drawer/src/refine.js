// ---- v2.6: making the minigames feel better without changing their rules ----
// Controls (input buffer, snappier steering for people), hit impact, a smoother camera with a finish close-up,
// CPUs that play in character, reactions to each game's danger, and short commentary lines.

// --- CPUs play like themselves. aggro: how often they attack and dash in. evade: how much they back off
// when someone gets close. special: how keen they are on RB. tech: how often they use their movement tech.
const CPUSTYLE = {
  battery: { aggro: 1.35, evade: 0.05, special: 1.3, tech: 0.6 }, charger: { aggro: 0.95, evade: 0, special: 1.0, tech: 0.3 },
  remote: { aggro: 0.8, evade: 0.25, special: 1.5, tech: 0.5 }, earbud: { aggro: 0.7, evade: 0.55, special: 1.0, tech: 0.7 },
  doodle: { aggro: 0.85, evade: 0.35, special: 1.2, tech: 0.6 }, crayon: { aggro: 1.25, evade: 0.05, special: 0.9, tech: 0.4 },
  receipt: { aggro: 1.15, evade: 0.2, special: 1.1, tech: 0.4 }, bug: { aggro: 0.9, evade: 0, special: 0.9, tech: 0.8 },
  moth: { aggro: 0.6, evade: 0.65, special: 1.2, tech: 0.8 }, seed: { aggro: 0.75, evade: 0.1, special: 1.0, tech: 0.7 },
  coin: { aggro: 1.5, evade: 0, special: 1.3, tech: 0.7 }, clip: { aggro: 1.0, evade: 0.2, special: 1.0, tech: 0.5 },
};
// applied to a CPU's input after its game's own brain has decided where to go
function cpuStyle(g, u, c, o) {
  const S = CPUSTYLE[u.char] || CPUSTYLE.remote; let near = null, nd = 1e9;
  for (const v of g.us) { if (v === u || !v.alive || v.out >= 0 || v.falling || (u.team != null && v.team === u.team)) continue; const d = Math.hypot(v.x - u.x, v.y - u.y); if (d < nd) { nd = d; near = v; } }
  if (!near) return;
  // the careful ones back off when crowded (unless they're holding someone, and never toward an edge)
  if (!u.holding && nd < 110 && g.edgeDist && g.edgeDist(u) > 170 && Math.random() < S.evade * 0.35) { const dx = u.x - near.x, dy = u.y - near.y, d = nd || 1; c.x = dx / d; c.y = dy / d; }
  // the brawlers charge in
  if (o.grab && nd < 190 && nd > 70 && Math.random() < 0.012 * S.aggro) { const dx = near.x - u.x, dy = near.y - u.y; u.face = [dx / nd, dy / nd]; c.dash = true; }
  // movement tech, in character
  if (Math.random() < 0.02 * S.tech) {
    if (u.char === 'coin' && Math.hypot(c.x, c.y) > 0.5) u.ai.techHold = 0.8;
    if (u.char === 'doodle' && nd < 80) u.ai.techHold = 0.4;
    if ((u.char === 'moth' || u.char === 'clip') && o.grab && !o.noJump && !(u.z > 0)) { c.jump = true; u.ai.jumpHold = 0.9; }
  }
  if (u.ai.techHold > 0) { u.ai.techHold -= 1 / 60; c.dashHold = true; }
  if (u.ai.jumpHold > 0) { u.ai.jumpHold -= 1 / 60; c.jumpHold = true; }
}

// --- people: presses made a moment too early still count (a 0.15 s buffer for attack, grab and jump)
function inputBuffer(u, c, dt) {
  u.buf = u.buf || { punch: 0, grab: 0, jump: 0 };
  for (const k of ['punch', 'grab', 'jump']) { if (c[k]) u.buf[k] = 0.15; else if (u.buf[k] > 0) { u.buf[k] -= dt; } }
  if (!c.punch && u.buf.punch > 0 && (u.punchCd || 0) <= 0) { c.punch = true; u.buf.punch = 0; }
  if (!c.grab && u.buf.grab > 0 && u.grabCd <= 0) { c.grab = true; u.buf.grab = 0; }
  if (!c.jump && u.buf.jump > 0 && !(u.z > 0)) { c.jump = true; u.buf.jump = 0; }
}

// --- reactions to each game's danger: a toy near the danger looks scared and says something in character
const PANIC = { battery: 'BZZT?! (Danger!)', charger: 'NOT TODAY.', remote: 'PAUSE! PAUSE!', earbud: 'TOO LOUD!', doodle: 'DON\'T ERASE ME!', crayon: 'I\'LL SNAP!', receipt: 'NOT THE RECYCLING!', bug: 'SKREE!', moth: 'EEP!', seed: 'STAY ROOTED...', coin: 'I MEANT TO DO THIS.', clip: 'HOLD ON!' };
const PHEW = { battery: 'BZZT. (Phew.)', charger: 'STILL GOT IT.', remote: 'REWIND THAT.', earbud: 'SAVED BY THE BEAT.', doodle: 'REDRAWN!', crayon: 'STILL SHARP.', receipt: 'THAT WAS CLOSE.', bug: 'SURVIVED WORSE.', moth: '...phew.', seed: 'NICE AND STEADY.', coin: 'NEVER IN DOUBT.', clip: 'BENT, NOT BROKEN!' };
const LAST2 = { battery: 'JUST YOU AND ME. BZZT.', charger: 'LET\'S GO, BUDDY.', remote: 'FINAL EPISODE.', earbud: 'THE FINAL TRACK.', doodle: 'FINAL DRAFT TIME.', crayon: 'LAST ONE STANDING? ME.', receipt: 'SETTLE THE BILL.', bug: 'ONLY ONE LEAVES.', moth: 'oh no. oh no.', seed: 'STEADY NOW.', coin: 'DOUBLE OR NOTHING, BRO.', clip: 'LET\'S WRAP THIS UP.' };
// u.danger (0..1) is set by the games that have a danger: the vacuum's pull, the fan's wind, a ring edge
function dangerTick(g, u, dt) {
  if (!u.toy || u.out >= 0 || !u.alive) return;
  u.danger = Math.max(0, (u.danger || 0) - dt * 2);
  if (g.edgeDist) { const e = g.edgeDist(u); if (e < 90) u.danger = Math.max(u.danger, 1 - e / 90); }
  u.pulledNow = (u.pulledNow || 0) * 0.5;
  if (u.pulledNow > 450) u.danger = Math.max(u.danger, 0.9);
  if (u.windy > 160) u.danger = Math.max(u.danger, 0.8);
  if (u.danger > 0.75 && !(u.panicT > g.t)) { u.panicT = g.t + 6; popText(g, u, PANIC[u.char] || 'AAH!', '#ffb0a0', 0.7); babble(u.char, 3); if (u.toy) emote(u.toy, 'gasp', 0.5); }
}

// --- a smoother camera, plus a close-up on the winner at the finish
function camSmooth(w, look, pos) {
  if (!w.camL) { w.camL = look.clone(); w.camP = pos.clone(); }
  w.camL.lerp(look, 0.12); w.camP.lerp(pos, 0.12);
  w.cam.look.copy(w.camL); w.cam.pos.copy(w.camP);
}
function finishFocus(w, g) {
  if (!g.done || !g.ranks || !g.us) return false;
  const win = g.us.find(u => g.ranks[u.seat] === 0 && u.toy && u.toy.root.visible && u.out < 0) || g.us.find(u => g.ranks[u.seat] === 0 && u.toy && u.toy.root.visible);
  if (!win) return false;
  const p = win.toy.root.position, look = new THREE.Vector3(p.x, p.y + 0.9, p.z), off = (w.baseOff || new THREE.Vector3(0, 10, 9)).clone().normalize().multiplyScalar(7.5);
  camSmooth(w, look, look.clone().add(off));
  if (!g.finishSlowmo) { g.finishSlowmo = true; slowmo(0.7); }
  return true;
}

// --- commentary: when only two are left, both say something
function commentary(g) {
  if (g.done || g.teams || !g.us || g.us.length < 3) return;
  const alive = g.us.filter(u => u.alive && u.out < 0 && !u.falling);
  if (alive.length === 2 && !g.last2) { g.last2 = true; alive.forEach((u, i) => setTimeout(() => { if (!g.done) { popText(g, u, LAST2[u.char], COLORS[u.seat], 0.75); babble(u.char, 4); } }, i * 700)); }
}
