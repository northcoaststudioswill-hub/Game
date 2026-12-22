'use strict';
// Starhaven (3D): Chapter 3's open country, the Tide's Bay. One large connected place round a bay of warm sea:
// Halcyon, the Tide House's city, on the west shore (white stone, blue roofs, canals, the palace and its pier); dunes
// and beach along the south; cliffs to the east with a sea-cave in them; a headland to the north with its lighthouse;
// a sandbar out in the bay with a wreck on it, reached over shallows she paints bridges between; and over the middle
// of the bay, high in the sky, the Hanging Vault, held by three great chains anchored at the lighthouse, the cave and
// the wreck. She frees the three in any order (each a fight and a little more), the Vault comes down a little with
// each, and when all three are loose, night falls and she paints her way up into it from the end of the pier.
// Round the edges: errands for Halcyon's people (sea-glass for a girl on the beach; a fisherman's bell from the wreck),
// the Five to talk to, and things to find.
(function (S) {
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  const TX = 4200, R = 200;
  const Td = S.tide = { TX, R, built: false, foes: [], fight: null };
  Td.inside = x => x >= TX - R - 20;

  // ---------------------------------------------------------------- the land and the sea
  // the bay: everything inside a wobbling ring round (0, 10), and the city's canals; the bar and its shallows stand out of it
  const shoreR = a => 118 + Math.sin(a * 3) * 10 + Math.sin(a * 7 + 1) * 5;
  const CITY = { x0: -190, x1: -112, z0: -62, z1: 62 };
  const CANALS = [{ x0: -172, x1: -100, z0: -16, z1: -11 }, { x0: -172, x1: -100, z0: 22, z1: 27 }, { x0: -153, x1: -148, z0: -62, z1: 62 }];
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const BAR = { x: 30, z: -40, r: 15 };
  const SHOALS = [[-2, -110], [8, -96], [18, -82], [26, -68]];
  const PIER = { x0: -112, x1: -78, z0: -2.2, z1: 2.2 };
  const inR = (r, x, z, m) => { m = m || 0; return x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m; };
  const PALACE = { x: -134, z: 5.5, hw: 9, hd: 8 };
  Td.PIER = PIER; Td.PALACE = PALACE; Td.CITY = CITY;
  function seaAt(lx, z) {
    if (Math.hypot(lx - BAR.x, z - BAR.z) < BAR.r) return false;
    for (const s of SHOALS) if (Math.hypot(lx - s[0], z - s[1]) < 3.4) return false;
    if (CANALS.some(c => inR(c, lx, z))) return true;
    if (inR(CITY, lx, z)) return false;   // the city stands on its quay, dry, all the way to its edge, however the shore bends (its corners were under the bay)
    const dz = z - 10; return Math.hypot(lx, dz) < shoreR(Math.atan2(dz, lx));
  }
  Td.seaAt = (x, z) => seaAt(x - TX, z);
  const segDist = (x, z, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], t = S.clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t); };
  // the bridges she paints from the south beach out to the bar, shallow to shallow (the first starts on the sand)
  const shoreFrom = (sx, sz, dx, dz) => { let x = sx, z = sz; for (let i = 0; i < 80 && seaAt(x, z); i++) { x += dx; z += dz; } return [x + dx * 1.5, z + dz * 1.5]; };
  Td.BRIDGES = [{ id: 'b0', a: shoreFrom(SHOALS[0][0], SHOALS[0][1] - 3.6, 0, -1), b: SHOALS[0] }, { id: 'b1', a: SHOALS[0], b: SHOALS[1] }, { id: 'b2', a: SHOALS[1], b: SHOALS[2] }, { id: 'b3', a: SHOALS[2], b: SHOALS[3] }, { id: 'b4', a: SHOALS[3], b: [BAR.x - 1, BAR.z - 12] }];
  Td.CITY_BRIDGES = [{ x0: -165, x1: -160, z0: -17, z1: -10 }, { x0: -128, x1: -123, z0: -17, z1: -10 }, { x0: -165, x1: -160, z0: 21, z1: 28 }, { x0: -128, x1: -123, z0: 21, z1: 28 },
    { x0: -154, x1: -147, z0: -42, z1: -37 }, { x0: -154, x1: -147, z0: 40, z1: 45 }, { x0: -154, x1: -147, z0: 3, z1: 8 }, { x0: -110, x1: -105, z0: -17, z1: -10 }, { x0: -110, x1: -105, z0: 21, z1: 28 }];
  const st = () => S.save.get().tide || {};
  const flag = (k, id) => !!(st()[k] || {})[id];
  const setFlag = (k, id, v) => { const s = st(); s[k] = s[k] || {}; s[k][id] = v == null ? 1 : v; S.save.put('tide', s); };
  Td.state = st; Td.flag = flag; Td.setFlag = setFlag;
  const onBridge = (lx, z) => Td.BRIDGES.some(b => flag('bridged', b.id) && segDist(lx, z, b.a, b.b) < 1.35);
  // after the Vault falls: its sunken half makes an island of rubble in the middle of the bay, and the sea it held runs
  // in currents from the shores out to it; she can walk on a current, and it carries her the way she is going
  const ISLE = { x: 0, z: 10, r: 13 };
  Td.CURRENTS = [{ id: 'pier', a: [-78, 0], b: [-12.5, 7] }, { id: 'east', a: [12.5, 8], b: [126, 28] }, { id: 'bar', a: [6, -2], b: [26, -27] }, { id: 'north', a: [-1, 23], b: [-8, 119] }];
  const onIsle = (lx, z) => Td.after && Math.hypot(lx - ISLE.x, z - ISLE.z) < ISLE.r;
  const onCurrent = (lx, z) => Td.after && Td.CURRENTS.find(c => segDist(lx, z, c.a, c.b) < 1.4);
  // ---- the shape of the land: a band of dunes and meadow round the bay, then hills and cliffs that rise up thick with
  // trees and rock (the edge you can see); the headland's footpath up to the lighthouse, the cove under the east
  // cliffs, and Halcyon behind its wall. The sea is wadeable for a couple of strides; past that it drops away.
  const WATER = -0.25;   // the sea's surface
  Td.WATER = WATER;
  const angOf = (lx, z) => Math.atan2(z - 10, lx);
  const edgeOf = (lx, z) => Math.hypot(lx, z - 10) - shoreR(angOf(lx, z));
  const back = a => 30 + Math.sin(a * 3 + 0.5) * 6 + Math.sin(a * 7) * 3 - 12 * Math.pow(Math.max(0, Math.cos(a)), 2);   // how far the land runs before the hills (narrow under the east cliffs)
  const shoreline = (a0, a1, off, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, r = shoreR(a) + off; return [+(Math.cos(a) * r).toFixed(1), +(10 + Math.sin(a) * r).toFixed(1)]; });
  Td.PATHS = {   // worn paths a few strides in from the water: out of the city's gates, round the bay to each mooring
    south: [[-126, -64], [-120, -78]].concat(shoreline(-2.42, -1.62, 7, 9)),
    east: shoreline(-1.62, 0.1, 7, 16).concat([[139, 24]]),
    north: [[-122, 64], [-118, 78]].concat(shoreline(2.5, 1.76, 7, 8)).concat([[-19, 140], [-17, 150], [-16, 157]]) };
  const pathDist = (lx, z) => { let d = 1e9; for (const k in Td.PATHS) { const P = Td.PATHS[k]; for (let i = 0; i + 1 < P.length; i++) d = Math.min(d, segDist(lx, z, P[i], P[i + 1])); } return d; };
  Td.pathDist = (x, z) => pathDist(x - TX, z);
  const HEAD = { x: -14, z: 160, r: 22 }, COVE = { x: 142, z: 30, r: 15 };
  const SKIRT = { x0: -190, x1: -100, z0: -96, z1: 96 };   // the land round the city's walls
  const inZone = (lx, z) => inR(CITY, lx, z, 1) || inR(SKIRT, lx, z) || Math.hypot(lx - HEAD.x, z - HEAD.z) < HEAD.r || Math.hypot(lx - COVE.x, z - COVE.z) < COVE.r || (z > 110 && pathDist(lx, z) < 4.5);
  const headK = (lx, z) => Math.hypot(lx - HEAD.x, z - HEAD.z) < HEAD.r + 4 || (z > 110 && pathDist(lx, z) < 6) ? S.clamp((z - 118) / 40, 0, 1) : 0;   // the headland: the path climbs it
  function seaDepth(lx, z) {   // how far in from the nearest shore a point of the sea is
    if (CANALS.some(c => inR(c, lx, z))) return 99;
    let d = shoreR(angOf(lx, z)) - Math.hypot(lx, z - 10);
    d = Math.min(d, Math.hypot(lx - BAR.x, z - BAR.z) - BAR.r); for (const s of SHOALS) d = Math.min(d, Math.hypot(lx - s[0], z - s[1]) - 3.4);
    return d;
  }
  Td.seaDepth = (x, z) => seaDepth(x - TX, z);
  const WADE = 2.2;
  const noise = (x, z) => Math.sin(x * 0.06) * Math.cos(z * 0.05) + 0.5 * Math.sin(x * 0.13 + 1.3) * Math.sin(z * 0.11 + 0.7);
  Td.height = function (x, z) {
    const lx = x - TX; if (Math.abs(lx) > R || Math.abs(z) > R) return 18;
    if (inR(PIER, lx, z)) return 0.9;
    if (onIsle(lx, z)) return 0.5 + (1 - Math.hypot(lx - ISLE.x, z - ISLE.z) / ISLE.r) * 0.8;
    if (Td.after && seaAt(lx, z) && onCurrent(lx, z)) return 0.15;
    if (Td.CITY_BRIDGES.some(c => inR(c, lx, z))) return 0.75;
    if (seaAt(lx, z)) { if (onBridge(lx, z)) return 0.3; const dp = seaDepth(lx, z); return dp < WADE ? 0.12 - dp * 0.34 : -2.4; }
    const db = Math.hypot(lx - BAR.x, z - BAR.z); if (db < BAR.r) return 0.25 + (1 - db / BAR.r) * 0.6;
    for (const s of SHOALS) if (Math.hypot(lx - s[0], z - s[1]) < 3.4) return 0.2;
    if (inR(CITY, lx, z)) return 0.6;
    const a = angOf(lx, z), edge = edgeOf(lx, z), bk = back(a), pd = pathDist(lx, z);
    let h = 0.18 + S.clamp(edge * 0.08, 0, 0.8) + Math.max(0, noise(lx, z)) * 0.6 * S.clamp(edge / 10, 0, 1) * S.clamp((pd - 2) / 4, 0.3, 1);
    const hk = headK(lx, z); if (hk > 0) h = Math.max(h, 0.6 + hk * 6.4);
    const zone = inZone(lx, z) && !inR(CITY, lx, z, 1);
    if (!zone) { const dsk = Math.hypot(Math.max(SKIRT.x0 - lx, 0, lx - SKIRT.x1), Math.max(SKIRT.z0 - z, 0, z - SKIRT.z1)), k = S.clamp((edge - bk) / 14, 0, 1) * (dsk < 18 ? S.clamp(dsk / 18, 0, 1) : 1); h += k * k * (3 - 2 * k) * (13 + noise(lx * 1.7, z * 1.7) * 5 + (Math.cos(a) > 0.3 ? 6 : 0)); }   // the hills, and the east cliffs higher
    const dc = Math.hypot(lx - COVE.x, z - COVE.z); if (dc < COVE.r) { const k = S.clamp((dc - 10) / 5, 0, 1); h = 2.0 * (1 - k) + h * k; }   // the cove before the sea-cave: a flat shelf under the cliff
    return h;
  };
  Td.blocked = function (x, z) {
    const lx = x - TX; if (Math.abs(lx) > R - 3 || Math.abs(z) > R - 3) return true;
    if (inR(PIER, lx, z) || Td.CITY_BRIDGES.some(c => inR(c, lx, z))) return false;
    if (onIsle(lx, z) || (seaAt(lx, z) && onCurrent(lx, z))) return false;
    if (seaAt(lx, z)) return !onBridge(lx, z) && seaDepth(lx, z) > WADE;
    if (inR(CITY, lx, z, 0.5)) return false;
    if (inZone(lx, z)) return false;
    return edgeOf(lx, z) > back(angOf(lx, z)) + 2;   // up the hillside only a little: then it is too steep
  };
  Td.onCurrent = (x, z) => onCurrent(x - TX, z);
  // the after: built the first time it is wanted
  Td.buildAfter = function () {
    if (Td.afterBuilt || !Td.built) return; Td.afterBuilt = true; const scene = Td.scene, put = (o, lx, z, y, r) => { o.position.set(TX + lx, y, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    if (Td.vaultG) Td.vaultG.visible = false; for (const k in Td.chains || {}) Td.chains[k].visible = false;
    // the island: rubble, a tilted hall half under the water, two towers leaning out of the sea
    const isle = new THREE.Mesh(new THREE.CircleGeometry(ISLE.r, 28), new THREE.MeshToonMaterial({ color: '#8a90a8', gradientMap: S.gfx.gmap })); isle.rotation.x = -Math.PI / 2; put(isle, ISLE.x, ISLE.z, 0.45);
    const hall = M(new THREE.BoxGeometry(16, 9, 12), '#8a98b8', { inkW: 1.2 }); hall.rotation.set(0.25, 0.6, -0.18); put(hall, ISLE.x + 4, ISLE.z + 7, 1.5);
    for (const [dx, dz, rz] of [[-9, 4, 0.4], [7, -6, -0.5]]) { const t = M(new THREE.CylinderGeometry(2.2, 2.6, 16, 10), '#8a98b8', { inkW: 0.9 }); t.rotation.z = rz; put(t, ISLE.x + dx, ISLE.z + dz, 3.5); const c = M(new THREE.ConeGeometry(3, 5, 10), '#3a6aa8', { inkW: 0.8 }); c.rotation.z = rz; put(c, ISLE.x + dx - Math.sin(rz) * 8, ISLE.z + dz, 3.5 + Math.cos(rz) * 9.5); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rk = M(new THREE.DodecahedronGeometry(0.6 + (i % 3) * 0.4, 0), '#7a8098', { inkW: 0.5 }); put(rk, ISLE.x + Math.cos(a) * (ISLE.r - 1), ISLE.z + Math.sin(a) * (ISLE.r - 1), 0.6, i); }
    S.world.box(TX + ISLE.x + 4, ISLE.z + 7, 7, 5, 0.6, 8);
    // the currents: strips of moving sea-light with chevrons running along them
    const c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d'); g.fillStyle = 'rgba(120,210,255,0.35)'; g.fillRect(0, 0, 32, 64); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 40); g.lineTo(16, 24); g.lineTo(28, 40); g.stroke();
    const tex = new THREE.CanvasTexture(c); tex.wrapT = THREE.RepeatWrapping; Td.currentTex = [];
    for (const cu of Td.CURRENTS) { const len = Math.hypot(cu.b[0] - cu.a[0], cu.b[1] - cu.a[1]), ang = Math.atan2(cu.b[0] - cu.a[0], cu.b[1] - cu.a[1]), t = tex.clone(); t.needsUpdate = true; t.repeat.set(1, len / 3); Td.currentTex.push(t);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, len), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, ang, 0); m.rotation.y = ang + Math.PI; put(m, (cu.a[0] + cu.b[0]) / 2, (cu.a[1] + cu.b[1]) / 2, WATER + 0.08); }
    // the chests she missed, on the rubble
    Td.leftM = {}; const left = S.vault.chestsLeft(); left.forEach((ch, i) => { const a = i / Math.max(1, left.length) * Math.PI * 2 + 0.3, x = ISLE.x + Math.cos(a) * 7.5, z = ISLE.z + Math.sin(a) * 7.5 - 2; const gg = new THREE.Group(); put(gg, x, z, Td.height(TX + x, z));
      const box = M(new THREE.BoxGeometry(1.0, 0.6, 0.7), '#5a3a2a', { inkW: 0.7 }); box.position.y = 0.3; gg.add(box); const lid = M(new THREE.BoxGeometry(1.04, 0.22, 0.74), '#7a4a2a', { inkW: 0.7 }); lid.position.y = 0.7; gg.add(lid); gg.rotation.y = -a + Math.PI / 2; Td.leftM[ch.id] = { g: gg, lid, x, z, c: ch }; });
  };
  Td.clamp = (x, z) => [S.clamp(x, TX - R + 3, TX + R - 3), S.clamp(z, -R + 3, R - 3)];
  Td.camWall = (x, y, z) => y < Td.height(x, z) + 0.35;   // the cliffs and the headland stop the camera's ray

  // ---------------------------------------------------------------- the three moorings
  Td.SITES = {
    lighthouse: { name: 'THE LIGHTHOUSE', sub: 'The north headland, where the first chain comes down', at: [-14, 166], chain: [-6, 172], r: 18,
      waves: [[['gull', -20, 158], ['gull', -8, 160], ['gull', -14, 154]], [['gull', -22, 166], ['gull', -4, 162], ['drowned', -14, 150]]] },
    cave: { name: 'THE SEA-CAVE', sub: 'Under the east cliffs, where the second chain goes into the dark', at: [141, 30], chain: [152, 30], r: 16,
      waves: [[['drowned', 144, 24], ['drowned', 144, 36]], [['drowned', 146, 30], ['gull', 140, 22], ['gull', 140, 38]], [['captain', 146, 30]]] },
    wreck: { name: 'THE WRECK', sub: 'On the sandbar, where the third chain lies across the hull', at: [BAR.x, BAR.z], chain: [BAR.x + 5, BAR.z + 3], r: 13,
      waves: [[['drowned', BAR.x - 5, BAR.z + 4], ['drowned', BAR.x + 6, BAR.z - 4], ['gull', BAR.x, BAR.z + 8]]] } };
  Td.ORDER = ['lighthouse', 'cave', 'wreck'];
  Td.VAULT = [0, 150, 10];
  Td.freed = k => flag('freed', k);
  Td.freedCount = () => Td.ORDER.filter(Td.freed).length;
  // sea-glass along the shore, the cliffs and the headland, for Coral on the beach
  Td.GLASS = [[-108, -76], [-60, -96], [40, -112], [96, -80], [112, 70], [60, 128], [-56, 136], [BAR.x - 9, BAR.z + 6]];
  Td.BELL = [BAR.x + 2, BAR.z - 8];

  Td.boat = (col) => { const g = new THREE.Group(), hull = M(new THREE.CylinderGeometry(0.75, 0.75, 4.2, 12, 1, true, -Math.PI / 2, Math.PI), col, { inkW: 0.6, side: THREE.DoubleSide }); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.8); hull.position.y = 0.78; g.add(hull);   /* a little boat: a curved hull, a gunwale, two thwarts, oars */
        for (const sx of [-0.74, 0.74]) { const gw = M(new THREE.BoxGeometry(0.08, 0.08, 4.2), '#e8e0d0', { ink: false }); gw.position.set(sx, 0.8, 0); g.add(gw); }
        for (const zz of [-0.7, 0.8]) { const th = M(new THREE.BoxGeometry(1.4, 0.06, 0.3), '#8a6a4a', { ink: false }); th.position.set(0, 0.62, zz); g.add(th); }
        const oar = M(new THREE.BoxGeometry(0.06, 0.04, 2.8), '#a8865a', { ink: false }); oar.position.set(0.3, 0.7, 0); oar.rotation.y = 0.2; g.add(oar); return g; };
  // ---------------------------------------------------------------- building it
  Td.build = function () {
    if (Td.built) return; Td.built = true; const scene = Td.scene = new THREE.Group(); S.gfx.scene.add(scene);
    const put = (o, lx, z, y, r) => { o.position.set(TX + lx, y == null ? Td.height(TX + lx, z) : y, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    // the ground: the sea floor (pale sand in the shallows, deep blue past the drop), wet sand, dry sand, dune grass, the
    // worn paths, meadow, the hills darker and rockier as they climb, paving in the city; a fine grain over all of it
    { const N = 230, geo = new THREE.PlaneGeometry(R * 2, R * 2, N, N); geo.rotateX(-Math.PI / 2); geo.translate(TX, 0, 0);
      const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), C = k => new THREE.Color(k);
      const K = { deep: C('#1e5a78'), shoal: C('#cfc49a'), wet: C('#c4a678'), sand: C('#f0d9a8'), dune: C('#d8cc90'), grass: C('#8cb866'), meadow: C('#9ac470'), hill: C('#6e9a52'), hill2: C('#5a8448'), rock: C('#9a8c7e'), cliff: C('#b4a08a'), path: C('#b08a5e'), pave: C('#ece4d4') };
      const hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), lx = x - TX;
        let h; if (seaAt(lx, z) && !inR(PIER, lx, z)) { const dp = seaDepth(lx, z); h = dp < WADE ? 0.12 - dp * 0.34 : -2.4 - Math.min(2, (dp - WADE) * 0.2); } else h = Td.height(x, z);
        pos.setY(i, h);
        const e = edgeOf(lx, z), bk = back(angOf(lx, z)), pd = pathDist(lx, z), j = hash(lx, z);
        if (inR(CITY, lx, z)) c.copy(K.pave);
        else if (h < -1) c.copy(K.deep);
        else if (h < WATER) c.copy(K.shoal).lerp(K.wet, S.clamp(h + 0.6, 0, 1));
        else if (pd < 1.7 && h < 8) c.copy(K.path).lerp(K.sand, pd < 1.0 ? 0 : 0.4);
        else if (h > 4 && (Math.cos(angOf(lx, z)) > 0.3 || h > 11)) c.copy(K.cliff).lerp(K.rock, j * 0.6);
        else if (h > 2.2) c.copy(K.hill).lerp(K.hill2, S.clamp((e - bk) / 14, 0, 1)).lerp(K.rock, j > 0.86 ? 0.5 : 0);
        else if (e < 2) c.copy(K.wet).lerp(K.sand, S.clamp(e / 2, 0, 1));
        else if (e < 8) c.copy(K.sand).lerp(K.dune, S.clamp((e - 4) / 4, 0, 1));
        else c.copy(K.grass).lerp(K.meadow, (Math.sin(lx * 0.09) * Math.cos(z * 0.08) + 1) * 0.4).lerp(K.dune, S.clamp((12 - e) / 6, 0, 1) * 0.6);
        c.offsetHSL(0, 0, (j - 0.5) * 0.045); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
      const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gg = gc.getContext('2d'); gg.fillStyle = '#ffffff'; gg.fillRect(0, 0, 128, 128); let sd = 77; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      for (let k = 0; k < 900; k++) { const v = 205 + Math.floor(rnd() * 50); gg.fillStyle = `rgb(${v},${v},${v})`; gg.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 2, 1); }
      for (let k = 0; k < 160; k++) { gg.strokeStyle = `rgba(150,150,140,${0.12 + rnd() * 0.12})`; const x0 = rnd() * 128, y0 = rnd() * 128; gg.beginPath(); gg.moveTo(x0, y0); gg.lineTo(x0 + (rnd() - 0.5) * 3, y0 - 2 - rnd() * 4); gg.stroke(); }
      const gt = new THREE.CanvasTexture(gc); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(90, 90); gt.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, map: gt, gradientMap: S.gfx.gmap })); m.receiveShadow = true; scene.add(m); Td.ground = m; }
    // the sea: a turquoise sheet out to the horizon, with glints that come and go
    { const g = new THREE.PlaneGeometry(1400, 1400); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color: '#3aa8c8', transparent: true, opacity: 0.7, gradientMap: S.gfx.gmap }));
      m.position.set(TX, WATER, 0); scene.add(m); Td.sea = m;
      Td.glints = []; for (let i = 0; i < 46; i++) { const s = S.gfx.glowSprite('#fff4dc', 1.3, 0.3); const a = i * 2.4, r = 14 + (i * 37) % 100; s.position.set(TX + Math.cos(a) * r, WATER + 0.15, 10 + Math.sin(a) * r); scene.add(s); Td.glints.push(s); } }
    // Halcyon: white houses with blue roofs along the canals; the palace on the water; its pier
    { const wall = S.gfx.texMat('#f4ece0', 'plaster', 2, 2), roofs = ['#3a7ab8', '#2a6aa8', '#4a8ac8', '#e0a050'];
      Td.houses = [];
      for (let row = 0; row < 7; row++) for (let i = 0; i < 8; i++) { const lx = -184 + i * 9.5, z = -55 + row * 18; const clear = q => CANALS.some(c => inR(c, q[0], q[1], 1.5)) || Td.CITY_BRIDGES.some(c => inR(c, q[0], q[1], 2));
        if ([[lx - 3, z - 3], [lx + 3, z + 3], [lx - 3, z + 3], [lx + 3, z - 3], [lx, z]].some(clear)) continue;
        if (Math.abs(lx - PALACE.x) < PALACE.hw + 4 && Math.abs(z - PALACE.z) < PALACE.hd + 4) continue;
        if (lx > -125 && Math.abs(z) < 12) continue;
        const h = 4 + ((row * 7 + i * 3) % 4) * 1.4, w = 6, d = 6; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wall); b.castShadow = true; S.gfx.ink(b, 0.8); put(b, lx, z, 0.6 + h / 2);
        const rf = M(new THREE.ConeGeometry(w * 0.74, 2.4, 4), roofs[(row + i) % 4], { inkW: 0.7 }); rf.rotation.y = Math.PI / 4; put(rf, lx, z, 0.6 + h + 1.2);
        for (let k = 0; k < 2; k++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), S.gfx.glow('#ffd890', 0.55)); put(wn, lx - 1.5 + k * 3, z + d / 2 + 0.02, 0.6 + h * 0.55); Td.houses.push(wn); }
        { const dr = M(new THREE.BoxGeometry(1.3, 2.2, 0.12), '#6a4a32', { inkW: 0.4 }); put(dr, lx + 1.2, z + d / 2 + 0.03, 1.7); const ar = M(new THREE.BoxGeometry(1.6, 0.18, 0.2), '#e8e0d0', { ink: false }); put(ar, lx + 1.2, z + d / 2 + 0.08, 2.9);
          for (let k = 0; k < 2; k++) { const wx = lx - 1.5 + k * 3, wy = 0.6 + h * 0.55; if (k === 1 && wy < 3.4) continue; for (const sd of [-1, 1]) { const sh = M(new THREE.BoxGeometry(0.4, 1.15, 0.06), roofs[(row + i + 1) % 3], { ink: false }); put(sh, wx + sd * 0.62, z + d / 2 + 0.05, wy); }
            if ((row * 3 + i + k) % 2 === 0) { const fb = M(new THREE.BoxGeometry(1.0, 0.22, 0.3), '#8a5a3a', { ink: false }); put(fb, wx, z + d / 2 + 0.16, wy - 0.68); for (let f = 0; f < 4; f++) { const fl = M(new THREE.SphereGeometry(0.12, 6, 4), ['#f06a8a', '#ffd050', '#ffffff', '#c86ae8'][(f + row + i) % 4], { ink: false }); put(fl, wx - 0.36 + f * 0.24, z + d / 2 + 0.18, wy - 0.5); } } }
          if ((row + i) % 4 === 1) { const ch = M(new THREE.BoxGeometry(0.6, 1.4, 0.6), '#d8d0c4', { inkW: 0.4 }); put(ch, lx + 1.6, z - 1.4, 0.6 + h + 1.4); } }
        if ((row + i) % 3 === 0) { const aw = M(new THREE.BoxGeometry(3, 0.12, 1.4), ['#e86a6a', '#f0c050', '#6ab8e8'][(row + i) % 3], { inkW: 0.5 }); aw.rotation.x = 0.3; put(aw, lx, z + d / 2 + 0.6, 2.8); }
        S.world.box(TX + lx, z, w / 2, d / 2, 0, h + 1); }
      // the canals' stone lips and the city's bridges (with rails)
      const lip = '#d8d0c0';
      for (const c of CANALS) { const wx = c.x1 - c.x0, wz = c.z1 - c.z0;
        if (wx > wz) for (const z of [c.z0, c.z1]) { const e = M(new THREE.BoxGeometry(wx, 0.5, 0.4), lip, { ink: false }); put(e, (c.x0 + c.x1) / 2, z, 0.4); }
        else for (const x of [c.x0, c.x1]) { const e = M(new THREE.BoxGeometry(0.4, 0.5, wz), lip, { ink: false }); put(e, x, (c.z0 + c.z1) / 2, 0.4); } }
      for (const b of Td.CITY_BRIDGES) { const w = b.x1 - b.x0, d = b.z1 - b.z0, along = d > w; const br = M(new THREE.BoxGeometry(w, 0.3, d), '#ece0cc', { inkW: 0.6 }); put(br, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, 0.6);
        for (const s of [-1, 1]) { const rl = M(new THREE.BoxGeometry(along ? 0.15 : w, 0.6, along ? d : 0.15), '#d8ccb8', { inkW: 0.4 }); put(rl, (b.x0 + b.x1) / 2 + (along ? s * w / 2 : 0), (b.z0 + b.z1) / 2 + (along ? 0 : s * d / 2), 1.05); } }
      // the palace of the Tide on the waterfront: white, gold-domed, two blue-capped towers
      const pal = new THREE.Mesh(new THREE.BoxGeometry(PALACE.hw * 2, 10, PALACE.hd * 2), wall); pal.castShadow = true; S.gfx.ink(pal, 1); put(pal, PALACE.x, PALACE.z, 5.6); S.world.box(TX + PALACE.x, PALACE.z, PALACE.hw, PALACE.hd, 0, 12);
      const dome = M(new THREE.SphereGeometry(6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#e8c070', { inkW: 1 }); put(dome, PALACE.x, PALACE.z, 10.6);
      for (const dz of [-6, 6]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 15, 12), wall); S.gfx.ink(tw, 0.8); put(tw, PALACE.x + 9, PALACE.z + dz, 8.1); const cap = M(new THREE.ConeGeometry(2.2, 3.6, 12), '#3a7ab8', { inkW: 0.7 }); put(cap, PALACE.x + 9, PALACE.z + dz, 17.4); S.world.circle(TX + PALACE.x + 9, PALACE.z + dz, 1.9, 15); }
      const door = new THREE.Mesh(new THREE.PlaneGeometry(3, 4.4), S.gfx.glow('#ffd890', 0.7)); door.rotation.y = Math.PI / 2; put(door, PALACE.x + PALACE.hw + 0.03, PALACE.z, 2.8);
      for (const dz of [-3, 3]) { const bn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 5), new THREE.MeshBasicMaterial({ color: '#3a7ab8', side: THREE.DoubleSide })); bn.rotation.y = Math.PI / 2; put(bn, PALACE.x + PALACE.hw + 0.06, PALACE.z + dz, 6.5); }
      const pier = new THREE.Mesh(new THREE.BoxGeometry(PIER.x1 - PIER.x0, 0.4, PIER.z1 - PIER.z0), S.gfx.texMat('#c8a274', 'planks', (PIER.x1 - PIER.x0) / 3, (PIER.z1 - PIER.z0) / 1.6)); S.gfx.ink(pier, 0.6); pier.receiveShadow = true; put(pier, (PIER.x0 + PIER.x1) / 2, 0, 0.7);
      for (let x = PIER.x0 + 3; x < PIER.x1; x += 5) for (const z of [PIER.z0, PIER.z1]) { const post = M(new THREE.CylinderGeometry(0.16, 0.18, 2.4, 6), '#7a5a3a', { inkW: 0.5 }); put(post, x, z, 0.1); }
      // a rope from post to post along both sides (the deep water past it is why she stops there), open on the ship's side at the end
      { const rope = S.gfx.mat ? S.gfx.mat('#d8c098') : null, xs = []; for (let x = PIER.x0 + 3; x < PIER.x1; x += 5) xs.push(x);
        for (const z of [PIER.z0, PIER.z1]) for (let i = 0; i + 1 < xs.length; i++) { if (z === PIER.z0 && xs[i] > -90) continue;
          const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(new THREE.Vector3(TX + xs[i] + u * (xs[i + 1] - xs[i]), 1.28 - Math.sin(u * Math.PI) * 0.22, z)); }
          const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.035, 5), rope || new THREE.MeshToonMaterial({ color: '#d8c098' })); m.castShadow = false; scene.add(m); } }
      // their ship at the end of the pier, the Dusk's violet on its sail
      const ship = new THREE.Group(); put(ship, -82, -6, WATER - 0.1, Math.PI / 2);
      const hull = M(new THREE.BoxGeometry(3.4, 1.6, 12), '#5a3e2a', { inkW: 0.8 }); hull.position.y = 0.5; ship.add(hull);
      const mast = M(new THREE.CylinderGeometry(0.14, 0.18, 9, 8), '#4a3020', { inkW: 0.5 }); mast.position.y = 5; ship.add(mast);
      // the sail: full of wind, sewn in cloths, the Dusk's crescent and star on it, on two yards with its lines made fast
      { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), bg = g.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, '#7a58c4'); bg.addColorStop(1, '#5a3c9c'); g.fillStyle = bg; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(30,16,70,0.35)'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * 85.3, 0); g.lineTo(i * 85.3, 512); g.stroke(); } for (const y of [90, 170]) { g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(20 + i * 43, y); g.lineTo(20 + i * 43, y + 18); g.stroke(); } }
        g.fillStyle = '#f0e6ff'; g.beginPath(); g.arc(256, 300, 96, 0.5, 5.2); g.arc(292, 282, 76, 4.95, 0.75, true); g.closePath(); g.fill(); g.save(); g.translate(330, 250); g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.2832, r = k % 4 === 0 ? 62 : k % 2 ? 13 : 28; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.closePath(); g.fill(); g.restore(); g.strokeStyle = '#e8c878'; g.lineWidth = 12; g.strokeRect(8, 8, 496, 496);
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const geo = new THREE.PlaneGeometry(4.8, 5, 12, 10), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 2.4, v = p.getY(i) / 2.5; p.setZ(i, (1 - u * u * 0.8) * (1 - v * v) * 0.95 + (1 - v) * 0.12); p.setX(i, p.getX(i) * (1 + (1 - v) * 0.05)); } geo.computeVertexNormals();
        const sail = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tx, side: THREE.DoubleSide, gradientMap: S.gfx.gmap })); sail.position.set(0, 5.7, 0.2); sail.castShadow = true; ship.add(sail);
        for (const [y, w] of [[8.25, 5.4], [3.15, 5.6]]) { const yd = M(new THREE.CylinderGeometry(0.07, 0.07, w, 6), '#4a3020', { inkW: 0.4 }); yd.rotation.z = Math.PI / 2; yd.position.set(0, y, 0.2); ship.add(yd); }
        const ln = []; for (const s of [-1, 1]) { ln.push(V3(s * 2.6, 8.25, 0.2), V3(s * 1.6, 1.4, -4.5), V3(s * 2.7, 3.15, 0.3), V3(s * 1.6, 1.4, -2), V3(0, 9.3, 0), V3(s * 1.6, 1.35, 3)); } ln.push(V3(0, 9.3, 0), V3(0, 1.8, 6), V3(0, 9.3, 0), V3(0, 1.8, -6)); ship.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ln), new THREE.LineBasicMaterial({ color: '#d8c098' })));
        for (const s of [-1, 1]) { const gw = M(new THREE.BoxGeometry(0.16, 0.5, 12), '#7a5236', { inkW: 0.5 }); gw.position.set(s * 1.65, 1.5, 0); ship.add(gw); const trim = M(new THREE.BoxGeometry(0.2, 0.09, 12.1), '#d8b060', { ink: false }); trim.position.set(s * 1.65, 1.78, 0); ship.add(trim); }
        const pen = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, 0.22], [1.5, 0.05], [0.9, 0], [1.5, -0.12], [0, -0.22]].map(q => new THREE.Vector2(q[0], q[1])))), new THREE.MeshToonMaterial({ color: '#e8c878', side: THREE.DoubleSide, gradientMap: S.gfx.gmap })); pen.position.set(0, 9.4, 0); pen.rotation.y = -1.2; ship.add(pen); }
      for (let i = 0; i < 7; i++) { const lx = -100 + i * 9 - (i % 2) * 3, z = (i % 2 ? 8 : -9) + Math.sin(i) * 3; if (!seaAt(lx, z)) continue; const bt = Td.boat(['#e8e0d0', '#3a7ab8', '#e8a050'][i % 3]); put(bt, lx, z, WATER - 0.45, i); Td.bobs = (Td.bobs || []).concat(bt); }
      // lamps along the waterfront
      Td.lamps = []; for (let z = -56; z <= 56; z += 14) { if (Math.abs(z) < 4) continue; const post = M(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 6), '#4a4a5a', { inkW: 0.4 }); put(post, -113.5, z, 2.2); const l = S.gfx.glowSprite('#ffd890', 1.4, 0.5); put(l, -113.5, z, 3.9); Td.lamps.push(l); } }
    // the waterfront market: striped awnings over crates of fish and fruit
    { const stripes = (a, b) => { const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 8, 0, 8, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return new THREE.MeshToonMaterial({ map: t, gradientMap: S.gfx.gmap, side: THREE.DoubleSide }); };
      const mats = [stripes('#e86a6a', '#fff4e0'), stripes('#3a7ab8', '#fff4e0'), stripes('#f0b040', '#fff4e0')];
      for (const [i, z] of [[0, -30], [1, -44], [2, 18], [0, 54], [1, -56]]) { const g = new THREE.Group(); put(g, -120.5, z, 0.6);
        for (const [px, pz] of [[-1.2, -1.4], [1.2, -1.4], [-1.2, 1.4], [1.2, 1.4]]) { const po = M(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), '#6a4a32', { ink: false }); po.position.set(px, 1.2, pz); g.add(po); }
        const aw = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.4), mats[i]); aw.rotation.set(-Math.PI / 2 + 0.25, 0, Math.PI / 2); aw.position.y = 2.5; g.add(aw);
        const tb = M(new THREE.BoxGeometry(1.8, 0.8, 2.6), '#8a6a4a', { inkW: 0.4 }); tb.position.set(0.3, 0.4, 0); g.add(tb);
        for (let k = 0; k < 6; k++) { const fr = M(new THREE.SphereGeometry(0.16, 6, 4), ['#ffb040', '#e84a3a', '#a8d050', '#6ab8e8'][(k + i) % 4], { ink: false }); fr.position.set(0 + (k % 2) * 0.4, 0.92, -0.9 + Math.floor(k / 2) * 0.8); g.add(fr); }
        S.world.box(TX - 120.5, z, 1.4, 1.6, 0, 2.6); }
      // bunting along the waterfront, lamp to lamp
      const pos = [], col = [], cc = new THREE.Color(), cols = ['#e86a6a', '#ffd050', '#6ab8e8', '#ffffff', '#c86ae8'];
      for (let z = -56; z < 56; z += 14) { if (Math.abs(z) < 4 || Math.abs(z + 14) < 4) continue; for (let k = 0; k < 10; k++) { const u0 = k / 10, u1 = (k + 0.6) / 10, sag = u => 3.8 - Math.sin(u * Math.PI) * 0.8;
          const a = [TX - 113.5, sag(u0), z + 14 * u0], b = [TX - 113.5, sag(u1), z + 14 * u1], c = [TX - 113.5, (sag(u0) + sag(u1)) / 2 - 0.5, z + 14 * (u0 + u1) / 2]; pos.push(...a, ...b, ...c); cc.set(cols[(k + z) % 5 < 0 ? 0 : (k + z) % 5]); for (let q = 0; q < 3; q++) col.push(cc.r, cc.g, cc.b); } }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); scene.add(new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
      // little boats in the canals, each with its pole
      for (const [x, z, r] of [[-140, -13.5, Math.PI / 2], [-168, 24.5, Math.PI / 2], [-150.5, -30, 0], [-150.5, 30, 0], [-118, 24.5, Math.PI / 2]]) { const g = Td.boat(['#3a7ab8', '#e8e0d0', '#c8603a'][Math.abs(Math.round(x + z)) % 3]); put(g, x, z, WATER - 0.5, r); Td.bobs = (Td.bobs || []).concat(g); const pl = M(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 5), '#6a4a32', { ink: false }); pl.position.set(0.3, 1.2, 1.2); pl.rotation.x = 0.4; g.add(pl); }
      // the old sea-gate at the canal's mouth, grown over with black glass until she burns it off
      { const gate = M(new THREE.BoxGeometry(0.4, 2.2, 5), '#5a4a3a', { inkW: 0.6 }); put(gate, -116, -13.5, 0.4); const gl = M(new THREE.BoxGeometry(0.6, 2.4, 5.2), '#14101e', { inkW: 0.4 }); put(gl, -116, -13.5, 0.5); Td.sluiceGlass = gl; Td.sluiceGate = gate;
        Td.sluiceLook = () => { const on = flag('burned', 'sluice'); gl.visible = !on; gate.rotation.y = on ? 1.2 : 0; }; Td.sluiceLook(); }
      // gulls over the bay (the real kind), wheeling
      Td.birds = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); for (const sd of [-1, 1]) { const wg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); wg.position.x = sd * 0.42; g.add(wg); g.userData[sd] = wg; }
        scene.add(g); Td.birds.push({ g, cx: TX - 100 + (i % 3) * 70, cz: -40 + Math.floor(i / 3) * 40, r: 10 + (i * 7) % 14, y: 12 + (i * 5) % 10, sp: 0.25 + (i % 4) * 0.07, ph: i * 1.7 }); } }
    // ---- the land dressed: pines thick up every hill (the edge she can see), palms along the dunes, rock on the hills
    // and the east cliffs, tufts and flowers in the meadows; stones along the paths and signposts at the forks; a fishing
    // hamlet where the bridges start; an old shrine of the Tide on the north shore; tide pools in the cove; fields and
    // orchards outside Halcyon's walls; surf along every shore
    { let sd = 911; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      const pines = [], rocks = [], tufts = [], flowers = [], palms = [];
      for (let i = 0; i < 30000; i++) { const lx = -R + 4 + rnd() * (R * 2 - 8), z = -R + 4 + rnd() * (R * 2 - 8); if (inR(CITY, lx, z, 4) || seaAt(lx, z) || inR(PIER, lx, z, 3)) continue;
        const h = Td.height(TX + lx, z), e = edgeOf(lx, z), over = e - back(angOf(lx, z)), pd = pathDist(lx, z), zone = inZone(lx, z), hd = Math.hypot(lx - HEAD.x, z - HEAD.z);
        if (pd < 3 || hd < 9 || Math.hypot(lx - COVE.x, z - COVE.z) < COVE.r + 1) continue;
        if (!zone && over > 0.5) { if (h > 4 && Math.cos(angOf(lx, z)) > 0.35 && rnd() < 0.6) { if (rocks.length < 340) rocks.push([lx, z, h, 1 + rnd() * 2.4]); } else if (pines.length < 1100) pines.push([lx, z, h, 0.75 + rnd() * 0.8]); }
        else if (e > 3 && e < 13 && rnd() < 0.03 && palms.length < 70) palms.push([lx, z, h]);
        else if (e > 5) { if (tufts.length < 2600 && rnd() < 0.5) tufts.push([lx, z, h, 0.6 + rnd() * 0.7]); if (flowers.length < 1500 && e > 8 && rnd() < 0.25) flowers.push([lx, z, h]); if (rocks.length < 340 && rnd() < 0.012) rocks.push([lx, z, h - 0.2, 0.5 + rnd() * 0.7]); } }
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
      const inst = (geo, mat, list, fn) => { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((it, i) => { fn(it, i); m4.compose(ps, q, sc); im.setMatrixAt(i, m4); }); im.castShadow = false; im.receiveShadow = true; scene.add(im); return im; };
      const toon = col => new THREE.MeshToonMaterial({ color: col, gradientMap: S.gfx.gmap });
      // pines: a trunk and two tiers, each its own instanced mesh with the same placement
      const pineGeo = [new THREE.CylinderGeometry(0.22, 0.3, 2.4, 6).translate(0, 1.2, 0), new THREE.ConeGeometry(1.9, 4.2, 7).translate(0, 3.6, 0), new THREE.ConeGeometry(1.35, 3.2, 7).translate(0, 5.6, 0)];
      const pineMat = [toon('#6a4a32'), toon('#3e6a44'), toon('#4f7f50')];
      pineGeo.forEach((g, k) => inst(g, pineMat[k], pines, ([x, z, h, s0], i) => { ps.set(TX + x, h - 0.2, z); e3.set(0, i * 2.3, 0); q.setFromEuler(e3); sc.set(s0, s0 * (0.9 + (i % 5) * 0.06), s0); }));
      inst(new THREE.DodecahedronGeometry(1, 0), toon('#948678'), rocks, ([x, z, h, s0], i) => { ps.set(TX + x, h - s0 * 0.3, z); e3.set(i, i * 2, i * 3); q.setFromEuler(e3); sc.set(s0, s0 * 0.7, s0 * 1.1); });
      S.garnish.meadow(tufts.map(([x, z, h, s0], i) => ({ x: TX + x, y: h - 0.04, z, ry: i, s: s0 * 1.5 })), flowers.map(([x, z, h], i) => ({ x: TX + x, y: h + 0.26 + (i % 4) * 0.04, z, ry: i * 1.3, rx: Math.sin(i * 3) * 0.3, rz: Math.cos(i * 5) * 0.3, s: 1.3 + (i % 5) * 0.14, c: ['#f8e070', '#f07aa0', '#ffffff', '#b8a0f0', '#f0a050'][(i * 7) % 5] })));
      for (const [x, z, h] of palms) { const g = new THREE.Group(); g.position.set(TX + x, h, z); g.rotation.y = x * 3; scene.add(g);
        const tr = M(new THREE.CylinderGeometry(0.16, 0.24, 5, 6), '#8a6a4a', { inkW: 0.5 }); tr.position.set(0.3, 2.5, 0); tr.rotation.z = -0.12; g.add(tr);
        for (let k = 0; k < 6; k++) { const lf = M(new THREE.ConeGeometry(0.45, 2.6, 4), '#5a9a4a', { inkW: 0.4 }); lf.position.set(0.6 + Math.cos(k) * 0.9, 4.9, Math.sin(k) * 0.9); lf.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); g.add(lf); }
        S.world.circle(TX + x + 0.3, z, 0.35, 5); }
      // stones along both sides of the paths, and signposts where they part
      const edge = []; for (const k in Td.PATHS) { const P = Td.PATHS[k]; for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
          for (let t = 0; t < len; t += 2.4) for (const sd2 of [-1, 1]) { const x = ax + ux * t - uz * 1.9 * sd2, z = az + uz * t + ux * 1.9 * sd2; if (inR(CITY, x, z, 1) || seaAt(x, z)) continue; edge.push([x, z, Td.height(TX + x, z)]); } } }
      inst(new THREE.DodecahedronGeometry(0.28, 0), toon('#d8cdb8'), edge, ([x, z, h], i) => { ps.set(TX + x, h + 0.02, z); e3.set(0, i, 0); q.setFromEuler(e3); sc.set(1, 0.45, 1.2); });
      const sign = (x, z, entries) => { const g = new THREE.Group(), y = Td.height(TX + x, z); g.position.set(TX + x, y, z); scene.add(g); const post = M(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 6), '#6a4a32', { inkW: 0.4 }); post.position.y = 1.3; g.add(post);
        entries.forEach(([label, tx, tz], k) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const cg = c.getContext('2d'); cg.fillStyle = '#c8a878'; cg.fillRect(0, 0, 256, 64); cg.strokeStyle = '#6a4a32'; cg.lineWidth = 6; cg.strokeRect(3, 3, 250, 58); cg.fillStyle = '#3a2418'; cg.font = 'bold 30px Georgia, serif'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText(label, 128, 34);
          const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const bd = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.38, 0.06), [toon('#8a6a4a'), toon('#8a6a4a'), toon('#8a6a4a'), toon('#8a6a4a'), new THREE.MeshToonMaterial({ map: tex, gradientMap: S.gfx.gmap }), new THREE.MeshToonMaterial({ map: tex, gradientMap: S.gfx.gmap })]);
          const ang = Math.atan2(tx - x, tz - z); bd.position.set(Math.sin(ang) * 0.6, 2.2 - k * 0.45, Math.cos(ang) * 0.6); bd.rotation.y = ang - Math.PI / 2; g.add(bd); }); S.world.circle(TX + x, z, 0.2, 3); };
      sign(-120, -70, [['THE BEACH', -6, -128], ['HALCYON', -130, -40]]); sign(-118, 72, [['LIGHTHOUSE', -16, 157], ['HALCYON', -130, 40]]);
      sign(-12, -133, [['THE WRECK', -2, -110], ['SEA-CAVE', 60, -110], ['HALCYON', -60, -118]]); sign(-24, 131, [['LIGHTHOUSE', -16, 157], ['HALCYON', -80, 110]]); sign(124, 2, [['SEA-CAVE', 140, 26], ['THE BEACH', 90, -70]]);
      // the fishing hamlet on the south beach: huts, boats drawn up, nets drying, a fire
      const hut = (x, z, r) => { const g = new THREE.Group(), y = Td.height(TX + x, z); g.position.set(TX + x, y, z); g.rotation.y = r; scene.add(g); const w = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 3), S.gfx.texMat('#c8a880', 'plaster', 1, 1)); w.position.y = 1.2; S.gfx.ink(w, 0.6); g.add(w);
        const th = M(new THREE.ConeGeometry(3, 2, 4), '#c8a860', { inkW: 0.6 }); th.rotation.y = Math.PI / 4; th.scale.set(1, 1, 0.85); th.position.y = 3.4; g.add(th); const dr = M(new THREE.BoxGeometry(0.9, 1.6, 0.08), '#5a3a2a', { ink: false }); dr.position.set(0, 0.8, 1.54); g.add(dr);
        S.world.box(TX + x, z, 1.9, 1.6, r, 3); };
      hut(-26, -142, 0.2); hut(-12, -148, -0.1); hut(6, -146, 0.15); hut(20, -140, -0.3);

      for (const [x, z, r, col] of [[-18, -126, 1.2, '#3a7ab8'], [8, -124, 1.9, '#c8603a'], [-30, -128, 0.9, '#e8e0d0']]) { const bt = Td.boat(col); bt.position.set(TX + x, Td.height(TX + x, z) - 0.25, z); bt.rotation.set(0, r, 0.16); scene.add(bt); S.world.circle(TX + x, z, 1.4, 1); }
      { const nc = document.createElement('canvas'); nc.width = nc.height = 64; const ng = nc.getContext('2d'); ng.strokeStyle = '#4a5a6a'; ng.lineWidth = 2; for (let k = 0; k <= 64; k += 8) { ng.beginPath(); ng.moveTo(k, 0); ng.lineTo(k, 64); ng.stroke(); ng.beginPath(); ng.moveTo(0, k); ng.lineTo(64, k); ng.stroke(); }
        const nt = new THREE.CanvasTexture(nc); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(3, 2); const nm = new THREE.MeshBasicMaterial({ map: nt, transparent: true, side: THREE.DoubleSide, alphaTest: 0.1 });
        for (const [x, z] of [[-4, -138], [12, -134]]) { const y = Td.height(TX + x, z); for (const dx of [-1.6, 1.6]) { const po = M(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 5), '#6a4a32', { ink: false }); po.position.set(TX + x + dx, y + 1.1, z); scene.add(po); }
          const net = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), nm); net.position.set(TX + x, y + 1.2, z); scene.add(net); Td.nets = (Td.nets || []).concat(net); } }
      { const y = Td.height(TX - 4, -144), fire = S.gfx.glowSprite('#ffa050', 2.4, 0.7); fire.position.set(TX - 4, y + 0.5, -144); scene.add(fire); Td.fire = fire; for (let k = 0; k < 6; k++) { const st = M(new THREE.DodecahedronGeometry(0.25, 0), '#7a7068', { ink: false }); st.position.set(TX - 4 + Math.cos(k) * 0.8, y + 0.1, -144 + Math.sin(k) * 0.8); scene.add(st); } }
      // the old shrine of the Tide on the north shore: a ring of broken columns round a bowl of sea-light
      { const sa = 2.12, sr = shoreR(sa) + 15, x = Math.cos(sa) * sr, z = 10 + Math.sin(sa) * sr, y = Td.height(TX + x, z); Td.SHRINE = [x, z];
        const base = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.4, 24), S.gfx.texMat('#e8e0d0', 'paving', 2, 2)); base.position.set(TX + x, y + 0.1, z); scene.add(base);
        for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, hgt = [3.6, 1.4, 3.6, 2.2, 3.6, 0.8, 2.8][k], co = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, hgt, 10), S.gfx.texMat('#f0e8d8', 'stone', 1, 2)); S.gfx.ink(co, 0.6); co.position.set(TX + x + Math.cos(a) * 4.2, y + 0.3 + hgt / 2, z + Math.sin(a) * 4.2); scene.add(co); S.world.circle(TX + x + Math.cos(a) * 4.2, z + Math.sin(a) * 4.2, 0.45, hgt); }
        const bowl = M(new THREE.CylinderGeometry(1.1, 0.7, 0.8, 16), '#d8ccb8', { inkW: 0.5 }); bowl.position.set(TX + x, y + 0.7, z); scene.add(bowl); S.world.circle(TX + x, z, 1.1, 1);
        const wtr = new THREE.Mesh(new THREE.CircleGeometry(0.95, 20), S.gfx.glow('#9fe8ff', 0.85)); wtr.rotation.x = -Math.PI / 2; wtr.position.set(TX + x, y + 1.12, z); scene.add(wtr); const gl = S.gfx.glowSprite('#9fe8ff', 3, 0.5); gl.position.set(TX + x, y + 1.6, z); scene.add(gl); Td.shrineGlow = gl; }
      // the wreck's leavings on the bar: barrels, crates, planks, weed
      for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 5 + (k * 3.7) % 8, x = BAR.x + Math.cos(a) * r, z = BAR.z + Math.sin(a) * r, y = Td.height(TX + x, z); let o;
        if (k % 4 === 0) { o = M(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 10), '#7a5a3a', { inkW: 0.5 }); o.rotation.set(k % 8 ? Math.PI / 2 : 0, a, 0); }
        else if (k % 4 === 1) { o = M(new THREE.BoxGeometry(0.8, 0.7, 0.8), '#9a7a50', { inkW: 0.5 }); o.rotation.set(0.2, a, 0.1); }
        else if (k % 4 === 2) { o = M(new THREE.BoxGeometry(0.3, 0.08, 2.6), '#6a4a32', { ink: false }); o.rotation.y = a; }
        else { o = M(new THREE.ConeGeometry(0.4, 0.5, 5), '#3a5a3a', { ink: false }); }
        o.position.set(TX + x, y + 0.25, z); scene.add(o); }
      // crabs on the wet sand, scuttling off sideways when she comes near
      Td.crabs = []; for (let k = 0; k < 16; k++) { const a = -2.6 + k * 0.33 + Math.sin(k) * 0.1; if (Math.cos(a) < -0.6 && Math.sin(a) > -0.5) continue; const r = shoreR(a) + 1.4, x = Math.cos(a) * r, z = 10 + Math.sin(a) * r;
        const g = new THREE.Group(), bd = M(new THREE.SphereGeometry(0.16, 8, 6), '#d8503a', { ink: false }); bd.scale.set(1.3, 0.55, 1); g.add(bd);
        for (const sx of [-1, 1]) { const cl = M(new THREE.SphereGeometry(0.07, 6, 4), '#e86a4a', { ink: false }); cl.position.set(sx * 0.2, 0.02, 0.14); g.add(cl); }
        g.position.set(TX + x, Td.height(TX + x, z) + 0.06, z); scene.add(g); Td.crabs.push({ g, x, z, a, t: k }); }
      // tide pools and driftwood in the cove, and an old anchor half in the sand
      for (const [x, z, r] of [[136, 22, 1.4], [134, 37, 1.1], [146, 40, 0.9]]) { const tp = new THREE.Mesh(new THREE.CircleGeometry(r, 16), S.gfx.glow('#6ac8e0', 0.7)); tp.rotation.x = -Math.PI / 2; tp.position.set(TX + x, Td.height(TX + x, z) + 0.03, z); scene.add(tp); }
      for (const [x, z, r] of [[130, 14, 0.6], [148, 20, 2.1], [128, 42, 1.3]]) { const dw = M(new THREE.CylinderGeometry(0.18, 0.24, 3.4, 6), '#a89880', { inkW: 0.4 }); dw.rotation.set(Math.PI / 2, r, 0); dw.position.set(TX + x, Td.height(TX + x, z) + 0.18, z); scene.add(dw); }
      // Halcyon's landward wall, and its fields and orchards outside it
      { const wm = S.gfx.texMat('#f0e8d8', 'stone', 6, 1); for (const [z0, z1] of [[-96, -30], [-30, 30], [30, 96]]) { const len = z1 - z0, w = new THREE.Mesh(new THREE.BoxGeometry(1.6, 7, len), wm); S.gfx.ink(w, 1); w.position.set(TX - 191, 3.5, (z0 + z1) / 2); scene.add(w); }
        for (const z of [-96, -30, 30, 96]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 10, 12), wm); S.gfx.ink(t, 1); t.position.set(TX - 191, 5, z); scene.add(t); const cp = M(new THREE.ConeGeometry(2.9, 3.4, 12), '#3a7ab8', { inkW: 0.8 }); cp.position.set(TX - 191, 11.7, z); scene.add(cp); }
        S.world.box(TX - 191.5, 0, 1.2, 98, 0, 7);
        const rows = []; for (let x = -186; x < -132; x += 2.4) rows.push([x, -82]); inst(new THREE.BoxGeometry(0.9, 0.5, 18), toon('#7aa848'), rows, ([x, z], i) => { ps.set(TX + x, 0.75, z); q.identity(); sc.set(1, 1 + (i % 3) * 0.15, 1); });
        const orch = []; for (let x = -184; x < -132; x += 6) for (const z of [72, 80, 88]) orch.push([x + (z % 3), z]); inst(new THREE.SphereGeometry(1.5, 8, 6), toon('#5e9a4a'), orch, ([x, z], i) => { ps.set(TX + x, 2.6, z); q.identity(); sc.set(1, 0.85, 1); });
        inst(new THREE.CylinderGeometry(0.16, 0.2, 1.6, 6), toon('#6a4a32'), orch, ([x, z]) => { ps.set(TX + x, 1.3, z); q.identity(); sc.set(1, 1, 1); });
        inst(new THREE.SphereGeometry(0.13, 5, 4), new THREE.MeshBasicMaterial({ color: '#f0a040' }), orch.flatMap(([x, z]) => [[x + 0.9, z + 0.4], [x - 0.7, z - 0.6], [x + 0.2, z + 1.0]]), ([x, z]) => { ps.set(TX + x, 2.5, z); q.identity(); sc.set(1, 1, 1); }); }
      // surf: a band of foam along every shore, the bar and the shallows, breathing in and out
      { const pos = [], idx = []; const ring = (cx, cz, rf, n) => { const b0 = pos.length / 3; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = rf(a); for (const dr of [-0.2, -1.3]) pos.push(TX + cx + Math.cos(a) * (r + dr), WATER + 0.03, cz + Math.sin(a) * (r + dr)); if (i) { const k = b0 + i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } } };
        ring(0, 10, a => shoreR(a), 480); ring(BAR.x, BAR.z, () => BAR.r + 0.2, 60); for (const s2 of SHOALS) ring(s2[0], s2[1], () => 3.6, 24);
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const fm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); scene.add(fm); Td.foam = fm; }
    }
    // the lighthouse on the north headland, its lamp dark until she lights it
    { const [x, z] = Td.SITES.lighthouse.at, y = Td.height(TX + x, z), tw = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 20, 16), S.gfx.texMat('#f4ece0', 'plaster', 2, 4)); S.gfx.ink(tw, 1); put(tw, x, z + 8, y + 10);
      for (let k = 0; k < 3; k++) { const band = M(new THREE.CylinderGeometry(3.0 - k * 0.3, 3.1 - k * 0.3, 1.4, 16, 1, true), '#c84a4a', { ink: false }); put(band, x, z + 8, y + 3 + k * 6); }
      const cage = M(new THREE.CylinderGeometry(2.3, 2.3, 2.6, 10, 1, true), '#3a3a4a', { inkW: 0.4, side: THREE.DoubleSide }); put(cage, x, z + 8, y + 21.3);
      const capm = M(new THREE.ConeGeometry(2.8, 2.4, 12), '#c84a4a', { inkW: 0.7 }); put(capm, x, z + 8, y + 23.8);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 8), S.gfx.glow('#ffe8a8', 0.9)); put(lamp, x, z + 8, y + 21.3); Td.lamp = lamp; Td.lampGlow = S.gfx.glowSprite('#ffe8a8', 26, 0); put(Td.lampGlow, x, z + 8, y + 21.3);
      const dr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshBasicMaterial({ color: '#2a2030' })); put(dr, x, z + 8 - 2.95, y + 1.3, Math.PI); S.world.circle(TX + x, z + 8, 3.3, 22); }
    // the sea-cave: a black mouth in the east cliff, a rock arch round it, rocks either side
    { const [x, z] = Td.SITES.cave.at, y = Td.height(TX + x + 8, z), rockM = (r, k) => M(new THREE.DodecahedronGeometry(r, 0), ['#8a7a6a', '#7a6a5e', '#9a8a7a'][k % 3], { inkW: 0.8 });
      for (let k = 0; k < 13; k++) { const a = k / 12 * Math.PI, rr = 6.4 + (k % 2) * 0.6, rk = rockM(1.6 + (k % 3) * 0.5, k); rk.rotation.set(k, k * 2, 0); put(rk, x + 12.6, z + Math.cos(a) * rr, y - 0.6 + Math.sin(a) * rr); }
      for (let k = 0; k < 6; k++) { const rk = rockM(2.4 + (k % 2), k + 1); put(rk, x + 14 + (k % 2) * 1.5, z + (k < 3 ? -10 - k * 2.2 : 10 + (k - 3) * 2.2), y + 1 + (k % 3)); }
      const drip = S.gfx.glowSprite('#6ab8e8', 7, 0.25); put(drip, x + 12, z, y + 2); Td.caveGlow = drip;
      const mouth = new THREE.Mesh(new THREE.CircleGeometry(5.6, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#08060c', side: THREE.DoubleSide })); mouth.rotation.y = -Math.PI / 2; put(mouth, x + 12.2, z, y - 0.5);
      for (let i = 0; i < 10; i++) { const rk = M(new THREE.DodecahedronGeometry(1 + (i % 3) * 0.6, 0), '#9a8a7a', { inkW: 0.6 }); const rx = x - 4 + (i % 5) * 4, rz = z + (i < 5 ? -13 : 13) + Math.sin(i) * 2; put(rk, rx, rz, Td.height(TX + rx, rz) + 0.3, i); S.world.circle(TX + rx, rz, 1 + (i % 3) * 0.5, 3); } }
    // the wreck on the bar: a hull on its side, ribs, a broken mast
    { const [x, z] = Td.SITES.wreck.at, g = new THREE.Group(); put(g, x + 4, z + 3, 0.4, 0.6);
      const hull = M(new THREE.CylinderGeometry(3, 3, 14, 12, 1, true, 0, Math.PI), '#6a4a32', { inkW: 0.8, side: THREE.DoubleSide }); hull.rotation.set(0, 0, Math.PI / 2 + 0.4); hull.position.y = 1.6; g.add(hull);
      for (let k = 0; k < 6; k++) { const rib = M(new THREE.TorusGeometry(3, 0.16, 4, 12, Math.PI), '#4a3424', { ink: false }); rib.position.set(-6 + k * 2.4, 1.6, 0); rib.rotation.set(0, Math.PI / 2, 0.4); g.add(rib); }
      const mast = M(new THREE.CylinderGeometry(0.2, 0.25, 10, 8), '#5a3a2a', { inkW: 0.6 }); mast.position.set(1, 3, 2); mast.rotation.z = 1.1; g.add(mast);
      for (const u of [-5, 0, 5]) S.world.circle(TX + x + 4 + u * Math.cos(0.6), z + 3 - u * Math.sin(0.6), 2.4, 4); }
    // the shallows and the bridge lines over them (painted, they become planks of light)
    for (const s of SHOALS) { const m = new THREE.Mesh(new THREE.CircleGeometry(3.4, 20), new THREE.MeshToonMaterial({ color: '#e8d0a0', gradientMap: S.gfx.gmap })); m.rotation.x = -Math.PI / 2; put(m, s[0], s[1], 0.15); }
    Td.bridgeMesh = {}; for (const b of Td.BRIDGES) { const len = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]), a = Math.atan2(b.b[0] - b.a[0], b.b[1] - b.a[1]), mx = (b.a[0] + b.b[0]) / 2, mz = (b.a[1] + b.b[1]) / 2;
      const lines = new THREE.Mesh(new THREE.PlaneGeometry(2.4, len), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.3, depthWrite: false, fog: false })); lines.rotation.order = 'YXZ'; lines.rotation.set(-Math.PI / 2, a, 0); lines.position.set(TX + mx, WATER + 0.06, mz); scene.add(lines);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, len), S.gfx.glow('#ffe8a8', 0.85)); plank.rotation.y = a; plank.position.set(TX + mx, 0.22, mz); scene.add(plank); Td.bridgeMesh[b.id] = { lines, plank }; }
    // sea-glass and the bell, glinting where they lie
    Td.glassM = Td.GLASS.map(([x, z], i) => { const g = S.gfx.glowSprite(['#8af0d8', '#6ab8e8', '#c8a8ff'][i % 3], 1.0, 0.8); put(g, x, z, Td.height(TX + x, z) + 0.3); return g; });
    { const b = M(new THREE.CylinderGeometry(0.3, 0.45, 0.6, 10, 1, true), '#c8a050', { inkW: 0.5, side: THREE.DoubleSide }); put(b, Td.BELL[0], Td.BELL[1], 0.55); b.rotation.z = 1.2; Td.bellM = b; }
    // the Vault in the sky over the bay, and its three chains
    { const [x, h, z] = Td.VAULT, g = new THREE.Group(); put(g, x, z, h); Td.vaultG = g;
      const base = M(new THREE.CylinderGeometry(16, 5, 22, 14), '#6a7a98', { inkW: 1.4 }); base.position.y = -8; g.add(base);
      const hall = M(new THREE.BoxGeometry(22, 14, 22), '#8a98b8', { inkW: 1.2 }); hall.position.y = 6; g.add(hall);
      for (const [dx, dz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) { const t = M(new THREE.CylinderGeometry(2.4, 2.8, 22, 10), '#8a98b8', { inkW: 0.9 }); t.position.set(dx, 10, dz); g.add(t); const c = M(new THREE.ConeGeometry(3.2, 6, 10), '#3a6aa8', { inkW: 0.8 }); c.position.set(dx, 24, dz); g.add(c); }
      for (let i = 0; i < 8; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), S.gfx.glow('#9fe8ff', 0.5)); const a = i / 8 * Math.PI * 2; w.position.set(Math.sin(a) * 11.05, 6, Math.cos(a) * 11.05); w.rotation.y = a; g.add(w); }
      const fall = new THREE.Mesh(new THREE.CylinderGeometry(3, 5, 30, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#9fe0ff', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide, fog: false })); fall.position.y = -33; g.add(fall);
      Td.chains = {}; }
    Td.bridgeLook(); Td.vaultLook(true);
    S.garnish.shore(TX, shoreR, seaAt, (lx, z) => inR(CITY, lx, z, 1) || inR(PIER, lx, z, 2));
  };
  Td.bridgeLook = () => { for (const b of Td.BRIDGES) { const m = Td.bridgeMesh && Td.bridgeMesh[b.id]; if (!m) continue; const on = flag('bridged', b.id); m.plank.visible = on; m.lines.visible = !on; } };
  // the Vault comes down with each chain let go; the chains are redrawn from wherever it hangs
  Td.vaultY = () => Td.VAULT[1] - Td.freedCount() * 26;
  Td.vaultLook = function (snap) {
    if (!Td.vaultG) return; const y = Td.vaultY(); Td.vaultTarget = y; if (snap) Td.vaultG.position.y = y;
    for (const k of Td.ORDER) { const old = Td.chains[k]; if (old) { Td.scene.remove(old); old.geometry.dispose(); }
      const [cx, cz] = Td.SITES[k].chain, from = V(TX + Td.VAULT[0], Td.vaultG.position.y - 10, Td.VAULT[2]), to = V(TX + cx, Td.height(TX + cx, cz) + 0.5, cz), pts = [], loose = Td.freed(k);
      for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(from.clone().lerp(to, loose ? u * 0.45 : u).add(V(0, -Math.sin(u * Math.PI) * (loose ? 4 : 14), 0))); }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.5, 6), new THREE.MeshToonMaterial({ color: loose ? '#8ab8d8' : '#3e3e4e', gradientMap: S.gfx.gmap })); Td.scene.add(tube); Td.chains[k] = tube; }
  };

  // ---------------------------------------------------------------- the fights at the moorings
  function spawnFoe(kind, lx, z) {
    if (kind === 'gull') { const arena = { y: () => Td.height(TX + lx, z), clamp: (xx, zz) => Td.blocked(xx, zz) ? [TX + lx, z] : [xx, zz], foes: () => Td.foes }; const w = S.roofs.spawn(lx, z, arena, TX); w.tide = true; arena.y = () => Td.height(w.pos.x, w.pos.z); return w; }
    const w = S.vault.spawn(kind, TX + lx, z); w.vault = false; w.tide = true; Td.foes.push(w); return w;
  }
  Td.startWave = function (k, i) {
    const s = Td.SITES[k]; Td.foes = Td.foes.filter(w => !w.dead); Td.fight = { k, i }; for (const [kind, x, z] of s.waves[i]) spawnFoe(kind, x, z);
    S.audio.sfx('rumble'); S.ui.toast(i === 0 ? 'Something comes up out of the water.' : 'More of them.');
  };
  Td.clearFoes = function () { for (const w of A().wolves) if (w.tide && !w.gone) { w.dead = true; w.gone = true; S.gfx.scene.remove(w.g); if (w.shards) w.shards.forEach(q => S.gfx.scene.remove(q.m)); } Td.foes = []; Td.fight = null; S.ui.boss(null); };
  function fightTick() {
    const p = A().player, f = Td.fight;
    if (f) { if (f.wait) return; const s = Td.SITES[f.k], d = Math.hypot(p.pos.x - TX - s.at[0], p.pos.z - s.at[1]);
      if (d > s.r + 45) { Td.clearFoes(); S.ui.toast('The water closes over them. They will be waiting.'); return; }   // she ran: they go back under, to try again
      if (Td.foes.some(w => !w.dead)) return;
      const next = f.i + 1; if (next < s.waves.length) { Td.fight = { k: f.k, i: next, wait: true }; setTimeout(() => { if (Td.fight && Td.fight.wait && Td.fight.k === f.k) Td.startWave(f.k, next); }, 900); return; }
      Td.fight = null; setFlag('won', f.k); S.audio.sfx('chime'); S.ui.boss(null); Td.cp(f.k); S.story.tideEvent && S.story.tideEvent('won', f.k); return; }
    if (S.story.busy || !p.control) return;
    for (const k of Td.ORDER) { if (Td.won(k)) continue; const s = Td.SITES[k], d = Math.hypot(p.pos.x - TX - s.at[0], p.pos.z - s.at[1]); if (d < s.r) { Td.startWave(k, 0); S.story.tideEvent && S.story.tideEvent('fight', k); return; } }
  }
  Td.won = k => flag('won', k);
  Td.cp = k => { const p = A().player; const s = st(); s.cp = { x: p.pos.x - TX, z: p.pos.z, k }; S.save.put('tide', s); };

  // ---------------------------------------------------------------- the water moving, the lamp, the Vault coming down
  Td.tick = function (dt) {
    if (!Td.built || !Td.active) return; const t = S.now || 0;
    if (Td.glints) Td.glints.forEach((g, i) => { g.material.opacity = 0.15 + 0.3 * Math.max(0, Math.sin(t * 1.3 + i * 1.7)); });
    if (Td.sea) Td.sea.position.y = WATER + Math.sin(t * 0.6) * 0.05;
    if (Td.birds) for (const b of Td.birds) { const a = t * b.sp + b.ph; b.g.position.set(b.cx + Math.cos(a) * b.r, b.y + Math.sin(t * 0.7 + b.ph) * 1.2, b.cz + Math.sin(a) * b.r); b.g.rotation.y = -a; const f = Math.sin(t * 7 + b.ph) * 0.5; b.g.userData[-1].rotation.z = f; b.g.userData[1].rotation.z = -f; }
    if (Td.caveGlow) Td.caveGlow.material.opacity = 0.18 + 0.08 * Math.sin(t * 1.1);
    if (Td.crabs) { const p = A().player; for (const c of Td.crabs) { c.t += dt; const dx = c.g.position.x - p.pos.x, dz = c.g.position.z - p.pos.z, d = Math.hypot(dx, dz);
        let sp = Math.sin(c.t * 0.7) > 0.7 ? 0.6 : 0; if (d < 3.5) sp = 3; if (sp) { const ta = Math.atan2(dz, dx) + (d < 3.5 ? 0 : Math.sin(c.t)), side = Math.sign(Math.sin(c.t * 0.3)) || 1, nx = c.g.position.x + Math.cos(ta) * sp * dt * side, nz = c.g.position.z + Math.sin(ta) * sp * dt * side;
          if (Math.abs(edgeOf(nx - TX, nz)) < 4) { c.g.position.x = nx; c.g.position.z = nz; c.g.position.y = Td.height(nx, nz) + 0.06; } } c.g.rotation.y = Math.sin(c.t * 3) * 0.2; } }
    if (Td.bobs) Td.bobs.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.1 + i) * 0.05; b.position.y = WATER - 0.48 + Math.sin(t * 1.3 + i * 2) * 0.05; });
    if (Td.foam) Td.foam.material.opacity = 0.32 + 0.2 * Math.sin(t * 0.9);
    if (Td.fire) { Td.fire.material.opacity = 0.55 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3); if (Math.random() < dt * 6) S.fx.mote(V(Td.fire.position.x, Td.fire.position.y + 0.3, Td.fire.position.z), '#ffb060', 0.12, 0.8); }
    if (Td.shrineGlow) Td.shrineGlow.material.opacity = 0.4 + 0.15 * Math.sin(t * 1.3);
    { const p = A().player; if (p && Math.abs(p.pos.x - TX) < R && p.pos.y < WATER + 0.12 && p.speed > 1 && Math.random() < dt * 22) S.fx.burst(V(p.pos.x, WATER + 0.05, p.pos.z), ['#ffffff', '#cfefff'], 2, 1.4, 0.12, { up: 1.6, life: 0.4, grav: 6 }); }   // wading: splashes
    if (Td.lampGlow) { const lit = flag('lit', 'lamp'); Td.lampGlow.material.opacity = lit ? 0.45 + 0.15 * Math.sin(t * 1.5) : 0; Td.lamp.material.color.set(lit ? '#ffe8a8' : '#4a4a5a'); }
    if (Td.vaultG) { Td.vaultG.rotation.y = Math.sin(t * 0.05) * 0.06; const y = Td.vaultTarget; if (y != null && Math.abs(Td.vaultG.position.y - y) > 0.05) { Td.vaultG.position.y = S.damp(Td.vaultG.position.y, y, 0.6, dt); Td.relink = (Td.relink || 0) + dt; if (Td.relink > 0.15) { Td.relink = 0; Td.vaultLook(); } } }
    for (let i = 0; i < (Td.glassM || []).length; i++) { const g = Td.glassM[i]; g.visible = !flag('glass', i); if (g.visible) g.material.opacity = 0.5 + 0.4 * Math.max(0, Math.sin(t * 2.2 + i)); }
    if (Td.bellM) Td.bellM.visible = !flag('got', 'bell');
    if (Td.after && Td.currentTex) { for (const tx of Td.currentTex) tx.offset.y -= dt * 1.6; const p = A().player, cu = !p.air && onCurrent(p.pos.x - TX, p.pos.z);
      if (cu && p.control && seaAt(p.pos.x - TX, p.pos.z)) { const dx = cu.b[0] - cu.a[0], dz = cu.b[1] - cu.a[1], d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d, sgn = (Math.sin(p.yaw) * ux + Math.cos(p.yaw) * uz) >= 0 ? 1 : -1, nx = p.pos.x + ux * sgn * 9 * dt, nz = p.pos.z + uz * sgn * 9 * dt;
        if (!Td.blocked(nx, nz)) { p.pos.x = nx; p.pos.z = nz; } if (Math.random() < dt * 20) S.fx.mote(V(p.pos.x, 0.3, p.pos.z), '#9fe8ff', 0.3, 0.6); } }
    fightTick();
  };
})(window.SH);
