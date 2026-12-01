'use strict';
// Starhaven (3D): the flight, played. Out of the Dawnhold's morning, up through the top of the sky where it turns to
// night, and down over Starhaven: Wren a gold-white comet, Caelum a violet one beside her. She steers (the move stick,
// up and down as well as left and right) along a long falling curve, through rings of starlight that lift her and
// speed her on, round black storm clouds that buffet and slow her (never a fall: the flight cannot be failed), and a
// burst of speed on the roll button. Ends over the city, where the comets come down on the Lamp Road.
(function (S) {
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const Fl = S.flight = { on: false };
  let LEN = 1150, SPEED = 23, PATH = null;
  // the path, by distance s from the start: high in the morning, up to the top of the sky, then a long fall to the city
  function path(s) { if (PATH) return PATH(S.clamp(s / LEN, 0, 1)); const u = S.clamp(s / LEN, 0, 1), X = S.star.SX;
    const y = u < 0.45 ? 300 + Math.sin(u / 0.45 * Math.PI / 2) * 80 : 380 - Math.pow((u - 0.45) / 0.55, 1.6) * 338;
    return V(X + 10 + Math.sin(u * 7) * 40 * (1 - u), y, 12 + (1 - u) * 1100); }
  function frame(s) { const a = path(s), b = path(s + 2), t = b.sub(a).normalize(), r = V(t.z, 0, -t.x).normalize(), up = V().crossVectors(r, t).normalize(); return { t, r, up }; }
  // o (optional): another ride on the same steering: { len, speed, path(u), rings, clouds, rockCol, ringCol, hours(u), music, tip, says: [[k, text, u]], noSheet }
  Fl.play = function (opt) {
    const O = opt || {}; LEN = O.len || 1150; SPEED = O.speed || 23; PATH = O.path || null;
    return new Promise(res => {
      const p = S.actors.player, f = p.fig, scene = S.gfx.scene, fast = S.test && S.test.fast;
      Fl.on = true; p.flying = true; p.fig.group.visible = true; p.hidden = false; S.cam.mode = 'flight';
      const st = Fl.st = { s: 0, ox: 0, oy: 0, vx: 0, vy: 0, boost: 0, slow: 0, rings: 0, hitT: 0, half: false, said: {} };
      const objs = [];
      // rings of starlight along the way, a little off the line so they must be steered for; storm clouds between
      const ringGeo = new THREE.TorusGeometry(2.4, 0.16, 8, 32);
      const NR = O.rings || 16, NC = O.clouds || 22; Fl.rings = []; for (let i = 0; i < NR; i++) { const s = LEN * 0.07 + i * (LEN * 0.88 / NR), o = [Math.sin(i * 2.1) * 5, Math.cos(i * 1.7) * 3.5], fr = frame(s), c = path(s).addScaledVector(fr.r, o[0]).addScaledVector(fr.up, o[1]);
        const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: O.ringCol || '#ffe8a8', transparent: true, opacity: 0.9, fog: false })); m.position.copy(c); m.lookAt(c.clone().add(fr.t)); scene.add(m); objs.push(m);
        const g = S.gfx.glowSprite(O.ringCol || '#ffd890', 6, 0.35); g.position.copy(c); scene.add(g); objs.push(g); Fl.rings.push({ s, o, m, g, got: false }); }
      Fl.clouds = []; for (let i = 0; i < NC; i++) { const s = LEN * 0.1 + i * (LEN * 0.86 / NC) + (i % 3) * 9, o = [Math.sin(i * 3.3 + 1) * 6, Math.cos(i * 2.6) * 4], fr = frame(s), c = path(s).addScaledVector(fr.r, o[0]).addScaledVector(fr.up, o[1]);
        const g = new THREE.Group(); g.position.copy(c); scene.add(g); objs.push(g);
        for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.4 + (k % 2) * 0.6, 10, 8), new THREE.MeshToonMaterial({ color: O.rockCol || '#2a2440', gradientMap: S.gfx.gmap, transparent: true, opacity: 0.92 })); b.position.set((k - 2) * 1.2, Math.sin(k) * 0.6, Math.cos(k * 2) * 0.8); g.add(b); }
        const fl = S.gfx.glowSprite('#c8b8ff', 3, 0.0); g.add(fl); Fl.clouds.push({ s, o, g, fl }); }
      // the top of the sky: a sheet of light she bursts through, and the morning is gone
      if (!O.noSheet) { const s = LEN * 0.45, fr = frame(s), c = path(s); const m = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({ color: '#fff4dc', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
        m.position.copy(c); m.lookAt(c.clone().add(fr.t)); scene.add(m); objs.push(m); Fl.sheet = m; }
      // the two comets: her glow and his
      const mine = S.gfx.glowSprite('#fff4dc', 3.2, 0.7), his = S.gfx.glowSprite(O.mateCol || '#a888ff', 3.2, 0.9); scene.add(mine); scene.add(his); objs.push(mine, his); Fl.his = his;
      const h0 = O.hours ? O.hours(0) : 'morning'; S.gfx.setHour(h0); S.story.hourNow = h0; S.story.hourK = 1; S.audio.setMusic(O.music || 'dawnhold');
      S.ui.tip(O.tip || 'Steer with {move}, up and down too. Fly through the rings of starlight; {dodge} for a burst of speed.', 6500);
      S.ui.goal((O.ringName || 'Starlight') + ': 0 of ' + Fl.rings.length);
      const say = (k, t, at) => { if (!st.said[k] && st.s > at) { st.said[k] = 1; S.ui.tip(t, 3800); } };
      Fl.tick = function (dt) {
        const I = S.input; dt = Math.min(dt, 0.05);
        // steering: the stick moves her off the line, eased; held off the edge of the corridor
        st.vx = S.damp(st.vx, I.move.x * 11, 4, dt); st.vy = S.damp(st.vy, I.move.y * 8, 4, dt);
        st.ox = S.clamp(st.ox + st.vx * dt, -9, 9); st.oy = S.clamp(st.oy + st.vy * dt, -6, 6);
        if (I.take('dodge') && st.boost <= 0) { st.boost = 0.8; S.audio.sfx('roll'); S.fx.shockwave(p.pos.clone(), '#fff4dc', 3, 0.4, true); S.input.rumble(0.4, 120); }
        st.boost = Math.max(0, st.boost - dt); st.slow = Math.max(0, st.slow - dt);
        const sp = SPEED * (1 + (st.boost > 0 ? 0.9 : 0) - (st.slow > 0 ? 0.45 : 0)) * (fast ? 6 : 1); st.s = Math.min(LEN, st.s + sp * dt);
        const fr = frame(st.s), pos = path(st.s).addScaledVector(fr.r, st.ox).addScaledVector(fr.up, st.oy);
        p.pos.copy(pos); p.yaw = Math.atan2(fr.t.x, fr.t.z);
        f.group.position.copy(pos); f.group.rotation.order = 'YXZ'; f.group.rotation.set(-1.05 + st.vy * 0.03, p.yaw, -st.vx * 0.05);   // flying, body along the line, banking into her turns
        f.anim.mode = 'air'; f.anim.speed = 0; f.update(dt);
        mine.position.copy(pos).addScaledVector(fr.t, -0.6); if (Math.random() < 0.7) S.fx.mote(pos.clone().addScaledVector(fr.t, -0.8), '#fff4dc', 0.35, 0.7);
        const hp = path(Math.max(0, st.s - 3)).addScaledVector(fr.r, -4 + Math.sin(S.now * 1.3) * 1.5).addScaledVector(fr.up, 1.5 + Math.cos(S.now) * 1); his.position.copy(hp); if (Math.random() < 0.7) S.fx.mote(hp.clone(), '#c8a8ff', 0.35, 0.7);
        // rings
        for (const r of Fl.rings) { if (r.got) continue; r.m.rotation.z += dt; if (Math.abs(st.s - r.s) < 1.2 && Math.hypot(st.ox - r.o[0], st.oy - r.o[1]) < 2.6) { r.got = true; st.rings++; st.boost = Math.max(st.boost, 0.5);
            S.audio.harp(st.rings, 0.9); S.fx.burst(r.m.position.clone(), ['#ffe8a8', '#ffffff'], 14, 3, 0.2, { life: 0.6 }); r.m.visible = false; r.g.visible = false; S.ui.goal((O.ringName || 'Starlight') + ': ' + st.rings + ' of ' + Fl.rings.length); } }
        // clouds: a buffet, a shove, a moment slower; never a fall
        for (const c of Fl.clouds) { c.g.rotation.y += dt * 0.2; c.fl.material.opacity = Math.random() < 0.004 ? 0.9 : c.fl.material.opacity * 0.9;
          if (Math.abs(st.s - c.s) < 2 && Math.hypot(st.ox - c.o[0], st.oy - c.o[1]) < 2.6 && st.hitT <= 0) { st.hitT = 0.8; st.slow = 0.7; const dx = st.ox - c.o[0], dy = st.oy - c.o[1], d = Math.hypot(dx, dy) || 1; st.vx += dx / d * 14; st.vy += dy / d * 10;
            S.audio.sfx('thud'); S.cam.shake(0.5); S.input.rumble(0.6, 160); c.fl.material.opacity = 1; } }
        st.hitT -= dt;
        // the top of the sky, and the night beyond
        if (O.hours) { S.gfx.setHour(O.hours(st.s / LEN), dt * 1.2); for (const [k, t, u] of (O.says || [])) say(k, t, LEN * u); }
        else if (!st.half && st.s > LEN * 0.45) { st.half = true; Fl.sheet.visible = false; S.audio.sfx('stair'); S.fx.shockwave(pos.clone(), '#ffffff', 30, 1.5, true); S.cam.shake(0.4); S.audio.setMusic('starhaven'); }
        if (!O.hours) { if (st.half) S.gfx.setHour('starhaven', dt * 1.6); else S.gfx.setHour(st.s > LEN * 0.3 ? 'dusk' : 'morning', dt * 0.4); }
        if (!O.path) say('a', 'Caelum, along the Tether: Don\'t look down. Actually, do. It\'s the best part.', LEN * 0.12);
        if (!O.path) say('b', 'Caelum: The top of the sky. Hold on to something. There isn\'t anything. Hold on anyway.', LEN * 0.38);
        if (!O.path) say('c', 'Caelum: There. Starhaven. It used to be brighter.', LEN * 0.7);
        // the camera: behind and a little above, looking down the line
        const c = S.gfx.camera, cp = pos.clone().addScaledVector(fr.t, -6.5 - (st.boost > 0 ? 1.5 : 0)).addScaledVector(fr.up, 2.0); c.position.lerp(cp, Math.min(1, dt * 6)); c.lookAt(pos.clone().addScaledVector(fr.t, 10));
        const fov = 58 + (st.boost > 0 ? 10 : 0); if (Math.abs(c.fov - fov) > 0.2) { c.fov = S.damp(c.fov, fov, 5, dt); c.updateProjectionMatrix(); }
        if (st.s >= LEN) end();
      };
      function end() { Fl.on = false; Fl.tick = null; p.flying = false; f.group.rotation.set(0, p.yaw, 0); S.gfx.camera.fov = S.T.camFov; S.gfx.camera.updateProjectionMatrix(); S.cam.mode = 'follow';
        for (const q of objs) scene.remove(q); S.story.flightRings = st.rings; PATH = null; S.ui.goal(''); res(st.rings); }
    });
  };
  Fl.tick = null;
})(window.SH);
