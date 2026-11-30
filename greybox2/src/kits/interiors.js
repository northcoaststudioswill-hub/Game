/* INTERIORS: enterable buildings (from greybox v22's 33-interiors.js; the body is ported by tools/port_interiors.py).
   An interior is a hollow building on a footprint, one or more storeys high: walls with door and window openings
   (doors swing open as she comes near), a ledge under each window outside, floor slabs with a stairwell and
   switchback stairs between storeys (and up onto the roof), partition walls with doorways, and greybox furniture.
   Inside, walls between the camera and her fade and the storeys above her are hidden, so she is always in view.

     { "type": "interior", "x0": 0, "z0": 0, "x1": 12, "z1": 9, "floors": 2, "doors": [["s", 1.6]], ... }   (fields below)
     { "type": "interior", "preset": "apartment" | "walkup" | "shop" | "subway", "at": [x, z], "floors": 4, "length": 30 }

   kit.interior(spec) builds one from code; kit.furniture(type, x, y, z, rot) places a piece on its own. */
GB.module('interiors', { needs: ['level', 'render', 'character'] }, (gb) => {
  const L = gb.level, { scene } = gb.render;
  const { GREY, LIGHT, DARK, WARM } = L.colors;
  const levelMeshes = L.levelMeshes;
  const box = (x, y, z, w, h, d, col, climb) => L.box(x, y, z, w, h, d, col, climb);
  const ramp = (x, y, z, w, h, run, dir, col) => L.ramp(x, y, z, w, h, run, dir, col);
  const climbBox = (x, y, z, w, h, d) => L.box(x, y, z, w, h, d, L.colors.CLIMB, true);
  const CLIMB = L.colors.CLIMB;
  // A fire escape: switchback stairs up a wall, landings at each end. face = which wall it hangs on.
  function fireEscape(name, x, z, face, floors) {
    L.withSurface('metal', () => {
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
  const INTERIORS = [], DOORS = [];
  let INSIDE = null;   // the interior the hero is in right now, if any
  const FLOOR_H = 3.2, WALL_T = 0.25;
  // Register a mesh with an interior so the cutaway can fade or hide it (it gets its own material for that).
  function iAdd(I, made, kind, level) {
    const m = made.mesh || made;
    m.material = m.material.clone(); m.material.transparent = true;
    const c = new T.Vector3(); new T.Box3().setFromObject(m).getCenter(c);
    I.meshes.push({ m, kind, level, c });
    return made;
  }
  // A wall along one side of a storey, with openings. along: 'x' or 'z'; fixed: its x (or z) centre line;
  // a, b: where it starts and ends along the axis; gaps: [{ at, w, sill, h }] with at measured from a.
  function iWall(I, along, fixed, a, b, y, h, gaps, level, color, ext) {
    const L = b - a, seg = (s0, s1, y0, hh) => {
      if (s1 - s0 < 0.02 || hh < 0.02) return;
      const mid = a + (s0 + s1) / 2, len = s1 - s0;
      const made = along === 'x' ? box(mid, y0, fixed, len, hh, WALL_T, color) : box(fixed, y0, mid, WALL_T, hh, len, color);
      iAdd(I, made, ext ? 'ext' : 'wall', level);
    };
    let s = 0;
    for (const g of [...gaps].sort((p, q) => p.at - q.at)) {
      const g0 = clamp(g.at - g.w / 2, 0, L), g1 = clamp(g.at + g.w / 2, 0, L);
      seg(s, g0, y, h);
      if (g.sill > 0) seg(g0, g1, y, g.sill);                                    // below a window
      if (g.sill + g.h < h) seg(g0, g1, y + g.sill + g.h, h - g.sill - g.h);      // the lintel above
      s = g1;
    }
    seg(s, L, y, h);
  }
  // A swinging door in a gap: a panel hinged at one side, opening as she comes near. No collider.
  function iDoor(I, along, fixed, a, at, w, y, level) {
    const pivot = new T.Group(), panel = new T.Mesh(new T.BoxGeometry(w - 0.06, 2.12, 0.05), new T.MeshStandardMaterial({ color: WARM, roughness: 0.6, transparent: true }));
    panel.position.set((w - 0.06) / 2, 1.06, 0); panel.castShadow = true;
    pivot.add(panel);
    if (along === 'x') pivot.position.set(a + at - w / 2, y, fixed); else { pivot.position.set(fixed, y, a + at - w / 2); pivot.rotation.y = -Math.PI / 2; }
    pivot.userData.base = pivot.rotation.y;
    scene.add(pivot);
    const centre = along === 'x' ? new T.Vector3(a + at, y + 1, fixed) : new T.Vector3(fixed, y + 1, a + at);
    DOORS.push({ pivot, centre, open: 0 });
    I.meshes.push({ m: panel, kind: 'door', level, c: centre });
  }
  // Greybox furniture: [type, x, z, rot] with rot 0 or 90 (degrees). Every piece is solid.
  const FURNITURE = {
    table: [[0, 0.68, 0, 1.4, 0.06, 0.8], [-0.62, 0, -0.32, 0.06, 0.68, 0.06], [0.62, 0, -0.32, 0.06, 0.68, 0.06], [-0.62, 0, 0.32, 0.06, 0.68, 0.06], [0.62, 0, 0.32, 0.06, 0.68, 0.06]],
    bed: [[0, 0, 0, 1.5, 0.45, 2.0], [0, 0, -0.95, 1.5, 0.9, 0.1]],
    sofa: [[0, 0, 0, 2.0, 0.45, 0.85], [0, 0, -0.35, 2.0, 0.85, 0.2], [-0.92, 0, 0, 0.16, 0.65, 0.85], [0.92, 0, 0, 0.16, 0.65, 0.85]],
    counter: [[0, 0, 0, 2.4, 0.9, 0.6]],
    shelf: [[-0.88, 0, 0, 0.04, 2.0, 0.4], [0.88, 0, 0, 0.04, 2.0, 0.4], [0, 0.02, 0, 1.8, 0.04, 0.4], [0, 0.6, 0, 1.8, 0.04, 0.4], [0, 1.2, 0, 1.8, 0.04, 0.4], [0, 1.8, 0, 1.8, 0.04, 0.4]],
    desk: [[0, 0.72, 0, 1.4, 0.05, 0.7], [-0.6, 0, 0, 0.12, 0.72, 0.6], [0.6, 0, 0, 0.12, 0.72, 0.6]],
    chair: [[0, 0, 0, 0.45, 0.45, 0.45], [0, 0.45, -0.2, 0.45, 0.5, 0.06]],
    fridge: [[0, 0, 0, 0.8, 1.8, 0.7]],
    tub: [[0, 0, 0, 0.75, 0.55, 1.7]],
    toilet: [[0, 0, 0, 0.42, 0.42, 0.6], [0, 0, -0.32, 0.42, 0.8, 0.18]],
    crates: [[0, 0, 0, 0.9, 0.9, 0.9], [0.95, 0, 0.1, 0.9, 0.9, 0.9], [0.45, 0.9, 0.05, 0.9, 0.9, 0.9]],
    bench: [[0, 0, 0, 1.8, 0.45, 0.5]],
    pillar: [[0, 0, 0, 0.6, 5.5, 0.6]]
  };
  function iFurniture(I, type, x, y, z, rot, level) {
    const parts = FURNITURE[type];
    if (!parts) throw new Error('kit furniture: ' + Object.keys(FURNITURE).join(', '));
    const turn = Math.abs(rot || 0) % 180 === 90, out = [];
    for (const [px, py, pz, w, h, d] of parts) {
      const made = turn ? box(x + pz, y + py, z + px, d, h, w, type === 'pillar' ? GREY : WARM) : box(x + px, y + py, z + pz, w, h, d, type === 'pillar' ? GREY : WARM);
      if (I) iAdd(I, made, 'furn', level);
      out.push(made.mesh);
    }
    return out;   // its meshes, e.g. for kit.swapPiece
  }
  // Switchback stairs in a rectangular stairwell [x0, z0, x1, z1] from storey 0 up through `flights` storeys.
  // Its long side is the run; landings 1.2 m deep at both ends stay part of each floor. Flights arrive at alternate
  // ends, so put doorways off the stairwell at both landings (or at the end each storey arrives at).
  function iStairs(I, sw, base, flights, H) {
    const alongX = sw[2] - sw[0] >= sw[3] - sw[1], LAND = 1.2;
    const a0 = alongX ? sw[0] : sw[1], a1 = alongX ? sw[2] : sw[3], c0 = alongX ? sw[1] : sw[0], c1 = alongX ? sw[3] : sw[2];
    const run = a1 - a0 - 2 * LAND, lane = (c1 - c0) / 2;
    for (let i = 0; i < flights; i++) {
      const up = i % 2 === 0, cl = up ? c0 + lane / 2 : c1 - lane / 2, mid = a0 + LAND + run / 2;
      if (alongX) ramp(mid, base + i * H, cl, lane - 0.05, H, run, up ? '+x' : '-x', LIGHT);
      else ramp(cl, base + i * H, mid, lane - 0.05, H, run, up ? '+z' : '-z', LIGHT);
      I.meshes.push({ m: levelMeshes[levelMeshes.length - 1], kind: 'stair', level: i, c: new T.Vector3(alongX ? mid : cl, base + i * H + H / 2, alongX ? cl : mid) });
      levelMeshes[levelMeshes.length - 1].material = levelMeshes[levelMeshes.length - 1].material.clone();
      levelMeshes[levelMeshes.length - 1].material.transparent = true;
    }
    return { alongX, a0: a0 + LAND, a1: a1 - LAND, c0, c1 };   // the hole each upper floor leaves for the flights
  }
  // A floor slab over the footprint with an optional rectangular hole.
  function iSlab(I, x0, z0, x1, z1, y, hole, level, kind) {
    const add = (ax, az, bx, bz) => { if (bx - ax > 0.02 && bz - az > 0.02) iAdd(I, box((ax + bx) / 2, y - 0.2, (az + bz) / 2, bx - ax, 0.2, bz - az, LIGHT), kind || 'slab', level); };
    if (!hole) return add(x0, z0, x1, z1);
    const [hx0, hz0, hx1, hz1] = hole;
    add(x0, z0, x1, hz0); add(x0, hz1, x1, z1); add(x0, hz0, hx0, hz1); add(hx1, hz0, x1, hz1);
  }
  /* kit.interior(spec): spec fields (positions in metres, world space; faces 'n' (+z), 's' (-z), 'e' (+x), 'w' (-x);
     `at` is measured along the face from its west or south end):
       x0, z0, x1, z1   the footprint;   y: base height (default 0);   floors: storeys (default 1);   floorH (default 3.2)
       doors:     [[face, at, width?]]            ground-floor doorways to the outside
       windows:   [[face, at, floor?, width?]]    window openings (floor index, or leave it out for every storey)
       ledges:    true for a ledge under every window outside
       stairs:    [x0, z0, x1, z1] a stairwell (at least 2.4 x 5 m) with switchback stairs up every storey and onto the roof
       walls:     [[ax, az, bx, bz, floor, [doorAt, ...]]]  partition walls (axis-aligned) with doorways
       furniture: [[type, x, z, floor?, rot?]]    table, bed, sofa, counter, shelf, desk, chair, fridge, tub, toilet, crates, bench, pillar
       openings:  [[face, at, width, sill, height, floor?]]  any other hole in an outside wall
       roof:      false for no roof slab;   parapet: roof wall height (default 0.5);   swingDoors: false for open doorways
       color:     wall colour */
  function kitInterior(spec) {
    const sp = Object.assign({ y: 0, floors: 1, floorH: FLOOR_H, doors: [], windows: [], ledges: false, walls: [], furniture: [], roof: true, parapet: 0.5, swingDoors: true, color: GREY }, spec);
    const { x0, z0, x1, z1, y, floors, floorH: H } = sp;
    const I = { x0, z0, x1, z1, y, floors, H, meshes: [], name: sp.name || 'interior' };
    INTERIORS.push(I);
    const stair = sp.stairs ? iStairs(I, sp.stairs, y, sp.roof ? floors : floors - 1, H) : null;
    const hole = stair ? (stair.alongX ? [stair.a0, stair.c0, stair.a1, stair.c1] : [stair.c0, stair.a0, stair.c1, stair.a1]) : null;
    const faces = { s: ['x', z0 + WALL_T / 2, x0, x1], n: ['x', z1 - WALL_T / 2, x0, x1], w: ['z', x0 + WALL_T / 2, z0, z1], e: ['z', x1 - WALL_T / 2, z0, z1] };
    for (let f = 0; f < floors; f++) {
      const fy = y + f * H, wh = H - (f < floors - 1 || sp.roof ? 0.2 : 0);
      for (const [face, [along, fixed, a, b]] of Object.entries(faces)) {
        const gaps = [];
        if (f === 0) for (const [df, at, w] of sp.doors) if (df === face) gaps.push({ at, w: w || 1.1, sill: 0, h: 2.2, door: true });
        for (const [wf, at, fl, w] of sp.windows) if (wf === face && (fl === undefined || fl === null || fl === f)) gaps.push({ at, w: w || 1.2, sill: 0.9, h: 1.2 });
        for (const [of, at, w, sill, h, fl] of sp.openings || []) if (of === face && (fl || 0) === f) gaps.push({ at, w, sill: sill || 0, h, open: true });
        iWall(I, along, fixed, a, b, fy, wh, gaps, f, sp.color, true);
        for (const g of gaps) {
          if (g.door && sp.swingDoors) iDoor(I, along, fixed + (face === 's' || face === 'w' ? 0 : 0), a, g.at, g.w, fy, f);
          if (!g.door && !g.open && sp.ledges) {   // a ledge outside, under the window
            const out = face === 's' || face === 'w' ? -1 : 1, lx = along === 'x' ? a + g.at : fixed + out * (WALL_T / 2 + 0.17), lz = along === 'x' ? fixed + out * (WALL_T / 2 + 0.17) : a + g.at;
            iAdd(I, box(lx, fy + g.sill - 0.15, lz, along === 'x' ? g.w + 0.4 : 0.34, 0.15, along === 'x' ? 0.34 : g.w + 0.4, LIGHT), 'ext', f);
          }
        }
      }
      if (f > 0) iSlab(I, x0, z0, x1, z1, fy, hole, f);
      for (const [ax, az, bx, bz, wf, doorsAt] of sp.walls) {
        if ((wf || 0) !== f) continue;
        const alongX = Math.abs(bx - ax) >= Math.abs(bz - az);
        const gaps = (doorsAt || []).map((at) => ({ at, w: 1.0, sill: 0, h: 2.2, door: true }));
        if (alongX) iWall(I, 'x', az, Math.min(ax, bx), Math.max(ax, bx), fy, wh, gaps, f, LIGHT, false);
        else iWall(I, 'z', ax, Math.min(az, bz), Math.max(az, bz), fy, wh, gaps, f, LIGHT, false);
        if (sp.swingDoors) for (const g of gaps) iDoor(I, alongX ? 'x' : 'z', alongX ? az : ax, alongX ? Math.min(ax, bx) : Math.min(az, bz), g.at, g.w, fy, f);
      }
    }
    for (const [type, fx, fz, fl, rot] of sp.furniture) iFurniture(I, type, fx, y + (fl || 0) * H, fz, rot, fl || 0);
    if (sp.roof) {
      const top = y + floors * H;
      iSlab(I, x0, z0, x1, z1, top, hole, floors, 'roof');
      if (sp.parapet > 0) {
        const t = 0.25, ph = sp.parapet;
        for (const b of [box((x0 + x1) / 2, top, z0 + t / 2, x1 - x0, ph, t, DARK), box((x0 + x1) / 2, top, z1 - t / 2, x1 - x0, ph, t, DARK),
                         box(x0 + t / 2, top, (z0 + z1) / 2, t, ph, z1 - z0 - 2 * t, DARK), box(x1 - t / 2, top, (z0 + z1) / 2, t, ph, z1 - z0 - 2 * t, DARK)]) iAdd(I, b, 'roof', floors);
      }
    }
    return I;
  }
  // The cutaway and the doors, every frame.
  function updateInteriors(dt) {
    const hc = gb.character.ALL.find((c) => c.player === 0);
    if (!hc || !hc.state) return;
    const h = hc.riding ? hc.riding.creature.pos : hc.state.pos, camera = gb.render.camera;
    INSIDE = INTERIORS.find((I) => h.x > I.x0 + 0.05 && h.x < I.x1 - 0.05 && h.z > I.z0 + 0.05 && h.z < I.z1 - 0.05 && h.y > I.y - 0.6 && h.y < I.y + I.floors * I.H - 0.3) || null;
    const camPos = camera.position;
    for (const I of INTERIORS) {
      const inside = I === INSIDE;
      if (I.model) I.model.visible = !inside;
      const level = inside ? Math.floor((h.y - I.y + 0.6) / I.H) : 99;
      const tx = camPos.x - h.x, tz = camPos.z - h.z, tl = Math.hypot(tx, tz) || 1;
      for (const e of I.meshes) {
        let hide = false, fade = false;
        if (inside) {
          if (e.level > level) hide = true;   // everything above her storey
          else if (e.level === level && (e.kind === 'ext' || e.kind === 'wall' || e.kind === 'door' || e.kind === 'furn')) {
            const dx = e.c.x - h.x, dz = e.c.z - h.z, along = (dx * tx + dz * tz) / tl, lat = Math.abs(dx * tz - dz * tx) / tl;
            fade = along > 0.4 && lat < 3.5 + along * 0.5;   // between her and the camera
          }
        }
        e.m.visible = !hide;
        e.m.userData.cut = hide || fade;
        if (e.m.userData.swapped) {   // replaced by a model (kit.swapPiece)
          if (I.model) e.m.visible = inside && !hide;   // a whole-building model: the grey rooms show only from inside
          else { e.m.visible = false; if (e.m.userData.swapModel) e.m.userData.swapModel.visible = !hide; }
        }
        const want = fade ? 0.12 : 1;
        e.m.material.opacity = damp(e.m.material.opacity, want, 10, dt);
        e.m.material.depthWrite = e.m.material.opacity > 0.9;
      }
    }
    for (const d of DOORS) {   // swing open when she (or anyone she is playing) comes near
      const near = Math.hypot(h.x - d.centre.x, h.z - d.centre.z) < 1.8 && Math.abs(h.y + 1 - d.centre.y) < 1.6;
      d.open = damp(d.open, near ? 1 : 0, 6, dt);
      d.pivot.rotation.y = d.pivot.userData.base + d.open * 1.45;
    }
  }
  // Pits: holes in the city floor for anything below street level (the subway). The floor is rebuilt round them.
  const addPit = (x0, z0, x1, z1) => L.pit(Math.floor(x0), Math.floor(z0), Math.ceil(x1), Math.ceil(z1));

  // Ready-made interiors (x, z: the south-west corner of the footprint).
  function presetApartment(x, z) {   // two storeys: a lobby with the stairs, and a flat upstairs (its door opens off the
    // stair landing) with a window onto a fire escape
    const I = kitInterior({ name: 'apartment', x0: x, z0: z, x1: x + 12, z1: z + 9, floors: 2, stairs: [x + 0.3, z + 0.3, x + 2.9, z + 8.7], ledges: true,
      doors: [['s', 1.6]], windows: [['s', 6, 1], ['s', 9.5, 1], ['e', 4.5, 1], ['n', 10.8, 1], ['s', 7], ['e', 4.5, 0]],
      walls: [[x + 3.1, z, x + 3.1, z + 9, 1, [8.1]], [x + 8.2, z + 4.6, x + 8.2, z + 9, 1, [2.2]], [x + 8.2, z + 4.6, x + 12, z + 4.6, 1, [1.9]], [x + 3.1, z + 4.6, x + 6, z + 4.6, 1, []]],
      furniture: [['sofa', x + 5.6, z + 1.4, 1, 0], ['table', x + 6.4, z + 3.2, 1, 0], ['counter', x + 6.8, z + 8.4, 1, 0], ['fridge', x + 5.2, z + 8.35, 1, 0],
                  ['bed', x + 10.4, z + 7.6, 1, 90], ['tub', x + 11.2, z + 2.6, 1, 0], ['toilet', x + 9.2, z + 0.7, 1, 0], ['bench', x + 7, z + 1, 0, 0]] });
    fireEscape('apartment fire escape', x + 5, z + 9, 'n', 2);
    return I;
  }
  function presetWalkUp(x, z, floors) {   // a walk-up: stairs at one end, a corridor, two rooms a storey, the roof on top
    floors = floors || 4;
    const walls = [], furniture = [];
    for (let f = 0; f < floors; f++) {
      walls.push([x + 10.7, z, x + 10.7, z + 10, f, [0.9, 9.1]], [x, z + 5, x + 10.7, z + 5, f, [8]]);   // doorways at both stair landings (flights arrive at alternate ends)
      furniture.push(['desk', x + 3, z + 1.2, f, 0], ['bed', x + 2, z + 8, f, 90], ['shelf', x + 7, z + 9.5, f, 0]);
    }
    const windows = [];
    for (const at of [2.5, 6.5]) windows.push(['s', at], ['n', at]);
    return kitInterior({ name: 'walk-up', x0: x, z0: z, x1: x + 14, z1: z + 10, floors, stairs: [x + 11, z + 0.3, x + 13.7, z + 9.7], ledges: true,
      doors: [['s', 12.3]], windows, walls, furniture });
  }
  function presetShop(x, z) {   // a corner shop: a glass front, a counter, aisles of shelves, a back room with a door to the alley
    const furniture = [['counter', x + 9.6, z + 2, 0, 90]];
    for (const ax of [2.5, 5, 7.5]) furniture.push(['shelf', x + ax, z + 3.5, 0, 90], ['shelf', x + ax, z + 5.4, 0, 90]);
    furniture.push(['crates', x + 2, z + 8, 0, 0], ['crates', x + 9.5, z + 8.2, 0, 0]);
    return kitInterior({ name: 'shop', x0: x, z0: z, x1: x + 12, z1: z + 10, floors: 1, doors: [['s', 6], ['n', 6]],
      windows: [['s', 2.5, 0, 3], ['s', 9.5, 0, 3]], walls: [[x, z + 7, x + 12, z + 7, 0, [3]]], furniture, color: 0x8fa6ba });
  }
  function presetSubway(x, z, length) {   // stairs down from the street to a platform under it, with a track trench and pillars
    const L = length || 30, D = 5.5, Wd = 9;
    addPit(x, z, x + L, z + Wd);
    const sz0 = z + 5.6, sz1 = z + 8.4;
    const I = kitInterior({ name: 'subway', x0: x, z0: z, x1: x + L, z1: z + Wd, y: -D, floors: 1, floorH: D, roof: false, swingDoors: false, color: DARK,
      openings: [['e', (sz0 + sz1) / 2 - z, sz1 - sz0, 0, D]] });   // where the stairs come down from the street
    // the floor down there, lower along the tracks
    iAdd(I, box(x + L / 2, -D - 0.3, z + (Wd + 3.2) / 2, L, 0.3, Wd - 3.2, LIGHT), 'slab', 0);
    iAdd(I, box(x + L / 2, -D - 1.5, z + 1.6, L, 0.3, 3.2, GREY), 'slab', 0);
    iAdd(I, box(x + L / 2, -D - 1.5, z + 3.2, L, 1.2, 0.15, DARK), 'wall', 0);   // the platform edge
    for (const rz of [0.9, 2.3]) iAdd(I, box(x + L / 2, -D - 1.2, z + rz, L, 0.12, 0.1, 0x6d737a), 'furn', 0);   // rails
    for (let px = x + 4; px < x + L - 2; px += 6) iFurniture(I, 'pillar', px, -D, z + 5.2, 0, 0);
    for (let bx = x + 7; bx < x + L - 4; bx += 6) iFurniture(I, 'bench', bx, -D, z + 7.6, 0, 0);
    // stairs from the street at the east end, and the street over the rest of it
    const sx0 = x + L - 9;
    ramp(x + L - 4.5, -D, (sz0 + sz1) / 2, sz1 - sz0, D, 9, '+x', LIGHT);   // up to street level at the east edge
    I.meshes.push({ m: levelMeshes[levelMeshes.length - 1], kind: 'stair', level: 0, c: new T.Vector3(x + L - 4.5, -D / 2, (sz0 + sz1) / 2) });
    const cover = (ax, az, bx, bz) => iAdd(I, box((ax + bx) / 2, -0.3, (az + bz) / 2, bx - ax, 0.3, bz - az, 0x8c9299), 'slab', 1);
    cover(x, z, x + L, sz0); cover(x, sz1, x + L, z + Wd); cover(x, sz0, sx0, sz1);
    // a low wall round the stairs up top, so nobody walks into the hole
    for (const b of [box(sx0 + 4.5, 0, sz0 - 0.1, 9, 1, 0.2, DARK), box(sx0 + 4.5, 0, sz1 + 0.1, 9, 1, 0.2, DARK), box(sx0 - 0.1, 0, (sz0 + sz1) / 2, 0.2, 1, sz1 - sz0 + 0.4, DARK)]) iAdd(I, b, 'roof', 1);
    // the entrance canopy at street level
    for (const b of [box(x + L + 0.4, 0, sz0 - 0.1, 0.15, 2.6, 0.15, DARK), box(x + L + 0.4, 0, sz1 + 0.1, 0.15, 2.6, 0.15, DARK), box(x + L - 0.6, 2.6, (sz0 + sz1) / 2, 2.4, 0.15, sz1 - sz0 + 0.6, LIGHT)]) iAdd(I, b, 'roof', 1);
    I.floors = 1; I.H = D;
    return I;
  }
  const PRESETS = { apartment: (s) => presetApartment(s.at[0], s.at[1]), walkup: (s) => presetWalkUp(s.at[0], s.at[1], s.floors), 'walk-up': (s) => presetWalkUp(s.at[0], s.at[1], s.floors),
    shop: (s) => presetShop(s.at[0], s.at[1]), subway: (s) => presetSubway(s.at[0], s.at[1], s.length) };
  gb.thing('interior', { label: 'Building', fields: { preset: Object.keys(PRESETS) },
    place: (s) => s.preset ? PRESETS[s.preset](Object.assign({ at: [0, 0] }, s)) : kitInterior(s) });
  gb.phase('camera', (dt) => updateInteriors(dt));
  return { INTERIORS, DOORS, kitInterior, FURNITURE,
    kit: {
      interior: (spec) => kitInterior(spec),
      interiorPreset: (name, x, z, opts) => PRESETS[name](Object.assign({ at: [x, z] }, opts || {})),
      furniture: (type, x, y, z, rot) => iFurniture(null, type, x, y || 0, z, rot, 0),
      furnitureTypes: () => Object.keys(FURNITURE),
      inside: () => (INSIDE ? INSIDE.name : null)
    } };
});
