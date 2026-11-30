  /* ---------------------------------------------------------------- COMBAT MOVEMENT
     Lock-on (middle mouse or Caps Lock / d-pad up with someone near / LOCK): she faces the nearest person, creature or
     drone ahead, strafes round it with the stick, and the camera keeps them both in view. Press again (or let them get
     away) to let go; press with another in view to switch.
     While locked:  Q / RB / ROLL dodges (a quick sidestep in the stick's direction, untouchable for a moment);
                    F / X / USE from 2 to 5 m lunges in and strikes (a kick, or a swing of what she holds).
     Knocked back:  Q or jump during the stagger breakfalls into a roll and she is straight back up. */
  const LOCK = { target: null, marker: null, invuln: 0 };
  const lockTargets = () => snareTargets().filter((t) => t.kind !== 'prop' && t.kind !== 'car');
  function pickLock(skip) {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    let best = null, bs = Infinity;
    for (const t of lockTargets()) {
      if (skip && t.o === skip.o) continue;
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > 16 || d < 0.5 || Math.abs(t.pos.y - P.pos.y) > 5) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.3 && d > 3) continue;
      const s = d * (2.2 - cos) * (t.o.role ? 0.6 : 1);   // security staff first
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  function toggleLock() {
    if (P.form !== 'human' || ctrl !== 'human') return;
    const next = pickLock(LOCK.target);
    if (LOCK.target && (!next || next.o === LOCK.target.o)) { LOCK.target = null; sfx('click', 0.5); return; }
    LOCK.target = next || null;
    if (LOCK.target) sfx('click', 1); else toast('Nobody to lock on to');
  }
  window.addEventListener('keydown', (e) => { if (e.code === 'CapsLock' && !e.repeat) pressed.lock = true; });
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 1) { e.preventDefault(); pressed.lock = true; } });
  const lockValid = () => { const t = LOCK.target; if (!t) return false; const o = t.o; return !(o.off || o.alive === false || o.state === 'down' || t.pos.distanceTo(P.pos) > 22); };
  // A marker over the locked target.
  (function lockUI() {
    const m = document.createElement('div');
    m.style.cssText = 'position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid #ffb020;border-radius:50%;box-shadow:0 0 3px #000;pointer-events:none;display:none;z-index:5';
    document.body.appendChild(m); LOCK.marker = m;
    const pad = $('pad');
    if (pad) {
      const b = document.createElement('button'); b.id = 'bLock'; b.type = 'button'; b.textContent = 'LOCK';
      b.style.cssText = 'right: 304px; bottom: 30px; width: 54px; height: 54px; font-size: 10px; display: none;';
      pad.appendChild(b); tap('bLock', () => { pressed.lock = true; });
    }
  })();
  // ---- input: before her movement
  function combatInput() {
    if (P.form !== 'human' || ctrl !== 'human' || PM.on) { LOCK.target = null; return; }
    if (input.lock) toggleLock();
    if (LOCK.target && !lockValid()) LOCK.target = null;
    const T0 = P.act && P.act.type;
    // breakfall: out of a stagger into a roll
    if (T0 === 'bonk' && !P.act.heavy && P.act.t > 0.12 && (input.roll || input.jump) && P.grounded) {
      const back = Math.atan2(P.vel.x, P.vel.z);
      P.act = { type: 'roll', t: 0, dur: 0.5 }; P.yaw = back;
      P.vel.x = Math.sin(back) * 6; P.vel.z = Math.cos(back) * 6;
      input.roll = false; input.jump = false; LOCK.invuln = 0.3;
      sfx('whoosh', 1, P.pos); say('Hup!', nodes.head);
      return;
    }
    const t = LOCK.target;
    if (!t || !P.grounded || P.swim || P.climb || P.hang || riding || RD.on) return;
    if (input.roll && (!P.act || P.act.type === 'emote')) {   // dodge: a quick sidestep, untouchable for a moment
      const yaw = cam.yaw, mx = input.mx, my = input.my;
      let dx = -Math.sin(yaw) * my + Math.cos(yaw) * mx, dz = -Math.cos(yaw) * my - Math.sin(yaw) * mx;
      if (Math.hypot(dx, dz) < 0.2) { dx = -Math.sin(P.yaw); dz = -Math.cos(P.yaw); }   // no direction: hop back
      const l = Math.hypot(dx, dz);
      P.act = { type: 'dodge', t: 0, dur: 0.32, dx: dx / l, dz: dz / l };
      P.vel.x = dx / l * 8; P.vel.z = dz / l * 8;
      LOCK.invuln = 0.32; input.roll = false;
      sfx('whoosh', 0.8, P.pos);
      return;
    }
    const d = Math.hypot(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
    if ((input.kick || input.use) && d > 2 && d < 5 && !P.carry && (!P.act || P.act.type === 'emote')) {   // lunge in, then strike
      P.act = { type: 'lunge', t: 0, dur: Math.min(0.32, (d - 1.1) / 11), item: MOD.items && !!ITEMS.hand && !ITEMS.stow };
      input.kick = false; input.use = false;
      sfx('whoosh', 1, P.pos);
    }
  }
  // ---- after her movement: face the target, lunge, keep the camera on the fight
  function updateCombat(dt) {
    LOCK.invuln = Math.max(0, LOCK.invuln - dt);
    const t = LOCK.target;
    if (P.act && P.act.type === 'lunge') {
      const tp = t ? t.pos : null;
      if (tp) { const dx = tp.x - P.pos.x, dz = tp.z - P.pos.z, l = Math.hypot(dx, dz) || 1; P.vel.x = dx / l * 11; P.vel.z = dz / l * 11; P.yaw = Math.atan2(dx, dz); }
      if (P.act.t + dt >= P.act.dur || (tp && Math.hypot(tp.x - P.pos.x, tp.z - P.pos.z) < 1.1)) {
        const withItem = P.act.item;
        P.act = null; P.vel.multiplyScalar(0.3);
        if (withItem) useItem(); else P.act = { type: 'kick', t: 0.1, dur: 0.45, hit: false };
      }
    }
    if (P.act && P.act.type === 'dodge') { P.vel.x = P.act.dx * 8 * (1 - P.act.t / P.act.dur * 0.6); P.vel.z = P.act.dz * 8 * (1 - P.act.t / P.act.dur * 0.6); }
    const m = LOCK.marker;
    if (!t || !lockValid()) { if (m) m.style.display = 'none'; if (t) LOCK.target = null; if ($('bLock')) $('bLock').style.display = device === 'touch' && pickLock() ? '' : 'none'; return; }
    if ($('bLock')) $('bLock').style.display = device === 'touch' ? '' : 'none';
    const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z;
    if (!P.act || P.act.type === 'emote' || P.act.type === 'kick') P.yaw = Math.atan2(dx, dz);   // squared up to them
    if (!input.dYaw && !input.lookX) {   // the camera eases round behind her, looking past her at them
      const want = Math.atan2(-dx, -dz), d = Math.atan2(Math.sin(want - cam.yaw), Math.cos(want - cam.yaw));
      cam.yaw += d * (1 - Math.exp(-4 * dt));
    }
    if (m) {
      const v = new T.Vector3(t.pos.x, t.pos.y + (t.h || 1) + 0.25, t.pos.z).project(camera);
      m.style.display = v.z < 1 ? 'block' : 'none';
      m.style.left = ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px'; m.style.top = ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px';
    }
  }
  // Locked on: the hips turn toward where she moves while the chest stays on the target.
  function poseCombat() {
    if (P.act && P.act.type === 'dodge') {
      const k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI), lat = P.act.dx * Math.cos(P.yaw) - P.act.dz * Math.sin(P.yaw);
      nodes.pelvis.rotation.z += -lat * 0.35 * k; nodes.pelvis.rotation.x += 0.25 * k;
      for (const [S] of SIDES) { nodes['hip' + S].rotation.x -= 0.5 * k; nodes['knee' + S].rotation.x += 0.9 * k; }
      return;
    }
    if (P.act && P.act.type === 'lunge') { nodes.pelvis.rotation.x += 0.35; nodes.shoulderR.rotation.x -= 0.6; return; }
    if (!LOCK.target || !P.grounded) return;
    const sp = Math.hypot(P.vel.x, P.vel.z);
    if (sp < 0.5) return;
    const rel = Math.atan2(Math.sin(Math.atan2(P.vel.x, P.vel.z) - P.yaw), Math.cos(Math.atan2(P.vel.x, P.vel.z) - P.yaw));
    const turn = clamp(rel, -1.2, 1.2) * 0.5 * Math.min(1, sp / 2);
    nodes.pelvis.rotation.y += turn;
    for (let i = 1; i <= 4; i++) nodes['spine' + i].rotation.y -= turn / 4;
    if (!(MOD.items && ITEMS.hand)) for (const [S] of SIDES) { nodes['shoulder' + S].rotation.x -= 0.35; nodes['elbow' + S].rotation.x -= 0.8; }   // hands up, ready
  }
