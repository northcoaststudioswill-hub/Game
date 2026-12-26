'use strict';
// Starhaven (3D): who moves. Wren (walk into a run, a three-cut dagger combo, a dodge roll, her father's bow drawn
// to her cheek), the people of Hollowmere (they turn to look at her, and talk), wolves (they circle, crouch, lunge,
// and run when hurt), arrows, and the low star, which does not run.
(function (S) {
  const A = S.actors = { npcs: [], wolves: [], arrows: [] };
  const v3 = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);

  // ---------------------------------------------------------------- Wren
  A.makePlayer = function (x, z, yaw, over) {   // over: what she will be wearing in the part being opened, so she is only built once
    const fig = S.rig.build('wren', over); fig.isPlayer = true; S.gfx.scene.add(fig.group);
    const p = A.player = { fig, pos: v3(x, S.world.height(x, z), z), yaw: yaw || 0, speed: 0, vx: 0, vz: 0, state: 'free', t: 0, hp: S.T.hearts, ink: S.T.inkMax, inv: 0, combo: 0, queued: false, hit: {}, draw: 0, control: true, h: 1.66 }; if (over) { p.over = over; p.fresh = true; }
    return p;
  };
  // change what she wears: the figure is rebuilt in place, with the same position and heading
  A.dressPlayer = function (over) {
    const p = A.player, old = p.fig; if (p.fresh && JSON.stringify(p.over) === JSON.stringify(over)) { p.fresh = false; return; }   /* she was built in these clothes a moment ago */ p.fresh = false; S.gfx.scene.remove(old.group); p.over = over;
    const fig = S.rig.build('wren', over); fig.isPlayer = true; S.gfx.scene.add(fig.group); fig.group.position.copy(p.pos); fig.group.rotation.y = p.yaw; p.fig = fig;
  };
  // the debt: a ring of tiny violet stars round her left wrist (Caelum's name, written in a hand she can't read)
  A.wristRing = function () {
    const p = A.player, J = p.fig.J, H = p.fig.H, g = new THREE.Group(); p.fresh = false; g.position.y = -H * 0.01; J.wrL.add(g);
    const r = new THREE.Mesh(new THREE.TorusGeometry(H * 0.026, H * 0.003, 4, 20), S.gfx.glow('#c8b8ff')); r.rotation.x = Math.PI / 2; g.add(r);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = S.gfx.glowSprite(i % 2 ? '#ffffff' : '#a888ff', H * 0.03, 0.9); s.position.set(Math.cos(a) * H * 0.026, 0, Math.sin(a) * H * 0.026); g.add(s); }
    const gl = S.gfx.glowSprite('#8a7aff', H * 0.12, 0.4); g.add(gl); p.wrist = g;
  };
  A.cameraBasis = function () { const y = S.cam.yaw; return { fx: Math.sin(y), fz: Math.cos(y), rx: -Math.cos(y), rz: Math.sin(y) }; };

  A.updatePlayer = function (dt) {
    const p = A.player, I = S.input, T = S.T; if (!p) return;
    if (p.stair) { A.stairStep(p, dt); p.vx = p.vz = 0; p.speed = p.moving; const g = p.fig.group, a = p.fig.anim; g.position.copy(p.pos); g.rotation.y = p.yaw; a.speed = p.moving; a.mode = 'idle'; a.armed = false; p.fig.update(dt); return; } if (p.fig.anim.stairs) p.fig.anim.stairs = null;   // up or down a stair, in a scene
    if (p.flying) { if (S.flight.tick) S.flight.tick(dt); return; }   // in the air between the Dawnhold and Starhaven: the flight moves her
    if (S.dev && S.dev.on && S.dev.fly) { S.dev.flyStep(p, dt); return; }   // the dev menu's fly: no walls, no gravity
    p.t += dt; if (p.inv > 0) p.inv -= dt; if (p.counter > 0) { p.counter -= dt; if (Math.random() < 0.5) S.fx.mote(v3(p.pos.x + (Math.random() - 0.5) * 0.5, p.pos.y + 0.3 + Math.random() * 1.2, p.pos.z + (Math.random() - 0.5) * 0.5), '#3ab8ff', 0.16, 0.35); }
    let mx = 0, mz = 0;
    if (p.control) { const b = A.cameraBasis(); mx = b.fx * I.move.y + b.rx * I.move.x; mz = b.fz * I.move.y + b.rz * I.move.x; }
    if (p.auto) { const dx = p.auto.x - p.pos.x, dz = p.auto.z - p.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) { p.auto = null; } else { mx = dx / d * (p.autoSpeed || 0.55); mz = dz / d * (p.autoSpeed || 0.55); } }
    const mag = Math.min(1, Math.hypot(mx, mz));
    p.aimX = mx; p.aimZ = mz; p.aimM = mag;   // where the stick points, for steering a cut
    // ---- what she is doing
    if (p.climb && p.state === 'free' && p.control) {   // in the Climb, with Caelum's light: jump, jump again off nothing, dash
      if (I.take('dodge')) jump(p);
      else if (I.take('bow')) dash(p, mx, mz, mag);
      I.take('attack');
    } else if (p.state === 'free' && p.control) {
      if ((p.atkQ && p.t - p.atkQ < 0.6) || I.take('attack')) startAttack(p);   /* (atkQ: a cut asked for late in a roll comes out of it) */
      else if (I.take('dodge')) startRoll(p, mx, mz, mag);
      else if ((I.held.bow || I.take('bow')) && p.fig.J.bowM && !(p.nockT > 0)) enterBow(p);   /* no bow on her (the gown), no aiming */
      else if (I.take('paint')) startPaint(p);
      else if (I.take('interact')) S.story.interact();
    }
    if (p.state === 'mantle') { if (I.take('dodge')) p.jumpQ = p.t; mantle(p); }
    if (p.state === 'attack') {
      const sp = p.special, W = winOf(p); p.k = (p.t - p.st) / (p.dur || W.dur);
      if (I.take('attack')) p.queued = true;
      if (!sp && p.k > 0.15 && !p.strokeQ && S.flags.canPaint && (p.ink || 0) >= 1 && I.take('paint')) p.strokeQ = true;   // paint out of a cut (asked for early, it waits for the cut to land)
      if (I.take('dodge')) p.dodgeQ = true;   // a dodge: at once in the wind-up (a feint) or once the blade is through; asked for while it swings, it waits for the swing
      if (p.dodgeQ && (p.k < W.lock || p.k >= W.open)) { p.dodgeQ = false; startRoll(p, mx, mz, mag); }
      else if (!p.dodgeQ && !sp && !p.queued && !p.strokeQ && p.k > W.open && p.fig.J.bowM && (I.held.bow || I.take('bow'))) enterBow(p);   // the cut has landed: the knife away, the bow up, without waiting out the recovery
      else if (p.strokeQ && p.k > 0.42) { p.strokeQ = false; startStroke(p); }   // a written stroke flies from her hand
      else {
        if (!p.slashed && p.k > W.fx) { p.slashed = true; slashFx(p); }
        if (p.combo === 2 && !sp && !p.slammed && p.k > 0.45) { p.slammed = true; slamDown(p); }
        hitFront(p, W);
        stepIn(p, W, dt);
        if (p.queued && p.combo < 2 && p.k >= W.chain) { p.combo++; startAttack(p, true); }   // the next cut flows straight out of this one once it has landed: no waiting out the recovery
        else if (!sp && !p.queued && p.combo === 0 && p.k >= 0.72 && I.held.attack) { p.state = 'charge'; p.st = p.t; p.chargeT = 0; p.k = 0; p.lvl = 0; S.audio.sfx('draw'); }   // still held after the first cut: she gathers for a charged one
        else if (p.k >= 1) { p.afterCut = { c: p.combo, t: p.t, sp }; p.state = 'free'; p.combo = 0; p.special = null; }
      }
    } else if (p.state === 'charge') {   // held: coiled, gathering; let go to go through them
      p.chargeT += dt; p.k = Math.min(1, p.chargeT / 1.0); const lv = p.chargeT >= 1.0 ? 2 : p.chargeT >= 0.4 ? 1 : 0;
      if (lv > p.lvl) { p.lvl = lv; const at = v3(p.pos.x, p.pos.y + 1.0, p.pos.z); S.fx.burst(at, lv === 2 ? ['#ffffff', '#ffe066', '#ff9a3a'] : ['#ffe8a0', '#ffd27a'], lv === 2 ? 22 : 12, 2.2, 0.16, { life: 0.4 }); S.audio.sfx('chime'); if (lv === 2) S.cam.shake(0.25); }
      if (p.lvl && Math.random() < dt * (p.lvl === 2 ? 40 : 18)) { const hb = handPos(p, 'R'); S.fx.mote(hb, p.lvl === 2 ? '#ffe066' : '#ffd8a0', 0.1, 0.3); }
      const tg = S.cam.lock || nearestFoe(p, 9); if (tg) p.yaw = S.dampAng(p.yaw, Math.atan2(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z), 8, dt); else if (mag > 0.3) p.yaw = S.dampAng(p.yaw, Math.atan2(mx, mz), 6, dt);
      if (I.take('dodge')) startRoll(p, mx, mz, mag);
      else if (!I.held.attack) { if (p.lvl) startLunge(p); else { p.state = 'free'; p.combo = 0; } }
    } else if (p.state === 'lunge') {   // through them: fast and low, cutting everything she passes, then a slide to a stop
      p.k = (p.t - p.st) / p.dur; const sp = (p.k < 0.45 ? 13 * (1 - p.k / 0.45 * 0.7) : Math.max(0, 3 * (1 - (p.k - 0.45) / 0.3))) * (p.lungeS || 1);   // scaled so she comes out the far side of the one she aimed at, never inside it
      const ox2 = p.pos.x, oz2 = p.pos.z; p.pos.x += p.ldx * sp * dt; p.pos.z += p.ldz * sp * dt;
      if (p.k > 0.5 && p.lungeT && !p.lungeT.dead) p.yaw = S.dampAng(p.yaw, Math.atan2(p.lungeT.pos.x - p.pos.x, p.lungeT.pos.z - p.pos.z), 9, dt);   // skids round to face what she went through
      if (p.k < 0.45 && Math.random() < dt * 60) S.fx.mote(v3(p.pos.x, p.pos.y + 0.9, p.pos.z), p.lvl === 2 ? '#ffe066' : '#ffd8a0', 0.18, 0.3);
      if (p.ghosts < 3 && p.k > 0.05 + p.ghosts * 0.1) { p.ghosts++; if (!S.settings.calm) S.fx.ghost(p.fig); }
      if (p.k > 0.04 && p.k < 0.5) lungeHits(p, ox2, oz2);
      if (I.take('attack') && p.k > 0.55) { p.state = 'attack'; startAttack(p, true); p.combo = 1; }   // out of the slide straight into the second cut
      else if (p.k >= 1) { p.state = 'free'; p.recoverT = 0.22; clearOf(p); }
    } else if (p.state === 'stroke') {   // the written stroke, out of a cut: a crescent of her paint thrown along the line of it
      p.k = (p.t - p.st) / 0.44; if (I.take('attack')) p.queued = true;
      if (!p.painted && p.k > 0.34) { p.painted = true; throwStroke(p); }
      if (I.take('dodge')) startRoll(p, mx, mz, mag);
      else if (p.queued && p.k >= 0.6) { p.combo = Math.min(2, p.combo + 1); p.state = 'attack'; startAttack(p, true); }   // and the chain goes on
      else if (p.k >= 1) { p.state = 'free'; p.combo = 0; }
    } else if (p.state === 'parry') {
      p.k = (p.t - p.st) / 0.34; if (I.take('attack')) { startAttack(p); } else if (p.k >= 1) p.state = 'free';
    } else if (p.state === 'roll') {
      p.k = Math.min(1, (p.t - p.st) / T.rollTime); const sp = p.rollV = T.rollSpeed * (0.5 + 0.75 * (1 - p.k) * (1 - p.k));   // a burst off the ground that eases as she comes up (as far as ever: 0.75 of full speed over the roll)
      if (I.take('bow') && p.fig.J.bowM) p.quickShot = true;   /* asked for mid-roll: a snap shot as she comes up */
      if (p.k > 0.4 && I.take('attack')) p.atkQ = p.t;   /* a cut asked for as she comes up: it waits for the roll, then the cut out of the dodge */
      if (p.ghosts < 3 && p.k > 0.22 + p.ghosts * 0.2) { p.ghosts++; if (!S.settings.calm) S.fx.ghost(p.fig); }   // she leaves the violet of her light behind her
      p.pos.x += p.rdx * sp * dt; p.pos.z += p.rdz * sp * dt;
      if (p.k >= 1) { p.state = 'free'; p.cool = T.rollCool; p.recoverT = 0.22; p.lastDodge = { style: p.rollStyle, t: p.t };
        if (p.quickShot) { p.quickShot = false; const tg = S.cam.lock || nearestFoe(p, 18); if (tg) p.yaw = Math.atan2(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z); p.draw = 0.7; p.snap = tg; loose(p); S.fx.slow(0.5, 0.18); } }
    } else if (p.state === 'bow') {   // the draw: quick off the rest, heavier as the limbs take the strain; full draw is a held breath
      const held = I.held.bow, was = p.draw;
      if (p.nockT > 0) p.draw = 0;   // the next arrow, from the quiver to the string
      else p.draw = Math.min(1, p.draw + dt / T.bowDraw * (1.35 - 0.6 * p.draw));   /* the same time to a full draw as a steady pull, but the first half comes fast */
      if (was < 0.5 && p.draw >= 0.5) S.audio.sfx('creak');   /* the limbs taking the strain */
      if (was < 1 && p.draw >= 1) fullDraw(p);
      if (p.draw >= 1 && Math.random() < 0.3) S.fx.mote(arrowTip(p), S.flags.silver ? '#e8f0ff' : '#ffe066', 0.05, 0.3);   // the head catches the light
      // she faces where she will shoot: the locked target, or the way the camera looks
      const tg = S.cam.lock; const want = tg ? Math.atan2(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z) : S.cam.yaw; p.yaw = S.dampAng(p.yaw, want, 10, dt);
      if (I.take('dodge')) { if (p.draw > 0.3) p.keepDraw = { d: p.draw, t: p.t }; startRoll(p, mx, mz, mag); }   // out of the draw into a roll, the arrow kept on the string
      else if (I.take('paint') && S.flags.canPaint) { p.state = 'free'; startPaint(p); }   // the bow down, the brush up
      else if (I.take('attack')) { if (p.draw > 0.25) loose(p); }   // strike while drawn: loose now and stay on the mark, the next arrow coming up
      else if (!held) { if (p.draw > 0.08) loose(p); p.state = 'free'; }
    } else if (p.state === 'paint') {   // a flick of the brush, and a ward of light stands across her path
      p.k = (p.t - p.st) / 0.46; if (!p.painted && p.k > 0.42) { p.painted = true; S.paint ? S.paint.cast(p) : S.ash.paintWard(p); }
      if (I.take('dodge')) startRoll(p, mx, mz, mag); else if (p.k >= 1) p.state = 'free';
    } else if (p.state === 'hurt') { if (p.t - p.st > 0.35) p.state = 'free'; p.pos.x += p.kx * dt; p.pos.z += p.kz * dt; const kd = Math.exp(-6.3 * dt); p.kx *= kd; p.kz *= kd; }   // thrown back, the same distance at any frame rate
    // ---- moving. On the ground her speed and her heading are steered apart: she pushes off at once and gets up to a
    // run in about a fifth of a second, a hard turn at a run is an arc that costs her some speed, a reversal is a
    // planted pivot, and letting go stops her in a step or two. In the Climb (and in the air) she is quick and sure.
    if (p.cool > 0) p.cool -= dt;
    if (p.rollQ) { if (p.t - p.rollQ > 0.3) p.rollQ = 0; else if (p.state === 'free' && p.control && !p.climb && !(p.cool > 0)) { p.rollQ = 0; startRoll(p, mx, mz, mag); } }   // a roll asked for as the last one ends comes straight after it
    if (p.state === 'attack' && !p.special && p.control && !p.climb) {
      if (p.k < 0.2 && mag > 0.3 && !S.cam.lock && !nearestFoe(p, 3.5)) p.yaw = S.dampAng(p.yaw, Math.atan2(mx, mz), 40, dt);   // no one to cut at: the cut goes where the stick points
      else if (p.k > 0.8 && mag > 0.5 && !p.queued && !p.strokeQ && !I.held.attack) { p.afterCut = { c: p.combo, t: p.t, sp: null }; p.state = 'free'; p.combo = 0; p.recoverT = 0.22; }   // the cut has landed: she can step out of its follow-through
    }
    const canMove = p.state === 'free' || p.state === 'bow' || p.state === 'scripted', ox = p.pos.x, oz = p.pos.z;
    const top = mag <= 0 ? 0 : p.state === 'bow' ? T.walk * 0.6 : mag < 0.55 ? T.walk * mag / 0.55 : mag < 0.9 ? T.walk + (T.run - T.walk) * S.smooth((mag - 0.55) / 0.35) : T.run;   // a walk over most of the stick's range, a run at the end of it
    let head = p.yaw;
    if (p.climb || p.air) {
      const tvx = canMove && mag > 0 ? mx / mag * top : 0, tvz = canMove && mag > 0 ? mz / mag * top : 0;
      p.vx = S.damp(p.vx, tvx, 14, dt); p.vz = S.damp(p.vz, tvz, 14, dt);
      if (p.state === 'free' && p.control && mag > 0.5 && Math.hypot(p.vx, p.vz) > 3.4 && !p.air && !(p.pivotT > 0)) { const d = S.angDiff(Math.atan2(p.vx, p.vz), Math.atan2(mx, mz)); if (Math.abs(d) > 2.1) { p.pivotT = 0.2; p.pivotDir = Math.sign(d); p.vx *= 0.35; p.vz *= 0.35; S.audio.sfx('step'); } }
      if (p.pivotT > 0) { p.pivotT -= dt; p.vx *= Math.exp(-6 * dt); p.vz *= Math.exp(-6 * dt); }
      head = Math.atan2(p.vx, p.vz);
    } else if (p.state === 'roll') { p.vx = p.rdx * p.rollV; p.vz = p.rdz * p.rollV; head = Math.atan2(p.rdx, p.rdz); }   // the roll carries her (see the roll): what it leaves her with, she runs on with
    else {
      let s = Math.hypot(p.vx, p.vz), h = s > 0.05 ? Math.atan2(p.vx, p.vz) : p.yaw;
      const steer = canMove && mag > 0, wh = steer ? Math.atan2(mx, mz) : h;
      if (p.pivotT > 0) p.pivotT -= dt;
      if (steer) {
        const d = S.angDiff(h, wh);
        if (p.state === 'free' && p.control && s > 3.4 && Math.abs(d) > 2.1 && !(p.pivotT > 0)) { p.pivotT = 0.2; p.pivotDir = Math.sign(d); s *= 0.3; h = wh; S.audio.sfx('step'); }   // a hard reversal at speed: plant and push off the other way
        else h = S.dampAng(h, wh, s < 1.4 ? 40 : S.lerp(18, 11, S.clamp((s - 1.4) / (T.run - 1.4), 0, 1)), dt);   // from a standstill she simply goes; at a run, an arc
      }
      const bend = Math.abs(S.angDiff(h, wh)), ts = (steer ? top : 0) * (1 - 0.25 * S.clamp((bend - 0.3) / 1.2, 0, 1));   // leaning into a hard turn costs her a little speed
      if (ts > s) s = Math.min(ts, s + (T.accelLin + T.accel * (ts - s)) * dt * (p.pivotT > 0 ? 0.6 : 1));
      else s = Math.max(ts, s - ((ts > 0 ? 0 : T.decelLin) + T.decel * (s - ts)) * dt);   // easing off to a walk or into a turn bleeds speed; letting go pulls her up
      p.vx = Math.sin(h) * s; p.vz = Math.cos(h) * s; head = steer ? wh : h;
    }
    if (p.dashT > 0) { p.dashT -= dt; p.pos.x += p.dashV.x * dt; p.pos.z += p.dashV.z * dt; if (Math.random() < 0.8) S.fx.mote(v3(p.pos.x, p.pos.y + 0.9, p.pos.z), '#a888ff', 0.22, 0.3); }
    else if (canMove) { p.pos.x += p.vx * dt; p.pos.z += p.vz * dt; }
    if (p.state === 'free' && (p.climb || p.air ? Math.hypot(p.vx, p.vz) > 0.3 : Math.hypot(p.vx, p.vz) > 0.3 || (p.control && mag > 0.15))) {
      const s = Math.hypot(p.vx, p.vz), rate = p.climb || p.air ? T.turn : S.lerp(22, 13, S.clamp(s / T.run, 0, 1));   // quick to face the way she goes when slow, steadier at a run
      p.yaw = S.dampAng(p.yaw, head, rate * (p.pivotT > 0 ? 2.2 : 1), dt);
    }
    // ---- the ground and walls
    let r = S.world.resolve(p.pos.x, p.pos.z, 0.38); if (r[0] !== p.pos.x || r[1] !== p.pos.z) r = S.world.resolve(r[0], r[1], 0.38); p.pos.x = r[0]; p.pos.z = r[1];   // twice when pushed: in a corner between two things, one push must not leave her inside the other
    if (S.world.blocked(p.pos.x, p.pos.z) && !S.world.blocked(ox, oz) && (S.world.inVault(p.pos.x) || S.world.inTide(p.pos.x) || S.world.inUmbra(p.pos.z))) { if (!S.world.blocked(p.pos.x, oz)) p.pos.z = oz; else if (!S.world.blocked(ox, p.pos.z)) p.pos.x = ox; else { p.pos.x = ox; p.pos.z = oz; } }   // the Vault's walls and the Umbra's island edges: she slides along them (into a narrow bridge's mouth, not stopped dead beside it)
    if (canMove && !p.climb && !(p.dashT > 0) && dt > 1e-3) {   // what a wall took off her step comes off her speed too: she slides along it, and never runs on the spot against it
      const ax = (p.pos.x - ox) / dt, az = (p.pos.z - oz) / dt; if (ax * ax + az * az < p.vx * p.vx + p.vz * p.vz - 1e-4) { p.vx = ax; p.vz = az; } }
    p.speed = Math.hypot(p.vx, p.vz) * (canMove ? 1 : 0);
    if (p.speed > 3 && !p.air && !S.world.inDawn(p.pos.z) && !S.world.inUmbra(p.pos.z) && !S.world.inStar(p.pos.x) && p.pos.x < 2700 && Math.random() < dt * 16)   // snow kicked up behind her running feet
      S.fx.burst(v3(p.pos.x - Math.sin(p.yaw) * 0.2, p.pos.y + 0.08, p.pos.z - Math.cos(p.yaw) * 0.2), ['#ffffff', '#e8ecff'], 1, 1.2, 0.16, { up: 1.2, life: 0.45, grav: 4, drag: 2 });
    if (S.world.blocked(p.pos.x, p.pos.z) && !S.world.blocked(ox, oz)) {   // the ice is too thin to bear her; or there is nothing there at all
      p.pos.x = ox; p.pos.z = oz; p.vx *= -0.3; p.vz *= -0.3; if (!S.world.inUmbra(p.pos.z) && !S.world.inStar(p.pos.x) && p.pos.x < 2700 && (!p.iceT || p.t - p.iceT > 1.2)) { p.iceT = p.t; S.audio.sfx('crack'); S.story.event('thinIce'); } }
    if (p.climb) climbFall(p, dt);
    else { if (mark) mark.visible = false; const gh = S.world.height(p.pos.x, p.pos.z); p.pos.y = S.damp(p.pos.y, S.world.onBridge(p.pos.x, p.pos.z) ? Math.max(gh, S.world.bridgeY(p.pos.x)) : gh, 20, dt); }
    // ---- her figure
    const f = p.fig; f.group.position.copy(p.pos); f.group.rotation.y = p.yaw;
    p.breathT = (p.breathT || 0) - dt;   // her breath, in the cold Below
    if (p.breathT < 0 && !S.world.inDawn(p.pos.z) && !S.world.inUmbra(p.pos.z) && !S.world.inStar(p.pos.x)) { p.breathT = p.speed > 3 ? 0.9 : 2.4; const J = f.J, hp = new THREE.Vector3(0, (J.headR || 0.13) * 0.4, (J.headR || 0.13) * 1.1).applyMatrix4(J.head.matrixWorld);
      const close = S.cam.mode === 'cine';   // in a close shot, a wisp, not a cloud over her face
      S.fx.burst(hp, ['#ffffff', '#eef2ff'], close ? 1 : 3, 0.35, close ? 0.035 : 0.075, { life: 0.9, drag: 1.5, up: 0.25, dir: v3(Math.sin(p.yaw) * 0.4, 0, Math.cos(p.yaw) * 0.4) }); }
    p.squash = S.damp(p.squash || 0, 0, 12, dt); f.group.scale.set(1 + p.squash * 0.5, 1 - p.squash, 1 + p.squash * 0.5);   // a little squash when she lands hard
    const a = f.anim; a.speed = p.state === 'free' || p.state === 'bow' || p.state === 'scripted' ? p.speed : 0; a.armed = A.wolves.some(w => !w.dead && w.aggro);
    if (p.flipT > 0) p.flipT -= dt;
    p.airT = (p.airT || 0) + dt; if (p.landT > 0) p.landT -= dt;
    a.mode = p.state === 'mantle' ? 'mantle' : p.flipT > 0 ? 'roll' : p.air ? 'air' : p.state === 'attack' || p.state === 'paint' || p.state === 'charge' || p.state === 'lunge' || p.state === 'stroke' ? 'attack' : p.state === 'parry' ? 'parry' : p.state === 'roll' ? 'roll' : p.state === 'bow' ? 'bow' : p.state === 'hurt' ? 'hurt' : (p.pose || 'idle');
    p.recoverT = Math.max(0, (p.recoverT || 0) - dt); a.recover = p.recoverT / 0.22; a.land = p.landT > 0 ? p.landK * S.smooth(Math.min(1, p.landT / p.landD * 1.25)) : 0; a.dash = p.dashT > 0; a.vy = p.vy || 0; a.airT = p.airT;
    a.move = p.state === 'paint' ? 'paint' : p.state === 'charge' || p.state === 'lunge' || p.state === 'stroke' ? p.state : p.state === 'attack' ? p.special || (p.combo === 2 ? 'over' : null) : null;
    a.k = p.flipT > 0 ? 1 - p.flipT / 0.42 : p.state === 'bow' ? p.draw : p.k; a.style = p.flipT > 0 ? 'flip' : p.rollStyle; a.pivot = Math.max(0, (p.pivotT || 0) / 0.2); a.pivotDir = p.pivotDir; a.combo = p.state === 'paint' ? 1 : p.special ? 2 : p.combo; a.aimPitch = p.state === 'bow' ? S.clamp(-(S.cam.pitch - 0.08) * 0.6, -0.5, 0.6) : 0;   /* level when the aiming camera is level */ if (p.state === 'bow') a.lastPitch = a.aimPitch;
    p.fullT = p.state === 'bow' && p.draw >= 1 ? (p.fullT || 0) + dt : 0; a.fullT = p.fullT; p.releaseT = Math.max(0, (p.releaseT || 0) - dt); p.nockT = Math.max(0, (p.nockT || 0) - dt); a.release = p.releaseT / 0.38; a.speaking = p.speaking;
    if (p.inv <= 0) p.blink = false; f.group.visible = !p.hidden && !(p.blink && p.inv > 0 && Math.floor(p.inv * 14) % 2 && p.state !== 'roll');   // she flickers only after being hurt
    f.update(dt);
  };
  // ---- the Climb: a body that falls
  const GRAV = 22;
  // what the ground gives off where she jumps from it and lands on it: glass-light in the Umbra, snow and slate elsewhere
  const dust = p => S.world.inUmbra(p.pos.z) ? ['#a888ff', '#d8ccff', '#5a3aa8'] : ['#ffffff', '#d8dcf4', '#b8b0d0'];
  function puff(p, n, sp) { S.fx.burst(v3(p.pos.x, p.pos.y + 0.06, p.pos.z), dust(p), n, sp, 0.13, { up: 0.5, life: 0.4, grav: 3, drag: 3 }); }
  function jump(p) {
    if (!p.air || p.coyote > 0) { p.vy = 7.6; p.air = true; p.coyote = 0; p.jumps = 1; p.airT = 0; p.squash = -0.05; p.jumpQ = 0; S.audio.sfx('swing'); puff(p, 5, 1.6); }   // a moment's grace after stepping off an edge
    else if (p.jumps < 2) { p.vy = 7.0; p.jumps = 2; p.airT = 0; p.flipT = 0.42; p.jumpQ = 0; S.audio.sfx('chime'); S.fx.burst(v3(p.pos.x, p.pos.y + 0.2, p.pos.z), ['#a888ff', '#ffffff', '#d8ccff'], 12, 2.5, 0.2, { life: 0.5 }); S.fx.shockwave(v3(p.pos.x, p.pos.y + 0.05, p.pos.z), '#b8a0ff', 1.3, 0.4); }   // off nothing: Caelum's light, a disc of it under her feet
    else p.jumpQ = p.t;   // asked for a moment before she lands: she goes the instant she does
  }
  function dash(p, mx, mz, mag) {
    if (p.dashUsed) return; p.dashUsed = true; p.dashT = 0.2;
    const dx = mag > 0.2 ? mx / mag : Math.sin(p.yaw), dz = mag > 0.2 ? mz / mag : Math.cos(p.yaw); p.dashV = v3(dx * 11, 0, dz * 11); p.yaw = Math.atan2(dx, dz); p.flipT = 0;
    if (p.air) p.vy = Math.max(p.vy, 0.6); S.audio.sfx('roll'); S.fx.burst(v3(p.pos.x, p.pos.y + 0.9, p.pos.z), ['#a888ff', '#ffffff'], 10, 3, 0.25, { life: 0.4 });
  }
  // an edge just too high to land on, right in front of her as she comes down: she catches it and pulls herself up
  function catchLedge(p, U) {
    if (p.vy > 1.2 || p.state !== 'free' || !(p.aimM > 0.3)) return false;
    const dx = p.aimX / p.aimM, dz = p.aimZ / p.aimM, at = s => U.groundAt(p.pos.x + dx * s, p.pos.z + dz * s, p.pos.y + 0.5);
    for (let s = 0.12; s < 0.62; s += 0.07) { const g = at(s); if (g > p.pos.y + 0.28 && Math.abs(at(s + 0.3) - g) < 0.01) {
      p.state = 'mantle'; p.st = p.t; p.k = 0; p.flipT = 0; p.dashT = 0; p.vx = p.vz = 0; p.vy = 0; p.yaw = Math.atan2(dx, dz);
      p.ledge = { x0: p.pos.x, y0: p.pos.y, z0: p.pos.z, x1: p.pos.x + dx * (s + 0.3), y1: g, z1: p.pos.z + dz * (s + 0.3), px: p.pos.x, pz: p.pos.z }; S.audio.sfx('step'); puff({ pos: v3(p.pos.x + dx * s, g, p.pos.z + dz * s) }, 5, 1.2); return true; } }
    return false;
  }
  function mantle(p) {
    const L = p.ledge; p.k = Math.min(1, (p.t - p.st) / 0.42);
    if (!p.climb || Math.hypot(p.pos.x - L.px, p.pos.z - L.pz) > 0.6) { p.state = 'free'; return; }   // the story has moved her: let go
    const up = S.smooth(S.clamp((p.k - 0.12) / 0.6, 0, 1)), on = S.smooth(S.clamp((p.k - 0.42) / 0.58, 0, 1));
    p.pos.set(S.lerp(L.x0, L.x1, on), S.lerp(L.y0, L.y1, up), S.lerp(L.z0, L.z1, on)); L.px = p.pos.x; L.pz = p.pos.z;
    if (p.k >= 1) { p.state = 'free'; p.air = false; p.vy = 0; p.jumps = 0; p.dashUsed = false; p.pos.y = L.y1; if (p.jumpQ && p.t - p.jumpQ < 0.2) jump(p); }
  }
  function climbFall(p, dt) {
    const U = p.plat || S.umbra; if (p.state === 'mantle') { landMark(p, U); return; }
    // a little float at the top of the arc, a little more weight coming down, and an end to how fast she can fall
    p.vy = Math.max(-26, (p.vy || 0) - GRAV * dt * (p.dashT > 0 ? 0.2 : Math.abs(p.vy || 0) < 1.6 ? 0.85 : p.vy < 0 ? 1.13 : 1)); p.pos.y += p.vy * dt;
    if (p.air && catchLedge(p, U)) return;
    U.pushOut(p.pos);
    const g = U.groundAt(p.pos.x, p.pos.z, p.pos.y);
    if (g > -Infinity && p.pos.y <= g && p.vy <= 0) {
      const fell = p.air ? -p.vy : 0; p.pos.y = g; p.vy = 0; p.air = false; p.jumps = 0; p.dashUsed = false;
      if (fell > 3) { const h = S.clamp((fell - 4) / 12, 0, 1); p.landT = p.landD = 0.2 + 0.24 * h; p.landK = 0.45 + 0.55 * h; p.squash = 0.03 + 0.05 * h; S.audio.sfx('step'); puff(p, 7 + Math.round(h * 9), 1.8 + h * 1.6); if (h > 0.55) { p.vx *= 0.5; p.vz *= 0.5; S.audio.sfx('roll'); S.cam.shake(0.18); } }
      if (p.jumpQ && p.t - p.jumpQ < 0.15 && p.state === 'free' && p.control) jump(p); }
    else if (g === -Infinity || p.pos.y > g + 0.05) { if (!p.air) { p.coyote = p.vy <= 0 ? 0.12 : 0; p.airT = 0; p.jumps = Math.max(p.jumps || 0, 1); } p.air = true; }   // walked off an edge: that was her first jump; the one off nothing is still hers
    if (p.coyote > 0) p.coyote -= dt;
    landMark(p, U);
    if (p.plat && p.plat.onFall) { if (p.pos.y < p.plat.fallY) p.plat.onFall(p); }
    else if (p.pos.y < -24) S.story.event(S.umbra.dark && S.umbra.dark.on ? 'caught' : 'fell');
  }
  // where she would come down if she let go now: a ring of light on the ground under her while she is in the air
  let mark = null;
  function landMark(p, U) {
    const g = p && p.climb && p.air && p.state !== 'mantle' && !p.hidden ? U.groundAt(p.pos.x, p.pos.z, p.pos.y) : -Infinity, on = g > -Infinity && p.pos.y - g < 14;
    if (!mark) { if (!on) return; mark = new THREE.Group(); mark.userData.dyn = true; const r = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.37, 32), new THREE.MeshBasicMaterial({ color: '#e8dcff', transparent: true, depthWrite: false, fog: false })), d = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: '#05030c', transparent: true, depthWrite: false, fog: false })); for (const m of [r, d]) { m.rotation.x = -Math.PI / 2; m.userData.dyn = true; mark.add(m); } S.gfx.scene.add(mark); }
    mark.visible = on; if (!on) return; const h = p.pos.y - g, k = S.clamp(h / 0.5, 0, 1); mark.position.set(p.pos.x, g + 0.035, p.pos.z); mark.children[0].scale.setScalar(1 + h * 0.13); mark.children[0].material.opacity = 0.85 * k; mark.children[1].material.opacity = 0.45 * k;
  }
  // the cut itself, where it lands: a bright streak across the point of contact, along the cut, gone in a blink
  const _slashTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = 128; c.height = 16; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 6, 128, 4); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(16, 4, 96, 8); return (t = new THREE.CanvasTexture(c)); }; })();
  function impact(at, dir, big, ctr) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(big ? 2.0 : 1.3, big ? 0.22 : 0.14), new THREE.MeshBasicMaterial({ map: _slashTex(), color: ctr ? '#9fe8ff' : big ? '#fff0c0' : '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.position.copy(at); m.lookAt(at.x + dir.x, at.y, at.z + dir.z); m.rotateY(Math.PI / 2); m.rotateX((Math.random() - 0.5) * 1.2); S.gfx.scene.add(m);
    let t = 0; const iv = setInterval(() => { t += 0.016; const k = t / 0.16; m.material.opacity = Math.max(0, 1 - k); m.scale.set(1 + k * 0.6, 1 - k * 0.5, 1); if (k >= 1) { clearInterval(iv); S.gfx.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }, 16); }
  // the parts of an attack, whatever it is that attacks: while one of them is in one of these, the others hold back
  const BUSY = new Set(['feint', 'call', 'flank', 'crouch', 'lunge', 'windup', 'strike', 'swing', 'coil', 'whirl', 'reap', 'raise', 'slam', 'brace', 'ram']);
  // has a blade that turns right round from a0 (through `turn`, k of the way) come past an angle yet? What is drawn is what hits
  A.swept = (a0, turn, k, ang) => { const two = Math.PI * 2; let u = (ang - a0) * Math.sign(turn) % two; if (u < 0) u += two; return Math.min(1, 0.05 + S.smooth(Math.min(1, k))) * Math.abs(turn) >= Math.min(u, Math.abs(turn) * 0.98); };
  // the first time something winds up a blow that cannot be turned aside: what the gold means
  A.tellGold = () => { if (S.flags.toldGold) return; S.flags.toldGold = 1; S.ui.tip('Gold light on the ground: that blow cannot be turned aside. Get off the light, or {dodge} through it.', 6000); };
  A.attacking = w => !w.dead && !w.gone && BUSY.has(w.state);
  // each strike, in k (0..1 through it). fx: the blade comes through (the crescent, and what it covers is what it hits);
  // lock..open: committed, the swing can't be dodged out of (a dodge asked for waits for it); chain: the next cut may
  // start; step: how long she travels into it (sp: how fast, for the specials); dur: seconds. The specials that go all
  // round her (ring: extra reach) hit everything in reach from on to off; the cuts and the rise hit along the crescent.
  const WIN = {
    cut: { fx: 0.2, lock: 0.17, open: 0.52, chain: 0.6, step: 0.42, dur: 0.42 },
    fin: { fx: 0.315, lock: 0.24, open: 0.62, chain: 1, step: 0.44, dur: 0.62 },   // the two-handed one: it takes a moment longer, and lands like it
    rise: { fx: 0.28, lock: 0.24, open: 0.58, chain: 0.66, step: 0.4, dur: 0.5 },
    wheel: { ring: 1.0, on: 0.18, off: 0.62, fx: 0.16, lock: 0.14, open: 0.64, chain: 0.66, step: 0.5, sp: 1.4, dur: 0.52 },
    star: { ring: 1.6, on: 0.4, off: 0.6, fx: 0.4, lock: 0.3, open: 0.62, chain: 0.66, step: 0.38, sp: 3.2, dur: 0.62 },
    whirl: { ring: 0.8, on: 0.18, off: 0.72, fx: 0.16, lock: 0.14, open: 0.72, chain: 0.66, step: 0.6, sp: 1.2, dur: 0.62 } };
  const winOf = p => WIN[p.special] || (p.combo === 2 ? WIN.fin : WIN.cut);
  A.WIN = WIN;   // (for the feel test)
  // how heavy a blow lands: 0 the first cut, 1 the second, 2 a finisher or a special, 3 a counter or a full charge.
  // stop: the hitstop (seconds of near-frozen time); shake and kick: the camera, random and along the blow; kb and
  // stag: how far the foe is thrown and how long it reels
  const WEIGHT = [
    { stop: 0.05, shake: 0.18, kick: 0.06, punch: 0.4, rum: [0.3, 60], kb: 4, stag: 0.32, sparks: 9 },
    { stop: 0.065, shake: 0.26, kick: 0.09, punch: 0.55, rum: [0.4, 80], kb: 5, stag: 0.38, sparks: 11 },
    { stop: 0.1, shake: 0.5, kick: 0.16, punch: 0.9, rum: [0.7, 120], kb: 7.5, stag: 0.55, sparks: 18 },
    { stop: 0.12, shake: 0.62, kick: 0.2, punch: 1.1, rum: [0.85, 140], kb: 8.5, stag: 0.62, sparks: 22 } ];
  // the blow lands: time catches on it, the camera takes it along the line of the blow, the foe shudders
  function feel(w, lvl, dx, dz, killed) {
    const F = WEIGHT[Math.min(3, lvl + (killed ? 1 : 0))];
    A.hitstop = Math.max(A.hitstop || 0, F.stop + (killed ? 0.02 : 0)); A.lastStop = F.stop + (killed ? 0.02 : 0);
    S.cam.shake(F.shake); if (S.cam.kick) S.cam.kick(dx, dz, F.kick); S.cam.punch = Math.max(S.cam.punch || 0, F.punch); S.input.rumble(F.rum[0], F.rum[1]);
    if (w && w.g) { w.shud = F.stop + 0.02; w.shudA = 0.04 + lvl * 0.02; }
    return F;
  }
  A.feel = feel;
  // what a thing is made of: what it sounds like under the blade, and what flies off it
  const MADE = { glassling: 'glass', hound: 'glass', herald: 'glass', lampglass: 'glass', lampheart: 'glass', cocoon: 'glass', wisp: 'ash', brute: 'ash', walker: 'ash', warden: 'ash', drowned: 'iron', captain: 'iron', tidecaller: 'iron', spar: 'body' };
  const madeOf = w => w.kind ? MADE[w.kind] || 'body' : 'fur';
  const floorAt = w => w.g && w.kind !== 'wisp' ? w.pos.y || 0 : (w.pos.y || 0) - 1;
  // thrown by a blow, it goes where the blow sent it, and a wall is a wall: at speed it slams into it and is longer getting
  // up; and if another of them is in the way, that one takes some of it, and loses whatever it was winding up to do.
  // solid(x, z) gives back where it may really be
  A.thrown = function (w, dt, rate, solid) {
    const kx = w.kx || 0, kz = w.kz || 0, v = Math.hypot(kx, kz), x0 = w.pos.x, z0 = w.pos.z; if (v < 0.05) return; const f = Math.exp(-rate * dt); w.kx = kx * f; w.kz = kz * f;
    const r = (solid || ((x, z) => S.world.resolve(x, z, 0.5)))(x0 + kx * dt, z0 + kz * dt); w.pos.x = r[0]; w.pos.z = r[1]; if (r[2]) { w.kx *= 0.6; w.kz *= 0.6; }   /* held back from an edge, with nothing there to hit */ if (r[2] || v < 2.6 || w.dead) return;
    const ux = kx / v, uz = kz / v, went = ((r[0] - x0) * ux + (r[1] - z0) * uz) / (v * dt);
    if (went < 0.45) { w.kx *= -0.22; w.kz *= -0.22; slammed(w, ux, uz, v); return; }
    for (const o of A.wolves) { if (o === w || o.dead || o.gone || o.boss || w.struck === o) continue; const dx = o.pos.x - w.pos.x, dz = o.pos.z - w.pos.z, d = Math.hypot(dx, dz); if (d > 0.95 * ((w.size || 1) + (o.size || 1)) / 2 || dx * ux + dz * uz < 0) continue;
      if (jostle(o, ux * v * 0.6, uz * v * 0.6)) { w.struck = o; w.kx *= 0.35; w.kz *= 0.35; S.audio.sfx('bump'); S.fx.chips(v3(o.pos.x, (o.pos.y || 0) + 0.7, o.pos.z), madeOf(o), 5, 2.5, v3(ux, 0, uz), o.pos.y || 0); } break; }
  };
  function slammed(w, ux, uz, v) {
    w.slamN = (w.slamN || 0) + 1; w.st += 0.35; const y = floorAt(w), at = v3(w.pos.x + ux * 0.4, y + 0.8, w.pos.z + uz * 0.4); S.audio.sfx('bump'); S.fx.chips(at, madeOf(w), 8, 3, v3(-ux * 0.6, 0.2, -uz * 0.6), y);
    S.fx.burst(at, ['#ffffff', '#e8ecff', '#b8b0d0'], 8, 2.4, 0.2, { up: 0.6, life: 0.45, grav: 3 }); S.fx.shockwave(at, '#ffffff', 1.1, 0.25, true); S.cam.shake(0.22); if (S.cam.kick) S.cam.kick(ux, uz, 0.05 + 0.006 * v); S.input.rumble(0.35, 70); w.shud = Math.max(w.shud || 0, 0.12); w.shudA = 0.05;
  }
  // knocked by one of its own: only the light ones, and only from their feet (a brute does not notice)
  function jostle(o, kx, kz) {
    if (!(o.kind ? o.kind === 'glassling' || o.kind === 'drowned' : true) || !/circle|prowl|crouch|feint|call|flank|stalk|windup|coil/.test(o.state)) return false;
    S.fx.unwarn(o); o.warned = false; o.state = 'hurt'; o.st = o.t; o.kx = kx; o.kz = kz; o.stag = 0.4; o.hitW = 0.8; const d = Math.hypot(kx, kz) || 1; o.hnx = o.kx0 = kx / d; o.hnz = o.kz0 = kz / d; return true;
  }
  function handPos(p, n) { const J = p.fig.J, j = J['wr' + n] || J['el' + n]; return j ? v3().setFromMatrixPosition(j.matrixWorld) : v3(p.pos.x, p.pos.y + 1, p.pos.z); }
  function startLunge(p) {
    p.state = 'lunge'; p.st = p.t; p.k = 0; p.dur = 0.62; p.hit = {}; p.ghosts = 0; p.inv = Math.max(p.inv, 0.32); S.audio.sfx('roll'); S.audio.sfx('swing'); S.cam.punch = 0.8;
    const tg = S.cam.lock || nearestFoe(p, 9); p.lungeS = 1; p.lungeT = tg || null;
    if (tg) { p.yaw = Math.atan2(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z); const d = Math.hypot(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z); p.lungeS = S.clamp((d + 0.9 * (tg.size || 1) + 1.1) / 2.64, 0.8, 2.3); }   // 2.64 m is the unscaled run
    p.ldx = Math.sin(p.yaw); p.ldz = Math.cos(p.yaw);
    S.fx.slash(p.pos, p.yaw, { a0: -0.5, a1: 0.5, tilt: 0.1, r0: 0.6, r1: 3.4, y: 0.95, dur: 0.16, col: p.lvl === 2 ? '#ffe066' : '#ffd8a0' }); S.story.event('special', 'lunge');
  }
  // after a run that went through them: if she has stopped inside something, step her out along the way she came
  function clearOf(p) {
    for (const w of A.wolves) { if (w.dead || w.gone) continue; const r = 0.75 * (w.size || 1) + 0.35, dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz); if (d >= r) continue;
      const ux = d > 1e-3 ? dx / d : Math.sin(p.yaw), uz = d > 1e-3 ? dz / d : Math.cos(p.yaw); p.pos.x = w.pos.x + ux * r; p.pos.z = w.pos.z + uz * r; }
  }
  // everything within reach of the line she runs along this frame, once each
  function lungeHits(p, x0, z0) {
    for (const w of A.wolves) {
      if (w.dead || w.gone || p.hit[w.id]) continue; const vx = p.pos.x - x0, vz = p.pos.z - z0, L = vx * vx + vz * vz || 1e-6, t = S.clamp(((w.pos.x - x0) * vx + (w.pos.z - z0) * vz) / L, 0, 1);
      const d = Math.hypot(w.pos.x - x0 - vx * t, w.pos.z - z0 - vz * t); if (d > 1.25 + 0.6 * (w.size || 1)) continue;
      p.hit[w.id] = 1; const ctr = p.counter > 0, dmg = (p.lvl === 2 ? 3 : 2) * (ctr ? 2 : 1); if (ctr) p.counter = 0; const dx = p.ldx, dz = p.ldz;
      const lvl = p.lvl === 2 || ctr ? 3 : 2, Wt = WEIGHT[lvl];
      const landed = A.hurtWolf(w, dmg, dx, dz, { fin: true, ctr, special: 'lunge', kb: Wt.kb, stag: Wt.stag }); if (landed === false) { S.hud && S.hud.hitMark('block'); continue; }
      p.ink = Math.min(S.T.inkMax, (p.ink || 0) + 0.34); S.audio.hit(madeOf(w), lvl); const at = v3(w.pos.x, w.pos.y + 0.8, w.pos.z), dir = v3(dz, 0, -dx); S.fx.chips(at, madeOf(w), 6 + lvl * 3, 4.6, v3(dx, 0.1, dz), floorAt(w));
      S.fx.burst(at, ['#fff0c0', '#ffe066', '#ff9a3a'], 18, 6, 0.32, { dir, life: 0.34 }); impact(at, dir, true, ctr); feel(w, lvl, dx, dz, w.dead); if (p.lvl === 2) S.fx.slow(0.3, 0.2); S.hud && S.hud.hitMark('crit');
    }
  }
  function startStroke(p) {
    p.state = 'stroke'; p.st = p.t; p.k = 0; p.painted = false; p.queued = false; p.ink -= 1; S.audio.sfx('swing');
    const tg = S.cam.lock || nearestFoe(p, 12); if (tg) p.yaw = Math.atan2(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z);
  }
  // the written stroke in flight: a crescent of her light, cutting what it passes, once each, fading as it goes
  const _strokeGeo = new THREE.TorusGeometry(1.0, 0.055, 6, 28, Math.PI * 0.9);
  function throwStroke(p) {
    const col = S.paint && S.paint.current && S.paint.current() === 'tide' ? '#6ad8ff' : '#c8a8ff', g = new THREE.Group(), m = new THREE.Mesh(_strokeGeo, S.gfx.glow(col)); m.rotation.set(Math.PI / 2, 0, Math.PI * 0.05 + Math.PI); g.add(m);
    const in2 = new THREE.Mesh(_strokeGeo, S.gfx.glow('#ffffff')); in2.scale.setScalar(0.9); in2.rotation.copy(m.rotation); g.add(in2); if (S.gfx.glowSprite) { const gl = S.gfx.glowSprite(col, 2.2, 0.5); g.add(gl); }
    const dir = v3(Math.sin(p.yaw), 0, Math.cos(p.yaw)), pos = v3(p.pos.x + dir.x * 0.8, p.pos.y + 1.0, p.pos.z + dir.z * 0.8); g.position.copy(pos); g.rotation.y = p.yaw; S.gfx.scene.add(g);
    A.strokes.push({ g, pos, dir, t: 0, hit: {}, col }); S.audio.sfx('chime'); S.fx.burst(pos, [col, '#ffffff'], 12, 2.5, 0.16, { life: 0.35 });
  }
  A.strokes = [];
  A.updateStrokes = function (dt) {
    for (const s of A.strokes) {
      s.t += dt; const life = 0.7, k = s.t / life; s.pos.addScaledVector(s.dir, 15 * dt); s.g.position.copy(s.pos); s.g.scale.setScalar(1 + k * 0.6);
      s.g.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = Math.max(0, 1 - k * k); } }); if (Math.random() < dt * 40) S.fx.mote(s.pos, s.col, 0.12, 0.3);
      for (const w of A.wolves) { if (w.dead || w.gone || s.hit[w.id]) continue; if (Math.hypot(w.pos.x - s.pos.x, w.pos.z - s.pos.z) > 1.2 + 0.5 * (w.size || 1)) continue;
        s.hit[w.id] = 1; const r = A.hurtWolf(w, 1.5, s.dir.x, s.dir.z, { stroke: true }); if (r !== false) { S.fx.burst(v3(w.pos.x, w.pos.y + 0.8, w.pos.z), [s.col, '#ffffff'], 14, 4, 0.22, { life: 0.35 }); S.audio.sfx('hit'); A.hitstop = 0.05; S.hud && S.hud.hitMark('hit'); } else S.hud && S.hud.hitMark('block'); }
      if (s.t >= life || S.world.blocked(s.pos.x, s.pos.z)) { s.dead = true; S.gfx.scene.remove(s.g); }
    }
    A.strokes = A.strokes.filter(s => !s.dead);
  };
  function startAttack(p, chained) {
    p.state = 'attack'; p.st = p.t; p.k = 0; p.queued = false; p.strokeQ = false; p.dodgeQ = false; p.atkQ = 0; p.hit = {}; p.slashed = p.slammed = false; p.arc = null; p.stepK = 0; if (!chained) p.combo = 0; S.audio.sfx('swing');
    // straight out of a dodge, a strike of its own: out of a roll a rising cut, out of a cartwheel a wheel kick that
    // hits all round, out of an aerial a falling star that lands on everything near
    p.special = null; const ld = p.lastDodge, ac = p.afterCut; if (!chained && ld && p.t - ld.t < 0.5) { p.special = { roll: 'rise', cart: 'wheel', aerial: 'star' }[ld.style] || 'rise'; p.lastDodge = null; S.story.event('special', p.special); }
    else if (!chained && ac && ac.c === 1 && !ac.sp && p.t - ac.t > 0.1 && p.t - ac.t < 0.65) { p.special = 'whirl'; p.afterCut = null; S.story.event('special', 'whirl'); }   // cut, cut, a beat, cut: the whirl
    const W = winOf(p); p.dur = W.dur;
    // where the cut goes: the locked foe; else the stick picks among the foes near where it points (or the cut goes
    // that way); with the stick at rest, the nearest, favouring the one in front of her
    const tg = cutTarget(p); if (tg) p.yaw = Math.atan2(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z); else if (p.aimM > 0.3) p.yaw = Math.atan2(p.aimX, p.aimZ);
    // and she closes the gap: far enough to bring it into the blade's reach, never into it (the specials keep their own)
    if (!W.ring) { const d = tg && !tg.isStar ? Math.hypot(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z) : 0; p.stepD = tg && !tg.isStar ? S.clamp(d - (0.95 + 0.45 * (tg.size || 1)), 0, 1.3) : p.aimM > 0.3 ? 0.55 : 0.4; }
    p.target = tg || null;
  }
  function cutTarget(p) {
    const lk = S.cam.lock; if (lk && !lk.dead && !lk.gone && lk.pos && Math.hypot(lk.pos.x - p.pos.x, lk.pos.z - p.pos.z) < 6) return lk;
    const st = p.aimM > 0.3, sy = st ? Math.atan2(p.aimX, p.aimZ) : p.yaw; let b = null, bs = Infinity;
    for (const w of A.wolves) { if (w.dead || w.gone || w.noTarget) continue; const dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d > 3.6 + 0.4 * (w.size || 1)) continue;
      const off = Math.abs(S.angDiff(sy, Math.atan2(dx, dz))); if (st && off > 1.2 && d > 0.9) continue;   // steered: only what is near where the stick points
      const sc = d + off * (st ? 2.2 : 0.7) - (w === p.target && p.combo > 0 ? 0.4 : 0); if (sc < bs - 0.05) { bs = sc; b = w; } }   // (a near tie keeps the first: no flicker between two equal choices; a combo keeps to its foe)
    return b;
  }
  // she travels into the cut, front-loaded (most of it before the blade comes through)
  function stepIn(p, W, dt) {
    if (p.k >= W.step) return; const dx = Math.sin(p.yaw), dz = Math.cos(p.yaw);
    if (W.ring) { p.pos.x += dx * dt * W.sp; p.pos.z += dz * dt * W.sp; return; }
    const e = x => 1 - (1 - x) * (1 - x), k1 = Math.min(1, p.k / W.step), m = (e(k1) - e(p.stepK || 0)) * (p.stepD || 0); p.stepK = k1;
    p.pos.x += dx * m; p.pos.z += dz * m;
  }
  function startPaint(p) {
    const n = S.story.nearest && S.story.nearest(); if (n && /^PAINT/.test(n.label)) { S.story.interact(); return; }   // by a fall with a bridge's lines: paint the bridge
    if (!S.flags.canPaint) return;
    if ((p.ink || 0) < 1) { S.ui.toast('Out of paint. Land a few cuts and it comes back.'); S.audio.sfx('ui'); return; }
    p.ink -= 1; p.state = 'paint'; p.st = p.t; p.k = 0; p.painted = false; S.audio.sfx('swing');
    const tg = S.cam.lock || nearestFoe(p, 9); if (tg) p.yaw = Math.atan2(tg.pos.x - p.pos.x, tg.pos.z - p.pos.z);
    else { const gl = S.lib && S.lib.glassNear && S.lib.glassNear(p, 4); if (gl) p.yaw = Math.atan2(gl.x - p.pos.x, gl.z - p.pos.z); }   // in the Library: the ward goes across the glass she is by
  }
  function startRoll(p, mx, mz, mag) {
    if (p.cool > 0) { p.rollQ = p.t; return; }   // asked for a moment early: it comes as soon as it can (see moving)
    { const fdx = mag > 0.2 ? mx / mag : Math.sin(p.yaw), fdz = mag > 0.2 ? mz / mag : Math.cos(p.yaw);   // a roll INTO a swing as it comes: a parry
      const par = A.wolves.find(w => !w.dead && !w.gone && canParry(w) && Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z) < 3.4 && ((w.pos.x - p.pos.x) * fdx + (w.pos.z - p.pos.z) * fdz) / (Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z) || 1) > 0.35);
      if (par) { parry(p, par); return; } }
    const yaw0 = p.yaw; p.state = 'roll'; p.st = p.t; p.k = 0; p.rollQ = 0; p.pivotT = 0; p.rollV = S.T.rollSpeed * 1.25; p.inv = Math.max(p.inv, 0.34); p.ghosts = 0;
    // a dodge made as a wolf springs (or is about to): time slows, and her next cut counters for double
    const close = A.wolves.find(w => !w.dead && ((w.state === 'lunge' && w.t - w.st < 0.3) || (w.state === 'crouch' && w.t - w.st > (w.cr || 0.55) - 0.25) || w.nearHit) && Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z) < 4.2 * (w.size || 1));
    if (close) { p.counter = 1.6; p.inv = Math.max(p.inv, 0.6); S.fx.slow(0.3, 0.45); S.fx.burst(v3(p.pos.x, p.pos.y + 0.9, p.pos.z), ['#3ab8ff', '#9fe8ff'], 16, 3, 0.3, { life: 0.45 }); S.audio.sfx('chime'); S.cam.shake(0.25);
      if (!S.flags.toldCounter) { S.flags.toldCounter = true; S.ui.toast('Perfect dodge! Strike now to counter'); } A.perfect = (A.perfect || 0) + 1; }
    if (mag > 0.2) { p.rdx = mx / mag; p.rdz = mz / mag; } else { p.rdx = Math.sin(p.yaw); p.rdz = Math.cos(p.yaw); }
    p.yaw = Math.atan2(p.rdx, p.rdz); S.audio.sfx('roll');
    // how she gets out of the way grows with the story: a shoulder roll at first; once she has worn the Dawn House's
    // clothes, a cartwheel to the side; once she is Lit, a front aerial when she goes forward
    const d = S.angDiff(yaw0, p.yaw), F = S.flags; p.rollStyle = 'roll';
    if (F.dressed && Math.abs(Math.sin(d)) > 0.6) p.rollStyle = 'cart';
    else if (F.ranDark && Math.cos(d) > 0.55) p.rollStyle = 'aerial';
    S.fx.burst(v3(p.pos.x, p.pos.y + 0.15, p.pos.z), S.world.inUmbra(p.pos.z) ? ['#a888ff', '#ffffff'] : ['#ffffff', '#e8ecff'], 8, 2.2, 0.2, { up: 1.2, life: 0.5, grav: 4 });   // a spray as she goes down
  }
  function nearestFoe(p, r) { let b = null, bd = r; for (const w of A.wolves) { if (w.dead || w.gone) continue; const d = Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z); if (d < bd) { bd = d; b = w; } } return b; }
  // the last moment of anything's attack: Garrick's swing, a wolf's crouch and spring, a brute's or the Warden's raised fists
  function canParry(w) {
    if (w.parryWin) return true; const el = w.t - w.st;
    if (!w.kind) return (w.state === 'crouch' && el > (w.cr || 0.55) - 0.28) || (w.state === 'lunge' && el < 0.15);
    if (w.kind === 'brute' || w.kind === 'warden') return w.state === 'raise' && el > (w.kind === 'warden' ? 0.8 : 0.75) * S.diff().windup - 0.3;
    return false;
  }
  function parry(p, w) {
    p.state = 'parry'; p.st = p.t; p.k = 0; p.counter = 1.8; p.inv = Math.max(p.inv, 0.6); p.yaw = Math.atan2(w.pos.x - p.pos.x, w.pos.z - p.pos.z); p.vx = p.vz = 0; p.cool = 0;
    const at = v3((w.pos.x + p.pos.x) / 2, p.pos.y + 1.2, (w.pos.z + p.pos.z) / 2);
    S.fx.burst(at, ['#ffffff', '#ffe8a0', '#9fe8ff'], 26, 6, 0.3, { life: 0.4 }); S.fx.burst(at, '#ffffff', 1, 0, 2.2, { life: 0.14 });
    S.audio.sfx('clang'); S.audio.sfx('chime'); S.cam.shake(0.6); A.hitstop = 0.12; S.input.rumble(0.9, 140); S.fx.slow(0.25, 0.4); S.cam.punch = 1;
    if (w.mod && w.mod.onParry) w.mod.onParry(w, p);
    else if (w.kind) S.ash.onParry(w, p);
    else { const dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1; S.fx.unwarn(w); w.warned = false;   // a wolf thrown back off the blades; the alpha, winded
      if (w.boss) { w.state = 'pant'; w.st = w.t; S.ui.toast('Turned aside, and winded. Now!'); } else { w.state = 'hurt'; w.st = w.t - 0.1; w.kx = dx / d * 7; w.kz = dz / d * 7; } }
    A.parries = (A.parries || 0) + 1;
    if (!S.flags.toldParry) { S.flags.toldParry = true; S.ui.toast('Parried! Strike now to counter'); }
  }
  // what the blade takes: for a cut, whatever the crescent has swept over so far (its head runs from a0 to a1 as the
  // crescent draws, and stays live while it is on screen), within the reach it draws; for the specials that go all
  // round her, everything in reach while they turn
  // the two blades and all her weight reach the ground, whether or not there was anything under them
  function slamDown(p) {
    const at = v3(p.pos.x + Math.sin(p.yaw) * 1.25, p.pos.y, p.pos.z + Math.cos(p.yaw) * 1.25); at.y = p.air || p.climb ? p.pos.y : S.world.height(at.x, at.z); if (Math.abs(at.y - p.pos.y) > 1) at.y = p.pos.y; p.squash = Math.max(p.squash || 0, 0.07);
    S.fx.shockwave(v3(at.x, at.y + 0.07, at.z), '#ffd8a0', 2.1, 0.32); S.fx.burst(v3(at.x, at.y + 0.08, at.z), dust(p), 14, 3.4, 0.17, { up: 1.5, life: 0.45, grav: 7, drag: 2 });
    S.cam.shake(0.26); S.input.rumble(0.45, 90); S.audio.sfx('stomp');
  }
  function hitFront(p, W) {
    const sp = p.special, arc = p.arc; let lo = 0, hi = 0, reach, swing = 0;
    if (W.ring) { if (p.k < W.on || p.k > W.off) return; reach = S.T.attackReach + W.ring; }
    else { if (!arc) return; const el = p.t - arc.t0; if (el > arc.dur + 0.05) return;
      if (arc.v) { if (el < arc.dur * (p.combo === 2 && !sp ? 0.68 : 0.3)) return; lo = -arc.v; hi = arc.v; }   // an upright cut (the rise, the overhead finisher) takes what is in front of her as the blade comes down (or up) past it
      else { const head = arc.a0 + (arc.a1 - arc.a0) * Math.min(1, 0.05 + S.smooth(Math.min(1, el / arc.dur)) * 1.0); lo = Math.min(arc.a0, head); hi = Math.max(arc.a0, head); swing = Math.sign(arc.a1 - arc.a0); }
      reach = Math.max(S.T.attackReach + (sp === 'rise' ? 0.5 : 0), arc.r1 + 0.15); }
    for (const w of A.wolves) {
      if (w.dead || w.gone || p.hit[w.id]) continue; const dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz), sz = w.size || 1;
      if (d > reach + 0.6 * sz) continue;
      const rel = S.angDiff(arc ? arc.yaw : p.yaw, Math.atan2(dx, dz));
      if (!W.ring && d > 0.55) { const pad = Math.asin(Math.min(1, 0.45 * sz / d)); if (rel < lo - pad || rel > hi + pad) continue; }
      const fin = p.combo === 2 || !!sp, ctr = p.counter > 0; let dmg = sp === 'star' ? 3 : fin ? 2 : 1; if (ctr) { dmg *= 2; p.counter = 0; }
      const lvl = ctr ? 3 : fin ? 2 : p.combo === 1 ? 1 : 0, Wt = WEIGHT[lvl];
      // thrown along the cut: out from her, and on round the way the blade was going
      const ux = dx / (d || 1), uz = dz / (d || 1), tx = uz * swing, tz = -ux * swing, kl = Math.hypot(ux + tx * 0.45, uz + tz * 0.45) || 1, kx = (ux + tx * 0.45) / kl, kz = (uz + tz * 0.45) / kl;
      p.hit[w.id] = 1; const landed = A.hurtWolf(w, dmg, kx, kz, { fin: p.combo === 2, ctr, special: sp, kb: Wt.kb, stag: Wt.stag }); if (landed === false) continue;
      p.ink = Math.min(S.T.inkMax, (p.ink || 0) + 0.34); S.audio.hit(madeOf(w), lvl);
      // the spark where the edge meets it: on her line to it, at the near side of its body
      const br = Math.max(0.35, d - 0.35 * sz), at = v3(p.pos.x + ux * br, w.pos.y + 0.75 * Math.min(1.4, sz), p.pos.z + uz * br), dir = v3(ux, 0, uz);
      S.fx.burst(at, ctr ? ['#3ab8ff', '#9fe8ff', '#ffffff'] : ['#ffb830', '#ffe066', '#ff7a3a'], Wt.sparks, lvl >= 2 ? 6 : 4, lvl >= 2 ? 0.34 : 0.24, { dir: v3(kx, 0, kz), life: 0.32 });
      S.fx.burst(at, ctr ? '#7fd8ff' : '#ffe066', 1, 0, lvl >= 2 ? 1.6 : 1.0 + lvl * 0.15, { life: 0.12 });   // the white star of the impact itself
      impact(at, dir, lvl >= 2, ctr); S.fx.chips(at, madeOf(w), 4 + lvl * 4, 3 + lvl * 0.8, v3(kx, 0.1, kz), floorAt(w));   // and pieces of whatever it is, thrown the way the blade went
      feel(w, lvl, kx, kz, w.dead);
      if (lvl >= 2) S.fx.shockwave(v3(w.pos.x, w.pos.y + 0.08, w.pos.z), ctr ? '#9fe8ff' : '#ffe8c0', 2.6, 0.45);   // a finisher or a counter lands like one: a ring of dust at its feet
      if (ctr) S.fx.slow(0.35, 0.18);
    }
  }
  // the bright crescent of each cut: right to left, left to right, then the finisher brought down overhead with both blades. Quick, so it draws
  // with the arm's snap; and what it covers is what the cut hits (see hitFront)
  function slashFx(p) {
    const c = p.combo, O = [{ a0: -1.2, a1: 1.1, tilt: 0.38, r1: 1.55, dur: 0.09 }, { a0: 1.2, a1: -1.1, tilt: -0.42, r1: 1.55, dur: 0.09 }, { a0: 1.45, a1: -0.85, tilt: 1.02, r0: 0.75, r1: 2.0, y: 1.15, dur: 0.1, col: '#ff7a3a', v: 0.95 }][Math.min(2, c)] || {};
    if (p.counter > 0) O.col = '#3ab8ff';
    const sp = p.special;
    if (sp === 'wheel') { Object.assign(O, { a0: -Math.PI, a1: Math.PI, tilt: 0, r0: 0.6, r1: 2.6, y: 0.7, dur: 0.22, col: '#c8a8ff' }); S.fx.shockwave(v3(p.pos.x, p.pos.y + 0.1, p.pos.z), '#c8a8ff', 3.2, 0.4); S.cam.shake(0.3); }
    else if (sp === 'star') { Object.assign(O, { a0: -Math.PI, a1: Math.PI, tilt: 0, r0: 0.4, r1: 3.2, y: 0.25, dur: 0.26, col: '#ffd27a' }); S.fx.shockwave(v3(p.pos.x, p.pos.y + 0.1, p.pos.z), '#ffd27a', 4.2, 0.5); S.fx.burst(v3(p.pos.x, p.pos.y + 0.4, p.pos.z), ['#fff0c0', '#ffd27a', '#c8a8ff'], 30, 5, 0.3, { up: 2, life: 0.6 }); S.cam.shake(0.55); S.audio.sfx('stair'); }
    else if (sp === 'whirl') { Object.assign(O, { a0: -Math.PI, a1: Math.PI, tilt: 0.05, r0: 0.7, r1: 2.3, y: 1.0, dur: 0.24, col: '#ffe8a0' }); setTimeout(() => S.fx.slash(p.pos, p.yaw + 0.4, Object.assign({}, O, { tilt: -0.08, y: 0.85, col: '#ffd27a' })), 130); S.cam.shake(0.25); }
    else if (sp === 'rise') Object.assign(O, { a0: -0.45, a1: 0.45, tilt: 1.35, r0: 0.5, r1: 2.0, y: 0.9, dur: 0.12, col: '#ffd890', v: 0.7 });
    S.fx.slash(p.pos, p.yaw, O); if (c === 2 && !sp) S.fx.slash(p.pos, p.yaw, Object.assign({}, O, { tilt: Math.PI - O.tilt, col: p.counter > 0 ? '#9fe8ff' : '#ffc04a' }));   // one for each blade, leaning in from either shoulder and crossing in front of her: straight up and down, from behind her they were seen edge-on, a hair wide
    p.arc = { a0: O.a0, a1: O.a1, r1: O.r1 || 1.45, dur: O.dur || 0.16, t0: p.t, yaw: p.yaw, v: O.v || 0 };
  }
  // the head of the arrow on her string (where it is drawn now), or about there before the figure has posed it
  function arrowTip(p) { const n = p.fig.J.nocked; if (n && n.visible) return v3(n.userData.len || 0.8, 0, 0).applyMatrix4(n.matrixWorld); return v3(p.pos.x + Math.sin(p.yaw) * 0.75 - Math.cos(p.yaw) * 0.1, p.pos.y + 1.4, p.pos.z + Math.cos(p.yaw) * 0.75 + Math.sin(p.yaw) * 0.1); }
  function enterBow(p) {   // the bow off her back; an arrow kept on the string through a roll comes up partly drawn
    const k = p.keepDraw && p.t - p.keepDraw.t < 1.0 ? p.keepDraw.d * 0.6 : 0; p.keepDraw = null;
    p.state = 'bow'; p.draw = k; p.creak = 0; p.fullT = 0; p.st = p.t; p.combo = 0; p.special = null; p.queued = false; S.audio.sfx('draw');
  }
  function fullDraw(p) {   // the anchor reached: a click in the hands, the view settles in, the head glints
    S.fx.burst(arrowTip(p), S.flags.silver ? ['#ffffff', '#e8f0ff'] : ['#ffe066', '#ffb830'], 8, 0.9, 0.06, { life: 0.35 }); S.audio.sfx('chime'); S.input.rumble(0.22, 55); S.cam.punch = Math.max(S.cam.punch || 0, 0.45);
  }
  // what the middle of the aiming view is on: a target (ringed round its body), the ground, a wall, or nothing near
  A.aimRay = function (max) {
    const c = S.gfx.camera, o = c.position, f = v3(); c.getWorldDirection(f); max = max || 70; let best = max, e = null;
    for (const t of A.targets()) { const s = t.size || 1, cy = t.pos.y + (t.aimY != null ? t.aimY : 0.5 * s), r = t.isStar ? 1.0 : t.isMark ? 0.6 : 0.62 * s;
      const dx = t.pos.x - o.x, dy = cy - o.y, dz = t.pos.z - o.z, k = dx * f.x + dy * f.y + dz * f.z; if (k < 0.5 || k > best) continue;
      const px = dx - f.x * k, py = dy - f.y * k, pz = dz - f.z * k; if (px * px + py * py + pz * pz < r * r) { best = k; e = t; } }
    for (let k = 1; k < best; k += 0.75) if (o.y + f.y * k < S.world.height(o.x + f.x * k, o.z + f.z * k)) {   // into the ground: close in on where
      let lo = k - 0.75, hi = k; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (o.y + f.y * m < S.world.height(o.x + f.x * m, o.z + f.z * m)) hi = m; else lo = m; }
      best = hi; e = null; break; }
    // walls, trunks and rocks from the camera's ray; its own skin over the ground (a quarter metre, for the camera) is
    // skipped here, the march above having found the ground itself, so a low shot's reticle sits where the arrow lands
    for (let s = 0, n = 0; n < 12 && s < best; n++) { const w = s + S.world.ray(o.x + f.x * s, o.y + f.y * s, o.z + f.z * s, f.x, f.y, f.z, best - s);
      if (w >= best - 0.01) break; const hx = o.x + f.x * w, hz = o.z + f.z * w; if (o.y + f.y * w < S.world.height(hx, hz) + 0.26 && !S.world.camWall(hx, o.y + f.y * w, hz)) { s = w; continue; }
      best = w; e = null; break; }
    return { at: o.clone().addScaledVector(f, best), d: best, e, far: best >= max };
  };
  function loose(p) {
    const J = p.fig.J, full = p.draw >= 1, tru = full && (p.fullT || 0) <= S.T.trueShot, spF = S.T.arrowSpeed, sp0 = spF * (0.55 + p.draw * 0.45);
    S.audio.sfx('loose'); S.audio.sfx('twang'); p.releaseT = 0.38;   /* the follow-through */
    S.cam.punch = 0.2 + p.draw * 0.3; S.input.rumble(0.15 + p.draw * 0.3, 60 + p.draw * 40);   // the string snaps forward; the camera and the hands feel it
    // it leaves from where it lay: on the string at her cheek, across the rest of the bow
    const from = J.nocked && J.nocked.visible ? v3().setFromMatrixPosition(J.nocked.matrixWorld) : v3(p.pos.x + Math.sin(p.yaw) * 0.3 - Math.cos(p.yaw) * 0.08, p.pos.y + 1.42, p.pos.z + Math.cos(p.yaw) * 0.3 + Math.sin(p.yaw) * 0.08);
    let tg = p.snap || S.cam.lock, to; p.snap = null;
    if (!tg) {   // what the reticle is on; the aim assist takes a shot that was nearly on
      const r = A.aimRay(); to = r.at; if (r.e) tg = r.e;
      else if (S.cam.assist && S.settings.aimAssist) { const e = S.cam.assist, c = S.gfx.camera, f = v3(); c.getWorldDirection(f); const at = v3(e.pos.x, e.pos.y + (e.aimY != null ? e.aimY : 0.5 * (e.size || 1)), e.pos.z); if (f.angleTo(at.sub(c.position)) < 0.08) tg = e; }
      S.cam.assist = null;
    }
    if (tg) to = v3(tg.pos.x, tg.pos.y + (tg.aimY != null ? tg.aimY : 0.5 * (tg.size || 1)), tg.pos.z);
    // over the mark by the drop a full-draw arrow takes to get there: a weaker draw flies slower and falls short of it, and
    // far off (past about 35 m) even a full draw starts to fall short, as an arrow does
    // the time of flight is measured along the raised line it really flies, and the drop matches the step-by-step fall
    const gv = S.T.arrowGrav, sp = tg ? sp0 : spF, ty = to.y; let tf = Math.min(to.distanceTo(from), 35) / sp;   /* a locked mark: the drop at the speed it really flies */
    for (let i = 0; i < 3; i++) { to.y = ty + 0.5 * gv * tf * (tf + 1 / 60); tf = Math.min(to.distanceTo(from), 35) / sp; }
    const dir = to.sub(from).normalize();
    p.nockT = S.T.nock; p.draw = 0;   // the string is empty; the next arrow from the quiver before she can draw again
    if (!S.flags.toldArrow) { S.flags.toldArrow = 1; const say = () => S.story.busy || S.cam.mode !== 'follow' ? setTimeout(say, 700) : S.ui.tip('A full draw flies truest. Let go just as the reticle flares gold, and it bites deeper.', 5500); setTimeout(say, 1500); }   // once the moment it was loosed for is over, never across a scene
    const g = S.props.arrow(), pos = from.clone().addScaledVector(dir, 0.45); g.position.copy(pos); g.lookAt(pos.clone().add(dir)); S.gfx.scene.add(g);
    const trail = streak(tru ? '#ff6410' : full ? (S.flags.silver ? '#4aa0ff' : '#ff9210') : '#ffb030', tru ? 1.35 : full ? 1.15 : 0.9); S.gfx.scene.add(trail);
    A.arrows.push({ g, pos, vel: dir.multiplyScalar(sp0), life: 2.5, full, tru, trail, hist: [] });
    if (tru) { S.audio.sfx('true'); S.fx.shockwave(from.clone().addScaledVector(dir, 0.8), '#ffe066', 0.7, 0.25, true); }   // loosed the moment the draw settled: a true shot
    S.fx.burst(from.clone().addScaledVector(dir, 0.75), full ? ['#ffe066', '#ffffff'] : ['#ffffff', '#d8d0f0'], full ? 8 : 4, 1.6, 0.06, { life: 0.22, dir });   // off the rest
    if (full && S.flags.silver) g.traverse(o => { if (o.isMesh && !o.userData.isInk) o.material = S.gfx.glow('#e8f0ff'); });   // a silver head
  }
  // an arrow that lands stays in what it hit, at the angle it went in, shivering a moment, until that falls
  A.wobbles = [];
  function shiver(g, amt) { A.wobbles.push({ g, t: 0, amt, q: g.quaternion.clone() }); if (A.wobbles.length > 10) A.wobbles.shift(); }
  function stickIn(w, a) {
    if (!w.g || w.dead) return; const g = S.props.arrow(); g.scale.setScalar(0.8); w.g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(w.g.matrixWorld).invert(), at = a.pos.clone().addScaledVector(a.vel.clone().normalize(), 0.18).applyMatrix4(inv);
    g.position.copy(at); const dir = a.vel.clone().normalize().transformDirection(inv); g.lookAt(at.clone().add(dir)); w.g.add(g); (w.stuck = w.stuck || []).push(g); shiver(g, 0.1);
    if (w.stuck.length > 6) w.g.remove(w.stuck.shift());
  }
  // something an arrow stops in: the ground, a wall, a trunk, a post (not a person: the arrow has its own business)
  function arrowWall(x, y, z) {
    if (y < S.world.height(x, z)) return 'ground'; if (S.world.camWall(x, y, z)) return 'wall';
    for (const c of S.world.colliders) { if (c.off || c.noCam || Math.abs(c.x - x) > 6 || Math.abs(c.z - z) > 6) continue;
      if (c.box) { if (c.y0 == null) c.y0 = S.world.height(c.x, c.z) > -5 ? S.world.height(c.x, c.z) : 0; if (y > c.y0 + c.h) continue; const cs = Math.cos(c.rot), sn = Math.sin(c.rot), lx = (x - c.x) * cs - (z - c.z) * sn, lz = (x - c.x) * sn + (z - c.z) * cs; if (Math.abs(lx) < c.hw && Math.abs(lz) < c.hd) return 'wall'; continue; }
      if (y > (c.camR ? (c.y0 || 0) + c.h * 0.78 : c.h)) continue; if (Math.hypot(x - c.x, z - c.z) < c.r) return 'wood'; }
    return null;
  }
  function arrowHits(a, at) {   // anything it strikes at this point on its way
    for (const w of A.wolves) { const s = w.size || 1; if (!w.dead && Math.hypot(w.pos.x - at.x, w.pos.z - at.z) < 0.8 * s && Math.abs(w.pos.y + (w.aimY != null ? w.aimY : 0.5 * s) - at.y) < 0.9 * s) {
      a.pos.copy(at); const ok = A.hurtWolf(w, (a.full && S.flags.silver ? 5 : a.full && S.T.emberArrows ? 3 : 2) + (a.tru ? 1 : 0), a.vel.x / 30, a.vel.z / 30, { arrow: true, fin: a.full });
      if (ok === false) { S.hud && S.hud.hitMark('block'); S.audio.sfx('clang'); S.fx.burst(at.clone(), ['#ffffff', '#c8d0e0'], 6, 3, 0.08, { life: 0.2 }); }   // turned aside: a glance and a spark
      else { stickIn(w, a); S.hud && S.hud.hitMark(a.full ? 'crit' : 'hit'); S.audio.sfx('thunk'); A.hitstop = a.full ? 0.08 : 0.035; const dir = a.vel.clone().setY(0).normalize();
        S.fx.burst(at.clone(), a.full ? ['#ffe066', '#ffffff', '#ffb830'] : ['#ffffff', '#ffd890'], a.full ? 16 : 8, 3, 0.18, { life: 0.35, dir });
        if (a.full) { impact(at.clone(), dir, true, false); S.cam.shake(0.3); S.input.rumble(0.45, 90); S.fx.burst(at.clone(), '#fff6d8', 1, 0, 1.0, { life: 0.1 }); } else { S.cam.shake(0.12); S.input.rumble(0.25, 50); } }
      return true; } }
    const kn = A.knot; if (kn && !kn.gone && at.distanceTo(kn.pos) < 0.75) { kn.gone = true; S.world.cutKnot(); S.hud && S.hud.hitMark('crit'); return true; }
    for (const m of A.marks) if (!m.gone && at.distanceTo(m.pos) < m.r) { m.hit(); S.hud && S.hud.hitMark('crit'); return true; }
    const st = A.star; if (st && !st.fallen && at.distanceTo(st.g.position) < 1.0) { S.story.starHit(); S.hud && S.hud.hitMark('crit'); return true; }
    return false;
  }
  const _ap = v3();
  // An arrow in flight is two centimetres wide and gone in half a second: what the eye follows is the streak behind it. A
  // ribbon turned to the camera, dark at its edges and bright down the middle, so that it stands out on snow as well as at
  // night (it used to be a line one pixel wide, drawn with light, which on snow is nothing at all); never thinner on
  // screen than a few pixels, however far off; with a point of light at the head
  // The one shooting looks straight along its path, so a short tail is only a dot: this one reaches back most of the way to
  // the bow, and is seen running in to the mark from her hand
  const SEG = 14, ACROSS = [-1.75, -1.25, -0.85, 0, 0.85, 1.25, 1.75];   // (across it: a dark edge, its colour, a hot middle)
  function streak(col, size) {
    const g = new THREE.BufferGeometry(), n = SEG + 1, c = new THREE.Color(col), dark = new THREE.Color('#4a1a2a'), core = new THREE.Color('#fffbe0'), t = new THREE.Color(), W = ACROSS.length, ca = new Float32Array(n * W * 4), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * W * 3), 3));
    for (let i = 0; i < n; i++) { const f = Math.pow(1 - i / SEG, 0.55), hot = S.clamp(1.2 - i / SEG * 1.8, 0, 1); ACROSS.forEach((q, j) => { const e = Math.abs(j - 3); t.copy(e > 1 ? dark : c); if (!e) t.lerp(core, hot); const o = (i * W + j) * 4; ca[o] = t.r; ca[o + 1] = t.g; ca[o + 2] = t.b; ca[o + 3] = [1, 1, 0.62, 0][e] * f; }); if (i < SEG) for (let j = 0; j < W - 1; j++) { const a = i * W + j; idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); } }
    g.setAttribute('color', new THREE.BufferAttribute(ca, 4)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = 26; m.userData.noBatch = true; m.userData.size = size;
    const h = S.gfx.glowSprite(col, 0.5, 0.95); h.renderOrder = 27; h.material.blending = THREE.NormalBlending; m.add(h); m.userData.head = h; return m;
  }
  const _sv = v3(), _sd = v3(), _se = v3();
  function drawStreak(a) {
    const T = a.trail, ps = T.geometry.attributes.position, cam = S.gfx.camera.position, H = a.hist, last = H.length - 1, d0 = cam.distanceTo(a.pos), size = T.userData.size;
    for (let i = 0; i <= SEG; i++) { const f = i / SEG * last, k = Math.min(last, Math.floor(f)), n = Math.min(last, k + 1); _sv.copy(H[k][0]).lerp(H[n][0], f - k); _sd.copy(a.vel).normalize(); _se.copy(cam).sub(_sv); const d = _se.length() || 1; _se.cross(_sd).normalize();
      const w = Math.max(0.04, d * 0.0092) * size * (1 - 0.55 * i / SEG); ACROSS.forEach((q, j) => ps.setXYZ(i * ACROSS.length + j, _sv.x + _se.x * w * q, _sv.y + _se.y * w * q, _sv.z + _se.z * w * q)); }
    ps.needsUpdate = true; const h = T.userData.head; h.position.copy(a.pos); h.scale.setScalar(Math.max(0.5, d0 * 0.062) * size); a.g.scale.setScalar(S.clamp(1.25 + d0 * 0.035, 1.25, 2.4));   // and the arrow itself a little over life size, the more so the further off
  }
  A.updateArrows = function (dt) {
    A.updateStrokes(dt);
    for (const q of A.wobbles) { q.t += dt; const k = Math.max(0, 1 - q.t / 0.4); q.g.quaternion.copy(q.q); q.g.rotateX(Math.sin(q.t * 70) * q.amt * k); q.g.rotateY(Math.cos(q.t * 61) * q.amt * 0.6 * k); }
    A.wobbles = A.wobbles.filter(q => q.t < 0.4);
    for (const a of A.arrows) {
      if (a.dead) { if (a.trail && a.trail.parent) { a.trail.material.opacity -= dt * 3.5; if (a.trail.userData.head) a.trail.userData.head.visible = false; if (a.trail.material.opacity <= 0) { S.gfx.scene.remove(a.trail); a.trail.geometry.dispose(); a.trail.material.dispose(); } } continue; }
      a.life -= dt; a.vel.y -= S.T.arrowGrav * dt; const x0 = a.pos.x, y0 = a.pos.y, z0 = a.pos.z, sx = a.vel.x * dt, sy = a.vel.y * dt, sz = a.vel.z * dt;
      // swept, not stepped: every few hand-spans along this frame's flight, so a fast arrow never passes through a wolf or a trunk
      const n = Math.max(1, Math.ceil(Math.hypot(sx, sy, sz) / 0.3)); let hit = false, wall = null;
      for (let i = 1; i <= n && !hit && !wall; i++) { _ap.set(x0 + sx * i / n, y0 + sy * i / n, z0 + sz * i / n); hit = arrowHits(a, _ap); if (!hit) { wall = arrowWall(_ap.x, _ap.y, _ap.z); if (!wall) a.pos.copy(_ap); } }
      a.g.position.copy(a.pos); a.g.lookAt(a.pos.x + a.vel.x, a.pos.y + a.vel.y, a.pos.z + a.vel.z);
      if (a.trail) { a.hist.unshift([a.pos.clone(), a.life]); while (a.hist.length > 2 && a.hist[a.hist.length - 2][1] - a.life > 0.42) a.hist.pop(); drawStreak(a); }
      if (a.full && S.flags.silver && a.life < 2.46) S.fx.mote(a.pos, '#e8f0ff', 0.08, 0.15); else if (a.full && S.T.emberArrows && Math.random() < 0.5) S.fx.mote(a.pos, '#ff9a48', 0.07, 0.2);   /* the Ember's gift: a full-draw arrow burns at the head */
      if (hit || a.life < 0) { a.dead = true; S.gfx.scene.remove(a.g); }
      else if (wall) {   // a miss: it stays where it went in, at the angle it went in, with a puff, and shivers
        a.dead = true; a.g.scale.setScalar(1.25); const gy = S.world.height(a.pos.x, a.pos.z), ground = wall === 'ground', dn = a.vel.clone().normalize(); a.pos.addScaledVector(dn, 0.2); a.g.position.copy(a.pos); shiver(a.g, ground ? 0.06 : 0.12);
        const snow = !S.world.inStar(a.pos.x) && !S.world.inDawn(a.pos.z) && !S.world.inUmbra(a.pos.z);
        S.fx.burst(v3(a.pos.x - dn.x * 0.45, ground ? gy + 0.05 : a.pos.y, a.pos.z - dn.z * 0.45), ground ? (snow ? ['#ffffff', '#e8ecff'] : ['#8a8494', '#c8c0d0']) : ['#8a6a3a', '#d8c8a8'], ground ? 6 : 8, 1.5, 0.1, { up: ground ? 1.2 : 0.4, life: 0.4, grav: 4 });
        S.audio.sfx(ground ? 'step' : 'thunk'); }
    }
    A.arrows = A.arrows.filter(a => !a.dead || a.g.parent || (a.trail && a.trail.parent)); if (A.arrows.length > 12) { const o = A.arrows.shift(); S.gfx.scene.remove(o.g); if (o.trail) S.gfx.scene.remove(o.trail); }
  };

  // ---------------------------------------------------------------- the people of Hollowmere
  A.addNpc = function (id, look, x, z, yaw, o) {
    const fig = S.rig.build(look, o && o.over); S.gfx.scene.add(fig.group);
    const n = Object.assign({ id, look, fig, pos: v3(x, S.world.height(x, z), z), yaw: yaw || 0, home: yaw || 0, talkR: 2.6, h: fig.H }, o || {});
    n.col = S.world.circle(x, z, 0.42, 2); n.col.noCam = true; A.npcs.push(n); return n;
  };
  // is someone in the picture, or close to its edge? (behind the camera they still breathe, but only now and then)
  // On a stair somebody is walked by the step, not by the metre: one foot to a tread, the body gliding down (or up) the slope of
  // it and giving a little at each step. (By the metre he fell a whole step in a tenth of a second, over and over, and his feet
  // came down wherever they liked.) n.stair: { x0, z, run, rise, top: the height of the lowest tread, n: how many, u: which tread
  // he is at, to: where he is going, sp: steps a second }. Facing and direction follow from u and to
  A.stairStep = function (n, dt) {
    const q = n.stair, s = q.to < q.u ? -1 : q.to > q.u ? 1 : (q.s || -1), left = Math.abs(q.to - q.u); q.s = s; q.v = S.damp(q.v || 0, left < 0.004 ? 0 : q.sp * Math.min(1, 0.25 + left / 1.5), 5, dt); const go = Math.min(left, q.v * dt); q.u += go * s; if (left < 0.004) q.u = q.to;
    const w = q.u * s, bump = 0.5 - 0.5 * Math.cos(w * Math.PI * 2), moving = left > 0.004 ? 1 : 0; q.k = S.damp(q.k || 0, moving, 6, dt);
    n.pos.set(q.x0 + q.u * q.run, q.top + S.clamp(q.u, 0, q.n - 1) * q.rise - bump * q.rise * 0.36 * q.k, q.z); n.yaw = S.dampAng(n.yaw, s < 0 ? -Math.PI / 2 : Math.PI / 2, 8, dt);
    n.fig.anim.stairs = q; q.w = w; n.moving = q.v * q.run * (moving ? 1 : 0); q.done = !moving; return q;
  };
  const _f = v3(0, 0, 0); let viewCos = -1;
  const inView = (n, d) => ((n.pos.x - S.gfx.camera.position.x) * _f.x + (n.pos.y + 0.9 - S.gfx.camera.position.y) * _f.y + (n.pos.z - S.gfx.camera.position.z) * _f.z) / d > viewCos;
  A.updateNpcs = function (dt) {
    const p = A.player; { const c = S.gfx.camera; c.getWorldDirection(_f); viewCos = Math.cos(Math.min(3, Math.atan(Math.tan(c.fov * Math.PI / 360) * Math.hypot(1, c.aspect)) + 0.3)); }
    for (const n of A.npcs) {
      if (n.hidden) { n.fig.group.visible = false; n.col.off = true; continue; } n.fig.group.visible = true; n.col.off = false;
      // a villager going about their work: back and forth along a little route, a pause at each end
      if (n.patrol && !n.walkTo && !n.talking && !S.story.busy && S.story.patrolOK && S.story.patrolOK()) { n.wait = (n.wait || 0) - dt; if (n.wait <= 0) { n.pi = ((n.pi || 0) + 1) % n.patrol.length; n.walkTo = { x: n.patrol[n.pi][0], z: n.patrol[n.pi][1] }; n.walkSpeed = 1.3; n.wait = 2.5 + Math.random() * 2; } }
      if (n.throwAt && !n.talking && !S.story.busy) { n.tt = (n.tt || 0) + dt; const k = (n.fig.st.t % 3.2) / 3.2; if (k > 0.88 && !n.thrown) { n.thrown = true; A.snowball(n); } if (k < 0.5) n.thrown = false; }
      if (n.follow && p && !n.hidden) { const fd = Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z); if (fd > 30) { const sx = p.pos.x + Math.cos(p.yaw) * 1.6 - Math.sin(p.yaw) * 0.6, sz = p.pos.z - Math.sin(p.yaw) * 1.6 - Math.cos(p.yaw) * 0.6; n.pos.set(sx, S.world.height(sx, sz), sz); n.walkTo = null; }   /* to her side, never between her and the camera */ else if (fd > 2.8 && !n.walkTo) { n.walkTo = { x: p.pos.x - Math.sin(p.yaw) * 1.0 + Math.cos(p.yaw) * 1.4, z: p.pos.z - Math.cos(p.yaw) * 1.0 - Math.sin(p.yaw) * 1.4 };   /* behind her shoulder, out of the camera's line */ n.walkSpeed = fd > 6 ? 5 : 3.2; } }   // a companion keeps close behind her
      if (n.stair) A.stairStep(n, dt); else if (n.fig.anim.stairs) n.fig.anim.stairs = null;
      if (n.stair) { n.walkTo = null; } else if (n.walkTo) { const dx = n.walkTo.x - n.pos.x, dz = n.walkTo.z - n.pos.z, d = Math.hypot(dx, dz); if (d < 0.25) n.walkTo = null; else { const want = Math.atan2(dx, dz), turn = Math.abs(S.angDiff(n.yaw, want)); n.yaw = S.dampAng(n.yaw, want, 6, dt);
        const sp = (n.walkSpeed || 1.6) * Math.min(1, d / 0.9) * S.clamp(1.4 - turn, 0.15, 1); n.curSp = S.damp(n.curSp || 0, sp, 5, dt); n.pos.x += Math.sin(n.yaw) * n.curSp * dt; n.pos.z += Math.cos(n.yaw) * n.curSp * dt; n.moving = n.curSp; } }   /* ease in, turn first, slow on arrival: no sliding */
      else { n.curSp = S.damp(n.curSp || 0, 0, 8, dt); n.moving = n.curSp > 0.15 ? n.curSp : 0; }
      const d = p ? Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) : 99;
      if (n._to && !n.moving) { if (!n.fixed && !n.away) n.yaw = S.dampAng(n.yaw, Math.atan2(n._to.pos.x - n.pos.x, n._to.pos.z - n.pos.z), 3, dt); }   // in a talk, to whoever it is with
      else if (!n.moving && !n.fixed && !n.stair) n.yaw = S.dampAng(n.yaw, d < 6 ? Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z) : n.home, 3, dt);   // they turn to look at her when she comes near
      if (!n.stair) n.pos.y = n.yFix != null ? n.yFix : S.world.height(n.pos.x, n.pos.z); n.col.x = n.pos.x; n.col.z = n.pos.z;
      n.fig.group.position.copy(n.pos); n.fig.group.rotation.y = n.yaw;
      const a = n.fig.anim; a.speed = n.moving || 0; a.mode = n.talking ? 'talk' : (n.pose || 'idle'); a.speaking = n.talking;
      // far off she cannot see a finger move: people are posed every other frame past 30 m, every fifth past 70, and not
      // drawn at all once the air has swallowed them
      const cd = S.gfx.camera.position.distanceTo(n.pos), every = cd > 70 ? 5 : !n.talking && cd > 4 && !inView(n, cd) ? 6 : cd > 30 ? 2 : 1; n.fdt = (n.fdt || 0) + dt; n.fk = (n.fk == null ? (A.npcs.indexOf(n) * 3) : n.fk) + 1;
      n.fig.group.visible = cd < (S.gfx.scene.fog ? Math.max(90, S.gfx.scene.fog.far * 0.95) : 150);
      if (S.batch && S.batch.on && (n.fk % 15 === 0 || (n.fig.smallAt && (S.cam.mode !== 'follow' || cd < 14)))) S.batch.small(n.fig, S.cam.mode === 'follow' ? cd : 0);
      if (n.fk % every === 0 || S.cam.mode !== 'follow') {   /* (in a scene everyone, every frame: easing off whoever is out of the shot was tried, and they trembled when it came back to them) */ if (n.fig.group.visible) n.fig.update(Math.min(0.1, n.fdt)); n.fdt = 0; }
    }
  };

  // a snowball, thrown in an arc; it bursts where it lands
  A.snowball = function (n) {
    const from = v3(n.pos.x + Math.sin(n.yaw) * 0.3, n.pos.y + 1.2, n.pos.z + Math.cos(n.yaw) * 0.3), to = n.throwAt.clone(), m = S.gfx.mesh(new THREE.SphereGeometry(0.07, 8, 6), '#ffffff', { ink: false }); S.gfx.scene.add(m);
    let t = 0; const iv = setInterval(() => { t += 0.03; const k = Math.min(1, t / 0.6); m.position.lerpVectors(from, to, k); m.position.y += Math.sin(k * Math.PI) * 1.2;
      if (k >= 1) { clearInterval(iv); S.gfx.scene.remove(m); S.fx.burst(to, ['#ffffff', '#e8ecff'], 10, 2, 0.12, { up: 1, life: 0.5, grav: 5 }); } }, 30);
  };
  // ---------------------------------------------------------------- wolves
  A.wolfModel = o => wolfModel(o);   // (the studio shows it on its own)
  function wolfModel(o) {
    o = o || {}; const g = new THREE.Group(), body = new THREE.Group(), eyes = []; g.add(body); const fur = o.fur || '#7a8296', furD = o.furD || '#565e72', furL = o.furL || '#aab2c6';
    const torso = S.gfx.mesh(new THREE.CapsuleGeometry(0.28, 0.7, 4, 10), fur); torso.rotation.x = Math.PI / 2; torso.position.y = 0.62; body.add(torso);
    const ruff = S.gfx.mesh(new THREE.SphereGeometry(0.34, 10, 8), furL); ruff.position.set(0, 0.72, 0.38); ruff.scale.set(1, 0.95, 0.8); body.add(ruff);
    const head = new THREE.Group(); head.position.set(0, 0.86, 0.66); body.add(head);
    const skull = S.gfx.mesh(new THREE.SphereGeometry(0.2, 10, 8), fur); skull.scale.set(0.9, 0.85, 1.05); head.add(skull);
    const snout = S.gfx.mesh(new THREE.ConeGeometry(0.11, 0.32, 8), furD); snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.05, 0.27); head.add(snout);
    for (const sd of [-1, 1]) { const ear = S.gfx.mesh(new THREE.ConeGeometry(0.06, 0.16, 4), furD); ear.position.set(sd * 0.1, 0.2, -0.02); head.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), S.gfx.glow('#ffd27a')); eye.position.set(sd * 0.08, 0.04, 0.16); head.add(eye); eyes.push(eye);
      const eg = S.gfx.glowSprite('#ffd27a', 0.18, 0.7); eye.add(eg); eyes.push(eg); }
    const legs = [];
    for (const [x, z] of [[-0.15, 0.4], [0.15, 0.4], [-0.15, -0.38], [0.15, -0.38]]) { const j = new THREE.Group(); j.position.set(x, 0.62, z); body.add(j); const l = S.gfx.mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.62, 6), furD); l.position.y = -0.31; j.add(l); legs.push(j); }
    const tail = new THREE.Group(); tail.position.set(0, 0.7, -0.62); body.add(tail); const tm = S.gfx.mesh(new THREE.ConeGeometry(0.1, 0.55, 7), fur); tm.rotation.x = -Math.PI / 2 - 0.5; tm.position.z = -0.25; tail.add(tm);
    // fur: tufts along the spine and the hackles, a pale chest ruff, cheek fluff, a black nose, ears pink inside, a brush of a tail
    for (let i = 0; i < 6; i++) { const t = S.gfx.mesh(new THREE.ConeGeometry(0.07, 0.22, 5), furD, { ink: i % 2 === 0 }); t.position.set(0, 0.86 - i * 0.015, 0.42 - i * 0.17); t.rotation.x = -0.9; body.add(t); }
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, t = S.gfx.mesh(new THREE.ConeGeometry(0.07, 0.24, 5), furL, { ink: false }); t.position.set(Math.sin(a) * 0.2, 0.55 - Math.abs(a) * 0.05, 0.52); t.rotation.set(Math.PI * 0.85, 0, a * 0.6); body.add(t); }
    for (const sd of [-1, 1]) { const c = S.gfx.mesh(new THREE.ConeGeometry(0.06, 0.18, 5), furL, { ink: false }); c.position.set(sd * 0.16, -0.06, 0.02); c.rotation.set(0, 0, sd * 1.9); head.add(c);
      const inner = S.gfx.mesh(new THREE.ConeGeometry(0.035, 0.1, 4), '#d89aa8', { ink: false }); inner.position.set(sd * 0.1, 0.2, 0.0); inner.scale.z = 0.4; head.add(inner); }
    const nose = S.gfx.mesh(new THREE.SphereGeometry(0.035, 8, 6), '#141018', { ink: false }); nose.position.set(0, -0.04, 0.43); head.add(nose);
    const tail2 = S.gfx.mesh(new THREE.ConeGeometry(0.08, 0.3, 6), furL, { ink: false }); tail2.rotation.x = -Math.PI / 2 - 0.5; tail2.position.set(0, -0.12, -0.5); tail.add(tail2);
    const ears = head.children.filter(c => c.geometry && c.geometry.type === 'ConeGeometry' && Math.abs(c.position.y - 0.2) < 0.01 && c.scale.z === 1);
    const sh = S.gfx.blob(0.6); sh.position.y = 0.02; g.add(sh);
    g.userData = { body, head, legs, tail, eyes, ears }; return g;
  }
  // ---- the Pale Alpha: the old white wolf of the wood, on a real skeleton. A deep chest under a mane that moves, a
  // hackle-line down its back that rises when it means it, a jaw that opens on its teeth, the scar across one eye, ears
  // that turn, a brush of a tail that never quite stops.
  function alphaModel(o) {
    o = o || {}; const B = S.brig, fur = o.fur || '#c4c8da', furD = o.furD || '#8a90a8', furL = o.furL || '#f4f6ff', mesh = (geo, col, op) => S.gfx.mesh(geo, col, op || {});
    const R = B.quad({ h: 0.66, len: 0.78, neck: 0.36, w: 0.15, leg: [0.34, 0.32, 0.16], r: 0.055, col: furD, colD: furD, sides: 6 }), J = R.J, g = R.g, eyes = [];
    // the body: a deep chest, a tucked waist, the haunches
    { const ch = mesh(new THREE.SphereGeometry(0.3, 12, 9), fur); ch.scale.set(0.9, 1.05, 1.25); ch.position.set(0, -0.02, 0); J.chest.g.add(ch); R.chestMesh = ch; R.chestS = ch.scale.clone();
      const wa = mesh(new THREE.CapsuleGeometry(0.2, 0.42, 4, 10), fur); wa.rotation.x = Math.PI / 2; wa.position.set(0, 0.02, -0.38); J.chest.g.add(wa);
      const hp = mesh(new THREE.SphereGeometry(0.25, 10, 8), fur); hp.scale.set(0.95, 1, 1.1); hp.position.set(0, 0.02, -0.02); J.hips.g.add(hp);
      for (const n of ['fl', 'fr', 'bl', 'br']) { const m = mesh(new THREE.SphereGeometry(n[0] === 'b' ? 0.11 : 0.09, 8, 6), fur); m.scale.set(0.9, 1.6, 1.1); m.position.y = -0.12; J[n + '1'].g.add(m); }
      // the pale chest ruff and belly fur
      for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, t = mesh(new THREE.ConeGeometry(0.07, 0.26, 5), furL, { ink: false }); t.position.set(Math.sin(a) * 0.2, -0.2 - Math.abs(a) * 0.04, 0.22); t.rotation.set(Math.PI * 0.85, 0, a * 0.6); J.chest.g.add(t); } }
    // the mane: a great collar of pale fur round the neck and shoulders, its long tufts swinging
    { const ruff = mesh(new THREE.SphereGeometry(0.24, 10, 8), furL); ruff.position.set(0, 0.06, 0.16); ruff.scale.set(1.05, 1.05, 0.9); J.chest.g.add(ruff);
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 3.6, t = mesh(new THREE.ConeGeometry(0.08 - ring * 0.015, 0.3 - ring * 0.06, 5), ring ? fur : furL, { ink: (i + ring) % 2 === 0 }); t.position.set(Math.sin(a) * (0.2 - ring * 0.03), 0.12 + Math.cos(a) * 0.14 + ring * 0.06, 0.08 - ring * 0.12); t.rotation.set(-2.0 + Math.cos(a) * 0.3, 0, -a * 0.55); J.chest.g.add(t); }
      R.mane = []; for (const [x, z] of [[-0.18, 0.05], [0, -0.02], [0.18, 0.05]]) { const links = B.chain(J.neck.g, 3, 0.11, i => { const t = mesh(new THREE.ConeGeometry(0.075 - i * 0.012, 0.16, 5), furL, { ink: i === 0 }); t.rotation.x = Math.PI; t.position.y = -0.07; return t; }, x, 0.18, z); R.mane.push(R.dangle(J.neck.g, links, { gain: 0.05, k: 30, c: 4, max: 0.8, lag: 0.8, sway: 0.06, back: 0.9 })); }
      const nk = mesh(new THREE.CapsuleGeometry(0.15, 0.22, 4, 8), fur); nk.position.set(0, 0.17, 0.12); nk.rotation.x = 0.8; J.neck.g.add(nk); }
    // the hackles: a line of dark tufts from the neck to the tail that stands up when it bristles
    R.hackles = []; for (let i = 0; i < 7; i++) { const par = i < 4 ? J.chest.g : J.hips.g, pv = new THREE.Group(); pv.position.set(0, i < 4 ? 0.28 : 0.23, i < 4 ? 0.1 - i * 0.18 : 0.1 - (i - 4) * 0.14); par.add(pv); const t = mesh(new THREE.ConeGeometry(0.045, 0.15, 5), furD, { ink: false }); t.position.y = 0.06; pv.add(t); pv.rotation.x = -1.35; R.hackles.push(pv); }
    // the head: a long skull, the snout, black nose, ears with pink inside, eyes of gold, the scar; the jaw and its teeth
    { const hd = J.head.g, sk = mesh(new THREE.SphereGeometry(0.17, 10, 8), fur); sk.scale.set(0.95, 0.85, 1.1); hd.add(sk);
      const sn = mesh(new THREE.ConeGeometry(0.095, 0.3, 8), fur); sn.rotation.x = Math.PI / 2; sn.position.set(0, -0.02, 0.24); sn.scale.set(1, 1, 0.75); hd.add(sn);
      const nose = mesh(new THREE.SphereGeometry(0.032, 8, 6), '#141018', { ink: false }); nose.position.set(0, 0.0, 0.39); hd.add(nose);
      R.ears = []; for (const sd of [-1, 1]) { const ep = new THREE.Group(); ep.position.set(sd * 0.09, 0.14, -0.04); hd.add(ep); const ear = mesh(new THREE.ConeGeometry(0.055, 0.16, 4), furD); ear.position.y = 0.07; ep.add(ear); const inner = mesh(new THREE.ConeGeometry(0.03, 0.1, 4), '#d89aa8', { ink: false }); inner.position.set(0, 0.06, 0.02); inner.scale.z = 0.4; ep.add(inner); R.ears.push(ep);
        const ch = mesh(new THREE.ConeGeometry(0.055, 0.16, 5), furL, { ink: false }); ch.position.set(sd * 0.14, -0.06, 0.0); ch.rotation.set(0, 0, sd * 1.9); hd.add(ch);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), S.gfx.glow('#ffd27a')); eye.position.set(sd * 0.075, 0.04, 0.14); hd.add(eye); eyes.push(eye); const eg = S.gfx.glowSprite('#ffd27a', 0.18, 0.7); eye.add(eg); eyes.push(eg); }
      if (o.scar !== false) { const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.2), S.gfx.glow('#3a2840')); sc.position.set(0.085, 0.06, 0.15); sc.rotation.set(-0.3, 0.5, 0.4); hd.add(sc); }
      J.jaw.g.position.set(0, -0.07, 0.08); const jw = mesh(new THREE.ConeGeometry(0.07, 0.26, 7), furL); jw.rotation.x = Math.PI / 2; jw.position.set(0, -0.015, 0.14); jw.scale.set(1, 1, 0.5); J.jaw.g.add(jw);
      for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 4), new THREE.MeshBasicMaterial({ color: '#fffaf0' })); f.position.set(sd * 0.045, 0.02, 0.2); J.jaw.g.add(f); const f2 = f.clone(); f2.rotation.x = Math.PI; f2.position.set(sd * 0.05, -0.06, 0.3); hd.add(f2); }
      const tongue = mesh(new THREE.BoxGeometry(0.06, 0.012, 0.16), '#c86a7a', { ink: false }); tongue.position.set(0, 0.012, 0.16); J.jaw.g.add(tongue); R.tongue = tongue; }
    // the tail: a brush of fur, four links
    { const links = B.chain(J.tail1.g, 4, 0.14, i => { const t = mesh(new THREE.ConeGeometry(0.09 - i * 0.012, 0.2, 6), i === 3 ? furL : fur, { ink: i % 2 === 0 }); t.rotation.x = Math.PI; t.position.y = -0.08; return t; }, 0, 0, 0); R.tail = R.dangle(J.hips.g, links, { gain: 0.05, k: 26, c: 3.5, max: 0.7, lag: 0.85, sway: 0.1 }); }
    const sh = S.gfx.blob(0.6); sh.position.y = 0.02; g.add(sh);
    R.rest('neck', -0.25, 0, 0).rest('head', 0.35, 0, 0);
    R.begin(); R.update(0.016, { gait: 'quad' });
    g.userData = { body: R.body, head: J.head.g, legs: [J.fl1.g, J.fr1.g, J.bl1.g, J.br1.g], tail: J.tail1.g, eyes, ears: R.ears, R }; return g;
  }
  A.alphaModel = o => alphaModel(o);
  // the Alpha's body through its fight
  function alphaPose(w, dt, sp, p) {
    const U = w.g.userData, R = U.R, B = S.brig, el = w.t - w.st; let lift = 0, pitch = 0, roll = 0, jaw = 0.05, bristle = 0.2, tell = 0, breath = 0.3, speed = sp, look = v3(p.pos.x, p.pos.y + 0.8, p.pos.z), tailBack = 0; R.begin();
    if (w.state === 'sleep') {   // curled at the den: down on its belly, the forelegs out, the chin on them; one ear flicks
      lift = -0.42; R.set('fl1', -1.3, 0, 0).set('fr1', -1.3, 0, 0).set('fl2', 0.15, 0, 0).set('fr2', 0.15, 0, 0).set('bl1', 1.25, 0, 0.25).set('br1', 1.25, 0, -0.25).set('bl2', -0.35, 0, 0).set('br2', -0.35, 0, 0).set('neck', 0.45, 0, 0).set('head', 0.35, 0.25, 0); breath = 1; look = null; tailBack = 0.9; }
    else if (w.state === 'roar') {   // up on stiff forelegs, the head flung back, the howl
      const k = B.ease.over(Math.min(1, el / 0.4)); pitch = -0.18 * k; R.set('neck', -0.95 * k, 0, 0).set('head', -0.1 * k, 0, 0).set('fl1', -0.3 * k, 0, 0.1).set('fr1', -0.3 * k, 0, -0.1); jaw = 0.6 * k; bristle = 1; breath = 1; look = null; }
    else if (w.state === 'circle') { R.set('neck', -0.05, 0, 0).set('head', 0.5, 0, 0); bristle = 0.55; jaw = 0.12; lift = -0.05; }   // low and stalking, head level with its back
    else if (w.state === 'crouch') {   // coiled: haunches down, head low, hackles up, lips back
      const k = B.ease.anticip(el / (w.cr || 0.7)); tell = k; bristle = 0.5 + 0.5 * k; jaw = 0.15 + 0.35 * k; lift = -0.2 * k; pitch = -0.1 * k; tailBack = -0.5 * k;
      R.set('bl1', 0.35 + 0.55 * k, 0, 0).set('br1', 0.35 + 0.55 * k, 0, 0).set('bl2', -0.7 - 0.7 * k, 0, 0).set('br2', -0.7 - 0.7 * k, 0, 0).set('bl3', 0.35 + 0.3 * k, 0, 0).set('br3', 0.35 + 0.3 * k, 0, 0).set('fl1', -0.15 - 0.25 * k, 0, 0).set('fr1', -0.15 - 0.25 * k, 0, 0).set('fl2', 0.25 + 0.5 * k, 0, 0).set('fr2', 0.25 + 0.5 * k, 0, 0).set('neck', 0.1 * k, 0, 0).set('head', 0.45, 0, 0); }
    else if (w.state === 'lunge') {   // the spring: stretched long in the air, forelegs reaching, jaws wide
      const k = S.clamp(el / 0.42, 0, 1); lift = Math.sin(k * Math.PI) * 0.4; pitch = -0.3 + 0.6 * k; jaw = 0.8; bristle = 1; speed = 0; tailBack = -0.6;
      R.set('fl1', -1.45, 0, 0).set('fr1', -1.35, 0, 0).set('fl2', 0.2, 0, 0).set('fr2', 0.3, 0, 0).set('bl1', 1.05, 0, 0).set('br1', 0.95, 0, 0).set('bl2', 0.05, 0, 0).set('br2', 0.05, 0, 0).set('neck', 0.15, 0, 0).set('head', 0.3, 0, 0); }
    else if (w.state === 'pant') {   // winded: head hung low, sides heaving, tongue out
      lift = -0.08; R.set('neck', 0.35, 0, 0).set('head', 0.4, 0, 0).set('fl1', -0.05, 0, 0.12).set('fr1', -0.05, 0, -0.12); jaw = 0.45 + Math.sin(w.t * 14) * 0.08; breath = 1; R.chestS && R.chestMesh.scale.set(R.chestS.x * (1 + Math.sin(w.t * 14) * 0.05), R.chestS.y, R.chestS.z * (1 + Math.sin(w.t * 14) * 0.04)); bristle = 0.1; tailBack = 0.5; }
    else if (w.state === 'hurt') { const k = Math.max(0, 1 - el / 0.25); roll = Math.sin(el * 32) * 0.2 * k; jaw = 0.5 * k; R.set('head', 0.2, 0.4 * k, 0); }
    R.set('jaw', jaw, 0, 0); if (R.tongue) R.tongue.visible = w.state === 'pant';
    for (const h of R.hackles) h.rotation.x = S.damp(h.rotation.x, -1.4 + bristle * 0.75, 10, dt);
    for (const m of R.mane) m.back = S.damp(m.back, w.state === 'lunge' ? 1.4 : 0.9, 5, dt); R.tail.back = S.damp(R.tail.back, tailBack, 5, dt);
    w.earT = (w.earT || 0) - dt; if (w.earT < 0) { w.earT = 0.8 + Math.random() * 2.5; w.earK = 1; } w.earK = Math.max(0, (w.earK || 0) - dt * 6);
    R.ears.forEach((e, i) => { e.rotation.x = S.damp(e.rotation.x, w.state === 'crouch' || w.state === 'lunge' ? -0.9 : w.state === 'sleep' ? -0.5 : 0, 8, dt); e.rotation.z = (i ? -1 : 1) * Math.sin(w.earK * 12) * 0.25; });
    R.body.rotation.x = S.damp(R.body.rotation.x, pitch, 10, dt); R.body.rotation.z = S.damp(R.body.rotation.z, roll, 14, dt);
    R.tell(tell); R.update(dt, { speed, stride: 0.9, full: 5, look, lookMax: 0.9, breath, gait: 'quad' }); R.body.position.y += lift;
  }
  A.addWolf = function (x, z, o) {
    o = o || {}; const g = o.boss && o.mane && S.brig ? alphaModel(o) : wolfModel(o); S.gfx.scene.add(g); if (o.size) g.scale.setScalar(o.size);
    const w = { id: 'w' + A.wolves.length, g, pos: v3(x, S.world.height(x, z), z), yaw: o.yaw || 0, hp: o.hp || 4, maxHp: o.hp || 4, state: o.boss ? 'sleep' : 'prowl', t: Math.random() * 3, st: 0, ph: 0, aggro: false, aimY: 0.6 * (o.size || 1), h: o.size || 1, size: o.size || 1, boss: !!o.boss, name: o.name, home: v3(x, 0, z) };
    A.wolves.push(w); return w;
  };
  A.hurtWolf = function (w, dmg, nx, nz, o) {
    dmg *= S.diff().out; o = o || {};   // how much a cut takes off, by difficulty
    if (w.kind) return (w.mod || S.ash).hurt(w, dmg, nx, nz, o);   // the ash that walks has its own rules
    if (w.dead) return;
    if (w.boss) {   // the alpha does not flinch mid-spring; winded, it takes a cut and a half
      if (w.state === 'pant') dmg = Math.ceil(dmg * 1.5); w.hp -= dmg; w.flash = 0.15; S.fx.flash(w.g, 0.09); S.ui.boss(w); if (w.g.userData.R && w.state !== 'lunge') w.g.userData.R.flinch(nx, nz, 0.7);
      if (!w.aggro) wakeBoss(w);
      if (w.hp <= 0) { w.dead = true; w.state = 'dead'; w.st = w.t; S.fx.unwarn(w); S.audio.sfx('howl'); S.fx.slow(0.25, 0.8); S.cam.shake(1); S.ui.boss(null); S.story.event('bossDown', w); }
      else if (w.state !== 'lunge' && w.state !== 'crouch') { w.kx = nx * 2 * (o.kb || 5) / 5; w.kz = nz * 2 * (o.kb || 5) / 5; if (w.state !== 'pant') { w.state = 'hurt'; w.st = w.t; } S.audio.sfx('growl'); }
      return;
    }
    const kb = o.kb || 5; w.hp -= dmg; w.flash = 0.15; w.kx = nx * kb; w.kz = nz * kb; w.stag = o.stag || 0.4; w.hitW = kb / 5; w.hnx = nx; w.hnz = nz; w.aggro = true; w.struck = null; w.lead = false; w.wu = w.cr = 0;   /* thrown, and reeling, as hard as the blow */ S.fx.flash(w.g, 0.09); S.fx.unwarn(w);
    S.fx.burst(v3(w.pos.x, w.pos.y + 0.15, w.pos.z), ['#ffffff', '#e8ecff'], 14, 3, 0.22, { up: 1.6, life: 0.6, grav: 5 });   // the snow bursts up round its feet
    if (w.hp <= 0) { w.dead = true; w.state = 'dead'; w.st = w.t; w.kx *= 1.25; w.kz *= 1.25; S.audio.sfx('yelp'); S.story.event('wolfDown', w); }
    else if (w.hp <= 1 && !w.fled) { w.state = 'flee'; w.st = w.t; w.fled = true; S.audio.sfx('yelp'); S.story.event('wolfFled', w); }
    else { w.state = 'hurt'; w.st = w.t; S.audio.sfx('yelp'); }
  };
  function wakeBoss(w) { w.aggro = true; w.state = 'roar'; w.st = w.t; S.audio.sfx('howl'); S.cam.shake(0.7); S.ui.boss(w); S.cam.lock = w; S.story.event('bossWake', w); }   // the camera turns to it
  // every foe readable against the dark: a glow along its edges in its own colour (the ash ember-orange, the glass violet,
  // the wolves a cold grey-blue), a soft ring of warning on the ground under it, and the smaller ones a little bigger
  const FOE_COL = { wisp: '#ff9a40', brute: '#ff6a2a', warden: '#ff8a3a', glassling: '#b48aff', hound: '#c8a0ff', spar: null };
  function readable(w) {
    if (w.readable || !w.g) return; w.readable = true; const col = w.boss ? '#ff8a5a' : FOE_COL[w.kind] !== undefined ? FOE_COL[w.kind] : '#9ab4ff'; if (!col) return;
    if (!w.kind) w.g.scale.multiplyScalar(1.12);   // (the wolves only: the others size and shape themselves as they fight, and are left alone)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.85, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    ring.rotation.x = -Math.PI / 2; ring.scale.setScalar((w.size || 1) * (w.boss ? 1.6 : 1)); S.gfx.scene.add(ring); w.ring = ring;   // its own object in the scene, never one of the foe's parts
    const glow = S.gfx.auraSprite ? S.gfx.auraSprite(col, 2.2 * (w.size || 1) * (w.boss ? 1.5 : 1), 0.18) : null; if (glow) { S.gfx.scene.add(glow); w.glow = glow; } }
  // struck: it shudders on the spot through the hitstop (an offset taken off again before it next moves)
  function shudder(w, dt) {
    w.shud -= A.hitstop > 0 ? dt / 0.15 : dt; if (w.shud <= 0 || !w.g || w.dead) { w.shud = 0; return; }   /* (in the hitstop, game time runs at 0.15) */
    const a = (w.shudA || 0.05) * (w.size || 1), s = (Math.random() < 0.5 ? -1 : 1); w.shOx = s * a * (0.5 + Math.random() * 0.5); w.shOz = -s * a * (0.5 + Math.random() * 0.5);
  }
  // whose turn it is, and what it does with it. The first two springs of a fight are always plain ones, so she has seen the real
  // thing before she sees the false one; after that a feint or a pair now and then, never two of either in a row
  const TURNS = ['spring', 'spring', 'feint', 'spring', 'pair', 'spring', 'feint', 'pair'];
  A.turnN = 0; const feintT = () => 0.42 * S.diff().windup;
  function wolfTurn(w, p) {
    let k = w.next || TURNS[A.turnN % TURNS.length]; A.turnN++; w.next = null; w.wu = w.cr = 0; w.lead = false; w.mate = null; w.snapped = w.yipped = false; w.st = w.t;
    if (k === 'pair') { const m = A.wolves.find(o => o !== w && !o.dead && !o.gone && !o.kind && !o.boss && o.aggro && o.state === 'circle' && Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) < 11); if (m) { w.state = 'call'; w.mate = m; m.mate = w; m.state = 'flank'; m.st = m.t; m.lead = false; m.wu = m.cr = 0; return; } k = 'spring'; }
    w.state = k === 'feint' ? 'feint' : 'crouch'; if (k !== 'feint') S.audio.sfx('growl');
  }
  function falter(w) { S.fx.unwarn(w); w.warned = false; w.state = 'circle'; w.st = w.t + 0.4; w.mate = null; w.wu = w.cr = 0; A.faltered = (A.faltered || 0) + 1; }   // the one it was hunting with went down: it thinks better of it
  function handOver(a, b, col) { for (let i = 0; i <= 12; i++) { const k = i / 12; S.fx.burst(v3(S.lerp(a.pos.x, b.pos.x, k), S.lerp(a.pos.y, b.pos.y, k) + 0.35, S.lerp(a.pos.z, b.pos.z, k)), col, 1, 0.1, 0.26, { life: 0.25 + k * 0.4, drag: 1 }); } S.fx.shockwave(v3(b.pos.x, b.pos.y + 0.08, b.pos.z), col, 1.8, 0.5); }   // a thread of light along the snow, from the one whose turn it was to the one whose turn it is
  A.updateWolves = function (dt) {
    const p = A.player;
    for (const w of A.wolves) {
      if (w.shOx || w.shOz) { if (w.g) { w.g.position.x -= w.shOx; w.g.position.z -= w.shOz; } w.shOx = w.shOz = 0; }
      if (w.gone) continue; if (!w.readable) readable(w); if (w.ring) { const on = !w.dead && !w.gone && (w.aggro || !!w.kind) && w.state !== 'shattered' && w.state !== 'climb'; w.ring.visible = on; if (w.glow) w.glow.visible = on; if (on) { w.ring.position.set(w.pos.x, (w.pos.y || 0) + 0.05, w.pos.z); if (w.glow) w.glow.position.set(w.pos.x, (w.pos.y || 0) + (w.aimY || 0.6), w.pos.z); w.ring.material.opacity = (A.attacking(w) && w.state !== 'feint' || w.state === 'charge' ? 0.7 : 0.28); } }   // brighter as it winds up: the tell
      if (w.shud > 0) shudder(w, dt);
      if (S.arena && S.arena.on && S.arena.holdFoe(w, dt)) continue;   /* the studio's fight mode can hold a foe still to study her on it */
      if (w.kind) { (w.mod || S.ash).updateFoe(w, dt); continue; }   // the ash, the glass and the spar each move by their own rules if (w.kind) { (w.mod || S.ash).updateFoe(w, dt); continue; }
      w.t += dt; const g = w.g, U = g.userData;
      const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz), face = Math.atan2(dx, dz);
      let sp = 0;
      if (w.state === 'dead' && U.R) {   // the Alpha: its legs go, it lies down on its side, and the breath goes out of it
        const R = U.R, k = S.brig.ease.anticip((w.t - w.st) / 0.7); R.begin(); R.rootY = 0.12 * k; R.rootX = 0.6 * k; R.set('fl1', -0.5 * k, 0, 0).set('fr1', -0.7 * k, 0, 0).set('fl2', 0.6 * k, 0, 0).set('fr2', 0.4 * k, 0, 0).set('bl1', 0.9 * k, 0, 0).set('br1', 0.6 * k, 0, 0).set('bl2', -0.9 * k, 0, 0).set('br2', -0.6 * k, 0, 0).set('neck', 0.3 * k, 0, 0.3 * k).set('head', 0.2, 0, 0).set('jaw', 0.25 * k, 0, 0);
        R.tell(0); R.update(dt, { gait: 'quad', breath: Math.max(0, 1 - k) }); R.body.rotation.z = S.damp(R.body.rotation.z, 1.3 * k, 6, dt); R.body.rotation.x = S.damp(R.body.rotation.x, 0, 6, dt); if (w.t - w.st > 4) { w.gone = true; S.gfx.scene.remove(g); } }
      else if (w.state === 'dead') { A.thrown(w, dt, 4.5); const el = w.t - w.st, over = (w.hnx || 0) * Math.cos(w.yaw) - (w.hnz || 0) * Math.sin(w.yaw) < -0.1 ? -1 : 1; // it goes the way the blow sent it, over onto that side, and slides
        if (el < 0.4 && Math.random() < dt * 40) S.fx.burst(v3(w.pos.x, w.pos.y + 0.1, w.pos.z), ['#ffffff', '#e8ecff'], 2, 1.6, 0.18, { up: 0.8, life: 0.4, grav: 4 }); U.body.rotation.z = S.damp(U.body.rotation.z, 1.5 * over, 9, dt); U.body.position.y = el < 3 ? S.damp(U.body.position.y, 0.22, 7, dt) : U.body.position.y - dt * 0.6; U.legs.forEach((l, i) => { l.rotation.x = S.damp(l.rotation.x, i < 2 ? -0.5 : 0.4, 6, dt); }); U.head.rotation.x = S.damp(U.head.rotation.x, 0.25, 6, dt);   /* it lies on the snow (it used to go straight down through it), and later sinks away */ if (w.t - w.st > 4) { w.gone = true; S.gfx.scene.remove(g); } }
      else {
        if (w.boss) { const s = w.size;   // the alpha: asleep at the den until she comes close, then a chain of springs, then winded
          if (w.state === 'sleep') { U.body.position.y = -0.22; U.head.rotation.x = 0.5; U.body.rotation.x = 0.1; if (d < 11 && p.control) wakeBoss(w); }
          else if (w.state === 'roar') { w.yaw = S.dampAng(w.yaw, face, 6, dt); U.head.rotation.x = -0.6; U.body.rotation.x = -0.15; U.body.position.y = 0; if (w.t - w.st > 1.2) { w.state = 'circle'; w.st = w.t; } }
          else if (w.state === 'circle') { const tang = face + Math.PI / 2; let mx = Math.sin(tang), mz = Math.cos(tang); mx += dx / d * (d - 7) * 0.5; mz += dz / d * (d - 7) * 0.5; w.yaw = S.dampAng(w.yaw, Math.atan2(mx, mz), 5, dt); sp = 4;
            if (w.t - w.st > 1.4 && d < 11) { w.state = 'crouch'; w.st = w.t; w.chain = w.hp < w.maxHp / 2 ? 3 : 2; w.cr = 0.75 * S.diff().windup; S.audio.sfx('growl'); } }
          else if (w.state === 'crouch') { if (!w.warned) { w.warned = true; S.fx.warn(w, w.cr); } w.yaw = S.dampAng(w.yaw, face, 12, dt); if (w.t - w.st > w.cr) { w.state = 'lunge'; w.st = w.t; w.ldx = dx / d; w.ldz = dz / d; } }
          else if (w.state === 'lunge') { const ls = Math.min(15, d * 2.4 + 6); w.pos.x += w.ldx * ls * dt; w.pos.z += w.ldz * ls * dt; w.yaw = Math.atan2(w.ldx, w.ldz);
            if (d < 1.0 * s && p.inv <= 0 && p.state !== 'roll') A.hurtPlayer(w.ldx, w.ldz);
            if (w.t - w.st > 0.42) { w.chain--; if (w.chain > 0) { w.state = 'crouch'; w.st = w.t; w.cr = 0.42 * S.diff().windup; } else { w.state = 'pant'; w.st = w.t; S.ui.toast('It is winded. Now!'); } } }
          else if (w.state === 'pant') { w.yaw = S.dampAng(w.yaw, face, 2, dt); if (w.t - w.st > 2.2) { w.state = 'circle'; w.st = w.t; } }
          else if (w.state === 'hurt') { w.pos.x += w.kx * dt; w.pos.z += w.kz * dt; const kd = Math.exp(-9.75 * dt); w.kx *= kd; w.kz *= kd; if (w.t - w.st > 0.25) { w.state = 'circle'; w.st = w.t; } }
          if (sp) { w.pos.x += Math.sin(w.yaw) * sp * dt; w.pos.z += Math.cos(w.yaw) * sp * dt; }
          const r = S.world.resolve(w.pos.x, w.pos.z, 0.5 * s); w.pos.x = r[0]; w.pos.z = r[1];
          w.ph += dt * (sp + (w.state === 'lunge' ? 12 : 0)) * 1.6; const sn = Math.sin(w.ph);
          if (U.R) alphaPose(w, dt, sp, p); else {
          U.legs.forEach((l, i) => { l.rotation.x = w.state === 'sleep' ? 1.3 : (i === 0 || i === 3 ? sn : -sn) * Math.min(0.8, (sp + (w.state === 'lunge' ? 8 : 0)) * 0.12); });
          if (w.state !== 'sleep' && w.state !== 'roar') { U.body.position.y = w.state === 'crouch' ? -0.2 : w.state === 'pant' ? -0.12 + Math.sin(w.t * 14) * 0.03 : Math.abs(Math.cos(w.ph)) * 0.04; U.body.rotation.x = w.state === 'crouch' ? 0.15 : w.state === 'lunge' ? -0.15 : 0; U.head.rotation.x = w.state === 'crouch' ? 0.35 : w.state === 'pant' ? 0.45 : 0; }
          U.tail.rotation.x = Math.sin(w.t * 2) * 0.15;
          }
        } else {
        if (!w.aggro && d < 13 && S.flags.wolvesAwake) { w.aggro = true; w.state = 'circle'; w.st = w.t; S.audio.sfx('growl'); }
        if (w.state === 'prowl') { const a = w.t * 0.3; const tx = w.home.x + Math.cos(a) * 4, tz = w.home.z + Math.sin(a) * 4; w.yaw = S.dampAng(w.yaw, Math.atan2(tx - w.pos.x, tz - w.pos.z), 3, dt); sp = 1.2; }
        else if (w.state === 'circle') {   // round her at a distance, waiting for an opening
          const want = 5, side = (parseInt(w.id.slice(1)) % 2 ? 1 : -1), tang = face + Math.PI / 2 * side; let mx = Math.sin(tang), mz = Math.cos(tang);
          mx += dx / d * (d - want) * 0.4; mz += dz / d * (d - want) * 0.4;
          for (const o of A.wolves) { if (o === w || o.dead || o.kind || !o.aggro) continue; const ox = w.pos.x - o.pos.x, oz = w.pos.z - o.pos.z, od = Math.hypot(ox, oz); if (od < 3.2 && od > 1e-3) { mx += ox / od * (3.2 - od) * 0.9; mz += oz / od * (3.2 - od) * 0.9; } }   // the pack spreads round her, flanking, not bunched
          w.yaw = S.dampAng(w.yaw, Math.atan2(mx, mz), 6, dt); sp = 3.4;
          const busy = A.wolves.some(o => o !== w && !o.kind && A.attacking(o));   // they take turns: one comes in while the others wait for their opening
          if (w.t - w.st > 1.6 + (parseInt(w.id.slice(1)) % 3) * 0.7 && d < 8) { if (busy) w.st = w.t - 0.9; else wolfTurn(w, p); }
        } else if (w.state === 'feint') {   // the false spring: down like the real thing, but its eyes stay gold, no ring closes on the snow, and its head is up, watching what she does. A hop, a snap of the jaws at nothing, and then the real one
          const c = feintT(), snap = w.t - w.st - c; w.yaw = S.dampAng(w.yaw, face, 10, dt);
          if (snap > 0 && !w.snapped) { w.snapped = true; w.ldx = dx / d; w.ldz = dz / d; S.audio.sfx('snap'); S.fx.burst(v3(w.pos.x, w.pos.y + 0.1, w.pos.z), ['#ffffff', '#e8ecff'], 10, 2.6, 0.2, { up: 1.2, life: 0.45, grav: 5 }); S.fx.chips(v3(w.pos.x, w.pos.y + 0.2, w.pos.z), 'fur', 5, 2.4, v3(w.ldx, 0, w.ldz), w.pos.y); }
          if (snap > 0 && snap < 0.16 && d > 2.2) { w.pos.x += w.ldx * 6.5 * dt; w.pos.z += w.ldz * 6.5 * dt; }
          if (snap > 0.24) { w.state = 'crouch'; w.st = w.t; w.wu = w.cr = 0.42 * S.diff().windup; S.audio.sfx('growl'); }
        } else if (w.state === 'call') {   // two of them hunting together: this one stops dead, throws its head up and yips, and holds her eye while the other goes round behind her
          w.yaw = S.dampAng(w.yaw, face, 9, dt); const m = w.mate;
          if (!w.yipped && w.t - w.st > 0.18) { w.yipped = true; S.audio.sfx('yip'); S.fx.shockwave(v3(w.pos.x, w.pos.y + 0.08, w.pos.z), '#ffe8b0', 1.8, 0.5); if (m) handOver(w, m, '#ffe8b0'); }
          if (w.t - w.st > 0.75 * S.diff().windup) { w.state = 'crouch'; w.st = w.t; w.lead = true; S.audio.sfx('growl'); }
        } else if (w.state === 'flank') {   // the other one, running round to the far side of her
          const m = w.mate || w, a0 = Math.atan2(p.pos.x - m.pos.x, p.pos.z - m.pos.z), side = Math.sign(S.angDiff(Math.atan2(-dx, -dz), a0)) || 1, off = Math.abs(S.angDiff(Math.atan2(-dx, -dz), a0));
          if (!(m.state === 'call' || m.state === 'crouch' || m.state === 'lunge') || m.dead) falter(w);
          else if (off > 0.35) { const tang = Math.atan2(-dx, -dz) + side * 0.5, tx = p.pos.x + Math.sin(tang) * 4.6 - w.pos.x, tz = p.pos.z + Math.cos(tang) * 4.6 - w.pos.z; w.yaw = S.dampAng(w.yaw, Math.atan2(tx, tz), 12, dt); sp = 6.6; }
          else { w.yaw = S.dampAng(w.yaw, face, 10, dt); if (d > 5.4) sp = 3; }
        } else if (w.state === 'crouch') { const wu = w.wu || 0.55 * S.diff().windup; if (w.mate && !w.lead && (w.mate.dead || w.mate.state === 'hurt' || w.mate.state === 'flee')) falter(w); else if (!w.warned) { w.warned = true; S.fx.warn(w, wu); } w.yaw = S.dampAng(w.yaw, face, 10, dt); if (w.state === 'crouch' && w.t - w.st > wu) { w.state = 'lunge'; w.st = w.t; w.ldx = dx / d; w.ldz = dz / d; w.wu = w.cr = 0; w.ls = S.clamp((d + 0.7) / 0.38, 11, 15);
            if (w.lead && w.mate && w.mate.state === 'flank') { const m = w.mate; m.state = 'crouch'; m.st = m.t; m.wu = m.cr = Math.max(0.72, 0.8 * S.diff().windup); handOver(w, m, '#ff5a6a'); S.audio.sfx('growl'); } } }   // as it leaves the ground the other goes down to spring: its ring starts to close as this one lands, and there is time to deal with both, one after the other
        else if (w.state === 'lunge') {
          { const ls = w.ls || 11; w.pos.x += w.ldx * ls * dt; w.pos.z += w.ldz * ls * dt; }   /* as hard as it needs to, to get to where she was: it used to come down short of anyone who simply stood there */ w.yaw = Math.atan2(w.ldx, w.ldz);
          if (d < 0.9 && p.inv <= 0 && p.state !== 'roll') A.hurtPlayer(w.ldx, w.ldz);
          if (w.t - w.st > 0.38) { w.state = 'circle'; w.st = w.t; if (w.mate && !w.lead) { w.st = w.mate.st = w.t + 0.7; w.mate.mate = null; w.mate = null; } w.lead = false; }   // the hunt over, both need their breath: her opening
        } else if (w.state === 'hurt') { A.thrown(w, dt, 5.8); if (w.t - w.st > (w.stag || 0.4)) { w.state = 'circle'; w.st = w.t; } }   // (the same throw at any frame rate)
        else if (w.state === 'flee') { w.yaw = S.dampAng(w.yaw, face + Math.PI, 8, dt); sp = 7; if (w.t - w.st > 3.5) { w.gone = true; w.dead = true; S.gfx.scene.remove(g); } }
        if (sp) { w.pos.x += Math.sin(w.yaw) * sp * dt; w.pos.z += Math.cos(w.yaw) * sp * dt; }
        const r = S.world.resolve(w.pos.x, w.pos.z, 0.5); w.pos.x = r[0]; w.pos.z = r[1];
        // legs: a trot, faster with speed; low in the crouch
        w.ph += dt * (sp + (w.state === 'lunge' ? 11 : 0)) * 2.2; const s = Math.sin(w.ph);
        U.legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? s : -s) * Math.min(0.8, (sp + (w.state === 'lunge' ? 8 : 0)) * 0.12); });
        const lk = w.state === 'lunge' ? S.clamp((w.t - w.st) / 0.38, 0, 1) : 0;   // the pounce leaves the ground in an arc
        U.body.position.y = w.state === 'crouch' ? -0.18 - Math.sin(w.t * 30) * 0.01 : Math.abs(Math.cos(w.ph)) * 0.04 + Math.sin(lk * Math.PI) * 0.45; U.body.rotation.x = w.state === 'crouch' ? 0.15 : w.state === 'lunge' ? -0.35 + lk * 0.55 : 0;
        if (w.state === 'lunge') U.legs.forEach((l, i) => { l.rotation.x = i < 2 ? -1.0 + lk * 0.6 : 0.9 - lk * 0.4; });   // forelegs reaching, hind legs thrown back
        U.tail.rotation.z = 0;
        if (w.state === 'feint') { const sn = w.t - w.st - feintT(), k = Math.min(1, (w.t - w.st) / 0.18), up = sn > 0 ? Math.sin(S.clamp(sn / 0.2, 0, 1) * Math.PI) : 0;   // the forelegs braced and the rump up, like a dog that means to play; the hop, stiff-legged
          U.body.rotation.x = 0.3 * k - up * 0.45; U.body.position.y = -0.1 * k + up * 0.22; U.legs.forEach((l, i) => { l.rotation.x = i < 2 ? -0.5 * k - up * 0.4 : 0.1 * k + up * 0.3; }); }
        else if (w.state === 'call') { const k = Math.min(1, (w.t - w.st) / 0.15); U.body.rotation.x = -0.14 * k; U.legs.forEach(l => { l.rotation.x = 0; }); }
        U.tail.rotation.x = w.state === 'feint' ? 1.0 + Math.sin(w.t * 26) * 0.12 : w.state === 'call' ? 0.7 : w.state === 'flee' ? 0.9 : Math.sin(w.t * 3) * 0.15; U.head.rotation.x = w.state === 'crouch' ? 0.35 : w.state === 'feint' ? (w.snapped && w.t - w.st - feintT() < 0.14 ? 0.25 : -0.5) : w.state === 'call' ? -0.75 : 0;
        U.head.position.y = 0.86 + Math.abs(Math.sin(w.ph)) * 0.035 * Math.min(1, sp / 3);   // the head nods with each stride
        if (U.ears) { w.earT = (w.earT || 0) - dt; if (w.earT < 0) { w.earT = 0.8 + Math.random() * 2.5; w.earK = 1; } w.earK = Math.max(0, (w.earK || 0) - dt * 6); U.ears.forEach((e, i) => e.rotation.z = (i ? -1 : 1) * (0.1 + Math.sin(w.earK * 12) * 0.25 * w.earK)); }   // an ear flicks
        { const ht = Math.max(0, w.t - w.st), hk = w.state === 'hurt' ? Math.max(0, 1 - ht / (w.stag || 0.4)) : 0, hw = w.hitW || 1, fw = (w.hnx || 0) * Math.sin(w.yaw) + (w.hnz || 0) * Math.cos(w.yaw), sd = (w.hnx || 0) * Math.cos(w.yaw) - (w.hnz || 0) * Math.sin(w.yaw);
          U.body.rotation.z = (Math.sin(ht * 32) * 0.2 + sd * 0.4 * Math.min(1.4, hw)) * hk; U.body.rotation.x += fw * 0.35 * Math.min(1.4, hw) * hk; U.body.position.y += Math.sin(Math.min(1, ht / 0.3) * Math.PI) * 0.12 * hw * hk; U.head.rotation.y = Math.sin(w.t * 1.7) * 0.25 * (w.state === 'circle' ? 1 : 0); }   // a flinch and a hop when cut; a head that watches her
        }
      }
      if (w.warned && w.state !== 'crouch') { w.warned = false; S.fx.unwarn(w); }
      { const hot = w.state === 'crouch' || w.state === 'lunge'; if (hot !== !!w.hotEyes) { w.hotEyes = hot; for (const e of U.eyes) { if (e.isSprite) { e.material.color.set(hot ? '#ff4a5a' : '#ffd27a'); e.scale.setScalar(hot ? 0.4 : 0.18); } else e.material = S.gfx.glow(hot ? '#ff5a6a' : '#ffd27a'); } } }   // their eyes go red when they mean to spring
      w.pos.y = S.world.height(w.pos.x, w.pos.z); g.position.copy(w.pos); g.rotation.y = w.yaw;
      if (w.flash > 0) w.flash -= dt;
    }
    for (const w of A.wolves) if ((w.shOx || w.shOz) && w.g) { w.g.position.x += w.shOx; w.g.position.z += w.shOz; }
  };
  A.hurtPlayer = function (nx, nz, o) {   // o.k: how much harder than most it hits her (thrown further, a longer catch); never more than one blow's worth of hearts
    const p = A.player; if (p.inv > 0 || p.state === 'roll' || S.flags.invulnerable) return;
    const D = S.diff(); p.hp = Math.max(0, p.hp - D.taken); p.inv = D.inv; p.blink = true; p.state = 'hurt'; p.st = p.t; const hk = o && o.k || 1; p.kx = nx * 6 * hk; p.kz = nz * 6 * hk; S.audio.sfx('hurt'); S.audio.sfx('bump'); S.cam.shake(0.5 * hk); S.input.rumble(Math.min(1, 0.7 * hk), 200); S.ui.wings();
    // it lands on her as hard as hers land on them: a catch in time, the camera knocked the way she is, a spray off her
    p.combo = 0; p.special = null; p.queued = p.dodgeQ = false; p.strokeQ = false; p.atkQ = 0; A.hitstop = Math.max(A.hitstop || 0, Math.min(0.12, 0.07 * hk)); if (S.cam.kick) S.cam.kick(nx, nz, 0.14 * hk); S.fx.chips(v3(p.pos.x, p.pos.y + 1.0, p.pos.z), 'body', 5, 3, v3(nx, 0.2, nz), p.pos.y);
    S.fx.burst(v3(p.pos.x, p.pos.y + 1.0, p.pos.z), ['#ffffff', '#ff8a9a', '#ffd0d8'], 12, 3.5, 0.2, { dir: v3(nx, 0.3, nz), life: 0.3 });
    if (p.hp <= 0) S.story.event('down');
  };

  // ---------------------------------------------------------------- the low star
  A.makeStar = function (x, z) {
    const g = S.props.lowStar(); g.position.set(x, S.world.height(x, z) + 2.4, z); S.gfx.scene.add(g);
    A.star = { g, pos: g.position, home: v3(x, 0, z), t: 0, aimY: 0, h: 0.6, fallen: false, isStar: true };
    return A.star;
  };
  A.updateStar = function (dt) {
    const s = A.star; if (!s) return; s.t += dt; const g = s.g, U = g.userData;
    if (!s.fallen) {   // it drifts over the snow as if it had been told to wait, humming one note
      const gy = S.world.height(s.home.x, s.home.z);
      g.position.set(s.home.x + Math.sin(s.t * 0.21) * 2.2, gy + 2.3 + Math.sin(s.t * 0.9) * 0.25, s.home.z + Math.sin(s.t * 0.13) * 1.6);
    } else { s.fall = Math.min(1, (s.fall || 0) + dt * 0.7); const gy = S.world.height(g.position.x, g.position.z); g.position.y = S.lerp(g.position.y, gy + 0.35, s.fall * 0.08); U.light.intensity = S.lerp(U.light.intensity, 0.2, dt); U.halo.material.opacity = S.lerp(U.halo.material.opacity, 0.15, dt * 0.6); }
    U.veil.forEach((v, i) => { const k = (i + 1) / 9; v.position.set(-Math.sin(s.t * 0.21 + 0.4) * k * 2.6, Math.sin(s.t * 1.3 + i) * 0.15 * k, -Math.cos(s.t * 0.13) * k * 1.8); v.material.opacity = (0.55 - i * 0.05) * (s.fallen ? 0.3 : 1); });
    U.core.scale.setScalar(1 + Math.sin(s.t * 3) * 0.06);
    const d = A.player ? A.player.pos.distanceTo(g.position) : 99; S.audio.ambience(S.world.indoors(A.player.pos.x) || S.world.inLib && S.world.inLib(A.player.pos.x) ? 0.03 : S.world.inStar(A.player.pos.x) ? 0.25 : S.world.inDawn(A.player.pos.z) || S.world.inUmbra(A.player.pos.z) ? 0.04 : S.world.areaAt(A.player.pos.x, A.player.pos.z).id === 'wood' ? 1 : 0.6, s.fallen ? 0 : S.clamp(1 - d / 40, 0, 1), s.t);
  };
  // what the lock can hold: the wolves that are still standing, and the star
  A.targets = function () { const t = A.wolves.filter(w => !w.dead && !w.gone && !w.noTarget && (w.aggro || !w.boss)); if (A.star && !A.star.fallen) t.push(A.star); if (A.knot && !A.knot.gone) t.push(A.knot); for (const m of A.marks) if (!m.gone) t.push(m); return t; };
  A.marks = [];   // things set up to be shot at: { pos, isMark, r, hit() }
})(window.SH);
