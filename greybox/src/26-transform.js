  // The transformation: the skeleton reshapes in place. Every joint of the old skeleton slides to a matching joint of
  // the new one, with the bones staying connected and stretching as it goes. Heads go to heads, arms to front legs or
  // wings, legs to legs, spines and tails to spines and tails, left to left and right to right. Joints with nowhere to
  // go are absorbed into the nearest; new joints grow out of the nearest old one.
  const REGION_FALLBACK = { wing: ['arm', 'body'], arm: ['body'], leg: ['body'], tail: ['body'], head: ['body'], body: ['head'] };
  function regionOf(n) {
    if (/head|skull|neck|jaw|ear|beak|chelicera|fang|palp|tongue|snout|whisker|nose/i.test(n)) return 'head';
    if (/tail/i.test(n)) return 'tail';
    if (/wing|primary|secondary|alula/i.test(n)) return 'wing';
    if (/^leg[12]|clavicle|shoulder|elbow|forearm|wrist|hand|index|middle|ring|pinky|thumb|scapula|front|dewclaw/i.test(n)) return 'arm';
    if (/^leg[34]|pelvisSide|hip|knee|ankle|foot|toe|hock|hind|hallux/i.test(n)) return 'leg';
    return 'body';
  }
  const SIDE_COL = { '0': new T.Color(0xffb020), '1': new T.Color(0x3d95ff), '-1': new T.Color(0xff5a52) };
  const humanDef = {};
  for (const d of defs) humanDef[d.name] = d;
  function rigSnapshot(form) {   // world positions, sides and sizes of every joint of a form, as posed right now
    const joints = form === 'human' ? jointList : FORMS[form].joints;
    const info = form === 'human' ? humanDef : Object.fromEntries(FORMS[form].c.defs.map((d) => [d.name, d]));
    return joints.map((j) => {
      const d = info[j.name];
      return { name: j.name, parent: d.parent, side: d.side, r: d.r, region: regionOf(j.name), pos: new T.Vector3().setFromMatrixPosition(j.matrixWorld) };
    });
  }
  function normalise(list, yaw, origin) {   // positions in the hero's own frame, scaled to a 0..1 box
    const c = Math.cos(-yaw), sn = Math.sin(-yaw), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const q of list) {
      const x = q.pos.x - origin.x, z = q.pos.z - origin.z;
      q.n = [x * c + z * sn, q.pos.y - origin.y, -x * sn + z * c];
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q.n[k]); hi[k] = Math.max(hi[k], q.n[k]); }
    }
    for (const q of list) q.n = q.n.map((v, k) => (v - lo[k]) / Math.max(1e-3, hi[k] - lo[k]));
    return Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  }
  function bestMatch(q, pool) {
    let cands = pool.filter((o) => o.region === q.region);
    for (const fb of REGION_FALLBACK[q.region]) { if (cands.length) break; cands = pool.filter((o) => o.region === fb); }
    if (!cands.length) cands = pool;
    const same = cands.filter((o) => o.side === q.side || o.side === 0 || q.side === 0);
    if (same.length) cands = same;
    let best = cands[0], bd = Infinity;
    for (const o of cands) {
      const d = (o.n[0] - q.n[0]) ** 2 + (o.n[1] - q.n[1]) ** 2 + (o.n[2] - q.n[2]) ** 2;
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  }
  const MORPH = { on: false };
  const morphGeo = new T.SphereGeometry(1, 10, 8);
  function heroState() {
    if (P.form === 'human') return { pos: P.pos.clone(), vel: P.vel.clone(), yaw: P.yaw, swim: P.swim, air: !P.grounded };
    const cr = P.formCr;
    return { pos: cr.pos.clone(), vel: cr.vel.clone(), yaw: cr.yaw, swim: cr.state === 'swim', air: cr.state === 'fly' || (!cr.grounded && cr.state !== 'wall') };
  }
  function placeForm(form, st, t) {   // put the new body where the hero is, in a matching state, and pose it once
    if (form === 'human') {
      P.pos.copy(st.pos); P.vel.copy(st.vel); P.yaw = st.yaw; P.visY = st.pos.y;
      P.swim = st.swim; P.grounded = !st.air && !st.swim; P.act = null; P.climb = P.mantle = P.vault = P.zip = null;
      if (P.swim) { P.pos.y = WATER_Y - SWIM_FLOAT; P.visY = P.pos.y; }
      rig.visible = true;
      for (let i = 0; i < 3; i++) pose(0.1, t);
      return;
    }
    const cr = FORMS[form];
    cr.pos.copy(st.pos); cr.vel.copy(st.vel); cr.yaw = st.yaw; cr.visY = st.pos.y; cr.act = null; cr.wall = null; cr.idleT = 0;
    cr.state = st.swim ? 'swim' : st.air && cr.cfg.flier ? 'fly' : 'land';
    cr.grounded = !st.air && !st.swim;
    if (cr.state === 'swim') { cr.pos.y = WATER_Y - cr.cfg.floatDepth; cr.visY = cr.pos.y; }
    cr.off = false; cr.root.visible = true;
    for (let i = 0; i < 3; i++) cr.cfg.pose(cr, 0.1, t);
  }
  function hideForm(form) {
    if (form === 'human') { rig.visible = false; return; }
    const cr = FORMS[form];
    cr.root.visible = false;
    if (cr.membrane) cr.membrane.visible = false;
  }
  function transformTo(form, t) {
    if (MORPH.on || PM.on || RD.on || form === P.form) return;
    EVT.emit('transform', form);
    if (riding) getOff();
    if (P.carry) dropProp(false);
    tailReset(); formCmdReset();
    P.tailHang = null; rig.rotation.x = 0;
    const from = P.form, st = heroState();
    scene.updateMatrixWorld();
    const A = rigSnapshot(from);
    placeForm(form, st, t);
    scene.updateMatrixWorld();
    const B = rigSnapshot(form);
    hideForm(from); hideForm(form);
    if (from !== 'human') FORMS[from].off = true;
    const origin = st.pos, size = Math.max(normalise(A, st.yaw, origin), normalise(B, st.yaw, origin), 0.4);
    // Pair every old joint with a new one, then give every unused new joint a source.
    const pairs = [], used = new Set();
    for (const a of A) { const b = bestMatch(a, B); used.add(b); pairs.push([a, b]); }
    for (const b of B) if (!used.has(b)) pairs.push([bestMatch(b, A), b]);
    // The skeleton reshapes in place: every new joint starts on the old joint it grows out of and slides to its new
    // place, and the new skeleton's bones stay connected throughout, stretching and shrinking as they go. The old
    // skeleton's extra bones fade as they are absorbed. No glow: it should read as anatomy changing.
    const srcIdx = {}, tgtIdx = {};
    pairs.forEach(([a, b], i) => { if (i < A.length && srcIdx[a.name] === undefined) srcIdx[a.name] = i; if (tgtIdx[b.name] === undefined) tgtIdx[b.name] = i; });
    const srcLinks = [], tgtLinks = [];
    A.forEach((a, i) => { if (a.parent && srcIdx[a.parent] !== undefined) srcLinks.push([i, srcIdx[a.parent]]); });
    B.forEach((b) => { if (b.parent && tgtIdx[b.parent] !== undefined) tgtLinks.push([tgtIdx[b.name], tgtIdx[b.parent]]); });
    const boneSet = (links, fade) => {
      const im = new T.InstancedMesh(morphBoneGeo, new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55, transparent: fade, opacity: 1 }), Math.max(1, links.length));
      im.frustumCulled = false; im.castShadow = true; scene.add(im);
      return im;
    };
    const srcLines = boneSet(srcLinks, true), tgtLines = boneSet(tgtLinks, false);
    const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    const mesh = new T.InstancedMesh(morphGeo, mat, pairs.length);
    mesh.frustumCulled = false; mesh.castShadow = true;
    scene.add(mesh);
    Object.assign(MORPH, {
      on: true, t: 0, from, to: form, pairs, mesh, ring: null, size, mat, srcLinks, tgtLinks, srcLines, tgtLines,
      pts: pairs.map(() => new T.Vector3()), rad: pairs.map(() => 0.01), cracked: false
    });
    // You keep moving while you change: a stand-in body carries your speed, and steers, jumps and lands with a
    // blend of the old body's abilities and the new one's (see stepMorphBody).
    MORPH.body = { pos: st.pos.clone(), vel: st.vel.clone(), yaw: st.yaw, yaw0: st.yaw, start: st.pos.clone(),
                   grounded: !st.air && !st.swim, swim: st.swim, fromS: formAbilities(from), toS: formAbilities(form) };
    sfx('crack', 1); sfx('creak', 0.9); cam.shake = Math.max(cam.shake, 0.08);
    P.form = heroForm = form; P.formCr = form === 'human' ? null : FORMS[form];
    cam.dist = form === 'human' ? TUNE.camDist : FORMS[form].cfg.camDist;
    uiKey = '';
    renderHints();
    toast('You are ' + FORM_NAME[form]);
  }
  const MORPH_TIME = 0.6;   // seconds for a whole transformation
  const morphBoneGeo = new T.CylinderGeometry(1, 1, 1, 6);
  const mP = new T.Vector3(), mM = new T.Matrix4(), mQ = new T.Quaternion(), mS = new T.Vector3(), mC = new T.Color(), mD = new T.Vector3(), mUp = new T.Vector3(0, 1, 0);
  function formAbilities(form) {
    if (form === 'human') return { walk: TUNE.jog, run: TUNE.sprint, jumpV: TUNE.jumpV, R: TUNE.radius, h: TUNE.standH, step: TUNE.step, fly: 0, swim: 2.2 };
    const c = FORMS[form].cfg;
    return { walk: c.walk, run: c.run, jumpV: c.jumpV || 0, R: c.radius, h: c.height, step: c.step, fly: c.flier ? 1 : 0, swim: c.swim || 1.5 };
  }
  const MORPH_UP = new T.Vector3(0, 1, 0), morphQ = new T.Quaternion();
  function stepMorphBody(dt) {
    const m = MORPH, b = m.body, k = smooth(clamp(m.t / MORPH_TIME, 0, 1));
    const L = (key) => lerp(b.fromS[key], b.toS[key], k);
    const it = ctrl === 'human' ? camIntent() : blankIntent();
    const ux = it.mag > 1e-3 ? it.wx / it.mag : 0, uz = it.mag > 1e-3 ? it.wz / it.mag : 0, floatY = WATER_Y - 0.3;
    const R = L('R'), h = L('h'), step = L('step');
    if (b.swim) {
      b.vel.x = damp(b.vel.x, ux * L('swim') * it.mag, 3, dt); b.vel.z = damp(b.vel.z, uz * L('swim') * it.mag, 3, dt);
      if (it.jump) { b.vel.y = Math.max(5, L('jumpV')); b.swim = false; }
      else b.vel.y = damp(b.vel.y, clamp((floatY - b.pos.y) * 3, -2, 2), 5, dt);
    } else {
      const sp = (it.run ? L('run') : L('walk')) * it.mag;
      if (b.grounded || it.mag > 0.05) {   // in the air with no input you keep your momentum
        const rate = b.grounded ? 8 : 2.5;
        b.vel.x = damp(b.vel.x, ux * sp, rate, dt); b.vel.z = damp(b.vel.z, uz * sp, rate, dt);
      }
      if (it.jump && b.grounded && L('jumpV') > 0.5) { b.vel.y = L('jumpV'); b.grounded = false; sfx('jump', 0.5); }
      const fly = L('fly');
      b.vel.y -= 18 * dt;
      if (fly > 0.2 && it.up && b.vel.y < 0) b.vel.y = Math.max(b.vel.y, -1 - 8 * (1 - fly));   // half-grown wings already catch air
    }
    const hs = Math.hypot(b.vel.x, b.vel.z), n = Math.max(1, Math.ceil(hs * dt / (R * 0.5)));
    for (let i = 0; i < n; i++) { b.pos.x += b.vel.x * dt / n; b.pos.z += b.vel.z * dt / n; collideWalls(b, R, h, step); }
    b.pos.x = inWorldX(b.pos.x, R); b.pos.z = inWorldZ(b.pos.z, R);
    const was = b.grounded;
    b.pos.y += b.vel.y * dt;
    hitCeiling(b, R, h);
    const g = groundBelow(b, R, step), wet = inLake(b.pos.x, b.pos.z);
    if (!b.swim && wet && b.pos.y < floatY - 0.1 && b.vel.y <= 0 && g < floatY - 0.1) { b.swim = true; b.vel.y *= 0.3; sfx('splash', 0.5, b.pos); }
    if (b.swim && (!wet || g > floatY + 0.05)) b.swim = false;
    if (b.swim) { if (b.pos.y < g) b.pos.y = g; b.grounded = false; }
    else if (b.vel.y <= 0 && (b.pos.y <= g || (was && b.pos.y - g <= step + 0.05))) {
      if (!was && b.vel.y < -6) landSound(b.pos, -b.vel.y, (P.formCr && P.formCr.cfg.mass) || 1);
      b.pos.y = g; b.vel.y = 0; b.grounded = true;
    } else b.grounded = false;
    if (it.mag > 0.1) { const d = Math.atan2(ux, uz) - b.yaw; b.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-8 * dt)); }
    // Both bodies follow, so the camera tracks you and the new body takes over exactly where you are.
    P.pos.copy(b.pos); P.vel.copy(b.vel); P.yaw = b.yaw; P.visY = b.pos.y; P.grounded = b.grounded; P.swim = b.swim;
    if (P.formCr) { const cr = P.formCr; cr.pos.copy(b.pos); cr.vel.copy(b.vel); cr.yaw = b.yaw; cr.visY = b.pos.y; cr.grounded = b.grounded; }
    morphQ.setFromAxisAngle(MORPH_UP, b.yaw - b.yaw0);
  }
  function updateMorph(dt) {
    const m = MORPH, spread = 0.1, travel = MORPH_TIME - spread;
    m.t += dt;
    stepMorphBody(dt);
    let done = true;
    m.pairs.forEach(([a, b], i) => {
      const k = clamp((m.t - (1 - a.n[1]) * spread) / travel, 0, 1), e = smooth(k), strain = Math.sin(Math.PI * e);   // the head end goes a touch first
      if (k < 1) done = false;
      mP.lerpVectors(a.pos, b.pos, e);
      mP.x += Math.sin(m.t * 61 + i) * m.size * 0.004 * strain;   // a strained tremor while the bones move
      mP.y += Math.sin(m.t * 53 + i * 1.7) * m.size * 0.004 * strain;
      mP.sub(m.body.start).applyQuaternion(morphQ).add(m.body.pos);   // carried along with the moving body
      m.pts[i].copy(mP);
      const r = lerp(a.r, b.r, e) * (1 + 0.25 * strain);   // joints swell a little as they work
      m.rad[i] = r;
      mM.compose(mP, mQ.identity(), mS.set(r, r, r));
      m.mesh.setMatrixAt(i, mM);
      mC.copy(SIDE_COL[a.side]).lerp(SIDE_COL[b.side], e);
      m.mesh.setColorAt(i, mC);
    });
    m.mesh.instanceMatrix.needsUpdate = true;
    if (m.mesh.instanceColor) m.mesh.instanceColor.needsUpdate = true;
    const fill = (im, links) => {   // a bone between each linked pair, stretched to fit
      links.forEach(([i, j], k) => {
        const a = m.pts[i], b = m.pts[j];
        mD.subVectors(a, b);
        const len = mD.length(), r = Math.max(0.002, Math.min(m.rad[i], m.rad[j]) * 0.6);
        mQ.setFromUnitVectors(mUp, len > 1e-6 ? mD.multiplyScalar(1 / len) : mUp);
        mM.compose(mP.addVectors(a, b).multiplyScalar(0.5), mQ, mS.set(r, Math.max(len, 1e-4), r));
        im.setMatrixAt(k, mM);
      });
      im.count = links.length;
      im.instanceMatrix.needsUpdate = true;
    };
    fill(m.srcLines, m.srcLinks); fill(m.tgtLines, m.tgtLinks);
    const prog = clamp(m.t / MORPH_TIME, 0, 1);
    m.srcLines.material.opacity = 1 - prog;   // the old skeleton's spare bones are absorbed
    if (!m.cracked && prog > 0.55) { m.cracked = true; sfx('crack', 0.7); }   // the last joints lock into place
    if (done) {
      scene.remove(m.mesh); scene.remove(m.srcLines); scene.remove(m.tgtLines);
      m.mesh.dispose(); m.mat.dispose();
      for (const l of [m.srcLines, m.tgtLines]) { l.material.dispose(); l.dispose(); }
      m.on = false;
      const b = m.body;
      if (m.to === 'human') { rig.visible = true; P.airT = 0; P.coyote = 0; P.act = null; }
      else {
        const cr = FORMS[m.to]; cr.root.visible = true; if (cr.membrane) cr.membrane.visible = true;
        cr.state = b.swim ? 'swim' : !b.grounded && cr.cfg.flier ? 'fly' : 'land';
        if (cr.state === 'swim') cr.pos.y = Math.max(cr.pos.y, WATER_Y - cr.cfg.floatDepth - 0.5);
      }
    }
  }



  // Props in the level.
  if (MOD.props) {
    [[-1, 0], [0, 0], [1, 0], [-0.5, 0.9], [0.5, 0.9], [0, 1.8]].forEach(([x, y]) => addProp('crate', x, y, 17));   // a pyramid to knock down
    addProp('crate', -2.5, 0, -1); addProp('crate', -2.5, 0, 0.5); addProp('crate', -3.8, 0, 0.5);
    addProp('bigcrate', -27, 0, -15); addProp('bigcrate', -23, 0, -15);
    addProp('beachball', 1.5, 0, 3.5); addProp('beachball', 25, 0, 11.6);
  }
  const bowlingBall = MOD.props ? addProp('bowlingball', 11.2, 0, -18) : null;
  if (MOD.yard) for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) addToppler('pins', 18.8 + row * 0.3, -18 + (k - row / 2) * 0.3, 0.45, 0.12, 0, 0, 0xf4f1ea);
  if (MOD.yard) for (let i = 0; i < 24; i++) {   // a curving domino run
    const x = -30 + i * 0.55, z = -9 + 1.2 * Math.sin(i * 0.35), tz = 1.2 * 0.35 * Math.cos(i * 0.35);
    addToppler('dominoes', x, z, 1.0, 0.12, 0.5, Math.atan2(0.55, tz * 0.55), i % 2 ? 0x2b3138 : 0xf4f1ea);
  }
  const dominoes = TOPPLE.filter((q) => q.set === 'dominoes');
  dominoes.forEach((q, i) => { q.nb = [dominoes[i - 1], dominoes[i + 1]].filter(Boolean); });

