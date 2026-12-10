/* HOUSES: village and town buildings with walkable roofs, seeded so a street of them is a street of different houses.

     { "type": "house", "area": [x0, z0, x1, z1] | "at": [x, z], "style": "cottage", "face": "s", "seed": 4,
       "floors": 2, "wall": "#e8d8b0", "roof": "#b85a3a", "inside": true }

   "yard": true puts things round it that suit its style (kits/dressing): planters, barrels, a woodpile, hay ...
   "inside": true makes it a house she can walk into: the door stands open, the walls are hollow, there is a wooden
   floor, a bed, a shelf, a table and stools, and while she is inside the roof and the walls in the camera's way are
   hidden. (Not for the barn.)

   Styles: cottage (one floor, shutters, flower boxes, chimney), house (two floors), shop (awning, big window, sign),
   cabin (logs, porch), barn (red, big doors), townhouse (narrow, three floors, flat roof), tower (stone, pointed roof),
   hut (small, straw roof). Without a style the size picks one. `face` is the door's side (s, n, e, w: towards -z,
   +z, +x, -x); without it the door faces the nearest path, else south. Walls are solid; gable roofs are two ramps
   she can walk up; the chimney, porch and awning are solid too. On hills a stone footing fills the gap under the
   house. Plastered walls and roof shingles take the house's own colours with the textured look.
   At night some windows light up (kits/evenings: kit.houseLights(on)); kit.houseDoors() -> where each door is.
   kit.house(x0, z0, x1, z1, opts), kit.houseStyles(). */
GB.module('houses', { needs: ['render', 'level'], uses: ['materials', 'hero', 'dressing'] }, (gb) => {
  const L = gb.level, T = THREE;
  const rngOf = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pickOf = (r, list) => list[Math.floor(r() * list.length)];
  const PASTEL = ['#efe4cc', '#f2dcc4', '#e8eef0', '#f0d8d0', '#dce8d8', '#f4ecd0', '#e6dcef', '#dfe6f0', '#f0e0b8'];
  const ROOFS = ['#b85a3a', '#a04a36', '#55606e', '#4a5560', '#6a4a3a', '#4a6a48', '#8a3a32'];
  const STYLE = {
    cottage: { floors: 1, roof: 'gable', walls: 'plaster', pitch: 0.55, shutters: true, boxes: true, chimney: true, size: [6, 5] },
    house: { floors: 2, roof: 'gable', walls: 'plaster', pitch: 0.45, shutters: 0.5, chimney: true, size: [8, 6] },
    shop: { floors: 1, roof: 'gable', walls: 'plaster', pitch: 0.4, awning: true, sign: true, wide: true, size: [7, 6] },
    cabin: { floors: 1, roof: 'gable', walls: 'logs', pitch: 0.5, porch: true, chimney: true, wall: ['#9a6a44', '#8a5e3c', '#a8784e'], roofs: ['#4a5560', '#4a6a48', '#5e4636'], size: [6, 5] },
    barn: { floors: 1, roof: 'gable', walls: 'planks', pitch: 0.6, big: true, wall: ['#a03a30', '#8e3a2e'], roofs: ['#4a4f58', '#5a5048'], tall: 4.6, size: [9, 7] },
    townhouse: { floors: 3, roof: 'flat', walls: 'brick', shutters: false, wall: ['#b06a50', '#9a5a48', '#c08a6a', '#a8a098'], size: [5, 7] },
    tower: { floors: 3, roof: 'cone', walls: 'stone', wall: ['#ece6da', '#dcd6ca'], roofs: ['#55606e', '#7a3a32'], size: [4.5, 4.5] },
    hut: { floors: 1, roof: 'gable', walls: 'plaster', pitch: 0.7, wall: ['#c8a878', '#d0b48a'], roofs: ['#c8a860', '#b89850'], size: [4, 4] }
  };
  const FLOOR_H = 2.8;
  // ---- decorations: boxes and triangles merged into one mesh per house, a colour per face
  function deco() {
    const pos = [], col = [], c = new T.Color();
    const tri = (a, b, d, hex) => { c.set(hex); for (const p of [a, b, d]) { pos.push(p[0], p[1], p[2]); col.push(c.r, c.g, c.b); } };
    const quad = (a, b, d, e, hex) => { tri(a, b, d, hex); tri(a, d, e, hex); };
    function cube(x0, y0, z0, x1, y1, z1, hex) {
      const p = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
      quad(p[4], p[7], p[6], p[5], hex); quad(p[0], p[1], p[2], p[3], hex);
      quad(p[0], p[4], p[5], p[1], hex); quad(p[2], p[6], p[7], p[3], hex); quad(p[1], p[5], p[6], p[2], hex); quad(p[3], p[7], p[4], p[0], hex);
    }
    function mesh() {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, DECO); m.castShadow = true; m.receiveShadow = true; m.userData.noBatch = true; return m;
    }
    return { tri, quad, cube, mesh };
  }
  const DECO = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
  const WINLIT = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });   // windows lit from inside at night (kits/evenings turns them on)
  const NIGHT = { on: false, list: [] };
  const lights = (on) => { NIGHT.on = !!on; for (const h of NIGHT.list) h.windows.visible = NIGHT.on; return NIGHT.on; };
  const TINT = {};
  function skin(name, hex) {   // a texture in the house's own colour (the look leaves it alone)
    const k = name + hex; if (TINT[k]) return TINT[k];
    const base = gb.materials && gb.materials.material(name); if (!base) return null;
    const m = base.clone(); m.color.set(hex); return (TINT[k] = m);
  }
  const ground = (x, z) => (L.heightAt ? L.heightAt(x, z) : 0);
  function nearestPathSide(x0, z0, x1, z1) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; let best = null, bd = 9;
    for (const r of gb.placed()) {
      const s = r.spec; if (s.type !== 'floor' || !s.area || !s.material || /grass|meadow|flowers/.test(s.material)) continue;
      const a = s.area, px = Math.max(a[0], Math.min(cx, a[2])), pz = Math.max(a[1], Math.min(cz, a[3]));
      const d = Math.max(0, Math.abs(px - cx) - (x1 - x0) / 2, Math.abs(pz - cz) - (z1 - z0) / 2);
      if (d < bd) { bd = d; best = Math.abs(px - cx) / (x1 - x0) > Math.abs(pz - cz) / (z1 - z0) ? (px > cx ? 'e' : 'w') : (pz > cz ? 'n' : 's'); }
    }
    return best;
  }
  // ---- houses she can walk into: hollow walls with the door open, a ceiling, a wooden floor and a few pieces of furniture.
  // While she is inside, the roof, the ceiling and the walls between the camera and her are hidden.
  const INSIDE = [], TH = 0.2;
  function hollow(o) {
    const { x0, z0, x1, z1, y, wallH, sides, DOOR, D, add, r } = o, walls = { s: [], n: [], e: [], w: [] }, hideAlways = [];
    const piece = (f, t0, t1, ya, yb) => {
      if (t1 - t0 < 0.02 || yb - ya < 0.02) return;
      const [ax, az, bx, bz, nx, nz] = sides[f], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
      const pa = [ax + ux * t0 - nx * TH / 2, az + uz * t0 - nz * TH / 2], pb = [ax + ux * t1 - nx * TH / 2, az + uz * t1 - nz * TH / 2];
      const w = Math.abs(pb[0] - pa[0]) || TH, d = Math.abs(pb[1] - pa[1]) || TH;
      const b = add(L.box((pa[0] + pb[0]) / 2, ya, (pa[1] + pb[1]) / 2, w, yb - ya, d, o.wallC), o.wallMat); b.solid.surface = o.wallSurf; walls[f].push(b);
    };
    for (const f of Object.keys(sides)) {
      const [ax, az, bx, bz] = sides[f], len = Math.hypot(bx - ax, bz - az);
      if (DOOR && DOOR.f === f) { piece(f, 0, DOOR.t - DOOR.dw / 2, y, y + wallH); piece(f, DOOR.t + DOOR.dw / 2, len, y, y + wallH); piece(f, DOOR.t - DOOR.dw / 2, DOOR.t + DOOR.dw / 2, y + DOOR.dh, y + wallH); }
      else piece(f, 0, len, y, y + wallH);
    }
    const ceilY = y + Math.min(wallH, FLOOR_H);
    const ceil = add(L.box((x0 + x1) / 2, ceilY - 0.15, (z0 + z1) / 2, x1 - x0 - TH * 2, 0.15, z1 - z0 - TH * 2, 0xe8e0d0), skin('plaster', '#efe8da'));
    if (ceilY < y + wallH - 0.1) hideAlways.push(ceil);
    // the floor: planks just above the footing
    const floorMat = skin('planks', '#b48a5a'), fl = new T.Mesh(new T.PlaneGeometry(x1 - x0 - TH * 2, z1 - z0 - TH * 2), floorMat || new T.MeshLambertMaterial({ color: 0xb48a5a }));
    fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, y + 0.01, (z0 + z1) / 2); fl.receiveShadow = true;
    { const uv = fl.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0), uv.getY(i) * (z1 - z0)); }
    gb.render.scene.add(fl);
    // furniture: against the walls away from the door; solid, low enough to climb onto
    const ix0 = x0 + TH + 0.1, iz0 = z0 + TH + 0.1, ix1 = x1 - TH - 0.1, iz1 = z1 - TH - 0.1, back = { s: 'n', n: 's', e: 'w', w: 'e' }[DOOR ? DOOR.f : 's'];
    const wood = ['#8a5a3a', '#a0704a', '#6a4a30'][Math.floor(r() * 3)], cloth = ['#c85a5a', '#5a7ac8', '#6aa060', '#d8b048'][Math.floor(r() * 4)];
    const block = (cx2, cz2, w, h2, d, hex, top) => { const b = add(L.box(cx2, y, cz2, w, h2, d, parseInt(hex.slice(1), 16))); b.solid.surface = 'wood'; if (top) D.cube(cx2 - w / 2 + 0.02, y + h2, cz2 - d / 2 + 0.02, cx2 + w / 2 - 0.02, y + h2 + 0.06, cz2 + d / 2 - 0.02, top); return b; };
    const along = (f, t, off) => (f === 'n' ? [ix0 + (ix1 - ix0) * t, iz1 - off] : f === 's' ? [ix0 + (ix1 - ix0) * t, iz0 + off] : f === 'e' ? [ix1 - off, iz0 + (iz1 - iz0) * t] : [ix0 + off, iz0 + (iz1 - iz0) * t]);
    const turn = (f, w, d) => (f === 'n' || f === 's' ? [w, d] : [d, w]);
    { const p = along(back, 0.25, 1.05), sz = turn(back, 1.1, 2); block(p[0], p[1], sz[0], 0.5, sz[1], wood, cloth); }          // a bed
    { const p = along(back, 0.75, 0.3), sz = turn(back, 1.4, 0.4); block(p[0], p[1], sz[0], 1.8, sz[1], wood); }                 // a shelf
    { const c = [(ix0 + ix1) / 2 + (r() - 0.5) * 0.6, (iz0 + iz1) / 2 + (r() - 0.5) * 0.6]; block(c[0], c[1], 1.1, 0.75, 0.8, wood, '#c8a070');   // a table and stools
      for (const q of [[-0.85, 0], [0.85, 0]]) block(c[0] + q[0], c[1] + q[1], 0.4, 0.45, 0.4, wood); }
    D.quad([ix0 + 0.6, y + 0.02, iz0 + 0.6], [ix1 - 0.6, y + 0.02, iz0 + 0.6], [ix1 - 0.6, y + 0.02, iz1 - 0.6], [ix0 + 0.6, y + 0.02, iz1 - 0.6], cloth);   // a rug
    return { walls, ceil, floor: fl, hideAlways, x0, z0, x1, z1, y, roofParts: o.roofParts, shown: true };
  }
  function cutaway() {
    if (!INSIDE.length) return;
    const hh = gb.hero && gb.hero.hero, p = hh && hh.state && hh.state.pos, cam = gb.render.camera.position;
    for (const h of INSIDE) {
      const I = h.inner, inn = p && p.x > I.x0 && p.x < I.x1 && p.z > I.z0 && p.z < I.z1 && p.y > I.y - 0.5 && p.y < I.y + 2.6;
      const vis = (b, v) => { const m = b.mesh || b; if (m.visible !== v) m.visible = v; };
      for (const b of I.roofParts) vis(b, !inn);
      vis(I.ceil, !inn); vis(h.deco, !inn);
      for (const b of I.hideAlways) vis(b, !inn);
      for (const f of Object.keys(I.walls)) {
        const facing = inn && ((f === 's' && cam.z < I.z0 + 0.5) || (f === 'n' && cam.z > I.z1 - 0.5) || (f === 'w' && cam.x < I.x0 + 0.5) || (f === 'e' && cam.x > I.x1 - 0.5));
        for (const b of I.walls[f]) vis(b, !facing);
      }
    }
  }
  gb.phase('camera', () => cutaway());
  function house(s) {
    const r = rngOf((s.seed || 1) * 7919 + 13);
    let [x0, z0, x1, z1] = s.area || (() => { const st = STYLE[s.style] || STYLE.cottage, a = s.at || [0, 0], w = st.size[0], d = st.size[1]; return [a[0] - w / 2, a[a.length - 1] - d / 2, a[0] + w / 2, a[a.length - 1] + d / 2]; })();
    const W0 = x1 - x0, D0 = z1 - z0, small = Math.min(W0, D0);
    const style = STYLE[s.style] ? s.style : small < 4.5 ? 'hut' : small < 5.5 && Math.max(W0, D0) > 7 ? 'townhouse' : W0 * D0 > 70 ? (r() < 0.5 ? 'barn' : 'house') : pickOf(r, ['cottage', 'cottage', 'house', 'shop', 'cabin']);
    const St = STYLE[style], face = s.face || nearestPathSide(x0, z0, x1, z1) || 's';
    let chim = null;   // the top of the chimney (kits/particles smokes it)
    const floors = s.floors || St.floors, wallH = St.tall || floors * FLOOR_H, wallC = s.wall || pickOf(r, St.wall || PASTEL), roofC = s.roof || pickOf(r, St.roofs || ROOFS);
    const trim = pickOf(r, ['#f4f0e6', '#5a4030', '#3a4a5a', '#6a3a2a']), shutC = pickOf(r, ['#3a6a8a', '#5a8a4a', '#8a3a3a', '#2f4a3a', '#c8a040']);
    // the ground under it: sit on the highest corner, fill below with a stone footing
    const hs = [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]].map((q) => ground(q[0], q[1]));
    const lo = Math.min(...hs), hi = Math.max(...hs), y = hi + 0.12;
    const parts = [], D = deco(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = W0, Dd = D0;
    const add = (b, mat) => { if (mat) b.mesh.material = mat; parts.push(b); gb.emit('levelMesh', b.mesh); return b; };
    add(L.box(cx, lo - 0.3, cz, W + 0.3, y - lo + 0.3, Dd + 0.3, 0x8d949c), skin('stone', '#c8c2b8'));   // footing
    const inside = !!s.inside && !St.big, wallMat = skin(St.walls, wallC), wallSurf = St.walls === 'logs' || St.walls === 'planks' ? 'wood' : 'concrete';
    const nParts0 = parts.length;
    if (!inside) { const walls = add(L.box(cx, y, cz, W, wallH, Dd, wallC), wallMat); walls.solid.surface = wallSurf; }
    const top = y + wallH;
    // the roof
    const ridgeX = W >= Dd, ov = 0.35;
    if (St.roof === 'gable') {
      const span = (ridgeX ? Dd : W) / 2 + ov, len = (ridgeX ? W : Dd) + ov * 2, rh = Math.min(3.2, span * St.pitch * 1.6);
      const m = skin('shingles', roofC);
      if (ridgeX) { add(L.ramp(cx, top, cz - span / 2, len, rh, span, '+z', roofC), m); add(L.ramp(cx, top, cz + span / 2, len, rh, span, '-z', roofC), m); }
      else { add(L.ramp(cx - span / 2, top, cz, len, rh, span, '+x', roofC), m); add(L.ramp(cx + span / 2, top, cz, len, rh, span, '-x', roofC), m); }
      // the gable ends in the wall colour, a little proud of the roof's own ends
      const e = 0.02, hr = rh * (1 - ov / span);
      if (ridgeX) for (const xe of [x0 - e, x1 + e]) D.tri([xe, top, z0], [xe, top, z1], [xe, top + hr, cz], wallC);
      else for (const ze of [z0 - e, z1 + e]) D.tri([x0, top, ze], [x1, top, ze], [cx, top + hr, ze], wallC);
      if (St.chimney) { const ccx = ridgeX ? x0 + W * (0.2 + r() * 0.6) : cx + (r() < 0.5 ? -1 : 1) * W * 0.22, ccz = ridgeX ? cz + (r() < 0.5 ? -1 : 1) * Dd * 0.22 : z0 + Dd * (0.2 + r() * 0.6); add(L.box(ccx, top, ccz, 0.7, rh + 0.6, 0.7, 0x9a6a5a), skin('brick', '#c89a8a')); chim = { x: ccx, y: top + rh + 0.65, z: ccz }; }
    } else if (St.roof === 'flat') {
      add(L.box(cx, top, cz, W, 0.15, Dd, 0x8a8f96));
      for (const q of [[cx, z0 + 0.12, W, 0.24], [cx, z1 - 0.12, W, 0.24]]) add(L.box(q[0], top, q[1], q[2], 0.5, q[3], 0x8d949c));
      for (const q of [[x0 + 0.12, cz], [x1 - 0.12, cz]]) add(L.box(q[0], top, q[1], 0.24, 0.5, Dd - 0.48, 0x8d949c));
      D.cube(x0 - 0.06, top - 0.25, z0 - 0.06, x1 + 0.06, top - 0.1, z1 + 0.06, trim);
    } else if (St.roof === 'cone') {
      add(L.box(cx, top, cz, W + 0.2, 0.2, Dd + 0.2, 0x8d949c));
      const g = new T.ConeGeometry(Math.max(W, Dd) * 0.78, Math.max(W, Dd) * 1.1, 4, 1); g.rotateY(Math.PI / 4); g.translate(cx, top + 0.2 + Math.max(W, Dd) * 0.55, cz);
      const p = g.toNonIndexed().attributes.position; for (let i = 0; i < p.count; i += 3) D.tri([p.getX(i), p.getY(i), p.getZ(i)], [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)], [p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)], roofC);
    }
    // the facades: door on the face side, windows every couple of metres on each floor
    const sides = { s: [x0, z0, x1, z0, 0, -1], n: [x1, z1, x0, z1, 0, 1], e: [x1, z0, x1, z1, 1, 0], w: [x0, z1, x0, z0, -1, 0] };
    let DOOR = null; const NW = deco(); const DIs = inside ? { s: deco(), n: deco(), e: deco(), w: deco() } : null;
    const glass = '#3a4a5a', lit = '#6a7a8a';
    for (const f of Object.keys(sides)) {
      const [ax, az, bx, bz, nx, nz] = sides[f], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, o = 0.04;
      const at = (t, yy, out) => [ax + ux * t + nx * (o + (out || 0)), yy, az + uz * t + nz * (o + (out || 0))];
      const panel = (t0, t1, y0, y1, hex, out) => { const a = at(t0, y0, out), b = at(t1, y0, out), c2 = at(t1, y1, out), d2 = at(t0, y1, out); D.quad(a, b, c2, d2, hex); };
      const box2 = (t0, t1, y0, y1, depth, hex) => { const a = at(t0, y0, 0), b = at(t1, y1, depth); D.cube(Math.min(a[0], b[0]), y0, Math.min(a[2], b[2]), Math.max(a[0], b[0]), y1, Math.max(a[2], b[2]), hex); };
      const door = f === face ? len / 2 + (St.wide ? -len * 0.18 : (r() - 0.5) * Math.max(0, len - 3)) : null;
      if (door !== null) {
        const dw = St.big ? Math.min(3.2, len * 0.45) : inside ? 1.4 : 1.1, dh = St.big ? 3.4 : 2.15;
        const doorCol = St.big ? wallC : pickOf(r, ['#6a4a2a', '#4a5a6a', '#7a3a2a', '#3a5a3a']);
        DOOR = { f, t: door, dw, dh, col: doorCol };
        if (inside) {   // a frame round the opening, on the outside and the inside
          for (const q of [[door - dw / 2 - 0.12, door - dw / 2], [door + dw / 2, door + dw / 2 + 0.12]]) { const a = at(q[0], y, -0.3), b = at(q[1], y + dh + 0.12, 0.06); D.cube(Math.min(a[0], b[0]), y, Math.min(a[2], b[2]), Math.max(a[0], b[0]), y + dh + 0.12, Math.max(a[2], b[2]), trim); }
          { const a = at(door - dw / 2 - 0.12, y, -0.3), b = at(door + dw / 2 + 0.12, y, 0.06); D.cube(Math.min(a[0], b[0]), y + dh, Math.min(a[2], b[2]), Math.max(a[0], b[0]), y + dh + 0.12, Math.max(a[2], b[2]), trim); }
        } else {
          box2(door - dw / 2 - 0.12, door + dw / 2 + 0.12, y, y + dh + 0.12, 0.06, trim);
          panel(door - dw / 2, door + dw / 2, y, y + dh, doorCol, 0.07);
        }
        if (St.big) { const a = at(door - dw / 2, y, 0.08), b = at(door + dw / 2, y + dh, 0.08); D.quad(a, at(door - dw / 2 + 0.15, y, 0.08), b, at(door + dw / 2 - 0.15, y + dh, 0.08), '#f0ece4'); D.quad(at(door + dw / 2, y, 0.08), at(door + dw / 2 - 0.15, y, 0.08), at(door - dw / 2, y + dh, 0.08), at(door - dw / 2 + 0.15, y + dh, 0.08), '#f0ece4'); }
        else if (!inside) D.cube(...(() => { const k = at(door + dw / 2 - 0.2, y + 1, 0.12); return [k[0] - 0.04, k[1], k[2] - 0.04, k[0] + 0.04, k[1] + 0.08, k[2] + 0.04]; })(), '#d8b048');
        if (St.awning) {   // a striped awning over the door and the shop window: solid, she can stand on it
          const t0 = Math.max(0.3, door - dw / 2 - 2.6), t1 = Math.min(len - 0.3, door + dw / 2 + 0.5), ay = y + 2.6, c1 = pickOf(r, ['#c84a3a', '#3a7a5a', '#3a5a9a', '#c89a3a']);
          for (let t = t0, k = 0; t < t1; t += 0.5, k++) { const a = at(t, ay + 0.5, 0), b = at(Math.min(t1, t + 0.5), ay + 0.5, 0), c2 = at(Math.min(t1, t + 0.5), ay, 1.3), d2 = at(t, ay, 1.3); D.quad(a, b, c2, d2, k % 2 ? '#f4f0e6' : c1); }
          if (St.sign) box2(door - 1.2, door + 1.2, ay + 0.75, ay + 1.35, 0.1, pickOf(r, ['#5a3a2a', '#2f4a3a', '#3a3a5a']));
          panel(t0 + 0.2, door - dw / 2 - 0.35, y + 0.6, y + 2.2, glass, 0.06); box2(t0 + 0.1, door - dw / 2 - 0.25, y + 0.45, y + 0.6, 0.18, trim);
        }
        if (St.porch) { const t0 = door - 1.6, t1 = door + 1.6, a = at(t0, y, 0), b = at(t1, y, 1.6); add(L.box((a[0] + b[0]) / 2, y - 0.25, (a[2] + b[2]) / 2, Math.abs(b[0] - a[0]) || 0.1, 0.25, Math.abs(b[2] - a[2]) || 0.1, 0x8b6f4e), skin('planks', '#c8a070')); for (const t of [t0 + 0.1, t1 - 0.1]) box2(t - 0.08, t + 0.08, y, y + 2.4, 1.5, '#6a4a30'); const c1 = at(t0, y + 2.4, 0), c2 = at(t1, y + 2.4, 0), c3 = at(t1, y + 2.2, 1.7), c4 = at(t0, y + 2.2, 1.7); D.quad(c1, c2, c3, c4, roofC); }
      }
      for (let fl = 0; fl < floors; fl++) {
        if (St.big) break;
        const wy = y + fl * FLOOR_H + 1, n = Math.max(1, Math.floor((len - 0.6) / 2.2));
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) * len / n; if (fl === 0 && door !== null && Math.abs(t - door) < (St.awning ? 3.4 : 1.4)) continue;
          if (fl === 0 && St.awning && f === face) continue;
          const ww = style === 'tower' ? 0.5 : 0.9, wh = style === 'tower' ? 1 : 1.2;
          box2(t - ww / 2 - 0.1, t + ww / 2 + 0.1, wy - 0.1, wy + wh + 0.1, 0.05, trim);
          if (inside && fl === 0) { const DI = DIs[f], a = at(t - ww / 2 - 0.08, wy - 0.08, -TH - 0.06), b = at(t + ww / 2 + 0.08, wy + wh + 0.08, -TH - 0.02); DI.cube(Math.min(a[0], b[0]), wy - 0.08, Math.min(a[2], b[2]), Math.max(a[0], b[0]), wy + wh + 0.08, Math.max(a[2], b[2]), trim); const c = at(t - ww / 2, wy, -TH - 0.07), d = at(t + ww / 2, wy, -TH - 0.07), e2 = at(t + ww / 2, wy + wh, -TH - 0.07), f2 = at(t - ww / 2, wy + wh, -TH - 0.07); DI.quad(c, d, e2, f2, '#9fc4dc'); }
          panel(t - ww / 2, t + ww / 2, wy, wy + wh, r() < 0.3 ? lit : glass, 0.06);
          const hz = Math.abs(Math.sin(t * 12.9898 + wy * 78.233 + ax * 3.7 + az * 5.3) * 43758.5453) % 1;   // not r(): the house's own dice stay as they were
          if (hz < 0.6) { const a = at(t - ww / 2, wy, 0.065), b = at(t + ww / 2, wy, 0.065), c2 = at(t + ww / 2, wy + wh, 0.065), d2 = at(t - ww / 2, wy + wh, 0.065); NW.quad(a, b, c2, d2, hz < 0.3 ? '#ffd890' : '#ffc070'); }
          panel(t - 0.03, t + 0.03, wy, wy + wh, trim, 0.07); panel(t - ww / 2, t + ww / 2, wy + wh / 2 - 0.03, wy + wh / 2 + 0.03, trim, 0.07);
          if (St.shutters === true || (St.shutters && r() < St.shutters)) { panel(t - ww / 2 - 0.45, t - ww / 2 - 0.08, wy, wy + wh, shutC, 0.07); panel(t + ww / 2 + 0.08, t + ww / 2 + 0.45, wy, wy + wh, shutC, 0.07); }
          if (St.boxes && fl === 0) { box2(t - ww / 2, t + ww / 2, wy - 0.3, wy - 0.05, 0.3, '#7a5038'); for (let k = 0; k < 4; k++) { const q = at(t - ww / 2 + 0.12 + k * (ww - 0.24) / 3, wy - 0.05, 0.18); D.cube(q[0] - 0.07, q[1], q[2] - 0.07, q[0] + 0.07, q[1] + 0.14, q[2] + 0.07, pickOf(r, ['#e05a6a', '#f4d040', '#f4f0f0', '#c070e0'])); } }
        }
      }
      // corner boards and a band between floors
      if (St.walls === 'plaster') { panel(-0.02, 0.14, y, top, trim, 0.05); panel(len - 0.14, len + 0.02, y, top, trim, 0.05); for (let fl = 1; fl < floors; fl++) panel(0, len, y + fl * FLOOR_H - 0.08, y + fl * FLOOR_H + 0.08, trim, 0.05); }
    }
    let inner = null;
    if (inside) inner = hollow({ x0, z0, x1, z1, y, wallH, wallC, wallMat, wallSurf, sides, DOOR, D, add, r, St, roofParts: parts.slice(nParts0) });
    const dm = D.mesh(); gb.render.scene.add(dm);
    if (inner) { inner.innerDeco = []; for (const f of Object.keys(DIs)) { const m = DIs[f].mesh(); gb.render.scene.add(m); inner.innerDeco.push(m); inner.walls[f].push(m); } }
    const nw = NW.mesh(); nw.material = WINLIT; nw.castShadow = false; nw.receiveShadow = false; nw.visible = NIGHT.on; nw.name = 'night windows'; gb.render.scene.add(nw);
    let door = null;
    if (DOOR) { const sd = sides[DOOR.f], len = Math.hypot(sd[2] - sd[0], sd[3] - sd[1]); door = [sd[0] + (sd[2] - sd[0]) / len * DOOR.t + sd[4] * 0.9, sd[1] + (sd[3] - sd[1]) / len * DOOR.t + sd[5] * 0.9]; }
    const h = { parts, deco: dm, style, face, area: [x0, z0, x1, z1], inner, windows: nw, door, chimney: chim };
    NIGHT.list.push(h);
    if (inner) { inner.deco = dm; INSIDE.push(h); }
    if (s.yard && gb.dressing) h.yard = gb.dressing.yard({ x0, z0, x1, z1, face, style, seed: s.seed || 1 });
    return h;
  }
  function unhouse(h) {
    for (const p of h.parts) L.removePiece ? L.removePiece(p) : null;
    gb.render.scene.remove(h.deco); h.deco.geometry.dispose();
    gb.render.scene.remove(h.windows); h.windows.geometry.dispose(); const ni = NIGHT.list.indexOf(h); if (ni >= 0) NIGHT.list.splice(ni, 1);
    if (h.yard && gb.dressing) gb.dressing.drop(h.yard);
    if (h.inner) { gb.render.dispose(h.inner.floor); for (const m of h.inner.innerDeco || []) { gb.render.scene.remove(m); m.geometry.dispose(); } const i = INSIDE.indexOf(h); if (i >= 0) INSIDE.splice(i, 1); }
  }
  gb.thing('house', { label: 'House', fields: { style: Object.keys(STYLE), face: ['s', 'n', 'e', 'w'] }, place: (s) => house(s), remove: (h) => unhouse(h) });
  return { STYLE, house, NIGHT, lights,
    kit: {
      house: (x0, z0, x1, z1, o) => gb.kit.place(Object.assign({ type: 'house', area: [x0, z0, x1, z1] }, o || {})),
      houseStyles: () => Object.keys(STYLE), houseLights: (on) => (on === undefined ? NIGHT.on : lights(on)),
      houseDoors: () => NIGHT.list.filter((h) => h.door).map((h) => h.door.map((v) => Math.round(v * 10) / 10))
    } };
});
