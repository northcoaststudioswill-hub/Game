/* SKILLS: moves any character can be given, whatever its body: a person, the dog, a spider, a bird, a giant cat, an
   imported character. They mix freely, so one design can swing from buildings on a line, crawl up walls and glide.

     swing       shoot a line up and ahead to the nearest wall, roof edge or beam and swing from it like a pendulum:
                 the stick pumps, hold jump to climb the line, press Swing again (or jump) to let go and fly on with
                 the speed. Shot from the ground it pulls you up into the air first. Range 26 m.
     wallcrawl   walk up and along any wall (creatures crawl like the spider; people get grip on every surface)
     glide       hold jump while falling to glide down slowly and travel forward (wings, if it has them, spread)
     doublejump  one more jump in the air (people already have one: they get two)
     superjump   jumps nearly twice as high
     dash        a burst of speed along the ground or through the air (Swing button while it has no swing skill)

   A design says "skills": ["swing", "wallcrawl", "glide"]. kit.giveSkill(c, name), kit.takeSkill(c, name),
   kit.skills(c), kit.swing(c) (shoot or let go, for brains and tests). Button: Swing (; on a keyboard). Events:
   'swingStart' (c, anchor), 'swingEnd' (c). */
GB.module('skills', { needs: ['character', 'input', 'render', 'level', 'sound', 'camera', 'ui'], uses: ['hero', 'shifts', 'creatures'] }, (gb) => {
  const L = gb.level, { scene } = gb.render, { sfx } = gb.sound, ALL = ['swing', 'wallcrawl', 'glide', 'doublejump', 'superjump', 'dash'];
  const has = (c, s) => !!(c && c.bodyCfg && Array.isArray(c.bodyCfg.skills) && c.bodyCfg.skills.includes(s));
  // the same few things, for any body
  const B = {
    pos: (c) => (c.creature ? c.creature.pos : c.state.pos),
    vel: (c) => (c.creature ? c.creature.vel : c.state.vel),
    grounded: (c) => (c.creature ? c.creature.grounded : c.state.grounded),
    unground: (c) => { if (c.creature) { c.creature.grounded = false; if (c.creature.state !== 'land' && c.creature.state !== 'fly') c.creature.state = 'land'; c.creature.wall = null; } else c.state.grounded = false; },
    height: (c) => (c.creature ? c.creature.cfg.height : 1.6 * (c.K || 1)),
    yaw: (c) => (c.creature ? c.creature.yaw : c.state.yaw)
  };
  const viewYaw = (c) => (c.player === 0 ? gb.camera.cam.yaw : B.yaw(c) + Math.PI);
  const solidAt = (x, y, z) => L.solids.some((s) => !s.prop && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && y >= s.y0 && y <= L.topAt(s, x, z));
  const tv = new T.Vector3();
  // where the line catches: a fan of rays up and ahead, the hit nearest a good swinging angle (from the tail kit's hook)
  function hookFor(c) {
    const p = B.pos(c), y0 = p.y + B.height(c) * 0.8, yaw0 = viewYaw(c);
    let best = null, bs = Infinity;
    for (const dy0 of [0, 0.15, -0.15, 0.3, -0.3]) {
      const fx = -Math.sin(yaw0 + dy0), fz = -Math.cos(yaw0 + dy0);
      for (let el = 0.35; el < 1.45; el += 0.04) {
        const sc = Math.abs(el - 0.95) + Math.abs(dy0) * 1.5; if (sc >= bs) continue;
        const co = Math.cos(el), dx = fx * co, dy = Math.sin(el), dz = fz * co;
        for (let d = 1; d < 26; d += 0.25) {
          const x = p.x + dx * d, y = y0 + dy * d, z = p.z + dz * d;
          if (y > 60) break;
          if (solidAt(x, y, z)) { if (d > 2.5) { bs = sc; best = new T.Vector3(x - dx * 0.15, y - dy * 0.15, z - dz * 0.15); } break; }
        }
      }
    }
    return best;
  }
  // ---- the line
  const lineMat = new T.MeshBasicMaterial({ color: 0xeef1f4 });
  const st = (c) => c.skill || (c.skill = { swing: null, glide: false, jumps: 0, dashT: 0, mesh: null });
  function shoot(c) {
    const S = st(c);
    if (S.swing) { letGo(c); return 'let go'; }
    const a = hookFor(c);
    if (!a) { gb.ui && c.player === 0 && gb.ui.toast('Nothing to swing from'); return null; }
    const p = B.pos(c), len = Math.max(2, tv.set(p.x, p.y + B.height(c) * 0.6, p.z).distanceTo(a) * 0.9);
    S.swing = { anchor: a, len };
    if (!S.mesh) { S.mesh = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 5), lineMat); S.mesh.userData.noBatch = true; scene.add(S.mesh); }
    S.mesh.visible = true;
    if (B.grounded(c)) { B.unground(c); const v = B.vel(c); v.y = Math.max(v.y, 7); }   // from the ground it yanks you up
    if (c.creature) c.creature.swinging = true;
    sfx('zip', 0.8, p); gb.emit('swingStart', c, a);
    return 'swing';
  }
  function letGo(c) {
    const S = st(c); if (!S.swing) return;
    S.swing = null; if (S.mesh) S.mesh.visible = false;
    if (c.creature) c.creature.swinging = false; else c.state.flingT = 1;   // keep the speed it let go with
    const v = B.vel(c); v.y += 3;
    gb.emit('swingEnd', c);
  }
  // ---- each frame, after everything has moved: the rope, gliding, extra jumps, wall grip
  gb.phase('physics', (dt) => {
    for (const c of gb.character.ALL) {
      if (c.off || !c.state || !c.bodyCfg || (!c.bodyCfg.skills && !c.skill)) continue;
      const S = st(c), I = c.intent || {}, p = B.pos(c), v = B.vel(c);
      if (S.swing) {
        if (c.state && c.state.hp === 0) { letGo(c); continue; }
        const a = S.swing.anchor, hy = p.y + B.height(c) * 0.6;
        if (I.jump && !B.grounded(c)) S.swing.len = Math.max(1.5, S.swing.len - 6 * dt);   // climb the line
        tv.set(p.x - a.x, hy - a.y, p.z - a.z);
        const d = tv.length();
        if (d > S.swing.len) {   // the line is taut: back onto the circle, and no speed outwards
          tv.multiplyScalar(1 / d);
          p.x = a.x + tv.x * S.swing.len; p.z = a.z + tv.z * S.swing.len; p.y = a.y + tv.y * S.swing.len - B.height(c) * 0.6;
          const out = v.x * tv.x + v.y * tv.y + v.z * tv.z; if (out > 0) { v.x -= tv.x * out; v.y -= tv.y * out; v.z -= tv.z * out; }
          B.unground(c);
        }
        const mag = Math.hypot(I.wx || 0, I.wz || 0); if (mag > 0.1) { v.x += (I.wx || 0) * 9 * dt; v.z += (I.wz || 0) * 9 * dt; }   // pump
        if (!c.creature) c.state.flingT = 0.3;
        if (B.grounded(c) && d < S.swing.len * 0.9) letGo(c);
      }
      // glide: holding jump while falling (I.jump is the press; players hold it as I.up)
      const air = !B.grounded(c), held = !!(I.jump || (c.player >= 0 && I.up)), press = held && !S.heldWas;
      if (has(c, 'glide') && air && !S.swing && held && v.y < 0) {
        v.y = Math.max(v.y, -2.2); const f = Math.hypot(v.x, v.z); if (f < 7) { const yaw = B.yaw(c); v.x += Math.sin(yaw) * 6 * dt; v.z += Math.cos(yaw) * 6 * dt; }
        S.glide = true; if (!c.creature) c.state.flingT = 0.3;
      } else S.glide = false;
      // one more jump in the air (after a person's own air jump is spent)
      if (!air) S.jumps = 0;
      const spent = c.creature ? true : !c.state.airJumps;
      if (press && air && S.spentWas && spent && has(c, 'doublejump') && !S.swing && S.jumps < 1) { v.y = (c.creature ? c.creature.cfg.jumpV || 6 : 6.5); S.jumps++; sfx('jump', 0.6, p); }
      S.spentWas = spent;
      // higher jumps: on leaving the ground going up
      if (has(c, 'superjump') && S.groundWas && air && v.y > 2 && !S.swing) v.y *= 1.4;
      S.groundWas = !air; S.heldWas = held;
      if (S.dashT > 0) { S.dashT -= dt; const yaw = B.yaw(c); v.x = Math.sin(yaw) * 16; v.z = Math.cos(yaw) * 16; if (!c.creature) c.state.flingT = 0.2; }
      // wall grip
      const crawl = has(c, 'wallcrawl'), cf = c.creature && c.creature.cfg;
      if (crawl && !S.crawl) {
        S.crawl = { climb: cf ? cf.climbAny : null, grip: c.shift ? c.shift.on.grip : null };
        if (cf) { cf.climbAny = true; cf.wallSpeed = cf.wallSpeed || 2.4; } else if (c.shift) c.shift.on.grip = true;
      } else if (!crawl && S.crawl) {   // taken away: back to how it was
        if (cf) cf.climbAny = S.crawl.climb; else if (c.shift) c.shift.on.grip = !!S.crawl.grip;
        S.crawl = null;
      }
    }
  });
  // the line drawn from the body to where it caught
  gb.phase('render', () => {
    for (const c of gb.character.ALL) {
      const S = c.skill; if (!S || !S.swing || !S.mesh) continue;
      const p = B.pos(c), a = S.swing.anchor, h = tv.set(p.x, p.y + B.height(c) * 0.7, p.z);
      const len = h.distanceTo(a);
      S.mesh.position.set((h.x + a.x) / 2, (h.y + a.y) / 2, (h.z + a.z) / 2); S.mesh.scale.set(1, len, 1);
      S.mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), tv.set(a.x - h.x, a.y - h.y, a.z - h.z).normalize());
    }
  });
  // ---- the button: Swing (or Dash, for a body that dashes but does not swing)
  const mine = (pl) => gb.character.ALL.find((q) => q.player === pl.index);
  gb.input.action('skill', { keys: ['Semicolon'], hint: 'swing / dash', touch: { label: 'Swing', slot: 'skill' },
    when: (pl) => { const c = mine(pl); return !!(c && (has(c, 'swing') || has(c, 'dash'))); } });
  let shown = null;
  gb.phase('ui', () => {   // the button only for a body with the skill
    const c = gb.character.ALL.find((q) => q.player === 0 && !q.off), on = !!(c && (has(c, 'swing') || has(c, 'dash'))), lab = c && has(c, 'swing') ? 'Swing' : 'Dash';
    if (on + lab !== shown) { shown = on + lab; gb.input.showTouch('skill', on); const b = document.getElementById('b-skill'); if (b) b.textContent = lab; gb.input.refreshHints(); }
  });
  gb.phase('input', () => {
    for (const c of gb.character.ALL) {
      if (c.player < 0 || c.off) continue;
      const pl = gb.input.player ? gb.input.player(c.player) : gb.input.one;
      if (!pl || !pl.pressed('skill')) continue;
      if (has(c, 'swing')) shoot(c);
      else if (has(c, 'dash')) { st(c).dashT = 0.22; sfx('whoosh', 0.8, B.pos(c)); }
    }
    for (const c of gb.character.ALL) if (c.player < 0 && c.intent && c.intent.swing && has(c, 'swing')) { c.intent.swing = false; shoot(c); }   // brains
  });
  gb.on('characterGone', (c) => { if (c.skill && c.skill.mesh) gb.render.dispose(c.skill.mesh); });
  function setSkills(c, list) { c.bodyCfg = Object.assign({}, c.bodyCfg, { skills: list }); if (!list.includes('swing')) letGo(c); return list.slice(); }
  return { B, has, shoot, letGo, hookFor, ALL,
    kit: {
      skills: (c) => ((c || gb.hero.hero).bodyCfg.skills || []).slice(), skillList: () => ALL.slice(),
      giveSkill: (c, s) => { c = c || gb.hero.hero; const l = (c.bodyCfg.skills || []).filter((q) => q !== s).concat([s]); return setSkills(c, l); },
      takeSkill: (c, s) => { c = c || gb.hero.hero; return setSkills(c, (c.bodyCfg.skills || []).filter((q) => q !== s)); },
      swing: (c) => shoot(c || gb.hero.hero), swinging: (c) => !!((c || gb.hero.hero).skill && (c || gb.hero.hero).skill.swing)
    } };
});
