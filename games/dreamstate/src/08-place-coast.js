
  /* ================================================================ PLACE: the coastal apartments
     A quiet three-storey apartment block facing the sea: open walkways with railings on each floor, numbered doors,
     washing on the lines, air conditioners, vending machines, a car park with faded lines and a bus stop. Past the
     sea wall: steps down to the sand, a long wooden pier, the sea to the horizon, islands, a lighthouse far off.
     One door on the second floor is open: a small room with tatami, a futon, a television and a radio.
     Anomalies it offers: the tide that comes up while unwatched, stairs to a fourth floor that is not there, the room
     that is bigger inside, the lighthouse beam that finds you. */
  DS.module('coast', (ds) => {
    ds.env.define({
      id: 'coast', name: 'an apartment block by the sea', short: 'the apartments by the sea', color: '#6ab0e8', open: true,
      motifs: { water: 1, ocean: 1, sky: 0.5, height: 0.5, stairs: 0.6, window: 0.5, warm: 0.4, travel: 0.4, sleep: 0.3, empty: 0.4, home: 0.4 },
      base: { time: 'afternoon' }, noTraits: ['flooded'],
      anomalies: ['tide', 'fourthFloor', 'biggerInside', 'lighthouse'],
      sky: (m) => { const s = ds.env.weatherSky(ds.env.skyFor(m.time, m.time === 'afternoon' ? { sun: [178, 9], sunSize: 0.42 } : {}), m); s.fog = [s.fog[0], Math.min(s.fog[1], 35), Math.min(s.fog[2], 120)]; return s; },
      bed: (m) => {
        const L = [{ type: 'waves', k: 0.7, at: [0, 0, 34], range: 70 }, { type: 'wind', f: 500, k: 0.35 }, { type: 'chimes', k: 0.35 }, { type: 'distant', sounds: ['crossing', 'crossing', 'horn'], k: 0.35 }];
        if (m.time !== 'night' && m.weather !== 'rain') L.push({ type: 'gulls', k: 0.4 });
        if (m.time === 'night') L.push({ type: 'crickets', k: 0.3 });
        if (m.weather === 'rain') L.push({ type: 'rain', k: 0.7 });
        L.push({ type: 'talk', at: [-10, 4.5, -27], muffled: true, k: 0.4, range: 14 });
        return L;
      },
      music: (m, r) => ({ inst: r.pick(['flute', 'strings', 'epiano']), tempo: 1.1, k: 0.4, density: 0.5, transpose: -2, bass: r.chance(0.5) }),
      build(w, m, r) {
        const A = m.anoms, P = ds.env.P, S = m.scale || 1;
        const night = m.time === 'night' || m.lightsOut;
        const FH = 3 * S;   // storey height
        // ground: the car park, the road behind, the sea wall, the beach (a hole in the floor filled with sand), the sea
        w.floor(-66, -66, 66, 6, 0, P.ground(w, m, { kind: 'concrete', paint: { c: 0xa8a49a, seams: true }, tile: 3 }));
        w.floor(-34, -21, 34, 4, 0.05, w.mat('asphalt', { c: 0x55565c }, { texOpts: { tile: 4 } }));
        for (let x = -30; x <= 30; x += 3) w.floor(x - 0.06, -14, x + 0.06, -8, 0.08, w.glow(m.age > 0.4 ? 0x8a8a80 : 0xd8d8d0));
        w.floor(-66, -40, 66, -33, 0.05, w.mat('asphalt', { c: 0x45464e }, { texOpts: { tile: 4 } }));
        for (let x = -64; x < 64; x += 6) w.floor(x, -36.58, x + 3, -36.42, 0.09, w.glow(0xe8e0c0));
        w.pit(-70, 7, 70, 70);
        const sand = P.ground(w, m, { kind: 'sand', paint: { c: m.age > 0.4 ? 0xb8a888 : 0xe0cc9e }, tile: 4 });
        w.box(0, -3, 19, 140, 2, 24, sand, { surface: 'gravel' });
        w.floor(-70, 7, 70, 31, -1.0, sand);
        w.box(0, -1, 6.6, 140, 2.0, 1.2, w.mat('concrete', { c: 0xb8b4a8 }));
        for (const x of [-5, 30]) w.stairs(x, -1, 8.2, 2.2, 1, 2, '-z', w.mat('concrete', { c: 0xb0aca0 }));
        // the sea: it starts where the sand ends. Walking in is going somewhere else.
        const seaY = { v: -1.25 - (m.flooded || 0) };
        const sea = w.plane(0, seaY.v, 220, 900, 380, ds.look.mat(ds.look.tex('water', { c: night ? 0x1a2a4a : 0x2a6aa8 }, { tile: 6 }), 0xffffff, { glow: !night && m.weather !== 'rain', vertexColors: false }), { flat: true, dyn: true, tileUV: true });
        if (sea) { sea.material.map.repeat && sea.material.map.repeat.set(1, 1); w.each((dt, t) => { sea.material.map.offset.set(t * 0.004, -t * 0.012); sea.position.y = seaY.v + Math.sin(t * 0.6) * 0.06; }); }
        const foam = w.plane(0, -0.97, 31.2, 140, 1.4, ds.look.mat(null, 0xf8fcff, { transparent: true, opacity: 0.55 }), { flat: true, dyn: true });
        if (foam) w.each((dt, t) => { foam.position.z = 31 + Math.sin(t * 0.7) * 0.8; foam.material.opacity = 0.35 + Math.sin(t * 0.7) * 0.2; });
        w.zone({ x0: -70, x1: 70, z0: 31.6, z1: 80, y1: -0.4 }, () => ds.director.link({ kind: 'water', motifs: ['water', 'ocean'], key: 'coast:sea', label: 'walked into the sea' }));
        // islands and the lighthouse on its headland, far off
        const far = w.col(night ? 0x1a2030 : 0x6a8aa0, {});
        for (const [x, z, s] of [[-120, 190, 30], [60, 230, 44], [150, 200, 22]]) w.blob(x, -2, z, s, far, { sy: 0.35, jitter: 0.25 });
        w.blob(-95, -2, 150, 26, far, { sy: 0.5 });
        w.cyl(-95, 10, 150, 2.2, 16, w.mat('stripes', { a: 0xf0ece4, b: 0xc83a3a, n: 6 }), { rTop: 1.6, seg: 10 });
        w.cyl(-95, 26, 150, 2, 2.2, w.glow(0xfff0b0), { seg: 10 });
        lighthouse(w, m, -95, 27, 150, night || m.weather === 'fog' || m.weather === 'rain', A.has('lighthouse'));
        // the apartment block
        block(w, m, r, FH, night, A);
        // the pier
        const plank = w.mat('wood', { c: m.age > 0.4 ? 0x6a5a48 : 0x9a7a58, planks: true });
        w.box(18, -0.1, 34.5, 3, 0.3, 57, plank, { surface: 'wood' });
        for (let z = 10; z <= 62; z += 4) for (const x of [16.6, 19.4]) w.cyl(x, -3.5, z, 0.18, 4.4, w.mat('bark', { c: 0x4a3a2a }), { seg: 6 });
        for (const x of [16.55, 19.45]) w.box(x, 0.2, 34.5, 0.1, 0.9, 57, plank, { solid: false });
        P.bench(w, 18, 60, 0);
        w.anchor('pierEnd', 18, 0.2, 58, 0, ['being', 'far', 'watch', 'sleep']);
        // a bus stop on the road behind
        w.cyl(-12, 0, -32.6, 0.05, 2.4, w.col(0x5a5a64), { seg: 5, solid: true });
        const sign = w.cyl(-12, 2.4, -32.6, 0.32, 0.06, w.glow(0x3a7ad8), { rx: Math.PI / 2, seg: 12, dyn: true });
        P.bench(w, -10, -32.2, Math.PI);
        if (sign) w.touch(sign, { key: 'coast:busstop', verb: 'wait for the bus', gaze: 3, reach: 5, motifs: ['travel', 'machine'], use: () => { ds.audio.play('horn', {}); ds.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'coast:bus', delay: 1.5, label: 'caught a bus that came' }); } });
        // poles and wires along the road
        const poles = []; for (let x = -60; x <= 60; x += 20) { P.pole(w, x, -38.6, 8); poles.push([x, 7.6, -38.6]); } P.wires(w, poles);
        // cars in the car park
        for (const [x, c] of [[-24, 0xd8d0c0], [-9, 0x4a6a9a], [12, 0x8a3a3a], [21, 0xe8e8e8]]) if (!m.missing || r() > m.missing) P.car(w, x, -11, Math.PI / 2, m.age > 0.5 ? 0x8a7a68 : c, r);
        P.car(w, 28, -11, Math.PI / 2, 0x3a5a3a, r);
        w.touch({ at: [28, 0, -11], size: [4.4, 1.5, 2] }, { key: 'coast:car', verb: 'get in', motifs: ['travel', 'machine'], use: () => ds.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'coast:car', label: 'got into a car in the car park' }) });
        // trees along the back
        for (let x = -60; x <= 60; x += 9) if (Math.abs(x) > 30) P.tree(w, x + r.range(-2, 2), -28 + r.range(-3, 3), 1.1, r, { kind: r.chance(0.5) ? 'pine' : 'round' });
        // tide: the sea comes up while you are not looking at it
        if (A.has('tide')) {
          let seenSea = true;
          w.each((dt) => {
            const look = ds.player.forward().z > 0.2;
            if (!look && seenSea) { seenSea = false; }
            if (look && !seenSea) { seenSea = true; if (seaY.v < 1.5) { seaY.v += 0.55; ds.anomaly.seen('tide'); ds.audio.play('splash', { at: [0, 0, 20], k: 0.6 }); } }
            if (ds.player.pos.y < seaY.v - 0.5) ds.director.link({ kind: 'water', motifs: ['water', 'ocean'], key: 'coast:tide', label: 'the water came up to meet me' });
          });
        }
        // anchors
        w.anchor('start', -2, 0, -4, Math.PI * 0.0, ['spawn']);
        w.anchor('beach', -8, -1, 20, 0, ['spawn', 'water', 'being', 'sleep']);
        w.anchor('walk2', -6, FH, -22.2, Math.PI / 2, ['spawn', 'stairs', 'being']);
        w.anchor('walk3', 2, FH * 2, -22.2, -Math.PI / 2, ['being', 'watch', 'far']);
        w.anchor('road', -14, 0, -36, Math.PI / 2, ['vehicle', 'spawn']);
        w.anchor('pier', 18, 0.2, 22, 0, ['spawn', 'photo', 'being']);
        w.anchor('sky', 0, 16, 10, 0, ['sky']);
        w.anchor('lot', 6, 0, -6, 0, ['being', 'point', 'corner']);
        w.walk([[-30, -17], [30, -17]]); w.walk([[18, 12], [18, 58]]); w.walk([[-40, 18], [40, 18]]); w.walk([[-24, -22.2], [8, -22.2]]);
      }
    });

    function rail(w, y, za, x0, x1, gaps, mat) {
      const segs = []; let a = x0;
      for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g0 > a) segs.push([a, g0]); a = Math.max(a, g1); }
      if (x1 > a) segs.push([a, x1]);
      for (const [p, q] of segs) {
        w.box((p + q) / 2, y, za, q - p, 1.0, 0.08, mat);
        w.box((p + q) / 2, y + 1.0, za, q - p, 0.08, 0.14, w.col(0x5a8aa0), { solid: false });
      }
    }
    function block(w, m, r, FH, night, A) {
      const wall = w.mat('stucco', { c: m.age > 0.4 ? 0xc8c0a8 : 0xe8e2d0 });
      const slabMat = w.mat('concrete', { c: 0xb8b4aa, seams: true });
      const railMat = w.mat('metal', { c: 0x8ab8c8 });
      const doorCols = [0x3a8a8a, 0x4a7aa8, 0x8a5a3a, 0x3a8a8a];
      const lr = rngOf('coast-layout', m.layoutSeed);
      const openUnit = { i: lr.int(1, 6), f: 1 };
      const X0 = -24, N = 8, Z0 = -31, Z1 = -23;
      for (let f = 0; f < 3; f++) for (let i = 0; i < N; i++) {
        const x = X0 + i * 4 + 2, y = f * FH;
        const isOpen = i === openUnit.i && f === openUnit.f;
        if (isOpen) apartment(w, m, r, x, y, FH, Z0, Z1, wall, A.has('biggerInside'));
        else w.box(x, y, (Z0 + Z1) / 2, 3.98, FH - 0.02, Z1 - Z0, wall);
        // the front: a door, a window, the number, an air conditioner, a meter
        const num = (f + 1) + '0' + (i + 1);
        if (!isOpen) {
          const door = w.plane(x - 0.8, y + 0.02, Z1 + 0.03, 0.9, 2.0, w.mat('door', { c: lr.pick(doorCols) }), { dyn: true });
          ds.anomaly.door(w, door, { key: 'coast:door', motifs: ['door', 'home', 'warm'], kind: 'door', label: 'opened the door of number ' + num });
        }
        w.sign(x - 0.8, y + 2.15, Z1 + 0.04, 0.4, 0.16, num, { bg: '#e8e4d8', fg: '#2a2a2a', glow: false, w: 64, h: 24 });
        const lit = night && lr.chance(0.4);
        w.plane(x + 0.9, y + 1.0, Z1 + 0.03, 1.3, 1.0, lit ? ds.look.mat(ds.look.tex('window', { lit: true, curtain: 0xf0e0c0 }), 0xffffff, { glow: true }) : w.mat('window', { lit: false, frame: 0xd8d8d0, curtain: lr.pick([0xe8d8b0, 0xb0c8d8, 0]) }));
        if (lr.chance(0.6)) w.box(x + 1.4, y + 0.1, Z1 + 0.35, 0.8, 0.55, 0.45, w.mat('metal', { c: 0xe8e8e0 }), { solid: false });
        if (f > 0 && lr.chance(0.5)) laundry(w, x, y + 2.25, Z1 + 1.2, lr);
      }
      // walkways and railings, the roof
      const xL = -26, xR = 8;
      for (const f of [1, 2]) {
        w.box((xL + xR) / 2, f * FH - 0.25, -22.2, xR - xL, 0.25, 1.6, slabMat);
        const gaps = f === 1 ? [[-1.7, 0.1], [-16.1, -14.3]] : [[xL - 1, -24.1], [-1.7, 0.1]];
        rail(w, f * FH, -21.42, xL, xR, gaps, railMat);
      }
      w.box((X0 + X0 + N * 4) / 2, FH * 3, (Z0 + Z1) / 2, N * 4 + 0.4, 0.4, Z1 - Z0 + 0.4, w.col(0x9a948a));
      // the stairs: up from the car park to the second floor, along to the third, and (sometimes) on to a fourth
      const stair = w.mat('concrete', { c: 0xa8a49a, seams: true });
      w.stairs(4, 0, -20.6, 1.6, FH, 8, '-x', stair);
      w.box(-0.8, FH - 0.25, -20.6, 1.6, 0.25, 1.6, slabMat);
      w.box(-15.2, FH - 0.25, -20.6, 1.6, 0.25, 1.6, slabMat);
      w.stairs(-20, FH, -20.6, 1.6, FH, 8, '-x', stair);
      w.box(-24.8, FH * 2 - 0.25, -20.6, 1.6, 0.25, 1.6, slabMat);
      for (const [x0, x1, y] of [[0, 8, 0], [-24, -16, FH]]) rail(w, y, -19.78, x0, x1, [], railMat);
      if (A.has('fourthFloor')) {
        w.box(-0.8, FH * 2 - 0.25, -20.6, 1.6, 0.25, 1.6, slabMat);
        w.stairs(4, FH * 2, -20.6, 1.6, FH, 8, '+x', stair);
        w.box(8.8, FH * 3 - 0.25, -20.6, 1.6, 0.25, 2.4, slabMat);
        w.box(9.6, FH * 3, -20.6, 0.2, 2.6, 2.4, wall);
        const d = w.plane(9.48, FH * 3, -20.6, 0.9, 2.0, w.mat('door', { c: 0x8a2a2a }), { ry: -Math.PI / 2, dyn: true });
        w.sign(9.47, FH * 3 + 2.15, -20.6, 0.4, 0.16, '401', { bg: '#e8e4d8', fg: '#2a2a2a', glow: false, w: 64, h: 24, ry: -Math.PI / 2 });
        ds.anomaly.door(w, d, { key: 'coast:401', motifs: ['stairs', 'height', 'door', 'empty'], kind: 'stairs', label: 'opened the door of number 401, on the fourth floor' });
        w.zone({ x0: 7, x1: 10, z0: -22, z1: -19, y0: FH * 3 - 0.5 }, () => ds.anomaly.seen('fourthFloor'));
      }
      // vending machines and a bicycle by the stairs, mailboxes, potted plants
      const vm = ds.env.P.vending(w, 10.5, -24, -Math.PI / 2, 0xd83a3a, 'COLD\nTEA');
      w.touch(vm, { key: 'coast:vending', verb: 'buy something', motifs: ['machine', 'cold', 'light'], use: () => { ds.audio.play('thud', { at: vm.position }); ds.director.link({ kind: 'cold', motifs: ['cold', 'machine'], key: 'coast:vending', delay: 1.2, label: 'bought a cold tea from a machine' }); } });
      ds.env.P.vending(w, 10.5, -25.2, -Math.PI / 2, 0x3a7ad8, 'COFFEE');
      for (let k = 0; k < 8; k++) w.box(-25.5 + k * 0.35, 0.9, -22.9, 0.3, 0.3, 0.25, w.mat('metal', { c: 0xc8c8c0 }), { solid: false });
      for (const x of [-20, -8, 4]) { w.box(x, 0, -22.4, 0.5, 0.5, 0.5, w.col(0xb86a3a)); w.blob(x, 0.8, -22.4, 0.45, w.mat('leaves', { c: 0x4a7a3c })); }
    }
    function laundry(w, x, y, z, r) {
      w.box(x, y, z, 3.6, 0.02, 0.02, w.col(0x8a8a8a), { solid: false });
      for (let k = 0; k < 3; k++) {
        const sheet = w.plane(x - 1.2 + k * 1.2, y - 0.95, z, 0.9, 0.95, ds.look.mat(null, r.pick([0xf8f4ec, 0xe8d0d8, 0xc8d8f0, 0xf0e8b0]), { double: true }), { dyn: true });
        if (sheet) { sheet.geometry.translate(0, -0.47, 0); sheet.position.y += 0.95; const ph = r() * 6; w.each((dt, t) => { sheet.rotation.x = Math.sin(t * 1.6 + ph) * 0.25 - 0.15; }); }
      }
    }
    function apartment(w, m, r, x, y, FH, Z0, Z1, wall, bigger) {
      const x0 = x - 2, x1 = x + 2;
      const inner = w.mat('plaster', { c: 0xf0e8d8 });
      w.wall(x0, Z1, x1, Z1, y, FH, 0.15, wall, [{ at: 1.2, w: 0.95, y1: 2.0 }]);
      w.wall(x0, Z0, x1, Z0, y, FH, 0.15, wall, [{ at: 2, w: 1.6, y0: 0.9, y1: 2.0 }]);
      w.wall(x0, Z0, x0, Z1, y, FH, 0.15, inner); w.wall(x1, Z0, x1, Z1, y, FH, 0.15, inner);
      w.floor(x0, Z0, x1, Z1, y + 0.06, w.mat('tatami', { c: 0xb9b07a }, { texOpts: { tile: 1.8 } }));
      w.floor(x0, Z0, x1, Z1, y + FH - 0.05, w.col(0xe8e0d0), { ceiling: true });
      // the door stands open
      w.plane(x0 + 1.2 + 0.45, y, Z1 + 0.5, 0.9, 2.0, w.mat('door', { c: 0x3a8a8a }), { ry: Math.PI / 2 });
      // a futon, a low table, a television, a radio, a fridge
      w.box(x0 + 1.1, y + 0.06, Z0 + 2.4, 1.6, 0.18, 2.1, w.mat('fabric', { c: 0xf0f0f0, p: 0x6a8ad8 }), { solid: false });
      const fut = w.touch({ at: [x0 + 1.1, y + 0.1, Z0 + 2.4], size: [1.6, 0.4, 2.1] }, { key: 'coast:futon', verb: 'lie down', motifs: ['sleep', 'home', 'ocean'], use: () => { ds.director.deeper(); ds.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'coast:futon', label: 'lay down on the futon in the open apartment', resolved: ds.beings.deeperTarget() }); } });
      w.box(x0 + 2.6, y + 0.06, Z0 + 4.6, 0.9, 0.35, 0.7, w.mat('wood', { c: 0x8a5a3a }));
      const ph = ds.director.photoFor('coast', r.fork('tv'));
      w.box(x1 - 0.35, y + 0.06, Z0 + 1.2, 0.5, 0.45, 0.6, w.col(0x3a3430));
      const scr = w.plane(x1 - 0.61, y + 0.12, Z0 + 1.2, 0.48, 0.36, ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 8), 0xffffff, { glow: true }), { ry: -Math.PI / 2, dyn: true });
      if (scr && ph) w.touch(scr, { key: 'coast:tv', verb: 'watch', gaze: 2, reach: 3, motifs: ['photo', 'machine'], use: () => ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'coast:tv', label: 'watched the television in the open apartment' }) });
      const radio = ds.anomaly.thing('radio'); radio.position.set(x0 + 2.6, y + 0.41, Z0 + 4.6); w.add(radio);
      if (!w.mini) ds.audio.loopAt(radio.getWorldPosition(new T.Vector3()), 'talk', { radio: true, k: 0.5, range: 12 });
      const fr = w.box(x1 - 0.45, y + 0.06, Z1 - 1.0, 0.7, 1.4, 0.65, w.mat('metal', { c: 0xf0f0e8 }), { dyn: true });
      if (fr) w.touch(fr, { key: 'coast:fridge', verb: 'open', motifs: ['cold', 'food', 'home'], use: () => ds.director.link({ kind: 'cold', motifs: ['cold', 'food'], key: 'coast:fridge', label: 'opened the refrigerator in someone else\'s apartment' }) });
      w.light(x, y + 2.5, (Z0 + Z1) / 2, 0xffe0b0, 0.9, 7);
      // the back window: another place in it, or the trees behind
      const view = ds.director.photoFor('coast', r.fork('win'));
      const win = w.plane(x0 + 2, y + 0.9, Z0 + 0.09, 1.6, 1.1, view ? ds.look.mat(view.tex, 0xffffff, { glow: true }) : w.mat('window', { lit: false, glass: 0x5a7a5a }), { dyn: true });
      if (win) w.touch(win, { key: 'coast:backwindow', verb: 'climb through', motifs: ['window', 'home'], use: () => ds.director.link({ kind: 'window', peek: view ? view.place : null, motifs: ['window'], key: 'coast:backwindow', label: 'climbed out of the back window' }) });
      w.anchor('flat', x0 + 1.4, y + 0.06, Z1 - 1.4, Math.PI, ['sleep', 'window', 'door', 'home']);
      // bigger inside: the back wall is not there any more. The room goes on, much further than the building does.
      // (It is built forty metres below, in a hole in the floor covered over at ground level, and entered without a cut.)
      if (bigger && !w.mini) {
        const D = 40, yb = y - D;
        w.pit(x0 - 0.5, Z0 - 40, x1 + 0.5, Z1 - 0.2);
        w.collider(x, -0.4, Z0 - 20, 5, 0.4, 41);   // the ground over the hole, behind the building
        const hall = w.mat('wallpaper', { c: 0xe8dcc0, p: 0xc8b090, motif: 'diamonds' }, { texOpts: { tile: 1.5 } });
        w.floor(x0, Z0 - 38, x1, Z1, yb + 0.06, w.mat('tatami', { c: 0xb9b07a }, { texOpts: { tile: 1.8 } }), { solid: true, thick: 0.3 });
        w.floor(x0, Z0 - 38, x1, Z1, yb + FH - 0.05, w.col(0xe8e0d0), { ceiling: true });
        w.wall(x0, Z0 - 38, x0, Z1, yb, FH, 0.15, hall); w.wall(x1, Z0 - 38, x1, Z1, yb, FH, 0.15, hall); w.wall(x0, Z0 - 38, x1, Z0 - 38, yb, FH, 0.15, hall);
        w.wall(x0, Z1, x1, Z1, yb, FH, 0.15, wall, [{ at: 1.2, w: 0.95, y1: 2.0 }]);
        w.box(x0 + 1.1, yb + 0.06, Z0 + 2.4, 1.6, 0.18, 2.1, w.mat('fabric', { c: 0xf0f0f0, p: 0x6a8ad8 }), { solid: false });
        w.box(x0 + 2.6, yb + 0.06, Z0 + 4.6, 0.9, 0.35, 0.7, w.mat('wood', { c: 0x8a5a3a }));
        for (let k = 1; k < 7; k++) w.box(x, yb + FH - 0.6, Z0 - k * 5.5, 4, 0.6, 0.12, w.mat('wood', { c: 0x6a4a2a }), { solid: false });
        w.light(x, yb + 2.4, Z0 - 18, 0xffd8a0, 0.9, 16);
        const end = w.plane(x, yb + 0.06, Z0 - 37.9, 0.9, 2, w.mat('door', { c: 0xe8e0d0 }), { dyn: true });
        ds.anomaly.door(w, end, { key: 'coast:deep', motifs: ['door', 'home', 'childhood'], kind: 'home', label: 'walked to the end of a room much longer than its building' });
        const shiftY = (dy) => { const P = ds.player.hero.state; P.pos.y += dy; P.visY += dy; };
        w.zone({ x0: x0 + 0.1, x1: x1 - 0.1, z0: Z0, z1: Z0 + 0.75, y0: y - 0.5, y1: y + 2 }, () => { shiftY(-D); ds.anomaly.seen('biggerInside'); });
        w.zone({ x0: x0 + 0.6, x1: x0 + 1.8, z0: Z1 - 0.1, z1: Z1 + 0.6, y0: yb - 0.5, y1: yb + 2 }, () => shiftY(D));
      }
    }
    function lighthouse(w, m, x, y, z, on, finds) {
      if (!on && !finds) return;
      const beam = new T.Mesh(new T.ConeGeometry(14, 160, 12, 1, true), ds.look.mat(null, 0xfff4c0, { transparent: true, opacity: 0.12, double: true, glow: true }));
      beam.geometry.translate(0, -80, 0); beam.rotation.z = Math.PI / 2;
      const piv = new T.Group(); piv.position.set(x, y, z); piv.add(beam); w.add(piv);
      let found = false;
      w.each((dt, t) => {
        piv.rotation.y = t * 0.35;
        if (!finds || found) return;
        const P = ds.player.pos, ang = Math.atan2(-(P.z - z), P.x - x);
        const d = angDiff(piv.rotation.y, ang);
        if (Math.abs(d) < 0.04 && Math.hypot(P.x - x, P.z - z) < 260) { found = true; ds.anomaly.seen('lighthouse'); ds.anomaly.flashOnly('#fff8d0'); ds.director.link({ kind: 'thing', motifs: ['light', 'ocean', 'eye'], key: 'coast:lighthouse', delay: 0.5, label: 'the lighthouse beam found me' }); }
      });
    }
    return {};
  });
