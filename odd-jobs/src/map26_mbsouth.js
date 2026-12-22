// ===== map26_mbsouth.js (round 22, map overhaul): the south half of Mistake Bay, under Mayor Glenn's Dome =====
// Area: inDome(x, z) && z >= 0. Polish and finish what is there (no new missions, people or mechanics).
// Fixes: the dome lawn was buried under the wasteland sheet since the terrain pass, billboards stood in the
// sidewalk or on the curb, June's silo stood on the sidewalk (and swallowed a chapter-3 drone), two farm
// fields lay under the road, a shop poked into the sidewalk, the Gas-N-Go mart turned its back to the pumps,
// roads stopped dead in the dirt. Detail: forecourt and pump islands, farm stand and fields, Brick's van lot,
// Mort's garden, Trish & Diane's front, street furniture on the sidewalk edge, dead-end barricades, a maintenance yard and a picnic corner in the empty south band (the rim and gates are not touched).
const M26mbsouth = { err: 0, firstErr: '', fixes: 0, props: 0, coll: 0, tris: 0, draws: 0, meshes: 0, log: [], skipped: 0 };
const MB26S = { cells: new Map(), cs: 40 };
function in26mbsouth(x, z, m) { m = m || 0; return Math.hypot(x - DC.x, z - DC.z) < DR - m && z >= m; }
function log26mbsouth(s) { M26mbsouth.log.push(s); M26mbsouth.fixes++; }
// ---------- part lists, merged per 40 m cell and per material (one vertex-coloured mesh, a few textured ones) ----------
const _m26s = new THREE.Matrix4(), _q26s = new THREE.Quaternion(), _e26s = new THREE.Euler(), _v26s = new THREE.Vector3(), _s26s = new THREE.Vector3();
const G26S = { box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10), cylS: new THREE.CylinderGeometry(0.5, 0.5, 1, 6), sph: new THREE.SphereGeometry(0.5, 8, 6), sphS: new THREE.SphereGeometry(0.5, 6, 4), cone: new THREE.ConeGeometry(0.5, 1, 8), ico: new THREE.IcosahedronGeometry(0.5, 0), disc: new THREE.CylinderGeometry(0.5, 0.5, 1, 14), flat: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), circ: new THREE.CircleGeometry(0.5, 10).rotateX(-Math.PI / 2), weed: new THREE.ConeGeometry(0.5, 1, 4, 1, true) };
function cell26mbsouth(x, z, key) {
  const cs = MB26S.cs, cx = Math.floor(x / cs), cz = Math.floor(z / cs), k = cx + ',' + cz + '|' + key;
  let c = MB26S.cells.get(k); if (!c) MB26S.cells.set(k, c = { key, x: (cx + 0.5) * cs, z: (cz + 0.5) * cs, list: [] }); return c;
}
// a placed frame: local (u along, v across) coordinates, yaw about y (three.js rotation.y convention)
function F26mbsouth(x, z, yaw) {
  const c = Math.cos(yaw || 0), s = Math.sin(yaw || 0), F = { x, z, yaw: yaw || 0 };
  F.w = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  // geo, colour (number) or material key, local pos, size, local rotation [rx, ry, rz], outline flag
  F.add = (geo, col, lx, ly, lz, sx, sy, sz, rx, ry, rz, mat) => {
    const [wx, wz] = F.w(lx, lz); const C = cell26mbsouth(wx, wz, mat ? mat.uuid : (F.solid ? 'vco' : 'vc'));
    _e26s.set(rx || 0, ry || 0, rz || 0); const ql = new THREE.Quaternion().setFromEuler(_e26s), qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), F.yaw);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(wx - C.x, ly, wz - C.z), qy.multiply(ql), new THREE.Vector3(sx, sy, sz));
    C.list.push([geo, mat ? null : new THREE.Color(col), m]); C.mat = mat || null; return F; };
  F.box = (w, h, d, col, lx, ly, lz, rx, ry, rz) => F.add(G26S.box, col, lx, ly, lz, w, h, d, rx, ry, rz);
  F.cyl = (r, h, col, lx, ly, lz, rx, ry, rz, small) => F.add(small ? G26S.cylS : G26S.cyl, col, lx, ly, lz, r * 2, h, r * 2, rx, ry, rz);
  F.ball = (rx_, ry_, rz_, col, lx, ly, lz, small) => F.add(small ? G26S.sphS : G26S.sph, col, lx, ly, lz, rx_ * 2, ry_ * 2, rz_ * 2);
  F.cone = (r, h, col, lx, ly, lz, rx, ry, rz) => F.add(G26S.cone, col, lx, ly, lz, r * 2, h, r * 2, rx, ry, rz);
  F.ico = (r, col, lx, ly, lz, sy) => F.add(G26S.ico, col, lx, ly, lz, r * 2, r * 2 * (sy || 1), r * 2, 0, (lx * 7.3 + lz) % 3, 0);
  F.flat = (w, d, col, lx, ly, lz, ry) => F.add(G26S.flat, col, lx, ly, lz, w, 1, d, 0, ry || 0, 0);
  F.circ = (r, col, lx, ly, lz, sx) => F.add(G26S.circ, col, lx, ly, lz, r * 2 * (sx || 1), 1, r * 2);
  F.disc = (r, h, col, lx, ly, lz, sx) => F.add(G26S.disc, col, lx, ly, lz, r * 2 * (sx || 1), h, r * 2);
  // textured slab (art19 painted textures), UVs sized to the box so the pattern keeps its scale
  F.tbox = (w, h, d, col, kind, ts, lx, ly, lz, ry) => F.add(uvBox19(w, h, d, ts), 0, lx, ly, lz, w, h, d, 0, ry || 0, 0, mat19(col, kind));
  return F;
}
function solid26mbsouth(x, z, yaw) { const F = F26mbsouth(x, z, yaw); F.solid = true; return F; }
function flush26mbsouth() {
  for (const [, C] of MB26S.cells) {
    if (!C.list.length) continue; const parts = []; let n = 0;
    for (const [geo, col, m] of C.list) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); parts.push([g, col, m.determinant() < 0]); n += g.attributes.position.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uvs = C.mat ? new Float32Array(n * 2) : null, cc = C.mat ? null : new Float32Array(n * 3); let off = 0;
    for (const [g, c, flip] of parts) {
      const a = g.attributes.position.array, b = g.attributes.normal.array, u = g.attributes.uv && g.attributes.uv.array, cnt = g.attributes.position.count;
      for (let t = 0; t < cnt; t += 3) for (let k = 0; k < 3; k++) { const si = t + (flip ? [0, 2, 1][k] : k), s = si * 3, d = (off + t + k) * 3;
        pos[d] = a[s]; pos[d + 1] = a[s + 1]; pos[d + 2] = a[s + 2]; nor[d] = b[s]; nor[d + 1] = b[s + 1]; nor[d + 2] = b[s + 2];
        if (cc) { cc[d] = c.r; cc[d + 1] = c.g; cc[d + 2] = c.b; } if (uvs && u) { uvs[(off + t + k) * 2] = u[si * 2]; uvs[(off + t + k) * 2 + 1] = u[si * 2 + 1]; } }
      off += cnt; g.dispose();
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    if (cc) geo.setAttribute('color', new THREE.BufferAttribute(cc, 3)); if (uvs) geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); geo.computeBoundingSphere(); geo.computeBoundingBox();
    const mesh = new THREE.Mesh(geo, C.mat || vcm23()); mesh.position.set(C.x, 0, C.z); mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.map26 = 'mbsouth';
    if (C.key !== 'vco') mesh.userData.noOutline = true;
    world.add(mesh); if (C.key === 'vco') { addOutlines(mesh, true); M26mbsouth.tris += n / 3; M26mbsouth.draws++; }
    M26mbsouth.tris += n / 3; M26mbsouth.draws++; M26mbsouth.meshes++;
  }
  MB26S.cells.clear();
}
// ---------- where things may go ----------
function lotHit26mbsouth(x0, x1, z0, z1, pad) { for (const L of T20.lots) if (x1 + pad > L.x0 && x0 - pad < L.x1 && z1 + pad > L.z0 && z0 - pad < L.z1) return true; return false; }
function collHit26mbsouth(x0, x1, z0, z1, pad) { for (const c of COLL) if (x1 + pad > c.x0 && x0 - pad < c.x1 && z1 + pad > c.z0 && z0 - pad < c.z1) return true; return false; }
function circHit26mbsouth(x0, x1, z0, z1, pad) { for (const c of CIRC) if (c.x + c.r + pad > x0 && c.x - c.r - pad < x1 && c.z + c.r + pad > z0 && c.z - c.r - pad < z1) return true; return false; }
function reserved26mbsouth(x0, x1, z0, z1, pad) {
  const near = (px, pz, r) => px > x0 - r && px < x1 + r && pz > z0 - r && pz < z1 + r;
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (L.door && near(L.door.x, L.door.z, 4 + pad)) return 'door:' + k; }
  for (const k in GIVER_SPOT) { const g = GIVER_SPOT[k]; if (near(g[0], g[1], 3 + pad)) return 'giver:' + k; }
  for (const id in NPCS) { const n = NPCS[id], h = n.home || [n.x, n.z]; if (h && near(h[0], h[1], 3 + pad)) return 'npc:' + id; }
  for (const p of PROPS) { const q = p.mesh ? p.mesh.position : p; if (q && near(q.x, q.z, 1.2 + pad)) return 'prop'; }
  for (const p of PICKUPS) if (near(p.x, p.z, 2 + pad)) return 'pickup';
  for (const A of [DRONES, CARDS, GAGS]) for (const d of A) if (near(d.x, d.z, 1.5 + pad)) return 'drone/card/gag';
  for (const [bx, bz] of BOOTH_POS) if (near(bx, bz, 2.5 + pad)) return 'booth';
  for (const r of RAMPS) if (near(r[0], r[1], r[3] / 2 + 2 + pad)) return 'ramp';
  if (doorBlocked24(x0 - pad, x1 + pad, z0 - pad, z1 + pad)) return 'door24';
  return '';
}
// a footprint (axis box) is free for something solid: in the area (2 m in), off the road and walk line, clear of buildings, lots, trees and spots
function why26mbsouth(x, z, w, d, o) {
  o = o || {}; const pad = o.pad === undefined ? 0.6 : o.pad, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, rp = o.road === undefined ? 5.2 : o.road;
  for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x, z]]) { if (!in26mbsouth(px, pz, 2.2)) return 'area'; if (onRoad(px, pz, rp)) return 'road'; }
  if (!o.noColl && collHit26mbsouth(x0, x1, z0, z1, pad)) return 'coll';
  if (!o.noCirc && circHit26mbsouth(x0, x1, z0, z1, pad * 0.5)) return 'circ';
  if (!o.lotOk && lotHit26mbsouth(x0, x1, z0, z1, o.lotPad === undefined ? 0.3 : o.lotPad)) return 'lot';
  if (!o.noRes) { const r = reserved26mbsouth(x0, x1, z0, z1, o.resPad === undefined ? 0.5 : o.resPad); if (r) return r; }
  const ep = o.excl === undefined ? 2.5 : o.excl; for (const [ex, ez] of EXCL20) if (Math.abs(ex - x) < w / 2 + ep && Math.abs(ez - z) < d / 2 + ep) return 'excl:' + ex + ',' + ez;
  return '';
}
function free26mbsouth(x, z, w, d, o) { return !why26mbsouth(x, z, w, d, o); }
function coll26mbsouth(x, z, w, d) { COLL.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, m26: 'mbsouth' }); M26mbsouth.coll++; }
// the world-space box of a rotated w x d footprint
function aabb26mbsouth(x, z, w, d, yaw) { const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw)); return [w * c + d * s, w * s + d * c]; }
// ---------- finding existing objects (before perf6 merges them) ----------
function worldBox26mbsouth(o) { const b = new THREE.Box3().setFromObject(o); return b; }
function findTop26mbsouth(test) { const out = []; for (const o of world.children) { if (o.userData.map26) continue; try { if (test(o)) out.push(o); } catch (e) { } } return out; }

// =====================================================================================================
// FIXES
// =====================================================================================================
// 1. the dome lawn: terrain21 lifted the wasteland sheet to y 0.03, over the dome's lawn at 0.02, so the whole
// dome read as bare dirt. Sink the wasteland sheet's vertices inside the south half of the dome below the lawn (outside the dome
// nothing changes; the slope back up to the sheet lies under the main drag or under the north half's own lawn).
function fixLawn26mbsouth() {
  const waste = world.children.find(o => o.isMesh && o.userData.soft21 && o.geometry && o.geometry.attributes.position && Math.abs(o.position.x + 200) < 0.1 && Math.abs(o.position.y - 0.03) < 0.005);
  const lawn = world.children.find(o => o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.geometry.parameters && o.geometry.parameters.radius === DR);
  if (!waste || !lawn) { M26mbsouth.skipped++; return; }
  const P = waste.geometry.attributes.position, ox = waste.position.x, oz = waste.position.z; let n = 0;
  for (let v = 0; v < P.count; v++) { const x = P.getX(v) + ox, z = -P.getY(v) + oz; if (z >= -0.5 && Math.hypot(x - DC.x, z - DC.z) < DR - 1.5) { P.setZ(v, -0.3); n++; } } // this half only (mbnorth lays its own lawn over the north half)
  P.needsUpdate = true; waste.geometry.computeBoundingSphere(); M26mbsouth.lawnVerts = n; log26mbsouth('dome lawn uncovered (' + n + ' wasteland vertices sunk)');
}
// 2. billboards standing in the sidewalk or on the curb move onto the lot behind it (whole group + its CIRC posts)
function moveBoard26mbsouth(x, z, nx, nz) {
  const g = world.children.find(o => o.isGroup && Math.abs(o.position.x - x) < 0.05 && Math.abs(o.position.z - z) < 0.05 && o.children.some(c => c.isMesh && c.material && c.material.color && c.material.color.getHex() === 0x5a4a3a));
  if (!g) { M26mbsouth.skipped++; return false; }
  const dx = nx - x, dz = nz - z; g.position.x = nx; g.position.z = nz; g.updateMatrixWorld(true);
  for (const c of CIRC) if (c.r === 0.5 && Math.hypot(c.x - x, c.z - z) < 3.6) { c.x += dx; c.z += dz; }
  log26mbsouth('billboard ' + x + ',' + z + ' -> ' + nx + ',' + nz); return true;
}
// 3. June's silo stood half on the sidewalk (and a chapter-3 drone hovered inside it): slide it 6 m into the farm lot
function moveSilo26mbsouth() {
  const list = findTop26mbsouth(o => o.isMesh && Math.abs(o.position.x + 250) < 0.01 && Math.abs(o.position.z - 40) < 0.01 && (o.geometry === geoCyl || o.geometry === geoCone || /Cylinder|Cone/.test(o.geometry.type)));
  if (!list.length) { M26mbsouth.skipped++; return; }
  for (const o of list) o.position.x = -244;
  const c = CIRC.find(q => q.x === -250 && q.z === 40 && q.r === 4); if (c) c.x = -244;
  M26mbsouth.silo = -244; log26mbsouth('silo off the sidewalk (' + list.length + ' parts)');
}
// 4. the two southern farm field sheets lay under the sidewalk and the road (y 0.04 under 0.1): remove them
function fixFields26mbsouth() {
  let n = 0;
  for (const o of findTop26mbsouth(o => o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 14 && o.geometry.parameters.height === 10 && Math.abs(o.position.z - 84) < 0.1)) { world.remove(o); n++; }
  if (n) log26mbsouth('farm fields under the road removed (' + n + ')');
}


// 5. invisible walls: Brick's van box ran 1.5 m past the van's tail; the produce and potting sheds had 5.6 m squares
// that reached 2.8 m out in front of their windows. Size them to what stands there.
function fixColl26mbsouth() {
  const van = COLL.find(c => Math.abs(c.x0 + 117.5) < 0.01 && Math.abs(c.x1 + 102.5) < 0.01 && Math.abs(c.z0 - 115.5) < 0.01);
  if (van) { van.x0 = -116.2; van.x1 = -101.8; log26mbsouth('van collision trimmed to the van'); }
  for (const g of world.children) {
    if (!g.isGroup || !in26mbsouth(g.position.x, g.position.z)) continue;
    const body = g.children.find(c => c.isMesh && Math.abs(c.scale.x - 5) < 0.01 && Math.abs(c.scale.y - 3.2) < 0.01 && Math.abs(c.scale.z - 3) < 0.01 && Math.abs(c.position.z + 1.5) < 0.01);
    if (!body) continue; const px = g.position.x, pz = g.position.z;
    const c = COLL.find(q => Math.abs(q.x0 - (px - 2.8)) < 0.01 && Math.abs(q.z0 - (pz - 2.8)) < 0.01 && Math.abs(q.x1 - (px + 2.8)) < 0.01); if (!c) continue;
    const yaw = g.rotation.y, cs = Math.cos(yaw), sn = Math.sin(yaw); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [lx, lz] of [[-2.7, -3.2], [2.7, -3.2], [-2.7, 0.15], [2.7, 0.15]]) { const wx = px + lx * cs + lz * sn, wz = pz - lx * sn + lz * cs; x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); z0 = Math.min(z0, wz); z1 = Math.max(z1, wz); }
    Object.assign(c, { x0, x1, z0, z1 }); log26mbsouth('shed collision fitted at ' + px.toFixed(0) + ',' + pz.toFixed(0));
  }
}
// ---------- small reusable pieces ----------
const C26S = { conc: 0xb4aea4, curb: 0xa49e94, walk: 0xdcd5c6, asph: 0x5a5d66, dark: 0x2e3136, steel: 0x6a6e74, wood: 0x8a6a48, woodD: 0x5e4630, white: 0xf2efe6, red: 0xc8392c, yel: 0xe8c020, soil: 0x5a4430, leaf: 0x4f8a34, leaf2: 0x3f7a2c, glass: 0x5d7f93 };
function sign26mbsouth(lines, w, h, opt, x, y, z, ry) { const s = signMesh(lines, w, h, opt); s.position.set(x, y, z); s.rotation.y = ry || 0; s.userData.map26 = 'mbsouth'; world.add(s); M26mbsouth.draws += 2; M26mbsouth.tris += 4; return s; }
function bin26mbsouth(F, lx, lz, col) { F.cyl(0.3, 0.95, col || 0x3a5a48, lx, 0.47, lz); F.cyl(0.33, 0.08, tone23(col || 0x3a5a48, 0.75), lx, 0.98, lz); F.cyl(0.12, 0.05, 0x222222, lx, 1.03, lz, 0, 0, 0, true); M26mbsouth.props++; }
function planter26mbsouth(F, lx, lz, s) { s = s || 1; F.box(1.1 * s, 0.55, 1.1 * s, 0xa8a090, lx, 0.275, lz); F.box(1.2 * s, 0.07, 1.2 * s, 0x989080, lx, 0.58, lz); F.box(0.95 * s, 0.04, 0.95 * s, C26S.soil, lx, 0.6, lz);
  F.ico(0.42 * s, C26S.leaf, lx, 0.92, lz, 0.85); F.ico(0.28 * s, C26S.leaf2, lx + 0.22 * s, 0.82, lz - 0.15 * s); F.ball(0.07, 0.07, 0.07, 0xf0a0c0, lx - 0.2 * s, 1.1, lz + 0.1, true); F.ball(0.07, 0.07, 0.07, 0xffe060, lx + 0.1, 1.15, lz - 0.25 * s, true); M26mbsouth.props++; }
function bench26mbsouth(F, lx, lz, ry) { // seat along local u, back toward -v; ry turns it in the frame
  const B = F26mbsouth(...F.w(lx, lz), F.yaw + (ry || 0)); B.solid = true;
  for (const u of [-0.85, 0.85]) { B.box(0.08, 0.45, 0.5, C26S.dark, u, 0.22, 0); B.box(0.08, 0.5, 0.06, C26S.dark, u, 0.7, -0.24, -0.15, 0, 0); }
  for (const k of [-0.15, 0, 0.15]) B.box(2.0, 0.05, 0.13, C26S.wood, 0, 0.47, k);
  for (const y of [0.68, 0.84]) B.box(2.0, 0.11, 0.04, C26S.wood, 0, y, -0.26, -0.15, 0, 0); M26mbsouth.props++;
}
function weeds26mbsouth(F, lx, lz, n, spread) { for (let i = 0; i < n; i++) { const a = i * 2.4 + lx, r = (i % 3) * 0.13 * (spread || 1); F.add(G26S.weed, i % 2 ? 0x5a9a38 : 0x4a8a30, lx + Math.cos(a) * r, 0.14 + 0.14, lz + Math.sin(a) * r, 0.14, 0.28 + (i % 2) * 0.12, 0.14, 0, a, 0); } }
function isTree26mbsouth(x, z) { return TREE_POS.some(t => Math.abs(t[0] - x) < 0.05 && Math.abs(t[1] - z) < 0.05) || TREES20.some(t => Math.abs(t[0] - x) < 0.05 && Math.abs(t[1] - z) < 0.05); }
function slab26mbsouth(x0, x1, z0, z1, y, h, col, kind, ts) { if (x1 - x0 < 0.2 || z1 - z0 < 0.2) return; F26mbsouth((x0 + x1) / 2, (z0 + z1) / 2, 0).tbox(x1 - x0, h, z1 - z0, col, kind, ts, 0, y, 0); }

// =====================================================================================================
// GAS-N-GO: a paved forecourt, pump islands, a front door facing the pumps, the bits a gas station has
// =====================================================================================================
function gas26mbsouth() {
  // forecourt slab (concrete pavers, like the shop aprons) from the sidewalk back to the mart; the motel corner stays lawn
  slab26mbsouth(-126, -104.3, 11.1, 20.7, 0.045, 0.07, 0xd2cbbd, 'paver', 3);
  slab26mbsouth(-126, -94.2, 20.7, 51.8, 0.045, 0.07, 0xd2cbbd, 'paver', 3);
  const F = F26mbsouth(0, 0, 0), S = solid26mbsouth(0, 0, 0);
  // trees that already grew in the forecourt get a raised planter ring
  for (const c of CIRC) { if (c.x < -125 || c.x > -95 || c.z < 21 || c.z > 51 || !isTree26mbsouth(c.x, c.z)) continue;
    const h = Math.min(c.r + 0.5, 1.6); for (const [dx, dz, w, d] of [[0, -h, 2 * h + 0.3, 0.3], [0, h, 2 * h + 0.3, 0.3], [-h, 0, 0.3, 2 * h], [h, 0, 0.3, 2 * h]]) F.box(w, 0.32, d, 0xb8b2a6, c.x + dx, 0.16, c.z + dz);
    F.box(2 * h - 0.2, 0.05, 2 * h - 0.2, C26S.soil, c.x, 0.1, c.z); weeds26mbsouth(F, c.x + h * 0.5, c.z - h * 0.4, 4); M26mbsouth.props++; }
  // the pump island: a raised concrete curb with yellow-nosed ends and bollards, bins and a squeegee bucket
  S.box(17.2, 0.2, 1.7, 0xc4beb2, -110, 0.1, 30); for (const sx of [-1, 1]) { S.box(0.5, 0.21, 1.72, C26S.yel, -110 + sx * 8.6, 0.105, 30);
    for (const dz of [-0.55, 0.55]) { S.cyl(0.13, 1.0, C26S.yel, -110 + sx * 8.25, 0.7, 30 + dz); S.cyl(0.14, 0.06, 0x222222, -110 + sx * 8.25, 0.95, 30 + dz); } }
  coll26mbsouth(-110, 30, 17.2, 1.7);
  for (const x of [-114, -106]) { bin26mbsouth(F, x, 30.45, 0x2a5a8a); F.cyl(0.18, 0.32, 0x30a050, x + 0.0, 0.36, 29.5); F.cyl(0.03, 0.55, 0x444444, x + 0.06, 0.6, 29.5, 0.25, 0, 0, true); }
  for (const x of [-116, -112, -108, -104]) { // hose and nozzle on every pump, a price strip, and a dark base plate
    F.box(1.4, 0.04, 1.0, 0x8a8478, x, 0.22, 30); F.box(0.9, 0.22, 0.04, 0x1a1a1a, x, 1.75, 29.58); F.box(0.7, 0.1, 0.03, 0x60e070, x, 1.75, 29.56);
    F.cyl(0.035, 1.1, 0x1a1a1a, x + 0.66, 1.25, 30, 0, 0, 0.35, true); F.box(0.12, 0.28, 0.1, 0x1a1a1a, x + 0.66, 1.0, 30.3); F.box(0.1, 0.06, 0.24, 0xd03a2a, x + 0.66, 1.2, 30.35); }
  // the canopy gets a white fascia band, a red cap line and downlights
  F.box(30.24, 0.32, 14.24, 0xf4f2ec, -110, 6.74, 30); F.box(30.3, 0.08, 14.3, 0xa82a20, -110, 7.42, 30);
  for (let x = -122; x <= -98; x += 6) for (const z of [26, 34]) { F.disc(0.32, 0.04, 0x3a3a3a, x, 6.53, z); F.disc(0.24, 0.03, 0xfff6d0, x, 6.505, z); }
  for (const [x, z] of [[-122, 25], [-98, 25], [-122, 35], [-98, 35]]) { F.box(1.06, 1.2, 1.06, 0xd03a2a, x, 0.6, z); F.box(1.1, 0.12, 1.1, 0xf4f2ec, x, 1.25, z); }
  // oil stains and tyre scuffs in the lanes, a puddle by the drain
  for (const [x, z, r] of [[-115, 26.4, 0.7], [-107, 26.6, 0.55], [-112, 33.7, 0.8], [-104.5, 33.2, 0.5], [-119, 44, 0.6], [-101, 45, 0.7], [-110, 15, 0.5]]) F.disc(r, 0.01, 0x8a8478, x, 0.087, z, 1.4);
  F.box(1.0, 0.012, 0.55, 0x2a2b30, -110, 0.092, 21.5); F.box(1.12, 0.01, 0.66, 0x6a6c70, -110, 0.086, 21.5); F.disc(1.1, 0.008, 0x8fa4b4, -108.4, 0.088, 21.9, 1.6);
  // parking in front of the mart: stall lines and concrete wheel stops
  for (let x = -124; x <= -96; x += 3.2) { if (Math.abs(x - -110) < 4.6) continue; F.box(0.1, 0.01, 4.4, 0xf2f2ea, x, 0.087, 47.9); }
  for (let x = -122.4; x <= -97.6; x += 3.2) { if (Math.abs(x - -110) < 3.2) continue; F.box(1.8, 0.14, 0.22, 0xc0bab0, x, 0.15, 49.6); }
  slab26mbsouth(-123.4, -96.6, 50.3, 52, 0.06, 0.1, 0xdcd5c6, 'paver', 2.2); F.box(26.8, 0.12, 0.16, 0xa49e94, -110, 0.06, 50.3); // a store-front walk along the mart
  // the mart's pump side: a glass door with a frame, push bar and mat, the AIR IS FREE machine, an ice chest, propane cage, papers
  const M_ = solid26mbsouth(-107.4, 51.94, Math.PI); // local +z points north, out of the mart's north wall (z 52)
  M_.box(2.5, 2.62, 0.16, C26S.dark, 0, 1.31, 0.08); M_.box(1.0, 2.3, 0.04, 0x86a8bc, -0.55, 1.2, 0.17); M_.box(1.0, 2.3, 0.04, 0x86a8bc, 0.55, 1.2, 0.17);
  M_.box(0.06, 2.3, 0.06, C26S.dark, 0, 1.2, 0.19); M_.box(0.8, 0.06, 0.06, 0xc8c8cc, -0.55, 1.15, 0.24); M_.box(0.8, 0.06, 0.06, 0xc8c8cc, 0.55, 1.15, 0.24);
  M_.box(2.0, 0.02, 1.0, 0x3a3a40, 0, 0.12, 0.75);
  F.disc(0.13, 0.04, 0xfff0b0, -107.4, 2.85, 51.75);
  const ice = solid26mbsouth(-119.6, 51.48, 0); ice.box(1.9, 1.15, 0.85, 0xf4f4f8, 0, 0.58, 0); ice.box(1.95, 0.1, 0.9, 0x2a7ac8, 0, 1.2, 0); ice.box(1.2, 0.3, 0.02, 0x2a7ac8, 0, 0.75, 0.43); ice.box(0.3, 0.06, 0.06, 0xc8c8cc, 0.6, 1.05, 0.45);
  coll26mbsouth(-119.6, 51.48, 1.9, 0.9);
  const pro = solid26mbsouth(-100.4, 51.5, 0); for (const u of [-0.75, 0.75]) for (const v of [-0.4, 0.4]) pro.box(0.06, 1.5, 0.06, 0x9aa0a8, u, 0.75, v);
  for (const y of [0.05, 0.75, 1.5]) { pro.box(1.56, 0.05, 0.86, 0x9aa0a8, 0, y, 0); } for (let u = -0.6; u <= 0.61; u += 0.4) for (const y of [0.3, 1.0]) { pro.cyl(0.15, 0.55, 0xe8e8ec, u, y, -0.1); pro.cyl(0.08, 0.1, 0x3a6ac8, u, y + 0.33, -0.1); }
  coll26mbsouth(-100.4, 51.5, 1.6, 0.9);
  const air = solid26mbsouth(-96.2, 47, -Math.PI / 2); air.box(0.6, 1.3, 0.45, 0xd03a2a, 0, 0.65, 0); air.box(0.5, 0.3, 0.02, 0xf2f2ea, 0, 1.0, 0.23); air.cyl(0.25, 0.08, 0x1a1a1a, 0, 0.75, 0.28, Math.PI / 2, 0, 0); air.box(0.7, 0.1, 0.55, 0x9a948a, 0, 0.05, 0);
  air.cyl(0.03, 1.2, 0x1a1a1a, 0.38, 0.5, 0.15, 0, 0, 0.6, true);
  coll26mbsouth(-96.2, 47, 0.55, 0.7);
  sign26mbsouth(['AIR IS FREE', '(VERN SAYS)'], 0.9, 0.42, { bg: '#fff', fg: '#c02020' }, -96.2, 1.62, 47, -Math.PI / 2);
  bin26mbsouth(F, -112.7, 51.5, 0x2a5a8a); bin26mbsouth(F, -102.2, 51.5, 0x2a5a8a);
  const np = solid26mbsouth(-115.6, 51.55, 0); np.box(0.6, 1.0, 0.45, 0x2050c0, 0, 0.5, 0); np.box(0.5, 0.32, 0.02, 0xe8e8e8, 0, 0.82, 0.23);
  log26mbsouth('Gas-N-Go: forecourt, pump island, front door to the pumps');
}

// =====================================================================================================
// JUNE'S FARM: crop rows, a split-rail fence round the fields, a hatless scarecrow, crates at the stand,
// hay by the barn, the doghouse gets a roof
// =====================================================================================================
function farm26mbsouth() {
  const F = F26mbsouth(0, 0, 0), S = solid26mbsouth(0, 0, 0);
  // green field (-235,72): five rows of zucchini plants (a lane left open in front of the barn door); brown field (-217,72): furrows with sprouts
  for (let r = 0; r < 5; r++) { const z = 68.4 + r * 1.8; F.box(13, 0.08, 0.7, 0x4e3a26, -235, 0.07, z); for (let x = -241; x <= -229.2; x += 1.45) { if (Math.abs(x + 232) < 1.7) continue; const k = (x * 3 + r) % 2; F.ico(0.36 + (k ? 0.06 : 0), k ? 0x3f8a2c : 0x4f9a36, x, 0.3, z, 0.7); if ((r + Math.round(x)) % 3 === 0) F.box(0.5, 0.12, 0.14, 0x3f7a2a, x + 0.3, 0.14, z + 0.25, 0, 0.6, 0); } }
  for (let r = 0; r < 6; r++) { const z = 67.8 + r * 1.65; F.box(13, 0.14, 0.55, 0x6a4a28, -217, 0.07, z); if (r % 2 === 0) for (let x = -222.8; x <= -211.4; x += 0.9) F.cone(0.07, 0.2, 0x6aa840, x, 0.24, z); }
  // split-rail fence: west, south and east of the fields, a gate gap on the west side, the barn side open
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.4)), yaw = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; S.box(0.16, 1.15, 0.16, C26S.woodD, x, 0.57, z); }
    for (const y of [0.45, 0.9]) S.add(G26S.box, C26S.wood, (x0 + x1) / 2, y, (z0 + z1) / 2, 0.09, 0.12, L, 0, yaw, 0);
    const [w, d] = aabb26mbsouth(0, 0, 0.2, L, yaw); coll26mbsouth((x0 + x1) / 2, (z0 + z1) / 2, Math.max(w, 0.25), Math.max(d, 0.25)); };
  rail(-242.8, 66.6, -242.8, 70.6); rail(-242.8, 73.4, -242.8, 77.5); rail(-242.8, 77.5, -210.4, 77.5); rail(-210.4, 77.5, -210.4, 66.6);
  // the scarecrow: no hat (June's rule)
  const sc = F26mbsouth(-236.5, 72.6, 0.4); sc.box(0.12, 2.3, 0.12, C26S.woodD, 0, 1.15, 0); sc.box(1.6, 0.1, 0.1, C26S.woodD, 0, 1.75, 0); sc.box(0.62, 0.75, 0.32, 0x4a6aa8, 0, 1.55, 0);
  sc.box(0.6, 0.12, 0.34, 0xb83a2a, 0, 1.92, 0); sc.ball(0.24, 0.26, 0.22, 0xd8c08a, 0, 2.2, 0); sc.box(0.08, 0.04, 0.02, 0x222222, -0.08, 2.24, 0.22); sc.box(0.08, 0.04, 0.02, 0x222222, 0.08, 2.24, 0.22);
  for (const u of [-0.85, 0.85]) sc.cone(0.08, 0.3, 0xe0c060, u, 1.68, 0, 0, 0, Math.PI / 2 * Math.sign(u));
  sign26mbsouth(['NO HATS'], 0.8, 0.3, { bg: '#fff8e0', fg: '#8a1e1e' }, -236.5 + Math.sin(0.4) * 0.2, 1.05, 72.6 + Math.cos(0.4) * 0.2, 0.4);
  // hay by the barn's west wall, a wheelbarrow of zucchini by the produce shed
  for (const [x, z, y] of [[-242.5, 52.6, 0.5], [-242.5, 54.6, 0.5], [-242.5, 53.6, 1.5]]) S.box(1.0, 1.0, 1.8, 0xd8b860, x, y, z);
  if (free26mbsouth(-242.5, 53.6, 1.2, 4.2, { noColl: true, pad: 0.2 })) coll26mbsouth(-242.5, 53.6, 1.1, 4.0);
  F.box(1.02, 0.04, 1.82, 0xb89840, -242.5, 1.0, 52.6); F.box(1.02, 0.04, 1.82, 0xb89840, -242.5, 1.0, 54.6);
  // crates of produce beside the stand (west side), a chalkboard for the day's deal
  const cr = (x, z, col, y) => { F.box(0.9, 0.5, 0.6, 0xa07a48, x, (y || 0) + 0.25, z); for (let i = 0; i < 4; i++) F.ball(0.13, 0.11, 0.13, col, x - 0.3 + i * 0.2, (y || 0) + 0.56, z + (i % 2 ? 0.1 : -0.1), true); };
  cr(-197.4, 19.2, 0x3f8a2c); cr(-197.4, 20.0, 0xd84030); cr(-197.4, 19.6, 0xf0a020, 0.5); cr(-197.4, 21.2, 0x3f8a2c);
  const cb = F26mbsouth(-189.5, 17.2, 0); cb.box(0.7, 0.9, 0.05, 0x2a2a2a, 0, 0.75, 0.12, -0.2, 0, 0); cb.box(0.7, 0.9, 0.05, 0x2a2a2a, 0, 0.75, -0.12, 0.2, 0, 0); cb.box(0.78, 0.06, 0.06, C26S.wood, 0, 1.2, 0);
  sign26mbsouth(['ZUCCHINI', '2 FOR 1 (ALWAYS)'], 0.62, 0.55, { bg: '#2a2a2a', fg: '#f4f0e0', border: false }, -189.5, 0.8, 17.0, Math.PI);
  // Beef's house gets a little pitched roof and a bowl
  const bh = F26mbsouth(-205, 32, 0); for (const sx of [-1, 1]) bh.box(1.85, 0.12, 2.96, 0x8a3a2a, sx * 0.75, 2.75, 0, 0, 0, sx * -0.62);
  bh.box(0.12, 0.12, 3.0, 0x6a2a1a, 0, 3.32, 0); bh.box(1.2, 1.1, 0.04, 0x2a1a10, 0, 0.75, 1.52); bh.cyl(0.25, 0.1, 0xc83030, 1.0, 0.05, 2.1); bh.cyl(0.18, 0.04, 0x8a6040, 1.0, 0.11, 2.1);
  log26mbsouth("June's farm: crop rows, fence, scarecrow, crates, hay, doghouse roof");
}

// =====================================================================================================
// BRICK'S MARKET (the van): a gravel pad, a pop-up stall in front of the van, the Drain Daddies corner
// =====================================================================================================
function brick26mbsouth() {
  const F = F26mbsouth(0, 0, 0), S = solid26mbsouth(0, 0, 0);
  // gravel pad under the van and out to the sidewalk; trees on it keep a ring of lawn
  slab26mbsouth(-121, -99.2, 101, 124.5, 0.04, 0.06, 0xa89c88, 'dirt', 2.4);
  for (const c of CIRC) if (c.x > -122 && c.x < -98 && c.z > 100 && c.z < 126 && isTree26mbsouth(c.x, c.z)) F.disc(c.r + 0.7, 0.02, 0x7fa652, c.x, 0.075, c.z);
  // tyre ruts in the gravel from the van's last parking job
  for (const dz of [-1.9, 1.9]) F.box(18, 0.012, 0.5, 0x8a7e6a, -110, 0.076, 118 + dz);
  // pop-up stall between the door spot and the van: striped canopy on four legs, a table of goods under it, a cash box
  const T = solid26mbsouth(-110, 111.2, 0);
  for (const u of [-2.4, 2.4]) for (const v of [-1.5, 1.5]) T.box(0.07, 2.4, 0.07, 0xd8d8dc, u, 1.2, v);
  for (let k = 0; k < 6; k++) T.box(0.83, 0.08, 3.2, k % 2 ? 0xf4f2ec : 0x20a0a8, -2.075 + k * 0.83, 2.45, 0);
  for (const v of [-1.62, 1.62]) for (let k = 0; k < 6; k++) T.box(0.83, 0.3, 0.04, k % 2 ? 0xf4f2ec : 0x20a0a8, -2.075 + k * 0.83, 2.28, v);
  T.box(3.6, 0.06, 1.0, 0xe8e2d4, 0, 0.82, 0.2); for (const u of [-1.6, 1.6]) for (const v of [-0.25, 0.65]) T.box(0.05, 0.8, 0.05, 0x8a8a90, u, 0.4, v);
  T.box(3.62, 0.36, 0.02, 0x20a0a8, 0, 0.62, -0.31);
  const goods = [0xd83030, 0xf0c030, 0x40a0e0, 0xf08030, 0x60b040]; for (let k = 0; k < 9; k++) T.box(0.26, 0.2 + (k % 3) * 0.08, 0.2, goods[k % 5], -1.5 + k * 0.37, 0.95 + (k % 3) * 0.04, 0.15 + (k % 2) * 0.2);
  T.box(0.42, 0.18, 0.3, 0x3a3a40, 1.35, 0.94, 0.5); T.box(0.2, 0.02, 0.12, 0xf0c030, 1.35, 1.04, 0.5);
  coll26mbsouth(-110, 111.4, 3.7, 1.1);
  // plunger rack (the house tool) and a mop bucket for Gary, at the van's front corner
  const R = F26mbsouth(-117.4, 114.2, 0); R.box(1.4, 0.06, 0.4, C26S.wood, 0, 1.0, 0); for (const u of [-0.6, 0.6]) R.box(0.07, 1.0, 0.07, C26S.woodD, u, 0.5, 0);
  for (let k = 0; k < 4; k++) { R.cyl(0.03, 0.9, 0xc8a070, -0.45 + k * 0.3, 1.1, 0, 0, 0, 0, true); R.cyl(0.13, 0.12, 0xd83030, -0.45 + k * 0.3, 0.68, 0.02); }
  const mb = F26mbsouth(-118.4, 116.4, 0); mb.cyl(0.3, 0.42, 0xe8c020, 0, 0.21, 0); mb.cyl(0.26, 0.02, 0x7a8a9a, 0, 0.4, 0); mb.cyl(0.025, 1.4, 0xc8a070, 0.1, 0.9, 0.05, 0.12, 0, -0.1, true); mb.box(0.36, 0.12, 0.1, 0xe8e0d0, 0.18, 0.25, 0.1);
  sign26mbsouth(['HALF UP FRONT', 'THE OTHER HALF: ALSO UP FRONT'], 2.2, 0.42, { bg: '#20a0a8', fg: '#fff' }, -110, 1.86, 109.5, 0); F.box(0.03, 0.3, 0.03, 0xd8d8dc, -110.9, 2.2, 109.5); F.box(0.03, 0.3, 0.03, 0xd8d8dc, -109.1, 2.2, 109.5);
  log26mbsouth("Brick's Market: gravel pad, pop-up stall, plunger rack");
}

// =====================================================================================================
// MORT'S GARDEN: the stakes become a fence (gap at the gate), stepping stones to the clock beds, soil under
// every clock flower, compost bins and a bench that faces the wheel
// =====================================================================================================
function mort26mbsouth() {
  const F = F26mbsouth(0, 0, 0), S = solid26mbsouth(0, 0, 0);
  const st = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; st.push([-215 + Math.cos(a) * 11, 120 + Math.sin(a) * 9, a]); }
  for (let i = 0; i < 18; i++) { const [x0, z0, a0] = st[i], [x1, z1] = st[(i + 1) % 18], am = a0 + Math.PI / 18; if (Math.abs(Math.sin(am) + 1) < 0.06) continue; // the gate faces Mort's door spot (north)
    const L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0); for (const y of [0.55, 1.15]) F.add(G26S.box, 0x6a58a8, (x0 + x1) / 2, y, (z0 + z1) / 2, 0.06, 0.08, L, 0, yaw, 0); }
  for (const [x, z] of st) F.ball(0.2, 0.2, 0.2, 0xffd866, x, 1.5, z, true);
  for (let i = 0; i < 9; i++) { const x = -221 + (i % 3) * 6, z = 115 + ((i / 3) | 0) * 5; F.disc(1.0, 0.05, C26S.soil, x, 0.05, z); for (let k = 0; k < 5; k++) { const a = k * 1.26 + i; F.ico(0.16, k % 2 ? 0x4f9a36 : 0x3f8a2c, x + Math.cos(a) * 0.6, 0.18, z + Math.sin(a) * 0.6); } }
  for (let k = 0; k < 6; k++) F.disc(0.38, 0.05, 0xb8b2a6, -215 + (k % 2 ? 0.3 : -0.3), 0.06, 109.6 + k * 1.05, 1.15);
  // compost bins and a tool rack behind the potting shed, a watering can on the step
  for (const [k, col] of [[0, 0x3a3a40], [1, 0x2a4a3a]]) { const cb = solid26mbsouth(-198.4, 111.3 + k * 1.5, 0); cb.box(1.1, 1.0, 1.1, col, 0, 0.5, 0); cb.box(1.18, 0.1, 1.18, tone23(col, 1.25), 0, 1.04, 0); }
  coll26mbsouth(-198.4, 112.05, 1.2, 2.6);
  for (const x of [-217.6, -212.4]) { F.box(0.16, 1.15, 0.16, 0x3a2a4a, x, 0.57, 109.42); F.box(0.3, 0.1, 0.3, 0x5a4a6a, x, 0.05, 109.42); } // the DO NOT PICK sign hung in the air: posts under it
  const wc = F26mbsouth(-210.2, 104.9, 0.3); wc.cyl(0.18, 0.3, 0x5aa0a8, 0, 0.15, 0); wc.cyl(0.03, 0.4, 0x5aa0a8, 0.22, 0.3, 0, 0, 0, -0.9, true); wc.box(0.04, 0.2, 0.2, 0x5aa0a8, -0.17, 0.32, 0);
  // the bench by the wheel
  if (free26mbsouth(-203, 128.6, 2.2, 1.0, { pad: 0.3 })) { bench26mbsouth(S, -203, 128.6, Math.PI); coll26mbsouth(-203, 128.6, 2.1, 0.7); sign26mbsouth(['SIT. IT WILL BE A WHILE.'], 1.4, 0.22, { bg: '#2a2440', fg: '#c8b8ff', border: false }, -203, 0.98, 128.33, Math.PI); }
  log26mbsouth("Mort's garden: fence rails, gate, stepping stones, beds, compost, bench");
}

// =====================================================================================================
// TRISH & DIANE'S FLAT: a front walk to the street, a picket line with a gate, a double mailbox, cans
// =====================================================================================================
function flat26mbsouth() {
  const F = F26mbsouth(0, 0, 0), S = solid26mbsouth(0, 0, 0);
  slab26mbsouth(-283.7, -270.9, 29.3, 30.7, 0.05, 0.08, 0xd8cfbe, 'paver', 2.2);
  for (const [z0, z1] of [[22.6, 28.9], [31.1, 37.4]]) { const L = z1 - z0, zc = (z0 + z1) / 2;
    for (const y of [0.42, 0.78]) S.box(0.06, 0.08, L, 0xf6f2e8, -271.6, y, zc); for (let z = z0 + 0.1; z <= z1 - 0.05; z += 0.42) S.box(0.05, 0.95, 0.11, 0xf6f2e8, -271.65, 0.5, z);
    coll26mbsouth(-271.6, zc, 0.25, L); }
  const mb = F26mbsouth(-271.0, 32.0, Math.PI / 2); mb.box(0.12, 1.05, 0.12, 0x5a4a3a, 0, 0.52, 0); mb.box(0.9, 0.08, 0.5, 0x5a4a3a, 0, 1.06, 0);
  mb.box(0.4, 0.36, 0.56, 0xd84878, -0.22, 1.28, 0); mb.box(0.4, 0.36, 0.56, 0x6a6e74, 0.22, 1.28, 0); mb.box(0.03, 0.22, 0.06, 0xf0c030, -0.43, 1.42, 0.12); mb.box(0.12, 0.1, 0.01, 0xfff8b0, 0.22, 1.3, 0.285);
  // a crate of flattened cans by the step (Diane's), a planter each side of the door, a porch light
  const cn = F26mbsouth(-282.6, 33.0, 0); cn.box(0.8, 0.45, 0.6, 0x3a6ac8, 0, 0.22, 0); for (let k = 0; k < 6; k++) cn.cyl(0.07, 0.16, [0xd84878, 0xc0c0c8, 0x40a0e0][k % 3], -0.28 + k * 0.11, 0.5, (k % 2) * 0.1 - 0.05, 0, 0, 0, true);
  planter26mbsouth(F, -283.0, 27.6, 0.8); planter26mbsouth(F, -283.0, 32.4 + 1.6, 0.8);
  F.box(0.2, 0.3, 0.12, 0x2a2a2a, -283.6, 3.2, 31.6); F.ball(0.1, 0.12, 0.1, 0xfff0b0, -283.5, 3.0, 31.6, true);
  log26mbsouth("Trish & Diane's: front walk, picket line, double mailbox, cans");
}

// =====================================================================================================
// SHOPFRONTS: the filler shops all had their door on the south side, many with their back to the street.
// Each gets a street front where its sign already hangs: glass, a door, kick plate, pilasters, an awning, lamps,
// and an apron of pavers out to the sidewalk.
// =====================================================================================================
const AWN26S = [[0x20a0a8, 0xf4f2ec], [0xc8392c, 0xf4f2ec], [0x2a6a3a, 0xf0e8d0], [0x6a58a8, 0xf4f2ec], [0xe0a820, 0x3a3a40], [0x2a4a7a, 0xf4f2ec]];
function fronts26mbsouth() {
  let k = 0;
  for (const b of FILLER) {
    if (!in26mbsouth(b.x, b.z, 4)) continue;
    // which face is nearest a road
    let best = null;
    for (const [nx, nz] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const half = nx ? b.w / 2 : b.d / 2, fx = b.x + nx * half, fz = b.z + nz * half;
      for (let d = 0; d < 22; d += 0.1) if (onRoad(fx + nx * d, fz + nz * d, 0)) { if (!best || d < best.d) best = { nx, nz, d, fx, fz, len: nx ? b.d : b.w }; break; } }
    if (!best || best.nz === 1) continue; // the door already faces the street
    const yaw = Math.atan2(best.nx, best.nz), Wf = Math.min(best.len - 1.6, 8.6), P = solid26mbsouth(best.fx, best.fz, yaw), [ac, bc] = AWN26S[k++ % AWN26S.length];
    const fr = 0x2e3238, kick = 0x4a4e54, glass = 0x6f90a4, sb = b.name ? b.h * 0.78 - 1.1 : 99, low = sb < 3.7, h = low ? Math.max(2.3, Math.min(2.6, sb - 0.45)) : 2.6;
    P.box(Wf, 0.55, 0.3, kick, 0, 0.275, 0.15); P.box(Wf, 0.32, 0.34, fr, 0, h + 0.16, 0.17);
    for (const u of [-Wf / 2 + 0.18, Wf / 2 - 0.18]) P.box(0.36, h + 0.4, 0.4, lift23(fr, 0.15), u, (h + 0.4) / 2, 0.2);
    const gw = Wf - 0.72, n = Math.max(2, Math.round(gw / 1.7)); P.box(gw, h - 0.55, 0.06, glass, 0, 0.55 + (h - 0.55) / 2, 0.24);
    for (let i = 1; i < n; i++) P.box(0.08, h - 0.55, 0.1, fr, -gw / 2 + i * gw / n, 0.55 + (h - 0.55) / 2, 0.27);
    P.box(gw, 0.07, 0.1, fr, 0, 0.58, 0.27); // sill
    // the door: centred, darker glass, push bar, a step
    P.box(1.9, h - 0.08, 0.1, fr, 0, (h - 0.08) / 2, 0.29); P.box(0.8, h - 0.4, 0.04, 0x55707f, -0.45, (h - 0.4) / 2 + 0.1, 0.34); P.box(0.8, h - 0.4, 0.04, 0x55707f, 0.45, (h - 0.4) / 2 + 0.1, 0.34);
    P.box(0.6, 0.05, 0.05, 0xc8c8cc, -0.45, 1.15, 0.38); P.box(0.6, 0.05, 0.05, 0xc8c8cc, 0.45, 1.15, 0.38); P.box(2.3, 0.12, 0.7, 0xc4beb2, 0, 0.06, 0.62);
    // awning in stripes, sloping out over the glass, with a valance
    const nS = Math.max(4, Math.round(Wf / 0.9)), sw = Wf / nS;
    if (!low) for (let i = 0; i < nS; i++) { P.box(sw, 0.07, 1.25, i % 2 ? bc : ac, -Wf / 2 + (i + 0.5) * sw, h + 0.62, 0.95, 0.38, 0, 0); P.box(sw, 0.26, 0.04, i % 2 ? bc : ac, -Wf / 2 + (i + 0.5) * sw, h + 0.28, 1.53); }
    if (!low) for (const u of [-Wf / 2 + 0.7, Wf / 2 - 0.7]) { P.box(0.16, 0.26, 0.14, 0x2a2a2a, u, h + 1.2, 0.08); P.ball(0.1, 0.13, 0.1, 0xfff0b0, u, h + 1.05, 0.14, true); }
    weeds26mbsouth(P, -Wf / 2 - 0.25, 0.3, 3); weeds26mbsouth(P, Wf / 2 + 0.25, 0.3, 3);
    // collision for the shopfront's depth, so nobody walks into the glass
    const [cw, cd] = aabb26mbsouth(0, 0, Wf, 0.42, yaw), [cx, cz] = P.w(0, 0.21); coll26mbsouth(cx, cz, cw, cd);
    // apron of pavers from the step to the sidewalk (sidewalk outer edge is 10.8 m from the road's centre line)
    const gap = best.d - 4.8; if (gap > 0.5) { const L = gap + 0.1, [ax, az] = P.w(0, L / 2); const [aw, ad] = aabb26mbsouth(0, 0, L > 4 ? 1.8 : Math.min(Wf, 4.4), L, yaw); slab26mbsouth(ax - aw / 2, ax + aw / 2, az - ad / 2, az + ad / 2, 0.05, 0.08, 0xd8cfbe, 'paver', 2.2); }
    M26mbsouth.props++; log26mbsouth('street front: ' + (b.name || '?'));
  }
}
// ---------- street props that stood in the middle of the walking line (the original 8.2 m prop line predates the sidewalks) ----------
const R26S = { s: 26901 }; function r26mbsouth() { R26S.s = (R26S.s * 16807) % 2147483647; return R26S.s / 2147483647; }
function fixProps26mbsouth() {
  const CURB = { lamp: 1, hydrant: 1, trash: 1, cone: 1, glennsign: 1, tempsign: 1 }, YARD = { crate: 1 }; let n = 0;
  for (const p of PROPS) { if (!p.mesh || !(CURB[p.type] || YARD[p.type])) continue; const x = p.x, z = p.z; if (!in26mbsouth(x, z, 1)) continue;
    let R = null; for (const r of ROADS) { const v = r[0] === r[2]; if (!v && r[1] !== r[3]) continue; const d = v ? x - r[0] : z - r[1], t = v ? z : x, t0 = v ? Math.min(r[1], r[3]) : Math.min(r[0], r[2]), t1 = v ? Math.max(r[1], r[3]) : Math.max(r[0], r[2]);
      if (Math.abs(Math.abs(d) - 8.2) < 0.05 && t > t0 - 6 && t < t1 + 6) { R = { v, c: v ? r[0] : r[1], sd: Math.sign(d) }; break; } }
    if (!R) continue;
    const at = off => R.v ? [R.c + R.sd * off, z] : [x, R.c + R.sd * off];
    const spot = (nx, nz) => { for (const k in GIVER_SPOT) { const g = GIVER_SPOT[k]; if (Math.hypot(g[0] - nx, g[1] - nz) < 2.5) return true; } for (const id in NPCS) { const q = NPCS[id], h = q.home || [q.x, q.z]; if (h && Math.hypot(h[0] - nx, h[1] - nz) < 2.5) return true; } return false; };
    const fits = ([nx, nz], r) => in26mbsouth(nx, nz, 1.5) && !onRoad(nx, nz, 0.25) && !doorBlocked24(nx - r, nx + r, nz - r, nz + r) && !lotHit26mbsouth(nx - r, nx + r, nz - r, nz + r, 0.1) && !collHit26mbsouth(nx - r, nx + r, nz - r, nz + r, 0.05) && !circHit26mbsouth(nx - r, nx + r, nz - r, nz + r, 0) && walkH23(nx, nz) > 0.1 && !spot(nx, nz);
    let to = null;
    if (YARD[p.type]) { const c = at(10.15); if (fits(c, 0.5)) to = c; }
    if (!to) { const c = at(7.0); if (fits(c, 0.35)) to = c; }
    if (!to) { M26mbsouth.skipped++; continue; }
    p.x = p.x0 = to[0]; p.z = p.z0 = to[1]; p.mesh.position.x = to[0]; p.mesh.position.z = to[1];
    if (p.type === 'lamp') p.mesh.rotation.y = R.v ? (R.sd > 0 ? Math.PI : 0) : R.sd * Math.PI / 2;
    n++; M26mbsouth.fixes++; }
  M26mbsouth.log.push('sidewalk props moved out of the walking line: ' + n); M26mbsouth.propsMoved = n;
}
// ---------- sidewalks: segments in the area [axis, road line, from, to, sides] ----------
const SEG26S = [['x', -260, 14, 78, [-1, 1]], ['x', -160, 14, 78, [-1, 1]], ['x', -160, 102, 146, [-1, 1]], ['x', -60, 14, 78, [-1, 1]], ['x', -260, 102, 104, [-1, 1]], ['x', -60, 102, 104, [-1, 1]],
  ['z', 90, -248, -172, [-1, 1]], ['z', 90, -148, -72, [-1, 1]], ['z', 0, -296, -272, [1]], ['z', 0, -248, -172, [1]], ['z', 0, -148, -72, [1]], ['z', 0, -48, -8, [1]]];
function at26mbsouth(axis, rc, t, off) { return axis === 'x' ? [rc + off, t] : [t, rc + off]; }
function okSpot26mbsouth(x, z, r) { const x0 = x - r, x1 = x + r, z0 = z - r, z1 = z + r; return in26mbsouth(x, z, 2.5) && !collHit26mbsouth(x0, x1, z0, z1, 0.1) && !circHit26mbsouth(x0, x1, z0, z1, 0.1) && !reserved26mbsouth(x0, x1, z0, z1, 0) && !lotHit26mbsouth(x0, x1, z0, z1, 0.05); }
function street26mbsouth() {
  let drains = 0, puddles = 0, cracks = 0, weeds = 0;
  for (const [axis, rc, t0, t1, sides] of SEG26S) for (const side of sides) {
    const along = axis === 'x' ? 'z' : 'x';
    for (let t = t0 + 5 + r26mbsouth() * 8; t < t1 - 3; t += 22 + r26mbsouth() * 14) { const [x, z] = at26mbsouth(axis, rc, t, side * 5.55); if (!in26mbsouth(x, z, 3) || reserved26mbsouth(x - 0.6, x + 0.6, z - 0.6, z + 0.6, 0)) continue;
      const w = along === 'x' ? 1.0 : 0.55, d = along === 'x' ? 0.55 : 1.0, F = F26mbsouth(x, z, 0);
      F.flat(w + 0.12, d + 0.12, 0x6a6c70, 0, 0.112, 0); F.flat(w, d, 0x1c1d20, 0, 0.116, 0);
      for (let i = -2; i <= 2; i++) F.flat(along === 'x' ? 0.06 : d * 0.9, along === 'x' ? d * 0.9 : 0.06, 0x3a3c40, along === 'x' ? i * 0.18 : 0, 0.12, along === 'x' ? 0 : i * 0.18);
      drains++; M26mbsouth.props++; }
    for (let t = t0 + 4 + r26mbsouth() * 10; t < t1 - 3; t += 18 + r26mbsouth() * 20) { const gut = r26mbsouth() < 0.6, off = gut ? 4.9 : 8.0 + r26mbsouth() * 1.8, [x, z] = at26mbsouth(axis, rc, t, side * off); if (!in26mbsouth(x, z, 3) || reserved26mbsouth(x - 1, x + 1, z - 1, z + 1, 0)) continue;
      const sz = 1.0 + r26mbsouth() * 1.3, ry = axis === 'x' ? Math.PI / 2 : 0, F = F26mbsouth(x, z, ry); F.circ(sz / 2, 0x4c5a68, 0, gut ? 0.114 : 0.15, 0, 0.6 + r26mbsouth() * 0.3); F.circ(sz * 0.22, 0x6e8296, sz * 0.12, gut ? 0.117 : 0.153, 0, 1.6); puddles++; M26mbsouth.props++; }
    for (let t = t0 + 2 + r26mbsouth() * 6; t < t1 - 2; t += 7 + r26mbsouth() * 9) { const off = 6.6 + r26mbsouth() * 3.8, [x, z] = at26mbsouth(axis, rc, t, side * off); if (!in26mbsouth(x, z, 3) || walkH23(x, z) < 0.1) continue;
      let a = (axis === 'x' ? 0 : Math.PI / 2) + (r26mbsouth() - 0.5) * 1.2, px = x, pz = z;
      for (let k = 0; k < 3; k++) { const L = 0.5 + r26mbsouth() * 0.7, nx = px + Math.sin(a) * L, nz = pz + Math.cos(a) * L; F26mbsouth((px + nx) / 2, (pz + nz) / 2, a).flat(0.05, L, 0x6a665e, 0, 0.147, 0); px = nx; pz = nz; a += (r26mbsouth() - 0.5) * 1.1; }
      cracks++; M26mbsouth.props++; }
    for (let t = t0 + 1 + r26mbsouth() * 4; t < t1 - 1; t += 4 + r26mbsouth() * 7) { const [x, z] = at26mbsouth(axis, rc, t, side * (11.0 + r26mbsouth() * 0.5)); if (!in26mbsouth(x, z, 2.5) || walkH23(x, z) > 0.1) continue;
      if (collHit26mbsouth(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0) || doorBlocked24(x - 0.3, x + 0.3, z - 0.3, z + 0.3) || lotHit26mbsouth(x, x, z, z, 0)) continue; weeds26mbsouth(F26mbsouth(x, z, r26mbsouth() * 6), 0, 0, 3, 1); weeds++; }
  }
  // bins and benches at the back edge of the walk, where nothing stands yet
  const furn = [['x', -260, 40, 1, 'bench'], ['x', -160, 30, -1, 'bin'], ['x', -160, 64, 1, 'bench'], ['x', -160, 128, -1, 'bench'], ['x', -60, 66, -1, 'bin'], ['z', 90, -230, 1, 'bench'], ['z', 90, -186, -1, 'bin'], ['z', 90, -92, 1, 'bin'], ['z', 0, -232, 1, 'bin'], ['z', 0, -136, 1, 'bench'], ['z', 0, -20, 1, 'bin']];
  let fb = 0;
  for (const [axis, rc, t0, side, kind] of furn) { let ok = null;
    for (let k = 0; k < 30 && !ok; k++) { const t = t0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.5; const [x, z] = at26mbsouth(axis, rc, t, side * 11.45); const w = kind === 'bench' ? (axis === 'x' ? 0.8 : 2.1) : 0.8, d = kind === 'bench' ? (axis === 'x' ? 2.1 : 0.8) : 0.8;
      if (!in26mbsouth(x, z, 2.5) || walkH23(x, z) > 0.1 || onRoad(x, z, 4.95)) continue; const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
      if (collHit26mbsouth(x0, x1, z0, z1, 0.15) || circHit26mbsouth(x0, x1, z0, z1, 0.1) || reserved26mbsouth(x0, x1, z0, z1, 0.2) || lotHit26mbsouth(x0, x1, z0, z1, 0.1) || isTreeNear26mbsouth(x, z, 1.6)) continue; ok = [x, z, w, d]; }
    if (!ok) { M26mbsouth.skipped++; continue; } const [x, z, w, d] = ok;
    if (kind === 'bench') { const ry = axis === 'x' ? (side > 0 ? -Math.PI / 2 : Math.PI / 2) : (side > 0 ? Math.PI : 0); bench26mbsouth(F26mbsouth(x, z, 0), 0, 0, ry); coll26mbsouth(x, z, w * 0.9, d * 0.9); }
    else { bin26mbsouth(solid26mbsouth(x, z, 0), 0, 0); CIRC.push({ x, z, r: 0.4, m26: 'mbsouth' }); }
    fb++; }
  M26mbsouth.log.push('sidewalks: ' + drains + ' drains, ' + puddles + ' puddles, ' + cracks + ' cracks, ' + weeds + ' weed tufts, ' + fb + ' bins/benches');
}
function isTreeNear26mbsouth(x, z, r) { return TREE_POS.some(t => Math.hypot(t[0] - x, t[1] - z) < r) || TREES20.some(t => Math.hypot(t[0] - x, t[1] - z) < r); }
// ---------- road stubs that ended in nothing: barricades off the asphalt (same kit as the north half) ----------
function ends26mbsouth() {
  const B = (x, z, yaw, half, lines) => { const F = solid26mbsouth(x, z, yaw), n = Math.round(half * 2 / 0.98), u0 = -half + 0.49 + (half * 2 - n * 0.98) / 2;
    for (const lx of [-half, half]) { F.box(0.14, 1.1, 0.14, 0x3a3c40, lx, 0.55, 0); F.box(0.7, 0.08, 0.5, 0x3a3c40, lx, 0.04, 0); }
    for (let i = 0; i < n; i++) { F.box(0.98, 0.32, 0.1, i % 2 ? 0xf4f4f0 : 0xd8382a, u0 + i * 0.98, 0.95, 0); F.box(0.98, 0.18, 0.1, i % 2 ? 0xd8382a : 0xf4f4f0, u0 + i * 0.98, 0.55, 0); }
    F.cyl(0.05, 1.3, 0x3a3c40, 0, 0.95, -0.05, 0, 0, 0, true);
    const [sx, sz] = F.w(0, -0.08); sign26mbsouth(lines, 2.6, 0.8, { bg: '#ffe14a', fg: '#1a1a1a' }, sx, 1.6, sz, yaw + Math.PI); M26mbsouth.props++; return F; };
  const cone = (x, z) => { const F = F26mbsouth(x, z, 0); F.cone(0.21, 0.62, 0xff7a1e, 0, 0.32, 0); F.box(0.5, 0.05, 0.5, 0x2a2a2a, 0, 0.025, 0); F.cyl(0.15, 0.1, 0xf4f4f0, 0, 0.36, 0, 0, 0, 0, true); M26mbsouth.props++; };
  for (const x of [-260, -60]) { const z = 107.7; if (!free26mbsouth(x, z, 9.6, 0.5, { road: 0 })) { M26mbsouth.skipped++; continue; }
    B(x, z, 0, 4.6, ['END OF ROAD', '(TEMPORARY)']); for (const lx of [-6.0, 6.0]) { const F = F26mbsouth(x + lx, z, 0); F.cyl(0.1, 0.9, 0xf4f4f0, 0, 0.45, 0, 0, 0, 0, true); F.cyl(0.105, 0.14, 0xd8382a, 0, 0.75, 0, 0, 0, 0, true); }
    cone(x - 2.6, z - 1.2); cone(x + 2.2, z - 1.0); coll26mbsouth(x, z, 9.6, 0.5); log26mbsouth('road end barricade at ' + x + ',106'); }
  // the main drag's west end: only the south half is in this area
  { const x = -307.7, z = 4.3; if (free26mbsouth(x, z, 0.5, 3.8, { road: 0, excl: 1 })) { B(x, z, -Math.PI / 2, 1.9, ['MAIN DRAG ENDS', 'THE DOME KEEPS GOING']); cone(x + 1.3, 3.0); coll26mbsouth(x, z, 0.5, 3.8); log26mbsouth('main drag end barricade (south half)'); } else M26mbsouth.skipped++; }
}
// ---------- Mistake Bay Mall: its front lawn becomes a small car park with a walk to the door ----------
function mall26mbsouth() {
  const z0 = 68.4, z1 = 78.9, x0 = -291, x1 = -272.6; if (why26mbsouth((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, { noColl: 1, noCirc: 1, noRes: 1, road: 0 })) { M26mbsouth.skipped++; return; }
  slab26mbsouth(x0, -281.3, z0, z1, 0.04, 0.06, 0x5a5d66, 'asphalt', 4); slab26mbsouth(-277.5, x1, z0, z1, 0.04, 0.06, 0x5a5d66, 'asphalt', 4);
  slab26mbsouth(-281.3, -277.5, z0, z1, 0.045, 0.07, 0xd8cfbe, 'paver', 2.4);
  slab26mbsouth(x1, -270.86, 69.6, 74.2, 0.04, 0.06, 0x5a5d66, 'asphalt', 4); // drive in from the x=-260 street
  const F = F26mbsouth(-279.4, 73, 0);
  for (const [a, b] of [[x0, -281.3], [-277.5, x1]]) { for (let x = a + 0.2; x <= b - 0.1; x += 2.6) F.box(0.12, 0.012, 4.6, 0xf2f2ea, x + 279.4, 0.074, -1.9); F.box(b - a, 0.012, 0.12, 0xf2f2ea, (a + b) / 2 + 279.4, 0.074, 0.45);
    for (let x = a + 1.5; x < b - 0.6; x += 2.6) F.box(1.4, 0.12, 0.22, 0xb0aaa0, x + 279.4, 0.13, -3.9); }
  // a lone shopping cart, as is tradition
  const C = F26mbsouth(-286.2, 76.4, 0.6); C.box(0.9, 0.5, 0.6, 0x9aa0a6, 0, 0.75, 0); C.box(0.86, 0.04, 0.56, 0x6a6e74, 0, 0.52, 0); C.box(0.06, 0.06, 0.6, 0xc8392c, -0.5, 1.0, 0);
  for (const [u, v] of [[-0.35, -0.22], [-0.35, 0.22], [0.35, -0.22], [0.35, 0.22]]) { C.box(0.04, 0.5, 0.04, 0x6a6e74, u, 0.28, v); C.cyl(0.06, 0.04, 0x222222, u, 0.06, v, Math.PI / 2, 0, 0, true); }
  M26mbsouth.props += 2; log26mbsouth('Mistake Bay Mall: front car park, walk to the door, one cart');
}
// ---------- bus shelter on the south side of z=90 (Dome Transit, same kit as the north half) ----------
function shelter26mbsouth() {
  for (const x of [-200, -205, -195, -120, -115, -125]) { const z = 102.7; if (!free26mbsouth(x, z, 4.6, 2.0, { road: 0.3 })) continue;
    const F = solid26mbsouth(x, z, Math.PI); // local +z faces the road (north)
    for (const lx of [-2.1, 2.1]) for (const lz of [-0.8, 0.7]) F.box(0.1, 2.5, 0.1, 0x3a3c40, lx, 1.25, lz);
    F.box(4.3, 2.0, 0.06, 0x9ac0d0, 0, 1.3, -0.8); for (const lx of [-2.1, 2.1]) F.box(0.06, 1.6, 1.4, 0x9ac0d0, lx, 1.2, -0.05);
    F.box(4.6, 0.12, 2.0, 0x3a3c40, 0, 2.56, -0.05); F.box(3.2, 0.08, 0.45, 0x8a5a32, 0, 0.48, -0.45); for (const lx of [-1.4, 1.4]) F.box(0.08, 0.46, 0.4, 0x3a3c40, lx, 0.23, -0.45);
    slab26mbsouth(x - 2.5, x + 2.5, z - 1.2, z + 1.2, 0.05, 0.04, 0xb8b4ac, 'tar', 3);
    { const [a, b] = F.w(0, 0.75); sign26mbsouth(['DOME TRANSIT', 'NEXT BUS: SOON (TEMPORARILY)'], 2.6, 0.5, { bg: '#b8a8e8', fg: '#1a1a2a' }, a, 2.2, b, Math.PI); }
    { const [a, b] = F.w(0, -0.8); coll26mbsouth(a, b, 4.4, 0.4); }
    M26mbsouth.props++; log26mbsouth('bus shelter at ' + x + ',' + z); return; }
  M26mbsouth.skipped++;
}
// ---------- dome maintenance yard in the empty south band ----------
function depot26mbsouth() {
  const cx = -183, cz = 143, W = 16, D = 11; if (!free26mbsouth(cx, cz, W + 1, D + 1, { road: 6 })) { M26mbsouth.skipped++; M26mbsouth.log.push('depot skipped: ' + why26mbsouth(cx, cz, W + 1, D + 1, { road: 6 })); return; }
  const x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2;
  slab26mbsouth(x0, x1, z0, z1, 0.035, 0.05, 0x8a8a84, 'tar', 4);
  // chain-link: posts, rails, wires; gate gap on the east side facing the x=-160 road
  const run = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az), F = solid26mbsouth((ax + bx) / 2, (az + bz) / 2, yaw), n = Math.max(1, Math.round(L / 2.5));
    for (let i = 0; i <= n; i++) F.cyl(0.05, 1.9, 0x8a9096, 0, 0.95, -L / 2 + i * L / n, 0, 0, 0, true);
    F.box(0.05, 0.05, L, 0x8a9096, 0, 1.88, 0); F.box(0.03, 0.03, L, 0x8a9096, 0, 0.12, 0);
    for (const y of [0.5, 0.9, 1.3]) F.box(0.012, 0.012, L, 0xa8aeb4, 0, y, 0);
    const [gx0, gx1] = [Math.min(ax, bx), Math.max(ax, bx)], [gz0, gz1] = [Math.min(az, bz), Math.max(az, bz)]; COLL.push({ x0: gx0 - 0.1, x1: gx1 + 0.1, z0: gz0 - 0.1, z1: gz1 + 0.1, m26: 'mbsouth' }); M26mbsouth.coll++; };
  run(x0, z0, x1, z0); run(x0, z1, x1, z1); run(x0, z0, x0, z1); run(x1, z0, x1, cz - 2.2); run(x1, cz + 2.2, x1, z1);
  // prefab shed in the back-west corner, roll door facing the gate
  { const F = solid26mbsouth(x0 + 2.6, cz + 1.6, Math.PI / 2); F.box(5.0, 2.8, 3.6, 0xd8d4c8, 0, 1.4, 0); F.box(5.3, 0.16, 3.9, 0x6a58a8, 0, 2.88, 0); F.box(2.4, 2.1, 0.06, 0x9aa0a6, 0, 1.05, 1.82);
    for (let k = 0; k < 7; k++) F.box(2.4, 0.03, 0.08, 0x7a8086, 0, 0.2 + k * 0.3, 1.86); F.box(0.4, 0.3, 0.12, 0xf0e070, 1.7, 2.3, 1.84);
    COLL.push({ x0: x0 + 0.7, x1: x0 + 4.5, z0: cz + 1.6 - 2.6, z1: cz + 1.6 + 2.6, m26: 'mbsouth' }); M26mbsouth.coll++; }
  // spare dome panels: hex slabs of glass on pallets
  for (const [px, pz, n] of [[cx + 1.2, cz - 2.8, 6], [cx + 4.8, cz - 2.8, 4]]) { const F = solid26mbsouth(px, pz, 0); F.box(2.4, 0.16, 2.4, 0x9a7a4a, 0, 0.08, 0); for (let k = 0; k < 3; k++) F.box(2.4, 0.04, 0.2, 0x7a5a3a, 0, 0.18, -0.9 + k * 0.9);
    for (let i = 0; i < n; i++) F.add(G26S.cylS, i % 2 ? 0x9ad0e0 : 0x86c0d4, 0, 0.28 + i * 0.13, 0, 2.2, 0.11, 2.2, 0, (i * 0.17) % 1, 0);
    coll26mbsouth(px, pz, 2.5, 2.5); }
  // cable reel and a cherry-picker bucket on its trailer
  { const F = solid26mbsouth(cx - 1.6, cz - 3.0, 0); F.cyl(0.75, 0.12, 0x8a6a48, -0.45, 0.75, 0, 0, 0, Math.PI / 2); F.cyl(0.75, 0.12, 0x8a6a48, 0.45, 0.75, 0, 0, 0, Math.PI / 2); F.cyl(0.5, 0.8, 0x2a2a2e, 0, 0.75, 0, 0, 0, Math.PI / 2); CIRC.push({ x: cx - 1.6, z: cz - 3.0, r: 0.8, m26: 'mbsouth' }); }
  { const F = solid26mbsouth(cx + 2.6, cz + 2.4, 0.15); F.box(3.2, 0.2, 1.6, 0x3a3c40, 0, 0.55, 0); F.box(0.8, 0.1, 0.1, 0x3a3c40, -2.0, 0.5, 0); for (const u of [-0.8, 0.8]) F.cyl(0.32, 0.22, 0x1e1f22, 0.3, 0.32, u * 1.05, Math.PI / 2, 0, 0);
    F.box(0.3, 2.2, 0.3, 0xe8c020, 0.9, 1.75, 0, 0, 0, -0.35); F.box(1.0, 0.8, 1.0, 0xe8c020, 1.4, 3.0, 0); F.box(1.04, 0.1, 1.04, 0x2a2a2e, 1.4, 3.42, 0); coll26mbsouth(cx + 2.6, cz + 2.4, 3.5, 2.0); }
  // cones at the gate, sign on the fence
  for (const [x, z] of [[x1 + 0.9, cz - 1.6], [x1 + 0.9, cz + 1.6]]) { const F = F26mbsouth(x, z, 0); F.cone(0.21, 0.62, 0xff7a1e, 0, 0.32, 0); F.box(0.5, 0.05, 0.5, 0x2a2a2a, 0, 0.025, 0); F.cyl(0.15, 0.1, 0xf4f4f0, 0, 0.36, 0, 0, 0, 0, true); }
  sign26mbsouth(['DOME MAINTENANCE', 'SPARE SKY: DO NOT STACK OVER 6'], 2.8, 0.7, { bg: '#b8a8e8', fg: '#1a1a2a' }, x1 + 0.08, 1.2, cz + 4.0, Math.PI / 2);
  M26mbsouth.props += 6; log26mbsouth('dome maintenance yard at ' + cx + ',' + cz);
}
// ---------- picnic corner on the empty lawn south of Brick's ----------
function picnic26mbsouth() {
  const spots = [[-88, 131, 0.3], [-81, 136, -0.4], [-93.5, 137.5, 1.1]]; let n = 0;
  for (const [x, z, ry] of spots) { if (!free26mbsouth(x, z, 2.6, 2.6, { road: 6 }) || isTreeNear26mbsouth(x, z, 2.2)) continue; const F = solid26mbsouth(x, z, ry);
    F.box(2.0, 0.08, 0.9, 0x9a6a3a, 0, 0.78, 0); for (const lz of [-0.75, 0.75]) F.box(2.0, 0.06, 0.32, 0x8a5a32, 0, 0.46, lz); for (const lx of [-0.8, 0.8]) F.box(0.1, 0.8, 1.8, 0x6a4a2a, lx, 0.4, 0);
    coll26mbsouth(x, z, 2.2, 2.2); n++; M26mbsouth.props++; }
  if (!n) { M26mbsouth.skipped++; return; }
  { const x = -85, z = 127.6; if (free26mbsouth(x, z, 0.8, 0.8, { road: 5 })) { bin26mbsouth(solid26mbsouth(x, z, 0), 0, 0, 0x6a5a3a); CIRC.push({ x, z, r: 0.4, m26: 'mbsouth' }); } }
  { const F = F26mbsouth(-95.5, 128.4, 0); F.cyl(0.05, 1.8, 0x5a3a22, 0, 0.9, 0, 0, 0, 0, true); sign26mbsouth(['PICNIC AREA', 'BRING YOUR OWN PLUNGER'], 1.4, 0.6, { bg: '#e8ffd8', fg: '#2a4a1a' }, -95.5, 1.6, 128.46, 0); }
  // a grill on a post
  { const F = solid26mbsouth(-79.5, 130.2, 0); F.cyl(0.06, 0.9, 0x2a2a2e, 0, 0.45, 0); F.box(0.7, 0.18, 0.45, 0x2a2a2e, 0, 0.98, 0); F.box(0.66, 0.02, 0.41, 0x6a6e74, 0, 1.08, 0); }
  log26mbsouth('picnic corner (' + n + ' tables)');
}
function tc26mbsouth() { let n = 0; for (const [, C] of MB26S.cells) for (const [g] of C.list) n += (g.index ? g.index.count : g.attributes.position.count) / 3 * (C.key === 'vco' ? 2 : 1); return n; }
function build26mbsouth() {
  fixLawn26mbsouth();
  moveBoard26mbsouth(-48, 40, -44, 44);      // HOLD THAT NOTE: left post stood in the middle of the sidewalk
  moveBoard26mbsouth(-148, 50, -144, 50);    // SWEAR JAR: same
  moveBoard26mbsouth(-250, 96, -244, 78.6);  // ZUCCHINI 2 FOR 1: posts on the curb and in a door path; now at the edge of June's fields
  moveBoard26mbsouth(-200, 6, -203, 12.6);   // VOTE GLENN: on the main drag curb
  moveBoard26mbsouth(-30, 6, -44, 12.6);     // WEDDING DATE: on the main drag curb (a shop lot sits right behind it)
  moveSilo26mbsouth();
  fixFields26mbsouth();
  fixColl26mbsouth();
  try { fixProps26mbsouth(); } catch (e) { M26mbsouth.err++; M26mbsouth.firstErr = M26mbsouth.firstErr || ('fixProps: ' + String(e && e.stack || e).slice(0, 300)); }
  for (const f of [gas26mbsouth, farm26mbsouth, brick26mbsouth, mort26mbsouth, flat26mbsouth, fronts26mbsouth, mall26mbsouth, ends26mbsouth, shelter26mbsouth, depot26mbsouth, picnic26mbsouth, street26mbsouth]) { const t0 = tc26mbsouth(); try { f(); } catch (e) { M26mbsouth.err++; M26mbsouth.firstErr = M26mbsouth.firstErr || (f.name + ': ' + String(e && e.stack || e).slice(0, 300)); } (M26mbsouth.by = M26mbsouth.by || {})[f.name.replace('26mbsouth', '')] = Math.round(tc26mbsouth() - t0); }
  flush26mbsouth();
}
{ const _bc26mbsouth = buildCollectibles; buildCollectibles = function () { const r = _bc26mbsouth.apply(this, arguments); try { build26mbsouth(); } catch (e) { M26mbsouth.err++; M26mbsouth.firstErr = M26mbsouth.firstErr || String(e && e.stack || e).slice(0, 300); } return r; }; }
window.__oj26mbsouth = { M26mbsouth, MB26S, free26mbsouth, why26mbsouth, FILLER, EXCL20, BILLBOARDS };
