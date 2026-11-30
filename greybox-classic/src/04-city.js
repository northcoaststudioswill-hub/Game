  /* ---------------------------------------------------------------- CITY
     A greybox modern city east of the training yard (x 40 to 140). Same rules as the yard: grey blocks, one grid
     tile = 1 m, green = climbable. Every piece is built inside piece(kind, name, ...), which puts its meshes in one
     group named "kind:name" and lists it in CITY.pieces, so each block can later be swapped for real art without
     touching its collision (the solids stay where they are).
       Streets: an avenue at x 40-49, Middle Street at x 81-89, East Street at x 121-129, Cross Street at z -6 to 2.
       Blocks: Downtown (north-west), Back alley and parking (south-west), Park (north-east),
               Construction site (south-east), Skyline row (the east edge). */
  const CITY = { pieces: [], districts: [] };
  const PAVE = 0xb0b5bb, ASPHALT_PAINT = 0xe6e2d3, PARK = 0xa7ad9b, DIRT = 0x9e978a, CANOPY = 0xb4baa8;
  const CAR_COLS = [0x8a96a3, 0xa39a8a, 0x7d8790, 0xb0a79a, 0x96a39a];
  const TL_MAT = { ns: new T.MeshBasicMaterial({ color: 0x3ccf6a }), ew: new T.MeshBasicMaterial({ color: 0xe24b3b }) };   // lamps for each direction (CITY LIFE runs them)
  const PIECE_SURF = { 'fire escape': 'metal', car: 'metal', truck: 'metal', containers: 'metal', crane: 'metal', 'traffic light': 'metal', 'street lamp': 'metal',
    'bus stop': 'metal', hydrant: 'metal', fence: 'metal', materials: 'metal', bench: 'wood', plank: 'wood', bandstand: 'wood', playground: 'wood', tree: 'wood' };
  COLOR_SURF[PARK] = 'grass'; COLOR_SURF[DIRT] = 'gravel';
  function piece(kind, name, fn) {
    const before = levelMeshes.length;
    BUILD_SURF = PIECE_SURF[kind] || null;
    try { fn(); } finally { BUILD_SURF = null; }
    const g = new T.Group();
    g.name = kind + ':' + name; g.userData = { kind, name };
    scene.add(g);
    for (const m of levelMeshes.slice(before)) g.attach(m);
    CITY.pieces.push(g);
    return g;
  }
  // Paint and other flat or see-through details: a mesh with no collider.
  function deco(x, y, z, w, h, d, color) {
    const m = addMesh(new T.BoxGeometry(w, h, d), color);
    m.position.set(x, y + h / 2, z); m.castShadow = false;
    return m;
  }
  // Many identical paint marks in one draw call: [[x, z, w, d], ...] at road level.
  function paint(name, marks, color) {
    piece('paint', name, () => {
      const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color, roughness: 0.9 }), marks.length);
      const M4 = new T.Matrix4(), q = new T.Quaternion();
      marks.forEach(([x, z, w, d], i) => im.setMatrixAt(i, M4.compose(new T.Vector3(x, 0.006, z), q, new T.Vector3(w, 0.012, d))));
      im.receiveShadow = true;
      scene.add(im); levelMeshes.push(im);
    });
  }
  // A building on its block (base at pavement height). o.color, o.parapet, o.pipes: faces with a green climbing
  // pipe ('n', 's', 'e', 'w' with an offset along the face), o.balconies: faces with a balcony every floor.
  function building(name, x0, z0, x1, z1, h, o) {
    o = o || {};
    return piece('building', name, () => {
      const y = 0.15, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, top = y + h, t = 0.3, ph = o.parapet === undefined ? 0.5 : o.parapet;
      box(cx, y, cz, w, h, d, o.color || GREY);
      if (ph > 0) {   // a low wall round the roof
        box(cx, top, z0 + t / 2, w, ph, t, DARK); box(cx, top, z1 - t / 2, w, ph, t, DARK);
        box(x0 + t / 2, top, cz, t, ph, d - 2 * t, DARK); box(x1 - t / 2, top, cz, t, ph, d - 2 * t, DARK);
      }
      for (const [f, at] of o.pipes || []) {   // drainpipes you can climb all the way to the roof
        const hh = top + ph - y;
        if (f === 's') box(x0 + at, y, z0 - 0.09, 0.9, hh, 0.18, CLIMB, true);
        if (f === 'n') box(x0 + at, y, z1 + 0.09, 0.9, hh, 0.18, CLIMB, true);
        if (f === 'w') box(x0 - 0.09, y, z0 + at, 0.18, hh, 0.9, CLIMB, true);
        if (f === 'e') box(x1 + 0.09, y, z0 + at, 0.18, hh, 0.9, CLIMB, true);
      }
      for (const f of o.balconies || []) {   // a balcony slab every floor, to land on and rest
        for (let fy = y + 3.5; fy < top - 1.5; fy += 3.5) {
          if (f === 's') box(cx, fy, z0 - 0.45, Math.min(4, w - 2), 0.2, 0.9, LIGHT);
          if (f === 'n') box(cx, fy, z1 + 0.45, Math.min(4, w - 2), 0.2, 0.9, LIGHT);
          if (f === 'w') box(x0 - 0.45, fy, cz, 0.9, 0.2, Math.min(4, d - 2), LIGHT);
          if (f === 'e') box(x1 + 0.45, fy, cz, 0.9, 0.2, Math.min(4, d - 2), LIGHT);
        }
      }
      for (const [rx, rz, kind] of o.roof || []) roofProp(x0 + rx, top, z0 + rz, kind);
      if (o.door) {   // a dark doorway on the street side (paint only: the buildings are solid)
        const [f, at] = o.door;
        if (f === 's') deco(x0 + at, y, z0 - 0.03, 1.6, 2.4, 0.06, 0x5d636a);
        if (f === 'n') deco(x0 + at, y, z1 + 0.03, 1.6, 2.4, 0.06, 0x5d636a);
        if (f === 'w') deco(x0 - 0.03, y, z0 + at, 0.06, 2.4, 1.6, 0x5d636a);
        if (f === 'e') deco(x1 + 0.03, y, z0 + at, 0.06, 2.4, 1.6, 0x5d636a);
      }
    });
  }
  function roofProp(x, y, z, kind) {
    if (kind === 'ac') box(x, y, z, 2, 1.2, 1.4, LIGHT);                       // air-conditioning unit
    if (kind === 'vent') box(x, y, z, 0.8, 0.9, 0.8, DARK);
    if (kind === 'access') { box(x, y, z, 2.6, 2.6, 2.6, GREY); deco(x, y, z + 1.33, 1, 2.1, 0.06, 0x5d636a); }   // stair hut
    if (kind === 'antenna') { box(x, y, z, 0.25, 7, 0.25, DARK); deco(x, y + 5, z, 1.6, 0.08, 0.08, DARK); }
    if (kind === 'tank') {   // water tower on legs: climb the legs or jump to the tank
      for (const [lx, lz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) box(x + lx, y, z + lz, 0.2, 2.4, 0.2, DARK);
      box(x, y + 2.4, z, 2.6, 2.8, 2.6, WARM);
      box(x, y + 5.2, z, 1.6, 0.6, 1.6, WARM);
    }
    if (kind === 'helipad') deco(x, y + 0.01, z, 6, 0.02, 6, ASPHALT_PAINT);
  }
  // A fire escape: switchback stairs up a wall, landings at each end. face = which wall it hangs on.
  function fireEscape(name, x, z, face, floors) {
    piece('fire escape', name, () => {
      const run = 4, lw = 1.2, lane = 1.1, rise = 3, y = 0.15;
      for (let i = 0; i < floors; i++) {
        const yb = y + i * rise, up = i % 2 === 0;   // even flights climb one way on the outer lane, odd ones back on the inner lane
        if (face === 's' || face === 'n') {   // runs along x
          const out = face === 's' ? -1 : 1, zl = z + out * (up ? lane * 1.5 : lane * 0.5);
          ramp(x + lw + run / 2, yb, zl, lane, rise, run, up ? '+x' : '-x', LIGHT);
          const lx = up ? x + lw + run + lw / 2 : x + lw / 2;
          box(lx, yb + rise - 0.2, z + out * lane, lw, 0.2, lane * 2, CLIMB, true);
        } else {   // runs along z
          const out = face === 'w' ? -1 : 1, xl = x + out * (up ? lane * 1.5 : lane * 0.5);
          ramp(xl, yb, z + lw + run / 2, lane, rise, run, up ? '+z' : '-z', LIGHT);
          const lz = up ? z + lw + run + lw / 2 : z + lw / 2;
          box(x + out * lane, yb + rise - 0.2, lz, lane * 2, 0.2, lw, CLIMB, true);
        }
      }
    });
  }
  function car(name, x, z, alongX, color, big) {
    piece(big ? 'truck' : 'car', name, () => {
      const L = big ? 7 : 4.3, W = big ? 2.4 : 1.8, w = alongX ? L : W, d = alongX ? W : L;
      box(x, 0.28, z, w, big ? 1.3 : 0.8, d, color);   // body (rats and snakes fit underneath)
      if (big) box(x + (alongX ? L * 0.14 : 0), 1.58, z + (alongX ? 0 : L * 0.14), alongX ? L * 0.7 : W, 2, alongX ? W : L * 0.7, LIGHT);   // box body
      else box(x, 1.08, z, alongX ? 2.2 : 1.6, 0.62, alongX ? 1.6 : 2.2, color);   // cabin
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const px = alongX ? a * L * 0.32 : b * W * 0.45, pz = alongX ? b * W * 0.45 : a * L * 0.32;
        deco(x + px, 0, z + pz, alongX ? 0.62 : 0.24, 0.6, alongX ? 0.24 : 0.62, 0x4a5057);
      }
    });
  }

  function lamp(x, z) {
    piece('street lamp', 'lamp ' + x + ',' + z, () => {
      box(x, 0.15, z, 0.16, 5.5, 0.16, DARK);
      deco(x, 5.55, z, 1.2, 0.12, 0.3, DARK);
    });
  }
  function trafficLight(x, z, armX, armZ) {
    piece('traffic light', 'light ' + x + ',' + z, () => {
      box(x, 0.15, z, 0.2, 4.6, 0.2, DARK);
      deco(x + armX * 1.5, 4.5, z + armZ * 1.5, Math.abs(armX) * 3 + 0.12, 0.12, Math.abs(armZ) * 3 + 0.12, DARK);
      deco(x + armX * 2.8, 3.5, z + armZ * 2.8, 0.35, 1, 0.35, 0x5d636a);
      const lampM = new T.Mesh(new T.BoxGeometry(0.4, 0.3, 0.4), armX ? TL_MAT.ns : TL_MAT.ew);   // the arm reaches over the street it controls
      lampM.position.set(x + armX * 2.8, 3.4, z + armZ * 2.8); scene.add(lampM); levelMeshes.push(lampM);
    });
  }
  function tree(x, z, y) {
    y = y || 0.15;
    piece('tree', 'tree ' + x + ',' + z, () => {
      box(x, y, z, 0.45, 3.2, 0.45, WARM);
      box(x, y + 3.2, z, 3.2, 2.4, 3.2, CANOPY);
    });
  }
  function bench(x, z, alongX) {
    piece('bench', 'bench ' + x + ',' + z, () => box(x, 0.15, z, alongX ? 1.8 : 0.5, 0.45, alongX ? 0.5 : 1.8, WARM));
  }

  (function buildCity() {
    if (!MOD.city) return;
    // Pavement and ground for each block (roads are the bare floor between them).
    piece('ground', 'Downtown pavement', () => box(65, 0, 21, 32, 0.15, 38, PAVE));
    piece('ground', 'Back alley pavement', () => box(65, 0, -23, 32, 0.15, 34, PAVE));
    piece('ground', 'Park lawn', () => box(105, 0, 21, 32, 0.15, 38, PARK));
    piece('ground', 'Construction site dirt', () => box(105, 0, -23, 32, 0.15, 34, DIRT));
    piece('ground', 'Skyline pavement', () => box(134.5, 0, 0, 11, 0.15, 80, PAVE));

    // Road paint: centre dashes, crosswalks, parking bays.
    const dashes = [], zebra = [];
    for (const cx of [44.5, 85, 125]) for (let z = -38; z < 38; z += 4) if (z < -8 || z > 3) dashes.push([cx, z, 0.15, 2]);
    for (let x = 42; x < 138; x += 4) if (!(x > 39 && x < 50) && !(x > 80 && x < 90) && !(x > 120 && x < 130)) dashes.push([x, -2, 2, 0.15]);
    for (const [cx, x0, x1] of [[44.5, 40, 49], [85, 81, 89], [125, 121, 129]]) {
      for (let x = x0 + 0.6; x < x1 - 0.3; x += 1) { zebra.push([x, 3.4, 0.5, 2.4]); zebra.push([x, -7.4, 0.5, 2.4]); }
      for (let z = -5.4; z < 2; z += 1) { if (x0 > 40) zebra.push([x0 - 1.4, z, 2.4, 0.5]); zebra.push([x1 + 1.4, z, 2.4, 0.5]); }
    }
    for (let x = 52; x <= 78; x += 3) { dashes.push([x, -10, 0.12, 4]); dashes.push([x, -18.5, 0.12, 4]); }   // parking bays
    paint('road lines', dashes, ASPHALT_PAINT);
    paint('crosswalks', zebra, ASPHALT_PAINT);

    // Street furniture.
    for (const [x, z, ax, az] of [[49.6, 2.6, -1, 0], [40.6, -6.6, 1, 0], [80.4, 2.6, 1, 0], [89.6, -6.6, -1, 0], [120.4, 2.6, 1, 0], [129.6, -6.6, -1, 0], [89.6, 2.6, 0, -1], [120.4, -6.6, 0, 1]]) trafficLight(x, z, ax, az);
    for (let z = 8; z < 40; z += 13) { lamp(49.6, z); lamp(80.4, z); lamp(89.6, z); lamp(120.4, z); lamp(129.6, z); }
    for (let z = -12; z > -40; z -= 13) { lamp(49.6, z); lamp(80.4, z); lamp(89.6, z); lamp(120.4, z); lamp(129.6, z); }
    for (let x = 56; x < 136; x += 14) if (x < 81 || x > 89) { lamp(x, 2.6); lamp(x, -6.6); }
    let ci = 0;
    const col = () => CAR_COLS[ci++ % CAR_COLS.length];
    for (const z of [9, 16, 29, 35]) car('parked ' + ci, 47.9, z, false, col());
    for (const z of [-13, -22, -31]) car('parked ' + ci, 41.4, z, false, col());
    for (const z of [11, 24]) car('parked ' + ci, 81.9, z, false, col());
    for (const z of [-15, -27]) car('parked ' + ci, 88.1, z, false, col());
    for (const x of [58, 71, 99]) car('parked ' + ci, x, -5.1, true, col());
    for (const z of [13, 27, -21]) car('parked ' + ci, 128.1, z, false, col());
    piece('bus stop', 'Cross Street stop', () => {
      box(108, 0.15, 4.4, 0.12, 2.5, 0.12, DARK); box(112, 0.15, 4.4, 0.12, 2.5, 0.12, DARK);
      box(110, 2.65, 4.2, 4.4, 0.15, 1.8, LIGHT);   // the roof: jump on it
      deco(110, 0.15, 5, 4.2, 2.3, 0.05, COOL);
      box(110, 0.15, 4.6, 3, 0.45, 0.5, WARM);
    });
    for (const [x, z] of [[50.5, 19], [79.5, 31], [90.5, 8], [119.5, -12]]) piece('hydrant', 'hydrant ' + x, () => box(x, 0.15, z, 0.3, 0.7, 0.3, 0xb07a6a));

    // Downtown: an office tower, apartments with a fire escape, a row of shops whose roofs step up and down, a plaza.
    building('Office tower', 56, 27, 68, 39, 30, { color: LIGHT, pipes: [['s', 2.5]], door: ['s', 6],
      roof: [[3, 4, 'ac'], [9, 4, 'ac'], [6, 9, 'antenna'], [3, 9, 'access'], [8, 8, 'helipad']] });
    building('Apartments', 70, 27, 80, 39, 18, { pipes: [['e', 9]], balconies: ['w'], door: ['s', 8.5], roof: [[5, 6, 'tank'], [2, 2, 'vent']] });
    fireEscape('Apartments fire escape', 71, 27, 's', 6);
    building('Corner cafe', 50.5, 5, 58, 13, 6, { pipes: [['w', 3]], door: ['s', 3.5], roof: [[5, 4, 'ac']] });
    building('Book shop', 58, 5, 67, 13, 9, { door: ['s', 4], roof: [[3, 4, 'vent'], [6, 5, 'ac']] });
    building('Corner shop', 67, 5, 74, 13, 7.5, { door: ['s', 3.5], roof: [[3.5, 4, 'ac']] });
    building('Laundromat', 74, 5, 80, 13, 4.5, { door: ['s', 3], parapet: 0.3 });
    piece('awning', 'shop awnings', () => {
      for (const [x0, x1] of [[51, 57.5], [58.5, 66.5], [67.5, 73.5], [74.5, 79.5]]) box((x0 + x1) / 2, 3.0, 4.25, x1 - x0, 0.15, 1.5, WARM);
    });
    piece('plaza', 'Downtown plaza', () => {
      box(65, 0.15, 20, 3, 1.6, 3, GREY);                 // statue plinth
      box(65, 1.75, 20, 0.8, 2.6, 0.6, LIGHT);            // the statue (a block for now)
      for (const x of [56, 74]) { box(x, 0.15, 20, 2.4, 0.7, 2.4, GREY); }   // planters
      deco(52, 0.15, 21.5, 3.6, 0.02, 3.6, 0x6d737a);      // subway grate
    });
    tree(56, 20, 0.85); tree(74, 20, 0.85);
    for (const x of [60, 70]) bench(x, 16, true);
    piece('subway entrance', 'Downtown station (stub)', () => {
      box(52, 0.15, 17.6, 3.6, 1.1, 0.2, DARK); box(50.3, 0.15, 19.3, 0.2, 1.1, 3.4, DARK); box(53.7, 0.15, 19.3, 0.2, 1.1, 3.4, DARK);
      box(52, 2.6, 19.3, 4, 0.15, 3.8, LIGHT);
    });

    // Back alley: a warehouse and walk-up flats with a 5 m alley between, a plank across the roofs, parking out front.
    building('Warehouse', 51, -38, 61, -22, 8, { color: 0x8f949a, pipes: [['e', 10]], door: ['n', 5], roof: [[3, 4, 'vent'], [6, 10, 'vent'], [3, 12, 'ac']] });
    piece('loading dock', 'Warehouse dock', () => { box(56, 0.15, -21.2, 10, 1.1, 1.6, GREY); deco(56, 0.15, -21.99, 6, 3.6, 0.04, 0x6d737a); });
    building('Walk-up flats', 66, -38, 80, -22, 12, { pipes: [['n', 12]], door: ['n', 6], roof: [[4, 4, 'access'], [10, 10, 'tank']] });
    fireEscape('Flats fire escape', 66, -36, 'w', 4);
    piece('plank', 'Roof plank', () => box(62.4, 7.95, -30.2, 2.8, 0.2, 0.8, WARM));   // warehouse roof -> fire escape
    piece('alley', 'Back alley clutter', () => {
      box(62.4, 0.15, -24, 1.2, 1.15, 2, 0x6f8a78); box(62.4, 1.3, -24, 1.25, 0.1, 2.05, DARK);   // dumpster
      box(62.4, 0.15, -37, 1.2, 1.15, 2, 0x6f8a78); box(62.4, 1.3, -37, 1.25, 0.1, 2.05, DARK);
      box(61.5, 4.5, -31, 0.9, 0.7, 1.1, LIGHT); box(61.5, 9, -35, 0.9, 0.7, 1.1, LIGHT);    // wall AC units: footholds
      box(63.5, 0.15, -20.9, 5, 2.6, 0.08, CLIMB, true);   // chain-link fence across the mouth of the alley
      for (const z of [-28, -33]) box(62.3, 0.15, z, 0.6, 0.9, 0.6, DARK);   // bins
    });
    for (const [x, z] of [[54, -12.5], [57, -12.5], [66, -16], [72, -12.5], [75, -16]]) car('lot ' + ci, x, z, false, col());
    car('box truck', 77.5, -13, false, 0x9aa3a8, true);

    // Park: trees, a fountain, a skate plaza, a playground and a bandstand.
    for (const [x, z] of [[93, 6], [99, 7], [118, 7], [118, 15], [93, 25], [97, 15], [113, 23], [119, 25], [102, 28]]) tree(x, z);
    piece('fountain', 'Park fountain', () => {
      box(105, 0.15, 17, 7, 0.6, 0.4, GREY); box(105, 0.15, 23, 7, 0.6, 0.4, GREY);
      box(101.7, 0.15, 20, 0.4, 0.6, 5.6, GREY); box(108.3, 0.15, 20, 0.4, 0.6, 5.6, GREY);
      deco(105, 0.15, 20, 6.2, 0.35, 5.6, COOL);   // still water, ankle deep
      box(105, 0.15, 20, 0.9, 2.2, 0.9, LIGHT); box(105, 2.35, 20, 2.6, 0.3, 2.6, LIGHT);
    });
    piece('skate plaza', 'Skate plaza', () => {
      box(92.5, 0.15, 35, 2.5, 0.3, 6, GREY); box(95, 0.15, 35, 2.5, 0.6, 6, GREY); box(97.5, 0.15, 35, 2.5, 0.9, 6, GREY);   // steps
      box(96.25, 1.05, 32.4, 5, 0.08, 0.08, DARK);   // rail
      for (const x of [94, 98.5]) box(x, 0.15, 32.4, 0.08, 0.9, 0.08, DARK);
      ramp(101, 0.15, 36, 4, 1.4, 2.4, '-z', LIGHT);   // quarter pipe
      ramp(101.5, 0.15, 30, 3, 0.8, 2, '+x', LIGHT); box(104, 0.15, 30, 3, 0.8, 3, LIGHT); ramp(106.5, 0.15, 30, 3, 0.8, 2, '-x', LIGHT);   // fun box
      box(96, 0.15, 28.5, 4, 0.5, 0.6, GREY);   // ledge
    });
    piece('playground', 'Playground', () => {
      climbBox(112, 0.15, 35, 3, 2.5, 3);   // climbing frame
      box(116, 0.15, 36, 0.8, 2.4, 0.8, CLIMB, true); ramp(116, 0.15, 33.4, 0.8, 2.4, 3.6, '+z', LIGHT);   // slide: climb up, slide down
      box(109.9, 0.15, 30, 0.14, 2.45, 0.14, DARK); box(114.1, 0.15, 30, 0.14, 2.45, 0.14, DARK);   // a bar frame: hang from it by the tail
      box(112, 2.6, 30, 4.4, 0.12, 0.12, DARK);
    });
    piece('bandstand', 'Bandstand', () => {
      box(110, 0.15, 10, 8, 0.6, 8, GREY);
      for (const [a, b] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) box(110 + a, 0.75, 10 + b, 0.3, 3, 0.3, LIGHT);
      box(110, 3.75, 10, 8.6, 0.3, 8.6, LIGHT);
    });
    for (const [x, z, a] of [[100, 12, true], [100, 26, true], [92, 18, false], [118, 19, false]]) bench(x, z, a);

    // Construction site: a fence, an unfinished building with scaffolding, a tower crane, containers.
    piece('fence', 'Site fence', () => {
      box(96, 0.15, -7.4, 14, 2.6, 0.08, CLIMB, true); box(115, 0.15, -7.4, 12, 2.6, 0.08, CLIMB, true);   // gate gap at x 103-109
      box(89.5, 0.15, -23.5, 0.08, 2.6, 32, CLIMB, true); box(120.5, 0.15, -23.5, 0.08, 2.6, 32, CLIMB, true);
    });
    piece('building site', 'Unfinished building', () => {
      for (let x = 92; x <= 108; x += 4) for (const z of [-37, -31, -25]) box(x, 0.15, z, 0.5, 12.3, 0.5, GREY);   // columns
      for (const y of [4.15, 8.15, 12.15]) {   // floors, each with a hole for the ladder in the north-west corner
        box(101.5, y, -31, 13, 0.3, 12.6, LIGHT);
        box(93.5, y, -33.2, 3, 0.3, 8.2, LIGHT);
      }
      box(104, 0.15, -23.9, 8, 12.3, 1, CLIMB, true);   // scaffolding on the north face: climb it, step onto the top floor, drop through the holes
    });
    piece('crane', 'Tower crane', () => {
      box(114, 0.15, -30, 1.6, 24.9, 1.6, CLIMB, true);   // the mast: climb it, flush with the top of the jib
      box(109, 24.15, -30, 26, 0.9, 1.1, 0xb49a62);       // the jib: walk out along it
      box(119.5, 22.6, -30, 3, 1.5, 2, DARK);             // counterweight
      box(114, 24.15, -32.1, 2.2, 2.2, 2.2, 0xb49a62);    // cab, beside the mast
      deco(101, 15.5, -30, 0.06, 8.6, 0.06, DARK);        // cable
      box(101, 14.5, -30, 1.2, 1, 1.2, DARK);             // hook block: jump onto it from the jib
    });
    piece('containers', 'Shipping containers', () => {
      box(115, 0.15, -14, 2.4, 2.6, 6, 0x9a7f6e); box(118, 0.15, -14, 2.4, 2.6, 6, 0x7f8f9a);
      box(116.5, 2.75, -14.5, 2.4, 2.6, 6, 0x8f9a7f);
    });
    piece('materials', 'Girders and sand', () => {
      box(97, 0.15, -12, 6, 0.6, 1.4, 0x8a8f96); box(97, 0.75, -12, 6, 0.5, 1, 0x8a8f96);
      ramp(108, 0.15, -12, 3, 1.6, 2.5, '+x', DIRT); box(110, 0.15, -12, 1.5, 1.6, 3, DIRT); ramp(112, 0.15, -12, 3, 1.6, 2.5, '-x', DIRT);   // a sand heap
      box(92, 0.15, -10, 1.2, 2.3, 1.2, 0x8fa6ba);   // site toilet
    });

    // Skyline row: tall towers along the east edge, with climbing routes on two of them.
    building('Glass tower', 130, 28, 139, 39, 36, { color: COOL, roof: [[4, 5, 'antenna']] });
    building('Hotel', 130, 6, 139, 18, 26, { pipes: [['w', 6]], balconies: ['w'], roof: [[4, 6, 'tank'], [2, 2, 'ac']] });
    building('Bank', 130, -20, 139, -8, 40, { color: LIGHT, roof: [[4.5, 6, 'helipad'], [2, 2, 'ac']] });
    building('Parking garage', 130, -39, 139, -26, 12, { pipes: [['w', 3], ['n', 4]], parapet: 1, roof: [[4, 6, 'access']] });
    // Back to the yard: the old east wall is gone; this low kerb marks where the city starts.
    piece('kerb', 'Yard kerb', () => { box(40.2, 0, 10, 0.4, 0.15, 60, PAVE); });

    CITY.districts.push(
      { name: 'Training yard', x0: -41, x1: 40, z0: -41, z1: 41 },
      { name: 'Downtown', x0: 49, x1: 81, z0: 2, z1: 41 },
      { name: 'Back alley', x0: 49, x1: 81, z0: -41, z1: -6 },
      { name: 'City park', x0: 89, x1: 121, z0: 2, z1: 41 },
      { name: 'Construction site', x0: 89, x1: 121, z0: -41, z1: -6 },
      { name: 'Skyline row', x0: 129, x1: 141, z0: -41, z1: 41 },
      { name: 'The streets', x0: 40, x1: 141, z0: -41, z1: 41 });
  })();
  // Name the district you walk into (the first match wins, so the streets come last).
  let districtNow = 'Training yard', districtT = 0;
  function updateDistrict(dt) {
    if ((districtT -= dt) > 0) return;
    districtT = 0.5;
    const b = riding ? M : P.form !== 'human' && P.formCr ? P.formCr : ctrl === 'human' ? P : ctrl === 'dog' ? DOG : CRITTERS.find((q) => q.id === ctrl);
    if (!b) return;
    const d = CITY.districts.find((q) => b.pos.x >= q.x0 && b.pos.x < q.x1 && b.pos.z >= q.z0 && b.pos.z < q.z1);
    if (d && d.name !== districtNow) { districtNow = d.name; toast(d.name); }
  }

