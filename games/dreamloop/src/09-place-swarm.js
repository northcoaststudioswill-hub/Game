
  /* ================================================================ PLACE: the swarm (particles)
     A valley made of particles: about a quarter of a million points lie where the ground would be and shine in the
     palette of the place. A river of points flows down the valley floor, islands of points float overhead, a tree of
     points stands in the middle. Points shy away from you as you walk through them. Nothing here is a surface.
     Anomalies: the ground dissolves under your feet (dissolve), a shape from the last place forms out of the swarm
     (particleCopy), the river flows up into the sky (riverUp). */
  DL.module('swarm', (dl) => {
    const riverX = (z) => Math.sin(z * 0.035) * 14 + Math.sin(z * 0.011 + 2) * 9;
    function height(x, z) {
      const base = fbm(x * 0.018 + 3, z * 0.018 + 7, 5) * 16 - 5 + Math.abs(x) * 0.08;
      const r = Math.abs(x - riverX(z));
      return base - 4.5 * (1 - smooth(r / 9));
    }
    const WATER = (x, z) => height(x, z) < -3.2;
    const TERRAIN_VS = `attribute vec3 aCol; attribute float aR; uniform float uTime, uSize, uDissolve, uDissolveR; uniform vec3 uPlayer, uDissolveAt; varying vec3 vCol; varying float vA;
      void main() {
        vec3 p = position;
        vec3 d = p - uPlayer; float r = length(d.xz);
        p.y += exp(-r * r * 0.35) * 0.9 * (0.5 + aR);                       // they shy away from her
        p.xz += normalize(d.xz + 0.0001) * exp(-r * r * 0.5) * 0.6;
        p.y += sin(uTime * (0.6 + aR) + aR * 50.0) * 0.06;
        if (uDissolve > 0.0) { float q = length(p.xz - uDissolveAt.xz); float k = smoothstep(uDissolveR, uDissolveR * 0.3, q) * uDissolve; p.y -= k * k * (6.0 + aR * 18.0); }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = min(12.0, uSize * (700.0 / max(0.5, -mv.z)) * (0.6 + aR * 0.8));
        gl_Position = projectionMatrix * mv;
        vCol = aCol * (0.75 + 0.35 * sin(uTime * 1.7 + aR * 31.0)); vA = 1.0;
      }`;
    const GLOW_FS = `uniform sampler2D tGlow; varying vec3 vCol; varying float vA; void main() { float g = texture2D(tGlow, gl_PointCoord).a; if (g < 0.03) discard; gl_FragColor = vec4(vCol * g, g * vA); }`;
    function pointsMat(extra) {
      const m = new T.ShaderMaterial({ uniforms: Object.assign({ uTime: { value: 0 }, uSize: { value: 0.075 }, uPlayer: { value: new T.Vector3() }, uDissolve: { value: 0 }, uDissolveR: { value: 6 }, uDissolveAt: { value: new T.Vector3() }, tGlow: { value: dl.gfx.GLOW } }, extra || {}),
        vertexShader: TERRAIN_VS, fragmentShader: GLOW_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
      m.userData.own = true; return m;
    }
    function cloud(n, fn, mat) {
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), rr = new Float32Array(n), v = new T.Vector3(), c = new T.Color();
      for (let i = 0; i < n; i++) { fn(i, v, c); pos.set([v.x, v.y, v.z], i * 3); col.set([c.r, c.g, c.b], i * 3); rr[i] = (i * 0.618034) % 1; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aCol', new T.BufferAttribute(col, 3)); g.setAttribute('aR', new T.BufferAttribute(rr, 1));
      const p = new T.Points(g, mat); p.frustumCulled = false; return p;
    }
    dl.world.define({
      id: 'swarm', name: 'a valley made of light', short: 'the swarm', color: '#40e0c0', open: true,
      motifs: { light: 0.9, sky: 0.7, water: 0.6, forest: 0.6, empty: 0.5, music: 0.4, crowd: 0.4, fall: 0.5, loop: 0.3 },
      anomalies: ['dissolve', 'particleCopy', 'riverUp'],
      look: (m) => ({ sky: { top: 0x020208, mid: 0x0a0a24, bot: 0x1a2040, stars: 1, nebula: 0.5, aurora: 0.8, auroraA: 0x40ffc0, auroraB: 0x8040ff, moonSize: 0.0 },
        fog: [0x060814, 18, 120], filters: { bloom: 0.8, chroma: 0.004, feedback: 0.42, grain: 0.04, vignette: 0.6 } }),
      bed: () => [{ type: 'wind', f: 180, k: 0.35 }, { type: 'drone', notes: [38, 45, 50, 57], k: 0.35, bright: 900 }, { type: 'birds', k: 0.15 }, { type: 'fountain', k: 0.3, at: [0, -3, 0], range: 40 }],
      music: (m, r) => ({ inst: r.pick(['bell', 'epiano', 'marimba']), tempo: 1.0, k: 0.4, density: 0.5, octave: 1, transform: r.pick(['normal', 'reverse']) }),
      build(w, m, r) {
        const lr = rngOf('swarm', m.layoutSeed), C = dl.core;
        const pal = dl.gfx.PALS[lr.int(0, 5)], pc = (t, c) => c.setRGB(pal[0][0] + pal[1][0] * Math.cos(TAU * (pal[2][0] * t + pal[3][0])), pal[0][1] + pal[1][1] * Math.cos(TAU * (pal[2][1] * t + pal[3][1])), pal[0][2] + pal[1][2] * Math.cos(TAU * (pal[2][2] * t + pal[3][2])));
        const dens = m.sparse ? 0.5 : 1;
        const tMat = pointsMat();
        // ---- the ground: points on the height field, coloured by height
        const NG = Math.round(220000 * dens), R = 68;
        const ground = cloud(NG, (i, v, c) => { const x = lr.range(-R, R), z = lr.range(-R, R), h = height(x, z); v.set(x, h + lr.range(-0.05, 0.12), z); pc((h + 6) / 22 + lr.range(-0.05, 0.05), c); c.multiplyScalar(0.85); }, tMat);
        w.add(ground);
        // ---- the river: points flowing down the valley (or up into the sky)
        const NR = 16000, up = m.anoms.has('riverUp');
        const rMat = new T.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uUp: { value: up ? 1 : 0 }, tGlow: { value: dl.gfx.GLOW }, uSize: { value: 0.05 } },
          vertexShader: `attribute vec3 aCol; attribute float aR; uniform float uTime, uUp, uSize; varying vec3 vCol; varying float vA;
            float rx(float z) { return sin(z * 0.035) * 14.0 + sin(z * 0.011 + 2.0) * 9.0; }
            void main() { float z = mod(position.z + uTime * (3.0 + aR * 2.0) + 90.0, 180.0) - 90.0; vec3 p = vec3(rx(z) + position.x, position.y, z);
              if (uUp > 0.5) { float k = smoothstep(-20.0, 60.0, z); p.y += k * k * 40.0; p.x += sin(z * 0.2 + uTime) * k * 4.0; }
              vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = uSize * (700.0 / max(0.5, -mv.z)); gl_Position = projectionMatrix * mv; vCol = aCol; vA = 1.0; }`,
          fragmentShader: GLOW_FS, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
        rMat.userData.own = true;
        const river = cloud(NR, (i, v, c) => { const z = lr.range(-90, 90); v.set(lr.range(-3.5, 3.5), -3.4 + lr.range(0, 0.25), z); c.setRGB(0.3, 0.6, 1.0); }, rMat);
        w.add(river);
        // ---- islands of points floating overhead
        const isles = [];
        for (let k = 0; k < 4; k++) {
          const cx = lr.range(-50, 50), cz = lr.range(-50, 50), cy = lr.range(16, 28), rad = lr.range(5, 9);
          const isle = cloud(5000, (i, v, c) => { const a = lr.range(0, TAU), rr = Math.sqrt(lr()) * rad, h = (1 - rr / rad) * lr.range(-4, 0.6); v.set(Math.cos(a) * rr, h, Math.sin(a) * rr); pc(0.6 + h * 0.05, c); }, tMat);
          isle.position.set(cx, cy, cz); w.add(isle); isles.push(isle);
        }
        // ---- the tree of points
        const tx = lr.range(-10, 10), tz = lr.range(-10, 10), ty = height(tx, tz);
        const branches = [];
        (function grow(x, y, z, dx, dy, dz, len, depth) {
          const x2 = x + dx * len, y2 = y + dy * len, z2 = z + dz * len; branches.push([x, y, z, x2, y2, z2, depth]);
          if (depth >= 5) return;
          for (let k = 0; k < 3; k++) { const a = lr.range(0, TAU), s = lr.range(0.4, 0.8); const nx = dx + Math.cos(a) * s, nz = dz + Math.sin(a) * s, ny = dy * 0.8 + 0.25, L = Math.hypot(nx, ny, nz); grow(x2, y2, z2, nx / L, ny / L, nz / L, len * 0.68, depth + 1); }
        })(tx, ty, tz, 0, 1, 0, 9, 0);
        const tree = cloud(34000, (i, v, c) => {
          const b = branches[Math.floor(lr() * branches.length)], t = lr(), rad = Math.max(0.08, 1.4 * Math.pow(0.6, b[6]));
          const a = lr.range(0, TAU); v.set(lerp(b[0], b[3], t) + Math.cos(a) * rad * lr(), lerp(b[1], b[4], t), lerp(b[2], b[5], t) + Math.sin(a) * rad * lr());
          if (b[6] >= 4 && lr.chance(0.6)) { v.x += lr.range(-1.5, 1.5); v.y += lr.range(-1, 1.5); v.z += lr.range(-1.5, 1.5); c.setRGB(1.0, 0.45, 0.75); } else c.setRGB(0.55, 0.4, 0.9);
        }, tMat);
        w.add(tree);
        const heart = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), new T.MeshBasicMaterial({ color: 0xffe0f0 })); heart.material.userData.own = true; heart.position.set(tx, ty + 2.2, tz + 1.5); w.add(heart);
        w.touch({ at: heart, r: 0.7, key: 'swarm:heart', verb: 'hold the light in the tree', motifs: ['light', 'forest', 'warm'], use: () => dl.director.link({ kind: 'light', motifs: ['light', 'forest'], key: 'swarm:heart', label: 'held the light inside the tree of points' }) });
        // ---- a door drawn in points, standing on a hill
        const dxp = lr.range(25, 45) * lr.sign(), dzp = lr.range(-40, 40), dyp = height(dxp, dzp);
        const door = cloud(2500, (i, v, c) => { const side = Math.floor(lr() * 4), t = lr(); const pts = [[-0.6 + t * 1.2, 2.3], [-0.6, t * 2.3], [0.6, t * 2.3], [-0.6 + t * 1.2, 0]][side]; v.set(pts[0], pts[1], lr.range(-0.05, 0.05)); c.setRGB(1, 0.95, 0.8); }, tMat);
        door.position.set(dxp, dyp, dzp); door.rotation.y = lr.range(0, TAU); w.add(door);
        w.touch({ at: new T.Vector3(dxp, dyp + 1.1, dzp), r: 0.8, bump: true, bumpR: 0.7, key: 'swarm:door', verb: 'walk through', motifs: ['door', 'light'], use: () => dl.director.link({ kind: 'door', motifs: ['door', 'light'], key: 'swarm:door', label: 'walked through a door drawn in light' }) });
        // ---- a shape from the last place, forming out of the swarm
        if (m.anoms.has('particleCopy')) {
          const sx = lr.range(-30, 30), sz = lr.range(20, 40), sy = height(sx, sz);
          const house = cloud(9000, (i, v, c) => { const f = lr(); if (f < 0.7) { const face = Math.floor(lr() * 4), u = lr.range(-4, 4), h = lr.range(0, 5); v.set(face < 2 ? u : (face === 2 ? -4 : 4), h, face < 2 ? (face ? -3 : 3) : u * 0.75); } else { const u = lr.range(-4.4, 4.4), q = lr(); v.set(u, 5 + (1 - Math.abs(q * 2 - 1)) * 3, (q * 2 - 1) * 3.4); } c.setRGB(1, 0.85, 0.6); }, tMat);
          house.position.set(sx, sy, sz); w.add(house);
          w.touch({ at: new T.Vector3(sx, sy + 2, sz + 3), r: 2, key: 'swarm:copy', verb: 'go in', motifs: ['home', 'door'], use: () => dl.director.link({ kind: 'home', motifs: ['home', 'door'], key: 'swarm:copy', label: 'went into a house made of points' }) });
          w.zone({ x0: sx - 12, x1: sx + 12, z0: sz - 12, z1: sz + 12 }, () => dl.anomaly.seen('particleCopy'));
        }
        // ---- standing on it: the height field; the tree trunk stops you; the river takes you
        let dissolving = 0, dissolveAt = null, timeHere = 0;
        w.ground = (x, z) => (dissolveAt && Math.hypot(x - dissolveAt.x, z - dissolveAt.z) < dissolving * 5) ? -60 : height(x, z);
        w.blocked = (x, z) => Math.hypot(x - tx, z - tz) < 1.6 || Math.abs(x) > 67 || Math.abs(z) > 67;
        const riverZone = { t: 0 };
        // ---- anchors
        const spot = (x, z) => [x, height(x, z), z];
        const s0 = spot(riverX(-40) + 12, -40);
        w.anchor('start', s0[0], s0[1], s0[2], Math.PI * 0.8, ['spawn']);
        const s1 = spot(tx + 8, tz + 8); w.anchor('tree', s1[0], s1[1], s1[2], Math.PI * 1.25, ['spawn', 'being', 'sleep']);
        const s2 = spot(riverX(30) + 8, 30); w.anchor('bank', s2[0], s2[1], s2[2], -Math.PI / 2, ['water', 'spawn', 'being']);
        const s3 = spot(dxp * 0.8, dzp); w.anchor('hill', s3[0], s3[1], s3[2], 0, ['far', 'watch', 'being']);
        w.anchor('sky', s0[0], s0[1] + 18, s0[2], 0, ['sky']);
        // ---- each frame
        w.each((dt, t) => {
          for (const mt of [tMat, rMat]) mt.uniforms.uTime.value = t;
          tMat.uniforms.uPlayer.value.copy(C.body.pos);
          isles.forEach((s, i) => { s.rotation.y = t * 0.03 * (i % 2 ? 1 : -1); s.position.y += Math.sin(t * 0.3 + i) * 0.003; });
          tree.rotation.y = 0;
          // into the river
          if (WATER(C.body.pos.x, C.body.pos.z) && C.body.grounded) { riverZone.t += dt; if (riverZone.t > 1.2) { riverZone.t = -99; dl.director.link({ kind: 'water', motifs: ['water', 'light'], key: 'swarm:river', label: 'waded into the river of light' }); } }
          // the ground gives way
          timeHere += dt;
          if (m.anoms.has('dissolve') && timeHere > 45 && !dissolveAt && C.body.grounded) { dissolveAt = C.body.pos.clone(); tMat.uniforms.uDissolveAt.value.copy(dissolveAt); dl.audio.play('whoosh'); dl.anomaly.seen('dissolve'); }
          if (dissolveAt) { dissolving = Math.min(1.6, dissolving + dt * 0.25); tMat.uniforms.uDissolve.value = Math.min(1, dissolving); tMat.uniforms.uDissolveR.value = 2 + dissolving * 6; }
          if (up && !w.data.upSeen && C.body.pitch > 0.4) { w.data.upSeen = true; dl.anomaly.seen('riverUp'); }
        });
      }
    });
    return { height, riverX };
  });
