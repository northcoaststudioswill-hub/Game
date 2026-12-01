
  /* ================================================================ PLACE: the folds (a raymarched fractal)
     A cathedral of Menger folds repeating to the horizon, drawn entirely in a fragment shader by sphere-tracing a
     signed distance field. The shader writes depth, so particles, beings and lights sit inside it correctly. The same
     distance field runs in JavaScript: it is what you stand on and what stops you.
     Anomalies: the folds rearrange behind your back (foldShift), the walls breathe (foldBreath). */
  DL.module('folds', (dl) => {
    // ---- the distance field, CPU side (must match the GLSL below)
    const mod = (x, m) => x - m * Math.floor(x / m);
    function sdBox(x, y, z, b) { const qx = Math.abs(x) - b, qy = Math.abs(y) - b, qz = Math.abs(z) - b; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0); }
    function menger(x, y, z, it) {
      let d = sdBox(x, y, z, 1), s = 1;
      for (let i = 0; i < it; i++) {
        const ax = mod(x * s, 2) - 1, ay = mod(y * s, 2) - 1, az = mod(z * s, 2) - 1; s *= 3;
        const rx = Math.abs(1 - 3 * Math.abs(ax)), ry = Math.abs(1 - 3 * Math.abs(ay)), rz = Math.abs(1 - 3 * Math.abs(az));
        const c = (Math.min(Math.max(rx, ry), Math.max(ry, rz), Math.max(rz, rx)) - 1) / s;
        d = Math.max(d, c);
      }
      return d;
    }
    function makeMap(P) {
      return (x, y, z) => {
        let qx = mod(x + P.C * 0.5, P.C) - P.C * 0.5, qz = mod(z + P.C * 0.5, P.C) - P.C * 0.5;
        const a = P.twist * y, c = Math.cos(a), s = Math.sin(a); const tx = c * qx - s * qz; qz = s * qx + c * qz; qx = tx;
        const S = P.S * P.breath;
        return Math.min(y, menger(qx / S, (y - P.S / 3) / S, qz / S, P.it) * S * 0.9);
      };
    }
    const GLSL = `
      uniform float uS, uC, uTwist, uIt, uBreath;
      float sdBox(vec3 p, float b) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
      float menger(vec3 p) { float d = sdBox(p, 1.0), s = 1.0;
        for (int i = 0; i < 4; i++) { if (float(i) >= uIt) break; vec3 a = mod(p * s, 2.0) - 1.0; s *= 3.0; vec3 r = abs(1.0 - 3.0 * abs(a));
          float c = (min(max(r.x, r.y), min(max(r.y, r.z), max(r.z, r.x))) - 1.0) / s; d = max(d, c); }
        return d; }
      float map(vec3 p) {
        vec3 q = p; q.xz = mod(q.xz + uC * 0.5, uC) - uC * 0.5;
        float a = uTwist * p.y; q.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xz;
        float S = uS * uBreath;
        return min(p.y, menger(vec3(q.x, p.y - uS / 3.0, q.z) / S) * S * 0.9); }`;

    dl.world.define({
      id: 'folds', name: 'a cathedral of folds', short: 'the folds', color: '#b070ff', open: true,
      motifs: { sky: 0.6, eye: 0.6, empty: 0.6, height: 0.8, light: 0.7, music: 0.5, mirror: 0.5, stairs: 0.4, loop: 0.6 },
      anomalies: ['foldShift', 'foldBreath'],
      look: (m) => ({ sky: { top: 0x05030f, mid: 0x1a0a30, bot: 0x40205a, stars: 1, nebula: 1, aurora: 0, moonSize: 0.02 },
        filters: { bloom: 0.6, chroma: 0.003, feedback: 0.25, grain: 0.05, vignette: 0.6 } }),
      bed: () => [{ type: 'drone', notes: [33, 40, 45, 52], k: 0.5, bright: 500 }, { type: 'choir', notes: [57, 64, 69], vowel: 'u', k: 0.15 }, { type: 'wind', f: 200, k: 0.25 }],
      music: (m, r) => ({ inst: r.pick(['bell', 'choir', 'strings']), tempo: 0.7, transform: r.pick(['slow', 'normal', 'invert']), k: 0.45, density: 0.45 }),
      build(w, m, r) {
        const lr = rngOf('folds', m.layoutSeed);
        const P = { S: lr.pick([7.5, 9, 10.5]) * (m.scale || 1), C: 0, twist: m.anoms.has('foldShift') ? lr.pick([0, 0.012, -0.018]) : lr.chance(0.3) ? lr.range(-0.02, 0.02) : 0, it: lr.pick([2, 3, 3, 4]), breath: 1 };
        P.C = P.S * 2 + lr.range(4, 10);
        const map = makeMap(P);
        w.data.map = map; w.data.P = P;
        const pal = dl.gfx.palUniforms(lr.int(0, 5) + (m.hueShift || 0));
        const L = 4, lp = Array.from({ length: L }, () => new T.Vector3()), lc = Array.from({ length: L }, (_, i) => new T.Color().setHSL((lr() + i * 0.25) % 1, 0.8, 0.6));
        const C = dl.core;
        const mat = new T.ShaderMaterial({
          uniforms: { uInvProj: { value: new T.Matrix4() }, uCamWorld: { value: new T.Matrix4() }, uProj: { value: new T.Matrix4() }, uView: { value: new T.Matrix4() }, uRes: { value: new T.Vector2() }, uTime: { value: 0 },
            uS: { value: P.S }, uC: { value: P.C }, uTwist: { value: P.twist }, uIt: { value: P.it }, uBreath: { value: 1 }, uFar: { value: 140 },
            uPA: { value: pal[0] }, uPB: { value: pal[1] }, uPC: { value: pal[2] }, uPD: { value: pal[3] }, uFog: { value: new T.Color(0x20103a) }, uLP: { value: lp }, uLC: { value: lc }, uAge: { value: m.age || 0 } },
          vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
          fragmentShader: `precision highp float; ${dl.gfx.NOISE} ${GLSL}
            uniform mat4 uInvProj, uCamWorld, uProj, uView; uniform vec2 uRes; uniform float uTime, uFar, uAge; uniform vec3 uPA, uPB, uPC, uPD, uFog; uniform vec3 uLP[4]; uniform vec3 uLC[4];
            vec3 nrm(vec3 p) { vec2 e = vec2(0.01, -0.01); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }
            void main() {
              vec2 ndc = gl_FragCoord.xy / uRes * 2.0 - 1.0;
              vec4 v = uInvProj * vec4(ndc, 1.0, 1.0); vec3 rd = normalize((uCamWorld * vec4(v.xyz / v.w, 0.0)).xyz), ro = cameraPosition;
              float t = 0.05, glow = 0.0; int steps = 0;
              for (int i = 0; i < 120; i++) { vec3 p = ro + rd * t; float d = map(p); glow += exp(-d * 3.0) * 0.012; if (d < 0.0015 * t + 0.002) break; t += d; steps = i; if (t > uFar) break; }
              if (t > uFar) discard;
              vec3 p = ro + rd * t, n = nrm(p);
              float ao = 1.0 - float(steps) / 120.0;
              float band = p.y * 0.06 + dlFbm(p.xz * 0.05, 3) * 0.6 + floor(mod(p.x * 0.5, 3.0)) * 0.1;
              vec3 base = dlPal(band + uTime * 0.01, uPA, uPB, uPC, uPD);
              if (p.y < 0.01) base = mix(vec3(0.05, 0.04, 0.08), base * 0.4, step(0.5, fract((floor(p.x * 0.5) + floor(p.z * 0.5)) * 0.5)));
              vec3 col = base * (0.12 + 0.35 * max(n.y, 0.0)) * ao;
              for (int i = 0; i < 4; i++) { vec3 l = uLP[i] - p; float d2 = dot(l, l); col += base * uLC[i] * max(dot(n, normalize(l)), 0.0) * 6.0 / (1.0 + d2 * 0.25); }
              col += pow(1.0 - max(dot(n, -rd), 0.0), 3.0) * base * 0.35;
              col += glow * dlPal(uTime * 0.02, uPA, uPB, uPC, uPD) * 0.25;
              col = mix(col, uFog, smoothstep(10.0, uFar, t));
              col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))) * vec3(1.1, 0.95, 0.75), uAge);
              gl_FragColor = vec4(col, 1.0);
              vec4 clip = uProj * uView * vec4(p, 1.0);
              gl_FragDepth = clip.z / clip.w * 0.5 + 0.5;
            }`,
          depthWrite: true, depthTest: true
        });
        mat.userData.own = true;
        const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; quad.renderOrder = -50;
        w.add(quad);
        // drifting lights in the corridors (they light the field, and can be touched)
        const orbs = [];
        for (let i = 0; i < L; i++) {
          const o = { home: new T.Vector3(lr.range(-1, 1) * P.C, 1.5, lr.range(-1, 1) * P.C), ph: lr.range(0, TAU) };
          const s = new T.Mesh(new T.SphereGeometry(0.18, 10, 8), new T.MeshBasicMaterial({ color: lc[i] })); s.material.userData.own = true; w.add(s); o.mesh = s;
          orbs.push(o);
          w.touch({ at: s, r: 0.5, key: 'folds:light', verb: 'catch the light', motifs: ['light', 'sky'], use: () => dl.director.link({ kind: 'light', motifs: ['light', 'sky'], key: 'folds:light', label: 'caught a drifting light in the folds' }) });
        }
        // spores: thousands of drifting points in the palette
        const N = 5000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), pc = new T.Color();
        for (let i = 0; i < N; i++) { pos.set([lr.range(-60, 60), lr.range(0, 20), lr.range(-60, 60)], i * 3); pc.setHSL((0.7 + lr() * 0.3) % 1, 0.8, 0.65); col.set([pc.r, pc.g, pc.b], i * 3); }
        const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3)); sg.setAttribute('color', new T.BufferAttribute(col, 3));
        const spores = new T.Points(sg, new T.PointsMaterial({ size: 0.12, map: dl.gfx.GLOW, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
        spores.material.userData.own = true; spores.frustumCulled = false; w.add(spores);
        // a door of light standing in a corridor; a pool of mercury on a floor; seeds glowing in alcoves
        const free = (x, z) => map(x, 0.9, z) > 0.8 && map(x, 1.6, z) > 0.8;
        const spot = (k) => { for (let i = 0; i < 200; i++) { const x = lr.range(-1.5, 1.5) * P.C, z = lr.range(-1.5, 1.5) * P.C; if (free(x, z) && Math.hypot(x, z) > k) return [x, z]; } return [k, 0]; };
        const [dx, dz] = spot(6);
        const door = new T.Mesh(new T.PlaneGeometry(1.2, 2.3), new T.MeshBasicMaterial({ color: 0xfff4e0, side: T.DoubleSide })); door.material.userData.own = true; door.position.set(dx, 1.15, dz); door.rotation.y = lr.range(0, TAU); w.add(door);
        w.touch({ at: door, r: 0.8, key: 'folds:door', verb: 'walk into the light', bump: true, bumpR: 0.8, motifs: ['door', 'light'], use: () => dl.director.link({ kind: 'door', motifs: ['door', 'light'], key: 'folds:door', label: 'walked into a door of light' }) });
        const [px, pz] = spot(10);
        const pool = new T.Mesh(new T.CircleGeometry(1.4, 24), new T.MeshBasicMaterial({ color: 0xc8d8f0 })); pool.material.userData.own = true; pool.rotation.x = -Math.PI / 2; pool.position.set(px, 0.02, pz); w.add(pool);
        w.touch({ at: pool, r: 1.2, key: 'folds:pool', verb: 'step in', bump: true, bumpR: 1.1, motifs: ['water', 'mirror', 'fall'], use: () => dl.director.link({ kind: 'fall', motifs: ['water', 'mirror', 'fall'], key: 'folds:pool', label: 'stepped into a pool of mercury and kept going' }) });
        // where to stand: cell centres and corridors that are free
        const starts = [];
        for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const x = i * P.C, z = k * P.C; if (free(x, z)) starts.push([x, z]); }
        if (!starts.length) starts.push(spot(0));
        w.anchor('start', starts[0][0], 0, starts[0][1], lr.range(0, TAU), ['spawn']);
        starts.slice(1).forEach((s, i) => w.anchor('cell' + i, s[0], 0, s[1], lr.range(0, TAU), ['spawn', 'being']));
        for (let i = 0; i < 4; i++) { const s = spot(8); w.anchor('spot' + i, s[0], 0, s[1], 0, ['being', 'sleep', i ? 'far' : 'watch']); }
        w.anchor('sky', starts[0][0], 14, starts[0][1], 0, ['sky']);
        // standing in the field: the ground is found by marching down; walls are where the field is near
        w.ground = (x, z, y) => { let s = y + 0.45; for (let i = 0; i < 40; i++) { const d = map(x, s, z); if (d < 0.02) return s - d; s -= Math.max(d, 0.03); if (s < -1) return -50; } return -50; };
        w.blocked = (x, z, y) => map(x, y + 0.6, z) < 0.28 || map(x, y + 1.5, z) < 0.28;
        // each frame: the camera matrices, the lights drifting, the walls breathing
        let lastFwd = null, shifts = 0;
        w.each((dt, t) => {
          const cam = C.camera; cam.updateMatrixWorld();
          mat.uniforms.uInvProj.value.copy(cam.projectionMatrixInverse); mat.uniforms.uCamWorld.value.copy(cam.matrixWorld); mat.uniforms.uProj.value.copy(cam.projectionMatrix); mat.uniforms.uView.value.copy(cam.matrixWorldInverse);
          mat.uniforms.uRes.value.set(C.PIC.w, C.PIC.h); mat.uniforms.uTime.value = t;
          orbs.forEach((o, i) => { o.mesh.position.set(o.home.x + Math.sin(t * 0.21 + o.ph) * 6, 1.2 + Math.sin(t * 0.7 + o.ph) * 0.6, o.home.z + Math.cos(t * 0.17 + o.ph) * 6); lp[i].copy(o.mesh.position); });
          spores.rotation.y = t * 0.01;
          if (m.anoms.has('foldBreath')) {
            const nb = 1 + Math.sin(t * 0.25) * 0.05, B = C.body.pos, keep = P.breath; P.breath = nb;
            if (map(B.x, B.y + 0.6, B.z) < 0.3 || map(B.x, B.y + 1.5, B.z) < 0.3) P.breath = keep;
            mat.uniforms.uBreath.value = P.breath;
            if (t > 20 && !w.data.breathSeen) { w.data.breathSeen = true; dl.anomaly.seen('foldBreath'); }
          }
          // the folds rearrange behind your back: turn round and they are not what they were
          if (m.anoms.has('foldShift')) {
            const f = dl.player.forward();
            if (!lastFwd) lastFwd = f.clone();
            if (f.dot(lastFwd) < -0.5) {
              lastFwd.copy(f);
              const old = { twist: P.twist, it: P.it };
              P.twist = lr.range(-0.03, 0.03); P.it = lr.pick([2, 3, 4]);
              const B = C.body.pos;
              if (map(B.x, B.y + 0.6, B.z) < 0.35 || map(B.x, B.y + 1.5, B.z) < 0.35) Object.assign(P, old);
              else { mat.uniforms.uTwist.value = P.twist; mat.uniforms.uIt.value = P.it; if (++shifts === 2) dl.anomaly.seen('foldShift'); }
            }
          }
        });
      }
    });
    return { makeMap };
  });
