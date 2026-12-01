
  /* ================================================================ ANOMALY
     Spatial anomalies as systems. Each has an id, a phrase for the journal, and either belongs to places that build it
     (the place checks m.anoms) or is generic (applied here to any place). Witnessing one is recorded.

     Place anomalies (built by the places): loopStreet, transformStreet, repeatingHouse, windowEntry, fogEdge,
       loopConcourse, endlessEscalator, mannequins, biggerInside, stairsElsewhere, tide, fourthFloor, lighthouse,
       doorField, upsideHouses, edgeFall, stairsToSky, falseAwakening, enormousRoom, tvOtherPlace
     Generic anomalies (here): unseenSwap, echoSteps, timeSkip, shrink, recurring, colourDrift, mirror, miniature,
       loneDoor, gravityWell, radio, puddleSky, stalker, facesTurn, watchingSun
     Helpers the places use: door, windowEntry, mailbox, phoneBooth, loop. */
  DS.module('anomaly', (ds) => {
    const NAMES = {
      loopStreet: 'the street came round again', transformStreet: 'the street changed as it went', repeatingHouse: 'the same house, over and over',
      windowEntry: 'climbed in through a window', fogEdge: 'the edge of things', loopConcourse: 'the concourse went round', endlessEscalator: 'an escalator that did not arrive',
      mannequins: 'the mannequins moved when unwatched', biggerInside: 'it was bigger inside', stairsElsewhere: 'stairs to somewhere else', tide: 'the water came up',
      fourthFloor: 'a floor that is not there', lighthouse: 'the lighthouse found me', doorField: 'a field of doors', upsideHouses: 'houses hanging from the sky',
      edgeFall: 'walked off the edge', stairsToSky: 'stairs into the sky', falseAwakening: 'woke up (but not really)', enormousRoom: 'the room was enormous',
      tvOtherPlace: 'the television showed somewhere', unseenSwap: 'it changed when I looked away', echoSteps: 'footsteps that were not mine', timeSkip: 'the hour jumped',
      shrink: 'I grew small', recurring: 'something followed me from another dream', colourDrift: 'the colours drifted', mirror: 'the mirror changed things',
      miniature: 'a place inside a place', loneDoor: 'a door standing on its own', gravityWell: 'things floated', radio: 'music from a radio', puddleSky: 'a puddle full of sky',
      stalker: 'it came closer each time', facesTurn: 'they all turned to look', watchingSun: 'the sun watched', doorReroll: 'the door led somewhere else each time', phone: 'answered a phone', letter: 'read a letter'
    };
    const GENERIC = {
      unseenSwap: { w: (b) => 0.5 + b.watchers * 0.5 }, echoSteps: { w: (b) => 0.2 + b.darkness * 0.5 }, timeSkip: { w: (b) => 0.3 + b.warp * 0.4 },
      shrink: { w: (b) => 0.15 + b.warp * 0.3 }, recurring: { w: (b) => ds.psyche.obsession() ? 0.6 + b.loops : 0 }, colourDrift: { w: (b) => 0.2 + b.warp * 0.3 },
      mirror: { w: () => 0.45 }, miniature: { w: (b) => 0.35 + b.novelty * 0.3 }, loneDoor: { w: (b) => 0.35 + b.irrational * 0.4 }, gravityWell: { w: (b) => 0.2 + b.warp * 0.4 },
      radio: { w: (b) => 0.3 + b.homeward * 0.3 }, puddleSky: { w: (b) => 0.3 }, doorReroll: { w: (b) => 0.3 + b.irrational * 0.4 }
    };
    const LIVE = { w: null, list: [] };
    let PREP = { r: null };
    function seen(id) { ds.director.note('anomaly', id); }
    function prepare(m, r) {
      PREP = { r };
      LIVE.list = [];
      // generic anomalies for this visit
      const b = ds.psyche.bias();
      const n = m.normal ? (r.chance(0.4) ? 1 : 0) : r.int(1, 2) + (r.chance(b.warp) ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const id = r.weighted(Object.entries(GENERIC).filter(([k]) => !m.anoms.has(k)).map(([k, g]) => [k, g.w(b)]));
        if (id) m.anoms.add(id);
      }
    }
    // Apply the generic ones to a freshly built world.
    function generic(w, m, r, rebuilt) {
      LIVE.w = w; LIVE.list = [];
      const spots = w.anchorList.filter((a) => a.tags.includes('spawn') || a.tags.includes('being'));
      const spot = (k) => { const a = spots.length ? r.pick(spots) : { x: 0, y: 0, z: 0, yaw: 0 }; const ang = r.range(0, TAU), d = k === undefined ? r.range(3, 7) : k; return { x: a.x + Math.cos(ang) * d, y: a.y, z: a.z + Math.sin(ang) * d, yaw: a.yaw, a }; };
      for (const id of m.anoms) {
        const f = MAKE[id]; if (!f) continue;
        try { const live = f(w, m, r.fork(id), spot); if (live) { live.id = id; LIVE.list.push(live); } } catch (err) { console.error('anomaly ' + id, err); }
      }
    }
    function update(dt, t) { for (const a of LIVE.list) if (a.update) { try { a.update(dt, t); } catch (err) { console.error(err); } } }

    // ---- odd things for the generic anomalies
    const L = () => ds.look;
    function thing(kind) {
      const g = new T.Group(), M = (c, o) => L().mat(null, c, o), B = (sx, sy, sz, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat); m.position.set(x || 0, (y || 0) + sy / 2, z || 0); g.add(m); return m; };
      if (kind === 'chair') { const red = M(0xc8283a); B(0.5, 0.06, 0.5, red, 0, 0.45); B(0.5, 0.55, 0.06, red, 0, 0.5, -0.22); for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) B(0.05, 0.45, 0.05, red, a, 0, b); }
      else if (kind === 'tv') { B(0.7, 0.55, 0.55, M(0x3a3430)); const s = new T.Mesh(new T.PlaneGeometry(0.52, 0.4), L().mat(L().liveTex(32, L().staticFrame, 10), 0xffffff, { glow: true })); s.position.set(0, 0.28, 0.28); g.add(s); }
      else if (kind === 'clock') { B(0.5, 1.9, 0.35, L().mat(L().tex('wood', { c: 0x6a3a24 }))); const f = new T.Mesh(new T.CircleGeometry(0.18, 12), M(0xf0e8d0, { glow: true })); f.position.set(0, 1.55, 0.18); g.add(f); }
      else if (kind === 'lamp') { B(0.06, 1.5, 0.06, M(0x2a2a2a)); const sh = new T.Mesh(new T.CylinderGeometry(0.18, 0.3, 0.3, 8, 1, true), M(0xf0d8a0, { glow: true, double: true })); sh.position.y = 1.55; g.add(sh); }
      else if (kind === 'cone') { const c = new T.Mesh(new T.ConeGeometry(0.22, 0.6, 8), M(0xf07020)); c.position.y = 0.3; g.add(c); }
      else if (kind === 'plant') { B(0.35, 0.35, 0.35, M(0xb86a3a)); const b = new T.Mesh(new T.IcosahedronGeometry(0.45, 0), L().mat(L().tex('leaves', { c: 0x4a7a3c }))); b.position.y = 0.8; g.add(b); }
      else if (kind === 'armchair') { const f = L().mat(L().tex('fabric', { c: 0x6a8a5a })); B(0.9, 0.45, 0.8, f); B(0.9, 0.6, 0.18, f, 0, 0.45, -0.31); B(0.16, 0.25, 0.8, f, -0.37, 0.45); B(0.16, 0.25, 0.8, f, 0.37, 0.45); }
      else if (kind === 'fridge') { B(0.75, 1.75, 0.7, L().mat(L().tex('metal', { c: 0xf0efe8 }))); B(0.04, 0.4, 0.04, M(0x8a8a8a), 0.3, 1.0, 0.36); }
      else if (kind === 'phone') { B(0.25, 1.1, 0.25, M(0x2a2a2a)); B(0.35, 0.45, 0.22, M(0xd8a020), 0, 1.1); }
      else if (kind === 'door') { B(1.2, 2.3, 0.12, M(0xe8e0d0)); const d = new T.Mesh(new T.PlaneGeometry(0.95, 2.1), L().mat(L().tex('door', { c: 0x7a3a2a }))); d.position.set(0, 1.05, 0.065); g.add(d); }
      else if (kind === 'radio') { B(0.5, 0.3, 0.2, M(0x8a5a3a)); const s = new T.Mesh(new T.CircleGeometry(0.09, 10), M(0x2a2a2a)); s.position.set(-0.12, 0.15, 0.11); g.add(s); B(0.02, 0.4, 0.02, M(0xc0c0c0), 0.18, 0.3); }
      else if (kind === 'swing') { B(0.45, 0.05, 0.25, M(0xf0c838), 0, 0.5); for (const a of [-0.2, 0.2]) B(0.02, 1.8, 0.02, M(0x8a8a8a), a, 0.5); }
      else if (kind === 'vending') { B(0.9, 1.85, 0.75, L().mat(L().tex('metal', { c: 0x2a6ad8 }))); }
      else { B(0.6, 0.6, 0.6, M(0xc8c0b0)); }
      g.traverse((o) => { if (o.isMesh) { o.userData.noBatch = true; } });
      return g;
    }
    const keyThing = (key) => { const k = key || ''; for (const [n, t] of [['fridge', 'fridge'], ['cooler', 'fridge'], ['phone', 'phone'], ['door', 'door'], ['vending', 'vending'], ['swing', 'swing'], ['tv', 'tv'], ['radio', 'radio'], ['clock', 'clock'], ['lamp', 'lamp'], ['chair', 'chair']]) if (k.includes(n)) return t; return 'chair'; };
    const groundY = (x, z) => gb.level.groundAt(x, z, 50, 0.2, 0).y;

    const MAKE = {
      // A thing that changes into another thing (or moves closer) whenever it is out of sight.
      unseenSwap(w, m, r, spot) {
        const kinds = ['chair', 'tv', 'clock', 'lamp', 'cone', 'plant', 'armchair', 'fridge'];
        const p = spot(r.range(4, 9));
        let k = r.pick(kinds), obj = thing(k);
        obj.position.set(p.x, groundY(p.x, p.z), p.z); obj.rotation.y = r.range(0, TAU); w.add(obj);
        let wasSeen = false, changes = 0;
        return { update() {
          const P = ds.player.pos, see = ds.player.sees(obj.position.clone().setY(obj.position.y + 0.8), 0.8);
          const far = obj.position.distanceTo(P) > 3.5;
          if (see) wasSeen = true;
          else if (wasSeen && far) {
            wasSeen = false; changes++;
            const nk = r.pick(kinds.filter((x) => x !== k));
            const n = thing(nk); n.position.copy(obj.position); n.rotation.y = obj.rotation.y;
            if (r.chance(0.5)) { const d = new T.Vector3().subVectors(P, obj.position).setY(0); if (d.length() > 4) n.position.addScaledVector(d.normalize(), 2.2); n.position.y = groundY(n.position.x, n.position.z); n.rotation.y = Math.atan2(P.x - n.position.x, P.z - n.position.z); }
            obj.removeFromParent(); w.add(n); obj = n; k = nk;
            if (changes === 2) seen('unseenSwap');
          }
        } };
      },
      // Footsteps a little behind her, a moment late.
      echoSteps(w, m, r) {
        let acc = 0, n = 0;
        return { update(dt) {
          const sp = ds.player.PL.speed; if (sp < 0.8) { acc = 0; return; }
          acc += dt * sp;
          if (acc > 1.25) { acc = 0; n++; const P = ds.player.pos, f = ds.player.forward(); ds.audio.play('knock', { at: [P.x - f.x * 3, P.y + 0.2, P.z - f.z * 3], k: 0.16, delay: 0.32, range: 12 }); if (n === 20) seen('echoSteps'); }
        } };
      },
      // The hour jumps (when she looks up, or after a while).
      timeSkip(w, m, r) {
        let t = 0, done = false; const at = r.range(35, 90);
        return { update(dt) {
          t += dt; if (done) return;
          if (t > at || (ds.player.PL.pitch > 1.0 && t > 8)) {
            done = true;
            const times = Object.keys(ds.env.TIMES).filter((x) => x !== m.time);
            const nt = r.pick(times);
            ds.look.setSky(ds.env.weatherSky(ds.env.skyFor(nt), Object.assign({}, m, { time: nt })));
            ds.director.runTransition && flashOnly();
            seen('timeSkip'); ds.director.note('timeSkip', nt);
          }
        } };
      },
      // She grows small: the place becomes enormous, then she grows back.
      shrink(w, m, r) {
        let t = 0; const at = r.range(20, 60), dur = r.range(40, 80);
        return { update(dt) {
          t += dt;
          const PL = ds.player.PL;
          if (t > at && t < at + dur) { if (PL.scaleTarget === 1) { PL.scaleTarget = r.pick([0.32, 0.45]); seen('shrink'); } }
          else PL.scaleTarget = 1;
        } };
      },
      // The thing she touches most turns up again, in places it doesn't belong. Touching it goes where it always went.
      recurring(w, m, r, spot) {
        const key = ds.psyche.obsession(); if (!key) return null;
        const p = spot(r.range(2.5, 5));
        const obj = thing(keyThing(key)); obj.position.set(p.x, groundY(p.x, p.z), p.z); obj.rotation.y = Math.atan2(-Math.cos(p.yaw), -Math.sin(p.yaw)) + r.range(-0.5, 0.5); w.add(obj);
        const prox = obj.children[0];
        w.touch(prox, { key, verb: 'touch', motifs: ['home', 'repeat'], use: () => { seen('recurring'); ds.director.link({ kind: 'thing', motifs: ['home'], key, label: 'touched the thing that keeps coming back' }); } });
        let noted = false;
        return { update() { if (!noted && ds.player.sees(obj.position, 1) && obj.position.distanceTo(ds.player.pos) < 8) { noted = true; seen('recurring'); ds.psyche.observe('revisit', 0.3); } } };
      },
      // Each touch shifts the colours of everything a little further.
      colourDrift(w, m, r) {
        const n0 = ds.director.D.record ? ds.director.D.record.events.length : 0; let last = n0;
        return { update() { const n = ds.director.D.record.events.length; if (n !== last) { last = n; ds.look.LOOK.hueTarget += r.range(0.25, 0.6) * r.sign(); ds.look.LOOK.satTarget = clamp(ds.look.LOOK.satTarget + 0.08, 0.6, 1.8); seen('colourDrift'); } } };
      },
      // A standing mirror. Looking into it changes the place around her. Sometimes someone is in it who isn't here.
      mirror(w, m, r, spot) {
        const p = spot(r.range(3, 6));
        const g = new T.Group(); g.position.set(p.x, groundY(p.x, p.z), p.z);
        const face = Math.atan2(p.a.x - p.x, p.a.z - p.z);   // toward where she arrives
        g.rotation.y = face; w.add(g);
        const frame = new T.Mesh(new T.BoxGeometry(1.1, 2.1, 0.12), ds.look.mat(ds.look.tex('wood', { c: 0x5a3a24 }), 0xffffff)); frame.position.y = 1.05; g.add(frame);
        const rt = new T.WebGLRenderTarget(96, 176);
        const glass = new T.Mesh(new T.PlaneGeometry(0.9, 1.85), new T.MeshBasicMaterial({ map: rt.texture }));
        glass.position.set(0, 1.08, 0.07); glass.scale.x = -1; g.add(glass);
        const mcam = new T.PerspectiveCamera(50, 0.9 / 1.85, 0.1, 120); mcam.layers.enable(1);
        // someone only the mirror sees
        let ghost = null;
        if (r.chance(0.5)) { ghost = ds.beings.figure('raincoat'); ghost.traverse((o) => o.layers.set(1)); w.add(ghost); }
        let frameN = 0, gazeT = 0, used = 0;
        const n = new T.Vector3(), cpos = new T.Vector3();
        return { update(dt) {
          const cam = gb.render.camera;
          const gp = glass.getWorldPosition(new T.Vector3());
          if (gp.distanceTo(cam.position) > 14) return;
          if (frameN++ % 3 === 0) {
            n.set(0, 0, 1).applyQuaternion(g.quaternion);
            cpos.copy(cam.position).sub(gp); const d = cpos.dot(n);
            mcam.position.copy(cam.position).addScaledVector(n, -2 * d);
            mcam.lookAt(gp.clone().addScaledVector(n, -0.01));
            if (ghost) { ghost.position.copy(cam.position).addScaledVector(n, -0.4).setY(groundY(cam.position.x, cam.position.z)); ghost.position.x += 0.6 * Math.cos(face); ghost.rotation.y = face + Math.PI; }
            const R = gb.render.renderer; glass.visible = false; R.setRenderTarget(rt); R.render(gb.render.scene, mcam); R.setRenderTarget(null); glass.visible = true;
          }
          const close = gp.distanceTo(cam.position) < 3.2 && ds.player.gazeAt(gp) > 0.97;
          gazeT = close ? gazeT + dt : Math.max(0, gazeT - dt);
          if (gazeT > 2.2 && used < 3) {
            gazeT = 0; used++;
            seen('mirror'); ds.psyche.observe('mirror');
            ds.audio.play('swell', { k: 0.5 });
            flashOnly('#ffffff');
            const ch = r.pick([{ hue: (m.hue || 0) + r.range(0.8, 2.4) }, { time: r.pick(Object.keys(ds.env.TIMES)) }, { layoutSeed: hash(m.layoutSeed, 'mirror', used), shuffled: true }, { missing: r.range(0.2, 0.6) }, { weather: r.pick(['snow', 'fog', 'petals', 'clear']) }]);
            setTimeout(() => ds.director.rebuild(Object.assign({ notes: m.notes.concat('changed in the mirror') }, ch)), 350);
          }
        } };
      },
      // A model of another place on a stand, under glass. Looking into it long enough takes her inside it.
      miniature(w, m, r, spot) {
        const others = ds.env.list().filter((id) => id !== m.place && !ds.env.get(id).hidden);
        const id = r.pick(others), P = ds.env.get(id);
        const p = spot(r.range(3, 6));
        const y0 = groundY(p.x, p.z);
        const stand = new T.Mesh(new T.CylinderGeometry(0.55, 0.65, 1.0, 10), ds.look.mat(ds.look.tex('wood', { c: 0x6a4a34 }), 0xffffff)); stand.position.set(p.x, y0 + 0.5, p.z); w.add(stand);
        const dome = new T.Mesh(new T.SphereGeometry(0.62, 12, 8, 0, TAU, 0, Math.PI / 2), ds.look.mat(null, 0xd8f0ff, { transparent: true, opacity: 0.18, depthWrite: false })); dome.position.set(p.x, y0 + 1.0, p.z); w.add(dome);
        const mm = ds.mutate.generate(id, { rng: r.fork('mini') });
        mm.anoms = new Set();
        const k = 0.0085;
        const mw = ds.build.makeWorld({ name: 'mini-' + id, mini: true, parent: w.root, m: mm, rng: r.fork('miniworld'), scale: k, position: new T.Vector3(p.x, y0 + 1.0, p.z) });
        try { P.build(mw, mm, r.fork('minibuild')); } catch (err) { console.warn(err); }
        mw.finish();
        // the model is lit by its own tiny sky colour
        const sky = P.sky(mm); dome.material.color.set(sky.fog ? sky.fog[0] : 0xd8f0ff);
        w.touch(dome, { key: 'miniature:' + id, verb: 'look inside', gaze: 1.8, reach: 2.6, motifs: ['toy', 'glass'], use: () => { seen('miniature'); ds.director.link({ kind: 'thing', forcePlace: id, motifs: ['toy'], key: 'miniature:' + id, label: 'looked into a model of ' + P.short }); } });
        return { update(dt) { mw.root.rotation.y += dt * 0.05; } };
      },
      // A door standing on its own, with nothing behind it. Through it is somewhere else.
      loneDoor(w, m, r, spot) {
        const p = spot(r.range(5, 10));
        const obj = thing('door'); obj.position.set(p.x, groundY(p.x, p.z), p.z); obj.rotation.y = r.range(0, TAU); w.add(obj);
        door(w, obj.children[1], { key: 'lonedoor', motifs: ['door', 'empty'], kind: 'door', label: 'opened a door that stood on its own', lone: true });
        let noted = false;
        return { update() { if (!noted && ds.player.sees(obj.position, 1.2) && obj.position.distanceTo(ds.player.pos) < 12) { noted = true; seen('loneDoor'); } } };
      },
      // A place where things float and so does she.
      gravityWell(w, m, r, spot) {
        const p = spot(r.range(6, 11)), R = 4.5;
        const things = [];
        for (let i = 0; i < 7; i++) { const t = thing(r.pick(['chair', 'cone', 'plant', 'clock', 'radio', 'armchair'])); t.position.set(p.x + r.range(-R, R) * 0.7, r.range(0.8, 4.5), p.z + r.range(-R, R) * 0.7); t.userData.spin = new T.Vector3(r.range(-0.5, 0.5), r.range(-0.5, 0.5), r.range(-0.3, 0.3)); w.add(t); things.push(t); }
        let inside = false;
        return { update(dt, t) {
          for (const o of things) { o.rotation.x += o.userData.spin.x * dt; o.rotation.y += o.userData.spin.y * dt; o.position.y += Math.sin(t + o.id) * 0.004; }
          const P = ds.player.pos, now = Math.hypot(P.x - p.x, P.z - p.z) < R;
          if (now !== inside) { inside = now; ds.player.setGravity(now ? 0.12 : (ds.director.m.gravity || 1)); if (now) { seen('gravityWell'); ds.audio.play('swell', { k: 0.4 }); } }
        } };
      },
      // A radio on the ground, playing the dreamer's motif, slowed.
      radio(w, m, r, spot) {
        const p = spot(r.range(4, 8));
        const obj = thing('radio'); obj.position.set(p.x, groundY(p.x, p.z), p.z); obj.rotation.y = r.range(0, TAU); w.add(obj);
        ds.audio.setMusic({ inst: r.pick(['epiano', 'organ', 'musicbox', 'flute']), tempo: 1.1, transform: r.pick(['slow', 'normal', 'reverse']), at: obj.position.clone(), range: 18, k: 0.7, density: 0.7 });
        let noted = false;
        w.touch(obj.children[0], { key: 'radio', verb: 'turn the dial', motifs: ['music', 'machine', 'home'], use: () => { ds.psyche.observe('music'); ds.audio.play('static'); ds.audio.setMusic({ inst: r.pick(['choir', 'strings', 'bell', 'toy']), tempo: r.range(0.6, 1.8), transform: r.pick(['slow', 'normal', 'reverse', 'invert']), at: obj.position.clone(), range: 18, k: 0.7 }); if (r.chance(0.35)) ds.director.link({ kind: 'thing', motifs: ['music', 'home'], key: 'radio', delay: 2.5, label: 'turned the dial on a radio' }); } });
        return { update() { if (!noted && obj.position.distanceTo(ds.player.pos) < 6) { noted = true; seen('radio'); ds.psyche.observe('music'); } } };
      },
      // A puddle with a sky in it that isn't this sky. Stepping in is a long way down.
      puddleSky(w, m, r, spot) {
        const p = spot(r.range(3, 7));
        const tex = ds.look.tex('stripes', { a: r.pick([0x7ad0ff, 0xffb0d0, 0xf0e070]), b: r.pick([0x2a3a8a, 0x8a2a6a, 0x2a8a6a]), n: 6 });
        const mat = ds.look.mat(tex, 0xffffff, { glow: true });
        const puddle = new T.Mesh(new T.CircleGeometry(1.1, 12), mat); puddle.rotation.x = -Math.PI / 2; puddle.position.set(p.x, groundY(p.x, p.z) + 0.025, p.z); w.add(puddle);
        w.touch(puddle, { key: 'puddle', verb: 'step in', bump: true, bumpR: 0.8, reach: 1.5, motifs: ['sky', 'water', 'fall'], use: () => { seen('puddleSky'); ds.director.link({ kind: 'fall', motifs: ['sky', 'water', 'fall'], key: 'puddle', label: 'stepped into a puddle and fell into its sky' }); } });
        return { update(dt, t) { tex.offset.y = t * 0.05; } };
      }
    };
    // A flash of the veil without changing place (a time skip, a mirror).
    function flashOnly(color) {
      const v = $('ds-veil'); v.className = 'on flash'; v.style.setProperty('--ds-c', color || '#fff'); v.style.opacity = 0.9;
      setTimeout(() => { v.style.transition = 'opacity 1.2s'; v.style.opacity = 0; setTimeout(() => { v.style.transition = ''; if (!ds.director.D.trans) v.className = ''; }, 1300); }, 80);
    }

    // ---- helpers the places build with
    // A door that opens onto where it leads (a glimpse of the place, or its colour). Walk through to go.
    // Doors keep their destination for the dream, unless doorReroll is active: then each opening leads somewhere new.
    function door(w, mesh, spec) {
      if (!mesh || w.mini) return null;
      const st = { open: 0, target: null, opens: 0, portal: null, t: 0 };
      const rec = w.touch(mesh, { key: spec.key, verb: 'open', motifs: spec.motifs, use: () => {
        if (st.open) return;
        const m = ds.director.m, reroll = m && m.anoms.has('doorReroll');
        st.opens++;
        const touch = { kind: spec.kind || 'door', motifs: spec.motifs, key: spec.key + (reroll ? ':' + st.opens : '') + ':' + Math.round(mesh.position.x) + ',' + Math.round(mesh.position.z), label: spec.label };
        st.target = ds.links.resolve(touch); st.touch = touch;
        if (reroll && st.opens > 1) seen('doorReroll');
        // the glimpse
        const ph = ds.director.photoFor('__none__', rngOf('glimpse', st.target.place, st.opens));
        const usePh = ph && ph.place === st.target.place ? ph : null;
        const col = new T.Color(ds.env.get(st.target.place).color);
        const mat = usePh ? ds.look.mat(usePh.tex, 0xffffff, { glow: true }) : new T.MeshBasicMaterial({ color: col });
        const portal = new T.Mesh(new T.PlaneGeometry(1, 1), mat);
        portal.position.copy(mesh.position); portal.quaternion.copy(mesh.quaternion); portal.scale.copy(mesh.scale);
        portal.scale.x *= (mesh.geometry.parameters.width || 1); portal.scale.y *= (mesh.geometry.parameters.height || 2);
        portal.translateZ(-0.01);
        mesh.parent.add(portal); st.portal = portal;
        st.open = 1; st.t = 0;
        ds.audio.play('creak', { at: mesh.getWorldPosition(new T.Vector3()) });
      } });
      const wp = new T.Vector3(), base = mesh.scale.x;
      w.each((dt) => {
        if (!st.open) return;
        st.t += dt;
        mesh.scale.x = base * Math.max(0.06, 1 - st.t * 3);
        mesh.getWorldPosition(wp);
        const P = ds.player.pos;
        if (Math.hypot(P.x - wp.x, P.z - wp.z) < 0.95 && Math.abs(P.y - (wp.y - 1)) < 2.5) {
          st.open = 0; ds.director.link(Object.assign({ resolved: st.target }, st.touch));
        } else if (st.t > 5) {   // she didn't go through: it closes
          st.open = 0; mesh.scale.x = base; if (st.portal) { st.portal.removeFromParent(); st.portal = null; }
          ds.audio.play('thud', { at: wp, k: 0.4 });
        }
      });
      return rec;
    }
    // A lit window: inside it, a glimpse of another place. Walk into it to climb through.
    function windowEntry(w, mesh, spec) {
      if (!mesh || w.mini) return;
      const ph = ds.director.photoFor(ds.director.m ? ds.director.m.place : '', rngOf('win', mesh.position.x, mesh.position.z));
      let peek = null;
      if (ph) { mesh.material = ds.look.mat(ph.tex, 0xffffff, { glow: true }); peek = ph.place; }
      w.touch(mesh, Object.assign({ verb: 'climb through', bump: true, bumpR: 1.1, bumpH: 2.6, reach: 2 }, spec, { use: () => { seen('windowEntry'); ds.director.link({ kind: 'window', peek, motifs: spec.motifs, key: spec.key, label: 'climbed through a lit window' }); } }));
    }
    // A mailbox with a letter in it. No transition: just words.
    function mailbox(w, mesh, spec) {
      w.touch(mesh, { key: spec.key, verb: 'open', motifs: ['home', 'paper'], use: () => { seen('letter'); ds.ui.letter(letterText()); ds.audio.play('creak', { at: mesh.getWorldPosition(new T.Vector3()), k: 0.5 }); } });
    }
    function letterText() {
      const S = ds.psyche.state, r = rngOf('letter', ds.director.seed, ds.director.transitions, Math.random());
      const most = Object.entries(S.places).sort((a, b) => b[1].visits - a[1].visits)[0];
      const placeName = most && ds.env.get(most[0]) ? ds.env.get(most[0]).short : 'the neighbourhood';
      const being = Object.entries(S.beings).sort((a, b) => b[1].seen - a[1].seen)[0];
      const lines = [
        'I left the light on for you.', 'You always come back to ' + placeName + '.', 'Nobody has lived here for a long time.',
        'The dog is waiting where you left it.', 'Do you remember the colour of the kitchen?', 'Please stop opening the doors.',
        'It was warmer when you were small.', 'We kept your room the way it was.', 'The water was higher this year.',
        'Someone keeps standing at the end of the street.', 'I think the house is bigger than it used to be.',
        'You were here ' + (S.dreams > 1 ? S.dreams + ' times' : 'once') + '. Or I was.', 'Come home before it gets dark.',
        being && being[1].seen > 2 ? 'The one you keep seeing asked about you.' : 'Nobody asked about you.', 'There is no one at this address.'
      ];
      return r.shuffle(lines).slice(0, r.int(1, 3)).join('\n\n');
    }
    // A phone booth that rings while she is near. Answering it: a voice, then perhaps somewhere else.
    function phoneBooth(w, x, z, spec) {
      if (w.mini) { w.box(x, 0, z, 1, 2.3, 1, w.col(0x5a8a6a), { solid: false }); return; }
      const glass = ds.look.mat(null, 0xb8e0d0, { transparent: true, opacity: 0.35, double: true });
      const frame = w.col(0x3a8a5a);
      for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) w.box(x + dx, 0, z + dz, 0.08, 2.3, 0.08, frame, { solid: false });
      w.box(x, 2.3, z, 1.1, 0.18, 1.1, frame, { solid: false });
      w.box(x, 2.1, z, 1.0, 0.2, 1.0, w.glow(0xf0fff0), { solid: false });
      for (const [dx, dz, ry] of [[0, -0.5, 0], [-0.5, 0, Math.PI / 2], [0.5, 0, Math.PI / 2]]) w.plane(x + dx, 0.1, z + dz, 0.95, 2.0, glass, { ry, dyn: true });
      w.collider(x, 0, z - 0.5, 1, 2.3, 0.1); w.collider(x - 0.5, 0, z, 0.1, 2.3, 1); w.collider(x + 0.5, 0, z, 0.1, 2.3, 1);
      const phone = w.box(x, 1.2, z - 0.4, 0.3, 0.45, 0.15, w.col(0xd8a020), { solid: false, dyn: true });
      let ring = null, answered = false, near = false;
      w.each(() => {
        const d = Math.hypot(ds.player.pos.x - x, ds.player.pos.z - z);
        if (!answered && d < 22 && !ring) ring = ds.audio.loopAt(new T.Vector3(x, 1.4, z), 'phone', { k: 0.9, range: 24 });
        if ((answered || d > 26) && ring) { ring.stop(); ring = null; }
        near = d < 3;
      });
      w.touch(phone, { key: spec.key, verb: 'answer', motifs: ['phone', 'night', 'home'], use: () => {
        if (answered) return;
        answered = true; if (ring) { ring.stop(); ring = null; }
        seen('phone');
        const dur = ds.audio.speak({ dur: 3.6, k: 0.8, radio: true, pitch: rngOf('caller', ds.psyche.state.worldSeed)() * 80 + 120 });
        ds.ui.letter('', { voice: true, secs: dur });
        const r = rngOf('phonecall', ds.director.seed, ds.director.transitions);
        if (r.chance(0.6)) ds.director.link({ kind: 'phone', motifs: ['phone', 'home', 'night'], key: spec.key, delay: dur + 0.6, label: 'answered the phone' });
        else ds.audio.setMusic({ inst: 'epiano', tempo: 0.9, transform: 'slow', at: new T.Vector3(x, 1.4, z), range: 20, k: 0.6 });
      } });
      w.data.wire = (o) => w.each(o);
    }
    // A seamless loop: she is moved by (dx, dz) without a cut, and so is everything following her.
    function loop(w, dx, dz, id) {
      const P = ds.player.hero.state;
      P.pos.x += dx; P.pos.z += dz;
      ds.beings.shift(dx, dz);
      const m = ds.director.m;
      m.loops = (m.loops || 0) + 1;
      if (m.loops >= 1) seen(id);
      ds.psyche.observe('loop');
      ds.director.note('loop', id);
      if (m.anoms.has('transformStreet') || m.anoms.has('loopConcourse')) ds.director.rebuild({ loops: m.loops });
    }
    return { NAMES, GENERIC, MAKE, prepare, generic, update, seen, thing, door, windowEntry, mailbox, phoneBooth, loop, flashOnly, letterText, get live() { return LIVE.list; } };
  });
