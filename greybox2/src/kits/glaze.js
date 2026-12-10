/* GLAZE: a glazed-toy look. Every level piece becomes porcelain, glazed ceramic, enamel, brass, wood or leafy glaze in a
   warm named palette, each with a soft rim of light round its silhouette (a fresnel rim added to the standard
   material), so the world reads like painted figurines on a shelf. Picked from each piece's colour and shape: grey
   walls take the palette's wall colours (varied by place), floors and flat tops the pale glazes, browns turn to wood,
   greens to leaf glaze, steel greys to brass, bright marks (start, finish, keys, movers) keep their colour as enamel.
   Game file: "look": "glazed", or "glaze": { "palette": "town" | "coast" | "forest" | "ruins" | "home", "rim": 1 }.
   Kit: glazeMat(kind, colour) -> a shared material (porcelain, ceramic, enamel, brass, metal, wood, leaf, stone, glow);
   glazeLook(on, palette); glazeState(). Colours may be palette names (terracotta, teal, mustard ...) or CSS colours. */
GB.module('glaze', { needs: ['render', 'level'], uses: ['materials'] }, (gb) => {
  const L = gb.level;
  const PAL = { ivory: '#E9DFC8', terracotta: '#D46A4C', mustard: '#E8B84B', teal: '#387D78', moss: '#789C65', midnight: '#344B68',
    cream: '#F4EBD6', bone: '#D8CBB0', blush: '#E6A592', coral: '#E07F5F', rust: '#A9503A', clay: '#B9785A', honey: '#D99A3B',
    butter: '#F1D486', sage: '#A8BC93', fern: '#5E8450', pine: '#3F6447', mint: '#9CCDB8', sky: '#8FB8C9', lagoon: '#4E9AA0',
    ink: '#22313F', slate: '#5B6878', lilac: '#A592B5', plum: '#6E4A63', rose: '#C8707A', sand: '#E3CFA3', stone: '#B4ADA0',
    charcoal: '#3A3A40', white: '#FAF6EE', brass: '#C9A45A', copper: '#B8754A', ember: '#F2A65A', glow: '#9FF3E4' };
  // each region: wall colours, then [floor, flat tops, wood, leaf]
  const REGIONS = {
    town: { walls: ['terracotta', 'mustard', 'teal', 'ivory', 'coral', 'sage'], floor: 'sand', top: 'cream', wood: 'honey', leaf: 'moss' },
    coast: { walls: ['sky', 'ivory', 'lagoon', 'coral', 'white'], floor: 'sand', top: 'white', wood: 'clay', leaf: 'mint' },
    forest: { walls: ['moss', 'fern', 'clay', 'butter', 'pine'], floor: 'sage', top: 'bone', wood: 'rust', leaf: 'fern' },
    ruins: { walls: ['stone', 'lilac', 'slate', 'bone'], floor: 'stone', top: 'bone', wood: 'clay', leaf: 'sage' },
    home: { walls: ['teal', 'cream', 'mustard', 'terracotta', 'rose'], floor: 'clay', top: 'cream', wood: 'honey', leaf: 'moss' }
  };
  const gcfg = gb.config.glaze || {};
  const ST = { on: gb.config.look === 'glazed' || !!gb.config.glaze, palette: REGIONS[gcfg.palette] ? gcfg.palette : 'town', rim: gcfg.rim === undefined ? 1 : gcfg.rim, swapped: [] };
  const RIM = { value: ST.rim };
  const col = (c) => new T.Color(PAL[c] || c);
  function addRim(m, k, tint) {
    const rc = { value: new T.Color(tint || '#FFF4E0') };
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.uniforms.gzRim = RIM; sh.uniforms.gzRimK = { value: k }; sh.uniforms.gzRimCol = rc;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gzRim, gzRimK; uniform vec3 gzRimCol;')
        .replace('#include <opaque_fragment>', `float gzFr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
          outgoingLight += gzRimCol * gzFr * gzRim * gzRimK * (0.35 + 0.65 * diffuseColor.rgb);
          #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'glaze-rim';
    return m;
  }
  const KINDS = {
    porcelain: (c) => addRim(new T.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0 }), 0.32),
    ceramic: (c) => addRim(new T.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0 }), 0.28),
    enamel: (c) => addRim(new T.MeshStandardMaterial({ color: c, roughness: 0.22, metalness: 0.05 }), 0.24),
    brass: (c) => new T.MeshStandardMaterial({ color: c || col('brass'), roughness: 0.38, metalness: 0.85 }),
    metal: (c) => new T.MeshStandardMaterial({ color: c || col('charcoal'), roughness: 0.48, metalness: 0.7 }),
    wood: (c) => addRim(new T.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0 }), 0.2),
    leaf: (c) => addRim(new T.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0 }), 0.42, '#FFF0C8'),
    stone: (c) => addRim(new T.MeshStandardMaterial({ color: c, roughness: 0.86, metalness: 0 }), 0.18),
    glow: (c) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.4 })
  };
  const cache = new Map();
  function glazeMat(kind, c) {
    const key = kind + '|' + c;
    let m = cache.get(key);
    if (!m) { m = (KINDS[kind] || KINDS.porcelain)(c === undefined || c === null ? undefined : col(c)); m.name = 'glaze:' + key; cache.set(key, m); }
    return m;
  }
  // what a level mesh becomes, from its colour and shape
  const hsl = { h: 0, s: 0, l: 0 };
  function pick(mesh) {
    const m = mesh.material; if (!m || Array.isArray(m) || !m.color || m.transparent || m.isShaderMaterial) return null;
    if (L.mat(m.color.getHex()) !== m && !mesh.userData.look) return null;   // its own material already (water, glass, a texture)
    const R = REGIONS[ST.palette], c = m.color; c.getHSL(hsl);
    const p = mesh.geometry && mesh.geometry.parameters, P = mesh.position;
    const tall = p && p.height >= 2.2, flat = p && p.height <= 0.4;
    const h = Math.abs(Math.round(P.x * 7.3 + P.z * 3.1 + (p ? p.width * 1.7 + p.depth : 0)));
    if (mesh.userData.floor || (flat && p && Math.max(p.width, p.depth) > 30)) return ['ceramic', R.floor];
    if (hsl.s > 0.35 && hsl.l > 0.2) return ['enamel', '#' + c.getHexString()];                  // a bright mark keeps its colour
    if (hsl.s > 0.12 && hsl.h > 0.2 && hsl.h < 0.45) return ['leaf', R.leaf];                    // greens
    if (hsl.s > 0.12 && hsl.h > 0.04 && hsl.h < 0.14) return ['wood', R.wood];                   // browns
    if (hsl.l < 0.45 && hsl.s < 0.12 && !tall) return ['brass', 'brass'];                        // dark steel: trims, rails
    if (tall) return ['porcelain', R.walls[h % R.walls.length]];
    if (flat) return ['ceramic', R.top];
    return ['porcelain', R.walls[(h + 2) % R.walls.length]];
  }
  let REV = null;   // texture material -> its name (kits/materials), to glaze painted blocks by what they were painted
  const texName = (m) => { if (!gb.materials) return null; if (!REV) { REV = new Map(); for (const n of gb.materials.names()) { const q = gb.materials.material(n); if (q) REV.set(q, n); } } return REV.get(m) || null; };
  function dress(mesh) {
    if (!ST.on || !mesh) return;
    if (mesh.userData.glaze) { if (String(mesh.material && mesh.material.name).startsWith('glaze:')) return; delete mesh.userData.glaze; }   // painted again since
    const tn = texName(mesh.material); if (tn && BY_NAME[tn]) { byName(mesh, tn); return; }
    const k = pick(mesh); if (!k) return;
    mesh.userData.glaze = { was: mesh.material }; mesh.material = glazeMat(k[0], k[1]); ST.swapped.push(mesh);
  }
  function undress() { for (const mesh of ST.swapped) if (mesh.userData.glaze) { mesh.material = mesh.userData.glaze.was; delete mesh.userData.glaze; } ST.swapped.length = 0; }
  function apply() {
    undress(); if (!ST.on) return;
    for (const r of gb.placed()) if (r.spec && r.spec.material && r.handle) byName(r.handle.mesh, r.spec.material);
    for (const mesh of L.levelMeshes) dress(mesh);
  }
  // blocks, ramps and floors the game file (or the generator) gave a texture: the glaze that matches it
  const BY_NAME = { brick: ['porcelain', 'terracotta'], planks: ['wood', 0], wood: ['wood', 0], hedge: ['leaf', 0], grass: ['leaf', 0], meadow: ['leaf', 0], flowers: ['leaf', 0],
    metal: ['brass', 'brass'], stone: ['stone', 'stone'], cobble: ['stone', 'bone'], concrete: ['porcelain', 1], asphalt: ['stone', 'slate'], tiles: ['ceramic', 'cream'],
    carpet: ['porcelain', 'rose'], sand: ['ceramic', 'sand'], dirt: ['ceramic', 'clay'], soil: ['ceramic', 'clay'], snow: ['ceramic', 'white'], ice: ['enamel', 'sky'] };
  function byName(mesh, name) {
    const q = BY_NAME[name]; if (!q || !mesh || !mesh.isMesh || mesh.userData.glaze) return;
    const R = REGIONS[ST.palette], P = mesh.position;
    const c = q[1] === 0 ? (q[0] === 'wood' ? R.wood : R.leaf) : q[1] === 1 ? R.walls[Math.abs(Math.round(P.x * 7.3 + P.z * 3.1)) % R.walls.length] : q[1];
    mesh.userData.glaze = { was: mesh.material }; mesh.material = glazeMat(q[0], c); ST.swapped.push(mesh);
  }
  gb.placeHooks.post.push((spec, handle, built) => {
    if (!ST.on || !built || !built.material || !handle) return;
    byName(handle.mesh, built.material);
  });
  gb.on('levelMesh', (mesh) => { if (ST.on) dress(mesh); });
  gb.on('floor', (mesh) => { if (ST.on) dress(mesh); });   // the room floor is rebuilt when pools or pits change
  gb.on('started', () => { if (!ST.on) return; apply(); const sun = gb.render.sun; if (sun) sun.color.lerp(new T.Color('#fff1dc'), 0.5); });
  return { ST, glazeMat, kit: {
    glazeMat: (kind, c) => glazeMat(kind, c),
    glazeLook: (on, palette) => { ST.on = on !== false; if (palette && REGIONS[palette]) ST.palette = palette; apply(); return ST.on; },
    glazeState: () => ({ on: ST.on, palette: ST.palette, swapped: ST.swapped.length, kinds: Object.keys(KINDS), palettes: Object.keys(REGIONS) })
  } };
});
