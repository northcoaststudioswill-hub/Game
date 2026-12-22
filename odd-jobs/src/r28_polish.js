// ===== r28_polish.js (round 24, polish): visible flaws in what already exists, no new content =====
// Owner: "build tall, not wide" — nothing clipping or floating, buildings meet the street, collision right.
// Everything here adjusts existing things at build time (before perf6 merges the static world) or wraps an
// existing function; every step is in try/catch and falls back to the original behaviour.
//  1. ground: gH21 (physics, props, people, cars) blended the 4 m height grid bilinearly, but the ground mesh is
//     drawn as two triangles per cell, so on hills things floated or sank up to 0.4 m. gH21 now follows the
//     drawn triangles exactly (same values at every grid point, so the mesh itself is unchanged).
//  2. the chapter cars spawned with two wheels on the curb (hatchback by Zeke's at -215,-6 and the others on
//     the main drag): a car parked parallel to a road within 1.6 m of the curb is set back into the lane.
//  3. NPCs whose stand spot is just inside a building wall (Vern by the tow yard, King Soggy at the pier
//     shed) step out of it.
//  4. the two lot buildings that poked 4-7 m through the Lantern Dome wall now stand inside it.
//  5-7. trees whose crowns cut into a building's walls step away from it (or have the crown trimmed a little);
//     mbsouth weed tufts and pleast flower heads that hovered 0.08-0.14 m over the lawn sit on the ground.
//  8. the title screen fits a phone held sideways (smaller logo and buttons on short screens, can scroll).
//  Counts: window.__oj28polish.M28polish.fixes; checks: harness/t28polish.mjs.
const M28polish = { err: 0, firstErr: '', fixes: {}, notes: [], steps: {} };
function err28polish(e, where) { M28polish.err++; if (!M28polish.firstErr) M28polish.firstErr = (where || '') + ': ' + String(e && e.stack || e).slice(0, 300); }
function fix28polish(k, n) { M28polish.fixes[k] = (M28polish.fixes[k] || 0) + (n == null ? 1 : n); }

// ---------- 1. ground height follows the drawn triangles ----------
try {
  const _gH28polish = gH21;
  gH21 = function (x, z) {
    try {
      if (!TR21.on) return 0;
      const fx = (x - TR21.x0) / TR21.s, fz = (z - TR21.z0) / TR21.s, i = Math.floor(fx), j = Math.floor(fz);
      if (!(i >= 0 && j >= 0 && i < TR21.nx - 1 && j < TR21.nz - 1)) return 0;
      const u = fx - i, v = fz - j, H = TR21.h, n = TR21.nx, k = j * n + i;
      // PlaneGeometry splits each cell along the (i, j+1)-(i+1, j) diagonal
      if (u + v <= 1) return H[k] + u * (H[k + 1] - H[k]) + v * (H[k + n] - H[k]);
      return H[k + n + 1] + (1 - u) * (H[k + n] - H[k + n + 1]) + (1 - v) * (H[k + 1] - H[k + n + 1]);
    } catch (e) { err28polish(e, 'gH'); return _gH28polish(x, z); }
  };
  fix28polish('groundTri');
} catch (e) { err28polish(e, 'gH wrap'); }

// ---------- 2. chapter cars clear of the curb ----------
function curb28polish(x, z, yaw) {
  const half = ROAD_W / 2;
  for (const [ax, az, bx, bz] of ROADS) {
    const vert = ax === bx; if (!vert && az !== bz) continue;
    const along = vert ? z : x, lo = vert ? Math.min(az, bz) : Math.min(ax, bx), hi = vert ? Math.max(az, bz) : Math.max(ax, bx);
    if (along < lo + half || along > hi - half) continue; // not at junction mouths
    const d = vert ? x - ax : z - az, ad = Math.abs(d);
    const par = vert ? Math.abs(Math.sin(yaw)) < 0.3 : Math.abs(Math.cos(yaw)) < 0.3;
    if (!par || ad < half - 1.6 || ad > half + 0.9) continue;
    const nd = Math.sign(d || 1) * (half - 1.75);
    fix28polish('carCurb');
    return vert ? [ax + nd, z] : [x, az + nd];
  }
  return [x, z];
}
try {
  const _spawnCar28polish = spawnCar;
  spawnCar = function (type, x, z, yaw) {
    try { const q = curb28polish(x, z, yaw || 0); if (q[0] !== x || q[1] !== z) M28polish.notes.push('car ' + type + ' ' + (+x).toFixed(1) + ',' + (+z).toFixed(1) + ' -> ' + q[0].toFixed(2) + ',' + q[1].toFixed(2)); x = q[0]; z = q[1]; } catch (e) { err28polish(e, 'spawnCar'); }
    return _spawnCar28polish.call(this, type, x, z, yaw);
  };
} catch (e) { err28polish(e, 'spawnCar wrap'); }

// ---------- 3. NPC stand spots out of walls ----------
try {
  const _placeNPC28polish = placeNPC;
  placeNPC = function (id, x, z, yaw) {
    const n = _placeNPC28polish.apply(this, arguments);
    try {
      if (n && n.rig && n.rig.root) {
        for (const b of COLL) {
          if (!(n.x > b.x0 && n.x < b.x1 && n.z > b.z0 && n.z < b.z1)) continue;
          const opts = [[b.x0 - 0.45 - n.x, 0], [b.x1 + 0.45 - n.x, 0], [0, b.z0 - 0.45 - n.z], [0, b.z1 + 0.45 - n.z]].sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
          const [dx, dz] = opts[0]; if (Math.hypot(dx, dz) > 2.2) break; // deep inside means it's deliberate (a booth, a counter): leave it
          const nx = n.x + dx, nz = n.z + dz; if (COLL.some(c => nx > c.x0 && nx < c.x1 && nz > c.z0 && nz < c.z1)) break;
          n.x = nx; n.z = nz; if (n.home) { n.home[0] = nx; n.home[1] = nz; } n.rig.root.position.x = nx; n.rig.root.position.z = nz;
          M28polish.notes.push('npc ' + id + ' out of wall by ' + dx.toFixed(2) + ',' + dz.toFixed(2)); fix28polish('npcWall'); break;
        }
      }
    } catch (e) { err28polish(e, 'placeNPC'); }
    return n;
  };
} catch (e) { err28polish(e, 'placeNPC wrap'); }

// ---------- 4. buildings that poked through the Lantern Dome wall ----------
// Pocket Lantern's lot rule tested a rectangle, not the dome's ellipse, so two buildings straddled the wall:
// a town20 house (lot near 44-53, 108-124) and an old filler house (262-275, 151-164). Each is fitted inside
// when it is built (so every later dressing pass dresses it where it stands): the filler keeps the corner deepest
// inside and turns its door away from the wall; the lot house steps toward its street into its front yard (the
// bushes and the front walk come with it) and gets a little narrower and shallower. Until the world is built,
// the collision box keeps its old size, so every random lot and tree after it lands exactly where it did.
const DOME28polish = { pend: [], lot: null, inFiller: false, moved: [], stuck: [] };
function wall28polish(x, z) { const a = (x - LD.x) / LD.rx, b = (z - LD.z) / LD.rz, q = Math.sqrt(a * a + b * b), d = Math.hypot(x - LD.x, z - LD.z); return q > 1e-6 ? (q - 1) * d / q : -1e9; } // metres outside the wall (negative inside)
function rectIn28polish(x0, x1, z0, z1, m) { for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, (z0 + z1) / 2, z1]) if (wall28polish(x, z) > -m) return false; return true; }
function crosses28polish(x0, x1, z0, z1) { if (x1 < 40) return false; let lo = 1e9, hi = -1e9; for (const x of [x0, x1]) for (const z of [z0, z1]) { const w = wall28polish(x, z); lo = Math.min(lo, w); hi = Math.max(hi, w); } return lo < -0.5 && hi > 0 && wall28polish((x0 + x1) / 2, (z0 + z1) / 2) < 0; }
const DOMEM28polish = 1.9; // clear of the wall line: the gold tube is 1.2 m round it
try {
  const _bld28polish = building;
  building = function (x, z, w, d, h, wall, roof, o) {
    o = o || {};
    let plan = null;
    try {
      const sw = o.rot && Math.abs(Math.sin(o.rot)) > 0.5, ex = sw ? d : w, ez = sw ? w : d; // world footprint
      if (crosses28polish(x - ex / 2, x + ex / 2, z - ez / 2, z + ez / 2)) {
        if (DOME28polish.inFiller && !o.rot) plan = planFiller28polish(x, z, w, d);
        else if (DOME28polish.lot && o.home20) plan = planLot28polish(x, z, w, d, o.rot || 0);
        if (!plan) DOME28polish.stuck.push([+x.toFixed(1), +z.toFixed(1)]);
      }
    } catch (e) { err28polish(e, 'dome plan'); plan = null; }
    if (!plan) return _bld28polish.apply(this, arguments);
    const n0 = COLL.length;
    const g = _bld28polish.call(this, plan.x, plan.z, plan.w, plan.d, h, wall, roof, Object.assign({}, o, plan.o));
    try {
      const c = COLL[COLL.length - 1];
      if (COLL.length === n0 + 1 && c) { const nb = { x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1 }; const sw = o.rot && Math.abs(Math.sin(o.rot)) > 0.5, ex = sw ? d : w, ez = sw ? w : d;
        c.x0 = x - ex / 2; c.x1 = x + ex / 2; c.z0 = z - ez / 2; c.z1 = z + ez / 2; DOME28polish.pend.push({ c, nb, from: [x, z, w, d], to: [plan.x, plan.z, plan.w, plan.d], kind: plan.kind, lotRect: plan.lotRect }); }
      if (plan.kind === 'lot' && DOME28polish.lot) DOME28polish.lot.plan = plan;
      DOME28polish.moved.push(plan.kind + ' ' + x.toFixed(1) + ',' + z.toFixed(1) + ' ' + w.toFixed(1) + 'x' + d.toFixed(1) + ' -> ' + plan.x.toFixed(1) + ',' + plan.z.toFixed(1) + ' ' + plan.w.toFixed(1) + 'x' + plan.d.toFixed(1));
    } catch (e) { err28polish(e, 'dome coll'); }
    return g;
  };
} catch (e) { err28polish(e, 'building wrap'); }
// an old filler house: keep the corner deepest inside, take the biggest rectangle that clears the wall, door faces in
function planFiller28polish(x, z, w, d) {
  const cs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => [sx, sz, wall28polish(x + sx * w / 2, z + sz * d / 2)]).sort((a, b) => a[2] - b[2]);
  const [sx, sz] = cs[0], ax = x + sx * w / 2, az = z + sz * d / 2; let best = null;
  for (let w2 = w; w2 >= 7; w2 -= 0.25) for (let d2 = d; d2 >= 7; d2 -= 0.25) {
    if (best && w2 * d2 <= best[0] * best[1]) continue;
    const x0 = Math.min(ax, ax - sx * w2), x1 = Math.max(ax, ax - sx * w2), z0 = Math.min(az, az - sz * d2), z1 = Math.max(az, az - sz * d2);
    if (rectIn28polish(x0, x1, z0, z1, DOMEM28polish)) best = [w2, d2, (x0 + x1) / 2, (z0 + z1) / 2]; }
  if (!best) return null;
  const [w2, d2, nx, nz] = best, fz = wall28polish(nx, nz + d2 / 2 + 6), bz = wall28polish(nx, nz - d2 / 2 - 6); // the door is on local +z: turn it round if that side faces the wall
  return { kind: 'filler', x: nx, z: nz, w: w2, d: d2, o: fz > bz ? { rot: Math.PI } : {} };
}
// a town20 lot house: step toward the street (the front walk shortens), narrow and shorten until it clears
function planLot28polish(x, z, w, d, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), vx = s, vz = c, ux = c, uz = -s; // v points at the street, u along it
  const vert = Math.abs(vx) > 0.5; let road = null, best = null;
  for (const R of ROADS) { if ((R[0] === R[2]) !== vert) continue; const lo = vert ? Math.min(R[1], R[3]) : Math.min(R[0], R[2]), hi = vert ? Math.max(R[1], R[3]) : Math.max(R[0], R[2]), a = vert ? z : x; if (a < lo || a > hi) continue;
    const dist = vert ? (R[0] - x) * vx : (R[1] - z) * vz; if (dist > 0 && (!road || dist < road[1])) road = [R, dist]; }
  if (!road) return null;
  const off = road[1], fence = off - 11.45; // the front fence or hedge is 11.45 m from the road centre, measured from the house centre along v
  const maxF = fence - 0.95 - 0.75; // keep room for the bushes in front of the house
  for (let k = 0; d / 2 + k <= maxF + 1e-6; k += 0.25) for (let w2 = w; w2 >= 6.5; w2 -= 0.25) for (let d2 = d; d2 >= 6; d2 -= 0.25) {
    const sc = w2 * d2 - k * 0.6; if (best && sc <= best.sc) continue;
    const fv = d / 2 + k, cv = fv - d2 / 2, px = x + vx * cv, pz = z + vz * cv;
    const ex = vert ? d2 : w2, ez = vert ? w2 : d2;
    if (rectIn28polish(px - ex / 2, px + ex / 2, pz - ez / 2, pz + ez / 2, 1.6)) best = { sc, k, w2, d2, px, pz, cv, fv };
  }
  if (!best) return null;
  const ex = vert ? best.d2 : best.w2, ez = vert ? best.w2 : best.d2;
  return { kind: 'lot', x: best.px, z: best.pz, w: best.w2, d: best.d2, o: {}, k: best.k, fence, front: best.fv, oldFront: d / 2, vx, vz, ux, uz, hx: x, hz: z, lotRect: [best.px - ex / 2, best.px + ex / 2, best.pz - ez / 2, best.pz + ez / 2] };
}
try {
  const _lot28polish = lot20;
  lot20 = function () { DOME28polish.lot = {}; try { return _lot28polish.apply(this, arguments); } finally { DOME28polish.lot = null; } };
  const _put28polish = put20;
  put20 = function (geo, x, y, z, ry, sx, sy, sz, color, kind) {
    const L = DOME28polish.lot, p = L && L.plan;
    if (p) try {
      const rv = (x - p.hx) * p.vx + (z - p.hz) * p.vz, ru = (x - p.hx) * p.ux + (z - p.hz) * p.uz;
      if ((geo === BUSH20 || geo === BLOOM20) && rv > p.oldFront - 0.2 && rv < p.oldFront + 3) { x += p.vx * p.k; z += p.vz * p.k; fix28polish('domeLotBits'); }
      else if (kind === 'paver' && color === 0xd8cfbe && Math.abs(ru) < 0.2 && rv > p.oldFront) { // the front walk: from the new front step to where it met the fence
        const end = rv + sz / 2, st = p.front + 0.3, len = Math.max(0.6, end - st), mid = (st + end) / 2;
        x = p.hx + p.vx * mid; z = p.hz + p.vz * mid; sz = len; geo = uvBox19(sx, sy, len, 2.2); fix28polish('domeLotBits'); }
      else if ((kind === 'stucco' || kind === 'grass') && Math.abs(rv - p.fence) < 0.4 && Math.abs(ru) < sx / 2 + 1.2) { // the fence or hedge now stands close to the door: widen its gap to the door's width
        let lo = ru - sx / 2, hi = ru + sx / 2; if (ru < 0) hi = Math.min(hi, -1.2); else lo = Math.max(lo, 1.2);
        if (hi - lo < 0.15 || sx < 0.2 && (hi - lo) < sx - 1e-6) { fix28polish('domeLotBits'); return; }
        if (hi - lo < sx - 1e-6) { const m = (lo + hi) / 2, dm = m - ru; x += p.ux * dm; z += p.uz * dm; sx = hi - lo; geo = uvBox19(sx, sy, sz, kind === 'grass' ? 1.6 : 1); fix28polish('domeLotBits'); } }
    } catch (e) { err28polish(e, 'put20'); }
    return _put28polish.call(this, geo, x, y, z, ry, sx, sy, sz, color, kind);
  };
  // the filler record is pushed right after building() returns, and the shop sign and picket yard are laid out from it
  // before the world is finished: hand it the house's new footprint at once (lore draws no extra random numbers for size)
  if (typeof FILLER !== 'undefined' && Array.isArray(FILLER)) { const push0 = FILLER.push;
    FILLER.push = function (...a) {
      try { for (const b of a) { const P = b && DOME28polish.pend.find(q => q.kind === 'filler' && !q.rec && Math.abs(q.from[0] - b.x) < 1e-6 && Math.abs(q.from[1] - b.z) < 1e-6);
        if (P) { b.x = P.to[0]; b.z = P.to[1]; b.w = P.to[2]; b.d = P.to[3]; P.rec = true; fix28polish('domeFillerRecord'); } } } catch (e) { err28polish(e, 'FILLER.push'); }
      return push0.apply(this, a); }; }
  const _fil28polish = buildFiller;
  buildFiller = function () { DOME28polish.inFiller = true; try { return _fil28polish.apply(this, arguments); } finally { DOME28polish.inFiller = false; } };
  const _bw28polish = buildWorld;
  buildWorld = function () {
    const r = _bw28polish.apply(this, arguments);
    try { // the world is built: the moved buildings take their real collision, filler record and lot
      for (const P of DOME28polish.pend) {
        const [ox, oz, ow, od] = P.from; Object.assign(P.c, P.nb);
        if (P.kind === 'filler') { const f = FILLER.find(b => Math.abs(b.x - ox) < 1e-6 && Math.abs(b.z - oz) < 1e-6); if (f) { f.x = P.to[0]; f.z = P.to[1]; f.w = P.to[2]; f.d = P.to[3]; } }
        if (P.kind === 'lot' && P.lotRect) { const L = T20.lots.find(q => !q.yard && !q.park && q.x0 <= ox && q.x1 >= ox && q.z0 <= oz && q.z1 >= oz); if (L) [L.x0, L.x1, L.z0, L.z1] = fitLot28polish(L, P.lotRect); const B = T20.blds.find(b => Math.abs(b[0] - ox) < 1e-6 && Math.abs(b[1] - oz) < 1e-6); if (B) { B[0] = P.to[0]; B[1] = P.to[1]; } }
        fix28polish('domeHouse');
      }
    } catch (e) { err28polish(e, 'dome pend'); }
    return r;
  };
} catch (e) { err28polish(e, 'dome wraps'); }
// the lot keeps its driveway side but no longer reaches past the wall
function fitLot28polish(L, R) {
  let x0 = Math.min(L.x0, R[0]), x1 = Math.max(L.x1, R[1]), z0 = Math.min(L.z0, R[2]), z1 = Math.max(L.z1, R[3]);
  for (let i = 0; i < 80 && !rectIn28polish(x0, x1, z0, z1, 0.7); i++) { // pull in whichever side is outside
    const cs = [[x0, z0, 0, 2], [x1, z0, 1, 2], [x0, z1, 0, 3], [x1, z1, 1, 3]].map(q => [q, wall28polish(q[0], q[1])]).sort((a, b) => b[1] - a[1]); const [[, , ix, iz]] = cs[0];
    const bx = ix === 0 ? R[0] - x0 : x1 - R[1], bz = iz === 2 ? R[2] - z0 : z1 - R[3];
    if (bx >= bz && bx > 0.01) { if (ix === 0) x0 = Math.min(R[0], x0 + 0.25); else x1 = Math.max(R[1], x1 - 0.25); }
    else if (bz > 0.01) { if (iz === 2) z0 = Math.min(R[2], z0 + 0.25); else z1 = Math.max(R[3], z1 - 0.25); } else break; }
  return [x0, x1, z0, z1];
}


// ---------- 5. buildings' real heights, for the tree check below ----------
const BLD28polish = [];
try {
  const _bh28polish = building;
  building = function (x, z, w, d, h) { const n = COLL.length, g = _bh28polish.apply(this, arguments); try { if (COLL.length > n) BLD28polish.push({ c: COLL[COLL.length - 1], h: (+h || 4) + 1 }); } catch (e) { err28polish(e, 'bld rec'); } return g; };
} catch (e) { err28polish(e, 'bld wrap'); }

// ---------- 6. mbsouth weed tufts: built for the 0.14 m walk, they hovered over the lawn behind it ----------
try {
  if (typeof weeds26mbsouth === 'function') {
    const _wd28polish = weeds26mbsouth;
    weeds26mbsouth = function (F, lx, lz, n, spread) {
      try {
        if (!F || typeof F.add !== 'function' || typeof F.w !== 'function') return _wd28polish.apply(this, arguments);
        const add0 = F.add;
        F.add = function (geo, col, ax, ly, az, sx, sy, sz, rx, ry, rz, mat) {
          try { if (geo === G26S.weed) { const [wx, wz] = F.w(ax, az), g = Math.max(gH21(wx, wz), walkH23(wx, wz)), bot = ly - sy / 2;
            if (bot > g + 0.03) { ly = g + sy / 2 - 0.02; fix28polish('weedsGrounded'); } } } catch (e) { err28polish(e, 'weed'); }
          return add0.call(this, geo, col, ax, ly, az, sx, sy, sz, rx, ry, rz, mat); };
        try { return _wd28polish.apply(this, arguments); } finally { F.add = add0; }
      } catch (e) { err28polish(e, 'weeds'); }
    };
  }
} catch (e) { err28polish(e, 'weeds wrap'); }

// ---------- 7. after everything is placed: flower heads, trees against walls ----------
const TREE28polish = { trees: 0, hits: 0, moved: 0, shrunk: 0, stuck: [], list: [] };
// every tree made of instances: a trunk (cylinder) and the crown pieces standing over it
function trees28polish() {
  const out = [], ims = [], V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), m4 = new THREE.Matrix4();
  world.traverse(o => { if (o.isInstancedMesh && o.count > 0 && o.geometry && !(o.userData && o.userData.isOutline)) ims.push(o); }); // outlines share their owner's matrices
  const crownGeo = g => /Icosahedron|Dodecahedron|Sphere|Octahedron/.test(g.type);
  const cell = new Map(), key = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4);
  for (const im of ims) { if (im.geometry.type !== 'CylinderGeometry') continue; if (!im.geometry.boundingBox) im.geometry.computeBoundingBox(); im.updateMatrixWorld(true);
    for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); m4.premultiply(im.matrixWorld); const bb = im.geometry.boundingBox.clone().applyMatrix4(m4); const hgt = bb.max.y - bb.min.y, wid = bb.max.x - bb.min.x;
      if (hgt < 1.5 || hgt > 9 || wid > 1.4 || wid < 0.15) continue; const x = (bb.min.x + bb.max.x) / 2, z = (bb.min.z + bb.max.z) / 2; if (bb.min.y > gH21(x, z) + 0.6) continue;
      const k = key(x, z); if (!cell.has(k)) cell.set(k, []); const L = cell.get(k); if (L.some(t => Math.hypot(t.x - x, t.z - z) < 0.1)) continue;
      const t = { im, i, x, z, bb, crowns: [] }; L.push(t); out.push(t); } }
  const seen = new Set(), aid = new Map();
  for (const im of ims) { if (!crownGeo(im.geometry)) continue; if (!im.geometry.boundingBox) im.geometry.computeBoundingBox(); im.updateMatrixWorld(true);
    for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); m4.premultiply(im.matrixWorld); m4.decompose(V, Q, S); const bb = im.geometry.boundingBox.clone().applyMatrix4(m4);
      if (bb.min.y < 1.2 || bb.max.x - bb.min.x < 1.2) continue; if (!aid.has(im.instanceMatrix)) aid.set(im.instanceMatrix, aid.size); const sk = aid.get(im.instanceMatrix) + ':' + i; if (seen.has(sk)) continue; seen.add(sk);
      let best = null, bd = 2.4; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const t of cell.get((Math.floor(V.x / 4) + a) + ',' + (Math.floor(V.z / 4) + b)) || []) { const d = Math.hypot(t.x - V.x, t.z - V.z); if (d < bd && bb.min.y > t.bb.min.y + 1 && bb.min.y < t.bb.max.y + 1.5) { bd = d; best = t; } }
      if (best) best.crowns.push({ im, i, x: V.x, y: V.y, z: V.z, bb }); } }
  return out.filter(t => t.crowns.length);
}
// how far the tree's crown reaches into a building's walls (0 if clear)
function pen28polish(t, dx, dz, k) {
  let worst = 0, box = null; dx = dx || 0; dz = dz || 0; k = k || 1;
  for (const c of t.crowns) { const cx = t.x + dx + (c.x - t.x) * k, cz = t.z + dz + (c.z - t.z) * k, r = Math.min(c.bb.max.x - c.bb.min.x, c.bb.max.z - c.bb.min.z) / 2 * k;
    for (const B of BLD28polish) { const b = B.c; if (c.bb.min.y > B.h) continue; if (cx > b.x0 && cx < b.x1 && cz > b.z0 && cz < b.z1) continue; // a tree inside a building's box is not this
      const nx = Math.max(b.x0, Math.min(cx, b.x1)), nz = Math.max(b.z0, Math.min(cz, b.z1)), d = Math.hypot(cx - nx, cz - nz), p = r - d;
      if (p > worst) { worst = p; box = { b, nx, nz, cx, cz }; } } }
  return { p: worst, box };
}
function free28polish(t, nx, nz) {
  if (onRoad(nx, nz, 0.8) && !onRoad(t.x, t.z, 0.8)) return false;
  if (walkH23(nx, nz) > 0.05 && walkH23(t.x, t.z) < 0.05) return false;
  if (COLL.some(b => nx > b.x0 - 0.6 && nx < b.x1 + 0.6 && nz > b.z0 - 0.6 && nz < b.z1 + 0.6)) return false;
  if (CIRC.some(c => Math.hypot(c.x - t.x, c.z - t.z) > 0.15 && Math.hypot(c.x - nx, c.z - nz) < (c.r || 0.5) + 0.7)) return false;
  if (typeof doorBlocked24 === 'function' && doorBlocked24(nx - 0.8, nx + 0.8, nz - 0.8, nz + 0.8)) return false;
  if (typeof LD !== 'undefined' && (wall28polish(nx, nz) > -1) !== (wall28polish(t.x, t.z) > -1)) return false;
  return true;
}
function setInst28polish(im, i, fn) { const m4 = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(); im.getMatrixAt(i, m4); m4.decompose(V, Q, S); fn(V, S); m4.compose(V, Q, S); im.setMatrixAt(i, m4); im.instanceMatrix.needsUpdate = true; }
function fixTrees28polish() {
  const T = trees28polish(); TREE28polish.trees = T.length; const touched = new Set();
  for (const t of T) {
    const P = pen28polish(t); if (P.p < 0.25) continue; TREE28polish.hits++;
    const { b, nx: bx, nz: bz, cx, cz } = P.box; let ux = cx - bx, uz = cz - bz, l = Math.hypot(ux, uz); if (l < 1e-3) { ux = t.x - (b.x0 + b.x1) / 2; uz = t.z - (b.z0 + b.z1) / 2; l = Math.hypot(ux, uz) || 1; } ux /= l; uz /= l;
    // candidates: step away from the wall, trim the crown, or a little of both (cheapest first)
    const cands = [];
    for (const st of [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.4]) for (let k = 1; k >= 0.699; k -= 0.03) { const sv = st ? Math.max(st, 0) : 0; if (!sv && k === 1) continue; cands.push({ st: sv, k, cost: sv * 0.5 + (1 - k) * 6 }); }
    for (const extra of [0.3, 0.7, 1.2]) if (P.p + extra <= 3.4) cands.push({ st: P.p + extra, k: 1, cost: (P.p + extra) * 0.5 });
    cands.sort((p1, p2) => p1.cost - p2.cost);
    let done = null;
    for (const c of cands) { const dx = ux * c.st, dz = uz * c.st; if (c.st && !free28polish(t, t.x + dx, t.z + dz)) continue; if (pen28polish(t, dx, dz, c.k).p > 0.05) continue; done = { dx, dz, k: c.k }; break; }
    const rec = { x: +t.x.toFixed(1), z: +t.z.toFixed(1), pen: +P.p.toFixed(2) };
    if (done) { const dy = gH21(t.x + done.dx, t.z + done.dz) - gH21(t.x, t.z), k = done.k;
      for (const [im, i, crown] of [[t.im, t.i, false], ...t.crowns.map(c => [c.im, c.i, true])]) { const inv = new THREE.Matrix4().copy(im.matrixWorld).invert();
        setInst28polish(im, i, (V, S) => { const w = V.clone().applyMatrix4(im.matrixWorld); if (crown && k < 1) { w.x = t.x + (w.x - t.x) * k; w.z = t.z + (w.z - t.z) * k; S.x *= k; S.z *= k; } w.x += done.dx; w.y += dy; w.z += done.dz; V.copy(w.applyMatrix4(inv)); }); touched.add(im); }
      if (done.dx || done.dz) {
        for (const c of CIRC) if (Math.hypot(c.x - t.x, c.z - t.z) < 0.15) { c.x += done.dx; c.z += done.dz; }
        for (const L of [typeof TREE_POS !== 'undefined' ? TREE_POS : [], typeof TREES20 !== 'undefined' ? TREES20 : []]) for (const q of L) if (Math.hypot(q[0] - t.x, q[1] - t.z) < 0.15) { q[0] += done.dx; q[1] += done.dz; }
        rec.moved = +Math.hypot(done.dx, done.dz).toFixed(2); TREE28polish.moved++; fix28polish('treeMoved'); }
      if (k < 1) { rec.trim = +k.toFixed(2); TREE28polish.shrunk++; fix28polish('treeTrimmed'); }
    } else TREE28polish.stuck.push(rec);
    TREE28polish.list.push(rec);
  }
  for (const im of touched) { try { im.computeBoundingSphere(); im.computeBoundingBox && im.computeBoundingBox(); } catch (e) {} }
}
// pleast flower heads: stemless, they hung 0.14 m over the grass; set them down on it
function flowers28polish() {
  const m4 = new THREE.Matrix4(); let n = 0;
  world.traverse(o => { if (!o.isInstancedMesh || !o.userData || o.userData.m26pleast !== 'scatter' || o.geometry.type !== 'OctahedronGeometry') return;
    for (let i = 0; i < o.count; i++) setInst28polish(o, i, (V, S) => { const g = gH21(V.x, V.z), bot = V.y - 0.085 * S.y; if (bot > g + 0.02) { V.y = g + 0.085 * S.y - 0.012; n++; } });
    o.computeBoundingSphere(); });
  if (n) fix28polish('flowersGrounded', n);
}
try {
  const _bc28polish = buildCollectibles;
  buildCollectibles = function () {
    const r = _bc28polish.apply(this, arguments);
    try { flowers28polish(); } catch (e) { err28polish(e, 'flowers'); }
    try { fixTrees28polish(); } catch (e) { err28polish(e, 'trees'); }
    return r;
  };
} catch (e) { err28polish(e, 'bc wrap'); }

// ---------- 8. title screen on a phone held sideways: the logo, tagline, three buttons and the fine print came to ~445 px
// of a 390 px (less with Safari's bars) screen and the column was centred with no scroll, so the top of the logo and the fine
// print were cut off. Short screens get a smaller logo and tighter buttons; the column can scroll if it still does not fit.
const CSS28polish = { on: false };
try {
  const st = document.createElement('style'); st.id = 'css28polish';
  st.textContent = '#title{overflow-y:auto;justify-content:safe center}' +
    '@media (max-height:520px){#title{padding:8px 16px}#title h1{font-size:clamp(40px,15vh,120px);letter-spacing:3px}' +
    '#title .sub{font-size:14px;margin:2px 0 10px}#title .btn{padding:9px;margin:4px 0;font-size:16px}#title .fine{margin-top:8px}}';
  document.head.appendChild(st); CSS28polish.on = true; fix28polish('titleShortScreen');
} catch (e) { err28polish(e, 'css'); }

window.__oj28polish = { M28polish, gH: (x, z) => gH21(x, z), walkH: (x, z) => walkH23(x, z), LD: () => LD, DOME28polish, TREE28polish, BLD28polish, trees: () => trees28polish(), pen: (t) => pen28polish(t), CSS28polish };
