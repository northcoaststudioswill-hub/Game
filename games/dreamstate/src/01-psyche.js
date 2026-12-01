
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
