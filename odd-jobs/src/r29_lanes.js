// ===== r29_lanes.js (round 25): GUTTER LANES (the bowling alley) and THE PODCAST STUDIO =====
// Two real buildings with walk-in rooms, built with the pass 7 room kit (ROOMS7 / BUILD7 / door mats).
//  - Gutter Lanes, site centre (-289,-99). The reserved rectangle lies across the Dome's rim, so the building straddles it:
//    the east front (door, car park) is inside the Dome, the back is outside, and that is why lane four is closed.
//    Inside: four lanes (three work), ball returns, shoe counter, locals, and a 5-frame bowling game (S.r29lanes.best).
//  - The Podcast Studio, site centre (-289,81). Inside: a booth behind glass, mixing desk, couch, and the "guest spot"
//    on THE LOST & FOUND HOUR (a new local call-in show, hosts Dot and Ray): three callers, three replies each, a rating,
//    a small payout, a Channel Six ticker line, and a cooldown counted in game hours actually played.
//    The recording gear (two mics, mixer, headphones, recorder) are separate named groups with userData.gear29lanes = true.
// Everything is wrapped from here: buildWorld, buildCollectibles, interactables, readInput, updateFoot, updateHR.
const M29lanes = { err: 0, firstErr: '', stage: 0, ext: 0, tris: {}, games: 0, rolls: 0, spots: 0, aborts: 0, built: {} };
function err29lanes(where, e) { M29lanes.err++; if (!M29lanes.firstErr) M29lanes.firstErr = where + ': ' + String(e && e.stack || e).slice(0, 400); }
function st29lanes() { const s = S.r29lanes = S.r29lanes || {}; if (!(s.best >= 0)) s.best = 0; if (!(s.games >= 0)) s.games = 0; if (!(s.spots >= 0)) s.spots = 0; if (!(s.bestRating >= 0)) s.bestRating = 0; if (!(s.clock >= 0)) s.clock = 0; if (!(s.nextSpot >= 0)) s.nextSpot = 0; return s; }

// ---------- sites ----------
const SITE29lanes = {
  gutter: { id: 'gutter', name: 'Gutter Lanes', x: -289, z: -99, door: [-284, -99], color: '#ff7a5a', bx: -293, bz: -99, bw: 18, bd: 22, bh: 5.2 },
  podcast: { id: 'podcast', name: 'The Podcast Studio', x: -289, z: 81, door: [-285, 81], color: '#ffd866', bx: -291, bz: 81, bw: 12, bd: 14, bh: 4.4 },
};
const EXT29lanes = { g: null, onAir: null, glow: null, tip: null, night: null, t: 0 };
const GEO29lanes = {};
function geo29lanes() {
  if (GEO29lanes.pin) return GEO29lanes;
  const pts = [[0.001, 0], [0.16, 0.03], [0.2, 0.32], [0.08, 0.68], [0.11, 0.86], [0.001, 1]].map(p => new THREE.Vector2(p[0], p[1]));
  GEO29lanes.pin = new THREE.LatheGeometry(pts, 6);
  GEO29lanes.ball = new THREE.SphereGeometry(0.5, 8, 6);
  return GEO29lanes;
}
function mesh29lanes(geo, col, x, y, z, s, parent, opts) { const m = new THREE.Mesh(geo, M(col, opts)); m.position.set(x, y, z); m.scale.setScalar(s); m.castShadow = true; if (parent) parent.add(m); return m; }
function sign29lanes(g, lines, w, h, x, y, z, ry, opt) { const s = signMesh(lines, w, h, opt || {}); s.position.set(x, y, z); s.rotation.y = ry || 0; g.add(s); return s; }
function tris29lanes(root) { let n = 0, d = 0; root.traverse(o => { if (!(o.isMesh || o.isSprite) || !o.geometry) return; const g = o.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; d++; }); return [Math.round(n), d]; }

// rooms are never merged by the phone pass (they sit under ROOM7_ROOT), so the still furniture of these two rooms is joined here:
// every plain toon mesh under parent becomes part of one vertex-coloured mesh (two: with and without an ink outline)
function bake29lanes(parent, skip) {
  parent.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(parent.matrixWorld).invert(), m4 = new THREE.Matrix4(), sets = [[], []];
  (function walk(o) {
    if (o !== parent && (skip && skip.has(o) || o.userData.dyn29lanes || o.userData.gear29lanes || o.userData.baked29lanes)) return;
    if (o.isMesh) { const m = o.material; if (m && m.isMeshToonMaterial && !m.transparent && !m.map && !m.vertexColors && !(m.emissive && m.emissive.getHex()) && !o.children.length && !o.userData.isOutline) sets[o.userData.noOutline ? 1 : 0].push(o); return; }
    for (const c of o.children.slice()) walk(c);
  })(parent);
  let made = 0;
  sets.forEach((list, k) => {
    if (!list.length) return; const parts = []; let n = 0;
    for (const o of list) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); m4.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(m4); parts.push([g, o.material.color]); n += g.attributes.position.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let off = 0;
    for (const [g, c] of parts) { const cnt = g.attributes.position.count; pos.set(g.attributes.position.array, off * 3); nor.set(g.attributes.normal.array, off * 3); for (let i = 0; i < cnt; i++) { col[(off + i) * 3] = c.r; col[(off + i) * 3 + 1] = c.g; col[(off + i) * 3 + 2] = c.b; } off += cnt; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere(); geo.computeBoundingBox();
    const mm = new THREE.Mesh(geo, M(0xffffff, { vertexColors: true })); mm.castShadow = true; mm.receiveShadow = true; mm.userData.baked29lanes = true; if (k) mm.userData.noOutline = true;
    for (const o of list) if (o.parent) o.parent.remove(o);
    parent.add(mm); made++; M29lanes.baked = (M29lanes.baked || 0) + list.length;
  });
  return made;
}
// the cast rigs come with their own ink outlines; the room pass would add a second set on top
function lean29lanes(r) { r.root.traverse(o => { if (o.isMesh && !o.userData.isOutline && o.children.some(c => c.userData.isOutline)) o.userData.noOutline = true; }); return r; }
// step 1 (inside buildWorld, before the map image and the terrain are made): landmark, collision, flat ground
function register29lanes() {
  for (const k in SITE29lanes) { const s = SITE29lanes[k];
    landmark(s.id, s.name, 'MB', s.x, s.z, s.door, s.color);
    addColl(s.bx, s.bz, s.bw, s.bd); }
  if (typeof T20 !== 'undefined' && T20.lots) {
    T20.lots.push({ x0: -284, x1: -274.5, z0: -106, z1: -86.5, park: true, r29: 'lanes' });
    T20.lots.push({ x0: -285, x1: -275, z0: 76.5, z1: 85.5, park: true, r29: 'lanes' });
  }
  CIRC.push({ x: -275.2, z: -87.6, r: 0.25, r29: 'lanes' }); // car park sign post
  CIRC.push({ x: -283.6, z: 77.2, r: 0.4, r29: 'lanes' });   // sandwich board
  M29lanes.stage = 1;
}
// step 2 (inside buildCollectibles, after the terrain): the two exteriors
function exterior29lanes() {
  const G = geo29lanes(), g = new THREE.Group(); g.userData.r29 = 'lanes'; world.add(g); EXT29lanes.g = g;
  const E = Math.PI / 2; // signs on an east wall face +x
  // ----- Gutter Lanes: low and wide, cream with a teal base and a red fascia -----
  {
    const s = SITE29lanes.gutter, x = s.bx, z = s.bz, fx = x + s.bw / 2; // fx: the east face
    box(s.bw, s.bh, s.bd, 0xe8dcc0, x, s.bh / 2, z, g); box(s.bw + 0.2, 0.9, s.bd + 0.2, 0x2a6a7a, x, 0.45, z, g);
    box(s.bw + 0.8, 0.5, s.bd + 0.8, 0x3a3a44, x, s.bh + 0.25, z, g);
    box(0.3, 1.5, s.bd + 0.3, 0xc03030, fx + 0.06, 4.25, z, g);
    sign29lanes(g, ['GUTTER LANES'], 11, 1.3, fx + 0.23, 4.25, z, E, { bg: '#c03030', fg: '#fff8e0', border: false });
    // glass doors under a red awning that carries the town's verdict
    box(0.16, 2.9, 2.8, 0x2a2a34, fx + 0.05, 1.45, z, g); box(0.1, 2.5, 1.15, WIN_MAT, fx + 0.12, 1.4, z - 0.62, g); box(0.1, 2.5, 1.15, WIN_MAT, fx + 0.12, 1.4, z + 0.62, g);
    box(1.9, 0.28, 4.4, 0xc03030, fx + 0.95, 3.2, z, g); box(0.1, 3.1, 0.1, 0x8a8a90, fx + 1.75, 1.55, z - 2.0, g); box(0.1, 3.1, 0.1, 0x8a8a90, fx + 1.75, 1.55, z + 2.0, g);
    sign29lanes(g, [(typeof SHOP_TAG !== 'undefined' && SHOP_TAG['Gutter Lanes']) || 'FOUR LANES. THREE WORK.'], 4.2, 0.5, fx + 1.92, 3.2, z, E, { bg: '#fff8e0', fg: '#c03030' });
    for (const wz of [z - 6.4, z + 6.4]) { box(0.14, 1.9, 4.4, WIN_MAT, fx + 0.03, 2.0, wz, g); box(0.2, 0.16, 4.7, 0x2a6a7a, fx + 0.06, 3.02, wz, g); box(0.2, 0.16, 4.7, 0x2a6a7a, fx + 0.06, 0.98, wz, g); }
    sign29lanes(g, ['LEAGUE NIGHT: TUESDAY', 'ALSO THE OTHER DAYS'], 3.2, 0.9, fx + 0.12, 2.0, z + 6.4, E, { bg: '#fff8e0', fg: '#2a6a7a' });
    // the big pin sign on the roof, with a ball beside it
    const py = s.bh + 0.5, px = fx - 2.6;
    box(3.2, 0.4, 6.4, 0x2a6a7a, px, py + 0.2, z, g);
    mesh29lanes(G.pin, 0xf8f4ec, px, py + 0.4, z + 0.9, 6.2, g); const ring = cyl(0.56, 0.3, 0xc03030, px, py + 0.4 + 6.2 * 0.71, z + 0.9, g); ring.userData.noOutline = true;
    cyl(0.75, 0.22, 0xc03030, px, py + 0.4 + 6.2 * 0.6, z + 0.9, g).userData.noOutline = true;
    mesh29lanes(G.ball, 0x26306a, px, py + 0.4 + 1.25, z - 1.7, 2.5, g); for (const [dy, dz] of [[0.5, -0.3], [0.5, 0.2], [0.15, -0.05]]) sph(0.16, 0x10142a, px + 1.12, py + 1.65 + dy, z - 1.7 + dz, g).userData.noOutline = true;
    // car park: asphalt, bays, wheel stops, a driveway across the sidewalk to the road
    box(9, 0.08, 18, 0x44464c, -279, 0.05, -96, g).userData.noOutline = true; box(9.4, 0.1, 5, 0x4a4c52, -270.2, 0.11, -93, g).userData.noOutline = true;
    for (const lz of [-87.3, -90, -92.7, -95.4, -102.6, -104.8]) box(4.8, 0.02, 0.14, 0xf0f0e8, -281, 0.1, lz, g).userData.noOutline = true;
    for (const lz of [-88.65, -91.35, -94.05, -103.7]) box(0.3, 0.18, 1.8, 0xd8c040, -283.1, 0.18, lz, g).userData.noOutline = true;
    for (let i = 0; i < 4; i++) box(2.6, 0.02, 0.16, 0xd8c040, -280.6, 0.1, -100.5 + i, g).userData.noOutline = true;
    box(2.3, 0.22, 2.3, 0x8a8a84, -274.9, 0.11, -104.1, g); box(1.9, 0.26, 1.9, 0x5a4030, -274.9, 0.13, -104.1, g).userData.noOutline = true; // the old tree at the corner gets a planter
    cyl(0.07, 2.6, 0x6a6e74, -275.2, 1.3, -87.6, g); sign29lanes(g, ['PARKING FOR BOWLERS', 'AND PEOPLE THINKING ABOUT IT'], 2.0, 0.7, -275.2, 2.3, -87.6, E, { bg: '#fff8e0', fg: '#2a6a7a' });
  }
  // ----- The Podcast Studio: a small brick shopfront that used to fix vacuums -----
  {
    const s = SITE29lanes.podcast, x = s.bx, z = s.bz, fx = x + s.bw / 2;
    box(s.bw, s.bh, s.bd, 0x9a5a48, x, s.bh / 2, z, g); box(s.bw + 0.2, 0.7, s.bd + 0.2, 0x5a3a34, x, 0.35, z, g);
    box(s.bw + 0.6, 0.4, s.bd + 0.6, 0x3a3038, x, s.bh + 0.2, z, g);
    box(0.25, 0.9, s.bd - 0.6, 0x1c2c3a, fx + 0.06, 3.55, z, g);
    sign29lanes(g, ['THE PODCAST STUDIO'], 8.6, 0.72, fx + 0.2, 3.55, z, E, { bg: '#1c2c3a', fg: '#ffd866', border: false });
    box(0.16, 2.8, 2.0, 0x2a3a4a, fx + 0.05, 1.4, z, g); box(0.1, 1.3, 1.3, WIN_MAT, fx + 0.12, 1.95, z, g);
    for (const wz of [z - 4.1, z + 4.1]) { box(0.14, 2.1, 4.2, WIN_MAT, fx + 0.03, 1.85, wz, g); box(0.22, 0.16, 4.5, 0x5a3a34, fx + 0.06, 0.74, wz, g); }
    sign29lanes(g, ['FORMERLY: VACUUM REPAIR'], 3.4, 0.34, fx + 0.12, 1.05, z - 4.1, E, { bg: '#b89080', fg: '#8a5a48', border: false });
    sign29lanes(g, ['THE LOST & FOUND HOUR', 'RECORDED HERE. MOSTLY.'], 3.2, 0.9, fx + 0.12, 1.9, z + 4.1, E, { bg: '#fff8e0', fg: '#1c2c3a' });
    // ON AIR box on the roof edge: dark by day, lit at night (never merged: its materials change)
    const ry = s.bh + 0.4; box(0.12, 0.5, 0.12, 0x2a2a2e, fx - 0.3, ry + 0.25, z - 1.0, g); box(0.12, 0.5, 0.12, 0x2a2a2e, fx - 0.3, ry + 0.25, z + 1.0, g);
    box(0.4, 1.0, 2.8, 0x2a2a2e, fx - 0.3, ry + 1.0, z, g);
    const glow = new THREE.Mesh(geoBox, new THREE.MeshToonMaterial({ color: 0x4a0c0c, gradientMap: TOON_RAMP, emissive: 0xff2010, emissiveIntensity: 0 })); glow.scale.set(0.1, 0.84, 2.6); glow.position.set(fx - 0.12, ry + 1.0, z); g.add(glow);
    const oa = sign29lanes(g, ['ON AIR'], 2.4, 0.72, fx - 0.05, ry + 1.0, z, E, { bg: '#c01010', fg: '#ffffff', border: false });
    for (const o of [glow, oa, oa.children[0]]) { o.userData.noMerge = true; o.userData.noOutline = true; o._nm28 = true; }
    EXT29lanes.onAir = oa; EXT29lanes.glow = glow;
    // antenna mast with a red tip light, and a small dish
    const ax = x - 3.4, az = z + 3.6; box(0.9, 0.3, 0.9, 0x5a5a60, ax, ry + 0.15, az, g); cyl(0.09, 7, 0x8a8e96, ax, ry + 3.5, az, g);
    [[2.0, 4.4], [1.5, 5.3], [1.0, 6.1]].forEach(([w, h]) => { box(w, 0.07, 0.07, 0x8a8e96, ax, ry + h, az, g).userData.noOutline = true; box(0.07, 0.07, w * 0.7, 0x8a8e96, ax, ry + h + 0.2, az, g).userData.noOutline = true; });
    for (const sg of [-1, 1]) { const w = box(0.04, 4.6, 0.04, 0x6a6e74, ax + sg * 1.25, ry + 2.1, az, g); w.rotation.z = sg * 0.55; w.userData.noOutline = true; }
    const tip = new THREE.Mesh(geoSph, new THREE.MeshToonMaterial({ color: 0x8a1010, gradientMap: TOON_RAMP, emissive: 0xff2010, emissiveIntensity: 0 })); tip.scale.setScalar(0.3); tip.position.set(ax, ry + 7.1, az); g.add(tip);
    tip.userData.noMerge = true; tip.userData.noOutline = true; tip._nm28 = true; EXT29lanes.tip = tip;
    const dish = cyl(0.7, 0.1, 0xd8d8dc, x + 2.6, ry + 0.9, z - 4.2, g); dish.rotation.set(0.9, 0, 0.5); cyl(0.05, 0.9, 0x6a6e74, x + 2.6, ry + 0.45, z - 4.2, g);
    // paved forecourt and the sandwich board
    box(10, 0.06, 9, 0xb8b0a0, -280, 0.04, 81, g).userData.noOutline = true;
    for (const sg of [-1, 1]) { const b = box(0.06, 1.1, 0.9, 0x3a3038, -283.6 + sg * 0.2, 0.55, 77.2, g); b.rotation.z = sg * 0.2; }
    sign29lanes(g, ['GUESTS WANTED', 'NO EXPERIENCE', 'SOME PAY'], 0.8, 0.9, -283.34, 0.6, 77.2, E, { bg: '#fff8e0', fg: '#1c2c3a' }).rotateX(-0.2);
  }
  addOutlines(g, false, 1.0);
  const [n, d] = tris29lanes(g); M29lanes.tris.exterior = n; M29lanes.tris.exteriorMeshes = d; M29lanes.ext = 1; M29lanes.stage = 2;
}
function night29lanes() { return S.time > 19.5 || S.time < 6; }
function extTick29lanes(dt) {
  if (!EXT29lanes.onAir) return; EXT29lanes.t -= dt; if (EXT29lanes.t > 0) return; EXT29lanes.t = 0.4;
  const n = night29lanes(), blink = n && (((T * 1.2) | 0) % 2 === 0);
  if (n !== EXT29lanes.night) { EXT29lanes.night = n; EXT29lanes.onAir.material.color.setScalar(n ? 1 : 0.32); EXT29lanes.glow.material.emissiveIntensity = n ? 1.5 : 0; }
  EXT29lanes.tip.material.emissiveIntensity = blink ? 2 : 0;
}

// ---------- rooms ----------
const ATT29lanes = { name: 'SHOE COUNTER', col: '#ff7a5a' }, REG29lanes = { name: 'LEAGUE REGULAR', col: '#8ac8e8' }, WAIT29lanes = { name: 'MAN WAITING FOR A LANE', col: '#c8b060' };
const DOT29lanes = { name: 'DOT', col: '#e89ac0' }, RAY29lanes = { name: 'RAY', col: '#8ad0a8' }, LOU29lanes = { name: 'LOU (PRODUCER)', col: '#d8c080' }, CALL29lanes = { name: 'CALLER', col: '#b8b8c8' };
Object.assign(ROOMS7, {
  gutter: { name: 'Gutter Lanes (inside)', W: 22, D: 18, floor: [0x4a3a5e, 0x54426a], wall: 0x2a6a7a, trim: 0xc03030, bg: 0x0c0a14, keeper: null, amb: [] },
  podcast: { name: 'The Podcast Studio (inside)', W: 16, D: 12, floor: [0x3c3a46, 0x464450], wall: 0x4a3a44, trim: 0xffd866, bg: 0x0a080c, keeper: null, amb: [] },
});
ROOM7_KEYS.push('gutter', 'podcast');

// ===== bowling =====
// lane space: x across the lane (0 = the middle), z down the room (the foul line is at ZF, the head pin at ZH, the pit past ZP)
const BWL29lanes = { ZF: 1.5, ZH: -6.5, ZP: -8.25, HW: 0.85, WALL: 1.12, BR: 0.155, PR: 0.085, DR: 0.15, BM: 4.5, PM: 1.5, KNOCK: 1.1, COST: 4, FRAMES: 5,
  LX: [-8.2, -5.6, -3.0, -0.4], TILT: [-0.5, 0.14, 0.5], NOTE: ['PULLS LEFT', 'MOSTLY STRAIGHT', 'PULLS RIGHT'] };
const BW29lanes = { on: false, lane: 0, phase: '', t: 0, aim: 0, pow: 0, ax: 0, W: null, frame: 0, inFrame: 0, rolls: [], fr: [], wantExit: false, R: null, hudKey: '', padPrev: [false, false], lanes: [], ball: null, lastScore: -1, lastPay: 0, swing: 0 };
function rack29lanes() { const B = BWL29lanes, out = []; for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) out.push([(c - r / 2) * 0.42, B.ZH - r * 0.364]); return out; }
function world29lanes(tilt, mask) { // mask: bit i set = pin i is standing
  const pins = rack29lanes().map(([x, z], i) => ({ x, z, vx: 0, vz: 0, down: false, out: !(mask >> i & 1), ang: 0 }));
  return { tilt, pins, ball: { x: 0, z: 0, vx: 0, vz: 0, gutter: false, gone: true }, t: 0 };
}
function launch29lanes(W, aim, pow) {
  const B = BWL29lanes, b = W.ball; pow = clamp(pow, 0, 1);
  b.x = clamp(aim, -0.78, 0.78); b.z = B.ZF - 0.25; b.vz = -(7 + 9 * pow); b.vx = pow > 0.88 ? rand(-1, 1) * (pow - 0.88) * 9 : 0; b.gutter = false; b.gone = false; W.t = 0;
}
function hit29lanes(a, ma, ra, p, W) { // a: a moving body (ball or pin); p: a pin
  const B = BWL29lanes, rp = p.down ? B.DR : B.PR; let dx = p.x - a.x, dz = p.z - a.z; const d = Math.hypot(dx, dz), R = ra + rp;
  if (d >= R || d < 1e-5) return; let nx = dx / d, nz = dz / d;
  const vr = (a.vx - p.vx) * nx + (a.vz - p.vz) * nz; if (vr <= 0) return;
  if (!p.down) {
    if (ma < B.BM && vr < B.KNOCK) { a.vx -= 1.5 * vr * nx; a.vz -= 1.5 * vr * nz; a.x -= nx * (R - d); a.z -= nz * (R - d); return; } // a slow pin leans on a standing one and stops
    p.down = true; const j = rand(-0.22, 0.22), c = Math.cos(j), s = Math.sin(j), tx = nx * c - nz * s; nz = nx * s + nz * c; nx = tx; // pins are not round: a little scatter
  }
  const e = ma < B.BM ? 0.4 : 0.55, k = (1 + e) * vr / (1 / ma + 1 / B.PM);
  a.vx -= k / ma * nx; a.vz -= k / ma * nz; p.vx += k / B.PM * nx; p.vz += k / B.PM * nz;
  const ov = R - d; a.x -= nx * ov * 0.3; a.z -= nz * ov * 0.3; p.x += nx * ov * 0.7; p.z += nz * ov * 0.7;
  p.ang = Math.atan2(p.vx, p.vz);
}
function step29lanes(W, dt) {
  const B = BWL29lanes, b = W.ball, P_ = W.pins; W.t += dt;
  if (!b.gone) {
    if (!b.gutter) b.vx += W.tilt * dt;
    b.x += b.vx * dt; b.z += b.vz * dt;
    if (!b.gutter && Math.abs(b.x) > B.HW - 0.06) { b.gutter = true; b.x = Math.sign(b.x) * (B.HW + 0.14); b.vx = 0; }
    if (b.z < B.ZP - 0.3) b.gone = true;
  }
  for (let i = 0; i < P_.length; i++) { const p = P_[i]; if (p.out || !p.down) continue;
    const v = Math.hypot(p.vx, p.vz); if (v > 0) { const nv = Math.max(0, v - 8 * dt); p.vx *= nv / v; p.vz *= nv / v; }
    p.x += p.vx * dt; p.z += p.vz * dt;
    if (Math.abs(p.x) > B.WALL - B.DR) { p.x = Math.sign(p.x) * (B.WALL - B.DR); p.vx *= -0.4; }
    if (p.z < B.ZP) p.out = true; }
  if (!b.gone && !b.gutter && b.z < B.ZH + 0.6) for (let i = 0; i < P_.length; i++) if (!P_[i].out) hit29lanes(b, B.BM, B.BR, P_[i], W);
  for (let i = 0; i < P_.length; i++) { const a = P_[i]; if (a.out || !a.down || (a.vx === 0 && a.vz === 0)) continue;
    for (let j = 0; j < P_.length; j++) { if (j === i || P_[j].out) continue; hit29lanes(a, B.PM, B.DR, P_[j], W); } }
}
function settled29lanes(W) { if (!W.ball.gone) return W.t > 6; if (W.t > 6) return true; for (const p of W.pins) if (!p.out && p.down && Math.hypot(p.vx, p.vz) > 0.12) return false; return true; }
function mask29lanes(W) { let m = 0; W.pins.forEach((p, i) => { if (!p.out && !p.down) m |= 1 << i; }); return m; }
function count29lanes(m) { let n = 0; for (let i = 0; i < 10; i++) n += m >> i & 1; return n; }
// the whole roll at once (tests and tuning use this; the game steps the same world frame by frame)
function sim29lanes(aim, pow, tilt, mask) { const W = world29lanes(tilt || 0, mask === undefined ? 1023 : mask); launch29lanes(W, aim, pow); let n = 0; while (!settled29lanes(W) && n++ < 900) step29lanes(W, 1 / 120); const m = mask29lanes(W); return { mask: m, standing: count29lanes(m), gutter: W.ball.gutter }; }
// scoring for a short game: strikes and spares count the next rolls exactly as in a full game; the last frame has the bonus rolls
function score29lanes(rolls, frames) {
  const N = frames || BWL29lanes.FRAMES; let i = 0, t = 0;
  for (let f = 0; f < N && i < rolls.length; f++) {
    if (rolls[i] === 10) { t += 10 + (rolls[i + 1] || 0) + (rolls[i + 2] || 0); i += 1; }
    else if ((rolls[i] || 0) + (rolls[i + 1] || 0) === 10) { t += 10 + (rolls[i + 2] || 0); i += 2; }
    else { t += (rolls[i] || 0) + (rolls[i + 1] || 0); i += 2; }
  }
  return t;
}
function payout29lanes(score) { return score >= 150 ? 60 : score >= 120 ? 25 : score >= 95 ? 12 : score >= 70 ? 6 : 0; }
function marks29lanes(fr) { return fr.map(f => { let s = '', fresh = true, prev = 0; for (const r of f) { if (fresh && r === 10) s += 'X'; else if (!fresh && prev + r === 10) { s += '/'; fresh = true; } else { s += r === 0 ? '-' : r; prev = r; fresh = false; } } return s; }); }
// ----- the HUD strip (score, power meter, a LEAVE button for thumbs) -----
const HUD29lanes = { el: null, txt: null, bar: null, btn: null };
function hud29lanes() {
  if (HUD29lanes.el) return HUD29lanes;
  const st = document.createElement('style');
  st.textContent = '#hud29lanes{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);width:min(380px,92vw);text-align:center;font-weight:800;font-size:14px;z-index:11}' +
    'body.phone #hud29lanes{top:calc(164px + env(safe-area-inset-top))}#hud29lanes .fr{font-size:18px;letter-spacing:1px;color:#ffd866;white-space:pre}#hud29lanes .mt{height:14px;background:rgba(255,255,255,.15);border-radius:7px;margin:6px 0;overflow:hidden}' +
    '#hud29lanes .mt i{display:block;height:100%;width:0;background:linear-gradient(90deg,#5f5,#fd4 70%,#f44)}#hud29lanes button{pointer-events:auto;min-height:44px;min-width:150px;margin-top:6px;padding:8px 14px;font-size:15px;font-weight:800;border-radius:12px;border:none;background:#3a4258;color:#fff;font-family:inherit}' +
    '@media (orientation:landscape){body.phone #hud29lanes{top:calc(6px + env(safe-area-inset-top));width:min(360px,44vw)}}';
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'hud29lanes'; el.className = 'pill hide';
  el.innerHTML = '<div class="hd"></div><div class="fr"></div><div class="mt"><i></i></div><div class="tip"></div><button id="b29lanesX" type="button">LEAVE LANE</button>';
  ($('hud') || document.body).appendChild(el);
  HUD29lanes.el = el; HUD29lanes.hd = el.querySelector('.hd'); HUD29lanes.fr = el.querySelector('.fr'); HUD29lanes.bar = el.querySelector('.mt i'); HUD29lanes.tip = el.querySelector('.tip'); HUD29lanes.btn = el.querySelector('button');
  const leave = e => { try { if (e) { e.preventDefault(); e.stopPropagation(); } if (BW29lanes.on) BW29lanes.wantExit = true; } catch (er) { err29lanes('leave', er); } };
  HUD29lanes.btn.addEventListener('click', leave); HUD29lanes.btn.addEventListener('touchstart', leave, { passive: false });
  return HUD29lanes;
}
function hudDraw29lanes() {
  const H = hud29lanes(), B = BW29lanes, mk = marks29lanes(B.fr), cells = [];
  for (let k = 0; k < BWL29lanes.FRAMES; k++) cells.push((mk[k] || (k === B.frame ? '_' : ' ')).padEnd(k === BWL29lanes.FRAMES - 1 ? 3 : 2, ' '));
  const key = B.lane + '|' + B.frame + '|' + B.rolls.join(',') + '|' + B.phase + '|' + (typeof PAD22 !== 'undefined' && PAD22.on);
  if (key !== B.hudKey) { B.hudKey = key;
    H.hd.textContent = 'GUTTER LANES • LANE ' + (B.lane + 1) + ' (' + BWL29lanes.NOTE[B.lane] + ') • FRAME ' + Math.min(B.frame + 1, BWL29lanes.FRAMES) + '/' + BWL29lanes.FRAMES;
    H.fr.textContent = '[' + cells.join('|') + ']  ' + score29lanes(B.rolls);
    const pad = typeof PAD22 !== 'undefined' && PAD22.on;
    H.tip.textContent = B.phase === 'aim' ? (pad ? 'Stick: aim • A or Y: roll • B: leave' : IS_TOUCH ? 'Stick: aim • ACT: roll (yellow is best, red is wild)' : 'A/D: aim • E: roll (yellow is best, red is wild) • Esc: leave') : B.phase === 'roll' ? '...' : ' '; }
  H.bar.style.width = (B.phase === 'aim' ? Math.round(B.pow * 100) : 0) + '%';
}
// ----- lane furniture and the moving parts (built with the room) -----
function buildLanes29lanes(g, R) {
  const G = geo29lanes(), B = BWL29lanes; BW29lanes.lanes = []; BW29lanes.R = R;
  B.LX.forEach((lx, i) => {
    const len = B.ZF - (B.ZP - 0.4), zc = (B.ZF + B.ZP - 0.4) / 2;
    box(1.7, 0.06, len, i === 3 ? 0xb89a68 : 0xdcae66, lx, 0.04, zc, g).userData.noOutline = true;
    for (const sd of [-1, 1]) box(0.3, 0.04, len, 0x34343c, lx + sd * 1.0, 0.03, zc, g).userData.noOutline = true;
    box(1.7, 0.015, 0.07, 0x1a1a1a, lx, 0.075, B.ZF - 0.04, g).userData.noOutline = true;
    for (let a = -2; a <= 2; a++) { const ar = box(0.07, 0.012, 0.3, 0x8a5a2a, lx + a * 0.3, 0.076, B.ZF - 2.6 - Math.abs(a) * 0.3, g); ar.userData.noOutline = true; }
    box(2.3, 1.3, 0.9, 0xc03030, lx, 2.05, B.ZP - 0.1, g); box(2.3, 1.5, 0.4, 0x16161c, lx, 0.75, B.ZP - 0.55, g).userData.noOutline = true;
    sign29lanes(g, [i === 3 ? '4 ✕' : String(i + 1)], 0.9, 0.7, lx, 2.05, B.ZP + 0.36, 0, { bg: i === 3 ? '#3a3a40' : '#fff8e0', fg: i === 3 ? '#8a8a90' : '#c03030' });
    if (i < 3) {
      const pins = rack29lanes().map(([x, z]) => { const m = mesh29lanes(G.pin, 0xf8f4ec, lx + x, 0.07, z, 0.55, g); m.userData.noOutline = true; m.userData.dyn29lanes = true; m.rotation.order = 'YXZ'; return m; });
      BW29lanes.lanes.push({ lx, pins });
    }
  });
  for (const dx of [-9.5, -6.9, -4.3, -1.7, 0.9]) box(0.3, 0.26, B.ZF - B.ZP + 0.4, 0x7a4a2a, dx, 0.13, (B.ZF + B.ZP - 0.4) / 2, g);
  box(10.8, 0.03, 3.9, 0xc8985a, -4.3, 0.02, B.ZF + 1.95, g).userData.noOutline = true;
  // ball returns between lanes 1-2 and 3-4
  for (const rx of [-6.9, -1.7]) { box(0.55, 0.55, 1.7, 0x2a2a34, rx, 0.28, 4.4, g); box(0.62, 0.1, 1.8, 0xc03030, rx, 0.6, 4.4, g);
    [0x26306a, 0xc03030, 0x2a8a5a].forEach((c, k) => { mesh29lanes(G.ball, c, rx, 0.84, 3.85 + k * 0.48, 0.42, g).userData.noOutline = true; }); R.solids.push([rx - 0.35, rx + 0.35, 3.5, 5.3]); }
  // the ball in play
  const ball = mesh29lanes(G.ball, 0x26306a, 0, 0.26, 0, 0.42, g); ball.visible = false; ball.userData.dyn29lanes = true; BW29lanes.ball = ball;
  // lane four: roped off, because the Dome's rim came down across it
  const lx = B.LX[3];
  for (const sd of [-1, 1]) { cyl(0.06, 1.0, 0xc0a040, lx + sd * 0.95, 0.5, 2.0, g); cyl(0.14, 0.06, 0xc0a040, lx + sd * 0.95, 0.03, 2.0, g).userData.noOutline = true; }
  box(1.9, 0.07, 0.07, 0xc03030, lx, 0.9, 2.0, g).userData.noOutline = true; R.solids.push([lx - 1.05, lx + 1.05, 1.5, 2.2]);
  sign29lanes(g, ['LANE 4 CLOSED', 'THE DOME CAME DOWN ACROSS IT', '(TEMPORARY)'], 1.7, 0.8, lx, 1.5, 2.06, 0, { bg: '#fff8e0', fg: '#c03030' });
  cone(0.2, 0.5, 0xe88020, lx - 0.5, 0.33, 0.6, g);
  const rim = cyl(0.3, 2.9, 0x9aa0a8, lx, 0.3, -4.6, g); rim.rotation.set(0, 0.45, Math.PI / 2);
  const gl = box(2.9, 3.4, 0.08, 0xbfe8ff, lx, 1.9, -4.6, g, { transparent: true, opacity: 0.25 }); gl.rotation.y = 0.45;
  [[0.3, -1.2, 0.4], [-0.4, -2.3, 1.9], [0.1, -6.9, 2.6], [-0.3, -7.3, 0.9], [0.45, -7.0, 4.0]].forEach(([x, z, a]) => { const m = mesh29lanes(G.pin, 0xf8f4ec, lx + x, 0.17, z, 0.55, g); m.userData.noOutline = true; m.rotation.order = 'YXZ'; m.rotation.set(Math.PI / 2, a, 0); });
  const bar = box(1.6, 0.12, 0.12, 0x6a6e74, lx, 0.3, -5.9, g); bar.rotation.y = -0.35;
  // no walking down the lanes
  R.solids.push([-9.7, 1.1, -R.D / 2, B.ZF]);
  [0, 1, 2].forEach(i => { R.spots.push({ lx: B.LX[i], lz: 3.0, r: 1.3, label: 'BOWL: LANE ' + (i + 1) + ' ($' + B.COST + ', ' + B.FRAMES + ' FRAMES)', go: () => bowlStart29lanes(i) });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.75, 20), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(B.LX[i], 0.09, 3.0); g.add(ring); R.rings.push(ring); });
}
function showRack29lanes(lane, W) { // put the pin meshes where the lane world says
  const L = BW29lanes.lanes[lane]; if (!L) return; const rk = W ? null : rack29lanes();
  for (let i = 0; i < 10; i++) { const m = L.pins[i];
    if (!W) { m.visible = true; m.position.set(L.lx + rk[i][0], 0.07, rk[i][1]); m.rotation.set(0, 0, 0); continue; }
    const p = W.pins[i]; m.visible = !p.out; if (p.out) continue;
    m.position.set(L.lx + p.x, p.down ? 0.17 : 0.07, p.z); if (p.down) m.rotation.set(Math.PI / 2, p.ang, 0); else m.rotation.set(0, 0, 0); }
}
function bowlStart29lanes(i) {
  try {
    if (BW29lanes.on) return;
    if (MS) { toast('Finish the job first.', 1.4); return; } if (HR.chase) { toast('Todd is right behind you.', 1.4); return; }
    if (typeof GIG !== 'undefined' && GIG.on) { toast('Finish the gig first.', 1.4); return; }
    if (!IN7.room || IN7.key !== 'gutter' || !BW29lanes.lanes[i]) return;
    const B = BWL29lanes;
    if (S.coins < B.COST) { say(ATT29lanes, 'A game is four dollars. You have fewer dollars than that. The lane can tell.', 2.6); SFX.fail(); return; }
    S.coins -= B.COST; SFX.coin();
    Object.assign(BW29lanes, { on: true, lane: i, phase: 'aim', t: 0, aim: 0, pow: 0, ax: 0, frame: 0, inFrame: 0, rolls: [], fr: [[]], wantExit: false, hudKey: '', W: world29lanes(B.TILT[i], 1023), swing: 0 });
    BW29lanes.padPrev[0] = BW29lanes.padPrev[1] = true; // a held button does not roll or leave on the first frame
    if (mode === 'play') $('talk').classList.add('hide'); // a speech bubble left on screen would switch the phone's floating stick off
    showRack29lanes(i, null); hud29lanes().el.classList.remove('hide'); hudDraw29lanes(); M29lanes.games++;
    toast('LANE ' + (i + 1) + ': ' + B.NOTE[i] + '\n' + B.FRAMES + ' FRAMES', 1.8);
  } catch (e) { err29lanes('bowlStart', e); BW29lanes.on = false; }
}
function bowlStop29lanes(why) {
  const B = BW29lanes; if (!B.on) return; B.on = false; B.phase = ''; B.wantExit = false;
  try { if (B.ball) B.ball.visible = false; showRack29lanes(B.lane, null); if (HUD29lanes.el) HUD29lanes.el.classList.add('hide'); } catch (e) { err29lanes('bowlStop', e); }
  if (why === 'left') { M29lanes.aborts++; toast('YOU LEFT THE LANE\n(no refunds. it says so on the shoes.)', 1.8); }
  else if (why) M29lanes.aborts++;
}
function bowlRoll29lanes() {
  const B = BW29lanes; if (!B.on || B.phase !== 'aim') return;
  launch29lanes(B.W, B.aim, B.pow); B.phase = 'roll'; B.t = 0; B.swing = 0.35; M29lanes.rolls++; tone(110, 0.5, 'sawtooth', 0.05); B.before = count29lanes(mask29lanes(B.W));
}
function bowlEndRoll29lanes() {
  const B = BW29lanes, C = BWL29lanes, m = mask29lanes(B.W), left = count29lanes(m), got = B.before - left, f = B.fr[B.frame];
  B.rolls.push(got); f.push(got); const last = B.frame === C.FRAMES - 1;
  if (B.W.ball.gutter) { toast('GUTTER', 1.0); SFX.fail(); }
  else if (left === 0 && B.before === 10) { toast('STRIKE!', 1.2); SFX.win(); shake(0.2); }
  else if (left === 0) { toast('SPARE!', 1.1); SFX.coin(); }
  else if (got) tone(300 + got * 40, 0.08, 'square', 0.07);
  let done = false, fresh = false;
  if (!last) { if (left === 0 || f.length === 2) { B.frame++; B.fr.push([]); fresh = true; } }
  else { // the last frame: a strike earns two more rolls, a spare one more
    const a = f[0], b = f[1];
    if (f.length === 1) { fresh = a === 10; }
    else if (f.length === 2) { if (a === 10) fresh = b === 10; else if (a + b === 10) fresh = true; else done = true; }
    else done = true;
  }
  if (done) { bowlFinish29lanes(); return; }
  B.W = world29lanes(C.TILT[B.lane], fresh ? 1023 : m); B.phase = 'aim'; B.t = 0; B.pow = 0; showRack29lanes(B.lane, B.W); hudDraw29lanes();
}
function bowlFinish29lanes() {
  const B = BW29lanes, sc = score29lanes(B.rolls), pay = payout29lanes(sc), st = st29lanes();
  st.games++; const rec = sc > st.best; if (rec) st.best = sc; B.lastScore = sc; B.lastPay = pay;
  if (pay) { addCoins(pay); SFX.win(); } else SFX.fail();
  toast('FINAL SCORE: ' + sc + (pay ? '\n+$' + pay : '\n(no prize under 70)') + (rec ? '\nNEW BEST' : ''), 2.8);
  say(ATT29lanes, sc >= 150 ? 'A perfect game. On these lanes. I am going to need you to do it again while I watch.' : sc >= 120 ? 'That is a league score. The league will hear about this. The league is four people.' : sc >= 95 ? 'Good game. The lane helped. Do not tell the lane.' : sc >= 70 ? 'Respectable. That is the word on the certificate. There is no certificate.' : 'The pins send their regards. Most of them are still standing to send them.', 3.2);
  try { if (sc >= 120 && rec) news('GUTTER LANES: NEW HOUSE RECORD OF ' + sc + ' ON LANE ' + (B.lane + 1) + '. LANE FOUR "PROUD, FROM A DISTANCE".'); } catch (e) { err29lanes('news', e); }
  save(); bowlStop29lanes('');
}
function bowlTick29lanes(dt) {
  const B = BW29lanes, C = BWL29lanes; if (!B.on) return;
  if (IN7.room !== B.R || !P.onFoot || MS || HR.chase) { bowlStop29lanes('gone'); return; }
  if (B.wantExit) { bowlStop29lanes('left'); return; }
  B.t += dt; if (B.swing > 0) B.swing -= dt;
  const L = B.lanes[B.lane], lx = L.lx;
  if (B.phase === 'aim') {
    B.aim = clamp(B.aim + B.ax * dt * 1.5, -0.75, 0.75); B.pow = 0.5 - 0.5 * Math.cos(B.t * 3.1);
    B.ball.visible = true; B.ball.position.set(lx + B.aim, 0.85, C.ZF + 0.3);
  } else if (B.phase === 'roll') {
    let left = dt; while (left > 1e-6) { const h = Math.min(left, 1 / 120); step29lanes(B.W, h); left -= h; }
    const b = B.W.ball; B.ball.visible = !b.gone; if (!b.gone) { B.ball.position.set(lx + b.x, b.gutter ? 0.18 : 0.28, b.z); B.ball.rotation.x -= dt * 14; }
    showRack29lanes(B.lane, B.W);
    if (settled29lanes(B.W)) { B.phase = 'wait'; B.t = 0; }
  } else if (B.phase === 'wait') { if (B.t > 0.7) bowlEndRoll29lanes(); }
  if (B.on) hudDraw29lanes();
}

// ===== the guest spot =====
const GS29lanes = { on: false, i: 0, pts: 0, qs: [], order: [], last: null, COOL: 3 };
// each caller: [line, [reply, points, what the hosts say]...]. The driest reply is worth the most.
const CALLS29lanes = [
  ['I found a left bowling shoe on the bypass. Size eleven. Still warm.', [['Gutter Lanes is missing one. Take it back. Do not make eye contact.', 2, 'Ray has added "eye contact" to the list.'], ['Keep it. Start a collection.', 1, 'Dot says one shoe is not a collection. It is a problem.'], ['Is it mine? Describe it more.', 0, 'Dot reminds the guest that the guest is not a caller.']]],
  ['I lost my place in line at the Gas-N-Go. This was a while ago.', [['You are still in line. Lines do not expire.', 2, 'Ray writes it down: "place in line: found."'], ['Have you checked behind you?', 1, 'The caller checks. There is a pause. There is a line.'], ['Next caller.', 0, 'Dot says that is her job. She says it nicely.']]],
  ['There is a goose in my car. It is not my goose. It is my car.', [['Then it is the goose\'s car now. Enjoy the walk home.', 2, 'Ray files it under FOUND. By the goose.'], ['Honk back. Establish terms.', 1, 'Dot says this station does not negotiate. Ray says it might.'], ['Have you tried asking it to leave?', 0, 'The caller has. The caller would like the guest to try.']]],
  ['I found forty minutes. They were in a jar.', [['Put them back. Somebody in a cellar is counting.', 2, 'Dot says that is the best advice this show has given. It is also the only advice.'], ['Bring them here. The show runs short.', 1, 'Ray says the show runs exactly as long as it runs.'], ['Finders keepers.', 0, 'Ray says the list does not have that column.']]],
  ['I lost an argument with the H.O.A. Can somebody find it?', [['It is in the bylaws. Everything is in the bylaws.', 2, 'Ray reads bylaw nine on air. It takes a while. It is about hedges.'], ['You did not lose it. It was confiscated.', 1, 'Dot asks the caller to speak more quietly, just in case.'], ['Have you tried being right?', 0, 'The caller hangs up. Politely. That is how you can tell.']]],
  ['My sock came back from the laundromat. It has seen things.', [['Do not ask it questions. Let it rest in the drawer.', 2, 'Dot observes a moment of silence. Ray times it.'], ['Put it with the other one. Stand back.', 1, 'Ray notes the reunion under FOUND, PENDING.'], ['Socks cannot see.', 0, 'Dot says that is exactly what the sock would want us to think.']]],
  ['I found the edge of the Dome. It is further than they say.', [['Lost or found? Pick one. The list has two columns.', 2, 'Ray thanks the guest. Nobody ever respects the columns.'], ['Did it find you first?', 1, 'The caller goes quiet. Dot lets the quiet run. It is good radio.'], ['I just got here. No comment.', 0, 'Dot says "no comment" is a comment. Ray writes "comment."']]],
  ['I have lost count. I do not remember of what.', [['Start again at one. It will come back or it will not.', 2, 'Ray counts along. They get to eleven. It does not come back.'], ['It was sheep. It is always sheep.', 1, 'Dot says the station cannot confirm sheep.'], ['How many is it so far?', 0, 'There is a long silence. That was the whole problem.']]],
];
const TICK29lanes = [
  'LOCAL RADIO: "LOST & FOUND HOUR" GUEST RATED ONE STAR. LISTENERS REPORT LOSING INTEREST. IT HAS NOT BEEN FOUND.',
  '"LOST & FOUND HOUR" GUEST RATED TWO STARS. SHOW CALLS IT "AN HOUR, NEARLY".',
  'GUEST ON "THE LOST & FOUND HOUR" RATED THREE STARS: "FINE. FOUND, EVEN."',
  'FOUR STARS FOR "LOST & FOUND HOUR" GUEST. BOTH LISTENERS CALLED IN. ONE WAS THE HOST.',
  'FIVE STARS FOR "LOST & FOUND HOUR" GUEST. SHOW RUNS ITS FULL FORTY MINUTES FOR THE FIRST TIME.'];
function rating29lanes(pts) { return pts >= 6 ? 5 : pts >= 4 ? 4 : pts >= 3 ? 3 : pts >= 1 ? 2 : 1; }
function spotPay29lanes(stars) { return [0, 2, 4, 6, 9, 15][stars]; }
function esc29lanes(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function gearOk29lanes() { const R = IN7.rooms.podcast; if (!R || !R.gear29lanes) return true; return R.gear29lanes.every(o => o.visible && o.parent); }
function guestStart29lanes() {
  try {
    if (GS29lanes.on || BW29lanes.on) return;
    if (MS) { toast('Finish the job first.', 1.4); return; } if (HR.chase) { toast('Todd is right behind you.', 1.4); return; }
    if (typeof GIG !== 'undefined' && GIG.on) { toast('Finish the gig first.', 1.4); return; }
    if (!gearOk29lanes()) { talk([[DOT29lanes, 'No guest spot today. We are missing some equipment.'], [RAY29lanes, 'It is on the list. Under LOST. It is the whole list.']]); return; }
    const st = st29lanes();
    if (st.nextSpot > st.clock) { const h = Math.max(1, Math.ceil(st.nextSpot - st.clock)); talk([[DOT29lanes, 'You were just on. The listeners need time to recover. Both of them.'], [RAY29lanes, 'Come back in about ' + h + (h === 1 ? ' hour.' : ' hours.') + ' I have put you on the list. Under FOUND.']]); return; }
    const idx = CALLS29lanes.map((_, k) => k); for (let k = idx.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; const t = idx[k]; idx[k] = idx[j]; idx[j] = t; }
    Object.assign(GS29lanes, { on: true, i: 0, pts: 0, qs: idx.slice(0, 3), last: null }); M29lanes.spots++;
    guestShow29lanes();
  } catch (e) { err29lanes('guestStart', e); GS29lanes.on = false; }
}
function guestShow29lanes() {
  const G = GS29lanes, q = CALLS29lanes[G.qs[G.i]], ord = [0, 1, 2]; for (let k = 2; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; const t = ord[k]; ord[k] = ord[j]; ord[j] = t; }
  G.order = ord;
  let h = '<h2>THE LOST &amp; FOUND HOUR</h2><p><small>ON AIR • CALLER ' + (G.i + 1) + ' OF 3' + (G.last ? ' • ' + esc29lanes(G.last) : '') + '</small></p><p><b>CALLER, LINE ' + (G.i + 1) + ':</b> “' + esc29lanes(q[0]) + '”</p>';
  ord.forEach((r, k) => { h += '<button class="btn" id="g29r' + k + '" style="min-height:48px">' + esc29lanes(q[1][r][0]) + '</button>'; });
  h += '<button class="btn alt" id="g29x" style="min-height:44px">CANCEL (WALK OUT OF THE BOOTH)</button>';
  openPanel(h);
  ord.forEach((r, k) => { $('g29r' + k).onclick = () => guestPick29lanes(k); });
  $('g29x').onclick = () => { GS29lanes.on = false; closePanel(); say(DOT29lanes, 'And the guest has left. We will add them to the list.', 2.6); };
}
function guestPick29lanes(k) {
  try {
    const G = GS29lanes; if (!G.on) return; const q = CALLS29lanes[G.qs[G.i]], r = q[1][G.order[k]];
    G.pts += r[1]; G.last = r[2]; G.i++; SFX.blip();
    if (G.i < 3) { guestShow29lanes(); return; }
    // the segment is over: rating, pay, ticker, cooldown
    const st = st29lanes(), stars = rating29lanes(G.pts), pay = spotPay29lanes(stars);
    st.spots++; if (stars > st.bestRating) st.bestRating = stars; st.nextSpot = st.clock + G.COOL; G.on = false; G.lastStars = stars; G.lastPay = pay;
    addCoins(pay); if (stars >= 4) SFX.win(); else SFX.coin();
    try { news(TICK29lanes[stars - 1]); } catch (e) { err29lanes('news', e); }
    save();
    const sign = stars >= 5 ? 'Dot: “That was a real guest. Ray, put them on the list.” Ray: “Which column?” Dot: “Both.”' : stars >= 4 ? 'Dot: “Good radio.” Ray: “Found, even.”' : stars === 3 ? 'Dot: “That was a guest.” Ray: “It was certainly a guest.”' : stars === 2 ? 'Dot: “We thank our guest.” Ray does not look up from the list.' : 'Dot: “We have lost our guest.” Ray: “They are right there.” Dot: “I know what I said.”';
    openPanel('<h2>THE LOST &amp; FOUND HOUR</h2><p><small>' + esc29lanes(r[2]) + '</small></p><p style="font-size:26px;letter-spacing:3px;color:#ffd866">' + '★'.repeat(stars) + '☆'.repeat(5 - stars) + '</p><p>' + sign + '</p><p><b>APPEARANCE FEE: +$' + pay + '</b><br><small>Guest spots: ' + st.spots + ' • Best rating: ' + st.bestRating + '★ • They will have you back in about ' + G.COOL + ' hours.</small></p><button class="btn" id="g29d" style="min-height:48px">DONE</button>');
    $('g29d').onclick = () => closePanel();
  } catch (e) { err29lanes('guestPick', e); GS29lanes.on = false; try { closePanel(); } catch (er) { } }
}

// ---------- the two rooms ----------
function roomDone29lanes(g, R, key) { // join the still furniture (and the room shell), then count what the room costs without its people
  const pup = new Set(R.puppets.map(p => p.r.root)); try { bake29lanes(g, pup); } catch (e) { err29lanes('bake ' + key, e); }
  let n = 0, d = 0; (function walk(o) { if (pup.has(o)) return; if ((o.isMesh || o.isSprite) && o.geometry) { const q = o.geometry; n += (q.index ? q.index.count : q.attributes.position.count) / 3; d++; } for (const c of o.children) walk(c); })(g);
  M29lanes.tris[key] = Math.round(n); M29lanes.tris[key + 'Meshes'] = d; M29lanes.tris[key + 'People'] = R.puppets.length; M29lanes.built[key] = 1;
}
function gear29lanes(g, R, name, x, y, z) { const o = new THREE.Group(); o.name = 'gear29lanes_' + name; o.userData.gear29lanes = true; o.userData.gearName = name; o.position.set(x, y, z); g.add(o); R.gear29lanes.push(o); return o; }
function mic29lanes(g, R, name, x, z) {
  const o = gear29lanes(g, R, name, x, 0.95, z);
  cyl(0.16, 0.04, 0x2a2a2e, 0, 0.02, 0, o); cyl(0.025, 0.55, 0x8a8e96, 0, 0.3, 0, o); const arm = box(0.04, 0.04, 0.5, 0x8a8e96, 0, 0.58, 0.2, o); arm.rotation.x = -0.3;
  const head = cyl(0.09, 0.26, 0x3a3a40, 0, 0.66, 0.46, o); head.rotation.x = Math.PI / 2; const pf = cyl(0.16, 0.02, 0x16161a, 0, 0.66, 0.66, o); pf.rotation.x = Math.PI / 2; pf.userData.noOutline = true;
  return o;
}
Object.assign(BUILD7, {
  gutter(g, R, K, W, D) {
    buildLanes29lanes(g, R);
    K.wallSign(['GUTTER LANES', 'FOUR LANES. THREE WORK.'], 6.4, 1.2, -4.3, 3.95, { bg: '#c03030', fg: '#fff8e0' });
    // shoe counter along the back wall on the right, the wall of shoes behind it
    box(6.2, 1.05, 1.2, 0x2a6a7a, 6.6, 0.53, -5.6, g); box(6.4, 0.1, 1.4, 0xf0e8d0, 6.6, 1.1, -5.6, g); K.solid(6.6, -5.6, 6.4, 1.4);
    box(7.2, 2.9, 0.6, 0x7a5a3a, 6.6, 1.55, -D / 2 + 0.45, g);
    for (let r = 0; r < 3; r++) { box(7.0, 0.06, 0.64, 0x5a3a20, 6.6, 0.75 + r * 0.8, -D / 2 + 0.45, g).userData.noOutline = true; for (let c = 0; c < 8; c++) { const b = box(0.5, 0.2, 0.3, [0xc03030, 0x26306a, 0xf0e8d0][(r + c) % 3], 3.55 + c * 0.87, 0.9 + r * 0.8, -D / 2 + 0.62, g); b.userData.noOutline = true; } }
    K.wallSign(['SHOES', 'ONE DOLLAR. INCLUDED.'], 4.2, 0.9, 6.6, 3.75, { bg: '#fff8e0', fg: '#2a6a7a' });
    box(0.7, 0.45, 0.5, 0x3a3a3a, 4.4, 1.38, -5.6, g); K.glow(0.4, 0.2, 0.05, 0x40ff80, 4.4, 1.45, -5.33, 0.8);
    const sp = cyl(0.12, 0.34, 0xe8e8f0, 8.6, 1.32, -5.5, g); sp.userData.noOutline = true; sign29lanes(g, ['SHOE SPRAY', '(FOR MORALE)'], 0.7, 0.3, 8.6, 1.3, -5.0, 0, { bg: '#fff', fg: '#2a6a7a' });
    lean29lanes(K.puppet('att29lanes', 6.6, -7.2, 0, { top: 0xc03030, bot: 0x2a2a3a, hc: 0x3a2a1a, hair: 'short', vest: 0xf0e8d0 }));
    // plastic seats, the regulars, the trophy case
    box(3.4, 0.45, 0.9, 0xe88020, 4.6, 0.45, 2.6, g); box(3.4, 0.7, 0.12, 0xe88020, 4.6, 1.0, 3.05, g); for (const sx of [-1.5, 1.5]) box(0.12, 0.45, 0.8, 0x6a6e74, 4.6 + sx, 0.22, 2.6, g); K.solid(4.6, 2.7, 3.5, 1.1);
    box(1.0, 0.7, 1.0, 0x6a4a2a, 7.6, 0.35, 2.6, g); const sc = signMesh(['SCORE SHEET', '— — — — —'], 0.8, 0.6, { bg: '#f8f0d8', fg: '#3a2a1a' }); sc.rotation.x = -Math.PI / 2; sc.position.set(7.6, 0.72, 2.6); g.add(sc); K.solid(7.6, 2.6, 1.1, 1.1);
    box(0.5, 2.4, 3.2, 0x5a3a20, W / 2 - 0.45, 1.2, -0.6, g); K.glow(0.06, 1.5, 2.8, 0xfff0b0, W / 2 - 0.72, 1.5, -0.6, 0.35);
    box(0.5, 0.06, 3.0, 0x5a3a20, W / 2 - 0.9, 0.82, -0.6, g).userData.noOutline = true;
    for (let i = 0; i < 3; i++) { const c = cyl(0.14, 0.3, 0xd8b040, W / 2 - 0.9, 1.0 + (i === 1 ? 0.2 : 0), -1.5 + i * 0.9, g); c.userData.noOutline = true; mesh29lanes(geo29lanes().pin, 0xd8b040, W / 2 - 0.9, 1.15 + (i === 1 ? 0.2 : 0), -1.5 + i * 0.9, 0.4, g).userData.noOutline = true; }
    K.sideSign(['LEAGUE CHAMPIONS', 'NOBODY', '(THREE YEARS RUNNING)'], 2.8, 0.9, 1, -0.6, 3.2, { bg: '#fff8e0', fg: '#5a3a20' }); K.solid(W / 2 - 0.45, -0.6, 0.9, 3.3);
    K.sideSign(['NO REFUNDS', 'NO OUTSIDE SHOES', 'NO LOOKING AT LANE FOUR'], 2.6, 1.0, 1, 5.4, 2.6, { bg: '#c03030', fg: '#fff8e0' });
    plant7(g, 9.8, 7.6, 0.8);
    lean29lanes(K.puppet('reg29lanes', 3.4, 4.4, Math.PI, { top: 0x2a6a7a, bot: 0x3a3a3a, hc: 0x9a9aa0, hair: 'short', belt: 0x1a1a1a }));
    lean29lanes(K.puppet('wait29lanes', 6.2, 4.2, Math.PI, { top: 0xd8b040, bot: 0x5a4a3a, hc: 0x5a3a20, hair: 'curly' }));
    const lines = [[ATT29lanes, ['Four lanes. Three work. That is seventy-five percent. That is a passing grade.', 'Lane four is closed. The Dome came down across it. We are told it is temporary.', 'The ball comes back. Eventually. It keeps its own schedule.', 'Shoes are a dollar. The dollar is included. Do not ask how.']],
      [REG29lanes, ['Lane one pulls left. Lane three pulls right. Lane two just watches.', 'I have bowled here every Tuesday. I have never looked at my score. I am not ready.']],
      [WAIT29lanes, ['I am waiting for lane four. I have a good feeling about it.']]];
    let ambT = 6; R.tick.push(dt => { ambT -= dt; if (ambT > 0 || mode !== 'play' || BW29lanes.on) return; ambT = rand(11, 17); const [who, L] = pick(lines); say(who, pick(L), 2.8); });
    K.spot(6.6, -4.3, 'TALK: SHOE COUNTER', () => talk([[ATT29lanes, pick(['Welcome to Gutter Lanes. Four lanes. Three work. Pick one of the three.', 'Size? It does not matter. They are all elevens. The shoes decide.', 'A game is four dollars, five frames. We used to do ten. People had places to be.'])], [ATT29lanes, pick(['Score seventy and the lane pays you back. Score more and it pays more. Score one fifty and I call somebody.', 'Lane one pulls left. Lane three pulls right. Lane two is mostly straight. Lane four is outside the Dome.', 'House best is ' + Math.max(st29lanes().best, 0) + '. That is yours. Nobody else writes theirs down.'])]]));
    K.spot(3.4, 5.6, 'TALK: LEAGUE REGULAR', () => talk([[REG29lanes, pick(['Do not throw it as hard as you can. The bar goes red. The ball goes where it likes.', 'Aim a little off the middle. The middle leaves you a split. I have been left many splits.'])], [REG29lanes, 'Lane one pulls left. Stand right. That is all I know. I have been here since the Dome.']]));
    K.spot(6.2, 5.4, 'TALK: MAN WAITING FOR A LANE', () => talk([[WAIT29lanes, 'I am next on lane four.'], ['you', 'Lane four is closed. There is a Dome on it.'], [WAIT29lanes, 'It says temporary. I can wait. I brought a sandwich.']]));
    K.spot(BWL29lanes.LX[3], 3.4, 'LOOK: LANE FOUR', () => talk([['you', 'Lane four runs eight feet and then meets the rim of the Dome. Past the glass the pins are still set up. Nobody has knocked them down. Nobody can.'], [ATT29lanes, 'They came to measure. They said "temporary." They left the tape measure. It is also outside.']]), 1.3);
    K.spot(W / 2 - 2.0, -0.6, 'LOOK: TROPHY CASE', () => talk([['you', 'Three gold pins on a shelf. The plaque reads LEAGUE CHAMPIONS: NOBODY. Three years running.'], [ATT29lanes, 'Nobody is very consistent. We respect that.']]));
    roomDone29lanes(g, R, 'gutter');
  },
  podcast(g, R, K, W, D) {
    R.gear29lanes = [];
    // the booth: glass along the front, a foam wall on the right, a door gap between them
    const gz = -1.4, bx = 0.5;
    box(6.9, 2.6, 0.1, 0xbfe8ff, -4.55, 1.3, gz, g, { transparent: true, opacity: 0.22 }); box(6.9, 0.14, 0.2, 0x2a2a2e, -4.55, 2.67, gz, g); box(6.9, 0.3, 0.2, 0x2a2a2e, -4.55, 0.15, gz, g); box(0.2, 2.74, 0.2, 0x2a2a2e, -1.1, 1.37, gz, g); K.solid(-4.55, gz, 6.9, 0.25);
    box(0.25, 2.74, 4.7, 0x3a3440, bx, 1.37, -3.65, g); K.solid(bx, -3.65, 0.3, 4.7); box(1.7, 0.14, 0.2, 0x2a2a2e, -0.3, 2.67, gz, g);
    const oa = sign29lanes(g, ['ON AIR'], 1.3, 0.42, -0.3, 3.05, gz + 0.02, 0, { bg: '#c01010', fg: '#fff', border: false }); R.tick.push(() => oa.material.color.setScalar(0.55 + Math.abs(Math.sin(T * 2)) * 0.45));
    // foam on the booth walls
    for (let r = 0; r < 2; r++) { for (let c = 0; c < 8; c++) { const f = box(0.86, 0.86, 0.14, (r + c) % 2 ? 0x2c2a34 : 0x383642, -7.35 + c * 0.95, 1.5 + r * 0.95, -D / 2 + 0.24, g); f.userData.noOutline = true; }
      for (let c = 0; c < 4; c++) { const f = box(0.14, 0.86, 0.86, (r + c) % 2 ? 0x383642 : 0x2c2a34, -W / 2 + 0.24, 1.5 + r * 0.95, -5.3 + c * 0.95, g); f.userData.noOutline = true; } }
    // the table, two mics (separate gear), the hosts
    box(3.4, 0.08, 1.3, 0x6a4a2a, -4.3, 0.92, -3.5, g); for (const sx of [-1.5, 1.5]) box(0.12, 0.9, 1.1, 0x4a3020, -4.3 + sx, 0.45, -3.5, g); K.solid(-4.3, -3.5, 3.5, 1.4);
    mic29lanes(g, R, 'micA', -5.1, -3.75); mic29lanes(g, R, 'micB', -3.5, -3.75);
    const cup = cyl(0.08, 0.16, 0xf0e8d0, -4.3, 1.04, -3.3, g); cup.userData.noOutline = true;
    const lst = signMesh(['THE LIST', 'LOST | FOUND'], 0.7, 0.5, { bg: '#f8f0d8', fg: '#3a2a1a' }); lst.rotation.x = -Math.PI / 2; lst.position.set(-3.3, 0.97, -3.2); g.add(lst);
    lean29lanes(K.puppet('dot29lanes', -5.1, -4.8, 0, { top: 0xb04a80, bot: 0x2a2a3a, hc: 0x8a8a90, hair: 'curly' }));
    lean29lanes(K.puppet('ray29lanes', -3.5, -4.8, 0, { top: 0x4a8a6a, bot: 0x4a3a2a, hc: 0x3a2a1a, hair: 'short', tie: 0xd8c080 }));
    K.wallSign(['THE LOST & FOUND HOUR', 'LIVE-ISH. FORTY MINUTES.'], 4.6, 1.0, -4.3, 3.9, { bg: '#1c2c3a', fg: '#ffd866' });
    // the mixing desk (gear) with Lou, headphones (gear), the recorder (gear)
    box(3.6, 0.9, 1.3, 0x4a3a2a, 4.4, 0.45, -5.0, g); box(3.7, 0.08, 1.4, 0x2a2a2e, 4.4, 0.94, -5.0, g); K.solid(4.4, -5.0, 3.7, 1.4);
    { const o = gear29lanes(g, R, 'mixer', 4.0, 0.98, -5.0); const b = box(2.0, 0.16, 1.0, 0x3a3a44, 0, 0.1, 0, o); b.rotation.x = 0.12;
      for (let c = 0; c < 8; c++) { const s = box(0.08, 0.07, 0.16, c % 3 ? 0xe8e8f0 : 0xc03030, -0.77 + c * 0.22, 0.22, 0.1 + ((c * 7) % 5) * 0.06, o); s.userData.noOutline = true; const kn = cyl(0.05, 0.06, 0xffd866, -0.77 + c * 0.22, 0.25, -0.3, o); kn.userData.noOutline = true; }
      const vu = box(0.9, 0.3, 0.06, 0x16321e, 0, 0.42, -0.5, o, { emissive: 0x40ff80, emissiveIntensity: 0.7 }); vu.userData.noOutline = true; }
    { const o = gear29lanes(g, R, 'headphones', 5.55, 0.98, -4.8); const band = cyl(0.17, 0.05, 0x2a2a2e, 0, 0.17, 0, o); band.rotation.x = Math.PI / 2; for (const sx of [-1, 1]) { const c = cyl(0.1, 0.08, 0xc03030, sx * 0.18, 0.1, 0, o); c.rotation.z = Math.PI / 2; } }
    { const o = gear29lanes(g, R, 'recorder', 6.9, 0, -5.2); box(1.0, 1.5, 0.9, 0x2a2a34, 0, 0.75, 0, o);
      for (const sx of [-0.24, 0.24]) { const rl = cyl(0.2, 0.06, 0xd8d8dc, sx, 1.15, 0.47, o); rl.rotation.x = Math.PI / 2; rl.userData.noOutline = true; rl.userData.dyn29lanes = true; R.tick.push(dt => { rl.rotation.z -= dt * 1.4; }); }
      const rc = box(0.12, 0.12, 0.04, 0x6a1010, 0.3, 0.55, 0.46, o, { emissive: 0xff2010, emissiveIntensity: 1.2 }); rc.userData.noOutline = true; }
    K.solid(6.9, -5.2, 1.1, 1.0);
    lean29lanes(K.puppet('lou29lanes', 4.2, -3.6, Math.PI, { top: 0x5a5a6a, bot: 0x2a2a2a, hc: 0xc08040, hair: 'long', beard: 1 }));
    K.wallSign(['LEVELS: FINE', '(NOBODY HAS CHECKED)'], 2.6, 0.7, 4.4, 2.6, { bg: '#2a2a2e', fg: '#7dff8a' });
    // the waiting couch, a low table, the board of the week
    box(1.3, 0.5, 3.4, 0x7a5a8a, W / 2 - 0.95, 0.4, 1.6, g); box(0.35, 1.2, 3.4, 0x6a4a7a, W / 2 - 0.42, 0.8, 1.6, g); for (const sz of [-1.6, 1.6]) box(1.3, 0.85, 0.3, 0x6a4a7a, W / 2 - 0.95, 0.55, 1.6 + sz, g); K.solid(W / 2 - 0.9, 1.6, 1.5, 3.6);
    box(1.0, 0.45, 1.6, 0x5a3a20, 4.6, 0.23, 1.6, g); K.solid(4.6, 1.6, 1.1, 1.7); const mg = signMesh(['DOME LIFE', 'WINTER ISSUE (IT IS NOT WINTER)'], 0.8, 0.5, { bg: '#e8f0ff', fg: '#1c2c3a' }); mg.rotation.x = -Math.PI / 2; mg.position.set(4.6, 0.47, 1.6); g.add(mg);
    K.sideSign(['QUIET PLEASE', 'THE WALLS ARE FOAM. YOU ARE NOT.'], 3.0, 0.9, 1, -2.2, 3.0, { bg: '#fff8e0', fg: '#1c2c3a' });
    K.sideSign(['LOST THIS WEEK', '1 SHOE (LEFT)', '40 MINUTES', 'A GOOSE (NOT OURS)'], 2.4, 1.5, -1, 2.2, 2.5, { bg: '#f8f0d8', fg: '#3a2a1a' });
    K.sideSign(['FOUND THIS WEEK', '1 SHOE (ALSO LEFT)'], 2.4, 0.8, -1, 4.6, 2.5, { bg: '#f8f0d8', fg: '#3a2a1a' });
    plant7(g, -6.8, 4.6, 0.8); cyl(0.3, 1.1, 0xd8e8f0, 2.0, 0.55, -5.2, g); cyl(0.26, 0.5, 0x9fd8ff, 2.0, 1.35, -5.2, g, { transparent: true, opacity: 0.6 }); K.solid(2.0, -5.2, 0.7, 0.7);
    K.spot(-4.3, -2.35, 'GUEST SPOT: THE LOST & FOUND HOUR', () => guestStart29lanes(), 1.3);
    K.spot(-4.3, -0.3, 'TALK: DOT & RAY (THROUGH THE GLASS)', () => talk(pick([
      [[DOT29lanes, 'You are listening to the Lost and Found Hour. It runs forty minutes.'], [RAY29lanes, 'The other twenty are lost. We are looking.']],
      [[DOT29lanes, 'Ray reads the list. I read the room. The room is foam.'], [RAY29lanes, 'Lost: one shoe, left. Found: one shoe, also left. These are different shoes.']],
      [[RAY29lanes, 'We take callers. We take guests. The mic by the door is the guest mic.'], [DOT29lanes, 'Three callers. Say something dry. The listeners can tell. Both of them.']],
    ])), 1.3);
    K.spot(4.2, -2.4, 'TALK: LOU (PRODUCER)', () => talk([[LOU29lanes, pick(['I press the red button. Then the other red button. That is the whole job.', 'This was a vacuum shop. Some days I still get the urge to fix one.', 'Levels are fine. Levels are always fine. Nobody has ever checked.'])], [LOU29lanes, 'Guests get paid by the star. Five stars is fifteen dollars. Nobody has asked what one star is. It is two.']]));
    K.spot(W / 2 - 2.2, 1.6, 'SIT: THE WAITING COUCH', () => talk([['you', 'You sit. The couch exhales. A magazine on the table is the winter issue. Through the glass, Ray reads a list to nobody. It is oddly restful.']]));
    K.spot(-W / 2 + 1.6, 3.4, 'READ: LOST AND FOUND', () => talk([['you', 'LOST THIS WEEK: one shoe (left), forty minutes, a goose (not ours). FOUND THIS WEEK: one shoe (also left).'], [RAY29lanes, 'They are not a pair. We checked. We held them next to each other for some time.']]));
    for (const o of R.gear29lanes) bake29lanes(o, null);
    roomDone29lanes(g, R, 'podcast');
  },
});

// ---------- hooks ----------
try { hud29lanes(); } catch (e) { err29lanes('hud', e); }
// the random shopfront called 'Gutter Lanes' gets another name, so the real one is the only one
try { const i = SHOPS_MB.indexOf('Gutter Lanes'); if (i >= 0) { SHOPS_MB[i] = 'Dome Wax & Polish'; SHOP_TAG['Dome Wax & Polish'] = 'WE SHINE THE SKY'; M29lanes.renamed = 1; } } catch (e) { err29lanes('shop pool', e); }
try { const _bw29lanes = buildWorld; buildWorld = function () { const r = _bw29lanes.apply(this, arguments); try { register29lanes(); } catch (e) { err29lanes('register', e); } return r; }; } catch (e) { err29lanes('hook buildWorld', e); }
try { const _bc29lanes = buildCollectibles; buildCollectibles = function () { const r = _bc29lanes.apply(this, arguments); try { exterior29lanes(); } catch (e) { err29lanes('exterior', e); } return r; }; } catch (e) { err29lanes('hook buildCollectibles', e); }
try {
  const _ia29lanes = interactables;
  interactables = function () {
    if (BW29lanes.on) { try { return BW29lanes.phase === 'aim' ? [{ x: P.x, z: P.z, r: 3, label: 'ROLL THE BALL', go: bowlRoll29lanes }] : []; } catch (e) { err29lanes('interactables', e); } }
    return _ia29lanes.apply(this, arguments);
  };
} catch (e) { err29lanes('hook interactables', e); }
try {
  const _ri29lanes = readInput;
  readInput = function () {
    const r = _ri29lanes.apply(this, arguments);
    try {
      const B = BW29lanes; if (B.on && mode === 'play') {
        if (inp.menuP) { B.wantExit = true; inp.menuP = false; }
        const gp = typeof pad22 === 'function' ? pad22() : null;
        if (gp) { const a = !!(gp.buttons[0] && gp.buttons[0].pressed), b = !!(gp.buttons[1] && gp.buttons[1].pressed); if (a && !B.padPrev[0]) inp.actP = true; if (b && !B.padPrev[1]) B.wantExit = true; B.padPrev[0] = a; B.padPrev[1] = b; } else { B.padPrev[0] = B.padPrev[1] = false; }
        B.ax = clamp(inp.mx || 0, -1, 1); inp.mx = 0; inp.mz = 0; inp.hand = false; inp.mapP = false; inp.ledgerP = false; inp.photoP = false; inp.camP = false;
      }
    } catch (e) { err29lanes('readInput', e); }
    return r;
  };
} catch (e) { err29lanes('hook readInput', e); }
try {
  const _uf29lanes = updateFoot;
  updateFoot = function (dt, t) {
    const B = BW29lanes; if (B.on) { inp.jumpP = false; inp.kickP = false; inp.mx = 0; inp.mz = 0; }
    const r = _uf29lanes.apply(this, arguments);
    if (B.on) { try { // stand at the foul line of your lane, facing the pins
      const R = B.R, L = B.lanes[B.lane]; if (R && L && IN7.room === R) { P.x = R.cx + L.lx + B.aim; P.z = R.cz + BWL29lanes.ZF + 0.85; P.yaw = Math.PI; if (P.ground) P.y = 0; P.rig.root.position.set(P.x, P.y, P.z); P.rig.root.rotation.y = P.yaw;
        if (P.rig.armR) P.rig.armR.rotation.x = B.swing > 0 ? -2.2 * Math.sin((0.35 - B.swing) / 0.35 * Math.PI) : B.phase === 'aim' ? -0.5 : 0; }
    } catch (e) { err29lanes('updateFoot', e); } }
    return r;
  };
} catch (e) { err29lanes('hook updateFoot', e); }
const CLK29lanes = { last: null, S: null };
try {
  const _uhr29lanes = updateHR;
  updateHR = function (dt) {
    const r = _uhr29lanes.apply(this, arguments);
    try {
      // game hours actually played (a jump of the clock, such as winding Mort's, does not count)
      const st = st29lanes(); if (CLK29lanes.S !== S || CLK29lanes.last === null) { CLK29lanes.S = S; CLK29lanes.last = S.time; }
      const d = (S.time - CLK29lanes.last + 24) % 24; CLK29lanes.last = S.time; if (d > 0 && d < 0.05) st.clock += d;
      if (BW29lanes.on) bowlTick29lanes(dt);
      if (GS29lanes.on && $('panel').classList.contains('hide')) GS29lanes.on = false; // the panel was closed with Escape or B
      extTick29lanes(dt);
    } catch (e) { err29lanes('tick', e); try { bowlStop29lanes('error'); } catch (er) { } }
    return r;
  };
} catch (e) { err29lanes('hook updateHR', e); }
// the recording gear, for the later mission that steals it (builds the room if it has not been visited yet)
function gearList29lanes() { const R = buildRoom7('podcast'); return R.gear29lanes || []; }
window.__oj29lanes = { M29lanes, SITE29lanes, EXT29lanes, BW29lanes, BWL29lanes, GS29lanes, CALLS29lanes, HUD29lanes, CLK29lanes, st29lanes, sim29lanes, score29lanes, payout29lanes, rating29lanes, spotPay29lanes, marks29lanes,
  bowlStart29lanes, bowlStop29lanes, bowlRoll29lanes, guestStart29lanes, guestPick29lanes, gearList29lanes, night29lanes, tris29lanes,
  dbg: () => ({ IN7, ROOM7_KEYS, ROOMS7, COLL, CIRC, T20, gH21, world, SHOPS_MB, MAPIMG, enterRoom7, exitRoom7, buildRoom7, DC, DR, PERF6, M28phone: typeof M28phone !== 'undefined' ? M28phone : null, OUTLINES, T: () => T }) };
