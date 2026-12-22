// ===== town20.js: fill the empty blocks so the streets read as a lived-in town =====
// Seen from above, most blocks were a field of lawn with two or three buildings in it. This lines the streets with
// houses facing the road (front walk, driveway, picket fence or hedge, bushes with flowers, a mailbox, a yard tree)
// and puts small shops with paved forecourts on the main drag, then fills the backs of the blocks with stands of trees.
// It runs inside the original buildWorld (via decorateStreets) so the later passes dress these buildings and trees
// exactly like the old ones. It never builds on a road, a landmark, a pickup, a prop, or any spot the game's
// missions, people and scenes name in their code (EXCL20 below, gathered from every source file).
const T20 = { houses: 0, shops: 0, trees: 0, fences: 0, hedges: 0, bushes: 0, err: 0, firstErr: null, lots: [], blds: [], circ: [], att: [], rej: { zone: 0, free: 0, excl: 0, pick: 0, prop: 0, lot: 0 } };
const EXCL20 = [[-306.0,10.0],[-300.0,0.0],[-300.0,45.0],[-280.0,-120.0],[-280.0,-40.0],[-280.0,85.0],[-276.0,30.0],[-260.0,-100.0],[-260.0,-90.0],[-260.0,-50.0],[-260.0,-45.0],[-260.0,-40.0],[-260.0,-30.0],[-260.0,0.0],[-260.0,60.0],[-260.0,90.0],[-250.0,-120.0],[-250.0,-70.0],[-250.0,-60.0],[-250.0,40.0],[-250.0,96.0],[-245.0,82.0],[-240.0,0.0],[-240.0,90.0],[-232.0,-52.0],[-232.0,128.0],[-232.0,130.0],[-215.0,-110.0],[-215.0,-100.0],[-215.0,-95.0],[-215.0,-90.0],[-215.0,-15.0],[-215.0,-14.0],[-215.0,-12.0],[-215.0,-8.0],[-215.0,-6.0],[-215.0,104.0],[-212.0,-9.0],[-210.0,-90.0],[-210.0,90.0],[-209.0,-104.0],[-209.0,104.0],[-208.0,-12.0],[-205.0,24.0],[-205.0,35.5],[-200.0,-140.0],[-200.0,-80.0],[-200.0,-60.0],[-200.0,6.0],[-200.0,117.0],[-197.0,16.0],[-196.0,26.0],[-192.0,13.0],[-186.0,8.0],[-186.0,13.0],[-170.0,-140.0],[-170.0,40.0],[-160.0,-150.0],[-160.0,-140.0],[-160.0,-90.0],[-160.0,-60.0],[-160.0,0.0],[-160.0,40.0],[-160.0,45.0],[-160.0,50.0],[-160.0,60.0],[-160.0,90.0],[-160.0,120.0],[-160.0,140.0],[-160.0,150.0],[-160.0,172.0],[-160.0,210.0],[-150.0,-120.0],[-150.0,-80.0],[-150.0,80.0],[-150.0,178.0],[-146.0,172.0],[-140.0,-14.0],[-140.0,13.0],[-140.0,140.0],[-134.0,-26.0],[-130.0,-126.0],[-128.0,33.0],[-128.0,224.0],[-122.0,25.0],[-122.0,35.0],[-120.0,180.0],[-120.0,201.0],[-117.0,-18.0],[-117.0,-8.0],[-112.0,-9.0],[-110.0,-126.0],[-110.0,-107.0],[-110.0,-103.0],[-110.0,-100.0],[-110.0,-90.0],[-110.0,-84.0],[-110.0,-20.0],[-110.0,16.0],[-110.0,22.0],[-110.0,90.0],[-110.0,104.0],[-108.0,-14.0],[-104.0,31.0],[-104.0,96.0],[-104.0,104.0],[-103.0,-18.0],[-103.0,8.0],[-103.0,15.0],[-100.0,0.0],[-100.0,90.0],[-100.0,140.0],[-98.0,25.0],[-98.0,30.0],[-98.0,35.0],[-97.0,110.0],[-96.0,-112.0],[-96.0,20.0],[-96.0,108.0],[-88.0,66.0],[-84.0,0.0],[-80.0,-3.0],[-80.0,70.0],[-80.0,90.0],[-70.0,80.0],[-60.0,-100.0],[-60.0,-90.0],[-60.0,-60.0],[-60.0,-45.0],[-60.0,-40.0],[-60.0,-30.0],[-60.0,0.0],[-60.0,40.0],[-60.0,50.0],[-60.0,60.0],[-60.0,90.0],[-60.0,186.0],[-60.0,214.0],[-51.0,-40.0],[-50.0,20.0],[-50.0,50.0],[-30.0,0.0],[-30.0,6.0],[-30.0,30.0],[-30.0,60.0],[-20.0,-50.0],[0.0,30.0],[4.0,52.0],[8.0,-30.0],[9.0,-46.0],[12.0,20.0],[12.0,30.0],[12.0,34.0],[14.0,46.0],[16.0,-56.0],[16.0,10.0],[20.0,-10.0],[20.0,210.0],[22.0,-16.0],[24.0,-40.0],[28.0,-14.0],[28.0,236.0],[30.0,-60.0],[30.0,-20.0],[30.0,-14.0],[30.0,-10.0],[30.0,0.0],[32.0,27.0],[36.0,-5.0],[40.0,-20.0],[40.0,-10.0],[40.0,0.0],[40.0,9.0],[40.0,14.0],[40.0,40.0],[44.0,22.0],[45.0,45.0],[48.0,48.0],[50.0,14.0],[55.0,12.0],[60.0,186.0],[60.0,205.0],[69.0,0.0],[70.0,-140.0],[70.0,-110.0],[70.0,-70.0],[70.0,-60.0],[70.0,-20.0],[70.0,0.0],[70.0,30.0],[70.0,50.0],[70.0,60.0],[70.0,110.0],[72.0,0.0],[76.0,76.0],[80.0,60.0],[80.0,90.0],[90.0,-80.0],[90.0,-20.0],[90.0,-8.0],[90.0,14.0],[90.0,110.0],[90.0,160.0],[90.0,170.0],[92.0,-14.0],[92.0,112.0],[95.0,130.0],[96.0,-62.0],[96.0,22.0],[98.0,44.0],[100.0,0.0],[100.0,6.0],[110.0,201.0],[112.0,8.0],[112.0,20.0],[115.0,0.0],[115.0,15.0],[116.0,22.0],[118.0,26.0],[120.0,-150.0],[120.0,-120.0],[120.0,-28.0],[120.0,-26.0],[120.0,-24.0],[120.0,0.0],[120.0,110.0],[120.0,128.0],[120.0,132.0],[122.0,132.0],[124.0,140.0],[134.0,21.0],[140.0,-95.0],[140.0,92.0],[140.0,116.0],[140.0,125.0],[142.0,162.0],[150.0,-170.0],[150.0,-130.0],[150.0,-60.0],[150.0,4.0],[150.0,60.0],[158.0,-172.0],[160.0,-150.0],[160.0,-100.0],[160.0,60.0],[168.0,176.0],[170.0,-172.0],[170.0,-165.0],[170.0,-160.0],[170.0,-140.0],[170.0,-110.0],[170.0,-60.0],[170.0,0.0],[170.0,20.0],[170.0,40.0],[170.0,60.0],[170.0,90.0],[170.0,100.0],[170.0,110.0],[170.0,160.0],[170.0,170.0],[170.0,192.0],[170.0,210.0],[175.0,0.0],[176.0,176.0],[176.0,182.0],[180.0,-150.0],[182.0,-176.0],[182.0,-170.0],[184.0,184.0],[196.0,0.0],[200.0,-175.0],[200.0,70.0],[200.0,90.0],[200.0,112.0],[200.0,205.0],[204.0,28.0],[205.0,-186.0],[212.0,-196.0],[214.0,-28.0],[214.0,6.0],[220.0,-110.0],[220.0,-26.0],[220.0,-22.0],[220.0,0.0],[220.0,15.0],[220.0,110.0],[220.0,116.0],[222.0,128.0],[226.0,140.0],[228.0,2.0],[228.0,128.0],[230.0,110.0],[230.0,128.0],[230.0,136.0],[230.0,140.0],[232.0,22.0],[236.0,-70.0],[236.0,20.0],[240.0,-104.0],[244.0,-64.0],[246.0,-56.0],[246.0,28.0],[250.0,-130.0],[250.0,-90.0],[250.0,-20.0],[250.0,-4.0],[250.0,62.0],[250.0,120.0],[250.0,196.0],[252.0,-62.0],[252.0,205.0],[252.0,226.0],[260.0,-80.0],[260.0,-60.0],[260.0,80.0],[262.0,236.0],[270.0,-140.0],[270.0,-110.0],[270.0,-60.0],[270.0,-40.0],[270.0,0.0],[270.0,20.0],[270.0,50.0],[270.0,54.0],[270.0,90.0],[270.0,110.0],[279.0,60.0],[280.0,3.0],[290.0,60.0],[292.0,-40.0],[292.0,92.0],[300.0,-120.0],[300.0,-2.0],[300.0,0.0],[300.0,10.0],[300.0,130.0],[300.0,150.0],[312.0,132.0],[314.0,8.0],[318.0,-160.0],[318.0,0.0]];
let seed20 = 7741; const r20 = () => (seed20 = (seed20 * 16807) % 2147483647) / 2147483647;
const pick20 = a => a[(r20() * a.length) | 0];
const DEC20 = new Map(); const _m20 = new THREE.Matrix4(), _q20 = new THREE.Quaternion(), _e20 = new THREE.Euler(), _p20 = new THREE.Vector3(), _s20 = new THREE.Vector3();
function put20(geo, x, y, z, ry, sx, sy, sz, color, kind) {
  const g = geo.clone(); _q20.setFromEuler(_e20.set(0, ry, 0)); _m20.compose(_p20.set(x, y, z), _q20, _s20.set(sx, sy, sz)); g.applyMatrix4(_m20);
  const k = kind + '|' + color + '|' + Math.floor(x / 80) + '|' + Math.floor(z / 80); if (!DEC20.has(k)) DEC20.set(k, []); DEC20.get(k).push(g); // 80 m chunks so the camera can skip what it can't see
}
const dbox20 = (w, h, d, x, y, z, ry, color, kind, ts) => put20(uvBox19(w, h, d, ts || 2), x, y, z, ry, w, h, d, color, kind);
const BUSH20 = new THREE.IcosahedronGeometry(1, 1), BLOOM20 = new THREE.IcosahedronGeometry(1, 0);
function zone20(x, z) {
  if (inLake(x, z) || z < -166) return null;
  if (inDome(x, z)) return Math.hypot(x - DC.x, z - DC.z) < DR - 15 ? 'MB' : null;
  if (x > 40 && x < 302 && z > -164 && z < 162) return 'PL';
  return null;
}
function free20(x, z, w, d, pad) { const r = free20b(x, z, w, d, pad); if (T20.att && T20.att.length < 4000) T20.att.push([x, z, w, d, r === true ? 'ok' : r]); return r === true; }
function free20b(x, z, w, d, pad) {
  for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (!zone20(x + ox * w / 2, z + oz * d / 2)) return (T20.rej.zone++, 'zone');
  for (const c of COLL) if (x + w / 2 + pad > c.x0 && x - w / 2 - pad < c.x1 && z + d / 2 + pad > c.z0 && z - d / 2 - pad < c.z1) return (T20.rej.free++, 'free');
  for (const c of CIRC) if (!TREEC20.has(c) && Math.abs(x - c.x) < w / 2 + c.r + 0.6 && Math.abs(z - c.z) < d / 2 + c.r + 0.6) return (T20.rej.circ = (T20.rej.circ || 0) + 1, 'circ');
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (L.door && Math.abs(L.door.x - x) < w / 2 + 6 && Math.abs(L.door.z - z) < d / 2 + 6) return (T20.rej.door = (T20.rej.door || 0) + 1, 'door'); }
  if (doorBlocked24(x - w / 2, x + w / 2, z - d / 2, z + d / 2)) return (T20.rej.door24 = (T20.rej.door24 || 0) + 1, 'door24'); // never in front of another building's door
  for (let ox = -w / 2; ox <= w / 2; ox += w / 2) for (let oz = -d / 2; oz <= d / 2; oz += d / 2) if (onRoad(x + ox, z + oz, 3)) return (T20.rej.road = (T20.rej.road || 0) + 1, 'road');
  for (const [ex, ez] of EXCL20) if (Math.hypot(Math.max(0, Math.abs(ex - x) - w / 2), Math.max(0, Math.abs(ez - z) - d / 2)) < 4.5) return (T20.rej.excl++, 'excl');
  for (const p of PICKUPS) if (Math.abs(p.x - x) < w / 2 + 5 && Math.abs(p.z - z) < d / 2 + 5) return (T20.rej.pick++, 'pick');
  for (const p of PROPS) { const q = p.mesh ? p.mesh.position : p; if (q && Math.abs(q.x - x) < w / 2 + 2 && Math.abs(q.z - z) < d / 2 + 2) return (T20.rej.prop++, 'prop'); }
  for (const L of T20.lots) if (x + w / 2 + pad > L.x0 && x - w / 2 - pad < L.x1 && z + d / 2 + pad > L.z0 && z - d / 2 - pad < L.z1) return (T20.rej.lot++, 'lot');
  return true;
}
const HOUSE20 = { MB: [0xe6dcc4, 0xd6c8a8, 0xc9d3c3, 0xdcc6b6, 0xc8cdd6, 0xe8d6a0], PL: [0xf3e2b8, 0xcfe0ee, 0xf2cfc0, 0xd2e6c4, 0xece0f2, 0xfff1d6, 0xbfd8d0] };
const ROOF20 = [0x7a3e34, 0x5a4a44, 0x44506e, 0x4f6a44, 0x3e3c48, 0x8a5a3a, 0x6e3a2e, 0x58606a, 0x6a5078];
const SHOP20 = [0xd8b48a, 0xa8b8c8, 0xc89a88, 0xe0d0a8, 0x9ab098];
const GREEN20 = [0x3f7a34, 0x4a8a3a, 0x356c30, 0x5a9440];
const FLOWER20 = [0xf06a8a, 0xffd23a, 0xffffff, 0xb070e0, 0xff8a3a];
const SHOPN20 = {
  MB: [['TEMPORARY HARDWARE', 'SINCE LAST TUESDAY'], ['PERMIT PENDING', 'CAFE'], ['H.O.A. PAINTS', 'BEIGE & ALSO BEIGE'], ['CLOSE ENOUGH', 'TAILORING'], ['DOME SWEET DOME', 'GIFTS'], ['RECOUNT BOOKS', 'USED, RE-USED'], ['FINE PRINT', 'COPY & NOTARY']],
  PL: [['WICK & SONS', 'CANDLES'], ['THE DIM BULB', 'DINER'], ['LANTERN LAUNDRY', 'WE GLOW CLEAN'], ['SEEP CREEK BAIT', 'LIVE-ISH'], ['GLOW-UP', 'SALON'], ['AFTER DARK', 'DONUTS'], ['POCKET PHARMACY', 'OPEN TILL DUSK']] };
const SIGNC20 = [['#f4e6c0', '#3a2a1a'], ['#2a4a6a', '#fff4d0'], ['#7a2a2a', '#fff'], ['#2f5a3a', '#f8f0d8'], ['#e8b84a', '#2a1a10']];
const PARK20 = [], CARC20 = [0x8a2a2a, 0x2a4a6a, 0xc8c8c0, 0x3a3a40, 0x6a7a5a, 0xd8c8a0, 0x4a6a8a, 0x9a4a2a];
// a car in about half the driveways: static, solid, not a vehicle you can take
function parked20() {
  for (const P of PARK20) {
    const [x, z] = P.W(P.du, P.v), type = r20() < 0.8 ? 'traffic' : (r20() < 0.5 ? 'yukon' : 'van');
    const yaw = P.rot + (r20() < 0.5 ? 0 : Math.PI), g = buildCarMesh(type, pick20(CARC20)); g.position.set(x, 0, z); g.rotation.y = yaw; g.userData.parked20 = true; world.add(g);
    const side = Math.abs(Math.sin(P.rot)) > 0.5, L = type === 'traffic' ? 4.6 : 5.8, Wd = 2.4; addColl(x, z, side ? L : Wd, side ? Wd : L); T20.blds.push([x, z]); T20.cars = (T20.cars || 0) + 1;
  }
}
// small parks where a block still has a big open patch: a paved cross of paths, a fountain or gazebo, benches, flower beds
function parks20(only, quota, PW, PD, rp) {
  const tries = []; for (let x = -300; x <= 300; x += 8) for (let z = -160; z <= 160; z += 8) tries.push([x, z]);
  for (let i = tries.length - 1; i > 0; i--) { const j = (r20() * (i + 1)) | 0; [tries[i], tries[j]] = [tries[j], tries[i]]; }
  for (const [x, z] of tries) {
    if ((T20.parks || 0) >= quota) break; const zn = zone20(x, z); if (!zn || (only && zn !== only) || onRoad(x, z, rp)) continue;
    if (!free20(x, z, PW, PD, 2)) continue;
    T20.lots.push({ x0: x - PW / 2, x1: x + PW / 2, z0: z - PD / 2, z1: z + PD / 2, park: true }); clearTrees20(x - PW / 2, x + PW / 2, z - PD / 2, z + PD / 2);
    dbox20(PW, 0.06, 2.2, x, 0.045, z, 0, 0xd8cfbe, 'paver', 2.4); dbox20(2.2, 0.06, PD, x, 0.05, z, 0, 0xd8cfbe, 'paver', 2.4);
    if (T20.parks % 2 === 0) { // fountain
      const b = cyl(3.2, 0.7, 0xb8b2a6, x, 0.35, z, world); b.userData.park20 = 1; const wtr = cyl(2.8, 0.1, 0x4a9ad8, x, 0.66, z, world); wtr.userData.noOutline = true;
      cyl(0.5, 1.6, 0xb8b2a6, x, 1.2, z, world); cyl(1.2, 0.3, 0xb8b2a6, x, 2.0, z, world); CIRC.push({ x, z, r: 3.3 }); T20.circ.push([x, z]);
    } else { // gazebo
      const gz = new THREE.Group(); gz.position.set(x, 0, z); world.add(gz); cyl(3.6, 0.4, 0xd8d0c0, 0, 0.2, 0, gz);
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; cyl(0.16, 3, 0xf4efe4, Math.cos(a) * 3.1, 1.9, Math.sin(a) * 3.1, gz); }
      const rf = new THREE.Mesh(new THREE.ConeGeometry(4.3, 1.8, 6), M(0x7a3e34)); rf.position.y = 4.3; rf.castShadow = true; gz.add(rf); CIRC.push({ x, z, r: 3.7 }); T20.circ.push([x, z]);
    }
    for (const [bx, bz, ry] of [[x - 7, z - 2, 0], [x + 7, z + 2, Math.PI], [x - 2, z + 7, -Math.PI / 2], [x + 2, z - 7, Math.PI / 2]]) {
      dbox20(2.2, 0.12, 0.6, bx, 0.55, bz, ry, 0x8a6a48, 'siding', 1); dbox20(2.2, 0.55, 0.1, bx + Math.sin(ry) * 0.3, 0.9, bz + Math.cos(ry) * 0.3, ry, 0x8a6a48, 'siding', 1);
      for (const e of [-0.9, 0.9]) dbox20(0.12, 0.5, 0.5, bx + Math.cos(ry) * e, 0.25, bz - Math.sin(ry) * e, ry, 0x3a3a40, 'stucco', 1);
    }
    for (const [fx, fz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const cx = x + fx * (PW / 2 - 5), cz = z + fz * (PD / 2 - 4.5); dbox20(5, 0.25, 3.6, cx, 0.12, cz, 0, 0x6a4a32, 'dirt', 2);
      for (let k = 0; k < 7; k++) { const px = cx + (r20() - 0.5) * 4, pz = cz + (r20() - 0.5) * 2.8; put20(BUSH20, px, 0.45, pz, r20() * 3, 0.42, 0.35, 0.42, pick20(GREEN20), 'grass'); put20(BLOOM20, px, 0.8, pz, 0, 0.2, 0.2, 0.2, pick20(FLOWER20), 'stucco'); } }
    for (const [tx, tz] of [[-PW / 2 + 1.5, -PD / 2 + 1.2], [PW / 2 - 1.5, -PD / 2 + 1.2], [-PW / 2 + 1.5, PD / 2 - 1.2], [PW / 2 - 1.5, PD / 2 - 1.2]]) TREES20.push([x + tx, z + tz, 0.9 + r20() * 0.3, zone20(x, z) === 'MB' ? 0 : 1]);
    T20.parks = (T20.parks || 0) + 1;
  }
}
// a back yard behind each house when there is room: board fence, and now and then a shed, a trampoline or a vegetable patch
function yard20(W, hx, fw, dd, rot, zn) {
  const depth = 5 + r20() * 2.5, u0 = hx - fw / 2 - 0.6, u1 = hx + fw / 2 + 0.6, v0 = -dd / 2 - 0.9 - depth, v1 = -dd / 2 - 0.9;
  const [cx, cz] = W((u0 + u1) / 2, (v0 + v1) / 2), side = Math.abs(Math.sin(rot)) > 0.5, w = side ? depth : u1 - u0, d = side ? u1 - u0 : depth;
  if (!free20(cx, cz, w, d, 0.3) || doorBlocked24(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2)) return false; // never fence off another building's front door
  T20.lots.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, yard: true }); clearTrees20(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2);
  const col = pick20([0x8a6a48, 0x9a7a52, 0x7a5a3e]), seg = (a0, b0, a1, b1) => { // a board fence from local (a0,b0) to (a1,b1)
    const L = Math.hypot(a1 - a0, b1 - b0), [mx, mz] = W((a0 + a1) / 2, (b0 + b1) / 2), ry = rot + (Math.abs(a1 - a0) > Math.abs(b1 - b0) ? 0 : Math.PI / 2);
    dbox20(L, 1.5, 0.1, mx, 0.75, mz, ry, col, 'siding', 1.2); dbox20(L, 0.1, 0.16, mx, 1.52, mz, ry, tint19(col, 0.8), 'siding', 1.2); };
  seg(u0, v0, u1, v0); seg(u0, v0, u0, v1); seg(u1, v0, u1, v1);
  const k = r20(), mid = (v0 + v1) / 2;
  if (k < 0.3) { const [sx, sz] = W(u0 + 1.4, v0 + 1.3); dbox20(2.2, 2.0, 1.8, sx, 1.0, sz, rot, pick20([0xb8c8b0, 0xd8c8a8, 0xa83a2a]), 'siding', 1.6); dbox20(2.6, 0.18, 2.2, sx, 2.1, sz, rot, 0x5a4a44, 'shingle', 1.2); T20.sheds = (T20.sheds || 0) + 1; }
  else if (k < 0.48) { const [tx, tz] = W((u0 + u1) / 2 + 1, mid); const t = cyl(1.6, 0.1, 0x22252a, tx, 0.75, tz, world); t.userData.noOutline = true; cyl(1.75, 0.14, pick20([0x3a7ad8, 0x2aa88a, 0xe85a8a]), tx, 0.7, tz, world).userData.noOutline = true;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; cyl(0.06, 0.7, 0x3a3a40, tx + Math.cos(a) * 1.5, 0.35, tz + Math.sin(a) * 1.5, world).userData.noOutline = true; } T20.tramps = (T20.tramps || 0) + 1; }
  else if (k < 0.66) { const [gx, gz] = W(u1 - 2.2, mid); dbox20(3, 0.22, 2.4, gx, 0.11, gz, rot, 0x6a4a32, 'dirt', 1.5);
    for (let i = 0; i < 8; i++) { const [px, pz] = W(u1 - 3.4 + (i % 4) * 0.8, mid - 0.6 + ((i / 4) | 0) * 1.2); put20(BUSH20, px, 0.38, pz, i, 0.3, 0.28, 0.3, pick20([0x4a8a30, 0x5a9a38]), 'grass'); if (i % 3 === 0) put20(BLOOM20, px, 0.62, pz, 0, 0.12, 0.12, 0.12, 0xd83a2a, 'stucco'); } T20.gardens = (T20.gardens || 0) + 1; }
  T20.yards = (T20.yards || 0) + 1; return true;
}
const TREES20 = [], TREEC20 = new Map(); let TREEIM20 = null;
// the old random trees may stand where a lot goes: those (and only those) are cleared for the lot
function treeIndex20() {
  const n = TREE_POS.length; TREEIM20 = world.children.filter(o => o.isInstancedMesh && o.count === n && (o.geometry === geoCyl || o.geometry.type === 'IcosahedronGeometry'));
  TREE_POS.forEach((t, i) => { const c = CIRC.find(q => Math.abs(q.x - t[0]) < 1e-6 && Math.abs(q.z - t[1]) < 1e-6); if (c) TREEC20.set(c, t); });
}
function clearTrees20(x0, x1, z0, z1) {
  const z4 = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const [c, t] of [...TREEC20]) { if (c.x < x0 - c.r || c.x > x1 + c.r || c.z < z0 - c.r || c.z > z1 + c.r) continue;
    const ti = TREE_POS.indexOf(t), ci = CIRC.indexOf(c); if (ci >= 0) CIRC.splice(ci, 1);
    if (ti >= 0) { const oi = t._i20; TREEIM20.forEach(im => { im.setMatrixAt(oi, z4); im.instanceMatrix.needsUpdate = true; }); TREE_POS.splice(ti, 1); }
    TREEC20.delete(c); T20.cleared = (T20.cleared || 0) + 1; }
}
function lot20(R, sd, t, shop) {
  const vert = R[0] === R[2], fw = shop ? 11 + r20() * 6 : 8.5 + r20() * 3, dd = shop ? 10 + r20() * 3 : 8 + r20() * 2.5;
  const set = shop ? 1.6 : 5.5 + r20() * 2, lotV = dd / 2 + set, off = 11 + lotV, drive = shop ? 0 : 4.6;
  const ux = t + (fw + drive) / 2, cx = vert ? R[0] + sd * off : ux, cz = vert ? ux : R[1] + sd * off;
  const rot = vert ? (sd > 0 ? -Math.PI / 2 : Math.PI / 2) : (sd > 0 ? Math.PI : 0);
  const ww = vert ? dd + 1 : fw + drive + 0.6, wd = vert ? fw + drive + 0.6 : dd + 1; // footprint incl. driveway and a yard margin
  { const reach = lotV + dd / 2 + 1 - 0.5, mid = 11.5 + reach / 2, qx = vert ? R[0] + sd * mid : cx, qz = vert ? cz : R[1] + sd * mid;
    if (!free20(qx, qz, vert ? reach : ww, vert ? wd : reach, 1.0)) return 0; }
  const c = Math.cos(rot), s = Math.sin(rot), W = (u, v) => [cx + c * u + s * v, cz - s * u + c * v]; // local u along the street, v toward it
  const hx = -drive / 2; // house sits to one side, driveway on the other
  const [bx, bz] = W(hx, 0), zn = zone20(cx, cz);
  if (shop) {
    const h = 6.5 + r20() * 4.5, g = building(bx, bz, fw, dd, h, pick20(SHOP20), pick20(ROOF20), { rot, doorC: pick20([0x2a5a8a, 0x8a2a2a, 0x3a6a3a]) });
    const list = SHOPN20[zn] || SHOPN20.PL, nm = list[T20.shops % list.length], sc = pick20(SIGNC20);
    if (g && g.add) { const sg = signMesh(nm, Math.min(fw - 2, 9), 1.8, { bg: sc[0], fg: sc[1] }); sg.position.set(0, Math.min(h - 1.1, 5.2), dd / 2 + 0.32); g.add(sg); }
    const [fx, fz] = W(hx, dd / 2 + set / 2); dbox20(fw + 2, 0.1, set + 0.4, fx, 0.06, fz, rot, 0xd8d0c0, 'paver', 3);
    for (const su of [-1, 1]) { const [px, pz] = W(hx + su * (fw / 2 - 0.9), dd / 2 + 0.9); dbox20(1.3, 0.7, 1.3, px, 0.35, pz, rot, 0x8a7a68, 'brick', 1.2); put20(BUSH20, px, 1.0, pz, r20() * 3, 0.75, 0.6, 0.75, pick20(GREEN20), 'grass'); }
    T20.shops++;
  } else {
    const h = r20() < 0.3 ? 7.4 + r20() * 1.2 : 4.8 + r20() * 2.2; building(bx, bz, fw, dd, h, pick20(HOUSE20[zn] || HOUSE20.PL), pick20(ROOF20), { pitched: true, home20: true, rot, doorC: pick20([0x5a3a22, 0x2f4f6f, 0x7a2a2a, 0x3a5a3a, 0xf0ece0]) });
    // front walk and driveway
    { const [wx, wz] = W(hx, dd / 2 + set / 2 + 0.15); dbox20(1.3, 0.08, set - 0.3, wx, 0.05, wz, rot, 0xd8cfbe, 'paver', 2.2); }
    const du = hx + fw / 2 + 2.3, dl = set + dd * 0.55; { const [qx, qz] = W(du, dd / 2 + set - dl / 2); dbox20(3.2, 0.07, dl, qx, 0.045, qz, rot, 0x6a6c72, 'asphalt', 5); }
    // front boundary: picket fence or hedge, with gaps for the walk and the driveway
    const fv = lotV - 0.45, uL = hx - fw / 2 - 1.6, gaps = [[hx - 0.9, hx + 0.9], [du - 1.8, du + 1.8]];
    const runs = [[uL, gaps[0][0]], [gaps[0][1], gaps[1][0]]].filter(([a, b]) => b - a > 0.6);
    if (r20() < 0.6) { const col = r20() < 0.8 ? 0xf6f2e8 : 0x8a6a48;
      for (const [a, b] of runs) { const L = b - a, [mx, mz] = W((a + b) / 2, fv); dbox20(L, 0.08, 0.06, mx, 0.42, mz, rot, col, 'stucco', 1); dbox20(L, 0.08, 0.06, mx, 0.78, mz, rot, col, 'stucco', 1);
        for (let u = a + 0.1; u <= b - 0.05; u += 0.42) { const [px, pz] = W(u, fv + 0.05); dbox20(0.11, 0.95, 0.05, px, 0.5, pz, rot, col, 'stucco', 1); } }
      T20.fences++;
    } else { for (const [a, b] of runs) { const [mx, mz] = W((a + b) / 2, fv); dbox20(b - a, 0.95 + r20() * 0.3, 0.9, mx, 0.5, mz, rot, pick20(GREEN20), 'grass', 1.6); } T20.hedges++; }
    // bushes along the front of the house, some in bloom
    const nb = 2 + ((r20() * 3) | 0);
    for (let i = 0; i < nb; i++) { let u = hx - fw / 2 + 0.9 + r20() * (fw - 1.8); const sc = 0.65 + r20() * 0.45, cl = 1.25 + sc; if (Math.abs(u - hx) < cl) u = hx + (u < hx ? -cl : cl); // keep the front walk and door clear
      const [px, pz] = W(u, dd / 2 + 0.95); put20(BUSH20, px, sc * 0.7, pz, r20() * 3, sc, sc * 0.8, sc, pick20(GREEN20), 'grass'); T20.bushes++;
      if (r20() < 0.55) { const fc = pick20(FLOWER20); for (let k = 0; k < 3; k++) { const a = r20() * 6.28; put20(BLOOM20, px + Math.cos(a) * sc * 0.55, sc * 1.25, pz + Math.sin(a) * sc * 0.55, a, 0.17, 0.17, 0.17, fc, 'stucco'); } } }
    if (r20() < 0.5) PARK20.push({ W, du, v: dd / 2 + set - 3.1, rot });
    // mailbox by the driveway
    { const [mx, mz] = W(du - 2.1, lotV + 0.3); dbox20(0.12, 1.05, 0.12, mx, 0.52, mz, rot, 0x5a4a3a, 'siding', 1); dbox20(0.42, 0.38, 0.62, mx, 1.2, mz, rot, pick20([0x3a4a5a, 0xc8c8c8, 0xb83a2a, 0x2a5a3a]), 'stucco', 1); }
    // a yard tree beside or behind the house
    const yd20 = yard20(W, hx, fw, dd, rot, zn);
    if (!yd20 && r20() < 0.65) { const [tx, tz] = W(hx - fw / 2 - 0.2 + r20() * 0.4, -dd / 2 - 2.6 - r20() * 2); if (zone20(tx, tz) && freeSpot(tx, tz, 2, 2, 1, 3)) TREES20.push([tx, tz, 0.75 + r20() * 0.45, zn === 'MB' ? 0 : 1]); }
    T20.houses++;
  }
  const [lx0, lz0] = [cx - ww / 2, cz - wd / 2]; T20.blds.push([bx, bz]); T20.lots.push({ x0: lx0, x1: lx0 + ww, z0: lz0, z1: lz0 + wd, shop }); clearTrees20(lx0, lx0 + ww, lz0, lz0 + wd);
  return fw + drive + (shop ? 1 : 1 + r20() * 2.5);
}
function streets20() {
  for (const R of ROADS) {
    const vert = R[0] === R[2]; if (!vert && R[1] !== R[3]) continue;
    const a0 = vert ? Math.min(R[1], R[3]) : Math.min(R[0], R[2]), a1 = vert ? Math.max(R[1], R[3]) : Math.max(R[0], R[2]);
    const main = !vert && R[1] === 0;
    for (const sd of [-1, 1]) for (let t = a0 + 3; t < a1 - 14;) { const shop = main || (!vert && Math.abs(R[1]) < 1) ; const step = lot20(R, sd, t, shop); t += step || 2.5; }
  }
}
function groves20() {
  for (let tries = 0, made = 0; tries < 900 && made < 70; tries++) {
    const x = -320 + r20() * 620, z = -170 + r20() * 330; if (!zone20(x, z) || onRoad(x, z, 8)) continue;
    if (!free20(x, z, 4, 4, 3)) continue; made++;
    const n = 2 + ((r20() * 4) | 0);
    for (let k = 0; k < n; k++) { const tx = x + (r20() - 0.5) * 9, tz = z + (r20() - 0.5) * 9; if (!zone20(tx, tz) || onRoad(tx, tz, 7) || !free20(tx, tz, 2, 2, 1.5) || doorBlocked24(tx - 1.2, tx + 1.2, tz - 1.2, tz + 1.2)) continue;
      if (TREES20.some(([qx, qz]) => Math.hypot(qx - tx, qz - tz) < 3.4)) continue; TREES20.push([tx, tz, 0.8 + r20() * 0.6, zone20(tx, tz) === 'MB' ? 0 : 1]); }
  }
}
function trees20() {
  const n = TREES20.length; if (!n) return;
  const tr = new THREE.InstancedMesh(geoCyl, M(0x6a4a2a), n), cr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), M(0x3f8a3a), n);
  tr.castShadow = cr.castShadow = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  TREES20.forEach(([x, z, s, k], i) => {
    m4.compose(new THREE.Vector3(x, 2 * s, z), q, new THREE.Vector3(0.7 * s, 4 * s, 0.7 * s)); tr.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, 5.5 * s, z), q, new THREE.Vector3(3 * s, 3.4 * s, 3 * s)); cr.setMatrixAt(i, m4);
    cr.setColorAt(i, col.set(k === 1 ? pick20([0x3f8a3a, 0x4a9a40, 0x2f7a3a]) : pick20([0x5a9a3a, 0x7aa83a, 0x4a8a2a])));
    CIRC.push({ x, z, r: 0.9 * s }); TREE_POS.push([x, z, s, k]);
  });
  tr.instanceMatrix.needsUpdate = true; cr.instanceMatrix.needsUpdate = true; if (cr.instanceColor) cr.instanceColor.needsUpdate = true;
  tr.computeBoundingSphere(); cr.computeBoundingSphere(); world.add(tr); world.add(cr); T20.trees = n;
}
function decor20() {
  for (const [k, list] of DEC20) {
    const [kind, cs] = k.split('|'), color = +cs;
    const mesh = new THREE.Mesh(mergeGeos19(list), mat19(color, kind)); mesh.castShadow = kind === 'grass'; mesh.receiveShadow = true; mesh.userData.noMerge = true; mesh.userData.town20 = kind;
    if (kind === 'asphalt' || kind === 'paver') mesh.userData.noOutline = true; world.add(mesh);
  }
  DEC20.clear();
}
function town20() { T20.parks = 0; TREE_POS.forEach((t, i) => { t._i20 = i; }); treeIndex20(); doorTrees24(); parks20('MB', 2, 22, 18, 15); streets20(); parks20(null, T20.parks + 4, 26, 22, 18); parked20(); groves20(); doorTrees24(); trees20(); decor20(); }
{
  const _ds20 = decorateStreets;
  decorateStreets = function () { const r = _ds20.apply(this, arguments); try { town20(); } catch (e) { T20.err++; if (!T20.firstErr) T20.firstErr = String(e && e.stack || e).slice(0, 400); } return r; };
}
window.__oj20 = { T20, TREES20 };
