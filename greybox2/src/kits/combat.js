/* COMBAT: lock-on fighting movement (from greybox v22's 24-combat.js), for every player.
     Lock on (Caps Lock, D-pad up, LOCK): face the nearest person or creature ahead, strafe round them with the stick,
       and the camera keeps you both in view. Press again (or let them get away) to let go; press with another in view
       to switch.
     While locked:  roll (Q, RB, ROLL) dodges: a quick sidestep in the stick's direction, untouchable for a moment;
                    kick (F) from 2 to 5 m lunges in and strikes (a kick, or a swing of what she holds).
     Knocked back:  roll or jump during the stagger breakfalls into a roll and she is straight back up.
   Targets are every other character and whatever kits register with gb.items.target (the city's people ...). A brain
   can fight too: c.intent.lock = true locks on, like a player pressing LOCK. */
GB.module('combat', { needs: ['character', 'motion', 'input', 'camera', 'render', 'sound', 'rig', 'hero', 'ui'], uses: ['items'] }, (gb) => {
  const M = gb.motion, { SIDES } = gb.rig, { sfx } = gb.sound;
  const st = (c) => c.combat || (c.combat = { target: null, invuln: 0 });
  const humanoid = (c) => c.state && !c.creature && !c.off;
  function targetsFor(c) {
    const list = gb.items ? gb.items.forChar.targets(c) : gb.character.ALL.filter((o) => o !== c && !o.off && o.state).map((o) => ({ kind: 'character', o, pos: o.state.pos, r: 0.3, h: 1.7 }));
    return list.filter((t) => t.kind !== 'prop' && t.kind !== 'car' && t.kind !== 'pins' && t.kind !== 'breakable' && t.kind !== 'switch' && !(t.o && t.o.riding));
  }
  const viewYaw = (c) => c.player === 0 ? gb.camera.cam.yaw : c.state.yaw + Math.PI;   // where the player looks (the camera faces -z)
  function pickLock(c, skip) {
    const P = c.state, yaw = viewYaw(c), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    let best = null, bs = Infinity;
    for (const t of targetsFor(c)) {
      if (skip && t.o === skip.o) continue;
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z, d = Math.hypot(dx, dz);
      if (d > 16 || d < 0.5 || Math.abs(t.pos.y - P.pos.y) > 5) continue;
      const cos = (dx * fx + dz * fz) / d;
      if (cos < 0.3 && d > 3) continue;
      const s = d * (2.2 - cos) * (t.o && t.o.role ? 0.6 : 1);   // security staff first
      if (s < bs) { bs = s; best = t; }
    }
    return best;
  }
  function toggleLock(c) {
    const S = st(c), next = pickLock(c, S.target);
    if (S.target && (!next || next.o === S.target.o)) { S.target = null; sfx('click', 0.5); return; }
    S.target = next || null;
    if (S.target) sfx('click', 1); else if (c.player === 0) gb.ui.toast('Nobody to lock on to');
  }
  const lockValid = (c) => { const t = st(c).target; if (!t) return false; const o = t.o; return !(o.off || o.alive === false || o.state === 'down' || (o.rd && o.rd.on) || t.pos.distanceTo(c.state.pos) > 22); };

  // D-pad up locks on when someone is in reach (or to let go), else it is the first emote (as in v22).
  gb.input.action('lock', { keys: ['CapsLock'], pad: 12, priority: 1, hint: 'lock on', touch: { label: 'LOCK', slot: 'lock' }, group: 'Fighting',
    padWhen: (pl) => { const c = gb.character.ALL.find((q) => q.player === pl.index); return !!(c && humanoid(c) && ((c.combat && c.combat.target) || pickLock(c))); } });
  // Before movement: lock-on, breakfalls, dodges and lunges read the intent and turn it into moves.
  gb.phase('think', () => {
    for (const c of gb.character.ALL) {
      if (!humanoid(c)) continue;
      const P = c.state, I = c.intent, S = st(c);
      if (c.attached || c.riding || c.posedBy) { S.target = null; continue; }
      if ((I.pressed && I.pressed('lock')) || I.lock) { I.lock = false; toggleLock(c); }
      if (S.target && !lockValid(c)) S.target = null;
      const T0 = P.act && P.act.type;
      if (T0 === 'bonk' && !P.act.heavy && P.act.t > 0.12 && (I.roll || I.jump) && P.grounded) {   // breakfall: out of a stagger into a roll
        const back = Math.atan2(P.vel.x, P.vel.z);
        P.act = { type: 'roll', t: 0, dur: 0.5 }; P.yaw = back;
        P.vel.x = Math.sin(back) * 6; P.vel.z = Math.cos(back) * 6;
        I.roll = false; I.jump = false; S.invuln = 0.3;
        sfx('whoosh', 1, P.pos); gb.character.say(c, 'Hup!');
        continue;
      }
      const t = S.target;
      if (!t || !P.grounded || P.swim || P.climb || P.hang || c.rd.on) continue;
      if (I.roll && (!P.act || P.act.type === 'emote')) {   // dodge
        const w = gb.character.wish(c);
        let dx = w.wx, dz = w.wz;
        if (Math.hypot(dx, dz) < 0.2) { dx = -Math.sin(P.yaw); dz = -Math.cos(P.yaw); }   // no direction: hop back
        const l = Math.hypot(dx, dz);
        P.act = { type: 'dodge', t: 0, dur: 0.32, dx: dx / l, dz: dz / l };
        P.vel.x = dx / l * 8; P.vel.z = dz / l * 8;
        S.invuln = 0.32; I.roll = false;
        sfx('whoosh', 0.8, P.pos);
        continue;
      }
      const d = Math.hypot(t.pos.x - P.pos.x, t.pos.z - P.pos.z);
      if (I.kick && d > 2 && d < 5 && !P.carry && (!P.act || P.act.type === 'emote')) {   // lunge in, then strike
        const armed = !!(gb.items && c.items && c.items.hand && !c.items.stow);
        P.act = { type: 'lunge', t: 0, dur: Math.min(0.32, (d - 1.1) / 11), item: armed };
        S.lunge = { t: 0, dur: P.act.dur, item: armed };
        I.kick = false;
        sfx('whoosh', 1, P.pos);
      }
    }
  });
  // After movement: the lunge carries her in, the dodge slides, she squares up to the target, the camera follows.
  gb.phase('react', (dt) => {
    for (const c of gb.character.ALL) {
      if (!humanoid(c) || !c.combat) continue;
      const P = c.state, S = c.combat, t = S.target;
      S.invuln = Math.max(0, S.invuln - dt);
      if (S.lunge) {
        S.lunge.t += dt;
        const tp = t ? t.pos : null;
        if (tp) { const dx = tp.x - P.pos.x, dz = tp.z - P.pos.z, l = Math.hypot(dx, dz) || 1; P.vel.x = dx / l * 11; P.vel.z = dz / l * 11; P.yaw = Math.atan2(dx, dz); }
        if (S.lunge.t >= S.lunge.dur || (tp && Math.hypot(tp.x - P.pos.x, tp.z - P.pos.z) < 1.1) || !P.act || P.act.type !== 'lunge') {
          const withItem = S.lunge.item; S.lunge = null;
          if (P.act && P.act.type === 'lunge') P.act = null;
          P.vel.multiplyScalar(0.3);
          if (withItem) gb.kit.useItem(c); else P.act = { type: 'kick', t: 0.1, dur: 0.45, hit: false };
        }
      }
      if (P.act && P.act.type === 'dodge') { const k = 1 - P.act.t / P.act.dur * 0.6; P.vel.x = P.act.dx * 8 * k; P.vel.z = P.act.dz * 8 * k; }
      if (!t || !lockValid(c)) { if (t) S.target = null; continue; }
      const dx = t.pos.x - P.pos.x, dz = t.pos.z - P.pos.z;
      if (!P.act || P.act.type === 'emote' || P.act.type === 'kick') P.yaw = Math.atan2(dx, dz);   // squared up to them
      if (c.player === 0) {   // the camera eases round behind her, looking past her at them
        const cam = gb.camera.cam, want = Math.atan2(-dx, -dz), d = Math.atan2(Math.sin(want - cam.yaw), Math.cos(want - cam.yaw));
        cam.yaw += d * (1 - Math.exp(-4 * dt));
      }
    }
  });
  // Untouchable mid-dodge.
  M.hook('knockGuard', (c) => !!(c.combat && c.combat.invuln > 0));
  // Poses: the dodge crouches and leans, the lunge reaches; locked on, hips turn to where she moves, chest on the target.
  M.afterPose((c) => {
    if (!c.combat || c.creature) return;
    const P = c.state, N = c.nodes;
    if (P.act && P.act.type === 'dodge') {
      const k = Math.sin(clamp(P.act.t / P.act.dur, 0, 1) * Math.PI), lat = P.act.dx * Math.cos(P.yaw) - P.act.dz * Math.sin(P.yaw);
      N.pelvis.rotation.z += -lat * 0.35 * k; N.pelvis.rotation.x += 0.25 * k;
      for (const [S] of SIDES) { N['hip' + S].rotation.x -= 0.5 * k; N['knee' + S].rotation.x += 0.9 * k; }
      return;
    }
    if (P.act && P.act.type === 'lunge') { N.pelvis.rotation.x += 0.35; N.shoulderR.rotation.x -= 0.6; return; }
    if (!c.combat.target || !P.grounded) return;
    const sp = Math.hypot(P.vel.x, P.vel.z);
    if (sp < 0.5) return;
    const rel = Math.atan2(Math.sin(Math.atan2(P.vel.x, P.vel.z) - P.yaw), Math.cos(Math.atan2(P.vel.x, P.vel.z) - P.yaw));
    const turn = clamp(rel, -1.2, 1.2) * 0.5 * Math.min(1, sp / 2);
    N.pelvis.rotation.y += turn;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.y -= turn / 4;
    if (!(c.items && c.items.hand && !c.items.stow)) for (const [S] of SIDES) { N['shoulder' + S].rotation.x -= 0.35; N['elbow' + S].rotation.x -= 0.8; }   // hands up, ready
  });
  // A ring over player one's target.
  const marker = document.createElement('div');
  marker.style.cssText = 'position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid #ffb020;border-radius:50%;box-shadow:0 0 3px #000;pointer-events:none;display:none;z-index:5';
  document.body.appendChild(marker);
  const mv = new T.Vector3();
  gb.phase('ui', () => {
    const h = gb.character.ALL.find((c) => c.player === 0), t = h && h.combat && h.combat.target;
    if (!t) { marker.style.display = 'none'; return; }
    mv.set(t.pos.x, t.pos.y + (t.h || 1) + 0.25, t.pos.z).project(gb.render.camera);
    marker.style.display = mv.z < 1 ? 'block' : 'none';
    marker.style.left = ((mv.x + 1) / 2 * innerWidth).toFixed(1) + 'px'; marker.style.top = ((1 - mv.y) / 2 * innerHeight).toFixed(1) + 'px';
  });
  return { targetsFor, pickLock,
    kit: {
      lockOn: (c, on) => { c = c || gb.hero.hero; const S = st(c); if (on === false) S.target = null; else S.target = pickLock(c); return !!S.target; },
      lockTarget: (c) => { const t = st(c || gb.hero.hero).target; return t ? t.o : null; }
    } };
});
