
  /* ================================================================ BEINGS
     Inhabitants made of particles: thousands of glowing points sampled over a body (capsules for a torso, head and
     limbs), so dense they read as figures. Limbs swing in the vertex shader (each point knows its part and pivot);
     a scatter value blows the body apart into a cloud and back. They keep identities across dreams (the psyche).

       keeper    a tall cloaked figure carrying a light; walks ahead and waits; follow it and it takes you somewhere
       choir     five small figures in a ring who hum when you come near
       echo      you, twenty seconds ago, walking where you walked
       stag      a stag of light that runs when you come close
       whale     a whale drifting through the sky
       watcher   far off, faceless; closer each time you look away; gone when you get there
       sleeper   someone asleep on the ground; lie down beside them and the dream goes deeper
       moths     a cloud that gathers into a face when you stand still */
  DL.module('beings', (dl) => {
    const NAMES = { keeper: 'the one who carries a light', choir: 'the little choir', echo: 'someone walking where I had walked', stag: 'the stag made of light',
      whale: 'the whale in the sky', watcher: 'the tall one far away', sleeper: 'someone sleeping', moths: 'the moths that made a face' };
    const LIST = [];
    const V = new T.Vector3(), V2 = new T.Vector3();

    // ---- bodies as capsules: [ax, ay, az, bx, by, bz, radius, part]
    function humanoid(h, o) {
      o = o || {}; const k = h / 1.75, w = o.wide || 1;
      return { segs: [
        [0, 0.95 * k, 0, 0, 1.42 * k, 0, 0.16 * k * w, 0],                 // torso
        [0, 1.6 * k, 0, 0, 1.62 * k, 0, 0.12 * k, 1],                     // head
        [-0.22 * k * w, 1.4 * k, 0, -0.26 * k * w, 0.85 * k, 0.02, 0.05 * k, 2], [0.22 * k * w, 1.4 * k, 0, 0.26 * k * w, 0.85 * k, 0.02, 0.05 * k, 3],
        [-0.1 * k, 0.92 * k, 0, -0.11 * k, 0.04, 0, 0.065 * k, 4], [0.1 * k, 0.92 * k, 0, 0.11 * k, 0.04, 0, 0.065 * k, 5]
      ].concat(o.cloak ? [[0, 1.3 * k, 0, 0, 0.1, 0, 0.34 * k, 0]] : []).concat(o.extra || []),
      pivots: [[0, 0, 0], [0, 1.45 * k, 0], [-0.22 * k * w, 1.4 * k, 0], [0.22 * k * w, 1.4 * k, 0], [-0.1 * k, 0.92 * k, 0], [0.1 * k, 0.92 * k, 0], [0, 0, 0]] };
    }
    function stagShape() {
      const segs = [[0, 1.1, -0.55, 0, 1.15, 0.5, 0.26, 0], [0, 1.3, 0.55, 0, 1.75, 0.85, 0.09, 0], [0, 1.8, 0.85, 0, 1.75, 1.15, 0.1, 1],
        [-0.15, 1.0, 0.4, -0.15, 0.03, 0.42, 0.05, 2], [0.15, 1.0, 0.4, 0.15, 0.03, 0.42, 0.05, 3], [-0.15, 1.0, -0.45, -0.15, 0.03, -0.5, 0.05, 4], [0.15, 1.0, -0.45, 0.15, 0.03, -0.5, 0.05, 5]];
      for (const s of [-1, 1]) { segs.push([s * 0.08, 1.9, 0.85, s * 0.35, 2.4, 0.75, 0.025, 6], [s * 0.35, 2.4, 0.75, s * 0.55, 2.7, 0.9, 0.02, 6], [s * 0.25, 2.25, 0.78, s * 0.45, 2.35, 1.05, 0.02, 6], [s * 0.42, 2.55, 0.8, s * 0.3, 2.85, 0.6, 0.018, 6]); }
      return { segs, pivots: [[0, 0, 0], [0, 1.75, 0.85], [-0.15, 1.0, 0.4], [0.15, 1.0, 0.4], [-0.15, 1.0, -0.45], [0.15, 1.0, -0.45], [0, 1.8, 0.85]] };
    }
    function whaleShape() {
      const segs = [];
      for (let i = 0; i < 8; i++) { const z0 = -6 + i * 1.6, r = Math.sin((i + 0.5) / 8 * Math.PI) * 1.9 + 0.3; segs.push([0, 0, z0, 0, -0.1, z0 + 1.6, r, 0]); }
      segs.push([0, 0, -6, -2.2, 0.2, -7.4, 0.25, 6], [0, 0, -6, 2.2, 0.2, -7.4, 0.25, 6], [-1.4, -0.6, 2, -3.6, -1.2, 0.8, 0.22, 2], [1.4, -0.6, 2, 3.6, -1.2, 0.8, 0.22, 3]);
      return { segs, pivots: [[0, 0, 0], [0, 0, 0], [-1.4, -0.6, 2], [1.4, -0.6, 2], [0, 0, 0], [0, 0, 0], [0, 0, -6]] };
    }
    function sample(shape, n, r) {
      const segs = shape.segs, weights = segs.map((s) => Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]) * s[6] + s[6] * s[6] * 2);
      const total = weights.reduce((a, b) => a + b, 0);
      const pos = new Float32Array(n * 3), rnd = new Float32Array(n * 3), part = new Float32Array(n);
      const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), q = new T.Vector3();
      for (let i = 0; i < n; i++) {
        let x = r() * total, si = 0; while (x > weights[si] && si < segs.length - 1) { x -= weights[si]; si++; }
        const s = segs[si]; a.set(s[0], s[1], s[2]); b.set(s[3], s[4], s[5]);
        const t = r(); q.lerpVectors(a, b, t);
        d.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(s[6] * (0.75 + r() * 0.25));
        q.add(d);
        pos.set([q.x, q.y, q.z], i * 3); rnd.set([r(), r(), r()], i * 3); part[i] = s[7];
      }
      return { pos, rnd, part };
    }
    function particleBody(shape, n, colA, colB, r, o) {
      o = o || {};
      const s = sample(shape, n, r);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(s.pos, 3)); geo.setAttribute('aRand', new T.BufferAttribute(s.rnd, 3)); geo.setAttribute('aPart', new T.BufferAttribute(s.part, 1));
      const mat = new T.ShaderMaterial({
        uniforms: { uLimb: { value: [0, 0, 0, 0, 0, 0, 0] }, uPivot: { value: shape.pivots.map((p) => new T.Vector3(p[0], p[1], p[2])) }, uScatter: { value: o.scatter || 0 }, uTime: { value: 0 },
          uSize: { value: o.size || 0.06 }, uColA: { value: new T.Color(colA) }, uColB: { value: new T.Color(colB) }, uAlpha: { value: o.alpha || 0.9 }, tGlow: { value: dl.gfx.GLOW }, uSwirl: { value: 0 } },
        vertexShader: `attribute vec3 aRand; attribute float aPart; uniform float uLimb[7]; uniform vec3 uPivot[7]; uniform float uScatter, uTime, uSize, uSwirl; uniform vec3 uColA, uColB; varying vec3 vCol; varying float vA;
          void main() {
            int pi = int(aPart + 0.5); float ang = 0.0; vec3 pv = vec3(0.0);
            for (int i = 0; i < 7; i++) { if (i == pi) { ang = uLimb[i]; pv = uPivot[i]; } }
            vec3 p = position - pv; float c = cos(ang), s = sin(ang); p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c) + pv;
            p += (aRand - 0.5) * 0.035 * sin(uTime * 3.0 + aRand.x * 40.0);
            vec3 cloud = p + (aRand - 0.5) * vec3(7.0, 5.0, 7.0) + vec3(sin(uTime * 0.5 + aRand.y * 9.0), aRand.z * 3.0 + sin(uTime * 0.3 + aRand.x * 7.0), cos(uTime * 0.4 + aRand.z * 9.0));
            p = mix(p, cloud, uScatter);
            if (uSwirl > 0.0) { float a = uSwirl * (aRand.x - 0.5) * 6.0 + uTime * uSwirl; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; }
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = min(14.0, uSize * (900.0 / max(0.3, -mv.z)) * (0.5 + aRand.z));
            gl_Position = projectionMatrix * mv;
            vCol = mix(uColA, uColB, aRand.y) * (0.8 + 0.4 * sin(uTime * 2.0 + aRand.x * 30.0));
            vA = 1.0 - uScatter * 0.5;
          }`,
        fragmentShader: `uniform sampler2D tGlow; uniform float uAlpha; varying vec3 vCol; varying float vA;
          void main() { float g = texture2D(tGlow, gl_PointCoord).a; if (g < 0.02) discard; gl_FragColor = vec4(vCol * g, g * uAlpha * vA); }`,
        transparent: true, depthWrite: false, blending: T.AdditiveBlending
      });
      mat.userData.own = true;
      const pts = new T.Points(geo, mat); pts.frustumCulled = false;
      pts.userData.mat = mat;
      return pts;
    }
    function shapeFor(kind) {
      switch (kind) {
        case 'keeper': return humanoid(2.3, { cloak: true, wide: 0.9 });
        case 'watcher': return humanoid(3.0, { wide: 0.7 });
        case 'echo': return humanoid(1.7);
        case 'sleeper': return humanoid(1.7);
        case 'stag': return stagShape();
        case 'whale': return whaleShape();
        default: return humanoid(1.0, { wide: 1.2 });
      }
    }
    const COLORS = { keeper: [0xffc070, 0xff7040], watcher: [0x6a7aff, 0x101040], echo: [0x80ffe0, 0x4080ff], sleeper: [0xb0a0ff, 0xffd0f0], stag: [0xf0f8ff, 0x80c0ff], whale: [0x60a0ff, 0xc0f0ff], choir: [0xffe0a0, 0xffa0d0], moths: [0xf0e8d8, 0xffd0a0] };
    const COUNT = { keeper: 4200, watcher: 3500, echo: 3200, sleeper: 3000, stag: 3800, whale: 14000, choir: 1200 };

    const P0 = () => dl.core.body.pos;
    const groundY = (x, z, y) => dl.core.groundAt(x, z, y === undefined ? 50 : y + 0.5);
    const distP = (o) => Math.hypot(o.position.x - P0().x, o.position.z - P0().z);
    function stepToward(b, tx, tz, speed, dt) {
      const o = b.obj, dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
      if (d < 0.05) return 0;
      const st = Math.min(d, speed * dt), nx = o.position.x + dx / d * st, nz = o.position.z + dz / d * st;
      const gy = groundY(nx, nz, o.position.y);
      if (gy > o.position.y + 0.6) { b.blocked = (b.blocked || 0) + dt; return 0; }
      b.blocked = 0; o.position.x = nx; o.position.z = nz; o.position.y = damp(o.position.y, gy, 10, dt);
      o.rotation.y += angDiff(o.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 5);
      b.phase = (b.phase || 0) + st * 3;
      return st;
    }
    function walk(b, amt) { const L = b.mat.uniforms.uLimb.value, s = Math.sin(b.phase || 0) * amt; L[2] = -s * 0.8; L[3] = s * 0.8; L[4] = s; L[5] = -s; }
    const facePlayer = (b, dt, k) => { const o = b.obj; o.rotation.y += angDiff(o.rotation.y, Math.atan2(P0().x - o.position.x, P0().z - o.position.z)) * Math.min(1, dt * (k || 2)); };

    // ---- the echo needs her past: a ring of positions, sampled ten times a second
    const TRAIL = { pts: [], t: 0 };
    dl.core.phase('update', (dt) => {
      if (!dl.director || dl.director.state !== 'dream') return;
      TRAIL.t += dt; if (TRAIL.t < 0.1) return; TRAIL.t = 0;
      const B = dl.core.body; TRAIL.pts.push([B.pos.x, B.pos.y, B.pos.z, B.yaw]); if (TRAIL.pts.length > 600) TRAIL.pts.shift();
    });

    const BEHAVE = {
      keeper(b, dt, t) {
        const d = distP(b.obj), w = b.world;
        if (!b.data.goal || Math.hypot(b.obj.position.x - b.data.goal[0], b.obj.position.z - b.data.goal[1]) < 0.8 || b.blocked > 0.6) b.data.goal = ahead(b);
        if (d > 12) { facePlayer(b, dt); walk(b, 0); }
        else { const mv = stepToward(b, b.data.goal[0], b.data.goal[1], d < 4 ? 1.6 : 0.9, dt); walk(b, mv ? 0.45 : 0); if (mv && d < 8) b.data.followed = (b.data.followed || 0) + dt; }
        b.light.position.set(b.obj.position.x + Math.sin(b.obj.rotation.y) * 0.5, b.obj.position.y + 1.6, b.obj.position.z + Math.cos(b.obj.rotation.y) * 0.5);
        b.light.intensity = 2.2 + Math.sin(t * 7) * 0.2;
        if (b.data.followed > 20 && !b.data.done) { b.data.done = true; dl.psyche.observe('follow'); dl.psyche.being('keeper').followed++; dl.director.link({ kind: 'light', motifs: ['light', 'home', 'warm'], key: 'being:keeper', delay: 1, label: 'followed the one who carries a light' }); }
      },
      choir(b, dt, t) {
        const d = distP(b.obj);
        b.data.figs.forEach((f, i) => { f.rotation.y = Math.atan2(P0().x - (b.obj.position.x + f.position.x), P0().z - (b.obj.position.z + f.position.z)); f.userData.mat.uniforms.uTime.value = t; f.position.y = Math.sin(t * 2 + i) * 0.05; });
        const near = d < 9;
        if (near && !b.data.singing) { b.data.singing = dl.audio.loopAt(b.obj.position.clone().setY(1), 'choir', { k: 0.6, range: 16, every: 4.5 }); dl.director.note('choir'); }
        if (!near && b.data.singing) { b.data.singing.stop(); b.data.singing = null; }
        b.mat.uniforms.uScatter.value = damp(b.mat.uniforms.uScatter.value, b.data.scatter ? 1 : 0, 1.5, dt);
        for (const f of b.data.figs) f.userData.mat.uniforms.uScatter.value = b.mat.uniforms.uScatter.value;
      },
      echo(b, dt, t) {
        const lag = b.data.lag || 200;   // twenty seconds behind
        const n = TRAIL.pts.length;
        if (n < lag) { b.obj.visible = false; return; }
        b.obj.visible = true;
        const p = TRAIL.pts[n - lag], q = TRAIL.pts[Math.min(n - 1, n - lag + 1)];
        const k = TRAIL.t / 0.1;
        b.obj.position.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k));
        b.obj.rotation.y = p[3] + Math.PI;
        const sp = Math.hypot(q[0] - p[0], q[2] - p[2]) * 10;
        b.phase = (b.phase || 0) + sp * dt * 3; walk(b, Math.min(0.5, sp * 0.15));
        if (!b.data.noted && distP(b.obj) < 10 && dl.player.sees(b.obj.position, 1)) { b.data.noted = true; dl.anomaly.seen('echoSelf'); }
      },
      stag(b, dt, t) {
        const d = distP(b.obj);
        if (d < 7 || b.data.flee > 0) {
          if (!b.data.flee) b.data.flee = 3;
          b.data.flee -= dt;
          const ax = b.obj.position.x - P0().x, az = b.obj.position.z - P0().z, L = Math.hypot(ax, az) || 1;
          const mv = stepToward(b, b.obj.position.x + ax / L * 4, b.obj.position.z + az / L * 4, 6.5, dt); walk(b, mv ? 0.9 : 0);
          if (b.blocked > 0.3) { b.data.flee = 0; b.data.cornered = true; }
          if (b.data.flee <= 0) b.data.flee = 0;
        } else { walk(b, 0); b.mat.uniforms.uLimb.value[6] = Math.sin(t * 0.7) * 0.15; facePlayer(b, dt, 0.6); }
      },
      whale(b, dt, t) {
        const c = b.data.c, a = (b.data.a += dt * 0.025);
        b.obj.position.set(c.x + Math.cos(a) * 40, c.y + Math.sin(a * 2) * 3, c.z + Math.sin(a) * 40);
        b.obj.rotation.y = -a; b.obj.rotation.z = Math.sin(a * 3) * 0.1;
        const L = b.mat.uniforms.uLimb.value; L[6] = Math.sin(t * 0.8) * 0.4; L[2] = Math.sin(t * 0.6) * 0.3; L[3] = -L[2];
        if (!b.data.noted && dl.core.body.pitch > 0.5 && dl.player.sees(b.obj.position, 8)) { b.data.noted = true; dl.director.note('whale'); dl.audio.play('swell', { k: 0.6 }); }
      },
      watcher(b, dt, t) {
        facePlayer(b, dt, 1);
        const see = dl.player.sees(V.copy(b.obj.position).setY(b.obj.position.y + 2), 1.5);
        const d = distP(b.obj);
        if (see) { b.data.seenT = (b.data.seenT || 0) + dt; b.data.away = 0; } else b.data.away = (b.data.away || 0) + dt;
        if (d < 8 && see) { b.mat.uniforms.uScatter.value = damp(b.mat.uniforms.uScatter.value, 1, 2, dt); if (b.mat.uniforms.uScatter.value > 0.95) gone(b); return; }
        if (!see && b.data.away > 4 && b.data.seenT > 1) {
          b.data.seenT = 0; b.data.moves = (b.data.moves || 0) + 1;
          const ang = Math.atan2(b.obj.position.x - P0().x, b.obj.position.z - P0().z) + (Math.random() - 0.5) * 0.7, nd = Math.max(10, d * 0.65);
          const nx = P0().x + Math.sin(ang) * nd, nz = P0().z + Math.cos(ang) * nd;
          b.obj.position.set(nx, groundY(nx, nz), nz);
          if (b.data.moves === 3) dl.anomaly.seen('stalker');
        }
      },
      sleeper(b, dt, t) {
        const d = distP(b.obj), near = clamp(1 - d / 6, 0, 1);
        b.mat.uniforms.uSize.value = 0.05 + Math.sin(t * 1.2) * 0.008;
        dl.audio.setMuffle(Math.max(dl.audio.A.muffle, near * 0.55));
        dl.core.F.bright = Math.min(dl.core.F.bright, 1 - near * 0.3);
      },
      moths(b, dt, t) {
        const still = dl.player.PL.still > 2.5;
        const face = dl.player.forward();
        b.data.target.copy(P0()).addScaledVector(V2.set(face.x, 0, face.z).normalize(), 5.5).setY(P0().y + 1.7);
        b.obj.position.lerp(b.data.target, dt * 0.4);
        b.obj.lookAt(dl.core.camera.position);
        b.mat.uniforms.uScatter.value = damp(b.mat.uniforms.uScatter.value, still ? 0 : 1, still ? 0.8 : 2, dt);
        if (still && b.mat.uniforms.uScatter.value < 0.2 && !b.data.noted) { b.data.noted = true; dl.director.note('mothface'); dl.audio.speak({ dur: 1.4, k: 0.4, pitch: 150, muffled: true }); }
      }
    };
    function ahead(b) {
      const w = b.world, P = P0(), o = b.obj.position;
      for (let i = 0; i < 10; i++) { const a = Math.atan2(o.x - P.x, o.z - P.z) + (Math.random() - 0.5) * 1.4, d = 5 + Math.random() * 6; const x = o.x + Math.sin(a) * d, z = o.z + Math.cos(a) * d; if (!dl.core.blocked(x, z, groundY(x, z) + 0.1) && Math.abs(groundY(x, z) - o.y) < 2) return [x, z]; }
      return [o.x + (Math.random() - 0.5) * 6, o.z + (Math.random() - 0.5) * 6];
    }
    function gone(b) { b.gone = true; b.obj.visible = false; if (b.touch) b.world.untouch(b.touch); dl.audio.play('swell', { k: 0.3 }); dl.director.note('vanished', b.kind); }

    // ---- who appears
    const CHANCE = {
      keeper: (b, P) => 0.25 + b.homeward * 0.3 + (P.motifs.light || 0) * 0.2,
      choir: (b, P) => 0.2 + (P.motifs.music || 0) * 0.3 + (1 - b.emptiness) * 0.1,
      echo: (b, P) => 0.15 + b.loops * 0.5,
      stag: (b, P) => 0.2 + (P.motifs.forest || 0) * 0.35,
      whale: (b, P) => P.open ? 0.15 + (P.motifs.sky || 0) * 0.3 + dl.psyche.v.absurdity * 0.2 : 0,
      watcher: (b, P) => 0.15 + b.watchers * 0.4,
      sleeper: (b, P) => 0.12 + (P.motifs.sleep || 0) * 0.3 + dl.psyche.v.isolation * 0.15,
      moths: (b, P) => 0.15 + (P.motifs.light || 0) * 0.15 + dl.psyche.v.instability * 0.2
    };
    function populate(w, m, r) {
      const b = dl.psyche.bias(), P = dl.world.get(m.place), cast = [];
      for (const [kind, f] of Object.entries(CHANCE)) {
        if ((P.noBeings || []).includes(kind)) continue;
        let c = f(b, P);
        if (dl.director.D.record && dl.director.D.record.beings[kind]) c += 0.3;
        if (m.anoms.has('echoSelf') && kind === 'echo') c = 1;
        c *= 1 - b.emptiness * 0.45;
        if (r.chance(clamp(c, 0, 0.92))) cast.push(kind);
      }
      for (const kind of r.shuffle(cast).slice(0, Math.round(5 - b.emptiness * 3))) { try { spawn(kind, w, m, r.fork(kind)); } catch (err) { console.error('being ' + kind, err); } }
    }
    function anchorFor(w, r, tags) { const l = w.anchorList.filter((a) => tags.some((t) => a.tags.includes(t))); const L = l.length ? l : w.anchorList; return L.length ? r.pick(L) : { x: 0, y: 0, z: 0 }; }
    function spawn(kind, w, m, r) {
      const P = P0(), col = COLORS[kind] || [0xffffff, 0x8080ff];
      let obj, mat;
      const b = { kind, world: w, data: {}, name: NAMES[kind] };
      if (kind === 'choir') {
        obj = new T.Group(); const figs = [];
        for (let i = 0; i < 5; i++) { const f = particleBody(humanoid(1.0, { wide: 1.2 }), COUNT.choir, col[0], col[1], r.fork(i), { size: 0.05 }); const a = i / 5 * TAU; f.position.set(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4); obj.add(f); figs.push(f); }
        b.data.figs = figs; mat = figs[0].userData.mat;
      } else if (kind === 'moths') {
        const face = { segs: [[0, 0, 0, 0, 0.01, 0, 0.9, 0], [-0.32, 0.15, 0.6, -0.3, 0.15, 0.6, 0.1, 1], [0.32, 0.15, 0.6, 0.3, 0.15, 0.6, 0.1, 1], [-0.25, -0.35, 0.6, 0.25, -0.35, 0.6, 0.06, 1]], pivots: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]] };
        obj = particleBody(face, 2500, col[0], col[1], r, { size: 0.025, scatter: 1, alpha: 0.6 }); mat = obj.userData.mat;
        b.data.target = new T.Vector3(); obj.position.set(P.x + 4, P.y + 3, P.z + 4);
      } else {
        obj = particleBody(shapeFor(kind), COUNT[kind] || 3000, col[0], col[1], r, { size: kind === 'whale' ? 0.12 : 0.055 }); mat = obj.userData.mat;
      }
      b.obj = obj; b.mat = mat;
      if (kind === 'whale') { b.data.c = new T.Vector3(P.x, P.y + 26, P.z); b.data.a = r.range(0, TAU); obj.scale.setScalar(1.6); }
      else if (kind !== 'moths') {
        const a = kind === 'watcher' ? anchorFor(w, r, ['far', 'watch']) : kind === 'sleeper' ? anchorFor(w, r, ['sleep', 'being']) : kind === 'echo' ? { x: P.x, z: P.z } : anchorFor(w, r, ['being', 'spawn']);
        let x = a.x + r.range(-2, 2), z = a.z + r.range(-2, 2);
        if (kind === 'watcher' && Math.hypot(x - P.x, z - P.z) < 18) { const ang = Math.atan2(x - P.x, z - P.z) || r.range(0, TAU); x = P.x + Math.sin(ang) * 22; z = P.z + Math.cos(ang) * 22; }
        obj.position.set(x, groundY(x, z), z); obj.rotation.y = Math.atan2(P.x - x, P.z - z);
        if (kind === 'sleeper') { obj.rotation.set(0, r.range(0, TAU), 0); obj.rotateZ(Math.PI / 2); obj.position.y += 0.18; }
      }
      if (kind === 'keeper') { b.light = new T.PointLight(0xffb060, 2.2, 14, 1.5); w.add(b.light); }
      if (kind === 'echo') b.data.lag = r.int(150, 260);
      w.add(obj);
      if (!['whale', 'moths', 'echo'].includes(kind)) b.touch = w.touch({ at: (v) => v.copy(obj.position).setY(obj.position.y + (kind === 'sleeper' ? 0.3 : 1.1)), r: kind === 'watcher' ? 1.2 : 0.8, reach: kind === 'watcher' ? 5 : 3, key: 'being:' + kind, verb: VERB[kind], motifs: MOTIF[kind], being: true, use: () => touchBeing(b) });
      LIST.push(b);
      dl.psyche.sawBeing(kind);
      b.rec = dl.director.note('being', { id: kind, name: NAMES[kind] });
      return b;
    }
    const VERB = { keeper: 'reach for the light', choir: 'join them', stag: 'reach out', watcher: 'reach out', sleeper: 'lie down beside', echo: 'touch your own shoulder' };
    const MOTIF = { keeper: ['light', 'home'], choir: ['music', 'warm'], stag: ['forest', 'light'], watcher: ['night', 'empty'], sleeper: ['sleep'], echo: ['loop', 'mirror'] };
    function touchBeing(b) {
      const mem = dl.psyche.being(b.kind); mem.touched++; mem.met++;
      if (b.rec) b.rec.touched++;
      dl.psyche.observe('approach');
      switch (b.kind) {
        case 'keeper': dl.director.link({ kind: 'light', motifs: ['light', 'warm'], key: 'being:keeper', label: 'took the light from the one who carries it' }); break;
        case 'choir': b.data.scatter = true; dl.audio.play('swell', { k: 0.8 }); dl.director.link({ kind: 'sky', motifs: ['music', 'sky'], key: 'being:choir', delay: 2.2, label: 'joined the little choir' }); break;
        case 'stag': b.mat.uniforms.uScatter.value = 1; dl.director.link({ kind: 'thing', motifs: ['forest', 'light'], key: 'being:stag', delay: 0.8, label: 'touched the stag made of light' }); break;
        case 'watcher': dl.psyche.observe('dark'); dl.director.link({ kind: 'being', motifs: ['night', 'empty'], key: 'being:watcher', label: 'touched the tall one' }); break;
        case 'sleeper': dl.director.deeper(); dl.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'being:sleeper', label: 'lay down beside someone sleeping', resolved: deeperTarget() }); break;
      }
    }
    function deeperTarget() {
      const r = rngOf('deeper', dl.director.seed, dl.director.transitions);
      const id = r.pick(dl.world.list().filter((p) => !dl.world.get(p).hidden));
      const m = dl.dream.mutation(id, { rng: r.fork('m'), force: { warped: true } });
      return { place: id, m, entrance: ['sleep', 'spawn'], kind: 'sleep', style: 'blink', reason: 'deeper' };
    }
    function update(dt, t) {
      for (const b of LIST) {
        if (b.gone) continue;
        b.mat.uniforms.uTime.value = t;
        const f = BEHAVE[b.kind]; if (f) { try { f(b, dt, t); } catch (err) { console.error(err); } }
        if (b.rec && !['whale', 'moths', 'echo'].includes(b.kind)) {
          const d = distP(b.obj);
          if (d < 5 && !b.metNear) { b.metNear = true; b.rec.near++; dl.psyche.being(b.kind).met++; }
          if (d < 4) b.wasClose = true;
          if (b.wasClose && d > 10 && dl.player.PL.speed > 4) { b.wasClose = false; dl.psyche.observe('flee'); }
        }
      }
    }
    function clear() { for (const b of LIST) if (b.data.singing) b.data.singing.stop(); LIST.length = 0; }
    function shift(dx, dz) { for (const b of LIST) if (['keeper', 'stag', 'moths'].includes(b.kind)) { b.obj.position.x += dx; b.obj.position.z += dz; b.data.goal = null; } for (const p of TRAIL.pts) { p[0] += dx; p[2] += dz; } }
    return { NAMES, LIST, CHANCE, particleBody, humanoid, shapeFor, populate, spawn, update, clear, shift, deeperTarget, TRAIL, COLORS };
  });
