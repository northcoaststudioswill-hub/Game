
  /* ================================================================ PLAYER
     The dreamer's body, in first person, on top of the engine's hero: her movement, collisions, steps, landings and
     footstep sounds stay the engine's; the camera sits at her eyes and her skeleton is never drawn.

     - Look: the engine's look input (mouse, touch drag, right stick) turns the camera; the pitch is the dream's own.
     - Touch: what is in the middle of the view and within reach is outlined by the crosshair. E, a click, X on a
       controller or the TOUCH button uses it. Some things are touched by walking into them; some by looking at them.
     - Watching: ds.player.sees(pos, r) tells the anomalies and beings whether something is in view.
     - Behaviour goes to the psyche: running, standing still, looking at the sky. */
  DS.module('player', (ds) => {
    const hero = gb.hero.hero, cam = gb.camera.cam, camera = gb.render.camera;
    const input = gb.input, one = input.one;
    const PL = { pitch: 0, eye: 1.56, scale: 1, scaleTarget: 1, bob: 0, target: null, enabled: false, idle: 0, look: { sky: 0 }, still: 0, hold: 0, speed: 0 };
    const pos = hero.state.pos;
    const motionS = gb.settings.motion && gb.settings.motion.values;
    if (motionS) { motionS.jog = 2.7; motionS.sprint = 4.6; motionS.sprintMax = 5.2; motionS.walk = 1.3; motionS.tripChance = 0; }
    const GRAV = motionS ? motionS.gravity : 18;

    // Controls: touch (E, click, X), and waking on purpose (hold Escape / Menu / the moon button).
    input.action('dsTouch', { keys: ['KeyE', 'Enter'], pad: 2, mouse: 0, mouseLocked: true, touch: { label: 'TOUCH', slot: 'extra' }, hint: 'touch', players: 'one', priority: 5 });
    input.action('dsWake', { keys: ['Escape', 'Backspace'], pad: 9, held: true, players: 'one', hint: 'hold to wake' });
    for (const n of ['kick', 'flop', 'reset', 'emote', 'emoteNext', 'walk', 'controls']) input.action(n, { when: () => false });

    // Falls in a dream never hurt: landings are soaked up (arriving from the sky, stepping off stairs into it).
    if (gb.motion.hook) gb.motion.hook('landSoft', (c) => c === hero ? 5 : 0);
    // Hide the hero's body (first person) every frame: other code may show it again.
    const hideBody = () => { hero.rig.visible = false; };

    // ---- look (pitch is ours; yaw stays the engine's so movement follows the view)
    gb.phase('think', (dt) => {
      if (!PL.enabled) { one.dPitch = 0; return; }
      PL.pitch = clamp(PL.pitch - one.dPitch * 1.0 - one.lookY * gb.input.look.padLook * 0.7 * dt, -1.35, 1.35);
      one.dPitch = 0;
    });
    gb.phase('camera', (dt, t) => {
      hideBody();
      if (!PL.enabled) return;
      const P = hero.state;
      PL.scale = damp(PL.scale, PL.scaleTarget, 1.2, dt);
      const crouch = hero.anim ? hero.anim.crouch || 0 : 0;
      const sp = Math.hypot(P.vel.x, P.vel.z);
      PL.speed = sp;
      PL.bob += dt * sp * 2.1;
      const bob = Math.sin(PL.bob) * 0.035 * Math.min(1, sp / 3);
      const eyeY = P.visY + lerp(PL.eye, 1.08, crouch) * PL.scale + bob;
      camera.position.set(P.pos.x, eyeY, P.pos.z);
      const yaw = cam.yaw + Math.PI;   // the direction she faces
      const fx = Math.sin(yaw) * Math.cos(PL.pitch), fy = Math.sin(PL.pitch), fz = Math.cos(yaw) * Math.cos(PL.pitch);
      camera.up.set(0, 1, 0);
      camera.lookAt(camera.position.x + fx, camera.position.y + fy, camera.position.z + fz);
      if (PL.roll) camera.rotateZ(PL.roll);
      if (PL.shake > 0.002) { camera.position.x += (Math.random() - 0.5) * PL.shake; camera.position.y += (Math.random() - 0.5) * PL.shake; PL.shake *= Math.exp(-4 * dt); }
      camera.updateMatrixWorld();
      // the sky's eye watches her
      ds.look.skyU.eyeLook.value.set(-fx, -fy, -fz);
    });

    // ---- what she is looking at and can touch
    const ray = new T.Raycaster(), center = new T.Vector2(0, 0), fwd = new T.Vector3(), tmp = new T.Vector3(), frustum = new T.Frustum(), pm = new T.Matrix4(), sphere = new T.Sphere();
    function sees(p, r) {   // in view (frustum) and not too far
      pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
      sphere.center.copy(p); sphere.radius = r || 0.5;
      return frustum.intersectsSphere(sphere);
    }
    // How directly she looks at p: 1 = dead centre.
    function gazeAt(p) { camera.getWorldDirection(fwd); tmp.subVectors(p, camera.position).normalize(); return fwd.dot(tmp); }
    function pick(w) {
      if (!w) return null;
      ray.setFromCamera(center, camera); ray.far = 6;
      const meshes = [];
      for (const rec of w.touches) if (rec.live && rec.mesh && !rec.hidden) meshes.push(rec.mesh);
      const blockers = w.statics || [];
      const hits = ray.intersectObjects(meshes.concat(blockers), true);
      for (const h of hits) {
        let o = h.object; while (o && !o.userData.touch && o.parent) o = o.parent;
        if (!o || !o.userData.touch) return null;   // something solid in the way
        const rec = o.userData.touch;
        if (h.distance <= rec.reach) return { rec, dist: h.distance, point: h.point };
        return null;
      }
      return null;
    }
    const cross = $('ds-cross'), label = $('ds-label');
    function use(rec, how) {
      if (!rec || !rec.live || rec.busy) return;
      if (rec.once && rec.used) return;
      rec.used++;
      ds.psyche.observe('touch');
      ds.psyche.touched(rec.key);
      ds.director.note('touch', rec);
      ds.audio.play('touch', { at: rec.mesh.getWorldPosition(new T.Vector3()), k: 0.6 });
      try { rec.use && rec.use(rec, how); } catch (err) { console.error(err); }
    }
    gb.phase('react', (dt) => {
      if (!PL.enabled) { if (cross) cross.className = 'off'; return; }
      const w = ds.director.world;
      const hit = pick(w);
      PL.target = hit;
      if (cross) cross.className = hit ? 'on' : '';
      if (label) { const txt = hit && !hit.rec.gaze ? hit.rec.verb : ''; if (label.textContent !== txt) label.textContent = txt; }
      if (one.consume('dsTouch') && hit && !hit.rec.gaze) use(hit.rec, 'press');
      // gaze: some things are touched by looking at them long enough
      if (w) for (const rec of w.touches) {
        if (!rec.gaze || !rec.live) continue;
        const p = rec.mesh.getWorldPosition(tmp);
        const d = p.distanceTo(camera.position);
        const looking = d < (rec.reach || 3) && gazeAt(p) > 0.985;
        rec.gazeT = looking ? rec.gazeT + dt : Math.max(0, rec.gazeT - dt * 2);
        if (rec.gazeT >= rec.gaze) { rec.gazeT = 0; use(rec, 'gaze'); }
        if (looking && rec === (hit && hit.rec) && label) label.textContent = rec.verb + ' ' + '.'.repeat(1 + Math.floor(rec.gazeT * 3) % 3);
      }
      // bump: walking into things
      if (w) for (const rec of w.touches) {
        if (!rec.bump || !rec.live) continue;
        const p = rec.mesh.getWorldPosition(tmp);
        const near = Math.hypot(p.x - pos.x, p.z - pos.z) < (rec.bumpR || rec.reach || 0.9) && Math.abs(p.y - (pos.y + 0.9)) < (rec.bumpH || 2.2);
        if (near && !rec.inside) { rec.inside = true; use(rec, 'bump'); } else if (!near) rec.inside = false;
      }
      // waking on purpose: hold for two seconds
      const waking = one.held('dsWake') || PL.wakeHeld;
      PL.hold = waking ? PL.hold + dt : 0;
      ds.director.wakePull(PL.hold);
      if (PL.hold > 2.2) { PL.hold = 0; ds.director.wake('chose to wake'); }
      // behaviour for the subconscious
      const P = hero.state;
      if (PL.speed < 0.2) { PL.still += dt; if (PL.still > 12) { PL.still = 0; ds.psyche.observe('idle'); } } else PL.still = 0;
      if (PL.speed > 4.2) { PL.runT = (PL.runT || 0) + dt; if (PL.runT > 5) { PL.runT = 0; ds.psyche.observe('run'); } }
      if (PL.pitch > 0.9) { PL.look.sky += dt; if (PL.look.sky > 4) { PL.look.sky = 0; ds.psyche.observe('sky'); ds.director.note('sky'); } }
      // falling far out of the world wakes you somewhere else
      if (P.pos.y < -12) ds.director.link({ kind: 'fall', motifs: ['fall'], key: 'void', label: 'fell out of the world' });
    });

    function place(x, y, z, yaw) {
      gb.motion.teleport(hero, x, y, z);
      hero.state.yaw = yaw || 0;
      cam.yaw = (yaw || 0) + Math.PI;
      PL.pitch = y > 4 ? -0.6 : 0;
    }
    function setGravity(k) { if (motionS) motionS.gravity = GRAV * k; }
    // The touch button only shows while in a dream on a touch screen; a moon button wakes (hold).
    const moon = $('ds-moon');
    if (moon) {
      moon.addEventListener('pointerdown', (e) => { PL.wakeHeld = true; e.preventDefault(); });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) moon.addEventListener(ev, () => { PL.wakeHeld = false; });
    }
    return { PL, pos, hero, sees, gazeAt, place, use, setGravity, GRAV,
      enable: (on) => { PL.enabled = on; hero.off = false; document.body.classList.toggle('ds-awake', !on); },
      forward: () => camera.getWorldDirection(new T.Vector3()) };
  });
