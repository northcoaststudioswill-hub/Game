// Game flow. Owned by the Leader. One flight is one day. Nobody ever crashes: you come down somewhere, and there you wake up.
export function createGame(G) {
  const game = {
    state: 'boot',               // boot | title | fly | landed | map | paused | ending
    day: 1, sun: 0, seed: 1, dayLength: 210, distance: 0, start: { x: 0, z: 0 },   // sun 0 = morning, 1 = dusk; distance = metres flown towards the sea today
    setState(s) { if (s === game.state) return; const from = game.state; game.state = s; G.events.emit('state', { state: s, from }); },
    async load({ z = null, at = null, day, seed, keepState = false } = {}) {
      for (const s of G.systems) s.levelEnd?.(); const sv = G.save.data, d = new Date(); game.day = day ?? sv.day ?? 1; game.seed = seed ?? d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
      const place = at && G.land.places.find(p => p.name === at), last = sv.line?.[sv.line.length - 1]; const s = place ? place.pos : z != null ? { x: 0, z } : last && !G.TEST ? last : { x: 0, z: -60 };
      game.start = { x: s.x, z: s.z }; game.sun = +(G.params.get('sun') || 0); game.distance = 0; G.time.scale = 1; G.time.freeze = 0;
      for (const q of G.systems) q.levelStart?.({ start: game.start, day: game.day, seed: game.seed });
      G.flight.teleport({ x: s.x, y: G.land.height(s.x, s.z) + 90, z: s.z }, 0); G.cam?.snap?.();
      if (!G.TEST) { G.loading = true; try { await G.art.compile?.(); } catch (e) { console.warn('compile', e); } finally { G.loading = false; } }
      G.events.emit('level:start', { day: game.day, seed: game.seed, start: game.start }); if (!keepState) game.setState('fly');
    },
    // flight.js calls this once, when the glider has come to rest. soft 0..1, place = a named place or null (just a field)
    landed(soft, place = null) { if (game.state !== 'fly') return; const p = G.flight.pos; (G.save.data.line ||= []).push({ x: Math.round(p.x), z: Math.round(p.z), day: game.day, soft: +soft.toFixed(2), place: place?.name || null }); G.save.data.day = game.day + 1; G.save.write(); game.setState('landed'); G.events.emit('rest', { place, day: game.day, soft }); },
    nextDay() { return game.load({}); },
    fresh() { G.save.data.line = []; G.save.data.day = 1; G.save.write(); return game.load({ z: -60, day: 1 }); },
    step(dt) { if (game.state !== 'fly') return; if (!G.params.has('sun')) game.sun = Math.min(1, game.sun + dt / game.dayLength); game.distance = Math.max(0, game.start.z - G.flight.pos.z); },
  };
  return game;
}
