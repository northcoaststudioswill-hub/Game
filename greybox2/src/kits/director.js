/* DIRECTOR: keeps the pace of play. It watches how intense things are for player one (hurt, foes chasing, low health)
   and runs a gentle cycle: build up, a peak, then a rest.

     "director": { "quiet": 40, "rest": 20, "max": 4, "enemies": ["grunt", "archer"], "rewards": ["gem", "coin"],
                   "hearts": true, "treats": true }

   - Too quiet for `quiet` seconds (nothing chasing her, nothing hurt her): a small group of foes comes from out of
     sight (18-28 m off, on ground she can walk to) and searches for her. Groups grow a little each time (up to `max`).
   - After a hard stretch (intensity high) it holds off for `rest` seconds; if she is low on health a heart turns up
     near her (with kits/health).
   - While she explores, now and then a reward (`rewards`) is put somewhere ahead of her worth walking to.
   Off unless the game file has "modules": { "director": true } (the section is optional). Without "enemies" it uses
   the kinds already in the level. kit.director() -> { intensity, phase, quiet, waves, spawned }, kit.directorNow()
   starts a wave at once. Events: 'directorWave' (group), 'directorRest', 'directorReward' (spec). */
GB.module('director', { needs: ['character', 'hero', 'level'], uses: ['enemies', 'health', 'economy', 'nav', 'hiding'], on: false }, (gb) => {
  const L = gb.level;
  const CFG = Object.assign({ quiet: 40, rest: 20, max: 4, rewards: ['gem'], hearts: true, treats: true }, gb.config.director || {});
  const D = { intensity: 0, phase: 'build', quiet: 0, restT: 0, waves: 0, spawned: [], rewardT: 25, peak: 0 };
  const hero = () => gb.hero.hero;
  gb.on('hurt', (c, amount) => { if (c === hero()) { D.intensity = Math.min(1, D.intensity + (amount || 10) / 60); D.quiet = 0; } });
  gb.on('enemyAlert', () => { D.quiet = 0; });
  const kinds = () => {
    if (CFG.enemies && CFG.enemies.length) return CFG.enemies;
    const have = gb.placed().filter((r) => r.spec.type === 'enemy').map((r) => r.spec.kind || 'grunt');
    return have.length ? Array.from(new Set(have)) : ['grunt'];
  };
  // a spot out of her sight, on open ground she could walk to, between `r0` and `r1` metres away (ahead if `ahead`)
  function spot(r0, r1, ahead) {
    const h = hero(), p = h.state.pos, rm = L.room;
    for (let i = 0; i < 40; i++) {
      let a = Math.random() * Math.PI * 2;
      if (ahead) a = h.state.yaw + (Math.random() - 0.5) * 1.6;
      const r = r0 + Math.random() * (r1 - r0), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
      if (x < rm.x0 + 2 || x > rm.x1 - 2 || z < rm.z0 + 2 || z > rm.z1 - 2) continue;
      if (gb.nav && !gb.nav.walkable(x, z)) continue;
      if (L.inWater(x, z)) continue;
      const y = L.groundAt(x, z, 50, 0.3, 100).y;
      if (!ahead && L.lineClear(new T.Vector3(p.x, p.y + 1.6, p.z), new T.Vector3(x, y + 1.2, z))) continue;   // foes come from out of sight
      if (gb.nav && !gb.nav.path([p.x, p.z], [x, z])) continue;   // somewhere she can get to (and they can get to her)
      return [Math.round(x * 10) / 10, y, Math.round(z * 10) / 10];
    }
    return null;
  }
  function wave() {
    if (!gb.enemies) return null;
    const h = hero(), K = kinds(), n = Math.min(CFG.max, 1 + Math.floor(D.waves / 2) + (Math.random() < 0.4 ? 1 : 0)), at = spot(18, 28);
    if (!at) return null;
    const group = 'director' + D.waves, made = [];
    for (let i = 0; i < n; i++) {
      const s = { type: 'enemy', kind: K[i % K.length], at: [at[0] + (i % 2) * 1.4, at[1], at[2] + Math.floor(i / 2) * 1.4], group, yaw: Math.atan2(h.state.pos.x - at[0], h.state.pos.z - at[2]) };
      const c = gb.place(s, { record: false });
      if (!c || !c.enemy) continue;
      c.enemy.mode = 'search'; c.enemy.t = 0; c.enemy.lastSeen.copy(h.state.pos);   // they heard something: coming to look
      made.push(c); D.spawned.push(c);
    }
    D.waves++; D.quiet = 0; D.phase = 'peak';
    gb.emit('directorWave', made);
    return made;
  }
  function reward() {
    const at = spot(10, 20, true); if (!at || !gb.economy) return null;
    const what = CFG.rewards[Math.floor(Math.random() * CFG.rewards.length)] || 'gem', s = { type: 'pickup', what, at: [at[0], at[1] + 0.5, at[2]] };
    gb.place(s, { record: false }); gb.emit('directorReward', s);
    return s;
  }
  const chasing = () => (gb.enemies ? gb.enemies.ENEMIES.filter((e) => !e.off && !e.enemy.dead && e.enemy.target === hero() && /chase|alert/.test(e.enemy.mode)).length : 0);
  gb.phase('react', (dt) => {
    const h = hero(); if (!h || !h.state || h.off) return;
    const n = chasing(), H = gb.health ? gb.health.hp(h) : null, low = H ? H.hp / H.max : 1;
    D.intensity = Math.min(1, Math.max(0, D.intensity - dt * 0.04 + n * dt * 0.03 + (low < 0.35 ? dt * 0.03 : 0)));
    D.peak = Math.max(D.peak, D.intensity);
    if (n) D.quiet = 0; else D.quiet += dt;
    if (D.phase === 'peak' && D.intensity > 0.7) { D.phase = 'rest'; D.restT = CFG.rest; gb.emit('directorRest'); if (CFG.hearts && H && low < 0.45 && gb.health.heart) { const at = spot(3, 6, true) || [h.state.pos.x + 2, h.state.pos.y, h.state.pos.z]; gb.health.heart({ at: [at[0], at[1] + 0.5, at[2]], amount: 30 }); } }
    if (D.phase === 'peak' && !n && D.quiet > 8) D.phase = 'build';   // the wave is over
    if (D.phase === 'rest') { D.restT -= dt; D.quiet = 0; if (D.restT <= 0 && D.intensity < 0.3) D.phase = 'build'; }
    if (D.phase === 'build' && D.quiet > CFG.quiet) wave();
    if (CFG.treats && D.phase === 'build' && !n) { D.rewardT -= dt * (Math.hypot(h.state.vel.x, h.state.vel.z) > 1 ? 1 : 0.3); if (D.rewardT <= 0) { D.rewardT = 30 + Math.random() * 30; reward(); } }
    for (let i = D.spawned.length - 1; i >= 0; i--) if (D.spawned[i].off || D.spawned[i].enemy.dead) D.spawned.splice(i, 1);
  });
  return { D, wave, reward,
    kit: {
      director: () => ({ intensity: Math.round(D.intensity * 100) / 100, phase: D.phase, quiet: Math.round(D.quiet), waves: D.waves, spawned: D.spawned.length }),
      directorNow: () => (wave() || []).length
    } };
});
