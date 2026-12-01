
  /* ================================================================ DIRECTOR
     One dream, from falling asleep to waking:

       title -> falling asleep -> visit(place) -> touches -> link -> transition -> visit ... -> the dream thins -> wake
                                                                              (or a false awakening, and it goes on)
     The dream lasts 3 to 10 minutes, chosen from the seed and the subconscious; events change that (sleeping deeper
     inside the dream adds time, falling out of the world takes some away). The record (places, links, beings, events)
     goes to the journal. A dream seed replays the same dream from the same subconscious. */
  DS.module('director', (ds) => {
    const D = { state: 'title', seed: 0, transitions: 0, place: null, m: null, world: null, record: null, left: 0, length: 0, t: 0, visited: {},
      trans: null, freeze: false, depth: 0, particles: null, nodeIndex: -1, photoTimer: 0, falseWakes: 0 };
    const veil = $('ds-veil'), lids = $('ds-lids');

    function chooseLength(r) {
      const v = ds.psyche.v;
      let s = r.range(180, 600);
      s *= 1 - v.instability * 0.35;
      s *= 1 + v.attachment * 0.25 - v.anxiety * 0.15;
      return clamp(s, 170, 620);
    }
    function chooseEntry(r) {
      if (ds.psyche.state.dreams <= 1) return 'suburb';
      const b = ds.psyche.bias();
      const list = ds.env.list().filter((id) => !ds.env.get(id).hidden && id !== 'bedroom');
      return r.weighted(list.map((id) => {
        const mem = ds.psyche.place(id), P = ds.env.get(id);
        let w = 1 + (mem.visits ? ds.psyche.v.familiarity : b.novelty) + b.homeward * (P.motifs.home || 0) + ds.psyche.v.absurdity * (P.motifs.sky || 0) * 0.6;
        if (mem.last === ds.psyche.state.dreams - 1) w *= 0.6 + b.loops;   // the same place two nights running is less likely
        return [id, w];
      }));
    }

    // ---- falling asleep
    function startDream(seed, opts) {
      opts = opts || {};
      ds.audio.unlock(); ds.audio.restore(0.5);
      ds.journal.hide(); ds.ui.title(false);
      D.seed = seed === undefined || seed === null ? freshSeed() : seed >>> 0;
      const n = ds.psyche.beginDream();
      const r = rngOf('dream', D.seed);
      D.transitions = 0; D.visited = {}; D.depth = 0; D.falseWakes = 0; D.t = 0;
      D.length = D.left = opts.length || chooseLength(r);
      D.record = { n, seed: D.seed, started: Date.now(), nodes: [], edges: [], beings: {}, events: [], anoms: {}, depthMax: 0, ended: null };
      D.state = 'dream';
      const first = opts.place || chooseEntry(r);
      const m = ds.mutate.generate(first, { rng: r.fork('m0') });
      runTransition('asleep', () => visit(first, m, ['spawn'], null), 2.6);
    }

    // ---- arriving somewhere
    function visit(id, m, entrance, via) {
      const P = ds.env.get(id);
      if (!P) return;
      if (D.world) { D.world.dispose(); D.world = null; }
      ds.ui.hideLetter();
      ds.beings.clear();
      if (D.particles) { D.particles.removeFromParent(); D.particles.geometry.dispose(); D.particles = null; }
      const mem = ds.psyche.place(id);
      const r = rngOf('visit', D.seed, D.transitions, id);
      D.place = P; D.m = m;
      ds.anomaly.prepare(m, r.fork('anoms'));
      const w = ds.build.makeWorld({ name: id, m, rng: r.fork('world') });
      try { P.build(w, m, r.fork('build')); } catch (err) { console.error('dreamstate: could not build ' + id, err); }
      ds.anomaly.generic(w, m, r.fork('generic'));
      w.finish();
      D.world = w;
      // sky, grade, gravity, weather
      const sky = P.sky(m);
      ds.look.setSky(Object.assign({ sunKind: 'disc', pattern: 0, horizon: 0.5, sunSize: 0.5, stars: 0, clouds: 0.3 }, sky, m.watchingSun ? { sunKind: 'eye', sunSize: 0.7 } : {}));
      ds.mutate.grade(m);
      ds.look.snapGrade();
      ds.player.setGravity(m.gravity || 1);
      ds.player.PL.scaleTarget = ds.player.PL.scale = 1;
      if (m.weather && m.weather !== 'clear' && m.weather !== 'fog') { D.particles = ds.env.particles(m.weather); gb.render.scene.add(D.particles); }
      // sound: the place's bed; the music either follows from the last place, changes, or stops
      ds.audio.setBed(P.bed(m), via ? 1.2 : 3);
      chooseMusic(P, m, r.fork('music'), via);
      // where to stand
      const tags = entrance || ['spawn'];
      let a = null;
      for (const tg of tags) { const cand = w.anchorList.filter((q) => q.tags.includes(tg)); if (cand.length) { a = r.pick(cand); break; } }
      a = a || w.anchors.start || { x: 0, y: 0, z: 0, yaw: 0 };
      ds.player.place(a.x, a.y, a.z, a.yaw);
      ds.player.enable(true);
      // beings
      ds.beings.populate(w, m, r.fork('beings'));
      // memory
      const known = mem.visits > 0;
      mem.visits++; mem.last = ds.psyche.state.dreams;
      ds.psyche.observe(known ? 'revisit' : 'newPlace');
      if (P.motifs.home > 0.7) ds.psyche.observe('home', 0.5);
      if ((P.motifs.empty || 0) > 0.5 || m.missing > 0.3) ds.psyche.observe('empty', 0.5);
      if (m.time === 'night' || m.lightsOut) ds.psyche.observe('dark', 0.6);
      D.visited[id] = (D.visited[id] || 0) + 1;
      const node = { i: D.record.nodes.length, place: id, name: P.short, notes: m.notes.slice(), t: Math.round(D.t), known, depth: D.depth, color: P.color, time: m.time, weather: m.weather, anoms: [...m.anoms] };
      D.record.nodes.push(node);
      if (via) D.record.edges.push({ from: D.nodeIndex, to: node.i, label: via.label || via.key || via.kind, kind: via.kind, irrational: !!via.irrational, reason: via.reason });
      D.nodeIndex = node.i;
      D.photoTimer = 2.5;
      ds.ui.placeCard(P, m, known);
    }
    function chooseMusic(P, m, r, via) {
      const cur = ds.audio.music;
      const b = ds.psyche.bias();
      const roll = r();
      if (via && cur && roll < 0.22) { D.record.events.push({ t: D.t, what: 'the music followed' }); return; }   // the same music carries over
      if (roll < 0.34 + b.emptiness * 0.15) { ds.audio.setMusic(null); ds.audio.silence(20); return; }   // silence
      const piece = P.music(m, r);
      if (r.chance(b.warp * 0.5)) piece.transform = r.pick(['slow', 'reverse', 'fragment', 'invert']);
      if (r.chance(0.2)) piece.inst = r.pick(['musicbox', 'epiano', 'flute', 'organ', 'strings', 'marimba', 'bell', 'toy', 'choir']);
      ds.audio.setMusic(piece);
    }

    // ---- going somewhere because something was touched
    function link(touch, opts) {
      if (D.state !== 'dream' || D.trans) return false;
      opts = opts || {};
      const go = () => {
        if (D.state !== 'dream' || D.trans) return;
        const res = touch.resolved || ds.links.resolve(touch);
        D.transitions++;
        ds.psyche.observe('link');
        if (res.irrational) ds.psyche.observe('irrational');
        if (touch.kind === 'fall') { ds.psyche.observe('fall'); D.left = Math.max(30, D.left - 25); }
        if (touch.kind === 'home' || touch.kind === 'dog') ds.psyche.observe('home');
        if (D.place) ds.psyche.linked(D.place.id, res.place, touch.key || touch.kind);
        const via = { label: touch.label, key: touch.key, kind: touch.kind, irrational: res.irrational, reason: res.reason };
        runTransition(res.style, () => visit(res.place, res.m, res.entrance, via), touch.kind === 'fall' ? 1.8 : 1.2, ds.env.get(res.place).color);
      };
      if (touch.delay) { D.pending = setTimeout(go, touch.delay * 1000); } else go();
      return true;
    }

    // ---- transitions: a veil over the picture; at its middle the place changes
    function runTransition(style, mid, dur, color) {
      D.trans = { style, mid, dur: dur || 1.2, t: 0, done: false, color: color || '#ffffff' };
      veil.className = 'on ' + style; veil.style.setProperty('--ds-c', color || '#fff');
      veil.style.opacity = 0;
      if (style === 'fall') ds.audio.play('whoosh'); else if (style === 'static') ds.audio.play('static'); else if (style === 'asleep') ds.audio.play('swell', { k: 0.6 }); else ds.audio.play(style === 'melt' ? 'tapestop' : 'swell', { k: 0.5 });
    }
    function tickTransition(dt) {
      const X = D.trans; if (!X) return;
      X.t += dt;
      const k = X.t / X.dur;   // 0..1 covering, 1..2 revealing
      let cover = k < 1 ? smooth(k) : 1 - smooth(k - 1);
      if (X.style === 'melt') { ds.look.LOOK.res = lerp(300, 26, cover); ds.look.applyRes(); }
      if (X.style === 'fall') { ds.player.PL.roll = cover * 0.6; ds.player.PL.pitch = lerp(ds.player.PL.pitch, -1.2, cover * 0.1); }
      if (X.style === 'blink' || X.style === 'asleep') { lids.style.setProperty('--lid', (cover * 51) + '%'); veil.style.opacity = X.style === 'asleep' ? cover : 0; }
      else veil.style.opacity = cover;
      if (!X.done && k >= 1) { X.done = true; try { X.mid(); } catch (err) { console.error(err); } }
      if (k >= 2) {
        D.trans = null; veil.className = ''; veil.style.opacity = 0; lids.style.setProperty('--lid', '0%');
        ds.player.PL.roll = 0;
        if (X.style === 'melt') { ds.look.LOOK.res = ds.look.LOOK.baseRes || 300; ds.look.applyRes(); }
      }
    }

    // ---- the loop
    gb.phase('react', (dt) => {
      tickTransition(dt);
      if (D.state !== 'dream') return;
      D.t += dt;
      if (D.world) D.world.update(dt, gb.time.t);
      if (D.particles) D.particles.userData.tick(dt, gb.time.t);
      ds.beings.update(dt, gb.time.t);
      ds.anomaly.update(dt, gb.time.t);
      if (D.place) ds.psyche.place(D.place.id).time += dt;
      // a photograph of the place, a few seconds after arriving (it may turn up later, on a wall or a poster)
      if (D.photoTimer > 0 && !D.trans) { D.photoTimer -= dt; if (D.photoTimer <= 0) capture(); }
      // the dream thins out toward its end
      if (!D.freeze && !D.trans) D.left -= dt;
      const thin = clamp(1 - D.left / 25, 0, 1);
      ds.audio.setMuffle(Math.max(thin * 0.7, D.wakeK || 0));
      ds.audio.setRate(1 - thin * 0.35 - ds.psyche.v.instability * 0.1);
      ds.look.LOOK.brightTarget = 1 + thin * 0.6;
      if (D.left <= 0 && !D.trans) end();
    });
    function end() {
      const r = rngOf('end', D.seed, D.transitions, D.falseWakes);
      // inside a deeper dream: wake into the one above it. Otherwise sometimes a false awakening first.
      if (D.depth > 0) { D.depth--; D.left = 70; note('surfaced'); link({ kind: 'sleep', motifs: ['sleep'], key: 'surface', label: 'surfaced from a dream within the dream' }); return; }
      if (D.falseWakes < 1 && r.chance(0.28 + ds.psyche.v.instability * 0.4)) {
        D.falseWakes++; D.left = 75 + r.range(0, 60);
        ds.psyche.observe('falseWake');
        note('falseWake');
        const m = ds.mutate.generate('bedroom', { rng: r.fork('fw'), anoms: ['falseAwakening'], force: { night: true } });
        D.transitions++;
        const via = { label: 'woke up', kind: 'sleep', reason: 'a false awakening' };
        runTransition('asleep', () => visit('bedroom', m, ['sleep', 'spawn'], via), 2.2);
        return;
      }
      wake('the dream ended');
    }
    function wake(reason) {
      if (D.state !== 'dream') return;
      D.state = 'waking';
      clearTimeout(D.pending);
      D.record.ended = reason;
      ds.ui.hideLetter();
      ds.audio.play('tapestop'); ds.audio.fadeAll(2.2);
      runTransition('white', () => {
        finish();
        ds.player.enable(false);
        if (D.world) { D.world.dispose(); D.world = null; }
        ds.beings.clear();
        if (D.particles) { D.particles.removeFromParent(); D.particles = null; }
        D.state = 'journal';
        ds.audio.setBed([], 0.5); ds.audio.setMusic(null);
        ds.ui.awake();
        ds.journal.show(D.summary);
      }, 2.2, '#fffaf0');
    }
    function wakePull(k) { D.wakeK = clamp(k / 2.2, 0, 1); if (D.state === 'dream') ds.look.LOOK.brightTarget = Math.max(ds.look.LOOK.brightTarget, 1 + D.wakeK * 0.8); }

    // The dream's record, closed: the journal's entry and the psyche's archive.
    function finish() {
      const R = D.record, ps = ds.psyche;
      const delta = Object.assign({}, ps.session.delta);
      const entry = { n: R.n, seed: R.seed, seedText: seedText(R.seed), when: R.started, secs: Math.round(D.t), nodes: R.nodes, edges: R.edges, beings: R.beings, events: R.events.slice(0, 40),
        anoms: R.anoms, ended: R.ended, depthMax: R.depthMax, delta, mood: ds.journal.classify(delta, R), photo: R.photo || null };
      ps.state.archive.push(entry);
      ps.state.totalTime += D.t;
      ps.save();
      D.summary = entry;
      return entry;
    }

    // Records the journal reads.
    function note(what, data) {
      const R = D.record; if (!R) return;
      if (what === 'touch') { if (data && data.label !== false) R.events.push({ t: Math.round(D.t), what: 'touched', key: data.key, verb: data.verb }); return; }
      if (what === 'being') { const b = R.beings[data.id] || (R.beings[data.id] = { id: data.id, name: data.name, seen: 0, near: 0, touched: 0, places: [] }); b.seen++; if (D.place && !b.places.includes(D.place.short)) b.places.push(D.place.short); return b; }
      if (what === 'anomaly') { R.anoms[data] = (R.anoms[data] || 0) + 1; ds.psyche.state.anomalies[data] = (ds.psyche.state.anomalies[data] || 0) + 1; return; }
      R.events.push({ t: Math.round(D.t), what, data: typeof data === 'string' ? data : undefined });
    }

    // ---- photographs of places: a small picture of the view, kept in the psyche (as an image), shown later
    const PHOTO_TEX = new Map();
    function capture() {
      if (!D.place || D.state !== 'dream') return;
      try {
        const R = gb.render, W = 128, H = 96, rt = new T.WebGLRenderTarget(W, H);
        const cam = R.camera.clone(); cam.aspect = W / H; cam.updateProjectionMatrix();
        R.renderer.setRenderTarget(rt); R.renderer.render(R.scene, cam); R.renderer.setRenderTarget(null);
        const px = new Uint8Array(W * H * 4); R.renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); rt.dispose();
        const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = (y * W + x) * 4; im.data[d] = px[s]; im.data[d + 1] = px[s + 1]; im.data[d + 2] = px[s + 2]; im.data[d + 3] = 255; }
        g.putImageData(im, 0, 0);
        // the photo-print look: warm, faded corners
        const grd = g.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.7); grd.addColorStop(0, 'rgba(255,240,210,0)'); grd.addColorStop(1, 'rgba(60,40,30,.45)'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
        const url = c.toDataURL('image/jpeg', 0.7);
        const ph = { id: hash(url.slice(-200), D.seed, D.transitions) + '', place: D.place.id, time: D.m.time, weather: D.m.weather, notes: D.m.notes.slice(0, 2), dream: D.record.n, url };
        ds.psyche.state.photos.push(ph);
        if (!D.record.photo) D.record.photo = url;
        const node = D.record.nodes[D.nodeIndex]; if (node && !node.photo) node.photo = url;
      } catch (err) { console.warn('dreamstate: no photograph', err); }
    }
    function photoTex(ph) {
      if (PHOTO_TEX.has(ph.id)) return PHOTO_TEX.get(ph.id);
      const img = new Image(), c = document.createElement('canvas'); c.width = 128; c.height = 96;
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
      img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, 128, 96); t.needsUpdate = true; };
      img.src = ph.url;
      PHOTO_TEX.set(ph.id, t);
      return t;
    }
    // A photograph of somewhere else (or of here, older), for a poster, a frame or a TV.
    function photoFor(notPlace, r) {
      const list = ds.psyche.state.photos.filter((p) => p.place !== notPlace && ds.env.get(p.place));
      if (!list.length) return null;
      const ph = (r || rngOf('photo', D.seed, D.transitions, notPlace)).pick(list);
      return Object.assign({ tex: photoTex(ph) }, ph);
    }
    function rebuild(mChange) {   // the same place built again in place (a mirror, a loop that changed the street)
      if (!D.place) return;
      const pos = ds.player.pos.clone(), yaw = gb.camera.cam.yaw, pitch = ds.player.PL.pitch;
      const m = Object.assign({}, D.m, mChange || {}, { anoms: new Set(D.m.anoms) });
      const id = D.place.id;
      if (D.world) { D.world.dispose(); D.world = null; }
      const r = rngOf('rebuild', D.seed, D.transitions, m.loops || 0, m.hue || 0);
      const w = ds.build.makeWorld({ name: id, m, rng: r.fork('world') });
      D.m = m;
      try { D.place.build(w, m, r.fork('build')); } catch (err) { console.error(err); }
      ds.anomaly.generic(w, m, r.fork('generic'), true);
      w.finish(); D.world = w;
      ds.look.setSky(Object.assign({}, D.place.sky(m), m.watchingSun ? { sunKind: 'eye', sunSize: 0.7 } : {}));
      ds.mutate.grade(m);
      ds.beings.rehome(w);
      gb.motion.teleport(ds.player.hero, pos.x, pos.y, pos.z); gb.camera.cam.yaw = yaw; ds.player.PL.pitch = pitch;
    }
    function deeper() {   // sleeping inside the dream
      D.depth++; D.record.depthMax = Math.max(D.record.depthMax, D.depth); D.left += 60;
      ds.psyche.observe('deeper'); note('deeper');
    }

    return { D, startDream, visit, link, wake, wakePull, note, finish, capture, photoFor, photoTex, rebuild, deeper, runTransition,
      get seed() { return D.seed; }, get transitions() { return D.transitions; }, get place() { return D.place; }, get m() { return D.m; },
      get world() { return D.world; }, get visited() { return D.visited; }, get state() { return D.state; }, get summary() { return D.summary; } };
  });
