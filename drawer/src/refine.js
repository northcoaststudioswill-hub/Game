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
  if (peekTick(g, u, c)) return;      // turning to look at someone who just fell off
  const S = CPUSTYLE[u.char] || CPUSTYLE.remote; let near = null, nd = 1e9;
  for (const v of g.us) { if (v === u || !v.alive || v.out >= 0 || v.falling || (u.team != null && v.team === u.team)) continue; const d = Math.hypot(v.x - u.x, v.y - u.y); if (d < nd) { nd = d; near = v; } }
  if (!near) return;
  // the careful ones back off when crowded (unless they're holding someone, and never toward an edge)
  if (!u.holding && nd < 110 && g.edgeDist && g.edgeDist(u) > 170 && Math.random() < S.evade * 0.35) { const dx = u.x - near.x, dy = u.y - near.y, d = nd || 1; c.x = dx / d; c.y = dy / d; }
  // grab someone close now and then (to show off each toy's grab and throw)
  if (o.grab && !u.holding && nd < 78 && !(near.ko > 0) && Math.random() < 0.008 * S.aggro) { const dx = near.x - u.x, dy = near.y - u.y; u.face = [dx / nd, dy / nd]; c.grab = true; }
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

// ---- v2.8: falling off reads clearly ----
// Before: a toy dropped straight down at the edge and vanished, with nothing saying what had happened.
// Now: the toy tumbles outward over the edge, a ring and a big arrow mark the spot in its player's colour with "P2 OUT",
// a dashed line follows it down, and a banner says who fell off and how many are left.
// Toys near an edge also get a flashing warning ring, so the edge reads as the danger before anyone goes over.
const FALL_OFF_GAMES = new Set(['fidget', 'soap', 'stapler', 'sling', 'glue', 'brawl', 'mug', 'joust', 'fan', 'shelf', 'rush', 'sumo', 'quake', 'fence']);
function fallStart(g, u) {
  const edge = FALL_OFF_GAMES.has(g.mid);
  let ox = u.kx || 0, oy = u.ky || 0;
  if (Math.hypot(ox, oy) < 60) { ox = u.x - g.CX; oy = u.y - g.CY; }
  const m = Math.hypot(ox, oy) || 1;
  u.fallDir = [ox / m, oy / m]; u.fallPt = [u.x, u.y]; u.fallEdge = edge;
  if (g.school) return;                                               // fight school: nobody is out, they come straight back (school.js)
  g.outFx = g.outFx || []; g.outFx.push({ u, t: 0 });
  if (g.teams) return;                                                // team games show their own score
  const left = g.us.filter(v => v !== u && v.out < 0 && v.alive).length;
  g.outBanner = { u, t: 0, left, edge };
  if (g.world && g.world.puffs) g.world.puffs.add(new THREE.Vector3((u.x - g.CX) * S3, 0.2, (u.y - g.CY) * S3), { n: 10, col: COLORS[u.seat], size: 0.12, spread: 2.2, up: 1.5 });
}
// the falling toy keeps moving outward so it clears the edge instead of sinking into it
function fallFling(g, u, t) {
  if (!u.falling || !u.fallEdge || !u.fallDir) return;
  const o = Math.min(u.falling, 1.2) * 1.8;
  t.root.position.x += u.fallDir[0] * o; t.root.position.z += u.fallDir[1] * o;
}
function fallDraw(g) {
  const T60 = 1 / 60;
  // warning ring under anyone close to the edge
  for (const u of g.us) {
    if (!u.toy || !u.alive || u.out >= 0 || u.falling || u.heldBy || !(u.danger > 0.35)) continue;
    const q = u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 0.03, q.z)), [, sy2] = toScreen(new THREE.Vector3(q.x, q.y + 0.03, q.z + 0.7));
    const fl = 0.5 + 0.5 * Math.sin(T * (10 + u.danger * 10)), rx = 40, ry = Math.max(9, Math.abs(sy2 - sy) * 0.9);
    ctx.save(); ctx.globalAlpha = 0.35 + 0.55 * fl * u.danger; ctx.lineWidth = 5; ctx.strokeStyle = '#ff3b2f';
    ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, 7); ctx.stroke();
    if (u.danger > 0.7) txt('!', sx, sy - 118, 34, '#ff3b2f', 'center', 6);
    ctx.restore();
  }
  // the spot each toy went over
  g.outFx = (g.outFx || []).filter(f => (f.t += T60) < 2.2);
  for (const f of g.outFx) {
    if (f.u.fs && (f.u.fs.phase === 0 || f.u.fs.vac)) continue;   // the toy's own show says it      // the toy's own sign says it during the pause
    const u = f.u, col = COLORS[u.seat], [px, py] = u.fallPt || [u.x, u.y];
    const [sx, sy] = toScreen(new THREE.Vector3((px - g.CX) * S3, 0.05, (py - g.CY) * S3));
    const k = Math.min(1, f.t / 0.45), a = 1 - Math.max(0, (f.t - 1.5) / 0.7);
    ctx.save(); ctx.globalAlpha = a;
    ctx.lineWidth = 7 * (1 - k * 0.5); ctx.strokeStyle = col; ctx.beginPath(); ctx.ellipse(sx, sy, 18 + 60 * k, (18 + 60 * k) * 0.42, 0, 0, 7); ctx.stroke();
    if (u.toy && u.toy.root.visible) {
      const q = u.toy.root.position, [tx, ty] = toScreen(new THREE.Vector3(q.x, q.y + 0.5, q.z));
      ctx.lineWidth = 4; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -T * 60; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
    }
    // a big bouncing arrow pointing down over the edge, with the player's tag
    const by = sy - 70 - Math.abs(Math.sin(f.t * 7)) * 14;
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(sx - 14, by - 30); ctx.lineTo(sx + 14, by - 30); ctx.lineTo(sx + 14, by - 6); ctx.lineTo(sx + 28, by - 6); ctx.lineTo(sx, by + 22); ctx.lineTo(sx - 28, by - 6); ctx.lineTo(sx - 14, by - 6); ctx.closePath(); ctx.stroke(); ctx.fill();
    txt((SEATS[u.seat].cpu ? 'CPU' : 'P' + (u.seat + 1)) + ' OUT', sx, by - 50, 24, col, 'center', 7);
    ctx.restore();
  }
  // the banner
  const b = g.outBanner;
  if (b && (b.t += T60) < 2.2 && !g.done) {
    const u = b.u, col = COLORS[u.seat], slide = Math.min(1, b.t / 0.18), a = 1 - Math.max(0, (b.t - 1.8) / 0.4);
    const who = (SEATS[u.seat].cpu ? '' : 'P' + (u.seat + 1) + ' · ') + (CAST.find(c => c.id === u.char) || { name: u.char }).name;
    ctx.save(); ctx.globalAlpha = a; const w = 400, x = 18 - (1 - slide) * 440, y = 150;   // top-left, clear of the action and the replay box
    panel(x, y - 34, w, 68, '#fff4e0', col, 16, 6);
    txtFit(who + (b.verb || (b.edge ? ' FELL OFF!' : ' IS OUT!')), x + w / 2, y - 8, 26, col, w - 26, 'center', 0);
    txt(b.left > 1 ? b.left + ' still standing' : b.left === 1 ? 'one left standing!' : '', x + w / 2, y + 20, 16, '#6b5a48');
    ctx.restore();
  } else if (b && b.t >= 2.2) g.outBanner = null;
}
