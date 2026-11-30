/* BRAINS: give characters their behaviour in the level editor (the "Brain and path editor" card). Pick a character
   (or a crew member, a dog) in Edit and the panel shows:
     Brain: idle, wander, patrol, follow, skittish, soar, coil, or a game's own (kit.brain) - tap to change it
     Route: Add point puts the next patrol point at the cursor; Clear route starts again (patrol brains and crew walk it)
     Area: Area here makes its wander area round the cursor (8 x 8 m; Bigger / Smaller)
     Speed: Slower / Faster; Pause: how long it waits at each route point
   In Edit, every character's route is drawn on the ground (orange line, a ball at each point) and wander areas as
   boxes, so you can see who goes where. Play to watch them do it. */
GB.module('brains', { needs: ['render', 'editor', 'cast', 'level'] }, (gb) => {
  const { scene } = gb.render, L = gb.level;
  const BRAINFUL = ['character', 'crew'];   // things whose brain is set by the spec (crew have their own; routes only)
  const brainNames = () => Object.keys(gb.cast.BRAINS);
  const r2 = (v) => Math.round(v * 2) / 2;
  gb.editor.extra({
    html(spec) {
      if (!BRAINFUL.includes(spec.type)) return '';
      const b = (a, label) => '<button type="button" data-a="x:' + a + '">' + label + '</button>';
      const h = [];
      if (spec.type === 'character') h.push('<div class="row">' + b('brain', 'Brain: ' + (spec.brain || 'idle')) + b('slower', 'Slower') + b('faster', 'Faster') + (spec.speed ? ' <span class="note">speed ' + spec.speed + '</span>' : '') + '</div>');
      h.push('<div class="row">' + b('point', 'Add point') + b('clear', 'Clear route') + ' <span class="note">' + (spec.route ? spec.route.length + ' points' : 'no route') + '</span>' + b('pause', 'Pause: ' + (spec.pause || 0) + ' s') + '</div>');
      if (spec.type === 'character') h.push('<div class="row">' + b('area', 'Area here') + b('bigger', 'Bigger') + b('smaller', 'Smaller') + (spec.area ? ' <span class="note">' + (spec.area[2] - spec.area[0]) + ' x ' + (spec.area[3] - spec.area[1]) + ' m</span>' : '') + '</div>');
      return h.join('');
    },
    act(a, spec, rec, ED) {
      if (!BRAINFUL.includes(spec.type)) return null;
      const n = JSON.parse(JSON.stringify(spec)), cx = r2(ED.cursor.x), cz = r2(ED.cursor.z);
      if (a === 'brain') { const list = brainNames(); n.brain = list[(list.indexOf(n.brain || 'idle') + 1) % list.length]; if (n.brain === 'patrol' && !n.route) n.route = [[r2(spec.at[0]), r2(spec.at[2])]]; }
      else if (a === 'point') { n.route = (n.route || []).concat([[cx, cz]]); if (n.type === 'character' && n.brain !== 'patrol') n.brain = 'patrol'; }
      else if (a === 'clear') delete n.route;
      else if (a === 'pause') n.pause = ((n.pause || 0) + 1) % 6;
      else if (a === 'slower') n.speed = Math.max(0.1, Math.round(((n.speed || 0.45) - 0.1) * 100) / 100);
      else if (a === 'faster') n.speed = Math.min(1, Math.round(((n.speed || 0.45) + 0.1) * 100) / 100);
      else if (a === 'area') { n.area = [cx - 4, cz - 4, cx + 4, cz + 4]; n.brain = n.brain === 'skittish' || n.brain === 'coil' ? n.brain : 'wander'; }
      else if (a === 'bigger' || a === 'smaller') { if (!n.area) return null; const d = a === 'bigger' ? 2 : -2; if (n.area[2] - n.area[0] + 2 * d < 2) return null; n.area = [n.area[0] - d, n.area[1] - d, n.area[2] + d, n.area[3] + d]; }
      else return null;
      return n;
    }
  });
  // ---- routes and areas drawn on the ground while editing
  const group = new T.Group(); group.visible = false; scene.add(group);
  const lineMat = new T.LineBasicMaterial({ color: 0xffb020, depthTest: false, transparent: true }), areaMat = new T.LineBasicMaterial({ color: 0x3d95ff, depthTest: false, transparent: true });
  const dotGeo = new T.SphereGeometry(0.14, 10, 8), dotMat = new T.MeshBasicMaterial({ color: 0xffb020, depthTest: false, transparent: true });
  let sig = '';
  function rebuild() {
    for (const o of group.children.slice()) { group.remove(o); if (o.geometry && o.geometry !== dotGeo) o.geometry.dispose(); }
    for (const r of gb.kit.placed()) {
      const s = r.spec;
      if (!BRAINFUL.includes(s.type)) continue;
      const y = (p) => L.groundAt(p[0], p[1], 50, 0.1, 100).y + 0.08;
      if (s.route && s.route.length) {
        const pts = s.route.map((p) => new T.Vector3(p[0], y(p), p[1]));
        if (s.route.length > 1) pts.push(pts[0].clone());   // a loop
        const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), lineMat); ln.renderOrder = 9; group.add(ln);
        for (const p of pts.slice(0, s.route.length)) { const d = new T.Mesh(dotGeo, dotMat); d.position.copy(p); d.renderOrder = 9; group.add(d); }
      }
      if (s.area) {
        const [x0, z0, x1, z1] = s.area, yy = y([(x0 + x1) / 2, (z0 + z1) / 2]);
        const pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]].map((q) => new T.Vector3(q[0], yy, q[1]));
        const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), areaMat); ln.renderOrder = 9; group.add(ln);
      }
    }
    group.traverse((o) => { o.userData.noBatch = true; o.userData.editorUI = true; });
  }
  gb.phase('ui', () => {
    const on = gb.kit.editing();
    group.visible = on;
    if (!on) return;
    const s = JSON.stringify(gb.kit.placed().filter((r) => BRAINFUL.includes(r.spec.type)).map((r) => [r.spec.route, r.spec.area]));
    if (s !== sig) { sig = s; rebuild(); }
  });
  return { kit: { brainNames: () => brainNames(), routeLines: () => group.children.length } };
});
