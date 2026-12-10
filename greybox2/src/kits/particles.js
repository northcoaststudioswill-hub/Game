/* PARTICLES: soft round points for fire, smoke, steam, sparks, dust, embers, magic, leaves, snow and splashes.
   Two batches (glowing ones add light, the rest blend), each particle with its own size, colour, fade, drag and
   gravity; two draw calls in all. Things: { type: 'emitter', kind: 'smoke', at: [x, y, z], rate: 6, area: [w, d] }
   keeps puffing. It joins itself up: campfires burn and smoke, chimneys smoke, hits throw sparks, falls kick up dust,
   foes go out in a puff, pickups sparkle, healing glows green ("particles": { "auto": false } turns that off).
   Kit: emit(kind, x, y, z, n, opts), burst(kind, at, n), emitter(spec), particleKinds(), particleCount().
   opts: spread, vy [a, b], vx, vz, life [a, b], scale, c0, c1 ([r, g, b] 0..1), alpha, jitter, jitterY. */
GB.module('particles', { needs: ['render'], uses: ['level'] }, (gb) => {
  const { scene, renderer } = gb.render;
  const cfg = Object.assign({ auto: true }, gb.config.particles || {});
  const VERT = `attribute float aSize; attribute float aAlpha; attribute vec3 aColor; varying float vAlpha; varying vec3 vColor; uniform float uScale;
    void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aSize * uScale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; vAlpha = aAlpha; vColor = aColor; }`;
  const FRAG = `varying float vAlpha; varying vec3 vColor;
    void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, r); a *= a; if (a * vAlpha < 0.01) discard; gl_FragColor = vec4(vColor, a * vAlpha);
    #include <colorspace_fragment>
    }`;
  // life [s], size from -> to [m], colour from -> to, alpha, upward speed, sideways spread, drag, gravity
  const KINDS = {
    fire: { add: true, life: [0.35, 0.7], size: [0.35, 0.05], c0: [1, 0.75, 0.25], c1: [0.9, 0.15, 0.02], alpha: 0.9, vy: [0.8, 1.8], spread: 0.25, drag: 0.5 },
    ember: { add: true, life: [0.6, 1.2], size: [0.05, 0.02], c0: [1, 0.8, 0.3], c1: [1, 0.3, 0], alpha: 1, vy: [0.6, 1.6], spread: 0.6, drag: 0.2 },
    spark: { add: true, life: [0.2, 0.45], size: [0.07, 0.01], c0: [1, 1, 0.8], c1: [1, 0.6, 0.1], alpha: 1, vy: [0.5, 3], spread: 3, gravity: 9 },
    flash: { add: true, life: [0.12, 0.2], size: [1.8, 3.2], c0: [1, 0.9, 0.7], c1: [1, 0.4, 0.1], alpha: 0.9, vy: [0, 0], spread: 0 },
    sparkle: { add: true, life: [0.4, 0.8], size: [0.12, 0.02], c0: [1, 0.95, 0.6], c1: [0.6, 0.8, 1], alpha: 1, vy: [0.6, 2], spread: 1.2, drag: 1.5 },
    magic: { add: true, life: [0.6, 1.2], size: [0.18, 0.02], c0: [0.6, 0.7, 1], c1: [0.9, 0.4, 1], alpha: 0.9, vy: [0.3, 1.2], spread: 0.8, drag: 1 },
    heal: { add: true, life: [0.6, 1.1], size: [0.14, 0.03], c0: [0.5, 1, 0.5], c1: [0.2, 0.8, 0.4], alpha: 0.9, vy: [0.8, 1.6], spread: 0.4, drag: 1 },
    smoke: { life: [2.5, 4], size: [0.4, 1.6], c0: [0.32, 0.3, 0.29], c1: [0.2, 0.2, 0.2], alpha: 0.4, vy: [0.3, 0.7], spread: 0.15, drag: 0.4 },
    steam: { life: [1.2, 2.2], size: [0.25, 1.1], c0: [0.95, 0.96, 0.98], c1: [0.85, 0.88, 0.9], alpha: 0.35, vy: [0.5, 1.2], spread: 0.3, drag: 0.8 },
    gas: { life: [3, 5], size: [0.5, 1.9], c0: [0.62, 0.85, 0.25], c1: [0.42, 0.6, 0.12], alpha: 0.3, vy: [-0.15, 0.2], spread: 0.35, drag: 0.6 },
    dust: { life: [0.8, 1.6], size: [0.15, 0.6], c0: [0.75, 0.7, 0.62], c1: [0.6, 0.56, 0.5], alpha: 0.4, vy: [0.1, 0.6], spread: 1.2, drag: 2 },
    puff: { life: [0.4, 0.8], size: [0.3, 1], c0: [0.9, 0.9, 0.9], c1: [0.7, 0.7, 0.7], alpha: 0.6, vy: [0.4, 1.4], spread: 1.6, drag: 3 },
    leaf: { life: [2, 3.5], size: [0.08, 0.06], c0: [0.45, 0.6, 0.2], c1: [0.7, 0.5, 0.15], alpha: 1, vy: [-0.2, 0.3], spread: 0.8, drag: 0.6, gravity: 0.4 },
    snow: { life: [3, 5], size: [0.06, 0.05], c0: [1, 1, 1], c1: [0.9, 0.95, 1], alpha: 0.9, vy: [-0.8, -0.4], spread: 0.3, drag: 0.2 },
    splash: { life: [0.3, 0.7], size: [0.1, 0.04], c0: [0.8, 0.9, 1], c1: [0.6, 0.75, 0.95], alpha: 0.8, vy: [1.5, 3.5], spread: 1.4, gravity: 9 },
    blood: { life: [0.3, 0.6], size: [0.08, 0.05], c0: [0.6, 0.05, 0.05], c1: [0.35, 0.02, 0.02], alpha: 0.9, vy: [0.6, 2.2], spread: 1.4, gravity: 9 }
  };
  const rr = (a) => a[0] + Math.random() * (a[1] - a[0]);
  function Batch(cap, additive) {
    const B = { cap, n: 0, p: new Float32Array(cap * 3), v: new Float32Array(cap * 3), age: new Float32Array(cap), life: new Float32Array(cap), s0: new Float32Array(cap), s1: new Float32Array(cap),
      c0: new Float32Array(cap * 3), c1: new Float32Array(cap * 3), a: new Float32Array(cap), g: new Float32Array(cap), dr: new Float32Array(cap) };
    const geo = new T.BufferGeometry(), at = (n, k) => new T.BufferAttribute(new Float32Array(cap * k), k).setUsage(T.DynamicDrawUsage);
    B.pos = at(cap, 3); B.size = at(cap, 1); B.alpha = at(cap, 1); B.col = at(cap, 3);
    geo.setAttribute('position', B.pos); geo.setAttribute('aSize', B.size); geo.setAttribute('aAlpha', B.alpha); geo.setAttribute('aColor', B.col); geo.setDrawRange(0, 0);
    B.mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, uniforms: { uScale: { value: 400 } } });
    B.points = new T.Points(geo, B.mat); B.points.frustumCulled = false; B.points.renderOrder = 5; B.geo = geo;
    scene.add(B.points);
    return B;
  }
  function add(B, x, y, z, k, o) {
    if (B.n >= B.cap) return;
    const i = B.n++, sp = o.spread != null ? o.spread : k.spread;
    B.p[i * 3] = x; B.p[i * 3 + 1] = y; B.p[i * 3 + 2] = z;
    B.v[i * 3] = (Math.random() - 0.5) * sp * 2 + (o.vx || 0); B.v[i * 3 + 1] = rr(o.vy || k.vy); B.v[i * 3 + 2] = (Math.random() - 0.5) * sp * 2 + (o.vz || 0);
    B.age[i] = 0; B.life[i] = rr(o.life || k.life);
    const sm = o.scale || 1; B.s0[i] = k.size[0] * sm * (0.7 + Math.random() * 0.6); B.s1[i] = k.size[1] * sm * (0.7 + Math.random() * 0.6);
    const c0 = o.c0 || k.c0, c1 = o.c1 || o.c0 || k.c1;
    for (let j = 0; j < 3; j++) { B.c0[i * 3 + j] = c0[j]; B.c1[i * 3 + j] = c1[j]; }
    B.a[i] = o.alpha != null ? o.alpha : k.alpha; B.g[i] = k.gravity || 0; B.dr[i] = k.drag || 0;
  }
  function update(B, dt) {
    let w = 0;
    for (let i = 0; i < B.n; i++) {
      B.age[i] += dt;
      if (B.age[i] >= B.life[i]) continue;
      if (w !== i) {   // live ones are packed to the front
        for (const arr of [B.p, B.v, B.c0, B.c1]) { arr[w * 3] = arr[i * 3]; arr[w * 3 + 1] = arr[i * 3 + 1]; arr[w * 3 + 2] = arr[i * 3 + 2]; }
        for (const arr of [B.age, B.life, B.s0, B.s1, B.a, B.g, B.dr]) arr[w] = arr[i];
      }
      const d = Math.max(0, 1 - B.dr[w] * dt);
      B.v[w * 3] *= d; B.v[w * 3 + 2] *= d; B.v[w * 3 + 1] = B.v[w * 3 + 1] * d - B.g[w] * dt;
      B.p[w * 3] += B.v[w * 3] * dt; B.p[w * 3 + 1] += B.v[w * 3 + 1] * dt; B.p[w * 3 + 2] += B.v[w * 3 + 2] * dt;
      const t = B.age[w] / B.life[w];
      B.pos.array[w * 3] = B.p[w * 3]; B.pos.array[w * 3 + 1] = B.p[w * 3 + 1]; B.pos.array[w * 3 + 2] = B.p[w * 3 + 2];
      B.size.array[w] = B.s0[w] + (B.s1[w] - B.s0[w]) * t;
      B.alpha.array[w] = B.a[w] * Math.min(1, t * 6) * (1 - t);
      for (let j = 0; j < 3; j++) B.col.array[w * 3 + j] = B.c0[w * 3 + j] + (B.c1[w * 3 + j] - B.c0[w * 3 + j]) * t;
      w++;
    }
    B.n = w; B.geo.setDrawRange(0, w);
    B.pos.needsUpdate = B.size.needsUpdate = B.alpha.needsUpdate = B.col.needsUpdate = true;
  }
  const GLOW = Batch(1500, true), SOFT = Batch(2000, false);
  function scale() { const v = new T.Vector2(); renderer.getDrawingBufferSize(v); for (const B of [GLOW, SOFT]) B.mat.uniforms.uScale.value = v.y * 0.9; }
  gb.on('resize', scale); scale();

  function emit(kind, x, y, z, n, o) {
    const k = KINDS[kind]; if (!k) return 0; o = o || {};
    const B = k.add ? GLOW : SOFT; n = n == null ? 1 : n;
    for (let i = 0; i < n; i++) add(B, x + (Math.random() - 0.5) * (o.jitter || 0), y + (Math.random() - 0.5) * (o.jitterY || 0), z + (Math.random() - 0.5) * (o.jitter || 0), k, o);
    return n;
  }
  const burst = (kind, at, n, o) => emit(kind, at.x != null ? at.x : at[0], at.y != null ? at.y : at[1], at.z != null ? at.z : at[2], n, o);

  // emitters: things that keep puffing (a fire, a chimney, a vent)
  const EM = [];
  function emitter(spec) {
    const at = spec.at || [0, 0, 0], x = at[0], z = at.length === 2 ? at[1] : at[2];
    const y = (at.length === 2 ? 0 : at[1]) + (gb.level && gb.level.base ? gb.level.base(x, z) : 0);
    const e = { spec, kind: spec.kind || 'smoke', x, y, z, rate: spec.rate || 6, area: spec.area || null, acc: 0, also: spec.also || null, opts: spec.opts || {} };
    EM.push(e); return e;
  }
  gb.thing('emitter', { label: 'Particle emitter', place: (spec) => emitter(spec), remove: (e) => { const i = EM.indexOf(e); if (i >= 0) EM.splice(i, 1); } });
  const eye = new T.Vector3();
  gb.phase('pose', (dt) => {
    eye.copy(gb.render.camera.position);
    for (const e of EM) {
      if (Math.hypot(e.x - eye.x, e.z - eye.z) > 90) continue;   // too far to see
      e.acc += e.rate * dt;
      while (e.acc >= 1) { e.acc -= 1;
        const jx = e.area ? (Math.random() - 0.5) * e.area[0] : 0, jz = e.area ? (Math.random() - 0.5) * (e.area[1] || e.area[0]) : 0;
        emit(e.kind, e.x + jx, e.y, e.z + jz, 1, e.opts);
        if (e.also && Math.random() < (e.also.chance || 0.3)) emit(e.also.kind, e.x + jx, e.y + (e.also.dy || 0), e.z + jz, 1, e.also.opts || {}); }
    }
    update(GLOW, dt); update(SOFT, dt);
  });

  // joining up: things other kits place, and events, get their particles without anyone asking
  if (cfg.auto) {
    const AUTO = {   // decor kinds (kits/dressing) and other types that puff by themselves
      campfire: { kind: 'fire', rate: 22, dy: 0.4, area: [0.3], opts: { scale: 2 }, also: { kind: 'smoke', chance: 0.25, dy: 0.5 } },
      fountain: { kind: 'splash', rate: 10, dy: 1.1, area: [0.3], opts: { vy: [1, 2.2], spread: 0.6 } },
      beehive: { kind: 'sparkle', rate: 1.2, dy: 0.9, area: [0.6], opts: { c0: [1, 0.85, 0.2], c1: [1, 0.6, 0.1], scale: 0.6 } }
    };
    if (gb.placeHooks && gb.placeHooks.post) gb.placeHooks.post.push((spec0, handle, built) => {
      const spec = built || spec0;   // where it really went (pre-hooks may move it)
      const a = spec.type === 'decor' && AUTO[spec.kind];
      if (a && spec.at) { const at = spec.at.length === 2 ? [spec.at[0], 0, spec.at[1]] : spec.at.slice();
        const e = emitter({ kind: a.kind, at: [at[0], (at[1] || 0) + a.dy, at[2]], rate: a.rate, area: a.area, also: a.also, opts: a.opts }); e.auto = spec0; }
      if (spec.type === 'house' && handle && handle.chimney) {   // houses with a chimney (kits/houses) smoke a little
        const c = handle.chimney; const e = emitter({ kind: 'smoke', at: [c.x, c.y, c.z], rate: 1.5, opts: { scale: 0.7, alpha: 0.3 } }); e.auto = spec0; e.abs = true; e.y = c.y; }
    });
    // auto emitters of things since removed stop with them
    gb.on('unplace', (spec) => { for (let i = EM.length - 1; i >= 0; i--) if (EM[i].auto === spec) EM.splice(i, 1); });
    const at = (c, dy) => { const p = c.state ? c.state.pos : c.pos; return p ? [p.x, p.y + (dy || 0), p.z] : null; };
    gb.on('hurt', (c, amount) => { const p = at(c, 1.1); if (p) { burst('spark', p, Math.min(16, 4 + Math.round((amount || 5) / 3))); burst('flash', p, 1, { scale: 0.35 }); } });
    gb.on('died', (c) => { const p = at(c, 0.8); if (p && c !== (gb.kit.hero || null)) burst('puff', p, 18, { jitter: 0.6 }); });
    gb.on('landed', (c, impact) => { if (impact > 6) { const p = at(c, 0.05); if (p) burst('dust', p, Math.min(14, Math.round(impact)), { jitter: 0.4 }); } });
    gb.on('picked', (c, what) => { const p = at(c, 1); if (p) burst('sparkle', p, what === 'money' || what === 'coin' ? 6 : 10); });
    gb.on('healed', (c) => { const p = at(c, 0.6); if (p) burst('heal', p, 10, { jitter: 0.5 }); });
  }

  return { KINDS, EM, emit, burst,
    kit: { emit, burst, emitter: (spec) => gb.place(Object.assign({ type: 'emitter' }, spec)), particleKinds: () => Object.keys(KINDS),
      particleCount: () => ({ glow: GLOW.n, soft: SOFT.n, emitters: EM.length }), addParticleKind: (name, k) => { KINDS[name] = k; } } };
});
