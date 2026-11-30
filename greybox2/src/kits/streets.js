/* STREETS: city pieces for any level (from greybox v22's city and its kit.building, kit.car ...). Grey blocks, one
   grid tile = 1 m, green = climbable. Each piece is a group named "kind:name" (kit.cityPieces() lists them), so it can
   be swapped for real art (kit.swapPiece) without touching its collision. The city content pack is built from these.

     { "type": "building", "area": [x0, z0, x1, z1], "height": 12, "pipes": [["s", 2]], "balconies": ["w"],
       "door": ["s", 3], "roof": [[3, 4, "ac"], [5, 6, "tank"]], "parapet": 0.5, "color": "#bcc1c7" }
           pipes: a face ('n', 's', 'e', 'w') and where along it: a climbing drainpipe to the roof · balconies: a slab every
           floor on those faces · roof: [x, z, kind] from the corner (ac, vent, access, antenna, tank, helipad)
     { "type": "fireescape", "at": [x, z], "face": "s", "floors": 4 }   switchback stairs up a wall
     { "type": "car", "at": [x, z], "alongX": false, "color": "#8a96a3", "truck": false }   parked; rats and snakes fit under
     { "type": "tree", "at": [x, z] } · { "type": "lamp", "at": [x, z] } · { "type": "trafficlight", "at": [x, z], "arm": [1, 0] }
   kit.building(x0, z0, x1, z1, height, opts), kit.fireEscape(x, z, face, floors), kit.car(x, z, alongX, color, truck),
   kit.tree(x, z, y), kit.lamp(x, z), kit.bench(x, z, alongX) (a seat you can sit on) do the same from code. */
GB.module('streets', { needs: ['level', 'render'], uses: ['seats'] }, (gb) => {
  const L = gb.level, { scene } = gb.render;
  const { GREY, LIGHT, DARK, WARM, COOL, CLIMB } = L.colors;
  const levelMeshes = L.levelMeshes, addMesh = (geo, col) => L.addMesh(geo, col);
  const SURF_OF = {};   // colours that are a surface of their own (the park lawn, the site's dirt)
  function box(x, y, z, w, h, d, col, climb) {
    const b = L.box(x, y, z, w, h, d, col, climb);
    if (SURF_OF[col] && !b.solid.surface) b.solid.surface = SURF_OF[col];
    return b;
  }
  const ramp = (x, y, z, w, h, run, dir, col) => L.ramp(x, y, z, w, h, run, dir, col);
  const PIECES = [];
  const PAVE = 0xb0b5bb, ASPHALT_PAINT = 0xe6e2d3, PARK = 0xa7ad9b, DIRT = 0x9e978a, CANOPY = 0xb4baa8;
  const CAR_COLS = [0x8a96a3, 0xa39a8a, 0x7d8790, 0xb0a79a, 0x96a39a];
  const TL_MAT = { ns: new T.MeshBasicMaterial({ color: 0x3ccf6a }), ew: new T.MeshBasicMaterial({ color: 0xe24b3b }) };   // lamps for each direction (the city's life runs them)
  const PIECE_SURF = { 'fire escape': 'metal', car: 'metal', truck: 'metal', containers: 'metal', crane: 'metal', 'traffic light': 'metal', 'street lamp': 'metal',
    'bus stop': 'metal', hydrant: 'metal', fence: 'metal', materials: 'metal', bench: 'wood', plank: 'wood', bandstand: 'wood', playground: 'wood', tree: 'wood' };
  function piece(kind, name, fn) {
    const before = levelMeshes.length;
    L.withSurface(PIECE_SURF[kind] || null, fn);
    const g = new T.Group();
    g.name = kind + ':' + name; g.userData = { kind, name };
    scene.add(g);
    for (const m of levelMeshes.slice(before)) g.attach(m);
    PIECES.push(g);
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

  SURF_OF[PARK] = 'grass'; SURF_OF[DIRT] = 'gravel';
  // A piece remembers what it added, so an editor can take it away again.
  function tracked(fn) {
    const s0 = L.solids.length, p0 = PIECES.length;
    fn();
    return { solids: L.solids.slice(s0), groups: PIECES.slice(p0) };
  }
  function untrack(h) {
    for (const s of h.solids) { const i = L.solids.indexOf(s); if (i >= 0) L.solids.splice(i, 1); }
    for (const g of h.groups) {
      const i = PIECES.indexOf(g); if (i >= 0) PIECES.splice(i, 1);
      g.traverse((m) => { const j = levelMeshes.indexOf(m); if (j >= 0) levelMeshes.splice(j, 1); });
      gb.render.dispose(g);
    }
  }
  const col = (c) => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c);
  let n = 0;
  const optsOf = (s) => Object.assign({}, s, { color: s.color !== undefined ? col(s.color) : undefined });
  const xz = (a) => (a.length >= 3 ? [a[0], a[2], a[1]] : [a[0], a[1], undefined]);   // [x, z] or [x, y, z]
  gb.thing('building', { label: 'Building', place: (s) => { const [x0, z0, x1, z1] = s.area || [0, 0, 8, 8]; return tracked(() => building(s.name || 'building ' + (++n), x0, z0, x1, z1, s.height || 9, optsOf(s))); }, remove: untrack });
  gb.thing('fireescape', { label: 'Fire escape', fields: { face: ['s', 'w', 'n', 'e'] }, place: (s) => { const [x, z] = xz(s.at || [0, 0]); return tracked(() => fireEscape('fire escape ' + (++n), x, z, s.face || 's', s.floors || 3)); }, remove: untrack });
  gb.thing('car', { label: 'Parked car', place: (s) => { const [x, z] = xz(s.at || [0, 0]); n++; return tracked(() => car((s.truck ? 'truck ' : 'car ') + n, x, z, !!s.alongX, s.color !== undefined ? col(s.color) : CAR_COLS[n % CAR_COLS.length], !!s.truck)); }, remove: untrack });
  gb.thing('tree', { label: 'Tree', place: (s) => { const [x, z, y] = xz(s.at || [0, 0]); return tracked(() => tree(x, z, y || 0)); }, remove: untrack });
  gb.thing('lamp', { label: 'Street lamp', place: (s) => { const [x, z] = xz(s.at || [0, 0]); return tracked(() => lamp(x, z)); }, remove: untrack });
  gb.thing('trafficlight', { label: 'Traffic light', place: (s) => { const [x, z] = xz(s.at || [0, 0]), arm = s.arm || [1, 0]; return tracked(() => trafficLight(x, z, arm[0], arm[1])); }, remove: untrack });
  return { PIECES, piece, deco, paint, building, roofProp, fireEscape, car, lamp, trafficLight, tree, bench, box, ramp, SURF_OF, TL_MAT, CAR_COLS, PAVE, ASPHALT_PAINT, PARK, DIRT, CANOPY,
    kit: {
      cityPieces: () => PIECES.slice(),
      building: (x0, z0, x1, z1, h, opts) => gb.kit.place(Object.assign({ type: 'building', area: [x0, z0, x1, z1], height: h }, opts || {})),
      fireEscape: (x, z, face, floors) => gb.kit.place({ type: 'fireescape', at: [x, z], face, floors }),
      car: (x, z, alongX, color, truck) => gb.kit.place({ type: 'car', at: [x, z], alongX: !!alongX, color, truck: !!truck }),
      tree: (x, z, y) => gb.kit.place({ type: 'tree', at: y ? [x, y, z] : [x, z] }), lamp: (x, z) => gb.kit.place({ type: 'lamp', at: [x, z] }),
      bench: (x, z, alongX) => gb.kit.place({ type: 'seat', kind: 'bench', at: [x, 0, z], yaw: alongX ? 0 : Math.PI / 2 })
    } };
});
