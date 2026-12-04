// ---- minigames (3D) ----
// Each minigame: { name, kind, how, controls, teams?, create(seats, teams) -> game }
// game: world, update(dt), draw() (flat overlay), done, ranks {seat: place, 0 = best}, t, limit
// The simulation runs on a flat plane in "pixels" (x right, y toward the camera) and is shown in 3D.

const S3 = 1 / 50;
function crowdBoost(seat) { if (typeof G === 'undefined' || !G || !G.players || !G.players[seat] || G.winner) return 0; return clamp(G.players[seat].fans / goal(), 0, 1) * 0.12; }
function makeRunner(seat, x, y) {
  const tm = traitMods(SEATS[seat].char);
  return { hid: HIDDEN[SEATS[seat].char] || HIDDEN.remote, spd: tm.spd, pow: tm.pow, kb: tm.kb, hangM: tm.hang, hold: tm.hold, spCd: 2.5, boost: crowdBoost(seat), seat, x, y, mvx: 0, mvy: 0, kx: 0, ky: 0, r: 24, vr: 34, alive: true, out: -1, falling: 0, dashCd: 0.4, dashT: 0,
    face: [0, 1], char: SEATS[seat].char, ai: { t: 0, dx: 0, dy: 0, dash: false, act: false, grab: false }, hit: null, toy: null,
    z: 0, vz: 0, stun: 0, heldBy: null, holding: null, grabCd: 0, esc: 0, heldT: 0, holdT: 0 };
}
// v4.12: three or four toys get a bigger arena (and the camera pulls back to match)
const AK = seats => (seats.length >= 3 ? 1.15 : 1);
const camK = (v, k) => v.map(x => x * k);
function addToys(g, scale = 1.35) {
  for (const u of g.us) {
    u.toy = makeToy(u.char, SEATS[u.seat].look); u.toy.root.scale.setScalar(scale);
    u.ring = mk(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 32), mat(COLORS[u.seat], { r: 0.5, op: 0.85 }), 0, 0.02, 0, u.toy.root, false);
    g.world.scene.add(u.toy.root);
  }
  g.world.followG = g;
}
function runnerInput(u, dt, aiFn, o) {
  // v4.16 the fight-school sparring dummy (school.js) has its own script
  if (u.dummy) return u.dummy(u, dt);
  if (SEATS[u.seat].cpu) {
    u.ai.t -= dt;
    if (u.ai.t <= 0) { aiFn(u); u.ai.t = rand(0.2, 0.34); if (Math.random() < 0.4) u.ai.dash = false; if (Math.random() < 0.4) u.ai.grab = false; }
    const r = { x: u.ai.dx, y: u.ai.dy, dash: u.ai.dash, act: u.ai.act, grab: u.ai.grab, punch: false, jump: u.ai.jump, hold: !!u.ai.hold, mash: (u.heldBy || u.hang > 0) && Math.random() < 0.13, special: false, emote: '', dashHold: u.char === 'coin' && Math.random() < 0.3 && Math.hypot(u.ai.dx, u.ai.dy) > 0.5, jumpHold: (u.char === 'moth' || u.char === 'clip') && u.z > 0 };
    u.ai.dash = u.ai.act = u.ai.grab = u.ai.jump = false; return r;
  }
  const i = sin(u.seat);
  const brawl = o.grab && !o.noJump;
  return { x: i.x, y: i.y, dash: brawl ? i.yp : o.dashBtn === 'b' ? i.bp : i.ap, jump: brawl ? i.ap : false, act: o.dashBtn === 'b' ? i.ap : false, grab: o.grab ? i.bp : false, grabHold: o.grab ? i.b : false, punch: i.xp, punchHold: i.xb, hold: i.a, mash: i.ap || i.bp || i.xp || i.yp, special: i.rbp, emote: i.emoP || '', dashHold: brawl ? i.yb : o.dashBtn === 'b' ? i.b : i.a, jumpHold: brawl ? i.a : false };
}
// v4.12 balance: CPUs don't walk off edges by themselves. Near an edge, the part of their steering that points out is
// dropped and they lean back in (they still get knocked off by others, and they still carry victims to the edge)
function cpuEdgeSense(g, u, c) {
  if (!g.edgeDist || u.z > 0 || u.holding || g.noEdgeSense) return;
  const e = g.edgeDist(u); if (e > 80 || e < -10) return;
  const P = (dx, dy) => g.edgeDist({ x: u.x + dx, y: u.y + dy, r: u.r, z: 0, seat: u.seat, char: u.char });
  let nx = P(6, 0) - P(-6, 0), ny = P(0, 6) - P(0, -6); const nl = Math.hypot(nx, ny); if (!(nl > 1e-6)) return; nx /= nl; ny /= nl;   // points inward
  const d = c.x * nx + c.y * ny;
  if (d < 0) { c.x -= d * nx; c.y -= d * ny; if (c.dash && e < 50) c.dash = false; }
  const k = (80 - e) / 80 * 0.7; c.x += nx * k; c.y += ny * k;
}
// steering velocity + knockback velocity; dashing into someone hits much harder
function stepRunners(g, dt, aiFn, o = {}) {
  if (o.grab) g.grabGame = true;
  scribTick(g, dt); propBonks(g); commentary(g); pickupTick(g, dt); fxTick(g, dt); sweepTick(g, dt); hazardTick(g, dt);
  const us = g.us, maxV = o.maxV || 270, dashP = o.dash || 430, grip = o.grip || 9, kdec = o.kdecay || 3.2;
  for (const u of us) {
    if (!u.alive || u.falling || u.out >= 0) continue;
    if (g.pr) physRunRead(g, u);
    const c = runnerInput(u, dt, aiFn, o);
    if (u.dummy) { } else if (SEATS[u.seat].cpu) { cpuStyle(g, u, c, o); cpuEdgeSense(g, u, c); } else inputBuffer(u, c, dt);   // CPUs play in character; people get a small input buffer
    dangerTick(g, u, dt); koTick(g, u, dt); teeterTick(g, u);
    if (SEATS[u.seat].cpu && !u.dummy) { pickupCpu(g, u, c); cpuClobber(g, u, c); goofTick(g, u, c, o, dt); }
    combatPre(g, u, c, dt, o);                                  // stamina, dodge roll, headbutt, stumbles, CPU fight styles (combat.js)
    u.spCd -= dt;
    if (c.emote && u.toy && EMOTES[c.emote] && !(u.emoCd > g.t)) { const kd = EMOTES[c.emote]; emote(u.toy, kd, kd === 'taunt' ? 1.3 : 1.1); popText(g, u, kd === 'taunt' ? TAUNT[u.char].text : EMOTE_TEXT[kd], COLORS[u.seat]); babble(u.char, 4); u.emoCd = g.t + 0.8; }
    u.dashCd -= dt; u.dashT -= dt; u.grabCd -= dt; u.stun = Math.max(0, u.stun - dt * (u.hid ? u.hid.recover : 1));
    u.hist = u.hist || []; if (!(u.hang > 0) && !(u.z > 0) && !u.heldBy) { u.hist.push([u.x, u.y]); if (u.hist.length > 12) u.hist.shift(); }
    u.hangCd = (u.hangCd || 0) - dt;
    // hanging on the edge: mash to climb back up
    if (u.hang > 0) {
      u.hang -= dt; if (!ledgeFight(g, u, c) && c.mash) u.climb++;
      u.x = u.hangPos[0]; u.y = u.hangPos[1]; u.mvx = u.mvy = u.kx = u.ky = 0;
      if (u.climb >= Math.max(3, 6 - (u.hold || 0))) { const b = u.hangEdge && u.hangDir ? [u.hangEdge[0] - u.hangDir[0] * 40, u.hangEdge[1] - u.hangDir[1] * 40] : u.hist[0] || u.hangPos; u.x = b[0]; u.y = b[1]; u.hang = 0; u.stun = 0; u.hangCd = 2.5; sfx('ok'); if (u.toy) { toySquash(u.toy, -1); toyAct(u.toy, 'getup'); } popText(g, u, PHEW[u.char] || 'CLIMB!', '#7dff8a'); recU(u, 'climbs'); babble(u.char, 3); window.__climbs = (window.__climbs || 0) + 1; }
      else if (u.hang <= 0) { u.hang = 0; knockOut(g, u); sfx('fall'); slowmo(0.4); }
      continue;
    }
    // held: carried in front of the grabber; mash to break free
    if (u.heldBy) {
      const hb = u.heldBy; if (!(hb.windT > 0)) u.heldT += dt;           // being swung round: no time to wriggle
      if (c.mash && !(u.ko > 0) && !(u.heldT < GS(hb).lock)) u.esc++;          // Remote pauses you, Receipt wraps you: no wriggling at first
      if (!hb.alive || hb.out >= 0 || hb.falling || u.esc >= 7 + (hb.hold || 0) + GS(hb).esc || u.heldT > (u.ko > 0 ? 4 : 2.4 + GS(hb).lock)) { releaseHeld(hb, u, 160); continue; }
      const off = u.ko > 0 ? 10 : GS(hb).off, tx = hb.x + hb.face[0] * off, ty = hb.y + hb.face[1] * off, kk = u.heldT < 0.3 ? Math.min(1, dt * 12) : 1;
      u.x += (tx - u.x) * kk; u.y += (ty - u.y) * kk;                 // reeled in (a lasso pull from far away), then held
      u.z = 0; u.mvx = u.mvy = u.kx = u.ky = 0;
      continue;
    }
    if (u.frozen > 0) { u.frozen -= dt; u.mvx = u.mvy = u.kx = u.ky = 0; continue; }     // PAUSEd by a remote
    techTick(g, u, c, dt);                                                              // this toy's movement tech (acting2.js)
    let m = Math.hypot(c.x, c.y); if (m > 1) { c.x /= m; c.y /= m; m = 1; }
    if (u.stun > 0 || (u.z > 0 && !u.jumping)) { c.x = c.y = 0; m = 0; c.dash = c.grab = c.jump = false; }
    else if (u.z > 0) { c.x *= 0.6; c.y *= 0.6; c.dash = c.grab = c.jump = false; }
    // CPUs sometimes jump in and dropkick
    if (o.grab && !o.noJump && SEATS[u.seat].cpu && !u.dummy && !(u.z > 0) && u.stun <= 0 && !u.holding) {
      for (const v of us) { if (v === u || v.out >= 0 || !v.alive || v.heldBy || v.hang > 0) continue; const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy); if (d > 70 && d < 170 && Math.random() < 0.004) { u.face = [dx / d, dy / d]; c.jump = true; u.ai.kickAt = v; break; } }
    }
    if (o.grab && !o.noJump && c.jump && !(u.z > 0) && u.stun <= 0 && !u.holding) { u.z = 2; u.vz = 540 * (u.hid ? u.hid.jump : 1) * (u.pwJump || 1); u.jumping = true; u.kicked = false; sfx('hop'); if (u.toy) toySquash(u.toy, -0.9); }
    if (u.jumping && u.z > 0 && SEATS[u.seat].cpu && !u.kicked && u.ai.kickAt && Math.hypot(u.ai.kickAt.x - u.x, u.ai.kickAt.y - u.y) < 110) c.punch = true;
    if (u.jumping && u.z > 0 && c.punch && !u.kicked && !u.pound && !(u.spinAtkT > 0)) { airAttack(g, u); c.punch = false; }   // each toy's own jump attack (styles.js)
    spinTick(g, u, dt);
    u.kickT = (u.kickT || 0) - dt;
    if (u.kickT > 0) for (const v of us) {
      if (v === u || v.out >= 0 || !v.alive || v.falling || v.heldBy) continue;
      const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1;
      if (d < u.r + v.r + 12) {
        if (dodged(g, v, u)) continue;
        if (v.hang > 0) { v.hang = 0; v.lastHit = { u, t: T }; knockOut(g, v); sfx('fall'); continue; }
        if (kbOf(v) === 0) { popText(g, v, 'ROOTED!', '#9be37a'); u.kickT = 0; u.kx *= -0.5; u.ky *= -0.5; break; }
        shove(v, dx / d * 680 * u.pow, dy / d * 680 * u.pow, u); v.z = Math.max(v.z, 2); v.vz = 320; v.stun = 1.1; v.knock = [dx / d, dy / d]; v.hit = [dx / d, dy / d, 2.2];
        if (v.holding) releaseHeld(v, v.holding, 100);
        window.__kicks = (window.__kicks || 0) + 1; hitLanded(g, u, v, 2.4, dx / d, dy / d); recU(u, 'hits'); u.kickT = 0; u.kx *= 0.3; u.ky *= 0.3; SHAKE = 18; slowmo(0.4); sfx('kick'); popText(g, v, 'KAPOW!', '#ffcf3a');
        g.world.puffs.add(new THREE.Vector3((v.x - g.CX) * S3, 1.0, (v.y - g.CY) * S3), { n: 16, col: '#fff2b0', glow: '#ffb020', size: 0.12, spread: 4, up: 2.5 });
        break;
      }
    }
    if (m > 0.15) u.face = [c.x / m, c.y / m];
    const k = Math.min(1, grip * modGrip(g) * (SEATS[u.seat].cpu ? 1 : 1.3) * dt * (u.slipT > 0 ? 0.12 : 1) * (u.hid ? u.hid.turn : 1) * (u.techGrip ?? 1)), vmax = (u.holding ? maxV * 0.5 : maxV) * (1 + (u.boost || 0)) * (u.spd || 1) * (u.techSpd ?? 1);
    u.slipT = (u.slipT || 0) - dt;
    u.mvx += (c.x * vmax - u.mvx) * k; u.mvy += (c.y * vmax - u.mvy) * k;
    if (o.onInput && o.onInput(u, c, dt)) { c.x = c.y = 0; m = 0; }
    if (!o.noDash && c.dash && u.dashCd <= 0 && !u.holding) { const dl = u.hid ? u.hid.dash : 1; u.kx += u.face[0] * dashP * dl * (1 + (u.boost || 0)); u.ky += u.face[1] * dashP * dl * (1 + (u.boost || 0)); u.dashCd = 0.95; u.dashT = 0.28; sfx('dash'); if (u.toy) toySquash(u.toy, -0.7); }
    if (c.act && o.onAct) o.onAct(u);
    // soft auto-aim for people: a punch or grab turns you toward the toy you're roughly facing
    if ((c.punch || c.grab) && o.grab && !SEATS[u.seat].cpu && !u.holding) {
      const tg = aimTarget(us, u, (o.reach || 64) + 50, 0.25);
      if (tg) { const dx = tg.x - u.x, dy = tg.y - u.y, d = Math.hypot(dx, dy) || 1; u.face = [dx / d, dy / d]; }
    }
    clobberCharge(g, u, c, dt, o);      // hold X: a haymaker (clobber.js)
    // punch: X. Three quick hits make someone dizzy.
    u.punchCd = (u.punchCd || 0) - dt; u.punchT = (u.punchT || 0) - dt;
    if (o.grab && !o.noPunch && SEATS[u.seat].cpu && !u.dummy && !u.holding && u.punchCd <= 0) {
      for (const v of us) { if (v === u || v.out >= 0 || v.heldBy || v.z > 0 || !v.alive) continue; const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy); if (d < 50 + (ATTACKS[u.char] || { reach: 0 }).reach + v.r && Math.random() < 0.018 * (CPUSTYLE[u.char] || { aggro: 1 }).aggro) { u.face = [dx / d, dy / d]; if (!(u.ai.charge > 0) && cpuMaybeCharge(u)) break; c.punch = true; break; } }
    }
    if (o.grab && !o.noPunch && c.punch && u.punchCd <= 0 && !u.holding && !(u.stun > 0) && !(u.z > 0)) {
      // every toy swings its own way (see ATTACKS in traits.js); a picked-up weapon adds to it
      const AT = ATTACKS[u.char] || ATTACKS.remote;
      u.punchCd = AT.cd; u.punchT = 0.16; toyAct(u.toy, u.weapon ? 'punch' : AT.anim); u.strikeT = 0.22; u.strikeAt = aimTarget(us, u, (o.reach || 64) + AT.reach + 60, 0.2); if (u.toy) u.toy.punchSide = -(u.toy.punchSide || 1); attackLurch(g, u, u.hayPow > 1 ? 1.6 : 1);
      const hay = u.hayPow > 1, reach = (o.reach || 64) + AT.reach + (u.weapon ? u.weapon.reach : 0) + (hay ? 26 : 0), pow = ((o.punchPow || 210) * AT.pow + (u.weapon ? u.weapon.pow : 0)) * (u.pow || 1) * 1.2 * (u.hayPow || 1);   // a bit heavier than before; haymakers much heavier
      if (u.strikeAt) { const sx = u.strikeAt.x - u.x, sy = u.strikeAt.y - u.y, sd = Math.hypot(sx, sy) || 1, far = clamp((sd - reach) / reach, 0, 1);   // out of reach: step in so the fist lands
        if (far > 0) { u.kx += sx / sd * 150 * far; u.ky += sy / sd * 150 * far; } }
      const cone = hay ? 0.15 : u.weapon ? (u.weapon.wide ? 0 : 0.45) : AT.cone;
      if (AT.recoil) { u.kx -= u.face[0] * AT.recoil; u.ky -= u.face[1] * AT.recoil; }
      if (AT.dust) fx3(g, u.x + u.face[0] * 50, u.y + u.face[1] * 50, 0.8, { n: 8, col: AT.col, size: 0.16, spread: 2, up: 0.6, life: 0.9 });
      let hitAny = false;
      for (const v of us) {
        if (v === u || v.out >= 0 || v.heldBy || v.z > 30 || !v.alive || v.falling || v.techFlat) continue;
        const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1;
        if (d < reach + v.r && (dx * u.face[0] + dy * u.face[1]) / d > cone) {
          if (dodged(g, v, u)) continue;                                    // rolled out of the way (combat.js)
          if (v.hang > 0) { hitAny = true; if (stompHands(g, u, v)) continue; v.hang = 0; v.lastHit = { u, t: T }; knockOut(g, v); sfx('fall'); popText(g, v, 'BYE!', '#ff9a8a'); continue; }
          const hm = hitMod(g, u, v, dx / d, dy / d);                       // running punches and hits from behind land harder (combat.js)
          popText(g, v, pick((u.weapon && u.weapon.words) || AT.words), AT.col); if (Math.random() < 0.35) popText(g, v, HURT[v.char] || 'OW!', '#ffd0d0', 0.7); slowmo(0.07 + 0.07 * AT.pow); hitConfirm(g, v, AT.pow * (u.hayPow || 1)); hitLanded(g, u, v, AT.pow * (u.hayPow || 1) * hm.k, dx / d, dy / d); hurtSfx(v.char); if (v.toy) toySquash(v.toy, 0.5 * AT.pow);   // heavier hits stop time longer and squash harder

          shove(v, dx / d * pow * hm.k, dy / d * pow * hm.k, u); v.hit = [dx / d, dy / d, 0.8 + 0.4 * AT.pow * (u.hayPow || 1)]; impactRing(g, v.x, v.y, AT.col, hay ? 1.4 : 0.7); meatHit(pow / 250); hitBurst(g, (u.x + v.x) / 2, (u.y + v.y) / 2, AT.col, 0.8 + 0.5 * AT.pow * (u.hayPow || 1));
          if (hay) hayHit(g, u, v, dx / d, dy / d);
          if (!u.weapon) hitReact(g, u, v, dx / d, dy / d, AT.pow * (u.hayPow || 1));   // what this toy's hit does to them (styles.js)
          v.daze = (v.daze || 0) + (u.weapon ? u.weapon.daze : AT.daze) + hm.daze; v.dazeT = T;
          if (v.daze >= 3) dazeHit(g, v);
          if (v.holding) releaseHeld(v, v.holding, 60);
          hitAny = true; recU(u, 'hits');
          g.world.puffs.add(new THREE.Vector3((v.x - g.CX) * S3, 1.0, (v.y - g.CY) * S3), { n: 9, col: AT.col, glow: AT.glow, size: 0.09, spread: 2.2, up: 1.6 });
        }
      }
      if (u.weapon) { u.weapon.uses--; if (hitAny && o.onWeaponHit) o.onWeaponHit(u); }
      sfx(hitAny ? (u.weapon ? (u.weapon.snd || 'punch') : AT.snd) : 'swing'); if (hitAny) SHAKE = Math.max(SHAKE, 4 + AT.pow * 3); u.hayPow = 0; u.hayK = 0;
    }
    if (u.dizzy) u.dizzy = Math.max(0, u.dizzy - dt);
    // RB: this toy's special move
    if (!o.noSpecial) {
      if (SEATS[u.seat].cpu && u.spCd <= 0 && !u.holding && Math.random() < 0.03 * (CPUSTYLE[u.char] || { special: 1 }).special) c.special = cpuWantsSpecial(g, u);
      if (c.special && u.spCd <= 0 && !(u.stun > 0) && !u.holding && !(u.z > 0)) { u.spCd = SPECIALS[u.char].cd; doSpecial(g, u, o); }
      else if (c.special && !SEATS[u.seat].cpu && u.spCd > 0) sfx('no');
    }
    // v4.12 wind-up throw: press B while carrying someone and keep holding it to swing them round and round; let go to throw.
    // A tap throws straight away; the longer the swing (up to a second), the further they fly. Swing too long and you get dizzy and let go.
    if (u.windT > 0) {
      if (!u.holding) u.windT = 0;
      else {
        const hold = SEATS[u.seat].cpu ? u.windT < (u.ai.windFor || 0) : c.grabHold;
        u.windT += dt; const k = Math.min(1, u.windT / 1.0), w = 7 + 11 * k, a = Math.atan2(u.face[1], u.face[0]) + w * dt * (u.spinDir || 1);
        u.face = [Math.cos(a), Math.sin(a)]; u.mvx *= 0.3; u.mvy *= 0.3; if (u.toy) u.toy.root.rotation.y = -a + Math.PI / 2;
        if (Math.random() < 0.3) fx3(g, u.holding.x, u.holding.y, 0.5, { n: 1, col: '#fff6e0', size: 0.08, spread: 0.6, up: 0.3, life: 0.4 });
        if (!u.windSfx || u.windSfx < T) { u.windSfx = T + 0.32 - 0.18 * k; sfx('whoosh'); }
        if (u.windT > 1.7) { u.dizzy = Math.max(u.dizzy || 0, 1.2); popText(g, u, 'WHOA... DIZZY!', '#e9e4ff', 0.8); u.face = [Math.cos(a + rand(-1, 1)), Math.sin(a + rand(-1, 1))]; throwHeld(g, u, 0.6); u.windT = 0; }
        else if (!hold) {
          const m = Math.hypot(c.x, c.y);
          if (SEATS[u.seat].cpu && u.ai.throwDir) u.face = u.ai.throwDir.slice(); else if (m > 0.4) u.face = [c.x / m, c.y / m];   // aim with the stick as you let go
          throwHeld(g, u, k); u.windT = 0;
        }
      }
    }
    else if (c.grab && o.grab && u.grabCd <= 0) {
      if (u.holding) { u.windT = 1e-4; u.spinDir = Math.random() < 0.5 ? 1 : -1; if (SEATS[u.seat].cpu) { u.ai.windFor = Math.random() < 0.35 ? 0 : rand(0.35, 1.0); u.ai.throwDir = u.face.slice(); } }
      else {
        let best = null, bd = 80 * (u.hid ? u.hid.grab : 1) * GS(u).range;       // Charger lassos from far away, Seed vines (styles.js)
        for (const v of us) {
          if (v === u || !v.alive || v.falling || v.out >= 0 || v.heldBy || v.holding || v.z > 0 || v.hang > 0 || v.iframe > 0) continue;
          const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy);
          if (d < bd && !(v.rootT > 0) && (dx * u.face[0] + dy * u.face[1]) / (d || 1) > 0.2) { bd = d; best = v; }
        }
        u.grabCd = 0.35; u.grabReachT = 0.28;
        if (best && best.char === 'bug' && best.moveT > 0.6 && !(best.ko > 0) && Math.random() < 0.5) { popText(g, best, 'SLIPPED OUT!', '#b6f0a0', 0.7); best = null; }   // a scuttling Bug is slippery
        if (best) { recU(u, 'grabs'); popText(g, u, GS(u).grab, COLORS[u.seat], 0.7); u.holding = best; best.heldBy = u; best.heldT = 0; best.esc = 0; best.stun = 0; u.holdT = 0; sfx('sel'); window.__grabs = (window.__grabs || 0) + 1; }
      }
    }
    if (u.holding) u.holdT += dt;
    // timed special states: rooted, rolling, scribbling
    if (u.rootT > 0) { u.rootT -= dt; u.mvx = u.mvy = 0; u.kx = u.ky = 0; }
    if (u.rollT > 0) { u.rollT -= dt; u.mvx = u.face[0] * 540 * (u.spd || 1); u.mvy = u.face[1] * 540 * (u.spd || 1); u.dashT = Math.max(u.dashT, 0.06); if (u.rollT <= 0 && u.toy) u.toy.act = null; }
    if (u.scribT > 0) { u.scribT -= dt; u.scribNext = (u.scribNext || 0) - dt; if (u.scribNext <= 0) { u.scribNext = 0.045; addScribble(g, u); } }
    const kd = Math.exp(-(u.z > 0 ? 0.3 : kdec) * dt); u.kx *= kd; u.ky *= kd;
    if (g.pr) physRunDrive(g, u, dt);                                          // real physics bodies (physrun.js)
    else {
      u.x += (u.mvx + u.kx) * dt; u.y += (u.mvy + u.ky) * dt;
      if (u.z > 0 || u.vz > 0) {        // flying through the air after a throw
        u.vz -= 1700 * dt * (u.floatT > 0 ? 0.28 : 1); if (u.slam) u.vz = Math.min(u.vz, -1100); u.z += u.vz * dt; if (u.floatT > 0) u.floatT -= dt;
        if (u.z <= 0 && u.pound) { u.z = 0; u.vz = 0; poundLand(g, u); if (!(u.vz > 0)) { u.jumping = false; u.kicked = false; } }
        else if (u.z <= 0) { u.z = 0; impactSnd(-u.vz / 70, 'land'); if (u.springLand) { u.springLand = false; springLand(g, u); } if (u.toy) toySquash(u.toy, clamp(-u.vz / 450, 0.6, 2)); if (u.kicked) { u.stun = Math.max(u.stun, 0.6); u.knock = [-u.face[0], -u.face[1]]; } u.jumping = false; u.kicked = false; if (u.vz < -300 && !u.jumping) { u.stun = Math.max(u.stun, 0.6); SHAKE = Math.max(SHAKE, 5); g.world.puffs.add(new THREE.Vector3((u.x - g.CX) * S3, 0.2, (u.y - g.CY) * S3), { n: 10, col: '#f6ead2', size: 0.13, spread: 2, up: 1.5 }); sfx('bump'); } u.vz = 0; u.kx *= 0.4; u.ky *= 0.4; }
      }
    }
  }
  pushOutOfCover(g);
  if (o.noBump) return;
  for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
    const a = us[i], b = us[j];
    if (!a.alive || !b.alive || a.falling || b.falling || a.out >= 0 || b.out >= 0 || a.heldBy || b.heldBy || a.z > 20 || b.z > 20 || a.hang > 0 || b.hang > 0) continue;
    if (a.holding === b || b.holding === a) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d >= min || d < 0.001) continue;
    const nx = dx / d, ny = dy / d, ov = (min - d) / 2;
    if (!g.pr) { a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov; }   // (with physics bodies the collision itself pushes them apart)
    const pa = (120 + (a.dashT > 0 ? 470 : 0)) * (a.dashT > 0 ? a.pow || 1 : 1) * kbOf(b), pb = (120 + (b.dashT > 0 ? 470 : 0)) * (b.dashT > 0 ? b.pow || 1 : 1) * kbOf(a);
    b.kx += nx * pa; b.ky += ny * pa; a.kx -= nx * pb; a.ky -= ny * pb;
    if (a.dashT > 0) b.lastHit = { u: a, t: T }; if (b.dashT > 0) a.lastHit = { u: b, t: T };
    if (kbOf(a) === 0 && b.dashT > 0) { b.kx -= nx * 300; b.ky -= ny * 300; } if (kbOf(b) === 0 && a.dashT > 0) { a.kx -= nx * 300; a.ky -= ny * 300; }
    b.hit = [nx, ny, pa / 350]; a.hit = [-nx, -ny, pb / 350];
    const st = o.stunTime ?? 0.75;
    if (pa > 300) { b.stun = st; b.knock = [nx, ny]; if (b.holding) releaseHeld(b, b.holding, 120); }
    if (pb > 300) { a.stun = st; a.knock = [-nx, -ny]; if (a.holding) releaseHeld(a, a.holding, 120); }
    if (a.dashT > 0) a.dashT = 0; if (b.dashT > 0) b.dashT = 0;
    if (pa > 300 || pb > 300) {
      sfx('bump'); SHAKE = Math.max(SHAKE, 6);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      g.world.puffs.add(new THREE.Vector3((mx - g.CX) * S3, 0.5, (my - g.CY) * S3), { n: 10, col: '#fff6e0', size: 0.12, spread: 2.5, up: 2 });
    }
  }
}
// ---- traits and specials ----
// how much a shove moves this toy: weight, and nothing at all while rooted
function kbOf(v) { return v.rootT > 0 ? 0 : v.rollT > 0 ? 0.15 : (v.kb || 1) * (v.techKb ?? 1); }
function shove(v, x, y, by) { const k = kbOf(v) * (window.__g && window.__g.mod ? modKb(window.__g) : 1); v.kx += x * k; v.ky += y * k; if (by) v.lastHit = { u: by, t: T }; }
const isFoe = (u, v) => v !== u && (u.team == null || v.team !== u.team);
function liveFoes(g, u, r) { return g.us.filter(v => isFoe(u, v) && v.alive && !v.falling && v.out < 0 && !v.heldBy && !(v.hang > 0) && Math.hypot(v.x - u.x, v.y - u.y) < r); }
function fx3(g, x, y, h, o) { g.world.puffs.add(new THREE.Vector3((x - g.CX) * S3, h, (y - g.CY) * S3), o); }
function nearestFoe(g, u, r, cone = -2) {
  let best = null, bd = 1e9;
  for (const v of liveFoes(g, u, r)) { const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1; if ((dx * u.face[0] + dy * u.face[1]) / d < cone) continue; if (d < bd) { bd = d; best = v; } }
  return best;
}
function cpuWantsSpecial(g, u) {
  const r = { battery: 120, charger: 260, remote: 260, earbud: 200, doodle: 220, crayon: 200, receipt: 95, bug: 220, moth: 110, seed: 90, coin: 95, clip: 160 }[u.char] || 120;
  const v = nearestFoe(g, u, r); if (!v) return false;
  if (['charger', 'earbud', 'bug', 'coin', 'doodle', 'clip'].includes(u.char)) { const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1; u.face = [dx / d, dy / d]; }
  if (u.char === 'doodle') return Math.hypot(v.x - u.x, v.y - u.y) > 120;
  return true;
}
function doSpecial(g, u, o) {
  const name = SPECIALS[u.char].name, P = u.pow || 1;
  popText(g, u, name + '!', COLORS[u.seat]); window.__specials = (window.__specials || 0) + 1; babble(u.char, 3);
  const push = (v, f, stun, knock) => { const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1; shove(v, dx / d * f * P, dy / d * f * P, u); v.hit = [dx / d, dy / d, 1.6]; if (stun && kbOf(v) > 0) { v.stun = Math.max(v.stun, stun); if (knock) v.knock = [dx / d, dy / d]; if (v.holding) releaseHeld(v, v.holding, 80); } };
  switch (u.char) {
    case 'battery': {        // ZAP: a shock ring around you
      for (const v of liveFoes(g, u, 130)) push(v, 360, 0.8, true);
      toyAct(u.toy, 'slam'); sfx('event'); SHAKE = Math.max(SHAKE, 8);
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; fx3(g, u.x + Math.cos(a) * 70, u.y + Math.sin(a) * 70, 0.6, { n: 3, col: '#fff6a0', glow: '#ffe020', size: 0.1, spread: 1.2, up: 1.5 }); }
      break;
    }
    case 'charger': {        // CORD LASSO: yank someone over
      const v = nearestFoe(g, u, 300, 0.1) || nearestFoe(g, u, 220);
      if (!v) { u.spCd = 1.2; break; }
      const dx = u.x - v.x, dy = u.y - v.y, d = Math.hypot(dx, dy) || 1; v.stun = Math.max(v.stun, 0.35);
      shove(v, dx / d * Math.min(760, d * 4.2), dy / d * Math.min(760, d * 4.2), u);
      g.cords = g.cords || []; g.cords.push({ a: u, b: v, t: 0.35 }); toyAct(u.toy, 'throw'); sfx('whoosh'); popText(g, v, 'YOINK!', '#fff');
      break;
    }
    case 'remote': {         // PAUSE: freeze the nearest foe
      const v = nearestFoe(g, u, 320);
      if (!v) { u.spCd = 1.2; break; }
      v.frozen = 1.1; v.mvx = v.mvy = v.kx = v.ky = 0; if (v.holding) releaseHeld(v, v.holding, 0);
      toyAct(u.toy, 'lunge'); sfx('tick'); popText(g, v, 'PAUSED', '#9fd8ff');
      fx3(g, v.x, v.y, 1.2, { n: 10, col: '#cfeaff', glow: '#5fb8ff', size: 0.1, spread: 1.5, up: 0.5 });
      break;
    }
    case 'earbud': {         // SOUNDWAVE: a cone push in front
      for (const v of liveFoes(g, u, 240)) { const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1; if ((dx * u.face[0] + dy * u.face[1]) / d > 0.35) push(v, 300 + 520 * (1 - d / 260), d < 110 ? 0.5 : 0, d < 110); }
      toyAct(u.toy, 'lunge'); sfx('whoosh');
      for (let k = 1; k <= 4; k++) fx3(g, u.x + u.face[0] * k * 50, u.y + u.face[1] * k * 50, 0.9, { n: 4 + k, col: '#e6d6ff', glow: '#a77bff', size: 0.08, spread: 0.6 * k, up: 0.4 });
      break;
    }
    case 'doodle': {         // ERASE: blink forward
      fx3(g, u.x, u.y, 0.8, { n: 12, col: '#ffffff', size: 0.12, spread: 1.5, up: 1 });
      u.x += u.face[0] * 150; u.y += u.face[1] * 150; u.kx = u.ky = 0; u.stun = 0;
      fx3(g, u.x, u.y, 0.8, { n: 12, col: '#c9d9ff', glow: '#2a55d0', size: 0.12, spread: 1.5, up: 1 });
      if (u.hist) u.hist.length = 0; toyAct(u.toy, 'slam'); sfx('dash');
      break;
    }
    case 'crayon': u.scribT = 2.6; toyAct(u.toy, 'lunge'); sfx('sel'); break;   // SCRIBBLE: a slippery trail
    case 'receipt': {        // PAPERCUT: spin hit all around
      for (const v of liveFoes(g, u, 100)) { push(v, 380, 0, false); v.daze = (v.daze || 0) + 1; v.dazeT = T; popText(g, v, 'SNIP!', '#fff'); }
      toyAct(u.toy, 'spin'); sfx('whoosh');
      break;
    }
    case 'bug': u.rollT = 1.0; toyAct(u.toy, 'roll'); sfx('dash'); break;            // ROLL UP: armored roll
    case 'moth': u.z = 2; u.vz = 620; u.jumping = true; u.kicked = false; u.floatT = 1.3; toyAct(u.toy, 'slam'); sfx('hop'); break;   // FLUTTER
    case 'seed': {           // ROOT: can't be moved
      u.rootT = 2.2; u.mvx = u.mvy = u.kx = u.ky = 0; toyAct(u.toy, 'slam'); sfx('thud');
      fx3(g, u.x, u.y, 0.1, { n: 12, col: '#8bd46a', size: 0.1, spread: 1.2, up: 0.6 });
      break;
    }
    case 'coin': {           // COIN TOSS: flip the toy in front into the air
      const v = nearestFoe(g, u, 110, 0);
      if (!v || kbOf(v) === 0) { u.spCd = 1.2; break; }
      v.z = 40; v.vz = 650; v.kx = u.face[0] * 260 * (v.kb || 1); v.ky = u.face[1] * 260 * (v.kb || 1); v.stun = 1.1; v.thrown = true; v.wasThrown = 1.2; v.lastHit = { u, t: T };
      if (v.holding) releaseHeld(v, v.holding, 0);
      toyAct(u.toy, 'throw'); sfx('coin'); popText(g, v, 'FLIP!', '#ffd23f');
      break;
    }
    case 'clip': u.z = 2; u.vz = 760; u.jumping = true; u.kicked = true; u.springLand = true; u.kx += u.face[0] * 380; u.ky += u.face[1] * 380; toyAct(u.toy, 'slam'); sfx('hop'); break;  // SPRING
  }
}
function springLand(g, u) {
  u.kicked = false;    // a spring lands on its feet
  for (const v of liveFoes(g, u, 125)) { const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1; shove(v, dx / d * 440 * (u.pow || 1), dy / d * 440 * (u.pow || 1), u); v.hit = [dx / d, dy / d, 1.8]; if (kbOf(v) > 0) { v.stun = Math.max(v.stun, 0.6); v.knock = [dx / d, dy / d]; } }
  SHAKE = Math.max(SHAKE, 10); sfx('thud'); popText(g, u, 'BOOM!', '#ffcf3a');
  fx3(g, u.x, u.y, 0.2, { n: 18, col: '#f6ead2', size: 0.15, spread: 3.5, up: 1.5 });
}
const SCRIB_GEO = new THREE.CircleGeometry(0.34, 14);
function addScribble(g, u) {
  g.scribs = g.scribs || [];
  const m = new THREE.Mesh(SCRIB_GEO, mat('#f07a20', { r: 0.4, cc: 0.9, em: '#f07a20', ei: 0.25 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = Math.random() * 6; m.position.set((u.x - g.CX) * S3, (u.toy ? u.toy.root.position.y : 0) + 0.03, (u.y - g.CY) * S3); m.scale.set(rand(0.8, 1.2), rand(0.5, 1), 1);
  g.world.scene.add(m); g.scribs.push({ x: u.x, y: u.y, t: 0, own: u, m });
}
function scribTick(g, dt) {
  if (!g.scribs || !g.scribs.length) return;
  for (const s of g.scribs) {
    s.t += dt; if (s.t > 5) { g.world.scene.remove(s.m); continue; }
    if (s.t > 4) s.m.scale.multiplyScalar(0.96);
    for (const v of g.us) if (v !== s.own && Math.abs(v.x - s.x) < 34 && Math.abs(v.y - s.y) < 34 && !(v.z > 0)) { if (!(v.slipT > 0)) popText(g, v, 'SLIP!', '#ffb070'); v.slipT = 0.35; }
  }
  g.scribs = g.scribs.filter(s => s.t <= 5);
}
function releaseHeld(holder, v, push = 0) {
  holder.holding = null; v.heldBy = null; v.esc = 0; v.grabCd = 0.4; holder.grabCd = 0.5;
  v.kx += holder.face[0] * push; v.ky += holder.face[1] * push; v.stun = Math.max(v.stun, 0.3);
}
function throwHeld(g, u, wind = 0) {
  const v = u.holding; if (!v) return;
  releaseHeld(u, v, 0); v.wasThrown = 1.2;
  const tp = (u.pow || 1) / (2 - (v.kb || 1));   // strong throwers throw far, light toys fly far
  const S = GS(u), wp = 1 + 0.9 * wind; v.kx = u.face[0] * 560 * tp * S.pow * wp; v.ky = u.face[1] * 560 * tp * S.pow * wp; v.z = 40; v.vz = S.vz * (1 + 0.3 * wind); v.thrower = u; v.throwPow = wp;
  if (wind > 0.6) { popText(g, u, 'GIANT SWING!', '#ffcf3a', 0.9); SHAKE = Math.max(SHAKE, 6); slowmo(0.15); crowd('ooh'); } v.stun = 1.0; v.thrown = true; v.lastHit = { u, t: T }; toyAct(u.toy, 'throw'); throwFx(g, u, v);
  recU(u, 'throws'); u.grabCd = 0.5; sfx('whoosh'); if (u.toy) toySquash(u.toy, -0.8); window.__throws = (window.__throws || 0) + 1;
  g.world.puffs.add(new THREE.Vector3((u.x - g.CX) * S3, 0.4, (u.y - g.CY) * S3), { n: 6, col: '#fff6e0', size: 0.1, spread: 1.5, up: 1 });
}
// CPU grabbing: grab someone near the edge, carry them toward where it hurts, then throw
function aiGrabLogic(g, u, dangerDir, nearEdge = () => true) {
  if (u.windT > 0) return true;
  if (u.holding) {
    const d = dangerDir(u.x, u.y);
    u.ai.dx = d[0]; u.ai.dy = d[1]; u.face = [d[0], d[1]];
    if (u.holdT > (u.ai.holdFor || (u.ai.holdFor = rand(0.6, 1.3)))) { u.ai.grab = true; u.ai.holdFor = 0; }
    return true;
  }
  for (const v of g.us) {
    if (v === u || !v.alive || v.falling || v.out >= 0 || v.heldBy || v.z > 0) continue;
    const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy);
    if (d < 72 && nearEdge(v) && !(v.hang > 0) && Math.random() < 0.07) { u.face = [dx / d, dy / d]; u.ai.dx = dx / d; u.ai.dy = dy / d; u.ai.grab = true; return true; }
  }
  return false;
}
// going over an edge: grab it and hang on (mash to climb back) unless you were thrown or stunned
function ringOut(g, u, slow = 0.45) {
  if (u.hang > 0) return;
  if (g.hangOK && !u.heldBy && u.stun < 0.8 && !(u.ko > 0) && !u.wasThrown && u.hangCd <= 0 && u.hist && u.hist.length) {   // a normal bump still lets you grab the edge; throws, haymakers and knock-outs don't
    window.__hangs = (window.__hangs || 0) + 1; u.hang = 1.7 * (1 + (u.boost || 0) * 3) * (u.hangM || 1); u.climb = 0; u.hangPos = [u.x, u.y]; ledgePlace(g, u); u.mvx = u.mvy = u.kx = u.ky = 0; u.z = 0; sfx('no');
    popText(g, u, SEATS[u.seat].cpu ? 'HANGING ON!' : 'MASH TO CLIMB!', '#ffffff'); crowd('ooh'); return;
  }
  knockOut(g, u); sfx('fall'); slowmo(slow);
}
function popText(g, u, text, col, size = 1) {
  g.pops = g.pops || [];
  let near = g.pops.filter(p => Math.hypot(p.x - u.x, p.y - u.y) < 120);
  while (near.length >= 3) { g.pops.splice(g.pops.indexOf(near[0]), 1); near = near.slice(1); }   // at most 3 words stacked in one spot
  near.forEach((p, k) => p.ofs = k * 30);
  g.pops.push({ x: u.x, y: u.y, text, col, t: 0, ofs: near.length * 30, size });
}
// who you'd punch or grab right now: the nearest toy roughly in front of you
function aimTarget(us, u, range = 110, cone = 0.3) {
  let best = null, bd = 1e9;
  for (const v of us) {
    if (v === u || !v.alive || v.falling || v.out >= 0 || v.heldBy || v.z > 30) continue;
    const dx = v.x - u.x, dy = v.y - u.y, d = Math.hypot(dx, dy) || 1;
    if (d > range) continue;
    const dot = (dx * u.face[0] + dy * u.face[1]) / d;
    if (dot < cone) continue;
    const score = d * (1.6 - dot);
    if (score < bd) { bd = score; best = v; }
  }
  return best;
}
// ---- cover: solid props in the arena. Toys bump off them, balls bounce off them, they block the fan's wind ----
function propMesh(kind, rpx) {
  const r = rpx * S3, g = new THREE.Group();
  if (kind === 'spool') { mk(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 1.1, 28), mat('#d6524a', { r: 0.7, sheen: 0.6 }), 0, 0.6, 0, g); for (const y of [0.04, 1.16]) mk(roundCyl(r, 0.1, 0.03, 32), mat('#c99a62', { r: 0.5, cc: 0.4 }), 0, y, 0, g); }
  if (kind === 'box') { mk(roundedBox(r * 1.7, 0.9, r * 1.2, 0.08), mat('#3d6fc0', { r: 0.6 }), 0, 0.45, 0, g); mk(roundedBox(r * 1.72, 0.12, r * 1.22, 0.04), mat('#f2c533', { r: 0.6 }), 0, 0.92, 0, g); }
  if (kind === 'eraser') { mk(roundedBox(r * 1.7, 0.8, r * 1.1, 0.2), mat('#f29bb5', { r: 0.85, cc: 0 }), 0, 0.4, 0, g); mk(roundedBox(r * 0.7, 0.82, r * 1.12, 0.2), mat('#6fa8dc', { r: 0.7 }), r * 0.5, 0.41, 0, g); }
  if (kind === 'cap') { mk(new THREE.CylinderGeometry(r, r * 1.03, 0.55, 40), mat('#3fb35a', { m: 0.5, r: 0.3, cc: 1 }), 0, 0.28, 0, g); }
  if (kind === 'book') { mk(roundedBox(r * 1.9, 1.1, r * 1.3, 0.05), mat(pick(['#c8423a', '#3f9a55', '#8a62d6']), { r: 0.6, cc: 0.2 }), 0, 0.55, 0, g); mk(roundedBox(r * 1.8, 0.95, r * 1.25, 0.04), mat('#f4efe2', { r: 0.9 }), 0.05, 0.55, 0, g); }
  if (kind === 'sharpener') { mk(roundedBox(r * 1.4, 0.8, r * 1.4, 0.1), mat('#c9ccd1', { m: 0.9, r: 0.3 }), 0, 0.4, 0, g); mk(new THREE.CylinderGeometry(r * 0.35, r * 0.35, 0.1, 20), mat('#222'), 0, 0.5, r * 0.7, g).rotation.x = Math.PI / 2; }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function addCover(g, list, y = 0) {
  g.obstacles = g.obstacles || [];
  for (const [kind, x, yy, r] of list) {
    const m = propMesh(kind, r); m.position.set((x - g.CX) * S3, y, (yy - g.CY) * S3); m.rotation.y = rand(-0.5, 0.5); g.world.scene.add(m);
    g.obstacles.push({ x, y: yy, r });
  }
}
function pushOutOfCover(g) {
  if (!g.obstacles || g.pr) return;
  for (const u of g.us) {
    if (!u.alive || u.falling || u.heldBy || u.out >= 0 || u.z > 50) continue;
    for (const o of g.obstacles) {
      const dx = u.x - o.x, dy = u.y - o.y, d = Math.hypot(dx, dy), min = o.r + (u.vr || u.r);   // keep the whole drawn toy out of cover, not just its bump circle
      if (d >= min || d < 0.001) continue;
      const nx = dx / d, ny = dy / d; u.x = o.x + nx * min; u.y = o.y + ny * min;
      const kn = u.kx * nx + u.ky * ny; if (kn < 0) { u.kx -= 1.6 * kn * nx; u.ky -= 1.6 * kn * ny; if (kn < -250) { u.stun = Math.max(u.stun, 0.4); u.knock = [nx, ny]; sfx('bump'); SHAKE = Math.max(SHAKE, 5); } }
      const mn = u.mvx * nx + u.mvy * ny; if (mn < 0) { u.mvx -= mn * nx; u.mvy -= mn * ny; }
    }
  }
}
// 1 in open wind, 0.15 behind cover (something between the fan and you)
function windCover(g, x, y) {
  if (!g.obstacles || !g.fanPos) return 1;
  const [fx, fy] = g.fanPos, vx = x - fx, vy = y - fy, L2 = vx * vx + vy * vy;
  for (const o of g.obstacles) {
    const t = ((o.x - fx) * vx + (o.y - fy) * vy) / L2; if (t <= 0 || t >= 1) continue;
    const px = fx + vx * t, py = fy + vy * t; if (Math.hypot(o.x - px, o.y - py) < o.r * 1.15) return 0.15;
  }
  return 1;
}
// one camera for every arena: frames all the toys, closer when they bunch up, wider when they spread out
function followCam(w, g) {
  if (!w.baseOff) { w.baseOff = w.cam.pos.clone().sub(w.cam.look); w.baseLook = w.cam.look.clone(); }
  if (finishFocus(w, g)) return;   // the finish: a slow-motion close-up on the winner
  const c = new THREE.Vector3(); let n = 0;
  for (const u of g.us) { if (!u.toy || !u.toy.root.visible || ((u.out >= 0 && !u.falling) || u.falling > 0.4) && !(u.fs && !u.fs.done && !u.fs.landed && u.toy.root.position.y > (u.fs.y0 || 0) - 1.6)) continue; c.add(u.toy.root.position); n++; }
  if (!n) return;
  c.divideScalar(n); c.y = Math.max(0, Math.min(c.y, 3));
  let spread = 0;
  for (const u of g.us) { if (!u.toy || !u.toy.root.visible || ((u.out >= 0 && !u.falling) || u.falling > 0.4) && !(u.fs && !u.fs.done && !u.fs.landed && u.toy.root.position.y > (u.fs.y0 || 0) - 1.6)) continue; const p = u.toy.root.position; spread = Math.max(spread, Math.hypot(p.x - c.x, (p.z - c.z) * 1.3)); }
  let k = clamp(0.62 + spread / 13, 0.66, 1.3);
  if (g.punchIn && (g.punchIn.t -= 1 / 60) > 0) { const p = g.punchIn; c.lerp(new THREE.Vector3((p.x - g.CX) * S3, 0, (p.y - g.CY) * S3), 0.35); k *= 0.82; }   // a quick punch-in on a big haymaker
  const look = new THREE.Vector3(lerp(w.baseLook.x, c.x, 0.85), c.y * 0.5 + w.baseLook.y * 0.5, lerp(w.baseLook.z, c.z, 0.85));
  camSmooth(w, look, look.clone().addScaledVector(w.baseOff, k * 1.12));   // eased, so the camera never jerks
}
function knockOut(g, u) {
  if (u.out >= 0) return; u.out = g.t; u.falling = 0.001; fallStart(g, u);
  crowd('cheer'); announce(u.fallEdge ? pick(['Ring out!', 'See ya!', 'Overboard!']) : pick(['Knockout!', 'Gone!', 'Out!']));
  // whoever knocked them out celebrates; everyone else gasps
  const h = u.lastHit && T - u.lastHit.t < 3 && u.lastHit.u !== u ? u.lastHit.u : null;
  recU(u, 'falls'); if (h) recU(h, 'knockoffs');
  const rl = h ? rivalLine(h.char, u.char) : null;
  if (h && h.toy && h.out < 0 && h.alive) { popText(g, h, rl ? rl[0] : pick(['GOTCHA!', 'BYE BYE!', 'SEE YA!']), COLORS[h.seat]); babble(h.char, 4); }
  if (u.fallEdge && !g.teams) fallShowStart(g, u);
  crowdReact(g, u, h && h.out < 0 ? h : null); replayStart(g, u);
}
function placesFrom(us) {         // survivors share 1st; the rest by how long they lasted
  const ranks = {}, surv = us.filter(u => u.out < 0);
  surv.forEach(u => ranks[u.seat] = 0);
  const outs = us.filter(u => u.out >= 0).sort((a, b) => b.out - a.out);
  let prev = null, prevPlace = 0;
  outs.forEach((u, i) => {
    let p = surv.length + i;
    if (prev && Math.abs(prev.out - u.out) < 0.05) p = prevPlace;
    if (!surv.length && i === 0) p = 0;
    ranks[u.seat] = p; prev = u; prevPlace = p;
  });
  return ranks;
}
// move a runner's toy to match the simulation
// where this toy's eyes go: toward the nearest rival, in the toy's own left/right
function lookAtRival(g, u) {
  let best = null, bd = 400; for (const v of g.us) { if (v === u || !v.alive || v.out >= 0) continue; const d = Math.hypot(v.x - u.x, v.y - u.y); if (d < bd) { bd = d; best = v; } }
  if (!best || !u.toy) return null;
  const a = Math.atan2(best.x - u.x, best.y - u.y) - u.toy.yaw;
  return [clamp(Math.sin(a), -1, 1), 0.1];
}
function syncToy(g, u, dt, y = 0, o = {}) {
  const t = u.toy; if (!t) return;
  if (!t.rag && window.CANNON && u.alive) { t.root.position.set((u.x - g.CX) * S3, y, (u.y - g.CY) * S3); toyTick(t, 1 / 60, {}); physToy(g.world, t, g.us.indexOf(u)); }
  if (!u.alive && !(u.fs && !u.fs.done)) { t.root.visible = false; return; }
  t.root.visible = true;
  if (u.wasThrown) u.wasThrown = Math.max(0, u.wasThrown - dt);
  // v4.15: a knocked-out toy is carried just above the carrier's own head (not a fixed height), so short arms still reach it
  const lift = u.heldBy ? (u.ko > 0 ? (HEADTOP[u.heldBy.char] || 1.3) * (u.heldBy.toy ? u.heldBy.toy.root.scale.y : 1) + 0.12 : GS(u.heldBy).lift) : u.hang > 0 ? -1.15 : (u.z || 0) * S3;
  t.root.position.set((u.x - g.CX) * S3, y + lift, (u.y - g.CY) * S3);
  if (!u.falling) u.lastY = y;
  introDrop(g, u, t);                         // dropping in during the countdown (show.js)
  const fsOn = fallShowPre(g, u, t, dt);      // falling off: the party-game show takes over
  if (u.hit) { toyHit(t, u.hit[0], u.hit[1], u.hit[2]); u.hit = null; }
  if (u.knock) { knockDown(t, u.knock[0], u.knock[1], u.stun); if (t.rag) t.rag.knock = u.knock; u.knock = null; }
  if (u.thrown) { knockDown(t, u.face[0], u.face[1], 1.0); if (t.rag) t.rag.knock = [u.face[0] * 1.6, u.face[1] * 1.6]; t.spin = 0; u.thrown = false; }
  t.spin = 0;
  const mv = Math.hypot(u.mvx, u.mvy), limp = u.heldBy || (u.stun > 0 && !(u.dizzy > 0)) ? 1 : 0;
  if (u.frozen > 0) { ragState(t, { limp: false, floorY: y }); u.ring.visible = true; return; }
  // the end of the minigame: winners dance, the last place sulks (passed into toyTick so the limbs follow the body)
  const endWorst = g.done && g.ranks ? Math.max(...Object.values(g.ranks)) : 0, endR = g.done && g.ranks ? g.ranks[u.seat] : -1;
  const endDance = endR === 0 && u.out < 0, endLose = endR === endWorst && endWorst > 0 && !u.falling;
  t.persona = typeof G !== 'undefined' && G && G.players && G.players[u.seat] ? G.players[u.seat].moodState : null;
  const downNow = !!u.falling || !!u.heldBy || (u.stun > 0.05 && !(u.dizzy > 0)) || (u.z > 0 && !u.jumping);
  if (u.wasDown && !downNow && !u.falling && u.alive && u.out < 0) {     // just got back up: in its own style
    toyAct(t, 'getup'); if (Math.random() < 0.4) popText(g, u, GETUP_LINE[u.char], '#e9e4ff', 0.65);
    if (u.char === 'charger') babble('charger', 2);
    friendGetup(g, u);
  }
  u.wasDown = downNow;
  // where this toy's hands should be: on the toy it holds, on the toy it's hitting, or lunging out for a grab
  const loc = p => t.root.worldToLocal(p.clone());
  const mid = (v, k) => v.toy.root.position.clone().setY(v.toy.root.position.y + (HEADTOP[v.toy.id] || 1.3) * k * v.toy.root.scale.y);   // a point on their body by height
  if (u.holding && t.down > 0) t.down = 0;   // a toy carrying someone is on its feet, hands on them
  t.holdTo = u.holding && u.holding.toy && !t.rag?.limp ? loc(mid(u.holding, u.holding.ko > 0 || GS(u).lift > 1.4 ? 0.1 : 0.42)) : null;   // overhead: hands under them   // overhead: hands under them
  u.strikeT = (u.strikeT || 0) - dt; u.grabReachT = (u.grabReachT || 0) - dt;
  t.strikeTo = u.strikeT > 0 && u.strikeAt ? loc(u.strikeAt.toy && u.strikeAt.toy.root.visible ? mid(u.strikeAt, 0.45) : new THREE.Vector3((u.x + u.face[0] * 70 - g.CX) * S3, (u.lastY || 0) + 0.7, (u.y + u.face[1] * 70 - g.CY) * S3)) : null;
  t.strikeSide = t.punchSide || 1; t.grabFwd = u.grabReachT > 0 && !u.holding;
  setMood(t, o.mood || (u.falling ? 'shock' : u.heldBy ? 'shock' : u.dizzy > 0 ? 'sad' : u.stun > 0 ? 'ko' : u.holding ? 'big' : u.dashT > 0 ? 'grit' : 'happy'));
  toyTick(t, dt, { moving: mv > 30 && !u.falling && !limp, speed: clamp(mv / 270, 0, 1), face: u.heldBy ? Math.atan2(-u.heldBy.face[0], -u.heldBy.face[1]) : Math.atan2(u.face[0], u.face[1]), flail: (!!u.falling && !(fsOn && u.fs.phase === 0)) || o.flail || !!u.teeter || (u.heldBy && !(u.heldBy.char === 'receipt' && u.heldT < 1.1) && Math.sin(T * 9) > 0), cheer: o.cheer || u.hang > 0 || (fsOn && u.fs.phase === 0 && u.fs.t > 0.22) || !!(u.holding && (u.holding.ko > 0 || GS(u).lift > 1.4)),   // arms up when carrying someone overhead; a wrapped-up toy can't flail carry: !!u.holding || u.kickT > 0, limp, dizzy: u.dizzy > 0,
    punch: u.punchT > 0 && !!u.weapon, dash: u.dashT > 0 && !u.rollT, air: u.z > 0 && !u.heldBy, hang: u.hang > 0, brace: !!o.brace || (u.windy > 40 && u.windy <= 150 && !limp) || (g.quake > 0 && !limp), look: lookAtRival(g, u), dance: endDance ? DANCE[u.char] : null, lose: endLose, fight: !!g.grabGame, ...reactFlags(g, u) });
  dodgeLook(u, t);                                           // the dodge roll's flip (combat.js)
  if (u.hang > 0 || u.teeter) setMood(t, 'shock');
  if (g.done && g.ranks) {               // the end: winners dance and say their line, the last place does its own sulk
    const worst = Math.max(...Object.values(g.ranks)), r = g.ranks[u.seat];
    if (r === 0 && u.out < 0) setMood(t, 'big');
    if (!u.endLine && (r === 0 || (r === worst && worst > 0))) { u.endLine = true; popText(g, u, r === 0 ? WINLINE[u.char] : LOSELINE[u.char], r === 0 ? '#ffe680' : '#c8c0d8', 0.8); babble(u.char, r === 0 ? 6 : 3); }
  }
  if (fsOn) { fallShowRag(u, t); u.ring.visible = false; return; }
  ragState(t, { limp: !!u.falling || !!u.heldBy || (u.stun > 0.05 && !(u.dizzy > 0)) || (u.z > 0 && !u.jumping) || (u.out >= 0 && !u.falling && g.teams != null),
    held: !!u.heldBy, air: u.z > 0 || !!u.heldBy, floorY: (u.falling || u.hang > 0) ? null : y });
  u.ring.visible = !u.falling && u.out < 0 && !u.heldBy && !(u.z > 0) && !(u.hang > 0);
}
function drawLabels(g) {
  // a ring under whoever each person would hit or grab
  if (g.grabGame) for (const u of g.us) {
    if (SEATS[u.seat].cpu || !u.alive || u.out >= 0 || u.holding || u.heldBy || u.stun > 0) continue;
    const tg = aimTarget(g.us, u, 120, 0.25); if (!tg || !tg.toy) continue;
    const q = tg.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 0.05, q.z)), [, sy2] = toScreen(new THREE.Vector3(q.x, q.y + 0.05, q.z + 0.6));
    const rx = 34 + Math.sin(T * 10) * 3, ry = Math.max(8, Math.abs(sy2 - sy) * 0.9);
    ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = COLORS[u.seat]; ctx.setLineDash([12, 7]); ctx.lineDashOffset = -T * 40;
    ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
  introDraw(g); if (g.done) { loserGag(g); loserTick(g); }
  flashDraw(g); sweepDraw(g); hazardDraw(g); fxDraw(g); pickupDraw(g); clobberDraw(g); combatDraw(g); fallDraw(g); fallShowDraw(g); if (!PAUSE) ghostTick(g, 1 / 60); ghostDraw(g); replayDraw(g);
  g.pops = (g.pops || []).filter(p => (p.t += 1 / 60) < 0.7);
  for (const p of g.pops) { const [sx, sy] = toScreen(new THREE.Vector3((p.x - g.CX) * S3, 2.6 + p.t * 2, (p.y - g.CY) * S3)); const sc = 1 + Math.max(0, 0.25 - p.t) * 2; txt(p.text, sx, sy - (p.ofs || 0), 26 * sc * (p.size || 1), p.col, 'center', 7); }
  for (const u of g.us) if (u.hang > 0 && u.toy) { const q = u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(q.x, q.y + 2.2, q.z)); rr(sx - 40, sy - 6, 80, 12, 6); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill(); rr(sx - 40, sy - 6, 80 * Math.min(1, u.climb / Math.max(3, 6 - (u.hold || 0))), 12, 6); ctx.fillStyle = '#7dff8a'; ctx.fill(); }
  for (const c of (g.cords || [])) {
    c.t -= 1 / 60; if (!c.a.toy || !c.b.toy) continue;
    const [ax, ay] = toScreen(c.a.toy.root.position.clone().setY(c.a.toy.root.position.y + 0.8)), [bx, by] = toScreen(c.b.toy.root.position.clone().setY(c.b.toy.root.position.y + 0.8));
    ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = '#f4f3ee'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 30, bx, by); ctx.stroke(); ctx.restore();
  }
  if (g.cords) g.cords = g.cords.filter(c => c.t > 0);
  for (const u of g.us) {
    if (!u.alive || u.falling || !u.toy || u.out >= 0) continue;
    const p = u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(p.x, p.y + 2.4, p.z));
    tagDraw(u, sx, sy);
    if (!SEATS[u.seat].cpu && u.spCd != null && !g.noSpecial) {       // the special meter: fills up, then says RB
      const cd = SPECIALS[u.char].cd, k = clamp(1 - u.spCd / cd, 0, 1), [mx, my] = toScreen(new THREE.Vector3(p.x, p.y - 0.05, p.z + 0.85));
      ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(mx, my, 11, 0, 7); ctx.stroke();
      ctx.strokeStyle = k >= 1 ? '#ffe680' : COLORS[u.seat]; ctx.beginPath(); ctx.arc(mx, my, 11, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke(); ctx.restore();
      if (k >= 1) txt('RB', mx, my + 1, 10 + Math.sin(T * 8), '#fff', 'center', 3);
    }
    if (u.frozen > 0) txt('⏸', sx, sy + 26, 26, '#9fd8ff', 'center', 5);
    if (u.rootT > 0) txt('🌱', sx + 24, sy + 6, 18, '#9be37a', 'center', 0);
    if (u.dizzy > 0) for (let k = 0; k < 3; k++) { const a = T * 6 + k * 2.1; txt('★', sx + Math.cos(a) * 22, sy + 18 + Math.sin(a) * 7, 16, '#ffd23f', 'center', 3); }
  }
}
function floorPlane(w, h, tex, y = 0, col = '#ffffff') {
  const m = mk(new THREE.PlaneGeometry(w, h), mat(col, { r: 0.75, cc: 0.15, map: tex }), 0, y, 0, null, false);
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
function woodWalls(world, w, h, height = 0.9) {
  const wood = mat('#8a5a34', { r: 0.6, cc: 0.2, map: woodTex('#8a5a34', 'rgba(50,25,10,0.35)', [4, 1]) });
  for (const [ww, d, x, z] of [[w + 1, 0.5, 0, -h / 2 - 0.25], [w + 1, 0.5, 0, h / 2 + 0.25], [0.5, h, -w / 2 - 0.25, 0], [0.5, h, w / 2 + 0.25, 0]])
    mk(roundedBox(ww, height, d, 0.12), wood, x, 0, z, world.scene);
}

const MINIS = {};

// ---------- Spinning Fidget (ring-out) ----------
MINIS.fidget = {
  name: 'Spinning Fidget', kind: 'RING-OUT',
  how: 'Stay on the fidget spinner. It spins faster and faster. Shove the others, or grab one and throw them off. Last one on wins.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dash']],
  create(seats) {
    const CX = 640, CY = 392, HUB = 200, L = 340, HW = 85, LOBE = 125;
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 11.5, 9.2], look: [0, -0.4, 0.5], shadowBox: 13, fog: [16, 34], sunPos: [5, 14, 7] });
    const g = { hangOK: true, CX, CY, world, t: 0, th: -Math.PI / 2, w: 0.45, dir: 1, flipped: false, sudden: false, limit: 45, done: false, ranks: null, banner: null, us: [] };
    const n = seats.length;
    seats.forEach((s, i) => { const a = -Math.PI / 2 + Math.PI / 4 + i * 2 * Math.PI / n; g.us.push(makeRunner(s, CX + Math.cos(a) * 130, CY + Math.sin(a) * 130)); });
    g.us.forEach(u => u.dashCd = 2.5);
    world.scene.add(floorPlane(80, 80, woodTex('#8a5a32', 'rgba(50,25,10,0.4)', [6, 6]), -7));
    const spin = new THREE.Group(); world.scene.add(spin);
    const plastic = mat('#14a99a', { r: 0.3, cc: 1 }), hot = mat('#ff6a55', { r: 0.25, cc: 1 }), metal = mat('#c9d1d8', { m: 1, r: 0.2 }), dark = mat('#4b5560', { m: 0.6, r: 0.35 });
    const parts = [], Hh = 0.42;
    parts.push(mk(new THREE.CylinderGeometry(HUB * S3, HUB * S3, Hh, 64), plastic, 0, -Hh / 2, 0, spin));
    for (let k = 0; k < 3; k++) {
      const arm = new THREE.Group(); arm.rotation.y = -k * 2 * Math.PI / 3; spin.add(arm);
      parts.push(mk(roundedBox(L * S3, Hh, HW * 2 * S3, 0.12), plastic, L * S3 / 2, -Hh / 2, 0, arm));
      parts.push(mk(new THREE.CylinderGeometry(LOBE * S3, LOBE * S3, Hh, 48), plastic, L * S3, -Hh / 2, 0, arm));
      mk(new THREE.CylinderGeometry(0.82, 0.82, 0.08, 40), dark, L * S3, 0.02, 0, arm);
      mk(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 40), metal, L * S3, 0.04, 0, arm);
    }
    mk(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 40), dark, 0, 0.02, 0, spin);
    mk(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 40), metal, 0, 0.05, 0, spin);
    addToys(g);
    const margin = (x, y, th = g.th) => {
      const dx = x - CX, dy = y - CY; let m = HUB - Math.hypot(dx, dy);
      for (let k = 0; k < 3; k++) {
        const a = th + k * 2 * Math.PI / 3, ax = Math.cos(a), ay = Math.sin(a);
        const t = clamp(dx * ax + dy * ay, 0, L);
        m = Math.max(m, HW - Math.hypot(dx - ax * t, dy - ay * t), LOBE - Math.hypot(dx - ax * L, dy - ay * L));
      }
      return m;
    };
    g.edgeDist = u => margin(u.x, u.y);   // for the edge warning and the CPUs
    const ai = u => {
      if (g.t > 4 && aiGrabLogic(g, u, (x, y) => { const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; }, v => margin(v.x, v.y) < 75)) return;
      const foes = g.us.filter(o => o !== u && o.alive && !o.falling);
      let best = [0, 0], bs = -1e9;
      const here = margin(u.x, u.y);
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a), nx = u.x + dx * 80, ny = u.y + dy * 80;
        const mg = margin(nx, ny, g.th + g.w * g.dir * 0.3);
        let sc = Math.min(mg, 60) * 2 - Math.hypot(nx - CX, ny - CY) * 0.12 * g.w;
        if (mg < 10) sc -= 400;
        for (const f of foes) { const d = Math.hypot(f.x - nx, f.y - ny); if (here > 35) sc += Math.max(0, 140 - d) * 0.35; }
        sc += rand(0, 12);
        if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
      for (const f of foes) {
        const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy);
        if (g.t > 2.5 && d < 92 && here > 32 && margin(f.x, f.y) < 70 && Math.random() < 0.22) { u.ai.dx = dx / d; u.ai.dy = dy / d; u.face = [dx / d, dy / d]; u.ai.dash = true; break; }
      }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      g.w = Math.min(2.9, 0.45 + g.t * 0.065);
      if (!g.flipped && g.t > 15) { g.flipped = true; g.dir = -1; g.banner = { text: 'REVERSE!', t: 1.4 }; sfx('whoosh'); SHAKE = 8; }
      if (!g.sudden && g.t > 25) { g.sudden = true; g.banner = { text: 'HOLD ON!', t: 1.4 }; sfx('whoosh'); parts.forEach(p => p.material = hot); }
      const ang = g.w * g.dir * dt; g.th += ang;
      const c = Math.cos(ang), s = Math.sin(ang);
      for (const u of g.us) {
        if (!u.alive || u.falling) continue;
        const dx = u.x - CX, dy = u.y - CY, r = Math.hypot(dx, dy) || 1;
        u.x = CX + dx * c - dy * s; u.y = CY + dx * s + dy * c;
        if (u.hang > 0) for (const P of [u.hangPos, u.hangEdge]) if (P) { const px = P[0] - CX, py = P[1] - CY; P[0] = CX + px * c - py * s; P[1] = CY + px * s + py * c; }   // hanging on, spinning with the arm
        const cf = g.w * g.w * r * (0.3 + Math.max(0, g.t - 25) * 0.045) * 0.68 * dt; u.kx += dx / r * cf * kbOf(u); u.ky += dy / r * cf * kbOf(u);
      }
      stepRunners(g, dt, ai, { grab: true, noPunch: true });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x += u.kx * dt * 0.5; u.y += u.ky * dt * 0.5; if (u.falling > 1.1) u.alive = false; continue; }
        if (margin(u.x, u.y) < -6 && !(u.z > 0) && !u.heldBy && !(u.hang > 0)) ringOut(g, u, 0.5);
      }
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => {
      spin.rotation.y = -g.th;
      let cx = 0, cz = 0, n = 0;
      for (const u of g.us) {
        const f = u.falling;
        syncToy(g, u, dt, f ? -0.5 * 16 * f * f : 0);
        if (u.alive && !f) { cx += (u.x - CX) * S3; cz += (u.y - CY) * S3; n++; }
      }
      if (n) { cx /= n; cz /= n; }
      world.cam.look.set(cx * 0.25, -0.4, 0.5 + cz * 0.25);
      world.cam.pos.set(cx * 0.25, 11.5 - (g.sudden ? 1.2 : 0), 9.2 + cz * 0.25 - (g.sudden ? 1 : 0));
    };
    g.draw = () => {
      drawLabels(g);
      if (g.banner) txt(g.banner.text, W / 2, 140, 64, '#ffd23f', 'center', 10);
      txt('SPIN ' + Math.round(g.w / 2.9 * 100) + '%', W - 30, H - 30, 22, '#fff', 'right', 5);
    };
    return g;
  },
};

// ---------- Vacuum Cleaner (survive the stage) ----------
MINIS.vacuum = {
  name: 'Vacuum Cleaner', kind: 'SURVIVE',
  how: 'Someone is vacuuming the drawer! Stay out of the nozzle\'s path. It pulls you in when you get close. Dash to break free. Grab someone and throw them in. Last one left wins.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const FW = 1560, FH = 820, CX = 640, CY = 400, FX = CX - FW / 2, FY = CY - FH / 2;
    const world = makeWorld({ bg: '#2a1a0e', camPos: [0, 16.5, 12.5], look: [0, 0, 1.0], shadowBox: 22, sunPos: [6, 18, 8] });
    const g = { CX, CY, world, t: 0, limit: 40, done: false, ranks: null, us: [], heads: [], warn: [], next: 1.6 };
    const n = seats.length;
    seats.forEach((s, i) => g.us.push(makeRunner(s, FX + FW * (i + 1) / (n + 1), FY + FH / 2)));
    world.scene.add(floorPlane(FW * S3, FH * S3, woodTex('#d9b27c', 'rgba(120,80,40,0.28)', [4, 2])));
    world.scene.add(floorPlane(80, 80, woodTex('#6b4428', 'rgba(40,20,8,0.4)', [8, 8]), -0.9));
    woodWalls(world, FW * S3, FH * S3);
    for (let i = 0; i < 40; i++) { const m = mk(GEO.sphereLo, mat('#8c7c6c', { r: 1, cc: 0, sheen: 1 }), rand(-10, 10), 0.03, rand(-5.3, 5.3), world.scene, false); m.scale.set(0.08, 0.03, 0.08); }
    addToys(g);
    const PULL = 240, BAR = 20;
    const nearest = (h, x, y) => h.axis === 'x' ? [h.pos, clamp(y, h.c - h.span, h.c + h.span)] : [clamp(x, h.c - h.span, h.c + h.span), h.pos];
    const danger = (x, y, ahead) => {
      let d = 0;
      for (const h of g.heads) { const [px, py] = nearest({ ...h, pos: h.pos + h.dir * h.speed * ahead }, x, y), dd = Math.hypot(x - px, y - py); if (dd < PULL + 60) d += (PULL + 60 - dd) * 3; }
      for (const w of g.warn) { if (w.axis === 'x' ? Math.abs(y - w.c) < w.span + 40 : Math.abs(x - w.c) < w.span + 40) d += 120; }
      return d;
    };
    const towardVac = (x, y) => { let best = null, bd = 1e9; for (const h of g.heads) { const [px, py] = nearest(h, x, y), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [px - x, py - y]; } } if (!best) return [Math.random() - 0.5, Math.random() - 0.5]; const d = Math.hypot(...best) || 1; return [best[0] / d, best[1] / d]; };
    const ai = u => {
      if (g.t > 4 && g.heads.length && danger(u.x, u.y, 0.3) < 150 && aiGrabLogic(g, u, towardVac, v => danger(v.x, v.y, 0.3) > 150)) return;
      let best = [0, 0], bs = -1e9;
      for (let k = 0; k < 17; k++) {
        const a = k * Math.PI / 8, dx = k === 16 ? 0 : Math.cos(a), dy = k === 16 ? 0 : Math.sin(a);
        const nx = clamp(u.x + dx * 110, FX + 30, FX + FW - 30), ny = clamp(u.y + dy * 110, FY + 30, FY + FH - 30);
        const sc = -danger(nx, ny, 0.45) - Math.hypot(nx - CX, ny - CY) * 0.05 + rand(0, 20);
        if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
      if (u.pulled > 600 && (best[0] || best[1]) && Math.random() < 0.7) { u.face = best; u.ai.dash = true; }
      else for (const f of g.us) {
        if (f === u || !f.alive || f.falling) continue;
        const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy);
        if (d < 90 && danger(f.x, f.y, 0.2) > 200 && danger(u.x, u.y, 0.3) < 60 && Math.random() < 0.4) { u.face = [dx / d, dy / d]; u.ai.dash = true; break; }
      }
    };
    const red = mat('#e0483a', { r: 0.3, cc: 1 }), black = mat('#1d1d20', { r: 0.8 }), hose = mat('#3f4652', { r: 0.5, cc: 0.4 });
    const spawn = () => {
      const axis = Math.random() < 0.55 ? 'x' : 'y', dir = Math.random() < 0.5 ? 1 : -1, span = Math.min(330, 140 + g.t * 5);
      const c = axis === 'x' ? rand(FY + span * 0.5, FY + FH - span * 0.5) : rand(FX + span * 0.5, FX + FW - span * 0.5);
      const plane = mk(new THREE.PlaneGeometry(axis === 'x' ? FW * S3 : span * 2 * S3, axis === 'x' ? span * 2 * S3 : FH * S3),
        new THREE.MeshBasicMaterial({ color: '#ff3b2a', transparent: true, opacity: 0.2, depthWrite: false }),
        axis === 'x' ? 0 : (c - CX) * S3, 0.04, axis === 'x' ? (c - CY) * S3 : 0, world.scene, false);
      plane.rotation.x = -Math.PI / 2;
      g.warn.push({ axis, dir, span, c, t: 1.0, speed: 180 + g.t * 7, plane });
    };
    const makeHead = h => {
      const grp = new THREE.Group(); world.scene.add(grp);
      const len = h.span * 2 * S3;
      mk(roundedBox(0.9, 0.75, len, 0.2), red, 0, 0.42, 0, grp);
      mk(new THREE.BoxGeometry(0.08, 0.3, len - 0.3), black, 0.46, 0.2, 0, grp);
      mk(new THREE.CylinderGeometry(0.32, 0.32, 30, 20), hose, -15.4, 0.55, 0, grp).rotation.z = Math.PI / 2;
      h.rings = []; for (let k = 0; k < 12; k++) { const r = mk(new THREE.TorusGeometry(0.34, 0.05, 6, 20), hose, -1.2 - k * 1.2, 0.55, 0, grp); r.rotation.y = Math.PI / 2; h.rings.push(r); }
      grp.rotation.y = h.axis === 'x' ? (h.dir > 0 ? 0 : Math.PI) : (h.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
      h.mesh = grp;
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.next -= dt;
      if (g.next <= 0) { spawn(); if (g.t > 22 && Math.random() < 0.5) spawn(); g.next = Math.max(1.0, 2.5 - g.t * 0.05); }
      g.warn = g.warn.filter(w => {
        w.t -= dt; if (w.t > 0) return true;
        world.scene.remove(w.plane);
        const start = w.axis === 'x' ? (w.dir > 0 ? FX - 80 : FX + FW + 80) : (w.dir > 0 ? FY - 80 : FY + FH + 80);
        const h = { axis: w.axis, dir: w.dir, span: w.span, c: w.c, speed: w.speed, pos: start }; makeHead(h); g.heads.push(h); sfx('suck'); return false;
      });
      for (const h of g.heads) h.pos += h.dir * h.speed * dt;
      g.heads = g.heads.filter(h => { const ok = h.axis === 'x' ? h.pos > FX - 160 && h.pos < FX + FW + 160 : h.pos > FY - 160 && h.pos < FY + FH + 160; if (!ok) world.scene.remove(h.mesh); return ok; });
      for (const u of g.us) {
        u.pulled = 0;
        if (!u.alive || u.falling || u.heldBy) continue;
        for (const h of g.heads) {
          const [px, py] = nearest(h, u.x, u.y), dx = px - u.x, dy = py - u.y, d = Math.hypot(dx, dy) || 1;
          if (d < PULL) { const f = 1500 * Math.pow(1 - d / PULL, 1.4); u.kx += dx / d * f * dt * kbOf(u); u.ky += dy / d * f * dt * kbOf(u); u.pulled += f; u.pulledNow = f; }
          if (d < u.r * 0.6 + BAR) { knockOut(g, u); u.sx = px; u.sy = py; vacuumGrab(g, u, h, () => nearest(h, u.sx, u.sy)); slowmo(0.4); break; }
        }
      }
      stepRunners(g, dt, ai, { grab: true });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x = lerp(u.x, u.sx, 0.2); u.y = lerp(u.y, u.sy, 0.2); if (u.falling > 0.6) u.alive = false; continue; }
        if (u.x < FX + u.vr) { u.x = FX + u.vr; u.kx = Math.abs(u.kx) * 0.5; } if (u.x > FX + FW - u.vr) { u.x = FX + FW - u.vr; u.kx = -Math.abs(u.kx) * 0.5; }
        if (u.y < FY + u.vr) { u.y = FY + u.vr; u.ky = Math.abs(u.ky) * 0.5; } if (u.y > FY + FH - u.vr) { u.y = FY + FH - u.vr; u.ky = -Math.abs(u.ky) * 0.5; }
      }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    const camBase = { pos: world.cam.pos.clone(), look: world.cam.look.clone() };
    world.tick = dt => {
      // a quick zoom in on whoever is being slurped up, then back out
      const sl = g.us.filter(u => u.fs && u.fs.vac && !u.fs.done && u.fs.t < 1.5).sort((a, b) => a.fs.t - b.fs.t)[0];
      if (sl && !g.done) { const [mx, my] = sl.fs.mouth(), lk = new THREE.Vector3((mx - CX) * S3, 0.3, (my - CY) * S3); world.cam.look.copy(lk); world.cam.pos.copy(lk).add(new THREE.Vector3(0, 6.2, 5.0)); }
      else if (!g.done) { world.cam.look.copy(camBase.look); world.cam.pos.copy(camBase.pos); }
      for (const w of g.warn) w.plane.material.opacity = 0.16 + 0.14 * Math.sin(T * 18);
      for (const h of g.heads) {
        h.mesh.position.set(h.axis === 'x' ? (h.pos - CX) * S3 : (h.c - CX) * S3, 0, h.axis === 'x' ? (h.c - CY) * S3 : (h.pos - CY) * S3);
        if (Math.random() < dt * 30) {
          const off = rand(-h.span, h.span) * S3, ahead = rand(1, 3.5), p = h.mesh.position;
          const v = h.axis === 'x' ? new THREE.Vector3(p.x + h.dir * ahead, 0.15, p.z + off) : new THREE.Vector3(p.x + off, 0.15, p.z + h.dir * ahead);
          world.puffs.add(v, { n: 1, col: '#e9dcc8', size: 0.07, spread: 0.2, up: 0.4, life: 0.4, grav: 0, grow: 0.2 });
        }
      }
      for (const u of g.us) {
        syncToy(g, u, dt, u.falling ? u.falling * 0.6 : 0, { mood: u.falling || u.pulled > 400 ? 'shock' : null, flail: u.pulled > 400 });
      }
    };
    g.draw = () => drawLabels(g);
    return g;
  },
};

// ---------- Soap Bar Slide (ring-out, slippery) ----------
MINIS.soap = {
  name: 'Soap Bar Slide', kind: 'RING-OUT',
  how: 'Everyone is on a wet bar of soap in the sink. It is slippery, it tips toward the heavy side, and it dissolves as you play. Shove the others into the water.',
  controls: [['stick', 'Slide'], ['A', 'Jump'], ['X', 'Punch (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const K = AK(seats), CX = 640, CY = 400, HX0 = 480 * K, HY0 = 230 * K;
    const world = makeWorld({ bg: '#9fc4cf', sky: '#ffffff', ground: '#7aa3b0', camPos: camK([0, 11.5, 10], K), look: camK([0, 0, 0.4], K), shadowBox: 15 * K, sunPos: [4, 16, 8] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 45, done: false, ranks: null, us: [], hx: HX0, hy: HY0, tx: 0, ty: 0, banner: null };
    const n = seats.length;
    seats.forEach((s, i) => g.us.push(makeRunner(s, CX + (i - (n - 1) / 2) * 190, CY + (i % 2 ? 70 : -70))));
    g.us.forEach(u => u.dashCd = 2);
    const water = mk(new THREE.PlaneGeometry(60, 60), new THREE.MeshPhysicalMaterial({ color: '#7fc8dd', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }), 0, -0.55, 0, world.scene, false);
    water.rotation.x = -Math.PI / 2;
    world.scene.add(floorPlane(60, 60, null, -2.4, '#e9f1f3'));
    const rim = mk(new THREE.TorusGeometry(18, 1.4, 16, 96), mat('#f7fbfc', { r: 0.15, cc: 1 }), 0, -0.4, 0, world.scene); rim.rotation.x = Math.PI / 2; rim.scale.set(1, 0.62, 1);
    const bar = new THREE.Group(); world.scene.add(bar);
    const soap = mk(roundedBox(HX0 * 2 * S3, 0.9, HY0 * 2 * S3, 0.4, 4), mat('#f6c3d6', { r: 0.18, cc: 1, sheen: 0.4 }), 0, -0.45, 0, bar);
    const label = mk(new THREE.PlaneGeometry(3.2, 1.2), mat('#ffffff', { r: 0.4, op: 0.55, map: canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#f6c3d6'; x.fillRect(0, 0, w, h); x.fillStyle = '#e28bb0'; x.font = 'bold 64px sans-serif'; x.textAlign = 'center'; x.fillText('SUDS', w / 2, 70); }) }), 0, 0.005, 0, bar, false);
    label.rotation.x = -Math.PI / 2;
    const bubbleM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, transparent: true, opacity: 0.35, clearcoat: 1 });
    const bubbles = [];
    for (let i = 0; i < 26; i++) { const b = mk(GEO.sphere, bubbleM, 0, -0.5, 0, world.scene, false); b.userData = { a: rand(0, 7), r: rand(0.95, 1.15), s: rand(0.08, 0.22) }; bubbles.push(b); }
    addToys(g);
    const margin = (x, y) => Math.min(g.hx - Math.abs(x - CX), g.hy - Math.abs(y - CY));
    g.edgeDist = u => margin(u.x, u.y);   // for the edge warning and the CPUs
    const ai = u => {
      if (g.t > 4 && aiGrabLogic(g, u, (x, y) => { const ex = g.hx - Math.abs(x - CX), ey = g.hy - Math.abs(y - CY); return ex < ey ? [Math.sign(x - CX) || 1, 0] : [0, Math.sign(y - CY) || 1]; }, v => margin(v.x, v.y) < 100)) return;
      const foes = g.us.filter(o => o !== u && o.alive && !o.falling && o.out < 0);
      let best = [0, 0], bs = -1e9; const here = margin(u.x, u.y);
      for (let k = 0; k < 17; k++) {
        const a = k * Math.PI / 8, dx = k === 16 ? 0 : Math.cos(a), dy = k === 16 ? 0 : Math.sin(a);
        const nx = u.x + dx * 70 + (u.kx + u.mvx) * 0.35, ny = u.y + dy * 70 + (u.ky + u.mvy) * 0.35;
        let sc = Math.min(margin(nx, ny), 90) * 2 - Math.abs(nx - CX) * 0.15 * (Math.sign(nx - CX) === Math.sign(g.tx) ? 1.5 : 0.5);
        if (margin(nx, ny) < 15) sc -= 500;
        for (const f of foes) { const d = Math.hypot(f.x - nx, f.y - ny); if (here > 60) sc += Math.max(0, 130 - d) * 0.25; }
        sc += rand(0, 10); if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
      for (const f of foes) { const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy); if (g.t > 3 && d < 100 && here > 50 && margin(f.x, f.y) < 90 && Math.random() < 0.22) { u.face = [dx / d, dy / d]; u.ai.dash = true; break; } }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      const shrink = clamp((g.t - 8) / 28, 0, 1) * 0.6;
      if (shrink > 0 && !g.melting) { g.melting = true; g.banner = { text: 'IT\'S DISSOLVING!', t: 1.4 }; sfx('whoosh'); }
      g.hx = HX0 * (1 - shrink); g.hy = HY0 * (1 - shrink * 0.6);
      let ax = 0, ay = 0, c = 0;
      for (const u of g.us) if (u.alive && !u.falling) { ax += u.x - CX; ay += u.y - CY; c++; }
      const ttx = c ? clamp(ax / c / g.hx, -1, 1) * 0.16 : 0, tty = c ? clamp(ay / c / g.hy, -1, 1) * 0.12 : 0;
      g.tx += (ttx - g.tx) * Math.min(1, dt * 1.5); g.ty += (tty - g.ty) * Math.min(1, dt * 1.5);
      for (const u of g.us) if (u.alive && !u.falling) { u.kx += g.tx * 900 * dt * kbOf(u); u.ky += g.ty * 900 * dt * kbOf(u); }
      stepRunners(g, dt, ai, { grip: 2.6, kdecay: 1.6, maxV: 300, dash: 340, grab: true, stunTime: 0.3 });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x += u.kx * dt * 0.4; u.y += u.ky * dt * 0.4; if (u.falling > 0.9) u.alive = false; continue; }
        if (margin(u.x, u.y) < -8 && !(u.z > 0) && !u.heldBy) {
          ringOut(g, u); if (u.out >= 0) world.puffs.add(new THREE.Vector3((u.x - CX) * S3, -0.5, (u.y - CY) * S3), { n: 22, col: '#e8f8ff', size: 0.14, spread: 3, up: 5, grav: -12, life: 0.8 });
        }
      }
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => {
      soap.scale.set(g.hx / HX0, 1, g.hy / HY0); label.scale.set(g.hx / HX0, g.hy / HY0, 1);
      bar.rotation.z = -g.tx; bar.rotation.x = g.ty; bar.position.y = Math.sin(T * 1.5) * 0.04;
      water.position.y = -0.55 + Math.sin(T * 1.2) * 0.03;
      bubbles.forEach(b => { const u = b.userData; u.a += dt * 0.2; b.position.set(Math.cos(u.a) * g.hx * S3 * u.r * 1.05, -0.5 + Math.sin(T * 2 + u.a * 5) * 0.05, Math.sin(u.a) * g.hy * S3 * u.r * 1.15); b.scale.setScalar(u.s); });
      for (const u of g.us) {
        const wx = (u.x - CX) * S3, wz = (u.y - CY) * S3;
        const y = u.falling ? -1.4 * u.falling : 0.02 - wx * Math.sin(g.tx) + wz * Math.sin(g.ty) + bar.position.y;
        syncToy(g, u, dt, y, { flail: Math.hypot(u.kx, u.ky) > 200 });
      }
    };
    g.draw = () => { drawLabels(g); if (g.banner) txt(g.banner.text, W / 2, 140, 56, '#ff7fb0', 'center', 10); };
    return g;
  },
};

// ---------- Dust Bunny Dodgeball (2v2 or 1v1) ----------
MINIS.dodge = {
  name: 'Dust Bunny Dodgeball', kind: 'TEAM SPORT', teams: true,
  how: 'Grab a dust bunny by running over it, then throw it at the other side. Three hits and you are out. Knock out the whole other team to win.',
  controls: [['stick', 'Move'], ['A', 'Throw'], ['B', 'Dodge']],
  create(seats, teams) {
    const FW = 1400, FH = 700, CX = 640, CY = 400, FX = CX - FW / 2, FY = CY - FH / 2;
    const world = makeWorld({ bg: '#2a1a0e', camPos: [0, 15, 12.5], look: [0, 0, 0.8], shadowBox: 21 });
    const g = { CX, CY, world, t: 0, limit: 60, done: false, ranks: null, us: [], balls: [], teams };
    teams.forEach((tm, ti) => tm.forEach((s, k) => {
      const u = makeRunner(s, ti ? CX + 420 : CX - 420, tm.length === 1 ? CY : CY + (k ? 160 : -160));
      u.team = ti; u.hp = 3; u.inv = 0; u.ball = null; u.face = [ti ? -1 : 1, 0]; g.us.push(u);
    }));
    const court = canvasTex(1024, 512, (x, w, h) => {
      x.fillStyle = '#d8a76c'; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(120,75,35,0.25)'; x.lineWidth = 2; for (let y = 10; y < h; y += 26) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + 4); x.stroke(); }
      x.fillStyle = 'rgba(232,71,63,0.2)'; x.fillRect(8, 8, w / 2 - 8, h - 16); x.fillStyle = 'rgba(61,123,224,0.2)'; x.fillRect(w / 2, 8, w / 2 - 8, h - 16);
      x.strokeStyle = '#fff8e8'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.beginPath(); x.arc(w / 2, h / 2, 70, 0, 7); x.stroke();
    });
    world.scene.add(floorPlane(FW * S3, FH * S3, court));
    world.scene.add(floorPlane(80, 80, woodTex('#6b4428', 'rgba(40,20,8,0.4)', [8, 8]), -0.9));
    mk(roundedBox(0.4, 0.14, FH * S3 + 0.6, 0.05), mat('#f2d34b', { r: 0.4, cc: 0.6 }), 0, 0.07, 0, world.scene);
    woodWalls(world, FW * S3, FH * S3, 0.8);
    addToys(g);
    addCover(g, [['book', CX - 250, CY - 150, 55], ['book', CX - 250, CY + 150, 55], ['book', CX + 250, CY - 150, 55], ['book', CX + 250, CY + 150, 55]]);
    for (const u of g.us) u.ring.material = mat(u.team ? '#3d7be0' : '#e8473f', { r: 0.5, op: 0.85 });
    const fuzz = mat('#9a9188', { r: 1, cc: 0, sheen: 1, sheenColor: '#ffffff' });
    const makeBall = (x, y) => {
      const grp = new THREE.Group(); world.scene.add(grp);
      mk(GEO.sphere, fuzz, 0, 0, 0, grp).scale.setScalar(0.3);
      for (let k = 0; k < 7; k++) { const a = k * 0.9, b = k * 1.7; const tuft = mk(GEO.sphereLo, fuzz, Math.cos(a) * Math.sin(b) * 0.26, Math.cos(b) * 0.26, Math.sin(a) * Math.sin(b) * 0.26, grp); tuft.scale.setScalar(0.12); }
      for (const sx of [-1, 1]) { mk(GEO.sphere, mat('#ffffff', { r: 0.2 }), sx * 0.09, 0.07, 0.25, grp, false).scale.setScalar(0.06); mk(GEO.sphere, mat('#111111'), sx * 0.09, 0.07, 0.3, grp, false).scale.setScalar(0.03); }
      return { x, y, vx: 0, vy: 0, z: 0.3, vz: 0, held: null, flying: false, team: -1, mesh: grp, spin: 0 };
    };
    for (const y of [CY - 280, CY - 140, CY, CY + 140, CY + 280]) g.balls.push(makeBall(CX, y));
    const side = u => u.team ? [CX + u.r, FX + FW - u.r] : [FX + u.r, CX - u.r];
    const foes = u => g.us.filter(o => o.team !== u.team && o.out < 0);
    const throwBall = u => {
      if (!u.ball) return;
      const fs = foes(u); if (!fs.length) return;
      const fa = Math.atan2(u.face[1], u.face[0]);
      let tgt = fs[0], bd = 1e9;
      for (const f of fs) { let da = Math.abs(Math.atan2(f.y - u.y, f.x - u.x) - fa); if (da > Math.PI) da = 2 * Math.PI - da; const d = Math.hypot(f.x - u.x, f.y - u.y) + da * 300; if (d < bd) { bd = d; tgt = f; } }
      const b = u.ball, tx = tgt.x + (tgt.mvx + tgt.kx) * 0.12, ty = tgt.y + (tgt.mvy + tgt.ky) * 0.12;
      const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy) || 1, sp = 760;
      b.held = null; b.flying = true; b.team = u.team; b.by = u; b.x = u.x + dx / d * 30; b.y = u.y + dy / d * 30; b.vx = dx / d * sp; b.vy = dy / d * sp; b.z = 1.1; b.vz = 1.5;
      u.ball = null; u.face = [dx / d, dy / d]; sfx('whoosh'); toySquash(u.toy, -0.6);
    };
    const ai = u => {
      const [lo, hi] = side(u);
      for (const b of g.balls) {
        if (!b.flying || b.team === u.team) continue;
        const rx = u.x - b.x, ry = u.y - b.y, d = Math.hypot(rx, ry), sp = Math.hypot(b.vx, b.vy) || 1;
        if (d < 300 && (rx * b.vx + ry * b.vy) / (d * sp) > 0.9 && Math.random() < 0.45 && u.dashCd <= 0) { const px = -b.vy / sp, py = b.vx / sp, s = Math.random() < 0.5 ? 1 : -1; u.face = [px * s, py * s]; u.ai.dx = px * s; u.ai.dy = py * s; u.ai.dash = true; return; }
      }
      if (u.ball) {
        u.ai.hold = (u.ai.hold ?? rand(0.3, 1.1)) - 0.2;
        const f = foes(u)[0], wantX = u.team ? CX + 160 : CX - 160;
        u.ai.dx = clamp((wantX - u.x) / 100, -1, 1); u.ai.dy = f ? clamp((f.y - u.y) / 200, -1, 1) * 0.5 : 0;
        if (u.ai.hold <= 0) { u.ai.act = true; u.ai.hold = null; }
        return;
      }
      let best = null, bd = 1e9;
      for (const b of g.balls) { if (b.held || b.flying || b.x < lo - 26 || b.x > hi + 26) continue; const d = Math.hypot(b.x - u.x, b.y - u.y); if (d < bd) { bd = d; best = b; } }
      if (best) { const dx = best.x - u.x, dy = best.y - u.y, d = Math.hypot(dx, dy) || 1; u.ai.dx = dx / d; u.ai.dy = dy / d; }
      else { const backX = u.team ? FX + FW - 200 : FX + 200; u.ai.dx = clamp((backX - u.x) / 120, -1, 1); u.ai.dy = rand(-1, 1) * 0.6; }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      stepRunners(g, dt, ai, { dashBtn: 'b', onAct: throwBall, dash: 520 });
      for (const u of g.us) {
        u.inv -= dt;
        if (u.out >= 0) { u.falling += dt; if (u.falling > 1.6) u.alive = false; continue; }
        const [lo, hi] = side(u);
        if (u.x < lo) { u.x = lo; u.kx = Math.abs(u.kx) * 0.3; } if (u.x > hi) { u.x = hi; u.kx = -Math.abs(u.kx) * 0.3; }
        if (u.y < FY + u.vr) { u.y = FY + u.vr; u.ky = Math.abs(u.ky) * 0.3; } if (u.y > FY + FH - u.vr) { u.y = FY + FH - u.vr; u.ky = -Math.abs(u.ky) * 0.3; }
        if (g.obstacles) for (const o of g.obstacles) { const dx = u.x - o.x, dy = u.y - o.y, d = Math.hypot(dx, dy), mn = o.r + u.vr; if (d < mn && d > 0.01) { u.x = o.x + dx / d * mn; u.y = o.y + dy / d * mn; } }   // the side limit must not push anyone into cover
        if (!u.ball) for (const b of g.balls) {
          if (b.held || b.flying) continue;
          if (Math.hypot(b.x - u.x, b.y - u.y) < u.r + 22) { b.held = u; u.ball = b; sfx('sel'); break; }
        }
      }
      for (const b of g.balls) {
        if (b.held) { b.x = b.held.x; b.y = b.held.y; continue; }
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.flying) {
          b.vz -= 6 * dt; b.z = Math.max(0.3, b.z + b.vz * dt);
          for (const u of g.us) {
            if (u.team === b.team || u.out >= 0 || u.inv > 0) continue;
            if (Math.hypot(u.x - b.x, u.y - b.y) < u.r + 18) {
              const sp = Math.hypot(b.vx, b.vy) || 1;
              u.kx += b.vx / sp * 420; u.ky += b.vy / sp * 420; u.hit = [b.vx / sp, b.vy / sp, 1.6]; u.hp--; u.inv = 0.8; if (b.by) { u.lastHit = { u: b.by, t: T }; recU(b.by, 'hits'); }
              world.puffs.add(new THREE.Vector3((b.x - CX) * S3, 0.8, (b.y - CY) * S3), { n: 14, col: '#cfc6bb', size: 0.13, spread: 3, up: 2 });
              SHAKE = 8; sfx('bump');
              if (u.hp <= 0) { knockOut(g, u); if (u.ball) { u.ball.held = null; u.ball = null; } slowmo(0.6); sfx('fall'); }
              b.flying = false; b.vx *= -0.25; b.vy *= -0.25; break;
            }
          }
          if (b.z <= 0.3 && b.vz < 0) { b.flying = false; b.vx *= 0.5; b.vy *= 0.5; }
        }
        for (const o of g.obstacles || []) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy); if (d < o.r + 18 && d > 0.01) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = o.x + nx * (o.r + 18); if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; if (b.flying) { b.flying = false; sfx('bump'); } } } }
        if (!b.flying) { const f = Math.exp(-3 * dt); b.vx *= f; b.vy *= f; b.z = 0.3; }
        if (b.x < FX + 20) { b.x = FX + 20; b.vx = Math.abs(b.vx) * 0.5; b.flying = false; }
        if (b.x > FX + FW - 20) { b.x = FX + FW - 20; b.vx = -Math.abs(b.vx) * 0.5; b.flying = false; }
        if (b.y < FY + 20) { b.y = FY + 20; b.vy = Math.abs(b.vy) * 0.5; } if (b.y > FY + FH - 20) { b.y = FY + FH - 20; b.vy = -Math.abs(b.vy) * 0.5; }
      }
      const alive = [0, 1].map(ti => g.us.filter(u => u.team === ti && u.out < 0).length);
      if (alive[0] === 0 || alive[1] === 0 || g.t >= g.limit) {
        g.done = true; g.ranks = {};
        const hp = [0, 1].map(ti => g.us.filter(u => u.team === ti && u.out < 0).reduce((s, u) => s + u.hp, 0));
        const win = alive[0] === 0 ? 1 : alive[1] === 0 ? 0 : hp[0] === hp[1] ? -1 : hp[0] > hp[1] ? 0 : 1;
        for (const u of g.us) g.ranks[u.seat] = win < 0 || u.team === win ? 0 : g.teams[win].length;
        g.winTeam = win;
      }
    };
    world.tick = dt => {
      for (const u of g.us) {
        const ko = u.out >= 0;
        syncToy(g, u, dt, 0, { mood: ko ? 'ko' : u.inv > 0 ? 'shock' : u.ball ? 'big' : null, cheer: g.done && g.winTeam === u.team });
        if (ko && u.toy) { u.toy.tilt.x = -1.3; u.toy.tilt.vx = 0; u.toy.wob.rotation.x = -1.3; }
        if (u.toy && u.alive) u.toy.root.visible = !(u.inv > 0 && !ko && Math.floor(T * 20) % 2);
      }
      for (const b of g.balls) {
        if (b.held && b.held.toy) { const r = b.held.toy.root.position, f = b.held.face; b.mesh.position.set(r.x + f[0] * 0.5, 2.2, r.z + f[1] * 0.5); }
        else b.mesh.position.set((b.x - CX) * S3, b.z, (b.y - CY) * S3);
        if (b.flying) { b.spin += dt * 15; b.mesh.rotation.set(b.spin, b.spin * 0.7, 0); }
      }
    };
    g.draw = () => {
      for (const u of g.us) {
        if (!u.alive || !u.toy || u.out >= 0) continue;
        const p = u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(p.x, p.y + 2.4, p.z));
        txt('P' + (u.seat + 1), sx, sy - 16, 16, COLORS[u.seat], 'center', 5);
        for (let k = 0; k < 3; k++) heartIcon(sx - 20 + k * 20, sy + 4, 7, k < u.hp ? '#ff5d8f' : 'rgba(80,60,60,0.6)');
      }
      txt('RED TEAM', 140, 112, 24, '#ff7a70', 'left', 5); txt('BLUE TEAM', W - 140, 112, 24, '#7fb0ff', 'right', 5);
    };
    return g;
  },
};

// ---------- Junk Avalanche (survive, tilting floor) ----------
MINIS.avalanche = {
  name: 'Junk Avalanche', kind: 'SURVIVE',
  how: 'The drawer is tipping! The floor slopes toward the open edge and junk comes tumbling down at you. Keep climbing, dodge the junk, and shove or throw the others over the edge.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const FW = 1300, FH = 720, CX = 640, CY = 390, FX = CX - FW / 2, FY = CY - FH / 2;
    const world = makeWorld({ bg: '#1d120a', camPos: [0, 14.5, 12.5], look: [0, 0, 0.6], shadowBox: 21, sunPos: [6, 18, 9] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 45, done: false, ranks: null, us: [], junk: [], warn: [], next: 1.2, tilt: 0.25, banner: null };
    const n = seats.length;
    seats.forEach((s, i) => g.us.push(makeRunner(s, FX + FW * (i + 1) / (n + 1), FY + 220)));
    g.us.forEach(u => u.dashCd = 2);
    const arena = new THREE.Group(); world.scene.add(arena);
    const fl = floorPlane(FW * S3, FH * S3, linerTexA()); arena.add(fl);
    const wood = mat('#6a3f22', { r: 0.5, cc: 0.35, map: woodTex('#6a3f22', 'rgba(35,18,6,0.45)', [4, 1]) });
    mk(roundedBox(FW * S3 + 1, 1.6, 0.6, 0.15), wood, 0, 0.55, -FH * S3 / 2 - 0.3, arena);
    for (const sx of [-1, 1]) mk(roundedBox(0.6, 1.6, FH * S3, 0.15), wood, sx * (FW * S3 / 2 + 0.3), 0.55, 0, arena);
    const lip = mk(new THREE.BoxGeometry(FW * S3, 0.08, 0.3), mat('#ffcf4a', { em: '#ff9a20', ei: 0.4 }), 0, 0.02, FH * S3 / 2 - 0.1, arena, false);
    world.scene.add(floorPlane(90, 90, woodTex('#3b2413', 'rgba(20,10,4,0.5)', [10, 10]), -5));
    addToys(g);
    const KINDS = [
      () => { const m = new THREE.Group(); mk(roundCyl(0.32, 0.95, 0.08), mat('#1c1c22', { cc: 1, r: 0.25 }), 0, 0, 0, m); mk(roundCyl(0.32, 0.35, 0.08), mat('#e0a12a', { cc: 1, m: 0.3 }), 0, 0.6, 0, m); m.children.forEach(c => c.rotation.z = 0); m.rotation.z = Math.PI / 2; const w = new THREE.Group(); w.add(m); return [w, 30, 'roll']; },
      () => { const w = new THREE.Group(); mk(roundedBox(1.1, 0.5, 0.7, 0.14), mat('#f29bb5', { r: 0.8, cc: 0 }), 0, 0.25, 0, w); return [w, 32, 'slide']; },
      () => { const w = new THREE.Group(); mk(roundedBox(0.8, 0.8, 0.8, 0.16), mat('#fbfbf6', { r: 0.2, cc: 1 }), 0, 0.4, 0, w); for (const [x, y, z] of [[0, 0.81, 0], [0.41, 0.4, 0.2], [0.41, 0.4, -0.2], [0, 0.4, 0.41]]) mk(GEO.sphere, mat('#1a1a1a'), x, y, z, w, false).scale.setScalar(0.07); return [w, 26, 'tumble']; },
      () => { const w = new THREE.Group(); const t = mk(new THREE.TorusGeometry(0.55, 0.26, 14, 32), mat('#e9dcc0', { r: 0.3, cc: 0.8 }), 0, 0.55, 0, w); return [w, 36, 'roll']; },
      () => { const w = new THREE.Group(); mk(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24), mat('#8a5a32'), 0, 0.06, 0, w); mk(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 24), mat('#3d7be0', { r: 0.7 }), 0, 0.47, 0, w); mk(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24), mat('#8a5a32'), 0, 0.88, 0, w); return [w, 30, 'tumble']; },
    ];
    const spawnWarn = () => { const x = rand(FX + 50, FX + FW - 50); g.warn.push({ x, t: 0.8, kind: randi(0, KINDS.length - 1), big: Math.random() < 0.15 + g.t * 0.006 }); };
    const ai = u => {
      if (g.t > 4 && aiGrabLogic(g, u, () => [0, 1], v => v.y > FY + FH - 170)) return;
      let best = [0, 0], bs = -1e9;
      for (let k = 0; k < 17; k++) {
        const a = k * Math.PI / 8, dx = k === 16 ? 0 : Math.cos(a), dy = k === 16 ? 0 : Math.sin(a);
        const nx = clamp(u.x + dx * 90, FX + 30, FX + FW - 30), ny = clamp(u.y + dy * 90, FY + 30, FY + FH - 10);
        let sc = -Math.abs(ny - (FY + 140)) * 0.8 + rand(0, 15);
        for (const j of g.junk) { const ahead = (ny - j.y); if (ahead > -40 && ahead < 260 && Math.abs(nx - j.x) < j.r + 60) sc -= 300 * (1 - ahead / 300); }
        for (const w of g.warn) if (Math.abs(nx - w.x) < 70) sc -= 120;
        if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
      for (const f of g.us) { if (f === u || f.out >= 0 || f.heldBy) continue; const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy); if (d < 90 && dy > 0 && f.y > FY + FH - 200 && Math.random() < 0.3) { u.face = [dx / d, dy / d]; u.ai.dash = true; break; } }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.next -= dt;
      g.tilt = Math.min(1, 0.25 + g.t * 0.025);
      if (!g.steep && g.t > 22) { g.steep = true; g.banner = { text: 'IT\'S TIPPING!', t: 1.4 }; sfx('event'); SHAKE = 12; }
      if (g.next <= 0) { spawnWarn(); if (g.t > 15 && Math.random() < 0.4) spawnWarn(); g.next = Math.max(0.55, 1.6 - g.t * 0.03); }
      g.warn = g.warn.filter(w => {
        w.t -= dt; if (w.t > 0) return true;
        const [mesh, r, how] = KINDS[w.kind](); const sc = w.big ? 1.8 : 1; mesh.scale.setScalar(sc); arena.add(mesh);
        g.junk.push({ x: w.x, y: FY - 10, vx: rand(-60, 60), vy: 120, r: r * sc, mesh, how, spin: 0, z: 1.5, vz: 0, heavy: sc });
        sfx('thud'); return false;
      });
      for (const u of g.us) if (u.alive && !u.falling && !u.heldBy && u.out < 0) u.ky += 330 * g.tilt * dt;   // the slope
      stepRunners(g, dt, ai, { grab: true });
      for (const j of g.junk) {
        j.vy += 520 * g.tilt * dt; j.x += j.vx * dt; j.y += j.vy * dt;
        if (j.x < FX + j.r) { j.x = FX + j.r; j.vx = Math.abs(j.vx) * 0.6; } if (j.x > FX + FW - j.r) { j.x = FX + FW - j.r; j.vx = -Math.abs(j.vx) * 0.6; }
        j.vz -= 20 * dt; j.z = Math.max(0, j.z + j.vz * dt); if (j.z === 0 && j.vz < -2) { j.vz *= -0.35; }
        j.spin += j.vy * dt / 30;
        for (const u of g.us) {
          if (!u.alive || u.falling || u.out >= 0 || u.heldBy || u.z > 40) continue;
          const dx = u.x - j.x, dy = u.y - j.y, d = Math.hypot(dx, dy);
          if (d < j.r + u.r) {
            const nx = dx / (d || 1), ny = dy / (d || 1), pw = 260 + j.vy * 0.9 * j.heavy;
            u.kx += nx * pw * 0.6; u.ky += Math.max(ny, 0.3) * pw; u.stun = 0.6; u.knock = [nx, ny]; u.hit = [nx, ny, 1.5];
            if (u.holding) releaseHeld(u, u.holding, 80);
            j.vy *= 0.55; j.vx -= nx * 80; SHAKE = Math.max(SHAKE, 6); sfx('bump');
            world.puffs.add(new THREE.Vector3((u.x - CX) * S3, 0.6, (u.y - CY) * S3), { n: 10, col: '#f3e6d0', size: 0.12, spread: 2.5, up: 2 });
          }
        }
      }
      g.junk = g.junk.filter(j => { if (j.y > FY + FH + 220) { arena.remove(j.mesh); return false; } return true; });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.y += 300 * dt; if (u.falling > 1.0) u.alive = false; continue; }
        if (u.heldBy || u.z > 0) continue;
        if (u.x < FX + u.vr) { u.x = FX + u.vr; u.kx = Math.abs(u.kx) * 0.4; } if (u.x > FX + FW - u.vr) { u.x = FX + FW - u.vr; u.kx = -Math.abs(u.kx) * 0.4; }
        if (u.y < FY + u.vr) { u.y = FY + u.vr; u.ky = Math.abs(u.ky) * 0.3; }
        if (u.y > FY + FH + 10) ringOut(g, u);
      }
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    const warnMarks = [];
    world.tick = dt => {
      const ang = 0.1 + g.tilt * 0.22; arena.rotation.x = ang;
      const yOf = y => -((y - CY) * S3) * Math.sin(ang);
      warnMarks.forEach(m => m.visible = false);
      g.warn.forEach((w, i) => {
        let m = warnMarks[i]; if (!m) { m = mk(new THREE.ConeGeometry(0.3, 0.6, 16), mat('#ff3b2a', { em: '#ff2010', ei: 0.8 }), 0, 0, 0, world.scene, false); m.rotation.x = Math.PI; warnMarks.push(m); }
        m.visible = true; m.position.set((w.x - CX) * S3, yOf(FY) + 1.6 + Math.sin(T * 14) * 0.15, (FY - CY) * S3 + 0.2);
      });
      for (const j of g.junk) {
        j.mesh.position.set((j.x - CX) * S3, j.z * 0.6, (j.y - CY) * S3);
        if (j.how === 'roll') j.mesh.rotation.x = j.spin; else if (j.how === 'tumble') j.mesh.rotation.set(j.spin, j.spin * 0.4, 0); else j.mesh.rotation.y = Math.sin(j.spin) * 0.2;
      }
      for (const u of g.us) syncToy(g, u, dt, u.falling ? yOf(u.y) - u.falling * u.falling * 9 : yOf(u.y));
      lip.material.emissiveIntensity = 0.3 + 0.3 * Math.sin(T * 6);
    };
    g.draw = () => { drawLabels(g); if (g.banner) txt(g.banner.text, W / 2, 140, 56, '#ffb04a', 'center', 10); };
    return g;
  },
};
function linerTexA() {
  return canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = '#d8c39b'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(150,110,60,0.22)'; x.lineWidth = 2;
    for (let i = -h; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); }
    const g = x.createLinearGradient(0, h - 40, 0, h); g.addColorStop(0, 'rgba(255,190,60,0)'); g.addColorStop(1, 'rgba(255,190,60,0.5)'); x.fillStyle = g; x.fillRect(0, h - 40, w, 40);
  }, [2, 1]);
}

// ---------- Stapler Sumo (ring-out on a stapler that snaps) ----------
MINIS.stapler = {
  name: 'Stapler Sumo', kind: 'RING-OUT',
  how: 'Fight on top of a giant stapler. When it rattles, it is about to SNAP and launch everyone into the air. Land on the stapler or fall off. Shove and throw the others over the side.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const K = AK(seats), CX = 640, CY = 400, HX = 470 * K, HY = 180 * K;
    const world = makeWorld({ bg: '#1c120a', camPos: camK([0, 10.5, 9.5], K), look: camK([0, 0.2, 0.3], K), shadowBox: 15 * K, fog: [16, 36], sunPos: [5, 14, 8] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 45, done: false, ranks: null, us: [], next: 6, warn: 0, snapT: 9, banner: null, snaps: 0 };
    const n = seats.length;
    seats.forEach((s, i) => g.us.push(makeRunner(s, CX + (i - (n - 1) / 2) * 200, CY + (i % 2 ? 50 : -50))));
    g.us.forEach(u => u.dashCd = 2);
    world.scene.add(floorPlane(80, 80, woodTex('#8a5a32', 'rgba(50,25,10,0.4)', [6, 6]), -4.2));
    const L = HX * 2 * S3, Wd = HY * 2 * S3, hinge = -L / 2;
    const base = new THREE.Group(); world.scene.add(base);
    mk(roundedBox(L + 0.6, 0.5, Wd + 0.3, 0.2), mat('#2b2e35', { r: 0.4, cc: 0.8 }), 0, -1.6, 0, base);
    mk(roundedBox(1.2, 1.4, Wd * 0.7, 0.2), mat('#2b2e35', { r: 0.4, cc: 0.8 }), hinge + 0.3, -0.9, 0, base);
    mk(roundedBox(2.2, 0.2, Wd * 0.9, 0.08), mat('#c9ccd1', { m: 0.9, r: 0.25 }), L / 2 - 1.2, -1.28, 0, base);
    const arm = new THREE.Group(); arm.position.set(hinge, 0, 0); world.scene.add(arm);
    const red = mat('#d8413a', { r: 0.25, cc: 1 });
    mk(roundedBox(L, 0.5, Wd, 0.22, 4), red, L / 2, -0.25, 0, arm);
    mk(roundedBox(L * 0.25, 0.08, Wd * 0.7, 0.04), mat('#1d1d20', { r: 0.5 }), L * 0.12, 0.01, 0, arm);
    mk(new THREE.CylinderGeometry(0.28, 0.28, Wd + 0.2, 24), mat('#c9ccd1', { m: 1, r: 0.2 }), 0, -0.35, 0, arm).rotation.x = Math.PI / 2;
    addToys(g);
    const margin = (x, y) => Math.min(HX - Math.abs(x - CX), HY - Math.abs(y - CY));
    g.edgeDist = u => margin(u.x, u.y);   // for the edge warning and the CPUs
    const ai = u => {
      if (g.t > 4 && aiGrabLogic(g, u, (x, y) => { const ex = HX - Math.abs(x - CX), ey = HY - Math.abs(y - CY); return ex < ey ? [Math.sign(x - CX) || 1, 0] : [0, Math.sign(y - CY) || 1]; }, v => margin(v.x, v.y) < 55)) return;
      let best = [0, 0], bs = -1e9; const here = margin(u.x, u.y);
      for (let k = 0; k < 17; k++) {
        const a = k * Math.PI / 8, dx = k === 16 ? 0 : Math.cos(a), dy = k === 16 ? 0 : Math.sin(a);
        const nx = u.x + dx * 70, ny = u.y + dy * 70;
        let sc = Math.min(margin(nx, ny), 70) * 2 - Math.abs(nx - CX) * 0.08 + rand(0, 10);
        if (margin(nx, ny) < 12) sc -= 400;
        if (g.warn > 0) sc -= Math.abs(ny - CY) * 1.5 + Math.abs(nx - CX) * 0.3;   // brace near the middle before a snap
        if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
      for (const f of g.us) { if (f === u || f.out >= 0 || f.heldBy || f.z > 0) continue; const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy); if (g.t > 2.5 && d < 90 && here > 35 && margin(f.x, f.y) < 60 && Math.random() < 0.25) { u.face = [dx / d, dy / d]; u.ai.dash = true; break; } }
    };
    let ang = 0;
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.next -= dt;
      if (g.warn > 0) {
        g.warn -= dt;
        if (g.warn <= 0) {   // SNAP
          g.snaps++; g.snapT = 0; SHAKE = 22; sfx('bump'); sfx('event');
          for (const u of g.us) {
            if (!u.alive || u.falling || u.out >= 0 || u.heldBy || u.z > 0) continue;
            const a = rand(0, Math.PI * 2), p = rand(30, 90) + g.snaps * 18;
            u.z = 2; u.vz = 560 + g.snaps * 15; u.kx += Math.cos(a) * p; u.ky += Math.sin(a) * p * 0.5; u.stun = 0.2; u.hit = [Math.cos(a), Math.sin(a), 1.2];
          }
          world.puffs.add(new THREE.Vector3(L / 2 - 0.6, -1, 0), { n: 12, col: '#d0d4da', glow: '#808080', size: 0.08, spread: 4, up: 4, grav: -10 });
          if (g.snaps === 1) g.banner = { text: 'SNAP!', t: 1 };
        }
      } else if (g.next <= 0) { g.warn = 0.9; g.next = Math.max(2.6, 5.5 - g.t * 0.07); g.banner = { text: 'IT\'S GONNA SNAP!', t: 0.9 }; sfx('tick'); }
      stepRunners(g, dt, ai, { grab: true });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x += u.kx * dt * 0.5; u.y += u.ky * dt * 0.5; if (u.falling > 1.0) u.alive = false; continue; }
        if (margin(u.x, u.y) < -6 && !(u.z > 0) && !u.heldBy) ringOut(g, u, 0.5);
      }
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => {
      g.snapT += dt;
      const target = g.warn > 0 ? 0.09 + Math.sin(T * 40) * 0.025 : 0;
      ang = g.snapT < 0.12 ? lerp(ang, -0.05, 0.6) : lerp(ang, target, Math.min(1, dt * 12));
      arm.rotation.z = ang;
      for (const u of g.us) {
        const wx = (u.x - CX) * S3;
        syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 10 : (wx - hinge) * Math.tan(ang), { flail: u.z > 0 || g.warn > 0 });
      }
    };
    g.draw = () => { drawLabels(g); if (g.banner) txt(g.banner.text, W / 2, 140, 60, '#ff6a55', 'center', 10); };
    return g;
  },
};

// ---------- Rubber Band Slingshot (launch yourself across gaps) ----------
MINIS.sling = {
  name: 'Rubber Band Slingshot', kind: 'RING-OUT',
  how: 'Everyone stands on floating erasers. Hold A to pull back the rubber band, aim with the stick, and let go to fling yourself. Smash into others in mid-air to knock them off. Miss your landing and you fall. The erasers crumble one by one.',
  controls: [['stick', 'Move / aim'], ['A', 'Hold to pull back, let go to fling']],
  create(seats) {
    const CX = 640, CY = 400;
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 15, 11], look: [0, 0, 0.6], shadowBox: 19, fog: [20, 44], sunPos: [6, 16, 8] });
    const g = { CX, CY, world, t: 0, limit: 50, done: false, ranks: null, us: [], banner: null, nextSink: 14 };
    const spots = [[400, 260], [880, 260], [400, 560], [880, 560], [640, 410]].map(([x, y]) => [CX + (x - CX) * 1.5, CY + (y - CY) * 1.5]);
    const cols = ['#f29bb5', '#8fd3f4', '#c2e59c', '#ffd27f', '#d7b8f3'];
    g.isl = spots.map(([x, y], i) => ({ x, y, r: i === 4 ? 105 : 145, alive: true, sink: 0, mesh: null, col: cols[i] }));
    seats.forEach((s, i) => { const is = g.isl[i % 4]; const u = makeRunner(s, is.x, is.y); u.charge = 0; u.face = [CX - is.x, CY - is.y].map(v => v / Math.hypot(CX - is.x, CY - is.y)); g.us.push(u); });
    world.scene.add(floorPlane(90, 90, woodTex('#8a5a32', 'rgba(50,25,10,0.4)', [7, 7]), -5));
    for (const is of g.isl) {
      const grp = new THREE.Group(); world.scene.add(grp); grp.position.set((is.x - CX) * S3, 0, (is.y - CY) * S3);
      mk(roundCyl(is.r * S3, 0.7, 0.2, 48), mat(is.col, { r: 0.75, cc: 0.1 }), 0, -0.35, 0, grp);
      is.mesh = grp;
    }
    addToys(g);
    const onIsland = (x, y) => g.isl.some(is => is.alive && Math.hypot(x - is.x, y - is.y) < is.r + 4);
    const islandOf = (x, y) => g.isl.find(is => is.alive && Math.hypot(x - is.x, y - is.y) < is.r + 4);
    g.edgeDist = u => Math.max(-999, ...g.isl.filter(is => is.alive).map(is => is.r - Math.hypot(u.x - is.x, u.y - is.y)));   // physics: the floor under a toy ends at the eraser's rim
    const reach = c => { const v = 420 + 720 * c, t = (2 * (320 + 380 * c) + 2) / 1700; return v * t * (1 - 0.15 * t); };
    const launch = u => {
      const c = u.charge; u.charge = 0;
      const d = u.aim || u.face;
      u.kx = d[0] * (420 + 720 * c); u.ky = d[1] * (420 + 720 * c); u.z = 2; u.vz = 320 + 380 * c; u.flying = true;
      if (g.pr) { u.kx *= 0.69; u.ky *= 0.69; physLaunch(g, u, u.kx, u.ky); }   // a real body keeps its speed in the air: scaled so a pull lands where the aim line shows
      sfx('whoosh'); if (u.toy) toySquash(u.toy, -1.2);
      world.puffs.add(new THREE.Vector3((u.x - CX) * S3, 0.3, (u.y - CY) * S3), { n: 8, col: '#fff6e0', size: 0.1, spread: 2, up: 1 });
    };
    const onInput = (u, c, dt) => {
      if (u.z > 0 || u.stun > 0) { u.charge = 0; return false; }
      if (c.hold) {
        u.charge = Math.min(1, u.charge + dt / 0.9);
        const m = Math.hypot(c.x, c.y); if (m > 0.3) u.aim = [c.x / m, c.y / m];
        if (!u.aim) u.aim = u.face; u.face = u.aim;
        u.mvx = u.mvy = 0; return true;
      }
      if (u.charge > 0.05) launch(u); else u.charge = 0;
      return false;
    };
    const ai = u => {
      if (u.ai.plan && u.charge < u.ai.plan.c) { u.ai.hold = true; u.ai.dx = u.ai.plan.d[0]; u.ai.dy = u.ai.plan.d[1]; return; }
      if (u.ai.plan) { u.ai.hold = false; u.ai.plan = null; return; }
      u.ai.hold = false;
      const mine = islandOf(u.x, u.y);
      // pick a target: someone to smash, or a safer island if mine is sinking
      let tgt = null;
      if (mine && mine.sink > 0) { const o = g.isl.filter(is => is.alive && is !== mine && is.sink === 0); if (o.length) tgt = pick(o); }
      if (!tgt && g.t > 1.5 && Math.random() < 0.15) { const foes = g.us.filter(f => f !== u && f.out < 0 && !(f.z > 0)); if (foes.length) tgt = pick(foes); }
      if (tgt) {
        const home = tgt.r ? tgt : (islandOf(tgt.x, tgt.y) || tgt), tx = lerp(tgt.x, home.x, 0.45), ty = lerp(tgt.y, home.y, 0.45);
        const dx = tx - u.x, dy = ty - u.y, D = Math.hypot(dx, dy);
        let lo = 0, hi = 1; for (let k = 0; k < 12; k++) { const mid = (lo + hi) / 2; if (reach(mid) < D) lo = mid; else hi = mid; }
        const c = clamp((lo + hi) / 2 + rand(-0.025, 0.025), 0.05, 1), d = [dx / (D || 1), dy / (D || 1)];
        const lx = u.x + d[0] * reach(c), ly = u.y + d[1] * reach(c), li = g.isl.find(is => is.alive && is.sink === 0 && Math.hypot(lx - is.x, ly - is.y) < is.r - 40);   // only a landing well inside a solid eraser
        if (li) { u.ai.plan = { c, d }; u.aim = d; u.ai.hold = true; return; }
      }
      if (mine) { const dx = mine.x - u.x, dy = mine.y - u.y, d = Math.hypot(dx, dy); u.ai.dx = d > 30 ? dx / d : 0; u.ai.dy = d > 30 ? dy / d : 0; }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.nextSink -= dt;
      if (g.nextSink <= 0) {
        const live = g.isl.filter(is => is.alive && is.sink === 0);
        if (live.length > 1) { const is = pick(live.filter(x => x.r > 100).length ? live.filter(x => x.r > 100) : live); is.sink = 0.001; g.banner = { text: 'AN ERASER IS CRUMBLING!', t: 1.3 }; sfx('event'); }
        g.nextSink = 9;
      }
      for (const is of g.isl) if (is.sink > 0) { is.sink += dt; if (is.sink > 2.5) is.alive = false; }
      const flyingBefore = g.us.map(u => u.z > 0);
      const pre = g.us.map(u => [u.x, u.y, u.z, u.vz]);
      stepRunners(g, dt, ai, { maxV: 170, noDash: true, onInput });
      g.us.forEach((u, i) => { u.landAt = null; if (pre[i][2] > 0 && !(u.z > 0)) { const f = pre[i][2] / Math.max(1, pre[i][2] - u.z); u.landAt = [lerp(pre[i][0], u.x, clamp(f, 0, 1)), lerp(pre[i][1], u.y, clamp(f, 0, 1))]; } });
      // mid-air smashes
      for (const a of g.us) {
        if (!(a.z > 0) || !a.alive || a.out >= 0) continue;
        for (const b of g.us) {
          if (b === a || !b.alive || b.out >= 0 || b.falling) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d < a.r + b.r + 6 && !(a.lastSmash === b && T - a.lastSmashT < 0.4)) {
            const sp = (Math.hypot(a.kx, a.ky) || 1) / (g.pr ? 0.69 : 1), nx = dx / (d || 1), ny = dy / (d || 1);
            b.kx += nx * sp * 0.42; b.ky += ny * sp * 0.42; b.stun = 0.7; b.knock = [nx, ny]; b.hit = [nx, ny, 2]; b.lastHit = { u: a, t: T };
            if (b.pb && !b.pb.parked) { b.pb.velocity.x += nx * sp * 0.42 * S3; b.pb.velocity.z += ny * sp * 0.42 * S3; b.pb.velocity.y += 3; }   // the smash shoves the real body
            if (a.pb && !a.pb.parked) { a.pb.velocity.x *= 0.35; a.pb.velocity.z *= 0.35; }
            hitBurst(g, (a.x + b.x) / 2, (a.y + b.y) / 2, COLORS[a.seat], 1.4); popText(g, b, pick(['SMASH!', 'BONK!', 'SPLAT!']), '#fff2b0', 0.8);
            a.kx *= 0.35; a.ky *= 0.35; a.lastSmash = b; a.lastSmashT = T;
            SHAKE = 14; slowmo(0.35); sfx('bump');
            world.puffs.add(new THREE.Vector3((a.x + b.x) / 2 - CX, 0, 0).multiplyScalar(S3).setY(0.8).setZ(((a.y + b.y) / 2 - CY) * S3), { n: 14, col: '#ffe9b0', glow: '#ffcc55', size: 0.12, spread: 3.5, up: 2 });
          }
        }
      }
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; if (u.falling > 1.1) u.alive = false; continue; }
        if (u.heldBy || u.z > 0) continue;
        if (!g.pr && flyingBefore[g.us.indexOf(u)] && u.landAt) { u.x = u.landAt[0]; u.y = u.landAt[1]; }
        if (!onIsland(u.x, u.y)) { knockOut(g, u); sfx('fall'); slowmo(0.4); continue; }
        const is = islandOf(u.x, u.y); if (is && Math.hypot(u.x - is.x, u.y - is.y) > is.r - 8) { const d = Math.hypot(u.x - is.x, u.y - is.y); u.x = is.x + (u.x - is.x) / d * (is.r - 8); u.y = is.y + (u.y - is.y) / d * (is.r - 8); }
        if (flyingBefore[g.us.indexOf(u)]) { u.kx = 0; u.ky = 0; if (u.pb) { u.pb.velocity.x *= 0.3; u.pb.velocity.z *= 0.3; } }   // a landing sticks (erasers are grippy)
      }
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    const bands = [];
    world.tick = dt => {
      for (const is of g.isl) {
        if (!is.alive) { is.mesh.position.y -= dt * 6; is.mesh.visible = is.mesh.position.y > -5; continue; }
        is.mesh.position.y = Math.sin(T * 1.3 + is.x) * 0.06 - (is.sink > 0 ? is.sink * 0.15 : 0);
        is.mesh.rotation.z = is.sink > 0 ? Math.sin(T * 30) * 0.03 : 0;
      }
      g.us.forEach((u, i) => {
        const is = islandOf(u.x, u.y), ground = is ? is.mesh.position.y : 0;
        syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 9 : ground + (u.z || 0) * S3 * 0 , { flail: u.z > 0, mood: u.charge > 0 ? 'grit' : null });
        if (u.toy && u.charge > 0) { u.toy.wob.scale.y *= 1 - u.charge * 0.25; }
        let b = bands[i]; if (!b) { b = new THREE.Group(); const ring = mk(new THREE.TorusGeometry(0.55, 0.05, 8, 32), mat('#d6524a', { r: 0.5 }), 0, 0, 0, b, false); ring.rotation.x = Math.PI / 2; for (let k = 0; k < 6; k++) mk(GEO.sphere, mat(COLORS[u.seat], { em: COLORS[u.seat], ei: 0.6 }), 0, 0, 0, b, false).scale.setScalar(0.08); world.scene.add(b); bands[i] = b; }
        b.visible = u.charge > 0 && u.alive && u.out < 0;
        if (b.visible) {
          const p = u.toy.root.position, d = u.aim || u.face, c = u.charge, R = reach(c) * S3;
          b.children[0].position.set(p.x - d[0] * (0.4 + c * 0.6), p.y + 0.4, p.z - d[1] * (0.4 + c * 0.6)); b.children[0].scale.set(1, 1 + c, 1);
          for (let k = 1; k <= 6; k++) { const f = k / 6, hh = Math.sin(f * Math.PI) * (0.5 + c * 2.5); b.children[k].position.set(p.x + d[0] * R * f, p.y + 0.3 + hh, p.z + d[1] * R * f); }
        }
      });
    };
    g.draw = () => { drawLabels(g); if (g.banner) txt(g.banner.text, W / 2, 140, 46, '#ff9a8a', 'center', 10); };
    return g;
  },
};

// ---------- Glue Trap (ring-out with sticky puddles) ----------
MINIS.glue = {
  name: 'Glue Trap', kind: 'RING-OUT',
  how: 'Everyone is on a big book, and a glue bottle keeps dripping puddles that spread. Walk through glue and you slow down; stand in it too long and you get stuck. Mash to wriggle free. Shove, grab and throw the others off the book.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const K = AK(seats), CX = 640, CY = 400, HX = 440 * K, HY = 270 * K;
    const world = makeWorld({ bg: '#1c120a', camPos: camK([0, 13, 10.5], K), look: camK([0, 0, 0.5], K), shadowBox: 18 * K, fog: [18, 40], sunPos: [5, 15, 8] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 45, done: false, ranks: null, us: [], pud: [], drips: [], next: 1.5, banner: null };
    const n = seats.length;
    seats.forEach((s, i) => { const a = Math.PI / 4 + i * Math.PI / 2; g.us.push(makeRunner(s, CX + Math.cos(a) * 210, CY + Math.sin(a) * 130)); });
    g.us.forEach(u => u.dashCd = 2);
    world.scene.add(floorPlane(90, 90, woodTex('#8a5a32', 'rgba(50,25,10,0.4)', [7, 7]), -4.5));
    const book = new THREE.Group(); world.scene.add(book);
    const L = HX * 2 * S3, Wd = HY * 2 * S3;
    mk(roundedBox(L + 0.3, 0.25, Wd + 0.3, 0.1), mat('#2f5f9e', { r: 0.6, cc: 0.3 }), 0, -0.13, 0, book);
    mk(roundedBox(L, 0.7, Wd, 0.05), mat('#f4efe2', { r: 0.9, cc: 0 }), 0, -0.6, 0, book);
    mk(roundedBox(L + 0.3, 0.25, Wd + 0.3, 0.1), mat('#2f5f9e', { r: 0.6, cc: 0.3 }), 0, -1.08, 0, book);
    mk(roundedBox(0.4, 1.2, Wd + 0.3, 0.15), mat('#25507f', { r: 0.6 }), -L / 2 - 0.1, -0.6, 0, book);
    const title = mk(new THREE.PlaneGeometry(4.2, 1.2), mat('#ffffff', { r: 0.6, op: 0.9, map: canvasTex(512, 140, (x, w, h) => { x.fillStyle = '#2f5f9e'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2d34b'; x.font = 'bold 72px serif'; x.textAlign = 'center'; x.fillText('ATLAS', w / 2, 95); }) }), 0, 0.005, 0, book, false);
    title.rotation.x = -Math.PI / 2;
    const bottle = new THREE.Group(); world.scene.add(bottle);
    mk(roundCyl(0.45, 1.4, 0.15), mat('#f4f4f0', { r: 0.25, cc: 1 }), 0, 0, 0, bottle);
    mk(new THREE.ConeGeometry(0.3, 0.6, 20), mat('#f08a24', { r: 0.4, cc: 1 }), 0, -1.0, 0, bottle).rotation.x = Math.PI;
    mk(new THREE.PlaneGeometry(0.7, 0.6), mat('#ffffff', { map: canvasTex(128, 110, (x, w, h) => { x.fillStyle = '#f08a24'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText('GLUE', w / 2, 68); }) }), 0, 0.1, 0.46, bottle, false);
    bottle.position.set(0, 6, 0);
    addToys(g);
    addCover(g, [['sharpener', CX - 220, CY + 60, 45], ['eraser', CX + 200, CY - 80, 50]]);
    const glueM = new THREE.MeshPhysicalMaterial({ color: '#fbfbf6', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.88 });
    const margin = (x, y) => Math.min(HX - Math.abs(x - CX), HY - Math.abs(y - CY), x - (CX - HX + (g.close || 0)));
    g.edgeDist = u => margin(u.x, u.y);   // for the edge warning and the CPUs
    const glueAt = (x, y) => g.pud.some(p => Math.hypot(x - p.x, y - p.y) < p.r);
    const spawnDrip = () => {
      const x = CX + rand(-HX + 60, HX - 60), y = CY + rand(-HY + 50, HY - 50);
      const shadow = mk(new THREE.CircleGeometry(0.6, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25, depthWrite: false }), (x - CX) * S3, 0.02, (y - CY) * S3, world.scene, false);
      shadow.rotation.x = -Math.PI / 2;
      const blob = mk(GEO.sphere, glueM, 0, 0, 0, world.scene, false); blob.scale.setScalar(0.25);
      g.drips.push({ x, y, t: 0.9, shadow, blob, max: rand(70, 110) + g.t * 2.6 + (g.flood ? 40 : 0) });
    };
    const ai = u => {
      if (g.t > 4 && aiGrabLogic(g, u, (x, y) => { const ex = HX - Math.abs(x - CX), ey = HY - Math.abs(y - CY); return ex < ey ? [Math.sign(x - CX) || 1, 0] : [0, Math.sign(y - CY) || 1]; }, v => margin(v.x, v.y) < 110 || v.stuck > 0)) return;
      if (u.stuck > 0) { u.ai.dash = Math.random() < 0.5; return; }
      const duck = g.us.find(f => f !== u && f.stuck > 0 && f.out < 0 && Math.hypot(f.x - u.x, f.y - u.y) < 260);
      if (duck && Math.random() < 0.6) { const dx = duck.x - u.x, dy = duck.y - u.y, d = Math.hypot(dx, dy) || 1; u.ai.dx = dx / d; u.ai.dy = dy / d; u.face = [dx / d, dy / d]; if (d < 100) u.ai.dash = true; return; }
      let best = [0, 0], bs = -1e9;
      for (let k = 0; k < 17; k++) {
        const a = k * Math.PI / 8, dx = k === 16 ? 0 : Math.cos(a), dy = k === 16 ? 0 : Math.sin(a);
        const nx = u.x + dx * 70, ny = u.y + dy * 70;
        let sc = Math.min(margin(nx, ny), 90) * 2 + rand(0, 12);
        if (margin(nx, ny) < 15) sc -= 500;
        if (glueAt(nx, ny)) sc -= 160;
        for (const d of g.drips) if (Math.hypot(nx - d.x, ny - d.y) < d.max) sc -= 80;
        if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
      for (const f of g.us) { if (f === u || f.out >= 0 || f.heldBy || f.z > 0) continue; const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy); if (g.t > 2.5 && d < 100 && (f.stuck > 0 || f.glueT > 0.3 || margin(f.x, f.y) < 80) && Math.random() < 0.4) { u.face = [dx / d, dy / d]; u.ai.dash = true; break; } }
    };
    const onInput = (u, c, dt) => {
      if (u.z > 0 || u.heldBy) return false;
      const inGlue = glueAt(u.x, u.y);
      if (u.stuck > 0) {
        if (Math.hypot(u.kx, u.ky) > 200) { u.stuck = 0; u.glueT = 0; u.kx *= 1.7; u.ky *= 1.7; return false; }   // shoved loose: flies further
        if (c.mash || c.dash) u.stuck -= 0.22;
        u.stuck -= dt * 0.25; u.dashCd = Math.max(u.dashCd, 0.1); u.mvx = u.mvy = 0;
        if (u.stuck <= 0) { u.stuck = 0; u.glueT = 0; u.kx += u.face[0] * 160; u.ky += u.face[1] * 160; sfx('ok'); }
        return true;
      }
      if (inGlue) {
        u.glueT = (u.glueT || 0) + dt; u.mvx *= 0.35; u.mvy *= 0.35;
        if (u.glueT > 1.1) { u.stuck = 1; sfx('thud'); }
      } else u.glueT = Math.max(0, (u.glueT || 0) - dt * 2);
      return false;
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.next -= dt;
      g.close = clamp((g.t - 30) / 15, 0, 1) * HX * 1.2;
      if (!g.closing && g.t > 30) { g.closing = true; g.banner = { text: 'THE BOOK IS CLOSING!', t: 1.4 }; sfx('event'); SHAKE = 10; }
      for (const u of g.us) if (u.alive && !u.falling && !u.heldBy && u.out < 0 && u.x < CX - HX + g.close + 30) u.kx += 500 * dt * Math.max(0.5, kbOf(u));
      if (!g.flood && g.t > 25) { g.flood = true; g.banner = { text: 'GLUE FLOOD!', t: 1.4 }; sfx('event'); }
      if (g.next <= 0) { spawnDrip(); if (g.flood) spawnDrip(); g.next = Math.max(0.8, 2.2 - g.t * 0.04); }
      g.drips = g.drips.filter(d => { d.t -= dt; if (d.t > 0) return true; world.scene.remove(d.shadow); world.scene.remove(d.blob); const m = mk(new THREE.CylinderGeometry(1, 1, 0.06, 40), glueM, (d.x - CX) * S3, 0.03, (d.y - CY) * S3, world.scene, false); m.receiveShadow = true; g.pud.push({ x: d.x, y: d.y, r: 10, max: d.max, mesh: m }); sfx('thud'); return false; });
      for (const p of g.pud) p.r = Math.min(p.max, p.r + dt * 60);
      for (const u of g.us) if (u.hit && u.stuck > 0) { u.stuck = 0; u.glueT = 0; }   // a shove knocks you loose
      stepRunners(g, dt, ai, { grab: true, onInput });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x += u.kx * dt * 0.5; u.y += u.ky * dt * 0.5; if (u.falling > 1.0) u.alive = false; continue; }
        if (margin(u.x, u.y) < -6 && !(u.z > 0) && !u.heldBy) { u.stuck = 0; ringOut(g, u); }
      }
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    const flap = new THREE.Group(); world.scene.add(flap); flap.position.set(-L / 2, 0, 0);
    mk(roundedBox(1, 0.5, Wd + 0.3, 0.05), mat('#f4efe2', { r: 0.9, cc: 0 }), 0.5, 0.25, 0, flap); mk(roundedBox(1, 0.12, Wd + 0.3, 0.05), mat('#2f5f9e', { r: 0.6, cc: 0.3 }), 0.5, 0.56, 0, flap);
    const strands = [];
    world.tick = dt => {
      flap.visible = g.close > 1; flap.scale.x = Math.max(0.01, g.close * S3); flap.position.y = Math.sin(T * 30) * 0.02 * (g.close > 1 ? 1 : 0);
      const target = g.drips.length ? g.drips[g.drips.length - 1] : null;
      if (target) { bottle.position.x = lerp(bottle.position.x, (target.x - CX) * S3, Math.min(1, dt * 6)); bottle.position.z = lerp(bottle.position.z, (target.y - CY) * S3, Math.min(1, dt * 6)); }
      bottle.rotation.z = Math.sin(T * 2) * 0.1;
      for (const d of g.drips) { const k = 1 - d.t / 0.9; d.blob.position.set(lerp(bottle.position.x, (d.x - CX) * S3, k), lerp(4.8, 0.1, k * k), lerp(bottle.position.z, (d.y - CY) * S3, k)); d.shadow.scale.setScalar(0.5 + k); }
      for (const p of g.pud) p.mesh.scale.set(p.r * S3, 1, p.r * S3);
      g.us.forEach((u, i) => {
        syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 10 : 0, { mood: u.stuck > 0 ? 'shock' : u.glueT > 0.3 ? 'grit' : null, flail: u.stuck > 0 });
        let st = strands[i]; if (!st) { st = new THREE.Group(); for (let k = 0; k < 4; k++) mk(new THREE.CylinderGeometry(0.03, 0.06, 0.8, 6), glueM, 0, 0, 0, st, false); world.scene.add(st); strands[i] = st; }
        st.visible = u.stuck > 0 && u.alive && u.out < 0;
        if (st.visible) { const p = u.toy.root.position; st.position.set(p.x, 0.35, p.z); st.children.forEach((c, k) => { const a = k * Math.PI / 2 + 0.4; c.position.set(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35); c.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); c.scale.y = 0.6 + u.stuck * 0.5; }); }
      });
    };
    g.draw = () => {
      drawLabels(g); if (g.banner) txt(g.banner.text, W / 2, 140, 56, '#fbfbf6', 'center', 10);
      for (const u of g.us) if (u.stuck > 0 && u.alive && u.out < 0 && u.toy) { const p = u.toy.root.position, [sx, sy] = toScreen(new THREE.Vector3(p.x, p.y + 2.9, p.z)); txt(SEATS[u.seat].cpu ? 'STUCK!' : 'MASH A!', sx, sy, 16, '#ffffff', 'center', 5); }
    };
    return g;
  },
};

// shared helpers for the brawlers
function edgeDirRect(CX, CY, HX, HY) { return (x, y) => { const ex = HX - Math.abs(x - CX), ey = HY - Math.abs(y - CY); return ex < ey ? [Math.sign(x - CX) || 1, 0] : [0, Math.sign(y - CY) || 1]; }; }
function chaseNearest(g, u, extra = 0) {
  let best = null, bd = 1e9;
  for (const f of g.us) { if (f === u || f.out >= 0 || !f.alive || f.falling || f.heldBy) continue; const d = Math.hypot(f.x - u.x, f.y - u.y) - (f.dizzy > 0 ? 200 : 0); if (d < bd) { bd = d; best = f; } }
  if (!best) return null;
  const dx = best.x - u.x, dy = best.y - u.y, d = Math.hypot(dx, dy) || 1;
  u.ai.dx = dx / d; u.ai.dy = dy / d; if (d < 90) u.face = [dx / d, dy / d];
  return best;
}

// ---------- Drawer Brawl (KO brawl with weapons) ----------
MINIS.brawl = {
  name: 'Drawer Brawl', kind: 'BRAWL',
  how: 'A free-for-all in an open drawer. Punch people dizzy, grab them and toss them out the open front. Pens, rulers and big erasers lie around: walk over one to pick it up and hit harder. Last one in the drawer wins.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch / swing (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const FW = 1260, FH = 690, CX = 640, CY = 385, FX = CX - FW / 2, FY = CY - FH / 2;
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 15.5, 16.5], look: [0, -1.2, 3.4], shadowBox: 24, sunPos: [5, 16, 9] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 60, done: false, ranks: null, us: [], items: [], nextItem: 6, banner: null };
    const n = seats.length;
    seats.forEach((s, i) => g.us.push(makeRunner(s, FX + FW * (i + 1) / (n + 1), FY + 230 + (i % 2) * 80)));
    g.us.forEach(u => u.dashCd = 1.5);
    const fl = floorPlane(FW * S3, FH * S3, linerTexA()); world.scene.add(fl);
    world.scene.add(floorPlane(100, 100, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [10, 10]), -12));       // the floor is far below now: a real drop
    const wood = mat('#6a3f22', { r: 0.5, cc: 0.35, map: woodTex('#6a3f22', 'rgba(35,18,6,0.45)', [4, 1]) });
    mk(roundedBox(FW * S3 + 1.2, 2, 0.6, 0.15), wood, 0, 0.75, -FH * S3 / 2 - 0.3, world.scene);
    for (const sx of [-1, 1]) mk(roundedBox(0.6, 2, FH * S3 + 0.6, 0.15), wood, sx * (FW * S3 / 2 + 0.3), 0.75, 0, world.scene);
    mk(roundedBox(FW * S3 + 1.2, 0.35, 0.5, 0.1), mat('#7c4a27', { r: 0.4, cc: 0.6 }), 0, -0.2, FH * S3 / 2 + 0.25, world.scene);
    mk(roundedBox(FW * S3 + 1.2, 4, 0.5, 0.1), mat('#7c4a27', { r: 0.4, cc: 0.6 }), 0, -2.4, FH * S3 / 2 + 0.25, world.scene);
    // the drawer sits high up in a tall cabinet
    mk(roundedBox(FW * S3 + 1.6, 7.6, FH * S3 + 1.4, 0.2), wood, 0, -8.2, -0.1, world.scene);
    // a bright trim along the open front edge, and two rails with open gaps between them
    const trim = mat('#ffcf3a', { r: 0.3, cc: 1, em: '#ffb000', ei: 0.35 });
    mk(roundedBox(FW * S3 + 1.0, 0.16, 0.3, 0.06), trim, 0, 0.04, FH * S3 / 2 + 0.1, world.scene);
    const RAILS = [[-8.6, 3.2], [8.6, 3.2]];                      // [centre x, length] in world units
    for (const [rx, rl] of RAILS) { mk(roundedBox(rl, 0.7, 0.32, 0.12), mat('#e8473f', { r: 0.35, cc: 0.9 }), rx, 0.35, FH * S3 / 2 + 0.05, world.scene); for (const px of [-rl / 2 + 0.2, rl / 2 - 0.2]) mk(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 10), mat('#ffcf3a', { m: 0.5, r: 0.3 }), rx + px, 0.35, FH * S3 / 2 + 0.05, world.scene); }
    addToys(g);
    g.edgeDist = u => FY + FH - u.y;
    addCover(g, [['spool', CX - 330, CY - 120, 55], ['box', CX + 320, CY + 60, 60], ['eraser', CX - 80, CY + 170, 55], ['cap', CX + 140, CY - 190, 50]]);
    addPhysProps(g, { kinds: ['dice', 'marble', 'button', 'crumb'], n: 10, y: 0, ...rectProps(CX, CY, FW / 2, FH / 2) });
    { const hw = FW * S3 / 2, hd = FH * S3 / 2;                     // real physics: the drawer floor, its three walls and the two front rails
      physRunInit(g, { colliders: [[0, -4, 0, hw, 4, hd], [0, 1, -hd - 0.3, hw + 0.6, 1.5, 0.3], [-hw - 0.3, 1, 0, 0.3, 1.5, hd + 0.6], [hw + 0.3, 1, 0, 0.3, 1.5, hd + 0.6], [-8.6, 0.35, hd + 0.05, 1.6, 0.35, 0.16], [8.6, 0.35, hd + 0.05, 1.6, 0.35, 0.16]] }); }
    const KINDS = {
      pen: { reach: 40, pow: 120, daze: 1.5, uses: 7, build: () => { const m = new THREE.Group(); mk(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 10), mat('#2a55d0', { cc: 1 }), 0, 0, 0, m); mk(new THREE.ConeGeometry(0.06, 0.2, 10), mat('#c9ccd1', { m: 1 }), 0, 0.75, 0, m); return m; } },
      ruler: { reach: 34, pow: 70, daze: 1, wide: true, uses: 7, build: () => { const m = new THREE.Group(); mk(roundedBox(0.22, 1.7, 0.04, 0.02), mat('#f2d34b', { cc: 0.6 }), 0, 0, 0, m); return m; } },
      eraser: { reach: 10, pow: 280, daze: 2, uses: 4, build: () => { const m = new THREE.Group(); mk(roundedBox(0.55, 0.35, 0.35, 0.08), mat('#f29bb5', { r: 0.8, cc: 0 }), 0, 0, 0, m); return m; } },
    };
    const spawnItem = () => {
      const kind = pick(Object.keys(KINDS)), x = rand(FX + 80, FX + FW - 80), y = rand(FY + 60, FY + FH - 120);
      const mesh = KINDS[kind].build(); mesh.rotation.z = Math.PI / 2; world.scene.add(mesh);
      g.items.push({ kind, x, y, mesh });
    };
    for (let k = 0; k < 5; k++) spawnItem();
    const edge = (x, y) => [0, 1];
    const ai = u => {
      if (g.t > 3 && aiGrabLogic(g, u, edge, v => v.y > FY + FH - 120 || v.dizzy > 0)) return;
      if (!u.weapon && g.items.length) {
        let best = null, bd = 260; for (const it of g.items) { const d = Math.hypot(it.x - u.x, it.y - u.y); if (d < bd) { bd = d; best = it; } }
        if (best) { const dx = best.x - u.x, dy = best.y - u.y, d = Math.hypot(dx, dy) || 1; u.ai.dx = dx / d; u.ai.dy = dy / d; return; }
      }
      const f = chaseNearest(g, u);
      if (u.y > FY + FH - 110) u.ai.dy = -1;      // keep away from the open front yourself
      if (f && Math.random() < 0.04 && Math.hypot(f.x - u.x, f.y - u.y) < 140) u.ai.dash = true;
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.nextItem -= dt;
      if (g.nextItem <= 0 && g.items.length < 5) { spawnItem(); g.nextItem = 5; }
      stepRunners(g, dt, ai, { grab: true, reach: 64 });
      for (const u of g.us) {
        if (u.weapon && u.weapon.uses <= 0) { u.toy.root.remove(u.weapon.mesh); u.weapon = null; sfx('no'); }
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.y += 260 * dt; if (u.falling > 1.1) u.alive = false; continue; }
        if (u.heldBy || u.z > 0) continue;
        if (!u.weapon && !u.holding) for (const it of g.items) {
          if (Math.hypot(it.x - u.x, it.y - u.y) < 40) {
            const K = KINDS[it.kind]; u.weapon = { kind: it.kind, reach: K.reach, pow: K.pow, daze: K.daze, wide: K.wide, uses: K.uses, mesh: it.mesh };
            world.scene.remove(it.mesh); u.toy.root.add(it.mesh); it.mesh.position.set(0.38, 0.95, 0.35); it.mesh.rotation.set(1.2, 0, 0);
            g.items.splice(g.items.indexOf(it), 1); sfx('ok'); break;
          }
        }
        if (u.x < FX + u.vr) { u.x = FX + u.vr; u.kx = Math.abs(u.kx) * 0.4; } if (u.x > FX + FW - u.vr) { u.x = FX + FW - u.vr; u.kx = -Math.abs(u.kx) * 0.4; }
        if (u.y < FY + u.vr) { u.y = FY + u.vr; u.ky = Math.abs(u.ky) * 0.4; }
        if (u.y > FY + FH + 8) { ringOut(g, u, 0.5); if (u.out >= 0 && u.weapon) { u.toy.root.remove(u.weapon.mesh); u.weapon = null; } }
      }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => {
      for (const it of g.items) { it.mesh.position.set((it.x - CX) * S3, 0.25 + Math.sin(T * 3 + it.x) * 0.08, (it.y - CY) * S3); it.mesh.rotation.y += dt; }
      for (const u of g.us) {
        syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 9 : 0, { mood: u.dizzy > 0 ? 'ko' : null });
        if (u.weapon) u.weapon.mesh.rotation.x = u.punchT > 0 ? -0.4 : 1.2;
      }
    };
    g.draw = () => drawLabels(g);
    return g;
  },
};

// ---------- King of the Mug (hold the hill) ----------
MINIS.mug = {
  name: 'King of the Mug', kind: 'BRAWL',
  how: 'A coffee mug sits in the middle of a saucer floating in spilled coffee. Stand on top of the mug alone to score. Punch, grab and throw challengers into the coffee; you climb back out a moment later. Most points wins.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const K = AK(seats), CX = 640, CY = 400, R = 480 * K, HILL = 120;
    const world = makeWorld({ bg: '#2a1a0e', camPos: camK([0, 13, 10.5], K), look: camK([0, 0, 0.4], K), shadowBox: 16 * K, sunPos: [5, 15, 8] });
    const g = { CX, CY, world, t: 0, limit: 40, done: false, ranks: null, us: [], score: {}, banner: null };
    const n = seats.length;
    seats.forEach((s, i) => { const a = Math.PI / 4 + i * 2 * Math.PI / n; const u = makeRunner(s, CX + Math.cos(a) * 350, CY + Math.sin(a) * 350); g.us.push(u); g.score[s] = 0; });
    const coffee = mk(new THREE.PlaneGeometry(70, 70), new THREE.MeshPhysicalMaterial({ color: '#4a2a14', roughness: 0.08, clearcoat: 1 }), 0, -0.45, 0, world.scene, false); coffee.rotation.x = -Math.PI / 2;
    mk(roundCyl(R * S3, 0.45, 0.2, 64), mat('#f3efe6', { r: 0.2, cc: 1 }), 0, -0.25, 0, world.scene);
    mk(new THREE.TorusGeometry(R * S3 * 0.82, 0.05, 8, 80), mat('#3d7be0', { r: 0.3 }), 0, 0.0, 0, world.scene).rotation.x = Math.PI / 2;
    const mugH = 0.9;
    mk(roundCyl(HILL * S3, mugH, 0.12, 48), mat('#e8473f', { r: 0.25, cc: 1 }), 0, mugH / 2, 0, world.scene);
    const top = mk(new THREE.CylinderGeometry(HILL * S3 * 0.98, HILL * S3 * 0.98, 0.04, 48), mat('#ffd23f', { em: '#ffb020', ei: 0.3 }), 0, mugH + 0.01, 0, world.scene, false);
    const handle = mk(new THREE.TorusGeometry(0.45, 0.12, 10, 24, Math.PI), mat('#e8473f', { r: 0.25, cc: 1 }), HILL * S3 + 0.05, mugH / 2, 0, world.scene); handle.rotation.z = -Math.PI / 2;
    const crown = mk(new THREE.ConeGeometry(0.25, 0.3, 5), mat('#ffd23f', { m: 0.8, r: 0.3, em: '#ffb020', ei: 0.4 }), 0, 0, 0, world.scene, false); crown.visible = false;
    addToys(g);
    g.edgeDist = u => R - Math.hypot(u.x - CX, u.y - CY);
    const onHill = u => Math.hypot(u.x - CX, u.y - CY) < HILL - 6;
    g.hz = { kind: 'steam', cx: CX, cy: CY, r: HILL, h: mugH };            // the mug's signature hazard (pergame.js)
    const ai = u => {
      const outward = (x, y) => { const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
      if (aiGrabLogic(g, u, outward, v => onHill(v) || Math.hypot(v.x - CX, v.y - CY) > R - 110 || v.dizzy > 0)) return;
      const dx = CX - u.x, dy = CY - u.y, d = Math.hypot(dx, dy) || 1;
      const kings = g.us.filter(f => f !== u && f.out < 0 && f.alive && !f.falling && onHill(f));
      if (onHill(u) && !kings.length) { u.ai.dx = dx / d * 0.3; u.ai.dy = dy / d * 0.3; return; }
      if (kings.length && Math.random() < 0.6) { const k = kings[0], kx = k.x - u.x, ky = k.y - u.y, kd = Math.hypot(kx, ky) || 1; u.ai.dx = kx / kd; u.ai.dy = ky / kd; u.face = [kx / kd, ky / kd]; if (kd < 120 && Math.random() < 0.2) u.ai.dash = true; return; }
      u.ai.dx = dx / d; u.ai.dy = dy / d;
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      stepRunners(g, dt, ai, { grab: true });
      for (const u of g.us) {
        if (!u.alive) { u.respawn -= dt; if (u.respawn <= 0) { const a = rand(0, 7); u.x = CX + Math.cos(a) * (R - 40); u.y = CY + Math.sin(a) * (R - 40); u.alive = true; u.falling = 0; u.out = -1; u.kx = u.ky = u.mvx = u.mvy = 0; u.stun = 0.4; u.z = 0; sfx('ok'); } continue; }
        if (u.falling) { u.falling += dt; u.x += u.kx * dt * 0.4; u.y += u.ky * dt * 0.4; if (u.falling > 0.9) { u.alive = false; u.respawn = 1.6; } continue; }
        if (u.heldBy || u.z > 0) continue;
        if (Math.hypot(u.x - CX, u.y - CY) > R - 4) { u.out = g.t; u.falling = 0.001; g.score[u.seat] = Math.max(0, g.score[u.seat] - 1); sfx('fall'); world.puffs.add(new THREE.Vector3((u.x - CX) * S3, -0.4, (u.y - CY) * S3), { n: 16, col: '#7a4a24', size: 0.12, spread: 3, up: 4, grav: -12 }); if (u.holding) releaseHeld(u, u.holding, 0); }
      }
      const kings = g.us.filter(u => u.alive && !u.falling && u.out < 0 && !u.heldBy && onHill(u));
      g.king = kings.length === 1 ? kings[0] : null;
      if (g.king) { g.score[g.king.seat] += dt; }
      if (g.t >= g.limit) {
        g.done = true; g.ranks = {};
        const order = seats.slice().sort((a, b) => g.score[b] - g.score[a]);
        order.forEach((s, i) => { const prev = order[i - 1]; g.ranks[s] = i && Math.floor(g.score[s]) === Math.floor(g.score[prev]) ? g.ranks[prev] : i; });
        g.us.forEach(u => u.out = -1);
      }
    };
    world.tick = dt => {
      top.material.emissiveIntensity = g.king ? 0.6 + Math.sin(T * 8) * 0.2 : 0.15;
      coffee.position.y = -0.45 + Math.sin(T) * 0.02;
      for (const u of g.us) {
        const up = !u.falling && Math.hypot(u.x - CX, u.y - CY) < HILL + 14 ? mugH : 0;   // step up onto the rim (scoring still uses onHill)
        syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 4 : up, { mood: u.dizzy > 0 ? 'ko' : u === g.king ? 'big' : null, cheer: g.done && g.ranks && g.ranks[u.seat] === 0 });
      }
      crown.visible = !!g.king; if (g.king && g.king.toy) { const p = g.king.toy.root.position; crown.position.set(p.x, p.y + 2.1 + Math.sin(T * 5) * 0.08, p.z); crown.rotation.y += dt * 2; }
    };
    g.draw = () => {
      drawLabels(g);
      seats.forEach((s, i) => { const x = W / 2 + (i - (seats.length - 1) / 2) * 170; panel(x - 75, 72, 150, 40, 'rgba(32,20,12,0.85)', COLORS[s], 10, 3); txt(`P${s + 1}  ${Math.floor(g.score[s])}`, x, 92, 20, '#fff4e0'); });
      if (g.king) txt(`${CASTI[g.king.char].name} is king of the mug!`, W / 2, H - 30, 22, '#ffd23f', 'center', 5);
    };
    return g;
  },
};

// ---------- Tape Roll Joust (ride and ram) ----------
MINIS.joust = {
  name: 'Tape Roll Joust', kind: 'BRAWL',
  how: 'Everyone rides a rolling tape roll on a round table. Steer, build up speed, and boost into the others. In a crash, whoever hits harder stays on; the other gets knocked off their roll. Last rider wins.',
  controls: [['stick', 'Steer'], ['A', 'Boost']],
  create(seats) {
    const CX = 640, CY = 400, R = 500;
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 14.5, 11], look: [0, 0, 0.5], shadowBox: 18, sunPos: [6, 16, 8] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 45, done: false, ranks: null, us: [], banner: null };
    const n = seats.length;
    seats.forEach((s, i) => { const a = Math.PI / 4 + i * 2 * Math.PI / n; const u = makeRunner(s, CX + Math.cos(a) * 320, CY + Math.sin(a) * 320); u.face = [-Math.cos(a), -Math.sin(a)]; u.r = 30; g.us.push(u); });
    g.edgeDist = u => R - Math.hypot(u.x - CX, u.y - CY);
    g.us.forEach(u => u.dashCd = 1.5);
    g.prGrip = 0.28;                                   // physics (physrun.js): a tape roll keeps rolling, turns wide and skids
    const crash = (a, b, va, vb, nx, ny) => {          // n points from a to b; va/vb: each one's closing speed (px/s)
      const close = va + vb;
      if (close > 400 && Math.abs(va - vb) > 170) {      // v4.12: a real full-speed hit unseats (was knocking riders off too easily)
        const loser = va > vb ? b : a, win = loser === a ? b : a, sx = loser === b ? nx : -nx, sy = loser === b ? ny : -ny;
        loser.lastHit = { u: win, t: T }; knockOut(g, loser); loser.kx = sx * 420; loser.ky = sy * 420; loser.dismount = true; loser.hit = [sx, sy, 2];
        win.kx *= 0.5; win.ky *= 0.5; win.mvx *= 0.5; win.mvy *= 0.5;
        hitBurst(g, (a.x + b.x) / 2, (a.y + b.y) / 2, COLORS[win.seat], 1.6); popText(g, win, pick(['JOUSTED!', 'UNSEATED!', 'KNOCKED OFF!']), COLORS[win.seat], 1);
        SHAKE = 16; slowmo(0.5); sfx('bump'); sfx('fall'); crowd('ooh');
        world.puffs.add(new THREE.Vector3((a.x + b.x) / 2 - CX, 0, 0).multiplyScalar(S3).setY(1).setZ(((a.y + b.y) / 2 - CY) * S3), { n: 18, col: '#ffe9b0', glow: '#ffcc55', size: 0.14, spread: 4, up: 2.5 });
      } else {
        const p = 120 + close * 0.6;
        a.kx -= nx * p; a.ky -= ny * p; b.kx += nx * p; b.ky += ny * p; a.hit = [-nx, -ny, 0.8]; b.hit = [nx, ny, 0.8]; sfx('bump');
        if (close > 200) hitBurst(g, (a.x + b.x) / 2, (a.y + b.y) / 2, '#fff2b0', 0.7);
      }
    };
    g.onBump = (a, b, ba, bb) => {                     // the real collision: speeds from the bodies, before they bounce
      if (a.out >= 0 || b.out >= 0 || !a.alive || !b.alive) return;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d;
      crash(a, b, (ba.velocity.x * nx + ba.velocity.z * ny) / S3, -(bb.velocity.x * nx + bb.velocity.z * ny) / S3, nx, ny);
    };
    world.scene.add(floorPlane(90, 90, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [9, 9]), -4));
    mk(planarUV(roundCyl(R * S3, 0.5, 0.18, 72), R * S3 * 2), mat('#c58a50', { r: 0.4, cc: 0.6, map: woodTex('#c58a50', 'rgba(80,40,15,0.3)', [1, 1]) }), 0, -0.25, 0, world.scene);
    addToys(g, 1.15);
    addCover(g, [['spool', CX - 170, CY, 60], ['spool', CX + 170, CY, 60]]);
    const rolls = g.us.map(u => { const grp = new THREE.Group(); const wheel = new THREE.Group(); grp.add(wheel); mk(new THREE.TorusGeometry(0.48, 0.2, 14, 32), mat('#e9dcc0', { r: 0.3, cc: 0.8 }), 0, 0, 0, wheel); mk(new THREE.TorusGeometry(0.3, 0.05, 8, 24), mat(COLORS[u.seat], { r: 0.4 }), 0, 0, 0.1, wheel); world.scene.add(grp); return { grp, wheel, spin: 0 }; });
    const ai = u => {
      const dx = CX - u.x, dy = CY - u.y, dc = Math.hypot(dx, dy);
      if (dc > R - 120) { u.ai.dx = dx / dc; u.ai.dy = dy / dc; return; }
      let best = null, bd = 1e9; for (const f of g.us) { if (f === u || f.out >= 0) continue; const d = Math.hypot(f.x - u.x, f.y - u.y); if (d < bd) { bd = d; best = f; } }
      if (!best) return;
      const sp = Math.hypot(u.mvx + u.kx, u.mvy + u.ky);
      if (sp < 180 && bd < 260) { u.ai.dx = -(best.x - u.x) / bd; u.ai.dy = -(best.y - u.y) / bd; return; }     // back off to build speed
      u.ai.dx = (best.x - u.x) / bd; u.ai.dy = (best.y - u.y) / bd;
      if (bd < 200 && Math.random() < 0.08) { u.face = [u.ai.dx, u.ai.dy]; u.ai.dash = true; }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      stepRunners(g, dt, ai, { grip: 1.6, maxV: 380, dash: 420, kdecay: 1.2, noBump: true });
      for (const u of g.us) { if (u.dashCd > 0.5 && u.dashT > 0) u.dashCd = Math.max(u.dashCd, 1.4); }
      // crashes: the harder hitter stays on (with physics bodies this happens in g.onBump instead)
      if (!g.pr) for (let i = 0; i < g.us.length; i++) for (let j = i + 1; j < g.us.length; j++) {
        const a = g.us[i], b = g.us[j];
        if (a.out >= 0 || b.out >= 0 || !a.alive || !b.alive) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
        if (d >= min || d < 0.01) continue;
        const nx = dx / d, ny = dy / d, ov = (min - d) / 2;
        a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
        crash(a, b, (a.mvx + a.kx) * nx + (a.mvy + a.ky) * ny, -((b.mvx + b.kx) * nx + (b.mvy + b.ky) * ny), nx, ny);
      }
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x += u.kx * dt * 0.5; u.y += u.ky * dt * 0.5; if (u.falling > 1.2) u.alive = false; continue; }
        if (Math.hypot(u.x - CX, u.y - CY) > R && !(u.hang > 0)) ringOut(g, u, 0.4);
      }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => {
      g.us.forEach((u, i) => {
        const rl = rolls[i], vx = u.mvx + u.kx, vy = u.mvy + u.ky, sp = Math.hypot(vx, vy);
        const off = (Math.hypot(u.x - CX, u.y - CY) > R) ? -(u.falling * u.falling * 9) : 0;
        if (!u.dismount || u.falling < 0.05) { rl.grp.position.set((u.x - CX) * S3, 0.68 + off, (u.y - CY) * S3); }
        else { rl.grp.position.x += vx * S3 * dt * 0.6; rl.grp.position.z += vy * S3 * dt * 0.6; rl.grp.position.y = 0.68 + off; }
        if (sp > 10) rl.grp.rotation.y = Math.atan2(vx, vy) - Math.PI / 2;
        rl.spin += sp * S3 * dt / 0.68; rl.wheel.rotation.z = -rl.spin;
        rl.grp.visible = Math.hypot(rl.grp.position.x, rl.grp.position.z) < 20;
        const lift = u.dismount ? 0.6 + Math.max(0, 0.9 - u.falling * 3) : 1.36;
        syncToy(g, u, dt, (u.falling ? -u.falling * u.falling * 9 : 0) + lift, { flail: !!u.falling || sp > 300, mood: u.dashT > 0 ? 'grit' : null });
        if (u.ring) u.ring.visible = false;
      });
    };
    g.draw = () => drawLabels(g);
    return g;
  },
};

// ---------- Desk Fan Gale (brawl in the wind) ----------
MINIS.fan = {
  name: 'Desk Fan Gale', kind: 'BRAWL',
  how: 'A giant desk fan sweeps back and forth across the desk and blows everyone toward the edges, with big gusts now and then. Stay out of the wind, or use it: punch, grab and throw the others downwind. Last one on the desk wins.',
  controls: [['stick', 'Move'], ['A', 'Jump'], ['X', 'Punch (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const K = AK(seats), CX = 700, CY = 400, HX = 480 * K, HY = 300 * K, FANX = CX - HX - 180, FANY = CY;
    const world = makeWorld({ bg: '#1c120a', camPos: camK([-1, 13, 10.5], K), look: camK([-1, 0, 0.4], K), shadowBox: 19 * K, fog: [20, 44], sunPos: [5, 16, 8] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 45, done: false, ranks: null, us: [], gust: 0, nextGust: 6, ang: 0, banner: null };
    const n = seats.length;
    seats.forEach((s, i) => { const a = Math.PI / 4 + i * Math.PI / 2; g.us.push(makeRunner(s, CX + Math.cos(a) * 230, CY + Math.sin(a) * 150)); });
    g.us.forEach(u => u.dashCd = 1.5);
    world.scene.add(floorPlane(100, 100, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [10, 10]), -4));
    mk(roundedBox(HX * 2 * S3, 0.5, HY * 2 * S3, 0.12), mat('#b5793f', { r: 0.45, cc: 0.5, map: woodTex('#b5793f', 'rgba(80,40,15,0.35)', [3, 2]) }), 0, -0.25, 0, world.scene);
    const fan = new THREE.Group(); fan.position.set((FANX - CX) * S3, 0, 0); world.scene.add(fan);
    mk(roundCyl(1.1, 0.3, 0.1, 40), mat('#3a3e47', { r: 0.4, cc: 0.8 }), 0, -0.1, 0, fan);
    mk(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 16), mat('#c9ccd1', { m: 0.9, r: 0.25 }), 0, 1.0, 0, fan);
    const head = new THREE.Group(); head.position.y = 2.2; fan.add(head);
    mk(GEO.sphere, mat('#3a3e47', { r: 0.4, cc: 0.8 }), -0.25, 0, 0, head).scale.set(0.45, 0.4, 0.4);
    const blades = new THREE.Group(); blades.position.x = 0.35; head.add(blades);
    for (let k = 0; k < 4; k++) { const b = mk(GEO.sphere, mat('#5fd3e0', { r: 0.3, cc: 1, op: 0.85 }), 0, 0, 0, blades); b.scale.set(0.05, 0.75, 0.28); b.position.y = 0; b.rotation.x = k * Math.PI / 2; b.translateY(0.55); }
    for (let k = 0; k < 3; k++) mk(new THREE.TorusGeometry(0.4 + k * 0.4, 0.025, 6, 40), mat('#c9ccd1', { m: 0.9, r: 0.25 }), 0.5, 0, 0, head).rotation.y = Math.PI / 2;
    addToys(g);
    g.edgeDist = u => Math.min(HX - Math.abs(u.x - CX), HY - Math.abs(u.y - CY));
    addPhysProps(g, { kinds: ['crumb', 'cube', 'button'], n: 12, y: 0, size: 0.18, ...rectProps(CX, CY, HX, HY) }); g.propForce = (x, y) => { const w = windAt(x, y); return [w[0] * 0.7, w[1] * 0.7]; }; g.fanPos = [FANX, FANY];
    addCover(g, [['book', CX - 160, CY - 120, 60], ['box', CX + 60, CY + 140, 60], ['spool', CX + 230, CY - 60, 50]]);
    const streaks = [];
    const margin = (x, y) => Math.min(HX - Math.abs(x - CX), HY - Math.abs(y - CY));
    const windAt = (x, y) => {
      const dx = x - FANX, dy = y - FANY, d = Math.hypot(dx, dy) || 1;
      const dir = [Math.cos(g.ang), Math.sin(g.ang)], cosA = (dx * dir[0] + dy * dir[1]) / d;
      if (cosA < 0.93) return [0, 0, 0];
      const f = (g.gust > 0 ? 900 : 300) * (1 - Math.min(1, d / 1500)) * (cosA - 0.93) / 0.07 * windCover(g, x, y);
      return [dx / d * f, dy / d * f, f];
    };
    const ai = u => {
      if (aiGrabLogic(g, u, (x, y) => { const w = windAt(x, y); if (w[2] > 50) { const m = Math.hypot(w[0], w[1]); return [w[0] / m, w[1] / m]; } return edgeDirRect(CX, CY, HX, HY)(x, y); }, v => margin(v.x, v.y) < 90 || v.dizzy > 0)) return;
      let best = [0, 0], bs = -1e9;
      for (let k = 0; k < 17; k++) {
        const a = k * Math.PI / 8, dx = k === 16 ? 0 : Math.cos(a), dy = k === 16 ? 0 : Math.sin(a), nx = u.x + dx * 80, ny = u.y + dy * 80;
        let sc = Math.min(margin(nx, ny), 90) * 2 - windAt(nx, ny)[2] * 0.4 + rand(0, 12) - Math.abs(nx - (CX - HX * 0.5)) * 0.05;
        if (margin(nx, ny) < 15) sc -= 500;
        if (sc > bs) { bs = sc; best = [dx, dy]; }
      }
      u.ai.dx = best[0]; u.ai.dy = best[1];
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt; g.nextGust -= dt; g.gust -= dt;
      g.ang = Math.sin(g.t * 0.55) * 0.55;
      if (g.nextGust <= 0) { g.gust = 1.6; g.nextGust = Math.max(3.5, 7 - g.t * 0.08); g.banner = { text: 'GUST!', t: 1.2 }; sfx('whoosh'); SHAKE = 8; }
      for (const u of g.us) { if (!u.alive || u.falling || u.heldBy || u.out >= 0 || u.hang > 0) continue; const w = windAt(u.x, u.y); u.kx += w[0] * dt * kbOf(u); u.ky += w[1] * dt * kbOf(u); u.windy = w[2]; }
      stepRunners(g, dt, ai, { grab: true });
      for (const u of g.us) {
        if (!u.alive) continue;
        if (u.falling) { u.falling += dt; u.x += u.kx * dt * 0.5; u.y += u.ky * dt * 0.5; if (u.falling > 1.0) u.alive = false; continue; }
        if (margin(u.x, u.y) < -6 && !(u.z > 0) && !u.heldBy) ringOut(g, u);
      }
      if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => {
      head.rotation.y = -g.ang; blades.rotation.x += dt * (g.gust > 0 ? 40 : 18);
      if (Math.random() < dt * (g.gust > 0 ? 70 : 25)) {
        const m = mk(GEO.sphereLo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 }), fan.position.x + 0.6, rand(0.4, 2.6), rand(-0.6, 0.6), world.scene, false);
        const a = g.ang + rand(-0.18, 0.18); m.userData = { vx: Math.cos(a) * 12, vz: Math.sin(a) * 12, life: 1.3 }; m.scale.set(0.3, 0.03, 0.03); m.rotation.y = -a; streaks.push(m);
      }
      for (let i = streaks.length - 1; i >= 0; i--) { const m = streaks[i], d = m.userData; d.life -= dt; m.position.x += d.vx * dt; m.position.z += d.vz * dt; m.material.opacity = Math.max(0, d.life * 0.4); if (d.life <= 0) { world.scene.remove(m); streaks.splice(i, 1); } }
      for (const u of g.us) syncToy(g, u, dt, u.falling ? -u.falling * u.falling * 10 : 0, { flail: u.windy > 150 });
    };
    g.draw = () => { drawLabels(g); if (g.banner) txt(g.banner.text, W / 2, 140, 64, '#bfefff', 'center', 10); };
    return g;
  },
};

// ---------- Shelf Climb (brawl on stepped shelves) ----------
MINIS.shelf = {
  name: 'Shelf Climb', kind: 'BRAWL',
  how: 'Three shelves step up toward the back. Jump to climb onto a higher shelf, walk off to drop down. Fall all the way to the floor and you are out. Punch, grab, throw and dropkick everyone else off.',
  controls: [['stick', 'Move'], ['A', 'Jump (climb up)'], ['X', 'Punch (in air: dropkick · carrying: headbutt)'], ['B', 'Grab · hold B to swing, let go to throw'], ['Y', 'Dodge roll']],
  create(seats) {
    const CX = 640, CY = 400;
    const world = makeWorld({ bg: '#1c120a', camPos: [0, 14.5, 14.5], look: [0, 0.6, 0.5], shadowBox: 22, fog: [20, 46], sunPos: [5, 16, 10] });
    const g = { hangOK: true, CX, CY, world, t: 0, limit: 50, done: false, ranks: null, us: [], banner: null };
    const SH = [
      { x0: 230, x1: 1050, y0: 425, y1: 650, h: 0, col: '#b5793f' },
      { x0: 320, x1: 960, y0: 265, y1: 445, h: 62, col: '#a86c35' },
      { x0: 470, x1: 810, y0: 140, y1: 285, h: 124, col: '#9a612f' },
    ].map(sh => ({ ...sh, x0: CX + (sh.x0 - CX) * 1.5, x1: CX + (sh.x1 - CX) * 1.5, y0: CY + (sh.y0 - CY) * 1.85, y1: CY + (sh.y1 - CY) * 1.85 }));   // v4.12: deeper shelves (rounds were over in seconds)
    g.edgeDist = u => Math.max(...SH.map(sh => Math.min(u.x - sh.x0, sh.x1 - u.x, u.y - sh.y0, sh.y1 - u.y)));   // how far from falling to the floor (the shelves' outline)
    g.hz = { kind: 'pencil', sh: SH };                                       // a pencil rolls across a shelf (pergame.js)
    const shelfAt = (x, y) => { let best = null; for (const sh of SH) if (x >= sh.x0 && x <= sh.x1 && y >= sh.y0 && y <= sh.y1 && (!best || sh.h > best.h)) best = sh; return best; };
    const n = seats.length;
    seats.forEach((s, i) => { const u = makeRunner(s, CX + (i - 1.5) * 300, CY + 250); u.gh = 0; g.us.push(u); });
    g.us.forEach(u => u.dashCd = 1.5);
    world.scene.add(floorPlane(100, 100, woodTex('#5a3a22', 'rgba(30,15,5,0.45)', [10, 10]), -3));
    for (const sh of SH) {
      const w = (sh.x1 - sh.x0) * S3, d = (sh.y1 - sh.y0) * S3, top = sh.h * S3, hgt = top + 3;
      mk(roundedBox(w, hgt, d, 0.08), mat(sh.col, { r: 0.5, cc: 0.4, map: woodTex(sh.col, 'rgba(60,30,10,0.35)', [2, 1]) }), ((sh.x0 + sh.x1) / 2 - CX) * S3, top - hgt / 2, ((sh.y0 + sh.y1) / 2 - CY) * S3, world.scene);
    }
    const bookCols = ['#e8473f', '#3d7be0', '#3fb35a', '#f2c230', '#9b7bff', '#ff7fae'];
    for (let k = 0; k < 14; k++) { const hgt = rand(1.2, 1.9); mk(roundedBox(rand(0.25, 0.45), hgt, 1.1, 0.04), mat(pick(bookCols), { r: 0.6, cc: 0.3 }), (SH[2].x0 + 20 - CX) * S3 + k * 0.7, 124 * S3 + hgt / 2, (SH[2].y0 + 10 - CY) * S3 - 0.6, world.scene); }
    addToys(g);
    const ai = u => {
      if (aiGrabLogic(g, u, (x, y) => { const sh = shelfAt(x, y); if (!sh) return [0, 1]; const ex = Math.min(x - sh.x0, sh.x1 - x), ey = sh.y1 - y; return ex < ey ? [x - sh.x0 < sh.x1 - x ? -1 : 1, 0] : [0, 1]; }, v => { const sh = shelfAt(v.x, v.y); return !sh || v.dizzy > 0 || Math.min(v.x - sh.x0, sh.x1 - v.x, sh.y1 - v.y) < 80; })) return;
      const f = chaseNearest(g, u);
      const here = shelfAt(u.x, u.y);
      if (f && f.gh > u.gh && !(u.z > 0) && Math.hypot(f.x - u.x, f.y - u.y) < 260 && Math.random() < 0.25) u.ai.jump = true;
      if (here && !f) { u.ai.dx = (CX - u.x) / 300; u.ai.dy = 0; }
      if (here) { const nx = u.x + u.ai.dx * 60, ny = u.y + u.ai.dy * 60; if (!shelfAt(nx, ny)) { u.ai.dx = -u.ai.dx; u.ai.dy = -u.ai.dy; } }
    };
    g.update = dt => {
      if (g.done) return;
      g.t += dt;
      const prev = g.us.map(u => [u.x, u.y]);
      stepRunners(g, dt, ai, { grab: true });
      g.us.forEach((u, i) => {
        if (!u.alive) return;
        if (u.falling) { u.falling += dt; if (u.falling > 1.0) u.alive = false; return; }
        if (u.heldBy) { const hb = u.heldBy; u.gh = hb.gh; return; }
        if (u.hang > 0) return;
        const sh = shelfAt(u.x, u.y);
        if (!sh) { if (!(u.z > 0)) { ringOut(g, u); u.gh = u.gh; } return; }
        const alt = u.gh + (u.z || 0);
        if (sh.h > alt + 4) { u.x = prev[i][0]; u.y = prev[i][1]; u.kx *= -0.3; u.ky *= -0.3; u.mvx = u.mvy = 0; u.blocked = true; return; }
        u.blocked = false;
        if (sh.h !== u.gh) { u.z = Math.max(0, alt - sh.h); u.gh = sh.h; if (u.z > 0 && !(u.vz > 0)) u.vz = 0; }
      });
      const standing = g.us.filter(u => u.out < 0).length, settling = g.us.some(u => u.alive && u.falling);
      if ((standing <= 1 && !settling) || g.t >= g.limit) { g.done = true; g.ranks = placesFrom(g.us); }
    };
    world.tick = dt => { for (const u of g.us) syncToy(g, u, dt, u.falling ? (u.gh * S3) - u.falling * u.falling * 9 : u.gh * S3); };
    g.draw = () => drawLabels(g);
    return g;
  },
};

const MINI_IDS = Object.keys(MINIS);
