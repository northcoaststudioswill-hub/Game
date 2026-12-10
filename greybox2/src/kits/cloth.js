/* CLOTH: capes and skirts that really hang, swing and drape (verlet cloth in world space, kept off the body by
   capsules that follow the skeleton: torso, thighs, shins). A design's extras take them:
     "extras": { "cape": { "length": 1, "width": 0.6, "color": "#7a2a2a" },
                 "skirt": { "length": 0.5, "flare": 1.3, "color": "#335" } }   (a long skirt is a robe or a dress)
   The cape pins behind the shoulders; the skirt rings the hips. Wind from the weather kit stirs both. Each piece is
   one mesh with a few hundred points; characters far from the camera (over 40 m) rest instead of simulating.
   Kit: cloth(c) lists a character's cloth pieces; clothWind(x, z) sets a breeze. */
GB.module('cloth', { needs: ['character', 'render'], uses: ['weather', 'hero'] }, (gb) => {
  const ON = new Map();   // character -> [piece]
  const V = () => new T.Vector3();
  const tmp = V(), tmp2 = V(), A = V(), B = V(), wind = { x: 0, z: 0, set: false };
  const pick = (N, names) => { for (const n of names) if (N[n]) return N[n]; return null; };
  const wp = (node, out) => node.getWorldPosition(out);

  // ---- the solver: points with old positions, sticks between them, pinned points follow the body
  function makeSim(cols, rows, loop) {
    const n = cols * rows, S = { cols, rows, loop, p: new Float32Array(n * 3), o: new Float32Array(n * 3), rest: [], sticks: [] };
    const id = (i, j) => j * cols + ((i + cols) % cols);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      if (i < cols - 1 || loop) S.sticks.push([id(i, j), id(i + 1, j), 0]);
      if (j < rows - 1) S.sticks.push([id(i, j), id(i, j + 1), 0]);
      if (j < rows - 2) S.sticks.push([id(i, j), id(i, j + 2), 0, 1]);   // bending
    }
    return S;
  }
  function solve(S, pins, caps, dt, drag) {
    const P = S.p, O = S.o, g = -9.8 * dt * dt, wx = wind.x * dt * dt * 0.6, wz = wind.z * dt * dt * 0.6, n = S.cols * S.rows;
    for (let k = S.cols; k < n; k++) {
      const a = k * 3, flut = 0.6 + 0.4 * Math.sin(k * 1.7 + gb.time.t * 3);
      for (let d = 0; d < 3; d++) { const v = (P[a + d] - O[a + d]) * drag; O[a + d] = P[a + d]; P[a + d] += v; }
      P[a + 1] += g; P[a] += wx * flut; P[a + 2] += wz * flut;
    }
    for (let k = 0; k < S.cols; k++) { const a = k * 3; O[a] = P[a]; O[a + 1] = P[a + 1]; O[a + 2] = P[a + 2]; P[a] = pins[k].x; P[a + 1] = pins[k].y; P[a + 2] = pins[k].z; }
    for (let it = 0; it < 4; it++) {
      for (const s of S.sticks) {
        const a = s[0] * 3, b = s[1] * 3, dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], d = Math.hypot(dx, dy, dz) || 1e-6;
        if (s[3] && d > s[2]) continue;   // bending sticks only push apart
        const diff = (d - s[2]) / d, pa = s[0] < S.cols ? 0 : 1, pb = s[1] < S.cols ? 0 : 1, sum = pa + pb; if (!sum) continue;
        const ka = diff * pa / sum, kb = diff * pb / sum;
        P[a] += dx * ka; P[a + 1] += dy * ka; P[a + 2] += dz * ka; P[b] -= dx * kb; P[b + 1] -= dy * kb; P[b + 2] -= dz * kb;
      }
      for (let k = S.cols; k < n; k++) {   // out of the body
        const a = k * 3; tmp.set(P[a], P[a + 1], P[a + 2]);
        for (const c of caps) {
          A.subVectors(c.b, c.a); const L2 = A.lengthSq() || 1e-6; let u = tmp2.subVectors(tmp, c.a).dot(A) / L2; u = Math.max(0, Math.min(1, u));
          B.copy(c.a).addScaledVector(A, u); tmp2.subVectors(tmp, B); const d = tmp2.length();
          if (d < c.r) { tmp2.multiplyScalar(d > 1e-5 ? (c.r - d) / d : 0); tmp.add(tmp2); if (d <= 1e-5) tmp.z -= c.r; }
        }
        P[a] = tmp.x; P[a + 1] = tmp.y; P[a + 2] = tmp.z;
      }
    }
  }
  function drawMesh(S, color) {
    const g = new T.BufferGeometry(), idx = [], C = S.cols, R = S.rows, wrap = S.loop ? C : C - 1;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(C * R * 3), 3));
    const uv = new Float32Array(C * R * 2); for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { uv[(j * C + i) * 2] = i / (C - 1); uv[(j * C + i) * 2 + 1] = 1 - j / (R - 1); }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < wrap; i++) { const a = j * C + i, b = j * C + (i + 1) % C, c = a + C, d = b + C; idx.push(a, c, b, b, c, d); }
    g.setIndex(idx);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: new T.Color(color), roughness: 0.85, side: T.DoubleSide }));
    m.castShadow = true; m.frustumCulled = false; m.userData.noCut = true; gb.render.scene.add(m); return m;
  }
  function upload(piece) {
    const a = piece.mesh.geometry.attributes.position; a.array.set(piece.S.p); a.needsUpdate = true; piece.mesh.geometry.computeVertexNormals();
  }

  // ---- body capsules (world space), shared by every piece on one character
  function capsules(c) {
    const N = c.nodes, h = c.height || 1.75, k = h / 1.75, out = [];
    const seg = (n1, n2, r) => { if (N[n1] && N[n2]) out.push({ a: wp(N[n1], V()), b: wp(N[n2], V()), r: r * k }); };
    seg('pelvis', 'spine4', 0.15); seg('spine4', 'neck', 0.13);
    for (const S of ['L', 'R']) { seg('hip' + S, 'knee' + S, 0.085); seg('knee' + S, 'ankle' + S, 0.065); }
    return out;
  }
  function pinPoints(c, piece) {   // offsets are metres: x to her right, y up, z forward, from the joint, turned by her facing
    const out = piece.pins, yaw = c.state.yaw, cy = Math.cos(yaw), sy = Math.sin(yaw); wp(piece.node, tmp);
    for (let i = 0; i < out.length; i++) { const l = piece.local[i]; out[i].set(tmp.x + l.x * cy + l.z * sy, tmp.y + l.y, tmp.z - l.x * sy + l.z * cy); }
    return out;
  }
  function build(c) {
    drop(c);
    const X = c.bodyCfg && c.bodyCfg.extras, N = c.nodes; if (!X || !N || c.creature) return;
    const list = [], h = (c.height || 1.75) / 1.75;
    gb.render.scene.updateMatrixWorld();
    const back = pick(N, ['spine4', 'spine3']), hip = pick(N, ['pelvis']);
    if (X.cape && back) {
      const Cp = X.cape, L = (Cp.length || 0.9) * h, W = (Cp.width || 0.55) * h, cols = 7, rows = 10, S = makeSim(cols, rows, false);
      const local = []; for (let i = 0; i < cols; i++) local.push(V().set((i / (cols - 1) - 0.5) * W, 0.06 * h, -0.13 * h));
      const piece = { kind: 'cape', node: back, local, pins: local.map(() => V()), S, segL: L / (rows - 1) };
      pinPoints(c, piece);
      const fwd = V().set(Math.sin(c.state.yaw), 0, Math.cos(c.state.yaw));
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = (j * cols + i) * 3, p = piece.pins[i], f = 1 + 0.12 * (j / (rows - 1)); S.p[a] = p.x + (p.x - piece.pins[3].x) * (f - 1); S.p[a + 1] = p.y - j * L / (rows - 1); S.p[a + 2] = p.z - fwd.z * 0.02 * j; S.p[a] -= fwd.x * 0.02 * j; }
      S.o.set(S.p);
      for (const s of S.sticks) { const a = s[0] * 3, b = s[1] * 3; s[2] = Math.hypot(S.p[b] - S.p[a], S.p[b + 1] - S.p[a + 1], S.p[b + 2] - S.p[a + 2]); }
      piece.mesh = drawMesh(S, Cp.color || '#7a2a2a'); list.push(piece);
    }
    if (X.skirt && hip) {
      const Sk = X.skirt, L = (Sk.length || 0.5) * h, r0 = 0.17 * h, flare = Sk.flare || 1.3, cols = 14, rows = 6, S = makeSim(cols, rows, true);
      const local = []; for (let i = 0; i < cols; i++) { const a = i / cols * Math.PI * 2; local.push(V().set(Math.sin(a) * r0, 0.04 * h, Math.cos(a) * r0 * 0.85)); }
      const piece = { kind: 'skirt', node: hip, local, pins: local.map(() => V()), S, segL: L / (rows - 1) };
      pinPoints(c, piece); wp(hip, tmp);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = (j * cols + i) * 3, p = piece.pins[i], f = 1 + (flare - 1) * j / (rows - 1);
        S.p[a] = tmp.x + (p.x - tmp.x) * f; S.p[a + 1] = p.y - j * L / (rows - 1); S.p[a + 2] = tmp.z + (p.z - tmp.z) * f;
      }
      S.o.set(S.p);
      for (const s of S.sticks) { const a = s[0] * 3, b = s[1] * 3; s[2] = Math.hypot(S.p[b] - S.p[a], S.p[b + 1] - S.p[a + 1], S.p[b + 2] - S.p[a + 2]); }
      piece.mesh = drawMesh(S, Sk.color || '#3a3d5a'); list.push(piece);
    }
    if (list.length) ON.set(c, list);
  }
  function drop(c) { const L = ON.get(c); if (!L) return; for (const p of L) { gb.render.scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); } ON.delete(c); }
  gb.on('rebuild', (c) => { c.clothSeen = false; });
  gb.on('characterGone', (c) => drop(c));

  // after the pose (and the extras): pins follow the body, the cloth catches up
  gb.phase('camera', (dt) => {
    if (!wind.set && gb.weather && gb.weather.W) { const W = gb.weather.W, s = W.kind === 'storm' ? 5 : W.kind === 'rain' || W.kind === 'snow' ? 1.6 : 0.6; wind.x = s; wind.z = s * 0.4; }
    for (const c of gb.character.ALL) if (!c.clothSeen && c.nodes && c.state) { c.clothSeen = true; build(c); }
    const cam = gb.render.camera.position, h = Math.min(dt, 1 / 30);
    for (const [c, L] of ON) {
      if (c.off || !c.state) { for (const p of L) p.mesh.visible = false; continue; }
      const far = c.state.pos.distanceTo(cam) > 40;
      c.rig && c.rig.updateMatrixWorld(true);
      const caps = far ? null : capsules(c);
      for (const p of L) {
        p.mesh.visible = c.rig ? c.rig.visible !== false : true;
        pinPoints(c, p);
        if (far) { // rest: hang straight down from the pins
          const S = p.S, C = S.cols; for (let j = 0; j < S.rows; j++) for (let i = 0; i < C; i++) { const a = (j * C + i) * 3, q = p.pins[i]; S.p[a] = q.x; S.p[a + 1] = q.y - j * p.segL; S.p[a + 2] = q.z; } S.o.set(S.p);
        } else { const n = dt > 1 / 45 ? 2 : 1; for (let s = 0; s < n; s++) solve(p.S, p.pins, caps, h / n, 0.97); }
        upload(p);
      }
    }
  });
  return { ON, build, drop,
    kit: { cloth: (c) => (ON.get(c || (gb.hero && gb.hero.hero)) || []).map((p) => p.kind),
      clothWind: (x, z) => { wind.x = x || 0; wind.z = z || 0; wind.set = true; } } };
});
