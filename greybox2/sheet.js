/* Rig sheets: draws each skeleton greybox 2 has (the human and the six creatures) with its joint list, from the engine
   itself (sheet.html loads greybox.js with no game, hidden). Ported from greybox v22's sheet.js. */
(function () {
  'use strict';
  const T = THREE;
  const COLORS = { '0': 0xffb020, '1': 0x3d95ff, '-1': 0xff5a52 };
  const VIEWS = { Side: [-Math.PI / 2, 0], Front: [0, 0], Top: [-Math.PI / 2, Math.PI / 2 - 0.001], '3/4': [-0.75, 0.38] };
  const MINOR = /(Toe|dewclaw|wingF\d[bc]|wingThumb|ear2|tail[2-9]|^(thumb|index|middle|ring|pinky)\d|^toe|scapula|forearm|pelvisSide|headTop)/;   // listed in the table, not labelled on the drawing
  const base = (n) => n.replace(/[LR]$/, '');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function buildRig(c) {
    const root = new T.Group(), nodes = {}, balls = {};
    const boneMat = new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.55 });
    const ballGeo = new T.SphereGeometry(1, 14, 10), boneGeo = new T.CylinderGeometry(0.55, 1, 1, 6);
    const up = new T.Vector3(0, 1, 0), byName = {};
    for (const d of c.defs) {
      byName[d.name] = d;
      const g = new T.Group();
      g.position.set(d.p[0], d.p[1], d.p[2]);
      const parent = d.parent ? nodes[d.parent] : root;
      parent.add(g); nodes[d.name] = g;
      if (!d.end) {
        const m = new T.Mesh(ballGeo, new T.MeshStandardMaterial({ color: COLORS[d.side], roughness: 0.45 }));
        m.scale.setScalar(d.r); g.add(m); balls[d.name] = m;
      }
      if (d.parent) {
        const v = new T.Vector3(d.p[0], d.p[1], d.p[2]), len = v.length(), pr = byName[d.parent].r * 0.72;
        const b = new T.Mesh(boneGeo, boneMat);
        b.scale.set(pr, len, pr);
        b.position.copy(v).multiplyScalar(0.5);
        b.quaternion.setFromUnitVectors(up, v.normalize());
        parent.add(b);
      }
    }
    // Block skull and snout (and any body blocks) so the facing direction reads.
    if (c.skull) greybox.gb.creatures.addCreatureShapes(c, nodes, boneMat);
    else if (nodes.head) { const s = new T.Mesh(new T.BoxGeometry(0.11, 0.13, 0.13), boneMat); s.position.set(0, 0.06, 0.01); nodes.head.add(s); }   // the human: a block head
    if (c.rootScale) root.scale.setScalar(c.rootScale);
    root.updateMatrixWorld(true);
    { const lo = new T.Box3().setFromObject(root).min.y; if (lo < -1e-3) { root.position.y -= lo; root.updateMatrixWorld(true); } }   // stand it on the floor

    if (c.membrane) {
      const P = (n) => new T.Vector3().setFromMatrixPosition(nodes[n].matrixWorld);
      const pos = [];
      for (const S of ['L', 'R']) {
        const fan = ['wingF1Tip', 'wingF1c', 'wingF2Tip', 'wingF2c', 'wingF3Tip', 'wingF3c'].map((n) => P(n + S));
        const wrist = P('wingWrist' + S), elbow = P('wingElbow' + S), sh = P('wingShoulder' + S), back = P('spine2');
        const tri = (a, b, d) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z);
        for (let i = 0; i < fan.length - 1; i++) tri(wrist, fan[i], fan[i + 1]);
        tri(wrist, fan[fan.length - 2], elbow); tri(elbow, fan[fan.length - 2], back); tri(sh, elbow, back);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.computeVertexNormals();
      root.add(new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xd9c9a8, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false })));
    }
    return { root, nodes, balls };
  }

  function sheet(c, host) {
    const joints = c.defs.filter((d) => !d.end);

    /* ---- markup */
    const head = el('header', 'creature-head');
    head.append(el('h2', null, c.name), el('p', 'count', joints.length + ' joints'), el('p', 'blurb', c.blurb));
    const stage = el('div', 'stage');
    const canvas = el('canvas'); canvas.setAttribute('aria-label', c.name + ' skeleton, drag to turn');
    const labels = el('div', 'labels');
    const bar = el('div', 'views');
    stage.append(canvas, labels, bar);
    const caption = el('p', 'caption', 'Drag to turn. Floor grid: ' + c.gridLabel + ' squares. The post is ' + c.ruler + ' m tall' +
      (c.ruler === 1.8 ? ', about one person.' : '.'));
    const table = el('div', 'groups');
    host.append(head, stage, caption, table);

    /* ---- scene */
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new T.Scene();
    scene.background = new T.Color(0xaab1b8);
    scene.add(new T.HemisphereLight(0xffffff, 0x6f757c, 1.2));
    const sun = new T.DirectionalLight(0xffffff, 1.4); sun.position.set(-4, 8, 6); scene.add(sun);
    const rig = buildRig(c);
    scene.add(rig.root);

    const box = new T.Box3();
    for (const d of c.defs) box.expandByPoint(new T.Vector3().setFromMatrixPosition(rig.nodes[d.name].matrixWorld));
    const size = box.getSize(new T.Vector3()), centre = box.getCenter(new T.Vector3());
    const cells = Math.ceil(Math.max(size.x, size.z) * 1.5 / c.grid / 2) * 2;
    const grid = new T.GridHelper(cells * c.grid, cells, 0x5d646c, 0x8b9199);
    grid.position.set(0, 0, centre.z); scene.add(grid);
    const post = new T.Mesh(new T.BoxGeometry(c.ruler * 0.03, c.ruler, c.ruler * 0.03), new T.MeshStandardMaterial({ color: 0x2b3138 }));
    post.position.set(0, c.ruler / 2, box.min.z - size.z * 0.12); scene.add(post);
    box.expandByPoint(new T.Vector3(0, c.ruler, post.position.z)); box.expandByPoint(new T.Vector3(0, 0, post.position.z));
    box.getCenter(centre);
    const radius = box.getSize(new T.Vector3()).length() / 2;

    const cam = new T.OrthographicCamera(-1, 1, 1, -1, -radius * 10, radius * 10);
    let yaw = VIEWS.Side[0], pitch = VIEWS.Side[1], dirty = true, hot = null, showNames = window.innerWidth > 560;

    /* ---- labels: main joints on the centre line and the near (right) side, plus whatever is highlighted */
    const chips = joints.map((d) => {
      const chip = el('span', null, d.side ? base(d.name) : d.name);
      labels.appendChild(chip);
      return { d, chip, main: !(c.minor ? new RegExp(c.minor) : MINOR).test(d.name) && d.side <= 0 };
    });
    const postChip = el('span', 'ruler', c.ruler + ' m'); labels.appendChild(postChip);
    const v = new T.Vector3();
    function place(chip, x, y, z, w, h, show) {
      v.set(x, y, z).project(cam);
      chip.hidden = !show;
      if (show) chip.style.transform = 'translate(' + ((v.x * 0.5 + 0.5) * w).toFixed(1) + 'px,' + ((-v.y * 0.5 + 0.5) * h).toFixed(1) + 'px) translate(8px,-50%)';
    }

    function render() {
      dirty = false;
      const w = stage.clientWidth, h = stage.clientHeight;
      if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) renderer.setSize(w, h, false);
      const aspect = w / h, cp = Math.cos(pitch);
      cam.position.set(centre.x + Math.sin(yaw) * cp * radius * 3, centre.y + Math.sin(pitch) * radius * 3, centre.z + Math.cos(yaw) * cp * radius * 3);
      cam.lookAt(centre); cam.updateMatrixWorld();
      cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      let ex = 0, ey = 0;   // fit the bounding box as seen from this angle
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse);
        ex = Math.max(ex, Math.abs(v.x)); ey = Math.max(ey, Math.abs(v.y));
      }
      const half = Math.max(ey * 1.3, ex * 1.12 / aspect);
      cam.left = -half * aspect; cam.right = half * aspect; cam.top = half; cam.bottom = -half;
      cam.updateProjectionMatrix();
      renderer.render(scene, cam);
      for (const k of chips) {
        const on = hot ? base(k.d.name) === hot : (showNames && k.main);
        const e = rig.nodes[k.d.name].matrixWorld.elements;
        place(k.chip, e[12], e[13], e[14], w, h, on);
        k.chip.classList.toggle('hot', !!hot && on);
        rig.balls[k.d.name].scale.setScalar(k.d.r * (hot && on ? 2.2 : 1));
      }
      place(postChip, post.position.x, c.ruler, post.position.z, w, h, true);
    }
    const invalidate = () => { if (!dirty) { dirty = true; requestAnimationFrame(render); } };
    requestAnimationFrame(render);
    new ResizeObserver(invalidate).observe(stage);

    /* ---- view buttons + drag to turn */
    const viewButtons = [];
    Object.keys(VIEWS).forEach((name) => {
      const b = el('button', name === 'Side' ? 'on' : null, name); b.type = 'button';
      b.addEventListener('click', () => { yaw = VIEWS[name][0]; pitch = VIEWS[name][1]; viewButtons.forEach((x) => x.classList.toggle('on', x === b)); invalidate(); });
      viewButtons.push(b); bar.appendChild(b);
    });
    const namesBtn = el('button', showNames ? 'on names' : 'names', 'Names'); namesBtn.type = 'button';
    namesBtn.setAttribute('aria-pressed', String(showNames));
    namesBtn.addEventListener('click', () => { showNames = !showNames; namesBtn.classList.toggle('on', showNames); namesBtn.setAttribute('aria-pressed', String(showNames)); invalidate(); });
    bar.appendChild(namesBtn);

    let drag = null;
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* optional */ } });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      yaw -= (e.clientX - drag.x) * 0.008;
      pitch = Math.max(-0.2, Math.min(Math.PI / 2 - 0.001, pitch + (e.clientY - drag.y) * 0.008));
      drag = { x: e.clientX, y: e.clientY };
      viewButtons.forEach((x) => x.classList.remove('on'));
      invalidate();
    });
    const end = () => { drag = null; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

    /* ---- joint table: one block per body part; paired joints are listed once */
    for (const gname of c.groups) {
      const inGroup = joints.filter((d) => d.group === gname);
      const paired = inGroup.some((d) => d.side !== 0);
      const names = [];
      for (const d of inGroup) { const b = base(d.side ? d.name : d.name); const n = d.side ? base(d.name) : d.name; if (!names.includes(n)) names.push(n); }
      const blockEl = el('section', 'group');
      const h = el('h3', null, gname);
      h.appendChild(el('span', 'n', inGroup.length + (paired && inGroup.every((d) => d.side) ? ' (' + inGroup.length / 2 + ' each side)' : '')));
      const list = el('ul');
      for (const n of names) {
        const li = el('li'), b = el('button', 'joint', n); b.type = 'button';
        const isPair = inGroup.some((d) => d.side && base(d.name) === n);
        if (isPair) b.appendChild(el('i', null, 'L R'));
        const on = () => { hot = n; invalidate(); }, off = () => { if (hot === n) { hot = null; invalidate(); } };
        b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off);
        b.addEventListener('focus', on); b.addEventListener('blur', off);
        li.appendChild(b); list.appendChild(li);
      }
      blockEl.append(h, el('p', 'note', c.notes[gname]), list);
      table.appendChild(blockEl);
    }
  }

  // The human: the hero's default body, its joints grouped by body part.
  function human() {
    const H = greybox.gb.rig.humanoid({});
    const groupOf = (n) => /^(neck|head|headTop|jaw|eye)/.test(n) ? 'Head and neck' : /^(pelvis|spine)/.test(n) && !/pelvisSide/.test(n) ? 'Spine and pelvis'
      : /^(clavicle|scapula|shoulder|elbow|forearm|wrist)/.test(n) ? 'Arm' : /^(hand|thumb|index|middle|ring|pinky)/.test(n) ? 'Hand'
      : /^(pelvisSide|hip|knee|ankle)/.test(n) ? 'Leg' : /^(foot|toe|heel|ball|sole)/.test(n) ? 'Foot' : 'Other';
    const defs = H.defs.map((d) => Object.assign({}, d, { group: groupOf(d.name) }));
    const groups = ['Head and neck', 'Spine and pelvis', 'Arm', 'Hand', 'Leg', 'Foot', 'Other'].filter((g) => defs.some((d) => !d.end && d.group === g));
    return { id: 'human', name: 'Human (the hero)', defs, rootScale: H.scale, ruler: 1.8, grid: 0.25, gridLabel: '25 cm', groups,
      blurb: 'The humanoid every person in greybox shares: the hero, players two to four, the cast and the crew. The character builder changes its proportions, never its joints.',
      notes: { 'Head and neck': 'One neck joint and the head; the head turns to look at things.', 'Spine and pelvis': 'Four back joints over the pelvis, so the body can bend, twist and breathe.',
        Arm: 'Clavicle and scapula carry the shoulder, so a reach lifts the shoulder too; a forearm joint twists the wrist.', Hand: 'Three joints a finger: thumb, index, middle, ring and pinky.',
        Leg: 'Hip, knee and ankle; the hip hangs off its own pelvis joint so the stride can swing the hips.', Foot: 'A foot joint and toes: the feet plant on steps and slopes.', Other: '' } };
  }
  const page = document.querySelector('.page');
  for (const c of [human()].concat(greybox.gb.creatures.RIGS)) {
    const host = document.createElement('section'); host.className = 'creature'; host.id = c.id; page.appendChild(host);
    sheet(c, host);
  }
})();
