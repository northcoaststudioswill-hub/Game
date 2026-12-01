/* DREAMSTATE: an experimental dream simulator, built as a Greybox 2 game.
   Built by build.py from src/ (do not edit game.js by hand). Runs after greybox.js has booted.

   The dream layer has its own small module registry, the same shape as the engine's GB.module:

     DS.module('name', (ds) => { ...; return { shared } });   // ds.name.shared from any other dream module

   Modules start in src/ORDER. The engine is reached through ds.gb (phases, events, level solids, input, the hero)
   and ds.kit; the engine itself is never edited. What the dream simulation is made of:

     seed      deterministic random streams (a dream seed replays the same dream from the same subconscious)
     psyche    the persistent subconscious: ten hidden variables, memories of places, beings, objects and links
     look      the late-PS1 picture: low resolution, vertex snapping, dithered colour, painted textures, the sky
     build     the world builder: textured pieces, hidden colliders, touchables, zones, miniatures
     audio     ambience beds, sparse music with a motif that follows you between dreams, voices, familiar sounds
     env       the place library (each place is its own file: suburb, mall, coast, plain, bedroom)
     mutate    how a place changes between visits (older, enormous, snowed in, emptied, moved, or exactly the same)
     links     the subconscious association engine: what a touched thing leads to, and why (or no reason)
     beings    the recurring inhabitants and their behaviours
     anomaly   spatial anomalies as systems (loops, doors, windows, unseen changes, false awakenings ...)
     player    first-person body: camera, gaze, touching, how the dreamer moves
     director  a dream from falling asleep to waking: timers, transitions, the record of what happened
     journal   the dream journal and the dream map
     dev       developer mode (backquote, or ?dev): seeds, hidden variables, forcing places and anomalies */
(function () {
  'use strict';
  if (!window.greybox || !window.greybox.gb) { console.error('dreamstate: greybox.js did not boot'); return; }
  const T = THREE, G = window.greybox, gb = G.gb, kit = G.kit;
  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const QS = (() => { try { return new URLSearchParams(location.search); } catch (err) { return new URLSearchParams(''); } })();

  // ---- hashing and seeded random streams
  function hash(...parts) {
    let h = 2166136261 >>> 0;
    for (const p of parts) {
      const s = String(p);
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      h ^= 0x9e; h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // A random stream with helpers. rng() is a float in [0, 1).
  function rngOf(...parts) {
    const r = mulberry(hash(...parts));
    const R = () => r();
    R.range = (a, b) => a + (b - a) * r();
    R.int = (a, b) => Math.floor(a + (b - a + 1) * r());
    R.pick = (arr) => arr[Math.floor(r() * arr.length)];
    R.chance = (p) => r() < p;
    R.sign = () => (r() < 0.5 ? -1 : 1);
    R.weighted = (entries) => {   // [[item, weight], ...]
      let sum = 0; for (const e of entries) sum += Math.max(0, e[1]);
      if (sum <= 0) return entries.length ? entries[0][0] : null;
      let x = r() * sum;
      for (const e of entries) { x -= Math.max(0, e[1]); if (x <= 0) return e[0]; }
      return entries[entries.length - 1][0];
    };
    R.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    R.fork = (...more) => rngOf(r(), ...more);
    return R;
  }
  const seedText = (n) => (n >>> 0).toString(16).toUpperCase().padStart(8, '0').replace(/(....)(....)/, '$1-$2');
  const parseSeed = (s) => { if (s === null || s === undefined || s === '') return null; const t = String(s).replace(/[^0-9a-fA-F]/g, ''); return t.length >= 1 && t.length <= 8 && /^[0-9a-fA-F]+$/.test(String(s).replace('-', '')) ? parseInt(t, 16) >>> 0 : hash(s); };
  const freshSeed = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] >>> 0; } catch (err) { return (Math.random() * 4294967296) >>> 0; } };

  // ---- the dream module registry
  const DS = { defs: [] };
  DS.module = (name, factory) => { DS.defs.push({ name, factory }); };

  /* ================================================================ PSYCHE
     The persistent subconscious. Ten hidden variables (0..1) that the player never sees as meters, plus memories:
     places, beings, touched things, links, photographs of places, and an archive of past dreams. Saved on the device.

     Behaviour nudges the variables (ds.psyche.observe(event, amount)); the variables shape what comes next (bias()).
     Each dream starts by drifting the variables a little toward a slow-moving temperament, so the subconscious keeps
     a character of its own while the player changes it. */
  DS.module('psyche', (ds) => {
    const KEY = 'dreamstate-psyche-v1';
    const VARS = ['familiarity', 'curiosity', 'anxiety', 'isolation', 'nostalgia', 'absurdity', 'attachment', 'repetition', 'avoidance', 'instability'];
    const BASE = { familiarity: 0.08, curiosity: 0.5, anxiety: 0.18, isolation: 0.3, nostalgia: 0.42, absurdity: 0.2, attachment: 0.3, repetition: 0.08, avoidance: 0.2, instability: 0.15 };
    function fresh() {
      return { version: 1, worldSeed: freshSeed(), dreams: 0, totalTime: 0, v: Object.assign({}, BASE), temper: Object.assign({}, BASE),
        places: {}, beings: {}, objects: {}, links: {}, photos: [], archive: [], marks: {}, anomalies: {} };
    }
    let S = fresh(), canSave = true;
    function load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) { const d = JSON.parse(raw); if (d && d.version === 1 && d.v) S = Object.assign(fresh(), d); }
      } catch (err) { canSave = false; }
      for (const k of VARS) if (typeof S.v[k] !== 'number' || !isFinite(S.v[k])) S.v[k] = BASE[k];
    }
    function save() {
      if (!canSave || ds.dev && ds.dev.noSave) return;
      try {
        if (S.archive.length > 40) S.archive = S.archive.slice(-40);
        if (S.photos.length > 14) S.photos = S.photos.slice(-14);
        localStorage.setItem(KEY, JSON.stringify(S));
      } catch (err) {   // full: drop the oldest photographs and try once more
        try { S.photos = S.photos.slice(-4); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e2) { /* the dream goes on unsaved */ }
      }
    }
    function reset() { S = fresh(); save(); }
    load();

    // A nudge saturates softly: pushing up gets harder near 1, down harder near 0.
    function nudge(name, amount) {
      if (!(name in S.v) || !amount) return;
      const v = S.v[name];
      S.v[name] = clamp(v + amount * (amount > 0 ? 1 - v : v), 0, 1);
      session.delta[name] = (session.delta[name] || 0) + amount;
    }
    // What the dreamer's behaviour says. Called by the player, the beings, links and the director.
    const RULES = {
      touch: { curiosity: 0.035, avoidance: -0.01 },
      link: { instability: 0.025, curiosity: 0.01 },
      irrational: { absurdity: 0.05, instability: 0.02 },
      revisit: { familiarity: 0.05, repetition: 0.03 },
      newPlace: { curiosity: 0.03, familiarity: -0.015 },
      loop: { repetition: 0.05, anxiety: 0.015 },
      idle: { isolation: 0.012, anxiety: -0.01, instability: -0.01 },
      run: { anxiety: 0.006, curiosity: 0.002 },
      approach: { attachment: 0.03, avoidance: -0.02 },
      flee: { avoidance: 0.035, anxiety: 0.015 },
      follow: { attachment: 0.04, nostalgia: 0.02 },
      home: { nostalgia: 0.05, attachment: 0.015 },
      dark: { anxiety: 0.03, isolation: 0.01 },
      sky: { absurdity: 0.012, isolation: 0.008 },
      water: { nostalgia: 0.01, anxiety: -0.008 },
      fall: { anxiety: 0.03, instability: 0.04 },
      mirror: { familiarity: -0.02, absurdity: 0.025 },
      falseWake: { instability: 0.06, familiarity: 0.02 },
      deeper: { instability: 0.07, isolation: 0.02 },
      music: { nostalgia: 0.02 },
      crowd: { isolation: -0.02, anxiety: 0.01 },
      empty: { isolation: 0.02 },
      calm: { instability: -0.03, anxiety: -0.02 }
    };
    function observe(event, k) {
      const r = RULES[event]; if (!r) return;
      k = k === undefined ? 1 : k;
      for (const [name, a] of Object.entries(r)) nudge(name, a * k);
      session.events[event] = (session.events[event] || 0) + 1;
    }

    // Derived knobs the rest of the dream reads. Never shown as numbers to the player.
    function bias() {
      const v = S.v;
      return {
        mutation: clamp(v.familiarity * 0.55 + v.instability * 0.45 + v.repetition * 0.15, 0, 1),   // how much a known place changes
        darkness: clamp(v.anxiety * 0.8 + v.isolation * 0.2, 0, 1),
        emptiness: clamp(v.isolation * 0.8 + v.avoidance * 0.2, 0, 1),
        homeward: clamp(v.nostalgia * 0.8 + v.attachment * 0.2, 0, 1),
        irrational: clamp(0.12 + v.absurdity * 0.55 + v.instability * 0.2, 0, 0.85),
        loops: clamp(v.repetition * 0.7 + v.anxiety * 0.2, 0, 1),
        approach: clamp(0.5 + (v.attachment - v.avoidance) * 0.6, 0, 1),   // beings come closer (1) or keep away (0)
        warp: clamp(v.instability * 0.9 + v.absurdity * 0.2, 0, 1),
        novelty: clamp(v.curiosity * 0.7 - v.familiarity * 0.3 + 0.2, 0, 1),
        watchers: clamp(v.anxiety * 0.5 + v.avoidance * 0.3 + v.familiarity * 0.2, 0, 1)
      };
    }

    // The session: what this dream has added. Kept separate so the journal can describe it.
    let session = { delta: {}, events: {}, start: null };
    function beginDream() {
      // The temperament moves slowly toward who the dreamer has been; the variables drift a little toward it.
      for (const k of VARS) {
        S.temper[k] = lerp(S.temper[k], S.v[k], 0.12);
        S.v[k] = lerp(S.v[k], S.temper[k], 0.18);
      }
      session = { delta: {}, events: {}, start: Object.assign({}, S.v) };
      S.dreams++;
      return S.dreams;
    }
    // Memory helpers.
    function place(id) { return S.places[id] || (S.places[id] = { visits: 0, time: 0, first: S.dreams, last: 0, touched: 0, seed: hash(S.worldSeed, 'place', id) }); }
    function being(id) { return S.beings[id] || (S.beings[id] = { seen: 0, met: 0, touched: 0, dreams: [], followed: 0 }); }
    function sawBeing(id) {
      const b = being(id);
      if (b.dreams[b.dreams.length - 1] !== S.dreams) { b.dreams.push(S.dreams); if (b.dreams.length > 30) b.dreams.shift(); b.seen++; }
      return b;
    }
    function touched(key) { S.objects[key] = (S.objects[key] || 0) + 1; return S.objects[key]; }
    function linked(from, to, via) { const k = from + '>' + to; const l = S.links[k] || (S.links[k] = { n: 0, via: {} }); l.n++; l.via[via] = (l.via[via] || 0) + 1; return l; }
    // The thing touched most across all dreams: it starts turning up where it doesn't belong.
    function obsession() {
      let best = null, n = 2;
      for (const [k, c] of Object.entries(S.objects)) if (c > n) { best = k; n = c; }
      return best;
    }
    return { VARS, BASE, RULES, get state() { return S; }, get v() { return S.v; }, get session() { return session; },
      load, save, reset, nudge, observe, bias, beginDream, place, being, sawBeing, touched, linked, obsession,
      replace: (d) => { S = Object.assign(fresh(), d); save(); } };
  });

  /* ================================================================ LOOK
     The picture of a late-PS1 / early-PS2 experimental game, made on top of the engine's renderer:
     - a low internal resolution scaled up with hard pixels (the canvas is drawn small and stretched);
     - vertex snapping to that resolution (polygons wobble a little as they move), and a dream warp that bends
       geometry when the dream grows unstable;
     - colour quantised to 15 bits with an ordered dither, a palette hue shift, saturation and an age tint
       (sepia for places "decades older");
     - textures painted in code on small canvases with nearest-neighbour sampling;
     - a painted sky dome (gradients, a low sun or an eye, stars, cloud bands, stripes or checks for the plain).
     All materials share one set of uniforms (U), so a mirror, a mutation or instability changes everything at once. */
  DS.module('look', (ds) => {
    const R = gb.render, renderer = R.renderer, scene = R.scene, camera = R.camera;
    renderer.shadowMap.enabled = false;
    R.sun.castShadow = false;
    camera.far = 420; camera.near = 0.12; camera.fov = 66; camera.updateProjectionMatrix();
    const U = {
      dsTime: { value: 0 }, dsSnap: { value: new T.Vector2(160, 120) }, dsWarp: { value: 0 }, dsHue: { value: 0 },
      dsSat: { value: 1 }, dsTint: { value: new T.Vector4(1, 0.82, 0.6, 0) }, dsBright: { value: 1 }
    };
    const LOOK = { res: Number(QS.get('res')) || 300, snap: 0.5, hueTarget: 0, satTarget: 1, warpTarget: 0, ageTarget: 0, brightTarget: 1 };

    // ---- the low resolution: the drawing buffer is ~LOOK.res pixels tall, stretched with hard edges
    function applyRes() {
      const h = window.innerHeight || 600;
      const pr = clamp(LOOK.res / h, 0.12, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(window.innerWidth, h, false);
      // a phone held upright sees too little sideways at the same vertical angle: open the view up
      const aspect = window.innerWidth / h;
      camera.fov = aspect < 1 ? lerp(84, 66, clamp(aspect, 0.4, 1) * 1.6 - 0.6) : 66; camera.aspect = aspect; camera.updateProjectionMatrix();
      const buf = renderer.getDrawingBufferSize(new T.Vector2());
      U.dsSnap.value.set(buf.x * LOOK.snap, buf.y * LOOK.snap);
    }
    R.canvas.style.imageRendering = 'pixelated';
    window.addEventListener('resize', () => setTimeout(applyRes, 0));
    applyRes();

    // ---- the material patch
    const VERT_HEAD = 'uniform float dsTime; uniform vec2 dsSnap; uniform float dsWarp;\n';
    const FRAG_HEAD = 'uniform float dsHue; uniform float dsSat; uniform vec4 dsTint; uniform float dsBright;\n' +
      'const float DS_BY[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);\n';
    const WARP = `#include <begin_vertex>
      if (dsWarp > 0.0) { vec4 dsW = modelMatrix * vec4(transformed, 1.0);
        transformed += vec3(sin(dsTime * 1.3 + dsW.z * 0.31 + dsW.y * 0.2), sin(dsTime * 0.8 + dsW.x * 0.23) * 0.6, cos(dsTime * 1.1 + dsW.x * 0.27 + dsW.y * 0.15)) * dsWarp * (0.25 + 0.04 * length(dsW.xz - cameraPosition.xz)); }`;
    const SNAP = `#include <project_vertex>
      gl_Position.xy = floor(gl_Position.xy / gl_Position.w * dsSnap + 0.5) / dsSnap * gl_Position.w;`;
    const GRADE = `#include <dithering_fragment>
      { vec3 c = gl_FragColor.rgb * dsBright;
        float Y = dot(c, vec3(0.299, 0.587, 0.114)), I = dot(c, vec3(0.596, -0.274, -0.322)), Q = dot(c, vec3(0.211, -0.523, 0.312));
        float h = atan(Q, I + 1e-6) + dsHue, ch = sqrt(I * I + Q * Q) * dsSat;
        I = ch * cos(h); Q = ch * sin(h);
        c = vec3(Y + 0.956 * I + 0.621 * Q, Y - 0.272 * I - 0.647 * Q, Y - 1.106 * I + 1.703 * Q);
        c = mix(c, dsTint.rgb * Y * 1.25, dsTint.a);
        int bi = int(mod(gl_FragCoord.y, 4.0)) * 4 + int(mod(gl_FragCoord.x, 4.0));
        c = floor(clamp(c, 0.0, 1.0) * 31.0 + DS_BY[bi] / 16.0) / 31.0;
        gl_FragColor.rgb = c; }`;
    function patch(m, opts) {
      opts = opts || {};
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = VERT_HEAD + sh.vertexShader.replace('#include <begin_vertex>', opts.noWarp ? '#include <begin_vertex>' : WARP).replace('#include <project_vertex>', SNAP);
        sh.fragmentShader = FRAG_HEAD + sh.fragmentShader.replace('#include <dithering_fragment>', GRADE);
      };
      m.customProgramCacheKey = () => 'ds-psx' + (opts.noWarp ? '-nw' : '');
      return m;
    }
    const MATS = new Map();
    // A material: lit (Lambert, the vertex-lit look) or glowing (unlit). key caches it.
    function mat(map, color, o) {
      o = o || {};
      const key = (map ? map.uuid : '-') + '|' + (color === undefined ? '' : color) + '|' + JSON.stringify(o);
      if (MATS.has(key)) return MATS.get(key);
      const p = { map: map || null, color: color === undefined ? 0xffffff : color, side: o.double ? T.DoubleSide : o.back ? T.BackSide : T.FrontSide, fog: o.fog !== false };
      if (o.transparent) { p.transparent = true; p.opacity = o.opacity === undefined ? 1 : o.opacity; p.depthWrite = !!o.depthWrite; }
      if (o.alphaTest) p.alphaTest = o.alphaTest;
      if (o.vertexColors) p.vertexColors = true;
      let m;
      if (o.glow) m = new T.MeshBasicMaterial(p);
      else { m = new T.MeshLambertMaterial(p); if (o.emissive) { m.emissive = new T.Color(o.emissive); m.emissiveIntensity = o.emissiveIntensity || 1; if (map && o.emissiveMap !== false) m.emissiveMap = map; } }
      patch(m, o);
      m.userData.tile = o.tile || (map && map.userData.tile) || 2;
      MATS.set(key, m);
      return m;
    }

    // ---- painted textures
    const TEX = new Map();
    const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
    const shade = (c, k) => {   // lighten (k > 0) or darken (k < 0) a 0xRRGGBB colour
      let r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
      if (k > 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; } else { r *= 1 + k; g *= 1 + k; b *= 1 + k; }
      return hex((Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b));
    };
    function noise(g, S, r, c, amount, size) {
      size = size || 1;
      for (let i = 0; i < S * S * amount / (size * size); i++) {
        g.fillStyle = shade(c, r.range(-0.18, 0.14));
        g.fillRect(Math.floor(r() * S), Math.floor(r() * S), size, size);
      }
    }
    const PAINT = {
      siding(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.25);
        for (let y = 0; y < S; y += 8) { g.fillStyle = shade(o.c, -0.22); g.fillRect(0, y + 7, S, 1); g.fillStyle = shade(o.c, 0.12); g.fillRect(0, y, S, 1); } },
      brick(g, S, r, o) { g.fillStyle = hex(o.m || 0xb8b0a4); g.fillRect(0, 0, S, S);
        for (let y = 0, row = 0; y < S; y += 8, row++) for (let x = (row % 2) * -8; x < S; x += 16) { g.fillStyle = shade(o.c, r.range(-0.2, 0.1)); g.fillRect(x + 1, y + 1, 14, 6); } },
      shingle(g, S, r, o) { g.fillStyle = shade(o.c, -0.3); g.fillRect(0, 0, S, S);
        for (let y = 0, row = 0; y < S; y += 8, row++) for (let x = (row % 2) * -4; x < S; x += 8) { g.fillStyle = shade(o.c, r.range(-0.15, 0.1)); g.fillRect(x, y, 7, 7); g.fillStyle = shade(o.c, -0.35); g.fillRect(x, y + 6, 7, 1); } },
      asphalt(g, S, r, o) { g.fillStyle = hex(o.c || 0x45464d); g.fillRect(0, 0, S, S); noise(g, S, r, o.c || 0x45464d, 0.6);
        for (let i = 0; i < 3; i++) { g.strokeStyle = shade(o.c || 0x45464d, -0.35); g.beginPath(); let x = r() * S, y = r() * S; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += r.range(-9, 9); y += r.range(-9, 9); g.lineTo(x, y); } g.stroke(); } },
      concrete(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.5);
        for (let i = 0; i < 4; i++) { g.globalAlpha = 0.12; g.fillStyle = shade(o.c, -0.4); g.beginPath(); g.arc(r() * S, r() * S, r.range(4, 14), 0, TAU); g.fill(); g.globalAlpha = 1; }
        if (o.seams) { g.fillStyle = shade(o.c, -0.3); g.fillRect(0, 0, S, 1); g.fillRect(0, 0, 1, S); } },
      stucco(g, S, r, o) { PAINT.concrete(g, S, r, o); g.globalAlpha = 0.16;
        for (let i = 0; i < 9; i++) { g.fillStyle = shade(o.c, -0.5); g.fillRect(Math.floor(r() * S), Math.floor(r() * S * 0.4), 1 + Math.floor(r() * 2), Math.floor(r.range(10, 40))); } g.globalAlpha = 1; },
      grass(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S);
        for (let i = 0; i < S * 5; i++) { g.fillStyle = shade(o.c, r.range(-0.3, 0.2)); g.fillRect(Math.floor(r() * S), Math.floor(r() * S), 1, 2 + Math.floor(r() * 2)); } },
      sand(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.9); },
      check(g, S, r, o) { const n = o.n || 2, s = S / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = hex((x + y) % 2 ? o.a : o.b); g.fillRect(x * s, y * s, s, s); } noise(g, S, r, o.a, 0.04); },
      tile(g, S, r, o) { const n = o.n || 4, s = S / n; g.fillStyle = hex(o.g || 0x8a8a8a); g.fillRect(0, 0, S, S);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = o.alt && (x + y) % 2 ? o.alt : o.c; g.fillStyle = shade(c, r.range(-0.05, 0.05)); g.fillRect(x * s + 1, y * s + 1, s - 1, s - 1); } },
      carpet(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.8);
        g.fillStyle = hex(o.p || shade(o.c, 0.25)); for (let y = 4; y < S; y += 16) for (let x = 4 + (y % 32 ? 8 : 0); x < S; x += 16) { g.fillRect(x, y, 3, 3); g.fillRect(x + 1, y - 1, 1, 5); g.fillRect(x - 1, y + 1, 5, 1); } },
      wallpaper(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.1);
        const p = typeof o.p === 'number' ? hex(o.p) : o.p || shade(o.c, -0.2); g.fillStyle = p; g.strokeStyle = p;
        if (o.motif === 'stripes') for (let x = 0; x < S; x += 16) g.fillRect(x, 0, 5, S);
        else if (o.motif === 'stars') for (let i = 0; i < 9; i++) { const x = (i % 3) * S / 3 + S / 6 + ((i / 3 | 0) % 2) * 8, y = (i / 3 | 0) * S / 3 + S / 6; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? 2 : 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
        else if (o.motif === 'diamonds') for (let y = 0; y < S; y += 16) for (let x = 0; x < S; x += 16) { g.beginPath(); g.moveTo(x + 8, y + 2); g.lineTo(x + 14, y + 8); g.lineTo(x + 8, y + 14); g.lineTo(x + 2, y + 8); g.closePath(); g.stroke(); }
        else for (let i = 0; i < 6; i++) { const x = r() * S, y = r() * S; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 3, y + Math.sin(k * 1.26) * 3, 2, 0, TAU); g.fill(); } } },
      wood(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S);
        for (let x = 0; x < S; x += 2) { g.fillStyle = shade(o.c, Math.sin(x * 0.4 + r() * 2) * 0.12 - 0.05); g.fillRect(x, 0, 1, S); }
        if (o.planks) for (let x = 0; x < S; x += S / 4) { g.fillStyle = shade(o.c, -0.4); g.fillRect(x, 0, 1, S); g.fillRect(x, (x * 7) % S, S / 4, 1); } },
      plaster(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.15, 2); },
      metal(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); for (let y = 0; y < S; y++) { g.fillStyle = shade(o.c, r.range(-0.1, 0.1)); g.fillRect(0, y, S, 1); }
        if (o.rivets) { g.fillStyle = shade(o.c, -0.4); for (let y = 4; y < S; y += 16) { g.fillRect(3, y, 2, 2); g.fillRect(S - 5, y, 2, 2); } } },
      window(g, S, r, o) { const fr = hex(o.frame || 0xf2efe6); g.fillStyle = fr; g.fillRect(0, 0, S, S);
        const gc = o.lit ? (o.glass || 0xffd27a) : (o.glass || 0x2a3348);
        const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, shade(gc, o.lit ? 0.25 : 0.2)); gr.addColorStop(1, shade(gc, o.lit ? -0.1 : -0.3));
        g.fillStyle = gr; g.fillRect(5, 5, S - 10, S - 10);
        if (o.curtain) { g.fillStyle = hex(o.curtain); g.fillRect(5, 5, S * 0.22, S - 10); g.fillRect(S - 5 - S * 0.22, 5, S * 0.22, S - 10); }
        if (o.figure) { g.fillStyle = 'rgba(20,15,25,.85)'; g.beginPath(); g.arc(S * 0.55, S * 0.42, S * 0.07, 0, TAU); g.fill(); g.fillRect(S * 0.47, S * 0.5, S * 0.16, S * 0.45); }
        g.fillStyle = fr; g.fillRect(S / 2 - 2, 0, 4, S); g.fillRect(0, S / 2 - 2, S, 4);
        if (!o.lit) { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(8, S - 12); g.lineTo(S / 2 - 6, 8); g.lineTo(S / 2 - 2, 8); g.lineTo(12, S - 12); g.fill(); } },
      door(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, 0.1);
        g.strokeStyle = shade(o.c, -0.3); g.lineWidth = 2; g.strokeRect(S * 0.18, S * 0.08, S * 0.64, S * 0.36); g.strokeRect(S * 0.18, S * 0.52, S * 0.64, S * 0.4);
        if (o.glass) { g.fillStyle = hex(o.glass); g.fillRect(S * 0.24, S * 0.12, S * 0.52, S * 0.28); }
        g.fillStyle = hex(o.knob || 0xd8c070); g.beginPath(); g.arc(S * 0.78, S * 0.5, S * 0.045, 0, TAU); g.fill(); },
      leaves(g, S, r, o) { g.fillStyle = shade(o.c, -0.25); g.fillRect(0, 0, S, S);
        for (let i = 0; i < 70; i++) { g.fillStyle = shade(o.c, r.range(-0.25, 0.25)); g.beginPath(); g.arc(r() * S, r() * S, r.range(2, 6), 0, TAU); g.fill(); } },
      bark(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); for (let x = 0; x < S; x += 3) { g.fillStyle = shade(o.c, r.range(-0.3, 0.1)); g.fillRect(x, 0, 2, S); } },
      water(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S);
        for (let i = 0; i < 40; i++) { g.fillStyle = shade(o.c, r.range(0.05, 0.35)); g.fillRect(Math.floor(r() * S), Math.floor(r() * S), Math.floor(r.range(3, 10)), 1); } },
      stripes(g, S, r, o) { const n = o.n || 4; for (let i = 0; i < n; i++) { g.fillStyle = hex(i % 2 ? o.a : o.b); if (o.v) g.fillRect(i * S / n, 0, S / n, S); else g.fillRect(0, i * S / n, S, S / n); } },
      noise(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); noise(g, S, r, o.c, o.k || 0.5); },
      tatami(g, S, r, o) { g.fillStyle = hex(o.c || 0xb9b07a); g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 2) { g.fillStyle = shade(o.c || 0xb9b07a, r.range(-0.12, 0.08)); g.fillRect(0, y, S, 1); }
        g.fillStyle = '#2e3a2a'; g.fillRect(0, 0, S, 4); g.fillRect(0, S - 4, S, 4); },
      fabric(g, S, r, o) { g.fillStyle = hex(o.c); g.fillRect(0, 0, S, S); g.globalAlpha = 0.35; g.fillStyle = hex(o.p || 0xffffff);
        for (let x = 0; x < S; x += 16) g.fillRect(x, 0, 4, S); for (let y = 0; y < S; y += 16) g.fillRect(0, y, S, 4); g.globalAlpha = 1; },
      blob(g, S, r, o) { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, o.inner || 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); },
      glowdot(g, S, r, o) { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, hex(o.c)); gr.addColorStop(0.35, hex(o.c) + '88'); gr.addColorStop(1, hex(o.c) + '00'); g.fillStyle = gr; g.fillRect(0, 0, S, S); },
      cloud(g, S, r, o) { g.clearRect(0, 0, S, S); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(255,255,255,' + r.range(0.15, 0.4) + ')'; g.beginPath(); g.ellipse(S * r.range(0.2, 0.8), S * r.range(0.4, 0.65), S * r.range(0.08, 0.2), S * r.range(0.05, 0.12), 0, 0, TAU); g.fill(); } },
      tree(g, S, r, o) {   // a painted tree on a transparent card (distant trees, palms)
        g.clearRect(0, 0, S, S); g.fillStyle = hex(o.trunk || 0x4a3626); g.fillRect(S * 0.46, S * 0.5, S * 0.08, S * 0.5);
        for (let i = 0; i < 26; i++) { g.fillStyle = shade(o.c, r.range(-0.3, 0.2)); g.beginPath(); g.arc(S * (0.5 + r.range(-0.3, 0.3)), S * (0.35 + r.range(-0.25, 0.2)), S * r.range(0.07, 0.15), 0, TAU); g.fill(); } },
      palm(g, S, r, o) { g.clearRect(0, 0, S, S); g.strokeStyle = hex(o.trunk || 0x8a6a48); g.lineWidth = S * 0.05; g.beginPath(); g.moveTo(S * 0.5, S); g.quadraticCurveTo(S * 0.42, S * 0.6, S * 0.52, S * 0.25); g.stroke();
        g.strokeStyle = hex(o.c); g.lineWidth = S * 0.04; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45; g.beginPath(); g.moveTo(S * 0.52, S * 0.25); g.quadraticCurveTo(S * 0.52 + Math.cos(a) * S * 0.25, S * 0.12 + Math.sin(a) * S * 0.1, S * 0.52 + Math.cos(a) * S * 0.42, S * 0.3 + Math.abs(Math.cos(a)) * S * 0.18); g.stroke(); } },
      static(g, S, r, o) { for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) { const v = Math.floor(r() * 255); g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(x, y, 2, 2); } }
    };
    function canvasTex(S, draw, o) {
      const c = document.createElement('canvas'); c.width = c.height = S;
      const g = c.getContext('2d');
      draw(g, S);
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.magFilter = T.NearestFilter; t.minFilter = o && o.smooth ? T.LinearMipmapLinearFilter : T.NearestMipmapNearestFilter;
      t.colorSpace = T.SRGBColorSpace;
      t.userData.canvas = c; t.userData.tile = (o && o.tile) || 2;
      return t;
    }
    // tex('siding', { c: 0xa8d0c0 }, { size: 64, tile: 2 }) -> a cached texture; tile = metres per repeat.
    function tex(kind, o, opts) {
      o = o || {}; opts = opts || {};
      const key = kind + JSON.stringify(o) + (opts.size || 64);
      if (TEX.has(key)) return TEX.get(key);
      const r = rngOf('tex', key);
      const t = canvasTex(opts.size || 64, (g, S) => PAINT[kind](g, S, r, o), opts);
      t.userData.tile = opts.tile || { brick: 2, siding: 2, shingle: 2, check: 2, tile: 2, carpet: 2, grass: 4, sand: 4, asphalt: 4, concrete: 3, stucco: 3 }[kind] || 2;
      if (['tree', 'palm', 'cloud', 'blob', 'glowdot'].includes(kind)) { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; }
      TEX.set(key, t);
      return t;
    }
    // A sign, a poster or a label: text painted on a card.
    function textTex(text, o) {
      o = o || {};
      const key = 'text|' + text + JSON.stringify(o);
      if (TEX.has(key)) return TEX.get(key);
      const W = o.w || 256, H = o.h || 64;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.fillStyle = o.bg === undefined ? '#1a1a2a' : typeof o.bg === 'number' ? hex(o.bg) : o.bg; g.fillRect(0, 0, W, H);
      if (o.border) { g.strokeStyle = typeof o.border === 'number' ? hex(o.border) : o.border; g.lineWidth = Math.max(2, H * 0.06); g.strokeRect(g.lineWidth, g.lineWidth, W - g.lineWidth * 2, H - g.lineWidth * 2); }
      const lines = String(text).split('\n');
      const size = o.size || Math.floor(H / (lines.length + 0.6));
      g.font = (o.weight || 'bold') + ' ' + size + 'px ' + (o.font || '"Trebuchet MS", "Arial Rounded MT Bold", sans-serif');
      g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((ln, i) => {
        const y = H / 2 + (i - (lines.length - 1) / 2) * size * 1.05;
        if (o.glow) { g.shadowColor = typeof o.fg === 'number' ? hex(o.fg) : (o.fg || '#fff'); g.shadowBlur = size * 0.35; }
        g.fillStyle = typeof o.fg === 'number' ? hex(o.fg) : (o.fg || '#f4efe4');
        g.fillText(ln, W / 2, y, W * 0.92);
      });
      const t = new T.CanvasTexture(c);
      t.magFilter = T.NearestFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace;
      TEX.set(key, t);
      return t;
    }
    // A texture whose canvas is redrawn as it plays (TV static, a channel showing another place).
    function liveTex(S, drawFrame, fps) {
      const t = canvasTex(S, () => {}, { smooth: false });
      t.minFilter = T.NearestFilter; t.generateMipmaps = false;
      const g = t.userData.canvas.getContext('2d'); let acc = 0;
      t.userData.tick = (dt) => { acc += dt; if (acc < 1 / (fps || 12)) return; acc = 0; drawFrame(g, S); t.needsUpdate = true; };
      drawFrame(g, S); t.needsUpdate = true;
      LIVE.add(t);
      return t;
    }
    const LIVE = new Set();
    const staticFrame = (g, S) => { const im = g.createImageData(S, S); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = v * 0.9; im.data[i + 1] = v; im.data[i + 2] = v * 1.05; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); };

    // ---- the sky dome
    const skyU = {
      top: { value: new T.Color(0x2b2050) }, mid: { value: new T.Color(0xe7859a) }, bot: { value: new T.Color(0xf6b57c) },
      ground: { value: new T.Color(0x3a2b3a) }, sunDir: { value: new T.Vector3(0.2, 0.08, -1).normalize() }, sunCol: { value: new T.Color(0xffd9a0) },
      sunSize: { value: 0.06 }, sunKind: { value: 0 }, stars: { value: 0 }, clouds: { value: 0.4 }, cloudCol: { value: new T.Color(0xffc0b0) },
      pattern: { value: 0 }, patA: { value: new T.Color(0xffffff) }, patB: { value: new T.Color(0x000000) }, horizon: { value: 0.5 },
      time: U.dsTime, hue: U.dsHue, sat: U.dsSat, tint: U.dsTint, eyeLook: { value: new T.Vector3(0, 0, 1) }, bright: U.dsBright
    };
    const skyMat = new T.ShaderMaterial({
      uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vDir; void main() { vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
      fragmentShader: `uniform vec3 top, mid, bot, ground, sunDir, sunCol, cloudCol, patA, patB, eyeLook; uniform float sunSize, sunKind, stars, clouds, pattern, horizon, time, hue, sat, bright; uniform vec4 tint;
        varying vec3 vDir;
        float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
        const float BY[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
        void main() {
          vec3 d = normalize(vDir); float y = d.y;
          vec3 c = y > 0.0 ? mix(mid, top, pow(clamp(y / max(horizon, 0.05), 0.0, 1.0), 0.8)) : mix(mid, ground, clamp(-y * 4.0, 0.0, 1.0));
          c = mix(c, bot, exp(-abs(y) * 14.0) * 0.85);
          float az = atan(d.x, d.z);
          if (pattern > 0.5 && pattern < 1.5) { float s = step(0.5, fract(y * 9.0 + time * 0.02)); c = mix(c, mix(patA, patB, s), 0.55 * smoothstep(0.02, 0.2, y)); }
          if (pattern > 1.5 && pattern < 2.5) { float s = step(0.5, fract(az * 6.0 / 6.2832 * 4.0)) == step(0.5, fract(y * 6.0)) ? 1.0 : 0.0; c = mix(c, mix(patA, patB, s), 0.45 * smoothstep(0.0, 0.3, y)); }
          if (pattern > 2.5) { float s = step(0.5, fract(az * 3.0 / 3.1416 + log(max(1.0 - y, 0.01)) * 3.0 - time * 0.05)); c = mix(c, mix(patA, patB, s), 0.5 * smoothstep(0.05, 0.4, y)); }
          if (clouds > 0.0 && y > -0.02) {
            vec2 cp = vec2(az * 3.0 + time * 0.004, y * 14.0);
            float n = vnoise(cp * vec2(2.0, 1.0)) * 0.6 + vnoise(cp * vec2(5.0, 2.0)) * 0.4;
            float band = smoothstep(0.55 - clouds * 0.25, 0.85, n) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.3, 0.7, y));
            c = mix(c, cloudCol, band * 0.85);
          }
          if (stars > 0.0 && y > 0.0) { vec2 sp = floor(vec2(az * 140.0, y * 140.0)); float s = step(0.996, h21(sp)) * stars * smoothstep(0.0, 0.25, y); c += vec3(s) * (0.6 + 0.4 * sin(time * 3.0 + h21(sp + 3.0) * 30.0)); }
          float sd = dot(d, normalize(sunDir));
          if (sunKind < 2.5) {
            float disc = smoothstep(1.0 - sunSize * 0.03, 1.0 - sunSize * 0.024, sd);
            c += sunCol * pow(max(sd, 0.0), 24.0) * 0.45;
            if (sunKind < 0.5) c = mix(c, sunCol, disc);
            if (sunKind > 0.5 && sunKind < 1.5) {   // an eye: white, an iris that follows eyeLook
              vec3 e1 = normalize(cross(normalize(sunDir), vec3(0, 1, 0))), e2 = cross(e1, normalize(sunDir));
              vec2 q = vec2(dot(d, e1), dot(d, e2)) / (sunSize * 0.34);
              float lid = step(length(q * vec2(0.7, 1.6)), 1.0) * step(0.0, sd);
              vec2 look = vec2(dot(eyeLook, e1), dot(eyeLook, e2)) * 0.45;
              float iris = step(length(q - look), 0.48), pupil = step(length(q - look), 0.2);
              c = mix(c, vec3(0.95, 0.93, 0.88), lid); c = mix(c, sunCol * 0.7, lid * iris); c = mix(c, vec3(0.05), lid * pupil);
            }
            if (sunKind > 1.5) { float ring = smoothstep(0.02, 0.0, abs(acos(clamp(sd, -1.0, 1.0)) - sunSize * 0.35)); c = mix(c, sunCol, ring); }
          }
          float Y = dot(c, vec3(0.299, 0.587, 0.114)), I = dot(c, vec3(0.596, -0.274, -0.322)), Q = dot(c, vec3(0.211, -0.523, 0.312));
          float hh = atan(Q, I + 1e-6) + hue, ch = sqrt(I * I + Q * Q) * sat; I = ch * cos(hh); Q = ch * sin(hh);
          c = vec3(Y + 0.956 * I + 0.621 * Q, Y - 0.272 * I - 0.647 * Q, Y - 1.106 * I + 1.703 * Q);
          c = mix(c, tint.rgb * Y * 1.25, tint.a) * bright;
          int bi = int(mod(gl_FragCoord.y, 4.0)) * 4 + int(mod(gl_FragCoord.x, 4.0));
          c = floor(clamp(c, 0.0, 1.0) * 31.0 + BY[bi] / 16.0) / 31.0;
          gl_FragColor = vec4(c, 1.0);
        }`
    });
    const skyMesh = new T.Mesh(new T.SphereGeometry(380, 32, 16), skyMat);
    skyMesh.renderOrder = -10; skyMesh.frustumCulled = false; skyMesh.userData.noBatch = true;
    scene.add(skyMesh);

    const toCol = (c) => c instanceof T.Color ? c : new T.Color(c);
    // setSky({ top, mid, bot, ground, sun: [azimuthDeg, elevationDeg], sunCol, sunSize, sunKind, stars, clouds, cloudCol, pattern, patA, patB, horizon, fog: [color, near, far], hemi: [sky, ground, k], light: [color, k] })
    function setSky(s) {
      for (const k of ['top', 'mid', 'bot', 'ground', 'sunCol', 'cloudCol', 'patA', 'patB']) if (s[k] !== undefined) skyU[k].value.copy(toCol(s[k]));
      for (const k of ['sunSize', 'stars', 'clouds', 'pattern', 'horizon']) if (s[k] !== undefined) skyU[k].value = s[k];
      if (s.sunKind !== undefined) skyU.sunKind.value = { disc: 0, eye: 1, ring: 2, none: 3 }[s.sunKind] !== undefined ? { disc: 0, eye: 1, ring: 2, none: 3 }[s.sunKind] : s.sunKind;
      if (s.sun) {
        const az = s.sun[0] * Math.PI / 180, el = s.sun[1] * Math.PI / 180;
        skyU.sunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
        R.sun.position.copy(skyU.sunDir.value).multiplyScalar(50); R.sun.target.position.set(0, 0, 0);
      }
      if (s.fog) { R.sky.fog.color.copy(toCol(s.fog[0])); R.sky.fog.near = s.fog[1]; R.sky.fog.far = s.fog[2]; R.sky.air.copy(toCol(s.fog[0])); }
      if (s.hemi) { R.hemi.color.copy(toCol(s.hemi[0])); R.hemi.groundColor.copy(toCol(s.hemi[1])); R.hemi.intensity = s.hemi[2]; }
      if (s.light) { R.sun.color.copy(toCol(s.light[0])); R.sun.intensity = s.light[1]; }
    }
    // The engine's camera phase moves the sun toward what it follows; the dream's sun keeps its own direction.
    const sunFix = () => { R.sun.position.copy(camera.position).addScaledVector(skyU.sunDir.value, 50); R.sun.target.position.copy(camera.position); };

    // ---- per-frame: uniforms ease toward their targets; the sky follows the camera
    gb.phase('camera', (dt, t) => {
      U.dsTime.value = t;
      U.dsHue.value = damp(U.dsHue.value, LOOK.hueTarget, 0.8, dt);
      U.dsSat.value = damp(U.dsSat.value, LOOK.satTarget, 0.8, dt);
      U.dsWarp.value = damp(U.dsWarp.value, LOOK.warpTarget, 0.6, dt);
      U.dsTint.value.w = damp(U.dsTint.value.w, LOOK.ageTarget, 0.8, dt);
      U.dsBright.value = damp(U.dsBright.value, LOOK.brightTarget, 1.5, dt);
      for (const tx of LIVE) tx.userData.tick(dt);
    });
    gb.render.beforeDraw(() => { skyMesh.position.copy(camera.position); sunFix(); });

    return { U, LOOK, applyRes, mat, tex, textTex, liveTex, staticFrame, canvasTex, PAINT, hex, shade, setSky, skyU, skyMesh, patch,
      dropLive: (t) => LIVE.delete(t),
      // Set at once (no easing): used when a new place appears behind a transition.
      snapGrade: () => { U.dsHue.value = LOOK.hueTarget; U.dsSat.value = LOOK.satTarget; U.dsWarp.value = LOOK.warpTarget; U.dsTint.value.w = LOOK.ageTarget; U.dsBright.value = LOOK.brightTarget; } };
  });

  /* ================================================================ BUILD
     The world builder every place is written with. A place's build(w, m) only uses this API, so the same place can
     be built full size with colliders, or as a miniature inside another place (w.mini: no colliders, no beings).

       w.box(x, y, z, w, h, d, mat, o)       a textured block; x, z = centre, y = underside. o: { solid, dyn, ry, uv, surface }
       w.prism, w.cyl, w.cone, w.blob, w.plane, w.floor, w.wall(ax, az, bx, bz, y, h, t, mat, holes), w.stairs, w.sign, w.card
       w.mat(kind, paint, o)  w.col(color, o)   materials from painted textures or flat colour
       w.touch(target, spec)  something to touch, look at or walk into: { verb, motifs, bump, gaze, use(hit) }
       w.zone(area, enter, leave)  w.each((dt, t) => ...)  w.anchor(name, x, y, z, yaw, tags)  w.light(...)
     Static pieces are merged into one mesh per material when the place is finished (few draw calls on a phone).
     Colliders are the engine's level solids (gb.level.box / ramp) with their grey meshes hidden. */
  DS.module('build', (ds) => {
    const L = gb.level, scene = gb.render.scene;
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V1 = new T.Vector3(), SC = new T.Vector3(1, 1, 1);
    let LIGHTS = 0;
    // The engine's grey floor and room walls stay as colliders but are never drawn: every place paints its own ground.
    for (const m of L.levelMeshes) m.visible = false;
    gb.on('floor', (m) => { m.visible = false; });

    function scaleBoxUV(geo, w, h, d, tile, mode) {
      if (mode === 'stretch') return geo;
      const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
      return geo;
    }

    function makeWorld(opts) {
      opts = opts || {};
      const root = new T.Group();
      root.name = 'dream:' + (opts.name || 'place');
      if (opts.position) root.position.copy(opts.position);
      if (opts.scale) root.scale.setScalar(opts.scale);
      (opts.parent || scene).add(root);
      const STATIC = new Map();   // material -> [{ geo, matrix }]
      const w = {
        root, mini: !!opts.mini, collide: opts.collide !== false && !opts.mini, rng: opts.rng || rngOf('world'), m: opts.m || {},
        pieces: [], touches: [], zones: [], updaters: [], anchors: {}, anchorList: [], lights: [], dyns: [], nav: [], data: {}, disposed: false,
        look: ds.look
      };
      // ---- materials
      w.mat = (kind, paint, o) => ds.look.mat(ds.look.tex(kind, paint, o && o.texOpts), o && o.color, Object.assign({}, o || {}, { texOpts: undefined, color: undefined }));
      w.col = (color, o) => ds.look.mat(null, color, o);
      w.glow = (color) => ds.look.mat(null, color, { glow: true });

      // ---- adding geometry
      function put(geo, mat, x, y, z, o) {
        o = o || {};
        E.set(o.rx || 0, o.ry || 0, o.rz || 0);
        Q.setFromEuler(E);
        if (o.dyn || w.mini && o.keep) {
          const mesh = new T.Mesh(geo, mat);
          mesh.position.set(x, y, z); mesh.quaternion.copy(Q);
          if (o.scale) mesh.scale.copy(o.scale);
          mesh.userData.noBatch = true; mesh.userData.dynamic = true;
          (o.parent || root).add(mesh);
          if (!o.parent) w.dyns.push(mesh);
          return mesh;
        }
        M4.compose(V1.set(x, y, z), Q, o.scale || SC);
        const list = STATIC.get(mat) || [];
        list.push({ geo, matrix: M4.clone() });
        STATIC.set(mat, list);
        return null;
      }
      function solidBox(x, y, z, sx, sy, sz, o) {
        if (!w.collide || o.solid === false) return null;
        const p = L.box(x, y, z, sx, sy, sz);
        p.mesh.visible = false; p.mesh.userData.dsCollider = true; p.mesh.userData.noBatch = true;
        p.solid.edge = !o.climb;
        if (o.surface) p.solid.surface = o.surface;
        w.pieces.push(p);
        return p;
      }
      w.collider = (x, y, z, sx, sy, sz, o) => solidBox(x, y, z, sx, sy, sz, o || {});
      w.box = (x, y, z, sx, sy, sz, mat, o) => {
        o = o || {};
        const geo = scaleBoxUV(new T.BoxGeometry(sx, sy, sz), sx, sy, sz, (mat && mat.userData.tile) || 2, o.uv);
        const mesh = put(geo, mat, x, y + sy / 2, z, o);
        if (o.ry && Math.abs(Math.sin(o.ry * 2)) > 0.01) {   // a turned block collides as its bounding box
          const c = Math.abs(Math.cos(o.ry)), s = Math.abs(Math.sin(o.ry));
          solidBox(x, y, z, sx * c + sz * s, sy, sx * s + sz * c, o);
        } else if (o.ry && Math.abs(Math.sin(o.ry)) > 0.7) solidBox(x, y, z, sz, sy, sx, o);
        else solidBox(x, y, z, sx, sy, sz, o);
        return mesh;
      };
      // A gable roof: a prism along x or z, from y up to y + h.
      w.prism = (x, y, z, sx, h, sz, mat, o) => {
        o = o || {};
        const along = o.axis || 'x', hw = (along === 'x' ? sz : sx) / 2, len = (along === 'x' ? sx : sz) / 2, tile = (mat && mat.userData.tile) || 2;
        const P = [], UV = [];
        const slope = Math.hypot(hw, h);
        const tri = (a, b, c, ua, ub, uc) => { P.push(...a, ...b, ...c); UV.push(...ua, ...ub, ...uc); };
        const pt = (u, v, l) => along === 'x' ? [l, v, u] : [u, v, l];
        // two slopes
        tri(pt(-hw, 0, -len), pt(0, h, -len), pt(0, h, len), [0, 0], [0, slope / tile], [len * 2 / tile, slope / tile]);
        tri(pt(-hw, 0, -len), pt(0, h, len), pt(-hw, 0, len), [0, 0], [len * 2 / tile, slope / tile], [len * 2 / tile, 0]);
        tri(pt(hw, 0, len), pt(0, h, len), pt(0, h, -len), [0, 0], [0, slope / tile], [len * 2 / tile, slope / tile]);
        tri(pt(hw, 0, len), pt(0, h, -len), pt(hw, 0, -len), [0, 0], [len * 2 / tile, slope / tile], [len * 2 / tile, 0]);
        // gable ends
        const em = o.endMat ? 1 : 0;
        const ends = [];
        ends.push([pt(-hw, 0, len), pt(0, h, len), pt(hw, 0, len)], [pt(hw, 0, -len), pt(0, h, -len), pt(-hw, 0, -len)]);
        const g2 = [], u2 = [];
        for (const e of ends) { for (const v of e) g2.push(...v); u2.push(0, 0, hw / tile, h / tile, hw * 2 / tile, 0); }
        let fix = (arr, uvs) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.computeVertexNormals(); return g; };
        // the winding of the slopes depends on the axis; make both sides face out
        const gs = fix(P, UV), ge = fix(g2, u2);
        orientOut(gs); orientOut(ge);
        put(gs, mat, x, y, z, o);
        put(ge, em ? o.endMat : mat, x, y, z, o);
      };
      // Flip triangles whose normal points toward the centre line (so any prism faces outward).
      function orientOut(g) {
        const p = g.attributes.position, uv = g.attributes.uv;
        const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), m = new T.Vector3();
        for (let i = 0; i < p.count; i += 3) {
          a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
          n.subVectors(b, a).cross(V1.subVectors(c, a));
          m.addVectors(a, b).add(c).divideScalar(3); m.y -= 0.0001 + Math.max(a.y, b.y, c.y) * 0.5;
          if (n.dot(m) < 0) {
            const t = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)];
            p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, t[0], t[1], t[2]);
            const tu = [uv.getX(i + 1), uv.getY(i + 1)]; uv.setXY(i + 1, uv.getX(i + 2), uv.getY(i + 2)); uv.setXY(i + 2, tu[0], tu[1]);
          }
        }
        g.computeVertexNormals();
      }
      w.cyl = (x, y, z, r, h, mat, o) => {
        o = o || {};
        const geo = new T.CylinderGeometry(o.rTop === undefined ? r : o.rTop, r, h, o.seg || 8, 1, !!o.open);
        const tile = (mat && mat.userData.tile) || 2, uv = geo.attributes.uv;
        if (!o.stretch) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * TAU * r / tile, uv.getY(i) * h / tile);
        const mesh = put(geo, mat, x, y + h / 2, z, o);
        if (o.solid) solidBox(x, y, z, r * 1.6, h, r * 1.6, o);
        return mesh;
      };
      w.cone = (x, y, z, r, h, mat, o) => w.cyl(x, y, z, r, h, mat, Object.assign({ rTop: 0 }, o || {}));
      // A faceted blob (tree crowns, rocks, clouds): an icosahedron stretched by sx, sy, sz.
      w.blob = (x, y, z, r, mat, o) => {
        o = o || {};
        let geo = new T.IcosahedronGeometry(r, o.detail || 0);
        if (o.jitter) { const p = geo.attributes.position, jr = rngOf('blob', x, y, z); for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + jr.range(-o.jitter, o.jitter)), p.getY(i) * (1 + jr.range(-o.jitter, o.jitter)), p.getZ(i) * (1 + jr.range(-o.jitter, o.jitter))); }
        geo = geo.index ? geo.toNonIndexed() : geo; geo.computeVertexNormals();
        return put(geo, mat, x, y, z, Object.assign({ scale: new T.Vector3(o.sx || 1, o.sy || 1, o.sz || 1) }, o));
      };
      // A vertical card (y = bottom edge) or, with flat: true, a horizontal one at height y.
      w.plane = (x, y, z, sx, sy, mat, o) => {
        o = o || {};
        const geo = new T.PlaneGeometry(sx, sy);
        if (o.tileUV) { const tile = (mat && mat.userData.tile) || 2, uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx / tile, uv.getY(i) * sy / tile); }
        if (o.flat) return put(geo, mat, x, y, z, Object.assign({ rx: -Math.PI / 2 }, o));
        return put(geo, mat, x, y + sy / 2, z, o);
      };
      // Ground or a ceiling between x0..x1, z0..z1 at height y, textured in world metres. solid adds a slab under it.
      w.floor = (x0, z0, x1, z1, y, mat, o) => {
        o = o || {};
        const sx = x1 - x0, sz = z1 - z0, geo = new T.PlaneGeometry(sx, sz), tile = (mat && mat.userData.tile) || 2, uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * sx + x0) / tile, (uv.getY(i) * sz - z1) / tile);
        const mesh = put(geo, mat, (x0 + x1) / 2, y, (z0 + z1) / 2, Object.assign({ rx: o.ceiling ? Math.PI / 2 : -Math.PI / 2 }, o));
        if (o.solid && y > 0.02) solidBox((x0 + x1) / 2, y - (o.thick || Math.min(y, 0.3)), (z0 + z1) / 2, sx, o.thick || Math.min(y, 0.3), sz, o);
        return mesh;
      };
      // An axis-aligned wall from (ax, az) to (bx, bz), with holes: [{ at, w, y0, y1 }] along it (doorways, windows).
      w.wall = (ax, az, bx, bz, y, h, t, mat, holes, o) => {
        o = o || {};
        const alongX = Math.abs(bx - ax) >= Math.abs(bz - az);
        const len = alongX ? Math.abs(bx - ax) : Math.abs(bz - az);
        const s0 = alongX ? Math.min(ax, bx) : Math.min(az, bz), c = alongX ? az : ax;
        const seg = (u0, u1, y0, y1) => {
          if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return;
          const mid = s0 + (u0 + u1) / 2;
          if (alongX) w.box(mid, y + y0, c, u1 - u0, y1 - y0, t, mat, o); else w.box(c, y + y0, mid, t, y1 - y0, u1 - u0, mat, o);
        };
        const hs = (holes || []).slice().sort((p, q) => p.at - q.at);
        let u = 0;
        for (const H of hs) {
          const a = clamp(H.at - H.w / 2, 0, len), b = clamp(H.at + H.w / 2, 0, len);
          seg(u, a, 0, h);
          seg(a, b, 0, H.y0 || 0);
          seg(a, b, H.y1 === undefined ? 2.1 : H.y1, h);
          u = b;
        }
        seg(u, len, 0, h);
      };
      // Steps rising toward dir ('+x', '-x', '+z', '-z'); the collider is a smooth ramp.
      w.stairs = (x, y, z, sw, h, run, dir, mat, o) => {
        o = o || {};
        const n = Math.max(2, Math.round(h / 0.2)), sh = h / n, sr = run / n;
        const ax = dir[1] === 'x', sg = dir[0] === '+' ? 1 : -1;
        for (let i = 0; i < n; i++) {
          const off = -run / 2 + sr * (i + 0.5);
          const px = ax ? x + off * sg : x, pz = ax ? z : z + off * sg;
          w.box(px, y, pz, ax ? sr : sw, sh * (i + 1), ax ? sw : sr, mat, Object.assign({}, o, { solid: false }));
        }
        if (w.collide && o.solid !== false) {
          const p = L.ramp(x, y, z, sw, h, run, dir);
          p.mesh.visible = false; p.mesh.userData.noBatch = true; w.pieces.push(p);
        }
      };
      // A sign: text on a card, glowing if asked. Returns the mesh when dyn.
      w.sign = (x, y, z, sx, sy, text, o) => {
        o = o || {};
        const t = ds.look.textTex(text, Object.assign({ w: Math.round(64 * sx / sy) * 4 > 512 ? 512 : Math.round(64 * sx / sy) * 4, h: 64 }, o));
        const m = ds.look.mat(t, 0xffffff, { glow: o.glow !== false, double: !!o.double });
        return w.plane(x, y, z, sx, sy, m, o);
      };
      // A card that turns to face the camera about y (distant trees, figures far away). Always its own mesh.
      w.card = (x, y, z, sx, sy, mat, o) => {
        const mesh = w.plane(x, y, z, sx, sy, mat, Object.assign({}, o || {}, { dyn: true }));
        if (w.mini) { mesh.rotation.y = 0; return mesh; }
        w.each(() => { const c = gb.render.camera.position; mesh.rotation.y = Math.atan2(c.x - mesh.position.x, c.z - mesh.position.z); });
        return mesh;
      };
      // A blob shadow on the ground under something (PS1 games had no real shadows).
      w.shadow = (x, z, r, y, parent) => {
        const m = ds.look.mat(ds.look.tex('blob', {}, { size: 32 }), 0xffffff, { transparent: true, opacity: 0.85, noWarp: true });
        const mesh = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), m);
        mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, (y || 0) + 0.02, z); mesh.renderOrder = 1;
        (parent || root).add(mesh); if (!parent) w.dyns.push(mesh);
        return mesh;
      };
      w.light = (x, y, z, color, k, dist) => {
        if (w.mini || LIGHTS >= 6) return null;
        const l = new T.PointLight(color, k || 1, dist || 12, 1.6);
        l.position.set(x, y, z); root.add(l); w.lights.push(l); LIGHTS++;
        return l;
      };
      w.add = (obj) => { root.add(obj); w.dyns.push(obj); return obj; };
      // A hole in the engine's floor (beaches, the sea, drops): the ground under it is only what the place builds.
      w.pit = (x0, z0, x1, z1) => { if (!w.collide) return null; const q = L.pit(x0, z0, x1, z1); (w.pits || (w.pits = [])).push(q); return q; };
      // ---- what can be touched
      // target: a mesh (dyn), or { at: [x, y, z], size: [w, h, d] } for an invisible proxy box.
      // spec: { key, verb, motifs, bump (walking into it touches), gaze (seconds of looking), reach (metres), use(hit), once }
      w.touch = (target, spec) => {
        if (w.mini) return null;
        let mesh = target && target.isObject3D ? target : null;
        if (!mesh) {
          const [x, y, z] = target.at, [sx, sy, sz] = target.size || [1, 1, 1];
          mesh = new T.Mesh(new T.BoxGeometry(sx, sy, sz), PROXY);
          mesh.position.set(x, y + sy / 2, z); mesh.visible = false; root.add(mesh);
          mesh.userData.proxy = true;
        }
        const rec = Object.assign({ verb: 'touch', motifs: [], reach: 3.2, bump: false, gaze: 0, used: 0, gazeT: 0, mesh, world: w, live: true }, spec);
        rec.key = rec.key || (rec.motifs[0] || 'thing') + ':' + w.touches.length;
        mesh.userData.touch = rec;
        w.touches.push(rec);
        return rec;
      };
      w.untouch = (rec) => { rec.live = false; const i = w.touches.indexOf(rec); if (i >= 0) w.touches.splice(i, 1); };
      w.zone = (area, enter, leave, o) => { if (w.mini) return null; const z = Object.assign({ in: false, y0: -50, y1: 50 }, area, { enter, leave }, o || {}); w.zones.push(z); return z; };
      w.each = (fn) => { if (!w.mini) w.updaters.push(fn); return fn; };
      w.anchor = (name, x, y, z, yaw, tags) => { const a = { name, x, y, z, yaw: yaw || 0, tags: tags || [] }; w.anchors[name] = a; w.anchorList.push(a); return a; };
      w.walk = (points, tags) => { w.nav.push({ points, tags: tags || [] }); };

      // ---- finishing: merge the static pieces, one mesh per material
      w.finish = () => {
        for (const [mat, list] of STATIC) {
          const merged = mergeList(list, !!mat.vertexColors);
          if (!merged) continue;
          const mesh = new T.Mesh(merged, mat);
          mesh.userData.noBatch = true; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
          root.add(mesh);
          (w.statics || (w.statics = [])).push(mesh);
        }
        STATIC.clear();
        return w;
      };
      w.update = (dt, t) => {
        for (const f of w.updaters.slice()) { try { f(dt, t); } catch (err) { console.error(err); } }
        if (!w.zones.length) return;
        const P = ds.player.pos;
        for (const z of w.zones.slice()) {
          const inside = P.x > z.x0 && P.x < z.x1 && P.z > z.z0 && P.z < z.z1 && P.y >= z.y0 && P.y <= z.y1;
          if (inside && !z.in) { z.in = true; if (z.enter) z.enter(z); } else if (!inside && z.in) { z.in = false; if (z.leave) z.leave(z); }
        }
      };
      w.dispose = () => {
        if (w.disposed) return; w.disposed = true;
        for (const p of w.pieces) L.removePiece(p);
        for (const q of w.pits || []) { const i = L.PITS.indexOf(q); if (i >= 0) L.PITS.splice(i, 1); }
        if (w.pits && w.pits.length) L.rebuildFloor();
        w.pieces.length = 0;
        LIGHTS -= w.lights.length;
        root.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
        root.removeFromParent();
        w.touches.length = 0; w.zones.length = 0; w.updaters.length = 0;
      };
      return w;
    }
    const PROXY = new T.MeshBasicMaterial({ visible: false });

    function mergeList(list, colors) {
      let count = 0;
      const parts = list.map((p) => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; count += g.attributes.position.count; return { g, m: p.matrix, src: p.geo }; });
      if (!count) return null;
      const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = new Float32Array(count * 2), col = colors ? new Float32Array(count * 3) : null;
      let o = 0;
      const v = new T.Vector3(), nm = new T.Matrix3();
      for (const { g, m, src } of parts) {
        if (!g.attributes.normal) g.computeVertexNormals();
        nm.getNormalMatrix(m);
        const P = g.attributes.position, N = g.attributes.normal, UVa = g.attributes.uv, C = g.attributes.color;
        for (let i = 0; i < P.count; i++) {
          v.fromBufferAttribute(P, i).applyMatrix4(m); pos[(o + i) * 3] = v.x; pos[(o + i) * 3 + 1] = v.y; pos[(o + i) * 3 + 2] = v.z;
          v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[(o + i) * 3] = v.x; nor[(o + i) * 3 + 1] = v.y; nor[(o + i) * 3 + 2] = v.z;
          if (UVa) { uv[(o + i) * 2] = UVa.getX(i); uv[(o + i) * 2 + 1] = UVa.getY(i); }
          if (col) { if (C) { col[(o + i) * 3] = C.getX(i); col[(o + i) * 3 + 1] = C.getY(i); col[(o + i) * 3 + 2] = C.getZ(i); } else { col[(o + i) * 3] = col[(o + i) * 3 + 1] = col[(o + i) * 3 + 2] = 1; } }
        }
        o += P.count;
        if (g !== src) g.dispose();
        src.dispose();
      }
      const out = new T.BufferGeometry();
      out.setAttribute('position', new T.BufferAttribute(pos, 3));
      out.setAttribute('normal', new T.BufferAttribute(nor, 3));
      out.setAttribute('uv', new T.BufferAttribute(uv, 2));
      if (col) out.setAttribute('color', new T.BufferAttribute(col, 3));
      out.computeBoundingSphere();
      return out;
    }
    return { makeWorld, mergeList };
  });

  /* ================================================================ AUDIO
     Every sound is made in the browser (Web Audio), like the engine's own sound, so the game ships no audio files.

     - beds: a place's ambience, made of layers (wind, hum, waves, crickets, cicadas, traffic, crowd, drone, choir,
       fountain, gulls, rain, room, static). A new place crossfades its bed in.
     - music: sparse and generative. The dreamer's motif is made from the world seed and follows them through every
       dream; each place plays it on its own instrument, at its own pace. Music slows with instability, changes
       instrument, is cut off, falls silent, or comes out of an object (a radio, a phone, a music box) instead.
     - voices: syllables through vowel formants: distant conversations, muffled talk through walls, announcements.
     - familiar sounds, slightly wrong: a doorbell, a phone, a school chime, a level crossing, an ice-cream van,
       a mall chime, a train horn, a dog.
     Sounds placed in the world are panned and quietened by distance from the camera. */
  DS.module('audio', (ds) => {
    const A = { ctx: null, on: true, volume: 0.8, rate: 1, layers: [], loops: [], timers: [], muffle: 0 };
    let master, comp, lowpass, verb, verbIn, busAmb, busMusic, busFx, noiseBuf, pinkBuf;
    function unlock() {
      if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {}); return true; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { A.ctx = new AC(); } catch (err) { return false; }
      const c = A.ctx;
      master = c.createGain(); master.gain.value = A.volume;
      lowpass = c.createBiquadFilter(); lowpass.type = 'lowpass'; lowpass.frequency.value = 18000; lowpass.Q.value = 0.4;
      comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
      master.connect(lowpass); lowpass.connect(comp); comp.connect(c.destination);
      // A long, soft reverb: everything in a dream is a little far away.
      verb = c.createConvolver(); const len = c.sampleRate * 3.2, ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      verb.buffer = ir; verbIn = c.createGain(); verbIn.gain.value = 0.32; verbIn.connect(verb); verb.connect(master);
      busAmb = bus(0.7, 0.15); busMusic = bus(0.55, 0.45); busFx = bus(0.9, 0.3);
      noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      pinkBuf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate); { const d = pinkBuf.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2) * 0.9; } }
      return true;
    }
    function bus(g, send) { const b = A.ctx.createGain(); b.gain.value = g; b.connect(master); const s = A.ctx.createGain(); s.gain.value = send; b.connect(s); s.connect(verbIn); return b; }
    const now = () => A.ctx.currentTime;
    const ok = () => !!A.ctx && A.on;

    // ---- small building blocks
    function env(g, t0, a, peak, d, sustain, r, end) {   // attack / decay / release on a gain param
      g.setValueAtTime(0.0001, t0); g.linearRampToValueAtTime(peak, t0 + a);
      if (d) g.exponentialRampToValueAtTime(Math.max(0.0001, peak * sustain), t0 + a + d);
      if (end) { g.setValueAtTime(Math.max(0.0001, peak * (d ? sustain : 1)), end); g.exponentialRampToValueAtTime(0.0001, end + r); }
    }
    function noiseSrc(pink) { const s = A.ctx.createBufferSource(); s.buffer = pink ? pinkBuf : noiseBuf; s.loop = true; s.loopStart = Math.random(); return s; }
    // A positional output: gain and pan follow a world position relative to the camera every frame.
    function placeAt(pos, out, range) {
      const g = A.ctx.createGain(), p = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : null;
      g.connect(p || out); if (p) p.connect(out);
      const rec = { g, p, pos: pos ? pos.clone ? pos.clone() : new T.Vector3(pos[0], pos[1], pos[2]) : null, range: range || 30, input: g, dead: false };
      if (rec.pos) { A.loops.push(rec); spatial(rec); }
      return rec;
    }
    const camRight = new T.Vector3(), toS = new T.Vector3();
    function spatial(rec) {
      const cam = gb.render.camera;
      toS.subVectors(rec.pos, cam.position);
      const d = toS.length();
      const k = clamp(1 - d / rec.range, 0, 1);
      rec.g.gain.setTargetAtTime(k * k * (rec.level === undefined ? 1 : rec.level), now(), 0.08);
      if (rec.p) { camRight.set(1, 0, 0).applyQuaternion(cam.quaternion); rec.p.pan.setTargetAtTime(clamp(toS.normalize().dot(camRight), -0.9, 0.9), now(), 0.08); }
    }

    // ---- voices (synth instruments)
    const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const INST = {
      musicbox(t, f, d, g, out) { tone(t, f, 'sine', 0.002, 1.6, g, out); tone(t, f * 4.01, 'sine', 0.002, 0.4, g * 0.25, out); },
      epiano(t, f, d, g, out) { const c = A.ctx, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), a = c.createGain();
        m.frequency.value = f * 1.0; mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 1.2); m.connect(mg); mg.connect(o.frequency);
        o.frequency.value = f; env(a.gain, t, 0.005, g, 2.2, 0.01); o.connect(a); a.connect(out); o.start(t); m.start(t); o.stop(t + 2.4); m.stop(t + 2.4); },
      flute(t, f, d, g, out) { const c = A.ctx, o = c.createOscillator(), a = c.createGain(), v = c.createOscillator(), vg = c.createGain();
        o.type = 'triangle'; o.frequency.value = f; v.frequency.value = 5.2; vg.gain.value = f * 0.008; v.connect(vg); vg.connect(o.frequency);
        env(a.gain, t, 0.09, g * 0.8, 0, 1, 0.25, t + d); o.connect(a); a.connect(out); o.start(t); v.start(t); o.stop(t + d + 0.4); v.stop(t + d + 0.4); },
      organ(t, f, d, g, out) { const c = A.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.connect(out);
        for (const [m, k] of [[1, 1], [2, 0.5], [3, 0.25]]) tone(t, f * m, 'square', 0.03, d, g * k * 0.25, lp, d); },
      strings(t, f, d, g, out) { const c = A.ctx, lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(out);
        for (const det of [-6, 0, 7]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; env(a.gain, t, 0.5, g * 0.22, 0, 1, 0.9, t + d); o.connect(a); a.connect(lp); o.start(t); o.stop(t + d + 1.2); } },
      marimba(t, f, d, g, out) { tone(t, f, 'sine', 0.002, 0.5, g, out); tone(t, f * 3.9, 'sine', 0.001, 0.08, g * 0.3, out); },
      bell(t, f, d, g, out) { for (const [m, k, dd] of [[1, 1, 3], [2.76, 0.4, 1.6], [5.4, 0.25, 0.8], [0.5, 0.3, 3.5]]) tone(t, f * m, 'sine', 0.002, dd, g * k * 0.6, out); },
      toy(t, f, d, g, out) { tone(t, f, 'square', 0.002, 0.3, g * 0.3, out); tone(t, f * 2, 'sine', 0.002, 0.6, g * 0.3, out); },
      choir(t, f, d, g, out) { voiceTone(t, f, d, g, out, ['a', 'o', 'u'][Math.floor(Math.random() * 3)]); },
      square(t, f, d, g, out) { tone(t, f, 'square', 0.004, d, g * 0.22, out, d); }
    };
    function tone(t, f, type, a, decay, g, out, hold) {
      const c = A.ctx, o = c.createOscillator(), e = c.createGain();
      o.type = type; o.frequency.value = f;
      if (hold) env(e.gain, t, a, g, 0, 1, 0.12, t + hold); else env(e.gain, t, a, g, decay, 0.001);
      o.connect(e); e.connect(out); o.start(t); o.stop(t + (hold || 0) + decay + 0.3);
      return o;
    }
    const VOWELS = { a: [800, 1150], e: [400, 1600], i: [300, 2300], o: [450, 800], u: [325, 700] };
    function voiceTone(t, f, d, g, out, vowel) {
      const c = A.ctx, o = c.createOscillator(), e = c.createGain(), F = VOWELS[vowel] || VOWELS.a;
      o.type = 'sawtooth'; o.frequency.value = f;
      const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 4.6; vg.gain.value = f * 0.01; v.connect(vg); vg.connect(o.frequency);
      env(e.gain, t, 0.35, g * 0.5, 0, 1, 0.7, t + d);
      for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 9; o.connect(b); b.connect(e); }
      e.connect(out); o.start(t); v.start(t); o.stop(t + d + 1); v.stop(t + d + 1);
    }

    // ---- familiar sounds, slightly wrong
    const SFX = {
      doorbell(t, out, k) { INST.bell(t, NOTE(76), 1, 0.5 * k, out); INST.bell(t + 0.55, NOTE(72), 1, 0.5 * k, out); },
      phone(t, out, k) { for (let i = 0; i < 2; i++) { const c = A.ctx, o1 = c.createOscillator(), o2 = c.createOscillator(), e = c.createGain(), am = c.createOscillator(), ag = c.createGain();
        o1.frequency.value = 440; o2.frequency.value = 482; am.frequency.value = 20; ag.gain.value = 0.5; am.connect(ag); ag.connect(e.gain);
        env(e.gain, t + i * 0.55, 0.01, 0.12 * k, 0, 1, 0.05, t + i * 0.55 + 0.42); o1.connect(e); o2.connect(e); e.connect(out);
        for (const o of [o1, o2, am]) { o.start(t + i * 0.55); o.stop(t + i * 0.55 + 0.6); } } },
      chime(t, out, k) { [64, 60, 62, 55, 55, 62, 64, 60].forEach((n, i) => INST.bell(t + i * 0.62 * A.rate, NOTE(n), 1, 0.35 * k, out)); },
      crossing(t, out, k) { for (let i = 0; i < 6; i++) { tone(t + i * 0.42, 740, 'square', 0.002, 0.35, 0.08 * k, out); tone(t + i * 0.42, 1110, 'sine', 0.002, 0.3, 0.06 * k, out); } },
      icecream(t, out, k) { [72, 74, 76, 72, 76, 77, 79, 0, 79, 77, 76, 74, 72].forEach((n, i) => { if (n) INST.toy(t + i * 0.24 * A.rate, NOTE(n) * (1 + Math.sin(i) * 0.012), 0.2, 0.5 * k, out); }); },
      mallchime(t, out, k) { [79, 76, 72].forEach((n, i) => INST.bell(t + i * 0.45, NOTE(n), 1, 0.4 * k, out)); },
      horn(t, out, k) { for (const n of [58, 62]) tone(t, NOTE(n), 'sawtooth', 0.1, 0, 0.07 * k, out, 1.6); },
      bark(t, out, k) { for (let i = 0; i < 2; i++) burst(t + i * 0.28, 0.12, 700, 4, 0.5 * k, out, 900); },
      knock(t, out, k) { for (let i = 0; i < 3; i++) burst(t + i * 0.2, 0.06, 220, 2, 0.7 * k, out); },
      thud(t, out, k) { tone(t, 70, 'sine', 0.002, 0.4, 0.6 * k, out); burst(t, 0.08, 300, 1, 0.3 * k, out); },
      creak(t, out, k) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(), b = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.6);
        b.type = 'bandpass'; b.frequency.value = 900; b.Q.value = 6; env(e.gain, t, 0.05, 0.25 * k, 0, 1, 0.2, t + 0.6); o.connect(b); b.connect(e); e.connect(out); o.start(t); o.stop(t + 1); },
      whoosh(t, out, k) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), e = c.createGain(); b.type = 'bandpass'; b.Q.value = 1.4; b.frequency.setValueAtTime(300, t); b.frequency.exponentialRampToValueAtTime(3000, t + 0.9); b.frequency.exponentialRampToValueAtTime(200, t + 1.8);
        env(e.gain, t, 0.6, 0.45 * k, 0, 1, 0.9, t + 0.9); s.connect(b); b.connect(e); e.connect(out); s.start(t); s.stop(t + 2); },
      swell(t, out, k) { for (const n of [48, 55, 60, 64, 71]) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(); o.type = 'sine'; o.frequency.value = NOTE(n); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.06 * k, t + 1.6); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.9); o.connect(e); e.connect(out); o.start(t); o.stop(t + 2); } },
      tapestop(t, out, k) { const c = A.ctx, o = c.createOscillator(), e = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.4); env(e.gain, t, 0.01, 0.2 * k, 0, 1, 0.3, t + 1.3); o.connect(e); e.connect(out); o.start(t); o.stop(t + 1.8); },
      heartbeat(t, out, k) { for (let i = 0; i < 2; i++) tone(t + i * 0.22, 52, 'sine', 0.005, 0.25, 0.5 * k, out); },
      blip(t, out, k) { tone(t, 1320, 'sine', 0.002, 0.15, 0.12 * k, out); },
      touch(t, out, k) { INST.bell(t, NOTE(84 + Math.floor(Math.random() * 3) * 2), 1, 0.12 * k, out); },
      splash(t, out, k) { burst(t, 0.35, 1800, 0.6, 0.35 * k, out); },
      static(t, out, k) { burst(t, 0.6, 3000, 0.3, 0.18 * k, out); }
    };
    function burst(t, d, f, q, g, out, f2) {
      const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), e = c.createGain();
      b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
      env(e.gain, t, 0.005, g, d, 0.01); s.connect(b); b.connect(e); e.connect(out); s.start(t); s.stop(t + d + 0.1);
    }
    // play('doorbell', { at: [x, y, z] | Vector3, k, range, delay })
    function play(name, o) {
      if (!ok() || !SFX[name]) return;
      o = o || {};
      let out = busFx;
      if (o.at) { const r = placeAt(o.at, busFx, o.range || 40); out = r.input; setTimeout(() => { r.dead = true; }, 9000); }
      if (o.muffled) { const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(out); out = lp; }
      SFX[name](now() + (o.delay || 0), out, o.k === undefined ? 1 : o.k);
    }

    // ---- talk: a run of syllables with a pitch contour, through vowel formants
    function speak(o) {
      if (!ok()) return 0;
      o = o || {};
      const c = A.ctx, r = rngOf('speak', o.seed === undefined ? Math.random() : o.seed);
      let out = busFx;
      if (o.at) { const rec = placeAt(o.at, busFx, o.range || 22); out = rec.input; setTimeout(() => { rec.dead = true; }, (o.dur || 3) * 1000 + 3000); }
      if (o.muffled || o.radio) { const lp = c.createBiquadFilter(); lp.type = o.radio ? 'bandpass' : 'lowpass'; lp.frequency.value = o.radio ? 1400 : 650; lp.Q.value = o.radio ? 1.2 : 0.5; lp.connect(out); out = lp; }
      const base = o.pitch || r.range(105, 230), dur = o.dur || r.range(1.6, 3.6), rate = (o.rate || 1) * A.rate;
      let t = now() + (o.delay || 0) + 0.05, end = t + dur;
      while (t < end) {
        const sd = r.range(0.07, 0.19) / rate, vow = r.pick(Object.keys(VOWELS)), F = VOWELS[vow];
        const osc = c.createOscillator(), e = c.createGain();
        osc.type = 'sawtooth';
        const f0 = base * (1 + Math.sin((t - end + dur) * 2.3) * 0.12 + r.range(-0.06, 0.06));
        osc.frequency.setValueAtTime(f0, t); osc.frequency.linearRampToValueAtTime(f0 * r.range(0.9, 1.08), t + sd);
        env(e.gain, t, 0.015, (o.k || 0.5) * 0.16, 0, 1, 0.04, t + sd);
        for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr * r.range(0.9, 1.1) * (o.child ? 1.25 : 1); b.Q.value = 7; osc.connect(b); b.connect(e); }
        e.connect(out); osc.start(t); osc.stop(t + sd + 0.1);
        t += sd + (r.chance(0.18) ? r.range(0.12, 0.4) / rate : 0.01);
      }
      return dur;
    }

    // ---- ambience beds: layers that loop until the place changes
    const LAYER = {
      wind(o) { const c = A.ctx, s = noiseSrc(true), b = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        b.type = 'bandpass'; b.frequency.value = o.f || 400; b.Q.value = 0.8; l.frequency.value = 0.07; lg.gain.value = (o.f || 400) * 0.6; l.connect(lg); lg.connect(b.frequency);
        g.gain.value = (o.k || 0.5) * 0.5; s.connect(b); b.connect(g); s.start(); l.start(); return { out: g, nodes: [s, l] }; },
      hum(o) { const c = A.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.connect(g); g.gain.value = (o.k || 0.4) * 0.12;
        const a = c.createOscillator(), b = c.createOscillator(); a.type = 'sawtooth'; a.frequency.value = o.f || 60; b.type = 'sine'; b.frequency.value = (o.f || 60) * 2.003; a.connect(lp); b.connect(lp);
        const s = noiseSrc(true), sb = c.createBiquadFilter(); sb.type = 'lowpass'; sb.frequency.value = 700; const sg = c.createGain(); sg.gain.value = 0.6; s.connect(sb); sb.connect(sg); sg.connect(g);
        a.start(); b.start(); s.start(); return { out: g, nodes: [a, b, s] }; },
      waves(o) { const c = A.ctx, s = noiseSrc(true), lp = c.createBiquadFilter(), g = c.createGain(), sw = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        lp.type = 'lowpass'; lp.frequency.value = 900; l.frequency.value = o.rate || 0.11; lg.gain.value = 0.45; l.connect(lg); lg.connect(sw.gain); sw.gain.value = 0.55;
        g.gain.value = (o.k || 0.6) * 0.9; s.connect(lp); lp.connect(sw); sw.connect(g); s.start(); l.start(); return { out: g, nodes: [s, l] }; },
      rain(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'highpass'; b.frequency.value = 1800; g.gain.value = (o.k || 0.5) * 0.25; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s] }; },
      fountain(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = 2400; b.Q.value = 0.5; g.gain.value = (o.k || 0.5) * 0.4; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s], at: o.at }; },
      drone(o) { const c = A.ctx, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.bright || 600; lp.connect(g); g.gain.value = (o.k || 0.5) * 0.07;
        const nodes = (o.notes || [36, 43, 48, 55]).map((n, i) => { const x = c.createOscillator(); x.type = i % 2 ? 'triangle' : 'sawtooth'; x.frequency.value = NOTE(n); x.detune.value = (i - 1.5) * 5; x.connect(lp); x.start(); return x; });
        const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.05; lg.gain.value = 300; l.connect(lg); lg.connect(lp.frequency); l.start(); nodes.push(l);
        return { out: g, nodes }; },
      choir(o) { const c = A.ctx, g = c.createGain(); g.gain.value = (o.k || 0.4) * 0.25; const nodes = [];
        for (const n of o.notes || [57, 60, 64]) { const x = c.createOscillator(); x.type = 'sawtooth'; x.frequency.value = NOTE(n); x.detune.value = Math.random() * 12 - 6;
          for (const fr of VOWELS[o.vowel || 'o']) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 10; x.connect(b); b.connect(g); } x.start(); nodes.push(x); }
        return { out: g, nodes }; },
      room(o) { return LAYER.hum({ f: 50, k: (o.k || 0.3) * 0.5 }); },
      static(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = 2500; b.Q.value = 0.4; g.gain.value = (o.k || 0.3) * 0.15; s.connect(b); b.connect(g); s.start(); return { out: g, nodes: [s], at: o.at }; },
      // Event layers: a timer fires a little sound now and then.
      crickets(o) { return { every: [0.15, 0.9], fire: (t, out) => { const f = (o.f || 4200) * (1 + Math.random() * 0.06); for (let i = 0; i < 3; i++) tone(t + i * 0.045, f, 'sine', 0.003, 0.03, (o.k || 0.4) * 0.05, out); } }; },
      cicadas(o) { const c = A.ctx, s = noiseSrc(), b = c.createBiquadFilter(), g = c.createGain(), am = c.createOscillator(), ag = c.createGain(), sw = c.createOscillator(), swg = c.createGain();
        b.type = 'bandpass'; b.frequency.value = 5200; b.Q.value = 3; am.frequency.value = 38; ag.gain.value = 0.5; am.connect(ag); ag.connect(g.gain); g.gain.value = 0.5;
        sw.frequency.value = 0.09; swg.gain.value = 0.45; const out = c.createGain(); out.gain.value = (o.k || 0.4) * 0.22; sw.connect(swg); swg.connect(out.gain);
        s.connect(b); b.connect(g); g.connect(out); s.start(); am.start(); sw.start(); return { out, nodes: [s, am, sw] }; },
      traffic(o) { return { every: [4, 11], fire: (t, out) => { const c = A.ctx, s = noiseSrc(true), lp = c.createBiquadFilter(), e = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 500;
        e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime((o.k || 0.4) * 0.35, t + 2.2); e.gain.exponentialRampToValueAtTime(0.0001, t + 4.6); s.connect(lp); lp.connect(e); e.connect(out); s.start(t); s.stop(t + 4.8); } }; },
      gulls(o) { return { every: [3, 9], fire: (t, out) => { for (let i = 0; i < 3; i++) { const c = A.ctx, x = c.createOscillator(), e = c.createGain(); x.type = 'triangle'; x.frequency.setValueAtTime(1500, t + i * 0.3); x.frequency.exponentialRampToValueAtTime(900, t + i * 0.3 + 0.25);
        env(e.gain, t + i * 0.3, 0.02, (o.k || 0.4) * 0.05, 0.25, 0.01); x.connect(e); e.connect(out); x.start(t + i * 0.3); x.stop(t + i * 0.3 + 0.4); } } }; },
      birds(o) { return { every: [1.5, 6], fire: (t, out) => { for (let i = 0; i < 4; i++) tone(t + i * 0.09, 2600 + Math.random() * 1400, 'sine', 0.003, 0.06, (o.k || 0.3) * 0.05, out); } }; },
      crowd(o) { return { every: [0.6, 1.6], fire: () => speak({ dur: 1.4 + Math.random() * 1.5, k: (o.k || 0.3) * 0.5, muffled: true, delay: Math.random() * 0.3 }) }; },
      talk(o) { return { every: [6, 16], fire: () => speak({ at: o.at, dur: 2 + Math.random() * 3, k: o.k || 0.5, muffled: o.muffled !== false, range: o.range || 18 }) }; },
      dogs(o) { return { every: [9, 26], fire: (t, out) => SFX.bark(t, out, (o.k || 0.3) * 0.4) }; },
      clock(o) { return { every: [1, 1], fire: (t, out) => burst(t, 0.02, 3000, 3, (o.k || 0.3) * 0.25, out) }; },
      chimes(o) { return { every: [2, 7], fire: (t, out) => { const n = [84, 86, 88, 91, 93]; for (let i = 0; i < 3; i++) INST.bell(t + i * Math.random() * 0.6, NOTE(n[Math.floor(Math.random() * n.length)]), 1, (o.k || 0.3) * 0.12, out); } }; },
      distant(o) { return { every: [14, 40], fire: (t, out) => { const n = o.sounds || ['horn', 'crossing', 'chime', 'icecream', 'doorbell']; SFX[n[Math.floor(Math.random() * n.length)]](t, out, (o.k || 0.3) * 0.35); } }; }
    };
    let BED = [];
    function setBed(layers, fade) {
      if (!ok()) { A.pendingBed = layers; return; }
      fade = fade === undefined ? 2.5 : fade;
      const old = BED; BED = [];
      for (const L of old) stopLayer(L, fade);
      for (const spec of layers || []) {
        const def = LAYER[spec.type]; if (!def) continue;
        const L = def(spec) || {};
        L.spec = spec;
        const out = spec.at ? placeAt(spec.at, busAmb, spec.range || 30) : { input: busAmb };
        L.place = spec.at ? out : null;
        L.gain = A.ctx.createGain(); L.gain.gain.setValueAtTime(0.0001, now()); L.gain.gain.exponentialRampToValueAtTime(1, now() + Math.max(0.05, fade));
        L.gain.connect(out.input);
        if (L.out) L.out.connect(L.gain);
        if (L.every) L.next = now() + Math.random() * L.every[1];
        BED.push(L);
      }
    }
    function stopLayer(L, fade) {
      if (!L.gain) return;
      const t = now();
      try { L.gain.gain.cancelScheduledValues(t); L.gain.gain.setValueAtTime(Math.max(0.0001, L.gain.gain.value), t); L.gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, fade)); } catch (err) { /* ok */ }
      setTimeout(() => { for (const n of L.nodes || []) { try { n.stop(); } catch (err) { /* already stopped */ } } try { L.gain.disconnect(); } catch (err) { /* gone */ } if (L.place) L.place.dead = true; }, (fade + 0.2) * 1000);
      L.every = null;
    }

    // ---- music: the dreamer's motif, played sparsely
    const MODES = { lydian: [0, 2, 4, 6, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11], penta: [0, 2, 4, 7, 9], minor: [0, 2, 3, 5, 7, 8, 10], whole: [0, 2, 4, 6, 8, 10], japanese: [0, 1, 5, 7, 8] };
    const MUS = { piece: null, next: 0, step: 0, phrase: 0, silentUntil: 0, src: null, out: null, motif: null };
    function motif() {
      if (MUS.motif) return MUS.motif;
      const r = rngOf('motif', ds.psyche.state.worldSeed);
      const len = r.int(5, 8), notes = [], durs = [];
      let d = r.int(0, 4);
      for (let i = 0; i < len; i++) { notes.push(d); durs.push(r.pick([1, 1, 1, 2, 2, 3])); d += r.pick([-2, -1, 1, 1, 2, 3, -3, 0]); d = clamp(d, -2, 9); }
      MUS.motif = { notes, durs, mode: r.pick(['lydian', 'dorian', 'major', 'penta']), root: r.int(57, 64) };
      return MUS.motif;
    }
    // piece: { inst, tempo (beats/s), transpose, mode, transform: normal|slow|reverse|fragment|invert, density 0..1, bass, at (a world position) }
    function setMusic(piece) {
      MUS.piece = piece;
      if (MUS.src) { MUS.src.dead = true; MUS.src = null; }
      if (!ok() || !piece) return;
      MUS.out = busMusic;
      if (piece.at) { MUS.src = placeAt(piece.at, busMusic, piece.range || 26); MUS.out = MUS.src.input; }
      MUS.next = now() + (piece.delay || 1.5); MUS.step = 0; MUS.phrase = 0;
    }
    function noteFreq(deg, mode, root, transpose) {
      const sc = MODES[mode] || MODES.major, n = sc.length;
      const oct = Math.floor(deg / n), idx = ((deg % n) + n) % n;
      return NOTE(root + (transpose || 0) + oct * 12 + sc[idx]);
    }
    function musicTick() {
      const P = MUS.piece; if (!P || !ok()) return;
      const t = now();
      if (t < MUS.silentUntil) return;
      while (MUS.next < t + 0.25) {
        const M = motif();
        let notes = M.notes, durs = M.durs;
        if (P.transform === 'reverse') { notes = notes.slice().reverse(); durs = durs.slice().reverse(); }
        if (P.transform === 'invert') notes = notes.map((x) => 6 - x);
        const len = P.transform === 'fragment' ? Math.min(3, notes.length) : notes.length;
        const beat = 1 / ((P.tempo || 1.6) * A.rate * (P.transform === 'slow' ? 0.55 : 1));
        if (MUS.step >= len) {
          MUS.step = 0; MUS.phrase++;
          // sparse: rests between phrases, sometimes a long silence
          const rest = beat * (4 + Math.random() * 8) + (Math.random() < 0.25 * (1 - (P.density || 0.5)) ? 8 + Math.random() * 18 : 0);
          MUS.next += rest;
          if (P.bass) INST.strings(MUS.next, noteFreq(0, M.mode || P.mode, M.root - 24, P.transpose), beat * 6, 0.5, MUS.out);
          continue;
        }
        const i = MUS.step;
        if (Math.random() < (P.density === undefined ? 0.85 : 0.55 + P.density * 0.45)) {
          const f = noteFreq(notes[i] + (P.octave || 0) * 7, P.mode || M.mode, M.root, P.transpose) * (P.detune ? 1 + (Math.random() - 0.5) * P.detune : 1);
          (INST[P.inst] || INST.musicbox)(MUS.next, f, beat * durs[i] * 0.9, (P.k || 0.5), MUS.out);
          if (P.harmony && Math.random() < 0.5) (INST[P.inst] || INST.musicbox)(MUS.next, noteFreq(notes[i] - 2, P.mode || M.mode, M.root, P.transpose), beat * durs[i] * 0.9, (P.k || 0.5) * 0.5, MUS.out);
        }
        MUS.next += beat * durs[i];
        MUS.step++;
      }
    }
    const silence = (s) => { if (A.ctx) MUS.silentUntil = now() + s; };

    // ---- each frame: positional sounds follow the camera; event layers fire; the music schedules ahead
    gb.phase('ui', (dt) => {
      if (!A.ctx) return;
      for (let i = A.loops.length - 1; i >= 0; i--) { const r = A.loops[i]; if (r.dead) { try { r.g.disconnect(); } catch (err) { /* gone */ } A.loops.splice(i, 1); } else spatial(r); }
      const t = now();
      for (const L of BED) if (L.every && t >= L.next) { L.fire(L.next, L.gain); L.next = t + (L.every[0] + Math.random() * (L.every[1] - L.every[0])) / A.rate; }
      musicTick();
      lowpass.frequency.setTargetAtTime(lerp(18000, 500, A.muffle), t, 0.2);
    });
    const setMuffle = (k) => { A.muffle = clamp(k, 0, 1); };
    const setRate = (r) => { A.rate = clamp(r, 0.3, 1.5); };
    const fadeAll = (s) => { if (!A.ctx) return; master.gain.cancelScheduledValues(now()); master.gain.setValueAtTime(master.gain.value, now()); master.gain.linearRampToValueAtTime(0.0001, now() + s); };
    const restore = (s) => { if (!A.ctx) return; master.gain.cancelScheduledValues(now()); master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now()); master.gain.linearRampToValueAtTime(A.on ? A.volume : 0, now() + (s || 0.5)); };
    const toggle = () => { A.on = !A.on; if (A.ctx) master.gain.value = A.on ? A.volume : 0; return A.on; };
    // A sound that keeps playing from a place (a radio, a ringing phone, a TV): returns { stop }.
    function loopAt(pos, kind, o) {
      if (!ok()) return { stop() {} };
      o = o || {};
      const rec = placeAt(pos, busFx, o.range || 16);
      let alive = true, next = now();
      const tick = () => {
        if (!alive) return;
        if (now() >= next) {
          if (kind === 'phone') { SFX.phone(now(), rec.input, o.k || 1); next = now() + 3; }
          else if (kind === 'talk') { next = now() + 4 + Math.random() * 3; speakInto(rec.input, o); }
          else if (kind === 'static') { burst(now(), 1.2, 2600, 0.3, (o.k || 0.4) * 0.15, rec.input); next = now() + 1.1; }
          else if (SFX[kind]) { SFX[kind](now(), rec.input, o.k || 1); next = now() + (o.every || 5); }
        }
        if (alive) setTimeout(tick, 120);
      };
      tick();
      return { stop() { alive = false; rec.dead = true; }, rec };
    }
    function speakInto(out, o) {   // talk routed through an existing positional output
      const c = A.ctx, r = rngOf('talk', Math.random()), base = o.pitch || r.range(110, 220);
      let t = now() + 0.05; const end = t + 2 + r() * 2;
      const lp = c.createBiquadFilter(); lp.type = o.radio ? 'bandpass' : 'lowpass'; lp.frequency.value = o.radio ? 1500 : 900; lp.connect(out);
      while (t < end) { const sd = r.range(0.07, 0.18), F = VOWELS[r.pick(Object.keys(VOWELS))]; const osc = c.createOscillator(), e = c.createGain(); osc.type = 'sawtooth'; osc.frequency.value = base * r.range(0.9, 1.12);
        env(e.gain, t, 0.015, (o.k || 0.5) * 0.18, 0, 1, 0.04, t + sd); for (const fr of F) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 7; osc.connect(b); b.connect(e); } e.connect(lp); osc.start(t); osc.stop(t + sd + 0.1); t += sd + (r.chance(0.2) ? 0.25 : 0.01); }
    }
    return { A, unlock, play, speak, setBed, setMusic, silence, setMuffle, setRate, fadeAll, restore, toggle, loopAt, motif, INST, SFX, LAYER,
      get music() { return MUS.piece; }, get ctx() { return A.ctx; },
      pending: () => { if (A.pendingBed) { const b = A.pendingBed; A.pendingBed = null; setBed(b, 1); } if (MUS.piece && !MUS.out) setMusic(MUS.piece); } };
  });

  /* ================================================================ ENV
     The place library. Each place is its own file (06-place-*.js) and registers itself:

       ds.env.define({ id, name, short, color, motifs: { home: 0.9, ... }, base: { time, weather },
         sky(m) -> setSky spec, bed(m) -> ambience layers, music(m, r) -> music piece, build(w, m, r) })

     build() places anchors (w.anchor(name, x, y, z, yaw, tags)): 'start' at least, and entrances tagged by how a dream
     can arrive (door, window, sky, vehicle, photo, sleep, water). Places share props from here (trees, cars, lamps,
     poles) and react to the mutation (m): the time of day, weather, age, scale, what is missing, what moved. */
  DS.module('env', (ds) => {
    const PLACES = {}, ORDER = [];
    function define(p) { PLACES[p.id] = Object.assign({ motifs: {}, base: {} }, p); ORDER.push(p.id); }

    // ---- time of day: a place's own sky, pushed toward night, day or dawn when the mutation asks
    const TIMES = {
      dusk: { top: 0x2a1f52, mid: 0xe1879b, bot: 0xffb27a, ground: 0x3b2a40, sun: [205, 4], sunCol: 0xffd6a0, sunSize: 0.45, clouds: 0.55, cloudCol: 0xff9fae, stars: 0.15, fog: [0xc98d9d, 14, 95], hemi: [0xffc7b8, 0x50405a, 1.05], light: [0xffb88a, 1.1] },
      night: { top: 0x04050e, mid: 0x15193a, bot: 0x2d2950, ground: 0x0b0b14, sun: [140, 28], sunCol: 0xdfe6ff, sunSize: 0.35, clouds: 0.25, cloudCol: 0x2a2d55, stars: 1, fog: [0x14162c, 6, 60], hemi: [0x5a64a8, 0x10101a, 0.55], light: [0x8090d0, 0.35] },
      day: { top: 0x3f7fd8, mid: 0x9fcaf0, bot: 0xe3eef2, ground: 0x8c8a80, sun: [150, 55], sunCol: 0xfffbe8, sunSize: 0.5, clouds: 0.6, cloudCol: 0xffffff, stars: 0, fog: [0xc6dcec, 30, 150], hemi: [0xe8f2ff, 0x8a8478, 1.15], light: [0xfff4e0, 1.25] },
      noon: { top: 0x2f8ae0, mid: 0x88c8f8, bot: 0xd8f0ff, ground: 0x9a9a88, sun: [180, 70], sunCol: 0xffffff, sunSize: 0.45, clouds: 0.35, cloudCol: 0xffffff, stars: 0, fog: [0xbfe0f6, 40, 170], hemi: [0xffffff, 0x9a9a88, 1.25], light: [0xffffff, 1.3] },
      dawn: { top: 0x5a7ab8, mid: 0xc8b8d8, bot: 0xffd8b0, ground: 0x5a5868, sun: [70, 3], sunCol: 0xfff0d0, sunSize: 0.4, clouds: 0.5, cloudCol: 0xffd8d0, stars: 0.05, fog: [0xd2c4d4, 16, 100], hemi: [0xf0e0f0, 0x605868, 0.95], light: [0xffe0c0, 0.9] },
      afternoon: { top: 0x4a86c8, mid: 0xb8d4e0, bot: 0xfff0c8, ground: 0x8a8070, sun: [235, 18], sunCol: 0xfff0c0, sunSize: 0.6, clouds: 0.5, cloudCol: 0xfff8f0, stars: 0, fog: [0xd8e0dc, 30, 140], hemi: [0xfff4e0, 0x7a7060, 1.1], light: [0xffe8c0, 1.2] }
    };
    function skyFor(time, over) {
      const s = Object.assign({}, TIMES[time] || TIMES.day, over || {});
      return s;
    }
    // Weather changes the sky a little and adds particles (the director runs them around the camera).
    function weatherSky(s, m) {
      const out = Object.assign({}, s);
      if (m.weather === 'fog') out.fog = [s.fog[0], 2, 26];
      if (m.weather === 'snow') { out.fog = [m.time === 'night' ? 0x2a3048 : 0xd8dce8, 4, 55]; out.clouds = 0.9; out.cloudCol = 0xe8ecf4; out.stars = 0; }
      if (m.weather === 'rain') { out.fog = [0x4a5460, 5, 50]; out.clouds = 1; out.cloudCol = 0x5a6070; out.sunKind = 'none'; out.stars = 0; out.top = 0x2a3038; out.mid = 0x5a6470; out.bot = 0x707880; out.hemi = [0x9098a8, 0x303438, 0.7]; out.light = [0xa0a8b8, 0.4]; }
      if (m.weather === 'ash') { out.fog = [0x8a7a70, 4, 40]; out.top = 0x4a3a38; out.mid = 0x9a8070; out.bot = 0xb09880; out.clouds = 0.8; out.cloudCol = 0x6a5a50; }
      if (m.weather === 'petals') { out.cloudCol = 0xffd0e0; }
      if (m.lightsOut) { out.hemi = [out.hemi[0], out.hemi[1], out.hemi[2] * 0.45]; out.light = [out.light[0], out.light[1] * 0.3]; }
      if (m.watchingSun) out.sunKind = 'eye';
      return out;
    }

    // ---- shared props, written with the builder (so they work full size and in miniature)
    const P = {};
    P.ground = (w, m, base, o) => {   // the ground's material, snowed on or aged by the mutation
      o = o || {};
      if (m.weather === 'snow' && !o.indoor) return w.mat('noise', { c: 0xe6eaf2, k: 0.3 }, { texOpts: { tile: 4 } });
      return w.mat(base.kind, base.paint, { texOpts: { tile: base.tile } });
    };
    P.tree = (w, x, z, s, r, o) => {
      o = o || {};
      s = s || 1;
      const leaf = o.leaf || w.mat('leaves', { c: o.c || r.pick([0x3f6a3a, 0x4a7a3c, 0x365c40, 0x5a7c36]) });
      const bark = w.mat('bark', { c: 0x5a4636 });
      const h = (2.2 + r() * 1.4) * s;
      w.cyl(x, 0, z, 0.18 * s, h, bark, { seg: 6, solid: !o.noCollide });
      if (o.kind === 'pine') { for (let i = 0; i < 3; i++) w.cone(x, h * 0.55 + i * 1.1 * s, z, (1.8 - i * 0.45) * s, 1.8 * s, leaf, { seg: 7 }); return; }
      w.blob(x, h + 0.8 * s, z, 1.6 * s, leaf, { sy: 0.85, jitter: 0.2 });
      w.blob(x + r.range(-0.8, 0.8) * s, h + 1.7 * s, z + r.range(-0.8, 0.8) * s, 1.1 * s, leaf, { jitter: 0.2 });
      if (m0(w).weather === 'snow') w.blob(x, h + 2.2 * s, z, 0.9 * s, w.col(0xeef2f8), { sy: 0.5 });
    };
    const m0 = (w) => w.m || {};
    P.car = (w, x, z, ry, color, r) => {
      const body = w.mat('metal', { c: color }), dark = w.col(0x1c1f28), chrome = w.col(0xb8bcc4);
      const along = Math.abs(Math.sin(ry)) > 0.5;   // turned 90 degrees: long along x
      const L = 4.2, W = 1.8;
      const sx = along ? L : W, sz = along ? W : L;
      w.box(x, 0.3, z, sx, 0.75, sz, body);
      w.box(x, 1.05, z, along ? L * 0.55 : W * 0.92, 0.6, along ? W * 0.92 : L * 0.55, w.col(0x2a3040), { solid: false });
      w.box(x, 1.62, z, along ? L * 0.5 : W * 0.86, 0.06, along ? W * 0.86 : L * 0.5, body, { solid: false });
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const wx = x + (along ? a * L * 0.33 : b * W * 0.45), wz = z + (along ? b * W * 0.45 : a * L * 0.33);
        w.cyl(wx, 0.02, wz, 0.32, 0.25, dark, { seg: 8, rz: Math.PI / 2, ry: along ? 0 : Math.PI / 2, solid: false });
      }
      w.box(x + (along ? L / 2 : 0), 0.55, z + (along ? 0 : L / 2), along ? 0.05 : W * 0.8, 0.12, along ? W * 0.8 : 0.05, chrome, { solid: false });
      w.collider(x, 0, z, sx, 1.4, sz);
    };
    P.lamp = (w, x, z, h, on, side) => {
      const pole = w.col(0x3a3c44);
      w.cyl(x, 0, z, 0.08, h, pole, { seg: 6, solid: true });
      w.box(x + side * 0.6, h - 0.1, z, 1.3, 0.08, 0.1, pole, { solid: false });
      const head = w.box(x + side * 1.2, h - 0.35, z, 0.5, 0.25, 0.32, on ? w.glow(0xfff0b0) : w.col(0x60646c), { solid: false, dyn: true });
      return head;
    };
    P.pole = (w, x, z, h) => {
      const wood = w.mat('bark', { c: 0x4a3a2e });
      w.cyl(x, 0, z, 0.13, h, wood, { seg: 6, solid: true });
      w.box(x, h - 0.6, z, 2.2, 0.1, 0.12, wood, { solid: false });
      w.box(x, h - 1.1, z, 1.6, 0.1, 0.12, wood, { solid: false });
    };
    // Sagging wires between pole tops: lines (one pixel wide at any distance, like the old games).
    P.wires = (w, pts, color) => {
      const g = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, px = -(b[2] - a[2]) / L, pz = (b[0] - a[0]) / L;
        for (const off of [-0.9, 0, 0.9]) for (let k = 0; k < 8; k++) {
          const t0 = k / 8, t1 = (k + 1) / 8;
          const sag = (t) => -Math.sin(t * Math.PI) * 0.7;
          g.push(lerp(a[0], b[0], t0) + px * off, lerp(a[1], b[1], t0) + sag(t0), lerp(a[2], b[2], t0) + pz * off, lerp(a[0], b[0], t1) + px * off, lerp(a[1], b[1], t1) + sag(t1), lerp(a[2], b[2], t1) + pz * off);
        }
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(g, 3));
      const line = new T.LineSegments(geo, new T.LineBasicMaterial({ color: color || 0x1a1418 }));
      w.add(line);
      return line;
    };
    P.bench = (w, x, z, ry) => {
      const wood = w.mat('wood', { c: 0x8a5a3a }), iron = w.col(0x2a2c30);
      const along = Math.abs(Math.sin(ry)) > 0.5;
      w.box(x, 0.42, z, along ? 0.5 : 1.8, 0.07, along ? 1.8 : 0.5, wood);
      w.box(x + (along ? Math.sin(ry) * -0.22 : 0), 0.5, z + (along ? 0 : Math.cos(ry) * -0.22), along ? 0.06 : 1.8, 0.45, along ? 1.8 : 0.06, wood, { solid: false });
      for (const s of [-0.75, 0.75]) w.box(x + (along ? 0 : s), 0, z + (along ? s : 0), 0.08, 0.42, 0.08, iron, { solid: false });
    };
    P.vending = (w, x, z, ry, color, label) => {
      const m = w.box(x, 0, z, 0.9, 1.85, 0.75, w.mat('metal', { c: color || 0xd83a3a }), { ry, dyn: true });
      w.collider(x, 0, z, 0.9, 1.85, 0.9);
      const f = new T.Mesh(new T.PlaneGeometry(0.62, 1.1), ds.look.mat(ds.look.textTex(label || 'COLD\nDRINKS', { bg: '#f8f4e8', fg: '#c82828', w: 64, h: 112 }), 0xffffff, { glow: true }));
      f.position.set(0, 0.15, 0.38); m.add(f);
      return m;
    };
    // Snow, rain, ash or petals falling around the camera.
    function particles(kind, k) {
      const n = Math.round((kind === 'rain' ? 900 : 600) * (k || 1));
      const pos = new Float32Array(n * 3), seed = rngOf('particles', kind);
      for (let i = 0; i < n; i++) { pos[i * 3] = seed.range(-18, 18); pos[i * 3 + 1] = seed.range(0, 16); pos[i * 3 + 2] = seed.range(-18, 18); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const col = { snow: 0xffffff, rain: 0x9fb0c8, ash: 0x5a5250, petals: 0xffb0c8, dust: 0xfff0c0, motes: 0xc0f0ff }[kind] || 0xffffff;
      const mat = new T.PointsMaterial({ color: col, size: kind === 'rain' ? 0.05 : kind === 'petals' ? 0.12 : 0.09, sizeAttenuation: true, fog: true, transparent: kind === 'motes', opacity: 0.8 });
      const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.userData.noBatch = true;
      const fall = { snow: 1.1, rain: 14, ash: 0.6, petals: 0.8, dust: 0.15, motes: -0.2 }[kind] || 1;
      const drift = { snow: 0.6, rain: 0.2, ash: 0.4, petals: 1.4, dust: 0.3, motes: 0.3 }[kind] || 0.4;
      pts.userData.tick = (dt, t) => {
        const c = gb.render.camera.position, p = geo.attributes.position.array;
        for (let i = 0; i < n; i++) {
          let x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
          y -= fall * dt * (0.7 + (i % 7) * 0.07); x += Math.sin(t * 0.7 + i) * drift * dt; z += Math.cos(t * 0.5 + i * 1.3) * drift * dt * 0.6;
          if (y < c.y - 4) y += 20; if (y > c.y + 16) y -= 20;
          if (x < c.x - 18) x += 36; if (x > c.x + 18) x -= 36; if (z < c.z - 18) z += 36; if (z > c.z + 18) z -= 36;
          p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
        }
        geo.attributes.position.needsUpdate = true;
      };
      return pts;
    }
    return { define, PLACES, ORDER, get: (id) => PLACES[id], list: () => ORDER.slice(), TIMES, skyFor, weatherSky, P, particles };
  });

  /* ================================================================ PLACE: the suburb at dusk
     A long street of one- and two-storey houses running north-south, a cross street, a corner shop with a phone booth,
     a playground, utility poles and their sagging wires, porch lights and lamps coming on. Every front door goes
     somewhere. One house is always the same house (the childhood home) and its door always leads home.
     Anomalies it offers: the street that loops, the street that changes as you walk it, the repeating house, windows you
     can walk into, the far end of the cross street that leads out of the dream. */
  DS.module('suburb', (ds) => {
    const PAL = [0xa9d3c4, 0xf1b7a4, 0xf2e2b6, 0xa9c4e6, 0xd6c3e8, 0xe8d0a8, 0xc8dca0, 0xf0f0e8, 0xd8a8a0, 0x9fc0b8];
    const ROOF = [0x6a3f3a, 0x3f4a5a, 0x5a4a3a, 0x7a5a50, 0x3a3a42, 0x56463e];
    const LOT = (i) => -58.5 + 13 * i;
    ds.env.define({
      id: 'suburb', name: 'a neighbourhood at dusk', short: 'the neighbourhood', color: '#e48aa0',
      motifs: { home: 0.9, childhood: 0.7, dog: 0.6, night: 0.4, door: 0.7, window: 0.5, empty: 0.3, plant: 0.4, warm: 0.5, phone: 0.3, travel: 0.2 },
      base: { time: 'dusk' },
      anomalies: ['loopStreet', 'transformStreet', 'repeatingHouse', 'windowEntry', 'fogEdge'],
      sky: (m) => { const s = ds.env.weatherSky(ds.env.skyFor(m.time), m); s.fog = [s.fog[0], Math.min(s.fog[1], 30), Math.min(s.fog[2], 82)]; return s; },
      bed: (m) => {
        if (m.weather === 'snow') return [{ type: 'wind', f: 300, k: 0.5 }, { type: 'distant', sounds: ['crossing', 'horn'], k: 0.2 }];
        if (m.weather === 'rain') return [{ type: 'rain', k: 0.7 }, { type: 'wind', f: 500, k: 0.3 }, { type: 'traffic', k: 0.2 }];
        if (m.time === 'night') return [{ type: 'crickets', k: 0.6 }, { type: 'wind', f: 350, k: 0.25 }, { type: 'dogs', k: 0.3 }, { type: 'distant', sounds: ['horn', 'crossing'], k: 0.25 }];
        return [{ type: 'cicadas', k: 0.35 }, { type: 'crickets', k: 0.25, f: 4600 }, { type: 'traffic', k: 0.3 }, { type: 'dogs', k: 0.25 }, { type: 'chimes', k: 0.3 }, { type: 'distant', sounds: ['icecream', 'crossing', 'horn', 'doorbell'], k: 0.3 }];
      },
      music: (m, r) => ({ inst: m.time === 'night' ? 'epiano' : 'musicbox', tempo: m.age > 0.4 ? 0.9 : 1.5, transpose: 0, density: 0.45, k: 0.45, transform: m.age > 0.4 ? 'slow' : 'normal' }),
      build(w, m, r) {
        const P = ds.env.P, A = m.anoms;
        const dusk = m.time === 'dusk' || m.time === 'night' || m.weather === 'rain';
        const S = m.scale || 1;
        // ---- ground, road, sidewalks
        w.floor(-66, -66, 66, 66, 0, P.ground(w, m, { kind: 'grass', paint: { c: m.age > 0.4 ? 0x7a7a48 : 0x5c7c44 }, tile: 4 }));
        const asphalt = w.mat('asphalt', { c: m.weather === 'rain' ? 0x2c2e36 : 0x45464e }, { texOpts: { tile: 4 } });
        const walkMat = P.ground(w, m, { kind: 'concrete', paint: { c: 0xb8b2a8, seams: true }, tile: 2 });
        const loopZ = A.has('loopStreet') ? 1 : 0;
        const zEnd = 66;
        w.floor(-3.5, -zEnd, 3.5, zEnd, 0.05, asphalt);
        w.floor(-66, -36, 66, -29, 0.055, asphalt);
        for (const s of [-1, 1]) {
          w.box(s * 4.5, 0, 0, 2, 0.12, zEnd * 2, walkMat, { surface: 'concrete' });
          w.box(s * 4.5, 0.12, 0, 0.12, 0.02, zEnd * 2, w.col(0x9a948a), { solid: false });
        }
        const paint = w.glow(m.age > 0.5 ? 0x8a8060 : 0xe8d070);
        for (let z = -zEnd + 2; z < zEnd; z += 6) if (z < -37 || z > -28) w.floor(-0.08, z, 0.08, z + 3, 0.09, paint);
        for (let x = -3; x <= 3; x += 1) w.floor(x - 0.25, -38.2, x + 0.25, -36.4, 0.09, w.glow(0xd8d4c8));
        // a cross-street sidewalk band
        for (const s of [-1, 1]) w.box(s * 40, 0, s > 0 ? -37 : -28, 60, 0.12, 2, walkMat);
        // back fences
        const fence = w.mat('wood', { c: m.age > 0.5 ? 0x6a5a48 : 0x9a7a58, planks: true });
        for (const s of [-1, 1]) { w.box(s * 24, 0, -48.5 - 1.5, 0.15, 1.8, 26, fence); w.box(s * 24, 0, 16.5, 0.15, 1.8, 99, fence); }

        // ---- the houses
        const layout = rngOf('suburb-layout', m.layoutSeed);
        const home = { side: rngOf('home', ds.psyche.state.worldSeed).sign(), lot: rngOf('home-lot', ds.psyche.state.worldSeed).pick([4, 5, 6, 7]) };
        w.data.home = home;
        const repeated = A.has('repeatingHouse') ? { c: PAL[layout.int(0, PAL.length - 1)], roof: ROOF[layout.int(0, ROOF.length - 1)], two: true, garage: true } : null;
        const transform = A.has('transformStreet') ? 0.6 + (m.loops || 0) * 0.35 : 0;
        const lots = [];
        for (const s of [-1, 1]) for (let i = 0; i < 10; i++) {
          if (i === 2) continue;
          const z = LOT(i);
          const kind = i === 3 && s > 0 ? 'playground' : i === 3 && s < 0 ? 'shop' : 'house';
          lots.push({ s, i, z, kind });
        }
        const perm = layout.shuffle(lots.filter((l) => l.kind === 'house').map((l) => l.i));   // when the layout moves, houses swap lots
        for (const lot of lots) {
          const lr = rngOf('lot', m.layoutSeed, lot.s, lot.i);
          if (lot.kind === 'playground') { playground(w, m, r, lot.z); continue; }
          if (lot.kind === 'shop') { cornerShop(w, m, r, lot.z, dusk); continue; }
          const isHome = lot.s === home.side && lot.i === home.lot;
          if (!isHome && m.missing && lr() < m.missing) { emptyLot(w, m, lot.s, lot.z); continue; }
          const strange = transform ? clamp((lot.z + 65) / 130, 0, 1) * transform : 0;
          const style = isHome ? { c: 0xf0e2b6, roof: 0x6a3f3a, two: true, garage: false, chimney: true, home: true }
            : repeated && !isHome ? repeated
            : { c: PAL[(lr.int(0, PAL.length - 1) + (m.shuffled ? perm[lot.i % perm.length] : 0)) % PAL.length], roof: lr.pick(ROOF), two: lr.chance(0.45), garage: lr.chance(0.5), chimney: lr.chance(0.4) };
          house(w, m, lr, lot.s, lot.z, style, strange, dusk, S, isHome);
        }
        // copies of the near ends past the far ends, so a looping street has no seam (visual only)
        if (loopZ && !w.mini) {
          const ghost = ds.build.makeWorld({ name: 'suburb-loop', mini: true, parent: w.root, m, rng: w.rng });
          for (const lot of lots) {
            if (lot.kind !== 'house') continue;
            const lr = rngOf('lot', m.layoutSeed, lot.s, lot.i);
            if (m.missing && lr() < m.missing) continue;
            const style = repeated || { c: PAL[lr.int(0, PAL.length - 1)], roof: lr.pick(ROOF), two: lr.chance(0.45), garage: lr.chance(0.5), chimney: lr.chance(0.4) };
            for (const dz of [130, -130]) if ((dz > 0 && lot.z < -20) || (dz < 0 && lot.z > 20)) house(ghost, m, lr, lot.s, lot.z + dz, style, 0, dusk, S, false);
          }
          ghost.floor(-66, 66, 66, 110, 0, P.ground(ghost, m, { kind: 'grass', paint: { c: 0x5c7c44 }, tile: 4 }));
          ghost.floor(-66, -110, 66, -66, 0, P.ground(ghost, m, { kind: 'grass', paint: { c: 0x5c7c44 }, tile: 4 }));
          ghost.floor(-3.5, 66, 3.5, 110, 0.05, asphalt); ghost.floor(-3.5, -110, 3.5, -66, 0.05, asphalt);
          for (const s of [-1, 1]) { ghost.box(s * 4.5, 0, 88, 2, 0.12, 44, walkMat); ghost.box(s * 4.5, 0, -88, 2, 0.12, 44, walkMat); }
          ghost.finish();
        }
        // far rows of houses beyond the fences: roofs in the haze, the neighbourhood goes on
        const far = w.col(dusk ? 0x5a4a60 : 0x8a9aa8), farRoof = w.col(dusk ? 0x3a2e40 : 0x6a7078);
        for (const s of [-1, 1]) for (let z = -62; z <= 62; z += 11) for (const x of [34, 48, 61]) {
          if (z > -40 && z < -24) continue;
          const fr = rngOf('far', s, z, x, m.layoutSeed);
          if (m.missing && fr() < m.missing) continue;
          const h = fr.range(3, 6);
          w.box(s * x, 0, z, 7, h, 8, far, { solid: false });
          w.prism(s * x, h, z, 7.6, 2.2, 8.6, farRoof, { axis: 'z' });
          if (dusk && fr.chance(0.4)) w.plane(s * (x - 3.52), 1.2, z + fr.range(-2, 2), 0.9, 0.9, w.glow(0xffd080), { ry: -s * Math.PI / 2 });
        }
        // ---- poles, wires and lamps
        const poles = [];
        for (let z = -60; z <= 60; z += 20) { P.pole(w, 6.4, z, 8); poles.push([6.4, 7.6, z]); }
        P.wires(w, poles, 0x1a1418);
        let lit = 0;
        for (let z = -52; z <= 60; z += 26) for (const s of [-1, 1]) {
          const on = dusk && !(m.lightsOut);
          P.lamp(w, s * 5.2, z + (s > 0 ? 13 : 0), 4.6, on, -s);
          if (on && lit < 4 && Math.abs(z + 40) < 50) { w.light(s * 4.0, 4.0, z + (s > 0 ? 13 : 0), 0xffd8a0, 1.4, 14); lit++; }
        }
        // ---- the special things on the street
        fridgeOnCurb(w, m, -5.9, LOT(6) + 4);
        manhole(w, m, 0.6, LOT(8));
        carAt(w, m, r, 2.4, LOT(1) + 2, 0, 0xc84a4a);
        carAt(w, m, r, -2.4, LOT(7) - 3, Math.PI, 0x4a6ac8);
        if (r.chance(0.5)) carAt(w, m, r, 2.4, LOT(9), 0, 0xe0d8c0);
        sprinkler(w, m, 11, LOT(5) + 3);
        lostPoster(w, m, -6.25, LOT(4) + 0.5);
        shrine(w, m, 7.2, LOT(0) - 3);
        // the end of the cross street walks off into the haze
        for (const s of [-1, 1]) w.zone({ x0: s > 0 ? 58 : -70, x1: s > 0 ? 70 : -58, z0: -40, z1: -25 }, () => ds.director.link({ kind: 'edge', motifs: ['empty', 'travel', 'sky'], key: 'suburb:edge', label: 'walked off the end of the street' }));
        // the ends of the main street: loop, or lead out
        for (const s of [-1, 1]) w.zone({ x0: -5.5, x1: 5.5, z0: s > 0 ? 64.6 : -70, z1: s > 0 ? 70 : -64.6 }, () => {
          if (A.has('loopStreet')) ds.anomaly.loop(w, 0, -s * 129.2, 'loopStreet');
          else ds.director.link({ kind: 'edge', motifs: ['empty', 'travel', 'home'], key: 'suburb:end', label: 'followed the street to its end' });
        });
        // ---- anchors
        w.anchor('start', 0.8, 0, -47, 0, ['spawn']);
        w.anchor('cross', 12, 0, -32, -Math.PI / 2, ['spawn', 'vehicle']);
        w.anchor('sky', 0, 18, 6, 0, ['sky']);
        w.anchor('park', 14, 0, LOT(3) - 2, Math.PI, ['spawn', 'photo']);
        w.anchor('window', home.side * 7, 0, LOT(home.lot) + 6, home.side > 0 ? -Math.PI / 2 : Math.PI / 2, ['window']);
        w.anchor('door', home.side * 7.2, 0, LOT(home.lot), home.side > 0 ? -Math.PI / 2 : Math.PI / 2, ['door', 'home']);
        w.anchor('far', -0.8, 0, 40, Math.PI, ['spawn', 'water', 'sleep']);
        // where beings walk and stand
        w.walk([[4.5, -60], [4.5, 60]], ['sidewalk']);
        w.walk([[-4.5, 60], [-4.5, -60]], ['sidewalk']);
        w.walk([[-40, -32.5], [40, -32.5]], ['street']);
        for (const [n, x, z, yaw, tags] of [['lampEnd', -5, 56, Math.PI, ['far', 'watch']], ['porch', home.side * 8.2, LOT(home.lot) - 1.4, 0, ['porch']],
          ['swing', 15.5, LOT(3) + 3, 0, ['play']], ['corner', -7, -27, 0, ['corner', 'point']], ['yard', -12, LOT(7) + 4, 0, ['yard', 'sleep']], ['road', 0, 22, Math.PI, ['road', 'watch']]]) w.anchor(n, x, 0, z, yaw, tags.concat('being'));
        // things that can change while unseen
        w.data.focus = [0, 1.5, 0];
      }
    });

    function house(w, m, r, s, z, st, strange, dusk, S, isHome) {
      const P = ds.env.P;
      const front = s * 9.5, depth = 7, cx = s * (9.5 + depth / 2);
      const hw = 8 + r.range(-0.6, 1.4);
      const H = (st.two ? 5.8 : 3.0) * S * (1 + strange * 1.6);
      const wall = w.mat('siding', { c: st.c });
      const tilt = strange > 0.4 ? r.range(-0.12, 0.12) * strange : 0;
      w.box(cx, 0, z, depth + 0.3, 0.45, hw + 0.3, w.mat('concrete', { c: 0x9a948a }), { solid: false });
      w.box(cx, 0, z, depth, H, hw, wall, { ry: tilt, surface: 'wood' });
      w.prism(cx, H, z, depth + 0.9, 2.3 * S * (1 + strange), hw + 0.8, w.mat('shingle', { c: st.roof }), { axis: 'z', ry: tilt });
      if (strange > 0.7) w.prism(cx, H + 2.1 * S * (1 + strange), z, depth * 0.6, 1.6, hw * 0.6, w.mat('shingle', { c: st.roof }), { axis: 'z' });
      if (st.chimney) w.box(cx + s * 1.2, H + 0.6, z + hw * 0.25, 0.7, 2.4 * S, 0.7, w.mat('brick', { c: 0x8a4a3a }), { solid: false });
      // the door, the porch, the path
      const doorZ = z + (r.chance(0.5) ? -1 : 1) * hw * 0.2;
      const doorY = strange > 0.5 ? strange * 2.4 : 0;
      const doorCol = isHome ? 0x7a3a2a : r.pick([0x7a3a2a, 0x2a4a6a, 0x3a5a3a, 0xe8e0d0, 0x6a2a4a, 0x1a1a1a]);
      const ry = -s * Math.PI / 2;
      const door = w.plane(front - s * 0.03, 0.2 + doorY, doorZ, 1.0 * S, 2.1 * S, w.mat('door', { c: doorCol, glass: dusk ? 0xffd890 : 0x8aa0b0 }), { ry, dyn: true });
      w.box(front - s * 0.6, 0, doorZ, 1.2, 0.22, 1.6, w.mat('concrete', { c: 0xa8a298 }));
      w.box(front - s * 1.25, 0, doorZ, 0.6, 0.11, 1.6, w.mat('concrete', { c: 0xa8a298 }));
      w.box(front - s * 0.8, 2.55 * S, doorZ, 1.6, 0.12, 2.2, w.mat('wood', { c: 0xe8e0d0 }), { solid: false });
      for (const dz of [-0.95, 0.95]) w.box(front - s * 1.5, 0.22, doorZ + dz, 0.12, 2.35 * S, 0.12, w.col(0xe8e0d0), { solid: false });
      if (dusk) { w.box(front - s * 0.12, 2.35 * S, doorZ + 0.75, 0.16, 0.22, 0.16, w.glow(0xffe0a0), { solid: false }); }
      w.floor(Math.min(s * 5.5, front - s * 1.55), doorZ - 0.6, Math.max(s * 5.5, front - s * 1.55), doorZ + 0.6, 0.06, w.mat('concrete', { c: 0xb0aa9e, seams: true }));
      ds.anomaly.door(w, door, { key: isHome ? 'suburb:homedoor' : 'suburb:door', motifs: isHome ? ['home', 'childhood', 'door', 'warm'] : ['door', 'home'], kind: isHome ? 'home' : 'door', label: isHome ? 'opened the door of the house that is always there' : 'opened a front door' });
      // windows
      const floors = st.two ? 2 : 1;
      for (let f = 0; f < floors; f++) for (const dz of [-hw * 0.32, hw * 0.32]) {
        if (f === 0 && Math.abs(z + dz - doorZ) < 1.4) continue;
        const litW = dusk && r.chance(isHome ? 0.9 : 0.5) && !(m.lightsOut);
        const tv = litW && r.chance(0.18);
        const y = (0.95 + f * 2.8) * S * (1 + strange * 0.6);
        const wm = w.mat('window', { lit: litW, curtain: r.pick([0xe8b0b0, 0xf0e0b0, 0xb0c8e8, 0]), figure: litW && r.chance(0.12) });
        const win = w.plane(front - s * 0.03, y, z + dz, 1.3 * S, 1.3 * S, tv ? w.glow(0x6a88ff) : litW ? ds.look.mat(wm.map, 0xffffff, { glow: true }) : wm, { ry, dyn: tv || (litW && m.anoms.has('windowEntry')) });
        if (tv && win) { const base = new T.Color(0x6a88ff); w.each((dt, t) => { const k = 0.6 + 0.4 * Math.sin(t * 7 + z) * Math.sin(t * 3.1 + s); win.material = win.material; win.material.color && win.material.color.setRGB(base.r * k, base.g * k, base.b * (0.8 + k * 0.3)); }); }
        if (win && litW && m.anoms.has('windowEntry') && f === 0) ds.anomaly.windowEntry(w, win, { key: 'suburb:window', motifs: ['window', 'warm', 'home'] });
      }
      // side windows
      for (const e of [-1, 1]) if (r.chance(0.6)) w.plane(cx, 1.0 * S, z + e * (hw / 2 + 0.03), 1.1, 1.1, w.mat('window', { lit: dusk && r.chance(0.3) }), { ry: e > 0 ? 0 : Math.PI });
      // a garage beside it
      if (st.garage) {
        const gz = z + (doorZ > z ? -1 : 1) * (hw / 2 + 2.2);
        if (Math.abs(gz - z) < 6.5) {
          w.box(s * (9.5 + 3.2), 0, gz, 6.4, 2.7 * S, 4.2, wall);
          w.prism(s * (9.5 + 3.2), 2.7 * S, gz, 6.8, 1.2, 4.6, w.mat('shingle', { c: st.roof }), { axis: 'x' });
          w.plane(front + s * 0.05 - s * 0.08, 0.05, gz, 3.4, 2.2, w.mat('stripes', { a: 0xd8d4cc, b: 0xbcb8b0, n: 8 }), { ry });
          w.floor(Math.min(s * 5.5, front), gz - 1.8, Math.max(s * 5.5, front), gz + 1.8, 0.05, w.mat('concrete', { c: 0x9e988e }));
        }
      }
      // the yard: a tree or two, hedges along the sides, a mailbox
      if (r.chance(0.75)) P.tree(w, s * (6.8 + r.range(0, 1.6)), z + r.range(-4.5, 4.5), r.range(0.8, 1.2), r);
      if (r.chance(0.5)) P.tree(w, s * r.range(18, 22), z + r.range(-4, 4), r.range(1, 1.4), r);
      const hedge = w.mat('leaves', { c: 0x3a5a32 });
      if (r.chance(0.6)) w.box(s * 14.5, 0, z - 6.3, 17, 1.05, 0.7, hedge);
      w.cyl(s * 5.9, 0, doorZ + 1.1, 0.05, 1.0, w.col(0x5a4a3a), { seg: 4 });
      const mb = w.box(s * 5.9, 1.0, doorZ + 1.1, 0.5, 0.32, 0.28, w.mat('metal', { c: r.pick([0x2a3a6a, 0xd8d8d0, 0x8a2a2a]) }), { dyn: true, solid: false });
      if (mb) ds.anomaly.mailbox(w, mb, { key: 'suburb:mailbox' });
    }
    function emptyLot(w, m, s, z) {
      w.floor(s * 8, z - 6, s * 22, z + 6, 0.04, w.mat('sand', { c: 0x7a6a52 }, { texOpts: { tile: 4 } }));
      w.box(s * 13, 0, z, 7, 0.25, 8, w.mat('concrete', { c: 0x8a847a }));
    }
    function cornerShop(w, m, r, z, dusk) {
      const s = -1, x0 = 7, x1 = 21;
      const wall = w.mat('stucco', { c: 0xe8e2d0 });
      w.wall(-x0, z - 6, -x0, z + 6, 0, 3.6, 0.25, wall, [{ at: 4, w: 1.6 }, { at: 8.5, w: 4, y0: 0.6, y1: 2.6 }]);
      w.wall(-x1, z - 6, -x1, z + 6, 0, 3.6, 0.25, wall);
      w.wall(-x1, z - 6, -x0, z - 6, 0, 3.6, 0.25, wall);
      w.wall(-x1, z + 6, -x0, z + 6, 0, 3.6, 0.25, wall);
      w.floor(-x1, z - 6, -x0, z + 6, 3.6, w.col(0xd8d4c8), { ceiling: true });
      w.box(-(x0 + x1) / 2, 3.6, z, 14.4, 0.3, 12.4, w.col(0x8a8478), { solid: false });
      w.floor(-x1, z - 6, -x0, z + 6, 0.05, w.mat('tile', { c: 0xe8e8e0, alt: 0xc8d8e0, n: 4 }), { tile: 1 });
      w.sign(-x0 + 0.2, 2.8, z, 7, 0.7, 'MOONLIGHT MART', { ry: Math.PI / 2, bg: '#f4e8c8', fg: '#d83a5a', border: '#3a6ad8', glow: true });
      w.plane(-x0 + 0.06, 0.6, z + 2.5, 4, 2, ds.look.mat(ds.look.tex('window', { lit: true, glass: 0xfff2c0 }, { size: 64 }), 0xffffff, { glow: true }), { ry: Math.PI / 2 });
      // shelves inside
      for (const dz of [-3, 0, 3]) { w.box(-14, 0, z + dz, 5, 1.5, 0.6, w.mat('metal', { c: 0xd8d8d0 })); for (let k = 0; k < 10; k++) w.box(-16.2 + k * 0.45, 0.6 + (k % 3) * 0.32, z + dz + 0.32, 0.32, 0.26, 0.08, w.col([0xd83a3a, 0x3a8ad8, 0xf0c030, 0x3ac87a][k % 4]), { solid: false }); }
      w.box(-9, 0, z - 4.5, 2.5, 1.0, 1, w.mat('wood', { c: 0xa87a50 }));
      if (dusk) w.light(-12, 3.1, z, 0xf0f8ff, 1.1, 10);
      // a cold cabinet inside: another refrigerator
      const fr = w.box(-20.4, 0, z + 3, 0.8, 2.1, 2.4, w.mat('metal', { c: 0xe8f0f4 }), { dyn: true });
      if (fr) w.touch(fr, { key: 'suburb:cooler', verb: 'open', motifs: ['cold', 'light', 'shop'], use: () => ds.director.link({ kind: 'cold', motifs: ['cold'], key: 'suburb:cooler', label: 'opened the drinks cabinet' }) });
      // outside: the vending machine and the phone booth
      const vm = ds.env.P.vending(w, -x0 + 1.2, z - 5.2, Math.PI / 2, 0x2a6ad8, 'NIGHT\nSODA');
      w.touch(vm, { key: 'suburb:vending', verb: 'touch', motifs: ['machine', 'light', 'shop'], use: () => { ds.audio.play('thud', { at: vm.position }); ds.director.link({ kind: 'thing', motifs: ['machine', 'light', 'shop'], key: 'suburb:vending', delay: 1.2, label: 'bought something from a machine' }); } });
      ds.anomaly.phoneBooth(w, -6.6, z + 7.2, { key: 'suburb:phone' });
    }
    function playground(w, m, r, z) {
      const x = 15;
      w.floor(8, z - 6, 22, z + 6, 0.04, w.mat('sand', { c: m.weather === 'snow' ? 0xe8ecf4 : 0xd8c49a }, { texOpts: { tile: 3 } }));
      const red = w.mat('metal', { c: 0xd84a3a }), blue = w.mat('metal', { c: 0x3a6ad8 }), yel = w.col(0xf0c838);
      // swing set: an A-frame, a beam, two seats on chains (one moves by itself)
      for (const dz of [-2.2, 2.2]) { w.box(x - 0.6, 0, z + dz, 0.1, 2.6, 0.1, red, { rz: 0.22, solid: false }); w.box(x + 0.6, 0, z + dz, 0.1, 2.6, 0.1, red, { rz: -0.22, solid: false }); }
      w.box(x, 2.45, z, 0.12, 0.12, 4.6, red, { solid: false });
      const seats = [];
      for (const dz of [-1, 1]) {
        const pivot = new T.Group(); pivot.position.set(x, 2.45, z + dz); w.add(pivot);
        const seat = new T.Mesh(new T.BoxGeometry(0.45, 0.05, 0.25), yel); seat.position.y = -1.95; pivot.add(seat);
        const chain = new T.Mesh(new T.BoxGeometry(0.02, 1.95, 0.02), w.col(0x8a8a8a)); chain.position.y = -0.97; pivot.add(chain);
        seats.push(pivot);
      }
      w.each((dt, t) => { seats[0].rotation.z = Math.sin(t * 1.4) * 0.45; seats[1].rotation.z = Math.sin(t * 0.3) * 0.04; });
      w.touch({ at: [x, 0.2, z - 1], size: [1, 1, 1] }, { key: 'suburb:swing', verb: 'sit', motifs: ['sky', 'childhood', 'fall'], use: () => ds.director.link({ kind: 'fall', motifs: ['sky', 'childhood', 'fall'], key: 'suburb:swing', label: 'swung too high' }) });
      // slide
      w.box(x + 3, 0, z + 4.4, 1.6, 0.1, 1.2, blue, { solid: false });
      w.stairs(x + 3, 0, z + 3.2, 0.7, 1.9, 1.2, '+z', w.col(0xd8d4c8));
      w.box(x + 3, 1.9, z + 4.4, 1.0, 0.1, 1.0, blue);
      w.box(x + 3, 0.9, z + 6.2, 0.8, 0.08, 2.8, w.mat('metal', { c: 0xc8ccd4 }), { rx: -0.6, solid: false });
      // a roundabout and a spring rider shaped like a dog
      const ra = w.cyl(x - 4, 0, z - 3.5, 1.3, 0.25, w.mat('stripes', { a: 0xf0c838, b: 0xd84a3a, n: 8, v: true }), { seg: 10, dyn: true, solid: true });
      w.each((dt) => { if (ra) ra.rotation.y += dt * 0.25; });
      const rider = w.box(x - 4.5, 0.4, z + 3.5, 0.4, 0.4, 0.9, w.col(0xe8c070), { dyn: true, solid: false });
      if (rider) { const head = new T.Mesh(new T.BoxGeometry(0.35, 0.35, 0.35), w.col(0xe8c070)); head.position.set(0, 0.3, 0.45); rider.add(head); w.each((dt, t) => { rider.rotation.x = Math.sin(t * 2.2) * 0.08; });
        w.touch(rider, { key: 'suburb:rider', verb: 'touch', motifs: ['dog', 'childhood', 'toy'], use: () => ds.director.link({ kind: 'thing', motifs: ['dog', 'childhood', 'toy'], key: 'suburb:rider', label: 'rode the spring dog' }) }); }
      ds.env.P.bench(w, x + 5.5, z - 4.5, 0);
    }
    function fridgeOnCurb(w, m, x, z) {
      const f = w.box(x, 0, z, 0.8, 1.75, 0.75, w.mat('metal', { c: m.age > 0.3 ? 0xc8c0a8 : 0xf0efe8 }), { dyn: true, ry: Math.PI / 2 });
      if (!f) return;
      w.box(x, 0, z + 1.2, 0.6, 0.9, 0.6, w.mat('metal', { c: 0x3a4a3a }));
      w.touch(f, { key: 'suburb:fridge', verb: 'open', motifs: ['cold', 'home', 'food'], use: () => { ds.audio.play('creak', { at: f.position }); ds.director.link({ kind: 'cold', motifs: ['cold', 'food'], key: 'suburb:fridge', delay: 0.6, label: 'climbed into the refrigerator left on the curb' }); } });
    }
    function manhole(w, m, x, z) {
      const lid = w.cyl(x, 0.02, z, 0.6, 0.03, w.mat('metal', { c: 0x4a4a50, rivets: true }), { seg: 12, dyn: true });
      if (lid) w.touch(lid, { key: 'suburb:manhole', verb: 'look', bump: true, reach: 0.9, motifs: ['fall', 'water', 'night'], use: () => ds.director.link({ kind: 'fall', motifs: ['fall', 'water', 'night'], key: 'suburb:manhole', label: 'fell through the manhole' }) });
    }
    function carAt(w, m, r, x, z, ry, color) {
      ds.env.P.car(w, x, z, ry, m.age > 0.5 ? 0x8a7a68 : color, r);
      w.touch({ at: [x, 0, z], size: [2, 1.5, 4.4] }, { key: 'suburb:car', verb: 'get in', motifs: ['travel', 'machine'], use: () => ds.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'suburb:car', label: 'got into a parked car' }) });
    }
    function sprinkler(w, m, x, z) {
      if (m.weather === 'snow') return;
      const head = w.cyl(x, 0, z, 0.08, 0.2, w.col(0x3a8a4a), { dyn: true });
      const spray = new T.Mesh(new T.ConeGeometry(1.8, 1.2, 10, 1, true), ds.look.mat(null, 0xd0e8ff, { transparent: true, opacity: 0.25, double: true }));
      spray.position.set(x, 0.7, z); spray.rotation.x = Math.PI; w.add(spray);
      w.each((dt, t) => { spray.rotation.y = t * 2; spray.scale.setScalar(0.8 + Math.sin(t * 3) * 0.1); });
      if (head) w.touch(spray, { key: 'suburb:sprinkler', verb: 'walk through', bump: true, reach: 1.2, motifs: ['water', 'childhood', 'warm'], use: () => ds.director.link({ kind: 'thing', motifs: ['water', 'childhood'], key: 'suburb:sprinkler', label: 'ran through the sprinkler' }) });
    }
    function lostPoster(w, m, x, z) {
      const photo = ds.director.photoFor('suburb');
      const card = new T.Mesh(new T.PlaneGeometry(0.6, 0.8), ds.look.mat(ds.look.textTex('LOST', { bg: '#f4f0e0', fg: '#1a1a1a', w: 64, h: 80, size: 16 }), 0xffffff, {}));
      card.position.set(x + 0.14, 1.6, z); card.rotation.y = Math.PI / 2; w.add(card);
      if (!photo) return;
      const pic = new T.Mesh(new T.PlaneGeometry(0.5, 0.38), ds.look.mat(photo.tex, 0xffffff, { glow: true }));
      pic.position.set(x + 0.15, 1.52, z); pic.rotation.y = Math.PI / 2; w.add(pic);
      w.touch(pic, { key: 'suburb:poster', verb: 'look closer', gaze: 1.2, reach: 2.2, motifs: ['photo', 'dog'], use: () => ds.director.link({ kind: 'photo', photo, motifs: ['photo'], key: 'suburb:poster', label: 'looked too long at the photograph on the poster' }) });
    }
    function shrine(w, m, x, z) {
      const stone = w.mat('concrete', { c: 0x8a8a80 });
      w.box(x, 0, z, 0.9, 0.5, 0.9, stone);
      w.box(x, 0.5, z, 0.5, 0.75, 0.4, stone);
      w.blob(x, 1.45, z, 0.28, stone, { detail: 1 });
      const bib = w.box(x, 0.98, z + 0.08, 0.52, 0.26, 0.4, w.col(0xc83a3a), { solid: false, dyn: true });
      if (bib) w.touch(bib, { key: 'suburb:shrine', verb: 'bow', gaze: 2.5, reach: 2.5, motifs: ['sleep', 'eye', 'red', 'childhood'], use: () => { ds.audio.play('touch', {}); ds.director.link({ kind: 'thing', motifs: ['sleep', 'red', 'eye'], key: 'suburb:shrine', delay: 1.5, label: 'bowed to the small stone figure' }); } });
    }
    return {};
  });

  /* ================================================================ PLACE: the shopping mall
     A long two-storey concourse under a skylight: pastel tiles, teal and pink columns, a fountain, palms in planters,
     a carousel, a food court, a big hanging clock, escalators to the upper gallery, and shops on both sides with neon
     names. Nobody is shopping. Each shop is a door into something: a cold-storage shop full of refrigerators, a TV shop
     whose screens show places you have been, a pet shop, a travel agent, a shop that sells beds.
     Anomalies it offers: the concourse that comes round again, the escalator that does not arrive, mannequins that
     move when unwatched, a photo booth that is bigger inside, stairs to somewhere else. */
  DS.module('mall', (ds) => {
    const SHOPS = [
      { name: 'TOYLAND MOON', c: 0xf0c838, glow: 0xff5a8a, kind: 'toys', motifs: ['toy', 'childhood', 'shop'] },
      { name: 'COLD STORAGE', c: 0xa8e0f0, glow: 0x6ad8ff, kind: 'fridges', motifs: ['cold', 'machine', 'food'] },
      { name: 'CHANNEL 9', c: 0x8a7ad8, glow: 0xb0ffb0, kind: 'tvs', motifs: ['machine', 'photo', 'light'] },
      { name: 'GOOD DOG PETS', c: 0xf0a868, glow: 0xffe070, kind: 'pets', motifs: ['dog', 'home', 'warm'] },
      { name: 'LOOKING GLASS', c: 0xd8d8e8, glow: 0xffffff, kind: 'mirrors', motifs: ['mirror', 'glass', 'eye'] },
      { name: 'FAR AWAY TRAVEL', c: 0x68c8a8, glow: 0xffb050, kind: 'travel', motifs: ['travel', 'water', 'photo'] },
      { name: 'SOFT NIGHTS', c: 0xb8a0d8, glow: 0xa0a0ff, kind: 'beds', motifs: ['sleep', 'home', 'warm'] },
      { name: 'STEP LIGHTLY', c: 0xf0b8c8, glow: 0xff70b0, kind: 'clothes', motifs: ['crowd', 'shop'] },
      { name: 'RECORD MOON', c: 0x3a3a5a, glow: 0xff8040, kind: 'music', motifs: ['music', 'night'] },
      { name: 'BLUE LAGOON', c: 0x4a8ad8, glow: 0x40e0ff, kind: 'aquarium', motifs: ['water', 'ocean', 'light'] },
      { name: 'MEMORY LANE PHOTO', c: 0xf8e8d0, glow: 0xff6060, kind: 'photo', motifs: ['photo', 'childhood'] },
      { name: 'ROSE & SONS', c: 0xd86a7a, glow: 0xffa0b0, kind: 'clothes', motifs: ['red', 'crowd'] }
    ];
    ds.env.define({
      id: 'mall', name: 'a shopping mall with nobody in it', short: 'the mall', color: '#5ad8c8',
      motifs: { shop: 1, crowd: 0.6, light: 0.8, glass: 0.6, food: 0.6, music: 0.6, toy: 0.5, stairs: 0.5, machine: 0.4, empty: 0.4, photo: 0.3, cold: 0.3 },
      base: { time: 'day' }, noTraits: ['snow', 'rain', 'ash', 'fog'],
      anomalies: ['loopConcourse', 'endlessEscalator', 'mannequins', 'biggerInside', 'stairsElsewhere'],
      sky: (m) => ds.env.weatherSky(ds.env.skyFor(m.time, { fog: [m.lightsOut ? 0x15141c : 0xe8d8f0, 20, 120], hemi: m.lightsOut ? [0x5a5a8a, 0x1a1a24, 0.45] : [0xfff4ff, 0xb0a0b8, 1.25], light: [0xffffff, 0.5] }), m),
      bed: (m) => {
        const L = [{ type: 'hum', f: 60, k: 0.5 }, { type: 'fountain', at: [0, 1, 0], range: 30, k: 0.6 }, { type: 'distant', sounds: ['mallchime', 'mallchime', 'icecream'], k: 0.5 }];
        if (!m.missing && !m.lightsOut) L.push({ type: 'crowd', k: 0.22 });
        if (m.lightsOut) L.push({ type: 'drone', notes: [33, 40, 45], k: 0.25 });
        return L;
      },
      music: (m, r) => ({ inst: r.pick(['epiano', 'marimba', 'flute']), tempo: 2.2, harmony: true, bass: true, k: 0.45, density: 0.8, transpose: r.pick([0, 5, -3]) }),
      build(w, m, r) {
        const S = m.scale || 1, A = m.anoms;
        const H = 11 * S, UP = 5.2 * S, ZL = 60;
        const dark = !!m.lightsOut;
        const tile = w.mat('tile', { c: 0xf4e8e0, alt: r.pick([0xf0b8c8, 0xa8e0d8, 0xd8c8f0]), g: 0xd8ccc4, n: 4 }, { texOpts: { tile: 2 } });
        w.floor(-20, -ZL, 20, ZL, 0.02, tile);
        const wallMat = w.mat('plaster', { c: 0xf4ecf0 });
        // the end walls, with glass doors out (or open, if the concourse loops)
        const loop = A.has('loopConcourse');
        for (const s of [-1, 1]) {
          if (!loop) {
            w.wall(-20, s * ZL, 20, s * ZL, 0, H, 0.4, wallMat, [{ at: 20, w: 4, y1: 3 }]);
            const gd = w.plane(0, 0, s * (ZL - 0.25), 3.8, 2.9, ds.look.mat(null, 0xbfe8f0, { transparent: true, opacity: 0.45, double: true }), { ry: s > 0 ? Math.PI : 0, dyn: true });
            ds.anomaly.door(w, gd, { key: 'mall:exit', motifs: ['door', 'travel', 'light'], kind: 'door', label: 'went out through the glass doors' });
            w.sign(0, 3.3, s * (ZL - 0.25), 3, 0.5, 'EXIT', { ry: s > 0 ? Math.PI : 0, bg: '#1a3a1a', fg: '#60ff80', glow: true });
          } else w.zone({ x0: -20, x1: 20, z0: s > 0 ? ZL - 2 : -ZL - 10, z1: s > 0 ? ZL + 10 : -ZL + 2 }, () => ds.anomaly.loop(w, 0, -s * (ZL * 2 - 6), 'loopConcourse'));
        }
        // shops on both sides, ground floor and upper gallery
        const lr = rngOf('mall-layout', m.layoutSeed);
        const order = lr.shuffle(SHOPS.map((x, i) => i));
        let n = 0;
        const shopsAt = (ww, offZ) => {
          for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
            const z = -50 + i * 10 + offZ;
            const shop = SHOPS[order[(n++) % SHOPS.length]];
            const closed = lr.chance(0.18 + (m.missing || 0) * 0.6);
            store(ww, m, lr, s, z, 0, shop, closed, dark, S);
            if (lr.chance(0.75)) store(ww, m, lr, s, z, UP, SHOPS[order[(n + 5) % SHOPS.length]], lr.chance(0.4), dark, S, true);
          }
        };
        shopsAt(w, 0);
        if (loop && !w.mini) {   // copies of each end past the other end, for a seamless loop
          const ghost = ds.build.makeWorld({ name: 'mall-loop', mini: true, parent: w.root, m, rng: w.rng });
          const save = n;
          for (const off of [ZL * 2 - 6, -(ZL * 2 - 6)]) { n = save; shopsAt(ghost, off); ghost.floor(-20, -ZL + off, 20, ZL + off, 0.02, tile); }
          ghost.finish();
        }
        // columns and the upper gallery (a walkway each side, with railings), and its ceiling
        const colMat = w.mat('stripes', { a: 0x5ac8c0, b: 0x48b0a8, n: 2, v: true });
        const pink = w.col(0xf08ab0);
        for (const s of [-1, 1]) {
          w.box(s * 10, UP - 0.3, 0, 4, 0.3, ZL * 2, w.mat('tile', { c: 0xf0e4dc, alt: 0xe0d0c8, n: 2 }), { solid: true });
          const gap = s < 0 ? [6.6, 9.4] : [20.6, 23.4];   // where the escalator arrives
          for (const [za, zb] of [[-ZL, gap[0]], [gap[1], ZL]]) {
            w.box(s * 8.05, UP, (za + zb) / 2, 0.1, 1.05, zb - za, ds.look.mat(null, 0xc8f0f0, { transparent: true, opacity: 0.35, double: true }), { solid: true });
            w.box(s * 8.05, UP + 1.0, (za + zb) / 2, 0.18, 0.1, zb - za, w.mat('metal', { c: 0xe8e8f0 }), { solid: false });
          }
          w.box(s * 10, UP - 0.75, 0, 4, 0.45, ZL * 2, pink, { solid: false });
          for (let z = -55; z <= 55; z += 10) w.cyl(s * 8.1, 0, z, 0.35, H, colMat, { seg: 10, solid: true });
        }
        // the skylight: a glass roof on beams, the sky beyond
        for (let z = -ZL; z <= ZL; z += 6) w.box(0, H, z, 16, 0.25, 0.3, w.col(0xe8e8f0), { solid: false });
        for (const x of [-4, 0, 4]) w.box(x, H, 0, 0.25, 0.25, ZL * 2, w.col(0xe8e8f0), { solid: false });
        w.plane(0, H + 0.05, 0, 16, ZL * 2, ds.look.mat(null, dark ? 0x101020 : 0xd8f0ff, { transparent: true, opacity: dark ? 0.85 : 0.18, double: true }), { flat: true, dyn: true });
        for (const s of [-1, 1]) w.box(s * 14, H, 0, 12, 0.4, ZL * 2, w.mat('plaster', { c: 0xe8dce8 }), { solid: false });
        for (const s of [-1, 1]) w.box(s * 20.2, 0, 0, 0.4, H, ZL * 2, wallMat);
        // escalators up to the gallery
        escalator(w, m, -6, -6, UP, S, A.has('endlessEscalator'));
        escalator(w, m, 6, 8, UP, S, false, true);
        // the fountain, planters, benches
        fountain(w, m, 0, 0, dark);
        for (const z of [-24, 24, -44, 44]) { planter(w, m, -4, z); planter(w, m, 4, z); }
        for (const z of [-15, 15, 36]) { ds.env.P.bench(w, -3.2, z, Math.PI / 2); ds.env.P.bench(w, 3.2, z, -Math.PI / 2); }
        carousel(w, m, 0, 30, dark);
        foodCourt(w, m, r, 0, -34);
        // the clock, the directory, the pay phones
        const clk = w.cyl(0, H - 3.6, 14, 1.3, 0.25, w.col(0xf8f0e0), { rx: Math.PI / 2, seg: 16, dyn: true });
        if (clk) { const hand = new T.Mesh(new T.BoxGeometry(0.06, 1, 0.05), w.col(0x2a2a2a)); hand.position.set(0, 0.16, 0.4); hand.rotation.x = -Math.PI / 2; hand.geometry.translate(0, 0.45, 0); clk.add(hand); w.each((dt, t) => { hand.rotation.y = -t * (m.anoms.has('timeSkip') ? 2 : 0.05); }); w.touch(clk, { key: 'mall:clock', verb: 'watch', gaze: 3, reach: 9, motifs: ['eye', 'night'], use: () => { ds.director.D.left += 40; ds.director.note('clock'); ds.audio.play('chime', {}); } }); }
        w.box(0, H - 3.2, 14, 0.06, 3.2, 0.06, w.col(0x8a8a8a), { solid: false });
        w.sign(-6.5, 0.3, 40, 1.6, 2.2, 'YOU ARE\nHERE\n·', { bg: '#2a2a5a', fg: '#ffe080', w: 96, h: 128, ry: Math.PI / 2 });
        w.box(-6.6, 0, 40, 0.15, 2.6, 1.7, w.col(0x2a2a3a));
        ds.anomaly.phoneBooth(w, 6.6, -48, { key: 'mall:phone' });
        // a photo booth, bigger inside; a staircase door
        photoBooth(w, m, r, -6.8, 50, A.has('biggerInside'));
        if (A.has('stairsElsewhere')) stairDoor(w, m, 7.0, 52);
        // light
        if (!dark) { w.light(0, 8, -20, 0xfff0f8, 1.0, 30); w.light(0, 8, 20, 0xf0f8ff, 1.0, 30); }
        else { for (const z of [-40, 0, 40]) w.box(0, 3.4, z, 0.4, 0.2, 0.2, w.glow(0x40ff60), { solid: false }); w.light(0, 3, 0, 0x60ff80, 0.6, 18); }
        if (m.flooded) { const water = w.plane(0, m.flooded * 1.2, 0, 40, ZL * 2, ds.look.mat(ds.look.tex('water', { c: 0x4a8ab8 }), 0xffffff, { transparent: true, opacity: 0.6 }), { flat: true, dyn: true, tileUV: true }); if (water) w.each((dt, t) => { water.material.map.offset.set(t * 0.02, t * 0.013); }); }
        if (A.has('mannequins')) mannequins(w, m, r);
        // anchors and walks
        w.anchor('start', 0, 0, -52, 0, ['spawn', 'door']);
        w.anchor('fountain', 0, 0, -6, 0, ['spawn', 'water']);
        w.anchor('upper', -10, UP, 20, Math.PI, ['spawn', 'stairs']);
        w.anchor('food', 2, 0, -30, Math.PI, ['spawn', 'being']);
        w.anchor('carousel', -3, 0, 26, Math.PI, ['spawn', 'photo', 'being', 'play']);
        w.anchor('sky', 0, 9, -10, 0, ['sky']);
        w.anchor('elevator', 0, 0, 55, Math.PI, ['vehicle', 'spawn']);
        w.anchor('far', 0, 0, 56, Math.PI, ['far', 'watch', 'being']);
        w.anchor('gallery', 10, UP, -40, 0, ['being', 'watch', 'point']);
        w.anchor('bench', -3.2, 0, 15, 0, ['sleep', 'being']);
        w.walk([[-5, -55], [-5, 55]]); w.walk([[5, 55], [5, -55]]); w.walk([[-10, -50], [-10, 50]]);
      }
    });

    function store(w, m, r, s, z, y, shop, closed, dark, S, upper) {
      const xF = s * (upper ? 12 : 8.6), xB = s * 19.8, W = 9.6;
      const front = Math.abs(xF);
      const h = upper ? 4.6 * S : 4.4 * S;
      const wallC = w.mat('plaster', { c: shop.c });
      // partition walls between shops, the back wall
      for (const e of [-1, 1]) w.box((xF + xB) / 2, y, z + e * W / 2, Math.abs(xB - xF), h, 0.2, w.mat('plaster', { c: 0xece4ec }));
      w.box(xB - s * 0.1, y, z, 0.2, h, W, wallC);
      w.floor(Math.min(xF, xB), z - W / 2, Math.max(xF, xB), z + W / 2, y + 0.04, w.mat('carpet', { c: closed ? 0x5a5a68 : shop.c, p: 0xffffff }));
      w.floor(Math.min(xF, xB), z - W / 2, Math.max(xF, xB), z + W / 2, y + h, w.col(0xf0f0f4), { ceiling: true });
      // the sign over the front
      w.box(xF + s * 0.1, y + h, z, 0.3, 1.1, W, w.col(0x2a2838), { solid: false });
      w.sign(xF - s * 0.07, y + h + 0.12, z, W * 0.82, 0.85, shop.name, { ry: -s * Math.PI / 2, bg: '#1a1828', fg: dark ? '#3a3848' : '#' + shop.glow.toString(16).padStart(6, '0'), glow: !dark, w: 384, h: 48 });
      if (closed) {   // a shutter, half down or all the way
        const down = r.chance(0.5) ? h : h * 0.55;
        w.box(xF, y + h - down, z, 0.08, down, W - 0.2, w.mat('stripes', { a: 0xb0b0b8, b: 0x8a8a94, n: 16 }), { solid: down > h * 0.7 });
        if (down <= h * 0.7) w.collider(xF, y, z, 0.1, h, W);
        return;
      }
      // display windows either side of a wide doorway
      for (const e of [-1, 1]) w.box(xF, y, z + e * 3.2, 0.12, 0.6, 3.0, w.col(0xe8e8f0));
      for (const e of [-1, 1]) w.plane(xF, y + 0.6, z + e * 3.2, 3.0, h - 0.7, ds.look.mat(null, 0xd8f4ff, { transparent: true, opacity: 0.22, double: true }), { ry: Math.PI / 2, dyn: true });
      for (const e of [-1, 1]) w.collider(xF, y, z + e * 3.2, 0.15, h, 3.0);
      // what is inside
      const ix = s * (front + 5.6);
      const touchShop = (mesh, verb, kind, extra) => w.touch(mesh, Object.assign({ key: 'mall:' + shop.kind, verb, motifs: shop.motifs, use: () => ds.director.link(Object.assign({ kind: kind || 'thing', motifs: shop.motifs, key: 'mall:' + shop.kind, label: verb + ' in ' + shop.name }, extra || {})) }));
      if (shop.kind === 'fridges') {
        for (let k = -1; k <= 1; k++) { const f = w.box(xB - s * 0.6, y, z + k * 2.6, 0.9, 2.0, 1.1, w.mat('metal', { c: 0xf0f4f8 }), { dyn: true }); if (f) touchShop(f, 'open a refrigerator', 'cold'); }
        w.light(ix, y + 3, z, 0xc8f0ff, 0.7, 9);
      } else if (shop.kind === 'tvs') {
        for (let k = 0; k < 6; k++) {
          const tz = z - 3 + (k % 3) * 3, ty = y + 0.9 + Math.floor(k / 3) * 1.1;
          w.box(xB - s * 0.5, ty - 0.45, tz, 0.8, 0.9, 1.2, w.col(0x2a2626), { solid: false });
          const ph = ds.director.photoFor('mall', rngOf('tv', z, k));
          const scr = w.plane(xB - s * 0.92, ty - 0.35, tz, 1.0, 0.72, ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 9), 0xffffff, { glow: true }), { ry: -s * Math.PI / 2, dyn: true });
          if (scr) { if (ph) w.touch(scr, { key: 'mall:tv', verb: 'watch', gaze: 2, reach: 3.5, motifs: ['photo', 'machine'], use: () => { ds.anomaly.seen('tvOtherPlace'); ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'mall:tv', label: 'watched a television in ' + shop.name }); } }); else touchShop(scr, 'watch the static', 'phone'); }
        }
        w.box(xB - s * 0.5, y, z, 0.9, 0.45, 9, w.col(0x3a3438));
      } else if (shop.kind === 'beds') {
        for (let k = -1; k <= 1; k += 2) { w.box(ix, y, z + k * 2.2, 2.0, 0.55, 1.6, w.mat('fabric', { c: 0xb8a0d8, p: 0xffffff })); w.box(ix - s * 0.7, y + 0.55, z + k * 2.2, 0.5, 0.15, 1.3, w.col(0xffffff), { solid: false }); }
        const bed = w.touch({ at: [ix, y + 0.5, z - 2.2], size: [2, 0.4, 1.6] }, { key: 'mall:bed', verb: 'lie down', motifs: ['sleep', 'home'], use: () => { ds.director.deeper(); ds.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'mall:bed', label: 'fell asleep on a bed in ' + shop.name, resolved: ds.beings.deeperTarget() }); } });
      } else if (shop.kind === 'aquarium') {
        const tank = w.box(xB - s * 0.8, y + 0.4, z, 1.2, 2.2, 8, ds.look.mat(null, 0x40a0e0, { transparent: true, opacity: 0.55 }), { dyn: true });
        if (tank) { touchShop(tank, 'press your face to the glass', 'water'); for (let k = 0; k < 5; k++) { const f = new T.Mesh(new T.ConeGeometry(0.1, 0.35, 5), w.glow([0xffa040, 0xff60a0, 0xf0f060][k % 3])); f.rotation.z = Math.PI / 2; w.add(f); const ph = k * 1.3; w.each((dt, t) => { f.position.set(xB - s * 0.8, y + 1.2 + Math.sin(t * 0.7 + ph) * 0.6, z + Math.sin(t * 0.3 + ph) * 3.5); f.rotation.y = Math.cos(t * 0.3 + ph) > 0 ? 0 : Math.PI; }); } }
      } else if (shop.kind === 'travel') {
        for (let k = -1; k <= 1; k++) { const ph = ds.director.photoFor('mall', rngOf('travel', z, k)); const pm = ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.textTex(['SEAVIEW', 'THE PLAIN', 'HOME'][k + 1], { bg: '#68c8a8', fg: '#fff', w: 128, h: 96 }), 0xffffff, {}); const p = w.plane(xB - s * 0.22, y + 1.2, z + k * 2.8, 2.0, 1.5, pm, { ry: -s * Math.PI / 2, dyn: true });
          if (p) w.touch(p, { key: 'mall:travel', verb: 'look closer', gaze: 1.6, reach: 3, motifs: ['travel', 'photo'], use: () => ph ? ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo', 'travel'], key: 'mall:travel', label: 'looked into a travel poster' }) : ds.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'mall:travel', label: 'booked a trip at ' + shop.name }) }); }
        w.box(ix, y, z, 1.2, 1.0, 3, w.mat('wood', { c: 0xc8a070 }));
      } else if (shop.kind === 'mirrors') {
        for (let k = -1; k <= 1; k++) w.plane(xB - s * 0.22, y + 0.3, z + k * 2.8, 1.5, 2.6, w.mat('metal', { c: 0xd8e8f0 }), { ry: -s * Math.PI / 2 });
        const mm = w.touch({ at: [xB - s * 0.4, y + 0.3, z], size: [0.4, 2.6, 1.5] }, { key: 'mall:mirror', verb: 'look into it', gaze: 2, motifs: ['mirror', 'eye'], use: () => { ds.anomaly.seen('mirror'); ds.psyche.observe('mirror'); ds.anomaly.flashOnly(); setTimeout(() => ds.director.rebuild({ hue: (ds.director.m.hue || 0) + 1.4, layoutSeed: hash(ds.director.m.layoutSeed, 'mirror'), shuffled: true }), 300); } });
      } else if (shop.kind === 'pets') {
        for (let k = 0; k < 4; k++) w.box(xB - s * 0.6, y + (k % 2) * 1.1, z - 2 + Math.floor(k / 2) * 3, 0.9, 1.0, 1.4, w.mat('metal', { c: 0xc0c0c8, rivets: true }), { solid: false });
        w.collider(xB - s * 0.6, y, z, 1, 2.2, 6);
        const cage = w.touch({ at: [xB - s * 0.6, y, z - 2], size: [1, 1, 1.4] }, { key: 'mall:pets', verb: 'look in the cage', motifs: ['dog', 'home', 'childhood'], use: () => { ds.audio.play('bark', { at: [xB, y + 0.5, z] }); ds.director.link({ kind: 'dog', motifs: ['dog', 'home'], key: 'mall:pets', delay: 1, label: 'looked into an empty cage at ' + shop.name }); } });
      } else if (shop.kind === 'music') {
        for (let k = -2; k <= 2; k++) w.box(ix, y, z + k * 1.6, 1.4, 0.9, 0.9, w.mat('wood', { c: 0x5a3a2a }));
        const rec = w.box(ix, y + 0.9, z, 0.6, 0.06, 0.6, w.col(0x1a1a1a), { dyn: true, solid: false });
        if (rec) { w.each((dt) => { rec.rotation.y += dt * 3.5; }); w.touch(rec, { key: 'mall:record', verb: 'listen', motifs: ['music', 'night'], use: () => { ds.psyche.observe('music'); ds.audio.setMusic({ inst: 'strings', tempo: 0.8, transform: 'slow', at: rec.getWorldPosition(new T.Vector3()), range: 22, k: 0.7, bass: true }); } }); }
      } else if (shop.kind === 'photo') {
        for (let k = 0; k < 8; k++) { const ph = ds.director.photoFor('__any', rngOf('wall', z, k)); if (!ph) break; const p = w.plane(xB - s * 0.22, y + 0.9 + Math.floor(k / 4) * 1.1, z - 3 + (k % 4) * 2, 1.3, 0.98, ds.look.mat(ph.tex, 0xffffff, {}), { ry: -s * Math.PI / 2, dyn: true }); if (p) w.touch(p, { key: 'mall:print', verb: 'look closer', gaze: 1.4, reach: 2.5, motifs: ['photo'], use: () => ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'mall:print', label: 'looked into a print at ' + shop.name }) }); }
      } else {   // toys, clothes: shelves and racks
        for (let k = -1; k <= 1; k++) { w.box(ix, y, z + k * 3, 3.2, 1.4, 0.6, w.mat('metal', { c: 0xe8e8f0 })); for (let q = 0; q < 6; q++) w.box(ix - 1.3 + q * 0.5, y + 1.4, z + k * 3, 0.36, 0.4 + (q % 3) * 0.12, 0.36, w.col([0xf0c838, 0x5ac8f0, 0xf05a8a, 0x8ad85a][(q + k + 4) % 4]), { solid: false }); }
        const shelf = w.touch({ at: [ix, y, z], size: [3.2, 1.8, 0.6] }, { key: 'mall:' + shop.kind, verb: 'pick something up', motifs: shop.motifs, use: () => ds.director.link({ kind: 'thing', motifs: shop.motifs, key: 'mall:' + shop.kind, label: 'picked something up in ' + shop.name }) });
      }
      // a door marked STAFF at the back of every open shop
      const door = w.plane(xB - s * 0.12, y, z + 3.4, 1.0, 2.1, w.mat('door', { c: 0x8a8a94 }), { ry: -s * Math.PI / 2, dyn: true });
      ds.anomaly.door(w, door, { key: 'mall:staff', motifs: ['door', 'empty', 'machine'], kind: 'door', label: 'went through a staff door in ' + shop.name });
      w.light && !dark && r.chance(0.15) && w.light(ix, y + 3.5, z, shop.glow, 0.5, 8);
    }
    function escalator(w, m, x, z0, UP, S, endless, down) {
      const run = 13 * S, z1 = z0 + run, dir = '+z';
      const side = w.mat('metal', { c: 0xc8ccd8 });
      for (const e of [-1, 1]) w.box(x + e * 0.8, 0, z0 + run / 2, 0.15, UP + 1.0, run, side, { solid: false, rx: 0 });
      w.stairs(x, 0, z0 + run / 2, 1.4, UP, run, dir, w.mat('metal', { c: 0x8a8a94, rivets: true }));
      // landing to the gallery
      w.box((x + Math.sign(x) * 8) / 2 + Math.sign(x) * 0.1, UP - 0.3, z1 + 1, Math.abs(Math.sign(x) * 8 - x) + 1.6, 0.3, 2.2, w.mat('tile', { c: 0xf0e4dc, alt: 0xe0d0c8, n: 2 }));
      if (!endless || w.mini) return;
      // the escalator that never arrives: near the top she is carried back to the bottom, the same distance up
      let loops = 0;
      w.zone({ x0: x - 0.8, x1: x + 0.8, z0: z1 - 1.6, z1: z1 - 0.6, y0: UP - 1.4 }, () => {
        loops++;
        if (loops > 3 + rngOf('esc', ds.director.seed)() * 3) { ds.director.link({ kind: 'stairs', motifs: ['stairs', 'empty', 'travel'], key: 'mall:escalator', label: 'rode an escalator that did not arrive' }); return; }
        const P = ds.player.hero.state; P.pos.z -= run * 0.62; P.pos.y -= UP * 0.62; P.visY = P.pos.y;
        ds.anomaly.seen('endlessEscalator'); ds.psyche.observe('loop');
      });
    }
    function fountain(w, m, x, z, dark) {
      const rim = w.mat('tile', { c: 0x5ac8c0, alt: 0xf0f0f0, n: 4 });
      const R = 3.2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; w.box(x + Math.cos(a) * R, 0, z + Math.sin(a) * R, 1.8, 0.6, 0.4, rim, { ry: -a + Math.PI / 2 }); }
      const water = w.cyl(x, 0.05, z, R - 0.1, 0.4, ds.look.mat(ds.look.tex('water', { c: 0x3a9ad8 }), 0xffffff, { glow: true }), { seg: 16, dyn: true });
      w.cyl(x, 0, z, 0.5, 1.6, rim, { seg: 8, solid: true });
      const spray = new T.Mesh(new T.ConeGeometry(1.2, 2.6, 10, 1, true), ds.look.mat(null, 0xe0f4ff, { transparent: true, opacity: 0.3, double: true }));
      spray.position.set(x, 2.8, z); spray.rotation.x = Math.PI; w.add(spray);
      w.each((dt, t) => { spray.scale.set(1 + Math.sin(t * 4) * 0.05, 1 + Math.sin(t * 3) * 0.08, 1); if (water) water.material.map && (water.material.map.offset.y = t * 0.05); });
      if (water) w.touch(water, { key: 'mall:fountain', verb: 'throw a coin', motifs: ['water', 'light', 'childhood'], reach: 4.5, use: () => { ds.audio.play('splash', { at: [x, 0.5, z] }); ds.director.link({ kind: 'water', motifs: ['water', 'ocean'], key: 'mall:fountain', delay: 1.2, label: 'threw a coin into the fountain' }); } });
    }
    function planter(w, m, x, z) {
      w.box(x, 0, z, 1.8, 0.7, 1.8, w.mat('tile', { c: 0xf08ab0, alt: 0xf4e8e0, n: 2 }));
      w.floor(x - 0.8, z - 0.8, x + 0.8, z + 0.8, 0.71, w.mat('sand', { c: 0x5a4030 }));
      w.card(x, 0.7, z, 3.4, 4.6, ds.look.mat(ds.look.tex('palm', { c: 0x3a8a4a }, { size: 64 }), 0xffffff, { alphaTest: 0.5, double: true }));
    }
    function carousel(w, m, x, z, dark) {
      const base = w.cyl(x, 0, z, 4.2, 0.35, w.mat('stripes', { a: 0xf05a8a, b: 0xf0e8d8, n: 12, v: true }), { seg: 16, solid: true, dyn: true });
      const top = w.cone(x, 4.2, z, 4.8, 1.6, w.mat('stripes', { a: 0xf0c838, b: 0xf05a8a, n: 12, v: true }), { seg: 16, dyn: true });
      w.cyl(x, 0.35, z, 0.4, 3.9, w.col(0xf0e0a0), { seg: 8 });
      const ring = new T.Group(); ring.position.set(x, 0.35, z); w.add(ring);
      const horseMat = w.col(0xf8f4ec), poleMat = w.col(0xf0d060);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU, h = new T.Group(); h.position.set(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1); h.rotation.y = -a; ring.add(h);
        const body = new T.Mesh(new T.BoxGeometry(0.35, 0.45, 1.1), i % 3 === 0 ? w.col(0x8ad8f0) : horseMat); body.position.y = 1.2; h.add(body);
        const head = new T.Mesh(new T.BoxGeometry(0.28, 0.5, 0.35), body.material); head.position.set(0, 1.55, 0.55); head.rotation.x = 0.4; h.add(head);
        const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 3.8, 5), poleMat); pole.position.y = 1.9; h.add(pole);
        h.userData.ph = i;
      }
      const lightsOn = !dark;
      w.each((dt, t) => { const sp = lightsOn ? 0.35 : 0.06; ring.rotation.y += dt * sp; if (base) base.rotation.y = ring.rotation.y; ring.children.forEach((h) => { h.children[0].position.y = 1.2 + Math.sin(t * 2 + h.userData.ph) * 0.25; h.children[1].position.y = 1.55 + Math.sin(t * 2 + h.userData.ph) * 0.25; }); });
      ds.audio.loopAt(new T.Vector3(x, 2, z), 'icecream', { every: 9, k: 0.6, range: 28 });
      w.touch({ at: [x + 3.1, 0.5, z], size: [1.2, 1.6, 1.2] }, { key: 'mall:carousel', verb: 'climb on', motifs: ['childhood', 'toy', 'music', 'light'], use: () => ds.director.link({ kind: 'thing', motifs: ['childhood', 'toy', 'music'], key: 'mall:carousel', label: 'climbed onto the carousel' }) });
    }
    function foodCourt(w, m, r, x, z) {
      const tableMat = w.col(0xf8f4ec), seat = w.col(0xf05a8a), umb = w.mat('stripes', { a: 0xf0c838, b: 0xffffff, n: 8, v: true });
      for (let i = 0; i < 6; i++) {
        const tx = x + (i % 3 - 1) * 4.2, tz = z + Math.floor(i / 3) * 5 - 2;
        w.cyl(tx, 0, tz, 0.08, 0.72, w.col(0x8a8a94), { seg: 5 });
        w.cyl(tx, 0.72, tz, 0.75, 0.05, tableMat, { seg: 12, solid: true });
        w.cyl(tx, 0, tz, 0.05, 2.5, w.col(0xe0e0e0), { seg: 5 });
        w.cone(tx, 2.2, tz, 1.5, 0.6, umb, { seg: 8 });
        for (const a of [0, Math.PI]) w.box(tx + Math.cos(a) * 1.05, 0, tz + Math.sin(a) * 1.05, 0.45, 0.45, 0.45, seat);
      }
      // a tray left behind with a melting drink
      const tray = w.box(x - 4.2, 0.77, z - 2, 0.5, 0.03, 0.35, w.col(0xd85a5a), { solid: false, dyn: true });
      if (tray) w.touch(tray, { key: 'mall:tray', verb: 'finish the drink', motifs: ['food', 'cold', 'childhood'], use: () => ds.director.link({ kind: 'cold', motifs: ['cold', 'food'], key: 'mall:tray', label: 'finished someone\'s drink' }) });
    }
    function photoBooth(w, m, r, x, z, bigger) {
      const booth = w.box(x, 0, z, 1.6, 2.3, 1.6, w.mat('stripes', { a: 0xf05a5a, b: 0xf8f0e0, n: 6 }), { dyn: true, solid: false });
      w.collider(x - 0.75, 0, z, 0.1, 2.3, 1.6); w.collider(x + 0.75, 0, z, 0.1, 2.3, 1.6); w.collider(x, 0, z + 0.75, 1.6, 2.3, 0.1);
      w.sign(x, 2.32, z - 0.82, 1.4, 0.3, 'PHOTOS', { bg: '#f8f0e0', fg: '#f05a5a', glow: true, ry: Math.PI });
      w.plane(x, 0.2, z - 0.81, 1.1, 1.9, w.mat('fabric', { c: 0x3a2a5a }), { ry: Math.PI });
      if (w.mini) return;
      if (!bigger) { w.touch({ at: [x, 0.2, z - 0.4], size: [1, 1.9, 0.6] }, { key: 'mall:photobooth', verb: 'have your photograph taken', motifs: ['photo', 'childhood', 'light'], use: () => { ds.anomaly.flashOnly('#ffffff'); ds.director.capture(); ds.director.link({ kind: 'photo', motifs: ['photo'], key: 'mall:photobooth', delay: 1.4, label: 'had a photograph taken' }); } }); return; }
      // bigger inside: a vast pale hall built off to the side of the mall, entered without a cut
      const HX = 46, HZ = 0;
      const hall = w.mat('plaster', { c: 0xf0e8f4 });
      w.floor(HX - 20, HZ - 22, HX + 20, HZ + 22, 0.02, w.mat('check', { a: 0xf4ecf8, b: 0xd8c8e8, n: 2 }, { texOpts: { tile: 3 } }));
      w.wall(HX - 20, HZ - 22, HX + 20, HZ - 22, 0, 18, 0.4, hall); w.wall(HX - 20, HZ + 22, HX + 20, HZ + 22, 0, 18, 0.4, hall);
      w.wall(HX - 20, HZ - 22, HX - 20, HZ + 22, 0, 18, 0.4, hall); w.wall(HX + 20, HZ - 22, HX + 20, HZ + 22, 0, 18, 0.4, hall);
      w.floor(HX - 20, HZ - 22, HX + 20, HZ + 22, 18, w.col(0xe8e0f0), { ceiling: true });
      // a curtain on the hall's south wall: where the booth opens
      w.plane(HX, 0.2, HZ - 21.75, 1.1, 1.9, w.mat('fabric', { c: 0x3a2a5a }), { ry: 0 });
      const chair = ds.anomaly.thing('chair'); chair.position.set(HX, 0, HZ + 10); chair.rotation.y = Math.PI; w.add(chair);
      const ph = ds.director.photoFor('__any', r);
      if (ph) { const p = w.plane(HX, 3, HZ + 21.7, 6, 4.5, ds.look.mat(ph.tex, 0xffffff, { glow: true }), { ry: Math.PI, dyn: true }); if (p) w.touch(p, { key: 'mall:hallphoto', verb: 'walk toward it', gaze: 2.5, reach: 14, motifs: ['photo'], use: () => ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'mall:hallphoto', label: 'walked into a photograph in a hall inside a photo booth' }) }); }
      w.light(HX, 14, HZ, 0xf8f0ff, 1.2, 40);
      const into = w.zone({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.3, z1: z + 0.6 }, () => { const P = ds.player.hero.state; P.pos.x += HX - x; P.pos.z += (HZ - 21) - (z - 0.4); ds.anomaly.seen('biggerInside'); ds.audio.setMuffle(0.4); });
      w.zone({ x0: HX - 0.6, x1: HX + 0.6, z0: HZ - 21.8, z1: HZ - 21.3 }, () => { const P = ds.player.hero.state; P.pos.x += x - HX; P.pos.z += (z - 1.3) - (HZ - 21.5); ds.audio.setMuffle(0); });
    }
    function stairDoor(w, m, x, z) {
      w.box(x, 0, z, 0.2, 2.6, 1.4, w.col(0xe8e0d0), { solid: false });
      w.sign(x - 0.12, 2.25, z, 1.0, 0.25, 'STAIRS', { bg: '#1a3a1a', fg: '#60ff80', ry: -Math.PI / 2 });
      const d = w.plane(x - 0.11, 0, z, 1.0, 2.1, w.mat('door', { c: 0x6a7a6a }), { ry: -Math.PI / 2, dyn: true });
      ds.anomaly.door(w, d, { key: 'mall:stairs', motifs: ['stairs', 'empty', 'height'], kind: 'stairs', label: 'took the stairs' });
    }
    function mannequins(w, m, r) {
      const list = [];
      for (let i = 0; i < 9; i++) {
        const s = r.sign(), x = s * r.range(9.5, 13), z = r.range(-50, 50);
        const f = ds.beings.humanoid({ h: 1.8, body: 0xf4f0ea, legs: 0xf4f0ea, skin: 0xf4f0ea, faceless: true, faceCol: 0xf4f0ea });
        f.position.set(x, 0, z); f.rotation.y = r.range(0, TAU); w.add(f); list.push(f);
      }
      let moved = 0;
      w.each(() => {
        const P = ds.player.pos;
        for (const f of list) {
          const see = ds.player.sees(f.position.clone().setY(1), 1);
          if (see) { f.userData.seen = true; continue; }
          if (!f.userData.seen) continue;
          f.userData.seen = false;
          // a step closer, a new pose, always facing her
          const dx = P.x - f.position.x, dz = P.z - f.position.z, d = Math.hypot(dx, dz);
          if (d > 3.5) { f.position.x += dx / d * Math.min(2.5, d - 3); f.position.z += dz / d * Math.min(2.5, d - 3); }
          f.rotation.y = Math.atan2(dx, dz);
          const p = f.userData.parts; p.armL.rotation.x = r.range(-2.4, 0.3); p.armR.rotation.x = r.range(-2.4, 0.3); p.head.rotation.y = r.range(-0.6, 0.6);
          if (++moved === 6) ds.anomaly.seen('mannequins');
        }
      });
    }
    return {};
  });

  /* ================================================================ PLACE: the coastal apartments
     A quiet three-storey apartment block facing the sea: open walkways with railings on each floor, numbered doors,
     washing on the lines, air conditioners, vending machines, a car park with faded lines and a bus stop. Past the
     sea wall: steps down to the sand, a long wooden pier, the sea to the horizon, islands, a lighthouse far off.
     One door on the second floor is open: a small room with tatami, a futon, a television and a radio.
     Anomalies it offers: the tide that comes up while unwatched, stairs to a fourth floor that is not there, the room
     that is bigger inside, the lighthouse beam that finds you. */
  DS.module('coast', (ds) => {
    ds.env.define({
      id: 'coast', name: 'an apartment block by the sea', short: 'the apartments by the sea', color: '#6ab0e8', open: true,
      motifs: { water: 1, ocean: 1, sky: 0.5, height: 0.5, stairs: 0.6, window: 0.5, warm: 0.4, travel: 0.4, sleep: 0.3, empty: 0.4, home: 0.4 },
      base: { time: 'afternoon' }, noTraits: ['flooded'],
      anomalies: ['tide', 'fourthFloor', 'biggerInside', 'lighthouse'],
      sky: (m) => { const s = ds.env.weatherSky(ds.env.skyFor(m.time, m.time === 'afternoon' ? { sun: [178, 9], sunSize: 0.42 } : {}), m); s.fog = [s.fog[0], Math.min(s.fog[1], 35), Math.min(s.fog[2], 120)]; return s; },
      bed: (m) => {
        const L = [{ type: 'waves', k: 0.7, at: [0, 0, 34], range: 70 }, { type: 'wind', f: 500, k: 0.35 }, { type: 'chimes', k: 0.35 }, { type: 'distant', sounds: ['crossing', 'crossing', 'horn'], k: 0.35 }];
        if (m.time !== 'night' && m.weather !== 'rain') L.push({ type: 'gulls', k: 0.4 });
        if (m.time === 'night') L.push({ type: 'crickets', k: 0.3 });
        if (m.weather === 'rain') L.push({ type: 'rain', k: 0.7 });
        L.push({ type: 'talk', at: [-10, 4.5, -27], muffled: true, k: 0.4, range: 14 });
        return L;
      },
      music: (m, r) => ({ inst: r.pick(['flute', 'strings', 'epiano']), tempo: 1.1, k: 0.4, density: 0.5, transpose: -2, bass: r.chance(0.5) }),
      build(w, m, r) {
        const A = m.anoms, P = ds.env.P, S = m.scale || 1;
        const night = m.time === 'night' || m.lightsOut;
        const FH = 3 * S;   // storey height
        // ground: the car park, the road behind, the sea wall, the beach (a hole in the floor filled with sand), the sea
        w.floor(-66, -66, 66, 6, 0, P.ground(w, m, { kind: 'concrete', paint: { c: 0xa8a49a, seams: true }, tile: 3 }));
        w.floor(-34, -21, 34, 4, 0.05, w.mat('asphalt', { c: 0x55565c }, { texOpts: { tile: 4 } }));
        for (let x = -30; x <= 30; x += 3) w.floor(x - 0.06, -14, x + 0.06, -8, 0.08, w.glow(m.age > 0.4 ? 0x8a8a80 : 0xd8d8d0));
        w.floor(-66, -40, 66, -33, 0.05, w.mat('asphalt', { c: 0x45464e }, { texOpts: { tile: 4 } }));
        for (let x = -64; x < 64; x += 6) w.floor(x, -36.58, x + 3, -36.42, 0.09, w.glow(0xe8e0c0));
        w.pit(-70, 7, 70, 70);
        const sand = P.ground(w, m, { kind: 'sand', paint: { c: m.age > 0.4 ? 0xb8a888 : 0xe0cc9e }, tile: 4 });
        w.box(0, -3, 19, 140, 2, 24, sand, { surface: 'gravel' });
        w.floor(-70, 7, 70, 31, -1.0, sand);
        w.box(0, -1, 6.6, 140, 2.0, 1.2, w.mat('concrete', { c: 0xb8b4a8 }));
        for (const x of [-5, 30]) w.stairs(x, -1, 8.2, 2.2, 1, 2, '-z', w.mat('concrete', { c: 0xb0aca0 }));
        // the sea: it starts where the sand ends. Walking in is going somewhere else.
        const seaY = { v: -1.25 - (m.flooded || 0) };
        const sea = w.plane(0, seaY.v, 220, 900, 380, ds.look.mat(ds.look.tex('water', { c: night ? 0x1a2a4a : 0x2a6aa8 }, { tile: 6 }), 0xffffff, { glow: !night && m.weather !== 'rain', vertexColors: false }), { flat: true, dyn: true, tileUV: true });
        if (sea) { sea.material.map.repeat && sea.material.map.repeat.set(1, 1); w.each((dt, t) => { sea.material.map.offset.set(t * 0.004, -t * 0.012); sea.position.y = seaY.v + Math.sin(t * 0.6) * 0.06; }); }
        const foam = w.plane(0, -0.97, 31.2, 140, 1.4, ds.look.mat(null, 0xf8fcff, { transparent: true, opacity: 0.55 }), { flat: true, dyn: true });
        if (foam) w.each((dt, t) => { foam.position.z = 31 + Math.sin(t * 0.7) * 0.8; foam.material.opacity = 0.35 + Math.sin(t * 0.7) * 0.2; });
        w.zone({ x0: -70, x1: 70, z0: 31.6, z1: 80, y1: -0.4 }, () => ds.director.link({ kind: 'water', motifs: ['water', 'ocean'], key: 'coast:sea', label: 'walked into the sea' }));
        // islands and the lighthouse on its headland, far off
        const far = w.col(night ? 0x1a2030 : 0x6a8aa0, {});
        for (const [x, z, s] of [[-120, 190, 30], [60, 230, 44], [150, 200, 22]]) w.blob(x, -2, z, s, far, { sy: 0.35, jitter: 0.25 });
        w.blob(-95, -2, 150, 26, far, { sy: 0.5 });
        w.cyl(-95, 10, 150, 2.2, 16, w.mat('stripes', { a: 0xf0ece4, b: 0xc83a3a, n: 6 }), { rTop: 1.6, seg: 10 });
        w.cyl(-95, 26, 150, 2, 2.2, w.glow(0xfff0b0), { seg: 10 });
        lighthouse(w, m, -95, 27, 150, night || m.weather === 'fog' || m.weather === 'rain', A.has('lighthouse'));
        // the apartment block
        block(w, m, r, FH, night, A);
        // the pier
        const plank = w.mat('wood', { c: m.age > 0.4 ? 0x6a5a48 : 0x9a7a58, planks: true });
        w.box(18, -0.1, 34.5, 3, 0.3, 57, plank, { surface: 'wood' });
        for (let z = 10; z <= 62; z += 4) for (const x of [16.6, 19.4]) w.cyl(x, -3.5, z, 0.18, 4.4, w.mat('bark', { c: 0x4a3a2a }), { seg: 6 });
        for (const x of [16.55, 19.45]) w.box(x, 0.2, 34.5, 0.1, 0.9, 57, plank, { solid: false });
        P.bench(w, 18, 60, 0);
        w.anchor('pierEnd', 18, 0.2, 58, 0, ['being', 'far', 'watch', 'sleep']);
        // a bus stop on the road behind
        w.cyl(-12, 0, -32.6, 0.05, 2.4, w.col(0x5a5a64), { seg: 5, solid: true });
        const sign = w.cyl(-12, 2.4, -32.6, 0.32, 0.06, w.glow(0x3a7ad8), { rx: Math.PI / 2, seg: 12, dyn: true });
        P.bench(w, -10, -32.2, Math.PI);
        if (sign) w.touch(sign, { key: 'coast:busstop', verb: 'wait for the bus', gaze: 3, reach: 5, motifs: ['travel', 'machine'], use: () => { ds.audio.play('horn', {}); ds.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'coast:bus', delay: 1.5, label: 'caught a bus that came' }); } });
        // poles and wires along the road
        const poles = []; for (let x = -60; x <= 60; x += 20) { P.pole(w, x, -38.6, 8); poles.push([x, 7.6, -38.6]); } P.wires(w, poles);
        // cars in the car park
        for (const [x, c] of [[-24, 0xd8d0c0], [-9, 0x4a6a9a], [12, 0x8a3a3a], [21, 0xe8e8e8]]) if (!m.missing || r() > m.missing) P.car(w, x, -11, Math.PI / 2, m.age > 0.5 ? 0x8a7a68 : c, r);
        P.car(w, 28, -11, Math.PI / 2, 0x3a5a3a, r);
        w.touch({ at: [28, 0, -11], size: [4.4, 1.5, 2] }, { key: 'coast:car', verb: 'get in', motifs: ['travel', 'machine'], use: () => ds.director.link({ kind: 'vehicle', motifs: ['travel'], key: 'coast:car', label: 'got into a car in the car park' }) });
        // trees along the back
        for (let x = -60; x <= 60; x += 9) if (Math.abs(x) > 30) P.tree(w, x + r.range(-2, 2), -28 + r.range(-3, 3), 1.1, r, { kind: r.chance(0.5) ? 'pine' : 'round' });
        // tide: the sea comes up while you are not looking at it
        if (A.has('tide')) {
          let seenSea = true;
          w.each((dt) => {
            const look = ds.player.forward().z > 0.2;
            if (!look && seenSea) { seenSea = false; }
            if (look && !seenSea) { seenSea = true; if (seaY.v < 1.5) { seaY.v += 0.55; ds.anomaly.seen('tide'); ds.audio.play('splash', { at: [0, 0, 20], k: 0.6 }); } }
            if (ds.player.pos.y < seaY.v - 0.5) ds.director.link({ kind: 'water', motifs: ['water', 'ocean'], key: 'coast:tide', label: 'the water came up to meet me' });
          });
        }
        // anchors
        w.anchor('start', -2, 0, -4, Math.PI * 0.0, ['spawn']);
        w.anchor('beach', -8, -1, 20, 0, ['spawn', 'water', 'being', 'sleep']);
        w.anchor('walk2', -6, FH, -22.2, Math.PI / 2, ['spawn', 'stairs', 'being']);
        w.anchor('walk3', 2, FH * 2, -22.2, -Math.PI / 2, ['being', 'watch', 'far']);
        w.anchor('road', -14, 0, -36, Math.PI / 2, ['vehicle', 'spawn']);
        w.anchor('pier', 18, 0.2, 22, 0, ['spawn', 'photo', 'being']);
        w.anchor('sky', 0, 16, 10, 0, ['sky']);
        w.anchor('lot', 6, 0, -6, 0, ['being', 'point', 'corner']);
        w.walk([[-30, -17], [30, -17]]); w.walk([[18, 12], [18, 58]]); w.walk([[-40, 18], [40, 18]]); w.walk([[-24, -22.2], [8, -22.2]]);
      }
    });

    function rail(w, y, za, x0, x1, gaps, mat) {
      const segs = []; let a = x0;
      for (const [g0, g1] of gaps.slice().sort((p, q) => p[0] - q[0])) { if (g0 > a) segs.push([a, g0]); a = Math.max(a, g1); }
      if (x1 > a) segs.push([a, x1]);
      for (const [p, q] of segs) {
        w.box((p + q) / 2, y, za, q - p, 1.0, 0.08, mat);
        w.box((p + q) / 2, y + 1.0, za, q - p, 0.08, 0.14, w.col(0x5a8aa0), { solid: false });
      }
    }
    function block(w, m, r, FH, night, A) {
      const wall = w.mat('stucco', { c: m.age > 0.4 ? 0xc8c0a8 : 0xe8e2d0 });
      const slabMat = w.mat('concrete', { c: 0xb8b4aa, seams: true });
      const railMat = w.mat('metal', { c: 0x8ab8c8 });
      const doorCols = [0x3a8a8a, 0x4a7aa8, 0x8a5a3a, 0x3a8a8a];
      const lr = rngOf('coast-layout', m.layoutSeed);
      const openUnit = { i: lr.int(1, 6), f: 1 };
      const X0 = -24, N = 8, Z0 = -31, Z1 = -23;
      for (let f = 0; f < 3; f++) for (let i = 0; i < N; i++) {
        const x = X0 + i * 4 + 2, y = f * FH;
        const isOpen = i === openUnit.i && f === openUnit.f;
        if (isOpen) apartment(w, m, r, x, y, FH, Z0, Z1, wall, A.has('biggerInside'));
        else w.box(x, y, (Z0 + Z1) / 2, 3.98, FH - 0.02, Z1 - Z0, wall);
        // the front: a door, a window, the number, an air conditioner, a meter
        const num = (f + 1) + '0' + (i + 1);
        if (!isOpen) {
          const door = w.plane(x - 0.8, y + 0.02, Z1 + 0.03, 0.9, 2.0, w.mat('door', { c: lr.pick(doorCols) }), { dyn: true });
          ds.anomaly.door(w, door, { key: 'coast:door', motifs: ['door', 'home', 'warm'], kind: 'door', label: 'opened the door of number ' + num });
        }
        w.sign(x - 0.8, y + 2.15, Z1 + 0.04, 0.4, 0.16, num, { bg: '#e8e4d8', fg: '#2a2a2a', glow: false, w: 64, h: 24 });
        const lit = night && lr.chance(0.4);
        w.plane(x + 0.9, y + 1.0, Z1 + 0.03, 1.3, 1.0, lit ? ds.look.mat(ds.look.tex('window', { lit: true, curtain: 0xf0e0c0 }), 0xffffff, { glow: true }) : w.mat('window', { lit: false, frame: 0xd8d8d0, curtain: lr.pick([0xe8d8b0, 0xb0c8d8, 0]) }));
        if (lr.chance(0.6)) w.box(x + 1.4, y + 0.1, Z1 + 0.35, 0.8, 0.55, 0.45, w.mat('metal', { c: 0xe8e8e0 }), { solid: false });
        if (f > 0 && lr.chance(0.5)) laundry(w, x, y + 2.25, Z1 + 1.2, lr);
      }
      // walkways and railings, the roof
      const xL = -26, xR = 8;
      for (const f of [1, 2]) {
        w.box((xL + xR) / 2, f * FH - 0.25, -22.2, xR - xL, 0.25, 1.6, slabMat);
        const gaps = f === 1 ? [[-1.7, 0.1], [-16.1, -14.3]] : [[xL - 1, -24.1], [-1.7, 0.1]];
        rail(w, f * FH, -21.42, xL, xR, gaps, railMat);
      }
      w.box((X0 + X0 + N * 4) / 2, FH * 3, (Z0 + Z1) / 2, N * 4 + 0.4, 0.4, Z1 - Z0 + 0.4, w.col(0x9a948a));
      // the stairs: up from the car park to the second floor, along to the third, and (sometimes) on to a fourth
      const stair = w.mat('concrete', { c: 0xa8a49a, seams: true });
      w.stairs(4, 0, -20.6, 1.6, FH, 8, '-x', stair);
      w.box(-0.8, FH - 0.25, -20.6, 1.6, 0.25, 1.6, slabMat);
      w.box(-15.2, FH - 0.25, -20.6, 1.6, 0.25, 1.6, slabMat);
      w.stairs(-20, FH, -20.6, 1.6, FH, 8, '-x', stair);
      w.box(-24.8, FH * 2 - 0.25, -20.6, 1.6, 0.25, 1.6, slabMat);
      for (const [x0, x1, y] of [[0, 8, 0], [-24, -16, FH]]) rail(w, y, -19.78, x0, x1, [], railMat);
      if (A.has('fourthFloor')) {
        w.box(-0.8, FH * 2 - 0.25, -20.6, 1.6, 0.25, 1.6, slabMat);
        w.stairs(4, FH * 2, -20.6, 1.6, FH, 8, '+x', stair);
        w.box(8.8, FH * 3 - 0.25, -20.6, 1.6, 0.25, 2.4, slabMat);
        w.box(9.6, FH * 3, -20.6, 0.2, 2.6, 2.4, wall);
        const d = w.plane(9.48, FH * 3, -20.6, 0.9, 2.0, w.mat('door', { c: 0x8a2a2a }), { ry: -Math.PI / 2, dyn: true });
        w.sign(9.47, FH * 3 + 2.15, -20.6, 0.4, 0.16, '401', { bg: '#e8e4d8', fg: '#2a2a2a', glow: false, w: 64, h: 24, ry: -Math.PI / 2 });
        ds.anomaly.door(w, d, { key: 'coast:401', motifs: ['stairs', 'height', 'door', 'empty'], kind: 'stairs', label: 'opened the door of number 401, on the fourth floor' });
        w.zone({ x0: 7, x1: 10, z0: -22, z1: -19, y0: FH * 3 - 0.5 }, () => ds.anomaly.seen('fourthFloor'));
      }
      // vending machines and a bicycle by the stairs, mailboxes, potted plants
      const vm = ds.env.P.vending(w, 10.5, -24, -Math.PI / 2, 0xd83a3a, 'COLD\nTEA');
      w.touch(vm, { key: 'coast:vending', verb: 'buy something', motifs: ['machine', 'cold', 'light'], use: () => { ds.audio.play('thud', { at: vm.position }); ds.director.link({ kind: 'cold', motifs: ['cold', 'machine'], key: 'coast:vending', delay: 1.2, label: 'bought a cold tea from a machine' }); } });
      ds.env.P.vending(w, 10.5, -25.2, -Math.PI / 2, 0x3a7ad8, 'COFFEE');
      for (let k = 0; k < 8; k++) w.box(-25.5 + k * 0.35, 0.9, -22.9, 0.3, 0.3, 0.25, w.mat('metal', { c: 0xc8c8c0 }), { solid: false });
      for (const x of [-20, -8, 4]) { w.box(x, 0, -22.4, 0.5, 0.5, 0.5, w.col(0xb86a3a)); w.blob(x, 0.8, -22.4, 0.45, w.mat('leaves', { c: 0x4a7a3c })); }
    }
    function laundry(w, x, y, z, r) {
      w.box(x, y, z, 3.6, 0.02, 0.02, w.col(0x8a8a8a), { solid: false });
      for (let k = 0; k < 3; k++) {
        const sheet = w.plane(x - 1.2 + k * 1.2, y - 0.95, z, 0.9, 0.95, ds.look.mat(null, r.pick([0xf8f4ec, 0xe8d0d8, 0xc8d8f0, 0xf0e8b0]), { double: true }), { dyn: true });
        if (sheet) { sheet.geometry.translate(0, -0.47, 0); sheet.position.y += 0.95; const ph = r() * 6; w.each((dt, t) => { sheet.rotation.x = Math.sin(t * 1.6 + ph) * 0.25 - 0.15; }); }
      }
    }
    function apartment(w, m, r, x, y, FH, Z0, Z1, wall, bigger) {
      const x0 = x - 2, x1 = x + 2;
      const inner = w.mat('plaster', { c: 0xf0e8d8 });
      w.wall(x0, Z1, x1, Z1, y, FH, 0.15, wall, [{ at: 1.2, w: 0.95, y1: 2.0 }]);
      w.wall(x0, Z0, x1, Z0, y, FH, 0.15, wall, [{ at: 2, w: 1.6, y0: 0.9, y1: 2.0 }]);
      w.wall(x0, Z0, x0, Z1, y, FH, 0.15, inner); w.wall(x1, Z0, x1, Z1, y, FH, 0.15, inner);
      w.floor(x0, Z0, x1, Z1, y + 0.06, w.mat('tatami', { c: 0xb9b07a }, { texOpts: { tile: 1.8 } }));
      w.floor(x0, Z0, x1, Z1, y + FH - 0.05, w.col(0xe8e0d0), { ceiling: true });
      // the door stands open
      w.plane(x0 + 1.2 + 0.45, y, Z1 + 0.5, 0.9, 2.0, w.mat('door', { c: 0x3a8a8a }), { ry: Math.PI / 2 });
      // a futon, a low table, a television, a radio, a fridge
      w.box(x0 + 1.1, y + 0.06, Z0 + 2.4, 1.6, 0.18, 2.1, w.mat('fabric', { c: 0xf0f0f0, p: 0x6a8ad8 }), { solid: false });
      const fut = w.touch({ at: [x0 + 1.1, y + 0.1, Z0 + 2.4], size: [1.6, 0.4, 2.1] }, { key: 'coast:futon', verb: 'lie down', motifs: ['sleep', 'home', 'ocean'], use: () => { ds.director.deeper(); ds.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'coast:futon', label: 'lay down on the futon in the open apartment', resolved: ds.beings.deeperTarget() }); } });
      w.box(x0 + 2.6, y + 0.06, Z0 + 4.6, 0.9, 0.35, 0.7, w.mat('wood', { c: 0x8a5a3a }));
      const ph = ds.director.photoFor('coast', r.fork('tv'));
      w.box(x1 - 0.35, y + 0.06, Z0 + 1.2, 0.5, 0.45, 0.6, w.col(0x3a3430));
      const scr = w.plane(x1 - 0.61, y + 0.12, Z0 + 1.2, 0.48, 0.36, ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 8), 0xffffff, { glow: true }), { ry: -Math.PI / 2, dyn: true });
      if (scr && ph) w.touch(scr, { key: 'coast:tv', verb: 'watch', gaze: 2, reach: 3, motifs: ['photo', 'machine'], use: () => ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'coast:tv', label: 'watched the television in the open apartment' }) });
      const radio = ds.anomaly.thing('radio'); radio.position.set(x0 + 2.6, y + 0.41, Z0 + 4.6); w.add(radio);
      if (!w.mini) ds.audio.loopAt(radio.getWorldPosition(new T.Vector3()), 'talk', { radio: true, k: 0.5, range: 12 });
      const fr = w.box(x1 - 0.45, y + 0.06, Z1 - 1.0, 0.7, 1.4, 0.65, w.mat('metal', { c: 0xf0f0e8 }), { dyn: true });
      if (fr) w.touch(fr, { key: 'coast:fridge', verb: 'open', motifs: ['cold', 'food', 'home'], use: () => ds.director.link({ kind: 'cold', motifs: ['cold', 'food'], key: 'coast:fridge', label: 'opened the refrigerator in someone else\'s apartment' }) });
      w.light(x, y + 2.5, (Z0 + Z1) / 2, 0xffe0b0, 0.9, 7);
      // the back window: another place in it, or the trees behind
      const view = ds.director.photoFor('coast', r.fork('win'));
      const win = w.plane(x0 + 2, y + 0.9, Z0 + 0.09, 1.6, 1.1, view ? ds.look.mat(view.tex, 0xffffff, { glow: true }) : w.mat('window', { lit: false, glass: 0x5a7a5a }), { dyn: true });
      if (win) w.touch(win, { key: 'coast:backwindow', verb: 'climb through', motifs: ['window', 'home'], use: () => ds.director.link({ kind: 'window', peek: view ? view.place : null, motifs: ['window'], key: 'coast:backwindow', label: 'climbed out of the back window' }) });
      w.anchor('flat', x0 + 1.4, y + 0.06, Z1 - 1.4, Math.PI, ['sleep', 'window', 'door', 'home']);
      // bigger inside: the back wall is not there any more. The room goes on, much further than the building does.
      // (It is built forty metres below, in a hole in the floor covered over at ground level, and entered without a cut.)
      if (bigger && !w.mini) {
        const D = 40, yb = y - D;
        w.pit(x0 - 0.5, Z0 - 40, x1 + 0.5, Z1 - 0.2);
        w.collider(x, -0.4, Z0 - 20, 5, 0.4, 41);   // the ground over the hole, behind the building
        const hall = w.mat('wallpaper', { c: 0xe8dcc0, p: 0xc8b090, motif: 'diamonds' }, { texOpts: { tile: 1.5 } });
        w.floor(x0, Z0 - 38, x1, Z1, yb + 0.06, w.mat('tatami', { c: 0xb9b07a }, { texOpts: { tile: 1.8 } }), { solid: true, thick: 0.3 });
        w.floor(x0, Z0 - 38, x1, Z1, yb + FH - 0.05, w.col(0xe8e0d0), { ceiling: true });
        w.wall(x0, Z0 - 38, x0, Z1, yb, FH, 0.15, hall); w.wall(x1, Z0 - 38, x1, Z1, yb, FH, 0.15, hall); w.wall(x0, Z0 - 38, x1, Z0 - 38, yb, FH, 0.15, hall);
        w.wall(x0, Z1, x1, Z1, yb, FH, 0.15, wall, [{ at: 1.2, w: 0.95, y1: 2.0 }]);
        w.box(x0 + 1.1, yb + 0.06, Z0 + 2.4, 1.6, 0.18, 2.1, w.mat('fabric', { c: 0xf0f0f0, p: 0x6a8ad8 }), { solid: false });
        w.box(x0 + 2.6, yb + 0.06, Z0 + 4.6, 0.9, 0.35, 0.7, w.mat('wood', { c: 0x8a5a3a }));
        for (let k = 1; k < 7; k++) w.box(x, yb + FH - 0.6, Z0 - k * 5.5, 4, 0.6, 0.12, w.mat('wood', { c: 0x6a4a2a }), { solid: false });
        w.light(x, yb + 2.4, Z0 - 18, 0xffd8a0, 0.9, 16);
        const end = w.plane(x, yb + 0.06, Z0 - 37.9, 0.9, 2, w.mat('door', { c: 0xe8e0d0 }), { dyn: true });
        ds.anomaly.door(w, end, { key: 'coast:deep', motifs: ['door', 'home', 'childhood'], kind: 'home', label: 'walked to the end of a room much longer than its building' });
        const shiftY = (dy) => { const P = ds.player.hero.state; P.pos.y += dy; P.visY += dy; };
        w.zone({ x0: x0 + 0.1, x1: x1 - 0.1, z0: Z0, z1: Z0 + 0.75, y0: y - 0.5, y1: y + 2 }, () => { shiftY(-D); ds.anomaly.seen('biggerInside'); });
        w.zone({ x0: x0 + 0.6, x1: x0 + 1.8, z0: Z1 - 0.1, z1: Z1 + 0.6, y0: yb - 0.5, y1: yb + 2 }, () => shiftY(D));
      }
    }
    function lighthouse(w, m, x, y, z, on, finds) {
      if (!on && !finds) return;
      const beam = new T.Mesh(new T.ConeGeometry(14, 160, 12, 1, true), ds.look.mat(null, 0xfff4c0, { transparent: true, opacity: 0.12, double: true, glow: true }));
      beam.geometry.translate(0, -80, 0); beam.rotation.z = Math.PI / 2;
      const piv = new T.Group(); piv.position.set(x, y, z); piv.add(beam); w.add(piv);
      let found = false;
      w.each((dt, t) => {
        piv.rotation.y = t * 0.35;
        if (!finds || found) return;
        const P = ds.player.pos, ang = Math.atan2(-(P.z - z), P.x - x);
        const d = angDiff(piv.rotation.y, ang);
        if (Math.abs(d) < 0.04 && Math.hypot(P.x - x, P.z - z) < 260) { found = true; ds.anomaly.seen('lighthouse'); ds.anomaly.flashOnly('#fff8d0'); ds.director.link({ kind: 'thing', motifs: ['light', 'ocean', 'eye'], key: 'coast:lighthouse', delay: 0.5, label: 'the lighthouse beam found me' }); }
      });
    }
    return {};
  });

  /* ================================================================ PLACE: the plain of tilted things
     An impossible, abstract landscape: a checkerboard plain under a striped sky, with recognisable things at the
     wrong size or the wrong way up. A head the size of a hill, half buried, with a door for a mouth. A chair you can
     walk under. A house on its own. Monoliths that hum. A television the size of a billboard. Arches that change the
     colours when you walk through them. Telephone poles marching to the horizon.
     Anomalies it offers: a field of doors standing on their own, houses hanging upside down from the sky, an edge
     you can walk off, stairs that climb into the sky and stop. */
  DS.module('plain', (ds) => {
    const PALETTES = [
      { a: 0xf4e04a, b: 0xe8463a, sky: [0x3ac8f0, 0xf0a0d8, 0xffffff], pat: [0xff70c0, 0x40d0ff], ground: 0x6a1a3a },
      { a: 0xa8f0d0, b: 0x6a4ad8, sky: [0x1a1050, 0xf06aa0, 0xffd870], pat: [0xffe070, 0x8040c0], ground: 0x20103a },
      { a: 0xf4ece0, b: 0x1a1a24, sky: [0xd8302a, 0xf0c0a0, 0xfff8e8], pat: [0x101010, 0xf8f0e0], ground: 0x2a0a0a },
      { a: 0xf0a8c0, b: 0x50c8a0, sky: [0x2a3a9a, 0xa0e0f0, 0xf8f8d0], pat: [0xf8f0a0, 0x60a0f0], ground: 0x10183a },
      { a: 0xe8d870, b: 0x3a6a3a, sky: [0x5a1a6a, 0xff9a50, 0xffe8b0], pat: [0xff6a3a, 0x3a1a5a], ground: 0x1a0a1a }
    ];
    const palOf = (m) => PALETTES[(m.layoutSeed + (m.loops || 0)) % PALETTES.length];
    ds.env.define({
      id: 'plain', name: 'a plain of impossible things', short: 'the plain', color: '#f0c040', open: true,
      motifs: { sky: 1, fall: 0.8, eye: 0.7, empty: 0.7, door: 0.6, height: 0.6, red: 0.5, mirror: 0.4, stairs: 0.5, toy: 0.3 },
      base: { time: 'noon' }, noTraits: ['unlit', 'day', 'moved'],
      anomalies: ['doorField', 'upsideHouses', 'edgeFall', 'stairsToSky'],
      sky: (m) => {
        const p = palOf(m);
        const night = m.time === 'night';
        return { top: night ? 0x050510 : p.sky[0], mid: night ? 0x1a1040 : p.sky[1], bot: night ? 0x3a2a60 : p.sky[2], ground: p.ground, sun: [160, 38], sunCol: 0xfff8e0, sunSize: 0.6,
          sunKind: (m.layoutSeed % 3) === 0 ? 'eye' : (m.layoutSeed % 3) === 1 ? 'ring' : 'disc', clouds: 0.3, cloudCol: 0xffffff, stars: night ? 1 : 0.2,
          pattern: 1 + (m.layoutSeed % 3), patA: p.pat[0], patB: p.pat[1], horizon: 0.45,
          fog: [p.sky[2], 30, 170], hemi: [0xffffff, p.ground, 1.2], light: [0xffffff, 1.0] };
      },
      bed: (m) => [{ type: 'drone', notes: [36, 43, 48, 55, 62], k: 0.45 }, { type: 'wind', f: 250, k: 0.3 }, { type: 'choir', notes: [60, 64, 67, 71], vowel: 'o', k: 0.18 }, { type: 'distant', sounds: ['horn', 'chime', 'crossing'], k: 0.2 }],
      music: (m, r) => ({ inst: r.pick(['bell', 'choir', 'organ']), tempo: 0.7, transform: r.pick(['slow', 'reverse', 'normal']), k: 0.4, density: 0.4, transpose: r.pick([-5, 0, 7]) }),
      build(w, m, r) {
        const A = m.anoms, p = palOf(m), S = m.scale || 1;
        const lr = rngOf('plain-layout', m.layoutSeed);
        const ground = w.mat('check', { a: p.a, b: p.b, n: 2 }, { texOpts: { tile: 8 } });
        const edge = A.has('edgeFall') ? 52 : 69;
        w.floor(-edge, -edge, edge, edge, 0.02, ground);
        if (A.has('edgeFall')) {
          // the plain stops; below the lip there is only sky
          w.pit(-70, -70, 70, -edge); w.pit(-70, edge, 70, 70); w.pit(-70, -edge, -edge, edge); w.pit(edge, -edge, 70, edge);
          w.box(0, -6.3, 0, edge * 2, 6, edge * 2, w.col(p.ground), { solid: false });
          w.zone({ x0: -70, x1: 70, z0: -70, z1: 70, y1: -3 }, () => { ds.anomaly.seen('edgeFall'); ds.director.link({ kind: 'fall', motifs: ['fall', 'sky'], key: 'plain:edge', label: 'walked off the edge of the plain' }); });
        }
        // the head, half buried, a door for its mouth
        const hx = lr.range(-30, -18), hz = lr.range(10, 30);
        const stone = w.mat('concrete', { c: 0xd8d0c0 });
        w.box(hx, -2, hz, 14 * S, 12 * S, 12 * S, stone);
        w.box(hx, 10 * S - 2, hz, 14.4 * S, 3 * S, 12.4 * S, w.mat('noise', { c: 0x2a2018, k: 0.6 }), { solid: false });
        for (const s of [-1, 1]) { w.box(hx + s * 3 * S, 5 * S - 2, hz + 6 * S, 2.2 * S, 1.2 * S, 0.3, w.col(0xf8f8f0), { solid: false }); w.box(hx + s * 3 * S, 5.1 * S - 2, hz + 6.1 * S, 0.9 * S, 0.9 * S, 0.3, w.glow(0x2a6ad8), { solid: false }); }
        w.box(hx, 2.6 * S - 2, hz + 6.6 * S, 1.6 * S, 2.4 * S, 1.2 * S, stone, { solid: false });
        const mouth = w.plane(hx, 0, hz + 6.02 * S, 1.6, 2.4, w.glow(0x0a0408), { dyn: true });
        ds.anomaly.door(w, mouth, { key: 'plain:mouth', motifs: ['eye', 'door', 'sleep', 'red'], kind: 'door', label: 'walked into the mouth of the buried head' });
        w.anchor('head', hx + 4, 0, hz + 12, Math.PI, ['spawn', 'being', 'watch']);
        // the chair you can walk under
        const cx = lr.range(14, 28), cz = lr.range(-30, -14), red = w.mat('wood', { c: 0xc8283a });
        for (const a of [-1, 1]) for (const b of [-1, 1]) w.box(cx + a * 5, 0, cz + b * 5, 1.2, 9, 1.2, red);
        w.box(cx, 9, cz, 12, 1.2, 12, red);
        w.box(cx, 10.2, cz - 5.4, 12, 11, 1.2, red, { solid: false });
        w.anchor('chair', cx, 0, cz, 0, ['spawn', 'being', 'sleep']);
        // a house standing alone (it is the house that is always there)
        const ux = lr.range(-10, 10), uz = lr.range(-44, -34);
        w.box(ux, 0, uz, 8, 3.2, 7, w.mat('siding', { c: 0xf0e2b6 }));
        w.prism(ux, 3.2, uz, 8.8, 2.4, 7.8, w.mat('shingle', { c: 0x6a3f3a }), { axis: 'x' });
        const hd = w.plane(ux, 0.02, uz + 3.53, 1.0, 2.1, w.mat('door', { c: 0x7a3a2a, glass: 0xffd890 }), { dyn: true });
        ds.anomaly.door(w, hd, { key: 'plain:house', motifs: ['home', 'childhood', 'door', 'warm'], kind: 'home', label: 'opened the door of a house standing on its own' });
        for (const s of [-1, 1]) w.plane(ux + s * 2.4, 1, uz + 3.53, 1.3, 1.3, ds.look.mat(ds.look.tex('window', { lit: true, curtain: 0xe8b0b0 }), 0xffffff, { glow: true }));
        w.anchor('house', ux, 0, uz + 8, Math.PI, ['door', 'home', 'spawn']);
        // monoliths in a ring, humming
        const mx = lr.range(20, 34), mz = lr.range(14, 30);
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; w.box(mx + Math.cos(a) * 7, 0, mz + Math.sin(a) * 7, 1.6, 7 + (i % 3) * 1.5, 0.6, w.col(0x101014), { ry: -a }); }
        const core = w.blob(mx, 2.2, mz, 0.9, w.glow(0xfff0a0), { dyn: true });
        if (core) { w.each((dt, t) => { core.position.y = 2.2 + Math.sin(t) * 0.4; core.rotation.y = t; }); w.touch(core, { key: 'plain:core', verb: 'hold it', motifs: ['light', 'eye', 'sky'], use: () => ds.director.link({ kind: 'thing', motifs: ['light', 'sky', 'eye'], key: 'plain:core', label: 'held the light inside the ring of stones' }) }); }
        w.anchor('ring', mx, 0, mz - 10, 0, ['being', 'far']);
        // a television the size of a billboard
        const tx = lr.range(-40, -28), tz = lr.range(-24, -8);
        w.box(tx, 0, tz, 1.2, 4, 1.2, w.col(0x3a3a3a));
        w.box(tx, 4, tz, 14, 10, 4, w.col(0x4a4038));
        const ph = ds.director.photoFor('plain', r.fork('bigtv'));
        const scr = w.plane(tx, 5, tz + 2.02, 12, 8, ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 8), 0xffffff, { glow: true }), { dyn: true });
        if (scr) w.touch(scr, { key: 'plain:bigtv', verb: 'watch', gaze: 2.2, reach: 22, motifs: ['photo', 'machine', 'eye'], use: () => ph ? ds.director.link({ kind: 'photo', photo: ph, motifs: ['photo'], key: 'plain:bigtv', label: 'watched the enormous television until it was a place' }) : ds.director.link({ kind: 'phone', motifs: ['machine'], key: 'plain:bigtv', label: 'watched static the size of a building' }) });
        if (!w.mini && scr) ds.audio.loopAt(new T.Vector3(tx, 8, tz + 2), 'static', { k: 0.5, range: 40 });
        // arches: walking under one turns the colours
        for (let i = 0; i < 3; i++) {
          const ax = lr.range(-20, 20), az = lr.range(-10, 40), ry = lr.range(0, Math.PI);
          const c = w.col([0xffffff, 0xf8d0e8, 0xd0f0ff][i]);
          const ca = Math.cos(ry), sa = Math.sin(ry);
          for (const s of [-1, 1]) w.box(ax + ca * s * 2.5, 0, az - sa * s * 2.5, 0.8, 6, 0.8, c);
          w.box(ax, 6, az, 6, 0.8, 0.8, c, { ry });
          w.zone({ x0: ax - 1, x1: ax + 1, z0: az - 1, z1: az + 1 }, () => { ds.look.LOOK.hueTarget += 1.9; ds.anomaly.seen('colourDrift'); ds.audio.play('swell', { k: 0.4 }); });
        }
        // telephone poles marching off to the horizon, a phone at the end
        const poles = [];
        for (let k = 0; k < 9; k++) { const x = 44 - k * 0.5, z = -60 + k * 7.5; ds.env.P.pole(w, x, z, 9 - k * 0.4); poles.push([x, 8.6 - k * 0.4, z]); }
        ds.env.P.wires(w, poles, 0x101010);
        ds.anomaly.phoneBooth(w, 47, -4, { key: 'plain:phone' });
        // floating cubes, one reachable by steps
        for (let k = 0; k < 6; k++) { const b = w.box(lr.range(-50, 50), lr.range(6, 18), lr.range(-50, 50), lr.range(2, 5), lr.range(2, 5), lr.range(2, 5), w.col([p.a, p.b, 0xffffff][k % 3]), { dyn: true, solid: false }); if (b) { const y0 = b.position.y, ph2 = k; w.each((dt, t) => { b.position.y = y0 + Math.sin(t * 0.3 + ph2) * 0.8; b.rotation.y = t * 0.05 * (k % 2 ? 1 : -1); }); } }
        // stairs that climb into the sky and stop
        if (A.has('stairsToSky')) {
          const sx = lr.range(-6, 6), sz = lr.range(8, 20);
          w.stairs(sx, 0, sz, 2, 14, 30, '+z', w.mat('concrete', { c: 0xf8f4ec }));
          for (let k = 0; k < 4; k++) w.box(sx, 0, sz - 12 + k * 8, 0.6, 3.5 * k + 1, 0.6, w.col(0xe8e0d8), { solid: false });
          w.zone({ x0: sx - 1.2, x1: sx + 1.2, z0: sz + 13, z1: sz + 15.5, y0: 12 }, () => { ds.anomaly.seen('stairsToSky'); ds.director.link({ kind: 'fall', motifs: ['sky', 'stairs', 'fall', 'height'], key: 'plain:stairs', label: 'climbed the stairs into the sky and stepped off the top' }); });
          w.anchor('stairsFoot', sx, 0, sz - 18, 0, ['spawn', 'stairs']);
        }
        // a field of doors standing on their own
        if (A.has('doorField')) {
          const fx = lr.range(-8, 8), fz = lr.range(-24, -14);
          for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) {
            const d = ds.anomaly.thing('door');
            d.position.set(fx + (a - 2) * 3.2, 0, fz + (b - 1) * 4.5); d.rotation.y = lr.range(-0.3, 0.3);
            w.add(d);
            ds.anomaly.door(w, d.children[1], { key: 'plain:doorfield:' + a + b, motifs: ['door', 'empty'], kind: 'door', label: 'chose one door out of many' });
          }
          w.zone({ x0: fx - 9, x1: fx + 9, z0: fz - 8, z1: fz + 8 }, () => ds.anomaly.seen('doorField'));
          w.anchor('doors', fx, 0, fz + 10, Math.PI, ['spawn', 'door']);
        }
        // houses hanging upside down from the sky
        if (A.has('upsideHouses')) {
          for (let k = 0; k < 5; k++) {
            const x = lr.range(-40, 40), z = lr.range(-40, 40), y = lr.range(26, 34);
            const c = [0xa9d3c4, 0xf1b7a4, 0xf2e2b6, 0xa9c4e6, 0xd6c3e8][k];
            w.box(x, y, z, 7, 3, 8, w.mat('siding', { c }), { solid: false });
            w.prism(x, y, z, 7.6, -2.3, 8.6, w.mat('shingle', { c: 0x6a3f3a }), { axis: 'z' });
            w.plane(x - 3.52, y + 0.4, z, 1.0, 2.1, w.mat('door', { c: 0x7a3a2a }), { ry: -Math.PI / 2, rx: Math.PI });
          }
          w.each(() => { if (ds.player.PL.pitch > 0.7) ds.anomaly.seen('upsideHouses'); });
        }
        // a well with sky in it
        const wx = lr.range(30, 44), wz = lr.range(30, 44);
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; w.box(wx + Math.cos(a) * 1.6, 0, wz + Math.sin(a) * 1.6, 1.1, 0.9, 0.35, w.mat('brick', { c: 0x9a8a7a }), { ry: -a + Math.PI / 2 }); }
        const hole = w.cyl(wx, 0.05, wz, 1.45, 0.02, ds.look.mat(ds.look.tex('stripes', { a: p.pat[0], b: p.pat[1], n: 8 }), 0xffffff, { glow: true }), { seg: 12, dyn: true });
        if (hole) w.touch(hole, { key: 'plain:well', verb: 'lean over', reach: 3, motifs: ['fall', 'water', 'sky'], use: () => ds.director.link({ kind: 'fall', motifs: ['fall', 'water', 'sky'], key: 'plain:well', label: 'leaned too far over the well and fell into its sky' }) });
        // a tree with an eye in it
        const ex = lr.range(-44, -30), ez = lr.range(30, 44);
        ds.env.P.tree(w, ex, ez, 2.4, lr, { c: 0x2a6a4a });
        const eye = w.blob(ex, 7.5, ez + 2.6, 0.7, w.glow(0xf8f8f0), { dyn: true, detail: 1 });
        if (eye) { const pupil = new T.Mesh(new T.CircleGeometry(0.3, 8), w.col(0x101010)); pupil.position.z = 0.72; eye.add(pupil); w.each(() => { eye.lookAt(gb.render.camera.position); }); }
        // anchors
        w.anchor('start', 0, 0, 0, Math.PI * 0.25, ['spawn']);
        w.anchor('sky', 0, 22, 0, 0, ['sky']);
        w.anchor('far', lr.range(-40, 40), 0, 45, Math.PI, ['far', 'watch', 'being']);
        w.anchor('open', 10, 0, 10, 0, ['being', 'point', 'play', 'sleep']);
        w.walk([[-40, 0], [40, 0]]); w.walk([[0, -40], [0, 40]]); w.walk([[-30, -30], [30, 30]]);
      }
    });
    return {};
  });

  /* ================================================================ PLACE: the bedroom
     A child's bedroom at night: the bed, glow-in-the-dark stars, a television, a window onto the street, a door.
     The game falls asleep here and false awakenings happen here. Following the dog leads here (the childhood home).
     Anomalies it offers: the enormous room (you are very small), the television showing somewhere you have been,
     and the false awakening (it is all right, and then it isn't). */
  DS.module('bedroom', (ds) => {
    ds.env.define({
      id: 'bedroom', name: 'the bedroom you grew up in', short: 'the bedroom', color: '#7a8ad8',
      motifs: { sleep: 1, childhood: 1, home: 0.8, toy: 0.8, window: 0.6, night: 0.6, warm: 0.5, music: 0.4, mirror: 0.3 },
      base: { time: 'night' }, noTraits: ['emptied', 'flooded', 'rain', 'snow', 'ash', 'petals', 'fog'],
      anomalies: ['enormousRoom', 'tvOtherPlace'], beings: { usher: 0.06, giant: 0, shades: 0, fish: 0.05, staticman: 0.05, redwoman: 0.08, sleeper: 0.1, raincoat: 0.25, dog: 0.45 },
      sky: (m) => ds.env.skyFor(m.time, { fog: [0x1a1830, 30, 120], hemi: [0xb0a0d8, 0x302a40, 0.7], light: [0xffd0a0, 0.25] }),
      bed: (m) => [{ type: 'room', k: 0.3 }, { type: 'clock', k: 0.35 }, { type: 'crickets', k: 0.12 }, { type: 'distant', sounds: ['horn', 'crossing'], k: 0.15 }],
      music: (m) => ({ inst: 'musicbox', tempo: 1.2, k: 0.4, density: 0.5, octave: 1 }),
      build(w, m, r) {
        const S = m.anoms.has('enormousRoom') ? 6 : (m.scale || 1);
        if (S > 1.5) ds.anomaly.seen('enormousRoom');
        const X = 3 * S, Z = 2.5 * S, H = 2.7 * S;
        const paper = w.mat('wallpaper', { c: m.time === 'night' ? 0x8a9ad0 : 0xc8d8f0, p: 0xf0e8a0, motif: 'stars' }, { texOpts: { tile: 1.2 * S } });
        const floor = w.mat('wood', { c: 0x9a6a44, planks: true }, { texOpts: { tile: 1.5 * S } });
        w.floor(-X, -Z, X, Z, 0.01, floor);
        w.floor(-X, -Z, X, Z, H, w.col(0x3a3a5a), { ceiling: true });
        // walls: a window in the north wall, the door in the west wall
        w.wall(-X, Z, X, Z, 0, H, 0.2 * S, paper, [{ at: X * 1.2, w: 1.4 * S, y0: 0.9 * S, y1: 2.1 * S }]);
        w.wall(-X, -Z, X, -Z, 0, H, 0.2 * S, paper);
        w.wall(X, -Z, X, Z, 0, H, 0.2 * S, paper);
        w.wall(-X, -Z, -X, Z, 0, H, 0.2 * S, paper, [{ at: Z * 0.6, w: 0.95 * S, y1: 2.1 * S }]);
        w.box(0, 0, Z - 0.12 * S, X * 2, 0.12 * S, 0.04, w.col(0xe8e0d0), { solid: false });
        // glow-in-the-dark stars on the ceiling
        const star = w.glow(0xd8ffb0);
        const sr = rngOf('stars', ds.psyche.state.worldSeed);
        for (let i = 0; i < 28; i++) w.plane(sr.range(-X + 0.3, X - 0.3), H - 0.02, sr.range(-Z + 0.3, Z - 0.3), 0.08 * S, 0.08 * S, star, { flat: true, rx: Math.PI / 2 });
        // the window: night outside, the street's lights far off (or a photograph of somewhere)
        const ph = m.falseWake || m.anoms.has('falseAwakening') ? null : ds.director.photoFor('bedroom', r);
        const view = ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : w.mat('window', { lit: false, glass: 0x1a2a5a, frame: 0xe8e0d0 });
        const win = w.plane(X * 0.2, 0.9 * S, Z + 0.02, 1.4 * S, 1.2 * S, view, { ry: Math.PI, dyn: true });
        w.box(X * 0.2, 0.86 * S, Z - 0.15 * S, 1.6 * S, 0.06 * S, 0.3 * S, w.col(0xe8e0d0), { solid: false });
        if (win) w.touch(win, { key: 'bedroom:window', verb: 'climb out', motifs: ['window', 'night', 'home'], reach: 3 * S, use: () => ds.director.link({ kind: 'window', peek: ph ? ph.place : 'suburb', motifs: ['window', 'night'], key: 'bedroom:window', label: 'climbed out of the bedroom window' }) });
        // curtains
        for (const s of [-1, 1]) w.box(X * 0.2 + s * 0.85 * S, 0.7 * S, Z - 0.16 * S, 0.3 * S, 1.8 * S, 0.06 * S, w.mat('fabric', { c: 0x3a5a9a, p: 0xf0e0a0 }), { solid: false });
        // the bed
        const bx = X - 1.0 * S, bz = -Z + 1.1 * S;
        w.box(bx, 0, bz, 1.2 * S, 0.42 * S, 2.1 * S, w.mat('wood', { c: 0x7a5034 }));
        w.box(bx, 0.42 * S, bz, 1.15 * S, 0.14 * S, 2.05 * S, w.mat('fabric', { c: 0xd85a5a, p: 0xffffff }), { solid: false });
        w.box(bx, 0.56 * S, bz - 0.75 * S, 0.8 * S, 0.12 * S, 0.4 * S, w.col(0xf0f0f0), { solid: false });
        w.box(bx, 0, bz - 1.1 * S, 1.2 * S, 0.9 * S, 0.08 * S, w.mat('wood', { c: 0x7a5034 }), { solid: false });
        const bedRec = w.touch({ at: [bx, 0.4 * S, bz + 0.4 * S], size: [1.1 * S, 0.3 * S, 1.2 * S] }, { key: 'bedroom:bed', verb: 'go back to sleep', motifs: ['sleep', 'home'], use: () => { ds.director.deeper(); ds.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'bedroom:bed', label: 'went back to sleep inside the dream', resolved: ds.beings.deeperTarget() }); } });
        // a dresser with a television
        const dx = -X + 0.5 * S, dz = -Z + 1.4 * S;
        w.box(dx, 0, dz, 0.8 * S, 0.8 * S, 1.4 * S, w.mat('wood', { c: 0xa87a50 }));
        w.box(dx + 0.05 * S, 0.8 * S, dz, 0.55 * S, 0.5 * S, 0.6 * S, w.col(0x3a3430), { solid: false });
        const tvPh = m.anoms.has('tvOtherPlace') ? ds.director.photoFor('bedroom', r.fork('tv')) : null;
        const screen = w.plane(dx + 0.34 * S, 0.88 * S, dz, 0.46 * S, 0.36 * S, tvPh ? ds.look.mat(tvPh.tex, 0xffffff, { glow: true }) : ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 10), 0xffffff, { glow: true }), { ry: Math.PI / 2, dyn: true });
        if (screen) {
          w.touch(screen, { key: 'bedroom:tv', verb: 'watch', gaze: 2.2, reach: 3 * S, motifs: ['machine', 'photo', 'light'], use: () => { if (tvPh) { ds.anomaly.seen('tvOtherPlace'); ds.director.link({ kind: 'photo', photo: tvPh, motifs: ['photo'], key: 'bedroom:tv', label: 'watched the television until it was a place' }); } else ds.director.link({ kind: 'phone', motifs: ['machine', 'light'], key: 'bedroom:tv', label: 'watched the static' }); } });
          ds.audio.loopAt(screen.getWorldPosition(new T.Vector3()), 'static', { k: 0.25, range: 6 * S });
        }
        // a game console on the floor, a rug, a toy box, a bookshelf, a desk lamp, posters
        w.floor(-X * 0.4, -Z * 0.5, X * 0.4, Z * 0.4, 0.02, w.mat('carpet', { c: 0x4a8a6a, p: 0xf0d860 }));
        w.box(-X * 0.2, 0.02, -Z * 0.2, 0.35 * S, 0.08 * S, 0.25 * S, w.col(0x8a8a90), { solid: false });
        const toy = w.box(X * 0.55, 0, Z * 0.55, 0.9 * S, 0.55 * S, 0.6 * S, w.mat('stripes', { a: 0xf0c838, b: 0x3a8ad8, n: 6, v: true }), { dyn: true });
        if (toy) w.touch(toy, { key: 'bedroom:toybox', verb: 'open', motifs: ['toy', 'childhood'], use: () => ds.director.link({ kind: 'thing', motifs: ['toy', 'childhood', 'shop'], key: 'bedroom:toybox', label: 'climbed into the toy box' }) });
        w.box(-X + 0.2 * S, 0, Z - 0.8 * S, 0.35 * S, 1.9 * S, 1.2 * S, w.mat('wood', { c: 0x8a5a3a }));
        for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) w.box(-X + 0.25 * S, (0.08 + i * 0.46) * S, Z - 1.3 * S + k * 0.17 * S, 0.22 * S, 0.3 * S, 0.12 * S, w.col([0xc83a3a, 0x3a6ad8, 0xf0c838, 0x3ac87a, 0xe8e0d0][(i + k) % 5]), { solid: false });
        w.sign(X - 0.03, 1.4 * S, 0.4 * S, 0.8 * S, 1.1 * S, 'STAR\nPILOT\n2', { ry: -Math.PI / 2, bg: '#1a1a4a', fg: '#f0d860', glow: false, w: 96, h: 128 });
        w.sign(-X * 0.3, 1.5 * S, -Z + 0.03, 1.0 * S, 0.7 * S, 'THE MOON\nIS A DOOR', { bg: '#e8d8c0', fg: '#3a2a6a', glow: false, w: 128, h: 96 });
        const lampHead = w.cyl(bx - 0.9 * S, 0.62 * S, -Z + 0.3 * S, 0.12 * S, 0.18 * S, w.glow(0xffe0a0), { rTop: 0.06 * S, seg: 8 });
        w.box(bx - 0.9 * S, 0, -Z + 0.3 * S, 0.4 * S, 0.62 * S, 0.4 * S, w.mat('wood', { c: 0xa87a50 }));
        w.light(bx - 0.9 * S, 1.0 * S, -Z + 0.5 * S, 0xffc890, 1.2, 6 * S);
        w.light(X * 0.2, 1.5 * S, Z - 0.6 * S, 0x6a7ad8, 0.6, 7 * S);
        // the door to the hall, and the closet
        const door = w.plane(-X + 0.02, 0, -Z + Z * 0.6 + 0.0, 0.95 * S, 2.1 * S, w.mat('door', { c: 0xe8e0d0 }), { ry: Math.PI / 2, dyn: true });
        ds.anomaly.door(w, door, { key: 'bedroom:door', motifs: ['door', 'home', 'night'], kind: 'door', label: 'opened the bedroom door' });
        const closet = w.plane(0, 0, -Z + 0.02, 1.2 * S, 2.1 * S, w.mat('wood', { c: 0xd8c8a8, planks: true }), { dyn: true });
        if (closet) w.touch(closet, { key: 'bedroom:closet', verb: 'open', motifs: ['night', 'empty', 'eye'], use: () => { ds.psyche.observe('dark'); ds.director.link({ kind: 'thing', motifs: ['night', 'empty', 'eye'], key: 'bedroom:closet', label: 'stepped into the closet' }); } });
        // an alarm clock (the false awakening starts here)
        const clock = w.box(bx - 0.9 * S, 0.8 * S, -Z + 0.3 * S, 0.22 * S, 0.12 * S, 0.1 * S, w.col(0x2a2a2a), { solid: false, dyn: true });
        if (clock) {
          const face = new T.Mesh(new T.PlaneGeometry(0.2, 0.1), ds.look.mat(ds.look.textTex(m.anoms.has('falseAwakening') ? '7:00' : '3:33', { bg: '#100808', fg: '#ff3030', w: 64, h: 32, glow: true }), 0xffffff, { glow: true }));
          face.position.set(0, 0, 0.051); clock.add(face); clock.rotation.y = 0;
          w.data.clockFace = face;
        }
        // anchors: lying in bed is where the dream starts and ends
        w.anchor('start', bx, 0.42 * S, bz + 0.3 * S, -Math.PI / 2, ['spawn', 'sleep']);
        w.anchor('door', -X + 0.8 * S, 0, -Z + Z * 0.6, Math.PI / 2, ['door', 'home', 'spawn']);
        w.anchor('window', X * 0.2, 0, Z - 0.8 * S, Math.PI, ['window']);
        w.anchor('rug', -X * 0.1, 0, 0, 0, ['being', 'play']);
        w.anchor('corner', -X * 0.6, 0, Z * 0.6, 0, ['being', 'watch', 'far']);
        w.walk([[-X * 0.6, 0], [X * 0.4, Z * 0.3]], ['room']);
        // the false awakening: everything is right, and then slowly it isn't
        if (m.anoms.has('falseAwakening')) falseAwakening(w, m, r, S);
      }
    });
    function falseAwakening(w, m, r, S) {
      let t = 0, stage = 0;
      ds.audio.play('chime', { k: 0.4, delay: 1 });
      ds.ui.caption('You wake up.', 3.5);
      w.each((dt) => {
        t += dt;
        if (stage === 0 && t > r.range(16, 26)) { stage = 1; ds.look.LOOK.hueTarget += 0.6; if (w.data.clockFace) w.data.clockFace.material = ds.look.mat(ds.look.textTex('7:6Ɛ', { bg: '#100808', fg: '#ff3030', w: 64, h: 32, glow: true }), 0xffffff, { glow: true }); }
        if (stage === 1 && t > 34) { stage = 2; ds.anomaly.seen('falseAwakening'); ds.audio.speak({ dur: 2.4, k: 0.4, muffled: true, at: [-3 * S, 1.5, -1] }); ds.look.LOOK.warpTarget += 0.08; ds.audio.setMusic({ inst: 'musicbox', tempo: 0.7, transform: 'reverse', k: 0.4 }); }
      });
    }
    return {};
  });

  /* ================================================================ MUTATE
     How a place has changed since the last time. A mutation (m) is everything a place's build reads:

       { place, visit, normal, time, weather, scale, age, missing, shuffled, layoutSeed, hue, sat, warp, gravity,
         lightsOut, flooded, watchingSun, anoms: Set, loops, notes: ['older', ...], seed }

     The first visit is close to the place as it "really" is. Later visits drift with the subconscious: familiarity and
     instability change things more; some visits are exactly the same as before (unpredictability needs a baseline).
     The layout seed is the place's own, kept forever in the psyche, so a revisited place is recognisable; when its
     buildings move, the seed moves with them. A link can force a change (cold: snowed in; a vehicle: decades older). */
  DS.module('mutate', (ds) => {
    const TRAITS = {
      older: { w: (b, v) => 0.4 + v * 0.1, apply: (m, r) => { m.age = r.range(0.45, 0.85); }, note: 'older' },
      enormous: { w: (b) => 0.3 + b.warp * 0.3, apply: (m, r) => { m.scale = r.pick([1.6, 2, 2.6]); }, note: 'enormous' },
      snow: { w: (b) => 0.3 + b.homeward * 0.2, apply: (m) => { m.weather = 'snow'; }, note: 'snowed in' },
      rain: { w: (b) => 0.3 + b.darkness * 0.4, apply: (m) => { m.weather = 'rain'; }, note: 'in the rain' },
      fog: { w: (b) => 0.3 + b.emptiness * 0.4, apply: (m) => { m.weather = 'fog'; }, note: 'in fog' },
      ash: { w: (b) => 0.08 + b.darkness * 0.25, apply: (m) => { m.weather = 'ash'; }, note: 'under falling ash' },
      petals: { w: (b) => 0.1 + b.homeward * 0.2, apply: (m) => { m.weather = 'petals'; }, note: 'full of petals' },
      night: { w: (b) => 0.4 + b.darkness * 0.6, apply: (m) => { m.time = 'night'; }, note: 'at night' },
      day: { w: (b) => 0.3 + (1 - b.darkness) * 0.3, apply: (m, r) => { m.time = r.pick(['day', 'noon', 'dawn', 'afternoon']); }, note: 'at another hour' },
      emptied: { w: (b) => 0.2 + b.emptiness * 0.7, apply: (m, r) => { m.missing = r.range(0.3, 0.75); }, note: 'half missing' },
      moved: { w: (b, v) => 0.2 + b.mutation * 0.5, apply: (m, r) => { m.shuffled = true; m.layoutSeed = hash(m.layoutSeed, 'moved', r()); }, note: 'rearranged' },
      recolor: { w: (b) => 0.3 + b.warp * 0.3, apply: (m, r) => { m.hue = r.range(0.6, 2.6) * r.sign(); m.sat = r.range(0.8, 1.5); }, note: 'the wrong colour' },
      flooded: { w: (b) => 0.15 + b.homeward * 0.1, apply: (m, r) => { m.flooded = r.range(0.2, 0.6); }, note: 'flooded' },
      unlit: { w: (b) => 0.1 + b.darkness * 0.5, apply: (m) => { m.lightsOut = true; if (m.time === 'day' || m.time === 'noon') m.time = 'dusk'; }, note: 'with the lights out' },
      light: { w: (b) => 0.12 + b.warp * 0.4, apply: (m, r) => { m.gravity = r.pick([0.35, 0.5]); }, note: 'light as a feather' },
      warped: { w: (b) => b.warp * 0.8, apply: (m, r) => { m.warp = r.range(0.05, 0.16); }, note: 'bending' },
      watched: { w: (b) => 0.05 + b.watchers * 0.4, apply: (m) => { m.watchingSun = true; }, note: 'watched from the sky' }
    };
    const CLASH = { snow: ['rain', 'fog', 'ash', 'petals'], rain: ['snow', 'fog', 'ash', 'petals'], fog: ['snow', 'rain'], ash: ['snow', 'rain', 'petals'], petals: ['snow', 'rain', 'ash'], night: ['day'], day: ['night', 'unlit'] };

    // generate(placeId, { force: { trait: true }, older, rng, anoms }) -> m
    function generate(id, o) {
      o = o || {};
      const place = ds.env.get(id), mem = ds.psyche.place(id), b = ds.psyche.bias();
      const r = o.rng || rngOf('mutate', ds.director.seed, id, ds.director.transitions);
      const m = { place: id, visit: mem.visits, normal: false, time: place.base.time || 'day', weather: place.base.weather || 'clear', scale: 1, age: 0, missing: 0,
        shuffled: false, layoutSeed: mem.layoutSeed || mem.seed, hue: 0, sat: 1, warp: 0, gravity: 1, lightsOut: false, flooded: 0, watchingSun: false,
        anoms: new Set(), loops: 0, notes: [], seed: r.int(0, 2147483647), traits: [] };
      const forced = Object.keys(o.force || {});
      const first = mem.visits === 0;
      // exactly as it was: the baseline that makes the changes count
      const normalChance = first ? 0.6 : 0.18 + (1 - b.mutation) * 0.22;
      if (!forced.length && r.chance(normalChance)) { m.normal = true; m.notes.push(first ? 'as it is' : 'exactly as before'); }
      else {
        const want = forced.length ? 0 : first ? 1 : 1 + (r.chance(b.mutation) ? 1 : 0) + (r.chance(b.warp * 0.6) ? 1 : 0);
        const taken = new Set();
        const take = (k) => { if (taken.has(k) || (CLASH[k] || []).some((c) => taken.has(c))) return; taken.add(k); TRAITS[k].apply(m, r); m.traits.push(k); m.notes.push(TRAITS[k].note); };
        for (const k of forced) if (TRAITS[k]) take(k);
        const pool = Object.keys(TRAITS).filter((k) => !(place.noTraits || []).includes(k));
        for (let i = 0; i < want; i++) take(r.weighted(pool.map((k) => [k, TRAITS[k].w(b, mem.visits)])));
      }
      if (o.older) { m.age = clamp(Math.max(m.age, 0.55) + 0.25, 0, 0.95); if (!m.notes.includes('older')) m.notes.push('decades older'); }
      // a layout that has moved stays moved: the place remembers
      if (m.shuffled) mem.layoutSeed = m.layoutSeed;
      // anomalies for this visit (the director adds generic ones; the place's own are picked here)
      const own = place.anomalies || [];
      const nA = m.normal ? (r.chance(0.35) ? 1 : 0) : r.int(1, 2 + Math.round(b.warp * 2));
      for (const a of r.shuffle(own).slice(0, nA)) m.anoms.add(a);
      for (const a of o.anoms || []) m.anoms.add(a);
      return m;
    }
    // The grade a mutation asks of the picture: hue, saturation, age tint, warp.
    function grade(m) {
      const b = ds.psyche.bias(), L = ds.look.LOOK;
      L.hueTarget = m.hue || 0;
      L.satTarget = (m.sat || 1) * (1 - m.age * 0.45) * (m.weather === 'fog' ? 0.75 : 1);
      L.ageTarget = m.age * 0.7;
      L.warpTarget = (m.warp || 0) + b.warp * 0.035;
      L.brightTarget = 1;
    }
    const describe = (m) => m.notes.length ? m.notes.join(', ') : 'as it is';
    return { TRAITS, generate, grade, describe };
  });

  /* ================================================================ LINKS
     The subconscious association engine: when something is touched, where does the dream go next?

     A touch carries a kind and motifs ({ kind: 'door', motifs: ['door', 'home'], key: 'suburb:door' }). Resolution:
       1. Symbolic kinds have their own logic: a photograph leads into the photographed place; cold leads somewhere
          snowed in; following the dog leads home; a vehicle leads to a place from an earlier dream, decades older;
          a fall drops you from the sky; sleeping inside a dream wakes you into the bedroom (which is still a dream).
       2. Otherwise every place is scored: motif overlap with what was touched, the subconscious (nostalgia pulls
          toward home, anxiety toward night and emptiness, absurdity toward the plain), memory (a thing that led
          somewhere before tends to again), novelty or familiarity, and each object's own hidden affinity (a hash of
          the world seed and the object: the same thing keeps leading to the same unlikely place across dreams).
       3. Sometimes there is no reason at all: an irrational link picks any place and a wild mutation.
     Everything is drawn from the dream seed and the number of transitions so far, so a seed replays.  */
  DS.module('links', (ds) => {
    const ENTRY = { door: ['door', 'spawn'], home: ['door', 'home', 'spawn'], window: ['window', 'spawn'], fall: ['sky'], edge: ['spawn'], vehicle: ['vehicle', 'spawn'],
      photo: ['photo', 'spawn'], cold: ['spawn'], sleep: ['sleep', 'spawn'], water: ['water', 'spawn'], phone: ['spawn'], thing: ['spawn'], being: ['spawn'], stairs: ['stairs', 'spawn'], dog: ['door', 'home', 'spawn'] };
    const STYLE = { door: 'flash', home: 'flash', window: 'develop', fall: 'fall', edge: 'fade', vehicle: 'fade', photo: 'develop', cold: 'white', sleep: 'blink', water: 'melt', phone: 'static', thing: 'flash', being: 'blink', stairs: 'fade', dog: 'flash', irrational: 'melt' };

    function score(id, touch, cur, b, r) {
      const P = ds.env.get(id), mem = ds.psyche.place(id);
      let s = 0.25;
      for (const mo of touch.motifs || []) s += (P.motifs[mo] || 0) * 1.1;
      s += b.homeward * ((P.motifs.home || 0) + (P.motifs.childhood || 0)) * 0.6;
      s += b.darkness * (P.motifs.night || 0) * 0.6 + b.emptiness * (P.motifs.empty || 0) * 0.5;
      s += ds.psyche.v.absurdity * (P.motifs.sky || 0) * 0.5;
      s += mem.visits === 0 ? b.novelty * 0.8 : ds.psyche.v.familiarity * 0.4;
      if (id === cur) s += b.loops * 0.9 - 0.55;
      // memory: this object led there before
      const l = ds.psyche.state.links[cur + '>' + id];
      if (l && touch.key && l.via[touch.key]) s += ds.psyche.v.familiarity * 1.2 + 0.2;
      // the object's own hidden affinity, constant for this dreamer
      const aff = rngOf('affinity', ds.psyche.state.worldSeed, touch.key || 'thing');
      if (aff.pick(ds.env.list()) === id) s += 0.7;
      // places this dream has already been: a little less likely, unless repetition runs high
      if ((ds.director.visited[id] || 0) > 0) s -= 0.25 * (1 - b.loops);
      return Math.max(0.02, s * r.range(0.75, 1.25));
    }

    // resolve(touch) -> { place, m, entrance, kind, style, irrational, reason }
    function resolve(touch) {
      const D = ds.director, cur = D.place ? D.place.id : null;
      const r = rngOf('link', D.seed, D.transitions, touch.key || touch.kind);
      const b = ds.psyche.bias();
      const places = ds.env.list().filter((id) => !ds.env.get(id).hidden);
      let place = null, mo = {}, kind = touch.kind || 'thing', reason = 'association', irrational = false;
      // symbolic links
      if (kind === 'photo' && touch.photo) { place = touch.photo.place; mo = { force: {} }; if (touch.photo.time) mo.time = touch.photo.time; reason = 'into the photograph'; }
      else if (kind === 'cold') { place = r.weighted(places.filter((p) => p !== 'bedroom' || r.chance(0.2)).map((p) => [p, p === cur ? 0.3 : 1 + (ds.env.get(p).motifs.home || 0)])); mo = { force: { snow: true, night: r.chance(0.6) } }; reason = 'cold'; }
      else if (kind === 'home' || kind === 'dog') { place = r.chance(0.7 + b.homeward * 0.2) ? 'bedroom' : 'suburb'; mo = { force: r.chance(0.5) ? { night: true } : {} }; reason = 'home'; }
      else if (kind === 'vehicle') {
        const past = Object.entries(ds.psyche.state.places).filter(([id, p]) => p.visits > 0 && id !== cur && ds.env.get(id)).map(([id]) => id);
        place = past.length ? r.pick(past) : r.pick(places.filter((p) => p !== cur));
        mo = { older: true }; reason = 'an earlier place, decades older';
      }
      else if (kind === 'sleep') { place = 'bedroom'; mo = { force: { night: true } }; reason = 'waking (not really)'; }
      else if (kind === 'fall' && r.chance(0.5)) { place = r.chance(0.5) ? 'plain' : r.pick(places); reason = 'falling'; }
      else if (kind === 'window' && touch.peek) { place = touch.peek; reason = 'through the window'; }
      // no reason at all
      if (!place && r.chance(b.irrational * 0.5)) {
        place = r.pick(places); irrational = true; reason = 'no reason';
        const wild = r.shuffle(Object.keys(ds.mutate.TRAITS)).slice(0, r.int(1, 3));
        mo = { force: Object.fromEntries(wild.map((k) => [k, true])) };
      }
      if (!place) place = r.weighted(places.map((id) => [id, score(id, touch, cur, b, r)]));
      if (touch.forcePlace) place = touch.forcePlace;
      const m = ds.mutate.generate(place, Object.assign({ rng: r.fork('m') }, mo));
      if (mo.time) m.time = mo.time;
      // where in the place the dream arrives
      const want = ENTRY[kind] || ['spawn'];
      return { place, m, entrance: want, kind, style: irrational ? STYLE.irrational : STYLE[kind] || 'flash', irrational, reason };
    }
    // For the dev panel: how this touch would be scored right now, without going anywhere.
    function explain(touch) {
      const D = ds.director, cur = D.place ? D.place.id : null, b = ds.psyche.bias(), r = rngOf('explain', D.seed, D.transitions, touch.key || touch.kind);
      return ds.env.list().map((id) => [id, Number(score(id, touch, cur, b, r).toFixed(2))]).sort((a, c) => c[1] - a[1]);
    }
    return { resolve, explain, ENTRY, STYLE };
  });

  /* ================================================================ BEINGS
     The recurring inhabitants. Each has an identity kept in the psyche (how often seen, met, touched, followed),
     a silhouette, a way of moving and a behaviour. They turn up in unrelated places: once one has appeared in a
     dream it is more likely to appear again later in the same dream, and across dreams it comes back.

       dog        trots ahead and waits for you; follow it long enough and it takes you home
       usher      very tall, a long coat and a hat; stands far off, facing you; closer each time you look away
       raincoat   a child in a yellow raincoat who does what you do, mirrored; runs if you come close
       staticman  a man with a television for a head, walking his route; his screen shows somewhere
       redwoman   a woman in red who points at things, then walks toward them
       sleeper    someone asleep on the ground; lie down beside them and the dream goes deeper
       giant      a figure on the horizon, as tall as a building, that slowly turns its head
       fish       lantern fish drifting through the air in a school
       shades     people far off who are gone when you get there */
  DS.module('beings', (ds) => {
    const NAMES = { dog: 'the dog', usher: 'the tall one in the long coat', raincoat: 'the child in the yellow raincoat', staticman: 'the man with a television for a head',
      redwoman: 'the woman in red', sleeper: 'someone sleeping', giant: 'the giant on the horizon', fish: 'the lantern fish', shades: 'people who were not there' };
    const LIST = [];
    const M = (c, o) => ds.look.mat(null, c, o);
    const groundY = (x, z, y) => gb.level.groundAt(x, z, y === undefined ? 50 : y + 0.4, 0.15, 0.45).y;

    // ---- silhouettes: low-poly figures with pivoting limbs
    function part(g, geo, mat, x, y, z) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.userData.noBatch = true; g.add(m); return m; }
    function limb(parent, len, thick, mat, x, y, z) { const piv = new T.Group(); piv.position.set(x, y, z); parent.add(piv); part(piv, new T.BoxGeometry(thick, len, thick), mat, 0, -len / 2, 0); return piv; }
    function humanoid(o) {
      const g = new T.Group(), H = o.h || 1.7, k = H / 1.7;
      const body = M(o.body), legs = M(o.legs || o.body), skin = M(o.skin || 0xe0b8a0);
      const hip = 0.85 * k * (o.legLen || 1);
      const torsoH = (o.torso || 0.62) * k;
      const torso = part(g, new T.BoxGeometry(0.4 * k * (o.wide || 1), torsoH, 0.24 * k), body, 0, hip + torsoH / 2, 0);
      const P = { g, torso, legL: limb(g, hip, 0.13 * k, legs, -0.1 * k, hip, 0), legR: limb(g, hip, 0.13 * k, legs, 0.1 * k, hip, 0),
        armL: limb(g, 0.62 * k * (o.armLen || 1), 0.1 * k, o.sleeve ? M(o.sleeve) : body, -0.25 * k * (o.wide || 1), hip + torsoH - 0.04, 0),
        armR: limb(g, 0.62 * k * (o.armLen || 1), 0.1 * k, o.sleeve ? M(o.sleeve) : body, 0.25 * k * (o.wide || 1), hip + torsoH - 0.04, 0), H };
      const neck = hip + torsoH;
      const head = new T.Group(); head.position.set(0, neck + 0.02, 0); g.add(head); P.head = head;
      if (o.headKind === 'tv') {
        part(head, new T.BoxGeometry(0.42, 0.34, 0.36), M(0x4a4038), 0, 0.17, 0);
        P.screen = part(head, new T.PlaneGeometry(0.32, 0.24), ds.look.mat(ds.look.liveTex(32, ds.look.staticFrame, 8), 0xffffff, { glow: true }), 0, 0.18, 0.181);
        part(head, new T.BoxGeometry(0.02, 0.2, 0.02), M(0x8a8a8a), 0.08, 0.42, 0).rotation.z = -0.4;
      } else {
        part(head, new T.BoxGeometry(0.2 * k, 0.24 * k, 0.21 * k), o.faceless ? M(o.faceCol || 0x1a1a1e) : skin, 0, 0.12 * k, 0);
        if (o.hat) { part(head, new T.CylinderGeometry(0.34 * k, 0.34 * k, 0.03, 10), M(o.hat), 0, 0.27 * k, 0); part(head, new T.CylinderGeometry(0.14 * k, 0.16 * k, 0.22 * k, 8), M(o.hat), 0, 0.37 * k, 0); }
        if (o.hood) { part(head, new T.BoxGeometry(0.27 * k, 0.3 * k, 0.27 * k), M(o.hood), 0, 0.14 * k, -0.02); part(head, new T.BoxGeometry(0.17 * k, 0.16 * k, 0.02), M(0x1a1a1a), 0, 0.12 * k, 0.13 * k); }
        if (o.hair) { part(head, new T.BoxGeometry(0.24 * k, 0.5 * k, 0.24 * k), M(o.hair), 0, -0.02 * k, -0.015); part(head, new T.BoxGeometry(0.22 * k, 0.34 * k, 0.02), M(o.hair), 0, 0.06 * k, 0.115 * k); }
        if (o.cap) part(head, new T.BoxGeometry(0.24, 0.07, 0.3), M(o.cap), 0, 0.26, 0.04);
      }
      if (o.coat) part(g, new T.BoxGeometry(0.46 * k, hip * 0.8, 0.28 * k), body, 0, hip * 0.62, 0);
      if (o.skirt) part(g, new T.CylinderGeometry(0.2 * k, 0.36 * k, hip * 0.75, 8), body, 0, hip * 0.66, 0);
      g.userData.parts = P;
      return g;
    }
    function dogFigure() {
      const g = new T.Group(), fur = M(0xd8a868), dark = M(0x6a4a2a), white = M(0xf0e8d8);
      part(g, new T.BoxGeometry(0.28, 0.24, 0.6), fur, 0, 0.42, 0);
      const head = new T.Group(); head.position.set(0, 0.56, 0.32); g.add(head);
      part(head, new T.BoxGeometry(0.24, 0.22, 0.24), fur, 0, 0.05, 0.05); part(head, new T.BoxGeometry(0.14, 0.1, 0.14), white, 0, 0, 0.2); part(head, new T.BoxGeometry(0.05, 0.04, 0.03), dark, 0, 0.04, 0.27);
      for (const s of [-1, 1]) { const e = part(head, new T.ConeGeometry(0.05, 0.12, 4), fur, s * 0.08, 0.2, 0.02); e.rotation.z = -s * 0.2; }
      const tail = new T.Group(); tail.position.set(0, 0.52, -0.3); g.add(tail); part(tail, new T.BoxGeometry(0.06, 0.06, 0.22), fur, 0, 0.06, -0.08).rotation.x = -0.9;
      const legs = [];
      for (const [x, z] of [[-0.1, 0.22], [0.1, 0.22], [-0.1, -0.22], [0.1, -0.22]]) legs.push(limb(g, 0.32, 0.07, fur, x, 0.32, z));
      g.userData.parts = { head, tail, legs, H: 0.7 };
      return g;
    }
    function figure(kind) {
      switch (kind) {
        case 'dog': return dogFigure();
        case 'usher': return humanoid({ h: 2.6, body: 0x1e1c22, legs: 0x141216, faceless: true, faceCol: 0x0e0e10, hat: 0x141216, coat: true, legLen: 1.15, armLen: 1.25, wide: 0.85 });
        case 'raincoat': return humanoid({ h: 1.15, body: 0xf0c828, legs: 0x3a3a48, hood: 0xf0c828, skin: 0xe8c8b0, wide: 1.2, coat: true });
        case 'staticman': return humanoid({ h: 1.78, body: 0x5a5e66, legs: 0x4a4e56, headKind: 'tv', sleeve: 0x5a5e66 });
        case 'redwoman': return humanoid({ h: 1.72, body: 0xb8202e, legs: 0xe0c0b0, skin: 0xe8d0c0, hair: 0x0a0a0c, skirt: true, sleeve: 0xb8202e });
        case 'sleeper': return humanoid({ h: 1.65, body: 0x8aa0c8, legs: 0x6a7a98, skin: 0xe0c0a8, hair: 0x3a2a20 });
        case 'shade': return flatten(humanoid({ h: 1.7, body: 0x2a2630, legs: 0x221e28, faceless: true, faceCol: 0x2a2630 }));
        case 'giant': return humanoid({ h: 46, body: 0x2a2838, legs: 0x22202e, faceless: true, faceCol: 0xf0e8c0 });
        default: return humanoid({ h: 1.7, body: 0x888888 });
      }
    }
    // A figure that never moves its limbs, merged into one mesh per material (fewer draw calls).
    function flatten(g) {
      g.updateMatrixWorld(true);
      const by = new Map();
      g.traverse((o) => { if (o.isMesh) { const l = by.get(o.material) || []; l.push({ geo: o.geometry.clone(), matrix: o.matrixWorld.clone() }); by.set(o.material, l); } });
      const out = new T.Group();
      for (const [mat, list] of by) { const geo = ds.build.mergeList(list, false); if (geo) { const mesh = new T.Mesh(geo, mat); mesh.userData.noBatch = true; out.add(mesh); } }
      return out;
    }
    function walkPose(P, phase, amt) {
      if (!P) return;
      const s = Math.sin(phase) * amt;
      if (P.legL) { P.legL.rotation.x = s; P.legR.rotation.x = -s; P.armL.rotation.x = -s * 0.8; P.armR.rotation.x = s * 0.8; }
      if (P.legs) { P.legs[0].rotation.x = s; P.legs[3].rotation.x = s; P.legs[1].rotation.x = -s; P.legs[2].rotation.x = -s; }
    }

    // ---- moving on the ground: step toward a point, stop at walls
    function stepToward(b, tx, tz, speed, dt) {
      const o = b.obj, dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
      if (d < 0.05) return 0;
      const st = Math.min(d, speed * dt), nx = o.position.x + dx / d * st, nz = o.position.z + dz / d * st;
      const gy = groundY(nx, nz, o.position.y);
      if (gy > o.position.y + 0.45) { b.blocked = (b.blocked || 0) + dt; return 0; }
      b.blocked = 0;
      o.position.x = nx; o.position.z = nz; o.position.y = damp(o.position.y, gy, 12, dt);
      const yaw = Math.atan2(dx, dz);
      o.rotation.y += angDiff(o.rotation.y, yaw) * Math.min(1, dt * 6);
      b.phase = (b.phase || 0) + st * (b.stride || 3.2);
      return st;
    }
    const P0 = () => ds.player.pos;
    const distP = (o) => Math.hypot(o.position.x - P0().x, o.position.z - P0().z);
    const faceP = (b, dt, k) => { const o = b.obj, yaw = Math.atan2(P0().x - o.position.x, P0().z - o.position.z); o.rotation.y += angDiff(o.rotation.y, yaw) * Math.min(1, dt * (k || 3)); };

    // ---- behaviours
    const BEHAVE = {
      dog(b, dt, t) {
        const d = distP(b.obj), w = b.world;
        const nav = b.data.path;
        if (!b.data.goal) b.data.goal = pickAhead(b);
        const goal = b.data.goal;
        if (d > 11 && !b.data.leading) { faceP(b, dt); b.data.wait = (b.data.wait || 0) + dt; walkPose(b.parts, 0, 0); if (b.data.wait > 3 && d < 30) { b.data.leading = true; } }
        else {
          const moved = stepToward(b, goal[0], goal[1], d > 7 ? 1.2 : 2.6, dt);
          walkPose(b.parts, b.phase * 1.6, moved ? 0.6 : 0);
          if (moved && d < 9) { b.data.followed = (b.data.followed || 0) + dt; }
          if (Math.hypot(b.obj.position.x - goal[0], b.obj.position.z - goal[1]) < 0.6 || b.blocked > 0.5) { b.data.goal = pickAhead(b); }
          if (d > 13) b.data.leading = false;
        }
        b.parts.tail.rotation.y = Math.sin(t * 9) * 0.5;
        if (b.data.followed > 22 && !b.data.home && d < 8) {
          b.data.home = true; ds.psyche.observe('follow'); ds.psyche.being('dog').followed++;
          ds.audio.play('bark', { at: b.obj.position });
          ds.director.link({ kind: 'dog', motifs: ['dog', 'home', 'childhood'], key: 'dog:follow', delay: 1.4, label: 'followed the dog' });
        }
        if (t - (b.data.barkT || 0) > 14 && Math.random() < dt * 0.1) { b.data.barkT = t; ds.audio.play('bark', { at: b.obj.position, k: 0.6 }); }
      },
      usher(b, dt, t) {
        const o = b.obj, d = distP(o);
        faceP(b, dt, 1.5);
        const seenNow = ds.player.sees(o.position.clone().setY(o.position.y + 1.6), 1.2);
        if (seenNow) { b.data.seenT = (b.data.seenT || 0) + dt; b.data.awayT = 0; } else b.data.awayT = (b.data.awayT || 0) + dt;
        // closer each time you look away (the stalker), or gone when approached
        if (d < 7 && seenNow) { vanish(b); return; }
        if (!seenNow && b.data.awayT > 4 && b.data.seenT > 1) {
          b.data.seenT = 0; b.data.moves = (b.data.moves || 0) + 1;
          const P = P0(), ang = Math.atan2(o.position.x - P.x, o.position.z - P.z) + (Math.random() - 0.5) * 0.8;
          const nd = Math.max(9, d * (ds.director.m.anoms.has('stalker') ? 0.62 : 0.95));
          const nx = P.x + Math.sin(ang) * nd, nz = P.z + Math.cos(ang) * nd;
          if (groundY(nx, nz, 0) < 0.6) { o.position.set(nx, groundY(nx, nz, 0), nz); if (b.data.moves === 3) ds.anomaly.seen('stalker'); }
        }
      },
      raincoat(b, dt, t) {
        const o = b.obj, P = P0(), hero = ds.player.hero.state;
        if (!b.data.origin) { b.data.origin = o.position.clone(); b.data.pOrigin = P.clone(); }
        const d = distP(o);
        if (d < 2.3 || b.data.flee > 0) {   // too close: runs away and laughs
          if (!b.data.flee) { b.data.flee = 3; ds.audio.speak({ at: o.position, dur: 0.8, child: true, pitch: 330, k: 0.5 }); }
          b.data.flee -= dt;
          const ax = o.position.x - P.x, az = o.position.z - P.z, L = Math.hypot(ax, az) || 1;
          const mv = stepToward(b, o.position.x + ax / L * 3, o.position.z + az / L * 3, 4.2, dt);
          walkPose(b.parts, b.phase * 1.4, mv ? 0.9 : 0);
          if (b.data.flee <= 0) { b.data.flee = 0; b.data.origin = o.position.clone(); b.data.pOrigin = P.clone(); }
          return;
        }
        // imitation: moves as she moves, mirrored left-right across her line of sight
        const vx = hero.vel.x, vz = hero.vel.z, sp = Math.hypot(vx, vz);
        const fx = o.position.x - P.x, fz = o.position.z - P.z, L = Math.hypot(fx, fz) || 1, nx = fx / L, nz = fz / L;
        const dot = vx * nx + vz * nz, mx = vx - 2 * dot * nx, mz = vz - 2 * dot * nz;   // her velocity, reflected in the plane between them
        if (sp > 0.2) { stepToward(b, o.position.x + mx, o.position.z + mz, sp, dt); walkPose(b.parts, b.phase * 1.4, 0.6); }
        else { walkPose(b.parts, 0, 0); faceP(b, dt, 2); }
        if (sp < 0.2) b.parts.head.rotation.y = Math.sin(t * 0.7) * 0.3;
        if (!b.data.noted && sp > 1 && d < 16 && ds.player.sees(o.position, 1)) { b.data.mimT = (b.data.mimT || 0) + dt; if (b.data.mimT > 3) { b.data.noted = true; ds.director.note('mimic'); } }
      },
      staticman(b, dt, t) {
        const path = b.data.path;
        if (!path) { walkPose(b.parts, 0, 0); return; }
        const tgt = path.points[b.data.i];
        const moved = stepToward(b, tgt[0], tgt[1], 1.15, dt);
        walkPose(b.parts, b.phase, 0.45);
        if (!moved || Math.hypot(b.obj.position.x - tgt[0], b.obj.position.z - tgt[1]) < 0.4) { b.data.i += b.data.dir; if (b.data.i >= path.points.length || b.data.i < 0) { b.data.dir *= -1; b.data.i += 2 * b.data.dir; b.data.i = clamp(b.data.i, 0, path.points.length - 1); } }
        // the channel changes now and then: static, or a place
        if (t > (b.data.chT || 0)) {
          b.data.chT = t + 4 + Math.random() * 6;
          const ph = Math.random() < 0.5 ? ds.director.photoFor(ds.director.m.place) : null;
          b.data.channel = ph;
          b.parts.screen.material = ph ? ds.look.mat(ph.tex, 0xffffff, { glow: true }) : b.data.staticMat;
        }
      },
      redwoman(b, dt, t) {
        const o = b.obj;
        // find the most interesting touchable nearby (a door, a phone, a fridge ...) and point at it
        if (!b.data.target || !b.data.target.live) {
          const w = b.world; let best = null, bd = 1e9;
          for (const rec of w.touches) { if (rec.being) continue; const p = rec.mesh.getWorldPosition(new T.Vector3()); const dd = p.distanceTo(o.position); if (dd < bd && dd > 2 && dd < 40) { bd = dd; best = rec; } }
          b.data.target = best;
        }
        const tg = b.data.target;
        const d = distP(o);
        if (tg) {
          const p = tg.mesh.getWorldPosition(new T.Vector3());
          const yaw = Math.atan2(p.x - o.position.x, p.z - o.position.z);
          if (d < 10) {   // she points, and turns her head to you
            o.rotation.y += angDiff(o.rotation.y, yaw) * Math.min(1, dt * 2);
            b.parts.armR.rotation.x = damp(b.parts.armR.rotation.x, -1.5, 3, dt);
            b.parts.head.rotation.y = damp(b.parts.head.rotation.y, clamp(angDiff(o.rotation.y, Math.atan2(P0().x - o.position.x, P0().z - o.position.z)), -1.2, 1.2), 2, dt);
            walkPose({ legL: b.parts.legL, legR: b.parts.legR, armL: b.parts.armL, armR: { rotation: {} } }, 0, 0);
            if (!b.data.pointed) { b.data.pointed = true; ds.director.note('pointed'); }
            b.data.walkT = 0;
          } else if (b.data.pointed && p.distanceTo(o.position) > 2.5) {
            b.data.walkT = (b.data.walkT || 0) + dt;
            b.parts.armR.rotation.x = damp(b.parts.armR.rotation.x, 0, 3, dt);
            const mv = stepToward(b, p.x, p.z, 0.9, dt); walkPose(b.parts, b.phase * 0.8, mv ? 0.35 : 0);
          } else faceP(b, dt, 1);
        }
      },
      sleeper(b, dt, t) {
        const d = distP(b.obj);
        b.parts.torso.scale.y = 1 + Math.sin(t * 1.3) * 0.03;
        const near = clamp(1 - d / 6, 0, 1);
        b.data.near = near;
        ds.audio.setMuffle(Math.max(ds.audio.A.muffle, near * 0.55));
        ds.look.LOOK.brightTarget = Math.min(ds.look.LOOK.brightTarget, 1 - near * 0.35);
      },
      giant(b, dt, t) {
        const o = b.obj, P = P0();
        const yaw = Math.atan2(P.x - o.position.x, P.z - o.position.z);
        b.parts.head.rotation.y += angDiff(o.rotation.y + b.parts.head.rotation.y, yaw) * Math.min(1, dt * 0.08);
        o.position.x += Math.sin(t * 0.03) * dt * 0.4;
        if (!b.data.noted && ds.player.sees(o.position.clone().setY(30), 10)) { b.data.noted = true; ds.director.note('giant'); }
      },
      fish(b, dt, t) {
        for (const f of b.data.school) {
          f.userData.a += dt * f.userData.sp;
          const a = f.userData.a, c = b.data.center;
          f.position.set(c.x + Math.cos(a) * f.userData.r, c.y + Math.sin(a * 1.7) * 0.8 + f.userData.h, c.z + Math.sin(a) * f.userData.r);
          f.rotation.y = -a; f.children[1].rotation.y = Math.sin(t * 8 + f.userData.a) * 0.5;
        }
        // the school drifts toward her, slowly
        const P = P0(); b.data.center.x = damp(b.data.center.x, P.x + 6, 0.05, dt); b.data.center.z = damp(b.data.center.z, P.z + 6, 0.05, dt);
      },
      shades(b, dt, t) {
        for (const s of b.data.group) {
          if (!s.visible) continue;
          const d = Math.hypot(s.position.x - P0().x, s.position.z - P0().z);
          s.rotation.y = Math.atan2(P0().x - s.position.x, P0().z - s.position.z) * (b.data.facesTurn ? 1 : 0) + s.userData.yaw * (b.data.facesTurn ? 0 : 1);
          if (d < 9) { s.visible = false; ds.audio.play('swell', { at: s.position, k: 0.2 }); if (!b.data.noted) { b.data.noted = true; ds.director.note('shades'); } }
        }
        // when she stands still, they all turn to look at her
        if (ds.player.PL.still > 3 && !b.data.facesTurn && ds.director.m.anoms.has('facesTurn')) { b.data.facesTurn = true; ds.anomaly.seen('facesTurn'); }
        if (ds.player.PL.speed > 0.5) b.data.facesTurn = false;
      }
    };
    function pickAhead(b) {
      const w = b.world, P = P0();
      if (w.anchors.door && b.kind === 'dog' && (b.data.followed || 0) > 10) return [w.anchors.door.x, w.anchors.door.z];
      const paths = w.nav.length ? w.nav : [{ points: [[b.obj.position.x + 8, b.obj.position.z], [b.obj.position.x - 8, b.obj.position.z]] }];
      const path = paths[Math.floor(Math.random() * paths.length)];
      const pts = path.points;
      // a point on the path a little further from her than the dog is
      const a = pts[0], c = pts[pts.length - 1];
      for (let i = 0; i < 8; i++) {
        const k = Math.random(), x = lerp(a[0], c[0], k), z = lerp(a[1], c[1], k);
        if (Math.hypot(x - P.x, z - P.z) > distP(b.obj) && Math.hypot(x - b.obj.position.x, z - b.obj.position.z) < 14) return [x, z];
      }
      return [lerp(a[0], c[0], Math.random()), lerp(a[1], c[1], Math.random())];
    }
    function vanish(b) {
      b.obj.visible = false; b.gone = true;
      ds.audio.play('swell', { at: b.obj.position, k: 0.3 });
      if (b.touch) b.world.untouch(b.touch);
      ds.director.note('vanished', b.kind);
    }

    // ---- who appears
    const CHANCE = {
      dog: (b, P, mem) => 0.22 + b.homeward * 0.35 + (P.motifs.dog || 0) * 0.3 + mem.followed * 0.03,
      usher: (b, P, mem) => 0.18 + b.watchers * 0.35 + Math.min(0.25, mem.seen * 0.04),
      raincoat: (b, P, mem) => 0.2 + (P.motifs.childhood || 0) * 0.25 + b.loops * 0.2,
      staticman: (b, P, mem) => 0.25 + (P.motifs.crowd || 0) * 0.2 + (P.motifs.travel || 0) * 0.2,
      redwoman: (b, P, mem) => 0.2 + b.approach * 0.25 + b.novelty * 0.15,
      sleeper: (b, P, mem) => 0.12 + (P.motifs.sleep || 0) * 0.3 + ds.psyche.v.isolation * 0.2,
      giant: (b, P, mem) => P.open ? 0.08 + ds.psyche.v.absurdity * 0.3 : 0,
      fish: (b, P, mem) => (P.motifs.sky || 0) * 0.25 + (P.motifs.water || 0) * 0.2,
      shades: (b, P, mem) => 0.25 + (1 - b.emptiness) * 0.3
    };
    function populate(w, m, r) {
      const b = ds.psyche.bias(), P = ds.env.get(m.place);
      const cast = [];
      for (const [kind, f] of Object.entries(CHANCE)) {
        if ((P.noBeings || []).includes(kind)) continue;
        const mem = ds.psyche.being(kind);
        let c = f(b, P, mem);
        if (ds.director.D.record && ds.director.D.record.beings[kind]) c += 0.3;   // already in this dream: it follows into unrelated places
        if (P.beings && P.beings[kind] !== undefined) c = P.beings[kind];
        c *= 1 - b.emptiness * 0.45;
        if (r.chance(clamp(c, 0, 0.92))) cast.push(kind);
      }
      const max = Math.round(5 - b.emptiness * 3);
      for (const kind of r.shuffle(cast).slice(0, max)) { try { spawn(kind, w, m, r.fork(kind)); } catch (err) { console.error('being ' + kind, err); } }
    }
    function anchorFor(w, r, tags, near) {
      const all = w.anchorList.filter((a) => tags.some((t) => a.tags.includes(t)));
      const list = all.length ? all : w.anchorList;
      return list.length ? r.pick(list) : { x: 0, y: 0, z: 0, yaw: 0 };
    }
    function spawn(kind, w, m, r) {
      const P = P0();
      let obj, b;
      if (kind === 'fish') {
        const g = new T.Group(); const school = [];
        const body = M(0x4a6a9a), glow = M(0xfff0a0, { glow: true });
        for (let i = 0; i < 9; i++) { const f = new T.Group(); const bd = new T.Mesh(new T.ConeGeometry(0.18, 0.7, 6), body); bd.rotation.x = Math.PI / 2; f.add(bd); const tl = new T.Mesh(new T.BoxGeometry(0.02, 0.25, 0.2), body); tl.position.z = -0.42; f.add(tl); const l = new T.Mesh(new T.SphereGeometry(0.07, 6, 4), glow); l.position.set(0, -0.1, 0.25); f.add(l);
          f.userData = { a: r.range(0, TAU), sp: r.range(0.15, 0.3) * r.sign(), r: r.range(2, 6), h: r.range(0, 2) }; g.add(f); school.push(f); }
        obj = g; w.add(g);
        b = { kind, obj, world: w, data: { school, center: new T.Vector3(P.x + 8, 3.5, P.z + 8) } };
      } else if (kind === 'shades') {
        const group = [];
        const n = r.int(3, 7);
        for (let i = 0; i < n; i++) { const a = anchorFor(w, r, ['far', 'watch', 'spawn', 'being']); const s = figure('shade'); const ang = r.range(0, TAU), dd = r.range(12, 30); s.position.set(a.x + Math.cos(ang) * dd, 0, a.z + Math.sin(ang) * dd); s.position.y = groundY(s.position.x, s.position.z); s.userData.yaw = r.range(0, TAU); w.add(s); group.push(s); }
        obj = group[0]; b = { kind, obj, world: w, data: { group } };
      } else {
        obj = figure(kind);
        const a = kind === 'usher' ? anchorFor(w, r, ['far', 'watch']) : kind === 'dog' ? anchorFor(w, r, ['sidewalk', 'porch', 'yard', 'spawn', 'being']) : kind === 'sleeper' ? anchorFor(w, r, ['sleep', 'yard', 'being']) : kind === 'redwoman' ? anchorFor(w, r, ['point', 'corner', 'being']) : kind === 'raincoat' ? anchorFor(w, r, ['play', 'being']) : anchorFor(w, r, ['being', 'spawn']);
        let x = a.x + r.range(-1.5, 1.5), z = a.z + r.range(-1.5, 1.5);
        if (kind === 'giant') { const ang = r.range(0, TAU); x = P.x + Math.cos(ang) * 150; z = P.z + Math.sin(ang) * 150; obj.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.fog = false; o.material.color.multiplyScalar(0.6); } }); }
        if (kind === 'usher') { const dd = Math.hypot(x - P.x, z - P.z); if (dd < 16) { const ang = Math.atan2(x - P.x, z - P.z); x = P.x + Math.sin(ang) * 18; z = P.z + Math.cos(ang) * 18; } }
        if (kind === 'raincoat') { const f = ds.player.forward(); x = P.x + f.x * 9 + r.range(-3, 3); z = P.z + f.z * 9 + r.range(-3, 3); if (groundY(x, z, 0) > 0.6) { x = a.x; z = a.z; } }
        obj.position.set(x, kind === 'giant' ? 0 : groundY(x, z, a.y || 0), z);
        obj.rotation.y = Math.atan2(P.x - x, P.z - z);
        if (kind === 'sleeper') { obj.rotation.set(0, r.range(0, TAU), 0); obj.rotateZ(Math.PI / 2); obj.position.y += 0.13; }
        w.add(obj);
        b = { kind, obj, world: w, parts: obj.userData.parts, data: {} };
        if (kind === 'staticman') { b.data.path = w.nav.length ? r.pick(w.nav) : null; b.data.i = 0; b.data.dir = 1; b.data.staticMat = b.parts.screen.material; if (b.data.path) { const p0 = b.data.path.points[0]; obj.position.set(p0[0], groundY(p0[0], p0[1]), p0[1]); } role(b, m.place); }
        if (kind !== 'giant') w.shadow(0, 0, kind === 'dog' ? 0.35 : kind === 'usher' ? 0.5 : 0.4, 0, obj).position.y = 0.02;
      }
      b.id = kind; b.name = NAMES[kind];
      b.touch = kind === 'giant' || kind === 'fish' || kind === 'shades' ? null : w.touch(obj, Object.assign({ key: 'being:' + kind, being: true, verb: VERB[kind], reach: kind === 'usher' ? 4 : 2.6, motifs: MOTIF[kind] }, { use: () => touchBeing(b) }));
      LIST.push(b);
      ds.psyche.sawBeing(kind);
      const rec = ds.director.note('being', { id: kind, name: NAMES[kind] });
      if (rec) b.rec = rec;
      return b;
    }
    const VERB = { dog: 'pet', usher: 'reach out', raincoat: 'tap on the shoulder', staticman: 'look at the screen', redwoman: 'ask', sleeper: 'lie down beside' };
    const MOTIF = { dog: ['dog', 'home', 'childhood'], usher: ['night', 'empty', 'eye'], raincoat: ['childhood', 'water', 'mirror'], staticman: ['machine', 'travel', 'photo'], redwoman: ['red', 'door'], sleeper: ['sleep'] };
    function role(b, place) {   // the same man, in a different role
      const head = b.parts.head;
      if (place === 'mall') { const cap = new T.Mesh(new T.BoxGeometry(0.46, 0.08, 0.42), M(0x1a2a5a)); cap.position.y = 0.38; head.add(cap); }
      if (place === 'coast') { const u = new T.Group(); const c = new T.Mesh(new T.ConeGeometry(0.75, 0.3, 8, 1, true), M(0x2a2a2a, { double: true })); c.position.y = 0.95; u.add(c); const s = new T.Mesh(new T.BoxGeometry(0.02, 0.95, 0.02), M(0x2a2a2a)); s.position.y = 0.48; u.add(s); u.position.set(0, -0.15, 0); b.parts.armR.add(u); b.parts.armR.rotation.x = -0.5; }
      if (place === 'plain') { b.obj.scale.y = -1; b.data.upside = true; }
    }
    function touchBeing(b) {
      const mem = ds.psyche.being(b.kind); mem.touched++; mem.met++;
      if (b.rec) b.rec.touched++;
      ds.psyche.observe('approach');
      switch (b.kind) {
        case 'dog': ds.audio.play('bark', { at: b.obj.position }); b.data.followed = (b.data.followed || 0) + 8; ds.psyche.observe('home', 0.4); break;
        case 'usher': ds.director.link({ kind: 'being', motifs: ['night', 'empty'], key: 'being:usher', label: 'touched the tall one' }); ds.psyche.observe('dark'); break;
        case 'raincoat': {   // you swap places with the child
          const P = ds.player.hero.state, o = b.obj, px = P.pos.x, pz = P.pos.z;
          gb.motion.teleport(ds.player.hero, o.position.x, o.position.y, o.position.z); o.position.set(px, groundY(px, pz), pz);
          ds.anomaly.flashOnly('#f0c828'); ds.director.note('swapped'); ds.psyche.observe('mirror'); break;
        }
        case 'staticman': if (b.data.channel) ds.director.link({ kind: 'photo', photo: b.data.channel, motifs: ['photo'], key: 'being:staticman', label: 'looked into the television' }); else { ds.audio.play('static', { at: b.obj.position }); ds.director.link({ kind: 'phone', motifs: ['machine', 'travel'], key: 'being:staticman', delay: 1, label: 'looked into the static' }); } break;
        case 'redwoman': if (b.data.target) { ds.audio.speak({ at: b.obj.position, dur: 1.6, pitch: 190, k: 0.5 }); const tg = b.data.target; setTimeout(() => { if (tg.live) ds.player.use(tg, 'given'); }, 1800); } break;
        case 'sleeper': ds.director.deeper(); ds.director.link({ kind: 'sleep', motifs: ['sleep'], key: 'being:sleeper', label: 'lay down beside someone sleeping', resolved: deeperTarget() }); break;
      }
    }
    function deeperTarget() {
      const r = rngOf('deeper', ds.director.seed, ds.director.transitions);
      const id = r.pick(ds.env.list().filter((p) => !ds.env.get(p).hidden));
      const m = ds.mutate.generate(id, { rng: r.fork('m'), force: { warped: true } });
      return { place: id, m, entrance: ['sleep', 'spawn'], kind: 'sleep', style: 'blink', reason: 'deeper' };
    }
    function update(dt, t) {
      for (const b of LIST) {
        if (b.gone) continue;
        const f = BEHAVE[b.kind]; if (f) { try { f(b, dt, t); } catch (err) { console.error(err); } }
        if (b.rec && b.kind !== 'shades' && b.kind !== 'fish' && b.kind !== 'giant') {
          const d = distP(b.obj);
          if (d < 5 && !b.metNear) { b.metNear = true; b.rec.near++; ds.psyche.being(b.kind).met++; }
          // walking away fast from someone close: avoidance
          if (d < 4) b.wasClose = true;
          if (b.wasClose && d > 10 && ds.player.PL.speed > 3.5) { b.wasClose = false; ds.psyche.observe('flee'); }
          if (b.kind !== 'dog' && d < 4 && ds.player.PL.speed < 1) { b.lingerT = (b.lingerT || 0) + dt; if (b.lingerT > 4) { b.lingerT = 0; ds.psyche.observe('approach', 0.5); } }
        }
      }
    }
    function clear() { LIST.length = 0; }
    function shift(dx, dz) { for (const b of LIST) { if (b.kind === 'dog' || b.kind === 'raincoat' || b.kind === 'fish') { b.obj.position.x += dx; b.obj.position.z += dz; if (b.data.center) { b.data.center.x += dx; b.data.center.z += dz; } if (b.data.goal) { b.data.goal = null; } if (b.data.origin) { b.data.origin = null; } } } }
    function rehome(w) {   // the place was rebuilt around them: carry them into the new world
      for (const b of LIST) {
        const objs = b.data.group || [b.obj];
        for (const o of objs) w.add(o);
        b.world = w;
        if (b.touch) b.touch = w.touch(b.obj, Object.assign({}, b.touch, { live: true, used: 0 }));
      }
    }
    return { NAMES, LIST, figure, humanoid, populate, spawn, update, clear, shift, rehome, CHANCE, deeperTarget };
  });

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

  /* ================================================================ PLAYER
     The dreamer's body, in first person, on top of the engine's hero: her movement, collisions, steps, landings and
     footstep sounds stay the engine's; the camera sits at her eyes and her skeleton is never drawn.

     - Look: the engine's look input (mouse, touch drag, right stick) turns the camera; the pitch is the dream's own.
     - Touch: what is in the middle of the view and within reach is outlined by the crosshair. E, a click, X on a
       controller or the TOUCH button uses it. Some things are touched by walking into them; some by looking at them.
     - Watching: ds.player.sees(pos, r) tells the anomalies and beings whether something is in view.
     - Behaviour goes to the psyche: running, standing still, looking at the sky. */
  DS.module('player', (ds) => {
    const hero = gb.hero.hero, cam = gb.camera.cam, camera = gb.render.camera;
    const input = gb.input, one = input.one;
    const PL = { pitch: 0, eye: 1.56, scale: 1, scaleTarget: 1, bob: 0, target: null, enabled: false, idle: 0, look: { sky: 0 }, still: 0, hold: 0, speed: 0 };
    const pos = hero.state.pos;
    const motionS = gb.settings.motion && gb.settings.motion.values;
    if (motionS) { motionS.jog = 2.7; motionS.sprint = 4.6; motionS.sprintMax = 5.2; motionS.walk = 1.3; motionS.tripChance = 0; }
    const GRAV = motionS ? motionS.gravity : 18;

    // Controls: touch (E, click, X), and waking on purpose (hold Escape / Menu / the moon button).
    input.action('dsTouch', { keys: ['KeyE', 'Enter'], pad: 2, mouse: 0, mouseLocked: true, touch: { label: 'TOUCH', slot: 'extra' }, hint: 'touch', players: 'one', priority: 5 });
    input.action('dsWake', { keys: ['Escape', 'Backspace'], pad: 9, held: true, players: 'one', hint: 'hold to wake' });
    for (const n of ['kick', 'flop', 'reset', 'emote', 'emoteNext', 'walk', 'controls']) input.action(n, { when: () => false });

    // Falls in a dream never hurt: landings are soaked up (arriving from the sky, stepping off stairs into it).
    if (gb.motion.hook) gb.motion.hook('landSoft', (c) => c === hero ? 5 : 0);
    // Hide the hero's body (first person) every frame: other code may show it again.
    const hideBody = () => { hero.rig.visible = false; };

    // ---- look (pitch is ours; yaw stays the engine's so movement follows the view)
    gb.phase('think', (dt) => {
      if (!PL.enabled) { one.dPitch = 0; return; }
      PL.pitch = clamp(PL.pitch - one.dPitch * 1.0 - one.lookY * gb.input.look.padLook * 0.7 * dt, -1.35, 1.35);
      one.dPitch = 0;
    });
    gb.phase('camera', (dt, t) => {
      hideBody();
      if (!PL.enabled) return;
      const P = hero.state;
      PL.scale = damp(PL.scale, PL.scaleTarget, 1.2, dt);
      const crouch = hero.anim ? hero.anim.crouch || 0 : 0;
      const sp = Math.hypot(P.vel.x, P.vel.z);
      PL.speed = sp;
      PL.bob += dt * sp * 2.1;
      const bob = Math.sin(PL.bob) * 0.035 * Math.min(1, sp / 3);
      const eyeY = P.visY + lerp(PL.eye, 1.08, crouch) * PL.scale + bob;
      camera.position.set(P.pos.x, eyeY, P.pos.z);
      const yaw = cam.yaw + Math.PI;   // the direction she faces
      const fx = Math.sin(yaw) * Math.cos(PL.pitch), fy = Math.sin(PL.pitch), fz = Math.cos(yaw) * Math.cos(PL.pitch);
      camera.up.set(0, 1, 0);
      camera.lookAt(camera.position.x + fx, camera.position.y + fy, camera.position.z + fz);
      if (PL.roll) camera.rotateZ(PL.roll);
      if (PL.shake > 0.002) { camera.position.x += (Math.random() - 0.5) * PL.shake; camera.position.y += (Math.random() - 0.5) * PL.shake; PL.shake *= Math.exp(-4 * dt); }
      camera.updateMatrixWorld();
      // the sky's eye watches her
      ds.look.skyU.eyeLook.value.set(-fx, -fy, -fz);
    });

    // ---- what she is looking at and can touch
    const ray = new T.Raycaster(), center = new T.Vector2(0, 0), fwd = new T.Vector3(), tmp = new T.Vector3(), frustum = new T.Frustum(), pm = new T.Matrix4(), sphere = new T.Sphere();
    function sees(p, r) {   // in view (frustum) and not too far
      pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pm);
      sphere.center.copy(p); sphere.radius = r || 0.5;
      return frustum.intersectsSphere(sphere);
    }
    // How directly she looks at p: 1 = dead centre.
    function gazeAt(p) { camera.getWorldDirection(fwd); tmp.subVectors(p, camera.position).normalize(); return fwd.dot(tmp); }
    function pick(w) {
      if (!w) return null;
      ray.setFromCamera(center, camera); ray.far = 6;
      const meshes = [];
      for (const rec of w.touches) if (rec.live && rec.mesh && !rec.hidden) meshes.push(rec.mesh);
      const blockers = w.statics || [];
      const hits = ray.intersectObjects(meshes.concat(blockers), true);
      for (const h of hits) {
        let o = h.object; while (o && !o.userData.touch && o.parent) o = o.parent;
        if (!o || !o.userData.touch) return null;   // something solid in the way
        const rec = o.userData.touch;
        if (h.distance <= rec.reach) return { rec, dist: h.distance, point: h.point };
        return null;
      }
      return null;
    }
    const cross = $('ds-cross'), label = $('ds-label');
    function use(rec, how) {
      if (!rec || !rec.live || rec.busy) return;
      if (rec.once && rec.used) return;
      rec.used++;
      ds.psyche.observe('touch');
      ds.psyche.touched(rec.key);
      ds.director.note('touch', rec);
      ds.audio.play('touch', { at: rec.mesh.getWorldPosition(new T.Vector3()), k: 0.6 });
      try { rec.use && rec.use(rec, how); } catch (err) { console.error(err); }
    }
    gb.phase('react', (dt) => {
      if (!PL.enabled) { if (cross) cross.className = 'off'; return; }
      const w = ds.director.world;
      const hit = pick(w);
      PL.target = hit;
      if (cross) cross.className = hit ? 'on' : '';
      if (label) { const txt = hit && !hit.rec.gaze ? hit.rec.verb : ''; if (label.textContent !== txt) label.textContent = txt; }
      if (one.consume('dsTouch') && hit && !hit.rec.gaze) use(hit.rec, 'press');
      // gaze: some things are touched by looking at them long enough
      if (w) for (const rec of w.touches) {
        if (!rec.gaze || !rec.live) continue;
        const p = rec.mesh.getWorldPosition(tmp);
        const d = p.distanceTo(camera.position);
        const looking = d < (rec.reach || 3) && gazeAt(p) > 0.985;
        rec.gazeT = looking ? rec.gazeT + dt : Math.max(0, rec.gazeT - dt * 2);
        if (rec.gazeT >= rec.gaze) { rec.gazeT = 0; use(rec, 'gaze'); }
        if (looking && rec === (hit && hit.rec) && label) label.textContent = rec.verb + ' ' + '.'.repeat(1 + Math.floor(rec.gazeT * 3) % 3);
      }
      // bump: walking into things
      if (w) for (const rec of w.touches) {
        if (!rec.bump || !rec.live) continue;
        const p = rec.mesh.getWorldPosition(tmp);
        const near = Math.hypot(p.x - pos.x, p.z - pos.z) < (rec.bumpR || rec.reach || 0.9) && Math.abs(p.y - (pos.y + 0.9)) < (rec.bumpH || 2.2);
        if (near && !rec.inside) { rec.inside = true; use(rec, 'bump'); } else if (!near) rec.inside = false;
      }
      // waking on purpose: hold for two seconds
      const waking = one.held('dsWake') || PL.wakeHeld;
      PL.hold = waking ? PL.hold + dt : 0;
      ds.director.wakePull(PL.hold);
      if (PL.hold > 2.2) { PL.hold = 0; ds.director.wake('chose to wake'); }
      // behaviour for the subconscious
      const P = hero.state;
      if (PL.speed < 0.2) { PL.still += dt; if (PL.still > 12) { PL.still = 0; ds.psyche.observe('idle'); } } else PL.still = 0;
      if (PL.speed > 4.2) { PL.runT = (PL.runT || 0) + dt; if (PL.runT > 5) { PL.runT = 0; ds.psyche.observe('run'); } }
      if (PL.pitch > 0.9) { PL.look.sky += dt; if (PL.look.sky > 4) { PL.look.sky = 0; ds.psyche.observe('sky'); ds.director.note('sky'); } }
      // falling far out of the world wakes you somewhere else
      if (P.pos.y < -12) ds.director.link({ kind: 'fall', motifs: ['fall'], key: 'void', label: 'fell out of the world' });
    });

    function place(x, y, z, yaw) {
      gb.motion.teleport(hero, x, y, z);
      hero.state.yaw = yaw || 0;
      cam.yaw = (yaw || 0) + Math.PI;
      PL.pitch = y > 4 ? -0.6 : 0;
    }
    function setGravity(k) { if (motionS) motionS.gravity = GRAV * k; }
    // The touch button only shows while in a dream on a touch screen; a moon button wakes (hold).
    const moon = $('ds-moon');
    if (moon) {
      moon.addEventListener('pointerdown', (e) => { PL.wakeHeld = true; e.preventDefault(); });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) moon.addEventListener(ev, () => { PL.wakeHeld = false; });
    }
    return { PL, pos, hero, sees, gazeAt, place, use, setGravity, GRAV,
      enable: (on) => { PL.enabled = on; hero.off = false; document.body.classList.toggle('ds-awake', !on); },
      forward: () => camera.getWorldDirection(new T.Vector3()) };
  });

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

  /* ================================================================ UI and JOURNAL
     ui: the title (lying in bed at night), captions, letters, the awake state.
     journal: after waking, a page about the dream: when, how long, the seed, an abstract classification of its mood
     (never an explanation), the places with what had changed, who was there and in how many dreams they have been,
     what happened, and a map of how one place led to another. "All dreams" shows every place ever visited and every
     link ever found. Sleep again starts a new dream at once; "this dream again" replays its seed. */
  DS.module('ui', (ds) => {
    const title = $('ds-title'), cap = $('ds-caption'), letter = $('ds-letter');
    function showTitle(on) {
      title.hidden = !on;
      document.body.classList.toggle('ds-titled', !!on);
      if (on) {
        const S = ds.psyche.state;
        $('ds-count').textContent = S.dreams ? S.dreams + (S.dreams === 1 ? ' dream' : ' dreams') + ' so far' : '';
        $('ds-t-journal').hidden = !S.archive.length;
      }
    }
    let capT = null;
    function caption(text, secs) { cap.textContent = text; cap.hidden = false; cap.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => { cap.classList.remove('on'); setTimeout(() => { cap.hidden = true; }, 900); }, (secs || 3) * 1000); }
    let letterOpen = false;
    function showLetter(text, o) {
      o = o || {};
      if (o.voice) { caption('· · ·', o.secs || 3); return; }
      letter.querySelector('p').textContent = text;
      letter.hidden = false; letterOpen = true;
      setTimeout(() => { letterOpen = 'closable'; }, 600);
    }
    const closeLetter = () => { if (letterOpen === 'closable') { letter.hidden = true; letterOpen = false; } };
    letter.addEventListener('pointerdown', closeLetter);
    gb.phase('ui', () => { if (letterOpen === 'closable' && (gb.input.one.pressed('dsTouch') || gb.input.one.pressed('jump'))) closeLetter(); });
    // Title buttons
    function bindTitle() {
      gb.ui.tap($('ds-t-sleep'), () => { const s = parseSeed($('ds-seed').value); ds.director.startDream(s); });
      gb.ui.tap($('ds-t-journal'), () => { ds.audio.unlock(); const A = ds.psyche.state.archive; ds.journal.show(A[A.length - 1], { fromTitle: true }); });
      $('ds-seed').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') ds.director.startDream(parseSeed(e.target.value)); });
    }
    // The title scene: the bedroom at night, seen from the pillow.
    const TS = { on: false, a: null };
    function titleScene() {
      const m = ds.mutate.generate('bedroom', { rng: rngOf('title', ds.psyche.state.dreams) });
      m.anoms = new Set(); m.normal = true; m.time = 'night';
      if (ds.director.world) ds.director.world.dispose();
      const w = ds.build.makeWorld({ name: 'title', m, rng: rngOf('title-world') });
      ds.env.get('bedroom').build(w, m, rngOf('title-build'));
      w.finish();
      ds.director.D.world = w; ds.director.D.place = ds.env.get('bedroom'); ds.director.D.m = m;
      ds.look.setSky(Object.assign({ sunKind: 'disc', pattern: 0 }, ds.env.get('bedroom').sky(m)));
      ds.mutate.grade(m); ds.look.snapGrade();
      const a = w.anchors.start;
      ds.player.place(a.x, a.y, a.z, a.yaw);
      ds.player.enable(false);
      ds.director.D.state = 'title';
      TS.a = a;
      if (TS.on) return;
      TS.on = true;
      const cam = gb.render.camera;
      gb.phase('camera', (dt, t) => {
        const a = TS.a;
        if (ds.director.state !== 'title' && ds.director.state !== 'journal') return;
        cam.position.set(a.x + 0.3, 1.0, a.z - 0.4);
        cam.lookAt(0.4 + Math.sin(t * 0.05) * 0.3, 1.9, 2.5);
        cam.rotateZ(0.12);
        cam.updateMatrixWorld();
      });
    }
    function awake() { showTitle(false); }
    const hideLetter = () => { letter.hidden = true; letterOpen = false; cap.classList.remove('on'); cap.hidden = true; };
    return { title: showTitle, caption, letter: showLetter, hideLetter, bindTitle, titleScene, awake, placeCard: (P, m, known) => { if (ds.dev) ds.dev.refresh(); } };
  });

  DS.module('journal', (ds) => {
    const box = $('ds-journal');
    const WORDS = {
      familiarity: ['RETURNING', 'UNRECOGNISED'], curiosity: ['OPENING', 'CLOSED'], anxiety: ['TIGHTENING', 'LOOSENING'], isolation: ['ALONE', 'ACCOMPANIED'],
      nostalgia: ['AMBER', 'FORGETTING'], absurdity: ['UPSIDE', 'LEVEL'], attachment: ['HELD', 'LET GO'], repetition: ['CIRCLING', 'ONWARD'],
      avoidance: ['TURNED AWAY', 'FACING'], instability: ['SHIFTING', 'SETTLING']
    };
    const LINES = ['Something was left on.', 'It was warm for a while.', 'The way back was not the way in.', 'There was a smell like rain on a road.',
      'Someone else had been there first.', 'It went on longer than it should have.', 'The colours were wrong in a gentle way.', 'Everything was nearly where it belonged.',
      'Nobody said anything.', 'It was all at the same distance.', 'There was a sound under the other sounds.', 'It felt like being expected.', 'The light did not come from anywhere.'];
    // An abstract classification of the dream from how it moved the subconscious. Not an interpretation.
    function classify(delta, R) {
      const top = Object.entries(delta).filter(([, v]) => Math.abs(v) > 0.001).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
      const words = top.length ? top.map(([k, v]) => WORDS[k][v > 0 ? 0 : 1]) : ['STILL', 'UNMARKED'];
      const r = rngOf('mood', R.seed, R.nodes.length);
      const cols = R.nodes.map((n) => n.color).filter(Boolean);
      return { words, colors: cols.length ? cols.slice(0, 5) : ['#8a8ad8'], line: r.pick(LINES) };
    }
    const fmtTime = (s) => Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s';
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let current = null, viewAll = false;
    function show(entry, opts) {
      opts = opts || {};
      ds.ui.title(false);
      box.hidden = false; document.body.classList.add('ds-journal-open');
      if (!entry) { box.querySelector('.ds-j-body').innerHTML = '<p class="dim">No dreams yet.</p>'; return; }
      current = entry; viewAll = false;
      render();
      box.scrollTop = 0;
    }
    function render() {
      const e = current, S = ds.psyche.state;
      const when = new Date(e.when);
      const places = e.nodes.map((n) => `<li><span class="dot" style="background:${n.color}"></span><b>${esc(n.name)}</b>${n.notes.length ? ', ' + esc(n.notes.join(', ')) : ''}${n.depth ? ' <i>(deeper)</i>' : ''}${n.known ? '' : ' <i>· new</i>'}</li>`).join('');
      const beings = Object.values(e.beings).map((b) => { const mem = S.beings[b.id]; const nd = mem ? mem.dreams.length : 1; return `<li><b>${esc(b.name)}</b>${b.places.length ? ', in ' + esc(b.places.join(' and ')) : ''}<span class="dim"> · ${nd > 1 ? 'in ' + nd + ' dreams now' : 'for the first time'}</span>${b.touched ? ' · touched' : ''}</li>`; }).join('') || '<li class="dim">no one</li>';
      const seen = Object.keys(e.anoms).map((k) => `<li>${esc(ds.anomaly.NAMES[k] || k)}</li>`).join('');
      const happened = e.edges.map((x) => `<li>${esc(x.label || x.kind)}${x.irrational ? ' <i>(for no reason)</i>' : ''}</li>`).join('') + seen;
      const grad = e.mood.colors.length > 1 ? `linear-gradient(90deg, ${e.mood.colors.join(', ')})` : e.mood.colors[0];
      const n = S.archive.length, idx = S.archive.indexOf(e);
      box.querySelector('.ds-j-body').innerHTML = `
        <header><div><h1>Dream ${e.n}</h1><p class="dim">${when.toLocaleDateString()} · ${fmtTime(e.secs)} · seed ${e.seedText}${e.depthMax ? ' · ' + (e.depthMax + 1) + ' levels deep' : ''}</p></div>
        ${e.photo ? `<img class="ds-j-photo" src="${e.photo}" alt="">` : ''}</header>
        <div class="ds-mood" style="background:${grad}"><span>${esc(e.mood.words.join(' · '))}</span></div>
        <p class="ds-line">${esc(e.mood.line)}</p>
        <div class="ds-cols">
          <section><h2>Places</h2><ul>${places}</ul></section>
          <section><h2>Who was there</h2><ul>${beings}</ul></section>
        </div>
        <section><h2>What happened</h2><ul class="ds-happened">${happened || '<li class="dim">nothing that could be named</li>'}</ul></section>
        <section><h2>Map <button type="button" class="ds-link" id="ds-j-all">${viewAll ? 'this dream' : 'all dreams'}</button></h2><canvas id="ds-map" width="760" height="300"></canvas></section>
        <p class="dim small">${e.ended === 'chose to wake' ? 'You chose to wake.' : 'The dream ended.'}</p>
        <nav class="ds-j-nav">${idx > 0 ? '<button type="button" id="ds-j-prev">‹ earlier</button>' : ''}${idx >= 0 && idx < n - 1 ? '<button type="button" id="ds-j-next">later ›</button>' : ''}</nav>`;
      drawMap($('ds-map'), viewAll ? null : e);
      const b = (id, f) => { const el = $(id); if (el) gb.ui.tap(el, f); };
      b('ds-j-all', () => { viewAll = !viewAll; render(); });
      b('ds-j-prev', () => { current = S.archive[idx - 1]; render(); });
      b('ds-j-next', () => { current = S.archive[idx + 1]; render(); });
    }
    // The dream map: this dream's places as a chain of nodes, links drawn between them; or every place and every link ever.
    function drawMap(cv, e) {
      if (!cv) return;
      const W = cv.clientWidth || 760, H = 300, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      const g = cv.getContext('2d'); g.scale(dpr, dpr);
      g.fillStyle = '#0f0e18'; g.fillRect(0, 0, W, H);
      // faint stars
      const sr = rngOf('mapstars', e ? e.seed : 0); g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 60; i++) g.fillRect(sr() * W, sr() * H, 1, 1);
      g.font = '11px ui-monospace, Menlo, monospace'; g.textAlign = 'center';
      if (!e) {   // every place, every link ever found
        const S = ds.psyche.state, ids = ds.env.list().filter((id) => S.places[id] && S.places[id].visits);
        const pos = {};
        ids.forEach((id, i) => { const a = i / ids.length * TAU - Math.PI / 2; pos[id] = [W / 2 + Math.cos(a) * Math.min(W * 0.36, 260), H / 2 + Math.sin(a) * 110]; });
        for (const [k, l] of Object.entries(S.links)) {
          const [a, c] = k.split('>'); if (!pos[a] || !pos[c]) continue;
          g.strokeStyle = 'rgba(240,220,255,' + Math.min(0.85, 0.15 + l.n * 0.08) + ')'; g.lineWidth = Math.min(5, 0.6 + l.n * 0.4);
          g.beginPath(); g.moveTo(pos[a][0], pos[a][1]);
          if (a === c) g.arc(pos[a][0], pos[a][1] - 22, 16, Math.PI * 0.6, Math.PI * 2.4); else g.quadraticCurveTo(W / 2, H / 2, pos[c][0], pos[c][1]);
          g.stroke();
        }
        for (const id of ids) { const P = ds.env.get(id), v = S.places[id].visits; g.fillStyle = P.color; g.beginPath(); g.arc(pos[id][0], pos[id][1], 8 + Math.min(16, v * 1.5), 0, TAU); g.fill(); g.fillStyle = '#e8e4f0'; g.fillText(P.short, pos[id][0], pos[id][1] + 34); }
        return;
      }
      const N = e.nodes.length;
      const pts = e.nodes.map((n, i) => {
        const cols = Math.min(N, Math.max(3, Math.ceil(Math.sqrt(N * 2.5)))), row = Math.floor(i / cols), c = i % cols, cx = row % 2 ? cols - 1 - c : c;
        const jr = rngOf('mapj', e.seed, i);
        return [90 + cx * ((W - 180) / Math.max(1, cols - 1)), 50 + row * 82 + jr.range(-12, 12) + n.depth * 16];
      });
      for (const x of e.edges) {
        const a = pts[x.from], c = pts[x.to]; if (!a || !c) continue;
        g.strokeStyle = x.irrational ? 'rgba(255,120,200,.7)' : 'rgba(230,225,255,.55)'; g.lineWidth = 1.5; g.setLineDash(x.kind === 'sleep' ? [3, 4] : x.irrational ? [8, 4] : []);
        g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 30, c[0], c[1]); g.stroke(); g.setLineDash([]);
        g.fillStyle = 'rgba(230,225,255,.7)'; g.fillText(GLYPH[x.kind] || '·', (a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 18);
      }
      e.nodes.forEach((n, i) => {
        const [x, y] = pts[i];
        g.fillStyle = n.color; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill();
        g.strokeStyle = n.known ? '#ffffff' : '#ffe080'; g.lineWidth = n.known ? 1 : 2; g.stroke();
        g.fillStyle = '#e8e4f0'; g.fillText(n.name.replace('the ', ''), x, y + 30);
        if (n.notes.length && !n.notes.includes('as it is') && !n.notes.includes('exactly as before')) { g.fillStyle = 'rgba(232,228,240,.55)'; g.fillText(n.notes[0], x, y + 43); }
        g.fillStyle = '#0f0e18'; g.fillText(String(i + 1), x, y + 4);
      });
    }
    const GLYPH = { door: '▯', home: '⌂', window: '▦', fall: '↓', edge: '…', vehicle: '⇢', photo: '▣', cold: '❄', sleep: 'z', water: '≈', phone: '☏', thing: '◇', being: '☺', stairs: '⌸', dog: '◔' };
    function hide() { box.hidden = true; document.body.classList.remove('ds-journal-open'); }
    function bind() {
      gb.ui.tap($('ds-j-sleep'), () => ds.director.startDream(null));
      gb.ui.tap($('ds-j-again'), () => { if (current) ds.director.startDream(current.seed); });
      gb.ui.tap($('ds-j-close'), () => { hide(); ds.ui.titleScene(); ds.ui.title(true); });
    }
    return { show, hide, classify, bind, drawMap, get current() { return current; } };
  });

  /* ================================================================ DEV
     Developer mode, kept apart from the game: open it with the backquote key (`), F9, ?dev in the address, or by
     tapping the top-left corner five times. It shows what the player never sees and lets you push the dream around:
     - the seed, the place, its mutation and anomalies, the time left; freeze or extend the dream
     - the ten hidden variables as sliders, and the derived bias
     - go to any place (with chosen traits and anomalies), spawn any being, false-awaken, end the dream
     - why the thing in the crosshair would lead where it leads (the association scores)
     - simulate dreams (the entry place, five touches and where they lead), without playing them
     - export, import or reset the saved subconscious; play without saving; show the colliders */
  DS.module('dev', (ds) => {
    const panel = $('ds-dev');
    const DEV = { open: false, noSave: false, colliders: false, sel: { traits: new Set(), anoms: new Set() } };
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function toggle(on) {
      DEV.open = on === undefined ? !DEV.open : on;
      panel.hidden = !DEV.open; document.body.classList.toggle('ds-dev-open', DEV.open);
      if (DEV.open) { build(); refresh(); if (document.pointerLockElement) document.exitPointerLock(); }
    }
    window.addEventListener('keydown', (e) => { if ((e.code === 'Backquote' || e.code === 'F9') && !e.repeat) { e.preventDefault(); toggle(); } });
    let taps = 0, tapT = 0;
    window.addEventListener('pointerdown', (e) => { if (e.clientX < 60 && e.clientY < 60) { const n = performance.now(); taps = n - tapT < 600 ? taps + 1 : 1; tapT = n; if (taps >= 5) { taps = 0; toggle(); } } });

    function build() {
      const places = ds.env.list().map((id) => `<button type="button" data-go="${id}">${id}</button>`).join('');
      const traits = Object.keys(ds.mutate.TRAITS).map((k) => `<label><input type="checkbox" data-trait="${k}">${k}</label>`).join('');
      const placeAn = [...new Set(ds.env.list().flatMap((id) => ds.env.get(id).anomalies || []))];
      const anoms = placeAn.concat(Object.keys(ds.anomaly.GENERIC), ['stalker', 'facesTurn', 'falseAwakening']).map((k) => `<label><input type="checkbox" data-anom="${k}">${k}</label>`).join('');
      const beings = Object.keys(ds.beings.CHANCE).map((k) => `<button type="button" data-being="${k}">${k}</button>`).join('');
      const vars = ds.psyche.VARS.map((k) => `<div class="ds-var"><span>${k}</span><input type="range" min="0" max="1" step="0.01" data-var="${k}"><output data-out="${k}"></output></div>`).join('');
      panel.innerHTML = `
        <header><b>DREAMSTATE · developer</b><button type="button" data-act="close">close</button></header>
        <section><h3>Dream</h3><div id="ds-dev-now" class="mono"></div>
          <div class="row"><button type="button" data-act="freeze">freeze timer</button><button type="button" data-act="more">+60 s</button><button type="button" data-act="end">end now</button>
          <button type="button" data-act="fwake">false awakening</button><button type="button" data-act="deeper">go deeper</button><button type="button" data-act="wake">wake</button></div>
          <div class="row"><input id="ds-dev-seed" placeholder="seed (hex or words)"><button type="button" data-act="seed">dream this seed</button><button type="button" data-act="new">new dream</button></div></section>
        <section><h3>Go to a place</h3><div class="row">${places}</div><details><summary>traits for the next visit</summary><div class="chk">${traits}</div></details><details><summary>anomalies for the next visit</summary><div class="chk">${anoms}</div></details></section>
        <section><h3>Beings</h3><div class="row">${beings}</div></section>
        <section><h3>Subconscious</h3>${vars}<div id="ds-dev-bias" class="mono small"></div></section>
        <section><h3>In the crosshair</h3><div id="ds-dev-target" class="mono small">nothing</div></section>
        <section><h3>Simulate</h3><div class="row"><button type="button" data-act="sim">simulate 12 dreams</button></div><pre id="ds-dev-sim" class="mono small"></pre></section>
        <section><h3>Save</h3><div class="row"><button type="button" data-act="export">export</button><button type="button" data-act="import">import</button><button type="button" data-act="reset">reset subconscious</button>
          <label><input type="checkbox" data-act="nosave">don't save</label><label><input type="checkbox" data-act="colliders">show colliders</label></div>
          <div class="row"><span class="small">resolution</span><input type="range" min="120" max="720" step="10" data-act="res"></div><textarea id="ds-dev-io" class="mono small" rows="3" placeholder="exported save appears here; paste one to import"></textarea></section>`;
      panel.querySelectorAll('[data-var]').forEach((el) => el.addEventListener('input', () => { ds.psyche.state.v[el.dataset.var] = Number(el.value); refresh(); }));
      panel.querySelectorAll('[data-trait]').forEach((el) => el.addEventListener('change', () => { el.checked ? DEV.sel.traits.add(el.dataset.trait) : DEV.sel.traits.delete(el.dataset.trait); }));
      panel.querySelectorAll('[data-anom]').forEach((el) => el.addEventListener('change', () => { el.checked ? DEV.sel.anoms.add(el.dataset.anom) : DEV.sel.anoms.delete(el.dataset.anom); }));
      panel.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', () => go(el.dataset.go)));
      panel.querySelectorAll('[data-being]').forEach((el) => el.addEventListener('click', () => { const w = ds.director.world; if (w && ds.director.state === 'dream') ds.beings.spawn(el.dataset.being, w, ds.director.m, rngOf('devbeing', Math.random())); }));
      panel.querySelectorAll('[data-act]').forEach((el) => el.addEventListener(el.type === 'checkbox' || el.type === 'range' ? 'input' : 'click', () => act(el.dataset.act, el)));
      panel.querySelector('[data-act=res]').value = ds.look.LOOK.res;
      panel.querySelector('[data-act=nosave]').checked = DEV.noSave;
      panel.querySelector('[data-act=colliders]').checked = DEV.colliders;
      panel.querySelectorAll('input, textarea').forEach((el) => el.addEventListener('keydown', (e) => e.stopPropagation()));
    }
    function go(id) {
      const D = ds.director;
      if (D.state !== 'dream') D.startDream(null, { place: id });
      else {
        const m = ds.mutate.generate(id, { force: Object.fromEntries([...DEV.sel.traits].map((k) => [k, true])), anoms: [...DEV.sel.anoms] });
        ds.director.link({ kind: 'thing', key: 'dev', label: 'went there (developer)', resolved: { place: id, m, entrance: ['spawn'], kind: 'thing', style: 'flash', reason: 'developer' } });
      }
    }
    function act(a, el) {
      const D = ds.director;
      if (a === 'close') toggle(false);
      if (a === 'freeze') { D.D.freeze = !D.D.freeze; el.textContent = D.D.freeze ? 'unfreeze timer' : 'freeze timer'; }
      if (a === 'more') D.D.left += 60;
      if (a === 'end') D.D.left = 0.01;
      if (a === 'wake') D.wake('chose to wake');
      if (a === 'deeper' && D.state === 'dream') { D.deeper(); D.link({ kind: 'sleep', key: 'dev', label: 'went deeper (developer)', resolved: ds.beings.deeperTarget() }); }
      if (a === 'fwake' && D.state === 'dream') { const m = ds.mutate.generate('bedroom', { anoms: ['falseAwakening'], force: { night: true } }); D.link({ kind: 'sleep', key: 'dev', label: 'woke up (developer)', resolved: { place: 'bedroom', m, entrance: ['sleep'], kind: 'sleep', style: 'asleep', reason: 'false awakening' } }); }
      if (a === 'seed') D.startDream(parseSeed($('ds-dev-seed').value));
      if (a === 'new') D.startDream(null);
      if (a === 'sim') $('ds-dev-sim').textContent = simulate(12);
      if (a === 'export') $('ds-dev-io').value = JSON.stringify(ds.psyche.state);
      if (a === 'import') { try { ds.psyche.replace(JSON.parse($('ds-dev-io').value)); refresh(); } catch (err) { $('ds-dev-io').value = 'could not read that: ' + err.message; } }
      if (a === 'reset' && confirm('Forget every dream and start the subconscious over?')) { ds.psyche.reset(); build(); refresh(); }
      if (a === 'nosave') DEV.noSave = el.checked;
      if (a === 'colliders') { DEV.colliders = el.checked; showColliders(); }
      if (a === 'res') { ds.look.LOOK.res = ds.look.LOOK.baseRes = Number(el.value); ds.look.applyRes(); }
    }
    function showColliders() {
      const w = ds.director.world; if (!w) return;
      for (const p of w.pieces) { p.mesh.visible = DEV.colliders; if (DEV.colliders) { p.mesh.material = WIRE; } }
    }
    const WIRE = new T.MeshBasicMaterial({ color: 0x00ff88, wireframe: true });
    // A dream played without playing it: an entry place, then five touches of random things, resolved as the dream would.
    function simulate(n) {
      const D = ds.director.D, keep = { seed: D.seed, tr: D.transitions, visited: D.visited, place: D.place };
      const saved = JSON.stringify(ds.psyche.state);
      const lines = [];
      try {
        for (let i = 0; i < n; i++) {
          const seed = hash('sim', i, Date.now()); D.seed = seed; D.transitions = 0; D.visited = {};
          const r = rngOf('dream', seed);
          let id = ds.psyche.state.dreams <= 1 && i === 0 ? 'suburb' : r.weighted(ds.env.list().filter((p) => p !== 'bedroom').map((p) => [p, 1 + ds.psyche.place(p).visits * ds.psyche.v.familiarity]));
          const first = ds.mutate.generate(id, { rng: r.fork('m0') });
          const chain = [id + (first.notes.length ? ' (' + first.notes.join(', ') + ')' : '')];
          D.place = ds.env.get(id);
          for (let k = 0; k < 5; k++) {
            const kinds = ['door', 'thing', 'window', 'fall', 'cold', 'vehicle', 'home', 'phone'], kind = r.pick(kinds);
            const motifs = r.shuffle(Object.keys(ds.env.get(id).motifs)).slice(0, 2);
            const res = ds.links.resolve({ kind, motifs, key: id + ':' + kind });
            D.transitions++; D.visited[res.place] = (D.visited[res.place] || 0) + 1;
            chain.push('-' + kind + (res.irrational ? '?' : '') + '-> ' + res.place + (res.m.notes.length ? ' (' + res.m.notes.join(', ') + ')' : '') + (res.m.anoms.size ? ' [' + [...res.m.anoms].join(' ') + ']' : ''));
            id = res.place; D.place = ds.env.get(id);
          }
          lines.push(seedText(seed) + ': ' + chain.join(' '));
        }
      } finally {
        ds.psyche.replace(JSON.parse(saved));
        D.seed = keep.seed; D.transitions = keep.tr; D.visited = keep.visited; D.place = keep.place;
      }
      return lines.join('\n');
    }
    function refresh() {
      if (!DEV.open) return;
      const D = ds.director, v = ds.psyche.v;
      const m = D.m;
      $('ds-dev-now').innerHTML = esc(`seed ${seedText(D.seed)} · ${D.state} · ${D.place ? D.place.id : '-'} · visit ${m ? m.visit + 1 : '-'} · depth ${D.D.depth}`) + '<br>' +
        esc(m ? 'mutation: ' + (m.notes.join(', ') || 'none') + ' · time ' + m.time + ' · weather ' + m.weather + ' · scale ' + m.scale + ' · age ' + m.age.toFixed(2) : '') + '<br>' +
        esc(m ? 'anomalies: ' + [...m.anoms].join(', ') : '') + '<br>' +
        esc(`time left ${Math.round(D.D.left)} s of ${Math.round(D.D.length)} · transitions ${D.transitions} · beings: ${ds.beings.LIST.map((b) => b.kind).join(', ') || 'none'}`);
      for (const k of ds.psyche.VARS) { const el = panel.querySelector(`[data-var=${k}]`), o = panel.querySelector(`[data-out=${k}]`); if (el && document.activeElement !== el) el.value = v[k]; if (o) o.textContent = v[k].toFixed(2); }
      const b = ds.psyche.bias();
      $('ds-dev-bias').textContent = Object.entries(b).map(([k, x]) => k + ' ' + x.toFixed(2)).join(' · ') + ' · dreams ' + ds.psyche.state.dreams + ' · photos ' + ds.psyche.state.photos.length;
      const tg = ds.player.PL.target;
      $('ds-dev-target').textContent = tg ? `${tg.rec.key} (${tg.rec.verb}; ${tg.rec.motifs.join(', ')})\n` + ds.links.explain({ kind: 'thing', motifs: tg.rec.motifs, key: tg.rec.key }).map((q) => q[0] + ' ' + q[1]).join(' · ') : 'nothing';
    }
    let acc = 0;
    gb.phase('ui', (dt) => { if (!DEV.open) return; acc += dt; if (acc > 0.5) { acc = 0; refresh(); } });
    if (QS.has('dev')) setTimeout(() => toggle(true), 300);
    return Object.assign(DEV, { toggle, refresh, simulate, get noSave() { return DEV.noSave; } });
  });

  /* ================================================================ START
     Start every dream module in order, then lie down in the bedroom and wait at the title. */
  const ds = { gb, kit, T, DS };
  for (const d of DS.defs) {
    try { ds[d.name] = d.factory(ds) || {}; } catch (err) { console.error('dreamstate: module ' + d.name + ' failed to start', err); throw err; }
  }
  ds.look.LOOK.baseRes = ds.look.LOOK.res;
  ds.ui.bindTitle(); ds.journal.bind();
  ds.ui.titleScene();
  ds.ui.title(true);
  // the first touch anywhere unlocks sound (browsers ask for a gesture)
  const unlock = () => { ds.audio.unlock(); ds.audio.pending(); };
  window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
  // ?play starts a dream at once (tests, links); ?seed=... with it replays that seed; ?place=... starts there
  if (QS.has('play')) setTimeout(() => ds.director.startDream(parseSeed(QS.get('seed')), { place: QS.get('place') || undefined }), 50);
  window.dreamstate = ds;
})();
