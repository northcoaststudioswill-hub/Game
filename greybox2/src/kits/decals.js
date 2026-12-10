/* DECALS: flat marks on the ground in one ring buffer (one draw call, the oldest fade and give way): footprints in
   snow, sand and mud (anyone walking leaves them: on snow floors, sand, mud and dirt, and everywhere while it snows),
   scorch marks where bombs and blasts land, splats. Game file: "decals": { "prints": "auto" | "always" | "never", "max": 600 }.
   Kit: decal(x, z, opts) with opts { size, color, yaw, life, shape: 'print' | 'round' }, decalCount(). */
GB.module('decals', { needs: ['render', 'level', 'character'], uses: ['weather'] }, (gb) => {
  const cfg = Object.assign({ prints: 'auto', max: 600 }, gb.config.decals || {});
  const N = cfg.max, L = gb.level;
  // a footprint shape (an oval with a heel) and a round splat, both flat
  const printGeo = new T.CircleGeometry(0.5, 12); printGeo.scale(0.55, 1, 1); printGeo.rotateX(-Math.PI / 2);
  const roundGeo = new T.CircleGeometry(0.5, 16); roundGeo.rotateX(-Math.PI / 2);
  const mk = (geo) => { const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), N);
    m.count = 0; m.frustumCulled = false; m.renderOrder = 1; m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); m.userData.noCut = true; gb.render.scene.add(m); return m; };
  const MESH = { print: mk(printGeo), round: mk(roundGeo) };
  const LIST = { print: [], round: [] };
  const m4 = new T.Matrix4(), q = new T.Quaternion(), vP = new T.Vector3(), vS = new T.Vector3(), up = new T.Vector3(0, 1, 0), col = new T.Color();
  let dirty = true;
  function decal(x, z, o) {
    o = o || {};
    const shape = o.shape === 'round' ? 'round' : 'print', Lst = LIST[shape];
    const y = (o.y != null ? o.y : L.base ? L.base(x, z) : 0) + 0.015;
    const d = { x, y, z, yaw: o.yaw || 0, size: o.size || 0.28, color: new T.Color(o.color || '#3a3530'), life: o.life || 40, t: 0 };
    Lst.push(d); if (Lst.length > N) Lst.shift();
    dirty = true; return d;
  }
  // footprints: on floors made of something soft, or anywhere while it snows
  const SOFT = { snow: '#9fb0c8', sand: '#a08460', mud: '#3a2a1c', dirt: '#4a3a2a' };
  let floors = [], floorT = 0;
  function softAt(x, z) {
    if (cfg.prints === 'never' || cfg.prints === false) return null;
    if (cfg.prints === 'always') return '#2a2520';
    const W = gb.weather && gb.weather.W; if (W && W.kind === 'snow' && W.mix > 0.5) return SOFT.snow;
    for (const f of floors) if (x >= f.a[0] && x <= f.a[2] && z >= f.a[1] && z <= f.a[3]) return SOFT[f.m];
    const tr = gb.config.terrain, biome = (gb.config.generate && gb.config.generate.biome) || (tr && tr.biome);
    if (biome === 'snowy' || biome === 'tundra') return SOFT.snow;
    if (biome === 'desert' || biome === 'beach') return SOFT.sand;
    return null;
  }
  let side = 0;
  gb.on('footfall', (pos, w) => {
    const c = softAt(pos.x, pos.z); if (!c) return;
    let yaw = 0, best = 1.4;   // the walker's heading, from whoever is standing there
    for (const ch of gb.character.ALL) { if (!ch.state) continue; const d = Math.hypot(ch.state.pos.x - pos.x, ch.state.pos.z - pos.z); if (d < best) { best = d; yaw = ch.state.yaw; } }
    side = 1 - side;
    decal(pos.x, pos.z, { yaw, size: 0.22 * Math.cbrt(w || 1), color: c, life: 30, y: pos.y - 0.02 });
  });
  // scorch marks where blasts land
  gb.on('blast', (x, z, r) => decal(x, z, { shape: 'round', size: (r || 1.5) * 1.2, color: '#1a1614', life: 60 }));

  gb.phase('react', (dt) => {
    floorT -= dt; if (floorT <= 0) { floorT = 2; floors = gb.placed().map((r) => r.spec).filter((s) => s.type === 'floor' && SOFT[s.material] && s.area).map((s) => ({ a: s.area, m: s.material })); }
    for (const k of Object.keys(LIST)) { const Lst = LIST[k]; let cut = 0; for (const d of Lst) { d.t += dt; if (d.t > d.life) cut++; } if (cut) { Lst.splice(0, cut); dirty = true; } }
  });
  gb.render.beforeDraw(() => {
    for (const k of Object.keys(LIST)) {
      const m = MESH[k], Lst = LIST[k];
      for (let i = 0; i < Lst.length; i++) {
        const d = Lst[i], fade = Math.min(1, (d.life - d.t) / 6);
        q.setFromAxisAngle(up, d.yaw); vP.set(d.x, d.y, d.z); vS.set(d.size * 2 * fade, 1, d.size * 2 * fade);
        m4.compose(vP, q, vS); m.setMatrixAt(i, m4); m.setColorAt(i, col.copy(d.color));
      }
      m.count = Lst.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    dirty = false;
  });
  return { LIST, decal, softAt, kit: { decal: (x, z, o) => decal(x, z, o), decalCount: () => ({ prints: LIST.print.length, round: LIST.round.length }) } };
});
