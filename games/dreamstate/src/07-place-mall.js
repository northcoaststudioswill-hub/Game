
  /* ================================================================ PLACE: the shopping mall
     A long two-storey concourse under a skylight: pastel tiles, teal and pink columns, a fountain, palms in planters,
     a carousel, a food court, a big hanging clock, escalators to the upper gallery, and shops on both sides with neon
     names. Nobody is shopping. Each shop is a door into something: a cold-storage shop full of refrigerators, a TV shop
     whose screens show places you have been, a pet shop, a travel agent, a shop that sells beds.
     Anomalies it offers: the concourse that comes round again, the escalator that does not arrive, mannequins that
     move when unwatched, a photo booth that is bigger inside, stairs to somewhere else. */
  DS.module('mall', (ds) => {
    const SHOPS = [
      { name: 'TOYLAND MOON', c: 0xf0c838, glow: 0xff5a8a, kind: 'toys', motifs: ['toy', 'childhood', 'shop'] },
      { name: 'COLD STORAGE', c: 0xa8e0f0, glow: 0x6ad8ff, kind: 'fridges', motifs: ['cold', 'machine', 'food'] },
      { name: 'CHANNEL 9', c: 0x8a7ad8, glow: 0xb0ffb0, kind: 'tvs', motifs: ['machine', 'photo', 'light'] },
      { name: 'GOOD DOG PETS', c: 0xf0a868, glow: 0xffe070, kind: 'pets', motifs: ['dog', 'home', 'warm'] },
      { name: 'LOOKING GLASS', c: 0xd8d8e8, glow: 0xffffff, kind: 'mirrors', motifs: ['mirror', 'glass', 'eye'] },
      { name: 'FAR AWAY TRAVEL', c: 0x68c8a8, glow: 0xffb050, kind: 'travel', motifs: ['travel', 'water', 'photo'] },
      { name: 'SOFT NIGHTS', c: 0xb8a0d8, glow: 0xa0a0ff, kind: 'beds', motifs: ['sleep', 'home', 'warm'] },
      { name: 'STEP LIGHTLY', c: 0xf0b8c8, glow: 0xff70b0, kind: 'clothes', motifs: ['crowd', 'shop'] },
      { name: 'RECORD MOON', c: 0x3a3a5a, glow: 0xff8040, kind: 'music', motifs: ['music', 'night'] },
      { name: 'BLUE LAGOON', c: 0x4a8ad8, glow: 0x40e0ff, kind: 'aquarium', motifs: ['water', 'ocean', 'light'] },
      { name: 'MEMORY LANE PHOTO', c: 0xf8e8d0, glow: 0xff6060, kind: 'photo', motifs: ['photo', 'childhood'] },
      { name: 'ROSE & SONS', c: 0xd86a7a, glow: 0xffa0b0, kind: 'clothes', motifs: ['red', 'crowd'] }
    ];
    ds.env.define({
      id: 'mall', name: 'a shopping mall with nobody in it', short: 'the mall', color: '#5ad8c8',
      motifs: { shop: 1, crowd: 0.6, light: 0.8, glass: 0.6, food: 0.6, music: 0.6, toy: 0.5, stairs: 0.5, machine: 0.4, empty: 0.4, photo: 0.3, cold: 0.3 },
      base: { time: 'day' }, noTraits: ['snow', 'rain', 'ash', 'fog'],
      anomalies: ['loopConcourse', 'endlessEscalator', 'mannequins', 'biggerInside', 'stairsElsewhere'],
      sky: (m) => ds.env.weatherSky(ds.env.skyFor(m.time, { fog: [m.lightsOut ? 0x15141c : 0xe8d8f0, 20, 120], hemi: m.lightsOut ? [0x5a5a8a, 0x1a1a24, 0.45] : [0xfff4ff, 0xb0a0b8, 1.25], light: [0xffffff, 0.5] }), m),
      bed: (m) => {
        const L = [{ type: 'hum', f: 60, k: 0.5 }, { type: 'fountain', at: [0, 1, 0], range: 30, k: 0.6 }, { type: 'distant', sounds: ['mallchime', 'mallchime', 'icecream'], k: 0.5 }];
        if (!m.missing && !m.lightsOut) L.push({ type: 'crowd', k: 0.22 });
        if (m.lightsOut) L.push({ type: 'drone', notes: [33, 40, 45], k: 0.25 });
        return L;
      },
      music: (m, r) => ({ inst: r.pick(['epiano', 'marimba', 'flute']), tempo: 2.2, harmony: true, bass: true, k: 0.45, density: 0.8, transpose: r.pick([0, 5, -3]) }),
      build(w, m, r) {
        const S = m.scale || 1, A = m.anoms;
        const H = 11 * S, UP = 5.2 * S, ZL = 60;
        const dark = !!m.lightsOut;
        const tile = w.mat('tile', { c: 0xf4e8e0, alt: r.pick([0xf0b8c8, 0xa8e0d8, 0xd8c8f0]), g: 0xd8ccc4, n: 4 }, { texOpts: { tile: 2 } });
        w.floor(-20, -ZL, 20, ZL, 0.02, tile);
        const wallMat = w.mat('plaster', { c: 0xf4ecf0 });
        // the end walls, with glass doors out (or open, if the concourse loops)
        const loop = A.has('loopConcourse');
        for (const s of [-1, 1]) {
          if (!loop) {
            w.wall(-20, s * ZL, 20, s * ZL, 0, H, 0.4, wallMat, [{ at: 20, w: 4, y1: 3 }]);
            const gd = w.plane(0, 0, s * (ZL - 0.25), 3.8, 2.9, ds.look.mat(null, 0xbfe8f0, { transparent: true, opacity: 0.45, double: true }), { ry: s > 0 ? Math.PI : 0, dyn: true });
            ds.anomaly.door(w, gd, { key: 'mall:exit', motifs: ['door', 'travel', 'light'], kind: 'door', label: 'went out through the glass doors' });
            w.sign(0, 3.3, s * (ZL - 0.25), 3, 0.5, 'EXIT', { ry: s > 0 ? Math.PI : 0, bg: '#1a3a1a', fg: '#60ff80', glow: true });
          } else w.zone({ x0: -20, x1: 20, z0: s > 0 ? ZL - 2 : -ZL - 10, z1: s > 0 ? ZL + 10 : -ZL + 2 }, () => ds.anomaly.loop(w, 0, -s * (ZL * 2 - 6), 'loopConcourse'));
        }
        // shops on both sides, ground floor and upper gallery
        const lr = rngOf('mall-layout', m.layoutSeed);
        const order = lr.shuffle(SHOPS.map((x, i) => i));
        let n = 0;
        const shopsAt = (ww, offZ) => {
          for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
            const z = -50 + i * 10 + offZ;
            const shop = SHOPS[order[(n++) % SHOPS.length]];
            const closed = lr.chance(0.18 + (m.missing || 0) * 0.6);
            store(ww, m, lr, s, z, 0, shop, closed, dark, S);
            if (lr.chance(0.75)) store(ww, m, lr, s, z, UP, SHOPS[order[(n + 5) % SHOPS.length]], lr.chance(0.4), dark, S, true);
          }
        };
        shopsAt(w, 0);
        if (loop && !w.mini) {   // copies of each end past the other end, for a seamless loop
          const ghost = ds.build.makeWorld({ name: 'mall-loop', mini: true, parent: w.root, m, rng: w.rng });
          const save = n;
          for (const off of [ZL * 2 - 6, -(ZL * 2 - 6)]) { n = save; shopsAt(ghost, off); ghost.floor(-20, -ZL + off, 20, ZL + off, 0.02, tile); }
          ghost.finish();
        }
        // columns and the upper gallery (a walkway each side, with railings), and its ceiling
        const colMat = w.mat('stripes', { a: 0x5ac8c0, b: 0x48b0a8, n: 2, v: true });
        const pink = w.col(0xf08ab0);
        for (const s of [-1, 1]) {
          w.box(s * 10, UP - 0.3, 0, 4, 0.3, ZL * 2, w.mat('tile', { c: 0xf0e4dc, alt: 0xe0d0c8, n: 2 }), { solid: true });
          const gap = s < 0 ? [6.6, 9.4] : [20.6, 23.4];   // where the escalator arrives
          for (const [za, zb] of [[-ZL, gap[0]], [gap[1], ZL]]) {
            w.box(s * 8.05, UP, (za + zb) / 2, 0.1, 1.05, zb - za, ds.look.mat(null, 0xc8f0f0, { transparent: true, opacity: 0.35, double: true }), { solid: true });
            w.box(s * 8.05, UP + 1.0, (za + zb) / 2, 0.18, 0.1, zb - za, w.mat('metal', { c: 0xe8e8f0 }), { solid: false });
          }
          w.box(s * 10, UP - 0.75, 0, 4, 0.45, ZL * 2, pink, { solid: false });
          for (let z = -55; z <= 55; z += 10) w.cyl(s * 8.1, 0, z, 0.35, H, colMat, { seg: 10, solid: true });
        }
        // the skylight: a glass roof on beams, the sky beyond
        for (let z = -ZL; z <= ZL; z += 6) w.box(0, H, z, 16, 0.25, 0.3, w.col(0xe8e8f0), { solid: false });
        for (const x of [-4, 0, 4]) w.box(x, H, 0, 0.25, 0.25, ZL * 2, w.col(0xe8e8f0), { solid: false });
        w.plane(0, H + 0.05, 0, 16, ZL * 2, ds.look.mat(null, dark ? 0x101020 : 0xd8f0ff, { transparent: true, opacity: dark ? 0.85 : 0.18, double: true }), { flat: true, dyn: true });
        for (const s of [-1, 1]) w.box(s * 14, H, 0, 12, 0.4, ZL * 2, w.mat('plaster', { c: 0xe8dce8 }), { solid: false });
        for (const s of [-1, 1]) w.box(s * 20.2, 0, 0, 0.4, H, ZL * 2, wallMat);
        // escalators up to the gallery
        escalator(w, m, -6, -6, UP, S, A.has('endlessEscalator'));
        escalator(w, m, 6, 8, UP, S, false, true);
        // the fountain, planters, benches
        fountain(w, m, 0, 0, dark);
        for (const z of [-24, 24, -44, 44]) { planter(w, m, -4, z); planter(w, m, 4, z); }
        for (const z of [-15, 15, 36]) { ds.env.P.bench(w, -3.2, z, Math.PI / 2); ds.env.P.bench(w, 3.2, z, -Math.PI / 2); }
        carousel(w, m, 0, 30, dark);
        foodCourt(w, m, r, 0, -34);
        // the clock, the directory, the pay phones
        const clk = w.cyl(0, H - 3.6, 14, 1.3, 0.25, w.col(0xf8f0e0), { rx: Math.PI / 2, seg: 16, dyn: true });
        if (clk) { const hand = new T.Mesh(new T.BoxGeometry(0.06, 1, 0.05), w.col(0x2a2a2a)); hand.position.set(0, 0.16, 0.4); hand.rotation.x = -Math.PI / 2; hand.geometry.translate(0, 0.45, 0); clk.add(hand); w.each((dt, t) => { hand.rotation.y = -t * (m.anoms.has('timeSkip') ? 2 : 0.05); }); w.touch(clk, { key: 'mall:clock', verb: 'watch', gaze: 3, reach: 9, motifs: ['eye', 'night'], use: () => { ds.director.D.left += 40; ds.director.note('clock'); ds.audio.play('chime', {}); } }); }
        w.box(0, H - 3.2, 14, 0.06, 3.2, 0.06, w.col(0x8a8a8a), { solid: false });
        w.sign(-6.5, 0.3, 40, 1.6, 2.2, 'YOU ARE\nHERE\n·', { bg: '#2a2a5a', fg: '#ffe080', w: 96, h: 128, ry: Math.PI / 2 });
        w.box(-6.6, 0, 40, 0.15, 2.6, 1.7, w.col(0x2a2a3a));
        ds.anomaly.phoneBooth(w, 6.6, -48, { key: 'mall:phone' });
        // a photo booth, bigger inside; a staircase door
        photoBooth(w, m, r, -6.8, 50, A.has('biggerInside'));
        if (A.has('stairsElsewhere')) stairDoor(w, m, 7.0, 52);
        // light
        if (!dark) { w.light(0, 8, -20, 0xfff0f8, 1.0, 30); w.light(0, 8, 20, 0xf0f8ff, 1.0, 30); }
        else { for (const z of [-40, 0, 40]) w.box(0, 3.4, z, 0.4, 0.2, 0.2, w.glow(0x40ff60), { solid: false }); w.light(0, 3, 0, 0x60ff80, 0.6, 18); }
        if (m.flooded) { const water = w.plane(0, m.flooded * 1.2, 0, 40, ZL * 2, ds.look.mat(ds.look.tex('water', { c: 0x4a8ab8 }), 0xffffff, { transparent: true, opacity: 0.6 }), { flat: true, dyn: true, tileUV: true }); if (water) w.each((dt, t) => { water.material.map.offset.set(t * 0.02, t * 0.013); }); }
        if (A.has('mannequins')) mannequins(w, m, r);
        // anchors and walks
        w.anchor('start', 0, 0, -52, 0, ['spawn', 'door']);
        w.anchor('fountain', 0, 0, -6, 0, ['spawn', 'water']);
        w.anchor('upper', -10, UP, 20, Math.PI, ['spawn', 'stairs']);
        w.anchor('food', 2, 0, -30, Math.PI, ['spawn', 'being']);
        w.anchor('carousel', -3, 0, 26, Math.PI, ['spawn', 'photo', 'being', 'play']);
        w.anchor('sky', 0, 9, -10, 0, ['sky']);
        w.anchor('elevator', 0, 0, 55, Math.PI, ['vehicle', 'spawn']);
        w.anchor('far', 0, 0, 56, Math.PI, ['far', 'watch', 'being']);
        w.anchor('gallery', 10, UP, -40, 0, ['being', 'watch', 'point']);
        w.anchor('bench', -3.2, 0, 15, 0, ['sleep', 'being']);
        w.walk([[-5, -55], [-5, 55]]); w.walk([[5, 55], [5, -55]]); w.walk([[-10, -50], [-10, 50]]);
      }
    });

    function store(w, m, r, s, z, y, shop, closed, dark, S, upper) {
      const xF = s * (upper ? 12 : 8.6), xB = s * 19.8, W = 9.6;
      const front = Math.abs(xF);
      const h = upper ? 4.6 * S : 4.4 * S;
      const wallC = w.mat('plaster', { c: shop.c });
      // partition walls between shops, the back wall
      for (const e of [-1, 1]) w.box((xF + xB) / 2, y, z + e * W / 2, Math.abs(xB - xF), h, 0.2, w.mat('plaster', { c: 0xece4ec }));
      w.box(xB - s * 0.1, y, z, 0.2, h, W, wallC);
      w.floor(Math.min(xF, xB), z - W / 2, Math.max(xF, xB), z + W / 2, y + 0.04, w.mat('carpet', { c: closed ? 0x5a5a68 : shop.c, p: 0xffffff }));
      w.floor(Math.min(xF, xB), z - W / 2, Math.max(xF, xB), z + W / 2, y + h, w.col(0xf0f0f4), { ceiling: true });
      // the sign over the front
      w.box(xF + s * 0.1, y + h, z, 0.3, 1.1, W, w.col(0x2a2838), { solid: false });
      w.sign(xF - s * 0.07, y + h + 0.12, z, W * 0.82, 0.85, shop.name, { ry: -s * Math.PI / 2, bg: '#1a1828', fg: dark ? '#3a3848' : '#' + shop.glow.toString(16).padStart(6, '0'), glow: !dark, w: 384, h: 48 });
      if (closed) {   // a shutter, half down or all the way
        const down = r.chance(0.5) ? h : h * 0.55;
        w.box(xF, y + h - down, z, 0.08, down, W - 0.2, w.mat('stripes', { a: 0xb0b0b8, b: 0x8a8a94, n: 16 }), { solid: down > h * 0.7 });
        if (down <= h * 0.7) w.collider(xF, y, z, 0.1, h, W);
        return;
      }
      // display windows either side of a wide doorway
      for (const e of [-1, 1]) w.box(xF, y, z + e * 3.2, 0.12, 0.6, 3.0, w.col(0xe8e8f0));
      for (const e of [-1, 1]) w.plane(xF, y + 0.6, z + e * 3.2, 3.0, h - 0.7, ds.look.mat(null, 0xd8f4ff, { transparent: true, opacity: 0.22, double: true }), { ry: Math.PI / 2, dyn: true });
      for (const e of [-1, 1]) w.collider(xF, y, z + e * 3.2, 0.15, h, 3.0);
      // what is inside
      const ix = s * (front + 5.6);
      const touchShop = (mesh, verb, kind, extra) => w.touch(mesh, Object.assign({ key: 'mall:' + shop.kind, verb, motifs: shop.motifs, use: () => ds.director.link(Object.assign({ kind: kind || 'thing', motifs: shop.motifs, key: 'mall:' + shop.kind, label: verb + ' in ' + shop.name }, extra || {})) }));
      if (shop.kind === 'fridges') {
        for (let k = -1; k <= 1; k++) { const f = w.box(xB - s * 0.6, y, z + k * 2.6, 0.9, 2.0, 1.1, w.mat('metal', { c: 0xf0f4f8 }), { dyn: true }); if (f) touchShop(f, 'open a refrigerator', 'cold'); }
        w.light(ix, y + 3, z, 0xc8f0ff, 0.7, 9);
      } else if (shop.kind === 'tvs') {
        for (let k = 0; k < 6; k++) {
          const tz = z - 3 + (k % 3) * 3, ty = y + 0.9 + Math.floor(k / 3) * 1.1;
          w.box(xB - s * 0.5, ty - 0.45, tz, 0.8, 0.9, 1.2, w.col(0x2a2626), { solid: false });
          const ph = ds.director.photoFor('mall', rngOf('tv', z, k));
          const scr = w.plane(xB - s * 0.92, ty - 0.35, tz, 1.0, 0.72, ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 9), 0xffffff, { glow: true }), { ry: -s * Math.PI / 2, dyn: true });
          if (scr) { if (ph) w.touch(scr, { key: 'mall:tv', verb: 'watch', gaze: 2, reach: 3.5, motifs: ['photo', 'machine'], use: () => { ds.anomaly.seen('tvOtherPlace'); ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'mall:tv', label: 'watched a television in ' + shop.name }); } }); else touchShop(scr, 'watch the static', 'phone'); }
        }
        w.box(xB - s * 0.5, y, z, 0.9, 0.45, 9, w.col(0x3a3438));
      } else if (shop.kind === 'beds') {
        for (let k = -1; k <= 1; k += 2) { w.box(ix, y, z + k * 2.2, 2.0, 0.55, 1.6, w.mat('fabric', { c: 0xb8a0d8, p: 0xffffff })); w.box(ix - s * 0.7, y + 0.55, z + k * 2.2, 0.5, 0.15, 1.3, w.col(0xffffff), { solid: false }); }
        const bed = w.touch({ at: [ix, y + 0.5, z - 2.2], size: [2, 0.4, 1.6] }, { key: 'mall:bed', verb: 'lie down', motifs: ['sleep', 'home'], use: () => { ds.director.deeper(); ds.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'mall:bed', label: 'fell asleep on a bed in ' + shop.name, resolved: ds.beings.deeperTarget() }); } });
      } else if (shop.kind === 'aquarium') {
        const tank = w.box(xB - s * 0.8, y + 0.4, z, 1.2, 2.2, 8, ds.look.mat(null, 0x40a0e0, { transparent: true, opacity: 0.55 }), { dyn: true });
        if (tank) { touchShop(tank, 'press your face to the glass', 'water'); for (let k = 0; k < 5; k++) { const f = new T.Mesh(new T.ConeGeometry(0.1, 0.35, 5), w.glow([0xffa040, 0xff60a0, 0xf0f060][k % 3])); f.rotation.z = Math.PI / 2; w.add(f); const ph = k * 1.3; w.each((dt, t) => { f.position.set(xB - s * 0.8, y + 1.2 + Math.sin(t * 0.7 + ph) * 0.6, z + Math.sin(t * 0.3 + ph) * 3.5); f.rotation.y = Math.cos(t * 0.3 + ph) > 0 ? 0 : Math.PI; }); } }
      } else if (shop.kind === 'travel') {
        for (let k = -1; k <= 1; k++) { const ph = ds.director.photoFor('mall', rngOf('travel', z, k)); const pm = ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.textTex(['SEAVIEW', 'THE PLAIN', 'HOME'][k + 1], { bg: '#68c8a8', fg: '#fff', w: 128, h: 96 }), 0xffffff, {}); const p = w.plane(xB - s * 0.22, y + 1.2, z + k * 2.8, 2.0, 1.5, pm, { ry: -s * Math.PI / 2, dyn: true });
          if (p) w.touch(p, { key: 'mall:travel', verb: 'look closer', gaze: 1.6, reach: 3, motifs: ['travel', 'photo'], use: () => ph ? ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo', 'travel'], key: 'mall:travel', label: 'looked into a travel poster' }) : ds.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'mall:travel', label: 'booked a trip at ' + shop.name }) }); }
        w.box(ix, y, z, 1.2, 1.0, 3, w.mat('wood', { c: 0xc8a070 }));
      } else if (shop.kind === 'mirrors') {
        for (let k = -1; k <= 1; k++) w.plane(xB - s * 0.22, y + 0.3, z + k * 2.8, 1.5, 2.6, w.mat('metal', { c: 0xd8e8f0 }), { ry: -s * Math.PI / 2 });
        const mm = w.touch({ at: [xB - s * 0.4, y + 0.3, z], size: [0.4, 2.6, 1.5] }, { key: 'mall:mirror', verb: 'look into it', gaze: 2, motifs: ['mirror', 'eye'], use: () => { ds.anomaly.seen('mirror'); ds.psyche.observe('mirror'); ds.anomaly.flashOnly(); setTimeout(() => ds.director.rebuild({ hue: (ds.director.m.hue || 0) + 1.4, layoutSeed: hash(ds.director.m.layoutSeed, 'mirror'), shuffled: true }), 300); } });
      } else if (shop.kind === 'pets') {
        for (let k = 0; k < 4; k++) w.box(xB - s * 0.6, y + (k % 2) * 1.1, z - 2 + Math.floor(k / 2) * 3, 0.9, 1.0, 1.4, w.mat('metal', { c: 0xc0c0c8, rivets: true }), { solid: false });
        w.collider(xB - s * 0.6, y, z, 1, 2.2, 6);
        const cage = w.touch({ at: [xB - s * 0.6, y, z - 2], size: [1, 1, 1.4] }, { key: 'mall:pets', verb: 'look in the cage', motifs: ['dog', 'home', 'childhood'], use: () => { ds.audio.play('bark', { at: [xB, y + 0.5, z] }); ds.director.link({ kind: 'dog', motifs: ['dog', 'home'], key: 'mall:pets', delay: 1, label: 'looked into an empty cage at ' + shop.name }); } });
      } else if (shop.kind === 'music') {
        for (let k = -2; k <= 2; k++) w.box(ix, y, z + k * 1.6, 1.4, 0.9, 0.9, w.mat('wood', { c: 0x5a3a2a }));
        const rec = w.box(ix, y + 0.9, z, 0.6, 0.06, 0.6, w.col(0x1a1a1a), { dyn: true, solid: false });
        if (rec) { w.each((dt) => { rec.rotation.y += dt * 3.5; }); w.touch(rec, { key: 'mall:record', verb: 'listen', motifs: ['music', 'night'], use: () => { ds.psyche.observe('music'); ds.audio.setMusic({ inst: 'strings', tempo: 0.8, transform: 'slow', at: rec.getWorldPosition(new T.Vector3()), range: 22, k: 0.7, bass: true }); } }); }
      } else if (shop.kind === 'photo') {
        for (let k = 0; k < 8; k++) { const ph = ds.director.photoFor('__any', rngOf('wall', z, k)); if (!ph) break; const p = w.plane(xB - s * 0.22, y + 0.9 + Math.floor(k / 4) * 1.1, z - 3 + (k % 4) * 2, 1.3, 0.98, ds.look.mat(ph.tex, 0xffffff, {}), { ry: -s * Math.PI / 2, dyn: true }); if (p) w.touch(p, { key: 'mall:print', verb: 'look closer', gaze: 1.4, reach: 2.5, motifs: ['photo'], use: () => ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'mall:print', label: 'looked into a print at ' + shop.name }) }); }
      } else {   // toys, clothes: shelves and racks
        for (let k = -1; k <= 1; k++) { w.box(ix, y, z + k * 3, 3.2, 1.4, 0.6, w.mat('metal', { c: 0xe8e8f0 })); for (let q = 0; q < 6; q++) w.box(ix - 1.3 + q * 0.5, y + 1.4, z + k * 3, 0.36, 0.4 + (q % 3) * 0.12, 0.36, w.col([0xf0c838, 0x5ac8f0, 0xf05a8a, 0x8ad85a][(q + k + 4) % 4]), { solid: false }); }
        const shelf = w.touch({ at: [ix, y, z], size: [3.2, 1.8, 0.6] }, { key: 'mall:' + shop.kind, verb: 'pick something up', motifs: shop.motifs, use: () => ds.director.link({ kind: 'thing', motifs: shop.motifs, key: 'mall:' + shop.kind, label: 'picked something up in ' + shop.name }) });
      }
      // a door marked STAFF at the back of every open shop
      const door = w.plane(xB - s * 0.12, y, z + 3.4, 1.0, 2.1, w.mat('door', { c: 0x8a8a94 }), { ry: -s * Math.PI / 2, dyn: true });
      ds.anomaly.door(w, door, { key: 'mall:staff', motifs: ['door', 'empty', 'machine'], kind: 'door', label: 'went through a staff door in ' + shop.name });
      w.light && !dark && r.chance(0.15) && w.light(ix, y + 3.5, z, shop.glow, 0.5, 8);
    }
    function escalator(w, m, x, z0, UP, S, endless, down) {
      const run = 13 * S, z1 = z0 + run, dir = '+z';
      const side = w.mat('metal', { c: 0xc8ccd8 });
      for (const e of [-1, 1]) w.box(x + e * 0.8, 0, z0 + run / 2, 0.15, UP + 1.0, run, side, { solid: false, rx: 0 });
      w.stairs(x, 0, z0 + run / 2, 1.4, UP, run, dir, w.mat('metal', { c: 0x8a8a94, rivets: true }));
      // landing to the gallery
      w.box((x + Math.sign(x) * 8) / 2 + Math.sign(x) * 0.1, UP - 0.3, z1 + 1, Math.abs(Math.sign(x) * 8 - x) + 1.6, 0.3, 2.2, w.mat('tile', { c: 0xf0e4dc, alt: 0xe0d0c8, n: 2 }));
      if (!endless || w.mini) return;
      // the escalator that never arrives: near the top she is carried back to the bottom, the same distance up
      let loops = 0;
      w.zone({ x0: x - 0.8, x1: x + 0.8, z0: z1 - 1.6, z1: z1 - 0.6, y0: UP - 1.4 }, () => {
        loops++;
        if (loops > 3 + rngOf('esc', ds.director.seed)() * 3) { ds.director.link({ kind: 'stairs', motifs: ['stairs', 'empty', 'travel'], key: 'mall:escalator', label: 'rode an escalator that did not arrive' }); return; }
        const P = ds.player.hero.state; P.pos.z -= run * 0.62; P.pos.y -= UP * 0.62; P.visY = P.pos.y;
        ds.anomaly.seen('endlessEscalator'); ds.psyche.observe('loop');
      });
    }
    function fountain(w, m, x, z, dark) {
      const rim = w.mat('tile', { c: 0x5ac8c0, alt: 0xf0f0f0, n: 4 });
      const R = 3.2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; w.box(x + Math.cos(a) * R, 0, z + Math.sin(a) * R, 1.8, 0.6, 0.4, rim, { ry: -a + Math.PI / 2 }); }
      const water = w.cyl(x, 0.05, z, R - 0.1, 0.4, ds.look.mat(ds.look.tex('water', { c: 0x3a9ad8 }), 0xffffff, { glow: true }), { seg: 16, dyn: true });
      w.cyl(x, 0, z, 0.5, 1.6, rim, { seg: 8, solid: true });
      const spray = new T.Mesh(new T.ConeGeometry(1.2, 2.6, 10, 1, true), ds.look.mat(null, 0xe0f4ff, { transparent: true, opacity: 0.3, double: true }));
      spray.position.set(x, 2.8, z); spray.rotation.x = Math.PI; w.add(spray);
      w.each((dt, t) => { spray.scale.set(1 + Math.sin(t * 4) * 0.05, 1 + Math.sin(t * 3) * 0.08, 1); if (water) water.material.map && (water.material.map.offset.y = t * 0.05); });
      if (water) w.touch(water, { key: 'mall:fountain', verb: 'throw a coin', motifs: ['water', 'light', 'childhood'], reach: 4.5, use: () => { ds.audio.play('splash', { at: [x, 0.5, z] }); ds.director.link({ kind: 'water', motifs: ['water', 'ocean'], key: 'mall:fountain', delay: 1.2, label: 'threw a coin into the fountain' }); } });
    }
    function planter(w, m, x, z) {
      w.box(x, 0, z, 1.8, 0.7, 1.8, w.mat('tile', { c: 0xf08ab0, alt: 0xf4e8e0, n: 2 }));
      w.floor(x - 0.8, z - 0.8, x + 0.8, z + 0.8, 0.71, w.mat('sand', { c: 0x5a4030 }));
      w.card(x, 0.7, z, 3.4, 4.6, ds.look.mat(ds.look.tex('palm', { c: 0x3a8a4a }, { size: 64 }), 0xffffff, { alphaTest: 0.5, double: true }));
    }
    function carousel(w, m, x, z, dark) {
      const base = w.cyl(x, 0, z, 4.2, 0.35, w.mat('stripes', { a: 0xf05a8a, b: 0xf0e8d8, n: 12, v: true }), { seg: 16, solid: true, dyn: true });
      const top = w.cone(x, 4.2, z, 4.8, 1.6, w.mat('stripes', { a: 0xf0c838, b: 0xf05a8a, n: 12, v: true }), { seg: 16, dyn: true });
      w.cyl(x, 0.35, z, 0.4, 3.9, w.col(0xf0e0a0), { seg: 8 });
      const ring = new T.Group(); ring.position.set(x, 0.35, z); w.add(ring);
      const horseMat = w.col(0xf8f4ec), poleMat = w.col(0xf0d060);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU, h = new T.Group(); h.position.set(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1); h.rotation.y = -a; ring.add(h);
        const body = new T.Mesh(new T.BoxGeometry(0.35, 0.45, 1.1), i % 3 === 0 ? w.col(0x8ad8f0) : horseMat); body.position.y = 1.2; h.add(body);
        const head = new T.Mesh(new T.BoxGeometry(0.28, 0.5, 0.35), body.material); head.position.set(0, 1.55, 0.55); head.rotation.x = 0.4; h.add(head);
        const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 3.8, 5), poleMat); pole.position.y = 1.9; h.add(pole);
        h.userData.ph = i;
      }
      const lightsOn = !dark;
      w.each((dt, t) => { const sp = lightsOn ? 0.35 : 0.06; ring.rotation.y += dt * sp; if (base) base.rotation.y = ring.rotation.y; ring.children.forEach((h) => { h.children[0].position.y = 1.2 + Math.sin(t * 2 + h.userData.ph) * 0.25; h.children[1].position.y = 1.55 + Math.sin(t * 2 + h.userData.ph) * 0.25; }); });
      ds.audio.loopAt(new T.Vector3(x, 2, z), 'icecream', { every: 9, k: 0.6, range: 28 });
      w.touch({ at: [x + 3.1, 0.5, z], size: [1.2, 1.6, 1.2] }, { key: 'mall:carousel', verb: 'climb on', motifs: ['childhood', 'toy', 'music', 'light'], use: () => ds.director.link({ kind: 'thing', motifs: ['childhood', 'toy', 'music'], key: 'mall:carousel', label: 'climbed onto the carousel' }) });
    }
    function foodCourt(w, m, r, x, z) {
      const tableMat = w.col(0xf8f4ec), seat = w.col(0xf05a8a), umb = w.mat('stripes', { a: 0xf0c838, b: 0xffffff, n: 8, v: true });
      for (let i = 0; i < 6; i++) {
        const tx = x + (i % 3 - 1) * 4.2, tz = z + Math.floor(i / 3) * 5 - 2;
        w.cyl(tx, 0, tz, 0.08, 0.72, w.col(0x8a8a94), { seg: 5 });
        w.cyl(tx, 0.72, tz, 0.75, 0.05, tableMat, { seg: 12, solid: true });
        w.cyl(tx, 0, tz, 0.05, 2.5, w.col(0xe0e0e0), { seg: 5 });
        w.cone(tx, 2.2, tz, 1.5, 0.6, umb, { seg: 8 });
        for (const a of [0, Math.PI]) w.box(tx + Math.cos(a) * 1.05, 0, tz + Math.sin(a) * 1.05, 0.45, 0.45, 0.45, seat);
      }
      // a tray left behind with a melting drink
      const tray = w.box(x - 4.2, 0.77, z - 2, 0.5, 0.03, 0.35, w.col(0xd85a5a), { solid: false, dyn: true });
      if (tray) w.touch(tray, { key: 'mall:tray', verb: 'finish the drink', motifs: ['food', 'cold', 'childhood'], use: () => ds.director.link({ kind: 'cold', motifs: ['cold', 'food'], key: 'mall:tray', label: 'finished someone\'s drink' }) });
    }
    function photoBooth(w, m, r, x, z, bigger) {
      const booth = w.box(x, 0, z, 1.6, 2.3, 1.6, w.mat('stripes', { a: 0xf05a5a, b: 0xf8f0e0, n: 6 }), { dyn: true, solid: false });
      w.collider(x - 0.75, 0, z, 0.1, 2.3, 1.6); w.collider(x + 0.75, 0, z, 0.1, 2.3, 1.6); w.collider(x, 0, z + 0.75, 1.6, 2.3, 0.1);
      w.sign(x, 2.32, z - 0.82, 1.4, 0.3, 'PHOTOS', { bg: '#f8f0e0', fg: '#f05a5a', glow: true, ry: Math.PI });
      w.plane(x, 0.2, z - 0.81, 1.1, 1.9, w.mat('fabric', { c: 0x3a2a5a }), { ry: Math.PI });
      if (w.mini) return;
      if (!bigger) { w.touch({ at: [x, 0.2, z - 0.4], size: [1, 1.9, 0.6] }, { key: 'mall:photobooth', verb: 'have your photograph taken', motifs: ['photo', 'childhood', 'light'], use: () => { ds.anomaly.flashOnly('#ffffff'); ds.director.capture(); ds.director.link({ kind: 'photo', motifs: ['photo'], key: 'mall:photobooth', delay: 1.4, label: 'had a photograph taken' }); } }); return; }
      // bigger inside: a vast pale hall built off to the side of the mall, entered without a cut
      const HX = 46, HZ = 0;
      const hall = w.mat('plaster', { c: 0xf0e8f4 });
      w.floor(HX - 20, HZ - 22, HX + 20, HZ + 22, 0.02, w.mat('check', { a: 0xf4ecf8, b: 0xd8c8e8, n: 2 }, { texOpts: { tile: 3 } }));
      w.wall(HX - 20, HZ - 22, HX + 20, HZ - 22, 0, 18, 0.4, hall); w.wall(HX - 20, HZ + 22, HX + 20, HZ + 22, 0, 18, 0.4, hall);
      w.wall(HX - 20, HZ - 22, HX - 20, HZ + 22, 0, 18, 0.4, hall); w.wall(HX + 20, HZ - 22, HX + 20, HZ + 22, 0, 18, 0.4, hall);
      w.floor(HX - 20, HZ - 22, HX + 20, HZ + 22, 18, w.col(0xe8e0f0), { ceiling: true });
      // a curtain on the hall's south wall: where the booth opens
      w.plane(HX, 0.2, HZ - 21.75, 1.1, 1.9, w.mat('fabric', { c: 0x3a2a5a }), { ry: 0 });
      const chair = ds.anomaly.thing('chair'); chair.position.set(HX, 0, HZ + 10); chair.rotation.y = Math.PI; w.add(chair);
      const ph = ds.director.photoFor('__any', r);
      if (ph) { const p = w.plane(HX, 3, HZ + 21.7, 6, 4.5, ds.look.mat(ph.tex, 0xffffff, { glow: true }), { ry: Math.PI, dyn: true }); if (p) w.touch(p, { key: 'mall:hallphoto', verb: 'walk toward it', gaze: 2.5, reach: 14, motifs: ['photo'], use: () => ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'mall:hallphoto', label: 'walked into a photograph in a hall inside a photo booth' }) }); }
      w.light(HX, 14, HZ, 0xf8f0ff, 1.2, 40);
      const into = w.zone({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.3, z1: z + 0.6 }, () => { const P = ds.player.hero.state; P.pos.x += HX - x; P.pos.z += (HZ - 21) - (z - 0.4); ds.anomaly.seen('biggerInside'); ds.audio.setMuffle(0.4); });
      w.zone({ x0: HX - 0.6, x1: HX + 0.6, z0: HZ - 21.8, z1: HZ - 21.3 }, () => { const P = ds.player.hero.state; P.pos.x += x - HX; P.pos.z += (z - 1.3) - (HZ - 21.5); ds.audio.setMuffle(0); });
    }
    function stairDoor(w, m, x, z) {
      w.box(x, 0, z, 0.2, 2.6, 1.4, w.col(0xe8e0d0), { solid: false });
      w.sign(x - 0.12, 2.25, z, 1.0, 0.25, 'STAIRS', { bg: '#1a3a1a', fg: '#60ff80', ry: -Math.PI / 2 });
      const d = w.plane(x - 0.11, 0, z, 1.0, 2.1, w.mat('door', { c: 0x6a7a6a }), { ry: -Math.PI / 2, dyn: true });
      ds.anomaly.door(w, d, { key: 'mall:stairs', motifs: ['stairs', 'empty', 'height'], kind: 'stairs', label: 'took the stairs' });
    }
    function mannequins(w, m, r) {
      const list = [];
      for (let i = 0; i < 9; i++) {
        const s = r.sign(), x = s * r.range(9.5, 13), z = r.range(-50, 50);
        const f = ds.beings.humanoid({ h: 1.8, body: 0xf4f0ea, legs: 0xf4f0ea, skin: 0xf4f0ea, faceless: true, faceCol: 0xf4f0ea });
        f.position.set(x, 0, z); f.rotation.y = r.range(0, TAU); w.add(f); list.push(f);
      }
      let moved = 0;
      w.each(() => {
        const P = ds.player.pos;
        for (const f of list) {
          const see = ds.player.sees(f.position.clone().setY(1), 1);
          if (see) { f.userData.seen = true; continue; }
          if (!f.userData.seen) continue;
          f.userData.seen = false;
          // a step closer, a new pose, always facing her
          const dx = P.x - f.position.x, dz = P.z - f.position.z, d = Math.hypot(dx, dz);
          if (d > 3.5) { f.position.x += dx / d * Math.min(2.5, d - 3); f.position.z += dz / d * Math.min(2.5, d - 3); }
          f.rotation.y = Math.atan2(dx, dz);
          const p = f.userData.parts; p.armL.rotation.x = r.range(-2.4, 0.3); p.armR.rotation.x = r.range(-2.4, 0.3); p.head.rotation.y = r.range(-0.6, 0.6);
          if (++moved === 6) ds.anomaly.seen('mannequins');
        }
      });
    }
    return {};
  });
