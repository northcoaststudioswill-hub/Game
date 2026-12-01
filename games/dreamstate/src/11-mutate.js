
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
