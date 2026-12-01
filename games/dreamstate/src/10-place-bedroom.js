
  /* ================================================================ PLACE: the bedroom
     A child's bedroom at night: the bed, glow-in-the-dark stars, a television, a window onto the street, a door.
     The game falls asleep here and false awakenings happen here. Following the dog leads here (the childhood home).
     Anomalies it offers: the enormous room (you are very small), the television showing somewhere you have been,
     and the false awakening (it is all right, and then it isn't). */
  DS.module('bedroom', (ds) => {
    ds.env.define({
      id: 'bedroom', name: 'the bedroom you grew up in', short: 'the bedroom', color: '#7a8ad8',
      motifs: { sleep: 1, childhood: 1, home: 0.8, toy: 0.8, window: 0.6, night: 0.6, warm: 0.5, music: 0.4, mirror: 0.3 },
      base: { time: 'night' }, noTraits: ['emptied', 'flooded', 'rain', 'snow', 'ash', 'petals', 'fog'],
      anomalies: ['enormousRoom', 'tvOtherPlace'], beings: { usher: 0.06, giant: 0, shades: 0, fish: 0.05, staticman: 0.05, redwoman: 0.08, sleeper: 0.1, raincoat: 0.25, dog: 0.45 },
      sky: (m) => ds.env.skyFor(m.time, { fog: [0x1a1830, 30, 120], hemi: [0xb0a0d8, 0x302a40, 0.7], light: [0xffd0a0, 0.25] }),
      bed: (m) => [{ type: 'room', k: 0.3 }, { type: 'clock', k: 0.35 }, { type: 'crickets', k: 0.12 }, { type: 'distant', sounds: ['horn', 'crossing'], k: 0.15 }],
      music: (m) => ({ inst: 'musicbox', tempo: 1.2, k: 0.4, density: 0.5, octave: 1 }),
      build(w, m, r) {
        const S = m.anoms.has('enormousRoom') ? 6 : (m.scale || 1);
        if (S > 1.5) ds.anomaly.seen('enormousRoom');
        const X = 3 * S, Z = 2.5 * S, H = 2.7 * S;
        const paper = w.mat('wallpaper', { c: m.time === 'night' ? 0x8a9ad0 : 0xc8d8f0, p: 0xf0e8a0, motif: 'stars' }, { texOpts: { tile: 1.2 * S } });
        const floor = w.mat('wood', { c: 0x9a6a44, planks: true }, { texOpts: { tile: 1.5 * S } });
        w.floor(-X, -Z, X, Z, 0.01, floor);
        w.floor(-X, -Z, X, Z, H, w.col(0x3a3a5a), { ceiling: true });
        // walls: a window in the north wall, the door in the west wall
        w.wall(-X, Z, X, Z, 0, H, 0.2 * S, paper, [{ at: X * 1.2, w: 1.4 * S, y0: 0.9 * S, y1: 2.1 * S }]);
        w.wall(-X, -Z, X, -Z, 0, H, 0.2 * S, paper);
        w.wall(X, -Z, X, Z, 0, H, 0.2 * S, paper);
        w.wall(-X, -Z, -X, Z, 0, H, 0.2 * S, paper, [{ at: Z * 0.6, w: 0.95 * S, y1: 2.1 * S }]);
        w.box(0, 0, Z - 0.12 * S, X * 2, 0.12 * S, 0.04, w.col(0xe8e0d0), { solid: false });
        // glow-in-the-dark stars on the ceiling
        const star = w.glow(0xd8ffb0);
        const sr = rngOf('stars', ds.psyche.state.worldSeed);
        for (let i = 0; i < 28; i++) w.plane(sr.range(-X + 0.3, X - 0.3), H - 0.02, sr.range(-Z + 0.3, Z - 0.3), 0.08 * S, 0.08 * S, star, { flat: true, rx: Math.PI / 2 });
        // the window: night outside, the street's lights far off (or a photograph of somewhere)
        const ph = m.falseWake || m.anoms.has('falseAwakening') ? null : ds.director.photoFor('bedroom', r);
        const view = ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : w.mat('window', { lit: false, glass: 0x1a2a5a, frame: 0xe8e0d0 });
        const win = w.plane(X * 0.2, 0.9 * S, Z + 0.02, 1.4 * S, 1.2 * S, view, { ry: Math.PI, dyn: true });
        w.box(X * 0.2, 0.86 * S, Z - 0.15 * S, 1.6 * S, 0.06 * S, 0.3 * S, w.col(0xe8e0d0), { solid: false });
        if (win) w.touch(win, { key: 'bedroom:window', verb: 'climb out', motifs: ['window', 'night', 'home'], reach: 3 * S, use: () => ds.director.link({ kind: 'window', peek: ph ? ph.place : 'suburb', motifs: ['window', 'night'], key: 'bedroom:window', label: 'climbed out of the bedroom window' }) });
        // curtains
        for (const s of [-1, 1]) w.box(X * 0.2 + s * 0.85 * S, 0.7 * S, Z - 0.16 * S, 0.3 * S, 1.8 * S, 0.06 * S, w.mat('fabric', { c: 0x3a5a9a, p: 0xf0e0a0 }), { solid: false });
        // the bed
        const bx = X - 1.0 * S, bz = -Z + 1.1 * S;
        w.box(bx, 0, bz, 1.2 * S, 0.42 * S, 2.1 * S, w.mat('wood', { c: 0x7a5034 }));
        w.box(bx, 0.42 * S, bz, 1.15 * S, 0.14 * S, 2.05 * S, w.mat('fabric', { c: 0xd85a5a, p: 0xffffff }), { solid: false });
        w.box(bx, 0.56 * S, bz - 0.75 * S, 0.8 * S, 0.12 * S, 0.4 * S, w.col(0xf0f0f0), { solid: false });
        w.box(bx, 0, bz - 1.1 * S, 1.2 * S, 0.9 * S, 0.08 * S, w.mat('wood', { c: 0x7a5034 }), { solid: false });
        const bedRec = w.touch({ at: [bx, 0.4 * S, bz + 0.4 * S], size: [1.1 * S, 0.3 * S, 1.2 * S] }, { key: 'bedroom:bed', verb: 'go back to sleep', motifs: ['sleep', 'home'], use: () => { ds.director.deeper(); ds.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'bedroom:bed', label: 'went back to sleep inside the dream', resolved: ds.beings.deeperTarget() }); } });
        // a dresser with a television
        const dx = -X + 0.5 * S, dz = -Z + 1.4 * S;
        w.box(dx, 0, dz, 0.8 * S, 0.8 * S, 1.4 * S, w.mat('wood', { c: 0xa87a50 }));
        w.box(dx + 0.05 * S, 0.8 * S, dz, 0.55 * S, 0.5 * S, 0.6 * S, w.col(0x3a3430), { solid: false });
        const tvPh = m.anoms.has('tvOtherPlace') ? ds.director.photoFor('bedroom', r.fork('tv')) : null;
        const screen = w.plane(dx + 0.34 * S, 0.88 * S, dz, 0.46 * S, 0.36 * S, tvPh ? ds.look.mat(tvPh.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 10), 0xffffff, { glow: true }), { ry: Math.PI / 2, dyn: true });
        if (screen) {
          w.touch(screen, { key: 'bedroom:tv', verb: 'watch', gaze: 2.2, reach: 3 * S, motifs: ['machine', 'photo', 'light'], use: () => { if (tvPh) { ds.anomaly.seen('tvOtherPlace'); ds.director.link({ kind: 'photo', photo: tvPh, motifs: ['photo'], key: 'bedroom:tv', label: 'watched the television until it was a place' }); } else ds.director.link({ kind: 'phone', motifs: ['machine', 'light'], key: 'bedroom:tv', label: 'watched the static' }); } });
          ds.audio.loopAt(screen.getWorldPosition(new T.Vector3()), 'static', { k: 0.25, range: 6 * S });
        }
        // a game console on the floor, a rug, a toy box, a bookshelf, a desk lamp, posters
        w.floor(-X * 0.4, -Z * 0.5, X * 0.4, Z * 0.4, 0.02, w.mat('carpet', { c: 0x4a8a6a, p: 0xf0d860 }));
        w.box(-X * 0.2, 0.02, -Z * 0.2, 0.35 * S, 0.08 * S, 0.25 * S, w.col(0x8a8a90), { solid: false });
        const toy = w.box(X * 0.55, 0, Z * 0.55, 0.9 * S, 0.55 * S, 0.6 * S, w.mat('stripes', { a: 0xf0c838, b: 0x3a8ad8, n: 6, v: true }), { dyn: true });
        if (toy) w.touch(toy, { key: 'bedroom:toybox', verb: 'open', motifs: ['toy', 'childhood'], use: () => ds.director.link({ kind: 'thing', motifs: ['toy', 'childhood', 'shop'], key: 'bedroom:toybox', label: 'climbed into the toy box' }) });
        w.box(-X + 0.2 * S, 0, Z - 0.8 * S, 0.35 * S, 1.9 * S, 1.2 * S, w.mat('wood', { c: 0x8a5a3a }));
        for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) w.box(-X + 0.25 * S, (0.08 + i * 0.46) * S, Z - 1.3 * S + k * 0.17 * S, 0.22 * S, 0.3 * S, 0.12 * S, w.col([0xc83a3a, 0x3a6ad8, 0xf0c838, 0x3ac87a, 0xe8e0d0][(i + k) % 5]), { solid: false });
        w.sign(X - 0.03, 1.4 * S, 0.4 * S, 0.8 * S, 1.1 * S, 'STAR\nPILOT\n2', { ry: -Math.PI / 2, bg: '#1a1a4a', fg: '#f0d860', glow: false, w: 96, h: 128 });
        w.sign(-X * 0.3, 1.5 * S, -Z + 0.03, 1.0 * S, 0.7 * S, 'THE MOON\nIS A DOOR', { bg: '#e8d8c0', fg: '#3a2a6a', glow: false, w: 128, h: 96 });
        const lampHead = w.cyl(bx - 0.9 * S, 0.62 * S, -Z + 0.3 * S, 0.12 * S, 0.18 * S, w.glow(0xffe0a0), { rTop: 0.06 * S, seg: 8 });
        w.box(bx - 0.9 * S, 0, -Z + 0.3 * S, 0.4 * S, 0.62 * S, 0.4 * S, w.mat('wood', { c: 0xa87a50 }));
        w.light(bx - 0.9 * S, 1.0 * S, -Z + 0.5 * S, 0xffc890, 1.2, 6 * S);
        w.light(X * 0.2, 1.5 * S, Z - 0.6 * S, 0x6a7ad8, 0.6, 7 * S);
        // the door to the hall, and the closet
        const door = w.plane(-X + 0.02, 0, -Z + Z * 0.6 + 0.0, 0.95 * S, 2.1 * S, w.mat('door', { c: 0xe8e0d0 }), { ry: Math.PI / 2, dyn: true });
        ds.anomaly.door(w, door, { key: 'bedroom:door', motifs: ['door', 'home', 'night'], kind: 'door', label: 'opened the bedroom door' });
        const closet = w.plane(0, 0, -Z + 0.02, 1.2 * S, 2.1 * S, w.mat('wood', { c: 0xd8c8a8, planks: true }), { dyn: true });
        if (closet) w.touch(closet, { key: 'bedroom:closet', verb: 'open', motifs: ['night', 'empty', 'eye'], use: () => { ds.psyche.observe('dark'); ds.director.link({ kind: 'thing', motifs: ['night', 'empty', 'eye'], key: 'bedroom:closet', label: 'stepped into the closet' }); } });
        // an alarm clock (the false awakening starts here)
        const clock = w.box(bx - 0.9 * S, 0.8 * S, -Z + 0.3 * S, 0.22 * S, 0.12 * S, 0.1 * S, w.col(0x2a2a2a), { solid: false, dyn: true });
        if (clock) {
          const face = new T.Mesh(new T.PlaneGeometry(0.2, 0.1), ds.look.mat(ds.look.textTex(m.anoms.has('falseAwakening') ? '7:00' : '3:33', { bg: '#100808', fg: '#ff3030', w: 64, h: 32, glow: true }), 0xffffff, { glow: true }));
          face.position.set(0, 0, 0.051); clock.add(face); clock.rotation.y = 0;
          w.data.clockFace = face;
        }
        // anchors: lying in bed is where the dream starts and ends
        w.anchor('start', bx, 0.42 * S, bz + 0.3 * S, -Math.PI / 2, ['spawn', 'sleep']);
        w.anchor('door', -X + 0.8 * S, 0, -Z + Z * 0.6, Math.PI / 2, ['door', 'home', 'spawn']);
        w.anchor('window', X * 0.2, 0, Z - 0.8 * S, Math.PI, ['window']);
        w.anchor('rug', -X * 0.1, 0, 0, 0, ['being', 'play']);
        w.anchor('corner', -X * 0.6, 0, Z * 0.6, 0, ['being', 'watch', 'far']);
        w.walk([[-X * 0.6, 0], [X * 0.4, Z * 0.3]], ['room']);
        // the false awakening: everything is right, and then slowly it isn't
        if (m.anoms.has('falseAwakening')) falseAwakening(w, m, r, S);
      }
    });
    function falseAwakening(w, m, r, S) {
      let t = 0, stage = 0;
      ds.audio.play('chime', { k: 0.4, delay: 1 });
      ds.ui.caption('You wake up.', 3.5);
      w.each((dt) => {
        t += dt;
        if (stage === 0 && t > r.range(16, 26)) { stage = 1; ds.look.LOOK.hueTarget += 0.6; if (w.data.clockFace) w.data.clockFace.material = ds.look.mat(ds.look.textTex('7:6Ɛ', { bg: '#100808', fg: '#ff3030', w: 64, h: 32, glow: true }), 0xffffff, { glow: true }); }
        if (stage === 1 && t > 34) { stage = 2; ds.anomaly.seen('falseAwakening'); ds.audio.speak({ dur: 2.4, k: 0.4, muffled: true, at: [-3 * S, 1.5, -1] }); ds.look.LOOK.warpTarget += 0.08; ds.audio.setMusic({ inst: 'musicbox', tempo: 0.7, transform: 'reverse', k: 0.4 }); }
      });
    }
    return {};
  });
