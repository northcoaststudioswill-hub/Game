
  /* ================================================================ DIRECTOR
     One dream: falling asleep, visits, links and their transitions (done through the filter chain), the dream
     thinning out, a false awakening now and then, waking, and the record the journal reads. 3 to 10 minutes. */
  DL.module('director', (dl) => {
    const C = dl.core;
    const D = { state: 'title', seed: 0, transitions: 0, place: null, m: null, world: null, record: null, left: 0, length: 0, t: 0, visited: {},
      trans: null, freeze: false, depth: 0, nodeIndex: -1, photoTimer: 0, falseWakes: 0, timeScale: 1, base: {} };
    const lids = $('dl-lids');
    const hemi = new T.HemisphereLight(0xb0b0ff, 0x202020, 0.3); C.scene.add(hemi);
    const FILTER_BASE = { feedback: 0, chroma: 0.002, kaleido: 0, warp: 0, grain: 0.06, vignette: 0.55, scan: 0, poster: 0, hue: 0, sat: 1, mirror: 0, invert: 0, flash: 0, bloom: 0.35, edge: 0, swirl: 0, ghost: 0, contrast: 1, bright: 1, tintK: 0, tint: new T.Color(1, 1, 1), flashCol: new T.Color(1, 1, 1) };

    function chooseLength(r) { const v = dl.psyche.v; return clamp(r.range(180, 600) * (1 - v.instability * 0.35) * (1 + v.attachment * 0.25 - v.anxiety * 0.15), 170, 620); }
    function chooseEntry(r) {
      if (dl.psyche.state.dreams <= 1) return 'lanterns';
      const b = dl.psyche.bias();
      return r.weighted(dl.world.list().filter((id) => id !== 'lamp').map((id) => { const mem = dl.psyche.place(id), P = dl.world.get(id);
        let w = 1 + (mem.visits ? dl.psyche.v.familiarity : b.novelty) + b.homeward * (P.motifs.home || 0) + dl.psyche.v.absurdity * (P.motifs.sky || 0) * 0.6;
        if (mem.last === dl.psyche.state.dreams - 1) w *= 0.6 + b.loops; return [id, w]; }));
    }
    function startDream(seed, opts) {
      opts = opts || {};
      dl.audio.unlock(); dl.audio.restore(0.5);
      dl.journal.hide(); dl.ui.title(false);
      D.seed = seed === undefined || seed === null ? freshSeed() : seed >>> 0;
      const n = dl.psyche.beginDream(), r = rngOf('dream', D.seed);
      D.transitions = 0; D.visited = {}; D.depth = 0; D.falseWakes = 0; D.t = 0; D.timeScale = 1;
      D.length = D.left = opts.length || chooseLength(r);
      D.record = { n, seed: D.seed, started: Date.now(), nodes: [], edges: [], beings: {}, events: [], anoms: {}, depthMax: 0, ended: null };
      D.state = 'dream';
      const first = opts.place || chooseEntry(r);
      runTransition('asleep', () => visit(first, dl.dream.mutation(first, { rng: r.fork('m0') }), ['spawn'], null), 2.4);
    }
    function baseFilters() { return D.base; }
    function visit(id, m, entrance, via) {
      const P = dl.world.get(id); if (!P) return;
      if (D.world) { D.world.dispose(); D.world = null; }
      dl.ui.hideLetter(); dl.beings.clear(); dl.beings.TRAIL.pts.length = 0;
      C.body.float = 0; C.body.scale = 1; C.body.frozen = false; D.timeScale = 1;
      const mem = dl.psyche.place(id), r = rngOf('visit', D.seed, D.transitions, id);
      D.place = P; D.m = m;
      dl.anomaly.prepare(m, r.fork('anoms'));
      const w = dl.world.makeWorld(m, r.fork('world'));
      try { P.build(w, m, r.fork('build')); } catch (err) { console.error('dreamloop: could not build ' + id, err); }
      D.world = w;
      // how the place is seen: sky, fog, light, the filters (the place's own, then the mutation's)
      const L = P.look(m);
      dl.gfx.setSky(Object.assign({ visible: true, stars: 0, nebula: 0, aurora: 0, moonSize: 0.02 }, L.sky || {}));
      C.scene.fog = L.fog ? new T.Fog(L.fog[0], L.fog[1] * (m.scale || 1), L.fog[2] * (m.scale || 1)) : null;
      C.scene.background = new T.Color(L.fog ? L.fog[0] : 0x000000);
      hemi.intensity = L.hemi !== undefined ? L.hemi : id === 'lamp' ? 0.04 : 0.35;
      dl.player.torch.visible = id === 'lamp';
      D.base = Object.assign({}, FILTER_BASE, L.filters || {}, m.filters || {});
      D.base.warp = (D.base.warp || 0) + dl.psyche.bias().warp * 0.004;
      C.filters.now(D.base);
      if (m.filters.tint) C.F.tint.copy(m.filters.tint);
      dl.anomaly.generic(w, m, r.fork('generic'));
      dl.world.mount(w);
      C.body.gravity = 17 * (m.gravity || 1);
      dl.audio.setBed(P.bed(m), via ? 1.2 : 3);
      chooseMusic(P, m, r.fork('music'), via);
      let a = null;
      for (const tg of entrance || ['spawn']) { const cand = w.anchorList.filter((q) => q.tags.includes(tg)); if (cand.length) { a = r.pick(cand); break; } }
      a = a || w.anchors.start || { x: 0, y: 0, z: 0, yaw: 0 };
      C.place(a.x, a.y, a.z, a.yaw);
      dl.player.enable(true);
      dl.beings.populate(w, m, r.fork('beings'));
      const known = mem.visits > 0; mem.visits++; mem.last = dl.psyche.state.dreams;
      dl.psyche.observe(known ? 'revisit' : 'newPlace');
      if ((P.motifs.home || 0) > 0.7) dl.psyche.observe('home', 0.5);
      if ((P.motifs.empty || 0) > 0.5 || m.sparse) dl.psyche.observe('empty', 0.5);
      if ((P.motifs.night || 0) > 0.7 || m.filters.bright < 1) dl.psyche.observe('dark', 0.5);
      D.visited[id] = (D.visited[id] || 0) + 1;
      const node = { i: D.record.nodes.length, place: id, name: P.short, notes: m.notes.slice(), t: Math.round(D.t), known, depth: D.depth, color: P.color, anoms: [...m.anoms] };
      D.record.nodes.push(node);
      if (via) D.record.edges.push({ from: D.nodeIndex, to: node.i, label: via.label || via.key || via.kind, kind: via.kind, irrational: !!via.irrational, reason: via.reason });
      D.nodeIndex = node.i; D.photoTimer = 2.5;
      if (dl.dev) dl.dev.refresh();
    }
    function chooseMusic(P, m, r, via) {
      const cur = dl.audio.music, b = dl.psyche.bias(), roll = r();
      if (via && cur && roll < 0.22) { D.record.events.push({ t: D.t, what: 'the music followed' }); return; }
      if (roll < 0.32 + b.emptiness * 0.15) { dl.audio.setMusic(null); dl.audio.silence(20); return; }
      const piece = P.music(m, r);
      if (r.chance(b.warp * 0.5)) piece.transform = r.pick(['slow', 'reverse', 'fragment', 'invert']);
      if (r.chance(0.2)) piece.inst = r.pick(['musicbox', 'epiano', 'flute', 'organ', 'strings', 'marimba', 'bell', 'toy', 'choir']);
      dl.audio.setMusic(piece);
    }
    function link(touch) {
      if (D.state !== 'dream' || D.trans) return false;
      const go = () => {
        if (D.state !== 'dream' || D.trans) return;
        const res = touch.resolved || dl.dream.resolve(touch);
        D.transitions++;
        dl.psyche.observe('link'); if (res.irrational) dl.psyche.observe('irrational');
        if (touch.kind === 'fall' || touch.kind === 'sky') { dl.psyche.observe('fall'); D.left = Math.max(30, D.left - 20); }
        if (touch.kind === 'home') dl.psyche.observe('home');
        if (D.place) dl.psyche.linked(D.place.id, res.place, touch.key || touch.kind);
        const via = { label: touch.label, key: touch.key, kind: touch.kind, irrational: res.irrational, reason: res.reason };
        runTransition(res.style, () => visit(res.place, res.m, res.entrance, via), res.style === 'fall' ? 1.8 : 1.3, dl.world.get(res.place).color);
      };
      if (touch.delay) D.pending = setTimeout(go, touch.delay * 1000); else go();
      return true;
    }
    // ---- transitions: the filters cover the change, then let go
    function runTransition(style, mid, dur, color) {
      D.trans = { style, mid, dur: dur || 1.3, t: 0, done: false, color: new T.Color(color || '#ffffff') };
      dl.audio.play({ fall: 'whoosh', static: 'static', asleep: 'swell', melt: 'tapestop', kaleido: 'chimeUp' }[style] || 'swell', { k: 0.5 });
    }
    function tickTransition(dt) {
      const X = D.trans; if (!X) return;
      X.t += dt;
      const k = X.t / X.dur, cover = k < 1 ? smooth(k) : 1 - smooth(k - 1), F = C.F, B = D.base;
      switch (X.style) {
        case 'flash': F.flash = cover; F.flashCol.copy(X.color); break;
        case 'develop': F.flash = cover; F.flashCol.setRGB(1, 0.98, 0.9); F.bloom = (B.bloom || 0.35) + cover * 2; break;
        case 'white': F.flash = cover; F.flashCol.setRGB(1, 1, 1); break;
        case 'fade': F.bright = (B.bright || 1) * (1 - cover); break;
        case 'smear': F.feedback = Math.max(B.feedback || 0, cover * 0.98); F.warp = (B.warp || 0) + cover * 0.03; F.flash = cover * cover * 0.6; F.flashCol.copy(X.color); break;
        case 'fall': F.swirl = cover * 3; F.feedback = cover * 0.95; F.flash = Math.max(0, cover - 0.6) * 2.5; F.flashCol.setRGB(0, 0, 0); C.body.pitch = lerp(C.body.pitch, -1.3, cover * 0.08); break;
        case 'melt': C.PIC.lines = lerp(dl.ui.baseLines(), 22, cover); C.resize(); F.flash = Math.max(0, cover - 0.85) * 6; F.flashCol.copy(X.color); break;
        case 'static': F.scan = cover; F.grain = (B.grain || 0.06) + cover * 0.9; F.flash = Math.max(0, cover - 0.7) * 3; F.flashCol.setRGB(0.5, 0.5, 0.5); break;
        case 'kaleido': F.kaleido = cover > 0.05 ? 6 + Math.round(cover * 6) : (B.kaleido || 0); F.swirl = cover * 2; F.flash = Math.max(0, cover - 0.75) * 4; F.flashCol.copy(X.color); break;
        case 'blink': case 'asleep': lids.style.setProperty('--lid', (cover * 51) + '%'); if (X.style === 'asleep') F.bright = 1 - cover; break;
      }
      if (!X.done && k >= 1) { X.done = true; try { X.mid(); } catch (err) { console.error(err); } }
      if (k >= 2) {
        D.trans = null; lids.style.setProperty('--lid', '0%');
        if (X.style === 'melt') { C.PIC.lines = dl.ui.baseLines(); C.resize(); }
        C.filters.now(Object.assign({}, D.base, { flash: 0 }));
      }
    }
    // ---- the loop
    C.phase('update', (dt) => {
      tickTransition(dt);
      if (D.state !== 'dream') return;
      D.t += dt;
      const sdt = dt * D.timeScale;
      D.tt = (D.tt || 0) + sdt;
      if (D.world) D.world.update(sdt, D.tt);
      dl.beings.update(sdt, D.tt);
      dl.anomaly.update(dt, D.tt);
      if (D.place) dl.psyche.place(D.place.id).time += dt;
      if (D.photoTimer > 0 && !D.trans) { D.photoTimer -= dt; if (D.photoTimer <= 0) capture(); }
      if (!D.freeze && !D.trans) D.left -= dt;
      const thin = clamp(1 - D.left / 25, 0, 1);
      dl.audio.setMuffle(Math.max(thin * 0.7, D.wakeK || 0));
      dl.audio.setRate(1 - thin * 0.35 - dl.psyche.v.instability * 0.1);
      if (!D.trans) { C.F.bright = (D.base.bright || 1) * (1 + thin * 0.5 + (D.wakeK || 0) * 0.6); C.F.ghost = thin * 0.5; }
      if (D.left <= 0 && !D.trans) end();
    });
    function end() {
      const r = rngOf('end', D.seed, D.transitions, D.falseWakes);
      if (D.depth > 0) { D.depth--; D.left = 70; note('surfaced'); link({ kind: 'thing', key: 'surface', label: 'surfaced from a dream within the dream', resolved: dl.beings.deeperTarget() }); return; }
      if (D.falseWakes < 1 && r.chance(0.28 + dl.psyche.v.instability * 0.4)) {
        D.falseWakes++; D.left = 75 + r.range(0, 60); dl.psyche.observe('falseWake'); note('falseWake');
        const m = dl.dream.mutation('lamp', { rng: r.fork('fw'), anoms: ['falseAwakening'] });
        D.transitions++;
        runTransition('asleep', () => { visit('lamp', m, ['sleep', 'spawn'], { label: 'woke up', kind: 'sleep', reason: 'a false awakening' }); falseAwakening(); }, 2.2);
        return;
      }
      wake('the dream ended');
    }
    function falseAwakening() {
      dl.ui.caption('You wake up.', 3.5); dl.audio.play('chime', { k: 0.4, delay: 1 });
      let t = 0, stage = 0;
      D.world.each((dt) => { t += dt;
        if (stage === 0 && t > 20) { stage = 1; C.filters.to({ hue: C.F.hue + 0.7 }); }
        if (stage === 1 && t > 34) { stage = 2; dl.anomaly.seen('falseAwakening'); dl.audio.speak({ dur: 2.4, k: 0.4, muffled: true }); C.filters.to({ warp: 0.01, feedback: 0.5 }); dl.audio.setMusic({ inst: 'musicbox', tempo: 0.7, transform: 'reverse', k: 0.4 }); } });
    }
    function wake(reason) {
      if (D.state !== 'dream') return;
      D.state = 'waking'; clearTimeout(D.pending);
      D.record.ended = reason; dl.ui.hideLetter();
      dl.audio.play('tapestop'); dl.audio.fadeAll(2.2);
      runTransition('white', () => {
        finish();
        dl.player.enable(false);
        if (D.world) { D.world.dispose(); D.world = null; }
        dl.beings.clear();
        D.state = 'journal';
        dl.audio.setBed([], 0.5); dl.audio.setMusic(null);
        dl.journal.show(D.summary);
      }, 2.2, '#fffaf0');
    }
    function wakePull(k) { D.wakeK = clamp(k / 2.2, 0, 1); }
    function finish() {
      const R = D.record, ps = dl.psyche;
      const entry = { n: R.n, seed: R.seed, seedText: seedText(R.seed), when: R.started, secs: Math.round(D.t), nodes: R.nodes, edges: R.edges, beings: R.beings, events: R.events.slice(0, 40),
        anoms: R.anoms, ended: R.ended, depthMax: R.depthMax, delta: Object.assign({}, ps.session.delta), mood: dl.journal.classify(ps.session.delta, R), photo: R.photo || null };
      ps.state.archive.push(entry); ps.state.totalTime += D.t; ps.save();
      D.summary = entry; return entry;
    }
    function note(what, data) {
      const R = D.record; if (!R) return;
      if (what === 'touch') { if (data && data.label !== false) R.events.push({ t: Math.round(D.t), what: 'touched', key: data.key, verb: data.verb }); return; }
      if (what === 'being') { const b = R.beings[data.id] || (R.beings[data.id] = { id: data.id, name: data.name, seen: 0, near: 0, touched: 0, places: [] }); b.seen++; if (D.place && !b.places.includes(D.place.short)) b.places.push(D.place.short); return b; }
      if (what === 'anomaly') { R.anoms[data] = (R.anoms[data] || 0) + 1; dl.psyche.state.anomalies[data] = (dl.psyche.state.anomalies[data] || 0) + 1; return; }
      R.events.push({ t: Math.round(D.t), what, data: typeof data === 'string' ? data : undefined });
    }
    // ---- photographs: the last finished frame, shrunk, kept in the psyche
    const PHOTO_TEX = new Map();
    function capture() {
      if (!D.place || D.state !== 'dream') return;
      try {
        const rt = C.lastFrame(), W = rt.width, H = rt.height, px = new Uint8Array(W * H * 4);
        C.renderer.readRenderTargetPixels(rt, 0, 0, W, H, px);
        const src = document.createElement('canvas'); src.width = W; src.height = H; const sg = src.getContext('2d'), im = sg.createImageData(W, H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = (y * W + x) * 4; im.data[d] = px[s]; im.data[d + 1] = px[s + 1]; im.data[d + 2] = px[s + 2]; im.data[d + 3] = 255; }
        sg.putImageData(im, 0, 0);
        const c = document.createElement('canvas'); c.width = 128; c.height = 96; const g = c.getContext('2d');
        const sw = Math.min(W, H * 4 / 3), sh = sw * 0.75; g.drawImage(src, (W - sw) / 2, (H - sh) / 2, sw, sh, 0, 0, 128, 96);
        const url = c.toDataURL('image/jpeg', 0.72);
        const ph = { id: hash(url.slice(-200), D.seed, D.transitions) + '', place: D.place.id, notes: D.m.notes.slice(0, 2), dream: D.record.n, url };
        dl.psyche.state.photos.push(ph);
        if (!D.record.photo) D.record.photo = url;
        const node = D.record.nodes[D.nodeIndex]; if (node && !node.photo) node.photo = url;
      } catch (err) { console.warn('dreamloop: no photograph', err); }
    }
    function photoTex(ph) {
      if (PHOTO_TEX.has(ph.id)) return PHOTO_TEX.get(ph.id);
      const img = new Image(), c = document.createElement('canvas'); c.width = 128; c.height = 96;
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, 128, 96); t.needsUpdate = true; };
      img.src = ph.url; PHOTO_TEX.set(ph.id, t); return t;
    }
    function photoFor(notPlace, r) {
      const list = dl.psyche.state.photos.filter((p) => p.place !== notPlace && dl.world.get(p.place));
      if (!list.length) return null;
      const ph = (r || rngOf('photo', D.seed, D.transitions, notPlace)).pick(list);
      return Object.assign({ tex: photoTex(ph) }, ph);
    }
    function deeper() { D.depth++; D.record.depthMax = Math.max(D.record.depthMax, D.depth); D.left += 60; dl.psyche.observe('deeper'); note('deeper'); }
    return { D, startDream, visit, link, wake, wakePull, note, finish, capture, photoFor, photoTex, deeper, runTransition, baseFilters,
      get seed() { return D.seed; }, get transitions() { return D.transitions; }, get place() { return D.place; }, get m() { return D.m; },
      get world() { return D.world; }, get visited() { return D.visited; }, get state() { return D.state; }, get summary() { return D.summary; } };
  });
