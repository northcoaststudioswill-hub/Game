// ===== world.js: the map =====
const DC = { x: -160, z: 0 }, DR = 165; // the "temporary" Dome
const GATE = { x: 5, z: 0 };
const ROAD_W = 12;
const ROADS = [
  // Mistake Bay grid
  [-260, -100, -260, 100], [-160, -150, -160, 150], [-60, -100, -60, 100],
  [-260, -90, -60, -90], [-260, 90, -60, 90],
  // main drag through the Dome gate
  [-300, 0, 322, 0],
  // Pocket Lantern grid
  [70, -140, 70, 140], [170, -172, 170, 170], [270, -140, 270, 140],
  [70, -110, 270, -110], [70, 110, 270, 110],
];
const COLL = []; // static AABBs {x0,x1,z0,z1}
const CIRC = []; // static circles {x,z,r}
const LANDMARKS = {}; const FXM = {};
const PROPS = [];
const PICKUPS = [];
const LAMP_MAT = new THREE.MeshLambertMaterial({ color: 0xfff1b0, emissive: 0xffd060, emissiveIntensity: 0 });
const WIN_MAT = new THREE.MeshLambertMaterial({ color: 0x334455, emissive: 0xffc860, emissiveIntensity: 0 });
const world = new THREE.Group(); scene.add(world);

function onRoad(x, z, pad = 0) {
  for (const r of ROADS) {
    const [x1, z1, x2, z2] = r, h = ROAD_W / 2 + pad;
    if (x1 === x2) { if (Math.abs(x - x1) < h && z > Math.min(z1, z2) - h && z < Math.max(z1, z2) + h) return true; }
    else if (Math.abs(z - z1) < h && x > Math.min(x1, x2) - h && x < Math.max(x1, x2) + h) return true;
  }
  return false;
}
function inDome(x, z) { return Math.hypot(x - DC.x, z - DC.z) < DR; }
function inLake(x, z) { return z < -180 && x > 92 && x < 330; }
function zoneName(x, z) {
  if (inLake(x, z)) return 'Wending Lake (Linda\'s)';
  if (inDome(x, z)) return 'Mistake Bay (under the Dome)';
  if (x > 40) return 'Pocket Lantern';
  return 'Outside the Dome';
}
function addColl(x, z, w, d) { COLL.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }); }
function building(x, z, w, d, h, wall, roof, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  box(w, h, d, wall, 0, h / 2, 0, g);
  if (o.pitched) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 1, 4, 1), M(roof)); r.rotation.y = Math.PI / 4; r.scale.set(1, h * 0.6, d / w * 1.0); r.position.y = h + h * 0.3; r.castShadow = true; g.add(r); }
  else box(w + 0.8, 0.8, d + 0.8, roof, 0, h + 0.4, 0, g);
  // windows
  if (o.windows !== false) { const nw = Math.max(1, Math.floor(w / 5)); for (let i = 0; i < nw; i++) { const wx = -w / 2 + (i + 0.5) * w / nw; box(2, 1.6, 0.2, WIN_MAT, wx, h * 0.55, d / 2 + 0.05, g); box(2, 1.6, 0.2, WIN_MAT, wx, h * 0.55, -d / 2 - 0.05, g); } }
  // pass 25: the door stands in front of the plinth (the plinth used to hide its bottom 0.7 m) and has door proportions
  if (o.door !== false) box(o.pitched ? 1.6 : 2.2, 2.8, 0.12, o.doorC || 0x5a3a22, o.doorX || 0, 1.6, d / 2 + 0.22, g);
  if (o.rot) g.rotation.y = o.rot;
  if (o.rot && Math.abs(Math.sin(o.rot)) > 0.5) addColl(x, z, d, w); else addColl(x, z, w, d);
  return g;
}
function landmark(id, name, side, x, z, door, color) {
  LANDMARKS[id] = { id, name, side, x, z, door: { x: door[0], z: door[1] }, color: color || '#ffd866' };
  const s = labelSprite(name, color || '#ffd866', 16); s.position.set(x, 18, z); world.add(s); LANDMARKS[id].label = s;
}

function buildWorld() {
  // ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(760, 560), M(0x6fa648)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
  const waste = new THREE.Mesh(new THREE.PlaneGeometry(340, 560), M(0xb8a874)); waste.rotation.x = -Math.PI / 2; waste.position.set(-200, 0.01, 0); waste.receiveShadow = true; world.add(waste);
  const domeGround = new THREE.Mesh(new THREE.CircleGeometry(DR, 64), M(0x8cb35a)); domeGround.rotation.x = -Math.PI / 2; domeGround.position.set(DC.x, 0.02, DC.z); domeGround.receiveShadow = true; world.add(domeGround);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(240, 60), new THREE.MeshLambertMaterial({ color: 0x2f7fc0, transparent: true, opacity: 0.9 })); lake.rotation.x = -Math.PI / 2; lake.position.set(211, 0.06, -210); world.add(lake);
  box(240, 0.3, 3, 0xd8c890, 211, 0.1, -179, world);
  // dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(DR, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
  dome.position.set(DC.x, 0, DC.z); world.add(dome);
  const domeLines = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(DR, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2)), new THREE.LineBasicMaterial({ color: 0xe0f4ff, transparent: true, opacity: 0.18 }));
  domeLines.position.copy(dome.position); world.add(domeLines);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(DR, 1.2, 6, 96), M(0x9aa0a8)); rim.rotation.x = Math.PI / 2; rim.position.set(DC.x, 0.6, DC.z); world.add(rim);
  // gate
  box(2, 12, 2, 0x8a8a90, GATE.x, 6, -9, world); box(2, 12, 2, 0x8a8a90, GATE.x, 6, 9, world); box(2.4, 2.4, 20, 0x8a8a90, GATE.x, 12, 0, world);
  const ts = signMesh(['THIS DOME IS', 'TEMPORARY'], 14, 4, { bg: '#ffe14a' }); ts.position.set(GATE.x + 1.4, 15.5, 0); ts.rotation.y = Math.PI / 2; world.add(ts);
  const ts2 = ts.clone(); ts2.position.x = GATE.x - 1.4; ts2.rotation.y = -Math.PI / 2; world.add(ts2);
  // roads
  const rm = M(0x3a3d44), lm = M(0xf0e070);
  for (const [x1, z1, x2, z2] of ROADS) {
    const vert = x1 === x2, len = vert ? Math.abs(z2 - z1) + ROAD_W : Math.abs(x2 - x1) + ROAD_W;
    const m = new THREE.Mesh(geoBox, rm); m.scale.set(vert ? ROAD_W : len, 0.1, vert ? len : ROAD_W); m.position.set((x1 + x2) / 2, 0.05, (z1 + z2) / 2); m.receiveShadow = true; m.userData.noOutline = true; world.add(m);
    for (let t = 6; t < len - 12; t += 8) { const d = new THREE.Mesh(geoBox, lm); d.scale.set(vert ? 0.4 : 3, 0.12, vert ? 3 : 0.4); d.position.set(vert ? x1 : Math.min(x1, x2) - ROAD_W / 2 + t, 0.07, vert ? Math.min(z1, z2) - ROAD_W / 2 + t : z1); d.userData.noOutline = true; world.add(d); }
  }
  buildLandmarks();
  buildFiller();
  buildTrees();
  buildProps();
  buildPickups();
  buildRamps();
  decorateStreets();
  addOutlines(world, false, 1.5);
}

function buildLandmarks() {
  // --- Mistake Bay ---
  const g1 = building(-215, -32, 22, 16, 8, 0xb0a490, 0x5a5a62, { doorC: 0x707a88 });
  box(10, 6, 0.3, 0x8a96a8, 0, 3, 8.1, g1); // roll-up door
  const gs = signMesh("ZEKE'S GARAGE", 12, 2.4, { bg: '#e0a820' }); gs.position.set(0, 7, 8.3); g1.add(gs);
  landmark('garage', "Zeke's Garage", 'MB', -215, -32, [-215, -14], '#e0a820');
  // Gas-N-Go: canopy + pumps + mini-mart
  building(-110, 58, 26, 12, 6, 0xf0f0e8, 0xd03a2a, {});
  box(30, 0.8, 14, 0xd03a2a, -110, 7, 30, world); [[-122, 25], [-98, 25], [-122, 35], [-98, 35]].forEach(([x, z]) => { cyl(0.5, 7, 0xdddddd, x, 3.5, z, world); CIRC.push({ x, z, r: 0.8 }); });
  for (let i = 0; i < 4; i++) { const px = -116 + i * 4; box(1.2, 2.2, 0.8, 0xe8e8e8, px, 1.1, 30, world); const n = signMesh(String(i + 1), 1, 0.8, { bg: i === 3 ? '#ff8080' : '#fff' }); n.position.set(px, 2, 30.45); world.add(n); CIRC.push({ x: px, z: 30, r: 0.9 }); }
  const gn = signMesh(['GAS-N-GO', 'AIR IS FREE'], 12, 3.6, { bg: '#d03a2a', fg: '#fff' }); gn.position.set(-110, 9.6, 37.5); world.add(gn);
  landmark('gas', 'Gas-N-Go', 'MB', -110, 40, [-110, 16], '#8898a8');
  // June's farm stand
  building(-232, 58, 16, 14, 10, 0xb03028, 0xeeeeee, { pitched: true, windows: false, doorC: 0xffffff });
  cyl(3.5, 16, 0xc0c4c8, -250, 8, 40, world); cone(3.8, 4, 0x8a1e1e, -250, 18, 40, world); CIRC.push({ x: -250, z: 40, r: 4 });
  box(8, 3, 4, 0xd8b070, -192, 1.5, 20, world); box(9, 0.4, 5, 0x5a8a3a, -192, 3.6, 20, world); addColl(-192, 20, 8, 4);
  const js = signMesh(['JUNE\'S FARM STAND', 'NO HATS'], 9, 2.6, { bg: '#e86a5a', fg: '#fff' }); js.position.set(-192, 5, 22.2); world.add(js);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), M(i % 2 ? 0x7a5a30 : 0x5f8a2a)); f.rotation.x = -Math.PI / 2; f.position.set(-235 + (i % 2) * 18, 0.04, 78 + (i >> 1) * 12 - 6); world.add(f); }
  landmark('farm', "June's Farm Stand", 'MB', -205, 45, [-192, 13], '#e86a5a');
  // Beef's house (doghouse)
  box(3, 2.4, 3, 0xd8c098, -205, 1.2, 32, world); const bh = signMesh('BEEF (OUT)', 3, 0.7); bh.position.set(-205, 2.9, 33.6); world.add(bh); addColl(-205, 32, 3, 3);
  // Town Hall
  const th = building(-110, -42, 30, 18, 12, 0xe8e0d0, 0x8a7a60, { doorC: 0x6a4a2a });
  for (let i = 0; i < 6; i++) cyl(0.8, 11, 0xf4f0e8, -12.5 + i * 5, 5.5, 10.2, th);
  const ths = signMesh(['TOWN HALL', 'H.O.A. TRIBUNAL: IN SESSION'], 16, 3.2, { bg: '#b8a8e8' }); ths.position.set(0, 14.8, 9.5); th.add(ths);
  landmark('townhall', 'Town Hall', 'MB', -110, -42, [-110, -20], '#b8a8e8');
  // Brick's Market (the van)
  const van = new THREE.Group(); van.position.set(-110, 0, 118); world.add(van);
  box(12, 5, 5, 0x20a0a8, 0, 3, 0, van); box(3, 3, 4.8, 0x187880, 6.5, 2.2, 0, van); [-4, 4].forEach(x => [-2.5, 2.5].forEach(z => cyl(1, 0.8, 0x222222, x, 1, z, van).rotation.x = Math.PI / 2));
  const bv = signMesh(["BRICK'S MARKET", 'HALF UP FRONT'], 9, 2.4, { bg: '#20a0a8', fg: '#fff' }); bv.position.set(0, 3.4, -2.55); bv.rotation.y = Math.PI; van.add(bv);
  addColl(-110, 118, 15, 5);
  landmark('brick', "Brick's Market", 'MB', -110, 118, [-110, 104], '#20a0a8');
  // Mort's garden: clock flowers + wheel
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, x = -215 + Math.cos(a) * 11, z = 120 + Math.sin(a) * 9; box(0.3, 1.4, 0.3, 0x5a3a8a, x, 0.7, z, world); }
  for (let i = 0; i < 9; i++) { const x = -221 + (i % 3) * 6, z = 115 + ((i / 3) | 0) * 5; cyl(0.1, 1.4, 0x3a8a3a, x, 0.7, z, world); const c = cyl(0.7, 0.15, 0xfff8e0, x, 1.5, z, world); c.rotation.x = Math.PI / 2; }
  const wh = new THREE.Group(); wh.position.set(-206, 5, 124); world.add(wh); const whd = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.5, 12), [M(0x6a58a8), M(0xffd866), M(0x6a58a8)]); whd.rotation.x = Math.PI / 2; wh.add(whd); cyl(0.4, 5, 0x444444, -206, 2.5, 124, world); FXM.wheel = whd;
  const ms = signMesh(['DO NOT PICK', 'THE MINUTES'], 6, 2); ms.position.set(-215, 2, 109.5); world.add(ms);
  landmark('mort', "Mort's Garden", 'MB', -215, 120, [-215, 104], '#6a58a8');
  // Channel Six
  const c6 = building(-215, -120, 24, 16, 10, 0x2050c0, 0x10285a, {});
  cyl(0.4, 14, 0xcccccc, 6, 17, 0, c6); sph(1, 0xff3030, 6, 24.5, 0, c6, { emissive: 0xff0000, emissiveIntensity: 0.8 });
  const c6s = signMesh(['CHANNEL SIX', 'NEWS • HOLD THAT NOTE!'], 14, 3, { bg: '#1340a8', fg: '#ffd000' }); c6s.position.set(0, 8, 8.2); c6.add(c6s);
  landmark('ch6', 'Channel Six', 'MB', -215, -120, [-215, -100], '#58a8ff');
  // Data Center hill
  const hill = new THREE.Mesh(new THREE.SphereGeometry(16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0x6a9a40)); hill.position.set(-110, 0, -126); hill.scale.y = 0.55; hill.castShadow = hill.receiveShadow = true; world.add(hill);
  CIRC.push({ x: -110, z: -126, r: 15 });
  for (let i = 0; i < 3; i++) { const f = cyl(2, 0.6, 0x444a55, -116 + i * 6, 8.6, -126, world); }
  box(6, 4, 2, 0x30343c, -110, 2, -110.5, world); const dbtn = sph(0.8, 0xff2020, -110, 4.6, -110.5, world, { emissive: 0xff0000, emissiveIntensity: 1 });
  const dcs = signMesh(['DATA CENTER', 'DO NOT PRESS'], 7, 2.2, { bg: '#30343c', fg: '#ff5050' }); dcs.position.set(-110, 6.8, -109.4); world.add(dcs);
  landmark('data', 'The Data Center', 'MB', -110, -126, [-110, -103], '#ff5050');
  // Trish & Diane's flat
  const fl = building(-293, 30, 14, 18, 12, 0xd8a8b8, 0x6a3848, { rot: Math.PI / 2 });
  landmark('flat', "Trish & Diane's Flat", 'MB', -293, 30, [-276, 30], '#d84878');
  // Dome Guard booth (Officer Todd)
  box(4, 4, 4, 0x58783a, 18, 2, 18, world); box(4.6, 0.5, 4.6, 0x3a5228, 18, 4.2, 18, world); addColl(18, 18, 4, 4);
  landmark('booth', 'Dome Guard Booth', 'MB', 18, 18, [16, 10], '#7aa850');
  // --- Pocket Lantern ---
  building(115, 32, 18, 14, 8, 0xf2e6c8, 0x30a898, { pitched: true });
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), M(0x4a7a2a)); f.rotation.x = -Math.PI / 2; f.position.set(132 + (i % 3) * 6, 0.05, 55 + (i / 3 | 0) * 9); world.add(f); for (let k = 0; k < 4; k++) sph(0.5, pick([0xff7090, 0xffd040, 0xc0a8f0]), 131 + (i % 3) * 6 + (k % 2) * 2, 0.5, 53 + (i / 3 | 0) * 9 + (k >> 1) * 3, world); }
  landmark('house', "Will & Erin's", 'PL', 115, 32, [115, 15], '#30a898');
  const fp = building(220, 38, 22, 14, 8, 0xe88020, 0x3a3a48, {});
  const fps = signMesh(['FLOW PROS', 'PLUMBING • ALL GAS, BRO'], 13, 2.6, { bg: '#3a3a48', fg: '#f8c060' }); fps.position.set(0, 6.6, 7.2); fp.add(fps);
  landmark('flowpros', 'Flow Pros Yard', 'PL', 220, 38, [220, 15], '#e88020');
  // Sunkeep: the Great Lantern
  cyl(5, 26, 0xd8d0c0, 120, 13, -42, world); cyl(6, 1.2, 0x8a7a60, 120, 26.6, -42, world); addColl(120, -42, 10, 10);
  const lantern = sph(3.8, 0xffe080, 120, 30.5, -42, world, { emissive: 0xffb030, emissiveIntensity: 0.9 }); FXM.lantern = lantern;
  const crack = box(0.3, 6, 0.3, 0x202020, 121.5, 30.5, -38.6, world); crack.rotation.z = 0.4;
  landmark('sunkeep', 'Sunkeep (the Great Lantern)', 'PL', 120, -42, [120, -26], '#ffb030');
  const bs = building(220, -45, 20, 16, 9, 0x2a3040, 0x40a0ff, {});
  const bss = signMesh(["LIL BOTTIE", "CLANKIN' IN THE CLOUD"], 13, 2.8, { bg: '#10141c', fg: '#40a0ff' }); bss.position.set(0, 7, 8.2); bs.add(bss);
  landmark('bottie', "Bottie's Studio", 'PL', 220, -45, [220, -26], '#40a0ff');
  // the Pier + warm rock
  box(8, 0.6, 26, 0x8a6a48, 190, 0.5, -192, world);
  sph(4, 0x7a7a70, 212, 0.6, -196, world); CIRC.push({ x: 212, z: -196, r: 4 });
  landmark('pier', 'The Pier (warm rock)', 'PL', 196, -190, [182, -176], '#c84838');
  building(120, 148, 14, 12, 7, 0xd8d0b8, 0x7a6048, { pitched: true });
  box(10, 0.4, 4, 0x9a7a58, 120, 0.4, 141.5, world);
  landmark('pappy', "Pappy's Porch", 'PL', 120, 148, [120, 132], '#a0a0b0');
  box(4, 3.5, 4, 0xb06038, 308, 1.75, 18, world); addColl(308, 18, 4, 4);
  const rc = signMesh(['ROAD CLOSED', '(OPINION)'], 6, 2.2, { bg: '#ff9030' }); rc.position.set(318, 2.2, 0); rc.rotation.y = -Math.PI / 2; world.add(rc); box(0.4, 1.2, 9, 0xffffff, 318, 0.6, 0, world);
  landmark('hank', "Hank's Road Post", 'PL', 308, 18, [300, 10], '#b06038');
  const grate = cyl(7, 0.3, 0x2a2a30, 230, 0.15, 150, world); for (let i = -3; i <= 3; i++) box(13, 0.4, 0.5, 0x555560, 230, 0.35, 150 + i * 1.8, world);
  const sps = signMesh(['THE SEEP', 'DO NOT LISTEN TO THE DRAIN'], 7, 2, { bg: '#2a2a30', fg: '#ff7ad8' }); sps.position.set(230, 2.4, 140.5); world.add(sps);
  landmark('seep', 'The Seep (drain)', 'PL', 230, 150, [230, 136], '#ff7ad8');
}
function freeSpot(x, z, w, d, pad = 4, roadPad = 3) {
  for (const c of COLL) if (x + w / 2 + pad > c.x0 && x - w / 2 - pad < c.x1 && z + d / 2 + pad > c.z0 && z - d / 2 - pad < c.z1) return false;
  for (const c of CIRC) if (Math.abs(x - c.x) < w / 2 + c.r + pad && Math.abs(z - c.z) < d / 2 + c.r + pad) return false;
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (!L.door) continue; if (dist2(x, z, L.door.x, L.door.z) < 144) return false; }
  for (let ox = -w / 2; ox <= w / 2; ox += w / 2) for (let oz = -d / 2; oz <= d / 2; oz += d / 2) if (onRoad(x + ox, z + oz, roadPad)) return false;
  return true;
}
function buildFiller() {
  const MBC = [0xe8d8b0, 0xc8b8a0, 0xd8c8c8, 0xb8c8d0, 0xe0c890], PLC = [0xf2e6c8, 0xe8f0f8, 0xf8e0d0, 0xd8e8d0, 0xf0e8b0];
  const roofs = [0x8a4a3a, 0x4a5a7a, 0x5a7a4a, 0x7a5a8a, 0x3a3a48];
  let n = 0;
  for (let tries = 0; tries < 900 && n < 70; tries++) {
    const x = -300 + srand() * 620, z = -200 + srand() * 380;
    const w = 9 + srand() * 7, d = 8 + srand() * 6, h = 5 + srand() * 6;
    const mb = inDome(x, z);
    if (mb && Math.hypot(x - DC.x, z - DC.z) > DR - 16) continue;
    if (!mb && x < 40) continue;
    if (inLake(x, z) || z < -170) continue;
    // must be near a road (lots face streets)
    if (!onRoad(x, z, 14)) continue;
    if (!freeSpot(x, z, w, d)) continue;
    building(x, z, w, d, h, pick(mb ? MBC : PLC), pick(roofs), { pitched: !mb && srand() > 0.3 }); FILLER.push({ x, z, w, d, h });
    n++;
  }
}
const TREE_POS = [];
function buildTrees() {
  for (let tries = 0; tries < 1200 && TREE_POS.length < 140; tries++) {
    const x = -320 + srand() * 640, z = -215 + srand() * 420;
    if (inLake(x, z) || onRoad(x, z, 3)) continue;
    const dd = Math.hypot(x - DC.x, z - DC.z); if (Math.abs(dd - DR) < 5) continue;
    if (!freeSpot(x, z, 2, 2, 2)) continue;
    TREE_POS.push([x, z, 0.8 + srand() * 0.7, dd < DR ? 0 : x > 40 ? 1 : 2]);
  }
  const n = TREE_POS.length;
  const tr = new THREE.InstancedMesh(geoCyl, M(0x6a4a2a), n), cr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), M(0x3f8a3a), n);
  tr.castShadow = cr.castShadow = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  TREE_POS.forEach(([x, z, s, k], i) => {
    m4.compose(new THREE.Vector3(x, 2 * s, z), q, new THREE.Vector3(0.7 * s, 4 * s, 0.7 * s)); tr.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, 5.5 * s, z), q, new THREE.Vector3(3 * s, 3.4 * s, 3 * s)); cr.setMatrixAt(i, m4);
    cr.setColorAt(i, col.set(k === 2 ? 0x8a8a3a : k === 1 ? pick([0x3f8a3a, 0x4a9a40, 0x2f7a3a]) : pick([0x5a9a3a, 0x7aa83a, 0x4a8a2a])));
    CIRC.push({ x, z, r: 0.9 * s });
  });
  world.add(tr); world.add(cr);
}
// ===== breakable props: the town remembers =====
const PROP_DEF = {
  glennsign: { v: 40, name: 'Glenn campaign sign', side: 'MB' }, tempsign: { v: 30, name: 'TEMPORARY sign', side: 'MB' },
  hydrant: { v: 25, name: 'hydrant' }, trash: { v: 10, name: 'trash can' }, lamp: { v: 60, name: 'street lamp' },
  cone: { v: 5, name: 'traffic cone' }, crate: { v: 15, name: 'county zucchini crate', side: 'MB' },
  mailbox: { v: 20, name: 'mailbox', side: 'PL' }, fence: { v: 15, name: 'picket fence', side: 'PL' }, gnome: { v: 35, name: 'garden gnome', side: 'PL' },
  boulder: { v: 0, name: 'boulder' },
};
function makePropMesh(type) {
  const g = new THREE.Group();
  switch (type) {
    case 'glennsign': { box(0.2, 2.2, 0.2, 0x6a4a2a, 0, 1.1, 0, g); const s = signMesh(['RE-ELECT GLENN', 'AGAIN.'], 2.6, 1.4, { bg: '#b8a8e8' }); s.position.y = 2.4; g.add(s); break; }
    case 'tempsign': { box(0.2, 2.2, 0.2, 0x6a4a2a, 0, 1.1, 0, g); const s = signMesh(['TEMPORARY'], 2.6, 0.9, { bg: '#ffe14a' }); s.position.y = 2.3; g.add(s); break; }
    case 'hydrant': cyl(0.35, 1, 0xd02020, 0, 0.5, 0, g); sph(0.38, 0xd02020, 0, 1.05, 0, g); break;
    case 'trash': cyl(0.45, 1.1, 0x50705a, 0, 0.55, 0, g); cyl(0.5, 0.12, 0x3a5040, 0, 1.15, 0, g); break;
    case 'lamp': cyl(0.15, 6, 0x50545a, 0, 3, 0, g); box(1.4, 0.2, 0.3, 0x50545a, 0.6, 6, 0, g); { const b = new THREE.Mesh(geoSph, LAMP_MAT); b.scale.set(0.7, 0.5, 0.7); b.position.set(1.2, 5.8, 0); g.add(b); } break;
    case 'cone': cone(0.35, 0.9, 0xff7020, 0, 0.45, 0, g); break;
    case 'crate': box(1.1, 0.8, 0.8, 0xb08850, 0, 0.4, 0, g); for (let i = 0; i < 3; i++) { const z = cyl(0.13, 0.7, 0x2f7a2a, -0.3 + i * 0.3, 0.9, 0, g); z.rotation.z = Math.PI / 2; } break;
    case 'mailbox': box(0.15, 1.1, 0.15, 0x6a4a2a, 0, 0.55, 0, g); box(0.5, 0.45, 0.8, pick([0x3060c0, 0xc03030, 0x303030]), 0, 1.3, 0, g); break;
    case 'fence': for (let i = 0; i < 4; i++) box(0.2, 1, 0.12, 0xfafafa, -0.9 + i * 0.6, 0.5, 0, g); box(2.2, 0.15, 0.08, 0xfafafa, 0, 0.7, 0, g); break;
    case 'gnome': cone(0.3, 0.6, 0xd02020, 0, 0.95, 0, g); sph(0.22, 0xf0c8a0, 0, 0.6, 0, g); cyl(0.25, 0.5, 0x3060c0, 0, 0.25, 0, g); break;
    case 'boulder': { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 0), M(0x8a8478)); b.position.y = 1.3; b.castShadow = true; g.add(b); break; }
  }
  return g;
}
function addProp(type, x, z, rot = 0) {
  const mesh = makePropMesh(type); mesh.position.set(x, 0, z); mesh.rotation.y = rot; world.add(mesh);
  const p = { id: PROPS.length, type, x, z, x0: x, z0: z, r: type === 'boulder' ? 1.8 : type === 'fence' ? 1.1 : 0.7, mesh, broken: false, vx: 0, vz: 0, vy: 0, spin: 0, t: 0, def: PROP_DEF[type] };
  PROPS.push(p); return p;
}
function buildProps() {
  seedS = 777;
  for (const [x1, z1, x2, z2] of ROADS) {
    const vert = x1 === x2, len = vert ? Math.abs(z2 - z1) : Math.abs(x2 - x1);
    for (let t = 10; t < len - 5; t += 15) {
      for (const sd of [-1, 1]) {
        if (srand() < 0.3) continue;
        const off = ROAD_W / 2 + 2.2;
        const x = vert ? x1 + sd * off : Math.min(x1, x2) + t, z = vert ? Math.min(z1, z2) + t : z1 + sd * off;
        if (onRoad(x, z, 0.5)) continue;
        if (!freeSpot(x, z, 1, 1, 1.5, 0.3)) continue;
        if (Math.abs(Math.hypot(x - DC.x, z - DC.z) - DR) < 4) continue;
        const mb = inDome(x, z);
        const r = srand();
        let type;
        if (r < 0.22) type = 'lamp';
        else if (mb) type = r < 0.42 ? 'glennsign' : r < 0.55 ? 'tempsign' : r < 0.68 ? 'hydrant' : r < 0.8 ? 'trash' : r < 0.9 ? 'crate' : 'cone';
        else type = r < 0.42 ? 'mailbox' : r < 0.6 ? 'fence' : r < 0.72 ? 'hydrant' : r < 0.84 ? 'trash' : r < 0.93 ? 'gnome' : 'cone';
        addProp(type, x, z, vert ? Math.PI / 2 : 0);
      }
    }
  }
  // extra Glenn signs on Town Hall lawn + boulders on Hank's stretch
  for (let i = 0; i < 6; i++) addProp('glennsign', -130 + i * 8, -12);
  [[250, -4], [280, 3], [300, -2], [228, 2]].forEach(([x, z]) => addProp('boulder', x, z));
}
// ===== collectibles =====
const PATCH_NOTES = [
  '0.46.9: Zucchini are now throwable. They always were. Now it is official.',
  '0.47.0: Fixed the Dome. (Dome not fixed.)',
  '0.47.1: Pump four makes a new noise. This is intended.',
  '0.47.2: Hats now spawn spawns. Do not report this.',
  '0.47.3: Air is still free. Removed "free" from air. Re-added it after complaints.',
  '0.47.4: Mayor Glenn now respawns on loss. He always did.',
  '0.47.5: Reedkin can no longer eat the laugh track. Mostly.',
  '0.47.6: Cars now remember what they hit. So does the town.',
  '0.47.7: Lil Cache\'s button now has a cover. The cover has a button.',
  '0.47.8: Works on my machine.',
];
const DIANE_NOTES = [
  'Took the last can. Left two cans. Math is fine. - D.',
  'Your mother says I\'m not real. I pay half the rent. I\'m real. - Diane',
  'Somebody hit the mailbox. It wasn\'t me. I don\'t drive. - D.',
  'Left you a can by the pier. The big turtle was nice about it. - Diane',
  'Trish, stop yelling at the speakerphone. I can hear you from the fridge. - D.',
  'Diane is nice. Nobody asks. (Left this one for myself.) - D.',
];
const PICKUP_SPOTS = {
  patch: [[-250, -60], [-170, -140], [-80, 70], [-280, 85], [-60, -60], [40, -20], [140, -95], [260, 80], [300, -120], [90, 160]],
  diane: [[-300, 45], [-140, 140], [200, -175], [-30, 60], [250, 120], [160, -150]],
};
function buildPickups() {
  PICKUP_SPOTS.patch.forEach(([x, z], i) => { const m = new THREE.Group(); box(1.2, 1.6, 0.1, 0xffffff, 0, 0, 0, m, { emissive: 0x88ccff, emissiveIntensity: 0.6 }); m.position.set(x, 1.6, z); world.add(m); PICKUPS.push({ kind: 'patch', i, x, z, mesh: m, got: false }); });
  PICKUP_SPOTS.diane.forEach(([x, z], i) => { const m = new THREE.Group(); cyl(0.4, 0.9, 0xc8c8d0, 0, 0, 0, m, { emissive: 0xff88cc, emissiveIntensity: 0.4 }); const n = box(0.9, 0.6, 0.05, 0xfff8a0, 0, 0.9, 0, m); m.position.set(x, 1.2, z); world.add(m); PICKUPS.push({ kind: 'diane', i, x, z, mesh: m, got: false }); });
}
// ===== static minimap image =====
let MAPIMG = null;
const MAP_X0 = -330, MAP_Z0 = -230, MAP_W = 660, MAP_H = 460;
function buildMapImage() {
  const c = document.createElement('canvas'); c.width = MAP_W; c.height = MAP_H; const g = c.getContext('2d');
  g.fillStyle = '#5f9640'; g.fillRect(0, 0, MAP_W, MAP_H);
  g.fillStyle = '#a89868'; g.fillRect(0, 0, 330, MAP_H);
  g.fillStyle = '#7ea84e'; g.beginPath(); g.arc(DC.x - MAP_X0, DC.z - MAP_Z0, DR, 0, 7); g.fill();
  g.strokeStyle = '#d8f0ff'; g.lineWidth = 3; g.beginPath(); g.arc(DC.x - MAP_X0, DC.z - MAP_Z0, DR, 0, 7); g.stroke();
  g.fillStyle = '#2f7fc0'; g.fillRect(92 - MAP_X0, 0, 238, -180 - MAP_Z0);
  g.fillStyle = '#33363c';
  for (const [x1, z1, x2, z2] of ROADS) { const h = ROAD_W / 2; g.fillRect(Math.min(x1, x2) - h - MAP_X0, Math.min(z1, z2) - h - MAP_Z0, Math.abs(x2 - x1) + ROAD_W, Math.abs(z2 - z1) + ROAD_W); }
  g.fillStyle = '#d8d0c0'; for (const c2 of COLL) g.fillRect(c2.x0 - MAP_X0, c2.z0 - MAP_Z0, c2.x1 - c2.x0, c2.z1 - c2.z0);
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (!L.door) continue; g.fillStyle = L.color; g.beginPath(); g.arc(L.x - MAP_X0, L.z - MAP_Z0, 6, 0, 7); g.fill(); }
  MAPIMG = c;
}
