// ===== r30_homes.js (round 26): BUY AND FURNISH HOUSES =====
// Four houses for sale, one on each reserved site. All four reserved rectangles lie across a Dome wall (or, at the lake,
// across the water), so each house stands on the part of its site that is inside the wall and backs onto it:
//  - homedome    3 Rim Road        the fixer-upper under the Dome (Mistake Bay north-west), $650
//  - homebay     12 Dead End Drive the narrow Mistake Bay house (north), $1,900
//  - homelantern 9 Wick Lane       the Pocket Lantern bungalow (south), $3,200
//  - homelake    1 Reclaimed Way   the lake cottage on a filled lot in Wending Lake, $5,500
// Outside: house, yard, driveway (the garage spot), mailbox, a FOR SALE sign that turns into a nameplate, map marks.
// Inside (pass 7 room kit, so the NEW PLACE count goes on working; an unsold house can be walked round as an open house):
// a mattress (sleep until morning, travel between homes), a furniture catalog of 39 pieces in 9 categories, grid placement
// with a ghost (stick / WASD, rotate, ACT to place, B / Escape to cancel), wall art on wall slots, move and sell back,
// a cosiness score with three thresholds, and friends from r29_social who now and then sit in a cosy home.
// Save: S.r30homes = { own: {id:1}, main, park, f: {id: [[key,i,j,rot]]}, w: {id: {slot:key}}, hrs, rest, vis, mail }.
// Hooks wrapped (all from here): buildWorld, buildCollectibles, buildMapImage, interactables, readInput, updateFoot,
// updateHR, drawMinimap, startGame, startMission. Shared: homeOwned30homes(), homeDoor30homes().
const M30homes = { err: 0, firstErr: '', stage: 0, site: {}, tris: {}, slope: {}, buys: 0, sleeps: 0, rested: 0, places: 0, moves: 0, sells: 0, travels: 0, visits: 0, parks: 0, cancels: 0, mapDrawn: 0, roomTris: {}, cleared: 0 };
function err30homes(where, e) { M30homes.err++; if (!M30homes.firstErr) M30homes.firstErr = where + ': ' + String(e && e.stack || e).slice(0, 400); }
function st30homes() {
  const s = S.r30homes = S.r30homes || {};
  if (!s.own || typeof s.own !== 'object') s.own = {}; if (!s.f || typeof s.f !== 'object') s.f = {}; if (!s.w || typeof s.w !== 'object') s.w = {};
  if (!(s.hrs >= 0)) s.hrs = 0; if (typeof s.rest !== 'number') s.rest = -99; if (typeof s.vis !== 'number') s.vis = -99; if (!(s.mail >= 0)) s.mail = 0;
  return s;
}
function esc30homes(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function busy30homes() { return !!MS || !!HR.chase; }

// ---------- the four homes (local frame: +z is the front, the house centre is the origin) ----------
const AGENT30homes = 'DOME & COUNTY ESTATES';
const HOMES30homes = [
  { id: 'homedome', addr: '3 Rim Road', nick: 'THE FIXER-UPPER', area: 'Mistake Bay, under the Dome', side: 'MB', price: 650, cx: -259, cz: -120.5, yaw: 0, w: 8, d: 6.5, h: 3.0,
    drive: [5.8, 9, -2.5, 6], sign: [-2.8, 5.6], mail: [4.9, 6.1], lot: [-4.2, 9, -3.5, 6.5], dome: 'MB',
    blurb: 'Two rooms, one of them optimistic. Backs directly onto the Dome, which is temporary, so a view is pending. The roof works in most weather. Sold as seen. Do not look too hard.',
    room: { W: 14, D: 10, floor: [0x8a7a62, 0x7e6e58], wall: 0xa8b4b0, trim: 0x5a6a70, bg: 0x100e0c } },
  { id: 'homebay', addr: '12 Dead End Drive', nick: 'THE NARROW HOUSE', area: 'Mistake Bay, north', side: 'MB', price: 1900, cx: -184, cz: -155.3, yaw: Math.PI / 2, w: 6.2, d: 9, h: 5.2,
    drive: [-4.9, -1.7, 6, 12.2], sign: [3.0, 7.6], mail: [-1.3, 11.6], lot: [-4.9, 3.3, -12, 12.2], dome: 'MB',
    blurb: 'A proper Mistake Bay house, built sideways to fit the lot. Two floors. Quiet street, on account of the barricade. Neighbors describe it as "there". Vern reviewed it from the curb: two stars.',
    room: { W: 14, D: 12, floor: [0xb08a58, 0xa27e4e], wall: 0xe8d8a8, trim: 0x2a6a6a, bg: 0x14120c } },
  { id: 'homelantern', addr: '9 Wick Lane', nick: 'THE LANTERN BUNGALOW', area: 'Pocket Lantern, south', side: 'PL', price: 3200, cx: 203.5, cz: 188.8, yaw: -Math.PI / 2, w: 7.2, d: 9, h: 2.9,
    drive: [2.2, 5.4, 9, 17], sign: [-3.0, 7.6], mail: [1.5, 16.6], lot: [-4, 5.8, -4.9, 17.5], dome: 'PL',
    blurb: 'A tidy bungalow at the warm end of Pocket Lantern. Original porch. Original porch light, which has never been switched off and should not be. Comes with a tree nobody planted.',
    room: { W: 16, D: 12, floor: [0xb88a5a, 0xa87c50], wall: 0xf0dcc0, trim: 0xc86a3a, bg: 0x181210 } },
  { id: 'homelake', addr: '1 Reclaimed Way', nick: 'THE LAKE COTTAGE', area: 'Wending Lake', side: 'PL', price: 5500, cx: 153, cz: -190.5, yaw: 0, w: 11, d: 7, h: 3.1,
    drive: [8, 11.2, -0.5, 8], sign: [-3.4, 4.4], mail: [6.9, 5.0], lot: [-9.5, 13, -5.7, 8.5], dome: 'PL', lake: true,
    blurb: 'Lakefront in the strictest sense: the lot used to be lake. Linda has been informed. Linda has not replied. Private dock, one rowboat (decorative), sunsets at no extra charge.',
    room: { W: 18, D: 12, floor: [0xc8b490, 0xbca884], wall: 0xe8f0f0, trim: 0x3a6a9a, bg: 0x0c1418 } },
];
const HOME30homes = {}; for (const H of HOMES30homes) { HOME30homes[H.id] = H; H.c = Math.round(Math.cos(H.yaw)); H.s = Math.round(Math.sin(H.yaw)); H.nx = H.s; H.nz = H.c; }
function w2l30homes(H, lx, lz) { return [H.cx + lx * H.c + lz * H.s, H.cz - lx * H.s + lz * H.c]; }
function rect30homes(H, a) { const p = w2l30homes(H, a[0], a[2]), q = w2l30homes(H, a[1], a[3]); return { x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), z0: Math.min(p[1], q[1]), z1: Math.max(p[1], q[1]) }; }
for (const H of HOMES30homes) {
  H.houseR = rect30homes(H, [-H.w / 2, H.w / 2, -H.d / 2, H.d / 2]); H.driveR = rect30homes(H, H.drive); H.lotR = rect30homes(H, H.lot);
  H.door = w2l30homes(H, 0, H.d / 2 + 0.05); H.front = w2l30homes(H, 0, H.d / 2 + 4.5); H.signW = w2l30homes(H, H.sign[0], H.sign[1]); H.mailW = w2l30homes(H, H.mail[0], H.mail[1]);
  H.park = w2l30homes(H, (H.drive[0] + H.drive[1]) / 2, (H.drive[2] + H.drive[3]) / 2); H.alive = false; H.ext = null;
}
function owned30homes(id) { const s = S.r30homes; return !!(s && s.own && s.own[id]); }
function homeOwned30homes() { let n = 0; try { for (const H of HOMES30homes) if (H.alive && owned30homes(H.id)) n++; } catch (e) { } return n; }
function mainHome30homes() { try { const s = S.r30homes; if (!s || !s.own) return null; let H = s.main && HOME30homes[s.main]; if (H && H.alive && s.own[H.id]) return H; for (const K of HOMES30homes) if (K.alive && s.own[K.id]) return K; } catch (e) { } return null; }
function homeDoor30homes() { const H = mainHome30homes(); return H ? { x: H.door[0], z: H.door[1] } : null; }
function wallDist30homes(H, x, z) { // metres inside the Dome wall of this home's town (positive = inside)
  if (H.dome === 'MB') return DR - Math.hypot(x - DC.x, z - DC.z);
  const q = Math.sqrt(((x - LD.x) / LD.rx) ** 2 + ((z - LD.z) / LD.rz) ** 2), d = Math.hypot(x - LD.x, z - LD.z); return q > 1e-6 ? (1 - q) * d / q : 1e9;
}

// ---------- geometry helpers: everything is built already merged (one vertex-coloured toon mesh per house / per room) ----------
const GEO30homes = {};
function geo30homes() {
  if (GEO30homes.prism) return GEO30homes;
  const v = { A: [-0.5, 0, 0.5], B: [0.5, 0, 0.5], C: [0.5, 1, 0], D: [-0.5, 1, 0], E: [0.5, 0, -0.5], F: [-0.5, 0, -0.5] };
  const tr = ['ABC', 'ACD', 'EFD', 'EDC', 'BEC', 'FAD', 'AFE', 'AEB'], pos = [];
  for (const t of tr) for (const ch of t) pos.push(v[ch][0], v[ch][1], v[ch][2]);
  const pr = new THREE.BufferGeometry(); pr.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); pr.computeVertexNormals(); GEO30homes.prism = pr;
  GEO30homes.cone = new THREE.ConeGeometry(0.5, 1, 7);
  const ico = new THREE.IcosahedronGeometry(0.5, 0).toNonIndexed(); ico.computeVertexNormals(); GEO30homes.ico = ico;
  GEO30homes.plane = new THREE.PlaneGeometry(1, 1);
  return GEO30homes;
}
function list30homes() {
  const G = geo30homes(), L = P23();
  L.cone = (r, h, col, x, y, z, rx, ry, rz) => L.add(G.cone, col, [x, y, z], [r * 2, h, r * 2], [rx || 0, ry || 0, rz || 0]);
  L.prism = (len, h, span, col, x, y, z, ry) => L.add(G.prism, col, [x, y, z], [len, h, span], [0, ry || 0, 0]);
  L.ico = (r, col, x, y, z, sy, ry) => L.add(G.ico, col, [x, y, z], [r * 2, r * 2 * (sy || 1), r * 2], [0, ry || 0, 0]);
  L.c = (r, h, col, x, y, z, rx, ry, rz) => L.cyl(r, h, col, x, y, z, rx, ry, rz, true);
  L.nub = (rx, ry, rz, col, x, y, z) => L.add(G.ico, col, [x, y, z], [rx * 2, ry * 2, rz * 2]); // a 20-triangle ball for knobs, fruit and eyes
  return L;
}
function bake30homes(L) { if (!L.length) return null; const t = new THREE.Group(), m = merge23(t, L); t.remove(m); return m.geometry; }
function outline30homes(mesh, small) { const o = new THREE.Mesh(mesh.geometry, small ? OUTLINE_MAT_SM : OUTLINE_MAT); o.userData.isOutline = true; o.castShadow = false; o.receiveShadow = false; o.visible = settings.quality > 0; mesh.add(o); OUTLINES.push(o); return o; }
function unline30homes(mesh) { for (const c of mesh.children.slice()) if (c.userData.isOutline) { const i = OUTLINES.indexOf(c); if (i >= 0) OUTLINES.splice(i, 1); mesh.remove(c); } }
function tris30homes(root) { let n = 0, d = 0; root.traverse(o => { if (!(o.isMesh || o.isSprite) || !o.geometry) return; const g = o.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; d++; }); return [Math.round(n), d]; }

// ---------- step 1 (inside buildWorld, before the terrain and the map image): check the sites, register them ----------
function siteCheck30homes(H) {
  const R = H.houseR, why = [], hit = (b, r) => b.x1 > r.x0 && b.x0 < r.x1 && b.z1 > r.z0 && b.z0 < r.z1;
  for (const c of COLL) if (hit(c, R)) { why.push('coll'); break; }
  for (const c of CIRC) if (c.x > R.x0 - c.r && c.x < R.x1 + c.r && c.z > R.z0 - c.r && c.z < R.z1 + c.r) { why.push('circ'); break; }
  for (const c of CIRC) if (c.x > H.driveR.x0 - c.r && c.x < H.driveR.x1 + c.r && c.z > H.driveR.z0 - c.r && c.z < H.driveR.z1 + c.r) { why.push('circ in drive'); break; }
  for (const c of COLL) if (hit(c, H.driveR)) { why.push('coll in drive'); break; }
  if (typeof T20 !== 'undefined' && T20.lots) for (const l of T20.lots) if (hit(l, R) || hit(l, H.driveR)) { why.push('lot'); break; }
  for (const [x, z] of [[R.x0, R.z0], [R.x1, R.z0], [R.x0, R.z1], [R.x1, R.z1], [H.cx, H.cz], H.door, H.front, H.park]) { if (onRoad(x, z, 1)) { why.push('road'); break; } }
  let wd = 1e9; for (const [x, z] of [[R.x0, R.z0], [R.x1, R.z0], [R.x0, R.z1], [R.x1, R.z1], H.signW, H.mailW, H.park, H.front]) wd = Math.min(wd, wallDist30homes(H, x, z));
  if (wd < 2.2) why.push('rim ' + wd.toFixed(1));
  if (!H.lake && inLake(H.cx, H.cz)) why.push('lake');
  if (Math.abs(H.front[0]) > 322 || Math.abs(H.front[1]) > 222) why.push('edge');
  M30homes.site[H.id] = { ok: !why.length, why: why.join(','), wall: +wd.toFixed(2) };
  return !why.length;
}
function register30homes() {
  for (const H of HOMES30homes) {
    H.alive = siteCheck30homes(H); if (!H.alive) continue;
    landmark(H.id, 'FOR SALE: ' + H.addr.toUpperCase(), H.side, H.cx, H.cz, H.door, '#9be8a0');
    const R = H.houseR; COLL.push({ x0: R.x0, x1: R.x1, z0: R.z0, z1: R.z1, r30: 'homes' });
    CIRC.push({ x: H.signW[0], z: H.signW[1], r: 0.22, r30: 'homes' }); CIRC.push({ x: H.mailW[0], z: H.mailW[1], r: 0.25, r30: 'homes' });
    if (typeof T20 !== 'undefined' && T20.lots) T20.lots.push({ x0: H.lotR.x0, x1: H.lotR.x1, z0: H.lotR.z0, z1: H.lotR.z1, park: true, r30: 'homes' });
    // named coordinates keep the ground flat here and keep later scatter (shore rocks, reeds, weeds) off the lot
    if (typeof EXCL20 !== 'undefined' && (H.dome === 'PL')) { const L = H.lotR, st = H.lake ? 2.5 : 4; for (let x = L.x0; x <= L.x1 + 0.01; x += st) for (let z = L.z0; z <= L.z1 + 0.01; z += st) EXCL20.push([+x.toFixed(2), +z.toFixed(2)]); }
  }
  // extra solids
  const B = HOME30homes.homebay; if (B.alive) { const f = rect30homes(B, [-3.1, 1.7, -11.6, -11.4]); COLL.push({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, r30: 'homes' }); const h = rect30homes(B, [-4.1, -3.4, -4.3, 4.3]); COLL.push({ x0: h.x0, x1: h.x1, z0: h.z0, z1: h.z1, r30: 'homes' }); }
  const C = HOME30homes.homelantern; if (C.alive) { const p = w2l30homes(C, 6.4, 7.3); CIRC.push({ x: p[0], z: p[1], r: 0.7, r30: 'homes' }); }
  const D = HOME30homes.homelake; if (D.alive) { const p = w2l30homes(D, -14.5, 5.9); CIRC.push({ x: p[0], z: p[1], r: 1.0, r30: 'homes' }); }
  M30homes.stage = 1;
}

// ---------- step 2 (inside buildCollectibles, after the terrain): the four exteriors ----------
function win30homes(g, w, h, x, y, z, ry) { (g.userData.wins30homes || (g.userData.wins30homes = P23())).box(w, h, 0.1, 0x334455, x, y, z, 0, ry || 0, 0); } // all the panes of a house become one mesh in the town's window material (lit at night)
function common30homes(H, g, L, F) {
  // sign post with a hanging frame (the two faces are separate planes that swap when the house is bought)
  const sx = H.sign[0], sz = H.sign[1];
  L.box(0.14, 2.3, 0.14, 0xf4f0e4, sx - 0.95, 1.15, sz); L.box(2.1, 0.12, 0.12, 0xf4f0e4, sx, 2.2, sz); L.box(1.8, 1.2, 0.06, 0x3a3038, sx + 0.1, 1.5, sz);
  F.box(0.03, 0.2, 0.03, 0x2a2a2e, sx - 0.5, 2.1, sz); F.box(0.03, 0.2, 0.03, 0x2a2a2e, sx + 0.7, 2.1, sz);
  const fs = signMesh(['FOR SALE', '$' + H.price, AGENT30homes], 1.7, 1.1, { bg: '#fff8e0', fg: '#c03030' }); fs.position.set(sx + 0.1, 1.5, sz + 0.04); g.add(fs);
  const np = signMesh([H.addr.toUpperCase(), 'SOLD. TO YOU.'], 1.7, 1.1, { bg: '#3a2a1a', fg: '#ffd866' }); np.position.set(sx + 0.1, 1.5, sz + 0.04); np.visible = false; g.add(np);
  for (const o of [fs, np, fs.children[0], np.children[0]]) { o.userData.noMerge = true; o.userData.noOutline = true; o._nm28 = true; }
  // signMesh puts the readable back on a child turned half round; push it behind the board
  fs.children[0].position.z = -0.08; np.children[0].position.z = -0.08;
  H.forSale = fs; H.plate = np;
  // mailbox
  const mx = H.mail[0], mz = H.mail[1], mc = H.mailCol || 0x8a8e96;
  L.box(0.12, 1.1, 0.12, 0x6a4a2a, mx, 0.55, mz); L.box(0.42, 0.34, 0.7, mc, mx, 1.25, mz); F.c(0.21, 0.7, mc, mx, 1.42, mz, Math.PI / 2, 0, 0);
  F.box(0.04, 0.3, 0.04, 0xc03030, mx + 0.24, 1.5, mz + 0.15); F.box(0.04, 0.12, 0.18, 0xc03030, mx + 0.24, 1.62, mz + 0.22);
}
const EXT30homes = {
  homedome(H, g, L, F) { // faded, patched, crooked
    const w = H.w, d = H.d, h = H.h, f = d / 2;
    L.box(w + 0.3, 0.4, d + 0.3, 0x6a665e, 0, 0.2, 0); L.box(w, h, d, 0x8fa0a6, 0, h / 2, 0);
    L.prism(w + 0.8, 1.9, d + 1.0, 0x6a4a3a, 0, h, 0); F.box(2.6, 0.06, 2.0, 0x3a7ac8, 1.6, h + 1.0, 1.9, 0.469, 0, 0); F.box(0.5, 0.2, 0.3, 0x8a5a48, 0.5, h + 1.32, 1.3); F.box(0.5, 0.2, 0.3, 0x8a5a48, 2.7, h + 0.72, 2.6);
    L.box(0.7, 1.9, 0.7, 0x8a5a48, -2.4, h + 1.5, -1.0, 0, 0, 0.1); F.box(0.86, 0.14, 0.86, 0x5a3a30, -2.5, h + 2.45, -1.0, 0, 0, 0.1);
    L.box(1.9, 3.0, 0.14, 0x5a4a3a, 0, 1.5, f + 0.02); L.box(1.5, 2.7, 0.12, 0x7a3a2a, 0, 1.36, f + 0.08, 0, 0, 0.03); F.ball(0.07, 0.07, 0.07, 0xc8a040, 0.5, 1.3, f + 0.17, true); L.box(2.2, 0.18, 0.9, 0x8a8680, 0, 0.09, f + 0.5, 0, 0.05, 0);
    F.box(1.6, 1.1, 0.06, 0x9a8460, -2.6, 1.7, f + 0.03, 0, 0, -0.04); F.box(0.08, 0.08, 0.02, 0x4a4038, -3.3, 2.15, f + 0.07); F.box(0.08, 0.08, 0.02, 0x4a4038, -1.9, 1.25, f + 0.07);
    L.box(1.7, 1.5, 0.1, 0xd8d0c0, 2.6, 1.75, f + 0.01); win30homes(g, 1.4, 1.2, 2.6, 1.75, f + 0.04); F.box(1.9, 0.2, 0.06, 0x9a7a52, 2.6, 1.95, f + 0.14, 0, 0, 0.22); F.box(1.9, 0.2, 0.06, 0x8a6a48, 2.6, 1.5, f + 0.14, 0, 0, -0.15);
    L.box(0.1, 1.4, 1.6, 0xd8d0c0, w / 2 + 0.01, 1.75, 0.6); win30homes(g, 1.3, 1.1, w / 2 + 0.04, 1.75, 0.6, Math.PI / 2);
    F.box(3.2, 0.12, 0.14, 0x8a8e96, -2.1, h - 0.16, f + 0.5, 0, 0, -0.1); F.box(0.1, 1.6, 0.1, 0x8a8e96, -3.7, h - 0.9, f + 0.5);
    // the yard: a bathtub planter, a tyre, weeds, what is left of a picket fence
    L.box(1.7, 0.55, 0.8, 0xe8e8e4, 2.7, 0.33, 5.2, 0, 0.3, 0); F.box(1.45, 0.1, 0.56, 0x5a4030, 2.7, 0.58, 5.2, 0, 0.3, 0); for (const [x, z, s] of [[2.3, 5.3, 0.5], [2.8, 5.1, 0.7], [3.2, 4.95, 0.45]]) F.cone(0.16, s, 0x5a9a48, x, 0.6 + s / 2, z);
    L.c(0.45, 0.26, 0x1c1c20, -1.9, 0.13, 4.6); F.c(0.22, 0.27, 0x5a8a48, -1.9, 0.135, 4.6);
    for (const [x, z, s] of [[-3.4, 4.4, 0.5], [-0.9, 5.9, 0.4], [1.4, 4.1, 0.6], [4.2, 5.7, 0.5], [-3.9, 5.9, 0.35], [3.9, 3.7, 0.4]]) F.cone(0.14, s, 0x6a9a4a, x, s / 2, z, 0, 0, (x * 7 % 1) * 0.3);
    for (let i = 0; i < 15; i++) { const x = -4 + i * 0.6; if (Math.abs(x) < 1.5 || i === 3 || i === 11 || x > 5.4) continue; const lean = i % 4 === 1 ? 0.32 : i % 5 === 0 ? -0.2 : 0; F.box(0.14, lean ? 0.8 : 0.95, 0.06, 0xe4e0d4, x, 0.45, 6.4, 0, 0, lean); }
    F.box(2.2, 0.07, 0.06, 0xd8d4c8, -2.9, 0.62, 6.4); F.box(1.7, 0.07, 0.06, 0xd8d4c8, 2.9, 0.6, 6.4, 0, 0, 0.05);
    // cracked driveway with an oil stain, a path of sorts
    F.box(3.2, 0.06, 8.5, 0x55565c, 7.4, 0.03, 1.75); F.box(0.9, 0.065, 0.7, 0x2e2e34, 7.2, 0.035, 1.2); F.box(0.06, 0.066, 2.4, 0x3a3a40, 6.8, 0.035, 3.6, 0, 0.5, 0); F.box(0.06, 0.066, 1.6, 0x3a3a40, 8.1, 0.035, -1.2, 0, -0.4, 0);
    for (let i = 0; i < 3; i++) F.box(0.8, 0.05, 0.55, 0x9a968c, (i % 2) * 0.25 - 0.1, 0.03, 4.2 + i * 0.75, 0, i * 0.2 - 0.2, 0);
  },
  homebay(H, g, L, F) { // tall, narrow, gable to the street
    const w = H.w, d = H.d, h = H.h, f = d / 2;
    L.box(w + 0.3, 0.45, d + 0.3, 0x7a766c, 0, 0.22, 0); L.box(w, h, d, 0xd8b04a, 0, h / 2, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.box(0.22, h, 0.22, 0xf4f0e4, sx * w / 2, h / 2, sz * f);
    L.prism(d + 0.8, 2.6, w + 0.9, 0x2a5a5e, 0, h, 0, Math.PI / 2); F.box(w + 0.3, 0.18, 0.12, 0xf4f0e4, 0, 2.75, f + 0.06);
    F.c(0.46, 0.1, 0xf4f0e4, 0, h + 0.9, f + 0.42, Math.PI / 2, 0, 0); F.c(0.34, 0.12, 0x223040, 0, h + 0.9, f + 0.43, Math.PI / 2, 0, 0);
    L.box(1.9, 3.0, 0.14, 0xf4f0e4, 0, 1.5, f + 0.02); L.box(1.5, 2.7, 0.12, 0x2a6a6a, 0, 1.36, f + 0.08); F.ball(0.07, 0.07, 0.07, 0xd8b040, 0.5, 1.3, f + 0.17, true); F.box(0.8, 0.5, 0.04, 0x9fd8e8, 0, 2.1, f + 0.15);
    L.box(2.3, 0.14, 1.2, 0x2a5a5e, 0, 3.05, f + 0.6, 0.22, 0, 0); L.box(2.3, 0.2, 1.0, 0x8a8680, 0, 0.1, f + 0.5);
    for (const x of [-2.15, 2.15]) { L.box(1.5, 1.6, 0.1, 0xf4f0e4, x, 1.7, f + 0.01); win30homes(g, 1.2, 1.3, x, 1.7, f + 0.04); L.box(1.6, 0.26, 0.36, 0x7a4a2a, x, 0.82, f + 0.2); for (let i = 0; i < 4; i++) F.ball(0.13, 0.13, 0.13, i % 2 ? 0xe85a6a : 0xf0c840, x - 0.55 + i * 0.36, 1.02, f + 0.2, true); }
    for (const x of [-1.5, 1.5]) { L.box(1.4, 1.5, 0.1, 0xf4f0e4, x, 4.0, f + 0.01); win30homes(g, 1.1, 1.2, x, 4.0, f + 0.04); }
    for (const z of [-2.2, 2.0]) { L.box(0.1, 1.5, 1.5, 0xf4f0e4, -w / 2 - 0.01, 1.8, z); win30homes(g, 1.2, 1.2, -w / 2 - 0.04, 1.8, z, Math.PI / 2); }
    L.box(0.8, 2.4, 0.8, 0x9a5a48, 1.6, h + 1.6, -2.6); F.box(0.96, 0.16, 0.96, 0x5a3a30, 1.6, h + 2.85, -2.6);
    // hedge down the town side, drive, front path
    L.box(0.7, 1.0, 8.6, 0x3a7a3a, -3.75, 0.5, 0); for (let i = 0; i < 6; i++) F.ico(0.46, i % 2 ? 0x4a8a44 : 0x3a7a3a, -3.75, 1.05, -3.7 + i * 1.5, 0.7, i);
    F.box(3.2, 0.06, 6.2, 0x4a4c52, -3.3, 0.03, 9.1); F.box(1.6, 0.05, 1.6, 0xb8b0a0, 0, 0.025, 5.3); F.box(1.4, 0.05, 3.2, 0xb8b0a0, -1.0, 0.025, 7.2, 0, 0.5, 0);
    // back yard: board fence, washing line, a gnome, a vegetable patch
    L.box(4.8, 1.5, 0.12, 0x8a6a48, -0.7, 0.75, -11.5); for (let i = 0; i < 8; i++) F.box(0.04, 1.5, 0.14, 0x6a4e34, -3.0 + i * 0.66, 0.75, -11.5);
    L.c(0.06, 2.2, 0x8a8e96, -2.5, 1.1, -5.6); L.c(0.06, 2.2, 0x8a8e96, -2.5, 1.1, -10.4); F.box(0.03, 0.03, 4.8, 0xe8e8e8, -2.5, 2.1, -8);
    [[0xe85a4a, -6.6], [0x4a8ad8, -7.7], [0xf4f0e4, -8.8], [0xf0c840, -9.7]].forEach(([c, z], i) => F.box(0.05, 0.75 - (i % 2) * 0.2, 0.7, c, -2.5, 1.7 + (i % 2) * 0.1, z));
    L.c(0.2, 0.4, 0x4a7ad0, 1.0, 0.2, -6.3); F.ball(0.17, 0.17, 0.17, 0xf0c8a0, 1.0, 0.52, -6.3, true); F.cone(0.19, 0.42, 0xd83030, 1.0, 0.85, -6.3); F.ball(0.14, 0.12, 0.1, 0xf4f4f0, 1.0, 0.42, -6.16, true);
    F.box(2.4, 0.14, 1.7, 0x5a4030, 0.3, 0.07, -9.3); for (let i = 0; i < 6; i++) F.ico(0.2, i % 3 ? 0x4a9a44 : 0x7ab04a, -0.5 + (i % 3) * 0.8, 0.26, -9.7 + (i / 3 | 0) * 0.8, 0.8, i);
  },
  homelantern(H, g, L, F) { // low, warm, a deep porch and the light that is never off
    const w = H.w, d = H.d, h = H.h, f = d / 2;
    L.box(w + 0.3, 0.4, d + 0.3, 0xc86a3a, 0, 0.2, 0); L.box(w, h, d, 0xf0dcc0, 0, h / 2, 0); F.box(w + 0.06, 0.7, d + 0.06, 0xd8a078, 0, 0.75, 0);
    L.prism(d + 1.0, 1.6, w + 1.4, 0xb8563a, 0, h, 0, Math.PI / 2); F.c(0.3, 0.1, 0x5a3a30, 0, h + 0.6, f + 0.52, Math.PI / 2, 0, 0);
    L.box(w + 0.8, 0.2, 2.3, 0xb8563a, 0, 2.62, f + 1.1, 0.1, 0, 0); for (const x of [-3.5, -1.25, 1.25, 3.5]) { L.box(0.18, 2.5, 0.18, 0xf4f0e4, x, 1.25, f + 2.0); F.box(0.3, 0.14, 0.3, 0xf4f0e4, x, 0.07, f + 2.0); }
    F.box(w + 0.4, 0.05, 2.3, 0xc8b8a0, 0, 0.025, f + 1.15); for (const x of [-2.38, 2.38]) { F.box(2.2, 0.1, 0.08, 0xf4f0e4, x, 0.85, f + 2.0); F.box(2.2, 0.08, 0.06, 0xf4f0e4, x, 0.45, f + 2.0); } // the rail leaves the middle bay open for the door
    L.box(1.9, 2.9, 0.14, 0xf4f0e4, 0, 1.45, f + 0.02); L.box(1.5, 2.6, 0.12, 0xc84a2a, 0, 1.32, f + 0.08); F.c(0.3, 0.05, 0x9fd8e8, 0, 2.0, f + 0.15, Math.PI / 2, 0, 0); F.ball(0.07, 0.07, 0.07, 0xd8b040, 0.5, 1.25, f + 0.17, true);
    for (const x of [-2.45, 2.45]) { L.box(1.6, 1.4, 0.1, 0xf4f0e4, x, 1.75, f + 0.01); win30homes(g, 1.3, 1.1, x, 1.75, f + 0.04); for (const sx of [-1, 1]) F.box(0.3, 1.3, 0.06, 0x4a8a6a, x + sx * 0.97, 1.75, f + 0.06); }
    for (const z of [-2.3, 1.8]) { L.box(0.1, 1.3, 1.5, 0xf4f0e4, w / 2 + 0.01, 1.75, z); win30homes(g, 1.2, 1.0, w / 2 + 0.04, 1.75, z, Math.PI / 2); }
    // the porch light: the town's lamp material, so it comes on at night with every other lamp
    F.box(0.03, 0.5, 0.03, 0x2a2a2e, 1.3, 2.3, f + 1.5); F.cone(0.2, 0.14, 0x2a2a2e, 1.3, 2.1, f + 1.5); F.box(0.34, 0.04, 0.34, 0x2a2a2e, 1.3, 1.62, f + 1.5);
    const lamp = new THREE.Mesh(geoBox, LAMP_MAT); lamp.scale.set(0.28, 0.38, 0.28); lamp.position.set(1.3, 1.84, f + 1.5); lamp.userData.noOutline = true; g.add(lamp);
    // flower bed, stepping stones to the drive, paved drive, a bench under the tree nobody planted
    L.box(2.6, 0.3, 0.8, 0x8a8680, -2.5, 0.15, f + 3.0); for (let i = 0; i < 6; i++) { F.cone(0.1, 0.3, 0x4a9a44, -3.5 + i * 0.4, 0.44, f + 3.0); F.ball(0.12, 0.12, 0.12, [0xe86a9a, 0xf0c840, 0xf4f4f0][i % 3], -3.5 + i * 0.4, 0.64, f + 3.0, true); }
    for (let i = 0; i < 4; i++) F.c(0.42, 0.05, 0xa8a094, i % 2 ? 0.25 : -0.1, 0.03, f + 3.9 + i * 1.15);
    F.box(3.2, 0.06, 8, 0x8a8478, 3.8, 0.03, 13); for (let i = 0; i < 5; i++) F.box(3.2, 0.065, 0.05, 0x6e6a60, 3.8, 0.032, 9.8 + i * 1.6);
    L.box(1.7, 0.12, 0.5, 0x8a5a30, 6.4, 0.52, 7.3); L.box(1.7, 0.5, 0.1, 0x8a5a30, 6.4, 0.85, 7.05); for (const sx of [-0.7, 0.7]) F.box(0.1, 0.5, 0.45, 0x5a3a20, 6.4 + sx, 0.25, 7.3);
  },
  homelake(H, g, L, F) { // white, blue shutters, on a lot that used to be lake
    const w = H.w, d = H.d, h = H.h, f = d / 2;
    F.box(22.5, 0.5, 14.2, 0x7aa85a, 1.75, -0.15, 1.4); // the fill: its top stands 4 cm over the water
    for (const [bw, bd, x, z] of [[17.4, 0.24, -0.85, 8.55], [1.7, 0.24, 12.2, 8.55], [0.24, 14.3, -9.55, 1.4], [0.24, 14.3, 13.05, 1.4]]) L.box(bw, 0.3, bd, 0x6a4a2a, x, 0.0, z); // the front edging stops for the drive
    for (let i = 0; i < 9; i++) { const x = -9 + i * 2.7; if (x > 7.6 && x < 11.6) continue; if (Math.abs(x) < 1.6) continue; L.c(0.16, 0.6, 0x5a3e24, x, 0.05, 8.55); }
    L.box(w + 0.3, 0.5, d + 0.3, 0x3a6a9a, 0, 0.25, 0); L.box(w, h, d, 0xf0ece0, 0, h / 2, 0);
    L.prism(w + 1.0, 2.2, d + 1.2, 0x4a6a8a, 0, h, 0); L.box(1.8, 1.2, 1.4, 0xf0ece0, -2.6, h + 0.95, 2.0); L.prism(2.2, 0.8, 1.8, 0x4a6a8a, -2.6, h + 1.55, 2.0, Math.PI / 2); win30homes(g, 1.0, 0.7, -2.6, h + 1.0, 2.72);
    L.box(0.9, 2.6, 0.9, 0x9a9890, 3.6, h + 1.3, -1.2); F.box(1.06, 0.16, 1.06, 0x6a6a64, 3.6, h + 2.65, -1.2);
    L.box(1.9, 3.0, 0.14, 0xf4f0e4, 0, 1.5, f + 0.02); L.box(1.5, 2.7, 0.12, 0x3a6a9a, 0, 1.36, f + 0.08); F.ball(0.07, 0.07, 0.07, 0xd8b040, 0.5, 1.3, f + 0.17, true); F.box(0.7, 0.7, 0.04, 0x9fd8e8, 0, 2.0, f + 0.15);
    L.box(2.6, 0.24, 1.1, 0x8a6a48, 0, 0.2, f + 0.55);
    for (const x of [-3.4, 3.4]) { L.box(1.7, 1.5, 0.1, 0xf4f0e4, x, 1.8, f + 0.01); win30homes(g, 1.4, 1.2, x, 1.8, f + 0.04); for (const sx of [-1, 1]) F.box(0.34, 1.4, 0.06, 0x3a6a9a, x + sx * 1.05, 1.8, f + 0.06); }
    for (const z of [-1.6, 1.6]) { L.box(0.1, 1.4, 1.6, 0xf4f0e4, -w / 2 - 0.01, 1.8, z); win30homes(g, 1.3, 1.1, -w / 2 - 0.04, 1.8, z, Math.PI / 2); }
    F.c(0.42, 0.1, 0xd83030, 1.75, 1.9, f + 0.08, Math.PI / 2, 0, 0); F.c(0.24, 0.12, 0xf4f0e4, 1.75, 1.9, f + 0.09, Math.PI / 2, 0, 0);
    // gravel drive, path
    F.box(3.2, 0.1, 8.5, 0xb8b0a0, 9.6, 0.08, 3.75); for (let i = 0; i < 4; i++) F.c(0.4, 0.05, 0xc8c0b0, i % 2 ? 0.2 : -0.15, 0.125, f + 2.6 + i * 1.0);
    // the lake side: two deck chairs, a table, a rod left leaning; the dock and the rowboat
    for (const [x, ry] of [[-7.6, 0.4], [-7.4, -0.3]]) { const z = ry > 0 ? -1.4 : 1.2; L.box(0.8, 0.12, 0.9, 0xf4f0e4, x, 0.5, z, 0, ry, 0); L.box(0.8, 1.0, 0.1, 0xf4f0e4, x + Math.sin(ry) * -0.0, 0.95, z, -0.35, ry, 0); F.box(0.7, 0.36, 0.7, 0x8a6a48, x, 0.28, z, 0, ry, 0); }
    L.c(0.35, 0.06, 0x8a6a48, -8.3, 0.62, -0.1); F.c(0.06, 0.5, 0x6a4a2a, -8.3, 0.35, -0.1); F.c(0.03, 2.6, 0x6a4a2a, -5.75, 1.3, -2.9, 0, 0, 0.12);
    L.box(5.6, 0.18, 1.6, 0x8a6a48, -12.3, 0.12, 3.5); for (let i = 0; i < 7; i++) F.box(0.04, 0.19, 1.6, 0x6a4e34, -14.7 + i * 0.8, 0.125, 3.5); for (const [x, z] of [[-15.0, 2.75], [-15.0, 4.25], [-11.6, 2.75], [-11.6, 4.25]]) L.c(0.13, 1.2, 0x5a3e24, x, 0.5, z);
    L.ball(1.5, 0.34, 0.62, 0xc84838, -14.5, 0.22, 5.9); F.box(2.2, 0.1, 0.76, 0x7a2a20, -14.5, 0.42, 5.9); F.box(0.18, 0.08, 0.9, 0xe8d8a0, -14.9, 0.5, 5.9); F.box(0.18, 0.08, 0.9, 0xe8d8a0, -14.0, 0.5, 5.9); F.c(0.03, 1.9, 0xe8d8a0, -14.4, 0.6, 5.5, 0, 0, 1.35);
    const ds = signMesh(['PRIVATE DOCK', "(THE LAKE IS LINDA'S)"], 1.5, 0.6, { bg: '#fff8e0', fg: '#3a6a9a' }); ds.position.set(-10.2, 1.25, 4.5); ds.rotation.y = 0.3; ds.userData.noOutline = true; g.add(ds); F.c(0.05, 1.3, 0x5a3e24, -10.2, 0.6, 4.5);
    // hedge balls along the front
    for (let i = 0; i < 5; i++) { const x = [-8.6, -6.6, -4.9, 4.6, 6.2][i]; L.ico(0.55, i % 2 ? 0x4a8a44 : 0x3a7a3a, x, 0.5, 7.6, 0.85, i); }
  },
};
function exterior30homes() {
  for (const H of HOMES30homes) {
    if (!H.alive) continue;
    const g = new THREE.Group(); g.position.set(H.cx, 0, H.cz); g.rotation.y = H.yaw; g.userData.r30 = 'homes'; world.add(g); H.ext = g;
    const L = list30homes(), F = list30homes();
    EXT30homes[H.id](H, g, L, F); common30homes(H, g, L, F);
    const body = merge23(g, L); body.userData.noOutline = false; body.castShadow = true; body.receiveShadow = true; body.userData.noMerge = true; body._nm28 = true; outline30homes(body, false);
    const flat = merge23(g, F); flat.userData.noMerge = true; flat._nm28 = true; flat.receiveShadow = true;
    if (g.userData.wins30homes) { const wm = merge23(g, g.userData.wins30homes, WIN_MAT); wm.userData.noMerge = true; wm._nm28 = true; g.userData.wins30homes = null; }
    // the label over the roof has two faces as well
    const lm = LANDMARKS[H.id]; if (lm && lm.label) { const o = labelSprite('HOME: ' + H.addr.toUpperCase(), '#ffd866', 16); o.position.copy(lm.label.position); o.visible = false; world.add(o); H.labSale = lm.label; H.labOwn = o; }
    // the ground the house stands on must be flat
    let mx = 0; const R = H.lotR; for (let x = R.x0; x <= R.x1; x += 2) for (let z = R.z0; z <= R.z1; z += 2) { const y = Math.abs(gH21(x, z)); if (y > mx) mx = y; } M30homes.slope[H.id] = +mx.toFixed(3);
    const t = tris30homes(g); M30homes.tris[H.id] = t;
  }
  M30homes.stage = 2; refresh30homes();
}
// outside faces of each house follow the save: sign or nameplate, label, map name
function refresh30homes() {
  for (const H of HOMES30homes) {
    if (!H.alive) continue; const own = owned30homes(H.id), lm = LANDMARKS[H.id];
    if (H.forSale) { H.forSale.visible = !own; H.plate.visible = own; }
    if (lm) { lm.name = (own ? 'HOME: ' : 'FOR SALE: ') + H.addr.toUpperCase(); lm.color = own ? '#ffd866' : '#9be8a0'; if (H.labOwn) { const on = own ? H.labOwn : H.labSale, off = own ? H.labSale : H.labOwn; lm.label = on; off.visible = false; } }
    if (ROOMS7[H.id]) ROOMS7[H.id].name = own ? H.addr + ' (home)' : 'Open House: ' + H.addr;
  }
  try { mapDraw30homes(); } catch (e) { err30homes('map', e); }
}
function mapDraw30homes() {
  if (typeof MAPIMG === 'undefined' || !MAPIMG) return; const g = MAPIMG.getContext('2d');
  for (const H of HOMES30homes) {
    if (!H.alive) continue; const own = owned30homes(H.id), x = H.cx - MAP_X0, z = H.cz - MAP_Z0;
    g.fillStyle = own ? '#3a2a1a' : '#1e4a2a'; g.beginPath(); g.arc(x, z, 8, 0, 7); g.fill();
    g.fillStyle = own ? '#ffd866' : '#f4f4f0'; g.fillRect(x - 4.5, z - 1.5, 9, 6.5); g.beginPath(); g.moveTo(x - 6.5, z - 1); g.lineTo(x, z - 7); g.lineTo(x + 6.5, z - 1); g.closePath(); g.fill();
    g.fillStyle = own ? '#3a2a1a' : '#2a9a4a'; g.fillRect(x - 1.2, z + 1.2, 2.4, 3.8);
  }
  M30homes.mapDrawn++;
}

// ---------- the catalog: 39 pieces, each a small toon model made of the game's primitives (piece frame: +z is its front) ----------
const CATS30homes = [['seat', 'SEATING'], ['table', 'TABLES'], ['bed', 'BEDS'], ['store', 'STORAGE'], ['light', 'LIGHTING'], ['rug', 'RUGS'], ['wall', 'WALL ART'], ['plant', 'PLANTS'], ['trophy', 'SILLY TROPHIES']];
const HP30homes = Math.PI / 2;
const PIECES30homes = [
  // seating
  { k: 'crate', n: 'Milk Crate (Seat)', c: 'seat', p: 10, f: [1, 1], sit: 0.8, d: 'Seats one. Briefly.', b: L => { L.box(0.8, 0.7, 0.8, 0x3a7ac8, 0, 0.35, 0); L.box(0.84, 0.08, 0.84, 0x2a5a98, 0, 0.2, 0); L.box(0.84, 0.08, 0.84, 0x2a5a98, 0, 0.5, 0); L.box(0.6, 0.1, 0.6, 0xe8d8a0, 0, 0.75, 0); } },
  { k: 'lawnchair', n: 'Lawn Chair, Indoors', c: 'seat', p: 25, f: [1, 1], sit: 0.55, d: 'It was outside. Now it is furniture. That is how furniture happens.', b: L => { for (const x of [-0.38, 0.38]) { L.box(0.05, 0.5, 0.05, 0xc8c8cc, x, 0.25, 0.32); L.box(0.05, 1.3, 0.05, 0xc8c8cc, x, 0.65, -0.26, -0.2, 0, 0); L.box(0.06, 0.05, 0.7, 0xc8c8cc, x, 0.72, 0); } L.box(0.8, 0.07, 0.72, 0x40a050, 0, 0.5, 0.02); L.box(0.8, 0.8, 0.07, 0x40a050, 0, 0.95, -0.3, -0.2, 0, 0); L.box(0.82, 0.075, 0.14, 0xf4f4f0, 0, 0.5, 0.12); L.box(0.82, 0.14, 0.075, 0xf4f4f0, 0, 1.0, -0.31, -0.2, 0, 0); } },
  { k: 'armchair', n: 'Armchair, Reasonable', c: 'seat', p: 70, f: [1, 1], sit: 0.62, d: 'Reasonable. That is the whole review.', b: L => { L.box(0.9, 0.42, 0.85, 0x8a4a5a, 0, 0.3, 0); L.box(0.9, 0.85, 0.22, 0x7a3e4e, 0, 0.85, -0.32); for (const x of [-0.37, 0.37]) L.box(0.18, 0.5, 0.8, 0x7a3e4e, x, 0.62, 0.02); L.box(0.54, 0.14, 0.6, 0xa85a6a, 0, 0.58, 0.08); for (const x of [-0.36, 0.36]) for (const z of [-0.34, 0.34]) L.box(0.1, 0.1, 0.1, 0x3a2a1a, x, 0.05, z); } },
  { k: 'couch', n: 'Three-Seat Couch', c: 'seat', p: 140, f: [3, 1], sit: 0.6, d: 'Three seats. One good one. You will know which.', b: L => { L.box(2.8, 0.42, 0.85, 0x4a7a9a, 0, 0.3, 0); L.box(2.8, 0.85, 0.22, 0x3e6a88, 0, 0.82, -0.32); for (const x of [-1.31, 1.31]) L.box(0.2, 0.52, 0.82, 0x3e6a88, x, 0.62, 0.02); for (const x of [-0.82, 0, 0.82]) L.box(0.76, 0.14, 0.6, 0x5a8aaa, x, 0.57, 0.08); L.box(0.4, 0.34, 0.12, 0xf0c840, -0.9, 0.82, -0.14, -0.25, 0, 0.1); } },
  { k: 'beanbag', n: 'Bean Bag (Structural)', c: 'seat', p: 45, f: [1, 1], sit: 0.45, d: 'Holds its shape. The shape is "defeated".', b: L => { L.nub(0.46, 0.32, 0.46, 0xd86a2a, 0, 0.32, 0); L.nub(0.3, 0.22, 0.28, 0xe07a3a, 0, 0.6, -0.1); } },
  // tables
  { k: 'spool', n: 'Cable Spool Table', c: 'table', p: 20, f: [1, 1], d: 'Round. Free of cable. Mostly.', b: L => { L.c(0.45, 0.08, 0xb89060, 0, 0.72, 0); L.c(0.2, 0.62, 0x9a7848, 0, 0.38, 0); L.c(0.45, 0.08, 0xb89060, 0, 0.05, 0); } },
  { k: 'coffee', n: 'Coffee Table', c: 'table', p: 60, f: [2, 1], d: 'A table for coffee. Coffee not included. Ring stains included.', b: L => { L.box(1.7, 0.1, 0.8, 0x8a5a30, 0, 0.48, 0); for (const x of [-0.75, 0.75]) for (const z of [-0.3, 0.3]) L.box(0.1, 0.44, 0.1, 0x5a3a20, x, 0.22, z); L.c(0.07, 0.13, 0xf4f4f0, 0.4, 0.6, 0.1); L.box(0.4, 0.04, 0.28, 0x9070d0, -0.35, 0.55, -0.05, 0, 0.3, 0); } },
  { k: 'dining', n: 'Dining Table for Four', c: 'table', p: 130, f: [2, 2], d: 'Seats four. You know two people. It is good to have goals.', b: L => { L.box(1.75, 0.1, 1.75, 0x9a6a3a, 0, 0.92, 0); for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) L.box(0.12, 0.88, 0.12, 0x6a4a2a, x, 0.44, z); L.c(0.28, 0.1, 0xe8e0d0, 0, 1.02, 0); for (const [x, z, c] of [[0.08, 0.05, 0xd83030], [-0.1, -0.06, 0xf0c840], [0, 0.12, 0x5a9a48]]) L.nub(0.09, 0.09, 0.09, c, x, 1.12, z); } },
  { k: 'desk', n: 'Desk With One Drawer', c: 'table', p: 95, f: [2, 1], d: 'The drawer is already full. It came that way.', b: L => { L.box(1.8, 0.09, 0.8, 0x7a5a3a, 0, 0.92, 0); L.box(0.08, 0.9, 0.76, 0x5a3e28, -0.84, 0.45, 0); L.box(0.6, 0.9, 0.76, 0x5a3e28, 0.58, 0.45, 0); L.box(0.5, 0.26, 0.04, 0x8a6a48, 0.58, 0.7, 0.39); L.nub(0.04, 0.04, 0.04, 0xd8b040, 0.58, 0.7, 0.43); L.box(0.5, 0.03, 0.36, 0xf4f0e4, -0.3, 0.98, 0.05, 0, 0.15, 0); L.c(0.05, 0.16, 0x3a6a9a, 0.2, 1.04, -0.2); } },
  // beds
  { k: 'cot', n: 'Camp Cot', c: 'bed', p: 40, f: [1, 3], d: 'A bed in the sense that you can be asleep on it.', b: L => { L.box(0.85, 0.08, 2.6, 0x5a6a4a, 0, 0.42, 0); for (const z of [-1.0, 0, 1.0]) { L.box(0.86, 0.05, 0.05, 0x8a8e96, 0, 0.22, z, 0, 0, 0.42); L.box(0.86, 0.05, 0.05, 0x8a8e96, 0, 0.22, z, 0, 0, -0.42); } L.box(0.6, 0.12, 0.4, 0xf0ece0, 0, 0.52, -1.0); } },
  { k: 'bed', n: 'Actual Bed', c: 'bed', p: 160, f: [2, 3], d: 'With a frame and everything. The mattress on the floor is taking it personally.', b: L => { L.box(1.8, 0.35, 2.7, 0x6a4a2a, 0, 0.22, 0); L.box(1.7, 0.25, 2.6, 0xf0ece0, 0, 0.52, 0); L.box(1.74, 0.08, 1.7, 0x3a6a9a, 0, 0.67, 0.42); L.box(1.74, 0.1, 0.3, 0xe8e8f0, 0, 0.68, -0.52); for (const x of [-0.45, 0.45]) L.box(0.7, 0.14, 0.42, 0xfafaf4, x, 0.7, -1.0); L.box(1.8, 1.1, 0.14, 0x5a3a20, 0, 0.75, -1.37); } },
  { k: 'bunk', n: 'Bunk Bed (Top Is Yours)', c: 'bed', p: 210, f: [2, 3], d: 'Two beds, one footprint. You called top. Nobody else was here.', b: L => { for (const x of [-0.84, 0.84]) for (const z of [-1.3, 1.3]) L.box(0.14, 2.3, 0.14, 0x9a6a3a, x, 1.15, z); for (const y of [0.45, 1.6]) { L.box(1.7, 0.14, 2.6, 0x7a5230, 0, y - 0.1, 0); L.box(1.6, 0.2, 2.5, 0xf0ece0, 0, y + 0.06, 0); L.box(0.7, 0.12, 0.4, 0xfafaf4, 0, y + 0.2, -0.95); } L.box(1.62, 0.07, 1.6, 0xd86a2a, 0, 0.6, 0.4); L.box(1.62, 0.07, 1.6, 0x4a9a6a, 0, 1.75, 0.4); L.box(1.7, 0.3, 0.06, 0x9a6a3a, 0, 1.95, 1.3); for (const x of [0.5, 0.86]) L.box(0.05, 1.6, 0.05, 0x7a5230, x + 0.06, 0.8, 1.42); for (let i = 0; i < 3; i++) L.box(0.4, 0.05, 0.05, 0x7a5230, 0.74, 0.4 + i * 0.45, 1.42); } },
  // storage
  { k: 'shelf', n: 'Bookshelf, Three Books', c: 'store', p: 75, f: [2, 1], d: 'Three books. One is the manual for the shelf.', b: L => { L.box(1.8, 2.0, 0.5, 0x7a5a3a, 0, 1.0, -0.1); for (let i = 0; i < 3; i++) L.box(1.6, 0.5, 0.06, 0x4a3420, 0, 0.42 + i * 0.62, 0.13); for (const [x, c, h] of [[-0.5, 0xd83030, 0.4], [-0.36, 0x3a6a9a, 0.34], [-0.2, 0xf0c840, 0.38]]) L.box(0.11, h, 0.1, c, x, 0.8 + h / 2, 0.19); L.nub(0.14, 0.14, 0.1, 0x5a9a48, 0.4, 1.56, 0.2); } },
  { k: 'dresser', n: 'Dresser', c: 'store', p: 90, f: [2, 1], d: 'Three drawers. Socks, other socks, and the drawer.', b: L => { L.box(1.7, 1.0, 0.7, 0xa07848, 0, 0.5, 0); L.box(1.76, 0.06, 0.76, 0x7a5a34, 0, 1.03, 0); for (let i = 0; i < 3; i++) { L.box(1.5, 0.24, 0.04, 0xb88a58, 0, 0.2 + i * 0.3, 0.36); for (const x of [-0.4, 0.4]) L.nub(0.04, 0.04, 0.04, 0x3a2a1a, x, 0.2 + i * 0.3, 0.4); } } },
  { k: 'crates', n: 'Stack of Crates', c: 'store', p: 15, f: [1, 1], d: 'Storage. Do not ask what is stored. It is crates.', b: L => { L.box(0.8, 0.5, 0.8, 0xb08a50, 0, 0.25, 0); L.box(0.74, 0.46, 0.74, 0x9a7640, 0.02, 0.73, -0.02, 0, 0.3, 0); L.box(0.6, 0.4, 0.6, 0xb89458, -0.03, 1.16, 0.02, 0, -0.2, 0); L.box(0.84, 0.06, 0.06, 0x7a5a30, 0, 0.25, 0.4); L.box(0.06, 0.5, 0.06, 0x7a5a30, 0, 0.25, 0.4); } },
  { k: 'fridge', n: 'Fridge (Hums)', c: 'store', p: 150, f: [1, 1], d: 'Hums the town anthem. There is no town anthem.', b: L => { L.box(0.85, 1.9, 0.78, 0xe8ecec, 0, 0.95, 0); L.box(0.86, 0.03, 0.02, 0x9aa0a4, 0, 1.3, 0.39); L.box(0.05, 0.4, 0.05, 0x8a8e96, 0.32, 1.58, 0.42); L.box(0.05, 0.6, 0.05, 0x8a8e96, 0.32, 0.9, 0.42); L.box(0.14, 0.1, 0.02, 0xe88020, -0.15, 1.6, 0.4); L.box(0.1, 0.1, 0.02, 0x2a70ff, -0.25, 1.05, 0.4); L.box(0.2, 0.26, 0.02, 0xfff8e0, 0.0, 0.95, 0.4, 0, 0, 0.1); } },
  // lighting
  { k: 'floorlamp', n: 'Floor Lamp', c: 'light', p: 35, f: [1, 1], d: 'A lamp. It stands on the floor. The name was easy.', b: L => { L.c(0.28, 0.06, 0x3a3a40, 0, 0.03, 0); L.c(0.03, 1.75, 0x3a3a40, 0, 0.9, 0); L.c(0.3, 0.42, 0xffe08a, 0, 1.9, 0); L.c(0.22, 0.04, 0xfff4c0, 0, 1.69, 0); } },
  { k: 'lantern', n: 'Pocket Lantern (Indoor Size)', c: 'light', p: 55, f: [1, 1], d: 'A small one, for inside. The big one is still out there, being a town.', b: L => { L.box(0.56, 0.12, 0.56, 0x6a4a2a, 0, 0.06, 0); L.box(0.4, 0.55, 0.4, 0xffd866, 0, 0.42, 0); for (const x of [-0.21, 0.21]) for (const z of [-0.21, 0.21]) L.box(0.05, 0.6, 0.05, 0x3a2a1a, x, 0.42, z); L.cone(0.34, 0.26, 0x3a2a1a, 0, 0.84, 0); L.c(0.1, 0.03, 0x3a2a1a, 0, 1.02, 0, HP30homes, 0, 0); } },
  { k: 'tablelamp', n: 'Lamp on Its Own Little Table', c: 'light', p: 50, f: [1, 1], d: 'The table exists for the lamp. The lamp knows.', b: L => { L.c(0.36, 0.06, 0x7a5a3a, 0, 0.66, 0); L.c(0.05, 0.62, 0x5a3e28, 0, 0.33, 0); L.c(0.24, 0.05, 0x5a3e28, 0, 0.03, 0); L.c(0.1, 0.3, 0x3a6a9a, 0, 0.84, 0); L.c(0.24, 0.3, 0xfff0b0, 0, 1.14, 0); } },
  { k: 'conelamp', n: 'Traffic Cone Lamp', c: 'light', p: 30, f: [1, 1], d: 'Acquired. Do not ask where. Todd has asked where.', b: L => { L.box(0.7, 0.06, 0.7, 0xe86a20, 0, 0.03, 0); L.cone(0.28, 0.9, 0xff7a20, 0, 0.51, 0); L.c(0.17, 0.14, 0xf4f4f0, 0, 0.52, 0); L.nub(0.11, 0.11, 0.11, 0xfff0a0, 0, 1.0, 0); } },
  // rugs (flat: furniture may stand on them)
  { k: 'mat', n: 'Welcome-ish Mat', c: 'rug', p: 15, f: [2, 1], rug: 1, d: 'It says WELCOME. It means "wipe your feet".', b: L => { L.box(1.8, 0.03, 0.8, 0x8a5a3a, 0, 0.02, 0); L.box(1.5, 0.034, 0.5, 0xc8a070, 0, 0.021, 0); } },
  { k: 'braided', n: 'Braided Rug', c: 'rug', p: 50, f: [2, 2], rug: 1, d: 'Round and round. Somebody had a long winter.', b: L => { L.c(0.95, 0.03, 0x9a4a4a, 0, 0.02, 0); L.c(0.7, 0.034, 0xd8b070, 0, 0.021, 0); L.c(0.42, 0.038, 0x4a7a9a, 0, 0.022, 0); L.c(0.16, 0.042, 0xd8b070, 0, 0.023, 0); } },
  { k: 'bigrug', n: 'Big Rug, Slightly Crooked', c: 'rug', p: 95, f: [4, 3], rug: 1, d: 'It ties the room together. Crookedly.', b: L => { L.box(3.7, 0.03, 2.7, 0x7a3a4a, 0, 0.02, 0, 0, 0.03, 0); L.box(3.3, 0.034, 2.3, 0xd8c8a0, 0, 0.021, 0, 0, 0.03, 0); L.box(2.9, 0.038, 1.9, 0x8a4a5a, 0, 0.022, 0, 0, 0.03, 0); L.box(0.8, 0.042, 0.8, 0xd8c8a0, 0, 0.023, 0, 0, 0.82, 0); } },
  // wall art (hangs on a wall slot; piece frame: the wall is behind it, y = 0 is its middle)
  { k: 'artdome', n: 'Painting: The Dome (Temporary)', c: 'wall', p: 40, wall: 1, d: 'Oil on canvas. The Dome, painted from memory, by someone looking right at it.', b: L => { L.box(1.5, 1.1, 0.08, 0x5a3a20, 0, 0, 0.04); L.box(1.3, 0.9, 0.04, 0x8fd0ff, 0, 0, 0.09); L.c(0.42, 0.03, 0xe8f6ff, 0, -0.2, 0.1, HP30homes, 0, 0); L.box(1.3, 0.25, 0.09, 0x6fa648, 0, -0.325, 0.1); L.nub(0.09, 0.09, 0.02, 0xfff0a0, 0.42, 0.26, 0.12); } },
  { k: 'artnotice', n: 'Framed Notice', c: 'wall', p: 25, wall: 1, text: ['THIS HOUSE IS', 'TEMPORARY'], tc: ['#fff8e0', '#3a2012'], d: 'Official-looking. Signed by nobody. Framed anyway.', b: L => { L.box(1.5, 1.0, 0.08, 0xc0a040, 0, 0, 0.04); } },
  { k: 'artfish', n: 'Mounted Fish (Gave No Stars)', c: 'wall', p: 65, wall: 1, d: 'Caught out of a window. It had opinions about the shack. It kept them.', b: L => { L.box(1.4, 0.62, 0.06, 0x6a4a2a, 0, 0, 0.03); L.nub(0.44, 0.17, 0.1, 0x7ab0c0, -0.08, 0, 0.14); L.cone(0.13, 0.3, 0x5a90a0, 0.46, 0, 0.16, 0, 0, HP30homes); L.cone(0.09, 0.18, 0x5a90a0, -0.05, 0.2, 0.14); L.nub(0.035, 0.035, 0.03, 0x111111, -0.36, 0.05, 0.22); L.box(0.5, 0.1, 0.02, 0xd8b040, 0, -0.24, 0.07); } },
  { k: 'artclock', n: 'Clock, Stopped at 3:04', c: 'wall', p: 45, wall: 1, d: 'Right twice a day. Both times it is 3:04.', b: L => { L.c(0.5, 0.08, 0x2a2a2e, 0, 0, 0.04, HP30homes, 0, 0); L.c(0.43, 0.09, 0xf4f0e4, 0, 0, 0.045, HP30homes, 0, 0); L.box(0.24, 0.05, 0.02, 0x1a1a1a, 0.11, -0.01, 0.1); L.box(0.04, 0.36, 0.02, 0x1a1a1a, 0.03, 0.17, 0.1, 0, 0, -0.14); L.nub(0.04, 0.04, 0.02, 0xc03030, 0, 0, 0.1); } },
  { k: 'artcert', n: 'Certificate of Occupancy', c: 'wall', p: 30, wall: 1, text: ['CERTIFICATE', 'OF OCCUPANCY', '(PENDING)'], tc: ['#f4f0e4', '#1c2c62'], d: 'It certifies that someone lives here. Pending.', b: L => { L.box(1.5, 1.0, 0.08, 0x3a3038, 0, 0, 0.04); } },
  { k: 'artplunge', n: 'Crossed Plungers', c: 'wall', p: 35, wall: 1, d: 'The coat of arms of a house with working drains.', b: L => { L.box(1.2, 1.1, 0.06, 0x2a6a6a, 0, 0, 0.03); for (const s of [-1, 1]) { L.box(0.06, 1.0, 0.05, 0xb07840, 0, 0, 0.13, 0, 0, s * 0.6); L.cone(0.15, 0.2, 0xd83030, s * 0.26, -0.38, 0.17, 0, 0, s * 0.6); } } },
  // plants
  { k: 'fern', n: 'Fern', c: 'plant', p: 20, f: [1, 1], d: 'Low effort. High loyalty.', b: L => { L.c(0.26, 0.4, 0xc06a3a, 0, 0.2, 0); for (let i = 0; i < 6; i++) { const a = i * 1.047; L.cone(0.12, 0.8, i % 2 ? 0x4aa040 : 0x5ab850, Math.sin(a) * 0.2, 0.72, Math.cos(a) * 0.2, Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6); } } },
  { k: 'cactus', n: 'Cactus', c: 'plant', p: 25, f: [1, 1], d: 'Do not water it. Do not hug it. It asked for nothing.', b: L => { L.c(0.24, 0.3, 0xd8a070, 0, 0.15, 0); L.c(0.15, 0.8, 0x4a9a58, 0, 0.7, 0); L.nub(0.15, 0.15, 0.15, 0x4a9a58, 0, 1.1, 0); L.box(0.3, 0.13, 0.13, 0x4a9a58, 0.22, 0.75, 0); L.box(0.13, 0.3, 0.13, 0x4a9a58, 0.34, 0.9, 0); L.box(0.24, 0.12, 0.12, 0x4a9a58, -0.2, 0.6, 0); L.nub(0.07, 0.07, 0.07, 0xe86a9a, 0, 1.27, 0); } },
  { k: 'tallplant', n: 'Tall Plant (Not Greg)', c: 'plant', p: 45, f: [1, 1], d: 'Greg lives across town. This one is still deciding on a name.', b: L => { L.c(0.3, 0.5, 0xe8e0d0, 0, 0.25, 0); L.c(0.05, 1.2, 0x6a4a2a, 0, 1.0, 0); L.ico(0.42, 0x4aa040, 0, 1.5, 0, 0.9, 0.3); L.ico(0.32, 0x5ab850, 0.16, 1.95, -0.08, 0.9, 1.1); L.ico(0.24, 0x4aa040, -0.1, 2.25, 0.06, 0.9, 2); } },
  { k: 'zucchini', n: 'Zucchini in a Pot', c: 'plant', p: 30, f: [1, 1], d: 'From the farm stand. It is the display zucchini. You were not supposed to get this one.', b: L => { L.c(0.3, 0.36, 0x8a5a3a, 0, 0.18, 0); L.c(0.27, 0.04, 0x4a3420, 0, 0.36, 0); for (const [x, z] of [[0.2, 0.1], [-0.18, 0.14], [0, -0.22]]) L.nub(0.2, 0.05, 0.2, 0x4a9a44, x, 0.5, z); L.c(0.08, 0.5, 0x2e7a3a, 0.05, 0.56, 0.05, 0, 0.4, 1.2); L.nub(0.06, 0.06, 0.06, 0xf0c840, -0.16, 0.56, -0.05); } },
  // silly trophies
  { k: 'trpark', n: 'Trophy: Parked It in One Try', c: 'trophy', p: 80, f: [1, 1], d: 'A very small van on a plinth. One try. There is a plaque. The plaque also says one try.', b: L => { L.box(0.6, 0.8, 0.6, 0x5a3a20, 0, 0.4, 0); L.box(0.4, 0.14, 0.02, 0xd8b040, 0, 0.5, 0.31); L.box(0.5, 0.22, 0.24, 0xf4f4f4, -0.03, 1.0, 0); L.box(0.14, 0.16, 0.23, 0xf4f4f4, 0.26, 0.97, 0); L.box(0.5, 0.06, 0.245, 0xe88020, -0.03, 1.0, 0); for (const x of [-0.18, 0.2]) for (const z of [-0.12, 0.12]) L.c(0.06, 0.04, 0x1a1a1a, x, 0.87, z, HP30homes, 0, 0); } },
  { k: 'trsecond', n: 'Trophy: Second Place, Unspecified', c: 'trophy', p: 60, f: [1, 1], d: 'Second place. It does not say in what. It does not say out of how many.', b: L => { L.box(0.5, 0.7, 0.5, 0x3a3038, 0, 0.35, 0); L.c(0.14, 0.08, 0xc0c0c8, 0, 0.74, 0); L.c(0.04, 0.26, 0xc0c0c8, 0, 0.9, 0); L.c(0.2, 0.34, 0xc8c8d0, 0, 1.2, 0); for (const s of [-1, 1]) L.box(0.05, 0.2, 0.05, 0xc0c0c8, s * 0.26, 1.2, 0); L.box(0.14, 0.3, 0.02, 0x3a6a9a, 0, 0.45, 0.26); } },
  { k: 'trplunge', n: 'Golden Plunger', c: 'trophy', p: 120, f: [1, 1], d: 'For going deep. Awarded by a man to himself, then sold.', b: L => { L.box(0.6, 0.5, 0.6, 0x2a2a2e, 0, 0.25, 0); L.box(0.64, 0.06, 0.64, 0xffd23a, 0, 0.53, 0); L.cone(0.26, 0.3, 0xe8b830, 0, 0.71, 0); L.c(0.04, 0.9, 0xf0c840, 0, 1.3, 0); L.nub(0.06, 0.06, 0.06, 0xf0c840, 0, 1.76, 0); } },
  { k: 'trgoose', n: 'Bust of a Goose', c: 'trophy', p: 150, f: [1, 1], d: 'The coalition, in plaster. It still looks like it is about to vote.', b: L => { L.c(0.3, 0.9, 0xe8e4dc, 0, 0.45, 0); L.c(0.36, 0.08, 0xd8d4cc, 0, 0.94, 0); L.c(0.36, 0.08, 0xd8d4cc, 0, 0.04, 0); L.nub(0.26, 0.22, 0.3, 0xf4f4f0, 0, 1.16, -0.02); L.c(0.08, 0.5, 0xf4f4f0, 0, 1.5, 0.12, 0.25, 0, 0); L.nub(0.13, 0.12, 0.14, 0xf4f4f0, 0, 1.78, 0.2); L.cone(0.06, 0.2, 0xf09020, 0, 1.76, 0.38, HP30homes, 0, 0); for (const s of [-1, 1]) L.nub(0.025, 0.025, 0.025, 0x111111, s * 0.08, 1.82, 0.28); } },
  { k: 'trbrick', n: 'A Brick (On a Plinth)', c: 'trophy', p: 45, f: [1, 1], d: 'Do not take the brick. This is a different brick. Do not take this one either.', b: L => { L.box(0.6, 0.76, 0.6, 0x4a3420, 0, 0.38, 0); L.box(0.56, 0.08, 0.4, 0x6a2a5a, 0, 0.8, 0); L.box(0.48, 0.2, 0.24, 0xa04030, 0, 0.94, 0, 0, 0.2, 0); for (const s of [-1, 1]) { L.c(0.025, 0.5, 0xd8b040, s * 0.4, 0.25, 0.42); L.nub(0.045, 0.045, 0.045, 0xd8b040, s * 0.4, 0.52, 0.42); } L.box(0.8, 0.03, 0.03, 0xa02030, 0, 0.42, 0.42); } },
  { k: 'trpin', n: 'Bowling Pin, Lane Four', c: 'trophy', p: 70, f: [1, 1], d: 'Lane four is closed. This is not why. This is from before why.', b: L => { L.box(0.5, 0.5, 0.5, 0x2a6a7a, 0, 0.25, 0); L.c(0.13, 0.3, 0xf8f4ec, 0, 0.65, 0); L.nub(0.17, 0.2, 0.17, 0xf8f4ec, 0, 0.92, 0); L.c(0.07, 0.24, 0xf8f4ec, 0, 1.2, 0); L.nub(0.1, 0.1, 0.1, 0xf8f4ec, 0, 1.36, 0); L.c(0.085, 0.05, 0xc03030, 0, 1.17, 0); L.c(0.085, 0.05, 0xc03030, 0, 1.27, 0); } },
];
const PIECE30homes = {}; for (const p of PIECES30homes) PIECE30homes[p.k] = p;
const PG30homes = {}; // key -> baked geometry
function pieceGeo30homes(k) { if (PG30homes[k]) return PG30homes[k]; const L = list30homes(); PIECE30homes[k].b(L); const g = bake30homes(L); g.computeBoundingBox(); return (PG30homes[k] = g); }
const TXT30homes = {}; // key -> [geometry, material] of the lettering on a text piece
function pieceText30homes(k) { if (TXT30homes[k]) return TXT30homes[k]; const p = PIECE30homes[k], s = signMesh(p.text, 1.3, 0.8, { bg: p.tc[0], fg: p.tc[1] }); return (TXT30homes[k] = [s.geometry, s.material]); }
const MAXF30homes = 26, SELL30homes = 0.6;
const TIERS30homes = [[0, 'BARE'], [8, 'LIVED IN'], [18, 'COZY'], [30, 'PROPERLY HOME']];
function cosy30homes(id) {
  const s = S.r30homes; if (!s) return { score: 0, tier: 0, name: TIERS30homes[0][1], cats: 0, kinds: 0, n: 0, next: TIERS30homes[1][0] };
  const cats = {}, kinds = {}; let n = 0;
  for (const a of (s.f && s.f[id]) || []) { const p = PIECE30homes[a[0]]; if (!p) continue; cats[p.c] = 1; kinds[p.k] = 1; n++; }
  const w = (s.w && s.w[id]) || {}; for (const k in w) { const p = PIECE30homes[w[k]]; if (!p) continue; cats[p.c] = 1; kinds[p.k] = 1; n++; }
  const nc = Object.keys(cats).length, nk = Object.keys(kinds).length, score = Math.round(nc * 3 + Math.min(nk, 14) + Math.min(n - nk, 8) * 0.5);
  let tier = 0; for (let i = 1; i < TIERS30homes.length; i++) if (score >= TIERS30homes[i][0]) tier = i;
  return { score, tier, name: TIERS30homes[tier][1], cats: nc, kinds: nk, n, next: tier < 3 ? TIERS30homes[tier + 1][0] : 0 };
}
function price30homes(id, p) { return cosy30homes(id).tier >= 3 ? Math.max(1, Math.round(p.p * 0.85)) : p.p; }

// ---------- rooms ----------
for (const H of HOMES30homes) ROOMS7[H.id] = { name: 'Open House: ' + H.addr, W: H.room.W, D: H.room.D, floor: H.room.floor, wall: H.room.wall, trim: H.room.trim, bg: H.room.bg, keeper: null, amb: [], home30homes: H.id };
ROOM7_KEYS.push(...HOMES30homes.map(H => H.id));
function gw30homes(R) { return R.W - 1; } function gd30homes(R) { return R.D - 1; }
function cx30homes(R, i, fw) { return -R.W / 2 + 0.5 + i + fw / 2; } function cz30homes(R, j, fd) { return -R.D / 2 + 0.5 + j + fd / 2; }
function dims30homes(p, r) { return r & 1 ? [p.f[1], p.f[0]] : p.f; }
// cells nothing may stand on: the mattress and the spot beside it, the catalog box and the spot beside it, the way in from the door
function fixed30homes(R, i, j) { const GW = gw30homes(R), GD = gd30homes(R); if (i < 2 && j < 3) return 2; if (i === 2 && j === 1) return 1; if (i >= GW - 2 && j === GD - 1) return 2; if (i === GW - 3 && j === GD - 1) return 1; if (j >= GD - 3 && Math.abs(cx30homes(R, i, 1)) < 2) return 1; return 0; }
function occ30homes(R, id, skip) { // [solid, rug] grids; fixed solids are in both
  const GW = gw30homes(R), GD = gd30homes(R), so = new Uint8Array(GW * GD), ru = new Uint8Array(GW * GD);
  for (let j = 0; j < GD; j++) for (let i = 0; i < GW; i++) { const f = fixed30homes(R, i, j); if (f === 2) so[j * GW + i] = ru[j * GW + i] = 2; }
  const a = (S.r30homes && S.r30homes.f && S.r30homes.f[id]) || [];
  for (let n = 0; n < a.length; n++) { if (n === skip) continue; const p = PIECE30homes[a[n][0]]; if (!p) continue; const [fw, fd] = dims30homes(p, a[n][3]), g = p.rug ? ru : so;
    for (let j = a[n][2]; j < a[n][2] + fd; j++) for (let i = a[n][1]; i < a[n][1] + fw; i++) if (i >= 0 && j >= 0 && i < GW && j < GD) g[j * GW + i] = 1; }
  return [so, ru];
}
function playerCell30homes(R) { const GW = gw30homes(R), GD = gd30homes(R); return [clamp(Math.floor(P.x - R.cx + R.W / 2 - 0.5), 0, GW - 1), clamp(Math.floor(P.z - R.cz + R.D / 2 - 0.5), 0, GD - 1)]; }
const BFS30homes = { q: new Int16Array(400), seen: new Uint8Array(400) };
function canPlace30homes(R, id, p, i, j, r, skip) { // '' when the piece fits, or the reason it does not
  const GW = gw30homes(R), GD = gd30homes(R), [fw, fd] = dims30homes(p, r);
  if (i < 0 || j < 0 || i + fw > GW || j + fd > GD) return 'That is a wall.';
  const [so, ru] = occ30homes(R, id, skip), g = p.rug ? ru : so;
  for (let b = j; b < j + fd; b++) for (let a = i; a < i + fw; a++) { if (fixed30homes(R, a, b)) return 'Keep the door, the mattress and the catalog clear.'; if (g[b * GW + a]) return 'Something is already there.'; }
  if (p.rug) return '';
  const pc = playerCell30homes(R); if (pc[0] >= i && pc[0] < i + fw && pc[1] >= j && pc[1] < j + fd) return 'You are standing there.';
  for (let b = j; b < j + fd; b++) for (let a = i; a < i + fw; a++) so[b * GW + a] = 1;
  // everything you need must still be reachable from the door
  const q = BFS30homes.q, seen = BFS30homes.seen; seen.fill(0, 0, GW * GD); let h = 0, t = 0; const s0 = (GD - 1) * GW + ((GW - 1) >> 1); q[t++] = s0; seen[s0] = 1;
  while (h < t) { const c = q[h++], ci = c % GW, cj = (c / GW) | 0; for (let k = 0; k < 4; k++) { const ni = ci + (k === 0 ? 1 : k === 1 ? -1 : 0), nj = cj + (k === 2 ? 1 : k === 3 ? -1 : 0); if (ni < 0 || nj < 0 || ni >= GW || nj >= GD) continue; const n = nj * GW + ni; if (seen[n] || so[n]) continue; seen[n] = 1; q[t++] = n; } }
  if (!seen[1 * GW + 2] || !seen[(GD - 1) * GW + GW - 3] || !seen[pc[1] * GW + pc[0]]) return 'That would wall something in.';
  return '';
}
function slots30homes(R) {
  if (R.slots30homes) return R.slots30homes; const out = [], n = Math.floor((R.W - 2) / 2.5);
  for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * 2.5; out.push({ x, y: 2.7, z: -R.D / 2 + 0.16, ry: 0, ix: x, iz: -R.D / 2 + 1.3 }); }
  for (const s of [-1, 1]) for (const z of [-R.D / 2 + 2.6, -R.D / 2 + 5.6]) out.push({ x: s * (R.W / 2 - 0.16), y: 2.7, z, ry: -s * Math.PI / 2, ix: s * (R.W / 2 - 1.3), iz: z });
  return (R.slots30homes = out);
}
Object.assign(BUILD7, (() => { const o = {}; for (const H of HOMES30homes) o[H.id] = function (g, R, K, W, D) { buildHome30homes(H, g, R, K, W, D); }; return o; })());
function buildHome30homes(H, g, R, K, W, D) {
  R.home30homes = H;
  for (const c of g.children) if (c.isMesh && c.scale.y < 0.05) c.userData.noOutline = true; // the shell's floor tiles need no ink
  // the mattress that conveys, a bare bulb, the catalog on a moving box
  const mx = -W / 2 + 1.5, mz = -D / 2 + 2.0;
  box(1.8, 0.3, 2.8, 0xd8d0c0, mx, 0.15, mz, g); box(1.5, 0.12, 0.5, 0xf4f0e4, mx, 0.36, mz - 0.95, g); box(1.82, 0.08, 1.2, 0x7a8a9a, mx, 0.32, mz + 0.7, g).rotation.y = 0.04; K.solid(mx, mz, 1.9, 2.9);
  box(0.03, 0.9, 0.03, 0x2a2a2e, 0, 4.3, -1, g).userData.noOutline = true; sph(0.16, 0xfff4c0, 0, 3.78, -1, g, { emissive: 0xffe080, emissiveIntensity: 0.9 }).userData.noOutline = true;
  const bx = W / 2 - 1.5, bz = D / 2 - 1.0;
  box(1.7, 0.7, 0.8, 0xb89058, bx, 0.35, bz, g); box(1.74, 0.05, 0.3, 0xd8c8a0, bx, 0.72, bz, g); const cs = signMesh(['FURNITURE', 'CATALOG'], 1.0, 0.5, { bg: '#fff8e0', fg: '#c03030' }); cs.rotation.x = -Math.PI / 2; cs.position.set(bx, 0.76, bz); g.add(cs); K.solid(bx, bz, 1.8, 0.9);
  K.spot(mx + 1.5, mz, 'MATTRESS: SLEEP / TRAVEL', () => bedAct30homes(H), 1.7);
  K.spot(bx - 1.5, bz, 'FURNITURE CATALOG', () => catAct30homes(H), 1.7);
  const fg = new THREE.Group(); g.add(fg); R.furn30homes = fg; R.sig30homes = null; R.its30homes = []; R.fixed30homes = R.solids.slice();
  // a housewarming note from the agent, on the back wall by the door side
  K.sideSign(['KEYS: UNDER THE MAT', 'MAT: NOT INCLUDED', '- ' + AGENT30homes], 2.6, 1.0, 1, D / 2 - 2.4, 1.9, { bg: '#fff8e0', fg: '#3a3038', size: 24 });
  // the still shell (floor tiles, walls, mattress, box) becomes two meshes, the way round 25 joined its rooms
  try { if (typeof bake29lanes === 'function') bake29lanes(g, new Set([fg])); } catch (e) { err30homes('bake', e); }
}
// rebuild the furniture of a room from the save: one merged mesh (with its ink outline) plus the lettering of text pieces
function furnish30homes(R) {
  const H = R.home30homes, s = st30homes(), own = !!s.own[H.id], fa = own ? (s.f[H.id] = s.f[H.id] || []) : [], wa = own ? (s.w[H.id] = s.w[H.id] || {}) : {};
  const sig = JSON.stringify([own, fa, wa]); if (sig === R.sig30homes) return false; R.sig30homes = sig;
  const fg = R.furn30homes; for (const c of fg.children.slice()) { if (c.userData.furn30homes) { unline30homes(c); c.geometry.dispose(); } fg.remove(c); }
  const parts = []; let n = 0; R.its30homes.length = 0; R.solids = R.fixed30homes.slice(); const SL = slots30homes(R);
  const add = (k, a, tx, ty, tz) => { const g = pieceGeo30homes(k); parts.push([g, a, tx, ty, tz]); n += g.attributes.position.count; };
  fa.forEach((e, idx) => { const p = PIECE30homes[e[0]]; if (!p) return; const [fw, fd] = dims30homes(p, e[3]), x = cx30homes(R, e[1], fw), z = cz30homes(R, e[2], fd);
    add(p.k, e[3] * Math.PI / 2, x, 0, z); if (!p.rug) R.solids.push([x - fw / 2 + 0.08, x + fw / 2 - 0.08, z - fd / 2 + 0.08, z + fd / 2 - 0.08]);
    R.its30homes.push({ x: R.cx + x, z: R.cz + z, r: 0.75 + Math.max(fw, fd) * 0.5, label: (p.rug ? 'RUG: ' : 'FURNITURE: ') + p.n.toUpperCase(), go: () => piecePanel30homes(H, 'f', idx) }); });
  for (const k in wa) { const p = PIECE30homes[wa[k]], sl = SL[+k]; if (!p || !sl) continue; add(p.k, sl.ry, sl.x, sl.y, sl.z);
    if (p.text) { const [tg, tm] = pieceText30homes(p.k), t = new THREE.Mesh(tg, tm); t.position.set(sl.x + Math.sin(sl.ry) * 0.09, sl.y, sl.z + Math.cos(sl.ry) * 0.09); t.rotation.y = sl.ry; fg.add(t); }
    R.its30homes.push({ x: R.cx + sl.ix, z: R.cz + sl.iz, r: 1.5, label: 'ON THE WALL: ' + p.n.toUpperCase(), go: () => piecePanel30homes(H, 'w', +k) }); }
  if (n) {
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let off = 0;
    for (const [g, a, tx, ty, tz] of parts) { const c = Math.cos(a), sn = Math.sin(a), P0 = g.attributes.position.array, N0 = g.attributes.normal.array, C0 = g.attributes.color.array, cnt = g.attributes.position.count;
      for (let v = 0; v < cnt; v++) { const s3 = v * 3, d3 = (off + v) * 3, x = P0[s3], z = P0[s3 + 2], nx = N0[s3], nz = N0[s3 + 2];
        pos[d3] = x * c + z * sn + tx; pos[d3 + 1] = P0[s3 + 1] + ty; pos[d3 + 2] = -x * sn + z * c + tz; nor[d3] = nx * c + nz * sn; nor[d3 + 1] = N0[s3 + 1]; nor[d3 + 2] = -nx * sn + nz * c; }
      col.set(C0, off * 3); off += cnt; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, vcm23()); m.castShadow = true; m.receiveShadow = true; m.userData.furn30homes = true; fg.add(m); outline30homes(m, true);
  }
  M30homes.roomTris[H.id] = Math.round(n / 3) * 2;
  return true;
}

// ---------- panels ----------
function coins30homes() { return 'You have <b>$' + S.coins + '</b>' + (S.debt ? ' (and owe Brick $' + S.debt + ')' : ''); }
function listing30homes(H) {
  if (!H.alive || busy30homes()) { toast('Not now. There is a job on.', 1.4); return false; }
  if (owned30homes(H.id)) return homePanel30homes(H, false);
  const can = S.coins >= H.price && !S.debt, short = H.price - S.coins;
  openPanel('<h2>FOR SALE: ' + esc30homes(H.addr.toUpperCase()) + '</h2><p><small>' + H.nick + ' &bull; ' + esc30homes(H.area) + ' &bull; listed by ' + AGENT30homes + '</small></p><p>' + esc30homes(H.blurb) + '</p>' +
    '<p><b>ASKING: $' + H.price + '</b><br><small>' + coins30homes() + '</small></p>' +
    '<p><small>Comes with: a walk-in interior (bare), one mattress (it conveys), a driveway that remembers your car, a mailbox, a bed to sleep until morning in, and travel between the homes you own. Furniture is extra. The catalog is inside.</small></p>' +
    (S.debt ? '<p><small>Brick has first call on your next coins. The agent will not sell to a person with a Brick on them. Settle that first.</small></p>' : '') +
    '<button class="btn" id="h30buy" style="min-height:48px"' + (can ? '' : ' disabled') + '>' + (can ? 'BUY IT ($' + H.price + ')' : S.debt ? 'SETTLE WITH BRICK FIRST' : 'NOT YET ($' + short + ' SHORT)') + '</button><button class="btn alt" id="h30x" style="min-height:48px">CLOSE</button>');
  $('h30buy').onclick = () => { try { buy30homes(H.id); } catch (e) { err30homes('buy', e); } }; $('h30x').onclick = () => closePanel();
  return true;
}
function buy30homes(id) {
  const H = HOME30homes[id], s = st30homes(); if (!H || !H.alive || s.own[id]) return false;
  if (busy30homes()) { toast('Not during a job. The agent has standards. Two of them.', 1.8); return false; }
  if (S.debt > 0) { toast('Settle with Brick first.', 1.6); return false; }
  if (!(S.coins >= H.price)) { toast('You are $' + (H.price - S.coins) + ' short.', 1.6); try { SFX.fail(); } catch (e) { } return false; }
  S.coins -= H.price; s.own[id] = 1; if (!s.main || !s.own[s.main]) s.main = id; s.f[id] = s.f[id] || []; s.w[id] = s.w[id] || {};
  M30homes.buys++; refresh30homes(); save(); try { SFX.win(); } catch (e) { }
  try { news('PROPERTY: ' + H.addr.toUpperCase() + ' HAS SOLD. THE BUYER IS DESCRIBED AS "SOMEONE WITH $' + H.price + '". THE MATTRESS CONVEYS.'); } catch (e) { }
  openPanel('<h2>SOLD.</h2><p><b>' + esc30homes(H.addr) + '</b> is yours. ' + H.nick + '.</p><p><small>The agent has left. The agent left very quickly. The keys are under the mat. There is no mat. Walk in.</small></p><p><small>Inside: the mattress (sleep until morning, travel between homes) and the furniture catalog. Park on the driveway and your car will be here when you come back.</small></p><button class="btn" id="h30x" style="min-height:48px">CLOSE</button>');
  $('h30x').onclick = () => closePanel();
  return true;
}
function homePanel30homes(H, inside) {
  const s = st30homes(); if (!s.own[H.id]) return false; const c = cosy30homes(H.id), main = mainHome30homes() === H;
  let h = '<h2>' + esc30homes(H.addr.toUpperCase()) + '</h2><p><small>' + H.nick + (main ? ' &bull; MAIN HOME' : '') + ' &bull; ' + fmtTime(S.time) + '</small></p>' +
    '<p>Coziness: <b>' + c.score + ' &bull; ' + c.name + '</b><br><small>' + (c.next ? 'Next at ' + c.next + '. Different kinds of things count more than more of the same thing.' : 'It does not get more home than this.') + '<br>' + perks30homes(c.tier) + '</small></p>';
  if (inside) h += '<button class="btn" id="h30sl" style="min-height:48px">SLEEP UNTIL MORNING</button>';
  for (const K of HOMES30homes) if (K !== H && K.alive && s.own[K.id]) h += '<button class="btn alt" data-h30t="' + K.id + '" style="min-height:48px">TRAVEL TO ' + esc30homes(K.addr.toUpperCase()) + '</button>';
  if (!main) h += '<button class="btn alt" id="h30mn" style="min-height:48px">MAKE THIS MY MAIN HOME</button>';
  if (!inside) h += '<button class="btn alt" id="h30car" style="min-height:48px">BRING THE CAR ROUND</button>';
  h += '<button class="btn alt" id="h30x" style="min-height:48px">CLOSE</button>';
  openPanel(h);
  if ($('h30sl')) $('h30sl').onclick = () => { try { closePanel(); sleep30homes(H.id); } catch (e) { err30homes('sleep', e); } };
  document.querySelectorAll('[data-h30t]').forEach(b => b.onclick = () => { try { closePanel(); travel30homes(b.dataset.h30t); } catch (e) { err30homes('travel', e); } });
  if ($('h30mn')) $('h30mn').onclick = () => { try { setMain30homes(H.id); homePanel30homes(H, inside); } catch (e) { err30homes('main', e); } };
  if ($('h30car')) $('h30car').onclick = () => { try { closePanel(); carRound30homes(H.id); } catch (e) { err30homes('car', e); } };
  $('h30x').onclick = () => closePanel();
  return true;
}
function perks30homes(t) { return t >= 3 ? 'Perks: a proper night pays $30, friends drop in, the catalog is 15% off here.' : t === 2 ? 'Perks: a good night pays $10, friends may drop in.' : t === 1 ? 'Perks: a good night pays $10.' : 'Perks: none yet. It is a room with a mattress in it.'; }
function setMain30homes(id) { const s = st30homes(); if (!s.own[id]) return false; s.main = id; save(); toast('MAIN HOME: ' + HOME30homes[id].addr.toUpperCase(), 1.6); return true; }
function sleep30homes(id) {
  const H = HOME30homes[id], s = st30homes(); if (!H || !s.own[id]) return false;
  if (busy30homes()) { toast('Not now. There is a job on.', 1.4); return false; }
  const c = cosy30homes(id); let bonus = 0; if (c.tier >= 1 && s.hrs - s.rest >= 6) { bonus = c.tier >= 3 ? 30 : 10; s.rest = s.hrs; M30homes.rested++; }
  try { fade7(); } catch (e) { }
  setClock(7); if (bonus) addCoins(bonus); M30homes.sleeps++; save();
  toast('You sleep. It is morning. 7:00.' + (bonus ? '\nWell rested: +$' + bonus + ' (found in the ' + (c.tier >= 3 ? 'good coat' : 'other pants') + ')' : c.tier ? '\n(You only just slept. No bonus for a nap.)' : '\n(The mattress did its best.)'), 2.6);
  return true;
}
function arrive30homes(H) { P.x = H.front[0]; P.z = H.front[1]; P.y = 0; P.vy = 0; P.yaw = Math.atan2(-H.nx, -H.nz); if (P.rig) { P.rig.root.position.set(P.x, 0, P.z); P.rig.root.rotation.y = P.yaw; } camState.base = P.yaw; camState.drag = 0; camState.x = P.x + H.nx * 7; camState.z = P.z + H.nz * 7; }
function travel30homes(id) {
  const H = HOME30homes[id], s = st30homes(); if (!H || !H.alive || !s.own[id]) return false;
  if (busy30homes()) { toast('Not now. There is a job on.', 1.4); return false; }
  if (!P.onFoot) { toast('Get out of the car first.', 1.4); return false; }
  if (PL30homes.on) placeCancel30homes();
  if (IN7.room) exitRoom7(); else { try { fade7(); } catch (e) { } }
  arrive30homes(H); M30homes.travels++; toast(H.addr.toUpperCase(), 1.4); return true;
}
function carRound30homes(id) {
  const H = HOME30homes[id], s = st30homes(); if (!H || !s.own[id] || !car) return false;
  if (busy30homes() || !P.onFoot) { toast('Not now.', 1.2); return false; }
  car.x = H.park[0]; car.z = H.park[1]; car.yaw = H.yaw; car.vx = car.vz = 0; syncCarMesh(car); s.park = id; M30homes.parks++; save();
  toast('Your car is on the driveway.\nNobody saw who drove it.', 2); return true;
}
// catalog
function catAct30homes(H) { if (!owned30homes(H.id)) { talk([['you', 'A furniture catalog on a moving box. The order form is stapled shut. A note: "FOR THE OWNER. THE SIGN OUTSIDE DOES THE SELLING."']]); return; } catalog30homes(H, null); }
function bedAct30homes(H) { if (!owned30homes(H.id)) { talk([['you', 'One mattress, on the floor. The listing says it conveys. A note on it says "DO NOT TEST DURING VIEWINGS." Somebody has.']]); return; } homePanel30homes(H, true); }
function count30homes(id) { const s = st30homes(); return [(s.f[id] || []).length, Object.keys(s.w[id] || {}).length]; }
function catalog30homes(H, cat) {
  const s = st30homes(); if (!s.own[H.id]) return false; const c = cosy30homes(H.id), [nf, nw] = count30homes(H.id), R = IN7.rooms[H.id];
  let h = '<h2>FURNITURE CATALOG</h2><p><small>' + coins30homes() + ' &bull; Coziness <b>' + c.score + '</b> (' + c.name + ')' + (c.tier >= 3 ? ' &bull; 15% off' : '') + '</small></p>';
  if (!cat) {
    for (const [k, nm] of CATS30homes) { const n = PIECES30homes.filter(p => p.c === k).length; h += '<button class="btn alt" data-h30c="' + k + '" style="min-height:46px">' + nm + ' (' + n + ')</button>'; }
    h += '<button class="btn alt" data-h30c="placed" style="min-height:46px">WHAT IS PLACED (' + (nf + nw) + ')</button><button class="btn" id="h30x" style="min-height:48px">CLOSE</button>';
  } else if (cat === 'placed') {
    h += '<p><small>Placed here: ' + nf + ' on the floor (room for ' + MAXF30homes + '), ' + nw + ' on the walls. Selling back pays ' + Math.round(SELL30homes * 100) + '%.</small></p>';
    (s.f[H.id] || []).forEach((e, i) => { const p = PIECE30homes[e[0]]; if (p) h += '<div class="row"><b>' + esc30homes(p.n) + '</b><span><button class="btn" data-h30m="f' + i + '" style="min-height:44px">MOVE</button> <button class="btn alt" data-h30s="f' + i + '" style="min-height:44px">SELL $' + Math.floor(p.p * SELL30homes) + '</button></span></div>'; });
    for (const k in (s.w[H.id] || {})) { const p = PIECE30homes[s.w[H.id][k]]; if (p) h += '<div class="row"><b>' + esc30homes(p.n) + '</b><span><button class="btn" data-h30m="w' + k + '" style="min-height:44px">MOVE</button> <button class="btn alt" data-h30s="w' + k + '" style="min-height:44px">SELL $' + Math.floor(p.p * SELL30homes) + '</button></span></div>'; }
    if (!(nf + nw)) h += '<p>Nothing. The room echoes. The echo is included.</p>';
    h += '<button class="btn" id="h30b" style="min-height:48px">BACK</button>';
  } else {
    const nm = (CATS30homes.find(q => q[0] === cat) || [0, ''])[1]; h += '<p><b>' + nm + '</b></p>';
    const slotsFree = R ? slots30homes(R).length - nw : 0;
    for (const p of PIECES30homes) { if (p.c !== cat) continue; const pr = price30homes(H.id, p), full = p.wall ? slotsFree <= 0 : nf >= MAXF30homes, ok = S.coins >= pr && !full;
      h += '<div class="row"><span><b>' + esc30homes(p.n) + '</b><br><small>' + esc30homes(p.d) + '</small></span><button class="btn" data-h30p="' + p.k + '" style="min-height:44px;min-width:92px"' + (ok ? '' : ' disabled') + '>' + (full ? 'NO ROOM' : '$' + pr) + '</button></div>'; }
    h += '<p><small>Pick a piece, then put it somewhere: move it with the stick or WASD, turn it, ACT to set it down. You pay when it is down.</small></p><button class="btn" id="h30b" style="min-height:48px">BACK</button>';
  }
  openPanel(h);
  document.querySelectorAll('[data-h30c]').forEach(b => b.onclick = () => catalog30homes(H, b.dataset.h30c));
  document.querySelectorAll('[data-h30p]').forEach(b => b.onclick = () => { try { closePanel(); placeStart30homes(H.id, b.dataset.h30p); } catch (e) { err30homes('pick', e); } });
  document.querySelectorAll('[data-h30m]').forEach(b => b.onclick = () => { try { closePanel(); moveStart30homes(H.id, b.dataset.h30m[0], +b.dataset.h30m.slice(1)); } catch (e) { err30homes('move', e); } });
  document.querySelectorAll('[data-h30s]').forEach(b => b.onclick = () => { try { sell30homes(H.id, b.dataset.h30s[0], +b.dataset.h30s.slice(1)); catalog30homes(H, 'placed'); } catch (e) { err30homes('sell', e); } });
  if ($('h30b')) $('h30b').onclick = () => catalog30homes(H, null); if ($('h30x')) $('h30x').onclick = () => closePanel();
  return true;
}
function piecePanel30homes(H, kind, idx) {
  const s = st30homes(), k = kind === 'f' ? ((s.f[H.id] || [])[idx] || [])[0] : (s.w[H.id] || {})[idx], p = PIECE30homes[k]; if (!p || !s.own[H.id]) return false;
  openPanel('<h2>' + esc30homes(p.n.toUpperCase()) + '</h2><p>' + esc30homes(p.d) + '</p><button class="btn" id="h30m" style="min-height:48px">MOVE IT</button><button class="btn alt" id="h30s" style="min-height:48px">SELL IT BACK (+$' + Math.floor(p.p * SELL30homes) + ')</button><button class="btn alt" id="h30x" style="min-height:48px">CLOSE</button>');
  $('h30m').onclick = () => { try { closePanel(); moveStart30homes(H.id, kind, idx); } catch (e) { err30homes('move', e); } };
  $('h30s').onclick = () => { try { closePanel(); sell30homes(H.id, kind, idx); } catch (e) { err30homes('sell', e); } };
  $('h30x').onclick = () => closePanel(); return true;
}
function sell30homes(id, kind, idx) {
  const s = st30homes(); if (!s.own[id]) return false; let k;
  if (kind === 'f') { const a = s.f[id] || []; if (!a[idx]) return false; k = a[idx][0]; a.splice(idx, 1); } else { const w = s.w[id] || {}; if (!w[idx]) return false; k = w[idx]; delete w[idx]; }
  const p = PIECE30homes[k], back = p ? Math.floor(p.p * SELL30homes) : 0; if (back) addCoins(back); M30homes.sells++; save();
  const R = IN7.rooms[id]; if (R) furnish30homes(R); try { SFX.coin(); } catch (e) { }
  toast('SOLD BACK: ' + (p ? p.n.toUpperCase() : '?') + ' +$' + back, 1.6); return true;
}

// ---------- placing: a ghost of the piece on the grid ----------
const PL30homes = { on: false, H: null, R: null, p: null, mode: '', kind: 'f', idx: -1, i: 0, j: 0, r: 0, slot: 0, why: '', ghost: null, plate: null, txt: null, ax: 0, az: 0, dx: 0, dz: 0, rep: 0, wantRot: false, wantOk: false, wantX: false, pad: [true, true, true], it: null, okMat: null, noMat: null };
const HUD30homes = { el: null, tip: null, nm: null, why: null };
function hud30homes() {
  if (HUD30homes.el) return HUD30homes;
  const st = document.createElement('style');
  st.textContent = '#hud30homes{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);width:min(380px,94vw);text-align:center;font-weight:800;font-size:14px;z-index:11}' +
    'body.phone #hud30homes{top:calc(164px + env(safe-area-inset-top))}#hud30homes .nm{font-size:16px;color:#ffd866}#hud30homes .why{min-height:18px;color:#ff9a8a;font-size:13px}#hud30homes .bt{display:flex;gap:8px;justify-content:center;margin-top:6px}' +
    '#hud30homes button{pointer-events:auto;flex:1;min-height:48px;min-width:88px;padding:8px 6px;font-size:15px;font-weight:800;border-radius:12px;border:none;background:#3a4258;color:#fff;font-family:inherit}#hud30homes button.go{background:#ffd866;color:#222}' +
    '@media (orientation:landscape){body.phone #hud30homes{top:calc(6px + env(safe-area-inset-top));width:min(380px,46vw)}}';
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'hud30homes'; el.className = 'pill hide';
  el.innerHTML = '<div class="nm"></div><div class="why"></div><div class="tip"></div><div class="bt"><button id="b30homesR" type="button">TURN</button><button id="b30homesO" type="button" class="go">PLACE</button><button id="b30homesX" type="button">CANCEL</button></div>';
  ($('hud') || document.body).appendChild(el);
  HUD30homes.el = el; HUD30homes.nm = el.querySelector('.nm'); HUD30homes.why = el.querySelector('.why'); HUD30homes.tip = el.querySelector('.tip');
  const bind = (id, f) => { const b = el.querySelector('#' + id), h = e => { try { if (e) { e.preventDefault(); e.stopPropagation(); } if (PL30homes.on) PL30homes[f] = true; } catch (er) { err30homes('hud', er); } }; b.addEventListener('click', h); b.addEventListener('touchstart', h, { passive: false }); };
  bind('b30homesR', 'wantRot'); bind('b30homesO', 'wantOk'); bind('b30homesX', 'wantX');
  return HUD30homes;
}
function placeBegin30homes(H, R, p, mode, kind, idx) {
  const L = PL30homes; if (L.on) placeEnd30homes();
  L.on = true; L.H = H; L.R = R; L.p = p; L.mode = mode; L.kind = kind; L.idx = idx; L.wantRot = L.wantOk = L.wantX = false; L.dx = L.dz = 0; L.rep = 0; L.pad = [true, true, true];
  if (!L.okMat) { L.okMat = new THREE.MeshBasicMaterial({ color: 0x5aff7a, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }); L.noMat = new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }); }
  L.ghost = new THREE.Mesh(pieceGeo30homes(p.k), vcm23()); L.ghost.userData.noOutline = true; R.g.add(L.ghost);
  L.plate = new THREE.Mesh(geo30homes().plane, L.okMat); L.plate.userData.noOutline = true; R.g.add(L.plate);
  L.txt = null; if (p.text) { const [tg, tm] = pieceText30homes(p.k); L.txt = new THREE.Mesh(tg, tm); R.g.add(L.txt); }
  const H_ = hud30homes(); H_.el.classList.remove('hide'); H_.nm.textContent = (mode === 'move' ? 'MOVING: ' : 'PLACING: ') + p.n.toUpperCase() + (mode === 'buy' ? ' ($' + price30homes(H.id, p) + ')' : '');
  const pad = typeof PAD22 !== 'undefined' && PAD22.on;
  H_.tip.textContent = p.wall ? (pad ? 'Stick: next wall spot • A: hang • B: cancel' : IS_TOUCH ? 'Stick left/right: next wall spot' : 'A/D: next wall spot • E: hang • Esc: cancel') : (pad ? 'Stick: move • X: turn • A: place • B: cancel' : IS_TOUCH ? 'Stick: move it one square at a time' : 'WASD: move • R: turn • E: place • Esc: cancel');
  placeShow30homes();
}
function placeStart30homes(id, k) {
  const H = HOME30homes[id], p = PIECE30homes[k], R = IN7.room; const s = st30homes();
  if (!H || !p || !s.own[id] || !R || R.home30homes !== H || busy30homes()) return false;
  const [nf, nw] = count30homes(id);
  if (p.wall) { const SL = slots30homes(R), w = s.w[id] || {}; let f = -1; for (let i = 0; i < SL.length; i++) if (!w[i]) { f = i; break; } if (f < 0) { toast('The walls are full.', 1.4); return false; } placeBegin30homes(H, R, p, 'buy', 'w', -1); PL30homes.slot = f; }
  else { if (nf >= MAXF30homes) { toast('The floor is full. Even for you.', 1.6); return false; } placeBegin30homes(H, R, p, 'buy', 'f', -1); const L = PL30homes; L.r = 0; const [fw, fd] = dims30homes(p, 0); L.i = clamp(((gw30homes(R) - fw) / 2) | 0, 0, gw30homes(R) - fw); L.j = clamp(((gd30homes(R) - fd) / 2) | 0, 0, gd30homes(R) - fd); placeNudge30homes(); }
  placeShow30homes(); return true;
}
function moveStart30homes(id, kind, idx) {
  const H = HOME30homes[id], R = IN7.room, s = st30homes(); if (!H || !s.own[id] || !R || R.home30homes !== H || busy30homes()) return false;
  if (kind === 'f') { const e = (s.f[id] || [])[idx], p = e && PIECE30homes[e[0]]; if (!p) return false; placeBegin30homes(H, R, p, 'move', 'f', idx); const L = PL30homes; L.i = e[1]; L.j = e[2]; L.r = e[3]; }
  else { const k = (s.w[id] || {})[idx], p = PIECE30homes[k]; if (!p) return false; placeBegin30homes(H, R, p, 'move', 'w', idx); PL30homes.slot = idx; }
  placeShow30homes(); return true;
}
// a new piece starts on the nearest square where it fits, so the first thing you see is green
function placeNudge30homes() {
  const L = PL30homes, R = L.R, GW = gw30homes(R), GD = gd30homes(R); if (!canPlace30homes(R, L.H.id, L.p, L.i, L.j, L.r, -1)) return;
  let best = null, bd = 1e9; const [fw, fd] = dims30homes(L.p, L.r);
  for (let j = 0; j + fd <= GD; j++) for (let i = 0; i + fw <= GW; i++) { const d = (i - L.i) * (i - L.i) + (j - L.j) * (j - L.j); if (d < bd && !canPlace30homes(R, L.H.id, L.p, i, j, L.r, -1)) { bd = d; best = [i, j]; } }
  if (best) { L.i = best[0]; L.j = best[1]; }
}
function placeWhy30homes() {
  const L = PL30homes, s = st30homes();
  if (L.kind === 'w') { const w = s.w[L.H.id] || {}; return w[L.slot] && !(L.mode === 'move' && L.slot === L.idx) ? 'Something already hangs there.' : ''; }
  return canPlace30homes(L.R, L.H.id, L.p, L.i, L.j, L.r, L.mode === 'move' ? L.idx : -1);
}
function placeShow30homes() {
  const L = PL30homes, R = L.R; if (!L.on) return; L.why = placeWhy30homes();
  if (L.kind === 'w') { const sl = slots30homes(R)[L.slot]; L.ghost.position.set(sl.x + Math.sin(sl.ry) * 0.03, sl.y, sl.z + Math.cos(sl.ry) * 0.03); L.ghost.rotation.set(0, sl.ry, 0); L.plate.rotation.set(0, sl.ry, 0); L.plate.scale.set(1.8, 1.4, 1); L.plate.position.set(sl.x + Math.sin(sl.ry) * 0.3, sl.y, sl.z + Math.cos(sl.ry) * 0.3);
    if (L.txt) { L.txt.position.set(sl.x + Math.sin(sl.ry) * 0.13, sl.y, sl.z + Math.cos(sl.ry) * 0.13); L.txt.rotation.y = sl.ry; } }
  else { const [fw, fd] = dims30homes(L.p, L.r), x = cx30homes(R, L.i, fw), z = cz30homes(R, L.j, fd); L.ghost.position.set(x, L.p.rug ? 0.05 : 0.12, z); L.ghost.rotation.set(0, L.r * Math.PI / 2, 0); L.plate.rotation.set(-Math.PI / 2, 0, 0); L.plate.scale.set(fw, fd, 1); L.plate.position.set(x, 0.09, z); }
  L.plate.material = L.why ? L.noMat : L.okMat; if (HUD30homes.why) HUD30homes.why.textContent = L.why;
}
function placeStep30homes(dx, dz) {
  const L = PL30homes; if (!L.on) return;
  if (L.kind === 'w') { const SL = slots30homes(L.R), n = SL.length, d = dx || -dz; if (d) L.slot = (L.slot + (d > 0 ? 1 : n - 1)) % n; }
  else { const [fw, fd] = dims30homes(L.p, L.r); L.i = clamp(L.i + dx, 0, gw30homes(L.R) - fw); L.j = clamp(L.j + dz, 0, gd30homes(L.R) - fd); }
  placeShow30homes();
}
function placeRot30homes() { const L = PL30homes; if (!L.on || L.kind === 'w') return; L.r = (L.r + 1) % 4; const [fw, fd] = dims30homes(L.p, L.r); L.i = clamp(L.i, 0, gw30homes(L.R) - fw); L.j = clamp(L.j, 0, gd30homes(L.R) - fd); try { tone(520, 0.05, 'square', 0.05); } catch (e) { } placeShow30homes(); }
function placeEnd30homes() {
  const L = PL30homes; if (!L.on) return; L.on = false;
  for (const o of [L.ghost, L.plate, L.txt]) if (o && o.parent) o.parent.remove(o); L.ghost = L.plate = L.txt = null;
  if (HUD30homes.el) HUD30homes.el.classList.add('hide');
}
function placeCancel30homes() { if (!PL30homes.on) return; const mv = PL30homes.mode === 'move'; placeEnd30homes(); M30homes.cancels++; toast(mv ? 'It stays where it was.' : 'Never mind. Nothing bought.', 1.4); }
function placeConfirm30homes() {
  const L = PL30homes; if (!L.on) return false; const s = st30homes(), id = L.H.id, p = L.p;
  if (busy30homes() || !s.own[id]) { placeCancel30homes(); return false; }
  L.why = placeWhy30homes(); if (L.why) { toast(L.why, 1.4); try { SFX.fail(); } catch (e) { } placeShow30homes(); return false; }
  if (L.mode === 'buy') { const pr = price30homes(id, p); if (!(S.coins >= pr)) { toast('You are $' + (pr - S.coins) + ' short.', 1.5); placeEnd30homes(); return false; } S.coins -= pr; M30homes.places++; } else M30homes.moves++;
  if (L.kind === 'w') { const w = s.w[id] = s.w[id] || {}; if (L.mode === 'move') delete w[L.idx]; w[L.slot] = p.k; }
  else { const a = s.f[id] = s.f[id] || []; if (L.mode === 'move') a[L.idx] = [p.k, L.i, L.j, L.r]; else a.push([p.k, L.i, L.j, L.r]); }
  const R = L.R, buy = L.mode === 'buy', t0 = cosyLast30homes[id] | 0; placeEnd30homes(); furnish30homes(R); save(); try { SFX.coin(); } catch (e) { }
  const c = cosy30homes(id); cosyLast30homes[id] = c.tier;
  toast((buy ? 'PLACED: ' : 'MOVED: ') + p.n.toUpperCase() + '\nCoziness ' + c.score + (c.tier > t0 ? ' — NOW: ' + c.name + '!' : ' (' + c.name + ')'), c.tier > t0 ? 2.6 : 1.6);
  return true;
}
const cosyLast30homes = {};
function placeTick30homes(dt) {
  const L = PL30homes; if (!L.on) return;
  if (IN7.room !== L.R || busy30homes() || !P.onFoot) { placeEnd30homes(); return; }
  if (mode !== 'play') return;
  if (L.wantX) { L.wantX = false; placeCancel30homes(); return; }
  if (L.wantRot) { L.wantRot = false; placeRot30homes(); }
  if (L.wantOk) { L.wantOk = false; placeConfirm30homes(); if (!L.on) return; }
  const dx = L.ax > 0.5 ? 1 : L.ax < -0.5 ? -1 : 0, dz = L.az > 0.5 ? 1 : L.az < -0.5 ? -1 : 0;
  if (dx !== L.dx || dz !== L.dz) { L.dx = dx; L.dz = dz; L.rep = 0.3; if (dx || dz) placeStep30homes(dx, dz); }
  else if (dx || dz) { L.rep -= dt; if (L.rep <= 0) { L.rep = 0.13; placeStep30homes(dx, dz); } }
  if (L.plate) L.plate.material.opacity = 0.35 + Math.abs(Math.sin(T * 5)) * 0.2;
}

// ---------- friends who drop in (r29_social), the mailbox ----------
const VLINES30homes = {
  vern: ['I am reviewing your home. Two stars. The chair gets three. Do not tell the chair.', 'You have furniture. I sat on it. That is the review.'],
  june: ['I brought zucchini. It is on your table now. That was not a question.', 'No incident reports about this house. I checked. Twice. Sitting down.'],
  kael: ['I counted your furniture. I will not say the number. It is in the file.', 'I signed your visitor log. You do not have one. I started one.'],
  glenn: ['A constituent, at home! I declare this house open. It was open. I declare it more open.', 'Next question. No. I am sitting. There are no questions when I am sitting.'],
  brick: ["Bro. Nice place. I've got a guy for the gutters. The guy is me. Half up front.", 'Bro, this chair? I could sell you this chair. You own it. I could still sell it to you.'],
  mort: ['Hello, meat. I know how this house ends. Not soon. Sit.', 'A minute spent sitting is still a minute. I checked the jar.'],
  todd: ['I am off duty. This is a social visit. I measured your lawn anyway.', 'Halt. No. That is a lamp. Carry on, lamp.'],
  will: ['This is nice. Is this layout shipped, or still in review? Ship it.', 'I approved your couch. I did not read it. That is trust.'],
  erin: ['Nice and steady. Your plant needed water. I already did it.', 'You walked on the rug. That is what the rug is for. Good.'],
  marcus: ["All gas, bro. Your pipes sound great. I listened. Through the wall. That's the job.", "Bro, nice jar spot over there. For a jar. I'm just saying."],
  derek: ['Yep. Found the house in one try.', 'Good driveway. I looked at it. One look.'],
  bottie: ['HOME DETECTED. COZINESS: HIGH. I AM SITTING. THIS IS MY SITTING.', 'CLANK. YOUR LAMP AND I HAVE A LOT IN COMMON.'],
  hank: ['Evening. Wiped my boots. Twice. Good road up to this place.', 'Wrote your house in the log. "House." Underlined it.'],
  pappy: ['In my day a house was a tent. This is a good tent. Got any bread?', 'Sit. No. I am sitting. You stand. Good.'],
  trish: ['Oh thank goodness, a chair. Up since four. I am not asleep. Do not check.', 'This is the first quiet room I have been in since four.'],
  zeke: ['Nice place. Does it compile? Houses do not compile. This one feels like it compiles.', 'I filed a bug on your door. It opened. Closing as "works on my machine".'],
};
const VRIG30homes = {};
const VIS30homes = { id: null, rig: null, R: null, x: 0, z: 0, y: 0, said: false, tick: null, force: null };
function visitorLeave30homes() { const V = VIS30homes; if (!V.rig) return; try { if (V.rig.root.parent) V.rig.root.parent.remove(V.rig.root); if (V.R && V.tick) { const i = V.R.tick.indexOf(V.tick); if (i >= 0) V.R.tick.splice(i, 1); } } catch (e) { err30homes('leave', e); } V.rig = null; V.id = null; V.R = null; V.tick = null; }
function friends30homes() { const out = []; if (typeof relGet29social !== 'function') return out; let star = null; try { star = LV().star; } catch (e) { } for (const id in VLINES30homes) { if (id === star || !CAST[id] || !NPCS[id]) continue; if (relGet29social(id) >= 35) out.push(id); } return out; }
function visitorTry30homes(R, force) {
  const H = R.home30homes, s = st30homes(); if (!H || !s.own[H.id] || VIS30homes.rig) return false;
  if (cosy30homes(H.id).tier < 2) return false;
  const fr = force ? [force] : friends30homes(); if (!fr.length) return false;
  if (!force && (s.hrs - s.vis < 3 || Math.random() > 0.4)) return false;
  const seats = (s.f[H.id] || []).filter(e => PIECE30homes[e[0]] && PIECE30homes[e[0]].sit); if (!seats.length) return false;
  const e = seats[(Math.random() * seats.length) | 0], p = PIECE30homes[e[0]], [fw, fd] = dims30homes(p, e[3]), id = fr[(Math.random() * fr.length) | 0];
  const V = VIS30homes, rig = VRIG30homes[id] || (VRIG30homes[id] = rigFor(id)); V.id = id; V.rig = rig; V.R = R; V.x = cx30homes(R, e[1], fw); V.z = cz30homes(R, e[2], fd); V.y = p.sit - 0.68; V.said = false;
  rig.root.position.set(V.x, V.y, V.z); rig.root.rotation.y = e[3] * Math.PI / 2; R.g.add(rig.root);
  V.tick = dt => { try { animRig(rig, dt, 0, T); rig.root.position.set(V.x, V.y, V.z); if (rig.legL && rig.legR) { rig.legL.rotation.x = -1.45; rig.legR.rotation.x = -1.45; } } catch (er) { err30homes('visitor', er); } };
  R.tick.push(V.tick); s.vis = s.hrs; M30homes.visits++;
  return true;
}
function visitorTalk30homes() {
  const V = VIS30homes; if (!V.rig) return; const first = !V.said; V.said = true;
  if (first && typeof relBump29social === 'function') { try { relBump29social(V.id, 2, 'had them over'); } catch (e) { } }
  try { rigAct(V.rig, 'talk', 1.5); } catch (e) { }
  talk([[V.id, pick(VLINES30homes[V.id])]].concat(first ? [['you', '(They let themselves in. You had them over, apparently. It went well.)']] : []));
}
const MAIL30homes = ['A flyer. "CURRENT RESIDENT: THE DOME REMAINS TEMPORARY." It is laminated.', 'A menu for a restaurant that is a gas station. Two items are circled. Both are "ice".', 'A letter addressed to the previous owner. There was no previous owner. You put it back.', 'A coupon: one free recount. Results may not vary.', 'A postcard of Wending Lake. On the back: "Still mine. - L."', 'Nothing. The flag was up. The flag is decorative.', 'A catalog for the catalog. To order the catalog, see the catalog.', 'A notice: your lawn has been measured. No further action. For now.'];
function mail30homes(H) { const s = st30homes(); const line = MAIL30homes[s.mail % MAIL30homes.length]; s.mail++; talk([['you', line]]); }

// ---------- state changes, per frame ----------
const CUR30homes = { S: null, R: null, foot: true, time: null, matFix: false, near: null };
function parkCheck30homes() {
  if (!car) return; const s = st30homes();
  for (const H of HOMES30homes) { if (!H.alive || !s.own[H.id]) continue; const D = H.driveR; if (car.x > D.x0 - 0.6 && car.x < D.x1 + 0.6 && car.z > D.z0 - 0.6 && car.z < D.z1 + 0.6) { if (s.park !== H.id) { s.park = H.id; save(); } M30homes.parks++; toast('PARKED AT ' + H.addr.toUpperCase() + '\nIt will be here.', 1.8); return; } }
}
function roomChange30homes(R) {
  const prev = CUR30homes.R; CUR30homes.R = R;
  if (prev && prev.home30homes) { visitorLeave30homes(); if (PL30homes.on) placeEnd30homes(); }
  if (R && R.home30homes) { furnish30homes(R); cosyLast30homes[R.home30homes.id] = cosy30homes(R.home30homes.id).tier; if (owned30homes(R.home30homes.id)) visitorTry30homes(R, VIS30homes.force); }
}
function tick30homes(dt) {
  if (CUR30homes.S !== S) { CUR30homes.S = S; CUR30homes.time = null; st30homes(); if (PL30homes.on) placeEnd30homes(); visitorLeave30homes(); refresh30homes(); for (const H of HOMES30homes) { const R = IN7.rooms[H.id]; if (R) R.sig30homes = null; } if (IN7.room && IN7.room.home30homes) furnish30homes(IN7.room); }
  const s = S.r30homes;
  if (s) { if (CUR30homes.time === null) CUR30homes.time = S.time; const d = (S.time - CUR30homes.time + 24) % 24; CUR30homes.time = S.time; if (d > 0 && d < 0.05) s.hrs += d; } // game hours actually played (sleeping does not count)
  if (IN7.room !== CUR30homes.R) roomChange30homes(IN7.room);
  if (PL30homes.on) placeTick30homes(dt);
  if (P.onFoot !== CUR30homes.foot) { if (P.onFoot && !CUR30homes.foot && !IN7.room) parkCheck30homes(); CUR30homes.foot = P.onFoot; }
  if (!CUR30homes.matFix && IN7.mats.length) { CUR30homes.matFix = true; const m = IN7.mats.find(q => q.key === 'homelake'); if (m && m.ring && m.ring.parent) m.ring.parent.position.y = 0.1; }
}

// ---------- hooks ----------
try { hud30homes(); } catch (e) { err30homes('hud', e); }
try { const _bw30homes = buildWorld; buildWorld = function () { const r = _bw30homes.apply(this, arguments); try { register30homes(); } catch (e) { err30homes('register', e); } return r; }; } catch (e) { err30homes('hook buildWorld', e); }
try { const _bc30homes = buildCollectibles; buildCollectibles = function () { const r = _bc30homes.apply(this, arguments); try { exterior30homes(); } catch (e) { err30homes('exterior', e); } return r; }; } catch (e) { err30homes('hook buildCollectibles', e); }
try { const _bmi30homes = buildMapImage; buildMapImage = function () { const r = _bmi30homes.apply(this, arguments); try { mapDraw30homes(); } catch (e) { err30homes('map2', e); } return r; }; } catch (e) { err30homes('hook buildMapImage', e); }
try {
  const _ia30homes = interactables;
  interactables = function () {
    const L = _ia30homes.apply(this, arguments);
    try {
      const Pl = PL30homes;
      if (Pl.on) { const it = Pl.it || (Pl.it = { x: 0, z: 0, r: 4, label: '', go: () => { try { placeConfirm30homes(); } catch (e) { err30homes('confirm', e); } } }); it.x = P.x; it.z = P.z; it.label = Pl.p.wall ? 'HANG IT HERE' : 'PUT IT DOWN HERE'; return [it]; }
      const R = IN7.room;
      if (R) { if (R.home30homes && owned30homes(R.home30homes.id)) { for (const it of R.its30homes) L.push(it); const V = VIS30homes; if (V.rig && V.R === R) { const it = V.it || (V.it = { x: 0, z: 0, r: 2.2, label: '', go: () => { try { visitorTalk30homes(); } catch (e) { err30homes('vtalk', e); } } }); it.x = R.cx + V.x; it.z = R.cz + V.z + 0.9; it.label = 'TALK: ' + ((CAST[V.id] && CAST[V.id].name) || V.id).toUpperCase() + ' (VISITING)'; L.push(it); } } return L; }
      if (busy30homes()) return L;
      const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
      for (const H of HOMES30homes) { if (!H.alive || Math.abs(px - H.cx) > 40 || Math.abs(pz - H.cz) > 40) continue; const own = owned30homes(H.id);
        const a = H.itSign || (H.itSign = { x: H.signW[0] + H.nx * 1.1, z: H.signW[1] + H.nz * 1.1, r: 2.6, label: '', go: () => { try { listing30homes(H); } catch (e) { err30homes('listing', e); } } });
        a.label = own ? 'HOME: ' + H.addr.toUpperCase() + ' (TRAVEL / CAR)' : 'FOR SALE: ' + H.addr.toUpperCase() + ' ($' + H.price + ')'; L.push(a);
        if (own && P.onFoot) L.push(H.itMail || (H.itMail = { x: H.mailW[0] + H.nx * 0.9, z: H.mailW[1] + H.nz * 0.9, r: 1.8, label: 'CHECK THE MAIL', go: () => { try { mail30homes(H); } catch (e) { err30homes('mail', e); } } })); }
    } catch (e) { err30homes('interact', e); }
    return L;
  };
} catch (e) { err30homes('hook interactables', e); }
try {
  const _ri30homes = readInput;
  readInput = function () {
    const r = _ri30homes.apply(this, arguments);
    try {
      const L = PL30homes; if (L.on && mode === 'play') {
        if (inp.menuP) { L.wantX = true; inp.menuP = false; }
        const gp = typeof pad22 === 'function' ? pad22() : null;
        if (gp) { const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), a = b(0), bb = b(1), x = b(2); if (a && !L.pad[0]) inp.actP = true; if (bb && !L.pad[1]) L.wantX = true; if (x && !L.pad[2]) L.wantRot = true; L.pad[0] = a; L.pad[1] = bb; L.pad[2] = x; } else { L.pad[0] = L.pad[1] = L.pad[2] = false; }
        L.ax = clamp(inp.mx || 0, -1, 1); L.az = clamp(inp.mz || 0, -1, 1); inp.mx = 0; inp.mz = 0; inp.hand = false; inp.mapP = false; inp.ledgerP = false; inp.photoP = false; inp.camP = false;
      }
    } catch (e) { err30homes('readInput', e); }
    return r;
  };
  window.addEventListener('keydown', e => { try { if (PL30homes.on && !e.repeat && e.code === 'KeyR') PL30homes.wantRot = true; } catch (er) { } });
} catch (e) { err30homes('hook readInput', e); }
try {
  const _uf30homes = updateFoot;
  updateFoot = function (dt, t) {
    const on = PL30homes.on; let x0 = 0, z0 = 0; if (on) { inp.jumpP = false; inp.kickP = false; inp.mx = 0; inp.mz = 0; x0 = P.x; z0 = P.z; }
    const r = _uf30homes.apply(this, arguments);
    if (on && PL30homes.on) { try { P.x = x0; P.z = z0; if (P.rig) { P.rig.root.position.x = x0; P.rig.root.position.z = z0; } } catch (e) { err30homes('updateFoot', e); } }
    return r;
  };
} catch (e) { err30homes('hook updateFoot', e); }
try { const _uhr30homes = updateHR; updateHR = function (dt) { const r = _uhr30homes.apply(this, arguments); try { tick30homes(dt); } catch (e) { err30homes('tick', e); try { placeEnd30homes(); } catch (er) { } } return r; }; } catch (e) { err30homes('hook updateHR', e); }
try {
  const _dm30homes = drawMinimap;
  drawMinimap = function () {
    _dm30homes.apply(this, arguments);
    try { if (IN7.room) return; const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, W = mini.width, sc = 1.3; let any = false;
      for (const H of HOMES30homes) { if (!H.alive || Math.abs(H.cx - px) > 110 || Math.abs(H.cz - pz) > 110) continue; if (!any) { any = true; mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc); }
        const own = owned30homes(H.id), x = H.cx - px, z = H.cz - pz; mg.fillStyle = own ? '#3a2a1a' : '#1e4a2a'; mg.beginPath(); mg.arc(x, z, 6, 0, 6.283); mg.fill(); mg.fillStyle = own ? '#ffd866' : '#f4f4f0'; mg.beginPath(); mg.arc(x, z, 3.6, 0, 6.283); mg.fill(); }
      if (any) mg.restore(); } catch (e) { err30homes('minimap', e); }
  };
} catch (e) { err30homes('hook drawMinimap', e); }
// CONTINUE: you wake outside your main home, and the car is on the driveway where you last parked it
try {
  const _sg30homes = startGame;
  startGame = function (fresh) {
    const r = _sg30homes.apply(this, arguments);
    try { if (!fresh && !MS) { const s = S.r30homes, H = mainHome30homes(); if (s && H) { arrive30homes(H); const G = s.park && HOME30homes[s.park]; if (G && G.alive && s.own[G.id] && car) { car.x = G.park[0]; car.z = G.park[1]; car.yaw = G.yaw; car.vx = car.vz = 0; syncCarMesh(car); } } } } catch (e) { err30homes('startGame', e); }
    return r;
  };
} catch (e) { err30homes('hook startGame', e); }
try { const _sm30homes = startMission; startMission = function (m) { try { if (PL30homes.on) placeEnd30homes(); } catch (e) { err30homes('startMission', e); } return _sm30homes.apply(this, arguments); }; } catch (e) { err30homes('hook startMission', e); }

window.__oj30homes = { M30homes, HOMES30homes, HOME30homes, PIECES30homes, PIECE30homes, CATS30homes, TIERS30homes, PL30homes, VIS30homes, HUD30homes, CUR30homes, MAXF30homes, SELL30homes,
  homeOwned30homes, homeDoor30homes, st: () => st30homes(), owned: id => owned30homes(id), listing: id => listing30homes(HOME30homes[id]), buy: id => buy30homes(id), homePanel: (id, inside) => homePanel30homes(HOME30homes[id], inside),
  sleep: id => sleep30homes(id), travel: id => travel30homes(id), setMain: id => setMain30homes(id), carRound: id => carRound30homes(id), catalog: (id, cat) => catalog30homes(HOME30homes[id], cat), piecePanel: (id, k, i) => piecePanel30homes(HOME30homes[id], k, i),
  placeStart: (id, k) => placeStart30homes(id, k), moveStart: (id, kind, i) => moveStart30homes(id, kind, i), placeStep: (dx, dz) => placeStep30homes(dx, dz), placeRot: () => placeRot30homes(), placeConfirm: () => placeConfirm30homes(), placeCancel: () => placeCancel30homes(),
  canPlace: (id, k, i, j, r, skip) => canPlace30homes(IN7.rooms[id] || buildRoom7(id), id, PIECE30homes[k], i, j, r, skip === undefined ? -1 : skip), sell: (id, kind, i) => sell30homes(id, kind, i), cosy: id => cosy30homes(id), price: (id, k) => price30homes(id, PIECE30homes[k]),
  visitorTry: (id, who) => visitorTry30homes(IN7.rooms[id], who), visitorTalk: () => visitorTalk30homes(), friends: () => friends30homes(), mail: id => mail30homes(HOME30homes[id]), refresh: () => refresh30homes(), tris: r => tris30homes(r), pieceGeo: k => pieceGeo30homes(k), slots: id => slots30homes(IN7.rooms[id] || buildRoom7(id)), wallDist: (id, x, z) => wallDist30homes(HOME30homes[id], x, z),
  arrive: id => arrive30homes(HOME30homes[id]),
  dbg: () => ({ camState, IN7, ROOM7_KEYS, ROOMS7, COLL, CIRC, T20: typeof T20 !== 'undefined' ? T20 : null, gH21, world, LANDMARKS, enterRoom7, exitRoom7, buildRoom7, DC, DR, LD, OUTLINES, MAPIMG, inp, keys, touch, T: () => T, car: () => car, setS: f => f(S), M28phone: typeof M28phone !== 'undefined' ? M28phone : null }) };
