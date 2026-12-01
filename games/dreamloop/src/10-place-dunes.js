
  /* ================================================================ PLACE: the dunes (shader terrain)
     Endless dunes at night under an aurora. The ground is a grid that travels with you, raised into dunes and
     ripples (heights on the CPU, so you walk on what you see; ripples, sparkle and light in the shader). Lights
     drift over the sand. Monoliths with glowing writing, a ring of stones, two hands coming up out of the sand, a
     television half buried, a ladder into the sky, a lamp post with a bench.
     Anomalies: the dunes breathe (duneBreath), a door on the horizon that stays on the horizon until you stop
     (horizonDoor), a lake that is never closer (mirage), sand falling from the sky (sandfall). */
  DL.module('dunes', (dl) => {
    function height(x, z) {
      const warp = fbm(x * 0.008 + 5, z * 0.008 + 9, 2) * 6;
      return fbm(x * 0.012, z * 0.012, 4) * 14 - 6 + 3 * Math.pow(Math.abs(Math.sin(x * 0.05 + warp + z * 0.015)), 1.5);
    }
    dl.world.define({
      id: 'dunes', name: 'dunes under an aurora', short: 'the dunes', color: '#e0a860', open: true,
      motifs: { sky: 0.9, empty: 1, night: 0.8, light: 0.5, fall: 0.3, eye: 0.4, travel: 0.6, door: 0.4, water: 0.2 },
      anomalies: ['duneBreath', 'horizonDoor', 'mirage', 'sandfall'],
      look: (m) => ({ sky: { top: 0x01020a, mid: 0x0a1030, bot: 0x2a2a50, stars: 1, nebula: 0.3, aurora: 1.2, auroraA: 0x30ff90, auroraB: 0xff40c0, moonSize: 0.03, moonDir: [-0.5, 0.25, -1] },
        fog: [0x0a1028, 30, 190], filters: { bloom: 0.4, chroma: 0.0025, feedback: 0.15, grain: 0.07, vignette: 0.55 } }),
      bed: () => [{ type: 'wind', f: 260, k: 0.55 }, { type: 'wind', f: 900, k: 0.15 }, { type: 'drone', notes: [36, 43, 47], k: 0.2, bright: 400 }, { type: 'distant', sounds: ['horn', 'chime'], k: 0.2 }],
      music: (m, r) => ({ inst: r.pick(['flute', 'strings', 'choir']), tempo: 0.8, k: 0.4, density: 0.4, transpose: -5, bass: true }),
      build(w, m, r) {
        const lr = rngOf('dunes', m.layoutSeed), C = dl.core;
        const breath = { k: 1 };
        // ---- the travelling ground
        const SIZE = 280, SEG = 150, geo = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG); geo.rotateX(-Math.PI / 2);
        const base = geo.attributes.position.array.slice();
        const centre = new T.Vector2(1e9, 1e9);
        function recentre(cx, cz) {
          centre.set(Math.round(cx / 8) * 8, Math.round(cz / 8) * 8);
          const p = geo.attributes.position;
          for (let i = 0; i < p.count; i++) { const x = base[i * 3] + centre.x, z = base[i * 3 + 2] + centre.y; p.setXYZ(i, x, height(x, z), z); }
          p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
        }
        const L = 4, lp = Array.from({ length: L }, () => new T.Vector3(0, -99, 0)), lc = Array.from({ length: L }, (_, i) => new T.Color().setHSL(0.08 + i * 0.12, 0.9, 0.6));
        const mat = new T.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uBreath: { value: 1 }, uMoon: { value: new T.Vector3(-0.5, 0.35, -1).normalize() }, uLP: { value: lp }, uLC: { value: lc }, uFog: { value: new T.Color(0x0a1028) }, uFogFar: { value: 190 },
            uSand: { value: new T.Color(m.hueShift ? 0xc890e0 : 0xd8b080) } },
          vertexShader: `uniform float uBreath; varying vec3 vW; varying vec3 vN; varying float vD;
            void main() { vec3 p = position; p.y *= uBreath; vW = p; vN = normal; vec4 mv = modelViewMatrix * vec4(p, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `${dl.gfx.NOISE} uniform float uTime, uFogFar; uniform vec3 uMoon, uFog, uSand; uniform vec3 uLP[4]; uniform vec3 uLC[4]; varying vec3 vW; varying vec3 vN; varying float vD;
            void main() {
              vec3 n = normalize(vN);
              float rip = sin(vW.x * 2.6 + vW.z * 0.9 + dlFbm(vW.xz * 0.3, 2) * 6.0) * 0.5 + 0.5;
              vec3 sand = uSand * (0.8 + rip * 0.2) * (0.85 + dlFbm(vW.xz * 0.05, 3) * 0.3);
              vec3 c = sand * (0.08 + 0.55 * max(dot(n, uMoon), 0.0)) * vec3(0.55, 0.65, 1.0);
              for (int i = 0; i < 4; i++) { vec3 l = uLP[i] - vW; c += sand * uLC[i] * max(dot(n, normalize(l)), 0.0) * 10.0 / (1.0 + dot(l, l) * 0.2); }
              float sp = step(0.985, dlH2(floor(vW.xz * 18.0))) * (0.5 + 0.5 * sin(uTime * 3.0 + vW.x * 9.0)); c += vec3(sp) * 0.5 * max(dot(n, uMoon), 0.0);
              c += vec3(0.05, 0.15, 0.1) * max(n.y, 0.0) * 0.4;
              c = mix(c, uFog, smoothstep(30.0, uFogFar, vD));
              gl_FragColor = vec4(c, 1.0); }`
        });
        mat.userData.own = true;
        const ground = new T.Mesh(geo, mat); ground.frustumCulled = false; w.add(ground);
        recentre(0, 0);
        const H = (x, z) => height(x, z) * breath.k;
        // ---- things in the sand
        const glyphMat = new T.ShaderMaterial({ uniforms: { uTime: { value: 0 } }, vertexShader: 'varying vec3 vP; varying vec3 vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: `${dl.gfx.NOISE} uniform float uTime; varying vec3 vP; varying vec3 vN; void main() { vec2 g = floor(vec2(vP.x + vP.z, vP.y) * 4.0); float on = step(0.6, dlH2(g)) * step(0.15, fract((vP.y + uTime * 0.3) * 0.5));
            float lit = 0.06 + 0.2 * max(dot(normalize(vN), normalize(vec3(-0.5, 0.35, -1.0))), 0.0); vec3 c = vec3(0.03, 0.03, 0.05) + vec3(lit * 0.2) + vec3(0.3, 0.9, 1.0) * on * (0.6 + 0.4 * sin(uTime * 2.0 + g.y)); gl_FragColor = vec4(c, 1.0); }` });
        glyphMat.userData.own = true;
        const things = [];
        const placeAt = (x, z) => [x, height(x, z), z];
        for (let i = 0; i < 7; i++) {
          const [x, y, z] = placeAt(lr.range(-110, 110), lr.range(-110, 110)), hh = lr.range(6, 14);
          const mono = new T.Mesh(new T.BoxGeometry(2, hh, 0.7), glyphMat); mono.position.set(x, y + hh / 2 - 1, z); mono.rotation.y = lr.range(0, TAU); w.add(mono);
          w.box(x - 1.1, y - 2, z - 1.1, x + 1.1, y + hh, z + 1.1); things.push(['monolith', x, z]);
          w.touch({ at: new T.Vector3(x, y + 1.5, z), r: 1.2, reach: 3.5, key: 'dunes:monolith', verb: 'read the writing', gaze: 2.5, motifs: ['eye', 'night', 'sky'], use: () => { dl.audio.play('hum'); dl.director.link({ kind: 'thing', motifs: ['eye', 'sky'], key: 'dunes:monolith', delay: 1, label: 'read the writing on a monolith' }); } });
        }
        // a ring of stones
        { const [cx, cy, cz] = placeAt(lr.range(-40, 40), lr.range(30, 60)); const stone = new T.MeshLambertMaterial({ color: 0x5a5060 }); stone.userData.own = true;
          for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = cx + Math.cos(a) * 9, z = cz + Math.sin(a) * 9, y = height(x, z); const s = new T.Mesh(new T.BoxGeometry(1.4, 4.5, 0.9), stone); s.position.set(x, y + 1.6, z); s.rotation.y = -a; w.add(s); w.box(x - 0.8, y - 1, z - 0.8, x + 0.8, y + 4, z + 0.8); }
          w.anchor('ring', cx, cy, cz, 0, ['being', 'sleep', 'spawn']);
          w.touch({ at: new T.Vector3(cx, cy + 0.3, cz), r: 1.5, reach: 3, key: 'dunes:ring', verb: 'lie down in the circle', motifs: ['sleep', 'sky', 'night'], use: () => { dl.director.deeper(); dl.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'dunes:ring', label: 'lay down in the ring of stones', resolved: dl.beings.deeperTarget() }); } }); }
        // two hands coming up out of the sand
        { const [hx, hy, hz] = placeAt(lr.range(-70, -30), lr.range(-60, 0)); const skin = new T.MeshLambertMaterial({ color: 0xd8c0b0 }); skin.userData.own = true;
          for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(hx + s * 5, hy - 1, hz); g.rotation.z = s * 0.15; w.add(g);
            const arm = new T.Mesh(new T.CylinderGeometry(1.1, 1.3, 7, 10), skin); arm.position.y = 3.5; g.add(arm);
            const palm = new T.Mesh(new T.BoxGeometry(2.6, 2.8, 1.0), skin); palm.position.y = 8.2; g.add(palm);
            for (let f = 0; f < 4; f++) { const fi = new T.Mesh(new T.CylinderGeometry(0.28, 0.3, 2.4, 6), skin); fi.position.set(-0.95 + f * 0.63, 10.7 - (f === 0 || f === 3 ? 0.3 : 0), 0); fi.rotation.x = 0.25; g.add(fi); }
            const th = new T.Mesh(new T.CylinderGeometry(0.3, 0.32, 2, 6), skin); th.position.set(s * -1.5, 8.6, 0.2); th.rotation.z = s * 0.9; g.add(th);
            w.box(hx + s * 5 - 1.4, hy - 2, hz - 1.4, hx + s * 5 + 1.4, hy + 8, hz + 1.4); }
          w.touch({ at: new T.Vector3(hx, hy + 1, hz), r: 2.5, reach: 4, key: 'dunes:hands', verb: 'stand between the hands', motifs: ['home', 'warm', 'sleep'], use: () => dl.director.link({ kind: 'home', motifs: ['home', 'warm'], key: 'dunes:hands', label: 'stood between two hands in the sand' }) });
          w.anchor('hands', hx, hy, hz + 8, Math.PI, ['spawn', 'being']); }
        // a television half buried, showing somewhere
        { const [x, y, z] = placeAt(lr.range(10, 40), lr.range(-30, 10)); const tv = new T.Mesh(new T.BoxGeometry(1.6, 1.2, 1.2), new T.MeshLambertMaterial({ color: 0x3a3430 })); tv.material.userData.own = true; tv.position.set(x, y + 0.3, z); tv.rotation.set(0.2, lr.range(0, TAU), 0.1); w.add(tv);
          const ph = dl.director.photoFor('dunes', lr);
          const scr = new T.Mesh(new T.PlaneGeometry(1.2, 0.9), new T.MeshBasicMaterial({ map: ph ? ph.tex : dl.gfx.textTex('·  ·  ·', { bg: '#202830', fg: '#c0d0e0' }) })); scr.material.userData.own = true; scr.position.z = 0.61; tv.add(scr);
          w.touch({ at: scr, r: 0.8, gaze: 2, reach: 4, key: 'dunes:tv', verb: 'watch', motifs: ['photo', 'machine'], use: () => ph ? dl.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'dunes:tv', label: 'watched a television buried in the sand' }) : dl.director.link({ kind: 'thing', motifs: ['machine'], key: 'dunes:tv', label: 'watched static in the sand' }) }); }
        // a ladder into the sky
        { const [x, y, z] = placeAt(lr.range(-20, 20), lr.range(-80, -50)); const wood = new T.MeshLambertMaterial({ color: 0x8a6a48 }); wood.userData.own = true;
          for (const s of [-0.5, 0.5]) { const rail = new T.Mesh(new T.BoxGeometry(0.12, 60, 0.12), wood); rail.position.set(x + s, y + 30, z); w.add(rail); }
          for (let k = 0; k < 120; k++) { const rung = new T.Mesh(new T.BoxGeometry(1, 0.08, 0.08), wood); rung.position.set(x, y + 0.4 + k * 0.5, z); w.add(rung); }
          w.touch({ at: new T.Vector3(x, y + 1.2, z), r: 0.8, key: 'dunes:ladder', verb: 'climb', motifs: ['sky', 'height', 'stairs'], use: () => dl.director.link({ kind: 'sky', motifs: ['sky', 'height'], key: 'dunes:ladder', label: 'climbed the ladder into the sky' }) }); }
        // a lamp post and a bench, somewhere to wait
        { const [x, y, z] = placeAt(lr.range(30, 60), lr.range(20, 60)); const iron = new T.MeshLambertMaterial({ color: 0x202024 }); iron.userData.own = true;
          const post = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 4, 6), iron); post.position.set(x, y + 2, z); w.add(post);
          const bulb = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshBasicMaterial({ color: 0xfff0c0 })); bulb.material.userData.own = true; bulb.position.set(x, y + 4.1, z); w.add(bulb);
          const bench = new T.Mesh(new T.BoxGeometry(1.8, 0.1, 0.5), iron); bench.position.set(x + 1, y + 0.45, z); w.add(bench);
          w.light(0xffe0a0, 2.5, 18, x, y + 3.8, z);
          w.anchor('lamp', x + 2, y, z + 2, 0, ['spawn', 'being', 'sleep', 'far']);
          w.touch({ at: bench, r: 1, key: 'dunes:bench', verb: 'sit and wait', motifs: ['travel', 'empty', 'night'], use: () => { dl.director.D.left += 30; dl.audio.play('horn', { k: 0.5 }); dl.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'dunes:bench', delay: 5, label: 'sat on a bench in the desert until something came' }); } }); }
        // drifting lights
        const orbs = [];
        for (let i = 0; i < L; i++) { const o = new T.Mesh(new T.SphereGeometry(0.15, 8, 6), new T.MeshBasicMaterial({ color: lc[i] })); o.material.userData.own = true; w.add(o); orbs.push({ o, ph: lr.range(0, TAU), r: lr.range(6, 16) }); }
        // the horizon door, the mirage, falling sand
        let door = null, lake = null, sand = null;
        if (m.anoms.has('horizonDoor')) { door = new T.Mesh(new T.PlaneGeometry(1.4, 2.6), new T.MeshBasicMaterial({ color: 0xfff6e8, side: T.DoubleSide, fog: false })); door.material.userData.own = true; w.add(door); door.userData.d = 70; door.userData.dir = new T.Vector3(1, 0, 0);
          w.touch({ at: door, r: 1, bump: true, bumpR: 1, key: 'dunes:horizondoor', verb: 'go through', motifs: ['door', 'travel', 'sky'], use: () => dl.director.link({ kind: 'door', motifs: ['door', 'travel'], key: 'dunes:horizondoor', label: 'reached the door on the horizon' }) }); }
        if (m.anoms.has('mirage')) { lake = new T.Mesh(new T.CircleGeometry(14, 32), new T.MeshBasicMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0.75, fog: false })); lake.material.userData.own = true; lake.rotation.x = -Math.PI / 2; w.add(lake); lake.userData.gaze = 0; }
        if (m.anoms.has('sandfall')) { const N = 3000, sp = new Float32Array(N * 3); for (let i = 0; i < N; i++) sp.set([lr.range(-30, 30), lr.range(0, 40), lr.range(-30, 30)], i * 3); const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
          sand = new T.Points(sg, new T.PointsMaterial({ size: 0.06, color: 0xe8c890 })); sand.material.userData.own = true; sand.frustumCulled = false; w.add(sand); }
        // ---- standing
        w.ground = (x, z) => H(x, z);
        // ---- anchors
        w.anchor('start', 0, height(0, 0), 0, lr.range(0, TAU), ['spawn']);
        for (let i = 0; i < 3; i++) { const x = lr.range(-60, 60), z = lr.range(-60, 60); w.anchor('far' + i, x, height(x, z), z, 0, ['far', 'watch', 'being']); }
        w.anchor('sky', 0, height(0, 0) + 20, 0, 0, ['sky']);
        // ---- each frame
        const camP = C.camera.position;
        w.each((dt, t) => {
          const B = C.body.pos;
          if (Math.abs(B.x - centre.x) > 24 || Math.abs(B.z - centre.y) > 24) recentre(B.x, B.z);
          mat.uniforms.uTime.value = t; glyphMat.uniforms.uTime.value = t;
          if (m.anoms.has('duneBreath')) { breath.k = 1 + Math.sin(t * 0.18) * 0.2; mat.uniforms.uBreath.value = breath.k; if (t > 25 && !w.data.breathSeen) { w.data.breathSeen = true; dl.anomaly.seen('duneBreath'); } }
          orbs.forEach((q, i) => { const a = t * 0.12 + q.ph; q.o.position.set(B.x + Math.cos(a) * q.r, 0, B.z + Math.sin(a * 1.3) * q.r); q.o.position.y = H(q.o.position.x, q.o.position.z) + 1.5 + Math.sin(t + i) * 0.4; lp[i].copy(q.o.position); });
          const f = dl.player.forward(); f.y = 0; f.normalize();
          if (door) {   // stays on the horizon while you move; comes to you when you stand still
            if (dl.player.PL.still > 3) door.userData.d = Math.max(2, door.userData.d - dt * 4); else if (dl.player.PL.speed > 0.5) door.userData.d = Math.min(70, door.userData.d + dt * 6);
            if (dl.player.PL.speed > 0.5 || !w.data.doorSet) { door.userData.dir.lerp(f, w.data.doorSet ? dt * 0.02 : 1).normalize(); w.data.doorSet = true; }
            const x = B.x + door.userData.dir.x * door.userData.d, z = B.z + door.userData.dir.z * door.userData.d;
            door.position.set(x, H(x, z) + 1.3, z); door.lookAt(B.x, door.position.y, B.z);
            if (door.userData.d < 20 && !w.data.doorSeen) { w.data.doorSeen = true; dl.anomaly.seen('horizonDoor'); }
          }
          if (lake) {   // never closer
            const x = B.x + f.x * 45, z = B.z + f.z * 45;
            lake.position.x = damp(lake.position.x, x, 0.4, dt); lake.position.z = damp(lake.position.z, z, 0.4, dt); lake.position.y = H(lake.position.x, lake.position.z) + 0.4;
            lake.material.opacity = 0.5 + Math.sin(t * 2) * 0.1;
            lake.userData.gaze = dl.player.PL.still > 0.5 && dl.player.gazeAt(lake.position) > 0.97 ? lake.userData.gaze + dt : 0;
            if (lake.userData.gaze > 5 && !w.data.lakeDone) { w.data.lakeDone = true; dl.anomaly.seen('mirage'); dl.director.link({ kind: 'water', motifs: ['water', 'travel'], key: 'dunes:mirage', label: 'looked at the lake until it was there' }); }
          }
          if (sand) { sand.position.set(camP.x, 0, camP.z); const a = sand.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * 6; if (a[i + 1] < camP.y - 10) a[i + 1] += 50; } sand.geometry.attributes.position.needsUpdate = true; if (!w.data.sandSeen && t > 5) { w.data.sandSeen = true; dl.anomaly.seen('sandfall'); } }
        });
      }
    });
    return { height };
  });
