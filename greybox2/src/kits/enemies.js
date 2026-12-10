/* ENEMIES: a general enemy kit for any game. Kinds are data in the game file; enemies are things:

     "enemies": { "grunt": { "body": "man", "colors": { "spine": "#c0503a" }, "sight": 18, "fov": 120, "hearing": 12,
                             "attack": "melee" | "ranged" | "charge" | "bite", "damage": 12, "reach": 1.6, "windup": 0.45,
                             "speed": 1, "health": 40, "flee": 0.25, "group": "camp", "item": "baton" } }
     { "type": "enemy", "kind": "grunt", "at": [x, y, z], "route": [[x, z], ...], "area": [x0, z0, x1, z1], "post": true }
       route: patrols it · area: wanders in it · post: stands guard where it is (and turns to look round)
     A kind can be a creature: "species": "spider" (its bite lunges and knocks). Built in: grunt, archer, brute, biter (spider), beetle.
     "boss": true on an enemy marks it a boss (kits/springs gives bosses weight).

   Senses: sight (range, a cone, a clear line), hearing (noise: running, hard landings, fights, kit.noise(at, loud)), and
   being hit. Seen, it is not sure at once: a meter over its head fills (fast close up, slower far off, twice as slow
   when you crouch, slower still when you keep still; `notice` seconds in a kind, 0 = at once). Part full it stops and
   stares ("?", mode 'suspect'), and if you slip out of sight it goes to look. Full: it goes on alert (a "!") and raises
   the alarm in its group within 30 m. Lost: it searches where
   you were last seen ("?"), then goes back. Fighting: at most two attack at once (per group); the rest circle at a
   distance and wait their turn. melee: a telegraphed swing (wind-up, then the hit) · ranged: lobs a stone from range
   and keeps its distance · charge: a running ram that flings · bite: a lunge. Hurt below its flee share of health
   (with kits/health), it runs, then comes back. It walks round walls and cliffs (kits/nav).
   Events: 'enemyAlert' (c), 'enemySuspect' (c), 'enemyAttack' (c, kind), 'enemyLost' (c). */
GB.module('enemies', { needs: ['character', 'motion', 'level', 'sound', 'render', 'ui', 'hero'], uses: ['health', 'items', 'cast', 'nav', 'hiding'] }, (gb) => {
  const M = gb.motion, L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const KINDS = Object.assign({
    grunt: { body: 'man', colors: { spine: 0xc0503a }, sight: 18, fov: 120, hearing: 12, attack: 'melee', damage: 12, reach: 1.6, windup: 0.45, speed: 1, health: 40, flee: 0 },
    archer: { body: 'woman', colors: { spine: 0x7a5ac0 }, sight: 24, fov: 110, hearing: 10, attack: 'ranged', damage: 10, reach: 14, windup: 0.6, speed: 0.9, health: 30, flee: 0.3 },
    brute: { body: 'man', height: 2.1, build: 1.4, colors: { spine: 0x5d646c }, sight: 14, fov: 100, hearing: 10, attack: 'charge', damage: 25, reach: 2, windup: 0.7, speed: 0.8, health: 90, flee: 0 },
    biter: { species: 'spider', sight: 12, fov: 200, hearing: 14, attack: 'bite', damage: 10, reach: 1.6, windup: 0.35, speed: 1, health: 25, flee: 0.4 },
    beetle: { species: 'beetle', sight: 12, fov: 160, hearing: 12, attack: 'bite', damage: 12, reach: 1.5, windup: 0.5, speed: 0.9, health: 45, flee: 0.2 }
  }, gb.config.enemies || {});
  const ENEMIES = [], STONES = [], NOISES = [];
  const healthOn = () => !!(gb.modules.health && gb.health);
  const targets = () => gb.character.ALL.filter((c) => (c.player >= 0 || c.netPlayer) && !c.off && c.state && !(healthOn() && gb.health.hp(c).dead));
  const posOf = (c) => (c.riding ? c.riding.creature.pos : c.state.pos);
  const mark = (c, text) => gb.character.say(c, text);
  function noise(at, loud) { NOISES.push({ at: at.clone ? at.clone() : new T.Vector3(at[0], at[1], at[2]), loud: loud || 10, t: 0 }); }
  // Players make noise: running, hard landings, fights.
  gb.on('landed', (c, impact) => { if (c.player >= 0 && impact > 6) noise(c.state.pos, impact); });
  gb.on('struck', (c) => { noise(c.state.pos, 12); if (c.enemy) hostile(c); });
  gb.on('hurt', (c) => { if (c.enemy) hostile(c); });   // hurt any way at all: it turns on the nearest player
  // ---- seeing and hearing
  function sense(c, dt) {
    const E = c.enemy, K = E.K, P = c.state;
    E.losT -= dt;
    if (E.losT <= 0) {
      E.losT = 0.2; E.sees = null;
      const eye = new T.Vector3(P.pos.x, P.pos.y + (c.creature ? c.creature.cfg.height : 1.6), P.pos.z);
      let bd = K.sight;
      for (const h of targets()) {
        const hp = posOf(h), tp = new T.Vector3(hp.x, hp.y + 1, hp.z), d = eye.distanceTo(tp);
        if (d > bd) continue;
        if (gb.hiding && d > Math.max(2.2, K.sight * (1 - gb.hiding.hidden(h)))) continue;   // hidden in tall grass, or the dark
        const ang = Math.atan2(tp.x - eye.x, tp.z - eye.z) - P.yaw, cos = Math.cos(Math.atan2(Math.sin(ang), Math.cos(ang)));
        const inCone = E.mode !== 'patrol' && E.mode !== 'guard' && E.mode !== 'wander' && E.mode !== 'suspect' ? true : cos > Math.cos((K.fov || 120) * Math.PI / 360) || d < 3;
        if (inCone && L.lineClear(eye, tp)) { bd = d; E.sees = h; }
      }
    }
    if (E.sees) {
      E.target = E.sees; E.lastSeen.copy(posOf(E.sees)); E.unseen = 0;
      if (isCalm(E)) {   // it takes a moment to be sure: faster close up, slower if she is crouched and still
        const h = E.sees, hp = posOf(h), d = Math.hypot(hp.x - P.pos.x, hp.z - P.pos.z);
        const hid = h.state && h.state.crouch ? 2 : 1, still = h.state && Math.hypot(h.state.vel.x, h.state.vel.z) < 0.5 ? 1.4 : 1;
        const time = (K.notice === undefined ? 0.5 : K.notice) * (0.4 + 1.6 * d / K.sight) * hid * still * (1 + 2 * (gb.hiding ? gb.hiding.hidden(h) : 0));
        E.sus = d < 2.5 || time <= 0 ? 1 : Math.min(1, E.sus + dt / time);
        if (E.sus >= 1) alert(c);
        else if (E.sus > 0.35 && E.mode !== 'suspect') { E.was = E.mode; E.mode = 'suspect'; E.t = 0; mark(c, '?'); gb.emit('enemySuspect', c); }
      }
      return;
    }
    if (E.sus > 0) {   // out of sight: the doubt fades, and a suspicious one goes to look
      E.sus = Math.max(0, E.sus - dt * 0.25);
      if (E.mode === 'suspect' && E.t > 1.2) { E.mode = 'search'; E.t = 0; }
    }
    // hearing
    for (const n of NOISES) if (n.t < 0.1 && isCalm(E) && n.at.distanceTo(P.pos) < K.hearing * Math.min(2, n.loud / 10)) { E.lastSeen.copy(n.at); E.mode = 'search'; E.t = 0; mark(c, '?'); }
    if (E.mode === 'chase') { E.unseen += dt; if (E.unseen > 4) { E.mode = 'search'; E.t = 0; mark(c, '?'); gb.emit('enemyLost', c); } }
  }
  const isCalm = (E) => E.mode === 'patrol' || E.mode === 'guard' || E.mode === 'wander' || E.mode === 'search' || E.mode === 'suspect';
  function alert(c) {
    const E = c.enemy; E.mode = 'alert'; E.t = 0; E.sus = 1; mark(c, '!'); sfx('whistle', 0.5, c.state.pos); gb.emit('enemyAlert', c);
    for (const o of ENEMIES) {   // the alarm: its group, within 30 m
      const F = o.enemy;
      if (o === c || o.off || F.dead || F.group !== E.group || o.state.pos.distanceTo(c.state.pos) > 30) continue;
      if (isCalm(F)) { F.mode = 'alert'; F.t = 0; F.target = E.target; F.lastSeen.copy(E.lastSeen); }
    }
  }
  function hostile(c) {
    const E = c.enemy; if (E.dead) return;
    const near = targets().sort((a, b) => posOf(a).distanceTo(c.state.pos) - posOf(b).distanceTo(c.state.pos))[0];
    if (near && isCalm(E)) { E.target = near; E.lastSeen.copy(posOf(near)); alert(c); }
  }
  // ---- the brain
  const groupAttackers = (g) => ENEMIES.filter((o) => !o.off && o.enemy.group === g && o.enemy.atk).length;
  function brain(c, dt) {
    const E = c.enemy, K = E.K, I = c.intent, P = c.state, sp = K.speed || 1;
    I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; I.vy = undefined;
    if (E.dead || c.rd.on || (P.act && /bonk|stumble|dazed|netted/.test(P.act.type))) { E.atk = null; return; }
    E.t += dt;
    sense(c, dt);
    const go = (x, z, s, target) => {   // round walls and cliffs (kits/nav), else straight
      if (gb.nav) return gb.nav.steer(c, x, z, s, { target });
      const dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) return d; I.wx = dx / d * s; I.wz = dz / d * s; return d;
    };
    if (healthOn() && K.flee > 0 && E.mode !== 'flee' && E.target) { const H = gb.health.hp(c); if (H.hp < H.max * K.flee && !E.fled) { E.mode = 'flee'; E.t = 0; E.fled = true; E.atk = null; mark(c, '!!'); } }
    switch (E.mode) {
      case 'patrol': { if (!E.route.length) { E.mode = 'guard'; break; } const [x, z] = E.route[E.wp]; if (go(x, z, 0.35 * sp) < 0.5) { E.wp = (E.wp + 1) % E.route.length; } return; }
      case 'wander': {
        if (!E.goal || E.t > 8) { const a = E.area; E.goal = [lerp(a[0], a[2], Math.random()), lerp(a[1], a[3], Math.random())]; E.t = 0; }
        if (go(E.goal[0], E.goal[1], 0.3 * sp) < 0.6) E.goal = null; return;
      }
      case 'suspect': { const lp = E.lastSeen; P.yaw = Math.atan2(lp.x - P.pos.x, lp.z - P.pos.z); return; }   // stops and stares
      case 'guard': P.yaw = E.home.yaw + 0.6 * Math.sin(E.t * 0.4); return;   // stands its post, looking round
      case 'alert': { const lp = E.lastSeen; P.yaw = Math.atan2(lp.x - P.pos.x, lp.z - P.pos.z); if (E.t > 0.5) { E.mode = E.target ? 'chase' : 'search'; E.t = 0; } return; }
      case 'search': {
        if (go(E.lastSeen.x, E.lastSeen.z, 0.6 * sp) > 1.2 && E.t < 10) return;
        P.yaw += dt * 1.5;
        if (E.t > 13) { E.mode = E.calm; E.t = 0; E.target = null; E.sus = 0; }   // back to what it was doing
        return;
      }
      case 'flee': {
        const h = E.target ? posOf(E.target) : E.lastSeen, dx = P.pos.x - h.x, dz = P.pos.z - h.z, d = Math.hypot(dx, dz) || 1;
        I.wx = dx / d * sp; I.wz = dz / d * sp; I.sprint = true;
        if (E.t > 5) { E.mode = 'chase'; E.t = 0; }
        return;
      }
    }
    // chase and fight
    const h = E.target;
    if (!h || h.off || (healthOn() && gb.health.hp(h).dead)) { E.mode = 'search'; E.t = 0; E.atk = null; return; }
    const hp = posOf(h), dx = hp.x - P.pos.x, dz = hp.z - P.pos.z, d = Math.hypot(dx, dz) || 1;
    if (E.atk) return attack(c, dt, h, d, dx, dz);
    E.cool -= dt;
    const ranged = K.attack === 'ranged', want = ranged ? K.reach * 0.6 : K.reach * 0.8;
    const myTurn = groupAttackers(E.group) < 2 && E.cool <= 0;
    if (ranged) {
      if (d < 4) { I.wx = -dx / d * sp; I.wz = -dz / d * sp; I.sprint = true; return; }   // too close: back off
      if (d < K.reach && myTurn && E.sees) { E.atk = { t: 0 }; P.yaw = Math.atan2(dx, dz); return; }
      if (d > want || !E.sees) go(hp.x, hp.z, sp * 0.8, h);
      return;
    }
    if (d < K.reach + (K.attack === 'charge' ? 5 : 0.2) && myTurn) { E.atk = { t: 0 }; P.yaw = Math.atan2(dx, dz); return; }
    if (!myTurn && d < 7) {   // not its turn: take a place round her (the waiting ones spread out, so she is surrounded)
      const wait = ENEMIES.filter((o) => !o.off && !o.enemy.dead && o.enemy.group === E.group && o.enemy.target === h && !o.enemy.atk && o.enemy.mode === 'chase' && o.enemy.K.attack !== 'ranged');
      const busy = ENEMIES.find((o) => !o.off && o.enemy.atk && o.enemy.target === h), ref = busy || wait[0] || c;
      const a0 = Math.atan2(ref.state.pos.x - hp.x, ref.state.pos.z - hp.z), i = wait.indexOf(c), n = wait.length + (busy ? 1 : 0);
      const a = a0 + (i + (busy ? 1 : 0)) * Math.PI * 2 / Math.max(2, n) + (busy ? 0 : 0.0001), R = 3.7;
      const sx = hp.x + Math.sin(a) * R, sz = hp.z + Math.cos(a) * R;
      if (Math.hypot(sx - P.pos.x, sz - P.pos.z) > 0.6) go(sx, sz, 0.55 * sp, h);
      else { const tx = -dz / d * E.side, tz = dx / d * E.side; I.wx = tx * 0.15 * sp; I.wz = tz * 0.15 * sp; }   // there: shuffle, watching her
      E.slot = [sx, sz];
      P.yaw = Math.atan2(dx, dz); return;
    }
    go(hp.x, hp.z, sp, h); I.sprint = d > 5;
    const moved = Math.hypot(P.vel.x, P.vel.z);
    E.stuckT = moved < 0.4 ? (E.stuckT || 0) + dt : 0;
    if (E.stuckT > 0.5 && P.grounded) { I.jump = true; E.stuckT = 0; }
  }
  // A telegraphed attack: the wind-up (you can see it coming), then it lands; then a moment before the next.
  function attack(c, dt, h, d, dx, dz) {
    const E = c.enemy, K = E.K, A = E.atk, P = c.state, cr = c.creature;
    A.t += dt;
    if (K.attack !== 'charge' || !A.done) P.yaw = Math.atan2(dx, dz);
    const hit = (force, heavy) => {
      if ((h.combat && h.combat.invuln > 0)) return;
      if (healthOn()) gb.health.damage(h, K.damage, c);
      if (h.creature) M.ragdoll(h, dx / d * force, heavy ? 4 : 2, dz / d * force); else if (heavy) M.ragdoll(h, dx / d * force, 4, dz / d * force, 3); else M.stumble(h, 'shove', dx / d, dz / d, 2);
      if (healthOn() && h.hp) h.hp.inv = Math.max(h.hp.inv, 0.6);
    };
    if (A.t >= K.windup && !A.done) {
      A.done = true; gb.emit('enemyAttack', c, K.attack);
      if (K.attack === 'ranged') {
        const from = new T.Vector3(P.pos.x, P.pos.y + 1.5, P.pos.z), to = posOf(h).clone().add(new T.Vector3(0, 1, 0));
        const flight = Math.max(0.35, from.distanceTo(to) / 16), v = to.clone().sub(from).multiplyScalar(1 / flight); v.y += 9 * flight;
        const m = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), new T.MeshStandardMaterial({ color: 0x8a8f96 })); m.castShadow = true; m.userData.noBatch = true; scene.add(m);
        STONES.push({ m, pos: from, vel: v, t: 0, by: c }); sfx('throw', 0.8, P.pos);
      } else if (K.attack === 'charge') { A.charge = 0.6; sfx('whoosh', 1, P.pos); }
      else if (K.attack === 'bite' && cr) { cr.vel.x += dx / d * 7; cr.vel.z += dz / d * 7; cr.vel.y = 3; cr.grounded = false; A.lunge = 0.5; sfx('hiss', 1, P.pos); }
      else if (d < K.reach + 0.5) { hit(5, false); sfx('whoosh', 0.8, P.pos); } else sfx('whoosh', 0.5, P.pos);
    }
    if (A.charge > 0) {   // the ram: straight at where she was, flinging what it meets
      A.charge -= dt; c.intent.world = true; c.intent.wx = Math.sin(P.yaw); c.intent.wz = Math.cos(P.yaw); c.intent.sprint = true;
      if (d < 1.4 && !A.landed) { A.landed = true; hit(10, true); sfx('thunk', 1, P.pos); }
    }
    if (A.lunge > 0) { A.lunge -= dt; if (d < 1.2 && !A.landed) { A.landed = true; hit(4, false); } }
    if (A.t > K.windup + 0.8) { E.atk = null; E.cool = 0.6 + Math.random() * 0.8; }
  }
  // ---- stones, noises, the dead
  gb.phase('react', (dt) => {
    for (let i = NOISES.length - 1; i >= 0; i--) if ((NOISES[i].t += dt) > 0.2) NOISES.splice(i, 1);
    for (const c of targets()) { const P = c.state; if (!c.creature && Math.hypot(P.vel.x, P.vel.z) > 6 && P.grounded && Math.random() < dt * 4) noise(P.pos, 6); }   // running is heard
    for (let i = STONES.length - 1; i >= 0; i--) {
      const s = STONES[i];
      s.t += dt; s.vel.y -= 18 * dt; s.pos.addScaledVector(s.vel, dt); s.m.position.copy(s.pos);
      let done = s.t > 3 || s.pos.y < L.groundAt(s.pos.x, s.pos.z, s.pos.y + 0.3, 0.05, 0.3).y;
      for (const h of targets()) {
        const p = posOf(h);
        if (done || Math.hypot(p.x - s.pos.x, p.z - s.pos.z) > 0.5 || s.pos.y < p.y || s.pos.y > p.y + 1.9) continue;
        if (h.combat && h.combat.invuln > 0) { done = true; continue; }
        const l = Math.hypot(s.vel.x, s.vel.z) || 1;
        if (healthOn()) gb.health.damage(h, s.by.enemy.K.damage, s.by);
        M.stumble(h, 'shove', s.vel.x / l, s.vel.z / l, 1.5); sfx('bonk', 0.8, p); done = true;
      }
      if (done) { gb.render.dispose(s.m); STONES.splice(i, 1); }
    }
  });
  // The noticing meter: a little bar over its head filling up while it makes sure (stealth games read it).
  const METERS = new Map(), meterAt = new T.Vector3();
  gb.phase('ui', () => {
    for (const c of ENEMIES) {
      const E = c.enemy, show = !c.off && !E.dead && E.sus > 0.02 && E.sus < 1 && isCalm(E);
      let m = METERS.get(c);
      if (!show) { if (m) { m.remove(); METERS.delete(c); } continue; }
      if (!m) { m = gb.ui.label('', 'width:34px;height:6px;border-radius:3px;background:rgba(20,24,29,.6);overflow:hidden;pointer-events:none'); m.el.innerHTML = '<div style="height:100%;width:0;background:#ffcf3a"></div>'; METERS.set(c, m); }
      const bar = m.el.firstChild; bar.style.width = Math.round(E.sus * 100) + '%'; bar.style.background = E.sus > 0.7 ? '#ff5a3a' : '#ffcf3a';
      const P = c.state; meterAt.set(P.pos.x, P.pos.y + (c.creature ? c.creature.cfg.height + 0.4 : 2.25), P.pos.z);
      m.at(meterAt, gb.render.camera); m.el.style.transform += ' translate(-50%,-100%)';
    }
    for (const [c, m] of METERS) if (!ENEMIES.includes(c)) { m.remove(); METERS.delete(c); }
  });
  gb.on('died', (c) => { if (c.enemy) { c.enemy.dead = true; c.enemy.atk = null; } });
  gb.on('revived', (c) => { if (c.enemy) { c.enemy.dead = false; c.enemy.mode = c.enemy.calm; } });
  // ---- making one
  function makeEnemy(s) {
    const K = Object.assign({}, KINDS[s.kind] || KINDS.grunt, s.override || {}), at = s.at || [0, 0, 0];
    const body = K.species ? { species: K.species, size: K.size || 1, health: K.health } : { body: K.body || 'man', colors: K.colors, health: K.health };
    if (!K.species) { if (K.height) body.height = K.height; if (K.build) body.build = K.build; }
    const c = gb.character.make({ name: s.name || (s.kind || 'grunt'), body, colors: K.colors, at, yaw: s.yaw || 0, brain });
    const calm = s.route && s.route.length > 1 ? 'patrol' : s.area ? 'wander' : 'guard';
    c.enemy = { time: s.time || null, kind: s.kind || 'grunt', boss: !!s.boss, K, mode: calm, calm, t: 0, route: s.route || [], wp: 0, area: s.area || [at[0] - 6, at[2] - 6, at[0] + 6, at[2] + 6], home: { yaw: s.yaw || 0 },
      group: s.group || K.group || 'all', losT: 0, sees: null, target: null, unseen: 0, sus: 0, lastSeen: new T.Vector3(), atk: null, cool: 0, side: Math.random() < 0.5 ? 1 : -1, dead: false };
    if (K.item && gb.items) gb.kit.give(K.item, true, c);
    ENEMIES.push(c);
    return c;
  }
  gb.on('characterGone', (c) => { const i = ENEMIES.indexOf(c); if (i >= 0) ENEMIES.splice(i, 1); });
  gb.thing('enemy', { label: 'Enemy', fields: { kind: Object.keys(KINDS) }, place: (s) => makeEnemy(s), remove: (c) => gb.character.remove(c) });
  // Enemies' wind-up: the arm drawn back (people) before the swing or throw.
  M.afterPose((c) => {
    const E = c.enemy; if (!E || !E.atk || E.atk.done || c.creature) return;
    const k = clamp(E.atk.t / E.K.windup, 0, 1), N = c.nodes;
    N.shoulderR.rotation.set(-2.4 * k, 0, -0.3 * k); N.elbowR.rotation.x = -0.4 * k;
    if (E.K.attack === 'charge') { N.pelvis.rotation.x += 0.4 * k; N.spine2.rotation.x += 0.3 * k; }
  });
  return { ENEMIES, KINDS, noise,
    kit: {
      enemy: (kind, x, z, opts) => gb.kit.place(Object.assign({ type: 'enemy', kind, at: [x, 0, z] }, opts || {})),
      enemies: () => ENEMIES.filter((c) => !c.off).map((c) => ({ name: c.name, kind: c.enemy.kind, mode: c.enemy.mode, suspicion: Math.round(c.enemy.sus * 100) / 100, attacking: !!c.enemy.atk, dead: c.enemy.dead, c })),
      enemyKind: (name, def) => { if (def) KINDS[name] = Object.assign({}, KINDS.grunt, def); return KINDS[name]; },
      noise: (at, loud) => noise(Array.isArray(at) ? new T.Vector3(...at) : at, loud)
    } };
});
