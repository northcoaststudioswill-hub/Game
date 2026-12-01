
  /* ================================================================ PLACE: the plain of tilted things
     An impossible, abstract landscape: a checkerboard plain under a striped sky, with recognisable things at the
     wrong size or the wrong way up. A head the size of a hill, half buried, with a door for a mouth. A chair you can
     walk under. A house on its own. Monoliths that hum. A television the size of a billboard. Arches that change the
     colours when you walk through them. Telephone poles marching to the horizon.
     Anomalies it offers: a field of doors standing on their own, houses hanging upside down from the sky, an edge
     you can walk off, stairs that climb into the sky and stop. */
  DS.module('plain', (ds) => {
    const PALETTES = [
      { a: 0xf4e04a, b: 0xe8463a, sky: [0x3ac8f0, 0xf0a0d8, 0xffffff], pat: [0xff70c0, 0x40d0ff], ground: 0x6a1a3a },
      { a: 0xa8f0d0, b: 0x6a4ad8, sky: [0x1a1050, 0xf06aa0, 0xffd870], pat: [0xffe070, 0x8040c0], ground: 0x20103a },
      { a: 0xf4ece0, b: 0x1a1a24, sky: [0xd8302a, 0xf0c0a0, 0xfff8e8], pat: [0x101010, 0xf8f0e0], ground: 0x2a0a0a },
      { a: 0xf0a8c0, b: 0x50c8a0, sky: [0x2a3a9a, 0xa0e0f0, 0xf8f8d0], pat: [0xf8f0a0, 0x60a0f0], ground: 0x10183a },
      { a: 0xe8d870, b: 0x3a6a3a, sky: [0x5a1a6a, 0xff9a50, 0xffe8b0], pat: [0xff6a3a, 0x3a1a5a], ground: 0x1a0a1a }
    ];
    const palOf = (m) => PALETTES[(m.layoutSeed + (m.loops || 0)) % PALETTES.length];
    ds.env.define({
      id: 'plain', name: 'a plain of impossible things', short: 'the plain', color: '#f0c040', open: true,
      motifs: { sky: 1, fall: 0.8, eye: 0.7, empty: 0.7, door: 0.6, height: 0.6, red: 0.5, mirror: 0.4, stairs: 0.5, toy: 0.3 },
      base: { time: 'noon' }, noTraits: ['unlit', 'day', 'moved'],
      anomalies: ['doorField', 'upsideHouses', 'edgeFall', 'stairsToSky'],
      sky: (m) => {
        const p = palOf(m);
        const night = m.time === 'night';
        return { top: night ? 0x050510 : p.sky[0], mid: night ? 0x1a1040 : p.sky[1], bot: night ? 0x3a2a60 : p.sky[2], ground: p.ground, sun: [160, 38], sunCol: 0xfff8e0, sunSize: 0.6,
          sunKind: (m.layoutSeed % 3) === 0 ? 'eye' : (m.layoutSeed % 3) === 1 ? 'ring' : 'disc', clouds: 0.3, cloudCol: 0xffffff, stars: night ? 1 : 0.2,
          pattern: 1 + (m.layoutSeed % 3), patA: p.pat[0], patB: p.pat[1], horizon: 0.45,
          fog: [p.sky[2], 30, 170], hemi: [0xffffff, p.ground, 1.2], light: [0xffffff, 1.0] };
      },
      bed: (m) => [{ type: 'drone', notes: [36, 43, 48, 55, 62], k: 0.45 }, { type: 'wind', f: 250, k: 0.3 }, { type: 'choir', notes: [60, 64, 67, 71], vowel: 'o', k: 0.18 }, { type: 'distant', sounds: ['horn', 'chime', 'crossing'], k: 0.2 }],
      music: (m, r) => ({ inst: r.pick(['bell', 'choir', 'organ']), tempo: 0.7, transform: r.pick(['slow', 'reverse', 'normal']), k: 0.4, density: 0.4, transpose: r.pick([-5, 0, 7]) }),
      build(w, m, r) {
        const A = m.anoms, p = palOf(m), S = m.scale || 1;
        const lr = rngOf('plain-layout', m.layoutSeed);
        const ground = w.mat('check', { a: p.a, b: p.b, n: 2 }, { texOpts: { tile: 8 } });
        const edge = A.has('edgeFall') ? 52 : 69;
        w.floor(-edge, -edge, edge, edge, 0.02, ground);
        if (A.has('edgeFall')) {
          // the plain stops; below the lip there is only sky
          w.pit(-70, -70, 70, -edge); w.pit(-70, edge, 70, 70); w.pit(-70, -edge, -edge, edge); w.pit(edge, -edge, 70, edge);
          w.box(0, -6.3, 0, edge * 2, 6, edge * 2, w.col(p.ground), { solid: false });
          w.zone({ x0: -70, x1: 70, z0: -70, z1: 70, y1: -3 }, () => { ds.anomaly.seen('edgeFall'); ds.director.link({ kind: 'fall', motifs: ['fall', 'sky'], key: 'plain:edge', label: 'walked off the edge of the plain' }); });
        }
        // the head, half buried, a door for its mouth
        const hx = lr.range(-30, -18), hz = lr.range(10, 30);
        const stone = w.mat('concrete', { c: 0xd8d0c0 });
        w.box(hx, -2, hz, 14 * S, 12 * S, 12 * S, stone);
        w.box(hx, 10 * S - 2, hz, 14.4 * S, 3 * S, 12.4 * S, w.mat('noise', { c: 0x2a2018, k: 0.6 }), { solid: false });
        for (const s of [-1, 1]) { w.box(hx + s * 3 * S, 5 * S - 2, hz + 6 * S, 2.2 * S, 1.2 * S, 0.3, w.col(0xf8f8f0), { solid: false }); w.box(hx + s * 3 * S, 5.1 * S - 2, hz + 6.1 * S, 0.9 * S, 0.9 * S, 0.3, w.glow(0x2a6ad8), { solid: false }); }
        w.box(hx, 2.6 * S - 2, hz + 6.6 * S, 1.6 * S, 2.4 * S, 1.2 * S, stone, { solid: false });
        const mouth = w.plane(hx, 0, hz + 6.02 * S, 1.6, 2.4, w.glow(0x0a0408), { dyn: true });
        ds.anomaly.door(w, mouth, { key: 'plain:mouth', motifs: ['eye', 'door', 'sleep', 'red'], kind: 'door', label: 'walked into the mouth of the buried head' });
        w.anchor('head', hx + 4, 0, hz + 12, Math.PI, ['spawn', 'being', 'watch']);
        // the chair you can walk under
        const cx = lr.range(14, 28), cz = lr.range(-30, -14), red = w.mat('wood', { c: 0xc8283a });
        for (const a of [-1, 1]) for (const b of [-1, 1]) w.box(cx + a * 5, 0, cz + b * 5, 1.2, 9, 1.2, red);
        w.box(cx, 9, cz, 12, 1.2, 12, red);
        w.box(cx, 10.2, cz - 5.4, 12, 11, 1.2, red, { solid: false });
        w.anchor('chair', cx, 0, cz, 0, ['spawn', 'being', 'sleep']);
        // a house standing alone (it is the house that is always there)
        const ux = lr.range(-10, 10), uz = lr.range(-44, -34);
        w.box(ux, 0, uz, 8, 3.2, 7, w.mat('siding', { c: 0xf0e2b6 }));
        w.prism(ux, 3.2, uz, 8.8, 2.4, 7.8, w.mat('shingle', { c: 0x6a3f3a }), { axis: 'x' });
        const hd = w.plane(ux, 0.02, uz + 3.53, 1.0, 2.1, w.mat('door', { c: 0x7a3a2a, glass: 0xffd890 }), { dyn: true });
        ds.anomaly.door(w, hd, { key: 'plain:house', motifs: ['home', 'childhood', 'door', 'warm'], kind: 'home', label: 'opened the door of a house standing on its own' });
        for (const s of [-1, 1]) w.plane(ux + s * 2.4, 1, uz + 3.53, 1.3, 1.3, ds.look.mat(ds.look.tex('window', { lit: true, curtain: 0xe8b0b0 }), 0xffffff, { glow: true }));
        w.anchor('house', ux, 0, uz + 8, Math.PI, ['door', 'home', 'spawn']);
        // monoliths in a ring, humming
        const mx = lr.range(20, 34), mz = lr.range(14, 30);
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; w.box(mx + Math.cos(a) * 7, 0, mz + Math.sin(a) * 7, 1.6, 7 + (i % 3) * 1.5, 0.6, w.col(0x101014), { ry: -a }); }
        const core = w.blob(mx, 2.2, mz, 0.9, w.glow(0xfff0a0), { dyn: true });
        if (core) { w.each((dt, t) => { core.position.y = 2.2 + Math.sin(t) * 0.4; core.rotation.y = t; }); w.touch(core, { key: 'plain:core', verb: 'hold it', motifs: ['light', 'eye', 'sky'], use: () => ds.director.link({ kind: 'thing', motifs: ['light', 'sky', 'eye'], key: 'plain:core', label: 'held the light inside the ring of stones' }) }); }
        w.anchor('ring', mx, 0, mz - 10, 0, ['being', 'far']);
        // a television the size of a billboard
        const tx = lr.range(-40, -28), tz = lr.range(-24, -8);
        w.box(tx, 0, tz, 1.2, 4, 1.2, w.col(0x3a3a3a));
        w.box(tx, 4, tz, 14, 10, 4, w.col(0x4a4038));
        const ph = ds.director.photoFor('plain', r.fork('bigtv'));
        const scr = w.plane(tx, 5, tz + 2.02, 12, 8, ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 8), 0xffffff, { glow: true }), { dyn: true });
        if (scr) w.touch(scr, { key: 'plain:bigtv', verb: 'watch', gaze: 2.2, reach: 22, motifs: ['photo', 'machine', 'eye'], use: () => ph ? ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'plain:bigtv', label: 'watched the enormous television until it was a place' }) : ds.director.link({ kind: 'phone', motifs: ['machine'], key: 'plain:bigtv', label: 'watched static the size of a building' }) });
        if (!w.mini && scr) ds.audio.loopAt(new T.Vector3(tx, 8, tz + 2), 'static', { k: 0.5, range: 40 });
        // arches: walking under one turns the colours
        for (let i = 0; i < 3; i++) {
          const ax = lr.range(-20, 20), az = lr.range(-10, 40), ry = lr.range(0, Math.PI);
          const c = w.col([0xffffff, 0xf8d0e8, 0xd0f0ff][i]);
          const ca = Math.cos(ry), sa = Math.sin(ry);
          for (const s of [-1, 1]) w.box(ax + ca * s * 2.5, 0, az - sa * s * 2.5, 0.8, 6, 0.8, c);
          w.box(ax, 6, az, 6, 0.8, 0.8, c, { ry });
          w.zone({ x0: ax - 1, x1: ax + 1, z0: az - 1, z1: az + 1 }, () => { ds.look.LOOK.hueTarget += 1.9; ds.anomaly.seen('colourDrift'); ds.audio.play('swell', { k: 0.4 }); });
        }
        // telephone poles marching off to the horizon, a phone at the end
        const poles = [];
        for (let k = 0; k < 9; k++) { const x = 44 - k * 0.5, z = -60 + k * 7.5; ds.env.P.pole(w, x, z, 9 - k * 0.4); poles.push([x, 8.6 - k * 0.4, z]); }
        ds.env.P.wires(w, poles, 0x101010);
        ds.anomaly.phoneBooth(w, 47, -4, { key: 'plain:phone' });
        // floating cubes, one reachable by steps
        for (let k = 0; k < 6; k++) { const b = w.box(lr.range(-50, 50), lr.range(6, 18), lr.range(-50, 50), lr.range(2, 5), lr.range(2, 5), lr.range(2, 5), w.col([p.a, p.b, 0xffffff][k % 3]), { dyn: true, solid: false }); if (b) { const y0 = b.position.y, ph2 = k; w.each((dt, t) => { b.position.y = y0 + Math.sin(t * 0.3 + ph2) * 0.8; b.rotation.y = t * 0.05 * (k % 2 ? 1 : -1); }); } }
        // stairs that climb into the sky and stop
        if (A.has('stairsToSky')) {
          const sx = lr.range(-6, 6), sz = lr.range(8, 20);
          w.stairs(sx, 0, sz, 2, 14, 30, '+z', w.mat('concrete', { c: 0xf8f4ec }));
          for (let k = 0; k < 4; k++) w.box(sx, 0, sz - 12 + k * 8, 0.6, 3.5 * k + 1, 0.6, w.col(0xe8e0d8), { solid: false });
          w.zone({ x0: sx - 1.2, x1: sx + 1.2, z0: sz + 13, z1: sz + 15.5, y0: 12 }, () => { ds.anomaly.seen('stairsToSky'); ds.director.link({ kind: 'fall', motifs: ['sky', 'stairs', 'fall', 'height'], key: 'plain:stairs', label: 'climbed the stairs into the sky and stepped off the top' }); });
          w.anchor('stairsFoot', sx, 0, sz - 18, 0, ['spawn', 'stairs']);
        }
        // a field of doors standing on their own
        if (A.has('doorField')) {
          const fx = lr.range(-8, 8), fz = lr.range(-24, -14);
          for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) {
            const d = ds.anomaly.thing('door');
            d.position.set(fx + (a - 2) * 3.2, 0, fz + (b - 1) * 4.5); d.rotation.y = lr.range(-0.3, 0.3);
            w.add(d);
            ds.anomaly.door(w, d.children[1], { key: 'plain:doorfield:' + a + b, motifs: ['door', 'empty'], kind: 'door', label: 'chose one door out of many' });
          }
          w.zone({ x0: fx - 9, x1: fx + 9, z0: fz - 8, z1: fz + 8 }, () => ds.anomaly.seen('doorField'));
          w.anchor('doors', fx, 0, fz + 10, Math.PI, ['spawn', 'door']);
        }
        // houses hanging upside down from the sky
        if (A.has('upsideHouses')) {
          for (let k = 0; k < 5; k++) {
            const x = lr.range(-40, 40), z = lr.range(-40, 40), y = lr.range(26, 34);
            const c = [0xa9d3c4, 0xf1b7a4, 0xf2e2b6, 0xa9c4e6, 0xd6c3e8][k];
            w.box(x, y, z, 7, 3, 8, w.mat('siding', { c }), { solid: false });
            w.prism(x, y, z, 7.6, -2.3, 8.6, w.mat('shingle', { c: 0x6a3f3a }), { axis: 'z' });
            w.plane(x - 3.52, y + 0.4, z, 1.0, 2.1, w.mat('door', { c: 0x7a3a2a }), { ry: -Math.PI / 2, rx: Math.PI });
          }
          w.each(() => { if (ds.player.PL.pitch > 0.7) ds.anomaly.seen('upsideHouses'); });
        }
        // a well with sky in it
        const wx = lr.range(30, 44), wz = lr.range(30, 44);
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; w.box(wx + Math.cos(a) * 1.6, 0, wz + Math.sin(a) * 1.6, 1.1, 0.9, 0.35, w.mat('brick', { c: 0x9a8a7a }), { ry: -a + Math.PI / 2 }); }
        const hole = w.cyl(wx, 0.05, wz, 1.45, 0.02, ds.look.mat(ds.look.tex('stripes', { a: p.pat[0], b: p.pat[1], n: 8 }), 0xffffff, { glow: true }), { seg: 12, dyn: true });
        if (hole) w.touch(hole, { key: 'plain:well', verb: 'lean over', reach: 3, motifs: ['fall', 'water', 'sky'], use: () => ds.director.link({ kind: 'fall', motifs: ['fall', 'water', 'sky'], key: 'plain:well', label: 'leaned too far over the well and fell into its sky' }) });
        // a tree with an eye in it
        const ex = lr.range(-44, -30), ez = lr.range(30, 44);
        ds.env.P.tree(w, ex, ez, 2.4, lr, { c: 0x2a6a4a });
        const eye = w.blob(ex, 7.5, ez + 2.6, 0.7, w.glow(0xf8f8f0), { dyn: true, detail: 1 });
        if (eye) { const pupil = new T.Mesh(new T.CircleGeometry(0.3, 8), w.col(0x101010)); pupil.position.z = 0.72; eye.add(pupil); w.each(() => { eye.lookAt(gb.render.camera.position); }); }
        // anchors
        w.anchor('start', 0, 0, 0, Math.PI * 0.25, ['spawn']);
        w.anchor('sky', 0, 22, 0, 0, ['sky']);
        w.anchor('far', lr.range(-40, 40), 0, 45, Math.PI, ['far', 'watch', 'being']);
        w.anchor('open', 10, 0, 10, 0, ['being', 'point', 'play', 'sleep']);
        w.walk([[-40, 0], [40, 0]]); w.walk([[0, -40], [0, 40]]); w.walk([[-30, -30], [30, 30]]);
      }
    });
    return {};
  });
