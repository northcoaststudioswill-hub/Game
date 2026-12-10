/* EVENINGS: the village at night. From dusk some house windows light up, street lamps glow and the campfire throws
   light; villagers (kits/villagers) walk home to the nearest house door and go in, and come back out in the morning
   (the lamplighter stays out all night); market stalls close (kits/dressing gives them hours). It follows the clock of
   kits/weather ("daynight" in the game file, kit.setHour). A few real lights (3 by default) move to the lamps and fires
   nearest her, so the cost stays the same however many lamps a village has; they are only made when the game's clock
   can reach night.

     "evenings": { "home": true, "lights": 3 }    home: false keeps villagers out; lights: 0 for glowing bulbs only
   kit.evening() -> { lit, home: n gone in, lamps, lights }. */
GB.module('evenings', { needs: ['render', 'level', 'weather', 'walkers'], uses: ['houses', 'villagers', 'hero'] }, (gb) => {
  const { scene } = gb.render, L = gb.level, cfg = Object.assign({ home: true, lights: 3 }, gb.config.evenings || {});
  const DN = gb.config.daynight;
  const canNight = !!(DN && (DN.run || DN.hour < 6.5 || DN.hour >= 19)) || !!gb.config.evenings;
  const hour = () => (gb.kit.hour ? gb.kit.hour() : 12);
  const litNow = () => { const h = hour(); return h >= 19.5 || h < 6.3; };
  // ---- the moving lights
  const POOL = [];
  if (canNight) for (let i = 0; i < cfg.lights; i++) { const l = new T.PointLight('#ffc070', 0, 16, 1.6); l.position.set(0, -50, 0); scene.add(l); POOL.push(l); }
  // ---- lamp bulbs: one instanced mesh for every lamp
  const bulbGeo = new T.SphereGeometry(0.2, 10, 8), bulbMat = new T.MeshBasicMaterial({ color: '#ffe2a0' });
  let bulbs = null, lampKey = '', LAMPS = [], FIRES = [];
  function survey() {
    const lamps = [], fires = [];
    for (const q of gb.placed()) {
      const s = q.spec, a = s.at || [0, 0], x = a[0], z = a.length === 2 ? a[1] : a[2];
      if (s.type === 'lamp') lamps.push([x, L.base(x, z) + 5.35, z]);
      else if (s.type === 'decor' && s.kind === 'campfire') fires.push([x, (a.length === 3 ? a[1] : L.base(x, z)) + 0.7, z]);
    }
    LAMPS = lamps; FIRES = fires;
    const key = lamps.map((p) => p.join(',')).join(';');
    if (key === lampKey) return;
    lampKey = key;
    if (bulbs) { scene.remove(bulbs); bulbs.dispose(); bulbs = null; }
    if (!lamps.length) return;
    bulbs = new T.InstancedMesh(bulbGeo, bulbMat, lamps.length); bulbs.userData.noBatch = true; bulbs.name = 'lamp bulbs';
    const m = new T.Matrix4(); lamps.forEach((p, i) => { m.makeTranslation(p[0], p[1], p[2]); bulbs.setMatrixAt(i, m); });
    bulbs.visible = false; scene.add(bulbs);
  }
  // ---- villagers going home
  const E = { lit: false, t: 0, survey: 0, home: 0 };
  const goHomeAt = (v) => 20.4 + (v.id % 5) * 0.12, outAt = (v) => 6.3 + (v.id % 5) * 0.12;
  function nearestDoor(p) {
    if (!gb.houses) return null;
    let best = null, bd = Infinity;
    for (const h of gb.houses.NIGHT.list) if (h.door) { const d = Math.hypot(h.door[0] - p.pos.x, h.door[1] - p.pos.z); if (d < bd) { bd = d; best = h.door; } }
    return best;
  }
  function villagers(h) {
    if (!cfg.home || !gb.villagers) return;
    let gone = 0;
    for (const v of gb.villagers.V) {
      const p = v.p, late = h >= goHomeAt(v) || h < outAt(v);
      if (v.role === 'Lamplighter') { if (p.away) p.away = false; continue; }
      if (late) {
        if (p.away) { gone++; continue; }
        if (p.state === 'walk') { const door = v.home || (v.home = nearestDoor(p)); if (door) { p.state = 'goto'; p.gotoAt = door; p.t = 0; } }
      } else if (p.away || p.state === 'goto') {   // morning: out of the door and back to the path
        if (p.away && v.home) p.pos.set(v.home[0], L.base(v.home[0], v.home[1]), v.home[1]);
        p.away = false; p.state = 'walk'; p.wp = gb.walkers.nearestCorner(p);
      }
    }
    E.home = gone;
  }
  gb.phase('think', (dt) => {
    if ((E.survey -= dt) <= 0) { E.survey = 2; survey(); }
    if ((E.t -= dt) > 0) return;
    E.t = 0.25;
    const h = hour(), lit = litNow();
    if (lit !== E.lit) { E.lit = lit; if (gb.houses) gb.houses.lights(lit); }
    if (bulbs) bulbs.visible = lit;
    villagers(h);
    // the real lights go to the lamps and fires nearest her
    if (POOL.length) {
      const her = gb.hero && gb.hero.hero ? gb.hero.hero.state.pos : { x: 0, z: 0 };
      const all = lit ? LAMPS.map((p) => [p, 0]).concat(FIRES.map((p) => [p, 1])) : FIRES.map((p) => [p, 1]);
      all.sort((a, b) => Math.hypot(a[0][0] - her.x, a[0][2] - her.z) - Math.hypot(b[0][0] - her.x, b[0][2] - her.z));
      POOL.forEach((l, i) => { const c = all[i]; if (!c || (!lit && c[1] === 0)) { l.intensity = 0; return; }
        l.position.set(c[0][0], c[0][1] - (c[1] ? 0 : 0.3), c[0][2]); l.color.set(c[1] ? '#ff9a40' : '#ffc070'); l.intensity = lit ? (c[1] ? 2.2 : 1.8) : (c[1] ? 0.8 : 0); });
    }
  });
  return { E, kit: {
    evening: () => ({ lit: E.lit, home: E.home, lamps: LAMPS.length, lights: POOL.filter((l) => l.intensity > 0).length, bulbs: !!(bulbs && bulbs.visible) })
  } };
});
