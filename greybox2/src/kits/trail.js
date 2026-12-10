/* TRAIL: a motion trail, a multiple exposure like the chronophotographs of Marey (from greybox v22's 13-motion-trail.js).
   Backslash, or the Trail button, leaves fading copies of whoever player one plays every 0.09 s (her, a creature,
   the mount she rides), so a jump, a run cycle or a dance reads as one picture. Skeleton only. */
GB.module('trail', { needs: ['render', 'character', 'input', 'ui'] }, (gb) => {
  const { scene } = gb.render;
  const TRAIL = { on: false, key: '', slots: [], t: 0, n: 8, every: 0.09, head: 0 };
  const ball = new T.SphereGeometry(1, 8, 6); ball.userData.shared = true;
  function subject() {
    const c = gb.character.ALL.find((q) => q.player === 0 && !q.off);
    if (!c) return null;
    const b = c.riding || c;
    if (b.morph || !b.spec || !b.spec.defs || !b.nodes) return null;
    return { key: b.id + ':' + (b.creature ? b.creature.id : 'h') + ':' + b.spec.defs.length, N: b.nodes, defs: b.spec.defs };
  }
  function clear() {
    for (const sl of TRAIL.slots) { scene.remove(sl.balls, sl.lines); sl.balls.dispose(); sl.lines.geometry.dispose(); }
    TRAIL.slots = []; TRAIL.key = '';
  }
  function build(sub) {
    clear();
    const objs = sub.defs.map((d) => sub.N[d.name]), idx = {};
    sub.defs.forEach((d, i) => { idx[d.name] = i; });
    const balls = [], pairs = [];
    sub.defs.forEach((d, i) => { if (!objs[i]) return; if (!d.end) balls.push([i, d.r]); if (d.parent && objs[idx[d.parent]]) pairs.push([i, idx[d.parent]]); });
    for (let k = 0; k < TRAIL.n; k++) {
      const bm = new T.InstancedMesh(ball, new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false }), balls.length);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(pairs.length * 6), 3));
      const lines = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      bm.frustumCulled = lines.frustumCulled = false; bm.visible = lines.visible = false;
      scene.add(bm, lines);
      TRAIL.slots.push({ balls: bm, lines, age: 99 });
    }
    Object.assign(TRAIL, { key: sub.key, objs, balls, pairs, t: 0, head: 0 });
  }
  const tM = new T.Matrix4(), tQ = new T.Quaternion(), tS = new T.Vector3();
  gb.phase('ui', (dt) => {
    if (!TRAIL.on) { if (TRAIL.slots.length) clear(); return; }
    const sub = subject();
    if (!sub) return;
    if (sub.key !== TRAIL.key) build(sub);
    for (const sl of TRAIL.slots) sl.age += dt;
    if ((TRAIL.t -= dt) <= 0) {   // an exposure into the oldest slot
      TRAIL.t = TRAIL.every;
      const sl = TRAIL.slots[TRAIL.head];
      TRAIL.head = (TRAIL.head + 1) % TRAIL.slots.length;
      const root = TRAIL.objs.find(Boolean);
      let top = root; while (top.parent && top.parent !== scene) top = top.parent;
      top.updateMatrixWorld(true);
      const pos = TRAIL.objs.map((o) => (o ? new T.Vector3().setFromMatrixPosition(o.matrixWorld) : null));
      const scale = new T.Vector3().setFromMatrixScale(root.matrixWorld).x;
      TRAIL.balls.forEach(([i, r], k) => sl.balls.setMatrixAt(k, tM.compose(pos[i], tQ, tS.setScalar(Math.max(r, 0.005) * scale))));
      sl.balls.instanceMatrix.needsUpdate = true;
      const arr = sl.lines.geometry.attributes.position.array;
      TRAIL.pairs.forEach((pr, k) => { const p0 = pos[pr[0]], p1 = pos[pr[1]]; arr.set([p0.x, p0.y, p0.z, p1.x, p1.y, p1.z], k * 6); });
      sl.lines.geometry.attributes.position.needsUpdate = true;
      sl.age = 0;
    }
    const life = TRAIL.every * TRAIL.slots.length;
    for (const sl of TRAIL.slots) {
      const o = Math.max(0, 1 - sl.age / life);
      sl.balls.material.opacity = 0.4 * o; sl.lines.material.opacity = 0.45 * o;
      sl.balls.visible = sl.lines.visible = o > 0.01;
    }
  });
  function toggle(on) {
    TRAIL.on = on === undefined ? !TRAIL.on : !!on;
    const b = document.getElementById('b-trail'); if (b) b.classList.toggle('on', TRAIL.on);
    gb.ui.toast(TRAIL.on ? 'Motion trail on' : 'Motion trail off');
    return TRAIL.on;
  }
  gb.input.action('trail', { keys: ['Backslash'], hint: 'motion trail', players: 'one', touch: { label: 'Trail', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('trail')) toggle(); });
  return { TRAIL, kit: { trail: (on) => toggle(on), trailOn: () => TRAIL.on, trailCopies: () => TRAIL.slots.filter((s) => s.balls.visible).length } };
});
