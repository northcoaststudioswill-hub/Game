/* DRESSING: the small things that make a place lived in: props, gardens, village squares and house yards.

     { "type": "decor", "kind": "well", "at": [x, z], "yaw": 0, "seed": 3 }
     { "type": "garden", "area": [x0, z0, x1, z1], "kind": "flowers" | "vegetables" | "orchard" | "herbs", "fence": true }
     { "type": "square", "area": [x0, z0, x1, z1], "middle": "fountain" | "well" | "statue", "stalls": 3 }
     houses take "yard": true (barrels, a woodpile, planters, hay ... by the house's style, beside the walls, off the door)

   Decor kinds (kit.decorKinds()): well, barrel, barrels, crates, haybale, hay, woodpile, cart, stall, planter,
   flowerbed, vegpatch, scarecrow, campfire, tent, picnic, fountain, statue, trough, beehive, mailbox, birdbath, pond,
   sack, anvil, lantern, bush-pot. Each is one small mesh in its own colours (seeded), solid where it stands up
   (she can climb onto barrels, crates and carts); beds, patches and ponds are walkable. A garden lays out beds and
   rows with a path through the middle (and a fence with a gate, kits/links); an orchard plants fruit trees
   (kits/nature). A square paves the ground and puts a fountain, well or statue in the middle, market stalls, benches
   and lamps round it.
   Using them (E / USE): rest by a campfire (full health, she comes back there), sleep in a tent (till morning, full
   health, saved), drink at a well or fountain (+20), harvest a vegetable patch, pick apples in an orchard, collect
   honey, pick herbs in a herb garden (goods: vegetable, apple, honey, herb; they grow back), cook at a campfire (soup:
   2 vegetables; stew: 2 vegetables + herb; jam: 3 apples; apple pie: 2 apples + honey; better food heals more and
   sells for more), buy at a market stall (a shop with
   its own wares, open 7:00 to 21:00 unless "hours" says; "shop": false for a plain stall), craft at an anvil, read the mail (a few coins). "use": false on a
   piece turns this off; "dressing": { "growSpeed": 2 } in the game file makes crops grow back faster.
   kit.decor(kind, x, z, opts), kit.garden(area, kind), kit.square(area, opts), kit.decorKinds(), kit.dressYard(house). */
GB.module('dressing', { needs: ['render', 'level'], uses: ['materials', 'nature', 'links', 'seats', 'streets', 'interact', 'economy', 'health', 'weather', 'missions', 'hero', 'sound', 'ui'] }, (gb) => {
  const T = THREE, L = gb.level, R = gb.render;
  const MAT = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const GLOW = new T.MeshBasicMaterial({ vertexColors: true });
  const rngOf = (seed) => { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const ground = (x, z) => (L.base ? L.base(x, z) : 0);

  // ---- a shape builder: geometries in their own colours, merged into one mesh
  function shapes() {
    const pos = [], col = [], gpos = [], gcol = [], cpos = [], ccol = [], c = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3();
    let cropOn = false;
    function put(geo, hex, at, rot, scale, glow) {
      const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position;
      e.set((rot && rot[0]) || 0, (rot && rot[1]) || 0, (rot && rot[2]) || 0); q.setFromEuler(e);
      m.compose(v.set(at[0], at[1], at[2]), q, new T.Vector3(...(scale || [1, 1, 1])));
      c.set(hex); const p = new T.Vector3(), Po = glow ? gpos : cropOn ? cpos : pos, Co = glow ? gcol : cropOn ? ccol : col;
      for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m); Po.push(p.x, p.y, p.z); Co.push(c.r, c.g, c.b); }
      geo.dispose(); if (g !== geo) g.dispose();
    }
    const api = {
      box: (w, h, d, hex, at, rot) => put(new T.BoxGeometry(w, h, d), hex, [at[0], at[1] + h / 2, at[2]], rot),
      cyl: (r1, r2, h, hex, at, seg, rot) => put(new T.CylinderGeometry(r1, r2, h, seg || 10), hex, [at[0], at[1] + h / 2, at[2]], rot),
      ball: (r, hex, at, sc, glow) => put(new T.IcosahedronGeometry(r, 0), hex, at, null, sc, glow),
      cone: (r, h, hex, at, seg, rot, glow) => put(new T.ConeGeometry(r, h, seg || 8), hex, [at[0], at[1] + h / 2, at[2]], rot, null, glow),
      log: (r, len, hex, at, yaw) => put(new T.CylinderGeometry(r, r, len, 7), hex, at, [Math.PI / 2, yaw || 0, 0], null),
      disc: (r, hex, at) => put(new T.CircleGeometry(r, 16), hex, at, [-Math.PI / 2, 0, 0]),
      crop: (on) => { cropOn = on !== false; },   // what comes after this is what grows back (harvested: hidden)
      mesh() {
        const g = new T.Group();
        for (const [P, C, M, nm] of [[pos, col, MAT], [gpos, gcol, GLOW], [cpos, ccol, MAT, 'crop']]) {
          if (!P.length) continue;
          const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
          const me = new T.Mesh(geo, M); me.castShadow = M === MAT; me.receiveShadow = true; if (nm) me.name = nm; g.add(me);
        }
        return g;
      }
    };
    return api;
  }

  const WOOD = ['#8a5a3a', '#a0704a', '#6a4a30', '#9a7a55'], STONE = ['#9a958c', '#a8a39a', '#8d8a84'], FLOW = ['#e05a6a', '#f4d040', '#f4f0f0', '#c070e0', '#ff8a40', '#6a9aff'];
  const CLOTH = ['#c84a3a', '#3a7a5a', '#3a5a9a', '#c89a3a', '#8a4a8a'], WATER = '#4f8fc0';
  // each kind draws itself round (0, 0, 0) and says how big a solid it has: [w, h, d] (null: walk over it)
  const KINDS = {
    well: (S, r) => { const st = pick(r, STONE); S.cyl(0.9, 0.95, 0.8, st, [0, 0, 0], 12); S.disc(0.72, '#2f4a5a', [0, 0.62, 0]); for (const x of [-0.75, 0.75]) S.box(0.12, 1.9, 0.12, pick(r, WOOD), [x, 0.8, 0]); S.cone(1.25, 0.7, pick(r, ['#8a4a3a', '#6a5a4a']), [0, 2.6, 0], 4, [0, Math.PI / 4, 0]); S.log(0.07, 1.5, '#5a4030', [0, 2.2, 0], Math.PI / 2); S.cyl(0.14, 0.12, 0.22, '#6a4a30', [0.2, 1.4, 0]); return [1.8, 0.8, 1.8]; },
    barrel: (S, r) => { const w = pick(r, WOOD); S.cyl(0.32, 0.32, 0.9, w, [0, 0, 0], 10); S.cyl(0.36, 0.36, 0.08, '#3a3a3a', [0, 0.18, 0], 10); S.cyl(0.36, 0.36, 0.08, '#3a3a3a', [0, 0.66, 0], 10); return [0.72, 0.9, 0.72]; },
    barrels: (S, r) => { for (const q of [[-0.38, 0], [0.38, 0], [0, 0.6]]) { const w = pick(r, WOOD); S.cyl(0.32, 0.32, 0.9, w, [q[0], 0, q[1]], 10); S.cyl(0.35, 0.35, 0.07, '#3a3a3a', [q[0], 0.66, q[1]], 10); } return [1.5, 0.9, 1.3]; },
    crates: (S, r) => { const w = pick(r, WOOD); S.box(0.8, 0.8, 0.8, w, [-0.42, 0, 0], [0, 0.1, 0]); S.box(0.8, 0.8, 0.8, pick(r, WOOD), [0.42, 0, 0.05], [0, -0.1, 0]); S.box(0.7, 0.7, 0.7, w, [0, 0.8, 0], [0, 0.4, 0]); return [1.7, 0.8, 0.9]; },
    haybale: (S) => { S.box(1.2, 0.7, 0.8, '#d8b858', [0, 0, 0]); for (const x of [-0.3, 0.3]) S.box(0.04, 0.72, 0.82, '#a88838', [x, 0, 0]); return [1.2, 0.7, 0.8]; },
    hay: (S) => { S.log(0.6, 1.1, '#d8b858', [0, 0.6, 0], Math.PI / 2); S.cyl(0.45, 0.45, 0.02, '#b89838', [0.56, 0.6, 0], 12, [0, 0, Math.PI / 2]); return [1.2, 1.2, 1.2]; },
    woodpile: (S, r) => { for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) S.log(0.13, 1.4, pick(r, WOOD), [-0.42 + i * 0.27 + row * 0.13, 0.13 + row * 0.23, 0], 0); return [1.2, 0.7, 1.4]; },
    cart: (S, r) => { const w = pick(r, WOOD); S.box(1.3, 0.12, 2, w, [0, 0.55, 0]); for (const x of [-0.62, 0.62]) S.box(0.06, 0.35, 2, w, [x, 0.67, 0]); S.box(1.3, 0.35, 0.06, w, [0, 0.67, -0.97]); for (const x of [-0.72, 0.72]) S.cyl(0.42, 0.42, 0.08, '#5a4030', [x, 0.45, 0.2], 12, [0, 0, Math.PI / 2]); for (const x of [-0.35, 0.35]) S.box(0.07, 0.07, 1.6, '#6a4a30', [x, 0.55, 1.6]); if (r() < 0.6) S.box(0.9, 0.4, 1.2, '#d8b858', [0, 0.67, 0]); return [1.5, 1, 2.2]; },
    stall: (S, r) => { const w = pick(r, WOOD), cl = pick(r, CLOTH); S.box(2.2, 0.9, 0.8, w, [0, 0, 0]); for (const x of [-1.05, 1.05]) for (const z of [-0.35, 0.35]) S.box(0.08, 2.3, 0.08, w, [x, 0, z]);
      for (let i = 0; i < 6; i++) S.box(0.38, 0.06, 1.3, i % 2 ? '#f4f0e6' : cl, [-0.95 + i * 0.38, 2.3, 0.1], [0.18, 0, 0]);
      for (let i = 0; i < 7; i++) S.ball(0.09 + r() * 0.05, pick(r, ['#e04a3a', '#f4a030', '#7ac050', '#f4d040', '#a05ac0']), [-0.8 + i * 0.27, 0.98, (r() - 0.5) * 0.4]); return [2.2, 0.9, 0.8]; },
    planter: (S, r) => { S.box(1, 0.4, 0.45, pick(r, WOOD), [0, 0, 0]); for (let i = 0; i < 5; i++) S.ball(0.12, pick(r, FLOW), [-0.38 + i * 0.19, 0.5, (r() - 0.5) * 0.15]); S.box(0.94, 0.06, 0.4, '#3a5a2a', [0, 0.38, 0]); return [1, 0.4, 0.45]; },
    flowerbed: (S, r) => { S.box(2, 0.15, 1, '#6a5038', [0, 0, 0]); S.box(1.9, 0.04, 0.9, '#4a3a2a', [0, 0.13, 0]); for (let i = 0; i < 16; i++) { const x = -0.85 + r() * 1.7, z = -0.38 + r() * 0.76, h = 0.15 + r() * 0.2; S.box(0.03, h, 0.03, '#4a7a3a', [x, 0.15, z]); S.ball(0.08, pick(r, FLOW), [x, 0.17 + h, z]); } return null; },
    vegpatch: (S, r) => { S.box(2.4, 0.1, 1.4, '#5a4230', [0, 0, 0]); S.crop(); const kind = Math.floor(r() * 3); for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) { const x = -1 + i * 0.4, z = -0.45 + row * 0.45; if (kind === 0) S.ball(0.14, '#5aa040', [x, 0.2, z], [1, 0.7, 1]); else if (kind === 1) { S.cone(0.1, 0.3, '#6ab04a', [x, 0.1, z], 5); S.ball(0.06, '#f08030', [x, 0.12, z]); } else S.cone(0.14, 0.25, '#4a9a3a', [x, 0.1, z], 4); } return null; },
    scarecrow: (S, r) => { S.box(0.08, 1.9, 0.08, '#6a4a30', [0, 0, 0]); S.box(1.3, 0.07, 0.07, '#6a4a30', [0, 1.35, 0]); S.box(0.5, 0.6, 0.25, pick(r, CLOTH), [0, 0.95, 0]); S.ball(0.2, '#e8d8a0', [0, 1.75, 0]); S.cone(0.32, 0.35, '#8a6a3a', [0, 1.85, 0], 8); return [0.4, 1.9, 0.4]; },
    campfire: (S) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; S.ball(0.14, '#8a8580', [Math.cos(a) * 0.5, 0.06, Math.sin(a) * 0.5], [1, 0.6, 1]); } S.log(0.07, 0.8, '#5a4030', [0, 0.1, 0], 0.4); S.log(0.07, 0.8, '#5a4030', [0, 0.12, 0], -0.8); S.cone(0.22, 0.6, '#ff8a20', [0, 0.1, 0], 5, null, true); S.cone(0.12, 0.4, '#ffd040', [0, 0.12, 0], 5, null, true); return null; },
    tent: (S, r) => { const cl = pick(r, CLOTH); S.cyl(1.1, 1.1, 2.4, cl, [0, -0.65, 0], 3, [-Math.PI / 2, 0, 0]); S.box(0.05, 1.2, 0.05, '#5a4030', [0, 0, 1.2]); return [1.9, 1.3, 2.4]; },
    picnic: (S, r) => { const w = pick(r, WOOD); S.box(1.8, 0.07, 0.8, w, [0, 0.72, 0]); for (const x of [-0.7, 0.7]) S.box(0.07, 0.72, 0.6, w, [x, 0, 0]); for (const z of [-0.65, 0.65]) S.box(1.8, 0.06, 0.28, w, [0, 0.42, z]); return [1.8, 0.75, 1.6]; },
    fountain: (S, r) => { const st = pick(r, STONE); S.cyl(1.7, 1.8, 0.55, st, [0, 0, 0], 16); S.disc(1.5, WATER, [0, 0.45, 0]); S.cyl(0.25, 0.3, 1.4, st, [0, 0, 0], 8); S.cyl(0.7, 0.4, 0.25, st, [0, 1.4, 0], 12); S.ball(0.18, '#9fc4dc', [0, 1.75, 0], [1, 1.4, 1]); return [3.4, 0.55, 3.4]; },
    statue: (S, r) => { const st = pick(r, STONE); S.box(1.1, 1, 1.1, st, [0, 0, 0]); S.box(0.45, 0.9, 0.3, '#b8b4aa', [0, 1, 0]); S.ball(0.2, '#b8b4aa', [0, 2.1, 0]); S.box(0.12, 0.7, 0.12, '#b8b4aa', [0.3, 1.5, 0], [0, 0, -0.5]); return [1.1, 1, 1.1]; },
    trough: (S, r) => { S.box(1.8, 0.55, 0.6, pick(r, WOOD), [0, 0, 0]); S.box(1.7, 0.02, 0.5, WATER, [0, 0.5, 0]); return [1.8, 0.55, 0.6]; },
    beehive: (S) => { S.box(0.5, 0.4, 0.5, '#6a4a30', [0, 0, 0]); for (let i = 0; i < 3; i++) S.box(0.5, 0.25, 0.5, i % 2 ? '#f0e8d0' : '#e8d8a0', [0, 0.4 + i * 0.25, 0]); S.box(0.6, 0.06, 0.6, '#8a6a4a', [0, 1.15, 0]); return [0.6, 1.2, 0.6]; },
    mailbox: (S, r) => { S.box(0.08, 1, 0.08, '#6a4a30', [0, 0, 0]); S.box(0.25, 0.25, 0.45, pick(r, CLOTH), [0, 1, 0]); return null; },
    birdbath: (S, r) => { const st = pick(r, STONE); S.cyl(0.25, 0.3, 0.1, st, [0, 0, 0], 8); S.cyl(0.08, 0.1, 0.75, st, [0, 0.1, 0], 8); S.cyl(0.45, 0.2, 0.15, st, [0, 0.85, 0], 12); S.disc(0.38, WATER, [0, 0.99, 0]); return [0.5, 1, 0.5]; },
    pond: (S, r) => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; S.ball(0.22, pick(r, STONE), [Math.cos(a) * 1.5, 0.05, Math.sin(a) * 1.1], [1.2, 0.5, 1]); } S.disc(1.45, WATER, [0, 0.04, 0]); S.disc(0.25, '#5a9a4a', [0.4, 0.05, 0.2]); return null; },
    sack: (S) => { S.ball(0.3, '#c8b088', [0, 0.28, 0], [1, 1.1, 0.8]); S.cyl(0.06, 0.1, 0.12, '#a89068', [0, 0.58, 0]); return [0.6, 0.6, 0.5]; },
    anvil: (S) => { S.box(0.4, 0.5, 0.4, '#6a4a30', [0, 0, 0]); S.box(0.7, 0.25, 0.3, '#4a4e54', [0, 0.5, 0]); S.cone(0.14, 0.3, '#4a4e54', [0.48, 0.62, 0], 4, [0, 0, -Math.PI / 2]); return [0.8, 0.75, 0.4]; },
    lantern: (S) => { S.box(0.1, 1.6, 0.1, '#3a3a3a', [0, 0, 0]); S.box(0.28, 0.35, 0.28, '#3a3a3a', [0, 1.6, 0]); S.box(0.2, 0.25, 0.2, '#ffd27a', [0, 1.65, 0], null); return null; },
    'bush-pot': (S, r) => { S.cyl(0.32, 0.25, 0.45, pick(r, ['#b8684a', '#9a5a3a', '#c8c0b0']), [0, 0, 0], 10); S.ball(0.42, pick(r, ['#4f7a3a', '#5a8a42', '#3f6e35']), [0, 0.8, 0]); return [0.65, 0.45, 0.65]; }
  };

  // one piece: its mesh and its solid (an axis box round the turned footprint)
  function decor(s, into) {
    const at = s.at || [0, 0], x = at[0], z = at[at.length - 1], y = at.length === 3 && at[1] ? at[1] : ground(x, z), yaw = s.yaw || 0;
    const fn = KINDS[s.kind] || KINDS.barrel, S = shapes(), r = rngOf((s.seed || 1) * 7907 + Math.round(x * 13 + z * 7));
    const box = fn(S, r), g = S.mesh(); g.position.set(x, y, z); g.rotation.y = yaw; R.scene.add(g);
    const h = into || { meshes: [], solids: [], subs: [] };
    h.meshes.push(g);
    if (box) {
      const c = Math.abs(Math.cos(yaw)), sn = Math.abs(Math.sin(yaw)), hw = (box[0] * c + box[2] * sn) / 2, hd = (box[0] * sn + box[2] * c) / 2;
      const so = { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd, y0: y, y1: y + box[1], ramp: null, decor: s.kind, surface: 'wood' };
      L.solids.push(so); h.solids.push(so);
    }
    if (s.use !== false) useOf(s, h, g, x, y, z, yaw);
    return h;
  }
  // ---- what decor does when she uses it (E / USE): rest, sleep, drink, harvest, buy, craft, read the mail
  const GOODS = { vegetable: { label: 'Vegetable', price: 3, heal: 10, color: '#7ac050' }, apple: { label: 'Apple', price: 3, heal: 10, color: '#e04a3a' }, honey: { label: 'Honey', price: 8, heal: 25, color: '#f4b030' } };
  let goodsMade = false;
  // food cooked at a campfire from what grows: the recipes are the economy kit's, marked "at": "fire"
  const COOK = [{ make: 'pie', from: { apple: 2, honey: 1 }, n: 1, at: 'fire' }, { make: 'stew', from: { vegetable: 2, herb: 1 }, n: 1, at: 'fire' },
    { make: 'soup', from: { vegetable: 2 }, n: 1, at: 'fire' }, { make: 'jam', from: { apple: 3 }, n: 1, at: 'fire' }];
  Object.assign(GOODS, { soup: { label: 'Soup', price: 10, heal: 35, color: '#d08a40' }, stew: { label: 'Stew', price: 16, heal: 60, color: '#a0602a' },
    jam: { label: 'Jam', price: 13, heal: 35, color: '#c02a4a' }, pie: { label: 'Apple pie', price: 24, heal: 80, color: '#e0a050' } });
  const goodsReady = () => { if (goodsMade || !gb.kit.defineGood) return; goodsMade = true; for (const k of Object.keys(GOODS)) if (!(gb.economy && gb.economy.GOODS && gb.economy.GOODS[k])) gb.kit.defineGood(k, GOODS[k]);
    if (gb.kit.addRecipe && gb.economy) for (const r of COOK) if (!gb.economy.RECIPES.some((q) => q.make === r.make)) gb.kit.addRecipe(Object.assign({}, r)); };
  const cookable = () => (gb.economy ? gb.economy.RECIPES.filter((r) => r.at === 'fire' && gb.kit.canCraft(r.make)) : []);
  const hero = () => gb.hero && gb.hero.hero;
  const say = (t) => gb.ui && gb.ui.toast(t);
  const healAll = (c) => { if (gb.kit.heal && gb.kit.health) { const st = gb.kit.health(c); if (st) gb.kit.heal(c, st.max); } gb.emit('rested', c); };   // kits/injuries mends on a rest
  const keepHere = (x, y, z) => { if (gb.missions && gb.missions.SAVE) gb.missions.SAVE.respawn = [x, y + 0.1, z, 0]; gb.emit('checkpoint', 'rest'); };
  function give(c, what, n) { goodsReady(); if (gb.kit.giveGood) { gb.kit.giveGood(what, n, c); gb.emit('picked', c, what, n); } say('+' + n + ' ' + (GOODS[what] ? GOODS[what].label.toLowerCase() : what) + (n > 1 ? 's' : '')); }
  function useOf(s, h, g, x, y, z, yaw) {
    if (!gb.interact) return;
    const k = s.kind, fx = Math.sin(yaw), fz = Math.cos(yaw), at = (d) => () => ({ x: x + fx * d, y: y + 0.8, z: z + fz * d });
    const it = (o) => { const q = gb.interact.add(Object.assign({ radius: 1.8, facing: false }, o)); (h.its = h.its || []).push(q); return q; };
    const crop = g.getObjectByName('crop'), state = { ready: 0 };
    const regrow = (sec) => { state.ready = performance.now() + sec * 1000 / ((gb.config.dressing && gb.config.dressing.growSpeed) || 1); if (crop) crop.visible = false; setTimeout(() => { if (crop) crop.visible = true; }, sec * 1000 / ((gb.config.dressing && gb.config.dressing.growSpeed) || 1)); };
    const ready = () => performance.now() >= state.ready;
    if (k === 'campfire') {
      it({ name: 'Campfire', pos: at(0), prompt: () => 'Rest by the fire', use: (c) => { healAll(c); if (c.player === 0) { keepHere(x + 1.2, y, z + 1.2); say('Rested. You will wake here if you fall.'); } } });
      goodsReady();   // the cooking recipes exist from the start, so the crafting list and errands know them
      it({ name: 'Cook', pos: () => ({ x: x - 0.6, y: y + 0.8, z: z - 0.6 }), radius: 2, priority: 3, when: () => cookable().length > 0, prompt: () => { const r = cookable()[0]; return r ? 'Cook ' + GOODS[r.make].label.toLowerCase() : 'Cook'; },
        use: (c) => { const r = cookable()[0]; if (!r || !gb.kit.craft(r.make)) return; gb.sound && gb.sound.sfx && gb.sound.sfx('click', 0.6); say('Cooked: ' + GOODS[r.make].label + ' (' + Object.entries(r.from).map((q) => q[1] + ' ' + (GOODS[q[0]] ? GOODS[q[0]].label.toLowerCase() : q[0])).join(' + ') + ')'); } });
    }
    else if (k === 'tent') it({ name: 'Tent', pos: at(1.3), prompt: () => 'Sleep till morning', use: (c) => { healAll(c); if (c.player !== 0) return; if (gb.kit.setHour) gb.kit.setHour(7); keepHere(x + fx * 2, y, z + fz * 2); if (gb.kit.save) gb.kit.save('auto'); say('Slept till morning. Saved.'); } });
    else if (k === 'well' || k === 'fountain') it({ name: 'Water', pos: at(0), radius: k === 'fountain' ? 2.4 : 1.8, prompt: () => (ready() ? 'Drink' : 'Drink (not thirsty)'), use: (c) => { if (!ready()) return; if (gb.kit.heal) gb.kit.heal(c, 20); state.ready = performance.now() + 8000; if (c.player === 0) say('Fresh water: +20'); } });
    else if (k === 'vegpatch') it({ name: 'Vegetables', pos: at(0), radius: 1.9, when: () => ready(), prompt: () => 'Harvest', use: (c) => { give(c, 'vegetable', 3); regrow(60); } });
    else if (s.herbs && (k === 'planter' || k === 'flowerbed')) it({ name: 'Herbs', pos: at(0), radius: 1.6, when: () => ready(), prompt: () => 'Pick herbs', use: (c) => { give(c, 'herb', 2); regrow(45); } });
    else if (k === 'beehive') it({ name: 'Beehive', pos: at(0), when: () => ready(), prompt: () => 'Collect honey', use: (c) => { give(c, 'honey', 1); regrow(90); } });
    else if (k === 'mailbox') { let read = false; it({ name: 'Mailbox', pos: at(0), when: () => !read, prompt: () => 'Check the mail', use: (c) => { read = true; if (gb.kit.earn) gb.kit.earn(5, c); say('A letter with a few coins inside: "For the neighbour who helps out."'); } }); }
    else if (k === 'stall' && s.shop !== false && gb.things('shop')) { const r2 = rngOf((s.seed || 1) * 31 + 5), wares = [['vegetable', 'apple', 'honey', 'potion'], ['potion', 'herb', 'honey'], ['bat', 'potion', 'gem'], ['soup', 'jam', 'pie', 'honey']][Math.floor(r2() * 4)];
      sub(h, { type: 'shop', bare: true, at: [x + fx * 0.2, y, z + fz * 0.2], yaw, name: s.name || pick(r2, ['Fruit stall', 'Market stall', 'Trader', 'Grocer']), sells: s.sells || wares, hours: s.hours === undefined ? [7, 21] : s.hours || undefined }); goodsReady(); }
    else if (k === 'anvil' && gb.things('workbench')) sub(h, { type: 'workbench', bare: true, at: [x, y, z], yaw });
    h.useState = state;
  }
  function drop(h) {
    for (const q of h.its || []) if (gb.interact) gb.interact.remove(q);
    for (const m of h.meshes || []) { if (m.parent) m.parent.remove(m); R.dispose(m); }
    for (const so of h.solids || []) { const i = L.solids.indexOf(so); if (i >= 0) L.solids.splice(i, 1); }
    for (const q of h.subs || []) { const def = gb.things(q.spec.type); if (def && def.remove) def.remove(q.handle, q.spec); }
  }
  // other kits' things placed as part of this one (fences, plants, floors, seats, lamps), taken out with it
  function sub(h, spec) { const def = gb.things(spec.type); if (!def) return null; const handle = def.place(spec); h.subs.push({ spec, handle }); return handle; }

  // ---- gardens
  function garden(s) {
    const [x0, z0, x1, z1] = s.area, h = { meshes: [], solids: [], subs: [] }, r = rngOf((s.seed || 1) * 131 + 7), kind = s.kind || 'flowers';
    const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongX = W >= D;
    // a path through the middle, the long way
    if (gb.things('floor')) sub(h, alongX ? { type: 'floor', area: [x0, cz - 0.6, x1, cz + 0.6], material: 'dirt', layer: 3 } : { type: 'floor', area: [cx - 0.6, z0, cx + 0.6, z1], material: 'dirt', layer: 3 });
    const beds = (kindOf, step, extra) => {
      for (const side of [-1, 1]) for (let t = (alongX ? x0 : z0) + step / 2 + 0.3; t < (alongX ? x1 : z1) - step / 2; t += step) {
        const off = side * ((alongX ? D : W) / 4 + 0.3);
        const px = alongX ? t : cx + off, pz = alongX ? cz + off : t;
        decor(Object.assign({ kind: kindOf(), at: [px, pz], yaw: alongX ? 0 : Math.PI / 2, seed: Math.floor(r() * 9999) }, extra || {}), h);
      }
    };
    if (kind === 'vegetables') { beds(() => 'vegpatch', 2.9); decor({ kind: 'scarecrow', at: [x0 + 0.8, z0 + 0.8], yaw: r() * 6, seed: 3 }, h); if (W * D > 50) decor({ kind: 'trough', at: [x1 - 1.3, z1 - 0.7], seed: 5 }, h); }
    else if (kind === 'herbs') beds(() => (r() < 0.5 ? 'planter' : 'flowerbed'), 2.2, { herbs: true });
    else if (kind === 'orchard') {
      const fruit = ['round', 'oak', 'birch'];
      for (let px = x0 + 2; px < x1 - 1; px += 4) for (let pz = z0 + 2; pz < z1 - 1; pz += 4) if (Math.abs(alongX ? pz - cz : px - cx) > 1.4) {
        const tx = px + (r() - 0.5), tz = pz + (r() - 0.5); sub(h, { type: 'plant', kind: pick(r, fruit), at: [tx, tz], seed: Math.floor(r() * 99999) });
        if (gb.interact) { const st = { ready: 0 }; (h.its = h.its || []).push(gb.interact.add({ name: 'Fruit tree', pos: () => ({ x: tx, y: ground(tx, tz) + 1, z: tz }), radius: 1.9, facing: false, when: () => performance.now() >= st.ready, prompt: () => 'Pick apples', use: (c) => { give(c, 'apple', 2); st.ready = performance.now() + 60000 / ((gb.config.dressing && gb.config.dressing.growSpeed) || 1); } })); }
      }
      decor({ kind: 'beehive', at: [x1 - 0.8, z0 + 0.8], seed: 2 }, h);
    } else { beds(() => 'flowerbed', 2.5); decor({ kind: r() < 0.5 ? 'birdbath' : 'pond', at: [cx + (alongX ? 0 : 0), cz + (alongX ? 0 : 0)], seed: 4 }, h); }
    if (s.fence && gb.things('fence')) sub(h, { type: 'fence', area: [x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3], gate: s.gate || (alongX ? [x0 - 0.3, cz] : [cx, z0 - 0.3]), style: s.fenceStyle || (kind === 'vegetables' ? 'wood' : 'picket') });
    h.kind = kind;
    return h;
  }

  // ---- a village square: paving, a middle piece, stalls, benches and lamps
  function square(s) {
    const [x0, z0, x1, z1] = s.area, h = { meshes: [], solids: [], subs: [] }, r = rngOf((s.seed || 1) * 977 + 3), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (gb.things('floor') && s.pave !== false) sub(h, { type: 'floor', area: [x0, z0, x1, z1], material: s.material || 'cobble', layer: 2 });
    const mid = s.middle || pick(r, ['fountain', 'well', 'statue']);
    decor({ kind: mid, at: [cx, cz], seed: 7 }, h);
    const stalls = s.stalls === undefined ? Math.min(4, Math.floor((x1 - x0) / 5)) : s.stalls;
    const spots = [];
    for (let i = 0; i < stalls; i++) { const side = i % 2 ? 1 : -1, t = (Math.floor(i / 2) + 1) / (Math.ceil(stalls / 2) + 1); spots.push([x0 + (x1 - x0) * t, side < 0 ? z0 + 1.2 : z1 - 1.2, side < 0 ? 0 : Math.PI]); }
    for (const q of spots) decor({ kind: 'stall', at: [q[0], q[1]], yaw: q[2], seed: Math.floor(r() * 9999) }, h);
    for (const q of [[x0 + 1, cz, Math.PI / 2], [x1 - 1, cz, -Math.PI / 2]]) if (gb.things('seat')) sub(h, { type: 'seat', kind: 'bench', at: [q[0], ground(q[0], q[1]), q[1]], yaw: q[2] });
    if (gb.things('lamp')) for (const q of [[x0 + 0.6, z0 + 0.6], [x1 - 0.6, z1 - 0.6]]) sub(h, { type: 'lamp', at: q });
    for (let i = 0; i < 3; i++) decor({ kind: pick(r, ['barrels', 'crates', 'sack', 'bush-pot', 'cart']), at: [x0 + 1 + r() * (x1 - x0 - 2), r() < 0.5 ? z0 + 0.8 : z1 - 0.8], yaw: r() * 6, seed: Math.floor(r() * 9999) }, h);
    h.middle = mid;
    return h;
  }

  // ---- a house's yard: things by its style beside the walls, not in front of the door
  const YARD = { cottage: ['planter', 'bush-pot', 'barrel', 'birdbath', 'flowerbed'], house: ['bush-pot', 'planter', 'mailbox', 'barrel'], shop: ['crates', 'barrels', 'sack', 'cart'],
    cabin: ['woodpile', 'barrel', 'sack', 'anvil'], barn: ['hay', 'haybale', 'cart', 'trough'], townhouse: ['bush-pot', 'planter', 'lantern'], tower: ['barrels', 'lantern'], hut: ['woodpile', 'campfire', 'sack'] };
  function yard(o) {
    const { x0, z0, x1, z1, face, style, seed } = o, h = { meshes: [], solids: [], subs: [] }, r = rngOf((seed || 1) * 389 + 11), list = YARD[style] || YARD.cottage;
    const sides = ['s', 'n', 'e', 'w'].filter((f) => f !== face), n = 1 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const f = sides[Math.floor(r() * sides.length)], t = 0.2 + r() * 0.6, out = 0.75;
      const p = f === 's' ? [x0 + (x1 - x0) * t, z0 - out] : f === 'n' ? [x0 + (x1 - x0) * t, z1 + out] : f === 'e' ? [x1 + out, z0 + (z1 - z0) * t] : [x0 - out, z0 + (z1 - z0) * t];
      decor({ kind: pick(r, list), at: p, yaw: { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[f], seed: Math.floor(r() * 9999) }, h);
    }
    // a doorstep piece beside the door: a planter, a lantern or a barrel
    if (face && r() < 0.7) { const dk = pick(r, style === 'shop' ? ['barrels', 'sack'] : ['planter', 'lantern', 'bush-pot']), w = x1 - x0, d = z1 - z0;
      const p = face === 's' ? [x0 + w * 0.15, z0 - 0.6] : face === 'n' ? [x1 - w * 0.15, z1 + 0.6] : face === 'e' ? [x1 + 0.6, z0 + d * 0.15] : [x0 - 0.6, z1 - d * 0.15];
      decor({ kind: dk, at: p, seed: Math.floor(r() * 9999) }, h); }
    return h;
  }

  gb.thing('decor', { label: 'Decor', fields: { kind: Object.keys(KINDS) }, place: (s) => decor(s), remove: drop });
  gb.thing('garden', { label: 'Garden', fields: { kind: ['flowers', 'vegetables', 'orchard', 'herbs'] }, place: garden, remove: drop });
  gb.thing('square', { label: 'Village square', fields: { middle: ['fountain', 'well', 'statue'] }, place: square, remove: drop });

  return { KINDS, decor, yard, drop, YARD,
    kit: {
      decor: (kind, x, z, o) => gb.place(Object.assign({ type: 'decor', kind, at: [x, z] }, o || {})),
      garden: (area, kind, o) => gb.place(Object.assign({ type: 'garden', area, kind }, o || {})),
      square: (area, o) => gb.place(Object.assign({ type: 'square', area }, o || {})),
      decorKinds: () => Object.keys(KINDS),
      dressYard: (o) => yard(o)
    } };
});
