// ===== map26_outwest.js (round 22): outside both domes, west of x = 40 =====
// The wasteland round Glenn's "temporary" Dome, the strips north and south of it, the gap between the two domes,
// the Lantern Bypass out to Seep Creek, and where roads pass through the dome walls.
// Fixes: the dome rims no longer lie across the gate roads (they end in the gate posts, the roads cross on a steel
// threshold), the Mistake Bay east gate posts get collision, the sand/grass seam at x -28 stops being a ruler line,
// signs and benches that stood in the sidewalk step back onto the verge, the "Volt was here" burnout (it sat outside
// the world limit where nobody could reach it) is on the bypass, highway sign and billboard legs are solid.
// Detail: the invisible world limit gets a sagging county-line fence; dome anchors; the north wasteland gets a spare
// dome panel yard, a car hulk, a dome-view bench, a picnic area with no shade; the bypass gets a bus stop; the south
// wall a patch-kit pile; the gap a tent "for rent"; rocks, dead trees and tumbleweeds. All merged (one mesh per chunk,
// one sign atlas), no lights, no shadows, no per-frame work.
const M26outwest = { err: 0, firstErr: '', fixes: 0, props: 0, tris: 0, draws: 0, coll: 0, circ: 0, signs: 0, skipped: [], log: [] };
function inArea26outwest(x, z, m = 0) { // m: metres inside the edge
  if (!(x < 40 - m) || inLake(x, z)) return false;
  if (Math.hypot(x - DC.x, z - DC.z) < DR + m) return false;
  const k = Math.sqrt(((x - LD.x) / LD.rx) ** 2 + ((z - LD.z) / LD.rz) ** 2), rr = Math.hypot(x - LD.x, z - LD.z) / Math.max(k, 1e-6);
  return (k - 1) * rr >= m;
}
// exact height of the rebuilt ground planes (terrain21: 4 m grid, PlaneGeometry triangulation), so flat cover lies on them
function surf26outwest(x, z) {
  if (!TR21.on) return 0;
  const fx = (x - TR21.x0) / TR21.s, fz = (z - TR21.z0) / TR21.s, i = Math.floor(fx), j = Math.floor(fz);
  if (!(i >= 0 && j >= 0 && i < TR21.nx - 1 && j < TR21.nz - 1)) return 0;
  const u = fx - i, v = fz - j, H = TR21.h, n = TR21.nx, ha = H[j * n + i], hd = H[j * n + i + 1], hb = H[(j + 1) * n + i], hc = H[(j + 1) * n + i + 1];
  return u + v <= 1 ? ha + (hd - ha) * u + (hb - ha) * v : hc + (hb - hc) * (1 - u) + (hd - hc) * (1 - v);
}
const OW26 = { bins: new Map(), signs: [], placed: [], rng: 0x26ab01 };
function rnd26outwest() { let t = OW26.rng = (OW26.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function rr26outwest(a, b) { return a + (b - a) * rnd26outwest(); }
const _q26ow = new THREE.Quaternion(), _e26ow = new THREE.Euler(), _v26ow = new THREE.Vector3(), _s26ow = new THREE.Vector3();
let ICO26ow = null, ICO1_26ow = null;
// one merged, vertex-coloured mesh per 120 m chunk (frustum culling still works)
function add26outwest(geo, col, m4) {
  const e = m4.elements, key = Math.floor(e[12] / 120) + ',' + Math.floor(e[14] / 120);
  if (!OW26.bins.has(key)) OW26.bins.set(key, []); OW26.bins.get(key).push([geo, col, m4.clone()]);
}
// a placement frame: origin (x, y, z) turned by yaw; parts in local metres
function kit26outwest(x, y, z, yaw = 0) {
  const base = new THREE.Matrix4().compose(_v26ow.set(x, y, z), _q26ow.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), _s26ow.set(1, 1, 1));
  const mm = new THREE.Matrix4(), part = (geo, col, lx, ly, lz, sx, sy, sz, rx, ry, rz) => { mm.compose(_v26ow.set(lx, ly, lz), _q26ow.setFromEuler(_e26ow.set(rx || 0, ry || 0, rz || 0)), _s26ow.set(sx, sy, sz)); add26outwest(geo, col, base.clone().multiply(mm)); M26outwest.props++; };
  return {
    base,
    box: (w, h, d, col, lx, ly, lz, rx, ry, rz) => part(G23.box, col, lx, ly, lz, w, h, d, rx, ry, rz),
    cyl: (r, h, col, lx, ly, lz, rx, ry, rz) => part(G23.cylS, col, lx, ly, lz, r * 2, h, r * 2, rx, ry, rz),
    ball: (rx_, ry_, rz_, col, lx, ly, lz) => part(G23.sphS, col, lx, ly, lz, rx_ * 2, ry_ * 2, rz_ * 2),
    ico: (sx, sy, sz, col, lx, ly, lz, rx, ry, rz) => part(ICO26ow, col, lx, ly, lz, sx, sy, sz, rx, ry, rz),
    ico1: (sx, sy, sz, col, lx, ly, lz, rx, ry, rz) => part(ICO1_26ow, col, lx, ly, lz, sx, sy, sz, rx, ry, rz),
    // a thin bar from local point a to b (wires, rails, branches)
    bar: (a, b, t, col) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); if (L < 0.01) return; part(G23.box, col, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, L, t, t, 0, Math.atan2(-dz, dx), Math.asin(dy / L)); },
    sign: (lines, w, h, bg, fg, lx, ly, lz, ry, rows) => { mm.compose(_v26ow.set(lx, ly, lz), _q26ow.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry || 0), _s26ow.set(1, 1, 1)); OW26.signs.push({ lines, w, h, bg, fg, rows: rows || 1, m: base.clone().multiply(mm) }); },
  };
}
// lowest ground under a footprint (things sit on the low side and their feet run into the slope, never float)
function low26outwest(x, z, r) { let lo = gH21(x, z); for (let a = 0; a < 8; a++) lo = Math.min(lo, gH21(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r)); return lo; }
function high26outwest(x, z, r) { let hi = gH21(x, z); for (let a = 0; a < 8; a++) hi = Math.max(hi, gH21(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r)); return hi; }
// is a spot clear of everything that matters (roads + sidewalks, buildings, trees, props, story spots, my own things)?
function free26outwest(x, z, r) {
  if (!inArea26outwest(x, z, 2 + r)) return false;
  if (Math.abs(z) > 223 - r || x < -323 + r) return false; // inside the world limit (actors.js), so it can be reached
  if (onRoad(x, z, r + 5.4)) return false;
  if (COLL.some(b => x > b.x0 - r - 1.2 && x < b.x1 + r + 1.2 && z > b.z0 - r - 1.2 && z < b.z1 + r + 1.2)) return false;
  for (const c of CIRC) if (Math.abs(x - c.x) < r + c.r + 1.5 && Math.hypot(x - c.x, z - c.z) < r + c.r + 1.2) return false;
  const near = (px, pz, d) => Math.abs(x - px) < d + r && Math.abs(z - pz) < d + r && Math.hypot(x - px, z - pz) < d + r;
  for (const p of PROPS) if (near(p.x, p.z, 2.2)) return false;
  for (const [ex, ez] of EXCL20) if (near(ex, ez, 6)) return false;
  for (const e of EGGS5) if (near(e.x, e.z, 4.5)) return false;
  for (const v of VIG) if (v && near(v.x, v.z, 8)) return false;
  for (const A of [DRONES, CARDS, GAGS, GIG_BOARDS, PICKUPS]) for (const d of A) if (near(d.x, d.z, 4.5)) return false;
  for (const id in NPCS) { const n = NPCS[id], h = n.home || [n.x, n.z]; if (near(h[0], h[1], 6)) return false; }
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (L.door && near(L.door.x, L.door.z, 9)) return false; }
  for (const k in GIVER_SPOT) if (near(GIVER_SPOT[k][0], GIVER_SPOT[k][1], 6)) return false;
  for (const b of BOOTH_POS) if (near(b[0], b[1], 6)) return false;
  for (const R of RAMPS) if (near(R[0], R[1], R[3] / 2 + 4)) return false;
  for (const q of OW26.placed) if (near(q[0], q[1], q[2] + 1.5)) return false;
  return true;
}
// look round a wanted spot for the nearest free one (spiral), or give up
function spot26outwest(x, z, r, name, maxR = 14) {
  for (let d = 0; d <= maxR; d += 2) for (let a = 0; a < (d ? 12 : 1); a++) { const px = x + Math.cos(a * 0.5236) * d, pz = z + Math.sin(a * 0.5236) * d; if (free26outwest(px, pz, r)) { OW26.placed.push([px, pz, r]); return [px, pz]; } }
  M26outwest.skipped.push(name + '@' + x + ',' + z); return null;
}
function coll26outwest(x, z, w, d) { addColl(x, z, w, d); M26outwest.coll++; }
function circ26outwest(x, z, r) { CIRC.push({ x, z, r }); M26outwest.circ++; }

// ---------------------------------------------------------------- fixes
// the dome rims: cut out the stretch that lay across each gate road, end the tube inside the gate posts
function rim26outwest(mesh, R, tube, tubular, cuts) {
  // three's TorusGeometry: vertex (tubular + 1) * j + i is ring i (along the circle) at tube angle j; faces loop j outer, i inner
  const g = mesh.geometry, P = g.attributes.position, idx = g.index, radial = g.parameters.radialSegments, arc = g.parameters.arc || Math.PI * 2;
  for (const c of cuts) {
    for (const i of c.drop) for (let j = 1; j <= radial; j++) { const a0 = ((j - 1) * tubular + (i - 1)) * 6; for (let k = 0; k < 6; k++) idx.setX(a0 + k, 0); } // segment i joins ring i-1 to ring i
    for (const [ring, u] of c.move) for (let j = 0; j <= radial; j++) { const v = j / radial * Math.PI * 2, k = (tubular + 1) * j + ring;
      P.setXYZ(k, (R + tube * Math.cos(v)) * Math.cos(u), (R + tube * Math.cos(v)) * Math.sin(u), tube * Math.sin(v)); }
  }
  idx.needsUpdate = true; P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); M26outwest.fixes++;
  return arc;
}
function fixRims26outwest() {
  let mb = null, ld = null;
  for (const o of world.children) { const g = o.geometry; if (!o.isMesh || !g || g.type !== 'TorusGeometry' || !g.index) continue; const p = g.parameters;
    if (Math.abs(p.radius - DR) < 0.01 && p.tubularSegments === 96) mb = o; else if (p.radius === 1 && p.tubularSegments === 120 && Math.abs(o.scale.x - LD.rx) < 0.01) ld = o; }
  if (mb) { // 96 rings round the circle: east gate at u 0 (posts at z +-9), south gate at u pi/2 (posts at x -160 +- 8)
    const ue = Math.asin(9 / DR), us = Math.acos(8 / DR);
    rim26outwest(mb, DR, mb.geometry.parameters.tube, 96, [{ drop: [1, 96], move: [[1, ue], [95, Math.PI * 2 - ue]] }, { drop: [24, 25], move: [[23, us], [25, Math.PI - us]] }]);
    M26outwest.log.push('mb rim cut');
  }
  if (ld) { // 120 rings round the ellipse (unit torus, scaled): the west gate is ring 60 (u = pi), posts at z +-8.5
    const t = ld.geometry.parameters.tube, uw = Math.asin(8.5 / LD.rz);
    rim26outwest(ld, 1, t, 120, [{ drop: [60, 61], move: [[59, Math.PI - uw], [61, Math.PI + uw]] }]);
    M26outwest.log.push('ld west rim cut');
  }
}
// the gates: footings round the posts, a steel threshold where each road crosses the wall line
function gates26outwest() {
  // Mistake Bay east gate (world.js): two 2x2 posts at x 5, z +-9 that had no collision
  for (const z of [-9, 9]) { if (!blockedAt(5, z, 0.2)) { coll26outwest(5, z, 2, 2); M26outwest.fixes++; } }
  const steel = 0x5e636c, bolt = 0x9aa0a8, conc = 0xa8a49a, gold = 0xb89448, hz = 0x2a2a2a, yl = 0xe8c020;
  const K = kit26outwest(0, 0, 0, 0);
  const foot = (x, z, w, col) => { K.box(w, 0.42, w, col, x, 0.21, z); K.box(w + 0.16, 0.08, w + 0.16, tone23(col, 0.8), x, 0.04, z); };
  for (const z of [-9, 9]) foot(5, z, 2.5, conc);
  for (const z of [-8.5, 8.5]) foot(15, z, 2.3, gold);
  for (const x of [-168, -152]) foot(x, 165, 2.1, conc);
  // thresholds: a bolted steel plate flush over the asphalt, hazard paint on the walk part
  const plate = (cx, cz, alongX, half) => {
    const L = half * 2; if (alongX) K.box(L, 0.04, 0.7, steel, cx, 0.12, cz); else K.box(0.7, 0.04, L, steel, cx, 0.12, cz);
    for (let s = -half + 0.6; s <= half - 0.6; s += 1.2) for (const o of [-0.22, 0.22]) { if (alongX) K.box(0.08, 0.03, 0.08, bolt, cx + s, 0.15, cz + o); else K.box(0.08, 0.03, 0.08, bolt, cx + o, 0.15, cz + s); }
  };
  plate(5, 0, false, 6); plate(15, 0, false, 6); plate(-160, 165, true, 6);
  // on the sidewalk strips inside the posts, a striped line says where the wall is
  const stripe = (cx, cz, alongX, from, to) => { for (let s = from, i = 0; s < to - 0.01; s += 0.5, i++) { const c = i % 2 ? hz : yl; if (alongX) K.box(0.5, 0.02, 0.5, c, cx + s + 0.25, 0.15, cz); else K.box(0.5, 0.02, 0.5, c, cx, 0.15, cz + s + 0.25); } };
  for (const sd of [-1, 1]) { stripe(5, 0, false, sd < 0 ? -7.9 : 6.2, sd < 0 ? -6.2 : 7.9); stripe(15, 0, false, sd < 0 ? -7.5 : 6.2, sd < 0 ? -6.2 : 7.5); }
  stripe(-160, 165, true, -6.9, -6.2); stripe(-160, 165, true, 6.2, 6.9);
  M26outwest.fixes += 2;
}
// eggs and signs that stood in the sidewalk or out of reach; benches half on the kerb; legs with no collision
function moves26outwest() {
  const findGroup = (x, z, test) => world.children.find(o => o.isGroup && Math.abs(o.position.x - x) < 0.6 && Math.abs(o.position.z - z) < 0.6 && (!test || test(o)));
  // "Volt was here": was at (-30, 230), past the world limit (z 225). The burnout loop belongs on the road.
  world.updateMatrixWorld(true);
  const ev = EGGS5.find(e => e.name === 'Volt was here');
  if (ev && ev.z > 224) { const g = findGroup(ev.x, ev.z, o => o.children.some(c => c.geometry && c.geometry.type === 'RingGeometry'));
    if (g) { g.position.set(-30, 0.105, 212.9); ev.x = -30; ev.z = 212.9; M26outwest.fixes++; } }
  // Glenn's welcome sign: its post stood 0.8 m into the bypass sidewalk
  const ew = EGGS5.find(e => e.name === "Glenn's welcome sign");
  if (ew && Math.abs(ew.z - 200) < 1.2) { const g = findGroup(ew.x, ew.z); if (g) { g.position.z = 197.6; ew.z = 197.6; M26outwest.fixes++; } }
  // the LANTERN BYPASS overhead sign: legs in the middle of the sidewalk, no collision
  const hs = findGroup(-120, 201, o => o.children.filter(c => c.geometry && c.geometry.type === 'CylinderGeometry').length === 2);
  if (hs) { hs.position.z = 197.4; circ26outwest(-123, 197.4, 0.3); circ26outwest(-117, 197.4, 0.3); M26outwest.fixes++; }
  // pole billboards along the bypass (tone5/cast5): solid legs. Leave their faces as they are.
  for (const o of world.children) { if (!o.isGroup || !inArea26outwest(o.position.x, o.position.z)) continue;
    const legs = o.children.filter(c => c.isMesh && c.geometry && c.geometry.type === 'CylinderGeometry' && c.scale.y >= 4.5 && c.scale.x >= 0.35);
    if (legs.length !== 2 || o === hs) continue;
    for (const l of legs) { const p = l.getWorldPosition(new THREE.Vector3()); if (!CIRC.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 0.5)) circ26outwest(p.x, p.z, l.scale.x * 0.5 + 0.1); } M26outwest.fixes++; }
  // lore benches (lore.js street furniture) straddling the back of the sidewalk: step them onto the verge, give them collision
  for (const o of world.children) { if (!o.isGroup || !inArea26outwest(o.position.x, o.position.z)) continue;
    const seat = o.children.find(c => c.isMesh && c.geometry === geoBox && Math.abs(c.scale.x - 2.4) < 0.01 && Math.abs(c.scale.y - 0.15) < 0.01 && Math.abs(c.scale.z - 0.7) < 0.01);
    if (!seat) continue; const x = o.position.x, z = o.position.z;
    for (const [rx, rz] of [[x, 210], [x, 0]]) { const d = z - rz; if (Math.abs(Math.abs(d) - 10.8) < 0.8 && onRoad(x, rz, 0)) { const nz = rz + Math.sign(d) * 11.6; o.position.z = nz; coll26outwest(x, nz, 2.5, 0.9); M26outwest.fixes++; break; } } }
  // picket-fence props standing alone across the bypass sidewalk: put them along its back edge, like what's left of a yard
  for (const p of PROPS) { if (p.type !== 'fence' || !inArea26outwest(p.x, p.z)) continue;
    for (const rz of [210, 0]) { const d = p.z - rz; if (Math.abs(Math.abs(d) - 8.2) < 0.3 && onRoad(p.x, rz, 0)) { const nz = rz + Math.sign(d) * 11.5; p.z = p.z0 = nz; p.mesh.position.set(p.x, 0, nz); M26outwest.fixes++; break; } } }
}
// the sand plane ends on a ruler-straight line at x -28: give it a ragged edge, using the planes' own materials and UVs
function seam26outwest() {
  let wasteM = null, grassM = null;
  for (const o of world.children) { const p = o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters; if (!p) continue;
    if (p.width === 344 && p.height === 560) wasteM = o.material; else if (p.width === 760 && p.height === 560) grassM = o.material; }
  if (!wasteM || !grassM) { M26outwest.log.push('seam: planes not found'); return; }
  const X0 = -28, sand = { pos: [], uv: [], nor: [] }, grass = { pos: [], uv: [], nor: [] };
  const edgeX = z => X0 + 6.5 * Math.sin(z * 0.083 + 0.7) + 4 * Math.sin(z * 0.29 + 2.1) + 2.2 * Math.sin(z * 0.77 + 0.3);
  const domeX = z => Math.abs(z) < DR ? DC.x + Math.sqrt(DR * DR - z * z) : -1e9;
  const vtx = (B, x, z, lift, ux) => { const y = surf26outwest(x, z) + lift, [gx, gz] = gGrad21(x, z), l = Math.hypot(gx, 1, gz);
    B.pos.push(x, y, z); B.uv.push((x + ux) / 7, (280 - z) / 7); B.nor.push(-gx / l, 1 / l, -gz / l); };
  const tri = (B, p, q, r, lift, ux) => { const up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0; for (const [x, z] of up ? [p, q, r] : [p, r, q]) vtx(B, x, z, lift, ux); }; // always facing up
  const quad = (B, a, b, c, d, lift, ux) => { tri(B, a, b, d, lift, ux); tri(B, b, c, d, lift, ux); };
  const strip = (B, z0, z1, xa0, xb0, xa1, xb1, lift, ux) => { // from xa to xb on both row edges, cut in ~2 m pieces
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(xb0 - xa0), Math.abs(xb1 - xa1)) / 2));
    for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n;
      quad(B, [xa0 + (xb0 - xa0) * t0, z0], [xa0 + (xb0 - xa0) * t1, z0], [xa1 + (xb1 - xa1) * t1, z1], [xa1 + (xb1 - xa1) * t0, z1], lift, ux); } };
  const dz = 1.5;
  for (const sd of [-1, 1]) for (let a = 102; a < 278; a += dz) {
    const z0 = sd * a, z1 = sd * (a + dz), e0 = edgeX(z0), e1 = edgeX(z1);
    const g0 = Math.max(e0, domeX(z0) + 1.6), g1 = Math.max(e1, domeX(z1) + 1.6);
    // sand reaching into the grass (sand cover over the grass plane): from just under the plane's edge out to the ragged line
    if (e0 > X0 || e1 > X0) strip(sand, z0, z1, X0 - 0.6, Math.max(e0, X0 - 0.6), X0 - 0.6, Math.max(e1, X0 - 0.6), 0.05, 372);
    // grass reaching into the sand (over the sand plane, which sits 0.03 up)
    if ((g0 < X0 || g1 < X0)) strip(grass, z0, z1, Math.min(g0, X0 + 0.4), X0 + 0.4, Math.min(g1, X0 + 0.4), X0 + 0.4, 0.075, 380);
  }
  // a few loose islands either side, so the change reads as wear, not a border
  const blob = (B, cx, cz, r, lift, ux) => { const n = 9, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (0.65 + 0.35 * Math.sin(i * 2.7 + cx)); pts.push([cx + Math.cos(a) * rr, cz + Math.sin(a) * rr * 0.8]); }
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; for (const [x, z] of [[cx, cz], q, p]) vtx(B, x, z, lift, ux); } };
  for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) {
    const z = sd * (112 + k * 23 + 7 * Math.sin(k * 1.9)), es = edgeX(z);
    const xs = Math.max(es, X0) + 4 + 4 * Math.abs(Math.sin(k * 2.3)), xg = Math.min(es, X0) - 4 - 4 * Math.abs(Math.cos(k * 1.7));
    if (!onRoad(xs, z, 9)) blob(sand, xs, z, 1.6 + (k % 3) * 0.7, 0.05, 372);
    if (!onRoad(xg, z, 9) && xg > domeX(z) + 5) blob(grass, xg, z + 6, 1.4 + (k % 2) * 0.8, 0.075, 380);
  }
  for (const [B, mat] of [[sand, wasteM], [grass, grassM]]) { if (!B.pos.length) continue;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(B.nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2)); geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = false; m.userData.noOutline = true; m.userData.noMerge = true; m.userData.soft21 = true; m.userData.ow26 = 'seam'; world.add(m);
    M26outwest.tris += B.pos.length / 9; M26outwest.draws++; }
  M26outwest.fixes++;
}

// ---------------------------------------------------------------- detail
const WOOD26ow = [0x7a6248, 0x8a7458, 0x6e5a44, 0x857a6a], ROCK26ow = [0x8a8478, 0x9a9282, 0x7a7468, 0xa89a80], WEED26ow = [0xb09a6a, 0x9a865a, 0xa8945e];
// the world stops at x -325 / z +-225 (actors.js pushes you back). Nothing said so. A tired county fence does now.
function fence26outwest() {
  const lines = [ // [x0, z0, x1, z1, inward normal x, z]
    [-328.5, -228.5, 37.5, -228.5, 0, 1],
    [-328.5, 228.5, 13.2, 228.5, 0, -1],
    [-328.5, -228.5, -328.5, 228.5, 1, 0],
  ];
  const SIGNS = [['NO TRESPASSING', 'THERE IS NOTHING OUT HERE TO TRESPASS ON'], ['COUNTY LINE', 'REST OF THE WORLD: PENDING'], ['EDGE OF THE VALLEY', 'PLEASE TURN AROUND • THANK YOU • H.O.A.'], ['PRIVATE FENCE', 'PROPERTY OF THE FENCE']];
  let si = 0;
  const treeAt = (x, z, d) => CIRC.some(c => c.r < 2.2 && Math.abs(c.x - x) < d + c.r && Math.hypot(c.x - x, c.z - z) < d + c.r);
  for (const [x0, z0, x1, z1, nx, nz] of lines) {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, posts = [];
    for (let t = 0; t <= L + 0.01; ) { let px = x0 + ux * t, pz = z0 + uz * t;
      if (treeAt(px, pz, 1.2)) { t += 1.5; continue; }
      posts.push([px, pz, t]); t += 6.5 + rnd26outwest() * 1.5; if (t > L && posts[posts.length - 1][2] < L - 2) t = L; }
    for (let i = 0; i < posts.length; i++) {
      const [px, pz, t] = posts[i], g = gH21(px, pz), lean = (rnd26outwest() - 0.5) * 0.12, tall = 1.55 + rnd26outwest() * 0.15;
      const K = kit26outwest(px, g, pz, Math.atan2(uz, ux) * -1), end = i === 0 || i === posts.length - 1;
      if (!end) K.box(0.17, tall + 0.35, 0.17, WOOD26ow[i % 4], 0, tall / 2 - 0.17, 0, lean, 0, -lean * 0.6);
      else { K.box(0.22, 1.95, 0.22, WOOD26ow[0], 0, 0.7, 0); K.bar([0, 1.4, 0], [i === 0 ? 1.1 : -1.1, 0.02, 0], 0.1, WOOD26ow[2]); }
      if (i + 1 < posts.length) { // wires to the next post (now and then one has given up and hangs)
        const [qx, qz] = posts[i + 1], h2 = gH21(qx, qz), L2 = Math.hypot(qx - px, qz - pz);
        for (const [k, hw] of [[0, 0.55], [1, 1.0], [2, 1.42]]) { if ((i * 7 + k * 3) % 11 === 0) continue; const sag = (i * 5 + k) % 13 === 0 ? 0.55 : 0.08;
          const mid = [L2 / 2, (g + h2) / 2 - g + hw - sag, 0]; K.bar([0, hw, 0], mid, 0.035, 0x4a4a48); K.bar(mid, [L2, h2 - g + hw, 0], 0.035, 0x4a4a48); } }
      if (i % 13 === 6 && i + 1 < posts.length) { // a sign every ~90 m, on the inside, readable from the valley
        const s = SIGNS[si++ % SIGNS.length]; const K2 = kit26outwest(px + nx * 0.16 + ux * 1.6, g, pz + nz * 0.16 + uz * 1.6, Math.atan2(nx, nz));
        K2.box(2.7, 0.9, 0.06, 0xe8e4d8, 0, 1.15, -0.02); K2.sign(s, 2.6, 0.8, '#f2eee0', '#a82a20', 0, 1.15, 0.02, 0); M26outwest.signs++; }
      if (i % 17 === 9) { // tumbleweeds give up against the wire
        const tx = px + nx * 0.7 + ux * 2.4, tz = pz + nz * 0.7 + uz * 2.4, tg = gH21(tx, tz); weed26outwest(tx, tg, tz, 0.55 + rnd26outwest() * 0.25); }
    }
    // the ends say why they stop
    const e = posts[posts.length - 1], eg = gH21(e[0], e[1]);
    if (x1 > 30) { const K = kit26outwest(e[0] - 1.4, eg, e[1] + nz * 0.3, Math.atan2(nx, nz)); K.box(2.9, 0.95, 0.06, 0xe8e4d8, 0, 1.2, -0.02); K.sign(['FENCE FUNDING ENDS HERE', '— H.O.A. BUDGET OFFICE'], 2.8, 0.85, '#ffe14a', '#222', 0, 1.2, 0.02, 0); M26outwest.signs++; }
    else if (x1 > 0) { const K = kit26outwest(e[0] - 1.4, eg, e[1] + nz * 0.3, Math.atan2(nx, nz)); K.box(2.9, 0.95, 0.06, 0xe8e4d8, 0, 1.2, -0.02); K.sign(['FENCE ENDS', 'THE CREEK TAKES IT FROM HERE'], 2.8, 0.85, '#ffe14a', '#222', 0, 1.2, 0.02, 0); M26outwest.signs++; }
  }
}
function weed26outwest(x, y, z, s) { // a tumbleweed: two scruffy low balls of dry twigs
  const K = kit26outwest(x, y + s * 0.82, z, rnd26outwest() * 6.28), c = WEED26ow[(rnd26outwest() * 3) | 0];
  K.ico1(s * 1.9, s * 1.6, s * 1.8, c, 0, 0, 0, 0.3, 0.2, 0.1); K.ico(s * 1.6, s * 1.5, s * 1.7, tone23(c, 0.82), 0.05, 0.04, 0, 0.9, 0.5, 0.4);
}
function rocks26outwest(x, z, s) {
  const K = kit26outwest(x, low26outwest(x, z, s) - 0.15 * s, z, rnd26outwest() * 6.28), n = 2 + ((rnd26outwest() * 3) | 0);
  for (let i = 0; i < n; i++) { const r = s * (i ? 0.45 + rnd26outwest() * 0.4 : 1), a = i * 2.2, d = i ? s * 0.9 : 0;
    K.ico(r * 1.6, r * (0.9 + rnd26outwest() * 0.5), r * 1.3, ROCK26ow[(i + ((x * 7) | 0)) & 3], Math.cos(a) * d, r * 0.45, Math.sin(a) * d, rnd26outwest(), rnd26outwest() * 3, rnd26outwest()); }
  if (s > 0.7) circ26outwest(x, z, s * 0.95);
}
function deadTree26outwest(x, z, s) {
  const g = low26outwest(x, z, 0.5) - 0.1, K = kit26outwest(x, g, z, rnd26outwest() * 6.28), bark = 0x6a5e50, tw = 0x7a6c5a, h = 3.6 * s;
  K.cyl(0.24 * s, h, bark, 0, h / 2, 0, 0.04, 0, 0.05);
  const br = [[0.7, 1.3, 0.2, 0.62], [-0.9, 1.1, -0.3, 0.72], [0.2, 1.2, -0.9, 0.82], [-0.3, 1.0, 0.8, 0.9]];
  for (const [bx, by, bz, f] of br) { const y0 = h * f; K.bar([0, y0, 0], [bx * s * 1.4, y0 + by * s, bz * s * 1.4], 0.13 * s, bark); K.bar([bx * s * 1.4, y0 + by * s, bz * s * 1.4], [bx * s * 2.1, y0 + by * s * 1.7, bz * s * 1.9 + 0.2], 0.07 * s, tw); }
  circ26outwest(x, z, 0.35 * s + 0.1);
}

// the north wasteland
function north26outwest() {
  // spare dome panels behind a site fence
  let p = spot26outwest(-104, -197, 12.5, 'panel yard', 18);
  if (p) { const [cx, cz] = p, W = 21, D = 11, galv = 0xa0a4a8;
    const posts = []; for (let i = 0; i <= 8; i++) posts.push([cx - W / 2 + i * W / 8, cz - D / 2], [cx - W / 2 + i * W / 8, cz + D / 2]); for (let i = 1; i < 4; i++) posts.push([cx - W / 2, cz - D / 2 + i * D / 4], [cx + W / 2, cz - D / 2 + i * D / 4]);
    for (const [x, z] of posts) { const K = kit26outwest(x, gH21(x, z), z); K.cyl(0.05, 2.35, galv, 0, 0.98, 0); K.box(0.28, 0.2, 0.28, 0x9a968c, 0, 0.0, 0); }
    const rail = (ax, az, bx, bz) => { const ga = gH21(ax, az), gb = gH21(bx, bz), K = kit26outwest(0, 0, 0); for (const h of [0.22, 1.05, 1.95]) K.bar([ax, ga + h, az], [bx, gb + h, bz], h > 1.9 ? 0.06 : 0.045, galv);
      // chain-link reads as a fine lattice: a few diagonals per bay
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 0.9)); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1, g0 = ga + (gb - ga) * t0, g1 = ga + (gb - ga) * t1;
        K.bar([x0, g0 + 0.22, z0], [x1, g1 + 1.95, z1], 0.018, 0x8a8e92); K.bar([x1, g1 + 0.22, z1], [x0, g0 + 1.95, z0], 0.018, 0x8a8e92); } };
    for (let i = 0; i < 8; i++) { rail(cx - W / 2 + i * W / 8, cz - D / 2, cx - W / 2 + (i + 1) * W / 8, cz - D / 2); rail(cx - W / 2 + i * W / 8, cz + D / 2, cx - W / 2 + (i + 1) * W / 8, cz + D / 2); }
    for (let i = 0; i < 4; i++) { rail(cx - W / 2, cz - D / 2 + i * D / 4, cx - W / 2, cz - D / 2 + (i + 1) * D / 4); rail(cx + W / 2, cz - D / 2 + i * D / 4, cx + W / 2, cz - D / 2 + (i + 1) * D / 4); }
    coll26outwest(cx, cz - D / 2, W + 0.3, 0.35); coll26outwest(cx, cz + D / 2, W + 0.3, 0.35); coll26outwest(cx - W / 2, cz, 0.35, D); coll26outwest(cx + W / 2, cz, 0.35, D);
    // pallets of curved panels, one under a tarp, one panel leaning on the fence
    const glass = [0xa8d4e4, 0x96c4d8, 0xb4dcea];
    [[-7, -1.5], [-3, 2], [1.5, -1.8], [5.5, 1.6]].forEach(([ox, oz], k) => { const x = cx + ox, z = cz + oz, K = kit26outwest(x, low26outwest(x, z, 1.4), z, k * 0.12);
      K.box(2.5, 0.16, 1.3, 0x9a7a52, 0, 0.08, 0); for (const sx of [-1.05, 0, 1.05]) K.box(0.14, 0.12, 1.3, 0x7a5e3e, sx, 0.02, 0);
      const n = 4 + (k % 3) * 2; for (let i = 0; i < n; i++) K.box(2.3, 0.09, 1.15, glass[i % 3], 0, 0.21 + i * 0.12, 0, 0, 0, 0.05 * Math.sin(i));
      if (k === 1) { K.box(2.6, 0.1, 1.4, 0x3a5a8a, 0, 0.27 + n * 0.12, 0); K.box(2.6, 0.7, 0.06, 0x34527e, 0, n * 0.12 - 0.1, 0.72, 0.08); for (const sx of [-1.2, 1.2]) K.ball(0.1, 0.1, 0.1, 0x8a8a84, sx, 0.3, 0.8); }
      K.box(0.9, 0.04, 0.04, 0xd0c060, 0, 0.21 + n * 0.12 + 0.04, 0.3); });
    { const x = cx + 2, z = cz + D / 2 - 0.9, K = kit26outwest(x, gH21(x, z), z, 0); K.box(3.4, 2.1, 0.08, glass[0], 0, 1.0, 0, -0.32); K.box(3.5, 0.12, 0.14, 0x8a8e94, 0, 0.06, 0.32); }
    // site office (a box with a door and a window) by the gate post
    { const x = cx + W / 2 - 2.2, z = cz - D / 2 + 1.9, g = low26outwest(x, z, 2) - 0.05, K = kit26outwest(x, g, z, 0);
      K.box(3, 2.3, 2.2, 0xd8c8a0, 0, 1.15 + 0.15, 0); K.box(3.2, 0.12, 2.4, 0x8a8478, 0, 2.5, 0); K.box(3.2, 0.3, 2.4, 0x6a6a64, 0, 0.12, 0);
      K.box(0.85, 1.85, 0.06, 0x7a6a50, -0.7, 1.1, 1.12); K.box(0.9, 0.6, 0.06, 0x3a4a58, 0.7, 1.55, 1.12); K.box(0.06, 0.06, 0.1, 0xc8a040, -0.45, 1.05, 1.16); }
    // the signs, on the fence facing the Dome (that's the side you see driving along the wall)
    { const K = kit26outwest(cx - 3.5, gH21(cx - 3.5, cz + D / 2), cz + D / 2 + 0.12, 0);
      K.box(4.1, 1.25, 0.05, 0xf0ece0, 0, 1.25, 0); K.sign(['SPARE DOME PANELS', 'FOR WHEN IT GOES PERMANENT'], 4, 1.1, '#ffe14a', '#222', 0, 1.25, 0.04, 0); M26outwest.signs++; }
    { const K = kit26outwest(cx + W / 2 + 0.12, gH21(cx + W / 2, cz + 1), cz + 1, Math.PI / 2);
      K.box(3.1, 0.95, 0.05, 0xf0ece0, 0, 1.2, 0); K.sign(['DOME: PHASE 2', 'PENDING SINCE DAY 1'], 3, 0.85, '#b8a8e8', '#222', 0, 1.2, 0.04, 0); M26outwest.signs++; }
    // survey stakes with pink flagging out where Phase 2 would go
    for (let i = 0; i < 6; i++) { const x = cx - 22 + (i % 3) * 7, z = cz - 3 + ((i / 3) | 0) * 9; if (!free26outwest(x, z, 0.4)) continue; const K = kit26outwest(x, gH21(x, z) - 0.1, z, i); K.box(0.06, 1.05, 0.06, 0xc8b088, 0, 0.5, 0); K.box(0.2, 0.08, 0.02, 0xff5aa0, 0.1, 0.98, 0); K.box(0.16, 0.06, 0.02, 0xff5aa0, 0.09, 0.9, 0.01, 0, 0, -0.5); }
  }
  // a car nobody is coming back for, on cinder blocks, half drifted over
  p = spot26outwest(-238, -191, 3.4, 'car hulk', 16);
  if (p) { const [x, z] = p, g = low26outwest(x, z, 2.4), K = kit26outwest(x, g, z, 0), rust = 0x8a4a2a, rust2 = 0x6e3a22, inside = 0x2a2420;
    for (const [bx, bz] of [[-1.35, -0.75], [1.35, -0.75], [-1.35, 0.75], [1.35, 0.75]]) K.box(0.42, 0.38, 0.32, 0x8a8a84, bx, 0.12, bz);
    K.box(4.3, 0.75, 1.85, rust, 0, 0.66, 0); K.box(4.36, 0.12, 1.9, rust2, 0, 0.32, 0); K.box(2.2, 0.68, 1.62, rust2, -0.25, 1.36, 0); K.box(2.0, 0.08, 1.5, rust, -0.25, 1.72, 0);
    K.box(2.05, 0.5, 1.66, inside, -0.25, 1.36, 0); K.box(1.3, 0.1, 1.7, rust, 1.45, 1.06, 0, 0, 0, -0.18); K.box(0.06, 0.65, 1.0, rust, -0.4, 0.7, 1.28, 0, 0.9, 0);
    for (const sx of [-2.18, 2.18]) K.box(0.12, 0.22, 1.7, 0x5a5650, sx, 0.42, 0, 0, 0, sx > 0 ? 0.25 : 0);
    for (const [wx, wz] of [[-1.35, -0.93], [1.35, -0.93], [-1.35, 0.93], [1.35, 0.93]]) K.box(0.8, 0.5, 0.06, 0x1a1816, wx, 0.45, wz);
    K.ball(1.9, 0.55, 1.2, 0xc6b682, 0.6, 0.05, 1.1); K.ball(1.3, 0.4, 0.9, 0xbcac78, -1.4, 0.0, -1.2);
    K.sign(['STILL', 'TEMPORARY'], 1.1, 0.42, '#3a2a20', '#ff8a3a', 0.25, 0.68, 0.94, 0); M26outwest.signs++;
    coll26outwest(x, z, 4.5, 2.1); }
  // a bench that faces the Dome, and a coin telescope that has seen better domes
  p = spot26outwest(-168, -186, 2.2, 'dome view', 12);
  if (p) { const [x, z] = p, ang = Math.atan2(DC.x - x, DC.z - z), K = kit26outwest(x, low26outwest(x, z, 1.4), z, ang);
    K.box(1.9, 0.09, 0.5, 0x8a6440, 0, 0.5, 0); K.box(1.9, 0.42, 0.07, 0x8a6440, 0, 0.82, -0.24, -0.12); for (const sx of [-0.8, 0.8]) { K.box(0.08, 0.5, 0.42, 0x3a3a3c, sx, 0.25, 0); }
    K.cyl(0.07, 1.15, 0x3a6aa8, 1.6, 0.58, 0.2); K.box(0.36, 0.3, 0.55, 0x3a6aa8, 1.6, 1.25, 0.2, 0.25); for (const sx of [-0.09, 0.09]) K.cyl(0.07, 0.24, 0x23232a, 1.6 + sx, 1.32, 0.52, Math.PI / 2 + 0.25); K.box(0.12, 0.1, 0.1, 0xc0a040, 1.6, 1.1, -0.06);
    K.box(1.72, 0.48, 0.05, 0xe8e2d0, -1.9, 0.95, -0.3); for (const sx of [-0.7, 0.7]) K.box(0.07, 0.95, 0.07, 0x5a5650, -1.9 + sx, 0.47, -0.33);
    K.sign(['SCENIC DOME VIEW', '25¢ • VIEW NOT GUARANTEED'], 1.65, 0.42, '#2a5a9a', '#fff', -1.9, 0.95, -0.27, 0); M26outwest.signs++;
    coll26outwest(x, z, 2.0, 2.0); }
  // NW: the first thing you meet out here
  p = spot26outwest(-268, -136, 1.6, 'outside sign', 10);
  if (p) { const [x, z] = p, K = kit26outwest(x, low26outwest(x, z, 1.4), z, Math.atan2(x - DC.x, z - DC.z) + Math.PI);
    for (const sx of [-1.25, 1.25]) K.box(0.14, 2.3, 0.14, WOOD26ow[1], sx, 1.05, 0); K.box(2.9, 1.0, 0.06, 0xece6d4, 0, 1.75, -0.04);
    K.sign(['YOU ARE NOW OUTSIDE', 'AIR: UNREGULATED • SUN: LOUD'], 2.8, 0.9, '#ffe14a', '#222', 0, 1.75, 0.0, 0); M26outwest.signs++; circ26outwest(x, z, 0.4); }
  // the far north-east of the strip, where it turns to grass: a picnic area with no shade at all
  p = spot26outwest(14, -152, 2.4, 'picnic', 14);
  if (p) { const [x, z] = p, K = kit26outwest(x, low26outwest(x, z, 1.6), z, 0.3), wd = 0x9a7a52;
    K.box(2.1, 0.08, 0.85, wd, 0, 0.76, 0); for (const sz of [-0.72, 0.72]) K.box(2.1, 0.07, 0.32, wd, 0, 0.44, sz);
    for (const sx of [-0.85, 0.85]) { K.bar([sx, 0.02, -0.75], [sx, 0.74, 0.12], 0.07, 0x6a5238); K.bar([sx, 0.02, 0.75], [sx, 0.74, -0.12], 0.07, 0x6a5238); }
    K.cyl(0.32, 0.9, 0x3a6a48, 2.0, 0.45, 0.9); K.cyl(0.36, 0.08, 0x2e5a3c, 2.0, 0.92, 0.9);
    for (const sx of [-0.8, 0.8]) K.box(0.07, 1.1, 0.07, 0x5a5650, -2.2 + sx, 0.55, -1.1); K.box(1.9, 0.5, 0.05, 0xe8e2d0, -2.2, 1.25, -1.12);
    K.sign(['PICNIC AREA', 'BRING YOUR OWN SHADE'], 1.8, 0.45, '#3a8a2a', '#fff', -2.2, 1.25, -1.08, 0); M26outwest.signs++;
    coll26outwest(x, z, 2.3, 2.1); }
}
// the south strip: the bypass, the south gate, the wall
function south26outwest() {
  // a bus stop on the bypass (north sidewalk, back edge; the walking line stays clear)
  { const x = -90, z = 199.95, y = 0.14, K = kit26outwest(x, y, z, 0), fr = 0x5a5e66, gl = 0x9ab8c8;
    if (!PROPS.some(p => Math.abs(p.x - x) < 3 && Math.abs(p.z - z) < 3)) {
      for (const [sx, sz] of [[-1.7, -0.6], [1.7, -0.6], [-1.7, 0.6], [1.7, 0.6]]) K.box(0.1, 2.45, 0.1, fr, sx, 1.22, sz);
      K.box(3.5, 2.0, 0.06, gl, 0, 1.2, -0.6); K.box(0.06, 2.0, 1.1, gl, -1.7, 1.2, 0); K.box(3.9, 0.12, 1.6, fr, 0, 2.48, 0.05); K.box(3.9, 0.3, 0.06, 0x2a7a3a, 0, 2.3, 0.84);
      K.box(2.4, 0.07, 0.42, 0x8a6440, 0.2, 0.48, -0.32); for (const sx of [-0.8, 1.2]) K.box(0.06, 0.48, 0.36, fr, sx, 0.24, -0.32);
      K.sign(['BUS STOP', 'NEXT BUS: TEMPORARILY'], 2.6, 0.28, '#2a7a3a', '#fff', 0, 2.3, 0.88, 0);
      K.sign(['SCHEDULE:', 'SEE ABOVE'], 0.9, 0.45, '#f4f0e0', '#222', 1.0, 1.35, -0.56, 0, 2);
      K.cyl(0.24, 0.85, 0x50705a, 2.3, 0.42, -0.3); M26outwest.signs += 2;
      coll26outwest(x, z - 0.6, 3.6, 0.3); coll26outwest(x - 1.7, z, 0.3, 1.2); OW26.placed.push([x, z, 2.5]); } else M26outwest.skipped.push('bus stop'); }
  // by the south gate, outside the wall
  let p = spot26outwest(-180, 172, 1.6, 'wall sign', 6);
  if (p) { const [x, z] = p, K = kit26outwest(x, low26outwest(x, z, 1.2), z, 0); for (const sx of [-1.15, 1.15]) K.box(0.13, 2.0, 0.13, 0x5a5e66, sx, 0.95, 0);
    K.box(2.6, 0.9, 0.05, 0xf0ece0, 0, 1.6, -0.04); K.sign(['DOME WALL', 'DO NOT LICK • DO NOT LEAN • DO NOT ASK'], 2.5, 0.8, '#ffe14a', '#222', 0, 1.6, 0.0, 0); M26outwest.signs++; circ26outwest(x, z, 0.4); }
  // a patch-kit pile: sandbags, crates, one very big roll of duct tape
  p = spot26outwest(-214, 173, 2.8, 'patch pile', 12);
  if (p) { const [x, z] = p, ang = Math.atan2(x - DC.x, z - DC.z), K = kit26outwest(x, low26outwest(x, z, 2) - 0.04, z, ang), bag = [0xa89a70, 0x9a8c64, 0xb4a67c];
    for (let i = 0; i < 6; i++) K.box(0.62, 0.26, 0.42, bag[i % 3], -1.6 + i * 0.64, 0.13, -0.8, 0, (i % 2) * 0.1, 0); for (let i = 0; i < 5; i++) K.box(0.62, 0.26, 0.42, bag[(i + 1) % 3], -1.28 + i * 0.64, 0.38, -0.8, 0, 0.06 * (i % 2), 0);
    K.box(1.0, 0.75, 0.75, 0x9a7a4a, 0.4, 0.37, 0.4); K.box(1.0, 0.75, 0.75, 0x8a6c42, 0.55, 1.1, 0.42, 0, 0.2, 0); K.box(0.9, 0.6, 0.7, 0x9a7a4a, -0.75, 0.3, 0.5, 0, -0.15, 0);
    K.sign(['DOME PATCH KIT', 'TAPE: DAY 1'], 0.86, 0.32, '#ffe14a', '#222', 0.4, 0.42, 0.79, 0); M26outwest.signs++;
    K.cyl(0.62, 0.42, 0xb8bcc0, 1.9, 0.21, 0.6); K.cyl(0.36, 0.44, 0x8a7a5a, 1.9, 0.22, 0.6); K.cyl(0.28, 0.46, 0x3a3630, 1.9, 0.22, 0.6);
    coll26outwest(x, z, 4.6, 2.4); }
}
// the gap between the domes: cheapest rent in the valley
function gap26outwest() {
  const p = spot26outwest(9, 78, 2.6, 'rent tent', 14);
  if (!p) return; const [x, z] = p, K = kit26outwest(x, low26outwest(x, z, 1.8) - 0.03, z, -0.4), tent = 0xd8743a, tent2 = 0xb85e2c;
  K.box(2.3, 0.05, 2.2, 0x6a7a4a, 0, 0.03, 0);
  K.box(2.2, 0.06, 1.55, tent, 0, 0.62, 0.47, 0.92); K.box(2.2, 0.06, 1.55, tent2, 0, 0.62, -0.47, -0.92); K.box(0.05, 1.2, 0.05, 0xe8e0c8, 0, 0.6, 0.9, 0, 0, 0); K.box(0.06, 1.1, 0.06, 0x5a4a3a, 1.05, 0.55, 0); K.box(0.06, 1.1, 0.06, 0x5a4a3a, -1.05, 0.55, 0);
  K.bar([1.2, 1.12, 0], [2.0, 0.02, 0.4], 0.02, 0xe8e0c8); K.bar([-1.2, 1.12, 0], [-2.0, 0.02, -0.4], 0.02, 0xe8e0c8);
  // folding chair, cooler, a mat
  K.box(0.5, 0.05, 0.45, 0x2a6a9a, 2.0, 0.4, 1.4); K.box(0.5, 0.45, 0.05, 0x2a6a9a, 2.0, 0.65, 1.18, -0.2); for (const sx of [-0.22, 0.22]) K.bar([2.0 + sx, 0.0, 1.2], [2.0 + sx, 0.4, 1.6], 0.035, 0x8a8a8a);
  K.box(0.6, 0.42, 0.42, 0x3a8ac0, 2.7, 0.21, 0.6); K.box(0.62, 0.06, 0.44, 0xf0f0f0, 2.7, 0.45, 0.6);
  K.box(1.0, 0.03, 0.7, 0x8a3a5a, 1.4, 0.03, -1.4);
  // the listing
  K.box(0.07, 1.25, 0.07, WOOD26ow[0], -2.2, 0.6, 1.2); K.box(0.07, 1.25, 0.07, WOOD26ow[0], -0.6, 0.6, 1.2); K.box(1.9, 0.62, 0.05, 0xf4f0e0, -1.4, 1.1, 1.18);
  K.sign(['FOR RENT: BETWEEN THE DOMES', 'NO DOME • NO RULES • NO ROOF'], 1.8, 0.55, '#f4f0e0', '#a82a20', -1.4, 1.1, 1.22, 0); M26outwest.signs++;
  coll26outwest(x, z, 2.6, 2.6);
}
// anchor blocks where the Dome's rim meets the ground outside
function anchors26outwest() {
  for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2, R = DR + 1.15, x = DC.x + Math.cos(a) * R, z = DC.z + Math.sin(a) * R;
    if (!inArea26outwest(x, z, 0.5) || onRoad(x, z, 6) || Math.abs(z) < 14 && x > -20 || Math.abs(x - SOUTH_GATE.x) < 14 && z > 0) continue;
    if (!inArea26outwest(x + Math.cos(a) * 3, z + Math.sin(a) * 3, 0.5)) continue; // keep out of the Lantern Dome's rim
    if (COLL.some(b => x > b.x0 - 2 && x < b.x1 + 2 && z > b.z0 - 2 && z < b.z1 + 2) || EXCL20.some(([ex, ez]) => Math.hypot(ex - x, ez - z) < 4) || PROPS.some(p => Math.hypot(p.x - x, p.z - z) < 2.5)) continue;
    const K = kit26outwest(x, gH21(x, z) - 0.05, z, Math.PI / 2 - a);
    K.box(1.7, 0.62, 0.75, 0xa8a49a, 0, 0.28, 0.08); K.box(1.9, 0.1, 0.9, 0x96928a, 0, 0.03, 0.08); K.box(0.3, 0.9, 0.08, 0x6a6e76, -0.5, 0.75, -0.3, -0.5); K.box(0.3, 0.9, 0.08, 0x6a6e76, 0.5, 0.75, -0.3, -0.5);
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.05, 0.25]) K.box(0.1, 0.06, 0.1, 0x7a7e86, sx, 0.62, sz + 0.08);
  }
}
// rocks, dead trees and loose tumbleweeds over the open ground (sparse: it should read as empty, not as cluttered)
function scatter26outwest() {
  const zones = [ // x0, x1, z0, z1, rocks, dead trees, weeds
    [-322, 36, -224, -166, 16, 9, 12], [-322, -150, 166, 224, 8, 5, 6], [-150, 36, 166, 198, 5, 2, 5], [-324, -292, -150, 150, 5, 3, 3], [-26, 36, -140, 140, 4, 0, 3],
  ];
  for (const [x0, x1, z0, z1, nr, nt, nw] of zones) {
    for (let i = 0, n = 0; i < nr * 8 && n < nr; i++) { const x = rr26outwest(x0, x1), z = rr26outwest(z0, z1), s = rr26outwest(0.45, 1.25); if (!free26outwest(x, z, s + 0.6)) continue; OW26.placed.push([x, z, s]); rocks26outwest(x, z, s); n++; }
    for (let i = 0, n = 0; i < nt * 8 && n < nt; i++) { const x = rr26outwest(x0, x1), z = rr26outwest(z0, z1), s = rr26outwest(0.8, 1.2); if (x > -24 || !free26outwest(x, z, 2.2)) continue; OW26.placed.push([x, z, 2]); deadTree26outwest(x, z, s); n++; }
    for (let i = 0, n = 0; i < nw * 8 && n < nw; i++) { const x = rr26outwest(x0, x1), z = rr26outwest(z0, z1), s = rr26outwest(0.4, 0.7); if (!free26outwest(x, z, 0.8)) continue; OW26.placed.push([x, z, 0.8]); weed26outwest(x, low26outwest(x, z, s), z, s); n++; }
  }
}

// ---------------------------------------------------------------- build: merged parts + one sign atlas
function flush26outwest() {
  const mat = vcm23(), col = new THREE.Color();
  for (const [, list] of OW26.bins) {
    let n = 0; const parts = [];
    for (const [geo, c, m4] of list) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m4); parts.push([g, c]); n += g.attributes.position.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cc = new Float32Array(n * 3); let off = 0;
    for (const [g, c] of parts) { pos.set(g.attributes.position.array, off * 3); nor.set(g.attributes.normal.array, off * 3); col.set(c); const cnt = g.attributes.position.count; for (let i = 0; i < cnt; i++) { cc[(off + i) * 3] = col.r; cc[(off + i) * 3 + 1] = col.g; cc[(off + i) * 3 + 2] = col.b; } off += cnt; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cc, 3)); geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mat); m.castShadow = false; m.receiveShadow = true; m.userData.noOutline = true; m.userData.noMerge = true; m.userData.det23 = true; m.userData.ow26 = 'detail'; world.add(m);
    M26outwest.tris += n / 3; M26outwest.draws++;
  }
  OW26.bins.clear();
  // signs: one canvas, 2 columns of 512 x 128 cells; a 2-row sign takes two cells in one column; the same text shares a cell
  if (!OW26.signs.length) return;
  const keyOf = s => s.lines.join('|') + s.bg + s.fg + s.rows, uniq = new Map(); for (const s of OW26.signs) if (!uniq.has(keyOf(s))) uniq.set(keyOf(s), s.rows);
  let rows = 0; for (const [, r] of uniq) rows += r; const per = Math.ceil(rows / 2) + 1, CH = per * 128;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = CH; const g = cv.getContext('2d');
  const used = [0, 0], pos = [], uv = [], nor = [], cell = new Map();
  for (const s of OW26.signs) {
    let px, py, W = 512, H = 128 * s.rows; const key = keyOf(s);
    if (cell.has(key)) [px, py] = cell.get(key); else {
    const col = used[0] + s.rows <= per ? 0 : used[1] + s.rows <= per ? 1 : -1; if (col < 0) { M26outwest.skipped.push('sign atlas full'); continue; }
    px = col * 512; py = used[col] * 128; used[col] += s.rows; cell.set(key, [px, py]); M26outwest.signCells = (M26outwest.signCells || 0) + 1;
    g.fillStyle = s.bg; g.fillRect(px, py, W, H); g.strokeStyle = s.fg; g.lineWidth = 10; g.strokeRect(px + 5, py + 5, W - 10, H - 10);
    g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = s.lines, fs = Math.min(72, (H - 20) / L.length * 0.8);
    L.forEach((t, i) => { let f = fs; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; while (g.measureText(t).width > W - 30 && f > 10) { f -= 2; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; } g.fillText(t, px + W / 2, py + H / 2 + (i - (L.length - 1) / 2) * fs * 1.1); }); }
    const u0 = (px + 3) / 1024, u1 = (px + W - 3) / 1024, v1 = 1 - (py + 3) / CH, v0 = 1 - (py + H - 3) / CH, hw = s.w / 2, hh = s.h / 2;
    for (const back of [false, true]) { // two faces back to back, both read the right way round
      const m4 = back ? s.m.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)) : s.m, nv = new THREE.Vector3(0, 0, 1).transformDirection(m4);
      const c = [[-hw, -hh, u0, v0], [hw, -hh, u1, v0], [hw, hh, u1, v1], [-hw, -hh, u0, v0], [hw, hh, u1, v1], [-hw, hh, u0, v1]];
      for (const [lx, ly, uu, vv] of c) { const p = new THREE.Vector3(lx, ly, 0.004).applyMatrix4(m4); pos.push(p.x, p.y, p.z); uv.push(uu, vv); nor.push(nv.x, nv.y, nv.z); }
    }
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, fog: true })); m.userData.noOutline = true; m.userData.noMerge = true; m.userData.ow26 = 'signs'; world.add(m);
  M26outwest.tris += pos.length / 9; M26outwest.draws++; OW26.signs.length = 0;
}
function build26outwest() {
  ICO26ow = new THREE.IcosahedronGeometry(0.5, 0); ICO1_26ow = new THREE.IcosahedronGeometry(0.5, 1);
  const step = (name, f) => { try { f(); } catch (e) { M26outwest.err++; M26outwest.firstErr = M26outwest.firstErr || (name + ': ' + String(e && e.stack || e).slice(0, 300)); } };
  step('rims', fixRims26outwest); step('gates', gates26outwest); step('moves', moves26outwest); step('seam', seam26outwest);
  step('north', north26outwest); step('south', south26outwest); step('gap', gap26outwest); step('anchors', anchors26outwest);
  step('fence', fence26outwest); step('scatter', scatter26outwest); step('flush', flush26outwest);
  M26outwest.tris = Math.round(M26outwest.tris);
}
const _bc26outwest = buildCollectibles; buildCollectibles = function () { const r = _bc26outwest.apply(this, arguments); try { build26outwest(); } catch (e) { M26outwest.err++; M26outwest.firstErr = M26outwest.firstErr || String(e && e.stack || e).slice(0, 300); } return r; };
function dbg26outwest() {
  const A = (x, z) => inArea26outwest(x, z), o = {};
  o.coll = COLL.filter(c => A((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2)).length;
  o.circ = CIRC.filter(c => A(c.x, c.z)).length;
  o.props = PROPS.filter(p => A(p.x, p.z)).map(p => [p.type, +p.x.toFixed(1), +p.z.toFixed(1)]);
  o.eggs = EGGS5.filter(e => A(e.x, e.z)).map(e => [e.name, +e.x.toFixed(1), +e.z.toFixed(1)]);
  o.placed = OW26.placed.map(q => q.map(v => +v.toFixed(1)));
  return o;
}
window.__oj26outwest = { M26outwest, dbg: dbg26outwest, inArea: inArea26outwest, surf: surf26outwest };
