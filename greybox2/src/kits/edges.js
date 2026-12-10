/* EDGES: glowing stage edges, so on a phone she always knows where the drop is. Every block top that stands well above
   what lies beyond it gets a thin glowing strip along the sides that drop away (the side against a wall or a neighbouring
   block of the same height stays dark). Strips glow brighter as she nears them and pulse a little. Rebuilt when the level
   changes. Found by stepping along each top's edges and asking the level for the ground just outside.
   Game file: "edges": true | false | { "drop": 2.5, "color": "#ffcf3a", "min": 1.2 }. Without it, edges glow on the map
   kinds made of drops (skycourse, obstacle, rooftops, tower, lanes). Kit: edgeGlow(on), edgeRuns() -> number of strips. */
GB.module('edges', { needs: ['render', 'level'], uses: ['hero', 'levelgen'] }, (gb) => {
  const AUTO = new Set(['skycourse', 'obstacle', 'rooftops', 'tower', 'lanes']);
  const cfg = gb.config.edges;
  const O = Object.assign({ drop: 2.5, color: '#ffcf3a', min: 1.2 }, typeof cfg === 'object' && cfg ? cfg : {});
  const autoOn = () => [].concat(gb.config.generate || []).some((g) => g && AUTO.has(g.kind));
  const ST = { on: cfg === undefined ? null : !!cfg, runs: [], dirty: true, t: 0, sig: '' };
  const isOn = () => (ST.on === null ? autoOn() : ST.on);
  const L = gb.level;
  const MAX = 4000;
  const geo = new T.BoxGeometry(1, 1, 1);
  const mat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const mesh = new T.InstancedMesh(geo, mat, MAX);
  mesh.count = 0; mesh.frustumCulled = false; mesh.userData.noCut = true; mesh.castShadow = mesh.receiveShadow = false;
  mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  gb.render.scene.add(mesh);
  const base = new T.Color(O.color), tmp = new T.Color(), M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), Sc = new T.Vector3();

  // A drop just outside the point (x, z) from a top at height y?
  const drops = (x, z, y) => y - L.groundAt(x, z, y + 50, 0, 0).y > O.drop;   // the highest thing just outside (a wall or level neighbour is no drop)
  function build() {
    ST.dirty = false; ST.runs = [];
    if (isOn()) {
      for (const s of L.solids) {
        if (s.ramp || L.moverUnder(s) || (s.mesh && s.mesh.visible === false)) continue;
        const w = s.x1 - s.x0, d = s.z1 - s.z0, y = s.y1;
        if (w < O.min || d < O.min || w * d > 3600) continue;
        // four sides: [start x, start z, along x, along z, length, outward x, outward z]
        const sides = [[s.x0, s.z0, 1, 0, w, 0, -1], [s.x0, s.z1, 1, 0, w, 0, 1], [s.x0, s.z0, 0, 1, d, -1, 0], [s.x1, s.z0, 0, 1, d, 1, 0]];
        for (const q of sides) {
          const n = Math.max(1, Math.round(q[4] / 0.5)), stepL = q[4] / n;
          let from = -1;
          for (let i = 0; i <= n; i++) {
            const a = (i + 0.5) * stepL, x = q[0] + q[2] * a + q[5] * 0.2, z = q[1] + q[3] * a + q[6] * 0.2;
            const open = i < n && drops(x, z, y);
            if (open && from < 0) from = i;
            if (!open && from >= 0) {
              const a0 = from * stepL, a1 = i * stepL, m = (a0 + a1) / 2;
              ST.runs.push({ x: q[0] + q[2] * m + q[5] * 0.03, z: q[1] + q[3] * m + q[6] * 0.03, y: y + 0.03, len: a1 - a0, alongX: q[2] === 1, lit: 0 });
              from = -1;
            }
          }
        }
        if (ST.runs.length >= MAX) break;
      }
    }
    ST.runs.length = Math.min(ST.runs.length, MAX);
    ST.runs.forEach((r, i) => {
      Sc.set(r.alongX ? r.len + 0.08 : 0.08, 0.06, r.alongX ? 0.08 : r.len + 0.08);
      M4.compose(V.set(r.x, r.y, r.z), Q, Sc); mesh.setMatrixAt(i, M4);
    });
    mesh.count = ST.runs.length; mesh.instanceMatrix.needsUpdate = true;
  }
  const signature = () => L.solids.length + ':' + L.solids.reduce((a, s) => a + s.y1 * 3 + s.x0 + s.z1, 0).toFixed(1);
  for (const e of ['placed', 'terrain', 'generated']) gb.on(e, () => { ST.dirty = true; });
  gb.phase('ui', (dt, t) => {
    if ((ST.t -= dt) <= 0) { ST.t = 1; const s = signature(); if (s !== ST.sig) { ST.sig = s; ST.dirty = true; } }
    if (ST.dirty) build();
    if (!mesh.count) return;
    const h = gb.hero && gb.hero.hero, P = h && h.state.pos;
    const pulse = 0.75 + Math.sin(t * 3) * 0.12;
    for (let i = 0; i < mesh.count; i++) {
      const r = ST.runs[i];
      let near = 0;
      if (P && Math.abs(P.y - r.y) < 2.5) {
        const dx = r.alongX ? Math.max(0, Math.abs(P.x - r.x) - r.len / 2) : P.x - r.x, dz = r.alongX ? P.z - r.z : Math.max(0, Math.abs(P.z - r.z) - r.len / 2);
        near = Math.max(0, 1 - Math.hypot(dx, dz) / 3);
      }
      r.lit += (near - r.lit) * Math.min(1, dt * 8);
      tmp.copy(base).multiplyScalar(pulse + r.lit * 1.4);
      mesh.setColorAt(i, tmp);
    }
    mesh.instanceColor.needsUpdate = true;
  });
  return { ST, kit: { edgeGlow: (v) => { ST.on = v === undefined ? true : !!v; ST.dirty = true; }, edgeRuns: () => mesh.count } };
});
