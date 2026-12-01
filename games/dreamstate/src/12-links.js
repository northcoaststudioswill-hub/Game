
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
