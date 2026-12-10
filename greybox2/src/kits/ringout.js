/* RINGOUT: going over an edge is a moment, not a quiet respawn. When someone drops off a ledge into a pit or the void
   (more than `drop` m with no ground under them), the edge puffs, the hit stops for a beat, they shout and tumble, and
   for her the camera stays at the edge looking down to watch her fall. The landing picks the effect: water (a spray
   column), fire or lava hazards (sparks and steam) or far ground (a ring of dust). A foe knocked off near her scores
   "Ring out" on the combo and is out of the fight.
   Game file: "ringout": { "drop": 6, "camera": true, "shout": true }. Kit: ringouts() -> count, ringoutNow() -> who is
   falling. Events: ringout (c), ringoutLand (c, kind: 'water' | 'fire' | 'ground' | 'void'). */
GB.module('ringout', { needs: ['character', 'level', 'render', 'hero', 'camera'], uses: ['particles', 'juice', 'sound', 'health', 'enemies', 'ui', 'barks'] }, (gb) => {
  const cfg = Object.assign({ drop: 6, camera: true, shout: true }, gb.config.ringout || {});
  const L = gb.level, FALL = new Map(), cam = gb.render.camera, tmp = new T.Vector3();
  let count = 0, shot = null;
  const fx = (k, x, y, z, n, o) => { if (gb.particles) gb.particles.emit(k, x, y, z, n, o); };
  const sfx = (n, k, p) => { if (gb.sound) gb.sound.sfx(n, k, p); };
  const SHOUT = ['Whoaaa!', 'Nooo!', 'Aaah!', 'Not again!'], FOE = ['Aaargh!', 'Waaa!', 'Yaaah!'];
  const deep = (x, z, y) => { const g = L.groundAt(x, z, y, 0.25, 0.45), w = L.inWater(x, z); return { y: w ? Math.max(g.y, L.WATER_Y) : g.y, water: !!w }; };
  const hazardAt = (x, z) => (gb.health && gb.health.HAZARDS || []).find((h) => h.kind !== 'spikes' && x > Math.min(h.x0, h.x1) && x < Math.max(h.x0, h.x1) && z > Math.min(h.z0, h.z1) && z < Math.max(h.z0, h.z1));
  function over(c, edge) {
    const P = c.state.pos, me = c === gb.hero.hero, F = { c, edge, t: 0, landed: null, landT: 0 };
    FALL.set(c, F); count++;
    fx('puff', edge.x, edge.y + 0.1, edge.z, 10, { spread: 0.6 }); fx('dust', edge.x, edge.y, edge.z, 8);
    if (gb.juice) gb.juice.hitStop(me ? 0.1 : 0.06, 0.05);
    if (gb.camera.shake) gb.camera.shake(me ? 0.25 : 0.12);
    if (cfg.shout && c.player !== undefined) { const pool = me ? SHOUT : FOE; gb.character.say(c, pool[Math.floor(Math.random() * pool.length)], 1.4); }
    sfx('whoosh', 0.9, P);
    if (!me && c.enemy && gb.hero.hero && P.distanceTo(gb.hero.hero.state.pos) < 25) {
      if (gb.juice && gb.juice.comboAdd) gb.juice.comboAdd('Ring out', 150);
      if (gb.ui) gb.ui.toast('Ring out!');
    }
    if (me && cfg.camera) shot = { from: cam.position.clone(), at: new T.Vector3(P.x, edge.y + 1, P.z), back: new T.Vector3(edge.x - P.x, 0, edge.z - P.z), F, k: 0 };
    gb.emit('ringout', c);
  }
  function land(F, kind) {
    const c = F.c, P = c.state.pos; F.landed = kind; F.landT = 0;
    if (kind === 'water') { fx('splash', P.x, P.y + 0.2, P.z, 40, { spread: 0.5, vy: 6 }); fx('steam', P.x, P.y, P.z, 4); sfx('splash', 1, P); }
    else if (kind === 'fire') { fx('spark', P.x, P.y + 0.3, P.z, 30); fx('steam', P.x, P.y + 0.3, P.z, 10); fx('fire', P.x, P.y, P.z, 12); sfx('hiss', 1, P); }
    else if (kind === 'ground') { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; fx('dust', P.x + Math.cos(a) * 0.6, P.y + 0.05, P.z + Math.sin(a) * 0.6, 1, { vx: Math.cos(a) * 2.5, vz: Math.sin(a) * 2.5 }); } sfx('thunk', 1, P); if (gb.camera.shake) gb.camera.shake(0.2); }
    if (c.enemy && gb.health && kind !== 'ground') gb.health.damage(c, gb.health.hp(c).max * 2, 'fell');
    gb.emit('ringoutLand', c, kind);
  }
  gb.phase('react', (dt) => {
    for (const c of gb.character.ALL) {
      if (!c.state || c.off || c.ghost) continue;
      const P = c.state.pos, F = FALL.get(c);
      if (F) {
        F.t += dt;
        if (F.landed) { F.landT += dt; if (F.landT > 1.6 || P.y > F.edge.y - 1) FALL.delete(c); continue; }
        const d = deep(P.x, P.z, P.y);
        if (P.distanceTo(F.edge) > 60 && P.y > F.edge.y - 2) { FALL.delete(c); continue; }   // respawned
        if (P.y < -19) { land(F, 'void'); continue; }
        if (P.y <= d.y + 0.15) land(F, d.water ? 'water' : hazardAt(P.x, P.z) ? 'fire' : 'ground');
        continue;
      }
      if (c.state.grounded || c.state.climb || c.state.swim || c.state.zip) { c.roEdge = c.roEdge || new T.Vector3(); c.roEdge.copy(P); continue; }
      if (!c.roEdge || c.state.vel.y > -2 || P.y > c.roEdge.y - 1) continue;
      const d = deep(P.x, P.z, P.y);
      if (c.roEdge.y - d.y > cfg.drop) over(c, c.roEdge.clone());
    }
  });
  // the camera stays at the edge and watches her go down
  gb.phase('camera', (dt) => {
    if (!shot) return;
    const F = shot.F, P = F.c.state.pos;
    if (!FALL.has(F.c) || (F.landed && F.landT > 1.2)) { shot = null; return; }
    shot.k = Math.min(1, shot.k + dt * 3);
    tmp.copy(shot.back); if (tmp.lengthSq() < 0.01) tmp.set(0, 0, 1); tmp.normalize();   // just above where she went over, leaning back toward the edge
    const want = new T.Vector3(shot.at.x + tmp.x * 0.8, shot.at.y + 3, shot.at.z + tmp.z * 0.8);
    cam.position.lerpVectors(shot.from, want, shot.k); cam.lookAt(P.x, P.y + 0.6, P.z);
  });
  return { FALL, kit: { ringouts: () => count, ringoutNow: () => [...FALL.values()].map((F) => ({ name: F.c.name || (F.c === gb.hero.hero ? 'hero' : 'other'), landed: F.landed, t: +F.t.toFixed(2) })) } };
});
