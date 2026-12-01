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
  Td.height = function (x, z) {
    const lx = x - TX; if (Math.abs(lx) > R || Math.abs(z) > R) return -2;
    if (inR(PIER, lx, z)) return 0.9;
    if (onIsle(lx, z)) return 0.5 + (1 - Math.hypot(lx - ISLE.x, z - ISLE.z) / ISLE.r) * 0.8;
    if (Td.after && seaAt(lx, z) && onCurrent(lx, z)) return 0.15;
    if (Td.CITY_BRIDGES.some(c => inR(c, lx, z))) return 0.75;
    if (seaAt(lx, z)) return onBridge(lx, z) ? 0.3 : -1.2;
    const db = Math.hypot(lx - BAR.x, z - BAR.z); if (db < BAR.r) return 0.25 + (1 - db / BAR.r) * 0.6;
    for (const s of SHOALS) if (Math.hypot(lx - s[0], z - s[1]) < 3.4) return 0.2;
    if (inR(CITY, lx, z)) return 0.6;
    const dz = z - 10, d = Math.hypot(lx, dz), edge = d - shoreR(Math.atan2(dz, lx));
    let h = 0.2 + S.clamp(edge * 0.1, 0, 0.9) + Math.max(0, Math.sin(lx * 0.06) * Math.cos(z * 0.05)) * 0.7 * S.clamp(edge / 12, 0, 1);
    const east = S.clamp((lx - 80) / 40, 0, 1), north = S.clamp((z - 100) / 40, 0, 1) * S.clamp(1 - Math.abs(lx + 10) / 90, 0, 1);
    h += east * S.clamp((edge - 6) * 0.45, 0, 10) + north * S.clamp((edge - 4) * 0.22, 0, 7);
    const dc = Math.hypot(lx - 142, z - 30); if (dc < 16) { const k = S.clamp((dc - 10) / 6, 0, 1); h = 2.0 * (1 - k) + h * k; }   // the cove before the sea-cave: a flat shelf under the cliff
    return h;
  };
  Td.blocked = function (x, z) {
    const lx = x - TX; if (Math.abs(lx) > R - 3 || Math.abs(z) > R - 3) return true;
    if (inR(PIER, lx, z) || Td.CITY_BRIDGES.some(c => inR(c, lx, z))) return false;
    if (onIsle(lx, z) || (seaAt(lx, z) && onCurrent(lx, z))) return false;
    if (seaAt(lx, z)) return !onBridge(lx, z);
    return false;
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
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, len), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, ang, 0); m.rotation.y = ang + Math.PI; put(m, (cu.a[0] + cu.b[0]) / 2, (cu.a[1] + cu.b[1]) / 2, -0.45); }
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

  // ---------------------------------------------------------------- building it
  Td.build = function () {
    if (Td.built) return; Td.built = true; const scene = Td.scene = new THREE.Group(); S.gfx.scene.add(scene);
    const put = (o, lx, z, y, r) => { o.position.set(TX + lx, y == null ? Td.height(TX + lx, z) : y, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    // the ground: wet sand at the water, dry sand, grass on the dunes, rock on the cliffs, paving in the city
    { const N = 170, geo = new THREE.PlaneGeometry(R * 2, R * 2, N, N); geo.rotateX(-Math.PI / 2); geo.translate(TX, 0, 0);
      const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), sand = new THREE.Color('#f2dcae'), grass = new THREE.Color('#94bc6c'), rock = new THREE.Color('#b0a090'), pave = new THREE.Color('#ece4d4'), wet = new THREE.Color('#c8ae86');
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), lx = x - TX, sea = seaAt(lx, z) && !inR(PIER, lx, z), h = sea ? -2.4 : Td.height(x, z); pos.setY(i, h);
        if (inR(CITY, lx, z)) c.copy(pave); else if (h > 3.2) c.copy(rock); else if (h > 1.05) c.copy(grass).lerp(sand, 0.15 + 0.1 * Math.sin(lx * 0.3)); else if (h > 0.45) c.copy(sand); else c.copy(wet);
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: S.gfx.gmap })); m.receiveShadow = true; scene.add(m); }
    // the sea: a turquoise sheet out to the horizon, with glints that come and go
    { const g = new THREE.PlaneGeometry(1400, 1400); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color: '#3aa8c8', transparent: true, opacity: 0.88, gradientMap: S.gfx.gmap }));
      m.position.set(TX, -0.75, 0); scene.add(m); Td.sea = m;
      Td.glints = []; for (let i = 0; i < 46; i++) { const s = S.gfx.glowSprite('#fff4dc', 1.3, 0.3); const a = i * 2.4, r = 14 + (i * 37) % 100; s.position.set(TX + Math.cos(a) * r, -0.55, 10 + Math.sin(a) * r); scene.add(s); Td.glints.push(s); } }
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
      const pier = M(new THREE.BoxGeometry(PIER.x1 - PIER.x0, 0.4, PIER.z1 - PIER.z0), '#b8946a', { inkW: 0.6 }); put(pier, (PIER.x0 + PIER.x1) / 2, 0, 0.7);
      for (let x = PIER.x0 + 3; x < PIER.x1; x += 5) for (const z of [PIER.z0, PIER.z1]) { const post = M(new THREE.CylinderGeometry(0.16, 0.18, 2.4, 6), '#7a5a3a', { inkW: 0.5 }); put(post, x, z, 0.1); }
      // their ship at the end of the pier, the Dusk's violet on its sail
      const ship = new THREE.Group(); put(ship, -82, -6, -0.4, Math.PI / 2);
      const hull = M(new THREE.BoxGeometry(3.4, 1.6, 12), '#5a3e2a', { inkW: 0.8 }); hull.position.y = 0.5; ship.add(hull);
      const mast = M(new THREE.CylinderGeometry(0.14, 0.18, 9, 8), '#4a3020', { inkW: 0.5 }); mast.position.y = 5; ship.add(mast);
      const sail = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5), new THREE.MeshToonMaterial({ color: '#6a4ab0', side: THREE.DoubleSide, gradientMap: S.gfx.gmap })); sail.position.y = 5.6; ship.add(sail);
      for (let i = 0; i < 7; i++) { const lx = -100 + i * 9 - (i % 2) * 3, z = (i % 2 ? 8 : -9) + Math.sin(i) * 3; if (!seaAt(lx, z)) continue; const bt = M(new THREE.BoxGeometry(1.4, 0.5, 4), ['#e8e0d0', '#3a7ab8', '#e8a050'][i % 3], { inkW: 0.5 }); put(bt, lx, z, -0.55, i); }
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
      for (let z = -56; z < 56; z += 14) { if (Math.abs(z) < 4 || Math.abs(z + 14) < 4) continue; const z1 = z + 14; for (let k = 0; k < 10; k++) { const u0 = k / 10, u1 = (k + 0.6) / 10, sag = u => 3.8 - Math.sin(u * Math.PI) * 0.8;
          const a = [TX - 113.5, sag(u0), z + 14 * u0], b = [TX - 113.5, sag(u1), z + 14 * u1], c = [TX - 113.5, (sag(u0) + sag(u1)) / 2 - 0.5, z + 14 * (u0 + u1) / 2]; pos.push(...a, ...b, ...c); cc.set(cols[(k + z) % 5 < 0 ? 0 : (k + z) % 5]); for (let q = 0; q < 3; q++) col.push(cc.r, cc.g, cc.b); } }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); scene.add(new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
      // little boats in the canals, each with its pole
      for (const [x, z, r] of [[-140, -13.5, Math.PI / 2], [-168, 24.5, Math.PI / 2], [-150.5, -30, 0], [-150.5, 30, 0], [-118, 24.5, Math.PI / 2]]) { const g = new THREE.Group(); put(g, x, z, -0.85, r); const hb = M(new THREE.BoxGeometry(1.2, 0.4, 4.2), ['#3a7ab8', '#e8e0d0', '#c8603a'][Math.abs(Math.round(x + z)) % 3], { inkW: 0.5 }); g.add(hb); const pl = M(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 5), '#6a4a32', { ink: false }); pl.position.set(0.3, 1.2, 1.2); pl.rotation.x = 0.4; g.add(pl); }
      // the old sea-gate at the canal's mouth, grown over with black glass until she burns it off
      { const gate = M(new THREE.BoxGeometry(0.4, 2.2, 5), '#5a4a3a', { inkW: 0.6 }); put(gate, -116, -13.5, 0.4); const gl = M(new THREE.BoxGeometry(0.6, 2.4, 5.2), '#14101e', { inkW: 0.4 }); put(gl, -116, -13.5, 0.5); Td.sluiceGlass = gl; Td.sluiceGate = gate;
        Td.sluiceLook = () => { const on = flag('burned', 'sluice'); gl.visible = !on; gate.rotation.y = on ? 1.2 : 0; }; Td.sluiceLook(); }
      // gulls over the bay (the real kind), wheeling
      Td.birds = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); for (const sd of [-1, 1]) { const wg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); wg.position.x = sd * 0.42; g.add(wg); g.userData[sd] = wg; }
        scene.add(g); Td.birds.push({ g, cx: TX - 100 + (i % 3) * 70, cz: -40 + Math.floor(i / 3) * 40, r: 10 + (i * 7) % 14, y: 12 + (i * 5) % 10, sp: 0.25 + (i % 4) * 0.07, ph: i * 1.7 }); } }
    // grass in tufts over the dunes and the headland, rocks along the tideline (one instanced mesh each)
    { const tuft = new THREE.ConeGeometry(0.22, 0.9, 4); tuft.translate(0, 0.45, 0); const im = new THREE.InstancedMesh(tuft, new THREE.MeshToonMaterial({ color: '#5e8a40', gradientMap: S.gfx.gmap }), 2600); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3(); let n = 0;
      let sd = 12345; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 9000 && n < 2600; i++) { const x = -R + 6 + rnd() * 388, z = -R + 6 + rnd() * 388, lx = x, h = Td.height(TX + lx, z); if (h < 1.1 || h > 6 || inR(CITY, lx, z, 3) || seaAt(lx, z)) continue;
        for (let k = 0; k < 5 && n < 2600; k++) { const ox = lx + Math.sin(i + k * 2) * 0.6, oz = z + Math.cos(i * 3 + k) * 0.6; ps.set(TX + ox, Td.height(TX + ox, oz) - 0.05, oz); e.set(Math.sin(i + k) * 0.3, i + k, Math.cos(i - k) * 0.3); q.setFromEuler(e); const s0 = 0.7 + ((i + k) % 5) * 0.15; sc.set(s0, s0, s0); m4.compose(ps, q, sc); im.setMatrixAt(n++, m4); } }
      im.count = n; scene.add(im);
      const rg = new THREE.DodecahedronGeometry(0.7, 0), rm = new THREE.InstancedMesh(rg, new THREE.MeshToonMaterial({ color: '#9a8a7a', gradientMap: S.gfx.gmap }), 120); n = 0;
      for (let i = 0; i < 400 && n < 120; i++) { const a = i * 0.37, lx = Math.cos(a) * (shoreR(Math.atan2(Math.sin(a), Math.cos(a))) + 2 + (i % 5)), z = 10 + Math.sin(a) * (shoreR(a) + 2 + (i % 5)); if (inR(CITY, lx, z, 6) || inR(PIER, lx, z, 6) || seaAt(lx, z) || Math.abs(lx) > R - 4 || Math.abs(z) > R - 4) continue;
        if (Td.BRIDGES.some(b => Math.hypot(lx - b.a[0], z - b.a[1]) < 6)) continue; ps.set(TX + lx, Td.height(TX + lx, z) - 0.2, z); e.set(i, i * 2, i * 3); q.setFromEuler(e); const s0 = 0.6 + (i % 4) * 0.4; sc.set(s0, s0 * 0.7, s0); m4.compose(ps, q, sc); rm.setMatrixAt(n++, m4); }
      rm.count = n; scene.add(rm); }
    // the old footpath up the headland to the lighthouse, fenced on the seaward side
    { const P = [[-52, 124], [-40, 132], [-30, 141], [-21, 150], [-16, 157]]; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bx - ax, bz - az);
        for (let k = 0; k < len; k += 1.6) { const u = k / len, x = ax + (bx - ax) * u, z = az + (bz - az) * u, st = M(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 6), '#d8ccb8', { ink: false }); put(st, x + Math.sin(k) * 0.3, z, Td.height(TX + x, z) + 0.04); }
        for (let k = 0; k <= len; k += 3) { const u = k / len, x = ax + (bx - ax) * u + Math.cos(ang) * 1.6, z = az + (bz - az) * u - Math.sin(ang) * 1.6, po = M(new THREE.CylinderGeometry(0.07, 0.08, 1.1, 5), '#7a5a3a', { ink: false }); put(po, x, z, Td.height(TX + x, z) + 0.5); }
        const rail = M(new THREE.BoxGeometry(0.06, 0.06, len), '#7a5a3a', { ink: false }); rail.rotation.y = ang; const mx = (ax + bx) / 2 + Math.cos(ang) * 1.6, mz = (az + bz) / 2 - Math.sin(ang) * 1.6; put(rail, mx, mz, Td.height(TX + mx, mz) + 0.95); } }
    // palms along the dunes
    { for (let i = 0; i < 70; i++) { const a = i * 0.73 + 0.4, rr = 136 + (i * 13) % 50, lx = Math.cos(a) * rr, z = 10 + Math.sin(a) * rr; if (Math.abs(lx) > R - 6 || Math.abs(z) > R - 6 || inR(CITY, lx, z, 4) || seaAt(lx, z)) continue;
        if (Td.height(TX + lx, z) > 3) continue; const g = new THREE.Group(); put(g, lx, z, null, a * 3);
        const tr = M(new THREE.CylinderGeometry(0.16, 0.24, 5, 6), '#8a6a4a', { inkW: 0.5 }); tr.position.set(0.3, 2.5, 0); tr.rotation.z = -0.12; g.add(tr);
        for (let k = 0; k < 6; k++) { const lf = M(new THREE.ConeGeometry(0.45, 2.6, 4), '#5a9a4a', { inkW: 0.4 }); lf.position.set(0.6 + Math.cos(k) * 0.9, 4.9, Math.sin(k) * 0.9); lf.rotation.set(Math.sin(k) * 1.6, 0, -Math.cos(k) * 1.6); g.add(lf); }
        S.world.circle(TX + lx + 0.3, z, 0.35, 5); } }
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
      const lines = new THREE.Mesh(new THREE.PlaneGeometry(2.4, len), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.3, depthWrite: false, fog: false })); lines.rotation.order = 'YXZ'; lines.rotation.set(-Math.PI / 2, a, 0); lines.position.set(TX + mx, -0.6, mz); scene.add(lines);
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
    if (Td.sea) Td.sea.position.y = -0.75 + Math.sin(t * 0.6) * 0.06;
    if (Td.birds) for (const b of Td.birds) { const a = t * b.sp + b.ph; b.g.position.set(b.cx + Math.cos(a) * b.r, b.y + Math.sin(t * 0.7 + b.ph) * 1.2, b.cz + Math.sin(a) * b.r); b.g.rotation.y = -a; const f = Math.sin(t * 7 + b.ph) * 0.5; b.g.userData[-1].rotation.z = f; b.g.userData[1].rotation.z = -f; }
    if (Td.caveGlow) Td.caveGlow.material.opacity = 0.18 + 0.08 * Math.sin(t * 1.1);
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
