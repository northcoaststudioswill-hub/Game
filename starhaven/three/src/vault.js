'use strict';
// Starhaven (3D): Chapter 3's dungeon, the Hanging Vault: a drowned palace hung in the clouds over the Tide's harbour.
// Built from data, floor by floor, the way a Zelda dungeon is: rooms (walls drawn round each, open where rooms meet),
// gaps of sea between them (bridged with paint where the painted lines are, or filled by the Tide paint where a
// channel runs dry), shell-sealed doors and the keys that open them, chests (the chart, the gull's eye, keys, sparks,
// the Tide paint), rooms that seal behind her until their wardens are down, springs that heal and keep her place,
// and stairs between floors. Each floor is its own space, far out east (x from 2800), floor level everywhere.
(function (S) {
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const M = (geo, col, o) => S.gfx.mesh(geo, col, o);
  const A = () => S.actors;
  const X0 = 2800, DX = 260;   // floor n lives at x = X0 + n * DX
  const Vt = S.vault = { X0, DX, built: {}, foes: [], streams: [], floor: 0, active: false };
  Vt.inside = x => x >= X0 - 100;

  // ---------------------------------------------------------------- the floors (local x, z; the floor's x added)
  const FLOORS = [
    { name: 'THE FLOODED HALL', sub: 'The Hanging Vault, the first floor', col: '#4a5a78', water: '#1a3a5a',
      rooms: [{ id: 'gate', x0: -5, x1: 5, z0: 0, z1: 9 }, { id: 'hall', x0: -3.5, x1: 3.5, z0: 9, z1: 31 }, { id: 'atrium', x0: -9, x1: 9, z0: 31, z1: 49 },
        { id: 'cistern', x0: -21, x1: -9, z0: 35, z1: 45 }, { id: 'alcove', x0: -21, x1: -15, z0: 46.6, z1: 52 }, { id: 'shell', x0: 9, x1: 19, z0: 36, z1: 44 }, { id: 'mGarrick', x0: 3.5, x1: 9, z0: 22, z1: 28 }],
      gaps: [{ id: 'f1hall', x0: -3.5, x1: 3.5, z0: 18, z1: 21, bridge: [-1.3, 1.3], spot: [0, 16.6] }, { id: 'f1dry', x0: -21, x1: -15, z0: 45, z1: 46.6, tide: true }],
      column: [0, 40, 2.6],
      doors: [{ id: 'f1shell', x: 9, z: 40, axis: 'x', half: 4, lock: 'shell' }, { id: 'mGarrick', x: 3.5, z: 25, axis: 'x', half: 3, lock: 'garrick' }],
      chests: [{ id: 'f1chart', x: -19.5, z: 43, give: 'chart' }, { id: 'f1key', x: -19.5, z: 36.6, give: 'key' }, { id: 'f1spark', x: -18, z: 50.6, give: 'spark' }, { id: 'f1lore', x: 7.6, z: 47.6, give: 'lore', lore: 'f1' }, { id: 'mGarrickC', x: 7.4, z: 25, give: 'mate', mate: 'garrick' }],
      fights: [{ room: 'hall', after: z => z > 22, foes: [['warden', -1.8, 27], ['warden', 1.8, 28.5]] }, { room: 'cistern', foes: [['warden', -14, 37], ['warden', -15, 43], ['gull', -12, 40]] }],
      springs: [[0, 2.6], [-1, 46.2]], start: [0, 4.2, 0], stairs: [{ x: 17.6, z: 40, to: 1, label: 'GO UP the stair' }] },
    { name: 'THE DRIFTING GARDENS', sub: 'The Hanging Vault, the second floor', col: '#4a6a5a', water: '#163a40',
      rooms: [{ id: 'landing', x0: -4, x1: 4, z0: 0, z1: 8 }, { id: 'isleA', x0: -6, x1: 6, z0: 11, z1: 21 }, { id: 'orchard', x0: -7, x1: 7, z0: 24, z1: 36 },
        { id: 'glass', x0: 10, x1: 20, z0: 26, z1: 34 }, { id: 'captain', x0: -8, x1: 8, z0: 39, z1: 55 }, { id: 'exit', x0: -4, x1: 4, z0: 58, z1: 65 }, { id: 'mIris', x0: -13, x1: -7, z0: 27, z1: 33 }, { id: 'mVesper', x0: 4, x1: 10, z0: 1, z1: 7 }],
      gaps: [{ id: 'f2a', x0: -4, x1: 4, z0: 8, z1: 11, bridge: [-1.3, 1.3], spot: [0, 7] }, { id: 'f2b', x0: -6, x1: 6, z0: 21, z1: 24, bridge: [-1.3, 1.3], spot: [0, 20] },
        { id: 'f2c', x0: 7, x1: 10, z0: 26, z1: 34, bridge: [28.7, 31.3], axis: 'x', spot: [6, 30] }, { id: 'f2d', x0: -7, x1: 7, z0: 36, z1: 39, bridge: [-1.3, 1.3], spot: [0, 35] },
        { id: 'f2dry', x0: -4, x1: 4, z0: 55, z1: 58, tide: true }],
      doors: [{ id: 'mIris', x: -7, z: 30, axis: 'x', half: 3, lock: 'iris' }, { id: 'mVesper', x: 4, z: 4, axis: 'x', half: 3, lock: 'vesper' }], chests: [{ id: 'mIrisC', x: -11.4, z: 30, give: 'mate', mate: 'iris' }, { id: 'mVesperC', x: 8.4, z: 4, give: 'mate', mate: 'vesper' }, { id: 'f2eye', x: 18.4, z: 32.4, give: 'compass' }, { id: 'f2tide', x: 0, z: 52.6, give: 'tide', hidden: true }, { id: 'f2spark', x: -5.6, z: 34.6, give: 'spark' }],
      fights: [{ room: 'orchard', foes: [['gull', -3, 30], ['gull', 3, 31], ['gull', 0, 34]] }, { room: 'glass', foes: [['warden', 15, 30]] }, { room: 'captain', after: z => z > 42, boss: true, foes: [['captain', 0, 50]] }],
      springs: [[0, 2.4], [0, 41]], start: [0, 4.2, 0], stairs: [{ x: 0, z: 0.8, to: 0, at: [16, 40], label: 'GO DOWN the stair' }, { x: 0, z: 63.6, to: 2, label: 'GO UP into the library' }] },
    // the third floor: shelves under water-light. A walkway over two drops (wash the wardens off it with the Tide); a
    // reading room behind a water-wheel only a Tide stroke turns; the map room and its key; the seal vault behind a
    // shell door, its dry channel to fill; and north of the atrium, the great door the Drowned Lord's seal opens.
    { name: 'THE SUNKEN LIBRARY', sub: 'The Hanging Vault, the third floor', col: '#3a4a6a', water: '#10283a', library: true,
      rooms: [{ id: 'landing', x0: -4, x1: 4, z0: 0, z1: 7 }, { id: 'stacks', x0: -10, x1: 10, z0: 10, z1: 30 }, { id: 'atrium', x0: -9, x1: 9, z0: 30, z1: 48 },
        { id: 'reading', x0: -21, x1: -9, z0: 33, z1: 45 }, { id: 'maptable', x0: 9, x1: 19, z0: 34, z1: 44 }, { id: 'sealvault', x0: 19, x1: 29, z0: 35, z1: 43 }, { id: 'stair', x0: -3, x1: 3, z0: 48, z1: 57 }, { id: 'mThane', x0: 9, x1: 15, z0: 45, z1: 51 }],
      gaps: [{ id: 'f3a', x0: -4, x1: 4, z0: 7, z1: 10, bridge: [-1.3, 1.3], spot: [0, 6] }, { id: 'f3pitL', x0: -9.6, x1: -2, z0: 13, z1: 27, pit: true }, { id: 'f3pitR', x0: 2, x1: 9.6, z0: 13, z1: 27, pit: true },
        { id: 'f3dry', x0: 22, x1: 24.5, z0: 35, z1: 43, tide: true }],
      column: [0, 39, 2.6],
      doors: [{ id: 'f3wheel', x: -9, z: 39, axis: 'x', half: 6, lock: 'tide', spot: [-8.2, 39] }, { id: 'f3shell', x: 19, z: 39, axis: 'x', half: 4, lock: 'shell' }, { id: 'f3great', x: 0, z: 48, axis: 'z', half: 3, lock: 'seal' }, { id: 'mThane', x: 9, z: 46.5, axis: 'x', half: 1.5, lock: 'thane' }],
      chests: [{ id: 'f3pearl', x: -19.5, z: 43.4, give: 'pearl' }, { id: 'f3lore', x: -19.5, z: 34.6, give: 'lore', lore: 'f3' }, { id: 'f3key', x: 17.4, z: 42.4, give: 'key' }, { id: 'f3seal', x: 27.4, z: 39, give: 'seal' }, { id: 'f3spark', x: -8, z: 28.4, give: 'spark' }, { id: 'mThaneC', x: 13.4, z: 49.4, give: 'mate', mate: 'thane' }],
      fights: [{ room: 'stacks', after: z => z > 13, foes: [['warden', 0, 19], ['warden', 0, 23], ['warden', 0, 27]], tip: 'They come along the walkway in a line. Turn side-on and {paint} a Tide stroke across it: the water carries them off into the drop.' },
        { room: 'maptable', foes: [['gull', 12, 37], ['gull', 16, 41], ['warden', 14, 39]] }],
      springs: [[0, 2.4], [-5, 45]], start: [0, 4.2, 0], stairs: [{ x: 0, z: 0.8, to: 1, at: [0, 61.6], label: 'GO DOWN the stair' }, { x: 0, z: 55.4, to: 3, label: 'GO UP to the throne' }] },
    // the top: the throne in the clouds, and the one who sits in it
    { name: 'THE THRONE IN THE CLOUDS', sub: 'The Hanging Vault, the top', col: '#4a4a6a', water: '#0c1c30', throne: true,
      rooms: [{ id: 'landing', x0: -4, x1: 4, z0: 0, z1: 8 }, { id: 'throne', x0: -13, x1: 13, z0: 8, z1: 34 }, { id: 'mCaelum', x0: -12, x1: -4, z0: 1, z1: 7 }],
      gaps: [], doors: [{ id: 'mCaelum', x: -4, z: 4, axis: 'x', half: 3, lock: 'caelum' }], chests: [{ id: 'mCaelumC', x: -10.4, z: 4, give: 'mate', mate: 'caelum' }],
      fights: [{ room: 'throne', after: z => z > 11, boss: true, foes: [['tidecaller', 0, 27]] }],
      springs: [[2.6, 3.4]], start: [0, 4.2, 0], stairs: [{ x: 0, z: 0.8, to: 2, at: [0, 53.6], label: 'GO DOWN the stair' }] } ];
  Vt.FLOORS = FLOORS;
  const fx = n => X0 + n * DX;
  const save = () => S.save.get().vault || {}; const put = (k, v) => { const s = save(); s[k] = v; S.save.put('vault', s); };
  const has = k => !!(save().has || {})[k];
  Vt.has = has; Vt.state = save;
  const give = k => { const h = save().has || {}; h[k] = 1; put('has', h); };
  const flag = (k, id) => !!((save()[k] || {})[id]); const setFlag = (k, id) => { const o = save()[k] || {}; o[id] = 1; put(k, o); };

  // ---------------------------------------------------------------- where she can stand
  const inRect = (r, x, z, m) => x > r.x0 + m && x < r.x1 - m && z > r.z0 + m && z < r.z1 - m;
  function gapOpen(g) { return g.pit ? false : g.tide ? flag('filled', g.id) : flag('bridged', g.id); }
  function onBridge(g, lx, z) { if (!g.bridge) return false; return g.axis === 'x' ? (z > g.bridge[0] && z < g.bridge[1]) : (lx > g.bridge[0] && lx < g.bridge[1]); }
  Vt.blocked = function (x, z) {
    const n = Math.round((x - X0) / DX), F = FLOORS[n]; if (!F) return true; const lx = x - fx(n);
    let inside = false; for (const r of F.rooms) if (inRect(r, lx, z, 0.35)) { inside = true; break; }
    if (!inside) { let k = 0; for (const r of F.rooms) if (inRect(r, lx, z, -0.36) && ++k > 1) { inside = true; break; } }   // where two rooms meet, the seam between them is floor, not wall
    if (!inside) { for (const g of F.gaps) if (inRect(g, lx, z, -0.4)) { inside = true; break; } }
    if (!inside) return true;
    for (const g of F.gaps) if (inRect(g, lx, z, 0) && !(gapOpen(g) && (g.tide || onBridge(g, lx, z)))) return true;
    if (F.column && Math.hypot(lx - F.column[0], z - F.column[1]) < F.column[2]) return true;
    for (const d of F.doors) if (!flag('opened', d.id) && (d.axis === 'x' ? Math.abs(lx - d.x) < 0.5 && Math.abs(z - d.z) < d.half : Math.abs(z - d.z) < 0.5 && Math.abs(lx - d.x) < d.half)) return true;
    if (Vt.sealed && Vt.sealed.n === n && !inRect(Vt.sealed.r, lx, z, 0.35)) return true;   // a fight: the room's ways out are shut until it is won
    return false;
  };
  Vt.height = () => 0;
  Vt.camWall = (x, y, z) => y < 4.6 && Vt.blocked(x, z) && !(() => { const n = Math.round((x - X0) / DX), F = FLOORS[n]; if (!F) return false; const lx = x - fx(n); return F.gaps.some(g => inRect(g, lx, z, 0)); })();

  // ---------------------------------------------------------------- building a floor
  Vt.build = function (n) {
    if (Vt.built[n]) return; const F = FLOORS[n], OX = fx(n), scene = new THREE.Group(); S.gfx.scene.add(scene); Vt.built[n] = { scene, chests: {}, doors: {}, gaps: {}, walls: {} };
    const B = Vt.built[n], stone = S.gfx.texMat(F.col, 'stone', 3, 2), floorM = S.gfx.texMat(S.shade(F.col, 1.25), 'paving', 3, 3);
    const add = (o, x, y, z, r) => { o.position.set(OX + x, y, z); if (r) o.rotation.y = r; scene.add(o); return o; };
    // floors and walls: a wall along every edge of every room, open wherever another room or a gap meets it
    for (const r of F.rooms) {
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), floorM); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; add(fl, (r.x0 + r.x1) / 2, 0.01, (r.z0 + r.z1) / 2);
      const others = F.rooms.filter(o => o !== r).concat(F.gaps);
      const edges = [['z', r.z0, r.x0, r.x1], ['z', r.z1, r.x0, r.x1], ['x', r.x0, r.z0, r.z1], ['x', r.x1, r.z0, r.z1]];
      for (const [ax, at, a0, a1] of edges) {
        let segs = [[a0, a1]];
        for (const o of others) { const t = ax === 'z' ? (o.z0 <= at + 0.05 && o.z1 >= at - 0.05) : (o.x0 <= at + 0.05 && o.x1 >= at - 0.05); if (!t) continue;
          const c0 = ax === 'z' ? o.x0 : o.z0, c1 = ax === 'z' ? o.x1 : o.z1; segs = segs.flatMap(([s0, s1]) => { const out = []; if (c0 > s0) out.push([s0, Math.min(s1, c0)]); if (c1 < s1) out.push([Math.max(s0, c1), s1]); return out.filter(q => q[1] - q[0] > 0.2); }); }
        for (const [s0, s1] of segs) { const len = s1 - s0, h = 3.6, m = new THREE.Mesh(new THREE.BoxGeometry(ax === 'z' ? len : 0.5, h, ax === 'z' ? 0.5 : len), stone); m.castShadow = true; S.gfx.ink(m, 0.8); (B.walls[r.id] = B.walls[r.id] || []).push(m);
          add(m, ax === 'z' ? (s0 + s1) / 2 : at, h / 2, ax === 'z' ? at : (s0 + s1) / 2);
          const cap = M(new THREE.BoxGeometry(ax === 'z' ? len + 0.1 : 0.62, 0.14, ax === 'z' ? 0.62 : len + 0.1), '#c8c0d8', { ink: false }); add(cap, ax === 'z' ? (s0 + s1) / 2 : at, h + 0.07, ax === 'z' ? at : (s0 + s1) / 2); B.walls[r.id].push(cap); (B.segs = B.segs || []).push({ r, ax, at, s0, s1, inward: (at === r.z0 || at === r.x0) ? 1 : -1 });
          if (F.library && len > 1.4) { const inward = (at === r.z0 || at === r.x0) ? 1 : -1, sl = len - 0.6, sh = new THREE.Mesh(new THREE.BoxGeometry(ax === 'z' ? sl : 0.36, 2.8, ax === 'z' ? 0.36 : sl), spineMat(sl));   /* shelves of drowned books */
            add(sh, ax === 'z' ? (s0 + s1) / 2 : at + inward * 0.43, 1.45, ax === 'z' ? at + inward * 0.43 : (s0 + s1) / 2); S.gfx.ink(sh, 0.5); } }
      }
    }
    // gaps: the sea far below, glinting; painted lines where a bridge can be; dry channels with sunk stepping stones
    for (const g of F.gaps) {
      const w = g.x1 - g.x0, d = g.z1 - g.z0, cx = (g.x0 + g.x1) / 2, cz = (g.z0 + g.z1) / 2;
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: F.water, fog: false })); sea.rotation.x = -Math.PI / 2; add(sea, cx, -2.4, cz);
      // a low stone balustrade along every edge she cannot cross, open only where a bridge can be painted (dry channels get a kerb)
      { const rail = (x0, z0, x1, z1, gap) => { const len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.3) return; const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
          const segs = gap ? [[0, gap[0]], [gap[1], len]] : [[0, len]];
          for (const [a0, a1] of segs) { const L = a1 - a0; if (L < 0.25) continue; const mx = x0 + ux * (a0 + L / 2), mz = z0 + uz * (a0 + L / 2);
            if (g.tide) { const kb = M(new THREE.BoxGeometry(Math.abs(ux) > 0.5 ? L : 0.3, 0.16, Math.abs(ux) > 0.5 ? 0.3 : L), '#8a8098', { inkW: 0.4 }); add(kb, mx, 0.08, mz); continue; }
            const top = M(new THREE.BoxGeometry(Math.abs(ux) > 0.5 ? L : 0.22, 0.12, Math.abs(ux) > 0.5 ? 0.22 : L), '#d8d0e0', { inkW: 0.5 }); add(top, mx, 0.62, mz);
            const base = M(new THREE.BoxGeometry(Math.abs(ux) > 0.5 ? L : 0.3, 0.14, Math.abs(ux) > 0.5 ? 0.3 : L), '#a8a0b8', { ink: false }); add(base, mx, 0.07, mz);
            for (let t = a0 + 0.3; t < a1 - 0.1; t += 0.55) { const po = M(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6), '#c8c0d8', { ink: false }); add(po, x0 + ux * t, 0.32, z0 + uz * t); } } };
        const br = g.bridge, open = (lo, hi) => br ? [br[0] - lo - 0.05, br[1] - lo + 0.05] : null;
        if (g.pit) { rail(g.x0, g.z0, g.x1, g.z0); rail(g.x0, g.z1, g.x1, g.z1); rail(g.x0, g.z0, g.x0, g.z1); rail(g.x1, g.z0, g.x1, g.z1); }
        else if (g.axis === 'x') { rail(g.x0, g.z0, g.x0, g.z1, open(g.z0)); rail(g.x1, g.z0, g.x1, g.z1, open(g.z0)); }
        else { rail(g.x0, g.z0, g.x1, g.z0, open(g.x0)); rail(g.x0, g.z1, g.x1, g.z1, open(g.x0)); } }
      for (const [ex, ez, ew, ed] of [[cx, g.z0, w, 0.25], [cx, g.z1, w, 0.25]]) { if (g.axis === 'x') continue; const lip = M(new THREE.BoxGeometry(ew, 0.3, ed), '#2a2a3a', { ink: false }); add(lip, ex, -0.15, ez); }
      const G = B.gaps[g.id] = {};
      if (g.bridge) { const bw = g.bridge[1] - g.bridge[0], m = new THREE.Mesh(new THREE.PlaneGeometry(g.axis === 'x' ? w : bw, g.axis === 'x' ? bw : d), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, fog: false }));
        m.rotation.x = -Math.PI / 2; add(m, g.axis === 'x' ? cx : (g.bridge[0] + g.bridge[1]) / 2, 0.02, g.axis === 'x' ? (g.bridge[0] + g.bridge[1]) / 2 : cz); G.lines = m;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(g.axis === 'x' ? w : bw, 0.12, g.axis === 'x' ? bw : d), S.gfx.glow('#ffe8a8', 0.85)); add(plank, m.position.x - OX, -0.04, m.position.z); plank.visible = false; G.plank = plank; }
      if (g.tide) { G.stones = []; for (let i = 0; i < 4; i++) { const s = M(new THREE.CylinderGeometry(0.9, 1.0, 0.4, 10), '#6a7a8a', { inkW: 0.6 }); add(s, g.x0 + (i + 0.5) * w / 4, -1.6, cz); G.stones.push(s); }
        const ch = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: '#8a7a6a', fog: false })); ch.rotation.x = -Math.PI / 2; add(ch, cx, -1.0, cz); G.dry = ch; }
      gapLook(n, g);
    }
    if (F.column) { const [x, z, r] = F.column; const col = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 24, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#6ab8e8', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, fog: false })); add(col, x, 8, z); B.column = col;
      const rim = M(new THREE.TorusGeometry(r + 0.2, 0.18, 6, 32), '#c8c0d8', { inkW: 0.6 }); rim.rotation.x = Math.PI / 2; add(rim, x, 0.12, z); }
    for (const d of F.doors) { const g = new THREE.Group(); add(g, d.x, 0, d.z); B.doors[d.id] = g; const shell = M(new THREE.BoxGeometry(d.axis === 'x' ? 0.4 : d.half * 2, 3.2, d.axis === 'x' ? d.half * 2 : 0.4), d.lock === 'seal' ? '#1a1a2a' : d.lock === 'tide' ? '#3a2a24' : MATE_DOOR[d.lock] ? MATE_DOOR[d.lock][0] : '#6a8aa8', { inkW: 0.8 }); shell.position.y = 1.6; g.add(shell);
      { const P = S.decor.painter(), w = d.half * 2, c0 = d.lock === 'seal' ? '#2a2a44' : d.lock === 'tide' ? '#54403a' : MATE_DOOR[d.lock] ? S.shade(MATE_DOOR[d.lock][0], 1.7) : '#86a8c4', gold = '#c8a050'; P.at(0, 0, 0, d.axis === 'x' ? Math.PI / 2 : 0);   // two leaves, panelled, banded with gold, in a stone frame
        for (const f of [-1, 1]) { const zf = f * 0.22; for (const q of [-1, 1]) { const cx = q * w / 4, pw = w / 2 - 0.3; P.box(c0, pw, 1.05, 0.06, cx, 0.75, zf); P.box(c0, pw, 1.35, 0.06, cx, 2.25, zf); for (const y of [0.16, 1.42, 3.02]) P.box(gold, w / 2 - 0.12, 0.09, 0.07, cx, y, zf); P.box(gold, 0.08, 3, 0.07, q * 0.1, 1.6, zf); P.box(gold, 0.08, 3, 0.07, q * (w / 2 - 0.1), 1.6, zf); for (let k = 0; k < 5; k++) P.ball(gold, 0.055, q * (0.4 + k * (w / 2 - 0.7) / 4), 1.42, zf * 1.2); } }
        P.box('#c8c0d8', w + 0.5, 0.36, 0.7, 0, 3.4, 0); for (const q of [-1, 1]) P.box('#c8c0d8', 0.3, 3.3, 0.66, q * (w / 2 + 0.05), 1.65, 0); const m = S.gfx.mesh(P.geo(), '#ffffff', { mat: S.gfx.mat('#ffffff', { vc: true }), inkW: 0.4 }); g.add(m); }
      if (d.lock === 'tide') { const wh = new THREE.Group(); wh.position.set(d.axis === 'x' ? 0.4 : 0, 1.6, 0); wh.rotation.y = d.axis === 'x' ? Math.PI / 2 : 0; g.add(wh); const rim = M(new THREE.TorusGeometry(1.3, 0.12, 6, 20), '#8a6a4a', { inkW: 0.5 }); wh.add(rim);
        for (let k = 0; k < 8; k++) { const pd = M(new THREE.BoxGeometry(0.16, 1.3, 0.5), '#6a4a32', { inkW: 0.4 }); pd.position.set(Math.sin(k / 8 * Math.PI * 2) * 0.65, Math.cos(k / 8 * Math.PI * 2) * 0.65, 0); pd.rotation.z = -k / 8 * Math.PI * 2; wh.add(pd); } g.userData.wheel = wh; }
      const seal = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 6, 18), S.gfx.glow(MATE_DOOR[d.lock] ? MATE_DOOR[d.lock][1] : '#ffe8f0')); seal.position.set(d.axis === 'x' ? -0.25 : 0, 1.7, d.axis === 'x' ? 0 : -0.25); seal.rotation.y = d.axis === 'x' ? Math.PI / 2 : 0; g.add(seal); g.visible = !flag('opened', d.id); }
    for (const c of F.chests) { const g = new THREE.Group(); add(g, c.x, 0, c.z); B.chests[c.id] = g; const box = M(new THREE.BoxGeometry(1.0, 0.6, 0.7), '#5a3a2a', { inkW: 0.7 }); box.position.y = 0.3; g.add(box);
      const lid = M(new THREE.BoxGeometry(1.04, 0.22, 0.74), '#7a4a2a', { inkW: 0.7 }); lid.position.set(0, 0.7, 0); g.add(lid); g.userData.lid = lid;
      const band = M(new THREE.BoxGeometry(1.06, 0.08, 0.08), '#e8c070', { ink: false }); band.position.set(0, 0.62, 0.36); g.add(band); g.visible = !c.hidden || flag('revealed', c.id); if (flag('opened', c.id)) lid.rotation.x = -1.6; }
    for (const [x, z] of F.springs) { const s = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), S.gfx.glow('#9fe8ff', 0.6)); s.rotation.x = -Math.PI / 2; add(s, x, 0.03, z); const gl = S.gfx.glowSprite('#9fe8ff', 2.4, 0.4); add(gl, x, 0.6, z); }
    for (const st of F.stairs) { for (let k = 0; k < 4; k++) { const s = M(new THREE.BoxGeometry(1.6, 0.2, 0.5), '#c8c0d8', { inkW: 0.5 }); add(s, st.x + (st.to > n ? 0 : 0), 0.1 + k * 0.2, st.z + (st.to > n ? -0.6 + k * 0.5 : 0.6 - k * 0.5)); } const gl = S.gfx.glowSprite(st.to > n ? '#ffe8a8' : '#9fb8ff', 2, 0.5); add(gl, st.x, 1.6, st.z); }
    if (F.throne) { const seat = M(new THREE.BoxGeometry(4, 1.2, 2.4), '#2a3a5a', { inkW: 1 }); add(seat, 0, 0.6, 32); const back = M(new THREE.BoxGeometry(4.4, 6, 0.8), '#2a3a5a', { inkW: 1 }); add(back, 0, 3, 33.4);
      for (const sx of [-2.6, 2.6]) { const sp = M(new THREE.ConeGeometry(0.5, 3, 6), '#c8a050', { inkW: 0.6 }); add(sp, sx, 7.4, 33.4); }
      const fall = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#9fe0ff', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, fog: false })); add(fall, 0, 8, 33.6);
      B.half = new THREE.Group(); const pg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.7), S.gfx.glow('#fff4dc', 0.95)); B.half.add(pg); const hg = S.gfx.glowSprite('#ffe8a8', 2.6, 0.6); B.half.add(hg); add(B.half, 0, 1.5, 31.4); B.half.visible = false; }
    { const deco = new THREE.Group(); scene.add(deco); dress(n, F, B, (o, x, y, z, r) => { o.position.set(OX + x, y, z); if (r) o.rotation.y = r; deco.add(o); return o; }); S.gfx.mergeStatic(deco); }   // the dressing never moves: drawn merged
    outside(n, F, B); furnish(n, F, B);
    // the Vault's light: cold, high up, the sea far below
    if (S.gfx.tier >= 2) { const l = new THREE.PointLight('#9fc8ff', 1.4, 60, 1.2); add(l, 0, 12, 30); }
  };
  // ---------------------------------------------------------------- a drowned palace, dressed: on every floor, in every room
  // pilasters at the corners and a dark skirting along each wall; sconces burning with a cold blue flame; kelp hanging
  // over the wall tops where the sea once stood; shells and coral at the wall feet; puddles and fallen stones on the
  // floor, kept clear of everything she has to use (chests, springs, stairs, doors, bridges)
  function dress(n, F, B, add) {
    let k = n * 1000; const R = () => S.rnd(++k), col = F.col, dark = S.shade(col, 0.55), trim = '#c8c0d8';
    const keep = [].concat(F.chests.map(c => [c.x, c.z]), F.springs, F.stairs.map(t => [t.x, t.z]), F.doors.map(d => [d.x, d.z]), F.gaps.filter(g => g.spot).map(g => g.spot), F.column ? [[F.column[0], F.column[1]]] : [], F.start ? [[F.start[0], F.start[1]]] : [], S.faded.PLACES.vault.spots.filter(q => q.floor === n).map(q => [q.x, q.z]));
    const clear = (x, z, r) => !keep.some(([a, b]) => Math.hypot(a - x, b - z) < r) && !F.gaps.some(g => x > g.x0 - 0.8 && x < g.x1 + 0.8 && z > g.z0 - 0.8 && z < g.z1 + 0.8) && !(F.throne && Math.abs(x) < 4 && z > 28 && z < 36);
    const kelpM = new THREE.MeshToonMaterial({ color: '#3a8a6a', gradientMap: S.gfx.gmap, side: THREE.DoubleSide }), kelpD = new THREE.MeshToonMaterial({ color: '#2a6a5a', gradientMap: S.gfx.gmap, side: THREE.DoubleSide });
    const blue = '#7ad0ff';
    for (const g of B.segs || []) {
      const len = g.s1 - g.s0, along = t => g.ax === 'z' ? [g.s0 + t, g.at + g.inward * 0.3] : [g.at + g.inward * 0.3, g.s0 + t];
      // skirting
      { const m = M(new THREE.BoxGeometry(g.ax === 'z' ? len : 0.16, 0.32, g.ax === 'z' ? 0.16 : len), dark, { ink: false }); const [x, z] = g.ax === 'z' ? [(g.s0 + g.s1) / 2, g.at + g.inward * 0.3] : [g.at + g.inward * 0.3, (g.s0 + g.s1) / 2]; add(m, x, 0.16, z); }
      // sconces, every five metres or so, above any shelves
      if (len > 3) { const cnt = Math.max(1, Math.floor(len / 5)); for (let i = 0; i < cnt; i++) { const t = (i + 0.5) * len / cnt, [x, z] = along(t);
          const br = M(new THREE.BoxGeometry(0.14, 0.5, 0.14), '#3a3448', { inkW: 0.4 }); add(br, x, 3.0, z);
          const cup = M(new THREE.CylinderGeometry(0.2, 0.1, 0.18, 8), '#c8a050', { inkW: 0.4 }); add(cup, x, 3.3, z);
          const fl = S.gfx.flame(0.2, blue, '#e8f8ff'); add(fl, x, 3.38, z); if (S.gfx.glowSprite) add(S.gfx.glowSprite(blue, 1.6, 0.45), x, 3.55, z); } }
      // tall arched windows onto the sea-light between the sconces (not where the library's shelves stand)
      if (!F.library && len > 4.5) { const cnt = Math.max(1, Math.floor(len / 5)), ts = cnt > 1 ? Array.from({ length: cnt - 1 }, (_, i) => (i + 1) * len / cnt) : len > 7 ? [len * 0.2, len * 0.8] : []; for (const t of ts) {
          const [x, z] = g.ax === 'z' ? [g.s0 + t, g.at + g.inward * 0.26] : [g.at + g.inward * 0.26, g.s0 + t], sh = new THREE.Shape(); sh.moveTo(-0.45, 0); sh.lineTo(0.45, 0); sh.lineTo(0.45, 1.3); sh.absarc(0, 1.3, 0.45, 0, Math.PI, false); sh.lineTo(-0.45, 0);
          const win = new THREE.Mesh(new THREE.ShapeGeometry(sh, 10), new THREE.MeshBasicMaterial({ color: '#4a7ab8', fog: false })), ry = g.ax === 'z' ? (g.inward > 0 ? 0 : Math.PI) : (g.inward > 0 ? Math.PI / 2 : -Math.PI / 2); add(win, x, 0.9, z, ry);
          const sill = M(new THREE.BoxGeometry(g.ax === 'z' ? 1.15 : 0.22, 0.1, g.ax === 'z' ? 0.22 : 1.15), trim, { ink: false }); add(sill, x, 0.86, z);
          const key = M(new THREE.BoxGeometry(g.ax === 'z' ? 0.22 : 0.12, 0.3, g.ax === 'z' ? 0.12 : 0.22), trim, { ink: false }); add(key, x, 2.72, z); } }
      // kelp over the top of the wall, hanging down into the room
      const kn = Math.floor(len / 1.3); for (let i = 0; i < kn; i++) { if (R() < 0.45) continue; const t = (i + R()) * len / kn, h = 0.6 + R() * 1.6, [x, z] = g.ax === 'z' ? [g.s0 + t, g.at + g.inward * 0.27] : [g.at + g.inward * 0.27, g.s0 + t];
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16 + R() * 0.12, h), R() < 0.5 ? kelpM : kelpD); m.position.set(0, 0, 0); add(m, x, 3.65 - h / 2, z, g.ax === 'z' ? 0 : Math.PI / 2); m.rotation.z = (R() - 0.5) * 0.12; }
      // shells and coral at the foot of the wall
      const cn = Math.floor(len / 2.2); for (let i = 0; i < cn; i++) { if (R() < 0.5) continue; const t = (i + R()) * len / cn, [x, z] = g.ax === 'z' ? [g.s0 + t, g.at + g.inward * 0.55] : [g.at + g.inward * 0.55, g.s0 + t]; if (!clear(x, z, 1.4)) continue;
        if (R() < 0.5) { const c = new THREE.Group(); for (let j = 0; j < 3; j++) { const b = M(new THREE.ConeGeometry(0.05 + R() * 0.04, 0.3 + R() * 0.35, 5), ['#ff8a7a', '#ffb08a', '#e86a9a'][j % 3], { ink: false }); b.position.set((R() - 0.5) * 0.25, 0.16, (R() - 0.5) * 0.25); b.rotation.set((R() - 0.5) * 0.8, 0, (R() - 0.5) * 0.8); c.add(b); } add(c, x, 0, z); }
        else { const sh = M(new THREE.ConeGeometry(0.12, 0.1, 9), '#f4e0d0', { inkW: 0.3 }); sh.rotation.x = -0.3; add(sh, x, 0.05, z, R() * 6); } }
    }
    // what the palace was before the sea: half-columns down the long walls, ribs of its fallen roof still standing over
    // the halls, a star let into each big floor, lamps of pearl hung on chains
    const gold = '#c8a050', pearl = S.gfx.glow('#d8f0ff');
    for (const g of B.segs || []) { const len = g.s1 - g.s0; if (len < 6 || F.library) continue; const cnt = Math.floor(len / 5);
      for (let i = 0; i <= cnt; i++) { const t = S.clamp(i * len / cnt, 0.9, len - 0.9), x = g.ax === 'z' ? g.s0 + t : g.at + g.inward * 0.36, z = g.ax === 'z' ? g.at + g.inward * 0.36 : g.s0 + t; if (!clear(x, z, 1.5)) continue; const broken = R() < 0.22, h = broken ? 1.1 + R() * 1.2 : 3.3;
        const c = M(new THREE.CylinderGeometry(0.24, 0.29, h, 9), S.shade(col, 1.45), { inkW: 0.5 }); add(c, x, h / 2, z); const ft = M(new THREE.CylinderGeometry(0.38, 0.42, 0.24, 9), trim, { ink: false }); add(ft, x, 0.12, z); const rg = M(new THREE.TorusGeometry(0.29, 0.04, 5, 12), gold, { ink: false }); rg.rotation.x = Math.PI / 2; add(rg, x, 0.42, z);
        if (!broken) { const cp = M(new THREE.CylinderGeometry(0.46, 0.27, 0.32, 9), trim, { inkW: 0.4 }); add(cp, x, 3.4, z); } } }
    for (const r of F.rooms) { const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2; if (w * d < 40) continue;
      const along = d >= w, L = along ? d : w, half = (along ? w : d) / 2 + 0.2, ribs = Math.max(1, Math.floor(L / 6)), rise = Math.min(3.2, half * 0.55);
      for (let i = 0; i < ribs; i++) { const t = (along ? r.z0 : r.x0) + (i + 0.5) * L / ribs, a1 = R() < 0.35 ? 0.6 + R() * 0.7 : Math.PI, rb = M(new THREE.TorusGeometry(half, 0.17, 5, 22, a1), S.shade(col, 1.3), { inkW: 0.6 }); rb.scale.y = rise / half; add(rb, along ? cx : t, 3.65, along ? t : cz, along ? 0 : Math.PI / 2);
        if (a1 === Math.PI && i % 2 === 0) { const ly = 3.65 + rise - 1.3, x = along ? cx : t, z = along ? t : cz, ch = M(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), gold, { ink: false }); add(ch, x, ly + 0.65, z); const lm = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), pearl); add(lm, x, ly, z); const rm = M(new THREE.TorusGeometry(0.22, 0.03, 5, 14), gold, { ink: false }); rm.rotation.x = Math.PI / 2; add(rm, x, ly, z); if (S.gfx.glowSprite) add(S.gfx.glowSprite('#bfe4ff', 2.0, 0.4), x, ly, z); } }
      if (clear(cx, cz, 2.6) || F.column) { const R1 = F.column && Math.abs(cx - F.column[0]) < 1 && Math.abs(cz - F.column[1]) < 1 ? F.column[2] + 2.2 : Math.min(w, d) * 0.3, flat = (geo, c, y, a) => { const m = M(geo, c, { ink: false }); m.rotation.set(-Math.PI / 2, 0, a || 0); add(m, cx, y, cz); };
        flat(new THREE.RingGeometry(R1, R1 + 0.16, 40), gold, 0.018); flat(new THREE.RingGeometry(R1 - 0.42, R1 - 0.34, 40), gold, 0.018); flat(new THREE.RingGeometry(R1 - 0.34, R1, 40), S.shade(col, 0.7), 0.016);
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, m = M(new THREE.CircleGeometry(i % 2 ? 0.16 : 0.24, i % 2 ? 12 : 4), i % 2 ? '#5ac8c0' : gold, { ink: false }); m.rotation.set(-Math.PI / 2, 0, -a); add(m, cx + Math.sin(a) * (R1 + 0.5), 0.02, cz + Math.cos(a) * (R1 + 0.5)); } }
    }
    // shoals of pale fish that never noticed the sea had gone, swimming round in the air over the big rooms
    B.fish = F.rooms.filter(r => (r.x1 - r.x0) * (r.z1 - r.z0) > 90).slice(0, 3).map((r, i) => { const geo = new THREE.ConeGeometry(0.09, 0.42, 4); geo.rotateX(Math.PI / 2); geo.scale(0.45, 1, 1); const im = new THREE.InstancedMesh(geo, S.gfx.glow(['#8ad8ff', '#ffd8a0', '#c8b0ff'][(n + i) % 3], 0.9), 14); im.frustumCulled = false; im.position.set(fx(n), 0, 0); B.scene.add(im);
      return { im, x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, r: Math.min(r.x1 - r.x0, r.z1 - r.z0) * 0.32, sp: 0.35 + i * 0.07, ph: i * 2 }; });
    for (const r of F.rooms) {
      const w = r.x1 - r.x0, d = r.z1 - r.z0;
      // pilasters in the corners
      for (const [x, z] of [[r.x0 + 0.45, r.z0 + 0.45], [r.x1 - 0.45, r.z0 + 0.45], [r.x0 + 0.45, r.z1 - 0.45], [r.x1 - 0.45, r.z1 - 0.45]]) { if (!clear(x, z, 1.2)) continue;
        const p = M(new THREE.BoxGeometry(0.5, 3.5, 0.5), S.shade(col, 1.1), { inkW: 0.5 }); add(p, x, 1.75, z); const cap = M(new THREE.BoxGeometry(0.7, 0.22, 0.7), trim, { ink: false }); add(cap, x, 3.5, z); const ft = M(new THREE.BoxGeometry(0.66, 0.24, 0.66), trim, { ink: false }); add(ft, x, 0.12, z); }
      // puddles, and the odd fallen stone
      const pn = Math.max(1, Math.round(w * d / 45)); for (let i = 0; i < pn; i++) { const x = r.x0 + 1 + R() * (w - 2), z = r.z0 + 1 + R() * (d - 2); if (!clear(x, z, 1.6)) continue;
        const pd = new THREE.Mesh(new THREE.CircleGeometry(0.5 + R() * 0.8, 18), new THREE.MeshBasicMaterial({ color: '#8ab8e0', transparent: true, opacity: 0.32, depthWrite: false })); pd.rotation.x = -Math.PI / 2; pd.scale.y = 0.6 + R() * 0.4; add(pd, x, 0.025, z); }
      if (w * d > 50 && R() < 0.8) { const x = R() < 0.5 ? r.x0 + 1.1 : r.x1 - 1.1, z = r.z0 + 1.5 + R() * (d - 3); if (clear(x, z, 1.8)) { for (let j = 0; j < 3; j++) { const b = M(new THREE.BoxGeometry(0.4 + R() * 0.4, 0.3 + R() * 0.3, 0.35 + R() * 0.3), S.shade(col, 0.9 + R() * 0.3), { inkW: 0.5 }); add(b, x + (R() - 0.5) * 0.9, 0.18 + (j === 2 ? 0.3 : 0), z + (R() - 0.5) * 0.9, R() * 3); b.rotation.z = (R() - 0.5) * 0.4; } } }
    }
  }
  // ---------------------------------------------------------------- what it hangs in
  // cloud below every floor and lying against its walls, and the rest of the palace drifting round it: towers with their
  // roofs on and their windows still blue, broken arcades, gardens on their own bits of rock, water going off the edges
  function outside(n, F, B) {
    const D = S.decor, OX = fx(n), R = k => S.rnd(k + n * 977 + 60), kids = []; let z0 = 1e9, z1 = -1e9, x0 = 1e9, x1 = -1e9; for (const r of F.rooms) { z0 = Math.min(z0, r.z0); z1 = Math.max(z1, r.z1); x0 = Math.min(x0, r.x0); x1 = Math.max(x1, r.x1); }
    const cz = (z0 + z1) / 2, cx = (x0 + x1) / 2, inside = (x, z, m) => F.rooms.some(r => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m), puffs = [], hz = Math.max(z1 - z0, x1 - x0) / 2;
    for (let k = 0; k < 230; k++) { const a = R(k) * 6.283, far = k % 3, d = hz * (far ? 0.4 + R(k + 300) * 1.1 : 1.2 + R(k + 300) * 2.4), x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, big = 2.6 + R(k + 600) * 4.2, top = -2.9 - R(k + 900) * 2.6; if (d > 118) continue; puffs.push({ x: OX + x, y: top - big * 0.42, z, s: big, sy: 0.42, sx: 1.2 + R(k + 40), ry: R(k + 50) * 6, c: ['#b8b4ec', '#a49ede', '#cfc4f0', '#8f8cd0'][k % 4] }); }
    kids.push(D.inst(new THREE.IcosahedronGeometry(1, 2), '#ffffff', puffs, { ink: false, cast: false, mat: S.gfx.mat('#ffffff', { emissive: '#4a4690', ei: 0.35 }) })); kids[0].receiveShadow = false;
    const P = D.painter(), G = D.painter(), wall = S.shade(F.col, 1.5), dk = S.shade(F.col, 0.9), lt = '#c8c0d8', roof = '#3e5a8e', gold = '#c8a050';
    for (let k = 0; k < 11; k++) { const a = (k + 0.3 + R(k + 11) * 0.4) / 11 * 6.283, d = hz + 20 + R(k + 21) * 26, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, y = -4 + R(k + 31) * 7, ry = a + Math.PI; if (inside(x, z, 11)) continue; P.at(OX + x, y, z, ry); G.at(OX + x, y, z, ry);
      P.add(new THREE.ConeGeometry(6.4, 9, 9), dk, 0, -5.2, 0, { rx: Math.PI }); P.cyl('#5f7a6e', 6.5, 6.3, 0.7, 9, 0, -0.4, 0);   // each on its own piece of rock
      if (k % 3 === 0) { P.cyl(wall, 2.4, 2.9, 11, 9, 0, 5.4, 0); for (const h of [3.6, 7.4]) P.cyl(lt, 2.86, 2.9, 0.3, 9, 0, h, 0); P.cyl(lt, 3.3, 2.5, 0.8, 9, 0, 11.1, 0); P.add(new THREE.ConeGeometry(3.2, 5.6, 9), roof, 0, 14.3, 0); P.cyl(gold, 0.06, 0.06, 1.6, 5, 0, 17.8, 0); for (const u of [-0.5, 0.1, 0.6]) { const h = 5 + u * 5; P.box(lt, 1, 1.9, 0.3, Math.sin(u) * 2.6, h, Math.cos(u) * 2.6, { ry: u }); G.box('#7ac8ff', 0.6, 1.5, 0.12, Math.sin(u) * 2.76, h, Math.cos(u) * 2.76, { ry: u }); } }
      else if (k % 3 === 1) { for (let i = -2; i <= 2; i++) { const h = i === 2 ? 2.4 : 4.6; P.cyl(wall, 0.32, 0.38, h, 8, i * 2, h / 2, 0); P.box(lt, 0.9, 0.24, 0.9, i * 2, h, 0); if (i < 1) P.arch(lt, 1, 0.2, 0.7, i * 2 + 1, 4.7, 0); } P.box(wall, 6.4, 0.5, 0.9, -1.2, 6.1, 0); P.box(dk, 1.6, 0.7, 1, 3.6, 0.3, 1.6, { ry: 0.6, rz: 0.2 }); }
      else { P.cyl('#5a4a4a', 0.3, 0.5, 2.6, 7, 0.4, 1.2, 0); for (const [u, h, v, r] of [[0, 4, 0, 2], [1.4, 3.3, 0.4, 1.3], [-1.3, 3.5, -0.5, 1.4], [0.2, 5.2, 0, 1.2]]) P.ball('#4f9a86', r, u, h, v); P.cyl(lt, 1.5, 1.2, 0.5, 12, -3.2, 0.3, 1.6); G.cyl('#8fe0ff', 1.3, 1.3, 0.05, 12, -3.2, 0.58, 1.6); }
      if (k % 2) G.box('#8fd8ff', 0.9, 13, 0.1, 4.6, -6.6, 4.6, { ry: 0.78 }); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) P.add(new THREE.TorusGeometry(0.42, 0.11, 4, 8), '#6a6480', q * 5, 0.6 + i * 1.15, 0, { ry: i % 2 ? Math.PI / 2 : 0, sy: 1.5 }); }   /* and still on its chains */
    kids.push(P.done({ cast: false, recv: false, inkW: 0.9 }), G.done({ ink: false, cast: false, recv: false, mat: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8 }) })); B.out = kids;
  }
  // what is left in the rooms: against the walls, clear of everything she has to reach. On the second floor, the gardens:
  // turf come up through the flags, beds run wild, small trees still in fruit
  function furnish(n, F, B) {
    const D = S.decor, OX = fx(n), garden = n === 1; let k = n * 3000 + 17; const R = () => S.rnd(++k), P = D.painter(), G = D.painter(), lt = '#c8c0d8', col = F.col, st = S.shade(col, 1.5), gold = '#c8a050', wd = '#6a4e48', dk = '#48363c', leaf = [], bloom = [];
    const keep = [].concat(F.chests.map(c => [c.x, c.z, 1.9]), F.springs.map(q => [q[0], q[1], 1.9]), F.stairs.map(t => [t.x, t.z, 2.6]), F.doors.map(d => [d.x, d.z, d.half + 0.8]), F.gaps.filter(g => g.spot).map(g => [g.spot[0], g.spot[1], 2.4]), F.column ? [[F.column[0], F.column[1], F.column[2] + 2]] : [], F.start ? [[F.start[0], F.start[1], 1.6]] : [], S.faded.PLACES.vault.spots.filter(q => q.floor === n).map(q => [q.x, q.z, 2.2]));
    const clear = (x, z, r) => !keep.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r) && !F.gaps.some(g => x > g.x0 - 1.6 && x < g.x1 + 1.6 && z > g.z0 - 1.6 && z < g.z1 + 1.6) && !(F.throne && Math.abs(x) < 5 && z > 26);
    const solid = (x, z, r, h) => S.world.circle(OX + x, z, r, h);
    const THINGS = garden ? ['bed', 'tree', 'bed', 'bench', 'urn', 'tree'] : F.library ? ['desk', 'urn', 'heap', 'desk', 'statue'] : F.throne ? ['statue', 'brazier', 'statue', 'urn'] : ['urn', 'statue', 'bench', 'table', 'heap', 'brazier'];
    let turn = 0;
    for (const g of B.segs || []) { const len = g.s1 - g.s0; if (len < 3.4) continue; const cnt = Math.max(1, Math.floor(len / (garden ? 3 : 4.2)));
      for (let i = 0; i < cnt; i++) { const t = (i + 0.5) * len / cnt + (R() - 0.5) * 0.5, off = F.library ? 1.15 : 0.95, x = g.ax === 'z' ? g.s0 + t : g.at + g.inward * off, z = g.ax === 'z' ? g.at + g.inward * off : g.s0 + t, kind = THINGS[turn++ % THINGS.length]; if (!clear(x, z, 0.4)) continue;
        const ry = g.ax === 'z' ? (g.inward > 0 ? 0 : Math.PI) : (g.inward > 0 ? Math.PI / 2 : -Math.PI / 2); P.at(OX + x, 0, z, ry); G.at(OX + x, 0, z, ry);
        if (kind === 'urn') { for (const [u, s, f] of [[-0.4, 1, 0], [0.42, 0.72, 0], [0.1, 0.6, 1]]) { const c = ['#4a8a9a', '#9a6a7a', '#c8a878'][Math.floor(R() * 3)], pr = [[0, 0], [0.2, 0], [0.16, 0.08], [0.34, 0.42], [0.3, 0.68], [0.15, 0.84], [0.22, 0.95], [0.16, 0.95]].map(q => new THREE.Vector2(q[0] * s, q[1] * s)); P.add(new THREE.LatheGeometry(pr, 10), c, u, f ? 0.2 : 0, f ? 0.55 : 0, f ? { rx: 1.5, rz: 0.4 } : null); if (!f) P.add(new THREE.TorusGeometry(0.33 * s, 0.025, 4, 12), gold, u, 0.5 * s, 0, { rx: Math.PI / 2 }); } solid(x, z, 0.55, 1); }
        else if (kind === 'statue') {   // one of the palace's people in stone, a robe, a bowed head, a bowl held out; some are only half there
          const half = R() < 0.35; P.box(lt, 1, 0.5, 1, 0, 0.25, 0); P.box(st, 0.84, 0.16, 0.84, 0, 0.56, 0); P.cyl(st, 0.24, 0.42, half ? 0.9 : 1.5, 9, 0, half ? 1.05 : 1.36, 0); if (!half) { P.add(new THREE.SphereGeometry(0.3, 9, 7), st, 0, 2.1, 0, { sy: 0.8, sz: 0.75 }); P.add(new THREE.SphereGeometry(0.17, 9, 7), st, 0, 2.48, 0.05); P.add(new THREE.ConeGeometry(0.2, 0.34, 7), st, 0, 2.68, 0.02); for (const q of [-1, 1]) P.box(st, 0.12, 0.12, 0.56, q * 0.2, 1.96, 0.28, { ry: -q * 0.25 }); P.cyl(gold, 0.2, 0.1, 0.12, 9, 0, 2.02, 0.56); G.cyl('#8fe0ff', 0.17, 0.17, 0.02, 9, 0, 2.08, 0.56); } else P.box(st, 0.4, 0.34, 0.5, 0.7, 0.16, 0.5, { ry: 0.7, rz: 0.3 }); solid(x, z, 0.6, 2.6); }
        else if (kind === 'bench') { P.box(lt, 1.7, 0.12, 0.5, 0, 0.46, 0); for (const q of [-0.62, 0.62]) P.box(st, 0.22, 0.42, 0.42, q, 0.21, 0); P.box('#3e6a86', 0.6, 0.1, 0.42, 0.35, 0.56, 0, { rz: 0.04 }); solid(x, z, 0.6, 0.5); }
        else if (kind === 'table') { P.box(wd, 1.5, 0.09, 0.8, 0, 0.78, 0, { rz: 0.05 }); for (const q of [-0.6, 0.6]) P.box(dk, 0.1, 0.76, 0.6, q, 0.38, 0); P.cyl(gold, 0.09, 0.05, 0.2, 8, -0.3, 0.93, 0.1); P.cyl(gold, 0.2, 0.14, 0.05, 10, 0.25, 0.86, 0); for (let j = 0; j < 4; j++) P.ball('#efe4f4', 0.05, 0.25 + Math.sin(j * 1.6) * 0.09, 0.92, Math.cos(j * 1.6) * 0.09); P.box(wd, 0.44, 0.06, 0.42, 0.9, 0.12, 0.75, { ry: 0.8, rx: 1.4 }); solid(x, z, 0.75, 0.9); }
        else if (kind === 'brazier') { P.cyl(gold, 0.42, 0.2, 0.3, 9, 0, 1.05, 0); P.cyl('#3a3448', 0.06, 0.06, 0.9, 6, 0, 0.5, 0); for (let j = 0; j < 3; j++) P.box('#3a3448', 0.07, 0.6, 0.07, Math.sin(j * 2.09) * 0.22, 0.26, Math.cos(j * 2.09) * 0.22, { rz: -Math.sin(j * 2.09) * 0.5, rx: Math.cos(j * 2.09) * 0.5 }); const f = S.gfx.flame(0.42, '#7ad0ff', '#e8f8ff'); f.position.set(OX + x, 1.16, z); B.scene.add(f); if (S.gfx.glowSprite) { const q = S.gfx.glowSprite('#7ad0ff', 2.8, 0.5); q.position.set(OX + x, 1.5, z); B.scene.add(q); } solid(x, z, 0.4, 1.2); }
        else if (kind === 'desk') { P.box(wd, 1.7, 0.09, 0.8, 0, 0.8, 0); for (const q of [-0.7, 0.7]) P.box(dk, 0.12, 0.78, 0.66, q, 0.39, 0); for (let j = 0; j < 5; j++) P.box(['#7a3a4a', '#3a5a7a', '#6a5a3a', '#4a6a5a', '#5a3a6a'][j], 0.34, 0.07, 0.25, -0.45 + R() * 0.05, 0.88 + j * 0.07, 0, { ry: R() }); for (const q of [-1, 1]) P.box('#dfe4e8', 0.23, 0.03, 0.32, 0.35 + q * 0.12, 0.86, 0.05, { rz: q * 0.1 }); G.ball('#a8e4ff', 0.09, 0.72, 0.98, -0.2); P.cyl(gold, 0.1, 0.12, 0.06, 8, 0.72, 0.87, -0.2); solid(x, z, 0.8, 0.95); }
        else if (kind === 'heap') { for (let j = 0; j < 11; j++) { const a = R() * 6.3, r = R() * 0.7; if (F.library) P.box(['#7a3a4a', '#3a5a7a', '#6a5a3a', '#4a6a5a'][j % 4], 0.34, 0.08, 0.26, Math.sin(a) * r, 0.05 + (0.7 - r) * 0.3, Math.cos(a) * r * 0.7, { ry: a, rz: R() * 0.5 }); else P.box(j % 3 ? st : lt, 0.25 + R() * 0.4, 0.2 + R() * 0.25, 0.25 + R() * 0.3, Math.sin(a) * r, 0.1 + (0.7 - r) * 0.4, Math.cos(a) * r * 0.7, { ry: a, rz: R() * 0.6 }); } solid(x, z, 0.6, 0.5); }
        else if (kind === 'bed') { P.box(lt, 2.1, 0.36, 0.14, 0, 0.18, 0.55); for (const q of [-1, 1]) P.box(lt, 0.14, 0.36, 1.1, q * 1.05, 0.18, 0); P.box('#4a3a40', 2, 0.3, 1, 0, 0.14, 0); for (let j = 0; j < 40; j++) { const u = (R() - 0.5) * 1.8, v = (R() - 0.5) * 0.9, h = 0.2 + R() * 0.45, cs = Math.cos(ry), sn = Math.sin(ry), X = OX + x + u * cs + v * sn, Z = z - u * sn + v * cs; leaf.push({ x: X, y: 0.28 + h / 2, z: Z, ry: j * 2, rx: (R() - 0.5) * 0.6, sy: h * 3.2, c: ['#4a9a78', '#5cae82', '#3a8272'][j % 3] }); if (j % 2) bloom.push({ x: X, y: 0.32 + h, z: Z, ry: j, rx: -0.4, s: 1.1 + R() * 0.8, c: ['#ffb8d8', '#fff0c0', '#b8a8ff', '#ff9ab0'][Math.floor(R() * 4)] }); } solid(x, z, 0.8, 0.5); }
        else if (kind === 'tree') { P.cyl(lt, 0.62, 0.5, 0.42, 9, 0, 0.21, 0); P.cyl('#4a3a40', 0.54, 0.54, 0.04, 9, 0, 0.42, 0); P.cyl('#6a5450', 0.09, 0.15, 1.7, 7, 0, 1.2, 0, { rz: 0.06 }); for (const [u, h, v, r] of [[0, 2.5, 0, 0.72], [0.5, 2.1, 0.2, 0.46], [-0.48, 2.2, -0.1, 0.5], [0.05, 3, -0.1, 0.44]]) P.ball(['#4f9a7c', '#5fae88'][Math.round(R())], r, u, h, v); for (let j = 0; j < 8; j++) { const a = j * 0.8, h = 1.9 + R() * 1; P.ball('#ffc070', 0.09, Math.sin(a) * 0.66, h, Math.cos(a) * 0.6); } solid(x, z, 0.62, 2.4); } } }
    // turf come up between the flags (the gardens), a tide-line of sand and shells everywhere else; and a mosaic of the sea let into the plain of each floor
    for (const r of F.rooms) { const w = r.x1 - r.x0, d = r.z1 - r.z0, m = Math.round(w * d * (garden ? 5.5 : 0)); for (let i = 0; i < m; i++) { const x = r.x0 + 0.3 + R() * (w - 0.6), z = r.z0 + 0.3 + R() * (d - 0.6), e = Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z), v = S.noise2(x * 0.35 + 9, z * 0.35); if (v + Math.max(0, 1.4 - e) * 0.3 < 0.56 || F.gaps.some(g => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1)) continue; if (F.springs.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.15)) continue; const h = 0.12 + R() * 0.24; leaf.push({ x: OX + x, y: h * 0.45, z, ry: i, rx: (R() - 0.5) * 0.6, sy: h * 3.2, c: ['#4a9a78', '#5cae82', '#7abf8a'][i % 3] }); if (i % 17 === 0) bloom.push({ x: OX + x, y: h + 0.04, z, ry: i, s: 0.7 + R() * 0.5, c: ['#fff0c0', '#ffb8d8', '#c8b8ff'][i % 3] }); }
      const tl = Math.round((w + d) * 0.9); for (let i = 0; i < tl; i++) { const u = R(), q = i % 4, x = q < 2 ? r.x0 + 0.5 + u * (w - 1) : q === 2 ? r.x0 + 0.75 : r.x1 - 0.75, z = q === 0 ? r.z0 + 0.75 : q === 1 ? r.z1 - 0.75 : r.z0 + 0.5 + u * (d - 1); if (F.gaps.some(g => x > g.x0 - 0.3 && x < g.x1 + 0.3 && z > g.z0 - 0.3 && z < g.z1 + 0.3)) continue; P.at(OX + x, 0, z, R() * 6); P.add(new THREE.CircleGeometry(0.4 + R() * 0.5, 9), garden ? '#5a8a6a' : S.shade(col, 1.65), 0, 0.013 + i * 0.00006, 0, { rx: -Math.PI / 2, sy: 0.55 }); }
      if (w * d > 60) for (let i = 0; i < w * d / 9; i++) { const x = r.x0 + 1 + R() * (w - 2), z = r.z0 + 1 + R() * (d - 2); if (F.gaps.some(g => x > g.x0 - 0.7 && x < g.x1 + 0.7 && z > g.z0 - 0.7 && z < g.z1 + 0.7)) continue; P.at(OX + x, 0, z, Math.round(R() * 4) * Math.PI / 2); P.add(new THREE.PlaneGeometry(1.1 + R() * 0.8, 0.7 + R() * 0.5), S.shade(col, 1.1 + R() * 0.3), 0, 0.012, 0, { rx: -Math.PI / 2 }); } }
    signature(n, F, OX, P, G, clear, solid, R);
    B.kit = [P.done({ inkW: 0.5, mat: S.gfx.texMat('#ffffff', 'plaster', 1, 1, { vc: true }) }), G.box('#7ac8ff', 0.01, 0.01, 0.01, 0, -3, 0).done({ ink: false, cast: false, mat: new THREE.MeshBasicMaterial({ vertexColors: true }) })];
    if (leaf.length) { const l = new THREE.ConeGeometry(0.05, 0.3, 4); l.scale(1, 1, 0.4); B.kit.push(D.inst(l, '#ffffff', leaf, { ink: false, cast: false, mat: S.gfx.mat('#ffffff', { flat: true }) })); }
    if (bloom.length) { const f = D.painter(); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; f.add(new THREE.SphereGeometry(0.05, 5, 4), '#ffffff', Math.sin(a) * 0.06, 0, Math.cos(a) * 0.06, { sy: 0.45 }); } f.ball('#ffe8a0', 0.035, 0, 0.02, 0); B.kit.push(D.inst(f.geo(), '#ffffff', bloom, { ink: false, cast: false, mat: S.gfx.mat('#ffffff', { vc: true, emissive: '#5a4a80', ei: 0.4 }) })); }
  }
  // the one thing each side room is for: a cistern has its water, the map room its map; and the five rooms the Five open are
  // each a little like whoever opened them. Flat on the floor where there is fighting; solid only where nobody has to pass
  function signature(n, F, OX, P, G, clear, solid, R) {
    const lt = '#c8c0d8', st = S.shade(F.col, 1.5), gold = '#d8b060', wd = '#6a4e48', dk = '#3a3448', at = (x, z, ry) => { P.at(OX + x, 0, z, ry || 0); G.at(OX + x, 0, z, ry || 0); }, disc = (Q, c, r, y, k) => Q.add(new THREE.CircleGeometry(r, k || 28), c, 0, y, 0, { rx: -Math.PI / 2 }), books = ['#7a3a4a', '#3a5a7a', '#6a5a3a', '#4a6a5a', '#5a3a6a'];
    const book = (x, y, z, r, c) => { P.box(c, 0.36, 0.08, 0.27, x, y, z, { ry: r }); P.box('#e8e0cc', 0.33, 0.05, 0.25, x + 0.012, y, z, { ry: r }); }, coins = (x, z, m) => { for (let i = 0; i < m; i++) { const q = R() * 6.3, r = Math.sqrt(R()) * 0.6; P.cyl(i % 5 ? gold : '#f0d890', 0.07, 0.07, 0.02, 8, x + Math.sin(q) * r, 0.02 + (0.6 - r) * 0.32, z + Math.cos(q) * r, { rx: R() - 0.5, rz: R() - 0.5 }); } };
    const stars = (list, y, c, join) => { for (const [u, v, r] of list) G.add(new THREE.CircleGeometry(r || 0.1, 4), c, u, y, v, { rx: -Math.PI / 2 }); for (const [i, j] of join) { const [x0, z0] = list[i], [x1, z1] = list[j], L = Math.hypot(x1 - x0, z1 - z0); G.box(c, L, 0.008, 0.028, (x0 + x1) / 2, y, (z0 + z1) / 2, { ry: -Math.atan2(z1 - z0, x1 - x0) }); } };
    const ROOM = {
      cistern(x, z) { at(x, z); disc(G, '#1f5f8e', 2.14, 0.026); for (const [r, c] of [[1.75, '#2f7fb0'], [1.25, '#46a0cc'], [0.7, '#7accea']]) disc(G, c, r, 0.027 + (2.2 - r) * 0.004); for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 0.9 + (i % 3) * 0.4; P.add(new THREE.CircleGeometry(0.24 + (i % 2) * 0.09, 10, 0.4, 5.6), i % 2 ? '#4f9a7c' : '#5fae88', Math.sin(a) * r, 0.05, Math.cos(a) * r, { rx: -Math.PI / 2, ry: 0 }); if (i % 3 === 0) { P.ball('#ffc8e0', 0.1, Math.sin(a) * r, 0.1, Math.cos(a) * r); P.ball('#ffe8a0', 0.045, Math.sin(a) * r, 0.17, Math.cos(a) * r); } }
        const X = F.rooms.find(q => q.id === 'cistern').x0; at(X + 0.15, z, Math.PI / 2); P.box(lt, 1.7, 2.3, 0.2, 0, 1.6, 0.05); P.arch(lt, 0.85, 0.12, 0.3, 0, 2.75, 0.08); P.add(new THREE.CircleGeometry(0.82, 16, 0, Math.PI), st, 0, 2.75, 0.17); P.ball(gold, 0.3, 0, 2.05, 0.22, { sz: 0.8 }); for (const q of [-1, 1]) { P.ball(dk, 0.05, q * 0.12, 2.14, 0.44); P.add(new THREE.ConeGeometry(0.13, 0.4, 5), gold, q * 0.3, 2.2, 0.16, { rz: -q * 1.1 }); } P.cyl(gold, 0.07, 0.09, 0.2, 8, 0, 1.96, 0.5, { rx: Math.PI / 2 }); G.box('#a8e4ff', 0.13, 1.45, 0.05, 0, 1.24, 0.62); G.box('#d8f4ff', 0.05, 1.45, 0.07, 0.02, 1.24, 0.62); P.cyl(lt, 0.85, 0.6, 0.5, 14, 0, 0.25, 0.62); G.add(new THREE.CircleGeometry(0.2, 10), '#e8faff', 0, 0.52, 0.62, { rx: -Math.PI / 2 }); G.add(new THREE.CircleGeometry(0.74, 18), '#58b4dc', 0, 0.512, 0.62, { rx: -Math.PI / 2 }); solid(X + 0.8, z, 0.9, 0.6); },
      alcove(x, z) { at(-18, 50.6); coins(-1.1, 0.5, 34); coins(1.1, 0.6, 26); P.cyl(gold, 0.13, 0.07, 0.26, 9, -0.8, 0.3, 0.1); P.add(new THREE.TorusGeometry(0.15, 0.035, 5, 12), gold, 1.2, 0.2, 0.2, { rx: 1.2 }); for (let i = 0; i < 3; i++) P.ball(['#e0587a', '#58b4e0', '#8ae0a8'][i], 0.07, -1 + i * 0.9, 0.24, 0.35); },
      shell(x, z) { at(F.rooms.find(q => q.id === 'shell').x1 - 0.16, 40, -Math.PI / 2); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.31, L = 1.75 - Math.abs(i - 4) * 0.13; P.cyl(i % 2 ? '#f0c8d8' : '#fbe4ec', 0.27, 0.05, L, 7, Math.sin(a) * L * 0.55, 1.95 + Math.cos(a) * L * 0.55, 0.1, { rz: -a, sz: 0.5 }); } P.box('#e0a8c0', 0.9, 0.22, 0.24, 0, 1.9, 0.12); G.ball('#fff4fa', 0.2, 0, 2.1, 0.36); },
      mGarrick() { at(6.25, 27.86, Math.PI); P.cyl('#8a3a34', 0.72, 0.72, 0.08, 20, 0, 1.95, 0.08, { rx: Math.PI / 2 }); P.add(new THREE.TorusGeometry(0.72, 0.07, 6, 22), gold, 0, 1.95, 0.12); P.ball(gold, 0.17, 0, 1.95, 0.16); for (const q of [-1, 1]) { P.box('#cfd4e4', 0.09, 1.9, 0.03, 0, 1.95, 0.05, { rz: q * 0.8 }); P.box(wd, 0.1, 0.34, 0.06, q * 0.82, 1.1, 0.05, { rz: q * 0.8 }); }
        at(8.35, 22.75, -0.6); if (clear(8.35, 22.75, 0.1)) { P.cyl(wd, 0.07, 0.09, 1.7, 6, 0, 0.85, 0); P.cyl('#c8a878', 0.27, 0.21, 0.72, 9, 0, 1.2, 0); P.ball('#c8a878', 0.2, 0, 1.78, 0); P.box(wd, 1.1, 0.08, 0.08, 0, 1.42, 0); for (const y of [1, 1.25, 1.45]) P.add(new THREE.TorusGeometry(0.26, 0.02, 4, 12), '#6a4a3a', 0, y, 0, { rx: Math.PI / 2 }); P.box('#8a3a34', 0.24, 0.24, 0.02, 0, 1.22, 0.25, { rz: 0.785 }); solid(8.35, 22.75, 0.35, 1.8); }
        at(4.6, 27.3, 0.2); for (let i = 0; i < 3; i++) { P.cyl('#5a4038', 0.24, 0.24, 0.5, 10, i * 0.5 - 0.3, 0.25, 0); for (const y of [0.1, 0.4]) P.add(new THREE.TorusGeometry(0.245, 0.02, 4, 12), gold, i * 0.5 - 0.3, y, 0, { rx: Math.PI / 2 }); } },
      glass(x, z) { at(x, F.rooms.find(q => q.id === 'glass').z1 - 0.2, Math.PI); for (const [q, r] of [[-1.6, 0.95], [1.4, 1.1]]) { P.arch('#8a7a9a', r, 0.05, 0.12, q, 2.2, 0.06); for (const w of [-r, r]) P.box('#8a7a9a', 0.1, 2.2, 0.1, q + w, 1.1, 0.06); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI, k = 0.94 + R() * 0.16; P.ball(i % 4 ? ['#4f9a7c', '#5fae88'][i % 2] : ['#ffa8c8', '#ffe0a0', '#c8a8ff'][i % 3], i % 4 ? 0.12 : 0.09, q + Math.cos(a) * r * k, 2.2 + Math.sin(a) * r * k, 0.14); } for (let i = 0; i < 8; i++) P.ball('#5fae88', 0.1, q + (i % 2 ? r : -r) + (R() - 0.5) * 0.14, 0.4 + i * 0.22, 0.14); }
        for (const [u, v, h] of [[12.2, 28.2, 2.9], [17.6, 27.6, 3.2], [15.4, 31.6, 3]]) { at(u, v); P.cyl(dk, 0.012, 0.012, 4.4 - h, 4, 0, (4.4 + h) / 2, 0); P.add(new THREE.OctahedronGeometry(0.2, 0), '#b8e8f0', 0, h, 0, { sy: 1.4 }); G.ball('#ffe8a8', 0.09, 0, h, 0); } },
      mIris() { at(-12.86, 30, Math.PI / 2); G.ball('#e8d0ff', 0.14, 0, 2.5, 0.2); for (let i = 0; i < 17; i++) { const a = (i - 8) * 0.19, L = 2.6, c = ['#c8a8ff', '#ffd890', '#a8d8ff'][i % 3]; G.box(c, 0.016, L, 0.016, Math.sin(a) * L / 2, 2.5 - Math.cos(a) * L / 2 * 0.86, 0.2 + i % 2 * 0.05, { rz: a }); if (i % 2) G.ball(c, 0.045, Math.sin(a) * L * (0.4 + (i % 5) * 0.1), 2.5 - Math.cos(a) * L * (0.4 + (i % 5) * 0.1) * 0.86, 0.24); }
        if (clear(-12.1, 27.9, 0.1)) { at(-12.1, 27.9, 0.7); P.cyl(wd, 0.06, 0.2, 0.8, 8, 0, 0.4, 0); P.cyl(gold, 0.2, 0.1, 0.1, 10, 0, 0.84, 0); G.ball('#b898ff', 0.23, 0, 1.08, 0); G.ball('#f4e8ff', 0.1, 0.05, 1.12, 0.1); solid(-12.1, 27.9, 0.35, 1.2); } at(-9.6, 32.2); for (let i = 0; i < 3; i++) P.cyl(['#5a3a7a', '#7a4a8a', '#3a3a6a'][i], 0.36, 0.4, 0.18, 14, i * 0.85 - 0.8, 0.1, (i % 2) * 0.2); },
      mVesper() { at(7, 6.68, Math.PI); P.box('#3a2f58', 3.3, 1.7, 0.05, 0, 2.05, 0.03); P.box(gold, 3.4, 0.06, 0.09, 0, 2.92, 0.04); for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.42, h = 0.62 + (i % 3) * 0.12; P.box('#c4c8dc', 0.07, h, 0.02, x, 2.05, 0.08); P.add(new THREE.ConeGeometry(0.05, 0.14, 4), '#c4c8dc', x, 2.05 - h / 2 - 0.06, 0.08, { rx: Math.PI }); P.box(gold, 0.2, 0.035, 0.05, x, 2.05 + h / 2, 0.08); P.box('#2a2030', 0.055, 0.2, 0.05, x, 2.16 + h / 2, 0.08); }
        for (const q of [-1, 1]) for (let i = 0; i < 5; i++) P.box('#2a2438', 0.12, 0.7 - i * 0.08, 0.03, q * (0.2 + i * 0.17), 3.12 - i * 0.05, 0.08, { rz: q * (0.5 + i * 0.16) }); if (clear(9.2, 1.75, 0.1)) { at(9.2, 1.75, -0.7); P.cyl(dk, 0.04, 0.05, 1.5, 6, 0, 0.75, 0); P.box(dk, 0.7, 0.05, 0.05, 0, 1.5, 0); for (const q of [-0.18, 0.2]) { P.ball('#15121e', 0.13, q, 1.64, 0, { sz: 1.5 }); P.ball('#15121e', 0.085, q, 1.78, 0.13); P.add(new THREE.ConeGeometry(0.03, 0.1, 4), '#c8a050', q, 1.77, 0.24, { rx: Math.PI / 2 }); G.ball('#c8a8ff', 0.016, q + 0.05, 1.8, 0.2); } solid(9.2, 1.75, 0.3, 1.6); } },
      maptable(x, z) { at(x, z); disc(P, '#2f6a94', 2.14, 0.03); for (const [u, v, r, k, c] of [[-0.7, -0.5, 0.95, 9, '#c8b07a'], [-0.2, -1.1, 0.6, 7, '#8aa86a'], [0.95, 0.3, 0.72, 8, '#b8a878'], [0.55, 0.95, 0.5, 6, '#8aa86a'], [-1.1, 0.95, 0.42, 7, '#e8e4f0'], [1.4, -0.85, 0.3, 6, '#c8b07a']]) { P.add(new THREE.CircleGeometry(r * 1.1, k), '#5a9ac0', u, 0.034, v, { rx: -Math.PI / 2 }); P.add(new THREE.CylinderGeometry(r, r * 1.04, 0.05, k), c, u, 0.045, v); }
        for (let i = 0; i < 9; i++) P.add(new THREE.ConeGeometry(0.1 + (i % 3) * 0.04, 0.22 + (i % 2) * 0.1, 5), i % 3 ? '#8a80a0' : '#f0eef8', -0.95 + (i % 5) * 0.16, 0.17, -0.75 + (i % 3) * 0.2); for (const [u, v] of [[0.9, 0.2], [-0.3, -1.15], [0.6, 1]]) { P.cyl('#f0e8f8', 0.05, 0.06, 0.2, 6, u, 0.16, v); P.add(new THREE.ConeGeometry(0.08, 0.13, 6), '#3a4a8a', u, 0.32, v); G.ball('#ffe08a', 0.03, u, 0.42, v); } stars([[-0.3, -1.15, 0.05], [0.9, 0.2, 0.05], [0.6, 1, 0.05], [-1.1, 0.95, 0.05]], 0.08, '#ffd890', [[0, 1], [1, 2], [2, 3]]);
        if (clear(10.7, 42.7, 0.2)) { at(10.7, 42.7, 0.6); P.cyl(wd, 0.12, 0.5, 0.5, 9, 0, 0.25, 0); P.add(new THREE.SphereGeometry(0.62, 18, 12), '#3f7fae', 0, 1.2, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = -0.7 + i * 0.17; P.ball(i % 2 ? '#c8b07a' : '#8aa86a', 0.2, Math.sin(a) * Math.sqrt(1 - h * h) * 0.52, 1.2 + h * 0.52, Math.cos(a) * Math.sqrt(1 - h * h) * 0.52); } P.add(new THREE.TorusGeometry(0.74, 0.035, 6, 28), gold, 0, 1.2, 0, { rz: 0.4 }); solid(10.7, 42.7, 0.7, 1.8); } },
      reading(x, z) { at(x, z); disc(P, '#6a2a44', 2.14, 0.03); P.add(new THREE.RingGeometry(1.7, 1.82, 32), gold, 0, 0.034, 0, { rx: -Math.PI / 2 }); P.cyl(wd, 0.16, 0.42, 0.7, 9, 0, 0.35, 0); P.cyl('#7c5a4e', 0.98, 0.94, 0.08, 20, 0, 0.74, 0); P.cyl(gold, 0.05, 0.14, 0.42, 8, 0, 0.98, 0); P.cyl('#3e8a78', 0.13, 0.3, 0.22, 10, 0, 1.28, 0); G.ball('#ffe8a8', 0.1, 0, 1.18, 0); for (const [a, r] of [[0.6, 0.62], [2.7, 0.66], [4.6, 0.6]]) { const u = Math.sin(a) * r, v = Math.cos(a) * r; for (const q of [-1, 1]) P.box('#efe6d0', 0.21, 0.025, 0.3, u + Math.cos(a) * q * 0.105, 0.8, v - Math.sin(a) * q * 0.105, { ry: a, rz: q * 0.12 }); } book(0.1, 0.82, -0.62, 0.3, books[0]); book(0.08, 0.9, -0.6, 0.7, books[1]); solid(x, z, 1.02, 0.8);
        for (const a of [0.9, 3, 5.1]) { at(x + Math.sin(a) * 1.72, z + Math.cos(a) * 1.72, a + Math.PI); P.box('#3e5a8a', 0.8, 0.3, 0.72, 0, 0.32, 0); P.box('#4a6a9c', 0.8, 0.72, 0.18, 0, 0.72, -0.34, { rx: -0.12 }); for (const q of [-1, 1]) P.box('#4a6a9c', 0.15, 0.32, 0.7, q * 0.42, 0.55, 0); for (const q of [-1, 1]) for (const w of [-0.28, 0.28]) P.box(wd, 0.07, 0.18, 0.07, q * 0.34, 0.09, w); P.box(gold, 0.5, 0.05, 0.02, 0, 0.98, -0.25); solid(x + Math.sin(a) * 1.78, z + Math.cos(a) * 1.78, 0.42, 1); } },
      sealvault() { const X = F.rooms.find(q => q.id === 'sealvault').x1; at(X - 0.62, 39, -Math.PI / 2); P.cyl(st, 1.32, 1.32, 0.12, 26, 0, 2.3, 0.02, { rx: Math.PI / 2 }); P.add(new THREE.TorusGeometry(1.3, 0.09, 6, 30), gold, 0, 2.3, 0.1); P.add(new THREE.TorusGeometry(0.98, 0.03, 5, 28), gold, 0, 2.3, 0.1); P.box(gold, 0.1, 1.5, 0.08, 0, 2.2, 0.12); P.box(gold, 0.9, 0.1, 0.08, 0, 2.5, 0.12); for (const q of [-1, 0, 1]) { P.box(gold, 0.09, 0.42, 0.08, q * 0.42, 2.72, 0.12); P.add(new THREE.ConeGeometry(0.1, 0.22, 4), gold, q * 0.42, 3.02, 0.12); } G.ball('#8ad8ff', 0.12, 0, 2.5, 0.2);
        for (const z of [36.6, 41.4]) { at(27.9, z); coins(0, 0, 38); P.cyl(gold, 0.16, 0.08, 0.32, 9, 0.35, 0.36, 0.2); P.box('#5a3a30', 0.5, 0.3, 0.34, -0.45, 0.16, -0.3, { ry: 0.5 }); } for (const [u, v] of [[25.6, 37.2], [25.6, 40.8]]) { at(u, v); P.cyl(gold, 0.03, 0.05, 1.3, 7, 0, 0.65, 0); P.cyl(gold, 0.2, 0.24, 0.06, 10, 0, 0.03, 0); P.cyl('#f4ecd8', 0.05, 0.05, 0.24, 7, 0, 1.42, 0); G.ball('#ffd890', 0.07, 0, 1.6, 0, { sy: 1.6 }); solid(u, v, 0.18, 1.5); } },
      mThane() { at(12, 50.4, Math.PI); P.box('#141a3c', 2.6, 1.7, 0.06, 0, 2.1, 0.03); for (const q of [-1, 1]) { P.box(gold, 2.75, 0.07, 0.1, 0, 2.1 + q * 0.87, 0.05); P.box(gold, 0.07, 1.8, 0.1, q * 1.33, 2.1, 0.05); } const S0 = [[-0.95, 0.4], [-0.5, 0.62], [-0.12, 0.2], [0.35, 0.48], [0.8, 0.1], [0.5, -0.42], [-0.35, -0.5]]; for (const [u, v] of S0) G.add(new THREE.CircleGeometry(0.06, 4), '#ffe8a8', u, 2.1 + v, 0.075); for (let i = 0; i < S0.length - 1; i++) { const [a, b] = S0[i], [c, d] = S0[i + 1]; G.box('#8a9ae0', Math.hypot(c - a, d - b), 0.016, 0.01, (a + c) / 2, 2.1 + (b + d) / 2, 0.07, { rz: Math.atan2(d - b, c - a) }); }
        for (const [u, v, m] of [[14.4, 46.3, 8], [13.9, 46, 5], [10, 50.2, 11]]) if (clear(u, v, 0)) { at(u, v, u); for (let i = 0; i < m; i++) book((R() - 0.5) * 0.07, 0.05 + i * 0.085, 0, (R() - 0.5) * 0.5, books[i % 5]); if (m > 9) { P.cyl('#d8c8b0', 0.07, 0.05, 0.1, 8, 0, 0.05 + m * 0.085 + 0.02, 0); } solid(u, v, 0.24, m * 0.09); } },
      mCaelum(x, z) { at(x, z); stars([[-2, -1.2, 0.13], [-1.2, -0.4, 0.1], [-0.5, -1, 0.12], [0.2, -0.1, 0.17], [1, 0.5, 0.11], [1.9, 0.1, 0.13], [1.4, 1.5, 0.1], [-0.4, 1.1, 0.12], [-1.5, 1.4, 0.1]], 0.035, '#ffe0a0', [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [3, 7], [7, 8]]);
        if (clear(-11.1, 6, 0)) { at(-11.1, 6, 0.9); for (let i = 0; i < 3; i++) { const a = i * 2.09; P.cyl(wd, 0.03, 0.035, 1.25, 5, Math.sin(a) * 0.24, 0.58, Math.cos(a) * 0.24, { rx: -Math.cos(a) * 0.4, rz: Math.sin(a) * 0.4 }); } P.cyl('#2c3462', 0.12, 0.09, 1.2, 10, 0, 1.4, 0.1, { rx: 0.95 }); P.cyl(gold, 0.14, 0.14, 0.09, 10, 0, 1.74, 0.58, { rx: 0.95 }); P.cyl(gold, 0.1, 0.1, 0.07, 10, 0, 1.12, -0.3, { rx: 0.95 }); solid(-11.1, 6, 0.4, 1.8); } at(-5.1, 1.7, -0.6); P.box('#2c3462', 1.1, 0.36, 0.5, 0, 0.22, 0); P.box('#a888ff', 0.5, 0.12, 0.44, 0.24, 0.46, 0, { rz: 0.1 }); } };
    for (const r of F.rooms) if (ROOM[r.id]) ROOM[r.id]((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2);
  }
  // book spines for the Sunken Library's shelves: rows of faded colours, gilt lines, sea-damp
  let spineTex = null; const spineMats = {};
  function spineMat(len) { const k = Math.max(1, Math.round(len / 2.5)); if (spineMats[k]) return spineMats[k];
    if (!spineTex) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#1e1a22'; g.fillRect(0, 0, 256, 128); let h = 11; const r = () => ((h = (h * 16807) % 2147483647) / 2147483647);
      for (let row = 0; row < 3; row++) { let x = 0; while (x < 256) { const w = 5 + r() * 7, y0 = row * 42 + 4 + r() * 6; g.fillStyle = ['#3a5a6a', '#5a3a4a', '#4a5a3a', '#6a5a3a', '#3a3a6a', '#2a4a5a'][Math.floor(r() * 6)]; g.fillRect(x, y0, w - 1, 40 - (y0 - row * 42)); g.fillStyle = 'rgba(232,200,120,0.5)'; g.fillRect(x + 1, y0 + 6, w - 3, 1.5); x += w; }
        g.fillStyle = '#120e14'; g.fillRect(0, row * 42 + 40, 256, 3); }
      spineTex = new THREE.CanvasTexture(c); spineTex.colorSpace = THREE.SRGBColorSpace; spineTex.wrapS = THREE.RepeatWrapping; spineTex.magFilter = THREE.NearestFilter; }
    const t = spineTex.clone(); t.needsUpdate = true; t.repeat.set(k, 1); return (spineMats[k] = new THREE.MeshToonMaterial({ map: t, gradientMap: S.gfx.gmap })); }
  function gapLook(n, g) { const G = Vt.built[n] && Vt.built[n].gaps[g.id]; if (!G) return; const open = gapOpen(g);
    if (G.plank) { G.plank.visible = open; G.lines.visible = !open; }
    if (G.stones) { G.stones.forEach(s => { s.position.y = open ? -0.18 : -1.6; }); G.dry.material.color.set(open ? '#4a9ac8' : '#8a7a6a'); G.dry.position.y = open ? -0.3 : -1.0; } }

  // ---------------------------------------------------------------- entering a floor
  Vt.enter = function (n, at) {
    Vt.build(n); Vt.floor = n; Vt.active = true; put('floor', n); const F = FLOORS[n], p = A().player, s = at || F.start;
    p.pos.set(fx(n) + s[0], 0, s[1]); p.yaw = s[2] || 0; p.vx = p.vz = 0; S.cam.snapBehind();
    Vt.thingsFor(n); S.ui.area(F.name, F.sub); S.ui.goal(goalText());
    Vt.cp(); };
  Vt.cp = function () { const p = A().player; put('cp', { n: Vt.floor, x: p.pos.x - fx(Vt.floor), z: p.pos.z }); };
  function goalText() { const n = Vt.floor;
    if (n === 0) return flag('opened', 'f1shell') ? 'Up the stair, past the shell door' : (save().keys || 0) > 0 ? 'Open the shell door off the atrium' : 'Find a shell key: the cistern, west of the atrium';
    if (n === 1) return !has('tide') && flag('revealed', 'f2tide') ? 'A chest, where the Captain stood' : has('tide') ? 'Fill the dry channel with the Tide paint, and go up' : 'Cross the gardens to the hall at the far end';
    if (n === 2) { if (has('seal')) return flag('opened', 'f3great') ? 'Up the stair to the throne' : 'The great door, north of the atrium: the seal opens it';
      if (flag('opened', 'f3shell')) return 'The seal vault: fill its channel, and take the seal';
      return (save().keys || 0) > 0 ? 'Open the shell door east of the atrium' : 'Find a shell key: the map room, east of the atrium'; }
    if (n === 3) return flag('won', '3:0') ? (has('half') ? '' : 'The half of the oldest text, on the throne') : 'The throne';
    return ''; }
  Vt.goalText = goalText;
  // the marker: in a sealed room, the nearest foe still up; otherwise the way to the goal, one opening at a time (a gap
  // with no bridge yet: where she paints it), so it never points through a wall
  Vt.goalPoint = function () { const p = A().player, n = Vt.floor, F = FLOORS[n], OX = fx(n); if (!F) return null;
    if (Vt.sealed) { let best = null, bd = 1e9; for (const w of Vt.foes) { if (w.dead) continue; const d = Math.hypot(w.pos.x - p.pos.x, w.pos.z - p.pos.z); if (d < bd) { bd = d; best = w; } } return best && { x: best.pos.x, z: best.pos.z }; }
    const g = goalAt(); if (!g) return null; const lx = p.pos.x - OX, pts = route(F, lx, p.pos.z, g.x - OX, g.z); let ax = lx, az = p.pos.z;
    for (const [bx, bz] of pts) {
      for (let i = 0; i <= 24; i++) { const x = ax + (bx - ax) * i / 24, z = az + (bz - az) * i / 24, gap = F.gaps.find(q => q.bridge && !gapOpen(q) && inRect(q, x, z, 0)); if (gap) return { x: OX + gap.spot[0], z: gap.spot[1] }; }
      ax = bx; az = bz; }
    const next = pts.find(([x, z]) => Math.hypot(x - lx, z - p.pos.z) > 3.5) || pts[pts.length - 1]; return { x: OX + next[0], z: next[1] }; };
  // the openings between where she is and the goal, room to room, then the goal itself (straight there if no way is open)
  function route(F, x, z, gx, gz) {
    const N = F.rooms.concat(F.gaps.filter(g => !g.pit && (!g.tide || gapOpen(g)))), at = (x, z) => N.findIndex(r => inRect(r, x, z, -0.4)), from = at(x, z), to = at(gx, gz), end = [gx, gz];
    if (from < 0 || to < 0 || from === to) return [end];
    const seam = (a, b) => { const x0 = Math.max(a.x0, b.x0), x1 = Math.min(a.x1, b.x1), z0 = Math.max(a.z0, b.z0), z1 = Math.min(a.z1, b.z1); return x1 - x0 < -0.05 || z1 - z0 < -0.05 || Math.max(x1 - x0, z1 - z0) < 0.8 ? null : [(x0 + x1) / 2, (z0 + z1) / 2]; };
    const via = { [from]: -1 }, q = [from]; while (q.length && via[to] === undefined) { const k = q.shift(); N.forEach((r, i) => { if (via[i] === undefined && seam(N[k], r)) { via[i] = k; q.push(i); } }); }
    if (via[to] === undefined) return [end]; const out = [end]; for (let k = to; via[k] !== -1; k = via[k]) out.unshift(seam(N[via[k]], N[k])); return out; }
  // where the goal is: the chest or the room it names, or the door, or (once it is open) the stair up
  function goalAt() { const n = Vt.floor, F = FLOORS[n]; if (!F) return null; const OX = fx(n);
    const room = id => { const r = F.rooms.find(q => q.id === id); return r && { x: OX + (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 }; };
    const chest = (id, r) => S.story.things.find(q => q.id === 'v-c-' + id) || room(r), thing = id => S.story.things.find(q => q.id === 'v-d-' + id), stair = () => S.story.things.find(q => /^v-s-/.test(q.id) && q.z > 5);
    if (n === 0) return (save().keys || 0) > 0 || flag('opened', 'f1shell') ? (thing('f1shell') || stair()) : chest('f1key', 'cistern');
    if (n === 1) { const g = F.gaps.find(q => q.id === 'f2dry'); return has('tide') && g && !flag('filled', 'f2dry') && !flag('bridged', 'f2dry') ? { x: OX + (g.x0 + g.x1) / 2, z: g.z0 - 1.5 } : has('tide') ? stair() : chest('f2tide', 'captain'); }
    if (n === 2) { if (has('seal')) return flag('opened', 'f3great') ? (stair() || room('stair')) : thing('f3great'); if (flag('opened', 'f3shell')) return flag('filled', 'f3dry') ? chest('f3seal', 'sealvault') : { x: OX + 21, z: 39 }; return (save().keys || 0) > 0 ? thing('f3shell') : chest('f3key', 'maptable'); }
    if (n === 3) return flag('won', '3:0') ? S.story.things.find(q => q.id === 'v-half') || null : room('throne');
    return null; };
  // the things she can use on this floor, in the story's list
  Vt.thingsFor = function (n) {
    const St = S.story, F = FLOORS[n], OX = fx(n); St.things = St.things.filter(t => !/^v-/.test(t.id || ''));
    for (const g of F.gaps) if (g.bridge && !flag('bridged', g.id)) St.things.push({ id: 'v-b-' + g.id, x: OX + g.spot[0], z: g.spot[1], r: 2.2, label: 'PAINT a bridge', fn: () => paintBridge(n, g) });
    for (const d of F.doors) if (!flag('opened', d.id)) St.things.push({ id: 'v-d-' + d.id, x: OX + d.x + (d.axis === 'x' ? (d.x < 0 ? 1.1 : -1.1) : 0), z: d.z - (d.axis === 'z' ? 1.1 : 0), r: 2.4, label: d.lock === 'seal' ? 'OPEN the great door' : d.lock === 'tide' ? 'LOOK at the water-wheel' : MATE_DOOR[d.lock] ? MATE_DOOR[d.lock][2] : 'OPEN the shell door', fn: () => openDoor(n, d) });
    for (const c of F.chests) if (!flag('opened', c.id) && (!c.hidden || flag('revealed', c.id))) St.things.push({ id: 'v-c-' + c.id, x: OX + c.x, z: c.z - 0.9, r: 2.0, label: 'OPEN the chest', fn: () => openChest(n, c) });
    for (const st of F.stairs) St.things.push({ id: 'v-s-' + st.to + '-' + st.z, x: OX + st.x, z: st.z, r: 2.0, label: st.label, fn: () => takeStair(n, st) });
    if (F.throne && flag('won', '3:0') && !has('half')) { if (Vt.built[n] && Vt.built[n].half) Vt.built[n].half.visible = true; St.things.push({ id: 'v-half', x: OX, z: 30.2, r: 2.4, label: 'TAKE the half of the oldest text', fn: () => S.story.vaultHalf() }); }
    for (const [x, z] of F.springs) St.things.push({ id: 'v-w-' + x + z, x: OX + x, z, r: 1.6, label: 'DRINK from the spring', fn: async () => { const p = A().player; p.hp = S.T.hearts; p.ink = S.T.inkMax; S.ui.wings(); S.audio.sfx('chime'); Vt.cp(); S.ui.toast('The water is cold, and sweet. Her place is kept here.'); } });
  };
  async function paintBridge(n, g) {
    if (!S.flags.canPaint) return; const B = Vt.built[n].gaps[g.id]; S.audio.sfx('ward'); setFlag('bridged', g.id); gapLook(n, g);
    S.fx.burst(B.plank.position.clone().setY(0.3), ['#fff0c0', '#ffd27a', '#c8a8ff'], 24, 3, 0.25, { life: 0.8 }); Vt.thingsFor(n); }
  // the companion rooms: each opened only by one of the Five's own move, so each climb finds a different secret
  const MATE_DOOR = { garrick: ['#5a5a6a', '#ffb060', 'LOOK at the cracked wall'], iris: ['#4a4a68', '#c8a8ff', 'LOOK at the wall'], thane: ['#1a1030', '#ffe8a8', 'LOOK at the black glass'], vesper: ['#14101e', '#6a5a8a', 'LOOK up at the ledge'], caelum: ['#2a2a3a', '#a888ff', 'LOOK at the broken floor'] };
  const MATE_SAY = { garrick: [['narr', 'A wall cracked right through, as if something on the other side leaned on it for a hundred years.'], ['garrick', 'Stand back.', 'fierce'], ['narr', 'Garrick puts his shoulder to it once. It goes.']],
    iris: [['narr', 'A plain wall.'], ['iris', 'No, it isn\'t. There\'s a door in it. The thread goes straight through. Here. Push here.', 'fierce'], ['narr', 'Where Iris points, a door that was never there swings inward.']],
    thane: [['narr', 'An arch stopped with black glass, the kind that eats light.'], ['thane', 'I know the word for this. I wrote it down once, a very long time ago.', 'fierce'], ['narr', 'Thane says one word, and the glass forgets it was ever whole.']],
    vesper: [['narr', 'A ledge, high up in the dark, with a door at the top that nothing can reach.'], ['vesper', 'Nothing can. I\'m not nothing.', 'smile'], ['narr', 'Vesper\'s shadow goes up the wall ahead of him, and then he is up, and then a rope comes down.']],
    caelum: [['narr', 'Beyond the landing the floor has fallen in, a long drop into cloud, and there is a door on the far side.'], ['caelum', 'Go on. I have it.', 'smile'], ['narr', 'Caelum holds his hand out flat, and the broken floor comes up out of the cloud and holds, for as long as she needs it to.']] };
  const MATE_NO = { garrick: 'Someone very strong could break it. Not her.', iris: 'Something about it feels like a door. She cannot find the edge of it.', thane: 'Her ward slides off it. It needs a word, not a light.', vesper: 'Far too high. Someone who could climb a shadow, maybe.', caelum: 'Too far to jump, and nothing to paint a bridge from. Someone would have to hold it up.' };
  async function openDoor(n, d) {
    if (MATE_DOOR[d.lock]) { const mate = S.story.vaultMate && S.story.vaultMate.id;
      if (mate !== d.lock) { await S.ui.say('narr', MATE_NO[d.lock]); return; }
      for (const [w, t, e] of MATE_SAY[d.lock]) await S.ui.say(w, t, e); openAnim(n, d); return; }
    if (d.lock === 'tide') { await S.ui.say('narr', 'A door of black wood with a great water-wheel set in it, its paddles dry and still. Water would turn it. Moving water.'); if (!has('tide')) return; S.ui.tip('Stand back and {paint} a Tide stroke into the wheel.', 4500); return; }
    if (d.lock === 'seal') { if (!has('seal')) { await S.ui.say('narr', 'A great door of black pearl, with the shape of a ring pressed into it, as wide as her palm. Nothing else will open it.'); return; } }
    else { const keys = save().keys || 0; if (keys < 1) { await S.ui.say('narr', 'A door of pale shell, sealed with a ring of light. It wants a shell key.'); return; } put('keys', keys - 1); }
    openAnim(n, d); }
  function openAnim(n, d) {
    setFlag('opened', d.id); const g = Vt.built[n].doors[d.id]; S.audio.sfx('chime'); S.fx.burst(g.position.clone().setY(1.6), ['#ffe8f0', '#ffffff'], 24, 3, 0.25, { life: 0.7 });
    const t0 = performance.now(); const sink = () => { const k = Math.min(1, (performance.now() - t0) / 700); g.position.y = -k * 3.4; if (k < 1) requestAnimationFrame(sink); else g.visible = false; }; sink(); Vt.thingsFor(n); S.ui.goal(goalText()); }
  const GIFTS = { chart: ['THE VAULT\'S CHART', 'Every room of the Vault, drawn by someone who drowned here. The MAP shows it now.'], compass: ['THE GULL\'S EYE', 'A glass eye that turns toward any chest still shut. The MAP marks them.'],
    key: ['A SHELL KEY', 'It opens one shell door.'], spark: ['A SPARK', 'A spark of her borrowed light, kept here two hundred years.'], lore: ['A PAGE OF THE TIDE', ''], tide: ['THE TIDE\'S PAINT', 'Sea-light, moving. Paint it along the ground: she can ride it, it pushes what stands in it, and it fills what has run dry.'],
    pearl: ['AN INK PEARL', 'Black, and warm, and heavy as a heart. One more stroke of paint, for good.'], mate: ['A KEEPSAKE', ''], seal: ['THE DROWNED LORD\'S SEAL', 'A ring of black pearl as wide as her palm, cold as the deep. It opens the great door north of the atrium.'] };
  const MATE_GIFT = { garrick: [['narr', 'A drowned warden\'s helm, very old, with a name scratched inside it: the name of the first man Garrick ever trained, who went to sea and did not come back.'], ['garrick', '...Huh. So that\'s where you went.', 'sad'], ['narr', 'He keeps it. He doesn\'t say anything else for a while, and she doesn\'t ask him to.']],
    iris: [['narr', 'A loom no bigger than a book, still strung with silver thread.'], ['iris', 'Someone up here could see the threads too. All alone, for two hundred years.', 'sad'], ['iris', 'I\'ll finish it. Whatever she was weaving. Someone should.']],
    thane: [['narr', 'A page in Thane\'s own hand, two hundred years old, a letter to the first Lord of the Tide. It begins: Old friend, come down.'], ['thane', 'He never answered. I wondered if he ever read it.', 'sad'], ['thane', 'He kept it. That will have to do.']],
    vesper: [['narr', 'A knife, black-bladed, the kind only shadow-walkers carry, left on the sill of the highest window as if someone meant to come back for it.'], ['vesper', 'One of us was here.', 'surprise'], ['vesper', 'I\'ll find out who. Later. Don\'t tell the others.']],
    caelum: [['narr', 'A star-chart of the Dusk sky, drawn before the Eclipse, with every light still in it.'], ['caelum', 'Look. That\'s what it looked like. All of it, lit.', 'shy'], ['caelum', 'We\'ll put it back, Wren. Every one.']] };
  const LORE = { f1: 'The first Lord of the Tide did not trust the sea. "Thieves swim," he wrote. So he lifted his house out of the water and hung it in the clouds, full of the sea, and he stayed with it.',
    f3: 'In the margin of a book of tides, in a frightened hand: "The sea answers him now. He calls it up the walls and it comes. He says the Vault will never come down while he is in it. He has stopped saying he is the Lord. He says he is the Tidecaller."' };
  async function openChest(n, c) {
    setFlag('opened', c.id); const g = Vt.built[n].chests[c.id], p = A().player; S.audio.sfx('creak');
    const t0 = performance.now(); const op = () => { const k = Math.min(1, (performance.now() - t0) / 500); g.userData.lid.rotation.x = -1.6 * k; if (k < 1) requestAnimationFrame(op); }; op();
    await new Promise(r => setTimeout(r, S.test && S.test.fast ? 80 : 550));
    // the held-up moment: what it is, over her head, a fanfare
    const item = S.gfx.glowSprite(c.give === 'tide' ? '#6ab8e8' : c.give === 'spark' ? '#ffe8a8' : '#fff4dc', 1.4, 0.95); item.position.set(p.pos.x, p.pos.y + 2.3, p.pos.z); S.gfx.scene.add(item);
    p.pose = 'hold-hand'; S.audio.sfx('word'); setTimeout(() => S.audio.sfx('chime'), 500); S.fx.burst(item.position.clone(), ['#ffe8a8', '#ffffff', '#9fe8ff'], 26, 2.5, 0.2, { life: 0.9 });
    const [title, text] = GIFTS[c.give]; S.ui.area(title, '');
    if (c.give === 'key') put('keys', (save().keys || 0) + 1);
    else if (c.give === 'spark') S.story.spark && S.story.spark('vault:' + c.id);
    else if (c.give === 'pearl') { give('pearl'); S.story.applyGifts && S.story.applyGifts(); p.ink = S.T.inkMax; S.ui.wings(); }
    else if (c.give !== 'mate') give(c.give);
    if (c.give === 'mate') { S.story.spark && S.story.spark('vault:' + c.id); for (const [w, t, e] of MATE_GIFT[c.mate]) await S.ui.say(w, t, e); }
    else await S.ui.say('narr', c.give === 'lore' ? LORE[c.lore] : text);
    if (c.give === 'tide') { S.paint.learn('tide'); await S.ui.say('narr', 'The PAINT button paints the chosen paint. Switch between them with ' + S.ui.btn('swap') + '.'); }
    S.gfx.scene.remove(item); p.pose = null; Vt.thingsFor(n); S.ui.goal(goalText()); S.story.ch3Check && S.story.ch3Check();
  }
  // a chest she missed, found again in the Vault's sunken half (after it falls): what it held, without the room round it
  Vt.chestsLeft = () => FLOORS.flatMap(f => f.chests).filter(c => !c.mate && !flag('opened', c.id));
  Vt.chestCount = () => FLOORS.reduce((k, f) => k + f.chests.filter(c => !c.mate).length, 0);
  Vt.claim = async function (c) {
    const p = A().player; setFlag('opened', c.id); S.audio.sfx('creak'); await new Promise(r => setTimeout(r, S.test && S.test.fast ? 60 : 400));
    const item = S.gfx.glowSprite(c.give === 'spark' ? '#ffe8a8' : '#fff4dc', 1.4, 0.95); item.position.set(p.pos.x, p.pos.y + 2.3, p.pos.z); S.gfx.scene.add(item); p.pose = 'hold-hand'; S.audio.sfx('word');
    const [title, text] = GIFTS[c.give]; S.ui.area(title, 'from the Vault\'s sunken half');
    if (c.give === 'spark') S.story.spark && S.story.spark('vault:' + c.id); else if (c.give === 'pearl') { give('pearl'); S.story.applyGifts && S.story.applyGifts(); p.ink = S.T.inkMax; S.ui.wings(); } else if (c.give !== 'key') give(c.give);
    await S.ui.say('narr', c.give === 'lore' ? LORE[c.lore] : c.give === 'key' ? 'A shell key. No door left in the world for it to open. She keeps it anyway.' : text);
    S.gfx.scene.remove(item); p.pose = null; S.story.ch3Check && S.story.ch3Check(); };
  async function takeStair(n, st) {
    if (st.to >= FLOORS.length) { await S.ui.say('narr', 'The stair goes on up, into the dark of the library. (The Vault\'s higher floors are still being built.)'); return; }
    await S.ui.fade(true); Vt.clearFoes(); Vt.enter(st.to, st.at ? [st.at[0], st.at[1], Math.PI] : null); await S.ui.fade(false); }
  Vt.clearFoes = function () { for (const w of A().wolves) if (w.vault && !w.gone) { w.dead = true; w.gone = true; S.gfx.scene.remove(w.g); if (w.shards) w.shards.forEach(s => S.gfx.scene.remove(s.m)); } Vt.foes = []; Vt.sealed = null; sealLook(0, null); };

  // ---------------------------------------------------------------- fights: the room shuts until they are down
  // a sealed room's ways out: curtains of seawater rising across each opening (so the wall she meets is one she can see)
  function sealLook(n, r) {
    for (const m of Vt.curtains || []) S.gfx.scene.remove(m); Vt.curtains = []; if (!r) return; const F = FLOORS[n], OX = fx(n);
    const mat = new THREE.MeshBasicMaterial({ color: '#6ab8e8', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, fog: false });
    for (const o of F.rooms.concat(F.gaps)) { if (o === r) continue;
      for (const [ax, at] of [['z', r.z0], ['z', r.z1], ['x', r.x0], ['x', r.x1]]) {
        const touch = ax === 'z' ? (o.z0 <= at + 0.05 && o.z1 >= at - 0.05) : (o.x0 <= at + 0.05 && o.x1 >= at - 0.05); if (!touch) continue;
        const lo = Math.max(ax === 'z' ? r.x0 : r.z0, ax === 'z' ? o.x0 : o.z0), hi = Math.min(ax === 'z' ? r.x1 : r.z1, ax === 'z' ? o.x1 : o.z1); if (hi - lo < 0.4) continue;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(hi - lo, 3.4, 1, 6), mat); m.position.set(OX + (ax === 'z' ? (lo + hi) / 2 : at), 1.7, ax === 'z' ? at : (lo + hi) / 2); if (ax === 'x') m.rotation.y = Math.PI / 2; S.gfx.scene.add(m); Vt.curtains.push(m); } }
    S.fx.burst(V(OX + (r.x0 + r.x1) / 2, 0.5, (r.z0 + r.z1) / 2), ['#6ab8e8', '#ffffff'], 30, 4, 0.3, { up: 3, life: 0.8, grav: 5 });
  }
  function fightTick() {
    if (Vt.noFights) return;   /* the studio's fight mode brings its own foes */
    const p = A().player, n = Vt.floor, F = FLOORS[n], lx = p.pos.x - fx(n);
    if (Vt.sealed) { const live = Vt.foes.filter(w => !w.dead); if (!live.length) { setFlag('won', Vt.sealed.id); Vt.sealed = null; sealLook(n, null); S.audio.sfx('chime'); S.ui.toast('The water falls away from the doors.'); S.ui.boss(null); Vt.cp();
        if (Vt.sealedRoom === 'throne') { Vt.thingsFor(n); S.ui.goal(goalText()); }
        if (Vt.sealedRoom === 'captain') { setFlag('revealed', 'f2tide'); const c = Vt.built[1].chests.f2tide; if (c) { c.visible = true; S.fx.burst(c.position.clone().setY(1), ['#6ab8e8', '#ffffff'], 30, 3, 0.25, { life: 1 }); } Vt.thingsFor(n); S.ui.goal('A chest, where the Captain stood'); } } return; }
    F.fights.forEach((f, i) => { const id = n + ':' + i; if (flag('won', id)) return; const r = F.rooms.find(q => q.id === f.room); if (!r || !inRect(r, lx, p.pos.z, 0.6) || (f.after && !f.after(p.pos.z))) return;
      Vt.sealed = { n, r, id }; Vt.sealedRoom = f.room; sealLook(n, r); if (f.tip) S.ui.tip(f.tip, 6500); Vt.foes = f.foes.map(([k, x, z]) => spawn(k, fx(n) + x, z)); S.audio.sfx('rumble'); S.ui.toast(f.boss ? 'The water rises across the doors. Something big turns to look at her.' : 'The water rises across the doors.'); });
  }

  // ---------------------------------------------------------------- the drowned wardens (and their captain): armour full of seawater
  Vt.wardenModel = big => wardenModel(big);   // (the studio shows them on their own)
  // ---- a drowned warden: plate armour with the sea still inside it. A cuirass with a window of seawater where the heart
  // was, a bucket helm with a slit of light, a round shield always up, a sword, barnacles, weed trailing off it. The
  // captain wears a crest of fins, a torn tabard and a cape, and is half as big again.
  function wardenModel(big) {
    const B = S.brig, metal = big ? '#56788a' : '#4a6a7a', dark = '#24343e', weed = '#2e5a48', mo = (w, c) => ({ inkW: w || 0.8, inkCol: c });
    const R = B.humanoid({ h: 0.88, thigh: 0.44, shin: 0.42, foot: 0.34, spine: 0.26, chest: 0.5, neck: 0.1, shoulder: 0.4, upper: 0.4, fore: 0.38, hipW: 0.16, r: 0.1, col: dark, colD: metal, mo: mo(0.6), sides: 6 });
    const J = R.J, g = R.g, plate = (geo, col, w) => M(geo, col || metal, mo(w));
    // the cuirass, and the sea in it
    const cu = plate(new THREE.CylinderGeometry(0.38, 0.3, 0.56, 10)); cu.position.y = 0.24; J.chest.g.add(cu); R.chestMesh = cu; R.chestS = cu.scale.clone();
    const ab = plate(new THREE.CylinderGeometry(0.29, 0.31, 0.3, 10), dark); ab.position.y = 0.1; J.spine.g.add(ab);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), S.gfx.glow('#4ab8d8', 0.7)); belly.position.set(0, 0.22, 0.27); belly.scale.set(1, 1.1, 0.45); J.chest.g.add(belly); R.glow(belly, { hot: '#ffffff', pulse: 0.25 });
    const rim = plate(new THREE.TorusGeometry(0.21, 0.035, 5, 14), '#8aa4b2', 0.5); rim.position.set(0, 0.22, 0.3); rim.scale.y = 1.1; J.chest.g.add(rim);
    const bs = S.gfx.glowSprite('#4ab8d8', 0.9, 0.35); belly.add(bs);
    for (let i = 0; i < 6; i++) { const b = plate(new THREE.DodecahedronGeometry(0.035 + (i % 3) * 0.012, 0), '#c8c0a8', 0.3); const a = i * 1.7; b.position.set(Math.sin(a) * 0.36, 0.05 + (i % 3) * 0.16, Math.cos(a) * 0.3); J.chest.g.add(b); }   // barnacles
    // faulds: plates hanging off the hips that swing as it walks
    for (const [x, z, ry] of [[-0.2, 0.2, -0.4], [0.2, 0.2, 0.4], [-0.3, -0.1, -1.4], [0.3, -0.1, 1.4], [0, -0.26, Math.PI]]) { const lk = B.chain(J.hips.g, 1, 0, () => { const t = plate(new THREE.BoxGeometry(0.22, 0.34, 0.04), metal, 0.5); t.position.y = -0.17; return t; }, x, 0, z); lk[0].rotation.y = ry; R.dangle(J.hips.g, lk, { gain: 0.05, k: 70, c: 8, max: 0.6, sway: 0.01 }); }
    // pauldrons, knee cops, gauntlets, sabatons
    for (const sd of [-1, 1]) { const n = sd < 0 ? 'L' : 'R', pa = plate(new THREE.SphereGeometry(big ? 0.22 : 0.18, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2)); pa.scale.set(1.15, 0.9, 1.1); pa.position.set(sd * 0.03, 0.02, 0); pa.rotation.z = -sd * 0.35; J['sh' + n].g.add(pa);
      const kc = plate(new THREE.SphereGeometry(0.1, 6, 5)); kc.position.set(0, 0, 0.07); kc.scale.set(1, 1, 0.7); J['kn' + n].g.add(kc);
      const gr = plate(new THREE.CylinderGeometry(0.1, 0.08, 0.3, 6)); gr.position.y = -0.22; J['kn' + n].g.add(gr);
      const gt = plate(new THREE.BoxGeometry(0.14, 0.14, 0.14), dark); gt.position.y = -0.4; J['el' + n].g.add(gt);
      if (big) { const sp = plate(new THREE.ConeGeometry(0.06, 0.28, 5), '#c88a7a', 0.4); sp.position.set(sd * 0.1, 0.14, 0); sp.rotation.z = -sd * 0.6; J['sh' + n].g.add(sp); } }   // coral grown through the plate
    // the bucket helm, its slit of light, and (the captain) a crest of fins
    const helm = plate(new THREE.CylinderGeometry(0.2, 0.23, 0.38, 10)); helm.position.y = 0.17; J.head.g.add(helm);
    const top = plate(new THREE.CylinderGeometry(0.04, 0.2, 0.08, 10)); top.position.y = 0.4; J.head.g.add(top);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.05), S.gfx.glow('#9fe8ff')); visor.position.set(0, 0.2, 0.21); J.head.g.add(visor); R.glow(visor, { hot: '#ffffff' });
    const vs = S.gfx.glowSprite('#9fe8ff', 0.5, 0.6); vs.position.copy(visor.position); J.head.g.add(vs); R.glow(vs, { scale: 0.8 });
    if (big) for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.34 - Math.abs(i - 2) * 0.05, 3), S.gfx.glow('#6ac8e8', 0.85)); f.position.set(0, 0.48, 0.14 - i * 0.09); f.rotation.x = -0.4 - i * 0.12; J.head.g.add(f); }
    // weed: trailing off the helm and the back
    for (const [par, x, y, z, n] of [[J.head.g, 0.12, 0.1, -0.18, 3], [J.chest.g, -0.2, 0.4, -0.28, 4], [J.chest.g, 0.15, 0.3, -0.3, 3]]) { const links = B.chain(par, n, 0.16, () => { const s = M(new THREE.BoxGeometry(0.05, 0.18, 0.02), weed, { inkW: 0.3 }); s.position.y = -0.09; return s; }, x, y, z); R.dangle(par, links, { gain: 0.06, k: 22, c: 3, max: 0.9, lag: 0.7, sway: 0.12, back: 0.15 }); }
    // the sword in the right hand
    { const grip = plate(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 5), dark); grip.position.y = -0.06; J.wrR.g.add(grip);
      const guard = plate(new THREE.BoxGeometry(0.06, 0.04, 0.3), '#8aa4b2', 0.5); guard.position.y = -0.15; J.wrR.g.add(guard);
      const blade = plate(new THREE.BoxGeometry(0.04, big ? 1.15 : 0.95, 0.12), '#a8b8c8', 0.5); blade.position.y = -0.17 - (big ? 0.58 : 0.48); J.wrR.g.add(blade); R.blade = blade;
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.015, big ? 1.1 : 0.9, 0.02), S.gfx.glow('#9fe8ff', 0.6)); edge.position.set(0, blade.position.y, 0.065); J.wrR.g.add(edge); R.glow(edge, { hot: '#ffffff' }); }
    // the round shield, held up on the left fist
    const shield = plate(new THREE.CylinderGeometry(0.46, 0.46, 0.07, 14), '#6a8aa8', 0.9); shield.position.y = -0.1; J.wrL.g.add(shield);
    const boss = plate(new THREE.SphereGeometry(0.1, 8, 6), '#8aa4b2', 0.5); boss.position.y = -0.14; J.wrL.g.add(boss);
    const sr = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 4, 20), S.gfx.glow('#4ab8d8', 0.6)); sr.rotation.x = Math.PI / 2; sr.position.y = -0.14; J.wrL.g.add(sr);
    // the captain: a torn tabard and a cape
    if (big) { const tab = (z, ry) => { const lk = B.chain(J.hips.g, 2, 0.26, () => { const t = M(new THREE.BoxGeometry(0.28, 0.28, 0.02), '#2a4a6a', { inkW: 0.4 }); t.position.y = -0.14; return t; }, 0, 0.05, z); lk[0].rotation.y = ry; R.dangle(J.hips.g, lk, { gain: 0.05, k: 40, c: 5, max: 0.7, lag: 0.8, sway: 0.03 }); }; tab(0.3, 0); tab(-0.3, Math.PI);
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.13, links = B.chain(J.chest.g, 3, 0.32, () => { const c = M(new THREE.BoxGeometry(0.15, 0.34, 0.02), '#1e3a54', { inkW: 0.4 }); c.position.y = -0.17; return c; }, x, 0.48, -0.3); R.dangle(J.chest.g, links, { gain: 0.04, k: 32, c: 4.5, max: 0.7, lag: 0.85, sway: 0.03, back: 0.12 }); } }
    const sh = S.gfx.blob(0.6); sh.position.y = 0.03; g.add(sh);
    // its guard: the shield up before it, the sword held low and ready
    R.rest('shL', -0.5, 0.2, -0.15).rest('elL', -1.25, 0, 0).rest('wrL', -0.25, 0, 0).rest('shR', -0.25, 0, 0.18).rest('elR', -0.55, 0, 0).rest('wrR', -0.75, 0, 0).rest('chest', 0.06, 0, 0);
    R.begin(); R.update(0.016, {}); if (big) g.scale.setScalar(1.45);
    g.userData = { body: R.body, arm: J.shR.g, shield, legs: [J.thL.g, J.thR.g], visor, R }; return g;
  }
  // ---- the Tidecaller: the first Lord of the Tide, two hundred years drowned. Tall and gaunt in the rags of a court robe,
  // a breastplate gone green, a heart of seawater, a beard and hair of weed that float as if he were still under, the
  // crown with its three lights, and a trident.
  function callerModel() {
    const B = S.brig, gold = '#8a7a48', sea = '#1e3a54', weed = '#2e5a48', bone = '#9aa8a8', mo = w => ({ inkW: w || 0.6 });
    const R = B.humanoid({ h: 0.96, thigh: 0.48, shin: 0.46, foot: 0.3, spine: 0.3, chest: 0.55, neck: 0.12, shoulder: 0.42, upper: 0.5, fore: 0.46, hipW: 0.15, r: 0.085, col: '#2a3a44', colD: '#2a3a44', mo: mo(0.5), sides: 6 });
    const J = R.J, g = R.g, part = (geo, col, w) => M(geo, col, mo(w));
    // the robe: long strips from the hips to the floor, with a hem that glows like surf
    R.robe = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, links = B.chain(J.hips.g, 3, 0.3, k => { const s = part(new THREE.BoxGeometry(0.2, 0.32, 0.03), k === 2 ? '#24506a' : sea, 0.4); s.position.y = -0.16; if (k === 2) { const hem = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.035), S.gfx.glow('#6ac8e8', 0.7)); hem.position.y = -0.16; s.add(hem); } return s; }, Math.sin(a) * 0.24, 0.05, Math.cos(a) * 0.22);
      links[0].rotation.y = a; R.robe.push(R.dangle(J.hips.g, links, { gain: 0.04, k: 30, c: 4, max: 1.2, lag: 0.85, sway: 0.05, back: 0.06 })); }
    // the breastplate and the heart of sea in it
    const cu = part(new THREE.CylinderGeometry(0.34, 0.26, 0.58, 10), '#3a5a5a', 0.7); cu.position.y = 0.26; J.chest.g.add(cu); R.chestMesh = cu; R.chestS = cu.scale.clone();
    const trim = part(new THREE.TorusGeometry(0.34, 0.03, 4, 16), gold, 0.3); trim.rotation.x = Math.PI / 2; trim.position.y = 0.54; J.chest.g.add(trim);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), S.gfx.glow('#4ab8d8', 0.8)); belly.position.set(0, 0.28, 0.27); belly.scale.z = 0.5; J.chest.g.add(belly); R.glow(belly, { hot: '#ffffff', pulse: 0.4 });
    const hs = S.gfx.glowSprite('#6ac8e8', 1.1, 0.5); belly.add(hs); R.glow(hs, { scale: 0.6, pulse: 0.5 });
    const waist = part(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 8), sea, 0.4); waist.position.y = 0.1; J.spine.g.add(waist);
    // a mantle of shell over the shoulders
    for (const sd of [-1, 1]) { const n = sd < 0 ? 'L' : 'R';
      for (let i = 0; i < 3; i++) { const s = part(new THREE.ConeGeometry(0.15 - i * 0.03, 0.34, 6), i ? '#c8b89a' : '#a89878', 0.4); s.position.set(sd * (0.02 + i * 0.06), 0.06 + i * 0.07, -0.03); s.rotation.z = -sd * (1.1 + i * 0.25); J['sh' + n].g.add(s); }
      const cuff = part(new THREE.CylinderGeometry(0.09, 0.12, 0.16, 6), gold, 0.3); cuff.position.y = -0.36; J['el' + n].g.add(cuff);
      const hand = part(new THREE.BoxGeometry(0.1, 0.16, 0.06), bone, 0.3); hand.position.y = -0.08; J['wr' + n].g.add(hand); }
    const mantle = part(new THREE.CylinderGeometry(0.22, 0.48, 0.22, 10, 1, true), sea, 0.6); mantle.position.y = 0.5; J.chest.g.add(mantle);
    // the head: a long gaunt face, eyes of light, hair and beard of weed floating, and the crown
    const face = part(new THREE.CylinderGeometry(0.15, 0.1, 0.34, 7), bone, 0.6); face.position.y = 0.16; J.head.g.add(face);
    const brow = part(new THREE.BoxGeometry(0.3, 0.06, 0.2), bone, 0.4); brow.position.set(0, 0.26, 0.04); J.head.g.add(brow);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.04), S.gfx.glow('#9fe8ff')); visor.position.set(0, 0.2, 0.15); J.head.g.add(visor); R.glow(visor, { hot: '#ffffff' });
    for (const sd of [-1, 1]) { const e = S.gfx.glowSprite('#9fe8ff', 0.28, 0.9); e.position.set(sd * 0.06, 0.2, 0.17); J.head.g.add(e); R.glow(e, { scale: 1 }); }
    for (const [x, z, n, y] of [[0, 0.1, 4, 0.02], [-0.06, 0.08, 3, 0.04], [0.06, 0.08, 3, 0.04], [-0.12, -0.08, 5, 0.3], [0.12, -0.08, 5, 0.3], [0, -0.14, 5, 0.32]]) {
      const links = B.chain(J.head.g, n, 0.13, () => { const s = M(new THREE.BoxGeometry(0.05, 0.15, 0.02), weed, { inkW: 0.3 }); s.position.y = -0.07; return s; }, x, y, z); R.dangle(J.head.g, links, { gain: 0.07, k: 14, c: 2.2, max: 1.0, lag: 0.7, sway: 0.18, back: z < 0 ? 0.25 : -0.05 }); }
    const crown = new THREE.Group(); crown.position.set(0, 0.36, 0); J.head.g.add(crown);
    const band = part(new THREE.TorusGeometry(0.19, 0.035, 6, 16), '#c8a050', 0.3); band.rotation.x = Math.PI / 2; crown.add(band);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, t = part(new THREE.ConeGeometry(0.03, 0.18, 4), '#c8a050', 0.2); t.position.set(Math.sin(a) * 0.19, 0.08, Math.cos(a) * 0.19); crown.add(t); }
    const gems = [0, 1, 2].map(i => { const a = (i - 1) * 0.9, gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), S.gfx.glow('#9fe8ff')); gm.position.set(Math.sin(a) * 0.2, 0.05, Math.cos(a) * 0.2); crown.add(gm); const gs = S.gfx.glowSprite('#9fe8ff', 0.4, 0.7); gm.add(gs); return gm; });
    // the trident: a staff when he walks, a hammer of sea when he brings it down
    const tri = new THREE.Group(); tri.position.y = -0.08; J.wrR.g.add(tri);
    { const shaft = part(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 6), gold, 0.4); shaft.position.y = 0.35; tri.add(shaft);
      for (const x of [-0.13, 0, 0.13]) { const pr = new THREE.Mesh(new THREE.ConeGeometry(0.035, x ? 0.34 : 0.44, 4), S.gfx.glow('#9fe8ff', 0.9)); pr.position.set(x, 1.62 + (x ? 0 : 0.05), 0); tri.add(pr); R.glow(pr, { hot: '#ffffff' }); }
      const bar = part(new THREE.BoxGeometry(0.32, 0.05, 0.05), gold, 0.3); bar.position.y = 1.47; tri.add(bar);
      const tg = S.gfx.glowSprite('#6ac8e8', 0.9, 0.4); tg.position.y = 1.62; tri.add(tg); R.glow(tg, { scale: 0.7, pulse: 0.6 }); }
    // the sea he gathers in the left hand before he throws it
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), S.gfx.glow('#6ab8e8', 0.85)); orb.position.y = -0.2; J.wrL.g.add(orb); orb.scale.setScalar(0.01);
    const bub = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 14), new THREE.MeshBasicMaterial({ color: '#6ab8e8', transparent: true, opacity: 0.3, depthWrite: false, fog: false })); bub.position.y = 1.1; g.add(bub); bub.visible = false;
    const sh = S.gfx.blob(0.6); sh.position.y = 0.03; g.add(sh);
    R.rest('shR', -0.3, 0, 0.12).rest('elR', -1.0, 0, 0).rest('wrR', 0.95, 0, 0).rest('shL', 0.05, 0, -0.2).rest('elL', -0.4, 0, 0).rest('chest', 0.1, 0, 0).rest('head', 0.12, 0, 0);
    R.begin(); R.update(0.016, {}); g.scale.setScalar(2.0);
    g.userData = { body: R.body, arm: J.shR.g, legs: [J.thL.g, J.thR.g], visor, gems, bubble: bub, orb, trident: tri, R }; return g;
  }
  Vt.callerModel = callerModel;
  function spawn(kind, x, z) {
    if (kind === 'gull') { let gx = x, gz = z; const w = S.roofs.spawn(0, z, { y: () => 0, clamp: (xx, zz) => { if (!Vt.blocked(xx, zz)) { gx = xx; gz = zz; } return [gx, gz]; },   /* a wall holds it where it was (it used to send it all the way back to where it first stood) */ foes: () => Vt.foes }, x); w.vault = true; return w; }
    if (kind === 'tidecaller') return callerSpawn(x, z);
    const big = kind === 'captain', g = wardenModel(big); S.gfx.scene.add(g);
    const hp = big ? 14 : 5, w = { id: 'w' + A().wolves.length, kind: big ? 'captain' : 'drowned', mod: Vt, g, pos: V(x, 0, z), yaw: Math.PI, hp, maxHp: hp, state: 'rise', t: 0, st: 0, aggro: true, aimY: big ? 1.7 : 1.2, size: big ? 1.4 : 1, h: big ? 2.6 : 1.9, vault: true, guard: true, boss: big, name: big ? 'THE WARDEN CAPTAIN' : null };
    S.fx.burst(V(x, 0.3, z), ['#4ab8d8', '#9fe8ff', '#ffffff'], 24, 3, 0.3, { up: 2, life: 0.8, grav: 4 }); S.audio.sfx('ashRise'); if (big) S.ui.boss(w);
    A().wolves.push(w); return w;
  }
  Vt.spawn = spawn;
  Vt.updateFoe = function (w, dt) {
    if (w.kind === 'tidecaller') return callerUpdate(w, dt);
    const p = A().player, g = w.g, U = g.userData, R = U.R, B = S.brig; w.t += dt; const el = w.t - w.st; w.parryWin = false;
    const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 0.01, face = Math.atan2(dx, dz), big = w.kind === 'captain', reach = big ? 2.6 : 1.9, sc = big ? 1.45 : 1, wu = (big ? 0.9 : 0.75) * S.diff().windup, coil = (big ? 1.05 : 0.9) * S.diff().windup, sweep = big ? 3.4 : 2.7;
    const ground = () => w.tide ? S.tide.height(w.pos.x, w.pos.z) : 0;
    let tell = 0, breath = 0.4; R.begin();
    if (w.state === 'dead') {   // the sea goes out of it: to its knees, forward, and down into the floor
      const k = B.ease.anticip(Math.min(1, el / 0.45)), k2 = S.clamp((el - 0.4) / 0.4, 0, 1); R.rootY = -0.42 * k; R.set('thL', -0.15 * k, 0, 0).set('knL', 1.6 * k, 0, 0).set('thR', -0.1 * k, 0, 0).set('knR', 1.6 * k, 0, 0).set('anL', 1.3 * k, 0, 0).set('anR', 1.3 * k, 0, 0).set('chest', 0.6 * k, 0, 0.1 * k).set('head', 0.5 * k, 0, 0.3 * k).set('shL', -0.2 * k, 0, -0.4 * k).set('elL', -0.5 * k, 0, 0).set('shR', -0.35 * k, 0, 0.35 * k).set('elR', -0.3 * k, 0, 0).set('wrR', -0.75 - 0.85 * k, 0, 0);
      g.scale.setScalar(sc * (1 - k2 * 0.8)); g.position.y = ground() - k2 * 0.8; R.tell(0); R.update(dt, { breath: 0 }); if (Math.random() < 0.5) S.fx.mote(V(w.pos.x, 0.5, w.pos.z), '#9fe8ff', 0.3, 0.6); if (el > 0.8 && !w.gone) { w.gone = true; S.gfx.scene.remove(g); } return; }
    if (w.state === 'fall') {   // washed off into the sea, arms thrown up
      g.position.y -= dt * 9; g.rotation.x += dt * 2; R.set('shL', -2.8, 0, -0.4).set('shR', -2.6, 0, 0.5).set('elL', -0.3, 0, 0).set('elR', -0.3, 0, 0).set('chest', -0.3, 0, 0).set('head', -0.5, 0, 0).set('thL', -0.6, 0, 0).set('knL', 1.0, 0, 0); R.update(dt, {});
      if (el > 0.8) { w.dead = true; w.gone = true; S.gfx.scene.remove(g); S.audio.sfx('thud'); } return; }
    let sp = 0;
    if (w.state === 'rise') {   // up out of the floor like something surfacing: slumped, then it lifts its head
      const k = Math.min(1, el / 0.8); g.position.y = ground() - 1.6 + k * 1.6; R.set('chest', 0.5 * (1 - k), 0, 0).set('head', 0.6 * (1 - k), 0, 0).set('shL', 0.1, 0, -0.1).set('elL', -0.3, 0, 0).set('shR', 0.1, 0, 0.1).set('elR', -0.2, 0, 0).set('wrR', -0.2, 0, 0);
      if (el > 0.8) { w.state = 'stalk'; w.st = w.t; R.squash(0.2); } }
    else if (w.state === 'stalk') { w.yaw = S.dampAng(w.yaw, face, 4, dt); if (d > reach - 0.3) sp = big ? 2.0 : 2.3;
      if (d < reach + 0.3 && el > 0.8 && !A().wolves.some(q => q !== w && q.vault && A().attacking(q))) if (reaps(w)) { w.state = 'coil'; w.st = w.t; w.yaw0 = w.yaw; S.fx.warn(w, coil); S.fx.zone(w, coil, sweep, '#ff5a5a'); S.audio.sfx('drag'); } else { w.state = 'windup'; w.st = w.t; S.fx.warn(w, wu); S.audio.sfx('growl'); } }
    else if (w.state === 'windup') {   // the sword back over its shoulder, the shield thrust out, its weight down on the back foot
      w.yaw = S.dampAng(w.yaw, face, 8, dt); const k = B.ease.anticip(el / wu); tell = k;
      R.rootY = -0.12 * k; R.rootZ = -0.08 * k; R.set('chest', -0.18 * k, 0.45 * k, 0).set('spine', 0, 0.2 * k, 0).set('shR', -2.6 * k - 0.25 * (1 - k), 0.2 * k, 0.45 * k + 0.18).set('elR', -0.55 - 0.5 * k, 0, 0).set('wrR', -0.75 + 0.5 * k, 0, 0)
        .set('shL', -0.5 - 0.5 * k, 0.2, -0.15).set('elL', -1.25 + 0.5 * k, 0, 0).set('head', 0.1 * k, -0.3 * k, 0); R.addTo('thR', 0.3 * k, 0, 0); R.addTo('thL', -0.25 * k, 0, 0);
      if (el > wu - 0.25) w.parryWin = true;
      if (el > wu) { w.state = 'swing'; w.st = w.t; w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('swing'); S.fx.slash(V(w.pos.x, g.position.y, w.pos.z), w.yaw, { a0: 0.9, a1: -0.9, tilt: 1.2, r0: 0.4 * sc, r1: reach * 1.05, y: 1.2 * sc, dur: 0.2, col: '#9fe8ff' }); } }
    else if (w.state === 'swing') {   // down and across, a step in behind it; then the long follow-through, and back to guard
      if (el < 0.1) w.parryWin = true; const s = B.ease.snap(Math.min(1, el / 0.18)), back = B.ease.anticip(S.clamp((el - 0.3) / 0.3, 0, 1)), k = s * (1 - back);
      R.rootY = -0.18 * k; R.rootZ = 0.25 * k; R.set('chest', 0.35 * k, -0.35 * k, 0).set('spine', 0, -0.15 * k, 0).set('shR', -2.85 + 2.65 * s + 0.0 * back, -0.25 * k, 0.63 - 0.9 * k).set('elR', -1.05 + 0.85 * s, 0, 0).set('wrR', -0.25 - 0.3 * k, 0, 0)
        .set('shL', -0.5, 0.2, -0.15 - 0.2 * k).set('elL', -1.25, 0, 0).set('head', 0.15 * k, 0.15 * k, 0); R.addTo('thR', -0.45 * k, 0, 0); R.addTo('knR', 0.3 * k, 0, 0); R.addTo('thL', 0.25 * k, 0, 0);
      if (el < 0.2) { w.pos.x += Math.sin(w.yaw) * 5 * dt; w.pos.z += Math.cos(w.yaw) * 5 * dt; }
      if (!w.hitDone && el > 0.12) { w.hitDone = true; R.squash(-0.15); if (d < reach && (dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw)) / d > 0.3 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry') A().hurtPlayer(Math.sin(w.yaw), Math.cos(w.yaw)); }
      if (el > 0.6) { w.state = 'stalk'; w.st = w.t; } }
    // the reaping: for anyone who keeps getting round behind it. It turns its back on her, the shield swung wide, the sword
    // dragged right round behind it along the floor; and then the whole of it comes round once like a gate. Step back off the
    // light, or roll in and turn the blade aside; it takes a long time to get its shield up again after
    else if (w.state === 'coil') { const k = B.ease.anticip(el / (coil * 0.8)); tell = k; w.yaw = w.yaw0 + 1.15 * k;
      R.rootY = -0.2 * k; R.set('chest', 0.3 * k, 0.75 * k, 0).set('spine', 0.1 * k, 0.4 * k, 0).set('head', 0, -0.9 * k, 0).set('shR', -0.5 * k - 0.25 * (1 - k), 0.9 * k, 0.5 * k + 0.18).set('elR', -0.55 + 0.35 * k, 0, 0).set('wrR', -0.75 + 0.1 * k, 0, 0).set('shL', -0.5 - 0.3 * k, 0.2, -0.15 - 0.85 * k).set('elL', -1.25 + 0.8 * k, 0, 0); R.addTo('thL', -0.35 * k, 0, -0.12 * k); R.addTo('thR', 0.3 * k, 0, 0.12 * k); R.addTo('knL', 0.4 * k, 0, 0);
      if (Math.random() < dt * 26) { const a = w.yaw + 1.9 + el; S.fx.mote(V(w.pos.x + Math.sin(a) * sweep * 0.55, g.position.y + 0.12, w.pos.z + Math.cos(a) * sweep * 0.55), '#9fe8ff', 0.16, 0.35); }
      if (el > coil - 0.25) w.parryWin = true;
      if (el > coil) { w.state = 'reap'; w.st = w.t; w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('swing'); S.audio.sfx('whirl'); S.fx.slash(V(w.pos.x, g.position.y, w.pos.z), w.yaw0, { a0: 2.4, a1: 2.4 - Math.PI * 1.98, tilt: 0.06, r0: 0.6 * sc, r1: sweep - 0.1, y: 0.7 * sc, dur: 0.3, col: '#9fe8ff' }); } }
    else if (w.state === 'reap') {   // round it goes, the point of the sword a hand above the floor
      if (el < 0.08) w.parryWin = true; const k = Math.min(1, el / 0.38), turn = S.smooth(k) * Math.PI * 2; w.yaw = w.yaw0 + 1.15 - turn;
      R.rootY = -0.22; R.set('chest', 0.35, -0.5 * k, 0).set('spine', 0, -0.3 * k, 0).set('head', 0.1, 0, 0).set('shR', -1.1, 0.4 - 0.8 * k, 0.75).set('elR', -0.12, 0, 0).set('wrR', -0.9, 0, 0).set('shL', -0.5, 0.2, -1.0).set('elL', -0.5, 0, 0); R.addTo('thL', -0.4, 0, 0); R.addTo('thR', 0.4, 0, 0); R.addTo('knR', 0.4, 0, 0);
      if (Math.random() < dt * 50) { const a = w.yaw + 0.5; S.fx.burst(V(w.pos.x + Math.sin(a) * sweep * 0.8, g.position.y + 0.15, w.pos.z + Math.cos(a) * sweep * 0.8), ['#9fe8ff', '#ffffff'], 2, 2, 0.14, { up: 1.2, life: 0.35, grav: 5 }); }
      if (!w.hitDone && el < 0.36 && A().swept(2.4, -Math.PI * 1.98, el / 0.3, S.angDiff(w.yaw0, face)) && d < sweep && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry' && !p.air) { w.hitDone = true; A().hurtPlayer(dx / d, dz / d, { k: big ? 1.6 : 1.3 }); }
      if (el > 0.42) { w.state = 'spent'; w.st = w.t; R.squash(0.15); } }
    else if (w.state === 'spent') { const k = 1 - S.clamp((el - 0.75) / 0.35, 0, 1); breath = 1;   // leaning on the sword, the shield hanging off its arm
      R.rootY = -0.2 * k; R.set('chest', 0.5 * k, -0.2 * k, 0).set('head', 0.4 * k, 0, 0).set('shR', -0.6 * k - 0.25 * (1 - k), 0, 0.25).set('elR', -0.5, 0, 0).set('wrR', -0.75 * (1 - k) + 0.3 * k, 0, 0).set('shL', -0.5 * (1 - k) + 0.1 * k, 0.2, -0.15).set('elL', -1.25 + 1.0 * k, 0, 0); R.addTo('thL', -0.3 * k, 0, 0); R.addTo('knL', 0.5 * k, 0, 0);
      if (el > 1.1) { w.state = 'stalk'; w.st = w.t; } }
    else if (w.state === 'stuck' || w.state === 'hurt') { A().thrown(w, dt, 6.5, (x, z) => w.tide || Vt.blocked(x, z) ? [x, z] : S.world.resolve(x, z, 0.5));   /* (over an edge, or into the sea: what happens there is settled below) */
      if (w.state === 'stuck') {   // boiled by the ward: the guard drops, it staggers with its arms out and the steam pouring off it
        const sh = Math.sin(w.t * 26) * 0.1; breath = 1; R.rootY = -0.12; R.set('chest', -0.3, sh, sh).set('head', -0.45, sh * 2, 0).set('shL', -0.4, 0, -1.0).set('elL', -0.4, 0, 0).set('shR', -0.4, 0, 1.0).set('elR', -0.4, 0, 0).set('wrR', 0.2, 0, 0); R.addTo('thL', -0.2, 0, 0); tell = 0.5 + sh * 3;
        if (Math.random() < 0.5) S.fx.mote(V(w.pos.x, 1.6 * w.size, w.pos.z), '#ffffff', 0.4, 0.8); }
      else { const k = 1 - B.ease.anticip(el / 0.3); R.set('chest', -0.3 * k, 0, 0).set('head', -0.3 * k, 0, 0).set('shL', -0.2, 0.2, -0.5 * k).set('elL', -1.0, 0, 0); }
      if (el > (w.state === 'stuck' ? 1.6 : 0.3)) { w.state = 'stalk'; w.st = w.t; } }
    if (sp) { w.pos.x += Math.sin(w.yaw) * sp * dt; w.pos.z += Math.cos(w.yaw) * sp * dt; }
    // the tide carries it; past an edge, it is gone into the sea
    for (const s of Vt.streams) if (onStream(s, w.pos.x, w.pos.z)) { w.pos.x += s.dx * 7 * dt; w.pos.z += s.dz * 7 * dt; if (w.state === 'stalk' || w.state === 'windup' || w.state === 'coil') { w.state = 'hurt'; w.st = w.t; S.fx.unwarn(w); } }
    if (w.tide) { if (S.tide.blocked(w.pos.x, w.pos.z)) { if (S.tide.seaAt(w.pos.x, w.pos.z) && S.tide.seaAt(w.pos.x + Math.sign(w.kx || 0) * 0.6, w.pos.z + Math.sign(w.kz || 0) * 0.6) && (w.state === 'hurt' || w.state === 'stuck')) { w.state = 'fall'; w.st = w.t; S.fx.unwarn(w); if (w.boss) S.ui.boss(null); S.audio.sfx('yelp'); return; }
        const back = S.world.resolve(w.pos.x - (w.kx || 0) * dt * 2, w.pos.z - (w.kz || 0) * dt * 2, 0.5); w.pos.x = back[0]; w.pos.z = back[1]; if (S.tide.blocked(w.pos.x, w.pos.z)) { w.pos.x -= Math.sin(w.yaw) * sp * dt * 2; w.pos.z -= Math.cos(w.yaw) * sp * dt * 2; } } }   /* the bay: knocked into the sea, it is gone; otherwise the shore holds it */
    else if (!w.free && Vt.blocked(w.pos.x, w.pos.z)) { const n = Vt.floor, lx = w.pos.x - fx(n), F = FLOORS[n]; if (F.gaps.some(gp => inRect(gp, lx, w.pos.z, -0.2))) { w.state = 'fall'; w.st = w.t; S.fx.unwarn(w); if (w.boss) S.ui.boss(null); S.audio.sfx('yelp'); return; }
      const back = S.world.resolve(w.pos.x, w.pos.z, 0.5); w.pos.x = back[0]; w.pos.z = back[1]; }
    if (w.tide && w.state !== 'rise') g.position.y = S.tide.height(w.pos.x, w.pos.z); g.position.set(w.pos.x, g.position.y, w.pos.z); g.rotation.y = w.yaw;
    if (Math.random() < dt * 1.5) S.fx.mote(V(w.pos.x + (Math.random() - 0.5) * 0.5 * sc, g.position.y + 0.9 * sc, w.pos.z + (Math.random() - 0.5) * 0.5 * sc), '#9fe8ff', 0.15, 0.7);   // it drips
    w.warned = w.state === 'windup' || w.state === 'coil';
    R.tell(tell); R.update(dt, { speed: sp, stride: 1.1, full: 2.4, look: w.state === 'stalk' || w.state === 'windup' ? V(p.pos.x, p.pos.y + 1.2, p.pos.z) : null, lookMax: 0.6, breath, heavy: 1.3, armSwing: 0.1 });
  };

  // ---------------------------------------------------------------- the Tidecaller: the first Lord of the Tide, two hundred years drowned in his own house
  // Three stages. 1: he calls up wardens and hides in the sea while they stand. 2: the walls fall away; glass gulls; he
  // throws the sea at her (a ring where it will land). 3: he kneels at the throne in a shell of water no blade reaches,
  // three lights in his crown for her bow; when the last goes out, the one beside her ends it.
  function callerSpawn(x, z) {
    const g = callerModel(); S.gfx.scene.add(g);
    const w = { id: 'w' + A().wolves.length, kind: 'tidecaller', mod: Vt, g, pos: V(x, 0, z), yaw: Math.PI, hp: 30, maxHp: 30, state: 'rise', t: 0, st: 0, aggro: true, aimY: 3.6, size: 2, h: 4.4, vault: true, boss: true, name: 'THE TIDECALLER', stage: 1, orbs: [], gems: 3, shield: false, orbT: 2 };
    S.fx.burst(V(x, 0.3, z), ['#4ab8d8', '#9fe8ff', '#ffffff'], 60, 5, 0.4, { up: 4, life: 1.2, grav: 4 }); S.audio.sfx('ashRise'); S.cam.shake(0.8); S.ui.boss(w); A().wolves.push(w);
    S.ui.area('THE TIDECALLER', 'Once the first Lord of the Tide'); return w;
  }
  function callerSummon(w) {
    const n = Vt.floor, X = fx(n);
    if (w.stage === 1) { for (const sx of [-6, 6]) Vt.foes.push(spawn('warden', X + sx, 18)); S.ui.tip('He hides in the sea while his wardens stand. Bring them down first.', 5000); }
    else if (w.stage === 2) { const B = Vt.built[n]; for (const m of (B.walls.throne || [])) m.visible = false; S.cam.shake(1); S.audio.sfx('rumble');
      for (const [sx, sz] of [[-7, 14], [7, 14], [0, 12]]) spawn('gull', X + sx, sz); S.ui.toast('The walls fall away. There is nothing round them now but cloud.'); S.ui.tip('He throws the sea: get out of the ring before it lands.', 5000); }
    else { S.ui.tip('Nothing cuts through his shell of sea. Three lights in his crown: the bow.', 6000); }
  }
  function callerUpdate(w, dt) {
    const p = A().player, g = w.g, U = g.userData, R = U.R, B = S.brig, X = fx(Vt.floor); w.t += dt; const el = w.t - w.st; w.parryWin = false;
    const dx = p.pos.x - w.pos.x, dz = p.pos.z - w.pos.z, d = Math.hypot(dx, dz) || 0.01, face = Math.atan2(dx, dz), reach = 3.4;
    const minions = Vt.foes.filter(q => q !== w && !q.dead);
    w.shield = w.state === 'kneel' || (w.stage === 1 && minions.length > 0) || w.state === 'call';
    U.bubble.visible = w.shield && !w.dead; U.bubble.material.opacity = 0.22 + 0.08 * Math.sin(w.t * 4); U.bubble.scale.setScalar(1 + Math.sin(w.t * 2.3) * 0.03);
    U.gems.forEach((gm, i) => { gm.visible = i < w.gems; gm.material.color.set(w.stage === 3 ? '#ffffff' : '#9fe8ff'); });
    // the sea he throws
    for (const o of w.orbs) { o.t += dt; const k = Math.min(1, o.t / o.dur); o.m.position.set(S.lerp(o.x0, o.x, k), S.lerp(o.y0, 0.4, k) + Math.sin(k * Math.PI) * 5, S.lerp(o.z0, o.z, k)); o.ring.scale.setScalar(0.3 + k * 0.7); o.ring.material.opacity = 0.3 + k * 0.5;
      if (k >= 1 && !o.done) { o.done = true; S.fx.burst(V(o.x, 0.4, o.z), ['#4ab8d8', '#9fe8ff', '#ffffff'], 30, 4, 0.3, { up: 3, life: 0.7, grav: 6 }); S.fx.shockwave && S.fx.shockwave(V(o.x, 0.05, o.z), '#9fe8ff', 2.0, 0.4); S.audio.sfx('thud'); S.gfx.scene.remove(o.m); S.gfx.scene.remove(o.ring);
        const pd = Math.hypot(p.pos.x - o.x, p.pos.z - o.z); if (pd < 1.8 && p.inv <= 0 && p.state !== 'roll') A().hurtPlayer((p.pos.x - o.x) / (pd || 1), (p.pos.z - o.z) / (pd || 1)); } }
    w.orbs = w.orbs.filter(o => !o.done);
    let tell = 0, breath = 0.5, look = V(p.pos.x, p.pos.y + 1.4, p.pos.z), busy = false; R.begin();
    const low = w.state === 'kneel' || w.state === 'end' || w.state === 'dead' ? 1 : 0; for (const d of R.robe) d.back = S.damp(d.back, 0.06 + 0.95 * low, 5, dt);   // kneeling, the robe pools round him
    const kneel = k => { R.rootY = -0.45 * k; R.set('thL', -1.25 * k, 0, 0).set('knL', 1.45 * k, 0, 0).set('anL', -0.2 * k, 0, 0).set('thR', 0.15 * k, 0, 0).set('knR', 1.55 * k, 0, 0).set('anR', 1.2 * k, 0, 0); };
    if (w.state === 'dead') {   // down on his knees, the trident gone from his hand, bowed over, and the sea runs out of him
      const k = B.ease.anticip(Math.min(1, el / 0.6)); kneel(k); R.set('chest', 0.7 * k, 0, 0).set('head', 0.5 * k, 0, 0).set('shL', -0.55 * k, 0, -0.3).set('shR', -0.55 * k, 0, 0.3).set('elL', -0.7 * k, 0, 0).set('elR', -0.7 * k, 0, 0).set('wrR', 0, 0, 0); U.trident.visible = el < 0.3;
      const k2 = Math.min(1, el / 1.6); g.scale.setScalar(2.0 * (1 - k2 * 0.85)); g.position.y = -k2 * 1.2; R.tell(0); R.update(dt, { breath: 0 }); if (Math.random() < 0.8) S.fx.mote(V(w.pos.x, 1 + Math.random() * 3, w.pos.z), '#9fe8ff', 0.4, 0.8); if (el > 1.6 && !w.gone) { w.gone = true; S.gfx.scene.remove(g); } return; }
    if (w.state === 'end') {   // the last light out: he sags on his knees, the trident across them, and lifts his face once
      const k = B.ease.anticip(Math.min(1, el / 1.2)); kneel(1); R.set('chest', 0.45 + 0.1 * k, 0, 0).set('head', 0.55 - 0.7 * B.ease.anticip(S.clamp((el - 1.4) / 1.2, 0, 1)), 0, 0).set('shR', -0.5, 0, 0.2).set('elR', -1.2, 0, 0).set('wrR', 0.2, 0, 1.4).set('shL', -0.4, 0, -0.2).set('elL', -1.2, 0, 0);
      R.tell(0); R.update(dt, { breath: 0.3 }); return; }
    let sp = 0;
    if ((w.stage >= 2) && w.state !== 'call' && w.state !== 'rise') { w.orbT -= dt; if (w.orbT <= 0) { w.orbT = w.stage === 3 ? 2.2 : 3.0; throwOrb(w, p); } }
    if (w.state === 'rise') {   // up out of the sea floor: bowed, arms hanging, then the head lifting and the arms opening
      const k = Math.min(1, el / 1.4); g.position.y = -4 + k * 4; const o = B.ease.anticip(S.clamp((el - 0.8) / 0.6, 0, 1)); R.set('chest', 0.6 * (1 - o), 0, 0).set('head', 0.6 - 1.0 * o, 0, 0).set('shL', -0.3 * o, 0, -0.2 - 0.9 * o).set('shR', -0.3 * o, 0, 0.2 + 0.4 * o).set('elL', -0.3, 0, 0);
      if (el > 1.4) { g.position.y = 0; w.state = 'call'; w.st = w.t; } }
    else if (w.state === 'call') {   // both arms up, the trident high, his head back: the sea answers
      w.yaw = S.dampAng(w.yaw, face, 3, dt); const k = B.ease.over(Math.min(1, el / 0.5)), dn = B.ease.anticip(S.clamp((el - 1.1) / 0.3, 0, 1)), u = k * (1 - dn); busy = true; tell = u * (0.6 + Math.sin(w.t * 20) * 0.3); breath = 1; look = null;
      R.rootY = 0.05 * u; R.set('chest', -0.3 * u, 0, 0).set('head', -0.5 * u, 0, 0).set('shR', -2.9 * u - 0.3 * (1 - u), 0, 0.3 * u).set('elR', -1.0 + 0.85 * u, 0, 0).set('wrR', 0.95 - 0.8 * u, 0, 0).set('shL', -2.7 * u, 0, -0.5 * u).set('elL', -0.4 + 0.2 * u, 0, 0);
      if (!w.called) { w.called = w.stage; callerSummon(w); S.audio.sfx('howl'); }
      if (el > 1.4) { w.state = w.stage === 3 ? 'kneel' : 'stalk'; w.st = w.t; } }
    else if (w.state === 'kneel') {   // he kneels at the throne in his shell of sea, the trident planted, head bowed: the crown is all that shows
      const tx = X, tz = 29; w.pos.x = S.damp(w.pos.x, tx, 2, dt); w.pos.z = S.damp(w.pos.z, tz, 2, dt); w.yaw = S.dampAng(w.yaw, face, 2, dt); const k = B.ease.anticip(Math.min(1, el / 0.8)); kneel(k);
      R.set('chest', 0.35 * k, 0, 0).set('head', 0.25 * k, 0, 0).set('shR', -0.7 * k - 0.3 * (1 - k), 0, 0.15).set('elR', -1.0 + 0.2 * k, 0, 0).set('wrR', 0.95, 0, 0).set('shL', -0.5 * k, 0, -0.1).set('elL', -1.3 * k, 0, 0); breath = 0.8; look = V(p.pos.x, p.pos.y + 4, p.pos.z); }
    else if (w.state === 'stalk') { w.yaw = S.dampAng(w.yaw, face, 3, dt); if (!w.shield && d > reach - 0.4) sp = 2.2; if (w.shield && d < 6) sp = -1.2;
      if (!w.shield && d < reach + 0.3 && el > 1.0) { w.state = 'windup'; w.st = w.t; S.fx.warn(w, 1.0); S.audio.sfx('growl'); } }
    else if (w.state === 'windup') {   // the trident up in both hands, high over his head, his whole height stretched behind it
      const wu = 1.0 * S.diff().windup; w.yaw = S.dampAng(w.yaw, face, 6, dt); const k = B.ease.anticip(el / wu); tell = k; busy = true;
      R.rootY = 0.06 * k; R.set('chest', -0.32 * k + 0.1 * (1 - k), 0, 0).set('head', -0.15 * k, 0, 0).set('shR', -0.3 - 2.55 * k, 0, 0.12).set('elR', -1.0 + 0.4 * k, 0, 0).set('wrR', 0.95 + 0.6 * k, 0, 0).set('shL', -2.75 * k, 0, 0.1 * k).set('elL', -0.4 - 0.4 * k, 0, 0); R.addTo('thL', -0.2 * k, 0, 0); R.addTo('thR', 0.2 * k, 0, 0);
      if (el > wu - 0.25) w.parryWin = true;
      if (el > wu) { w.state = 'swing'; w.st = w.t; w.hitDone = false; S.fx.unwarn(w); S.audio.sfx('swing'); } }
    else if (w.state === 'swing') {   // brought down like a hammer; the sea bursts out of the floor where it lands
      if (el < 0.1) w.parryWin = true; const s = B.ease.snap(Math.min(1, el / 0.2)), back = B.ease.anticip(S.clamp((el - 0.4) / 0.4, 0, 1)), k = s * (1 - back); busy = true;
      R.rootY = -0.28 * k; R.rootZ = 0.3 * k; R.set('chest', -0.32 + 0.95 * s - 0.6 * back, 0, 0).set('head', 0.2 * k, 0, 0).set('shR', -2.85 + 2.0 * s + 0.0 * back, 0, 0.12).set('elR', -0.6 + 0.3 * s, 0, 0).set('wrR', 1.55 - 0.5 * s, 0, 0).set('shL', -2.75 + 1.9 * s, 0, 0.1).set('elL', -0.8, 0, 0); R.addTo('thL', -0.5 * k, 0, 0); R.addTo('knL', 0.3 * k, 0, 0); R.addTo('thR', 0.3 * k, 0, 0);
      if (!w.hitDone && el > 0.14) { w.hitDone = true; S.cam.shake(0.4); R.squash(-0.2); const hx = w.pos.x + Math.sin(w.yaw) * 2.6, hz = w.pos.z + Math.cos(w.yaw) * 2.6; S.fx.burst(V(hx, 0.3, hz), ['#4ab8d8', '#9fe8ff', '#ffffff'], 26, 4, 0.3, { up: 4, life: 0.7, grav: 7 }); S.fx.shockwave && S.fx.shockwave(V(hx, 0.05, hz), '#9fe8ff', 2.4, 0.45);
        if (d < reach && (dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw)) / d > 0.2 && p.inv <= 0 && p.state !== 'roll' && p.state !== 'parry') A().hurtPlayer(Math.sin(w.yaw), Math.cos(w.yaw)); }
      if (el > 0.8) { w.state = 'stalk'; w.st = w.t; } }
    else if (w.state === 'stuck' || w.state === 'hurt') { w.pos.x += (w.kx || 0) * dt; w.pos.z += (w.kz || 0) * dt; w.kx = (w.kx || 0) * 0.85; w.kz = (w.kz || 0) * 0.85;
      if (w.state === 'stuck') { const sh = Math.sin(w.t * 24) * 0.08; breath = 1; tell = 0.4; R.rootY = -0.15; R.set('chest', -0.35, sh, sh).set('head', -0.5, sh * 2, 0).set('shL', -0.6, 0, -1.1).set('elL', -0.5, 0, 0).set('shR', -0.5, 0, 0.6).set('elR', -0.6, 0, 0); R.addTo('thR', -0.25, 0, 0);
        if (Math.random() < 0.5) S.fx.mote(V(w.pos.x, 3.4, w.pos.z), '#ffffff', 0.5, 0.8); }
      else { const k = 1 - B.ease.anticip(el / 0.35); R.set('chest', -0.3 * k, 0, 0).set('head', -0.3 * k, 0, 0); }
      if (el > (w.state === 'stuck' ? 1.8 : 0.35)) { w.state = 'stalk'; w.st = w.t; } }
    // the sea in his left hand: gathered, wound back, thrown
    if (w.throwT > 0) { w.throwT -= dt; const k = 1 - w.throwT / 0.7; if (!busy) { const up = B.ease.anticip(S.clamp(k / 0.55, 0, 1)), out = B.ease.snap(S.clamp((k - 0.55) / 0.2, 0, 1)), dn = S.clamp((k - 0.8) / 0.2, 0, 1);
        R.set('shL', -1.2 * up - 1.6 * out * (1 - dn), 0, -0.9 * up + 0.7 * out).set('elL', -1.4 * up + 1.2 * out, 0, 0).set('chest', R.J.chest.tgt.x, 0.35 * up - 0.6 * out * (1 - dn), 0); }
      U.orb.scale.setScalar(Math.max(0.01, k < 0.75 ? k * 1.8 : 0)); } else U.orb.scale.setScalar(0.01);
    if (sp) { w.pos.x += Math.sin(w.yaw) * sp * dt; w.pos.z += Math.cos(w.yaw) * sp * dt; }
    if (Vt.blocked(w.pos.x, w.pos.z)) { const back = S.world.resolve(w.pos.x, w.pos.z, 0.9); w.pos.x = S.clamp(back[0], X - 11.5, X + 11.5); w.pos.z = S.clamp(back[1], 10, 32); }
    g.position.set(w.pos.x, g.position.y, w.pos.z); g.rotation.y = w.yaw;
    R.tell(tell); R.update(dt, { speed: Math.abs(sp), stride: 1.2, full: 2.6, look, lookMax: 0.6, breath, heavy: 1.5, armSwing: 0.2 });
  }
  function throwOrb(w, p) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), S.gfx.glow('#6ab8e8', 0.85)); S.gfx.scene.add(m);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.8, 28), new THREE.MeshBasicMaterial({ color: '#9fe8ff', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, fog: false })); ring.rotation.x = -Math.PI / 2;
    const x = p.pos.x + (p.vx || 0) * 0.4, z = p.pos.z + (p.vz || 0) * 0.4; ring.position.set(x, 0.05, z); S.gfx.scene.add(ring);
    w.orbs.push({ m, ring, x, z, x0: w.pos.x, y0: 4, z0: w.pos.z, t: 0, dur: 1.3 }); S.audio.sfx('swing'); w.throwT = 0.7;
  }
  function callerHurt(w, dmg, nx, nz, o) {
    if (w.dead || w.state === 'rise' || w.state === 'end') return false;
    if (w.state === 'kneel') {
      if (o.arrow && w.gems > 0) { w.gems--; const gm = w.g.userData.gems[w.gems]; const wp = new THREE.Vector3(); gm.getWorldPosition(wp); S.fx.burst(wp, ['#ffffff', '#9fe8ff'], 24, 3, 0.2, { life: 0.6 }); S.audio.sfx('crack'); S.fx.flash(w.g, 0.09);
        w.hp = Math.max(1, Math.round(10 * w.gems / 3)); S.ui.boss(w); S.ui.toast('A light in his crown goes out · ' + (3 - w.gems) + ' of 3');
        if (w.gems === 0) { w.state = 'end'; w.st = w.t; for (const q of Vt.foes) if (q !== w && !q.dead) { q.dead = true; q.state = 'dead'; q.st = q.t; } S.story.vaultCallerEnd && S.story.vaultCallerEnd(w); } return true; }
      S.audio.sfx('clang'); S.fx.burst(V(w.pos.x - nx * 1.2, 1.6, w.pos.z - nz * 1.2), ['#9fe8ff', '#ffffff'], 10, 3, 0.15, { life: 0.3 }); return false; }
    if (w.shield) { S.audio.sfx('clang'); S.fx.burst(V(w.pos.x - nx * 1.3, 1.6, w.pos.z - nz * 1.3), ['#9fe8ff', '#ffffff'], 10, 3, 0.15, { life: 0.3 }); return false; }
    if (o.ward) { w.state = 'stuck'; w.st = w.t; dmg = Math.max(dmg, 2); }
    w.g.userData.R.flinch(nx, nz, 0.6);
    w.hp -= dmg; S.fx.flash(w.g, 0.09); S.audio.sfx('hit'); S.fx.burst(V(w.pos.x, 2.4, w.pos.z), ['#4ab8d8', '#9fe8ff', '#ffffff'], 14, 3, 0.25, { life: 0.4 }); S.ui.boss(w);
    if (w.stage === 1 && w.hp <= 20) { w.hp = 20; w.stage = 2; w.state = 'call'; w.st = w.t; w.called = 0; S.fx.unwarn(w); S.ui.boss(w); return true; }
    if (w.stage === 2 && w.hp <= 10) { w.hp = 10; w.stage = 3; w.state = 'call'; w.st = w.t; w.called = 0; S.fx.unwarn(w); S.ui.boss(w); return true; }
    if (w.state !== 'stuck' && w.state !== 'windup' && w.state !== 'swing') { w.state = 'hurt'; w.st = w.t; } w.kx = nx * 1.5; w.kz = nz * 1.5; return true;
  }
  Vt.callerDie = function (w) { w.dead = true; w.state = 'dead'; w.st = w.t; w.hp = 0; S.fx.unwarn(w); S.ui.boss(null); S.audio.sfx('crumble'); S.fx.slow(0.25, 1.0); S.cam.shake(1.2); if (S.cam.lock === w) S.cam.lock = null; for (const o of w.orbs) { S.gfx.scene.remove(o.m); S.gfx.scene.remove(o.ring); } w.orbs = []; };
  // which blow it is going to be: the reaping for someone who has got round it, and otherwise every third
  function reaps(w) {
    if (w.next) { const n = w.next; w.next = null; return n === 'reap'; } const p = A().player, off = Math.abs(S.angDiff(w.yaw, Math.atan2(p.pos.x - w.pos.x, p.pos.z - w.pos.z)));
    if (off > 0.95) return true; return (w.turnN = (w.turnN || 0) + 1) % 3 === 0; }
  Vt.onParry = function (w, p) { w.state = 'stuck'; w.st = w.t + 0.4; S.fx.unwarn(w); const dx = w.pos.x - p.pos.x, dz = w.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1; w.kx = dx / d * 4; w.kz = dz / d * 4; };
  Vt.hurt = function (w, dmg, nx, nz, o) {
    if (w.kind === 'tidecaller') return callerHurt(w, dmg, nx, nz, o || {});
    o = o || {}; if (w.dead || w.state === 'rise' || w.state === 'fall') return false;
    const front = -(nx * Math.sin(w.yaw) + nz * Math.cos(w.yaw)) > 0.35;
    if (front && w.state !== 'stuck' && w.state !== 'hurt' && w.state !== 'spent' && w.state !== 'reap' && !(w.state === 'coil' && w.t - w.st > 0.3) && !o.ward && !o.ctr && !o.fin) {   // the shield takes it, with a splash: get round it, or boil it with a ward
      S.audio.sfx('clang'); S.fx.burst(V(w.pos.x + Math.sin(w.yaw) * 0.6, 1.2 * w.size, w.pos.z + Math.cos(w.yaw) * 0.6), ['#9fe8ff', '#ffffff'], 10, 3, 0.15, { life: 0.3 });
      if (!Vt.toldShield) { Vt.toldShield = 1; S.ui.tip('Its shield takes cuts from the front. Get round it, or {paint} a ward in its way to boil it.', 5500); } return false; }
    if (o.ward) { w.state = 'stuck'; w.st = w.t; dmg = Math.max(dmg, 2); }
    if (w.g.userData.R) w.g.userData.R.flinch(nx, nz, 0.8 * S.clamp((o.kb || 5) / 5, 0.8, 1.7));
    w.hp -= dmg; S.fx.flash(w.g, 0.09); if (!o.kb) S.audio.sfx('hit'); S.fx.burst(V(w.pos.x, 1.1 * w.size, w.pos.z), ['#4ab8d8', '#9fe8ff', '#ffffff'], 12, 3, 0.2, { life: 0.4 });
    if (w.boss) S.ui.boss(w);
    if (w.hp <= 0) { w.dead = true; w.state = 'dead'; w.st = w.t; S.fx.unwarn(w); S.audio.sfx('crumble'); if (S.cam.lock === w) S.cam.lock = null; if (w.boss) { S.ui.boss(null); S.fx.slow(0.25, 0.8); S.cam.shake(1); } return true; }
    if (w.state !== 'stuck' && !(w.boss && w.state === 'coil')) { w.state = 'hurt'; w.st = w.t; S.fx.unwarn(w); } w.struck = null; { const kb = (w.boss ? 2.2 : 3.4) * (o.kb || 5) / 5; w.kx = nx * kb; w.kz = nz * kb; } return true;   // thrown as hard as the blow; the captain is not stopped once it has begun to turn
  };

  // ---------------------------------------------------------------- the Tide paint: a moving stroke of sea-light along the ground
  function onStream(s, x, z) { const rx = x - s.x, rz = z - s.z, a = rx * s.dx + rz * s.dz, b = rx * -s.dz + rz * s.dx; return a > 0 && a < s.len && Math.abs(b) < 0.9; }
  Vt.paintTide = function (p) {
    const dx = Math.sin(p.yaw), dz = Math.cos(p.yaw), len = 8, s = { x: p.pos.x - dx * 0.5, z: p.pos.z - dz * 0.5, dx, dz, len, t: 0, life: 5 };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, len, 1, 16), new THREE.MeshBasicMaterial({ color: '#6ab8e8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, p.yaw, 0); m.position.set(s.x + dx * len / 2, (p.pos.y || 0) + 0.05, s.z + dz * len / 2); S.gfx.scene.add(m); s.m = m; Vt.streams.push(s);
    S.audio.sfx('ward'); S.fx.burst(V(p.pos.x, p.pos.y + 0.3, p.pos.z), ['#6ab8e8', '#ffffff', '#9fe8ff'], 18, 3, 0.2, { life: 0.5 });
    // a dry channel it runs through fills, and its stones come up
    const n = Vt.floor, F = FLOORS[n]; if (F) for (const d of F.doors) if (d.lock === 'tide' && !flag('opened', d.id)) { for (let k = 0; k <= 16; k++) { const x = s.x + dx * len * k / 16 - fx(n), z = s.z + dz * len * k / 16; if (Math.hypot(x - d.spot[0], z - d.spot[1]) < 1.8) { openAnim(n, d); S.ui.toast('The wheel turns, and the door turns with it.'); Vt.thingsFor(n); break; } } }
    if (F) for (const g of F.gaps) if (g.tide && !flag('filled', g.id)) { for (let k = 0; k <= 16; k++) { const x = s.x + dx * len * k / 16, z = s.z + dz * len * k / 16; if (inRect(g, x - fx(n), z, -0.3)) { setFlag('filled', g.id); gapLook(n, g); S.audio.sfx('rumble'); S.ui.toast('The channel fills; the stones rise.'); S.story.spark && S.story.spark('vault:fill:' + g.id); break; } } }
  };
  const fm = new THREE.Matrix4(), fq = new THREE.Quaternion(), fe = new THREE.Euler(), fp = new THREE.Vector3(), f1 = new THREE.Vector3(1, 1, 1);
  function fishTick() { const B = Vt.built[Vt.floor], t = S.now || 0; for (const f of (B && B.fish) || []) { for (let i = 0; i < 14; i++) { const a = t * f.sp + f.ph + i * 0.17 + S.rnd(i) * 0.25, r = f.r + Math.sin(i * 2.1 + t * 0.5) * 0.5;
      fp.set(f.x + Math.sin(a) * r, 4.4 + Math.sin(a * 2 + i) * 0.35 + S.rnd(i + 9) * 0.7, f.z + Math.cos(a) * r); fe.set(0, a + Math.PI / 2 + Math.sin(t * 9 + i) * 0.16, 0); f.im.setMatrixAt(i, fm.compose(fp, fq.setFromEuler(fe), f1)); } f.im.instanceMatrix.needsUpdate = true; } }
  Vt.tick = function (dt) {
    if (!Vt.active) return; const p = A().player; fishTick();
    for (const s of Vt.streams) { s.t += dt; const k = s.t < 0.3 ? s.t / 0.3 : s.t > s.life - 0.8 ? Math.max(0, (s.life - s.t) / 0.8) : 1; s.m.material.opacity = 0.55 * k; s.m.material.color.setHSL(0.55, 0.7, 0.55 + Math.sin(S.now * 6) * 0.06);
      if (Math.random() < dt * 30) S.fx.mote(V(s.x + s.dx * Math.random() * s.len, 0.15, s.z + s.dz * Math.random() * s.len), '#9fe8ff', 0.15, 0.6);
      if (p.control && !p.air && onStream(s, p.pos.x, p.pos.z)) { const nx = p.pos.x + s.dx * 7 * dt, nz = p.pos.z + s.dz * 7 * dt; if (!Vt.blocked(nx, nz)) { p.pos.x = nx; p.pos.z = nz; } } }   // she rides it
    for (const s of Vt.streams.filter(q => q.t >= q.life)) S.gfx.scene.remove(s.m); Vt.streams = Vt.streams.filter(q => q.t < q.life);
    for (const m of Vt.curtains || []) { m.material.opacity = 0.42 + 0.12 * Math.sin(S.now * 3); if (Math.random() < dt * 8) S.fx.mote(V(m.position.x + (Math.random() - 0.5) * 2, 3.2, m.position.z), '#9fe8ff', 0.3, 0.7); }
    fightTick();
  };

  // ---------------------------------------------------------------- the paint palette: Ward, and whatever she has found
  const P = S.paint = { list: ['ward'], i: 0 };
  P.load = () => { P.list = ['ward'].concat(has('tide') ? ['tide'] : []); P.i = Math.min(P.i, P.list.length - 1); P.show(); };
  P.learn = k => { if (!P.list.includes(k)) P.list.push(k); P.i = P.list.indexOf(k); P.show(); };
  P.current = () => P.list[P.i] || 'ward';
  P.cycle = d => { if (P.list.length < 2) return false; P.i = (P.i + d + P.list.length) % P.list.length; S.audio.sfx('ui'); P.show(); S.ui.toast((P.current() === 'tide' ? 'TIDE' : 'WARD') + ' paint'); return true; };
  P.show = () => { const b = document.querySelector('#touch .btn[data-act="paint"] .bl'); if (b) b.textContent = P.current() === 'tide' ? 'TIDE' : 'PAINT'; document.body.classList.toggle('paint-tide', P.current() === 'tide'); document.body.classList.toggle('paint-many', P.list.length > 1); };
  P.cast = p => { if (P.current() === 'tide') Vt.paintTide(p); else S.ash.paintWard(p); };
})(window.SH);
