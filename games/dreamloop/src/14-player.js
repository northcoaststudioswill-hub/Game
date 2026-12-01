
  /* ================================================================ PLAYER
     The dreamer in first person: the camera at the walker's eyes (with a step bob, and lower when small), a torch
     for the dark house, and touching. Things are found by direction, not by ray, so a raymarched wall, a cloud of
     particles and a painted sprite can all be touched the same way: whatever lies nearest the middle of the view,
     within reach, is outlined by the crosshair. Some things are touched by walking into them, some by looking. */
  DL.module('player', (dl) => {
    const C = dl.core, B = C.body, cam = C.camera;
    const PL = { enabled: false, target: null, speed: 0, still: 0, bob: 0, look: { sky: 0 }, hold: 0, wakeHeld: false };
    C.action('dlTouch', { keys: ['KeyE', 'Enter'], pad: 2, mouse: 0, mouseLocked: true, touch: { label: 'TOUCH', slot: 'extra' } });
    C.action('dlWake', { keys: ['Escape', 'Backspace'], pad: 9, held: true });
    // the torch: a spotlight held at the eyes (only lit in the dark house)
    const torch = new T.SpotLight(0xfff0d8, 30, 22, 0.42, 0.55, 1.6);
    torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.bias = -0.0015; torch.shadow.camera.near = 0.2;
    C.scene.add(torch, torch.target); torch.visible = false;
    const fwd = new T.Vector3(), tmp = new T.Vector3();
    C.phase('camera', (dt, t) => {
      const sp = Math.hypot(B.vel.x, B.vel.z); PL.speed = sp;
      PL.bob += dt * sp * 2.2 * (B.grounded ? 1 : 0);
      const eye = B.visY + B.eye * B.scale + Math.sin(PL.bob) * 0.03 * Math.min(1, sp / 3);
      cam.position.set(B.pos.x, eye, B.pos.z);
      cam.rotation.set(B.pitch, B.yaw, PL.roll || 0);
      cam.updateMatrixWorld();
      cam.getWorldDirection(fwd);
      torch.position.copy(cam.position).addScaledVector(fwd, 0.2).add(tmp.set(0.15, -0.15, 0).applyQuaternion(cam.quaternion));
      torch.target.position.copy(cam.position).addScaledVector(fwd, 6);
      torch.intensity = 30 * (0.96 + Math.sin(t * 13) * 0.02);
      // steps
      if (PL.enabled && B.grounded && sp > 0.8) { PL.stepT = (PL.stepT || 0) + dt * sp; if (PL.stepT > 1.6) { PL.stepT = 0; dl.audio.play('knock', { k: 0.06 + sp * 0.01 }); } }
    });
    const frustum = new T.Frustum(), pm = new T.Matrix4(), sphere = new T.Sphere();
    function sees(p, r) { pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(pm); sphere.center.copy(p); sphere.radius = r || 0.5; return frustum.intersectsSphere(sphere); }
    function gazeAt(p) { cam.getWorldDirection(fwd); tmp.subVectors(p, cam.position).normalize(); return fwd.dot(tmp); }
    function pick(w) {
      if (!w) return null;
      cam.getWorldDirection(fwd);
      let best = null, bs = 0;
      for (const t of w.touches) {
        if (!t.live) continue;
        const p = w.posOf(t); tmp.subVectors(p, cam.position); const d = tmp.length();
        if (d > (t.reach || 3.5) + t.r) continue;
        const ang = Math.acos(clamp(fwd.dot(tmp.normalize()), -1, 1)), allow = Math.atan2(t.r, Math.max(d, 0.3)) + 0.04;
        if (ang > allow) continue;
        const s = 1 - ang / allow; if (s > bs) { bs = s; best = { rec: t, dist: d }; }
      }
      return best;
    }
    const cross = $('dl-cross'), label = $('dl-label');
    function use(rec, how) {
      if (!rec || !rec.live) return;
      rec.used++;
      dl.psyche.observe('touch'); dl.psyche.touched(rec.key); dl.director.note('touch', rec);
      dl.audio.play('touch', { k: 0.6 });
      try { rec.use && rec.use(rec, how); } catch (err) { console.error(err); }
    }
    C.phase('update', (dt) => {
      if (!PL.enabled) { if (cross) cross.className = 'off'; return; }
      const w = dl.director.world, hit = pick(w);
      PL.target = hit;
      if (cross) cross.className = hit ? 'on' : '';
      const txt = hit ? hit.rec.verb : '';
      if (label.textContent !== txt) label.textContent = txt;
      if (C.one.consume('dlTouch') && hit && !hit.rec.gaze) use(hit.rec, 'press');
      if (w) for (const t of w.touches.slice()) {
        if (!t.live) continue;
        const p = w.posOf(t);
        if (t.gaze) {
          const looking = p.distanceTo(cam.position) < (t.reach || 3.5) + t.r && hit && hit.rec === t;
          t.gazeT = looking ? t.gazeT + dt : Math.max(0, t.gazeT - dt * 2);
          if (looking) label.textContent = t.verb + ' ' + '.'.repeat(1 + Math.floor(t.gazeT * 3) % 3);
          if (t.gazeT >= t.gaze) { t.gazeT = 0; use(t, 'gaze'); }
        }
        if (t.bump) { const near = Math.hypot(p.x - B.pos.x, p.z - B.pos.z) < (t.bumpR || 0.9) && Math.abs(p.y - (B.pos.y + 0.9)) < 2.2; if (near && !t.inside) { t.inside = true; use(t, 'bump'); } else if (!near) t.inside = false; }
      }
      // waking on purpose
      PL.hold = C.one.held('dlWake') || PL.wakeHeld ? PL.hold + dt : 0;
      dl.director.wakePull(PL.hold);
      if (PL.hold > 2.2) { PL.hold = 0; dl.director.wake('chose to wake'); }
      // behaviour for the subconscious
      if (PL.speed < 0.2) { PL.still += dt; if (PL.still > 12 && !PL.stillN) { PL.stillN = true; dl.psyche.observe('idle'); } } else { PL.still = 0; PL.stillN = false; }
      if (PL.speed > 4.2) { PL.runT = (PL.runT || 0) + dt; if (PL.runT > 5) { PL.runT = 0; dl.psyche.observe('run'); } }
      if (B.pitch > 0.9) { PL.look.sky += dt; if (PL.look.sky > 4) { PL.look.sky = 0; dl.psyche.observe('sky'); dl.director.note('sky'); } }
      if (B.pos.y < -14) dl.director.link({ kind: 'fall', motifs: ['fall'], key: 'void', label: 'fell out of the world' });
    });
    const moon = $('dl-moon');
    if (moon) { moon.addEventListener('pointerdown', (e) => { PL.wakeHeld = true; e.preventDefault(); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) moon.addEventListener(ev, () => { PL.wakeHeld = false; }); }
    return { PL, torch, sees, gazeAt, use, pick, get pos() { return B.pos; },
      enable: (on) => { PL.enabled = on; B.frozen = !on; document.body.classList.toggle('dl-awake', !on); if (!on && document.pointerLockElement) document.exitPointerLock(); },
      forward: () => cam.getWorldDirection(new T.Vector3()) };
  });
