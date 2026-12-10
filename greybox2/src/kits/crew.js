/* CREW: a security firm's field crew that hunts shapeshifters (from greybox v22's 25-crew.js and 25-security.js).
   Crew members are full characters (they run, climb, get knocked down and go limp like anyone), placed as things:

     { "type": "crew", "role": "scout" | "tech", "at": [x, y, z], "route": [[x, z], ...], "item": "baton", "hp": 3, "keys": ["red"] }

   Seeing her: a crew member who sees something no person should do (a beast form, a transformation, a partial shift,
     a glide, a tail hang, a power used) within 25 m with a clear line of sight, or who is hit by her, goes on alert
     ("!") and radios everyone within 35 m.
   Scout: runs her down, flanks, strikes with a readable wind-up (dodge it, block it, or take the knock), throws stones
     from range, knocks a melee item out of a guard, hops over low cover, goes through doors (locked ones with a key
     in its keys) and pulls the lever of a gate in its way. One crew member attacks at a time.
   Tech: keeps 11-19 m away with a tablet and sends a camera drone. If the drone tracks her for 4 s on the ground in
     human form, away from bystanders, it drops a capture net (mash jump, roll or kick to rip free, or tear it with a
     power). A Tech throws a jammer that blocks powers, shifts and transformations within 6 m for 5 s, and once she
     fights back, fires a telegraphed taser.
   Hits on them: a Scout takes 3, a Tech 2 (a heavy hit counts twice); before that, a hit staggers them. Down for good,
     they stay down. Losing them: out of sight for 4 s (6 for a Tech), they search where she was last seen ("?"),
     then calm down and go back to their route. */
GB.module('crew', { needs: ['character', 'motion', 'level', 'sound', 'render', 'ui', 'camera', 'rig', 'hero'], uses: ['items', 'cast', 'levelkit', 'nav', 'hiding'] }, (gb) => {
  const M = gb.motion, L = gb.level, { scene } = gb.render, { sfx } = gb.sound;
  const ROLE = {
    scout: { hp: 3, run: 1, walk: 0.35, reach: 1.7, windup: 0.5, throwCD: 4, colors: { spine: 0x5a4fcf, bone: 0xd9dcef } },
    tech: { hp: 2, run: 0.8, walk: 0.3, reach: 1.5, windup: 0.6, colors: { spine: 0x2a8f86, bone: 0xdcefed } }
  };
  const CREW = [], STONES = [], DRONES = [], WIRES = [];
  const W = { token: 0, hostileT: 0 };
  const JAM = { on: false, pos: new T.Vector3(), from: new T.Vector3(), t: 0, life: 5, r: 6, flying: false };
  JAM.puck = new T.Mesh(new T.BoxGeometry(0.22, 0.08, 0.22), new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.4 }));
  JAM.ring = new T.Mesh(new T.RingGeometry(5.85, 6, 64), new T.MeshBasicMaterial({ color: 0x2a8f86, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false }));
  JAM.ring.rotation.x = -Math.PI / 2; JAM.puck.visible = JAM.ring.visible = false; JAM.puck.castShadow = true;
  scene.add(JAM.puck, JAM.ring);
  const players = () => gb.character.ALL.filter((c) => c.player >= 0 && !c.off && c.state);
  // Something no person should do.
  function suspicious(c) {
    const P = c.state, k = c.k || {};
    return !!c.creature || !!c.morph || !!P.glide || !!P.tailHang || gb.time.t - (c.lastPowerT || -99) < 2 ||
      (k.wings || 0) > 0.5 || (k.tail || 0) > 0.5 || (k.legs || 0) > 0.5 || (k.grip || 0) > 0.5;
  }
  gb.on('power', (c) => { c.lastPowerT = gb.time.t; });
  gb.on('snared', (t, by) => { if (by) by.lastPowerT = gb.time.t; if (t.o && t.o.crewMember) hostile(t.o, by); });
  const bystandersNear = (pos, r) => gb.character.ALL.filter((o) => !o.off && o.state && o.player < 0 && !o.crewMember && !o.creature && Math.hypot(o.state.pos.x - pos.x, o.state.pos.z - pos.z) < r).length +
    (gb.kit.pedestrians ? gb.kit.pedestrians().filter((p) => p.state !== 'down' && Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z) < r).length : 0);
  function radio(from, at) {   // everyone within 35 m hears where she is
    for (const q of CREW) {
      const S = q.crewMember;
      if (q.off || S.out || q.state.pos.distanceTo(from) > 35) continue;
      if (S.mode === 'patrol' || S.mode === 'search') { S.mode = 'alert'; S.t = 0; S.lastSeen.copy(at); }
    }
  }
  function hostile(c, by) { W.hostileT = 20; if (by && by.state) radio(c.state.pos, by.state.pos); }
  const mark = (c, text) => gb.character.say(c, text);

  // ---- seeing
  function sense(c, dt) {
    const S = c.crewMember;
    S.losT -= dt;
    if (S.losT <= 0) {
      S.losT = 0.2; S.sees = null;
      const eye = new T.Vector3(c.state.pos.x, c.state.pos.y + 1.6, c.state.pos.z);
      let bd = 25;
      for (const h of players()) {
        const hp = new T.Vector3(h.state.pos.x, h.state.pos.y + 1, h.state.pos.z), d = eye.distanceTo(hp);
        const ang = Math.atan2(hp.x - eye.x, hp.z - eye.z) - c.state.yaw;
        if (gb.hiding && d > Math.max(2.2, 25 * (1 - gb.hiding.hidden(h)))) continue;   // hidden in tall grass, or the dark
        if (d < bd && (S.mode !== 'patrol' || d < 5 || Math.cos(ang) > 0.35) && L.lineClear(eye, hp)) { bd = d; S.sees = h; }
      }
    }
    const h = S.sees, recognised = h && (suspicious(h) || W.hostileT > 0 || S.mode === 'chase');
    if (h && recognised) {
      if (S.mode === 'patrol' || S.mode === 'search') { S.mode = 'alert'; S.t = 0; mark(c, '!'); sfx('whistle', 0.6, c.state.pos); radio(c.state.pos, h.state.pos); }
      S.target = h; S.lastSeen.copy(h.state.pos); S.unseen = 0;
    } else if (S.mode === 'chase') {
      S.unseen += dt;
      if (S.unseen > (S.role === 'tech' ? 6 : 4)) { S.mode = 'search'; S.t = 0; mark(c, '?'); }
    }
  }
  // ---- the brains
  const go = (c, x, z, speed) => { if (gb.nav) return gb.nav.steer(c, x, z, speed, { target: c.crewMember && c.crewMember.target }); const P = c.state, dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz); c.intent.world = true; if (d < 0.3) { c.intent.wx = c.intent.wz = 0; return d; } c.intent.wx = dx / d * speed; c.intent.wz = dz / d * speed; return d; };
  function crewBrain(c, dt) {
    const S = c.crewMember, I = c.intent, P = c.state, R = ROLE[S.role];
    I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false;
    if (S.out || c.rd.on || (P.act && (P.act.type === 'bonk' || P.act.type === 'stumble'))) { if (P.act && P.act.type === 'bonk' && gb.time.t - (S.struckT || -9) > 0.5) S.bumpT = gb.time.t; return; }   // ran into something: step round it next
    S.t += dt;
    sense(c, dt);
    if (S.mode === 'patrol') {
      if (!S.route.length) return;
      const [x, z] = S.route[S.wp];
      if (go(c, x, z, R.walk) < 0.5) S.wp = (S.wp + 1) % S.route.length;
      return;
    }
    if (S.mode === 'alert') { P.yaw = Math.atan2(S.lastSeen.x - P.pos.x, S.lastSeen.z - P.pos.z); if (S.t > 0.6) { S.mode = 'chase'; S.t = 0; } return; }
    if (S.mode === 'search') {
      if (go(c, S.lastSeen.x, S.lastSeen.z, 0.6) > 1.2 && S.t < 10) return;
      P.yaw += dt * 1.6;
      if (S.t > 13) { S.mode = 'patrol'; S.target = null; }
      return;
    }
    // chase
    const h = S.target;
    if (!h || h.off) { S.mode = 'search'; S.t = 0; return; }
    const hp = h.riding ? h.riding.creature.pos : h.state.pos, dx = hp.x - P.pos.x, dz = hp.z - P.pos.z, d = Math.hypot(dx, dz) || 1;
    if (S.atk) { attack(c, dt, d, dx, dz); return; }
    if (S.role === 'tech') return techBrain(c, dt, h, d, dx, dz);
    S.throwCD -= dt;
    if (S.throwCD <= 0 && d > 6 && d < 14 && S.sees && W.token <= 0) { S.atk = { kind: 'throw', t: 0, windup: 0.55 }; W.token = 1.4; S.throwCD = R.throwCD; return; }
    if (d < R.reach + 0.2 && W.token <= 0 && !(h.state.act && h.state.act.type === 'netted')) { S.atk = { kind: 'strike', t: 0, windup: R.windup }; W.token = 1.3; return; }
    if (d < R.reach) { P.yaw = Math.atan2(dx, dz); return; }   // waiting their turn
    const f = clamp((d - 2) / 6, 0, 1) * 0.6, s = S.side;   // flank: in from one side, straight in at the end
    const fx = dx / d * Math.cos(f * s) - dz / d * Math.sin(f * s), fz = dz / d * Math.cos(f * s) + dx / d * Math.sin(f * s);
    if (gb.time.t - (S.bumpT || -9) < 0.9) {   // just bumped into something: step sideways round it, at a walk
      I.wx = (fx * 0.3 - fz * S.side) * R.walk * 2; I.wz = (fz * 0.3 + fx * S.side) * R.walk * 2; I.sprint = false;
      if (gb.time.t - S.bumpT > 0.85) S.side = -S.side;
      return;
    }
    const gateNear = gb.levelkit && gb.levelkit.LK && gb.levelkit.LK.doors.some((q) => q.open < 0.5 && Math.hypot(q.x - P.pos.x, q.z - P.pos.z) < 10);   // a gate: they work it (lever, door, hop) the old way
    if (gb.nav && !gateNear && !gb.nav.clear(P.pos.x, P.pos.z, hp.x, hp.z)) go(c, hp.x, hp.z, R.run);   // something in the way: the path round it
    else { I.wx = fx * R.run; I.wz = fz * R.run; }
    I.sprint = d > 4;
    // The level: a gate between them with its lever nearby gets pulled; blocked, they head for a door or hop over.
    const LK = gb.levelkit && gb.levelkit.LK;
    if (LK && Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2)) findLeverInWay(c, h);
    if (S.lever) {
      const sw = S.lever, ddx = sw.x - P.pos.x, ddz = sw.z - P.pos.z, dd = Math.hypot(ddx, ddz);
      if (dd < 1.1) { if (!sw.on) gb.levelkit.flip(sw, true, c); S.lever = null; } else { I.wx = ddx / dd * R.run; I.wz = ddz / dd * R.run; return; }
    }
    if (S.viaDoor) {
      const q = S.viaDoor, ddx = q.x - P.pos.x, ddz = q.z - P.pos.z, dd = Math.hypot(ddx, ddz);
      if (dd < 0.6 || S.t > 40) S.viaDoor = null; else { I.wx = ddx / dd * R.run; I.wz = ddz / dd * R.run; return; }
    }
    const moved = Math.hypot(P.vel.x, P.vel.z);
    S.stuckT = moved < 0.5 ? (S.stuckT || 0) + dt : 0;
    if (S.stuckT > 0.4 && P.grounded) {   // blocked: a door near? through it; otherwise hop over the cover
      const side = (q, p) => (q.alongX ? Math.sign(p.z - q.z) : Math.sign(p.x - q.x));
      const door = LK && LK.doors.filter((q) => Math.hypot(q.x - P.pos.x, q.z - P.pos.z) < 9 && side(q, P.pos) !== side(q, h.state.pos) && (q.open > 0.5 || q.unlocked || gb.levelkit.hasKey(c, q.lock)))
        .sort((a, b) => Math.hypot(a.x - P.pos.x, a.z - P.pos.z) - Math.hypot(b.x - P.pos.x, b.z - P.pos.z))[0];   // a way through to her side
      if (door) S.viaDoor = door; else I.jump = true;
      S.stuckT = 0;
    }
  }
  function findLeverInWay(c, h) {   // a gate between them, worked by a lever on this side
    const LK = gb.levelkit.LK, p = c.state.pos;
    for (const d of LK.doors) {
      if (!d.lock || !String(d.lock).startsWith('switch:') || d.open > 0.5 || Math.hypot(d.x - p.x, d.z - p.z) > 4) continue;
      const side = (q) => (d.alongX ? Math.sign(q.z - d.z) : Math.sign(q.x - d.x));
      if (side(p) === side(h.state.pos)) continue;   // she is on this side anyway
      const s = LK.switches.find((q) => q.id === d.lock.slice(7));
      if (s && Math.hypot(s.x - p.x, s.z - p.z) < 12) { c.crewMember.lever = s; return; }
    }
  }
  function techBrain(c, dt, h, d, dx, dz) {
    const S = c.crewMember, P = c.state, I = c.intent;
    P.yaw = Math.atan2(dx, dz);
    if (d > 19) { I.wx = dx / d * 0.6; I.wz = dz / d * 0.6; }   // close in
    else if (d < 11) { I.wx = -dx / d * 0.6; I.wz = -dz / d * 0.6; }   // keep away
    if (!S.drone || !S.drone.alive) { S.droneCD = (S.droneCD || 0) - dt; if (S.droneCD <= 0) launchDrone(c); }
    S.jamCD = (S.jamCD || 4) - dt;
    if (S.jamCD <= 0 && S.sees && d < 16 && !JAM.on && bystandersNear(h.state.pos, 8) < 3) { throwJammer(c, h); S.jamCD = 14; }
    S.taserCD = (S.taserCD || 3) - dt;   // the net first; the taser once she fights back
    if (!S.atk && S.taserCD <= 0 && S.sees && W.hostileT > 0 && d > 3 && d < 10 && W.token <= 0 && !h.creature) { S.atk = { kind: 'taser', t: 0, windup: 0.7 }; W.token = 1.6; }
  }
  // A telegraphed strike, throw or taser shot: wind up (she can see it coming), then it lands, then a moment to recover.
  function attack(c, dt, d, dx, dz) {
    const S = c.crewMember, A = S.atk, R = ROLE[S.role], h = S.target, P = c.state;
    A.t += dt; P.yaw = Math.atan2(dx, dz);
    if (A.t >= A.windup && !A.done) {
      A.done = true;
      const from = new T.Vector3(P.pos.x, P.pos.y + 1.5, P.pos.z), to = h.state.pos.clone().add(new T.Vector3(0, 1, 0));
      if (A.kind === 'throw') {
        const flight = Math.max(0.35, from.distanceTo(to) / 16), v = to.clone().sub(from).multiplyScalar(1 / flight); v.y += 9 * flight;   // lobbed
        const m = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshStandardMaterial({ color: 0x9aa0a7 })); m.castShadow = true; m.userData.noBatch = true; scene.add(m);
        STONES.push({ m, pos: from, vel: v, t: 0, by: c }); sfx('throw', 0.8, P.pos);
      } else if (A.kind === 'taser') {
        WIRES.push({ from, to, t: 0 }); sfx('click', 1, P.pos); sfx('hiss', 0.7, P.pos);
        const guarded = (h.combat && h.combat.invuln > 0) || !L.lineClear(from, to) || (h.items && h.items.hand && h.items.hand.type === 'shield' && !h.items.stow);
        if (guarded) { if (h.player === 0) gb.ui.toast('Blocked the taser'); }
        else if (h.state.grounded && !h.rd.on && !h.creature) { h.state.act = { type: 'dazed', t: 0, dur: 1.4 }; h.state.vel.set(0, 0, 0); gb.character.say(h, 'Agh!'); if (h.player === 0) gb.ui.toast('Tased!'); }
      } else if (d < R.reach + 0.5) {
        if (S.role === 'scout' && gb.items && gb.items.guarding(h) && Math.random() < 0.35 && !(h.combat && h.combat.invuln > 0)) {   // knocked out of her guard
          gb.items.dropHeld(h, true); sfx('clang', 1, h.state.pos); if (h.player === 0) gb.ui.toast('Disarmed!');
        } else M.knock(h, dx / d, dz / d, false);
        sfx('whoosh', 0.8, P.pos);
      }
      else sfx('whoosh', 0.5, P.pos);   // missed: she got away
    }
    if (A.t > A.windup + 0.7) S.atk = null;
  }
  // ---- hits on crew: a few before they go down for good
  gb.on('struck', (c) => { if (c.crewMember) c.crewMember.struckT = gb.time.t; });   // hit by someone or something (not a wall they ran into)
  function checkHit(c) {
    const S = c.crewMember, P = c.state, hitNow = c.rd.on || (P.act && (P.act.type === 'bonk' || P.act.type === 'stumble'));
    if (hitNow && !S.wasHit && gb.time.t > S.hitUntil && gb.time.t - (S.struckT || -9) < 0.5) {
      S.hitUntil = gb.time.t + 0.25;
      const heavy = c.rd.on || (P.act && P.act.heavy);
      S.hp -= heavy ? 2 : 1; S.atk = null;
      if (gb.items && c.items && c.items.hand && (heavy || Math.random() < 0.4)) gb.items.dropHeld(c, true);   // hit hard: they drop what they hold
      const by = players().sort((a, b) => a.state.pos.distanceTo(P.pos) - b.state.pos.distanceTo(P.pos))[0];
      hostile(c, by);
      if (S.mode === 'patrol' || S.mode === 'search') { S.mode = 'chase'; S.target = by; S.t = 0; }
      if (S.hp <= 0 && !S.out) {
        S.out = true; c.out = true;
        if (!c.rd.on) M.ragdoll(c, P.vel.x, 1, P.vel.z, 2);
        gb.emit('crewDown', c, S.role);
      }
    }
    S.wasHit = hitNow;
  }

  // ---- drones, nets and the jammer
  function launchDrone(c) {
    const S = c.crewMember, g = new T.Group();
    const body = new T.Mesh(new T.BoxGeometry(0.34, 0.1, 0.34), new T.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.5 })); g.add(body);
    for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const r = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.02, 10), new T.MeshStandardMaterial({ color: 0x9aa0a7 })); r.position.set(x, 0.07, z); g.add(r); }
    g.traverse((o) => { o.castShadow = true; o.userData.noBatch = true; });
    scene.add(g);
    const d = { g, alive: true, pos: new T.Vector3(c.state.pos.x, c.state.pos.y + 2, c.state.pos.z), vel: new T.Vector3(), owner: c, track: 0, netCD: 0 };
    DRONES.push(d); S.drone = d; S.droneCD = 12;
    sfx('whoosh', 0.6, c.state.pos);
  }
  function droneBreak(d) { if (!d.alive) return; d.alive = false; d.fallV = 0; sfx('crack', 1, d.pos); gb.emit('droneDown', d); }
  function updateDrone(d, dt) {
    if (!d.alive) {   // falling
      d.fallV = (d.fallV || 0) - 18 * dt; d.pos.y += d.fallV * dt;
      const g = L.groundAt(d.pos.x, d.pos.z, d.pos.y + 0.5, 0.2, 1).y;
      if (d.pos.y <= g) { d.pos.y = g; d.deadT = (d.deadT || 0) + dt; if (d.deadT > 8) { gb.render.dispose(d.g); DRONES.splice(DRONES.indexOf(d), 1); return; } }
      d.g.position.copy(d.pos); d.g.rotation.z = 0.6; return;
    }
    const S = d.owner.crewMember, h = S.target;
    d.netCD = Math.max(0, d.netCD - dt);
    if (S.out || !h || S.mode === 'patrol') { const o = d.owner.state.pos; d.pos.lerp(new T.Vector3(o.x, o.y + 2.2, o.z), 1 - Math.exp(-2 * dt)); d.track = 0; }
    else {
      const hp = h.state.pos, want = new T.Vector3(hp.x, hp.y + 4, hp.z);
      d.pos.lerp(want, 1 - Math.exp(-1.6 * dt));
      const tracking = Math.hypot(hp.x - d.pos.x, hp.z - d.pos.z) < 3 && L.lineClear(d.pos, hp.clone().setY(hp.y + 1));
      if (tracking) S.lastSeen.copy(hp), S.unseen = 0;
      const canNet = tracking && h.state.grounded && !h.creature && !h.riding && !h.rd.on && d.netCD <= 0 && !(h.state.act && h.state.act.type === 'netted') && bystandersNear(hp, 8) < 3;
      d.track = canNet ? d.track + dt : 0;
      if (d.track > 4) { netHer(h); d.track = 0; d.netCD = 10; }
    }
    d.g.position.copy(d.pos); d.g.position.y += 0.05 * Math.sin(gb.time.t * 6); d.g.rotation.y += dt * 0.5;
    // a crate, ball or the wrecking ball knocks it out of the air
    if (gb.kit.props) for (const p of gb.kit.props()) if (!p.carried && p.vel.length() > 5 && p.pos.distanceTo(d.pos) < (p.r || p.hx || 0.5) + 0.4) droneBreak(d);
  }
  function netHer(h) {
    const P = h.state;
    P.act = { type: 'netted', t: 0, dur: Infinity, mash: 0 }; P.vel.set(0, 0, 0);
    sfx('whoosh', 1, P.pos); sfx('thunk', 0.8, P.pos);
    if (h.player === 0) gb.ui.toast('Netted! Mash jump to rip free');
    gb.emit('netted', h);
  }
  function throwJammer(c, h) {
    JAM.flying = true; JAM.on = false; JAM.t = 0;
    JAM.from.set(c.state.pos.x, c.state.pos.y + 1.4, c.state.pos.z); JAM.pos.copy(h.state.pos); JAM.fly = 0;
    JAM.puck.visible = true; sfx('throw', 0.8, c.state.pos);
  }
  function updateJam(dt) {
    if (JAM.flying) {
      JAM.fly += dt / 0.7;
      const k = Math.min(1, JAM.fly), p = new T.Vector3().lerpVectors(JAM.from, JAM.pos, k); p.y += Math.sin(k * Math.PI) * 2.5;
      JAM.puck.position.copy(p);
      if (k >= 1) { JAM.flying = false; JAM.on = true; JAM.t = 0; JAM.ring.visible = true; JAM.ring.position.set(JAM.pos.x, JAM.pos.y + 0.03, JAM.pos.z); sfx('click', 1, JAM.pos); }
    } else if (JAM.on) {
      JAM.t += dt;
      JAM.ring.material.opacity = 0.35 + 0.25 * Math.sin(gb.time.t * 6);
      if (JAM.t > JAM.life) { JAM.on = false; JAM.puck.visible = JAM.ring.visible = false; }
    }
    for (const c of gb.character.ALL) c.jammed = JAM.on && JAM.t > 0.6 && !!c.state && Math.hypot(c.state.pos.x - JAM.pos.x, c.state.pos.z - JAM.pos.z) < JAM.r;
  }
  // ---- the frame
  gb.phase('think', (dt) => {
    W.token = Math.max(0, W.token - dt); W.hostileT = Math.max(0, W.hostileT - dt);
    for (const c of players()) {   // a net: mash jump, roll or kick to rip free
      const P = c.state;
      if (!P.act || P.act.type !== 'netted' || P.act.dur !== Infinity) continue;
      if (c.intent.jump || c.intent.roll || c.intent.kick) { P.act.mash++; c.intent.jump = c.intent.roll = c.intent.kick = false; sfx('stretch', 0.5, P.pos); }
      if (P.act.mash >= 6) { P.act = null; sfx('snap', 1, P.pos); if (c.player === 0) gb.ui.toast('Ripped free!'); }
    }
  });
  gb.phase('react', (dt) => {
    for (const c of CREW) if (!c.off) checkHit(c);
    for (let i = STONES.length - 1; i >= 0; i--) {   // thrown stones
      const s = STONES[i];
      s.t += dt; s.vel.y -= 18 * dt; s.pos.addScaledVector(s.vel, dt); s.m.position.copy(s.pos);
      let done = s.t > 3 || s.pos.y < L.groundAt(s.pos.x, s.pos.z, s.pos.y + 0.3, 0.05, 0.3).y;
      for (const h of players()) {
        const P = h.state;
        if (done || Math.hypot(P.pos.x - s.pos.x, P.pos.z - s.pos.z) > 0.45 || s.pos.y < P.pos.y || s.pos.y > P.pos.y + 1.8) continue;
        const l = Math.hypot(s.vel.x, s.vel.z) || 1;
        M.knock(h, s.vel.x / l, s.vel.z / l, false); sfx('bonk', 0.8, P.pos); done = true;
      }
      if (done) { gb.render.dispose(s.m); STONES.splice(i, 1); }
    }
    for (const d of DRONES.slice()) updateDrone(d, dt);
    updateJam(dt);
    for (let i = WIRES.length - 1; i >= 0; i--) if ((WIRES[i].t += dt) > 0.4) WIRES.splice(i, 1);
  });
  // Poses: netted (curled on the ground), and the wind-up before a strike, throw or taser shot.
  M.poseAct('netted', (c) => {
    const N = c.nodes, P = c.state;
    for (const j of c.jointList) j.rotation.set(0, 0, 0);
    c.rig.position.set(P.pos.x, P.visY, P.pos.z); c.rig.rotation.set(0, P.yaw, 0);
    const wr = 0.15 * Math.sin(gb.time.t * 14) * (P.act.mash ? 1 : 0.3);
    N.pelvis.position.y = 0.45 / c.scale; N.pelvis.rotation.x = 0.4;
    for (let i = 1; i <= 4; i++) N['spine' + i].rotation.x = 0.25 + wr * 0.3;
    for (const [S, s] of gb.rig.SIDES) {
      N['hip' + S].rotation.x = -1.6; N['knee' + S].rotation.x = 2.2;
      N['shoulder' + S].rotation.set(-2.4 + wr, 0, s * 0.4); N['elbow' + S].rotation.x = -1.3;
    }
    return true;
  });
  M.afterPose((c) => {
    const S = c.crewMember;
    if (!S || !S.atk || S.atk.done) return;
    const k = clamp(S.atk.t / S.atk.windup, 0, 1), N = c.nodes;
    if (S.atk.kind === 'taser') { N.shoulderR.rotation.set(-1.45 * k, 0, -0.1); N.elbowR.rotation.x = -0.05; }
    else { N.shoulderR.rotation.set(-2.4 * k, 0, -0.3 * k); N.elbowR.rotation.x = -0.4 * k; }   // the arm drawn back
  });
  function makeCrew(s) {
    const role = ROLE[s.role] ? s.role : 'scout', R = ROLE[role], at = s.at || [0, 0, 0];
    const design = Object.assign({ name: role === 'tech' ? 'Tech' : 'Scout', body: 'man', colors: R.colors }, typeof s.design === 'object' ? s.design : (gb.cast && s.design ? gb.config.cast[s.design] : {}) || {});
    const c = gb.character.make({ name: s.name || design.name, body: design, colors: design.colors, at, yaw: s.yaw || 0, brain: crewBrain });
    c.crewMember = { role, mode: 'patrol', t: 0, hp: s.hp || R.hp, route: s.route || [[at[0], at[2]]], wp: 0, losT: 0, sees: null, unseen: 0, lastSeen: new T.Vector3(),
      atk: null, throwCD: 2, side: Math.random() < 0.5 ? 1 : -1, hitUntil: 0, wasHit: false, out: false, target: null };
    if (s.item && gb.items) gb.kit.give(s.item, true, c);
    if (s.keys) c.keys = new Set(s.keys);   // keys they carry: locked doors open for them
    CREW.push(c);
    return c;
  }
  gb.on('characterGone', (c) => { const i = CREW.indexOf(c); if (i >= 0) CREW.splice(i, 1); if (c.crewMember && c.crewMember.drone) droneBreak(c.crewMember.drone); });
  gb.thing('crew', { label: 'Crew member', fields: { role: ['scout', 'tech'] }, place: (s) => makeCrew(s), remove: (c) => gb.character.remove(c) });
  // Drones are targets for items, lock-on and powers: snared, yanked or hit, they break.
  if (gb.items) gb.items.target(() => DRONES.filter((d) => d.alive).map((d) => ({ kind: 'drone', o: d, pos: d.pos, r: 0.35, h: 0.2, hit: () => droneBreak(d), snare: () => droneBreak(d) })));
  return { CREW, DRONES, JAM, suspicious, droneBreak,
    kit: {
      securityTech: (route, opts) => gb.kit.place(Object.assign({ type: 'crew', role: 'tech', at: [route[0][0], 0, route[0][1]], route }, opts || {})),   // v22's kit.securityTech
      crew: (role, x, z, opts) => gb.kit.place(Object.assign({ type: 'crew', role, at: [x, 0, z] }, opts || {})),
      crewMembers: () => CREW.map((c) => ({ name: c.name, role: c.crewMember.role, mode: c.crewMember.mode, hp: c.crewMember.hp, out: c.crewMember.out, c })),
      drones: () => DRONES.filter((d) => d.alive).length,
      jammed: (c) => !!(c || gb.hero.hero).jammed,
      suspicious: (c) => suspicious(c || gb.hero.hero)
    } };
});
