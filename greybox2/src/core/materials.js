/* MATERIALS: floors and textures drawn in code (no picture files, so they work everywhere, artifacts too). Each is a
   16 x 16 pixel tile shown at 1 m, crisp like the owner's pixel games. Grass (three ways and with a flower), dirt,
   tilled soil, water and wood are the Sprouts tiles; the rest are drawn the same way: stone, cobble, brick, planks,
   tiles, carpet, asphalt, concrete, sand, snow, metal, hedge, ice.

   A material also gives the sound underfoot (grass, gravel, wood, metal, water, concrete).
     { "type": "box", "at": [...], "size": [...], "material": "brick" }     any block or ramp
     { "type": "floor", "area": [x0, z0, x1, z1], "material": "grass" }     the ground in an area (a flat skin on the floor)
     "floor": "grass"                                                         in the game file: the whole floor
     "look": "textured"   in the game file: everything gets a material from its colour and shape (walls brick,
                          pavements concrete, wood colour planks, green climbable hedge, dark metal ...), city
                          buildings, interiors and set pieces too; bright marks (start, finish, movers, coins) keep
                          their colours; the floor is grass unless "floor" says otherwise. "grey" (or no look) keeps the
                          plain greybox grid. kit.setLook('textured' | 'grey') changes it while playing.
   kit.materials() lists them, kit.paint(handleOrSpec, name) changes a placed block's material. */
GB.module('materials', { needs: ['render', 'level'], uses: ['sound'] }, (gb) => {
  const L = gb.level, T = THREE;
  const tile = (fn) => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); fn((col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); }); return c; };
  const speck = (p, cols, n, seed) => { let s = seed; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; const a = s % 16; s = (s * 1103515245 + 12345) & 0x7fffffff; p(cols[i % cols.length], a, s % 16, 1, 1); } };
  const grassV = [[[2, 3], [9, 6], [13, 12], [5, 11]], [[4, 5], [11, 2], [8, 13], [14, 8]], [[1, 9], [6, 1], [12, 5], [10, 12]]];
  const grass = (n) => tile((p) => {   // the Sprouts grass
    p('#58b858', 0, 0, 16, 16);
    grassV[n].forEach((q) => { p('#3c9848', q[0], q[1], 2, 1); p('#3c9848', q[0], q[1] - 1, 1, 1); });
    grassV[n].forEach((q) => p('#84d870', (q[0] + 7) % 15, (q[1] + 6) % 15, 1, 1));
    if (n === 2) { p('#ffffff', 7, 8, 3, 1); p('#ffffff', 8, 7, 1, 3); p('#f8d040', 8, 8, 1, 1); }
  });
  const DRAW = {
    grass: () => grass(0), meadow: () => grass(1), flowers: () => grass(2),
    dirt: () => tile((p) => { p('#d8b878', 0, 0, 16, 16); [[2, 2], [10, 4], [6, 9], [13, 12], [3, 13]].forEach((q) => p('#b89858', q[0], q[1], 2, 1)); [[7, 2], [12, 8], [2, 7]].forEach((q) => p('#f0d8a0', q[0], q[1], 1, 1)); }),
    soil: () => tile((p) => { p('#8a5a3a', 0, 0, 16, 16); [3, 8, 13].forEach((y, i) => { p('#6e4428', i * 2, y, 9, 1); p('#6e4428', i * 2 + 11, y, 4, 1); }); [[5, 1], [12, 6], [3, 11]].forEach((q) => p('#a87850', q[0], q[1], 1, 1)); }),
    water: () => tile((p) => { p('#3888e0', 0, 0, 16, 16); [[1, 3], [9, 7], [4, 12]].forEach((q) => { p('#78b8f8', q[0] % 13, q[1], 4, 1); p('#a8d8ff', (q[0] + 1) % 13, q[1], 1, 1); }); }),
    wood: () => tile((p) => { p('#c89860', 0, 0, 16, 16); p('#a87848', 0, 7, 16, 1); p('#a87848', 0, 15, 16, 1); p('#a87848', 5, 0, 1, 7); p('#a87848', 12, 8, 1, 7); p('#e0b880', 1, 1, 3, 1); p('#e0b880', 7, 9, 3, 1); }),
    planks: () => tile((p) => { p('#9a6a40', 0, 0, 16, 16); for (const y of [3, 7, 11, 15]) p('#6e4a2a', 0, y, 16, 1); [[4, 0], [11, 4], [2, 8], [9, 12]].forEach((q) => p('#6e4a2a', q[0], q[1], 1, 3)); speck(p, ['#b07a4c', '#86593a'], 8, 7); }),
    plaster: () => tile((p) => { p('#f4f1ea', 0, 0, 16, 16); speck(p, ['#e6e2d8', '#ebe7de', '#fbf9f4'], 22, 9); }),
    shingles: () => tile((p) => { p('#ececec', 0, 0, 16, 16); for (let y = 0; y < 16; y += 4) { p('#a8a8a8', 0, y + 3, 16, 1); p('#c8c8c8', 0, y + 2, 16, 1); for (let x = (y / 4) % 2 ? 2 : 6; x < 16; x += 8) p('#a8a8a8', x, y, 1, 3); } }),
    logs: () => tile((p) => { p('#e4d6c4', 0, 0, 16, 16); for (let y = 0; y < 16; y += 4) { p('#b09a80', 0, y + 3, 16, 1); p('#f0e6d8', 0, y, 16, 1); } speck(p, ['#c8b8a0', '#d4c4ae'], 12, 4); }),
    rock: () => tile((p) => { p('#8c8478', 0, 0, 16, 16); [[0, 3, 7], [6, 9, 10], [2, 14, 6], [10, 5, 6]].forEach((q) => p('#6a6258', q[0], q[1], q[2], 1)); [[4, 0, 4], [12, 6, 4], [8, 10, 4]].forEach((q) => p('#6a6258', q[0], q[1], 1, q[2])); [[1, 1, 3], [9, 7, 3], [11, 12, 4]].forEach((q) => p('#a69e90', q[0], q[1], q[2], 1)); speck(p, ['#7a7268', '#9a9284', '#857d70'], 16, 5); }),
    stone: () => tile((p) => { p('#8f949a', 0, 0, 16, 16); p('#6c7177', 0, 7, 16, 1); p('#6c7177', 0, 15, 16, 1); p('#6c7177', 7, 0, 1, 7); p('#6c7177', 15, 8, 1, 7); p('#6c7177', 3, 8, 1, 7); p('#a9aeb4', 1, 1, 4, 1); p('#a9aeb4', 9, 9, 3, 1); speck(p, ['#7f848a', '#9ca1a7'], 10, 3); }),
    cobble: () => tile((p) => { p('#5d6268', 0, 0, 16, 16); [[1, 1, 5, 4], [7, 1, 7, 4], [1, 6, 4, 4], [6, 6, 5, 4], [12, 6, 3, 4], [1, 11, 6, 4], [8, 11, 7, 4]].forEach((q) => { p('#8a8f96', q[0], q[1], q[2], q[3]); p('#a2a7ad', q[0], q[1], q[2] - 1, 1); }); }),
    brick: () => tile((p) => { p('#a85a44', 0, 0, 16, 16); for (let r = 0; r < 4; r++) { p('#d8cfc4', 0, r * 4 + 3, 16, 1); const off = r % 2 ? 4 : 0; for (let c = 0; c < 3; c++) p('#d8cfc4', (off + c * 8) % 16, r * 4, 1, 3); } speck(p, ['#b8694f', '#94503c'], 10, 11); }),
    tiles: () => tile((p) => { p('#e4e6e8', 0, 0, 16, 16); p('#c9ccd0', 0, 0, 8, 8); p('#c9ccd0', 8, 8, 8, 8); p('#b0b4b9', 0, 15, 16, 1); p('#b0b4b9', 15, 0, 1, 16); p('#b0b4b9', 0, 7, 16, 1); p('#b0b4b9', 7, 0, 1, 16); }),
    carpet: () => tile((p) => { p('#7a3b4a', 0, 0, 16, 16); p('#9a5060', 0, 0, 16, 1); p('#9a5060', 0, 0, 1, 16); for (let i = 2; i < 16; i += 4) { p('#c9a050', i, i, 2, 2); p('#5e2c38', (i + 8) % 16, i, 2, 2); } }),
    asphalt: () => tile((p) => { p('#43474d', 0, 0, 16, 16); speck(p, ['#565b62', '#373a3f', '#5f646a'], 22, 5); }),
    concrete: () => tile((p) => { p('#b3b6ba', 0, 0, 16, 16); p('#9ea2a6', 0, 15, 16, 1); p('#9ea2a6', 15, 0, 1, 16); speck(p, ['#a5a9ad', '#c2c5c8'], 14, 9); }),
    sand: () => tile((p) => { p('#e6cf94', 0, 0, 16, 16); speck(p, ['#d4bb7e', '#f2e0ae', '#cfb070'], 18, 13); }),
    snow: () => tile((p) => { p('#eef3f8', 0, 0, 16, 16); speck(p, ['#dbe5ef', '#ffffff', '#cfdcea'], 14, 17); }),
    ice: () => tile((p) => { p('#a9d8f0', 0, 0, 16, 16); p('#d8f0ff', 2, 3, 6, 1); p('#d8f0ff', 9, 10, 5, 1); p('#86c0e0', 4, 12, 3, 1); p('#86c0e0', 11, 4, 3, 1); }),
    metal: () => tile((p) => { p('#8d959e', 0, 0, 16, 16); for (let y = 1; y < 16; y += 4) for (let x = (y % 8 === 1 ? 1 : 3); x < 16; x += 4) { p('#a7afb8', x, y, 2, 1); p('#727a83', x, y + 1, 2, 1); } p('#6b737b', 0, 15, 16, 1); }),
    hedge: () => tile((p) => { p('#2c7848', 0, 0, 16, 16); p('#1c5038', 0, 12, 16, 4); speck(p, ['#3c9858', '#60c070', '#1c5038'], 24, 21); }),
    lava: () => tile((p) => { p('#c8401c', 0, 0, 16, 16); speck(p, ['#f08030', '#f8d858', '#8a2810'], 20, 23); })
  };
  const SURFACE = { grass: 'grass', meadow: 'grass', flowers: 'grass', hedge: 'grass', dirt: 'gravel', soil: 'gravel', rock: 'concrete', plaster: 'concrete', shingles: 'wood', logs: 'wood', sand: 'gravel', snow: 'gravel', cobble: 'gravel',
    wood: 'wood', planks: 'wood', carpet: 'wood', metal: 'metal', water: 'water' };
  const MATS = {};
  function material(name) {
    if (MATS[name]) return MATS[name];
    if (!DRAW[name]) return null;
    const t = new T.CanvasTexture(DRAW[name]());
    t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.NearestFilter; t.minFilter = T.NearestMipmapLinearFilter; t.colorSpace = T.SRGBColorSpace;
    const m = new T.MeshStandardMaterial({ map: t, roughness: name === 'ice' || name === 'water' ? 0.25 : name === 'metal' ? 0.5 : 0.95, metalness: name === 'metal' ? 0.3 : 0 });
    if (name === 'lava') { m.emissive = new T.Color(0x5a1400); m.emissiveMap = t; }
    MATS[name] = m;
    return m;
  }
  function paint(h, name) {   // a placed block or ramp ({ mesh, solid }): its look and the sound underfoot
    const m = material(name); if (!m || !h || !h.mesh) return false;
    h.mesh.material = m;
    if (h.solid) h.solid.surface = SURFACE[name] || 'concrete';
    gb.emit('levelMesh', h.mesh);
    return true;
  }
  // blocks and ramps take "material"
  for (const type of ['box', 'ramp']) {
    const def = gb.things(type); if (!def) continue;
    const place = def.place;
    def.place = (s) => { const h = place(s); if (s.material) paint(h, s.material); return h; };
    def.fields = Object.assign({}, def.fields, { material: Object.keys(DRAW) });
  }
  // On hills a floor area is a skin laid over the land, a vertex every metre. Ground-level skins are tinted by the
  // land: sandy near the water, bare rock where it is steep.
  function drape(x0, z0, x1, z1, lift, tint) {
    const nx = Math.max(1, Math.ceil(x1 - x0)), nz = Math.max(1, Math.ceil(z1 - z0)), pos = [], uv = [], col = [], idx = [], steep = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = Math.min(x1, x0 + i), z = Math.min(z1, z0 + j), h = L.heightAt(x, z);
      pos.push(x, h + lift, z); uv.push(x, -z);
      if (tint) {
        const g = L.gradAt(x, z), sl = Math.hypot(g[0], g[1]), rock = smooth(clamp((sl - 0.55) / 0.5, 0, 1)), sand = 1 - smooth(clamp((h - L.WATER_Y - 0.1) / 0.9, 0, 1));
        let r = 1, gg = 1, b = 1;
        r = lerp(r, 1.25, sand); gg = lerp(gg, 1.12, sand); b = lerp(b, 0.62, sand);
        r = lerp(r, 1.08, rock); gg = lerp(gg, 0.9, rock); b = lerp(b, 0.82, rock);   // grass going to earth at the foot of the rock
        col.push(r, gg, b); steep.push(L.terrain.water && h < L.WATER_Y + 0.3 ? 0 : rock);   // under the water the banks stay as they are
      }
    }
    const W = nx + 1, rockIdx = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
      (tint && steep[a] + steep[b] + steep[c] + steep[d] > 2 ? rockIdx : idx).push(a, c, b, b, c, d);   // steep squares are bare rock
    }
    const flat = idx.length; for (const v of rockIdx) idx.push(v);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (tint) geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    if (tint && rockIdx.length) { geo.addGroup(0, flat, 0); geo.addGroup(flat, rockIdx.length, 1); }
    return geo;
  }
  const TINTED = {};
  function tinted(name) {
    if (TINTED[name]) return TINTED[name];
    const m = (material(name) || material('grass')).clone(); m.vertexColors = true;
    return (TINTED[name] = m);
  }
  // when the land changes, floor areas already down are laid over it again
  gb.on('terrain', () => {
    for (const r of gb.placed()) if (r.spec.type === 'floor' && r.handle && r.handle.mesh) {
      const def = gb.things('floor'), h = r.handle;
      def.remove(h, r.spec); Object.assign(h, def.place(r.spec));   // the same handle, a new skin
    }
  });
  // a floor area: a flat skin just above the ground, and its sound underfoot
  function floor(s) {
    const [x0, z0, x1, z1] = s.area || [-5, -5, 5, 5], m = material(s.material || 'grass'), y = (s.y || 0) + 0.004 + (s.layer || 0) * 0.002;
    let geo, mesh;
    if (L.terrain && L.terrain.on && !s.y) { geo = drape(x0, z0, x1, z1, y + 0.02, (s.layer || 0) <= 0); mesh = new T.Mesh(geo, geo.attributes.color ? (geo.groups.length ? [tinted(s.material || 'grass'), tinted('rock')] : tinted(s.material || 'grass')) : (m || material('grass'))); }
    else {
      geo = new T.PlaneGeometry(x1 - x0, z1 - z0); geo.rotateX(-Math.PI / 2);
      const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0), uv.getY(i) * (z1 - z0));
      mesh = new T.Mesh(geo, m || material('grass')); mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    }
    mesh.receiveShadow = true; mesh.userData.floorArea = { x0, z0, x1, z1, material: s.material || 'grass', y: s.y || 0, layer: s.layer || 0 };
    gb.render.scene.add(mesh); L.levelMeshes.push(mesh);
    let region = null;
    if (gb.sound && gb.sound.SURF_REGIONS) { region = { x0, z0, x1, z1, surface: SURFACE[s.material] || 'concrete' }; gb.sound.SURF_REGIONS.push(region); }
    return { mesh, region };
  }
  gb.thing('floor', { label: 'Floor', fields: { material: Object.keys(DRAW) }, place: (s) => floor(s), remove: (h) => { if (h.region && gb.sound) { const q = gb.sound.SURF_REGIONS.indexOf(h.region); if (q >= 0) gb.sound.SURF_REGIONS.splice(q, 1); } const j = L.levelMeshes.indexOf(h.mesh); if (j >= 0) L.levelMeshes.splice(j, 1); gb.render.dispose(h.mesh); } });
  // ---- the look: every level mesh in a material picked from its colour and shape
  const BY_COLOR = { 0x9aa0a7: 'concrete', 0xbcc1c7: 'concrete', 0x7b8189: 'metal', 0xc7ab8a: 'planks', 0x8fa6ba: 'tiles', 0x86a873: 'hedge', 0x9c8466: 'cobble', 0x8c9299: 'cobble',
    0xb0b5bb: 'concrete', 0xa7ad9b: 'grass', 0x9e978a: 'dirt', 0xb4baa8: 'meadow', 0x8f949a: 'metal', 0x9a9389: 'stone', 0x8a8f96: 'stone', 0x7fae5a: 'grass', 0xd9c48f: 'sand', 0xc4ccd4: 'concrete', 0x9fa8b3: 'concrete', 0x8d949c: 'stone', 0x7d8a96: 'stone', 0x9a8f84: 'stone', 0x8b6f4e: 'planks', 0xb9b1a3: 'brick', 0x9a6a5a: 'brick' };
  const LOOK = { on: false, swapped: [] };
  function pick(mesh) {
    const m = mesh.material; if (!m || !m.color || Array.isArray(m)) return null;
    const hex = m.color.getHex(), c = m.color, sat = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
    if (L.mat(hex) !== m) return null;                       // already its own material (a texture, glass, water ...)
    const p = mesh.geometry && mesh.geometry.parameters, tall = p && p.height >= 3 && Math.max(p.width, p.depth) >= 3, flat = p && p.height <= 0.35 && Math.max(p.width || 0, p.depth || 0) >= 2;
    if (BY_COLOR[hex] && !(tall && BY_COLOR[hex] === 'concrete')) return BY_COLOR[hex];
    if (sat > 0.22) return null;                             // a bright mark: start, finish, movers, keys
    return tall ? 'brick' : flat ? 'concrete' : 'concrete';
  }
  function dressMesh(mesh) {
    if (!LOOK.on || !mesh || mesh.userData.look) return;
    const name = pick(mesh); if (!name) return;
    mesh.userData.look = { was: mesh.material }; mesh.material = material(name); LOOK.swapped.push(mesh);
  }
  function setLook(look) {
    LOOK.on = look === 'textured';
    if (LOOK.on) for (const mesh of L.levelMeshes) dressMesh(mesh);
    else { for (const mesh of LOOK.swapped) if (mesh.userData.look) { mesh.material = mesh.userData.look.was; delete mesh.userData.look; } LOOK.swapped.length = 0; }
    return LOOK.on ? 'textured' : 'grey';
  }
  gb.on('levelMesh', (mesh) => { if (LOOK.on) dressMesh(mesh); });
  if (gb.config.look === 'textured') LOOK.on = true;
  // the whole floor, from the game file
  gb.on('started', () => {
    for (const mesh of L.levelMeshes) dressMesh(mesh);   // what was built before the look was read
    const f = gb.config.floor || (LOOK.on ? 'grass' : null); if (!f) return;
    const r = L.room;
    gb.place({ type: 'floor', area: [r.x0, r.z0, r.x1, r.z1], material: typeof f === 'string' ? f : f.material, layer: -1 }, { record: false });
  });
  return { material, paint, setLook, SURFACE, names: () => Object.keys(DRAW),
    kit: { materials: () => Object.keys(DRAW), setLook: (look) => setLook(look), gameLook: () => (LOOK.on ? 'textured' : 'grey'), paint: (h, name) => { const r = gb.placed().find((q) => q.spec === h || q.handle === h); if (r) r.spec.material = name; return paint(r ? r.handle : h, name); } } };
});
