
  /* ================================================================ PLACE: the suburb at dusk
     A long street of one- and two-storey houses running north-south, a cross street, a corner shop with a phone booth,
     a playground, utility poles and their sagging wires, porch lights and lamps coming on. Every front door goes
     somewhere. One house is always the same house (the childhood home) and its door always leads home.
     Anomalies it offers: the street that loops, the street that changes as you walk it, the repeating house, windows you
     can walk into, the far end of the cross street that leads out of the dream. */
  DS.module('suburb', (ds) => {
    const PAL = [0xa9d3c4, 0xf1b7a4, 0xf2e2b6, 0xa9c4e6, 0xd6c3e8, 0xe8d0a8, 0xc8dca0, 0xf0f0e8, 0xd8a8a0, 0x9fc0b8];
    const ROOF = [0x6a3f3a, 0x3f4a5a, 0x5a4a3a, 0x7a5a50, 0x3a3a42, 0x56463e];
    const LOT = (i) => -58.5 + 13 * i;
    ds.env.define({
      id: 'suburb', name: 'a neighbourhood at dusk', short: 'the neighbourhood', color: '#e48aa0',
      motifs: { home: 0.9, childhood: 0.7, dog: 0.6, night: 0.4, door: 0.7, window: 0.5, empty: 0.3, plant: 0.4, warm: 0.5, phone: 0.3, travel: 0.2 },
      base: { time: 'dusk' },
      anomalies: ['loopStreet', 'transformStreet', 'repeatingHouse', 'windowEntry', 'fogEdge'],
      sky: (m) => { const s = ds.env.weatherSky(ds.env.skyFor(m.time), m); s.fog = [s.fog[0], Math.min(s.fog[1], 30), Math.min(s.fog[2], 82)]; return s; },
      bed: (m) => {
        if (m.weather === 'snow') return [{ type: 'wind', f: 300, k: 0.5 }, { type: 'distant', sounds: ['crossing', 'horn'], k: 0.2 }];
        if (m.weather === 'rain') return [{ type: 'rain', k: 0.7 }, { type: 'wind', f: 500, k: 0.3 }, { type: 'traffic', k: 0.2 }];
        if (m.time === 'night') return [{ type: 'crickets', k: 0.6 }, { type: 'wind', f: 350, k: 0.25 }, { type: 'dogs', k: 0.3 }, { type: 'distant', sounds: ['horn', 'crossing'], k: 0.25 }];
        return [{ type: 'cicadas', k: 0.35 }, { type: 'crickets', k: 0.25, f: 4600 }, { type: 'traffic', k: 0.3 }, { type: 'dogs', k: 0.25 }, { type: 'chimes', k: 0.3 }, { type: 'distant', sounds: ['icecream', 'crossing', 'horn', 'doorbell'], k: 0.3 }];
      },
      music: (m, r) => ({ inst: m.time === 'night' ? 'epiano' : 'musicbox', tempo: m.age > 0.4 ? 0.9 : 1.5, transpose: 0, density: 0.45, k: 0.45, transform: m.age > 0.4 ? 'slow' : 'normal' }),
      build(w, m, r) {
        const P = ds.env.P, A = m.anoms;
        const dusk = m.time === 'dusk' || m.time === 'night' || m.weather === 'rain';
        const S = m.scale || 1;
        // ---- ground, road, sidewalks
        w.floor(-66, -66, 66, 66, 0, P.ground(w, m, { kind: 'grass', paint: { c: m.age > 0.4 ? 0x7a7a48 : 0x5c7c44 }, tile: 4 }));
        const asphalt = w.mat('asphalt', { c: m.weather === 'rain' ? 0x2c2e36 : 0x45464e }, { texOpts: { tile: 4 } });
        const walkMat = P.ground(w, m, { kind: 'concrete', paint: { c: 0xb8b2a8, seams: true }, tile: 2 });
        const loopZ = A.has('loopStreet') ? 1 : 0;
        const zEnd = 66;
        w.floor(-3.5, -zEnd, 3.5, zEnd, 0.05, asphalt);
        w.floor(-66, -36, 66, -29, 0.055, asphalt);
        for (const s of [-1, 1]) {
          w.box(s * 4.5, 0, 0, 2, 0.12, zEnd * 2, walkMat, { surface: 'concrete' });
          w.box(s * 4.5, 0.12, 0, 0.12, 0.02, zEnd * 2, w.col(0x9a948a), { solid: false });
        }
        const paint = w.glow(m.age > 0.5 ? 0x8a8060 : 0xe8d070);
        for (let z = -zEnd + 2; z < zEnd; z += 6) if (z < -37 || z > -28) w.floor(-0.08, z, 0.08, z + 3, 0.09, paint);
        for (let x = -3; x <= 3; x += 1) w.floor(x - 0.25, -38.2, x + 0.25, -36.4, 0.09, w.glow(0xd8d4c8));
        // a cross-street sidewalk band
        for (const s of [-1, 1]) w.box(s * 40, 0, s > 0 ? -37 : -28, 60, 0.12, 2, walkMat);
        // back fences
        const fence = w.mat('wood', { c: m.age > 0.5 ? 0x6a5a48 : 0x9a7a58, planks: true });
        for (const s of [-1, 1]) { w.box(s * 24, 0, -48.5 - 1.5, 0.15, 1.8, 26, fence); w.box(s * 24, 0, 16.5, 0.15, 1.8, 99, fence); }

        // ---- the houses
        const layout = rngOf('suburb-layout', m.layoutSeed);
        const home = { side: rngOf('home', ds.psyche.state.worldSeed).sign(), lot: rngOf('home-lot', ds.psyche.state.worldSeed).pick([4, 5, 6, 7]) };
        w.data.home = home;
        const repeated = A.has('repeatingHouse') ? { c: PAL[layout.int(0, PAL.length - 1)], roof: ROOF[layout.int(0, ROOF.length - 1)], two: true, garage: true } : null;
        const transform = A.has('transformStreet') ? 0.6 + (m.loops || 0) * 0.35 : 0;
        const lots = [];
        for (const s of [-1, 1]) for (let i = 0; i < 10; i++) {
          if (i === 2) continue;
          const z = LOT(i);
          const kind = i === 3 && s > 0 ? 'playground' : i === 3 && s < 0 ? 'shop' : 'house';
          lots.push({ s, i, z, kind });
        }
        const perm = layout.shuffle(lots.filter((l) => l.kind === 'house').map((l) => l.i));   // when the layout moves, houses swap lots
        for (const lot of lots) {
          const lr = rngOf('lot', m.layoutSeed, lot.s, lot.i);
          if (lot.kind === 'playground') { playground(w, m, r, lot.z); continue; }
          if (lot.kind === 'shop') { cornerShop(w, m, r, lot.z, dusk); continue; }
          const isHome = lot.s === home.side && lot.i === home.lot;
          if (!isHome && m.missing && lr() < m.missing) { emptyLot(w, m, lot.s, lot.z); continue; }
          const strange = transform ? clamp((lot.z + 65) / 130, 0, 1) * transform : 0;
          const style = isHome ? { c: 0xf0e2b6, roof: 0x6a3f3a, two: true, garage: false, chimney: true, home: true }
            : repeated && !isHome ? repeated
            : { c: PAL[(lr.int(0, PAL.length - 1) + (m.shuffled ? perm[lot.i % perm.length] : 0)) % PAL.length], roof: lr.pick(ROOF), two: lr.chance(0.45), garage: lr.chance(0.5), chimney: lr.chance(0.4) };
          house(w, m, lr, lot.s, lot.z, style, strange, dusk, S, isHome);
        }
        // copies of the near ends past the far ends, so a looping street has no seam (visual only)
        if (loopZ && !w.mini) {
          const ghost = ds.build.makeWorld({ name: 'suburb-loop', mini: true, parent: w.root, m, rng: w.rng });
          for (const lot of lots) {
            if (lot.kind !== 'house') continue;
            const lr = rngOf('lot', m.layoutSeed, lot.s, lot.i);
            if (m.missing && lr() < m.missing) continue;
            const style = repeated || { c: PAL[lr.int(0, PAL.length - 1)], roof: lr.pick(ROOF), two: lr.chance(0.45), garage: lr.chance(0.5), chimney: lr.chance(0.4) };
            for (const dz of [130, -130]) if ((dz > 0 && lot.z < -20) || (dz < 0 && lot.z > 20)) house(ghost, m, lr, lot.s, lot.z + dz, style, 0, dusk, S, false);
          }
          ghost.floor(-66, 66, 66, 110, 0, P.ground(ghost, m, { kind: 'grass', paint: { c: 0x5c7c44 }, tile: 4 }));
          ghost.floor(-66, -110, 66, -66, 0, P.ground(ghost, m, { kind: 'grass', paint: { c: 0x5c7c44 }, tile: 4 }));
          ghost.floor(-3.5, 66, 3.5, 110, 0.05, asphalt); ghost.floor(-3.5, -110, 3.5, -66, 0.05, asphalt);
          for (const s of [-1, 1]) { ghost.box(s * 4.5, 0, 88, 2, 0.12, 44, walkMat); ghost.box(s * 4.5, 0, -88, 2, 0.12, 44, walkMat); }
          ghost.finish();
        }
        // far rows of houses beyond the fences: roofs in the haze, the neighbourhood goes on
        const far = w.col(dusk ? 0x5a4a60 : 0x8a9aa8), farRoof = w.col(dusk ? 0x3a2e40 : 0x6a7078);
        for (const s of [-1, 1]) for (let z = -62; z <= 62; z += 11) for (const x of [34, 48, 61]) {
          if (z > -40 && z < -24) continue;
          const fr = rngOf('far', s, z, x, m.layoutSeed);
          if (m.missing && fr() < m.missing) continue;
          const h = fr.range(3, 6);
          w.box(s * x, 0, z, 7, h, 8, far, { solid: false });
          w.prism(s * x, h, z, 7.6, 2.2, 8.6, farRoof, { axis: 'z' });
          if (dusk && fr.chance(0.4)) w.plane(s * (x - 3.52), 1.2, z + fr.range(-2, 2), 0.9, 0.9, w.glow(0xffd080), { ry: -s * Math.PI / 2 });
        }
        // ---- poles, wires and lamps
        const poles = [];
        for (let z = -60; z <= 60; z += 20) { P.pole(w, 6.4, z, 8); poles.push([6.4, 7.6, z]); }
        P.wires(w, poles, 0x1a1418);
        let lit = 0;
        for (let z = -52; z <= 60; z += 26) for (const s of [-1, 1]) {
          const on = dusk && !(m.lightsOut);
          P.lamp(w, s * 5.2, z + (s > 0 ? 13 : 0), 4.6, on, -s);
          if (on && lit < 4 && Math.abs(z + 40) < 50) { w.light(s * 4.0, 4.0, z + (s > 0 ? 13 : 0), 0xffd8a0, 1.4, 14); lit++; }
        }
        // ---- the special things on the street
        fridgeOnCurb(w, m, -5.9, LOT(6) + 4);
        manhole(w, m, 0.6, LOT(8));
        carAt(w, m, r, 2.4, LOT(1) + 2, 0, 0xc84a4a);
        carAt(w, m, r, -2.4, LOT(7) - 3, Math.PI, 0x4a6ac8);
        if (r.chance(0.5)) carAt(w, m, r, 2.4, LOT(9), 0, 0xe0d8c0);
        sprinkler(w, m, 11, LOT(5) + 3);
        lostPoster(w, m, -6.25, LOT(4) + 0.5);
        shrine(w, m, 7.2, LOT(0) - 3);
        // the end of the cross street walks off into the haze
        for (const s of [-1, 1]) w.zone({ x0: s > 0 ? 58 : -70, x1: s > 0 ? 70 : -58, z0: -40, z1: -25 }, () => ds.director.link({ kind: 'edge', motifs: ['empty', 'travel', 'sky'], key: 'suburb:edge', label: 'walked off the end of the street' }));
        // the ends of the main street: loop, or lead out
        for (const s of [-1, 1]) w.zone({ x0: -5.5, x1: 5.5, z0: s > 0 ? 64.6 : -70, z1: s > 0 ? 70 : -64.6 }, () => {
          if (A.has('loopStreet')) ds.anomaly.loop(w, 0, -s * 129.2, 'loopStreet');
          else ds.director.link({ kind: 'edge', motifs: ['empty', 'travel', 'home'], key: 'suburb:end', label: 'followed the street to its end' });
        });
        // ---- anchors
        w.anchor('start', 0.8, 0, -47, 0, ['spawn']);
        w.anchor('cross', 12, 0, -32, -Math.PI / 2, ['spawn', 'vehicle']);
        w.anchor('sky', 0, 18, 6, 0, ['sky']);
        w.anchor('park', 14, 0, LOT(3) - 2, Math.PI, ['spawn', 'photo']);
        w.anchor('window', home.side * 7, 0, LOT(home.lot) + 6, home.side > 0 ? -Math.PI / 2 : Math.PI / 2, ['window']);
        w.anchor('door', home.side * 7.2, 0, LOT(home.lot), home.side > 0 ? -Math.PI / 2 : Math.PI / 2, ['door', 'home']);
        w.anchor('far', -0.8, 0, 40, Math.PI, ['spawn', 'water', 'sleep']);
        // where beings walk and stand
        w.walk([[4.5, -60], [4.5, 60]], ['sidewalk']);
        w.walk([[-4.5, 60], [-4.5, -60]], ['sidewalk']);
        w.walk([[-40, -32.5], [40, -32.5]], ['street']);
        for (const [n, x, z, yaw, tags] of [['lampEnd', -5, 56, Math.PI, ['far', 'watch']], ['porch', home.side * 8.2, LOT(home.lot) - 1.4, 0, ['porch']],
          ['swing', 15.5, LOT(3) + 3, 0, ['play']], ['corner', -7, -27, 0, ['corner', 'point']], ['yard', -12, LOT(7) + 4, 0, ['yard', 'sleep']], ['road', 0, 22, Math.PI, ['road', 'watch']]]) w.anchor(n, x, 0, z, yaw, tags.concat('being'));
        // things that can change while unseen
        w.data.focus = [0, 1.5, 0];
      }
    });

    function house(w, m, r, s, z, st, strange, dusk, S, isHome) {
      const P = ds.env.P;
      const front = s * 9.5, depth = 7, cx = s * (9.5 + depth / 2);
      const hw = 8 + r.range(-0.6, 1.4);
      const H = (st.two ? 5.8 : 3.0) * S * (1 + strange * 1.6);
      const wall = w.mat('siding', { c: st.c });
      const tilt = strange > 0.4 ? r.range(-0.12, 0.12) * strange : 0;
      w.box(cx, 0, z, depth + 0.3, 0.45, hw + 0.3, w.mat('concrete', { c: 0x9a948a }), { solid: false });
      w.box(cx, 0, z, depth, H, hw, wall, { ry: tilt, surface: 'wood' });
      w.prism(cx, H, z, depth + 0.9, 2.3 * S * (1 + strange), hw + 0.8, w.mat('shingle', { c: st.roof }), { axis: 'z', ry: tilt });
      if (strange > 0.7) w.prism(cx, H + 2.1 * S * (1 + strange), z, depth * 0.6, 1.6, hw * 0.6, w.mat('shingle', { c: st.roof }), { axis: 'z' });
      if (st.chimney) w.box(cx + s * 1.2, H + 0.6, z + hw * 0.25, 0.7, 2.4 * S, 0.7, w.mat('brick', { c: 0x8a4a3a }), { solid: false });
      // the door, the porch, the path
      const doorZ = z + (r.chance(0.5) ? -1 : 1) * hw * 0.2;
      const doorY = strange > 0.5 ? strange * 2.4 : 0;
      const doorCol = isHome ? 0x7a3a2a : r.pick([0x7a3a2a, 0x2a4a6a, 0x3a5a3a, 0xe8e0d0, 0x6a2a4a, 0x1a1a1a]);
      const ry = -s * Math.PI / 2;
      const door = w.plane(front - s * 0.03, 0.2 + doorY, doorZ, 1.0 * S, 2.1 * S, w.mat('door', { c: doorCol, glass: dusk ? 0xffd890 : 0x8aa0b0 }), { ry, dyn: true });
      w.box(front - s * 0.6, 0, doorZ, 1.2, 0.22, 1.6, w.mat('concrete', { c: 0xa8a298 }));
      w.box(front - s * 1.25, 0, doorZ, 0.6, 0.11, 1.6, w.mat('concrete', { c: 0xa8a298 }));
      w.box(front - s * 0.8, 2.55 * S, doorZ, 1.6, 0.12, 2.2, w.mat('wood', { c: 0xe8e0d0 }), { solid: false });
      for (const dz of [-0.95, 0.95]) w.box(front - s * 1.5, 0.22, doorZ + dz, 0.12, 2.35 * S, 0.12, w.col(0xe8e0d0), { solid: false });
      if (dusk) { w.box(front - s * 0.12, 2.35 * S, doorZ + 0.75, 0.16, 0.22, 0.16, w.glow(0xffe0a0), { solid: false }); }
      w.floor(Math.min(s * 5.5, front - s * 1.55), doorZ - 0.6, Math.max(s * 5.5, front - s * 1.55), doorZ + 0.6, 0.06, w.mat('concrete', { c: 0xb0aa9e, seams: true }));
      ds.anomaly.door(w, door, { key: isHome ? 'suburb:homedoor' : 'suburb:door', motifs: isHome ? ['home', 'childhood', 'door', 'warm'] : ['door', 'home'], kind: isHome ? 'home' : 'door', label: isHome ? 'opened the door of the house that is always there' : 'opened a front door' });
      // windows
      const floors = st.two ? 2 : 1;
      for (let f = 0; f < floors; f++) for (const dz of [-hw * 0.32, hw * 0.32]) {
        if (f === 0 && Math.abs(z + dz - doorZ) < 1.4) continue;
        const litW = dusk && r.chance(isHome ? 0.9 : 0.5) && !(m.lightsOut);
        const tv = litW && r.chance(0.18);
        const y = (0.95 + f * 2.8) * S * (1 + strange * 0.6);
        const wm = w.mat('window', { lit: litW, curtain: r.pick([0xe8b0b0, 0xf0e0b0, 0xb0c8e8, 0]), figure: litW && r.chance(0.12) });
        const win = w.plane(front - s * 0.03, y, z + dz, 1.3 * S, 1.3 * S, tv ? w.glow(0x6a88ff) : litW ? ds.look.mat(wm.map, 0xffffff, { glow: true }) : wm, { ry, dyn: tv || (litW && m.anoms.has('windowEntry')) });
        if (tv && win) { const base = new T.Color(0x6a88ff); w.each((dt, t) => { const k = 0.6 + 0.4 * Math.sin(t * 7 + z) * Math.sin(t * 3.1 + s); win.material = win.material; win.material.color && win.material.color.setRGB(base.r * k, base.g * k, base.b * (0.8 + k * 0.3)); }); }
        if (win && litW && m.anoms.has('windowEntry') && f === 0) ds.anomaly.windowEntry(w, win, { key: 'suburb:window', motifs: ['window', 'warm', 'home'] });
      }
      // side windows
      for (const e of [-1, 1]) if (r.chance(0.6)) w.plane(cx, 1.0 * S, z + e * (hw / 2 + 0.03), 1.1, 1.1, w.mat('window', { lit: dusk && r.chance(0.3) }), { ry: e > 0 ? 0 : Math.PI });
      // a garage beside it
      if (st.garage) {
        const gz = z + (doorZ > z ? -1 : 1) * (hw / 2 + 2.2);
        if (Math.abs(gz - z) < 6.5) {
          w.box(s * (9.5 + 3.2), 0, gz, 6.4, 2.7 * S, 4.2, wall);
          w.prism(s * (9.5 + 3.2), 2.7 * S, gz, 6.8, 1.2, 4.6, w.mat('shingle', { c: st.roof }), { axis: 'x' });
          w.plane(front + s * 0.05 - s * 0.08, 0.05, gz, 3.4, 2.2, w.mat('stripes', { a: 0xd8d4cc, b: 0xbcb8b0, n: 8 }), { ry });
          w.floor(Math.min(s * 5.5, front), gz - 1.8, Math.max(s * 5.5, front), gz + 1.8, 0.05, w.mat('concrete', { c: 0x9e988e }));
        }
      }
      // the yard: a tree or two, hedges along the sides, a mailbox
      if (r.chance(0.75)) P.tree(w, s * (6.8 + r.range(0, 1.6)), z + r.range(-4.5, 4.5), r.range(0.8, 1.2), r);
      if (r.chance(0.5)) P.tree(w, s * r.range(18, 22), z + r.range(-4, 4), r.range(1, 1.4), r);
      const hedge = w.mat('leaves', { c: 0x3a5a32 });
      if (r.chance(0.6)) w.box(s * 14.5, 0, z - 6.3, 17, 1.05, 0.7, hedge);
      w.cyl(s * 5.9, 0, doorZ + 1.1, 0.05, 1.0, w.col(0x5a4a3a), { seg: 4 });
      const mb = w.box(s * 5.9, 1.0, doorZ + 1.1, 0.5, 0.32, 0.28, w.mat('metal', { c: r.pick([0x2a3a6a, 0xd8d8d0, 0x8a2a2a]) }), { dyn: true, solid: false });
      if (mb) ds.anomaly.mailbox(w, mb, { key: 'suburb:mailbox' });
    }
    function emptyLot(w, m, s, z) {
      w.floor(s * 8, z - 6, s * 22, z + 6, 0.04, w.mat('sand', { c: 0x7a6a52 }, { texOpts: { tile: 4 } }));
      w.box(s * 13, 0, z, 7, 0.25, 8, w.mat('concrete', { c: 0x8a847a }));
    }
    function cornerShop(w, m, r, z, dusk) {
      const s = -1, x0 = 7, x1 = 21;
      const wall = w.mat('stucco', { c: 0xe8e2d0 });
      w.wall(-x0, z - 6, -x0, z + 6, 0, 3.6, 0.25, wall, [{ at: 4, w: 1.6 }, { at: 8.5, w: 4, y0: 0.6, y1: 2.6 }]);
      w.wall(-x1, z - 6, -x1, z + 6, 0, 3.6, 0.25, wall);
      w.wall(-x1, z - 6, -x0, z - 6, 0, 3.6, 0.25, wall);
      w.wall(-x1, z + 6, -x0, z + 6, 0, 3.6, 0.25, wall);
      w.floor(-x1, z - 6, -x0, z + 6, 3.6, w.col(0xd8d4c8), { ceiling: true });
      w.box(-(x0 + x1) / 2, 3.6, z, 14.4, 0.3, 12.4, w.col(0x8a8478), { solid: false });
      w.floor(-x1, z - 6, -x0, z + 6, 0.05, w.mat('tile', { c: 0xe8e8e0, alt: 0xc8d8e0, n: 4 }), { tile: 1 });
      w.sign(-x0 + 0.2, 2.8, z, 7, 0.7, 'MOONLIGHT MART', { ry: Math.PI / 2, bg: '#f4e8c8', fg: '#d83a5a', border: '#3a6ad8', glow: true });
      w.plane(-x0 + 0.06, 0.6, z + 2.5, 4, 2, ds.look.mat(ds.look.tex('window', { lit: true, glass: 0xfff2c0 }, { size: 64 }), 0xffffff, { glow: true }), { ry: Math.PI / 2 });
      // shelves inside
      for (const dz of [-3, 0, 3]) { w.box(-14, 0, z + dz, 5, 1.5, 0.6, w.mat('metal', { c: 0xd8d8d0 })); for (let k = 0; k < 10; k++) w.box(-16.2 + k * 0.45, 0.6 + (k % 3) * 0.32, z + dz + 0.32, 0.32, 0.26, 0.08, w.col([0xd83a3a, 0x3a8ad8, 0xf0c030, 0x3ac87a][k % 4]), { solid: false }); }
      w.box(-9, 0, z - 4.5, 2.5, 1.0, 1, w.mat('wood', { c: 0xa87a50 }));
      if (dusk) w.light(-12, 3.1, z, 0xf0f8ff, 1.1, 10);
      // a cold cabinet inside: another refrigerator
      const fr = w.box(-20.4, 0, z + 3, 0.8, 2.1, 2.4, w.mat('metal', { c: 0xe8f0f4 }), { dyn: true });
      if (fr) w.touch(fr, { key: 'suburb:cooler', verb: 'open', motifs: ['cold', 'light', 'shop'], use: () => ds.director.link({ kind: 'cold', motifs: ['cold'], key: 'suburb:cooler', label: 'opened the drinks cabinet' }) });
      // outside: the vending machine and the phone booth
      const vm = ds.env.P.vending(w, -x0 + 1.2, z - 5.2, -Math.PI / 2, 0x2a6ad8, 'NIGHT\nSODA');
      w.touch(vm, { key: 'suburb:vending', verb: 'touch', motifs: ['machine', 'light', 'shop'], use: () => { ds.audio.play('thud', { at: vm.position }); ds.director.link({ kind: 'thing', motifs: ['machine', 'light', 'shop'], key: 'suburb:vending', delay: 1.2, label: 'bought something from a machine' }); } });
      ds.anomaly.phoneBooth(w, -6.6, z + 7.2, { key: 'suburb:phone' });
    }
    function playground(w, m, r, z) {
      const x = 15;
      w.floor(8, z - 6, 22, z + 6, 0.04, w.mat('sand', { c: m.weather === 'snow' ? 0xe8ecf4 : 0xd8c49a }, { texOpts: { tile: 3 } }));
      const red = w.mat('metal', { c: 0xd84a3a }), blue = w.mat('metal', { c: 0x3a6ad8 }), yel = w.col(0xf0c838);
      // swing set: an A-frame, a beam, two seats on chains (one moves by itself)
      for (const dz of [-2.2, 2.2]) { w.box(x - 0.6, 0, z + dz, 0.1, 2.6, 0.1, red, { rz: 0.22, solid: false }); w.box(x + 0.6, 0, z + dz, 0.1, 2.6, 0.1, red, { rz: -0.22, solid: false }); }
      w.box(x, 2.45, z, 0.12, 0.12, 4.6, red, { solid: false });
      const seats = [];
      for (const dz of [-1, 1]) {
        const pivot = new T.Group(); pivot.position.set(x, 2.45, z + dz); w.add(pivot);
        const seat = new T.Mesh(new T.BoxGeometry(0.45, 0.05, 0.25), yel); seat.position.y = -1.95; pivot.add(seat);
        const chain = new T.Mesh(new T.BoxGeometry(0.02, 1.95, 0.02), w.col(0x8a8a8a)); chain.position.y = -0.97; pivot.add(chain);
        seats.push(pivot);
      }
      w.each((dt, t) => { seats[0].rotation.z = Math.sin(t * 1.4) * 0.45; seats[1].rotation.z = Math.sin(t * 0.3) * 0.04; });
      w.touch({ at: [x, 0.2, z - 1], size: [1, 1, 1] }, { key: 'suburb:swing', verb: 'sit', motifs: ['sky', 'childhood', 'fall'], use: () => ds.director.link({ kind: 'fall', motifs: ['sky', 'childhood', 'fall'], key: 'suburb:swing', label: 'swung too high' }) });
      // slide
      w.box(x + 3, 0, z + 4.4, 1.6, 0.1, 1.2, blue, { solid: false });
      w.stairs(x + 3, 0, z + 3.2, 0.7, 1.9, 1.2, '+z', w.col(0xd8d4c8));
      w.box(x + 3, 1.9, z + 4.4, 1.0, 0.1, 1.0, blue);
      w.box(x + 3, 0.9, z + 6.2, 0.8, 0.08, 2.8, w.mat('metal', { c: 0xc8ccd4 }), { rx: -0.6, solid: false });
      // a roundabout and a spring rider shaped like a dog
      const ra = w.cyl(x - 4, 0, z - 3.5, 1.3, 0.25, w.mat('stripes', { a: 0xf0c838, b: 0xd84a3a, n: 8, v: true }), { seg: 10, dyn: true, solid: true });
      w.each((dt) => { if (ra) ra.rotation.y += dt * 0.25; });
      const rider = w.box(x - 4.5, 0.4, z + 3.5, 0.4, 0.4, 0.9, w.col(0xe8c070), { dyn: true, solid: false });
      if (rider) { const head = new T.Mesh(new T.BoxGeometry(0.35, 0.35, 0.35), w.col(0xe8c070)); head.position.set(0, 0.3, 0.45); rider.add(head); w.each((dt, t) => { rider.rotation.x = Math.sin(t * 2.2) * 0.08; });
        w.touch(rider, { key: 'suburb:rider', verb: 'touch', motifs: ['dog', 'childhood', 'toy'], use: () => ds.director.link({ kind: 'thing', motifs: ['dog', 'childhood', 'toy'], key: 'suburb:rider', label: 'rode the spring dog' }) }); }
      ds.env.P.bench(w, x + 5.5, z - 4.5, 0);
    }
    function fridgeOnCurb(w, m, x, z) {
      const f = w.box(x, 0, z, 0.8, 1.75, 0.75, w.mat('metal', { c: m.age > 0.3 ? 0xc8c0a8 : 0xf0efe8 }), { dyn: true, ry: Math.PI / 2 });
      if (!f) return;
      w.box(x, 0, z + 1.2, 0.6, 0.9, 0.6, w.mat('metal', { c: 0x3a4a3a }));
      w.touch(f, { key: 'suburb:fridge', verb: 'open', motifs: ['cold', 'home', 'food'], use: () => { ds.audio.play('creak', { at: f.position }); ds.director.link({ kind: 'cold', motifs: ['cold', 'food'], key: 'suburb:fridge', delay: 0.6, label: 'climbed into the refrigerator left on the curb' }); } });
    }
    function manhole(w, m, x, z) {
      const lid = w.cyl(x, 0.02, z, 0.6, 0.03, w.mat('metal', { c: 0x4a4a50, rivets: true }), { seg: 12, dyn: true });
      if (lid) w.touch(lid, { key: 'suburb:manhole', verb: 'look', bump: true, reach: 0.9, motifs: ['fall', 'water', 'night'], use: () => ds.director.link({ kind: 'fall', motifs: ['fall', 'water', 'night'], key: 'suburb:manhole', label: 'fell through the manhole' }) });
    }
    function carAt(w, m, r, x, z, ry, color) {
      ds.env.P.car(w, x, z, ry, m.age > 0.5 ? 0x8a7a68 : color, r);
      w.touch({ at: [x, 0, z], size: [2, 1.5, 4.4] }, { key: 'suburb:car', verb: 'get in', motifs: ['travel', 'machine'], use: () => ds.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'suburb:car', label: 'got into a parked car' }) });
    }
    function sprinkler(w, m, x, z) {
      if (m.weather === 'snow') return;
      const head = w.cyl(x, 0, z, 0.08, 0.2, w.col(0x3a8a4a), { dyn: true });
      const spray = new T.Mesh(new T.ConeGeometry(1.8, 1.2, 10, 1, true), ds.look.mat(null, 0xd0e8ff, { transparent: true, opacity: 0.25, double: true }));
      spray.position.set(x, 0.7, z); spray.rotation.x = Math.PI; w.add(spray);
      w.each((dt, t) => { spray.rotation.y = t * 2; spray.scale.setScalar(0.8 + Math.sin(t * 3) * 0.1); });
      if (head) w.touch(spray, { key: 'suburb:sprinkler', verb: 'walk through', bump: true, reach: 1.2, motifs: ['water', 'childhood', 'warm'], use: () => ds.director.link({ kind: 'thing', motifs: ['water', 'childhood'], key: 'suburb:sprinkler', label: 'ran through the sprinkler' }) });
    }
    function lostPoster(w, m, x, z) {
      const photo = ds.director.photoFor('suburb');
      const card = new T.Mesh(new T.PlaneGeometry(0.6, 0.8), ds.look.mat(ds.look.textTex('LOST', { bg: '#f4f0e0', fg: '#1a1a1a', w: 64, h: 80, size: 16 }), 0xffffff, {}));
      card.position.set(x + 0.14, 1.6, z); card.rotation.y = Math.PI / 2; w.add(card);
      if (!photo) return;
      const pic = new T.Mesh(new T.PlaneGeometry(0.5, 0.38), ds.look.mat(photo.tex, 0xffffff, { glow: true }));
      pic.position.set(x + 0.15, 1.52, z); pic.rotation.y = Math.PI / 2; w.add(pic);
      w.touch(pic, { key: 'suburb:poster', verb: 'look closer', gaze: 1.2, reach: 2.2, motifs: ['photo', 'dog'], use: () => ds.director.link({ kind: 'photo', photo, motifs: ['photo'], key: 'suburb:poster', label: 'looked too long at the photograph on the poster' }) });
    }
    function shrine(w, m, x, z) {
      const stone = w.mat('concrete', { c: 0x8a8a80 });
      w.box(x, 0, z, 0.9, 0.5, 0.9, stone);
      w.box(x, 0.5, z, 0.5, 0.75, 0.4, stone);
      w.blob(x, 1.45, z, 0.28, stone, { detail: 1 });
      const bib = w.box(x, 0.98, z + 0.08, 0.52, 0.26, 0.4, w.col(0xc83a3a), { solid: false, dyn: true });
      if (bib) w.touch(bib, { key: 'suburb:shrine', verb: 'bow', gaze: 2.5, reach: 2.5, motifs: ['sleep', 'eye', 'red', 'childhood'], use: () => { ds.audio.play('touch', {}); ds.director.link({ kind: 'thing', motifs: ['sleep', 'red', 'eye'], key: 'suburb:shrine', delay: 1.5, label: 'bowed to the small stone figure' }); } });
    }
    return {};
  });
