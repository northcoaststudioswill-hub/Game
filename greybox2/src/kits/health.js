/* HEALTH: hit points, damage, death and coming back, for every character. A game switches it on with
   "modules": { "health": true } and can tune it in the game file:

     "health": { "players": 100, "others": 50, "falls": true, "respawn": 2.5, "invincible": 1, "drop": "heart" }

   What hurts: anything that knocks, staggers or flings a character (a hit, a kick, a thrown crate, a car, the wrecking
   ball, a crew strike: lighter knocks hurt less), hard landings (a roll out of it halves it), hazard areas, and falling
   out of the world. After a hit there is a moment of invincibility (the body flickers). At 0 a character dies: it goes
   limp; a player comes back at the last checkpoint after a moment with full health (and a game can say otherwise); others
   stay down (and may drop a heart, with the inventory kit). A design can set its own "health" (cast or builder).
     { "type": "hazard", "area": [x0, z0, x1, z1], "y": 0, "dps": 25, "kind": "fire" | "spikes" | "acid" }   hurts while inside
     { "type": "heart", "at": [x, y, z], "amount": 25 }                                                    walk over it to heal
   kit.damage(c, amount, from), kit.heal(c, amount), kit.health(c) -> { hp, max, dead }, kit.setMaxHealth(c, max),
   kit.kill(c), kit.revive(c). Events: 'hurt' (c, amount, from), 'healed' (c, amount), 'died' (c, from), 'revived' (c). */
GB.module('health', { needs: ['character', 'motion', 'level', 'render', 'sound', 'ui', 'camera', 'hero'], on: false }, (gb) => {
  const M = gb.motion, L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const CFG = Object.assign({ players: 100, others: 50, falls: true, respawn: 2.5, invincible: 1, drop: null }, gb.config.health || {});
  const HAZARDS = [], HEARTS = [];
  const isPlayer = (c) => c.player >= 0;
  function hp(c) {   // a character's health, set up the first time it is asked for
    if (!c.hp) {
      const own = (c.bodyCfg && c.bodyCfg.health) || (c.crewMember ? 30 * c.crewMember.hp : 0);
      const max = own || (isPlayer(c) ? CFG.players : c.creature ? Math.round(CFG.others * Math.max(0.3, Math.min(3, c.creature.cfg.mass))) : CFG.others);
      c.hp = { hp: max, max, dead: false, inv: 0, deadT: 0, last: null };
    }
    return c.hp;
  }
  const MOD = { taken: 1 };   // how much harm players take (kits/access: easy mode)
  function damage(c, amount, from) {
    if (!c || c.off || c.ghost || !(amount > 0)) return 0;
    if (isPlayer(c)) amount *= MOD.taken;
    if (from && from.dealMul) amount *= from.dealMul;   // kits/injuries: a hurt arm hits softer
    const H = hp(c);
    if (H.dead || H.inv > 0) return 0;
    H.hp = Math.max(0, H.hp - amount); H.last = from || null;
    H.inv = isPlayer(c) ? CFG.invincible : 0.25;
    gb.emit('hurt', c, amount, from);
    if (isPlayer(c) && c.player === 0) gb.camera.cam.shake = Math.max(gb.camera.cam.shake, Math.min(0.5, amount / 60));
    if (H.hp <= 0) die(c, from);
    return amount;
  }
  function heal(c, amount) {
    const H = hp(c);
    if (H.dead) return 0;
    const got = Math.min(H.max - H.hp, amount === undefined ? H.max : amount);
    H.hp += got;
    if (got > 0) gb.emit('healed', c, got);
    return got;
  }
  function die(c, from) {
    const H = hp(c);
    if (H.dead) return;
    H.dead = true; H.deadT = 0;
    const P = c.state;
    if (c.riding && gb.kit.dismount) gb.kit.dismount(c);
    c.out = true;   // stays down (the ragdoll does not get up by itself)
    if (!c.creature) { if (!c.rd.on) M.ragdoll(c, P.vel.x * 0.5, 1, P.vel.z * 0.5, 2); }
    else { c.creature.act = { name: 'dead', t: 0, dur: Infinity, lock: true }; }
    c.deadBrain = c.brain; c.brain = (q) => { q.intent.world = true; q.intent.wx = q.intent.wz = 0; q.intent.jump = false; };
    sfx('bonk', 1, P.pos);
    if (c.player === 0) gb.ui.toast(isPlayer(c) ? 'Down!' : '');
    gb.emit('died', c, from);
    if (!isPlayer(c) && CFG.drop && gb.kit.dropLoot) gb.kit.dropLoot(CFG.drop, P.pos);
  }
  function revive(c, keepPlace) {
    const H = hp(c);
    H.dead = false; H.hp = H.max; H.inv = CFG.invincible * 1.5; c.out = false;
    if (c.deadBrain) { c.brain = c.deadBrain; c.deadBrain = null; }
    if (c.creature) c.creature.act = null;
    else if (c.rd.on) M.endRagdoll(c);
    if (!keepPlace) {   // back at the last checkpoint (or where it started)
      if (c.creature) { const at = c.respawn || c.home || { x: 0, y: 0, z: 0 }; M.teleport(c, at.x, at.y, at.z); } else M.spawn(c);
    }
    gb.emit('revived', c);
  }
  // ---- what hurts
  const STRUCK = { 1: 8, 2: 20 };   // a stagger or knock; a heavy knock, a fling or a hit into the ragdoll
  gb.on('struck', (c, level) => damage(c, STRUCK[level] || 8, 'hit'));
  gb.on('landed', (c, impact, rolled) => { if (CFG.falls && impact > 12) damage(c, (impact - 12) * (rolled ? 2.5 : 5), 'fall'); });
  const hazardMat = { fire: 0xe2603b, spikes: 0x5d646c, acid: 0x7fc23b };
  function hazard(s) {
    const [x0, z0, x1, z1] = s.area || [-1, -1, 1, 1], y = s.y || 0, kind = s.kind || 'fire';
    const m = new T.Mesh(new T.BoxGeometry(x1 - x0, 0.06, z1 - z0), new T.MeshStandardMaterial({ color: hazardMat[kind] || 0xe2603b, emissive: kind === 'fire' ? 0x5a1a00 : 0x000000, roughness: 0.6 }));
    m.position.set((x0 + x1) / 2, y + 0.03, (z0 + z1) / 2); m.userData.noBatch = true; scene.add(m);
    const H = { x0, z0, x1, z1, y, dps: s.dps || 25, kind, mesh: m };
    HAZARDS.push(H);
    return H;
  }
  function heart(s) {
    const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: 0xff5a7a, emissive: 0x4a0010, roughness: 0.4 });
    for (const sx of [-1, 1]) { const b = new T.Mesh(new T.SphereGeometry(0.13, 12, 10), mat); b.position.set(sx * 0.1, 0.08, 0); g.add(b); }
    const tip = new T.Mesh(new T.ConeGeometry(0.19, 0.26, 12), mat); tip.rotation.z = Math.PI; tip.position.y = -0.1; g.add(tip);
    const [x, y, z] = s.at || [0, 0, 0];
    g.position.set(x, y + 0.6, z); g.traverse((o) => { o.castShadow = true; o.userData.noBatch = true; o.userData.dynamic = true; }); scene.add(g);
    const Hh = { g, x, y, z, amount: s.amount || 25, taken: false, respawn: s.respawn || 0, t: 0 };
    HEARTS.push(Hh);
    return Hh;
  }
  // ---- each frame
  gb.phase('react', (dt, t) => {
    for (const c of gb.character.ALL) {
      if (c.off || c.ghost || !c.state) continue;
      const H = hp(c), P = c.state, b = c.riding ? c.riding.creature : P;
      if (H.inv > 0) { H.inv -= dt; if (c.rig) c.rig.visible = H.inv <= 0 || Math.floor(H.inv * 12) % 2 === 0 || !!c.morph; if (H.inv <= 0 && c.rig) c.rig.visible = !c.morph; }
      if (H.dead) {
        H.deadT += dt;
        if (isPlayer(c) && CFG.respawn !== false && H.deadT > CFG.respawn) revive(c);
        continue;
      }
      if (b.pos.y < -30) { damage(c, H.max, 'fell'); hp(c).inv = 0; continue; }   // out of the world
      for (const z of HAZARDS) if (b.pos.x > z.x0 && b.pos.x < z.x1 && b.pos.z > z.z0 && b.pos.z < z.z1 && b.pos.y < z.y + 1 && b.pos.y > z.y - 0.5) {
        H.inv = 0; damage(c, z.dps * dt, z.kind); H.inv = 0;   // steady harm: no invincibility in between
        if (Math.random() < dt * 3) sfx(z.kind === 'fire' ? 'hiss' : 'thunk', 0.4, b.pos);
      }
      if (H.hp < H.max) for (const h of HEARTS) {
        if (h.taken) continue;
        if (Math.hypot(b.pos.x - h.x, b.pos.z - h.z) < 0.8 && Math.abs(b.pos.y - h.y) < 1.5) { heal(c, h.amount); h.taken = true; h.g.visible = false; sfx('ring', 0.8, b.pos); if (c.player === 0) gb.ui.toast('+' + h.amount); }
      }
    }
    for (const h of HEARTS) {
      if (!h.taken) { h.g.rotation.y = t * 2; h.g.position.y = h.y + 0.6 + 0.08 * Math.sin(t * 3); }
      else if (h.respawn && (h.t += dt) > h.respawn) { h.taken = false; h.t = 0; h.g.visible = true; }
    }
  });
  const out = (list, o, obj) => { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); gb.render.dispose(obj); };
  gb.thing('hazard', { label: 'Hazard', fields: { kind: ['fire', 'spikes', 'acid'] }, place: (s) => hazard(s), remove: (h) => out(HAZARDS, h, h.mesh) });
  gb.thing('heart', { label: 'Heart', place: (s) => heart(s), remove: (h) => out(HEARTS, h, h.g) });
  return { MOD, damage, heal, hp, die, revive, heart, HAZARDS, HEARTS,
    kit: {
      damage: (c, amount, from) => damage(c || gb.hero.hero, amount, from), heal: (c, amount) => heal(c || gb.hero.hero, amount),
      health: (c) => { const H = hp(c || gb.hero.hero); return { hp: Math.round(H.hp * 10) / 10, max: H.max, dead: H.dead }; },
      setMaxHealth: (c, max) => { const H = hp(c || gb.hero.hero); H.max = max; H.hp = Math.min(H.hp, max); },
      kill: (c) => { const H = hp(c || gb.hero.hero); H.inv = 0; damage(c || gb.hero.hero, H.hp, 'kill'); }, revive: (c) => revive(c || gb.hero.hero)
    } };
});
