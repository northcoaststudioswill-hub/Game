  /* ---------------------------------------------------------------- POSE MODE
     Freezes the scene. Pick any joint on any of the three skeletons and rotate it on X, Y and Z.
     Save keeps the pose (the skeleton's plays as emote 9, the ocelot's as its emote 7); Copy gives you the JSON. */
  const PM = { on: false, ti: 0, idx: 0, held: { x: 0, y: 0, z: 0 } };
  const PTARGETS = [
    { name: 'Skeleton', key: 'human', joints: jointList, dist: 3.2 },
    { name: 'Ocelot', key: 'ocelot', joints: mountJoints, dist: 8 },
    { name: 'Shiba', key: 'shiba', joints: dogJoints, dist: 1.8 },
    ...CRITTERS.filter((cr) => !cr.cfg.hero).map((cr) => ({ name: cr.label, key: cr.id, joints: cr.joints, dist: cr.id === 'spider' ? 4 : 3 }))
  ];
  const selMat = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55 });
  let selBall = null;
  function highlight(on) {
    if (selBall) { selBall.material = selBall.userData.mat; selBall.scale.setScalar(selBall.userData.r); selBall = null; }
    if (!on) return;
    const b = PTARGETS[PM.ti].joints[PM.idx].children[0];
    b.userData.mat = b.material; b.userData.r = b.scale.x;
    b.material = selMat; b.scale.setScalar(b.userData.r * 1.9);
    selBall = b;
  }
  function poseSelect(ti, idx) {
    PM.ti = (ti + PTARGETS.length) % PTARGETS.length;
    const n = PTARGETS[PM.ti].joints.length;
    PM.idx = ((idx % n) + n) % n;
    highlight(true);
    $('pChar').textContent = PTARGETS[PM.ti].name;
    $('pJoint').textContent = PTARGETS[PM.ti].joints[PM.idx].name;
  }
  function togglePose() {
    PM.on = !PM.on;
    $('posePanel').hidden = !PM.on;
    $('info').hidden = PM.on;
    $('touch').hidden = PM.on || device !== 'touch';
    $('bPose').classList.toggle('on', PM.on);
    $('prompt').hidden = true;
    if (PM.on) {
      if (document.exitPointerLock && document.pointerLockElement) document.exitPointerLock();
      poseSelect(PM.ti, PM.idx);
      cam.dist = PTARGETS[PM.ti].dist;
    } else {
      highlight(false);
      $('pJson').hidden = true;
      cam.dist = riding ? 10 : TUNE.camDist;
      uiKey = '';
    }
  }
  const ray2 = new T.Raycaster(), ndc = new T.Vector2();
  function pickJoint(x, y) {
    ndc.set(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    ray2.setFromCamera(ndc, camera);
    let best = null;
    PTARGETS.forEach((tg, ti) => tg.joints.forEach((j, idx) => {
      const hit = ray2.intersectObject(j.children[0], false)[0];
      if (hit && (!best || hit.distance < best.d)) best = { d: hit.distance, ti, idx };
    }));
    if (best) {
      if (best.ti !== PM.ti) cam.dist = PTARGETS[best.ti].dist;
      poseSelect(best.ti, best.idx);
    }
  }
  function poseFocus() { return v3.setFromMatrixPosition(PTARGETS[PM.ti].joints[PM.idx].matrixWorld); }
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function poseTick(dt) {
    const tg = PTARGETS[PM.ti], j = tg.joints[PM.idx];
    if (input.prevJoint || input.emote === 3) poseSelect(PM.ti, PM.idx - 1);
    if (input.nextJoint || input.emote === 1) poseSelect(PM.ti, PM.idx + 1);
    if (input.poseTarget || input.emote === 0) { poseSelect(PM.ti + 1, 0); cam.dist = PTARGETS[PM.ti].dist; }
    if (input.emote === 2) { poseSelect(PM.ti - 1, 0); cam.dist = PTARGETS[PM.ti].dist; }
    if (input.poseReset || input.jump) j.rotation.set(0, 0, 0);
    if (input.crouch) { togglePose(); return; }   // B on a controller
    const fine = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const rate = (fine ? 0.35 : 1.4) * dt;
    const k = (c) => keys.has(c) ? 1 : 0;
    const sel = PTARGETS[PM.ti].joints[PM.idx];
    sel.rotation.x = wrap(sel.rotation.x + rate * (input.my + PM.held.x));
    sel.rotation.y = wrap(sel.rotation.y + rate * (input.mx + PM.held.y));
    sel.rotation.z = wrap(sel.rotation.z + rate * (k('KeyE') - k('KeyQ') + (input.rb ? 1 : 0) - (input.lb ? 1 : 0) + PM.held.z));
    const deg = (v) => Math.round(v * 180 / Math.PI) + '°';
    $('pX').textContent = deg(sel.rotation.x); $('pY').textContent = deg(sel.rotation.y); $('pZ').textContent = deg(sel.rotation.z);
    updateMembrane();
  }
  function poseData(tg) {
    const data = {};
    for (const j of tg.joints) {
      const r = j.rotation;
      if (Math.abs(r.x) + Math.abs(r.y) + Math.abs(r.z) > 1e-4) data[j.name] = [r.x, r.y, r.z].map((v) => +v.toFixed(4));
    }
    return data;
  }
  function wirePosePanel() {
    $('pPrev').addEventListener('click', () => poseSelect(PM.ti, PM.idx - 1));
    $('pNext').addEventListener('click', () => poseSelect(PM.ti, PM.idx + 1));
    $('pChar').addEventListener('click', () => { poseSelect(PM.ti + 1, 0); cam.dist = PTARGETS[PM.ti].dist; });
    $('pExit').addEventListener('click', () => { if (PM.on) togglePose(); });
    $('pResetJ').addEventListener('click', () => PTARGETS[PM.ti].joints[PM.idx].rotation.set(0, 0, 0));
    $('pResetAll').addEventListener('click', () => { for (const j of PTARGETS[PM.ti].joints) j.rotation.set(0, 0, 0); });
    $('pMirror').addEventListener('click', () => {   // copy every left joint onto its right twin, mirrored
      const byName = {};
      for (const j of PTARGETS[PM.ti].joints) byName[j.name] = j;
      for (const j of PTARGETS[PM.ti].joints) {
        const twin = /L$/.test(j.name) && byName[j.name.slice(0, -1) + 'R'];
        if (twin) twin.rotation.set(j.rotation.x, -j.rotation.y, -j.rotation.z);
      }
      toast('Mirrored left to right');
    });
    $('pSave').addEventListener('click', () => {
      const tg = PTARGETS[PM.ti], data = poseData(tg);
      SAVED[tg.key] = data;
      try { localStorage.setItem('greybox-pose-' + tg.key, JSON.stringify(data)); } catch (err) { /* kept for this visit only */ }
      toast(tg.key === 'human' ? 'Saved: press 9 to strike it' : tg.key === 'ocelot' ? 'Saved: ocelot emote 7 strikes it' : 'Saved');
    });
    $('pCopy').addEventListener('click', () => {
      const tg = PTARGETS[PM.ti], json = JSON.stringify({ character: tg.key, rotations: poseData(tg) });
      const ta = $('pJson');
      ta.hidden = false; ta.value = json; ta.focus(); ta.select();
      try {
        navigator.clipboard.writeText(json).then(() => toast('Pose JSON copied'), () => toast('Select the text to copy it'));
      } catch (err) { toast('Select the text to copy it'); }
    });
    for (const b of document.querySelectorAll('#posePanel [data-axis]')) {
      const set = (v) => () => { PM.held[b.dataset.axis] = v; };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); set(Number(b.dataset.dir))(); });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, set(0));
    }
  }
  wirePosePanel();

