  /* ---------------------------------------------------------------- MOTION TRAIL
     A multiple exposure, like Marey's chronophotographs: B (or the Trail button) leaves fading copies of whoever you
     are playing every 0.09 s, so you can read a jump, a run cycle or a dance as one picture. Skeleton only. */
  const TRAIL = { on: false, key: '', slots: [], t: 0, n: 8, every: 0.09, head: 0 };
  const trailBall = new T.SphereGeometry(1, 8, 6);
  function trailSubject() {
    if (riding) return { key: 'mount', N: MN, defs: OC.defs };
    if (ctrl === 'human') {
      if (P.form !== 'human' && P.formCr && !MORPH.on) return { key: 'form:' + P.form, N: P.formCr.N, defs: P.formCr.c.defs };
      return { key: 'human', N: nodes, defs };
    }
    if (ctrl === 'dog') return { key: 'dog', N: DN, defs: SHIBA.defs };
    const cr = CRITTERS.find((q) => q.id === ctrl);
    return cr ? { key: 'critter:' + cr.id, N: cr.N, defs: cr.c.defs } : null;
  }
  function trailClear() {
    for (const sl of TRAIL.slots) { scene.remove(sl.balls, sl.lines); sl.balls.dispose(); sl.lines.geometry.dispose(); }
    TRAIL.slots = []; TRAIL.key = '';
  }
  function trailBuild(sub) {
    trailClear();
    const objs = sub.defs.map((d) => sub.N[d.name]), idx = {};
    sub.defs.forEach((d, i) => { idx[d.name] = i; });
    const balls = [], pairs = [];
    sub.defs.forEach((d, i) => { if (!d.end) balls.push([i, d.r]); if (d.parent) pairs.push([i, idx[d.parent]]); });
    for (let k = 0; k < TRAIL.n; k++) {
      const bm = new T.InstancedMesh(trailBall, new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false }), balls.length);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(pairs.length * 6), 3));
      const lines = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      bm.frustumCulled = lines.frustumCulled = false; bm.visible = lines.visible = false;
      scene.add(bm, lines);
      TRAIL.slots.push({ balls: bm, lines, age: 99 });
    }
    Object.assign(TRAIL, { key: sub.key, objs, balls, pairs, t: 0, head: 0 });
  }
  const trailV = new T.Vector3(), trailM = new T.Matrix4(), trailQ = new T.Quaternion(), trailS = new T.Vector3();
  function updateTrail(dt) {
    if (!TRAIL.on) { if (TRAIL.slots.length) trailClear(); return; }
    const sub = trailSubject();
    if (!sub) return;
    if (sub.key !== TRAIL.key) trailBuild(sub);
    for (const sl of TRAIL.slots) sl.age += dt;
    if ((TRAIL.t -= dt) <= 0) {   // take an exposure into the oldest slot
      TRAIL.t = TRAIL.every;
      const sl = TRAIL.slots[TRAIL.head];
      TRAIL.head = (TRAIL.head + 1) % TRAIL.slots.length;
      TRAIL.objs[0].parent.updateMatrixWorld(true);
      const pos = TRAIL.objs.map((o) => new T.Vector3().setFromMatrixPosition(o.matrixWorld));
      const scale = new T.Vector3().setFromMatrixScale(TRAIL.objs[0].matrixWorld).x;
      TRAIL.balls.forEach(([i, r], k) => sl.balls.setMatrixAt(k, trailM.compose(pos[i], trailQ, trailS.setScalar(r * scale))));
      sl.balls.instanceMatrix.needsUpdate = true;
      const arr = sl.lines.geometry.attributes.position.array;
      TRAIL.pairs.forEach(([a, b], k) => { arr.set([pos[a].x, pos[a].y, pos[a].z, pos[b].x, pos[b].y, pos[b].z], k * 6); });
      sl.lines.geometry.attributes.position.needsUpdate = true;
      sl.age = 0;
    }
    const life = TRAIL.every * TRAIL.slots.length;
    for (const sl of TRAIL.slots) {
      const o = Math.max(0, 1 - sl.age / life);
      sl.balls.material.opacity = 0.4 * o; sl.lines.material.opacity = 0.45 * o;
      sl.balls.visible = sl.lines.visible = o > 0.01;
    }
  }
  function toggleTrail() {
    TRAIL.on = !TRAIL.on;
    $('bTrail').classList.toggle('on', TRAIL.on);
    toast(TRAIL.on ? 'Motion trail on' : 'Motion trail off');
  }

