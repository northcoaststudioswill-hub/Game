'use strict';
// Starhaven (3D): the camera. Third person, always, adapted from Second Chance (North Coast Kit): it rides behind
// and a little above Wren, a thumb-drag turns it (eased, so it never jerks), it drifts back behind her when she
// runs, it climbs instead of closing in when something is behind it, it pulls back in a fight, and it holds a
// locked target in frame. It leaves her back only for the story's staged shots.
(function (S) {
  const v3 = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  let aimEl = null, lockEl = null; window.addEventListener('DOMContentLoaded', () => { aimEl = document.getElementById('aim'); });
  const cam = S.cam = { yaw: 0, pitch: 0.32, dist: 5.4, lift: 0, pivot: v3(), lock: null, mode: 'follow', shakeAmt: 0, qx: 0, qy: 0, sinceLook: 9, combatK: 0, aimK: 0, blend: 0, blendT: 0, fromPos: v3(), fromQ: new THREE.Quaternion() };
  const _q0 = new THREE.Vector3(), _d = v3(), _p = v3(), _l = v3(), _q = new THREE.Quaternion();
  let reticle;
  cam.init = function () {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = '#ffd27a'; g.lineWidth = 4;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14); g.lineTo(32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28); g.stroke(); }
    reticle = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, fog: false })); reticle.renderOrder = 40; reticle.visible = false; S.gfx.scene.add(reticle);
  };
  // every correction the camera makes to itself is eased in and out (a critically damped spring), never switched on
  const ease = (k, to, time, dt, max) => { const w = 2 / time, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), m = (max || 1e6) * time, c = S.clamp((cam[k] || 0) - to, -m, m), v = cam[k + 'V'] || 0, q = (v + w * c) * dt; cam[k + 'V'] = (v - w * q) * e; cam[k] = (cam[k] || 0) - c + (c + q) * e; return cam[k]; };
  cam.shake = a => { a *= S.settings.calm ? 0.25 : 1; cam.shakeAmt = Math.min(1.2, Math.max(cam.shakeAmt, a)); };   // calmer: much less shake
  cam.kick = (x, z, a) => { a *= S.settings.calm ? 0.3 : 1; cam.kx = S.clamp((cam.kx || 0) + x * a, -0.3, 0.3); cam.kz = S.clamp((cam.kz || 0) + z * a, -0.3, 0.3); };   // a blow knocks the camera along its line, and it springs back
  cam.snapBehind = function () { const p = S.actors.player; cam.yaw = p.yaw; cam.pitch = S.T.camPitch; cam.lift = 0; cam.pivot.set(p.pos.x, p.pos.y + 1.2, p.pos.z); cam.dist = S.T.camDist; cam.blend = 0; for (const k of ['lift', 'dist', 'push', 'recen', 'focX', 'focZ']) cam[k + 'V'] = 0; cam.push = cam.recen = cam.focX = cam.focZ = 0; };
  const ok = e => e && !e.dead && !e.gone && !e.fallen;
  // lock on: the first press takes what is in front of her; pressing again moves to the next one along, left to
  // right, and past the last lets go. A flick of the right stick (or a hard drag) while locked jumps that way.
  const angTo = e => { const p = S.actors.player; return S.angDiff(cam.yaw, Math.atan2(e.pos.x - p.pos.x, e.pos.z - p.pos.z)); };
  const lockable = () => { const p = S.actors.player; return S.actors.targets().filter(e => Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) < 30); };
  cam.toggleLock = function () {
    const L = lockable();
    if (cam.lock) { const o = L.filter(e => e !== cam.lock).sort((a, b) => angTo(a) - angTo(b)), a0 = angTo(cam.lock), nx = o.find(e => angTo(e) > a0); cam.lock = nx || null; S.audio.sfx(nx ? 'talk' : 'ui'); return; }
    const p = S.actors.player; let best = null, bs = 1e9; const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
    for (const e of L) { const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z, d = Math.hypot(dx, dz); const s = d - (dx * fx + dz * fz) / (d || 1) * 6; if (s < bs) { bs = s; best = e; } }
    cam.lock = best; S.audio.sfx(best ? 'ui' : 'talk');
  };
  cam.switchLock = function (dir) {
    if (!cam.lock) return; const a0 = angTo(cam.lock), o = lockable().filter(e => e !== cam.lock && Math.sign(angTo(e) - a0) === dir).sort((a, b) => Math.abs(angTo(a) - a0) - Math.abs(angTo(b) - a0));
    if (o[0]) { cam.lock = o[0]; S.audio.sfx('talk'); }
  };
  let flick = 0, flickCool = 0;
  function clearance(pitch, yaw, want) { const cp = Math.cos(pitch); _d.set(-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp); return S.world.ray(cam.pivot.x, cam.pivot.y, cam.pivot.z, _d.x, _d.y, _d.z, want + 0.4, true) - 0.4; }

  cam.update = function (dt) {
    if (cam.mode === 'flight') return;   // the flight sets its own camera
    const c = S.gfx.camera, p = S.actors.player, inp = S.input, T = S.T; S.dtCam = dt;
    if (S.input.take('lock')) cam.toggleLock();
    flickCool -= dt; flick = flick * Math.exp(-10 * dt) + inp.look.x;
    if (cam.lock && flickCool <= 0 && Math.abs(flick) > 0.14) { cam.switchLock(flick > 0 ? 1 : -1); flick = 0; flickCool = 0.45; }
    if (cam.shakeAmt > 0.001) cam.shakeAmt *= Math.exp(-7 * dt); else cam.shakeAmt = 0;
    { const nl = []; for (const q of S.world.colliders) if (Math.abs(q.x - p.pos.x) < 16 && Math.abs(q.z - p.pos.z) < 16) nl.push(q); S.world.nearList = nl; }   // the camera only asks about what is near
    if (cam.mode === 'cine') { const s = cam.shot; s.t += dt; if (s.fn) s.fn(s.t, s); c.position.copy(s.pos);
      if (!s.fn) { const k = 1 - Math.exp(-s.t * 0.12); c.position.lerp(s.look, k * 0.12); c.position.y += Math.sin(s.t * 0.6) * 0.015; }   // a held shot breathes: a slow push in, a faint drift
      { const r = S.world.resolve(c.position.x, c.position.z, 0.35, true); c.position.x = r[0]; c.position.z = r[1]; const gy = S.world.height(c.position.x, c.position.z) + 0.35; if (c.position.y < gy) c.position.y = gy; }   // a staged shot never sits inside anything
      c.lookAt(s.look); setFov(s.fov || 42); }
    else {
      const lx = inp.look.x, ly = inp.look.y;
      if (p.control && (lx || ly)) { cam.sinceLook = 0; cam.qx += lx; cam.qy += ly; } else cam.sinceLook += dt;
      const ek = 1 - Math.exp(-12 * dt); let ax = cam.qx * ek, ay = cam.qy * ek;   /* the view has a little weight: it eases after the stick or the mouse */ cam.qx -= ax; cam.qy -= ay;
      const aiming = p.state === 'bow' && p.control; cam.aimK = S.clamp(ease('aimK', aiming ? 1 : 0, aiming ? 0.24 : 0.32, dt), 0, 1);
      if (aiming && !cam.lock && cam.sinceLook > 0.25 && cam.pitch > 0.08) cam.pitch = S.damp(cam.pitch, 0.08, 5, dt);   // raising the bow levels the view, unless she is aiming low on purpose
      if (!cam.lock && aiming && S.settings.aimAssist && S.input.device !== 'keys') {   // aim assist: near a target the view slows and eases onto it
        let best = null, bd = 0.13; for (const e of S.actors.targets()) { const d = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z); if (d > 32 || d < 1) continue; const da = Math.abs(S.angDiff(cam.yaw, Math.atan2(e.pos.x - p.pos.x, e.pos.z - p.pos.z))); if (da < bd) { bd = da; best = e; } }
        cam.assist = best; if (best) { ax *= 0.55; ay *= 0.6; cam.yaw = S.dampAng(cam.yaw, Math.atan2(best.pos.x - p.pos.x, best.pos.z - p.pos.z), 2.2, dt); }
      } else cam.assist = null;
      if (!cam.lock) cam.yaw -= ax * (1 - cam.aimK * 0.35); cam.pitch = S.clamp(cam.pitch + ay * (1 - cam.aimK * 0.35), S.lerp(-0.1, -1.0, cam.aimK), 1.05);   // finer turning while she aims
      // a fight is one that is near: it begins at 16 m and is over at 24 (so it never flickers on the line)
      const fight = S.actors.wolves.some(w => w.aggro && !w.dead && !w.gone && Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z) < (cam.inFight ? 24 : 16)); cam.inFight = fight;
      cam.combatK = S.damp(cam.combatK, fight ? 1 : 0, 3, dt);
      if (cam.lock && !ok(cam.lock)) { const was = cam.lock; cam.lock = null; if (!was.isMark && !was.isStar) { let nd = 12; for (const e of S.actors.targets()) { if (!e.aggro) continue; const d = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z); if (d < nd) { nd = d; cam.lock = e; } } } }   // one down: on to the nearest still fighting
      let sep = 0;
      if (cam.lock) { const e = cam.lock, dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z; sep = Math.hypot(dx, dz); if (sep > 34) cam.lock = null; else if (sep > 0.6) cam.yaw = S.dampAng(cam.yaw, Math.atan2(dx, dz), 5.5, dt); }
      // coming round behind her as she runs: gently, more for a run across the view, not at all for a run at the camera (or
      // it would lead her in circles), and later with a mouse, whose hand is on the view already
      { let rate = 0; if (!cam.lock && !aiming && p.control && cam.sinceLook > (S.input.device === 'keys' ? 2.2 : 1.0) && p.speed > 1.5) { const diff = S.angDiff(cam.yaw, p.yaw), a = Math.abs(diff); rate = diff * 0.95 * (p.speed / T.run) * (1 - S.smooth(S.clamp((a - 1.1) / 0.9, 0, 1))); cam.pitch = S.damp(cam.pitch, T.camPitch, 0.8, dt); }
        cam.yaw += ease('recen', rate, 0.45, dt) * dt; }
      if (cam.lock && aiming) { const e = cam.lock, ty = e.pos.y + (e.aimY != null ? e.aimY : 0.5 * (e.size || 1)), c0 = S.gfx.camera.position; cam.pitch = S.damp(cam.pitch, S.clamp(-Math.atan2(ty - c0.y, Math.max(1, Math.hypot(e.pos.x - c0.x, e.pos.z - c0.z))), -1.0, 0.6), 7, dt); }   // locked on and drawn: up or down to it as well as round
      if (!(p.climb && p.air) || cam.footY == null) cam.footY = p.pos.y; const rise = p.climb && p.air ? Math.max(0, p.pos.y - cam.footY) : 0, ty = p.pos.y - Math.min(rise * 0.45, 0.9) + 1.2 - (p.state === 'roll' ? 0.18 : 0);   /* a small dip with her; and in a jump it rises only part of the way, so the ground she is jumping for stays in the picture */
      const rl = p.state === 'roll', la = p.climb || rl ? 0 : 0.2, fk = rl ? 4.5 : 7; cam.pivot.x = S.damp(cam.pivot.x, p.pos.x + (p.vx || 0) * la, fk, dt); cam.pivot.z = S.damp(cam.pivot.z, p.pos.z + (p.vz || 0) * la, fk, dt);   /* in a dodge it lets her go a little, then catches up */   /* a springier follow that looks a little ahead of her */ cam.pivot.y = Math.abs(cam.pivot.y - ty) > 6 ? ty : S.damp(cam.pivot.y, ty, 7, dt);
      let want = S.lerp(T.camDist, T.camDistCombat, cam.combatK) + Math.min(2.6, sep * 0.18); if (S.gfx.portrait) want *= 1.2;
      want = S.lerp(want, (S.gfx.portrait ? 3.0 : 2.3) - (p.state === 'bow' ? 0.25 * S.smooth(S.clamp(p.draw, 0, 1)) : 0), cam.aimK);   /* in a touch closer as the string comes back */
      cam.airK = S.damp(cam.airK || 0, p.climb && p.air ? 1 : 0, p.air ? 3 : 2, dt); want += cam.airK * 1.4;   // in the Climb, the camera draws back while she's in the air   // drawing the bow brings the camera in over her right shoulder
      cam.revealK = Math.max(0, (cam.revealK || 0) - dt * 0.35); ease('rv', S.smooth(Math.min(1, cam.revealK * 1.6)), 0.8, dt); want += cam.rv * 5;   /* a new place: the camera pulls back for a wider look */
      if (S.world.inHouse && S.world.inHouse(p.pos.x)) want = Math.min(want, 2.6);   // indoors, the camera stays inside the room
      let lift = 0, best = -1;
      const indoor = S.world.inHouse(p.pos.x) || S.world.inLib(p.pos.x);   // under a ceiling, rising over a wall only looks down on her head
      for (let i = 0; i < (indoor ? 2 : 5); i++) { const cl = clearance(Math.min(1.25, cam.pitch + i * 0.24), cam.yaw, want); if (cl >= Math.min(want, 3.3)) { lift = i * 0.24; best = cl; break; } if (cl > best + 0.25) { best = cl; lift = i * 0.24; } }
      // backed against a wall: rather than tip up over her head, swing round along the wall toward open space (unless she is steering the camera)
      if (best < 2.2 && cam.sinceLook > 0.8 && !cam.lock) { let by = 0, bc = best; for (const dy of [0.5, -0.5, 1.0, -1.0, 1.5, -1.5]) { const cl = clearance(cam.pitch, cam.yaw + dy, want); if (cl > bc + 0.6) { bc = cl; by = dy; } }
        ease('push', by ? Math.sign(by) * 1.1 : 0, 0.35, dt); if (by) lift *= 0.5; } else ease('push', 0, 0.25, dt);
      cam.yaw += (cam.push || 0) * dt;
      if (Math.abs(lift - (cam.liftT || 0)) > 0.05) { cam.liftW = (cam.liftW || 0) + dt; if (cam.liftW > (lift > (cam.liftT || 0) ? 0.12 : 0.6)) { cam.liftT = lift; cam.liftW = 0; } } else cam.liftW = 0;   // it makes up its mind: up when it has to, down only once the way has stayed clear
      ease('lift', cam.liftT || 0, (cam.liftT || 0) > cam.lift ? 0.36 : 0.9, dt, 1.4);
      const pitch = Math.min(1.3, S.lerp(cam.pitch + (cam.airK || 0) * 0.1, S.clamp(cam.pitch * 0.6, -0.14, 0.7), cam.aimK) + cam.lift * (1 - cam.aimK * 0.7) + (cam.rv || 0) * 0.16), cp = Math.cos(pitch);   /* aiming, the camera stays at her shoulder and only the view tilts */
      _d.set(-Math.sin(cam.yaw) * cp, Math.sin(pitch), -Math.cos(cam.yaw) * cp);
      // how far back it can sit: the line behind her, and a fan of feelers to each side. The nearer a corner is to swinging in
      // behind her the more it counts, so the camera has already come in by the time it gets there; a jump is the last resort
      const dx0 = _d.x, dy0 = _d.y, dz0 = _d.z, hit = S.clamp(clearance(pitch, cam.yaw, want), 0.7, want); let d = hit;
      for (const a of [0.12, 0.26, 0.42, 0.6]) for (const sd of [-1, 1]) { const cl = S.clamp(clearance(pitch, cam.yaw + a * sd, want), 0.7, want); if (cl < want) d = Math.min(d, S.lerp(cl, want, S.smooth(a / 0.68))); }
      { const v = Math.hypot(p.vx || 0, p.vz || 0); if (v > 1) { const x0 = cam.pivot.x, z0 = cam.pivot.z; for (const t of [0.15, 0.32]) { cam.pivot.x = x0 + p.vx * t; cam.pivot.z = z0 + p.vz * t; if (S.world.blocked && S.world.blocked(cam.pivot.x, cam.pivot.z)) break; const cl = S.clamp(clearance(pitch, cam.yaw, want), 0.7, want); d = Math.min(d, S.lerp(cl, want, t * 1.6)); } cam.pivot.x = x0; cam.pivot.z = z0; } }   // and where she will be a moment from now
      _d.set(dx0, dy0, dz0); ease('dist', d, d < cam.dist ? 0.2 : 0.7, dt); if (cam.dist > hit + 0.35) { cam.dist = Math.max(hit + 0.35, cam.dist - 14 * dt); cam.distV = Math.min(0, cam.distV); } if (cam.dist < 0.7) { cam.dist = 0.7; cam.distV = 0; }
      _p.copy(cam.pivot).addScaledVector(_d, cam.dist);
      { const g0 = S.world.height(_p.x, _p.z), need = Math.max(0, g0 + 0.5 - _p.y); cam.gl = S.damp(cam.gl || 0, Math.min(need, 6), need > (cam.gl || 0) ? 14 : 4, dt); _p.y = Math.max(_p.y + cam.gl, g0 + 0.12); }   // over a rise in the ground, eased, not bumped
      { const vp = pitch - 0.125, L = Math.max(3, cam.dist), cv = Math.cos(vp) * L; _l.set(_p.x + Math.sin(cam.yaw) * cv, _p.y - Math.sin(vp) * L, _p.z + Math.cos(cam.yaw) * cv); }   // it looks along its own line, so coming in close never tips the view
      // in a tight place, close in: over her shoulder, on whichever side there is room, instead of into the back of her head
      { const near = cam.lock || cam.aimK > 0.2 ? 0 : S.smooth(S.clamp((2.35 - cam.dist) / 1.1, 0, 1)) * (1 - S.smooth(S.clamp((pitch - 0.55) / 0.4, 0, 1))), fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
        if (near > 0.02 && !(cam.sideT > 0)) { cam.sideT = 0.5; const free = (s, b) => S.world.ray(cam.pivot.x, cam.pivot.y, cam.pivot.z, (-fz * s + fx * b) / Math.hypot(1, b), 0, (fx * s + fz * b) / Math.hypot(1, b), 1.3, true); let r = 0, l = 0; for (const b of [0, 0.75, 1.6]) { r = free(1, b); l = free(-1, b); cam.bend = b; if (Math.max(r, l) >= 0.8) break; }   // (along a round wall: out and a little forward)
          const was = cam.side || 1; cam.side = (was > 0 ? r : l) > 0.75 ? was : r >= l ? 1 : -1; cam.room = S.clamp((Math.max(r, l) - 0.25) / 0.6, 0, 1); } cam.sideT = (cam.sideT || 0) - dt;
        // only as far out as nothing comes between them: where there is no room, it stays where it was
        const sd = cam.side || 1, at = k => { const o = sd * k * 0.72, f = k * (cam.bend || 0) * 0.35; return _q0.set(_p.x - fz * o + fx * f, _p.y + k * 0.25, _p.z + fx * o + fz * f); }, open = k => { at(k).sub(cam.pivot); const L = _q0.length(); return S.world.ray(cam.pivot.x, cam.pivot.y, cam.pivot.z, _q0.x / L, _q0.y / L, _q0.z / L, L + 0.1, true) >= Math.min(L, hit + 0.4); };
        let to = near * (cam.room || 0); if (to > 0.02) { while (to > 0.05 && !open(to)) to -= 0.2; } const k = ease('sh', Math.max(0, to), 0.4, dt); if (k > 0.004) { const x0 = _p.x, z0 = _p.z; _p.copy(at(k)); _l.x += (_p.x - x0) * 0.9; _l.z += (_p.z - z0) * 0.9; _l.y += k * 0.15; } }
      if (cam.aimK > 0.001) { const k = cam.aimK, rx = -Math.cos(cam.yaw), rz = Math.sin(cam.yaw), fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), sh = S.gfx.portrait ? 0.4 : 0.62;
        _p.x += rx * sh * k; _p.z += rz * sh * k; _p.y += 0.22 * k; const cq = Math.cos(cam.pitch) * 10; _l.x = S.lerp(_l.x, _p.x + fx * cq, k); _l.z = S.lerp(_l.z, _p.z + fz * cq, k); _l.y = S.lerp(_l.y, _p.y - Math.sin(cam.pitch) * 10, k); }   // the view goes exactly where she aims, up into a tree or down off a roof
      { let sx = 0, sz = 0, sw = 0; if (!cam.lock && fight && !aiming) for (const w of S.actors.wolves) { if (w.dead || w.gone || !w.aggro) continue; const wx = w.pos.x - p.pos.x, wz = w.pos.z - p.pos.z, dd = Math.hypot(wx, wz); if (dd > 14) continue; const k = (1 - dd / 14) / (1 + dd * 0.3); sx += wx * k; sz += wz * k; sw += k; }
        ease('focX', sw ? S.clamp(sx / sw * 0.16, -0.8, 0.8) : 0, 0.9, dt); ease('focZ', sw ? S.clamp(sz / sw * 0.16, -0.8, 0.8) : 0, 0.9, dt); _l.x += cam.focX * (1 - cam.aimK); _l.z += cam.focZ * (1 - cam.aimK); }   // in a fight it leans a little toward the middle of them, the near ones most, and never jumps from one to the next
      { const k = ease('lockK', cam.lock && !aiming ? 1 : 0, 0.5, dt) * 0.85 * Math.min(1, cam.dist / 4); if (k > 0.001) { const rx = -Math.cos(cam.yaw) * k, rz = Math.sin(cam.yaw) * k; _p.x += rx; _p.z += rz; _l.x += rx * 0.75; _l.z += rz * 0.75; } }   // locked on, it stands off to one side, so she is never in front of what she is fighting
      if (cam.lock) { const e = cam.lock, k = Math.min(0.32, 3 / (sep || 1)) * (1 - cam.aimK); _l.x += (e.pos.x - p.pos.x) * k; _l.z += (e.pos.z - p.pos.z) * k; _l.y += (e.pos.y - p.pos.y) * k * 0.5; }
      if (cam.blend > 0) { cam.blend -= dt; const k = S.smooth(S.clamp(1 - cam.blend / cam.blendT, 0, 1)); c.position.copy(_p); c.lookAt(_l); _q.copy(c.quaternion); c.position.lerpVectors(cam.fromPos, _p, k); c.quaternion.slerpQuaternions(cam.fromQ, _q, k); }
      else { c.position.copy(_p); c.lookAt(_l); }
      cam.punch = S.damp(cam.punch || 0, 0, 10, dt);
      setFov((cam.airK || 0) * 7 + (p.dashT > 0 ? 9 : 0) - cam.punch * 5 + S.lerp((S.gfx.portrait ? 72 : T.camFov) + cam.combatK * 3 + Math.max(0, 3.2 - cam.dist) * 8, (S.gfx.portrait ? 60 : 46) - (p.state === 'bow' && p.draw >= 1 ? 5 : 0), cam.aimK));
    }
    if (cam.shakeAmt) { const t = (S.now || 0), a = cam.shakeAmt * 0.11; c.position.x += (Math.sin(t * 53) + Math.sin(t * 37 + 1)) * 0.5 * a; c.position.y += (Math.sin(t * 61 + 2) + Math.sin(t * 43)) * 0.5 * a; }   // a shudder, the same at any frame rate: never a scramble of random jumps
    if (cam.kx || cam.kz) { c.position.x += cam.kx; c.position.z += cam.kz; const f = Math.exp(-16 * dt); cam.kx *= f; cam.kz *= f; if (Math.abs(cam.kx) + Math.abs(cam.kz) < 1e-4) cam.kx = cam.kz = 0; }
    { const on = cam.mode === 'follow' && cam.aimK > 0.5 && !cam.lock, b = document.body.classList; if (on !== b.contains('aiming')) b.toggle('aiming', on); const full = on && p.draw >= 1; if (full !== b.contains('fulldraw')) b.toggle('fulldraw', full); if (on) (aimEl = aimEl || document.getElementById('aim')).style.setProperty('--draw', (p.draw || 0).toFixed(2));
      const tru = full && (p.fullT || 0) <= S.T.trueShot; if (tru !== b.contains('trueshot')) b.toggle('trueshot', tru);   // the moment for a true shot
      const tgt = on && !!S.actors.aimRay(45).e; if (tgt !== b.contains('ontarget')) b.toggle('ontarget', tgt); }   // the reticle warms when it sits on something an arrow can hit
    { const li = lockEl || (lockEl = document.getElementById('lockinfo')), e = cam.mode === 'follow' ? cam.lock : null;   // what she is locked on to: its name and how much fight is left
      if (li) { if (e && !e.boss) { const nm = e.name || ({ wisp: 'Wisp', brute: 'Brute' })[e.kind] || (e.isStar ? 'The low star' : e.isMark ? 'The knot' : 'Wolf'); if (li.dataset.n !== nm) { li.querySelector('b').textContent = nm; li.dataset.n = nm; }
          li.querySelector('i').style.width = (e.maxHp ? Math.max(0, e.hp / e.maxHp) * 100 : 100) + '%'; li.classList.add('on'); li.classList.toggle('hot', !!e.warned || e.state === 'crouch' || e.state === 'raise' || e.state === 'charge'); } else li.classList.remove('on'); } }
    if (cam.lock && cam.mode === 'follow') { const e = cam.lock; reticle.visible = true; reticle.material.color.set(e.warned || e.state === 'crouch' || e.state === 'raise' ? '#ff5a6a' : '#ffffff'); reticle.position.set(e.pos.x, e.pos.y + (e.isStar || e.isMark ? 0 : 1.1 * (e.size || 1)), e.pos.z); const s = 0.8 + Math.sin(performance.now() * 0.008) * 0.06; reticle.scale.set(s, s, 1); reticle.material.rotation += dt * 1.2; }
    else reticle.visible = false;
    // how near the picture begins: as far off as nothing close needs, for the depth of everything beyond it (at 0.1 m a phone cannot tell
    // a window from its wall across the bay, and the two flicker)
    { const n = cam.mode === 'cine' ? 0.2 : cam.mode === 'follow' && !(cam.blend > 0) ? S.clamp(cam.dist * 0.11, 0.1, 0.45) * (cam.aimK > 0.05 ? 0.5 : 1) : 0.15; if (Math.abs(c.near - n) > 0.02) { c.near = n; c.updateProjectionMatrix(); } }
    // the key light and its shadows follow her round the world
    const G = S.gfx, ko = G.keyOff || [-30, 40, 20]; { const g = 48 / (G.key.shadow.mapSize.x || 1024) * 4, sx = Math.round(p.pos.x / g) * g, sz = Math.round(p.pos.z / g) * g, sy = Math.round(p.pos.y / g) * g; G.key.position.set(sx + ko[0], sy + ko[1], sz + ko[2]); G.key.target.position.set(sx, sy, sz); }   /* in whole steps, so shadow edges hold still while she walks */
    G.sky.position.copy(c.position); if (cam.mode === 'follow') { c.updateMatrixWorld(); G.fadeP.value.set(p.pos.x, p.pos.y + 1.1, p.pos.z).applyMatrix4(c.matrixWorldInverse); } else G.fadeP.value.set(0, 0, 0);
  };
  function setFov(f) { const c = S.gfx.camera; if (Math.abs(c.fov - f) > 0.02) { c.fov = S.damp(c.fov, f, 9, 1 / 60 * Math.min(3, (S.dtCam || 1 / 60) * 60)); c.updateProjectionMatrix(); } }

  // ---- staged shots, for the story's big moments only
  cam.cine = function (pos, look, fov, fn) { cam.mode = 'cine'; cam.shot = { pos: pos.clone(), look: look.clone(), fov: fov || 42, t: 0, fn: fn || null }; S.gfx.camera.fov = cam.shot.fov; S.gfx.camera.updateProjectionMatrix(); };
  cam.move = function (p0, l0, p1, l1, dur, fov) { cam.cine(p0, l0, fov, (t, s) => { const k = S.smooth(S.clamp(t / dur, 0, 1)); s.pos.lerpVectors(p0, p1, k); s.look.lerpVectors(l0, l1, k); }); };
  cam.orbit = function (center, radius, height, speed, a0, fov) { cam.cine(center, center, fov || 40, (t, s) => { const a = a0 + t * speed; s.pos.set(center.x + Math.sin(a) * radius, center.y + height, center.z + Math.cos(a) * radius); s.look.copy(center); }); cam.shot.fn(0, cam.shot); };
  cam.endCine = function (blend) { cam.revealK = 0; { const p = S.actors.player; if (p && cam.pivot.distanceTo(p.pos) > 8) cam.pivot.set(p.pos.x, p.pos.y + 1.2, p.pos.z); }   /* the follow point comes with her when the story has moved her */   /* a staged entrance stands in for the reveal of a new place */ if (cam.mode !== 'cine') return; cam.mode = 'follow'; cam.fromPos.copy(S.gfx.camera.position); cam.fromQ.copy(S.gfx.camera.quaternion); cam.blend = cam.blendT = blend || 0.6; cam.sinceLook = 0; };
})(window.SH);
