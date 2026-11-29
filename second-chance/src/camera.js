'use strict';
/* SECOND CHANCE - camera: third person, always. It rides behind and above the character, keeps the whole body
   in frame, backs off in a fight, climbs instead of closing in when a wall is behind it, and only takes a
   staged angle for cutscenes and finishers. There is no first-person mode anywhere in this file. */
(function () {
  const G = SC.gfx, W = SC.world, T = SC.T;
  const v3 = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const cam = SC.cam = {
    yaw: Math.PI, pitch: T.camPitch, dist: T.camDist, lift: 0, pivot: v3(0, 1.2, 41), lock: null, mode: 'follow',
    shakeAmt: 0, qx: 0, qy: 0, sinceLook: 9, combatK: 0, blend: 0, blendT: 0, fromPos: v3(), fromQ: new THREE.Quaternion(), minSeen: 99
  };
  const _d = v3(), _p = v3(), _l = v3(), _r = v3(), _q = new THREE.Quaternion();
  let reticle;

  cam.init = function () {
    reticle = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.lock, transparent: true, depthTest: false, depthWrite: false, fog: false }));
    reticle.renderOrder = 40; reticle.visible = false; G.scene.add(reticle);
  };
  cam.shake = a => { cam.shakeAmt = Math.min(1.3, Math.max(cam.shakeAmt, a)); };
  cam.snapBehind = function (yaw) { const p = SC.player; cam.yaw = yaw === undefined ? p.yaw : yaw; cam.pitch = T.camPitch; cam.lift = 0; cam.pivot.set(p.pos.x, p.pos.y + 1.15, p.pos.z); cam.dist = T.camDist; cam.blend = 0; };

  function ok(e) { return e && !e.gone && e.state !== 'dead' && e.state !== 'spawn' && !e.vanished; }
  cam.toggleLock = function () {
    if (cam.lock) { cam.lock = null; SC.audio.sfx('ui'); return; }
    const p = SC.player; let best = null, bs = 1e9; const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
    for (const e of SC.enemies) {
      if (!ok(e) || Math.abs(e.pos.y - p.pos.y) > 4) continue;
      const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d > 24) continue;
      const s = d - (dx * fx + dz * fz) / (d || 1) * 6; if (s < bs) { bs = s; best = e; }
    }
    cam.lock = best; SC.audio.sfx(best ? 'lock' : 'deny');
  };
  /* move the lock to the next one over, left (-1) or right (+1) as the camera sees them */
  cam.switchLock = function (dir) {
    if (!cam.lock) return; const p = SC.player, cur = cam.lock, a0 = Math.atan2(cur.pos.x - p.pos.x, cur.pos.z - p.pos.z); let best = null, bs = 9;
    for (const e of SC.enemies) { if (e === cur || !ok(e) || Math.abs(e.pos.y - p.pos.y) > 4 || SC.dist2(e.pos.x, e.pos.z, p.pos.x, p.pos.z) > 24) continue;
      const d = SC.angDiff(a0, Math.atan2(e.pos.x - p.pos.x, e.pos.z - p.pos.z)) * -dir; const s = d > 0.02 ? d : d + Math.PI * 2; if (s < bs) { bs = s; best = e; } }
    if (best) { cam.lock = best; SC.audio.sfx('lock'); } else SC.audio.sfx('deny');
  };
  /* swing round behind the character */
  cam.recenter = function () { cam.centerT = 0.45; };
  cam.relock = function (old) {
    const p = SC.player; let best = null, bd = 14;
    for (const e of SC.enemies) { if (e === old || !ok(e)) continue; const d = SC.dist2(e.pos.x, e.pos.z, p.pos.x, p.pos.z); if (d < bd) { bd = d; best = e; } }
    cam.lock = best;
  };

  /* How far back the lens can go along a line from the pivot before any part of the picture would cut into a wall:
     five rays, the centre line and the four corners of a box a little bigger than the near plane, each stopped short. */
  const MARGIN = 0.36, BOX = 0.3, _u = v3(), _s = v3(), _o = v3(), _e = v3();
  function reach(pitch, yaw, want) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
    _e.set(-sy * cp, sp, -cy * cp); _s.set(-cy, 0, sy); _u.set(-sy * -sp, cp, -cy * -sp);     // back, right, up
    let d = W.ray(cam.pivot.x, cam.pivot.y, cam.pivot.z, _e.x, _e.y, _e.z, want + MARGIN) - MARGIN;
    for (let i = 0; i < 4 && d > 0; i++) {
      const a = i < 2 ? BOX : -BOX, b = i % 2 ? BOX * 0.7 : -BOX * 0.7;
      _o.copy(cam.pivot).addScaledVector(_s, a).addScaledVector(_u, b);
      // the corner lines start a step out from the character, so a wall he is leaning on does not count against them
      const t = W.ray(_o.x + _e.x * 0.45, _o.y + _e.y * 0.45, _o.z + _e.z * 0.45, _e.x, _e.y, _e.z, want + MARGIN - 0.45) + 0.45 - MARGIN;
      if (t < d) d = t;
    }
    return Math.max(0, d);
  }
  /* the last word: wherever the sums put it, the lens is walked back toward a safe point until it is out of the wall */
  function unstick(pos, toward) {
    if (!W.inSolid(pos.x, pos.y, pos.z, 0.26)) return false;
    _o.copy(toward).sub(pos); const L = _o.length(); if (L < 0.01) return true; _o.multiplyScalar(1 / L);
    for (let t = 0.12; t < L; t += 0.12) { if (!W.inSolid(pos.x + _o.x * t, pos.y + _o.y * t, pos.z + _o.z * t, 0.26)) { pos.addScaledVector(_o, t); return true; } }
    pos.copy(toward); return true;
  }

  cam.update = function (rdt, dt) {
    const c = G.camera, p = SC.player, inp = SC.input;
    if (cam.shakeAmt > 0.001) cam.shakeAmt *= Math.exp(-7 * rdt); else cam.shakeAmt = 0;
    if (cam.mode === 'cine') {
      const s = cam.shot; s.t += rdt; if (s.fn) s.fn(s.t, s);
      c.position.copy(s.pos); if (!s.free) unstick(c.position, s.look); c.lookAt(s.look); setFov(s.fov || 42);
    } else {
      // --- input ---
      const lx = inp.look.x, ly = inp.look.y;
      if (p.control && (lx || ly)) { cam.sinceLook = 0; cam.qx += lx; cam.qy += ly; } else cam.sinceLook += rdt;
      // the drag is eased in over a few frames, so a thumb never jerks the view
      const ek = 1 - Math.exp(-26 * rdt), ax = cam.qx * ek, ay = cam.qy * ek; cam.qx -= ax; cam.qy -= ay;
      if (!cam.lock) cam.yaw -= ax; cam.pitch = SC.clamp(cam.pitch + ay, -0.12, 1.05);
      const combat = SC.combat.active || p.state === 'power';
      cam.combatK = SC.damp(cam.combatK, combat ? 1 : 0, 3, rdt);
      // --- lock-on, or drift back behind the runner ---
      if (cam.lock && !ok(cam.lock)) cam.relock(cam.lock);
      let sep = 0;
      if (cam.lock) {
        const e = cam.lock, dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z; sep = Math.hypot(dx, dz);
        if (sep > 30) cam.lock = null; else { if (sep > 0.6) cam.yaw = SC.dampAng(cam.yaw, Math.atan2(dx, dz), 5.5, rdt); if (cam.sinceLook > 0.6) cam.pitch = SC.damp(cam.pitch, 0.36, 2.5, rdt); }
      } else if (p.state === 'climb') {
        cam.yaw = SC.dampAng(cam.yaw, p.yaw, cam.sinceLook > 0.6 ? 3 : 0, rdt); cam.pitch = SC.damp(cam.pitch, p.cl.phase === 'down' || p.cl.phase === 'over' ? 0.55 : 0.12, 2, rdt);
      } else if (cam.centerT > 0) { cam.centerT -= rdt; cam.yaw = SC.dampAng(cam.yaw, p.yaw, 12, rdt); cam.pitch = SC.damp(cam.pitch, T.camPitch, 8, rdt);
      } else if (p.control && cam.sinceLook > 1.0 && p.speed > 1.5) {
        const diff = SC.angDiff(cam.yaw, p.yaw);
        if (Math.abs(diff) < 2.5) cam.yaw += diff * (1 - Math.exp(-1.25 * (p.speed / T.playerSpeed) * rdt));
        cam.pitch = SC.damp(cam.pitch, T.camPitch + cam.combatK * 0.07, 0.8, rdt);
      }
      // --- pivot on the character ---
      const ty = p.visY + 1.15 + p.lift * 0.5;
      cam.pivot.x = SC.damp(cam.pivot.x, p.pos.x, 16, rdt); cam.pivot.z = SC.damp(cam.pivot.z, p.pos.z, 16, rdt);
      cam.pivot.y = Math.abs(cam.pivot.y - ty) > 6 ? ty : SC.damp(cam.pivot.y, ty, 7, rdt);
      // the pivot trails the character a little; round a corner at speed it must not trail through the wall
      { const ox = cam.pivot.x - p.pos.x, oy = cam.pivot.y - ty, oz = cam.pivot.z - p.pos.z, od = Math.hypot(ox, oy, oz);
        if (od > 0.05) { const t = W.ray(p.pos.x, ty, p.pos.z, ox / od, oy / od, oz / od, od + 0.3) - 0.3; if (t < od) { const k = Math.max(0, t) / od; cam.pivot.set(p.pos.x + ox * k, ty + oy * k, p.pos.z + oz * k); } } }
      // --- how far back: further in a fight, further still with a far lock target ---
      let want = SC.lerp(T.camDist, T.camDistCombat, cam.combatK) + Math.min(2.6, sep * 0.22);
      if (G.portrait) want *= 1.18;
      // --- walls: if there is no room behind, climb, do not crowd the character ---
      const TOP = 1.1, STEP = 0.15, enough = Math.min(want, 3.2);
      let lift = 0, best = -1;
      for (let i = 0; i < 8; i++) {
        const pt = Math.min(TOP, cam.pitch + i * STEP), cl = reach(pt, cam.yaw, want);
        if (cl >= enough) { lift = pt - cam.pitch; best = cl; break; }
        if (cl > best + 0.25) { best = cl; lift = pt - cam.pitch; }
        if (pt >= TOP) break;
      }
      // boxed in whichever way it tilts: swing round to the nearest side that has room, as a cameraman would step sideways
      cam.swing = 0;
      if (best < 1.9 && !cam.lock) {
        let bs = 0, bd = best;
        for (let k = 1; k <= 6 && !bs; k++) for (let s = -1; s <= 1 && !bs; s += 2) {
          const yw = cam.yaw + s * k * 0.5;
          for (let i = 0; i < 3; i++) { const cl = reach(Math.min(TOP, cam.pitch + i * 0.45), yw, want); if (cl >= 2.4) { bs = s * k * 0.5; bd = cl; break; } }
        }
        // if he is all but touching the lens, step aside at once rather than glide
        if (bs) { cam.swing = bs; cam.yaw += Math.sign(bs) * Math.min(Math.abs(bs), Math.max((best < 1.3 ? 7 : cam.sinceLook < 0.5 ? 2 : 3.4) * rdt, best < 1.3 ? 0.5 : 0)); }
      }
      // tilt up fast when the view straight back is nearly shut, so the lens rides up the wall instead of closing on him
      const shut = Math.abs(lift - cam.lift) > 0.1 && reach(Math.min(TOP, cam.pitch + cam.lift), cam.yaw, 2) < 1.5;
      cam.lift = SC.damp(cam.lift, lift, shut ? 45 : lift > cam.lift ? 14 : 2.2, rdt);
      let pitch = Math.min(TOP, cam.pitch + cam.lift), cp = Math.cos(pitch);
      _d.set(-Math.sin(cam.yaw) * cp, Math.sin(pitch), -Math.cos(cam.yaw) * cp);
      let d = SC.clamp(reach(pitch, cam.yaw, want), 0.5, want);
      // on top of him this very frame, and a better angle is known: take it now, do not ease into it
      if (d < 1.3 && best >= 1.3 && Math.abs(lift - cam.lift) > 0.02) {
        cam.lift = lift; pitch = Math.min(TOP, cam.pitch + cam.lift); cp = Math.cos(pitch);
        _d.set(-Math.sin(cam.yaw) * cp, Math.sin(pitch), -Math.cos(cam.yaw) * cp); d = SC.clamp(reach(pitch, cam.yaw, want), 0.5, want);
      }
      // nearly an arm's length: give up a little of the safety gap to the wall (still clear of it) to keep him whole in frame
      if (d < 1.3) d = Math.min(1.3, d + 0.09);
      // closer than an arm's length only if the wall truly leaves no choice
      if (d < 1.3 && W.ray(cam.pivot.x, cam.pivot.y, cam.pivot.z, _d.x, _d.y, _d.z, 1.6) >= 1.58 && !W.inSolid(cam.pivot.x + _d.x * 1.3, cam.pivot.y + _d.y * 1.3, cam.pivot.z + _d.z * 1.3, 0.27)) d = 1.3;
      cam.dist = d < cam.dist ? d : SC.damp(cam.dist, d, 3.5, rdt);
      _p.copy(cam.pivot).addScaledVector(_d, cam.dist);
      // never inside the character: if a sudden move (a shadowstep, a throw) brings them to the lens, back off and up,
      // but only as far as there is room to
      { const hx = _p.x - p.pos.x, hy = _p.y - (p.visY + 1), hz = _p.z - p.pos.z, hd = Math.hypot(hx, hy, hz);
        if (hd < 1.7) { const k = (1.7 - hd), ux = hd > 0.05 ? hx / hd : 0, uz = hd > 0.05 ? hz / hd : 0; _l.copy(_p);
          // away and up if there is room; straight up if a wall is in the way; the other side of him as a last resort
          const tries = [[ux * k, k * 1.2, uz * k], [0, k * 1.7, 0], [-ux * (k + hd * 2), k * 0.8, -uz * (k + hd * 2)]]; let done = false;
          for (let i = 0; i < tries.length && !done; i++) { _p.set(_l.x + tries[i][0], _l.y + tries[i][1], _l.z + tries[i][2]);
            _o.copy(_p).sub(_l); const ol = _o.length() || 1; done = !W.inSolid(_p.x, _p.y, _p.z, 0.3) && W.ray(_l.x, _l.y, _l.z, _o.x / ol, _o.y / ol, _o.z / ol, ol + 0.3) >= ol + 0.28; }
          if (!done) _p.copy(_l); } }
      unstick(_p, cam.pivot);
      _l.copy(cam.pivot); _l.y += 0.42 - Math.max(0, 3 - cam.dist) * 0.2;
      if (cam.lock) { const e = cam.lock, k = Math.min(0.32, 3 / (sep || 1)); _l.x += (e.pos.x - p.pos.x) * k; _l.z += (e.pos.z - p.pos.z) * k; _l.y += (e.pos.y - p.pos.y) * k; }
      if (cam.blend > 0) {
        cam.blend -= rdt; const k = SC.smooth(SC.clamp(1 - cam.blend / cam.blendT, 0, 1));
        c.position.copy(_p); c.lookAt(_l); _q.copy(c.quaternion);
        c.position.lerpVectors(cam.fromPos, _p, k); c.quaternion.slerpQuaternions(cam.fromQ, _q, k); unstick(c.position, cam.pivot);
      } else { c.position.copy(_p); c.lookAt(_l); }
      setFov((G.portrait ? 74 : T.camFov) + cam.combatK * 3 + Math.max(0, 3.2 - cam.dist) * 9);
      if (p.control && p.state !== 'scripted') cam.minSeen = Math.min(cam.minSeen, c.position.distanceTo(_l.set(p.pos.x, p.visY + 1, p.pos.z)));
    }
    if (cam.shakeAmt) { _o.copy(c.position); c.position.x += (Math.random() - 0.5) * cam.shakeAmt * 0.5; c.position.y += (Math.random() - 0.5) * cam.shakeAmt * 0.5; c.position.z += (Math.random() - 0.5) * cam.shakeAmt * 0.5;
      if (W.inSolid(c.position.x, c.position.y, c.position.z, 0.26)) c.position.copy(_o); }
    // lock-on marker
    if (cam.lock && cam.mode === 'follow') { const e = cam.lock; reticle.visible = true; reticle.position.set(e.pos.x, e.pos.y + e.h * 0.62, e.pos.z); const s = 0.95 + Math.sin(performance.now() * 0.008) * 0.06; reticle.scale.set(s, s, 1); reticle.material.rotation += rdt * 1.2; }
    else reticle.visible = false;
  };
  function setFov(f) { const c = G.camera; if (Math.abs(c.fov - f) > 0.05) { c.fov = SC.lerp(c.fov, f, 0.25); c.updateProjectionMatrix(); } }

  /* ---------- staged shots (cutscenes, finishers, big story beats only) ---------- */
  cam.cine = function (pos, look, fov, fn) { cam.mode = 'cine'; cam.shot = { pos: pos.clone(), look: look.clone(), fov: fov || 42, t: 0, fn: fn || null }; G.camera.fov = cam.shot.fov; G.camera.updateProjectionMatrix(); };
  cam.move = function (p0, l0, p1, l1, dur, fov) {
    cam.cine(p0, l0, fov, (t, s) => { const k = SC.smooth(SC.clamp(t / dur, 0, 1)); s.pos.lerpVectors(p0, p1, k); s.look.lerpVectors(l0, l1, k); });
  };
  cam.orbit = function (center, radius, height, speed, a0, fov) {
    cam.cine(center, center, fov || 40, (t, s) => { const a = a0 + t * speed; s.pos.set(center.x + Math.sin(a) * radius, center.y + height, center.z + Math.cos(a) * radius); s.look.copy(center); });
    cam.shot.fn(0, cam.shot);
  };
  cam.endCine = function (blend) {
    if (cam.mode !== 'cine') return; cam.mode = 'follow';
    cam.fromPos.copy(G.camera.position); cam.fromQ.copy(G.camera.quaternion); cam.blend = cam.blendT = blend || 0.5; cam.sinceLook = 0;
  };
  cam.finisher = function (pl, e) {
    const mx = (pl.pos.x + e.pos.x) / 2, mz = (pl.pos.z + e.pos.z) / 2, y = pl.pos.y;
    let dx = e.pos.x - pl.pos.x, dz = e.pos.z - pl.pos.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    // pick the side with more room
    const a = W.ray(mx, y + 1.3, mz, -dz, 0.12, dx, 5.4), b = W.ray(mx, y + 1.3, mz, dz, 0.12, -dx, 5.4), s = a >= b ? 1 : -1, r = Math.max(2.4, Math.max(a, b) - 0.5);
    const p0 = v3(mx - dz * s * r + dx * 1.2, y + 1.0 + r * 0.12, mz + dx * s * r + dz * 1.2), p1 = v3(mx - dz * s * (r - 0.7) - dx * 0.6, y + 0.75, mz + dx * s * (r - 0.7) - dz * 0.6);
    const l0 = v3(mx, y + 1.25, mz), l1 = v3(mx, y + 1.7, mz);
    cam.move(p0, l0, p1, l1, 1.25, 46);
  };
})();
