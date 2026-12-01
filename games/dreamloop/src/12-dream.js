
  /* ================================================================ DREAM: mutations and associations
     mutation(id, o) -> m: how a place has changed since last time. Traits change how it is built (bigger, thinner,
     rearranged, lighter) or how it is seen (the filters: older, inside out, folded into a pattern, smeared, like an
     old broadcast, mirrored, bending, drawn in lines, darker). Some visits are exactly as before.
     resolve(touch) -> where a touch leads: symbolic links first (a photograph, home, light, water, sky, sleep, an
     earlier place decades older), then motif scoring against every place with the subconscious, memory and each
     object's hidden affinity, and sometimes no reason at all. Same seed and subconscious, same answers. */
  DL.module('dream', (dl) => {
    const TRAITS = {
      older: { w: () => 0.45, apply: (m, r) => { m.age = r.range(0.45, 0.8); m.filters.tintK = m.age * 0.7; m.filters.grain = 0.14; m.filters.tint = new T.Color(1.1, 0.95, 0.72); }, note: 'older' },
      enormous: { w: (b) => 0.3 + b.warp * 0.3, apply: (m, r) => { m.scale = r.pick([1.5, 1.9]); }, note: 'enormous' },
      sparse: { w: (b) => 0.2 + b.emptiness * 0.6, apply: (m) => { m.sparse = true; }, note: 'thinned out' },
      recolor: { w: (b) => 0.35 + b.warp * 0.3, apply: (m, r) => { m.hueShift = r.int(1, 5); m.filters.hue = r.range(0.8, 2.6) * r.sign(); }, note: 'the wrong colour' },
      inverted: { w: (b) => 0.08 + b.warp * 0.3, apply: (m) => { m.filters.invert = 0.85; }, note: 'inside out' },
      kaleido: { w: (b) => 0.1 + b.warp * 0.4, apply: (m, r) => { m.filters.kaleido = r.pick([4, 6, 8]); }, note: 'folded into a pattern' },
      trails: { w: (b) => 0.2 + b.loops * 0.4, apply: (m) => { m.filters.feedback = 0.86; }, note: 'smeared with trails' },
      broadcast: { w: (b) => 0.2 + b.homeward * 0.2, apply: (m) => { m.filters.scan = 0.45; m.filters.poster = 7; m.filters.chroma = 0.006; }, note: 'like an old broadcast' },
      mirrored: { w: (b) => 0.15 + b.warp * 0.2, apply: (m) => { m.filters.mirror = 1; }, note: 'mirrored' },
      light: { w: (b) => 0.15 + b.warp * 0.3, apply: (m, r) => { m.gravity = r.pick([0.3, 0.45]); }, note: 'light as a feather' },
      warped: { w: (b) => b.warp * 0.8 + 0.05, apply: (m, r) => { m.filters.warp = r.range(0.006, 0.02); m.filters.swirl = r.range(-0.5, 0.5); }, note: 'bending' },
      lines: { w: (b) => 0.1 + b.novelty * 0.2, apply: (m) => { m.filters.edge = 0.75; }, note: 'drawn in lines' },
      moved: { w: (b) => 0.2 + b.mutation * 0.4, apply: (m, r) => { m.layoutSeed = hash(m.layoutSeed, 'moved', r()); m.moved = true; }, note: 'rearranged' },
      dim: { w: (b) => 0.15 + b.darkness * 0.6, apply: (m) => { m.filters.bright = 0.6; m.filters.vignette = 0.9; }, note: 'darker' }
    };
    const CLASH = { inverted: ['lines'], lines: ['inverted'], kaleido: ['mirrored'], mirrored: ['kaleido'] };
    function mutation(id, o) {
      o = o || {};
      const P = dl.world.get(id), mem = dl.psyche.place(id), b = dl.psyche.bias();
      const r = o.rng || rngOf('mutate', dl.director.seed, id, dl.director.transitions);
      const m = { place: id, visit: mem.visits, normal: false, layoutSeed: mem.layoutSeed || mem.seed, scale: 1, sparse: false, hueShift: 0, age: 0, gravity: 1, filters: {},
        anoms: new Set(), loops: 0, notes: [], traits: [] };
      const forced = Object.keys(o.force || {});
      const first = mem.visits === 0;
      if (!forced.length && r.chance(first ? 0.6 : 0.18 + (1 - b.mutation) * 0.22)) { m.normal = true; m.notes.push(first ? 'as it is' : 'exactly as before'); }
      else {
        const want = forced.length ? 0 : first ? 1 : 1 + (r.chance(b.mutation) ? 1 : 0) + (r.chance(b.warp * 0.6) ? 1 : 0);
        const taken = new Set();
        const take = (k) => { if (!TRAITS[k] || taken.has(k) || (CLASH[k] || []).some((c) => taken.has(c))) return; taken.add(k); TRAITS[k].apply(m, r); m.traits.push(k); m.notes.push(TRAITS[k].note); };
        for (const k of forced) take(k);
        for (let i = 0; i < want; i++) take(r.weighted(Object.keys(TRAITS).map((k) => [k, TRAITS[k].w(b)])));
      }
      if (o.older) { take2(m, r); }
      if (m.moved) mem.layoutSeed = m.layoutSeed;
      const nA = m.normal ? (r.chance(0.35) ? 1 : 0) : r.int(1, 2 + Math.round(b.warp * 2));
      for (const a of r.shuffle(P.anomalies || []).slice(0, nA)) m.anoms.add(a);
      for (const a of o.anoms || []) m.anoms.add(a);
      return m;
    }
    function take2(m, r) { if (!m.traits.includes('older')) { TRAITS.older.apply(m, r); m.traits.push('older'); } m.age = Math.max(m.age, 0.75); m.filters.tintK = 0.6; m.notes.push('decades older'); }
    const describe = (m) => m.notes.length ? m.notes.join(', ') : 'as it is';

    // ---- associations
    const ENTRY = { door: ['door', 'spawn'], home: ['door', 'home', 'spawn'], window: ['window', 'spawn'], fall: ['sky'], sky: ['sky'], edge: ['spawn'], vehicle: ['spawn'],
      photo: ['photo', 'spawn'], cold: ['spawn'], sleep: ['sleep', 'spawn'], water: ['water', 'spawn'], light: ['spawn'], thing: ['spawn'], being: ['spawn'], mirror: ['spawn'], phone: ['spawn'] };
    const STYLE = { door: 'flash', home: 'flash', window: 'develop', fall: 'fall', sky: 'fall', edge: 'fade', vehicle: 'smear', photo: 'develop', cold: 'white', sleep: 'blink',
      water: 'melt', light: 'kaleido', thing: 'flash', being: 'blink', mirror: 'kaleido', phone: 'static', irrational: 'melt' };
    const SYMBOL = { home: 'lamp', sleep: 'lamp', light: ['lanterns', 'folds'], water: ['swarm', 'lanterns'], sky: ['folds', 'dunes', 'swarm'], cold: ['dunes'] };
    function score(id, touch, cur, b, r) {
      const P = dl.world.get(id), mem = dl.psyche.place(id);
      let s = 0.25;
      for (const mo of touch.motifs || []) s += (P.motifs[mo] || 0) * 1.1;
      s += b.homeward * ((P.motifs.home || 0) + (P.motifs.childhood || 0)) * 0.6 + b.darkness * (P.motifs.night || 0) * 0.6 + b.emptiness * (P.motifs.empty || 0) * 0.5;
      s += dl.psyche.v.absurdity * (P.motifs.sky || 0) * 0.5;
      s += mem.visits === 0 ? b.novelty * 0.8 : dl.psyche.v.familiarity * 0.4;
      if (id === cur) s += b.loops * 0.9 - 0.55;
      const l = dl.psyche.state.links[cur + '>' + id];
      if (l && touch.key && l.via[touch.key]) s += dl.psyche.v.familiarity * 1.2 + 0.2;
      if (rngOf('affinity', dl.psyche.state.worldSeed, touch.key || 'thing').pick(dl.world.list()) === id) s += 0.7;
      if ((dl.director.visited[id] || 0) > 0) s -= 0.25 * (1 - b.loops);
      return Math.max(0.02, s * r.range(0.75, 1.25));
    }
    function resolve(touch) {
      const D = dl.director, cur = D.place ? D.place.id : null;
      const r = rngOf('link', D.seed, D.transitions, touch.key || touch.kind);
      const b = dl.psyche.bias(), places = dl.world.list();
      let place = null, mo = {}, kind = touch.kind || 'thing', reason = 'association', irrational = false;
      if (kind === 'photo' && touch.photo) { place = touch.photo.place; reason = 'into the photograph'; }
      else if (kind === 'vehicle') { const past = Object.entries(dl.psyche.state.places).filter(([id, p]) => p.visits > 0 && id !== cur && dl.world.get(id)).map(([id]) => id); place = past.length ? r.pick(past) : r.pick(places.filter((p) => p !== cur)); mo = { older: true }; reason = 'an earlier place, decades older'; }
      else if (kind === 'cold') { place = r.pick(places.filter((p) => p !== cur)); mo = { force: { recolor: true, dim: true } }; reason = 'cold'; }
      else if (kind === 'mirror') { place = cur || r.pick(places); mo = { force: { mirrored: true, recolor: true } }; reason = 'the other side of the mirror'; }
      else if (SYMBOL[kind] && r.chance(0.65)) { const s = SYMBOL[kind]; place = Array.isArray(s) ? r.pick(s) : s; reason = kind; }
      if (!place && r.chance(b.irrational * 0.5)) { place = r.pick(places); irrational = true; reason = 'no reason'; mo = { force: Object.fromEntries(r.shuffle(Object.keys(TRAITS)).slice(0, r.int(1, 3)).map((k) => [k, true])) }; }
      if (!place) place = r.weighted(places.map((id) => [id, score(id, touch, cur, b, r)]));
      if (touch.forcePlace) place = touch.forcePlace;
      const m = mutation(place, Object.assign({ rng: r.fork('m') }, mo));
      return { place, m, entrance: ENTRY[kind] || ['spawn'], kind, style: irrational ? STYLE.irrational : STYLE[kind] || 'flash', irrational, reason };
    }
    function explain(touch) {
      const D = dl.director, cur = D.place ? D.place.id : null, b = dl.psyche.bias(), r = rngOf('explain', D.seed, D.transitions, touch.key || touch.kind);
      return dl.world.list().map((id) => [id, Number(score(id, touch, cur, b, r).toFixed(2))]).sort((a, c) => c[1] - a[1]);
    }
    return { TRAITS, mutation, describe, resolve, explain, ENTRY, STYLE };
  });

  /* ================================================================ ANOMALY: the generic ones, and the record of what was seen
     Place anomalies live in their places (the folds, lanterns, swarm, dunes and the house). These apply anywhere:
       echoSelf      you, twenty seconds ago (a being)
       rewind        the dream loops: you are pulled back along the path you walked
       stillWorld    when you stand still, everything stops
       kaleidoStare  stare at something and the view folds around it
       trailPaint    moving leaves trails of light behind everything
       wrongSky      the sky of another place
       shrink        you grow small
       photoFrame    a photograph hanging in the air; step into it
       mirrorWorld   halfway through, the world is mirrored
       floatPatch    a place where you float */
  DL.module('anomaly', (dl) => {
    const NAMES = {
      foldShift: 'the folds rearranged behind me', foldBreath: 'the walls were breathing', paperBacks: 'they had other faces on the back', lanternFollow: 'the lanterns came closer when I looked away',
      endlessPath: 'the path came round again', spriteSwap: 'they changed when I looked away', dissolve: 'the ground came apart under me', particleCopy: 'something from before, made of light',
      riverUp: 'the river ran up into the sky', duneBreath: 'the dunes were breathing', horizonDoor: 'a door on the horizon that waited for me to stop', mirage: 'a lake that was never closer',
      sandfall: 'sand falling out of the sky', houseLoops: 'the corridor went on for ever', onlyInLight: 'things that were only there in the torchlight', bulbOut: 'the bulb went out when I looked away',
      roomGrows: 'the ceiling was higher every time', falseAwakening: 'woke up (but not really)', echoSelf: 'someone walking where I had walked', rewind: 'the dream went back',
      stillWorld: 'everything stopped when I did', kaleidoStare: 'staring folded the world', trailPaint: 'everything left trails', wrongSky: 'the sky of somewhere else', shrink: 'I grew small',
      photoFrame: 'a photograph hanging in the air', mirrorWorld: 'the world turned over like a page', floatPatch: 'a place where I floated', stalker: 'it came closer each time', mirror: 'the mirror changed things', letter: 'read a fortune'
    };
    const GENERIC = {
      echoSelf: { w: (b) => 0.25 + b.loops * 0.6 }, rewind: { w: (b) => 0.2 + b.loops * 0.5 + b.warp * 0.2 }, stillWorld: { w: (b) => 0.2 + b.emptiness * 0.3 }, kaleidoStare: { w: (b) => 0.25 + b.warp * 0.3 },
      trailPaint: { w: (b) => 0.2 }, wrongSky: { w: (b) => 0.2 + b.novelty * 0.2 }, shrink: { w: (b) => 0.15 + b.warp * 0.2 }, photoFrame: { w: () => dl.psyche.state.photos.length ? 0.5 : 0 },
      mirrorWorld: { w: (b) => 0.12 + b.warp * 0.3 }, floatPatch: { w: (b) => 0.2 + b.warp * 0.2 }
    };
    let LIVE = [];
    const seen = (id) => dl.director.note('anomaly', id);
    function prepare(m, r) {
      const b = dl.psyche.bias(), n = m.normal ? (r.chance(0.4) ? 1 : 0) : r.int(1, 2) + (r.chance(b.warp) ? 1 : 0);
      for (let i = 0; i < n; i++) { const id = r.weighted(Object.entries(GENERIC).filter(([k]) => !m.anoms.has(k)).map(([k, g]) => [k, g.w(b)])); if (id) m.anoms.add(id); }
    }
    function generic(w, m, r) {
      LIVE = [];
      const spots = w.anchorList.filter((a) => a.tags.includes('spawn') || a.tags.includes('being'));
      const spot = (d) => { const a = spots.length ? r.pick(spots) : { x: 0, y: 0, z: 0 }; const ang = r.range(0, TAU); return { x: a.x + Math.cos(ang) * d, z: a.z + Math.sin(ang) * d }; };
      for (const id of m.anoms) { const f = MAKE[id]; if (!f) continue; try { const live = f(w, m, r.fork(id), spot); if (live) { live.id = id; LIVE.push(live); } } catch (err) { console.error('anomaly ' + id, err); } }
    }
    const C = () => dl.core;
    const MAKE = {
      rewind(w, m, r) {   // after a while the dream goes back: she is drawn backwards along her own path
        let t = 0, state = 0, idx = 0; const at = r.range(40, 90);
        return { update(dt) {
          t += dt;
          if (state === 0 && t > at && dl.beings.TRAIL.pts.length > 120) { state = 1; idx = dl.beings.TRAIL.pts.length - 1; C().body.frozen = true; C().filters.to({ invert: 0.25, feedback: 0.9, hue: C().F.hue + 0.8 }); dl.audio.play('tapestop'); dl.audio.setRate(0.5); seen('rewind'); dl.psyche.observe('loop'); }
          if (state === 1) {
            idx -= dt * 40; const p = dl.beings.TRAIL.pts[Math.max(0, Math.floor(idx))];
            if (p) { C().body.pos.set(p[0], p[1], p[2]); C().body.visY = p[1]; C().body.yaw = p[3]; }
            if (idx < dl.beings.TRAIL.pts.length - 150 || idx <= 0) { state = 2; C().body.frozen = false; C().body.vel.set(0, 0, 0); C().filters.to(dl.director.baseFilters()); dl.audio.setRate(1); dl.beings.TRAIL.pts.length = Math.max(0, Math.floor(idx)); }
          }
        } };
      },
      stillWorld() {
        let still = false;
        return { update() { const s = dl.player.PL.still > 1.5; if (s !== still) { still = s; dl.director.D.timeScale = s ? 0.02 : 1; C().filters.to({ sat: s ? 0.2 : (dl.director.baseFilters().sat || 1) }); if (s) { seen('stillWorld'); dl.audio.silence(3); } } } };
      },
      kaleidoStare() {
        let stare = 0;
        return { update(dt) {
          const tg = dl.player.PL.target;
          stare = tg && dl.player.PL.speed < 0.3 ? stare + dt : Math.max(0, stare - dt * 2);
          const k = stare > 2.5 ? 6 : (dl.director.baseFilters().kaleido || 0);
          if (C().F.kaleido !== k) { C().filters.now({ kaleido: k }); if (k) seen('kaleidoStare'); }
          C().filters.now({ swirl: stare > 2.5 ? Math.min(1.5, (stare - 2.5) * 0.4) : (dl.director.baseFilters().swirl || 0) });
        } };
      },
      trailPaint() { C().filters.to({ feedback: 0.93 }); let n = 0; return { update(dt) { n += dt; if (n > 8 && n < 9) seen('trailPaint'); } }; },
      wrongSky(w, m, r) {
        const others = dl.world.list().filter((id) => id !== m.place);
        const L = dl.world.get(r.pick(others)).look(m);
        if (L.sky && L.sky.visible !== false) dl.gfx.setSky(Object.assign({ visible: true }, L.sky));
        let n = false; return { update() { if (!n && C().body.pitch > 0.5) { n = true; seen('wrongSky'); } } };
      },
      shrink(w, m, r) {
        let t = 0; const at = r.range(15, 50), dur = r.range(30, 60);
        return { update(dt) { t += dt; const B = C().body; const want = t > at && t < at + dur ? 0.35 : 1; B.scale = damp(B.scale, want, 0.6, dt); if (want < 1 && !this.n) { this.n = true; seen('shrink'); } } };
      },
      photoFrame(w, m, r, spot) {
        const ph = dl.director.photoFor(m.place, r); if (!ph) return null;
        const s = spot(r.range(4, 8)), y = C().groundAt(s.x, s.z, 60) + 1.6;
        const frame = new T.Mesh(new T.PlaneGeometry(1.6, 1.2), new T.MeshBasicMaterial({ map: ph.tex, side: T.DoubleSide })); frame.material.userData.own = true; frame.position.set(s.x, y, s.z); w.add(frame);
        const border = new T.Mesh(new T.PlaneGeometry(1.8, 1.4), new T.MeshBasicMaterial({ color: 0xf4f0e6, side: T.DoubleSide })); border.material.userData.own = true; border.position.set(0, 0, -0.01); frame.add(border);
        w.touch({ at: frame, r: 0.9, bump: true, bumpR: 0.9, key: 'photoframe', verb: 'step into it', motifs: ['photo'], use: () => { seen('photoFrame'); dl.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'photoframe', label: 'stepped into a photograph hanging in the air' }); } });
        return { update(dt, t) { frame.lookAt(C().camera.position); frame.position.y = y + Math.sin(t) * 0.1; } };
      },
      mirrorWorld(w, m, r) { let t = 0; const at = r.range(30, 80); return { update(dt) { t += dt; if (t > at && !this.d) { this.d = true; C().filters.now({ mirror: 1, flash: 0.8 }); C().filters.to({ flash: 0 }); dl.audio.play('swell'); seen('mirrorWorld'); } } }; },
      floatPatch(w, m, r, spot) {
        const s = spot(r.range(6, 12)), R = 5;
        const N = 1500, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = r.range(0, TAU), d = Math.sqrt(r()) * R; pos.set([s.x + Math.cos(a) * d, C().groundAt(s.x, s.z, 60) + r.range(0, 6), s.z + Math.sin(a) * d], i * 3); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
        const pts = new T.Points(g, new T.PointsMaterial({ size: 0.08, color: 0xc0e0ff, map: dl.gfx.GLOW, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts.material.userData.own = true; w.add(pts);
        let inside = false;
        return { update(dt, t) { pts.rotation.y = t * 0.05; const B = C().body.pos, now = Math.hypot(B.x - s.x, B.z - s.z) < R; if (now !== inside) { inside = now; C().body.float = now ? 1 : 0; C().body.gravity = now ? 3 : 17 * (dl.director.m.gravity || 1); if (now) { seen('floatPatch'); dl.audio.play('swell', { k: 0.4 }); } } } };
      }
    };
    function update(dt, t) { for (const a of LIVE) if (a.update) { try { a.update(dt, t); } catch (err) { console.error(err); } } }
    return { NAMES, GENERIC, MAKE, prepare, generic, update, seen, get live() { return LIVE; } };
  });
